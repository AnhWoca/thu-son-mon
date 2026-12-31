// tran-hero.ts
import * as T4 from "three";

// models/bones.ts
import { Bone, Group, Quaternion } from "three";
var BONES = [
  ["root", "", [-0.70711, 0, 0, 0.70711]],
  ["pelvis", "root", [0.79047, 0, 0, 0.6125]],
  ["spine_01", "pelvis", [-0.0647, 0, 0, 0.9979]],
  ["spine_02", "spine_01", [-0.07728, 0, 0, 0.99701]],
  ["spine_03", "spine_02", [-27e-5, 0, 0, 1]],
  ["neck_01", "spine_03", [0.11099, 0, 0, 0.99382]],
  ["Head", "neck_01", [-0.07867, 0, 0, 0.9969]],
  ["clavicle_l", "spine_03", [-0.60402, -0.3451, -0.35672, 0.62355]],
  ["upperarm_l", "clavicle_l", [0.18027, 0.68385, -0.17984, 0.68375]],
  ["lowerarm_l", "upperarm_l", [0.01718, -2e-5, 0, 0.99985]],
  ["hand_l", "lowerarm_l", [-862e-5, 0, 0, 0.99996]],
  ["index_01_l", "hand_l", [0, 0.70711, 0, 0.7071]],
  ["index_02_l", "index_01_l", [0, 0, 0, 1]],
  ["index_03_l", "index_02_l", [0, 0, 0, 1]],
  ["index_04_leaf_l", "index_03_l", [0, 1, 0, 0]],
  ["middle_01_l", "hand_l", [-0.0167, 0.70691, -0.0167, 0.70691]],
  ["middle_02_l", "middle_01_l", [0, 0, 151e-5, 1]],
  ["middle_03_l", "middle_02_l", [0, 0, -113e-5, 1]],
  ["middle_04_leaf_l", "middle_03_l", [0, 1, 0, 0]],
  ["pinky_01_l", "hand_l", [-0.02371, 0.70671, -0.02371, 0.70671]],
  ["pinky_02_l", "pinky_01_l", [0, 0, -83e-5, 1]],
  ["pinky_03_l", "pinky_02_l", [0, 0, 61e-5, 1]],
  ["pinky_04_leaf_l", "pinky_03_l", [0, 1, 0, 0]],
  ["ring_01_l", "hand_l", [-0.01259, 0.707, -0.01259, 0.70699]],
  ["ring_02_l", "ring_01_l", [0, 0, 1e-5, 1]],
  ["ring_03_l", "ring_02_l", [0, 0, -107e-5, 1]],
  ["ring_04_leaf_l", "ring_03_l", [0, 1, 0, 0]],
  ["thumb_01_l", "hand_l", [0.24741, 0.94579, 0.20344, 0.05358]],
  ["thumb_02_l", "thumb_01_l", [-14e-5, -7e-5, 5e-5, 1]],
  ["thumb_03_l", "thumb_02_l", [25e-5, 8e-5, -54e-5, 1]],
  ["thumb_04_leaf_l", "thumb_03_l", [0, 0.50618, 0, 0.86243]],
  ["thigh_l", "pelvis", [0.99248, 0, 0, 0.12237]],
  ["calf_l", "thigh_l", [0.03659, -13e-5, 0, 0.99933]],
  ["foot_l", "calf_l", [-0.52907, -33e-5, 34e-5, 0.84858]],
  ["ball_l", "foot_l", [14e-5, -0.96431, 0.26479, 5e-4]],
  ["ball_leaf_l", "ball_l", [0, 0, 0, 1]]
];
function skeleton() {
  let root2 = new Group(), bones = [], made = /* @__PURE__ */ new Map(), add = (name, above2, turn) => {
    let b = new Bone();
    b.name = name, b.quaternion.copy(turn.normalize()), (made.get(above2) ?? root2).add(b), made.set(name, b), bones.push(b);
  };
  for (let [name, above2, [x, y, z, w]] of BONES)
    add(name, above2, new Quaternion(x, y, z, w)), name.endsWith("_l") && add(name.slice(0, -2) + "_r", above2.endsWith("_l") ? above2.slice(0, -2) + "_r" : above2, new Quaternion(x, -y, -z, w));
  return root2.updateMatrixWorld(!0), { root: root2, bones };
}

// models/figure.ts
import { Vector3 as Vector37 } from "three";

// models/form.ts
import { Vector3 as Vector32 } from "three";

// shim/clay.ts
import { DataTexture, RGBAFormat } from "three";
var task = { wait: async () => {
} }, assets = { texture: (_) => {
  let t = new DataTexture(new Uint8Array(4), 1, 1, RGBAFormat);
  return t.needsUpdate = !0, t;
} };

// models/sculpt.ts
import { BufferGeometry, Float32BufferAttribute, Matrix4, Mesh, Uint16BufferAttribute, Uint32BufferAttribute, Vector2, Vector3 } from "three";
var at = new Vector3(), nor = new Vector3();
function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}
function mix(a, b, t) {
  return a + (b - a) * t;
}
function smoothstep(a, b, v) {
  let t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
var basisX = new Vector3(), basisY = new Vector3(), basisZ = new Vector3();

// models/form.ts
var TAU = Math.PI * 2;
function curve(points, t, closed = !1) {
  let n = points.length, spans = closed ? n : n - 1, x = Math.max(0, Math.min(0.999999, t)) * spans, i = Math.floor(x), f = x - i, p = (k2) => closed ? points[(k2 % n + n) % n] : points[Math.max(0, Math.min(n - 1, k2))], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2), f2 = f * f, f3 = f2 * f, wa = -0.5 * f3 + f2 - 0.5 * f, wb = 1.5 * f3 - 2.5 * f2 + 1, wc = -1.5 * f3 + 2 * f2 + 0.5 * f, wd = 0.5 * f3 - 0.5 * f2;
  return new Vector32(a.x * wa + b.x * wb + c.x * wc + d.x * wd, a.y * wa + b.y * wb + c.y * wc + d.y * wd, a.z * wa + b.z * wb + c.z * wc + d.z * wd);
}
function table(rows, x, column = 1) {
  let n = rows.length;
  if (x <= rows[0][0])
    return rows[0][column];
  if (x >= rows[n - 1][0])
    return rows[n - 1][column];
  let i = 0;
  for (; x > rows[i + 1][0]; )
    i += 1;
  let slope2 = (k2) => {
    let a = Math.max(0, k2 - 1), b = Math.min(n - 1, k2 + 1);
    return (rows[b][column] - rows[a][column]) / Math.max(1e-9, rows[b][0] - rows[a][0]);
  }, h = rows[i + 1][0] - rows[i][0], t = (x - rows[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return rows[i][column] * (2 * t3 - 3 * t2 + 1) + slope2(i) * h * (t3 - 2 * t2 + t) + rows[i + 1][column] * (3 * t2 - 2 * t3) + slope2(i + 1) * h * (t3 - t2);
}
function melt(a, b, k2) {
  let h = Math.max(0, k2 - Math.abs(a - b)) / k2;
  return Math.min(a, b) - h * h * k2 * 0.25;
}
function ball(x, y, z, cx, cy, cz, rx, ry, rz) {
  let a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, l = Math.sqrt(a * a + b * b + c * c), g = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry) + c * c / (rz * rz));
  return g < 1e-9 ? -Math.min(rx, Math.min(ry, rz)) : l * (l - 1) / g;
}
var E = 6e-4;
function slope(f, x, y, z, out2) {
  return out2.set(f(x + E, y, z) - f(x - E, y, z), f(x, y + E, z) - f(x, y - E, z), f(x, y, z + E) - f(x, y, z - E)).normalize();
}

// models/kit.ts
import { Color as Color5, Vector3 as Vector36 } from "three";

// src/player/toon.ts
import { BackSide, UniformsLib, UniformsUtils, Color as Color4, Mesh as Mesh3, ShaderMaterial, SkinnedMesh } from "three";

// src/world/light.ts
import { Color as Color2, Vector3 as Vector33 } from "three";
var KEY = new Vector33(0.34, 0.86, 0.46).normalize(), light = {
  uKey: { value: KEY },
  uKeyTint: { value: new Color2().setRGB(1, 0.985, 0.97) },
  /** What the air of the room does to her: a tint for what is lit and one for what lies in shade. White in the studio; `main.ts` sets the bridge's. */
  uAir: { value: new Color2(1, 1, 1) },
  uDusk: { value: new Color2(1, 1, 1) },
  /** Metres that one unit of outline covers at one metre from the lens. */
  uPixel: { value: 1e-3 }
}, LAMPS = `
vec3 lamplight(vec3 at, vec3 n) {
    vec3 sum = vec3(0.0);
    #if NUM_POINT_LIGHTS > 0
    for (int i = 0; i < NUM_POINT_LIGHTS; i++) {
        vec3 l = pointLights[i].position - at; float d = max(0.25, length(l)), far = max(0.01, pointLights[i].distance);
        float cut = clamp(1.0 - pow(d / far, 4.0), 0.0, 1.0);
        sum += pointLights[i].color * pow(d, -pointLights[i].decay) * cut * cut * (0.4 + 0.6 * max(0.0, dot(n, l / d)));
    }
    #endif
    sum *= 0.13;
    return sum / (1.0 + 0.9 * max(sum.r, max(sum.g, sum.b)));
}
`;

// ao-u.ts
import * as T from "three";
var uAoMau = { value: [...Array(16)].map(() => new T.Color()) }, AO_U = { uAo: { value: 0 }, uAoMau, uVan: { value: 0 }, uSang: { value: 0 }, uSangA: { value: new T.Color() }, uSangB: { value: new T.Color() }, uGio: { value: 0 } };

// src/player/face.ts
import { MathUtils as MathUtils3, Quaternion as Quaternion3, Vector2 as Vector22, Vector3 as Vector35, Vector4 } from "three";

// src/player/tempo.ts
var tempo = { every: 0 };

