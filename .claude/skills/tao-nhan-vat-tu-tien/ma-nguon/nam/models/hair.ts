import { Color, Vector3 } from "three";
import { task } from "clay";
import { HAIR, tone } from "../src/player/toon";
import { Field, curve, melt, slope, table } from "./form";
import { Figure, figureOf } from "./figure";
import { skull } from "./head";
import { Load, quick } from "./kit";
import { Chain, HEAD, Rig } from "./rig";
import { Sculpt, Stamp, clamp, mix, smoothstep } from "./sculpt";

/**
 * Her hair: a fringe, a long lock before each ear, and a curtain down her back that comes apart into nine points, blue on its inner side.
 *
 * Everything here is given at the size it is drawn, in metres, and only made smaller at the very end, because the head bone enlarges it again (`HEAD` in
 * rig.ts). Lines traced from the front are `[across, down]` in pixels of `1-bust-turnaround.png`, across from her middle to her left; lines traced from
 * behind are pixels of `7-back.png`. The colours are in src/player/paint/hair.ts, which also says what the numbers mean that are left for it in the uv and
 * the vertex colours.
 */

/** Thân người đã mặc áo: vải căng qua ngực chứ không lõm theo người. Tóc mai nằm trên mặt này. */
export function dressed(fig: Figure, grow: number): Field {
    return (x, y, z) => { const ax = Math.max(0, Math.abs(x) - 0.030), dy = y - 1.275, dz = z - 0.046; return melt(fig.body(x, y, z), Math.sqrt(ax * ax + 0.8 * dy * dy + dz * dz) - 0.0420, 0.050) - grow; };
}

/** Where the head bone stands: her hair grows and shrinks about this point. */
const HUB = new Vector3(0, 1.446, -0.006);
export function toModel(p: Vector3): Vector3 { return p.clone().sub(HUB).divideScalar(HEAD).add(HUB); }

/* ---------- the shape her hair lies on ---------- */

const MID = new Vector3(0, 1.565, 0), DEG = Math.PI / 180;
/** Rows of height and reach in millimetres, as the outline of a drawing gives them, made into reach by the angle from straight up. */
function outline(rows: number[][]): (angle: number) => number {
    return quick(rows.map(([y, r]) => { const h = y / 1000 - MID.y; return [Math.atan2(r / 1000, h) / DEG, Math.hypot(r / 1000, h)]; }), 1);
}
const TO_SIDE = outline([[1700, 0], [1699, 18], [1695, 36], [1687, 53], [1679, 64], [1667, 76], [1654, 85], [1642, 91.3], [1630, 96], [1618, 99.3], [1606, 101.7], [1594, 103.2], [1570, 104.2], [1546, 104.6], [1498, 106]]);
const TO_FRONT = outline([[1700, 0], [1697, 20], [1691, 45], [1683, 65], [1675, 80], [1667, 90.5], [1654, 101], [1642, 109], [1630, 115.3], [1618, 119.6], [1606, 122.6], [1594, 124.7], [1580, 125.3], [1570, 124.6], [1558, 122], [1546, 117], [1535, 109], [1525, 100], [1500, 88]]);
const TO_BACK = outline([[1700, 0], [1698.5, 14], [1695, 34], [1687, 55], [1679, 68], [1667, 81], [1654, 90], [1642, 97], [1630, 102.5], [1618, 106.5], [1606, 109], [1594, 110.6], [1570, 111.3], [1546, 111], [1500, 111.5]]);
/** Her hair never lies closer to her skull than this. */
const CLEAR = 0.0065;
/** The drawings are measured to the outside of their ink. */
const INK = 0.0012;
const TURNS = 48, FALLS = 26, FALL = 5;
/** How far out her skull reaches, all round. It takes a while to find, so it is looked up. */
const bone = new Float32Array((TURNS + 1) * (FALLS + 1));
function measureSkull(): void {
    const d = new Vector3();
    for (let j = 0; j <= FALLS; j++) {
        for (let i = 0; i <= TURNS; i++) {
            const a = i / TURNS * Math.PI * 2, f = j * FALL * DEG;
            d.set(Math.sin(f) * Math.sin(a), Math.cos(f), Math.sin(f) * Math.cos(a));
            let lo = 0.03, hi = 0.16;
            for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2, p = toModel(d.clone().multiplyScalar(m).add(MID)); if (skull(p.x, p.y, p.z) < 0) { lo = m; } else { hi = m; } }
            // Her ears stand out of her hair. The rest of her skull lies well inside the drawn outline.
            bone[j * (TURNS + 1) + i] = Math.abs(d.x) > 0.85 && Math.abs(d.y) < 0.55 ? Math.min(lo, TO_SIDE(j * FALL) - 0.018) : lo;
        }
    }
}
function skullReach(d: Vector3): number {
    const a = Math.atan2(d.x, d.z) / (Math.PI * 2), x = (a < 0 ? a + 1 : a) * TURNS, y = clamp(Math.acos(clamp(d.y, -1, 1)) / DEG / FALL, 0, FALLS - 0.001), i = Math.min(TURNS - 1, Math.floor(x)), j = Math.floor(y), w = TURNS + 1;
    return mix(mix(bone[j * w + i], bone[j * w + i + 1], x - i), mix(bone[(j + 1) * w + i], bone[(j + 1) * w + i + 1], x - i), y - j);
}
/** The larger of two, without a crease between them. */
function larger(a: number, b: number): number { const k = 0.005, h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k * 0.25; }
/** Eases the ridge that a cut sharper than an ellipse would have where it crosses the axis. */
function eased(v: number, k: number): number { return (Math.sqrt(v * v + k * k) - k) / (Math.sqrt(1 + k * k) - k); }
/** How far from MID her hair lies in a direction. */
function reach(d: Vector3): number {
    const f = Math.acos(clamp(d.y, -1, 1)) / DEG, h = Math.max(1e-6, Math.hypot(d.x, d.z)), s = Math.abs(d.x) / h, c = Math.abs(d.z) / h;
    // From above her fringe is more pointed than round. That leaves room for her face between the locks.
    const e = d.z > 0 ? mix(mix(2, 2.1, smoothstep(5, 28, f)), 1.5, smoothstep(28, 72, f)) : mix(2, 2.2, smoothstep(5, 35, f)), soft = d.z > 0 ? smoothstep(28, 72, f) : 0;
    const drawn = Math.pow(Math.pow(mix(s, eased(s, 0.14), soft) / TO_SIDE(f), e) + Math.pow(mix(c, eased(c, 0.10), soft) / (d.z > 0 ? TO_FRONT(f) : TO_BACK(f)), e), -1 / e);
    return larger(drawn - INK, skullReach(d) + CLEAR);
}
/** How far above that a point lies. */
function above(p: Vector3): number { const d = p.clone().sub(MID), r = d.length(); return r - reach(d.multiplyScalar(1 / r)); }
function onHead(d: Vector3, lift: number): Vector3 { const n = d.clone().normalize(); return n.multiplyScalar(reach(n) + lift).add(MID); }

