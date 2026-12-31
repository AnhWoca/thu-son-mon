# Kịch bản 30 màn đầu

Chủ dự án giao ngày 27/12/2026: "Lên kịch bản trước 30 màn chơi cho phù hợp. Các loại quái phù hợp với thần thoại và tiên hiệp Trung Quốc. Cứ làm, sau này kêu Codex vẽ lại."

Dàn ý truyện "Thủ sơn môn" là **đã chốt** (C04). Mọi thứ còn lại trong tài liệu này do Claude tự chọn theo quyền tạm duyệt (C22, T03): tên màn, tên quái, lời thoại, số liệu. Chủ dự án đổi lúc nào cũng được.

**Dữ liệu là bản gốc, tài liệu này chỉ giải thích.** Khi lệch nhau thì tệp dữ liệu đúng hơn.

| Tệp | Chứa gì |
| --- | --- |
| `game/du-lieu/quai.json` | 19 loại quái: chỉ số, cách hành xử, hình tạm |
| `game/du-lieu/man/chuong-1.json`, `chuong-2.json`, `chuong-3.json` | 30 màn: đợt quái, độ khó, thưởng, lời thoại |
| `game/du-lieu/luat-man.json` | Luật chung: sao, quái tinh anh, giới hạn |
| `game/du-lieu/chu-kich-ban.vi.json` | Mọi tên và lời thoại bằng tiếng Việt, theo khoá để dịch |
| `game/kiem-tra/kich-ban.mjs` | Công cụ soát dữ liệu, chạy `node kiem-tra/kich-ban.mjs` trong thư mục `game` |

## Truyện qua 30 màn

Phong ấn vỡ thành nhiều **mảnh ấn**. Mảnh ấn toả sáng và hút yêu thú tới, nên ở đâu có mảnh ấn thì ở đó bị vây. Đó là lý do trận nào cũng là thủ.

| Chương | Thủ cái gì | Chuyện gì xảy ra | Kết chương |
| --- | --- | --- | --- |
| 1. Cổng Núi, màn 1 đến 10 | Cổng núi của tông môn | Người giữ cổng canh đêm. Một người lạ chạy tới, mang mảnh ấn của tông môn đã mất. Yêu thú kéo tới ngày một đông | Hạ Hắc Lân Yêu Vương. Mảnh ấn sáng lên lần đầu và chỉ về Biển Mây |
| 2. Biển Mây, màn 11 đến 20 | **Ấn Môn**: cổng kết giới mà mảnh ấn dựng lên ở mỗi trạm mây để nghỉ đêm | Hai người vượt cầu mây về tông môn cũ của người mang ấn. Đèn còn sáng, nhưng không còn ai | Hạ Quỷ Xa chín đầu, lấy mảnh ấn thứ hai. Bệ thờ ấn đã bị **kiếm** chém mở từ trước |
| 3. Rừng Trúc, màn 21 đến 30 | Ấn Môn dựng giữa rừng | Rừng có quái tàng hình và cả hình nhân giấy do người làm. Có bếp lửa còn ấm, dấu giày, lá bùa mang nét bút của chính tông môn mình | Hạ Cùng Kỳ. Nó đeo vòng khoá do người làm. Hộp ấn đã trống |

Ba chương đi từ "yêu thú tấn công" sang "có người đứng sau", đúng với dàn ý: chương 3 có dấu người đi trước, chương 4 phong ấn bị cạy từ bên trong, chương 5 lộ kẻ mở ấn.

**Nhân vật nói trong 30 màn** (bốn vai, mỗi màn nhiều nhất bốn câu, bỏ qua được):

