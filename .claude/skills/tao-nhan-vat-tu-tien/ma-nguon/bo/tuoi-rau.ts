import * as T from "three";
import type { DangMat, Khuon } from "./mat-mau";
/** Độ tuổi, râu và tóc bạc. Mọi nét là thiết kế riêng của dự án. */

/** Mức già: âm là trẻ hơn mặc định, 1 là già nhất. */
export const TUOI: Record<string, number> = { thieu: -1, goc: 0, trung: 0.55, lao: 1 };
/** Phần tóc, lông mày và râu đã bạc. */
export const BAC: Record<string, number> = { goc: 0, diem: 0.30, ram: 0.58, trang: 1 };

type Line = number[][];
const noi = (l: Line, x: number): number => { if (x <= l[0][0]) { return l[0][1]; } for (let i = 1; i < l.length; i++) { if (x <= l[i][0]) { const a = l[i - 1], b = l[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } } return l[l.length - 1][1]; };

/** Mi trên sụp dần, đuôi mắt cụp xuống khi già; mắt mở to khi trẻ. */
export function matTheoTuoi(d: DangMat, t: number): DangMat {
    if (t === 0) { return d; }
    if (t < 0) { return { ...d, tren: d.tren * 1.10, duoi: d.duoi * 1.08, trong_: d.trong_ * 1.06, day: d.day * 0.95 }; }
    return { ...d, tren: d.tren * (1 - 0.20 * t), duoi: d.duoi * (1 - 0.10 * t), duoiMat: d.duoiMat - 0.0062 * t, trong_: d.trong_ * (1 - 0.10 * t), mi: d.mi * (1 + 0.4 * t), miCao: d.miCao + 0.6 * t, canh: d.canh - 0.25 * t, long: d.long * (1 - t) };
}
const GIA: Line = [[0, 1.10], [0.012, 1.09], [0.030, 1.075], [0.050, 0.985], [0.075, 0.955], [0.10, 0.985], [0.13, 1]], TRE: Line = [[0, 0.95], [0.030, 1.03], [0.055, 1.05], [0.09, 1.02], [0.13, 1]];
/** Hàm xệ, má hóp khi già; má đầy, cằm ngắn khi trẻ. Cộng lên khuôn mặt đang chọn. */
export function khuonTheoTuoi(k: Khuon, t: number): { ngang: (h: number) => number; cam: number; mat: number[]; moi: number; ma: number; may: number } {
    const them = t < 0 ? TRE : GIA, a = Math.abs(t);
    return { ngang: (h) => noi(k.ngang, h) * (1 + (noi(them, h) - 1) * a), cam: k.cam + (t < 0 ? -0.0060 * a : 0.0045 * a), mat: [k.mat[0] + (t < 0 ? 0.6 * a : 0), k.mat[1] + (t < 0 ? -2.4 * a : 1.0 * a), k.mat[2] * (t < 0 ? 1 + 0.05 * a : 1 - 0.05 * a)], moi: t < 0 ? 0 : -0.22 * a, ma: t < 0 ? 0.06 * a : -0.12 * a, may: t < 0 ? 0.88 : 1 + 0.12 * a };
}

/* ---------- râu ---------- */
type Cho = { p: T.Vector3; n: T.Vector3 };
/** Tìm chỗ trên da theo toạ độ vẽ của khuôn mặt (mm: ngang, cao). Lấy chỗ nằm trước nhất. */
class Da {
    private tam: number[][] = [];
    constructor(private g: T.BufferGeometry) {
        const uv = g.getAttribute("uv"), ix = g.index!;
        for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2), y = Math.min(uv.getY(a), uv.getY(b), uv.getY(c)), Y = Math.max(uv.getY(a), uv.getY(b), uv.getY(c)); if (Y < 1400 || y > 1500 || Y - y > 30 || Math.max(uv.getX(a), uv.getX(b), uv.getX(c)) > 100) { continue; } this.tam.push([a, b, c, uv.getX(a), uv.getY(a), uv.getX(b), uv.getY(b), uv.getX(c), uv.getY(c)]); }
    }
    cho(x: number, y: number): Cho {
        const P = this.g.getAttribute("position"), N = this.g.getAttribute("normal"); let out: Cho | null = null;
        for (let thu = 0; thu < 8 && !out; thu++, x *= 0.96) {
            for (const [a, b, c, ax, ay, bx, by, cx, cy] of this.tam) {
                const D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(D) < 1e-6) { continue; }
                const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / D, v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / D, w = 1 - u - v; if (u < -0.01 || v < -0.01 || w < -0.01) { continue; }
                const z = P.getZ(a) * u + P.getZ(b) * v + P.getZ(c) * w; if (out && out.p.z >= z) { continue; }
                out = { p: new T.Vector3(P.getX(a) * u + P.getX(b) * v + P.getX(c) * w, P.getY(a) * u + P.getY(b) * v + P.getY(c) * w, z), n: new T.Vector3(N.getX(a) * u + N.getX(b) * v + N.getX(c) * w, N.getY(a) * u + N.getY(b) * v + N.getY(c) * w, N.getZ(a) * u + N.getZ(b) * v + N.getZ(c) * w).normalize() };
            }
        }
        return out ?? { p: new T.Vector3(), n: new T.Vector3(0, 0, 1) };
    }
}
/** Gom các lọn râu thành một lưới. Mỗi lọn là một dải dẹt, thuôn nhọn ở ngọn. Màu mang: ngang lọn, dọc lọn, số riêng của lọn. */
class Lon {
    p: number[] = []; n: number[] = []; uv: number[] = []; c: number[] = []; goc: number[] = []; ix: number[] = []; so = 0;
    them(duong: T.Vector3[], ra: T.Vector3[], rong: number, dayLop: number, spot: number[], goc: T.Vector3, tu = 0.62, dinh = 0.30): void {
        const M = 8, L = duong.length, dau = this.p.length / 3, hat = (this.so++ * 0.381966) % 1, t = new T.Vector3(), b = new T.Vector3(), o = new T.Vector3(), q = new T.Vector3();
        for (let i = 0; i < L; i++) {
            const k = i / (L - 1), w = rong * (k < dinh ? tu + (1 - tu) * Math.sin(k / dinh * Math.PI / 2) : Math.pow(Math.max(0, Math.cos((k - dinh) / (1 - dinh) * Math.PI / 2)), 0.85));
            t.copy(duong[Math.min(L - 1, i + 1)]).sub(duong[Math.max(0, i - 1)]).normalize(); o.copy(ra[i]).addScaledVector(t, -ra[i].dot(t)).normalize(); b.crossVectors(t, o);
            for (let m = 0; m < M; m++) {
                const a = m / M * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); q.copy(duong[i]).addScaledVector(b, x * w).addScaledVector(o, y * w * dayLop); this.p.push(q.x, q.y, q.z);
                q.copy(b).multiplyScalar(x * 0.55).addScaledVector(o, y / Math.max(0.3, dayLop) * 0.5 + 0.35).normalize(); this.n.push(q.x, q.y, q.z);
                this.uv.push(spot[0], spot[1]); this.c.push(x * 0.5 + 0.5, k, hat, 0.86); this.goc.push(goc.x, goc.y, goc.z);
                if (i > 0) { const A = dau + (i - 1) * M + m, B = dau + (i - 1) * M + (m + 1) % M; this.ix.push(A, B + M, B, A, A + M, B + M); }
            }
        }
    }
    xong(tam: T.Vector3): T.BufferGeometry {
        const g = new T.BufferGeometry(), p = this.p.map((v, i) => v - [tam.x, tam.y, tam.z][i % 3]), goc = this.goc.map((v, i) => v - [tam.x, tam.y, tam.z][i % 3]);
        g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(this.uv, 2)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 4)); g.setAttribute("aGoc", new T.Float32BufferAttribute(goc, 3)); g.setIndex(this.ix); return g;
    }
}
export const RAU = ["khong", "lun", "ria", "de", "chom", "quai", "tien"];
export type Bo = { nhom: T.Group; dien(dt: number, t: number): void; bo(): void };
/**
 * Dựng râu lên khuôn mặt đang có. dau: xương đầu, nghich: ma trận nghịch của xương đầu ở thế dựng, son: sơn và kẻ viền một lưới.
 * lech: miệng dời lên xuống (mm).
 */