/** Metres per pixel of the two drawings, and the height of her chin in the first and of her soles in the second. */
const BUST = 0.000801, FULL = 0.000881;
/** Lọn mai của chàng ngắn hơn bản vẽ gốc: phần dưới cằm co lại còn chừng này. */
const SHORT = 0.40;
const cropped = (y: number): number => y < 1.436 ? 1.436 - (1.436 - y) * SHORT : y;
const drawnAt = (y: number): number => y < 1.436 ? 1.436 - (1.436 - y) / SHORT : y;
function high(py: number): number { return cropped(1.442 + (580 - py) * BUST); }
/** A place traced from the front, laid on her head. With a third number it lies that many millimetres in front of her middle instead. */
function spot(q: number[], lift: number): Vector3 {
    const p = new Vector3(q[0] * BUST, high(q[1]), 0);
    if (q.length > 2) { p.z = q[2] / 1000; return p; }
    let lo = 0, hi = 0.17;
    for (let i = 0; i < 18; i++) { p.z = (lo + hi) / 2; if (above(p) < lift) { lo = p.z; } else { hi = p.z; } }
    return p;
}

/* ---------- đuôi ngựa ---------- */

/** Chỗ buộc tóc trên đỉnh sau, và đường giữa của đuôi: vồng lên rồi buông xuống thắt lưng. */
const TIE = new Vector3(0, 0.118, -0.082).normalize();
const TAIL = [[0, 1.650, -0.062], [0, 1.702, -0.096], [0.004, 1.722, -0.146], [0.010, 1.680, -0.204], [0.014, 1.580, -0.236], [0.012, 1.440, -0.244], [0.004, 1.300, -0.236], [-0.008, 1.170, -0.232], [-0.014, 1.050, -0.240]].map(([x, y, z]) => new Vector3(x, y, z));
const THICK = [[0, 0.017], [0.06, 0.021], [0.18, 0.040], [0.32, 0.052], [0.55, 0.055], [0.78, 0.046], [1, 0.030]];
/** Khớp của đuôi, tính theo phần chiều dài. */
const LINKS = [0.20, 0.38, 0.56, 0.74, 0.92];
/** Một điểm quanh đuôi: `t` dọc đuôi, `a` quanh nó, `r` phần bán kính. */
function mane(t: number, a: number, r: number): Vector3 {
    const p = curve(TAIL, t), d = curve(TAIL, Math.min(1, t + 0.01)).sub(curve(TAIL, Math.max(0, t - 0.01))).normalize(), side = new Vector3(1, 0, 0).addScaledVector(d, -d.x).normalize(), out = new Vector3().crossVectors(side, d), w = table(THICK, t) * r;
    return p.addScaledVector(side, Math.sin(a) * w * 1.25).addScaledVector(out, Math.cos(a) * w * 0.85);
}
/** Tóc chải sát ra sau: bó theo sọ chứ không phồng. */
function sleek(d: Vector3, lift: number): Vector3 { const n = d.clone().normalize(); const full = reach(n), k = smoothstep(-0.55, -0.05, n.z) * smoothstep(0.30, 0.65, n.y); return n.multiplyScalar(mix(Math.min(full, skullReach(n) + 0.0150), full - 0.0015, k) + lift).add(MID); }

