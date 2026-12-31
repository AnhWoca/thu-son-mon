# Bộ dựng người chung, kiểu mới cao vừa 

```js
import { taoNguoi, AN_KY, MAU_AN, MAU_TOC, DA, THANH, KIEU_MAT, KHUON, MAT_HOP } from './nguoi.js';
const n = await taoNguoi({ gioi: 'van', mauToc: MAU_TOC.bac, da: DA.su, mauMat: '#2f7fe0',
  an: { kieu: 'kiem-y', mau: 'kim' }, mat: { matTo: 60 }, kiem: false }, taoDongTac(), { duLieu: './du-lieu/nguoi' });
```
Chép `nguoi.js`, `nguoi/`, `du-lieu/` trong `ma-nguon/bo/ra/` và `LICENSE`. `three` để ngoài, dùng bản của game.

- `n.dat({ mauToc, da, mauMat, an, mat })`: đổi ngay, chỉ đổi mục có mặt trong lời gọi; `null` là về mặc định. `mat` phải đưa đủ các thanh muốn giữ, thanh thiếu về 50. `an.mau` nhận mã trong MAU_AN hoặc mã màu `#…`.
- `n.sit(true|false)`, `n.sitting`; `n.rise()` bay lên chừng 2,4 giây, dùng được cả khi ngồi. Đang ngồi thì `ra()` trả về false.
- `kiem: false`: kiếm riêng bị ẩn.
- `n.update(dt, t)` rồi `n.truocVe(camera, dt)` ngay trước khi vẽ, như bản trước. `n.bo()` để dỡ bỏ; sau đó muốn dùng lại thì gọi `taoNguoi` lần nữa.
- Mỗi giới chỉ hiện MỘT người một lúc: màu và khuôn mặt dùng chung trong tệp nam.js hoặc nu.js. Cần hai người cùng giới thì nạp tệp lần nữa với đuôi `?2`.
- Thanh chỉnh (0 tới 100, giữa 50): xem THANH trong nguoi.js, 17 thanh.
- `ao`: mã trong AO_MA (`goc bach tim xanh` và mười bộ `ao-…`), dùng ở taoNguoi hoặc `dat({ ao })`. Đổi bộ làm ngay, may lại lưới nên nên gọi khi người chơi bấm, không gọi mỗi khung hình. Màu chép từ `AO` của game; muốn đổi màu thì sửa `ma-nguon/bo/ao-bang.ts` rồi dựng lại.
- Đồ gắn thêm của mỗi bộ nặng từ vài nghìn tới khoảng 11.000 tam giác (Thiên Quang nặng nhất), cộng một quầng sáng và một lớp hạt nếu bộ có sáng.
- Trận Tâm Ma: `taoNguoi({ …, ban: 2, tamMa: true, mauMat: '#ff2a3a' })` là người thứ hai cùng giới, tối tím, mắt đỏ, màu tách hẳn bản 1. `dat({ tamMa: 0..1 })` để hiện dần. Tệp `nam.js?2`, `nu.js?2` là cùng một tệp nạp lần hai; sw.js cần bỏ qua phần sau dấu hỏi khi tra bộ nhớ đệm.
- `toc`: `duoi nua xoa bui` (danh sách TOC). Kiểu mặc định (nam duoi, nữ nua) nằm trong Hair.bin; ba kiểu kia là tệp `Hair-<kiểu>.bin`, khoảng 0,65 MB mỗi tệp, chỉ tải khi chọn. `await n.dat({ toc })` xong là tóc đã đổi; tải lỗi thì giữ tóc cũ và lời hứa báo lỗi. Xoã tóc thì mũ, trâm và hoa cài tự cất.
- `kieuMat`: dáng mắt chọn sẵn, bảy mã trong KIEU_MAT. `khuon`: khuôn mặt chọn sẵn, sáu mã mỗi giới trong KHUON (hàm, cằm, lông mày, mũi, miệng, má). `dat({ khuon: 'tron', kieuMat: 'tron' })` đổi ngay, không tải thêm tệp, không thêm tam giác. Hai mục độc lập, và cộng với 17 thanh `mat`: chọn mẫu xong vẫn kéo thanh được. `null` hoặc `goc` là mặt cũ.
- MAT_HOP: dáng mắt hợp với từng khuôn. Khi người chơi bấm một khuôn mặt thì đổi luôn cả dáng mắt này, sau đó họ đổi riêng mắt được.
- Hình nút (chụp sẵn, không nằm trong kho kỹ năng này): `anh-chon/khuon-<van|lan>-<mã>.webp` (176x176) và `anh-chon/mat-<van|lan>-<mã>.webp` (176x136).
- Tên hiển thị. Mắt: goc Mắt hạnh, phuong Mắt phượng, tron Mắt tròn, dao Mắt đào hoa, ho Mắt hồ ly, lanh Mắt lạnh, cup Mắt cụp hiền. Khuôn nữ: goc Trái xoan, tron Bầu bĩnh, vline Hồ mị, ngoc Cổ điển, hien Hiền dịu, sac Lạnh lùng. Khuôn nam: goc Tuấn tú, tron Thiếu niên, vuong Cương nghị, ngoc Thư sinh, hien Ôn hoà, sac Sát khí.
- Số của các mẫu nằm ở `ma-nguon/bo/mat-mau.ts`.
- Trang phục của nam có dáng riêng, cùng 14 mã: vai rộng, giáp vai, hộ uyển, đai bản to, áo tới gối, quần và ủng cao; không nơ, không dải lụa, không váy trong. Tử y, Nguyệt Hoa và Hồng Liên của nam dùng màu trầm hơn (MAU_NAM trong `ma-nguon/bo/ao0.ts`). Lúc ngồi, quần được thay bằng tấm vải trải như cũ. Dáng áo gốc sinh từ `ma-nguon/bo/nam-robe.py`, dựng lại cả chuỗi bằng `ma-nguon/bo/nuong.sh`; dáng từng bộ ở KIEU_NAM và hàm `giap` trong `ma-nguon/bo/ao0.ts`.
- Nướng lại tóc: `bash ma-nguon/bo/nuong-toc.sh`.

