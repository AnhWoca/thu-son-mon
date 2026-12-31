import * as T from "three";
import { tone, CLOTH, GEAR } from "./src/player/toon";
import { AO as AO_CHUNG } from "./ao-bang";
import { NAM, NEN } from "./ao-nen";
/** Nam mặc hai bộ này bằng màu trầm hơn, cùng mã với bộ của nữ. */
const MAU_NAM: Record<string, any> = {
    tim: { main: "#2d2748", mid: "#352e58", hem: "#5a4a90", lining: "#6c5aa0", inner: "#dcd8e8" },
    "ao-nguyet": { main: "#262650", mid: "#30306a", hem: "#5f62b0", lining: "#7f86cc", trim: "#dfe4f6", belt: "#17173a", sash: "#6f78c8", boot: "#1c1c42", inner: "#eceefa", innerLow: "#9aa0cc" },
    "ao-sen": { main: "#6e1a34", mid: "#7e2240", hem: "#c04468", lining: "#a83a5c", trim: "#f0cf8e", inner: "#fbeee8", innerLow: "#d8a8b0", belt: "#380e1e", sash: "#d0607e", boot: "#3a1220", sole: "#e8d2c0", tassel: "#e88aa4", metal: "#e8c47c" },
};
export const AO: Record<string, any> = NAM ? Object.fromEntries(Object.entries(AO_CHUNG).map(([k, v]) => [k, { ...(v as any), ...MAU_NAM[k] }])) : AO_CHUNG;

/** Kiểu dáng riêng của từng bộ. ngoai: độ dài áo ngoài, rang: [số múi, độ sâu] của gấu áo, xoe: độ xoè gấu, tay: độ rộng tay áo, lua: có dải lụa sau lưng không. */
const KIEU: Record<string, { ngoai?: number; rang?: [number, number]; xoe?: number; tay?: number; lua?: boolean; vai?: number }> = {
    goc: { vai: 2 }, bach: { vai: 0, lua: false }, tim: { vai: 2, xoe: 1.05 }, xanh: { vai: 1, ngoai: 0.90 },
    "ao-ngoc": { ngoai: 0.94, rang: [4, 0.10] }, "ao-dan": { rang: [6, 0.14], xoe: 1.05 }, "ao-nguyet": { xoe: 1.12, tay: 1.12 }, "ao-duong": { xoe: 1.16, tay: 1.18, rang: [6, 0.10] },
    "ao-truc": { ngoai: 0.80, rang: [5, 0.22], tay: 0.80 }, "ao-da": { ngoai: 0.66, rang: [3, 0.30], tay: 0.45, xoe: 0.94 }, "ao-sen": { ngoai: 0.86, rang: [5, 0.26], xoe: 1.12 },
    "ao-tuyet": { ngoai: 0.95, rang: [10, 0.13], xoe: 1.06 }, "ao-vu": { ngoai: 0.90, rang: [8, 0.32], xoe: 1.12, tay: 1.08 }, "ao-sao": { rang: [7, 0.16], xoe: 1.14, tay: 1.15 },
};
/** Dáng của nam: tà thẳng, gấu ít múi, không dải lụa. */
const KIEU_NAM: typeof KIEU = {
    goc: { vai: 2 }, bach: { vai: 0, ngoai: 0.96 }, tim: { vai: 2 }, xanh: { vai: 1, ngoai: 0.88 },
    "ao-ngoc": { ngoai: 0.92 }, "ao-dan": { rang: [2, 0.12] }, "ao-nguyet": { xoe: 1.06, tay: 1.25 }, "ao-duong": { xoe: 1.09, tay: 1.22 },
    "ao-truc": { ngoai: 0.74, tay: 0.80 }, "ao-da": { ngoai: 0.60, rang: [3, 0.26], tay: 0.50 }, "ao-sen": { ngoai: 0.88 },
    "ao-tuyet": { ngoai: 0.98, xoe: 1.05 }, "ao-vu": { ngoai: 0.92, rang: [4, 0.24], xoe: 1.05 }, "ao-sao": { xoe: 1.09, tay: 1.22, rang: [3, 0.10] },
};
const VAN: Record<string, number> = { la: 1, lua: 2, may: 3, sao: 4, sen: 5, bang: 6 };
const V3 = T.Vector3, mix = T.MathUtils.lerp, C = (h: string): T.Color => new T.Color(h);
/** 0 thân, 1 chỉ vàng, 2 dải viền, 3 gấu, 4 gấu áo trong, 5 áo trong, 6 dải lụa, 7 lót; rồi vai: 8 kim loại, 9 ngọc, 10 đá quý, 11 lụa, 12 hài, 13 trắng, 14 thân, 15 đai. */
export const uAoMau = { value: [...Array(16)].map(() => new T.Color()) };
export const AO_U = { uAo: { value: 0 }, uAoMau, uVan: { value: 0 }, uSang: { value: 0 }, uSangA: { value: new T.Color() }, uSangB: { value: new T.Color() }, uGio: { value: 0 } };
const VAI = ["GOLD", "JADE", "GEM", "SILK", "BOOT", "IVORY", "RED", "DEEP"];

