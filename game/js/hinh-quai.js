// Tạo hình quái: thân đẽo mặt, dáng rình vồ, gai trên lưng, mắt khe xếch. Quay mặt về +z.
// Giá trị phụ mỗi đỉnh (x), mobs.js đọc trong shader:
//   -1..1 chân, nhịp trái phải lệch nhau; 2..5 cánh, càng lớn vỗ càng rộng; 9 luôn phát sáng; 12..14 đuôi quét ngang
//   20 khe sáng và 30 gai dài: chỉ hiện từ hạng tinh anh; 40 sừng, giáp: chỉ hiện từ hạng trùm màn; 50 phần rực lên khi sắp ra đòn
import * as THREE from 'three';
import { Pack, M4 } from './scene.js';
export const PI = Math.PI, SANG = 9, TA_SANG = 20, TA = 30, TRUM = 40, GIAN = 50, HAI = [-1, 1], F3 = (p, n = 3) => new THREE.Float32BufferAttribute(p, n), V = (...a) => new THREE.Vector3(...a);
export const muc = { it: false }; // it: mức đồ hoạ thấp, bỏ chi tiết nhỏ
export const tam = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', F3(p)); g.computeVertexNormals(); return g; };
export const phang = g => { const h = g.index ? g.toNonIndexed() : g; h.computeVertexNormals(); return h; };
const noiVong = R => { const p = [], t = (a, b, c) => p.push(...a, ...b, ...c), n = R[0].length; for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const a = R[i][k], b = R[i][(k + 1) % n], c = R[i + 1][k], d = R[i + 1][(k + 1) % n]; t(a, b, c); t(b, d, c); } for (let k = 1; k < n - 1; k++) { const r = R[0], q = R[R.length - 1]; t(r[0], r[k + 1], r[k]); t(q[0], q[k], q[k + 1]); } return tam(p); };
// Thân nối các lát cắt có sống nhọn ở lưng: [z, y, nửa rộng, nửa cao], z tăng dần
export const than = S => noiVong(S.map(([z, y, w, h]) => [[0, y + h, z], [-w * .8, y + h * .45, z], [-w, y - h * .15, z], [-w * .45, y - h, z], [w * .45, y - h, z], [w, y - h * .15, z], [w * .8, y + h * .45, z]]));
// Ống gãy khúc qua các điểm [x, y, z, bán kính]: sừng, chân, đuôi, xương cánh
export const ong = (D, n = 5) => { const P = D.map(d => V(d[0], d[1], d[2])); return noiVong(P.map((c, i) => { const d = V().subVectors(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)]).normalize(), u = V(Math.abs(d.x) > .9 ? 0 : 1, Math.abs(d.x) > .9 ? 1 : 0, 0).cross(d).normalize(), v = V().crossVectors(d, u), r = Math.max(D[i][3], .004); return Array.from({ length: n }, (_, k) => { const a = k / n * PI * 2, C = Math.cos(a) * r, S = Math.sin(a) * r; return [c.x + u.x * C + v.x * S, c.y + u.y * C + v.y * S, c.z + u.z * C + v.z * S]; }); })); };
export const gai = (r, h, s = 4) => phang(new THREE.ConeGeometry(r, h, s).translate(0, h / 2, 0));
// Tảng đá đẽo: quả cầu bị chặt bởi mười mặt phẳng, mỗi k một dáng
export const da = (r, k, d = 1) => { const g = new THREE.IcosahedronGeometry(r, d), P = g.attributes.position, v = V(), M = Array.from({ length: 10 }, (_, i) => { const y = 1 - (i + .5) / 5, a = i * 2.4 + k * 1.31, q = Math.sqrt(1 - y * y); return [V(Math.cos(a) * q, y, Math.sin(a) * q), .56 + .3 * Math.abs(Math.sin(k * 7.3 + i * 4.1))]; }); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); let b = 1.12; for (const [n, h] of M) { const c = n.dot(v); if (c > .05) b = Math.min(b, h / c); } P.setXYZ(i, v.x * r * b * 1.24, v.y * r * b * 1.24, v.z * r * b * 1.24); } return phang(g); };
// Mắt khe hẹp xếch nằm ở mặt trên sọ, vì máy quay nhìn từ trên xuống
export const mat = (K, x, y, z, c, k = 1, ngua = .3) => { for (const s of HAI) for (const [q, m, dy, ex] of [[1.45, '#0b0710', 0, 0], [1, c, .022 * k, SANG]]) K.add(than([[-.13, 0, .012, .02], [-.02, 0, .05, .03], [.13, 0, .012, .02]]), m, M4(s * x, y + dy, z, ngua, -s * .62, -s * .35, q * k, q * k, q * k), { x: () => ex }); };

