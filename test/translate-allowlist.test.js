'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { allowedTranslateUrl } = require('../main/translate-allowlist.js');

test('allowlist: exact provider endpoints pass', () => {
  for (const u of [
    'https://translate.googleapis.com/translate_a/single?client=gtx&q=hi',
    'https://clients5.google.com/translate_a/t?client=dict-chrome-ex&q=hi',
    'https://api.mymemory.translated.net/get?langpair=en|vi&q=hi',
    'https://vi.wiktionary.org/w/api.php?action=query&titles=hi',
  ]) assert.ok(allowedTranslateUrl(u), u);
});

test('allowlist: other paths/hosts/schemes/credentials rejected', () => {
  for (const u of [
    // Right host, wrong path (host-only allowlist would pass).
    'https://translate.googleapis.com/translate_a/t?q=hi',
    'https://clients5.google.com/translate_a/single?q=hi',
    'https://api.mymemory.translated.net/set?q=hi',
    'https://vi.wiktionary.org/wiki/Ultramarine',
    'https://vi.wiktionary.org/w/api.php/extra',
    // Credentials, scheme, lookalike hosts, garbage.
    'https://user:pass@translate.googleapis.com/translate_a/single?q=hi',
    'https://user@vi.wiktionary.org/w/api.php',
    'http://translate.googleapis.com/translate_a/single?q=hi',
    'https://translate.googleapis.com.evil.example/translate_a/single',
    'https://evil.example/translate_a/single',
    'not a url', '', null, undefined,
  ]) assert.equal(allowedTranslateUrl(u), null, String(u));
});
