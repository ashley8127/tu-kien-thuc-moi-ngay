#!/usr/bin/env python3
"""Build src/dict.js — offline EN->VI dictionary for Daily Knowledge 0.3.

Sources (all downloaded to a cache dir, default /tmp/dk-dict-cache):
  1. Vietnamese Wiktionary dump (vi.wiktionary.org), English entries with
     Vietnamese definitions, IPA and part of speech.
     https://dumps.wikimedia.org/viwiktionary/latest/viwiktionary-latest-pages-articles.xml.bz2
     Licence: CC BY-SA 4.0 (dual-licensed GFDL) — Wiktionary contributors.
     NOTE: FreeDict has no eng-vie dictionary (checked freedict-database.xml)
     and kaikki.org was unreachable from the build machine, so the
     Vietnamese Wiktionary dump is the primary EN->VI source.
  2. Princeton WordNet 3.0 (via the NLTK data mirror) — English glosses
     and part-of-speech sense counts.
     https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip
     Licence: WordNet 3.0 Copyright 2006 by Princeton University; permissive
     use/copy/modify/distribute with the copyright notice retained.
  3. CMU Pronouncing Dictionary — IPA fill-in where Wiktionary has none
     (ARPAbet converted to IPA here).
     https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict
     Licence: BSD-style, Copyright (C) 1993-2015 Carnegie Mellon University.
  4. FrequencyWords en_full (OpenSubtitles 2018 via OPUS) — only used to
     rank/select which lemmas fit the size budget.
     https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_full.txt
     Licence: CC BY-SA 4.0 for content (MIT for code).
  5. tools/dict-supplements.tsv — hand-written entries/overrides for
     function words, spot words and content-vocabulary gaps.

Output contract (frontend builds against this):
  global DICT_EN_VI = { "lemma": [ipa, posCode, viMeaning, enDefinition] }
The generated data file src/dict.js is licensed CC BY-SA 4.0 (share-alike
applies to the dictionary data, not to the app code). Attribution is in the
file header and in README.md.

Usage: python3 tools/build-dict.py [--cache DIR] [--max-bytes N]
Requires the app content files src/data.js + src/deep.js (read via node)
so every content word's lemma is guaranteed a slot in the dictionary.
"""
import argparse, bz2, json, os, re, subprocess, sys, urllib.request, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = {
    'viwiktionary.xml.bz2': 'https://dumps.wikimedia.org/viwiktionary/latest/viwiktionary-latest-pages-articles.xml.bz2',
    'wordnet.zip': 'https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip',
    'cmudict.dict': 'https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict',
    'en_full.txt': 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/en/en_full.txt',
}

