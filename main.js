'use strict';
const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const Updater = require('./main/updater.js');
const { allowedTranslateUrl } = require('./main/translate-allowlist.js');

let mainWindow = null;

/* ---- In-app updater (0.2.1), adapted from CozyInk ----
   main/updater.js checks GitHub Releases (public, tokenless),
   downloads + digest-verifies the arch-correct package, applies
   the per-file delta when published for the installed version
   (full-zip swap fallback on Mac, silent NSIS on Windows) and
   relaunches. Quiet check ~4s after launch: an available update
   only badges the Profile nav item; failures stay silent. The
   downloaded asset always comes from a fresh check here in main,
   never from the renderer. */
let lastUpdateCheck = null;
let updateCheckPromise = null;
let updateInstalling = false;

function publicUpdateCheck(check) {
  if (!check) return null;
  return {
    status: check.status, code: check.code || null,
    message: check.message || null,
    currentVersion: check.currentVersion,
    latestVersion: check.latestVersion || null,
    releaseName: check.releaseName || null,
    notes: check.notes || '', publishedAt: check.publishedAt || null,
    checkedAt: check.checkedAt || null,
    asset: check.asset ? { name: check.asset.name, size: check.asset.size } : null,
    delta: check.delta
      ? { size: check.delta.delta.size, manifestSize: check.delta.manifest.size } : null,
  };
}
function updaterState() {
  return {
    currentVersion: app.getVersion(), packaged: app.isPackaged,
    platform: process.platform, arch: process.arch,
    installing: updateInstalling,
    lastCheck: publicUpdateCheck(lastUpdateCheck),
  };
}
function broadcastUpdaterState() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:state', updaterState());
  }
}
function sendUpdateProgress(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:progress', payload);
  }
}
let updateCheckQuiet = false;
function runUpdateCheck(quiet) {
  if (updateCheckPromise) {
    if (quiet || !updateCheckQuiet) return updateCheckPromise;
    return updateCheckPromise.catch(() => null).then(() => runUpdateCheck(false));
  }
  updateCheckQuiet = !!quiet;
  updateCheckPromise = (async () => {
    try {
      lastUpdateCheck = await Updater.checkForUpdates({
        currentVersion: app.getVersion(), arch: process.arch, platform: process.platform,
      });
    } catch (err) {
      if (quiet) return null;
      lastUpdateCheck = {
        status: 'error', code: err.code || 'error',
        message: err.message || String(err),
        currentVersion: app.getVersion(), checkedAt: new Date().toISOString(),
      };
    }
    broadcastUpdaterState();
    return publicUpdateCheck(lastUpdateCheck);
  })();
  const mine = updateCheckPromise;
  mine.finally(() => { if (updateCheckPromise === mine) updateCheckPromise = null; })
    .catch(() => {});
  return mine;
}
function scheduleQuietUpdateCheck() {
  if (!app.isPackaged) return;
  const timer = setTimeout(() => runUpdateCheck(true).catch(() => {}), 4000);
  if (timer.unref) timer.unref();
}
async function cleanupPendingUpdate() {
  try {
    const result = await Updater.cleanupPendingUpdate({
      dir: app.getPath('userData'), currentVersion: app.getVersion(),
      currentAppPath: Updater.currentAppBundlePath(app.getPath('exe')),
    });
    if (result.cleaned) console.log('Updater: cleaned up previous-version backup');
  } catch (err) { console.error('Updater backup cleanup failed:', err); }
}
async function installUpdate() {
  if (updateInstalling) {
    return { status: 'error', code: 'busy', message: 'An update is already being installed.' };
  }
  updateInstalling = true; broadcastUpdaterState();
  try { return await installUpdateInner(); }
  finally { updateInstalling = false; broadcastUpdaterState(); }
}
const errResult = (err) => ({ status: 'error', code: err.code || 'install-failed',
  message: err.message || String(err) });

