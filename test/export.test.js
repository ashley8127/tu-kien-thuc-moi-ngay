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

/* ---- Quizlet / Anki export (0.6) ----
   Formats verified against official docs 2026-12-30: Quizlet
   help (paste import, term TAB definition, newline between
   cards, no header/quoting/blank lines, no card limit) and
   Anki docs importing/text-files (updated 2026-12-09; header
   directives, tags column, UTF-8 no BOM). The parsers below
   re-read the export the way each importer would. */
function parseQuizlet(text) {
  if (!text) return [];
  return text.split('\n').map((line) => {
    const parts = line.split('\t');
    assert.equal(parts.length, 2, 'exactly term TAB definition: ' + line);
    assert.ok(parts[0] && parts[1], 'no empty term/definition');
    return { term: parts[0], definition: parts[1] };
  });
}
function parseAnki(text) {
  assert.ok(!text.startsWith('\uFEFF'), 'UTF-8 without BOM');
  const lines = text.split('\n');
  assert.equal(lines[lines.length - 1], '', 'trailing newline');
  const headers = lines.filter((l) => l.startsWith('#'));
  assert.deepEqual(headers, ['#separator:Tab', '#html:false',
    '#columns:Front\tBack\tTags', '#tags column:3']);
  return lines.filter((l) => l && !l.startsWith('#')).map((line) => {
    const parts = line.split('\t');
    assert.equal(parts.length, 3, 'front TAB back TAB tags: ' + line);
    assert.ok(!/\s/.test(parts[2]), 'no spaces inside a tag');
    return { front: parts[0], back: parts[1], tags: parts[2] };
  });
}

test('quizlet: term TAB definition per line, no header/blank lines, round-trip', () => {
  const out = V.quizletExportText(SAMPLE);
  assert.equal(out.count, 5);
  assert.equal(out.skipped, 0);
  assert.ok(!out.text.startsWith('#'), 'no header row');
  assert.ok(!out.text.includes('\n\n'), 'no blank lines');
  assert.ok(!out.text.endsWith('\n'), 'paste-ready, no trailing newline');
  assert.deepEqual(parseQuizlet(out.text), [
    { term: 'painter /ˈpeɪn.tɜː/',
      definition: 'Thợ sơn, hoạ sĩ — Painters reserved it for the most important details.' },
    { term: 'precious',
      definition: 'Quý giá: đắt hơn vàng — rất hiếm — Ultramarine was more precious than gold: a pigment — prized above all.' },
    { term: 'take off /teɪk ɒf/',
      definition: 'Cất cánh; cởi ra — The plane will take off at dawn — weather permitting: fingers crossed.' },
    { term: 'well-known /ˌwelˈnəʊn/',
      definition: 'Nổi tiếng, được nhiều người biết đến — A well-known painter — famous for blue: ultramarine blue.' },
    { term: 'pigment /ˈpɪɡ.mənt/',
      definition: 'Chất màu, chất nhuộm; sắc tố — Ultramarine pigment made from Afghan lapis lazuli cost more than gold.' },
  ]);
});

test('anki: exact header directives, front/back/tags rows, round-trip', () => {
  const entries = SAMPLE.map((e) => ({ ...e, topic: 'art' }));
  const out = V.ankiExportText(entries);
  assert.equal(out.count, 5);
  assert.equal(out.skipped, 0);
  assert.deepEqual(parseAnki(out.text), [
    { front: 'painter /ˈpeɪn.tɜː/', tags: 'art',
      back: 'Thợ sơn, hoạ sĩ — Painters reserved it for the most important details.' },
    { front: 'precious', tags: 'art',
      back: 'Quý giá: đắt hơn vàng — rất hiếm — Ultramarine was more precious than gold: a pigment — prized above all.' },
    { front: 'take off /teɪk ɒf/', tags: 'art',
      back: 'Cất cánh; cởi ra — The plane will take off at dawn — weather permitting: fingers crossed.' },
    { front: 'well-known /ˌwelˈnəʊn/', tags: 'art',
      back: 'Nổi tiếng, được nhiều người biết đến — A well-known painter — famous for blue: ultramarine blue.' },
    { front: 'pigment /ˈpɪɡ.mənt/', tags: 'art',
      back: 'Chất màu, chất nhuộm; sắc tố — Ultramarine pigment made from Afghan lapis lazuli cost more than gold.' },
  ]);
});

