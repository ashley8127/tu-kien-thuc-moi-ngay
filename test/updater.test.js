'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const fsp = require('fs/promises');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const U = require('../main/updater.js');

const DL = 'https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.3.0/';
const asset = (name, size = 1000) => ({
  id: name.length, name, size, browser_download_url: DL + name,
  digest: 'sha256:' + 'a'.repeat(64),
});
const RELEASE_ASSETS = [
  asset('Daily Knowledge-0.3.0-arm64-mac.zip', 110),
  asset('Daily Knowledge-0.3.0-mac.zip', 120),
  asset('Daily Knowledge-0.3.0-win.zip', 130),
  asset('DailyKnowledge-0.3.0-win-x64.exe', 140),
  asset('DailyKnowledge-0.3.0-arm64-manifest.json', 10),
  asset('DailyKnowledge-0.3.0-x64-manifest.json', 10),
  asset('DailyKnowledge-0.3.0-delta-from-0.2.1-arm64.zip', 20),
  asset('DailyKnowledge-0.3.0-delta-from-0.2.1-x64.zip', 20),
  asset('Daily Knowledge-0.3.0-arm64-mac.zip.blockmap', 5),
];

test('version compare + display', () => {
  assert.equal(U.compareVersions('0.2.1', '0.2.0'), 1);
  assert.equal(U.compareVersions('v0.3.0', '0.2.1'), 1);
  assert.equal(U.compareVersions('0.2.1', '0.2.1'), 0);
  assert.equal(U.isNewerVersion('0.2.0', '0.2.1'), false);
  assert.equal(U.displayVersion('0.2.1'), '0.2');
  assert.equal(U.displayVersion('1.10.3'), '1.10');
});

test('selectAsset: arch-specific mac, windows exe, exclusions', () => {
  const arm = U.selectAsset(RELEASE_ASSETS, { version: '0.3.0', arch: 'arm64', platform: 'darwin' });
  assert.equal(arm.name, 'Daily Knowledge-0.3.0-arm64-mac.zip');
  const intel = U.selectAsset(RELEASE_ASSETS, { version: '0.3.0', arch: 'x64', platform: 'darwin' });
  assert.equal(intel.name, 'Daily Knowledge-0.3.0-mac.zip');
  const win = U.selectAsset(RELEASE_ASSETS, { version: '0.3.0', arch: 'x64', platform: 'win32' });
  assert.equal(win.name, 'DailyKnowledge-0.3.0-win-x64.exe');
  // Wrong-arch only -> nothing; unpinned URL -> nothing.
  assert.equal(U.selectAsset([asset('Daily Knowledge-0.3.0-arm64-mac.zip')],
    { version: '0.3.0', arch: 'x64', platform: 'darwin' }), null);
  const evil = { ...asset('Daily Knowledge-0.3.0-arm64-mac.zip'),
    browser_download_url: 'https://evil.example.com/x.zip' };
  assert.equal(U.selectAsset([evil], { version: '0.3.0', arch: 'arm64', platform: 'darwin' }), null);
  assert.equal(U.isPinnedAssetUrl('https://api.github.com/repos/ashley8127/tu-kien-thuc-moi-ngay/releases/assets/42'), true);
  assert.equal(U.isPinnedAssetUrl('https://github.com/other/repo/releases/download/v1/x.zip'), false);
  assert.equal(U.isPinnedAssetUrl('http://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v1/x.zip'), false);
});

test('selectDeltaAssets: per-arch names only', () => {
  const arm = U.selectDeltaAssets(RELEASE_ASSETS,
    { version: '0.3.0', currentVersion: '0.2.1', arch: 'arm64' });
  assert.equal(arm.manifest.name, 'DailyKnowledge-0.3.0-arm64-manifest.json');
  assert.equal(arm.delta.name, 'DailyKnowledge-0.3.0-delta-from-0.2.1-arm64.zip');
  const intel = U.selectDeltaAssets(RELEASE_ASSETS,
    { version: '0.3.0', currentVersion: '0.2.1', arch: 'x64' });
  assert.equal(intel.delta.name, 'DailyKnowledge-0.3.0-delta-from-0.2.1-x64.zip');
  assert.equal(U.selectDeltaAssets(RELEASE_ASSETS,
    { version: '0.3.0', currentVersion: '0.2.0', arch: 'arm64' }), null);
});

