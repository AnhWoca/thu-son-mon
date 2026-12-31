import { Color, Vector3 } from "three";
import { CLOTH, GEAR, SKIN, tone } from "../src/player/toon";
import { Figure, flesh, girth, rim } from "./figure";
import { Field, Surface, ball, carve, curve, grid, join, lock, melt, shell, slope, table, tube } from "./form";
import { FLESH, Hang, Load, TAU, attach, gemStamp, on, plain } from "./kit";
import { Chain, Rig } from "./rig";
import { Sculpt, Stamp, Vertex, clamp, mix, smoothstep } from "./sculpt";
import { cut, hem } from "./seams";
import { dressed, toModel } from "./hair";

/**
 * Y phục của nữ tu: áo lót trắng cổ chéo, áo ngoài đỏ son mở vạt trước, tay áo rộng, đai lưng, ngọc bội, dải lụa bay, hài.
 * Mọi thứ được ướm lên thân người trong figure.ts, nên đổi số ở đó thì áo tự vừa theo. Đơn vị mét.
 *
 * uv nói với src/player/paint/robe.ts phải vẽ gì: u = 10 * tờ + 5 + chỗ theo chiều ngang (mét), v = chỗ theo chiều dọc (mét).
 */
export const SHEET = { OUTER: 1, INNER: 2, SLEEVE: 3, BAND: 4, SASH: 5, SILK: 6, CUFF: 7 };

/* ---------- màu ---------- */
export const RED = new Color(0xc9bbe8), DEEP = new Color(0x6a5ba6), IVORY = new Color(0xf6f1ee), ROSE = new Color(0xf0e6f8), GOLD = new Color(0xe6c88c), SILK = new Color(0xa9b9f0), JADE = new Color(0x6fd3ae), GEM = new Color(0x8f62dc);

/* ---------- váy ---------- */
/** Cao, nửa bề ngang, sâu ra trước, sâu ra sau: đường ngoài của váy trong. */
const SKIRT = [
    [0.035, 0.318, 0.262, 0.372], [0.150, 0.292, 0.240, 0.326], [0.300, 0.262, 0.214, 0.280], [0.450, 0.236, 0.189, 0.242], [0.600, 0.212, 0.165, 0.208], [0.750, 0.190, 0.142, 0.176],
    [0.870, 0.171, 0.121, 0.148], [0.960, 0.149, 0.108, 0.122], [1.040, 0.1195, 0.0900, 0.0740], [1.100, 0.0985, 0.0880, 0.0600],
];
const SKIRT_TOP = 1.092, MID_Z = 0.022;
/** Chỗ treo váy: 12 chuỗi xương quanh người, mỗi chuỗi 5 khớp. */
const RIBS = 12, JOINTS = [1.020, 0.800, 0.560, 0.310, 0.050];
function flare(a: number, y: number, out: number): Vector3 {
    const s = Math.sin(a), c = Math.cos(a), w = table(SKIRT, y, 1) + out, d = table(SKIRT, y, c > 0 ? 2 : 3) + out, r = 1 / Math.sqrt(s * s / (w * w) + c * c / (d * d));
    return new Vector3(s * r, y, MID_Z + c * r);
}
/** Nếp: sóng rộng, đáy hẹp hơn đỉnh, sâu dần về gấu. */
function pleat(a: number, count: number, y: number, deep: number): number {
    const w = Math.cos(a * count + 0.55 * Math.sin(a * 3 + 1)), k = smoothstep(1.08, 0.25, y);
    return deep * k * (1 - 2 * Math.pow(0.5 - 0.5 * w, 1.7));
}
export function robeChains(): Chain[] {
    const out: Chain[] = [];
    for (let i = 0; i < RIBS; i++) { out.push({ name: "skirt" + String(i), parent: "pelvis", points: JOINTS.map((y) => flare(i / RIBS * TAU, y, 0.006)) }); }
    return out;
}

/* ---------- tay áo ---------- */
const FROM = 0.080, WRIST = 0.466;
/** Mét dọc cánh tay, bán kính phía trước, phía sau (chỗ vải rủ), và nửa bề dày. */
const SLEEVE = [[0.06, 0.0370, 0.0370, 0.0370], [0.085, 0.0415, 0.0415, 0.0410], [0.12, 0.0465, 0.0475, 0.0455], [0.20, 0.052, 0.066, 0.050], [0.28, 0.056, 0.098, 0.054], [0.36, 0.061, 0.140, 0.058], [0.44, 0.066, 0.186, 0.062], [0.52, 0.070, 0.226, 0.064], [0.66, 0.074, 0.270, 0.064]];
/** Miệng tay áo cắt xéo: phía trước tới cổ tay, phía sau dài quá bàn tay. */
const mouth = (back: number): number => mix(WRIST - 0.030, 0.640, smoothstep(-0.35, 1, back));

