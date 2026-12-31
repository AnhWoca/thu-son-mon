import { AnimationClip } from "three";
import { ALL, ANKLE, BALL, Body, DEG, Figure, Foot, Hand, ankleOf, mix, wave } from "./poser";
import { Rig } from "./rig";

/** Các dáng của cô. Mỗi dáng là một vòng lặp, tính từ vài con số như trong moves.ts của kho gốc. */
const hand = (p: number[], fingers: number[], palm: number[], elbow: number[], curl: number, gun = 0): Hand => ({ p, fingers, palm, elbow, curl, gun });
function onBall(x: number, z: number, heel: number, out: number): Foot { const a = ankleOf(BALL, 0, heel), t = out * DEG; return { p: [x + Math.sin(t) * a[1] * (x > 0 ? 1 : -1), a[0], z + Math.cos(t) * a[1]], heel, out, toes: 0 }; }
export const LONG = 6;

/** Đứng yên: tay phải bắt kiếm chỉ trước ngực, tay trái đặt trước đai. */
function rest(t: number): Body {
    const k = t / LONG, b = wave(k * 2), slow = wave(k), late = wave(k * 2 - 0.12);
    return {
        hips: [0.016 + 0.006 * slow, -0.008 + 0.0024 * b, 0.003 * slow], pelvis: [-1, 5 + 1.5 * slow, 2.6], chest: [-2 - 1.5 * b, -3 + 2.0 * slow, -2.0], head: [2.5 + 0.8 * late, 5 + 5 * wave(k - 0.08), 2.5 + 1.0 * slow],
        right: hand([-0.085, 1.205 + 0.006 * late, 0.235 + 0.003 * b], [0.20, 0.96, 0.06], [0.93, -0.18, -0.12], [-0.80, -0.75, -0.10], 0.3, 1),
        left: hand([0.120, 1.010 + 0.005 * late, 0.205], [-0.93, -0.16, 0.30], [-0.10, 0.92, -0.30], [0.75, -0.60, -0.45], 0.20),
        feet: [{ p: [0.070, ANKLE, -0.030], heel: 0, out: 8, toes: 0 }, { p: [-0.088, ANKLE, 0.014], heel: 0, out: 16, toes: 0 }],
    };
}
/** Ngự kiếm: chân trước chân sau trên mặt kiếm, tay trái chỉ hướng, tay phải buông ra sau. */
function ride(t: number): Body {
    const k = t / LONG, b = wave(k * 2), slow = wave(k), late = wave(k * 2 - 0.15);
    return {
        hips: [0.010 * slow, -0.050 + 0.007 * b, 0.030], pelvis: [4, 20 + 2 * slow, 2 * slow], chest: [5 - 1.2 * b, 14 + 2 * slow, -2 + 2.5 * slow], head: [-1 + 0.8 * late, -2 + 3 * slow, 1.5 * slow],
        left: hand([0.235, 1.300 + 0.012 * late, 0.425], [-0.18, 0.18, 0.97], [-0.60, -0.78, 0.05], [0.75, -0.65, -0.10], 0.3, 1),
        right: hand([-0.400, 1.055 + 0.014 * b, -0.105], [-0.72, -0.62, -0.25], [0.45, -0.75, 0.30], [-0.35, 0.10, -0.95], 0.18),
        feet: [onBall(0.034, 0.075, 0, 8), onBall(-0.034, -0.120, 0, 34)],
    };
}
export async function clipsOf(rig: Rig): Promise<Record<string, AnimationClip>> {
    const her = new Figure(rig);
    return { dung: await her.clip("dung", LONG, 30, true, ALL, rest), kiem: await her.clip("kiem", LONG, 30, true, ALL, ride) };
}