// Pháp tuyến đã gộp theo vị trí, để viền mực của thân đẽo mặt không bị hở ở cạnh
export const gopNv = g => { const P = g.attributes.position, N = g.attributes.normal, X = g.attributes.ex, gop = new Map(), khoa = i => `${Math.round(P.getX(i) * 500)},${Math.round(P.getY(i) * 500)},${Math.round(P.getZ(i) * 500)},${Math.round(X.getX(i) * 9)}`, nv = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const h = khoa(i), a = gop.get(h) || [0, 0, 0]; a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); gop.set(h, a); } for (let i = 0; i < P.count; i++) { const a = gop.get(khoa(i)), l = Math.hypot(...a) || 1; nv.set([a[0] / l, a[1] / l, a[2] / l], i * 3); } g.setAttribute('nv', new THREE.BufferAttribute(nv, 3)); return g; };

export const HINH_QUAI = {
  // Sói xương xẩu: vai là chỗ cao nhất, đầu nhỏ chúi tới, bờm gai đỏ sẫm
  lang() {
    const K = new Pack(), a = '#1d1c2e', t = '#5d6286', d = '#0e0c18', do_ = '#a02f45';
    K.add(than([[-.95, .62, .12, .12], [-.62, .7, .27, .25], [-.2, .72, .24, .24], [.22, .86, .42, .4], [.55, .84, .34, .32], [.72, .76, .2, .2]]), a, M4(0, 0, 0), { top: t });
    K.add(than([[.6, .8, .2, .2], [.82, .82, .27, .2], [1, .78, .2, .15], [1.38, .68, .1, .09]]), a, M4(0, .02, .04), { top: '#747a9f' });
    K.add(than([[.8, .56, .17, .07], [1.28, .42, .08, .05]]), '#14121f', M4(0, -.02, .02)); K.add(than([[.82, .62, .13, .05], [1.24, .52, .06, .04]]), '#7d1730', M4(0, -.02, .02));
    for (const s of HAI) {
      K.add(than([[0, 0, .05, .05], [.34, -.02, .03, .03]]), '#c9c3b2', M4(s * .27, 1.03, .74, .3, -s * .6, 0)); K.add(gai(.1, .46), a, M4(s * .2, .96, .66, -1, 0, -s * .45), { top: '#40415e' });
      K.add(gai(.045, .24), '#fff6df', M4(s * .085, .64, 1.32, PI - .1)); if (!muc.it) { K.add(gai(.032, .15), '#fff6df', M4(s * .12, .68, 1.14, PI)); K.add(gai(.034, .16), '#fff6df', M4(s * .07, .45, 1.26, .1)); }
      for (const [z, x, h] of [[.36, .4, .74], [-.62, .28, .66]]) { const ph = { x: () => s * (z > 0 ? 1 : -1) }; K.add(phang(new THREE.CylinderGeometry(.15, .07, h, 5).translate(0, -h / 2, 0)), a, M4(s * x, h + .02, z, z > 0 ? -.18 : .2, 0, s * .2), { top: '#3a3b58', ...ph }); K.add(than([[-.08, .06, .11, .07], [.14, .05, .12, .05]]), '#100e1a', M4(s * (x + .13), 0, z + (z > 0 ? .14 : -.1)), ph); if (!muc.it || z > 0) for (const c of [-1, 0, 1]) K.add(gai(.034, .2, 3), '#e9dfc6', M4(s * (x + .13) + c * .075, .06, z + (z > 0 ? .24 : .02), 1.75, 0, -c * .25), ph); }
      for (let i = 0; i < 3; i++) { K.add(gai(.12, .5 - i * .07), d, M4(s * (.24 + .02 * i), 1.02 - i * .07, .42 - i * .26, -.75, 0, -s * .75), { top: '#6a2743' }); if (!muc.it) K.add(than([[0, 0, .02, .02], [.3, 0, .035, .025], [.36, 0, .01, .01]]), '#aeb0c6', M4(s * .2, .98 - i * .02, -.02 - i * .2, 0, s * 1.15, -s * .6)); }
      for (let i = 0; i < 3; i++) K.add(gai(.13, .78 - i * .08), d, M4(s * (.3 - i * .03), 1.04 - i * .06, .3 - i * .28, -.8, 0, -s * .6), { top: '#ff7a2e', x: () => TA });
      K.add(ong([[s * .12, 1.2, .3, .035], [s * .22, 1.08, .05, .05], [s * .12, 1.02, -.2, .045], [s * .2, .95, -.45, .02]], 4), '#ff7a2e', M4(0, .02, 0), { x: () => TA_SANG });
      K.add(ong([[s * .16, .98, .78, .09], [s * .42, 1.2, .72, .08], [s * .56, 1.36, .98, .055], [s * .44, 1.4, 1.3, .01]]), '#3a2c2c', M4(0, 0, 0), { top: '#e9d2a0', x: () => TRUM }); }
    mat(K, .165, .955, .915, '#ff5a1f');
    for (let i = 0; i < 6; i++) { const k = 1 - Math.abs(i - 1) * .12; K.add(gai(.15 * k, .62 * k), d, M4(0, 1.12 - i * .055 - (i > 2 ? .08 : 0), .52 - i * .25, -.85, PI / 4), { top: do_ }); }
    K.add(than([[-.75, .2, .02, .02], [-.45, .1, .12, .1], [0, 0, .1, .1]]), a, M4(0, .66, -.9), { top: do_, x: v => 12 + Math.abs(v.z) }); return K;
  },
  // Dơi: nhìn từ trên là chữ V nhọn, cánh rách có móng ở khớp, tai như hai lưỡi dao
  buc() {
    const K = new Pack(), a = '#1e1428', t = '#6b4a78', canh = v => 2 + Math.abs(v.x) * 1.2;
    K.add(than([[-.5, -.02, .05, .05], [-.2, 0, .16, .15], [.12, .04, .23, .2], [.3, .05, .16, .15]]), a, M4(0, 0, 0), { top: t });
    K.add(than([[.22, .06, .15, .14], [.36, .06, .19, .14], [.5, .02, .12, .1], [.68, -.05, .045, .045]]), a, M4(0, .02, 0), { top: '#7d5a88' }); K.add(than([[.36, -.14, .1, .04], [.6, -.2, .04, .03]]), '#7d1730', M4(0, 0, 0));
    for (const s of HAI) {
      K.add(gai(.085, .52, 4), a, M4(s * .13, .14, .28, -.75, 0, -s * .42), { top: '#c23a58' }); K.add(gai(.026, .16, 3), '#fff6df', M4(s * .045, -.06, .62, PI)); if (!muc.it) K.add(gai(.02, .1, 3), '#fff6df', M4(s * .09, -.06, .5, PI));
      const X = [[1.42, .06, -.5], [1.05, .02, -.3], [1.02, -.06, -.78], [.78, .04, -.34], [.7, -.06, -.86], [.5, .04, -.34], [.38, -.04, -.74], [.24, .03, -.28], [.12, .02, -.36], [.12, .1, .14]].map(q => [q[0] * s, q[1], q[2]]), W = [.66 * s, .24, .3], p = []; for (let i = 0; i < X.length - 1; i++) s > 0 ? p.push(...W, ...X[i], ...X[i + 1]) : p.push(...W, ...X[i + 1], ...X[i]);
      K.add(tam(p), '#2a1228', M4(0, 0, 0), { top: '#7a2745', x: canh }); K.add(ong([[s * .1, .08, .1, .06], [...W, .055], [s * 1.08, .16, -.02, .035], [s * 1.46, .06, -.54, .006]], 4), '#17101f', M4(0, .02, 0), { top: '#54395f', x: canh });
      if (!muc.it) for (const [x, y, z] of [[1.02, -.05, -.76], [.7, -.05, -.84], [.38, -.03, -.72]]) K.add(ong([[...W, .03], [x * s, y, z, .006]], 3), '#17101f', M4(0, .015, 0), { x: canh });
      K.add(gai(.045, .26, 4), '#e9dfc6', M4(s * .66, .24, .32, .9, 0, -s * .2), { x: () => 2.8 }); K.add(ong([[s * .08, -.12, -.12, .03], [s * .12, -.3, -.16, .02], [s * .1, -.36, -.02, .004]], 3), '#d8cba8', M4(0, 0, 0));
      K.add(ong([[s * .05, .24, .24, .02], [s * .15, .2, .08, .035], [s * .06, .16, -.12, .03], [s * .1, .08, -.34, .01]], 4), '#ff7a2e', M4(0, .03, 0), { x: () => TA_SANG }); K.add(gai(.07, .5, 4), a, M4(s * .13, .16, .02, -1, 0, -s * .3), { top: '#ff7a2e', x: () => TA });
      K.add(ong([[s * .12, .14, .36, .06], [s * .32, .3, .34, .05], [s * .34, .4, .62, .006]], 5), '#3a2c2c', M4(0, 0, 0), { top: '#e9d2a0', x: () => TRUM }); }
    mat(K, .105, .145, .43, '#ffb01f', .62, .35); for (let i = 0; i < 4; i++) K.add(gai(.06, .24 - i * .03, 3), '#120b1a', M4(0, .2 - i * .03, .14 - i * .15, -.9), { top: '#c23a58' });
    K.add(ong([[0, 0, -.45, .045], [0, .02, -.72, .025], [0, .06, -.95, .004]], 4), a, M4(0, 0, 0), { top: '#c23a58', x: v => 12 + Math.max(0, -v.z - .4) }); return K;
  },
  // Thạch quái: các tảng đá rời ôm một lõi lửa nên khe giữa chúng cháy cam; một tay to một tay nhỏ
  thach() {
    const K = new Pack(), a = '#1c1f2b', t = '#565e74', t2 = '#69718a', L = '#ff6a1f', D = (r, k, x, y, z, sx = 1, sy = sx, sz = sx, o = {}, rz = 0) => K.add(da(r, k, muc.it ? 0 : 1), o.a || a, M4(x, y, z, 0, 0, rz, sx, sy, sz), { top: o.top || t, ...o });
    K.add(phang(new THREE.IcosahedronGeometry(.56, 1)), L, M4(0, 1.02, 0, 0, 0, 0, 1.12, 1, .86), { x: () => SANG });
    D(.44, 1, -.42, 1.32, .12, 1.05, 1.1, 1); D(.42, 2, .4, 1.22, .14, 1, 1.05, 1); D(.36, 3, -.05, .74, .24, 1.3, .8, .9); D(.4, 4, 0, 1.3, -.34, 1.5, 1.1, .9); D(.3, 5, -.45, .8, -.05, 1, 1.1, 1.1); D(.3, 6, .46, .78, -.05, 1, 1, 1.1);
    D(.31, 7, .02, 1.48, .44, 1.2, .85, 1, { top: t2 }); K.add(than([[0, 0, .26, .06], [.16, -.06, .2, .04]]), '#1a1d29', M4(.02, 1.62, .54), { top: '#525b72' }); K.add(than([[0, 0, .2, .06], [.1, 0, .16, .04]]), L, M4(.02, 1.3, .68), { x: () => SANG }); for (const s of HAI) K.add(gai(.05, .2, 4), '#a5aec2', M4(.02 + s * .1, 1.22, .76));
    const to = { x: () => 1 }, nho = { x: () => -1 }; D(.42, 8, -.92, 1.42, .04, 1.1, .95, 1.05, { top: t2 }); D(.34, 9, -1.12, .92, .18, 1, 1.2, 1, to); K.add(phang(new THREE.IcosahedronGeometry(.2, 0)), L, M4(-1.1, .68, .24), { x: () => SANG }); D(.44, 10, -1.16, .42, .34, 1.1, .92, 1.15, { ...to, top: '#4a5268' });
    for (let i = 0; i < 3; i++) K.add(da(.13, 11 + i, 0), '#1a1d29', M4(-1.4 + i * .24, .3, .78), { top: '#525b72', ...to });
    D(.26, 14, .8, 1.3, .06, 1, 1, 1, { top: t2 }); D(.2, 15, .96, .92, .16, .9, 1.3, .9, nho); D(.23, 16, .98, .56, .28, 1, 1, 1.1, { ...nho, top: '#4a5268' });
    D(.3, 17, -.38, .28, .02, 1, 1, 1.15, nho); D(.28, 18, .38, .26, .02, 1, 1, 1.15, to);
    for (const [x, y, z, h, rx, rz] of [[-.55, 1.6, -.2, .72, -.55, .5], [-.12, 1.66, -.38, .86, -.7, .12], [.3, 1.56, -.3, .66, -.65, -.35], [-.9, 1.7, -.08, .5, -.35, .55]]) K.add(gai(.19, h, 4), '#1a1d29', M4(x, y, z, rx, .5, rz), { top: '#a5aec2' });
    for (const [x, y, z, h, rx, rz] of [[-.72, 1.66, -.3, 1.05, -.6, .55], [.08, 1.66, -.45, 1.15, -.75, -.1], [.6, 1.45, -.3, .85, -.6, -.6]]) K.add(gai(.17, h, 4), '#1a1d29', M4(x, y, z, rx, .5, rz), { top: L, x: () => TA });
    for (const s of HAI) { K.add(ong([[s * .1, 1.78, .1, .05], [s * .32, 1.78, -.06, .07], [s * .2, 1.7, -.32, .06], [s * .42, 1.52, -.5, .02]], 4), '#ffa03a', M4(0, 0, 0), { x: () => TA_SANG }); K.add(ong([[s * .18, 1.62, .44, .1], [s * .46, 1.86, .4, .09], [s * .5, 2.14, .62, .01]], 5), '#2a2530', M4(0, 0, 0), { top: '#d9c49a', x: () => TRUM }); }
    mat(K, .15, 1.6, .7, '#ffd23a', 1, .7); return K;
  },
  // Trùm màn 5: giáp phiến đá đen, mũ trụ gãy một sừng, kéo lê cột đá, khe ngực rực trước khi ném
  tuong() {
    const K = new Pack(), a = '#171923', t = '#59627a', v = '#b08a4a', L = '#ff5a1a', T = { x: () => .6 }, P = { x: () => -.6 }, D = (r, k, x, y, z, sx, sy, sz, o = {}) => K.add(da(r, k, muc.it ? 0 : 1), o.a || a, M4(x, y, z, 0, 0, 0, sx, sy, sz), { top: t, ...o });
    K.add(phang(new THREE.IcosahedronGeometry(.74, 1)), L, M4(0, 1.75, 0, 0, 0, 0, 1.15, 1.1, .8), { x: () => SANG });
    // giáp ngực và lưng là các phiến chồng nhau, hở khe lửa ở giữa
    for (const s of HAI) { K.add(than([[-.1, 0, .44, .5], [.12, .02, .36, .42], [.24, 0, .16, .2]]), a, M4(s * .48, 2, .46, -.12, s * .3, s * .08), { top: '#6a748e' }); K.add(than([[-.1, 0, .34, .22], [.14, 0, .26, .15]]), '#1f2230', M4(s * .34, 1.36, .52, .1, s * .3, -s * .12), { top: t }); K.add(than([[-.25, 0, .3, .36], [.1, 0, .46, .5]]), a, M4(s * .46, 2.02, -.42, .2, -s * .2, 0), { top: t });
      K.add(than([[-.3, 0, .28, .4], [0, 0, .34, .46], [.3, 0, .26, .36]]), '#1f2230', M4(s * .36, .98, .06, 0, 0, -s * .12), { top: '#4c556d', x: () => -s * .3 });
      K.add(ong([[s * .4, 1.02, .02, .3], [s * .5, .66, .1, .36], [s * .46, .2, .04, .44]], 6), a, M4(0, 0, 0), { top: '#4c556d', ...(s > 0 ? T : P) }); K.add(gai(.17, .5, 4), v, M4(s * .5, .74, .36, .7), { top: '#f0cd84', ...(s > 0 ? T : P) }); K.add(than([[-.36, .16, .3, .18], [.2, .18, .34, .2], [.52, .1, .24, .1]]), '#10121a', M4(s * .46, 0, .08), { top: '#4c556d', ...(s > 0 ? T : P) });
      // vai giáp to như hai mái đá, gai chĩa lên
      K.add(than([[-.5, 0, .34, .2], [0, .1, .54, .34], [.46, 0, .36, .2]]), a, M4(s * 1.12, 2.42, 0, 0, s * .1, -s * .28, 1.1), { top: '#76809a' }); K.add(ong([[s * .66, 2.6, .4, .05], [s * 1.2, 2.72, .5, .06], [s * 1.62, 2.3, .4, .05]], 4), v, M4(0, 0, 0), { top: '#f0cd84' });
      for (let i = 0; i < 3; i++) K.add(gai(.17, .8 - i * .12, 4), '#10121a', M4(s * (1.02 + i * .22), 2.66 - i * .1, .1 - i * .22, -.35, .4, -s * (.35 + i * .25)), { top: i ? '#8a94ac' : '#e2553a' }); }
    K.add(than([[-.05, 0, .1, .5], [.12, 0, .06, .4]]), '#ffb040', M4(0, 1.78, .56), { x: () => GIAN });
    // đầu chìm giữa hai vai, mũ trụ một sừng nguyên một sừng gãy
    K.add(than([[-.36, 0, .24, .24], [0, .06, .36, .34], [.3, .02, .28, .24], [.46, -.08, .12, .14]]), '#10121a', M4(0, 2.72, .42), { top: '#6a748e' }); K.add(than([[-.4, 0, .05, .1], [.1, .06, .06, .14], [.46, -.04, .03, .06]]), v, M4(0, 3, .42), { top: '#f0cd84' }); K.add(than([[0, 0, .24, .1], [.2, -.06, .14, .06]]), '#1f2230', M4(0, 2.42, .72), { top: t });
    K.add(ong([[-.28, 2.88, .4, .15], [-.68, 3.1, .3, .14], [-.94, 3.5, .5, .1], [-.86, 3.86, .86, .01]], 6), '#3a2c2c', M4(0, 0, 0), { top: '#f2dcae' }); K.add(ong([[.28, 2.88, .4, .15], [.62, 3.06, .32, .13], [.76, 3.24, .36, .1]], 6), '#3a2c2c', M4(0, 0, 0), { top: '#c9ac78' });
    mat(K, .17, 2.83, .72, '#ffcf3a', 1.5, .4);
    // tay trái nắm đấm, tay phải kéo cột đá gãy lê phía sau
    K.add(ong([[-1.25, 2.2, .02, .26], [-1.56, 1.72, .06, .3]], 6), '#10121a', M4(0, 0, 0), { top: t, ...T }); K.add(ong([[-1.54, 1.8, .04, .34], [-1.66, 1.36, .24, .5], [-1.62, 1.02, .42, .42]], 6), a, M4(0, 0, 0), { top: '#6a748e', ...T }); D(.36, 25, -1.62, .86, .54, 1.1, .9, 1.1, T); K.add(gai(.18, .9, 4), '#10121a', M4(-1.86, 1.66, .02, -.9, 0, .5), { top: '#e2553a', ...T }); for (let i = 0; i < 3; i++) K.add(gai(.13, .42, 4), v, M4(-1.86 + i * .24, .86, .84, 1.6), { top: '#f0cd84', ...T });
    K.add(ong([[1.25, 2.2, .02, .26], [1.56, 1.72, .02, .3]], 6), '#10121a', M4(0, 0, 0), { top: t, ...P }); K.add(ong([[1.52, 1.8, 0, .32], [1.64, 1.4, .08, .46], [1.62, 1.12, .16, .38]], 6), a, M4(0, 0, 0), { top: '#6a748e', ...P }); K.add(gai(.18, .9, 4), '#10121a', M4(1.86, 1.66, -.1, -.9, 0, -.5), { top: '#e2553a', ...P }); K.add(ong([[1.5, 1.1, .9, .24], [1.68, 1.02, .2, .27], [1.95, .72, -1, .3], [2.2, .42, -2.1, .34], [2.3, .3, -2.5, .2]], 6), '#2c3040', M4(0, 0, 0), { top: '#9aa4ba', ...P }); for (const [z, x, y] of [[-.4, 1.82, .87], [-1.5, 2.06, .58]]) K.add(ong([[x - .02, y + .02, z + .1, .37], [x + .03, y - .03, z - .12, .37]], 6), v, M4(0, 0, 0), { top: '#f0cd84', ...P });
    for (const [x, h, z] of [[-.42, 1.05, -.5], [0, 1.35, -.6], [.42, 1.05, -.5]]) K.add(gai(.22, h, 4), '#10121a', M4(x, 2.36, z, -.62, .78, -x * .5), { top: '#a5aec2' }); return K;
  },
  // Trùm màn 10: thú vảy đen thấp dài, sừng cong tới trước, ba hàng gai cao dần về vai, đuôi ba mũi
  vuong() {
    const K = new Pack(), a = '#15131f', t = '#4a4a6b', d = '#0b0912', do_ = '#c4324a', S = '#f0d8a4';
    K.add(ong([[0, 1.25, 0, .8], [0, 1.3, .9, .74]], 7), '#ff3a22', M4(0, .1, 0), { x: () => GIAN });
    K.add(than([[-2.1, 1.1, .5, .45], [-1.4, 1.25, .85, .7], [-.5, 1.3, .92, .72], [.35, 1.62, 1.3, 1], [1, 1.6, 1.05, .85], [1.4, 1.5, .7, .6]]), a, M4(0, 0, 0), { top: t });
    // đầu dài kiểu cá sấu, hàm há
    K.add(than([[1.1, 1.62, .66, .5], [1.55, 1.66, .8, .5], [2, 1.52, .6, .38], [2.7, 1.3, .42, .26], [3.15, 1.24, .26, .18]]), a, M4(0, 0, 0), { top: '#5c5c82' }); K.add(than([[1.4, 1, .56, .2], [2.2, .78, .42, .16], [2.95, .66, .2, .1]]), d, M4(0, 0, 0), { top: '#26243a' }); K.add(than([[1.5, 1.14, .46, .1], [2.2, .95, .34, .08], [2.85, .8, .16, .05]]), '#8d1830', M4(0, 0, 0), { top: '#c4324a' });
    K.add(than([[0, 0, .1, .1], [1.3, -.34, .06, .08]]), d, M4(0, 2.02, 1.8), { top: '#8a2a48' });
    for (const s of HAI) {
      K.add(ong([[s * .5, 1.98, 1.35, .24], [s * 1.05, 2.4, 1.1, .23], [s * 1.5, 2.72, 1.5, .18], [s * 1.5, 2.8, 2.15, .11], [s * 1.2, 2.66, 2.65, .01]], 6), '#4a3030', M4(0, 0, 0), { top: S }); K.add(ong([[s * .66, 1.76, 1.4, .15], [s * 1.12, 1.78, 1.45, .12], [s * 1.36, 1.6, 1.85, .01]], 5), '#4a3030', M4(0, 0, 0), { top: S });
      K.add(than([[0, 0, .14, .12], [.7, -.08, .07, .07]]), '#2b2940', M4(s * .62, 2.02, 1.48, .22, -s * .5, 0), { top: '#8a8ab0' });
      for (const [x, z, h] of [[.34, 2.55, .4], [.24, 3.02, .46], [.46, 2.1, .3]]) K.add(gai(.085, h, 4), '#fff6df', M4(s * x, 1.18, z, PI)); for (const [x, z, h] of [[.3, 2.35, .32], [.16, 2.8, .36]]) K.add(gai(.07, h, 4), '#fff6df', M4(s * x, .8, z, .1));
      // chân chống rộng, vuốt dài
      for (const [z, x, h, w] of [[.7, 1.2, 1.5, .4], [-1.35, .85, 1.2, .34]]) { const ph = { x: () => s * (z > 0 ? .6 : -.6) }; K.add(ong([[s * x * .8, h, z, w], [s * (x + .42), h * .62, z - .1, w * .8], [s * (x + .34), .2, z + .24, w * .55]], 6), a, M4(0, 0, 0), { top: '#3a3852', ...ph }); K.add(than([[-.26, .14, .3, .16], [.3, .1, .38, .12]]), d, M4(s * (x + .36), 0, z + .3), { top: '#2b2940', ...ph }); for (const c of [-1, 0, 1]) K.add(gai(.085, .46, 4), '#e9dfc6', M4(s * (x + .36) + c * .23, .14, z + .56, 1.72, 0, -c * .22), ph); K.add(gai(.13, .55, 4), d, M4(s * (x + .5), h * .66, z - .2, -1.2, 0, -s * .8), { top: do_, ...ph }); }
      for (let i = 0; i < 7; i++) { const z = 1.05 - i * .46, k = 1 - Math.abs(i - 1.2) * .1; K.add(gai(.2 * k, .82 * k, 4), d, M4(s * (.62 - i * .03), 2.18 - Math.max(0, i - 1) * .1, z, -.8, .4, -s * .55), { top: do_ }); if (!muc.it) K.add(gai(.22 * k, .6 * k, 4), d, M4(s * (1.02 - i * .05), 1.82 - Math.max(0, i - 1) * .08, z - .12, -.9, .4, -s * 1), { top: '#5b3a6a' }); }
      for (let i = 0; i < 3; i++) K.add(ong([[s * .3, 2.36 - i * .14, .8 - i * .7, .05], [s * .72, 2.2 - i * .13, .62 - i * .7, .075], [s * 1.12, 1.72 - i * .06, .5 - i * .66, .02]], 4), '#ff5a2a', M4(0, .06, 0), { x: () => GIAN }); }
    for (let i = 0; i < 8; i++) { const k = 1 - Math.abs(i - 1) * .09; K.add(gai(.27 * k, 1.25 * k, 4), d, M4(0, 2.44 - Math.max(0, i - 1) * .13, 1 - i * .44, -.78, PI / 4), { top: '#ff4a3a' }); }
    const duoi = v => 12 + Math.max(0, -v.z - 1.9) * .7; K.add(ong([[0, 1.15, -1.9, .48], [0, 1.02, -2.7, .36], [0, .95, -3.4, .24], [0, 1.05, -4, .15]], 6), a, M4(0, 0, 0), { top: t, x: duoi }); for (let i = 0; i < 4; i++) K.add(gai(.15 - i * .02, .55 - i * .07, 4), d, M4(0, 1.48 - i * .14, -2.15 - i * .48, -.9, PI / 4), { top: '#ff4a3a', x: () => 12 + (.3 + i * .48) * .7 });
    for (const q of [-.75, 0, .75]) K.add(gai(.14, .85, 4), '#3a2020', M4(0, 1.05, -3.95, -1.5, 0, q), { top: S, x: () => 13.45 });
    mat(K, .42, 1.985, 1.86, '#ff4a1f', 2.3, .42); return K;
  }
};
