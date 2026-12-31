// Lưu tiến độ, ví và sổ ghi. Mọi thay đổi về đồ của người chơi đều đi qua đây.
// Sau này có tài khoản thì chỉ thay STORE và CLOCK bằng bản gọi máy chủ, phần còn lại giữ nguyên.
import { UPS, UPS_O, LUAT } from './so-lieu.js';
import { chuyenBac } from './canh-gioi.js';
import { dien, sachTen, sachMat } from './ngoai-hinh.js';
import { NHAN_VAT, SAO_NV, doiTran } from './nhan-vat.js';
import { quayMoi, rut, BANG } from './luat-quay.js';
import { DO, MON, QUAY, coSao } from './kho-do.js';
import { tiMoi, sachTi } from './tien-ich.js';
import { SACH_0, sachTran, MAC_0, macTran } from './tran-so-lieu.js';
export const CLOCK = { now: () => Date.now(), day: (t = CLOCK.now()) => Math.floor((t + 7 * 36e5) / 864e5) }; // ngày mới tính từ 0 giờ Việt Nam
const KEY = 'gw-luu', BAK = 'gw-luu-truoc';
export const STORE = {
  read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
const V = 4, num = (x, d = 0, hi = 1e12) => Number.isFinite(x) && x >= 0 ? Math.min(x, hi) : d, int = (x, d, hi) => Math.floor(num(x, d, hi)), obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
// Mã phần thưởng đã phát: thưởng một lần (qua màn lần đầu, đột phá) giữ mãi, mã từng trận, mã nhiệm vụ và mã lượt quay chỉ giữ những mã gần nhất
const gon = L => { for (const [dau, giu] of [['tran-', 200], ['viec-', 60], ['quay-', 60], ['doi-', 60], ['treo-', 60]]) { let thua = L.filter(x => x.startsWith(dau)).length - giu; if (thua > 0) L = L.filter(x => !x.startsWith(dau) || thua-- <= 0); } return L; };
const fresh = () => ({ v: V, who: 'van', ten: '', dien: {}, faces: {}, mat: {}, nv: [], doi: [], sao: {}, manh: {}, do: [], quay: Object.fromEntries(BANG.map(b => [b, quayMoi()])), sach: structuredClone(SACH_0), mac: { ...MAC_0 }, tu: { step: 0, xp: 0, cc: 0, up: { tam: 0, kiem: 0, ho: 0 }, at: CLOCK.now() }, man: { mo: 1, sao: {} }, wallet: { vang: 0, lt: 0, ngoc: 0, phieu: 0 }, viec: { ngay: { so: 0, dem: {}, nhan: [] }, tuan: { so: 0, dem: {}, nhan: [] } }, treo: { at: 0, du: 0, n: 0 }, ti: tiMoi(CLOCK.now()), so: [], da: [], dem: { tran: 0, thang: 0 } });
// Bản lưu cũ nâng dần lên bản mới, mỗi bước một hàm
const GIO_CU = [.01, .05, .25, 1, 4, 8, 14, 20, 30, 50, 60, 75, 90, 110, 130, 150, 180, 220, 260, 300, 340, 390, 450, 520, 600, 690, 800]; // giờ tu luyện mỗi tầng của bản lưu 2, chỉ để đổi bản cũ
const UP = {
  1: d => { const q = obj(obj(d.stage)['cong-nui']); return { ...d, v: 2, man: { mo: Math.max(1, int(q.open, 1, 10)), sao: {} } }; }, // bậc của Cổng Núi thành màn theo thứ tự
  2: d => { const t = obj(d.tu), s = int(t.step, 0, 26); return { ...d, v: 3, tu: { ...t, ...chuyenBac(LUAT, s, num(t.xp) / Math.round(3 * 1.22 ** s * GIO_CU[s] * 3600)) } }; }, // 27 tầng cũ thành 25 bậc, giữ cảnh giới và tỷ lệ tu vi, thêm căn cơ
  3: d => { const w = obj(d.wallet); return { ...d, v: 4, wallet: { ...w, lt: int(w.lt, 0) + int(w.ltMua, 0) } }; } // gộp ô linh thạch mua vào linh thạch: tiền nạp thật nay là tiên ngọc
};
const LICH = 100; // lịch sử quay giữ 100 lượt gần nhất, mỗi dòng [giờ, người, số mảnh], số mảnh 0 là món mới
export function clean(raw) {
  const r = obj(raw); let d = r; while (d.v < V && UP[d.v]) d = UP[d.v](d); const s = fresh(), t = obj(d.tu), w = obj(d.wallet);
  if (d.who === 'lan') s.who = 'lan'; s.ten = sachTen(d.ten); /* bản lưu cũ chưa có tên thì để trống, game sẽ mời đặt tên một lần */ for (const id of ['van', 'lan']) { if (obj(d.dien)[id]) s.dien[id] = dien(id, d.dien[id]); s.mat[id] = sachMat(obj(d.mat)[id]); const f = obj(obj(d.faces)[id]); s.faces[id] = Object.fromEntries(Object.entries(f).filter(([, v]) => Number.isFinite(v) ? v >= -50 && v <= 150 : typeof v === 'string' && v.length < 20)); }
  if (Array.isArray(d.nv)) s.nv = [...new Set(d.nv)].filter(id => Object.hasOwn(NHAN_VAT, id)); if (Array.isArray(d.doi)) s.doi = doiTran(d.doi).map(q => q.id); for (const id in MON) { const a = int(obj(d.sao)[id], 0, SAO_NV.max), b = int(obj(d.manh)[id], 0, 99999); if (a > 1) s.sao[id] = a; if (b) s.manh[id] = b; } if (Array.isArray(d.do)) s.do = [...new Set(d.do)].filter(id => Object.hasOwn(DO, id)); for (const w in s.dien) if (Object.hasOwn(DO, s.dien[w].ao) && !s.do.includes(s.dien[w].ao)) s.dien[w].ao = 'goc'; { const cu = obj(d.quay), Q = 'tong' in cu ? { nguoi: cu } : cu; /* 0.29.0 chỉ có một bảng quay */ for (const b of BANG) { const q = obj(Q[b]), k = s.quay[b], c = QUAY.bang[b].chac; k.tong = int(q.tong, 0); k.moi = q.moi ? 1 : 0; k.dia = int(q.dia, 0, c.dia - 1); k.thien = int(q.thien, 0, c.thien - 1); if (Array.isArray(q.lich)) k.lich = q.lich.filter(x => Array.isArray(x) && Number.isFinite(x[0]) && Object.hasOwn(MON, x[1])).slice(-LICH).map(x => [x[0], x[1], int(x[2], 0, 9999)]); } } s.sach = sachTran(d.sach); s.mac = macTran(d.mac);
  s.tu.step = int(t.step, 0, LUAT.cuoi); s.tu.xp = num(t.xp, 0, LUAT.canTuVi(s.tu.step)); s.tu.cc = num(t.cc, 0, LUAT.canCanCo(s.tu.step)); { const n = obj(t.ngay); if (Number.isInteger(n.so)) s.tu.ngay = { so: n.so, van: num(n.van), danTV: int(n.danTV, 0), danCC: int(n.danCC, 0) }; } for (const u of [...UPS, ...UPS_O]) s.tu.up[u.k] = int(obj(t.up)[u.k], 0, 200); s.tu.at = Math.min(num(t.at, CLOCK.now(), Infinity), CLOCK.now());
  { const q = obj(d.man); s.man.mo = Math.max(1, int(q.mo, 1, 999)); for (const [k, v] of Object.entries(obj(q.sao)).slice(0, 999)) if (k.length < 24) s.man.sao[k] = int(v, 0, 3); }
  s.ti = sachTi(d.ti, CLOCK.now()); { const q = obj(d.treo); s.treo = { at: Math.min(num(q.at, 0, Infinity), CLOCK.now()), du: num(q.du, 0, 1e6), n: int(q.n, 0, 1e6) }; }
  for (const k of ['ngay', 'tuan']) { const q = obj(obj(d.viec)[k]), v = s.viec[k]; v.so = int(q.so, 0); for (const [m, n] of Object.entries(obj(q.dem)).slice(0, 20)) if (m.length < 12) v.dem[m] = int(n, 0); if (Array.isArray(q.nhan)) v.nhan = q.nhan.filter(x => typeof x === 'string' && x.length < 12).slice(0, 20); }
  for (const k in s.wallet) s.wallet[k] = int(w[k], 0); if (Array.isArray(d.so)) s.so = d.so.slice(-80); if (Array.isArray(d.da)) s.da = gon(d.da.filter(x => typeof x === 'string' && x.length < 60)); for (const k in s.dem) s.dem[k] = int(obj(d.dem)[k], 0); return s;
}
export function openSave() {
  const old = STORE.read(KEY) || STORE.read(BAK), first = !old, s = clean(old);
  if (first) { const st = STORE.read('tsm-stone'); if (Number.isFinite(st)) s.wallet.vang = int(st, 0, 1e6); if (STORE.read('tsm-who') === 'lan') s.who = 'lan'; } // linh thạch của bản chơi thử đổi thành vàng
  let last = JSON.stringify(s); const subs = new Set();
  const S = {
    s, first, onChange: f => subs.add(f),
    keep() { const j = JSON.stringify(s); if (j === last) return; try { localStorage.setItem(BAK, last); } catch {} if (STORE.write(KEY, s)) last = j; },
    // Phát đồ. id là mã của lần phát: phát lại cùng mã thì bỏ qua, nên mất mạng hay bấm hai lần không bị nhân đôi.
    give(id, items, why) { if (s.da.includes(id)) return false; s.da.push(id); s.da = gon(s.da); for (const id of items.nv || []) if (!s.nv.includes(id)) s.nv.push(id); /* nv: nhân vật phụ, do: đồ sưu tầm */ for (const id of items.do || []) if (Object.hasOwn(DO, id) && !s.do.includes(id)) s.do.push(id); for (const [id, n] of Object.entries(items.manh || {})) if (Object.hasOwn(MON, id)) { s.manh[id] = Math.max(0, (s.manh[id] || 0) + Math.floor(n)); s.so.push([CLOCK.now(), 'manh-' + id, Math.floor(n), why]); } /* manh: mảnh nâng sao của từng người, từng món */ if (items.nl > 0) s.ti.nl += Math.floor(items.nl); if (items.nhanh > 0) s.ti.nhanh += items.nhanh; /* nl: năng lượng, nhanh: số giây tốc độ 3x */ for (const k in items) if (Object.hasOwn(s.wallet, k) && k !== 'ngoc' && items[k]) { /* tiên ngọc chỉ đến từ nạp tiền, không bao giờ phát tặng */ s.wallet[k] = Math.max(0, Math.round(s.wallet[k] + items[k])); s.so.push([CLOCK.now(), k, Math.round(items[k]), why]); } if (s.so.length > 80) s.so.splice(0, s.so.length - 80); S.keep(); subs.forEach(f => f()); return true; },
    has: (k, n) => s.wallet[k] >= n,
    spend(k, n, why) { if (!S.has(k, n)) return false; s.wallet[k] -= n; s.so.push([CLOCK.now(), k, -n, why]); if (s.so.length > 80) s.so.shift(); S.keep(); subs.forEach(f => f()); return true; },
    // Nâng một sao cho nhân vật phụ hoặc món đồ bằng mảnh của chính người đó, món đó
    nangSao(id) { const a = s.sao[id] || 1, can = SAO_NV.can[a - 1]; if (!coSao(id) || a >= SAO_NV.max || (s.manh[id] || 0) < can) return false; s.manh[id] -= can; s.sao[id] = a + 1; s.so.push([CLOCK.now(), 'manh-' + id, -can, 'nang-sao']); S.keep(); subs.forEach(f => f()); return true; },
    // Quay: trừ phiếu, bộ đếm, lịch sử và đồ nhận được ghi trong cùng một lần lưu, nên tắt máy giữa chừng không mất phiếu cũng không quay lại được.
    // Mảnh thừa của người hay món đã đủ sao, và mọi lượt ra bộ trang phục đã có, đổi thành linh thạch.
    quay(bang, n, rnd = Math.random) {
      const gia = QUAY.gia * n, q = s.quay[bang]; if (!q || !S.has('phieu', gia)) return null; const nguoi = bang === 'nguoi', kq = rut(bang, q, nguoi ? s.nv : s.do, n, rnd), moi = [], manh = {}, gio = CLOCK.now(); let lt = 0;
      for (const k of kq) { if (k.moi) moi.push(k.id); else { const can = !coSao(k.id) ? 0 : SAO_NV.can.slice((s.sao[k.id] || 1) - 1).reduce((a, b) => a + b, 0) - (s.manh[k.id] || 0) - (manh[k.id] || 0), giu = Math.max(0, Math.min(k.manh, can)); if (giu) manh[k.id] = (manh[k.id] || 0) + giu; if (giu < k.manh) { k.lt = (k.manh - giu) * QUAY.doiManh; lt += k.lt; k.manh = giu; } } q.lich.push([gio, k.id, k.moi ? 0 : k.manh || 0]); }
      q.lich = q.lich.slice(-LICH); s.wallet.phieu -= gia; s.so.push([gio, 'phieu', -gia, 'quay-' + bang]); S.give(`quay-${gio}-${bang}-${q.tong}`, { [nguoi ? 'nv' : 'do']: moi, manh, ...(lt && { lt }) }, 'quay-' + bang); return kq;
    },
    code: () => btoa(unescape(encodeURIComponent(JSON.stringify(s)))),
    load(code) { let d; try { d = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); } catch { return false; } if (!d || d.v === undefined || !d.tu) return false; const c = clean(d); for (const k in s) delete s[k]; Object.assign(s, c); S.keep(); subs.forEach(f => f()); return true; }
  }; if (first) { last = ''; S.keep(); } return S;
}
