// Luật quay. Không vẽ, không đọc giờ; số ngẫu nhiên do nơi gọi đưa vào, nên sau này máy chủ chạy lại đúng tệp này.
// Bảng số QUAY nằm ở kho-do.js. Màn tỷ lệ trong game đọc cùng bảng đó, nên con số cho người chơi xem luôn là con số đang chạy.
import { HANG } from './nhan-vat.js';
import { QUAY, monBang } from './kho-do.js';
export const BAC = Object.keys(HANG), BANG = Object.keys(QUAY.bang); // bậc xếp từ thường tới hiếm
const cao = b => BAC.indexOf(b), Q = b => QUAY.bang[b];
export const bacCua = bang => BAC.filter(b => Q(bang).tyLe[b]), monBac = (bang, b) => Object.keys(monBang(bang)).filter(id => monBang(bang)[id].hang === b);
export const mocCua = bang => BAC.filter(b => Q(bang).chac[b]); // các bậc có mốc chắc chắn, từ thấp tới cao
export const quayMoi = () => ({ tong: 0, dia: 0, thien: 0, moi: 0, lich: [] }); // dia, thien: số lượt đã quay từ lần gần nhất ra bậc đó hoặc cao hơn; moi: đã ra món mới trong những lượt đầu chưa
const tongTL = bang => bacCua(bang).reduce((a, b) => a + Q(bang).tyLe[b], 0);
// Tỷ lệ gốc của một bậc, và của từng món trong bậc
export const tyLe = (bang, b) => (Q(bang).tyLe[b] || 0) / tongTL(bang);
export const tyLeMon = (bang, id) => { const b = monBang(bang)[id].hang; return tyLe(bang, b) / monBac(bang, b).length; };
// Còn nhiều nhất bao nhiêu lượt nữa là chắc chắn có
export const conLai = (bang, q) => Object.fromEntries(mocCua(bang).map(b => [b, Math.max(1, Q(bang).chac[b] - q[b])]));
const boc = (rnd, L) => L[Math.min(L.length - 1, Math.floor(rnd() * L.length))];
function chonBac(bang, q, rnd) {
  let r = rnd() * tongTL(bang), bac = null; for (const b of bacCua(bang)) { bac = b; if ((r -= Q(bang).tyLe[b]) < 0) break; }
  for (const b of mocCua(bang)) if (q[b] + 1 >= Q(bang).chac[b] && cao(bac) < cao(b)) bac = b; return bac;
}
// Quay n lượt. q: bộ đếm của bảng (bị đổi tại chỗ), co: những món đang có. Trả về từng lượt: { id, moi } hoặc { id, manh }.
export function rut(bang, q, co, n, rnd) {
  const da = new Set(co), kq = [], L = bacCua(bang); for (let i = 0; i < n; i++) {
    const bac = chonBac(bang, q, rnd); let id = boc(rnd, monBac(bang, bac));
    // Lượt cuối của những lượt đầu mà vẫn chưa có gì mới thì ra một món chưa có: cùng bậc nếu còn, không thì bậc gần nhất phía trên rồi mới xuống dưới
    if (!q.moi && q.tong + 1 === QUAY.moiTrong && da.has(id)) { const v = L.indexOf(bac), chua = [...L.slice(v), ...L.slice(0, v).reverse()].map(b => monBac(bang, b).filter(x => !da.has(x))).find(l => l.length); if (chua) id = boc(rnd, chua); }
    const b = monBang(bang)[id].hang, moi = !da.has(id); da.add(id); q.tong++; if (moi) q.moi = 1; for (const m of mocCua(bang)) q[m] = cao(b) >= cao(m) ? 0 : q[m] + 1; kq.push(moi ? { id, moi } : { id, manh: Q(bang).manh[b] });
  } return kq;
}
// Tỷ lệ thật tính cả các mốc chắc chắn, khi quay rất nhiều lượt. Tính bằng xác suất từng trạng thái (đã quay bao nhiêu lượt chưa ra Địa, chưa ra Thiên), không phải quay thử.
export function tyLeThat(bang) {
  const M = mocCua(bang), kich = M.map(b => Q(bang).chac[b]), L = bacCua(bang), S = kich.reduce((a, b) => a * b, 1); let P = new Float64Array(S), ra; P[0] = 1; const mo = v => kich.map(k => { const x = v % k; v = Math.floor(v / k); return x; }), dong = d => d.reduceRight((a, x, i) => a * kich[i] + x, 0);
  for (let vong = 0; vong < Math.max(...kich) * 12; vong++) { const N = new Float64Array(S); ra = Object.fromEntries(L.map(b => [b, 0])); for (let v = 0; v < S; v++) { if (!P[v]) continue; const d = mo(v), san = M.filter((b, i) => d[i] + 1 >= kich[i]).at(-1); for (const b0 of L) { const p = P[v] * tyLe(bang, b0), b = san && cao(b0) < cao(san) ? san : b0; ra[b] += p; N[dong(d.map((x, i) => cao(b) >= cao(M[i]) ? 0 : x + 1))] += p; } } for (const i in N) P[i] = (P[i] + N[i]) / 2; }
  return ra;
}
