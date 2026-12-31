// Mọi con số của trận đấu nằm ở đây. Chỉnh cân bằng chỉ cần sửa file này.
export const TICK = 1 / 60; // bước tính trận cố định, không phụ thuộc tốc độ hiển thị
// Vẽ đường kiếm (bản thử, chỉ màn có cờ ve). nap: giây nạp đầy kiếm ý; cham: tốc độ trận lúc đang vẽ; mau: quái dày máu thêm ở màn có vẽ; lau: vẽ lâu nhất mấy giây thật
export const VE = { nap: 8, dau: .5, cham: .25, lau: 1.6, buoc: .4, dai: 26, ngan: 3, nua: 3.6, xa: -22, day: .6, kiem: 12, cach: .04, nhanh: 26, rong: .4, toiDa: 3, he: 1.4, the: .12, thang: .9, nhanThang: 1.4, gan: 1.2, boCuoi: 3, dienTich: 4, giu: 2, trumCham: .3, khep: .8, mayCho: 2, mayCon: 3, mau: 1.2 };
export const SPEEDS = [1, 1.5, 2, 3]; // mức cuối chỉ bật được khi còn phút 3x (xem quảng cáo, quà), sau này có thẻ tháng
export const CFG = {
  hasBoss: true, picks: 15, dong: 90, // nhiều nhất bấy nhiêu quái trên sân
  field: { half: 3.6, spawn: -28, gate: .6, reach: -20 } /* reach: kiếm chỉ đánh quái đã vào tới đây */,
  gate: { hp: 100 },
  quaiToc: .7, // tốc độ đi của mọi quái và trùm ở mọi màn, nhân với quaiToc riêng của từng màn (du-lieu/man). Bảng spd của từng loài giữ số gốc
  // Sát thương một đòn = (công - giáp quái) x hệ số đòn. Không có phần ngẫu nhiên, chỉ chí mạng mới cao hơn.
  // Mỗi nhịp phóng `kiem` thanh, `moi`: hệ số một thanh khi đánh thường; them: kiếm thêm của Kiếm Tâm thức tỉnh; bangKem: kiếm băng đi kèm
  // chiMang: tỷ lệ chí mạng; satChiMang: chí mạng gây bấy nhiêu lần đòn thường; xuyen: giáp dày mấy thì vẫn còn ít nhất phần này của công
  hero: { atk: 40, rate: 2.2, shot: 30, z: 1.5, kiem: 1, moi: 1, them: .375, bangKem: .2, chiMang: .12, satChiMang: 1.8, xuyen: .1 },
  ult: { charge: 22, perKill: .12, van: { hit: 5, wave: 2.5 }, lan: { hit: 2.1, n: 6 } }, // chiêu cuối: hệ số nhân với công
  // giap: trừ thẳng vào công của người đánh
  mobs: { // bảng quái đầy đủ nằm ở du-lieu/quai.json, bốn loài này là số gốc khi chưa nạp được tệp
    lang: { hp: 36, giap: 4, spd: 2.5, dmg: 2, every: 1.1, r: .5, exp: 1 },
    buc: { hp: 27, giap: 2, spd: 3.3, dmg: 1.5, every: 1, r: .4, exp: 1, fly: 1.5 },
    // hv: tính nết riêng (xem habit trong sim.js); tam: hình mượn tạm khi chưa có mô hình riêng
    thach: { hp: 142, giap: 10, spd: 1.25, dmg: 5, every: 1.6, r: .85, exp: 3, heavy: true },
    vuong: { hp: 8700, giap: 10, spd: 1.6, dmg: 0, every: 1, r: 1.9, exp: 0, boss: true, hang: 3 }
  },
  // Mỗi đợt: [giây bắt đầu, [[loại, số con, giãn cách giây, trễ], …]]
  waves: [
    [2, [['lang', 7, 1.1, 0]]],
    [15, [['lang', 9, .8, 0], ['buc', 5, .9, 5]]],
    [30, [['thach', 2, 4, 0], ['lang', 10, .7, 2]]],
    [46, [['buc', 14, .5, 0], ['lang', 10, .8, 4]]],
    [64, [['thach', 4, 2.6, 0], ['lang', 14, .55, 3]]],
    [84, [['buc', 18, .4, 0], ['thach', 4, 2.4, 4], ['lang', 10, .6, 8]]],
    [106, [['lang', 22, .45, 0], ['thach', 5, 2, 5], ['buc', 12, .5, 8]]],
    [130, [['vuong', 1, 1, 0]]]
  ],
  gopSo: .12, // các đòn giống nhau trúng một con trong bấy nhiêu giây thì hiện một số kèm số lần, ví dụ 22x3
  grow: .17, // máu quái tăng theo mỗi đợt
  boss: { hien: -19.5, di: .75, hold: -8, gan: -13, gap: 11, warn: 1.8, dash: 6.5, ring: 4.2, ringHp: 840, ringDmg: 8, danhCong: 6, banDmg: 2, stun: 2.4, add: 10, vao: 1.5, giap: 2, gian: .15 }, // danhCong: mất máu cổng khi trùm lao tới, banDmg: mỗi viên đạn, vao: tốc độ đi từ ngoài mép trên tới hien (chưa đánh được), di: tốc độ đi bộ khi đã vào sân, vừa đi vừa ra chiêu, hold: chỗ dừng, gan: tới đây mới được lao, giap: giây có khiên mỗi lần nổi giận, gian: mỗi lần nổi giận ra đòn nhanh thêm bấy nhiêu
  exp: n => 3 + n, // tính sao cho chọn đủ 15 lần vào khoảng lúc trùm ra
  // Nhân vật phụ: danh là hệ số một đòn thường, nhip là giây giữa hai đòn, cong là phần công cộng cho cả đội khi có thêm một người
  // khep: khép đội sớm thì mỗi chỗ để trống cho những người đang ra trận mạnh thêm và nạp mana nhanh thêm bấy nhiêu
  // mana: đầy sau bấy nhiêu giây thì tự tung chiêu cuối, manaCap: mỗi cấp kỹ năng nạp nhanh thêm; cap: chiêu cuối mạnh thêm mỗi cấp kỹ năng
  team: { max: 5, mau: 0, danh: .396, nhip: 1.2, cong: .1, khep: .3, mana: 30, manaCap: .08, cap: .12, pads: [[-4.25, 3], [-1.75, 3.55], [1.75, 3.55], [4.25, 3]] }, // bốn chỗ chừa cho nhân vật phụ; mau: mỗi người phụ thêm vào thì quái trâu thêm bấy nhiêu
};
// Bí kíp: chọn 5 lần là tối đa, lần thứ 6 là thức tỉnh. Mỗi mảng có 6 số: cấp 1 tới 5, rồi thức tỉnh. Chữ trên thẻ nằm ở chu/vi.js.
// c: màu của bí kíp, deep: màu khi thức tỉnh, nen: công pháp nền (cộng chỉ số, không chiếm ô bí kíp)
export const MAXLV = 5, AWAKE = 6;
// max: tổng số thẻ mỗi trận kể cả rương. doi: số lần đổi ba thẻ miễn phí mỗi trận, doiQC: số lần đổi thêm bằng quảng cáo
export const PICKS = { total: 30, max: 20, doi: 2, doiQC: 3, slots: 4, held: 3, gan: 1, fresh: 1.6, awake: 7, passive: .8, moi: 2.4, che: .55, itNhat: 2 }; // số lần chọn mỗi trận, số bí kíp mang được, độ hay gặp của từng loại thẻ (gan: mỗi cấp đã có thì hay gặp thêm, để kịp có bí kíp đỏ trước cuối màn). moi: thẻ mời một nhân vật phụ ra trận, che: mỗi lần bị bỏ qua thì thẻ đó hiếm đi bấy nhiêu lần, itNhat: chưa đủ bấy nhiêu người thì lần nào cũng có ít nhất một thẻ mời
export const TIERS = ['#a9b2bd', '#3d8dff', '#a65cff', '#ffc02e', '#f23a2f', '#ffcf4a']; // viền ô bí kíp: xám, xanh, tím, vàng, đỏ, thức tỉnh
// Từ 0.28.0 mọi tầm và hình của kỹ năng nhỏ đi 30%. Tầm đã nhân sẵn trong các bảng dưới đây; CO_KN là phần thu nhỏ cho những hình có cỡ cố định (lưỡi kiếm, cột sét, vệt sáng)
export const CO_KN = .7;
export const SKILLS = {
  phan: { c: '#7fe8dc', deep: '#2b7bff', n: [2, 4, 6, 8, 10, 14], k: [.6, .35, .275, .225, .2, .127], boom: .91, lan: .6 },
  // Mỗi cấp phải thấy khác ngay: thêm một bông, một cột sét, một chỗ băng, một thanh kiếm hay một quả chuông, xen kẽ với to hẳn ra
  // hoa: số bông sen mọc cùng lúc ở các đám khác nhau
  lien: { c: '#4fd39a', deep: '#00b86b', every: [6, 6, 5.8, 5.6, 5.4, 4.8], hoa: [1, 1, 2, 2, 3, 3], r: [1.12, 1.54, 1.4, 1.82, 1.68, 2.31], hits: [4, 4, 4, 5, 5, 7], k: [.53, .62, .5, .58, .53, .65], bloom: 1.6 },
  // tia: số cột sét đánh xuống các chỗ khác nhau, jump: mỗi cột nhảy tiếp sang mấy con, xa: nhảy xa nhất, choang: giây quái trúng sét đứng khựng
  loi: { c: '#b9a2ff', deep: '#6a2cff', xa: 4.2, every: [4.6, 4.5, 4.4, 4.2, 4, 3.6], tia: [1, 2, 2, 3, 4, 5], jump: [1, 1, 3, 3, 3, 4], k: [1.32, 1.1, 1.16, 1.04, .99, .94], pillar: .45, choang: .5 },
  // cho: số chỗ kiếm băng cắm xuống
  suong: { c: '#9fdcff', deep: '#2fa8ff', nth: [5, 5, 5, 4, 4, 3], cho: [1, 1, 2, 2, 3, 3], slow: [.25, .3, .35, .4, .45, .55], ice: [0, 0, 0, .6, .8, 1.3], k: [.25, .4, .35, .45, .45, .75], vo: 1, voR: 1.33, hold: 2.2, r: [.91, 1.33, 1.19, 1.54, 1.4, 1.89] },
  // Ngự Kiếm: n thanh, mỗi thanh tự bay một đường riêng khắp sân. bay: giây ở ngoài sân, nghi: nghỉ ít nhất và nhiều nhất khi về, di: tốc độ, lai: bẻ lái (rad mỗi giây),
  // luon: độ lượn ngẫu nhiên, nham: đuổi một con lâu nhất mấy giây rồi đổi con khác, cham: tầm chém, chem: chém lại cùng một con sau mấy giây. quet: chiêu cuối
  luan: { c: '#a8ecff', deep: '#18a0ff', n: [1, 2, 3, 4, 5, 8], k: [.92, .83, .78, .74, .71, .64], bay: [5, 5.5, 6, 6.5, 7, 9], nghi: [1, 2], di: [12, 12.5, 13, 13.5, 14, 16], lai: 5.2, luon: 2.6, nham: 1.3, cham: .56, chem: .45 },
  // Hồi Xuân hồi theo phần trăm máu của chính người hồi (NHAN_VAT.mau), nên muốn hồi nhiều phải nâng người đó. khien: phần dư thành khiên, tối đa bấy nhiêu phần trăm máu người hồi.
  // Cổng còn dưới `nguy` thì hồi nhiều gấp `gap` lần: người hồi cứu trận khỏi thua, chứ không tự cho 3 sao (3 sao cần cổng còn 70%)
  hoi: { c: '#a8ec8a', deep: '#4fc84a', every: [10, 10, 9.5, 9, 9, 8], v: [6, 6.5, 7, 7.6, 8.2, 10], khien: [6, 8, 10, 12, 14, 18], cuu: 20, nguy: .4, gap: 2,
    // Mỗi lần hồi, dây leo mọc dưới chân re đám quái: gây k và giữ chân giam giây (trùm chỉ trúng đòn, không bị giữ)
    re: [1, 1, 2, 2, 3, 4], r: [1.19, 1.4, 1.33, 1.54, 1.54, 1.89], giam: [1, 1.2, 1.3, 1.5, 1.7, 2.2], k: [1.2, 1.44, 1.44, 1.68, 1.92, 2.4] },
  // Kim Chung chụp xuống bầy đông nhất: nhốt `giam` giây, ngân `vang` hồi, mỗi hồi gây k. qua: số chuông
  chung: { c: '#ffd66b', deep: '#ffae00', every: [9, 8.6, 8.2, 7.8, 7.4, 6.2], qua: [1, 1, 1, 2, 2, 3], r: [1.12, 1.47, 1.82, 1.54, 1.89, 2.03], giam: [1.2, 1.4, 1.7, 1.8, 2.1, 2.6], vang: [1, 1, 2, 2, 3, 4], k: [1.12, 1.44, 1.06, 1, .94, 1], roi: .45, day: 7 },
  // Sáu người thêm sau. doi: kỹ năng chỉ có khi mang người đó. Phần tính ở sim-phu.js
  // Mộc Nhân: mau tính bằng sức cắn cổng của quái (sói cắn 2 mỗi 1,1 giây); r: nửa bề ngang chắn được; dai: đứng lâu nhất mấy giây; no: vỡ thì nổ bấy nhiêu lần k. Quái bay chỉ bị chặn khi thức tỉnh
  moc: { doi: true, c: '#e2b06a', deep: '#a9682c', every: [8, 7.7, 7.4, 7.1, 6.8, 6], so: [1, 2, 2, 3, 3, 4], mau: [32, 48, 42, 55, 55, 82], k: [1.54, 1.96, 1.82, 2.1, 2.24, 3.36], r: .84, roi: .35, dai: 9, no: 1.3, day: 6 },
  // Mặc Tự: vũng mực trên đất, quái giẫm vào chịu thêm `them` từ mọi đòn; dinh: ra khỏi mực thì còn dính mấy giây; cham: chậm khi thức tỉnh
  muc: { doi: true, c: '#c4cbe0', deep: '#4a4f78', every: [7, 6.8, 6.6, 6.3, 6, 5.2], so: [1, 1, 2, 2, 2, 3], r: [1.26, 1.47, 1.4, 1.54, 1.68, 1.82], dai: [5, 5, 5.2, 5.4, 5.6, 6], them: [.3, .35, .39, .44, .48, .6], k: [1.49, 1.82, 1.76, 2.03, 2.29, 3.24], dinh: 1, cham: .3 },
  // Tụ Phong: gió cuốn quái về một chỗ, cứ `nhip` giây gây k; thức tỉnh thì thổi ngược chúng lại. Trùm không bị cuốn
  phong: { doi: true, c: '#a6f2e6', deep: '#17b3a4', every: [8, 7.7, 7.4, 7, 6.7, 5.6], so: [1, 1, 1, 2, 2, 3], r: [1.54, 1.82, 2.1, 1.96, 2.17, 2.31], dai: [1.4, 1.6, 1.8, 1.9, 2.1, 2.4], k: [.42, .49, .59, .56, .63, .77], nhip: .5, hut: 2.4, loi: .52, day: 7 },
  // Thanh Tâm: cả đội đánh thường nhanh hơn `nhanh` trong `dai` giây, tiếng đàn chấn `so` đám quái
  cam: { doi: true, c: '#ffd9a0', deep: '#ff9a4a', every: [9, 8.8, 8.6, 8.4, 8.2, 7.4], dai: [5, 5.2, 5.4, 5.6, 5.8, 6.4], nhanh: [.22, .26, .3, .34, .38, .5], so: [1, 1, 2, 2, 3, 4], k: [1.62, 2, 1.75, 2.12, 2.12, 2.88], r: 1.26 },
  // Xuyên Vân: tên xuyên thẳng, nhắm con nhiều máu nhất. rong: nửa bề ngang đường tên; phu: con khác trên đường chịu bấy nhiêu phần
  cung: { doi: true, c: '#ffe07a', deep: '#f0a010', every: [4, 3.9, 3.7, 3.6, 3.4, 2.9], so: [1, 1, 1, 2, 2, 3], rong: [.24, .29, .35, .35, .41, .49], k: [2.3, 2.8, 3.4, 2.5, 2.9, 3.2], phu: .6, v: 34 },
  // Dạ Điệp: bướm gieo độc cho `so` con, cứ `nhip` giây gây k trong `dai` giây. Con dính độc chết thì độc nhảy sang `lay` con trong tầm `xa`; một vết độc nhảy nhiều nhất `lan` lượt
  diep: { doi: true, c: '#dcaaff', deep: '#8a4af0', every: [5.4, 5.2, 5, 4.8, 4.6, 4], so: [3, 4, 5, 6, 7, 9], k: [.44, .49, .55, .6, .65, .84], lay: [1, 2, 2, 2, 3, 3], dai: 4, nhip: 1, xa: 1.96, lan: 2 },
  atk: { nen: true, c: '#ffe9a8', deep: '#ffb52e', v: [.1, .2, .3, .42, .55, .85], crit: .24 },
  rate: { nen: true, c: '#bfe9ff', deep: '#4fd0ff', v: [.08, .16, .24, .33, .42, .6] }
};
// Bí tịch của nhân vật chính. o: 'chinh' thay Phân Quang (vẫn dùng ô thẻ `phan`, so ghi đè số của SKILLS.phan), 'phu' thêm hiệu ứng cho kiếm. Chữ ở chu/vi.js.
// nhip: nhân vào thời gian giữa hai lần xuất kiếm; xuyen: số quái đánh tiếp sau con đầu, giu: mỗi lần xuyên còn bấy nhiêu sức; trum: nhân sát thương lên trùm
export const SACH = {
  phan: { o: 'chinh', hang: 'pham' },
  anh: { o: 'chinh', hang: 'linh', so: { n: [4, 7, 10, 13, 16, 20], k: [.33, .22, .182, .16, .148, .106], boom: .7, trum: .7 } },
  doc: { o: 'chinh', hang: 'dia', so: { n: [1, 1, 1, 1, 1, 1], k: [1.45, 1.7, 1.95, 2.15, 2.4, 2.7], nhip: 1.7, xuyen: [1, 2, 2, 3, 4, 6], giu: .8, boom: 1.54, trum: 1.25 } },
  loitam: { o: 'phu', hang: 'linh', tile: .07, k: .5, nhay: 3 }, // tile: cơ hội mỗi thanh kiếm trúng thì gọi sét nhỏ
  nguyet: { o: 'phu', hang: 'linh', them: .4 }, // quái đang chậm hoặc đóng băng nhận thêm
  dan: { o: 'phu', hang: 'pham', them: .6 } // cổng càng ít máu kiếm càng mạnh, nhiều nhất khi cổng gần cạn
};
export const SACH_O = [2, 5]; // hai ô phụ mở ở bậc tu luyện thứ mấy (đếm từ 0)
export const SACH_0 = { chinh: 'phan', phu: [] };
// Bộ bí tịch mang vào trận: bỏ mã lạ, bỏ ô chưa mở
export const sachTran = (q, step = 99) => { const co = (k, o) => Object.hasOwn(SACH, k) && SACH[k].o === o; return { chinh: co(q?.chinh, 'chinh') ? q.chinh : 'phan', phu: [...new Set(Array.isArray(q?.phu) ? q.phu : [])].filter(k => co(k, 'phu')).slice(0, SACH_O.filter(b => step >= b).length) }; };
// Thẻ hiệu ứng, chỉ có trong rương của tinh anh và trùm giữa màn. Mỗi thẻ ba cấp, chỉ tác dụng lên kiếm của nhân vật chính.
export const HIEU = {
  xuyen: { c: '#8fe8ff', v: [1, 2, 3], giu: .45 }, // đánh tiếp thêm bấy nhiêu con
  tach: { c: '#b9f59a', v: [2, 3, 4], tile: .2, k: .22 }, // trúng quái có cơ hội tách ra kiếm nhỏ
  san: { c: '#ffd36b', v: [.2, .4, .65] }, // mạnh hơn lên tinh anh và trùm
  chan: { c: '#d9c2ff', v: [.06, .1, .15], day: 6 } // cơ hội đẩy lùi
};
export const HIEU_MAX = 3;
// Phi kiếm của nhân vật chính: mỗi thanh một tính riêng, sức gần ngang nhau. Hình dáng ở KIEM_HINH (look.js). nhanh: xuất kiếm nhanh thêm;
// lanh: cứ bấy nhiêu lần trúng thì làm chậm `cham` trong `giu` giây; lua: mỗi lần cháy gây bấy nhiêu, `chay` giây, `nhip` giây một lần
export const KIEM = {
  goc: { hang: 'pham' }, lieu: { hang: 'linh', nhanh: .1 }, ham: { hang: 'linh', lanh: 5, cham: .35, giu: 1.6 }, kimo: { hang: 'dia', lua: .16, chay: 1.5, nhip: .5 },
  tinh: { hang: 'thien', sao: 24, k: .5, r: 1.3 } // sao: cứ bấy nhiêu lần trúng thì một ngôi sao rơi xuống chỗ quái vừa trúng
};
// Pháp bảo: tự ra tay cạnh nhân vật chính. every: giây giữa hai lần, r: bán kính, k: hệ số sát thương.
// holo hút quái về một chỗ trong `giu` giây rồi nổ nhẹ; an rơi sau `tre` giây rồi làm chậm; den: hạ đủ `can` quái thì nạp `nap` chiêu cuối
export const BAO = {
  holo: { hang: 'pham', every: 12, r: 2.38, giu: 1.8, hut: 2.6, k: .9 },
  an: { hang: 'linh', every: 10, r: 1.61, tre: .7, k: 2.2, cham: .4, giu: 2 },
  den: { hang: 'dia', can: 40, nap: .22 }
};
// Trận tâm ma khi lên cảnh giới lớn. Máu và sức đánh theo cảnh giới, không theo trang bị hay nâng cấp, nên nâng cấp vẫn có ích.
// thu: phần máu khi chỉ đánh thử; nhip: giây giữa hai loạt kiếm, kiem: số kiếm mỗi loạt theo cấp kiếm của người chơi; chan: đứng gần đường kiếm bấy nhiêu thì đỡ được; kn: giây giữa hai lần dùng kỹ năng của đội, chép đúng cấp người chơi đang có
export const TAM_MA = {
  hp: 30500, thu: .5, giap: 8, hold: -9.5, nhip: 2.6, dau: 3, kiem: [2, 3, 4, 5, 6, 7], dmg: 1.7, v: 8.5, chan: .85, no: .012, kn: 8, chon: 12,
  dong: .9, set: 6, chuong: 2.2, hoi: .025, vong: 7, goi: 3, // kỹ năng của nó: giây đóng băng người chơi, sét, giây có khiên, phần máu hồi, số kiếm vòng, số bóng ma
  bong: { hp: 30, giap: 2, spd: 2.4, dmg: 1.5, every: 1.1, r: .5, exp: 1, tam: { hinh: 'lang', mau: '#6a2f86' } }, dot: 12, cach: 5.5, con: 6
};
export const MAC_0 = { kiem: 'goc', bao: null, thu: null };
export const macTran = q => ({ kiem: Object.hasOwn(KIEM, q?.kiem || '') ? q.kiem : 'goc', bao: Object.hasOwn(BAO, q?.bao || '') ? q.bao : null, thu: DS_THU.includes(q?.thu) ? q.thu : null });
export const BOONS = { heal: { c: '#9ff0b8', v: 30 } };