| Vai | Là ai | Ghi chú |
| --- | --- | --- |
| Người giữ cổng | Nhân vật của người chơi | Ít nói, giữ lời |
| Người mang ấn | Bạn đồng hành | Nếu người chơi chọn khuôn Vân Kiếm thì đây là Nguyệt Lan, và ngược lại. Hai bên gọi nhau là "ta" và "đạo hữu" nên không lộ nam hay nữ, không gọi tên cứng |
| Trưởng lão Ấn Các | Người trông nơi giữ ấn của tông môn | Hiền, hay chỉ dẫn. **Đề xuất: đây là kẻ mở ấn**, lộ ở chương 5. Lá bùa ở màn 28 là manh mối đầu |
| Đại sư huynh | Người trực đêm lâu năm, ở lại giữ cổng núi | Nghiêm, dễ bị nghi oan, để người chơi đoán nhầm |

## Quái

Tên lấy từ thần thoại cổ Trung Quốc (phần lớn trong Sơn Hải Kinh) và truyện dân gian, là của chung, ai dùng cũng được. **Hình dáng phải tự thiết kế**, không theo hình của game, phim hay truyện nào. Các linh sủng đã định ở 13 (Bạch Trạch, Cửu Vĩ, Tỳ Hưu...) không dùng làm quái.

"Hình tạm" là mô hình có sẵn trong game được phóng to, thu nhỏ và đổi màu để chơi được ngay. Codex vẽ tranh và nhóm mỹ thuật dựng mô hình riêng sau.

| Mã | Tên | Chữ Hán | Tên tiếng Anh gợi ý | Gốc | Cách hành xử | Ra từ màn | Hình tạm |
| --- | --- | --- | --- | --- | --- | --- | --- |
| lang | Yêu Lang | 妖狼 | Demon Wolf | Tiên hiệp | Đi theo bầy, yếu, đông | 1 | Có sẵn |
| buc | Ảnh Bức | 影蝠 | Shadow Bat | Tiên hiệp | Bay nhanh, lượn, máu ít | 4 | Có sẵn |
| thach | Thạch Quái | 石怪 | Stone Fiend | Tiên hiệp | Chậm, trâu, khó đẩy lùi | 5 | Có sẵn |
| tieu | Sơn Tiêu | 山魈 | Mountain Imp | Tinh núi một chân trong truyện dân gian | Đứng nghỉ rồi nhảy vọt | 6 | Sói, xanh rêu |
| tre | Hào Trệ | 豪彘 | Quill Boar | Sơn Hải Kinh: heo lông gai | Dừng ở xa, bắn gai vào cổng | 8 | Đá nhỏ, nâu |
| ngu | Văn Dao Ngư | 文鰩魚 | Winged Carp | Sơn Hải Kinh: cá có cánh | Bay thành đàn rất đông | 11 | Dơi nhỏ, lam |
| ong | Khâm Nguyên | 欽原 | Kunlun Hornet | Sơn Hải Kinh: ong to như chim | Rất nhanh, đốt một phát đau rồi chết | 13 | Dơi tí hon, vàng chanh |
| dieu | Cổ Điêu | 蠱雕 | Horned Eagle | Sơn Hải Kinh: điêu có sừng, kêu như trẻ khóc | Bay cao, báo vệt rồi bổ nhào | 14 | Dơi lớn, nâu sẫm |
| quy | Quỳ Ngưu | 夔牛 | Thunder Ox | Sơn Hải Kinh: trâu một chân, tiếng như sấm | Rất trâu, đứng xa giáng sấm | 16 | Đá lớn, lam |
| mi | Si Mị | 魑魅 | Forest Wraith | Tinh rừng trong cổ thư | Tàng hình tới khi sát cổng | 21 | Sói, lục nhạt |
| cau | Câu Xà | 鉤蛇 | Hook Serpent | Cổ thư: rắn đuôi móc | Chui đất, trồi lên giữa đường | 23 | Sói dài, vàng úa |
| khoi | Chỉ Khôi | 紙傀 | Paper Puppet | Tiên hiệp: hình nhân giấy điều bằng bùa | Đi thành hàng, bùa chặn 2 đòn đầu | 24 | Đá nhỏ, màu giấy |
| tranh | Trành Quỷ | 倀鬼 | Tiger's Thrall | Dân gian: hồn người bị hổ ăn | Làm quái quanh nó tàng hình | 26 | Dơi, trắng xám |

