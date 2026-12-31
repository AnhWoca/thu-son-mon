// Nhân vật chibi tu tiên kiểu figure. createHero(LOOKS.van) trả về { group, update, attack, sit, rise, setFace }.
import * as THREE from 'three';
import { ruffle, U, lerp, clamp, smooth, keys, sheet, loft, lock, cloth, merge, at, toon, strands, put } from './kit.js';
import { drawFace, robeTex, skirtTex, innerTex, sleeveTex, flapTex, FW, FY0, FH } from './draw.js';
import { FACE0, FACE_UI } from './look.js';
import { petalGeo, flower, stamen, curl } from './sword.js';
import { canvasTex } from './kit.js';
import { taoDongTac } from './dong-tac.js';
import { PHU, anhSang } from './phu-kien.js';
const PI = Math.PI;

// ---- Hình đầu: nội suy từ bảng lát cắt của từng nhân vật (đổi mm sang đơn vị cảnh, cằm ở .02, đỉnh ở .98)
let R2, DZ, AT, FC = FACE0; // bình phương nửa bề rộng theo độ cao, độ sâu, vị trí ngũ quan
const shape = (f, face) => { FC = face; const k = .96 / f.h, P = f.rows.map(([z, x]) => [.02 + z * k, (x * k) ** 2]), n = P.length, d = P.slice(1).map((p, i) => (p[1] - P[i][1]) / (p[0] - P[i][0])), m = P.map((_, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  R2 = y => { y = clamp(y, .02, .98); let i = 0; while (i < n - 2 && y > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (y - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return Math.max(0, (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]); };
  DZ = f.depth * k; const q = .25 + (F('lay') < 0 ? .35 : .75) * F('lay'), up = z => .02 + z * k; AT = { ex: lerp(f.pic.eye[0], f.eye[0] * k, q), ey: lerp(f.pic.eye[1], up(f.eye[1]), q), ny: lerp(f.pic.nose, up(f.nose), q), my: lerp(f.pic.mouth, up(f.mouth), q), ear: lerp(f.pic.ear, up(f.ear), q), w: 0 }; AT.ey += .045 * F('eyeY'); AT.ny += .03 * F('noseY'); AT.my += .025 * F('mouthY'); AT.ear += .05 * F('earY'); AT.w = Math.sqrt(R2(AT.ear)); };
const uy = y => clamp((.5 - y) / .48, 0, 1), top = y => Math.sqrt(Math.max(0, 1 - ((y - .5) / .48) ** 2));
const fw = (y, z = 1) => 1 + .13 * F('fore') * smooth(.3, .5, y) * (1 - smooth(.8, .98, y)) * smooth(-.3, .1, z); // trán rộng, đẩy cả da lẫn chân tóc
const bell = (d, w) => Math.exp(-((d / w) ** 2));
// Đường viền nhìn thẳng: mỗi thanh là một chỗ phồng hoặc thắt trên đường cong bề rộng
const hx = y => Math.sqrt(R2(y)) * Math.max(.25, 1 + .34 * F('jaw') * bell(y - .05, .1) + .1 * F('bone') * bell(y - .36, .13) + .17 * F('jawW') * bell(y - .18, .08) + .2 * F('square') * bell(y - .1, .05) - .3 * F('point') * bell(y - .035, .04)
  + .07 * F('temple') * bell(y - .5, .08) + .06 * F('boneY') * (bell(y - .42, .08) - bell(y - .27, .08)) - .085 * F('hollow') * bell(y - .23, .07) + .09 * F('jawY') * (bell(y - .24, .055) - bell(y - .11, .055)));
// Đường nghiêng: độ sâu phía trước và độ phẳng của lát cắt ngang
const hf = y => DZ * (y > .5 ? top(y) * (1 - .1 * F('foreS') * smooth(.5, .85, y)) : Math.pow(Math.max(0, 1 - uy(y) ** (5 * 2 ** (.6 * F('lowZ')))), .45)); // nửa dưới giữ độ sâu để cằm không thụt
const hb = y => DZ * 1.12 * (y > .5 ? top(y) : Math.pow(Math.max(0, 1 - uy(y) ** 2), .7));
const arc = r => { const n = clamp(2 + .6 * F('flat'), 1.5, 3.2); return Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(r)), n)), 1 / n); };
const surf = (a, y, k = 1) => { const s = Math.sin(a), c = Math.cos(a); return [s * hx(y) * k, .5 + (y - .5) * k, (c > 0 ? arc(s) * hf(y) : c * hb(y)) * k]; };
const F = k => { const v = (FC[k] - 50) / 50, a = Math.abs(v); return a > 1 ? Math.sign(v) * (1 + (k === 'lay' ? .15 : .6) * (a - 1)) : v; }; // ngoài 0..100 thì tăng chậm lại để hình không vỡ
const relief = (x, y) => (.032 + .02 * F('nose')) * bell(x, .032 * (1 + .35 * F('noseW'))) * bell(y - AT.ny - .008, .032) // mũi
  + (.04 * F('bridge') * bell(y - AT.ny - .055, .035) + .03 * F('root') * bell(y - AT.ny - .1, .035)) * bell(x, .032 * (1 + .25 * F('noseW'))) + .022 * F('noseUp') * bell(x, .028) * (bell(y - AT.ny - .03, .02) - bell(y - AT.ny + .015, .02))
  + (.018 + .05 * F('mouth')) * bell(x, .12) * bell(y - AT.my - .012, .06) + .012 * F('lipT') * bell(x, .05) * bell(y - AT.my, .022) // miệng
  - .024 * F('philt') * bell(x, .022) * bell(y - (AT.my + AT.ny) / 2, .02) - .036 * F('dent') * bell(x, .09) * bell(y - AT.my + .048, .022) - .035 * F('cleft') * bell(x, .025) * bell(y - .05, .03)
  + (.03 + .07 * F('chin')) * bell(x, .13) * bell(y - .055, .05) // cằm
  + (.024 + .035 * F('cheek')) * bell(Math.abs(x) - .21, .12) * bell(y - AT.ny + .02 - .05 * F('cheekY'), .11) + .03 * F('jowl') * bell(Math.abs(x) - .2, .08) * bell(y - .1, .06) // má, hàm bầu
  + .035 * F('foreB') * bell(x, .26) * bell(y - .56, .13) + .034 * F('ridge') * bell(Math.abs(x) - .14, .09) * bell(y - AT.ey - .13, .035) - .045 * F('socket') * bell(Math.abs(x) - AT.ex, .09) * bell(y - AT.ey, .07); // trán, gờ mày, hốc mắt
const drop = (x, y) => -.022 * F('point') * bell(x, .07) * smooth(.12, .03, y) -(.012 + .05 * F('long')) * bell(x, .16) * smooth(.2, .03, y); // cằm dài xuống
const faceZ = (x, y) => hf(y) * arc(x / hx(y)) + relief(x, y);


// ---- Bàn tay năm ngón: lòng bàn tay quay về +z, ngón chỉ xuống -y
function hand(m, sign, bend) {
  const G = [at(new THREE.SphereGeometry(.058, 18, 14), 0, -.045, 0, 0, 0, 0, [.98, 1.15, .62])], a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), Yv = new THREE.Vector3(0, 1, 0);
  const seg = (p, d, l, r) => { b.copy(d).normalize(); q.setFromUnitVectors(Yv, b); const g = new THREE.CapsuleGeometry(r, l, 4, 10); g.applyMatrix4(new THREE.Matrix4().compose(a.copy(p).addScaledVector(b, l / 2), q, new THREE.Vector3(1, 1, 1))); G.push(g); return p.clone().addScaledVector(b, l); };
  bend.forEach(([c1, c2], i) => { const x = (i - 1.5) * .0265 * -sign, l = [.052, .058, .053, .043][i], sp = (i - 1.5) * -.13 * sign; const e = seg(new THREE.Vector3(x, -.088, 0), a.clone().set(sp, -Math.cos(c1), Math.sin(c1)), l, .0145); seg(e, new THREE.Vector3(sp * .6, -Math.cos(c1 + c2), Math.sin(c1 + c2)), l * .72, .0128); });
  const t = seg(new THREE.Vector3(.036 * sign, -.035, .012), new THREE.Vector3(.75 * sign, -.75, .5), .045, .0165); seg(t, new THREE.Vector3(.15 * sign, -.9, .5), .034, .014);
  const g = new THREE.Group(); put(g, merge(G), m); return g;
}

