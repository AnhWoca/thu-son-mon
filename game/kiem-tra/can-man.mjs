// Tìm máu quái và máu trùm cho từng màn bằng máy tự chơi, theo đích ở docs/10-kiem-thu.md.
// node kiem-tra/can-man.mjs --man 2-30 --vong 8 --tran 32          tìm số rồi in ra
// node kiem-tra/can-man.mjs --man 1-30 --do --tran 60              chỉ đo số đang có
// Thêm --ghi để ghi thẳng vào du-lieu/man/chuong-*.json
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import os from 'node:os';
import { docMan, quai, tuTheoVi } from './nguon-man.mjs';
import { battleCfg, sao } from '../js/man.js';
import { createSim } from '../js/sim.js';
import { SKILLS } from '../js/tran-so-lieu.js';
import { TANG } from '../js/nhan-vat.js';

const MAN = docMan().map(m => m.L), GIOI_HAN = 60 * 60 * 12;
// Đích của từng màn: tỷ lệ 3 sao và số giây đánh trùm
export const dich = n => { const v = (n - 1) % 10 + 1; return v === 10 ? { ba: .62, trum: 50 } : v === 5 ? { ba: .72, trum: 34 } : n < 4 ? { ba: .94, trum: 20 } : v < 4 ? { ba: .85, trum: 24 } : { ba: .78, trum: 25 }; };

// Một trận: máy nhận người khi được mời, phần lớn nâng kỹ năng đang cao nhất, ba phần mười chọn bừa
function tran(n, so, hat, ids) {
  const cfg = battleCfg({ ...MAN[n - 1], ...so }, quai, tuTheoVi(n - 1), ids), g = createSim(1 + hat * 7919, hat % 2 ? 'lan' : 'van', cfg), s = g.s; g.setAuto(true);
  let r = hat * 77 + 5, vao = 0, k = 0; const may = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
  const cap = id => SKILLS[id] ? s.lv[id] + (SKILLS[id].nen ? -.5 : 0) : -1, moi = id => cfg.doi.some(d => d.kn === id) && !s.lv[id];
  while (!s.over && k++ < GIOI_HAN) {
    while (s.pick) { const x = may(), i = s.ra.length < 4 ? s.pick.findIndex(moi) : -1; g.choose(i >= 0 && (s.ra.length < 2 || x < .75) ? i : x < .3 ? Math.floor(x / .3 * s.pick.length) : s.pick.reduce((b, id, j) => cap(id) > cap(s.pick[b]) ? j : b, 0)); }
    g.tick(); g.drain(); if (!vao && s.wave >= cfg.waves.length) vao = s.t;
  }
  return { sao: s.win ? sao(s.gate / s.gateMax) : 0, trum: s.win ? s.t - vao : 0, dai: s.t };
}
function dot(n, so, N, tu, ids = TANG) {
  const c = [0, 0, 0, 0]; let trum = 0, dai = 0, w = 0;
  for (let i = 0; i < N; i++) { const o = tran(n, so, tu + i, ids); c[o.sao]++; dai += o.dai; if (o.sao) { trum += o.trum; w++; } }
  return { thua: c[0] / N, sao: c.map(x => x / N), ba: c[3] / N, trum: w ? trum / w : 0, dai: dai / N };
}
const kep = (x, a, b) => Math.max(a, Math.min(b, x));
function tim({ n, vong, N, chiDo, ids }) {
  const L = MAN[n - 1], so = { mau: L.mau, mauTrum: L.mauTrum, satThuong: L.satThuong };
  if (!chiDo) { const d = dich(n); let buoc = 1.1; const ds = [];
    for (let i = 0; i < vong; i++) { const o = dot(n, so, N, i * N, ids); ds.push([so.mau, so.mauTrum]);
      so.mauTrum *= o.trum ? kep((d.trum / o.trum) ** .8, .5, 2) : .6; so.mau *= Math.exp(kep(o.ba - d.ba, -.4, .4) * buoc); if (o.ba > .97 && d.ba < .97 && i < 4) so.mau *= 1.25; buoc *= .86; }
    // lấy trung bình ba vòng cuối cho đỡ nhiễu
    const c = [...ds.slice(-2), [so.mau, so.mauTrum]]; so.mau = +(c.reduce((a, x) => a + x[0], 0) / c.length).toFixed(2); so.mauTrum = +(c.reduce((a, x) => a + x[1], 0) / c.length).toFixed(2); }
  return { n, so, ...dot(n, so, chiDo ? N : N * 2, 5000, ids) };
}

if (!isMainThread) { parentPort.on('message', v => parentPort.postMessage(tim(v))); }
else {
  const co = t => process.argv.includes('--' + t), lay = (t, m) => co(t) ? process.argv[process.argv.indexOf('--' + t) + 1] : m;
  const viec = lay('man', '2-30').split(',').flatMap(x => { const [a, b = a] = x.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }).reverse();
  const chung = { vong: +lay('vong', 8), N: +lay('tran', 32), chiDo: co('do'), ids: lay('doi', '') ? lay('doi').split(',') : TANG }, kq = [], pt = x => Math.round(x * 100);
  await Promise.all(Array.from({ length: Math.min(viec.length, os.cpus().length) }, () => new Promise((xong, loi) => {
    const w = new Worker(new URL(import.meta.url)), tiep = () => viec.length ? w.postMessage({ n: viec.shift(), ...chung }) : w.terminate().then(xong);
    w.on('message', o => { kq.push(o); if (!co('do')) console.error(`xong màn ${o.n}`); tiep(); }); w.on('error', loi); tiep();
  })));
  kq.sort((a, b) => a.n - b.n);
  console.log('| Màn | Máu quái | Máu trùm | Sát thương | Thua | 1 sao | 2 sao | 3 sao | Đích 3 sao | Trùm (giây) | Cả màn (giây) |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const o of kq) console.log(`| ${o.n} | ${o.so.mau} | ${o.so.mauTrum} | ${o.so.satThuong} | ${o.sao.map(x => pt(x) + '%').join(' | ')} | ${pt(dich(o.n).ba)}% | ${Math.round(o.trum)} | ${Math.round(o.dai)} |`);
  if (co('ghi')) for (const c of [1, 2, 3]) { const f = new URL(`../du-lieu/man/chuong-${c}.json`, import.meta.url); let s = fs.readFileSync(f, 'utf8');
    for (const o of kq.filter(o => Math.ceil(o.n / 10) === c)) { const dau = s.search(new RegExp(`"id":\\s*"?${o.n}"?,`)), sau = s.slice(dau); s = s.slice(0, dau) + sau.replace(/"mau":\s*[\d.]+/, `"mau": ${o.so.mau}`).replace(/"mauTrum":\s*[\d.]+/, `"mauTrum": ${o.so.mauTrum}`); }
    fs.writeFileSync(f, s); }
}
