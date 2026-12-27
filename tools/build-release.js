#!/usr/bin/env node
/* Daily Knowledge release builder (0.2.1+, adapted from CozyInk).
 *
 * Usage:
 *   node tools/build-release.js [--skip-build]
 *     [--prev-version 0.3.0]
 *     [--prev-arm64 <Daily Knowledge.app>]
 *     [--prev-x64   <Daily Knowledge.app>]
 *
 * Produces in dist/:
 *   Daily Knowledge-<v>-arm64-mac.zip   Mac Apple Silicon
 *   Daily Knowledge-<v>-mac.zip         Mac Intel
 *   Daily Knowledge-<v>-win.zip         Windows portable zip
 *   DailyKnowledge-<v>-win-x64.exe      Windows NSIS installer
 *                                       (the in-app updater uses
 *                                       this; zip stays for manual)
 *   DailyKnowledge-<v>-<arch>-manifest.json
 *   DailyKnowledge-<v>-delta-from-<prev>-<arch>.zip  (arch arm64|x64)
 *
 * asar is disabled (package.json build.asar) so delta updates can
 * replace individual files; manifest/diff logic is shared with
 * the updater (main/updater.js). Previous-bundle defaults point
 * at the 0.3.0 snapshot taken from dist/ before the 0.4.0 build
 * (../dk-prev-0.3.0/{arm64,x64}/Daily Knowledge.app); the
 * delta-from-0.3.0 assets are what the in-app updater on the
 * user's 0.3.0 install downloads. A missing previous bundle is
 * a hard error, never a silently delta-less release: snapshot
 * the previous version's dist/mac-arm64 + dist/mac apps there
 * BEFORE building, or pass --prev-version/--prev-arm64/
 * --prev-x64 explicitly. */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const Updater = require('../main/updater.js');

const repo = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8'));
const version = pkg.version;
const dist = path.join(repo, 'dist');
const args = process.argv.slice(2);
const argValue = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const skipBuild = args.includes('--skip-build');
const prevVersion = argValue('--prev-version') || '0.3.0';
const prevBundles = {
  arm64: argValue('--prev-arm64') ||
    path.join(repo, '..', 'dk-prev-0.3.0', 'arm64', 'Daily Knowledge.app'),
  x64: argValue('--prev-x64') ||
    path.join(repo, '..', 'dk-prev-0.3.0', 'x64', 'Daily Knowledge.app'),
};
const builtApps = {
  arm64: path.join(dist, 'mac-arm64', 'Daily Knowledge.app'),
  x64: path.join(dist, 'mac', 'Daily Knowledge.app'),
};

function run(cmd, cmdArgs, opts) {
  console.log('+', cmd, cmdArgs.join(' '));
  execFileSync(cmd, cmdArgs, { cwd: repo, stdio: 'inherit', ...opts });
}
const mb = (bytes) => (bytes / (1024 * 1024)).toFixed(1) + ' MB';
const sizeOf = (file) => fs.statSync(file).size;

// PNG-in-ICO wrapper so makensis can use assets/icon.png as the
// installer icon without extra tooling.
function writeIcoFromPng(pngPath, icoPath) {
  const png = fs.readFileSync(pngPath);
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = 0; entry[1] = 0; // 256x256 (0 means 256 in ICO)
  entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8); entry.writeUInt32LE(22, 12);
  fs.writeFileSync(icoPath, Buffer.concat([header, entry, png]));
}

function buildBundles() {
  if (skipBuild) return;
  run('npx', ['electron-builder', '--mac', 'zip', '--arm64', '--x64', '--publish=never']);
  run('npx', ['electron-builder', '--win', 'zip', '--x64', '--publish=never']);
  // Windows installer: electron-builder's NSIS target needs Wine
  // on Linux, so build it with makensis from win-unpacked.
  writeIcoFromPng(path.join(repo, 'assets', 'icon.png'), path.join(dist, 'icon.ico'));
  fs.mkdirSync(path.join(dist, '.nsis-tmp'), { recursive: true });
  run('makensis', ['-DVERSION=' + version,
    '-DAPPDIR=' + path.join(dist, 'win-unpacked'),
    '-DOUTFILE=' + path.join(dist, 'DailyKnowledge-' + version + '-win-x64.exe'),
    path.join(repo, 'tools', 'daily-knowledge-installer.nsi')],
    { env: { ...process.env, TMPDIR: path.join(dist, '.nsis-tmp') } });
}

async function buildManifest(arch, fullApp) {
  const files = await Updater.hashBundleFiles(fullApp);
  const entries = [...files.entries()].sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([p, f]) => f.type === 'symlink'
      ? { path: p, type: 'symlink', target: f.target }
      : { path: p, type: 'file', size: f.size, sha256: f.sha256, mode: f.mode });
  const manifest = {
    format: Updater.MANIFEST_FORMAT, version, arch,
    generatedAt: new Date().toISOString(), files: entries,
  };
  const out = path.join(dist, `DailyKnowledge-${version}-${arch}-manifest.json`);
  fs.writeFileSync(out, JSON.stringify(manifest, null, 1) + '\n');
  return { manifest, out };
}