async function installUpdateInner() {
  if (!app.isPackaged || (process.platform !== 'darwin' && process.platform !== 'win32')) {
    return { status: 'error', code: 'not-packaged',
      message: 'In-app updating works in the packaged Daily Knowledge app on macOS and Windows. ' +
        'This copy is running unpackaged, so download the new version from GitHub Releases instead.' };
  }
  const fresh = await runUpdateCheck(false);
  if (!fresh || fresh.status === 'error' || fresh.status === 'up-to-date') return fresh;

  if (process.platform === 'win32') {
    if (!lastUpdateCheck || !lastUpdateCheck.asset) {
      return { status: 'error', code: 'no-asset',
        message: 'Daily Knowledge ' + Updater.displayVersion(fresh.latestVersion) +
          ' is available, but that release has no downloadable Windows installer.',
        latestVersion: fresh.latestVersion };
    }
    try {
      const result = await Updater.performWindowsUpdate({
        check: lastUpdateCheck, tmpRoot: app.getPath('temp'), onProgress: sendUpdateProgress,
      });
      try { Updater.writePending(app.getPath('userData'), {
        newVersion: result.version, previousVersion: app.getVersion(),
        backupPath: null, deltaBackupDir: null, installedAt: new Date().toISOString(),
      }); } catch (e) { /* marker only */ }
      sendUpdateProgress({ stage: 'restarting', message: 'Update installed. Restarting Daily Knowledge…' });
      setTimeout(() => app.quit(), 900); // NSIS installer relaunches
      return { status: 'restarting', version: result.version };
    } catch (err) {
      sendUpdateProgress({ stage: 'error', message: err.message || String(err) });
      return errResult(err);
    }
  }

  const currentAppPath = Updater.currentAppBundlePath(app.getPath('exe'));
  if (!currentAppPath) {
    return { status: 'error', code: 'no-bundle',
      message: 'Daily Knowledge could not find its own app bundle, so it cannot update itself. ' +
        'Download the new version from GitHub Releases instead.' };
  }
  if (currentAppPath.includes('/AppTranslocation/')) {
    return { status: 'error', code: 'translocated',
      message: 'Daily Knowledge is running from a temporary translocated location. ' +
        'Move the app into your Applications folder, launch it from there, then update.' };
  }
  try {
    await fs.promises.access(path.dirname(currentAppPath), fs.constants.W_OK);
  } catch (e) {
    return { status: 'error', code: 'not-writable',
      message: 'Daily Knowledge cannot write to the folder it lives in (' +
        path.dirname(currentAppPath) + '), so it cannot replace itself. ' +
        'Move Daily Knowledge.app somewhere you own, like Applications, then try again.' };
  }
  if (!lastUpdateCheck || (!lastUpdateCheck.asset && !lastUpdateCheck.delta)) {
    return { status: 'error', code: 'no-asset',
      message: 'Daily Knowledge ' + Updater.displayVersion(fresh.latestVersion) +
        ' is available, but that release has no downloadable macOS package for this Mac, ' +
        'so it cannot be installed from inside the app.',
      latestVersion: fresh.latestVersion };
  }
  try {
    let result = null;
    if (lastUpdateCheck.delta) {
      try {
        result = await Updater.performDeltaUpdate({
          check: lastUpdateCheck, currentAppPath,
          userDataDir: app.getPath('userData'), tmpRoot: app.getPath('temp'),
          onProgress: sendUpdateProgress,
        });
      } catch (deltaErr) {
        console.error('Updater: delta failed, falling back to full zip:', deltaErr);
        sendUpdateProgress({ stage: 'installing',
          message: 'The delta update could not be applied, so Daily Knowledge is ' +
            'downloading the regular update package instead…' });
      }
    }
    if (!result) {
      result = await Updater.performUpdate({
        check: lastUpdateCheck, currentAppPath,
        userDataDir: app.getPath('userData'), tmpRoot: app.getPath('temp'),
        onProgress: sendUpdateProgress,
        copyImpl: (src, dest) => new Promise((resolve, reject) => {
          require('child_process').execFile('/usr/bin/ditto', [src, dest],
            (err) => (err ? reject(err) : resolve()));
        }),
      });
    }
    try { Updater.writePending(app.getPath('userData'), {
      newVersion: result.version, previousVersion: app.getVersion(),
      backupPath: result.backupPath || null, deltaBackupDir: result.backupDir || null,
      installedAt: new Date().toISOString(),
    }); } catch (e) { console.error('Updater: pending marker failed:', e); }
    sendUpdateProgress({ stage: 'restarting', message: 'Update installed. Restarting Daily Knowledge…' });
    setTimeout(() => { app.relaunch(); app.quit(); }, 900);
    return { status: 'restarting', version: result.version };
  } catch (err) {
    sendUpdateProgress({ stage: 'error', message: err.message || String(err) });
    return errResult(err);
  }
}

/* Dev-only screenshot hooks (never packaged): env vars select
   view/language/seed/update state via argv flags for preload. */
