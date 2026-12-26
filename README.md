# Mỗi ngày một kiến thức — Daily Knowledge

## ⬇️ Tải app / Download

- **Mac Apple Silicon (M1/M2/M3/M4):** [Daily Knowledge 0.1 for Mac arm64](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.1.0/Daily.Knowledge-0.1.0-arm64-mac.zip)
- **Mac Intel:** [Daily Knowledge 0.1 for Mac Intel](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.1.0/Daily.Knowledge-0.1.0-mac.zip)
- **Windows:** [Daily Knowledge 0.1 for Windows](https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases/download/v0.1.0/Daily.Knowledge-0.1.0-win.zip)
- Tất cả bản phát hành / All releases: https://github.com/ashley8127/tu-kien-thuc-moi-ngay/releases

> Mac: giải nén rồi kéo **Daily Knowledge.app** vào Applications. Lần đầu mở, nếu macOS chặn, bấm chuột phải vào app → **Open** → **Open**.
> Windows: giải nén rồi chạy **Daily Knowledge.exe**.

![Demo](docs/demo-home-vi.png)

## App làm gì? / What it does

Mỗi ngày app tự random một chủ đề (Lịch sử, Khoa học, Nghệ thuật, Ngôn ngữ, Thiên nhiên) và đưa bạn một kiến thức ngắn để học trong khoảng 2 phút.

- **Random theo ngày:** mở lại trong ngày vẫn cùng một kiến thức; không thích thì bấm **Đổi chủ đề khác**.
- **Song ngữ EN | VI:** chuyển đổi toàn bộ giao diện và nội dung kiến thức qua lại bất cứ lúc nào.
- **Đã học xong:** ghi nhận ngày học, giữ chuỗi ngày liên tiếp, lịch tuần và tiến độ /365.
- **Thư viện:** xem toàn bộ kho kiến thức, lọc theo chủ đề, lưu lại mục yêu thích, tìm kiếm.
- **Đã học:** xem lại mọi kiến thức đã mở khóa.
- Dữ liệu tiến độ và mục đã lưu nằm trên máy của bạn và được giữ qua các lần mở/cập nhật app.

Every day the app randomises a topic (History, Science, Art, Language, Nature) and gives you one short piece of knowledge to learn in about two minutes, with a full English/Vietnamese toggle, streaks, a weekly calendar, a searchable library and saved items. Your progress stays on your machine.

## Chạy từ mã nguồn / Run from source

```bash
npm install
npm start
npm test
```

Đóng gói / Package: `npm run dist:mac` · `npm run dist:win`

## Phiên bản / Version

**0.1** — bản đầu tiên: kho 51 kiến thức song ngữ, random theo ngày, EN/VI, thư viện, chuỗi ngày học, Mac + Windows.
