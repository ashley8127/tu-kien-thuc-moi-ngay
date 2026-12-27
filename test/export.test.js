'use strict';
/* Export-for-CozyInk tests (0.4).
 *
 * The parser below is a faithful reimplementation of CozyInk's
 * manual flashcard input parser, parseFlashcardTemplate in
 * mac-notes renderer/ai.js (read 2026-12-27): block cards
 * separated by blank lines, 4-line word/pronunciation/meaning/
 * example, 3-line word/meaning/example (2nd line looking like a
 * pronunciation -> word/pronunciation/meaning), one-line
 * "word : meaning" / "word - meaning" / tab cards, a block read
 * as one-line cards only when every line splits or the first
 * line does (or lines 2-4 of a 4-line block split and line 2 is
 * not a pronunciation), duplicate-word warnings, 100-card cap.
 * Only the parts that decide card count/fields are kept; error
 * and warning message wording is CozyInk's own. */
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../src/vocab.js');

const FLASHCARD_CARD_CAP = 100;
const FLASHCARD_FORMAT_HINT =
  'Use "word : meaning", "word - meaning", a Tab between word and ' +
  'meaning, or a block of 3 lines (word / meaning / example) or ' +
  '4 lines (word / pronunciation / meaning / example) with a blank ' +
  'line between block cards.';

function isPronunciationLine(text) {
  const t = String(text || '').trim();
  if (/^\/[^/]+\/?$/.test(t) || /^\[[^\]]+\]$/.test(t)) return true;
  return !/\s/.test(t) && /[əɪʊæʌɑɔɛðθʃʒŋˈˌː]/.test(t);
}
function splitFlashcardLine(text) {
  const candidates = [];
  const tab = text.indexOf('\t');
  if (tab >= 0) candidates.push({ at: tab, len: 1 });
  const colon = text.search(/::|:/);
  if (colon >= 0) {
    candidates.push({ at: colon, len: text.substr(colon, 2) === '::' ? 2 : 1 });
  }
  const dash = text.search(/\s[-\u2013\u2014]\s/);
  if (dash >= 0) candidates.push({ at: dash + 1, len: 1 });
  if (!candidates.length) return null;
  candidates.sort((a, b) => a.at - b.at);
  const sep = candidates[0];
  const word = text.slice(0, sep.at).trim();
  const meaning = text.slice(sep.at + sep.len).trim();
  if (!word || !meaning) {
    return { error: 'both sides are needed — write the word, the ' +
      'separator, then the meaning, e.g. "laptop : portable computer".' };
  }
  return { word, meaning };
}
function parseFlashcardTemplate(text) {
  const errors = [];
  const warnings = [];
  const entries = [];
  const blocks = [];
  let block = [];
  String(text == null ? '' : text).replace(/\r\n?/g, '\n')
    .split('\n').forEach((raw, i) => {
      if (!raw.trim()) {
        if (block.length) { blocks.push(block); block = []; }
        return;
      }
      block.push({ line: i + 1, text: raw.trim() });
    });
  if (block.length) blocks.push(block);
  if (!blocks.length) {
    errors.push({ line: 1, message: 'No cards yet — type at least one card. ' +
      FLASHCARD_FORMAT_HINT });
    return { cards: [], errors, warnings, ok: false };
  }
  function pushCard(line, word, pronunciation, meaning, example) {
    entries.push({ line, card: {
      word,
      pronunciation: pronunciation || '',
      meaning,
      example: example || '',
      front: pronunciation ? word + '\n' + pronunciation : word,
      back: example ? meaning + '\n' + example : meaning,
    } });
  }
  blocks.forEach((lines) => {
    const splits = lines.map((l) => splitFlashcardLine(l.text));
    const splitsOk = splits.map((sp) => !!(sp && !sp.error));
    const oneLineMode = splitsOk.every(Boolean) || splitsOk[0] ||
      (lines.length === 4 && splitsOk[1] && splitsOk[2] && splitsOk[3] &&
        !isPronunciationLine(lines[1].text));
    if ((lines.length === 3 || lines.length === 4) && !oneLineMode) {
      if (lines.length === 4) {
        if (!isPronunciationLine(lines[1].text) && splitsOk[3] &&
            !splitsOk[1] && !splitsOk[2]) {
          warnings.push({ line: lines[3].line,
            message: 'Line ' + lines[3].line + ' was read as the example ' +
              'of the card above. If it is its own one-line card, put a ' +
              'blank line before it.' });
        }
        pushCard(lines[0].line, lines[0].text, lines[1].text,
          lines[2].text, lines[3].text);
      } else if (isPronunciationLine(lines[1].text)) {
        pushCard(lines[0].line, lines[0].text, lines[1].text, lines[2].text, '');
      } else {
        pushCard(lines[0].line, lines[0].text, '', lines[1].text, lines[2].text);
      }
      return;
    }
    if (lines.length > 1 && !splitsOk.some(Boolean)) {
      errors.push({ line: lines[0].line,
        endLine: lines[lines.length - 1].line,
        message: 'Lines ' + lines[0].line + '–' +
          lines[lines.length - 1].line +
          ' could not be read as cards. ' + FLASHCARD_FORMAT_HINT });
      return;
    }
    lines.forEach((l, i) => {
      const sp = splits[i];
      if (sp && !sp.error) { pushCard(l.line, sp.word, '', sp.meaning, ''); return; }
      errors.push({ line: l.line, endLine: l.line,
        message: sp && sp.error
          ? 'Line ' + l.line + ': ' + sp.error
          : 'Line ' + l.line + ' could not be read as a card. ' +
            FLASHCARD_FORMAT_HINT });
    });
  });
  let kept = entries;
  if (kept.length > FLASHCARD_CARD_CAP) {
    errors.push({ line: kept[FLASHCARD_CARD_CAP].line,
      message: 'Too many cards — a set holds at most ' + FLASHCARD_CARD_CAP +
        ' cards. Split the rest into another set.' });
    kept = kept.slice(0, FLASHCARD_CARD_CAP);
  }
  const seenWords = {};
  kept.forEach((entry, idx) => {
    const key = entry.card.word.toLowerCase();
    if (seenWords[key]) {
      warnings.push({ line: entry.line, card: idx + 1,
        message: 'Card ' + (idx + 1) + ' (line ' + entry.line + '): “' +
          entry.card.word + '” already appears on line ' + seenWords[key] + '.' });
    } else {
      seenWords[key] = entry.line;
    }
  });
  const cards = kept.map((entry) => entry.card);
  return { cards, errors, warnings, ok: !errors.length && cards.length > 0 };
}

