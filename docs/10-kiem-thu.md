# Kiểm thử

## Mức lỗi

| Mức | Ví dụ | Xử lý |
| --- | --- | --- |
| **A** | Mất dữ liệu, sai tiền, không vào được game | Dừng mọi việc để sửa |
| **B** | Kẹt trận, văng app, không qua được màn | Sửa trước khi ra bản |
| **C** | Sai số liệu, hình lỗi thấy rõ | Sửa trong mốc |
| **D** | Lệch vài điểm ảnh, câu chữ | Gom lại sửa sau |

Báo lỗi theo mẫu. Không tái hiện được thì ghi máy, phiên bản và seed trận.

## Máy tự kiểm (mỗi lần ghép mã)
Cách chạy và đọc kết quả: [game/kiem-tra/README.md](../game/kiem-tra/README.md).

- Cùng seed và cùng thao tác cho cùng kết quả ở 1x, 1,5x, 2x.
- Máy tự chơi mỗi màn 50 trận, hai kiểu: không chiêu cuối và có chiêu cuối.
- Bản lưu của mọi phiên bản cũ mở được.
- Mọi bí kíp có đủ tên, mô tả, ba bậc và ảnh.
- Từ M3: gửi trùng một yêu cầu không cộng tiền hai lần.

**Khoảng thắng mong muốn khi chơi có chiêu cuối (Claude chọn):** màn 1 đến 2 từ 95%; màn 3 và ba màn đầu mỗi chương từ 80%; màn 5 của chương 65% đến 88%; màn trùm chương 50% đến 75%; còn lại 70% đến 92%. Trùm màn đánh 20 đến 30 giây, trùm chương 45 đến 60 giây.

## Tăng máu quái để bù tốc độ chậm, bản 0.44.0 (28/12/2026)
Máy tự chơi 40 trận mỗi màn với quái chậm 30% và máu mới. Trung bình 3 sao 82%, thua 5%. Ba màn đầu cố ý để dễ. Chưa có người thật chơi.

| Màn | Máu quái | Máu trùm | Thua | 3 sao | Đích 3 sao |
| --- | --- | --- | --- | --- | --- |
| 1 | 1.65 | 1.81 | 0% | 100% | 94% |
| 2 | 3.29 | 3.1 | 0% | 100% | 94% |
| 3 | 4 | 3.5 | 0% | 98% | 94% |
| 4 | 6.2 | 4.2 | 5% | 80% | 78% |
| 5 | 3.25 | 10.86 | 8% | 73% | 72% |
| 6 | 6.48 | 4.64 | 3% | 85% | 78% |
| 7 | 7.2 | 5.02 | 13% | 83% | 78% |
| 8 | 5.95 | 5.42 | 5% | 78% | 78% |
| 9 | 4.14 | 5.83 | 5% | 83% | 78% |
| 10 | 6.4 | 4.16 | 10% | 78% | 62% |
| 11 | 8.85 | 7 | 3% | 85% | 85% |
| 12 | 5.86 | 7.98 | 0% | 88% | 85% |
| 13 | 9.71 | 6.38 | 5% | 83% | 85% |
| 14 | 5.35 | 8.61 | 0% | 90% | 78% |
| 15 | 7.29 | 5.5 | 8% | 73% | 72% |
| 16 | 4.08 | 8.58 | 0% | 95% | 78% |
| 17 | 5.26 | 10.01 | 5% | 75% | 78% |
| 18 | 7.48 | 8.21 | 5% | 70% | 78% |
| 19 | 6.16 | 8.43 | 3% | 70% | 78% |
| 20 | 2.72 | 3.77 | 0% | 90% | 62% |
| 21 | 10.44 | 8.42 | 3% | 93% | 85% |
| 22 | 6.86 | 9.24 | 3% | 93% | 85% |
| 23 | 6.56 | 4.64 | 8% | 75% | 85% |
| 24 | 10.01 | 11.4 | 18% | 75% | 78% |
| 25 | 6.28 | 4.91 | 5% | 60% | 72% |
| 26 | 8.46 | 8.32 | 8% | 80% | 78% |
| 27 | 6.53 | 5.17 | 13% | 80% | 78% |
| 28 | 9.23 | 11.08 | 10% | 75% | 78% |
| 29 | 7.44 | 10.76 | 0% | 93% | 78% |
| 30 | 7.8 | 2.85 | 5% | 57% | 62% |