/* ---------- strands ---------- */

/** What a strand is, for the paint. */
const CURTAIN = 0, FRINGE = 1, SIDE = 2, CAP = 3, UNDER = 4;

type Strand = {
    kind: number;
    /** A place on the surface it follows: `c` across from -1 to 1, a little beyond either way too, and `t` along. */
    face: (c: number, t: number) => Vector3;
    /** Where its points lie across and along. */
    across: number[]; along: number[];
    /** Where along it each edge parts from its neighbour, where the edge is quite free, and where it ends. */
    part: number[][];
    lift?: (c: number, t: number) => number;
    /** Metres its free edges bend inward, and how thick it is. */
    bend: number | ((t: number) => number); thick: number;
    /** Place round her head, for the drawing that goes over several strands. */
    around: (c: number, t: number) => number;
    hang: (c: number, t: number, p: Vector3, load: Load) => void;
    /** How each place gives way when she is seen from the side, in metres: back, and out toward the viewer, so that it still lies over what is under it. */
    aside?: (p: Vector3, c: number) => number[];
    /** Where along its two edges a line begins, if that is not where they part. */
    line?: number;
};
const WIDE = [-1, -0.90, -0.66, -0.34, 0, 0.34, 0.66, 0.90, 1], SLIM = [-1, -0.80, 0, 0.80, 1];

