'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/translate.js');
const V = require('../src/vocab.js');

const ULTRA_SENT = 'In the Renaissance, ultramarine pigment made from ' +
  'Afghan lapis lazuli cost more than gold.';
const RESERVED_SENT = 'Painters reserved it for the most important ' +
  'details, such as the Virgin Mary’s robe.';

test('cleanSelection: trims wrapping punctuation, rejects VI/numbers', () => {
  assert.equal(T.cleanSelection('  “reserved it for”, '), 'reserved it for');
  assert.equal(T.cleanSelection('(ultramarine)'), 'ultramarine');
  assert.equal(T.cleanSelection('màu xanh'), '');
  assert.equal(T.cleanSelection('123 ...'), '');
  assert.equal(T.cleanSelection(''), '');
  assert.equal(T.isSingleWord('ultramarine'), true);
  assert.equal(T.isSingleWord('reserved it for'), false);
});

test('extractSentence: containing sentence, abbreviations, offset', () => {
  const block = 'Gold was rare. ' + ULTRA_SENT + ' Painters loved it.';
  assert.equal(T.extractSentence(block, 'ultramarine'), ULTRA_SENT);
  assert.equal(T.extractSentence(RESERVED_SENT, 'reserved it for'),
    RESERVED_SENT);
  // Abbreviations / decimals do not split.
  const abbr = 'Dr. Smith paid 3.5 coins, e.g. for pigment. It was blue.';
  assert.equal(T.extractSentence(abbr, 'pigment'),
    'Dr. Smith paid 3.5 coins, e.g. for pigment.');
  // Repeated selection: offset picks the right occurrence.
  const rep = 'The bank was steep. He sat on the bank.';
  const second = rep.lastIndexOf('bank');
  assert.equal(T.extractSentence(rep, 'bank', second),
    'He sat on the bank.');
  assert.equal(T.extractSentence('', 'bank'), 'bank');
});

test('marker technique: mark + extract round-trip', () => {
  const marked = T.markSentence(RESERVED_SENT, 'reserved it for');
  assert.equal(marked, 'Painters [[reserved it for]] the most ' +
    'important details, such as the Virgin Mary’s robe.');
  assert.equal(T.extractMarked(
    'Các họa sĩ [[đã dành nó cho]] những chi tiết quan trọng nhất.'),
    'đã dành nó cho');
  assert.equal(T.extractMarked('Marker bị mất rồi.'), '');
  assert.equal(T.markSentence('Hello world.', 'missing'), null);
  assert.equal(T.unmark('a [[b]] c'), 'a b c');
});

test('provider parsers: gtx, clients5, MyMemory guard', () => {
  const gtx = [[['Các họa sĩ dành nó cho.', RESERVED_SENT]],
    [['adjective', ['hải ngoại']], ['noun', ['màu xanh tươi']]], 'en'];
  const parsed = T.parseGtx(gtx);
  assert.equal(parsed.text, 'Các họa sĩ dành nó cho.');
  assert.deepEqual(parsed.alternatives,
    [{ pos: 'adjective', terms: ['hải ngoại'] },
     { pos: 'noun', terms: ['màu xanh tươi'] }]);
  assert.equal(T.parseGtx(null), null);
  assert.equal(T.parseClients5(['đã dành riêng cho']).text,
    'đã dành riêng cho');
  assert.equal(T.parseClients5([42]), null);
  // MyMemory quota warning is a failure, never a translation.
  assert.equal(T.parseMyMemory({ responseStatus: 429, responseData: {
    translatedText: 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE ' +
      'TRANSLATIONS FOR TODAY.' } }), null);
  assert.equal(T.parseMyMemory({ responseStatus: 200, responseData: {
    translatedText: 'dành nó cho' } }).text, 'dành nó cho');
});

