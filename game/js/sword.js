// Kiếm của nhân vật chính lấy hình nét mới ở do-net.js; phần dựng ở đây chỉ còn dùng cho kiếm của nhân vật phụ.
// Phi kiếm: mũi hướng +y, lưỡi dài 1 đơn vị, mặt kiếm quay về +z. createSword(look) dùng cho cả kiếm lớn và kiếm hộ thể.
import * as THREE from 'three';
import { DANG_KIEM } from './look.js';
import { DO_NET, taoDoNet } from './do-net.js';
import { lerp, sheet, loft, lock, merge, at, toon, put, canvasTex } from './kit.js';
const PI = Math.PI;

export const petalGeo = (len, w, cup = .3, n = 10) => sheet(n, n + 2, (u, v) => { const k = Math.pow(Math.sin(PI * Math.min(1, v * .8 + .13)), .8) * (v > .97 ? .35 : 1), x = (u - .5) * 2 * w * k; return [x, len * v, len * cup * (v * v * .9 - .1 * v) + w * .9 * (x / w) ** 2 * (1 - v * .4), 0, .7 * (1 - v) ** 3]; });
export function flower(n, len, w, cup, layers = 2, res = 8) { // hoa: các cánh xoè quanh trục z
  const L = []; for (let k = 0; k < layers; k++) for (let i = 0; i < n; i++) L.push(petalGeo(len * (1 - k * .24), w * (1 - k * .15), cup + k * .45, res).applyMatrix4(new THREE.Matrix4().makeRotationZ((i + k * .5) / n * PI * 2)).translate(0, 0, k * len * .04)); return merge(L);
}
export const stamen = r => merge([...Array(7)].map((_, i) => { const a = i / 7 * PI * 2, k = i ? .5 : 0; return at(new THREE.SphereGeometry(r * .3, 8, 6), Math.sin(a) * r * k, Math.cos(a) * r * k, r * 1.1); }).concat([at(new THREE.SphereGeometry(r * .55, 10, 8), 0, 0, r * .4)]));
// Cuộn mây bạc uốn trong mặt phẳng xy
export const curl = (x, y, r, dir, a0, turn = 1.25, w = .012, tail = [], fine = 1) => { const p = [...tail]; for (let i = 0; i <= 9; i++) { const t = i / 9, a = a0 + dir * t * turn * PI * 2, q = r * (1 - .78 * t); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q, w * .5 * t]); } return lock(p, w, w * 1.1, { up: [0, 0, 1], root: .5, peak: .35, tip: .35, ns: fine ? 22 : 9, nc: fine ? 6 : 4, occ: .5 }); };