**Trùm**

| Mã | Tên | Chữ Hán | Tên tiếng Anh gợi ý | Gốc | Màn | Đòn |
| --- | --- | --- | --- | --- | --- | --- |
| tuong | Thạch Tướng | 石將 | Stone General | Tiên hiệp | 5, trùm nhỏ | Ném đá có vòng báo; nửa máu thì gọi thạch quái |
| vuong | Hắc Lân Yêu Vương | 黑鱗妖王 | Blackscale Beast King | Tự đặt | 10, trùm chương | Như màn thử đã duyệt: lao theo vệt đỏ, vòng yêu khí, gọi sói |
| liem | Phi Liêm | 飛廉 | Feilian, Lord of Wind | Thần gió: mình hươu đầu chim | 15, trùm nhỏ, biết bay | Mưa lông gió, gọi cá bay; nửa máu thì thêm đòn lao |
| xa9 | Quỷ Xa Yêu Vương | 鬼車 | Nine-Headed Ghost Bird | Chim chín đầu trong cổ thư | 20, trùm chương | Ba giai đoạn: mưa lông; vòng yêu khí và gọi cổ điêu; tự lao xuống |
| ba | Ba Xà | 巴蛇 | Elephant-Swallowing Serpent | Sơn Hải Kinh | 25, trùm nhỏ | Lao, gọi câu xà; dưới 40% máu thì độn thổ, trồi sát cổng |
| ky | Cùng Kỳ | 窮奇 | Qiongqi, the Winged Tiger | Một trong bốn hung thú | 30, trùm chương | Biến mất rồi vồ theo vệt đỏ; gọi trành quỷ; cuối trận thêm vòng yêu khí |

Trùm các chương sau, để dành: ba hung thú còn lại (Đào Ngột, Thao Thiết, Hỗn Độn) và các thú lửa, băng như Tất Phương, Phì Di.

**Quái tinh anh:** bất kỳ quái thường nào cũng có bản tinh anh, to hơn 1,4 lần, máu gấp 6, cho kinh nghiệm gấp 5. Trong dữ liệu là mã có dấu cộng, ví dụ `lang+`. Không cần hình riêng, chỉ thêm quầng sáng.

**Cho vai KT:** cả 30 màn chỉ dùng 8 cách hành xử mới: `nhay`, `ban`, `an`, `donTho`, `boNhao`, `chich`, `che`, `bua`. Trùm ghép từ 5 đòn: `lao`, `vong`, `goi`, `mua`, `donTho`. Mỗi màn có nhiều nhất 5 loại quái để không vượt giới hạn lệnh vẽ ở [04](04-my-thuat-am-thanh.md).

## 30 màn

Cột "Chọn" là số lần được chọn thẻ bí kíp trong màn. Màn đầu ít để người mới không bị ngợp, từ màn 10 là đủ 15 lần theo bản 0.5.0.

### Chương 1: Cổng Núi (học lối chơi, không tốn năng lượng)

