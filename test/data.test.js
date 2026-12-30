const test = require('node:test');
const assert = require('node:assert');
const { TOPICS, KNOWLEDGE } = require('../src/data.js');

// deep.js is added by the coordinator; load lazily so the short-content
// tests still run (and the deep tests fail clearly) until it exists.
let DEEP = null;
try { ({ DEEP } = require('../src/deep.js')); } catch (e) { /* reported in deep tests */ }

const words = s => String(s).split(/\s+/).filter(Boolean).length;
const PLACEHOLDER = /lorem ipsum|placeholder|\bTODO\b|\bTBD\b|xxx+|coming soon|nội dung mẫu|văn bản mẫu|(.)\1{9,}/i;
// Short-card length bounds (chars), set with headroom around the approved 0.1 items.
const SHORT_BOUNDS = { title: [12, 90], body: [80, 320], extra: [30, 220], stat: [3, 60] };

test('knowledge bank has exactly 450 items, ids 0..449 in order', () => {
  assert.strictEqual(KNOWLEDGE.length, 450, `expected 450 items, got ${KNOWLEDGE.length}`);
  KNOWLEDGE.forEach((k, i) => assert.strictEqual(k.id, i, `item at index ${i} has id ${k.id}`));
});

test('exactly the 10 chốt topics, 45 items each', () => {
  const expected = ['history','science','art','language','nature',
    'finance','society','technology','literature','health'];
  assert.deepStrictEqual(Object.keys(TOPICS).sort(), [...expected].sort(),
    `TOPICS keys ${Object.keys(TOPICS)} != the 10 chốt topics`);
  for (const topic of expected) {
    assert.strictEqual(KNOWLEDGE.filter(k => k.topic === topic).length, 45, topic);
  }
});

test('every item is complete bilingual short content within length bounds, no placeholder', () => {
  for (const k of KNOWLEDGE) {
    assert.ok(TOPICS[k.topic], `bad topic ${k.topic} id=${k.id}`);
    for (const [f, [min, max]] of Object.entries(SHORT_BOUNDS)) {
      for (const lang of ['vi', 'en']) {
        const v = k[f] && k[f][lang];
        assert.ok(typeof v === 'string' && v.trim().length >= min && v.trim().length <= max,
          `${f}.${lang} id=${k.id} length ${v && v.trim().length} outside ${min}-${max}`);
        assert.ok(!PLACEHOLDER.test(v), `placeholder-like ${f}.${lang} id=${k.id}`);
      }
    }
    // Untranslated filler: body/extra must actually differ between languages.
    assert.notStrictEqual(k.body.vi.trim(), k.body.en.trim(), `body vi==en id=${k.id}`);
    assert.notStrictEqual(k.extra.vi.trim(), k.extra.en.trim(), `extra vi==en id=${k.id}`);
  }
});

test('titles, bodies and extras are unique in both languages', () => {
  for (const f of ['title', 'body', 'extra']) {
    for (const lang of ['vi', 'en']) {
      const seen = new Map();
      for (const k of KNOWLEDGE) {
        const key = k[f][lang].trim().toLowerCase();
        assert.ok(!seen.has(key), `duplicate ${f}.${lang}: ids ${seen.get(key)} and ${k.id}`);
        seen.set(key, k.id);
      }
    }
  }
});