function devScreenshotArgs() {
  if (app.isPackaged || !process.env.DAILY_KNOWLEDGE_SCREENSHOT) return [];
  const map = {
    DAILY_KNOWLEDGE_SHOT_VIEW: '--dk-dev-view=',
    DAILY_KNOWLEDGE_SHOT_LANG: '--dk-dev-lang=',
    DAILY_KNOWLEDGE_SHOT_SEED: '--dk-dev-seed=',
    DAILY_KNOWLEDGE_SHOT_UPDATE: '--dk-dev-update=',
    DAILY_KNOWLEDGE_SHOT_SCROLL: '--dk-dev-scroll=',
  };
  return Object.entries(map)
    .filter(([env]) => process.env[env])
    .map(([env, flag]) => flag + process.env[env]);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1080, minHeight: 700,
    backgroundColor: '#faf6ec', title: 'Mỗi ngày một kiến thức',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false,
      additionalArguments: devScreenshotArgs(),
    },
  });
  mainWindow = win;
  win.on('closed', () => { if (mainWindow === win) mainWindow = null; });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', e => e.preventDefault());
  if (!app.isPackaged && process.env.DAILY_KNOWLEDGE_SCREENSHOT) {
    win.webContents.once('did-finish-load', async () => {
      await new Promise(r => setTimeout(r, 1100));
      const img = await win.webContents.capturePage();
      fs.writeFileSync(process.env.DAILY_KNOWLEDGE_SCREENSHOT, img.toPNG());
      app.quit();
    });
  }
}

/* ---- Vocabulary export for CozyInk (0.4) ----
   The renderer builds the flashcard text; main only shows the
   native save dialog and writes the file (UTF-8). Payload is
   validated here: sender must be the app window, text a
   bounded non-empty string, filename reduced to a safe .txt
   basename so it can never escape the chosen folder. */
async function saveVocabExport(event, payload) {
  if (!mainWindow || event.sender !== mainWindow.webContents) {
    return { saved: false, error: 'unknown-sender' };
  }
  const text = payload && payload.text;
  if (typeof text !== 'string' || !text || text.length > 1000000) {
    return { saved: false, error: 'invalid-text' };
  }
  let filename = path.basename(String((payload && payload.filename) || ''))
    .replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^\.+/, '');
  if (!filename || filename === '.txt') filename = 'daily-knowledge-vocab-cozyink.txt';
  if (!/\.txt$/i.test(filename)) filename += '.txt';
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: path.join(app.getPath('downloads'), filename),
      filters: [{ name: 'Text', extensions: ['txt'] }],
    });
    if (result.canceled || !result.filePath) return { saved: false, canceled: true };
    fs.writeFileSync(result.filePath, text, 'utf8');
    return { saved: true };
  } catch (err) {
    return { saved: false, error: String((err && err.message) || err) };
  }
}

/* ---- Contextual translation fetch (0.5) ----
   Renderer asks main to GET one allowlisted translation /
   dictionary URL (Google gtx + clients5, MyMemory, vi.wiktionary)
   with a Chrome-Mac UA and an 8s timeout, so translation does
   not depend on renderer CORS/CSP. Sender must be the app
   window; URL must pass the per-host path allowlist
   (main/translate-allowlist.js, credentials rejected);
   redirects are refused and the final URL re-validated, so an
   allowlisted endpoint cannot bounce the fetch elsewhere.
   Response is bounded JSON.
   Returns {ok, status, json} or {ok:false, error}. */
async function translateFetch(event, payload) {
  if (!mainWindow || event.sender !== mainWindow.webContents) {
    return { ok: false, error: 'unknown-sender' };
  }
  const url = allowedTranslateUrl(payload && payload.url);
  if (!url) return { ok: false, error: 'host-not-allowed' };
  try {
    const res = await fetch(url.href, {
      redirect: 'error',
      headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ' +
        'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' },
      signal: AbortSignal.timeout(8000),
    });
    if (res.url && !allowedTranslateUrl(res.url)) {
      return { ok: false, error: 'redirect-not-allowed' };
    }
    const text = await res.text();
    if (text.length > 2000000) return { ok: false, error: 'too-large' };
    let json = null;
    try { json = JSON.parse(text); } catch (e) { /* non-JSON body */ }
    return { ok: res.ok, status: res.status, json };
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) };
  }
}

app.whenReady().then(() => {
  ipcMain.handle('updater:get-state', () => updaterState());
  ipcMain.handle('updater:check', () => runUpdateCheck(false));
  ipcMain.handle('updater:install', () => installUpdate());
  ipcMain.handle('vocab:export-save', saveVocabExport);
  ipcMain.handle('translate:fetch', translateFetch);
  createWindow();
  cleanupPendingUpdate();
  scheduleQuietUpdateCheck();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
