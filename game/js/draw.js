// Vẽ mặt và hoa văn vải bằng nét vector.
import { canvasTex } from './kit.js';
const PI = Math.PI;
export const FW = .86, FY0 = .74, FH = .645;
// Kiểu mắt: thông số mí trên (top, mid), đuôi mắt (out), mí dưới (low), khoé trong (inn), cỡ tròng (rx, ry)
export const EYES = {
  hanh: { }, phuong: { top: -40, mid: -62, out: -62, low: 44, inn: 36, rx: 53, ry: 60, sx: 1.08, wing: 14 }, tron: { top: -86, mid: -98, out: -14, low: 80, inn: 24, rx: 70, ry: 84, sx: .94, wing: -8 },
  dao: { top: -62, mid: -86, out: -22, low: 58, inn: 34, rx: 62, ry: 70, sx: 1.06, wing: 6, liner: '#e0708a' }, lanh: { top: -40, mid: -42, out: -40, low: 46, inn: 26, rx: 56, ry: 64, sx: 1.04, wing: 6 }, tu: { top: -58, mid: -76, out: 0, low: 60, inn: 22, rx: 63, ry: 70, sx: 1, wing: -10 }
};
// Màu mắt: viền, giữa, sáng phía dưới. 'goc' là màu riêng của từng nhân vật
export const HUES = { goc: [null], nau: [null, '#3a293c', '#65504a', '#a58670'], tim: [null, '#3a293c', '#9474b8', '#cdb2f2'], ngoc: [null, '#12382f', '#2f9273', '#92e6c4'], lam: [null, '#1a2a52', '#3f73bf', '#a3d2f7'], vang: [null, '#4a2610', '#b9781f', '#f6cf6b'], do: [null, '#3c1018', '#b0343c', '#f59a86'], bac: [null, '#2c3040', '#7f8aa3', '#d8e0ee'] };
const eyeShape = (base, girl, style, sh) => { const s = EYES[style] || EYES.hanh, E = { inn: 30, sx: 1, wing: 0, ...base, ...s }, q = girl && s.top ? 1.1 : 1; sh = Math.max(-2, Math.min(2, sh)); return { ...E, top: E.top * q * (1 - .1 * sh), mid: E.mid * q * (1 - .07 * sh), low: E.low * (1 - .13 * sh), out: E.out - 20 * sh, inn: E.inn + 9 * sh, wing: E.wing + 16 * sh }; }; // sh: độ sắc
export function drawFace(g, W, H, mood, D, F, A) {
  const px = x => (x / FW + .5) * W, py = y => (FY0 - y) / FH * H, k = W / FW, fierce = mood === 'fierce', shut = mood === 'blink', girl = D.girl;
  const blob = (x, y, rx, ry, c, a) => { g.save(); g.translate(px(x), py(y)); g.scale(1, ry / rx); const r = g.createRadialGradient(0, 0, 0, 0, 0, rx * k); r.addColorStop(0, `rgba(${c},${a})`); r.addColorStop(.45, `rgba(${c},${a * .6})`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.beginPath(); g.arc(0, 0, rx * k, 0, 7); g.fill(); g.restore(); };
  g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
  for (const s of [-1, 1]) blob(s * .225, A.ny - .01 + .04 * F('cheekY'), .09, .055, D.blush[0], Math.min(1, D.blush[1] * 1.6 * Math.max(0, 1 + F('blush'))));
  blob(0, A.ny - .02, .026, .01, '196,96,78', .42);
  const E = eyeShape(girl ? { top: -80, mid: -90, out: -28, low: 66, rx: 65, ry: 76, z: 1.05, cx: 4 } : { top: -56, mid: -70, out: -36, low: 58, rx: 59, ry: 66, z: 1.0, cx: 2 }, girl, F('style'), F('sharp')), cut = fierce ? 12 : 0;
  const IR = F('hue') !== 'goc' && HUES[F('hue')] ? HUES[F('hue')].slice(1) : D.iris, lt = Math.max(.25, 1 + .55 * F('lid')), ll = Math.max(0, 1 + .6 * F('lash')), pu = .5 * (1 + .28 * F('pupil')), ir = 1 + .16 * F('iris'); E.rx *= ir; E.ry *= ir; E.inn += 14 * F('inn'); E.low *= Math.max(.3, 1 + .28 * F('lowLid')); const sp = Math.max(0, 1 + .45 * F('spark')), fo = Math.max(0, F('fold')), bg = Math.max(0, F('bag'));
  for (const s of [-1, 1]) {
    g.save(); const z = k / 1010 * E.z * (1 + .22 * F('eye')); g.translate(px(s * Math.max(A.ex + .03 * F('gap'), 98 * z * E.sx / k + .014)), py(A.ey)); g.scale(s * z * E.sx, z); // x dương hướng ra đuôi mắt
    const ink = '#191214', oval = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    g.save(); g.rotate(-.13 * F('tilt')); if (!shut) g.scale(1, Math.max(.3, 1 + .28 * F('eyeH')));
    if (shut) { g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.moveTo(-78, 14); g.quadraticCurveTo(10, 56, 96, -6); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(80, 8); g.lineTo(116, 0); g.stroke(); if (girl) for (const [x, y, a, b] of [[60, 26, 76, 44], [84, 10, 104, 24]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); } }
    else {
      const lid = () => { g.moveTo(-92, E.inn); g.bezierCurveTo(-74, E.inn - 38 + cut, -44, E.top + cut, 0, E.mid + cut + 4); g.bezierCurveTo(44, E.mid - 6 + cut, 84, E.out - 26, 108, E.out); };
      const low = () => { g.bezierCurveTo(100, E.low * .55, 58, E.low, 8, E.low); g.bezierCurveTo(-40, E.low, -70, Math.max(E.low * .85, E.inn), -92, E.inn); };
      g.save(); g.globalAlpha = .55; g.fillStyle = E.liner || (girl ? '#c49cbd' : '#d98a63'); g.beginPath(); g.moveTo(-70, E.top + 6 + cut); g.quadraticCurveTo(20, E.mid - 42 + cut, 120, E.out - 48); g.quadraticCurveTo(140, E.out - 20, 112, E.out + 8); g.quadraticCurveTo(40, E.mid - 6 + cut, -70, E.top + 6 + cut); g.fill(); g.restore();
      g.beginPath(); lid(); low(); g.closePath(); g.fillStyle = '#fff9f5'; g.fill(); g.save(); g.clip();
      const r = g.createLinearGradient(0, -E.ry, 0, E.ry); IR.forEach((c, i) => r.addColorStop([.1, .5, 1][i], c));
      oval(E.cx, 0, E.rx + 5, E.ry + 5, IR[0]); oval(E.cx, 0, E.rx, E.ry, r); oval(E.cx, 0, E.rx * pu, E.ry * pu, '#19151d');
      const u = g.createLinearGradient(0, E.mid, 0, E.mid + 70); u.addColorStop(0, 'rgba(20,10,14,.7)'); u.addColorStop(1, 'rgba(20,10,14,0)'); g.fillStyle = u; g.fillRect(-110, E.mid - 20 + cut, 240, 100);
      oval(E.cx - 22 * s, -24 + cut * .6, 13 * sp, 15 * sp, '#fff'); oval(E.cx + 24 * s, 30, 6 * sp, 6 * sp, 'rgba(255,240,230,.7)'); g.restore();
      g.fillStyle = ink; g.beginPath(); lid(); g.quadraticCurveTo(126 + E.wing * .4, E.out - 2, 150 + E.wing, E.out - 26 - E.wing * .7); g.quadraticCurveTo(122 + E.wing * .4, E.out - 24, 106, E.out - 26); g.bezierCurveTo(78, E.out - 26 - 32 * lt, 40, E.mid - 6 - 20 * lt + cut, 0, E.mid + 4 - 17 * lt + cut); g.bezierCurveTo(-46, E.top - 10 * lt + cut, -80, E.inn - 44 + cut, -98, E.inn + 2); g.quadraticCurveTo(-96, E.inn + 6, -92, E.inn); g.fill();
      if (ll > .05) for (const [x, y, a0, b0] of girl ? [[96, E.out - 14, 140, E.out - 50], [80, E.out - 30, 114, E.out - 68], [60, E.out - 42, 84, E.out - 80], [104, E.out + 8, 138, E.out + 6], [92, E.out + 30, 118, E.out + 38]] : [[96, E.out - 14, 122, E.out - 36], [78, E.out - 30, 98, E.out - 52]]) { const a = x + (a0 - x) * ll, b = y + (b0 - y) * ll; g.beginPath(); g.moveTo(x - 10, y + 8); g.quadraticCurveTo(x + 14, y - 4, a, b); g.quadraticCurveTo(x + 22, y + 8, x + 6, y + 12); g.fill(); }
      if (fo) { g.strokeStyle = `rgba(120,62,54,${Math.min(.85, fo * .8)})`; g.lineWidth = 4; g.beginPath(); g.moveTo(-62, E.top - 14 * lt - 10 - 8 * fo + cut); g.bezierCurveTo(-20, E.mid - 32 - 12 * fo + cut, 50, E.mid - 36 - 12 * fo + cut, 112, E.out - 50 - 6 * fo); g.stroke(); }
      if (bg) { g.strokeStyle = `rgba(190,96,84,${Math.min(.6, bg * .4)})`; g.lineWidth = 5; g.beginPath(); g.moveTo(-60, E.low + 14); g.quadraticCurveTo(10, E.low + 30 + 4 * bg, 78, E.low + 6); g.stroke(); g.fillStyle = `rgba(255,248,242,${Math.min(.55, bg * .4)})`; g.beginPath(); g.ellipse(8, E.low + 12, 58, 8, 0, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(96,52,48,.85)'; g.lineWidth = girl ? 4 : 5; g.beginPath(); g.moveTo(106, E.out + 8); g.bezierCurveTo(94, E.low * .6, 56, E.low + 2, 6, E.low + 2); g.stroke();
    }
    g.restore(); // lông mày: một đường giữa có độ cong, bề dày vuốt nhọn ra đuôi
    { const b = fierce ? 14 : 0, B = girl ? { x0: -80, y0: -147, x1: 106, y1: -160, arch: 18, th: 17 } : { x0: -94, y0: -118, x1: 124, y1: -171, arch: 7, th: 31 }, len = Math.max(.4, 1 + .2 * F('browL')), dx = 14 * F('browG'), dy = -20 * F('browY'), slope = 22 * F('browT'), th = B.th * Math.max(.2, 1 + .5 * F('browD')), arch = B.arch + 20 * F('browA'), up = [], dn = [];
      for (let i = 0; i <= 24; i++) { const t = i / 24, x = B.x0 + (B.x1 - B.x0) * len * t + dx, y = B.y0 + (B.y1 - B.y0) * t - arch * 4 * t * (1 - t) + dy + slope * (.5 - t) * 2 + b * (1 - t), w = th * .5 * Math.min(1, .55 + t * 5) * Math.pow(1 - t, .62) * 1.12; up.push([x, y - w]); dn.unshift([x, y + w]); }
      g.fillStyle = D.brow; g.beginPath(); [...up, ...dn].forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); g.strokeStyle = D.brow; g.lineWidth = 4; g.stroke(); }
    g.restore();
  }
  // môi: hai môi mỏng màu nhạt, khoé hơi nhếch
  const w = (girl ? .052 : .056) * Math.max(.4, 1 + .28 * F('mouthW')), m = A.my, T = Math.max(.15, 1 + .55 * F('lipT')), cu = Math.max(0, 1 + F('cupid')), co = .008 + .012 * F('smile');
  if (fierce) { g.fillStyle = '#8a2c30'; g.strokeStyle = D.lip[1]; g.lineWidth = .008 * k; g.beginPath(); g.moveTo(px(-.032), py(m + .012)); g.quadraticCurveTo(px(0), py(m + .02), px(.032), py(m + .012)); g.quadraticCurveTo(px(.024), py(m - .028), px(0), py(m - .029)); g.quadraticCurveTo(px(-.024), py(m - .028), px(-.032), py(m + .012)); g.fill(); g.stroke(); return; }
  const pk = .0105 * T, dp = pk - .005 * cu * Math.min(T, 1.4), L = (a, b, c, e) => g.quadraticCurveTo(px(a), py(m + b), px(c), py(m + e));
  g.save(); g.globalAlpha = Math.min(1, D.lip[2] * (.75 + .25 * T)); g.fillStyle = D.lip[0]; g.beginPath(); g.moveTo(px(-w), py(m + co)); L(-w * .5, pk * .9, -w * .2, pk + .0025); L(0, dp, w * .2, pk + .0025); L(w * .5, pk * .9, w, co); L(w * .45, -.019 * T, 0, -.02 * T); L(-w * .45, -.019 * T, -w, co); g.fill(); g.restore();
  g.strokeStyle = D.lip[1]; g.lineWidth = .0052 * k; g.beginPath(); g.moveTo(px(-w * 1.04), py(m + co + .0015)); L(-w * .5, -.003, 0, -.001); L(w * .5, -.003, w * 1.04, co + .0015); g.stroke();
}

// ---- Hoa văn thêu
const relief = (g, D, w, path) => { for (const [c, o, l] of [['rgba(0,0,0,.28)', w * .35, w * 1.15], [D.thread[1], 0, w * 1.1], [D.thread[0], -w * .12, w * .72]]) { g.save(); g.translate(o, o); g.strokeStyle = g.fillStyle = c; g.lineWidth = l; g.lineCap = g.lineJoin = 'round'; path(g); g.restore(); } };
const spiral = (g, x, y, r, dir, a0, turn = 1.5) => { for (let i = 0; i <= 30; i++) { const t = i / 30, a = a0 + dir * t * turn * PI * 2, q = r * (1 - .82 * t); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } };
// Hoa văn riêng của từng bộ trang phục
const VAN = {
  la: (g, D) => { for (const [x, y, r, l] of [[-110, 30, -.9, 120], [-90, 20, -.3, 130], [-60, 26, .4, 110], [50, 20, -.6, 130], [70, 24, 0, 120], [96, 34, .7, 105]]) relief(g, D, 7, g => { g.save(); g.translate(x, y + 40); g.rotate(r); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(24, -l * .5, 0, -l); g.quadraticCurveTo(-24, -l * .5, 0, 0); g.fill(); g.restore(); }); },
  lua: (g, D) => relief(g, D, 13, g => { for (const [x, k] of [[-120, .75], [0, 1.1], [120, .75]]) { g.beginPath(); g.moveTo(x - 46 * k, 62); g.bezierCurveTo(x - 80 * k, 0, x - 16 * k, -20, x - 20 * k, -84 * k); g.bezierCurveTo(x + 30 * k, -50, x + 14 * k, -14, x + 34 * k, -30); g.bezierCurveTo(x + 70 * k, 14, x + 60 * k, 44, x + 40 * k, 62); g.stroke(); } }),
  may: (g, D) => relief(g, D, 13, g => { for (const [x, y, k] of [[-80, 10, 1], [84, -14, .8]]) { g.beginPath(); g.moveTo(x - 100 * k, y + 46 * k); g.lineTo(x + 90 * k, y + 46 * k); g.stroke(); for (const [a, r] of [[-52, 34], [4, 50], [58, 32]]) { g.beginPath(); g.arc(x + a * k, y + 14 * k, r * k, PI * .95, PI * 2.2); g.stroke(); } } }),
  sen: (g, D) => { for (const [x, y, k] of [[-86, 16, .85], [70, -10, 1.15]]) for (const a of [-1.15, 1.15, -.6, .6, 0]) relief(g, D, 5, g => { g.save(); g.translate(x, y + 40 * k); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-34 * k, -34 * k, -20 * k, -74 * k, 0, -92 * k); g.bezierCurveTo(20 * k, -74 * k, 34 * k, -34 * k, 0, 0); g.fill(); g.restore(); }); },
  bang: (g, D) => relief(g, D, 8, g => { for (const [x, y, r] of [[-96, 16, 56], [34, -16, 74], [142, 34, 38]]) for (let i = 0; i < 6; i++) { g.save(); g.translate(x, y); g.rotate(i * PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(-r * .24, -r * .82); g.lineTo(0, -r * .55); g.lineTo(r * .24, -r * .82); g.stroke(); g.restore(); } }),
  sao: (g, D) => relief(g, D, 6, g => { const P = [[-150, 30, 20], [-84, -30, 32], [-10, 14, 24], [64, -34, 38], [140, 20, 26]]; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); for (const [x, y, r] of P) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * .34 : r * 1.25; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.fill(); } })
};
export const motif = (g, D, x, y, s, flip = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * flip, s);
  if (VAN[D.van]) VAN[D.van](g, D);
  else if (D.girl) { relief(g, D, 7, g => { g.beginPath(); g.moveTo(-150, 50); g.bezierCurveTo(-90, 10, -40, 60, 20, 10); g.bezierCurveTo(60, -24, 100, -10, 150, -50); g.moveTo(-60, 30); g.quadraticCurveTo(-50, -10, -80, -36); g.moveTo(70, -12); g.quadraticCurveTo(100, 20, 86, 50); g.stroke(); });
    const fl = (x, y, r) => relief(g, D, 5, g => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 - .3; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5, r * .32, a, 0, 7); g.fill(); } }); fl(10, -4, 40); fl(-84, -46, 26); fl(150, -54, 28); fl(88, 58, 22); }
  else relief(g, D, 17, g => { g.beginPath(); g.moveTo(-170, 46); g.bezierCurveTo(-120, 70, -76, 40, -62, 4); spiral(g, -14, 4, 48, 1, PI, 1.35); g.stroke(); g.beginPath(); g.moveTo(-90, 52); g.bezierCurveTo(-20, 86, 46, 60, 58, 22); spiral(g, 92, 22, 34, 1, PI, 1.3); g.stroke(); g.beginPath(); g.moveTo(-60, -30); g.bezierCurveTo(-40, -76, 30, -78, 56, -40); spiral(g, 78, -34, 22, 1, PI, 1.1); g.stroke(); g.beginPath(); g.moveTo(118, 48); g.bezierCurveTo(150, 60, 176, 40, 188, 12); g.stroke(); g.beginPath(); g.arc(-116, 18, 9, 0, 7); g.fill(); });
  g.restore(); };