// mat-mau.ts
import { MathUtils } from "three";
var G = { ngoai: 1, trong: 1, tren: 1, duoi: 1, dinh: 0, duoiMat: 0, khoe: 0, tran: 99, bong: 0, day: 1, canh: 0, trong_: 1, trongY: 0, mi: 1, miCao: 0, hong: 0, long: 1 }, m = (o) => ({ ...G, ...o }), KIEU_MAT = {
  nu: {
    goc: G,
    phuong: m({ ngoai: 1.22, trong: 1.12, tren: 0.66, duoi: 0.62, dinh: 0.25, duoiMat: 85e-4, khoe: -6e-3, day: 1.15, canh: 0.55, trong_: 0.8, trongY: -0.6, miCao: -0.5, hong: 0.55, long: 0 }),
    tron: m({ ngoai: 0.96, trong: 1, tren: 1.36, duoi: 1.2, dinh: -0.05, duoiMat: -75e-4, day: 0.95, canh: -0.35, trong_: 1.2, trongY: 0.6, miCao: 1 }),
    dao: m({ ngoai: 1.1, trong: 1.05, tren: 1.1, duoi: 0.8, duoiMat: -6e-3, khoe: -4e-3, bong: 2.6, day: 0.85, trong_: 1, trongY: 1.4, miCao: 1.2, hong: 1, long: 0 }),
    ho: m({ ngoai: 1.16, trong: 1.1, tren: 0.92, duoi: 0.74, dinh: 0.45, duoiMat: 0.0105, khoe: -0.016, day: 1.5, canh: 1, trong_: 0.88, mi: 0.6, hong: 0.35, long: 0 }),
    lanh: m({ ngoai: 1.12, trong: 1.08, tren: 1, duoi: 0.8, duoiMat: -35e-4, tran: 2.6, day: 1.2, canh: 0.35, trong_: 0.86, trongY: -0.4, miCao: 2.6, mi: 1.3, long: 0 }),
    cup: m({ ngoai: 1.08, trong: 0.98, tren: 1.08, duoi: 1, dinh: -0.28, duoiMat: -0.0165, khoe: 8e-3, day: 0.9, canh: -0.2, trong_: 1.06, miCao: 0.6 })
  },
  nam: {
    goc: G,
    phuong: m({ ngoai: 1.24, trong: 1.14, tren: 0.66, duoi: 0.66, dinh: 0.25, duoiMat: 75e-4, khoe: -7e-3, day: 1.1, canh: 0.6, trong_: 0.8, trongY: -0.4, miCao: -0.4, hong: 0.35 }),
    tron: m({ ngoai: 0.98, trong: 1.02, tren: 1.62, duoi: 1.32, dinh: -0.05, duoiMat: -65e-4, day: 1, canh: -0.35, trong_: 1.2, trongY: 0.8, miCao: 1 }),
    dao: m({ ngoai: 1.18, trong: 1.1, tren: 1.42, duoi: 0.86, duoiMat: -7e-3, khoe: -6e-3, bong: 2.8, day: 0.8, trong_: 1.04, trongY: 1.8, miCao: 1.6, hong: 1 }),
    ho: m({ ngoai: 1.16, trong: 1.12, tren: 1.08, duoi: 0.78, dinh: 0.45, duoiMat: 0.0115, khoe: -0.016, day: 1.5, canh: 0.9, trong_: 0.9, mi: 0.6 }),
    lanh: m({ ngoai: 1.12, trong: 1.1, tren: 1.2, duoi: 0.86, duoiMat: -45e-4, tran: 1.8, day: 1.35, canh: 0.2, trong_: 0.84, trongY: -0.6, miCao: 2.6, mi: 1.3 }),
    cup: m({ ngoai: 1.1, trong: 1, tren: 1.3, duoi: 1.08, dinh: -0.28, duoiMat: -0.0165, khoe: 8e-3, day: 0.95, canh: -0.45, trong_: 1.04, miCao: 0.6 })
  }
};
function mi(l, x) {
  if (x <= l[0][0])
    return l[0][1];
  for (let i = 1; i < l.length; i++)
    if (x <= l[i][0]) {
      let a = l[i - 1], b = l[i];
      return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
  return l[l.length - 1][1];
}
function nan(d, x, y) {
  let X3 = x * (x > 0 ? d.ngoai : d.trong), Y3 = y > 0 ? y * d.tren * (1 + d.dinh * x / 15) : y * d.duoi + d.bong * MathUtils.smoothstep(-y, 2, 11);
  if (d.tran < 90) {
    let h = Math.max(0, 1.2 - Math.abs(Y3 - d.tran)) / 1.2;
    Y3 = Math.min(Y3, d.tran) - h * h * 1.2 * 0.25;
  }
  return [X3, Y3 + (X3 > 0 ? d.duoiMat : d.khoe) * X3 * X3];
}
function nanDuong(line, lid, d, noi2) {
  return d === G ? line : line.map(([x, y]) => {
    let l = mi(lid, x), ra = Math.max(0, x - 19.7) * d.canh;
    if (noi2 === "" || noi2 === "mi" && y < l - 0.01 && x > 0) {
      let q3 = nan(d, x, y);
      return [q3[0] + ra, q3[1] + ra * 0.55];
    }
    let q2 = nan(d, x, l);
    return [q2[0] + ra, q2[1] + (y - l) * (noi2 === "mi" ? d.day : 1) + (noi2 === "nep" ? d.miCao : 0) + ra * 0.55];
  });
}
var K = { ngang: [[0, 1], [0.13, 1]], cam: 0, mat: [0, 0, 1], may: null, mayDay: null, mui: [1, 1, 0], mieng: null, moi: [1, 1, 0], ma: 0 }, k = (o) => ({ ...K, ...o }), MAY = {
  ngang: [[15, 1510.6], [20, 1511.6], [25, 1512], [31, 1512.4], [37, 1512.8], [43, 1513.1], [49, 1513.1], [54, 1512.4], [59, 1510.9], [63, 1509]],
  lieu: [[15, 1508], [20, 1511], [25.5, 1513.6], [31, 1516], [37, 1517.8], [43, 1518.6], [49, 1518.2], [55, 1516], [60, 1512.6], [64, 1508.4]],
  kiem: [[12.5, 1501.4], [18, 1503.8], [24, 1506.6], [30, 1509.4], [36, 1512.2], [43, 1515.4], [50, 1518], [56, 1519.6], [61, 1519.4], [66, 1517]],
  ngai: [[19, 1511.8], [23, 1513.8], [27, 1515.2], [31, 1516.2], [35, 1516.6], [39, 1516.6], [43, 1516], [47, 1514.8], [50, 1513.2], [53, 1511]],
  cup: [[15, 1517.2], [20, 1518], [25.5, 1517.8], [31, 1517.2], [37, 1516.2], [43, 1514.6], [49, 1512.4], [54.5, 1509.8], [59, 1507.2], [62.5, 1504.8]],
  gay: [[13.5, 1505.6], [18.5, 1507.8], [24, 1510.2], [30, 1512.8], [36, 1515.4], [42, 1517.8], [47, 1519], [52, 1517.4], [57.5, 1513.6], [63, 1509]]
}, MIENG = {
  nho: [[0.8, 1434.2], [2.4, 1434], [4, 1434.1], [6, 1434.6], [8.2, 1435.5]],
  cuoi: [[1, 1432.6], [4.2, 1432.8], [7.6, 1433.8], [11, 1435.6], [14.2, 1438.4]],
  thang: [[1, 1434.2], [4.4, 1434.2], [7.8, 1434.1], [11.2, 1433.9], [14.6, 1433.5]],
  nghiem: [[1, 1435], [4, 1434.7], [7, 1434], [10, 1432.9], [12.8, 1431.4]],
  meo: [[0.6, 1435.4], [2.8, 1433.6], [5.6, 1432.9], [8.6, 1433.8], [10.8, 1436.2]]
}, KHUON = {
  nu: {
    goc: K,
    tron: k({ ngang: [[0, 1.65], [0.012, 1.42], [0.03, 1.19], [0.055, 1.11], [0.09, 1.04], [0.13, 1]], cam: -0.012, mat: [1.6, -3.4, 1.04], may: MAY.ngai, mayDay: [3.4, 4.6, 2], mui: [0.8, 0.66, -2], mieng: MIENG.meo, moi: [0.72, 0.9, 0], ma: 0, phan: 0.55 }),
    vline: k({ ngang: [[0, 0.55], [0.012, 0.62], [0.03, 0.77], [0.055, 0.92], [0.09, 1.01], [0.13, 1]], cam: 8e-3, mat: [0, 1, 1.02], may: MAY.gay, mayDay: [1.4, 3.4, 0.3], mui: [0.9, 1.15, 0], mieng: MIENG.cuoi, moi: [1.12, 1.05, 0.15], ma: -0.1 }),
    ngoc: k({ ngang: [[0, 1.25], [0.012, 1.1], [0.03, 0.93], [0.055, 0.9], [0.09, 0.95], [0.13, 1]], cam: 0.0125, mat: [-1.4, 2.4, 0.96], may: MAY.lieu, mayDay: [0.8, 2.3, 0.2], mui: [0.9, 1.35, 0], mieng: MIENG.nho, moi: [0.86, 1.15, 0.2], ma: 0 }),
    hien: k({ ngang: [[0, 1.5], [0.012, 1.3], [0.03, 1.12], [0.055, 1.05], [0.13, 1]], cam: -5e-3, mat: [1, 0, 1], may: MAY.cup, mayDay: [2.6, 3, 0.4], mui: [0.85, 0.85, -1], mieng: MIENG.cuoi, moi: [0.95, 0.8, -0.35], ma: 0.05, phan: 0.45 }),
    sac: k({ ngang: [[0, 1.7], [0.012, 1.42], [0.03, 1.1], [0.055, 0.95], [0.09, 0.96], [0.13, 1]], cam: 9e-3, mat: [-1, 1, 0.98], may: MAY.kiem, mayDay: [2.4, 4.4, 0.4], mui: [1, 1.3, 0], mieng: MIENG.nghiem, moi: [1.1, 0.95, 0.25], ma: -0.3 })
  },
  nam: {
    goc: K,
    tron: k({ ngang: [[0, 1.5], [0.012, 1.32], [0.03, 1.16], [0.055, 1.1], [0.09, 1.04], [0.13, 1]], cam: -0.012, mat: [1.6, -3, 1.06], may: MAY.ngai, mayDay: [4.6, 6.6, 3], mui: [0.85, 0.7, -2], mieng: MIENG.meo, moi: [0.75, 0.9, 0], ma: 0, phan: 0.22 }),
    vuong: k({ ngang: [[0, 2.4], [0.01, 1.95], [0.022, 1.52], [0.035, 1.28], [0.055, 1.11], [0.09, 1], [0.13, 1]], cam: 5e-3, mat: [-0.6, 1.5, 0.96], may: MAY.ngang, mayDay: [5.6, 7.6, 2.4], mui: [1.35, 1.35, 0], mieng: MIENG.thang, moi: [1.2, 0.9, 0], ma: -0.1 }),
    ngoc: k({ ngang: [[0, 0.62], [0.012, 0.68], [0.03, 0.8], [0.055, 0.9], [0.09, 0.98], [0.13, 1]], cam: 0.012, mat: [-0.6, 2, 0.98], may: MAY.lieu, mayDay: [1.4, 3.2, 0.3], mui: [0.9, 1.35, 0], mieng: MIENG.cuoi, moi: [0.95, 1.1, 0.2], ma: 0 }),
    hien: k({ ngang: [[0, 1.5], [0.012, 1.3], [0.03, 1.12], [0.055, 1.05], [0.13, 1]], cam: -5e-3, mat: [1, 0, 1.02], may: MAY.cup, mayDay: [4, 4.8, 0.8], mui: [0.9, 0.9, -1], mieng: MIENG.cuoi, moi: [1, 0.9, 0], ma: 0.15 }),
    sac: k({ ngang: [[0, 0.8], [0.012, 0.95], [0.03, 1.04], [0.055, 0.93], [0.09, 0.96], [0.13, 1]], cam: 0.011, mat: [-1.2, 0.5, 0.98], may: MAY.kiem, mayDay: [3.4, 7.4, 0.8], mui: [1.1, 1.45, 0], mieng: MIENG.nghiem, moi: [1.1, 0.8, -0.1], ma: -0.1 })
  }
};

// tuoi-rau.ts
import * as T2 from "three";
var TUOI = { thieu: -1, goc: 0, trung: 0.55, lao: 1 }, BAC = { goc: 0, diem: 0.3, ram: 0.58, trang: 1 }, noi = (l, x) => {
  if (x <= l[0][0])
    return l[0][1];
  for (let i = 1; i < l.length; i++)
    if (x <= l[i][0]) {
      let a = l[i - 1], b = l[i];
      return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
  return l[l.length - 1][1];
};
function matTheoTuoi(d, t) {
  return t === 0 ? d : t < 0 ? { ...d, tren: d.tren * 1.1, duoi: d.duoi * 1.08, trong_: d.trong_ * 1.06, day: d.day * 0.95 } : { ...d, tren: d.tren * (1 - 0.2 * t), duoi: d.duoi * (1 - 0.1 * t), duoiMat: d.duoiMat - 62e-4 * t, trong_: d.trong_ * (1 - 0.1 * t), mi: d.mi * (1 + 0.4 * t), miCao: d.miCao + 0.6 * t, canh: d.canh - 0.25 * t, long: d.long * (1 - t) };
}
var GIA = [[0, 1.1], [0.012, 1.09], [0.03, 1.075], [0.05, 0.985], [0.075, 0.955], [0.1, 0.985], [0.13, 1]], TRE = [[0, 0.95], [0.03, 1.03], [0.055, 1.05], [0.09, 1.02], [0.13, 1]];
function khuonTheoTuoi(k2, t) {
  let them = t < 0 ? TRE : GIA, a = Math.abs(t);
  return { ngang: (h) => noi(k2.ngang, h) * (1 + (noi(them, h) - 1) * a), cam: k2.cam + (t < 0 ? -6e-3 * a : 45e-4 * a), mat: [k2.mat[0] + (t < 0 ? 0.6 * a : 0), k2.mat[1] + (t < 0 ? -2.4 * a : 1 * a), k2.mat[2] * (t < 0 ? 1 + 0.05 * a : 1 - 0.05 * a)], moi: t < 0 ? 0 : -0.22 * a, ma: t < 0 ? 0.06 * a : -0.12 * a, may: t < 0 ? 0.88 : 1 + 0.12 * a };
}
var Da = class {
  constructor(g) {
    this.g = g;
    let uv = g.getAttribute("uv"), ix = g.index;
    for (let i = 0; i < ix.count; i += 3) {
      let a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2), y = Math.min(uv.getY(a), uv.getY(b), uv.getY(c)), Y3 = Math.max(uv.getY(a), uv.getY(b), uv.getY(c));
      Y3 < 1400 || y > 1500 || Y3 - y > 30 || Math.max(uv.getX(a), uv.getX(b), uv.getX(c)) > 100 || this.tam.push([a, b, c, uv.getX(a), uv.getY(a), uv.getX(b), uv.getY(b), uv.getX(c), uv.getY(c)]);
    }
  }
  g;
  tam = [];
  cho(x, y) {
    let P = this.g.getAttribute("position"), N = this.g.getAttribute("normal"), out2 = null;
    for (let thu = 0; thu < 8 && !out2; thu++, x *= 0.96)
      for (let [a, b, c, ax, ay, bx, by, cx, cy] of this.tam) {
        let D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
        if (Math.abs(D) < 1e-6)
          continue;
        let u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / D, v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / D, w = 1 - u - v;
        if (u < -0.01 || v < -0.01 || w < -0.01)
          continue;
        let z = P.getZ(a) * u + P.getZ(b) * v + P.getZ(c) * w;
        out2 && out2.p.z >= z || (out2 = { p: new T2.Vector3(P.getX(a) * u + P.getX(b) * v + P.getX(c) * w, P.getY(a) * u + P.getY(b) * v + P.getY(c) * w, z), n: new T2.Vector3(N.getX(a) * u + N.getX(b) * v + N.getX(c) * w, N.getY(a) * u + N.getY(b) * v + N.getY(c) * w, N.getZ(a) * u + N.getZ(b) * v + N.getZ(c) * w).normalize() });
      }
    return out2 ?? { p: new T2.Vector3(), n: new T2.Vector3(0, 0, 1) };
  }
}, Lon = class {
  p = [];
  n = [];
  uv = [];
  c = [];
  goc = [];
  ix = [];
  so = 0;
  them(duong, ra, rong, dayLop, spot, goc, tu = 0.62, dinh = 0.3) {
    let L = duong.length, dau = this.p.length / 3, hat = this.so++ * 0.381966 % 1, t = new T2.Vector3(), b = new T2.Vector3(), o = new T2.Vector3(), q2 = new T2.Vector3();
    for (let i = 0; i < L; i++) {
      let k2 = i / (L - 1), w = rong * (k2 < dinh ? tu + (1 - tu) * Math.sin(k2 / dinh * Math.PI / 2) : Math.pow(Math.max(0, Math.cos((k2 - dinh) / (1 - dinh) * Math.PI / 2)), 0.85));
      t.copy(duong[Math.min(L - 1, i + 1)]).sub(duong[Math.max(0, i - 1)]).normalize(), o.copy(ra[i]).addScaledVector(t, -ra[i].dot(t)).normalize(), b.crossVectors(t, o);
      for (let m2 = 0; m2 < 8; m2++) {
        let a = m2 / 8 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
        if (q2.copy(duong[i]).addScaledVector(b, x * w).addScaledVector(o, y * w * dayLop), this.p.push(q2.x, q2.y, q2.z), q2.copy(b).multiplyScalar(x * 0.55).addScaledVector(o, y / Math.max(0.3, dayLop) * 0.5 + 0.35).normalize(), this.n.push(q2.x, q2.y, q2.z), this.uv.push(spot[0], spot[1]), this.c.push(x * 0.5 + 0.5, k2, hat, 0.86), this.goc.push(goc.x, goc.y, goc.z), i > 0) {
          let A = dau + (i - 1) * 8 + m2, B = dau + (i - 1) * 8 + (m2 + 1) % 8;
          this.ix.push(A, B + 8, B, A, A + 8, B + 8);
        }
      }
    }
  }
  xong(tam) {
    let g = new T2.BufferGeometry(), p = this.p.map((v, i) => v - [tam.x, tam.y, tam.z][i % 3]), goc = this.goc.map((v, i) => v - [tam.x, tam.y, tam.z][i % 3]);
    return g.setAttribute("position", new T2.Float32BufferAttribute(p, 3)), g.setAttribute("normal", new T2.Float32BufferAttribute(this.n, 3)), g.setAttribute("uv", new T2.Float32BufferAttribute(this.uv, 2)), g.setAttribute("color", new T2.Float32BufferAttribute(this.c, 4)), g.setAttribute("aGoc", new T2.Float32BufferAttribute(goc, 3)), g.setIndex(this.ix), g;
  }
}, RAU = ["khong", "lun", "ria", "de", "chom", "quai", "tien"];
function dungRau(kieu, da, dau, nghich, lech, son) {
  if (kieu === "khong" || kieu === "lun" || !RAU.includes(kieu))
    return null;
  let D = new Da(da), ngan = new Lon(), dai = new Lon(), mm = 1e-3, nhom = new T2.Group();
  nhom.name = "RauNhom", nhom.matrixAutoUpdate = !1, nhom.matrix.copy(nghich), dau.add(nhom);
  let cong = (P, n) => new T2.CatmullRomCurve3(P, !1, "centripetal").getPoints(n), sat = (diem, rong, lop = 0.42, n = 9) => {
    let C2 = diem.map(([x, y]) => D.cho(x, y)), P = cong(C2.map((c, i) => c.p.clone().addScaledVector(c.n, diem[i][2] * mm)), n), ra = P.map((_, i) => {
      let s = i / n * (C2.length - 1), a2 = Math.min(C2.length - 2, Math.floor(s));
      return C2[a2].n.clone().lerp(C2[a2 + 1].n, s - a2).normalize();
    });
    ngan.them(P, ra, rong * mm, lop, diem[0], C2[0].p);
  }, buong = (vao, x, y, L, rong, { dx = 0, dz = 0, nho = 5, luon = 0, pha = 0, lop = 0.5, n = 12, tu = 0.62, dinh = 0.3 } = {}) => {
    let c = D.cho(x, y), P = [];
    for (let k2 of [0, 0.12, 0.35, 0.65, 1]) {
      let e = 1 - Math.pow(1 - k2, 2);
      P.push(c.p.clone().add(new T2.Vector3(dx * Math.pow(k2, 1.2) + luon * Math.sin(k2 * 5.2 + pha) * k2, -L * k2, 0).multiplyScalar(mm)).addScaledVector(c.n.clone().setY(c.n.y * 0.3), nho * mm * Math.min(1, e * 1.8)).add(new T2.Vector3(0, 0, dz * k2 * mm)));
    }
    P[0].addScaledVector(c.n, -1.2 * mm);
    let Q = cong(P, n), huong = new T2.Vector3(c.n.x, Math.max(0, c.n.y), Math.max(0.35, c.n.z)).normalize();
    vao.them(Q, Q.map(() => huong), rong * mm, lop, [x, y], c.p, tu, dinh);
  }, M = lech, hai = (f) => {
    f(1), f(-1);
  }, ria = (vuon, xuoi, day = 1) => hai((s) => {
    sat([[s * 12.5, 1447 + M, 0], [s * (16 + vuon * 0.4), 1443.5 - xuoi * 0.3 + M, 1.4], [s * (20 + vuon), 1437.5 - xuoi + M, 1.6]], 2.2 * day), sat([[s * 7.5, 1448.2 + M, 0], [s * (13.5 + vuon * 0.35), 1444 - xuoi * 0.18 + M, 2], [s * (21 + vuon * 0.8), 1437 - xuoi * 0.8 + M, 2.2]], 2.7 * day), sat([[s * 1.6, 1447.4 + M, 0], [s * 8, 1443.8 + M, 2.4], [s * (17 + vuon * 0.5), 1438.6 - xuoi * 0.6 + M, 2.6]], 2.8 * day);
  }), quai = (dai_) => {
    let HAM = [[0, 1411], [12, 1412], [22, 1415], [32, 1421], [41, 1429], [48, 1440], [53, 1452], [56.5, 1466], [58, 1480]];
    for (let h = 1; h >= 0; h--)
      for (let i = 0; i < 8; i++)
        hai((s) => {
          let X3 = i * 7.4 + (h ? 3.7 : 0);
          if (X3 > 56 || X3 === 0 && s < 0)
            return;
          let y0 = noi(HAM, X3), len = X3 > 38 ? 1 - (X3 - 38) / 34 : 1, y = y0 + 2 + h * 7.5 * (0.5 + 0.5 * len);
          y0 > 1424 ? sat([[s * (X3 + 0.5), y + 7, -0.4], [s * (X3 - 0.6), y, 1.7], [s * (X3 - 3.6 * len), Math.max(1409, y - 9 - 5 * len), 2 + 1.6 * len]], 5 * (0.62 + 0.38 * len), 0.26, 8) : buong(ngan, s * X3, Math.max(1409.5, y), (dai_ + (h === 0 ? 3 : 0)) * (1 - X3 / 90), 4.9, { dx: -s * X3 * 0.22, nho: 3.4 + h * 1.4, dz: 1, lop: 0.34, n: 8, tu: 0.8 });
        });
    hai((s) => {
      sat([[s * 19, 1441 + M, 0], [s * 21.5, 1433 + M, 2.2], [s * 21, 1423, 2.6]], 3.1), sat([[s * 25, 1436, 0], [s * 27, 1429, 2.2], [s * 25, 1420, 2.8]], 3.3);
    });
  };
  if (kieu === "ria" && ria(5, 2), kieu === "de") {
    ria(2, 0.5, 0.82);
    for (let [x, y, L] of [[-13, 1416, 17], [13, 1416, 17], [-8.5, 1419, 24], [8.5, 1419, 24], [-4.5, 1415, 29], [4.5, 1415, 29], [0, 1420, 31]])
      buong(ngan, x, y, L, 3.4, { dx: -x * 0.62, nho: 5 - Math.abs(x) * 0.12, n: 9 });
    buong(ngan, 0, 1427.5 + M, 7, 2, { nho: 1.8, n: 6 });
  }
  if (kieu === "chom") {
    hai((s) => {
      sat([[s * 2, 1447.6 + M, 0], [s * 9, 1444.4 + M, 2.2], [s * 17, 1439.5 + M, 2.4]], 2.4), buong(dai, s * 13.5, 1444.5 + M, 78, 2.5, { dx: s * 12, dz: -2, nho: 4.2, luon: 2.4, pha: s, n: 14, dinh: 0.22 }), buong(dai, s * 10.5, 1445.5 + M, 66, 2.1, { dx: s * 13, dz: -1, nho: 5.2, luon: 2, pha: s + 1, n: 14, dinh: 0.22 });
    });
    for (let [x, y, L] of [[-8, 1414, 78], [8, 1414, 78], [-4.2, 1417, 98], [4.2, 1417, 98], [0, 1415, 112]])
      buong(dai, x, y, L, 3.3, { dx: -x * 0.75 + 2, nho: 6 - Math.abs(x) * 0.2, luon: 3, pha: x * 0.12, dz: 1, n: 16, dinh: 0.24 });
  }
  if (kieu === "quai" && (ria(3, 4, 1.05), quai(15), buong(ngan, 0, 1427.5 + M, 8, 2.4, { nho: 1.8, n: 6 })), kieu === "tien") {
    quai(17), buong(ngan, 0, 1427.5 + M, 9, 2.4, { nho: 1.8, n: 6 });
    for (let [x, y, L, w] of [[-27, 1419, 62, 4.6], [27, 1419, 62, 4.6], [-21, 1416, 88, 5.4], [21, 1416, 88, 5.4], [-14, 1413, 116, 6], [14, 1413, 116, 6], [-7, 1412, 140, 6.2], [7, 1412, 140, 6.2], [0, 1411, 158, 6.4], [-17, 1421, 72, 4.6], [17, 1421, 72, 4.6], [-9.5, 1419, 104, 5], [9.5, 1419, 104, 5], [-2.5, 1418, 126, 5], [4, 1420, 92, 4.4]])
      buong(dai, x, y, L, w, { dx: -x * 0.62 + 2.5, nho: y > 1416 ? 9 : 5.5, luon: 3.2, pha: x * 0.09, dz: y > 1416 ? 3 : 0, n: 16, dinh: 0.32, lop: 0.42 });
    hai((s) => {
      sat([[s * 2, 1447.8 + M, 0], [s * 9, 1444.4 + M, 2.6], [s * 18, 1438.5 + M, 3]], 3), buong(dai, s * 13, 1445 + M, 74, 3.2, { dx: s * 9, nho: 6.2, luon: 2.4, pha: s, n: 14, dinh: 0.22 }), buong(dai, s * 9, 1446 + M, 60, 2.8, { dx: s * 13, nho: 7, luon: 2, pha: s + 1, n: 14, dinh: 0.22 });
    });
  }
  let luoi = [], O = new T2.Vector3(), them = (l, cha, tam) => {
    if (l.p.length === 0)
      return;
    let m2 = new T2.Mesh(l.xong(tam));
    m2.name = "Rau", cha.add(m2), son(m2), luoi.push(m2);
  };
  them(ngan, nhom, O);
  let chot = D.cho(0, 1418).p, truc = new T2.Group();
  truc.position.copy(chot).z -= 0.012, nhom.add(truc), them(dai, truc, truc.position);
  let a = 0, b = 0, va = 0, vb = 0, dauTien = !0, q2 = new T2.Quaternion(), xuong = new T2.Vector3();
  return {
    nhom,
    dien(dt, t) {
      if (dai.p.length === 0)
        return;
      nhom.getWorldQuaternion(q2).invert(), xuong.set(0, -1, 0).applyQuaternion(q2);
      let A = T2.MathUtils.clamp(-Math.atan2(xuong.z, -xuong.y) * 0.75, -0.62, 0.22) - 0.05 + 0.025 * Math.sin(t * 1.3), B = T2.MathUtils.clamp(Math.atan2(xuong.x, -xuong.y) * 0.8, -0.4, 0.4) + 0.03 * Math.sin(t * 0.9 + 1);
      dauTien && (a = A, b = B, dauTien = !1);
      let h = Math.min(dt, 0.05), n = Math.max(1, Math.ceil(h / 0.012)), d = h / n;
      for (let i = 0; i < n; i++)
        va += ((A - a) * 70 - va * 9) * d, vb += ((B - b) * 70 - vb * 9) * d, a += va * d, b += vb * d;
      truc.rotation.set(a, 0, b);
    },
    bo() {
      nhom.removeFromParent();
      for (let m2 of luoi)
        m2.geometry.dispose();
    }
  };
}

// src/player/face.ts
var EYE_X = 36.8, EYE_Y = 1489.2, LID = [[-14.8, -2.2], [-14.6, 0], [-13.3, 2], [-10.9, 3.9], [-7.8, 5.6], [-4.2, 7.1], [-0.2, 7.9], [4.3, 8.1], [8.7, 7.5], [13.2, 6.3], [16.8, 4.9], [19.7, 3.5]], LOW = [[19.7, 3.5], [18.7, 0.9], [17.9, -1.8], [16.2, -4.6], [14.1, -7.1], [11.4, -9.2], [8.3, -10.6], [4.3, -11.4], [-0.2, -11.8], [-4.6, -11.3], [-8.7, -9.8], [-11.8, -7.7], [-13.9, -4.9], [-14.8, -2.2]], UNDER = [[-17.5, -1], [-15.7, 0.5], [-13.6, 2.2], ...LID.slice(3)], TOP = [[-17.5, -0.8], [-15.2, 1.7], [-12.9, 4.1], [-10.4, 6.8], [-7.3, 8.9], [-3.3, 10.6], [0.7, 11.6], [5.2, 12.1], [9.6, 12.1], [13.2, 11.6], [16.3, 10.5], [19, 9.3], [22.1, 7.7], [25.9, 5.3]], WING = [[25.9, 5.3], [23.3, 3.2], [21.2, 0.7], [19.5, -2.1], [17.9, -4.5], [16.2, -6.1], [17.1, -3.8], [18, -1.6], [18.8, 0.9], [19.7, 3.5]], TUFTS = [[[10.1, 11.1], [12.8, 11.6], [14.6, 12.4], [16.1, 13.8]], [[15.4, 9.3], [17.7, 9.7], [19.6, 10.7], [21.4, 12.4]], [[-8.4, 7.2], [-11.8, 5.5], [-14.6, 3.8], [-17.2, 2.4]]], CREASE = [[5.6, 14.8], [1.6, 14.7], [-2.9, 14.2], [-6.9, 13.2], [-10.4, 12], [-13.4, 10.4], [-15.6, 8.9]];
for (let l of [LID, LOW, UNDER, TOP, WING, ...TUFTS, CREASE])
  for (let q2 of l)
    q2[0] > 0 && (q2[1] += 52e-4 * q2[0] * q2[0]);
var BROW = [[16.5, 1510.4], [20.5, 1511.2], [25.5, 1511.6], [31, 1513.6], [37, 1515.4], [43, 1516.6], [49, 1516.9], [54.5, 1515.9], [59.5, 1513.6], [63.5, 1510.6]], MOUTH = [[1, 1434.3], [3.2, 1434.1], [5.6, 1434.2], [8, 1434.7], [10.6, 1435.7]], NOSE = [[0, 1466.6], [-1.4, 1465.7], [-3.2, 1462.9], [-3.8, 1460.7], [-2.2, 1458.7], [-0.7, 1457.6], [0.1, 1458.4], [0.2, 1462.5]], HOLLOW = [[3.2, 6.2], [0.6, 6.3], [-1.6, 4.8], [-3.4, 1.6], [-4.4, -1.8], [-4.3, -5.4], [-2.9, -8.7], [-0.5, -11.3], [1.8, -12.3], [4.5, -12.9], [7.1, -14.5], [9.4, -16.5]], RISE = [[10.7, -12.1], [8.5, -9.8], [5.7, -7.1], [4.3, -4.8], [4.5, -2.7], [6, -0.3], [7.6, 2.1], [7.4, 4.9], [6.2, 8.5], [4, 12.2], [1.3, 15.6], [-1.8, 18.4]], FALL = [[-1.8, 18.4], [-4.5, 17], [-6.8, 14.3], [-8.5, 10.7], [-9.3, 7.1], [-9.2, 3.1], [-8.5, 0]], FOLD = [[2.7, 12.5], [1.5, 10.9], [-1.3, 9.9], [-3.8, 11], [-4.7, 13]], EAR_Y = 1484.8, RIM = 16, TIP = 11, TUFT = 5, FINE = 8, LONG = 12, EAR = 22, AT_LASH = RIM * 2, AT_TUFT = AT_LASH + RIM * 2 + TIP, AT_CREASE = AT_TUFT + TUFT * 3, AT_BROW = AT_CREASE + FINE, AT_MOUTH = AT_BROW + LONG, AT_NOSE = AT_MOUTH + FINE, AT_HOLLOW = AT_NOSE + FINE, AT_RISE = AT_HOLLOW + EAR, AT_FALL = AT_RISE + EAR, AT_FOLD = AT_FALL + LONG, COUNT = AT_FOLD + FINE;
function along(line, t, out2) {
  let s = Math.min(line.length - 1.0001, t * (line.length - 1)), i = Math.floor(s), f = s - i, b = line[i], c = line[i + 1], a = i > 0 ? line[i - 1] : [2 * b[0] - c[0], 2 * b[1] - c[1]], d = i + 2 < line.length ? line[i + 2] : [2 * c[0] - b[0], 2 * c[1] - b[1]], ease = (p, q2, r, w) => q2 + 0.5 * f * (r - p + f * (2 * p - 5 * q2 + 4 * r - w + f * (3 * (q2 - r) + w - p)));
  return out2.set(ease(a[0], b[0], c[0], d[0]), ease(a[1], b[1], c[1], d[1]));
}
var SHUTS = 0.075, SHUT = 0.1, OPENS = 0.18, FIRST_BLINK = 2.2;
function seam(x) {
  return -7.6 + 0.018 * x * x;
}
function vec(hex) {
  return "vec3(" + [16, 8, 0].map((s) => ((hex >> s & 255) / 255).toFixed(4)).join(", ") + ")";
}
var CHINH = { uTuoi: { value: 0 }, uLun: { value: 0 }, uRauNen: { value: new Vector4() }, uAn: { value: 0 }, uAnMau: { value: new Vector35(0.78, 0.16, 0.24) }, uAnSang: { value: 0.5 }, uMatMau: { value: new Vector35() }, uMatBat: { value: 0 }, uMay: { value: new Vector35(-1, 0, 0) }, uMayDay: { value: new Vector35(1.3, 3, 0.3) }, uTrong: { value: new Vector4(0, 1, 1, 0) }, uNep: { value: new Vector4(1, 0, 1, 0) }, uMui: { value: new Vector35(1, 1, 0) }, uMoi: { value: new Vector35(1, 1, 0) }, uChinh: { value: [new Vector4(0, 0, 1, 1), new Vector4(0, 0, 0, 1), new Vector4(1, 0, 0, 0), new Vector4(0, 0, 1, 0)] } }, FACE = `
#define LIFT 1.22
#define LESS 1.06
uniform vec2 uCurve[${COUNT}];
/** Way to the viewer across her face, right and up, and how far her lids are closed. */
uniform vec2 uSlant;
uniform float uClosed;
/** How far she is seen from the side: 0 up to 18 degrees, then slowly up to 1 in profile, or -1 from her right. */
uniform float uSide;
/** 1 when she is seen from behind, where nothing of her face may peep past her temples. */
uniform float uBehind;
float gPixel;
/** \u0110\u1ED9 tu\u1ED5i 0 t\u1EDBi 1, v\xE0 r\xE2u l\xFAn ph\xFAn. */
uniform float uTuoi; uniform float uLun; uniform vec4 uRauNen;
#define da pow(uDa, vec3(0.4545))
uniform int uAn; uniform vec3 uAnMau; uniform float uAnSang; uniform vec3 uMatMau; uniform float uMatBat; uniform vec3 uMay; uniform vec4 uChinh[4]; uniform vec3 uMayDay;
/** uTrong: tr\xF2ng d\u1EDDi d\u1ECDc, \u0111\u1ED9 m\u1EDF mi d\u01B0\u1EDBi, b\u1EC1 ngang, tr\u1EA7n mi. uNep: \u0111\u1EADm n\u1EBFp m\xED, ph\u1EA5n \u0111u\xF4i m\u1EAFt, mi d\u01B0\u1EDBi, m\xE1 h\u1ED3ng. uMui, uMoi: xem Khuon. */
uniform vec4 uTrong; uniform vec4 uNep; uniform vec3 uMui; uniform vec3 uMoi;

float cover(float d) { return clamp(0.5 - d / gPixel, 0.0, 1.0); }
float oval(vec2 p, vec2 size) {
    vec2 q = p / size;
    float k = length(q);
    return k < 0.01 ? -min(size.x, size.y) : k * (k - 1.0) / length(q / size);
}
/** Distance to a closed outline, negative inside. */
float outlined(vec2 p, int from, int count) {
    float d = 1.0e6, s = 1.0;
    vec2 b = uCurve[from + count - 1];
    for (int i = 0; i < count; i++) {
        vec2 a = uCurve[from + i], e = b - a, w = p - a, near = w - e * clamp(dot(w, e) / max(dot(e, e), 1.0e-6), 0.0, 1.0);
        d = min(d, dot(near, near));
        bool above = p.y >= a.y, below = p.y < b.y, left = e.x * w.y > e.y * w.x;
        if ((above && below && left) || (!above && !below && !left)) { s = -s; }
        b = a;
    }
    return s * sqrt(d);
}
/** Distance to a brush line that is wide.x across where it starts and wide.z where it ends. */
float brushed(vec2 p, int from, int count, vec3 wide) {
    float d = 1.0e6;
    for (int i = 0; i < count - 1; i++) {
        vec2 a = uCurve[from + i], e = uCurve[from + i + 1] - a, w = p - a;
        float h = clamp(dot(w, e) / max(dot(e, e), 1.0e-6), 0.0, 1.0), t = (float(i) + h) / float(count - 1);
        d = min(d, length(w - e * h) - 0.5 * mix(mix(wide.x, wide.y, t), mix(wide.y, wide.z, t), t));
    }
    return d;
}

/** L\xE1 h\u1EB9p d\u1EF1ng \u0111\u1EE9ng, n\u1EEDa cao h, n\u1EEDa r\u1ED9ng w. */
float la(vec2 p, float h, float w) { float r = (h * h + w * w) / (2.0 * w); return length(vec2(abs(p.x) + r - w, p.y)) - r; }
/** C\xE1nh m\u1ECDc t\u1EEB g\u1ED1c g, nghi\xEAng a. */
float canh(vec2 p, vec2 g, float a, float h, float w) { p -= g; p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)); return la(p - vec2(0.0, h), h, w); }
float net(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 e = b - a, w = p - a; float h = clamp(dot(w, e) / dot(e, e), 0.0, 1.0); return length(w - e * h) - mix(ra, rb, h); }
/** M\u01B0\u1EDDi s\xE1u \u1EA5n k\xFD v\u1EBD m\u1EDBi. 1 t\u1EDBi 8 cho n\u1EEF, 9 t\u1EDBi 16 cho nam. m t\xEDnh b\u1EB1ng mm t\u1EEB gi\u1EEFa tr\xE1n. */
float anKy(vec2 m) {
    vec2 a = vec2(abs(m.x), m.y); float d = 99.0;
    if (uAn == 1) { // Li\xEAn Hoa
        float g = canh(a, vec2(0.0, -7.0), 0.0, 9.0, 3.1), b = canh(a, vec2(0.6, -7.0), 0.52, 7.4, 2.5), c = canh(a, vec2(1.4, -7.2), 1.08, 5.6, 1.9);
        d = min(g, min(max(b, 0.8 - g), max(c, 0.8 - b))); d = min(d, length(a - vec2(0.0, -10.2)) - 1.1);
    } else if (uAn == 2) { // T\xE2n Nguy\u1EC7t
        d = max(length(a - vec2(0.0, 1.0)) - 8.4, 7.6 - length(a - vec2(0.0, 4.2))); d = min(d, la(a - vec2(0.0, 3.6), 5.0, 1.7)); d = min(d, length(a - vec2(0.0, -10.4)) - 1.0);
    } else if (uAn == 3) { // H\xE0n Mai
        float q = atan(m.x, m.y), k = 6.2831853 / 5.0; q = abs(mod(q + k * 0.5, k) - k * 0.5); vec2 p = length(m) * vec2(sin(q), cos(q));
        d = max(length(p - vec2(0.0, 5.3)) - 3.4, 0.45 - p.x + 0.0 * p.y); d = max(length(p - vec2(0.0, 5.3)) - 3.3, 2.2 - length(p)); d = max(d, 0.35 - (p.x < 0.0 ? 0.0 : k * 0.5 - q) * length(m)); d = min(d, length(m) - 1.2);
    } else if (uAn == 4) { // Ho\u1EA3 Li\xEAn
        d = max(length(a - vec2(-5.2, -1.5)) - 7.6, -a.x); d = max(length(m - vec2(-5.2, -1.5)) - 7.6, length(m - vec2(5.2, -1.5)) - 7.6);
        d = min(d, max(length(a - vec2(1.2, -0.2)) - 5.8, 4.3 - length(a - vec2(0.6, 2.2)))); d = min(d, length((a - vec2(0.0, 9.0)) / vec2(1.0, 1.25)) - 1.15);
    } else if (uAn == 5) { // H\u1ED3 \u0110i\u1EC7p
        d = canh(a, vec2(0.5, -1.0), 0.80, 5.8, 2.7); d = min(d, canh(a, vec2(0.5, -2.0), 2.15, 4.0, 1.7)); d = min(d, la(a - vec2(0.0, -1.5), 5.0, 0.8)); d = min(d, net(a, vec2(0.3, 3.5), vec2(2.6, 9.0), 0.5, 0.15)); d = min(d, length(a - vec2(2.8, 9.4)) - 0.7);
    } else if (uAn == 6) { // L\u1EC7 Ch\xE2u
        vec2 p = a - vec2(0.0, -1.0); float w = max(length(p) - 4.4, -99.0); w = min(w, max(p.x * 0.88 + p.y * 0.47 - 4.4, 1.0 - p.y)); d = abs(w) - 0.55; d = min(d, length(p) - 1.7);
        d = min(d, canh(a, vec2(5.4, -4.0), 0.25, 4.0, 0.9)); d = min(d, length(a - vec2(0.0, -9.6)) - 0.9);
    } else if (uAn == 7) { // B\u0103ng Hoa
        float q = atan(m.x, m.y), k = 6.2831853 / 6.0; q = abs(mod(q + k * 0.5, k) - k * 0.5); vec2 p = length(m) * vec2(sin(q), cos(q));
        d = la(p - vec2(0.0, 5.0), 5.4, 0.95); d = min(d, net(p, vec2(0.0, 4.6), vec2(2.3, 7.0), 0.55, 0.2)); d = min(d, length(m) - 1.3);
    } else if (uAn == 8) { // Ph\u01B0\u1EE3ng V\u0169
        d = la(a - vec2(0.0, 2.5), 9.5, 1.7); d = max(d, 0.9 - length(a - vec2(0.0, 4.5))); d = min(d, length(a - vec2(0.0, 4.5)) - 0.55);
        d = min(d, max(abs(length(a - vec2(8.0, -4.5)) - 6.2) - 0.75 * smoothstep(-8.0, 0.0, a.y), max(a.x - 7.0, -4.5 - a.y))); d = min(d, length(a - vec2(7.4, 1.6)) - 1.15); d = min(d, net(a, vec2(5.2, -3.6), vec2(1.6, -9.2), 0.75, 0.15));
    } else if (uAn == 9) { // Ki\u1EBFm \xDD
        d = la(a - vec2(0.0, 2.0), 11.0, 1.55); d = min(d, net(a, vec2(0.0, -6.4), vec2(4.6, -4.6), 0.85, 0.2)); d = min(d, net(a, vec2(0.0, -6.4), vec2(0.0, -11.0), 0.7, 0.5)); d = min(d, canh(a, vec2(2.6, -2.0), 0.16, 4.6, 0.6));
    } else if (uAn == 10) { // L\xF4i \u1EA4n
        d = net(m, vec2(2.4, 11.5), vec2(-2.6, 0.6), 0.25, 1.25); d = min(d, net(m, vec2(-2.6, 0.6), vec2(2.6, 1.4), 1.0, 1.0)); d = min(d, net(m, vec2(2.6, 1.4), vec2(-2.0, -11.5), 1.25, 0.15)); d = min(d, net(m, vec2(-5.6, 5.4), vec2(-6.2, -2.0), 0.6, 0.1)); d = min(d, net(m, vec2(5.8, 3.4), vec2(5.2, -4.4), 0.6, 0.1));
    } else if (uAn == 11) { // Thi\xEAn Vi\xEAm
        vec2 p = vec2(m.x + 1.5 * sin(m.y * 0.30), m.y); d = la(p - vec2(0.0, 1.0), 10.5, 2.0); d = min(d, max(canh(vec2(p.x, p.y), vec2(1.6, -8.0), 0.42, 6.0, 1.35), 0.7 - d)); d = min(d, max(canh(vec2(-p.x, p.y), vec2(1.6, -8.0), 0.50, 5.0, 1.25), 0.7 - la(p - vec2(0.0, 1.0), 10.5, 2.0)));
    } else if (uAn == 12) { // Thi\xEAn Nh\xE3n
        d = abs(la(a, 11.5, 4.4)) - 0.60; d = min(d, la(a, 6.0, 1.6)); d = min(d, canh(a, vec2(6.4, -3.5), 0.0, 3.5, 0.65));
    } else if (uAn == 13) { // Long Gi\xE1c
        d = min(net(a, vec2(1.3, -9.5), vec2(3.4, -1.0), 0.5, 1.15), net(a, vec2(3.4, -1.0), vec2(7.0, 4.0), 1.15, 0.85)); d = min(d, net(a, vec2(7.0, 4.0), vec2(6.6, 11.5), 0.85, 0.1)); d = min(d, net(a, vec2(4.2, 0.4), vec2(3.2, 6.0), 0.8, 0.1)); d = min(d, la(a - vec2(0.0, -2.0), 4.4, 1.1));
    } else if (uAn == 14) { // V\xE2n V\u0103n
        float v = min(length(a - vec2(0.0, 5.0)) - 4.0, length(a - vec2(4.9, 0.6)) - 3.1); v = min(v, length(a - vec2(0.0, 0.0)) - 3.2); d = abs(v) - 0.6; d = min(d, la(a - vec2(0.0, 3.2), 4.2, 1.1)); d = min(d, length(a - vec2(4.9, 0.6)) - 0.95); d = min(d, la(a - vec2(0.0, -8.0), 3.6, 0.95));
    } else if (uAn == 15) { // Tinh Th\u1EA7n
        d = min(la(a, 11.5, 1.75), la(a.yx, 7.4, 1.45)); vec2 p = vec2(a.x - a.y, a.x + a.y) * 0.7071; d = min(d, la(p, 4.4, 0.9)); d = max(d, 0.75 - abs(length(a) - 0.0)); 
    } else { // Li\u1EC7t Nh\u1EADt
        d = abs(length(a - vec2(0.0, -3.0)) - 4.2) - 0.65; d = min(d, length(a - vec2(0.0, -3.0)) - 1.5); d = min(d, la(a - vec2(0.0, 7.4), 4.6, 0.95)); d = min(d, canh(a, vec2(2.9, 2.0), 0.52, 3.4, 0.8)); d = min(d, canh(a, vec2(5.2, -0.6), 1.05, 2.4, 0.65));
    }
    return d;
}
/** M\u1ED9t n\xE9t cong thu\xF4n hai \u0111\u1EA7u: \u0111i t\u1EEB a qua g\u1EA7n b t\u1EDBi c. */
float netCong(vec2 p, vec2 a, vec2 b, vec2 c, float rong) {
    float d = 1.0e6; vec2 u = a;
    for (int i = 1; i <= 7; i++) {
        float t = float(i) / 7.0; vec2 v = mix(mix(a, b, t), mix(b, c, t), t), e = v - u, w = p - u; float h = clamp(dot(w, e) / dot(e, e), 0.0, 1.0), k = (float(i) - 1.0 + h) / 7.0;
        d = min(d, length(w - e * h) - 0.5 * rong * (0.25 + 0.75 * sin(3.1416 * min(1.0, k + 0.12)))); u = v;
    }
    return d;
}

/** A four-pointed glint. */
float star(vec2 p, float size) {
    vec2 a = abs(p) / size;
    return smoothstep(1.0, 0.0, sqrt(a.x) + sqrt(a.y)) + 0.6 * smoothstep(0.34, 0.0, length(a));
}

/** A short stroke that thins out from a to b. */
float lashlet(vec2 p, vec2 a, vec2 b, float wide) {
    vec2 e = b - a, w = p - a;
    float h = clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    return length(w - e * h) - 0.5 * wide * (1.0 - 0.7 * h);
}

/** The coloured part, in flat bands from deep blue under the lid to sky blue at the bottom. d is measured from its middle, right and up as the viewer
    sees it, edge is the distance to its rim, negative inside. */
vec3 irisColor(vec2 d, float edge, float far) {
    float soft = max(0.35, 0.7 * gPixel), xx = d.x * d.x;
    vec3 c = mix(${vec(5913242)}, ${vec(3021916)}, smoothstep(1.0, 8.0, d.y));
    c = mix(c, ${vec(9069522)}, smoothstep(-soft, soft, 0.1 - 0.018 * xx + 0.10 * d.x - d.y));
    c = mix(c, ${vec(12163824)}, smoothstep(-soft, soft, -4.2 - 0.010 * xx - d.y));
    // Paler flecks either side under the pupil.
    c = mix(c, ${vec(15721727)}, 0.85 * smoothstep(soft + 0.2, -soft - 0.2, oval(vec2(abs(d.x) - 5.3, d.y + 5.7), vec2(1.7, 1.0))));
    // Light that came in through the dome gathers across from the viewer, so the bright pool swings the other way round than the lights on top.
    float x = d.x + clamp(uSlant.x, -1.0, 1.0) * 2.4;
    c = mix(c, ${vec(14469375)}, smoothstep(soft + 0.4, -soft - 0.4, max(abs(x) - 3.4 - 0.45 * (-7.6 - d.y), d.y + 7.6)));
    // A dark rim, and a little shade inside it.
    c = mix(c, ${vec(2890328)}, 0.55 * smoothstep(-3.2, -1.0, edge));
    c = mix(c, mix(${vec(1970744)}, ${vec(1182240)}, smoothstep(-10.0, -4.0, d.y)), smoothstep(-1.25 - 0.6 * soft, -1.25 + 0.6 * soft, edge));
    // The pupil, a little lighter toward the bottom. On an eye seen from the side it fades.
    vec2 k = d - vec2(0.0, -0.6);
    float hole = oval(k, vec2(2.8, 3.6));
    vec3 deep = mix(${vec(1050656)}, ${vec(3942e3)}, smoothstep(1.5, -3.0, k.y) * smoothstep(-0.3, -1.1, hole));
    if (uMatBat > 0.5) { float l = dot(c, vec3(0.3, 0.5, 0.2)); c = l < 0.5 ? uMatMau * (0.25 + 1.5 * l) : mix(uMatMau, vec3(1.0), (l - 0.5) * 1.6); deep = uMatMau * 0.18 + 0.02; }
    return mix(c, deep, smoothstep(soft, -soft, hole) * mix(1.0, 0.80, far));
}

vec3 drawEar(vec3 c, vec2 p) {
    // Round the front rim, where the side toward her head begins, its place on the drawing jumps.
    if (abs(p.x) > 20.0 || abs(p.y) > 26.0 || fwidth(p.x) > 9.0 * fwidth(p.y)) { return c; }
    float soft = max(0.35, gPixel), inner = outlined(p, ${AT_RISE}, ${EAR + LONG}), bowl = outlined(p, ${AT_HOLLOW}, ${EAR * 2}), fold = p.x + 1.3;
    c = mix(c, da * ${vec(15777717)}, 0.85 * smoothstep(soft, -soft, inner) * smoothstep(-8.0, 3.0, p.x));
    c = mix(c, da * ${vec(14855076)}, smoothstep(soft, -soft, max(inner, 9.9 + 0.18 * fold * fold - p.y)));
    c = mix(c, da * ${vec(14854048)}, smoothstep(soft, -soft, bowl));
    float line = min(brushed(p, ${AT_RISE}, ${EAR}, vec3(0.5, 1.2, 1.0)), brushed(p, ${AT_HOLLOW}, ${EAR}, vec3(0.6, 1.2, 0.4)));
    line = min(line, min(brushed(p, ${AT_FALL}, ${LONG}, vec3(1.0, 0.9, 0.1)), brushed(p, ${AT_FOLD}, ${FINE}, vec3(0.3, 0.8, 0.2))));
    return mix(c, ${vec(5187104)}, 0.90 * cover(line));
}

vec3 drawFeatures(vec3 skin, vec2 at, out float drawn) {
    vec3 c = pow(max(skin * LIFT, vec3(0.0)), vec3(1.0 / 2.2));
    float pixel = 0.5 * (length(dFdx(at)) + length(dFdy(at))), side = at.x < 0.0 ? -1.0 : 1.0;
    drawn = 0.0;
    // Where the drawing ends her place on it jumps, and everything would smear into that seam.
    if (pixel > 15.0) { return skin; }
    vec2 half_ = vec2(abs(at.x), at.y);
    gPixel = max(pixel, 0.001);
    if (at.x > 200.0) { return pow(drawEar(c, vec2(at.x - 300.0, at.y - ${EAR_Y.toFixed(1)})), vec3(2.2)) / LIFT; }
    if (uBehind < 1.0 && uTuoi + uLun + uRauNen.w > 0.0 && half_.x < 72.0) {
        float xa = smoothstep(2.2, 0.9, gPixel), trungNien = smoothstep(0.0, 0.5, uTuoi), caoNien = smoothstep(0.55, 1.0, uTuoi), hieu = uChinh[0].y; vec3 nep = da * vec3(0.815, 0.605, 0.545);
        float it = max(0.55, 0.8 * gPixel);
        if (uTuoi > 0.0) {
            float m = 0.0;
            // R\xE3nh t\u1EEB c\xE1nh m\u0169i xu\u1ED1ng kho\xE9 mi\u1EC7ng, r\u1ED3i hai b\xEAn c\u1EB1m.
            m = max(m, (0.62 * trungNien + 0.30 * caoNien) * cover(netCong(half_, vec2(15.5, 1454.5), vec2(20.0, 1451.0), vec2(22.5, 1443.0 - 5.0 * caoNien), it + 0.9 * trungNien)));
            m = max(m, 0.60 * caoNien * cover(netCong(half_, vec2(18.5, 1431.0), vec2(20.5, 1426.5), vec2(18.8, 1421.0), it + 0.5)));
            // B\u1ECDng m\u1EAFt.
            vec2 q = half_ - vec2(36.8, 1489.2 + hieu);
            m = max(m, (0.42 * trungNien + 0.38 * caoNien) * cover(netCong(q, vec2(-13.0, -11.5), vec2(-2.0, -20.0), vec2(12.0, -15.5), it + 0.35)));
            m = max(m, 0.45 * caoNien * cover(netCong(q, vec2(-11.0, -16.5), vec2(-2.0, -24.0), vec2(9.0, -21.0), it)));
            // V\u1EBFt ch\xE2n chim.
            m = max(m, 0.55 * trungNien * cover(netCong(q, vec2(25.5, -1.0), vec2(29.0, -2.0), vec2(31.5, -5.0), it + 0.2)));
            m = max(m, 0.62 * caoNien * cover(min(netCong(q, vec2(26.0, 3.5), vec2(30.0, 4.5), vec2(33.5, 3.0), it + 0.2), netCong(q, vec2(23.0, -6.0), vec2(26.5, -8.5), vec2(28.5, -12.0), it + 0.2))));
            // N\u1EBFp gi\u1EEFa hai m\xE0y v\xE0 tr\xEAn tr\xE1n.
            m = max(m, 0.50 * caoNien * cover(netCong(half_, vec2(5.2, 1507.0), vec2(4.2, 1512.0), vec2(5.4, 1518.0), it + 0.3)));
            float ne = uAn > 0 ? smoothstep(17.0, 21.0, half_.x) : 1.0;
            m = max(m, ne * 0.42 * trungNien * cover(netCong(half_, vec2(-1.0, 1531.5), vec2(14.0, 1530.0), vec2(31.0, 1534.0), it + 0.3)));
            m = max(m, ne * 0.42 * caoNien * cover(netCong(half_, vec2(-1.0, 1541.0), vec2(14.0, 1539.5), vec2(27.0, 1543.0), it + 0.3)));
            c = mix(c, nep, m * xa * 0.78);
        }
        if (uLun > 0.0) {
            // R\xE2u m\u1EDBi nh\xFA: m\u1ED9t l\u1EDBp x\xE1m nh\u1EA1t quanh mi\u1EC7ng v\xE0 h\xE0m.
            float ham = 1446.0 + 0.50 * max(0.0, half_.x - 30.0) + 0.016 * pow(max(0.0, half_.x - 38.0), 2.0) - 13.0 * smoothstep(33.0, 21.0, half_.x), mep = smoothstep(1.25, 0.55, length((half_ - vec2(9.0, 1444.0 + uChinh[2].y - 0.12 * half_.x)) / vec2(13.0, 5.6)));
            float vung = max(smoothstep(4.0, -7.0, half_.y - ham), mep) * smoothstep(1400.0, 1408.0, half_.y + 6.0) * smoothstep(1.0, 1.6, length((half_ - vec2(0.0, 1433.0 + uChinh[2].y)) / vec2(11.0, 3.4)));
            vec3 rau = uMay.x < 0.0 ? vec3(0.20, 0.18, 0.22) : uMay; c = mix(c, mix(c, rau, 0.20), vung);
        }
        if (uRauNen.w > 0.0 && at.y > 1395.0) {
            // N\u1EC1n d\u01B0\u1EDBi r\xE2u quai n\xF3n, \u0111\u1EC3 c\xE1c l\u1ECDn r\xE2u kh\xF4ng h\u1EDF da.
            float x = half_.x, tren = x < 22.0 ? 1423.0 + 0.0060 * x * x : 1426.0 + 0.62 * (x - 22.0) + 0.0175 * (x - 22.0) * (x - 22.0), rang = 1.6 * abs(fract(at.x * 0.21) - 0.5) + 1.0 * abs(fract(at.x * 0.37) - 0.5);
            c = mix(c, uRauNen.rgb, smoothstep(0.6, -0.6, (half_.y - tren - 5.0 + 3.0 * rang) / max(1.0, 2.0 * gPixel)));
        }
        if (at.y < 1420.0 || (at.y > 1526.0 && !(uAn > 0 && half_.x < 18.0 && at.y < 1564.0))) { return pow(c, vec3(2.2)) / LIFT; }
    }
    if (uAn > 0 && uBehind < 1.0 && half_.x < 18.0 && at.y > 1526.0 && at.y < 1564.0) {
        float e = 1.2 * anKy(vec2(at.x, at.y - 1544.0) / 1.2), f = cover(e); drawn = f; gBright = 0.30 * uAnSang * f;
        c = mix(c, mix(uAnMau, vec3(1.0), 0.15), 0.38 * uAnSang * exp(-max(e, 0.0) * 0.55));
        return pow(mix(c, uAnMau, f), vec3(2.2)) / mix(LIFT, LESS, f);
    }
    if (uBehind >= 1.0 || half_.x > 70.0 || at.y < 1420.0 || at.y > 1526.0) { return skin; }
    // From afar a line keeps the width of a pixel, or her mouth would fade away.
    float least = pixel * 0.9;

    // Beside her nose lies a leaf of shade, on the side away from the light, with a short stroke under it. As she turns it stays on the side that is seen.
    vec2 nose = vec2((at.x - 8.0 * clamp(uSlant.x, 0.0, 0.7)) / (1.0 + 0.8 * min(0.6, abs(uSlant.x))), at.y - uChinh[2].w); nose = vec2(nose.x / uMui.x, (nose.y - uMui.z - 1457.0) / uMui.y + 1457.0);
    float clear = 1.0 - smoothstep(1.06, 1.19, abs(uSlant.x));
    c = mix(c, da * ${vec(15712184)}, 0.95 * clear * smoothstep(0.35 + 0.5 * gPixel, -0.35 - 0.5 * gPixel, outlined(nose, ${AT_NOSE}, ${FINE})));
    c = mix(c, ${vec(5718330)}, 0.90 * clear * cover(lashlet(vec2(at.x - 8.0 * clamp(uSlant.x, 0.0, 0.7), at.y - uChinh[2].w - uMui.z), vec2(-1.4, 1457.7), vec2(-0.2, 1455.0), 0.85)));
    // M\xF4i son, \u0111\u1EADm \u1EDF gi\u1EEFa.
    vec2 hm = vec2(half_.x / uChinh[2].x, half_.y - uChinh[2].y); hm.y -= uChinh[2].z * smoothstep(3.0, 12.0, hm.x);
    { vec2 l = (hm - vec2(0.0, 1433.4)) / vec2(uMoi.x, uMoi.y); float lip = smoothstep(0.5, -0.5, max(length((l - vec2(0.0, 0.6)) / vec2(8.6, 3.6)) * 3.6 - 3.6, l.y - 1.6 - 0.02 * l.x * l.x + 0.55 * exp(-l.x * l.x / 2.0)));
      c = mix(c, mix(da, vec3(1.0), 0.4) * ${vec(15041432)}, clamp(0.80 + uMoi.z + uChinh[3].x, 0.0, 1.0) * lip * clear); }
    // Her mouth fades between the two strokes.
    c = mix(c, da * ${vec(15316905)}, 0.45 * smoothstep(1.0, 0.0, length((hm - vec2(0.0, 1434.0)) / vec2(5.0, 1.2))));
    float mouth = cover(brushed(hm, ${AT_MOUTH}, ${FINE}, max(vec3(0.5, 1.35, 0.9), vec3(least)))) * smoothstep(1.4, 4.6, hm.x) * (1.0 - smoothstep(0.85, 1.15, -side * uSlant.x));
    c = mix(c, mix(${vec(8215120)}, ${vec(4008229)}, smoothstep(3.0, 9.0, half_.x)), mouth);
    float aside = max(0.0, uSide * side); vec2 hb = half_ - vec2(38.0, 1511.0 + uChinh[1].y); hb = vec2(hb.x, hb.y - uChinh[1].z * hb.x) + vec2(38.0, 1511.0);
    float browed = 0.95 * cover(brushed(hb - vec2(0.0, 3.2 * aside), ${AT_BROW}, ${LONG}, max(uMayDay * uChinh[1].w, vec3(least, least, 0.2))));
    c = mix(c, uMay.x < 0.0 ? ${vec(3023920)} : uMay, browed);
    drawn = max(mouth, browed);

    vec2 p = vec2(half_.x - ${EYE_X.toFixed(1)}, at.y - ${EYE_Y.toFixed(1)});
    p -= uChinh[0].xy; { float q = uChinh[1].x; p = vec2(p.x * cos(q) + p.y * sin(q), p.y * cos(q) - p.x * sin(q)) / uChinh[0].zw; }
    c = mix(c, da * ${vec(15312068)}, clamp(0.40 + uChinh[3].y, 0.0, 1.0) * smoothstep(17.0, 2.0, length((p - vec2(18.0, 8.5)) * vec2(0.85, 1.25))));
    // M\xE1 h\u1ED3ng d\u01B0\u1EDBi m\u1EAFt.
    c = mix(c, da * vec3(0.95, 0.47, 0.47), 0.70 * uNep.w * smoothstep(1.0, 0.15, length((p - vec2(9.0, -22.0)) / vec2(15.0, 8.0))));
    // Ph\u1EA5n \u0111\u1ECF \u1EDF \u0111u\xF4i m\u1EAFt.
    c = mix(c, da * vec3(0.93, 0.36, 0.36), 0.62 * uNep.y * smoothstep(13.0, 1.0, length((p - vec2(23.0 * uTrong.z, 1.0)) * vec2(0.80, 1.15))));
    if (abs(p.x) > 42.0 || p.y < -20.0 || p.y > 26.0) { return pow(c, vec3(2.2)) / mix(LIFT, LESS, drawn); }
    // The eye farther from the viewer hides its inner lashes behind the bridge of the nose, and its outer ones reach round the side of her face.
    // On the nearer eye they end sooner until the cheek is pressed back, or her temple would draw them out into a spike.
    float far = smoothstep(0.35, 0.75, -side * uSlant.x), near = smoothstep(0.10, 0.50, side * uSlant.x) * (1.0 - aside);
    vec2 reach = vec2(p.x + (0.45 * near - 0.22 * far) * max(0.0, p.x - 17.0), p.y);
    float opening = outlined(p, 0, ${RIM * 2}), lash = outlined(reach, ${AT_LASH}, ${RIM * 2 + TIP});
    lash = min(lash, min(brushed(reach, ${AT_TUFT}, ${TUFT}, vec3(2.2, 1.4, 0.1)), brushed(reach, ${AT_TUFT + TUFT}, ${TUFT}, vec3(2.8, 1.5, 0.1))));
    lash = min(lash, 1.5 * far + brushed(p, ${AT_TUFT + TUFT * 2}, ${TUFT}, vec3(1.8, 1.4, 0.1)));

    // Toward the nose the white has no line and ends a little softly.
    float loose = 0.5 * smoothstep(-10.0, -14.0, p.x) * smoothstep(1.0, -3.0, p.y);
    float open = clamp(0.5 - opening / (gPixel + loose), 0.0, 1.0) * smoothstep(1.0, 0.86, uClosed);
    // The white is the whitest thing on her: a little blue against the warmth of her skin. Under the lid lies a band of grey shade with a clear edge.
    float brim = 1.4 + 0.10 * p.x - 0.0095 * p.x * p.x - 12.0 * uClosed + 4.4 * aside - uTrong.w, soft = max(0.30, 0.7 * gPixel);
    vec3 ball = mix(${vec(16514559)}, ${vec(12171464)}, smoothstep(-soft, soft, p.y - brim));
    float bright = 0.035;
    // The iris lies behind a clear dome, so it drifts toward whoever looks at her. The lights are reflections on the dome: they run across it as the view moves.
    // From the side it narrows to a slim oval, as eyes are drawn in profile.
    float slim = mix(1.0, 0.61 + 0.010 * clamp(p.y, -11.0, 8.0), aside);
    vec2 free = vec2(p.x * side / slim, p.y), deep = free - uSlant * vec2(1.1, 0.9), front = deep - uSlant * vec2(3.2, 2.4) - vec2(0.0, uTrong.x);
    float edge = oval(deep - vec2(0.0, 1.4 + uTrong.x), vec2(10.4, 13.1) * uChinh[3].z), inside = cover(edge);
    ball = mix(ball, irisColor((deep - vec2(0.0, uTrong.x)) / uChinh[3].z, edge, far), inside); bright *= 1.0 - inside;
    // Darkest right under the lashes. It is what makes the eye look set into her face.
    ball *= mix(vec3(1.0), vec3(0.70, 0.69, 0.76), smoothstep(-3.0, 2.0, p.y) * smoothstep(2.6, 0.0, lash));
    float spark = smoothstep(0.45, -0.45, oval(front - vec2(-6.3, 2.2), vec2(2.25, 1.85)));
    // Smaller ones sit near the rim and slide less, and each flares up from its own direction: that is what makes a wet eye glisten.
    vec2 mid = deep - uSlant * vec2(1.4, 1.0);
    float turn = uSlant.x * 5.2 + uSlant.y * 3.1;
    spark = max(spark, inside * (0.20 + 0.80 * pow(0.5 + 0.5 * sin(turn + 0.6), 2.0)) * smoothstep(0.35, -0.35, length(mid - vec2(5.6, -5.2)) - 1.15));
    spark = max(spark, inside * pow(0.5 + 0.5 * sin(turn * 1.4 + 2.6), 3.0) * smoothstep(0.3, -0.3, length(mid - vec2(-5.8, -4.6)) - 1.1));
    spark = max(spark, inside * pow(0.5 + 0.5 * sin(turn * 1.2 + 4.4), 3.0) * smoothstep(0.3, -0.3, length(mid - vec2(-3.0, -8.4)) - 0.95));
    // And the big one throws a glint when she is seen about 25 degrees from either side.
    float glint = sin(turn * 0.65); glint *= glint;
    spark = max(spark, min(1.0, 1.6 * glint * glint * star(front - vec2(-6.3, 2.2), 9.5)));
    ball = mix(ball, vec3(1.0), spark);
    gBright = max(bright, (0.35 + 0.35 * glint) * spark) * open;
    c = mix(c, ball, open);

    // The lower lid: a fine line, darkest under the iris and faint toward the nose, so that white never runs into skin; and three short lashes outside.
    float rim = 0.75, under = smoothstep(9.0, 5.0, abs(p.x - 0.5));
    float lower = cover(abs(opening - rim * 0.5) - max(rim * 0.5, 0.45 * gPixel)) * smoothstep(0.0, -3.0, p.y) * mix(0.22, 0.80, max(under, 0.7 * smoothstep(0.0, 9.0, p.x)));
    c = mix(c, mix(da * ${vec(13078400)}, ${vec(7295304)}, under), lower * (1.0 - uClosed)); gBright *= 1.0 - lower;
    vec2 w = vec2(p.x / uTrong.z, (p.y - 3.0 * aside) / uTrong.y);
    float ticks = min(lashlet(w, vec2(8.8, -10.8), vec2(10.0, -12.5), 1.35), min(lashlet(w, vec2(11.7, -9.4), vec2(13.5, -10.8), 1.25), lashlet(w, vec2(14.7, -6.9), vec2(16.3, -7.9), 1.1)));
    ticks = cover(ticks) * uNep.z * (1.0 - uClosed) * (1.0 - far);
    c = mix(c, ${vec(2891035)}, ticks);
    c = mix(c, ${vec(6111546)}, min(1.0, 0.90 * uNep.x) * cover(brushed(p, ${AT_CREASE}, ${FINE}, max(vec3(0.3, 1.15, 0.3), vec3(0.3, least, 0.3)))));
    // Near black, a little warmer at the outer point.
    float lashes = cover(lash);
    gBright *= 1.0 - lashes;
    c = mix(c, mix(${vec(2759206)}, ${vec(3810360)}, smoothstep(3.0, -4.0, p.y) * smoothstep(12.0, 17.0, p.x) * (1.0 - uClosed)), lashes);
    drawn = max(drawn, max(max(open, ticks), lashes));
    return pow(c, vec3(2.2)) / mix(LIFT, LESS, drawn);
}

vec3 drawFace(vec3 skin, vec2 at, out float drawn) {
    vec3 c = drawFeatures(skin, at, drawn);
    // From well to the side the far eye would show as a sliver past the bridge of her nose.
    float gone = at.x > 200.0 ? 0.0 : max(uBehind, smoothstep(0.74, 0.88, -sign(at.x) * uSide) * step(6.0, abs(at.x)));
    drawn *= 1.0 - gone; gBright *= 1.0 - gone;
    return mix(c, skin, gone);
}
`, TURNED = { value: 0 }, SIDE = { value: 0 }, AHEAD = { value: new Vector35() }, MIDDLE = { value: new Vector35() }, Face = class {
  uniforms = { uCurve: { value: [] }, uSlant: { value: new Vector22() }, uClosed: { value: 0 }, uSide: SIDE, uAhead: AHEAD, uMiddle: MIDDLE, uBehind: { value: 0 } };
  head;
  /** Turn from the head's own axes to her face's: right, up, out. */
  rest = new Quaternion3();
  turn = new Quaternion3();
  way = new Vector35();
  place = new Vector35();
  dot = new Vector22();
  nextBlink = FIRST_BLINK;
  /** Seconds since this blink began, or -1. */
  since = -1;
  /** The next one may not follow at once: she has just blinked twice, or was asked to. */
  twice = !1;
  /** Seconds her eyes have been open since her last blink. */
  open = 9;
  clock = 0;
  /** The mood her mouth and lids are drawn in now, and how far they are drawn as in profile, 0 to 1. */
  shown = 0;
  aside = 0;
  /** While true her eyes stay shut. Afterwards they open as after a blink. */
  asleep = !1;
  /** 0 is cool and composed, 1 a faint confident smile. Anything between will do. */
  mood = 0;
  /** Dáng mắt và khuôn mặt đang chọn, cùng các đường đã nắn sẵn. */
  dm = KIEU_MAT.nu.goc;
  khuon = KHUON.nu.goc;
  lid = LID;
  low = LOW;
  under = UNDER;
  top = TOP;
  wing = WING;
  tufts = TUFTS;
  crease = CREASE;
  datDang(mat, khuon, tuoi = 0) {
    let d = this.dm = matTheoTuoi(KIEU_MAT.nu[mat] ?? KIEU_MAT.nu.goc, tuoi), k2 = this.khuon = KHUON.nu[khuon] ?? KHUON.nu.goc, n = (l, w) => nanDuong(l, LID, d, w);
    this.lid = n(LID, ""), this.low = n(LOW, ""), this.under = n(UNDER, "mi"), this.top = n(TOP, "mi"), this.wing = n(WING, "mi"), this.tufts = TUFTS.map((l) => n(l, "mi")), this.crease = n(CREASE, "nep"), CHINH.uTrong.value.set(d.trongY, d.duoi, d.ngoai, d.tran < 90 ? 3 : 0), CHINH.uNep.value.set(d.mi, d.hong, d.long, k2.phan ?? 0);
    let y = k2.mayDay ?? [1.3, 3, 0.3];
    CHINH.uMayDay.value.set(y[0], y[1], y[2]), CHINH.uMui.value.set(k2.mui[0], k2.mui[1], k2.mui[2]), CHINH.uMoi.value.set(k2.moi[0], k2.moi[1], k2.moi[2]), this.close(0);
  }
  get trong() {
    return this.dm.trong_;
  }
  seam(x) {
    let d = this.dm;
    return seam(x) * d.duoi + 0.6 * (x > 0 ? d.duoiMat : d.khoe) * x * x;
  }
  /** `body` must still stand as it was built. */
  constructor(head, body2) {
    this.head = head, body2.updateMatrixWorld(!0), head.getWorldQuaternion(this.rest).invert().multiply(body2.getWorldQuaternion(this.turn));
    for (let i = 0; i < COUNT; i++)
      this.uniforms.uCurve.value.push(new Vector22());
    let still = [[NOSE, AT_NOSE, FINE], [HOLLOW, AT_HOLLOW, EAR], [RISE, AT_RISE, EAR], [FALL, AT_FALL, LONG], [FOLD, AT_FOLD, FINE]];
    for (let [line, from2, count] of still)
      for (let i = 0; i < count; i++)
        along(line, i / (count - 1), this.uniforms.uCurve.value[from2 + i]);
    this.close(0);
  }
  /** Close her lids, from 0 to 1. */
  close(k2) {
    let to2 = this.uniforms.uCurve.value, p = this.dot, smile = this.shown, aside = this.aside;
    this.uniforms.uClosed.value = k2;
    let rise = (x) => aside * (2.9 + (x > 4 ? 0.0125 : 6e-3) * (x - 4) * (x - 4)), narrow = (x) => 3.4 * aside * MathUtils3.smoothstep(-x, 3, 13);
    for (let i = 0; i < RIM; i++) {
      let t = i / (RIM - 1);
      along(this.lid, t, p), p.y += rise(p.x), p.x += narrow(p.x), p.y += (this.seam(p.x) - p.y) * k2, to2[i].copy(p), along(this.under, t, p), p.y += rise(p.x), p.y += (this.seam(p.x) - p.y) * k2, to2[AT_LASH + RIM * 2 + TIP - 1 - i].copy(p), along(this.low, t, p), p.y += 1.1 * smile * MathUtils3.smoothstep(-p.y, 2, 9) + MathUtils3.lerp(3.4 * aside * MathUtils3.smoothstep(p.x, -1, 13), rise(p.x), MathUtils3.smoothstep(p.y, -5, 3)), p.x += narrow(p.x), p.y += (this.seam(p.x) - 0.1 - p.y) * k2, to2[RIM + i].copy(p), along(this.top, t, p), p.y += rise(p.x), p.y += (this.seam(p.x) + 0.3 + 3.2 * Math.sin(Math.PI * Math.pow(t, 1.25)) - p.y) * k2, to2[AT_LASH + i].copy(p);
    }
    for (let i = 0; i < TIP; i++)
      along(this.wing, i / (TIP - 1), p), p.y += rise(p.x), p.x += Math.max(0, 19.7 - p.x) * k2, p.y += (this.seam(p.x) - 0.2 - p.y) * k2, to2[AT_LASH + RIM + i].copy(p);
    for (let n = 0; n < this.tufts.length; n++)
      for (let i = 0; i < TUFT; i++)
        along(this.tufts[n], i / (TUFT - 1), p), p.y += rise(p.x) - (n < 2 ? 0.5 * i * aside : 0), p.y += (this.seam(p.x) + (n < 2 ? 1 + 0.5 * i : 1.7 - 0.4 * i) - p.y) * k2, to2[AT_TUFT + TUFT * n + i].copy(p);
    for (let i = 0; i < LONG; i++)
      along(this.khuon.may ?? BROW, i / (LONG - 1), p), p.y -= 1.2 * k2, to2[AT_BROW + i].copy(p);
    for (let i = 0; i < FINE; i++) {
      let t = i / (FINE - 1);
      along(this.crease, t, p), p.y += rise(p.x) - 10 * k2, to2[AT_CREASE + i].copy(p), along(this.khuon.mieng ?? MOUTH, t, p), p.x += 1.2 * smile * t, p.y += smile * (2.6 * t * t - 0.5), to2[AT_MOUTH + i].copy(p);
    }
  }
  /** Blink now, unless she already does. */
  blink() {
    this.since < 0 && (this.since = 0, this.twice = !0);
  }
  /** Blink now, unless she has only just done so. People do when they look somewhere else, and that is when it is seen. */
  blinkNow() {
    this.open > 1.4 && this.blink();
  }
  /** Once a frame, after she has moved: blink, and let her eyes follow the viewer. */
  update(viewer, dt) {
    let uniforms = this.uniforms;
    uniforms.uMiddle.value.copy(this.head.getWorldPosition(this.place)), this.way.copy(viewer.position).sub(this.place).normalize(), this.head.getWorldQuaternion(this.turn).multiply(this.rest).invert(), this.way.applyQuaternion(this.turn);
    let angle = Math.abs(Math.atan2(this.way.x, this.way.z)) * 180 / Math.PI;
    TURNED.value = MathUtils3.smoothstep(angle, 36, 76), uniforms.uSide.value = Math.sign(this.way.x) * MathUtils3.smoothstep(angle, 18, 90) * (1 - MathUtils3.smoothstep(angle, 116, 168)), uniforms.uBehind.value = MathUtils3.smoothstep(angle, 122, 132), uniforms.uAhead.value.set(0, 0, 1e-3 * this.head.getWorldScale(this.place).x).applyQuaternion(this.turn.invert());
    let out2 = Math.max(0.45, this.way.z);
    uniforms.uSlant.value.set(Math.max(-1.2, Math.min(1.2, this.way.x / out2)), Math.max(-1, Math.min(1, this.way.y / out2))), this.clock += dt, tempo.every > 0 && this.clock >= tempo.every && (this.clock -= tempo.every, this.nextBlink = FIRST_BLINK, this.twice = !1);
    let aside = Math.abs(uniforms.uSide.value), moved = this.shown !== this.mood || Math.abs(this.aside - aside) > 0.01;
    if (moved && (this.shown = this.mood, this.aside = aside), this.asleep && (this.since = SHUTS, this.twice = !0), this.since >= 0) {
      if (this.open = 0, this.since += dt, this.since > SHUTS + SHUT + OPENS) {
        this.since = -1;
        let chance = 0.5 + 0.5 * Math.sin(this.clock * 7.3);
        this.nextBlink = chance < 0.18 && !this.twice ? 0.1 : 1.7 + 2.1 * chance, this.twice = this.nextBlink < 1;
      }
      let b = this.since, k2 = b < 0 ? 0 : b < SHUTS ? b / SHUTS : b < SHUTS + SHUT ? 1 : Math.max(0, 1 - (b - SHUTS - SHUT) / OPENS);
      this.close(k2 * k2 * (3 - 2 * k2));
    } else
      this.open += dt, moved && this.close(0), this.nextBlink -= dt, this.nextBlink <= 0 && !(tempo.every > 0 && this.clock > tempo.every - 0.6) && (this.since = 0);
  }
};

// src/player/paint/hair.ts
var CROWN = [
  [1.253, 1.326, 1630, 1634, 1637, 1617, 1623, 1629],
  [1.161, 1.227, 1633, 1634, 1642, 1626, 1620, 1625],
  [0.947, 1.161, 1657, 1645, 1633, 1629, 1629, 1626],
  [0.866, 0.99, 1622, 1642, 1656, 1620, 1629, 1630],
  [0.797, 0.866, 1649, 1642, 1650, 1633, 1631, 1638],
  [0.582, 0.705, 1642, 1630, 1625, 1618, 1613, 1604],
  [0.427, 0.571, 1617, 1618, 1634, 1604, 1610, 1612],
  [0.32, 0.407, 1613, 1613, 1620, 1604, 1604, 1607],
  [0.243, 0.283, 1621, 1618, 1617, 1602, 1594, 1590],
  [0.038, 0.221, 1604, 1607, 1617, 1593, 1598, 1590],
  [-0.019, 0.026, 1610, 1605, 1604, 1589, 1593, 1593],
  [-0.247, -0.103, 1612, 1605, 1607, 1593, 1597, 1594],
  [-0.341, -0.285, 1613, 1618, 1622, 1596, 1602, 1609],
  [-0.548, -0.349, 1633, 1614, 1612, 1609, 1605, 1596],
  [-0.725, -0.587, 1644, 1638, 1630, 1625, 1621, 1617],
  [-1.326, -1.253, 1637, 1634, 1630, 1629, 1623, 1617],
  [-1.227, -1.161, 1642, 1634, 1633, 1625, 1620, 1626],
  [-1.161, -0.947, 1633, 1645, 1657, 1626, 1629, 1629],
  [-0.99, -0.866, 1656, 1642, 1622, 1630, 1629, 1620]
], MIDDLE2 = [
  [1.027, 1.1, 1550, 1566, 1572, 1540, 1548, 1562],
  [0.829, 1.006, 1545, 1549, 1558, 1538, 1541, 1550],
  [0.688, 0.733, 1558, 1554, 1546, 1524, 1520, 1522],
  [0.586, 0.685, 1533, 1534, 1545, 1518, 1525, 1524],
  [0.428, 0.457, 1530, 1536, 1530, 1514, 1510, 1516],
  [0.358, 0.422, 1512, 1518, 1526, 1508, 1514, 1514],
  [-0.33, -0.296, 1524, 1528, 1522, 1511, 1506, 1512],
  [-0.443, -0.414, 1525, 1530, 1525, 1512, 1508, 1514],
  [-0.667, -0.516, 1542, 1529, 1525, 1522, 1518, 1514],
  [-0.694, -0.668, 1538, 1542, 1538, 1525, 1520, 1525],
  [-1.1, -1.027, 1572, 1566, 1550, 1562, 1548, 1540],
  [-1.006, -0.829, 1558, 1549, 1545, 1550, 1541, 1538]
], LOW2 = [
  [1.252, 1.7, 1327, 1316, 1312, 1303, 1303, 1297],
  [0.983, 1.251, 1312, 1307, 1303, 1292, 1297, 1288],
  [0.617, 0.865, 1290, 1293, 1314, 1268, 1281, 1277],
  [0.296, 0.382, 1297, 1290, 1277, 1240, 1246, 1259],
  [0.051, 0.244, 1261, 1263, 1279, 1241, 1252, 1242],
  [-0.175, 0.051, 1269, 1257, 1258, 1242, 1234, 1244],
  [-0.277, -0.216, 1272, 1281, 1288, 1250, 1237, 1247],
  [-0.68, -0.496, 1294, 1279, 1285, 1271, 1268, 1253],
  [-0.772, -0.703, 1281, 1299, 1310, 1266, 1268, 1274],
  [-1.164, -0.984, 1307, 1299, 1310, 1290, 1270, 1288],
  [-1.462, -1.157, 1277, 1303, 1321, 1272, 1285, 1292]
], BROW2 = [
  [-0.28, -0.16, 1633, 1629, 1630, 1607, 1614, 1607],
  [-0.128, 0.048, 1631, 1625, 1626, 1605, 1611, 1609],
  [0.056, 0.176, 1626, 1627, 1633, 1611, 1612, 1604],
  [0.28, 0.433, 1629, 1629, 1638, 1625, 1613, 1610],
  [0.384, 0.505, 1644, 1633, 1625, 1634, 1625, 1617],
  [-0.593, -0.4, 1625, 1636, 1634, 1618, 1621, 1611],
  [-0.417, -0.368, 1625, 1625, 1627, 1616, 1618, 1621]
], LOCK = [[-0.9, 0.15, 1648, 1636, 1634, 1632, 1625, 1612], [0.15, 0.9, 1638, 1638, 1650, 1624, 1628, 1626]], WEDGES = [
  [1.22, 1617, 1.138, 1554, 0.0255],
  [0.757, 1593, 0.633, 1484, 0.0255],
  [0.978, 1524, 1.384, 1426, 0.0195],
  [0.467, 1586, 0.512, 1496, 0.0246],
  [0.268, 1586, 0.269, 1524, 0.0205],
  [-0.282, 1604, -0.37, 1490, 0.0295],
  [0.781, 1538, 1.125, 1426, 0.0492],
  [0.533, 1470, 0.788, 1358, 0.0246],
  [-0.672, 1406, -0.857, 1314, 0.0246],
  [-0.4, 1458, -0.475, 1382, 0.0131],
  [0.466, 1382, 0.508, 1298, 0.0213],
  [-0.426, 1334, -0.399, 1242, 0.0164],
  [-0.272, 1233, -0.32, 1165, 0.024],
  [0.201, 1202, 0.204, 1117, 0.0262],
  [0.349, 1241, 0.392, 1165, 0.0225],
  [-1.088, 1255, -1.062, 1140, 0.03],
  [-0.515, 1255, -0.478, 1184, 0.015],
  [0.685, 1255, 0.561, 1140, 0.018],
  [-0.565, 1622, -0.858, 1426, 0.0738],
  [-1.22, 1617, -1.138, 1554, 0.0255],
  [-0.978, 1524, -1.384, 1426, 0.0195],
  [0.444, 1665, 0.165, 1685, 0.0295],
  [0.775, 1684, 0.603, 1690, 0.0197],
  [0.027, 1689, -0.253, 1681, 0.0197]
], BROW_WEDGES = [[0.339, 1590, 0.406, 1571, 6e-3], [-0.595, 1605, -0.645, 1588, 7e-3], [0.052, 1610, 0.069, 1584, 6e-3], [-0.502, 1609, -0.579, 1587, 6e-3], [-0.2, 1602, -0.17, 1572, 6e-3], [0.17, 1600, 0.205, 1568, 6e-3]], STREAKS = [[-0.42, 1360, -0.4, 1338, 0.1], [-0.16, 1372, -0.14, 1336, 0.12], [0.06, 1366, 0.1, 1328, 0.14], [0.28, 1374, 0.3, 1342, 0.1], [0.5, 1358, 0.52, 1334, 0.08]], list = (row) => row.map((v) => v.toFixed(4)).join(", "), patches = (rows) => rows.map((r) => `pale = max(pale, daub(p, w, ${list(r)}));`).join(`
        `), wedges = (rows, to2 = "dark") => rows.map((r) => `${to2} = max(${to2}, wedge(p, w, ${list(r)}));`).join(`
        `), PAINT = `
// How much of a spot \`w\` wide lies between \`a\` and \`b\`.
float within(float v, float a, float b, float w) { return clamp((min(v + 0.5 * w, b) - max(v - 0.5 * w, a)) / w, 0.0, 1.0); }
// Tips of fine hairs, no two alike.
float comb(float x) { float k = x * 14.0 + 0.4 * sin(x * 37.0), i = floor(k), f = fract(k), h = fract(sin(i * 91.7) * 437.5); return h * h * max(0.0, 1.0 - abs(f - 0.5) * 3.4); }
float daub(vec2 p, vec2 w, float x0, float x1, float a, float b, float c, float d, float e, float f) {
    if (p.x < x0 - w.x || p.x > x1 + w.x) { return 0.0; }
    float t = clamp((p.x - x0) / (x1 - x0), 0.0, 1.0) * 2.0 - 1.0, k = pow(abs(t), 1.8);
    float top = mix(b, t < 0.0 ? a : c, k) + 5.0 * comb(p.x), low = mix(e, t < 0.0 ? d : f, k) - 5.0 * comb(p.x + 0.31);
    return within(p.x, x0, x1, w.x) * within(p.y, low, top, w.y);
}
float wedge(vec2 p, vec2 w, float x0, float y0, float x1, float y1, float wide) {
    float t = (p.y - y0) / (y1 - y0);
    if (t <= 0.0 || t >= 1.0) { return 0.0; }
    float x = mix(x0, x1, t), h = 2.0 * t * (1.0 - t) * wide;
    return within(p.x, x - h, x + h, w.x);
}
// A line through five points, each a height and a place across, from the top down.
float course(float y, vec2 a, vec2 b, vec2 c, vec2 d, vec2 e) {
    return y > b.x ? mix(b.y, a.y, clamp((y - b.x) / (a.x - b.x), 0.0, 1.0)) : y > c.x ? mix(c.y, b.y, (y - c.x) / (b.x - c.x)) : y > d.x ? mix(d.y, c.y, (y - d.x) / (c.x - d.x)) : mix(e.y, d.y, clamp((y - e.x) / (d.x - e.x), 0.0, 1.0));
}
vec3 decorate(vec3 base, float kind, out float drawn) {
    drawn = 0.0;
    float part = floor(vArt.x / 10.0), c = base.r * 50.0, wide = base.g * 2000.0, own = base.b * 50.0;
    vec2 at = vec2(vArt.x - part * 10.0 - 5.0, vArt.y * 1000.0), w = max(fwidth(at), vec2(1.0e-4)), p = at;
    float inside = (1.0 - abs(c)) * wide, fine = max(fwidth(inside), 1.0e-3), y = at.y;
    vec3 navy = mix(vec3(0.074, 0.060, 0.088), vec3(0.080, 0.064, 0.108), smoothstep(1500.0, 1000.0, y)), shade = vec3(0.030, 0.023, 0.044), tint = vec3(0.330, 0.290, 0.440), line = vec3(0.008, 0.005, 0.013);
    float pale = 0.0, dark = 0.0, ink = 0.0;
    vec3 col = navy;
    gSoi = at.x * (part == 0.0 ? 1.4 : 0.6) + c * (part == 2.0 ? 0.55 : 0.10) + part * 3.7 + 0.012 * sin(y * 0.021 + at.x * 9.0); gMai = part == 2.0 && at.x < 1.5 ? 1.0 : 0.0;
    // Where two strands part a line begins, thin at first.
    float edge = within(inside, -1.0, 0.95 * smoothstep(0.0, 0.15, own), fine) * smoothstep(0.0, 0.04, own);
    // The pale bands slide a little over her head as the eye rises.
    float slide = clamp(normalize(cameraPosition - vWorld).y, -0.6, 0.8) * 16.0;
    if (part == 0.0) {
        ${wedges(WEDGES)}
        // One sheet lies over the next in a V, and shades it.
        float l = course(y, vec2(1500.5, 0.252), vec2(1450.0, 0.229), vec2(1393.9, 0.172), vec2(1365.9, 0.106), vec2(1309.8, 0.000)), r = course(y, vec2(1490.1, -0.275), vec2(1450.0, -0.264), vec2(1418.0, -0.253), vec2(1385.9, -0.205), vec2(1333.9, -0.059));
        float hem = 1436.0 + (p.x > 0.007 ? (p.x - 0.007) * 309.9 : (0.007 - p.x) * 225.8) - 26.0 * max(0.0, 0.25 - abs(p.x - 0.007)) * abs(p.x - 0.007) * 16.0;
        float under = within(p.x, r, l, w.x) * within(y, 1310.0, hem, w.y);
        dark = max(dark, under * smoothstep(1372.0, 1418.0, y + 60.0 * abs(p.x)) * 1.12);
        ink = max(ink, max(within(p.x, l - 0.0055, l + 0.0055, w.x) * step(1310.0, y) * smoothstep(1500.0, 1455.0, y) * smoothstep(1310.0, 1335.0, y), within(p.x, r - 0.0050, r + 0.0050, w.x) * step(1334.0, y) * smoothstep(1495.0, 1455.0, y) * smoothstep(1334.0, 1355.0, y)));
        // Toward its point every strand darkens from its edges in.
        float left = 1.0 - pow(clamp((own + 0.20) / 1.02, 0.0, 1.0), 4.5);
        dark = max(dark, 0.92 * within(abs(c - 0.16 * sign(p.x) * step(0.1, abs(p.x)) * smoothstep(-0.2, 0.3, own)) * wide, left * wide, 1.0e4, fine));
        p.y -= slide;
        if (p.y > 1580.0) {
        ${patches(CROWN)}
        } else if (p.y > 1490.0) {
        ${patches(MIDDLE2)}
        pale *= 0.50;
        } else if (p.y > 1225.0 && p.y < 1335.0) {
        ${patches(LOW2)}
        pale *= 0.45;
        }
        pale *= 1.0 - 0.8 * dark;
    } else if (part == 1.0) {
        ${wedges(BROW_WEDGES)}
        edge *= step(abs(p.x), 0.72);
        // The locks shade it along their edge.
        dark = max(dark, 1.1 * within(abs(p.x), 0.145 + 0.0676 * sqrt(max(0.0, 1671.0 - y)) + 0.012 * max(0.0, y - 1671.0), 0.192 + 0.025 * smoothstep(1620.0, 1650.0, y) + 0.0591 * sqrt(max(0.0, 1675.0 - y)), w.x));
        // Each strand has a darker flank beside the one that lies over it.
        dark = max(dark, 0.8 * smoothstep(0.0, 0.04, own) * within((1.0 - c * sign(p.x)) * wide, -1.0, 3.0 * smoothstep(-0.02, 0.25, own) * smoothstep(1.0, 0.4, own), fine));
        p.y -= slide;
        ${patches(BROW2)}
        pale *= 1.0 - dark;
    } else if (part == 2.0 && p.x < 1.5) {
        // At the crown it is one with the rest: only a short curved stroke shows where it begins.
        float root = within(y, 1683.0, 1697.0, w.y) * smoothstep(1682.0, 1689.0, y);
        edge = c < 0.0 ? within(inside, -1.0, 1.0, fine) * smoothstep(0.02, 0.05, own) : within(inside, -1.0, 1.0, fine) * max(root, smoothstep(0.10, 0.17, own));
        p.x = c;
        dark = max(dark, 0.8 * step(0.0, c) * smoothstep(1505.0, 1495.0, y) * within(inside, -1.0, 2.6 * smoothstep(1500.0, 1420.0, y) * smoothstep(1240.0, 1300.0, y), fine));
        float lit = 0.0;
        ${wedges(STREAKS, "lit")}
        pale = 0.75 * lit;
        p.y -= slide;
        ${patches(LOCK)}
        pale *= 1.0 - dark;
    } else if (part == 2.0 && vArt.x - 25.0 > 4.15) {
        // T\xF3c ch\u1EA3i ng\u01B0\u1EE3c: m\u1ED9t v\xE0nh s\xE1ng quanh \u0111\u1EC9nh. \u0110u\xF4i ng\u1EF1a: v\u1EC7t s\xE1ng \u1EDF ch\u1ED7 v\u1ED3ng v\xE0 r\u1EA3i r\xE1c d\u1ECDc l\u1ECDn.
        float strand = c + p.x * 3.0, high = vArt.x - 25.0 > 4.55 ? 1.0 : 0.0;
        pale = 0.75 * within(y, mix(1640.0, 1712.0, high) + 9.0 * comb(strand), mix(1662.0, 1732.0, high) - 9.0 * comb(strand * 1.3), w.y) * within(abs(c), -1.0, 0.74, max(fwidth(c), 1.0e-3));
        pale = max(pale, high * 0.45 * within(y, 1498.0 + 12.0 * comb(strand), 1524.0 - 12.0 * comb(strand * 1.7), w.y) * within(abs(c), -1.0, 0.60, max(fwidth(c), 1.0e-3)));
        dark = max(dark, 0.80 * smoothstep(0.50, 1.0, abs(c)));
        float streak = abs(c - 0.30); ink = max(ink, 0.55 * within(streak, -1.0, 0.030, max(fwidth(c), 1.0e-3)) * smoothstep(0.1, 0.3, own));
    } else if (part == 2.0) {
        // B\xFAi t\xF3c v\xE0 c\xE1c l\u1ECDn cu\u1ED1n: m\u1ED9t v\u1EC7t s\xE1ng ngang l\u01B0ng l\u1ECDn.
        pale = 0.9 * within(y, 1748.0 + 6.0 * comb(c + p.x), 1757.0 - 5.0 * comb(c * 1.3), w.y) * within(abs(c), -1.0, 0.72, max(fwidth(c), 1.0e-3));
        dark = max(dark, 0.55 * smoothstep(0.55, 1.0, abs(c)));
    } else if (part == 3.0 || part == 6.0 || part == 8.0) {
        col = shade * 0.85;
        edge = 0.0;
    } else if (part > 3.5 && !(part == 7.0 && at.x > 1.5)) {
        // Her hair is blue on its inner side, darker up where little light comes in.
        col = mix(vec3(0.110, 0.078, 0.190), vec3(0.060, 0.045, 0.100), smoothstep(1440.0, 1490.0, y));
        col = mix(col, shade, part == 7.0 ? smoothstep(1452.0, 1470.0, y) : smoothstep(1510.0, 1535.0, y));
        float k = at.x * 6.0, i = floor(k), h = fract(sin(i * 57.3) * 311.7);
        ink = 0.85 * within(fract(k), 0.5, 0.5 + 0.055 * smoothstep(0.0, 40.0, y - 1100.0 - 160.0 * h) * step(0.45, h), max(fwidth(k), 1.0e-3));
        line = vec3(0.022, 0.014, 0.050);
    }
    col = mix(col, shade, min(1.0, dark));
    col = mix(col, tint, pale);
    return mix(col, line, max(ink, edge));
}
vec3 finish(vec3 c, vec3 base, float kind, float lit, vec3 n, vec3 v) {
    // In the drawings her hair is almost flat: what lies in shade is only a little darker, and its rim is not lighter.
    float rim = smoothstep(0.60, 0.80, 1.0 - max(0.0, dot(n, v)));
    return c + base * (vec3(0.16, 0.15, 0.10) * (1.0 - lit) - 0.75 * (0.10 + 0.30 * lit) * rim) - vec3(0.014, 0.017, 0.025) * rim;
}
`, BEND = `
    float held = floor(color.a), near = max(0.0, uSide * (mod(held, 2.0) * 2.0 - 1.0)), moved = floor(held * 0.5);
    vPaint.a = color.a - held;
    // Seen from behind, the locks come straight toward the eye instead, which sees nothing of it: sideways, they would stand off her cheek there. Only their
    // roots stay over the edge of the fringe.
    float grown = length(uAhead), lock = step(2.0, mod(floor(uv.x / 10.0), 5.0)) * smoothstep(1.645, 1.570, uv.y);
    vec3 eye = normalize(cameraPosition - at.xyz) * grown, outward = mix(cross(vec3(0.0, 1.0, 0.0), uAhead) * sign(uSide), eye, lock * smoothstep(0.0, -0.22, dot(eye, uAhead) / (grown * grown)));
    at.xyz += near * (outward * floor(moved / 512.0) - uAhead * mod(moved, 512.0) / 8.0);
`;

// src/player/toon.ts
var CLOTH = 1, GEAR = 2;
function tone(kind, open = 0.5) {
  return (kind + Math.max(0.05, Math.min(0.95, open))) / 4;
}
var CHON = { uDa: { value: new Color4(1, 1, 1) }, uToc: { value: new Color4(1, 1, 1) }, uTocNgon: { value: new Color4(1, 1, 1) }, uTocBat: { value: 0 }, uSan: { value: -1e3 }, uMa: { value: 0 }, uBac: { value: 0 } };
function lit() {
  return { uAura: { value: new Color4(0, 0, 0) }, uKey: light.uKey, uKeyTint: light.uKeyTint, uAir: light.uAir, uDusk: light.uDusk, ...CHON, ...AO_U };
}
var vertex = (head, bend) => `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_vertex>
#include <skinning_pars_vertex>
${LAMPS}
varying vec4 vPaint;
varying vec2 vArt;
varying vec3 vN;
varying vec3 vWorld;
varying vec3 vLamp;
uniform float uSan;
${head}
void main() {
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    vPaint = color; vArt = uv;
    vec4 at = modelMatrix * vec4(transformed, 1.0);
    ${bend}
    at.y = max(at.y, uSan);
    vWorld = at.xyz;
    vN = normalize((modelMatrix * vec4(objectNormal, 0.0)).xyz);
    vec3 transformedNormal = normalize((viewMatrix * vec4(vN, 0.0)).xyz);
    vec4 worldPosition = at;
    vec4 mvPosition = viewMatrix * at;
    vLamp = lamplight(mvPosition.xyz, transformedNormal);
    gl_Position = projectionMatrix * mvPosition;
    #include <shadowmap_vertex>
}`;
function toon(paint, sheet, bend = "") {
  return new ShaderMaterial({ vertexColors: !0, uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...lit(), uMap: { value: sheet }, uSide: SIDE, uAhead: AHEAD }, lights: !0, vertexShader: vertex(`uniform float uSide;
uniform vec3 uAhead;`, bend), fragmentShader: fragment(`uniform sampler2D uMap;
` + paint) });
}
var CHEEK = `
uniform float uSide;
uniform vec3 uAhead;
uniform vec3 uMiddle;
float cheek(vec3 at, vec2 spot) {
    if (uSide == 0.0 || spot.y < 1424.0 || spot.y > 1590.0 || abs(spot.x) > 90.0) { return 0.0; }
    // Only the near cheek at first. Close to true profile the far one goes with it, or a strip of it would show past her nose.
    float x = spot.x * sign(uSide), part = abs(uSide) * (x < 0.0 ? smoothstep(0.86, 1.0, abs(uSide)) : 1.0);
    x = abs(x);
    // How far forward the side drawing has the eye, and lower down the corner of the mouth.
    float o = x - 19.4, m = x - 14.0, eye = 70.8 - (o < 0.0 ? 1.6 * o : 0.356 * o + 0.0089 * o * o), mouth = 68.7 - (m < 0.0 ? 0.98 * m : 0.45 * m + 0.0080 * m * m) + 2.0 * max(0.0, 6.0 - x);
    // Above the brows her forehead comes forward again.
    float most = mix(mouth, eye, smoothstep(1438.0, 1462.0, spot.y)) + 1.1 * max(0.0, spot.y - 1516.0), ahead = dot(at - uMiddle, uAhead) / dot(uAhead, uAhead) - 6.0;
    return part * max(0.0, ahead - most) * smoothstep(1424.0, 1431.0, spot.y);
}
/** Her far ear draws in to her head: from below its lobe would show under her jaw like a bump on it. */
float tuck(vec3 at, vec2 spot) {
    return spot.x > 200.0 && spot.y > 1400.0 ? 0.35 * smoothstep(-0.70, -0.80, dot(normalize(at - uMiddle), normalize(cameraPosition - uMiddle))) : 0.0;
}`, THEO_MA = "at.xyz -= uAhead * cheek((modelMatrix * vec4(aGoc, 1.0)).xyz, uv);";
function toonRau() {
  return new ShaderMaterial({ vertexColors: !0, uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...lit(), uSide: SIDE, uAhead: AHEAD, uMiddle: MIDDLE }, lights: !0, vertexShader: vertex(CHEEK + `
attribute vec3 aGoc;`, THEO_MA), fragmentShader: fragment(`
vec3 decorate(vec3 base, float kind, out float drawn) {
    drawn = 0.0; float c = base.r * 2.0 - 1.0, k = base.g, w = max(fwidth(c), 1.0e-3); gSoi = c * 0.16 + base.b * 7.3; gMai = 0.5;
    vec3 col = mix(vec3(0.066, 0.060, 0.084), vec3(0.120, 0.120, 0.165), 0.8 * smoothstep(0.45, 0.10, abs(c + 0.15)) * smoothstep(0.05, 0.30, k) * smoothstep(0.80, 0.45, k));
    col = mix(col, vec3(0.030, 0.027, 0.044), 0.75 * smoothstep(0.62, 0.95, abs(c)));
    float soi = min(abs(c - 0.34), abs(c + 0.42)); return mix(col, vec3(0.022, 0.019, 0.032), 0.65 * smoothstep(0.05 + w, 0.05, soi) * smoothstep(0.08, 0.25, k) * smoothstep(0.35, 0.10, w));
}
vec3 finish(vec3 c, vec3 base, float kind, float lit, vec3 n, vec3 v) { return c + base * vec3(0.16, 0.15, 0.10) * (1.0 - lit); }`) });
}
function toonFace(face) {
  return new ShaderMaterial({
    vertexColors: !0,
    uniforms: { ...UniformsUtils.clone(UniformsLib.lights), ...lit(), uCurve: face.uniforms.uCurve, uSlant: face.uniforms.uSlant, uClosed: face.uniforms.uClosed, uSide: face.uniforms.uSide, uAhead: face.uniforms.uAhead, uMiddle: face.uniforms.uMiddle, uBehind: face.uniforms.uBehind, ...CHINH },
    lights: !0,
    vertexShader: vertex(CHEEK, "at.xyz -= uAhead * cheek(at.xyz, uv); at.xyz = mix(at.xyz, uMiddle, tuck(at.xyz, uv));"),
    fragmentShader: fragment(FACE + `
float gDrawn;
vec3 decorate(vec3 base, float kind, out float drawn) { vec3 c = drawFace(base, vArt, drawn); gDrawn = drawn; return c; }
vec3 finish(vec3 c, vec3 base, float kind, float lit, vec3 n, vec3 v) {
    // The shade under her jaw and beside her fringe, as models/head.ts painted it into the tone, with a clear edge. Eyes and brows stay clear of it.
    float under = (0.80 - 4.0 * vPaint.a) / 0.03;
    // Flat colour: neither being lit a little less nor the rim of light may draw a faint edge across her cheek.
    c = c * (1.0 + (1.0 - lit) * vec3(0.14, 0.31, 0.34)) - base * (0.02 + 0.06 * lit) * smoothstep(0.60, 0.80, 1.0 - max(0.0, dot(n, v)));
    return c * mix(vec3(1.0), vec3(0.80, 0.65, 0.65), (1.0 - gDrawn) * clamp((under - 0.5) / max(fwidth(under), 1.0e-4) + 0.5, 0.0, 1.0));
}`)
  });
}
function fragment(paint) {
  return `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 uAura;
uniform vec3 uKey;
uniform vec3 uKeyTint;
uniform vec3 uAir;
uniform vec3 uDusk;
uniform vec3 uDa; uniform vec3 uToc; uniform vec3 uTocNgon; uniform float uTocBat; uniform float uMa; uniform float uBac;
/** Ch\u1ED7 \u0111\u1EE9ng ngang m\xE1i t\xF3c, \u0111\u1EC3 chia s\u1EE3i b\u1EA1c, v\xE0 ph\u1EA7n b\u1EA1c s\u1EDBm h\u01A1n (t\xF3c mai). decorate c\u1EE7a t\xF3c v\xE0 r\xE2u \u0111\u1EB7t hai s\u1ED1 n\xE0y. */
float gSoi = 0.0, gMai = 0.0;
varying vec4 vPaint;
varying vec2 vArt;
varying vec3 vN;
varying vec3 vWorld;
varying vec3 vLamp;
/** How far a spot may shine past the limit below: the whites of her eyes a little, the lights in them a lot. */
float gBright;
${paint}
vec3 nhuom(vec3 p) {
    float k = dot(p, vec3(0.3, 0.4, 0.3)) / 0.066; vec3 goc = mix(uToc, uTocNgon, smoothstep(1600.0, 1050.0, vArt.y * 1000.0));
    return k < 1.0 ? goc * mix(0.22, 1.0, k * k) : mix(goc, min(vec3(0.95), goc * 1.5 + 0.10), clamp((k - 1.0) / 3.5, 0.0, 1.0));
}
float soiHat(float i) { return fract(sin(i * 91.17) * 437.58); }
/** T\xF3c b\u1EA1c: t\u1EEBng s\u1EE3i to nh\u1ECF kh\xE1c nhau chuy\u1EC3n sang tr\u1EAFng b\u1EA1c, nh\xECn xa th\xEC ho\xE0 l\u1EA1i. */
vec3 toBac(vec3 mau, vec3 goc) {
    float k = dot(goc, vec3(0.3, 0.4, 0.3)) / 0.066, w = fwidth(gSoi) * 1.4;
    vec3 trang = k < 1.0 ? vec3(0.50, 0.52, 0.60) * mix(0.30, 1.0, k * k) : mix(vec3(0.50, 0.52, 0.60), vec3(0.86, 0.88, 0.94), clamp((k - 1.0) / 2.6, 0.0, 1.0));
    float muc = clamp(uBac + gMai * uBac * (1.0 - uBac) * 0.9, 0.0, 1.0), s = gSoi, t = 0.0, can = 0.0;
    for (int i = 0; i < 3; i++) { float f = i == 0 ? 9.0 : i == 1 ? 23.0 : 51.0, u = s * f, a = floor(u), e = smoothstep(0.0, 1.0, fract(u)), g = (i == 0 ? 0.45 : 0.35) * smoothstep(1.2, 0.4, w * f); t += g * mix(soiHat(a + 7.0 * float(i)), soiHat(a + 1.0 + 7.0 * float(i)), e); can += g; }
    mau = mix(mau, trang * 0.42, 0.62 * muc);
    float n = can > 0.01 ? t / can : 0.5, che = mix(muc, smoothstep(-0.10, 0.10, n - mix(0.76, 0.32, muc)), clamp(can * 1.4, 0.0, 1.0));
    return mix(mau, trang, muc >= 0.99 ? 1.0 : che * mix(0.66, 0.95, muc));
}
void main() {
    float code = clamp(vPaint.a, 0.0, 0.999) * 4.0, kind = floor(code), open = code - kind;
    float skin = step(kind, 0.5), gear = step(1.5, kind) * step(kind, 2.5), hair = step(2.5, kind), cloth = 1.0 - skin - gear - hair;
    float drawn;
    gBright = 0.0;
    vec3 paint = decorate(vPaint.rgb * mix(vec3(1.0), uDa, skin), kind, drawn), n = normalize(vN), v = normalize(cameraPosition - vWorld);
    if (hair > 0.5) { vec3 goc = paint; if (uTocBat > 0.5) { paint = nhuom(paint); } if (uBac > 0.001) { paint = toBac(paint, goc); } }
    // One tone of shade. The world's shadows join it instead of darkening it twice.
    float turned = dot(n, uKey) * 0.5 + 0.5 + (open - 0.5) * mix(0.9, 0.45, cloth);
    // Where things lie close together the model is painted less open (\`models/shade.ts\`): that shade stays, whichever way the light falls.
    float deep = smoothstep(0.50, 0.08, open);
    float lit = smoothstep(mix(0.47, 0.495, cloth), mix(0.57, 0.525, cloth), turned) * mix(1.0, smoothstep(0.15, 0.85, getShadowMask()), mix(0.75, 0.90, cloth));
    lit *= 1.0 - 0.75 * deep * cloth;
    // White cloth is shaded in lavender, black things in deep blue.
    float dark = smoothstep(0.30, 0.10, dot(paint, vec3(0.2126, 0.7152, 0.0722)));
    // Her face, painted with the most open tone, is lit from wherever it is seen.
    lit = mix(lit, max(lit, 0.92), skin * step(0.76, open));
    vec3 shade = skin * vec3(0.93, 0.76, 0.73) + cloth * mix(vec3(0.640, 0.620, 0.780), vec3(0.50, 0.50, 0.62), dark) + gear * vec3(0.52, 0.52, 0.64) + hair * vec3(0.60, 0.60, 0.74);
    // Painted eyes and lips stay clear when her face turns from the light.
    shade = mix(shade, vec3(0.97, 0.93, 0.94), skin * drawn * 0.8);
    // Shaded cloth is lighter where it faces the viewer and darker round the sides, so that it never goes flat.
    shade *= mix(1.0, mix(0.90, 1.12, smoothstep(0.45, 0.90, dot(n, v))), cloth);
    shade *= 0.92 + 0.12 * n.y;
    vec3 c = paint * mix(shade, uKeyTint, lit) * mix(vec3(1.0), mix(vec3(1.14, 1.17, 1.19), vec3(1.24, 1.22, 1.24), step(0.76, open)), skin * (1.0 - 0.7 * drawn));
    // Shade between things that touch: warm and faint on skin.
    c *= mix(vec3(1.0), cloth * vec3(0.66, 0.64, 0.74) + skin * vec3(0.90, 0.80, 0.77) + gear * vec3(0.66, 0.66, 0.72) + hair * vec3(0.80, 0.80, 0.86), deep);
    float facing = max(0.0, dot(n, v)), edge = smoothstep(0.60, 0.80, 1.0 - facing);
    // A thin rim of light keeps black things clear of a dark room.
    c += (paint * (0.10 + 0.30 * lit) + vec3(0.020, 0.024, 0.036) * dark) * edge * (1.0 - 0.80 * skin);
    // Hard things catch a crisp band of light.
    float shine = dot(n, normalize(v + uKey));
    c += gear * (paint * 0.9 + 0.035) * smoothstep(0.90, 0.95, shine) * (0.35 + 0.65 * lit);
    c = finish(c, paint, kind, lit, n, v);
    // The room's own light. Her skin takes on less of it and stays warm.
    vec3 air = mix(uDusk, uAir, lit);
    c *= mix(air, mix(vec3(1.0), vec3(1.05, 1.0, 0.95) * dot(air, vec3(0.333)), 0.6), skin);
    // Paint stays below the brightness where things start to glow (a bloom pass from 0.92 up).
    float most = mix(0.87, 0.88, skin);
    c *= most / max(most, dot(c, vec3(0.2126, 0.7152, 0.0722)));
    // Coloured light tints white cloth; it never pushes it past white, where it would start to glow.
    float ceiling_ = max(0.93, max(c.r, max(c.g, c.b)));
    c += paint * vLamp * (0.22 + 0.75 * edge) + uAura * (0.30 + 0.70 * edge) * mix(vec3(1.0), paint, 0.5);
    c *= min(1.0, ceiling_ / max(0.001, max(c.r, max(c.g, c.b))));
    // No light may push her skin over that brightness.
    c *= mix(1.0, 0.89 / max(0.89, dot(c, vec3(0.2126, 0.7152, 0.0722))), skin);
    // T\xE2m ma: ch\xECm trong b\xF3ng t\u1ED1i t\xEDm s\u1EABm, vi\u1EC1n ng\u01B0\u1EDDi \u0111\u1ECF t\xEDm.
    c = mix(c, vec3(0.055, 0.040, 0.085) * (0.35 + 2.2 * dot(c, vec3(0.3, 0.5, 0.2))) + vec3(0.42, 0.05, 0.30) * pow(1.0 - facing, 2.2), uMa * (1.0 - 0.75 * smoothstep(0.14, 0.30, gBright)) * (1.0 - skin * smoothstep(0.10, 0.30, paint.r - 2.0 * max(paint.g, paint.b))));
    c *= 1.0 + gBright;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;
}
var inkOf = (face, bend = "", dau = "") => new ShaderMaterial({
  uniforms: { uPixel: light.uPixel, uTurned: TURNED, uSide: SIDE, uAhead: AHEAD, uMiddle: MIDDLE, uFace: { value: face }, uSoft: { value: bend === "" ? 0 : 1 }, uSan: CHON.uSan },
  side: BackSide,
  vertexColors: !0,
  vertexShader: `
${CHEEK}
${dau}
uniform float uPixel;
uniform float uTurned;
uniform float uFace;
uniform float uSoft;
uniform float uSan;
varying vec4 vPaint;
varying float vShown;
#include <skinning_pars_vertex>
void main() {
    #include <beginnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <begin_vertex>
    #include <skinning_vertex>
    vPaint = color;
    vec4 at = modelMatrix * vec4(transformed, 1.0);
    ${bend}
    vec3 n = normalize((modelMatrix * vec4(objectNormal, 0.0)).xyz);
    float far = distance(cameraPosition, at.xyz);
    vShown = 1.0;
    // V\xE1y trong nhi\u1EC1u n\u1EBFp s\xE1t nhau: kh\xF4ng k\u1EBB vi\u1EC1n, k\u1EBBo n\xE9t vi\u1EC1n chui qua th\xE0nh \u0111\u1ED1m.
    if (uFace < 0.5 && uSoft < 0.5 && uv.x >= 20.0 && uv.x < 30.0 && color.a > 0.25 && color.a < 0.5) { vShown = 0.0; }
    // M\u1EB7t l\xF3t c\u1EE7a \xE1o ngo\xE0i v\xE0 tay \xE1o c\u0169ng v\u1EADy.
    if (uFace < 0.5 && uSoft < 0.5 && uv.y > 3.5 && uv.x >= 10.0 && uv.x < 40.0) { vShown = 0.0; }
    if (uFace > 0.5) {
        // Nose and lips, known by their place on her face in millimetres, have a line only when she is seen from the side: from the front one that comes and
        // goes there reads as dirt. The tip of her nose gets it first, bridge and lips when she is nearly in profile.
        float nose = smoothstep(1420.0, 1425.0, uv.y) * smoothstep(1487.0, 1480.0, uv.y) * smoothstep(20.0, 15.0, abs(uv.x)), tip = smoothstep(17.0, 7.0, abs(uv.y - 1460.0));
        vShown = mix(1.0, smoothstep(mix(0.80, 0.22, tip), mix(1.0, 0.42, tip), uTurned), nose);
        // The middle of the cheek toward the viewer needs none. It is pressed back, and from afar, where the outline is thick, that would come through as a
        // line under her eye. From well to the side the hollow beside her nose is part of it. The edge of her jaw keeps its line.
        float x = uv.x * sign(uSide), above = smoothstep(1410.0, 1413.0, uv.y - 0.6 * x), aside = abs(uSide);
        float hollow = smoothstep(6.0, 8.0, x) * smoothstep(1478.0, 1475.0, uv.y) * smoothstep(0.88, 0.97, aside), middle = smoothstep(13.0, 16.0, x) * smoothstep(1524.0, 1518.0, uv.y) * smoothstep(0.02, 0.15, aside);
        vShown *= 1.0 - smoothstep(66.0, 60.0, x) * above * max(hollow, middle);
        // Where her ear grows out of her head it has none, in front and behind.
        if (uv.x > 200.0 && uv.y > 1400.0) { float across = uv.x - 300.0; vShown *= across > -22.0 ? smoothstep(9.0, 4.0, across) : smoothstep(-53.0, -48.0, across); }
        // The outline goes back with her cheeks, or it would stand out past them.
        at.xyz -= uAhead * cheek(at.xyz, uv);
        at.xyz = mix(at.xyz, uMiddle, tuck(at.xyz, uv));
    }
    at.xyz += n * clamp(far * uPixel * 1.6, 0.0004, 0.006) * vShown;
    at.y = max(at.y, uSan);
    gl_Position = projectionMatrix * viewMatrix * at;
}`,
  fragmentShader: `
varying vec4 vPaint;
varying float vShown;
uniform float uSoft;
void main() {
    // The crease by her ear has none (skin open 0.845 to 0.90).
    if (vShown < 0.30 || (vPaint.a > 0.845 / 4.0 && vPaint.a < 0.90 / 4.0)) { discard; }
    float skin = step(vPaint.a, 0.2499);
    vec3 c = mix(vPaint.rgb * 0.06 + vec3(0.0040, 0.0045, 0.0085), vPaint.rgb * vec3(0.16, 0.07, 0.06) + vec3(0.030, 0.012, 0.012), skin);
    c = mix(c, vec3(0.060, 0.045, 0.095), uSoft);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`
}), ink = inkOf(0), faceInk = inkOf(1), hairInk = inkOf(0, BEND), rauInk = inkOf(0, THEO_MA, "attribute vec3 aGoc;");
rauInk.vertexShader = rauInk.vertexShader.replace(`* vShown;
    at.y`, `* vShown * 0.5;
    at.y`);
function outline(mesh) {
  let drawnIn = mesh.name === "Face" ? faceInk : mesh.name === "Hair" ? hairInk : mesh.name === "Rau" ? rauInk : ink, line;
  if (mesh instanceof SkinnedMesh) {
    let skinned = new SkinnedMesh(mesh.geometry, drawnIn), bones = mesh.skeleton;
    if (bones === void 0)
      throw new Error("a skinned mesh without a skeleton: " + mesh.name);
    skinned.bind(bones, mesh.bindMatrix), line = skinned;
  } else
    line = new Mesh3(mesh.geometry, drawnIn);
  line.name = mesh.name + " outline", line.position.copy(mesh.position), line.quaternion.copy(mesh.quaternion), line.scale.copy(mesh.scale), line.castShadow = !1, line.receiveShadow = !1, line.frustumCulled = !1;
  let parent = mesh.parent;
  return parent?.add(line), line;
}
function dress(mesh, paint) {
  mesh.material = paint, mesh.castShadow = !0, mesh.receiveShadow = !0, outline(mesh);
}
function updateToon(camera) {
  light.uPixel.value = 2 * Math.tan(camera.fov * Math.PI / 360) / 1080;
}

// models/kit.ts
var TAU2 = Math.PI * 2, FLESH = new Color5(16571595), BLUSH = new Color5(16168092), WHITE = new Color5(15526642), BLACK = new Color5(2829880), LEATHER = new Color5(2763571), STEEL = new Color5(10133165), SLATE = new Color5(3489871), BLUE = new Color5(4154296);
function quick(rows, column) {
  let lo = rows[0][0], hi = rows[rows.length - 1][0], out2 = new Float32Array(402);
  for (let i = 0; i < 402; i++)
    out2[i] = table(rows, lo + (hi - lo) * i / 400, column);
  return (x) => {
    let t = clamp((x - lo) / (hi - lo), 0, 1) * 400, i = Math.floor(t);
    return out2[i] + (out2[i + 1] - out2[i]) * (t - i);
  };
}

// models/figure.ts
var TORSO = [
  [0.84, 0.1545, 0.087, 0.095, 0.02],
  [0.9, 0.149, 0.09, 0.104, 0.02],
  [0.95, 0.1395, 0.089, 0.098, 0.022],
  [1, 0.129, 0.085, 0.086, 0.025],
  [1.045, 0.118, 0.078, 0.073, 0.029],
  [1.09, 0.1, 0.077, 0.065, 0.031],
  [1.135, 0.0868, 0.077, 0.063, 0.031],
  [1.17, 0.089, 0.079, 0.067, 0.029],
  [1.21, 0.1, 0.079, 0.075, 0.024],
  [1.26, 0.11, 0.079, 0.081, 0.016],
  [1.31, 0.1075, 0.072, 0.084, 6e-3],
  [1.35, 0.086, 0.06, 0.072, -6e-3],
  [1.385, 0.053, 0.044, 0.053, -0.015],
  [1.405, 0.032, 0.032, 0.041, -0.016]
], wide = quick(TORSO, 1), fore = quick(TORSO, 2), rear = quick(TORSO, 3), mid = quick(TORSO, 4), LOWEST = 0.84, HIGHEST = 1.405, trunk = (x, y, z) => {
  let yy = clamp(y, LOWEST, HIGHEST), w = wide(yy), z0 = mid(yy), q2 = z - z0, d = q2 > 0 ? fore(yy) : rear(yy), a = x / w, b = q2 / d, l = Math.sqrt(a * a + b * b), g = Math.sqrt(a * a / (w * w) + b * b / (d * d)), out2 = g < 1e-6 ? -Math.min(w, d) : l * (l - 1) / g;
  if (y !== yy) {
    let o = Math.max(0, out2);
    out2 = Math.sqrt(o * o + (y - yy) * (y - yy)) + Math.min(0, out2);
  }
  let ax = Math.abs(x);
  return out2 = melt(out2, melt(ball(ax, y, z, 0.05, 1.262, 0.06, 0.058, 0.05, 0.05), ball(ax, y, z, 0.044, 1.3, 0.04, 0.06, 0.06, 0.046), 0.03), 0.045), q2 < 0 && (out2 += 34e-4 * Math.exp(-(x * x) / 16e-5) * smoothstep(1.05, 1.11, y) * smoothstep(1.36, 1.28, y)), out2;
}, along2 = 0;
function limb(x, y, z, a, b) {
  let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
  return along2 = t, Math.hypot(x - a.x - dx * t, y - a.y - dy * t, z - a.z - dz * t);
}
var ARM = [[0, 0.0385], [0.03, 0.0392], [0.075, 0.035], [0.13, 0.0315], [0.19, 0.029], [0.24, 0.0282], [0.285, 0.0286], [0.35, 0.0248], [0.41, 0.0194], [0.44, 0.0166], [0.455, 0.0138], [0.466, 0.0108], [0.479, 82e-4]], girth = quick(ARM, 1), LEG = [
  [0.1, 0.028, 0.026, 0.03, 0],
  [0.16, 0.028, 0.024, 0.027, 0],
  [0.24, 0.03, 0.023, 0.035, 2e-3],
  [0.32, 0.0375, 0.0245, 0.05, 6e-3],
  [0.383, 0.0435, 0.029, 0.0615, 68e-4],
  [0.4, 0.0451, 0.031, 0.0632, 75e-4],
  [0.42, 0.0462, 0.0317, 0.0642, 71e-4],
  [0.44, 0.0458, 0.0327, 0.0645, 68e-4],
  [0.46, 0.0442, 0.0318, 0.0626, 57e-4],
  [0.48, 0.0419, 0.0317, 0.0595, 29e-4],
  [0.512, 0.041, 0.0338, 0.0527, -1e-3],
  [0.54, 0.0426, 0.0382, 0.0492, -52e-4],
  [0.56, 0.0442, 0.041, 0.0478, -69e-4],
  [0.58, 0.0448, 0.0444, 0.0476, -66e-4],
  [0.6, 0.0459, 0.048, 0.0488, -56e-4],
  [0.62, 0.0472, 0.053, 0.0512, -39e-4],
  [0.65, 0.0496, 0.0588, 0.0542, -22e-4],
  [0.68, 0.0536, 0.0648, 0.057, -2e-4],
  [0.71, 0.058, 0.0705, 0.06, 1e-3],
  [0.74, 0.0622, 0.0748, 0.0635, 18e-4],
  [0.77, 0.0662, 0.0785, 0.067, 26e-4],
  [0.81, 0.0691, 0.0828, 0.0745, 24e-4],
  [0.87, 0.068, 0.0835, 0.085, 1e-4],
  [0.9, 0.066, 0.082, 0.087, -1e-3],
  [0.92, 0.064, 0.08, 0.086, -2e-3]
];
function figureOf(rig) {
  let at2 = (name) => rig.bones.get(name).getWorldPosition(new Vector37()), shoulder = at2("upperarm_l"), elbow = at2("lowerarm_l"), wrist = at2("hand_l"), end = wrist.clone().addScaledVector(wrist.clone().sub(elbow).normalize(), 0.012), UP = shoulder.distanceTo(elbow), LOW3 = elbow.distanceTo(end), collar = new Vector37(0.022, 1.386, -0.026), tip = new Vector37(shoulder.x - 8e-3, shoulder.y + 5e-3, shoulder.z), throat = new Vector37(0, 1.366, -0.014), nape = new Vector37(0, 1.472, 2e-3), down2 = 0, armOf = (x, y, z) => {
    let a = limb(x, y, z, shoulder, elbow), ta = along2, b = limb(x, y, z, elbow, end), tb = along2;
    return down2 = a < b ? ta * UP : UP + tb * LOW3, melt(a - girth(ta * UP), b - girth(UP + tb * LOW3), 0.012);
  }, core = (x, y, z) => {
    let ax = Math.abs(x), d = trunk(x, y, z);
    d = melt(d, limb(ax, y, z, collar, tip) - 0.029, 0.036);
    let n2 = limb(x, y, z, throat, nape);
    return melt(d, n2 - mix(0.035, 0.0305, smoothstep(0, 0.6, along2)), 0.03);
  }, body2 = (x, y, z) => melt(core(x, y, z), armOf(Math.abs(x), y, z), 0.026), n = new Vector37(), settle = (p, out2) => {
    let q2 = p.clone();
    for (let i = 0; i < 8; i++) {
      let h = body2(q2.x, q2.y, q2.z) - out2;
      slope(body2, q2.x, q2.y, q2.z, n), q2.addScaledVector(n, -h);
    }
    return q2;
  }, hip = at2("thigh_l"), knee = at2("calf_l"), foot = at2("foot_l"), bone2 = (side2, y) => {
    let p = y > knee.y ? knee.clone().lerp(hip, (y - knee.y) / (hip.y - knee.y)) : foot.clone().lerp(knee, (y - foot.y) / (knee.y - foot.y));
    return p.x *= side2, p;
  };
  return { body: body2, core, settle, arm: (x, y, z) => ({ gap: armOf(Math.abs(x), y, z), down: down2 }), shoulder, elbow, wrist, leg: (side2, y, a, grow) => {
    let c = bone2(side2, y), s = Math.sin(a), f = Math.cos(a);
    return c.add(new Vector37(s * (table(LEG, y, 1) + grow) + side2 * table(LEG, y, 4), 0, f * (table(LEG, y, f > 0 ? 2 : 3) + grow)));
  }, bone: bone2 };
}

// models/hair.ts
import { Color as Color7, Vector3 as Vector311 } from "three";

// models/head.ts
import { Color as Color6, Vector3 as Vector38 } from "three";
var PALE = new Color6(15258565), ROSY = new Color6(15060673), SKULL = [
  [1.405, 13e-4, 0.0663, 0.0636, 0.065, 2],
  [1.4058, 4e-3, 0.0679, 0.0614, 0.0645, 2],
  [1.4071, 68e-4, 0.0699, 0.0574, 0.0628, 2.05],
  [1.4089, 98e-4, 0.0715, 0.052, 0.0583, 2.1],
  [1.4116, 0.0145, 0.0723, 0.044, 0.052, 2.2],
  [1.4143, 0.0187, 0.0731, 0.036, 0.0467, 2.3],
  [1.4169, 0.0229, 0.0739, 0.027, 0.0431, 2.4],
  [1.4205, 0.0283, 0.0751, 0.0154, 0.0395, 2.55],
  [1.4241, 0.033, 0.076, 47e-4, 0.0369, 2.7],
  [1.4294, 0.0396, 0.0772, -96e-4, 0.0333, 2.95],
  [1.4357, 0.0454, 0.0782, -0.0239, 0.0288, 3.3],
  [1.4437, 0.0508, 0.0795, -0.039, 0.023, 3.7],
  [1.4535, 0.0552, 0.0813, -0.0551, 0.0145, 4.2],
  [1.4669, 0.0597, 0.0831, -0.0703, 2e-3, 4.9],
  [1.483, 0.0636, 0.083, -0.0801, -69e-4, 5.8],
  [1.4937, 0.0654, 0.0835, -0.0832, -96e-4, 6],
  [1.5071, 0.0674, 0.0853, -0.085, -0.0114, 5.5],
  [1.525, 0.0692, 0.0871, -0.0859, -0.0114, 4.2],
  [1.5428, 0.0696, 0.0865, -0.0846, -0.0105, 3.2],
  [1.5607, 0.0679, 0.0824, -0.0797, -87e-4, 2.7],
  [1.5785, 0.0629, 0.0744, -0.0721, -69e-4, 2.4],
  [1.5919, 0.0563, 0.0645, -0.0627, -51e-4, 2.2],
  [1.6026, 0.0478, 0.0529, -0.052, -33e-4, 2.1],
  [1.6116, 0.0371, 0.0391, -0.039, -24e-4, 2],
  [1.6169, 0.0259, 0.027, -0.0274, -2e-3, 2],
  [1.6192, 0.017, 0.0177, -0.0185, -15e-4, 2],
  [1.6201, 94e-4, 92e-4, -0.0114, -15e-4, 2],
  [1.6205, 27e-4, 2e-3, -51e-4, -15e-4, 2]
], temple = quick(SKULL, 1), brow = quick(SKULL, 2), behind = quick(SKULL, 3), middle = quick(SKULL, 4), boxy = quick(SKULL, 5), LOWEST2 = SKULL[0][0], HIGHEST2 = SKULL[SKULL.length - 1][0], PROFILE = [
  [1.4223, 0.0756, 0.013],
  [1.4241, 0.077, 0.0135],
  [1.4259, 0.0786, 0.014],
  [1.4276, 0.0805, 0.0145],
  [1.4294, 0.0816, 0.015],
  [1.4312, 0.0819, 0.015],
  [1.433, 0.0819, 0.015],
  [1.4343, 0.082, 0.015],
  [1.4351, 0.0831, 0.015],
  [1.4366, 0.0848, 0.0145],
  [1.4384, 0.0868, 0.014],
  [1.4398, 0.088, 0.0135],
  [1.441, 0.0879, 0.013],
  [1.4428, 0.0876, 0.0125],
  [1.4446, 0.0878, 0.012],
  [1.4473, 0.0889, 0.011],
  [1.45, 0.0909, 0.0105],
  [1.4526, 0.0934, 0.0102],
  [1.4553, 0.0958, 0.0102],
  [1.458, 0.0975, 0.01],
  [1.4598, 0.0986, 98e-4],
  [1.4609, 0.0991, 96e-4],
  [1.4621, 0.0985, 94e-4],
  [1.4634, 0.0966, 92e-4],
  [1.466, 0.0936, 89e-4],
  [1.4687, 0.0909, 86e-4],
  [1.4714, 0.0886, 83e-4],
  [1.4741, 0.0866, 8e-3],
  [1.4776, 0.0847, 76e-4],
  [1.4812, 0.0835, 73e-4],
  [1.4839, 0.083, 7e-3]
], profile = quick(PROFILE, 1), breadth = quick(PROFILE, 2);
var shaded = quick([
  [-0.0542, 1.458],
  [-0.0185, 1.4562],
  [-51e-4, 1.4535],
  [38e-4, 1.4473],
  [0.0127, 1.4401],
  [0.0217, 1.4321],
  [0.0261, 1.4276],
  [0.0306, 1.4232],
  [0.0351, 1.4196],
  [0.0404, 1.4156],
  [0.0458, 1.4126],
  [0.0494, 1.4112],
  [0.0529, 1.408],
  [0.0565, 1.4009],
  [0.0797, 1.3777]
], 1), EAR2 = new Vector38(0.0725, 1.4848, -0.0176);

// models/rig.ts
import { Bone as Bone2, Quaternion as Quaternion5, Vector3 as Vector310 } from "three";

// models/fingers.ts
import { Quaternion as Quaternion4, Vector3 as Vector39 } from "three";
var FINGERS = ["index", "middle", "ring", "pinky", "thumb"], FLAT = [
  [[0.064, 5e-4, 0.02], [0.099, 5e-4, 0.02], [0.1205, 5e-4, 0.02], [0.14, 5e-4, 0.02]],
  [[0.067, 2e-3, 66e-4], [0.1055, 2e-3, 66e-4], [0.1295, 2e-3, 66e-4], [0.15, 2e-3, 66e-4]],
  [[0.0635, 1e-3, -67e-4], [0.099, 1e-3, -67e-4], [0.1215, 1e-3, -67e-4], [0.1415, 1e-3, -67e-4]],
  [[0.0575, -15e-4, -0.019], [0.0855, -15e-4, -0.019], [0.1025, -15e-4, -0.019], [0.12, -15e-4, -0.019]],
  [[0.012, -6e-3, 0.012], [0.043, -0.018, 0.028], [0.0655, -0.025, 0.037], [0.084, -0.0285, 0.042]]
];
var EASE = 0.2, DEG = Math.PI / 180, X = new Vector39(1, 0, 0), Y = new Vector39(0, 1, 0), Z = new Vector39(0, 0, 1);
function folded(s, fingers, thumb) {
  let out2 = fingers.map((f) => {
    let at2 = new Quaternion4().setFromAxisAngle(X, -(f.length > 4 ? f[4] : 0) * DEG).multiply(new Quaternion4().setFromAxisAngle(Y, -f[0] * s * DEG)), row = [];
    for (let k2 = 1; k2 < 4; k2++)
      at2.multiply(new Quaternion4().setFromAxisAngle(Z, -s * f[k2] * DEG)), row.push(at2.clone());
    return row;
  });
  return out2.push(thumb.map((way, k2) => {
    let from2 = new Vector39().fromArray(FLAT[4][k2 + 1]).sub(new Vector39().fromArray(FLAT[4][k2])).normalize(), to2 = new Vector39().fromArray(way).normalize();
    return from2.x *= s, to2.x *= s, new Quaternion4().setFromUnitVectors(from2, to2);
  })), out2;
}
function openPose(s, curl) {
  let more = [0.75, 0.95, 1.1, 1.25], fan = [6.5, 0.5, -5.5, -12];
  return folded(s, more.map((m2, f) => [fan[f], 70 * curl * m2, 80 * curl * m2, 50 * curl * m2]), [[31, -12, 16], [22.5, -7, 9], [18.5, -3.5, 5]]);
}
function fistPose(s) {
  return folded(s, [[0, 84, 120, 82, 2], [0, 86, 120, 82, 4], [0, 86, 116, 78, 8], [0, 84, 108, 70, 13]], [[26, -19, 17], [15, -15, -8], [9, -4, -16.5]]);
}

// models/rig.ts
var PLACES = {
  pelvis: [0, 0.9, 0.014],
  spine_01: [0, 1.01, 0.022],
  spine_02: [0, 1.105, 0.024],
  spine_03: [0, 1.22, 0.01],
  neck_01: [0, 1.374, -0.024],
  Head: [0, 1.446, -6e-3],
  clavicle_l: [0.016, 1.35, 0.01],
  upperarm_l: [0.128, 1.348, -0.038],
  lowerarm_l: [0.368, 1.348, -0.042],
  hand_l: [0.594, 1.348, -0.038],
  thigh_l: [0.085, 0.905, 0.024],
  calf_l: [0.076, 0.512, 0.012],
  foot_l: [0.063, 0.122, -0.03],
  ball_l: [0.063, 0.028, 0.08],
  ball_leaf_l: [0.063, 0.02, 0.146]
}, UPPER_ARM = 0.24, FOREARM = 0.226, THIGH = 0.393, SHIN = 0.392, HEAD = 1.12, ARMS_DOWN = 60, TALL = { legs: 1, head: 1, hand: 1, arm: 1 }, FOOT = 0.15, HIP = 0.9;
function drop(s) {
  return (HIP - FOOT) * (1 - s.legs);
}
function shorter(s, y) {
  return y < FOOT ? y : y < HIP ? FOOT + (y - FOOT) * s.legs : y - drop(s);
}
function fingerPlace(name) {
  let right = name.endsWith("_r"), f = FINGERS.indexOf(name.split("_")[0]), k2 = Number(name.split("_")[1]) - 1;
  if (f < 0 || !(k2 >= 0 && k2 < 4))
    return;
  let at2 = new Vector310().fromArray(FLAT[f][k2]);
  return right && (at2.x = -at2.x), at2.add(placeOf(right ? "hand_r" : "hand_l"));
}
function placeOf(name) {
  let right = name.endsWith("_r"), p = PLACES[right ? name.slice(0, name.length - 2) + "_l" : name];
  return p === void 0 ? void 0 : new Vector310(right ? -p[0] : p[0], p[1], p[2]);
}
function bonesOf(root2) {
  let bones = /* @__PURE__ */ new Map();
  return root2.traverse((o) => {
    o instanceof Bone2 && bones.set(o.name, o);
  }), bones;
}
function reshape(root2, shape = TALL) {
  let bones = bonesOf(root2), visit = (o, inHand) => {
    let place = placeOf(o.name), parent = o.parent;
    if (o instanceof Bone2 && place !== void 0 && parent !== void 0 && parent !== null)
      place.y = shorter(shape, place.y), o.position.copy(parent.worldToLocal(place));
    else if (inHand && parent !== void 0 && parent !== null) {
      let at2 = fingerPlace(o.name);
      at2 !== void 0 && (at2.y -= drop(shape), o.position.copy(parent.worldToLocal(at2)));
    }
    o.updateMatrixWorld(!0);
    let below = inHand || o.name === "hand_l" || o.name === "hand_r";
    for (let child of o.children)
      visit(child, below);
  };
  return visit(root2, !1), root2.updateMatrixWorld(!0), bones;
}
function kneeChains() {
  return ["l", "r"].map((tag) => {
    let at2 = placeOf("calf_" + tag);
    return { name: "knee_" + tag, parent: "thigh_" + tag, points: [at2, at2.clone().add(new Vector310(0, 0, -0.053))] };
  });
}
function turnWorld(bone2, turn) {
  let parent = bone2.parent;
  if (parent == null)
    throw new Error("bone has no parent");
  let world = turn.clone().multiply(bone2.getWorldQuaternion(new Quaternion5()));
  bone2.quaternion.copy(parent.getWorldQuaternion(new Quaternion5()).invert().multiply(world)), bone2.updateMatrixWorld(!0);
}
function buildRig(root2, own, chains, shape = TALL) {
  root2.updateMatrixWorld(!0);
  let bones = reshape(root2, shape), joints = [...own], down2 = ARMS_DOWN * Math.PI / 180, z = new Vector310(0, 0, 1), flat = /* @__PURE__ */ new Map(), rest = /* @__PURE__ */ new Map(), grips = [openPose(1, EASE), openPose(-1, EASE)], each = (go) => {
    for (let side2 = 0; side2 < 2; side2++)
      for (let f = 0; f < 5; f++)
        for (let k2 = 0; k2 < 3; k2++)
          go(`${FINGERS[f]}_0${k2 + 1}${side2 === 0 ? "_l" : "_r"}`, side2, f, k2);
  };
  each((name) => {
    let b = bones.get(name);
    flat.set(name, b.quaternion.clone()), rest.set(name, b.getWorldQuaternion(new Quaternion5()));
  }), turnWorld(bones.get("upperarm_l"), new Quaternion5().setFromAxisAngle(z, -down2)), turnWorld(bones.get("upperarm_r"), new Quaternion5().setFromAxisAngle(z, down2)), root2.updateMatrixWorld(!0), each((name, side2, f, k2) => {
    let b = bones.get(name), above2 = b.parent, turn = new Quaternion5().setFromAxisAngle(z, side2 === 0 ? -down2 : down2).multiply(grips[side2][f][k2]).multiply(rest.get(name));
    b.quaternion.copy(above2.getWorldQuaternion(new Quaternion5()).invert().multiply(turn)), b.updateMatrixWorld(!0);
  });
  for (let c of chains) {
    let above2 = bones.get(c.parent);
    for (let i = 0; i < c.points.length; i++) {
      let b = new Bone2();
      b.name = `${c.name}_${i}`;
      let p = c.points[i].clone();
      p.y = c.parent.startsWith("lowerarm") ? p.y - drop(shape) : shorter(shape, p.y), b.position.copy(above2.worldToLocal(p)), above2.add(b), b.updateMatrixWorld(!0), joints.push(b), bones.set(b.name, b), above2 = b;
    }
  }
  let id = /* @__PURE__ */ new Map(), segments = [], inverses = [];
  for (let i = 0; i < joints.length; i++) {
    let bone2 = joints[i];
    id.set(bone2.name, i), inverses.push(bone2.matrixWorld.clone().invert());
    let a = bone2.getWorldPosition(new Vector310()), e = new Vector310(0, 0.03, 0).applyMatrix4(bone2.matrixWorld);
    for (let child of bone2.children)
      if (child instanceof Bone2) {
        e.copy(child.getWorldPosition(new Vector310()));
        break;
      }
    bone2.name === "Head" && e.set(0, 1.69, -4e-3), bone2.name === "spine_03" && e.set(0, 1.36, -0.02), bone2.name === "pelvis" && e.set(0, 1, 0.02), segments.push({ ax: a.x, ay: a.y, az: a.z, bx: e.x, by: e.y, bz: e.z });
  }
  return { bones, joints, inverses, segments, id, grips, flat, root: bones.get("root") };
}

// models/hair.ts
var TOC = globalThis.process?.env?.TOC ?? "nua";
var XMAN = "hair", XDUOI = "duoi", HUB = new Vector311(0, 1.446, -6e-3);
function toModel(p) {
  return p.clone().sub(HUB).divideScalar(HEAD).add(HUB);
}
var MID = new Vector311(0, 1.565, 0), DEG2 = Math.PI / 180;
function outline2(rows) {
  return quick(rows.map(([y, r]) => {
    let h = y / 1e3 - MID.y;
    return [Math.atan2(r / 1e3, h) / DEG2, Math.hypot(r / 1e3, h)];
  }), 1);
}
var TO_SIDE = outline2([[1700, 0], [1699, 18], [1695, 36], [1687, 53], [1679, 64], [1667, 76], [1654, 85], [1642, 91.3], [1630, 96], [1618, 99.3], [1606, 101.7], [1594, 103.2], [1570, 104.2], [1546, 104.6], [1498, 106]]), TO_FRONT = outline2([[1700, 0], [1697, 20], [1691, 45], [1683, 65], [1675, 80], [1667, 90.5], [1654, 101], [1642, 109], [1630, 115.3], [1618, 119.6], [1606, 122.6], [1594, 124.7], [1580, 125.3], [1570, 124.6], [1558, 122], [1546, 117], [1535, 109], [1525, 100], [1500, 88]]), TO_BACK = outline2([[1700, 0], [1698.5, 14], [1695, 34], [1687, 55], [1679, 68], [1667, 81], [1654, 90], [1642, 97], [1630, 102.5], [1618, 106.5], [1606, 109], [1594, 110.6], [1570, 111.3], [1546, 111], [1500, 111.5]]), CLEAR = 65e-4;
var TURNS = 48, FALLS = 26, FALL2 = 5, bone = new Float32Array((TURNS + 1) * (FALLS + 1));
function skullReach(d) {
  let a = Math.atan2(d.x, d.z) / (Math.PI * 2), x = (a < 0 ? a + 1 : a) * TURNS, y = clamp(Math.acos(clamp(d.y, -1, 1)) / DEG2 / FALL2, 0, FALLS - 1e-3), i = Math.min(TURNS - 1, Math.floor(x)), j = Math.floor(y), w = TURNS + 1;
  return mix(mix(bone[j * w + i], bone[j * w + i + 1], x - i), mix(bone[(j + 1) * w + i], bone[(j + 1) * w + i + 1], x - i), y - j);
}
function larger(a, b) {
  let h = Math.max(0, 5e-3 - Math.abs(a - b)) / 5e-3;
  return Math.max(a, b) + h * h * 5e-3 * 0.25;
}
var DRAPE = [
  [1020, 144, -184, -136, 82],
  [1050, 147, -196, -142, 83],
  [1078, 150, -204, -149, 84],
  [1110, 152, -208, -155, 85],
  [1150, 153, -206.5, -156, 86],
  [1184, 151, -200, -152, 88],
  [1210, 147, -192, -147, 89],
  [1237, 142, -183, -140, 90],
  [1263, 134.5, -173, -132, 91],
  [1290, 125.5, -161, -124, 92],
  [1322, 117, -148, -112, 95],
  [1354, 111, -137, -97, 101],
  [1386, 105.5, -128.5, -74, 100],
  [1400, 104.5, -126, -60, 101],
  [1426, 103.7, -120, -42, 107],
  [1442, 103.6, -117.5, -34, 113],
  [1456, 103.9, -115, -30, 118],
  [1470, 104.4, -113.5, -27, 121],
  [1490, 104.8, -111.7, -22, 123],
  [1504, 104.8, -111.2, -20, 124],
  [1520, 104.7, -111, -23, 125],
  [1538, 104.5, -111, -26, 123],
  [1548, 104.3, -111, -20, 119],
  [1556, 104.1, -111.2, 4, 113],
  [1563, 104, -111.3, 24, 115],
  [1572, 103.8, -111.3, 36, 119],
  [1583, 103.4, -111.1, 42, 122],
  [1600, 102.3, -110, 48, 126]
], SLEEK = quick([[1020, 0.46], [1060, 0.58], [1110, 0.7], [1184, 0.83], [1237, 0.875], [1290, 0.925], [1340, 0.97], [1400, 1]], 1);
function longer(q2, y) {
  return mix(0.235, 0.12, smoothstep(0.05, 0.85, Math.abs(q2))) * Math.pow(clamp((1.33 - y) / 0.3, 0, 1), 1.25);
}
var HALF = quick(DRAPE, 1), BACK = quick(DRAPE, 2), EDGE = quick(DRAPE, 3), ROUND = quick(DRAPE, 4), WIDEST = quick([[1420, -60], [1450, -50], [1490, -41], [1520, -35], [1548, -29], [1563, -24], [1580, -17], [1600, -10.5]], 1);
function round(u, h) {
  let e = EDGE(h), b = BACK(h), all = ROUND(h) * DEG2, a = Math.abs(u) * all, c = Math.cos(all), near2 = smoothstep(1420, 1500, h), wide2 = mix(e + (b - e) * c / (c - 1), Math.min(WIDEST(h), e - 3), near2), k2 = 1 + 0.12 * near2 * smoothstep(1600, 1560, h), across = HALF(h) * SLEEK(h) * Math.sign(u);
  return a >= Math.PI / 2 ? new Vector311(across * Math.sin(a), h, wide2 + (e - wide2) * Math.cos(a) / c) : new Vector311(across * Math.pow(Math.sin(a), k2), h, wide2 - (wide2 - b) * Math.pow(Math.cos(a), k2));
}
var LOWER = 1380, STAGES = 44, PLACES2 = 40, lie = new Float32Array((STAGES + 1) * (PLACES2 + 1));
function drape(q2, y) {
  let h = y * 1e3, k2 = Math.min(1, Math.abs(q2)) * PLACES2, i = Math.min(PLACES2 - 1, Math.floor(k2)), g = clamp((h - LOWER) / 5, 0, STAGES - 1e-3), j = Math.floor(g), w = PLACES2 + 1, straight = mix(mix(lie[j * w + i], lie[j * w + i + 1], k2 - i), mix(lie[(j + 1) * w + i], lie[(j + 1) * w + i + 1], k2 - i), g - j), d = round(Math.sign(q2) * mix(straight, Math.abs(q2), smoothstep(1.54, 1.38, y)), h).multiplyScalar(1e-3).clone().sub(MID), r = d.length();
  return d.multiplyScalar(1 / r).multiplyScalar(larger(r, skullReach(d) + CLEAR)).add(MID), d.y -= longer(q2, y), d;
}
var TIE = new Vector311(0, 0.118, -0.082).normalize(), TAIL = [[0, 1.65, -0.062], [0, 1.702, -0.096], [4e-3, 1.722, -0.146], [0.01, 1.68, -0.204], [0.014, 1.58, -0.236], [0.012, 1.44, -0.244], [4e-3, 1.3, -0.236], [-8e-3, 1.17, -0.232], [-0.014, 1.05, -0.24]].map(([x, y, z]) => new Vector311(x, y, z)), THICK = [[0, 0.017], [0.06, 0.021], [0.18, 0.04], [0.32, 0.052], [0.55, 0.055], [0.78, 0.046], [1, 0.03]], LINKS = [0.2, 0.38, 0.56, 0.74, 0.92];
function mane(t, a, r) {
  let p = curve(TAIL, t), d = curve(TAIL, Math.min(1, t + 0.01)).sub(curve(TAIL, Math.max(0, t - 0.01))).normalize(), side2 = new Vector311(1, 0, 0).addScaledVector(d, -d.x).normalize(), out2 = new Vector311().crossVectors(side2, d), w = table(THICK, t) * r;
  return p.addScaledVector(side2, Math.sin(a) * w * 1.25).addScaledVector(out2, Math.cos(a) * w * 0.85);
}
var RIBS = [-0.92, -0.6, -0.3, 0, 0.3, 0.6, 0.92], JOINTS = [1.5, 1.39, 1.27, 1.15, 1.04], LOCK_LINE = [[1.5, 0.079, 0.037], [1.436, 0.0756, 0.0265], [1.372, 0.08, 0.044], [1.306, 0.0993, 0.086], [1.226, 0.1025, 0.1075]], LOCK_JOINTS = LOCK_LINE.map((q2) => q2[0]);
var manChains = () => RIBS.map((q2, i) => ({ name: XMAN + String(i), parent: "Head", points: JOINTS.map((y) => toModel(drape(q2, y))) })), duoiChains = () => [0, 1, 2].map((i) => ({ name: XDUOI + String(i), parent: "Head", points: LINKS.map((t) => toModel(mane(t, (i - 1) * 1.57, i === 1 ? 0 : 0.55))) }));
function hairChains() {
  let out2 = manChains();
  for (let side2 of [1, -1])
    out2.push({ name: side2 > 0 ? "hair7" : "hair8", parent: "Head", points: LOCK_LINE.map(([y, x, z]) => toModel(new Vector311(x * side2, y, z))) });
  return out2;
}
function hairExtra() {
  return duoiChains();
}

// models/hands.ts
import { Color as Color8, Quaternion as Quaternion6, Vector3 as Vector313 } from "three";

// models/seams.ts
import { Vector3 as Vector312 } from "three";

// models/hands.ts
var GLOVE = new Color8(4408399);

// models/robe.ts
import { Color as Color9, Vector3 as Vector314 } from "three";
var RED = new Color9(13220840), DEEP = new Color9(6970278), IVORY = new Color9(16183790), ROSE = new Color9(15787768), GOLD = new Color9(15124620), SILK = new Color9(11123184), JADE = new Color9(7328686), GEM = new Color9(9396956), SKIRT = [
  [0.035, 0.318, 0.262, 0.372],
  [0.15, 0.292, 0.24, 0.326],
  [0.3, 0.262, 0.214, 0.28],
  [0.45, 0.236, 0.189, 0.242],
  [0.6, 0.212, 0.165, 0.208],
  [0.75, 0.19, 0.142, 0.176],
  [0.87, 0.171, 0.121, 0.148],
  [0.96, 0.149, 0.108, 0.122],
  [1.04, 0.1195, 0.09, 0.074],
  [1.1, 0.0985, 0.088, 0.06]
];
var MID_Z = 0.022, RIBS2 = 12, JOINTS2 = [1.02, 0.8, 0.56, 0.31, 0.05];
function flare(a, y, out2) {
  let s = Math.sin(a), c = Math.cos(a), w = table(SKIRT, y, 1) + out2, d = table(SKIRT, y, c > 0 ? 2 : 3) + out2, r = 1 / Math.sqrt(s * s / (w * w) + c * c / (d * d));
  return new Vector314(s * r, y, MID_Z + c * r);
}
function robeChains() {
  let out2 = [];
  for (let i = 0; i < RIBS2; i++)
    out2.push({ name: "skirt" + String(i), parent: "pelvis", points: JOINTS2.map((y) => flare(i / RIBS2 * TAU2, y, 6e-3)) });
  return out2;
}
function arms(fig, s) {
  let m2 = (p) => new Vector314(p.x * s, p.y, p.z), a = m2(fig.shoulder), b = m2(fig.elbow), c = m2(fig.wrist), up2 = a.distanceTo(b), axis = c.clone().sub(a).normalize(), lower = c.clone().sub(b).normalize(), rear2 = new Vector314(0, 0, -1).addScaledVector(axis, axis.z).normalize(), side2 = new Vector314().crossVectors(rear2, axis).normalize();
  return side2.x * s < 0 && side2.negate(), { at: (d) => d < up2 ? a.clone().lerp(b, d / up2) : b.clone().addScaledVector(lower, d - up2), axis, side: side2, rear: rear2 };
}
function sleeveChains(fig) {
  return [1, -1].map((s) => {
    let w = arms(fig, s);
    return { name: s > 0 ? "sleeve0" : "sleeve1", parent: s > 0 ? "lowerarm_l" : "lowerarm_r", points: [[0.3, 0.02], [0.44, 0.09], [0.62, 0.19]].map(([d, r]) => w.at(d).addScaledVector(w.rear, r)) };
  });
}
var SCARF = [[0, 1.5, -0.33], [0.17, 1.48, -0.3], [0.33, 1.38, -0.2], [0.44, 1.2, -0.11], [0.47, 1, -0.12], [0.455, 0.79, -0.2], [0.5, 0.59, -0.27], [0.59, 0.43, -0.27], [0.64, 0.25, -0.33]].map(([x, y, z]) => new Vector314(x, y, z));
var TIES = [0.3, 0.44, 0.58, 0.72, 0.86, 1], mirrored = (p, s) => new Vector314(p.x * s, p.y, p.z);
function scarfChains() {
  return [1, -1].map((s) => ({ name: s > 0 ? "silk0" : "silk1", parent: "spine_03", points: TIES.map((t) => mirrored(curve(SCARF, t), s)) }));
}
var DROP = [1.075, 0.96, 0.84, 0.72, 0.6];
function cordChains() {
  return [["cord0", 0.022], ["cord1", -0.022], ["cord2", 0.72]].map(([name, a]) => ({ name, parent: "pelvis", points: DROP.map((y) => flare(a, y, 0.034)) }));
}

// models/sword.ts
import { Vector3 as Vector315 } from "three";

// models/shade.ts
import { Vector3 as Vector316 } from "three";

// models/person.ts
function rigged(shape = TALL) {
  let bare = skeleton(), first = buildRig(bare.root, bare.bones, []), { root: root2, bones } = skeleton();
  return buildRig(root2, bones, [...hairChains(), ...kneeChains(), ...robeChains(), ...sleeveChains(figureOf(first)), ...cordChains(), ...scarfChains(), ...hairExtra()], shape);
}

// models/poser.ts
import { AnimationClip, Bone as Bone3, Euler, Matrix4 as Matrix43, Quaternion as Quaternion7, QuaternionKeyframeTrack, Vector3 as Vector317, VectorKeyframeTrack } from "three";
var ANKLE = 0.122, BALL = 0.028, TO_ANKLE = 0.11;
var DEG3 = Math.PI / 180, X2 = new Vector317(1, 0, 0), Y2 = new Vector317(0, 1, 0), HELD = 0.6, FINGERS2 = ["index", "middle", "ring", "pinky", "thumb"], TORSO2 = ["spine_01", "spine_02", "spine_03", "neck_01", "Head"], LEGS = ["pelvis", "thigh_l", "calf_l", "foot_l", "ball_l", "thigh_r", "calf_r", "foot_r", "ball_r"];
function armBones(side2) {
  let out2 = ["clavicle_" + side2, "upperarm_" + side2, "lowerarm_" + side2, "hand_" + side2];
  for (let f of FINGERS2)
    for (let k2 = 1; k2 <= 3; k2++)
      out2.push(`${f}_0${k2}_${side2}`);
  return out2;
}
var ALL = [...LEGS, ...TORSO2, ...armBones("l"), ...armBones("r")], UPPER = [...TORSO2, ...armBones("l"), ...armBones("r")];
function clamp2(v, a, b) {
  return v < a ? a : v > b ? b : v;
}
function mix2(a, b, t) {
  return a + (b - a) * t;
}
function vec2(p) {
  return new Vector317(p[0], p[1], p[2]);
}
function wave(turns) {
  return Math.sin(turns * Math.PI * 2);
}
function turned(a) {
  return new Quaternion7().setFromEuler(new Euler(a[0] * DEG3, a[1] * DEG3, a[2] * DEG3, "YXZ"));
}
function frame(a, b) {
  let y = a.clone().normalize(), x = b.clone().addScaledVector(y, -b.dot(y)).normalize(), z = new Vector317().crossVectors(x, y);
  return new Quaternion7().setFromRotationMatrix(new Matrix43().makeBasis(x, y, z));
}
function carry(a, b, toA, toB) {
  return frame(toA, toB).multiply(frame(a, b).invert());
}
var Joint = class {
  name;
  parent;
  /** Rest turn and place, with the arms straight out. */
  rest;
  at;
  /** How far this pose has turned it from rest, in world axes, and where that puts it. */
  turn = new Quaternion7();
  place = new Vector317();
  constructor(name, parent, rest, at2) {
    this.name = name, this.parent = parent, this.rest = rest, this.at = at2, this.place.copy(at2);
  }
  /** Follow the parent. */
  follow() {
    let p = this.parent;
    p !== null && this.place.copy(this.at).sub(p.at).applyQuaternion(p.turn).add(p.place);
  }
}, Figure3 = class {
  joints = /* @__PURE__ */ new Map();
  /** The most any arm or leg fell short of its target in the clip being made, for checking poses. */
  short = 0;
  constructor(rig) {
    let visit = (bone2, parent, above3, at2) => {
      let laid = rig.flat.get(bone2.name), rest = above3.clone();
      laid === void 0 ? rest.multiply(bone2.quaternion) : rest.multiply(laid), bone2.name === "upperarm_l" && rest.premultiply(new Quaternion7().setFromAxisAngle(new Vector317(0, 0, 1), ARMS_DOWN * DEG3)), bone2.name === "upperarm_r" && rest.premultiply(new Quaternion7().setFromAxisAngle(new Vector317(0, 0, 1), -ARMS_DOWN * DEG3));
      let joint = new Joint(bone2.name, parent, rest, at2);
      this.joints.set(bone2.name, joint);
      for (let child of bone2.children)
        child instanceof Bone3 && visit(child, joint, rest, child.position.clone().applyQuaternion(rest).add(at2));
    }, root2 = rig.root, above2 = root2.parent;
    root2.updateMatrixWorld(!0), visit(root2, null, above2 == null ? new Quaternion7() : above2.getWorldQuaternion(new Quaternion7()), root2.getWorldPosition(new Vector317()));
  }
  joint(name) {
    let j = this.joints.get(name);
    if (j === void 0)
      throw new Error("no bone " + name);
    return j;
  }
  pose(body2) {
    let pelvis = this.joint("pelvis"), chest = turned(body2.chest), head = turned(body2.head);
    pelvis.turn.copy(turned(body2.pelvis)), pelvis.place.copy(pelvis.at).add(vec2(body2.hips));
    let share = [0.36, 0.7, 1], waist = body2.waist;
    for (let i = 0; i < 3; i++) {
      let j = this.joint(TORSO2[i]);
      j.follow(), waist !== void 0 && i < 2 ? j.turn.copy(turned(waist[i])) : j.turn.copy(pelvis.turn).slerp(chest, share[i]);
    }
    let neck = this.joint("neck_01"), skull2 = this.joint("Head");
    neck.follow(), neck.turn.copy(chest).slerp(head, 0.5), skull2.follow(), skull2.turn.copy(head), this.leg("l", 1, body2.feet[0]), this.leg("r", -1, body2.feet[1]), this.arm("l", 1, body2.left), this.arm("r", -1, body2.right);
  }
  /** Bends a two-bone limb so that its end reaches `goal`, with the middle joint toward `pole`. `hinge` is the rest axis it folds about. */
  reach(upper, lower, end, goal2, pole, hinge2, a, b) {
    let to2 = goal2.clone().sub(upper.place), long = to2.length(), span = clamp2(long, 0.06, (a + b) * 0.9985);
    this.short = Math.max(this.short, long - span);
    let along3 = to2.divideScalar(long), out2 = pole.clone().addScaledVector(along3, -pole.dot(along3)).normalize(), cos = clamp2((a * a + span * span - b * b) / (2 * a * span), -1, 1), middle2 = upper.place.clone().addScaledVector(along3, cos * a).addScaledVector(out2, Math.sqrt(1 - cos * cos) * a), tip = upper.place.clone().addScaledVector(along3, span), axis = new Vector317().crossVectors(out2, along3), low = tip.clone().sub(middle2).normalize();
    return upper.turn.copy(carry(lower.at.clone().sub(upper.at), hinge2, middle2.clone().sub(upper.place), axis)), lower.turn.copy(carry(end.at.clone().sub(lower.at), hinge2, low, axis)), lower.follow(), end.follow(), low;
  }
  leg(side2, s, foot) {
    let thigh = this.joint("thigh_" + side2), calf = this.joint("calf_" + side2), ankle = this.joint("foot_" + side2), ball2 = this.joint("ball_" + side2);
    thigh.follow();
    let out2 = new Quaternion7().setFromAxisAngle(Y2, foot.out * s * DEG3);
    this.reach(thigh, calf, ankle, vec2(foot.p), new Vector317(0, 0, 1).applyQuaternion(new Quaternion7().setFromAxisAngle(Y2, foot.out * 0.7 * s * DEG3)), X2, THIGH, SHIN), ankle.turn.copy(out2).multiply(new Quaternion7().setFromAxisAngle(X2, foot.heel * DEG3)), ball2.follow(), ball2.turn.copy(out2).multiply(new Quaternion7().setFromAxisAngle(X2, foot.toes * DEG3));
  }
  /** The collarbone lifts and swings a little toward the hand before the arm bends. */
  shoulder(side2, s, hand3) {
    let bone2 = this.joint("clavicle_" + side2), upper = this.joint("upperarm_" + side2), chest = this.joint("spine_03");
    bone2.follow(), bone2.turn.copy(chest.turn), upper.follow();
    let to2 = vec2(hand3.p).sub(hand3.hung === !0 ? new Vector317() : upper.place).applyQuaternion(chest.turn.clone().invert()), lift = clamp2(to2.y * 0.55 + 0.1, -0.13, 0.36) + (hand3.lift ?? 0) * DEG3, swing = clamp2((to2.z - 0.12) * 0.9, -0.12, 0.38), nudge = new Quaternion7().setFromAxisAngle(new Vector317(0, 0, 1), lift * s).multiply(new Quaternion7().setFromAxisAngle(Y2, -swing * s));
    return bone2.turn.multiply(nudge), upper.follow(), upper;
  }
  /** Half of the wrist's twist goes into the forearm, as it does in a real arm. */
  twist(lower, hand3, along3) {
    let r = hand3.turn.clone().multiply(lower.turn.clone().invert()), angle = 2 * Math.atan2(r.x * along3.x + r.y * along3.y + r.z * along3.z, r.w);
    angle > Math.PI && (angle -= Math.PI * 2), angle < -Math.PI && (angle += Math.PI * 2), lower.turn.premultiply(new Quaternion7().setFromAxisAngle(along3, angle * 0.5));
  }
  arm(side2, s, hand3) {
    let goal2 = vec2(hand3.p), lower = this.joint("lowerarm_" + side2), wrist = this.joint("hand_" + side2), upper = this.shoulder(side2, s, hand3);
    hand3.hung === !0 && goal2.add(upper.place);
    let along3 = this.reach(upper, lower, wrist, goal2, vec2(hand3.elbow), new Vector317(0, -s, 0), UPPER_ARM, FOREARM);
    wrist.turn.copy(carry(new Vector317(s, 0, 0), new Vector317(0, -1, 0), vec2(hand3.fingers).normalize(), vec2(hand3.palm).normalize())), this.twist(lower, wrist, along3);
    let pose = openPose(s, hand3.curl), gun = hand3.gun ?? 0;
    if (gun > 0) {
      let fist = fistPose(s), long = openPose(s, 0.02);
      for (let f = 0; f < 5; f++)
        for (let k2 = 0; k2 < 3; k2++)
          pose[f][k2].slerp(f <= 1 ? long[f][k2] : fist[f][k2], gun);
    }
    this.fingers(side2, pose);
  }
  fingers(side2, pose) {
    let palm = this.joint("hand_" + side2).turn;
    for (let f = 0; f < 5; f++)
      for (let k2 = 0; k2 < 3; k2++)
        this.joint(`${FINGERS2[f]}_0${k2 + 1}_${side2}`).turn.copy(palm).multiply(pose[f][k2]);
  }
  /**
   * A clip of `names`, posed `fps` times a second. A loop ends exactly as it starts.
   */
  async clip(name, duration, fps, loop, names, at2, hold = !1) {
    let frames = Math.round(duration * fps), times = [], values = names.map(() => []), hips = [], pelvis = this.joint("pelvis"), root2 = this.joint("root"), back = root2.rest.clone().invert(), local = new Quaternion7(), p = new Vector317();
    this.short = 0;
    for (let f = 0; f <= frames; f++) {
      times.push(duration * f / frames), this.pose(at2(loop && f === frames ? 0 : duration * f / frames));
      for (let i = 0; i < names.length; i++) {
        let j = this.joint(names[i]), q2 = values[i], above2 = j.parent;
        local.copy(above2.turn).multiply(above2.rest).invert().multiply(j.turn).multiply(j.rest).normalize();
        let k2 = q2.length - 4, flip = k2 >= 0 && q2[k2] * local.x + q2[k2 + 1] * local.y + q2[k2 + 2] * local.z + q2[k2 + 3] * local.w < 0 ? -1 : 1;
        q2.push(local.x * flip, local.y * flip, local.z * flip, local.w * flip);
      }
      p.copy(pelvis.place).sub(root2.at).applyQuaternion(back), hips.push(p.x, p.y, p.z), f % 12 === 11 && await task.wait();
    }
    let held2 = hold ? HELD : 0;
    if (held2 > 0) {
      times.push(duration + held2), hips.push(...hips.slice(-3));
      for (let q2 of values)
        q2.push(...q2.slice(-4));
    }
    let tracks = names.map((n, i) => new QuaternionKeyframeTrack(`${n}.quaternion`, times, values[i]));
    return names.includes("pelvis") && tracks.push(new VectorKeyframeTrack("pelvis.position", times, hips)), this.short > 4e-3 && console.log(name, "falls short by", Math.round(this.short * 1e3), "mm"), new AnimationClip(name, duration + held2, tracks);
  }
};
function ankleOf(y, z, heel) {
  let h = heel * DEG3;
  return [y + (ANKLE - BALL) * Math.cos(h) + TO_ANKLE * Math.sin(h), z + (ANKLE - BALL) * Math.sin(h) - TO_ANKLE * Math.cos(h)];
}

// src/player/knees.ts
import { Quaternion as Quaternion8 } from "three";
var FLESH2 = 0.046, MOST = 0.042, SHORTEST = 0.12, Knees = class {
  knees = [];
  still = new Quaternion8();
  turn = new Quaternion8();
  /** `her` has to stand as she was built: straight legs. */
  constructor(her) {
    for (let tag of ["l", "r"]) {
      let find = (name) => {
        let o = her.getObjectByName(name);
        if (o == null)
          throw new Error("she has no " + name);
        return o;
      }, calf = find("calf_" + tag), middle2 = find(`knee_${tag}_0`), hollow = find(`knee_${tag}_1`), back = hollow.position.clone(), deep = back.length();
      this.knees.push({ calf, middle: middle2, hollow, straight: calf.quaternion.clone().invert(), back: back.multiplyScalar(1 / deep), deep });
    }
  }
  update() {
    for (let k2 of this.knees) {
      this.turn.copy(k2.calf.quaternion).multiply(k2.straight), this.turn.w < 0 && this.turn.set(-this.turn.x, -this.turn.y, -this.turn.z, -this.turn.w), k2.middle.quaternion.copy(this.still).slerp(this.turn, 0.5);
      let out2 = Math.min(MOST, FLESH2 * 2 * (1 - this.turn.w * this.turn.w));
      k2.hollow.position.copy(k2.back).multiplyScalar(k2.deep + out2), k2.hollow.quaternion.copy(this.still);
      let half = Math.min(1, this.turn.w), room = half - 1.1 * Math.sqrt(1 - half * half);
      k2.hollow.scale.set(1, Math.max(SHORTEST, room), 1), k2.middle.updateMatrixWorld(!0);
    }
  }
};

// src/player/look.ts
import { Mesh as Mesh4 } from "three";

// src/player/paint/robe.ts
var PAINT2 = `
uniform float uAo; uniform vec3 uAoMau[16]; uniform int uVan; uniform float uSang; uniform vec3 uSangA; uniform vec3 uSangB; uniform float uGio;
vec3 GOLD, WINE, TEAL, BLUSH, SNOW;
float gGilt; float gChay;
float ink(float d, float w) { return clamp(0.5 - d / max(w, 1.0e-6), 0.0, 1.0); }
float turnTo(float a) { return mod(a + 3.14159265, 6.2831853) - 3.14159265; }
/** Hoa mai n\u0103m c\xE1nh, b\xE1n k\xEDnh r. */
float plum(vec2 p, float r, float spin) {
    float a = atan(p.y, p.x) + spin, k = 6.2831853 / 5.0, q = (fract(a / k) - 0.5) * k, l = length(p);
    vec2 m = l * vec2(cos(q), sin(q));
    float petal = length(m - vec2(0.62 * r, 0.0)) - 0.42 * r;
    return max(petal, 0.13 * r - l);
}
/** M\xE2y cu\u1ED9n l\u1EB7p l\u1EA1i, m\u1ED9t \xF4 d\xE0i 1. */
float cloud(vec2 p) {
    p.x = fract(p.x) - 0.5;
    float d = 1.0e3;
    vec2 c = p - vec2(-0.12, 0.02); float l = length(c), a = atan(c.y, c.x);
    float s = 0.055 + 0.030 * (a + 3.14159);
    d = min(d, abs(l - s) - 0.022);
    d = min(d, max(abs(length(p - vec2(0.20, -0.04)) - 0.15) - 0.022, -(p.y + 0.06)));
    d = min(d, max(abs(p.y + 0.10 + 0.05 * cos(p.x * 6.2831853)) - 0.020, abs(p.x) - 0.48));
    return d;
}
float hvLa(vec2 p, float h, float w) { float r = (h * h + w * w) / (2.0 * w); return length(vec2(abs(p.x) + r - w, p.y)) - r; }
float hvCanh(vec2 p, vec2 g, float a, float h, float w) { p -= g; p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)); return hvLa(p - vec2(0.0, h), h, w); }
/** Hoa v\u0103n trong khung b\xE1n k\xEDnh 1: 1 c\xE0nh tr\xFAc, 2 l\u1EEDa, 3 m\xE2y, 4 sao, 5 sen, 6 b\xF4ng tuy\u1EBFt. */
float hoaMot(vec2 m, float f) {
    vec2 a = vec2(abs(m.x), m.y); float d = 9.0;
    if (uVan == 1) { d = abs(m.x + 0.10 * sin(m.y * 2.0)) - 0.035; d = max(d, abs(m.y) - 1.0); d = min(d, hvCanh(m, vec2(0.0, 0.15), 0.75, 0.48, 0.11)); d = min(d, hvCanh(m, vec2(0.0, -0.15), -0.85, 0.46, 0.11)); d = min(d, hvCanh(m, vec2(0.0, 0.45), -0.45, 0.40, 0.09)); d = min(d, hvCanh(m, vec2(0.0, -0.45), 1.05, 0.40, 0.10)); }
    else if (uVan == 2) { vec2 p = vec2(m.x + 0.16 * sin(m.y * 3.4 + f), m.y); float g = hvLa(p, 1.0, 0.24); d = abs(g) - 0.045; d = min(d, hvLa(p + vec2(0.0, 0.35), 0.45, 0.10)); d = min(d, max(hvCanh(p, vec2(0.18, -0.85), 0.55, 0.52, 0.13), 0.07 - g)); d = min(d, max(hvCanh(vec2(-p.x, p.y), vec2(0.18, -0.85), 0.65, 0.44, 0.12), 0.07 - g)); }
    else if (uVan == 3) { float v = min(length(m - vec2(0.0, 0.18)) - 0.42, min(length(m - vec2(-0.48, -0.05)) - 0.30, length(m - vec2(0.46, -0.02)) - 0.34)); d = max(abs(v) - 0.05, -0.25 - m.y); d = min(d, abs(length(m - vec2(0.0, 0.18)) - 0.17) - 0.04); d = min(d, max(abs(m.y + 0.30 + 0.05 * sin(m.x * 5.0)) - 0.05, abs(m.x) - 1.0)); d = min(d, max(abs(m.y + 0.50 - 0.05 * sin(m.x * 5.0)) - 0.035, abs(m.x - 0.2) - 0.5)); }
    else if (uVan == 4) { d = min(hvLa(m, 1.0, 0.15), hvLa(m.yx, 0.72, 0.13)); vec2 p = vec2(a.x - a.y, a.x + a.y) * 0.7071; d = min(d, hvLa(p, 0.34, 0.08)); d = min(d, abs(length(m) - 0.62) - 0.022); }
    else if (uVan == 5) { m.y += 0.45; a.y = m.y; float g = hvCanh(a, vec2(0.0), 0.0, 0.55, 0.22), b = hvCanh(a, vec2(0.03, 0.0), 0.55, 0.50, 0.19), c = hvCanh(a, vec2(0.06, 0.0), 1.10, 0.42, 0.15); d = min(g, min(max(b, 0.05 - g), max(c, 0.05 - b))); d = min(d, max(abs(m.y + 0.10) - 0.03, a.x - 0.62)); }
    else { float q = atan(m.x, m.y), k = 6.2831853 / 6.0; q = abs(mod(q + k * 0.5, k) - k * 0.5); vec2 p = length(m) * vec2(sin(q), cos(q)); d = max(p.x - 0.045, p.y - 1.0); vec2 r = p - vec2(0.0, 0.45); d = min(d, max(abs(r.y - r.x * 1.1) - 0.05, abs(r.x) - 0.24)); r = p - vec2(0.0, 0.70); d = min(d, max(abs(r.y - r.x * 1.1) - 0.045, abs(r.x) - 0.15)); }
    return d;
}
/** R\u1EA3i hoa v\u0103n d\u1ECDc g\u1EA5u: to nh\u1ECF so le. o: b\u01B0\u1EDBc, y0: cao t\u1EEB g\u1EA5u, r0: b\xE1n k\xEDnh. */
float hoaVan(float s, float v, float o, float y0, float r0) {
    float i = floor(s / o), f = i * 2.31, x = s - (i + 0.5) * o, r = r0 * (1.0 + 0.16 * sin(f * 1.7)), a = 0.16 * sin(f * 3.1);
    vec2 p = vec2(x, v - y0 - 0.22 * r0 * sin(f)); p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)); float d = hoaMot(p / r, f) * r;
    float j = floor(s / o + 0.5), y = s - j * o; r = r0 * 0.46; p = vec2(y, v - y0 - r0 * (1.25 + 0.35 * sin(j * 1.9))); return min(d, hoaMot(p / r, j) * r);
}
vec3 decorate(vec3 base, float kind, out float drawn) {
    drawn = 0.0; gGilt = 0.0; gChay = 0.0;
    bool moi = uAo > 0.5;
    if (moi) { GOLD = uAoMau[1]; WINE = uAoMau[2]; TEAL = uAoMau[3]; BLUSH = uAoMau[4]; SNOW = uAoMau[5]; } else { GOLD = vec3(0.800, 0.600, 0.300); WINE = vec3(0.150, 0.105, 0.340); TEAL = vec3(0.330, 0.250, 0.620); BLUSH = vec3(0.600, 0.480, 0.830); SNOW = vec3(0.880, 0.850, 0.870); }
    float part = floor(vArt.x / 10.0);
    if (vArt.x < 0.0) { float vai = floor(-vArt.x / 10.0); if (vai > 8.5) { gGilt = 1.0; gChay = 1.0; gBright = 0.25 + 0.15 * sin(uGio * 2.4 + vArt.y * 3.0); return base; } if (moi && vai > 0.5) { base = uAoMau[int(vai) + 7]; } }
    if (moi && vArt.x >= 0.0) { base = part == 6.0 ? uAoMau[6] : part == 4.0 || part == 5.0 ? uAoMau[2] : part == 7.0 ? uAoMau[5] : part == 8.0 ? (base.g > 0.15 ? uAoMau[3] : uAoMau[0]) : part == 2.0 ? uAoMau[5] : uAoMau[0]; }
    if (vArt.x < 0.0 || kind != 1.0) { gGilt = kind == 2.0 && base.r > 0.5 && base.r > base.b * 1.3 ? 1.0 : 0.0; return base; }
    float s = vArt.x - part * 10.0 - 5.0, v = vArt.y, w = max(fwidth(v), 1.0e-6) * 1.1, ws = max(fwidth(s), 1.0e-6) * 1.1, both = max(w, ws);
    bool back = v > 4.0;
    if (back) { v -= 5.0; }
    vec3 c = base; float gold = 0.0;
    float rise = s, plainly = 1.0;
    if (part == 1.0 && !back) {
        // Vi\u1EC1n ch\u1EA1y d\u1ECDc m\xE9p v\u1EA1t tr\u01B0\u1EDBc r\u1ED3i v\xF2ng theo g\u1EA5u.
        if (!moi) { base = vec3(0.584, 0.497, 0.807); } c = base;
        float e = vPaint.r; plainly = smoothstep(0.075, 0.080, e);
        if (e < v) { rise = vPaint.g; }
    }
    float d0 = part == 1.0 && !back ? min(v, vPaint.r) : v, wd = part == 1.0 && !back ? max(w, fwidth(vPaint.r) * 1.1) : w;
    if (part == 1.0 || part == 3.0) {
        if (back) { if (moi) { return mix(base, uAoMau[7], 0.35 + 0.65 * smoothstep(0.5, 0.0, v)); } return mix(base, base * vec3(0.78, 0.72, 0.90), smoothstep(0.0, 0.5, v)); }
        // \u0110\u1ECF son, s\u1EABm d\u1EA7n v\u1EC1 g\u1EA5u, r\u1ED3i m\u1ED9t d\u1EA3i vi\u1EC1n s\u1EABm gi\u1EEFa hai ch\u1EC9 v\xE0ng.
        float hem = part == 1.0 ? 0.046 : 0.034;
        c = mix(c, TEAL, 0.85 * smoothstep(part == 1.0 ? 0.62 : 0.30, 0.02, v));
        c = mix(c, WINE, ink(d0 - hem, wd));
        gold = max(ink(abs(d0 - 0.0035) - 0.0024, wd), ink(abs(d0 - hem) - 0.0016, wd));
        float cell = part == 1.0 ? 0.066 : 0.050;
        gold = max(gold, ink(cloud(vec2(rise / cell, (d0 - hem * 0.52) / cell)) * cell, max(both, wd)) * step(d0, hem));
        gold = max(gold, 0.85 * ink(abs(d0 - hem - 0.007) - 0.0007, wd));
        if (part == 1.0) {
            // C\xE0nh mai th\xEAu ph\xEDa tr\xEAn vi\u1EC1n.
            vec3 cloth_ = c; float trim = gold;
            if (uVan > 0) { gold = max(gold, 0.95 * ink(hoaVan(s, v, 0.170, 0.130, 0.058), both)); } else for (int i = 0; i < 9; i++) {
                float f = float(i), x = -0.76 + 0.19 * f, y = 0.115 + 0.052 * sin(f * 2.3) + 0.02 * cos(f * 5.1), r = 0.020 + 0.006 * sin(f * 3.7);
                float stem = abs(v - y - 0.030 * sin((s - x) * 26.0 + f) + 0.004) - 0.0011;
                gold = max(gold, 0.80 * ink(max(stem, abs(s - x) - 0.085), both));
                float e = plum(vec2(s - x, v - y), r, f * 1.3);
                c = mix(c, vec3(0.950, 0.900, 0.960), ink(e, both)); gold = max(gold, ink(abs(e) - 0.0008, both)); if (e < 0.0) { gold *= step(-0.0022, e); }
                gold = max(gold, ink(length(vec2(s - x, v - y)) - 0.18 * r, both));
                float g = plum(vec2(s - x - 0.055, v - y - 0.050 - 0.012 * cos(f)), r * 0.62, f);
                c = mix(c, vec3(0.950, 0.900, 0.960), ink(g, both));
                float h = length(vec2(s - x + 0.060, v - y - 0.036)) - r * 0.24; c = mix(c, vec3(0.930, 0.800, 0.950), ink(h, both));
            }
            c = mix(cloth_, c, plainly); gold = mix(trim, gold, plainly);
        } else {
            if (uVan > 0) { gold = max(gold, 0.95 * ink(hoaVan(s, v, 0.115, 0.082, 0.036), both)); } else for (int i = 0; i < 5; i++) { float f = float(i), x = -0.24 + 0.12 * f, y = 0.080 + 0.030 * sin(f * 2.9), e = plum(vec2(s - x, v - y), 0.013 + 0.004 * cos(f * 2.0), f); c = mix(c, vec3(0.950, 0.900, 0.960), ink(e, both)); gold = max(gold, ink(length(vec2(s - x, v - y)) - 0.0026, both)); }
        }
    } else if (part == 2.0) {
        if (back) { return base * 0.85; }
        c = mix(SNOW, BLUSH, 0.85 * smoothstep(0.42, 0.0, v));
        c = mix(c, moi ? TEAL * 0.8 : vec3(0.360, 0.270, 0.640), ink(v - 0.012, w));
        gold = max(ink(abs(v - 0.013) - 0.0014, w), 0.7 * ink(abs(v - 0.024) - 0.0007, w));
    } else if (part == 4.0) {
        // N\u1EB9p c\u1ED5: h\u1ED3i v\u0103n nh\u1ECF gi\u1EEFa hai ch\u1EC9 v\xE0ng.
        gold = ink(abs(abs(s) - 0.0150) - 0.0011, ws);
        gold = max(gold, ink(cloud(vec2(v / 0.026, s / 0.026)) * 0.026, both) * step(abs(s), 0.0125));
    } else if (part == 5.0) {
        // \u0110ai: m\xE2y cu\u1ED9n ch\u1EA1y ngang gi\u1EEFa hai ch\u1EC9 b\u1EA1c.
        gold = 0.8 * ink(cloud(vec2(s / 0.050, (v - 0.041) / 0.050)) * 0.050, both) * step(abs(v - 0.041), 0.022);
        gold = max(gold, ink(abs(v - 0.010) - 0.0010, w)); gold = max(gold, ink(abs(v - 0.072) - 0.0010, w));
    } else if (part == 6.0) {
        c = mix(base, (moi ? mix(base, vec3(1.0), 0.45) : vec3(0.780, 0.800, 0.960)), 0.70 * smoothstep(0.55, 0.0, v));
        c = mix(c, base * vec3(0.72, 0.68, 0.92), 0.5 * smoothstep(0.9, 1.7, v));
        gold = 0.9 * ink(abs(v - 0.022) - 0.0012, w);
    } else if (part == 7.0) {
        gold = ink(abs(v - 0.010) - 0.0012, w) * step(0.05, abs(vArt.y));
        gold = max(gold, 0.0);
    }
    drawn = gold; gGilt = gold;
    return mix(c, GOLD, gold);
}
vec3 finish(vec3 c, vec3 base, float kind, float lit, vec3 n, vec3 v) {
    // Ch\u1EC9 v\xE0ng v\xE0 \u0111\u1ED3 v\xE0ng b\u1EAFt s\xE1ng theo h\u01B0\u1EDBng nh\xECn.
    float sweep = smoothstep(0.35, 0.95, dot(n, normalize(v + uKey))), band = smoothstep(0.80, 0.86, dot(n, normalize(v + uKey)));
    c += gGilt * (1.0 - gChay) * (uAo > 0.5 ? GOLD * 0.42 : vec3(0.36, 0.27, 0.12)) * (0.25 * sweep + 0.55 * band * step(1.5, kind));
    if (kind == 1.0) {
        // B\xF3ng c\u1EE7a v\u1EA3i ng\u1EA3 \u0111\u1ECF r\u01B0\u1EE3u ch\u1EE9 kh\xF4ng x\xE1m.
        float warm = smoothstep(0.02, 0.20, base.r - base.g);
        c *= mix(vec3(1.0), vec3(1.0), warm);
    }
    if (uSang > 0.5) {
        // C\xE0ng qu\xFD c\xE0ng r\u1EF1c: ch\u1EC9 th\xEAu to\u1EA3 s\xE1ng, vi\u1EC1n ng\u01B0\u1EDDi \xE1nh m\xE0u, m\u1ED9t v\u1EC7t s\xE1ng ch\u1EA1y d\u1ECDc \xE1o.
        float nhip = 0.78 + 0.22 * sin(uGio * 1.9 - vWorld.y * 2.6), ria = pow(1.0 - max(0.0, dot(n, v)), 2.6), vet = exp(-pow((fract(uGio * 0.20 - vWorld.y * 0.16 + vWorld.x * 0.05) - 0.5) * 16.0, 2.0)) * step(1.5, uSang);
        c = mix(c, mix(uSangA, uSangB, 0.55), clamp(gGilt * (0.10 + 0.13 * uSang) * nhip, 0.0, 0.85) * mix(1.0, 0.25, gChay));
        c += uSangA * ria * (0.05 + 0.10 * uSang) + mix(uSangA, uSangB, 0.5) * vet * (0.05 + 0.05 * uSang + 0.5 * gGilt);
        gBright += gGilt * 0.10 * uSang * nhip * (1.0 - 0.8 * gChay) + 0.10 * vet;
    }
    return c;
}
`;

// src/player/look.ts
function paintPerson(model, more = []) {
  let face = new Face(model.getObjectByName("Head"), model), skin = toonFace(face), robe = toon(PAINT2, assets.texture("")), hair = toon(PAINT, assets.texture(""), BEND), found = [];
  model.traverse((o) => {
    o instanceof Mesh4 && found.push(o);
  }), found.push(...more);
  for (let m2 of found)
    m2.frustumCulled = !1, dress(m2, m2.name === "Face" ? skin : m2.name === "Hair" ? hair : robe);
  return { face, vai: robe };
}

// src/player/springs.ts
import { Quaternion as Quaternion9, Vector2 as Vector23, Vector3 as Vector319 } from "three";
var BEADS = 8, BARS = 28, FULL = Math.cos(0.56), NONE = Math.cos(1.2), ACROSS = 1.09, HIGHEST3 = 1.5, KEEP = 0.35, SINK = 13, SHARE = 0.42, APART = 0.74, FALL3 = 0.5, GATHER = 0.8, DIP = 0.02, RISE2 = 0.045, SLIPS = [0.035, 0.095], CLOSE = 0.022, PARTS = [0.5, 1], HEM = 1.15, chestAt = new Vector319(), forward = new Vector319(), left = new Vector319(), towards = new Quaternion9(), side = new Vector319(), hand = new Vector319(), nextTurn = new Quaternion9(), DOWN = new Vector319(0, -1, 0), base = new Vector319(), here = new Vector319(), goal = new Vector319(), dir = new Vector319(), push = new Vector319(), breeze = new Vector319(), down = new Vector319(), q = new Quaternion9(), above = new Quaternion9(), held = new Quaternion9(), combed = new Quaternion9(), arc = new Quaternion9(), from = new Vector319(), to = new Vector319(), placed = new Quaternion9(), lifted = new Quaternion9(), up = new Vector319(), out = new Vector319(), hinge = new Vector319(), root = new Vector23(), near = [], samples = [], bars = [], Relief = class {
  depth = [];
  constructor(on2, from2) {
    let at2 = on2.geometry.getAttribute("position");
    if (at2 === void 0)
      throw new Error("no places in " + on2.name);
    for (let i = 0; i < WIDE * HIGH; i++)
      this.depth.push(NOTHING);
    let p = new Vector319();
    for (let i = 0; i < at2.count; i++) {
      p.set(at2.getX(i), at2.getY(i), at2.getZ(i)).applyMatrix4(on2.matrixWorld).sub(from2);
      let x = Math.round((p.x + SIDEWAYS) / CELL), y = Math.round((p.y - LOWEST3) / CELL);
      x >= 0 && x < WIDE && y >= 0 && y < HIGH && (this.depth[y * WIDE + x] = Math.max(this.depth[y * WIDE + x], p.z));
    }
    for (let turn = 0; turn < 3; turn++) {
      let was = this.depth.slice();
      for (let y = 1; y + 1 < HIGH; y++)
        for (let x = 1; x + 1 < WIDE; x++) {
          let sum = 0;
          for (let j = -1; j <= 1; j++)
            for (let i = -1; i <= 1; i++)
              sum += was[(y + j) * WIDE + x + i] * (2 - Math.abs(i)) * (2 - Math.abs(j));
          this.depth[y * WIDE + x] = sum / 16;
        }
    }
  }
  at(x, y) {
    let u = Math.max(0, Math.min(WIDE - 1.001, (x + SIDEWAYS) / CELL)), v = Math.max(0, Math.min(HIGH - 1.001, (y - LOWEST3) / CELL)), i = Math.floor(u), j = Math.floor(v), k2 = j * WIDE + i, a = u - i, b = v - j;
    return (this.depth[k2] * (1 - a) + this.depth[k2 + 1] * a) * (1 - b) + (this.depth[k2 + WIDE] * (1 - a) + this.depth[k2 + WIDE + 1] * a) * b;
  }
}, CELL = 8e-3, SIDEWAYS = 0.16, LOWEST3 = -0.1, WIDE = 41, HIGH = 48, NOTHING = -0.06;
function smooth(a, b, x) {
  let t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
var Springs = class {
  strands = [];
  /** Chains and the one beside each that it may not pass, from the middle of a skirt outward. */
  edges = [];
  ends = /* @__PURE__ */ new Map();
  travel = new Vector319();
  ready = !1;
  chestRest = new Quaternion9();
  chest;
  reliefs = /* @__PURE__ */ new Map();
  /** Build while the model still stands in the pose it was made in. */
  constructor(model, swings, chest) {
    model.updateMatrixWorld(!0), this.chest = chest, chest.getWorldPosition(chestAt), chest.getWorldQuaternion(this.chestRest).invert();
    for (let swing of swings) {
      for (let l of [...swing.inside ?? [], ...swing.outside ?? []])
        this.ends.set(l, [0, 0, 0, 0, 0, 0]);
      swing.lies !== void 0 && !this.reliefs.has(swing.lies.on) && this.reliefs.set(swing.lies.on, new Relief(swing.lies.on, chestAt));
      let middle2 = new Vector319();
      for (let name of swing.chains)
        middle2.addScaledVector(model.getObjectByName(name + "_0").getWorldPosition(from), 1 / swing.chains.length);
      let ring = [];
      for (let name of swing.chains) {
        let bones = [];
        for (let i = 0; ; i++) {
          let b = model.getObjectByName(`${name}_${i}`);
          if (b == null)
            break;
          bones.push(b);
        }
        if (bones.length < 2)
          throw new Error("no chain called " + name);
        let parent = bones[0].parent;
        if (parent == null)
          throw new Error(name + " hangs on nothing");
        let n = bones.length - 1, grown = parent.getWorldScale(new Vector319()).x, strand = { parent, bones, swing, rest: [], reach: [], length: [], at: [], speed: [], upright: parent.getWorldQuaternion(new Quaternion9()).invert(), hub: parent.worldToLocal(middle2.clone()), out: bones[n].getWorldPosition(new Vector319()).sub(bones[0].getWorldPosition(from)).setY(0).normalize(), made: [], lift: [], beside: [], under: [], apart: [], row: ring.length, across: [], stood: [], place: [], before: [] };
        for (let i = 0; i < n; i++)
          strand.rest.push(bones[i].quaternion.clone()), strand.reach.push(bones[i + 1].position.clone().multiplyScalar(grown)), strand.length.push(bones[i + 1].position.length() * grown), strand.at.push(new Vector319()), strand.speed.push(new Vector319()), strand.lift.push(0), bones[i + 1].getWorldPosition(dir), strand.across.push(dir.x - chestAt.x), dir.sub(bones[i].getWorldPosition(from)), strand.made.push(Math.atan2(dir.dot(strand.out), -dir.y));
        if (swing.lies !== void 0) {
          let relief = this.reliefs.get(swing.lies.on), place = strand.place;
          for (let b of bones)
            place.push(b.getWorldPosition(new Vector319()).sub(chestAt)), strand.stood.push(b.getWorldQuaternion(new Quaternion9()));
          for (let i = 0; i < n; i++)
            strand.before.push(PARTS.map((t) => {
              let p = from.lerpVectors(place[i], place[i + 1], t);
              return Math.min(CLOSE, p.z - relief.at(p.x, p.y));
            }));
        }
        this.strands.push(strand), ring.push(strand);
      }
      if (swing.inside !== void 0 && ring.forEach((k2, i) => {
        k2.beside.push(ring[(i + 1) % ring.length].lift, ring[(i + ring.length - 1) % ring.length].lift);
      }), swing.open === !0) {
        let mid2 = (ring.length - 1) / 2;
        for (let [i, k2] of ring.entries()) {
          if (Math.abs(i - mid2) < 1)
            continue;
          let inner = ring[i < mid2 ? i + 1 : i - 1];
          for (let j = 1; j < k2.bones.length; j++)
            k2.apart.push(k2.bones[j].getWorldPosition(new Vector319()).sub(inner.bones[j].getWorldPosition(from)));
          this.edges.push([k2, inner]);
        }
        this.edges.sort((a, b) => Math.abs(ring.indexOf(a[0]) - mid2) - Math.abs(ring.indexOf(b[0]) - mid2));
      }
      for (let name of swing.over ?? []) {
        let below = this.strands.find((k2) => k2.bones[0].name === name + "_0");
        if (below === void 0)
          throw new Error("no chain called " + name);
        for (let k2 of ring)
          k2.under.push(below.lift);
      }
    }
  }
  /** `feet` is where she stands and `velocity` how she travels. `gust` blows everything outward for a moment. */
  update(feet, velocity, gust, clock, dt) {
    if (dt <= 0)
      return;
    let h = Math.min(dt, 0.05), steps = Math.max(1, Math.ceil(h / 85e-4)), s = h / steps;
    this.ends.forEach((e, l) => {
      l.a.getWorldPosition(from), l.b.getWorldPosition(to), e[0] = from.x - feet.x, e[1] = from.y - feet.y, e[2] = from.z - feet.z, e[3] = to.x - feet.x, e[4] = to.y - feet.y, e[5] = to.z - feet.z;
    }), this.chest.getWorldPosition(chestAt).sub(feet), this.chest.getWorldQuaternion(towards).multiply(this.chestRest), forward.set(0, 0, 1).applyQuaternion(towards), left.set(1, 0, 0).applyQuaternion(towards), push.copy(velocity).sub(this.travel), push.y *= 0.35, this.travel.copy(velocity);
    for (let k2 of this.strands) {
      let w = k2.swing, n = k2.at.length, lies = w.lies, relief = lies === void 0 ? void 0 : this.reliefs.get(lies.on);
      k2.parent.getWorldQuaternion(above), w.guide !== void 0 && combed.copy(above), down.copy(DOWN).applyQuaternion(held.copy(above).multiply(k2.upright)).sub(DOWN).multiplyScalar(-w.weight), k2.bones[0].getWorldPosition(base).sub(feet);
      let laid = w.inside !== void 0 || w.over !== void 0;
      laid && this.feel(k2, w.inside ?? [], feet);
      for (let i = 0; i < n; i++) {
        let x = k2.at[i], v = k2.speed[i], tip = n === 1 ? 1 : i / (n - 1), stiff = w.stiff + (w.loose - w.stiff) * tip, free = 0.35 + 0.65 * tip, r = k2.length[i];
        held.copy(above).multiply(k2.rest[i]), w.guide !== void 0 && held.slerp(combed.multiply(k2.rest[i]), 0.1), goal.copy(k2.reach[i]).applyQuaternion(held);
        let slip = 0;
        if (lies !== void 0) {
          dir.copy(k2.place[i + 1]).applyQuaternion(towards).add(chestAt).sub(base);
          let ahead = goal.dot(forward) - dir.dot(forward), beside = goal.dot(left) - dir.dot(left);
          slip = smooth(SLIPS[0], SLIPS[1], Math.hypot(ahead, beside));
          let hold = lies.hold[i] * (1 - 0.4 * slip);
          held.slerp(q.copy(towards).multiply(k2.stood[i]), hold), goal.copy(k2.reach[i]).applyQuaternion(held).lerp(dir, hold).setLength(r);
        }
        goal.add(base), this.ready || (x.copy(goal), v.set(0, 0, 0)), v.addScaledVector(push, -w.inertia * free);
        let p = clock * 1.15 + goal.x * 3.1 + goal.z * 2.3 - goal.y * 1.7;
        if (breeze.set(Math.sin(p) * 0.46 + Math.sin(p * 2.3 + 1) * 0.2 + 0.16, Math.sin(p * 1.4) * 0.08, Math.cos(p * 0.8) * 0.28), breeze.x -= velocity.x, breeze.y -= velocity.y * 0.3, breeze.z -= velocity.z, gust > 0.01) {
          let l = Math.max(0.05, Math.hypot(goal.x, goal.z));
          breeze.x += goal.x / l * gust * 5, breeze.z += goal.z / l * gust * 5, breeze.y += gust * 1.6;
        }
        for (let c = 0; c < steps; c++) {
          dir.copy(goal).sub(x).multiplyScalar(stiff * stiff).addScaledVector(v, -2 * w.damping * stiff).addScaledVector(breeze, w.air * free).addScaledVector(down, free), v.addScaledVector(dir, s), here.copy(x).addScaledVector(v, s), here.sub(base).normalize(), dir.copy(goal).sub(base).multiplyScalar(1 / r);
          let bend = Math.acos(Math.max(-1, Math.min(1, dir.dot(here))));
          bend > w.limit && here.lerp(dir, 1 - w.limit / bend).normalize(), w.guide !== void 0 && this.comb(k2, i, w.guide.depth[i]), lies !== void 0 && relief !== void 0 && this.rest(k2, i, relief, lies.loose[i], lies.aside[i] + 0.012 * slip), here.multiplyScalar(r).add(base), v.copy(here).sub(x).multiplyScalar(1 / s), x.copy(here);
        }
        dir.copy(k2.reach[i]).applyQuaternion(held).normalize(), here.copy(x).sub(base).normalize(), base.copy(x), arc.setFromUnitVectors(dir, here), q.copy(arc).multiply(held), laid ? (lifted.setFromAxisAngle(hinge, this.lay(k2, i, dt)).multiply(q), k2.bones[i].quaternion.copy(placed.invert()).multiply(lifted), placed.copy(lifted)) : k2.bones[i].quaternion.copy(above.invert()).multiply(q), above.copy(q);
      }
    }
    for (let [k2, inner] of this.edges)
      this.part(k2, inner);
    this.ready = !0;
  }
  /** Keep a swinging joint in the half-space outside the cloth. Project on the circle of
   * contact so restoring the length cannot send the hair back through the shoulder. */
  comb(k2, i, depth) {
    let r = k2.length[i], x = k2.across[i];
    side.copy(base).sub(chestAt);
    let along3 = side.dot(left), drift = along3 + r * here.dot(left) - x, room = (k2.row === 0 || k2.row === k2.swing.chains.length - 1) && drift * x > 0 ? 0.016 + i * 0.02 : 0.032 + i * 0.045;
    Math.abs(drift) > room && here.addScaledVector(left, (Math.sign(drift) * room - drift) / r).normalize(), i < 2 && (depth -= smooth(0.18, 0.54, -forward.y) * 0.022);
    let stop = (depth - side.dot(forward)) / r;
    here.dot(forward) > stop && this.level(stop);
  }
  /** Lays a bone on her chest: as far before it as it was made, wherever it slides to, and at its end `loose` more at most. */
  rest(k2, i, relief, loose, aside) {
    let r = k2.length[i], place = k2.place[i + 1];
    side.copy(base).sub(chestAt), up.crossVectors(forward, left);
    let x = side.dot(left), y = side.dot(up), z = side.dot(forward), drift = x + r * here.dot(left) - place.x;
    here.addScaledVector(left, (Math.tanh(drift / aside) * aside - drift) / r).normalize();
    let over = r * here.dot(left), rise = r * here.dot(up), least = place.z - (i < 2 ? DIP : DIP * 0.35);
    for (let [j, t] of PARTS.entries())
      i < 2 && t < 1 || (least = Math.max(least, (relief.at(x + over * t, y + rise * t) + k2.before[i][j] - z * (1 - t)) / t));
    let half = loose / 2, middle2 = Math.min(place.z + RISE2, least) + half - z;
    this.level((middle2 + half * Math.tanh((r * here.dot(forward) - middle2) / half)) / r);
  }
  /** Turns `here` until it reaches so far along her chest's forward axis. */
  level(z) {
    let t = Math.max(-0.94, Math.min(0.94, z));
    here.addScaledVector(forward, -here.dot(forward)).setLength(Math.sqrt(1 - t * t)).addScaledVector(forward, t);
  }
  /** Pushes a chain back to its own side of the one beside it. */
  part(k2, inner) {
    k2.parent.getWorldQuaternion(placed), arc.copy(placed).multiply(k2.upright), k2.bones[0].getWorldPosition(from);
    for (let j = 0; j < k2.at.length; j++) {
      here.copy(k2.reach[j]).applyQuaternion(lifted.copy(placed).multiply(k2.bones[j].quaternion)), to.copy(from).add(here), dir.copy(k2.apart[j]).applyQuaternion(arc);
      let wide2 = dir.length(), miss = wide2 * APART - to.dot(dir.multiplyScalar(1 / wide2)) + inner.bones[j + 1].getWorldPosition(goal).dot(dir);
      miss > 0 && (goal.copy(to).addScaledVector(dir, miss).sub(from).normalize(), lifted.premultiply(q.setFromUnitVectors(here.normalize(), goal)), k2.bones[j].quaternion.copy(placed.invert()).multiply(lifted), to.copy(from).addScaledVector(goal, k2.length[j]));
      let edge = k2.swing.chains.length - 1 - k2.row, glove = k2.swing.glove;
      if (j === 0 && edge < 3 && glove !== void 0) {
        glove.getWorldPosition(hand).sub(from);
        let touch = smooth(0.045, -0.045, hand.dot(up.copy(DOWN).negate().applyQuaternion(arc)));
        side.set(-1, 0, 0).applyQuaternion(arc);
        let span = here.copy(to).sub(from).dot(side), tuck = touch * Math.max(0, span - (edge === 0 ? 0.022 : 0.029));
        tuck > 0 && (nextTurn.copy(lifted).multiply(k2.bones[1].quaternion), goal.copy(here).addScaledVector(side, -tuck).normalize(), lifted.premultiply(q.setFromUnitVectors(here.normalize(), goal)), k2.bones[0].quaternion.copy(placed.invert()).multiply(lifted), k2.bones[1].quaternion.copy(held.copy(lifted).invert()).multiply(nextTurn), to.copy(from).addScaledVector(goal, k2.length[0]));
      }
      placed.copy(lifted), from.copy(to);
    }
  }
  /** Before a strand is laid over the limbs inside its ring: which way is out, and the balls that lie on its side. */
  feel(k2, inside, feet) {
    if (placed.copy(above), held.copy(above).multiply(k2.upright), up.copy(DOWN).applyQuaternion(held).negate(), out.copy(k2.out).applyQuaternion(held), hinge.crossVectors(out, up), k2.parent.localToWorld(from.copy(k2.hub)).sub(feet), root.x = to.copy(base).sub(from).dot(out), root.y = to.dot(up), k2.row === 0) {
      samples.length = 0;
      for (let l of inside) {
        let e = this.ends.get(l), tip = l.tip ?? l.r;
        for (let j = 0; j < BEADS; j++) {
          let t = j / (BEADS - 1);
          to.set(e[0] + (e[3] - e[0]) * t, e[1] + (e[4] - e[1]) * t, e[2] + (e[5] - e[2]) * t).sub(from);
          let y = to.dot(up), far = to.addScaledVector(up, -y).length();
          samples.push(to.x, to.y, to.z, y, far, l.r + (tip - l.r) * t, j === 0 ? 1 : 0);
        }
      }
    }
    near.length = 0;
    for (let j = 0; j < samples.length; j += 7) {
      let x = samples[j] * out.x + samples[j + 1] * out.y + samples[j + 2] * out.z, far = samples[j + 4];
      x <= NONE * far || near.push(Math.min(far, x * ACROSS), samples[j + 3], samples[j + 5], smooth(NONE, FULL, x / far), samples[j + 6]);
    }
    bars.length = 0;
    for (let l of k2.swing.outside ?? []) {
      let e = this.ends.get(l);
      for (let j = 0; j < BARS; j++) {
        let t = j / (BARS - 1);
        to.set(e[0] + (e[3] - e[0]) * t, e[1] + (e[4] - e[1]) * t, e[2] + (e[5] - e[2]) * t).sub(from);
        let y = to.dot(up), far = to.addScaledVector(up, -y).length(), share = smooth(NONE, FULL, to.dot(out) / Math.max(1e-6, far));
        share > 0 && bars.push(far, y, l.r + (k2.swing.spare ?? 0), share);
      }
    }
  }
  /** How far bone `i` has to turn outward from where it swings, `here`, to clear the balls. Moves `root` on to the end of the bone. */
  lay(k2, i, dt) {
    let last = i === k2.at.length - 1, long = k2.length[i] * (last ? HEM : 1), gap = (k2.swing.clear ?? 0) * (i === 0 ? GATHER : 1), flat = here.dot(out), drop2 = -here.dot(up), free = Math.atan2(flat, drop2), need = i === 0 ? 0 : k2.lift[i - 1] * KEEP;
    for (let b of k2.beside)
      need = Math.max(need, b[i] * SHARE);
    for (let j = 0; j < near.length; j += 5) {
      let x = near[j] - root.x, y = root.y - near[j + 1], r = near[j + 2] + gap, far = Math.hypot(x, y);
      if (far >= long + r)
        continue;
      let along3 = Math.sqrt(Math.max(0, far * far - r * r)), side2 = along3 <= long ? Math.asin(Math.min(1, r / Math.max(1e-6, far))) : Math.acos(Math.min(1, (far * far + long * long - r * r) / (2 * far * long))), turn2 = Math.atan2(x, y) + side2;
      near[j + 4] === 1 && (turn2 = Math.min(turn2, k2.made[i])), need = Math.max(need, (turn2 - free) * near[j + 3] * smooth(0, 0.35 * long, along3) * Math.min(1, (long + r - far) / r));
    }
    need = Math.max(0, Math.min(HIGHEST3 - free, need));
    for (let b of k2.under)
      need = Math.max(need, i < b.length ? b[i] : b[b.length - 1] * FALL3);
    k2.lift[i] = need + Math.max(0, k2.lift[i] - need) * Math.exp(-SINK * dt);
    let less = 0;
    for (let j = 0; j < bars.length; j += 4) {
      let x = bars[j] - root.x, y = root.y - bars[j + 1], r = bars[j + 2], far = Math.hypot(x, y);
      if (far >= long + r || far <= r)
        continue;
      let along3 = Math.sqrt(far * far - r * r), side2 = along3 <= long ? Math.asin(r / far) : Math.acos(Math.min(1, (far * far + long * long - r * r) / (2 * far * long)));
      less = Math.max(less, (free + k2.lift[i] - Math.atan2(x, y) + side2) * bars[j + 3] * smooth(0, 0.35 * long, along3) * Math.min(1, (long + r - far) / r));
    }
    k2.lift[i] -= less;
    let turn = free + k2.lift[i], reach = Math.hypot(flat, drop2) * k2.length[i];
    return root.x += Math.sin(turn) * reach, root.y -= Math.cos(turn) * reach, k2.lift[i];
  }
};

// ao.ts
import * as T3 from "three";

// ao-bang.ts
var AO = {
  goc: { vai: 2 },
  bach: { vai: 0, main: "#e9edf2", mid: "#dfe7ee", hem: "#a9c6d8", lining: "#c4dae6", trim: "#d9b36a", inner: "#fbf8f2", innerLow: "#ded8ce", belt: "#5a86a8", sash: "#d9b36a", boot: "#8fa6b8", sole: "#e6ddd0", thread: ["#d9b36a", "#9fb4c4"], tassel: "#7fb4d6" },
  tim: { vai: 2, main: "#4a3d6e", mid: "#54478a", hem: "#8468c0", lining: "#a58fd8", trim: "#e6d6a0", inner: "#ece6f4", innerLow: "#cdc2de", belt: "#2c2444", sash: "#c9a24e", boot: "#2e2646", sole: "#cfc3b2", thread: ["#ecd9a0", "#8d7ab8"], tassel: "#d8b45a" },
  xanh: { vai: 1, main: "#3f7f8f", mid: "#4b93a0", hem: "#8fd0c8", lining: "#bfe8de", trim: "#f2ead2", inner: "#f6f3e8", innerLow: "#d6d4c4", belt: "#1f4a5a", sash: "#e08a5a", boot: "#28505e", sole: "#d8ccb8", thread: ["#f6efd8", "#79b8b8"], tassel: "#f0a070" },
  // Tặng khi lên cảnh giới lớn. phu: món gắn thêm ở phu-kien.js, van: hoa văn thêu ở draw.js, sang: bộ càng quý càng rực, từ 0 (không sáng) tới 4, sangMau: màu ngoài và màu lõi của ánh sáng
  "ao-ngoc": { sang: 1, sangMau: ["#7dffd0", "#e0fff2"], vai: 1, phu: "ngoc", van: "la", main: "#dff0e6", mid: "#bfe3d0", hem: "#4fae8a", lining: "#8fd6b8", trim: "#f4fbf2", inner: "#ffffff", innerLow: "#d6e8dc", belt: "#2a7a60", sash: "#58c49c", boot: "#2f7a62", sole: "#dfe8dc", thread: ["#ffffff", "#6fc4a2"], tassel: "#58c49c", gem: "#6fe6b8", gemE: "#0a6a48" },
  "ao-dan": { sang: 2, sangMau: ["#ffb63a", "#fff0b0"], vai: 1, phu: "dan", van: "lua", main: "#1c2748", mid: "#26355f", hem: "#e0982c", lining: "#d8862a", trim: "#ffdf90", inner: "#fff0d8", innerLow: "#e8c89a", belt: "#121a34", sash: "#f0b03c", boot: "#161f3c", sole: "#e0c08a", thread: ["#ffe49a", "#c07a28"], tassel: "#ffc24a", gem: "#ffb02e", gemE: "#a85a00", metal: "#f0c868", metalE: "#8a5a14" },
  "ao-nguyet": { sang: 3, sangMau: ["#a98cff", "#e8f0ff"], vai: 1, phu: "nguyet", van: "may", main: "#5d45a8", mid: "#7a5cc8", hem: "#c0a4f4", lining: "#d8c6ff", trim: "#eef0ff", inner: "#f8f4ff", innerLow: "#d2c4ec", belt: "#34246e", sash: "#a98cf0", boot: "#3a2a78", sole: "#d6cbe8", thread: ["#f4f0ff", "#a48ae0"], tassel: "#cdb8ff", gem: "#d2bcff", gemE: "#5a34c0", metal: "#e4e6f6", metalE: "#7474a8" },
  "ao-duong": { sang: 4, sangMau: ["#ffc64a", "#fffbe0"], vai: 1, phu: "duong", van: "sao", main: "#fbf7ec", mid: "#f6ead0", hem: "#e8b948", lining: "#f0cc70", trim: "#ffd668", inner: "#ffffff", innerLow: "#ecdfc0", belt: "#c08a24", sash: "#f2c24c", boot: "#d8a83c", sole: "#fff4d8", thread: ["#e8b03a", "#c8923a"], tassel: "#ffcf5a", gem: "#ff8a4a", gemE: "#b83a08", metal: "#f4cc66", metalE: "#8f5f12" },
  // Từ bảng quay trang phục
  "ao-truc": { vai: 0, phu: "la", van: "la", main: "#3d7a48", mid: "#4f9455", hem: "#a8d070", lining: "#8fbf5e", trim: "#f0f2cf", inner: "#f7f6e4", innerLow: "#d6d8b4", belt: "#254a30", sash: "#c9a04c", boot: "#2c5236", sole: "#d8cfae", thread: ["#e6f2b4", "#7fb85c"], tassel: "#d8b45a", gem: "#a8e86a", gemE: "#3a7a1a" },
  "ao-da": { vai: 0, phu: "khan", van: "may", main: "#2b2d38", mid: "#343846", hem: "#4d5468", lining: "#7a2230", trim: "#a8b0c4", inner: "#d6d9e2", innerLow: "#a4aabc", belt: "#17181f", sash: "#d23a48", boot: "#1c1d25", sole: "#8c8f9c", thread: ["#aeb6cc", "#5a6176"], tassel: "#d23a48", gem: "#ff6a72", gemE: "#8a0a18", metal: "#b8bfce", metalE: "#565d70" },
  "ao-sen": { sang: 1, sangMau: ["#ff8fc0", "#ffe6f2"], vai: 0, phu: "sen", van: "sen", main: "#fff0f3", mid: "#ffd6e2", hem: "#f27ba4", lining: "#ffadc8", trim: "#ffe7b0", inner: "#ffffff", innerLow: "#f6dde4", belt: "#c84a7a", sash: "#ff94b8", boot: "#e87aa2", sole: "#fff0e6", thread: ["#ff8fb4", "#f2b8cc"], tassel: "#ff9cc0", gem: "#ff7aa8", gemE: "#b0184e", metal: "#f2d08a", metalE: "#8a6420" },
  "ao-tuyet": { sang: 1, sangMau: ["#7fd4ff", "#f0fbff"], vai: 0, phu: "tuyet", van: "bang", main: "#eaf3fb", mid: "#c8e0f4", hem: "#5fa8e0", lining: "#a8d4f4", trim: "#ffffff", inner: "#ffffff", innerLow: "#d4e4f2", belt: "#3a72a8", sash: "#8cc8f2", boot: "#6fa8d4", sole: "#f2f8fc", thread: ["#6fb4e8", "#b4d6f0"], tassel: "#a8dcff", gem: "#8fdcff", gemE: "#1a6fae", metal: "#dbe6f0", metalE: "#6a8099" },
  "ao-vu": { sang: 2, sangMau: ["#ff6a1e", "#ffe07a"], vai: 0, phu: "vu", van: "lua", main: "#c8301e", mid: "#e04a20", hem: "#ffb02e", lining: "#ff8a2a", trim: "#ffe08a", inner: "#fff0d6", innerLow: "#f2c890", belt: "#6a1410", sash: "#ffbe3a", boot: "#7a1a12", sole: "#f0c070", thread: ["#ffe28a", "#f0902a"], tassel: "#ffb02e", gem: "#ffd24a", gemE: "#c05a00", metal: "#f4c65a", metalE: "#8a5410" },
  "ao-sao": { sang: 4, sangMau: ["#6a7cff", "#8ff0ff"], vai: 0, phu: "sao", van: "sao", main: "#141a4a", mid: "#2a2f7e", hem: "#7a5ae0", lining: "#5a7af0", trim: "#ffe39a", inner: "#e8ecff", innerLow: "#b4bcf0", belt: "#0c1030", sash: "#6a86ff", boot: "#141840", sole: "#c0b8f0", thread: ["#ffeeb0", "#8a9aff"], tassel: "#9fb4ff", gem: "#9fd0ff", gemE: "#2a50d8", metal: "#f2d27a", metalE: "#8a6414" }
};

// ao-nen.ts
var NEN = { RED: "#c9bbe8", DEEP: "#6a5ba6", IVORY: "#f6f1ee", GOLD: "#e6c88c", SILK: "#a9b9f0", JADE: "#6fd3ae", GEM: "#8f62dc", BOOT: "#6a5ba6" };

// ao.ts
var MAU_NAM = {
  tim: { main: "#2d2748", mid: "#352e58", hem: "#5a4a90", lining: "#6c5aa0", inner: "#dcd8e8" },
  "ao-nguyet": { main: "#262650", mid: "#30306a", hem: "#5f62b0", lining: "#7f86cc", trim: "#dfe4f6", belt: "#17173a", sash: "#6f78c8", boot: "#1c1c42", inner: "#eceefa", innerLow: "#9aa0cc" },
  "ao-sen": { main: "#6e1a34", mid: "#7e2240", hem: "#c04468", lining: "#a83a5c", trim: "#f0cf8e", inner: "#fbeee8", innerLow: "#d8a8b0", belt: "#380e1e", sash: "#d0607e", boot: "#3a1220", sole: "#e8d2c0", tassel: "#e88aa4", metal: "#e8c47c" }
}, AO2 = AO, KIEU = {
  goc: { vai: 2 },
  bach: { vai: 0, lua: !1 },
  tim: { vai: 2, xoe: 1.05 },
  xanh: { vai: 1, ngoai: 0.9 },
  "ao-ngoc": { ngoai: 0.94, rang: [4, 0.1] },
  "ao-dan": { rang: [6, 0.14], xoe: 1.05 },
  "ao-nguyet": { xoe: 1.12, tay: 1.12 },
  "ao-duong": { xoe: 1.16, tay: 1.18, rang: [6, 0.1] },
  "ao-truc": { ngoai: 0.8, rang: [5, 0.22], tay: 0.8 },
  "ao-da": { ngoai: 0.66, rang: [3, 0.3], tay: 0.45, xoe: 0.94 },
  "ao-sen": { ngoai: 0.86, rang: [5, 0.26], xoe: 1.12 },
  "ao-tuyet": { ngoai: 0.95, rang: [10, 0.13], xoe: 1.06 },
  "ao-vu": { ngoai: 0.9, rang: [8, 0.32], xoe: 1.12, tay: 1.08 },
  "ao-sao": { rang: [7, 0.16], xoe: 1.14, tay: 1.15 }
}, KIEU_NAM = {
  goc: { vai: 2 },
  bach: { vai: 0, ngoai: 0.96 },
  tim: { vai: 2 },
  xanh: { vai: 1, ngoai: 0.88 },
  "ao-ngoc": { ngoai: 0.92 },
  "ao-dan": { rang: [2, 0.12] },
  "ao-nguyet": { xoe: 1.06, tay: 1.25 },
  "ao-duong": { xoe: 1.09, tay: 1.22 },
  "ao-truc": { ngoai: 0.74, tay: 0.8 },
  "ao-da": { ngoai: 0.6, rang: [3, 0.26], tay: 0.5 },
  "ao-sen": { ngoai: 0.88 },
  "ao-tuyet": { ngoai: 0.98, xoe: 1.05 },
  "ao-vu": { ngoai: 0.92, rang: [4, 0.24], xoe: 1.05 },
  "ao-sao": { xoe: 1.09, tay: 1.22, rang: [3, 0.1] }
}, VAN = { la: 1, lua: 2, may: 3, sao: 4, sen: 5, bang: 6 }, V3 = T3.Vector3, mix3 = T3.MathUtils.lerp, C = (h) => new T3.Color(h), VAI = ["GOLD", "JADE", "GEM", "SILK", "BOOT", "IVORY", "RED", "DEEP"];
function ghiVai(g) {
  let p = g.getAttribute("position"), n = g.getAttribute("normal"), uv = g.getAttribute("uv"), c = g.getAttribute("color"), goc = VAI.map((n2) => C(NEN[n2]));
  for (let i = 0; i < uv.count; i++) {
    if (uv.getX(i) >= 0 || c.getW(i) < 0.25)
      continue;
    let k2 = 0, near2 = 12e-4;
    if (goc.forEach((q2, j) => {
      let d = (q2.r - c.getX(i)) ** 2 + (q2.g - c.getY(i)) ** 2 + (q2.b - c.getZ(i)) ** 2;
      d < near2 && (near2 = d, k2 = j + 1);
    }), uv.setX(i, -(10 * k2 + 5)), (k2 === 6 || k2 === 7) && p.getY(i) > 0.75) {
      let q2 = k2 === 6 ? -45e-4 : 12e-4;
      p.setXYZ(i, p.getX(i) + n.getX(i) * q2, p.getY(i) + n.getY(i) * q2, p.getZ(i) + n.getZ(i) * q2);
    }
  }
}
function mayAo(goc, ma, x) {
  let k2 = KIEU[ma] ?? {}, g = goc.clone(), p = g.getAttribute("position"), uv = g.getAttribute("uv"), col = g.getAttribute("color"), j = g.getAttribute("skinIndex"), w = g.getAttribute("skinWeight"), W = 1.02 - x.ha, SAN = 0.045, lua = x.ten.map((n) => /^silk/.test(n)), bo = new Uint8Array(p.count), a = new V3(), b = new V3(), q2 = new V3(), d = new V3(), Z2 = 0.022, canh2 = [1, -1].map((s) => {
    let t = s > 0 ? "_l" : "_r", o = x.cho("upperarm" + t), e = x.cho("lowerarm" + t), h = x.cho("hand" + t);
    return { o, e, h };
  });
  for (let i = 0; i < p.count; i++) {
    let u = uv.getX(i), part2 = Math.floor(u / 10);
    if (q2.fromBufferAttribute(p, i), part2 === 8 && ((k2.vai ?? 0) === 0 || k2.vai === 1 && col.getY(i) > 0.15) && (bo[i] = 1), part2 === 6 && k2.lua === !1) {
      let s = 0;
      for (let m2 = 0; m2 < 4; m2++)
        lua[j.getComponent(i, m2)] && (s += w.getComponent(i, m2));
      (s > 0.02 || q2.z < -0.06) && (bo[i] = 1);
    }
    if ((part2 === 1 || part2 === 2) && q2.y < W) {
      let h = W - q2.y, sau = Math.min(1, h / (W - 0.1)), ang = Math.atan2(q2.x, q2.z - Z2);
      if (part2 === 1) {
        let [n, r] = k2.rang ?? [1, 0], mui = n > 1 ? Math.pow(Math.abs(Math.sin(ang * n / 2)), 0.75) : 0;
        q2.y = Math.max(SAN, W - h * mix3(1, (k2.ngoai ?? 1) * (1 - r * mui), Math.min(1, h / 0.1)));
      }
      let f = 1 + ((k2.xoe ?? 1) - 1) * sau * sau * 1.3;
      q2.x *= f, q2.z = Z2 + (q2.z - Z2) * f;
    }
    if (part2 === 3 && k2.tay !== void 0) {
      let c = canh2[q2.x > 0 ? 0 : 1], up2 = c.o.distanceTo(c.e);
      d.copy(c.e).sub(c.o).normalize();
      let t = a.copy(q2).sub(c.o).dot(d);
      t < up2 ? b.copy(c.o).addScaledVector(d, t) : (d.copy(c.h).sub(c.e).normalize(), t = a.copy(q2).sub(c.e).dot(d), b.copy(c.e).addScaledVector(d, t), t += up2);
      let r = q2.distanceTo(b), giu2 = 0.062, want = r > giu2 ? giu2 + (r - giu2) * k2.tay : r;
      if (q2.sub(b).multiplyScalar(want / Math.max(r, 1e-5)).add(b), k2.tay < 0.7) {
        let dai = x.cho(q2.x > 0 ? "hand_l" : "hand_r");
        d.copy(dai).sub(c.e).normalize();
        let thua = a.copy(q2).sub(dai).dot(d) - 0;
        thua > 0 && q2.addScaledVector(d, -thua * 0.92);
      }
    }
    p.setXYZ(i, q2.x, q2.y, q2.z);
  }
  (k2.rang !== void 0 || k2.xoe !== void 0 || k2.tay !== void 0) && phapTuyen(g, (i) => {
    let s = Math.floor(uv.getX(i) / 10);
    return s >= 1 && s <= 3;
  });
  let idx = g.index, giu = [];
  for (let i = 0; i < idx.count; i += 3) {
    let t = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)];
    !bo[t[0]] && !bo[t[1]] && !bo[t[2]] && giu.push(...t);
  }
  return g.setIndex(giu), g;
}
function phapTuyen(g, chon) {
  let p = g.getAttribute("position"), n = g.getAttribute("normal"), idx = g.index, sum = /* @__PURE__ */ new Map(), A = new V3(), B = new V3(), D = new V3(), khoa = (i) => `${Math.round(p.getX(i) * 5e3)},${Math.round(p.getY(i) * 5e3)},${Math.round(p.getZ(i) * 5e3)},${n.getX(i) * p.getX(i) + n.getZ(i) * (p.getZ(i) - 0.022) > 0 ? 1 : 0}`, ten = [...Array(p.count).keys()].map(khoa);
  for (let t = 0; t < idx.count; t += 3) {
    let q2 = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)];
    if (chon(q2[0])) {
      A.fromBufferAttribute(p, q2[0]), B.fromBufferAttribute(p, q2[1]).sub(A), D.fromBufferAttribute(p, q2[2]).sub(A), B.cross(D);
      for (let v of q2) {
        let s = sum.get(ten[v]);
        s ? s.add(B) : sum.set(ten[v], B.clone());
      }
    }
  }
  for (let i = 0; i < p.count; i++) {
    if (!chon(i))
      continue;
    let s = sum.get(ten[i]);
    s && s.lengthSq() > 0 && (A.copy(s).normalize(), B.fromBufferAttribute(n, i), A.dot(B) > 0.2 && n.setXYZ(i, A.x, A.y, A.z));
  }
}
function mauAo(ma) {
  let o = AO2[ma];
  if (AO_U.uAo.value = ma === "goc" || !o ? 0 : 1, !AO_U.uAo.value) {
    AO_U.uSang.value = 0, AO_U.uVan.value = 0;
    return;
  }
  let kim = o.metal ?? o.trim;
  [o.main, o.trim, o.belt, o.hem, o.innerLow, o.inner, o.sash, o.lining, kim, o.tassel, o.gem ?? o.sash, o.sash, o.boot, o.sole, o.main, o.belt].forEach((h, i) => {
    uAoMau.value[i].copy(C(h));
  }), AO_U.uVan.value = VAN[o.van] ?? 0, AO_U.uSang.value = o.sang ?? 0, AO_U.uSangA.value.copy(C(o.sangMau?.[0] ?? "#000")), AO_U.uSangB.value.copy(C(o.sangMau?.[1] ?? "#000"));
}
var Khuon2 = class {
  constructor(ten) {
    this.ten = ten;
  }
  ten;
  p = [];
  n = [];
  uv = [];
  c = [];
  ji = [];
  jw = [];
  idx = [];
  /** Thêm một hình. mau: màu gốc và màu ngọn theo uv.y; sang: chỗ này tự sáng. */
  them(g, m2, a, b, nap, sang = !1, kind = CLOTH) {
    let from2 = this.p.length / 3, P = g.getAttribute("position"), N = g.getAttribute("normal"), U = g.getAttribute("uv"), q2 = new V3(), nm = new T3.Matrix3().getNormalMatrix(m2), A = C(a), B = C(b), M = new T3.Color(), lat = m2.determinant() < 0;
    for (let i = 0; i < P.count; i++) {
      q2.fromBufferAttribute(P, i).applyMatrix4(m2), this.p.push(q2.x, q2.y, q2.z);
      let w = nap(q2.x, q2.y, q2.z).slice(0, 4), id = w.map(([t2]) => Math.max(0, this.ten.indexOf(t2))), s = w.map(([, v]) => v);
      for (; id.length < 4; )
        id.push(0), s.push(0);
      this.ji.push(...id), this.jw.push(...s), q2.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(), this.n.push(q2.x, q2.y, q2.z);
      let t = U.getY(i);
      M.copy(A).lerp(B, T3.MathUtils.smoothstep(t, 0.15, 1)), this.c.push(M.r, M.g, M.b, tone(kind, 0.56)), this.uv.push(sang ? -95 : -5, t);
    }
    let I = g.index;
    for (let i = 0; i < I.count; i += 3) {
      let [x, y, z] = [I.getX(i), I.getX(i + 1), I.getX(i + 2)];
      lat ? this.idx.push(from2 + x, from2 + z, from2 + y) : this.idx.push(from2 + x, from2 + y, from2 + z);
    }
  }
  xong() {
    let g = new T3.BufferGeometry();
    return g.setIndex(this.idx), g.setAttribute("position", new T3.Float32BufferAttribute(this.p, 3)), g.setAttribute("normal", new T3.Float32BufferAttribute(this.n, 3)), g.setAttribute("uv", new T3.Float32BufferAttribute(this.uv, 2)), g.setAttribute("color", new T3.Float32BufferAttribute(this.c, 4)), g.setAttribute("skinIndex", new T3.Uint16BufferAttribute(this.ji, 4)), g.setAttribute("skinWeight", new T3.Float32BufferAttribute(this.jw, 4)), g;
  }
};
function canh(dai, rong, day, cong, dang = 0) {
  let p = [], uv = [], idx = [];
  for (let mat of [1, -1]) {
    for (let v = 0; v <= 10; v++)
      for (let u = 0; u <= 6; u++) {
        let t = v / 10, s = u / 6 * 2 - 1, w = rong * (dang === 1 ? Math.pow(Math.sin(Math.PI * Math.pow(mix3(0.1, 1, t), 0.62)), 0.9) : Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(mix3(0.1, 1, t), 1.25))), 0.72)) + 1e-4, xx = s * w + (dang === 2 ? rong * 0.9 * Math.sin(t * 3.4) * t : 0);
        p.push(xx, t * dai, -cong * dai * t * t + 0.35 * w * s * s + mat * day * (1 - s * s) * Math.sqrt(w / rong)), uv.push(u / 6, t);
      }
    let o = mat > 0 ? 0 : 77;
    for (let v = 0; v < 10; v++)
      for (let u = 0; u < 6; u++) {
        let a = o + v * 7 + u, b = a + 1, c = a + 6 + 1, d = c + 1;
        mat > 0 ? idx.push(a, b, d, a, d, c) : idx.push(a, d, b, a, c, d);
      }
  }
  let g = new T3.BufferGeometry();
  return g.setAttribute("position", new T3.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T3.Float32BufferAttribute(uv, 2)), g.setIndex(idx), g.computeVertexNormals(), g;
}
var coIdx = (g) => (g.index || g.setIndex([...Array(g.getAttribute("position").count).keys()]), g), tinhThe = (r, h) => {
  let g = coIdx(new T3.OctahedronGeometry(1));
  return g.scale(r, h, r * 0.8), g.computeVertexNormals(), g;
};
function khuyet(R, day, tu, den, beo) {
  let p = [], uv = [], idx = [];
  for (let v = 0; v <= 48; v++) {
    let t = v / 48, a = mix3(tu, den, t), w = beo * Math.pow(Math.sin(Math.PI * mix3(0.02, 0.98, t)), 0.8);
    for (let u = 0; u <= 8; u++) {
      let q2 = u / 8 * Math.PI * 2, r = R - w * 0.5 + Math.cos(q2) * w * 0.5;
      p.push(Math.cos(a) * r, Math.sin(a) * r, Math.sin(q2) * day * (0.35 + 0.65 * w / beo)), uv.push(u / 8, Math.abs(t * 2 - 1));
    }
  }
  for (let v = 0; v < 48; v++)
    for (let u = 0; u < 8; u++) {
      let a = v * 9 + u, b = a + 1, c = a + 8 + 1, d = c + 1;
      idx.push(a, d, b, a, c, d);
    }
  let g = new T3.BufferGeometry();
  return g.setAttribute("position", new T3.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T3.Float32BufferAttribute(uv, 2)), g.setIndex(idx), g.computeVertexNormals(), g;
}
var saoNam = (R, r, n = 4) => {
  let q2 = [];
  for (let i = 0; i < n * 2; i++) {
    let a = i / n * Math.PI, l = i % 2 ? r : R;
    q2.push(new T3.Vector2(Math.sin(a) * l, Math.cos(a) * l));
  }
  let g = coIdx(new T3.ExtrudeGeometry(new T3.Shape(q2), { depth: R * 0.1, bevelEnabled: !0, bevelSize: R * 0.06, bevelThickness: R * 0.1, bevelSegments: 1 }));
  return g.translate(0, 0, -R * 0.05), g;
}, dat = (at2, dir2, out2, s = 1) => {
  let y = dir2.clone().normalize(), x = y.clone().cross(out2).normalize(), z = x.clone().cross(y);
  return new T3.Matrix4().makeBasis(x, y, z).scale(new V3(s, s, s)).setPosition(at2);
};
function dungPhu(ma, x, root2, khung, xuong, son) {
  let o = AO2[ma] ?? {}, K2 = new Khuon2(x.ten), H = x.ha, nhom = [], quay = [], sang = o.sang ?? 0, kim = o.metal ?? o.trim, vai = (px, _y, _z) => {
    let t = px > 0 ? "_l" : "_r", k2 = T3.MathUtils.smoothstep(Math.abs(px), 0.05, 0.17);
    return [["spine_03", 1 - k2], ["clavicle" + t, k2 * 0.62], ["upperarm" + t, k2 * 0.38]];
  }, lung = () => [["spine_03", 1]], hong = () => [["pelvis", 1]], vong = (n, tu, den, hinh, a, b, { r = [0.15, 0.082], y = 1.372, len = -0.55, sangTip = !1, kind = CLOTH } = {}) => {
    for (let s of [1, -1])
      for (let i = 0; i < n; i++) {
        let k2 = n > 1 ? i / (n - 1) : 0.5, g = mix3(tu, den, k2), S = Math.sin(g) * s, c = Math.cos(g), at2 = new V3(S * r[0], y - H - 0.014 * Math.abs(c) + 6e-3, c * (c < 0 ? r[1] * 1.28 + 0.01 : r[1]) - 0.012), dir2 = new V3(S, len, c * 0.85), out2 = new V3(S * 0.75, 1.1, c * 0.75);
        K2.them(hinh(i, k2), dat(at2, dir2, out2, len < 0 ? 1.28 : 1.05), a, b, vai, sangTip, kind);
      }
  }, rieng = (dung, cha, chay) => {
    let q2 = new Khuon2(x.ten);
    dung(q2);
    let g = q2.xong();
    g.deleteAttribute("skinIndex"), g.deleteAttribute("skinWeight");
    let m2 = new T3.Mesh(g), v = new T3.Group();
    m2.name = "Phu", v.add(m2), cha.add(v), son(m2), nhom.push(v), quay.push((dt, t) => {
      chay(v, dt, t);
    });
  }, I = new T3.Matrix4(), khong = () => [["pelvis", 1]], bay = (n, R, y, hinh, a, b, s = !0) => {
    for (let i = 0; i < n; i++)
      rieng((k2) => k2.them(hinh(), I, a, b, khong, s, GEAR), root2, (m2, _dt, t) => {
        let g = t * 0.55 + i / n * Math.PI * 2;
        m2.position.set(Math.sin(g) * R, y - H + 0.1 * Math.sin(t * 0.9 + i * 2.1), Math.cos(g) * R), m2.rotation.set(0.3 * Math.sin(t + i), t * 0.9 + i, 0.2);
      });
  }, sau = (g, y, z, a, b, xoay = 0, s = !0) => {
    K2.them(g, new T3.Matrix4().makeRotationZ(xoay).setPosition(0, y - H, z), a, b, lung, s, GEAR);
  }, JO = [1.02, 0.8, 0.56, 0.31, 0.05], duoi = (_x, y) => {
    let Y3 = tren(y), out2 = [], left2 = 1;
    for (let q2 = 3; q2 >= 0; q2--) {
      let w = left2 * T3.MathUtils.smoothstep(JO[q2] + 0.055 - Y3, 0, 0.11);
      w > 0.01 && out2.push(["skirt6_" + q2, w]), left2 -= w;
    }
    return out2.push(["pelvis", left2]), out2.sort((m2, n) => n[1] - m2[1]).slice(0, 4);
  }, tren = (y) => {
    let a = 0, b = 1.4;
    for (let i = 0; i < 24; i++) {
      let m2 = (a + b) / 2;
      x.lui(m2) < y ? a = m2 : b = m2;
    }
    return a;
  }, lungXuong = new T3.Group();
  lungXuong.matrixAutoUpdate = !1, lungXuong.matrix.copy(khung.boneInverses[x.ten.indexOf("spine_03")]), xuong("spine_03").add(lungXuong), nhom.push(lungXuong);
  let phu = o.phu, giap = (n, a, b, { nhon = 0, vut = 0, rong = 1, kind = CLOTH, vien = kim, sangVien = !1 } = {}) => {
    for (let s of [1, -1]) {
      let t = s > 0 ? "_l" : "_r", O = x.cho("upperarm" + t), E2 = x.cho("lowerarm" + t), doc = E2.clone().sub(O).normalize(), ngang = new V3(0, 0, 1), len = new V3().crossVectors(ngang, doc).multiplyScalar(s).normalize();
      len.y < 0 && len.negate();
      for (let i = n - 1; i >= 0; i--) {
        let tu = -0.052 + i * 0.03, dai = 0.066 * rong + (i === n - 1 ? 0.01 : 0), R = (0.064 + 3e-3 * (n - 1 - i)) * Math.sqrt(rong), p = [], uv = [], idx = [], mep = [], cho = (u, v, out2) => {
          let q2 = (u * 2 - 1) * 1.45, mui = Math.pow(1 - Math.abs(u * 2 - 1), 1.3) * nhon * v, d = tu + dai * v + mui - 0.022 * Math.pow(Math.abs(u * 2 - 1), 2) * v, no = R + out2 - (i === 0 ? 0.03 : 0.012) * Math.pow(1 - v, 2) + 0.012 * v * v + vut * v * v * Math.cos(q2);
          return O.clone().addScaledVector(doc, d).addScaledVector(len, Math.cos(q2) * no).addScaledVector(ngang, Math.sin(q2) * no * 1.04 - 4e-3);
        };
        for (let m2 of [1, 0])
          for (let v = 0; v <= 7; v++)
            for (let u = 0; u <= 20; u++) {
              let c2 = cho(u / 20, v / 7, m2 ? 4e-3 : 0);
              p.push(c2.x, c2.y, c2.z), uv.push(u / 20, v / 7);
            }
        for (let m2 of [1, 0]) {
          let o_ = m2 ? 0 : 168;
          for (let v = 0; v < 7; v++)
            for (let u = 0; u < 20; u++) {
              let A = o_ + v * 21 + u, B = A + 1, D = A + 20 + 1, F = D + 1;
              m2 === 1 == s > 0 ? idx.push(A, B, F, A, F, D) : idx.push(A, F, B, A, D, F);
            }
        }
        let g = new T3.BufferGeometry();
        g.setAttribute("position", new T3.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T3.Float32BufferAttribute(uv, 2)), g.setIndex(idx), g.computeVertexNormals();
        let nap = () => [["clavicle" + t, 0.42 - 0.1 * i], ["upperarm" + t, 0.58 + 0.1 * i]];
        K2.them(g, I, a, b, nap, !1, kind);
        for (let v = 0; v <= 6; v++)
          mep.push(cho(0, v / 6, 3e-3));
        for (let u = 1; u <= 24; u++)
          mep.push(cho(u / 24, 1, 3e-3));
        for (let v = 5; v >= 0; v--)
          mep.push(cho(1, v / 6, 3e-3));
        K2.them(new T3.TubeGeometry(new T3.CatmullRomCurve3(mep), 54, 36e-4, 6), I, vien, vien, nap, sangVien, GEAR);
      }
      let c = O.clone().addScaledVector(doc, -0.03).addScaledVector(len, 0.068 * Math.sqrt(rong) + 8e-3);
      K2.them(tinhThe(0.011, 0.017), dat(c, doc, len), o.gem ?? o.sash, "#ffffff", () => [["clavicle" + t, 0.42], ["upperarm" + t, 0.58]], !1, GEAR);
    }
  };
  if (!1, phu === "ngoc")
    !1, vong(4, 0.55, 2.7, (_i, k2) => canh(0.115 + 0.02 * Math.sin(k2 * 3.1), 0.044, 0.01, 0.1), o.hem, "#c9f5e2", { len: -0.75 }), vong(3, 0.85, 2.4, () => canh(0.078, 0.034, 0.01, 0.05), "#f6fffa", "#8fe0c0", { y: 1.392, r: [0.125, 0.066], len: -0.55 }), bay(3, 0.42, 1.2, () => new T3.TorusGeometry(0.024, 9e-3, 8, 20), "#6fe6b8", "#d8fff0");
  else if (phu === "dan")
    !1, vong(4, 0.65, 2.6, (_i, k2) => canh(0.165 - 0.03 * Math.abs(k2 * 2 - 1), 0.046, 0.01, -0.35, 2), "#c8781a", "#ffe49a", { len: 0.1, sangTip: !0, kind: GEAR }), vong(3, 0.9, 2.3, () => canh(0.115, 0.044, 0.01, 0.12), "#8f4d10", kim, { len: -0.62, kind: GEAR }), bay(3, 0.44, 1.18, () => new T3.SphereGeometry(0.03, 16, 12), "#ff9a1e", "#ffe9a0");
  else if (phu === "nguyet")
    !1, sau(khuyet(0.36, 0.014, -Math.PI * 0.5 - 2.25, -Math.PI * 0.5 + 2.25, 0.085), 1.46, -0.255, "#ffffff", "#b79cff", 0.42), vong(4, 0.6, 2.6, () => canh(0.12, 0.034, 0.01, 0.05, 1), "#8a6ae0", "#eef0ff", { len: -0.35, kind: GEAR }), bay(4, 0.46, 1.25, () => tinhThe(0.016, 0.036), "#cdb8ff", "#ffffff");
  else if (phu === "duong") {
    !1;
    let V = new T3.TorusGeometry(0.335, 0.011, 8, 72);
    rieng((k2) => {
      k2.them(V, I, "#ffd668", "#fff4c8", khong, !0, GEAR), k2.them(new T3.TorusGeometry(0.285, 5e-3, 6, 64), I, "#ffe9a8", "#ffffff", khong, !0, GEAR);
      for (let i = 0; i < 16; i++) {
        let g = canh(i % 2 ? 0.075 : 0.14, i % 2 ? 0.014 : 0.02, 7e-3, 0, 1);
        k2.them(g, new T3.Matrix4().makeRotationZ(i / 16 * Math.PI * 2).multiply(new T3.Matrix4().makeTranslation(0, 0.345, 0)), "#f0a83a", "#fff6cc", khong, !0, GEAR);
      }
      for (let i = 0; i < 8; i++) {
        let a = i / 8 * Math.PI * 2;
        k2.them(new T3.SphereGeometry(0.013, 10, 8), new T3.Matrix4().makeTranslation(Math.sin(a) * 0.31, Math.cos(a) * 0.31, 4e-3), "#ff8a4a", "#ffc08a", khong, !0, GEAR);
      }
    }, lungXuong, (m2, _dt, t) => {
      m2.position.set(0, 1.5 - H, -0.27), m2.rotation.z = t * 0.14;
    }), vong(5, 0.55, 2.7, (_i, k2) => canh(0.185 - 0.03 * Math.abs(k2 * 2 - 1), 0.036, 9e-3, -0.3, 1), "#ffffff", "#ffcf5a", { len: 0.18 }), vong(4, 0.7, 2.5, () => canh(0.125, 0.036, 9e-3, 0.05), "#fff8e4", "#f0b23a", { len: -0.45, r: [0.14, 0.076] }), bay(4, 0.48, 1.2, () => tinhThe(0.015, 0.034), "#ffd25a", "#ffffff");
  } else if (phu === "la")
    !1, vong(5, 0.55, 2.7, (i) => canh(0.15 + 0.022 * (i % 2), 0.024, 6e-3, 0.16, 1), "#3f8f45", "#d8f0a0", { len: -0.3 }), vong(4, 0.75, 2.5, () => canh(0.115, 0.02, 6e-3, -0.1, 1), "#5aa84c", "#e6f7b4", { len: 0.12, y: 1.385, r: [0.13, 0.07] }), bay(4, 0.44, 1.1, () => canh(0.07, 0.013, 4e-3, 0.25, 1), "#6fbf52", "#d8f0a0", !1);
  else if (phu === "khan") {
    !1;
    let cy = 1.415 - H;
    for (let [r, d, y, n] of [[0.098, 0.036, 0, 0.16], [0.112, 0.032, -0.036, 0.1]]) {
      let g = new T3.TorusGeometry(r, d, 10, 32);
      g.rotateX(Math.PI / 2 + n), g.scale(1.12, 0.95, 0.92), K2.them(g, new T3.Matrix4().makeTranslation(0, cy + y, -8e-3), "#b01e30", "#e2495a", lung);
    }
    vong(2, 1.15, 1.95, () => canh(0.12, 0.052, 0.012, 0.15), "#565d70", "#c6cddc", { len: -0.55, kind: GEAR }), vong(2, 1.25, 1.85, () => canh(0.085, 0.04, 0.012, 0.12), "#3a4052", "#a8b0c4", { len: -0.35, y: 1.392, r: [0.135, 0.066], kind: GEAR });
  } else if (phu === "sen") {
    !1, vong(5, 0.5, 2.75, () => canh(0.12, 0.042, 0.01, -0.16), "#ffffff", "#ff7eac", { len: -0.42 }), vong(4, 0.7, 2.5, () => canh(0.09, 0.036, 0.01, -0.28), "#fff3f7", "#ff9cc0", { len: 0.02, y: 1.388, r: [0.13, 0.068] });
    for (let i = 0; !!1 && i < 11; i++) {
      let a = Math.PI + (i - 5) * 0.4, S = Math.sin(a), c = Math.cos(a);
      K2.them(canh(0.15, 0.05, 8e-3, 0.02), dat(new V3(S * 0.135, 1.075 - H, 0.018 + c * 0.112), new V3(S * 0.55, -1, c * 0.55), new V3(S, 0.5, c)), "#fff0f5", "#f77fa8", hong);
    }
    bay(4, 0.44, 1.15, () => canh(0.052, 0.02, 5e-3, -0.4), "#ffd6e6", "#ff8fb4");
  } else if (phu === "tuyet") {
    !1;
    for (let i = 0; i < 30; i++) {
      let a = i / 30 * Math.PI * 2, S = Math.sin(a), c = Math.cos(a), r = 0.027 + 6e-3 * Math.sin(i * 7.3), ho = T3.MathUtils.smoothstep(c, 0.75, 1) * 0.05;
      K2.them(new T3.SphereGeometry(r, 9, 7), new T3.Matrix4().makeTranslation(S * 0.118, 1.398 - H - ho - 0.012 * c, c * 0.09 - 0.01), "#dfeefa", "#ffffff", vai), K2.them(new T3.SphereGeometry(r * 0.95, 8, 6), new T3.Matrix4().makeTranslation(Math.sin(a + 0.1) * 0.148, 1.368 - H - ho, Math.cos(a + 0.1) * 0.104 - 0.01), "#cfe4f6", "#ffffff", vai);
    }
    vong(4, 1, 2.2, (i) => {
      let g = tinhThe(0.019, 0.066 + 0.024 * (i % 2));
      return g.translate(0, 0.055, 0), g;
    }, "#5fb4ee", "#f2fcff", { len: 0.55, r: [0.165, 0.07], sangTip: !0, kind: GEAR }), bay(5, 0.46, 1.2, () => tinhThe(0.013, 0.03), "#8fdcff", "#ffffff");
  } else if (phu === "vu") {
    !1, vong(6, 0.5, 2.75, (_i, k2) => canh(0.2 - 0.045 * Math.abs(k2 * 2 - 1), 0.034, 8e-3, -0.28, 1), "#b81e14", "#ffcf4a", { len: 0.12 }), vong(5, 0.65, 2.6, () => canh(0.14, 0.034, 8e-3, 0.08, 1), "#e0401c", "#ffb23a", { len: -0.4 });
    for (let i = 0; i < 5; i++) {
      let q2 = i - 2, L = 0.7 - 0.075 * Math.abs(q2), g = canh(L, 0.04, 6e-3, -0.1, 1), at2 = new V3(q2 * 0.032, 1.05 - H, -0.125);
      K2.them(g, dat(at2, new V3(q2 * 0.2, -1, -0.36), new V3(0, 0.36, -1)), "#c8281a", "#ffd24a", duoi);
      let m2 = canh(0.075, 0.026, 0.01, 0);
      K2.them(m2, dat(at2.clone().addScaledVector(new V3(q2 * 0.2, -1, -0.36).normalize(), L * 0.8).add(new V3(0, 0, -0.052)), new V3(q2 * 0.2, -1, -0.36), new V3(0, 0.36, -1)), "#ffb02e", "#c8281a", duoi, !0, GEAR);
    }
    bay(3, 0.46, 1.15, () => canh(0.075, 0.016, 4e-3, 0.25, 1), "#ff6a2a", "#ffe07a");
  } else if (phu === "sao") {
    !1;
    for (let s of [1, -1])
      K2.them(khuyet(0.075, 0.01, -0.3, 3.44, 0.034), dat(new V3(s * 0.185, 1.395 - H, -0.01), new V3(s * 0.45, 1, 0), new V3(s * 0.2, 0, 1)), "#ffdf80", "#ffffff", vai, !0, GEAR), K2.them(saoNam(0.034, 0.012), dat(new V3(s * 0.198, 1.425 - H, -6e-3), new V3(s * 0.45, 1, 0), new V3(s * 0.2, 0, 1)), "#fff3b8", "#ffffff", vai, !0, GEAR);
    vong(4, 0.6, 2.6, () => canh(0.12, 0.038, 9e-3, 0.08), "#2a2f7e", "#8a9aff", { len: -0.5 }), bay(4, 0.5, 1.25, () => saoNam(0.026, 9e-3), "#ffe39a", "#ffffff");
  }
  if (K2.idx.length) {
    let m2 = new T3.SkinnedMesh(K2.xong(), new T3.MeshBasicMaterial());
    m2.name = "Phu", root2.add(m2), m2.bind(khung, new T3.Matrix4()), nhom.push(m2, ...son(m2));
  }
  let uniforms = { t: AO_U.uGio, a: AO_U.uSangA, b: AO_U.uSangB, h: { value: 800 }, k: { value: sang } }, chung = { transparent: !0, depthWrite: !1, uniforms };
  if (sang > 0) {
    let quang = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.ShaderMaterial({ ...chung, vertexShader: "varying vec2 q; void main(){ q=uv*2.-1.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelViewMatrix[1].xyz); c.xy+=position.xy*vec2(1.55,2.15)*s; c.z-=.42*s; gl_Position=projectionMatrix*c; }", fragmentShader: `uniform vec3 a,b; uniform float k,t; varying vec2 q; void main(){ float r=length(q), g=pow(max(0.,1.-r),1.6), an=atan(q.y,q.x), tia=.5+.5*sin(an*9.+t*.35)*sin(an*5.-t*.22); g*=mix(1.,.55+.9*tia,step(2.5,k)*smoothstep(.15,.6,r)); gl_FragColor=vec4(mix(a,b,g*.9),g*(.16+.13*k)*(1.+.08*sin(t*1.9))); #include <colorspace_fragment>
}`.replace("; #include", `;
#include`) }));
    quang.position.y = 1.02 - H, quang.frustumCulled = !1, quang.renderOrder = -1, root2.add(quang), nhom.push(quang);
    let N = [0, 7, 14, 24, 38][sang], P = new Float32Array(N * 3);
    for (let i = 0; i < N; i++)
      P.set([i * 2.399, 0.28 + 0.2 * (i * 0.37 % 1), i * 0.618 % 1], i * 3);
    let g = new T3.BufferGeometry();
    g.setAttribute("position", new T3.BufferAttribute(P, 3));
    let d = new T3.Points(g, new T3.ShaderMaterial({ ...chung, vertexShader: "uniform float t,h; varying float v; void main(){ float s=.5+fract(position.x*3.71), f=fract(position.z+t*(.07+.05*s)), a=position.x+t*.3*s, r=position.y*(1.2-.35*f); vec4 p=modelViewMatrix*vec4(sin(a)*r,.05+f*1.45,cos(a)*r,1.); v=sin(f*3.1416)*(.65+.35*sin(t*5.+position.x*7.)); gl_Position=projectionMatrix*p; gl_PointSize=h*projectionMatrix[1][1]*.030*s*length(modelViewMatrix[1].xyz)/-p.z; }", fragmentShader: `uniform vec3 a,b; varying float v; void main(){ vec2 q=abs(gl_PointCoord-.5)*2.; float r=length(q), k=pow(max(0.,1.-r),2.), x=max(0.,1.-r)*smoothstep(.16,.0,min(q.x,q.y)); k=max(k,x*.8); gl_FragColor=vec4(mix(a,b,clamp(k*1.6,0.,1.)),clamp(k*v*1.7,0.,1.));
#include <colorspace_fragment>
}` }));
    d.frustumCulled = !1, d.renderOrder = 3, d.onBeforeRender = (R) => {
      uniforms.h.value = R.domElement.height * 0.5;
    }, root2.add(d), nhom.push(d);
  }
  return {
    nhom,
    dien(dt, t, ngoi) {
      AO_U.uGio.value = t;
      for (let f of quay)
        f(dt, t);
    },
    bo() {
      for (let n of nhom)
        n.removeFromParent(), n.traverse((q2) => {
          (q2 instanceof T3.Mesh || q2 instanceof T3.Points) && q2.geometry.dispose();
        });
    }
  };
}