## Quái chậm lại 30%, bản 0.43.0 (28/12/2026)
Máy tự chơi 24 trận mỗi màn, trước và sau khi đặt `CFG.quaiToc` 0,7. Các số khác giữ nguyên. Game dễ hơn rõ: chưa chỉnh máu quái để bù, chờ chủ dự án chọn.

| Màn | 3 sao trước | 3 sao sau | Đích 3 sao | Thua trước | Thua sau |
| --- | --- | --- | --- | --- | --- |
| 1 | 100% | 100% | 94% | 0% | 0% |
| 2 | 100% | 100% | 94% | 0% | 0% |
| 3 | 96% | 100% | 94% | 4% | 0% |
| 4 | 92% | 100% | 78% | 0% | 0% |
| 5 | 79% | 100% | 72% | 4% | 0% |
| 6 | 83% | 96% | 78% | 0% | 0% |
| 7 | 83% | 96% | 78% | 4% | 4% |
| 8 | 92% | 96% | 78% | 8% | 0% |
| 9 | 92% | 100% | 78% | 0% | 0% |
| 10 | 88% | 100% | 62% | 4% | 0% |
| 11 | 88% | 100% | 85% | 4% | 0% |
| 12 | 96% | 96% | 85% | 0% | 0% |
| 13 | 92% | 100% | 85% | 4% | 0% |
| 14 | 75% | 96% | 78% | 0% | 0% |
| 15 | 92% | 92% | 72% | 4% | 0% |
| 16 | 96% | 100% | 78% | 0% | 0% |
| 17 | 79% | 96% | 78% | 8% | 0% |
| 18 | 88% | 100% | 78% | 0% | 0% |
| 19 | 75% | 100% | 78% | 0% | 0% |
| 20 | 79% | 96% | 62% | 0% | 0% |
| 21 | 96% | 100% | 85% | 0% | 0% |
| 22 | 88% | 100% | 85% | 0% | 0% |
| 23 | 71% | 88% | 85% | 8% | 0% |
| 24 | 92% | 100% | 78% | 4% | 0% |
| 25 | 71% | 88% | 72% | 4% | 0% |
| 26 | 83% | 100% | 78% | 8% | 0% |
| 27 | 83% | 96% | 78% | 8% | 4% |
| 28 | 92% | 100% | 78% | 4% | 0% |
| 29 | 79% | 92% | 78% | 8% | 0% |
| 30 | 63% | 96% | 62% | 0% | 0% |

## Đủ 30 màn, bản 0.34.0 (27/12/2026)
Máy tự chơi 40 trận mỗi màn, sai số chừng 12 điểm phần trăm. Đội tặng sẵn 1 sao, cảnh giới và nâng cấp như người đánh mỗi màn 1,5 lần, không có đồ quay được, không thần thú. Trùm đi bộ từ mép trên xuống. Chạy lại: `node kiem-tra/can-man.mjs --man 1-30 --do --tran 40`; tìm số mới thì bỏ `--do`.