/** Gives a strand its body and hangs it on the bones. */
function build(rig: Rig, to: Sculpt, o: Strand): void {
    const n = o.along.length, m = o.across.length, s: Stamp = { position: [], normal: [], uv: [], index: [] }, joints: number[] = [], weights: number[] = [], data: number[] = [], load = new Load();
    const top: Vector3[] = [], low: Vector3[] = [], out: Vector3[] = [], side: Vector3[] = [], half: number[] = [], loose: number[] = [], own: number[] = [];
    const free = (c: number, t: number): number => { const [a, b] = o.part[c < 0 ? 0 : 1]; return smoothstep(a, b, t); };
    const last = o.along[n - 1], axis = new Vector3();
    // Which way is out, for the strand as a whole: an edge that curls in may well face the middle of her head.
    let outward = 0;
    for (let j = 1; j + 1 < n; j++) {
        const p = o.face(0, o.along[j]);
        outward += o.face(0.1, o.along[j]).sub(o.face(-0.1, o.along[j])).cross(o.face(0, o.along[j + 1]).sub(p)).dot(p.sub(axis.set(0, p.y - 0.02, 0.01)));
    }
    for (let j = 0; j < n; j++) {
        const t = o.along[j], w = o.face(-1, t).distanceTo(o.face(1, t)) / 2, a = Math.max(o.along[0], t - 0.004), b = Math.min(last, t + 0.004), bend = typeof o.bend === "number" ? o.bend : o.bend(t);
        half.push(w);
        for (let i = 0; i < m; i++) {
            const c = o.across[i], p = o.face(c, t), du = o.face(c + 0.03, t).sub(o.face(c - 0.03, t)), dv = o.face(c, b).sub(o.face(c, a)), f = new Vector3().crossVectors(du, dv);
            // At its very point it has no width left to tell which way it faces.
            if (w < 0.0004 && j > 0) { f.copy(out[(j - 1) * m + i]); du.copy(side[(j - 1) * m + i]); } else { f.normalize(); if (outward < 0) { f.negate(); } du.normalize(); }
            const e = free(c, t), deep = Math.min(bend, w * 0.5) * e * Math.pow(Math.abs(c), 2.6), body = Math.min(o.thick, w * 0.7) * mix(1, Math.sqrt(Math.max(0, 1 - c * c)), e), up = o.lift === undefined ? 0 : o.lift(c, t);
            top.push(p.clone().addScaledVector(f, up - deep)); low.push(p.clone().addScaledVector(f, up - deep - body));
            out.push(f); side.push(du); loose.push(e);
            const [open, , end] = o.part[c < 0 ? 0 : 1], [over, , stop] = o.part[c < 0 ? 1 : 0], from = o.line === undefined ? open : o.line, other = o.line === undefined ? over : o.line, near = (t - from) / (end - from);
            own.push(mix(near, (t - other) / (stop - other), 0.5 * (1 - Math.abs(c))));
        }
    }
    const nor = new Vector3(), du = new Vector3(), dv = new Vector3(), k = (j: number, i: number): number => j * m + i;
    for (let back = 0; back < 2; back++) {
        const g = back === 0 ? top : low;
        for (let j = 0; j < n; j++) {
            for (let i = 0; i < m; i++) {
                const q = k(j, i), p = g[q], c = o.across[i], t = o.along[j];
                nor.copy(out[q]);
                if (half[j] > 0.0004) {
                    du.copy(g[k(j, Math.min(m - 1, i + 1))]).sub(g[k(j, Math.max(0, i - 1))]);
                    dv.copy(g[k(Math.min(n - 1, j + 1), i)]).sub(g[k(Math.max(0, j - 1), i)]);
                    du.cross(dv).normalize();
                    if (du.dot(nor) < 0) { du.negate(); }
                    // A flush edge shares the light of its neighbour.
                    if (Math.abs(c) === 1) { du.lerp(nor, 1 - loose[q]); }
                    nor.copy(du);
                }
                if (back === 1) { nor.negate(); }
                // The outline needs a free edge to look sideways.
                if (Math.abs(c) === 1) { nor.lerp(side[q].clone().multiplyScalar(c), 0.72 * loose[q]); }
                nor.normalize();
                const r = toModel(p);
                s.position.push(r.x, r.y, r.z); s.normal.push(nor.x, nor.y, nor.z);
                s.uv.push(10 * (o.kind + 5 * back) + 5 + o.around(c, t), p.y);
                const way = o.aside === undefined ? [0, 0] : o.aside(p, c);
                data.push(c, half[j], own[q], Math.round(clamp(way[0] / HEAD * 8000, 0, 511)) + 512 * Math.round(clamp(way[1] / HEAD * 1000, 0, 31)));
                load.clear(); o.hang(c, t, p, load); load.write(joints, weights);
            }
        }
    }
    // Which way round the front lies.
    du.copy(top[k(1, 1)]).sub(top[k(1, 0)]); dv.copy(top[k(2, 0)]).sub(top[k(1, 0)]);
    const right = du.cross(dv).dot(out[k(1, 0)]) > 0, all = n * m;
    const quad = (a: number, b: number, c: number, d: number, turn: boolean): void => { if (turn) { s.index.push(a, b, d, a, d, c); } else { s.index.push(a, d, b, a, c, d); } };
    for (let j = 0; j + 1 < n; j++) {
        for (let i = 0; i + 1 < m; i++) { const a = k(j, i), b = k(j, i + 1), c = k(j + 1, i), d = k(j + 1, i + 1); quad(a, b, c, d, right); quad(all + a, all + b, all + c, all + d, !right); }
        // The two sides already meet where an edge is free. Flush edges stay open: a wall there would show as specks of outline.
    }
    if (o.kind === SIDE) {
        // Only the locks before her ears stand higher than what they lie on, and get one, painted like the cap.
        for (const i of [0, m - 1]) {
            const first = s.position.length / 3;
            for (let j = 0; j < n; j++) {
                for (const v of [k(j, i), all + k(j, i)]) {
                    for (let c = 0; c < 3; c++) { s.position.push(s.position[v * 3 + c]); s.normal.push(s.normal[v * 3 + c]); }
                    s.uv.push(10 * CAP + 5, s.uv[v * 2 + 1]);
                    for (let c = 0; c < 4; c++) { data.push(data[v * 4 + c]); joints.push(joints[v * 4 + c]); weights.push(weights[v * 4 + c]); }
                }
            }
            for (let j = 0; j + 1 < n; j++) {
                const a = first + j * 2;
                if (loose[k(j, i)] < 1) { if (i === 0) { quad(a + 1, a, a + 3, a + 2, right); } else { quad(a, a + 1, a + 2, a + 3, right); } }
            }
        }
    }
    let at = 0;
    to.skinned(s, joints, weights, new Color(0, 0, 0), (p) => {
        // Kept small, because the outline takes its tint from the paint.
        p.r = data[at] * 0.02; p.g = data[at + 1] * 0.5; p.b = data[at + 2] * 0.02;
        p.a = tone(HAIR, 0.92) + 2 * data[at + 3] + (p.x > 0 ? 1 : 0);
        at += 4;
    });
}

/** Steps along a strand: evenly from `a` to `b`, closer together at the end when `ease` is above 1. */
function steps(a: number, b: number, count: number, ease = 1): number[] {
    const out: number[] = [];
    for (let i = 0; i <= count; i++) { out.push(mix(a, b, 1 - Math.pow(1 - i / count, ease))); }
    return out;
}

/* ---------- bones ---------- */

/** The same for the locks before her ears, with how far beside and before her middle a lock's own middle lies there: its bones run through it, as it lies on her chest. */
const LOCK_LINE = [[1.500, 0.0790, 0.0370], [1.436, 0.0756, 0.0265], [cropped(1.372), 0.0800, 0.0440], [cropped(1.306), 0.0993, 0.0760], [cropped(1.226), 0.1025, 0.0920]], LOCK_JOINTS = LOCK_LINE.map((q) => q[0]);

/* ---------- tracings ---------- */

