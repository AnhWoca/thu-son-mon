// Bộ công cụ dựng hình: mọi khối của nhân vật đều sinh ra từ code, không dùng file model.
import * as THREE from 'three';

export const U = { t: { value: 0 }, wind: { value: new THREE.Vector3() }, rim: { value: new THREE.Color('#9fe6ff') } };
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Nội suy mượt qua các mốc [x, y]
export function keys(ps) {
  return x => {
    if (x <= ps[0][0]) return ps[0][1];
    for (let i = 1; i < ps.length; i++) if (x <= ps[i][0]) {
      const a = ps[i - 1], b = ps[i];
      return lerp(a[1], b[1], smooth(a[0], b[0], x));
    }
    return ps[ps.length - 1][1];
  };
}

export function geo(pos, uv, idx, sway, closedSeg, occ) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('sway', new THREE.Float32BufferAttribute(sway || new Array(pos.length / 3).fill(0), 1));
  g.setAttribute('occ', new THREE.Float32BufferAttribute(occ || new Array(pos.length / 3).fill(0), 1)); // độ tối trong khe, nếp gấp
  g.setIndex(idx);
  g.computeVertexNormals();
  if (closedSeg) { // khép đường nối để bóng đổ không bị gãy
    const n = g.attributes.normal, w = closedSeg + 1;
    for (let r = 0; r < n.count / w; r++) {
      const a = r * w, b = a + closedSeg, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return g;
}

// Độ mịn lưới: 1 cho trang xem nhân vật, nhỏ hơn khi vào trận
export const LOD = { k: 1 };
// Lưới tham số: f(u, v) trả về [x, y, z, sway, tối khe]
export function sheet(nu, nv, f, closed) {
  if (nu >= 12) nu = Math.max(10, Math.round(nu * LOD.k)); if (nv >= 12) nv = Math.max(8, Math.round(nv * LOD.k));
  const pos = [], uv = [], idx = [], sw = [], oc = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const p = f(i / nu, j / nv);
    pos.push(p[0], p[1], p[2]); sw.push(p[3] || 0); oc.push(p[4] || 0); uv.push(i / nu, j / nv);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  return geo(pos, uv, idx, sw, closed ? nu : 0, oc);
}

const sp = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
// Nối các lát cắt [y, nửa rộng, sâu trước, sâu sau, lệch z] thành một mặt
export function loft(rows, o = {}) {
  const { seg = 40, nv = 28, a0 = -Math.PI, a1 = Math.PI, n = 2, fold = 0, folds = 9, sway = 0, edge } = o;
  const curve = new THREE.CatmullRomCurve3(rows.map(r => new THREE.Vector3(r[1], r[0], r[2])), false, 'centripetal');
  const back = new THREE.CatmullRomCurve3(rows.map(r => new THREE.Vector3(r[3] ?? r[2], r[0], r[4] || 0)), false, 'centripetal');
  return sheet(seg, nv, (u, v) => {
    const a = lerp(a0, a1, u), A = curve.getPoint(v), B = back.getPoint(v), s = Math.sin(a), c = Math.cos(a);
    const k = 1 + fold * Math.pow(v, 1.5) * (Math.cos(a * folds) * .7 + Math.cos(a * (folds * 2 - 3) + 1) * .3);
    const y = A.y + (edge ? edge(a, v) : 0);
    return [sp(s, n) * Math.max(A.x, 0) * k, y, sp(c, n) * (c > 0 ? A.z : B.x) * k + B.z, sway * v];
  }, a1 - a0 > 6.28);
}

// Lọn tóc, dải lụa: quét một mặt cắt dẹt dọc theo đường cong
export function lock(pts, w, th, o = {}) {
  const { center = [0, .5, 0], ns = 18, nc = 10, sway = 0, s0 = 0, tip = 1, root = .55, peak = .35, flat = false, tp = 1.7, ridge = 0, ridges = 6 } = o;
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), C = new THREE.Vector3(...center);
  const prof = s => s < peak ? lerp(root, 1, Math.sin(s / peak * Math.PI / 2)) : lerp(1, 1 - tip, Math.pow((s - peak) / (1 - peak), tp));
  return sheet(nc, ns, (u, s) => {
    const p = c.getPoint(s), T = c.getTangent(Math.min(s, .999)), O = p.clone().sub(C); if (o.up) O.set(...o.up);
    O.addScaledVector(T, -O.dot(T)).normalize();
    const S = new THREE.Vector3().crossVectors(O, T), a = -u * Math.PI * 2, rd = ridge ? Math.pow(Math.abs(Math.sin(a * ridges / 2 + s * 2.2)), .8) : 1, k = prof(s) * (1 - ridge * (1 - rd) * Math.min(1, s * 4));
    const x = Math.cos(a) * w * k, z = Math.sin(a) * th * (flat ? 1 : Math.sqrt(Math.max(k, 0)));
    p.addScaledVector(S, x).addScaledVector(O, z);
    return [p.x, p.y, p.z, (s0 + (1 - s0) * s) * sway, (o.occ ? o.occ * Math.pow(Math.abs(Math.cos(a)), 5) : 0) + (ridge ? (1 - rd) * .55 : 0)];
  }, true);
}

