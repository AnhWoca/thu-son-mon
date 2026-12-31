# Bản thử vẽ đường kiếm: mô tả để dựng

> **Đã dựng ở bản 0.14.0.** Số thật nằm ở `VE` trong `game/js/tran-so-lieu.js`, khác bản mô tả ở ba chỗ sau khi đo: `he` 1,4 (mô tả 0,5), máy tự vẽ khi trúng từ 3 con (mô tả 5), và màn có vẽ thì quái dày máu hơn 1,2 lần.
>
> | Máy chơi màn 5, 40 trận | Thua / 1 / 2 / 3 sao | Cổng còn | Hạ trùm | Phần sát thương của nét vẽ |
> | --- | --- | --- | --- | --- |
> | Tắt phần vẽ (quái như thường) | 3 / 0 / 40 / 57% | 69% | 38 giây | 0% |
> | Bật, máy tự vẽ | 8 / 5 / 33 / 55% | 65% | 38 giây | 8% |
> | Bật, vẽ khéo | 3 / 0 / 23 / 75% | 77% | 41 giây | 15% |
> | Bật mà không ai vẽ | 23 / 15 / 33 / 30% | 44% | 47 giây | 0% |
>
> Vẽ khéo còn nhiều máu cổng hơn máy tự vẽ khoảng 18%, đúng mức mong muốn. Hạ trùm không nhanh hơn, vì vòng giữ chân quái thường chứ ít hại trùm. Phần sát thương của nét do máy vẽ thấp hơn mức 15 đến 25% đã đề ra; tăng nữa thì trận quá dễ.

Chủ dự án duyệt ngày 27/12/2026 (điểm 4 trong danh sách 12 điểm): làm thử ở **một màn**, vẫn giữ tự động, không thích thì bỏ. Mọi con số dưới đây là đề xuất của Claude, chưa đo. Hình minh hoạ: `ve-kiem.jpg` cùng thư mục. Đối chiếu với mã 0.12.0.

## Phạm vi
- Chỉ bật ở **màn 5**, bằng cờ `ve: true` trong tệp màn. Các màn khác giữ y như cũ.
- Hai hình: nét thẳng và vòng kín. Nét cong khác vẫn đánh, không có hiệu ứng thêm.
- Có công tắc "Vẽ đường kiếm" trong Cài đặt, mặc định bật, để so cùng một màn khi có và không có.
- Chưa làm: hệ theo đệ tử, thẻ nâng cấp nét vẽ, hình thứ ba. Chỉ làm khi bản thử đạt. Để sẵn trường `tu` (nét bắt đầu từ ai), hiện luôn là nhân vật chính.

## Vẽ và dời nhân vật dùng chung màn hình
Hiện nay kéo ở đâu cũng là dời nhân vật. Ở màn thử, phân theo chỗ chạm đầu tiên:

| Chạm đầu ở | Rồi | Kết quả |
| --- | --- | --- |
| Trên sân, phía trên tường (z < -0,5) | kéo hướng nào cũng được | Vẽ |
| Trên tường hoặc thấp hơn | 24 điểm ảnh đầu đi ngang nhiều hơn đi lên | Dời nhân vật như cũ |
| Trên tường hoặc thấp hơn | 24 điểm ảnh đầu đi lên nhiều hơn đi ngang | Vẽ, tính từ nhân vật |

- Đã chọn vẽ hay dời thì giữ nguyên tới khi nhấc tay. Ngón thứ hai bị bỏ qua.
- Kiếm ý chưa đầy mà vẽ: không làm gì, vòng kiếm ý rung nhẹ. Không chuyển sang dời nhân vật, vì sẽ khó đoán.
- Nét dài dưới 3 đơn vị, hoặc trình duyệt huỷ chạm (`pointercancel`): bỏ nét, không mất kiếm ý.
- Các nút bên phải, bảng chọn thẻ và tạm dừng luôn được ưu tiên. Bảng chọn thẻ hiện giữa lúc đang vẽ thì bỏ nét.
- Nét luôn nối từ nhân vật tới điểm đầu tiên người chơi vẽ.

## Kiếm ý (thanh nạp cho nét vẽ)
- Đầy sau 8 giây, vào trận có sẵn một nửa. Tách khỏi chiêu cuối, chiêu cuối không đổi.
- Hiện bằng một vòng sáng quanh nhân vật, không thêm nút.
- Đang vẽ thì trận chạy ở 0,25 lần tốc độ đang chọn, tối đa 1,6 giây thật, hết giờ thì tự chốt nét.
- Làm chậm ở `tran.js` (nhân vào phần cộng `acc`), **không** đụng `TICK` hay `sim.js`.

## Phần tính trận
- Thêm lệnh `ve(diem)` cạnh `move`, `ult`. `diem` là danh sách `[x, z]` trên mặt sân, làm tròn 0,1. Lệnh chạy ở bước lúc nhấc tay.
- `sim.js` tự chuẩn hoá: kẹp x trong ±3,6 và z từ -22 tới 0,6; chia lại mỗi 0,4 đơn vị; cắt ở độ dài 26. Dùng hàm trong `toan.js`, không dùng `Math.random`.
- Thêm `ve` vào `lam` trong `kiem-tra/may-choi.mjs` để bản ghi trận phát lại được.
- 12 thanh kiếm bay nối đuôi, cách nhau 0,04 giây, tốc độ 26. Kiếm đi theo nét, không đuổi quái, không cộng vào `m.due`.
- Mỗi quái cách nét dưới 0,55 (cộng nửa bán kính của nó) trúng nhiều nhất 3 đòn mỗi nét.
- Mỗi đòn gọi `hurt(m, he, 've')`, để giáp và chí mạng tính như luật chung. `he = 0,5 x (1 + 0,12 x số thẻ đã chọn)`.

