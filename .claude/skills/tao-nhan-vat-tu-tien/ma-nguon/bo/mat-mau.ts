import { MathUtils } from "three";
type Line = number[][];
/**
 * Dáng mắt chọn sẵn. Mọi dáng nắn từ một bộ đường mắt gốc, nên vẫn chớp mắt và quay nghiêng được.
 * ngoai/trong: bề ngang nửa ngoài, nửa trong. tren/duoi: độ mở mi trên, mi dưới. dinh: đỉnh mi trên lệch ra ngoài. duoiMat: đuôi mắt nhấc lên (âm là cụp).
 * khoe: khoé trong nhấc lên (âm là chúc xuống). tran: mi trên bị cắt phẳng ở độ cao này. bong: mi dưới cong ngược lên. day: độ dày hàng mi. canh: đuôi mi kéo dài.
 * trong_: cỡ tròng, trongY: tròng dời lên xuống. mi: độ đậm nếp mí, miCao: nếp mí nhấc lên. hong: phấn đỏ ở đuôi mắt. long: mi dưới.
 */
export type DangMat = { ngoai: number; trong: number; tren: number; duoi: number; dinh: number; duoiMat: number; khoe: number; tran: number; bong: number; day: number; canh: number; trong_: number; trongY: number; mi: number; miCao: number; hong: number; long: number };
const G: DangMat = { ngoai: 1, trong: 1, tren: 1, duoi: 1, dinh: 0, duoiMat: 0, khoe: 0, tran: 99, bong: 0, day: 1, canh: 0, trong_: 1, trongY: 0, mi: 1, miCao: 0, hong: 0, long: 1 };
const m = (o: Partial<DangMat>): DangMat => ({ ...G, ...o });
export const KIEU_MAT: Record<string, Record<string, DangMat>> = {
    nu: {
        goc: G,
        phuong: m({ ngoai: 1.22, trong: 1.12, tren: 0.66, duoi: 0.62, dinh: 0.25, duoiMat: 0.0085, khoe: -0.006, day: 1.15, canh: 0.55, trong_: 0.80, trongY: -0.6, miCao: -0.5, hong: 0.55, long: 0 }),
        tron: m({ ngoai: 0.96, trong: 1.0, tren: 1.36, duoi: 1.20, dinh: -0.05, duoiMat: -0.0075, day: 0.95, canh: -0.35, trong_: 1.20, trongY: 0.6, miCao: 1.0 }),
        dao: m({ ngoai: 1.10, trong: 1.05, tren: 1.10, duoi: 0.80, duoiMat: -0.0060, khoe: -0.004, bong: 2.6, day: 0.85, trong_: 1.0, trongY: 1.4, miCao: 1.2, hong: 1.0, long: 0 }),
        ho: m({ ngoai: 1.16, trong: 1.10, tren: 0.92, duoi: 0.74, dinh: 0.45, duoiMat: 0.0105, khoe: -0.016, day: 1.5, canh: 1.0, trong_: 0.88, mi: 0.6, hong: 0.35, long: 0 }),
        lanh: m({ ngoai: 1.12, trong: 1.08, tren: 1, duoi: 0.80, duoiMat: -0.0035, tran: 2.6, day: 1.2, canh: 0.35, trong_: 0.86, trongY: -0.4, miCao: 2.6, mi: 1.3, long: 0 }),
        cup: m({ ngoai: 1.08, trong: 0.98, tren: 1.08, duoi: 1.0, dinh: -0.28, duoiMat: -0.0165, khoe: 0.008, day: 0.9, canh: -0.2, trong_: 1.06, miCao: 0.6 }),
    },
    nam: {
        goc: G,
        phuong: m({ ngoai: 1.24, trong: 1.14, tren: 0.66, duoi: 0.66, dinh: 0.25, duoiMat: 0.0075, khoe: -0.007, day: 1.1, canh: 0.6, trong_: 0.80, trongY: -0.4, miCao: -0.4, hong: 0.35 }),
        tron: m({ ngoai: 0.98, trong: 1.02, tren: 1.62, duoi: 1.32, dinh: -0.05, duoiMat: -0.0065, day: 1.0, canh: -0.35, trong_: 1.20, trongY: 0.8, miCao: 1.0 }),
        dao: m({ ngoai: 1.18, trong: 1.10, tren: 1.42, duoi: 0.86, duoiMat: -0.0070, khoe: -0.006, bong: 2.8, day: 0.8, trong_: 1.04, trongY: 1.8, miCao: 1.6, hong: 1.0 }),
        ho: m({ ngoai: 1.16, trong: 1.12, tren: 1.08, duoi: 0.78, dinh: 0.45, duoiMat: 0.0115, khoe: -0.016, day: 1.5, canh: 0.9, trong_: 0.90, mi: 0.6 }),
        lanh: m({ ngoai: 1.12, trong: 1.10, tren: 1.2, duoi: 0.86, duoiMat: -0.0045, tran: 1.8, day: 1.35, canh: 0.2, trong_: 0.84, trongY: -0.6, miCao: 2.6, mi: 1.3 }),
        cup: m({ ngoai: 1.10, trong: 1.0, tren: 1.30, duoi: 1.08, dinh: -0.28, duoiMat: -0.0165, khoe: 0.008, day: 0.95, canh: -0.45, trong_: 1.04, miCao: 0.6 }),
    },
};
/** Độ cao mi trên gốc ở vị trí x. */
function mi(l: Line, x: number): number { if (x <= l[0][0]) { return l[0][1]; } for (let i = 1; i < l.length; i++) { if (x <= l[i][0]) { const a = l[i - 1], b = l[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } } return l[l.length - 1][1]; }
function nan(d: DangMat, x: number, y: number): [number, number] {
    const X = x * (x > 0 ? d.ngoai : d.trong); let Y = y > 0 ? y * d.tren * (1 + d.dinh * x / 15) : y * d.duoi + d.bong * MathUtils.smoothstep(-y, 2, 11);
    if (d.tran < 90) { const k = 1.2, h = Math.max(0, k - Math.abs(Y - d.tran)) / k; Y = Math.min(Y, d.tran) - h * h * k * 0.25; }
    return [X, Y + (X > 0 ? d.duoiMat : d.khoe) * X * X];
}
/** Nắn một đường mắt. noi: điểm nằm trên mi (hàng mi, nếp mí) đi theo mi trên, nhân độ dày; không thì nắn thẳng. */
export function nanDuong(line: Line, lid: Line, d: DangMat, noi: "mi" | "nep" | ""): Line {
    if (d === G) { return line; }
    return line.map(([x, y]) => {
        const l = mi(lid, x), ra = Math.max(0, x - 19.7) * d.canh;
        if (noi === "" || (noi === "mi" && y < l - 0.01 && x > 0)) { const q = nan(d, x, y); return [q[0] + ra, q[1] + ra * 0.55]; }
        const q = nan(d, x, l); return [q[0] + ra, q[1] + (y - l) * (noi === "mi" ? d.day : 1) + (noi === "nep" ? d.miCao : 0) + ra * 0.55];
    });
}

/**
 * Khuôn mặt chọn sẵn: xương hàm và cằm (nắn lưới), chỗ đặt mắt, lông mày, mũi, miệng.
 * ngang: [cao từ cằm (m), nhân bề ngang]. cam: cằm dài thêm (m). mat: [dời ngang, dời dọc, cỡ]. may: đường lông mày, mayDay: độ dày đầu, giữa, đuôi. mui: [ngang, dọc, dời]. moi: [ngang, dày, đậm thêm]. ma: phấn mí. phan: má hồng dưới mắt.
 */
export type Khuon = { ngang: Line; cam: number; mat: number[]; may: Line | null; mayDay: number[] | null; mui: number[]; mieng: Line | null; moi: number[]; ma: number; phan?: number };
const K: Khuon = { ngang: [[0, 1], [0.13, 1]], cam: 0, mat: [0, 0, 1], may: null, mayDay: null, mui: [1, 1, 0], mieng: null, moi: [1, 1, 0], ma: 0 };
const k = (o: Partial<Khuon>): Khuon => ({ ...K, ...o });
/** Lông mày: ngang phẳng, lá liễu cong mảnh, kiếm xếch, ngài ngắn dày, cụp hiền, gãy góc. */
const MAY: Record<string, Line> = {
    ngang: [[15, 1510.6], [20, 1511.6], [25, 1512.0], [31, 1512.4], [37, 1512.8], [43, 1513.1], [49, 1513.1], [54, 1512.4], [59, 1510.9], [63, 1509.0]],
    lieu: [[15, 1508.0], [20, 1511.0], [25.5, 1513.6], [31, 1516.0], [37, 1517.8], [43, 1518.6], [49, 1518.2], [55, 1516.0], [60, 1512.6], [64, 1508.4]],
    kiem: [[12.5, 1501.4], [18, 1503.8], [24, 1506.6], [30, 1509.4], [36, 1512.2], [43, 1515.4], [50, 1518.0], [56, 1519.6], [61, 1519.4], [66, 1517.0]],
    ngai: [[19, 1511.8], [23, 1513.8], [27, 1515.2], [31, 1516.2], [35, 1516.6], [39, 1516.6], [43, 1516.0], [47, 1514.8], [50, 1513.2], [53, 1511.0]],
    cup: [[15, 1517.2], [20, 1518.0], [25.5, 1517.8], [31, 1517.2], [37, 1516.2], [43, 1514.6], [49, 1512.4], [54.5, 1509.8], [59, 1507.2], [62.5, 1504.8]],
    gay: [[13.5, 1505.6], [18.5, 1507.8], [24, 1510.2], [30, 1512.8], [36, 1515.4], [42, 1517.8], [47, 1519.0], [52, 1517.4], [57.5, 1513.6], [63, 1509.0]],
};
const MIENG: Record<string, Line> = {
    nho: [[0.8, 1434.2], [2.4, 1434.0], [4.0, 1434.1], [6.0, 1434.6], [8.2, 1435.5]],
    cuoi: [[1.0, 1432.6], [4.2, 1432.8], [7.6, 1433.8], [11.0, 1435.6], [14.2, 1438.4]],
    thang: [[1.0, 1434.2], [4.4, 1434.2], [7.8, 1434.1], [11.2, 1433.9], [14.6, 1433.5]],
    nghiem: [[1.0, 1435.0], [4.0, 1434.7], [7.0, 1434.0], [10.0, 1432.9], [12.8, 1431.4]],
    meo: [[0.6, 1435.4], [2.8, 1433.6], [5.6, 1432.9], [8.6, 1433.8], [10.8, 1436.2]],
};
export const KHUON: Record<string, Record<string, Khuon>> = {
    nu: {
        goc: K,
        tron: k({ ngang: [[0, 1.65], [0.012, 1.42], [0.03, 1.19], [0.055, 1.11], [0.09, 1.04], [0.13, 1]], cam: -0.0120, mat: [1.6, -3.4, 1.04], may: MAY.ngai, mayDay: [3.4, 4.6, 2.0], mui: [0.8, 0.66, -2], mieng: MIENG.meo, moi: [0.72, 0.9, 0], ma: 0, phan: 0.55 }),
        vline: k({ ngang: [[0, 0.55], [0.012, 0.62], [0.03, 0.77], [0.055, 0.92], [0.09, 1.01], [0.13, 1]], cam: 0.0080, mat: [0, 1, 1.02], may: MAY.gay, mayDay: [1.4, 3.4, 0.3], mui: [0.9, 1.15, 0], mieng: MIENG.cuoi, moi: [1.12, 1.05, 0.15], ma: -0.1 }),
        ngoc: k({ ngang: [[0, 1.25], [0.012, 1.10], [0.03, 0.93], [0.055, 0.90], [0.09, 0.95], [0.13, 1]], cam: 0.0125, mat: [-1.4, 2.4, 0.96], may: MAY.lieu, mayDay: [0.8, 2.3, 0.2], mui: [0.9, 1.35, 0], mieng: MIENG.nho, moi: [0.86, 1.15, 0.2], ma: 0 }),
        hien: k({ ngang: [[0, 1.5], [0.012, 1.3], [0.03, 1.12], [0.055, 1.05], [0.13, 1]], cam: -0.0050, mat: [1.0, 0, 1], may: MAY.cup, mayDay: [2.6, 3.0, 0.4], mui: [0.85, 0.85, -1], mieng: MIENG.cuoi, moi: [0.95, 0.8, -0.35], ma: 0.05, phan: 0.45 }),
        sac: k({ ngang: [[0, 1.7], [0.012, 1.42], [0.03, 1.10], [0.055, 0.95], [0.09, 0.96], [0.13, 1]], cam: 0.0090, mat: [-1.0, 1, 0.98], may: MAY.kiem, mayDay: [2.4, 4.4, 0.4], mui: [1.0, 1.3, 0], mieng: MIENG.nghiem, moi: [1.1, 0.95, 0.25], ma: -0.3 }),
    },
    nam: {
        goc: K,
        tron: k({ ngang: [[0, 1.5], [0.012, 1.32], [0.03, 1.16], [0.055, 1.10], [0.09, 1.04], [0.13, 1]], cam: -0.0120, mat: [1.6, -3.0, 1.06], may: MAY.ngai, mayDay: [4.6, 6.6, 3.0], mui: [0.85, 0.7, -2], mieng: MIENG.meo, moi: [0.75, 0.9, 0], ma: 0, phan: 0.22 }),
        vuong: k({ ngang: [[0, 2.4], [0.010, 1.95], [0.022, 1.52], [0.035, 1.28], [0.055, 1.11], [0.09, 1.0], [0.13, 1]], cam: 0.0050, mat: [-0.6, 1.5, 0.96], may: MAY.ngang, mayDay: [5.6, 7.6, 2.4], mui: [1.35, 1.35, 0], mieng: MIENG.thang, moi: [1.2, 0.9, 0], ma: -0.1 }),
        ngoc: k({ ngang: [[0, 0.62], [0.012, 0.68], [0.03, 0.80], [0.055, 0.90], [0.09, 0.98], [0.13, 1]], cam: 0.0120, mat: [-0.6, 2, 0.98], may: MAY.lieu, mayDay: [1.4, 3.2, 0.3], mui: [0.9, 1.35, 0], mieng: MIENG.cuoi, moi: [0.95, 1.1, 0.2], ma: 0 }),
        hien: k({ ngang: [[0, 1.5], [0.012, 1.3], [0.03, 1.12], [0.055, 1.05], [0.13, 1]], cam: -0.0050, mat: [1.0, 0, 1.02], may: MAY.cup, mayDay: [4.0, 4.8, 0.8], mui: [0.9, 0.9, -1], mieng: MIENG.cuoi, moi: [1, 0.9, 0], ma: 0.15 }),
        sac: k({ ngang: [[0, 0.80], [0.012, 0.95], [0.03, 1.04], [0.055, 0.93], [0.09, 0.96], [0.13, 1]], cam: 0.0110, mat: [-1.2, 0.5, 0.98], may: MAY.kiem, mayDay: [3.4, 7.4, 0.8], mui: [1.1, 1.45, 0], mieng: MIENG.nghiem, moi: [1.1, 0.8, -0.1], ma: -0.1 }),
    },
};
export function noiSuy(l: Line, x: number): number { return mi(l, x); }
