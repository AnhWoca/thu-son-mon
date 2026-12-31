// Giả lập ví và tu luyện của người chơi mẫu qua nhiều ngày: node kiem-tra/kinh-te.mjs [số trận mỗi ngày]
// Người chơi mẫu: mỗi ngày N trận, qua màn mới khi máy tự đánh thắng được, còn lại đánh lại màn cao nhất.
import fs from 'fs'; import { dungMan, battleCfg, thuong, thuongDau } from '../js/man.js'; import { createSim } from '../js/sim.js'; import { SKILLS } from '../js/tran-so-lieu.js'; import { chiaVang, LUAT, TU, TREO } from '../js/so-lieu.js'; import './luat.mjs';
const G = new URL('../du-lieu/', import.meta.url), doc = f => JSON.parse(fs.readFileSync(new URL(f, G))), { mobs, man } = dungMan(doc('quai.json'), [1, 2, 3].map(i => doc(`man/chuong-${i}.json`)), doc('luat-man.json')), N = +process.argv[2] || 10;
const tu = LUAT.moi(); let vang = 0, lt = 0, mo = 1, thu = 0, tong = 0;
const danh = (m, seed) => { const g = createSim(seed, 'van', battleCfg(m, mobs, tu)), L = k => SKILLS[k] ? g.s.lv[k] : -1; g.setAuto(true); let n = 0; while (!g.s.over && n < 25200) { g.tick(); n++; if (g.s.pick) g.choose(g.s.pick.reduce((b, k, i, p) => L(k) > L(p[b]) ? i : b, 0)); g.drain(); } return g.s; };
const sam = () => { vang = chiaVang(vang, tu.step, tu.up); }, len = () => { if (!LUAT.dotPha(tu)) return; lt += TU.gift(tu.step); sam(); };
for (let d = 1; d <= 60; d++) {
  for (let i = 0; i < N; i++) { const m = man[Math.min(mo, man.length) - 1], s = danh(m, ++thu), w = thuong(m, s.win, s.kills).vang; vang += w; tong += w; if (s.win && mo <= man.length) { lt += thuongDau(m).lt; mo++; } sam(); LUAT.danh(tu, s.t / 2); LUAT.tich(tu, s.t / 2 + 25); len(); } // người chơi tua 2x, mỗi trận thêm 25 giây chọn thẻ và nhận thưởng
  if (!process.argv.includes('--khong-treo')) { const w = thuong(man[Math.max(0, mo - 2)], true, 385).vang * TREO.tranGio * Math.min(24, TREO.toiDa * 2); vang += w; tong += w; sam(); } // nhận hồ lô hai lần mỗi ngày
  for (let i = 0; i < 3; i++) { LUAT.veLai(tu, 8 * 3600); len(); } // ba lần vắng mặt mỗi ngày
  if ([1, 2, 3, 4, 5, 7, 10, 14, 21, 30, 45, 60].includes(d)) console.log(`ngày ${d}: qua ${mo - 1} màn, bậc ${tu.step + 1}/${LUAT.cuoi + 1}, kiếm ${tu.up.kiem} hộ ${tu.up.ho} tâm ${tu.up.tam} (trần ${TU.tran(tu.step)}), vàng kiếm ${Math.round(tong)}, dư ${Math.round(vang)}, linh thạch ${lt}`);
}
