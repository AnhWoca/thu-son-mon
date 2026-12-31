// Thay createSim trong khung xem mẫu: vẫn là luật trận của game, chỉ đặt sẵn một kỹ năng hoặc một loài quái rồi cho lặp mãi.
// Người mang kỹ năng được mời ra sẵn để thấy họ ra chiêu; tuyệt chiêu của họ bị giữ lại cho khỏi rối, trừ khi đang xem chính tuyệt chiêu (kieu cp).
import { createSim as goc } from '../../game/js/sim.js';
import { doiTran, quanhKn } from '../../game/js/nhan-vat.js';
import { SKILLS } from '../../game/js/tran-so-lieu.js';
// Chiêu ra dày hơn lúc chơi thật (nghỉ nhiều nhất 2,5 giây) để người duyệt không phải chờ. Chỉ đổi trong khung xem mẫu.
for (const S of Object.values(SKILLS)) if (S.every) S.every = Array.isArray(S.every) ? S.every.map(v => Math.min(v, 2.5)) : Math.min(S.every, 2.5);
const NGHI = Object.fromEntries(Object.entries(SKILLS).filter(([, S]) => S.every).map(([k, S]) => [k, S.every])); // giữ lại để trả về sau khi xem tuyệt chiêu
export function createSim(seed, who, C) {
  const M = globalThis.MAU, dich = M.kieu === 'quai', chieu = M.kieu === 'ult', cp = M.kieu === 'cp', hoi = M.k === 'hoi' && (cp || M.kieu === 'kn'); for (const k in NGHI) SKILLS[k].every = cp ? NGHI[k].map(() => 1e9) : NGHI[k]; // xem tuyệt chiêu thì chiêu thường chỉ ra một lần
  // Quái đứng lâu hơn để thấy rõ hiệu ứng; cổng không vỡ; không lên cấp nên không hiện thẻ
  const mobs = Object.fromEntries(Object.entries(C.mobs).map(([k, m]) => [k, dich ? { ...m, hp: 1e6 } : { ...m, hp: m.hp * 4, dmg: M.k === 'moc' ? m.dmg : 0 }]));
  const cfg = { ...C, doi: (M.kieu === 'kn' || cp) && quanhKn[M.k] ? doiTran([quanhKn[M.k]]) : undefined, bao: C.bao && { ...C.bao, every: 4, can: 8 }, mobs, grow: 0, exp: () => Infinity, gate: { hp: hoi ? 200 : 1e9 }, hasBoss: true, ultDau: chieu ? 1 : 0,
    hero: { ...C.hero, rate: dich || chieu ? .0001 : C.hero.rate, moi: C.hero.moi }, ult: { ...C.ult, charge: chieu ? 7 : 1e9, perKill: 0 } };
  const g = goc(seed, who, cfg), buoc = g.tick;
  if (cfg.doi) { g.tick(); if (g.s.pick) g.choose(0); let cho = 2.5; g.tick = () => { for (const d of g.s.ra) if (!cp) d.nl = 0; else if ((cho -= 1 / 60) > 0) d.nl = 0; else if (d.nl < .5) d.nl = 1; buoc(); if (cp && cho <= 0 && g.s.ra.every(d => d.nl < .5)) cho = 5; }; }
  if (M.kieu === 'kn' || M.kieu === 'do' || cp) g.s.lv[M.k] = M.cap; if (chieu) g.setAuto(true);
  if (hoi) { const chay = g.tick; g.s.gate = g.s.gateMax * .5; g.tick = () => { if (g.s.gate > g.s.gateMax * .95) g.s.gate = g.s.gateMax * .5; chay(); }; } // cổng vơi sẵn một nửa để thấy máu đầy lên, đầy rồi thì vơi lại
  M.sim = g; return g;
}