test('anki tags: topic slugified with underscores, :: stripped, fallbacks', () => {
  const tagOf = (entry) =>
    parseAnki(V.ankiExportText([{ lemma: 'x', vi: 'Nghĩa', ...entry }]).text)[0].tags;
  assert.equal(tagOf({ topic: 'science' }), 'science');
  assert.equal(tagOf({ topic: 'Society & Culture' }), 'society_culture');
  assert.equal(tagOf({ topic: 'daily::Body & Health' }), 'daily_body_health');
  assert.equal(tagOf({ sourceTitle: { vi: 'Màu xanh', en: 'Ultramarine blue' } }),
    'ultramarine_blue');
  assert.equal(tagOf({}), 'daily_knowledge');
  assert.equal(V.slugifyTag('  Cơ thể & Sức khoẻ '), 'co_the_suc_khoe');
});

test('quizlet/anki options: IPA and context toggles, defaults on', () => {
  const one = [SAMPLE[0]];
  const term = (opts) => parseQuizlet(V.quizletExportText(one, opts).text)[0];
  assert.deepEqual(term(), { term: 'painter /ˈpeɪn.tɜː/',
    definition: 'Thợ sơn, hoạ sĩ — Painters reserved it for the most important details.' });
  assert.deepEqual(term({ includeIpa: false }), { term: 'painter',
    definition: 'Thợ sơn, hoạ sĩ — Painters reserved it for the most important details.' });
  assert.deepEqual(term({ includeContext: false }),
    { term: 'painter /ˈpeɪn.tɜː/', definition: 'Thợ sơn, hoạ sĩ' });
  assert.deepEqual(term({ includeIpa: false, includeContext: false }),
    { term: 'painter', definition: 'Thợ sơn, hoạ sĩ' });
  // Same toggles apply to Anki front/back.
  const anki = parseAnki(V.ankiExportText(one,
    { includeIpa: false, includeContext: false }).text)[0];
  assert.equal(anki.front, 'painter');
  assert.equal(anki.back, 'Thợ sơn, hoạ sĩ');
  // Bare IPA is slash-wrapped; bracketed IPA kept.
  assert.equal(parseQuizlet(V.quizletExportText(
    [{ lemma: 'cat', ipa: 'kæt', vi: 'Con mèo', context: '' }]).text)[0].term,
    'cat /kæt/');
  assert.equal(parseQuizlet(V.quizletExportText(
    [{ lemma: 'cat', ipa: '[kæt]', vi: 'Con mèo', context: '' }]).text)[0].term,
    'cat [kæt]');
});

test('quizlet/anki sanitisation: tabs/newlines/CR, HTML, entities, leading #', () => {
  const entries = [
    { lemma: '#hashtag\tword', ipa: '/hæʃ\ttæɡ/', topic: 'language',
      vi: '<b>Thẻ</b> &amp; nhãn\r\nthứ hai',
      context: 'Use <i>this</i> &lt;tag&gt;\tcarefully.\nReally.' },
    { lemma: 'quote', ipa: '', vi: '&quot;Trích dẫn&quot; &#8212; hay',
      context: 'It&#39;s&nbsp;fine.' },
  ];
  for (const out of [V.quizletExportText(entries), V.ankiExportText(entries)]) {
    assert.equal(out.count, 2);
    assert.equal(out.sanitized, 2);
    assert.ok(!out.text.includes('<b>') && !out.text.includes('&amp;'));
    // No field-internal tab/newline: quizlet 2 cols, anki 3 cols
    // are asserted by the round-trip parsers.
  }
  assert.deepEqual(parseQuizlet(V.quizletExportText(entries).text), [
    { term: 'hashtag word /hæʃ tæɡ/',
      definition: 'Thẻ & nhãn thứ hai — Use this <tag> carefully. Really.' },
    { term: 'quote', definition: '"Trích dẫn" — hay — It\'s fine.' },
  ]);
  const anki = parseAnki(V.ankiExportText(entries).text);
  assert.ok(!anki[0].front.startsWith('#'),
    'leading # stripped so Anki does not read the row as a directive');
  assert.equal(anki[0].tags, 'language');
  assert.equal(V.sanitiseExportField('a\tb\r\nc  d'), 'a b c d');
  assert.equal(V.sanitiseExportField(null), '');
});

test('quizlet/anki skip + count entries with no Vietnamese meaning', () => {
  const entries = [
    { lemma: 'gold', ipa: '/ɡəʊld/', vi: 'Vàng', context: '' },
    { lemma: 'lapis', ipa: '', vi: '', en: 'A blue stone.', context: 'Lapis.' },
    { lemma: 'blank', ipa: '', vi: ' \t\n ', context: 'Blank.' },
    { lemma: '', ipa: '', vi: 'Không có từ', context: 'No word.' },
    null,
  ];
  for (const fn of [V.quizletExportText, V.ankiExportText]) {
    const out = fn(entries);
    assert.equal(out.count, 1);
    assert.equal(out.skipped, 4);
  }
  // Empty selection: no text at all (Anki never headers alone).
  for (const input of [[], null, undefined, [{ lemma: 'x' }]]) {
    assert.equal(V.quizletExportText(input).text, '');
    assert.equal(V.ankiExportText(input).text, '');
    assert.equal(V.ankiExportText(input).count, 0);
  }
});

