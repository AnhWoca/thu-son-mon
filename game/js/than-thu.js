// Thần thú đi theo nhân vật: mô hình 3D bay lượn quanh người (thu-bay.js, mau-thu-bay.js). Ảnh nhỏ và bóng trong chiêu chụp sẵn bằng kiem-tra/ve-than-thu.mjs. Luật ra chiêu ở sim-thu.js, số ở THU (tran-so-lieu.js).
import * as THREE from 'three';
export const DAI_THU = { o: 192, cot: 12, rong: 4.3, tam: 1.2 }, KHUNG_THU = { nghi: { n: 12, dai: 1.9 }, chieu: { n: 12 } }; // nghi chạy tới rồi chạy lui nên không giật; chieu dài bằng chiêu của từng con
// c: màu sáng, dam: màu đậm, bay: cao thêm khi con vật biết bay, chieu: số giây của động tác
export const THU_HINH = { tho: { c: '#7fd0ff', dam: '#2a7fd8', chieu: 1.1 }, rua: { c: '#5ff5c8', dam: '#0f9a7a', chieu: 1.2 }, ho: { c: '#e08aff', dam: '#8a2fd0', chieu: 1.2 }, bach: { c: '#8fc4ff', dam: '#2f62e0', chieu: 1 }, tuoc: { c: '#ff6a2a', dam: '#c8200c', chieu: 1.2, bay: .3 }, long: { c: '#7dff9a', dam: '#1f9a4a', chieu: 1.3, bay: .3 } };
export const anhThu = ma => `./tranh/than-thu/${ma}.webp`, daiThu = ma => `./tranh/than-thu/${ma}-tran.webp`;
const nap = new THREE.TextureLoader(), kho = {}, lay = u => kho[u] ||= (() => { const m = nap.load(u); m.colorSpace = THREE.SRGBColorSpace; return m; })();
// Một tấm hình lấy đúng một khung trên dải. to: tô về một màu, để làm bóng lướt của chiêu
export const tamThu = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uM: { value: null }, uO: { value: new THREE.Vector2() }, uS: { value: 0 }, uC: { value: new THREE.Color() }, uK: { value: 0 }, uA: { value: 1 } },
  vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D uM;uniform vec2 uO;uniform vec3 uC;uniform float uS,uK,uA;varying vec2 q;void main(){vec2 u=clamp(q,.004,.996);vec4 c=texture2D(uM,vec2((uO.x+u.x)/${DAI_THU.cot}.,1.-(uO.y+1.-u.y)/2.));if(c.a<.02)discard;vec3 k=mix(c.rgb,mix(uC,vec3(1.),dot(c.rgb,vec3(.3,.5,.2))*.75),uK);gl_FragColor=vec4(k*(1.+uS),c.a*uA);\n#include <colorspace_fragment>\n}` })); m.rotation.x = -55 * Math.PI / 180; m.visible = false; return m; };
export function createThanThu(scene) {
  const b = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), new THREE.MeshBasicMaterial({ color: '#1a2440', transparent: true, opacity: .25, depthWrite: false })), cho = new THREE.Vector3(); b.rotation.x = -Math.PI / 2; b.renderOrder = 4; b.visible = false; scene.add(b);
  let ma = null, sang = 0, bay = null; const nap = async () => { if (!bay) { const { createThuBay } = await import('./thu-bay.js'); bay ||= createThuBay(scene, 'tran'); } bay.dat(ma); };
  return {
    dat(id) { ma = id && THU_HINH[id] ? id : null; sang = 0; b.visible = false; if (ma || bay) nap(); }, ra(e) { sang = 1; bay?.danh(e); }, /* sắp ra chiêu: bay về phía bầy quái */ di(e) { bay?.di(e.m); }, get cho() { return cho; },
    // p: chỗ nhân vật đang đứng. Con vật lượn quanh người; con nào có chiêu đánh thì bay ra bầy quái rồi quay về, Huyền Vũ chỉ thêm khiên nên ở lại
    update(dt, T, p, hien) { b.visible = hien && !!ma && !!bay; if (!bay) return; sang = Math.max(0, sang - dt / 1.2); bay.update(dt, p, b.visible, Math.sin(sang * Math.PI)); cho.copy(bay.cho); b.position.set(cho.x, 1.16, cho.z); }
  };
}
// Bóng của thần thú dùng trong chiêu: cùng dải hình, tô màu sáng của nó
export const bongThu = (tam, ma, k, a, mau = .75) => { const U = tam.material.uniforms; U.uM.value = lay(daiThu(ma)); U.uC.value.set(THU_HINH[ma].c); U.uK.value = mau; U.uA.value = a; U.uO.value.set(Math.min(11, Math.floor(k * 12)), 1); };
