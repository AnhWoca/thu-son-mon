// Thần quang của trang phục: các dải sáng đuổi nhau quanh người trên một quỹ đạo nghiêng (trước thấp, sau cao), kèm quầng sáng thở nhẹ.
// Bộ càng quý thì càng nhiều dải, nhiều hạt và càng rực (bảng BAC). Màu lấy theo bộ, hạt theo món phụ của bộ: sao, cánh hoa, lá, tuyết, tàn lửa.
// Dải luôn quay mặt về máy quay nên nhìn hướng nào cũng mềm. Hai lệnh vẽ, dưới 1.000 tam giác, không cần đèn hay ảnh.
import * as THREE from 'three';
const N = 72;
// dai: số dải, hat: số hạt mỗi dải, sang: độ rực của dải, quang: độ rực của quầng, rong: bề ngang dải
const BAC = [{ dai: 1, hat: 4, sang: .34, quang: 0, rong: .5 }, { dai: 1, hat: 7, sang: .6, quang: .4, rong: .7 }, { dai: 2, hat: 7, sang: .8, quang: .7, rong: .85 }, { dai: 3, hat: 7, sang: .9, quang: .95, rong: .95 }, { dai: 3, hat: 9, sang: 1, quang: 1.25, rong: 1 }];
const HAT = { sao: 0, duong: 0, nguyet: 0, sen: 1, la: 1, tuyet: 2, vu: 3, dan: 3 };
const DUONG = `uniform float t, uY, uD;
  vec3 duong(float a, float id){ float q = step(2.5, id), r = .60 + (1. - q) * .045 * sin(a * 3. + id * 2.1 + t * .5); return vec3(sin(a) * r, uY - .27 * cos(a) + .07 * sin(a) + (1. - q) * .055 * sin(a * 2. + id * 2.1 - t * .7), cos(a) * r); }
  float goc(float u, float id){ return id > 2.5 ? u * 6.28319 : t * .75 + id * 6.28319 / uD - u * 2.25; }`;
