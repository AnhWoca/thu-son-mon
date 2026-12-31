# Vóc chibi nhẹ và trang phục tu tiên

Số lấy từ hai nhân vật đã dựng: Vân Kiếm (`ma-nguon/nam`) và Nguyệt Lan (`ma-nguon/nu`).

## Vóc người

Dựng mọi thứ ở vóc cao rồi mới co lại lúc nạp (`Shape` trong `models/rig.ts`, áp dụng trong `page.ts`). Một bộ dữ liệu nhờ đó ra nhiều chiều cao, và động tác cũ dùng lại được vì góc khớp không đổi.

| Mức | Chân còn | Đầu | Bàn tay | Cánh tay | Cao chừng |
|---|---|---|---|---|---|
| Cao vừa | 0,72 | 1,34 | 1,12 | 0,94 | 4,6 đầu |
| Thấp hơn | 0,56 | 1,62 | 1,22 | 0,88 | 3,7 đầu |

- Bàn chân (dưới 0,15 m) giữ nguyên, chỉ co đoạn từ 0,15 m tới hông 0,90 m. Phần trên hông hạ xuống nguyên khối. Tay và tay áo chỉ hạ, không co.
- Đường đi của hông trong động tác co cùng tỉ lệ với chân.
- Đầu to đẩy lọn tóc mai ra xa ngực: kéo khớp của lọn về sát người và cho ngắn lại, bỏ phần bám ngực (`lies`).

## Trang phục

Làm cho ra Trung Hoa, tránh thành kimono:

- Cổ chéo hai lớp, vạt trái đè vạt phải, nẹp cổ sẫm thêu mây cuộn.
- Áo ngoài mở vạt trước, để lộ váy trong màu sáng, gấu loang màu.
- Tay áo rộng dần từ khuỷu, miệng tay cắt xéo.
- Đai **mỏng** (chừng 7 đến 8 cm), khoá ngọc và thẻ khảm. Đai dày có ô trám trông như obi.
- Ngọc bội có tua, dây lụa buông. Nữ thêm dải lụa khoác tay.
- Hoa văn: mây lành, mây cuộn, hoa mai.
- Nam: đuôi ngựa cao, quan ngọc, trâm ngang có tua. Nữ: búi có vòng cuốn, quan sen, hoa và bộ dao.

## Dáng áo riêng cho nam

Áp dụng cho cả trang phục làm sau này (C91). Chủ dự án chê dáng áo dùng chung làm nam trông như nữ. Dùng chung mã và màu, nhưng cắt khác:

| | Nam | Nữ |
|---|---|---|
| Vai | rộng hơn (xương bắp tay ×1,13), giáp vai xếp lớp | xuôi, cánh hoa hoặc để trơn |
| Tay áo | tới khuỷu, cẳng tay có hộ uyển | rộng, dài, cắt xéo |
| Đai | bản to, khoá vuông, không nơ | mỏng, có nơ và dây lụa |
| Thân dưới | áo thẳng tới gối, một tà giữa, quần nhét ủng cao | váy trong nhiều nếp, xoè |
| Màu | bộ tím, hồng chuyển sang chàm, đỏ rượu | giữ màu tươi |
| Tóc | lọn mai ngắn, trâm gọn không tua | lọn mai dài, hoa cài |

Các số nằm ở `ma-nguon/bo/nam-robe.py` (dáng gốc), `KIEU_NAM`, `MAU_NAM` và `giap()` trong `ma-nguon/bo/ao0.ts` (từng bộ), `NAM_VAI` trong `duoi0.ts`. Trang phục phẩm chất thấp thì ít đồ gắn, màu nhạt hơn bộ cao.

## Lỗi hay gặp

- Tấm vải quay mặt vào trong thì lốm đốm đen: kiểm chiều bằng `outward()`.
- Gốc đuôi ngựa phải nằm sát sọ, nhìn từ bên cạnh để kiểm.
- Vai áo theo hẳn cánh tay thì nhàu khi giơ tay: chia nửa cho xương đòn.
- Thu nhỏ về cỡ trong trận và nhìn từ sau lưng trước khi chốt.
