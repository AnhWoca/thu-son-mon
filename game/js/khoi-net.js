// Bộ khối dựng quái nét vẽ mới: khối trơn ít tam giác, mảng màu phẳng cắt nét, viền mực mảnh. Quay mặt về +z.
// Mỗi đỉnh mang: color và mau2 (hai màu của mảng), ve.x (0..1, quá .5 thì sang mau2), ve.y (hoạ tiết), ve.z (tự sáng), ve.w (hạng mới hiện), ex (cử động)
//   ex: -1..1 chân; 2..5 cánh, càng lớn vỗ càng rộng; 12..16 đuôi quét ngang; 17..18 hàm dưới há ra
//   ve.w: 0 luôn hiện, 1 từ tinh anh, 2 từ trùm màn, 3 chỉ khi sắp ra đòn
import * as THREE from 'three';
export const PI = Math.PI, HAI = [-1, 1], TRON = 0, VAY = 1, LONG = 2, MANG = 3, DOT = 4, LONG_DOC = 5, DA = 6, SOC = 7, LONG_VU = 8, TINH_ANH = 1, TRUM = 2, GIAN = 3;
export const net = { min: 1, day: .0013 }; // min: độ mịn lưới (mức đồ hoạ thấp dùng .6), day: bề dày viền
const V = (...a) => new THREE.Vector3(...a), kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), so = (n, it) => Math.max(it, Math.round(n * net.min));
const noi = p => new THREE.CatmullRomCurve3(p.map(q => V(...q)), false, 'centripetal');
// Lưới kín quanh trục: f(u, v) với u một vòng, bắt đầu từ bụng. uv.x = 0 ở sống lưng, 1 ở bụng, nên không cần đường nối
const vong = (nu, nv, f) => { const p = [], uv = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { p.push(...f(i / nu, j / nv)); uv.push(Math.abs(i / nu * 2 - 1), j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu; I.push(a, b, a + nu, b, b + nu, a + nu); } return { p, uv, I, f }; };
// Thân dọc trục z: mỗi hàng [z, y, nửa rộng, cao trên, cao dưới], z tăng dần. song: < 2 thì lưng gồ thành sống
export const than = (R, nu = 10, nv = 10, song = 1.7) => { const A = noi(R.map(r => [r[2], r[3], r[0]])), B = noi(R.map(r => [r[4], r[1], r[0]])), mu = (x, n) => Math.sign(x) * Math.abs(x) ** (2 / n);
  const f = (u, v) => { const a = u * 2 * PI, s = -Math.sin(a), c = -Math.cos(a), p = A.getPoint(v), q = B.getPoint(v), n = c > 0 ? song : 2.3; return [mu(s, c > 0 ? 2 : 2.3) * Math.max(p.x, 0), q.y + (c > 0 ? mu(c, n) * Math.max(p.y, 0) : mu(c, n) * Math.max(q.x, 0)), p.z]; };
  const L = vong(so(nu / 2, 3) * 2, so(nv, 4), f); L.z = z => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; A.getPoint(m).z < z ? a = m : b = m; } return a; }; return L; };
// Ống theo các điểm [x, y, z, bán kính]; det: ép dẹt theo phương thứ hai
export const ong = (D, nu = 6, nv = 6, det = 1) => { const c = noi(D), r = noi(D.map((d, i) => [d[3], i, 0])), huong = V(0, 0, 0), F = []; nv = so(nv, D.length > 3 ? 4 : 2);
  let n = null; for (let j = 0; j <= nv; j++) { const t = c.getTangent(j / nv, huong).clone(); n = n ? n.sub(t.clone().multiplyScalar(n.dot(t))).normalize() : V().crossVectors(Math.abs(t.y) > .9 ? V(0, 0, 1) : V(0, 1, 0), t).normalize(); F.push([n.clone(), V().crossVectors(t, n)]); }
  return vong(so(nu, 4), nv, (u, v) => { const j = Math.round(v * nv), a = u * 2 * PI, p = c.getPoint(v), q = Math.max(r.getPoint(v).x, 0), [N, B] = F[j], C = -Math.cos(a) * q * det, S = Math.sin(a) * q; return [p.x + N.x * S + B.x * C, p.y + N.y * S + B.y * C, p.z + N.z * S + B.z * C]; }); };
