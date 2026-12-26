# Mỗi ngày một kiến thức — Daily Knowledge

## ⬇️ Tải app / Download

- **Mac Apple Silicon (M1/M2/M3/M4):** [Daily Knowledge 0.3 for Mac arm64](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.3.0/Daily.Knowledge-0.3.0-arm64-mac.zip)
- **Mac Intel:** [Daily Knowledge 0.3 for Mac Intel](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.3.0/Daily.Knowledge-0.3.0-mac.zip)
- **Windows (cài đặt / installer):** [DailyKnowledge-0.3.0-win-x64.exe](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.3.0/DailyKnowledge-0.3.0-win-x64.exe)
- **Windows (zip, không cần cài / portable):** [Daily Knowledge 0.3 for Windows](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.3.0/Daily.Knowledge-0.3.0-win.zip)
- Tất cả bản phát hành / All releases: https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases

> Mac: giải nén rồi kéo **Daily Knowledge.app** vào Applications. Lần đầu mở, nếu macOS chặn, bấm chuột phải vào app → **Open** → **Open**.
> Windows: chạy file **.exe** để cài (khuyên dùng — cập nhật trong app dùng bản này), hoặc giải nén bản **zip** rồi chạy **Daily Knowledge.exe**.
>
> **Cập nhật trong app:** từ bản 0.2 này, vào **Cá nhân → Kiểm tra cập nhật** để cập nhật ngay trong app (chỉ tải phần thay đổi, tiến độ được giữ nguyên). Nếu đang dùng bản 0.2 cũ không có nút này, hãy tải và cài bản mới nhất ở trên **một lần** — các lần sau app tự cập nhật được.
> **In-app updates:** from this 0.2 build on, use **Profile → Check for updates** to update inside the app (only changed files download, progress is kept). If your 0.2 copy has no such button, install the latest download above **once** — after that the app updates itself.

![Demo](docs/demo-home-vi.png)

## App làm gì? / What it does

Mỗi ngày app tự random một kiến thức trong kho **300 mục** thuộc **10 lĩnh vực** (Lịch sử, Khoa học, Nghệ thuật, Ngôn ngữ, Thiên nhiên, Tài chính, Xã hội & Văn hoá, Công nghệ, Văn học, Cơ thể & Sức khoẻ — mỗi lĩnh vực 30 mục). Mỗi mục có thẻ đọc nhanh, bài **Đọc sâu** khoảng 3 phút và **quiz 3 câu** ở cuối bài.

- **Random theo ngày:** mở lại trong ngày vẫn cùng một kiến thức; không thích thì bấm **Đổi chủ đề khác**.
- **Song ngữ EN | VI:** chuyển đổi toàn bộ giao diện và nội dung kiến thức qua lại bất cứ lúc nào.
- **Đọc sâu + quiz:** bấm **Đọc sâu** để đọc bài dài theo từng phần; trả lời đúng cả 3 câu quiz ở cuối bài để mở nút **Đánh dấu đã học**, giữ chuỗi ngày liên tiếp, lịch tuần và tiến độ /365.
- **Thư viện:** xem toàn bộ kho kiến thức, lọc theo chủ đề, lưu lại mục yêu thích, tìm kiếm.
- **Đã học:** xem lại mọi kiến thức đã mở khóa.
- **Chuỗi học nâng cấp:** kỷ lục chuỗi dài nhất, lịch tháng ở trang Cá nhân, và **1 lượt đóng băng chuỗi mỗi tháng** — lỡ đúng 1 ngày giữa hai ngày đã học thì lượt đóng băng tự giữ chuỗi (lỡ 2 ngày liên tiếp vẫn đứt; sang tháng mới cấp lại, không cộng dồn).
- **Từ điển + Sổ từ vựng:** nhấp đúp một từ tiếng Anh bất cứ đâu khi đọc (thẻ hôm nay, bài Đọc sâu, quiz, Thư viện) để xem phiên âm, loại từ, nghĩa tiếng Việt, định nghĩa tiếng Anh và nghe phát âm; lưu từ vào **Sổ từ vựng** kèm câu chứa từ và bài gốc để ôn lại. Tra từ hoàn toàn offline.
- Dữ liệu tiến độ, mục đã lưu và sổ từ vựng nằm trên máy của bạn và được giữ qua các lần mở/cập nhật app.

