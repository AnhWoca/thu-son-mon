// Hình bản 2 của năm kỹ năng: Dẫn Lôi, Bích Liên, Hàn Sương, Hồi Phong, Kim Chung (mã duyệt kn-loi, kn-lien, kn-suong, kn-luan, kn-chung).
// Chỉ vẽ. Số quái trúng, tầm, nhịp do phần tính trận quyết định; hình đi theo đúng các mốc đó. Thiết kế: docs/kho-thiet-ke/kn-nam-chieu.md
import { KIEU_MOI } from './kieu-ve.js';
import * as THREE from 'three';
import { CAP } from './phan-quang.js';
import { clamp, smooth, lerp } from './kit.js';
import { VE, AWAKE, SKILLS, CO_KN } from './tran-so-lieu.js';
import { createDayLeo } from './day-leo.js';
import { createChieuPhu } from './chieu-phu.js';
import { createChieuThu } from './chieu-thu.js';
import { cel } from './do-net.js';
import { MAU_TT, HINH_HQ } from './hao-quang.js';
// Kỹ năng dùng hình mới trong game. Bỏ một mã ra thì kỹ năng đó quay lại hình cũ. Khung xem mẫu luôn dùng hình mới khi xem bản 2.
export const DUNG_MOI = ['loi', 'lien', 'suong', 'luan', 'chung'];
export const moi = k => globalThis.MAU?.ban >= 2 || DUNG_MOI.includes(k);
const DAM = k => 5 + Math.max(.01, k), GAI = k => 7 + Math.max(.01, k); // kiểu lưỡi, xem blade trong fx.js
const PI = Math.PI, TAU = PI * 2, NX = 0, NY = .82, NZ = .573; // hướng từ mặt đất nhìn về máy quay, để dải sáng luôn quay mặt ra
const bam = (a, b = 1) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, ra = x => 1 - (1 - clamp(x)) ** 3;

// Dải sáng vẽ lại từng khung, gộp một lệnh vẽ. loi: phần lõi trắng, 0 là không có
function createDai(g, order, N) {
  const q = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); q.setAttribute(n, a); return a; }, P = at('position', 3), K = at('k', 2), M = at('c', 4), I = new THREE.BufferAttribute(new Uint16Array(N * 4), 1); I.setUsage(THREE.DynamicDrawUsage); q.setIndex(I);
  const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec2 k;attribute vec4 c;varying vec2 q;varying vec4 o;varying vec3 wp;void main(){wp=position;q=k;o=c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: KIEU_MOI ? 'varying vec2 q;varying vec4 o;varying vec3 wp;float hs(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 a=fract(sin(h)*43758.5453),b=fract(sin(h+113.)*43758.5453);vec4 m=mix(a,b,f.z);vec2 k=mix(m.xz,m.yw,f.x);return mix(k.x,k.y,f.y);}void main(){float px=max(fwidth(q.x),.001),z=hs(wp*vec3(6.,2.5,6.));float r=q.x-(1.-min(o.a*1.25,1.))*z*1.1;if(r<0.)discard;vec3 c=mix(o.rgb*.10+vec3(.004,.006,.014),o.rgb,max(smoothstep(.16,.26,px),smoothstep(px*1.1,px*2.1,r)));c=mix(c,mix(o.rgb,vec3(1.),.86),smoothstep(.52,.52+px,q.x)*step(.3,q.y));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' : 'varying vec2 q;varying vec4 o;void main(){vec3 c=mix(o.rgb*.45,o.rgb,smoothstep(.12,.5,q.x));c=mix(c,vec3(1.),smoothstep(.55,.85,q.x)*q.y);gl_FragColor=vec4(c,o.a*smoothstep(0.,.3,q.x));\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = order; g.add(m);
  let v = 0, n = 0; const col = new THREE.Color();
  return { dau() { v = n = 0; }, xong() { q.setDrawRange(0, n); m.visible = n > 0; P.needsUpdate = K.needsUpdate = M.needsUpdate = I.needsUpdate = true; },
    // p: danh sách điểm [x, y, z]; w: nửa bề ngang, số hoặc hàm theo 0..1
    ve(p, w, c, a = 1, loi = 1, kin = false) { const L = p.length, T = kin ? L + 1 : L; if (a <= .01 || L < 2 || v + T * 3 > N || n + T * 12 > N * 4) return; col.set(c); const v0 = v;
      for (let i = 0; i < T; i++) { const b = p[i % L], s = kin ? p[(i - 1 + L) % L] : p[Math.max(0, i - 1)], e = kin ? p[(i + 1) % L] : p[Math.min(L - 1, i + 1)], dx = e[0] - s[0], dy = e[1] - s[1], dz = e[2] - s[2]; let x = dy * NZ - dz * NY, y = dz * NX - dx * NZ, z = dx * NY - dy * NX; const d = CO_KN * (typeof w === 'function' ? w(i / (T - 1)) : w) / (Math.hypot(x, y, z) || 1); x *= d; y *= d; z *= d;
        for (const o of [-1, 0, 1]) { P.setXYZ(v, b[0] + x * o, b[1] + y * o, b[2] + z * o); K.setXY(v, o ? 0 : 1, loi); M.setXYZW(v++, col.r, col.g, col.b, a); } }
      for (let i = 0; i < T - 1; i++) for (const o of [0, 1]) { const a = v0 + i * 3 + o; I.array.set([a, a + 1, a + 3, a + 1, a + 4, a + 3], n); n += 6; } } };
}