// Chiêu cuối của nhân vật phụ, theo kỹ năng của người đó. Tự tung khi đầy mana và trên sân có ít nhất `it` quái (trùm tính bằng 5).
export const CUOI = {
  it: 4, vung: .35, // chiêu phủ sân chỉ ăn 70% chiều dài sân: mỗi bên của bầy đông nhất bấy nhiêu phần
  chung: { r: 2.59, giam: 2.6, vang: 3, k: 1.38 }, // một quả chuông khổng lồ
  suong: { k: 1.2, slow: .6, giu: 3.5, ice: 1.4, r: 1.82, cho: 4 }, // băng phủ 70% sân
  luan: { k: 1.8, day: 4, v: -11, so: 3, cach: .45 }, // ba lớp kiếm nối nhau quét dọc đường, rộng 70% đường
  loi: { n: 12, dai: 1.8, k: 1.26, jump: 1 }, // mưa sét
  lien: { r: 2.94, hits: 7, k: .62 }, // một đoá sen lớn
  hoi: { v: 7, khien: 12, giam: .5 }, // hồi và khiên theo máu người hồi; giam: quái đang ở gần cổng bị đẩy lùi
  moc: { so: 3, mau: 90, k: 2.5 }, // ba mộc nhân khổng lồ dàn hàng chắn trước bầy đông nhất, cả quái bay
  muc: { dai: 6, k: 2.25 }, // chữ Trấn phủ sân, quái mất giáp `dai` giây
  phong: { r: 1.82, dai: 2.6, v: -3.5, k: .88, day: 9 }, // lốc đi ngược dọc đường, tan thì thổi quái lùi
  cam: { nap: .5, nhanh: .5, dai: 6 }, // người phụ khác được nạp ngay nửa thanh mana
  cung: { k: 9, can: 1, rong: .42 }, // mục tiêu càng ít máu trúng càng đau, tối đa thêm `can` lần
  diep: { k: 1.8, cho: 1.1 } // bướm phủ sân `cho` giây rồi mọi vết độc nổ
};

