#!/usr/bin/env python3
"""Fetch one free-licensed hero image per Daily Knowledge item.

Strategy (relevance first, fallback beats a wrong image):
  1. Curated query per item (below) -> exact English Wikipedia article,
     take its lead image, then verify the file on Wikimedia Commons
     (licence CC0 / public domain / CC BY / CC BY-SA only, size, mime).
  2. Wikimedia Commons file search with the same curated query,
     scored by filename token overlap with the query.
  3. Openverse (CC0 / CC BY / CC BY-SA / PDM only), same overlap rule.
Queries prefixed "c:" skip step 1 (Commons photo search first).
Downloads are cached in /tmp/dk-img-cache so reruns resume.
Output: assets/img/<id>.jpg (<= ~95 KB), src/images.js manifest,
assets/img/credits.json. Items with no acceptable image are left
out of the manifest; the app renders a styled topic fallback.
"""
import concurrent.futures as cf
import html
import io
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.environ.get("DK_IMG_CACHE", "/tmp/dk-img-cache")
UA = {"User-Agent": "DailyKnowledgeImages/0.5 (ashley8127; educational desktop app)"}
os.makedirs(CACHE, exist_ok=True)
os.makedirs(os.path.join(ROOT, "assets/img"), exist_ok=True)

# id -> curated subject query (Wikipedia article title, or "c:" + Commons search)
QUERIES = {
0:"Venus",1:"c:Bach Dang river stakes",2:"Phytoplankton",3:"c:world languages map",
4:"Mona Lisa",5:"Speed of light",6:"Great Pyramid of Giza",7:"Octopus",8:"Pangram",
9:"Ultramarine",10:"Body water",11:"Printing press",12:"c:bristlecone pine ancient tree",
13:"Vietnamese language",14:"Thirty-six Views of Mount Fuji",15:"Absolute zero",
16:"Apollo 11",17:"American black bear",18:"Oxford English Dictionary",19:"The Starry Night",
20:"DNA",21:"Hanoi",22:"Honey",23:"c:english dictionary books",24:"David (Michelangelo)",
25:"Speed of sound",26:"Cuneiform",27:"Mantis shrimp",28:"c:OK hand sign",29:"View from the Window at Le Gras",
30:"Human brain",31:"Penydarren locomotive",32:"Seahorse",33:"c:greek alphabet inscription",
34:"A440 (pitch standard)",35:"Earth's rotation",36:"United Nations",37:"Amazon rainforest",
38:"c:longest english word dictionary",39:"History of animation",40:"Sagittarius A*",
41:"History of paper",42:"Firefly",43:"Mandarin Chinese",44:"Gothic architecture",
45:"Boiling",46:"French Revolution",47:"Coral",48:"Chinese characters",49:"Oil painting",
50:"Moon",51:"Göbekli Tepe",52:"c:blue sky sunset",53:"Đông Hồ painting",54:"Chữ Nôm",
55:"Hạ Long Bay",56:"Barter",57:"Tết",58:"Ada Lovelace",59:"Hồ Xuân Hương",
60:"Heart",61:"Mohenjo-daro",62:"Iceberg",63:"Nhã nhạc",64:"Vietnamese grammar",
65:"Mekong Delta",66:"Banknote",67:"Phở",68:"Enigma machine",69:"Ca dao",
70:"c:human muscles anatomy",71:"Terracotta Army",72:"Mpemba effect",73:"Water puppetry",
74:"Reduplication",75:"c:sarus crane tram chim",76:"c:ancient lydian coin",
77:"c:vietnamese coffee phin drip",78:"Photolithography",79:"Nam Cao",80:"Human skin",
81:"Pompeii",82:"c:metal wood texture",83:"Đông Sơn drums",84:"c:vietnamese street sign hanoi",
85:"Cần Giờ Mangrove Forest",86:"Vietnamese đồng",87:"c:cai rang floating market",
88:"Solid-state drive",89:"Vũ Trọng Phụng",90:"Red blood cell",91:"One Pillar Pagoda",
92:"Periodic table",93:"The Scream",94:"Mường language",95:"Wombat",96:"Compound interest",
97:"Hung Kings' Festival",98:"Linux",99:"Ngô Tất Tố",100:"Human lung",
101:"Diên Hồng Conference",102:"Soap",103:"Impressionism",104:"Hangul",
105:"Monarch butterfly migration",106:"c:inflation money banknotes",107:"Mid-Autumn Festival",
108:"Public-key cryptography",109:"c:vietnamese poetry book",110:"Kidney",
111:"Bình Ngô đại cáo",112:"Helium",113:"Love is in the Bin",114:"Thai script",
115:"Emperor penguin",116:"Zimbabwean dollar",117:"Bánh mì",
118:"Submarine communications cable",119:"c:cricket insect grass",120:"Liver",
121:"The Tale of Kiều",122:"Neutron star",123:"Linear perspective",124:"Sequoyah",
125:"Vampire bat",126:"c:interest rate bank loan",127:"c:dinh lang vietnam communal house",
128:"Domain Name System",129:"Bảo Ninh",130:"Lymphatic system",131:"House of Wisdom",
132:"Cosmic microwave background",133:"Stradivarius",134:"c:quarantine sign",
135:"Baobab",136:"Credit card",137:"Diwali",138:"c:wifi router home",
139:"Epic of Gilgamesh",140:"Stomach",141:"Mansa Musa",142:"Rings of Saturn",
143:"Piano",144:"Sign language",145:"Rafflesia",146:"c:mortgage loan calculator",
147:"Ramadan",148:"c:email at sign keyboard",149:"Homer",150:"Endocrine system",
151:"Machu Picchu",152:"LIGO",153:"Queen (band)",154:"Toki Pona",
155:"c:fungi forest mushrooms",156:"Insurance",157:"Day of the Dead",
158:"Web search engine",159:"Murasaki Shikibu",160:"Blind spot (vision)",
161:"Polynesian navigation",162:"Vaccination",163:"Charlie Chaplin",164:"Manx language",
165:"Fig wasp",166:"c:eggs in a basket",167:"c:cherry blossom japan hanami",
168:"Touchscreen",169:"Li Bai",170:"c:smelling flowers nose",171:"Tulip mania",
172:"Sleep",173:"c:studio ghibli museum",174:"Silbo Gomero",175:"Bay of Fundy",
176:"c:stock market chart risk",177:"Songkran",178:"c:mobile phone cell tower",
179:"William Shakespeare",180:"Vestibular system",181:"Haitian Revolution",
182:"Tongue",183:"Eiffel Tower",184:"c:iceland reykjavik street sign",
185:"Mariana Trench",186:"c:stock share certificate",187:"Nowruz",
188:"Harald Bluetooth",189:"Don Quixote",190:"Proprioception",191:"Suez Canal",
192:"Placebo",193:"Fallingwater",194:"Creole language",195:"El Niño",
196:"c:bond certificate finance",197:"Rio Carnival",198:"Image sensor",
199:"Mary Shelley",200:"c:sweating exercise athlete",201:"Women's suffrage in New Zealand",
202:"Plate tectonics",203:"Bauhaus",204:"Clusivity",205:"African humid period",
206:"South Sea Bubble",207:"c:moroccan mint tea pouring",208:"Large language model",
209:"Jane Austen",210:"Scurvy",211:"Smallpox",212:"Lightning",213:"Coca-Cola bottle",
214:"French numerals",215:"Grand Canyon",216:"Wall Street Crash of 1929",
217:"History of pizza",218:"c:go board game stones",219:"Charles Dickens",
220:"c:protein food eggs meat",221:"Tim Berners-Lee",222:"c:network cables data center",
223:"Alphonse Mucha",224:"False friend",225:"Lake Baikal",226:"Bank run",
227:"Kimjang",228:"c:ai generated art",229:"Leo Tolstoy",230:"c:food nutrition label calories",
231:"Hải Thượng Lãn Ông",232:"c:blue led light",233:"Kabuki",234:"Rosetta Stone",
235:"Petrified wood",236:"Central bank",237:"Yum cha",238:"Hallucination (artificial intelligence)",
239:"Edgar Allan Poe",240:"c:coffee cup caffeine",241:"Great Zimbabwe",
242:"Brownie (camera)",243:"Historical linguistics",244:"c:savanna fire elephants",
245:"c:currency exchange money",246:"c:city skyline night",247:"International Space Station",
248:"Sherlock Holmes",249:"c:glass of milk drinking",250:"Gold standard",
251:"c:census form counting",252:"James Webb Space Telescope",253:"Franz Kafka",
254:"c:sprinting athlete muscles",255:"Gross domestic product",256:"Public library",
257:"Geostationary orbit",258:"George Orwell",259:"c:stretching sore muscles exercise",
260:"c:mango market fruit stall",261:"Penny Black",262:"Solar panel",
263:"J. R. R. Tolkien",264:"VO2 max",265:"c:crossroads choice paths",
266:"c:town square people",267:"Wind turbine",268:"Gabriel García Márquez",
269:"c:running heart rate exercise",270:"c:tax form calculator",271:"c:elderly people park",
272:"Lithium-ion battery",273:"J. K. Rowling",274:"c:weightlifting strength training",
275:"Government budget deficit",276:"c:airport travellers migration",277:"Heat pump",
278:"Brothers Grimm",279:"Ignaz Semmelweis",280:"c:cargo ship trade containers",
281:"c:weekend picnic park",282:"Microwave oven",283:"Matsuo Bashō",
284:"c:operating theatre surgery",285:"Rotating savings and credit association",
286:"c:bow greeting handshake",287:"Noise-cancelling headphones",288:"Aristotle",
289:"X-ray",290:"c:old ledger bookkeeping",291:"c:mourning funeral clothing",
292:"Elevator",293:"Anton Chekhov",294:"c:blood donation bags",
295:"Ponzi scheme",296:"c:birthday cake candles",297:"QWERTY",
298:"c:nobel prize medal",299:"Tuệ Tĩnh",
}