# ---------------------------------------------------------------- lemma rules
IRREG = {'was':'be','were':'be','is':'be','are':'be','am':'be','been':'be','being':'be','has':'have','had':'have','does':'do','did':'do','done':'do','went':'go','gone':'go','children':'child','men':'man','women':'woman','people':'person','feet':'foot','teeth':'tooth','geese':'goose','mice':'mouse','better':'good','best':'good','worse':'bad','worst':'bad','more':'many','most':'many','less':'little','least':'little','brought':'bring','thought':'think','taught':'teach','caught':'catch','bought':'buy','found':'find','left':'leave','felt':'feel','kept':'keep','held':'hold','stood':'stand','understood':'understand','became':'become','began':'begin','broke':'break','broken':'break','chose':'choose','chosen':'choose','drove':'drive','fell':'fall','gave':'give','given':'give','grew':'grow','grown':'grow','knew':'know','known':'know','led':'lead','lost':'lose','made':'make','meant':'mean','met':'meet','paid':'pay','ran':'run','said':'say','saw':'see','seen':'see','sold':'sell','sent':'send','sat':'sit','spoke':'speak','spoken':'speak','spent':'spend','took':'take','taken':'take','told':'tell','won':'win','wrote':'write','written':'write','built':'build','drew':'draw','drawn':'draw','died':'die','lives':'life','wives':'wife','wolves':'wolf','leaves':'leaf','these':'this','those':'that','them':'they','him':'he','her':'she','us':'we','me':'i','my':'i','your':'you','his':'he','their':'they','our':'we','its':'it','whose':'who','whom':'who','themselves':'they','himself':'he','herself':'she','itself':'it','yourself':'you','myself':'i','ourselves':'we','yourselves':'you','cannot':'can',"can't":'can',"won't":'will',"don't":'do',"doesn't":'do',"didn't":'do',"isn't":'be',"aren't":'be',"wasn't":'be',"weren't":'be',"haven't":'have',"hasn't":'have',"hadn't":'have',"couldn't":'could',"wouldn't":'would',"shouldn't":'should',"it's":'it',"that's":'that',"there's":'there',"what's":'what','got':'get','gotten':'get','came':'come','ate':'eat','eaten':'eat','drank':'drink','sang':'sing','sank':'sink','slept':'sleep','woke':'wake','wore':'wear','tore':'tear','bore':'bear','born':'bear','shook':'shake','stole':'steal','swam':'swim','threw':'throw','thrown':'throw','forgot':'forget','forgotten':'forget','hid':'hide','hidden':'hide','bit':'bite','blew':'blow','flew':'fly','flown':'fly','froze':'freeze','hung':'hang','lay':'lie','laid':'lay','lit':'light','rode':'ride','rang':'ring','rose':'rise','risen':'rise','shone':'shine','shot':'shoot','sought':'seek','stuck':'stick','struck':'strike','swore':'swear','swept':'sweep','wept':'weep','bound':'bind','dug':'dig','fed':'feed','fought':'fight','lent':'lend','data':'data','media':'medium','series':'series','species':'species','news':'news','this':'this','redrawn':'redraw','redrew':'redraw','blown':'blow','beaten':'beat','spun':'spin','mistaken':'mistake','arose':'arise','nuclei':'nucleus','fishermen':'fisherman','grandchildren':'grandchild','schoolchildren':'schoolchild','craftspeople':'craftsperson','counterattacked':'counterattack','reconnected':'reconnect','repurposed':'repurpose','denoising':'denoise'}

def lemma_cands(w):
    out = []
    def add(x):
        if x and x not in out:
            out.append(x)
    bases = [w] + ([w[:-2]] if w.endswith("'s") else [])
    for b in bases:
        add(b)
        if b in IRREG:
            add(IRREG[b])
        if '-' in b:
            for p in b.split('-'):
                add(p)
        if b.endswith('ies') and len(b) > 4:
            add(b[:-3] + 'y')
        if b.endswith('ied'):
            add(b[:-3] + 'y')
        if b.endswith('ying'):
            add(b[:-4] + 'ie')
        if re.search(r'(s|x|z|ch|sh)es$', b):
            add(b[:-2])
        if re.search(r'(.)\1es$', b):
            add(b[:-3])
        if b.endswith('ves'):
            add(b[:-3] + 'f'); add(b[:-3] + 'fe')
        if b.endswith('es'):
            add(b[:-1]); add(b[:-2])
        if b.endswith('s') and not b.endswith('ss'):
            add(b[:-1])
        for suf in ('ing', 'ed', 'er', 'est'):
            if b.endswith(suf) and len(b) >= len(suf) + 2:
                stem = b[:-len(suf)]
                add(stem); add(stem + 'e')
                if len(stem) >= 2 and stem[-1] == stem[-2] and stem[-1] not in 'aeious':
                    add(stem[:-1])
                if stem.endswith('i'):
                    add(stem[:-1] + 'y')
        if b.endswith('ier'):
            add(b[:-3] + 'y')
        if b.endswith('iest'):
            add(b[:-4] + 'y')
    return out

