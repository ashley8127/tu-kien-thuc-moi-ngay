'use strict';
/* Contextual translation (0.5) — pure logic + injectable fetch,
   shared by the renderer (window.DKTranslate via index.html) and
   node tests, same pattern as src/vocab.js / src/streak.js.
 *
 * Problem: translating a word/phrase alone picks the common
 * sense, which is often wrong in context ("ultramarine" alone ->
 * "siêu biển" / dictionary first sense "bên kia biển", but in the
 * pigment article it is the blue colour; "reserved it for" must
 * read "để dành nó cho", not a dictionary gloss of "reserve").
 *
 * Approach (verified live 2026-12-30 against the free, keyless
 * Google "gtx" endpoint, which sends CORS `*` so the renderer
 * can fetch it directly like the dictionary):
 *   1. Translate the whole containing sentence -> sentenceVi
 *      (contextual by construction).
 *   2. Translate the sentence again with the selection wrapped
 *      in [[double brackets]]. The marker survives translation
 *      and the text inside it is translated IN CONTEXT:
 *        "Painters [[reserved it for]] the most important details."
 *        -> "Các họa sĩ [[đã dành nó cho]] những chi tiết…"
 *      Extracting /\[\[(.+?)\]\]/s gives the phrase's
 *      contextual translation. (Other markers — «», "", **, () —
 *      were tested and corrupt the sense, e.g. «ultramarine» ->
 *      "siêu xanh".) The marked sentence translation itself is
 *      NEVER displayed (it can duplicate words); only the clean
 *      sentence translation (step 1) is shown. Marker lost or
 *      left untranslated (e.g. [[ultramarine]] is retained as a
 *      term) -> fall back to the candidates in step 3/4.
 *   3. Translate the selection alone (with dictionary
 *      alternatives, dt=bd) and, for a single word, collect ALL
 *      vi.wiktionary senses across parts of speech (the existing
 *      dictionary popup only reads the first POS block, which
 *      for ultramarine is the adjective "bên kia biển" — the
 *      noun sense "màu xanh biếc" is in a later block).
 *   4. Score every candidate by token overlap with sentenceVi
 *      (the contextual sentence translation is the ground truth
 *      for which sense is in play) with a bonus for the
 *      bracket-extracted candidate; pick the best. Candidates
 *      left in English are rejected.
 *   5. Sense note: only when a "common" meaning is known (alone
 *      translation / first dictionary sense) AND differs from
 *      the chosen contextual one do we surface both, so the UI
 *      can say "commonly X — here: Y". Nothing is fabricated:
 *      both strings come from the translation/dictionary source.
 *
 * Provider chain (free, no key; researcher-verified live
 * 2026-12-30): Google gtx primary, Google clients5
 * (dict-chrome-ex) fallback, MyMemory last resort (its quota
 * warning text / non-200 status counts as failure, never as a
 * translation). A 429 from one provider goes straight to the
 * next. Microsoft Edge translator auth returned 404 and
 * DeepL/Lingva/Libre/Yandex were dead when tested — not used.
 * Fetches run in the main process via IPC when packaged
 * (allowlisted hosts, Chrome-Mac UA, 8s timeout; see main.js),
 * renderer fetch in dev. Results are cached by the caller
 * (localStorage dk_translate_cache); saved notebook entries are
 * offline. Online-only, like the dictionary. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.DKTranslate = api;
})(typeof window !== 'undefined' ? window : null, function () {
  const MAX_SELECTION = 300;
  const MAX_SENTENCE = 600;

  const clean = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

  // A selection is translatable when it holds at least one Latin
  // letter (English text) and is not absurdly long. Vietnamese
  // selections (diacritics) are rejected: this feature translates
  // English -> Vietnamese.
  function cleanSelection(raw) {
    let s = clean(raw);
    // Trim wrapping quotes/brackets the drag may have caught.
    for (let i = 0; i < 3; i++) {
      s = s.replace(/^["“”'‘’(\[{.,;:!?…]+/, '')
        .replace(/["“”'‘’)\]}.,;:!?…]+$/, '').trim();
    }
    if (!s || s.length > MAX_SELECTION) return '';
    if (!/[A-Za-z]/.test(s)) return '';
    if (/[à-ỹÀ-Ỹ]/.test(s)) return ''; // already Vietnamese
    return s;
  }
  const isSingleWord = s => /^[A-Za-z][A-Za-z'’-]*$/.test(clean(s));

  /* ---- Sentence extraction ----
     Split block text into sentences and return the one holding
     the selection. Abbreviations/initials ("e.g.", "Dr.") and
     decimals ("3.5") must not split. `offset` (char index of the
     selection inside blockText, when the caller knows it) picks
     the right occurrence when the selection repeats. */
  const ABBREV = /\b(?:e\.g|i\.e|etc|vs|dr|mr|mrs|ms|st|prof|sr|jr|approx|fig|no|u\.s|u\.k)\.$/i;
  function splitSentences(text) {
    const t = clean(text);
    if (!t) return [];
    const out = [];
    let start = 0;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (!'.!?…'.includes(ch)) continue;
      // Decimal point between digits is not a boundary.
      if (ch === '.' && /\d/.test(t[i - 1] || '') && /\d/.test(t[i + 1] || '')) continue;
      // Consume closing quotes/brackets after the terminator.
      let j = i + 1;
      while (j < t.length && '"”’\')]'.includes(t[j])) j++;
      const next = t[j];
      if (j < t.length && next !== ' ') continue; // e.g. "word.Next" w/o space: still split below only if capital? keep together
      const piece = t.slice(start, j).trim();
      if (ch === '.' && ABBREV.test(piece)) continue;
      // Single capital initial ("J. Smith") is not a boundary.
      if (ch === '.' && /(?:^|\s)[A-Z]\.$/.test(piece)) continue;
      if (piece) out.push({ text: piece, start, end: j });
      start = j;
      while (start < t.length && t[start] === ' ') start++;
      i = j - 1;
    }
    const tail = t.slice(start).trim();
    if (tail) out.push({ text: tail, start, end: t.length });
    return out.length ? out : [{ text: t, start: 0, end: t.length }];
  }

  function extractSentence(blockText, selection, offset) {
    const block = clean(blockText);
    const sel = clean(selection);
    if (!block) return sel;
    if (!sel) return block.slice(0, MAX_SENTENCE);
    const sentences = splitSentences(block);
    const lower = block.toLowerCase();
    const selLower = sel.toLowerCase();
    // Preferred: the sentence containing the known offset.
    if (Number.isInteger(offset) && offset >= 0) {
      const hit = sentences.find(s => offset >= s.start && offset < s.end) ||
        sentences.find(s => offset >= s.start && offset <= s.end);
      if (hit && hit.text.toLowerCase().includes(selLower)) {
        return hit.text.slice(0, MAX_SENTENCE);
      }
    }
    const containing = sentences.filter(s =>
      s.text.toLowerCase().includes(selLower));
    if (containing.length) {
      // Shortest containing sentence = tightest context.
      containing.sort((a, b) => a.text.length - b.text.length);
      return containing[0].text.slice(0, MAX_SENTENCE);
    }
    // Selection spans a sentence boundary (or block text differs
    // slightly): use a window around its first occurrence.
    const idx = lower.indexOf(selLower);
    if (idx >= 0) {
      const from = Math.max(0, idx - 160);
      const to = Math.min(block.length, idx + sel.length + 160);
      return block.slice(from, to).trim().slice(0, MAX_SENTENCE);
    }
    return sel;
  }

  /* ---- Marker technique ---- */
  // Wrap the (first, or offset) occurrence of selection inside
  // sentence in [brackets]. Returns null when not found.
  function markSentence(sentence, selection, offsetInSentence) {
    const s = clean(sentence), sel = clean(selection);
    if (!s || !sel) return null;
    let idx = -1;
    if (Number.isInteger(offsetInSentence) &&
        s.slice(offsetInSentence, offsetInSentence + sel.length)
          .toLowerCase() === sel.toLowerCase()) {
      idx = offsetInSentence;
    } else {
      idx = s.toLowerCase().indexOf(sel.toLowerCase());
    }
    if (idx < 0) return null;
    return s.slice(0, idx) + '[[' + s.slice(idx, idx + sel.length) + ']]' +
      s.slice(idx + sel.length);
  }
  // Extract the [[...]] span from a translated marked sentence.
  // Returns '' when the marker did not survive.
  function extractMarked(translated) {
    const t = String(translated || '');
    const m = t.match(/\[\[(.+?)\]\]/s);
    if (!m) return '';
    return clean(m[1].replace(/^["“”'‘’]+|["“”'‘’]+$/g, ''));
  }
  // Strip markers (defensive; the marked translation is not
  // displayed, only the clean sentence translation is).
  const unmark = t => clean(String(t || '').replace(/\[\[|\]\]/g, ''));

  /* ---- Candidate scoring ---- */
  const tokens = s => clean(s).toLowerCase()
    .replace(/[.,;:!?…"'“”‘’()\[\]{}—–-]/g, ' ')
    .split(/\s+/).filter(Boolean);
  // Fraction of candidate tokens present in the sentence
  // translation. 0..1.
  function overlapScore(candidate, sentenceVi) {
    const cand = tokens(candidate);
    if (!cand.length) return 0;
    const sent = new Set(tokens(sentenceVi));
    const hits = cand.filter(w => sent.has(w)).length;
    return hits / cand.length;
  }
  const sameText = (a, b) =>
    tokens(a).join(' ') === tokens(b).join(' ') && tokens(a).length > 0;

  // candidates: [{text, kind}] kind in marked|alone|dict|alt.
  // Rejects empty / still-English (== selection) candidates,
  // scores by overlap with sentenceVi + kind bonus, returns the
  // best {text, kind, score} or null. A non-marked candidate
  // MUST overlap sentenceVi (> 0) to win: with zero overlap the
  // kind bonus alone would crown an arbitrary sense (retained
  // term "ultramarine" -> dict "Bên kia biển, hải ngoại" when
  // the sentence translation kept the term / used other words).
  // Null then lets the caller fall back to sentenceVi itself.
  // The marked candidate is exempt: it was translated inside
  // the sentence, so it is contextual even if the clean
  // sentence translation phrased it differently.
  const KIND_BONUS = { marked: 0.35, dict: 0.1, alt: 0.05, alone: 0 };
  function chooseContextual(candidates, sentenceVi, selection) {
    let best = null;
    for (const c of candidates || []) {
      const text = clean(c && c.text);
      if (!text) continue;
      if (sameText(text, selection)) continue; // untranslated
      if (!/[à-ỹÀ-Ỹa-zA-Z]/.test(text)) continue;
      const overlap = overlapScore(text, sentenceVi);
      if (c.kind !== 'marked' && overlap <= 0) continue;
      const score = overlap + (KIND_BONUS[c.kind] || 0);
      if (!best || score > best.score) best = { text, kind: c.kind, score };
    }
    return best;
  }

  /* ---- Provider response parsers (pure) ---- */
  // Google gtx: [[[translated, original, ...], ...], bd|null, "en", ...]
  // bd: [[pos, [terms...], [[term, [back-translations]], ...], word, n], ...]
  function parseGtx(json) {
    if (!Array.isArray(json) || !Array.isArray(json[0])) return null;
    const text = json[0].map(seg => (seg && seg[0]) || '').join('');
    if (!clean(text)) return null;
    const alternatives = [];
    if (Array.isArray(json[1])) {
      for (const group of json[1]) {
        if (!Array.isArray(group)) continue;
        const pos = typeof group[0] === 'string' ? group[0] : '';
        const terms = Array.isArray(group[1])
          ? group[1].filter(x => typeof x === 'string' && clean(x)) : [];
        if (terms.length) alternatives.push({ pos, terms });
      }
    }
    return { text: clean(text), alternatives };
  }
  // Google clients5 (dict-chrome-ex): ["translated", ...] —
  // data[0] is the translation string.
  function parseClients5(json) {
    const raw = Array.isArray(json) ? json[0] : json;
    if (typeof raw !== 'string') return null;
    const text = clean(raw);
    return text ? { text, alternatives: [] } : null;
  }
  // MyMemory: {responseData:{translatedText}, responseStatus}
  // Quota exhaustion returns a warning AS the translation with
  // status 429 — never surface that as a translation.
  function parseMyMemory(json) {
    if (!json || !json.responseData) return null;
    if (Number(json.responseStatus) !== 200) return null;
    const text = clean(json.responseData.translatedText);
    if (!text || /MYMEMORY WARNING/i.test(text)) return null;
    return { text, alternatives: [] };
  }

  const GTX_URL = 'https://translate.googleapis.com/translate_a/single' +
    '?client=gtx&sl=en&tl=vi&dt=t&dt=bd&q=';
  const CLIENTS5_URL = 'https://clients5.google.com/translate_a/t' +
    '?client=dict-chrome-ex&sl=en&tl=vi&q=';
  const MYMEMORY_URL = 'https://api.mymemory.translated.net/get' +
    '?langpair=en|vi&q=';

  // Ordered provider chain. Each: {name, url(text), parse(json)}.
  const PROVIDERS = [
    { name: 'google', url: t => GTX_URL + encodeURIComponent(t), parse: parseGtx },
    { name: 'clients5', url: t => CLIENTS5_URL + encodeURIComponent(t),
      parse: parseClients5 },
    { name: 'mymemory', url: t => MYMEMORY_URL + encodeURIComponent(t),
      parse: parseMyMemory },
  ];

  async function fetchJson(fetchFn, url, timeoutMs) {
    let timer = null, signal;
    if (typeof AbortController !== 'undefined') {
      const ctl = new AbortController();
      signal = ctl.signal;
      timer = setTimeout(() => ctl.abort(), timeoutMs);
    }
    try {
      const res = await fetchFn(url, signal ? { signal } : undefined);
      if (!res || !res.ok) throw new Error('HTTP ' + (res && res.status));
      return await res.json();
    } finally { if (timer) clearTimeout(timer); }
  }

  // Translate one text through the provider chain (first success
  // wins). deps: {fetch, timeoutMs, providers}. Throws when every
  // provider fails. Returns {text, alternatives, source}.
  async function translateText(text, deps) {
    const opts = deps || {};
    const fetchFn = opts.fetch ||
      (typeof fetch !== 'undefined' ? fetch : null);
    if (!fetchFn) throw new Error('no-fetch');
    const providers = opts.providers || PROVIDERS;
    let lastErr = null;
    for (const p of providers) {
      try {
        const json = await fetchJson(fetchFn, p.url(text),
          opts.timeoutMs || 8000);
        const parsed = p.parse(json);
        if (parsed && parsed.text) return { ...parsed, source: p.name };
        lastErr = new Error('empty:' + p.name);
      } catch (err) { lastErr = err; }
    }
    throw lastErr || new Error('all-providers-failed');
  }

  /* ---- vi.wiktionary: ALL senses across POS blocks ----
     The dictionary popup (vocab.js) reads only the first POS
     block; contextual choice needs every sense, e.g.
     ultramarine adj "Bên kia biển, hải ngoại." AND noun
     "Màu xanh biếc.". Returns [{pos, senses:[...]}] for the
     "Tiếng Anh" section, inflection-only blocks skipped. */
  const VI_POS_HEADINGS = ['Danh từ', 'Động từ', 'Ngoại động từ',
    'Nội động từ', 'Tính từ', 'Trạng từ', 'Giới từ', 'Đại từ',
    'Liên từ', 'Mạo từ', 'Từ hạn định', 'Thán từ', 'Số từ',
    'Trợ động từ'];
  const stripMarkup = t => String(t || '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/'{2,3}/g, '').replace(/\[\d+\]/g, '')
    .replace(/\s+/g, ' ').trim();
  function parseViWiktionarySenses(extract) {
    if (!extract || typeof extract !== 'string') return [];
    const sections = extract.split(/^==\s*([^=]+?)\s*==$/m);
    let english = null;
    for (let i = 1; i < sections.length; i += 2) {
      if (sections[i].trim() === 'Tiếng Anh') { english = sections[i + 1]; break; }
    }
    if (english == null) return [];
    const out = [];
    const blocks = english.split(/^===\s*([^=]+?)\s*===$/m);
    for (let i = 1; i < blocks.length; i += 2) {
      const pos = blocks[i].trim();
      if (!VI_POS_HEADINGS.includes(pos)) continue;
      const senses = [];
      for (const rawLine of blocks[i + 1].split('\n')) {
        const line = stripMarkup(rawLine);
        if (!line) continue;
        if (/^====/.test(line)) break;
        if (senses.length === 0 && !/[.!?…]$/.test(line)) continue;
        if (line.includes(' — ')) continue; // usage example
        if (/^(Số nhiều|Dạng|Quá khứ|Phân từ|Ngôi thứ|Thì|So sánh)/i.test(line)) {
          senses.length = 0; break; // inflection reference block
        }
        // One sense line may hold several glosses separated by
        // ';' or ',' — keep the line whole as one candidate and
        // also each ';' part, so overlap scoring can match the
        // tightest gloss.
        const whole = line.replace(/^\([^)]*\)\s*/, '').replace(/\.$/, '');
        senses.push(whole);
        for (const part of whole.split(';')) {
          const p = clean(part);
          if (p && p !== whole) senses.push(p);
        }
        if (senses.length >= 12) break;
      }
      if (senses.length) out.push({ pos, senses });
    }
    return out;
  }

  const VI_WIKT_API = 'https://vi.wiktionary.org/w/api.php?action=query' +
    '&prop=extracts&explaintext=1&format=json&origin=*&titles=';
  // Try lemma candidates in order until one yields senses.
  // Never throws; [] on failure (dictionary senses are a bonus,
  // translation must not depend on them).
  async function fetchDictSenses(candidates, deps) {
    const opts = deps || {};
    const fetchFn = opts.fetch ||
      (typeof fetch !== 'undefined' ? fetch : null);
    if (!fetchFn) return [];
    for (const cand of (candidates || []).slice(0, 3)) {
      try {
        const json = await fetchJson(fetchFn,
          VI_WIKT_API + encodeURIComponent(cand), opts.timeoutMs || 6000);
        const pages = json && json.query && json.query.pages;
        const page = pages && Object.values(pages)[0];
        if (page && !page.missing) {
          const senses = parseViWiktionarySenses(page.extract);
          if (senses.length) return senses;
        }
      } catch (err) { /* bonus only */ }
    }
    return [];
  }

  /* ---- Cache ---- */
  const cacheKey = (selection, sentence) =>
    clean(selection).toLowerCase() + '\n' + clean(sentence).toLowerCase();

  /* ---- Main entry ----
     translateContextual({selection, sentence, lemmaCandidates},
       deps {fetch, timeoutMs, providers, cacheGet(key),
             cacheSet(key, result), dictSenses})
     -> {selection, sentence, phraseVi, sentenceVi, commonVi,
         senseNote:{common, contextual}|null, alternatives,
         source, cached}
     Throws {code:'offline'} when no provider could translate
     the sentence (caller shows the no-network state + retry). */
  async function translateContextual(input, deps) {
    const opts = deps || {};
    const selection = cleanSelection(input && input.selection);
    if (!selection) {
      const e = new Error('empty-selection'); e.code = 'empty'; throw e;
    }
    let sentence = clean(input && input.sentence) || selection;
    if (sentence.length > MAX_SENTENCE) sentence = sentence.slice(0, MAX_SENTENCE);
    const key = cacheKey(selection, sentence);
    if (opts.cacheGet) {
      const hit = opts.cacheGet(key);
      if (hit && hit.phraseVi && hit.sentenceVi) {
        return { ...hit, cached: true };
      }
    }
    const wholeSentence = sameText(selection, sentence);
    // Vietnamese containing sentence (reading in VI, English term
    // embedded): the sentence is already the Vietnamese ground
    // truth, so alone/alternative/dict candidates are scored
    // against IT instead of translating the selection alone and
    // mislabelling that plain sense "in this sentence"
    // (ultramarine -> "siêu biển"). No sentence/marked fetch.
    const viSentence = !wholeSentence && /[à-ỹÀ-Ỹ]/.test(sentence);
    const marked = (wholeSentence || viSentence)
      ? null : markSentence(sentence, selection);

    // Sentence + marked sentence + selection alone, in parallel.
    // The sentence translation is the one that must succeed
    // (in VI mode there is none; alone/dict decide below).
    const jobs = [
      viSentence ? Promise.resolve(null) : translateText(sentence, opts),
      marked ? translateText(marked, opts).catch(() => null)
        : Promise.resolve(null),
      wholeSentence ? Promise.resolve(null)
        : translateText(selection, opts).catch(() => null),
    ];
    let sentenceRes, markedRes, aloneRes;
    try {
      [sentenceRes, markedRes, aloneRes] = await Promise.all(jobs);
    } catch (err) {
      const e = new Error('offline'); e.code = 'offline'; throw e;
    }
    const sentenceVi = viSentence ? sentence : unmark(sentenceRes.text);

    // Marker lost / left untranslated (retained term) -> the
    // alone + dictionary candidates below decide instead.
    const markedText = markedRes ? extractMarked(markedRes.text) : '';

    // Dictionary senses (single word only): caller-supplied or
    // fetched from vi.wiktionary for the lemma candidates.
    let dictGroups = opts.dictSenses || null;
    if (!dictGroups && isSingleWord(selection)) {
      const cands = (input.lemmaCandidates && input.lemmaCandidates.length)
        ? input.lemmaCandidates : [selection.toLowerCase()];
      dictGroups = await fetchDictSenses(cands, opts);
    }

    const candidates = [];
    if (markedText) candidates.push({ text: markedText, kind: 'marked' });
    const alternatives = [];
    if (aloneRes) {
      candidates.push({ text: aloneRes.text, kind: 'alone' });
      for (const group of aloneRes.alternatives || []) {
        for (const term of group.terms) {
          alternatives.push(term);
          candidates.push({ text: term, kind: 'alt' });
        }
      }
    }
    const dictSensesFlat = [];
    for (const group of dictGroups || []) {
      for (const sense of group.senses || []) {
        dictSensesFlat.push(sense);
        candidates.push({ text: sense, kind: 'dict' });
      }
    }

    // "Common" meaning = alone translation, else first
    // dictionary sense.
    const commonVi = clean((aloneRes && aloneRes.text) ||
      dictSensesFlat[0] || '');

    let phraseVi;
    // contextual=false only for the VI-mode plain fallback, so
    // the UI labels it plainly instead of "in this sentence".
    let contextual = true;
    if (wholeSentence) {
      phraseVi = sentenceVi;
    } else {
      const best = chooseContextual(candidates, sentenceVi, selection);
      if (best) {
        phraseVi = best.text;
      } else if (viSentence) {
        // No candidate overlaps the VI sentence: show the plain
        // alone/dict meaning, honestly labelled (contextual
        // false), never the whole VI sentence as the phrase.
        if (!commonVi) {
          const e = new Error('offline'); e.code = 'offline'; throw e;
        }
        phraseVi = commonVi;
        contextual = false;
      } else {
        // Last resort: the sentence translation itself is always
        // contextual, so the card is never empty/wrong-sensed.
        phraseVi = sentenceVi;
      }
    }

    // Sense note only when the common meaning genuinely differs
    // from a contextual choice (not for the plain fallback, and
    // not when phraseVi IS the whole sentence translation).
    let senseNote = null;
    if (!wholeSentence && contextual && commonVi &&
        !sameText(commonVi, phraseVi) &&
        !sameText(phraseVi, sentenceVi) &&
        overlapScore(commonVi, phraseVi) < 0.5) {
      senseNote = { common: commonVi, contextual: phraseVi };
    }

    const result = {
      selection, sentence, phraseVi, sentenceVi,
      commonVi, senseNote, contextual,
      alternatives: [...new Set(alternatives)].slice(0, 6),
      source: sentenceRes ? sentenceRes.source
        : (aloneRes ? aloneRes.source : 'dictionary'),
      cached: false,
    };
    if (opts.cacheSet) {
      try { opts.cacheSet(key, { ...result, cached: false, ts: Date.now() }); }
      catch (err) { /* cache is best-effort */ }
    }
    return result;
  }

  /* ---- Vocabulary notebook entry for a phrase ----
     Same shape as dictionary entries (src/vocab.js) so the
     notebook, search and CozyInk export work unchanged:
     lemma = lowercased selection (dedupe key), vi = contextual
     translation, context = containing English sentence,
     en = full-sentence Vietnamese translation is NOT English,
     so it goes in `sentenceVi` (extra field, ignored by export;
     export card = phrase / phraseVi / context sentence).
     kind:'phrase'|'word' lets the notebook label it. */
  function makeVocabEntry(result, source, savedAt) {
    const selection = clean(result && result.selection);
    return {
      lemma: selection.toLowerCase(),
      word: selection,
      ipa: '', pos: '',
      vi: clean(result && result.phraseVi),
      en: '',
      context: clean(result && result.sentence),
      sentenceVi: clean(result && result.sentenceVi),
      kind: isSingleWord(selection) ? 'word' : 'phrase',
      sourceId: source ? source.id : null,
      sourceTitle: source ? source.title : null,
      savedAt: savedAt || new Date().toISOString(),
    };
  }

  return {
    cleanSelection, isSingleWord, splitSentences, extractSentence,
    markSentence, extractMarked, unmark,
    overlapScore, chooseContextual,
    parseGtx, parseClients5, parseMyMemory, parseViWiktionarySenses,
    translateText, fetchDictSenses, translateContextual,
    cacheKey, makeVocabEntry, PROVIDERS,
  };
});