/* Sample notebook: full card, missing IPA, phrase, diacritics,
   colons/dashes inside meaning and context, embedded newlines. */
const SAMPLE = [
  { lemma: 'painter', word: 'painters', ipa: '/ˈpeɪn.tɜː/', pos: 'n',
    vi: 'Thợ sơn, hoạ sĩ', en: 'An artist who paints pictures.',
    context: 'Painters reserved it for the most important details.',
    sourceId: 9, sourceTitle: { vi: 'Màu xanh ultramarine', en: 'Ultramarine blue' } },
  { lemma: 'precious', word: 'precious', ipa: '', pos: 'adj',
    vi: 'Quý giá: đắt hơn vàng — rất hiếm', en: 'Of high value or worth.',
    context: 'Ultramarine was more precious than gold: a pigment — prized above all.',
    sourceId: 9, sourceTitle: { vi: 'Màu xanh ultramarine', en: 'Ultramarine blue' } },
  { lemma: 'take off', word: 'took off', ipa: '/teɪk ɒf/', pos: 'v',
    vi: 'Cất cánh; cởi ra', en: 'To leave the ground.',
    context: 'The plane will take off at dawn — weather permitting: fingers crossed.',
    sourceId: 12, sourceTitle: { vi: 'Hàng không', en: 'Aviation' } },
  { lemma: 'well-known', word: 'well-known', ipa: '/ˌwelˈnəʊn/', pos: 'adj',
    vi: 'Nổi tiếng, được nhiều người biết đến', en: 'Known to many people.',
    context: 'A well-known painter — famous for blue: ultramarine blue.',
    sourceId: null, sourceTitle: null },
  { lemma: 'pigment', word: 'pigment', ipa: '/ˈpɪɡ.mənt/', pos: 'n',
    vi: 'Chất màu,\nchất nhuộm;\tsắc tố', en: 'Any color in cells.',
    context: 'Ultramarine pigment\nmade from Afghan lapis lazuli\ncost more than gold.',
    sourceId: 9, sourceTitle: { vi: 'Màu xanh ultramarine', en: 'Ultramarine blue' } },
];

test('export format: 4-line cards, 3-line when IPA missing, one blank line between', () => {
  const { text, count, skipped } = V.cozyInkExportText(SAMPLE);
  assert.equal(count, 5);
  assert.equal(skipped, 0);
  assert.ok(!text.startsWith('\n') && !text.endsWith('\n'), 'no leading/trailing blank lines');
  assert.ok(!text.includes('\n\n\n'), 'exactly one blank line between cards');
  const blocks = text.split('\n\n');
  assert.equal(blocks.length, 5);
  assert.deepEqual(blocks[0].split('\n'), [
    'painter', '/ˈpeɪn.tɜː/', 'Thợ sơn, hoạ sĩ',
    'Painters reserved it for the most important details.']);
  assert.deepEqual(blocks[1].split('\n'), [
    'precious', 'Quý giá: đắt hơn vàng — rất hiếm',
    'Ultramarine was more precious than gold: a pigment — prized above all.']);
  // Embedded newlines/tabs collapse to spaces, diacritics kept.
  assert.deepEqual(blocks[4].split('\n'), [
    'pigment', '/ˈpɪɡ.mənt/', 'Chất màu, chất nhuộm; sắc tố',
    'Ultramarine pigment made from Afghan lapis lazuli cost more than gold.']);
});