# Second-pass overrides: wrong/weak first-pass picks and missing items
# get a tighter query; if nothing passes the relevance rules the item
# falls back to the styled topic block rather than a wrong image.
QUERIES.update({
10:"c:glass water drinking",30:"c:human brain model",31:"Richard Trevithick",
33:"c:greek alphabet",34:"Tuning fork",38:"c:pneumonoultramicroscopicsilicovolcanoconiosis",
39:"c:early animation film",40:"c:sagittarius black hole",48:"c:chinese calligraphy",
49:"c:oil paint palette",52:"c:sunset",54:"c:chu nom",64:"c:vietnamese language book",
66:"c:banknotes money paper",69:"c:folk singing vietnam",70:"c:human muscle anatomy",
72:"c:ice cubes water glass",73:"c:water puppet vietnam",75:"c:sarus crane",
82:"Thermal conductivity",84:"c:hanoi street sign",86:"c:vietnam dong banknote",
87:"c:floating market vietnam",89:"c:vu trong phung",94:"c:muong language vietnam",
97:"c:hung kings temple phu tho",99:"c:ngo tat to writer",101:"c:dien hong conference",
106:"c:inflation banknotes",109:"c:vietnamese poetry",112:"c:helium balloon",
113:"c:banksy girl balloon",114:"Thai language",123:"c:linear perspective drawing",
127:"c:communal house vietnam",128:"c:dns server",129:"c:bao ninh writer",
134:"c:quarantine",138:"c:wifi router",146:"c:loan calculator",148:"c:at sign symbol",
156:"c:insurance policy",158:"c:search engine computer",164:"c:manx sign isle",
167:"c:cherry blossom japan",173:"c:ghibli museum",178:"c:cell tower",
184:"c:icelandic sign reykjavik",196:"c:bond certificate",198:"c:camera sensor",
200:"c:athlete sweating",206:"c:south sea bubble painting",207:"c:moroccan tea pouring",
208:"c:neural network",210:"c:oranges fruit",211:"c:smallpox vaccination",
214:"c:french numbers",217:"c:neapolitan pizza",218:"c:go board stones",
220:"c:protein eggs meat",222:"c:data center server",223:"c:mucha poster",
228:"c:diffusion model",230:"c:food labels",236:"c:european central bank",
243:"c:language family tree",244:"c:savanna elephants",246:"c:city skyline night",
249:"c:man drinking milk",251:"c:census form",254:"c:sprinter running",
257:"c:geostationary satellite",259:"c:stretching exercise",269:"c:running exercise",
270:"c:tax form",271:"c:elderly couple park",274:"c:weightlifting",
275:"c:government debt",276:"c:immigration airport",284:"c:operating room surgery",
286:"c:thai greeting palms",289:"c:x-ray hand",290:"c:old ledger bookkeeping",
291:"c:mourning clothing",292:"c:elevator doors",298:"c:nobel medal",299:"c:tue tinh",
})
# Third pass: hand-reviewed wrong picks from the first manifest
# (watchdog drinking water, tuned-circuit "animation", Hung Shing
# Temple for Hung Kings, snail anatomy for French numbers, a
# Sprinter train, ...) get a tighter query or fall back.
QUERIES.update({
10:"c:person drinking water",39:"c:cartoon film vintage",
69:"c:vietnamese folk singer",76:"c:lydian coin electrum",
97:"c:den hung temple",109:"c:poetry vietnamese book",
134:"c:quarantine sign",146:"c:loan interest calculator",
164:"c:manx language sign",214:"c:french language sign paris",
220:"c:eggs meat protein food",254:"c:sprinting athlete",
284:"c:surgical team operating",214:"c:numerals french paris",
299:"c:tue tinh medicinal herbs",
})

