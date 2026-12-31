// Chạy thử hàng loạt mọi màn để cân độ khó: node kiem-tra/can-bang.mjs
//   --tran 50    số trận mỗi ô (nửa Vân Kiếm, nửa Nguyệt Lan)
//   --suc vi     sức người chơi: vi (tính từ vàng kiếm được, mặc định) hoặc một số, là % mạnh thêm sau mỗi màn; 0 là không tu luyện gì
//   --the thuong cách chọn thẻ: thuong (phần lớn nâng cái đang có, mặc định), don (luôn dồn một bí kíp) hoặc bua (lấy bừa thẻ đầu)
//   --man 1-10   chỉ chạy một khoảng màn, đếm từ 1
//   --json tệp   ghi thêm kết quả ra tệp
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import fs from 'node:fs';
import { choi, KIEU } from './may-choi.mjs';
import { docMan, tuTheoMan, tuTheoVi } from './nguon-man.mjs';
const man = docMan();

if (!isMainThread) {
  const { suc, the } = workerData;
  parentPort.on('message', ({ i, kieu, tu, den }) => { const cfg = man[i].cfg(suc === 'vi' ? tuTheoVi(i) : tuTheoMan(i, suc)), r = []; for (let n = tu; n < den; n++) { const { lenh, dau, ...x } = choi({ seed: 1 + n * 7919, who: n % 2 ? 'lan' : 'van', kieu, the, cfg }); r.push(x); } parentPort.postMessage({ i, kieu, r }); });
} else {
  const doi = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(x => x.trim().split(/\s+/))), N = +(doi.tran ?? 50), suc = (doi.suc ?? 'vi') === 'vi' ? 'vi' : +doi.suc, the = doi.the ?? 'thuong';
  if (!(N > 0) || !(suc === 'vi' || suc >= 0) || !['thuong', 'don', 'bua'].includes(the)) { console.error('Tuỳ chọn không đúng, xem đầu tệp can-bang.mjs'); process.exit(2); }
  const [a, b = a] = (doi.man ?? `1-${man.length}`).split('-').map(Number), viec = [], gom = {}; const t0 = performance.now();
  for (let i = a - 1; i < Math.min(b, man.length); i++) for (const kieu of Object.keys(KIEU)) for (let n = 0; n < N; n += 10) viec.push({ i, kieu, tu: n, den: Math.min(N, n + 10) });
  await Promise.all(Array.from({ length: Math.min(availableParallelism(), viec.length) }, () => new Promise((xong, hong) => { const w = new Worker(new URL(import.meta.url), { workerData: { suc, the } }), giao = () => viec.length ? w.postMessage(viec.shift()) : w.terminate().then(xong); w.on('message', ({ i, kieu, r }) => { ((gom[i] ??= {})[kieu] ??= []).push(...r); giao(); }); w.on('error', hong); giao(); })));
  const tb = (r, f) => r.reduce((s, x) => s + f(x), 0) / (r.length || 1), pt = x => `${Math.round(x * 100)}%`;
  // Khoảng thắng mong muốn khi có chiêu cuối, theo docs/10-kiem-thu.md
  const muon = (so, v) => so <= 2 ? [.95, 1] : so === 3 || v <= 3 ? [.8, 1] : v === 10 ? [.5, .75] : v === 5 ? [.65, .88] : [.7, .92], bang = [], ra = [];
  for (const i of Object.keys(gom).map(Number).sort((x, y) => x - y)) {
    const g = gom[i], m = man[i], th = Object.fromEntries(Object.keys(KIEU).map(k => [k, tb(g[k], x => x.thang)])), c = g.chieu, [lo, hi] = muon(i + 1, m.trongChuong), lech = th.chieu < lo - .001 ? 'quá khó' : th.chieu > hi + .001 ? 'quá dễ' : 'vừa';
    const ket = Object.values(g).flat().filter(x => x.ket).length; ra.push({ man: m.ten, thang: th, muon: [lo, hi], danhGia: lech, ket, giay: tb(c, x => x.giay), cong: tb(c, x => x.cong), trum: tb(c.filter(x => x.thang), x => x.trum), do18: tb(c.filter(x => x.do18 !== null), x => +(x.do18 >= 2)), chon: tb(c, x => x.chon), dongNhat: Math.max(...c.map(x => x.dong)) });
    bang.push({ 'màn': m.ten, 'không chiêu': pt(th.tay), 'có chiêu': pt(th.chieu), 'mong muốn': lo === hi ? pt(lo) : `${pt(lo)} đến ${pt(hi)}`, 'đánh giá': lech, 'dài (giây)': Math.round(tb(c, x => x.giay)), 'trùm cuối (giây)': Math.round(ra.at(-1).trum), 'có 2 đỏ ở ải 18': pt(ra.at(-1).do18), 'cổng còn': pt(tb(c, x => x.cong)), 'chọn thẻ': +tb(c, x => x.chon).toFixed(1), 'đông nhất': ra.at(-1).dongNhat, 'kẹt': ket || '' });
  }
  console.table(bang); console.log(`${N} trận mỗi ô, ${suc === 'vi' ? 'sức tính từ vàng kiếm được' : `mạnh thêm ${suc}% mỗi màn`}, chọn thẻ ${({ thuong: 'như người bình thường', don: 'dồn', bua: 'bừa' })[the]}. Đánh giá theo cột "có chiêu". Chạy ${((performance.now() - t0) / 1000).toFixed(0)} giây.`);
  if (doi.json) fs.writeFileSync(doi.json, JSON.stringify({ tran: N, suc, the, man: ra }, null, 1));
  if (ra.some(x => x.ket)) { console.error('Có trận kẹt quá 10 phút.'); process.exit(1); }
}