// Very old previous bundles (0.2.0) keep app code inside app.asar. Expand
// its entries to the plain-file layout (Contents/Resources/app/…)
// using the hashes in the asar header, so the delta diff compares
// file contents, not container formats. (Same approach as
// CozyInk's build-release.)
function expandAsarEntries(asarPath, into) {
  const fd = fs.openSync(asarPath, 'r');
  try {
    const head = Buffer.alloc(16);
    fs.readSync(fd, head, 0, 16, 0);
    const headerPickleSize = head.readUInt32LE(4);
    const headerBuf = Buffer.alloc(headerPickleSize);
    fs.readSync(fd, headerBuf, 0, headerPickleSize, 8);
    const jsonLen = headerBuf.readUInt32LE(4);
    const header = JSON.parse(headerBuf.subarray(8, 8 + jsonLen).toString('utf8'));
    (function walk(node, prefix) {
      for (const [name, entry] of Object.entries(node.files || {})) {
        const rel = prefix ? prefix + '/' + name : name;
        if (entry.files) { walk(entry, rel); continue; }
        if (entry.unpacked) continue;
        into.set('Contents/Resources/app/' + rel, {
          type: 'file', size: entry.size,
          sha256: entry.integrity && entry.integrity.hash,
          mode: entry.executable ? 0o755 : 0o644,
        });
      }
    })(header, '');
  } finally { fs.closeSync(fd); }
}

async function hashPreviousBundle(bundlePath) {
  const files = await Updater.hashBundleFiles(bundlePath);
  const asar = path.join(bundlePath, 'Contents', 'Resources', 'app.asar');
  if (fs.existsSync(asar) &&
      !fs.existsSync(path.join(bundlePath, 'Contents', 'Resources', 'app'))) {
    for (const p of [...files.keys()]) {
      if (p === 'Contents/Resources/app.asar' ||
          p.startsWith('Contents/Resources/app.asar.unpacked/')) files.delete(p);
    }
    expandAsarEntries(asar, files);
  }
  return files;
}

async function buildDelta(arch, fullApp, manifest) {
  const prevBundle = path.resolve(prevBundles[arch]);
  if (!fs.existsSync(prevBundle)) {
    throw new Error(`no prev ${arch} bundle at ${prevBundle}: ` +
      `delta-from-${prevVersion} cannot be generated. Snapshot the ` +
      `${prevVersion} app there before building (see header), or pass ` +
      `--prev-arm64/--prev-x64.`);
  }
  const prevFiles = await hashPreviousBundle(prevBundle);
  const diff = Updater.diffManifest(prevFiles,
    Updater.parseManifest(JSON.stringify(manifest), version));
  console.log(`delta ${arch} from ${prevVersion}: ${diff.changed.length} changed/added ` +
    `(${mb(diff.changedBytes)} uncompressed), ${diff.deleted.length} deleted, ` +
    `${diff.unchanged} unchanged`);
  for (const f of diff.changed) console.log('  changed:', f.path);
  const out = path.join(dist,
    `DailyKnowledge-${version}-delta-from-${prevVersion}-${arch}.zip`);
  fs.rmSync(out, { force: true });
  const filePaths = diff.changed.filter((f) => f.type === 'file').map((f) => f.path);
  if (filePaths.length) {
    run('zip', ['-9', '-q', '-X', '--symlinks', out, ...filePaths], { cwd: fullApp });
  } else {
    run('zip', ['-q', '-X', out, '-j', '/dev/null']);
  }
  return { out, diff };
}

async function main() {
  fs.mkdirSync(dist, { recursive: true });
  buildBundles();
  const assets = [
    path.join(dist, `Daily Knowledge-${version}-arm64-mac.zip`),
    path.join(dist, `Daily Knowledge-${version}-mac.zip`),
    path.join(dist, `Daily Knowledge-${version}-win.zip`),
    path.join(dist, `DailyKnowledge-${version}-win-x64.exe`),
  ];
  for (const arch of ['arm64', 'x64']) {
    const { manifest, out } = await buildManifest(arch, builtApps[arch]);
    assets.push(out);
    const delta = await buildDelta(arch, builtApps[arch], manifest);
    if (delta) assets.push(delta.out);
  }
  // electron-builder side files are not release assets.
  for (const f of fs.readdirSync(dist)) {
    if (/\.blockmap$/.test(f) || /^latest.*\.yml$/.test(f) ||
        f === 'builder-debug.yml' || f === 'icon.ico') {
      fs.rmSync(path.join(dist, f), { force: true });
    }
  }
  console.log('\nrelease assets for v' + version + ':');
  const missing = [];
  for (const f of assets) {
    if (fs.existsSync(f)) console.log('  ' + path.basename(f) + '  ' + sizeOf(f) + ' bytes (' + mb(sizeOf(f)) + ')');
    else { console.log('  MISSING: ' + path.basename(f)); missing.push(path.basename(f)); }
  }
  if (missing.length) {
    throw new Error('release build incomplete, missing assets: ' + missing.join(', '));
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