| Màn | Máu quái | Máu trùm | Sát thương | Thua | 1 sao | 2 sao | 3 sao | Đích 3 sao | Trùm (giây) | Cả màn (giây) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1.32 | 1.81 | 0.6 | 0% | 0% | 0% | 100% | 94% | 14 | 145 |
| 2 | 2.3 | 3.1 | 0.62 | 0% | 0% | 0% | 100% | 94% | 18 | 149 |
| 3 | 2.8 | 3.5 | 0.65 | 3% | 0% | 0% | 98% | 94% | 19 | 149 |
| 4 | 4 | 4.2 | 0.68 | 0% | 0% | 10% | 90% | 78% | 23 | 173 |
| 5 | 2.27 | 10.86 | 0.7 | 3% | 8% | 15% | 75% | 72% | 34 | 182 |
| 6 | 5.48 | 5.96 | 0.72 | 3% | 3% | 8% | 88% | 78% | 26 | 176 |
| 7 | 5.8 | 6.01 | 0.75 | 5% | 5% | 5% | 85% | 78% | 25 | 172 |
| 8 | 4.59 | 6.88 | 0.78 | 5% | 0% | 5% | 90% | 78% | 25 | 172 |
| 9 | 3.18 | 7.34 | 0.8 | 5% | 8% | 5% | 83% | 78% | 25 | 174 |
| 10 | 4.6 | 4.3 | 0.82 | 8% | 3% | 5% | 85% | 62% | 49 | 225 |
| 11 | 6.19 | 7 | 0.85 | 3% | 0% | 8% | 90% | 85% | 25 | 188 |
| 12 | 4.1 | 7.98 | 0.88 | 0% | 0% | 8% | 93% | 85% | 24 | 182 |
| 13 | 7.07 | 8.27 | 0.9 | 3% | 0% | 3% | 95% | 85% | 25 | 179 |
| 14 | 3.74 | 8.61 | 0.93 | 0% | 5% | 25% | 70% | 78% | 27 | 191 |
| 15 | 5.1 | 5.5 | 0.95 | 3% | 3% | 8% | 88% | 72% | 33 | 190 |
| 16 | 2.85 | 8.58 | 0.97 | 0% | 0% | 15% | 85% | 78% | 26 | 191 |
| 17 | 3.68 | 10.01 | 1 | 5% | 0% | 13% | 83% | 78% | 25 | 184 |
| 18 | 5.23 | 8.21 | 1.02 | 0% | 0% | 13% | 88% | 78% | 25 | 192 |
| 19 | 3.87 | 10.04 | 1.05 | 0% | 0% | 25% | 75% | 78% | 25 | 186 |
| 20 | 1.9 | 3.77 | 1.07 | 0% | 3% | 15% | 83% | 62% | 50 | 213 |
| 21 | 8.99 | 10.69 | 1.1 | 5% | 3% | 3% | 90% | 85% | 24 | 190 |
| 22 | 5.36 | 10.91 | 1.12 | 0% | 3% | 13% | 85% | 85% | 24 | 192 |
| 23 | 5.35 | 7.99 | 1.15 | 8% | 3% | 13% | 78% | 85% | 27 | 195 |
| 24 | 7 | 11.4 | 1.18 | 5% | 3% | 8% | 85% | 78% | 24 | 191 |
| 25 | 5.3 | 6.11 | 1.2 | 5% | 8% | 18% | 70% | 72% | 36 | 202 |
| 26 | 6.93 | 10.67 | 1.23 | 8% | 3% | 8% | 83% | 78% | 26 | 191 |
| 27 | 5.55 | 9.51 | 1.25 | 5% | 8% | 3% | 85% | 78% | 28 | 196 |
| 28 | 7.03 | 14.23 | 1.27 | 5% | 3% | 3% | 90% | 78% | 26 | 191 |
| 29 | 6.39 | 13.01 | 1.3 | 8% | 8% | 10% | 75% | 78% | 24 | 187 |
| 30 | 6.03 | 3.29 | 1.33 | 0% | 5% | 30% | 65% | 62% | 49 | 224 |

- Đội 3 sao thì vẫn không quá dễ: màn 20 (có thêm Bạch Hổ) và màn 30 đều đạt 3 sao khoảng 75% (24 trận, đo trước khi đổi cách trùm vào sân).
- Đội chỉ hai người hoặc toàn người đánh xa khó hơn rõ: ở màn 10 thua 38% đến 56% khi máu quái còn cao hơn số đã chốt 11%, chưa đo lại.
- Người thật chơi kém đều tay hơn máy nên sẽ khó hơn bảng này.

## Sau khi mọi kỹ năng nhỏ đi 30%, bản 0.28.0 (27/12/2026)
Máy tự chơi 40 trận mỗi đội (màn 5: 30 trận), có chiêu cuối. Chưa chỉnh số thì màn 10 đội tặng sẵn thua 40%, nên kỹ năng theo vùng được tăng sức và máu quái màn 5, 10 giảm.

| Màn | Đội | Thua | 3 sao | Trước khi thu nhỏ (thua / 3 sao) |
| --- | --- | --- | --- | --- |
| 1 | đội tặng sẵn; đội toàn người mới | 0% | 100% | 0% / 100% |
| 5 | bốn người tặng sẵn | 0% | 83% | 0% / 70% |
| 5 | mộc nhân, mực, gió, tên | 7% | 80% | 7% / 87% |
| 10 | bốn người tặng sẵn | 15% | 80% | 5% / 78% |
| 10 | mộc nhân, mực, gió, tên | 3% | 70% | 0% / 68% |
| 10 | đàn, tên, độc, mộc nhân | 3% | 78% | 3% / 80% |
| 10 | hai người: đàn và tên | 0% | 83% | 3% / 80% |
| 10 | hai người: mộc nhân và độc | 5% | 78% | 0% / 63% |
| 10 | hai người: băng và sét | 0% | 85% | 5% / 78% |

## Người hồi máu có rễ giữ chân, bản 0.25.0 (27/12/2026)
40 trận mỗi dòng, cách chơi như bảng 0.20.0 dưới đây. Lượng hồi không đổi.