// Lọn: ngọn lửa, lông, gai, vuốt. phinh: chỗ rộng nhất, goc: bề rộng ở gốc. Mặt cắt hình thoi dẹt, mặt dẹt hướng về len
export const lon = (P, w, o = {}) => { const { day = .45, goc = .55, phinh = .3, len = [0, 1, 0], nv = 4, nu = 4, mu = 1.5 } = o, c = noi(P), U = V(...len), n = so(nv, 2);
  return vong(nu, n, (u, v) => { const t = c.getTangent(v), S = V().crossVectors(U, t).normalize(), N = V().crossVectors(t, S), k = w * (v < phinh ? goc + (1 - goc) * Math.sin(v / phinh * PI / 2) : (1 - ((v - phinh) / (1 - phinh)) ** mu)), a = u * 2 * PI, p = c.getPoint(v), x = Math.sin(a) * k, y = -Math.cos(a) * k * day; return [p.x + S.x * x + N.x * y, p.y + S.y * x + N.y * y, p.z + S.z * x + N.z * y]; }); };
export const cau = (x, y, z, rx, ry = rx, rz = rx, nu = 8, nv = 6) => vong(so(nu, 6), so(nv, 4), (u, v) => { const a = u * 2 * PI, b = v * PI, r = Math.sin(b); return [x - Math.sin(a) * r * rx, y - Math.cos(a) * r * ry, z - Math.cos(b) * rz]; });
// Màng cánh: L(s) mép trước, T(s) mép sau. uv.y = 1 ở mép ngoài, để vẽ viền ngay trong màu
export const mang = (L, T, ns, nr, vong_ = 0) => { ns = so(ns, 4); nr = so(nr, 2); const p = [], uv = [], I = []; for (let i = 0; i <= ns; i++) for (let j = 0; j <= nr; j++) { const s = i / ns, r = j / nr, a = L(s), b = T(s); p.push(...[0, 1, 2].map(k => a[k] + (b[k] - a[k]) * r + (k === 1 ? vong_ * Math.sin(r * PI) : 0))); uv.push(s, r); }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nr; j++) { const a = i * (nr + 1) + j, b = a + nr + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } return { p, uv, I }; };
// Miếng dán ôm sát mặt thân: hinh là danh sách [dọc, mép dưới, mép trên] theo đơn vị thật, xoay góc g quanh tâm (u, z)
export const dan = (T, ben, goc, z, hinh, g = 0, cao = .006) => { const v0 = T.z(z), u0 = .5 + ben * goc / 360, e = 1e-3, P = (u, v) => V(...T.f(u, kep(v, 0, 1))), O = P(u0, v0), Fu = P(u0 + e, v0).sub(P(u0 - e, v0)).multiplyScalar(.5 / e), Fv = P(u0, v0 + e).sub(P(u0, v0 - e)).multiplyScalar(.5 / e), lu = Fu.length(), lv = Fv.length(), C = Math.cos(g), S = Math.sin(g), p = [], uv = [], I = [];
  const diem = (s, t) => { const x = (s * C - t * S) * ben, y = s * S + t * C, u = u0 + x / lu, v = v0 + y / lv, q = P(u, v), n = V().crossVectors(P(u, v + e).sub(P(u, v - e)), P(u + e, v).sub(P(u - e, v))).normalize(); if (n.dot(V(O.x, 0, 0).add(V(0, 1, 0))) < 0) n.negate(); return q.addScaledVector(n, cao); };
  hinh.forEach(([s, a, b], i) => { for (const [j, t] of [a, (a + b) / 2, b].entries()) { const q = diem(s, t); p.push(q.x, q.y, q.z); uv.push(i / (hinh.length - 1), j / 2); } if (i) for (let j = 0; j < 2; j++) { const k = (i - 1) * 3 + j; ben > 0 ? I.push(k, k + 3, k + 1, k + 3, k + 4, k + 1) : I.push(k, k + 1, k + 3, k + 3, k + 1, k + 4); } }); return { p, uv, I }; };

export const phong = (y, z, k, kz = k) => new THREE.Matrix4().makeTranslation(0, y, z).scale(V(k, k, kz)).multiply(new THREE.Matrix4().makeTranslation(0, -y, -z));
// Tảng đá đẽo: cầu ít cạnh bị chặt bởi mười mặt phẳng, mỗi k một dáng; dùng với hoạ tiết DA để mỗi mặt một sắc
export const da = (x, y, z, r, k, sx = 1, sy = sx, sz = sx, nu = 8, nv = 6) => { const M = Array.from({ length: 10 }, (_, i) => { const c = 1 - (i + .5) / 5, a = i * 2.4 + k * 1.31, q = Math.sqrt(1 - c * c); return [V(Math.cos(a) * q, c, Math.sin(a) * q), .6 + .3 * Math.abs(Math.sin(k * 7.3 + i * 4.1))]; }), v = V();
  return vong(so(nu, 6), so(nv, 4), (u, w) => { const a = (u + .06 * k) * 2 * PI, b = w * PI, q = Math.sin(b); v.set(Math.sin(a) * q, Math.cos(b), Math.cos(a) * q); let l = 1.12; for (const [n, h] of M) { const c = n.dot(v); if (c > .05) l = Math.min(l, h / c); } l *= r * 1.2; return [x + v.x * l * sx, y + v.y * l * sy, z + v.z * l * sz]; }); };