| Màn | Tên | Dạy điều gì | Quái | Chọn | Truyện |
| --- | --- | --- | --- | --- | --- |
| 1 | Đêm Đầu Canh Cổng | Kiếm tự đánh, kéo để dời chỗ | Yêu lang | 3 | Linh mạch rung ba đêm liền, đêm đầu giữ cổng |
| 2 | Tiếng Tru Trong Sương | Lên cấp, chọn thẻ | Yêu lang, một con tinh anh | 4 | Bầy sói không đi săn, chúng đang chạy trốn thứ gì đó |
| 3 | Người Khách Mang Ấn | Chiêu cuối | Yêu lang kéo tới rất dày | 5 | Người mang ấn chạy tới xin mở cổng |
| 4 | Cánh Đen Trên Mái | Quái bay | Thêm ảnh bức | 6 | "Tông môn ta cũng bắt đầu bằng tiếng cánh trên mái" |
| 5 | Đá Núi Thức Giấc | Trùm nhỏ | Thêm thạch quái; **Thạch Tướng** | 8 | Thắng thì mở phần Tu luyện |
| 6 | Sơn Tiêu Xuống Núi | Đọc nhịp nhảy của quái | Thêm sơn tiêu | 9 | Tiếng cười trên đường núi giữa đêm |
| 7 | Sấm Giữa Băng | Ghép băng với sét | Bầy đông, đi sát nhau | 10 | Người mang ấn chỉ cách ghép bí kíp |
| 8 | Mưa Gai | Quái bắn xa | Thêm hào trệ | 11 | Lũ lông gai không tới gần |
| 9 | Đêm Dài Nhất | Thử sức, không có trùm | Đủ 5 loại, có tinh anh | 13 | Mặt đất rung, có thứ rất lớn đang lên |
| 10 | Hắc Lân Yêu Vương | Trùm chương | Giữ nguyên màn thử đã duyệt | 15 | Mảnh ấn sáng lên lần đầu |

### Chương 2: Biển Mây (nhiều quái bay, mỗi trận 5 năng lượng)

| Màn | Tên | Có gì mới | Quái | Chọn | Truyện |
| --- | --- | --- | --- | --- | --- |
| 11 | Cầu Mây Thứ Nhất | Văn dao ngư: đàn cá bay | Sói, dơi, đá, cá bay | 12 | Đại sư huynh ở lại giữ cổng; đêm đầu dựng Ấn Môn |
| 12 | Đàn Cá Biết Bay | Đàn rất dày, cần bí kíp đánh lan | Cá bay là chính | 12 | Người mang ấn từng rải cơm nuôi chúng |
| 13 | Tổ Ong Trên Vách | Khâm nguyên: đốt một phát rất đau | Sói, cá bay, đá, ong | 13 | Tổ ong trên vách mây |
| 14 | Tiếng Khóc Trong Mây | Cổ điêu: bổ nhào | Dơi, sơn tiêu, cá bay, cổ điêu | 13 | Tiếng trẻ khóc trong mây, đừng đi theo |
| 15 | Chúa Gió Phi Liêm | Trùm nhỏ biết bay | Cá bay, đá, ong; **Phi Liêm** | 14 | Kẻ từng giữ gió cho Biển Mây nay chắn đường |
| 16 | Sấm Một Chân | Quỳ ngưu: trâu, giáng sấm từ xa | Cá bay, hào trệ, quỳ ngưu, cổ điêu | 14 | Cả cây cầu rung theo mỗi bước |
| 17 | Mây Đen Kéo Tới | Màn dài, có tinh anh | Dơi, ong, quỳ ngưu, cổ điêu | 14 | Người mang ấn kể: hôm đó chỉ mình ta chạy đi |
| 18 | Trạm Cuối Đường Mây | Mọi quái của Biển Mây | 5 loại | 15 | Đèn trong tông môn cũ vẫn sáng |
| 19 | Cổng Trống | Thử sức, rất dài, không trùm | 5 loại, nhiều tinh anh | 15 | Không còn ai; hai người giữ cổng trống thay người đã mất |
| 20 | Quỷ Xa Chín Đầu | Trùm chương, ba giai đoạn | Cá bay, ong, cổ điêu, quỳ ngưu; **Quỷ Xa** | 15 | Lấy mảnh ấn thứ hai; bệ ấn bị kiếm chém từ trước |

### Chương 3: Rừng Trúc (quái ẩn, hiện ra gần cổng)

