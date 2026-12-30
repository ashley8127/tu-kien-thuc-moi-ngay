'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const V = require('../src/vocab.js');

test('normalise strips punctuation/case/quotes, drops possessive', () => {
  assert.equal(V.normalise('Painters,'), 'painters');
  assert.equal(V.normalise('  “Ultramarine” '), 'ultramarine');
  assert.equal(V.normalise('(reserved)'), 'reserved');
  assert.equal(V.normalise('Mary’s'), 'mary');
  assert.equal(V.normalise("painter's"), 'painter');
  assert.equal(V.normalise('well-known'), 'well-known');
  assert.equal(V.normalise('kiến'), 'kiến'); // Vietnamese kept as-is
  assert.equal(V.normalise('465'), '');
  assert.equal(V.normalise(''), '');
  assert.equal(V.normalise(null), '');
  assert.equal(V.normalise(undefined), '');
});

test('lemma candidates: spec cases resolve to base forms first', () => {
  const cases = [
    ['painters', 'painter'], ['reserved', 'reserve'],
    ['studies', 'study'], ['running', 'run'], ['bigger', 'big'],
    ['children', 'child'], ['went', 'go'], ['watches', 'watch'],
    ['making', 'make'], ['stopped', 'stop'], ['happier', 'happy'],
    ['largest', 'large'], ['quickly', 'quick'], ['studied', 'study'],
    ['hoped', 'hope'], ['noted', 'note'],
  ];
  for (const [surface, lemma] of cases) {
    const cands = V.lemmaCandidates(surface);
    assert.equal(cands[0], surface, surface);
    assert.ok(cands.slice(1, 5).includes(lemma),
      `${surface}: ${lemma} not in ${cands.join(',')}`);
    // the true lemma must precede any shorter trap stem
    assert.ok(cands.indexOf(lemma) <= 3, `${surface}: ${cands.join(',')}`);
  }
});

test('lemma ordering beats trap stems (reviewer blockers)', () => {
  const cases = [
    ['changes', 'change', 'chang'], ['names', 'name', 'nam'],
    ['notes', 'note', 'not'], ['ones', 'one', 'on'],
    ['tones', 'tone', 'ton'], ['games', 'game', 'gam'],
    ['uses', 'use', 'us'], ['sees', 'see', 'se'],
    ['cares', 'care', 'car'], ['gives', 'give', 'gif'],
    ['using', 'use', 'us'], ['naming', 'name', 'nam'],
    ['noting', 'note', 'not'], ['hoping', 'hope', 'hop'],
    ['hoped', 'hope', 'hop'], ['noted', 'note', 'not'],
  ];
  for (const [surface, lemma, trap] of cases) {
    const cands = V.lemmaCandidates(surface);
    assert.ok(cands.indexOf(lemma) > 0, `${surface}: ${cands.join(',')}`);
    assert.ok(cands.indexOf(lemma) < cands.indexOf(trap) || !cands.includes(trap),
      `${surface}: ${lemma} must precede ${trap} in ${cands.join(',')}`);
  }
});

test('irregular/contraction map synced from build tool', () => {
  const cases = [
    ['born', 'bear'], ['taught', 'teach'], ['bound', 'bind'],
    ['lent', 'lend'], ['swept', 'sweep'], ['dug', 'dig'],
    ['hid', 'hide'], ['laid', 'lay'], ['fed', 'feed'],
    ['caught', 'catch'], ['bore', 'bear'], ["doesn't", 'do'],
    ["can't", 'can'], ['quizzes', 'quiz'],
    ['fishermen', 'fisherman'], ['nuclei', 'nucleus'],
    ['got', 'get'], ['gotten', 'get'], ['forgot', 'forget'],
    ['mistaken', 'mistake'], ['arose', 'arise'], ['hindus', 'hindu'],
  ];
  for (const [surface, lemma] of cases) {
    assert.ok(V.lemmaCandidates(surface).slice(0, 4).includes(lemma),
      `${surface} -> ${lemma}: ${V.lemmaCandidates(surface).join(',')}`);
  }
  assert.ok(V.lemmaCandidates('e-books').slice(0, 4).includes('book'));
});

