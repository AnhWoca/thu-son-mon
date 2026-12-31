// Vòng phi kiếm quanh nhân vật chính lúc đánh trận (C62). Chỉ vẽ, không đụng tới sức đánh.
// Mỗi loạt bắn thì vòng vơi đi một phần, còn `giu` thanh thì các thanh đã trúng quái bay về lấp đầy, rồi lại vơi. Tung chiêu cuối thì cả vòng bay ra.
import { clamp, lerp, smooth } from './kit.js';
import { SKILLS, SACH, AWAKE } from './tran-so-lieu.js';
// dot: vơi hết sau mấy loạt bắn, lau: vơi lâu nhất mấy giây rồi cũng quay về, ve: giây bay về, so: cách nhau giữa hai thanh cùng về, day: giữ vòng đầy bấy lâu cho kịp thấy
export const VONG = { giu: 2, nhieu: 14, dot: 3, lau: 1.6, ve: .42, so: .05, day: .3 };
export const soVong = s => { const l = s.lv?.phan || 0, n = !l ? 2 : s.sach === 'doc' ? l + 1 : (SACH[s.sach]?.so?.n || SKILLS.phan.n)[l - 1]; return Math.min(VONG.nhieu, Math.max(2, n) + (s.lv?.rate >= AWAKE ? 1 : 0)); };

export function createVong({ blade, dong }) {
  // st của mỗi ô: 'nha' ở trên vòng, 'bay' đang theo kiếm bắn ra, 'cho' đã trúng và chờ về, 've' đang bay về, 'cuoi' bay ra theo chiêu cuối
  let O = [], pha = 'giam', t = 0, dau = 0, cuoiId = 0, cast = false;
  const nha = () => O.reduce((n, o) => n + (o.st === 'nha'), 0), veHet = () => { pha = 've'; t = 0; };
  const roi = p => { if (pha !== 'giam' || nha() <= Math.min(VONG.giu, O.length - 1)) return; for (let j = 0; j < O.length; j++) { const o = O[(dau + j) % O.length]; if (o.st === 'nha') { Object.assign(o, { st: 'bay', p, t: 0, x: p.x, z: p.z }); return; } } };
  return {
    clear() { O = []; pha = 'giam'; t = 0; cast = false; cuoiId = 0; },
    // cho(q) trả vị trí của ô ở góc q trên vòng: [x, y, z, hướng x, y, z]
    ve(dt, s, n, spin, cho, co, mau, nhe) {
      while (O.length < n) O.push({ st: 'nha', t: 0 }); if (O.length > n) O.length = n; t += dt;
      if (s.cast && !cast) { cast = true; pha = 'cuoi'; O.forEach((o, i) => { if (o.st === 'nha' || o.st === 've') Object.assign(o, { st: 'cuoi', t: -i * .025, x: s.cast.x, z: s.cast.z }); else Object.assign(o, { st: 'cho', x: s.cast.x, z: s.cast.z }); }); } else if (!s.cast && cast) { cast = false; for (const o of O) if (o.st === 'cuoi') o.st = 'cho'; veHet(); }
      const song = new Set(s.shots), moi = Math.max(1, Math.ceil((n - VONG.giu) / VONG.dot)); let max = cuoiId;
      for (const p of s.shots) if (p.id > cuoiId && (p.k === 'bong' || p.k === 'kiem')) { max = Math.max(max, p.id); if (p.i < moi) { if (nha() === n) t = 0; roi(p); } } cuoiId = max;
      if (pha === 'giam' && nha() < n && (nha() <= Math.min(VONG.giu, n - 1) || t > VONG.lau)) veHet();
      let k = 0; O.forEach((o, i) => { o.t += dt; const [hx, hy, hz, dx, dy, dz] = cho(i / n * Math.PI * 2 + spin);
        if (o.st === 'bay') { if (song.has(o.p)) { o.x = o.p.x; o.z = o.p.z; } else { o.st = 'cho'; o.p = null; } }
        if (o.st === 'cho' && pha === 've') { o.st = 've'; o.t = -VONG.so * k++; o.b = (i % 2 ? 1 : -1) * (1 + i % 3 * .6); }
        if (o.st === 'nha') return blade(hx, hy, hz, dx, dy, dz, co, mau(i), 1, .12);
        const ra = o.st === 'cuoi'; if (!ra && o.st !== 've' || o.t < 0) return ra && blade(hx, hy, hz, dx, dy, dz, co, mau(i), 1, .12);
        const u = clamp(o.t / VONG.ve), e = ra ? u * u : 1 - (1 - u) * (1 - u), f = ra ? e : 1 - e, x0 = lerp(hx, o.x, f), z0 = lerp(hz, o.z, f), c = Math.sin(Math.PI * f) * (ra ? .8 : o.b), X = x0 + c, Y = lerp(hy, 1, f) + Math.sin(Math.PI * f) * .8, Z = z0;
        if (u >= 1) { if (!ra) { o.st = 'nha'; o.t = 0; blade(hx, hy, hz, dx, dy, dz, co * 1.25, '#ffffff', 1, .12); } return; }
        const vx = X - (o.px ?? X), vz = Z - (o.pz ?? Z + .1), v = Math.hypot(vx, vz) || 1; o.px = X; o.pz = Z; if (o.t <= dt) { o.px = o.pz = undefined; }
        if (!nhe) dong.keo('vong' + i, X, Y, Z, mau(i), .05, 2.6, '#ffffff', 1); blade(X, Y, Z, vx / v || .001, 0, vz / v, co * lerp(1, 1.9, f), mau(i), 1, .3); });
      if (pha === 've' && nha() === n) { pha = 'day'; t = 0; dau = (dau + 1) % n; } else if (pha === 'day' && t > VONG.day) { pha = 'giam'; t = 0; }
    }
  };
}