test('round-trip: CozyInk parser reads back the same cards and fields', () => {
  const { text } = V.cozyInkExportText(SAMPLE);
  const parsed = parseFlashcardTemplate(text);
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.cards.length, SAMPLE.length);
  assert.deepEqual(parsed.cards.map((c) => [c.word, c.pronunciation, c.meaning, c.example]), [
    ['painter', '/ˈpeɪn.tɜː/', 'Thợ sơn, hoạ sĩ',
      'Painters reserved it for the most important details.'],
    ['precious', '', 'Quý giá: đắt hơn vàng — rất hiếm',
      'Ultramarine was more precious than gold: a pigment — prized above all.'],
    ['take off', '/teɪk ɒf/', 'Cất cánh; cởi ra',
      'The plane will take off at dawn — weather permitting: fingers crossed.'],
    ['well-known', '/ˌwelˈnəʊn/', 'Nổi tiếng, được nhiều người biết đến',
      'A well-known painter — famous for blue: ultramarine blue.'],
    ['pigment', '/ˈpɪɡ.mənt/', 'Chất màu, chất nhuộm; sắc tố',
      'Ultramarine pigment made from Afghan lapis lazuli cost more than gold.'],
  ]);
  // Front/back shape CozyInk stores.
  assert.equal(parsed.cards[0].front, 'painter\n/ˈpeɪn.tɜː/');
  assert.equal(parsed.cards[1].front, 'precious');
  assert.equal(parsed.cards[0].back,
    'Thợ sơn, hoạ sĩ\nPainters reserved it for the most important details.');
});

test('degenerate entries still parse (no context / no meaning / neither)', () => {
  const entries = [
    // IPA + meaning, no context -> 3-line pronunciation card.
    { lemma: 'gold', ipa: '/ɡəʊld/', vi: 'Vàng', en: '', context: '' },
    // Meaning only -> CozyInk one-line format.
    { lemma: 'rare', ipa: '', vi: 'Hiếm: ít gặp — quý', en: '', context: '' },
    // No Vietnamese meaning -> skipped (never mislabelled with
    // the English definition or the context sentence).
    { lemma: 'lapis', ipa: '/ˈlæp.ɪs/', vi: '', en: 'A blue stone.',
      context: 'Lapis lazuli came from Afghanistan.' },
    { lemma: 'robe', ipa: '/rəʊb/', vi: '', en: '',
      context: 'The Virgin Mary’s robe was painted blue.' },
    { lemma: 'empty', ipa: '/ˈemp.ti/', vi: '', en: '', context: '' },
    { lemma: '', ipa: '', vi: 'Không có từ', en: '', context: 'No word.' },
  ];
  const { text, count, skipped } = V.cozyInkExportText(entries);
  assert.equal(count, 2);
  assert.equal(skipped, 4);
  const parsed = parseFlashcardTemplate(text);
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.cards.map((c) => [c.word, c.pronunciation, c.meaning, c.example]), [
    ['gold', '/ɡəʊld/', 'Vàng', ''],
    ['rare', '', 'Hiếm: ít gặp — quý', ''],
  ]);
});

test('empty notebook / empty selection exports nothing', () => {
  for (const input of [[], null, undefined, [null], [{ lemma: 'x' }]]) {
    const out = V.cozyInkExportText(input);
    assert.equal(out.text, '');
    assert.equal(out.count, 0);
  }
});

test('word line separators cannot flip a block into one-line cards', () => {
  const out = V.cozyInkExportText([
    { lemma: 'ratio: proportion', ipa: '/ˈreɪ.ʃi.əʊ/', vi: 'Tỉ lệ',
      en: '', context: 'A ratio: two to one — simple.' },
    { lemma: 'well - known', ipa: '', vi: 'Nổi tiếng',
      en: '', context: 'A well - known fact: true.' },
    { lemma: 'tab\tword', ipa: '', vi: 'Từ có tab',
      en: '', context: 'Tab\tseparated context.' },
  ]);
  assert.equal(out.sanitized, 2); // colon dropped, spaced dash unspaced
  const parsed = parseFlashcardTemplate(out.text);
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.cards.map((c) => [c.word, c.meaning, c.example]), [
    ['ratio proportion', 'Tỉ lệ', 'A ratio: two to one — simple.'],
    ['well-known', 'Nổi tiếng', 'A well - known fact: true.'],
    ['tab word', 'Từ có tab', 'Tab separated context.'],
  ]);
});