// tran-hero.ts
function unpack(text) {
  let raw = atob(text), out2 = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++)
    out2[i] = raw.charCodeAt(i);
  return out2.buffer;
}
async function part(url) {
  let res = await fetch(url);
  if (!res.ok)
    throw new Error(url + " " + res.status);
  let b = url.endsWith(".json") ? unpack((await res.json()).b64) : await res.arrayBuffer(), [n, m2] = new Uint32Array(b, 0, 2), box = new Float32Array(b, 8, 6), g = new T4.BufferGeometry(), at2 = 32, take = (make, count, bytes) => {
    let a = new make(b, at2, count);
    return at2 += Math.ceil(count * bytes / 4) * 4, a;
  }, index = take(Uint32Array, m2, 4), uv = take(Float32Array, n * 2, 4), color = take(Float32Array, n * 4, 4), pos16 = take(Uint16Array, n * 3, 2), nor2 = take(Int8Array, n * 4, 1), joint = take(Uint8Array, n * 4, 1), weight = take(Uint8Array, n * 4, 1), pos = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++)
    pos[i] = box[i % 3] + pos16[i] / 65535 * box[3 + i % 3];
  return g.setIndex(new T4.BufferAttribute(index, 1)), g.setAttribute("position", new T4.BufferAttribute(pos, 3)), g.setAttribute("normal", new T4.BufferAttribute(nor2, 4, !0)), g.setAttribute("uv", new T4.BufferAttribute(uv, 2)), g.setAttribute("color", new T4.BufferAttribute(color, 4)), g.setAttribute("skinIndex", new T4.BufferAttribute(joint, 4)), g.setAttribute("skinWeight", new T4.BufferAttribute(weight, 4, !0)), g;
}
var told = (_) => {
}, hand2 = (p, fingers, palm, elbow, curl, gun = 0) => ({ p, fingers, palm, elbow, curl, gun }), NGHI = { P: [-0.085, 1.335, 0.4], T: [0.14, 1.2, 0.4], g: [0, 0, 0], d: [0, 0, 0], c: [0, 0], m: [0, 0], b: [0, 0, 0, 0] }, AN_KY = { lan: ["lien-hoa", "tan-nguyet", "han-mai", "hoa-lien", "ho-diep", "le-chau", "bang-hoa", "phuong-vu"], van: ["kiem-y", "loi-an", "thien-viem", "thien-nhan", "long-giac", "van-van", "tinh-than", "liet-nhat"] }, MAU_AN = { son: "#d02c44", hong: "#f0708f", kim: "#e8ac38", bich: "#1fa886", lam: "#3a8cf0", tu: "#9a5cd8", ngan: "#f2f6ff", mac: "#2c2433" };
async function anime(where, shape, dt3, chon = {}) {
  let plainRig = rigged(), rig = rigged(shape), root2 = rig.root.parent, joints = new T4.Skeleton(rig.joints, rig.inverses), bone2 = (n) => rig.bones.get(n), had = 0, names = ["Face", "Hair", "Robe", "Sword"], shapes = await Promise.all(names.map((n) => part(`${where}/${n}.bin`).then((g) => (told(++had / names.length), g)))), arms2 = new Set(rig.joints.flatMap((b, i) => {
    let o = b;
    for (; o !== null && !/^(clavicle|upperarm)_/.test(o.name); )
      o = o.parent;
    return o === null ? [] : [i];
  }));
  for (let g of shapes.slice(0, 3)) {
    let p = g.getAttribute("position"), j = g.getAttribute("skinIndex"), w2 = g.getAttribute("skinWeight");
    for (let i = 0; i < p.count; i++) {
      let arm = 0;
      for (let k2 = 0; k2 < 4; k2++)
        arms2.has(j.getComponent(i, k2)) && (arm += w2.getComponent(i, k2));
      let y = p.getY(i);
      p.setY(i, T4.MathUtils.lerp(shorter(shape, y), y - drop(shape), arm));
    }
  }
  let her = {};
  names.forEach((n, i) => {
    if (n === "Sword")
      return;
    let mesh = new T4.SkinnedMesh(shapes[i], new T4.MeshBasicMaterial());
    mesh.name = n, root2.add(mesh), mesh.bind(joints, new T4.Matrix4()), her[n] = mesh;
  }), bone2("Head").scale.setScalar(HEAD * shape.head);
  for (let n of ["hand_l", "hand_r"])
    bone2(n).scale.setScalar(shape.hand);
  for (let n of ["upperarm_l", "upperarm_r"])
    bone2(n).scale.setScalar(shape.arm);
  root2.updateMatrixWorld(!0);
  let blade = new T4.Group(), steel = new T4.Mesh(shapes[3], new T4.MeshBasicMaterial());
  if (steel.name = "Sword", blade.add(steel), shape.head > 1) {
    let hub = bone2("Head").getWorldPosition(new T4.Vector3()), at2 = new T4.Vector3();
    for (let c of ["hair7", "hair8"])
      for (let i = 1; i < 5; i++) {
        let b = bone2(`${c}_${i}`), d = b.getWorldPosition(at2).sub(hub), grown = shape.head;
        d.z = d.z / grown * 1.04, i > 1 && (d.y *= 0.88), b.position.copy(b.parent.worldToLocal(d.add(hub))), b.updateMatrixWorld(!0);
      }
  }
  let { face, vai } = paintPerson(root2, [steel]), knees = new Knees(root2), limb2 = (a, b, q2, tip) => ({ a: bone2(a), b: bone2(b), r: q2, tip }), legs = ["l", "r"].flatMap((t) => [limb2("thigh_" + t, "calf_" + t, 0.09, 0.075), limb2("calf_" + t, "foot_" + t, 0.075, 0.075)]), row = (n, count) => [...Array(count).keys()].map((i) => n + i), springs = new Springs(root2, [
    { chains: row("skirt", 12), stiff: 13, loose: 7.5, damping: 0.55, air: 1.05, inertia: 0.25, weight: 6, limit: 0.22, clear: 0.03, inside: legs },
    { chains: row("hair", 7), stiff: 15, loose: 7.5, damping: 0.6, air: 1.5, inertia: 0.32, weight: 18, limit: 0.26, guide: { depth: [-0.142, -0.196, -0.196, -0.19] } },
    // Đầu to lên thì lọn mai không còn nằm đúng chỗ đã đo trên ngực, nên cho nó buông tự do và ít đung đưa.
    shape.head === 1 ? { chains: ["hair7", "hair8"], stiff: 25, loose: 15, damping: 0.68, air: 0.78, inertia: 0.15, weight: 6, limit: 0.19, lies: { on: her.Robe, hold: [0.15, 0.7, 1, 1], loose: [0.014, 8e-3, 6e-3, 6e-3], aside: [0.03, 0.022, 0.018, 0.018] } } : { chains: ["hair7", "hair8"], stiff: 24, loose: 14, damping: 0.68, air: 0.5, inertia: 0.1, weight: 10, limit: 0.1 },
    { chains: row("duoi", 3), stiff: 14, loose: 6.5, damping: 0.55, air: 1.5, inertia: 0.3, weight: 8, limit: 0.3 },
    { chains: ["cord0", "cord1"], stiff: 14, loose: 9, damping: 0.5, air: 1, inertia: 0.2, weight: 6, limit: 0.16, over: ["skirt0"] },
    { chains: ["cord2"], stiff: 14, loose: 9, damping: 0.5, air: 0.8, inertia: 0.2, weight: 6, limit: 0.14, over: ["skirt1"] },
    { chains: ["sleeve0", "sleeve1"], stiff: 12, loose: 8, damping: 0.6, air: 1.3, inertia: 0.2, weight: 14, limit: 0.42 },
    { chains: ["silk0", "silk1"], stiff: 7, loose: 4, damping: 0.45, air: 2.2, inertia: 0.2, weight: 0, limit: 0.34 }
  ], bone2("spine_03"));
  if (where.endsWith("nam")) {
    for (let n of ["upperarm_l", "upperarm_r"])
      bone2(n).position.multiplyScalar(1.13);
    root2.updateMatrixWorld(!0);
  }
  let figure = new Figure3(plainRig), from0 = plainRig.bones.get("pelvis").position, to0 = bone2("pelvis").position.clone(), group = new T4.Group(), swap = new T4.Quaternion(), hips = new T4.Vector3();
  group.add(root2), root2.add(blade);
  let kiemRieng = chon.kiem !== !1;
  blade.visible = kiemRieng;
  let dangNgoi = !1, robe = her.Robe, goc = robe.geometry, ngoiSan = 0.565 - (0.21 - drop(shape)), names_ = rig.joints.map((j) => j.name);
  ghiVai(goc);
  let dung = goc, dayDu = /* @__PURE__ */ new WeakMap(), dayLuoi = (n, ngoi2 = !1) => {
    let g = n.clone();
    return g.setIndex((dayDu.get(n) ?? n.index).clone()), g.userData = { ngoi: ngoi2 }, g;
  }, maySanNgoi = (nen) => {
    let g = dayLuoi(nen, !0), p = g.getAttribute("position"), uv = g.getAttribute("uv"), col = g.getAttribute("color"), j = g.getAttribute("skinIndex"), w2 = g.getAttribute("skinWeight"), n = g.getAttribute("normal"), vay = names_.map((n2) => /^(skirt|cord|thigh|calf|knee)/.test(n2)), chan = names_.map((n2) => /^(foot|ball)/.test(n2)), hong = names_.indexOf("pelvis"), W = 0.985 - drop(shape), moved = new Uint8Array(p.count);
    for (let i = 0; i < p.count; i++) {
      let a = 0, b = 0;
      for (let k2 = 0; k2 < 4; k2++) {
        let s = w2.getComponent(i, k2), q2 = j.getComponent(i, k2);
        vay[q2] && (a += s), chan[q2] && (b += s);
      }
      let y = p.getY(i), x = p.getX(i), z = p.getZ(i) - 0.02, part2 = Math.floor(uv.getX(i) / 10), cloth = part2 === 1 || part2 === 2 || part2 === 6;
      if (b > 0.3 || a > 0.5 && part2 < 0 && y < 0.4)
        p.setXYZ(i, 0, 0.7, 0.02), moved[i] = 2;
      else if (y < W && (a > 0.02 || cloth && y < W - 0.04)) {
        let h = W - y, ang = Math.atan2(x, z), c = Math.cos(ang), s = Math.abs(Math.sin(ang)), r0 = Math.hypot(x, z), knee = c > 0 ? 0.255 + 0.1 * Math.pow(s, 1.5) : 0.17 + 0.185 * Math.pow(s, 2), start = 0.115, lap = Math.hypot(knee - start, 0.055), side2 = W - 0.055 - ngoiSan - 0.03, trong = n.getX(i) * x + n.getZ(i) * z < 0, over = (part2 === 1 ? trong ? 0.012 : 0.026 : part2 === 6 ? trong ? 0.036 : 0.046 : part2 < 1 ? 0.05 : trong ? -0.014 : -4e-3) * Math.min(1, h / 0.05), r, Y3;
        if (h < lap) {
          let t = h / lap;
          r = mix2(Math.max(start, Math.min(r0, 0.15)), knee, t), Y3 = W - 0.055 * t * t;
        } else if (h < lap + side2) {
          let t = (h - lap) / side2;
          r = knee + 0.035 * Math.sin(t * Math.PI / 2) + 0.012 * Math.sin(ang * 13) * t, Y3 = W - 0.055 - side2 * (t * t * (3 - 2 * t));
        } else {
          let t = h - lap - side2;
          r = knee + 0.035 + t * 0.62 + 0.012 * Math.sin(ang * 13), Y3 = ngoiSan + 0.03 - 0.022 * Math.min(1, t * 8) + 0.012 * Math.max(0, Math.sin(ang * 13)) * Math.min(1, t * 6);
        }
        r += over, Y3 += Math.max(over, h > lap + side2 ? 0 : -1), p.setXYZ(i, Math.sin(ang) * r, Y3, Math.cos(ang) * r + 0.02), moved[i] = 1;
      }
      moved[i] && (j.setXYZW(i, hong, 0, 0, 0), w2.setXYZW(i, 1, 0, 0, 0));
    }
    let old = n.clone(), idx = g.index, sum = new Float32Array(p.count * 3), A = new T4.Vector3(), B = new T4.Vector3(), C2 = new T4.Vector3();
    for (let t = 0; t < idx.count; t += 3) {
      let q2 = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)];
      if (!(!moved[q2[0]] && !moved[q2[1]] && !moved[q2[2]])) {
        A.fromBufferAttribute(p, q2[0]), B.fromBufferAttribute(p, q2[1]).sub(A), C2.fromBufferAttribute(p, q2[2]).sub(A), B.cross(C2);
        for (let v of q2)
          sum[v * 3] += B.x, sum[v * 3 + 1] += B.y, sum[v * 3 + 2] += B.z;
      }
    }
    for (let i = 0; i < p.count; i++)
      moved[i] === 1 ? (A.set(sum[i * 3], sum[i * 3 + 1], sum[i * 3 + 2]), A.lengthSq() > 0 && (A.normalize(), n.setXYZ(i, A.x, A.y, A.z))) : n.setXYZ(i, old.getX(i), old.getY(i), old.getZ(i));
    return g;
  }, ngoi = null, choToc = Promise.resolve(), dauX = names_.indexOf("Head"), matMu = /* @__PURE__ */ new WeakMap(), locPhan = (g) => {
    let full = dayDu.get(g) ?? g.index;
    if (dayDu.set(g, full), !where.endsWith("nam"))
      return full;
    let uv = g.getAttribute("uv"), bo = g.userData.ngoi ? 9 : 2, out2 = [];
    for (let i = 0; i < full.count; i += 3)
      Math.floor(uv.getX(full.getX(i)) / 10) !== bo && out2.push(full.getX(i), full.getX(i + 1), full.getX(i + 2));
    return new T4.Uint32BufferAttribute(out2, 1);
  }, mu = (g) => {
    let du = matMu.get(g) ?? locPhan(g);
    if (matMu.set(g, du), !muMu) {
      g.setIndex(du);
      return;
    }
    let j = g.getAttribute("skinIndex"), w2 = g.getAttribute("skinWeight"), p = g.getAttribute("position"), out2 = [], tren = 1.5 - drop(shape);
    for (let i = 0; i < du.count; i += 3) {
      let v = du.getX(i), s = 0;
      for (let k2 = 0; k2 < 4; k2++)
        j.getComponent(v, k2) === dauX && (s += w2.getComponent(v, k2));
      (s < 0.9 || p.getY(v) < tren) && out2.push(v, du.getX(i + 1), du.getX(i + 2));
    }
    g.setIndex(out2);
  }, thayLuoi = (g) => {
    mu(g), root2.traverse((o) => {
      o instanceof T4.Mesh && o.name.startsWith("Robe") && (o.geometry = g);
    });
  }, mau = (h) => new T4.Color(h), man = (h, to2) => {
    let c = new T4.Color(h).convertLinearToSRGB();
    to2.set(c.r, c.g, c.b);
  }, matGoc = Float32Array.from(her.Face.geometry.getAttribute("position").array), DA_GOC = mau("#ffe6da"), camY = 1.405 - drop(shape), kMat = "goc", kKhuon = "goc", chinhMat = {}, gia = 0, bac = 0, rauMa = "khong", mauLong = null, rau = null, sonRau = toonRau(), datMay = () => {
    datNen();
    let v = CHINH.uMay.value;
    if (mauLong ? (man(mauLong, v), v.multiplyScalar(0.62)) : v.set(0.137, 0.114, 0.149), !mauLong && bac === 0) {
      v.set(-1, 0, 0);
      return;
    }
    v.lerp(new T4.Vector3(0.74, 0.76, 0.82), Math.pow(bac, 1.3));
  }, datNen = () => {
    let v = new T4.Vector3(0.285, 0.27, 0.33);
    mauLong && (man(mauLong, v), v.multiplyScalar(0.92)), v.lerp(new T4.Vector3(0.7, 0.715, 0.775), Math.pow(bac, 0.8)), CHINH.uRauNen.value.set(v.x, v.y, v.z, rauMa === "quai" || rauMa === "tien" ? 1 : 0);
  }, moRau = () => {
    rau?.bo(), rau = dungRau(rauMa, her.Face.geometry, bone2("Head"), rig.inverses[dauX], 4 * ((chinhMat.miengCao ?? 50) - 50) / 50, (m2) => {
      dress(m2, sonRau), m2.frustumCulled = !1;
    }), CHINH.uLun.value = rauMa === "lun" ? 1 : 0, datNen();
  }, datMat = (f) => {
    chinhMat = f, face.datDang(kMat, kKhuon, gia);
    let K2 = { ...face.khuon, ...khuonTheoTuoi(face.khuon, gia) };
    CHINH.uTuoi.value = Math.max(0, gia);
    let k2 = (n) => ((f[n] ?? 50) - 50) / 50, C2 = CHINH.uChinh.value;
    C2[0].set(K2.mat[0] + 2.6 * k2("matXa"), K2.mat[1] + 5 * k2("matCao"), K2.mat[2] * (1 + 0.14 * k2("matTo") + 0.1 * k2("matDai")), K2.mat[2] * (1 + 0.16 * k2("matTo"))), C2[1].set(0.16 * k2("matXech"), 4.5 * k2("mayCao"), 0.2 * k2("mayXech"), K2.may * (1 + 0.55 * k2("mayDay"))), C2[2].set(1 + 0.3 * k2("miengRong"), 4 * k2("miengCao"), 2.4 * k2("cuoi"), 4 * k2("muiCao")), C2[3].set(K2.moi + 0.45 * k2("moiDam"), K2.ma + 0.4 * k2("maHong"), face.trong * (1 + 0.14 * k2("trongTo")), 0);
    let p = her.Face.geometry.getAttribute("position"), uv = her.Face.geometry.getAttribute("uv"), ham = k2("hamRong"), cam = k2("camDai");
    for (let i = 0; i < p.count; i++) {
      let x = matGoc[i * 3], y = matGoc[i * 3 + 1], h = y - camY;
      if (uv.getX(i) < 200 && h > -4e-3 && h < 0.13) {
        let a = T4.MathUtils.smoothstep(h, -4e-3, 0.012) * (1 - T4.MathUtils.smoothstep(h, 0.045, 0.125));
        x *= (1 + 0.1 * ham * a) * K2.ngang(h), y -= 8e-3 * cam * (1 - T4.MathUtils.smoothstep(h, 0, 0.05)) + K2.cam * (1 - T4.MathUtils.smoothstep(h, 0, 0.075));
      }
      p.setX(i, x), p.setY(i, y);
    }
    p.needsUpdate = !0, rau && moRau();
  }, TOC_GOC = where.endsWith("nam") ? "duoi" : "nua", luoiToc = { [TOC_GOC]: Promise.resolve(her.Hair.geometry) }, toc = TOC_GOC, muMu = !1, datToc = async (k2) => {
    ["duoi", "nua", "xoa", "bui"].includes(k2) || (k2 = TOC_GOC), toc = k2;
    let g = await (luoiToc[k2] ??= part(`${where}/Hair-${k2}.bin`).then((g2) => {
      let p = g2.getAttribute("position");
      for (let i = 0; i < p.count; i++)
        p.setY(i, shorter(shape, p.getY(i)));
      return g2;
    }).catch((e) => {
      throw delete luoiToc[k2], e;
    }));
    toc === k2 && (root2.traverse((o) => {
      o instanceof T4.Mesh && o.name.startsWith("Hair") && (o.geometry = g);
    }), muMu !== (k2 === "xoa") && (muMu = k2 === "xoa", mu(dung), ngoi?.dispose(), ngoi = dangNgoi ? maySanNgoi(dung) : null, thayLuoi(ngoi ?? dung)));
  };
  thayLuoi(goc);
  let phu = null, boAo = "goc", xuongMay = { ten: names_, ha: drop(shape), lui: (y) => shorter(shape, y), cho: (n) => new T4.Vector3().setFromMatrixPosition(rig.inverses[names_.indexOf(n)].clone().invert()) }, datAo = (ma) => {
    AO2[ma] || (ma = "goc"), ma !== boAo && (boAo = ma, mauAo(ma), phu?.bo(), phu = null, ngoi?.dispose(), ngoi = null, dung !== goc && dung.dispose(), dung = ma === "goc" ? goc : mayAo(dayLuoi(goc), ma, xuongMay), dangNgoi && (ngoi = maySanNgoi(dung)), thayLuoi(dangNgoi ? ngoi : dung), ma !== "goc" && (phu = dungPhu(ma, xuongMay, root2, joints, bone2, (m2) => {
      let truoc = m2.parent.children.length;
      return dress(m2, vai), m2.frustumCulled = !1, m2.parent.children.slice(truoc);
    })));
  }, dat2 = (o) => {
    if (o.ao !== void 0 && datAo(o.ao ?? "goc"), o.toc !== void 0 && (choToc = datToc(o.toc ?? TOC_GOC), choToc.catch(() => {
    })), o.mauToc !== void 0) {
      let t = o.mauToc;
      CHON.uTocBat.value = t ? 1 : 0, t && (CHON.uToc.value.copy(mau(t[0])), CHON.uTocNgon.value.copy(mau(t[1] ?? t[0]))), mauLong = t ? t[0] : null, datMay();
    }
    if (o.bac !== void 0 && (bac = typeof o.bac == "number" ? Math.min(1, Math.max(0, o.bac)) : BAC[o.bac] ?? 0, CHON.uBac.value = bac, datMay()), o.da !== void 0)
      if (o.da) {
        let c = mau(o.da);
        CHON.uDa.value.setRGB(c.r / DA_GOC.r, c.g / DA_GOC.g, c.b / DA_GOC.b);
      } else
        CHON.uDa.value.setRGB(1, 1, 1);
    if (o.mauMat !== void 0 && (CHINH.uMatBat.value = o.mauMat ? 1 : 0, o.mauMat && man(o.mauMat, CHINH.uMatMau.value)), o.an !== void 0) {
      let ds = [...AN_KY.lan, ...AN_KY.van];
      CHINH.uAn.value = o.an ? ds.indexOf(o.an.kieu) + 1 : 0, o.an?.mau && man(MAU_AN[o.an.mau] ?? o.an.mau, CHINH.uAnMau.value);
    }
    o.tamMa !== void 0 && (CHON.uMa.value = o.tamMa === !0 ? 1 : Number(o.tamMa) || 0), o.kieuMat !== void 0 && (kMat = o.kieuMat ?? "goc"), o.khuon !== void 0 && (kKhuon = o.khuon ?? "goc"), o.tuoi !== void 0 && (gia = TUOI[o.tuoi] ?? 0), (o.mat !== void 0 || o.kieuMat !== void 0 || o.khuon !== void 0 || o.tuoi !== void 0) && datMat(o.mat ?? (o.mat === null ? {} : chinhMat)), o.rau !== void 0 && (o.rau ?? "khong") !== rauMa && (rauMa = where.endsWith("nam") ? o.rau ?? "khong" : "khong", moRau());
  }, ghi = (b) => {
    figure.pose(b);
    for (let n of ALL) {
      let j = figure.joint(n), up2 = j.parent;
      bone2(n).quaternion.copy(swap.copy(up2.turn).multiply(up2.rest).invert().multiply(j.turn).multiply(j.rest).normalize());
    }
    let p = figure.joint("pelvis"), r = figure.joint("root");
    hips.copy(p.place).sub(r.at).applyQuaternion(swap.copy(r.rest).invert()), bone2("pelvis").position.set(to0.x + (hips.x - from0.x) * shape.legs, to0.y + (hips.y - from0.y) * shape.legs, to0.z + (hips.z - from0.z) * shape.legs);
  }, CHEO = 0.62, than = JSON.parse(JSON.stringify(NGHI)), tay = new T4.Vector3(), e3 = new T4.Euler(), speed = new T4.Vector3(0, 0, 2.3), feet = new T4.Vector3(), here2 = new T4.Vector3(), w = 0, spin = 0, last = 0, tung = 0, len = 0, lerp3 = (a, b, k2) => a.map((v, i) => v + (b[i] - v) * k2), onBall = (x, z, out2, up2, ra) => {
    let a = ankleOf(BALL + up2, 0, 0), t = out2 * DEG3;
    return { p: [x + Math.sin(t) * a[1] * (x > 0 ? 1 : -1), a[0], z + ra + Math.cos(t) * a[1]], heel: 0, out: out2, toes: 0 };
  }, vung = (p, s, g, sum) => {
    tay.set(p[0] - 0.2 * s, p[1] - 1.385, p[2]).multiplyScalar(0.8);
    let far = tay.length();
    far > 0.455 && tay.multiplyScalar(0.455 / far), e3.set(g[0], sum, g[2], "YXZ"), tay.x += 0.152 * s, tay.applyEuler(e3);
    let from2 = new T4.Vector3(0.152 * s, 0, 0).applyEuler(e3), way = tay.clone().sub(from2).normalize();
    return hand2([tay.x, 1.345 + tay.y + 0.02 * g[0], tay.z + 0.02 + 0.1 * g[0]], [way.x, way.y, way.z], [-way.y * 0.4 - 0.15 * s, -1, 0.1], [0.75 * s, -0.7, -0.25], 0.2, s < 0 ? 1 : 0.6);
  }, ngoiThien = (dt, t, bay) => {
    let th = wave(t / 5.4), l3 = (a, b) => lerp3(a, b, bay), ta = (s) => hand2(l3([0.052 * s, 1.035 + 3e-3 * th, 0.215 + (s > 0 ? 0.012 : 0)], [0.4 * s, 1.3, 0.1]), l3([-0.93 * s, -0.1, 0.34], [0.72 * s, 0.35, 0.6]), l3([0, 0.96, -0.28], [0, 0.85, 0.5]), l3([0.95 * s, -0.45, -0.2], [0.6 * s, -0.8, -0.3]), 0.22);
    ghi({ hips: [0, 0, 0], pelvis: [0, 0, 0], chest: [1.5 - 1.3 * th - 5 * bay, 0, 0], head: [5 + 0.8 * th - 14 * bay, 0, 0.6 * wave(t / 13)], left: ta(1), right: ta(-1), feet: [{ p: [0.085, ANKLE, 0], heel: 0, out: 5, toes: 0 }, { p: [-0.085, ANKLE, 0], heel: 0, out: 5, toes: 0 }] }), root2.parent = null, root2.rotation.y = 0, root2.position.set(0, -ngoiSan + 0.35 * bay, 0), root2.updateMatrixWorld(!0), speed.set(0, 0, 0.25);
    let n = Math.max(1, Math.ceil(dt / 0.02));
    for (let i = 0; i < n; i++)
      springs.update(feet.copy(bone2("pelvis").getWorldPosition(here2)), speed, 0, t - dt + dt * (i + 1) / n, dt / n);
    root2.parent = group, last = t;
  }, nguoi = {
    group,
    xuong: rig.bones,
    dat(o) {
      return dat2(o), choToc;
    },
    huong: 0,
    xa: 0,
    head: bone2("Head"),
    eyeAt: [0, 0],
    anime: !0,
    get dang() {
      return than;
    },
    ra(k2) {
      return !dangNgoi && dt3.ra(k2);
    },
    setFace(m2) {
      datMat(m2 ?? {});
    },
    attack() {
      dangNgoi || dt3.ra("thuong");
    },
    get sitting() {
      return dangNgoi;
    },
    /** Ngồi xếp bằng hay đứng dậy. Đổi ngay trong một khung hình. */
    sit(on2) {
      dangNgoi = on2, dt3.nghi(), len = 0, on2 && (ngoi ??= maySanNgoi(dung)), thayLuoi(on2 ? ngoi : dung), blade.visible = kiemRieng && !on2;
    },
    /** Bay lên khi đột phá, chừng 2,4 giây. */
    rise() {
      len = 1;
    },
    bo() {
      group.removeFromParent(), phu?.bo(), ngoi?.dispose(), goc.dispose(), group.traverse((o) => {
        o instanceof T4.Mesh && o.geometry.dispose();
      }), dung.dispose();
    },
    cam: null,
    update(dt, t) {
      len = Math.max(0, len - dt / 2.4);
      let u0 = Math.min(1, Math.max(0, len)), bay = Math.sin(Math.PI * u0 * u0 * (3 - 2 * u0));
      if (dangNgoi) {
        ngoiThien(dt, t, bay);
        return;
      }
      let D = dt3.buoc(dt), k1 = 1 - Math.exp(-dt * (D ? 24 : 8)), xoay = D !== null && (dt3.ten === "luan" || dt3.ten === "cuoi");
      if (!D) {
        let v = Math.round(than.g[1] / (2 * Math.PI)) * 2 * Math.PI;
        than.g[1] -= v, spin -= Math.round(spin / (2 * Math.PI)) * 2 * Math.PI;
      }
      for (let k2 of Object.keys(than)) {
        let to2 = D ? D[k2] : NGHI[k2];
        for (let i = 0; i < to2.length; i++)
          than[k2][i] += (to2[i] - than[k2][i]) * k1;
      }
      w += ((D ? 1 : 0) - w) * k1, xoay ? tung = 1 : D || (tung = 0), spin += ((tung ? than.g[1] : 0) - spin) * (tung ? 1 : k1);
      let h = this.huong * CHEO, b = wave(t / 3), slow = wave(t / 6), late = wave(t / 3 - 0.15), g = than.g, d = than.d, m2 = than.m, yaw = (tung ? 0 : g[1]) + this.huong * (1 - CHEO), f = than.b, R = 180 / Math.PI, X = this.the?.(dt, D) || null, ngucNghi = X ? X.nguc : [5 - 1.2 * b, 14 + 2 * slow, -2 + 2.5 * slow], nguc = lerp3(ngucNghi, [4 + g[0] * R, yaw * R, g[2] * R], w), tayX = (o) => hand2(o.p, o.n, o.l, o.k, o.c, o.g), trai = X ? tayX(X.trai) : hand2([0.235, 1.3 + 0.012 * late, 0.425], [-0.18, 0.18, 0.97], [-0.6, -0.78, 0.05], [0.75, -0.65, -0.1], 0.3, 1), phai = X ? tayX(X.phai) : hand2([-0.4, 1.055 + 0.014 * b, -0.105], [-0.72, -0.62, -0.25], [0.45, -0.75, 0.3], [-0.35, 0.1, -0.95], 0.18), tron = (a, z) => ({ p: lerp3(a.p, z.p, w), fingers: lerp3(a.fingers, z.fingers, w), palm: lerp3(a.palm, z.palm, w), elbow: lerp3(a.elbow, z.elbow, w), curl: mix2(a.curl, z.curl, w), gun: mix2(a.gun ?? 0, z.gun ?? 0, w) });
      ghi({
        hips: lerp3(X ? X.hong : [0.01 * slow, -0.05 + 7e-3 * b, 0.03], [d[0] * 0.5, -0.05 + 7e-3 * b + Math.min(0, d[1]) * 0.8, 0.03 + d[2] * 0.3], w),
        pelvis: lerp3(X ? X.chau : [4, 20 + 2 * slow, 2 * slow], [g[0] * R * 0.35, yaw * R * 0.45, g[2] * R * 0.4], w),
        chest: nguc,
        head: lerp3(X ? X.dau : [-1 + 0.8 * late, -2 + 3 * slow + this.huong * (1 - CHEO) * R * 0.8, 1.5 * slow], [(g[0] * 0.3 + m2[0]) * R, (yaw * 0.6 + m2[1]) * R, 0], w),
        left: tron(trai, vung(than.T, 1, g, yaw)),
        right: tron(phai, vung(than.P, -1, g, yaw)),
        feet: [onBall(...(X ? X.chanTrai.slice(0, 3) : [0.034, 0.075, 8]), f[3] * 0.5 * w + (X ? X.chanTrai[3] : 0), f[2] * 0.35 * w), onBall(...(X ? X.chanPhai.slice(0, 3) : [-0.034, -0.12, 34]), f[1] * 0.5 * w + (X ? X.chanPhai[3] : 0), f[0] * 0.35 * w)]
      }), root2.parent = null, root2.rotation.y = h + spin, root2.position.set(0, Math.max(0, d[1]) * 0.5 * w + bay * 0.35, 0), root2.updateMatrixWorld(!0), knees.update(), speed.set(Math.sin(this.huong) * 2.3, 0, Math.cos(this.huong) * 2.3);
      let n = Math.max(1, Math.ceil(dt / 0.02));
      for (let i = 0; i < n; i++)
        springs.update(feet.copy(bone2("pelvis").getWorldPosition(here2)), speed, 0, t - dt + dt * (i + 1) / n, dt / n);
      blade.scale.set(2.5, 1, 1.15), blade.rotation.set(0.02 * Math.sin(t), -spin, 0), blade.position.set(0, -root2.position.y, 0.02), root2.parent = group, last = t;
    },
    /** Ngay trước khi vẽ: mắt nhìn theo máy quay, nét viền theo cỡ điểm ảnh. */
    truocVe(camera, dt) {
      phu?.dien(dt, last, dangNgoi), group.updateWorldMatrix(!0, !0), updateToon(camera), rau?.dien(dt, last), CHON.uSan.value = dangNgoi ? group.localToWorld(here2.set(0, 4e-3 + root2.position.y + ngoiSan, 0)).y : -1e3, face.update(camera, dt);
    },
    get cao() {
      return bone2("Head").getWorldPosition(here2).y;
    }
  };
  return dat2(chon), await choToc, nguoi;
}
export {
  AN_KY,
  MAU_AN,
  anime
};