| Màn | Tên | Có gì mới | Quái | Chọn | Truyện |
| --- | --- | --- | --- | --- | --- |
| 21 | Lối Vào Rừng Trúc | Si mị: tàng hình | Sói, sơn tiêu, si mị | 13 | Rừng không có cả tiếng chim |
| 22 | Bóng Sau Lá | Quái tàng hình đi cùng quái thường | Dơi, si mị, đá | 13 | Chờ chúng tới gần rồi đánh một lượt |
| 23 | Đất Dưới Chân | Câu xà: trồi lên giữa đường | Sói, câu xà, si mị | 14 | Đất động mà không có gió |
| 24 | Hàng Quân Bằng Giấy | Chỉ khôi: bùa chặn 2 đòn đầu | Chỉ khôi, hào trệ, si mị | 14 | "Yêu thú không biết xếp hàng". Có người làm ra chúng |
| 25 | Ba Xà Nuốt Voi | Trùm nhỏ độn thổ | Si mị, câu xà, chỉ khôi; **Ba Xà** | 15 | Rắn khổng lồ quấn kín lối đi |
| 26 | Tiếng Gọi Của Trành Quỷ | Trành quỷ: che mắt cho cả bầy | Sói, sơn tiêu, đá, trành quỷ | 14 | Người mang ấn nghe tiếng sư phụ đã mất gọi trong rừng |
| 27 | Dấu Chân Người | Phối hợp nhiều loại khó | Chỉ khôi, hào trệ, câu xà, trành quỷ | 15 | Bếp lửa còn ấm, dấu giày của ba bốn người |
| 28 | Lá Bùa Quen Mặt | Hình nhân tới rất đông | Chỉ khôi, si mị, đá, trành quỷ | 15 | Nét bút trên bùa giống nét ở Ấn Các nhà mình |
| 29 | Rừng Không Ngủ | Thử sức, rất dài, không trùm | 5 loại, nhiều tinh anh | 15 | Có kẻ đang cố giữ chân hai người |
| 30 | Cùng Kỳ | Trùm chương, ba giai đoạn | Si mị, chỉ khôi, câu xà, trành quỷ; **Cùng Kỳ** | 15 | Hổ có cánh đeo vòng khoá của người; hộp ấn trống |

## Nhịp 20 ải

Từ bản 0.7.0 mọi màn có đúng 20 ải (C23). Cột "Chọn" và số đợt ở bảng trên là bản kịch bản đầu, nay thay bằng luật này:

| Ải | Có gì |
| --- | --- |
| 4, 9, 14, 19 | Bầy nhanh ập tới cùng lúc |
| 5, 10, 15, 18 | Tinh anh, có quầng sáng và thanh máu riêng. Hạ được thì rơi rương: chọn thêm một bí kíp. Màn 1 chỉ có ở ải 10 và 15 |
| 10 của màn 10, 20, 30 | Trùm màn, thay cho tinh anh |
| 20 | Trùm: màn thường là trùm màn (con đầu đàn của loại quái chính), màn 10, 20, 30 là trùm chương |

- Một màn có khoảng 22 lần chọn bí kíp, tính cả rương. Bí kíp càng cao cấp càng hay được mời, để tới ải 18 có ít nhất 2 bí kíp đỏ.
- Trùm đi bộ từ mép trên xuống, vào tới tầm nhìn mới đánh được, vừa đi vừa ra chiêu. Mỗi lần máu xuống một mốc (vạch trắng trên thanh máu) thì có khiên 2 giây và đánh nhanh hơn.
- Diệt sạch ải thì ải sau tới sớm. Khi trùm giữa màn còn sống thì ải sau chờ.

