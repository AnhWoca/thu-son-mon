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
export const SHEET = { OUTER: 1, INNER: 2, SLEEVE: 3, BAND: 4, SASH: 5, SILK: 6, CUFF: 7, CAPE: 8 };

/* ---------- màu ---------- */
export const RED = new Color(0x474a58), DEEP = new Color(0x272a34), IVORY = new Color(0xf0eeea), ROSE = new Color(0x4b8488), GOLD = new Color(0xd6cdbc), SILK = new Color(0x3f9488), JADE = new Color(0x58c79a), GEM = new Color(0x2fb880), BOOT = new Color(0x2a2b35);

/* ---------- váy ---------- */
/** Cao, nửa bề ngang, sâu ra trước, sâu ra sau: đường ngoài của váy trong. */
const SKIRT = [
    [0.035, 0.174, 0.146, 0.188], [0.150, 0.172, 0.145, 0.184], [0.300, 0.170, 0.143, 0.178], [0.450, 0.168, 0.140, 0.171], [0.600, 0.165, 0.135, 0.163], [0.750, 0.161, 0.128, 0.152],
    [0.870, 0.158, 0.121, 0.138], [0.960, 0.150, 0.112, 0.121], [1.040, 0.1390, 0.1010, 0.0880], [1.100, 0.1290, 0.0960, 0.0790],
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
const SLEEVE = [[0.06, 0.0450, 0.0450, 0.0450], [0.085, 0.0495, 0.0495, 0.0485], [0.12, 0.0530, 0.0540, 0.0520], [0.20, 0.0580, 0.0650, 0.0570], [0.28, 0.0640, 0.0840, 0.0620], [0.36, 0.0700, 0.1080, 0.0670], [0.44, 0.0750, 0.1250, 0.0700]];
/** Tay áo nửa: dừng giữa cẳng tay, để lộ hộ uyển. */
const mouth = (back: number): number => mix(0.318, 0.372, smoothstep(-0.35, 1, back));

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
const SCARF = [[0, 1.108, -0.090], [0.030, 1.104, -0.118], [0.075, 1.050, -0.185], [0.135, 0.950, -0.250], [0.190, 0.820, -0.290], [0.225, 0.690, -0.330], [0.285, 0.560, -0.350], [0.355, 0.440, -0.350], [0.390, 0.310, -0.400]].map(([x, y, z]) => new Vector3(x, y, z));
const TIES = [0.16, 0.32, 0.49, 0.66, 0.83, 1];
const mirrored = (p: Vector3, s: number): Vector3 => new Vector3(p.x * s, p.y, p.z);
export function scarfChains(): Chain[] { return [1, -1].map((s) => ({ name: s > 0 ? "silk0" : "silk1", parent: "pelvis", points: TIES.map((t) => mirrored(curve(SCARF, t), s)) })); }

/** Dây ngọc bội và hai dải buông trước đai. */
const DROP = [1.075, 0.960, 0.840, 0.720, 0.600];
export function cordChains(): Chain[] { return [["cord0", 0.022], ["cord1", -0.022], ["cord2", 0.95]].map(([name, a]) => ({ name: name as string, parent: "pelvis", points: DROP.map((y) => flare(a as number, y, 0.034)) })); }

/* ---------- đường cổ áo ---------- */
/** Hai đầu của một đường vạt trước, bên trái người mặc: chỗ cạnh cổ và chỗ chui vào đai phía bên kia. */
type Neck = { top: number[]; low: number[]; nape: number };
const INNER_NECK: Neck = { top: [0.0510, 1.4100], low: [-0.0720, 1.1500], nape: 1.4260 }, OUTER_NECK: Neck = { top: [0.0790, 1.3880], low: [-0.0330, 1.1300], nape: 1.4080 };
/** Mét tới mép áo, dương là có vải. */
function covered(n: Neck, x: number, y: number, z: number): number {
    const dx = n.low[0] - n.top[0], dy = n.low[1] - n.top[1], l = Math.hypot(dx, dy), side = (px: number): number => ((px - n.top[0]) * -dy + (y - n.top[1]) * dx) / l;
    return mix(n.nape - 0.25 * (z + 0.05) - y, Math.max(side(x), side(-x)), smoothstep(-0.030, 0.012, z));
}

export async function buildRobe(rig: Rig, fig: Figure, to: Sculpt): Promise<void> {
    const id = (n: string): number => { const k = rig.id.get(n); if (k === undefined) { throw new Error("không có khớp " + n); } return k; };
    const carry = flesh(rig, fig), snug: Hang = (x, y, z, _u, _v, load) => { carry(x, y, z, (b, s) => load.add(b, s)); }, n = new Vector3();
    const than = (f: Field): Field => (x, y, z) => f(x, y, z) - (0.013 * Math.exp(-Math.pow((y - 1.110) / 0.075, 2)) + 0.007 * Math.exp(-Math.pow((y - 1.300) / 0.060, 2))) * smoothstep(0.02, 0.09, Math.abs(x)) * smoothstep(0.24, 0.17, Math.abs(x));
    const over = (grow: number): Field => than(dressed(fig, grow));
    const white = over(0.0040), red = over(0.0090);
    const onto = (f: Field, p: Vector3, out: number): Vector3 => { const q = p.clone(); for (let i = 0; i < 10; i++) { const h = f(q.x, q.y, q.z) - out; slope(f, q.x, q.y, q.z, n); q.addScaledVector(n, -h); } return q; };
    const mark = (p: Vertex, sheet: number, across: number, down: number): void => { p.u = 10 * sheet + 5 + across; p.v = down; };

    /* ---------- da ở cổ ---------- */
    const neck = cut(await carve(fig.core, new Vector3(-0.16, 1.215, -0.12), new Vector3(0.16, 1.480, 0.17), 0.0066), (x, y, z) => Math.max(0.016 - covered(INNER_NECK, x, y, z), -1)).left;
    attach(to, neck, FLESH, snug, plain(SKIN, 0.5, (p) => { p.a = tone(SKIN, mix(0.55, 0.12, smoothstep(1.408, 1.428, p.y) * smoothstep(0.070, 0.050, Math.abs(p.x)) * smoothstep(-0.026, -0.006, p.z))); }));

    /* ---------- hai lớp thân áo ---------- */
    const lo = new Vector3(-0.31, 1.045, -0.17), hi = new Vector3(0.31, 1.450, 0.19);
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
            if (v < 0.36 && w.x * p.x + w.y * (p.y - 1.46) + w.z * (p.z + 0.01) < 0) { w.negate(); }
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
        const NU = 180, NV = 40, bottom = (_a: number): number => 0.190;
        const at: Surface = (u, v) => { const a = u * TAU, y = mix(SKIRT_TOP, bottom(a), Math.pow(v, 0.95)); return flare(a, y, pleat(a, 11, y, 0.0060)); };
        twoSided(outward(NU, NV, at, 0.0025, true), (NU + 1) * (NV + 1), IVORY, ROSE, swing, (p, b) => {
            const a = p.u * TAU, y = p.y, k = pleat(a, 11, y, 1);
            p.a = tone(CLOTH, b ? 0.12 : 0.52 + 0.10 * Math.min(0, k)); mark(p, SHEET.INNER, clamp(p.u * TAU * 0.27 - 0.85, -4, 4), y - bottom(a) + (b ? 5 : 0));
        });
    }
    {
        // Vạt áo ngoài: mở ở trước, góc gấu lượn tròn.
        const NU = 150, NV = 40, open = (y: number): number => mix(0.74, 0.40, smoothstep(0.10, 1.05, y));
        const bottom = (u: number): number => { const e = Math.min(u, 1 - u) * 2; return mix(0.420, 0.372, smoothstep(0, 0.30, e)) - 0.020 * smoothstep(0.5, 1, e); };
        const at: Surface = (u, v) => { const y = mix(SKIRT_TOP + 0.002, bottom(u), Math.pow(v, 0.95)), o = open(y), a = mix(o, TAU - o, u), edge = smoothstep(0, 0.05, Math.min(u, 1 - u)); return flare(a, y, 0.006 + 0.015 * smoothstep(1.06, 0.90, y) + 0.004 * edge + 0.001 * smoothstep(0.9, 0.2, y) + edge * pleat(a + 0.1, 9, y, 0.0075)); };
        twoSided(outward(NU, NV, at, 0.0032), (NU + 1) * (NV + 1), RED, ROSE, swing, (p, b) => {
            const u = p.u, y = p.y, o = open(y), a = mix(o, TAU - o, u), r = Math.hypot(p.x, p.z - MID_Z), e = Math.min(u, 1 - u) * (TAU - 2 * o) * r, low = y - bottom(u);
            // Khoảng cách tới mép gần nhất, và chỗ quanh người cho hoa văn.
            p.a = tone(CLOTH, b ? 0.12 : 0.50 + 0.12 * Math.min(0, pleat(a + 0.1, 9, y, 1)));
            p.u = 10 * SHEET.OUTER + 5 + clamp((u - 0.5) * 2 * (TAU / 2 - 0.4) * 0.30, -4.9, 4.9); p.v = low * 0.92 + (b ? 5 : 0);
            // Mặt ngoài một màu, nên ô màu dùng để chở khoảng cách tới mép vạt và độ cao.
            if (!b) { p.r = e; p.g = y; p.b = 0; }
        });
    }

    // Quần dài bó vào ủng. Lúc ngồi thì thay bằng trường trong (tờ INNER), xem locPhan trong duoi0.ts.
    for (const s of [1, -1]) {
        const tag = s > 0 ? "_l" : "_r", dui = id("thigh" + tag), ong = id("calf" + tag), no = table;
        const PHONG = [[0.255, 0.008], [0.290, 0.014], [0.325, 0.030], [0.380, 0.031], [0.460, 0.022], [0.540, 0.018], [0.700, 0.014], [0.900, 0.010]];
        const at: Surface = (u, v) => { const a = u * TAU, y = mix(0.900, 0.255, v); return fig.leg(s, y, a, no(PHONG, y, 1) + 0.0045 * Math.sin(a * 5 + y * 9) * smoothstep(0.62, 0.36, y) + 0.0030 * Math.sin(y * 95 + Math.cos(a) * 1.6) * Math.exp(-Math.pow((y - 0.355) / 0.050, 2))); };
        attach(to, outward(30, 46, at, 0.0026, true, (v) => { const y = mix(0.900, 0.255, v); return fig.leg(s, y, 0, 0).add(fig.leg(s, y, Math.PI, 0)).multiplyScalar(0.5); }), RED, (_x, y, _z, _u, _v, load) => { const k = smoothstep(0.450, 0.575, y), t = smoothstep(0.86, 0.95, y); load.add(id("pelvis"), t); load.add(dui, k * (1 - t)); load.add(ong, 1 - k); }, (p) => { const u = p.u; p.a = tone(CLOTH, 0.52); mark(p, 9, (u - 0.5) * 0.3, p.y); });
    }
    {
        // Tấm che trước: một dải vải dày buông thẳng từ đai, viền như vạt áo.
        const NU = 14, NV = 40, top = 1.080, end = 0.375, half = (y: number): number => mix(0.074, 0.056, smoothstep(end, top, y));
        const at: Surface = (u, v) => { const x = (u - 0.5) * 2, tip = v > 0.9 ? (1 - Math.abs(x)) * 0.040 * (v - 0.9) / 0.1 : 0, y = mix(top, end, v) - tip, h = half(y), w = table(SKIRT, y, 1), p = flare(Math.asin(clamp(x * h / w, -1, 1)), y, 0.020 + 0.010 * smoothstep(1.05, 0.90, y) + 0.003 * (1 - x * x)); p.x = x * h; return p; };
        twoSided(outward(NU, NV, at, 0.0034), (NU + 1) * (NV + 1), RED, ROSE, swing, (p, b) => {
            const x = (p.u - 0.5) * 2, y = p.y, h = half(y), low = y - end + (1 - Math.abs(x)) * 0.040; p.a = tone(CLOTH, b ? 0.12 : 0.56);
            p.u = 10 * SHEET.OUTER + 5 + clamp(x * h, -0.2, 0.2); p.v = Math.max(0, low) + (b ? 5 : 0); if (!b) { p.r = (1 - Math.abs(x)) * h * 1.15; p.g = y; p.b = 0; }
        });
    }

    /* ---------- đai lưng ---------- */
    const body = over(0), girdle = (a: number, y: number, out: number): Vector3 => rim(a, y, out, (x, yy, z) => body(x, yy, z));
    const LOW = 1.052, HIGH = 1.146, HANG = snug;
    const sash = (y0: number, y1: number, out: number, color: Color, sheet: number, kind = CLOTH): void => {
        attach(to, outward(96, 8, (u, v) => girdle(u * TAU, mix(y1, y0, v), out + 0.0030 * Math.sin(Math.PI * v)), 0.004, true), color, HANG, (p) => { const u = p.u, v = p.v; p.a = tone(kind, 0.55); mark(p, sheet, (u - 0.5) * 0.64, (1 - v) * 0.074); });
    };
    sash(LOW, HIGH, 0.0225, DEEP, SHEET.SASH);
    const loop = (y: number, out: number, r: number, color: Color, kind = GEAR): void => { attach(to, tube([...Array(40).keys()].map((i) => girdle(i / 40 * TAU, y, out)), 120, 8, () => r, true), color, HANG, plain(kind, 0.6)); };
    loop(LOW, 0.0250, 0.0042, GOLD); loop(HIGH, 0.0250, 0.0042, GOLD);
    // Khoá đai: ngọc đỏ trong khung vàng.
    const front = girdle(0, 1.099, 0.034), F = new Vector3(0, 0.03, 1).normalize(), U = new Vector3(0, 1, -0.03).normalize();
    const oval = (w: number, h: number, count = 28): Vector3[] => [...Array(count).keys()].map((i) => front.clone().add((() => { const c = Math.cos(i / count * TAU), q = Math.sin(i / count * TAU); return new Vector3(Math.sign(c) * Math.pow(Math.abs(c), 0.45) * w, Math.sign(q) * Math.pow(Math.abs(q), 0.45) * h, 0); })()));
    attach(to, tube(oval(0.034, 0.030), 72, 10, () => 0.0052, true), GOLD, HANG, plain(GEAR, 0.7));
    attach(to, await carve((x, y, z) => ball(x, y, z, front.x, front.y, front.z - 0.001, 0.0250, 0.0210, 0.0100), front.clone().addScalar(-0.03), front.clone().addScalar(0.03), 0.0022), GEM, HANG, plain(GEAR, 0.7));
    for (const s of [1, -1]) { for (const [x, y, w, h] of [[0.056, 0, 0.010, 0.012]]) { const p = girdle(s * x / 0.120, 1.103 + y, 0.0250); attach(to, gemStamp(p, U, p.clone().sub(new Vector3(0, p.y, MID_Z)).normalize(), w, h, 0.005), GOLD, HANG, plain(GEAR, 0.7)); } }

    // Thẻ bạc khảm ngọc cách đều quanh đai.
    for (let i = 1; i < 10; i++) { const a = i / 10 * TAU, p = girdle(a, 1.099, 0.0275), w = p.clone().sub(new Vector3(0, p.y, MID_Z)).normalize(); attach(to, gemStamp(p, U, w, 0.0150, 0.0190, 0.004), GOLD, HANG, plain(GEAR, 0.7)); attach(to, gemStamp(p.clone().addScaledVector(w, 0.0025), U, w, 0.0080, 0.0110, 0.005), GEM, HANG, plain(GEAR, 0.7)); }

    /* ---------- dây buông và ngọc bội ---------- */
    const strung = (name: string): Hang => (_x, y, _z, _u, _v, load) => {
        let left = 1; for (let q = DROP.length - 2; q >= 0; q--) { const w = left * smoothstep(DROP[q] + 0.03, DROP[q] - 0.03, y); load.add(id(`${name}_${q}`), w); left -= w; } load.add(pelvis, left);
    };
    const falls = (a: number, y: number, out: number): Vector3 => flare(a, y, out + 0.006 * smoothstep(1.03, 0.9, y));
    {
        const a = 0.95, y0 = 0.930, c = falls(a, y0, 0.036), outward = c.clone().sub(new Vector3(0, c.y, MID_Z)).normalize(), across = new Vector3().crossVectors(new Vector3(0, 1, 0), outward).normalize(), hang = strung("cord2");
        const thread = (y1: number, y2: number, r: number, color: Color): void => { attach(to, tube([0, 0.33, 0.66, 1].map((t) => falls(a, mix(y1, y2, t), 0.034)), 16, 7, () => r), color, hang, plain(CLOTH, 0.6)); };
        thread(1.066, y0 + 0.030, 0.0022, GEM); thread(y0 - 0.030, y0 - 0.050, 0.0022, GEM);
        const ring = (r: number): Vector3[] => [...Array(24).keys()].map((i) => c.clone().addScaledVector(across, Math.cos(i / 24 * TAU) * r).add(new Vector3(0, Math.sin(i / 24 * TAU) * r, 0)));
        attach(to, tube(ring(0.0215), 48, 10, () => 0.0072, true), JADE, hang, plain(GEAR, 0.75));
        attach(to, tube(ring(0.0075), 24, 8, () => 0.0042, true), GOLD, hang, plain(GEAR, 0.75));
        const k = falls(a, y0 - 0.056, 0.036);
        attach(to, await carve((x, y, z) => ball(x, y, z, k.x, k.y, k.z, 0.0085, 0.0085, 0.0085), k.clone().addScalar(-0.012), k.clone().addScalar(0.012), 0.0018), GOLD, hang, plain(GEAR, 0.75));
        for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, lean = across.clone().multiplyScalar(q); attach(to, tube([0, 0.5, 1].map((t) => falls(a, y0 - 0.062 - 0.110 * t, 0.036 + 0.004 * Math.cos(i * 2.4)).addScaledVector(lean, 0.005 + 0.010 * t)), 12, 6, (t) => mix(0.0030, 0.0021, t)), i % 2 ? SILK : JADE, hang, plain(CLOTH, 0.55)); }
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
        // Hộ uyển: ống da sẫm bó cẳng tay, ba vòng kim loại và một viên ngọc.
        const theo: Hang = (x, y, z, _u, _v, load) => { const d = rel.set(x, y, z).sub(w.at(0)).dot(w.axis); load.add(fore, 1 - 0.22 * smoothstep(0.42, 0.455, d)); load.add(palm, 0.22 * smoothstep(0.42, 0.455, d)); };
        const vong = (d: number, them: number) => (q: number): Vector3 => { const r = girth(Math.min(d, 0.41)) + them; return w.at(d).addScaledVector(w.rear, Math.cos(q) * r).addScaledVector(w.side, Math.sin(q) * r); };
        const D0 = 0.300, D1 = 0.452, day = (v: number): number => mix(0.0165, 0.0120, v) + 0.004 * Math.pow(v, 6);
        attach(to, outward(28, 14, (u, v) => vong(mix(D0, D1, v), day(v))(u * TAU), 0.0034, true, (v) => w.at(mix(D0, D1, v))), DEEP, theo, plain(CLOTH, 0.58));
        for (const [d, k] of [[D1 - 0.004, 1], [0.415, 0.8], [0.350, 0.8]]) { const f = vong(d, day((d - D0) / (D1 - D0)) + 0.0015); attach(to, tube([...Array(20).keys()].map((i) => f(i / 20 * TAU)), 40, 7, () => 0.0036 * k, true), GOLD, theo, plain(GEAR, 0.7)); }
        for (const q of [Math.PI / 2]) { const f = vong(0.383, day(0.55) + 0.002), p = f(q), o = p.clone().sub(w.at(0.383)).normalize(); attach(to, gemStamp(p, w.axis, o, 0.0120, 0.0190, 0.006), GOLD, theo, plain(GEAR, 0.7)); attach(to, gemStamp(p.clone().addScaledVector(o, 0.003), w.axis, o, 0.0070, 0.0120, 0.006), GEM, theo, plain(GEAR, 0.7)); }
        // Tay áo lót trắng ôm cổ tay.
        const under: Surface = (u, v) => { const q = u * TAU, d = mix(0.150, WRIST - 0.022, v), r = girth(Math.min(d, 0.41)) + 0.0075 + 0.0040 * smoothstep(0.30, 0.44, d); return w.at(d).addScaledVector(w.rear, Math.cos(q) * r).addScaledVector(w.side, Math.sin(q) * r); };
        const cuff = outward(28, 24, under, 0.0022, true, (v) => w.at(mix(0.150, WRIST - 0.022, v)));
        attach(to, cuff, IVORY, (x, y, z, _u, _v, load) => { const d = rel.set(x, y, z).sub(w.at(0)).dot(w.axis), low = smoothstep(UP - 0.03, UP + 0.03, d); load.add(id("upperarm" + tag), 1 - low); load.add(fore, low * (1 - 0.3 * smoothstep(0.42, 0.45, d))); load.add(palm, 0.3 * low * smoothstep(0.42, 0.45, d)); }, (p) => { const u = p.u, v = p.v; p.a = tone(CLOTH, 0.5); mark(p, SHEET.CUFF, (u - 0.5) * 0.2, (1 - v) * 0.294); });
    }

    /* ---------- vân kiên: hai lớp vai áo xẻ hình mây, để hở trước cổ ---------- */
    /** Vai áo chỉ theo tay một nửa, phần còn lại theo xương đòn, nên giơ tay không bị nhàu. */
    const arm = [id("upperarm_l"), id("upperarm_r")], clav = [id("clavicle_l"), id("clavicle_r")];
    const drape: Hang = (x, y, z, _u, _v, load) => { carry(x, y, z, (b, s) => { const k = arm.indexOf(b); if (k < 0) { load.add(b, s); } else { load.add(b, s * 0.5); load.add(clav[k], s * 0.5); } }); };
    for (const [layer, wide, deep, lift, tint, lobes] of [[0, 0.236, 1.268, 0.0095, new Color(0x3f8286), 8], [1, 0.196, 1.304, 0.0175, RED, 8]] as [number, number, number, number, Color, number][]) {
        const GAP = 0.80, NU = 160, NV = 22, len = 0.150 - 0.030 * layer;
        const at: Surface = (u, v) => {
            const a = mix(GAP, TAU - GAP, u), s = Math.sin(a), c = Math.cos(a), lobe = Math.pow(Math.abs(Math.cos((u * lobes - 0.5 + 0.5 * layer) * Math.PI)), 0.55), k = v * (0.80 + 0.20 * lobe);
            const from = new Vector3(s * 0.080, 1.392 - 0.010 * c, c > 0 ? c * 0.040 : -0.020 + c * 0.060), to = new Vector3(s * wide, deep + 0.010 * Math.max(0, c), c * (c > 0 ? 0.125 : 0.135));
            const p = from.lerp(to, k); p.y += 0.046 * Math.sin(Math.PI * k);
            const want = lift + 0.007 * v * v; for (let i = 0; i < 8; i++) { const h = red(p.x, p.y, p.z) - want; if (h >= 0) { break; } slope(red, p.x, p.y, p.z, n); p.addScaledVector(n, -h); }
            return p;
        };
        const made = outward(NU, NV, at, 0.0026);
        twoSided(made, (NU + 1) * (NV + 1), tint, ROSE, drape, (p, b) => { const u = p.u, v = p.v, e = Math.min(u, 1 - u) * 0.9; p.a = tone(CLOTH, 0.55); p.u = 10 * SHEET.CAPE + 5 + (u - 0.5); p.v = Math.min((1 - v) * len, e + 0.002) + (b ? 5 : 0); });
        for (const s of [0.004, 0.996]) { const q = at(s, 0.42), w = q.clone().setY(0).normalize(); attach(to, gemStamp(q.addScaledVector(w, 0.004), U, w, 0.0075, 0.0075, 0.006), GEM, snug, plain(GEAR, 0.7)); }
    }

    /* ---------- hài ---------- */
    for (const s of [1, -1]) {
        const foot = id(s > 0 ? "foot_l" : "foot_r"), toes = id(s > 0 ? "ball_l" : "ball_r"), calf = id(s > 0 ? "calf_l" : "calf_r"), X = 0.063 * s;
        const shoe: Field = (x, y, z) => {
            let d = ball(x, y, z, X, 0.044, -0.030, 0.034, 0.044, 0.050);
            d = melt(d, ball(x, y, z, X + 0.003 * s, 0.036, 0.045, 0.036, 0.032, 0.078), 0.030);
            d = melt(d, ball(x, y, z, X, 0.038, 0.115, 0.020, 0.018, 0.030), 0.030);
            d = melt(d, ball(x, y, z, X, 0.046, 0.134, 0.010, 0.012, 0.012), 0.024);
            d = melt(d, Math.max(Math.hypot(x - X, z + 0.022) - mix(0.036, 0.050, smoothstep(0.08, 0.30, y)), y - 0.300, 0.05 - y), 0.030);
            return Math.max(d, 0.004 - y, y - 0.296);
        };
        const whole = await carve(shoe, new Vector3(X - 0.06, -0.004, -0.10), new Vector3(X + 0.06, 0.310, 0.20), 0.0056), tread: Hang = (_x, y, z, _u, _v, load) => { const k = smoothstep(0.050, 0.100, z) * smoothstep(0.10, 0.07, y); const up = (1 - k) * smoothstep(0.10, 0.17, y); load.add(toes, k); load.add(calf, up); load.add(foot, 1 - k - up); };
        attach(to, tube([...Array(24).keys()].map((i) => new Vector3(X + Math.sin(i / 24 * TAU) * 0.0505, 0.291 + 0.016 * Math.cos(i / 24 * TAU), -0.022 + Math.cos(i / 24 * TAU) * 0.0505)), 48, 7, () => 0.0042, true), GOLD, (_x, _y, _z, _u, _v, load) => { load.add(calf, 1); }, plain(GEAR, 0.7));
        attach(to, cut(whole, (_x, y) => y - 0.020).left, BOOT, tread, plain(CLOTH, 0.5)); attach(to, cut(whole, (_x, y) => 0.020 - y).left, IVORY, tread, plain(CLOTH, 0.5));
    }

    await buildCrown(rig, to);
}