| Màn | Đội | Thua trước | Thua sau | 3 sao sau |
| --- | --- | --- | --- | --- |
| 10 | gọi sét và hồi máu, 2 người | 93% | 33% | 65% |
| 5 | gọi sét và hồi máu, 2 người | 48% | 10% | 85% |
| 10 | người hồi máu thay người đóng băng, 4 người | 38% | 20% | 80% |

## Kết quả máy tự chơi theo đội, bản 0.20.0 (27/12/2026)
60 trận mỗi dòng, chọn thẻ kiểu bình thường, máy nhận người ngay khi được mời. "2 người" là mời đủ 2 rồi khép đội.

| Màn | Đội | Thua | 3 sao |
| --- | --- | --- | --- |
| 5 | bốn người tặng sẵn | 2% | 82% |
| 5 | chỉ gọi sét và hồi máu | 55% | 45% |
| 10 | bốn người tặng sẵn | 5% | 77% |
| 10 | người hồi máu thay người đóng băng | 33% | 65% |
| 10 | gọi sét và giữ cổng, 2 người | 20% | 48% |
| 10 | chỉ gọi sét và hồi máu | 92% | 8% |

- Đội không có ai giữ chân quái (chuông hoặc băng) rất yếu; thẻ của người hồi máu có ghi chú này.
- Trận tâm ma, đội tặng sẵn, Kiếm khí và Hộ thể cấp 10: thắng 75% ở bậc 8, 72% ở bậc 15.

## Kết quả máy tự chơi theo đội, bản 0.13.0 (27/12/2026)
Có đội nên máu quái tăng: màn 1 khoảng 1,25 lần, màn 5 khoảng 2,4 lần, màn 10 gấp đôi so với 0.12.0. Máy chơi khá đều tay, người mới sẽ thua nhiều hơn.

| Màn | Đội | Số trận | Thua | 1 sao | 2 sao | 3 sao | Hạ trùm (giây) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | bốn người tặng sẵn | 30 | 0% | 0% | 0% | 100% | 18 |
| 5 | bốn người tặng sẵn | 60 | 2% | 7% | 25% | 67% | 39 |
| 10 | bốn người tặng sẵn | 60 | 8% | 2% | 8% | 82% | 62 |
| 10 | người hồi máu thay người giữ cổng | 40 | 18% | 0% | 0% | 83% | 65 |
| 10 | hoa sen thay người giữ cổng | 40 | 3% | 3% | 25% | 70% | 55 |

Đi một mình ở màn 10 thì gần như thua hết, đi hai người thua khoảng tám phần mười (30 trận, đo trước khi chốt số). Bảng 0.12.0 dưới đây giữ để so.

## Kết quả máy tự chơi, bản 0.12.0 (27/12/2026)
Chỉ ba màn chơi thử (C27). 40 trận mỗi ô, một mình nhân vật chính, sức tính như đã đánh các màn thử trước đó mỗi màn 2,5 lần. "Bình thường" là máy phần lớn nâng bí kíp đang có, thỉnh thoảng lấy cái lạ. "Chọn bừa" là lấy ngẫu nhiên. Chạy lại bằng `node kiem-tra/can-bang.mjs --tran 40`, thêm `--the bua` cho cột chọn bừa.

| Màn | Không chiêu cuối | Bình thường | Chọn bừa | Mong muốn | Ải trùm cuối (giây) | Cả màn (giây) | Có 2 đỏ ở ải 18 | Có 2 đỏ, chọn bừa | Đông nhất (quái) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 40% | 100% | 100% | 95% đến 100% | 21 | 153 | 100% | 53% | 56 |
| 5 | 25% | 93% | 85% | 65% đến 88% | 29 | 175 | 97% | 44% | 67 |
| 10 | 0% | 90% | 63% | 50% đến 75% | 48 | 224 | 100% | 46% | 72 |

- **Tỷ lệ đạt 3 sao** (60 trận, máy chơi bình thường) trước và sau khi cho trùm chậm lại (C41): màn 1 giữ 95%, màn 5 từ 30% lên 48%, màn 10 từ 15% lên 42%. Phần máu cổng còn lại mất vì quái thường, không phải vì trùm.
- **Sau khi đổi cách tính sát thương (C43):** 3 sao đạt 97%, 53%, 55% ở màn 1, 5, 10. Màn 5 và 10 hơi dễ hơn mức mong muốn, giữ vậy vì chủ dự án vừa nói khó đạt 3 sao.
- Thời gian trùm tính từ lúc ải 20 bắt đầu tới lúc hạ được trùm, chỉ tính trận thắng.
- **27 màn còn lại chưa cân theo cách đánh mới.** Số của chúng là của bản 0.7.0. Khi mở lại phải chạy bảng này cho đủ.
- Máy chưa giống người thật, nên cảm giác khó dễ phải chờ người chơi.

