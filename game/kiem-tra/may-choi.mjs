// Máy tự chơi, bản ghi trận và dấu vân tay trạng thái.
// Tệp này không dùng thứ gì riêng của Node hay trình duyệt, để chạy được y hệt ở mọi nơi.
import { quanhKn } from '../js/nhan-vat.js';
import { createSim } from '../js/sim.js';
import { SKILLS } from '../js/tran-so-lieu.js';
import { sin, cos, hypot } from '../js/toan.js';

export const KIEU = { tay: 'không chiêu cuối', chieu: 'có chiêu cuối' };
export const TOI_DA = 60 * 600; // quá 10 phút mà chưa xong thì coi là kẹt trận

// Dấu vân tay: gộp từng bit của mọi con số đang có trong trận. Lệch một chữ số cuối cũng ra dấu khác. Bỏ qua `d` là số liệu gốc của quái, không đổi trong trận.
const f64 = new Float64Array(1), u32 = new Uint32Array(f64.buffer);
export function dauVan(s) {
  let h = 0x811c9dc5; const seen = new Set();
  const u = x => { h = Math.imul(h ^ x, 0x01000193); h ^= h >>> 15; };
  const so = x => { f64[0] = x; u(u32[0]); u(u32[1]); };
  const di = v => {
    if (typeof v === 'number') so(v);
    else if (typeof v === 'string') for (let i = 0; i < v.length; i++) u(v.charCodeAt(i));
    else if (v === null || typeof v !== 'object') u(v === true ? 1 : v === false ? 2 : 3);
    else if (seen.has(v)) u(4); // quái được nhắc lại từ thanh kiếm đang bay
    else {
      seen.add(v);
      if (v instanceof Map || v instanceof Set) { u(v.size); for (const x of v) di(x); }
      else for (const k of Object.keys(v)) if (k !== 'd') { di(k); di(v[k]); }
    }
  };
  di(s); return (h >>> 0).toString(16).padStart(8, '0');
}

// Trong mỗi bước, các lệnh được làm trước rồi mới tính bước đó
const lam = (g, [, lenh, x]) => ({ chon: () => g.choose(x), chieu: () => g.ult(), keo: () => g.move(x), tuDong: () => g.setAuto(x), doi: () => g.doiThe(x), ve: () => g.ve(x) })[lenh]();

// Chọn thẻ: 'bua' lấy thẻ đầu, 'don' dồn vào bí kíp đang cao cấp nhất
const chonThe = { bua: () => 0, don: s => { const L = k => SKILLS[k] ? !s.lv[k] && quanhKn[k] ? 2.5 : s.lv[k] + (SKILLS[k].nen ? -.5 : 0) : -1; return s.pick.reduce((b, k, i) => L(k) > L(s.pick[b]) ? i : b, 0); },
  // người chơi bình thường: phần lớn nâng cái đang có, thỉnh thoảng thử cái lạ
  thuong: (s, x) => x < .3 ? Math.floor(x / .3 * s.pick.length) : chonThe.don(s) };

// Người vẽ khéo: vẽ vòng quanh chỗ đông nhất, hoặc nét thẳng qua nhiều con nhất, cái nào trúng nhiều hơn thì lấy
function veKheo(s) {
  const song = s.mobs.filter(m => m.hp > 0 && !m.under && m.st !== 'come' && m.z > -20), gia = m => m.d.boss ? 6 : 1; let tot = null, nhieu = 4;
  for (const m of song) { const r = 1.9, x = Math.max(-1.7, Math.min(1.7, m.x)), z = Math.min(m.z, -1.5), n = song.reduce((a, e) => a + (hypot(e.x - x, e.z - z) < r ? gia(e) * 1.6 : 0), 0); if (n > nhieu) { nhieu = n; tot = Array.from({ length: 17 }, (_, i) => [x + sin(i * Math.PI / 8) * r, z + cos(i * Math.PI / 8) * r]); } }
  for (let g = -6; g <= 6; g++) { const x = g * .55, n = song.reduce((a, e) => { const k = (1.5 - e.z) / 21.5; return a + (Math.abs(e.x - (s.x + (x - s.x) * k)) < .55 + e.d.r / 2 ? gia(e) * 1.4 : 0); }, 0); if (n > nhieu) { nhieu = n; tot = [[s.x, .5], [x, -20]]; } }
  return tot;
}

// Chơi một trận với số liệu cfg. `keo` bật thì máy kéo nhân vật qua lại để thử cả thao tác đó.
export function choi({ seed, who = 'van', kieu = 'chieu', the = 'thuong', cfg, keo = false, ve = false }) {
  const g = createSim(seed, who, cfg), lenh = [], ra = (t, k, x) => { const l = [t, k, x]; lenh.push(l); lam(g, l); };
  let n = 0, dong = 0, chon = 0, r = seed * 2654435761 >>> 0; const may = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296, max18 = () => Object.values(g.s.lv).filter(v => v >= 5).length; let do18 = null, truKet = 0;
  if (kieu !== 'tay') ra(0, 'tuDong', true);
  while (!g.s.over && n < TOI_DA) {
    while (g.s.pick) { ra(n, 'chon', chonThe[the](g.s, may())); chon++; }
    if (keo && n % 200 === 0) ra(n, 'keo', ((n / 200 * 5 + seed) % 7 - 3) * .9);
    if (ve && g.s.y >= 1 && n % 10 === 0) { const d = veKheo(g.s); if (d) ra(n, 've', d); }
    g.tick(); n++; if (do18 === null && g.s.wave >= 18) do18 = max18(); if (!truKet && g.s.wave >= cfg.waves.length) truKet = n; dong = Math.max(dong, g.s.mobs.length); g.drain();
  }
  const s = g.s;
  return { thang: s.win, ket: !s.over, giay: n / 60, buoc: n, cong: s.gate / s.gateMax, conCong: s.gate, chon, dot: s.wave, giet: s.kills, dong, do18, trum: truKet ? (n - truKet) / 60 : 0, bikip: { ...s.lv }, dau: dauVan(s), lenh };
}

// Số liệu trận có hàm bên trong (ngưỡng lên cấp). Đổi hàm thành bảng để gửi sang nơi khác được, và mở lại khi tính. Ngưỡng vô hạn thành ô trống.
export const goi = cfg => Object.fromEntries(Object.entries(cfg).map(([k, v]) => [k, typeof v === 'function' ? { bang: Array.from({ length: 100 }, (_, n) => v(n)) } : v]));
export const mo = g => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v && v.bang ? n => v.bang[n] ?? Infinity : v]));

// Tính lại một bản ghi { seed, who, cfg đã gói, lenh, buoc }. Cứ `cach` bước lấy một dấu vân tay.
export function tinhLai(b, cach = 0) {
  const g = createSim(b.seed, b.who, mo(b.cfg)), moc = []; let i = 0, n = 0;
  while (!g.s.over && n < b.buoc) {
    while (i < b.lenh.length && b.lenh[i][0] === n) lam(g, b.lenh[i++]);
    if (g.s.pick) break; // bản ghi không chọn thẻ ở đây: trận đã trôi khác đi
    g.tick(); n++; g.drain(); if (cach && n % cach === 0) moc.push(dauVan(g.s));
  }
  return { thang: g.s.win, xong: g.s.over, buoc: n, conCong: g.s.gate, giet: g.s.kills, dau: dauVan(g.s), moc };
}