type Way = { at: (d: number) => Vector3; axis: Vector3; side: Vector3; rear: Vector3 };
function arms(fig: Figure, s: number): Way {
    const m = (p: Vector3): Vector3 => new Vector3(p.x * s, p.y, p.z), a = m(fig.shoulder), b = m(fig.elbow), c = m(fig.wrist), up = a.distanceTo(b), axis = c.clone().sub(a).normalize();
    const lower = c.clone().sub(b).normalize(), rear = new Vector3(0, 0, -1).addScaledVector(axis, axis.z).normalize(), side = new Vector3().crossVectors(rear, axis).normalize();
    if (side.x * s < 0) { side.negate(); }
    return { at: (d) => d < up ? a.clone().lerp(b, d / up) : b.clone().addScaledVector(lower, d - up), axis, side, rear };
}
export function sleeveChains(fig: Figure): Chain[] {
    return [1, -1].map((s) => { const w = arms(fig, s); return { name: s > 0 ? "sleeve0" : "sleeve1", parent: s > 0 ? "lowerarm_l" : "lowerarm_r", points: [[0.300, 0.020], [0.440, 0.090], [0.620, 0.190]].map(([d, r]) => w.at(d).addScaledVector(w.rear, r)) }; });
}

/* ---------- dải lụa ---------- */
/** Đường giữa của dải lụa bên trái: từ sau gáy, vòng ra ngoài vai, buông xuống và hất ra sau. */
const SCARF = [[0, 1.500, -0.330], [0.170, 1.480, -0.300], [0.330, 1.380, -0.200], [0.440, 1.200, -0.110], [0.470, 1.000, -0.120], [0.455, 0.790, -0.200], [0.500, 0.590, -0.270], [0.590, 0.430, -0.270], [0.640, 0.250, -0.330]].map(([x, y, z]) => new Vector3(x, y, z));
const HELD = 0.30, TIES = [0.30, 0.44, 0.58, 0.72, 0.86, 1];
const mirrored = (p: Vector3, s: number): Vector3 => new Vector3(p.x * s, p.y, p.z);
export function scarfChains(): Chain[] { return [1, -1].map((s) => ({ name: s > 0 ? "silk0" : "silk1", parent: "spine_03", points: TIES.map((t) => mirrored(curve(SCARF, t), s)) })); }

/** Dây ngọc bội và hai dải buông trước đai. */
const DROP = [1.075, 0.960, 0.840, 0.720, 0.600];
export function cordChains(): Chain[] { return [["cord0", 0.022], ["cord1", -0.022], ["cord2", 0.72]].map(([name, a]) => ({ name: name as string, parent: "pelvis", points: DROP.map((y) => flare(a as number, y, 0.034)) })); }

/* ---------- đường cổ áo ---------- */
/** Hai đầu của một đường vạt trước, bên trái người mặc: chỗ cạnh cổ và chỗ chui vào đai phía bên kia. */
type Neck = { top: number[]; low: number[]; nape: number };
const INNER_NECK: Neck = { top: [0.0440, 1.4080], low: [-0.0720, 1.1500], nape: 1.4260 }, OUTER_NECK: Neck = { top: [0.0700, 1.3860], low: [-0.0330, 1.1300], nape: 1.4080 };
/** Mét tới mép áo, dương là có vải. */
function covered(n: Neck, x: number, y: number, z: number): number {
    const dx = n.low[0] - n.top[0], dy = n.low[1] - n.top[1], l = Math.hypot(dx, dy), side = (px: number): number => ((px - n.top[0]) * -dy + (y - n.top[1]) * dx) / l;
    return mix(n.nape - 0.25 * (z + 0.05) - y, Math.max(side(x), side(-x)), smoothstep(-0.030, 0.012, z));
}

