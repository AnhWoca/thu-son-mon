// Thần thú bay uốn lượn quanh nhân vật, ở sảnh và trong trận. Đường bay ở đây, hình con vật (thân mềm uốn theo đường bay) ở mau-thu-bay.js.
import * as THREE from 'three';
import { taoThuBay, THU_BAY } from './mau-thu-bay.js';
// Đường bay quanh người. a: góc, 0 là ngay trước mặt. Trước mặt thì bay thấp để không che mặt, ra sau lưng thì bay cao qua vai.
// D: rx, rz bán kính ngang và sâu; y: cao giữa; nghieng: chênh cao trước sau; song: độ nhấp nhô
export const DUONG = { sanh: { rx: 1.42, rz: 1.25, y: 1.28, nghieng: .5, song: .17 }, tran: { rx: 1.25, rz: .85, y: .55, nghieng: .25, song: .1 } };
export const diem = (o, D, a, T) => o.set(Math.sin(a) * D.rx * (1 + .09 * Math.sin(2 * a + T * .31)), D.y - Math.cos(a) * D.nghieng + Math.sin(a * 3 + T * .5) * D.song, Math.cos(a) * D.rz * (1 + .07 * Math.sin(3 * a - T * .23)));
// Nhịp bay: lúc lướt nhanh, lúc thong thả
export const nhip = T => .62 + .24 * Math.sin(T * .53) + .1 * Math.sin(T * 1.31);


