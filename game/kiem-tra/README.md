# Kiểm tra tự động

Chạy trong thư mục `game`. Cần Node 22 trở lên, không phải cài thêm gì, trừ hai lệnh mở trình duyệt.

| Lệnh | Kiểm gì | Lâu |
| --- | --- | --- |
| `node --test kiem-tra/*.test.mjs` | Luật trận, bản lưu cũ và hỏng, ví, số liệu, chữ | vài giây |
| `node kiem-tra/can-bang.mjs` | Máy tự chơi mọi màn, in bảng tỷ lệ thắng. Tuỳ chọn ghi ở đầu tệp | dưới 1 phút |
| `node kiem-tra/kich-ban.mjs` | Dữ liệu 30 màn khớp nhau, đủ chữ | tức thì |
| `node kiem-tra/canh-gioi.mjs` | Giả lập 10 kiểu người chơi, mất bao lâu tới từng cảnh giới. Thêm `200 1` để tính cả năng lượng | dưới 10 giây |
| `node kiem-tra/chu.mjs` | Đủ khoá chữ, không còn chữ viết thẳng trong code | tức thì |
| `node kiem-tra/man.mjs` | Xem nhanh từng màn với ba kiểu người chơi | tuỳ số trận |
| `node kiem-tra/trinh-duyet.mjs` | Mở game thật cỡ điện thoại, vào trận, chọn thẻ, lưu và mở lại | dưới 1 phút |
| `node kiem-tra/doi-chieu.mjs --lo chromium,firefox,webkit` | Cùng bản ghi trận, các trình duyệt có ra cùng kết quả không | dưới 1 phút |

GitHub tự chạy các lệnh này mỗi lần tệp trong `game/` đổi (`.github/workflows/kiem-tra.yml`).

## Đọc bảng cân bằng
- Hai cột thắng là hai kiểu chơi: không dùng chiêu cuối và có chiêu cuối. Cột **đánh giá** so kiểu sau với khoảng mong muốn ở [docs/10](../../docs/10-kiem-thu.md).
- Sức người chơi tính từ vàng kiếm được khi đánh mỗi màn 1,5 lần. `--suc 5` thì giả định mạnh thêm 5% sau mỗi màn; `--suc 0` là không tu luyện gì.
- Máy chơi ngây ngô, không biết để dành chiêu cho lúc trùm tụ vòng đỏ. Người thật thường thắng nhiều hơn.
- Bảng chỉ báo cáo, không chặn việc ghép mã. Chỉ trận bị kẹt mới tính là hỏng.

## Khi sửa game
- **Đổi cấu trúc bản lưu:** tạo một bản lưu bằng phiên bản cũ, bỏ vào `mau-luu/`, rồi thêm phép thử là không mất gì. Không xoá mẫu cũ.
- **Lỗi biết rồi mà chưa sửa kịp:** đặt dấu `todo` cho phép thử, ghi lý do. Khi kết quả hiện `ok ... # TODO` tức là đã sửa xong, hãy bỏ dấu.
- `../js/toan.js` là bộ hàm sin, cos, exp cho kết quả giống nhau trên mọi máy, phần tính trận dùng. Lý do ở mục Bản ghi trận, docs/05.