const dye = (g, W, H, st) => { const r = g.createLinearGradient(0, 0, 0, H); st.forEach(([p, c]) => r.addColorStop(p, c)); g.fillStyle = r; g.fillRect(0, 0, W, H); };
// v của cloth chạy tới 1.1 (phần gấp mép), nên gấu áo nằm ở H / 1.1
export const robeTex = (D, n = 6, sz = 1) => canvasTex(2048, 1024, (g, W, H) => { const E = H / 1.1; dye(g, W, E, [[0, D.main], [.4, D.main], [.6, D.mid], [.78, D.hem], [1, D.hem]]); g.fillStyle = D.lining; g.fillRect(0, E, W, H - E);
  for (let i = 0; i < n; i++) motif(g, D, (i + .5) * W / n, E - 185 * sz, 1.3 * sz, i % 2 ? -1 : 1); g.fillStyle = D.thread[1]; g.fillRect(0, E - 22, W, 22); g.fillStyle = D.trim; g.fillRect(0, E - 17, W, 17); g.fillRect(0, 0, 9, E); g.fillRect(W - 9, 0, 9, E); });
export const skirtTex = D => canvasTex(64, 512, (g, W, H) => dye(g, W, H, [[0, D.main], [.45, D.mid], [1, D.hem]]));
export const innerTex = D => canvasTex(64, 512, (g, W, H) => dye(g, W, H, [[0, D.inner], [.6, D.inner], [1, D.innerLow]]));
export const sleeveTex = D => canvasTex(1024, 1024, (g, W, H) => { dye(g, W, H, [[0, D.main], [.7, D.main], [1, D.girl ? D.hem : D.main]]); motif(g, D, W * .19, H * .8, 1.05, -1); motif(g, D, W * .37, H * .83, .8, 1); motif(g, D, W * .72, H * .8, 1.05, 1); g.fillStyle = D.thread[1]; g.fillRect(0, H - 34, W, 34); g.fillStyle = D.trim; g.fillRect(0, H - 28, W, 28); });
export const flapTex = D => canvasTex(256, 1024, (g, W, H) => { dye(g, W, H, [[0, D.inner], [.7, D.inner], [1, D.innerLow]]); motif(g, D, W / 2, H * .82, .5); });