// Stub online sources: every word in `entries` has a VI Wiktionary
// extract; everything else is missing there and 404s on the EN API.
function stubFetch(entries) {
  return async url => {
    const word = decodeURIComponent(url.split(/titles=|\/en\//).pop());
    if (url.includes('wiktionary')) {
      const page = entries[word]
        ? { extract: `\n== Tiếng Anh ==\n\n=== Danh từ ===\n${word}\n\nNghĩa của ${word}.\n` }
        : { missing: '' };
      return { ok: true, status: 200,
        json: async () => ({ query: { pages: { 1: page } } }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
}

test('lookupOnline picks the real lemma over trap entries', async () => {
  const traps = ['not', 'nam', 'us', 'gam', 'car', 'gif', 'se', 'on', 'ton', 'chang', 'hop'];
  const real = ['change', 'name', 'note', 'one', 'tone', 'game', 'use',
    'see', 'care', 'give', 'hope', 'painter', 'study', 'run', 'big',
    'child', 'go', 'bear', 'do', 'can', 'quiz', 'book', 'hindu'];
  const entries = Object.fromEntries([...traps, ...real].map(w => [w, true]));
  const cases = [
    ['changes', 'change'], ['names', 'name'], ['notes', 'note'],
    ['ones', 'one'], ['uses', 'use'], ['gives', 'give'],
    ['using', 'use'], ['naming', 'name'], ['noting', 'note'],
    ['hoping', 'hope'], ['painters', 'painter'], ['studies', 'study'],
    ['running', 'run'], ['bigger', 'big'], ['children', 'child'],
    ['went', 'go'], ['born', 'bear'], ["doesn't", 'do'],
    ["can't", 'can'], ['quizzes', 'quiz'], ['e-books', 'book'],
    ['hindus', 'hindu'],
  ];
  for (const [surface, lemma] of cases) {
    const r = await V.lookupOnline(surface, { fetch: stubFetch(entries) });
    assert.equal(r.found, true, surface);
    assert.equal(r.lemma, lemma, surface);
    assert.equal(r.vi, `Nghĩa của ${lemma}`, surface);
  }
});

test('lookupOnline: cache hit is instant/offline, miss is cached', async () => {
  let fetches = 0;
  const counting = async (...a) => { fetches++; return stubFetch({ pigment: true })(...a); };
  const cache = {};
  const deps = { fetch: counting,
    cacheGet: k => cache[k] || null,
    cacheSet: (k, v) => { cache[k] = v; } };
  const first = await V.lookupOnline('pigment', deps);
  assert.equal(first.found, true);
  assert.equal(first.cached, false);
  assert.ok(cache.pigment && cache.pigment.vi && cache.pigment.ts);
  const before = fetches;
  const second = await V.lookupOnline('pigments', deps);
  assert.equal(second.lemma, 'pigment');
  assert.equal(second.cached, true);
  // surface 'pigments' is queried, then cached lemma hits w/o fetch
  assert.ok(fetches - before <= 2);
});

test('lookupOnline: offline vs not-found are distinct', async () => {
  const offline = await V.lookupOnline('pigment', {
    fetch: async () => { throw new Error('network down'); } });
  assert.equal(offline.found, false);
  assert.equal(offline.error, 'offline');
  const missing = await V.lookupOnline('zzzzqq', { fetch: stubFetch({}) });
  assert.equal(missing.found, false);
  assert.equal(missing.error, null);
  const viet = await V.lookupOnline('kiến', { fetch: stubFetch({}) });
  assert.equal(viet.found, false);
  assert.equal(viet.word, 'kiến');
});

const PIGMENT_EXTRACT = `
== Tiếng Anh ==


=== Cách phát âm ===
IPA: /ˈpɪɡ.mənt/


=== Danh từ ===
pigment  /ˈpɪɡ.mənt/

Chất màu, chất nhuộm.
(Sinh vật học) Chất sắc, sắc tố (của tế bào).


=== Tham khảo ===
Hồ Ngọc Đức (biên tập) (2003), Việt–Việt[1] (DICT)


== Tiếng Pháp ==

=== Danh từ ===

pigment gđ /piɡ.mɑ̃/

Chất màu (để chế sơn... ).
`;

test('parseViWiktionary: pigment extract (recorded shape)', () => {
  assert.deepEqual(V.parseViWiktionary(PIGMENT_EXTRACT), {
    ipa: '/ˈpɪɡ.mənt/', posCode: 'n',
    vi: 'Chất màu, chất nhuộm; Chất sắc, sắc tố (của tế bào)',
  });
  // inflection-only entry -> null so lookup falls to the lemma
  assert.equal(V.parseViWiktionary(
    '\n== Tiếng Anh ==\n\n=== Danh từ ===\npainters\n\nSố nhiều của painter.\n'), null);
  // no English section / junk -> null
  assert.equal(V.parseViWiktionary('\n== Tiếng Pháp ==\n\n=== Danh từ ===\nx\n\nNghĩa.\n'), null);
  assert.equal(V.parseViWiktionary(''), null);
  assert.equal(V.parseViWiktionary(null), null);
  // usage examples are skipped, senses capped at 3
  const change = V.parseViWiktionary(`\n== Tiếng Anh ==\n\n=== Cách phát âm ===\nIPA(ghi chú): /tʃeɪndʒ/\n\n=== Danh từ ===\nchange  /ˈtʃeɪndʒ/\n\nSự thay đổi.\nto undergo a change — thay đổi\nTiền lẻ.\nTrăng non.\nNghĩa thứ tư.\n`);
  assert.equal(change.ipa, '/tʃeɪndʒ/');
  assert.equal(change.vi, 'Sự thay đổi; Tiền lẻ; Trăng non');
});

test('parseDictionaryApi: definition, IPA, POS, audio', () => {
  const json = [{
    word: 'pigment', phonetic: '/ˈpɪɡ.mənt/',
    phonetics: [{ text: '/ˈpɪɡ.mənt/',
      audio: 'https://api.dictionaryapi.dev/media/pronunciations/en/pigment-uk.mp3' }],
    meanings: [{ partOfSpeech: 'noun', definitions: [
      { definition: 'Any color in plant or animal cells' }] }],
  }];
  assert.deepEqual(V.parseDictionaryApi(json), {
    ipa: '/ˈpɪɡ.mənt/', posCode: 'n',
    en: 'Any color in plant or animal cells',
    audio: 'https://api.dictionaryapi.dev/media/pronunciations/en/pigment-uk.mp3',
  });
  assert.equal(V.parseDictionaryApi({ title: 'No Definitions Found' }), null);
  assert.equal(V.parseDictionaryApi([]), null);
  assert.equal(V.parseDictionaryApi(null), null);
});

test('posLabel covers every contract code in VI and EN', () => {
  for (const code of ['n', 'v', 'adj', 'adv', 'prep', 'pron', 'conj', 'det', 'aux', 'interj', 'num']) {
    assert.ok(V.posLabel(code, 'vi'), code);
    assert.ok(V.posLabel(code, 'en'), code);
  }
  assert.equal(V.posLabel('n', 'vi'), 'danh từ');
  assert.equal(V.posLabel('v', 'en'), 'verb');
  assert.equal(V.posLabel('', 'vi'), '');
  assert.equal(V.posLabel('bogus', 'en'), '');
});

const entry = (lemma, extra = {}) => ({
  lemma, word: lemma, ipa: '', pos: 'n', vi: `nghĩa ${lemma}`,
  en: `meaning ${lemma}`, context: `A sentence with ${lemma}.`,
  sourceId: 9, sourceTitle: { vi: 'Bài gốc', en: 'Source piece' },
  savedAt: '2026-12-26T00:00:00.000Z', ...extra,
});

test('vocab add: newest first, dedupe by lemma keeps savedAt, updates context', () => {
  let r = V.addEntry([], entry('painter', { word: 'painters' }));
  assert.equal(r.added, true);
  assert.equal(r.list.length, 1);
  r = V.addEntry(r.list, entry('reserve'));
  assert.deepEqual(r.list.map(e => e.lemma), ['reserve', 'painter']);
  const before = r.list;
  r = V.addEntry(before, entry('painter', {
    word: 'painter', context: 'A newer sentence.',
    savedAt: '2027-01-01T00:00:00.000Z',
  }));
  assert.equal(r.added, false);
  assert.equal(r.list.length, 2); // no duplicate row
  const painter = r.list.find(e => e.lemma === 'painter');
  assert.equal(painter.context, 'A newer sentence.'); // context refreshed
  assert.equal(painter.savedAt, '2026-12-26T00:00:00.000Z'); // original date kept
  assert.equal(before.find(e => e.lemma === 'painter').context,
    'A sentence with painter.'); // input list not mutated
  assert.equal(V.hasEntry(r.list, 'painter'), true);
  assert.equal(V.hasEntry(r.list, 'ultramarine'), false);
});

test('vocab re-save: meaning fields refresh, savedAt kept, no wipe', () => {
  let r = V.addEntry([], entry('ultramarine', {
    vi: 'siêu biển', sentenceVi: 'Câu cũ.', kind: 'word',
    ipa: '/ˌʌltrəˈməriːn/', en: 'a blue pigment', pos: 'n',
  }));
  // Re-save the same lemma as a phrase with a better meaning:
  // vi/sentenceVi/kind must not stay stale.
  r = V.addEntry(r.list, entry('ultramarine', {
    word: 'ultramarine', vi: 'màu xanh biếc',
    sentenceVi: 'Chất màu xanh biếc đắt hơn vàng.', kind: 'phrase',
    context: 'Ultramarine cost more than gold.',
    ipa: '', en: '', pos: '', // empty: must not wipe dict fields
    savedAt: '2027-01-01T00:00:00.000Z',
  }));
  assert.equal(r.added, false);
  assert.equal(r.list.length, 1);
  const e = r.list[0];
  assert.equal(e.vi, 'màu xanh biếc');
  assert.equal(e.sentenceVi, 'Chất màu xanh biếc đắt hơn vàng.');
  assert.equal(e.kind, 'phrase');
  assert.equal(e.context, 'Ultramarine cost more than gold.');
  assert.equal(e.ipa, '/ˌʌltrəˈməriːn/'); // not wiped by empty
  assert.equal(e.en, 'a blue pigment');
  assert.equal(e.pos, 'n');
  assert.equal(e.savedAt, '2026-12-26T00:00:00.000Z'); // original kept
  // Non-empty en/ipa/pos do overwrite.
  r = V.addEntry(r.list, entry('ultramarine', {
    vi: 'màu xanh biếc', ipa: '/new/', en: 'deep blue', pos: 'adj',
  }));
  assert.equal(r.list[0].ipa, '/new/');
  assert.equal(r.list[0].en, 'deep blue');
  assert.equal(r.list[0].pos, 'adj');
  assert.equal(r.list[0].savedAt, '2026-12-26T00:00:00.000Z');
});

test('vocab remove and search (diacritic-insensitive, all fields)', () => {
  const list = [
    entry('ultramarine', { vi: 'màu xanh đậm', context: 'Ultramarine cost more than gold.' }),
    entry('painter', { vi: 'họa sĩ' }),
    entry('reserve', { vi: 'dành riêng', en: 'to keep aside' }),
  ];
  assert.deepEqual(V.removeEntry(list, 'painter').map(e => e.lemma),
    ['ultramarine', 'reserve']);
  assert.equal(V.removeEntry(list, 'nope').length, 3);
  assert.equal(V.searchEntries(list, '').length, 3);
  assert.deepEqual(V.searchEntries(list, 'ULTRA').map(e => e.lemma), ['ultramarine']);
  assert.deepEqual(V.searchEntries(list, 'hoa si').map(e => e.lemma), ['painter']); // no diacritics
  assert.deepEqual(V.searchEntries(list, 'dành').map(e => e.lemma), ['reserve']);
  assert.deepEqual(V.searchEntries(list, 'gold').map(e => e.lemma), ['ultramarine']); // context
  assert.equal(V.searchEntries(list, 'bài gốc').length, 3); // source title
  assert.equal(V.searchEntries(list, 'xyz').length, 0);
  assert.deepEqual(V.searchEntries(null, 'x'), []);
});