/** Lines from the split to the point, in `7-back.png`: first where the edge still lies along its neighbour, `shared` of them, then its own way. */
type Cut = { shared: number[][]; left: number[][]; right: number[][] };
/** Where the parts of her fringe meet, from the parting down: first together, then `left` and `right` of the gap. The first and last lie under her locks. */
const FRINGES: Cut[] = [
    { shared: [[-4, 262], [-36, 276], [-56, 286], [-74, 300], [-88, 324], [-98, 354], [-103, 390], [-102, 420]], left: [], right: [[-101, 445], [-100, 468], [-98, 488], [-95, 503], [-91, 514]] },
    { shared: [[-3, 262], [-22, 274], [-39, 289], [-53, 308], [-64, 332], [-73, 360], [-79, 388], [-83, 412]], left: [[-85.5, 436], [-88, 460], [-90, 482], [-91.5, 500], [-91, 514]], right: [[-83, 430], [-83, 446], [-82, 462], [-80, 476], [-77, 486]] },
    { shared: [[-2, 262], [-13, 274], [-24, 289], [-35, 308], [-45, 332], [-54, 358], [-61, 382], [-66, 402]], left: [[-70, 422], [-73.5, 442], [-76, 460], [-77.5, 475], [-77, 486]], right: [[-66, 415], [-65, 428], [-63, 440], [-60, 450], [-56, 457]] },
    { shared: [[0, 262], [0, 280], [0, 298], [-1.5, 316]], left: [[-9, 336], [-21, 356], [-35, 376], [-44, 404], [-51, 430], [-56, 457]], right: [] },
    { shared: [[0, 262], [0, 280], [0, 298], [2, 314]], left: [], right: [[10, 334], [21, 354], [33, 372], [40, 398], [45, 420], [48, 444]] },
    { shared: [[2, 262], [14, 274], [26, 289], [37, 308], [47, 332], [55, 356], [61, 378], [65, 396]], left: [[64.5, 408], [62.5, 420], [59, 430], [54, 439], [48, 444]], right: [[69, 416], [73, 437], [76, 456], [78, 473], [78, 488]] },
    { shared: [[3, 262], [23, 274], [40, 289], [54, 308], [65, 332], [74, 360], [80, 388], [83, 412]], left: [[83.5, 430], [83.5, 447], [82.5, 463], [80.5, 477], [78, 488]], right: [[86, 436], [89, 460], [91, 482], [92.5, 498], [92, 510]] },
    { shared: [[4, 262], [36, 276], [56, 286], [74, 300], [88, 324], [98, 354], [103, 390], [102, 420]], left: [[101, 443], [100, 465], [98, 484], [95.5, 499], [92, 510]], right: [] },
];
/** Where along them a line between the two begins to show, and where they are quite apart, from 0 to 1. */
const COMB = [[0.75, 0.95], [0.34, 0.62], [0.36, 0.62], [0.24, 0.36], [0.24, 0.36], [0.34, 0.60], [0.36, 0.64], [0.75, 0.95]];

/** The lock before her left ear: the edge toward her face, and the one toward her ear. */
const LOCK_IN = [
    [1, 266], [9, 280], [18, 290], [28, 291.5], [38, 295], [48, 302], [60.5, 318], [72.5, 340], [81, 367], [86, 395], [88, 420], [88, 450, 79],
    [87.5, 480, 74], [88, 505, 66], [89, 540, 55], [90, 600, 43], [91, 640, 42], [93, 680, 48], [98, 715, 55], [107, 745, 62], [114, 775, 62], [117, 800, 59], [114, 825, 52], [104, 850, 38],
];
/** From her temple down its outer edge reaches back to her ear. That puts it 2 mm further out than it is drawn. */
const LOCK_OUT = [
    [1, 261.5], [18, 265], [36, 272], [55, 281], [73, 293], [87, 310], [98, 330], [107, 350], [113, 373], [116.5, 400], [118, 425, 36], [118, 450, 25],
    [117, 480, 16], [115.5, 505, 9], [111, 540, 1], [107, 600, -1], [106, 640, 6], [110, 680, 19], [116, 715, 34], [123, 745, 48], [126, 775, 51], [125, 800, 50], [119, 825, 45], [104, 850, 38],
];
/** Where the side drawing has those two edges: height, and how far before her middle. */
const LOCK_SIDE = [
    [1.226, 0.038, 0.038], [1.246, 0.052, 0.045], [1.266, 0.059, 0.050], [1.286, 0.062, 0.051], [1.306, 0.061, 0.047], [1.334, 0.055, 0.035], [1.362, 0.046, 0.021], [1.394, 0.036, 0.010], [1.426, 0.036, 0.000],
    [1.474, 0.034, -0.003], [1.502, 0.030, -0.004], [1.554, 0.030, -0.006], [1.586, 0.033, -0.0065], [1.618, 0.036, -0.004], [1.642, 0.0415, 0.003],
    [1.654, 0.0475, 0.009], [1.662, 0.0535, 0.015], [1.668, 0.0600, 0.021], [1.672, 0.0665, 0.026], [1.677, 0.0740, 0.033], [1.690, 0.0810, 0.052],
];
/** The middles of two fine strands that part from its edges and come back to them. */
const FINE_IN = [[89, 560], [87.5, 610], [86, 650], [85, 690], [87, 715], [94, 742], [101, 765], [106, 785], [109, 805]], FINE_OUT = [[106, 570], [107, 620], [109.5, 660], [118, 700], [129, 740], [132.5, 762], [135, 790], [136, 815]];

