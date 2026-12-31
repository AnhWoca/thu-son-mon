// Năng lượng, tốc độ 3x, lượt xem quảng cáo trong ngày và đồ đổi ở cửa hàng. Không vẽ, không tự đọc giờ: nơi gọi đưa giờ và mã ngày vào, nên sau này máy chủ chạy lại đúng tệp này.
// Mọi con số ở ADS, ENERGY, SHOP (so-lieu.js). Trạng thái nằm ở ô `ti` của bản lưu.
import { ADS, ENERGY, SHOP } from './so-lieu.js';
export const tiMoi = now => ({ nl: ENERGY.max, at: now, nhanh: 0, ngay: { so: 0, qc: {}, mua: 0 }, tuan: { so: 0, doi: 0 } });
const so = (x, d, hi) => Number.isFinite(x) && x >= 0 ? Math.min(x, hi) : d, nguyen = (x, d, hi) => Math.floor(so(x, d, hi)), obj = x => x && typeof x === 'object' ? x : {};
export function sachTi(d, now) {
  const r = obj(d), n = obj(r.ngay), w = obj(r.tuan), s = tiMoi(now); s.nl = nguyen(r.nl, ENERGY.max, 9999); s.at = Math.min(so(r.at, now, Infinity), now); s.nhanh = so(r.nhanh, 0, 1e6); s.ngay.so = nguyen(n.so, 0, 1e9); s.ngay.mua = nguyen(n.mua, 0, 99); s.tuan = { so: nguyen(w.so, 0, 1e9), doi: nguyen(w.doi, 0, 99) };
  for (const k in ADS) if (ADS[k].luot) { const v = nguyen(obj(n.qc)[k], 0, 99); if (v) s.ngay.qc[k] = v; } return s;
}
// Sang ngày, sang tuần mới thì đếm lại từ đầu. Tuần bắt đầu từ thứ hai.
export const tuanCua = day => Math.floor((day + 3) / 7);
export function lamMoiTi(ti, day) { if (ti.ngay.so !== day) ti.ngay = { so: day, qc: {}, mua: 0 }; const w = tuanCua(day); if (ti.tuan.so !== w) ti.tuan = { so: w, doi: 0 }; return ti; }
// Năng lượng tự hồi tới mức tối đa. Quà, quảng cáo và mua được vượt mức; đang vượt thì ngừng hồi.
export function hoiNl(ti, now) { if (ti.nl >= ENERGY.max || ti.at > now) { ti.at = now; return ti.nl; } const n = Math.floor((now - ti.at) / (ENERGY.hoi * 1000)); if (n > 0) { ti.nl = Math.min(ENERGY.max, ti.nl + n); ti.at = ti.nl >= ENERGY.max ? now : ti.at + n * ENERGY.hoi * 1000; } return ti.nl; }
// Còn bao nhiêu giây nữa thì đủ `can` năng lượng
export const choNl = (ti, now, can = ENERGY.tran) => ti.nl >= can ? 0 : Math.ceil((can - ti.nl) * ENERGY.hoi - (now - ti.at) / 1000);
export const giaTran = m => m.tamMa || m.so <= ENERGY.mienPhi ? 0 : ENERGY.tran;
export function tieuNl(ti, now, n) { hoiNl(ti, now); if (ti.nl < n) return false; ti.nl -= n; return true; }
// Còn mấy lượt xem ở một chỗ, đã tính cả mức chung trong ngày
export const conQC = (ti, day, k) => { const q = lamMoiTi(ti, day).ngay.qc, tong = Object.values(q).reduce((a, b) => a + b, 0); return Math.max(0, Math.min(ADS[k].luot - (q[k] || 0), ADS.ngay - tong)); };
export const tinhQC = (ti, day, k) => { if (conQC(ti, day, k) < 1) return false; ti.ngay.qc[k] = (ti.ngay.qc[k] || 0) + 1; return true; };
// Giá mua năng lượng lần tới trong ngày, hết lượt thì trả về 0
export const giaNl = (ti, day) => SHOP.nl.gia[lamMoiTi(ti, day).ngay.mua] || 0;
export const conDoi = (ti, day) => Math.max(0, SHOP.phieu.tuan - lamMoiTi(ti, day).tuan.doi);
