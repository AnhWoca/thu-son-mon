# Thủ Sơn Môn (bản chơi thử 0.47.0)

Game thủ thành tu tiên 3D, chạy trên web, ưu tiên điện thoại cầm dọc. Hình tạo bằng mã. Nhạc và tiếng nằm ở `am-thanh/`, dựng từ mẫu nhạc cụ CC0 bằng mã ở thư mục `am-thanh/` ngoài gốc kho.

## Chạy thử

Không cần cài thêm gì, chỉ cần một máy chủ tệp tĩnh:

    cd game
    python3 -m http.server 8000

Rồi mở http://localhost:8000. Các lệnh kiểm (chạy trong thư mục `game`):

- `node kiem-tra/man.mjs [số trận] [từ màn] [đến màn]`: máy tự đánh các màn, in tỷ lệ thắng
- `node kiem-tra/ky-nang.mjs`: so sức từng kỹ năng ở từng cấp
- `node kiem-tra/kinh-te.mjs [số trận mỗi ngày]`: giả lập ví và tu luyện 60 ngày
- `node kiem-tra/chu.mjs`: tìm chữ thiếu hoặc viết thẳng trong mã
- `node kiem-tra/kich-ban.mjs`: soát dữ liệu màn
- `node kiem-tra/pwa.mjs`: ghi lại danh sách tệp trong `sw.js`, chạy mỗi khi thêm bớt tệp hoặc đổi phiên bản

## Cấu trúc

