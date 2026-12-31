// Hình tâm ma: bản sao tối màu của chính người chơi, cùng mặt, cùng tóc, cùng áo, cùng phi kiếm. Phần tính trận (tamMaAI trong sim.js) quyết định nó đứng đâu và ra đòn gì.
import * as THREE from 'three';
import { LOD, lerp, clamp, toon } from './kit.js';
import { createHero } from './hero.js';
import { createSword } from './sword.js';
import { napTamMa } from './nguoi-moi.js';
const PI = Math.PI, toi = (c, k = .6, m = '#5a1238') => '#' + new THREE.Color(c).lerp(new THREE.Color(m), 1 - k).getHexString();
const PHU = { main: 1, mid: 1, hem: 1, lining: 1, trim: 1, inner: 1, innerLow: 1, belt: 1, sash: 1, boot: 1, sole: 1, tassel: 1 };
export function createTamMa(scene, bake) {
  let khoa = '', B = null, tan = 0; const g = new THREE.Group(); g.visible = false; scene.add(g);
  return {
    // D: thiết kế của người chơi lúc này, f: số đo khuôn mặt, k: khoá để khỏi dựng lại
    // luu: bản lưu, để mặc cho người kiểu mới. Người kiểu mới tải xong mới hiện, không tải được thì dùng kiểu cũ
    async dat(D, f, k, luu) { tan = 0; g.visible = false; if (khoa === k) return; khoa = k; if (!B?.h.moi) g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); g.clear(); B = null; const moi = await napTamMa(D.id, luu); if (khoa !== k) return;
      const T = { ...D, id: D.id, skin: '#e6cfdc', hair: '#1a1020', hairTip: '#5a1230', gem: '#ff3b52', gemE: '#8a0a1c', sword: { ...D.sword, ma: 'tam-' + (D.sword.ma || D.id), dang: D.sword.dang, face: ['#4a0818', '#c01c38', '#ff9a8a'], blade: '#5a3a4c', metal: '#7a3a4a', metalE: '#4a0a1a', gem: '#ff3b52', gemE: '#a00a20', grip: '#1c0a14' } }; for (const q in PHU) T[q] = toi(D[q]);
      const l = LOD.k; LOD.k = .5; const h = moi || createHero(T), s = createSword(T), fl = new THREE.Group(); LOD.k = l; if (!moi) h.setFace({ ...f, hue: 'do' }); s.scale.set(4.4, 2, 2.4); s.rotation.z = -PI / 2; s.position.x = -.74; fl.rotation.x = -PI / 2; fl.position.y = -.05; fl.add(s); const o = new THREE.Group(); o.add(h.group, fl); if (!moi) bake(h.group); o.traverse(m => { m.castShadow = m.receiveShadow = false; if (m.isMesh) { if (m.material.fog !== undefined) m.material.fog = false; if (!m.material.transparent && !m.userData.len) { m.renderOrder += 2; m.userData.len = 1; } } }); g.add(o); B = { h, o, x: 0 }; h.huong = 0; h.xa = 1; },
    truocVe(cam, dt) { if (g.visible) B?.h.truocVe?.(cam, dt); }, ra(k) { B?.h.ra(k); }, tan() { tan = .001; }, an() { g.visible = false; },
    update(dt, gio, m, fx) {
      if (!B || !m && !tan) { g.visible = false; return; } g.visible = true; if (tan) tan += dt; const k = tan ? Math.max(0, 1 - tan / 1.1) : 1; if (!k) { g.visible = false; tan = 0; return; }
      if (m) { B.o.rotation.z = clamp((m.x - B.x) / Math.max(dt, .001) * -.06, -.22, .22); B.x = m.x; g.position.set(m.x, 1.1 + Math.sin(gio * 1.5) * .1, m.z + .5); } g.rotation.x = -.82; g.scale.setScalar(1.42 * (.2 + .8 * k)); if (tan) g.rotation.y = tan * 9;
      B.h.update(dt || .0001, gio + 3); const p = g.position; if (Math.random() < .7) fx.part(0, p.x + (Math.random() - .5) * 2.2, p.y + Math.random() * 1.6, p.z - .9, (Math.random() - .5) * .8, 1.6, -.6, .8, 46, Math.random() < .5 ? '#5a1236' : '#2a0f3a'); if (Math.random() < .25) fx.part(3, p.x + (Math.random() - .5) * 1.8, p.y + 1 + Math.random(), p.z + .3, 0, 1, 0, .5, 18, '#ff6a6a'); }
  };
}
