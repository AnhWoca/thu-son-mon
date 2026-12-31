// Món gắn thêm của từng bộ trang phục: vai áo, đuôi áo, vòng sáng, hạt bay quanh người. Mỗi bộ trong AO (ngoai-hinh.js) có thể ghi phu: 'mã' để dùng một mục ở đây.
// Mỗi mục nhận nhóm thân người, thiết kế và nhóm đầu, trả về hàm cử động theo thời gian. Chỉ là hình, không đụng tới tính trận. Giữ món gắn gọn quanh người để không che quái.
import * as THREE from 'three';
import { U, at, lerp as lerpS, lock, merge, put, toon, canvasTex } from './kit.js';
import { petalGeo } from './sword.js';
const PI = Math.PI, M4 = () => new THREE.Matrix4();
// Xếp n cánh xoè trên hai vai, hinh(i, k) trả về một cánh mọc theo trục y
const vai = (n, hinh, { x = .27, y = 1.42, z = 0, a0 = .75, a1 = 1.75, xoe = 1.1 } = {}) => [-1, 1].flatMap(s => [...Array(n)].map((_, i) => { const k = n > 1 ? i / (n - 1) : .5; return hinh(i, k).applyMatrix4(M4().makeRotationZ(-s * (a0 + (a1 - a0) * (1 - Math.abs(k * 2 - 1))))).applyMatrix4(M4().makeRotationY(s * (k - .5) * xoe * 2)).translate(s * x, y, z); }));
// Dải dài rủ sau lưng, đung đưa theo gió. x: chỗ buộc, lech: lệch ngang ở đuôi, dai: độ dài, xa: đuôi cách lưng bao nhiêu
const duoi = (x, lech, dai, xa, w, o = {}) => lock([[x * .5, 1.1, -.2], [x, 1.02, -.34], [x + lech * .35, 1.02 - dai * .4, -.42 - xa * .4], [x + lech * .75, 1.02 - dai * .75, -.44 - xa * .8], [x + lech, 1.02 - dai, -.42 - xa]], w, .008, { flat: true, root: .4, peak: .6, tip: .8, ns: 40, nc: 8, sway: .8, s0: -.2, center: [0, 1, 0], occ: .3, ...o });
const sang = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, depthWrite: op >= 1, blending: op < 1 ? THREE.AdditiveBlending : THREE.NormalBlending });
const VANG = () => toon('#ecbf55', { rough: .28, metal: .55, emissive: '#8a5a10', ei: .4, occ: '#7a5418', lining: '#a87820' });
// Vài hạt bay chậm quanh người
const hat = (n, r, g, m, y = 1) => { const G = new THREE.Group(), L = [...Array(n)].map(() => put(G, g, m, { cast: false, receive: false })); return [G, t => L.forEach((o, i) => { const a = t * .5 + i / n * PI * 2; o.position.set(Math.sin(a) * r, y + .5 * Math.sin(t * .7 + i * 2.4), Math.cos(a) * r); o.rotation.set(t + i, t * .7, i); })]; };
// Mũ lá: n lá kim loại xoè sau búi tóc, càng lên cao càng nhiều lá
const mu = (dau, D, n, m, da) => { const g = new THREE.Group(); g.position.set(0, 1.03, D.girl ? -.3 : -.2); if (D.girl) g.scale.setScalar(1.22); g.rotation.x = -.2; dau.add(g); put(g, merge([...Array(n)].map((_, i) => { const k = i - (n - 1) / 2; return petalGeo(.52 - Math.abs(k) * .05, .062, .06).applyMatrix4(M4().makeRotationZ(-k * .34)); })), m, { receive: false }); put(g, merge([...Array(n)].map((_, i) => { const k = i - (n - 1) / 2, l = .5 - Math.abs(k) * .05; return at(new THREE.SphereGeometry(.02, 10, 8), Math.sin(k * .34) * l, Math.cos(k * .34) * l, .03); })), da, { receive: false }); };
export const PHU = {
  // Lá trúc xếp thành hai vai áo và vài lá bay quanh
  la(b) {
    const m = toon('#6fbf52', { rough: .45, tip: '#d8f0a0', occ: '#2f6a34', lining: '#4c9a3e' }), la = () => petalGeo(.3, .06, .35); put(b, merge(vai(5, la)), m); put(b, merge(vai(4, () => petalGeo(.22, .05, .3), { y: 1.47, a0: .5, a1: 1.3, xoe: .9 })), m);
    const [g, f] = hat(4, .72, petalGeo(.13, .035, .4), m, 1.1); b.add(g); return f;
  },
  // Khăn choàng dày quấn cổ, hai đuôi khăn bay sau lưng
  khan(b, D) {
    const m = toon(D.sash, { rough: .7, occ: '#5a1420', lining: D.sash }); put(b, merge([0, 1].map(i => at(new THREE.TorusGeometry(.2 + i * .025, .062, 12, 40), 0, 1.5 - i * .07, .005, PI / 2 + .1, 0, 0, [1.18, .95, 1]))), m); put(b, at(new THREE.SphereGeometry(.075, 14, 10), -.1, 1.43, -.22), m);
    put(b, merge([lock([[-.1, 1.44, -.24], [-.24, 1.42, -.5], [-.5, 1.28, -.7], [-.78, 1.3, -.86], [-1.05, 1.14, -.98]], .12, .012, { flat: true, root: .45, peak: .7, tip: .35, ns: 44, nc: 8, sway: 1, s0: -.1, center: [0, 1.2, 0] }), lock([[-.1, 1.42, -.24], [-.12, 1.2, -.5], [-.3, .98, -.68], [-.42, .86, -.86], [-.66, .66, -.94]], .1, .012, { flat: true, root: .45, peak: .7, tip: .35, ns: 44, nc: 8, sway: 1, s0: -.1, center: [0, 1.2, 0] })]), m); return () => {};
  },
  // Hai vai là hai đoá sen, dải cánh sen quanh eo
  sen(b) {
    const m = toon('#ff8fb4', { rough: .4, tip: '#fff0f5', occ: '#c23a6a', lining: '#ffb8d0' }), n = VANG(), hoa = (r, l, w, k) => [...Array(r)].map((_, i) => petalGeo(l, w, k).applyMatrix4(M4().makeRotationX(.75)).applyMatrix4(M4().makeRotationY(i / r * PI * 2)));
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * .31, 1.42, 0); g.rotation.z = -s * .75; g.scale.setScalar(1.1); b.add(g); put(g, merge([...hoa(8, .2, .075, .5), ...hoa(6, .15, .06, .3).map(q => q.translate(0, .035, 0))]), m); put(g, at(new THREE.SphereGeometry(.045, 14, 10), 0, .05, 0), n); }
    put(b, merge([...Array(11)].map((_, i) => { const a = PI + (i - 5) * .36; return petalGeo(.24, .085, -.3).applyMatrix4(M4().makeRotationX(PI - .5)).applyMatrix4(M4().makeRotationY(a)).translate(Math.sin(a) * .22, 1.05, Math.cos(a) * .19); })), m); return () => {};
  },
  // Cổ lông trắng và hai vai băng
  tuyet(b) {
    const G = []; for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, r = .062 + .016 * Math.sin(i * 7.3); G.push(at(new THREE.SphereGeometry(r, 9, 7), Math.sin(a) * .265, 1.47 + .025 * Math.sin(i * 4.1) - .05 * Math.cos(a), Math.cos(a) * .205)); G.push(at(new THREE.SphereGeometry(r * .85, 8, 6), Math.sin(a + .12) * .31, 1.42 + .02 * Math.sin(i * 3.1) - .05 * Math.cos(a), Math.cos(a + .12) * .235)); } put(b, merge(G), toon('#ffffff', { rough: .9, occ: '#b8cfe6', rim: .5 }));
    const m = toon('#9fdcff', { rough: .1, env: 1.4, emissive: '#2a86c8', ei: .45, rim: .6 }), kim = () => at(new THREE.OctahedronGeometry(1), 0, .15, 0, 0, 0, 0, [.05, .17, .04]); put(b, merge(vai(4, kim, { x: .34, y: 1.42, a0: .5, a1: 1.15, xoe: 1 })), m);
    const [g, f] = hat(5, .74, at(new THREE.OctahedronGeometry(.045), 0, 0, 0, 0, 0, 0, [.7, 1.5, .7]), m, 1.05); b.add(g); return f;
  },
  // Lông vũ đỏ vàng: vai xoè, năm lông đuôi dài
  vu(b) {
    const m = toon('#ff5a2a', { rough: .4, tip: '#ffd84a', occ: '#8a1a10', lining: '#ff9a3a', emissive: '#7a1400', ei: .3 }), v = VANG(); put(b, merge([...vai(6, (i, k) => petalGeo(.4 - .1 * Math.abs(k * 2 - 1), .075, .35), { a0: .55, a1: 1.45, xoe: 1.05 }), ...vai(5, () => petalGeo(.25, .065, .3), { y: 1.46, a0: .3, a1: 1.05, xoe: .9 })]), m); put(b, merge([-1, 1].map(s => at(new THREE.SphereGeometry(.06, 16, 12), s * .28, 1.46, .07))), v);
    const X = [-.2, -.1, 0, .1, .2], L = X.map((x, i) => [x, x * 2.4, .84 - Math.abs(i - 2) * .1, .42]); put(b, merge(L.map(([x, l, d, xa]) => duoi(x, l, d, xa, .07))), m); put(b, merge(L.map(([x, l, d, xa]) => at(new THREE.SphereGeometry(.05, 14, 10), x + l * .93, 1.02 - d * .93, -.43 - xa * .92, 0, 0, 0, [1, 1.3, .5]))), v);
    return () => {};
  },
  // Dải ngân hà quấn quanh người, sao bay, vai áo hình trăng khuyết
  sao(b) {
    const tex = canvasTex(1024, 128, (g, W, H) => { const r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, 'rgba(90,120,255,0)'); r.addColorStop(.5, 'rgba(150,130,255,.75)'); r.addColorStop(1, 'rgba(90,220,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const x = R() * W, y = H * (.5 + (R() - .5) * (R() * .9)), q = .8 + R() * 2.6; g.fillStyle = `rgba(255,${235 + R() * 20},${200 + R() * 55},${.5 + R() * .5})`; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } }); tex.wrapS = THREE.RepeatWrapping;
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), g = new THREE.Group(); g.position.y = .92; b.add(g); const vg = new THREE.CylinderGeometry(.78, .86, .3, 64, 1, true), o = put(g, vg, m, { cast: false, receive: false }); o.renderOrder = 3; g.rotation.set(.28, 0, .2);
    const v = VANG(), khuyet = () => new THREE.TorusGeometry(.12, .026, 10, 30, PI * 1.25); put(b, merge([-1, 1].flatMap(s => [at(khuyet(), s * .33, 1.5, 0, 0, s > 0 ? 0 : PI, -.4 * 1)])), v);
    const ns = () => { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, r = i % 2 ? .035 : .085; p.push(new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r)); } const e = new THREE.ExtrudeGeometry(new THREE.Shape(p), { depth: .02, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 1 }); return e.translate(0, 0, -.01); }, ms = toon('#fff3b8', { rough: .25, emissive: '#ffcf4a', ei: .7 }); put(b, merge([-1, 1].map(s => at(ns(), s * .35, 1.52, .02, 0, 0, 0, [.8, .8, .8]))), ms);
    const [h, f] = hat(5, .84, ns(), ms, 1.05); b.add(h); return t => { tex.offset.x = -t * .04; g.rotation.y = t * .3; f(t); };
  },
  // Trúc Cơ: hai vai ngọc, dải lụa trắng sau lưng
  ngoc(b, D) {
    const m = toon('#59cfa4', { rough: .18, env: 1.3, emissive: '#0d6b50', ei: .35, occ: '#1f7a5a', lining: '#8fe6c8' }); put(b, merge(vai(3, () => petalGeo(.22, .1, .4), { a0: .8, a1: 1.35, xoe: .8 })), m); const l = toon('#f4fbf6', { rough: .4, lining: '#dff2ea', rim: .4 }); put(b, merge([duoi(-.1, -.55, .5, .5, .06), duoi(.1, .5, .62, .45, .055)]), l); return () => {};
  },
  // Kết Đan: viên kim đan lơ lửng sau vai, giáp vai vàng
  dan(b, D, dau) {
    mu(dau, D, 3, VANG(), toon('#ffb52e', { rough: .15, emissive: '#ff8a00', ei: .7 }));
    const v = VANG(); put(b, merge([...vai(4, () => petalGeo(.27, .1, .45), { a0: .7, a1: 1.45, xoe: .85 }), ...vai(3, () => petalGeo(.17, .08, .4), { y: 1.47, a0: .5, a1: 1.1, xoe: .7 })]), v);
    const g = new THREE.Group(); b.add(g); put(g, new THREE.SphereGeometry(.085, 24, 18), toon('#ffb52e', { rough: .15, env: 1.4, emissive: '#ff8a00', ei: .8 }), { cast: false }); const q = put(g, new THREE.SphereGeometry(.15, 20, 14), sang('#ffb84a', .3), { cast: false, receive: false }), r = put(g, new THREE.TorusGeometry(.16, .009, 8, 40), v, { cast: false });
    return t => { const a = t * .7; g.position.set(Math.sin(a) * .74, 1.35 + .12 * Math.sin(t * 1.3), Math.cos(a) * .74); r.rotation.set(t, t * .6, 0); q.scale.setScalar(1 + .15 * Math.sin(t * 3)); };
  },
  // Nguyên Anh: ba dải lụa bay vòng, vòng nguyệt nhỏ sau đầu
  nguyet(b, D, dau) {
    mu(dau, D, 5, toon('#e8ecff', { rough: .2, metal: .4, emissive: '#7a7ad8', ei: .4, lining: '#b8bcec' }), toon('#d2bcff', { rough: .15, emissive: '#7a4ae0', ei: .7 }));
    const m = toon('#c9b4ff', { rough: .3, rim: .6, emissive: '#5a3ac0', ei: .35, lining: '#e6dcff' }), v = toon('#e8ecff', { rough: .2, metal: .4, emissive: '#7a7ad8', ei: .5 }); put(b, merge(vai(5, () => petalGeo(.3, .075, .45), { a0: .5, a1: 1.3, xoe: 1 })), m);
    put(b, merge([...[1, -1].map(s => lock([[s * .2, 1.12, -.24], [s * .56, 1.28, -.46], [s * .66, 1.72, -.56], [s * .96, 1.96, -.6], [s * 1.16, 1.62, -.66]], .1, .006, { flat: true, root: .25, peak: .5, tip: .85, ns: 50, sway: .9, s0: -.2, up: [0, 0, 1] })), duoi(0, -.2, .7, .55, .07)]), m);
    const g = new THREE.Group(); g.position.set(0, 2.1, -.7); b.add(g); { const P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI * 1.55; P.push([Math.cos(a) * .68, Math.sin(a) * .68, 0]); } put(g, lock(P, .062, .014, { root: .1, peak: .5, tip: .9, tp: 1.3, ns: 72, up: [0, 0, 1] }), v, { cast: false }); } return t => { g.rotation.z = -PI * .25 + .12 * Math.sin(t * .8); };
  },
  // Hóa Thần: vầng dương nhiều tia sau đầu, vai cánh trắng vàng, mảnh ngọc bay
  duong(b, D, dau) {
    mu(dau, D, 7, VANG(), toon('#ff8a4a', { rough: .15, emissive: '#d84a08', ei: .7 }));
    const v = VANG(), w = toon('#ffffff', { rough: .35, tip: '#ffe08a', occ: '#c8b48a', lining: '#fff3d0', rim: .5 }); put(b, merge([...vai(6, (i, k) => petalGeo(.42 - .12 * Math.abs(k * 2 - 1), .08, .4), { a0: .35, a1: 1.2, xoe: 1.05 }), ...vai(5, () => petalGeo(.26, .07, .35), { y: 1.47, a0: .2, a1: .85, xoe: .9 })]), w);
    const g = new THREE.Group(); g.position.set(0, 2.1, -.72); b.add(g); const la = toon('#fff6dc', { rough: .3, tip: '#ffd98a', lining: '#ffeec0', emissive: '#c8963a', ei: .25, rim: .5 }), T = [...Array(18)].map((_, i) => petalGeo(i % 2 ? .2 : .34, i % 2 ? .05 : .062, .08).translate(0, .64, 0).applyMatrix4(M4().makeRotationZ(i / 18 * PI * 2))); put(g, merge([new THREE.TorusGeometry(.63, .024, 10, 72), new THREE.TorusGeometry(.55, .009, 8, 60)]), v, { cast: false }); put(g, merge(T), la, { cast: false });
    put(b, merge([duoi(-.14, -.4, .8, .5, .08), duoi(.14, .4, .8, .5, .08), duoi(0, 0, .9, .42, .07)]), w); const [h, f] = hat(4, .82, at(new THREE.OctahedronGeometry(.055), 0, 0, 0, 0, 0, 0, [.7, 1.5, .7]), toon('#ffe9a0', { rough: .15, emissive: '#ffb52e', ei: .7 }), 1); b.add(h); return t => { g.rotation.z = t * .15; f(t); };
  }
};
// Ánh sáng theo độ quý của bộ đồ. 1: gấu áo, viền người sáng (chất liệu vải, xem glow ở kit.js), quầng nhẹ. 2: thêm vài luồng linh khí sau vai. 3, 4: nhiều luồng hơn, đốm sáng bay lên.
// Chỉ thêm ba lệnh vẽ, ép sát người để không che quái.
const LUONG = { 1: 0, 2: 2, 3: 3, 4: 5 }, DOM = { 1: 8, 2: 14, 3: 26, 4: 44 }, QUANG = { 1: .2, 2: .34, 3: .46, 4: .62 };
export function anhSang(b, D) {
  const n = D.sang; const c1 = new THREE.Color(D.sangMau[0]), c2 = new THREE.Color(D.sangMau[1]), chung = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  // Quầng sáng mềm luôn quay về người xem
  const tex = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 63); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.35, 'rgba(255,255,255,.42)'); r.addColorStop(.7, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), q = new THREE.Sprite(new THREE.SpriteMaterial({ ...chung, map: tex, color: c1, opacity: QUANG[n], depthTest: true })); q.position.set(0, 1.2, -.5); q.renderOrder = 1; b.add(q);
  // Luồng linh khí mọc sau vai, chảy như lửa
  const G = []; for (const s of [-1, 1]) for (let i = 0; i < LUONG[n]; i++) { const k = i / Math.max(1, LUONG[n] - 1), a = lerpS(.35, 1.75, k), l = lerpS(.95, .7, k) * (n > 3 ? 1.12 : 1), x = Math.sin(a), y = Math.cos(a); G.push(lock([[s * .14, 1.36 - k * .16, -.26], [s * (.2 + x * l * .35), 1.38 + y * l * .3 - k * .1, -.46], [s * (.22 + x * l * .75), 1.4 + y * l * .75, -.6], [s * (.18 + x * l), 1.5 + y * l * 1.05, -.62]], .15 - k * .03, .004, { flat: true, root: .5, peak: .45, tip: .8, ns: 30, nc: 8, sway: .55, s0: -.2, up: [0, 0, 1] })); }
  const m = new THREE.ShaderMaterial({ ...chung, side: THREE.DoubleSide, uniforms: { uT: U.t, uWind: U.wind, a: { value: c1 }, b: { value: c2 }, k: { value: .5 + n * .1 } },
    vertexShader: 'attribute float sway; uniform float uT; uniform vec3 uWind; varying vec2 vQ; void main(){ vQ=uv; float s=sway*sway; vec3 p=position+uWind*s+s*vec3(sin(uT*2.3+position.y*3.)*.16,sin(uT*1.9+position.x*4.)*.08,0.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: 'uniform float uT,k; uniform vec3 a,b; varying vec2 vQ; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} void main(){ float x=abs(fract(vQ.x*2.)-.5)*2., v=vQ.y, z=n(vec2(vQ.x*7.,v*5.-uT*1.6))*.65+n(vec2(vQ.x*13.,v*11.-uT*2.6))*.35; float e=smoothstep(.02+v*.75,.35+v*.75,z+.32*(1.-x)); float al=e*(1.-smoothstep(.55,1.,v))*smoothstep(0.,.12,v)*k; gl_FragColor=vec4(mix(b,a,smoothstep(.1,.75,v+x*.25)),al); }' });
  if (G.length) put(b, merge(G), m, { cast: false, receive: false }).renderOrder = 2;
  // Đốm sáng bay lên quanh người
  const N = DOM[n], P = new Float32Array(N * 3), S = new Float32Array(N); for (let i = 0; i < N; i++) { const r = (i * .618) % 1; P.set([i * 2.399, .5 + .42 * ((i * .37) % 1), r], i * 3); S[i] = .5 + (i * .71) % 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('sz', new THREE.BufferAttribute(S, 1));
  const d = new THREE.Points(g, new THREE.ShaderMaterial({ ...chung, uniforms: { uT: U.t, a: { value: c1 }, b: { value: c2 }, uH: { value: 800 } },
    vertexShader: 'attribute float sz; uniform float uT,uH; varying float vA; void main(){ float t=fract(position.z+uT*(.09+.06*sz)), r=position.y*(1.15-.35*t), an=position.x+uT*.35*sz; vec4 p=modelViewMatrix*vec4(sin(an)*r*1.5,.25+t*2.1,cos(an)*r*1.5,1.); vA=sin(t*3.1416)*(.6+.4*sin(uT*5.+position.x*7.)); gl_Position=projectionMatrix*p; gl_PointSize=uH*projectionMatrix[1][1]*.055*sz*length(modelViewMatrix[1].xyz)/-p.z; }',
    fragmentShader: 'uniform vec3 a,b; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; float k=pow(max(0.,1.-r),2.); gl_FragColor=vec4(mix(a,b,k),k*vA*1.3); }' })); d.frustumCulled = false; d.renderOrder = 3; d.onBeforeRender = (R, sc, cam, ge, ma) => { ma.uniforms.uH.value = R.domElement.height * .5; }; b.add(d);
  return t => { const k = 1 + .05 * Math.sin(t * 1.9); q.scale.set(2.5 * k, 3.3 * k, 1); };
}
