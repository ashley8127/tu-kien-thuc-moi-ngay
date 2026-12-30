'use strict';
/* Allowlist for the translate:fetch IPC (0.5): the renderer may
   only GET the exact provider endpoints src/translate.js uses —
   per-host PATH allowlist, not just host, so a compromised /
   buggy renderer cannot reach other paths on those hosts.
   Credentials in the URL are rejected outright. Pure module so
   node tests can cover it (main.js itself requires Electron). */
const TRANSLATE_PATHS = {
  'translate.googleapis.com': new Set(['/translate_a/single']),
  'clients5.google.com': new Set(['/translate_a/t']),
  'api.mymemory.translated.net': new Set(['/get']),
  'vi.wiktionary.org': new Set(['/w/api.php']),
};

// Accepts a URL object or string; returns the parsed URL when
// allowed, else null.
function allowedTranslateUrl(raw) {
  let url;
  try { url = raw instanceof URL ? raw : new URL(String(raw || '')); }
  catch (e) { return null; }
  if (url.protocol !== 'https:') return null;
  if (url.username || url.password) return null;
  const paths = TRANSLATE_PATHS[url.hostname];
  if (!paths || !paths.has(url.pathname)) return null;
  if (url.href.length > 4000) return null;
  return url;
}

module.exports = { TRANSLATE_PATHS, allowedTranslateUrl };