## Đo tốc độ trên máy
Cài đặt có nút **Đo sức máy**: cùng một cảnh nặng nhất (gần 90 quái, trùm, đủ bí kíp thức tỉnh), mỗi mức đồ hoạ đo 7 giây. "Lúc nặng nhất" là mức mà 95% số khung hình nhanh hơn nó. Mục tiêu: máy yếu ở mức thấp không dưới 30 hình mỗi giây, máy tầm trung ở mức vừa giữ 60.

**Chưa đo trên máy phổ thông nào.** Máy đang thử là máy khá mạnh, đo được khoảng 120 ở cảnh nhẹ của bản cũ.

## Người kiểm trên điện thoại
- [ ] Mở lần đầu, chưa có dữ liệu
- [ ] Một trận thắng, một trận thua, một trận bỏ giữa chừng
- [ ] Đang đánh thì có cuộc gọi, khoá màn hình, đổi sang app khác rồi quay lại
- [ ] Mất mạng giữa trận, rồi có lại
- [ ] Đủ ba tốc độ, tự động bật và tắt
- [ ] Tắt tiếng, cắm tai nghe, Bluetooth
- [ ] Màn hình ngắn, màn hình dài, màn hình có khuyết
- [ ] Cỡ chữ hệ thống lớn
- [ ] Pin yếu, chế độ tiết kiệm pin
- [ ] Chơi 15 phút liền: nóng máy, tụt hình

## Máy cần có

| Nhóm | Mốc | Ghi chú |
| --- | --- | --- |
| Điện thoại của chủ dự án | M0 | Điền tên máy vào đây khi biết |
| Android rẻ, 4 GB RAM trở xuống | M1 | Mượn hoặc mua cũ |
| Android mới | M3 | Máy của người thử |
| iPhone | M5 | Trước khi làm bản iPhone |

## Buổi chơi thử với người lạ
1. Đưa máy, chỉ nói: "Bạn chơi thử giúp mình".
2. Ngồi im và ghi lại: chỗ dừng tay, chỗ bấm nhầm, lúc cười, lúc chán.
3. Sau đó hỏi: bạn hiểu mình đang làm gì không? Lúc nào chán nhất? Muốn chơi tiếp không, vì sao?
4. Không tranh luận, không giải thích. Ba người cùng vướng một chỗ thì đó là lỗi của game.

## Sáu nhân vật phụ mới (0.27.0)
Máy chơi 40 trận mỗi đội, sai số chừng 15 điểm phần trăm. Màn 10, máu quái bình thường:

| Đội | Thua | 3 sao |
|---|---|---|
| Trấn Nhạc, Thanh Sương, Vân Hành, Tử Diên (đội cũ, để so) | 5% | 78% |
| Thanh Mộc, Mặc Ngôn, Thanh Lam, Truy Vân | 0% | 68% |
| Tĩnh Vi, Truy Vân, Dạ Điệp, Thanh Mộc | 3% | 80% |
| Hai người: Tĩnh Vi, Truy Vân | 3% | 80% |
| Hai người: Thanh Mộc, Dạ Điệp | 0% | 63% |

Màn 10, máu quái gấp rưỡi, ba người cũ (Trấn Nhạc, Thanh Sương, Vân Hành) thêm một người thứ tư, tỷ lệ thắng: Tử Diên 37%, Bích Hà 37%, Truy Vân 37%, Dạ Điệp 32%, Thanh Lam 32%, Thanh Mộc 30%, Mặc Ngôn 27%, Tĩnh Vi 22%. Màn 1 đội nào cũng thắng 3 sao.

## Thần thú (27/12/2026, thư viện tính trận 0.30.0)
Máy tự chơi 120 trận mỗi ô, máu quái nhân thêm (màn 5 x1,6, màn 10 x1,35) để thấy chênh lệch, sai số chừng 9 điểm phần trăm. Không mang: thắng 39% và 67%. Có mang: 60 đến 76% ở màn 5, 75 đến 82% ở màn 10. Huyền Vũ giữ cổng tốt nhất. Ở độ khó đang chơi, máu quái chưa tính là có thần thú.