# Hand-picked exact Commons files for items automated search kept
# missing or getting wrong (verified by eye against the item topic;
# licence still checked through commons_info before use).
MANUAL = {
10:"Woman drinking from bottle (Unsplash).jpg",
38:"Young girl touching dictionary pages.jpg",
70:"Back Muscles Diagram Lower and Upper Back Anatomy - Natomy.jpg",
76:"Electrum Gold Coin from Lydia, 650 BC - Bank of England Museum - Joy of Museums.jpg",
94:"Muong_people_hoa_binh.jpg",
101:"Đền thờ Đức Thánh Trần, Quận 1, tháng 12 năm 2021 (phù điêu hội nghị Diên Hồng) (2).jpg",
109:"Mộ hàn mạc Tử.JPG",
113:"A crowd photograph security guards hiding Banksy artwork 2025-09-08.jpg",
123:"Brunelleschi's Rediscovery of Linear Perspective.jpg",
127:"Gate Dinh Bang communal house.JPG",
128:"An annotated example of a domain name.png",
129:"Annamite range pu mat 2007 05.jpg",
134:"Quarantine sign in window, Dubuque, Iowa (fsa.8a05525).tif",
146:"Mortgage Loan Principal Expenses Interest Rates Loan Term Total Payment 01.png",
184:"Íslendingasögur.jpg",
198:"CMOS Image Sensor Big and Small.jpg",
200:"Sweating it out 131027-M-DE426-044.jpg",
206:"Edward Matthew Ward (1816-1879) - The South Sea Bubble, a Scene in 'Change Alley in 1720 - N00432 - National Gallery.jpg",
207:"Mint tea, Marrakesh.jpg",
214:"Plaque Marian Smoluchowski, 60 rue d'Assas, Paris 6.jpg",
238:"2026-04-15 ChatGPT mit Anweisungsempfehlung 2026-04-15 183011.png",
254:"Multinuclear muscle fiber cells and some associated mononuclear cells.jpg",
290:"Jacopo de Barbari (attributed) - Portrait of Fra Luca Pacioli - edited.jpg",
299:"Herbal medicine cabinet 2023.jpg",
}

