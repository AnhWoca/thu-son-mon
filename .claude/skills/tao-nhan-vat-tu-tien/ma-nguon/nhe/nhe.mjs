// Giảm mảnh lưới: node nhe.mjs nguồn đích  (giữ màu, hoạ tiết, xương)
import fs from 'node:fs'; import { MeshoptSimplifier as S } from 'meshoptimizer'; await S.ready;
const [src, dst] = process.argv.slice(2), GOAL = { Face: 9000, Hair: 17000, Robe: 36000, Sword: 2500 }; fs.mkdirSync(dst, { recursive: true });
for (const [name, goal] of Object.entries(GOAL)) {
  const raw = fs.readFileSync(`${src}/${name}.bin`), b = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), [n, m] = new Uint32Array(b, 0, 2), box = new Float32Array(b, 8, 6); let at = 32;
  const take = (A, c) => { const a = new A(b, at, c); at += Math.ceil(c * A.BYTES_PER_ELEMENT / 4) * 4; return a; };
  const index = take(Uint32Array, m), L = [[take(Float32Array, n * 2), 2], [take(Float32Array, n * 4), 4], [take(Uint16Array, n * 3), 3], [take(Int8Array, n * 4), 4], [take(Uint8Array, n * 4), 4], [take(Uint8Array, n * 4), 4]], [uv, col, p16, nor, jo, we] = L.map(x => x[0]);
  const pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = box[i % 3] + p16[i] / 65535 * box[3 + i % 3];
  // thuộc tính cần giữ: pháp tuyến, màu, loại vải; hoạ tiết uv
  const K = 9, at2 = new Float32Array(n * K); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { at2[i * K + j] = nor[i * 4 + j] / 127; at2[i * K + 3 + j] = Math.sqrt(Math.max(0, col[i * 4 + j])); } at2[i * K + 6] = col[i * 4 + 3]; at2[i * K + 7] = uv[i * 2]; at2[i * K + 8] = uv[i * 2 + 1]; }
  let lo = [1e9, 1e9], hi = [-1e9, -1e9]; for (let i = 0; i < n * 2; i++) { lo[i % 2] = Math.min(lo[i % 2], uv[i]); hi[i % 2] = Math.max(hi[i % 2], uv[i]); }
  const W = name === 'Face' ? 2 / (hi[0] - lo[0] || 1) : .5 / (hi[0] - lo[0] || 1), [idx, err] = S.simplifyWithAttributes(index, pos, 3, at2, K, name === 'Hair' ? [.06, .06, .06, .1, .1, .1, .1, W * .3, W * .3] : name === 'Robe' ? [.3, .3, .3, .6, .6, .6, .8, W, W] : [.25, .25, .25, .6, .6, .6, .8, W, W], null, goal * 3, 1, ['Prune']);
  const map = new Map(), order = []; const out = idx.map(i => { let k = map.get(i); if (k === undefined) { map.set(i, k = order.length); order.push(i); } return k; }), N = order.length;
  const parts = [Buffer.from(new Uint32Array([N, out.length]).buffer), Buffer.from(box.slice().buffer), Buffer.from(new Uint32Array(out).buffer)];
  for (const [a, w] of L) { const o = new a.constructor(N * w); order.forEach((i, k) => { for (let j = 0; j < w; j++) o[k * w + j] = a[i * w + j]; }); const u = Buffer.from(o.buffer); parts.push(u, Buffer.alloc((4 - u.length % 4) % 4)); }
  const B = Buffer.concat(parts); fs.writeFileSync(`${dst}/${name}.bin`, B); console.log(name, m / 3, '->', out.length / 3, 'đỉnh', n, '->', N, 'sai số', err.toFixed(4), 'uv', lo.map(v=>v.toFixed(1)), hi.map(v=>v.toFixed(1)), (B.length / 1e6).toFixed(2) + ' MB');
}