/** Ghi vào uv của những chỗ tô trơn xem nó là món gì, để đổi được màu: u = -(10 * vai + 5). */
export function ghiVai(g: T.BufferGeometry): void {
    const p = g.getAttribute("position") as T.BufferAttribute, n = g.getAttribute("normal"), uv = g.getAttribute("uv") as T.BufferAttribute, c = g.getAttribute("color"), goc = VAI.map((n) => C(NEN[n]));
    for (let i = 0; i < uv.count; i++) {
        if (uv.getX(i) >= 0 || c.getW(i) < 0.25) { continue; }
        let k = 0, near = 0.0012; goc.forEach((q, j) => { const d = (q.r - c.getX(i)) ** 2 + (q.g - c.getY(i)) ** 2 + (q.b - c.getZ(i)) ** 2; if (d < near) { near = d; k = j + 1; } });
        uv.setX(i, -(10 * k + 5));
        // Lưới đã rút gọn nên áo trong chọc qua áo ngoài thành đốm trắng ở ngực: ép lớp trong vào, nâng lớp ngoài ra một chút.
        if ((k === 6 || k === 7) && p.getY(i) > 0.75) { const q = k === 6 ? -0.0045 : 0.0012; p.setXYZ(i, p.getX(i) + n.getX(i) * q, p.getY(i) + n.getY(i) * q, p.getZ(i) + n.getZ(i) * q); }
    }
}

type Xuong = { ten: string[]; cho: (n: string) => T.Vector3; ha: number };
/** Cắt may lại lưới áo theo bộ: dài ngắn, gấu răng, xoè, tay áo rộng hẹp, bỏ vân kiên hoặc dải lụa. */
export function mayAo(goc: T.BufferGeometry, ma: string, x: Xuong): T.BufferGeometry {
    const k = (NAM ? KIEU_NAM : KIEU)[ma] ?? {}, g = goc.clone(), p = g.getAttribute("position") as T.BufferAttribute, uv = g.getAttribute("uv"), col = g.getAttribute("color"), j = g.getAttribute("skinIndex"), w = g.getAttribute("skinWeight"), W = 1.02 - x.ha, SAN = 0.045;
    const lua = x.ten.map((n) => /^silk/.test(n)), bo = new Uint8Array(p.count), a = new V3(), b = new V3(), q = new V3(), d = new V3(), Z = 0.022;
    const canh = [1, -1].map((s) => { const t = s > 0 ? "_l" : "_r", o = x.cho("upperarm" + t), e = x.cho("lowerarm" + t), h = x.cho("hand" + t); return { o, e, h }; });
    for (let i = 0; i < p.count; i++) {
        const u = uv.getX(i), part = Math.floor(u / 10); q.fromBufferAttribute(p, i);
        if (part === 8 && ((k.vai ?? 0) === 0 || (k.vai === 1 && col.getY(i) > 0.15))) { bo[i] = 1; }
        if (part === 6 && k.lua === false) { let s = 0; for (let m = 0; m < 4; m++) { if (lua[j.getComponent(i, m)]) { s += w.getComponent(i, m); } } if (s > 0.02 || q.z < -0.06) { bo[i] = 1; } }
        if ((part === 1 || part === 2) && q.y < W) {
            const h = W - q.y, sau = Math.min(1, h / (W - 0.1)), ang = Math.atan2(q.x, q.z - Z);
            if (part === 1) { const [n, r] = k.rang ?? [1, 0], mui = n > 1 ? Math.pow(Math.abs(Math.sin(ang * n / 2)), 0.75) : 0; q.y = Math.max(SAN, W - h * mix(1, (k.ngoai ?? 1) * (1 - r * mui), Math.min(1, h / 0.10))); }
            const f = 1 + ((k.xoe ?? 1) - 1) * sau * sau * 1.3; q.x *= f; q.z = Z + (q.z - Z) * f;
        }
        if (part === 3 && k.tay !== undefined) {
            const c = canh[q.x > 0 ? 0 : 1], up = c.o.distanceTo(c.e); d.copy(c.e).sub(c.o).normalize(); let t = a.copy(q).sub(c.o).dot(d);
            if (t < up) { b.copy(c.o).addScaledVector(d, t); } else { d.copy(c.h).sub(c.e).normalize(); t = a.copy(q).sub(c.e).dot(d); b.copy(c.e).addScaledVector(d, t); t += up; }
            const r = q.distanceTo(b), giu = 0.062, want = r > giu ? giu + (r - giu) * k.tay : r; q.sub(b).multiplyScalar(want / Math.max(r, 1e-5)).add(b);
            if (k.tay < 0.7) { const dai = x.cho(q.x > 0 ? "hand_l" : "hand_r"); d.copy(dai).sub(c.e).normalize(); const thua = a.copy(q).sub(dai).dot(d) - 0.0; if (thua > 0) { q.addScaledVector(d, -thua * 0.92); } }
        }
        p.setXYZ(i, q.x, q.y, q.z);
    }
    if (k.rang !== undefined || k.xoe !== undefined || k.tay !== undefined) { phapTuyen(g, (i) => { const s = Math.floor(uv.getX(i) / 10); return s >= 1 && s <= 3; }); }
    const idx = g.index!, giu: number[] = []; for (let i = 0; i < idx.count; i += 3) { const t = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)]; if (!bo[t[0]] && !bo[t[1]] && !bo[t[2]]) { giu.push(...t); } }
    g.setIndex(giu); return g;
}
/** Nghiêng pháp tuyến cũ theo mặt mới, hàn các đỉnh trùng chỗ để không gãy khối. */
function phapTuyen(g: T.BufferGeometry, chon: (i: number) => boolean): void {
    const p = g.getAttribute("position"), n = g.getAttribute("normal") as T.BufferAttribute, idx = g.index!, sum = new Map<string, T.Vector3>(), A = new V3(), B = new V3(), D = new V3();
    const khoa = (i: number): string => `${Math.round(p.getX(i) * 5e3)},${Math.round(p.getY(i) * 5e3)},${Math.round(p.getZ(i) * 5e3)},${n.getX(i) * p.getX(i) + n.getZ(i) * (p.getZ(i) - 0.022) > 0 ? 1 : 0}`;
    const ten = [...Array(p.count).keys()].map(khoa);
    for (let t = 0; t < idx.count; t += 3) { const q = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)]; if (!chon(q[0])) { continue; } A.fromBufferAttribute(p, q[0]); B.fromBufferAttribute(p, q[1]).sub(A); D.fromBufferAttribute(p, q[2]).sub(A); B.cross(D); for (const v of q) { const s = sum.get(ten[v]); if (s) { s.add(B); } else { sum.set(ten[v], B.clone()); } } }
    for (let i = 0; i < p.count; i++) { if (!chon(i)) { continue; } const s = sum.get(ten[i]); if (s && s.lengthSq() > 0) { A.copy(s).normalize(); B.fromBufferAttribute(n, i); if (A.dot(B) > 0.2) { n.setXYZ(i, A.x, A.y, A.z); } } }
}