## Độ tuổi, râu, tóc bạc
- `n.dat({ tuoi, rau, bac })`, danh sách mã ở TUOI, RAU, BAC trong nguoi.js. Đổi ngay, không tải thêm tệp. Bỏ trống hoặc `goc` / `khong` / `goc` thì hình y hệt trước khi có ba mục này, nên bản lưu cũ chỉ cần ba giá trị mặc định đó.
- `tuoi`: thieu Thiếu niên, goc Thanh niên, trung Trung niên, lao Lão niên. Đổi cả nét mặt lẫn nếp nhăn, cộng với `khuon`, `kieuMat` và 17 thanh.
- `rau` (chỉ nam, nữ gọi thì bỏ qua, màn thiết kế nên ẩn mục này với nữ): khong Không râu, lun Lún phún, ria Ria mép, de Râu cằm, chom Ba chòm dài, quai Quai nón, tien Râu tiên ông.
- `bac`: goc Chưa bạc, diem Điểm bạc, ram Hoa râm, trang Bạc trắng, hoặc số 0..1. Đè lên mọi màu tóc; râu và lông mày bạc theo.
- Nặng thêm khi vẽ (tính cả viền): ria 1.700, de 3.900, chom 4.900, quai 11.000, tien 19.300 tam giác. Đổi râu mất khoảng 20 tới 40 ms trên máy thử, chưa đo trên điện thoại thật.
- Hình nút 176x176: `anh-chon/tuoi-<van|lan>-<mã>.webp`, `anh-chon/rau-van-<mã>.webp`, `anh-chon/bac-<van|lan>-<mã>.webp`.

## Mức nặng nên giữ
- Nhân vật chính: khoảng 65.000 tam giác cho cả người, 4 lưới (Face, Hair, Robe, Sword). Nét viền vẽ mỗi lưới thêm một lần nên lúc vẽ là gấp đôi.
- Nhân vật phụ nên chừng 25.000 tới 35.000 (Mặt 6.000, Tóc 9.000, Áo 18.000), dữ liệu dưới 1,2 MB mỗi người. Con số này là đề xuất, chưa đo trên điện thoại thật.
- Váy trong nhiều nếp: không kẻ viền (đã sửa trong toon.ts), nếu không sẽ có đốm đen.
