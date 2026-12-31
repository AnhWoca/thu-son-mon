// Dòng phi kiếm đánh thường và Phân Quang Kiếm Vũ (mã duyệt kn-phan, bản 3). Chỉ vẽ: số kiếm, đích và sát thương do phần tính trận quyết định.
// Thiết kế và lý do từng con số: docs/kho-thiet-ke/kn-phan.md
import { KIEU_MOI } from './kieu-ve.js';
import { clamp } from './kit.js';
import { MAU_TT } from './hao-quang.js';
import { CO_KN } from './tran-so-lieu.js';
// Cấp 0 là kiếm thường khi chưa có Phân Quang. co: cỡ kiếm, dai: độ dài vệt (phần đường bay), ngang: nửa bề ngang vệt, mo: độ xoè tối đa, sang/dam: màu lõi và màu vệt
export const CAP = [
  { co: .7, dai: .34, ngang: .056, mo: .98, sang: '#d6fff4', dam: '#1fc7a6' },
  { co: .735, dai: .36, ngang: .063, mo: 1.54, sang: '#cfe9e6', dam: '#5fa9a6' },
  { co: .784, dai: .42, ngang: .077, mo: 2.03, sang: '#8fd0ff', dam: '#2f86f0' },
  { co: .84, dai: .47, ngang: .087, mo: 2.45, sang: '#d5b3ff', dam: '#7d3fe0', doi: true },
  { co: .896, dai: .52, ngang: .101, mo: 2.8, sang: '#ffee8a', dam: '#f0ae00', bui: .12, tran: 1 },
  { co: .966, dai: .58, ngang: .115, mo: 3.08, sang: '#ffd060', dam: '#f57a00', bui: .24, tran: 1, ruby: true },
  { co: 1.134, dai: .62, ngang: .112, mo: 3.36, sang: '#7dffe0', dam: '#00c49e', bui: .3, tran: 3, ngoc: true }];
const PI = Math.PI, QUANG = 19, ra = u => clamp(.3 + u * 4); // kiếm lớn dần khi rời tay, để không che nhân vật
const LECH = .56, tre = p => p.da ? 0 : p.sl > 1 ? (p.i * .618 + (p.id - p.i) * .137) % 1 * LECH : 0; // các thanh rời tay so le nhau; thanh đi sau bay nhanh hơn nên vẫn trúng đúng lúc phần tính trận định
const hoa = u => Math.sin(PI * Math.pow(clamp(u), .52)); // bung ra hai bên thật nhanh rồi uốn chụm vào đích