| Hình | Nhận ra khi | Hiệu ứng |
| --- | --- | --- |
| Vòng kín (xét trước) | Nét cắt chính nó, hoặc điểm cuối cách một điểm cũ dưới 1,2 (không tính 3 đơn vị cuối), và diện tích từ 4 trở lên | Quái trong vòng đứng yên 2 giây. Trùm chỉ chậm 30%. Bên trong nhận một đòn hệ số 0,8 khi vòng khép |
| Nét thẳng | Khoảng cách hai đầu chia độ dài từ 0,9 trở lên | Mỗi đòn mạnh hơn 1,4 lần |
| Còn lại | | Đòn cơ bản |

Diện tích và khoảng cách chỉ xét phần người chơi vẽ, không tính đoạn nối từ nhân vật. Quái đang chui đất và trùm đang ra mắt không dính.

**Tự động:** khi nút Tự động đang bật và kiếm ý đã đầy 2 giây mà người chơi chưa vẽ, máy vẽ một nét thẳng từ nhân vật, chọn trong 9 góc cố định góc trúng nhiều quái nhất, cần ít nhất 5 con hoặc có trùm. Máy không vẽ vòng. Người chơi vẽ được cả khi Tự động đang bật.

## Hình, tiếng, chữ
- Kiếm bay theo nét là đúng thanh đang trang bị. Vệt dùng màu cấp Phân Quang hiện tại. Không dùng đỏ hay cam, hai màu đó dành cho nguy hiểm.
- Lúc vẽ hiện dải sáng mảnh. Khép vòng được thì dải sáng lên ngay trước khi nhấc tay, để người chơi biết.
- Dùng lại vệt kiếm và tiếng có sẵn. Mức đồ hoạ thấp chỉ giảm hình, không đổi luật.
- Lần đầu đầy kiếm ý: bàn tay mờ vẽ mẫu một nét thẳng, lần sau một vòng, mỗi hình chỉ hiện một lần. Chữ để trong tệp ngôn ngữ.

## Kiểm bằng máy trước khi giao
Máy tự chơi màn 5, cùng bộ seed cho cả ba kiểu, ít nhất 40 trận mỗi kiểu:

1. Không vẽ: vẫn thắng được màn.
2. Để máy vẽ.
3. Vẽ khéo: máy thử thêm vòng quanh chỗ đông nhất, chọn cái lợi hơn.

- Kiểu 2: nét vẽ chiếm 15 đến 25% tổng sát thương. Lệch thì chỉnh hệ số 0,5.
- Kiểu 3: hơn kiểu 2 khoảng 10 đến 20%, đo bằng máu cổng còn lại và thời gian hạ trùm. Hơn quá nhiều thì người thích tự động bị thiệt.
- Cùng seed, cùng nét thì cùng dấu vân tay ở mọi tốc độ. Màn không có cờ `ve` phải ra kết quả y như trước khi thêm.

## Chấm bản thử với người thật
**Ai:** chủ dự án và 3 đến 5 người quen, mỗi người 5 trận màn 5. Không nhắc họ phải vẽ.

**Ghi thêm vào sự kiện `het_tran`** (cập nhật cả `DANH_MUC` và docs/17): `ve_day` số lần kiếm ý đầy, `ve_tay` số nét vẽ tay, `ve_may` số nét máy vẽ, `ve_vong` số vòng kín vẽ tay, `ve_huy` số nét bị bỏ.

| Xem gì | Đạt | Không đạt |
| --- | --- | --- |
| Còn muốn vẽ ở trận thứ 5 (`ve_tay` / `ve_day`) | Quá nửa số người còn từ 50% | Quá nửa số người dưới 25% |
| Hỏi "bỏ phần vẽ đi thì sao?" | Quá nửa muốn giữ | Quá nửa thấy bỏ cũng được |
| Vẽ nhầm thành dời hoặc ngược lại (hỏi và quan sát) | Nhiều nhất 1 lần mỗi trận | Từ 3 lần mỗi trận |
| Độ mượt trên một máy phổ thông, bật so với tắt | Giảm không quá 3 hình mỗi giây | Giảm hơn 10% |

- **Đạt cả bốn:** giữ, rồi làm nét theo hệ của đệ tử và mở ra các màn khác.
- **Hai dòng đầu không đạt:** tắt cờ, gỡ phần vẽ. Không sửa đi sửa lại, vì lỗi nằm ở chỗ không vui.
- **Ở giữa, hoặc chỉ hai dòng sau không đạt:** sửa một vòng rồi thử lại một lần, sau đó quyết.

Chủ dự án là người quyết cuối cùng. Bốn, năm người chỉ cho biết có đáng làm tiếp hay không, chưa chứng minh game sẽ giữ được người chơi.