export function dungRau(kieu: string, da: T.BufferGeometry, dau: T.Object3D, nghich: T.Matrix4, lech: number, son: (m: T.Mesh) => void): Bo | null {
    if (kieu === "khong" || kieu === "lun" || !RAU.includes(kieu)) { return null; }
    const D = new Da(da), ngan = new Lon(), dai = new Lon(), mm = 0.001, nhom = new T.Group(); nhom.name = "RauNhom"; nhom.matrixAutoUpdate = false; nhom.matrix.copy(nghich); dau.add(nhom);
    const cong = (P: T.Vector3[], n: number): T.Vector3[] => new T.CatmullRomCurve3(P, false, "centripetal").getPoints(n);
    /** Lọn nằm sát da, đi qua các điểm [ngang, cao, nhấc khỏi da] tính bằng mm. */
    const sat = (diem: number[][], rong: number, lop = 0.42, n = 9): void => {
        const C = diem.map(([x, y]) => D.cho(x, y)), P = cong(C.map((c, i) => c.p.clone().addScaledVector(c.n, diem[i][2] * mm)), n), ra = P.map((_, i) => { const s = i / n * (C.length - 1), a = Math.min(C.length - 2, Math.floor(s)); return C[a].n.clone().lerp(C[a + 1].n, s - a).normalize(); });
        ngan.them(P, ra, rong * mm, lop, diem[0], C[0].p);
    };
    /** Lọn buông: mọc ở (x, y), nhô ra trước rồi rủ xuống dài L, ngọn lệch dx, dz. */
    const buong = (vao: Lon, x: number, y: number, L: number, rong: number, { dx = 0, dz = 0, nho = 5, luon = 0, pha = 0, lop = 0.5, n = 12, tu = 0.62, dinh = 0.30 }: { dx?: number; dz?: number; nho?: number; luon?: number; pha?: number; lop?: number; n?: number; tu?: number; dinh?: number } = {}): void => {
        const c = D.cho(x, y), P: T.Vector3[] = []; for (const k of [0, 0.12, 0.35, 0.65, 1]) { const e = 1 - Math.pow(1 - k, 2); P.push(c.p.clone().add(new T.Vector3(dx * Math.pow(k, 1.2) + luon * Math.sin(k * 5.2 + pha) * k, -L * k, 0).multiplyScalar(mm)).addScaledVector(c.n.clone().setY(c.n.y * 0.3), nho * mm * Math.min(1, e * 1.8)).add(new T.Vector3(0, 0, dz * k * mm))); }
        P[0].addScaledVector(c.n, -1.2 * mm); const Q = cong(P, n), huong = new T.Vector3(c.n.x, Math.max(0, c.n.y), Math.max(0.35, c.n.z)).normalize(); vao.them(Q, Q.map(() => huong), rong * mm, lop, [x, y], c.p, tu, dinh);
    };
    const M = lech, hai = (f: (s: number) => void): void => { f(1); f(-1); };
    /** Ria mép. rong: ngọn vươn ra, xuoi: ngọn chúc xuống. */
    const ria = (vuon: number, xuoi: number, day = 1): void => hai((s) => {
        sat([[s * 12.5, 1447.0 + M, 0], [s * (16 + vuon * 0.4), 1443.5 - xuoi * 0.3 + M, 1.4], [s * (20 + vuon), 1437.5 - xuoi + M, 1.6]], 2.2 * day);
        sat([[s * 7.5, 1448.2 + M, 0], [s * (13.5 + vuon * 0.35), 1444.0 - xuoi * 0.18 + M, 2.0], [s * (21 + vuon * 0.8), 1437.0 - xuoi * 0.8 + M, 2.2]], 2.7 * day);
        sat([[s * 1.6, 1447.4 + M, 0], [s * 8.0, 1443.8 + M, 2.4], [s * (17 + vuon * 0.5), 1438.6 - xuoi * 0.6 + M, 2.6]], 2.8 * day);
    });
    /** Râu quai nón: ba hàng lọn ngắn chồng nhau từ tóc mai xuống cằm. */
    const quai = (dai_: number): void => {
        const HAM: Line = [[0, 1411], [12, 1412], [22, 1415], [32, 1421], [41, 1429], [48, 1440], [53, 1452], [56.5, 1466], [58, 1480]];
        for (let h = 1; h >= 0; h--) { for (let i = 0; i < 8; i++) { hai((s) => {
            const X = i * 7.4 + (h ? 3.7 : 0); if (X > 56 || (X === 0 && s < 0)) { return; } const y0 = noi(HAM, X), len = X > 38 ? 1 - (X - 38) / 34 : 1, y = y0 + 2 + h * 7.5 * (0.5 + 0.5 * len);
            if (y0 > 1424) { sat([[s * (X + 0.5), y + 7, -0.4], [s * (X - 0.6), y, 1.7], [s * (X - 3.6 * len), Math.max(1409, y - 9 - 5 * len), 2.0 + 1.6 * len]], 5.0 * (0.62 + 0.38 * len), 0.26, 8); } else { buong(ngan, s * X, Math.max(1409.5, y), (dai_ + (h === 0 ? 3 : 0)) * (1 - X / 90), 4.9, { dx: -s * X * 0.22, nho: 3.4 + h * 1.4, dz: 1, lop: 0.34, n: 8, tu: 0.8 }); }
        }); } }
        hai((s) => { sat([[s * 19, 1441 + M, 0], [s * 21.5, 1433 + M, 2.2], [s * 21, 1423, 2.6]], 3.1); sat([[s * 25, 1436, 0], [s * 27, 1429, 2.2], [s * 25, 1420, 2.8]], 3.3); });
    };
    if (kieu === "ria") { ria(5, 2); }
    if (kieu === "de") {
        ria(2, 0.5, 0.82);
        for (const [x, y, L] of [[-13, 1416, 17], [13, 1416, 17], [-8.5, 1419, 24], [8.5, 1419, 24], [-4.5, 1415, 29], [4.5, 1415, 29], [0, 1420, 31]]) { buong(ngan, x, y, L, 3.4, { dx: -x * 0.62, nho: 5.0 - Math.abs(x) * 0.12, n: 9 }); }
        buong(ngan, 0, 1427.5 + M, 7, 2.0, { nho: 1.8, n: 6 });
    }
    if (kieu === "chom") {
        hai((s) => { sat([[s * 2.0, 1447.6 + M, 0], [s * 9, 1444.4 + M, 2.2], [s * 17, 1439.5 + M, 2.4]], 2.4); buong(dai, s * 13.5, 1444.5 + M, 78, 2.5, { dx: s * 12, dz: -2, nho: 4.2, luon: 2.4, pha: s, n: 14, dinh: 0.22 }); buong(dai, s * 10.5, 1445.5 + M, 66, 2.1, { dx: s * 13, dz: -1, nho: 5.2, luon: 2.0, pha: s + 1, n: 14, dinh: 0.22 }); });
        for (const [x, y, L] of [[-8, 1414, 78], [8, 1414, 78], [-4.2, 1417, 98], [4.2, 1417, 98], [0, 1415, 112]]) { buong(dai, x, y, L, 3.3, { dx: -x * 0.75 + 2.0, nho: 6.0 - Math.abs(x) * 0.2, luon: 3.0, pha: x * 0.12, dz: 1, n: 16, dinh: 0.24 }); }
    }
    if (kieu === "quai") { ria(3, 4, 1.05); quai(15); buong(ngan, 0, 1427.5 + M, 8, 2.4, { nho: 1.8, n: 6 }); }
    if (kieu === "tien") {
        quai(17); buong(ngan, 0, 1427.5 + M, 9, 2.4, { nho: 1.8, n: 6 });
        for (const [x, y, L, w] of [[-27, 1419, 62, 4.6], [27, 1419, 62, 4.6], [-21, 1416, 88, 5.4], [21, 1416, 88, 5.4], [-14, 1413, 116, 6.0], [14, 1413, 116, 6.0], [-7, 1412, 140, 6.2], [7, 1412, 140, 6.2], [0, 1411, 158, 6.4], [-17, 1421, 72, 4.6], [17, 1421, 72, 4.6], [-9.5, 1419, 104, 5.0], [9.5, 1419, 104, 5.0], [-2.5, 1418, 126, 5.0], [4, 1420, 92, 4.4]]) { buong(dai, x, y, L, w, { dx: -x * 0.62 + 2.5, nho: y > 1416 ? 9 : 5.5, luon: 3.2, pha: x * 0.09, dz: y > 1416 ? 3 : 0, n: 16, dinh: 0.32, lop: 0.42 }); }
        hai((s) => { sat([[s * 2.0, 1447.8 + M, 0], [s * 9, 1444.4 + M, 2.6], [s * 18, 1438.5 + M, 3.0]], 3.0); buong(dai, s * 13, 1445 + M, 74, 3.2, { dx: s * 9, nho: 6.2, luon: 2.4, pha: s, n: 14, dinh: 0.22 }); buong(dai, s * 9, 1446 + M, 60, 2.8, { dx: s * 13, nho: 7.0, luon: 2.0, pha: s + 1, n: 14, dinh: 0.22 }); });
    }
    const luoi: T.Mesh[] = [], O = new T.Vector3(), them = (l: Lon, cha: T.Object3D, tam: T.Vector3): void => { if (l.p.length === 0) { return; } const m = new T.Mesh(l.xong(tam)); m.name = "Rau"; cha.add(m); son(m); luoi.push(m); };
    them(ngan, nhom, O); const chot = D.cho(0, 1418).p, truc = new T.Group(); truc.position.copy(chot).z -= 0.012; nhom.add(truc); them(dai, truc, truc.position);
    // Râu dài rủ theo sức nặng, đi sau cái đầu một nhịp, không ngả vào ngực.
    let a = 0, b = 0, va = 0, vb = 0, dauTien = true; const q = new T.Quaternion(), xuong = new T.Vector3();
    return {
        nhom,
        dien(dt: number, t: number): void {
            if (dai.p.length === 0) { return; } nhom.getWorldQuaternion(q).invert(); xuong.set(0, -1, 0).applyQuaternion(q);
            const A = T.MathUtils.clamp(-Math.atan2(xuong.z, -xuong.y) * 0.75, -0.62, 0.22) - 0.05 + 0.025 * Math.sin(t * 1.3), B = T.MathUtils.clamp(Math.atan2(xuong.x, -xuong.y) * 0.8, -0.4, 0.4) + 0.030 * Math.sin(t * 0.9 + 1);
            if (dauTien) { a = A; b = B; dauTien = false; } const h = Math.min(dt, 0.05), n = Math.max(1, Math.ceil(h / 0.012)), d = h / n; for (let i = 0; i < n; i++) { va += ((A - a) * 70 - va * 9) * d; vb += ((B - b) * 70 - vb * 9) * d; a += va * d; b += vb * d; }
            truc.rotation.set(a, 0, b);
        },
        bo(): void { nhom.removeFromParent(); for (const m of luoi) { m.geometry.dispose(); } },
    };
}