/** Đặt màu và mức sáng của một bộ. */
export function mauAo(ma: string): void {
    const o = AO[ma]; AO_U.uAo.value = ma === "goc" || !o ? 0 : 1; if (!AO_U.uAo.value) { AO_U.uSang.value = 0; AO_U.uVan.value = 0; return; }
    const kim = o.metal ?? o.trim, L = [o.main, o.trim, o.belt, o.hem, o.innerLow, o.inner, o.sash, o.lining, kim, o.tassel, o.gem ?? o.sash, o.sash, o.boot, o.sole, o.main, o.belt];
    L.forEach((h: string, i: number) => { uAoMau.value[i].copy(C(h)); });
    AO_U.uVan.value = VAN[o.van] ?? 0; AO_U.uSang.value = o.sang ?? 0; AO_U.uSangA.value.copy(C(o.sangMau?.[0] ?? "#000")); AO_U.uSangB.value.copy(C(o.sangMau?.[1] ?? "#000"));
}

/* ---------- món gắn thêm ---------- */
type Nap = (x: number, y: number, z: number) => [string, number][];
class Khuon {
    p: number[] = []; n: number[] = []; uv: number[] = []; c: number[] = []; ji: number[] = []; jw: number[] = []; idx: number[] = [];
    constructor(private ten: string[]) {}
    /** Thêm một hình. mau: màu gốc và màu ngọn theo uv.y; sang: chỗ này tự sáng. */
    them(g: T.BufferGeometry, m: T.Matrix4, a: string, b: string, nap: Nap, sang = false, kind = CLOTH): void {
        const from = this.p.length / 3, P = g.getAttribute("position"), N = g.getAttribute("normal"), U = g.getAttribute("uv"), q = new V3(), nm = new T.Matrix3().getNormalMatrix(m), A = C(a), B = C(b), M = new T.Color(), lat = m.determinant() < 0;
        for (let i = 0; i < P.count; i++) {
            q.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(q.x, q.y, q.z); const w = nap(q.x, q.y, q.z).slice(0, 4), id = w.map(([t]) => Math.max(0, this.ten.indexOf(t))), s = w.map(([, v]) => v); while (id.length < 4) { id.push(0); s.push(0); }
            this.ji.push(...id); this.jw.push(...s); q.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(q.x, q.y, q.z);
            const t = U.getY(i); M.copy(A).lerp(B, T.MathUtils.smoothstep(t, 0.15, 1)); this.c.push(M.r, M.g, M.b, tone(kind, 0.56)); this.uv.push(sang ? -95 : -5, t);
        }
        const I = g.index!; for (let i = 0; i < I.count; i += 3) { const [x, y, z] = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; if (lat) { this.idx.push(from + x, from + z, from + y); } else { this.idx.push(from + x, from + y, from + z); } }
    }
    xong(): T.BufferGeometry {
        const g = new T.BufferGeometry(); g.setIndex(this.idx); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(this.uv, 2)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 4));
        g.setAttribute("skinIndex", new T.Uint16BufferAttribute(this.ji, 4)); g.setAttribute("skinWeight", new T.Float32BufferAttribute(this.jw, 4)); return g;
    }
}
/** Cánh hoa, lá, lông vũ: mọc theo +y, mặt ngửa +z, hình thấu kính kín. dang: 0 tròn đầy, 1 nhọn thon, 2 ngọn lửa cong. */
function canh(dai: number, rong: number, day: number, cong: number, dang = 0): T.BufferGeometry {
    const NU = 6, NV = 10, p: number[] = [], uv: number[] = [], idx: number[] = [];
    for (const mat of [1, -1]) {
        for (let v = 0; v <= NV; v++) { for (let u = 0; u <= NU; u++) {
            const t = v / NV, s = u / NU * 2 - 1, w = rong * (dang === 1 ? Math.pow(Math.sin(Math.PI * Math.pow(mix(0.10, 1, t), 0.62)), 0.9) : Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(mix(0.10, 1, t), 1.25))), 0.72)) + 1e-4;
            const xx = s * w + (dang === 2 ? rong * 0.9 * Math.sin(t * 3.4) * t : 0);
            p.push(xx, t * dai, -cong * dai * t * t + 0.35 * w * s * s + mat * day * (1 - s * s) * Math.sqrt(w / rong)); uv.push(u / NU, t);
        } }
        const o = mat > 0 ? 0 : (NU + 1) * (NV + 1);
        for (let v = 0; v < NV; v++) { for (let u = 0; u < NU; u++) { const a = o + v * (NU + 1) + u, b = a + 1, c = a + NU + 1, d = c + 1; if (mat > 0) { idx.push(a, b, d, a, d, c); } else { idx.push(a, d, b, a, c, d); } } }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const coIdx = (g: T.BufferGeometry): T.BufferGeometry => { if (!g.index) { g.setIndex([...Array(g.getAttribute("position").count).keys()]); } return g; };
