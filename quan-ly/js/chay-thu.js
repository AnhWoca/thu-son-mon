// Chạy nền: cho máy tự đánh nhiều trận bằng đúng luật trận và dữ liệu màn của game, với bảng số đã sửa.
import { createSim, battleCfg, manTamMa, thuong, chiaVang, LUAT, CFG, SKILLS, DS_MAN, TANG, NHAN_VAT, SACH } from './game.js';
import { ghi } from './duong-dan.js';
const HO = { kiem: 'kiem', bong: 'phan', no: 'phan', bang: 'suong', suong: 'suong', doc: 'diep', docNo: 'diep' }; // gom nguồn sát thương về kỹ năng
// Người chơi tới màn này thường đã mạnh cỡ nào. Cách tính giống kiem-tra/man.mjs của game: tầng tu luyện theo số màn đã qua, vàng chia đều ba nhánh.
export function sucNguoi(so, suc) {
  const up = { tam: 0, kiem: 0, ho: 0 }; if (!suc) return { step: 0, up };
  const step = Math.min(LUAT.cuoi, Math.floor(so * (suc > 1 ? .5 : .22))); let vang = 0; for (const m of DS_MAN.slice(0, so - 1)) vang += thuong(m, true, 120).vang * (suc > 1 ? 3 : 1.5);
  chiaVang(vang, step, up); return { step, up };
}
// Trận tâm ma khi lên cảnh giới lớn mang số 101, 102... Người chơi đứng ở bậc cuối của cảnh giới trước, vàng đủ như khi đã qua ba mươi màn.
export const TAM_MA_TU = LUAT.bac.flatMap((b, i) => LUAT.bac[i + 1] && LUAT.bac[i + 1].canh !== b.canh ? [i] : []); // các bậc phải đấu tâm ma mới lên được
const sucTamMa = (step, suc) => { const up = { tam: 0, kiem: 0, ho: 0 }; if (suc) { let vang = 0; for (const m of DS_MAN) vang += thuong(m, true, 120).vang * (suc > 1 ? 3 : 1.5); chiaVang(vang, step, up); } return { step, up }; };
// Các đội để chạy thử: bốn người tặng sẵn, đổi người giữ cổng lấy người khác, hoặc đi một mình
export const DOI_THU = { tang: TANG, mot: [], ...Object.fromEntries(Object.keys(NHAN_VAT).filter(k => !TANG.includes(k)).map(k => [k, TANG.map(x => x === 'thu' ? k : x)])) };
const TANG_KN = new Set(Object.values(NHAN_VAT).map(n => n.kn)); // thẻ mời người mới được coi như một thẻ cấp 2 rưỡi
// cach: 0 chọn thẻ ngẫu nhiên, 1 phần lớn nâng thẻ đang có và đôi khi thử thẻ lạ, 2 luôn dồn thẻ cao cấp nhất. Giống ba kiểu chọn trong kiem-tra/may-choi.mjs
// Có Phân Quang thì cả đợt kiếm mang nhãn của nó. Tách lại phần đánh thường vốn có để so công bằng với kỹ năng khác.
const phanThuong = (lv, sc) => { const i = lv.phan - 1, S = { ...SKILLS.phan, ...SACH[sc]?.so }, H = CFG.hero, them = lv.rate === 6 ? H.them : 0; return Math.min(1, (H.kiem * H.moi + them) / (S.n[i] * S.k[i] + them) * (S.nhip || 1)); };
export function motTran({ man, seed, who }, { suc, cach, dh = 'tang', sc = 'phan', sp = '', ki = 'goc', ba = '', th = '', sa = 1 }) {
  const tu = man > 100 ? sucTamMa(TAM_MA_TU[man - 101], suc) : sucNguoi(man, suc), m = man > 100 ? manTamMa(tu, true) : DS_MAN[man - 1], g = createSim(seed, who, battleCfg(m, CFG.mobs, tu, DOI_THU[dh], { chinh: sc, phu: sp ? [sp] : [] }, { kiem: ki, bao: ba || null, thu: th || null }, Object.fromEntries(DOI_THU[dh].map(id => [id, sa])))), dmg = {}, cam = {}; let n = 0, r = seed * 7919 % 233280; g.setAuto(true);
  const hon = k => SKILLS[k] ? !g.s.lv[k] && TANG_KN.has(k) ? 2.5 : g.s.lv[k] - (SKILLS[k].nen ? .5 : 0) : -1;
  while (!g.s.over && n < 36000) {
    g.tick(); n++;
    if (g.s.pick) { const p = g.s.pick; r = (r * 9301 + 49297) % 233280; const x = r / 233280, bua = cach === 0 ? 1 : cach === 1 ? .3 : 0; g.choose(x < bua ? Math.floor(x / bua * p.length) : p.reduce((b, k, i) => hon(k) > hon(p[b]) ? i : b, 0)); }
    for (const e of g.drain()) if (e.k === 'hit') { const k = HO[e.src] || e.src, chia = e.src === 'bong' ? phanThuong(g.s.lv, sc) : 0; dmg[k] = (dmg[k] || 0) + e.n * (1 - chia); if (chia) dmg.kiem = (dmg.kiem || 0) + e.n * chia; }
  }
  for (const k in SKILLS) if (g.s.lv[k]) cam[k] = g.s.lv[k];
  return { man, thang: g.s.win, giay: n / 60, cong: g.s.gate / g.s.gateMax * 100, dmg, cam, who };
}
if (typeof self !== 'undefined' && typeof document === 'undefined') {
  self.onmessage = ({ data: { doi, ds, cach } }) => {
    try {
      ghi(doi); const kq = [];
      for (const x of ds) { kq.push(motTran(x, cach)); if (kq.length % 2 === 0) self.postMessage({ xong: kq.length }); }
      self.postMessage({ kq });
    } catch (e) { self.postMessage({ loi: String(e.message || e) }); }
  };
  self.postMessage({ san: 1 }); // nạp dữ liệu màn xong mới nhận việc
}
