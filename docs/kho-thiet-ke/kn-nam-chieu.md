# Năm kỹ năng bản 2 và hào quang thức tỉnh

Mã duyệt: kn-loi, kn-lien, kn-suong, kn-luan, kn-chung (bản 2), kn-phan (bản 4). Mã nguồn: `game/js/chieu.js`, `game/js/hao-quang.js`, `game/js/phan-quang.js`. Chỉ đổi hình; số quái trúng, tầm và nhịp theo `sim.js`.

| Đếm được | 1 | 2 | 3 | 4 | 5 | Thức tỉnh |
|---|---|---|---|---|---|---|
| Dẫn Lôi: số quái bị sét | 2 | 3 | 4 | 5 | 6 | 9 |
| Bích Liên: kiếm vòng ngoài | 4 | 6 | 8 | 10 | 12 | 8 ngọc, 6 hồng, 1 thần kiếm vàng |
| Hàn Sương: gai băng | 2 | 4 | 6 | 8 | 10 | 12, 6 trụ băng |
| Hồi Phong: lưỡi mỗi bánh | 3 | 4 | 5 | 6 | 7 | 8 lam, 5 vàng |
| Kim Chung: độ đặc của chuông | 30% | 42% | 54% | 68% | 82% | 95% |

## Hào quang thức tỉnh
- Quan trọng nhất là **vũng tối ngả màu** dưới đất: nền trận sáng, không làm tối thì ánh sáng chìm.
- Thần kiếm không viền mực đen: lõi trắng, thân sáng, đốc cánh vàng. Mỗi chiêu một vật chính to, còn lại nhỏ hơn.
- Phân Quang và Hàn Sương dùng đúng mô hình phi kiếm nhân vật đang cưỡi làm vật chính.
- Chớp trúng là quầng và tia mảnh, không dùng hình sao đục.
- Mọi miếng sáng gộp ba lệnh vẽ, trộn alpha nhân sẵn nên vũng tối và cộng sáng chung một lệnh. Không có lớp hậu kỳ.
- Mức đồ hoạ thấp bỏ lửa linh khí, bụi, tia thứ hai. Chưa đo trên điện thoại thật; tốn nhất là diện tích tô chồng.

Chủ dự án chê bản thức tỉnh cũ là "phèn" nên hình mới đưa thẳng vào game từ 0.11.0. Muốn quay lại hình cũ của một kỹ năng thì bỏ mã của nó khỏi `DUNG_MOI` trong `chieu.js`.