const PAINT = ['lay', 'style', 'hue', 'blush', 'cheekY', 'noseY', 'mouthW', 'lipT', 'cupid', 'smile', 'mouthY', ...FACE_UI.filter(t => ['mat', 'mi', 'may'].includes(t[0])).flatMap(t => t[2])]; // các thanh phải vẽ lại mặt
export function createHero(D) {
  const FACE = { ...FACE0, ...Object.values(D.sets)[0] }; shape(D.face, FACE); const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), stand = new THREE.Group(), seat = new THREE.Group(); root.add(body); body.add(head, stand, seat); seat.visible = false; head.position.y = 1.565; const sizeHead = () => { const s = .97 * (1 + .1 * F('headS')); head.scale.set(s * (1 + .07 * F('faceW')), s * (1 + .07 * F('headH')), s); }; sizeHead();
  const P0 = D.phu, tam = c => P0 ? '#8c8a98' : c; // bộ đồ riêng thì hoa, lụa và khe tối theo màu của bộ
  const anh = D.sang ? { glow: [D.sangMau[0], [0, .5, .7, .9, 1.1][D.sang]] } : {}; const s1 = strands(1), HO = '#2a232c', hair = { rough: .44, env: 1.15, rim: .1, normalMap: s1, ns: .3, occ: HO }, girl = D.girl;
  const M = {
    face: toon(D.skin, { face: true, rim: .06, rough: .5 }), ear: toon(D.tai || '#f3b09c', { face: true, rim: .06 }), hair: toon(D.hair, { ...hair, normalMap: null }), lock: toon(D.hair, hair), tail: toon(D.hair, { ...hair, tip: D.hairTip }),
    main: toon(D.main, { ...anh, rough: .7, occ: tam(girl ? '#8f78bd' : '#4a4854'), lining: D.lining }), inner: toon(D.inner, { rough: .7, occ: '#b09a90', lining: D.innerLow }), innerSkirt: toon('#fff', { map: innerTex(D), rough: .72, occ: '#a8968c', lining: D.innerLow }),
    robe: toon('#fff', { ...anh, rough: .68, map: robeTex(D), bump: 2.2, lining: D.lining, occ: tam(girl ? '#9a84c6' : '#55565f') }), under: toon('#fff', { ...anh, rough: .7, map: robeTex(D, 9, .62), bump: 2.2, lining: D.lining, occ: tam(girl ? '#9a84c6' : '#4d5a60') }), sleeve: toon('#fff', { ...anh, rough: .68, map: sleeveTex(D), bump: 2.2, lining: D.lining, occ: tam(girl ? '#a792cf' : '#5a5862') }),
    cape: toon(D.main, { ...anh, rough: .62, lining: D.lining, occ: tam(girl ? '#9a84c6' : '#4a4854') }), cape2: toon(D.hem, { ...anh, rough: .6, lining: D.lining, occ: tam(girl ? '#8f78bd' : '#345a5e') }), gauze: toon(girl ? P0 ? D.sash : '#dfe4ff' : D.hem, { rough: .35, rim: .5, lining: girl ? P0 ? D.lining : '#cfd6ff' : D.hem }),
    flap: toon('#fff', { map: flapTex(D), rough: .7, lining: D.innerLow, occ: '#b09a90' }), trouser: toon(girl ? D.inner : D.mid, { rough: .7, occ: girl ? '#b8a89c' : '#4a4d55' }), trim: toon(D.trim, { rough: .55, occ: '#9a9088' }), belt: toon(D.belt, { rough: .55, occ: '#555' }), sash: toon(D.sash, { rough: .5, occ: '#446', lining: D.sash }), tassel: toon(D.tassel, { rough: .45, occ: '#3a6a6a' }),
    metal: toon(D.metal, { rough: .3, metal: .55, emissive: D.metalE, ei: .4, occ: '#6d6258' }), gem: toon(D.gem, { rough: .1, env: 1.5, emissive: D.gemE, ei: .7 }), jade: toon(girl ? '#a9dcc6' : '#5cc79c', { rough: .22, env: 1.3, emissive: D.gemE, ei: .35, occ: '#1f7a5a', lining: '#7fd0ae' }), boot: toon(D.boot, { rough: .5 }), sole: toon(D.sole, { rough: .7 }), petal: toon(P0 ? D.hem : '#e2d6f6', { rough: .42, tip: P0 ? D.inner : '#f7f0ff', occ: P0 ? D.sash : '#a78fd6', lining: P0 ? D.lining : '#ddd0f4' }), stamen: toon('#eeb75a', { rough: .35, emissive: '#7a4a00', ei: .4 })
  };
  for (const k of ['hair', 'lock', 'tail']) M[k].side = THREE.DoubleSide;

  // ---- Đầu, tai, mặt
  const skull = () => sheet(100, 84, (u, v) => { const y = .5 + .48 * Math.cos(v * PI), w = lerp(-PI, PI, u), p = surf(w - .5 * Math.sin(w), y); if (p[2] > 0) { const q = smooth(0, .12, p[2]); p[2] += relief(p[0], y) * q; p[1] += drop(p[0], y) * q; } p[0] *= fw(y, p[2]); return p; }, true);
  const skin = put(head, skull(), M.face, { receive: false });
  const ears = [], seatEars = () => ears.forEach((e, i) => { const s = i ? 1 : -1, o = F('earO'), P = Math.max(0, F('earP')); e.position.set(s * (AT.w - .008 + .008 * o), AT.ear, -.03); e.rotation.set(-.6 * P, s * (-.55 - .28 * o), s * (-.14 - .1 * o - .5 * P)); e.scale.setScalar(Math.max(.4, 1 + .28 * F('earS'))); e.children.slice(0, 2).forEach(m => { const p = m.geometry.attributes.position, b = m.userData.b ||= p.array.slice(); for (let q = 0; q < b.length; q += 3) { const h = Math.max(0, b[q + 1]) / .085; p.array[q] = b[q] * (1 - .25 * P * h) ; p.array[q + 1] = b[q + 1] * (1 + 1.5 * P * h * h); p.array[q + 2] = b[q + 2] * Math.max(.1, 1 - .42 * P * h) - .05 * P * h * h; } p.needsUpdate = true; }); });
  for (const s of [-1, 1]) { const e = new THREE.Group(); ears.push(e); e.position.set(s * (AT.w - .008), AT.ear, -.03); e.rotation.set(0, s * -.55, s * -.14); head.add(e);
    put(e, at(new THREE.SphereGeometry(.084, 24, 18), 0, 0, 0, 0, 0, 0, [.42, 1.05, .8]), M.face, { receive: false }); put(e, at(new THREE.SphereGeometry(.053, 20, 14), s * .027, .004, .014, 0, 0, 0, [.34, 1, .76]), M.ear, { receive: false });
    if (girl) { put(e, merge([at(new THREE.SphereGeometry(.014, 10, 8), s * .03, -.105, .03), at(new THREE.CylinderGeometry(.004, .004, .05, 6), s * .03, -.135, .03)]), M.metal); put(e, at(new THREE.SphereGeometry(.026, 14, 12), s * .03, -.195, .03, 0, 0, 0, [.8, 1.6, .8]), M.jade); } }
  seatEars();
  const Fk = k => k === 'style' || k === 'hue' ? FACE[k] : (FACE[k] - 50) / 50, faces = {}, paint = () => { for (const m of ['calm', 'blink', 'fierce']) { faces[m]?.dispose(); faces[m] = canvasTex(1024, 768, (g, W, H) => drawFace(g, W, H, m, D, Fk, AT)); } }; paint();
  const faceMat = new THREE.MeshBasicMaterial({ map: faces.calm, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const mask = () => sheet(80, 62, (u, v) => { const x = (u - .5) * FW, y = FY0 - v * FH; const w = fw(y), X = clamp(x, -hx(y) * w * .985, hx(y) * w * .985); return [X, y + drop(X, y), faceZ(X / w, y) + .005]; });
  const face = new THREE.Mesh(mask(), faceMat); face.renderOrder = 2; head.add(face);

  // ---- Tóc: lớp nền ôm sọ, rồi từng lọn to chải ngược về chỗ buộc
  const TIE = new THREE.Vector3(0, 1.02, -.34), hl = keys([[0, .64], [.2, .63], [.5, .56], [.8, .47], [1.05, .42], [1.25, .36], [1.4, .4], [1.6, .4], [1.8, .28], [2.1, .16], [2.6, .12], [PI, .12]]);
  const capM = put(head, sheet(120, 36, (u, v) => { const a = lerp(-PI, PI, u), T = Math.acos(clamp((hl(Math.abs(a)) - .5) / .48, -1, 1)), y = .5 + .48 * Math.cos(v * T), k = 1 + .085 * Math.sqrt(Math.max(0, 1 - Math.pow(v, 9))); return [...surf(a, y, k), 0, .55]; }, true), M.hair, { receive: false });
  const on = (a, y, k) => surf(a, clamp(y, .03, .978), k), L = [], oh = { root: .35, peak: .45, occ: .7, ridge: .2, ridges: 7, ns: 24, nc: 18, tp: 1.6, center: [0, .45, -.05] };
  const tie = (s, a, w) => [TIE.x + Math.sin(a) * w, TIE.y - .05 + Math.cos(a) * w * .35, TIE.z + Math.cos(a) * w * .6];
  // lọn chải từ chân tóc lên đỉnh
  const N = 11; for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const a = lerp(.14, PI - .12, i / (N - 1)), y0 = lerp(hl(a), .7, a < 1.1 ? .5 : 0) + (a < 1.1 ? .1 : -.02), m = lerp(y0, .97, .55);
    L.push(lock([on(s * a, y0, 1.05), on(s * (a + .02), lerp(y0, m, .5), 1.135 + (i % 2) * .02), on(s * (a + .05), m, 1.15 + (i % 2) * .02), tie(s, s * a, .15), tie(s, s * a, .07)], .105 + (a > 1.4 ? .025 : 0), .055, { ...oh, tip: .5, root: .6 })); }
  // mái rẽ ngôi: vồng lên khỏi trán rồi đổ sang hai bên, đuôi nam hất lên sau tai, đuôi nữ ôm xuống theo má
  for (const s of [-1, 1]) { const j = s > 0 ? 0 : 1; const B = (p, w, t, o) => L.push(lock(p.map(q => q.length === 3 && q[3] !== 1 ? on(s * q[0], q[1], q[2]) : q), w, t, { ...oh, root: .25, peak: .42, ns: 34, nc: 20, ...o }));
    B([[.0, .63, 1.02], [.06, .75, 1.15], [.26, .75, 1.235], [.52, .59, 1.255], [.76, .42 + .03 * j, 1.225], [.9, .29 + .03 * j, 1.25]], .1, .066);
    B([[.04, .76, 1.05], [.18, .87, 1.2], [.52, .8, 1.29], [.88, .59, 1.31], [1.14, .42, 1.3], ...(girl ? [[1.36, .28, 1.31], [1.5, .13, 1.27]] : [[1.36, .37, 1.36], [1.54, .44, 1.48]])], .115, .072);
    B([[.12, .9, 1.04], [.45, .95, 1.17], [.9, .84, 1.24], [1.25, .64, 1.27], [1.52, .5, 1.28], ...(girl ? [[1.74, .33, 1.3], [1.88, .16, 1.28]] : [[1.78, .46, 1.37], [1.95, .54 + .03 * j, 1.5]])], .108, .066);
    B([[1.2, .8, 1.1], [1.45, .62, 1.21], [1.7, .44, 1.22], [1.95, .33, 1.25], ...(girl ? [[2.1, .17, 1.26], [2.2, .02, 1.25]] : [[2.12, .33, 1.35], [2.25, .42, 1.48]])], .095, .06);
    if (girl) { L.push(lock([on(s * 1.0, .5, 1.12), on(s * 1.13, .34, 1.17), on(s * 1.18, .16, 1.15), [s * .44, -.04, .12], [s * .5, -.18, .12], [s * .42, -.3, .16], [s * .38, -.25, .21]], .045, .03, { ...oh, sway: .3, ns: 50 })); }
    else { B([[.98, .5, 1.09], [1.1, .36, 1.14], [1.15, .24, 1.13], [1.14, .15, 1.13], [1.1, .09 + .03 * j, 1.17]], .058, .034, { sway: .15 }); B([[.16, .68, 1.12], [.3, .64, 1.22], [.46, .5, 1.2], [.55, .39 + .05 * j, 1.16]], .045, .032); } }
  const lockM = put(head, merge(L), M.lock, { receive: false });
  const base = [capM, lockM].map(m => m.geometry.attributes.position.array.slice()), spread = () => [capM, lockM].forEach((m, k) => { const p = m.geometry.attributes.position, b = base[k]; for (let i = 0; i < b.length; i += 3) { const y = b[i + 1], z = b[i + 2]; p.array[i] = b[i] * fw(y, z); p.array[i + 1] = y + .05 * F('high') * smooth(0, .25, z) * Math.exp(-(((y - .64) / .17) ** 2)); } p.needsUpdate = true; }); spread();

  // ---- Suối tóc bay theo gió về phía sau và sang phải nhân vật
  const kt = D.toc || (girl ? 'nua' : 'duoi'), T = [], S = [], bui = [], to = { root: .35, peak: .4, tp: 1.35, occ: .7, ridge: .2, ridges: 6, ns: 40, nc: 16 };
  if (kt === 'nua' || kt === 'xoa') {
    for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1, r = (i * 7 % 15) / 14, a = PI + u * 1.05, w = Math.sin(i * 2.3) * .07, X = Math.sin(a) * .5; // đuôi tóc xoã nửa đầu
      T.push(lock([on(a, .8 - .05 * (i % 3), 1.02), on(a, .58, 1.1), on(a, .36, 1.13 + .03 * (i % 2)), [X * .95 - .04, .02, -.5 - r * .06], [X * .85 - .16, -.3, -.6 - r * .1], [X * .75 - .36, -.52 + r * .16, -.78 - r * .12 + w], [X * .7 - .66, -.55 + r * .3, -.9 - r * .22 + w], [X * .7 - .92, -.68 + r * .42, -.98 - r * .3], [X * .7 - 1.08 - r * .12, -.6 + r * .5, -1.02 - r * .34]], .118 - Math.abs(u) * .03, .07, { ...to, sway: .8, s0: -.5, center: [X * .5, 1.1, .3] })); }
  } else if (kt === 'duoi') for (let i = 0; i < 20; i++) { const r = (i % 5) / 4, u = (Math.floor(i / 5) - 1.5) / 1.5 + (i % 2 ? .12 : -.12), w = Math.sin(i * 1.9) * .06, k = .62 + .38 * r, out = 1 - .38 * Math.abs(r - .5) + (i * 13 % 7) * .02; // đuôi ngựa: lớp ngoài vồng cao, lớp trong ngắn
    T.push(lock([[u * .03, 1.0, -.36], [u * .11, 1.0 + .27 * k, -.38 - .02 * k], [u * .19, 1.02 + .35 * k, -.4 - .22 * k], [u * .25 - .02, 1.0 + .1 * k, -.46 - .42 * k], [u * .25 - .07, .64, -.5 - .4 * k + w * .5], [u * .24 - .17, .26 - .1 * (1 - r), -.58 - .34 * k + w], [u * .24 - .42 * out, -.06 - .24 * (1 - r) + w, -.74 - .36 * k + w], [u * .26 - .76 * out, -.16 - .34 * (1 - r) + w * 2, -.86 - .4 * k], [u * .28 - 1.04 * out, .04 - .3 * (1 - r) + w * 2.5, -.92 - .42 * k]], .105 + .03 * Math.sin(i * 2.7), .078, { ...to, sway: .8, s0: -.55, center: [0, .6, -.62] })); }
  if (kt !== 'duoi') { const k = { nua: 1, xoa: .6, bui: 1.2 }[kt], dat = g => bui.push(g.translate(0, -1, .28).scale(k, k, k).translate(0, 1, -.28)); // búi tóc: nhỏ khi xoã, to khi búi gọn
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; dat(lock([[.07 * Math.sin(a), 1.02, -.24 + .07 * Math.cos(a)], [.2 * Math.sin(a + .3), 1.12, -.24 + .19 * Math.cos(a + .3)], [.2 * Math.sin(a + .8), 1.25, -.24 + .19 * Math.cos(a + .8)], [.06 * Math.sin(a + 1.4), 1.345, -.24 + .06 * Math.cos(a + 1.4)]], .082, .05, { ...to, root: .6, tip: .5, ns: 20, center: [0, 1.15, -.24] })); }
    dat(at(new THREE.SphereGeometry(.18, 20, 14), 0, 1.16, -.24)); }
  T.push(...bui);
  const tailUp = put(head, merge(T), M.tail, { receive: false, cast: false });
  // khi ngồi thiền: tóc buông thẳng rồi trải ra bệ
  if (kt !== 'bui') for (let i = 0; i < 13; i++) { const n = i % 7 - 3, b = i > 6, X = n * .15 + (b ? .07 : 0), q = Math.abs(n), w = Math.sin(i * 2.1) * .05; const top = kt !== 'duoi' ? [on(PI + n * .33, .62, 1.06), on(PI + n * .33, .36, 1.14)] : [[X * .2, 1.0, -.36], [X * .5, 1.36 - (b ? .1 : 0), -.5], [X * .75, 1.24 - (b ? .08 : 0), -.84 + (b ? .08 : 0)], [X * .95, .7, -.9 + (b ? .1 : 0)]];
    S.push(lock([...top, [X, .1, -.74 + q * .03 + (b ? .1 : 0)], [X * 1.1, -.35, -.7 + (b ? .06 : 0)], [X * 1.2, -.68, -.76], [X * 1.35 + w, -.8 + (b ? .03 : 0), -.98 + q * .05], [X * 1.45 + w * 2, -.78, -1.18 + q * .07]], .11, .066, { ...to, sway: .25, s0: -.6, center: [0, .3, -.3] })); }
  S.push(...bui.map(g => g.clone())); const tailSit = put(head, merge(S), M.tail, { receive: false, cast: false }); tailSit.visible = false;

  // ---- Trang sức tóc
  const orn = new THREE.Group(), bead = (x, y, z, r, k = 1) => at(new THREE.SphereGeometry(r, 12, 10), x, y, z, 0, 0, 0, [1, k, 1]), sway = []; head.add(orn);
  const tassel = (len, r) => merge([...Array(9)].map((_, i) => { const a = i / 9 * PI * 2; return lock([[0, 0, 0], [Math.sin(a) * r, -len * .25, Math.cos(a) * r], [Math.sin(a) * r * 1.1 - len * .06, -len * .65, Math.cos(a) * r * 1.1], [Math.sin(a) * r * 1.5 - len * .2, -len, Math.cos(a) * r * 1.5]], r * .75, r * .6, { root: .6, tip: .5, ns: 14, nc: 6, occ: .6, center: [0, -len / 2, 0] }); }));
  const hang = (par, x, y, z, parts) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); for (const [geo, m] of parts) put(g, geo, m, { receive: false }); g.userData.p = x * 7 + y * 3; sway.push(g); return g; };
  if (girl) {
    const tiara = new THREE.Group(); tiara.position.set(0, 1.09, .02); tiara.rotation.x = -.45; orn.add(tiara);
    const F1 = (par, x, y, z, s, rx, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, x * 2); g.scale.setScalar(s); par.add(g); put(g, flower(6, .15, .055, .3, 2), M.petal, { receive: false }); put(g, stamen(.035), M.stamen, { receive: false }); };
    F1(tiara, 0, .03, .03, .5, 0, 0); put(tiara, merge([-1, 1].flatMap(s => [curl(s * .11, .01, .035, s, s > 0 ? PI : 0, 1.1, .009), curl(s * .185, -.02, .028, s, s > 0 ? PI : 0, 1.1, .008)])), M.metal); put(tiara, merge([bead(0, .035, .055, .02), bead(.11, .01, .012, .014), bead(-.11, .01, .012, .014), bead(.185, -.02, .01, .011), bead(-.185, -.02, .01, .011)]), M.gem);
    const side = new THREE.Group(); side.position.copy(new THREE.Vector3(...on(-1.02, .83, 1.27))); side.rotation.set(-.35, -.85, .1); orn.add(side); F1(side, .02, .03, .06, 1.2, 0, 0); F1(side, -.09, -.13, .04, .72, .15, -.3); F1(side, .13, .13, .02, .6, -.2, .3);
    const leaf = (a, l, x, y) => petalGeo(l, l * .26, .2).applyMatrix4(new THREE.Matrix4().makeRotationZ(a)).translate(x, y, .0); put(side, merge([leaf(.5, .26, -.02, .08), leaf(1.05, .25, -.06, .04), leaf(1.75, .22, -.08, -.03), leaf(-.2, .2, .04, .12)]), M.jade);
    { const c = [], R = .13; for (let i = 0; i <= 16; i++) { const a = lerp(-2.25, 2.25, i / 16); c.push([Math.sin(a) * R, -Math.cos(a) * R, 0]); } put(tiara, lock(c, .02, .012, { up: [0, 0, 1], root: .15, peak: .5, tip: .9, ns: 40, nc: 8 }).translate(0, .15, .0), M.metal, { receive: false }); put(tiara, bead(0, .165, 0, .022, 1.3), M.gem); }
    for (const [x, y, l] of [[-.27, -.12, .26], [-.18, -.16, .34]]) hang(side, x, y, .05, [[merge([...Array(6)].map((_, i) => bead(0, -i * l / 7, 0, .0095))), M.metal], [merge([bead(0, -l * .35, 0, .015), bead(0, -l * .95, 0, .024, 1.9)]), M.jade]]);
    const bk = []; for (let i = 0; i <= 14; i++) { const a = lerp(-1, 1, i / 14); bk.push(bead(a * .27, .98 - .05 * Math.cos(a * 1.5), -.56 + a * a * .13, i % 7 === 0 ? .022 : .012)); } put(orn, merge(bk), M.metal); for (const x of [-.17, 0, .17]) hang(orn, x, .93, -.58 + x * x * 2, [[merge([bead(0, -.03, 0, .009), bead(0, -.06, 0, .009)]), M.metal], [bead(0, -.13, 0, .022, 2), M.jade]]);
    for (const s of [-1, 1]) { const p = s < 0 ? [[-.1, .95, -.5], [-.2, .72, -.8], [-.46, .3, -1.0], [-.82, .12, -1.08], [-1.06, .3, -1.02], [-.98, .52, -.94], [-.82, .46, -.92]] : [[.1, .95, -.5], [.12, .7, -.82], [-.06, .25, -1.12], [-.5, -.1, -1.32], [-.9, -.08, -1.46]]; put(stand, lock(p.map(q => [q[0] * .97, q[1] * .97 + 1.565, q[2] * .97]), .055, .006, { flat: true, root: .6, tip: .2, ns: 60, sway: 1, s0: -.3, center: [0, 1.7, -.3] }), M.petal, { receive: false }); }
  } else {
    const cr = new THREE.Group(); cr.position.set(0, 1.075, -.13); cr.rotation.x = -.42; orn.add(cr); // phát quan ngọc: hai cuộn mây và lá ngọc giữa
    put(cr, merge([-1, 1].flatMap(s => [curl(s * .095, .055, .062, s, s > 0 ? PI : 0, 1.1, .03, [[s * .01, -.02, 0]]), curl(s * .185, .02, .046, s, s > 0 ? PI : 0, 1.1, .024, [[s * .06, -.03, 0]])]).concat([petalGeo(.2, .07, .1).translate(0, -.01, .02), at(new THREE.SphereGeometry(.12, 20, 12), 0, -.03, -.03, 0, 0, 0, [1.5, .35, .7])])), M.jade, { receive: false });
    put(cr, merge([at(new THREE.TorusGeometry(.036, .008, 8, 24), 0, .07, .047, -.1, 0, 0, [.85, 1.25, 1]), lock([[-.2, -.045, .03], [-.1, -.06, .065], [0, -.065, .078], [.1, -.06, .065], [.2, -.045, .03]], .014, .012, { up: [0, 0, 1], root: .7, tip: .3, ns: 24 }), curl(.03, .165, .016, 1, PI, .9, .006), curl(-.03, .165, .016, -1, 0, .9, .006)]), M.metal, { receive: false }); put(cr, at(new THREE.SphereGeometry(.033, 18, 14), 0, .07, .045, 0, 0, 0, [.85, 1.25, .6]), M.gem);
    const pin = new THREE.Group(); pin.position.set(0, 1.09, -.3); pin.rotation.z = -.04; orn.add(pin); put(pin, at(new THREE.CylinderGeometry(.015, .015, .62, 14), -.24, 0, 0, 0, 0, PI / 2), M.sash);
    put(pin, merge([at(new THREE.CylinderGeometry(.024, .024, .035, 14), -.4, 0, 0, 0, 0, PI / 2), at(new THREE.CylinderGeometry(.026, .02, .03, 14), -.56, 0, 0, 0, 0, PI / 2), curl(-.63, .025, .035, 1, -.4, 1.1, .014), curl(-.62, -.03, .026, -1, .4, 1.0, .011), at(new THREE.ConeGeometry(.018, .09, 10), -.71, .005, 0, 0, 0, PI / 2), at(new THREE.ConeGeometry(.014, .06, 10), .1, 0, 0, 0, 0, -PI / 2)]), M.metal);
    hang(pin, -.61, -.05, 0, [[merge([bead(0, -.02, 0, .01), bead(0, -.045, 0, .01), bead(0, -.125, 0, .012), bead(0, -.15, 0, .016, .6)]), M.metal], [merge([bead(0, -.088, 0, .03)]), M.jade], [tassel(.17, .02).translate(0, -.155, 0), M.tassel]]);
  }

  // ---- Cổ, thân, cổ áo chéo
  put(body, loft([[1.7, .08, .075], [1.54, .08, .075], [1.42, .13, .1]], { nv: 6 }), M.face);
  const tr = [[1.5, .115, .1, .11], [1.45, .205, .145, .15], [1.34, .262, .182, .18], [1.18, .238, .176, .17], [1.02, .205, .162, .16]]; put(body, loft(tr), M.main);
  const tw = keys(tr.map(r => [r[0], r[1]]).reverse()), tf = keys(tr.map(r => [r[0], r[2]]).reverse()), P = (a, y, k = .018) => [Math.sin(a) * (tw(y) + k), y, Math.cos(a) * (tf(y) + k)], cl = { flat: true, tip: 0, root: 1, peak: .1, center: [0, 1.25, -.05], ns: 30, occ: .5 };
  const collar = (s, k, dx, w) => lock([[0, 1.535, -.115 - k], [s * (.1 + k), 1.535, -.04], [s * (.115 + k), 1.5, .06], P(s * .62, 1.4, k + .012), P(s * .16 + dx, 1.24, k), P(-s * .3 + dx, 1.06, k)], w, .012, cl);
  const inner = (s, k, y, w) => lock([[0, 1.545, -.105 - k], [s * (.095 + k), 1.545, -.03], [s * (.1 + k), 1.51, .065], P(s * .34, lerp(1.44, y, .3), k + .006), P(0, y, k), P(-s * .34, y - .1, k)], w, .011, cl);
  put(body, merge([inner(-1, .004, 1.36, .036), inner(1, .012, 1.35, .036)]), M.inner); put(body, merge([collar(-1, .014, 0, .042), collar(1, .024, 0, .044)]), M.main); put(body, merge([collar(1, .03, -.13, .006), collar(-1, .02, .13, .006)]), M.trim);
  const lapel = (s, w, k) => lock([[0, 1.53, -.135 - k], [s * (.13 + k), 1.515, -.07], [s * (.185 + k), 1.46, .06], [s * .2, 1.36, .185 + k], [s * .17, 1.24, .205 + k], [s * .13, 1.12, .205 + k]], w, .016, { ...cl, tip: .15, ns: 36, nc: 14 });
  put(body, merge([lapel(1, .052, .006), lapel(-1, .052, .006)]), M.main); put(body, merge([lapel(1, .057, .001), lapel(-1, .057, .001)]), M.trim);
  // ---- Vân kiên: vai áo hai lớp xẻ cánh, nam viền mây, nữ cánh lan
  { const nL = girl ? 8 : 6, lobe = (a, p) => Math.pow(Math.abs(Math.cos(a * nL / 2)), p), cape = (y1, r1, d, m, t) => { const f = (a, v) => -d * v * v * lobe(a, girl ? .7 : .45), rows = [[1.5, .125, .112, .12], [1.455, .205, .155, .165], [1.39, .285, .2, .215], [y1, r1, r1 * .74, r1 * .8]];
      put(body, ruffle(rows, { seg: 160, nv: 20, a0: .3, a1: PI * 2 - .3, n: nL, ph: 0, amp: .03, bend: 0, irr: 0, lift: 0, lip: .05, thick: .012, edge: f }), m);
      const e = [], A = new THREE.CatmullRomCurve3(rows.map(q => new THREE.Vector3(q[1], q[0], q[2])), false, 'centripetal').getPoint(1), B = r1 * .8; for (let i = 0; i <= 110; i++) { const a = lerp(.3, PI * 2 - .3, i / 110), k = 1 + .03 * Math.cos(nL * a) + .05 * (.55 + .45 * Math.cos(nL * a)); e.push([Math.sin(a) * A.x * k, A.y + f(a, 1), Math.cos(a) * (Math.cos(a) > 0 ? A.z : B) * k]); } put(body, lock(e, .011, .009, { root: 1, tip: 0, ns: 200, nc: 6, center: [0, 1.2, 0] }), t); };
    const vai = D.vai ?? 2; if (vai > 1) cape(1.335, .345, .075, M.cape2, M.metal); if (vai) cape(1.37, .3, .06, M.cape, M.trim);
    if (vai) for (const x of [-1, 1]) put(body, at(new THREE.SphereGeometry(.02, 14, 10), x * .085, 1.392, .215, 0, 0, 0, [1, 1, .6]), M.gem); }
  // ---- Đai lưng, khoá ngọc, dây tua
  put(body, cloth([[1.18, .23, .184, .182], [1.1, .238, .198, .19], [1.02, .246, .202, .196]], { nv: 20, amp: 0, thick: .012, hem: 0 }), girl ? M.sash : M.belt);
  put(body, merge([loft([[1.186, .23, .184, .182], [1.177, .242, .196, .194], [1.166, .236, .188, .188]], { nv: 6 }), loft([[1.035, .246, .2, .196], [1.025, .258, .214, .208], [1.013, .246, .2, .196]], { nv: 6 })]), M.trim); put(body, loft([[1.128, .24, .2, .195], [1.1, .256, .214, .208], [1.072, .243, .202, .197]], { nv: 8 }), girl ? M.belt : M.sash);
  const bk = new THREE.Group(); bk.position.set(0, 1.1, .225); body.add(bk); put(bk, merge([at(new THREE.TorusGeometry(.058, .012, 12, 32), 0, 0, 0, 0, 0, 0, [.92, 1.08, 1]), at(new THREE.CylinderGeometry(.058, .058, .02, 24), 0, 0, -.008, PI / 2), ...[-1, 1].flatMap(s => [curl(s * .092, .02, .022, -s, s > 0 ? -2.4 : PI + 2.4, 1, .009), curl(s * .092, -.022, .02, s, s > 0 ? 2.4 : PI - 2.4, 1, .008)]), curl(.02, -.085, .016, 1, 2, .9, .007), curl(-.02, -.085, .016, -1, PI - 2, .9, .007)]), M.metal);
  if (girl) { put(bk, flower(6, .075, .027, .3, 2).translate(0, 0, .014), M.petal); put(bk, bead(0, 0, .036, .024), M.gem); } else put(bk, at(new THREE.SphereGeometry(.05, 24, 18), 0, 0, .008, 0, 0, 0, [.92, 1.08, .62]), M.gem);

  // ---- Váy đứng: lớp lót sáng xếp ly, lớp xanh bèo nhún, vạt áo ngoài tung gió
  put(stand, ruffle([[1.1, .2, .17], [.8, .29, .26], [.45, .38, .35], [.19, .46, .43]], { seg: 170, nv: 26, n: 15, amp: .1, bend: .4, lift: .012, lip: .04, wind: .12, thick: .014, sway: .3 }), M.innerSkirt);
  put(stand, ruffle([[1.1, .21, .176], [.82, .31, .27, .28], [.5, .42, .37, .41], [.17, .52, .45, .52]], { seg: 280, nv: 42, a0: .36, a1: PI * 2 - .46, n: 8, ph: 1.1, amp: .24, bend: .7, lift: .035, lip: .12, wind: .42, thick: .024, sway: .42, pow: .75 }), M.under);
  put(stand, ruffle([[1.1, .224, .186], [.94, .285, .245, .25], [.7, .37, .32, .36], [.48, .46, .4, .47], [.33, .54, .46, .55]], { seg: 280, nv: 46, a0: .2, a1: PI * 2 - .34, n: 6, ph: 2.2, amp: .25, bend: .75, lift: .05, lip: .16, wind: .72, thick: .03, sway: .5, pow: .7, edge: (a, v) => .12 * v * v * Math.max(0, Math.cos(a)) }), M.robe);
  put(stand, sheet(18, 34, (u, v) => { const x = (u - .5) * lerp(.12, .24, v), y = lerp(1.09, .36, v), e = Math.abs(u - .5) * 2; return [x - .02 - .1 * v * v, y + .03 * Math.sin(u * 3) * v, lerp(.215, .43, Math.pow(v, .85)) + .014 * Math.sin(u * PI * 3 + v * 5) * v, .3 * v, .4 * e ** 6]; }), M.flap);
  const chans = [0, 1].map(() => { const g = new THREE.Group(); stand.add(g); return g; }), sx = girl ? .19 : .25; for (const s of [-1, 1]) { const chan = chans[s < 0 ? 0 : 1], f = (g, m) => put(chan, g.applyMatrix4(new THREE.Matrix4().makeRotationY(s * .3)).translate(s * sx, -.05, .02), m); put(chan, at(new THREE.CylinderGeometry(.1, .085, .3, 18), s * sx, .16, 0), girl ? M.inner : M.boot);
    f(loft([[.17, .06, .07], [.14, .092, .1, .09], [.08, .104, .2, .105, .02], [.04, .11, .232, .112, .02], [.022, .108, .225, .11, .02]], { seg: 30, nv: 18 }), M.boot); f(loft([[.024, .1, .21, .1, .02], [.02, .113, .238, .115, .02], [.006, .112, .235, .114, .02], [0, .09, .2, .09, .02], [-.002, .01, .01]], { seg: 30, nv: 12 }), M.sole); f(at(new THREE.TorusGeometry(.094, .01, 8, 24), 0, .145, 0, PI / 2 - .1), M.metal); if (girl) f(flower(5, .04, .016, .3, 1).translate(0, .1, .2), M.petal); }
  // tua đai: hai chuỗi ngọc lệch về phía gió, thêm dải lụa cho nữ
  const chain = (x0, x1, y1, z1, n = 9) => { const R = []; for (let i = 0; i <= n; i++) { const t = i / n; R.push(bead(lerp(x0, x1, t), lerp(1.06, y1, t) - .05 * Math.sin(t * PI), lerp(.21, z1, Math.pow(t, .8)), i % 3 === 0 ? .016 : .0095)); } return merge(R); };
  put(stand, merge([chain(-.06, -.2, .8, .39), chain(.06, .19, .84, .37), chain(-.1, -.27, .98, .27, 6)]), M.metal); put(stand, merge([bead(-.13, .92, .315, .022), bead(-.2, .775, .4, .024), bead(.125, .94, .31, .02), bead(.19, .815, .385, .022)]), M.gem);
  put(stand, merge([tassel(.24, .024).applyMatrix4(new THREE.Matrix4().makeRotationZ(-.55)).translate(-.2, .76, .41), tassel(.2, .02).applyMatrix4(new THREE.Matrix4().makeRotationZ(-.12)).translate(.19, .8, .4)]), M.tassel);
  if (girl) { const rb = (p, w) => lock(p, w, .007, { flat: true, root: .7, tip: .15, ns: 60, sway: 1, s0: -.2, center: [0, .9, 0], occ: .4 }); put(stand, merge([rb([[-.2, 1.1, -.1], [-.42, 1.0, -.3], [-.72, .98, -.42], [-.98, .86, -.5], [-1.24, .94, -.6], [-1.42, .84, -.64]], .062), rb([[.18, 1.08, .12], [.32, .9, .28], [.42, .7, .3], [.56, .56, .22], [.62, .4, .2]], .045), rb([[-.12, 1.07, .2], [-.24, .88, .36], [-.36, .74, .42], [-.5, .66, .4], [-.62, .5, .44]], .042)]), M.sash); }

  { const rb = (p, w) => lock(p, w, .005, { flat: true, root: .5, tip: .25, ns: 90, nc: 8, sway: 1, s0: -.15, center: [0, 1.0, 0], occ: .35 });
    if (girl) { M.gauze.transparent = true; M.gauze.opacity = .62; M.gauze.depthWrite = false; const m = put(stand, merge([rb([[1.5, .78, -.5], [1.22, .62, -.3], [1.0, .82, -.12], [.74, 1.08, -.3], [.4, 1.3, -.42], [0, 1.36, -.46], [-.4, 1.3, -.42], [-.8, 1.06, -.34], [-1.12, .8, -.16], [-1.36, .72, -.36], [-1.62, .9, -.56], [-1.9, .8, -.6]], .085)]), M.gauze, { cast: false }); m.renderOrder = 3; }
    else put(stand, merge([rb([[-.1, 1.1, -.2], [-.3, .98, -.42], [-.62, .9, -.5], [-.9, .74, -.52], [-1.16, .82, -.6], [-1.4, .7, -.62]], .05), rb([[.02, 1.1, -.21], [-.08, .86, -.44], [-.34, .62, -.62], [-.62, .56, -.74], [-.86, .4, -.8]], .045)]), M.sash); }
  // ---- Dáng ngồi xếp bằng trên bệ
  const leg = s => lock([[s * .1, .9, -.06], [s * .27, .88, .1], [s * .47, .845, .24], [s * .5, .825, .37], [s * .3, .81, .45], [s * .05, .8, .46], [-s * .16, .79, .43]], .125, .1, { root: .95, peak: .4, tip: .45, tp: 1.4, ns: 44, nc: 22, up: [0, 1, 0], occ: .35 });
  put(seat, merge([leg(1), leg(-1), at(new THREE.SphereGeometry(.26, 28, 18), 0, .86, 0, 0, 0, 0, [1.1, .62, .9])]), M.trouser);
  for (const s of [-1, 1]) put(seat, at(new THREE.SphereGeometry(.075, 20, 14), -s * .22, .775, .47 - .02 * s, 0, s * .5, 0, [1.5, .7, .85]), M.boot);
  put(seat, cloth([[1.1, .222, .182], [1.0, .3, .23, .25], [.9, .45, .32, .4], [.8, .59, .42, .54], [.735, .7, .5, .68], [.715, .82, .6, .8]], { seg: 220, nv: 48, a0: .86, a1: PI * 2 - .86, folds: [[1.25, .2, .8, 0], [1.75, .22, 1, .08], [2.3, .24, 1, .05], [2.9, .24, 1, 0], [3.5, .24, 1, -.03], [4.05, .24, 1, -.05], [4.55, .22, 1, -.08], [5.05, .2, .8, 0]], amp: .13, hem: -.012, thick: .02, pow: 1.6, sway: .08 }), M.robe);
  const lap = keys([[0, .225], [.3, .33], [.55, .47], [.75, .585], [1, .62]]), lapY = keys([[0, 1.09], [.25, .975], [.5, .925], [.72, .87], [.86, .79], [1, .715]]);
  put(seat, sheet(24, 40, (u, v) => { const x = (u - .5) * lerp(.17, .36, Math.pow(v, .8)), e = Math.abs(u - .5) * 2; return [x, lapY(v) - .02 * e * e * v + .008 * Math.sin(u * PI * 3), lap(v) - .05 * e * e + .008 * Math.sin(u * PI * 3 + 1) * v, .05 * v, .5 * Math.pow(e, 6)]; }), M.flap);
  put(seat, merge([-1, 1].map(s => lock([[s * .1, 1.09, .2], [s * .16, 1.0, .3], [s * .21, .955, .42], [s * .235, .9, .55], [s * .25, .79, .6], [s * .26, .725, .66]], .032, .009, { flat: true, tip: .05, root: .6, center: [0, .7, 0], ns: 32, occ: .5 }))), M.sash);
  const gs = new THREE.Group(); gs.position.set(-.76, .615, .36); gs.rotation.set(0, .5, 0); root.add(gs); // hồ lô đặt cạnh gối
  put(gs, loft([[.06, .018, .018], [.035, .02, .02], [.02, .05, .05], [-.03, .064, .064], [-.075, .036, .036], [-.12, .085, .085], [-.18, .1, .1], [-.24, .07, .07], [-.262, .005, .005]], { nv: 36, seg: 28 }), M.jade); put(gs, merge([at(new THREE.TorusGeometry(.04, .011, 8, 20), 0, -.077, 0, PI / 2), at(new THREE.CylinderGeometry(.02, .016, .04, 10), 0, .07, 0)]), M.metal);


  // ---- Tay và tay áo
  const HP = [new THREE.Vector3(-.085, 1.335, .4), new THREE.Vector3(.14, 1.2, .4)], arms = [-1, 1].map((s, i) => {
    const b0 = new THREE.Bone(), b1 = new THREE.Bone(); b0.position.set(s * .245, 1.385, 0); b1.position.y = -.29; b0.add(b1); body.add(b0);
    put(b1, at(new THREE.CylinderGeometry(.06, .05, .15, 18), 0, -.255, 0), M.inner); const h = hand(M.face, -s, i ? [[.25, .5], [.2, .45], [.25, .5], [.35, .55]] : [[.05, .12], [.0, .1], [.3, .7], [.45, .8]]); h.position.y = -.315; h.scale.setScalar(1.18); b1.add(h);
    return { b0, b1, h, s, cur: HP[i].clone(), pole: new THREE.Vector3(s, -.55, -.1), stand: [], sit: [] };
  });
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(), fo = new THREE.Vector3(), mt = new THREE.Matrix4();
  function ik(a) {
    const A = .29, Bn = .33; d.copy(a.cur).sub(a.b0.position); const D = clamp(d.length(), .12, A + Bn - .004); d.normalize();
    X.crossVectors(d, a.pole).normalize(); up.copy(d).applyAxisAngle(X, Math.acos(clamp((A * A + D * D - Bn * Bn) / (2 * A * D), -1, 1)));
    fo.copy(d).multiplyScalar(D).addScaledVector(up, -A).normalize();
    Y.copy(up).negate(); Z.crossVectors(X, Y); mt.makeBasis(X, Y, Z); a.b0.quaternion.setFromRotationMatrix(mt); a.b1.rotation.x = -up.angleTo(fo);
  }


  const inv = (a) => { ik(a); a.b0.updateMatrix(); a.b1.updateMatrix(); const m0 = a.b0.matrix.clone(); return [m0.clone().invert(), m0.multiply(a.b1.matrix).invert()]; };
  const wrap = (a, g, m, bones, w, list) => { const V = g.attributes.uv, si = [], sw = []; for (let i = 0; i < V.count; i++) { const q = w(V.getY(i), g.attributes.position.getY(i)); si.push(0, 1, 0, 0); sw.push(1 - q, q, 0, 0); } g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); const o = new THREE.SkinnedMesh(g, m); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; body.add(o); o.bind(new THREE.Skeleton([a.b0, a.b1], bones), new THREE.Matrix4()); list.push(o); };
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  arms.forEach((a, i) => {
    // tay áo rộng nặn sẵn theo dáng bắt quyết: miệng áo là một vòng dài từ cổ tay tới chóp áo bay ra ngoài
    const s = a.s, m = v => V3(v.x * s, v.y, v.z), W = V3(Math.abs(HP[i].x) * (i ? 1 : 1), HP[i].y, HP[i].z), I = m(V3(.0, 0, 0)), wx = HP[i].x * s; const tip = i ? V3(.93, .7, .1) : V3(1.12, .74, -.02), wr = V3(wx + .035, HP[i].y - .005, HP[i].z - .035);
    const rings = [[V3(.2, 1.42, 0), V3(.03, .09, 0), V3(0, .0, .1)], [V3(.285, 1.33, .02), V3(.08, .07, -.02), V3(-.02, .02, .112)], [V3(.36, 1.2, .1), V3(.14, .0, -.11), V3(-.02, .1, .13)], [V3(.49, 1.04, .15), V3(.33, -.12, -.15), V3(.0, .2, .19)]];
    const c = wr.clone().add(tip).multiplyScalar(.5), ax = tip.clone().sub(wr).multiplyScalar(.5); const rim = f => { const C = Math.cos(f), Sn = Math.sin(f), k = Math.pow(Math.abs(Sn), .62) * Math.sign(Sn) * (1 - .12 * C), fr = Sn > 0; return V3(c.x + ax.x * C, c.y + ax.y * C + (fr ? .1 : .2) * k + .05 * Math.sin(C * 5 + (fr ? 0 : 1.6) + i) * Math.abs(Sn) - (C < 0 ? .05 * (1 + C) * 0 : 0), c.z + ax.z * C + (fr ? .15 : .17) * k); };
    const cv = [], NU = 72; for (let j = 0; j <= NU; j++) { const f = -j / NU * PI * 2, C = Math.cos(f), Sn = Math.sin(f), pts = rings.map(([o, A, B]) => o.clone().addScaledVector(A, C).addScaledVector(B, Sn)); pts.push(rim(f)); cv.push(new THREE.CatmullRomCurve3(pts.map(m), false, 'centripetal')); }
    const bones = (a.cur.copy(HP[i]), inv(a)), wt = v => smooth(.3, .62, v), P0 = (u, v) => cv[Math.round((s > 0 ? u : 1 - u) * NU)].getPoint(v);
    wrap(a, sheet(NU, 24, (u, v) => { const p = P0(u, v), f = u * PI * 2, w = .034 * Math.sin(f * 6 + 1) * v * v * v; return [p.x, p.y + w, p.z + w, .42 * v * v * (.5 + .5 * Math.cos(f)), .5 * Math.max(0, -Math.sin(f * 6 + 1)) * v * 1.1]; }, true), M.sleeve, bones, wt, a.stand);
    const ring = []; for (let j = 0; j < NU; j++) { const u = j / NU, p = P0(u, 1), w = .034 * Math.sin(u * PI * 12 + 1); ring.push([p.x, p.y + w, p.z + w]); } // viền dày ở miệng áo
    const rc = new THREE.CatmullRomCurve3(ring.map(q => V3(...q)), true), rg = new THREE.TubeGeometry(rc, 90, .0125, 6, true), rv = rg.attributes.uv; rg.setAttribute('sway', new THREE.Float32BufferAttribute([...Array(rv.count)].map((_, k) => .42 * (.5 + .5 * Math.cos(rv.getX(k) * PI * 2))), 1)); rg.setAttribute('occ', new THREE.Float32BufferAttribute(new Array(rv.count).fill(0), 1)); wrap(a, rg, M.trim, bones, () => 1, a.stand);
    // tay áo rủ khi ngồi thiền
    const g = cloth([[.075, .02, .02], [.05, .075, .08], [-.04, .102, .106], [-.16, .115, .118, .13], [-.29, .13, .125, .17, -.01], [-.44, .155, .13, .27, -.02], [-.57, .18, .135, .4, -.035]], { seg: 80, nv: 44, amp: .07, hem: .015, thick: .022, folds: [[.6, .5, .9, .1], [2.2, .4, 1, .1], [3.2, .35, 1, 0], [4.2, .4, 1, -.1], [5.6, .5, .9, .1]], sway: .2 });
    wrap(a, g, M.sleeve, [new THREE.Matrix4(), new THREE.Matrix4().makeTranslation(0, .29, 0)], (v, y) => { const k = clamp((-.17 - y) / .23); return k * k * (3 - 2 * k); }, a.sit); a.sit.forEach(o => o.visible = false);
  });

  // ---- Chuyển động
  const phu = Object.hasOwn(PHU, D.phu || '') ? PHU[D.phu](body, D, head) : null, sang = D.sang ? anhSang(body, D) : null; // món gắn thêm của bộ đồ
  const dt3 = taoDongTac(), than = { g: [0, 0, 0], d: [0, 0, 0], c: [0, 0], m: [0, 0], b: [0, 0, 0, 0] }; let xoay = 0, coDau = 1; // động tác ra chiêu và dáng thân đang có
  let sit = false, lift = 0, atk = -1, blink = 2.5, mood = 'calm', lastRy = 0; const tgt = new THREE.Vector3(), wind = new THREE.Vector3(0, .05, -.1), vel = new THREE.Vector3(), qh = new THREE.Quaternion(), qw = new THREE.Quaternion();
  const mix = (v, list) => { v.set(0, 0, 0); for (const [w, x, y, z] of list) v.x += w * x, v.y += w * y, v.z += w * z; return v; };
  // xoay bàn tay: ngón chỉ theo f, lòng bàn tay quay về n (toạ độ thân)
  const palm = (a, fx, fy, fz, nx, ny, nz) => { Y.set(-fx, -fy, -fz).normalize(); Z.set(nx, ny, nz); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); mt.makeBasis(X, Y, Z); qh.setFromRotationMatrix(mt); return qw.copy(a.b0.quaternion).multiply(a.b1.quaternion).invert().multiply(qh); };
  const ATK = 3.2, SIT = -.36, FLOAT = .05;
  function meditate(dt, t) {
    const br = Math.sin(t * 1.15); lift = Math.max(0, lift - dt / 2.4); const up = Math.sin(PI * smooth(0, 1, lift));
    body.position.y = SIT + up * .3 + .006 * br; body.rotation.set(.01 * br, 0, 0); head.rotation.set(.05 + .014 * br - .2 * up, 0, .012 * Math.sin(t * .5));
    for (const a of arms) { tgt.set(a.s * lerp(.43, .6, up), lerp(1.0 + .008 * br, 1.3, up), lerp(.27, .2, up)); a.cur.lerp(tgt, 1 - Math.exp(-dt * 8)); a.pole.set(a.s, -.35, -.5); ik(a); a.h.quaternion.copy(palm(a, a.s * -.12, -.12, 1, a.s * -.25, 1, .1)); }
    tgt.set(.02 * Math.sin(t * .8), .1 * up, -.03); vel.addScaledVector(tgt.sub(wind), dt * 26).multiplyScalar(Math.exp(-dt * 4.5)); wind.addScaledVector(vel, dt); U.wind.value.copy(wind); lastRy = body.position.y;
    if (mood !== 'blink') faceMat.map = faces[mood = 'blink'];
  }
  const theoTay = new THREE.Quaternion(); // bàn tay thẳng theo cẳng tay
  const swing = t => sway.forEach(g => { g.rotation.z = -.16 + .1 * Math.sin(t * 2.1 + g.userData.p); g.rotation.x = .12 + .07 * Math.sin(t * 1.7 + g.userData.p); });
  const hero = {
    look: D, group: root, body, head, mats: M, get sitting() { return sit; }, get attackTime() { return atk < 0 ? -1 : atk / ATK; },
    attack() { if (atk < 0 && !sit) atk = 0; },
    huong: 0, // góc phải quay thêm để ra chiêu về phía quái
    xa: 0, // 0 nhìn gần, 1 nhìn từ xa trong trận: tay dài và to hơn, thân ngả theo hướng bay, tóc gọn lại để thấy rõ cử động
    ra(k) { return !sit && dt3.ra(k); }, get dang() { return than; }, // ra chiêu trong trận, tên động tác ở dong-tac.js
    sit(on) { sit = on; atk = -1; dt3.nghi(); lift = 0; stand.visible = tailUp.visible = !on; seat.visible = tailSit.visible = gs.visible = on; arms.forEach((a, i) => { a.stand.forEach(o => o.visible = !on); a.sit.forEach(o => o.visible = on); if (on) a.cur.set(a.s * .5, 1, .3); else a.cur.copy(HP[i]); }); lastRy = body.position.y = on ? SIT : FLOAT; },
    rise() { lift = 1; }, // nhấc người lên khi đột phá
    face: FACE, get eyeAt() { shape(D.face, FACE); return [AT.ex, AT.ey]; }, drawEyes(g, W, H, style) { shape(D.face, FACE); drawFace(g, W, H, 'calm', D, k => k === 'style' ? style : k === 'hue' ? FACE.hue : ['eye', 'gap', 'tilt', 'eyeH'].includes(k) ? 0 : Fk(k), AT); },
    setFace(p) { coDau = 1; const e = PAINT.some(k => p[k] !== undefined && p[k] !== FACE[k]), f = ['fore', 'high'].some(k => p[k] !== undefined && p[k] !== FACE[k]); Object.assign(FACE, p); shape(D.face, FACE); seatEars(); sizeHead(); if (f) spread(); for (const [m, g] of [[skin, skull()], [face, mask()]]) { m.geometry.dispose(); m.geometry = g; } if (e) { paint(); faceMat.map = faces[mood]; } },
    update(dt, t) {
      U.t.value = t; swing(t); phu?.(t); sang?.(t);
      if (atk >= 0 && (atk += dt) > ATK) atk = -1;
      const q = atk < 0 ? 0 : atk / ATK, raise = atk < 0 ? 0 : smooth(0, .12, q) * (1 - smooth(.3, .42, q)), push = atk < 0 ? 0 : smooth(.3, .42, q) * (1 - smooth(.8, 1, q)), idle = 1 - raise - push;
      if (sit) return meditate(dt, t);
      const br = Math.sin(t * 1.7), dg = dt3.buoc(dt), k1 = 1 - Math.exp(-dt * (dg ? 24 : 9));
      than.g[1] += Math.round(((dg ? dg.g[1] + this.huong : 0) - than.g[1]) / (2 * PI)) * 2 * PI; // vừa xoay trọn vòng thì coi như đã về chỗ, không xoay ngược lại
      for (const k in than) for (let j = 0; j < than[k].length; j++) than[k][j] += ((dg ? dg[k][j] + (k === 'g' && j === 1 ? this.huong : 0) : 0) - than[k][j]) * k1; const G = than.g, DI = than.d;
      body.position.set(DI[0], FLOAT + br * .012 + raise * .08 + push * .04 + DI[1], DI[2]); body.rotation.set(-.05 * raise + .07 * push + .01 * br + G[0], .1 * push - .12 * raise + G[1], .012 * Math.sin(t * 1.1) + G[2], 'YXZ'); stand.rotation.set(-than.c[1] * .5, than.c[0], 0); stand.position.z = than.c[1] * .35; for (const i of [0, 1]) { const c = chans[i], z = than.b[i * 2], y = than.b[i * 2 + 1]; c.position.set(0, y, z); c.rotation.x = y * 1.6; }
      head.rotation.set(.05 * idle + .015 * br - .14 * raise + than.m[0], .05 * Math.sin(t * .6) * idle + than.m[1], .02 * Math.sin(t * .9));
      mix(tgt, [[idle, HP[0].x, HP[0].y + br * .01, HP[0].z], [raise, -.36, 1.78, .3], [push, -.2, 1.36, .58]]); if (dg) tgt.fromArray(dg.P); arms[0].cur.lerp(tgt, 1 - Math.exp(-dt * (dg ? 24 : 10)));
      mix(tgt, [[idle, HP[1].x, HP[1].y + br * .008, HP[1].z], [raise, .22, 1.2, .4], [push, .5, 1.22, .3]]); if (dg) tgt.fromArray(dg.T); arms[1].cur.lerp(tgt, 1 - Math.exp(-dt * (dg ? 24 : 9)));
      const xa = this.xa; arms.forEach(a => { a.pole.set(a.s, -.55, -.1); ik(a); a.b0.scale.setScalar(1 + .6 * xa); }); tailUp.scale.set(1 - .55 * xa, 1 - .42 * xa, 1 - .35 * xa); tailUp.position.set(0, .4 * xa, -.05 * xa); head.scale.multiplyScalar((1 - .16 * xa) / coDau); coDau = 1 - .16 * xa;
      const kq = 1 - Math.exp(-dt * 14), ra = dg ? 1 : 0; // đang ra chiêu thì ngón tay chỉ theo hướng cánh tay
      arms[0].h.quaternion.slerp(ra ? theoTay : palm(arms[0], .25 * idle, 1 - push * 1.0, .12 + push * 1.6, .75, -.1, .25 - .6 * push), kq); arms[1].h.quaternion.slerp(ra ? theoTay : palm(arms[1], -1, .1, .2, -.05, .75, -.6), kq); // tay phải bắt quyết, tay trái đỡ bên dưới
      const by = body.position.y, wy = -(by - lastRy) / Math.max(dt, .001); lastRy = by; // gió: lò xo kéo tóc và áo theo chuyển động
      const vx = clamp((G[1] - xoay) / Math.max(dt, .001), -14, 14); xoay = G[1]; tgt.set(-.05 + .05 * Math.sin(t * .8) - vx * .02, clamp(wy, -1, 1) * .16 + raise * .12 + Math.abs(vx) * .008, -.06 - push * .2 - raise * .06 - DI[2] * .3); vel.addScaledVector(tgt.sub(wind), dt * 26).multiplyScalar(Math.exp(-dt * 4.5)); wind.addScaledVector(vel, dt); U.wind.value.copy(wind);
      blink -= dt; if (blink < -.12) blink = 2 + Math.random() * 3.2;
      const m = atk >= 0 && q < .82 || dg && dt3.ten !== 'chem1' && dt3.ten !== 'chem2' ? 'fierce' : blink < 0 ? 'blink' : 'calm'; if (m !== mood) faceMat.map = faces[mood = m];
    }
  };
  hero.sit(false); return hero;
}