// Con vật bay quanh một chỗ. noi: 'sanh' hay 'tran'. dat(mã) chọn con, update(dt, chỗ đứng, hiện, chậm lại hay không) mỗi khung hình
// Bay ra đánh trong trận: 'di' lao từ chỗ đang lượn tới bầy quái, 'danh' động tác riêng của từng con quanh mục tiêu, 've' lượn vòng về bên nhân vật.
// Lúc ra đánh con vật phóng to lên `to` lần để nhìn rõ. u là số giây từ lúc chiêu nổ ra, m là chỗ mục tiêu.
const PI = Math.PI, em = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, DI = .58, VE = 1.25, CHO = 2, TREN = -19; // TREN: không bay quá mép trên màn hình
const vong = (o, m, a, r, y) => o.set(m.x + Math.sin(a) * r, y, m.z + Math.cos(a) * r * .8);
export const DANH = {
  tho: { to: 1.7, L: 1.25, cho: (o, m) => vong(o, m, 0, 1, 1.7), di: (o, m, u) => vong(o, m, u * 5.2, 1, 1.7 + .25 * Math.sin(u * 9)) }, // chạy một vòng trên đám mây vừa thả
  ho: { to: 1.8, L: 1.4, cho: (o, m) => vong(o, m, 0, 1.15, 1.5), di: (o, m, u) => vong(o, m, -u * 4.8, 1.15, 1.5 + .3 * Math.sin(u * 5)) }, // lượn quanh con bị mê hoặc
  bach: { to: 1.7, L: 1.15, cho: (o, m) => o.set(m.x + .3, 2.7, m.z + 1.5), di: (o, m, u) => { const k = u / .16; return k < 1 ? o.set(m.x + .3 * (1 - k), 2.7 - 1.9 * k * k, m.z + 1.5 * (1 - k)) : vong(o, m, PI * .1 + (u - .16) * 5.2, 1.15 * em((u - .16) / .3), .8 + 1.1 * em((u - .16) / .5)); } }, // chụm người trên cao rồi vồ xuống, lượn một vòng quanh con mồi
  tuoc: { to: 1.75, L: .85, cho: (o, m) => o.set(m.x, 1.9, m.z + 3), di: (o, m, u) => o.set(m.x + .18 * Math.sin(u * 7), 1.9 - .35 * Math.sin(u / .85 * PI), m.z + 3 - 6.4 * Math.pow(u / .85, 1.35)) }, // bay thấp dọc đường, lửa mọc theo sau
  long: { to: 2, L: .9, cho: (o, m) => o.set(m.x, 1.2, m.z), di: (o, m, u) => o.set(m.x + .5 * Math.sin(u * 9), 1.15 + .3 * Math.sin(u * 13), m.z - u * 10) } // lượn ngược con đường, đúng tốc độ sóng cuốn của phần tính trận (THU.long.v)
};
const RONG = { tuoc: 1.2, bach: 1.18, tho: 1.12 }; // con có cánh rộng thì vòng bay rộng hơn, trước mặt thấp hơn
const CO = { sanh: .92, tran: .62 }, MIN = { sanh: .7, tran: .45 };
export function createThuBay(scene, noi = 'sanh') {
  const goc = new THREE.Group(), P = new THREE.Vector3(); let D = DUONG[noi]; scene.add(goc); goc.visible = false; let ma = null, con = null, a = 2.2, T = 0, h = null, x = null; const W = new THREE.Vector3(), A = new THREE.Vector3(), M = { x: 0, z: 0 }, Q = new THREE.Vector3(); const V = new THREE.Vector3(); let sx = null, sa = 0, theo = null, co = 1;
  const pha = k => { sx = k; sa = 0; A.copy(W); if (k === 've') V.clampLength(0, 9); };
  return {
    cho: P, // chỗ đầu con vật: ở sảnh tính theo goc, trong trận là chỗ thật trên sân
    // Trong trận: m là con quái đang nhắm. di() gọi trước khi chiêu nổ, danh() gọi đúng lúc nổ với chỗ trúng đòn
    di(m) { if (con && DANH[ma]) { theo = m; pha('di'); } }, danh(e) { if (con && DANH[ma]) { theo = ma === 'ho' ? e.m : null; /* con bị mê hoặc chạy đi đánh đồng bọn, hồ ly lượn theo nó */ M.x = e.x; M.z = e.z; pha('danh'); } }, get raTran() { return !!sx; },
    // Mỗi lúc chỉ giữ một con để nhẹ máy
    dat(id) { id = THU_BAY[id] ? id : null; sx = null; theo = null; if (id === ma) return; if (con) { goc.remove(con.group); con.bo(); con = null; } ma = id; if (ma) { const w = RONG[ma] || 1, G = DUONG[noi]; D = { ...G, rx: G.rx * w, rz: G.rz * w, nghieng: G.nghieng * (w > 1 ? 1.25 : 1) }; con = taoThuBay(ma, { min: MIN[noi], hat: noi === 'tran' ? 18 : 40, co: (THU_BAY[ma].co || 1) * CO[noi] }); goc.add(con.group); } },
    update(dt, p, hien, chieu = 0) { goc.visible = hien && !!con; if (!goc.visible) return; T += dt; a += dt * nhip(T) * (noi === 'tran' ? 1.2 - chieu * .6 : 1);
      h = h === null ? p.huong || 0 : h + Math.atan2(Math.sin((p.huong || 0) - h), Math.cos((p.huong || 0) - h)) * (1 - Math.exp(-dt * 1.6)); x = x === null ? p.x || 0 : x + ((p.x || 0) - x) * (1 - Math.exp(-dt * 7)); diem(P, D, a, T); if (noi !== 'tran') { goc.rotation.y = h; goc.position.set(x, p.y, p.z || 0); con.chieu(chieu); con.bay(P, dt, p.cao || 400); return; }
      const c = Math.cos(h), s = Math.sin(h); P.set(x + P.x * c + P.z * s, p.y + P.y, (p.z || 0) - P.x * s + P.z * c); let to = 1;
      if (sx) { sa += dt; const K = DANH[ma]; if (theo) { M.x = theo.x; M.z = theo.z; } // con quái còn đi thì bay đuổi theo nó
        if (sx === 'di') { const k = em(sa / DI), v = Math.sin(k * PI); K.cho(Q, M); P.lerpVectors(A, Q, k); P.y += v * 1.1; P.x += v * (A.x > M.x ? .9 : -.9); to = 1 + (K.to - 1) * k; if (sa > CHO) { V.set(0, 0, 0); W.copy(P); pha('ve'); } }
        else if (sx === 'danh') { K.di(Q, M, Math.min(sa, K.L)); P.lerpVectors(A, Q, em(sa / .14)); to = K.to; chieu = Math.max(chieu, Math.sin(Math.min(1, sa / K.L) * PI)); if (sa >= K.L) { V.copy(P).sub(W).divideScalar(Math.max(dt, .001)); W.copy(P); pha('ve'); } }
        else { const k = em(sa / VE), v = Math.sin(k * PI), u = Math.min(1, sa / VE); P.lerpVectors(A, Q.copy(P), k).addScaledVector(V, VE * u * (1 - u) * (1 - u)); P.y += v * .9; P.x += v * (A.x > 0 ? -1.7 : 1.7); /* giữ đà cũ rồi mới vòng lại, để thân không gập */ to = K.to + (1 - K.to) * k; if (sa >= VE) sx = null; } }
      P.z = Math.max(P.z, TREN); co += (to - co) * (1 - Math.exp(-dt * 14)); con.phong(co); W.copy(P); con.chieu(chieu); con.bay(P, dt, p.cao || 400); }
  };
}