export async function buildRobe(rig: Rig, fig: Figure, to: Sculpt): Promise<void> {
    const id = (n: string): number => { const k = rig.id.get(n); if (k === undefined) { throw new Error("không có khớp " + n); } return k; };
    const carry = flesh(rig, fig), snug: Hang = (x, y, z, _u, _v, load) => { carry(x, y, z, (b, s) => load.add(b, s)); }, n = new Vector3();
    const over = (grow: number): Field => dressed(fig, grow);
    const white = over(0.0040), red = over(0.0090);
    const onto = (f: Field, p: Vector3, out: number): Vector3 => { const q = p.clone(); for (let i = 0; i < 10; i++) { const h = f(q.x, q.y, q.z) - out; slope(f, q.x, q.y, q.z, n); q.addScaledVector(n, -h); } return q; };
    const mark = (p: Vertex, sheet: number, across: number, down: number): void => { p.u = 10 * sheet + 5 + across; p.v = down; };

    /* ---------- da ở cổ ---------- */
    const neck = cut(await carve(fig.core, new Vector3(-0.16, 1.215, -0.12), new Vector3(0.16, 1.480, 0.17), 0.0066), (x, y, z) => Math.max(0.016 - covered(INNER_NECK, x, y, z), -1)).left;
    attach(to, neck, FLESH, snug, plain(SKIN, 0.5, (p) => { p.a = tone(SKIN, mix(0.55, 0.12, smoothstep(1.408, 1.428, p.y) * smoothstep(0.070, 0.050, Math.abs(p.x)) * smoothstep(-0.026, -0.006, p.z))); }));

    /* ---------- hai lớp thân áo ---------- */
    const lo = new Vector3(-0.27, 1.045, -0.16), hi = new Vector3(0.27, 1.450, 0.18);
    const inner = cut(await carve(white, new Vector3(-0.16, 1.045, -0.15), new Vector3(0.16, 1.450, 0.17), 0.0075), (x, y, z) => Math.min(covered(INNER_NECK, x, y, z), y - 1.060, 0.148 - Math.abs(x), 0.005 - covered(OUTER_NECK, x, y, z))).left;
    attach(to, inner, IVORY, snug, plain(CLOTH));
    const outer = cut(await carve(red, lo, hi, 0.0056), (x, y, z) => { const a = fig.arm(x, y, z); return Math.min(covered(OUTER_NECK, x, y, z), y - 1.060, a.gap < 0.030 ? 0.104 - a.down : 1); }).left;
    attach(to, outer, RED, snug, plain(CLOTH, 0.5));

    /* ---------- nẹp cổ ---------- */
    const collar = (f: Field, nk: Neck, s: number, wide: number, out: number, color: Color, sheet: number): void => {
        // Từ giữa gáy, vòng qua cạnh cổ, rồi chéo xuống bên kia.
        const [tx, ty] = nk.top, [lx, ly] = nk.low, back = nk.nape + 0.022;
        const path = [[0, back, -0.085], [0.030, back - 0.001, -0.075], [mix(0.03, tx, 0.85), mix(back, ty, 0.35), -0.045], [tx, ty, 0.000], [mix(tx, lx, 0.14), mix(ty, ly, 0.14), 0.040], [mix(tx, lx, 0.32), mix(ty, ly, 0.32), 0.075], [mix(tx, lx, 0.54), mix(ty, ly, 0.54), 0.110], [mix(tx, lx, 0.78), mix(ty, ly, 0.78), 0.110], [lx, ly, 0.095]].map(([x, y, z]) => onto(f, new Vector3(x * s, y, z), 0));
        const at: Surface = (u, v) => {
            const p = curve(path, v), t = curve(path, Math.min(1, v + 0.01)).sub(curve(path, Math.max(0, v - 0.01))).normalize();
            slope(f, p.x, p.y, p.z, n);
            const w = new Vector3().crossVectors(t, n).normalize().multiplyScalar(s);
            if (w.y > 0 && v < 0.25) { w.negate(); }
            return onto(f, p.addScaledVector(w, (u - 0.18) * wide), out + 0.0014 * Math.sin(Math.PI * u));
        };
        let len = 0; for (let i = 1; i < path.length; i++) { len += path[i].distanceTo(path[i - 1]); }
        attach(to, outward(8, 72, at, 0.0028), color, snug, (p) => { const u = p.u, v = p.v; p.a = tone(CLOTH, 0.56); mark(p, sheet, (u - 0.5) * wide, v * len); });
    };
    /** Tấm vải hai mặt, mặt trước nhìn ra ngoài. `core` cho tâm của ống; không có thì so với thân người. */
    function outward(nu: number, nv: number, at: Surface, thick: number, closed = false, core: ((v: number) => Vector3) | null = null): Stamp {
        const u = 0.37, v = 0.6, p = at(u, v), m = at(u + 0.004, v).sub(p).cross(at(u, v + 0.004).sub(p));
        if (core !== null) { n.copy(p).sub(core(v)); } else { slope(fig.body, p.x, p.y, p.z, n); }
        if (m.dot(n) > 0) { return shell(nu, nv, at, thick, closed); }
        const s = shell(nu, nv, (a, b) => at(1 - a, b), thick, closed);
        for (let i = 0; i < s.uv.length; i += 2) { s.uv[i] = 1 - s.uv[i]; }
        return s;
    }
    for (const s of [-1, 1]) { collar(white, INNER_NECK, s, 0.026, s > 0 ? 0.0035 : 0.0012, IVORY, SHEET.CUFF); }
    for (const s of [-1, 1]) { collar(red, OUTER_NECK, s, 0.036, s > 0 ? 0.0062 : 0.0034, DEEP, SHEET.BAND); }

    /* ---------- váy ---------- */
    const pelvis = id("pelvis"), chain = [...Array(RIBS).keys()].map((i) => JOINTS.map((_, k) => id(`skirt${i}_${k}`)));
    /** Vải váy: dính hông ở trên, xuống dưới theo hai chuỗi xương gần nhất. */
    const swing: Hang = (x, y, z, _u, _v, load) => {
        const top = smoothstep(1.000, 1.075, y);
        if (top > 0) { carry(x, y, z, (b, s) => load.add(b, s * top)); if (top > 0.999) { return; } }
        const a = (Math.atan2(x, z - MID_Z) / TAU + 1) % 1 * RIBS, i = Math.floor(a) % RIBS, f = a - Math.floor(a), k = f * f * (3 - 2 * f);
        for (const [c, share] of [[chain[i], 1 - k], [chain[(i + 1) % RIBS], k]] as [number[], number][]) {
            let left = share * (1 - top);
            for (let q = JOINTS.length - 2; q >= 0; q--) { const w = left * smoothstep(JOINTS[q] + 0.055, JOINTS[q] - 0.055, y); load.add(c[q], w); left -= w; }
            load.add(pelvis, left);
        }
    };
    const inside = (count: number): ((i: number) => boolean) => (i) => i >= count && i < count * 2;
    const twoSided = (stamp: Stamp, front: number, color: Color, lining: Color, hang: Hang, paint: (p: Vertex, back: boolean) => void): void => {
        let i = 0; const back = inside(front);
        attach(to, stamp, color, hang, (p) => { const b = back(i++); if (b) { p.r = lining.r; p.g = lining.g; p.b = lining.b; } paint(p, b); });
    };
    {
        const NU = 180, NV = 40, bottom = (a: number): number => mix(0.092, 0.066, smoothstep(0.3, -1, Math.cos(a)));
        const at: Surface = (u, v) => { const a = u * TAU, y = mix(SKIRT_TOP, bottom(a), Math.pow(v, 0.95)); return flare(a, y, pleat(a, 20, y, 0.0105)); };
        twoSided(outward(NU, NV, at, 0.0025, true), (NU + 1) * (NV + 1), IVORY, ROSE, swing, (p, b) => {
            const a = p.u * TAU, y = p.y, k = pleat(a, 20, y, 1);
            p.a = tone(CLOTH, b ? 0.12 : 0.52 + 0.10 * Math.min(0, k)); mark(p, SHEET.INNER, clamp(p.u * TAU * 0.27 - 0.85, -4, 4), y - bottom(a) + (b ? 5 : 0));
        });
    }
    {
        // Vạt áo ngoài: mở ở trước, góc gấu lượn tròn.
        const NU = 150, NV = 40, open = (y: number): number => mix(0.60, 0.17, smoothstep(0.10, 1.05, y));
        const bottom = (u: number): number => { const e = Math.min(u, 1 - u) * 2; return mix(0.310, 0.118, Math.pow(smoothstep(0, 0.36, e), 0.8)) - 0.030 * smoothstep(0.5, 1, e); };
        const at: Surface = (u, v) => { const y = mix(SKIRT_TOP + 0.002, bottom(u), Math.pow(v, 0.95)), o = open(y), a = mix(o, TAU - o, u), edge = smoothstep(0, 0.05, Math.min(u, 1 - u)); return flare(a, y, 0.006 + 0.015 * smoothstep(1.06, 0.90, y) + 0.004 * edge + 0.010 * smoothstep(0.9, 0.2, y) + edge * pleat(a + 0.1, 13, y, 0.0125)); };
        twoSided(outward(NU, NV, at, 0.0032), (NU + 1) * (NV + 1), RED, ROSE, swing, (p, b) => {
            const u = p.u, y = p.y, o = open(y), a = mix(o, TAU - o, u), r = Math.hypot(p.x, p.z - MID_Z), e = Math.min(u, 1 - u) * (TAU - 2 * o) * r, low = y - bottom(u);
            // Khoảng cách tới mép gần nhất, và chỗ quanh người cho hoa văn.
            p.a = tone(CLOTH, b ? 0.12 : 0.50 + 0.12 * Math.min(0, pleat(a + 0.1, 13, y, 1)));
            p.u = 10 * SHEET.OUTER + 5 + clamp((u - 0.5) * 2 * (TAU / 2 - 0.4) * 0.30, -4.9, 4.9); p.v = low * 0.92 + (b ? 5 : 0);
            // Mặt ngoài một màu, nên ô màu dùng để chở khoảng cách tới mép vạt và độ cao.
            if (!b) { p.r = e; p.g = y; p.b = 0; }
        });
    }

    /* ---------- đai lưng ---------- */
    const body = over(0), girdle = (a: number, y: number, out: number): Vector3 => rim(a, y, out, (x, yy, z) => body(x, yy, z));
    const LOW = 1.064, HIGH = 1.146, HANG = snug;
    const sash = (y0: number, y1: number, out: number, color: Color, sheet: number, kind = CLOTH): void => {
        attach(to, outward(96, 8, (u, v) => girdle(u * TAU, mix(y1, y0, v), out + 0.0030 * Math.sin(Math.PI * v)), 0.004, true), color, HANG, (p) => { const u = p.u, v = p.v; p.a = tone(kind, 0.55); mark(p, sheet, (u - 0.5) * 0.64, (1 - v) * (y1 - y0)); });
    };
    sash(LOW, HIGH, 0.0190, DEEP, SHEET.SASH);
    const loop = (y: number, out: number, r: number, color: Color, kind = GEAR): void => { attach(to, tube([...Array(40).keys()].map((i) => girdle(i / 40 * TAU, y, out)), 120, 8, () => r, true), color, HANG, plain(kind, 0.6)); };
    loop(LOW, 0.0215, 0.0032, GOLD); loop(HIGH, 0.0215, 0.0032, GOLD); for (let i = 1; i < 10; i++) { const a = i / 10 * TAU, p = girdle(a, 1.105, 0.0240), w = p.clone().sub(new Vector3(0, p.y, MID_Z)).normalize(); const V = new Vector3(0, 1, 0); attach(to, gemStamp(p, V, w, 0.0125, 0.0165, 0.004), GOLD, HANG, plain(GEAR, 0.7)); attach(to, gemStamp(p.clone().addScaledVector(w, 0.0025), V, w, 0.0068, 0.0095, 0.005), GEM, HANG, plain(GEAR, 0.7)); }
    // Khoá đai: ngọc đỏ trong khung vàng.
    const front = girdle(0, 1.105, 0.029), F = new Vector3(0, 0.03, 1).normalize(), U = new Vector3(0, 1, -0.03).normalize();
    const oval = (w: number, h: number, count = 28): Vector3[] => [...Array(count).keys()].map((i) => front.clone().add(new Vector3(Math.cos(i / count * TAU) * w, Math.sin(i / count * TAU) * h, 0)));
    attach(to, tube(oval(0.026, 0.019), 56, 10, () => 0.0040, true), GOLD, HANG, plain(GEAR, 0.7));
    attach(to, await carve((x, y, z) => ball(x, y, z, front.x, front.y, front.z - 0.001, 0.0235, 0.0165, 0.0085), front.clone().addScalar(-0.03), front.clone().addScalar(0.03), 0.0022), GEM, HANG, plain(GEAR, 0.7));
    for (const s of [1, -1]) { for (const [x, y, w, h] of [[0.045, 0, 0.010, 0.0055], [0.031, 0.021, 0.006, 0.006], [0.031, -0.021, 0.006, 0.006]]) { const p = girdle(s * x / 0.105, 1.105 + y, 0.0250); attach(to, gemStamp(p, U, p.clone().sub(new Vector3(0, p.y, MID_Z)).normalize(), w, h, 0.005), GOLD, HANG, plain(GEAR, 0.7)); } }

    /* ---------- dây buông và ngọc bội ---------- */
    const strung = (name: string): Hang => (_x, y, _z, _u, _v, load) => {
        let left = 1; for (let q = DROP.length - 2; q >= 0; q--) { const w = left * smoothstep(DROP[q] + 0.03, DROP[q] - 0.03, y); load.add(id(`${name}_${q}`), w); left -= w; } load.add(pelvis, left);
    };
    const falls = (a: number, y: number, out: number): Vector3 => flare(a, y, out + 0.006 * smoothstep(1.03, 0.9, y));
    for (const [name, s, end] of [["cord0", 1, 0.560], ["cord1", -1, 0.610]] as [string, number, number][]) {
        const at: Surface = (u, v) => { const y = mix(1.092, end, v), x = s * mix(0.008, 0.040, v) + (u - 0.5) * mix(0.016, 0.034, smoothstep(0, 0.4, v)) + 0.005 * Math.sin(v * 7 + s), tip = v > 0.94 ? (1 - Math.abs(u - 0.5) * 2) * 0.020 * (v - 0.94) / 0.06 : 0, p = falls(x / 0.16, y - tip, 0.030 + 0.004 * Math.sin(v * 11 + s)); p.x = x; return p; };
        attach(to, outward(6, 40, at, 0.0022), SILK, strung(name), (p) => { const u = p.u, v = p.v; p.a = tone(CLOTH, 0.55); mark(p, SHEET.SILK, (u - 0.5) * 0.034, (1 - v) * (1.092 - end)); });
        // Cánh nơ.
        const bow = [[0, 1.090], [0.026, 1.104], [0.052, 1.094], [0.050, 1.074], [0.024, 1.076]].map(([x, y]) => { const p = girdle(s * x / 0.11, y, 0.030 + 0.12 * x); return p; });
        attach(to, tube(bow, 40, 10, () => 0.0062, true, 0.42, new Vector3(0, 1, 0)), SILK, HANG, plain(CLOTH, 0.6));
    }
    {
        const a = 0.72, y0 = 0.930, c = falls(a, y0, 0.036), outward = c.clone().sub(new Vector3(0, c.y, MID_Z)).normalize(), across = new Vector3().crossVectors(new Vector3(0, 1, 0), outward).normalize(), hang = strung("cord2");
        const thread = (y1: number, y2: number, r: number, color: Color): void => { attach(to, tube([0, 0.33, 0.66, 1].map((t) => falls(a, mix(y1, y2, t), 0.034)), 16, 7, () => r), color, hang, plain(CLOTH, 0.6)); };
        thread(1.066, y0 + 0.030, 0.0022, GEM); thread(y0 - 0.030, y0 - 0.050, 0.0022, GEM);
        const ring = (r: number): Vector3[] => [...Array(24).keys()].map((i) => c.clone().addScaledVector(across, Math.cos(i / 24 * TAU) * r).add(new Vector3(0, Math.sin(i / 24 * TAU) * r, 0)));
        attach(to, tube(ring(0.0215), 48, 10, () => 0.0072, true), JADE, hang, plain(GEAR, 0.75));
        attach(to, tube(ring(0.0075), 24, 8, () => 0.0042, true), GOLD, hang, plain(GEAR, 0.75));
        const k = falls(a, y0 - 0.056, 0.036);
        attach(to, await carve((x, y, z) => ball(x, y, z, k.x, k.y, k.z, 0.0085, 0.0085, 0.0085), k.clone().addScalar(-0.012), k.clone().addScalar(0.012), 0.0018), GOLD, hang, plain(GEAR, 0.75));
        for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, lean = across.clone().multiplyScalar(q); attach(to, tube([0, 0.5, 1].map((t) => falls(a, y0 - 0.062 - 0.110 * t, 0.036 + 0.004 * Math.cos(i * 2.4)).addScaledVector(lean, 0.005 + 0.010 * t)), 12, 6, (t) => mix(0.0030, 0.0021, t)), i % 2 ? SILK : GEM, hang, plain(CLOTH, 0.55)); }
    }

    /* ---------- tay áo ---------- */
    for (const s of [1, -1]) {
        const w = arms(fig, s), tag = s > 0 ? "_l" : "_r", fore = id("lowerarm" + tag), palm = id("hand" + tag), droop = [0, 1].map((k) => id(`sleeve${s > 0 ? 0 : 1}_${k}`)), UP = fig.shoulder.distanceTo(fig.elbow), rel = new Vector3();
        const cloth: Hang = (x, y, z, _u, _v, load) => {
            rel.set(x, y, z).sub(w.at(0)); const d = rel.dot(w.axis), r = rel.dot(w.rear) - (w.at(clamp(d, 0, WRIST)).sub(w.at(0))).dot(w.rear), low = smoothstep(UP - 0.055, UP + 0.055, d), k = low * smoothstep(0.045, 0.130, r) * smoothstep(0.26, 0.40, d), tip = smoothstep(0.40, 0.54, d);
            if (d < 0.14) { const t = smoothstep(0.14, 0.09, d); carry(x, y, z, (b, q) => load.add(b, q * t)); load.add(id("upperarm" + tag), 1 - t); return; }
            load.add(id("upperarm" + tag), 1 - low); load.add(fore, low - k); load.add(droop[0], k * (1 - tip)); load.add(droop[1], k * tip);
        };
        const NU = 72, NV = 46;
        const at: Surface = (u, v) => {
            const q = u * TAU, c = Math.cos(q), e = Math.sin(q), back = c, d = mix(FROM, mouth(back), v), rf = table(SLEEVE, d, 1), rb = table(SLEEVE, d, 2), th = table(SLEEVE, d, 3), fold = 0.0060 * smoothstep(0.20, 0.45, d) * Math.sin(q * 6 + 0.8 + d * 5) + 0.0030 * Math.exp(-Math.pow((d - UP) / 0.040, 2)) * Math.sin(d * 120 + c * 2);
            const far = c > 0 ? rb : rf, flat = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(c), mix(2, 2.6, smoothstep(0.2, 0.45, d)))), 0.5);
            return w.at(Math.min(d, WRIST)).addScaledVector(w.axis, Math.max(0, d - WRIST)).addScaledVector(w.rear, c * (far + fold)).addScaledVector(w.side, Math.sign(e) * flat * (th * (1 - 0.35 * smoothstep(0.3, 1, c)) + fold));
        };
        const made = outward(NU, NV, at, 0.0030, true, (v) => w.at(mix(FROM, WRIST, v)));
        twoSided(made, (NU + 1) * (NV + 1), RED, ROSE, cloth, (p, b) => {
            const u = p.u, v = p.v, back = Math.cos(u * TAU), far = mouth(back) - FROM; p.a = tone(CLOTH, b ? 0.30 : 0.52);
            p.u = 10 * SHEET.SLEEVE + 5 + (u - 0.5) * 0.62; p.v = (1 - v) * far + (b ? 5 : 0);
        });
        // Tay áo lót trắng ôm cổ tay.
        const under: Surface = (u, v) => { const q = u * TAU, d = mix(0.150, WRIST - 0.022, v), r = girth(Math.min(d, 0.41)) + 0.0075 + 0.0040 * smoothstep(0.30, 0.44, d); return w.at(d).addScaledVector(w.rear, Math.cos(q) * r).addScaledVector(w.side, Math.sin(q) * r); };
        const cuff = outward(28, 24, under, 0.0022, true, (v) => w.at(mix(0.150, WRIST - 0.022, v)));
        attach(to, cuff, IVORY, (x, y, z, _u, _v, load) => { const d = rel.set(x, y, z).sub(w.at(0)).dot(w.axis), low = smoothstep(UP - 0.03, UP + 0.03, d); load.add(id("upperarm" + tag), 1 - low); load.add(fore, low * (1 - 0.3 * smoothstep(0.42, 0.45, d))); load.add(palm, 0.3 * low * smoothstep(0.42, 0.45, d)); }, (p) => { const u = p.u, v = p.v; p.a = tone(CLOTH, 0.5); mark(p, SHEET.CUFF, (u - 0.5) * 0.2, (1 - v) * 0.294); });
    }

    /* ---------- dải lụa ---------- */
    {
        const spine = id("spine_03"), T = (s: number): number[] => TIES.map((_, k) => id(`silk${s > 0 ? 0 : 1}_${k}`)), NU = 10, NV = 130, all = [T(1), T(-1)];
        const at: Surface = (u, v) => {
            const s = v < 0.5 ? 1 : -1, t = Math.abs(v - 0.5) * 2, q = 1 - t, p = curve(SCARF, t), d = curve(SCARF, Math.min(1, t + 0.01)).sub(curve(SCARF, Math.max(0, t - 0.01))).normalize(), ang = 0.30 + 0.55 * Math.sin(t * 5.2 + (s > 0 ? 0 : 0.7)) + 0.35 * t;
            // Bề mặt xoay dần dọc theo dải, như lụa trong gió.
            const o = new Vector3(0, 1, 0).addScaledVector(d, -d.y); if (o.lengthSq() < 0.02) { o.set(0, 0, -1).addScaledVector(d, d.z); }
            o.normalize(); const e = new Vector3().crossVectors(d, o), wide = 0.060 * (0.70 + 0.30 * smoothstep(0, 0.35, t)) * (1 + 0.25 * smoothstep(0.7, 1, t));
            p.addScaledVector(o, Math.cos(ang) * (u - 0.5) * 2 * wide).addScaledVector(e, Math.sin(ang) * (u - 0.5) * 2 * wide).addScaledVector(d, -0.05 * (1 - smoothstep(0, 0.05, q)) * Math.abs(u - 0.5));
            void q; return mirrored(p, s);
        };
        let row = 0; const per = NU + 1, place: number[] = [];
        const st = shell(NU, NV, at, 0.0018);
        for (let i = 0; i < st.uv.length / 2; i++) { place.push(st.uv[i * 2 + 1]); }
        attach(to, st, SILK, (x, _y, _z, _u, v, load) => {
            const s = x >= 0 ? 0 : 1, t = Math.abs(v - 0.5) * 2; let left = 1;
            for (let q = TIES.length - 2; q >= 0; q--) { const w = left * smoothstep(TIES[q] - 0.05, TIES[q] + 0.05, t); load.add(all[s][q], w); left -= w; }
            load.add(spine, left);
        }, (p) => { const u = p.u, v = p.v; void row; void per; void place; p.a = tone(CLOTH, 0.60); mark(p, SHEET.SILK, (u - 0.5) * 0.10, (1 - Math.abs(v - 0.5) * 2) * 1.75); });
    }

    /* ---------- hài ---------- */
    for (const s of [1, -1]) {
        const foot = id(s > 0 ? "foot_l" : "foot_r"), toes = id(s > 0 ? "ball_l" : "ball_r"), X = 0.063 * s;
        const shoe: Field = (x, y, z) => {
            let d = ball(x, y, z, X, 0.044, -0.030, 0.034, 0.044, 0.050);
            d = melt(d, ball(x, y, z, X + 0.003 * s, 0.040, 0.050, 0.038, 0.036, 0.085), 0.030);
            d = melt(d, ball(x, y, z, X, 0.046, 0.135, 0.020, 0.018, 0.034), 0.030);
            d = melt(d, ball(x, y, z, X, 0.066, 0.162, 0.010, 0.014, 0.014), 0.024);
            d = melt(d, ball(x, y, z, X, 0.115, -0.024, 0.036, 0.075, 0.040), 0.030);
            return Math.max(d, 0.004 - y, y - 0.160);
        };
        attach(to, await carve(shoe, new Vector3(X - 0.06, -0.004, -0.10), new Vector3(X + 0.06, 0.170, 0.20), 0.0050), DEEP, (_x, y, z, _u, _v, load) => { const k = smoothstep(0.050, 0.100, z) * smoothstep(0.10, 0.07, y); load.add(toes, k); load.add(foot, 1 - k); }, plain(CLOTH, 0.5, (p) => { if (p.y < 0.016) { p.r = IVORY.r; p.g = IVORY.g; p.b = IVORY.b; } else if (p.y < 0.021) { p.r = GOLD.r; p.g = GOLD.g; p.b = GOLD.b; } }));
    }

    await buildCrown(rig, to);
}

