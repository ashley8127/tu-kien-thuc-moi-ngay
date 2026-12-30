'use strict';
/* Dictionary lookup + vocabulary notebook logic (0.3, Issue 7) —
   pure functions, shared by the renderer (window.DKVocab via
   index.html) and node tests (module.exports), same pattern as
   src/streak.js.
 *
 * The dictionary is ONLINE-ONLY (user decision 2026-12-26): no
 * bundled dictionary data ships with the app. lookupOnline()
 * normalises the clicked word, derives lemma candidates
 * (plural/past/-ing/comparative endings + irregular map, so
 * "painters" finds "painter" and "changes" finds "change", not
 * the trap entry "chang") and queries, per candidate in order:
 *   - vi.wiktionary.org API  -> Vietnamese meaning, IPA, POS
 *   - api.dictionaryapi.dev  -> English definition, IPA, audio
 * Results are cached by the caller (localStorage dk_dict_cache)
 * so repeat lookups are instant and work offline; the saved
 * vocabulary notebook is fully offline.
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
    was: 'be', were: 'be', is: 'be', are: 'be',
    am: 'be', been: 'be', being: 'be', has: 'have',
    had: 'have', does: 'do', did: 'do', done: 'do',
    went: 'go', gone: 'go', children: 'child', men: 'man',
    women: 'woman', people: 'person', feet: 'foot', teeth: 'tooth',
    geese: 'goose', mice: 'mouse', better: 'good', best: 'good',
    worse: 'bad', worst: 'bad', more: 'many', most: 'many',
    less: 'little', least: 'little', brought: 'bring', thought: 'think',
    taught: 'teach', caught: 'catch', bought: 'buy', found: 'find',
    left: 'leave', felt: 'feel', kept: 'keep', held: 'hold',
    stood: 'stand', understood: 'understand', became: 'become', began: 'begin',
    broke: 'break', broken: 'break', chose: 'choose', chosen: 'choose',
    drove: 'drive', fell: 'fall', gave: 'give', given: 'give',
    grew: 'grow', grown: 'grow', knew: 'know', known: 'know',
    led: 'lead', lost: 'lose', made: 'make', meant: 'mean',
    met: 'meet', paid: 'pay', ran: 'run', said: 'say',
    saw: 'see', seen: 'see', sold: 'sell', sent: 'send',
    sat: 'sit', spoke: 'speak', spoken: 'speak', spent: 'spend',
    took: 'take', taken: 'take', told: 'tell', won: 'win',
    wrote: 'write', written: 'write', built: 'build', drew: 'draw',
    drawn: 'draw', died: 'die', lives: 'life', wives: 'wife',
    wolves: 'wolf', leaves: 'leaf', these: 'this', those: 'that',
    them: 'they', him: 'he', her: 'she', us: 'we',
    me: 'i', my: 'i', your: 'you', his: 'he',
    their: 'they', our: 'we', its: 'it', whose: 'who',
    whom: 'who', themselves: 'they', himself: 'he', herself: 'she',
    itself: 'it', yourself: 'you', myself: 'i', ourselves: 'we',
    yours: 'you', yourselves: 'you', cannot: 'can', "can't": 'can',
    "won't": 'will', "don't": 'do', "doesn't": 'do', "didn't": 'do',
    "isn't": 'be', "aren't": 'be', "wasn't": 'be', "weren't": 'be',
    "haven't": 'have', "hasn't": 'have', "hadn't": 'have', "couldn't": 'could',
    "wouldn't": 'would', "shouldn't": 'should', "it's": 'it', "that's": 'that',
    "there's": 'there', "what's": 'what', got: 'get', gotten: 'get',
    came: 'come', ate: 'eat', eaten: 'eat', drank: 'drink',
    sang: 'sing', sank: 'sink', slept: 'sleep', woke: 'wake',
    wore: 'wear', tore: 'tear', bore: 'bear', born: 'bear',
    shook: 'shake', stole: 'steal', swam: 'swim', threw: 'throw',
    thrown: 'throw', forgot: 'forget', forgotten: 'forget', hid: 'hide',
    hidden: 'hide', bit: 'bite', blew: 'blow', flew: 'fly',
    flown: 'fly', froze: 'freeze', hung: 'hang', lay: 'lie',
    laid: 'lay', lit: 'light', rode: 'ride', rang: 'ring',
    rose: 'rise', risen: 'rise', shone: 'shine', shot: 'shoot',
    sought: 'seek', stuck: 'stick', struck: 'strike', swore: 'swear',
    swept: 'sweep', wept: 'weep', bound: 'bind', dug: 'dig',
    fed: 'feed', fought: 'fight', lent: 'lend', data: 'data',
    media: 'medium', series: 'series', species: 'species', news: 'news',
    this: 'this', redrawn: 'redraw', redrew: 'redraw', blown: 'blow',
    beaten: 'beat', spun: 'spin', mistaken: 'mistake', arose: 'arise',
    nuclei: 'nucleus', fishermen: 'fisherman', grandchildren: 'grandchild', schoolchildren: 'schoolchild',
    craftspeople: 'craftsperson', counterattacked: 'counterattack', reconnected: 'reconnect', repurposed: 'repurpose',
    denoising: 'denoise', goes: 'go', knives: 'knife', halves: 'half',
    selves: 'self', shelves: 'shelf', thieves: 'thief', loaves: 'loaf',
    calves: 'calf', phenomena: 'phenomenon', criteria: 'criterion', analyses: 'analysis',
    indices: 'index', farther: 'far', farthest: 'far', further: 'far',
    furthest: 'far',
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
  // Ordering matters because trap entries exist (chang, nam, not,
  // us, gif, hop...): the -s strip (changes -> change) must come
  // before the -es strip (changes -> chang) and before -ves
  // (gives -> give, not gif), while true sibilant -es
  // (watches -> watch, classes -> class) comes first of all.
  // Likewise -ing/-ed restore -e before the bare stem
  // (using -> use, hoping -> hope, noted -> note).
  function lemmaCandidates(word) {
    const out = [];
    const push = c => {
      if (c && c.length >= 2 && !out.includes(c)) out.push(c);
    };
    if (!word) return out;
    push(word);
    if (IRREGULAR[word]) push(IRREGULAR[word]);
    const undouble = s =>
      s.length >= 3 && s[s.length - 1] === s[s.length - 2] &&
      !'aeious'.includes(s[s.length - 1]) ? s.slice(0, -1) : null;

    function addCandidates(w) {
      // -ies / -ied -> -y (studies -> study, studied -> study)
      if (w.endsWith('ies') && w.length > 4) push(w.slice(0, -3) + 'y');
      if (w.endsWith('ied') && w.length > 3) push(w.slice(0, -3) + 'y');
      // -ying -> -ie (dying -> die, tying -> tie)
      if (w.endsWith('ying') && w.length >= 5) push(w.slice(0, -4) + 'ie');
      // sibilant -es (watches -> watch, boxes -> box,
      // classes -> class); single -s stems are excluded so
      // uses -> use below, not us.
      if (/(ss|x|z|ch|sh)es$/.test(w)) push(w.slice(0, -2));
      // doubled-letter -es (quizzes -> quiz)
      if (/(.)\1es$/.test(w)) push(w.slice(0, -3));
      // plural / 3rd person -s (changes -> change, gives -> give,
      // hindus -> hindu, painters -> painter); never strip -ss.
      if (w.endsWith('s') && !w.endsWith('ss') && w.length > 2) {
        push(w.slice(0, -1));
      }
      // -ves -> -f / -fe (wolves -> wolf, shelves -> shelf);
      // after -s so gives finds give before gif.
      if (w.endsWith('ves') && w.length > 4) {
        push(w.slice(0, -3) + 'f'); push(w.slice(0, -3) + 'fe');
      }
      // remaining -es (buses -> bus, after buses -> buse misses)
      if (w.endsWith('es') && w.length > 3) push(w.slice(0, -2));
      // -ing: restore -e first (using -> use, making -> make),
      // then bare stem (painting -> paint, calling -> call),
      // then undoubled (running -> run, hopping -> hop). A stem
      // ending in a vowel or in -ing itself keeps the bare stem
      // first (doing -> do not doe, singing -> sing not singe).
      if (w.endsWith('ing') && w.length > 4) {
        const stem = w.slice(0, -3);
        if (/[aeiou]$/.test(stem) || stem.endsWith('ing')) {
          push(stem); push(stem + 'e');
        } else {
          push(stem + 'e'); push(stem);
        }
        push(undouble(stem));
        if (stem.endsWith('i')) push(stem.slice(0, -1) + 'y');
      }
      // -ed: strip -d (= stem + e) first (hoped -> hope,
      // reserved -> reserve, used -> use), then bare stem
      // (painted -> paint), then undoubled (stopped -> stop).
      if (w.endsWith('ed') && w.length > 3) {
        push(w.slice(0, -1));
        const stem = w.slice(0, -2);
        push(stem); push(undouble(stem));
        if (stem.endsWith('i')) push(stem.slice(0, -1) + 'y');
      }
      // comparative/superlative: -ier/-iest -> -y, then stem,
      // stem + e, undoubled (happier -> happy, larger -> large,
      // bigger -> big, teacher -> teach).
      if (w.endsWith('ier') && w.length > 4) push(w.slice(0, -3) + 'y');
      if (w.endsWith('iest') && w.length > 5) push(w.slice(0, -4) + 'y');
      for (const suf of ['est', 'er']) {
        if (w.endsWith(suf) && w.length > suf.length + 2) {
          const stem = w.slice(0, -suf.length);
          push(stem); push(stem + 'e'); push(undouble(stem));
        }
      }
      // adverb -ly -> adjective (quickly -> quick,
      // happily -> happy); dictionary check makes false friends
      // like "family" harmless.
      if (w.endsWith('ily') && w.length > 4) push(w.slice(0, -3) + 'y');
      if (w.endsWith('ly') && w.length > 4) push(w.slice(0, -2));
      // contraction tails (we'll -> we, you're -> you)
      const tail = w.match(/^(.+?)'(?:ll|re|ve|d)$/);
      if (tail) push(tail[1]);
    }

    addCandidates(word);
    if (word.includes('-')) {
      // e-books -> book (lemmatised last part), then the joined
      // form (e-book -> ebook) as a fallback.
      for (const part of word.split('-')) {
        push(part);
        if (IRREGULAR[part]) push(IRREGULAR[part]);
        addCandidates(part);
      }
      const joined = word.replace(/-/g, '');
      push(joined);
      addCandidates(joined);
    }
    return out;
  }

  /* ---- Online dictionary parsers (pure) ---- */
  const VI_POS = {
    'Danh từ': 'n', 'Động từ': 'v', 'Ngoại động từ': 'v',
    'Nội động từ': 'v', 'Tính từ': 'adj', 'Trạng từ': 'adv',
    'Giới từ': 'prep', 'Đại từ': 'pron', 'Liên từ': 'conj',
    'Mạo từ': 'det', 'Từ hạn định': 'det', 'Thán từ': 'interj',
    'Số từ': 'num', 'Trợ động từ': 'aux',
  };
  const EN_POS = {
    noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv',
    preposition: 'prep', pronoun: 'pron', conjunction: 'conj',
    determiner: 'det', article: 'det', interjection: 'interj',
    numeral: 'num', number: 'num', 'auxiliary verb': 'aux',
  };
  const stripMarkup = t => String(t || '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/'{2,3}/g, '').replace(/\[\d+\]/g, '')
    .replace(/\s+/g, ' ').trim();

  // Parse a vi.wiktionary plain-text extract -> {ipa, posCode, vi}
  // or null. Only the "Tiếng Anh" section, first POS block, first
  // ~3 sense lines. Inflection-only entries ("Số nhiều của
  // painter") return null so lookup falls through to the lemma.
  function parseViWiktionary(extract) {
    if (!extract || typeof extract !== 'string') return null;
    const sections = extract.split(/^==\s*([^=]+?)\s*==$/m);
    let english = null;
    for (let i = 1; i < sections.length; i += 2) {
      if (sections[i].trim() === 'Tiếng Anh') { english = sections[i + 1]; break; }
    }
    if (english == null) return null;
    const ipaMatch = english.match(/IPA[^/\n]*(\/[^/\n]+\/)/);
    const ipa = ipaMatch ? ipaMatch[1] : '';
    const blocks = english.split(/^===\s*([^=]+?)\s*===$/m);
    for (let i = 1; i < blocks.length; i += 2) {
      const posCode = VI_POS[blocks[i].trim()];
      if (!posCode) continue;
      const senses = [];
      for (const rawLine of blocks[i + 1].split('\n')) {
        const line = stripMarkup(rawLine);
        if (!line) continue;
        if (/^====/.test(line)) break;
        if (senses.length === 0 && !/[.!?…]$/.test(line)) continue; // headword line
        if (line.includes(' — ')) continue; // usage example
        if (/^(Số nhiều|Dạng|Quá khứ|Phân từ|Ngôi thứ|Thì|So sánh)/i.test(line)) {
          return null; // inflection reference, not a definition
        }
        senses.push(line.replace(/^\([^)]*\)\s*/, '').replace(/\.$/, ''));
        if (senses.length >= 3) break;
      }
      if (!senses.length) return null;
      return { ipa, posCode, vi: senses.join('; ') };
    }
    return null;
  }

  // Parse api.dictionaryapi.dev JSON -> {ipa, posCode, en, audio}
  // or null.
  function parseDictionaryApi(json) {
    if (!Array.isArray(json) || !json.length) return null;
    const entry = json[0] || {};
    const phonetics = Array.isArray(entry.phonetics) ? entry.phonetics : [];
    const ipa = entry.phonetic ||
      (phonetics.find(p => p && p.text) || {}).text || '';
    const audio = (phonetics.find(p => p && p.audio) || {}).audio || '';
    const meaning = (Array.isArray(entry.meanings) ? entry.meanings : [])[0] || {};
    const def = (Array.isArray(meaning.definitions) ? meaning.definitions : [])[0] || {};
    const en = stripMarkup(def.definition || '');
    if (!en && !ipa) return null;
    return { ipa, posCode: EN_POS[meaning.partOfSpeech] || '', en, audio };
  }

  const VI_API = 'https://vi.wiktionary.org/w/api.php?action=query' +
    '&prop=extracts&explaintext=1&format=json&origin=*&titles=';
  const EN_API = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

  // Online lookup: try up to 4 lemma candidates in order
  // (surface first), VI + EN in parallel per candidate.
  // deps: {fetch, cacheGet(lemma), cacheSet(lemma, entry),
  //        timeoutMs}. Never throws; result is
  // {found, word, lemma, ipa, pos, vi, en, audio, cached, error}
  // with error 'offline' when the network failed and nothing was
  // found, else null.
  async function lookupOnline(rawWord, deps) {
    const opts = deps || {};
    const fetchFn = opts.fetch ||
      (typeof fetch !== 'undefined' ? fetch : null);
    const word = normalise(rawWord);
    const miss = { found: false, word, lemma: null, ipa: '', pos: '',
      vi: '', en: '', audio: '', cached: false, error: null };
    if (!word || !isEnglishWord(word)) return miss;
    const candidates = lemmaCandidates(word).slice(0, 4);
    let hadError = false;
    let enOnly = null;
    for (const cand of candidates) {
      if (opts.cacheGet) {
        const hit = opts.cacheGet(cand);
        if (hit && (hit.vi || hit.en)) {
          return { ...miss, found: true, lemma: cand, ipa: hit.ipa || '',
            pos: hit.pos || '', vi: hit.vi || '', en: hit.en || '',
            audio: hit.audio || '', cached: true };
        }
      }
      if (!fetchFn) { hadError = true; break; }
      const timeoutMs = opts.timeoutMs || 6000;
      const get = async url => {
        let timer = null, signal;
        if (typeof AbortController !== 'undefined') {
          const ctl = new AbortController();
          signal = ctl.signal;
          timer = setTimeout(() => ctl.abort(), timeoutMs);
        }
        try {
          const res = await fetchFn(url, signal ? { signal } : undefined);
          if (res.status === 404) return null;
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return await res.json();
        } finally { if (timer) clearTimeout(timer); }
      };
      let vi = null, en = null;
      const [viRes, enRes] = await Promise.allSettled([
        get(VI_API + encodeURIComponent(cand)),
        get(EN_API + encodeURIComponent(cand)),
      ]);
      if (viRes.status === 'fulfilled' && viRes.value) {
        const pages = viRes.value.query && viRes.value.query.pages;
        const page = pages && Object.values(pages)[0];
        if (page && !page.missing) vi = parseViWiktionary(page.extract);
      } else if (viRes.status === 'rejected') hadError = true;
      if (enRes.status === 'fulfilled' && enRes.value) {
        en = parseDictionaryApi(enRes.value);
      } else if (enRes.status === 'rejected') hadError = true;
      if (vi && vi.vi) {
        const result = { ...miss, found: true, lemma: cand,
          ipa: (vi.ipa && !vi.ipa.startsWith('/.') ? vi.ipa : (en && en.ipa)) || vi.ipa || '',
          pos: vi.posCode || (en && en.posCode) || '',
          vi: vi.vi, en: (en && en.en) || '',
          audio: (en && en.audio) || '' };
        if (opts.cacheSet) {
          opts.cacheSet(cand, { ipa: result.ipa, pos: result.pos,
            vi: result.vi, en: result.en, audio: result.audio,
            ts: Date.now() });
        }
        return result;
      }
      if (en && en.en && !enOnly) {
        enOnly = { ...miss, found: true, lemma: cand, ipa: en.ipa,
          pos: en.posCode, vi: '', en: en.en, audio: en.audio };
      }
    }
    if (enOnly && !hadError) return enOnly;
    return { ...miss, error: hadError ? 'offline' : null };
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
  // takes the newest meaning/context/source, so re-saving a
  // phrase from a better sentence refreshes vi/sentenceVi/kind
  // instead of leaving the stale first meaning. en/ipa/pos only
  // overwrite when non-empty (a phrase re-save must not wipe a
  // dictionary entry's IPA/definition, and vice versa).
  // Returns {list, added, entry} with a NEW list; the input is
  // not mutated.
  function addEntry(list, entry) {
    const current = Array.isArray(list) ? list : [];
    const existing = current.find(e => e && e.lemma === entry.lemma);
    if (existing) {
      const updated = { ...existing };
      for (const k of ['word', 'vi', 'sentenceVi', 'kind', 'context',
        'sourceId', 'sourceTitle', 'en', 'ipa', 'pos']) {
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

  /* ---- Export for CozyInk flashcards (0.4) ----
     CozyInk's manual flashcard input (mac-notes renderer/ai.js,
     parseFlashcardTemplate) reads block cards separated by a
     blank line: 4 lines word / pronunciation / meaning /
     example, or 3 lines word / meaning / example (a 3-line
     block whose 2nd line looks like a pronunciation is read as
     word / pronunciation / meaning with no example). A block is
     only mistaken for one-line "word : meaning" cards when its
     FIRST line holds a separator (tab, colon, spaced dash) or
     every line does, so colons/dashes inside the meaning and
     example lines are safe as long as the word line is clean.
     Export therefore emits, per entry:
       lemma / IPA / Vietnamese meaning / context sentence
     dropping the IPA line when there is none (3-line card) and
     the context line when there is none (3-line pronunciation
     card, IPA slash-wrapped so CozyInk recognises it). With
     neither IPA nor context the card falls back to CozyInk's
     one-line format, "word : meaning". An entry with no
     Vietnamese meaning is skipped (counted in `skipped`, noted
     in the preview) rather than mislabelled with its English
     definition or context sentence. CozyInk caps a set at 100
     cards and blocks saving above that, so the UI disables
     export over the cap (canExportCozyInk) instead of silently
     truncating. Field limits mirror CozyInk's downstream
     truncation (word/IPA 500, meaning/example 2000 chars), so
     the previewed text is exactly what CozyInk will store. */
  const COZYINK_CARD_CAP = 100;
  const canExportCozyInk = count =>
    Number.isInteger(count) && count > 0 && count <= COZYINK_CARD_CAP;

  // One field = one line: embedded newlines/tabs (and any other
  // whitespace runs) collapse to a single space so the card
  // structure can never break; diacritics and punctuation stay.
  const cleanField = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const truncateField = (s, max) => s.length > max ? s.slice(0, max).trimEnd() : s;

  // CozyInk's isPronunciationLine: /.../ or [...] whole line, or
  // bare IPA (no spaces, contains an IPA-only character).
  const looksLikePronunciation = t =>
    /^\/[^/]+\/?$/.test(t) || /^\[[^\]]+\]$/.test(t) ||
    (!/\s/.test(t) && /[əɪʊæʌɑɔɛðθʃʒŋˈˌː]/.test(t));

  // Returns {text, sanitized} or null when the entry cannot
  // become a card. `sanitized` flags a word line that had to be
  // neutralised (colon dropped / spaced dash unspaced), for the
  // preview note.
  function cozyInkCard(entry) {
    if (!entry) return null;
    // The word line must hold NO one-line separator (tab, colon,
    // spaced dash/en/em dash) or CozyInk flips the whole block
    // to one-line mode and the card breaks. Tabs are already
    // collapsed by cleanField; colons drop, spaced dashes
    // unspace ("well - known" -> "well-known").
    const rawWord = cleanField(entry.lemma || entry.word);
    const word = truncateField(rawWord
      .replace(/:/g, ' ').replace(/\s[-–—]\s/g, '-')
      .replace(/\s+/g, ' ').trim(), 500);
    // IPA: strip separators inside, always slash-wrap so the
    // 3-line pronunciation form is recognised. Existing /.../
    // or [...] wrappers are unwrapped first, never doubled.
    let ipaInner = cleanField(entry.ipa)
      .replace(/:/g, ' ').replace(/\s[-–—]\s/g, '-')
      .replace(/\s+/g, ' ').trim();
    const wrapped = ipaInner.match(/^\/(.*)\/$/) || ipaInner.match(/^\[(.*)\]$/);
    if (wrapped) ipaInner = wrapped[1].trim();
    ipaInner = truncateField(ipaInner.replace(/\//g, ''), 498);
    const ipa = ipaInner ? '/' + ipaInner + '/' : '';
    let meaning = truncateField(cleanField(entry.vi), 2000);
    const context = truncateField(cleanField(entry.context), 2000);
    if (!word || !meaning) return null;
    const sanitized = word !== rawWord;
    if (ipa && context) {
      return { text: [word, ipa, meaning, context].join('\n'), sanitized };
    }
    if (ipa) return { text: [word, ipa, meaning].join('\n'), sanitized };
    if (context) {
      // 3-line word/meaning/example: a meaning that itself
      // looks like a pronunciation would be read as the
      // pronunciation line, so label it explicitly.
      if (looksLikePronunciation(meaning)) meaning = 'Nghĩa: ' + meaning;
      return { text: [word, meaning, context].join('\n'), sanitized };
    }
    return { text: word + ' : ' + meaning, sanitized };
  }
  const cozyInkCardText = entry => {
    const card = cozyInkCard(entry);
    return card ? card.text : null;
  };

  // Whole export text: cards separated by exactly one blank
  // line, no leading/trailing blank lines. Empty input (or
  // nothing exportable) -> empty text, count 0.
  function cozyInkExportText(entries) {
    const list = Array.isArray(entries) ? entries : [];
    const cards = [];
    let skipped = 0, sanitized = 0;
    for (const entry of list) {
      const card = cozyInkCard(entry);
      if (card) { cards.push(card.text); if (card.sanitized) sanitized++; }
      else skipped++;
    }
    return { text: cards.join('\n\n'), count: cards.length, skipped, sanitized };
  }

  // Source items present in the notebook, for "export by source
  // item": [{key, sourceId, title:{vi,en}|null, count}] in
  // first-seen (newest-first) order. Entries saved without a
  // source group under key 'none' with title null.
  function exportSources(entries) {
    const list = Array.isArray(entries) ? entries : [];
    const groups = [];
    const byKey = new Map();
    for (const e of list) {
      if (!e) continue;
      const hasId = e.sourceId != null && Number.isInteger(Number(e.sourceId));
      const key = hasId ? 'id:' + Number(e.sourceId) : 'none';
      let group = byKey.get(key);
      if (!group) {
        group = { key, sourceId: hasId ? Number(e.sourceId) : null,
          title: e.sourceTitle || null, count: 0 };
        byKey.set(key, group); groups.push(group);
      }
      if (!group.title && e.sourceTitle) group.title = e.sourceTitle;
      group.count++;
    }
    return groups;
  }

  const entriesForSource = (entries, key) =>
    (Array.isArray(entries) ? entries : []).filter(e => e &&
      ((e.sourceId != null && Number.isInteger(Number(e.sourceId))
        ? 'id:' + Number(e.sourceId) : 'none') === key));

  function exportFileName(date) {
    const d = date instanceof Date && !isNaN(date) ? date : new Date();
    const ymd = d.getFullYear() +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0');
    return 'daily-knowledge-vocab-cozyink-' + ymd + '.txt';
  }

  return {
    normalise, isEnglishWord, lemmaCandidates, lookupOnline,
    parseViWiktionary, parseDictionaryApi, posLabel,
    hasEntry, addEntry, removeEntry, searchEntries,
    COZYINK_CARD_CAP, canExportCozyInk, cozyInkCardText, cozyInkExportText,
    exportSources, entriesForSource, exportFileName,
  };
});