test('interpretRelease: up-to-date vs update-available', () => {
  const rel = { tag_name: 'v0.3.0', name: 'Daily Knowledge 0.3', body: 'notes',
    published_at: '2027-01-01T00:00:00Z', assets: RELEASE_ASSETS };
  const up = U.interpretRelease(rel, '0.2.1', 'arm64', 'darwin');
  assert.equal(up.status, 'update-available');
  assert.equal(up.latestVersion, '0.3.0');
  assert.ok(up.asset && up.delta);
  const same = U.interpretRelease(rel, '0.3.0', 'arm64', 'darwin');
  assert.equal(same.status, 'up-to-date');
  assert.equal(same.asset, null);
});

test('parseManifest rejects unsafe paths', () => {
  const good = { format: 1, version: '0.3.0', files: [
    { path: 'Contents/Info.plist', type: 'file', size: 3, sha256: 'b'.repeat(64), mode: 0o644 }] };
  assert.equal(U.parseManifest(JSON.stringify(good), '0.3.0').files.length, 1);
  for (const bad of ['../evil', '/abs/path', 'Contents/../../evil', 'a\\b', '']) {
    const m = { format: 1, version: '0.3.0', files: [
      { path: bad, type: 'file', size: 3, sha256: 'b'.repeat(64) }] };
    assert.throws(() => U.parseManifest(JSON.stringify(m), '0.3.0'),
      /unsafe|bad-manifest/, bad);
  }
});

test('diffManifest: changed/deleted/unchanged', () => {
  const manifest = U.parseManifest(JSON.stringify({ format: 1, version: '0.3.0', files: [
    { path: 'a.txt', type: 'file', size: 3, sha256: 'b'.repeat(64) },
    { path: 'b.txt', type: 'file', size: 3, sha256: 'c'.repeat(64) },
  ] }), '0.3.0');
  const current = new Map([
    ['a.txt', { type: 'file', size: 3, sha256: 'b'.repeat(64) }],
    ['b.txt', { type: 'file', size: 3, sha256: 'd'.repeat(64) }],
    ['old.txt', { type: 'file', size: 1, sha256: 'e'.repeat(64) }],
    ['.DS_Store', { type: 'file', size: 1, sha256: 'e'.repeat(64) }],
  ]);
  const diff = U.diffManifest(current, manifest);
  assert.deepEqual(diff.changed.map(f => f.path), ['b.txt']);
  assert.deepEqual(diff.deleted, ['old.txt']);
  assert.equal(diff.unchanged, 1);
});

async function tempBundle() {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'dk-updater-test-'));
  const app = path.join(root, 'Daily Knowledge.app');
  const delta = path.join(root, 'delta');
  await fsp.mkdir(path.join(app, 'Contents'), { recursive: true });
  await fsp.mkdir(path.join(delta, 'Contents'), { recursive: true });
  await fsp.writeFile(path.join(app, 'Contents', 'keep.txt'), 'keep');
  await fsp.writeFile(path.join(app, 'Contents', 'change.txt'), 'old!');
  await fsp.writeFile(path.join(app, 'Contents', 'gone.txt'), 'gone');
  await fsp.writeFile(path.join(delta, 'Contents', 'change.txt'), 'new!');
  await fsp.writeFile(path.join(delta, 'Contents', 'added.txt'), 'added');
  const sha = s => crypto.createHash('sha256').update(s).digest('hex');
  const manifest = U.parseManifest(JSON.stringify({ format: 1, version: '0.3.0', files: [
    { path: 'Contents/keep.txt', type: 'file', size: 4, sha256: sha('keep') },
    { path: 'Contents/change.txt', type: 'file', size: 4, sha256: sha('new!') },
    { path: 'Contents/added.txt', type: 'file', size: 5, sha256: sha('added') },
  ] }), '0.3.0');
  const current = await U.hashBundleFiles(app);
  return { root, app, delta, manifest, diff: U.diffManifest(current, manifest) };
}