**Học từ game khác:** [Survivor.io](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/) (bí kíp tối đa cấp 5 rồi tiến hoá, trùm nhỏ có quầng đỏ rơi rương), [Archero](https://gamedeveloper.com/design/finding-the-fun-archero-part-1---gameplay) (cụm khoảng 10 phòng, cuối cụm là trùm), [Vampire Survivors](https://vampire-survivors.fandom.com/wiki/Level_up) (hay mời món đang có), [向僵尸开炮](https://www.163.com/dy/article/KE90GOEK0553YA39.html) (khoảng 20 đợt, tinh anh từ đợt 6, trùm đợt 10, hạ tinh anh được thêm lượt nâng). Hai nguồn cuối là bài của người chơi, không phải của nhà phát hành.

## Nhịp và độ khó

- **Mỗi chương một nhịp giống nhau** để người chơi quen: màn 1 đến 4 giới thiệu quái mới (dễ thở), màn 5 trùm nhỏ, màn 6 đến 8 quái mới và phối hợp, màn 9 thử sức thật dài, màn 10 trùm chương.
- **Một trận dài 1 đến 3 phút** chưa kể trùm: màn 1 khoảng 1 phút, màn thử sức khoảng 3 phút.
- **Thắng khi nào:** màn có trùm thì hạ trùm; màn không trùm (`"trum": null`) thì diệt hết quái của đợt cuối.
- **Sao:** thắng được 1 sao; cổng còn từ 35% là 2 sao; từ 70% là 3 sao.
- **Thưởng:** vàng tăng dần theo màn (52 ở màn 1, 400 ở màn 30). Qua lần đầu được linh thạch: màn thường 10, trùm nhỏ 30, trùm chương 60. Tổng 30 màn là 510 linh thạch. Mọi phần thưởng vẫn đi qua một cửa thưởng duy nhất.
- **Máu quái** = máu gốc x hệ số của màn x mức tăng theo đợt. Hệ số màn đi từ 0,55 (màn 1) tới 1 (màn 10), 1,6 tới 2 ở chương 2, 2 tới 2,45 ở chương 3. Sức cắn cổng tăng 5% mỗi màn từ màn 11.

**Chưa thử bằng máy tự chơi**, trừ màn 10 vốn là màn thử có sẵn. Các số trên dựa vào giả định nhân vật mạnh lên khoảng 5% sau mỗi màn nhờ tu luyện. Bảng dưới là lượng máu quái phải hạ mỗi giây, do công cụ soát tính ra, để thấy đường độ khó đi lên đều:

| Màn | 1 | 3 | 5 | 7 | 9 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Máu mỗi giây | 6 | 15 | 26 | 37 | 67 | 84 | 80 | 80 | 110 | 135 | 171 | 108 | 133 | 158 | 212 | 274 |

Khi vai KT làm xong bộ đọc màn (`KT-05`) và các cách hành xử mới, phải cho máy tự chơi chạy cả 30 màn và chỉnh lại hệ số theo khoảng thắng ở [10](10-kiem-thu.md).

## Làm theo mốc nào

Kịch bản và dữ liệu viết trước cả 30 màn để khung game làm đúng ngay từ đầu. Việc **đưa vào game** vẫn theo lộ trình: chương 1 ở M2, chương 2 ở M4, chương 3 sau đó. Theo C22, chủ dự án cho làm trước phần làm được, nên vai KT có thể nạp cả ba chương với hình tạm để chơi thử; chất lượng cuối của từng chương vẫn phải qua cổng của mốc đó.

## Việc sinh ra từ tài liệu này

- `KT-05` Bộ đọc màn dùng các tệp ở trên; thêm 8 cách hành xử và 5 đòn trùm.
- `TK-02`, `TK-06` Phần dữ liệu và lời thoại chương 1 đã có ở đây; còn lại là chỉnh số bằng máy tự chơi.
- `MT-09` Codex vẽ tranh 15 loại quái mới và 3 nền chương; nhóm mỹ thuật dựng mô hình riêng thay hình tạm.
- `TK-09` Bảng thuật ngữ lấy cột chữ Hán và tên tiếng Anh ở trên.
- `SX-02` Tra lại tên trước khi phát hành. Các tên thần thoại là của chung; "Hắc Lân Yêu Vương" và tên 30 màn là tự đặt, chưa tra nhãn hiệu.