# ------------------------------------------------------- Vietnamese Wiktionary
POSMAP = {'noun':'n','pr-noun':'n','proper-noun':'n','proper noun':'n','name':'n','place':'n','adj':'adj','adjc':'adj','adjective':'adj','adv':'adv','adverb':'adv','verb':'v','tr-verb':'v','intr-verb':'v','v':'v','prep':'prep','preposition':'prep','postp':'prep','pronoun':'pron','per-pronoun':'pron','rel-pronoun':'pron','dem-pronoun':'pron','int-pronoun':'pron','indef-pronoun':'pron','poss-pronoun':'pron','refl-pronoun':'pron','poss-adj':'det','pr-adj':'adj','interrog':'pron','conj':'conj','conjunction':'conj','interj':'interj','interjection':'interj','article':'det','det':'det','determiner':'det','num':'num','numeral':'num','ordinal':'num','cardinal':'num','aux':'aux','aux-verb':'aux','modal':'aux','copula':'v','particle':'adv','n':'n','a':'adj','ptcp':'v','participle':'v','phrase':'','proverb':'','idiom':'','letter':'','symbol':'','prefix':'','suffix':'','infix':'','root':'','dfn':'','abr':'','abbrev':'','initialism':'','acronym':''}
SUB = set(POSMAP) | {'pron','etym','etymology','syn','synonym','ant','antonym','ref','reference','references','drv','derived','hypo','hyponym','alt','alternative form','alternative forms','alternative script','alternative scripts','expr','forms','trans','translation','ana','anagram','related','rel','homo','paro','usage','desc','desction','see','see also','further','decl','declension','conjug','conjugation','infl','han','rom','mut','info','dictionary','translit','dial','hanviet','hanviet-t','nôm','glyph origin','compound','hyper','meronym','rhymes','reading','kanji','hanja','cuneiform sign','han character','romanization','der','alter','part','head','comp','super','gerund','past','plural','quote','example','note','eng-2','vie-n','vi-m','Hani','Hans','Latn','coordinate terms','com','coord','alternative reconstructions'}
BLOCK = {'syn','synonym','ant','antonym','drv','derived','hypo','hyponym','alt','alternative form','alternative forms','expr','forms','trans','translation','ana','anagram','related','rel','homo','paro','desc','desction','see','see also','further','decl','declension','conjug','conjugation','infl','ref','reference','references','compound','hyper','meronym','idiom','proverb','han','rom','mut','glyph origin','reading','kanji','hanja','coordinate terms','com','coord','der','alter'}
NS = '{http://www.mediawiki.org/xml/export-0.11/}'

def clean_wikitext(s):
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'<ref[^>]*>.*?</ref>', '', s, flags=re.S)
    s = re.sub(r'<ref[^>]*/>', '', s)
    s = re.sub(r'&ndash;|&mdash;', '–', s)
    s = s.replace('&nbsp;', ' ').replace('&amp;', '&')
    s = re.sub(r'<[^>]+>', '', s)
    def tmpl(m):
        parts = m.group(1).split('|')
        name = parts[0].strip().lower()
        if name in ('l', 'm', 'mention', 'link', 'w') and len(parts) > 2:
            return parts[-1] if '=' not in parts[-1] else parts[2]
        return ''
    prev = None
    while prev != s:
        prev = s
        s = re.sub(r'\{\{([^{}]*)\}\}', tmpl, s)
    s = re.sub(r'\[\[[^\]|]*\|([^\]]+)\]\]', r'\1', s)
    s = re.sub(r'\[\[([^\]|#]+)(?:#[^\]]*)?\]\]', r'\1', s)
    s = re.sub(r'\[\[#[^\]]*\]\]', '', s)
    s = s.replace("'''", '').replace("''", '')
    s = re.sub(r'\s+', ' ', s).strip(' .;:,-–')
    s = re.sub(r'^\((?:thường|thông tục|nghĩa bóng)\)\s*', '', s)
    return s

