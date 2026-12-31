// Màn chơi và quái đọc từ du-lieu/. Tệp này không vẽ và không đụng trình duyệt, nên chạy được cả trong bài kiểm tra.
import { VE, CFG, PICKS, BAO, KIEM, TAM_MA, sachTran, macTran } from './tran-so-lieu.js';
import { luyThua } from './toan.js';
import { power, PAY, LUAT } from './so-lieu.js';
import { TANG, SAO_NV, doiTran } from './nhan-vat.js';
const list = x => Array.isArray(x) ? x : [];
// Đổi tham số trong quai.json (viết theo vị trí trên đường) sang tham số phần tính trận dùng (viết theo khoảng cách tới cổng)
const G = CFG.field.gate, NET = {
  nhay: (h, q) => ({ nghi: h.nghi, bay: h.lao, xa: q.spd * h.heSoToc * h.lao }), ban: (h, q) => ({ tam: G - h.dungTai, nhip: q.every }), an: h => ({ gan: G - h.hienTai }), donTho: h => ({ troi: [h.troiTu, h.troiDen] }),
  boNhao: h => ({ tam: G - h.tai, lay: h.bao, don: h.don }), chich: () => ({ ma: 'no' }), che: h => ({ tam: h.r }), bua: h => ({ chan: h.chanDon })
};
const quaiMoi = q => { const { hanhVi: h, trumNho, coSan, ...d } = q; if (!h) return d; if (h.ma !== 'trum') return { ...d, hv: { ma: h.ma, ...(NET[h.ma]?.(h, q) || h) } }; return { ...d, boss: true, hang: trumNho ? 2 : 3, so: { giaiDoan: h.giaiDoan, goi: [h.goi], ringHp: Math.round(q.hp * .072) } }; };
// quai: nội dung quai.json, chuong: mảng nội dung các tệp chương, luat: luat-man.json. Trả về bảng quái và danh sách màn theo thứ tự.
export function dungMan(quai, chuong, luat) {
  const mobs = {}, ta = luat?.tinhAnh || { hp: 6, coLon: 1.4, exp: 5, stone: 5, dmg: 1.5 };
  for (const [k, q] of Object.entries({ ...CFG.mobs, ...quai })) { if (!q || !Number.isFinite(q.hp)) continue; const d = mobs[k] = quaiMoi(q); if (!d.boss) mobs[k + '+'] = { ...d, hp: d.hp * ta.hp, giap: Math.round((d.giap || 0) * (ta.giap || 1)), dmg: d.dmg * ta.dmg, exp: d.exp * ta.exp, r: d.r * 1.25, ta: true, hang: 1, tam: { hinh: k, ...d.tam, coLon: (d.tam?.coLon || 1) * ta.coLon } }; }
  // Trùm màn: mượn hình một loài trong màn, to hơn hẳn, có đòn riêng
  const tm = luat?.trumMan; if (tm) for (const k in tm.chieu) if (mobs[k]) { const d = mobs[k], h = d.tam?.hinh || k; mobs[k + '*'] = { hp: tm.hp, giap: tm.giap || 0, spd: tm.spd, dmg: 0, every: 1, r: 1.3, exp: 0, ...(d.fly ? { fly: Math.max(1.6, d.fly) } : {}), boss: true, hang: 2, so: { giaiDoan: tm.chieu[k], goi: [k], ringHp: Math.round(tm.hp * .072) }, tam: { mau: d.tam?.mau, hinh: h, coLon: tm.coLon[h] || 2 } }; }
  const man = chuong.flatMap(c => list(c.man).map((m, i) => ({ ...m, ...(i ? {} : { canhMo: c.canhMo }), ...(i === c.man.length - 1 ? { canhKet: c.canhKet } : {}) }))); if (!man.length) man.push(...tam()); man.forEach((m, i) => m.so = i + 1); return { mobs, man };
}
// Khi chưa nạp được dữ liệu thì vẫn chơi được 10 màn dựa trên màn thử
const tam = () => [...Array(10)].map((_, i) => ({ id: `tam-${i + 1}`, so: i + 1, chuong: 1, mau: luyThua(1.32, i), satThuong: luyThua(1.12, i), dot: CFG.waves, trum: 'vuong', chon: 15 }));
// Ngưỡng lên tầng chia theo tổng kinh nghiệm của màn, để đổi số quái vẫn ra đúng số lần chọn
// `som` là kinh nghiệm có được trước sáu ải cuối: phải đủ để chỉ còn thiếu hai lần chọn, cho kịp có bí kíp đỏ ở ải 18.
export const nguong = (tong, chon, som = tong) => { const w = n => 3 + n, S = c => Array.from({ length: Math.max(1, c) }, (_, i) => w(i + 1)).reduce((a, b) => a + b, 0), k = Math.min(tong * .92 / S(chon), som / S(chon - 2)); return n => n <= chon ? w(n) * k : Infinity; };
// sach: bộ bí tịch, mac: phi kiếm và pháp bảo đang mang.
// ids: mã các nhân vật phụ mang theo, vào trận dần qua thẻ; saoNV: số sao từng người. oSuc: sức của ô theo thứ tự ra trận.
export function battleCfg(man, mobs, tu, ids = TANG, sach = null, mac = null, saoNV = null) {
  if (man.mobs) mobs = { ...mobs, ...man.mobs };
  const P = power(tu), M = macTran(mac), S = sachTran(sach, tu.step), sucSao = id => 1 + SAO_NV.suc * ((saoNV?.[id] || 1) - 1), // sao của phi kiếm, bí tịch, pháp bảo cũng thêm sức như sao của người
    doi = doiTran(ids, saoNV), day = man.ve ? VE.mau : 1, hp = (man.mau ?? 1) * day, ht = (man.mauTrum ?? 1) * day, dm = man.satThuong ?? 1, toc = Math.max(.05, CFG.quaiToc * (man.quaiToc ?? 1)), waves = man.dot, dung = new Set(waves.flatMap(w => w[1].map(q => q[0]))); for (let n = 0; n !== dung.size;) { n = dung.size; for (const k of [...dung]) { const m = mobs[k]; for (const c of m?.so?.goi || (m?.boss ? ['buc', 'lang'] : [])) dung.add(c); } }
  const kn = ds => ds.reduce((a, w) => a + w[1].reduce((b, [k, n]) => b + (mobs[k]?.exp || 0) * n, 0), 0), tong = kn(waves), ruong = waves.reduce((a, w, i) => a + w[1].reduce((b, [k, n]) => b + (mobs[k]?.ta || mobs[k]?.boss && i < waves.length - 1 ? n : 0), 0), 0), dau = doi.length ? 1 : 0, chon = Math.max(3, Math.min(PICKS.max - ruong - dau, man.chon ?? 15)); // dau: lần chọn người đồng hành đầu tiên ngay lúc vào trận
  return { ...CFG, doi, oSuc: P.o, sach: S, sucSach: Object.fromEntries(S.phu.map(k => [k, sucSao(k)])), mac: M, kiem: KIEM[M.kiem], bao: M.bao && { ma: M.bao, manh: P.bao * sucSao(M.bao), ...BAO[M.bao] }, phi: P.phi * sucSao(M.kiem) * sucSao(S.chinh), thu: M.thu, ...(man.ve && { ve: true }), ...(man.tamMa && { tamMa: true }), waves, grow: man.tang ?? CFG.grow, hasBoss: waves.some(w => w[1].some(q => mobs[q[0]]?.boss)), picks: chon + ruong + dau, lenCap: chon, goiY: man.goiY, ultDau: man.chieuCuoiDau, exp: nguong(tong, chon, kn(waves.slice(0, -6))), gate: { hp: Math.round((man.cong ?? CFG.gate.hp) * P.gate) }, hero: { ...CFG.hero, atk: Math.round(CFG.hero.atk * P.atk) },
    boss: { ...CFG.boss, ringHp: CFG.boss.ringHp * hp, ringDmg: CFG.boss.ringDmg * dm, vao: CFG.boss.vao * toc, di: CFG.boss.di * toc },
    mobs: Object.fromEntries([...dung].filter(k => mobs[k]).map(k => { const m = mobs[k], so = m.so && { ...m.so, ringHp: (m.so.ringHp ?? CFG.boss.ringHp) * ht, ringDmg: CFG.boss.ringDmg * dm, banDmg: (m.so.banDmg ?? CFG.boss.banDmg) * dm, danhCong: (m.so.danhCong ?? CFG.boss.danhCong) * dm }; return [k, { ...m, spd: m.spd * toc, ...(m.hv?.ma === 'nhay' ? { hv: { ...m.hv, xa: m.hv.xa * toc } } : {}), hp: m.boss ? m.hp * ht : m.hp * hp, dmg: m.dmg * dm, ...(so ? { so } : {}) }]; })) };
}
// Cảnh nặng nhất để đo máy: luôn gần 90 quái trên sân, trùm, đủ bí kíp thức tỉnh. Không phải màn chơi, không có thưởng.
export const cauDo = mobs => { const goc = battleCfg({ dot: [[.1, [['vuong', 1, 1, 0], ['lang', 1400, .03, 0], ['buc', 600, .07, 0], ['thach', 260, .16, 0]]]], chon: 5 }, mobs, { step: 0, up: { tam: 0, kiem: 0, ho: 0 } }), bia = (k, hp) => ({ ...goc.mobs[k], hp, dmg: 0, spd: goc.mobs[k].spd * .6 }); return { ...goc, exp: () => Infinity, gate: { hp: 9999 }, boss: { ...goc.boss, vao: .5 }, mobs: { ...goc.mobs, vuong: { ...goc.mobs.vuong, hp: 1e9 }, lang: bia('lang', 420), buc: bia('buc', 330), thach: bia('thach', 900) } }; };
// Trận tâm ma: dựng theo cảnh giới lúc này. that: thắng thì đột phá, không thì chỉ là đánh thử
export const manTamMa = (tu, that = false) => { const S = LUAT.sucManh(tu.step), Q = TAM_MA; return { id: 'tam-ma', tamMa: true, that, ten: 'man.tamma', mau: S.cong, mauTrum: S.cong * (that ? 1 : Q.thu), satThuong: S.cua, tang: .06, chon: Q.chon, chieuCuoiDau: .3,
  mobs: { tamma: { hp: Q.hp, giap: Q.giap, spd: 1.5, dmg: 0, every: 1, r: 1.1, exp: 0, boss: true, tamMa: true, hang: 3, so: { giaiDoan: [[1, []], [.66, []], [.33, []]], goi: [], hold: Q.hold, vao: 3, banDmg: Q.dmg, giap: 1.2 } }, bongma: Q.bong },
  dot: Array.from({ length: Q.dot }, (_, i) => [.5 + i * Q.cach, i ? [['bongma', Q.con, .6, 0]] : [['tamma', 1, 1, 0], ['bongma', Q.con, .6, 1.5]]]) }; };
// Sao theo phần trăm cổng còn lại (luat-man.json)
export const SAO = { ba: .7, hai: .35 };
export const sao = cong => cong >= SAO.ba ? 3 : cong >= SAO.hai ? 2 : 1;
export const thuong = (man, win, kills) => ({ vang: Math.round(((man.thuong?.vang ?? 160) * PAY.nhan + kills * PAY.moiCon) * (win ? 1 : PAY.thua)) });
export const thuongDau = man => ({ lt: man.thuong?.lanDau?.linhThach ?? PAY.lanDau });