// Vải: như loft nhưng có nếp gấp không đều, gió thổi lệch, mép vải dày cuộn vào trong
export function cloth(rows, o = {}) {
  const { seg = 160, nv = 44, a0 = -Math.PI, a1 = Math.PI, folds = [], amp = .1, wind = [0, 0], sway = 0, hem = .06, thick = .02, pow = 1.2, edge, wrinkle = 0 } = o;
  const A = new THREE.CatmullRomCurve3(rows.map(r => new THREE.Vector3(r[1], r[0], r[2])), false, 'centripetal'), B = new THREE.CatmullRomCurve3(rows.map(r => new THREE.Vector3(r[3] ?? r[2], r[0], r[4] || 0)), false, 'centripetal');
  const closed = a1 - a0 > 6.28, V = 1.1;
  return sheet(seg, nv, (u, v0) => {
    const raw = v0 * V, v = raw > 1 ? 1 - (raw - 1) * .9 : raw, inn = raw > 1 ? thick * Math.sin(Math.min(1, (raw - 1) / .04) * Math.PI / 2) : 0;
    const a = lerp(a0, a1, u), p = A.getPoint(v), q = B.getPoint(v), s = Math.sin(a), c = Math.cos(a), g = Math.pow(v, pow);
    let f = 0; for (const [c0, w, h, d] of folds) { let x = a - c0 - d * v; x = Math.atan2(Math.sin(x), Math.cos(x)); f += h * Math.exp(-(x / w) * (x / w)); }
    const roll = closed ? 0 : .045 * (Math.exp(-(((u) / .012) ** 2)) + Math.exp(-(((1 - u) / .012) ** 2)));
    const wr = wrinkle ? wrinkle * Math.sin(v * 34 + a * 2.2) * Math.exp(-(((v - .5) / .16) ** 2)) * (.6 + .4 * Math.cos(a)) : 0;
    const k = 1 + amp * g * (f - .45) - roll + wr, rx = Math.max(p.x * k - inn, 0), rz = (c > 0 ? p.z : q.x) * k - inn;
    return [s * rx + wind[0] * v * v * (1 - .35 * c), p.y - hem * f * v * v + (edge ? edge(a, v) : 0), c * rz + q.z + wind[1] * v * v, sway * v, clamp((.75 - f) * 1.1) * g * .9 + (inn ? .5 : 0)];
  }, closed);
}