# Second hand-picked round after contact-sheet review of all 300:
# character-balloon catalogue, hidden Banksy, resort instead of a
# baobab, fallen petals instead of blossom, dark/weak abstracts.
MANUAL.update({
112:"Toy balloon in the sky of Eastern Siberia.jpg",
113:"Banksy in Irpin.jpg",
119:"Gryllus campestris MHNT.jpg",
135:"Avenue of the baobabs at sunrise blue and gold madagascar.jpg",
167:"Kyoto and cherry blossoms 2006.jpg",
222:"Servers at the Internet Archive.jpg",
228:"An AI generated image of a dilapidated mansion with ghosts.jpg",
232:"Shenzhen Metro blue LED warning light between trains and platform.jpg",
238:"Face-Off Robonaut.jpg",
245:"Currency exchange counter at ZBAD 4F (20190926162248).jpg",
281:"Picnic area at James River State Park (14760380932).jpg",
148:"At sign.svg",
80:"Anatomy The Skin - NCI Visuals Online.jpg",
})

# 0.5 IELTS batch (ids 300-399): curated subject per new title.
QUERIES.update({
300:"Volcano",301:"Glacier",302:"Sea level rise",303:"Little Ice Age",
304:"Deep sea mining",305:"Circadian rhythm",306:"Photoperiodism",
307:"Antibiotic resistance",308:"Search for extraterrestrial intelligence",
309:"Biomimicry",310:"Sequoiadendron giganteum",311:"Rewilding",
312:"Galápagos tortoise",313:"Polar bear",314:"Biodiversity",
315:"c:beehives truck beekeeping",316:"Whale vocalization",317:"c:forest canopy sunlight trees",
318:"Ant colony",319:"Wetland",320:"c:robot arm factory automation",
321:"Smart home",322:"Gordon Moore",323:"Internet of things",
324:"Robotic surgery",325:"3D printing",326:"Self-driving car",
327:"Nanotechnology",328:"Facial recognition system",329:"Quantum computing",
330:"Social determinants of health",331:"c:healthy balanced diet food",
332:"c:elderly people exercise park",333:"Alzheimer's disease",
334:"c:magnetic therapy magnets",335:"Obesity",336:"c:silence quiet forest nature",
337:"Neuroplasticity",338:"Calorie restriction",339:"c:insulin vial injection diabetes",
340:"Urbanization",341:"Smart city",342:"c:elderly conversation volunteer",
343:"c:supermarket aisle shelves",344:"c:museum gallery visitors",
345:"c:office workers meeting team",346:"c:teenagers smartphone social media",
347:"c:hikers wilderness mountains",348:"c:finland school classroom children",
349:"c:children playground playing",350:"Indus Valley Civilisation",
351:"Easter Island",352:"c:salt crystals pile",353:"History of coffee",
354:"Library of Alexandria",355:"c:roman road britain",
356:"c:viking ship sea",357:"Marie Curie",358:"Thames Tunnel",
359:"Ancient Egypt",360:"c:budget calculator money finance",
361:"c:canadian penny coin",362:"c:closed shops high street",
363:"Neuromarketing",364:"c:banknotes paper money",
365:"Microcredit",366:"c:stock market graph shares",
367:"c:finland lake landscape",368:"c:delivery rider bicycle city",
369:"c:community cafe people",370:"Endangered language",
371:"c:linguist recording speaker language",372:"c:dictionary grammar book language",
373:"c:language barrier sign people",374:"c:children classroom speaking school",
375:"c:children school reading book",376:"c:ancient alphabet inscription stone",
377:"c:world languages map",378:"Animal communication",
379:"Sound change",380:"c:art museum gallery visitors painting",
381:"Georgia O'Keeffe",382:"c:art gallery painting visitors",
383:"Francisco Goya",384:"c:aboriginal dot painting art",
385:"c:brain art gallery viewing",386:"Cave painting",
387:"c:graffiti street art wall",388:"c:beetlewing embroidery dress",
389:"c:silent film cinema orchestra",390:"c:children reading storybook",
391:"E. O. Wilson",392:"c:library readers bookshelves",
393:"c:book scanning digitization library",394:"c:writer manuscript desk typewriter",
395:"c:shakespeare portrait theatre",396:"Katherine Mansfield",
397:"William Wordsworth",398:"James Joyce",
399:"c:gutenberg printing press book",
})