test('daily pick is deterministic for a date and spreads over the 450 items', () => {
  const hash = s => { let h = 2166136261; for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
  const pick = key => KNOWLEDGE[hash('daily-' + key) % KNOWLEDGE.length].id;
  assert.strictEqual(pick('2026-12-26'), pick('2026-12-26'));
  const picks = new Set(['2026-12-26','2026-12-27','2026-12-28','2026-12-29','2026-12-30'].map(pick));
  assert.ok(picks.size >= 3, 'daily picks should vary across days');
  const year = new Set();
  const d = new Date(2027, 0, 1);
  for (let i = 0; i < 365; i++) {
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    year.add(pick(key));
    d.setDate(d.getDate() + 1);
  }
  assert.ok(year.size >= 150, `daily pick only reached ${year.size} distinct items in a year`);
});

test('every item has a complete bilingual deep read (3 sections + remember, 200-500 words)', () => {
  assert.ok(DEEP, 'src/deep.js missing or does not export { DEEP }');
  assert.strictEqual(Object.keys(DEEP).length, KNOWLEDGE.length,
    `DEEP has ${Object.keys(DEEP).length} entries for ${KNOWLEDGE.length} items`);
  for (const k of KNOWLEDGE) {
    const entry = DEEP[k.id];
    assert.ok(entry, `missing DEEP entry id=${k.id}`);
    for (const lang of ['vi', 'en']) {
      const d = entry[lang];
      assert.ok(d, `missing DEEP.${lang} id=${k.id}`);
      assert.ok(Array.isArray(d.sections) && d.sections.length === 3,
        `DEEP id=${k.id} ${lang} must have exactly 3 sections`);
      let total = words(d.remember || '');
      d.sections.forEach((section, i) => {
        assert.ok(Array.isArray(section) && section.length === 2,
          `DEEP id=${k.id} ${lang} section ${i} must be [heading, paragraph]`);
        const [heading, paragraph] = section;
        assert.ok(typeof heading === 'string' && heading.trim().length > 0 && heading.trim().length <= 80,
          `empty/oversized heading id=${k.id} ${lang} section ${i}`);
        assert.ok(typeof paragraph === 'string' && words(paragraph) >= 40,
          `paragraph too short id=${k.id} ${lang} section ${i}: ${words(paragraph || '')} words`);
        assert.ok(!PLACEHOLDER.test(heading) && !PLACEHOLDER.test(paragraph),
          `placeholder-like deep text id=${k.id} ${lang} section ${i}`);
        total += words(heading) + words(paragraph);
      });
      assert.ok(typeof d.remember === 'string' && words(d.remember) >= 8,
        `remember too short id=${k.id} ${lang}`);
      assert.ok(!PLACEHOLDER.test(d.remember), `placeholder-like remember id=${k.id} ${lang}`);
      assert.ok(total >= 200 && total <= 500,
        `DEEP id=${k.id} ${lang} total ${total} words outside 200-500`);
    }
  }
});

test('no deep paragraph is duplicated within an item or across items', () => {
  assert.ok(DEEP, 'src/deep.js missing or does not export { DEEP }');
  for (const lang of ['vi', 'en']) {
    const seen = new Map();
    for (const k of KNOWLEDGE) {
      const entry = DEEP[k.id] && DEEP[k.id][lang];
      assert.ok(entry && Array.isArray(entry.sections), `missing DEEP.${lang} id=${k.id}`);
      for (const [, paragraph] of entry.sections) {
        // Check each rendered paragraph ("\n\n"-separated part) exact-match.
        for (const part of String(paragraph).split(/\n\n+/).map(p => p.trim()).filter(Boolean)) {
          assert.ok(!seen.has(part),
            `duplicate deep paragraph (${lang}): ids ${seen.get(part)} and ${k.id}`);
          seen.set(part, k.id);
        }
      }
    }
  }
});

test('every item has a complete bilingual quiz (3 questions, 4 options, explanation)', () => {
  assert.ok(DEEP, 'src/deep.js missing or does not export { DEEP }');
  const positions = [0, 0, 0, 0];
  let total = 0;
  for (const k of KNOWLEDGE) {
    const entry = DEEP[k.id];
    assert.ok(entry, `missing DEEP entry id=${k.id}`);
    assert.ok(Array.isArray(entry.quiz) && entry.quiz.length === 3,
      `DEEP id=${k.id} quiz must have exactly 3 questions`);
    const seenQ = { vi: new Set(), en: new Set() };
    entry.quiz.forEach((question, qi) => {
      total++;
      for (const lang of ['vi', 'en']) {
        const q = question && question[lang];
        assert.ok(q, `missing quiz.${lang} id=${k.id} q=${qi}`);
        assert.ok(typeof q.q === 'string' && q.q.trim().length > 0,
          `empty quiz question id=${k.id} q=${qi} ${lang}`);
        assert.ok(!PLACEHOLDER.test(q.q), `placeholder-like quiz question id=${k.id} q=${qi} ${lang}`);
        const qKey = q.q.trim().toLowerCase();
        assert.ok(!seenQ[lang].has(qKey), `duplicate quiz question within item id=${k.id} ${lang}: ${q.q}`);
        seenQ[lang].add(qKey);
        assert.ok(Array.isArray(q.options) && q.options.length === 4,
          `quiz id=${k.id} q=${qi} ${lang} must have exactly 4 options`);
        const opts = q.options.map(o => typeof o === 'string' ? o.trim() : '');
        assert.ok(opts.every(o => o.length > 0), `empty quiz option id=${k.id} q=${qi} ${lang}`);
        assert.strictEqual(new Set(opts.map(o => o.toLowerCase())).size, 4,
          `duplicate quiz options id=${k.id} q=${qi} ${lang}`);
        assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 3,
          `quiz correct out of range id=${k.id} q=${qi} ${lang}: ${q.correct}`);
        assert.ok(typeof q.explain === 'string' && words(q.explain) >= 5,
          `quiz explain too short id=${k.id} q=${qi} ${lang}: ${words(q.explain || '')} words`);
        assert.ok(!PLACEHOLDER.test(q.explain), `placeholder-like quiz explain id=${k.id} q=${qi} ${lang}`);
      }
      assert.strictEqual(question.vi.correct, question.en.correct,
        `quiz correct index differs vi/en id=${k.id} q=${qi}`);
      positions[question.vi.correct]++;
    });
  }
  assert.strictEqual(total, KNOWLEDGE.length * 3, `expected ${KNOWLEDGE.length * 3} quiz questions, got ${total}`);
  positions.forEach((n, i) => assert.ok(n >= total * 0.15,
    `correct-answer position ${i} only ${n}/${total} (<15%) — answers look patterned`));
});

test('IELTS Writing batch (ids 400-449): correct answer is not usually the longest option', () => {
  assert.ok(DEEP, 'src/deep.js missing or does not export { DEEP }');
  for (const lang of ['vi', 'en']) {
    let longest = 0;
    let total = 0;
    for (let id = 400; id <= 449; id++) {
      for (const question of DEEP[id].quiz) {
        const q = question[lang];
        const lengths = q.options.map(o => o.trim().length);
        total++;
        if (lengths[q.correct] === Math.max(...lengths)) longest++;
      }
    }
    assert.strictEqual(total, 150, `expected 150 quiz questions in ids 400-449, got ${total}`);
    assert.ok(longest / total <= 0.5,
      `correct answer is the longest option in ${longest}/${total} ${lang} questions (ids 400-449) — length gives the answer away`);
  }
});
