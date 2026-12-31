// Dây leo của người hồi máu: mọc từ đất ngay dưới chân từng con quái trong vùng, bò xoắn quanh mình nó rồi siết lại; quanh đó có vài sợi bò sát đất. Chỉ vẽ.
import { KIEU_MOI } from './kieu-ve.js';
import * as THREE from 'three';
import { clamp } from './kit.js';
import { cel } from './do-net.js';
const TAU = Math.PI * 2, bam = (a, b = 1) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
const MAX_QUAN = 28, MAX_BO = 6;

// Mỗi đỉnh nhớ tâm thân dây (tam) và vị trí dọc dây 0..1 (doc), để shader cho dây dài dần ra từ gốc tới ngọn
function goi() {
  const P = [], N = [], C = [], T = [], D = [], I = [], c = new THREE.Color(), dinh = (p, n, mau, tam, doc) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); c.set(mau); C.push(c.r, c.g, c.b); T.push(tam.x, tam.y, tam.z); D.push(doc); return P.length / 3 - 1; };
  return {
    than(f, r, n, dam, sang) { const M = 6; let truoc = null; for (let i = 0; i <= n; i++) { const u = i / n, p = f(u), t = f(Math.min(1, u + .01)).sub(f(Math.max(0, u - .01))).normalize(), a = V(0, 1, 0).cross(t); if (a.lengthSq() < .01) a.set(1, 0, 0); a.normalize(); const b = t.clone().cross(a), w = r * (1 - u * .72), vong = []; for (let j = 0; j < M; j++) { const q = j / M * TAU, h = a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b, Math.sin(q)); vong.push(dinh(p.clone().addScaledVector(h, w), h, h.y > .1 ? sang : dam, p, u)); }
      if (truoc) for (let j = 0; j < M; j++) { const k = (j + 1) % M; I.push(truoc[j], truoc[k], vong[j], truoc[k], vong[k], vong[j]); } truoc = vong; } },
    // lá nhọn gập đôi theo gân giữa, mọc ở vị trí u trên thân
    la(f, u, huong, dai, mau, gan) { const g = f(u), h = huong.clone().normalize(), n = V(-h.z, 0, h.x).normalize(), up = V(0, 1, 0), g1 = g.clone().addScaledVector(h, dai * .45), ngon = g.clone().addScaledVector(h, dai).addScaledVector(up, -dai * .12); for (const s of [-1, 1]) { const m = g1.clone().addScaledVector(n, s * dai * .34).addScaledVector(up, dai * .14), nn = up.clone().addScaledVector(n, -s * .5).normalize(), a = dinh(g, nn, gan, g, u), b = dinh(m, nn, mau, g, u), d = dinh(ngon, nn, gan, g, u); I.push(a, b, d, a, d, b); } },
    hinh() { const q = new THREE.BufferGeometry(); for (const [k, L, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['tam', T, 3], ['doc', D, 1]]) q.setAttribute(k, new THREE.Float32BufferAttribute(L, n)); q.setIndex(I); return q; }
  };
}
const PI1 = Math.PI, DAM = ['#2a7a2c', '#357f2a', '#1f6e3a'], SANG = ['#74c93c', '#93d548', '#55b74a'];
// Dây quấn một con quái: ba sợi xoắn ngược chiều nhau, chân dây cắm xuống đất, ngọn cuộn lên trên. Bán kính 1, cao 1
function hinhQuan() {
  if (KIEU_MOI) { const K = goi(); for (let i = 0; i < 2; i++) { const w = i ? -1 : 1, f = u => { const a = i * PI1 + .5 + w * u * 1.05 * TAU, r = u < .1 ? 1.55 - u * 4 : 1.12 * Math.cos((u - .1) / .9 * 1.05), y = u < .1 ? -.12 + u * 2.2 : .1 + Math.sin((u - .1) / .9 * 1.45) * (.9 + i * .1); return V(Math.sin(a) * r, y, Math.cos(a) * r); };
      K.than(f, .17, 34, i ? '#2f9a3a' : '#48b432', i ? '#5fd04a' : '#8be04a'); for (let j = 0; j < 5; j++) { const u = .16 + j * .185, p = f(u); K.la(f, u, V(p.x, .3 + (j % 2) * .45, p.z).addScaledVector(V(p.z, 0, -p.x), (j % 3 - 1) * .6), .78 - u * .2, j % 2 ? '#a6ec55' : '#4fc845', '#e6ffb0'); } } return K.hinh(); }
  const K = goi(); for (let i = 0; i < 3; i++) { const q0 = i / 3 * TAU + .4, w = i === 1 ? -1 : 1, vong = 1.15 + bam(i, 2) * .3, f = u => { const a = q0 + w * u * vong * TAU, r = u < .1 ? 1.5 - u * 4 : 1.1 * Math.cos((u - .1) / .9 * 1.22) + .05 * Math.sin(u * 17 + i), y = u < .1 ? -.12 + u * 2.2 : .1 + Math.sin((u - .1) / .9 * 1.45) * (.92 + i * .06); return V(Math.sin(a) * r, y, Math.cos(a) * r); };
    K.than(f, .088, 46, DAM[i], SANG[i]); for (let j = 0; j < 9; j++) { const u = .1 + j / 9 * .86, p = f(u), h = V(p.x, .25 + (j % 2) * .5, p.z).addScaledVector(V(p.z, 0, -p.x), (j % 3 - 1) * .7); K.la(f, u, h, .42 - u * .12, j % 2 ? SANG[i] : '#3fb63c', '#d2f79a'); } }
  return K.hinh();
}
// Dây bò sát đất từ giữa vùng ra ngoài, để thấy chỗ dây mọc lên
function hinhBo() {
  const K = goi(), NB = KIEU_MOI ? 4 : 6; for (let i = 0; i < NB; i++) { const q0 = i / NB * TAU + bam(i) * .5, w = i % 2 ? 1 : -1, f = u => { const a = q0 + w * u * u * 1.5, r = .12 + u * .84; return V(Math.sin(a) * r, .04 + .1 * Math.sin(u * 9 + i) ** 2 * (1 - u * .5), Math.cos(a) * r); };
    K.than(f, KIEU_MOI ? .1 : .06, 22, DAM[i % 3], SANG[i % 3]); for (let j = 0; j < 5; j++) { const u = .2 + j * .18, p = f(u), q = f(Math.min(1, u + .05)).sub(p).normalize(); K.la(f, u, V(q.x, .35, q.z).addScaledVector(V(q.z, 0, -q.x), j % 2 ? 1 : -1), KIEU_MOI ? .34 : .2, SANG[(i + j) % 3], '#d2f79a'); } }
  return K.hinh();
}
export function createDayLeo(g) {
  const bo = [], quan = []; let loai = null;
  const vatLieu = (m, vien, truoc) => { m.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 tam;attribute float doc;attribute float moc;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat lon=clamp((moc*1.12-doc)*7.,0.,1.);transformed=tam+(transformed-tam)*lon${vien ? '+normal*' + vien + '*lon' : ''};`).replace('#include <project_vertex>', `#include <project_vertex>
${truoc ? 'vec3 huong=(instanceMatrix*vec4(tam.x,0.,tam.z,0.)).xyz;if(huong.z>-.12*length(huong)){vec4 gan=mvPosition;gan.z+=1.7;gan=projectionMatrix*gan;gl_Position.z=gan.z/gan.w*gl_Position.w;}' : ''}`); }; m.customProgramCacheKey = () => 'dayleo' + vien + truoc; return m; }; // truoc: đoạn dây ở phía người xem luôn nằm trên mình quái, đoạn phía sau bị mình quái che
  const nhom = (hinh, n, vien, truoc) => { const moc = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); moc.setUsage(THREE.DynamicDrawUsage); hinh.setAttribute('moc', moc); const than = vatLieu(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#0c3a10', fog: false }), 0, truoc), L = [KIEU_MOI ? cel(than) : than, vatLieu(new THREE.MeshBasicMaterial({ color: '#0b3317', side: THREE.BackSide, fog: false }), vien, truoc)].map(m => { const o = new THREE.InstancedMesh(hinh, m, n); o.frustumCulled = false; o.count = 0; o.renderOrder = 2; g.add(o); return o; }); return { L, moc, n }; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V(0, 1, 0), p = V(0, 0, 0), sc = V(1, 1, 1);
  const ve = (l, i, x, y, z, xoay, r, cao, moc) => { m4.compose(p.set(x, y, z), q.setFromAxisAngle(Y, xoay), sc.set(r, cao, r)); for (const o of l.L) o.setMatrixAt(i, m4); l.moc.setX(i, moc); };
  const xong = (l, n) => { for (const o of l.L) { o.count = n; o.instanceMatrix.needsUpdate = true; } l.moc.needsUpdate = true; };
  return {
    // L: những con quái bị dây quấn
    moc({ x, z, r, t, L = [] }) { loai ||= { quan: nhom(hinhQuan(), MAX_QUAN, KIEU_MOI ? .055 : .03, true), bo: nhom(hinhBo(), MAX_BO, KIEU_MOI ? .026 : .016, false) }; if (bo.length >= MAX_BO) bo.shift(); bo.push({ x, z, r, t: 0, L: t + .4 }); for (const m of L) { const cu = quan.find(e => e.m === m); if (cu) { cu.L = Math.max(cu.L, cu.t + t); continue; } if (quan.length < MAX_QUAN) quan.push({ m, x: m.x, z: m.z, t: 0, L: t + .35, a: bam(m.id) * TAU }); } },
    xoa() { bo.length = quan.length = 0; if (loai) { xong(loai.quan, 0); xong(loai.bo, 0); } },
    update(dt) { if (!loai || !bo.length && !quan.length && !loai.quan.L[0].count && !loai.bo.L[0].count) return; const lon = e => { e.t += dt; return Math.min(1 - (1 - clamp(e.t / .38)) ** 2, clamp((e.L - e.t) / .3)); }; let n = 0;
      for (let i = bo.length - 1; i >= 0; i--) { const e = bo[i], k = lon(e); if (e.t > e.L) { bo.splice(i, 1); continue; } ve(loai.bo, n++, e.x, .03, e.z, e.x * 3 + e.z, e.r, 1, k); } xong(loai.bo, n); n = 0;
      for (let i = quan.length - 1; i >= 0; i--) { const e = quan[i], m = e.m; if (m.hp <= 0) e.L = Math.min(e.L, e.t + .25); else { e.x = m.x; e.z = m.z; } const k = lon(e); if (e.t > e.L) { quan.splice(i, 1); continue; } const siet = 1.12 - .14 * clamp((e.t - .25) / .25) + .025 * Math.sin(e.t * 15), R = m.d.r; ve(loai.quan, n++, e.x, 0, e.z, e.a, R * 1.15 * siet, R * 2.2 + (m.d.fly || 0), k); } xong(loai.quan, n); }
  };
}