test('>100 cards: blocked for CozyInk, unlimited for Quizlet/Anki', () => {
  const many = Array.from({ length: 250 }, (_, i) => ({
    lemma: 'word' + i, ipa: '', vi: 'Nghĩa ' + i,
    context: 'Sentence ' + i + '.', topic: 'science',
  }));
  assert.equal(V.canExport('cozyink', 250), false);
  assert.equal(V.canExport('quizlet', 250), true);
  assert.equal(V.canExport('anki', 250), true);
  assert.equal(V.canExport('quizlet', 0), false);
  assert.equal(V.canExport('anki', 0), false);
  assert.equal(parseQuizlet(V.quizletExportText(many).text).length, 250);
  assert.equal(parseAnki(V.ankiExportText(many).text).length, 250);
});

test('exportText dispatcher + destination filenames', () => {
  assert.equal(V.exportText(SAMPLE, 'quizlet').destination, 'quizlet');
  assert.equal(V.exportText(SAMPLE, 'anki').count, 5);
  assert.equal(V.exportText(SAMPLE, 'cozyink').text,
    V.cozyInkExportText(SAMPLE).text);
  assert.equal(V.exportText(SAMPLE, 'bogus').destination, 'cozyink');
  const d = new Date(2026, 11, 30);
  assert.equal(V.exportFileName(d, 'cozyink'),
    'daily-knowledge-vocab-cozyink-20261230.txt');
  assert.equal(V.exportFileName(d, 'quizlet'),
    'daily-knowledge-vocab-quizlet-20261230.txt');
  assert.equal(V.exportFileName(d, 'anki'),
    'daily-knowledge-vocab-anki-20261230.txt');
  assert.equal(V.exportFileName('quizlet'),
    V.exportFileName(new Date(), 'quizlet'));
  assert.deepEqual(V.EXPORT_DESTINATIONS, ['cozyink', 'quizlet', 'anki']);
});

test('reviewer fixes: repeated leading #, toggle-aware sanitized, topic label tags', () => {
  // '# #tag' must not leave an Anki row starting with '#'
  // (Anki would read it as a directive/comment and drop the card).
  const hashy = [{ lemma: '# #tag', ipa: '', vi: 'Thẻ', context: '',
    topic: 'language' },
    { lemma: '##  double', ipa: '', vi: 'Đôi', context: '' }];
  const anki = parseAnki(V.ankiExportText(hashy).text);
  assert.equal(anki[0].front, 'tag');
  assert.equal(anki[1].front, 'double');
  assert.equal(parseQuizlet(V.quizletExportText(hashy).text)[0].term, 'tag');

  // Sanitized counts only fields actually exported: a dirty
  // context/IPA does not count when its toggle is off.
  const dirty = [{ lemma: 'cat', ipa: '/kæt\t/', vi: 'Con mèo',
    context: 'A\tcat.\nSat.' }];
  assert.equal(V.quizletExportText(dirty).sanitized, 1);
  assert.equal(V.quizletExportText(dirty,
    { includeContext: false }).sanitized, 1); // IPA still dirty
  assert.equal(V.quizletExportText(dirty,
    { includeIpa: false }).sanitized, 1); // context still dirty
  assert.equal(V.quizletExportText(dirty,
    { includeIpa: false, includeContext: false }).sanitized, 0);
  assert.equal(V.ankiExportText(dirty,
    { includeIpa: false, includeContext: false }).sanitized, 0);
  // A dirty exported field still counts with both toggles off.
  assert.equal(V.quizletExportText(
    [{ lemma: 'cat', ipa: '', vi: 'Con\tmèo', context: '' }],
    { includeIpa: false, includeContext: false }).sanitized, 1);

  // Anki tag = topic display-label slug, not the raw topic key.
  const tagOf = (topic) => parseAnki(V.ankiExportText(
    [{ lemma: 'x', vi: 'Nghĩa', topic }]).text)[0].tags;
  assert.equal(tagOf('society'), 'society_culture');
  assert.equal(tagOf('health'), 'body_health');
  assert.equal(tagOf('science'), 'science');
  assert.equal(tagOf('art'), 'art');
  assert.equal(tagOf('Society'), 'society_culture');
  // Unknown topic strings still slugify; no topic keeps fallback.
  assert.equal(tagOf('My Custom Topic'), 'my_custom_topic');
  assert.equal(V.ankiTag({}), 'daily_knowledge');
  assert.equal(V.ankiTag(null), 'daily_knowledge');
});
