/** Nướng nhân vật ra tệp nhị phân. `node out/bake.js torso,hair` chỉ dựng lại vài phần. */
import { writeFileSync, mkdirSync } from "fs";
import { build } from "./models/person";
const only = (process.argv[2] ?? "").split(",").filter((s) => s), out = process.argv[3] ?? "out/web";
mkdirSync(out, { recursive: true });
const t = Date.now();
build(only).then((parts) => {
    for (const [name, sculpt] of parts) {
        const g = sculpt.geometry(true), a = (n: string) => g.getAttribute(n).array as any, idx = g.getIndex()!.array as Uint32Array, n = g.getAttribute("position").count;
        // Gọn lại cho điện thoại: chỗ 16 bit, hướng 8 bit, xương 8 bit.
        const P = a("position"), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); }
        const box = lo.map((v, i) => Math.max(1e-6, hi[i] - v)), N = a("normal"), J = a("skinIndex"), G = a("skinWeight"), pos = new Uint16Array(n * 3 + (n * 3) % 2), nor = new Int8Array(n * 4), joint = Uint8Array.from(J), weight = new Uint8Array(n * 4);
        for (let i = 0; i < n * 3; i++) { pos[i] = Math.round((P[i] - lo[i % 3]) / box[i % 3] * 65535); }
        for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { nor[i * 4 + k] = Math.round(N[i * 3 + k] * 127); } let best = 0, sum = 0; for (let k = 0; k < 4; k++) { const w = Math.round(G[i * 4 + k] * 255); weight[i * 4 + k] = w; sum += w; if (w > weight[i * 4 + best]) { best = k; } } weight[i * 4 + best] += 255 - sum; }
        for (const v of J) { if (v > 255) { throw new Error("quá 256 xương"); } }
        const list = [new Float32Array([...lo, ...box]), idx, new Float32Array(a("uv")), new Float32Array(a("color")), pos, nor, joint, weight], head = new Uint32Array([n, idx.length]);
        writeFileSync(`${out}/${name}.bin`, Buffer.concat([head, ...list].map((x) => Buffer.from(x.buffer, x.byteOffset, x.byteLength))));
        let bad = 0; for (const l of [P, N, G, a("uv"), a("color")]) for (const v of l) if (!Number.isFinite(v)) bad++;
        console.log(name, "tam giác", idx.length / 3, "đỉnh", n, bad ? "NaN " + bad : "");
    }
    console.log(((Date.now() - t) / 1000).toFixed(1) + " s");
});