/** Phát quan vàng trước búi tóc, trâm hai bên và chuỗi rủ. Toạ độ theo cỡ vẽ như tóc. */
async function buildCrown(rig: Rig, to: Sculpt): Promise<void> {
    const head = on(rig.id.get("Head")!), P = (x: number, y: number, z: number): Vector3 => toModel(new Vector3(x, y, z)), gold = plain(GEAR, 0.72), C = [0, 1.697, 0.004];
    // Cánh sen xoè quanh chân búi.
    for (const [layer, count, tall, wide] of [[0, 7, 0.046, 0.017], [1, 6, 0.032, 0.015]]) {
        for (let i = 0; i < count; i++) {
            const a = (i - (count - 1) / 2) * 0.40, s = Math.sin(a), c = Math.cos(a), h = tall * (1 - 0.28 * Math.abs(a)), r = 0.040 + 0.007 * layer, lean = 0.010 + 0.006 * layer;
            const line = [0, 0.33, 0.66, 1].map((t) => P(C[0] + s * (r + lean * Math.sin(t * 2.2)), C[1] - 0.006 + h * t, -0.026 + c * (r + lean * Math.sin(t * 2.2))));
            attach(to, lock(line, 14, (t) => wide * Math.pow(Math.sin(Math.PI * clamp(0.16 + 0.84 * t, 0, 1)), 0.75), () => 0.0042, () => new Vector3(s, 0.15, c)), GOLD, head, gold);
        }
    }
    const band = [...Array(26).keys()].map((i) => { const a = (i / 25 - 0.5) * 3.6; return P(Math.sin(a) * 0.049, C[1] - 0.007, -0.026 + Math.cos(a) * 0.049); });
    attach(to, tube(band, 60, 8, () => 0.0030), GOLD, head, gold);
    attach(to, gemStamp(P(0, C[1] + 0.012, 0.0345), new Vector3(0, 1, 0), new Vector3(0, 0, 1), 0.0060, 0.0100, 0.0060), GEM, head, gold);
    // Trâm xuyên ngang và bộ dao rủ hai bên.
    attach(to, tube([P(-0.092, 1.716, -0.030), P(-0.03, 1.713, -0.030), P(0.03, 1.713, -0.030), P(0.092, 1.716, -0.030)], 30, 8, (t) => 0.0021 + 0.0010 * Math.abs(t - 0.5)), GOLD, head, gold);
    for (const s of [1, -1]) {
        const top = [0.095 * s, 1.716, -0.030];
        const flower = (cx: number, cy: number, cz: number, r: number, color: Color): void => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, d = new Vector3(Math.cos(a), Math.sin(a), 0); attach(to, lock([0.15, 0.5, 0.8, 1].map((t) => P(cx + d.x * r * t, cy + d.y * r * t, cz + 0.004 * t)), 8, (t) => r * 0.80 * Math.pow(Math.sin(Math.PI * clamp(0.12 + 0.80 * t, 0, 1)), 0.6), () => 0.0030, () => new Vector3(0, 0, 1)), color, head, plain(CLOTH, 0.62)); } attach(to, gemStamp(P(cx, cy, cz + 0.005), new Vector3(0, 1, 0), new Vector3(0, 0, 1), r * 0.24, r * 0.24, 0.003), GOLD, head, gold); };
        flower(top[0], top[1], -0.022, 0.0185, RED); flower(top[0] - 0.026 * s, top[1] + 0.012, -0.016, 0.0125, IVORY); flower(top[0] - 0.020 * s, top[1] - 0.018, -0.014, 0.0110, SILK);
        for (const [dx, len] of [[-0.006, 0.050], [0.006, 0.066]]) {
            const x = top[0] + dx;
            attach(to, tube([0, 0.5, 1].map((t) => P(x, top[1] - 0.010 - len * t, -0.024)), 10, 6, () => 0.0010), GOLD, head, gold);
            for (const t of [0.35, 0.7]) { attach(to, gemStamp(P(x, top[1] - 0.010 - len * t, -0.024), new Vector3(0, 1, 0), new Vector3(0, 0, 1), 0.0030, 0.0036, 0.003), GEM, head, gold); }
            attach(to, lock([0, 0.4, 0.8, 1].map((t) => P(x, top[1] - 0.010 - len - 0.020 * t, -0.024)), 8, (t) => 0.0085 * Math.sin(Math.PI * clamp(0.1 + 0.85 * t, 0, 1)), () => 0.0030, () => new Vector3(0, 0, 1)), GOLD, head, gold);
        }
    }
}