def parse_viwiktionary(path):
    entries, aliases = {}, {}
    with bz2.open(path, 'rb') as f:
        for _ev, el in ET.iterparse(f, events=('end',)):
            if el.tag != NS + 'page':
                continue
            title = el.findtext(NS + 'title') or ''
            nsid = el.findtext(NS + 'ns')
            rev = el.find(NS + 'revision')
            text = (rev.findtext(NS + 'text') or '') if rev is not None else ''
            el.clear()
            if nsid != '0' or not re.fullmatch(r"[A-Za-z][a-z'\-]*", title):
                continue
            title = title.lower()
            m = re.search(r'\{\{-eng(?:-2)?-\}\}|==\s*\{\{langname\|en\}\}\s*==', text)
            if not m:
                continue
            rest = text[m.end():]
            end = len(rest)
            for mm in re.finditer(r'\{\{-([^{}|]+)-\}\}|==\s*\{\{langname\|([a-z\-]+)\}\}\s*==', rest):
                if mm.group(2) or mm.group(1).strip() not in SUB:
                    end = mm.start()
                    break
            sec = rest[:end]
            im = re.search(r'\{\{(?:IPA-old|IPA4|IPA)\|(?:en\|)?(/[^|}/]+/)', sec)
            ipa = im.group(1) if im else ''
            senses, pos, cur, blocked = [], '', None, False
            for line in sec.split('\n'):
                ls = line.strip()
                pm = (re.match(r'=+\s*\{\{(?:section|ĐM)\|([^{}|]+)\}\}(?:\s*\d+)?\s*=+', ls)
                      or re.match(r'\{\{-([^{}|]+)-\}\}$', ls))
                if pm:
                    name = pm.group(1).strip()
                    if name == 'eng-2':
                        cur, blocked = None, False
                        continue
                    cur, blocked = POSMAP.get(name), name in BLOCK
                    continue
                if blocked:
                    continue
                raw = None
                if re.match(r'^#[^:#*]', line):
                    raw = line[1:].strip()
                elif ls.startswith(':') and cur is not None and not ls.startswith('::'):
                    raw = re.sub(r"^'''[^']*'''\s*(?:&ndash;|&mdash;|[–—-])\s*", '', ls[1:].strip())
                    if ': ' in raw and len(clean_wikitext(raw.split(': ', 1)[0])) <= 40:
                        raw = raw.split(': ', 1)[0]
                if raw is None:
                    continue
                c = clean_wikitext(raw)
                if len(c) >= 2 and not re.search(r'https?://|\{\{|\[\[', c):
                    senses.append((cur or '', c))
                    if not pos and cur:
                        pos = cur
            seen, ded = set(), []
            for p, c in senses:
                if c.lower() not in seen:
                    seen.add(c.lower())
                    ded.append((p, c))
            if ded:
                entries[title] = {'ipa': ipa, 'pos': pos, 'senses': ded}
            else:
                am = re.search(r'\{\{see-entry\|([a-z\-]+)', sec)
                if am:
                    aliases[title] = am.group(1)
    for a, t in aliases.items():  # spelling variants: organise -> organize
        if a not in entries and t in entries:
            entries[a] = dict(entries[t])
    return entries

# ------------------------------------------------------------------- WordNet
WN_POS = {'noun': 'n', 'verb': 'v', 'adj': 'adj', 'adv': 'adv'}

def load_wordnet(path):
    z = zipfile.ZipFile(path)
    glosses, index = {}, {}
    for pos in WN_POS:
        for line in z.read(f'wordnet/data.{pos}').decode('utf-8', 'replace').splitlines():
            m = re.match(r'(\d{8}) \d\d [nvasr] ', line)
            if m and ' | ' in line:
                glosses[(pos, int(m.group(1)))] = line.split(' | ', 1)[1].split('; "')[0].strip()
        for line in z.read(f'wordnet/index.{pos}').decode('utf-8', 'replace').splitlines():
            if line.startswith(' '):
                continue
            parts = line.split()
            if '_' in parts[0]:
                continue
            try:
                syn, pcnt = int(parts[2]), int(parts[3])
                offsets = [int(x) for x in parts[6 + pcnt:6 + pcnt + syn]]
            except Exception:
                continue
            index.setdefault(parts[0], {})[pos] = offsets
    return index, glosses

