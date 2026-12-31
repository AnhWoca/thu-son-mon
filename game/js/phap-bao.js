// Pháp bảo của nhân vật chính: mô hình lơ lửng cạnh người ở sảnh và trong trận, kèm hình lúc ra tay. Số liệu ở BAO (tran-so-lieu.js), phần tính trận quyết định lúc nào ra tay.
import * as THREE from 'three';
import { lerp, clamp, smooth } from './kit.js';
import { taoDoNet } from './do-net.js';
export const taoBao = ma => taoDoNet(ma);
// Bản lơ lửng cạnh người, dùng chung cho sảnh và trận
export function createBao(scene, trongTran) {
  const kho = {}, g = new THREE.Group(); scene.add(g); let ma = null, roi = null, t = 0, sang = 0; const V = new THREE.Vector3(), cho = new THREE.Vector3();
  const lay = k => kho[k] ||= (() => { const o = taoBao(k); o.traverse(m => { if (m.isMesh && trongTran) { m.castShadow = m.receiveShadow = false; if (m.material.fog !== undefined) m.material.fog = false; m.renderOrder = 4; } }); return o; })();
  return {
    g, get ma() { return ma; }, dat(k) { if (roi) { scene.remove(roi); roi = null; } t = 0; sang = 0; if (ma === k) return; ma = k; g.clear(); if (k) g.add(lay(k)); },
    vi: () => g.position,
    // Ra tay: đèn chỉ loé sáng; hồ lô bay tới chỗ hút; ấn thả thêm một ấn lớn từ trên trời
    ra(p, fx) { sang = 1; if (!p) { fx.wave(g.position.x, g.position.z, 1.8, '#ffd257', .5); fx.burst(3, g.position.x, g.position.y, g.position.z, 12, 4, .7, 30, ['#ffd98a', '#fff6c8'], { g: 1 }); return; }
      if (p.ma === 'an') { roi ||= taoBao('an'); roi.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = false; m.material.fog = false; m.renderOrder = 5; } }); roi.userData = { t: 0, tre: p.t, p: { ...p } }; roi.scale.setScalar(.01); scene.add(roi); fx.decal('ring', p.x, p.z, p.r, '#8fd0ff', p.t + .1, (d, k, m) => { m.scale.set(p.r, p.r, 1); m.material.opacity = .3 + k * .6; }); }
      if (p.ma === 'holo') for (const [mau, tl, q] of [['#1f9f86', 1, -5], ['#c9fff0', .62, -9]]) fx.decal('cloud', p.x, p.z, p.r, mau, p.t, (d, k, m) => { const s = p.r * tl * 1.1 * Math.min(1, k * 5); m.scale.set(s, s, 1); m.rotation.z = k * p.t * q; m.material.opacity = Math.min(1, (1 - k) * 6) * .9; }); },
    no(p, fx) { if (p.ma === 'an') { fx.wave(p.x, p.z, p.r * 1.7, '#bfe6ff', .5); fx.wave(p.x, p.z, p.r * 1.1, '#ffffff', .3); fx.burst(2, p.x, .4, p.z, 16, 7, .6, 26, ['#9fb8cf', '#dfe9f2', '#6f8aa8'], { up: 1.7, g: -15 }); } else { fx.wave(p.x, p.z, p.r * 1.1, '#5fe6c4', .45); fx.burst(0, p.x, 1, p.z, 16, 6, .5, 30, ['#c9fff0', '#2fc7a4'], { up: 1.3 }); } },
    hon(x, y, z, fx) { const s = .55; fx.part(0, x, y, z, (g.position.x - x) / s, (g.position.y - y) / s, (g.position.z - z) / s, s, 26, '#ffe08a', { d: 0 }); },
    // nha: vị trí người, co: cỡ. p: lần ra tay đang chạy
    update(dt, gio, nha, co, hien, p, fx) {
      g.visible = !!ma && hien; if (roi) { const u = roi.userData; u.t += dt; const a = clamp(u.t / u.tre), sau = u.t - u.tre, s = 2.17 * smooth(0, .3, a) * (1 - smooth(.45, .75, sau)); if (sau > .75) { scene.remove(roi); roi.scale.setScalar(.01); roi = null; } else { roi.position.set(u.p.x, sau > 0 ? 1.45 : lerp(12, 1.45, a ** 3), u.p.z); roi.rotation.set(-.25, .5, 0); roi.scale.setScalar(Math.max(.01, s)); } }
      if (!g.visible) return; t += dt; sang = Math.max(0, sang - dt * 1.6); const hut = ma === 'holo' && p; cho.set(nha.x, nha.y + Math.sin(gio * 1.8) * .07 * co, nha.z); if (hut) cho.set(p.x, 3.1, p.z + .4);
      if (t < .1) g.position.copy(cho); else g.position.lerp(cho, 1 - Math.exp(-dt * (trongTran ? 9 : 5))); g.scale.setScalar(co * (1 + sang * .35) * (hut ? 1.33 : 1)); g.rotation.set(trongTran ? -.6 : 0, hut ? gio * 5 : Math.sin(gio * .7) * .5, hut ? 2.5 : Math.sin(gio * 1.1) * .08);
      if (hut && fx) for (let i = 0; i < 2; i++) { const a = Math.random() * PI * 2, r = p.r * (.5 + Math.random() * .5); V.set(p.x + Math.sin(a) * r, .4, p.z + Math.cos(a) * r); fx.part(0, V.x, V.y, V.z, (p.x - V.x) * 2.4 + Math.cos(a) * 3, 5, (p.z - V.z) * 2.4 - Math.sin(a) * 3, .42, 20, i ? '#c9fff0' : '#4fe0bd', { d: 0 }); }
    }
  };
}