// Váy, áo choàng xoè từ trên xuống: R là các hàng [y, bán kính ngang, bán kính dọc], gấu áo xẻ thành n mũi
export const vay = (R, n, o = {}) => { const { x = 0, z = 0, xe = .3 } = o, c = noi(R); return vong(n * 2, so(5, 3), (u, v) => { const i = Math.round(u * n * 2), a = u * 2 * PI, p = c.getPoint(v), le = i % 2, k = 1 + (le ? -xe * .55 : .12 * Math.sin(i * 2.3)) * v ** 3; return [x - Math.sin(a) * p.y * k, p.x + (le ? xe * .45 : 0) * v ** 3 * Math.abs(R[0][0] - R[R.length - 1][0]), z - Math.cos(a) * p.z * k]; }); };
// Cánh lông: một tấm mỏng, mép sau xẻ theo từng lông; rãnh giữa các lông và viền vẽ trong màu
export const canhLong = (s, [x, y, z], dai, n, o = {}) => { const { k = 1, cao = 0, goc = 1.05 } = o, c = noi([[x * s, y, z], [(x + dai * .42) * s, y + dai * .16, z + dai * .16], [(x + dai) * s, y + dai * .04, z - dai * .1]]), P = [], uv = [], I = [], ns = n * 4, H = [.76, .93, 1, .92];
  for (let i = 0; i <= ns; i++) { const q = i / ns, p = c.getPoint(q), g = .12 + q * goc, l = dai * (.5 + .34 * Math.sin(q * 2.2)) * k * H[i % 4]; for (let j = 0; j < 3; j++) { const r = j / 2; P.push(p.x + Math.sin(g) * s * l * r, p.y + cao + dai * (.03 * Math.sin(r * PI) - .05 * r), p.z - Math.cos(g) * l * r); uv.push(q * n, r); } if (i) for (let j = 0; j < 2; j++) { const a = (i - 1) * 3 + j, b = i * 3 + j; s > 0 ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } }
  return { p: P, uv, I, xuong: [0, .25, .5, .75, 1].map(q => c.getPoint(q).toArray()) }; };
export class Gom {
  constructor() { this.D = { position: [], uv: [], color: [], mau2: [], ve: [], ex: [], normal: [], nv: [] }; this.V = []; this.K = []; }
  // o: mau2, m (số hoặc hàm (u, v, x, y, z) -> 0..1), loai, sang, hien, ex (số hoặc hàm), vien: false thì không vẽ viền, dich: ma trận. G.dat: ma trận cho mọi khối thêm sau đó, dùng để phóng cả cái đầu
  them(L, mau, o = {}) { const D = this.D, b = D.ex.length, n = L.p.length / 3, a = new THREE.Color(mau), c = new THREE.Color(o.mau2 || mau), g = new THREE.BufferGeometry(), q = V(); let P = L.p; if (o.dich ||= this.dat) { P = []; for (let i = 0; i < n; i++) { q.fromArray(L.p, i * 3).applyMatrix4(o.dich); P.push(q.x, q.y, q.z); } }
    const lap = [], I = []; { const o_ = new Map(); for (let i = 0; i < n; i++) { const k = P.slice(i * 3, i * 3 + 3).map(x => Math.round(x * 2e3)).join(); if (!o_.has(k)) o_.set(k, i); lap[i] = o_.get(k); } } for (let i = 0; i < L.I.length; i += 3) { const [x, y, z] = [L.I[i], L.I[i + 1], L.I[i + 2]]; if (lap[x] !== lap[y] && lap[y] !== lap[z] && lap[x] !== lap[z]) I.push(x, y, z); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I.map(i => lap[i])); g.computeVertexNormals(); const N = g.attributes.normal, gt = (f, i) => typeof f === 'function' ? f(L.uv[i * 2], L.uv[i * 2 + 1], L.p[i * 3], L.p[i * 3 + 1], L.p[i * 3 + 2]) : f || 0;
    for (let i = 0; i < n; i++) { D.position.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); const k = lap[i]; D.normal.push(N.getX(k), N.getY(k), N.getZ(k)); D.uv.push(L.uv[i * 2], L.uv[i * 2 + 1]); D.color.push(a.r, a.g, a.b); D.mau2.push(c.r, c.g, c.b); D.ve.push(kep(gt(o.m, i)), o.loai || 0, o.sang || 0, o.hien || 0); D.ex.push(gt(o.ex, i)); }
    (o.vien === false ? this.K : this.V).push(...I.map(i => i + b)); return this; }
  // Bỏ đỉnh thừa, xếp phần có viền lên trước. Trả về { than, vien } dùng chung mảng đỉnh
  xong() { const D = this.D, S = { position: 3, uv: 2, color: 3, mau2: 3, ve: 4, ex: 1, normal: 3 }, moi = new Map(), I = [...this.V, ...this.K].map(i => { if (!moi.has(i)) moi.set(i, moi.size); return moi.get(i); }), g = new THREE.BufferGeometry(), h = new THREE.BufferGeometry(); for (const k in S) { const s = S[k], A = new Float32Array(moi.size * s); for (const [i, j] of moi) for (let q = 0; q < s; q++) A[j * s + q] = D[k][i * s + q]; const at = k === 'color' || k === 'mau2' ? new THREE.BufferAttribute(Uint8Array.from(A, x => Math.round(kep(x) ** (1 / 2.2) * 255)), s, true) : new THREE.BufferAttribute(A, s); g.setAttribute(k, at); h.setAttribute(k, at); } g.setIndex(I); h.setIndex(I.slice(0, this.V.length)); return { than: g, vien: h }; }
}