const tinhThe = (r: number, h: number): T.BufferGeometry => { const g = coIdx(new T.OctahedronGeometry(1)); g.scale(r, h, r * 0.8); g.computeVertexNormals(); return g; };
/** Trăng khuyết trong mặt xy, dày theo z. */
function khuyet(R: number, day: number, tu: number, den: number, beo: number): T.BufferGeometry {
    const NU = 8, NV = 48, p: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let v = 0; v <= NV; v++) { const t = v / NV, a = mix(tu, den, t), w = beo * Math.pow(Math.sin(Math.PI * mix(0.02, 0.98, t)), 0.8); for (let u = 0; u <= NU; u++) { const q = u / NU * Math.PI * 2, r = R - w * 0.5 + Math.cos(q) * w * 0.5; p.push(Math.cos(a) * r, Math.sin(a) * r, Math.sin(q) * day * (0.35 + 0.65 * w / beo)); uv.push(u / NU, Math.abs(t * 2 - 1)); } }
    for (let v = 0; v < NV; v++) { for (let u = 0; u < NU; u++) { const a = v * (NU + 1) + u, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, d, b, a, c, d); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const saoNam = (R: number, r: number, n = 4): T.BufferGeometry => { const q: T.Vector2[] = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, l = i % 2 ? r : R; q.push(new T.Vector2(Math.sin(a) * l, Math.cos(a) * l)); } const g = coIdx(new T.ExtrudeGeometry(new T.Shape(q), { depth: R * 0.10, bevelEnabled: true, bevelSize: R * 0.06, bevelThickness: R * 0.10, bevelSegments: 1 })); g.translate(0, 0, -R * 0.05); return g; };
/** Ma trận: +y của hình theo dir, +z theo out. */
const dat = (at: T.Vector3, dir: T.Vector3, out: T.Vector3, s = 1): T.Matrix4 => { const y = dir.clone().normalize(), x = y.clone().cross(out).normalize(), z = x.clone().cross(y); return new T.Matrix4().makeBasis(x, y, z).scale(new V3(s, s, s)).setPosition(at); };