// Váy bèo: nếp gấp uốn hình chữ S như vải thật, gấu loe ra và cuộn lên, thổi lệch theo gió
export function ruffle(rows, o = {}) {
  const { seg = 220, nv = 44, a0 = -Math.PI, a1 = Math.PI, n = 8, ph = 0, amp = .2, bend = .5, pow = .9, lift = .05, lip = .12, wind = 0, wa = -1.9, thick = .02, sway = 0, irr = .55, edge } = o;
  const A = new THREE.CatmullRomCurve3(rows.map(r => new THREE.Vector3(r[1], r[0], r[2])), false, 'centripetal'), B = new THREE.CatmullRomCurve3(rows.map(r => new THREE.Vector3(r[3] ?? r[2], r[0], 0)), false, 'centripetal');
  return sheet(seg, nv, (u, v0) => {
    const raw = v0 * 1.1, inn = raw > 1, v = inn ? 1 - (raw - 1) * .9 : raw, a = lerp(a0, a1, u), p = A.getPoint(v), q = B.getPoint(v), g = Math.pow(v, pow), g2 = v * v;
    const f = n * a + irr * (Math.sin(a * 2 + ph) + .7 * Math.sin(a * 3 + ph * 2.3)) + ph + .5 * v, C = Math.cos(f), D = .72 + .28 * Math.sin(a * 2 + ph * 1.7), w = Math.max(0, Math.cos(a - wa)) ** 2 * g2;
    const b = a + bend / n * g * Math.sin(2 * f), s = Math.sin(b), c = Math.cos(b), curlUp = smooth(.72, 1, v);
    const roll = a1 - a0 > 6.28 ? 0 : .05 * (Math.exp(-((u / .012) ** 2)) + Math.exp(-(((1 - u) / .012) ** 2)));
    const k = (1 + amp * D * g * C + lip * curlUp * (.55 + .45 * C)) * (1 + wind * w) - roll, t = inn ? thick * Math.sin(Math.min(1, (raw - 1) / .04) * Math.PI / 2) : 0;
    return [s * Math.max(p.x * k - t, 0), p.y + lift * D * g2 * C + wind * .34 * w + .03 * curlUp * C + (edge ? edge(a, v) : 0), c * ((c > 0 ? p.z : q.x) * k - t), sway * v, clamp(.5 - .62 * C) * g * .95 + (inn ? .45 : 0)];
  }, a1 - a0 > 6.28);
}

export function merge(gs) {
  const pos = [], nor = [], uv = [], sw = [], oc = [], idx = []; let b = 0;
  for (const g0 of gs) {
    const g = g0, P = g.attributes.position, N = g.attributes.normal, V = g.attributes.uv, S = g.attributes.sway;
    for (let i = 0; i < P.count; i++) {
      pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i));
      uv.push(V ? V.getX(i) : 0, V ? V.getY(i) : 0); sw.push(S ? S.getX(i) : 0); oc.push(g.attributes.occ ? g.attributes.occ.getX(i) : 0);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + b);
    else for (let i = 0; i < P.count; i++) idx.push(i + b);
    b += P.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('sway', new THREE.Float32BufferAttribute(sw, 1));
  g.setAttribute('occ', new THREE.Float32BufferAttribute(oc, 1)); g.setIndex(idx); return g;
}
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) =>
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s)));

// Tóc và vải đung đưa theo gió, tính ngay trên GPU
const SWAY_HEAD = 'attribute float sway; uniform float uT; uniform vec3 uWind;\n';
const SWAY = `
  float sw = sway*sway;
  transformed += uWind*sw + sw*vec3(sin(uT*2.1+position.y*2.6+position.x*3.)*.075, sin(uT*2.7+position.x*4.)*.03, cos(uT*1.7+position.y*2.2+position.x*2.)*.075);`;