| Tệp | Việc |
| --- | --- |
| `index.html` | Khung mọi màn hình; kiểu dáng trong trận |
| `js/ruong.js` | Quà treo máy và rương thưởng theo sao của chương |
| `giao-dien.css`, `kieu-chu/` | Kiểu dáng mọi màn ngoài trận; phông chữ (giấy phép OFL) |
| `cau-hinh.json` | Cấu hình tải từ xa: thông báo bảo trì, bật tắt tính năng, chỉnh số (`"chinh": {"SKILLS.phan.k": [...]}`) |
| `js/app.js` | Khung chung: vòng lặp, chuyển màn, trao thưởng sau trận |
| `js/so-lieu.js` | Mọi con số ngoài trận: bậc khó, tu luyện, cờ tính năng, đường dẫn tranh |
| `js/kho-do.js`, `js/hinh-mon.js` | Đồ sưu tầm và số của các bảng quay; tên và hình từng món |
| `js/tien-ich.js`, `js/cua-hang.js` | Luật năng lượng, 3x, lượt quảng cáo và đổi hàng (thuần); màn cửa hàng và quảng cáo giả lập |
| `js/sim-thu.js`, `js/than-thu.js`, `js/chieu-thu.js` | Thần thú: luật (thuần), hình đi theo, hình chiêu |
| `js/mau-thu-bay.js`, `kiem-tra/ve-than-thu.mjs` | Mô hình 3D sáu thần thú, thân uốn theo đường bay (tính trong shader); chụp lại ảnh trong `tranh/than-thu/` sau khi đổi |
| `js/thu-bay.js` | Đường bay của thần thú quanh nhân vật, ở sảnh và trong trận |
| `kiem-tra/can-man.mjs` | Tìm và đo máu quái, máu trùm từng màn bằng máy tự chơi |
| `js/luat-quay.js`, `js/quay.js` | Quay bằng phiếu: luật và tỷ lệ thật; màn quay, bảng tỷ lệ, lịch sử |
| `js/luu.js` | Lưu tiến độ có phiên bản, ví và sổ ghi, mã lưu, cổng quảng cáo và nạp (đang giả lập) |
| `js/sanh.js`, `js/tu-luyen.js` | Màn hình chính, nhân vật, khuôn mặt, tu luyện |
| `js/tran.js`, `js/tran-so-lieu.js` | Màn trận đấu và số liệu trong trận |
| `js/toan.js` | Hàm toán cho kết quả giống hệt nhau trên mọi máy, phần tính trận chỉ dùng tệp này |
| `js/man.js` | Đọc `du-lieu/`, dựng bảng quái và số liệu cho từng màn, tính sao và thưởng |
| `js/chinh.js` | Áp số chỉnh từ ngoài, từ chối số sai kiểu |
| `js/su-kien.js` | Hàm duy nhất ghi hành vi người chơi, chỉ lưu trong máy |
| `js/chu/` | Chữ hiện trên màn hình, mỗi ngôn ngữ một tệp |
| `js/the.js` | Khung thẻ theo màu cấp |
| `js/sim.js` | Luật trận, bước cố định 1/60 giây, không dính tới hình ảnh |
| `js/quai-net.js`, `js/khoi-net.js` | Hình 19 loài quái và trùm nét vẽ mới (đang dùng) và khối dựng, tô bóng, viền của chúng |
| `js/hinh-quai.js` | Tạo hình quái và trùm; đầu tệp ghi cách đánh dấu phần nào cử động, phần nào chỉ hiện ở tinh anh và trùm |
| `js/hinh-quai-2.js` | Hình riêng của 14 loài quái và trùm từ màn 3 trở đi. Chỉ dựng khi trận cần tới |
| `js/huong-dan.js` | Hướng dẫn người mới: làm sáng một nút, nói một câu, trận đứng yên chờ. Mỗi câu hiện một lần |
| `js/sim-phu.js`, `chieu-phu.js` | Sáu nhân vật phụ thêm sau (mộc nhân, mực, gió, đàn, tên, độc): phần tính trận và phần hình |
| `js/day-leo.js` | Dây leo mọc từ đất quấn quanh từng con quái bị giữ mỗi lần Hồi Xuân |
| `js/scene.js`, `mobs.js`, `fx.js`, `paint.js`, `art.js` | Cảnh, quái, hiệu ứng, chất liệu, hình tạm trên thẻ |
| `js/nguoi-moi.js`, `js/nguoi/`, `du-lieu/nguoi/` | Nhân vật chính kiểu mới. `js/nguoi/` là bộ dựng chung chép từ luồng nhân vật, không sửa tay; chép bản mới xong thì chạy `python3 kiem-tra/noi-the-dung.py` |
| `js/the-dung.js`, `js/dai-sao.js` | Sáu thế đứng đổi qua lại khi ngắm nhân vật ở sảnh; dải sáng và quầng thần quang của mọi trang phục, rực theo phẩm chất (bảng `BAC`) |
| `js/do-net.js` | Hình sáu phi kiếm và ba pháp bảo nét vẽ mới, mỗi món hai lệnh vẽ (thân và viền mực) |
| `js/hero.js`, `look.js`, `draw.js`, `sword.js`, `kit.js`, `world.js` | Nhân vật, khuôn mặt, phi kiếm, bầu trời |
| `js/dong-tac.js`, `ngoai-hinh.js` | Bảng động tác ra chiêu dùng chung cho mọi nhân vật; kiểu tóc, màu tóc, trang phục và luật đặt tên |
| `js/nen.js` | Tranh nền sảnh và phòng tu luyện, đặt chỗ đứng trong tranh trùng chân nhân vật |
| `js/vong-kiem.js` | Vòng phi kiếm quanh nhân vật chính: vơi khi phóng, bay về thì đầy lại. Chỉ vẽ |
| `js/nhan-vat.js`, `phu.js`, `doi.js` | Danh sách nhân vật phụ và bậc hiếm; hình của họ trên tường; bảng chọn đội |
| `js/tam-ma.js` | Hình bản sao trong trận tâm ma. Cách nó đánh: `tamMaAI` trong `sim.js`; màn của nó: `manTamMa` trong `man.js` |
| `js/trang-bi.js`, `phap-bao.js`, `sach.js` | Bảng phi kiếm, pháp bảo, trang phục; mô hình và hình ra tay của pháp bảo; bảng bí tịch |
| `kiem-tra/ve-trang-bi.mjs` | Chụp lại ảnh phi kiếm và pháp bảo trong `tranh/trang-bi/` sau khi đổi mô hình |
| `kiem-tra/ve-chan-dung.mjs` | Vẽ lại chân dung tách nền trong `tranh/chan-dung/` cho đoạn đối thoại, chạy khi mẫu nhân vật đổi |
| `js/kieu-ve.js` | Công tắc nét vẽ mới của kỹ năng; đặt `false` để xem lại hình cũ |
| `js/phu-kien.js`, `kiem-tra/ve-trang-phuc.mjs` | Món gắn thêm của từng bộ trang phục; chụp lại ảnh trong `tranh/trang-phuc/` sau khi đổi mô hình |
| `kiem-tra/ve-nhan-vat.mjs`, `mau-nhan-vat.js` | Chụp sẵn mười hai nhân vật thành ảnh trong `tranh/nhan-vat/`. Đổi hình hoặc động tác thì chạy lại |
| `js/net-ve.js` | Nhận hình nét vẽ đường kiếm (bản thử, chỉ màn có cờ `ve`) |
| `js/lib/` | Three.js r187, giấy phép MIT |

## Thay tranh thẻ

Đặt tranh vào `game/tranh/` rồi điền đường dẫn trong `ART` ở `js/so-lieu.js`. Chỗ nào chưa có tranh thì game dùng hình 3D tạm.

## Kịch bản 30 màn
Dữ liệu nằm ở `du-lieu/` (quái, màn theo chương, luật chung, chữ tiếng Việt). Giải thích ở `docs/21-kich-ban-30-man.md`. Soát dữ liệu: `node kiem-tra/kich-ban.mjs`. Muốn thêm màn thì thêm vào tệp chương, không cần sửa mã.
