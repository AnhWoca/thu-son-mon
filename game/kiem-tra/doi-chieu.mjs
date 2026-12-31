// KT-07: tính lại cùng những bản ghi trận trên nhiều lõi trình duyệt rồi so với Node.
//   node kiem-tra/doi-chieu.mjs --lo chromium,firefox,webkit      trình duyệt thật, cần Playwright
//   node kiem-tra/doi-chieu.mjs --lo jsc,gjs,qjs,bun              lõi chạy bằng dòng lệnh, máy nào có thì chạy
//   --tran 60    số bản ghi       --chat    lệch một chữ số cuối cũng tính là hỏng
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { choi, goi, tinhLai, KIEU } from './may-choi.mjs';
import { docMan, tuTheoMan } from './nguon-man.mjs';
import { GAME, moMayChu, playwright } from './may-chu.mjs';
const doi = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(x => { const [k, v = '1'] = x.trim().split(/\s+/); return [k, v]; })), N = +(doi.tran ?? 60), lo = (doi.lo ?? 'chromium').split(','), CACH = 60;
const LENH = { jsc: ['jsc', '-m'], gjs: ['gjs', '-m'], qjs: ['qjs', '-m'], bun: ['bun'], node: ['node'] };

const man = docMan(), B = Array.from({ length: N }, (_, n) => { const i = Math.floor(n * man.length / N), o = { seed: 1000 + n * 7919, who: n % 2 ? 'lan' : 'van', kieu: Object.keys(KIEU)[n % 3], keo: n % 4 === 0, cfg: man[i].cfg(tuTheoMan(i, 5)) }, r = choi(o); return { ten: man[i].ten, seed: o.seed, who: o.who, cfg: goi(o.cfg), lenh: r.lenh, buoc: r.buoc }; });
const goc = B.map(b => tinhLai(JSON.parse(JSON.stringify(b)), CACH));
const ghi = `export default ${JSON.stringify(B)}`, chay = game => `import B from './ghi.mjs';\nimport { tinhLai } from '${game}/kiem-tra/may-choi.mjs';\nconst kq = JSON.stringify(B.map(b => tinhLai(b, ${CACH})));\n`;

async function quaLenh(ten) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'doi-chieu-')); try {
    fs.symlinkSync(GAME, path.join(d, 'game')); fs.writeFileSync(path.join(d, 'ghi.mjs'), ghi); fs.writeFileSync(path.join(d, 'chay.mjs'), chay('./game') + `(typeof print === 'function' ? print : console.log)('KQ' + kq);`);
    const [c, ...a] = LENH[ten], ra = await new Promise((x, h) => { let s = ''; const p = spawn(c, [...a, 'chay.mjs'], { cwd: d }); p.stdout.on('data', v => s += v); p.stderr.on('data', v => s += v); p.on('error', h); p.on('close', () => x(s)); });
    const dong = ra.split('\n').find(l => l.startsWith('KQ')); if (!dong) throw new Error(ra.slice(0, 400)); return { kq: JSON.parse(dong.slice(2)), ban: ten };
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
async function quaTrinhDuyet(ten) {
  const pw = playwright(), m = await moMayChu({ '/ghi.mjs': ghi, '/chay.mjs': chay('.') + 'globalThis.KQ = kq;', '/trang.html': '<!doctype html><script type="module" src="/chay.mjs"></script>' }), b = await pw[ten].launch();
  try { const p = await b.newPage(), loi = []; p.on('pageerror', e => loi.push(e.message)); await p.goto(m.url + '/trang.html'); await p.waitForFunction(() => globalThis.KQ, null, { timeout: 240000 }).catch(e => { throw new Error(loi[0] || e.message); }); return { kq: JSON.parse(await p.evaluate(() => globalThis.KQ)), ban: `${ten} ${b.version()}` }; } finally { await b.close(); m.dong(); }
}

const xong = await Promise.allSettled(lo.map(t => LENH[t] ? quaLenh(t) : quaTrinhDuyet(t))), bang = []; let hong = false;
xong.forEach((x, j) => {
  if (x.status === 'rejected') { hong = true; return console.error(`${lo[j]}: không chạy được: ${x.reason.message}`); }
  let khop = 0, ketQua = 0, lechCong = 0; const giay = [];
  x.value.kq.forEach((r, i) => { const g = goc[i]; if (r.dau === g.dau) khop++; if (r.thang === g.thang && r.buoc === g.buoc && r.giet === g.giet) ketQua++; else console.error(`${lo[j]}: ${B[i].ten} seed ${B[i].seed} ra kết quả khác`); lechCong = Math.max(lechCong, Math.abs(r.conCong - g.conCong)); const d = g.moc.findIndex((m, k) => m !== r.moc[k]); if (d >= 0) giay.push((d + 1) * CACH / 60); });
  if (ketQua < N || doi.chat && khop < N) hong = true;
  bang.push({ 'lõi': x.value.ban, 'cùng thắng thua, số quái, độ dài': `${ketQua}/${N}`, 'giống từng chữ số': `${khop}/${N}`, 'máu cổng lệch nhiều nhất': lechCong, 'bắt đầu lệch sớm nhất (giây)': giay.length ? Math.min(...giay) : '' });
});
console.table(bang); console.log(`${N} trận, ${goc.filter(g => g.thang).length} thắng, tính trên Node ${process.version}.`); process.exit(hong ? 1 : 0);