/** Quan ngọc trước gốc đuôi ngựa, vòng bạc buộc tóc, và trâm bạc dài xuyên ngang có tua. Toạ độ theo cỡ vẽ như tóc. */
async function buildCrown(rig: Rig, to: Sculpt): Promise<void> {
    const head = on(rig.id.get("Head")!), P = (x: number, y: number, z: number): Vector3 => toModel(new Vector3(x, y, z)), silver = plain(GEAR, 0.72);
    // Trục của búi: từ chỗ buộc hướng lên và ra sau.
    const o = new Vector3(0, 1.672, -0.075), up = new Vector3(0, 0.80, -0.60).normalize(), side = new Vector3(1, 0, 0), front = new Vector3().crossVectors(side, up).normalize();
    const Q = (x: number, y: number, z: number): Vector3 => toModel(o.clone().addScaledVector(side, x).addScaledVector(up, y).addScaledVector(front, z));
    const ring = (y: number, r: number, thick: number, c: Color): void => { attach(to, tube([...Array(28).keys()].map((i) => Q(Math.sin(i / 28 * TAU) * r * 1.15, y, Math.cos(i / 28 * TAU) * r)), 64, 8, () => thick, true), c, head, silver); };
    ring(-0.004, 0.0300, 0.0044, GOLD); ring(0.006, 0.0285, 0.0056, JADE); ring(0.016, 0.0270, 0.0036, GOLD); ring(0.028, 0.0260, 0.0032, SILK);
    // Cánh ngọc xoè trước búi.
    for (const [layer, count, tall, wide] of [[0, 5, 0.054, 0.024], [1, 4, 0.036, 0.020]]) {
        for (let i = 0; i < count; i++) {
            const a = (i - (count - 1) / 2) * 0.52, s = Math.sin(a), c = Math.cos(a), h = tall * (1 - 0.26 * Math.abs(a)), r = 0.034 + 0.007 * layer, lean = 0.012;
            const line = [0, 0.33, 0.66, 1].map((t) => Q(s * (r * 1.12 + lean * Math.sin(t * 2.4)), -0.006 + h * t, c * (r + lean * Math.sin(t * 2.4))));
            attach(to, lock(line, 14, (t) => wide * Math.pow(Math.sin(Math.PI * clamp(0.18 + 0.82 * t, 0, 1)), 0.70), () => 0.0052, () => side.clone().multiplyScalar(s).addScaledVector(front, c).addScaledVector(up, 0.1)), layer ? JADE : GEM, head, silver);
        }
    }
    attach(to, gemStamp(Q(0, 0.008, 0.0480), up, front, 0.0075, 0.0100, 0.0070), GOLD, head, silver);
    // Trâm bạc: đầu trâm cuộn mây bên phải chàng, một tua ngọc rủ.
    const y = 0.018, z = 0.004;
    attach(to, tube([Q(-0.074, y, z), Q(-0.03, y, z), Q(0.03, y, z), Q(0.070, y, z)], 40, 8, (t) => mix(0.0036, 0.0016, t)), GOLD, head, silver);
    const h = Q(-0.082, y, z);
    for (const [dx, dy, r] of [[-0.004, 0, 0.0105], [-0.016, 0.009, 0.0065], [-0.016, -0.009, 0.0065]]) { attach(to, tube([...Array(18).keys()].map((i) => h.clone().add(new Vector3(dx + Math.cos(i / 18 * TAU) * r, dy + Math.sin(i / 18 * TAU) * r, 0))), 36, 8, () => 0.0023, true), GOLD, head, silver); }
    attach(to, gemStamp(h.clone().add(new Vector3(-0.004, 0, 0.002)), new Vector3(0, 1, 0), new Vector3(0, 0, 1), 0.0050, 0.0050, 0.005), GEM, head, silver);
}
