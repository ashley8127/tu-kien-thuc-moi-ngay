const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { DICT_EN_VI } = require('../src/dict.js');
const { KNOWLEDGE } = require('../src/data.js');
const { DEEP } = require('../src/deep.js');

const POS_CODES = ['n', 'v', 'adj', 'adv', 'prep', 'pron', 'conj', 'det', 'aux', 'interj', 'num', ''];

// Lemma candidates for a surface form: the same simple rules the build
// tool (tools/build-dict.py) uses to guarantee content-word coverage.
// The frontend lookup is expected to try these in order.
const IRREG = { was:'be', were:'be', is:'be', are:'be', am:'be', been:'be', being:'be', has:'have', had:'have', does:'do', did:'do', done:'do', went:'go', gone:'go', children:'child', men:'man', women:'woman', people:'person', feet:'foot', teeth:'tooth', geese:'goose', mice:'mouse', better:'good', best:'good', worse:'bad', worst:'bad', more:'many', most:'many', less:'little', least:'little', brought:'bring', thought:'think', taught:'teach', caught:'catch', bought:'buy', found:'find', left:'leave', felt:'feel', kept:'keep', held:'hold', stood:'stand', understood:'understand', became:'become', began:'begin', broke:'break', broken:'break', chose:'choose', chosen:'choose', drove:'drive', fell:'fall', gave:'give', given:'give', grew:'grow', grown:'grow', knew:'know', known:'know', led:'lead', lost:'lose', made:'make', meant:'mean', met:'meet', paid:'pay', ran:'run', said:'say', saw:'see', seen:'see', sold:'sell', sent:'send', sat:'sit', spoke:'speak', spoken:'speak', spent:'spend', took:'take', taken:'take', told:'tell', won:'win', wrote:'write', written:'write', built:'build', drew:'draw', drawn:'draw', died:'die', lives:'life', wives:'wife', wolves:'wolf', leaves:'leaf', these:'this', those:'that', them:'they', him:'he', her:'she', us:'we', me:'i', my:'i', your:'you', his:'he', their:'they', our:'we', its:'it', whose:'who', whom:'who', themselves:'they', himself:'he', herself:'she', itself:'it', yourself:'you', myself:'i', ourselves:'we', yours:'you', yourselves:'you', cannot:'can', "can't":'can', "won't":'will', "don't":'do', "doesn't":'do', "didn't":'do', "isn't":'be', "aren't":'be', "wasn't":'be', "weren't":'be', "haven't":'have', "hasn't":'have', "hadn't":'have', "couldn't":'could', "wouldn't":'would', "shouldn't":'should', "it's":'it', "that's":'that', "there's":'there', "what's":'what', got:'get', gotten:'get', came:'come', ate:'eat', eaten:'eat', drank:'drink', sang:'sing', sank:'sink', slept:'sleep', woke:'wake', wore:'wear', tore:'tear', bore:'bear', born:'bear', shook:'shake', stole:'steal', swam:'swim', threw:'throw', thrown:'throw', forgot:'forget', forgotten:'forget', hid:'hide', hidden:'hide', bit:'bite', blew:'blow', flew:'fly', flown:'fly', froze:'freeze', hung:'hang', lay:'lie', laid:'lay', lit:'light', rode:'ride', rang:'ring', rose:'rise', risen:'rise', shone:'shine', shot:'shoot', sought:'seek', stuck:'stick', struck:'strike', swore:'swear', swept:'sweep', wept:'weep', bound:'bind', dug:'dig', fed:'feed', fought:'fight', lent:'lend', data:'data', media:'medium', series:'series', species:'species', news:'news', this:'this', redrawn:'redraw', redrew:'redraw', blown:'blow', beaten:'beat', spun:'spin', mistaken:'mistake', arose:'arise', nuclei:'nucleus', fishermen:'fisherman', grandchildren:'grandchild', schoolchildren:'schoolchild', craftspeople:'craftsperson', counterattacked:'counterattack', reconnected:'reconnect', repurposed:'repurpose', denoising:'denoise' };

