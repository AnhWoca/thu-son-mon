// Nét vẽ đường kiếm: chia nhỏ, đo dài, nhận hình. Chỉ tính toán, nên phần tính trận và phần vẽ dùng chung một cách nhìn.
import { hypot } from './toan.js';
import { VE } from './tran-so-lieu.js';
const kep = (x, a, b) => Math.min(b, Math.max(a, x)), tron = x => Math.round(x * 10) / 10;
// Chia đường gấp khúc thành các điểm cách đều nhau `buoc`, dừng ở độ dài `toi`
export function chia(p, buoc = VE.buoc, toi = VE.dai) {
  const o = [p[0]]; let du = 0, dai = 0; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, d = hypot(dx, dz); let a = buoc - du; while (a <= d) { if (dai + buoc > toi) return o; dai += buoc; o.push([ax + dx * a / d, az + dz * a / d]); a += buoc; } du = d - (a - buoc); }
  return o;
}
const cat = (a, b, c, d) => { const q = (o, p, r) => (p[0] - o[0]) * (r[1] - o[1]) - (p[1] - o[1]) * (r[0] - o[0]); return q(a, b, c) * q(a, b, d) < 0 && q(c, d, a) * q(c, d, b) < 0; };
const dienTich = p => Math.abs(p.reduce((s, [x, z], i) => { const [u, w] = p[(i + 1) % p.length]; return s + x * w - u * z; }, 0)) / 2;
// Vòng kín: nét cắt chính nó, hoặc điểm cuối về gần một điểm cũ. Trả về các đỉnh của vòng, không có thì null
export function vongKin(p) {
  const n = p.length, bo = Math.round(VE.boCuoi / VE.buoc); let v = null;
  for (let i = 0; i < n - 3 && !v; i++) for (let j = n - 2; j > i + 1; j--) if (cat(p[i], p[i + 1], p[j], p[j + 1])) { v = p.slice(i + 1, j + 1); break; }
  if (!v || dienTich(v) < VE.dienTich) { v = null; for (let i = 0; i < n - bo; i++) if (hypot(p[i][0] - p[n - 1][0], p[i][1] - p[n - 1][1]) < VE.gan) { v = p.slice(i); break; } }
  return v && dienTich(v) >= VE.dienTich ? v : null;
}
export const trong = (v, x, z) => { let t = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if (v[i][1] > z !== v[j][1] > z && x < (v[j][0] - v[i][0]) * (z - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) t = !t; return t; };
// diem: các điểm người chơi vẽ trên mặt sân. Trả về { tay, vong, thang } đã chuẩn hoá, nét quá ngắn thì null
export function docNet(diem) {
  if (!Array.isArray(diem) || diem.length < 2) return null; const p = chia(diem.slice(0, 400).map(([x, z]) => [tron(kep(+x || 0, -VE.nua, VE.nua)), tron(kep(+z || 0, VE.xa, VE.day))])), dai = (p.length - 1) * VE.buoc; if (dai < VE.ngan) return null;
  const vong = vongKin(p), a = p[0], b = p[p.length - 1]; return { tay: p, vong, thang: !vong && hypot(b[0] - a[0], b[1] - a[1]) / dai >= VE.thang };
}