test('IPA is always slash-wrapped, separators inside stripped', () => {
  const { text } = V.cozyInkExportText([
    // Bare IPA, no context: slash-wrap makes CozyInk read the
    // 3-line block as word/pronunciation/meaning.
    { lemma: 'apple', ipa: 'ˈæp.əl', vi: 'Quả táo', en: '', context: '' },
    { lemma: 'cat', ipa: '[kæt]', vi: 'Con mèo', en: '', context: 'The cat sat.' },
    { lemma: 'dog', ipa: '/dɒɡ : dɔːɡ/', vi: 'Con chó', en: '', context: 'The dog ran.' },
    { lemma: 'bird', ipa: 'bɜːd\t', vi: 'Con chim', en: '', context: '' },
  ]);
  const parsed = parseFlashcardTemplate(text);
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.cards.map((c) => [c.word, c.pronunciation, c.meaning, c.example]), [
    ['apple', '/ˈæp.əl/', 'Quả táo', ''],
    ['cat', '/kæt/', 'Con mèo', 'The cat sat.'],
    ['dog', '/dɒɡ dɔːɡ/', 'Con chó', 'The dog ran.'],
    ['bird', '/bɜːd/', 'Con chim', ''],
  ]);
});

test('3-line meaning that looks like a pronunciation is labelled, not misread', () => {
  const { text } = V.cozyInkExportText([
    { lemma: 'schwa', ipa: '', vi: '/ə/', en: '',
      context: 'The schwa is the most common vowel sound.' },
    { lemma: 'stress', ipa: '', vi: 'ˈstres', en: '',
      context: 'Word stress matters.' },
  ]);
  const parsed = parseFlashcardTemplate(text);
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.cards.map((c) => [c.word, c.pronunciation, c.meaning, c.example]), [
    ['schwa', '', 'Nghĩa: /ə/', 'The schwa is the most common vowel sound.'],
    ['stress', '', 'Nghĩa: ˈstres', 'Word stress matters.'],
  ]);
});

test('fields truncate at CozyInk downstream limits (500 / 2000)', () => {
  const { text } = V.cozyInkExportText([{
    lemma: 'w'.repeat(600), ipa: '/' + 'a'.repeat(600) + '/',
    vi: 'm'.repeat(2500), en: '', context: 'c'.repeat(2500),
  }]);
  const lines = text.split('\n');
  assert.deepEqual(lines.map((l) => l.length), [500, 500, 2000, 2000]);
  const parsed = parseFlashcardTemplate(text);
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.cards.length, 1);
});

test('exportSources groups by source item, newest first, none last-seen', () => {
  const groups = V.exportSources(SAMPLE);
  assert.deepEqual(groups.map((g) => [g.key, g.count]),
    [['id:9', 3], ['id:12', 1], ['none', 1]]);
  assert.equal(groups[0].title.vi, 'Màu xanh ultramarine');
  assert.equal(V.entriesForSource(SAMPLE, 'id:9').length, 3);
  assert.equal(V.entriesForSource(SAMPLE, 'none')[0].lemma, 'well-known');
  assert.equal(V.entriesForSource(SAMPLE, 'id:404').length, 0);
  assert.deepEqual(V.exportSources([]), []);
});

test('exportFileName is dated .txt', () => {
  assert.equal(V.exportFileName(new Date(2026, 11, 27)),
    'daily-knowledge-vocab-cozyink-20261227.txt');
  assert.match(V.exportFileName(), /^daily-knowledge-vocab-cozyink-\d{8}\.txt$/);
});

test('cap constant matches CozyInk FLASHCARD_CARD_CAP', () => {
  assert.equal(V.COZYINK_CARD_CAP, 100);
  const many = Array.from({ length: 101 }, (_, i) => ({
    lemma: 'word' + i, ipa: '', vi: 'Nghĩa ' + i, en: '',
    context: 'Sentence ' + i + '.',
  }));
  const parsed = parseFlashcardTemplate(V.cozyInkExportText(many).text);
  assert.equal(parsed.cards.length, 100);
  assert.equal(parsed.errors.length, 1); // CozyInk refuses >100
  // Decision: export is disabled above the cap (no silent
  // truncation); the selection UI lets the user pick <=100.
  assert.equal(V.canExportCozyInk(0), false);
  assert.equal(V.canExportCozyInk(1), true);
  assert.equal(V.canExportCozyInk(100), true);
  assert.equal(V.canExportCozyInk(101), false);
});
