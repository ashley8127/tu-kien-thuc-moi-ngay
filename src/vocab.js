'use strict';
/* Dictionary lookup + vocabulary notebook logic (0.3, Issue 7) —
   pure functions, shared by the renderer (window.DKVocab via
   index.html) and node tests (module.exports), same pattern as
   src/streak.js.
 *
 * Dictionary data contract (src/dict.js, produced separately):
 *   DICT_EN_VI = { "lemma": [ipa, posCode, viMeaning, enDefinition] }
 *   posCode ∈ n, v, adj, adv, prep, pron, conj, det, aux, interj,
 *             num, "" (unknown)
 * Keys are lowercase lemmas (base forms). lookup() normalises the
 * clicked word and tries lemma candidates (plural/past/-ing/
 * comparative endings + a small irregular map) until one is in the
 * dictionary, so "painters" finds "painter" and "reserved" finds
 * "reserve". An exact dictionary hit always wins over a derived
 * candidate (e.g. "better" stays "better" if it has its own entry).
 *
 * Vocabulary entries (persisted by app.js in localStorage):
 *   { lemma, word, ipa, pos, vi, en, context,
 *     sourceId, sourceTitle: {vi, en} | null, savedAt }
 * `word` is the surface form the user clicked, `lemma` the base
 * form; the notebook dedupes by lemma. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.DKVocab = api;
})(typeof window !== 'undefined' ? window : null, function () {
  // Common irregular forms -> lemma. Only forms the suffix rules
  // below cannot derive; regular endings are handled by rules.
  const IRREGULAR = {
    went: 'go', gone: 'go', goes: 'go',
    children: 'child', men: 'man', women: 'woman', people: 'person',
    feet: 'foot', teeth: 'tooth', mice: 'mouse', geese: 'goose',
    better: 'good', best: 'good', worse: 'bad', worst: 'bad',
    was: 'be', were: 'be', been: 'be', am: 'be', is: 'be', are: 'be',
    has: 'have', had: 'have', does: 'do', did: 'do', done: 'do',
    said: 'say', made: 'make', took: 'take', taken: 'take',
    came: 'come', saw: 'see', seen: 'see', knew: 'know', known: 'know',
    gave: 'give', given: 'give', found: 'find', thought: 'think',
    told: 'tell', became: 'become', left: 'leave', felt: 'feel',
    brought: 'bring', began: 'begin', kept: 'keep', held: 'hold',
    wrote: 'write', written: 'write', stood: 'stand', heard: 'hear',
    let: 'let', meant: 'mean', set: 'set', met: 'meet', ran: 'run',
    paid: 'pay', sat: 'sit', spoke: 'speak', spoken: 'speak',
    lay: 'lie', led: 'lead', read: 'read', grew: 'grow', grown: 'grow',
    lost: 'lose', fell: 'fall', sent: 'send', built: 'build',
    understood: 'understand', drew: 'draw', drawn: 'draw',
    broke: 'break', broken: 'break', spent: 'spend', rose: 'rise',
    drove: 'drive', driven: 'drive', bought: 'buy', wore: 'wear',
    chose: 'choose', chosen: 'choose', ate: 'eat', eaten: 'eat',
    lives: 'life', wives: 'wife', leaves: 'leaf', wolves: 'wolf',
    knives: 'knife', halves: 'half', selves: 'self',
    data: 'datum', media: 'medium', phenomena: 'phenomenon',
    criteria: 'criterion', analyses: 'analysis', indices: 'index',
    this: 'this', these: 'this', those: 'that',
    more: 'much', most: 'much', less: 'little', least: 'little',
    farther: 'far', farthest: 'far', further: 'far', furthest: 'far',
  };

  // Strip surrounding punctuation/quotes, lowercase, drop a
  // possessive 's. Keeps internal apostrophes/hyphens and any
  // letters (so a Vietnamese word normalises to itself and then
  // simply is not found). Returns '' when there is no word at all
  // (numbers, punctuation, empty selection).
  function normalise(raw) {
    if (typeof raw !== 'string') return '';
    const m = raw.trim().match(/[\p{L}][\p{L}'’ -]*/u);
    if (!m) return '';
    let w = m[0].trim().toLowerCase().replace(/’/g, "'");
    w = w.split(/\s+/)[0].replace(/^-+|-+$/g, '');
    if (w.endsWith("'s")) w = w.slice(0, -2);
    else if (w.endsWith("'")) w = w.slice(0, -1);
    return w;
  }

  const isEnglishWord = w => /^[a-z][a-z'-]*$/.test(w || '');

  // Ordered lemma candidates for a normalised English word: the
  // word itself first, then the irregular map, then suffix rules.
  // Candidates are only ever *tried* against the dictionary, so a
  // wrong guess is harmless when it is not a real entry.
  function lemmaCandidates(word) {
    const out = [];
    const push = c => {
      if (c && c.length >= 2 && !out.includes(c)) out.push(c);
    };
    if (!word) return out;
    out.push(word);
    if (IRREGULAR[word]) push(IRREGULAR[word]);
    const w = word;
    const undouble = s =>
      s.length >= 3 && s[s.length - 1] === s[s.length - 2] &&
      !'aeiou'.includes(s[s.length - 1]) ? s.slice(0, -1) : null;

    if (w.includes('-')) w.split('-').forEach(push);
    // -ies / -ied -> -y (studies -> study, studied -> study)
    if (w.endsWith('ies') && w.length > 4) push(w.slice(0, -3) + 'y');
    if (w.endsWith('ied') && w.length > 4) push(w.slice(0, -3) + 'y');
    // -ves -> -f / -fe (wolves -> wolf, lives -> life)
    if (w.endsWith('ves') && w.length > 4) {
      push(w.slice(0, -3) + 'f'); push(w.slice(0, -3) + 'fe');
    }
    // plural / 3rd person: -es then -s (watches -> watch,
    // painters -> painter); never strip -ss/-us/-is (glass, bus).
    if (w.endsWith('es') && w.length > 3) push(w.slice(0, -2));
    if (w.endsWith('s') && !/(ss|us|is)$/.test(w) && w.length > 2) {
      push(w.slice(0, -1));
    }
    // -ing: strip, restore -e, undouble (making -> make,
    // running -> run, painting -> paint); -ying -> -ie.
    if (w.endsWith('ying') && w.length > 5) push(w.slice(0, -4) + 'ie');
    if (w.endsWith('ing') && w.length > 4) {
      const stem = w.slice(0, -3);
      push(stem); push(stem + 'e'); push(undouble(stem));
    }
    // -ed: strip -d / -ed, restore -e, undouble (reserved ->
    // reserve, stopped -> stop, painted -> paint).
    if (w.endsWith('ed') && w.length > 3) {
      push(w.slice(0, -1));
      const stem = w.slice(0, -2);
      push(stem); push(stem + 'e'); push(undouble(stem));
    }
    // comparative/superlative: -ier/-iest -> -y, -er/-est strip,
    // restore -e, undouble (happier -> happy, larger -> large,
    // bigger -> big).
    if (w.endsWith('ier') && w.length > 4) push(w.slice(0, -3) + 'y');
    if (w.endsWith('iest') && w.length > 5) push(w.slice(0, -4) + 'y');
    for (const suf of ['est', 'er']) {
      if (w.endsWith(suf) && w.length > suf.length + 2) {
        const stem = w.slice(0, -suf.length);
        push(stem); push(stem + 'e'); push(undouble(stem));
      }
    }
    // adverb -ly -> adjective (quickly -> quick); dictionary
    // check makes false friends like "family" harmless.
    if (w.endsWith('ly') && w.length > 4) push(w.slice(0, -2));
    return out;
  }

  // dict: DICT_EN_VI-shaped object. Returns
  // {found, word, lemma, ipa, pos, vi, en}; lemma/ipa/pos/vi/en
  // are null/'' when not found. Never throws on odd input.
  function lookup(dict, rawWord) {
    const word = normalise(rawWord);
    const miss = { found: false, word, lemma: null, ipa: '', pos: '', vi: '', en: '' };
    if (!word || !isEnglishWord(word) || !dict) return miss;
    for (const cand of lemmaCandidates(word)) {
      const entry = dict[cand];
      if (Array.isArray(entry)) {
        return {
          found: true, word, lemma: cand,
          ipa: entry[0] || '', pos: entry[1] || '',
          vi: entry[2] || '', en: entry[3] || '',
        };
      }
    }
    return miss;
  }

  const POS_LABELS = {
    vi: { n: 'danh từ', v: 'động từ', adj: 'tính từ', adv: 'trạng từ',
      prep: 'giới từ', pron: 'đại từ', conj: 'liên từ',
      det: 'từ hạn định', aux: 'trợ động từ', interj: 'thán từ',
      num: 'số từ' },
    en: { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb',
      prep: 'preposition', pron: 'pronoun', conj: 'conjunction',
      det: 'determiner', aux: 'auxiliary verb', interj: 'interjection',
      num: 'number' },
  };
  const posLabel = (code, lang) =>
    (POS_LABELS[lang] || POS_LABELS.en)[code] || '';

  /* ---- Vocabulary notebook store helpers (pure; app.js owns
     persistence). Lists are newest-first. ---- */
  const hasEntry = (list, lemma) =>
    Array.isArray(list) && list.some(e => e && e.lemma === lemma);

  // Add an entry, deduped by lemma. A duplicate never creates a
  // second row: the existing row keeps its original savedAt and
  // takes the newest context/source (so re-saving from a better
  // sentence refreshes it). Returns {list, added, entry} with a
  // NEW list; the input is not mutated.
  function addEntry(list, entry) {
    const current = Array.isArray(list) ? list : [];
    const existing = current.find(e => e && e.lemma === entry.lemma);
    if (existing) {
      const updated = { ...existing };
      for (const k of ['word', 'context', 'sourceId', 'sourceTitle']) {
        if (entry[k] != null && entry[k] !== '') updated[k] = entry[k];
      }
      return {
        list: current.map(e => (e === existing ? updated : e)),
        added: false, entry: updated,
      };
    }
    return { list: [entry, ...current], added: true, entry };
  }

  const removeEntry = (list, lemma) =>
    (Array.isArray(list) ? list : []).filter(e => e && e.lemma !== lemma);

  const fold = s => String(s || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

  // Case/diacritic-insensitive filter over word, lemma, meanings,
  // context and source title. Empty query returns the whole list.
  function searchEntries(list, query) {
    const current = Array.isArray(list) ? list : [];
    const q = fold(String(query || '').trim());
    if (!q) return current.slice();
    return current.filter(e => {
      if (!e) return false;
      const title = e.sourceTitle || {};
      return [e.lemma, e.word, e.vi, e.en, e.context, title.vi, title.en]
        .some(s => fold(s).includes(q));
    });
  }

  return {
    normalise, isEnglishWord, lemmaCandidates, lookup, posLabel,
    hasEntry, addEntry, removeEntry, searchEntries,
  };
});
