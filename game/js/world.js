// Nền trời, biển mây, núi đá, phi kiếm, hào quang.
import * as THREE from 'three';
import { U, lerp, clamp, smooth, loft, sheet, merge, at, lock, toon, put, canvasTex } from './kit.js';
import { createSword } from './sword.js';

const NOISE = `
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}`;
export const T = { col: { value: new THREE.Color('#57d8ff') }, pow: { value: 1 }, sky: { value: new THREE.Color('#57d8ff') } };

export function createWorld(scene) {
  const g = new THREE.Group(); scene.add(g);
  // Trời
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uT: U.t, uC: T.sky },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + `varying vec3 d;uniform float uT;uniform vec3 uC;void main(){vec3 n=normalize(d);float y=n.y;
      vec3 c=mix(vec3(.50,.73,.92),vec3(.15,.35,.68),smoothstep(-.12,.38,y)); c=mix(c,vec3(.05,.13,.38),smoothstep(.3,.95,y));
      float w=smoothstep(-.35,.35,n.z), yy=y*7.5+uT*.42; // mây nền trôi xuống; trộn hai hướng để không lộ đường nối
      vec2 p=vec2(atan(n.x,n.z)*2.2,yy), q=vec2(atan(-n.x,-n.z)*2.2+17.,yy); float f=mix(fbm(q+fbm(q*1.7)*.8),fbm(p+fbm(p*1.7)*.8),w);
      c=mix(c,vec3(.86,.94,1.),smoothstep(.5,.82,f)*.55*(1.-smoothstep(.35,.9,y)));
      float s=max(dot(n,normalize(vec3(-.45,.42,-.8))),0.); c+=vec3(1.,.93,.78)*(pow(s,14.)*.32+pow(s,220.)*.9); c=mix(c,c*(.75+uC*.5),.28);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`.replace('gl_FragColor=vec4(c,1.);', 'gl_FragColor=vec4(pow(c,vec3(2.2)),1.);')
  })); sky.renderOrder = -10; g.add(sky);

  // Tiên đảo lơ lửng, chìm dần xuống khi nhân vật bay lên
  const rockM = () => new THREE.ShaderMaterial({ transparent: true, uniforms: { uA: { value: 1 } },
    vertexShader: 'varying vec3 n,w,o;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: NOISE + `varying vec3 n,w,o;uniform float uA;void main(){vec3 N=normalize(n);float l=smoothstep(-.15,.25,dot(N,normalize(vec3(-.5,.6,.5)))+(ns(o.xy*1.6+o.z)-.5)*.35);
      vec3 c=mix(vec3(.20,.24,.44),vec3(.62,.64,.76),l); float gr=smoothstep(.3,.5,N.y+(ns(o.xz*2.5)-.5)*.4); c=mix(c,mix(vec3(.08,.36,.33),vec3(.36,.72,.42),l),gr);
      float f=clamp(length(w.xz)/60.,0.,.5); c=mix(c,vec3(.55,.74,.94),f); c=mix(vec3(.62,.80,.97),c,smoothstep(-4.2,.0,o.y));
      gl_FragColor=vec4(pow(c,vec3(2.2)),uA);
      #include <colorspace_fragment>
      }`
  });
  const TOP = 11, LOW = -10, isles = [[-4.6, -14, .95, 1, 2.5], [5.4, -17, 1.25, 2, -2], [1.5, -27, 1.6, 3, 7], [-8, -24, 1.5, 4, -6], [15, -9, 1.2, 5, 5], [-15, 4, 1.2, 6, 0], [10, 13, 1.1, 7, 4], [-5, 17, 1.2, 8, -4], [17, 5, 1.3, 9, 8]].map(([x, z, r, k, y]) => {
    const c = loft([[1.05, .02, .02], [1, .3, .3], [.7, .62, .6], [.36, .95, .9], [.12, 1.05, 1], [-.12, .92, .9], [-.7, .62, .6], [-1.5, .34, .32], [-2.3, .12, .12], [-2.7, .01, .01]].map(q => q.map(v => v * r)), { seg: 44, nv: 40 }), p = c.attributes.position;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i) / r, Z = p.getZ(i), a = Math.atan2(X, Z), q = 1 + .16 * Math.sin(a * 2 + k) + .1 * Math.sin(a * 5 + k * 2 - Y * 1.3) + (Y < 0 ? .12 * Math.sin(a * 9 + k + Y * 2) : 0); p.setX(i, X * q); p.setZ(i, Z * q); p.setY(i, (Y + (Y > .3 ? .16 * Math.sin(a * 3 + k) * (1.05 - Y) : 0)) * r); }
    c.computeVertexNormals(); const m = new THREE.Mesh(c, rockM()); m.position.set(x, y, z); m.renderOrder = -4; g.add(m); return m;
  });

  // Biển mây và các cụm mây bay ngang
  const sea = new THREE.Mesh(new THREE.CircleGeometry(48, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: U.t },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + `varying vec2 p;uniform float uT;void main(){vec2 q=p*.13+vec2(0.,uT*.05);float a=fbm(q+fbm(q*1.6)*.9),b=fbm(q+vec2(-.16,.13)+fbm(q*1.6)*.9);
      vec3 c=mix(vec3(.30,.52,.82),vec3(.93,.97,1.),smoothstep(.3,.68,a+(a-b)*1.5)); float r=length(p); c=mix(c,vec3(.66,.83,.96),smoothstep(14.,46.,r));
      gl_FragColor=vec4(pow(c,vec3(2.2)),(1.-smoothstep(38.,48.,r)));
      #include <colorspace_fragment>
      }`
  })); sea.rotation.x = -Math.PI / 2; sea.position.y = -6.5; sea.renderOrder = -6; g.add(sea);
  const puffT = canvasTex(512, 256, (c, W, H) => { let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647, blob = (x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.55, `rgba(${col},${a * .75})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(0, 0, W, H); };
    const pts = [...Array(34)].map(() => { const u = R(), e = Math.sin(u * Math.PI); return [80 + u * 352, 182 - R() * 92 * e, 24 + 40 * e * (.5 + R() * .5)]; }); // đáy xanh, đỉnh trắng nắng
    for (const [x, y, r] of pts) blob(x, y + 12, r, '168,200,240', .5); for (const [x, y, r] of pts) blob(x - 4, y - 6, r * .82, '255,255,255', .5); });
  puffT.flipY = true; puffT.needsUpdate = true;
  // Mây lướt xuống: càng gần càng nhanh. Vệt gió mảnh cho cảm giác tốc độ
  const puffs = [], R0 = i => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1, sprite = (map, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })); Object.assign(m.userData, o); g.add(m); return m; };
  for (let i = 0; i < 34; i++) { const near = i < 14, a = i * 2.4, r = near ? 3 + R0(i) * 2.6 : 8 + R0(i) * 14, s = near ? 1.7 + R0(i + 50) * 1.6 : 4.5 + R0(i + 50) * 5, m = sprite(puffT, { r, v: near ? 2.6 + R0(i + 9) * 1.3 : 1.3 - r * .03, o: near ? .8 : .95, top: near ? 5.5 : 9, low: near ? -4.5 : -9 }); m.position.set(Math.sin(a) * r, lerp(m.userData.low, m.userData.top, R0(i + 99)), Math.cos(a) * r); m.scale.set(s * 2, s, 1); m.renderOrder = near ? 1 : -3; puffs.push(m); }
  const lineT = canvasTex(8, 128, c => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.8, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(2, 0, 4, 128); }); lineT.flipY = true; lineT.needsUpdate = true;
  for (let i = 0; i < 22; i++) { const a = i * 2.4 + 1, r = 1.7 + R0(i + 7) * 3, m = sprite(lineT, { r, v: 8 + R0(i) * 5, o: .5, top: 5.5, low: -4.5 }); m.position.set(Math.sin(a) * r, -4.5 + R0(i + 31) * 10, Math.cos(a) * r); m.scale.set(.028, .9 + R0(i + 3) * 1.1, 1); m.renderOrder = 1; puffs.push(m); }
  const slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? .25 : 1;
  let calm = 0;
  return { update(dt, cam, sit) {
    calm = lerp(calm, sit ? 1 : 0, 1 - Math.exp(-dt * 2)); dt *= 1 - .86 * calm; // ngồi thiền thì trời mây lững lờ
    const L = Math.hypot(cam.position.x, cam.position.z) || 1;
    for (const p of puffs) { const u = p.userData; p.position.y -= dt * u.v * slow; if (p.position.y < u.low) { p.position.y += u.top - u.low; }
      const d = (p.position.x * cam.position.x + p.position.z * cam.position.z) / L, front = 1 - smooth(-1.4, -.4, d); // d: gần máy quay hơn nhân vật bao nhiêu. Mây chỉ ở phía sau, không bao giờ che nhân vật, dù máy quay lùi xa tới đâu
      p.material.opacity = u.o * front * smooth(u.low, u.low + 1.8, p.position.y) * (1 - smooth(u.top - 1.8, u.top, p.position.y)); }
    for (const m of isles) { m.position.y -= dt * .62 * slow; if (m.position.y < LOW) m.position.y += TOP - LOW; m.material.uniforms.uA.value = smooth(LOW, LOW + 3, m.position.y) * (1 - smooth(TOP - 3, TOP, m.position.y)); }
  } };
}

