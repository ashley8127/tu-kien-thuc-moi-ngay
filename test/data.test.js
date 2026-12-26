const test = require('node:test');
const assert = require('node:assert');
const { TOPICS, KNOWLEDGE } = require('../src/data.js');

test('knowledge bank has at least 50 bilingual items', () => {
  assert.ok(KNOWLEDGE.length >= 50, `only ${KNOWLEDGE.length}`);
  for (const k of KNOWLEDGE) {
    assert.ok(TOPICS[k.topic], `bad topic ${k.topic}`);
    for (const f of ['title','body','extra','stat']) {
      assert.ok(k[f].vi && k[f].vi.length > 2, `missing vi ${f} id=${k.id}`);
      assert.ok(k[f].en && k[f].en.length > 2, `missing en ${f} id=${k.id}`);
    }
  }
});
test('every topic has at least 8 items', () => {
  for (const topic of Object.keys(TOPICS)) {
    assert.ok(KNOWLEDGE.filter(k => k.topic === topic).length >= 8, topic);
  }
});
test('daily pick is deterministic for a date', () => {
  const hash = s => { let h = 2166136261; for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
  const pick = key => KNOWLEDGE[hash('daily-' + key) % KNOWLEDGE.length].id;
  assert.strictEqual(pick('2026-12-26'), pick('2026-12-26'));
  const picks = new Set(['2026-12-26','2026-12-27','2026-12-28','2026-12-29','2026-12-30'].map(pick));
  assert.ok(picks.size >= 3, 'daily picks should vary across days');
});
