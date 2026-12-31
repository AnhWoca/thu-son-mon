# Phân Quang Kiếm Vũ, bản thiết kế 2 (mã kn-phan)

Bản chất không đổi: mỗi lần nhân vật bắn, kiếm chính tách ra các bóng kiếm tự tìm quái.
Bản này chỉ đổi **hình**. Giữ nguyên `n`, `k`, `boom` và nhịp bắn trong `tran-so-lieu.js`, nên sát thương và kết quả trận không đổi.

- `ban-nhap.html`: bản vẽ thử 2D. Mở bằng trình duyệt, gọi `draw(t)`. Đường bay (`bz`, `pos`, `ease`) và bảng số `L` dùng lại được.
- `ban-nhap-6-cap.mp4`, `.jpg`: phim và ảnh từ bản thử. Nhân vật và quái trong đó chỉ là hình thế chỗ.

## Điều rút ra từ 2016.mp4 (xem 4 hình mỗi giây, không nghe được tiếng)
1. Đợt sau rời tay khi đợt trước còn trên không, nên màn hình không lúc nào trống kiếm.
2. Kiếm mở ra gần chân nhân vật, đi gần như song song ở giữa đường, rồi khép vào quái: dáng hoa tulip.
3. Vệt dài và liền, lưỡi kiếm nhỏ nhưng luôn sáng hơn vệt.
4. Mỗi lần nâng, màu đổi hẳn và vệt dày hơn: ngọc, vàng chanh, cam vàng.
5. Nền nhạt và ít chi tiết, nên màu kiếm nổi lên.

## Bảng sáu cấp
"Bóng vẽ" là số bóng kiếm nhìn thấy mỗi lần bắn, khác với `n` tính sát thương. "Trên không" là số đo trong bản thử, gồm cả 5 kiếm chính.

| Cấp | Bóng vẽ | Trên không (trung bình) | Cỡ kiếm | Độ dài vệt (phần đường bay) | Nửa bề ngang vệt | Độ mở tối đa |
|---|---|---|---|---|---|---|
| 1 | 3 | 17 | 0,80 | 0,30 | 0,055 | 2,6 |
| 2 | 6 | 23 | 0,92 | 0,38 | 0,075 | 3,4 |
| 3 | 9 | 29 | 1,02 | 0,44 | 0,09 | 4,1 |
| 4 | 13 | 37 | 1,15 | 0,50 | 0,115 | 4,7 |
| 5 | 18 | 48 | 1,28 | 0,56 | 0,14 | 5,3 |
| Thức tỉnh | 16 | 43 | 1,75 | 0,62 | 0,17 | 5,6 |

| Cấp | Vệt sáng / đậm | Viền tối của kiếm | Nét riêng, không chỉ đổi màu |
|---|---|---|---|
| 1 | #cfe9e6 / #5fa9a6 | #2e6d70 | Kiếm kim mảnh, vệt mờ như khói bạc |
| 2 | #8fd0ff / #2f86f0 | #174a9c | Vệt dài hẳn, hoa mở rộng hơn |
| 3 | #c79bff / #7d3fe0 | #43208f | Vệt đôi: một sợi mảnh lượn quanh vệt chính; chớp trúng 6 cánh |
| 4 | #ffe45c / #f0ae00 | #8a5a00 | Thấy rõ thân và đốc kiếm, vệt rơi bụi vàng, trận tròn dưới chân, chớp trúng có vòng |
| 5 | #ffc13a / #f57a00 | #8c2a10 | Dày nhất, đốc kiếm đỏ #c4162a, bụi vàng gấp đôi |
| Thức tỉnh | #36d9b4 / #0b7f68 | #053f38 | Trở về màu ngọc gốc nhưng đậm; kiếm đặc, to, viền vàng trắng #fff0b8, đốc vàng; hai lớp, 8 kiếm ngoài mở rộng, 8 kiếm trong đi thẳng và chậm hơn 0,10 giây; trận kiếm ba vòng dưới chân; nổ to đúng tầm `boom` |

Kiếm chính luôn cùng màu với cấp Phân Quang, cỡ 0,85 lần, vệt hẹp 0,8 lần. Chưa có Phân Quang thì giữ màu ngọc hiện tại.

## Đường bay
- Đường cong bốn điểm trên mặt đất. P0 ở cạnh nhân vật, P1 mở sang bên và hơi về trước, P2 vẫn giữ độ mở ở khoảng 62% đường, P3 là quái đang nhắm (cập nhật mỗi khung hình). Độ cao đi 0,8 → 2,2 → 1,6 → 0,4.
- Kiếm bên trái nhắm quái bên trái, bên phải nhắm bên phải, chỉ áp dụng cho kiếm trang trí. Bản thử đầu không có luật này và vệt cắt chéo rối mắt.
- Khoảng 0,95 giây từ lúc rời tay tới lúc trúng, chậm lúc mở, nhanh dần lúc khép. Mỗi đợt rải trong 80% nhịp bắn.
- Kiếm **thật** phải theo phần mô phỏng: tiến độ = 1 − quãng còn lại / quãng ban đầu, để số sát thương hiện đúng lúc kiếm chạm. Quái chết giữa đường thì kiếm bay nốt tới chỗ cũ rồi tan.
- Kiếm **trang trí** (bóng vẽ trừ `n`) không gây sát thương, không hiện số, chớp trúng bằng nửa cỡ. Phải lấy số ngẫu nhiên riêng của phần hình, không dùng số ngẫu nhiên của `sim.js`.