# ------------------------------------------------------------------ CMU dict
ARP = {'AA':'ɑ','AE':'æ','AH':'ʌ','AO':'ɔ','AW':'aʊ','AY':'aɪ','B':'b','CH':'tʃ','D':'d','DH':'ð','EH':'ɛ','ER':'ɜr','EY':'eɪ','F':'f','G':'ɡ','HH':'h','IH':'ɪ','IY':'i','JH':'dʒ','K':'k','L':'l','M':'m','N':'n','NG':'ŋ','OW':'oʊ','OY':'ɔɪ','P':'p','R':'r','S':'s','SH':'ʃ','T':'t','TH':'θ','UH':'ʊ','UW':'u','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
VOWELS = {'AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'}

def load_cmu(path):
    out = {}
    for line in Path(path).read_text(encoding='utf-8', errors='replace').splitlines():
        parts = line.split()
        if len(parts) < 2 or not re.fullmatch(r"[A-Za-z][A-Za-z'\-]*(?:\(\d+\))?", parts[0]):
            continue
        word = re.sub(r'\(\d+\)$', '', parts[0].lower())
        if word in out:
            continue
        phones = parts[1:]
        res = []
        for i, ph in enumerate(phones):
            stress = ph[-1] if ph[-1].isdigit() else ''
            base = ph.rstrip('012')
            if base in VOWELS and stress in '12':
                # stress mark before the onset of the stressed syllable:
                # take the consonant cluster since the previous vowel and
                # keep only a valid English onset (stop+liquid/glide, s+stop)
                cluster = []
                k = i - 1
                while k >= 0 and phones[k].rstrip('012') not in VOWELS:
                    cluster.append(phones[k].rstrip('012'))
                    k -= 1
                cluster.reverse()
                if len(cluster) >= 3 and cluster[-3:] in (
                        ['S','T','R'], ['S','P','R'], ['S','K','R'], ['S','P','L']):
                    onset = 3
                elif len(cluster) >= 2 and (
                        (cluster[-2] in ('P','B','T','D','K','G','F','V','TH','DH','SH','ZH','CH','JH','S')
                         and cluster[-1] in ('L','R','W','Y'))
                        or (cluster[-2] == 'S' and cluster[-1] in ('P','T','K','M','N'))):
                    onset = 2
                elif cluster:
                    onset = 1
                else:
                    onset = 0
                res.insert(len(res) - onset, 'ˈ' if stress == '1' else 'ˌ')
            if base == 'AH' and stress == '0':
                res.append('ə')
            elif base == 'ER' and stress == '0':
                res.append('ər')
            else:
                res.append(ARP.get(base, ''))
        ipa = ''.join(res)
        if ipa.count('ˈ') > 1:
            head, _, tail = ipa.rpartition('ˈ')
            ipa = head.replace('ˈ', 'ˌ') + 'ˈ' + tail
        out[word] = '/' + ipa + '/'
    return out

# ------------------------------------------------------------- entry shaping
def primary_pos(word, entry, wn):
    if word in wn:
        counts = {WN_POS[p]: len(o) for p, o in wn[word].items()}
        best = max(counts, key=lambda p: counts[p])
        if best in {p for p, _ in entry['senses']} or not entry['pos']:
            return best
    return entry['pos']

def vi_meaning(word, entry, wn):
    pp = primary_pos(word, entry, wn)
    groups = {}
    for p, c in entry['senses']:
        if len(entry['senses']) > 1 and re.match(
                r'^(Từ tiếng|Dạng |Số nhiều của|Quá khứ của|Phân từ|Ngôi thứ|Thì )', c):
            continue
        groups.setdefault(p or pp, []).append(c)
    order = [pp] + [p for p in groups if p != pp]
    # 1st sense of primary POS, 1st of each other POS, then more primary senses
    seq = []
    if groups.get(pp):
        seq.append(groups[pp][0])
    for p in order[1:]:
        if groups.get(p):
            seq.append(groups[p][0])
    if groups.get(pp):
        seq += groups[pp][1:]
    for p in order[1:]:
        if groups.get(p):
            seq += groups[p][1:]
    picked = []
    for c in seq:
        if len(picked) >= 4:
            break
        if any(c.lower() in x.lower() or x.lower() in c.lower() for x in picked):
            continue
        if picked and len('; '.join(picked + [c])) > 105:
            continue
        picked.append(c)
    def lower_first(c):
        words = c.split()
        if c and c[0].isupper() and not (
                len(words) > 1 and len(words[0]) <= 3 and words[1][:1].isupper()):
            return c[0].lower() + c[1:]
        return c
    s = '; '.join(lower_first(c) for c in picked)
    if len(s) > 120:
        s = s[:117].rsplit(',', 1)[0].rstrip(' ;')
    return pp, s

def en_def(word, pp, wn, glosses):
    if word not in wn:
        return ''
    inv = {v: k for k, v in WN_POS.items()}
    for p in [inv.get(pp)] + list(wn[word]):
        if p and p in wn[word]:
            g = re.sub(r'\s+', ' ', glosses.get((p, wn[word][p][0]), '')).strip()
            if len(g) > 140:
                g = g[:137].rsplit(' ', 1)[0] + '…'
            return g
    return ''

def content_vocab():
    js = """
const {KNOWLEDGE}=require(process.argv[1]+'/src/data.js');
const {DEEP}=require(process.argv[1]+'/src/deep.js');
const texts=[];
for(const k of KNOWLEDGE)texts.push(k.stat.en,k.title.en,k.body.en,k.extra.en);
for(const id in DEEP){const d=DEEP[id];texts.push(d.en.remember);
  for(const s of d.en.sections)texts.push(s[0],s[1]);
  for(const q of d.quiz)texts.push(q.en.q,...q.en.options,q.en.explain);}
console.log(JSON.stringify(texts));"""
    texts = json.loads(subprocess.check_output(['node', '-e', js, str(ROOT)]))
    freq = {}
    for t in texts:
        for m in re.finditer(r"[^\W\d_]+(?:['’-][^\W\d_]+)*", t, flags=re.UNICODE):
            w = m.group(0).lower().replace('’', "'")
            if re.fullmatch(r"[a-z]+(?:['-][a-z]+)*", w):
                freq[w] = freq.get(w, 0) + 1
    return freq

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', default='/tmp/dk-dict-cache')
    ap.add_argument('--max-bytes', type=int, default=4_050_000)
    args = ap.parse_args()
    cache = Path(args.cache)
    cache.mkdir(parents=True, exist_ok=True)
    for name, url in SOURCES.items():
        if not (cache / name).exists():
            print('downloading', url, file=sys.stderr)
            urllib.request.urlretrieve(url, cache / name)

    entries = parse_viwiktionary(cache / 'viwiktionary.xml.bz2')
    wn, glosses = load_wordnet(cache / 'wordnet.zip')
    cmu = load_cmu(cache / 'cmudict.dict')
    vocab = content_vocab()
    print(f'vi.wiktionary entries={len(entries)} wordnet={len(wn)} cmu={len(cmu)} '
          f'content unique={len(vocab)}', file=sys.stderr)

    for w, e in list(entries.items()):
        if e['senses']:
            m = re.match(r'^\(?như\)?\s+([a-z\-]+)$', e['senses'][0][1], re.I)
            if m and m.group(1).lower() in entries and m.group(1).lower() != w:
                entries[w] = dict(entries[m.group(1).lower()])
    # shape every candidate entry once
    shaped = {}
    for w, e in entries.items():
        pp, vi = vi_meaning(w, e, wn)
        if not vi:
            continue
        shaped[w] = [e['ipa'] or cmu.get(w, ''), pp, vi, en_def(w, pp, wn, glosses)]

    # hand-written supplements / overrides (TSV: word, ipa, pos, vi, en)
    supplements = {}
    tsv = ROOT / 'tools' / 'dict-supplements.tsv'
    for line in tsv.read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        cols = (line.split('\t') + [''] * 5)[:5]
        w, ipa, pos, vi, en = [c.strip() for c in cols]
        supplements[w] = [ipa or cmu.get(w, ''), pos, vi,
                          en or en_def(w, pos, wn, glosses)]
    shaped.update(supplements)
    print(f'supplements={len(supplements)}', file=sys.stderr)

    # selection: supplements + content lemmas first, then frequency order
    selected = {}
    def take(w):
        if w in shaped and w not in selected:
            selected[w] = shaped[w]
    for w in supplements:
        take(w)
    for w in vocab:
        cands = [c for c in lemma_cands(w) if c in shaped]
        if cands:
            # prefer the lemma over an inflected surface form (strikes->strike)
            cands.sort(key=lambda c: (c.endswith(('s', 'ed', 'ing'))
                                      and c not in supplements,
                                      lemma_cands(w).index(c)))
            take(cands[0])
    def line_bytes(w):
        return len(json.dumps({w: selected[w]}, ensure_ascii=False).encode()) + 1
    size = sum(line_bytes(w) for w in selected)
    for line in (cache / 'en_full.txt').read_text(encoding='utf-8', errors='replace').splitlines():
        w = line.split(' ', 1)[0]
        if w in selected or w not in shaped or len(w) < 2:
            continue
        if not re.fullmatch(r"[a-z]+(?:['-][a-z]+)*", w):
            continue
        if w not in vocab and w.endswith('s') and w not in (
                'news', 'series', 'species', 'physics', 'mathematics',
                'politics', 'economics', 'ethics', 'athletics',
                'gymnastics', 'linguistics', 'business', 'always',
                'sometimes', 'perhaps', 'besides', 'towards', 'across'):
            if any(c != w and c in shaped for c in lemma_cands(w)):
                continue
        selected[w] = shaped[w]
        size += line_bytes(w)
        if size > args.max_bytes:
            del selected[w]
            break
    print(f'selected={len(selected)} est_bytes={size}', file=sys.stderr)

    header = """// Offline EN->VI dictionary for Daily Knowledge 0.3 (double-click lookup).
// DICT_EN_VI[lemma] = [ipa, posCode, viMeaning, enDefinition]
// posCode: n, v, adj, adv, prep, pron, conj, det, aux, interj, num or "".
//
// Dictionary data licence: CC BY-SA 4.0
// (https://creativecommons.org/licenses/by-sa/4.0/). This licence covers
// this data file, not the app code. Sources, with thanks:
//  - Vietnamese Wiktionary (vi.wiktionary.org) contributors: English
//    entries with Vietnamese meanings, IPA and part of speech
//    (CC BY-SA 4.0 / GFDL), via the Wikimedia dump
//    dumps.wikimedia.org/viwiktionary. Entries were filtered, cleaned of
//    wiki markup, sense-trimmed and reordered; some entries are
//    hand-written supplements (tools/dict-supplements.tsv).
//  - WordNet 3.0, Copyright 2006 by Princeton University: English
//    definitions. All rights reserved; used under the WordNet licence
//    (permissive use with this notice retained).
//  - CMU Pronouncing Dictionary, Copyright (C) 1993-2015 Carnegie Mellon
//    University: pronunciations converted from ARPAbet to IPA where
//    Wiktionary had none (BSD-style licence).
//  - FrequencyWords (hermitdave, OpenSubtitles 2018 via OPUS), CC BY-SA
//    4.0: word-frequency ranking used only to select entries.
// Regenerate with: python3 tools/build-dict.py
"""
    lines = [header, 'var DICT_EN_VI = {']
    items = sorted(selected.items())
    for i, (w, v) in enumerate(items):
        comma = ',' if i < len(items) - 1 else ''
        lines.append(json.dumps(w, ensure_ascii=False) + ':'
                     + json.dumps(v, ensure_ascii=False, separators=(',', ':')) + comma)
    lines.append('};')
    lines.append("if (typeof module !== 'undefined') module.exports = { DICT_EN_VI };")
    out = ROOT / 'src' / 'dict.js'
    out.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f'wrote {out} entries={len(items)} bytes={out.stat().st_size}', file=sys.stderr)

    # coverage report
    keys = set(selected)
    miss = [(w, c) for w, c in vocab.items()
            if not any(cand in keys for cand in lemma_cands(w))]
    tot = sum(vocab.values())
    print(f'coverage unique {len(vocab)-len(miss)}/{len(vocab)} '
          f'{(len(vocab)-len(miss))/len(vocab)*100:.2f}% tokens '
          f'{(tot-sum(c for _,c in miss))/tot*100:.3f}% miss={len(miss)} '
          f'miss>=2={sum(1 for _,c in miss if c>=2)}', file=sys.stderr)
    for w, c in sorted(miss, key=lambda x: -x[1]):
        print('MISS', w, c, file=sys.stderr)

if __name__ == '__main__':
    main()
