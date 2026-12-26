// ============================================================
// STUB dictionary — PLACEHOLDER, coordinator replaces this file
// with the full dictionary data at merge (0.3, Issue 7).
// Only ~35 hand-written entries so the app and tests run; do
// NOT ship this stub as the real dictionary.
//
// Data contract (keep this exact shape in the real file):
//   DICT_EN_VI = { "lemma": [ipa, posCode, viMeaning, enDefinition] }
//   - key: lowercase lemma (base form, e.g. "painter", "reserve")
//   - ipa: displayed verbatim in the popup (stub uses /slashes/)
//   - posCode: n | v | adj | adv | prep | pron | conj | det |
//              aux | interj | num | "" (unknown)
//   - viMeaning / enDefinition: short, one line each
// ============================================================
const DICT_EN_VI = {
  "ultramarine": ["/ˌʌltrəməˈriːn/", "n", "màu xanh ultramarine (xanh lam đậm từ đá lapis)", "a vivid deep-blue pigment originally made from lapis lazuli"],
  "pigment": ["/ˈpɪɡmənt/", "n", "chất màu, sắc tố", "a substance that gives colour to paint, ink or skin"],
  "precious": ["/ˈpreʃəs/", "adj", "quý giá, quý hiếm", "valuable and important; not to be wasted"],
  "painter": ["/ˈpeɪntər/", "n", "họa sĩ", "a person who paints pictures"],
  "reserve": ["/rɪˈzɜːrv/", "v", "dành riêng, để dành", "to keep something for a special purpose or person"],
  "knowledge": ["/ˈnɒlɪdʒ/", "n", "kiến thức", "information and understanding that you have learned"],
  "blue": ["/bluː/", "adj", "màu xanh lam", "having the colour of the sky on a clear day"],
  "gold": ["/ɡəʊld/", "n", "vàng", "a soft yellow precious metal used for coins and jewellery"],
  "colour": ["/ˈkʌlər/", "n", "màu sắc", "the appearance of things from the way they reflect light"],
  "color": ["/ˈkʌlər/", "n", "màu sắc", "the appearance of things from the way they reflect light"],
  "lapis": ["/ˈlæpɪs/", "n", "đá lapis (đá xanh lam quý)", "a deep-blue semi-precious stone"],
  "stone": ["/stəʊn/", "n", "đá, hòn đá", "a hard solid substance found in the ground"],
  "paint": ["/peɪnt/", "v", "vẽ, sơn", "to make a picture using colours"],
  "artist": ["/ˈɑːrtɪst/", "n", "nghệ sĩ", "a person who creates art"],
  "history": ["/ˈhɪstəri/", "n", "lịch sử", "the study of past events"],
  "science": ["/ˈsaɪəns/", "n", "khoa học", "the study of the natural world through experiments"],
  "language": ["/ˈlæŋɡwɪdʒ/", "n", "ngôn ngữ", "a system of words used to communicate"],
  "nature": ["/ˈneɪtʃər/", "n", "thiên nhiên", "the physical world of plants, animals and landscapes"],
  "learn": ["/lɜːrn/", "v", "học", "to gain knowledge or a skill"],
  "word": ["/wɜːrd/", "n", "từ, từ ngữ", "a single unit of language with a meaning"],
  "meaning": ["/ˈmiːnɪŋ/", "n", "nghĩa, ý nghĩa", "what a word or sign represents"],
  "dictionary": ["/ˈdɪkʃəneri/", "n", "từ điển", "a book or app that explains the meanings of words"],
  "vocabulary": ["/vəˈkæbjəleri/", "n", "từ vựng", "all the words a person knows or uses"],
  "save": ["/seɪv/", "v", "lưu, lưu lại", "to keep something so you can use it later"],
  "listen": ["/ˈlɪsən/", "v", "nghe", "to pay attention to a sound"],
  "sentence": ["/ˈsentəns/", "n", "câu", "a group of words that expresses a complete thought"],
  "context": ["/ˈkɒntekst/", "n", "ngữ cảnh", "the words or situation around something that help explain it"],
  "deep": ["/diːp/", "adj", "sâu", "going far down from the surface"],
  "read": ["/riːd/", "v", "đọc", "to look at words and understand them"],
  "quiz": ["/kwɪz/", "n", "bài kiểm tra ngắn, câu đố", "a short test of knowledge with questions"],
  "streak": ["/striːk/", "n", "chuỗi (ngày liên tiếp)", "a series of days or events in a row"],
  "library": ["/ˈlaɪbrəri/", "n", "thư viện", "a place or collection where books are kept"],
  "book": ["/bʊk/", "n", "sách, quyển sách", "a set of printed pages bound together"],
  "study": ["/ˈstʌdi/", "v", "học, nghiên cứu", "to spend time learning about a subject"],
  "run": ["/rʌn/", "v", "chạy", "to move fast on your feet"],
  "big": ["/bɪɡ/", "adj", "to, lớn", "large in size"],
  "child": ["/tʃaɪld/", "n", "đứa trẻ, trẻ em", "a young human being"],
  "go": ["/ɡəʊ/", "v", "đi", "to move from one place to another"],
  "good": ["/ɡʊd/", "adj", "tốt", "of a high quality; pleasant or useful"],
  "watch": ["/wɒtʃ/", "v", "xem, quan sát", "to look at something for a period of time"],
  "quick": ["/kwɪk/", "adj", "nhanh", "done in a short time"],
  "happy": ["/ˈhæpi/", "adj", "vui vẻ, hạnh phúc", "feeling pleased and content"],
  "make": ["/meɪk/", "v", "làm, tạo ra", "to create or produce something"],
  "stop": ["/stɒp/", "v", "dừng lại", "to finish moving or doing something"],
  "large": ["/lɑːrdʒ/", "adj", "lớn, rộng", "big in size or amount"],
  "life": ["/laɪf/", "n", "cuộc sống, sự sống", "the state of being alive"],
  "wolf": ["/wʊlf/", "n", "chó sói", "a wild animal like a large dog"],
};
if (typeof module !== 'undefined') module.exports = DICT_EN_VI;