export function createFx(scene, hero) {
  const soft = { transparent: true, depthWrite: false }; // trộn thường để màu không bị cháy trắng trên nền mây
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const root = new THREE.Group(); scene.add(root);
  const glow = canvasTex(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
  // Kiếm lớn dưới chân
  const big = new THREE.Group(); root.add(big); big.rotation.y = -.1; const BIG = {}, FLY = {};
  const mount = D => { // kiếm lớn nằm ngang dưới chân, dải khí uốn bên dưới
    const g = new THREE.Group(), s = createSword(D); s.scale.set(4.4, 2.0, 2.4); s.rotation.z = -Math.PI / 2; s.position.x = -.74; const fl = new THREE.Group(); fl.rotation.x = -Math.PI / 2; fl.add(s); g.add(fl); // lưỡi nằm phẳng 90 độ, chân đứng trên mặt kiếm
    const qi = toon(D.sword.qi, { rough: .25, emissive: D.sword.qi, ei: .25, rim: .5 }); qi.transparent = true; qi.opacity = .42; qi.depthWrite = false; qi.side = THREE.DoubleSide;
    const lk = (p, w) => lock(p, w, .012, { flat: true, up: [0, .3, 1], root: .25, peak: .4, tip: .9, ns: 60, sway: .5, s0: -.2 }); const m = put(g, merge([lk([[-.72, -.1, .05], [-.6, -.3, .06], [-.3, -.36, .06], [0, -.26, .05], [.3, -.36, .04], [.62, -.3, .05], [.86, -.16, .05], [.98, -.2, .05], [.94, -.28, .05], [.86, -.26, .05]], .06), lk([[.05, -.28, .05], [.2, -.4, .06], [.34, -.44, .06], [.3, -.36, .05]], .03), lk([[-.5, -.12, -.08], [-.2, -.26, -.1], [.2, -.2, -.1], [.6, -.32, -.09], [1.1, -.24, -.08], [1.3, -.34, -.08]], .04)]), qi, { cast: false, receive: false }); m.renderOrder = 2;
    return g; };
  const bg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, ...add, opacity: .35 })); bg.scale.set(4.2, 1.1, 1); bg.position.y = -.2; root.add(bg);

  // Trận pháp
  const ringT = canvasTex(1024, 1024, c => {
    c.translate(512, 512); c.strokeStyle = c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 14;
    const ci = (r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
    ci(484, 7); ci(462, 3); ci(372, 5); ci(230, 4); ci(150, 3); c.lineWidth = 4;
    for (let k = 0; k < 2; k++) { c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + k * Math.PI / 4; c.lineTo(Math.cos(a) * 372, Math.sin(a) * 372); } c.closePath(); c.stroke(); }
    const tri = [7, 3, 5, 1, 0, 4, 2, 6]; // bát quái
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); for (let l = 0; l < 3; l++) { const y = -444 + l * 22; if (tri[i] >> l & 1) c.fillRect(-46, y, 92, 10); else { c.fillRect(-46, y, 38, 10); c.fillRect(8, y, 38, 10); } } c.restore(); }
    for (let i = 0; i < 48; i++) { c.save(); c.rotate(i * Math.PI / 24); c.fillRect(-1.5, -230, 3, i % 4 ? 14 : 34); c.restore(); }
  });
  const ringM = new THREE.MeshBasicMaterial({ map: ringT, ...soft, side: THREE.DoubleSide, opacity: .9 }), ring = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), ringM); ring.rotation.x = -Math.PI / 2; ring.position.y = -.3; root.add(ring);
  const wave = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 64), new THREE.MeshBasicMaterial({ ...add, side: THREE.DoubleSide })); wave.rotation.x = -Math.PI / 2; wave.visible = false; root.add(wave);

  // Hào quang bốc lên quanh người
  const shells = [[.8, 3, 1], [1.05, 2.3, -1.4]].map(([r, h, sp]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r, h, 48, 24, true), new THREE.ShaderMaterial({ ...soft, side: THREE.DoubleSide, uniforms: { uT: U.t, uC: T.col, uP: T.pow, uS: { value: sp } },
      vertexShader: 'uniform float uT;varying vec2 q;varying vec3 n,v;void main(){q=uv;vec3 p=position;p.xz*=1.+.12*sin(uv.y*5.-uT*3.+atan(p.x,p.z)*3.)*uv.y;n=normalize(normalMatrix*normal);vec4 w=modelViewMatrix*vec4(p,1.);v=-normalize(w.xyz);gl_Position=projectionMatrix*w;}',
      fragmentShader: NOISE + `varying vec2 q;varying vec3 n,v;uniform float uT,uP,uS;uniform vec3 uC;void main(){float a=q.x*6.28318;vec2 p=vec2(cos(a),sin(a))*2.2;
        float f=fbm(vec2(p.x+p.y*1.7+uS*uT*.15,q.y*1.5-uT*1.15)+p*.6); float l=smoothstep(.42+q.y*.32,.78+q.y*.1,f); float e=pow(1.-abs(dot(normalize(n),v)),1.6);
        float k=l*(.18+e*1.0)*(1.-smoothstep(.45,1.,q.y))*smoothstep(0.,.1,q.y); gl_FragColor=vec4(mix(uC,vec3(1.),k*.5),min(k*.8*uP,.8));
        #include <colorspace_fragment>
        }` }));
    m.position.y = h / 2 - .3; m.renderOrder = 5; root.add(m); return m;
  });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, ...add, opacity: .22 })); halo.position.set(0, 1.5, -.9); halo.scale.set(4.6, 5, 1); halo.renderOrder = -1; root.add(halo);

  // Đốm linh khí
  const N = 70, pp = new Float32Array(N * 3), ps = new Float32Array(N), seed = [...Array(N)].map((_, i) => [i * 2.399, .5 + (i * 37 % 100) / 70, (i * 61 % 100) / 100, .22 + (i * 17 % 10) / 26]);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('a', new THREE.BufferAttribute(ps, 1));
  const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ ...soft, uniforms: { uC: T.col, uM: { value: glow }, uD: { value: 1 } }, vertexShader: 'attribute float a;varying float k;uniform float uD;void main(){k=a;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=uD*(90.+120.*a)/-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform sampler2D uM;uniform vec3 uC;varying float k;void main(){float t=texture2D(uM,gl_PointCoord).a;gl_FragColor=vec4(mix(uC,vec3(1.),t*t*.8),min(1.,t*k*1.5));\n#include <colorspace_fragment>\n}' })); pts.frustumCulled = false; root.add(pts);

  // Bệ đá đài sen để ngồi thiền
  const dais = new THREE.Group(); root.add(dais); dais.visible = false;
  const stone = toon('#8f9dbd', { rough: .7, occ: '#4d5a86' }), petalM = toon('#dff1ff', { rough: .45, tip: '#ff9fc4', occ: '#7fa0dc', lining: '#c4dcf6' }), jadeM = toon('#8fe3cc', { rough: .3, emissive: '#0d6b50', ei: .35 });
  put(dais, loft([[.35, .01, .01], [.35, .86, .86], [.335, .9, .9], [.29, .9, .9], [.27, .84, .84], [.2, .8, .8], [.05, .66, .66], [-.02, .7, .7], [-.05, .78, .78], [-.13, .78, .78], [-.15, .7, .7], [-.3, .4, .4], [-.42, .02, .02]], { seg: 72, nv: 90 }), stone);
  put(dais, at(new THREE.TorusGeometry(.885, .014, 10, 96), 0, .312, 0, Math.PI / 2), toon('#d9b56a', { rough: .3, metal: .6, emissive: '#7a4a00', ei: .4 }), { cast: false });
  const petal = (a, len, w, y, r, tilt) => { const c = Math.cos(a), s = Math.sin(a); return sheet(12, 16, (u, v) => { const k = Math.pow(Math.sin(Math.PI * Math.min(1, v * .86 + .14)), .75) * (v > .98 ? .15 : 1), x = (u - .5) * 2 * w * k, d = r + len * v * (1 - .25 * v * tilt), h = y + len * tilt * v * v * .75 - .02 * v + .09 * (x / w) ** 2 * w * 3; return [c * d - s * x, h, s * d + c * x, 0, .55 * (1 - v) * (1 - v) + .15 * Math.abs(u - .5)]; }); };
  put(dais, merge([...Array(12)].map((_, i) => petal(i * Math.PI / 6, .5, .23, .06, .66, .95)).concat([...Array(12)].map((_, i) => petal((i + .5) * Math.PI / 6, .66, .26, -.04, .62, .5)))), petalM, { cast: false });
  put(dais, merge([...Array(8)].map((_, i) => at(new THREE.SphereGeometry(.035, 14, 10), Math.sin(i * Math.PI / 4) * .785, -.09, Math.cos(i * Math.PI / 4) * .785, 0, 0, 0, [1, 1, 1]))), jadeM, { cast: false });
  // Linh cầu tụ trước đan điền, vòng trận sau lưng, cột sáng khi đột phá
  const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, ...soft })), core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, ...soft })); orb.renderOrder = 7; core.renderOrder = 8; root.add(orb, core);
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), new THREE.MeshBasicMaterial({ map: ringT, ...soft, side: THREE.DoubleSide, opacity: .75 })); disc.position.set(0, 1.3, -1.12); root.add(disc);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 7, 48, 1, true), new THREE.ShaderMaterial({ ...soft, side: THREE.DoubleSide, uniforms: { uC: T.col, uK: { value: 0 }, uT: U.t }, vertexShader: 'varying vec2 q;varying vec3 n,v;void main(){q=uv;n=normalize(normalMatrix*normal);vec4 w=modelViewMatrix*vec4(position,1.);v=-normalize(w.xyz);gl_Position=projectionMatrix*w;}',
    fragmentShader: NOISE + 'varying vec2 q;varying vec3 n,v;uniform vec3 uC;uniform float uK,uT;void main(){float e=1.-abs(dot(normalize(n),v)),s=ns(vec2(q.x*60.,q.y*3.-uT*5.));float k=uK*(1.-q.y)*(.12+pow(e,2.)*.75)*(.5+.8*s);gl_FragColor=vec4(mix(uC,vec3(1.),e*.6),min(k,.85));\n#include <colorspace_fragment>\n}' })); beam.position.y = 3.2; beam.renderOrder = 6; root.add(beam);
  let gather = 0, boom = 0;

  // Phi kiếm hộ thể và vệt kiếm
  const K = 8, H = 22, SAU = .8, fly = []; // SAU: vòng kiếm cách lưng bao xa
  for (let i = 0; i < K; i++) {
    const o = new THREE.Group(); o.scale.setScalar(.46); scene.add(o);
    const g = new THREE.BufferGeometry(), idx = []; for (let j = 0; j < H - 1; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const pos = new Float32Array(H * 6), al = new Float32Array(H * 2); for (let j = 0; j < H; j++) al[j * 2] = al[j * 2 + 1] = Math.pow(1 - j / (H - 1), 1.5);
    const sd = new Float32Array(H * 2); for (let j = 0; j < H; j++) sd[j * 2] = -1, sd[j * 2 + 1] = 1;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.BufferAttribute(al, 1)); g.setAttribute('s', new THREE.BufferAttribute(sd, 1)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...soft, side: THREE.DoubleSide, uniforms: { uC: T.col, uK: { value: 0 } }, vertexShader: 'attribute float a,s;varying float k,q;void main(){k=a;q=s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 uC;uniform float uK;varying float k,q;void main(){float e=1.-abs(q);gl_FragColor=vec4(mix(uC,vec3(1.),smoothstep(.55,.95,e)*k),k*smoothstep(0.,.8,e)*uK);\n#include <colorspace_fragment>\n}' }));
    m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
    fly.push({ o, m, pos, hist: null, p: new THREE.Vector3(), q: new THREE.Quaternion() });
  }
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), Yv = new THREE.Vector3(0, 1, 0), q0 = new THREE.Quaternion(), e0 = new THREE.Euler();
  const orbit = (out, i, w) => { const a = i / K * Math.PI * 2 + w * Math.PI * 5, r = 1.0 + .42 * Math.sin(w * Math.PI); return out.set(Math.sin(a) * r, 1.25 + .85 * Math.sin(a * 1.0 + i * .8) * (.4 + .6 * w) , Math.cos(a) * r); };
  let waveT = -1, prev = -1, fill = 0, fl = 0;
  const setHero = h => { hero = h; const D = h.look, ma = D.id + (D.sword.ma || ''); BIG[ma] ||= mount(D); big.clear(); big.add(BIG[ma]); FLY[ma] ||= fly.map(() => createSword(D, true)); fly.forEach((f, i) => { f.o.clear(); f.o.add(FLY[ma][i]); }); }; setHero(hero);
  return {
    pts, ring, dais, setHero,
    pulse() { gather = 1; }, burst() { boom = 1; waveT = 0; T.pow.value = 4; },
    set filled(v) { fill = v; },
    update(dt, t, cam) {
      const q = hero.attackTime, by = hero.group.position.y + hero.body.position.y;
      const A = q < 0 ? 0 : smooth(0, .16, q) * (1 - smooth(.28, .4, q)), B = q < 0 ? 0 : smooth(.28, .4, q) * (1 - smooth(.8, 1, q));
      if (q >= .3 && prev < .3 && q > 0) waveT = 0; prev = q;
      T.pow.value = lerp(T.pow.value, 1 + (A + B) * .9, 1 - Math.exp(-dt * 6));
      ring.rotation.z = t * .22 + B * 1.5; const rs = 1 + .03 * Math.sin(t * 2) + (A + B) * .14; ring.scale.set(rs, rs, 1);
      big.position.y = hero.body.position.y - .05 - .036; big.rotation.z = .02 + .015 * Math.sin(t * 1.1);
     
      const sit = hero.sitting; dais.visible = orb.visible = core.visible = disc.visible = sit; big.visible = bg.visible = !sit; ring.position.y = sit ? -.5 : -.62;
      gather = Math.max(0, gather - dt * 1.6); boom = Math.max(0, boom - dt / 2.2); fl = lerp(fl, fill, 1 - Math.exp(-dt * 5));
      if (sit) { const oy = 1.02 + hero.body.position.y + .1 + .015 * Math.sin(t * 1.6), k = (.2 + .3 * fl) * (1 + .12 * Math.sin(t * 3.1) + gather * .5 + boom * 1.6); orb.position.set(0, oy, .62); core.position.copy(orb.position); orb.scale.setScalar(k * 1.9); core.scale.setScalar(k * .75); orb.material.color.copy(T.col.value); orb.material.opacity = .85;
        disc.rotation.z = -t * .16; disc.scale.setScalar(1 + .02 * Math.sin(t * 1.3) + boom * .35); disc.material.color.copy(T.col.value); disc.material.opacity = .22 + .53 * smooth(-.1, .5, cam.position.z / cam.position.length()); }
      beam.visible = sit && boom > 0; beam.material.uniforms.uK.value = Math.sin(Math.PI * Math.pow(boom, .7)) * 1.4;
      halo.material.color.copy(T.col.value); v0.set(-cam.position.x, 0, -cam.position.z).setLength(1.7); halo.position.set(v0.x, 1.5, v0.z); // luôn nằm sau lưng so với người xem
      bg.material.color.copy(T.col.value); ringM.color.copy(T.col.value);
      if (waveT >= 0) { waveT += dt * 1.5; wave.visible = waveT < 1; const s = .4 + 3.2 * (1 - (1 - waveT) ** 3); wave.scale.set(s, s, 1); wave.position.y = .5; wave.material.color.copy(T.col.value); wave.material.opacity = Math.max(0, 1 - waveT) * .8; if (waveT >= 1) waveT = -1; }
      fly.forEach((f, i) => {
        const a = i / K * Math.PI * 2 + t * .28 + Math.PI / K; // vòng kiếm sau lưng
        v0.set(Math.sin(a) * 1.0, 1.6 + Math.cos(a) * 1.0 + by, -SAU); q0.setFromEuler(e0.set(0, 0, -a));
        const a2 = i / K * Math.PI * 2 + t * 3.4; v1.set(Math.sin(a2) * .62, 2.55 + by, Math.cos(a2) * .62);
        f.p.copy(v0).lerp(v1, A);
        f.q.copy(q0).slerp(q0.identity(), A);
        if (B > 0) { const w = clamp((q - .28) / .72); orbit(v1, i, w); f.p.lerp(v1, B); orbit(v2, i, w + .012).sub(v1).normalize(); q0.setFromUnitVectors(Yv, v2); f.q.slerp(q0, B); }
        f.o.position.copy(f.p); f.o.quaternion.copy(f.q);
        v1.set(0, .35, 0).applyQuaternion(f.q).add(f.p);
        if (!f.hist) f.hist = [...Array(H)].map(() => v1.clone()); const h = f.hist; h.unshift(h.pop().copy(v1));
        for (let j = 0; j < H; j++) { const c = h[j], n = h[Math.min(j + 1, H - 1)], m = h[Math.max(j - 1, 0)]; v0.copy(m).sub(n); v2.copy(cam.position).sub(c); v0.cross(v2).normalize().multiplyScalar(.075 * (1 - j / H * .7)); f.pos.set([c.x - v0.x, c.y - v0.y, c.z - v0.z, c.x + v0.x, c.y + v0.y, c.z + v0.z], j * 6); }
        f.m.geometry.attributes.position.needsUpdate = true; f.m.material.uniforms.uK.value = .12 + .88 * clamp(A * .6 + B);
      });
      if (hero.sitting) for (let i = 0; i < N; i++) { const [a, r, o, s] = seed[i], k = (o + t * s * .6) % 1, e = 1 - k, R = .12 + (1.1 + r) * Math.pow(e, 1.3), b = a + k * 3.2, y0 = .1 + o * 2.6, y = lerp(y0, 1.1 + hero.body.position.y, smooth(0, 1, k)); // linh khí xoáy vào đan điền
        pp[i * 3] = Math.sin(b) * R; pp[i * 3 + 1] = y; pp[i * 3 + 2] = Math.cos(b) * R + .62 * k; ps[i] = Math.sin(k * Math.PI) * (.5 + .5 * o + gather * .8); if (pp[i * 3] * cam.position.x + pp[i * 3 + 2] * cam.position.z > 0) ps[i] *= smooth(.35, .6, Math.abs(y - 1.6)); }
      else for (let i = 0; i < N; i++) { const [a, r, o, s] = seed[i], k = (o + t * s * .55) % 1, b = a + t * .5 * (i % 2 ? 1 : -1); pp[i * 3] = Math.sin(b) * r; pp[i * 3 + 1] = -.3 + k * 3.3; pp[i * 3 + 2] = Math.cos(b) * r; ps[i] = Math.sin(k * Math.PI) * (.45 + .55 * o);
        if (pp[i * 3] * cam.position.x + pp[i * 3 + 2] * cam.position.z > 0) ps[i] *= smooth(.55, .85, Math.abs(pp[i * 3 + 1] - 1.95)); } // không để đốm sáng che mặt
      pg.attributes.position.needsUpdate = pg.attributes.a.needsUpdate = true;
    }
  };
}