function lemmaCands(w) {
  const out = [];
  const add = x => { if (x && !out.includes(x)) out.push(x); };
  const bases = [w, ...(w.endsWith("'s") ? [w.slice(0, -2)] : [])];
  for (const b of bases) {
    add(b);
    if (IRREG[b]) add(IRREG[b]);
    if (b.includes('-')) b.split('-').forEach(add);
    if (b.endsWith('ies') && b.length > 4) add(b.slice(0, -3) + 'y');
    if (b.endsWith('ied')) add(b.slice(0, -3) + 'y');
    if (b.endsWith('ying')) add(b.slice(0, -4) + 'ie');
    if (/(s|x|z|ch|sh)es$/.test(b)) add(b.slice(0, -2));
    if (/(.)\1es$/.test(b)) add(b.slice(0, -3));
    if (b.endsWith('ves')) { add(b.slice(0, -3) + 'f'); add(b.slice(0, -3) + 'fe'); }
    if (b.endsWith('es')) { add(b.slice(0, -1)); add(b.slice(0, -2)); }
    if (b.endsWith('s') && !b.endsWith('ss')) add(b.slice(0, -1));
    for (const suf of ['ing', 'ed', 'er', 'est']) {
      if (b.endsWith(suf) && b.length >= suf.length + 2) {
        const stem = b.slice(0, -suf.length);
        add(stem); add(stem + 'e');
        if (stem.length >= 2 && stem.at(-1) === stem.at(-2) && !'aeious'.includes(stem.at(-1))) {
          add(stem.slice(0, -1));
        }
        if (stem.endsWith('i')) add(stem.slice(0, -1) + 'y');
      }
    }
    if (b.endsWith('ier')) add(b.slice(0, -3) + 'y');
    if (b.endsWith('iest')) add(b.slice(0, -4) + 'y');
  }
  return out;
}

