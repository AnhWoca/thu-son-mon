import { Vector3 } from "three";
import { CLOTH, GEAR } from "../src/player/toon";
import { curve, grid, tube } from "./form";
import { attach, gemStamp, on, plain } from "./kit";
import { GEM, GOLD, IVORY, JADE, DEEP, SILK } from "./robe";
import { Sculpt, clamp, mix, smoothstep } from "./sculpt";

/** Phi kiếm: lưỡi nằm phẳng dọc trục z, mũi về phía trước, mặt trên ở y = 0. Dài 1,75 m. */
export function buildSword(to: Sculpt): void {
    const bone = on(0), B = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z);
    const half = (z: number): number => 0.066 * mix(1, 0.86, smoothstep(-0.45, 0.9, z)) * Math.sqrt(clamp((1.13 - z) / 0.24, 0, 1)), thick = 0.011;
    for (const s of [1, -1]) {
        const blade = grid(8, 90, (u, v) => { const z = mix(1.129, -0.480, v), q = (u - 0.5) * 2 * s, w = half(z); return B(q * w, -thick + s * thick * Math.min(1, (1 - Math.abs(q)) * 2.6) * Math.min(1, w / 0.02), z); });
        attach(to, blade, IVORY, bone, plain(GEAR, 0.6, (p) => { const q = Math.abs(p.x) / Math.max(0.001, half(p.z)); if (q < 0.42 && p.z < 0.86) { const g = 0.5 + 0.5 * Math.sin(p.z * 9); p.r = mix(0.010, 0.060, g); p.g = mix(0.200, 0.420, g); p.b = mix(0.140, 0.290, g); } else { p.r = 0.60; p.g = 0.66; p.b = 0.70; } }));
    }
    const lay = (pts: number[][], r: (t: number) => number, c = GOLD, n = 40): void => attach(to, tube(pts.map(([x, y, z]) => B(x, y, z)), n, 10, r), c, bone, plain(GEAR, 0.7));
    // Chắn tay hình cánh, chuôi quấn lụa, đốc kiếm và tua.
    for (const s of [1, -1]) {
        lay([[0, -thick, -0.500], [0.060 * s, -thick, -0.492], [0.115 * s, -thick, -0.455], [0.135 * s, -thick, -0.400]], (t) => mix(0.022, 0.004, t));
        lay([[0, -thick, -0.515], [0.055 * s, -thick, -0.525], [0.090 * s, -thick, -0.560]], (t) => mix(0.018, 0.004, t));
    }
    attach(to, gemStamp(B(0, 0.010, -0.500), B(0, 0, 1), B(0, 1, 0), 0.018, 0.026, 0.012), GEM, bone, plain(GEAR, 0.7));
    lay([[0, -thick, -0.515], [0, -thick, -0.640], [0, -thick, -0.760]], () => 0.0165, DEEP);
    for (let i = 0; i < 9; i++) { const z = -0.540 - i * 0.025; lay([...Array(9).keys()].map((k) => [Math.cos(k / 8 * 6.283) * 0.0172, -thick + Math.sin(k / 8 * 6.283) * 0.0172, z - k * 0.0012]), () => 0.0018, GOLD, 20); }
    lay([[0, -thick, -0.755], [0, -thick, -0.785], [0, -thick, -0.800]], (t) => mix(0.024, 0.012, t));
    const ring = [...Array(16).keys()].map((k) => B(0, -thick - 0.030 + Math.cos(k / 16 * 6.283) * 0.012, -0.815 + Math.sin(k / 16 * 6.283) * 0.012));
    attach(to, tube(ring, 32, 8, () => 0.0040, true), JADE, bone, plain(GEAR, 0.7));
    const fall = [B(0, -0.052, -0.820), B(0, -0.110, -0.850), B(0.010, -0.170, -0.920), B(0, -0.200, -1.010)];
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; attach(to, tube([0, 0.33, 0.66, 1].map((t) => curve(fall, t).add(B(Math.cos(a) * 0.012 * t, Math.sin(a) * 0.012 * t, 0))), 24, 6, (t) => mix(0.0040, 0.0024, t)), SILK, bone, plain(CLOTH, 0.6)); }
}
