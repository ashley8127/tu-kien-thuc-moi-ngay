'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const V = require('../src/vocab.js');
const { DICT_EN_VI: STUB } = require('../src/dict.js');

// Fixture dictionary in the DICT_EN_VI contract shape:
// lemma -> [ipa, posCode, viMeaning, enDefinition]
const DICT = {
  painter: ['/ˈpeɪntər/', 'n', 'họa sĩ', 'a person who paints'],
  reserve: ['/rɪˈzɜːrv/', 'v', 'dành riêng', 'to keep for a special purpose'],
  study: ['/ˈstʌdi/', 'v', 'học', 'to learn about a subject'],
  run: ['/rʌn/', 'v', 'chạy', 'to move fast on your feet'],
  big: ['/bɪɡ/', 'adj', 'to, lớn', 'large in size'],
  child: ['/tʃaɪld/', 'n', 'đứa trẻ', 'a young human'],
  go: ['/ɡəʊ/', 'v', 'đi', 'to move to another place'],
  good: ['/ɡʊd/', 'adj', 'tốt', 'of high quality'],
  watch: ['/wɒtʃ/', 'v', 'xem', 'to look at for a while'],
  make: ['/meɪk/', 'v', 'làm', 'to create'],
  stop: ['/stɒp/', 'v', 'dừng lại', 'to finish moving'],
  happy: ['/ˈhæpi/', 'adj', 'vui vẻ', 'feeling pleased'],
  large: ['/lɑːrdʒ/', 'adj', 'lớn', 'big in size'],
  quick: ['/kwɪk/', 'adj', 'nhanh', 'done in a short time'],
  life: ['/laɪf/', 'n', 'cuộc sống', 'the state of being alive'],
  glass: ['/ɡlɑːs/', 'n', 'thủy tinh', 'a hard transparent material'],
  knowledge: ['/ˈnɒlɪdʒ/', 'n', 'kiến thức', 'what you have learned'],
};

test('normalise strips punctuation/case/quotes, drops possessive', () => {
  assert.equal(V.normalise('Painters,'), 'painters');
  assert.equal(V.normalise('  “Ultramarine” '), 'ultramarine');
  assert.equal(V.normalise("(reserved)"), 'reserved');
  assert.equal(V.normalise('Mary’s'), 'mary');
  assert.equal(V.normalise("painter's"), 'painter');
  assert.equal(V.normalise('well-known'), 'well-known');
  assert.equal(V.normalise('kiến'), 'kiến'); // Vietnamese kept as-is
  assert.equal(V.normalise('465'), '');
  assert.equal(V.normalise(''), '');
  assert.equal(V.normalise(null), '');
  assert.equal(V.normalise(undefined), '');
});

test('lemma cases from the spec resolve to base forms', () => {
  const cases = [
    ['painters', 'painter'],   // plural -s
    ['reserved', 'reserve'],   // -ed with e-restore
    ['studies', 'study'],      // -ies -> -y
    ['running', 'run'],        // -ing undoubling
    ['bigger', 'big'],         // -er undoubling
    ['children', 'child'],     // irregular
    ['went', 'go'],            // irregular
    ['better', 'good'],        // irregular comparative
  ];
  for (const [surface, lemma] of cases) {
    const r = V.lookup(DICT, surface);
    assert.equal(r.found, true, surface);
    assert.equal(r.lemma, lemma, surface);
    assert.equal(r.word, surface, surface);
  }
});

test('more endings: -es, -ing e-restore, -ed undouble, -ier, -ly, -ves', () => {
  const cases = [
    ['watches', 'watch'], ['making', 'make'], ['stopped', 'stop'],
    ['happier', 'happy'], ['largest', 'large'], ['quickly', 'quick'],
    ['lives', 'life'], ['studied', 'study'],
  ];
  for (const [surface, lemma] of cases) {
    assert.equal(V.lookup(DICT, surface).lemma, lemma, surface);
  }
  // -ss is never stripped as a plural: exact entry wins
  assert.equal(V.lookup(DICT, 'glass').lemma, 'glass');
  // exact hit beats a derived candidate
  const withBetter = { ...DICT, better: ['/ˈbetər/', 'adj', 'tốt hơn', 'comparative of good'] };
  assert.equal(V.lookup(withBetter, 'better').lemma, 'better');
});

test('lookup returns ipa/pos/vi/en; not-found and Vietnamese are friendly misses', () => {
  const r = V.lookup(DICT, 'Knowledge.');
  assert.deepEqual(r, {
    found: true, word: 'knowledge', lemma: 'knowledge',
    ipa: '/ˈnɒlɪdʒ/', pos: 'n', vi: 'kiến thức', en: 'what you have learned',
  });
  for (const w of ['kiến', 'thức', 'zzzzqq', '465', '', null]) {
    const miss = V.lookup(DICT, w);
    assert.equal(miss.found, false, String(w));
    assert.equal(miss.lemma, null, String(w));
  }
  assert.equal(V.lookup(DICT, 'kiến').word, 'kiến');
  assert.equal(V.lookup(null, 'knowledge').found, false);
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

test('bundled dictionary honours the contract and has the demo words', () => {
  for (const w of ['ultramarine', 'pigment', 'precious', 'painter', 'reserve', 'knowledge']) {
    assert.ok(Array.isArray(STUB[w]), w);
    assert.equal(STUB[w].length, 4, w);
  }
  const codes = new Set(['n', 'v', 'adj', 'adv', 'prep', 'pron', 'conj', 'det', 'aux', 'interj', 'num', '']);
  for (const [lemma, entry] of Object.entries(STUB)) {
    assert.equal(lemma, lemma.toLowerCase(), lemma);
    assert.ok(codes.has(entry[1]), `${lemma}: ${entry[1]}`);
    assert.ok(entry[2], lemma); // EN definition may be empty for some entries
  }
  assert.equal(V.lookup(STUB, 'painters').lemma, 'painter');
  assert.ok(['reserve', 'reserved'].includes(V.lookup(STUB, 'reserved').lemma)); // exact entry wins if present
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