// Chất liệu figure: nhựa mờ bóng nhẹ, phản chiếu đèn studio, khe và nếp gấp tối dần
export function toon(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, map: o.map || null, normalMap: o.normalMap || null, bumpMap: o.bump ? o.map : null, bumpScale: o.bump || 1, roughness: o.rough ?? .58, metalness: o.metal ?? 0, side: o.lining ? THREE.DoubleSide : THREE.FrontSide, emissive: o.emissive || 0, emissiveIntensity: o.ei ?? 1, envMapIntensity: o.env ?? 1 });
  if (o.normalMap) m.normalScale.set(o.ns ?? .6, o.ns ?? .6);
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.t; s.uniforms.uWind = U.wind; s.uniforms.uRim = U.rim;
    if (o.glow) { s.uniforms.uGlow = { value: new THREE.Color(o.glow[0]) }; s.uniforms.uGK = { value: o.glow[1] }; }
    s.uniforms.uRimK = { value: o.rim ?? .22 }; s.uniforms.uLin = { value: new THREE.Color(o.lining || '#000') };
    s.uniforms.uOcc = { value: new THREE.Color(o.occ || '#6f86c4') }; s.uniforms.uTip = { value: new THREE.Color(o.tip || '#000') };
    s.vertexShader = 'attribute float occ; varying float vOcc; varying vec2 vQ;\n' + SWAY_HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOcc=occ; vQ=uv;' + SWAY);
    s.fragmentShader = (o.glow ? 'uniform vec3 uGlow; uniform float uGK, uT;\n' : '') + 'uniform vec3 uRim,uLin,uOcc,uTip; uniform float uRimK; varying float vOcc; varying vec2 vQ;\n' + s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.lining ? 'if(!gl_FrontFacing) diffuseColor.rgb=uLin*1.18;' : '') + (o.tip ? 'diffuseColor.rgb=mix(diffuseColor.rgb,uTip,smoothstep(.45,1.,vQ.y));' : '') + 'diffuseColor.rgb*=mix(vec3(1.),uOcc,clamp(vOcc,0.,1.));')
      .replace('#include <opaque_fragment>', `
        float fr = 1.-clamp(dot(normalize(vViewPosition), normal),0.,1.);
        ${o.face ? `float fl = dot(normal, directionalLights[0].direction); // da: ánh sáng quấn mềm, vùng tối ngả hồng
        outgoingLight = diffuseColor.rgb*mix(vec3(.86,.66,.63),vec3(1.02),smoothstep(-.85,.7,fl)) + totalSpecular*.3;
        outgoingLight += diffuseColor.rgb*vec3(.16,.05,.04)*pow(fr,2.6);` : ''}
        outgoingLight += uRim*uRimK*pow(fr,3.)*(.3+.7*clamp(normal.y*.6+.5,0.,1.));
        ${o.glow ? `// ánh sáng của bộ đồ quý: viền người sáng lên, gấu áo có luồng sáng chảy
        float gau = smoothstep(.45,.95,vQ.y), dong = .55+.45*sin(uT*2.2-vQ.x*38.+vQ.y*9.);
        outgoingLight += uGlow*uGK*(.55*pow(fr,2.2)+gau*(.1+.34*dong*dong));` : ''}
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'fig' + !!o.lining + !!o.face + !!o.tip + !!o.glow;
  return m;
}
// Vân sợi tóc: normal map gồm các rãnh dọc ngẫu nhiên
export function strands(rep) {
  const N = 512, h = new Float32Array(N), d = new Uint8Array(N * 4); let sd = 7; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 70; k++) { const c = R() * N, w = 2 + R() * 9, a = .4 + R(); for (let i = -30; i < 30; i++) h[(Math.round(c) + i + N) % N] += a * Math.exp(-((i / w) ** 2)); }
  for (let i = 0; i < N; i++) { const g = (h[(i + 1) % N] - h[(i + N - 1) % N]) * 1.6, l = Math.hypot(g, 1); d.set([127.5 - 127.5 * g / l, 127.5, 127.5 + 127.5 / l, 255], i * 4); }
  const t = new THREE.DataTexture(d, N, 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, 1); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export const INK = false; // bật lại nếu muốn quay về nét viền kiểu anime
const inks = {};
export function ink(color = '#1a2140', w = .011) {
  return inks[color + w] ||= (() => {
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
    m.onBeforeCompile = s => {
      s.uniforms.uT = U.t; s.uniforms.uWind = U.wind; s.uniforms.uW = { value: w };
      s.vertexShader = SWAY_HEAD + 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + SWAY + '\ntransformed += normal*uW;');
    };
    m.customProgramCacheKey = () => 'ink'; return m;
  })();
}
// Thêm khối cùng nét viền mực vào nhóm cha
export function put(parent, g, m, o = {}) {
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.receive !== false;
  if (INK && o.ink !== false) { const e = new THREE.Mesh(g, ink(o.ink, o.w)); e.frustumCulled = false; e.userData.ink = true; mesh.add(e); }
  parent.add(mesh); return mesh;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t;
}
