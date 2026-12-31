// Giả lập nhiều kiểu người chơi để xem bao lâu tới từng cảnh giới: node kiem-tra/canh-gioi.mjs [số người mỗi kiểu] [năng lượng: 0 hoặc 1]
// Độ dài trận và vàng lấy từ máy tự chơi thật trên các màn. Giờ chơi gồm cả lúc chọn thẻ và nhận thưởng.
import fs from 'node:fs'; import { taoLuat } from '../js/canh-gioi.js'; import { docMan, tuTheoVi } from './nguon-man.mjs'; import { choi } from './may-choi.mjs'; import { thuong } from '../js/man.js'; import { upCost, ENERGY } from '../js/so-lieu.js';
const D = JSON.parse(fs.readFileSync(new URL('../du-lieu/canh-gioi.json', import.meta.url))), L = taoLuat(D), N = +process.argv[2] || 200, NL = process.argv[3] === '1', DICH = L.dau(D.san.toi);
// Đo mỗi màn 2 trận. Người chơi tua 2x (miễn phí), mỗi trận mất thêm 25 giây chọn thẻ, nhận thưởng, bấm vào trận.
const MAN = docMan().map((m, i) => { const r = [1, 2].map(s => choi({ seed: s, cfg: m.cfg(tuTheoVi(i)) })), tb = f => (f(r[0]) + f(r[1])) / 2; return { giay: tb(x => x.giay), vang: tb(x => thuong(m.L, x.thang, x.giet).vang) }; });
const THEM = 25, gio = n => n.toFixed(1).replace('.', ',');
console.log(`Một trận trung bình ${Math.round(MAN.reduce((a, m) => a + m.giay, 0) / MAN.length)} giây ở 1x. Đánh 30 màn, mỗi màn 1,5 lần, ở 2x hết ${gio(MAN.reduce((a, m) => a + m.giay / 2 + THEM, 0) * 1.5 / 3600)} giờ.`);
// phut: phút mở game mỗi ngày, lan: số lần mở, nghi: tỷ lệ ngày bỏ chơi
const KIEU = [
  ['Rảnh, 25 phút mỗi ngày', { phut: 25, lan: 2, nghi: .1 }], ['Đều, 60 phút mỗi ngày', { phut: 60, lan: 3, nghi: .05 }], ['Chăm, 3 giờ mỗi ngày', { phut: 180, lan: 5, nghi: 0 }], ['Cày, 10 giờ mỗi ngày', { phut: 600, lan: 8, nghi: 0 }],
  ['Chủ yếu treo máy, 5 phút', { phut: 5, lan: 3, nghi: 0 }], ['Đều, có thẻ tháng', { phut: 60, lan: 3, nghi: .05, the: 1 }], ['Chăm, có thẻ tháng', { phut: 180, lan: 5, nghi: 0, the: 1 }], ['Đều, nạp hết mức', { phut: 60, lan: 3, nghi: .05, the: 1, dan: 1 }], ['Chăm, nạp hết mức', { phut: 180, lan: 5, nghi: 0, the: 1, dan: 1 }], ['Cày, nạp hết mức', { phut: 600, lan: 8, nghi: 0, the: 1, dan: 1 }]
];
const VAO = 7.5 * 3600; // ngày đầu mở game lúc 7 giờ 30
let hat = 7; const ran = () => (hat = Math.imul(hat ^ hat >>> 15, 2246822519) + 0x9e3779b9 >>> 0) / 4294967296;
function song(k) {
  const tu = L.moi(), moc = []; let vang = 0, man = 0, choiGiay = 0, luc = VAO, het = 0, daDay = 0, vangMat = 0, nl = ENERGY.max, dan = 0;
  for (let d = 0; d < 400 && tu.step < DICH; d++) {
    if (ran() < k.nghi && d) continue; const phien = k.phut * (.6 + ran() * .8) * 60 / k.lan, canh = Math.max(phien, 15.5 * 3600 / k.lan); // mở game trong khoảng 7 giờ 30 tới 23 giờ
    for (let i = 0; i < k.lan; i++) {
      const batDau = Math.max(het, d * 86400 + (d || i ? VAO + i * canh + ran() * Math.max(0, canh - phien) : VAO)); if (d || i) { const xa = batDau - het; vangMat += xa; if (tu.xp >= L.canTuVi(tu.step) * .999) daDay += xa; L.veLai(tu, xa, k.the); nl = Math.max(nl, Math.min(ENERGY.max, nl + xa / ENERGY.hoi)); }
      luc = batDau; let con = phien;
      if (k.dan) while (tu.xp < L.canTuVi(tu.step) * .95 && L.uongDanTuVi(tu, d)); while (L.vanCong(tu, d) > 0 && ran() < .995);
      while (con > 0 && tu.step < DICH) {
        while (L.dotPha(tu)) { moc[tu.step] = [(luc - VAO) / 86400, choiGiay / 3600]; if (k.dan) L.uongDanTuVi(tu, d); }
        const M = MAN[Math.min(man, MAN.length - 1)], tran = M.giay / (k.the ? 3 : 2), ton = man < ENERGY.mienPhi ? 0 : ENERGY.tran; if (NL && nl < ton) { L.tich(tu, con, k.the); nl += con / ENERGY.hoi; luc += con; break; }
        if (NL) nl -= ton; if (k.dan && dan <= 0 && L.canCanCo(tu.step) - tu.cc > 600) dan = L.uongDanCanCo(tu, d) || 0; L.danh(tu, tran, k.the, dan > 0); dan -= tran; L.tich(tu, tran + THEM, k.the); const t = tran + THEM; choiGiay += t; luc += t; con -= t; nl += t / ENERGY.hoi; vang += M.vang; if (ran() < .6) man++;
        for (let g; tu.up.tam < 20 && vang >= 3 * (g = upCost(tu.up.tam));) { vang -= 3 * g; tu.up.tam++; } // chia đều vàng cho ba nhánh
      }
      het = luc;
    }
  } while (L.dotPha(tu)) moc[tu.step] = [(luc - VAO) / 86400, choiGiay / 3600]; return { moc, cho: daDay / vangMat };
}
const giua = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const COT = [['Trúc Cơ', L.dau('truc-co')], ['Kết Đan', L.dau('ket-dan')], ['Nguyên Anh', L.dau('nguyen-anh')], ['Hóa Thần', DICH]];
console.log(`\nMức giữa của ${N} người mỗi kiểu, ${NL ? 'có' : 'không'} giới hạn năng lượng. Mỗi ô: ngày / giờ chơi.\n| Kiểu người chơi | ${COT.map(c => c[0]).join(' | ')} | Nhanh nhất tới Hóa Thần | Tu vi đầy sẵn lúc vắng |\n|${' --- |'.repeat(7)}`);
for (const [ten, k] of KIEU) { const R = Array.from({ length: N }, () => song(k)), o = s => { const a = R.map(r => r.moc[s]).filter(Boolean); return a.length < N / 2 ? 'trên 400 ngày' : `${gio(giua(a.map(x => x[0])))} / ${gio(giua(a.map(x => x[1])))}`; }, a = R.map(r => r.moc[DICH]).filter(Boolean); console.log(`| ${ten} | ${COT.map(c => o(c[1])).join(' | ')} | ${a.length ? gio(Math.min(...a.map(x => x[0]))) + ' / ' + gio(Math.min(...a.map(x => x[1]))) : ''} | ${Math.round(giua(R.map(r => r.cho)) * 100)}% |`); }