const cache = {};
function parts(D, lite) { // lite: bản ít lưới cho tám thanh kiếm nhỏ
  const S = D.sword, id = (S.ma || D.id) + (lite ? '-' : ''); if (cache[id]) return cache[id];
  const W = .042, tip = .9, girl = D.girl && !S.dang, DK = DANG_KIEM[S.dang || 'goc'], luoi = S.dang ? 60 : 26, me = { metal: S.metal || D.metal, metalE: S.metalE || D.metalE, gem: S.gem || (girl ? '#8a5fd6' : D.gem), gemE: S.gemE || (girl ? '#3d1c8a' : D.gemE) };
  // thân lưỡi: gờ bạc hai bên, sống dày, mũi vát
  const prof = y => y < tip ? 1 : Math.max(0, 1 - (y - tip) / (1 - tip)), blade = sheet(8, luoi, (u, v) => { const y = v < .8 ? v / .8 * tip : lerp(tip, 1, (v - .8) / .2), k = prof(y), P = [[-1, 0], [-.72, .8], [0, .62], [.72, .8], [1, 0], [.72, -.8], [0, -.62], [-.72, -.8], [-1, 0]][Math.round(u * 8)]; const [rg, le] = DK(y); return [-P[0] * W * k * rg + le, y, P[1] * .014 * (k * .8 + .2) * (k ? 1 : 0)]; }).toNonIndexed(); blade.computeVertexNormals();
  const glass = merge([1, -1].map(s => sheet(4, S.dang ? 48 : 14, (u, v) => { const y = lerp(.05, .87, v), k = Math.min(1, (1 - v) * 7) * .66 * Math.min(1, .35 + v * 8); const [rg, le] = DK(y); return [(.5 - u) * 2 * W * k * s * rg + le, y, s * (.0112 + .0015 * Math.cos((u - .5) * PI))]; })));
  const tex = canvasTex(128, 1024, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, S.face[0]); r.addColorStop(.35, S.face[1]); r.addColorStop(.6, S.face[0]); r.addColorStop(1, S.face[1]); g.fillStyle = r; g.fillRect(0, 0, w, h); g.lineCap = 'round';
    for (const [c, l, o] of [['rgba(0,0,0,.35)', 9, 4], [S.face[2], 6, 0]]) { g.strokeStyle = c; g.lineWidth = l; for (let i = 0; i < 9; i++) { const y = i * 116 - 20 + o, s = i % 2 ? 1 : -1, X = 64 + o; g.beginPath(); g.moveTo(X - s * 40, y); g.bezierCurveTo(X - s * 30, y + 60, X + s * 50, y + 50, X + s * 26, y + 120); g.stroke(); g.lineWidth = l * .6; g.beginPath(); g.moveTo(X, y + 62); g.bezierCurveTo(X + s * 40, y + 30, X + s * 48, y - 4, X + s * 20, y - 10); g.stroke(); g.beginPath(); g.moveTo(X - s * 6, y + 70); g.bezierCurveTo(X - s * 44, y + 84, X - s * 48, y + 120, X - s * 16, y + 128); g.stroke(); g.lineWidth = l; } } });
  // đốc kiếm: vòng hoa bạc quanh viên ngọc
  const C = [], both = g => { C.push(g); C.push(g.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(PI))); }, gy = -.055;
  C.push(at(new THREE.TorusGeometry(.043, .0085, lite ? 5 : 10, lite ? 16 : 32), 0, gy, .012), at(new THREE.TorusGeometry(.043, .0085, lite ? 5 : 10, lite ? 16 : 32), 0, gy, -.012), at(new THREE.CylinderGeometry(.045, .045, .024, 28), 0, gy, 0, PI / 2));
  for (const s of [-1, 1]) for (const [x, y, r, a, d] of [[.062, .032, .025, -2.2, 1], [.078, -.012, .024, 2.6, -1], [.056, -.052, .024, 1.9, -1], [.026, .062, .02, -1.6, 1], [.022, -.075, .018, 1.4, -1]]) C.push(curl(s * x, gy + y, r, s * d, s > 0 ? a : PI - a, 1.05, .0085, [], !lite));
  for (const s of [-1, 0, 1]) both(petalGeo(.09 - Math.abs(s) * .022, .015, .05, 6).applyMatrix4(new THREE.Matrix4().makeRotationZ(-s * .42)).translate(s * .02, -.018, .014));
  C.push(at(new THREE.CylinderGeometry(.02, .024, .022, 16), 0, -.142, 0), at(new THREE.TorusGeometry(.0205, .005, 8, 20), 0, -.13, 0, PI / 2), at(new THREE.TorusGeometry(.0195, .005, 8, 20), 0, -.282, 0, PI / 2), at(new THREE.CylinderGeometry(.0195, .0175, .018, 16), 0, -.29, 0), at(new THREE.SphereGeometry(.012, 10, 8), 0, -.352, 0));
  if (!lite) for (let i = 0; i < 4; i++) C.push(lock([[0, -.297, .008], [0, -.308, .027], [0, -.326, .03], [0, -.345, .008]], .009, .006, { up: [1, 0, 0], root: .7, tip: .5, ns: 12, nc: 6 }).applyMatrix4(new THREE.Matrix4().makeRotationY(i * PI / 2)));
  const gem = merge([at(new THREE.SphereGeometry(.037, lite ? 12 : 24, lite ? 8 : 16), 0, gy, .012, 0, 0, 0, [1, 1, .62]), at(new THREE.SphereGeometry(.037, lite ? 12 : 24, lite ? 8 : 16), 0, gy, -.012, 0, 0, 0, [1, 1, .62]), at(new THREE.SphereGeometry(.0135, 12, 10), 0, -.322, 0), ...[1, -1].flatMap(s => [[0, .012], [0, -.122], [.052, .006], [-.052, .006]].map(([x, y]) => at(new THREE.SphereGeometry(.0095, lite ? 6 : 10, lite ? 4 : 8), x, x ? gy + .075 : y, s * .016, 0, 0, 0, [.8, 1.25, .6])))]);
  const grip = merge([at(new THREE.CylinderGeometry(.0165, .0175, .14, 14), 0, -.21, 0), ...[...Array(lite ? 0 : 7)].map((_, i) => at(new THREE.TorusGeometry(.0165, .0036, 6, 16), 0, -.155 - i * .019, 0, PI / 2 + .35, 0))]);
  const out = { blade, glass, metal: merge(C), gem, grip, M: { blade: toon(S.blade || '#c9c6c4', { rough: .3, metal: .55, emissive: S.blade || '#77757a', ei: S.blade ? .25 : .35 }), glass: toon('#fff', { lining: '#fff', map: tex, rough: .42, emissive: S.face[1], ei: .3, env: .45 }), metal: toon(me.metal, { rough: .32, metal: .6, emissive: me.metalE, ei: .4, occ: '#6d6258', lining: me.metal }), gem: toon(me.gem, { rough: .08, env: 1.6, emissive: me.gemE, ei: .7 }), grip: toon(S.grip, { rough: .55 }) } };
  if (girl) { out.petals = merge([1, -1].map(s => { const f = flower(6, .068, .024, .34, lite ? 1 : 2, lite ? 3 : 5); if (s < 0) f.applyMatrix4(new THREE.Matrix4().makeRotationY(PI)); return f.translate(0, gy, s * .022); })); out.stamen = merge([1, -1].map(s => { const f = stamen(.017); if (s < 0) f.applyMatrix4(new THREE.Matrix4().makeRotationY(PI)); return f.translate(0, gy, s * .03); })); out.M.petals = toon('#dccdf6', { rough: .4, tip: '#f4ecff', occ: '#8d70c6', lining: '#d5c4f4' }); out.M.stamen = toon('#edb04e', { rough: .35, emissive: '#7a4a00', ei: .4 }); }
  return cache[id] = out;
}
export function createSword(D, lite) {
  const ma = D.sword.ma || D.id, goc = ma.replace(/^tam-/, ''); if (DO_NET[goc]) return taoDoNet(goc, lite, goc !== ma ? '#8a2a55' : '');
  const p = parts(D, lite), g = new THREE.Group();
  for (const k of ['blade', 'glass', 'metal', 'gem', 'grip', 'petals', 'stamen']) if (p[k]) put(g, p[k], p.M[k], { cast: false, receive: false });
  return g;
}