/** Bones for the hair that swings, in the bound pose: `hair0` to `hair6` down her back from her right to her left, `hair7` and `hair8` before her left and right shoulder. */
export function hairChains(): Chain[] {
    const out: Chain[] = [0, 1, 2].map((i) => ({ name: "hair" + String(i), parent: "Head", points: LINKS.map((t) => toModel(mane(t, (i - 1) * 1.57, i === 1 ? 0 : 0.55))) }));
    for (const side of [1, -1]) { out.push({ name: side > 0 ? "hair7" : "hair8", parent: "Head", points: LOCK_LINE.map(([y, x, z]) => toModel(new Vector3(x * side, y, z))) }); }
    return out;
}

export async function buildHair(rig: Rig, to: Sculpt): Promise<void> {
    measureSkull();
    await task.wait();
    const id = (name: string): number => { const k = rig.id.get(name); if (k === undefined) { throw new Error("no joint " + name); } return k; }, head = id("Head"), body = dressed(figureOf(rig), 0.0125);
    /** Shares a point out along one chain. */
    const down = (chain: number, joints: number[], y: number, share: number, load: Load): void => {
        let left = share;
        for (let k = joints.length - 2; k >= 0; k--) { const w = left * smoothstep(joints[k] + 0.045, joints[k] - 0.045, y); load.add(id(`hair${chain}_${k}`), w); left -= w; }
        load.add(head, left);
    };
    /** Đuôi tóc theo ba chuỗi xương: trái, giữa, phải. */
    const swing = (a: number, t: number, load: Load): void => {
        const x = Math.sin(a), share = [Math.max(0, -x), 1 - Math.abs(x), Math.max(0, x)];
        for (let c = 0; c < 3; c++) {
            let left = share[c];
            for (let k = LINKS.length - 2; k >= 0; k--) { const w = left * smoothstep(LINKS[k] - 0.07, LINKS[k] + 0.07, t); load.add(id(`hair${c}_${k}`), w); left -= w; }
            load.add(head, left);
        }
    };
    const firm = (_c: number, _t: number, _p: Vector3, load: Load): void => { load.add(head, 1); };

    /* ---------- a cap, so that nothing of her scalp ever shows ---------- */
    const HAIRLINE = [[0, 38], [40, 46], [52, 70], [62, 90], [72, 106], [84, 106], [93, 98], [106, 100], [113, 106], [124, 124], [140, 134], [180, 134]];
    build(rig, to, {
        kind: CAP, across: steps(-1, 1, 80), along: steps(0, 1, 14), part: [[2, 3, 4], [2, 3, 4]], bend: 0, thick: 0.001, around: () => 0, hang: firm,
        face: (c, t) => { const a = c * Math.PI, f = Math.max(0.5, table(HAIRLINE, Math.abs(c) * 180) * t) * DEG, d = new Vector3(Math.sin(f) * Math.sin(a), Math.cos(f), Math.sin(f) * Math.cos(a)); return d.clone().multiplyScalar(skullReach(d) + 0.0042).add(MID); },
    });

    /* ---------- tóc chải ngược lên chỗ buộc ---------- */
    const turnTo = (c: number, t: number): Vector3 => {
        const a = c * Math.PI, f = table(HAIRLINE, Math.abs(c) * 180) * DEG, from = new Vector3(Math.sin(f) * Math.sin(a), Math.cos(f), Math.sin(f) * Math.cos(a)), all = Math.acos(clamp(from.dot(TIE), -1, 1)), k = t * 0.93;
        return from.multiplyScalar(Math.sin((1 - k) * all)).addScaledVector(TIE, Math.sin(k * all)).normalize();
    };
    const COUNT = 20;
    for (let i = 0; i < COUNT; i++) {
        const mid = -1 + 2 * (i + 0.5) / COUNT, half = 1 / COUNT, over = i % 2 === 0 ? 0.0010 : -0.0006;
        build(rig, to, {
            kind: SIDE, across: WIDE, along: steps(0, 1, 26), part: [[2, 3, 4], [2, 3, 4]], line: 0.10, bend: 0, thick: 0.003, hang: firm, around: () => 2,
            face: (c, t) => sleek(turnTo(mid + c * half * 1.06, t), 0), lift: (c, t) => over + 0.0022 * (1 - c * c) * smoothstep(0, 0.25, t) + 0.006 * smoothstep(0.75, 1, t),
        });
    }
    await task.wait();
    /* ---------- đuôi tóc: lớp trong đầy, lớp ngoài tách lọn ---------- */
    for (const [count, r, spread, spin] of [[7, 0.62, 1.25, 0.4], [11, 1, 1.18, 0]]) {
        for (let i = 0; i < count; i++) {
            const a0 = (i + spin) / count * Math.PI * 2, end = 1 - 0.24 * ((i * 7 % count) / count) - (r < 1 ? 0.04 : 0), twist = 0.35 * Math.sin(i * 2.3), curl = 0.012 * Math.cos(i * 1.7), half = Math.PI / count * spread;
            const at = (c: number, t: number): number => a0 + twist * t + c * half * (1 - Math.pow(smoothstep(0.55, 1, t / end), 1.5));
            build(rig, to, {
                kind: SIDE, across: WIDE, along: steps(0, end, 46, 1.12), part: [[0.10, 0.40, end], [0.10, 0.40, end]], bend: 0.006, thick: 0.008, line: 0.05, around: () => 2.5,
                face: (c, t) => mane(t, at(c, t), r * (1 + 0.10 * Math.sin(i * 3.1) * smoothstep(0.3, 0.9, t)) + 0.45 * Math.pow(smoothstep(end - 0.30, end, t), 2) * (0.3 + Math.abs(curl) * 40)), hang: (c, t, _p, load) => { swing(at(c, t), t, load); },
            });
        }
        await task.wait();
    }
    /** A strand between two edges that hangs free. */
    const loose = (kind: number, a: Vector3[], b: Vector3[], count: number, bend: number, thick: number, around: (c: number) => number, hang: Strand["hang"], aside?: Strand["aside"]): void => {
        build(rig, to, { kind, aside, across: SLIM, along: steps(0, 1, count, 1.2), part: [[0, 0.05, 1], [0, 0.05, 1]], bend, thick, around, hang, face: (c, t) => curve(a, t).lerp(curve(b, t), (c + 1) / 2) });
    };
    /** Edges of a strand from its middle, half its width at the top, and the way across. */
    const ribbon = (list: Vector3[], half: number, across: Vector3): Vector3[][] => [-1, 1].map((e) => list.map((p, i) => { const t = i / (list.length - 1); return p.clone().addScaledVector(across, e * half * Math.min(1, 0.04 + 3.5 * t) * Math.pow(1 - Math.pow(t, 2.2), 0.8)); }));
    /* ---------- fringe ---------- */
    const ways = (list: Vector3[]): Vector3[] => list.map((p) => p.clone().sub(MID).normalize());
    /** Seen from the side her face is pressed back (`cheek` in toon.ts), and her fringe goes with it, to where the side drawing has it. */
    const aside = (p: Vector3): number[] => {
        const back = 0.001 * table([[0, 0], [12, 11], [24, 22], [48, 28], [69, 37], [93, 36], [108, 30]], Math.abs(p.x) * 1000)
            * table([[1.385, 0], [1.426, 0.10], [1.474, 0.36], [1.506, 0.58], [1.545, 0.90], [1.575, 1], [1.605, 0.96], [1.640, 0.55], [1.670, 0.12], [1.685, 0]], p.y);
        return [back, 0.001 * table([[0, 0], [8, 8], [25, 22], [45, 25], [62, 18], [80, 10]], Math.abs(p.x) * 1000) * smoothstep(1.680, 1.650, p.y)];
    };
    for (let i = 0; i + 1 < FRINGES.length; i++) {
        // Giữa hai mái là vầng trán để trống.
        if (i === 3) { continue; }
        const l = FRINGES[i], r = FRINGES[i + 1], left = ways([...l.shared, ...l.right].map((q) => spot(q, 0))), right = ways([...r.shared, ...r.left].map((q) => spot(q, 0)));
        const face = (c: number, t: number): Vector3 => onHead(curve(left, t).lerp(curve(right, t), (c + 1) / 2), 0), over = i % 2 === 0 ? -0.0010 : 0.0010;
        build(rig, to, {
            kind: FRINGE, across: WIDE, along: steps(0, 1, 34, 1.15), part: [[...COMB[i], 1], [...COMB[i + 1], 1]], bend: 0.0055, thick: 0.005, face, lift: (_c, t) => over * smoothstep(0.4, 0.7, t),
            around: (c, t) => face(c, t).x * 10, hang: firm, aside,
        });
    }
    await task.wait();

    /* ---------- the locks before her ears ---------- */
    const way = new Vector3(), OFF = new Vector3();
    /** Lower down, where her chest falls back again, it hangs before it: this far at most it goes in there. */
    const SINK = 0.014;
    /** Lays what falls over her chest `gap` metres off her skin, drawn out of it or in to it, and lets it leave her neck in one curve. */
    const layOn = (f: Field, list: Vector3[], gap: number): Vector3[] => {
        const far = list.map((from) => {
            const p = from.clone();
            for (let k = 0; k < 8 && p.y < 1.44; k++) {
                const h = f(p.x, p.y, p.z);
                if (h >= gap) { break; }
                slope(f, p.x, p.y, p.z, way);
                p.addScaledVector(OFF.set(Math.sign(p.x) * 0.22, 0, 0.975), (gap - h) / Math.max(0.4, 0.22 * Math.abs(way.x) + 0.975 * way.z));
            }
            return p.distanceTo(from);
        });
        // What hangs before it goes back, straight back, so that it stays where it is seen from the front.
        const back = list.map((from, i) => {
            let z = from.z;
            for (let k = 0; k < 10 && far[i] === 0 && from.y < 1.40; k++) { z -= Math.max(0, f(from.x, from.y, z) - gap) * 0.7; }
            return Math.max(-SINK, z - from.z);
        });
        for (let turn = 0; turn < 12; turn++) {
            for (let i = 1; i + 1 < far.length; i++) { far[i] = Math.max(far[i], (far[i - 1] + far[i + 1]) / 2 - 0.0006); back[i] = Math.max(back[i], (back[i - 1] + back[i + 1]) / 2 - 0.0006); }
        }
        return list.map((p, i) => {
            p.addScaledVector(OFF.set(Math.sign(p.x) * 0.22, 0, 0.975), far[i]); p.z += back[i];
            // The tip nestles against the curve below.
            const off = Math.min(0.008, 0.5 * Math.max(0, f(p.x, p.y, p.z) - gap)) * smoothstep(1.310, 1.255, p.y);
            slope(f, p.x, p.y, p.z, way);
            return p.addScaledVector(way, -off);
        });
    };
    for (const side of [1, -1]) {
        const hang: Strand["hang"] = (_c, _t, p, load) => { down(side > 0 ? 7 : 8, LOCK_JOINTS, p.y, 1, load); };
        // Its root lies in the crown; from the hook on it stands off the fringe.
        const raise = (list: number[][], inner: boolean): Vector3[] => layOn(body, list.map((q, k) => { const p = spot(q, inner ? 0.0030 * smoothstep(2, 6, k) - 0.001 * (1 - smoothstep(0, 3, k)) : 0.0055 * smoothstep(2, 7, k)); p.x *= side; return p; }), 0.0075);
        const inner = raise(LOCK_IN, true), outer = raise(LOCK_OUT, false), iw = ways(inner), ow = ways(outer), ih = inner.map((p) => new Vector3(above(p), 0, 0)), oh = outer.map((p) => new Vector3(above(p), 0, 0)), on = 11 / 23;
        const face = (c: number, t: number): Vector3 => {
            const f = (c + 1) / 2, hung = curve(inner, t).lerp(curve(outer, t), f), k = smoothstep(on + 0.10, on - 0.04, t);
            return k <= 0 ? hung : hung.lerp(onHead(curve(iw, t).lerp(curve(ow, t), f), mix(curve(ih, t).x, curve(oh, t).x, f)), k);
        };
        const yields = (p: Vector3, c: number): number[] => {
            const back = Math.max(0, p.z - mix(table(LOCK_SIDE, drawnAt(p.y), 1), table(LOCK_SIDE, drawnAt(p.y), 2), (c + 1) / 2) - 0.008 * smoothstep(1.42, 1.36, p.y)) * smoothstep(1.692, 1.672, p.y);
            return [back, mix(0.004 + 0.9 * back, 0.034, smoothstep(1.42, 1.47, p.y)) * smoothstep(1.692, 1.664, p.y)];
        };
        build(rig, to, {
            kind: SIDE, across: WIDE, along: steps(0, 1, 56, 1.05), part: [[0.42, 0.52, 1], [0.42, 0.52, 1]], line: 0.06, bend: (t) => mix(0.0012, 0.0060, smoothstep(on + 0.06, on + 0.26, t)), thick: 0.009, face, lift: (c, t) => 0.0045 * (1 - c * c) * smoothstep(on - 0.05, on + 0.12, t),
            around: (c) => side > 0 ? c : c - 3, hang, aside: yields,
        });
        const rows = (list: Vector3[]): number[][] => list.slice(11).map((p) => [p.y, p.x, p.z]).reverse(), innerRows = rows(inner), outerRows = rows(outer);
        const fine = (list: number[][], edge: number[][], share: number, half: number, across: Vector3, at: number): void => {
            const free = list.map((q) => {
                // As far from the lock as they are drawn, wherever her chest has pushed that.
                const y = high(q[1]), from = share === 0 ? innerRows : outerRows;
                return new Vector3(table(from, y, 1) + (q[0] - table(edge.map((e) => [e[1], e[0]]), q[1])) * BUST * side, y, table(from, y, 2));
            });
            // Its root lies hidden inside the lock, and gives way like the part of it that it lies in, or it would come out in the side views.
            const inside = mix(share, 0.5, 0.6), root = high(list[1][1]), out = high(list[4][1]);
            const [a, b] = ribbon(layOn(body, free, 0.0065).map((p, k) => p.lerp(new Vector3(mix(table(innerRows, p.y, 1), table(outerRows, p.y, 1), inside) - 0.004 * side, p.y, mix(table(innerRows, p.y, 2), table(outerRows, p.y, 2), inside) - 0.003), smoothstep(4, 1, k))), half, across);
            loose(SIDE, a, b, 20, 0.002, 0.003, () => at, hang, (p) => yields(p, 2 * mix(inside, share, smoothstep(root, out, p.y)) - 1));
        };
        fine(FINE_IN, LOCK_IN, 0, 0.0030, new Vector3(0.86 * side, 0, -0.5).normalize(), 2);
        fine(FINE_OUT, LOCK_OUT, 1, 0.0028, new Vector3(0.6 * side, 0, -0.8).normalize(), 3);
        await task.wait();
    }
}