export function createPhan({ dong, blade, part: part0, wave, burst: burst0, girl, hq, kiemLon, rieng }) {
  const part = (k, x, y, z, a, b, c, L, s, ...o) => part0(k, x, y, z, a, b, c, L, s * CO_KN, ...o), burst = (k, x, y, z, n, v, L, s, ...o) => burst0(k, x, y, z, n, v * CO_KN, L, s * CO_KN, ...o);
  let nay = .016, gio = 0, vong = 0; const chop = [], TT = girl ? MAU_TT.phanLan : MAU_TT.phan;
  return {
    // Một thanh kiếm đang bay. Cả đợt xoè đều hai bên theo thứ tự trong đợt, nên đếm được đúng số kiếm
    bay(p, n, Q, sach = '') { const doc = sach === 'doc', L = CAP[n], tx = p.m.x - p.x, tz = p.m.z - p.z, d = Math.hypot(tx, tz) || .001; p.d0 ||= Math.max(d, 1); const u0 = clamp(1 - d / p.d0), tr = p.tr ??= tre(p); if (u0 < tr) return; const u = (u0 - tr) / (1 - tr), lui = (u0 - u) * p.d0 / d, cho = p.sl > 1 ? (p.i + .5) / p.sl * 2 - 1 : (p.id % 2 ? .5 : -.5), o = cho * L.mo * hoa(u) * clamp(p.d0 / 9, .3, 1.1);
      let x = p.x - tx * lui - tz / d * o, z = p.z - tz * lui + tx / d * o; const y1 = p.m.d.boss ? 1.6 : p.m.d.fly || .9, k = clamp(u * 1.6), y = p.y + (y1 - p.y) * k + Math.sin(PI * u) * 1.2;
      // đổi mục tiêu thì điểm bay nhảy chỗ: dời dần sang trong khoảng 0,15 giây để vệt không gãy góc
      const e = p.em ||= { x, z, ox: 0, oz: 0, m: p.m }; if (e.m !== p.m || Math.hypot(x - e.x, z - e.z) > 45 / (1 - tr) * nay + .3) { e.ox += e.x - x; e.oz += e.z - z; e.m = p.m; } e.x = x; e.z = z; const g = Math.exp(-nay * 14); e.ox *= g; e.oz *= g; x += e.ox; z += e.oz;
      const dam = L.ngoc ? TT.dam : n || !girl ? L.dam : '#9a68ff', sang = L.ngoc ? TT.sang : rieng ? rieng.sang : n || !girl ? L.sang : '#eadcff', v = dong.keo(p.id * 4, x, y, z, dam, L.ngang * (doc ? 2.2 : 1), QUANG * L.dai * Q.dai, sang, L.ngoc ? 2 : 1); if (!v) return;
      if (L.doi && Q.doi) { const w = Math.sin(u * 11) * .28; dong.keo(p.id * 4 + 3, x - v.dz * w, y, z + v.dx * w, sang, .035, QUANG * L.dai * .8, '#ffffff', 1); }
      // thức tỉnh: thần kiếm, thanh giữa là kiếm chủ to gần gấp đôi
      if (doc) { const s = CO_KN * (2.8 + n * .3) * ra(u) * (p.da ? .8 : 1); if (!kiemLon(x - v.dx * s * .5, y - v.dy * s * .5, z - v.dz * s * .5, v.dx || .001, v.dy, v.dz, s, L.ngoc ? TT : { ...TT, sang, dam }, L.ngoc ? 1 : .7)) blade(x, y, z, v.dx || .001, v.dy, v.dz, L.co * 2.6 * ra(u), dam, 1, 0, .8); } // Độc Kiếm: một thanh lớn, chính là phi kiếm đang cưỡi
      else if (L.ngoc) { const chu = p.i === p.sl >> 1, s = (chu ? 3.8 : 1.26) * ra(u); if (chu && kiemLon(x - v.dx * s * .5, y - v.dy * s * .5, z - v.dz * s * .5, v.dx || .001, v.dy, v.dz, s, TT)); else hq.than(x - v.dx * s * .5, y - v.dy * s * .5, z - v.dz * s * .5, v.dx || .001, v.dy, v.dz, s, TT, 1, chu, p.i); }
      else if (rieng) blade(x, y, z, v.dx || .001, v.dy, v.dz, L.co * 1.35 * ra(u) * (p.k === 'con' || sach === 'anh' ? .74 : 1), rieng.luoi, 5.98, 0, .95); // phi kiếm trang bị: to và đậm màu riêng để nhận ra ngay trong trận
      else blade(x, y, z, v.dx || .001, v.dy, v.dz, L.co * ra(u) * (p.k === 'con' || sach === 'anh' ? .74 : 1), dam, L.ruby ? 3 : 1, 0, n > 3 ? .8 : .65);
      if (rieng && Math.random() < .16 * Q.bui) part(rieng.hat, x, y, z, Math.random() - .5, rieng.hat ? -.5 : .8, Math.random() - .5, .55, rieng.hat ? 15 : 20, rieng.hat === 2 ? '#bfe8ff' : rieng.luoi, { g: rieng.hat ? -2 : 1 });
      if (L.bui && Math.random() < L.bui * Q.bui) part(0, x, y, z, Math.random() - .5, -.6, Math.random() - .5, .5, 17, L.ngoc && Math.random() < .5 ? '#ffe08a' : sang, { g: -2 }); },
    trung(m, n) { const L = CAP[n], x = m.x, y = m.d.fly || .9, z = m.z + m.d.r * .5; if (L.ngoc) { if (chop.length < 6 && !chop.some(c => c[3] > .35 && Math.hypot(c[0] - x, c[2] - z) < 1.1)) chop.push([x, y, z, 1]); return; } const s = 92 * (.8 + L.co * .3), c = n || !girl ? L.dam : '#9a68ff'; if (KIEU_MOI) { const K = globalThis.CHEM ||= []; if (K.length < 14) K.push({ x, y, z, t: 0, a: Math.random() * 6.28, s: .62 + n * .09, c }); for (let i = 0; i < 2 + (n >> 1); i++) part(0, x, y, z, (Math.random() - .5) * 7, 1.5 + Math.random() * 2, (Math.random() - .5) * 7, .3, 26, c, { g: -8 }); return; } part(3, x, y, z, 0, 0, 0, .2, s, rieng ? rieng.sang : L.sang, { w: 0 }); if (rieng) for (let i = 0; i < 2; i++) part(rieng.hat, x, y, z, (Math.random() - .5) * 5, 1.5, (Math.random() - .5) * 5, .4, 18, rieng.luoi, { g: -5 }); if (L.doi || L.tran) part(3, x, y, z, 0, 0, 0, .24, s * .8, c, { w: 9 }); if (L.tran && !L.ngoc && vong <= 0) { vong = .16; wave(x, z, .7, c, .3); } },
    // Thức tỉnh: trúng đâu nổ lan ở đó
    no(x, z, r) { if (vong > 0) return; vong = .07; wave(x, z, r * 1.25, '#0b8f74', .34); wave(x, z, r * .8, '#fff0b8', .26); burst(0, x, .9, z, 7, 5, .4, 28, ['#7df5d6', '#fff0b8'], { g: -4 }); },
    tick(dt, n, hero) { nay = dt; gio += dt; vong -= dt; if (!CAP[n].ngoc) { chop.length = 0; return; }
      hq.toi(0, -4, 3.5, 5.2, TT.toi, .52); hq.aura(hero.x, hero.y - 1.5, hero.z + .1, 1.2, TT); hq.bay(hero.x, hero.z - .7, 1.7, TT, 16, 3.5);
      for (let i = chop.length - 1; i >= 0; i--) { const c = chop[i]; hq.trung(c[0], c[1], c[2], .88, TT.sang, c[3]); if ((c[3] -= dt * 5) <= 0) chop.splice(i, 1); } }
  };
}
