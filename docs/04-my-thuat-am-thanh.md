# Mỹ thuật và âm thanh

## Phong cách (đã chốt)
Chibi tu tiên như mô hình sưu tầm: tóc là vài khối lớn bóng mịn, mão cầu kỳ, mắt chi tiết, mày sắc, áo nhiều lớp bay nhẹ.

**Chủ dự án không thích:** cằm lẹm, kiếm dựng đứng dưới chân, nền không trôi, vòng kiếm to che nhân vật, cảnh trong trận trông sơ sài.

## Luật hình ảnh (đề xuất)
- **Đỏ và cam chỉ dành cho nguy hiểm.** Phe mình: ngọc, bạc, tím nhạt, lam, vàng kim.
- **Mỗi hệ một hình:** kiếm hình thoi, sét gấp khúc, băng sáu cánh, gió vòng cung, lửa lông vũ, âm thanh vòng tròn.
- **Mỗi chiêu ba nhịp:** tụ, đánh, tan. Chỉ nhịp đánh sáng nhất.
- **Đọc được trong một phần tư giây:** nhìn ảnh chụp trận đông nhất phải chỉ ngay được nhân vật, cổng, đòn sắp tới của trùm.
- Nền sáng thì tránh cộng sáng, vì hiệu ứng cháy trắng. Dùng viền đậm và lõi sáng nhỏ.

## Thẻ kỹ năng
Bố cục **đã chốt**: ba thẻ vàng đứng cạnh nhau, đầu vòm chứa tranh, thân kem chứa chữ. Chỉ lấy bố cục, không lấy hình của game mẫu. Game xếp ba lớp: khung, tranh, chữ. **Chữ không bao giờ nằm trong ảnh**, để tiếng Việt không sai dấu và dịch được.

## Đường đi của một tấm ảnh

1. Nhóm thiết kế viết yêu cầu trong `codex-anh/yeu-cau/`.
2. Codex vẽ theo từng đợt. Đợt 1 là mẫu phong cách.
3. Chủ dự án duyệt đợt 1. Từ đó các ảnh đã duyệt là chuẩn cho mọi ảnh sau.
4. Chạy `kiem-tra.py`: đúng cỡ, nền trong suốt, dung lượng.
5. Ghép vào game, xem ở cỡ điện thoại, rồi mới đánh dấu xong.

Danh sách đầy đủ và số lượng ảnh: `codex-anh/danh-sach-anh.md`.

## Giới hạn để máy chạy mượt (đề xuất)

| Thứ | Giới hạn trong trận | Bản thử hiện tại |
| --- | --- | --- |
| Lệnh vẽ mỗi khung hình | 120 | 80 đến 110 |
| Tam giác | 250.000 | 175.000 đến 230.000 |
| Quái cùng lúc | 60 | 60 |
| Hạt hiệu ứng | 300 | Chưa đo lại |
| Tải lần đầu | 15 MB | Chưa đo |

Nhân vật ở trang xem riêng nặng 420.000 đến 490.000 tam giác, nên trong trận phải dùng bản lưới nhẹ. Bốn đệ tử sau này gần như không còn chỗ trong giới hạn trên, vì vậy cần bản nhân vật nhẹ riêng (việc `MT-06`).

## Âm thanh
- Chủ dự án chọn ngày 27/12/2026: trang chủ Shenxian, tu luyện Taohua, đánh quái Wuxia, đánh trùm Wuxia3, đều của PeriTune, CC BY 4.0. Bốn bản vòng một (Sơn môn, Linh khí, Trống trận, Quyết chiến) đã bỏ khỏi game.
- Hai thanh âm lượng riêng cho nhạc nền và hiệu ứng, từ tắt tới 100, mặc định 70. Có ở Cài đặt và màn tạm dừng.
- Tiếng chiêu lấy nốt cùng âm giai với nhạc.
- Tối đa bốn tiếng trúng đòn cùng lúc.
- **Cách làm:** nhạc và tiếng dựng từ mẫu nhạc cụ thật CC0 trong `am-thanh/`. Mỗi chiêu một dáng tiếng riêng, nhạc tự hạ khi có chiêu lớn, tiếng kiếm bay và trúng đòn bị giới hạn nhịp để không lấn kỹ năng.
- Nếu sau này thuê hoặc mua nhạc: lưu giấy phép vào `docs/ban-quyen.md`.

## Sổ bản quyền
Mỗi tài sản không tự làm bằng code phải có một dòng trong [ban-quyen.md](ban-quyen.md): tệp, nguồn, công cụ, ngày, giấy phép.

## Dễ dùng cho mọi người (đề xuất)
- **Một tay, ngón cái:** mọi nút hay bấm nằm ở nửa dưới màn hình. Vùng bấm tối thiểu 44 điểm.
- **Tránh tai thỏ và thanh điều hướng:** giao diện nằm trong vùng an toàn của máy.
- **Cỡ chữ:** chữ nhỏ nhất vẫn đọc được trên máy 5,5 inch; có mục phóng chữ trong Cài đặt.
- **Không chỉ dựa vào màu:** nguy hiểm luôn có thêm hình dạng hoặc biểu tượng, để người mù màu đỏ lục vẫn nhận ra.
- **Giảm chớp sáng và rung màn hình:** có công tắc trong Cài đặt. Không có hiệu ứng nháy nhanh toàn màn hình.
- **Rung máy** nhẹ khi trúng đòn lớn, tắt được.
- **Chơi không cần tiếng:** mọi báo hiệu bằng âm thanh đều có báo hiệu bằng hình.
- **Pin và nhiệt:** có chế độ tiết kiệm (30 hình mỗi giây, giảm hiệu ứng); game tự dừng khi chuyển sang app khác.
- **Tạm dừng bất cứ lúc nào**, và trận tự tạm dừng khi có cuộc gọi đến.
