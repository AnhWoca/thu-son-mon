# Trang quản lý game

Web quản lý theo đặc tả docs/17: 14 bảng thống kê, 17 mục điều khiển, và phần cân chỉnh số của game. Không cần cài gì, không có bước dựng.

    python3 -m http.server 8000      # chạy ở thư mục gốc của kho
    # mở http://localhost:8000/quan-ly/

## Cái gì thật, cái gì giả

| Phần | Dữ liệu |
| --- | --- |
| Cân chỉnh: kỹ năng, nhân vật, quái, 30 màn, thưởng, tu luyện | **Thật.** Đọc thẳng số và dữ liệu màn trong `game/`. Nút Chạy thử và Đo chương chạy `game/js/sim.js` nên tỷ lệ thắng là của luật trận thật |
| Duyệt thiết kế | **Thật.** Chạy phần vẽ trận của game. Câu trả lời lưu ở kho dữ liệu của trang trên claude.ai (`duyet/<mã>-<bản>`); mở chỗ khác thì chỉ lưu trong trình duyệt |
| Máy của tôi | **Thật.** Đọc nhật ký chơi dán từ game |
| Mọi bảng thống kê khác | Giả, công thức cố định trong `js/nguon-gia.js` |
| Mọi mục điều khiển khác | Bấm được, chỉ lưu trong trình duyệt. Không gửi gì đi đâu |

## Cấu trúc

| Tệp | Việc |
| --- | --- |
| `js/nguon.js` | Chọn nguồn dữ liệu. Có máy chủ thì chỉ đổi ở đây |
| `js/nguon-gia.js` | Nguồn giả, và các luật an toàn: mức trần, gửi thử trước, tỷ lệ gacha đủ 100% |
| `js/xem.js` | Các bảng thống kê và cảnh báo |
| `js/dieu-khien.js` | Các mục điều khiển |
| `js/chinh.js`, `js/duong-dan.js`, `js/chay-thu.js` | Sửa số theo đường dẫn, xuất mã, cho máy đánh thử |
| `js/game.js`, `js/ten-man.js` | Hai chỗ duy nhất nối sang thư mục `game/` |
| `js/canh-gioi.js` | Chỉnh tốc độ lên cảnh giới, tính người nhanh nhất mất bao lâu |
| `js/kho.js`, `kho/kho.json` | Kho duyệt thiết kế và danh sách mẫu mới |
| `xem-mau.html`, `js/xem-mau.js`, `js/sim-mau.js` | Khung chạy mẫu: dùng nguyên `game/js/tran.js`, chỉ bọc lại luật trận để lặp một kỹ năng hoặc một loài quái |
| `js/ve.js`, `js/app.js` | Vẽ biểu đồ, khung trang |

## Thêm một mẫu mới vào kho duyệt

Thêm một mục vào `kho/kho.json`. Mẫu không có trong tệp này là bản 1, hiện "Bản cũ".

    { "id": "kn-phan", "ban": 2, "trangThai": "dang-lam", "ta": "...", "cap": ["cấp 1", "...", "thức tỉnh"], "doi": "bản này đổi gì", "hinh": ["kho/hinh/ten.jpg"] }

- `id`: `kn-<khoá kỹ năng>`, `ult-van`, `ult-lan`, `cp-<khoá kỹ năng>` (tuyệt chiêu của nhân vật phụ), `do-<khoá trang bị>`, `quai-<khoá loài>`, `trum-<số màn>`. Quái và trùm bỏ `cap`.
- Trùm màn dùng hình của một loài (mã có dấu `*`) tự lấy trạng thái duyệt của loài đó, không cần mục riêng.
- `trangThai`: `duyet` là đã duyệt, `dang-lam` chỉ cho góp ý, `cho-duyet` mới hiện nút Duyệt. Chủ dự án bảo sửa thì tăng `ban`.
- Khung mẫu đặt `globalThis.MAU.ban` trước khi nạp game, nên phần vẽ chọn bản mới bằng `globalThis.MAU?.ban >= 2`.

## Nối máy chủ sau này (MC-03)

Viết `js/nguon-may-chu.js` có bốn hàm bất đồng bộ như nguồn giả rồi đổi một dòng trong `js/nguon.js`:

- `tai({ r, nuoc, may })` trả số liệu để xem.
- `trangThai()` trả trạng thái phần điều khiển.
- `lam(viec, duLieu)` làm một việc, trả `{ ok, loi }`.
- `veGoc()` chỉ dùng cho bản mẫu.

Máy chủ **phải tự kiểm lại** quyền và mọi mức trần, vì kiểm ở trình duyệt không chặn được người cố tình phá. Trước khi nối thật còn cần đăng nhập hai lớp. Hiện trang chưa có đăng nhập.

Chữ trên trang viết thẳng bằng tiếng Việt vì chỉ người vận hành dùng. Luật tách chữ theo khoá áp cho game.

## Mã chỉnh số

Trang xuất `{"chinh": {"đường dẫn": giá trị}}`, dán vào ô mã trong Cài đặt của game (từ bản 0.6.0). Đường dẫn khớp với `GOC` trong `game/js/chinh.js`: `SKILLS`, `CFG`, `PICKS`, `BOONS`, `TU`, `PAY`, `GIA`, `PHIEU`, `VIEC`, `VE`, `SACH`, `HIEU`, `KIEM`, `BAO`, `TAM_MA`, `CUOI`, `NHAN_VAT`, `HANG`, `SAO_NV` và `MAN.<số màn>`. Cùng đoạn đó đặt vào `cau-hinh.json` thì đổi cho mọi người.

Không đưa lên trang những số game không còn dùng: `CFG.gate.hp` và `CFG.grow` (đã chuyển sang `cong`, `tang` của từng màn), `PICKS.total` (chỉ là mức trần, mỗi màn có `chon` riêng), `CFG.hero.kiem` và `CFG.hero.moi` (nhân vật chính luôn có Phân Quang), `ENERGY` và `ADS` (chưa bật).

`js/chay-thu.js` báo `san` khi nạp xong dữ liệu màn rồi trang mới giao việc. Gửi sớm hơn thì trình duyệt bỏ mất tin.

## Chạy trong link game
`sh quan-ly/dong-goi-game.sh <thư mục gói game>` đặt trang này vào `quan-ly/` cạnh `js/` của game, dùng chung mã và dữ liệu game. `index.html` của game gọi `quan-ly/js/mo.js` thay cho `js/app.js` khi địa chỉ bắt đầu bằng `#quan-ly` hoặc `sessionStorage` có `mo-quan-ly`. Số bấm "Đưa vào game" nằm ở tài liệu `chinh/hien-tai` trong kho dữ liệu của link, dạng `{ so: { "CFG.quaiToc": 0.7 }, luc, ban }`; game đọc bằng `docSo()` trong `game/js/noi-so.js`.