test('parseViWiktionarySenses: all POS blocks, not just the first', () => {
  const extract = '\n== Tiếng Anh ==\n\n=== Cách phát âm ===\n' +
    'IPA: /.mə.ˈrin/\n\n=== Tính từ ===\nultramarine  /.mə.ˈrin/\n\n' +
    'Bên kia biển, hải ngoại.\nthe ultramarine countries —  các nước hải ngoại\n\n' +
    '=== Danh từ ===\nultramarine  /.mə.ˈrin/\n\nMàu xanh biếc.\n';
  const groups = T.parseViWiktionarySenses(extract);
  assert.deepEqual(groups.map(g => g.pos), ['Tính từ', 'Danh từ']);
  assert.ok(groups[0].senses.includes('Bên kia biển, hải ngoại'));
  assert.ok(groups[1].senses.includes('Màu xanh biếc'));
});

test('chooseContextual: overlap with sentence translation decides sense', () => {
  const sentenceVi = 'Vào thời Phục hưng, chất màu xanh biếc làm từ ' +
    'lapis lazuli của Afghanistan có giá cao hơn vàng.';
  const best = T.chooseContextual([
    { text: 'ultramarine', kind: 'marked' }, // retained term: rejected
    { text: 'siêu biển', kind: 'alone' },
    { text: 'Bên kia biển, hải ngoại', kind: 'dict' },
    { text: 'Màu xanh biếc', kind: 'dict' },
  ], sentenceVi, 'ultramarine');
  assert.equal(best.text, 'Màu xanh biếc');
  const phrase = T.chooseContextual([
    { text: 'đã dành nó cho', kind: 'marked' },
    { text: 'dành riêng cho', kind: 'alone' },
  ], 'Các họa sĩ dành nó cho những chi tiết quan trọng nhất.',
    'reserved it for');
  assert.equal(phrase.text, 'đã dành nó cho');
});

/* Mocked fetch routing by URL content, shaped like gtx. */
function mockFetch(routes) {
  const calls = [];
  const fetchFn = async url => {
    calls.push(url);
    const q = decodeURIComponent(url.split('q=')[1] || url);
    for (const [needle, payload] of routes) {
      if (q.includes(needle)) {
        return { ok: true, status: 200, json: async () => payload };
      }
    }
    if (url.includes('vi.wiktionary.org')) {
      return { ok: true, status: 200, json: async () => ({
        query: { pages: { 1: { missing: '' } } } }) };
    }
    return { ok: false, status: 500, json: async () => null };
  };
  fetchFn.calls = calls;
  return fetchFn;
}
const gtxReply = (text, bd) => [[[text, '']], bd || null, 'en'];

test('translateContextual: reserved it for (mocked gtx)', async () => {
  const fetchFn = mockFetch([
    ['[[reserved it for]]', gtxReply(
      'Các họa sĩ [[đã dành nó cho]] những chi tiết quan trọng nhất.')],
    ['Painters reserved', gtxReply(
      'Các họa sĩ dành nó cho những chi tiết quan trọng nhất, ' +
      'chẳng hạn như áo choàng của Đức Trinh Nữ Maria.')],
    ['reserved it for', gtxReply('dành riêng cho')],
  ]);
  const r = await T.translateContextual(
    { selection: 'reserved it for', sentence: RESERVED_SENT },
    { fetch: fetchFn });
  assert.equal(r.phraseVi, 'đã dành nó cho');
  assert.match(r.sentenceVi, /dành nó cho/);
  assert.equal(r.source, 'google');
  assert.equal(r.cached, false);
});

test('translateContextual: ultramarine retained term -> dict sense wins',
  async () => {
    const wikt = '\n== Tiếng Anh ==\n\n=== Tính từ ===\nultramarine\n\n' +
      'Bên kia biển, hải ngoại.\n\n=== Danh từ ===\nultramarine\n\n' +
      'Màu xanh biếc.\n';
    const fetchFn = async url => {
      if (url.includes('vi.wiktionary.org')) {
        return { ok: true, status: 200, json: async () => ({
          query: { pages: { 1: { extract: wikt } } } }) };
      }
      const q = decodeURIComponent(url.split('q=')[1] || '');
      const reply = q.includes('[[ultramarine]]')
        ? 'Vào thời Phục hưng, chất màu [[ultramarine]] được làm từ ' +
          'lapis lazuli của Afghanistan có giá cao hơn vàng.'
        : q === 'ultramarine' ? 'siêu biển'
        : 'Vào thời Phục hưng, chất màu xanh biếc làm từ lapis lazuli ' +
          'của Afghanistan có giá cao hơn vàng.';
      return { ok: true, status: 200,
        json: async () => gtxReply(reply,
          [['noun', ['màu xanh tươi']]]) };
    };
    const r = await T.translateContextual(
      { selection: 'ultramarine', sentence: ULTRA_SENT,
        lemmaCandidates: ['ultramarine'] },
      { fetch: fetchFn });
    assert.equal(r.phraseVi, 'Màu xanh biếc');
    assert.deepEqual(r.senseNote,
      { common: 'siêu biển', contextual: 'Màu xanh biếc' });
  });

