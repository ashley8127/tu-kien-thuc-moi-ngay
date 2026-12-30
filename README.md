# Mỗi ngày một kiến thức — Daily Knowledge

## ⬇️ Tải app / Download

- **Mac Apple Silicon (M1/M2/M3/M4):** [Daily Knowledge 0.7 for Mac arm64](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.7.0/Daily.Knowledge-0.7.0-arm64-mac.zip)
- **Mac Intel:** [Daily Knowledge 0.7 for Mac Intel](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.7.0/Daily.Knowledge-0.7.0-mac.zip)
- **Windows (cài đặt / installer):** [DailyKnowledge-0.7.0-win-x64.exe](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.7.0/DailyKnowledge-0.7.0-win-x64.exe)
- **Windows (zip, không cần cài / portable):** [Daily Knowledge 0.7 for Windows](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.7.0/Daily.Knowledge-0.7.0-win.zip)
- Tất cả bản phát hành / All releases: https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases

> Mac: giải nén rồi kéo **Daily Knowledge.app** vào Applications. Lần đầu mở, nếu macOS chặn, bấm chuột phải vào app → **Open** → **Open**.
> Windows: chạy file **.exe** để cài (khuyên dùng — cập nhật trong app dùng bản này), hoặc giải nén bản **zip** rồi chạy **Daily Knowledge.exe**.
>
> **Cập nhật trong app:** từ bản 0.2 trở lên, vào **Cá nhân → Kiểm tra cập nhật** để cập nhật ngay trong app (chỉ tải phần thay đổi, tiến độ được giữ nguyên). Nếu đang dùng bản 0.2 cũ không có nút này, hãy tải và cài bản mới nhất ở trên **một lần** — các lần sau app tự cập nhật được.
> **In-app updates:** from the 0.2 build on, use **Profile → Check for updates** to update inside the app (only changed files download, progress is kept). If your 0.2 copy has no such button, install the latest download above **once** — after that the app updates itself.

![Demo](docs/demo-07-home-vi.png)

## App làm gì? / What it does

Mỗi ngày app tự random một kiến thức trong kho **450 mục** thuộc **10 lĩnh vực** (Lịch sử, Khoa học, Nghệ thuật, Ngôn ngữ, Thiên nhiên, Tài chính, Xã hội & Văn hoá, Công nghệ, Văn học, Cơ thể & Sức khoẻ — mỗi lĩnh vực 45 mục). Mỗi mục có thẻ đọc nhanh, bài **Đọc sâu** khoảng 3 phút và **quiz 3 câu** ở cuối bài.

