# Mỗi ngày một kiến thức — Daily Knowledge

## ⬇️ Tải app / Download

- **Mac Apple Silicon (M1/M2/M3/M4):** [Daily Knowledge 0.2 for Mac arm64](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.2.0/Daily.Knowledge-0.2.0-arm64-mac.zip)
- **Mac Intel:** [Daily Knowledge 0.2 for Mac Intel](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.2.0/Daily.Knowledge-0.2.0-mac.zip)
- **Windows:** [Daily Knowledge 0.2 for Windows](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.2.0/Daily.Knowledge-0.2.0-win.zip)
- Tất cả bản phát hành / All releases: https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases

> Mac: giải nén rồi kéo **Daily Knowledge.app** vào Applications. Lần đầu mở, nếu macOS chặn, bấm chuột phải vào app → **Open** → **Open**.
> Windows: giải nén rồi chạy **Daily Knowledge.exe**.

![Demo](docs/demo-home-vi.png)

## App làm gì? / What it does

Mỗi ngày app tự random một kiến thức trong kho **300 mục** thuộc **10 lĩnh vực** (Lịch sử, Khoa học, Nghệ thuật, Ngôn ngữ, Thiên nhiên, Tài chính, Xã hội & Văn hoá, Công nghệ, Văn học, Cơ thể & Sức khoẻ — mỗi lĩnh vực 30 mục). Mỗi mục có thẻ đọc nhanh, bài **Đọc sâu** khoảng 3 phút và **quiz 3 câu** ở cuối bài.

- **Random theo ngày:** mở lại trong ngày vẫn cùng một kiến thức; không thích thì bấm **Đổi chủ đề khác**.
- **Song ngữ EN | VI:** chuyển đổi toàn bộ giao diện và nội dung kiến thức qua lại bất cứ lúc nào.
- **Đọc sâu + quiz:** bấm **Đọc sâu** để đọc bài dài theo từng phần; trả lời đúng cả 3 câu quiz ở cuối bài để mở nút **Đánh dấu đã học**, giữ chuỗi ngày liên tiếp, lịch tuần và tiến độ /365.
- **Thư viện:** xem toàn bộ kho kiến thức, lọc theo chủ đề, lưu lại mục yêu thích, tìm kiếm.
- **Đã học:** xem lại mọi kiến thức đã mở khóa.
- Dữ liệu tiến độ và mục đã lưu nằm trên máy của bạn và được giữ qua các lần mở/cập nhật app.

Every day the app picks one of **300 pieces** across **10 topics** (30 each: History, Science, Art, Language, Nature, Finance, Society & Culture, Technology, Literature, Body & Health). Each piece has a quick-read card, a sectioned **Read deeper** article (~3 minutes) and a **3-question quiz** at the end — answer all three correctly to mark it learned. Full English/Vietnamese toggle, streaks, weekly calendar, searchable library and saved items. Your progress stays on your machine.

## Chạy từ mã nguồn / Run from source

```bash
npm install
npm start
npm test
```

Đóng gói / Package: `npm run dist:mac` · `npm run dist:win`

## Phiên bản / Version

**0.2** — 300 kiến thức / 10 lĩnh vực × 30, bài Đọc sâu + quiz 3 câu để đánh dấu đã học, song ngữ EN/VI.

**0.1** — bản đầu tiên: kho 51 kiến thức song ngữ, random theo ngày, EN/VI, thư viện, chuỗi ngày học, Mac + Windows.