test('chooseContextual: zero-overlap non-marked cannot win', () => {
  const sentenceVi = 'Ultramarine đắt đến mức các họa sĩ dành nó ' +
    'cho những chi tiết quan trọng nhất.';
  // Retained term: every alone/dict sense has zero overlap, so
  // no arbitrary sense is crowned by the kind bonus alone.
  assert.equal(T.chooseContextual([
    { text: 'siêu biển', kind: 'alone' },
    { text: 'Bên kia biển, hải ngoại', kind: 'dict' },
    { text: 'Màu xanh biếc', kind: 'dict' },
  ], sentenceVi, 'ultramarine'), null);
  // Marked candidate is exempt: translated inside the sentence.
  const marked = T.chooseContextual([
    { text: 'đã để dành', kind: 'marked' },
    { text: 'Bên kia biển, hải ngoại', kind: 'dict' },
  ], sentenceVi, 'reserved');
  assert.equal(marked.text, 'đã để dành');
});

test('translateContextual: retained term falls back to sentenceVi',
  async () => {
    const sent = 'Ultramarine was so expensive that painters ' +
      'reserved it for the most important details.';
    const sentenceVi = 'Ultramarine đắt đến mức các họa sĩ dành nó ' +
      'cho những chi tiết quan trọng nhất.';
    const fetchFn = mockFetch([
      ['[[ultramarine]]', gtxReply('[[ultramarine]] đắt đến mức các ' +
        'họa sĩ dành nó cho những chi tiết quan trọng nhất.')],
      ['Ultramarine was', gtxReply(sentenceVi)],
      ['ultramarine', gtxReply('siêu biển')],
    ]);
    const r = await T.translateContextual(
      { selection: 'ultramarine', sentence: sent },
      { fetch: fetchFn, dictSenses: [
        { pos: 'Tính từ', senses: ['Bên kia biển, hải ngoại'] },
        { pos: 'Danh từ', senses: ['Màu xanh biếc'] },
      ] });
    // Not the arbitrary first dict sense; the contextual
    // sentence translation itself, and no bogus sense note.
    assert.equal(r.phraseVi, sentenceVi);
    assert.equal(r.senseNote, null);
    assert.equal(r.contextual, true);
  });

test('translateContextual: VI sentence scores senses against it',
  async () => {
    const viSent = 'Chất màu ultramarine làm từ lapis lazuli có ' +
      'giá cao hơn vàng.';
    const fetchFn = mockFetch([
      ['ultramarine', gtxReply('siêu biển',
        [['noun', ['màu xanh tươi']]])],
    ]);
    const r = await T.translateContextual(
      { selection: 'ultramarine', sentence: viSent },
      { fetch: fetchFn, dictSenses: [
        { pos: 'Tính từ', senses: ['Bên kia biển, hải ngoại'] },
        { pos: 'Danh từ', senses: ['Màu xanh biếc'] },
      ] });
    // "màu" in the VI sentence picks the noun sense, not the
    // selection-alone "siêu biển".
    assert.equal(r.phraseVi, 'Màu xanh biếc');
    assert.equal(r.contextual, true);
    assert.equal(r.sentenceVi, viSent);
    assert.deepEqual(r.senseNote,
      { common: 'siêu biển', contextual: 'Màu xanh biếc' });
    // The VI sentence itself is never sent for translation.
    assert.equal(fetchFn.calls.length, 1);
    assert.match(fetchFn.calls[0], /q=ultramarine$/);
  });