function contentVocab() {
  const texts = [];
  for (const k of KNOWLEDGE) texts.push(k.stat.en, k.title.en, k.body.en, k.extra.en);
  for (const id in DEEP) {
    const d = DEEP[id];
    texts.push(d.en.remember);
    for (const s of d.en.sections) texts.push(s[0], s[1]);
    for (const q of d.quiz) texts.push(q.en.q, ...q.en.options, q.en.explain);
  }
  const freq = new Map();
  for (const t of texts) {
    // \p{L} keeps accented Vietnamese names (Nguyễn, Bạch Đằng) as single
    // tokens so they are excluded below instead of fragmenting into ng/n/...
    for (const m of String(t).matchAll(/[\p{L}]+(?:['’-][\p{L}]+)*/gu)) {
      const w = m[0].toLowerCase().replace(/’/g, "'");
      if (/^[a-z]+(?:['-][a-z]+)*$/.test(w)) freq.set(w, (freq.get(w) || 0) + 1);
    }
  }
  return freq;
}

test('dict.js loads via require and as a browser global, with >20000 entries under the 8 MB hard cap', () => {
  assert.ok(DICT_EN_VI && typeof DICT_EN_VI === 'object');
  const count = Object.keys(DICT_EN_VI).length;
  assert.ok(count > 20000, `expected >20000 entries, got ${count}`);
  const bytes = fs.statSync(path.join(__dirname, '..', 'src', 'dict.js')).size;
  assert.ok(bytes < 8 * 1024 * 1024, `dict.js is ${bytes} bytes, over the 8 MB hard cap`);
  // Renderer loads it with a plain <script> tag: no module system there.
  const sandbox = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'dict.js'), 'utf8'), sandbox);
  assert.ok(sandbox.DICT_EN_VI, 'script load did not define global DICT_EN_VI');
  assert.strictEqual(Object.keys(sandbox.DICT_EN_VI).length, count);
});

test('every entry matches the [ipa, posCode, viMeaning, enDefinition] contract', () => {
  for (const [word, entry] of Object.entries(DICT_EN_VI)) {
    assert.match(word, /^[a-z]+(?:['-][a-z]+)*$/, `bad key ${word}`);
    assert.ok(Array.isArray(entry) && entry.length === 4, `${word}: entry is not a 4-array`);
    const [ipa, pos, vi, en] = entry;
    assert.ok(typeof ipa === 'string' && (ipa === '' || /^\/.*\/$/.test(ipa)),
      `${word}: bad ipa ${JSON.stringify(ipa)}`);
    assert.ok(POS_CODES.includes(pos), `${word}: bad posCode ${JSON.stringify(pos)}`);
    assert.ok(typeof vi === 'string' && vi.trim().length > 0, `${word}: empty viMeaning`);
    assert.ok(vi.length <= 120, `${word}: viMeaning ${vi.length} chars > 120`);
    assert.ok(typeof en === 'string' && en.length <= 140, `${word}: enDefinition too long`);
    assert.ok(!/\{\{|\[\[|https?:\/\//.test(vi), `${word}: wiki markup left in viMeaning`);
  }
});

test('spot entries are present and sane', () => {
  const spot = {
    ultramarine: /xanh/,
    pigment: /màu|sắc tố/,
    precious: /quý/,
    painter: /hoạ sĩ|họa sĩ|thợ sơn/,
    reserve: /dự trữ|để dành|đặt trước|bảo tồn/,
    knowledge: /kiến thức|tri thức|hiểu biết/,
    the: /mạo từ/,
    hello: /chào/,
    dictionary: /từ điển/,
    vietnam: /Việt Nam/,
  };
  for (const [word, viPattern] of Object.entries(spot)) {
    const entry = DICT_EN_VI[word];
    assert.ok(entry, `missing spot entry ${word}`);
    assert.match(entry[0], /^\/.*\/$/, `${word}: missing IPA`);
    assert.ok(entry[1], `${word}: missing posCode`);
    assert.match(entry[2], viPattern, `${word}: viMeaning ${JSON.stringify(entry[2])}`);
    assert.ok(entry[3].length > 0, `${word}: missing enDefinition`);
  }
});

test('IPA, POS and English-definition fill rates stay high', () => {
  const entries = Object.values(DICT_EN_VI);
  const rate = i => entries.filter(e => e[i]).length / entries.length;
  assert.ok(rate(0) >= 0.95, `IPA fill ${(rate(0) * 100).toFixed(1)}% < 95%`);
  assert.ok(rate(1) >= 0.99, `POS fill ${(rate(1) * 100).toFixed(1)}% < 99%`);
  assert.ok(rate(3) >= 0.90, `EN-def fill ${(rate(3) * 100).toFixed(1)}% < 90%`);
});

test('coverage of the app English content vocabulary (direct or via lemma rules)', () => {
  const vocab = contentVocab();
  let coveredUnique = 0, coveredTokens = 0, totalTokens = 0;
  const missing = [];
  for (const [word, count] of vocab) {
    totalTokens += count;
    if (lemmaCands(word).some(c => DICT_EN_VI[c])) {
      coveredUnique++;
      coveredTokens += count;
    } else {
      missing.push([word, count]);
    }
  }
  const uniquePct = coveredUnique / vocab.size * 100;
  const tokenPct = coveredTokens / totalTokens * 100;
  // Achieved at build time: 99.61% unique, 99.84% of occurrences. The
  // remaining misses are Vietnamese syllables/names inside English text
  // (dao, du, bai, linh, minh, ...) and a few foreign fragments.
  assert.ok(uniquePct >= 99.5,
    `unique coverage ${uniquePct.toFixed(2)}% (${coveredUnique}/${vocab.size}), missing: ${missing.slice(0, 20).map(m => m.join(':')).join(' ')}`);
  assert.ok(tokenPct >= 99.8,
    `occurrence coverage ${tokenPct.toFixed(3)}% (${coveredTokens}/${totalTokens})`);
});