# Second pass for the 40 ids the first pass missed: plain Wikipedia
# article titles (lead image) or shorter Commons queries.
QUERIES.update({
306:"c:sunlight leaves plant",315:"Beekeeping",316:"Humpback whale",
317:"Rainforest",325:"c:3d printer printing",331:"Healthy diet",
332:"c:old people walking park",337:"Synapse",338:"c:small meal plate vegetables",
342:"Volunteering",343:"Supermarket",344:"Museum",
346:"c:teenager phone smiling",349:"c:children playing park",
352:"Salt",355:"Watling Street",360:"c:money coins notebook",
361:"Canadian penny",362:"c:closed shop street",363:"Consumer neuroscience",
364:"c:banknotes stack money",366:"Stock market",
371:"c:microphone interview recording",372:"Dictionary",
373:"Translation",374:"Bilingualism",375:"c:mother child reading book",
376:"History of the alphabet",377:"World language",
378:"c:chimpanzee gesturing",379:"Great Vowel Shift",
380:"Art museum",382:"Aesthetics",385:"c:brain scan colours",
388:"Beetlewing",390:"Children's literature",392:"Library",
394:"c:typewriter manuscript paper",
})

# Third pass: last 11 missing ids.
QUERIES.update({
332:"Old age",338:"Dieting",360:"c:piggy bank coins saving",
361:"c:penny coin canada",363:"c:shopping mall consumers",
366:"c:stock exchange building",376:"Alphabet",
377:"English language",378:"Chimpanzee",382:"Beauty",
385:"c:human brain painting art",
})

# Fourth pass: final 3.
QUERIES.update({338:"Longevity",360:"Saving",385:"Semir Zeki"})

# Relevance fixes after title review (cruise ship for Vikings, prayer
# ceremony for microcredit, court for bilingual children, ...).
QUERIES.update({
321:"Home automation",342:"c:old woman conversation bench",
356:"c:viking longship replica",361:"Cent (Canadian coin)",
365:"c:grameen bank women group",374:"Multilingualism",
})

QUERIES.update({
321:"c:thermostat wall home",342:"c:senior citizens talking park",
356:"Viking ship",361:"c:canada one cent coin",
374:"c:bilingual sign english spanish",
})

QUERIES.update({361:"Coins of the Canadian dollar"})

MANUAL.update({361:"Canadian Penny.jpg"})