test('translateContextual: VI sentence, no overlap -> plain fallback',
  async () => {
    const viSent = 'Ultramarine đắt đến mức họa sĩ chỉ dùng cho ' +
      'chi tiết quan trọng nhất.';
    const fetchFn = mockFetch([
      ['ultramarine', gtxReply('siêu biển')],
    ]);
    const r = await T.translateContextual(
      { selection: 'ultramarine', sentence: viSent },
      { fetch: fetchFn, dictSenses: [
        { pos: 'Danh từ', senses: ['Màu xanh biếc'] },
      ] });
    // Plain meaning, flagged non-contextual so the UI labels it
    // "Nghĩa", not "Nghĩa trong câu này"; never the whole VI
    // sentence dressed up as the phrase.
    assert.equal(r.phraseVi, 'siêu biển');
    assert.equal(r.contextual, false);
    assert.equal(r.senseNote, null);
    assert.equal(r.sentenceVi, viSent);
  });

test('translateContextual: fallback chain + offline error', async () => {
  // gtx 429 -> clients5 answers.
  const fetchFn = async url => {
    if (url.includes('translate.googleapis.com')) {
      return { ok: false, status: 429, json: async () => null };
    }
    if (url.includes('clients5.google.com')) {
      const q = decodeURIComponent(url.split('q=')[1] || '');
      const text = q.includes('[[')
        ? 'Các họa sĩ [[đã dành riêng cho]] những chi tiết.'
        : q === 'reserved it for' ? 'dành riêng cho'
        : 'Các họa sĩ dành nó cho những chi tiết quan trọng nhất.';
      return { ok: true, status: 200, json: async () => [text] };
    }
    return { ok: false, status: 500, json: async () => null };
  };
  const r = await T.translateContextual(
    { selection: 'reserved it for', sentence: RESERVED_SENT },
    { fetch: fetchFn });
  assert.equal(r.source, 'clients5');
  assert.match(r.phraseVi, /dành/);

  const dead = async () => { throw new Error('network down'); };
  await assert.rejects(
    T.translateContextual(
      { selection: 'bank', sentence: 'He sat on the bank.' },
      { fetch: dead, dictSenses: [] }),
    err => err.code === 'offline');
});

test('cache: key shape + hit skips network', async () => {
  assert.equal(T.cacheKey(' Reserved It For ', RESERVED_SENT),
    'reserved it for\n' + RESERVED_SENT.toLowerCase());
  let fetched = false;
  const r = await T.translateContextual(
    { selection: 'bank', sentence: 'He sat on the bank.' },
    { fetch: async () => { fetched = true; throw new Error('x'); },
      cacheGet: () => ({ selection: 'bank',
        sentence: 'He sat on the bank.', phraseVi: 'bờ sông',
        sentenceVi: 'Anh ấy ngồi trên bờ sông.' }) });
  assert.equal(r.cached, true);
  assert.equal(r.phraseVi, 'bờ sông');
  assert.equal(fetched, false);
});

test('makeVocabEntry: phrase shape dedupes + CozyInk-exportable', () => {
  const entry = T.makeVocabEntry(
    { selection: 'reserved it for', phraseVi: 'đã dành nó cho',
      sentence: RESERVED_SENT,
      sentenceVi: 'Các họa sĩ dành nó cho những chi tiết quan trọng nhất.' },
    { id: 9, title: { vi: 'Xanh ultramarine', en: 'Ultramarine' } },
    '2026-12-30T00:00:00.000Z');
  assert.equal(entry.lemma, 'reserved it for');
  assert.equal(entry.kind, 'phrase');
  assert.equal(entry.vi, 'đã dành nó cho');
  assert.equal(entry.context, RESERVED_SENT);
  assert.equal(entry.sourceId, 9);
  const added = V.addEntry([], entry);
  assert.equal(added.added, true);
  assert.equal(V.addEntry(added.list, entry).added, false);
  // CozyInk card: phrase / meaning / context sentence (3 lines).
  assert.equal(V.cozyInkCardText(entry),
    'reserved it for\nđã dành nó cho\n' + RESERVED_SENT);
  const word = T.makeVocabEntry(
    { selection: 'Ultramarine', phraseVi: 'màu xanh biếc',
      sentence: ULTRA_SENT, sentenceVi: '…' }, null);
  assert.equal(word.kind, 'word');
  assert.equal(word.lemma, 'ultramarine');
});