const tron = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }; // vừa sáng trên nền tối, vừa còn thấy màu trên nền sáng
// ao: một mục của bảng AO; mau: [đầu dải, thân dải, đuôi dải] khi muốn màu khác (tâm ma)
export function taoDaiSao(y, ao, mau) {
  const B = BAC[ao.sang || 0], DAI = B.dai, m3 = (mau || ao.dai || [ao.sangMau?.[1] || ao.trim || '#fff4d0', ao.sangMau?.[0] || ao.tassel || '#9fd8e8', ao.sangMau ? ao.hem : ao.tassel || '#7fb4d6']).map(c => ({ value: new THREE.Color(c) }));
  const U = { t: { value: 0 }, uY: { value: y }, h: { value: 800 }, uD: { value: DAI }, uS: { value: B.sang }, uQ: { value: B.quang }, uW: { value: B.rong }, uK: { value: HAT[ao.phu] ?? 0 }, m0: m3[0], m1: m3[1], m2: m3[2] }, g = new THREE.Group(), P = [], I = [];
  for (const d of [...Array(DAI).keys(), ...(B.quang ? [3] : [])]) for (let i = 0; i <= N; i++) for (const s of [-1, 1]) { const k = P.length / 3; P.push(i / N, s, d); if (i < N && s < 0) I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I);
  const dai = new THREE.Mesh(G, new THREE.ShaderMaterial({ ...tron, uniforms: U,
    vertexShader: DUONG + `uniform float uW; varying vec3 q; void main(){ float u = position.x, id = position.z, a = goc(u, id), e = id > 2.5 ? .02 : -.02; vec3 p = duong(a, id); vec4 A = modelViewMatrix * vec4(p, 1.), B = modelViewMatrix * vec4(duong(a + e, id), 1.); vec2 d = B.xy / -B.z - A.xy / -A.z; d = length(d) > 1e-6 ? normalize(d) : vec2(1., 0.);
      float s = length(modelViewMatrix[1].xyz), w = id > 2.5 ? .20 + .03 * sin(t * 1.7) : .15 * smoothstep(0., .10, u) * pow(1. - u, .75) * uW + .02; A.xy += vec2(-d.y, d.x) * position.y * w * s; q = vec3(u, position.y, id); gl_Position = projectionMatrix * A; }`,
    fragmentShader: `uniform float t, uS, uQ; uniform vec3 m0, m1, m2; varying vec3 q; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ float v = abs(q.y), u = q.x, m = max(0., 1. - v); vec3 c; float i, a;
        if (q.z > 2.5) { i = pow(m, 2.2) * (.14 + .05 * sin(t * 1.7)) * uQ; c = mix(m2, mix(m1, vec3(1.), .12), m * m); a = i * .9; }
        else { float duoi = pow(1. - u, 1.3) * smoothstep(0., .03, u), loi = exp(-v * v * 90.), quang = pow(m, 2.2); c = mix(m0, m1, smoothstep(0., .30, u)); c = mix(c, m2, smoothstep(.3, .95, u));
          vec2 o = vec2(u * 46. + t * 1.4, q.y * 4. + q.z * 9.), n = floor(o), f = fract(o) - .5; float r = h(n), sao = step(.70, r) * smoothstep(.34, .0, length(f)) * (.5 + .5 * sin(t * 5. + r * 40.)); i = duoi * (quang * .30 + loi * .6) + sao * m * duoi * 1.5; c = mix(c, vec3(1.), clamp(loi * duoi * .8 + sao, 0., 1.)); a = min(1., duoi * (quang * .6 + loi * .75) + sao * m * duoi); i *= uS; a *= uS; }
        gl_FragColor = vec4(c * i, a);\n#include <colorspace_fragment>\n}` }));
  // Hạt: mỗi dải một ngôi sáng lớn dẫn đầu (bộ thường thì không), còn lại rải theo dải, lấp lánh lệch nhịp
  const S = []; for (let i = 0; i < DAI * B.hat; i++) { const d = i % DAI, k = (i / DAI | 0) + (ao.sang ? 0 : 1); S.push(k ? .04 + .8 * ((k * .618 + d * .21) % 1) : .012, k ? Math.sin(i * 7.7) * .09 : 0, d + (k ? .1 + .28 * ((i * .37) % 1) : .9)); }
  const H = new THREE.BufferGeometry(); H.setAttribute('position', new THREE.Float32BufferAttribute(S, 3));
  const sao = new THREE.Points(H, new THREE.ShaderMaterial({ ...tron, uniforms: U,
    vertexShader: DUONG + `uniform float h; varying float k, l, z; void main(){ float id = floor(position.z), c = fract(position.z), a = goc(position.x, id); vec3 p = duong(a, id); p *= 1. + position.y * .3; p.y += position.y; vec4 m = modelViewMatrix * vec4(p, 1.); l = step(.8, c); k = mix(.35 + .65 * pow(.5 + .5 * sin(t * 3.1 + position.x * 60. + id * 2.), 2.), .88 + .12 * sin(t * 4. + id), l); z = t * (.8 + c * 3.) + position.x * 40.; gl_Position = projectionMatrix * m; gl_PointSize = h * projectionMatrix[1][1] * mix(c * .42, .30, l) * length(modelViewMatrix[1].xyz) / -m.z; }`,
    fragmentShader: `uniform float uK, uS; uniform vec3 m0, m1; varying float k, l, z; void main(){ vec2 o = (gl_PointCoord - .5) * 2., q = abs(o); float r = length(q), nhon = pow(max(0., 1. - pow(q.x, .5) - pow(q.y, .5)), 1.) * 5., quang = pow(max(0., 1. - r), 2.6); if (uK > .5 && l < .5) { o = mat2(cos(z), sin(z), -sin(z), cos(z)) * o; if (uK < 1.5) { o.y *= 1. + .6 * sin(z * 1.7); nhon = smoothstep(.10, -.04, abs(o.x) - .30 * (1. - o.y * o.y * 2.4)) * step(abs(o.y), .65); } else if (uK < 2.5) { float g = mod(atan(o.y, o.x) + .5236, 1.0472) - .5236; nhon = smoothstep(.10, .0, abs(sin(g)) * r) * smoothstep(.75, .55, r); } else nhon = smoothstep(.34, .05, r); }
      float i = min(1., nhon) + quang * .16, s = clamp(nhon, 0., 1.); vec3 c = mix(mix(m1, m0, l * .8 + .2), vec3(1., .98, .94), s * (uK > .5 && l < .5 ? .35 : 1.)); float e = k * mix(uS, 1., .35); gl_FragColor = vec4(c * i * e, min(1., s + quang * .3) * e);\n#include <colorspace_fragment>\n}` }));
  dai.frustumCulled = sao.frustumCulled = false; dai.renderOrder = 3; sao.renderOrder = 4; sao.onBeforeRender = R => { U.h.value = R.domElement.height * .5; }; g.name = 'ThanQuang'; g.add(dai, sao);
  return { group: g, chay(t) { U.t.value = t % 1000; }, bo() { g.removeFromParent(); for (const o of [dai, sao]) { o.geometry.dispose(); o.material.dispose(); } } };
}
