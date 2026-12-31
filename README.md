# Thủ Sơn Môn

Game thủ thành tu tiên 3D cho điện thoại, màn hình dọc, chạy trên trình duyệt. Người chơi giữ cổng tông môn bằng phi kiếm, chọn kỹ năng giữa trận, rồi tu luyện để mạnh lên. Nhân vật, quái, phi kiếm và thần thú đều dựng bằng code với Three.js. Tên game là tên tạm, bản hiện tại là 0.47.0, còn đang phát triển.

## Chạy thử

Trên Windows: bấm đúp `chay-game.bat`. Máy khác cần Python 3:

    cd game
    python3 -m http.server 8000

Rồi mở http://localhost:8000.

## Skill tạo nhân vật

Thư mục [.claude/skills/tao-nhan-vat-tu-tien](.claude/skills/tao-nhan-vat-tu-tien) là bộ hướng dẫn kèm mã nguồn để Claude hoặc Codex dựng nhân vật người 3D bằng code: nét vẽ anime, vóc chibi nhẹ, trang phục tu tiên nam và nữ. Muốn dùng ở dự án khác thì chép cả thư mục vào `.claude/skills/` của dự án đó.

Bộ này chỉnh từ skill `anime-character-in-code` của [andrewtdiz/anime-pilot](https://github.com/andrewtdiz/anime-pilot), giấy phép MIT, © 2026 Andrew DiZenzo. Giữ tệp `LICENSE` đi kèm khi chép.

## Trong kho có gì

| Thư mục | Nội dung |
| --- | --- |
| [game/](game/README.md) | Mã game, cách chạy, cách kiểm tra |
| [.claude/skills/tao-nhan-vat-tu-tien/](.claude/skills/tao-nhan-vat-tu-tien/SKILL.md) | Skill tạo nhân vật và mã nguồn của nó |
| [quan-ly/](quan-ly/README.md) | Trang chỉnh số của game; các bảng thống kê là số giả |
| [codex-anh/](codex-anh/) | Yêu cầu vẽ cho Codex và tranh đã vẽ |
| [am-thanh/](am-thanh/README.md) | Mã soạn nhạc và ghép tiếng |
| [docs/](docs/) | Cốt truyện, mỹ thuật, kiểm thử, kịch bản 30 màn, thuật ngữ, sổ bản quyền |

## Bản quyền

Nguồn và giấy phép của từng phần lấy từ bên ngoài nằm ở [docs/ban-quyen.md](docs/ban-quyen.md). Nhạc trong game: Shenxian, Taohua, Wuxia, Wuxia3 của [PeriTune](https://peritune.com/), CC BY 4.0, có chỉnh sửa. Three.js: MIT. Phông chữ: OFL. Phần còn lại của game chưa kèm giấy phép dùng lại.