- **Random theo ngày:** mở lại trong ngày vẫn cùng một kiến thức; không thích thì bấm **Đổi chủ đề khác**.
- **Song ngữ EN | VI:** chuyển đổi toàn bộ giao diện và nội dung kiến thức qua lại bất cứ lúc nào.
- **Đọc sâu + quiz:** bấm **Đọc sâu** để đọc bài dài theo từng phần; trả lời đúng cả 3 câu quiz ở cuối bài để mở nút **Đánh dấu đã học**, giữ chuỗi ngày liên tiếp, lịch tuần và tiến độ /365.
- **Thư viện:** xem toàn bộ kho kiến thức, lọc theo chủ đề, lưu lại mục yêu thích, tìm kiếm.
- **Đã học:** xem lại mọi kiến thức đã mở khóa.
- **Chuỗi học nâng cấp:** kỷ lục chuỗi dài nhất, lịch tháng ở trang Cá nhân, và **1 lượt đóng băng chuỗi mỗi tháng** — lỡ đúng 1 ngày giữa hai ngày đã học thì lượt đóng băng tự giữ chuỗi (lỡ 2 ngày liên tiếp vẫn đứt; sang tháng mới cấp lại, không cộng dồn).
- **Dịch theo ngữ cảnh (0.5):** bôi đen một từ, cụm từ hoặc cả câu tiếng Anh bất cứ đâu khi đọc rồi bấm **Dịch** — app dịch đúng nghĩa trong câu đó (kèm bản dịch cả câu, ghi chú khi nghĩa trong câu khác nghĩa thường gặp), nghe phát âm và lưu cụm từ vào **Sổ từ vựng** kèm câu gốc + bài gốc (export CozyInk như từ thường). Dịch online (cần mạng); kết quả được lưu đệm, sổ từ vựng dùng offline.
- **100 bài mới từ chủ đề IELTS (0.5):** kho kiến thức tăng từ 300 lên 400 mục (mỗi lĩnh vực 40 mục) với 100 bài Đọc sâu + quiz mới viết theo chủ đề các bài đọc IELTS (nguồn cảm hứng: `docs/ielts-sources-0.5.md`).
- **50 bài mới từ đề IELTS Writing (0.7):** kho kiến thức tăng từ 400 lên 450 mục (mỗi lĩnh vực 45 mục) với 50 bài Đọc sâu + quiz mới viết quanh các đề IELTS Writing Task 2 — mỗi bài nêu câu hỏi đề bài, phân tích hai phía/quan điểm và lồng ghép từ vựng, cụm từ dùng được trong bài luận Task 2 (nguồn cảm hứng: `docs/ielts-writing-sources-0.7.md`).
- **Ảnh minh họa Đọc sâu (0.5, đủ 450 bài ở 0.7):** cả 450 bài Đọc sâu đều có ảnh minh họa ở đầu bài (giấy phép tự do từ Wikimedia Commons, xem offline, có dòng ghi nguồn dưới ảnh; danh sách đầy đủ tác giả/giấy phép ở Cá nhân → Nguồn ảnh).
- **Export từ vựng (0.4, thêm Quizlet/Anki ở 0.6):** trong **Sổ từ vựng**, bấm **Export từ vựng**, chọn nơi export — **CozyInk** (định dạng thẻ thủ công từ / phiên âm / nghĩa / câu chứa từ, tối đa 100 thẻ/lần), **Quizlet** (thuật ngữ TAB định nghĩa, dán vào Import của Quizlet, không giới hạn số thẻ) hoặc **Anki** (file .txt tab-separated kèm dòng tiêu đề + tag theo chủ đề bài gốc, không giới hạn) — rồi chọn tất cả từ / theo bài gốc / từng từ, xem trước, **Sao chép** hoặc **Tải file .txt**. Quizlet/Anki có tùy chọn kèm phiên âm IPA và câu chứa từ.
- **Từ điển + Sổ từ vựng:** nhấp đúp một từ tiếng Anh bất cứ đâu khi đọc (thẻ hôm nay, bài Đọc sâu, quiz, Thư viện) để xem phiên âm, loại từ, nghĩa tiếng Việt, định nghĩa tiếng Anh và nghe phát âm; lưu từ vào **Sổ từ vựng** kèm câu chứa từ và bài gốc để ôn lại. Tra từ online (cần mạng); từ đã tra được lưu đệm và sổ từ vựng dùng offline.
- Dữ liệu tiến độ, mục đã lưu và sổ từ vựng nằm trên máy của bạn và được giữ qua các lần mở/cập nhật app.