// Thần thú: mỗi trận mang một con. dau: chờ trước lần đầu, every: nhịp tung chiêu, k: hệ số sát thương, moiAi: mỗi ải mạnh thêm bấy nhiêu. Kích thước đã theo cỡ nhỏ mới.
export const DS_THU = ['tho', 'rua', 'ho', 'bach', 'tuoc', 'long'], THU = { moiAi: .04, di: .6, /* báo trước bấy nhiêu giây để thần thú kịp bay tới bầy quái; chỉ để vẽ, không đổi lúc ra chiêu */
  tho: { dau: 3, every: 9, r: 1.15, dai: 4.5, nhip: .5, k: .32, cham: .5 },
  rua: { dau: 4, every: 12, khien: .05, tran: .15, gan: 7, day: 7, k: 1.2 },
  ho: { dau: 3, every: 11, dai: 4, nhip: .5, r: 1.1, k: .5, cham: .4, xa: 4.5, chay: 4 },
  bach: { dau: 3, every: 8, r: .8, choang: 1.6, trum: .7, k: 4, phu: .4 },
  tuoc: { dau: 3, every: 9, rx: .55, rz: 2.6, dai: 3, nhip: .5, k: .42 },
  long: { dau: 3, every: 10, r: .85, v: 10, xa: 9, day: 6, k: 2.4 } };