def norm(s):
    s = unicodedata.normalize("NFD", str(s).lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").replace("đ", "d")
    return re.findall(r"[a-z0-9]+", s)

def stem(t):
    return t[:-1] if len(t) > 3 and t.endswith("s") else t

def get_json(url, timeout=25):
    import urllib.error
    for attempt in range(4):
        req = urllib.request.Request(url, headers=UA)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or attempt == 3:
                raise
            time.sleep(1.5 * (attempt + 1))
        except Exception:
            if attempt == 3:
                raise
            time.sleep(1.5 * (attempt + 1))

def api(base, **params):
    params.setdefault("format", "json")
    return get_json(base + "?" + urllib.parse.urlencode(params))

LIC_OK = re.compile(r"^(cc0|public domain|cc by(-sa)?( \d\.\d)?( [a-z]{2})?|no restrictions|pdm|attribution)$", re.I)

def clean_credit(raw):
    txt = re.sub(r"<[^>]+>", " ", html.unescape(raw or ""))
    txt = re.sub(r"\s+", " ", txt).strip(" ,;")
    if len(txt) > 90:
        txt = txt[:87].rstrip() + "…"
    return txt or "Wikimedia Commons contributor"

def commons_info(filenames, min_w=320, min_h=200):
    """filename (no File: prefix) -> info dict for acceptable files only."""
    out = {}
    names = [f for f in dict.fromkeys(filenames) if f]
    for i in range(0, len(names), 40):
        batch = names[i:i + 40]
        try:
            d = api("https://commons.wikimedia.org/w/api.php", action="query",
                    titles="|".join("File:" + n for n in batch), prop="imageinfo",
                    iiprop="url|size|mime|extmetadata", iiurlwidth=800, redirects=1)
        except Exception as e:
            print("commons_info error", e, file=sys.stderr); continue
        # map resolved titles back through redirects/normalisation
        alias = {}
        q = d.get("query") or {}
        for n in q.get("normalized", []):
            alias[n["to"]] = n["from"]
        for r in q.get("redirects", []):
            alias[r["to"]] = alias.get(r["from"], r["from"])
        for p in (q.get("pages") or {}).values():
            ii = (p.get("imageinfo") or [None])[0]
            if not ii:
                continue
            em = ii.get("extmetadata") or {}
            lic = ((em.get("LicenseShortName") or {}).get("value") or "").strip()
            if not LIC_OK.match(lic):
                continue
            if ii.get("mime") not in ("image/jpeg", "image/png", "image/webp",
                                      "image/gif", "image/svg+xml", "image/tiff"):
                continue
            w, h = ii.get("width") or 0, ii.get("height") or 0
            if w < min_w or h < min_h:
                continue
            aspect = w / h if h else 0
            if aspect < 0.45 or aspect > 3.6:
                continue
            title = p["title"][5:]  # strip File:
            credit = clean_credit((em.get("Artist") or {}).get("value") or
                                  (em.get("Credit") or {}).get("value"))
            info = {
                "file_title": title, "thumb": ii.get("thumburl") or ii.get("url"),
                "source": ii.get("descriptionurl") or
                          "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(title),
                "licence": lic, "credit": credit, "width": w, "height": h,
                "host": "Wikimedia Commons",
            }
            out[title] = info
            src = alias.get(p["title"])
            if src and src.startswith("File:"):
                out[src[5:]] = info
    return out

def wp_lead_images(titles):
    """article title -> lead image filename"""
    out = {}
    titles = list(dict.fromkeys(titles))
    for i in range(0, len(titles), 40):
        batch = titles[i:i + 40]
        try:
            d = api("https://en.wikipedia.org/w/api.php", action="query",
                    titles="|".join(batch), prop="pageimages", piprop="name",
                    redirects=1)
        except Exception as e:
            print("wp error", e, file=sys.stderr); continue
        q = d.get("query") or {}
        alias = {}
        for n in q.get("normalized", []):
            alias[n["to"]] = n["from"]
        for r in q.get("redirects", []):
            alias[r["to"]] = alias.get(r["from"], r["from"])
        for p in (q.get("pages") or {}).values():
            if p.get("pageimage"):
                out[alias.get(p["title"], p["title"])] = p["pageimage"]
    return out

def score_candidate(query, filename, info):
    qt = {stem(t) for t in norm(query) if len(t) > 2}
    ft = {stem(t) for t in norm(re.sub(r"\.[a-z0-9]+$", "", filename))}
    overlap = qt & ft
    generic = {"ancient", "history", "english", "longest", "people",
               "human", "world", "street", "museum"}
    specific = {t for t in overlap if len(t) >= 6 and t not in generic}
    if len(overlap) < min(2, len(qt)) and not specific:
        return -1
    # Subject-defining tokens must appear in the filename, so e.g.
    # "vietnamese poetry" cannot match a Guantanamo poetry book and
    # "ghibli museum" cannot match a Finnish museum.
    must = {"vietnamese", "vietnam", "communal", "ghibli", "banksy",
            "animation", "inflation", "dictionary", "writer", "conference",
            "perspective", "calligraphy", "geostationary", "weightlifting",
            "immigration", "calculator", "quarantine", "blossom", "moroccan",
            "pouring", "neural", "network", "vaccination", "neapolitan",
            "certificate", "european", "central", "language", "family",
            "government", "ledger", "bookkeeping", "nobel", "medal",
            "sagittarius", "palette", "muscle", "anatomy", "puppet",
            "hanoi", "banknote", "floating", "market", "helium", "balloon",
            "server", "router", "symbol", "insurance", "policy", "search",
            "engine", "manx", "sensor", "athlete", "sweating", "painting",
            "numbers", "mucha", "poster", "diffusion", "savanna",
            "elephants", "skyline", "drinking", "census", "sprinter",
            "running", "stretching", "exercise", "elderly", "operating",
            "surgery", "greeting", "mourning", "clothing", "elevator",
            "doors", "alphabet", "lydian", "coffee", "cricket", "insect",
            "interest", "icelandic", "reykjavik", "oranges", "smallpox",
            "protein", "center", "person", "cartoon", "singer", "poetry",
            "sprinting", "surgical", "electrum", "coin", "numerals", "herbs",
            "medicinal"}
    if (qt & must) - ft:
        return -1
    if {t for t in qt if len(t) >= 10} - ft:
        return -1
    # Filename subjects that are wrong unless the query asks for them.
    for bad in ("street", "beach", "hotel", "bench", "beagle", "lion",
                "museum", "dog", "watchdog", "train"):
        if bad in ft and bad not in qt:
            return -1
    s = len(overlap) * 10 - len(qt - ft) * 2
    aspect = info["width"] / info["height"]
    if 1.1 <= aspect <= 2.2:
        s += 4
    elif aspect < 0.8:
        s -= 3
    low = filename.lower()
    for bad in ("logo", "icon", "flag of", "coat of arms", "seal of", "signature"):
        if bad in low and bad.split()[0] not in qt:
            s -= 12
    if info["width"] >= 800:
        s += 2
    return s

def commons_search(query):
    """Best acceptable Commons file for query, or None."""
    words = query.split()
    attempts = [query]
    if len(words) > 2:
        attempts.append(" ".join(words[:2]))
    if len(words) > 1:
        attempts.append(words[0])
    for q in attempts:
        try:
            d = api("https://commons.wikimedia.org/w/api.php", action="query",
                    generator="search", gsrsearch=q, gsrnamespace=6, gsrlimit=20,
                    prop="imageinfo", iiprop="url|size|mime|extmetadata",
                    iiurlwidth=800)
        except Exception:
            continue
        pages = sorted(((d.get("query") or {}).get("pages") or {}).values(),
                       key=lambda p: p.get("index", 99))
        names = [p["title"][5:] for p in pages if p.get("title", "").startswith("File:")]
        if not names:
            continue
        infos = commons_info(names)
        best, best_s = None, 0
        for rank, name in enumerate(names):
            info = infos.get(name)
            if not info:
                continue
            s = score_candidate(query, name, info) - rank * 0.3
            if s > best_s:
                best, best_s = info, s
        if best:
            return best
    return None

def openverse_search(query):
    try:
        url = "https://api.openverse.org/v1/images/?" + urllib.parse.urlencode({
            "q": query, "license": "cc0,by,by-sa,pdm", "page_size": 10,
            "filter_dead": "false", "size": "medium,large"})
        d = get_json(url)
    except Exception:
        return None
    qt = {stem(t) for t in norm(query) if len(t) > 2}
    for r in d.get("results", []):
        title = r.get("title") or ""
        if not (qt & {stem(t) for t in norm(title)}):
            continue
        w, h = r.get("width") or 0, r.get("height") or 0
        if w < 400 or not h or not (0.45 <= w / h <= 3.6):
            continue
        lic = (r.get("license") or "").upper()
        ver = r.get("license_version") or ""
        lic = {"CC0": "CC0", "PDM": "Public domain"}.get(
            lic, "CC " + lic + (" " + ver if ver else ""))
        return {"file_title": title, "thumb": r.get("url"),
                "source": r.get("foreign_landing_url") or r.get("url"),
                "licence": lic, "credit": clean_credit(r.get("creator") or ""),
                "width": w, "height": h, "host": "Openverse"}
    return None

def download(url, dest):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    with open(dest, "wb") as f:
        f.write(data)
    return data

def compress(data, dest):
    from PIL import Image
    img = Image.open(io.BytesIO(data))
    if getattr(img, "is_animated", False):
        img.seek(0)
    if img.mode in ("RGBA", "LA", "P"):
        # Flatten transparency onto white: convert("RGB") alone turns
        # transparent diagrams/maps black-on-black.
        img = img.convert("RGBA")
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        img = bg
    else:
        img = img.convert("RGB")
    for maxw in (800, 720, 640, 560, 480, 400):
        im = img.copy()
        if im.width > maxw:
            im = im.resize((maxw, round(im.height * maxw / im.width)),
                           Image.LANCZOS)
        if im.height > 900:
            im = im.resize((round(im.width * 900 / im.height), 900),
                           Image.LANCZOS)
        for q in (76, 68, 60, 52, 45):
            buf = io.BytesIO()
            im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
            if buf.tell() <= 58000 or (maxw == 400 and q == 45):
                with open(dest, "wb") as f:
                    f.write(buf.getvalue())
                return buf.tell(), im.width, im.height
    raise RuntimeError("compress failed")

def main():
    items = json.loads(subprocess.check_output(
        ["node", "-e",
         "const {KNOWLEDGE}=require('./src/data.js');"
         "console.log(JSON.stringify(KNOWLEDGE))"], cwd=ROOT))
    assert len(QUERIES) == len(items), (len(QUERIES), len(items))

    chosen = {}   # id -> info
    cache_file = os.path.join(CACHE, "chosen.json")
    if os.path.exists(cache_file) and not os.environ.get("DK_FRESH"):
        for i, info in json.load(open(cache_file)).items():
            if info.get("query") == QUERIES[int(i)]:
                chosen[int(i)] = info
        print(f"resumed {len(chosen)} cached candidates", flush=True)
    # Preserve already-bundled images from the existing manifest exactly
    # (only newly added ids go through search/download).
    try:
        existing = json.loads(subprocess.check_output(
            ["node", "-e",
             "const {IMAGES}=require('./src/images.js');"
             "console.log(JSON.stringify(IMAGES))"], cwd=ROOT))
    except Exception:
        existing = {}
    for i_str, img in existing.items():
        i = int(i_str)
        dest = os.path.join(ROOT, "assets/img", f"{i}.jpg")
        if i in QUERIES and os.path.exists(dest) and img.get("altEn") == items[i]["title"]["en"]:
            chosen[i] = {"file_title": img["title"], "thumb": "",
                         "source": img["source"], "licence": img["licence"],
                         "credit": img["credit"], "width": img["w"],
                         "height": img["h"], "host": img["host"],
                         "local": True}
    if existing:
        print(f"preserved {len(chosen)} bundled images", flush=True)
    used = {v["file_title"] for v in chosen.values()}
    def save_cache():
        with open(cache_file, "w") as f:
            json.dump({str(i): dict(v, query=QUERIES[i])
                       for i, v in chosen.items()}, f)

    # 0) Hand-picked files (licence-verified like everything else)
    manual_infos = commons_info(list(MANUAL.values()), min_w=100, min_h=100)
    for i, fname in MANUAL.items():
        if i in chosen and chosen[i].get("local"):
            continue
        info = manual_infos.get(fname) or manual_infos.get(fname.replace("_", " "))
        if info:
            if i in chosen and chosen[i]["file_title"] != info["file_title"]:
                used.discard(chosen[i]["file_title"])
            chosen[i] = info
            used.add(info["file_title"])
        else:
            print(f"manual pick rejected id={i}: {fname}", file=sys.stderr)
    save_cache(); print(f"after manual picks: {len(chosen)}/{len(items)}", flush=True)

    # 1) Wikipedia lead images for non-"c:" queries
    wp_titles = {i: q for i, q in QUERIES.items() if not q.startswith("c:")}
    leads = wp_lead_images(list(wp_titles.values()))
    infos = commons_info(list(leads.values()))
    for i, title in wp_titles.items():
        if i in chosen:
            continue
        fname = leads.get(title)
        if not fname or "logo" in fname.lower():
            continue
        info = infos.get(fname) or infos.get(fname.replace("_", " "))
        if info and info["file_title"] not in used:
            chosen[i] = info
            used.add(info["file_title"])
    save_cache(); print(f"wikipedia lead: {len(chosen)}/{len(items)}", flush=True)

    # 2) Commons search for the rest
    rest = [i for i in range(len(items)) if i not in chosen]
    def cs(i):
        return i, commons_search(QUERIES[i].removeprefix("c:"))
    with cf.ThreadPoolExecutor(4) as ex:
        for i, info in ex.map(cs, rest):
            if info and info["file_title"] not in used:
                chosen[i] = info
                used.add(info["file_title"])
    save_cache(); print(f"after commons search: {len(chosen)}/{len(items)}", flush=True)

    # 2b) Relaxed size pass: relevant but small lead/Commons images
    # (fig wasp, Manx map, clusivity diagram...) beat the fallback.
    rest = [i for i in range(len(items)) if i not in chosen]
    small_leads = {i: leads.get(QUERIES[i]) for i in rest
                   if not QUERIES[i].startswith("c:")}
    small_infos = commons_info([v for v in small_leads.values() if v],
                               min_w=200, min_h=140)
    for i, fname in small_leads.items():
        if not fname or "logo" in fname.lower():
            continue
        info = small_infos.get(fname) or small_infos.get(fname.replace("_", " "))
        if info and info["file_title"] not in used:
            chosen[i] = info
            used.add(info["file_title"])
    save_cache(); print(f"after relaxed lead pass: {len(chosen)}/{len(items)}", flush=True)

    # 3) Openverse for the rest
    rest = [] if os.environ.get('DK_SKIP_OV') else [i for i in range(len(items)) if i not in chosen]
    def ov(i):
        time.sleep(0.2)
        return i, openverse_search(QUERIES[i].removeprefix("c:"))
    with cf.ThreadPoolExecutor(3) as ex:
        for i, info in ex.map(ov, rest):
            if info and info["file_title"] not in used:
                chosen[i] = info
                used.add(info["file_title"])
    save_cache(); print(f"after openverse: {len(chosen)}/{len(items)}", flush=True)
    missing = [i for i in range(len(items)) if i not in chosen]
    print("missing:", missing, flush=True)

    # 4) Download + compress (cached by id+file_title)
    manifest = {}
    def fetch(i):
        info = chosen[i]
        cache = os.path.join(CACHE, f"{i}-{abs(hash(info['thumb']))}.bin")
        dest = os.path.join(ROOT, "assets/img", f"{i}.jpg")
        try:
            if info.get("local") and os.path.exists(dest):
                return i, os.path.getsize(dest), info["width"], info["height"], None
            data = open(cache, "rb").read() if os.path.exists(cache) \
                else download(info["thumb"], cache)
            size, w, h = compress(data, dest)
            return i, size, w, h, None
        except Exception as e:
            return i, 0, 0, 0, str(e)
    total = 0
    with cf.ThreadPoolExecutor(8) as ex:
        for i, size, w, h, err in ex.map(fetch, sorted(chosen)):
            if err:
                print(f"download fail id={i}: {err}", file=sys.stderr)
                continue
            total += size
            k, info = items[i], chosen[i]
            manifest[i] = {
                "file": f"assets/img/{i}.jpg", "credit": info["credit"],
                "licence": info["licence"], "source": info["source"],
                "host": info["host"], "title": info["file_title"],
                "altEn": k["title"]["en"], "altVi": k["title"]["vi"],
                "w": w, "h": h, "bytes": size,
            }
    # prune stale files for items no longer in the manifest
    for f in os.listdir(os.path.join(ROOT, "assets/img")):
        m = re.match(r"^(\d+)\.jpg$", f)
        if m and int(m.group(1)) not in manifest:
            os.remove(os.path.join(ROOT, "assets/img", f))

    with open(os.path.join(ROOT, "assets/img/credits.json"), "w") as f:
        json.dump({str(i): manifest[i] for i in sorted(manifest)}, f,
                  ensure_ascii=False, indent=1)
    body = json.dumps({str(i): manifest[i] for i in sorted(manifest)},
                      ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(ROOT, "src/images.js"), "w") as f:
        f.write("// Hero images for deep reads (0.5): free-licensed "
                "(Wikimedia Commons / Openverse), bundled thumbnails in\n"
                "// assets/img/<id>.jpg. Generated by tools/fetch-images.py; "
                "items absent here use the topic fallback.\n")
        f.write(f"const IMAGES = {body};\n")
        f.write("if (typeof module !== 'undefined') module.exports = { IMAGES };\n")

    by_topic = {}
    for k in items:
        t = by_topic.setdefault(k["topic"], [0, 0])
        t[1] += 1
        if k["id"] in manifest:
            t[0] += 1
    print(f"FINAL coverage {len(manifest)}/{len(items)}, total {total/1e6:.2f} MB, "
          f"avg {total/max(1,len(manifest))/1024:.0f} KB")
    for t, (a, b) in sorted(by_topic.items()):
        print(f"  {t}: {a}/{b}")
    from collections import Counter
    print("licences:", Counter(v["licence"] for v in manifest.values()))
    print("hosts:", Counter(v["host"] for v in manifest.values()))
    print("missing ids:", [i for i in range(len(items)) if i not in manifest])

if __name__ == "__main__":
    main()
