// Nhân vật phụ đứng trên tường. Mỗi người là một tấm hình chạy theo dải khung hình chụp sẵn từ mô hình 3D (kiem-tra/ve-nhan-vat.mjs),
// nên thêm bốn người chỉ tốn bốn hình phẳng, máy phổ thông vẫn mượt.
import * as THREE from 'three';
import { CFG } from './tran-so-lieu.js';
export const DAI = { o: 192, cot: 10, rong: 4.6, tam: 1.25 }; // o: cỡ một khung, cot: số khung mỗi hàng, rong: bề rộng khung theo đơn vị của mô hình, tam: độ cao tâm khung
export const KHUNG = { nghi: { n: 6, dai: 3.7 }, danh: { n: 8, dai: .55 }, chieu: { n: 10, dai: 1 } }; // mỗi mục là một hàng trên dải
const HANG = Object.keys(KHUNG), TO = .6;
export function createPhu(scene) {
  const nap = new THREE.TextureLoader(), kho = {}, L = [];
  const lay = id => kho[id] ||= (() => { const m = nap.load(`./tranh/nhan-vat/${id}-tran.webp`); m.colorSpace = THREE.SRGBColorSpace; return m; })();
  const g = new THREE.Group(), hinh = new THREE.PlaneGeometry(1, 1); g.visible = false; scene.add(g);
  const ong = CFG.team.pads.map(([x, z], i) => { const m = new THREE.Mesh(hinh, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uM: { value: null }, uO: { value: new THREE.Vector2() }, uS: { value: 0 } },
    vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D uM;uniform vec2 uO;uniform float uS;varying vec2 q;void main(){vec2 u=clamp(q,.004,.996);vec4 c=texture2D(uM,vec2((uO.x+u.x)/${DAI.cot}.,1.-(uO.y+1.-u.y)/3.));if(c.a<.02)discard;gl_FragColor=vec4(c.rgb*(1.+uS),c.a);\n#include <colorspace_fragment>\n}` }));
    m.renderOrder = 4; m.rotation.x = -55 * Math.PI / 180; m.scale.setScalar(DAI.rong * TO); m.position.set(x, 1.15 + DAI.tam * TO, z); m.visible = false; g.add(m); return m; });
  // Vòng mana quanh chân: đầy dần, đầy hẳn thì sáng lên rồi người đó tự tung chiêu cuối
  const vong = ong.map(o => { const m = new THREE.Mesh(hinh, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uP: { value: 0 }, uC: { value: new THREE.Color() } },
    vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform float uP;uniform vec3 uC;void main(){float r=length(q),a=atan(q.x,q.y)/6.28318+.5,v=smoothstep(.7,.76,r)*smoothstep(1.,.94,r);if(v<.01)discard;float d=step(a,uP);gl_FragColor=vec4(mix(vec3(.05,.07,.13),mix(uC,vec3(1.),step(.999,uP)*.5),d),v*mix(.6,1.,d));\n#include <colorspace_fragment>\n}' })); m.renderOrder = 4; m.rotation.x = -Math.PI / 2; m.scale.setScalar(1.75); m.position.set(o.position.x, 1.16, o.position.z - .05); m.visible = false; g.add(m); return m; });
  return {
    g, xep(doi) { L.length = 0; ong.forEach((m, i) => { m.visible = vong[i].visible = false; }); doi.forEach(d => this.them(d)); },
    // Thêm một người ra trận vào chỗ trống kế tiếp
    them(d, mau = '#7fe8dc') { const i = L.length, m = ong[i]; if (!m) return; m.visible = vong[i].visible = true; m.material.uniforms.uM.value = lay(d.id); vong[i].material.uniforms.uC.value.set(mau); vong[i].material.uniforms.uP.value = 0; L.push({ m, id: d.id, kn: d.kn, k: 'nghi', t: i * .7, s: 0, vao: .45 }); },
    mana(ra) { for (const d of ra) if (L[d.i]) vong[d.i].material.uniforms.uP.value = d.nl; },
    // Ra đòn: 'danh' là đòn thường, 'chieu' là kỹ năng; đang tung kỹ năng thì không bị đòn thường ngắt
    ra(i, k) { const p = L[i]; if (!p || k === 'danh' && p.k === 'chieu') return; p.k = k; p.t = 0; if (k === 'chieu') p.s = 1; }, raKn(kn) { this.ra(L.findIndex(p => p.kn === kn), 'chieu'); },
    cho: kn => { const p = L.find(p => p.kn === kn); return p && p.m.position; },
    update(dt, hien) { g.visible = hien; if (!hien) return; for (const p of L) { p.t += dt; const K = KHUNG[p.k]; if (p.k !== 'nghi' && p.t >= K.dai) { p.k = 'nghi'; p.t = 0; } p.s = Math.max(0, p.s - dt * 1.6); const n = KHUNG[p.k]; p.m.material.uniforms.uO.value.set(Math.floor(p.t / n.dai * n.n) % n.n, HANG.indexOf(p.k)); p.m.material.uniforms.uS.value = p.s * .5; p.vao = Math.max(0, p.vao - dt); p.m.scale.setScalar(DAI.rong * TO * (1 + p.s * .12) * (1 - p.vao * 1.6)); p.m.position.y = 1.15 + DAI.tam * TO + p.vao * 6; } }
  };
}