Every day the app picks one of **450 pieces** across **10 topics** (45 each: History, Science, Art, Language, Nature, Finance, Society & Culture, Technology, Literature, Body & Health). Each piece has a quick-read card, a sectioned **Read deeper** article (~3 minutes) and a **3-question quiz** at the end — answer all three correctly to mark it learned. Double-click any English word while reading for an online dictionary popup (internet needed; lookups are cached and the notebook works offline) (IPA, part of speech, Vietnamese meaning, English definition, listen) and save it to your **Vocabulary notebook** with its context sentence and source piece. Version 0.5 adds **contextual translation**: highlight any English word, phrase or sentence while reading and tap **Translate** for its meaning in that sentence (with the whole-sentence translation, a note when the in-context sense differs from the common one, listen, and save phrases to the vocabulary notebook; online, cached, notebook offline). Version 0.5 grows the bank from 300 to 400 pieces with 100 new articles written around IELTS reading topics (inspiration sources in `docs/ielts-sources-0.5.md`), and adds a **hero illustration** to every deep read (freely licensed Wikimedia Commons images, bundled for offline reading, credit caption under each image and a full credits list in Profile). Version 0.7 grows the bank from 400 to **450 pieces** (45 per topic) with **50 new articles written around IELTS Writing Task 2 prompts** — each states the prompt question, weighs both views/positions and weaves in Task 2 vocabulary and collocations (inspiration sources in `docs/ielts-writing-sources-0.7.md`) — with hero illustrations for all 450 deep reads. Version 0.4 adds vocabulary **Export** in the Vocabulary notebook, and 0.6 adds the destination choice — **CozyInk** (manual card format word / IPA / Vietnamese meaning / context sentence, max 100 cards at a time), **Quizlet** (term TAB definition, paste into Quizlet's Import, unlimited) or **Anki** (tab-separated .txt with header directives and a source-topic tag, unlimited): pick all words, one source piece, or individual words, preview the exact text, then copy it or download a .txt. Quizlet/Anki exports can include or omit the IPA and the context sentence. Full English/Vietnamese toggle, streaks, weekly calendar, searchable library and saved items. Your progress stays on your machine.


## Chạy từ mã nguồn / Run from source

```bash
npm install
npm start
npm test
```

Đóng gói / Package: `npm run dist` (Mac arm64+Intel, Windows zip+exe, manifest/delta cập nhật) · `npm run dist:mac` · `npm run dist:win`

## Phiên bản / Version

**0.7** — Thêm 50 bài mới viết quanh đề IELTS Writing Task 2 (kho 400 → 450 mục, mỗi lĩnh vực 45 mục): mỗi bài nêu câu hỏi đề bài, phân tích hai phía/quan điểm, lồng ghép từ vựng/cụm từ Task 2, kèm ảnh minh họa Đọc sâu cho đủ 450 bài.

**0.6** — Export sổ từ vựng thêm lựa chọn nơi đến: CozyInk (như cũ, tối đa 100 thẻ/lần), Quizlet (thuật ngữ TAB định nghĩa, dán vào Import, chọn Tab/New line) và Anki (file .txt tab-separated, dòng tiêu đề #separator/#html/#columns/#tags column, tag theo chủ đề bài gốc; cần Anki 2.1.54+), kèm tùy chọn phiên âm IPA + câu chứa từ cho Quizlet/Anki, xem trước trực tiếp, sao chép hoặc tải .txt theo tên nơi đến.

**0.5** — Thêm 100 bài mới viết theo chủ đề bài đọc IELTS (kho 300 → 400 mục, mỗi lĩnh vực 40 mục) + ảnh minh họa cho cả 400 bài Đọc sâu (Wikimedia Commons, giấy phép tự do, offline, ghi nguồn) + Dịch theo ngữ cảnh: bôi đen từ/cụm/câu tiếng Anh khi đọc, bấm Dịch để xem nghĩa đúng trong câu + dịch cả câu, lưu cụm từ vào Sổ từ vựng (export CozyInk được).

**0.4** — Export cho CozyInk: xuất sổ từ vựng thành thẻ flashcard đúng định dạng nhập thủ công của CozyInk (chọn tất cả / theo bài gốc / từng từ, xem trước, sao chép hoặc tải .txt, tối đa 100 thẻ/lần).

**0.3** — từ điển Anh–Việt online: nhấp đúp một từ khi đọc để tra phiên âm/loại từ/nghĩa và nghe phát âm, lưu vào Sổ từ vựng kèm câu chứa từ + bài gốc, tìm kiếm trong sổ.

**0.2** — 300 kiến thức / 10 lĩnh vực × 30, bài Đọc sâu + quiz 3 câu để đánh dấu đã học, song ngữ EN/VI. Bản gộp 0.2.1 thêm: cập nhật trong app (Cá nhân → Kiểm tra cập nhật, tải phần thay đổi từ GitHub Releases, Mac + Windows) và chuỗi học nâng cấp (kỷ lục chuỗi dài nhất, lịch tháng, 1 lượt đóng băng chuỗi/tháng).

**0.1** — bản đầu tiên: kho 51 kiến thức song ngữ, random theo ngày, EN/VI, thư viện, chuỗi ngày học, Mac + Windows.

## Từ điển Anh–Việt online / Online EN–VI dictionary

Bản 0.3 tra từ điển **online** (bấm đúp một từ tiếng Anh khi đọc; cần kết nối mạng, app không kèm dữ liệu từ điển đóng gói). Nguồn tra cứu, xin cảm ơn:

- **Wiktionary tiếng Việt** (vi.wiktionary.org) và các cộng tác viên: nghĩa tiếng Việt, phiên âm IPA và từ loại, qua API của Wikimedia.
- **Free Dictionary API** (api.dictionaryapi.dev): định nghĩa tiếng Anh, phiên âm và âm thanh phát âm.

Từ đã tra được lưu đệm trên máy (tra lại tức thì, kể cả khi mất mạng) và từ đã lưu vào **Sổ từ vựng** dùng hoàn toàn offline.

Version 0.3 looks words up **online** (double-click an English word while reading; an internet connection is needed and no dictionary data is bundled with the app). Sources, with thanks: Vietnamese Wiktionary contributors (vi.wiktionary.org — Vietnamese meanings, IPA and part of speech, via the Wikimedia API) and the Free Dictionary API (api.dictionaryapi.dev — English definitions, IPA and pronunciation audio). Looked-up words are cached on your machine (instant repeat lookups, even offline) and words saved to the **Vocabulary notebook** work fully offline.