## Vẽ
- Vệt phải cong theo đường bay. Tam giác thẳng gắn sau kiếm như hiện nay không ra dáng hoa. Gợi ý: một dải 12 đoạn dùng chung cho mọi kiếm, truyền bốn điểm và tiến độ, tính cong ngay trong shader; cả đàn chỉ thêm một lệnh vẽ.
- Hoà trộn thường, chỉ lõi mảnh ở giữa mới cộng sáng. Cộng sáng cả vệt sẽ cháy trắng trên nền nhạt.
- Thứ tự: trận dưới chân, vệt, kiếm, chớp trúng, số sát thương. Kiếm không che thanh máu trùm và vùng báo đòn.

| Mức đồ hoạ | Bóng vẽ | Đoạn mỗi vệt | Vệt đôi, bụi |
|---|---|---|---|
| Cao | 100% | 12 | Có |
| Vừa | 70% | 8 | Vệt đôi có, bụi một nửa |
| Thấp | 40%, không ít hơn `n` | 5 | Không |

Màu, cỡ kiếm và trận dưới chân giữ ở mọi mức, để máy yếu vẫn thấy mình lên cấp.

## Âm thanh
Một tiếng vút cho cả đợt, không phải mỗi kiếm một tiếng. Cấp càng cao tiếng càng dày và thấp. Chạm quái: tối đa 6 tiếng mỗi giây. Thức tỉnh thêm một tiếng chuông kiếm trầm đầu mỗi đợt.

## Màu cam ở cấp 5
Luật cũ là đỏ và cam chỉ dành cho đòn của quái. Nay đổi thành: **đỏ** dành cho đòn của quái, cam vàng được dùng cho kiếm cấp 5. Phân biệt bằng ba dấu: đòn quái nằm sát đất, có hoạ tiết răng và viền đậm; kiếm luôn bay lên và có lõi vàng. Đòn quái nào đang màu cam thì chuyển sang đỏ #d5283a. Nếu lúc chơi vẫn nhầm, đổi cấp 5 sang vàng đậm #e89a00.

Chỉ vệt kiếm đổi hẳn màu theo cấp. Sáu kỹ năng khác giữ màu gốc và đậm dần, để nhìn màu vẫn biết chiêu nào.

## Đạt khi
1. Che nhãn đi, xem ở cỡ điện thoại vẫn xếp đúng thứ tự sáu cấp.
2. Từ cấp 1, không khung hình nào trống kiếm khi còn quái trong tầm.
3. Vẫn thấy nhân vật, quái và vùng báo đòn ở cấp 5 và thức tỉnh.
4. Cùng hạt giống, kết quả trận giống hệt bản cũ và giống nhau ở ba mức đồ hoạ.
5. Đạt 30 hình/giây ở mức thấp, 60 ở mức vừa trong màn đo nặng nhất.

## Khác với thiết kế khi dựng trong game
Số đang dùng nằm ở bảng `CAP` trong `game/js/phan-quang.js`.
- Vệt rộng hơn khoảng một phần tư đến một phần ba, vì ở cỡ điện thoại vệt mảnh bị chìm vào nền. Độ xoè hẹp lại ở cấp cao để kiếm không ra khỏi mép màn.
- Kiếm nhỏ lúc rời tay rồi lớn dần, vì cấp 5 và thức tỉnh che mất nhân vật.
- Lưỡi kiếm cấp 5 ngả vàng ấm, chuôi vàng, chỉ phần đốc màu hồng ngọc, để màu đỏ vẫn là dấu hiệu nguy hiểm của địch.
- Tiếng chưa làm: thuộc việc thiết kế lại âm thanh, chờ chủ dự án chọn.
- Sửa lần hai: thức tỉnh có lưỡi ngọc sáng thay cho ngọc sẫm; vệt to và sáng ngay sau kiếm rồi nhọn dần; đổi mục tiêu thì kiếm lượn sang thay vì gãy góc; trận đồ nằm dưới chân và nhạt đi một nửa; vệt tan bớt gần nhân vật.

## Bản 3, theo góp ý của chủ dự án (27/12/2026)
Bảng số kiếm ở trên không còn dùng. Mỗi nhịp đánh phóng đúng 2, 4, 6, 8, 10 thanh theo cấp, thức tỉnh 14, chưa có kỹ năng thì 1. Mọi thanh nhìn thấy đều là kiếm thật có sát thương, không còn bóng trang trí. Cả đợt bay cùng lúc, xoè đều hai bên nên đếm được. Màu từng cấp giữ nguyên. Đã dùng luôn trong game từ 0.10.0. Kỹ năng băng thêm một kiếm băng, Kiếm Tâm thức tỉnh thêm một kiếm.

## Bản 4 (27/12/2026)
Cấp 1 đến 5 giữ nguyên. Thức tỉnh thêm hào quang thần khí và một kiếm chủ to ở giữa, là thanh nhân vật đang cưỡi. Xem [kn-nam-chieu.md](kn-nam-chieu.md).