export type Phu = { nhom: T.Object3D[]; dien(dt: number, t: number, ngoi: boolean): void; bo(): void };
/** Dựng món gắn thêm cho bộ `ma`. son: đưa lưới vào chất liệu và nét viền chung. */
export function dungPhu(ma: string, x: Xuong, root: T.Object3D, khung: T.Skeleton, xuong: (n: string) => T.Object3D, son: (m: T.Mesh) => T.Object3D[]): Phu {
    const o = AO[ma] ?? {}, K = new Khuon(x.ten), H = x.ha, nhom: T.Object3D[] = [], quay: ((dt: number, t: number) => void)[] = [], sang = o.sang ?? 0, kim = o.metal ?? o.trim;
    const vai: Nap = (px, _y, _z) => { const t = px > 0 ? "_l" : "_r", k = T.MathUtils.smoothstep(Math.abs(px), 0.05, 0.17); return [["spine_03", 1 - k], ["clavicle" + t, k * 0.62], ["upperarm" + t, k * 0.38]]; }, lung: Nap = () => [["spine_03", 1]], hong: Nap = () => [["pelvis", 1]];
    /** Một vòng cánh quanh vai. Góc a: 0 trước ngực, π sau lưng. */
    const vong = (n: number, tu: number, den: number, hinh: (i: number, k: number) => T.BufferGeometry, a: string, b: string, { r = [0.150, 0.082], y = 1.372, len = -0.55, sangTip = false, kind = CLOTH }: { r?: [number, number] | number[]; y?: number; len?: number; sangTip?: boolean; kind?: number } = {}): void => {
        for (const s of [1, -1]) { for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0.5, g = mix(tu, den, k), S = Math.sin(g) * s, c = Math.cos(g), at = new V3(S * r[0], y - H - 0.014 * Math.abs(c) + 0.006, c * (c < 0 ? r[1] * 1.28 + 0.010 : r[1]) - 0.012), dir = new V3(S, len, c * 0.85), out = new V3(S * 0.75, 1.1, c * 0.75); K.them(hinh(i, k), dat(at, dir, out, len < 0 ? 1.28 : 1.05), a, b, vai, sangTip, kind); } }
    };
    /** Vật quay riêng, không theo xương từng đỉnh. */
    const rieng = (dung: (k: Khuon) => void, cha: T.Object3D, chay: (m: T.Object3D, dt: number, t: number) => void): void => { const q = new Khuon(x.ten); dung(q); const g = q.xong(); g.deleteAttribute("skinIndex"); g.deleteAttribute("skinWeight"); const m = new T.Mesh(g), v = new T.Group(); m.name = "Phu"; v.add(m); cha.add(v); son(m); nhom.push(v); quay.push((dt, t) => { chay(v, dt, t); }); };
    const I = new T.Matrix4(), khong: Nap = () => [["pelvis", 1]], bay = (n: number, R: number, y: number, hinh: () => T.BufferGeometry, a: string, b: string, s = true): void => {
        for (let i = 0; i < n; i++) { rieng((k) => k.them(hinh(), I, a, b, khong, s, GEAR), root, (m, _dt, t) => { const g = t * 0.55 + i / n * Math.PI * 2; m.position.set(Math.sin(g) * R, y - H + 0.10 * Math.sin(t * 0.9 + i * 2.1), Math.cos(g) * R); m.rotation.set(0.3 * Math.sin(t + i), t * 0.9 + i, 0.2); }); }
    };
    /** Treo sau lưng, đứng thẳng, nhìn thấy cả từ sau. */
    const sau = (g: T.BufferGeometry, y: number, z: number, a: string, b: string, xoay = 0, s = true): void => { K.them(g, new T.Matrix4().makeRotationZ(xoay).setPosition(0, y - H, z), a, b, lung, s, GEAR); };
    /** Lông đuôi phủ sau váy, theo xương váy. */
    const JO = [1.020, 0.800, 0.560, 0.310, 0.050], duoi: Nap = (_x, y) => { const Y = tren(y), out: [string, number][] = []; let left = 1; for (let q = 3; q >= 0; q--) { const w = left * T.MathUtils.smoothstep(JO[q] + 0.055 - Y, 0, 0.11); if (w > 0.01) { out.push(["skirt6_" + q, w]); } left -= w; } out.push(["pelvis", left]); return out.sort((m, n) => n[1] - m[1]).slice(0, 4); };
    const tren = (y: number): number => { let a = 0, b = 1.2; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (x.ha > 0 && lui(m) < y) { a = m; } else { b = m; } } return a; }, lui = (y: number): number => (y > 0.95 ? y - H : y * (0.95 - H) / 0.95);
    const phu = o.phu as string | undefined;
    /**
     * Giáp vai của nam: từng phiến cong úp lên đầu vai, xếp lợp xuống cánh tay, mép viền kim loại.
     * n: số phiến, nhon: mép giữa nhọn ra bao nhiêu mét, vut: mép hất lên, rong: to nhỏ.
     */
    const giap = (n: number, a: string, b: string, { nhon = 0, vut = 0, rong = 1, kind = CLOTH, vien = kim, sangVien = false }: { nhon?: number; vut?: number; rong?: number; kind?: number; vien?: string; sangVien?: boolean } = {}): void => {
        for (const s of [1, -1]) {
            const t = s > 0 ? "_l" : "_r", O = x.cho("upperarm" + t), E = x.cho("lowerarm" + t), doc = E.clone().sub(O).normalize(), ngang = new V3(0, 0, 1), len = new V3().crossVectors(ngang, doc).multiplyScalar(s).normalize(); if (len.y < 0) { len.negate(); }
            for (let i = n - 1; i >= 0; i--) {
                const NU = 20, NV = 7, tu = -0.052 + i * 0.030, dai = 0.066 * rong + (i === n - 1 ? 0.010 : 0), R = (0.0640 + 0.0030 * (n - 1 - i)) * Math.sqrt(rong), p: number[] = [], uv: number[] = [], idx: number[] = [], mep: T.Vector3[] = [];
                const cho = (u: number, v: number, out: number): T.Vector3 => { const q = (u * 2 - 1) * 1.45, mui = Math.pow(1 - Math.abs(u * 2 - 1), 1.3) * nhon * v, d = tu + dai * v + mui - 0.022 * Math.pow(Math.abs(u * 2 - 1), 2) * v, no = R + out - (i === 0 ? 0.030 : 0.012) * Math.pow(1 - v, 2) + 0.012 * v * v + vut * v * v * Math.cos(q); return O.clone().addScaledVector(doc, d).addScaledVector(len, Math.cos(q) * no).addScaledVector(ngang, Math.sin(q) * no * 1.04 - 0.004); };
                for (const m of [1, 0]) { for (let v = 0; v <= NV; v++) { for (let u = 0; u <= NU; u++) { const c = cho(u / NU, v / NV, m ? 0.004 : 0); p.push(c.x, c.y, c.z); uv.push(u / NU, v / NV); } } }
                for (const m of [1, 0]) { const o_ = m ? 0 : (NU + 1) * (NV + 1); for (let v = 0; v < NV; v++) { for (let u = 0; u < NU; u++) { const A = o_ + v * (NU + 1) + u, B = A + 1, D = A + NU + 1, F = D + 1; if ((m === 1) === (s > 0)) { idx.push(A, B, F, A, F, D); } else { idx.push(A, F, B, A, D, F); } } } }
                const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
                const nap: Nap = () => [["clavicle" + t, 0.42 - 0.10 * i], ["upperarm" + t, 0.58 + 0.10 * i]]; K.them(g, I, a, b, nap, false, kind);
                for (let v = 0; v <= 6; v++) { mep.push(cho(0, v / 6, 0.003)); } for (let u = 1; u <= 24; u++) { mep.push(cho(u / 24, 1, 0.003)); } for (let v = 5; v >= 0; v--) { mep.push(cho(1, v / 6, 0.003)); }
                K.them(new T.TubeGeometry(new T.CatmullRomCurve3(mep), 54, 0.0036, 6), I, vien, vien, nap, sangVien, GEAR);
            }
            const c = O.clone().addScaledVector(doc, -0.030).addScaledVector(len, 0.0680 * Math.sqrt(rong) + 0.008); K.them(tinhThe(0.0110, 0.0170), dat(c, doc, len), o.gem ?? o.sash, "#ffffff", () => [["clavicle" + t, 0.42], ["upperarm" + t, 0.58]], false, GEAR);
        }
    };
    if (NAM) {
        if (ma === "bach") { giap(2, o.hem, o.main); } else if (ma === "xanh") { giap(2, o.belt, o.main); }
    }
    if (phu === "ngoc") {
        if (NAM) { giap(2, o.belt, o.hem); }
        if (!NAM) { vong(4, 0.55, 2.7, (_i, k) => canh(0.115 + 0.02 * Math.sin(k * 3.1), 0.044, 0.010, 0.10), o.hem, "#c9f5e2", { len: -0.75 }); } if (!NAM) { vong(3, 0.85, 2.4, () => canh(0.078, 0.034, 0.010, 0.05), "#f6fffa", "#8fe0c0", { y: 1.392, r: [0.125, 0.066], len: -0.55 }); }
        bay(3, 0.42, 1.20, () => { const g = new T.TorusGeometry(0.024, 0.009, 8, 20); return g; }, "#6fe6b8", "#d8fff0");
    } else if (phu === "dan") {
        if (NAM) { giap(3, "#7a3f0c", "#e0982c", { nhon: 0.020, vut: 0.012, kind: GEAR }); }
        if (!NAM) { vong(4, 0.65, 2.6, (_i, k) => canh(0.165 - 0.03 * Math.abs(k * 2 - 1), 0.046, 0.010, -0.35, 2), "#c8781a", "#ffe49a", { len: 0.10, sangTip: true, kind: GEAR }); } if (!NAM) { vong(3, 0.9, 2.3, () => canh(0.115, 0.044, 0.010, 0.12), "#8f4d10", kim, { len: -0.62, kind: GEAR }); }
        bay(3, 0.44, 1.18, () => new T.SphereGeometry(0.030, 16, 12), "#ff9a1e", "#ffe9a0");
    } else if (phu === "nguyet") {
        if (NAM) { giap(3, "#3a3f86", "#aeb8ea", { nhon: 0.016, kind: GEAR }); }
        sau(khuyet(0.36, 0.014, -Math.PI * 0.5 - 2.25, -Math.PI * 0.5 + 2.25, 0.085), 1.46, -0.255, "#ffffff", "#b79cff", 0.42);
        if (!NAM) { vong(4, 0.6, 2.6, () => canh(0.120, 0.034, 0.010, 0.05, 1), "#8a6ae0", "#eef0ff", { len: -0.35, kind: GEAR }); } bay(4, 0.46, 1.25, () => tinhThe(0.016, 0.036), "#cdb8ff", "#ffffff");
    } else if (phu === "duong") {
        if (NAM) { giap(3, "#fff6dc", "#f2c24c", { nhon: 0.030, vut: 0.026, rong: 1.10, kind: GEAR }); }
        const V = new T.TorusGeometry(0.335, 0.011, 8, 72);
        rieng((k) => { k.them(V, I, "#ffd668", "#fff4c8", khong, true, GEAR); k.them(new T.TorusGeometry(0.285, 0.005, 6, 64), I, "#ffe9a8", "#ffffff", khong, true, GEAR); for (let i = 0; i < 16; i++) { const g = canh(i % 2 ? 0.075 : 0.140, i % 2 ? 0.014 : 0.020, 0.007, 0, 1); k.them(g, new T.Matrix4().makeRotationZ(i / 16 * Math.PI * 2).multiply(new T.Matrix4().makeTranslation(0, 0.345, 0)), "#f0a83a", "#fff6cc", khong, true, GEAR); } for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.them(new T.SphereGeometry(0.013, 10, 8), new T.Matrix4().makeTranslation(Math.sin(a) * 0.31, Math.cos(a) * 0.31, 0.004), "#ff8a4a", "#ffc08a", khong, true, GEAR); } }, xuong("spine_03"), (m, _dt, t) => { m.rotation.z = t * 0.14; });
        if (!NAM) { vong(5, 0.55, 2.7, (_i, k) => canh(0.185 - 0.03 * Math.abs(k * 2 - 1), 0.036, 0.009, -0.30, 1), "#ffffff", "#ffcf5a", { len: 0.18 }); } if (!NAM) { vong(4, 0.7, 2.5, () => canh(0.125, 0.036, 0.009, 0.05), "#fff8e4", "#f0b23a", { len: -0.45, r: [0.140, 0.076] }); }
        bay(4, 0.48, 1.20, () => tinhThe(0.015, 0.034), "#ffd25a", "#ffffff");
    } else if (phu === "la") {
        if (NAM) { giap(3, "#254a30", "#6fae4c", { nhon: 0.034 }); }
        if (!NAM) { vong(5, 0.55, 2.7, (i) => canh(0.150 + 0.022 * (i % 2), 0.024, 0.006, 0.16, 1), "#3f8f45", "#d8f0a0", { len: -0.30 }); } if (!NAM) { vong(4, 0.75, 2.5, () => canh(0.115, 0.020, 0.006, -0.10, 1), "#5aa84c", "#e6f7b4", { len: 0.12, y: 1.385, r: [0.130, 0.070] }); }
        bay(4, 0.44, 1.10, () => canh(0.070, 0.013, 0.004, 0.25, 1), "#6fbf52", "#d8f0a0", false);
    } else if (phu === "khan") {
        if (NAM) { giap(3, "#2c303c", "#7c869c", { nhon: 0.010, rong: 1.06, kind: GEAR }); }
        const cy = 1.415 - H; for (const [r, d, y, n] of [[0.098, 0.036, 0, 0.16], [0.112, 0.032, -0.036, 0.10]]) { const g = new T.TorusGeometry(r, d, 10, 32); g.rotateX(Math.PI / 2 + n); g.scale(1.12, 0.95, 0.92); K.them(g, new T.Matrix4().makeTranslation(0, cy + y, -0.008), "#b01e30", "#e2495a", lung); }
        if (!NAM) { vong(2, 1.15, 1.95, () => canh(0.120, 0.052, 0.012, 0.15), "#565d70", "#c6cddc", { len: -0.55, kind: GEAR }); } if (!NAM) { vong(2, 1.25, 1.85, () => canh(0.085, 0.040, 0.012, 0.12), "#3a4052", "#a8b0c4", { len: -0.35, y: 1.392, r: [0.135, 0.066], kind: GEAR }); }
    } else if (phu === "sen") {
        if (NAM) { giap(2, o.belt, o.hem, { nhon: 0.024 }); }
        if (!NAM) { vong(5, 0.5, 2.75, () => canh(0.120, 0.042, 0.010, -0.16), "#ffffff", "#ff7eac", { len: -0.42 }); } if (!NAM) { vong(4, 0.7, 2.5, () => canh(0.090, 0.036, 0.010, -0.28), "#fff3f7", "#ff9cc0", { len: 0.02, y: 1.388, r: [0.130, 0.068] }); }
        for (let i = 0; !NAM && i < 11; i++) { const a = Math.PI + (i - 5) * 0.40, S = Math.sin(a), c = Math.cos(a); K.them(canh(0.150, 0.050, 0.008, 0.02), dat(new V3(S * 0.135, 1.075 - H, 0.018 + c * 0.112), new V3(S * 0.55, -1, c * 0.55), new V3(S, 0.5, c)), "#fff0f5", "#f77fa8", hong); }
        if (!NAM) bay(4, 0.44, 1.15, () => canh(0.052, 0.020, 0.005, -0.4), "#ffd6e6", "#ff8fb4");
    } else if (phu === "tuyet") {
        if (NAM) { giap(2, "#4f8cc0", "#dff2ff", { nhon: 0.020, kind: GEAR }); }
        for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, S = Math.sin(a), c = Math.cos(a), r = 0.027 + 0.006 * Math.sin(i * 7.3), ho = T.MathUtils.smoothstep(c, 0.75, 1) * 0.05; K.them(new T.SphereGeometry(r, 9, 7), new T.Matrix4().makeTranslation(S * 0.118, 1.398 - H - ho - 0.012 * c, c * 0.090 - 0.010), "#dfeefa", "#ffffff", vai); K.them(new T.SphereGeometry(r * 0.95, 8, 6), new T.Matrix4().makeTranslation(Math.sin(a + 0.1) * 0.148, 1.368 - H - ho, Math.cos(a + 0.1) * 0.104 - 0.010), "#cfe4f6", "#ffffff", vai); }
        if (!NAM) { vong(4, 1.0, 2.2, (i) => { const g = tinhThe(0.019, 0.066 + 0.024 * (i % 2)); g.translate(0, 0.055, 0); return g; }, "#5fb4ee", "#f2fcff", { len: 0.55, r: [0.165, 0.070], sangTip: true, kind: GEAR }); } bay(5, 0.46, 1.20, () => tinhThe(0.013, 0.030), "#8fdcff", "#ffffff");
    } else if (phu === "vu") {
        if (NAM) { giap(2, "#5a120c", "#d8481c", { nhon: 0.026, vut: 0.020, kind: GEAR }); vong(5, 0.9, 2.3, (_i, k) => canh(0.150 - 0.03 * Math.abs(k * 2 - 1), 0.030, 0.008, -0.28, 1), "#b81e14", "#ffcf4a", { len: 0.10, y: 1.395 }); }
        if (!NAM) { vong(6, 0.5, 2.75, (_i, k) => canh(0.200 - 0.045 * Math.abs(k * 2 - 1), 0.034, 0.008, -0.28, 1), "#b81e14", "#ffcf4a", { len: 0.12 }); } if (!NAM) { vong(5, 0.65, 2.6, () => canh(0.140, 0.034, 0.008, 0.08, 1), "#e0401c", "#ffb23a", { len: -0.40 }); }
        for (let i = 0; i < 5; i++) { const q = i - 2, L = 0.70 - 0.075 * Math.abs(q), g = canh(L, 0.040, 0.006, -0.10, 1), at = new V3(q * 0.032, 1.05 - H, -0.125); K.them(g, dat(at, new V3(q * 0.20, -1, -0.36), new V3(0, 0.36, -1)), "#c8281a", "#ffd24a", duoi); const m = canh(0.075, 0.026, 0.010, 0); K.them(m, dat(at.clone().addScaledVector(new V3(q * 0.20, -1, -0.36).normalize(), L * 0.80).add(new V3(0, 0, -0.052)), new V3(q * 0.20, -1, -0.36), new V3(0, 0.36, -1)), "#ffb02e", "#c8281a", duoi, true, GEAR); }
        bay(3, 0.46, 1.15, () => canh(0.075, 0.016, 0.004, 0.25, 1), "#ff6a2a", "#ffe07a");
    } else if (phu === "sao") {
        if (NAM) { giap(3, "#141a4a", "#4a54c0", { nhon: 0.022, vut: 0.012, kind: GEAR }); }
        for (const s of [1, -1]) { K.them(khuyet(0.075, 0.010, -0.3, 3.44, 0.034), dat(new V3(s * 0.185, 1.395 - H, -0.010), new V3(s * 0.45, 1, 0), new V3(s * 0.2, 0, 1)), "#ffdf80", "#ffffff", vai, true, GEAR); K.them(saoNam(0.034, 0.012), dat(new V3(s * 0.198, 1.425 - H, -0.006), new V3(s * 0.45, 1, 0), new V3(s * 0.2, 0, 1)), "#fff3b8", "#ffffff", vai, true, GEAR); }
        if (!NAM) { vong(4, 0.6, 2.6, () => canh(0.120, 0.038, 0.009, 0.08), "#2a2f7e", "#8a9aff", { len: -0.50 }); } bay(4, 0.50, 1.25, () => saoNam(0.026, 0.009), "#ffe39a", "#ffffff");
    }
    if (K.idx.length) { const m = new T.SkinnedMesh(K.xong(), new T.MeshBasicMaterial()); m.name = "Phu"; root.add(m); m.bind(khung, new T.Matrix4()); nhom.push(m, ...son(m)); }
    if (phu === "duong") { const c = xuong("spine_03"), v = nhom.find((g) => g.parent === c)!, m = x.cho("spine_03"); v.userData.dat = m; }

    /* ---------- ánh sáng theo độ quý ---------- */
    const uniforms = { t: AO_U.uGio, a: AO_U.uSangA, b: AO_U.uSangB, h: { value: 800 }, k: { value: sang } }, chung = { transparent: true, depthWrite: false, uniforms };
    if (sang > 0) {
        const quang = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...chung, vertexShader: "varying vec2 q; void main(){ q=uv*2.-1.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelViewMatrix[1].xyz); c.xy+=position.xy*vec2(1.55,2.15)*s; c.z-=.42*s; gl_Position=projectionMatrix*c; }", fragmentShader: "uniform vec3 a,b; uniform float k,t; varying vec2 q; void main(){ float r=length(q), g=pow(max(0.,1.-r),1.6), an=atan(q.y,q.x), tia=.5+.5*sin(an*9.+t*.35)*sin(an*5.-t*.22); g*=mix(1.,.55+.9*tia,step(2.5,k)*smoothstep(.15,.6,r)); gl_FragColor=vec4(mix(a,b,g*.9),g*(.16+.13*k)*(1.+.08*sin(t*1.9))); #include <colorspace_fragment>\n}".replace("; #include", ";\n#include") }));
        quang.position.y = 1.02 - H; quang.frustumCulled = false; quang.renderOrder = -1; root.add(quang); nhom.push(quang);
        const N = [0, 7, 14, 24, 38][sang], P = new Float32Array(N * 3); for (let i = 0; i < N; i++) { P.set([i * 2.399, 0.28 + 0.20 * ((i * 0.37) % 1), (i * 0.618) % 1], i * 3); }
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3));
        const d = new T.Points(g, new T.ShaderMaterial({ ...chung, vertexShader: "uniform float t,h; varying float v; void main(){ float s=.5+fract(position.x*3.71), f=fract(position.z+t*(.07+.05*s)), a=position.x+t*.3*s, r=position.y*(1.2-.35*f); vec4 p=modelViewMatrix*vec4(sin(a)*r,.05+f*1.45,cos(a)*r,1.); v=sin(f*3.1416)*(.65+.35*sin(t*5.+position.x*7.)); gl_Position=projectionMatrix*p; gl_PointSize=h*projectionMatrix[1][1]*.030*s*length(modelViewMatrix[1].xyz)/-p.z; }", fragmentShader: "uniform vec3 a,b; varying float v; void main(){ vec2 q=abs(gl_PointCoord-.5)*2.; float r=length(q), k=pow(max(0.,1.-r),2.), x=max(0.,1.-r)*smoothstep(.16,.0,min(q.x,q.y)); k=max(k,x*.8); gl_FragColor=vec4(mix(a,b,clamp(k*1.6,0.,1.)),clamp(k*v*1.7,0.,1.));\n#include <colorspace_fragment>\n}" }));
        d.frustumCulled = false; d.renderOrder = 3; d.onBeforeRender = (R) => { uniforms.h.value = R.domElement.height * 0.5; }; root.add(d); nhom.push(d);
    }
    const lungGoc = x.cho("spine_03"), dau = new V3(0, 1.50 - H, -0.27);
    for (const v of nhom) { if (v.parent === xuong("spine_03")) { v.position.copy(dau).sub(lungGoc); const m = new T.Matrix4().makeTranslation(0, 0, 0); void m; const q = xuong("spine_03"); v.userData.goc = q; } }
    return {
        nhom, dien(dt, t, ngoi) { AO_U.uGio.value = t; for (const f of quay) { f(dt, t); } for (const n of nhom) { if (n.userData.ngoiAn) { n.visible = !ngoi; } } },
        bo() { for (const n of nhom) { n.removeFromParent(); n.traverse((q) => { if (q instanceof T.Mesh || q instanceof T.Points) { q.geometry.dispose(); } }); } },
    };
}