Every day the app picks one of **300 pieces** across **10 topics** (30 each: History, Science, Art, Language, Nature, Finance, Society & Culture, Technology, Literature, Body & Health). Each piece has a quick-read card, a sectioned **Read deeper** article (~3 minutes) and a **3-question quiz** at the end — answer all three correctly to mark it learned. Double-click any English word while reading for an offline dictionary popup (IPA, part of speech, Vietnamese meaning, English definition, listen) and save it to your **Vocabulary notebook** with its context sentence and source piece. Full English/Vietnamese toggle, streaks, weekly calendar, searchable library and saved items. Your progress stays on your machine.


## Chạy từ mã nguồn / Run from source

```bash
npm install
npm start
npm test
```

Đóng gói / Package: `npm run dist` (Mac arm64+Intel, Windows zip+exe, manifest/delta cập nhật) · `npm run dist:mac` · `npm run dist:win`

## Phiên bản / Version

**0.3** — từ điển Anh–Việt offline: nhấp đúp một từ khi đọc để tra phiên âm/loại từ/nghĩa và nghe phát âm, lưu vào Sổ từ vựng kèm câu chứa từ + bài gốc, tìm kiếm trong sổ.

**0.2** — 300 kiến thức / 10 lĩnh vực × 30, bài Đọc sâu + quiz 3 câu để đánh dấu đã học, song ngữ EN/VI. Bản gộp 0.2.1 thêm: cập nhật trong app (Cá nhân → Kiểm tra cập nhật, tải phần thay đổi từ GitHub Releases, Mac + Windows) và chuỗi học nâng cấp (kỷ lục chuỗi dài nhất, lịch tháng, 1 lượt đóng băng chuỗi/tháng).

**0.1** — bản đầu tiên: kho 51 kiến thức song ngữ, random theo ngày, EN/VI, thư viện, chuỗi ngày học, Mac + Windows.

## Từ điển Anh–Việt ngoại tuyến / Offline EN–VI dictionary

Bản 0.3 kèm từ điển Anh–Việt ngoại tuyến (`src/dict.js`, bấm đúp một từ tiếng Anh để tra). Dữ liệu từ điển được phát hành theo giấy phép **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/) — giấy phép này áp dụng cho file dữ liệu từ điển, không áp dụng cho mã nguồn của app. Nguồn dữ liệu, xin cảm ơn:

- **Wiktionary tiếng Việt** (vi.wiktionary.org) và các cộng tác viên: mục từ tiếng Anh với nghĩa tiếng Việt, phiên âm IPA và từ loại (CC BY-SA 4.0 / GFDL), lấy từ bản dump của Wikimedia (dumps.wikimedia.org/viwiktionary). Các mục từ đã được lọc, làm sạch mã wiki, rút gọn và sắp xếp lại nghĩa; một số mục được viết bổ sung thủ công (`tools/dict-supplements.tsv`).
- **WordNet 3.0**, Copyright 2006 by Princeton University: định nghĩa tiếng Anh, dùng theo giấy phép WordNet (dùng/sao chép/sửa đổi/phân phối tự do với điều kiện giữ thông báo bản quyền này).
- **CMU Pronouncing Dictionary**, Copyright (C) 1993-2015 Carnegie Mellon University: phiên âm bổ sung (chuyển từ ARPAbet sang IPA) cho những từ Wiktionary chưa có IPA, theo giấy phép kiểu BSD.
- **FrequencyWords** (hermitdave, OpenSubtitles 2018 qua OPUS), CC BY-SA 4.0: bảng tần suất từ, chỉ dùng để chọn mục từ vừa dung lượng.

Tạo lại từ điển: `python3 tools/build-dict.py`

Version 0.3 bundles an offline English–Vietnamese dictionary (`src/dict.js`, double-click an English word to look it up). The dictionary data is licensed under **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/) — this covers the dictionary data file, not the app code. Sources, with thanks: Vietnamese Wiktionary contributors (English entries with Vietnamese meanings, IPA and part of speech; CC BY-SA 4.0 / GFDL, via the Wikimedia dump; entries filtered, cleaned of wiki markup, sense-trimmed and reordered, plus hand-written supplements in `tools/dict-supplements.tsv`); WordNet 3.0, Copyright 2006 by Princeton University (English definitions, used under the permissive WordNet licence with this notice retained); CMU Pronouncing Dictionary, Copyright (C) 1993-2015 Carnegie Mellon University (pronunciations converted from ARPAbet to IPA where Wiktionary had none, BSD-style licence); FrequencyWords by hermitdave (OpenSubtitles 2018 via OPUS, CC BY-SA 4.0, used only to rank/select entries). Regenerate with `python3 tools/build-dict.py`.