test('applyDelta success on temp dirs', async () => {
  const { root, app, delta, manifest, diff } = await tempBundle();
  const result = await U.applyDelta({ currentAppPath: app, manifest, diff,
    deltaDir: delta, backupDir: path.join(root, 'backup') });
  assert.equal(result.changedFiles, 2);
  assert.equal(await fsp.readFile(path.join(app, 'Contents', 'change.txt'), 'utf8'), 'new!');
  assert.equal(await fsp.readFile(path.join(app, 'Contents', 'added.txt'), 'utf8'), 'added');
  assert.equal(fs.existsSync(path.join(app, 'Contents', 'gone.txt')), false);
  await fsp.rm(root, { recursive: true, force: true });
});

test('applyDelta corrupt payload rejected, bundle untouched', async () => {
  const { root, app, delta, manifest, diff } = await tempBundle();
  await fsp.writeFile(path.join(delta, 'Contents', 'change.txt'), 'evil');
  await assert.rejects(
    U.applyDelta({ currentAppPath: app, manifest, diff,
      deltaDir: delta, backupDir: path.join(root, 'backup') }),
    /delta package does not contain a verified copy/);
  assert.equal(await fsp.readFile(path.join(app, 'Contents', 'change.txt'), 'utf8'), 'old!');
  assert.equal(fs.existsSync(path.join(app, 'Contents', 'gone.txt')), true);
  await fsp.rm(root, { recursive: true, force: true });
});

function mockFetch(body, opts = {}) {
  return async (url) => {
    if (opts.throw) throw new Error('socket hang up');
    const bytes = Buffer.from(body);
    return {
      ok: opts.status ? opts.status < 400 : true,
      status: opts.status || 200,
      headers: { get: () => null },
      json: async () => JSON.parse(body),
      body: { getReader: () => {
        let sent = false;
        return { read: async () => sent
          ? { done: true }
          : (sent = true, { done: false, value: bytes }) };
      } },
    };
  };
}

test('downloadAsset digest mismatch + missing digest rejected', async () => {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'dk-dl-test-'));
  const dest = path.join(root, 'file.zip');
  const good = { name: 'x.zip', size: 5, url: DL + 'x.zip',
    digest: 'sha256:' + crypto.createHash('sha256').update('hello').digest('hex') };
  const ok = await U.downloadAsset({ fetchImpl: mockFetch('hello'), asset: good, destPath: dest });
  assert.equal(ok.bytes, 5);
  await assert.rejects(U.downloadAsset({ fetchImpl: mockFetch('hellx'),
    asset: good, destPath: dest }), /checksum/);
  assert.equal(fs.existsSync(dest), false);
  await assert.rejects(U.downloadAsset({ fetchImpl: mockFetch('hello'),
    asset: { ...good, digest: null }, destPath: dest }), /checksum/);
  await assert.rejects(U.downloadAsset({ fetchImpl: mockFetch('hello'),
    asset: { ...good, url: 'https://evil.example.com/x.zip' }, destPath: dest }),
    /not this app's GitHub release/);
  await fsp.rm(root, { recursive: true, force: true });
});

test('checkForUpdates mock newer version + offline error', async () => {
  const release = JSON.stringify({ tag_name: 'v0.3.0', assets: RELEASE_ASSETS });
  const r = await U.checkForUpdates({ fetchImpl: mockFetch(release),
    currentVersion: '0.2.1', arch: 'x64', platform: 'darwin' });
  assert.equal(r.status, 'update-available');
  assert.equal(r.asset.name, 'Daily Knowledge-0.3.0-mac.zip');
  await assert.rejects(U.checkForUpdates({ fetchImpl: mockFetch('', { throw: true }),
    currentVersion: '0.2.1' }), /Could not reach GitHub/);
});
