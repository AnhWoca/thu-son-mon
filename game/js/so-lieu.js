// Bảng số liệu ngoài trận: giá, thưởng, mức đồ hoạ. Tốc độ lên cảnh giới ở du-lieu/canh-gioi.json.
import { taoLuat } from './canh-gioi.js';
export const VERSION = '0.47.0';
// Công tắc tính năng. Tắt thì nút không hiện. File cau-hinh.json trên máy chủ có thể ghi đè từng công tắc.
// CHỈ CHO BẢN CHƠI THỬ: mỗi lần mở game, vàng, linh thạch và phiếu được nạp lại đủ số này. Đặt 0 trước khi phát hành.
export const TIEN_THU = 999999;
export const FLAGS = { nangLuong: true, quangCao: true, cuaHang: true, gacha: true, tocDo3: true };
// Mức đồ hoạ. Chỉ đổi thứ nhìn thấy, không đổi sát thương hay số quái, nên máy nào cũng đánh cùng một trận.
// net: độ nét tối đa, phu: kiếm phụ bay kèm mỗi thanh, vet: độ dài vệt kiếm, hat: tỷ lệ hạt sáng, so: tỷ lệ số sát thương thường được hiện, roi: đồ rơi mỗi con, vien: viền mực quanh quái, gon: hình quái ít cạnh, hoa: cánh hoa bay
export const HINH = {
  thap: { net: 1, phu: 0, vet: 5, hat: .35, so: .35, roi: 1, vien: false, gon: true, hoa: false },
  vua: { net: 1.5, phu: 1, vet: 7, hat: .7, so: .8, roi: 2, vien: true, gon: true, hoa: true },
  cao: { net: 2, phu: 3, vet: 8.5, hat: 1, so: 1, roi: 3, vien: true, gon: false, hoa: true }
};
export const MUC_HINH = ['thap', 'vua', 'cao'];
// Máy lạ thì đoán mức ban đầu theo bộ nhớ và số nhân, vào trận thấy giật thì tự hạ
export const doanMuc = (nho = 4, nhan = 4) => nho <= 3 || nhan <= 4 ? 'thap' : nho >= 8 && nhan >= 8 ? 'cao' : 'vua';
// Đang chơi thử: chỉ mở mấy màn này. Để trống thì mở đủ mọi màn đã soạn.
export const MAN_THU = [];
// Màu hào quang và viền sáng theo cảnh giới: Luyện Khí, Trúc Cơ, Kết Đan, Nguyên Anh, Hóa Thần
export const AURA = ['#48cfff', '#3fe0a8', '#c071ff', '#ffb52e', '#ff8fb8'], RIM = ['#9fe6ff', '#b4ffe0', '#e2b8ff', '#ffe09a', '#ffd6e6'];
// Luật lên cảnh giới nằm ở canh-gioi.js, số nằm ở du-lieu/canh-gioi.json. Phải nạp trước khi mở bản lưu.
export let LUAT = null; export const napLuat = D => { LUAT = taoLuat(D); LUAT.tamToiDa = Math.round(D.tamPhap.toiDa / D.tamPhap.moiCap); };
export const TU = {
  tran: s => 10 + s * 2, // cấp nâng cao nhất mua được ở mỗi bậc tu luyện
  gift: s => 10 + s * 2 // linh thạch tặng khi đột phá
};
export const UPS = [
  { k: 'tam', moi: 2, icon: '<path d="M12 3c2 3 3 5 3 8s-1 5-3 7c-2-2-3-4-3-7s1-5 3-8zM4 9c3 0 5 2 6 4M20 9c-3 0-5 2-6 4M3 15c3 4 6 5 9 5s6-1 9-5"/>' },
  { k: 'kiem', moi: 5, icon: '<path d="M20 3l-1 5L9 18l-3-3L16 5zM4 14l6 6M7 17l-4 4"/>' },
  { k: 'ho', moi: 8, icon: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8M8.500 12h7"/>' }
];
// Cấp gắn vào ô trong đội và vào phi kiếm, không gắn vào người: đổi nhân vật thì người mới dùng ngay cấp của ô. moi: phần trăm sức mạnh thêm mỗi cấp.
export const UPS_O = [...['o1', 'o2', 'o3', 'o4'].map(k => ({ k, moi: 4 })), { k: 'phi', moi: 4 }, { k: 'bao', moi: 4 }];
// Giá nâng cấp bằng vàng: [giá cấp đầu, nhân mỗi cấp]. Giá khởi điểm, chưa duyệt.
export const GIA = { tu: [60, 1.28], o: [150, 1.2] };
const laO = k => UPS_O.some(u => u.k === k);
export const upCost = (n, k) => { const [dau, nhan] = GIA[laO(k) ? 'o' : 'tu']; return Math.round(dau * nhan ** n); };
// Cấp cao nhất đang được nâng của từng nhánh. Tâm pháp có trần riêng vì cộng thêm nữa cũng không nhanh hơn.
export const tranUp = (k, step) => k === 'tam' ? Math.min(LUAT.tamToiDa, TU.tran(step)) : TU.tran(step);
// Tiêu vàng vào chỗ đang rẻ nhất. Máy tự chơi dùng để đoán sức người chơi. Trả về số vàng còn dư.
export const chiaVang = (vang, step, up) => { for (;;) { const gia = k => upCost(up[k] || 0, k), k = ['kiem', 'ho', 'tam', 'phi', 'o1', 'o2', 'o3', 'o4'].filter(k => (up[k] || 0) < tranUp(k, step)).sort((a, b) => gia(a) - gia(b))[0]; if (!k || gia(k) > vang) return vang; vang -= gia(k); up[k] = (up[k] || 0) + 1; } };
// Tu vi và nâng cấp quy ra sức mạnh trong trận. o: sức của từng ô trong đội, phi: sức phi kiếm của nhân vật chính, bao: sức pháp bảo.
const suc = up => { const [a, b, c, d, phi, bao] = UPS_O.map(u => 1 + (up[u.k] || 0) * u.moi / 100); return { o: [a, b, c, d], phi, bao }; };
// Lực chiến ở thanh trên: một con số gộp để thấy mình mạnh lên, không dùng để tính trận
export const LUC = { cong: 10, cua: 2, nguoi: 120, mon: 40 };
export const power = tu => { const M = LUAT.sucManh(tu.step); return { atk: M.cong * (1 + tu.up.kiem * .05), gate: M.cua * (1 + tu.up.ho * .08), ...suc(tu.up) }; };
// Thưởng trận: vàng = vàng ghi trong tệp màn x nhan + số quái x mỗi con; thua chỉ nhận một phần. Linh thạch chỉ tặng lần đầu qua màn.
export const PAY = { nhan: 2.5, moiCon: 1, thua: .25, lanDau: 10, tranDu: 30, sauDo: .5 }; // tranDu: số trận mỗi ngày nhận đủ vàng, sau đó nhân với sauDo
// Phiếu quay từ việc qua màn: lần đầu đạt 3 sao, và khi qua hết `manDau` màn đầu
export const PHIEU = { baSao: 1, manDau: 10, quaManDau: 10 };
// Nhiệm vụ. can: cần làm bao nhiêu, tran: vàng thưởng tính bằng số trận thắng ở màn cao nhất đã qua, lt: linh thạch. Mức khởi điểm theo bản đã duyệt cách làm, số còn đổi.
export const VIEC = {
  ngay: { vao: { can: 1, lt: 5 }, tran: { can: 3, tran: 1 }, thang: { can: 1, lt: 10 }, quai: { can: 1000, tran: 1 }, cuoi: { can: 3, lt: 5 }, du: { can: 5, lt: 10, tran: 1, phieu: 1 } },
  tuan: { du: { can: 5, lt: 30 }, thang: { can: 20, lt: 20 }, quai: { can: 8000, lt: 20 } }
};
// Quà treo máy (hồ lô tụ bảo): tích từ khi qua màn đầu. toiDa: đầy sau mấy giờ, itNhat: phút ít nhất mới nhận được, tranGio: mỗi giờ bằng mấy trận thắng ở màn cao nhất,
// manhGio: mấy giờ được một mảnh của người đang mang, baoLai: vắng mấy phút thì tự mở bảng khi vào lại. Không cho tu vi (đã tự tích riêng) hay căn cơ, nên không làm lên cảnh giới nhanh hơn.
export const TREO = { toiDa: 12, itNhat: 10, tranGio: .1, manhGio: 4, baoLai: 30 };
// Rương thưởng của mỗi chương: đủ số sao thì mở. tran: vàng tính bằng số trận thắng, lt: linh thạch, phieu: phiếu quay. Mức khởi điểm, chưa duyệt.
export const RUONG = { sao: [10, 20, 30], qua: [{ tran: 2 }, { lt: 50 }, { lt: 50, phieu: 2 }] };
// Tranh trên thẻ bí kíp. Có tranh vẽ thật thì điền đường dẫn vào đây, chưa có thì game tự dựng hình 3D.
// Khoá hình: mã kỹ năng, atk, rate, heal và bốn thẻ rương; bản thức tỉnh thêm đuôi, ví dụ 'phan-thuc-tinh': 'tranh/ky-nang/phan-thuc-tinh.webp'.
// Khung thẻ 528:1224: khung1 tới khung5 theo cấp, khung6 thức tỉnh, khung7 thẻ dùng ngay (khung-linh).
const kn = k => `tranh/ky-nang/${k}.webp`, khung = k => `tranh/the/khung-${k}.webp`;
export const ART = { ...Object.fromEntries(['phan', 'anh', 'doc', 'lien', 'loi', 'suong', 'luan', 'chung', 'hoi', 'moc', 'muc', 'phong', 'cam', 'cung', 'diep', 'atk', 'rate'].flatMap(k => [k, k + '-thuc-tinh'].map(q => [q, kn(q)]))), ...Object.fromEntries(['heal', 'xuyen', 'tach', 'san', 'chan'].map(k => [k, kn(k)])),
  ...Object.fromEntries([1, 2, 3, 4, 5].map(n => ['khung' + n, khung('cap-' + n)])), khung6: khung('thuc-tinh'), khung7: khung('linh') };
// Tranh nền theo màn ở sảnh. y: chỗ chân nhân vật trong tranh, xem js/nen.js
export const NEN = { sanh: { tranh: 'tranh/nen/trang-chu.webp', y: .62 }, tu: { tranh: 'tranh/nen/tu-luyen.webp', y: .53 } };
export const CHAN_DUNG = { van: 'tranh/chan-dung/van.webp', lan: 'tranh/chan-dung/lan.webp' }, TRANH_CUOI = { van: 'tranh/chieu-cuoi/van.webp', lan: 'tranh/chieu-cuoi/lan.webp' };
// Các chỗ xem quảng cáo. Hiện là quảng cáo giả đếm vài giây (cua-hang.js). ngay: tổng số lượt mỗi ngày cho mọi chỗ, tuMan: chưa mời xem trước màn này. Số theo docs/12, chưa chốt.
export const ADS = { ngay: 20, tuMan: 4, x2: { luot: 10 }, hoiSinh: { luot: 3, mau: .5 }, doiThe: { luot: 3 }, tocDo3: { luot: 3, phut: 15 }, nangLuong: { luot: 4, cong: 10 }, phieu: { luot: 1, cong: 1 } };
// Cửa hàng, chỉ dùng linh thạch kiếm được. phieu: đổi 1 phiếu, tối đa mấy lần mỗi tuần. nl: giá từng lần mua năng lượng trong ngày.
export const SHOP = { phieu: { lt: 100, tuan: 5 }, nl: { cong: 30, gia: [50, 100, 150] } };
// Năng lượng: tối đa, mỗi trận tốn, số giây hồi 1, mấy màn đầu miễn phí
export const ENERGY = { max: 30, tran: 5, hoi: 8 * 60, mienPhi: 10 };