export function createChieu({ g, blade, part: part0, wave, burst: burst0, decal, talis, hq, kiemLon }) {
  const dat = createDai(g, 3, 10000), tren = createDai(g, 9, 12000); let gio = 0, Q = { bui: 1, doi: true };
  const part = (k, x, y, z, a, b, c, L, s, ...o) => part0(k, x, y, z, a * CO_KN, b * CO_KN, c * CO_KN, L, s * CO_KN, ...o), burst = (k, x, y, z, n, v, L, s, ...o) => burst0(k, x, y, z, n, v * CO_KN, L, s * CO_KN, ...o); // hạt và tia nhỏ theo cỡ kỹ năng
  const { QUANG, TIA, VONG } = HINH_HQ, set = [], hoa = [], bang = [], chuong = []; // các chiêu đang hiện
  const vong = (x, z, r, y = .09, n = 36, a0 = 0, a1 = TAU) => { const p = [], k = a1 - a0 >= TAU ? n : n + 1; for (let i = 0; i < k; i++) { const a = a0 + (a1 - a0) * i / n; p.push([x + Math.sin(a) * r, y, z + Math.cos(a) * r]); } return p; };
  // Đường gãy khúc giữa hai điểm, đổi dáng theo hạt giống
  const zig = (a, b, sd, amp, n = 9) => { const p = [a], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.hypot(dx, dy, dz) || 1, x = dy * NZ - dz * NY, y = -dx * NZ, z = dx * NY, l = Math.hypot(x, y, z) || 1; for (let i = 1; i < n; i++) { const k = i / n, o = (bam(sd, i) - .5) * amp * d / l; p.push([a[0] + dx * k + x * o, a[1] + dy * k + y * o, a[2] + dz * k + z * o]); } p.push(b); return p; };
  const bui = (n, f) => { for (let i = 0, m = Math.round(n * Q.bui); i < m; i++) f(i); };
  const quang = (x, z, r, c, life, o) => KIEU_MOI ? 0 : decal('glow', x, z, r, c, life, (d, k, m) => { m.scale.set(r, r, 1); m.material.opacity = o(k); }, { y: .05 });

  // ---- Hình dùng chung của nét vẽ mới
  // Tinh thể: thân nhọn hai mặt sáng tối. (hx, hz): hướng ngả, h: cao, w: nửa bề ngang
  const tinh = (L, x, y, z, hx, hz, h, w, c, sang = '#e9faff') => { const p = k => [x + hx * h * k, y + h * k, z + hz * h * k], b = [[0, .62], [.16, .82], [.66, 1], [.86, .55], [1, 0]], f = k => { const v = k * 4, i = Math.min(3, Math.floor(v)); return lerp(b[i][1], b[i + 1][1], v - i); }; L.ve(b.map(q => p(q[0])), k => w * f(k), c, 1, 0); L.ve(b.map(q => { const o = p(q[0]); return [o[0] - w * .30 * f(b.indexOf(q) / 4), o[1], o[2]]; }), k => w * .36 * f(k), sang, 1, .1); };
  // Vương miện gai bật lên rồi rút: dùng cho mọi cú nổ, chạm đất
  const no = [], gai = (x, z, R, c1, c2, o = {}) => { if (no.length > 16) no.shift(); no.push({ x, z, R, c1, c2, t: -(o.tre || 0), m: o.m || 8, cao: o.cao ?? 1, L: o.L || .5, sd: Math.random() * 9, y: o.y || 0 }); };
  const veNo = (e, dt) => { e.t += dt; if (e.t < 0) return true; const u = ra(e.t / (e.L * .36)), v = clamp((e.L - e.t) / (e.L * .5)); for (let i = 0; i < e.m; i++) { const q = i / e.m * TAU + e.sd, s = Math.sin(q), k = Math.cos(q), r = e.R * u * (i % 2 ? .68 : 1), y = e.y; tren.ve([[e.x + s * r * .32, y + .1, e.z + k * r * .32], [e.x + s * r * .64, y + (.1 + .32 * u) * e.cao, e.z + k * r * .64], [e.x + s * r, y + (.12 + .55 * u) * e.cao, e.z + k * r]], t => e.R * .30 * (1 - t) ** .8 * v, i % 2 ? e.c2 : e.c1, 1, i % 2 ? 0 : .7); } return e.t < e.L; };
  // Chiếc lá, cánh hoa: từ a tới b, phồng ở giữa
  const la = (L, a, b, w, c, cong = 0, loi = 0) => L.ve([...Array(8)].map((_, i) => { const u = i / 7; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + cong * Math.sin(u * PI), lerp(a[2], b[2], u)]; }), u => w * Math.sin(PI * (.08 + .92 * u) ** .8), c, 1, loi);
  // ---- Dẫn Lôi Phù
  const LOI = { w: [.1, .14, .18, .22, .27, .32], c: ['#a78cff', '#a184ff', '#9a7aff', '#9270ff', '#8a63ff', '#8b4dff'] };
  const bua = [...Array(3)].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.5), new THREE.MeshBasicMaterial({ map: talis, transparent: true, side: THREE.DoubleSide, fog: false })); m.visible = false; m.renderOrder = 10; g.add(m); return m; });
  const veLoi = (e, dt) => { const l = e.lv - 1, up = e.lv >= AWAKE, c = LOI.c[l], w = LOI.w[l], a = e.t, n = e.pts.length, [x, z, y] = e.pts[0], hit = [x, y, z], song = up ? .62 : .5; e.t += dt;
    const on = clamp(1 - (a - song * .4) / (song * .6)), sd = Math.floor(a * 18) + e.sd, fl = on * (bam(sd, 3) > .22 ? 1 : .6), top = [x, 8.6, z - 2.6];
    if (KIEU_MOI) { const w = LOI.w[l] * (up ? .8 : 1), C = MAU_TT.loi; if (up) { const on = a < .4 ? 1 : clamp((.6 - a) * 5), sd = Math.floor(a * 14) + e.sd, f = ra(a / .1); if (on > 0) { for (const [s, m] of [[-1, '#ffb81e'], [1, '#1fb4ff']]) tren.ve(zig([x + s * 1.9, 7.4, z - 2.6], hit, sd + s * 5, .18, 7), k => w * (1.7 - k * .6), m, on, 1); hq.than(x, y + 2.6 + (1 - f) * 4, z - .4, 0, -1, .12, 2.7, C, on, false, e.sd); } const v = clamp((1 - a) * 4); hq.nam('dat', VONG, x, .1, z, 1.7 * ra(a / .25), 1.7 * ra(a / .25), a, C.dam, v, 1); }
      const sd = Math.floor(a * 14) + e.sd, on = a < .34 ? 1 : clamp((.5 - a) * 6), hinh = zig([x + .4, 7.6, z - 3], hit, sd, .2, 7);
      if (on > 0) { tren.ve(hinh, k => w * (2.5 - k * 1.1), '#5a1fe0', on, 0); tren.ve(hinh, k => w * (1.5 - k * .6), '#a77bff', on, 1); for (let i = 0; i < 1 + (l >> 1); i++) { const b = hinh[2 + i * 2 % 4], s = i % 2 ? 1 : -1; tren.ve(zig(b, [b[0] + s * (1.1 + bam(i, sd) * .5), b[1] - 1.5, b[2] + .4], sd + i, .3, 4), k => w * 1.25 * (1 - k), i % 2 ? '#35d2ff' : '#8a4dff', on, .5); }
        for (let i = 1; i < n; i++) if (a > .04 * i) { const A = e.pts[i - 1], B = e.pts[i]; tren.ve(zig([A[0], A[2] + .3, A[1]], [B[0], B[2] + .3, B[1]], sd + i * 3, .3, 5), k => w * 1.5 * (.55 + .45 * Math.sin(k * PI)), '#8a4dff', on, 1); } }
      const u = ra(a / .2), v = clamp((.62 - a) * 5); if (v > 0) e.pts.slice(0, e.i).forEach(([X, Z], j) => { const m = j ? 6 : up ? 12 : 9, R = (j ? .75 : 1.15 + l * .12) * u; for (let i = 0; i < m; i++) { const q = i / m * TAU + e.sd + j, s = Math.sin(q), k = Math.cos(q), r = R * (i % 2 ? .66 : 1); tren.ve([[X + s * r * .3, .12, Z + k * r * .3], [X + s * r * .62, .3 + .35 * u, Z + k * r * .62], [X + s * r, .5 + .5 * u, Z + k * r]], t => .3 * (1 - t) * v, i % 2 ? '#35d2ff' : '#7a3cff', 1, i % 2 ? 0 : .6); } });
      while (e.i < n && a >= .04 * e.i) { const [X, Z, H] = e.pts[e.i++]; bui(4, i => part(0, X, H, Z, Math.sin(i * 1.6 + e.sd) * 6, 3, Math.cos(i * 1.6 + e.sd) * 6, .4, 34, i % 2 ? '#35d2ff' : '#8a4dff', { g: -9 })); }
      return e.t < (up ? 1 : .8); }
    if (l > 0) for (let i = 0; i < 4 + l * 2; i++) { const q = i / (4 + l * 2) * TAU + bam(i, e.sd), r = (.63 + l * .11) * (.7 + bam(i, 5) * .6); dat.ve(zig([x, .05, z], [x + Math.sin(q) * r, .05, z + Math.cos(q) * r], i + e.sd, .4, 5), k => .075 * (1 - k * .8), '#4a2f8f', .8 * clamp((1 - a) * 3), 0); }
    if (on > 0) { if (up) for (const s of [-1, 1]) { tren.ve(zig([x + s * 2.1, 8.2, z - 2.4], hit, sd + s * 5, .15), w * .85, c, fl); tren.ve(zig([x + s, 8.8, z - 2.7], hit, sd + s * 9, .2), w * .62, '#35d2ff', fl); }
      const p = zig(top, hit, sd, .17); tren.ve(p, k => w * (1.15 - k * .3), c, fl); if (l === 3 || l === 4) tren.ve(zig([x + .5, 8.6, z - 2.6], hit, sd + 40, .2), w * .62, c, fl);
      if (l > 0 && Q.doi) for (let i = 0; i < l + 1; i++) { const b = p[2 + i % 6]; tren.ve(zig(b, [b[0] + (i % 2 ? 1 : -1) * (.8 + bam(i, sd)) * CO_KN, b[1] - (1.1 + bam(i + 3, sd)) * CO_KN, b[2] + .3], sd + i, .4, 5), k => .07 * (1 - k * .7), c, fl * .9); }
      for (let i = 1; i < n; i++) if (a > .04 * i) { const A = e.pts[i - 1], B = e.pts[i]; tren.ve(zig([A[0], A[2] + .3, A[1]], [B[0], B[2] + .3, B[1]], sd + i * 3, .34, 7), w * .62, c, fl); } }
    while (e.i < n && a >= .04 * e.i) { const [X, Z, H] = e.pts[e.i]; if (!up) part(3, X, H, Z, 0, 0, 0, .3, e.i ? 88 + l * 9 : 130 + l * 20, '#efe6ff', { w: 2 }); part(0, X, H, Z, 0, 0, 0, .34, 110 + l * 10, c, { w: 0 }); bui(3, () => burst(0, X, H, Z, 1, 5, .35, 15, '#d6c8ff', { g: -8 })); e.i++; }
    if (up) { const C = MAU_TT.loi, vu = clamp(a * 10) * clamp((1.1 - a) * 4), k = clamp((.55 - a) * 5); hq.toi(x, z - 1.1, 2.5, 3.5, C.toi, .82 * vu); hq.aura(x, .05, z, 1.4, C, vu); hq.bay(x, z, 1.5, C, 18, 3, vu);
      for (let i = 0; i < 7; i++) { const q = i / 7 * TAU + Math.floor(a * 10) * 1.3, r = 1.7 * bam(i, sd); tren.ve(zig([x + Math.sin(q) * r, .15, z + Math.cos(q) * r], [x + Math.sin(q + .7) * 1.75, .15, z + Math.cos(q + .7) * 1.75], sd + i * 7, .5, 5), .07, i % 3 ? c : '#35d2ff', vu * (bam(i, sd + 1) > .3 ? 1 : .2)); }
      if (k > 0) { const f = ra(a / .1); hq.than(x, y + 2.75 + (1 - f) * 4, z - .4, 0, -1, .12, 2.95, C, k, true, e.sd); hq.trung(x, y, z, 1.4, C.dam, on); hq.dung('truoc', TIA, x, y, z, 2.5, a * 2, C.dam, on); for (let i = 1; i < n; i++) if (a > .04 * i) hq.trung(e.pts[i][0], e.pts[i][2], e.pts[i][1], .67, C.sang, on * .9); }
      const v = ra(a / .5); hq.nam('dat', VONG, x, .1, z, CO_KN * (1 + v * 4), CO_KN * (1 + v * 4), a, C.phu, clamp(1 - a / .55)); }
    const m = bua.find(m => !m.userData.b); if (a < .3 && m && !up) { m.userData.b = 1; m.visible = true; m.position.set(x, y + 1.7 - a * 2, z - .5); m.rotation.set(-.7, a * 26, 0); m.scale.setScalar(CO_KN * (1 + l * .06)); m.material.opacity = clamp((.3 - a) * 8); }
    return e.t < (up ? 1.1 : 1); };

  // ---- Cửu Tiêu Lôi Phạt (chiêu cuối): một cột sét khổng lồ mở màn rồi các cột to thi nhau giáng từ ngoài mép trên màn hình, cột cuối lớn nhất. Không có mây hay sương che sân
  const MAY = -24, phat = [], cot = [], PHAT = { tim: '#7a3cff', dam: '#3a12b8', lam: '#35d2ff' };
  const veCot = (x, y, z, w, a, sd, day) => { const top = [x * .7 + (bam(sd, 1) - .5) * 1.4, 9, MAY], hit = [x, y, z], p = zig(top, hit, sd, .09, 10); tren.ve(p, k => w * (1.9 - k * .5), PHAT.dam, KIEU_MOI ? a : .5 * a, 0); tren.ve(p, k => w * (1.15 - k * .25), PHAT.tim, a); tren.ve(p, k => w * .42, '#efe4ff', a);
    for (let i = 0; i < (Q.doi ? day : 1); i++) { const b = p[1 + i % 6], s = i % 2 ? 1 : -1; tren.ve(zig(b, [b[0] + s * (.85 + bam(i, sd) * .9), b[1] - 1.1 - bam(i + 3, sd), b[2] + .5], sd + i, .4, 5), k => w * .34 * (1 - k * .8), i % 3 ? PHAT.tim : PHAT.lam, a); } };
  const vePhat = (e, dt) => { e.t += dt;
    for (const c of e.to) if (e.t >= c.t && !c.no) { c.no = 1; cot.push({ x: c.x, y: .1, z: c.z, w: c.w, t: 0, L: .7, sd: 7 + c.t * 99 | 0, to: 1 }); if (KIEU_MOI) { gai(c.x, c.z, c.w * 3.6, PHAT.tim, PHAT.lam, { m: 14, L: .75, cao: 1.6 }); gai(c.x, c.z, c.w * 2.2, '#efe4ff', PHAT.dam, { m: 9, L: .6, cao: 2.4 }); } wave(c.x, c.z, c.w * 4.9, PHAT.tim, .6); wave(c.x, c.z, c.w * 3.1, '#ffffff', .4); quang(c.x, c.z, c.w * 3.15, PHAT.tim, .8, k => (1 - k) * .85); bui(14, () => burst(0, c.x, .4, c.z, 1, 9, .5, 26, ['#efe6ff', '#a684ff', PHAT.lam][Math.random() * 3 | 0], { up: 1.6, g: -9 })); }
    return e.t < e.L; };
  const veCots = (e, dt) => { const a = clamp((e.L - e.t) / (e.L * .6)), n = Math.floor(e.t * 16), r = e.w * 2.4; veCot(e.x, e.y, e.z, e.w * (e.t < .06 ? 1.35 : 1), a * (bam(n, e.sd) > .2 ? 1 : .7), e.sd + n, e.to ? 6 : 3);
    for (let i = 1; i < (e.pts?.length || 0); i++) { const A = e.pts[i - 1], B = e.pts[i]; tren.ve(zig([A[0], A[2] + .3, A[1]], [B[0], B[2] + .3, B[1]], e.sd + n + i, .3, 7), .24, PHAT.tim, a); }
    for (let i = 0; i < (e.to ? 9 : 6); i++) { const q = i / (e.to ? 9 : 6) * TAU + bam(i, e.sd), k = r * (.7 + bam(i, 5) * .5); dat.ve(zig([e.x, .06, e.z], [e.x + Math.sin(q) * k, .06, e.z + Math.cos(q) * k], i + e.sd, .4, 5), k => .13 * (1 - k * .8), i % 2 ? PHAT.dam : PHAT.tim, a, i % 2); }
    e.t += dt; return e.t < e.L; };

  const dayLeo = createDayLeo(g); // dây leo của người hồi máu

  // ---- Bích Liên Kiếm Trận
  const SEN = { n: [4, 6, 8, 10, 12, 16], c: ['#8ccaa9', '#62cf98', '#3fcf8c', '#1fd386', '#08cc78', '#00cc84'] };
  const veSen = (e, dt) => { const a = e.a, l = a.lv - 1, up = a.lv >= AWAKE, c = SEN.c[l], n = SEN.n[l], R = a.r; e.t += dt; if (a.n <= 0) e.het += dt;
    const end = clamp(1 - e.het / (up ? .5 : .3)), op = ra(e.t / .4), t = e.t, dau = e.t < .85, cut = e.het ? clamp(1 - e.het * 6) : clamp((a.t - .2) / .2) ** 2 + (dau ? 0 : clamp(1 - a.t / .1)), { x, z } = a;
    dat.ve(vong(x, z, R * op), .05 + l * .012, c, .95 * end, .3, true); if (l > 2) dat.ve(vong(x, z, R * .6 * op), .05, '#c9ffe4', .8 * end, 1, true);
    const CL = MAU_TT.lien; if (up) { hq.toi(x, z - .4, R * 1.45, R * 1.5, CL.toi, .8 * op * end); hq.aura(x, .05, z, R * op, CL, end); hq.bay(x, z, R, CL, 24, 3.4, end); }
    const lop = (n, r, sz, c, off, sp) => { for (let i = 0; i < n; i++) { const q = i / n * TAU + off + t * sp, s = Math.sin(q), k = Math.cos(q), ng = .5 - .85 * cut, h = (sz *= CO_KN) * .62; blade(x + s * (r + ng * .35) * op, -h * 1.4 + (op * end) * h * 2.5, z + k * (r + ng * .35) * op, s * ng, 1, k * ng, sz, c, DAM(end), 0, 1.25); } };
    if (up && !KIEU_MOI) for (const [n, r, L, C, off, sp] of [[8, R * .9, 1.75, CL, 0, .5], [6, R * .5, 1.26, MAU_TT.hong, .2, -.8]]) for (let i = 0; i < n; i++) { const q = i / n * TAU + off + t * sp, s = Math.sin(q), k = Math.cos(q), ng = .55 - .95 * cut; hq.than(x + s * r * op, -.2 - (1 - op * end), z + k * r * op, s * ng, 1, k * ng, L * op, C, op * end, false, i); }
    else if (KIEU_MOI) { const no = op * end, canh = (m, r0, r1, cao, wd, off, sp, mau, loi) => { for (let i = 0; i < m; i++) { const q = i / m * TAU + off + t * sp, s = Math.sin(q), k = Math.cos(q), g = 1 - .55 * cut, at = (r, y) => [x + s * r * no * g, y * no, z + k * r * no * g]; dat.ve([...Array(10)].map((_, j) => { const u = j / 9; return at(lerp(r0, r1, u), .08 + cao * (1.15 + cut) * Math.sin(u * PI * .5) ** 1.3); }), u => wd * 1.2 * Math.sin(PI * (.1 + .9 * u) ** .85) ** 1.1, mau, 1, loi); } };
      canh(8, R * .3, R * 1.06, .28, .36 * R, 0, .35, '#0a9c68', 0); canh(8, R * .22, R * .82, .5, .3 * R, PI / 8, .35, c, .5); if (l > 1) canh(5, R * .1, R * .48, .62, .24 * R, .2, -.5, up ? '#ff7dbd' : '#a8ffd6', .9); if (up) { canh(10, R * .5, R * 1.3, .16, .24 * R, .1, -.2, '#ffc23a', .4); canh(6, R * .12, R * .66, .8, .22 * R, .5, .5, '#ffb3d9', .7); }
      if (!up) lop(l > 2 ? 4 : 3, R * .3, 1.15 + l * .07, c, 0, -.7); if (0) lop(n, R * .84, 1.2 + l * .07, c, 0, .5); if (l > 2 && !up) lop(n >> 1, R * .46, 1 + l * .05, c, .3, -.7); }
    if (l === 4) { const p = []; for (let i = 0; i < n; i++) { const q = i / n * TAU + t * .5, r = R * (.84 + .22 * (1 - cut)) * op; p.push([x + Math.sin(q) * r, 1.02 * op * end, z + Math.cos(q) * r]); } tren.ve(p, .055, '#8dffcc', .9 * end, 1, true); }
    if (l > 0 && cut > .3 && a.n > 0) for (let i = 0; i < 2 + Math.min(l, 3); i++) { const q = i / (2 + Math.min(l, 3)) * TAU + a.n * 1.3; tren.ve(vong(x, z, R * (.45 + i % 2 * .15), .7, 10, q, q + 1), k => .09 * Math.sin(k * PI), c, (cut - .3) * 1.4); } // vết chém
    if (l > 0 && Math.random() < .06 * l * Q.bui * end) { const q = Math.random() * TAU, r = R * Math.random(); part(up && Math.random() < .5 ? 1 : 0, x + Math.sin(q) * r, .3, z + Math.cos(q) * r, 0, 1.6, 0, .8, up ? 20 : 15, up && Math.random() < .5 ? '#ffb3d9' : '#c4ffe2', { g: 0, d: .5 }); }
    // Thần kiếm vàng treo giữa sen, nhịp cuối thì giáng xuống
    if (up) { const f = a.n > 1 || e.het ? 0 : clamp((a.t - .1) / .3), y = e.het ? 2.75 : lerp(3.8 + Math.sin(t * 2) * .1, 2.75, f * f * f) + (a.n === 1 && !e.het ? Math.sin(f * PI) * .85 : 0); hq.than(x, y, z, 0, -1, .1, 3.1, MAU_TT.vang, op * clamp(end * 1.6), true, 3); if (e.het) hq.trung(x, .6, z, 1.8, '#ffc23a', end * .8); }
    return e.het < .55; };

  // ---- Hàn Sương Kiếm Khí
  const BANG = { n: [2, 4, 6, 8, 10, 12], c: ['#9fcfe6', '#7fc6f2', '#62b8f7', '#45a6f7', '#2b90f2', '#2a8cff'] };
  const hoaTuyet = (x, z, r, rot, c, w, a, nh) => { for (let i = 0; i < 6; i++) { const q = i * PI / 3 + rot, s = Math.sin(q), k = Math.cos(q), at = (u, o) => [x + (s * u + k * o) * r, .1, z + (k * u - s * o) * r]; dat.ve([at(0, 0), at(1, 0)], u => w * (1.2 - u * .7), c, a); for (const [u, o] of nh) dat.ve([at(u + .18, o), at(u, 0), at(u + .18, -o)], w * .7, c, a); } };
  const NH = [[.4, .2], [.65, .17]];
  const veBang = (e, dt) => { const l = e.lv - 1, up = e.lv >= AWAKE, c = BANG.c[l], a = e.t, R = e.r, L = up ? 1.7 : 1.25, op = ra(a / .25), end = clamp((L - a) * 6), { x, z } = e; e.t += dt;
    const CS = MAU_TT.suong; if (up) { hq.toi(x, z - .4, R * 1.5, R * 1.55, CS.toi, .82 * op * end); hq.aura(x, .05, z, R * op, CS, end); hq.bay(x, z, R * 1.1, CS, 26, 3, end); hoaTuyet(x, z, R * 1.12 * op, -a * .7, '#b79bff', KIEU_MOI ? .16 : .1, .95 * end, NH); } hoaTuyet(x, z, R * op, up ? a * .6 : .26, c, (.06 + l * .012) * (KIEU_MOI ? 1.7 : 1), end, l ? NH : []); dat.ve(vong(x, z, R * op), .04 + l * .014, c, end, .5, true);
    if (KIEU_MOI) { const n = [4, 5, 6, 7, 7, 8][l], u0 = i => ra((a - .03 * (i % 6)) / .16) * end, L1 = [];
      for (let i = 0; i < n; i++) { const q = i / n * TAU + .4, s = Math.sin(q), k = Math.cos(q), ex = i % 2 ? .98 : .8, h = (.8 + l * .06 + bam(i, l) * .25) * (i % 2 ? .8 : 1.15) * u0(i); L1.push([z + k * R * ex, () => { if (h > .05) tinh(dat, x + s * R * ex, .02, z + k * R * ex, s * .5, k * .34, h, .30 + l * .02, i % 3 ? c : '#1f6fe0'); }]); }
      for (let i = 0; i < (up ? 3 : 2 + (l >> 1)); i++) { const q = i / (up ? 3 : 2 + (l >> 1)) * TAU + 1, s = Math.sin(q), k = Math.cos(q), h = (1.2 + l * .08) * u0(i + 2); L1.push([z + k * R * .3, () => { if (h > .05) tinh(dat, x + s * R * .3, .02, z + k * R * .3, s * .22, k * .16, h, .34 + l * .02, up && i % 2 ? '#8f7bff' : '#3d9bff'); }]); }
      L1.sort((p, q) => p[0] - q[0]).forEach(f => f[1]()); if (a < L && l > 2) kiemLon(x, CO_KN * ((up ? 4 : 2.3 + l * .14) - (1 - end) * .8), z, .1, -1, .12, CO_KN * (up ? 3.6 : 1.7 + l * .14) * clamp(end * 1.5), up ? CS : null, end); }
    else {
    const n = BANG.n[l]; for (let i = 0; i < n; i++) { const q = i / n * TAU + .4, ex = l < 2 ? .55 : .74 + .2 * (i % 2), s = Math.sin(q), k = Math.cos(q), sz = CO_KN * (.62 + l * .09 + bam(i, l) * .2) * (up ? .95 : 1), u = ra((a - .04 * (i % 5)) / .16) * end; blade(x + s * R * ex, -sz + u * sz * 1.35, z + k * R * ex, s * .5, 1, k * .5, sz * 1.15, c, GAI(u), 0, 1.5); if (up && u > .1) hq.huong('sau', QUANG, x + s * R * ex, sz * .5, z + k * R * ex, s * .5, 1, k * .5, sz * .55, sz * 1.1 * u, CS.dam, .75 * end); if (up && u > .6 && i % 2) hq.dung('truoc', HINH_HQ.LOE, x + s * (R * ex + sz * .55), sz * 1.25, z + k * (R * ex + sz * .55), .3 + .16 * Math.sin(gio * 6 + i * 2.4), .2, '#ffffff', end); }
    if (up && a < L) { hq.dung('nen', QUANG, x, 2, z, 2.5, 0, CS.dam, end); hq.dung('nen', TIA, x, 2, z, 2.8, a * .5, CS.sang, end); if (Q.doi) hq.dung('nen', TIA, x, 2, z, 2.5, -a * .7, CS.phu, .7 * end); }
    if (a < L) kiemLon(x, CO_KN * ((up ? 4.7 : 1.6 + l * .14) - (1 - end) * .8), z, .1, -1, .12, CO_KN * (up ? 4.8 : 1.7 + l * .14) * clamp(end * 1.5), up ? CS : null, end); // chính phi kiếm nhân vật đang cưỡi, cắm giữa hoa tuyết
    if (up) { const u = ra((a - .12) / .2) * end, f = (j, y) => { const q = j * PI / 3 + .1; return [x + Math.sin(q) * R * .98, y, z + Math.cos(q) * R * .98]; }; for (let i = 0; i < 6; i++) { const p = f(i, 0); blade(p[0], -1.1 + u * 1.8, p[2], 0, 1, 0, 1.33, '#2f8dff', GAI(u), 0, 1.7); if (u > .1) { hq.huong('sau', QUANG, p[0], .77, p[2], 0, 1, 0, .56, 1.33 * u, CS.dam, .9 * end); hq.dung('truoc', HINH_HQ.LOE, p[0], 1.75, p[2], .38 + .2 * Math.sin(gio * 7 + i * 2), .2, '#ffffff', end); } } if (a > .3) for (let i = 0; i < 6; i++) { tren.ve([f(i, 1.33), f(i + 1, 1.33)], .07, '#59d5ff', .95 * end); } }
    }
    if (l > 1 && !e.vo && a > (l > 2 ? L - .16 : .06)) { e.vo = 1; bui(up ? 30 : 5 + l * 4, i => { const q = i * 2.4, v = 3 + bam(i, e.lv) * 4; part(2, x + Math.sin(q) * R * .5, .7, z + Math.cos(q) * R * .5, Math.sin(q) * v, 3 + Math.random() * 2, Math.cos(q) * v, .6, up ? 34 : 18 + l * 2, up && i % 3 === 0 ? '#c9b3ff' : i % 2 ? '#e6f7ff' : c, { g: -12 }); }); if (up) { wave(x, z, R * 1.35, '#5fb8ff', .45); wave(x, z, R, '#a98bff', .35); } }
    return a < L; };

  // ---- Phi Kiếm Trường Hà
  // (chiêu cuối của người ngự kiếm): ba lớp kiếm nhỏ nối nhau bay sát đất như dòng sông. Kiếm thưa và mảnh để luôn thấy quái bên dưới
  const SONG = { n: 9, co: .69, xanh: '#35c6ff', vang: '#ffd257' };
  const veSong = (w, dt) => { const H = w.vet ||= [], n = SONG.n, R = w.r * .94; H.unshift(w.z); if (H.length > 12) H.pop();
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, giua = i === n >> 1, lech = Math.abs(u) * 1.05 + .22 * Math.sin(gio * 7 + i * 1.7 + w.id), x = w.x + u * R, c = giua || i % 4 === 0 ? SONG.vang : SONG.xanh;
      blade(x, .55, w.z + lech, -u * .16, .05, -1, SONG.co * (giua ? 1.35 : 1) * (KIEU_MOI ? 1.12 : 1), c, DAM(1), 0, 1.15);
      if (H.length > 2 && (Q.doi || i % 2 === 0)) dat.ve(H.map((z, j) => [x + Math.sin(gio * 5 + j * .5 + i) * .05 * j * .4, .3, z + lech + .4]), k => (KIEU_MOI ? .2 : .12) * (1 - k), c, KIEU_MOI ? 1 : .8, .5); }
    if (KIEU_MOI) for (const [d, wd, m] of [[.55, .34, '#1273d6'], [.2, .2, '#6fdcff']]) dat.ve([...Array(17)].map((_, j) => { const u = j / 8 - 1; return [w.x + u * R * 1.06, .12, w.z + Math.abs(u) ** 1.4 * 1.05 + d + .14 * Math.sin(gio * 9 + j * .9)]; }), k => wd * Math.sin(k * PI) ** .6 * (.8 + .2 * Math.sin(k * 30 + gio * 8)), m, 1, .5); else
    dat.ve([...Array(13)].map((_, j) => { const u = j / 6 - 1; return [w.x + u * R, .2, w.z + Math.abs(u) * 1.05 + .5 + .16 * Math.sin(gio * 9 + j)]; }), k => .06 * Math.sin(k * PI), '#bff0ff', .55, .6); };

  // ---- Ngự Kiếm: mỗi thanh một đường bay, một màu và một dải sáng riêng, để nhìn là biết có mấy thanh. Lúc nghỉ thì dựng sau lưng người ngự kiếm
  const MAU_NGU = ['#35d6ff', '#ffd23c', '#7dff9c', '#c78bff', '#ff8fb6', '#5f9dff', '#ff9d3c', '#ffffff'], VET = 34;
  const veNgu = (L, lv) => { const l = lv - 1, up = lv >= AWAKE, dai = CO_KN * (1.5 + l * .12), CW = MAU_TT.luan;
    for (const g of L) { const i = g.id, c = MAU_NGU[i % MAU_NGU.length], H = g.vet ||= []; if (g.st === 'nghi') { H.length = 0; const n = L.length, q = (i - (n - 1) / 2) * .34, x = g.x + Math.sin(q) * .95, y = 2 + Math.cos(q) * .45 + .08 * Math.sin(gio * 4 + i), z = g.z + .25; blade(x, y, z, Math.sin(q), 1, -.55, .56, c, DAM(.7), 0, 1.2); continue; }
      const y = lerp(.95, 2.2, smooth(-2.5, 3, g.z)), dx = Math.sin(g.a), dz = -Math.cos(g.a); const h = H[0]; if (!h || Math.hypot(h[0] - g.x, h[2] - g.z) > .16) { H.unshift([g.x, y, g.z]); if (H.length > VET) H.pop(); }
      const p = KIEU_MOI ? H.slice(Math.max(1, H.findIndex(q => Math.hypot(q[0] - g.x, q[2] - g.z) > dai * .42))) : [[g.x, y, g.z], ...H]; if (p.length > 2) { tren.ve(p, k => (KIEU_MOI ? .25 + l * .025 : .17 + l * .025) * (1 - k) ** .8 * (KIEU_MOI ? Math.min(1, k * 14 + .55) : 1), c, KIEU_MOI ? 1 : .9, .55); if (Q.doi && !KIEU_MOI) tren.ve(p.slice(0, 12), k => .06 * (1 - k), '#ffffff', .95, 1); }
      if (up) hq.than(g.x - dx, y, g.z - dz, dx, 0, dz, 1.6, i % 2 ? MAU_TT.vang : CW, 1, false, i); else { if (!KIEU_MOI) hq.dung('sau', QUANG, g.x, y, g.z, .56 + l * .056, 0, c, .55); blade(g.x, y, g.z, dx, 0, dz, dai * (KIEU_MOI ? 1.12 : 1), c, DAM(1), 0, KIEU_MOI ? 1.7 : 1.45); }
      if (Math.random() < .25 * Q.bui) part(3, g.x - dx * .6, y, g.z - dz * .6, 0, .4, 0, .35, 13, c, { w: 0 }); } };

  // ---- Vẽ đường kiếm: dải sáng lúc đang vẽ, đàn kiếm nối đuôi bay theo nét, và vòng kiếm ý quanh nhân vật
  let but = null, rung = 0; const kheps = [];
  const veNet = (s, hero) => { const M = CAP[Math.max(0, Math.min(6, s.lv.phan || 0))], cao = .55;
    if (but && but.p.length > 1) { const p = but.p.map(([x, z]) => [x, cao, z]), c = but.vong ? '#ffffff' : M.sang; dat.ve(but.p.map(([x, z]) => [x, .1, z]), .34, M.dam, .45, 1); tren.ve(p, k => .1 + .05 * Math.sin(k * 40 - gio * 22), c, 1, .7); if (but.vong) { dat.ve(but.vong.map(([x, z]) => [x, .1, z]), .55, M.dam, .75, 1, true); tren.ve(but.vong.map(([x, z]) => [x, cao, z]), .16, M.sang, 1, .8, true); } const e = p[p.length - 1]; hq.trung(e[0], cao, e[2], .56, M.sang, .9); }
    for (const q of s.net) { const n = q.p.length, dau = q.t * VE.nhanh / VE.buoc, cuoi = dau - VE.kiem * VE.cach * VE.nhanh / VE.buoc, a = Math.max(0, Math.floor(cuoi - 6)), b = Math.min(n - 1, Math.floor(dau)); if (b > a) { const p = []; for (let i = b; i >= a; i--) p.push([q.p[i][0], cao, q.p[i][1]]); tren.ve(p, k => (q.thang ? .34 : .24) * (1 - k * .8), M.dam, .8, .7); tren.ve(p, k => .1 * (1 - k), '#ffffff', .9, .9); }
      for (let i = 0; i < VE.kiem; i++) { const d = dau - i * VE.cach * VE.nhanh / VE.buoc; if (d < 0 || d >= n - 1) continue; const j = Math.floor(d), f = d - j, A = q.p[j], B = q.p[j + 1], l = (i % 3 - 1) * .17, dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1; blade(A[0] + dx * f - dz / L * l, cao + .1 * (i % 2), A[1] + dz * f + dx / L * l, dx, 0, dz, q.thang ? 1.09 : .91, M.dam, DAM(1), 0, 1.35); } }
    for (let i = kheps.length - 1; i >= 0; i--) { const e = kheps[i]; if (e.t > VE.giu) { kheps.splice(i, 1); continue; } const a = Math.min(1, e.t * 8, (VE.giu - e.t) * 3); dat.ve(e.v.map(([x, z]) => [x, .1, z]), .5, M.dam, .6 * a, 1, true); for (let h = 0; h < 3; h++) tren.ve(e.v.map(([x, z], j) => [x, .3 + h * .55 + .1 * Math.sin(j + gio * 6 + h), z]), .07, h % 2 ? '#ffffff' : M.sang, a * (.9 - h * .2), .9, true); }
    const day = s.y >= 1, r = 1.35, x = hero.x + (rung > 0 ? Math.sin(gio * 70) * .12 : 0), z = hero.z - .1, n = Math.max(2, Math.round(40 * s.y)), v = []; for (let i = 0; i <= n; i++) { const q = i / 40 * TAU; v.push([x + Math.sin(q) * r, hero.y + .25, z - Math.cos(q) * r]); } tren.ve(v, day ? .11 + .04 * Math.sin(gio * 7) : .06, day ? '#ffe27a' : '#ffffff', day ? 1 : .75, .8); };

  // ---- Hồi Xuân: linh khí xanh lá dâng dọc bức tường. Thức tỉnh thì cả tường sáng như cây khô ra lá
  // Dấu cộng xanh bay lên từ tường thành mỗi lần cổng được hồi máu
  const CONG = 64, dc = [], hinhCong = d => { const w = .13 + d, h = .4 + d, S = new THREE.Shape([[-w, -h], [w, -h], [w, -w], [h, -w], [h, w], [w, w], [w, h], [-w, h], [-w, w], [-h, w], [-h, -w], [-w, -w]].map(p => new THREE.Vector2(...p))); return new THREE.ShapeGeometry(S); };
  const lop = [[.075, '#0f4a1a', 11], [0, '#7dff5a', 12]].map(([d, c, o]) => { const m = new THREE.InstancedMesh(hinhCong(d), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, depthWrite: false, fog: false }), CONG); m.renderOrder = o; m.frustumCulled = false; m.count = 0; g.add(m); return m; }), mc = new THREE.Matrix4(), qc = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.96, 0, 0)), pc = new THREE.Vector3(), sc = new THREE.Vector3();
  const veCong = dt => { let n = 0; for (let i = dc.length - 1; i >= 0; i--) { const e = dc[i]; e.t += dt; if (e.t < 0) continue; const k = e.t / e.L; if (k >= 1) { dc.splice(i, 1); continue; } const s = e.s * Math.min(1, k * 7) * clamp((1 - k) * 4); pc.set(e.x + Math.sin(e.t * 3 + e.x) * .12, .8 + ra(k) * 2.6, e.z - k * .8); mc.compose(pc, qc, sc.set(s, s, s)); for (const m of lop) m.setMatrixAt(n, mc); n++; } for (const m of lop) { m.count = n; m.instanceMatrix.needsUpdate = true; } };
  const xuan = []; const veXuan = (e, dt, hero) => { const l = e.lv - 1, up = e.lv >= AWAKE, k = e.t / 1.3, z = hero.z + 1.4, C = MAU_TT.hoi, a = Math.min(1, k * 8) * clamp((1 - k) * 2.2); e.t += dt;
    if (KIEU_MOI) { for (let b = 0, B = up ? 4 : 2 + (l >> 1); b < B; b++) { const q = clamp(k * 1.3 - b * .12); if (q <= 0) continue; const f = u => [u * 4.6, .4 + ra(q) * (1.5 + b * .34) + Math.sin(u * 7 + b * 2 + gio * 4) * .24, z - .2 - b * .25]; tren.ve([...Array(25)].map((_, i) => f(i / 12 - 1)), u => (.24 + l * .02) * Math.sin(u * PI) ** .5 * (.7 + .3 * Math.sin(u * 22 - gio * 6)) * clamp(a * 1.4), b % 2 ? '#ffd23c' : b ? '#2fa838' : '#5fd84a', 1, .5);
        for (let i = 0; i < 5 + l; i++) { const u = ((i + .5) / (5 + l) * 2 - 1 + b * .13), p = f(u), g = gio * 2 + i * 2 + b, s = (i % 2 ? 1 : -1), d = .5 * clamp(a * 1.4); la(tren, p, [p[0] + Math.cos(g) * d * s, p[1] + .42 * d + .2, p[2] - .2], .17 * clamp(a * 1.4), i % 3 ? '#8fea5a' : '#ffe27a', .1, .5); } }
      if (up) hq.bay(0, z - .8, 3.9, C, 26, 4, a); return k < 1; }
    for (let b = 0, B = up ? 4 : 1 + (l + 1 >> 1); b < B; b++) { const q = clamp(k * 1.3 - b * .12), p = []; if (q <= 0) continue; for (let i = 0; i <= 22; i++) { const u = i / 11 - 1; p.push([u * 4.4, .4 + q * (1.7 + b * .28) + Math.sin(i * .9 + b * 2 + gio * 5) * .2, z - .2 - b * .25]); } tren.ve(p, u => (.1 + l * .02) * Math.sin(u * PI) ** .5 + .01, b % 2 ? '#ffe28a' : up ? C.dam : '#7ddc5a', a, .85); }
    if (up) { hq.toi(0, z - .6, 4.9, 1.8, C.toi, .5 * a); hq.dung('sau', TIA, 0, 1.6, z, 3.9, gio * .15, C.dam, .8 * a); hq.dung('sau', QUANG, 0, 1.6, z, 3.5, 0, C.phu, .6 * a); hq.bay(0, z - .8, 3.9, C, 26, 4, a); } return k < 1; };

  // ---- Kim Chung Hộ Môn: chuông rơi từ trời chụp xuống bầy quái, trong suốt vừa đủ để thấy quái bị nhốt bên trong
  const CH = { dac: [.55, .6, .66, .72, .78, .84] };
  const chMat = new THREE.ShaderMaterial({ transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false, depthTest: false, side: THREE.FrontSide, uniforms: { uA: { value: 0 }, uL: { value: 0 }, uT: { value: 0 }, uD: { value: .3 } },
    vertexShader: 'varying vec3 n;varying vec2 q;void main(){q=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: KIEU_MOI ? `varying vec3 n;varying vec2 q;uniform float uA,uL,uT,uD;
float bk(float y,float c,float w){float p=fwidth(y);return 1.-smoothstep(w,w+p*1.5,abs(y-c));}
void main(){float up=step(4.5,uL),y=q.y,px=fwidth(n.z);float lit=smoothstep(-.02,.03,dot(n,normalize(vec3(-.62,.35,.5)))-.28);
vec3 c=mix(vec3(.72,.27,.02),vec3(1.,.60,.06),lit);c=mix(c,vec3(1.,.93,.6),smoothstep(.0,.03,.10-abs(n.x+.42))*step(.12,y)*step(y,.9));
float b=0.;if(uL>.5)b=max(bk(y,.12,.022),bk(y,.86,.018));if(uL>1.5)b=max(b,bk(y,.5,.016));vec3 hc=mix(vec3(1.,.86,.36),vec3(.06,.72,.56),up);
float o=0.;if(uL>1.5){vec2 u=vec2(fract(q.x*12.)-.5,(y-.68)*6.);float r=length(u),sp=abs(fract(r*2.6-atan(u.y,u.x)/6.2832)-.5);o=step(sp,.13)*step(r,.42);}if(uL>2.5){vec2 u=vec2(fract(q.x*14.)-.5,fract((y-.2)*7.)-.5);o=max(o,step(length(u),.24)*step(.2,y)*step(y,.44));}
c=mix(c,hc*mix(.62,1.,lit),max(b,o));float ke=0.;if(uL>.5)ke=max(bk(y,.155,.004),bk(y,.83,.004));float vien=1.-smoothstep(.20,.20+px*1.5,abs(n.z));c=mix(c,vec3(.10,.035,.01),max(vien,ke));
float d=mix(mix(uD,1.,.4),1.,max(max(vien,b),o*.7));gl_FragColor=vec4(pow(c,vec3(2.1)),d*uA);
#include <colorspace_fragment>
}` : `varying vec3 n;varying vec2 q;uniform float uA,uL,uT,uD;
float dai(float y,float c,float w){return 1.-smoothstep(w*.6,w,abs(y-c));}
void main(){float up=step(4.5,uL),x=n.x,f=pow(1.-abs(n.z),1.6),y=q.y;
vec3 a=mix(vec3(.5,.26,.02),vec3(.6,.27,0.),up),b=mix(vec3(1.,.66,.13),vec3(1.,.6,.03),up);
vec3 c=mix(a,b,smoothstep(1.,.1,abs(x)));c=mix(c,vec3(1.,.96,.78),smoothstep(.22,.0,abs(x+.32))*.4*smoothstep(.95,.6,n.y));
float hv=0.;if(uL>.5)hv=max(dai(y,.1,.022),dai(y,.86,.022));if(uL>1.5){hv=max(hv,dai(y,.5,.018));vec2 u=vec2(fract(q.x*14.)-.5,(y-.68)*7.);float r=length(u),sp=abs(fract(r*3.-atan(u.y,u.x)/6.2832)-.5);hv=max(hv,smoothstep(.16,.08,sp)*smoothstep(.5,.4,r));}
if(uL>2.5){vec2 u=vec2(fract(q.x*16.)-.5,fract((y-.2)*8.)-.5);hv=max(hv,smoothstep(.3,.22,length(u))*step(.2,y)*step(y,.45));}
vec3 hc=mix(vec3(1.,.95,.72),vec3(.1,.78,.62),up*step(.14,y)*step(y,.82));c=mix(c,hc,hv*.9);
if(uL>3.5){float t=fract(uT*.9)*2.6-1.3;c=mix(c,vec3(1.),smoothstep(.22,0.,abs(x-t+y*.25))*.85);}
float d=mix(uD,1.,max(f*.85,hv*.55));
gl_FragColor=vec4(mix(c,vec3(.62,.3,.01),f*.7),d*uA);
#include <colorspace_fragment>
}` });
  const ho = [.02, .3, .44, .52, .58, .63, .68, .74, .84, 1].map((r, i) => new THREE.Vector2(r, 1 - [0, .015, .07, .16, .3, .45, .6, .74, .88, 1][i])).reverse(), chHinh = new THREE.LatheGeometry(ho, 48), numHinh = new THREE.TorusGeometry(.11, .035, 8, 20), numMat = new THREE.MeshBasicMaterial({ color: '#ffd667', transparent: true, fog: false });
  const CHG = [...Array(4)].map(() => { const h = new THREE.Group(), q = chMat.clone(), m = new THREE.Mesh(chHinh, q), n = new THREE.Mesh(numHinh, numMat); m.renderOrder = n.renderOrder = 6; n.position.y = 1.08; h.add(m, n); h.visible = false; g.add(h); return { h, q, m }; }); let nCh = 0;
  const veChuong = (e, dt) => { const { b } = e, l = b.lv - 1, up = b.lv >= AWAKE, R = b.r, C = MAU_TT.chung; e.t = b.t; if (e.xong) e.het += dt; const a = Math.max(0, e.t), roi = clamp(-e.t / SKILLS.chung.roi), tan = clamp(e.het / .35), A = (1 - tan) * clamp((1 - roi) * 5), x = b.x, z = b.z, cao = R * (1.25 + l * .03);
    dat.ve(vong(x, z, R * (1 + roi * .5)), (.07 + l * .015) * (KIEU_MOI ? 1.6 : 1), '#ffc53a', .9 * (1 - tan), .8, true); if (roi > 0) dat.ve(vong(x, z, R * roi * 1.5), .05, '#fff0b8', .8, 1, true);
    if (l > 1) dat.ve(vong(x, z, R * 1.14, .09, 36), .05, up ? '#2fe0b8' : '#ffe9a6', .8 * A, .6, true);
    const c = CHG[nCh]; if (c && A > 0) { nCh++; const rung = Math.exp(-e.rung * 5) * Math.sin(e.rung * 34) * (.05 + l * .012); e.rung += dt; c.h.visible = true; c.h.position.set(x, roi * roi * 11 + tan * 1.6, z); c.h.rotation.set(-.2, 0, rung); const bep = e.t >= 0 ? 1 - .14 * Math.exp(-a * 14) : 1.06; c.h.scale.set(R * 1.02 * (2 - bep), cao * bep, R * 1.02 * (2 - bep)); const U = c.q.uniforms; U.uA.value = A * (e.t < 0 ? 1 : .92); U.uL.value = l; U.uT.value = gio; U.uD.value = CH.dac[l]; }
    if (up) { hq.toi(x, z - .3, R * 1.5, R * 1.5, C.toi, .55 * A, 'dat'); if (KIEU_MOI) hq.aura(x, .05, z, R * 1.15, C, A); else hq.dung('nen', TIA, x, cao * .55, z - R, R * 1.7, gio * .4, C.dam, .55 * A); hq.bay(x, z, R * 1.1, C, 18, 4, A); }
    // Tiếng chuông: mỗi hồi ngân đẩy ra ba lớp sóng gợn trên mặt đất và các vành sóng âm hai bên thân chuông, càng xa càng mảnh
    for (let i = e.song.length - 1; i >= 0; i--) { const f = e.song[i] += dt; if (f > 1.15) { e.song.splice(i, 1); continue; }
      for (let h = 0; h < 3; h++) { const k = (f - h * .14) / .85; if (k <= 0 || k >= 1) continue; const u = ra(k), v = 1 - k, r = R * (1 + u * (.75 + l * .09)), c = up && h % 2 ? '#2fe0b8' : h === 1 ? '#fff0b0' : '#ffb81e', n = 72, gon = 12 + l * 2, P = [];
        for (let j = 0; j < n; j++) { const q = j / n * TAU, s = r * (1 + .045 * v * Math.sin(q * gon + h * 2 - gio * 16)); P.push([x + Math.sin(q) * s, .12 + h * .01, z + Math.cos(q) * s]); } dat.ve(P, (.2 + l * .012) * v ** .7 * (h ? .75 : 1), c, Math.min(1, v * 2.4), .7, true);
        for (const s of [-1, 1]) { const d = R * (.72 + u * .8), H = cao * (.34 + u * .2); tren.ve([...Array(11)].map((_, j) => { const q = (j / 10 - .5) * 1.9; return [x + s * d * (.55 + .45 * Math.cos(q)), cao * .55 + Math.sin(q) * H, z + .1]; }), q => (.15 + l * .008) * Math.sin(q * Math.PI) ** .7 * v ** .5, c, Math.min(1, v * 2.4), .8); } } }
    return e.het < .35 && e.t < 6; };

  const phu = createChieuPhu({ g, dat, tren, part, wave, burst, bui, vong, gai, la }), thu = createChieuThu({ g, dat, tren, part, wave, burst, bui });
  const chay = (m, f, ...a) => { for (let i = m.length - 1; i >= 0; i--) if (!f(m[i], ...a)) m.splice(i, 1); };
  return {
    phu, thu, set but(b) { but = b; }, rung() { rung = .35; }, khepVong(v) { kheps.push({ v, t: 0 }); },
    xuan(lv) { xuan.length = 0; xuan.push({ t: 0, lv }); bui(6 + lv * 3, i => part(1, (Math.random() - .5) * 7.7, .5, 2.4 - Math.random(), (Math.random() - .5) * .8, 1.6 + Math.random() * 1.8, -.4, 1.2, 20, i % 3 ? '#8fe06a' : '#ffe28a', { g: 0 })); },
    // Mỗi dấu chính kéo theo hai dấu nhỏ hơn nữa xen vào khoảng trống giữa các dấu
    dauCong(n) { const N = n * 3; for (let i = 0; i < N && dc.length < CONG; i++) dc.push({ x: ((i + .5) / N * 2 - 1) * 4.6 + (Math.random() - .5) * .3, z: 1.6 + Math.random() * 2, t: -Math.random() * .5, L: 1.1 + Math.random() * .4, s: i % 3 === 1 ? .38 + Math.random() * .27 : .16 + Math.random() * .12 }); },
    re(e) { dayLeo.moc(e); bui(6, i => burst(2, e.x + Math.sin(i * 2.1) * e.r * .7, .2, e.z + Math.cos(i * 2.1) * e.r * .7, 1, 4, .5, 20, ['#6b4c30', '#7fc24a'], { up: 1.8, g: -14 })); },
    phat({ x, z, dai }) { phat.length = cot.length = 0; const L = dai + 1; phat.push({ t: 0, L, z, to: [{ t: .18, x, z, w: .62 }, { t: dai + .3, x: 0, z, w: .85 }] }); },
    phatTrung({ pts }) { const [x, z, y] = pts[0]; if (cot.length > 9) cot.shift(); cot.push({ x, y, z, pts, w: .36, t: 0, L: .55, sd: Math.random() * 999 | 0 }); if (KIEU_MOI) gai(x, z, 1.25, PHAT.tim, PHAT.lam, { m: 8, L: .5, cao: 1.3 }); wave(x, z, 1.6, PHAT.tim, .4); quang(x, z, 1.3, PHAT.tim, .45, k => (1 - k) * .8); bui(4, () => burst(0, x, y, z, 1, 7, .4, 22, '#dccbff', { g: -8 })); },
    loi({ pts, lv }) { const [x, z] = pts[0], up = lv >= AWAKE, l = lv - 1; if (set.length > 11) set.shift(); set.push({ pts, lv, t: 0, i: 0, sd: Math.random() * 999 | 0 }); quang(x, z, .77 + l * .21, up ? '#7a3cff' : LOI.c[l], up ? 1.1 : .55, k => (1 - k) * (.55 + l * .05)); if (l > 1 && !KIEU_MOI) for (const s of up ? [-1, 0, 1] : [0]) decal('cloud', x + s * 1.4, z - 2.6, 1.5, up ? '#4a22b0' : '#6b57ab', .8, (d, k, m) => { const r = CO_KN * (up ? 2.2 : 1.35 + l * .1) * (.8 + k * .4); m.scale.set(r * 1.25, r * .8, 1); m.rotation.z = k + s; m.material.opacity = Math.min(1, (1 - k) * 3) * .9; }, { y: 8.4, rx: -.95, order: 8 }); if (l === 4) wave(x, z, 1.8, '#8a63ff', .45); if (up) { wave(x, z, 3.1, '#ffc93c', .6); wave(x, z, 2.1, '#35d2ff', .5); } },
    sen(a) { if (hoa.length > 6) hoa.shift(); hoa.push({ a, t: 0, het: 0 }); const l = a.lv - 1, up = a.lv >= AWAKE, L = .45 + a.n * .4 + .2, mo = (d, k) => Math.min(1, k * d.L * 4, (1 - k) * d.L * 4); if (l > 0 && !KIEU_MOI) decal('glow', a.x, a.z, a.r, up ? '#1fd694' : SEN.c[l], L, (d, k, m) => { m.scale.set(a.r * 1.25, a.r * 1.25, 1); m.material.opacity = mo(d, k) * (.22 + .07 * l); }); if (l > 1 && !KIEU_MOI) decal('lotus', a.x, a.z, a.r, up ? '#e23f94' : SEN.c[l], L, (d, k, m) => { const s = a.r * ra(k * d.L / .4); m.scale.set(s, s, 1); m.rotation.z = k * d.L * .5; m.material.opacity = mo(d, k) * (.45 + .1 * l); }); },
    senTrung(a) { const l = a.lv - 1; if (l > 0) burst(1, a.x, .8, a.z, 2 + l, 3.6, .6, 18, a.lv >= AWAKE ? ['#ffb3d9', '#a6ffd9'] : ['#c4ffe2'], { g: 1 }); },
    senNo(a) { if (KIEU_MOI) { gai(a.x, a.z, a.r * 1.3, '#ffc23a', '#ff7dbd', { m: 12, L: .6, cao: 1.6 }); } wave(a.x, a.z, a.r * 1.7, '#ffc93c', .55); wave(a.x, a.z, a.r * 1.3, '#ff7dbd', .5); quang(a.x, a.z, a.r * 1.5, '#ffc23a', .4, k => (1 - k) * .7); burst(1, a.x, 1, a.z, 34, 8, 1.1, 34, ['#ffd257', '#5fe0ae', '#ff9fd0'], { up: 1.6, g: 0 }); },
    bang({ x, z, r }, lv) { const l = lv - 1; if (bang.length > 8) bang.shift(); bang.push({ x, z, r, lv, t: 0 }); quang(x, z, r * 1.3, lv >= AWAKE ? '#8fc4ff' : '#c4e9ff', lv >= AWAKE ? 1.7 : 1.2, k => Math.min(1, (1 - k) * 4) * (.4 + .07 * l)); part(3, x, .6, z, 0, 0, 0, .22, 90 + l * 22, '#ffffff', { w: 0 }); },
    chuong(b) { if (chuong.length > 3) chuong.shift(); chuong.push({ b, t: b.t, het: 0, rung: 9, song: [] }); },
    ngan(b, dau) { const e = chuong.find(e => e.b === b); if (!e) return; e.rung = 0; e.song.push(0); const l = b.lv; if (dau) { burst(2, b.x, .3, b.z, 8 + l * 2, 6, .55, 24, ['#e9d9a8', '#fff'], { g: -9, up: 1.1 }); quang(b.x, b.z, b.r * 1.5, '#ffd257', .4, k => (1 - k) * .8); } burst(3, b.x, b.r * .8, b.z, 3 + l, 5, .5, 26, ['#ffd257', '#fff', l >= AWAKE ? '#7df5d6' : '#ffe9a6'], { up: 1, g: -3 }); },
    chuongXong(b) { const e = chuong.find(e => e.b === b); if (e) e.xong = 1; },
    clear() { dayLeo.xoa(); no.length = 0; phu.xoa(); thu.xoa(); dc.length = 0; veCong(0); phat.length = cot.length = set.length = hoa.length = bang.length = chuong.length = xuan.length = kheps.length = 0; but = null; for (const c of CHG) c.h.visible = false; bua.forEach(m => { m.visible = false; }); dat.dau(); tren.dau(); dat.xong(); tren.xong(); },
    update(dt, s, hero, q) { gio += dt; Q = q; dat.dau(); tren.dau(); bua.forEach(m => { m.visible = false; m.userData.b = 0; }); chay(no, veNo, dt); chay(set, veLoi, dt); chay(phat, vePhat, dt); chay(cot, veCots, dt); if (globalThis.CHEM) for (let i = CHEM.length - 1; i >= 0; i--) { const e = CHEM[i]; e.t += dt; const u = ra(e.t / .1), v = clamp((.26 - e.t) * 9); if (v <= 0) { CHEM.splice(i, 1); continue; } const p = []; for (let j = 0; j <= 10; j++) { const q = e.a + (j / 10 - .5) * 2.5 * u, X = Math.cos(q) * e.s, Y = Math.sin(q) * e.s * .8; p.push([e.x + X, e.y + Y * NZ + .2, e.z - Y * NY + .3]); } tren.ve(p, k => e.s * .42 * Math.sin(k * PI) ** .8 * v, e.c, 1, .8); }
      dayLeo.update(dt); veCong(dt); phu.update(dt, s); thu.update(dt, s); chay(hoa, veSen, dt); chay(bang, veBang, dt); nCh = 0; for (const c of CHG) c.h.visible = false; chay(chuong, veChuong, dt); chay(xuan, veXuan, dt, hero); if (s.ngu?.length) veNgu(s.ngu, s.lv.luan); if (s.net) { rung -= dt; for (const e of kheps) e.t += dt; veNet(s, hero); } if (moi('luan')) for (const w of s.wheels) if (!(w.cho > 0)) veSong(w, dt);
      // Khối băng bọc quái chỉ hiện khi quái thật sự bị đông cứng
      if (moi('suong') && s.mobs) for (const m of s.mobs) if (m.ice > 0) for (let i = 0; i < 3; i++) { const q = i * TAU / 3 + m.id, r = m.d.r * .55; if (KIEU_MOI) { tinh(tren, m.x + Math.sin(q) * r, (m.d.fly || 0) + .05, m.z + Math.cos(q) * r + .1, Math.sin(q) * .35, Math.cos(q) * .2, m.d.r * 1.5, m.d.r * .3, '#3f9dff'); continue; } blade(m.x + Math.sin(q) * r, m.d.r * .6 + (m.d.fly || 0), m.z + Math.cos(q) * r + .1, Math.sin(q) * .25, 1, Math.cos(q) * .25, m.d.r * 1.35, '#58b4ff', GAI(.6), 0, 2.2); }
      dat.xong(); tren.xong(); }
  };
}