// st (mỗi con): thời gian, chớp trắng (âm: hoá khói đen), băng, hạng + độ sắp ra đòn (phần lẻ)
const DINH = `attribute float ex; attribute vec3 mau2; attribute vec4 ve, st; varying vec4 vS;
  vec3 cu(vec3 p, vec3 n){ float tt = st.x, ae = abs(ex), hg = floor(st.w), gn = fract(st.w);
    if ((ve.w > .5 && ve.w < 2.5 && hg < ve.w - .1) || (ve.w > 2.5 && gn < .02)) return vec3(0., -1e5, 0.);
    if (ae <= 1.05) { float w = sin(tt * 11.); p.z += w * ex * .27; p.y += max(0., w * ex) * .15; } else if (ae < 8.) p.y += sin(tt * 17.) * (ae - 2.) * .34; else if (ae < 16.5) p.x += sin(tt * 7. - (ae - 12.) * 1.8) * (ae - 12.) * .42; else p.y -= (ae - 17.) * (.03 + .035 * sin(tt * 5.) + .2 * gn);
    if (ae < 8.) p.x += sin(tt * 11.) * .035 * smoothstep(.1, .5, p.y); if (ve.w > 2.5) p += n * gn * .07; return p; }\n`;
const NET = `float buoc(float a, float x){ float w = max(fwidth(x), 1e-4); return smoothstep(a - w, a + w, x); }\n`;
export const vatLieuThan = () => new THREE.ShaderMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: true, uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
  vertexShader: `#include <common>\n#include <fog_pars_vertex>\n${DINH} varying vec3 vA, vB, vN, vV, vT; varying vec4 vK; varying vec2 vQ;
  void main(){ vA = color * color; vA = pow(color, vec3(2.2)); vB = pow(mau2, vec3(2.2)); vK = ve; vQ = uv; vS = st; vT = vec3(1.); vec3 p = cu(position, normal); vec4 q = vec4(p, 1.); vec3 n = normal;
  #ifdef USE_INSTANCING
    q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vT = instanceColor;
  #endif
    vec4 mvPosition = modelViewMatrix * q; vN = normalMatrix * n; vV = -mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader: `#include <common>\n#include <fog_pars_fragment>\n${NET} varying vec4 vS, vK; varying vec3 vA, vB, vN, vV, vT; varying vec2 vQ;
  void main(){ vec3 n = normalize(vN), v = normalize(vV), k = normalize(vec3(-.38, .74, .55)); float L = vK.y + .5, m = vK.x, tu = step(.5, vK.z); if (!gl_FrontFacing) n = -n; vec3 c = vA;
    if ((L > 2. && L < 3.) || (L > 5. && L < 6.)) { float w = L > 5. ? vQ.y * 21. : vQ.x * 5., z = abs(fract(w) - .5) * 2.; m += (z - .5) * .26 * clamp(1.5 - fwidth(w) * 3., 0., 1.) * step(.02, m) * step(m, .98); }
    c = mix(c, vB, buoc(.5, m)); float muc_ = 0.;
    if (L > 1. && L < 2.) { vec2 w = vec2(vQ.x * 6., vQ.y * 17.); float d = 9., h = 0.; for (int j = 0; j < 2; j++) { vec2 g = fract(w + (j == 0 ? 0. : .5)) - vec2(.5, .3); float e = length(g * vec2(1., .9)); if (e < d) { d = e; h = g.y; } } float mo = clamp(1.6 - length(fwidth(w)) * 2.2, 0., 1.); c *= 1. + mo * .75 * (1. - buoc(.0, h)); c = mix(c, c * .38, buoc(.46, d) * mo); }
    if (L > 6. && L < 7.) { n = normalize(cross(dFdx(vV), dFdy(vV))); if (dot(n, v) < 0.) n = -n; c *= mix(.72, 1.3, buoc(.62, dot(n, k) * .5 + .5) * .5 + buoc(.84, dot(n, k) * .5 + .5) * .5); }
    if (L > 7. && L < 8.) c = mix(vA, vB, buoc(.5, abs(fract(vQ.y * 3.) - .5) * 2.));
    if (L > 8.) { float x = abs(fract(vQ.x) - .5) * 2.; muc_ = max(buoc(.9, vQ.y), buoc(.86, x) * step(.12, vQ.y) * clamp(1.6 - fwidth(vQ.x) * 5., 0., 1.)); }
    if (L > 3. && L < 4.) { float s = vQ.x, g = min(abs(s - .42), min(abs(s - .61), abs(s - .8))); muc_ = max(buoc(.955, vQ.y), (1. - buoc(.012, g)) * step(.05, vQ.y)); }
    if (L > 4. && L < 5.) { float g = abs(fract(vQ.y * 7.) - .5) * 2.; c *= mix(1., .55, buoc(.72, g) * step(vQ.y, .8)); }
    c *= vT; float lit = smoothstep(.49, .52, dot(n, k) * .5 + .5), sang = dot(c, vec3(.2126, .7152, .0722)); vec3 sh = mix(vec3(.40, .42, .66), vec3(.60, .56, .78), smoothstep(.03, .4, sang)), o = c * mix(sh, vec3(1.), max(lit, tu));
    o += (c * .55 + .018) * smoothstep(.93, .945, dot(n, normalize(v + k))) * lit * (1. - tu) * step(L, 2.);
    float ria = 1. - abs(dot(n, v)); o += (vec3(.15, .14, .28) * (1. - smoothstep(.04, .2, sang)) + c * .35) * smoothstep(.6, .68, ria) * smoothstep(.45, .6, dot(n, vec3(.35, .85, -.1)) * .5 + .5) * (1. - tu) * (1. - step(3., L) * step(L, 4.)) * step(L, 8.);
    o = mix(o, vec3(.012, .008, .022), muc_); o *= 1. + tu * .14 * sin(vS.x * 3.);
    o = mix(o, vec3(.42, .78, 1.) * (.35 + dot(o, vec3(.5))), vS.z * .75); o = mix(o, vS.y < 0. ? vec3(.05, .03, .08) : vec3(1.2), abs(vS.y)); gl_FragColor = vec4(min(o, vec3(1.)), 1.);
#include <colorspace_fragment>\n#include <fog_fragment>\n}` });
export const vatLieuVien = () => new THREE.ShaderMaterial({ vertexColors: true, side: THREE.BackSide, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uDay: { get value() { return net.day; } } },
  vertexShader: `#include <common>\n#include <fog_pars_vertex>\nuniform float uDay; ${DINH} varying vec3 vA; void main(){ vA = pow(color, vec3(2.2)); vS = st; vec4 q = vec4(cu(position, normal), 1.); vec3 n = normal;
  #ifdef USE_INSTANCING
    q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
  #endif
    vec4 mvPosition = modelViewMatrix * q; mvPosition.xyz += normalize(normalMatrix * n) * clamp(-mvPosition.z * uDay, .004, .045); mvPosition.z -= .01; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader: `#include <common>\n#include <fog_pars_fragment>\nvarying vec3 vA; varying vec4 vS; void main(){ gl_FragColor = vec4(mix(vA * .06 + vec3(.006, .004, .014), vec3(1.2), step(.9, vS.y)), 1.);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` });
