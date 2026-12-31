// Luật trận: cùng seed và cùng thao tác phải ra cùng kết quả, không kẹt, không dùng thứ bị cấm
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createSim } from '../js/sim.js';
import { docNet } from '../js/net-ve.js';
import { SPEEDS, TICK, HIEU, SACH, CFG, KIEM, BAO, sachTran, macTran, SKILLS, AWAKE } from '../js/tran-so-lieu.js';
import { choi, tinhLai, goi, dauVan, KIEU } from './may-choi.mjs';
import { battleCfg, manTamMa } from '../js/man.js';
import { docMan, tuTheoMan } from './nguon-man.mjs';
import { doiTran } from '../js/nhan-vat.js';
const man = docMan(), doc = f => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');

test('phần tính trận không vẽ, không phát tiếng, không đọc giờ máy, không dùng Math.random', () => {
  const daXem = new Set(), xem = f => { if (daXem.has(f)) return; daXem.add(f); const m = doc(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    const cam = m.match(/Math\.random|\bDate\b|performance\.|\bdocument\b|\bwindow\b|localStorage|\bfetch\(|requestAnimationFrame|setTimeout|setInterval|AudioContext|crypto\./);
    assert.equal(cam, null, `${f} dùng ${cam?.[0]}`); for (const [, k] of m.matchAll(/from\s+['"]([^'"]+)['"]/g)) { assert.ok(k.startsWith('./'), `${f} lấy thư viện ngoài: ${k}`); xem(k.slice(2)); } };
  xem('sim.js');
});

test('chơi lại cùng seed, và tính lại từ bản ghi, đều ra đúng trận cũ', () => {
  man.forEach((m, i) => { const o = { seed: 77 + i, who: i % 2 ? 'lan' : 'van', kieu: Object.keys(KIEU)[i % 3], keo: i % 2 === 0, cfg: m.cfg(tuTheoMan(i, 5)) }, a = choi(o), b = choi(o);
    assert.equal(a.dau, b.dau, m.ten); assert.deepEqual(a.lenh, b.lenh, m.ten);
    const r = tinhLai(JSON.parse(JSON.stringify({ ...o, cfg: goi(o.cfg), lenh: a.lenh, buoc: a.buoc }))); assert.equal(r.dau, a.dau, `${m.ten}: tính lại từ bản ghi`); });
});

test('seed khác thì trận khác', () => { const cfg = man[0].cfg(tuTheoMan(0, 5)); assert.notEqual(choi({ seed: 1, cfg }).dau, choi({ seed: 2, cfg }).dau); });

test('mọi tốc độ và mọi nhịp khung hình đều ra cùng kết quả', () => {
  // Làm như vòng lặp trong tran.js: gom thời gian rồi chạy từng bước cố định. Bấm chiêu theo số bước chứ không theo giờ.
  const cfg = man.at(-1).cfg(tuTheoMan(man.length - 1, 5));
  const chay = (tocDo, hinh) => { const g = createSim(5, 'van', cfg); let gom = 0, n = 0, k = 0; g.setAuto(true); while (!g.s.over && n < 36000) { gom = Math.min(gom + hinh(k++) * tocDo, .25); while (gom >= TICK && !g.s.over) { g.tick(); while (g.s.pick) g.choose(n % 3 < g.s.pick.length ? n % 3 : 0); n++; gom -= TICK; } g.drain(); } return dauVan(g.s); };
  const goc = chay(1, () => 1 / 60);
  for (const v of [...SPEEDS, 3]) for (const [ten, h] of [['60 hình/giây', () => 1 / 60], ['30 hình/giây', () => 1 / 30], ['giật cục', k => .008 + (k * 7919 % 50) / 1000]]) assert.equal(chay(v, h), goc, `${v}x, ${ten}`);
});

test('không trận nào kẹt, không số nào hỏng', () => {
  for (const [i, m] of man.entries()) for (const kieu of Object.keys(KIEU)) { const r = choi({ seed: 900 + i, kieu, cfg: m.cfg(tuTheoMan(i, 5)) }); assert.ok(!r.ket, `${m.ten} (${KIEU[kieu]}) quá 10 phút chưa xong`); assert.ok(r.conCong >= 0 && Number.isFinite(r.conCong) && r.cong <= 1, `${m.ten}: máu cổng ${r.conCong}`); assert.equal(r.thang, r.conCong > 0, m.ten); }
});

test('thao tác sai không làm hỏng trận', () => {
  const g = createSim(3, 'van', man[0].cfg(tuTheoMan(0, 5))); assert.equal(g.ult(), false); g.choose(0); g.move(1e9); assert.ok(Math.abs(g.s.x) < 4);
});


test('đổi thẻ: đúng số lượt, ra thẻ khác, không tốn lần chọn; mỗi màn nhiều nhất 20 thẻ', () => {
  for (const m of man) assert.ok(m.cfg(tuTheoMan(0, 5)).picks <= 20, m.ten);
  const g = createSim(5, 'van', man[4].cfg(tuTheoMan(4, 5))); assert.equal(g.doiThe(), false, 'chưa mời thẻ thì không đổi được'); g.setAuto(true); while (!g.s.pick) g.tick();
  const lan = g.s.picks, cu = [...g.s.pick]; assert.ok(g.doiThe()); assert.equal(g.s.pick.length, 3); assert.ok(!g.s.pick.some(k => cu.includes(k))); assert.equal(g.s.picks, lan);
  assert.ok(g.doiThe()); assert.equal(g.doiThe(), false, 'hết lượt miễn phí'); for (let i = 0; i < 3; i++) assert.ok(g.doiThe(true)); assert.equal(g.doiThe(true), false, 'hết lượt quảng cáo'); g.choose(0); assert.equal(g.s.pick, null);
});
test('mời người ra trận qua thẻ: đầu trận chưa có ai, lần đầu mời ba người, nhiều nhất bốn người, thẻ chỉ ra kỹ năng của người mang theo', () => {
  const ids = ['thu', 'bang', 'ngu', 'loi', 'sen', 'duoc'], moi = new Set(['chung', 'suong', 'luan', 'loi', 'lien', 'hoi']), g = createSim(9, 'van', man[4].cfg(tuTheoMan(4, 5), ids)), s = g.s; g.setAuto(true); assert.equal(s.ra.length, 0); assert.deepEqual(Object.keys(s.lv).filter(k => s.lv[k]), ['phan']);
  g.tick(); assert.equal(s.pick.length, 3); assert.ok(s.pick.every(k => moi.has(k))); const cong = s.gateMax;
  for (let i = 0; i < 60 * 200 && !s.over; i++) { if (s.pick) { if (s.ra.length >= 4) assert.ok(s.pick.every(k => !moi.has(k) || s.lv[k]), 'đủ bốn người thì thôi mời'); else if (s.ra.length < 2 && !s.moiHieu) assert.ok(s.pick.some(k => moi.has(k) && !s.lv[k])); g.choose(Math.max(0, s.pick.findIndex(k => moi.has(k) && !s.lv[k]))); } g.tick(); g.drain(); assert.ok(s.ngu.every(q => Number.isFinite(q.x + q.z))); }
  assert.equal(s.ra.length, 4); assert.equal(new Set(s.ra.map(d => d.id)).size, 4); if (s.ra.some(d => d.id === 'thu')) assert.ok(s.gateMax > cong); if (s.lv.luan) assert.equal(s.ngu.length, SKILLS.luan.n[s.lv.luan - 1]);
  const it = createSim(9, 'van', man[4].cfg(tuTheoMan(4, 5), ['duoc', 'ngu'])), duoc = new Set(['phan', 'hoi', 'luan', 'atk', 'rate', 'heal', ...Object.keys(HIEU)]); it.setAuto(true); for (let i = 0; i < 60 * 90 && !it.s.over; i++) { it.tick(); if (it.s.pick) { for (const k of it.s.pick) assert.ok(duoc.has(k), k); it.choose(0); } }
});
test('khép đội: cần ít nhất hai người, khép rồi thôi mời người mới và mỗi người mạnh thêm', () => {
  const g = createSim(4, 'van', man[4].cfg(tuTheoMan(4, 5))), s = g.s, moi = k => ['chung', 'suong', 'luan', 'loi'].includes(k) && !s.lv[k]; g.setAuto(true); assert.equal(g.khepDoi(), false);
  while (s.ra.length < 2 && !s.over) { if (s.pick) g.choose(Math.max(0, s.pick.findIndex(moi))); else g.tick(); } const manh = s.ra[0].manh; assert.ok(g.khepDoi()); assert.ok(s.ra[0].manh > manh); assert.equal(g.khepDoi(), false);
  for (let i = 0; i < 60 * 150 && !s.over; i++) { if (s.pick) { assert.ok(!s.pick.some(moi)); g.choose(0); } g.tick(); } assert.equal(s.ra.length, 2);
});
test('chiêu cuối của nhân vật phụ tự ra khi đầy mana; sao và lương duyên có tác dụng', () => {
  const ra = new Set(), ids = ['thu', 'bang', 'ngu', 'loi', 'sen', 'duoc']; for (const id of ids) { const g = createSim(6, 'van', man[0].cfg(tuTheoMan(0, 5), [id])); g.setAuto(true); for (let i = 0; i < 60 * 120 && !g.s.over; i++) { if (g.s.pick) g.choose(0); g.tick(); for (const e of g.drain()) if (e.k === 'cuoiPhu') ra.add(e.id); } } assert.equal(ra.size, 6);
  const a = doiTran(['duoc'])[0], b = doiTran(['duoc'], { duoc: 5 })[0]; assert.ok(b.mau > a.mau && b.manh > a.manh && b.duyen.hoi > a.duyen.hoi); assert.equal(doiTran(['duoc'], { duoc: 99 })[0].sao, 5);
});
test('vẽ đường kiếm: nhận đúng hình, nét ngắn không mất kiếm ý, vòng giữ chân quái, tính lại ra cùng kết quả', () => {
  const vong = Array.from({ length: 20 }, (_, i) => [Math.sin(i / 19 * Math.PI * 2) * 2, -8 + Math.cos(i / 19 * Math.PI * 2) * 2]);
  assert.ok(docNet([[0, 0], [1, -15]]).thang); assert.ok(docNet(vong).vong); assert.equal(docNet([[0, 0], [0, -2]]), null); assert.equal(docNet([[0, -2], [3, -5], [-3, -8]]).thang, false);
  const M = man[4], cfg = () => M.cfg(tuTheoMan(4, 5)), g = createSim(3, 'van', cfg()); assert.equal(g.ve(vong), false, 'kiếm ý chưa đầy'); while (g.s.y < 1 && !g.s.over) { if (g.s.pick) g.choose(0); g.tick(); }
  assert.equal(g.ve([[0, 0], [0, -1]]), false); assert.equal(g.s.y, 1); const q = g.s.mobs[0]; q.x = 0; q.z = -8; q.hp = q.max = 1e6; assert.ok(g.ve(vong)); assert.equal(g.s.y, 0); let dung = 0; for (let i = 0; i < 120; i++) { if (g.s.pick) g.choose(0); g.tick(); if (q.slowT > 0 && q.slow === 1) dung++; } assert.ok(dung > 20, 'quái trong vòng đứng yên');
  const c = cfg(), r = choi({ seed: 21, cfg: c, ve: true }); assert.ok(r.lenh.some(l => l[1] === 've')); assert.equal(tinhLai({ seed: 21, who: 'van', cfg: goi(c), lenh: r.lenh, buoc: r.buoc }).dau, r.dau);
  assert.equal(createSim(1, 'van', man[0].cfg(tuTheoMan(0, 5))).s.net, undefined, 'màn khác không có nét vẽ');
});

test('bí tịch: bộ nào cũng chơi được và tính lại ra cùng kết quả, ô chưa mở và mã lạ bị bỏ', () => {
  for (const [k, q] of Object.entries(SACH)) if (q.so) for (const [f, v] of Object.entries(q.so)) if (Array.isArray(v)) assert.equal(v.length, AWAKE, `${k}.${f}`);
  assert.deepEqual(sachTran({ chinh: 'constructor', phu: ['dan', 'dan', 'x', 'loitam', 'nguyet'] }), { chinh: 'phan', phu: ['dan', 'loitam'] }); assert.deepEqual(sachTran({ chinh: 'doc', phu: ['dan'] }, 0), { chinh: 'doc', phu: [] });
  for (const chinh of ['anh', 'doc']) { const cfg = man[4].cfg({ step: 5, up: { tam: 0, kiem: 3, ho: 3 } }, undefined, { chinh, phu: ['loitam', 'dan'] }), r = choi({ seed: 5, cfg }); assert.ok(!r.ket); assert.equal(tinhLai({ seed: 5, who: 'van', cfg: goi(cfg), lenh: r.lenh, buoc: r.buoc }).dau, r.dau, chinh); }
});
test('trang bị: món nào cũng có tác dụng, chơi được và tính lại ra cùng kết quả, mã lạ bị bỏ', () => {
  assert.deepEqual(macTran({ kiem: 'constructor', bao: 'x' }), { kiem: 'goc', bao: null, thu: null }); const tu = { step: 5, up: { tam: 0, kiem: 3, ho: 3, bao: 2 } }, goc = choi({ seed: 8, cfg: man[4].cfg(tu) }).dau;
  for (const mac of [...Object.keys(KIEM).slice(1).map(kiem => ({ kiem })), ...Object.keys(BAO).map(bao => ({ bao }))]) { const cfg = man[4].cfg(tu, undefined, null, mac), r = choi({ seed: 8, cfg }); assert.ok(!r.ket); assert.notEqual(r.dau, goc, JSON.stringify(mac)); assert.equal(tinhLai({ seed: 8, who: 'van', cfg: goi(cfg), lenh: r.lenh, buoc: r.buoc }).dau, r.dau, JSON.stringify(mac)); }
});
test('tâm ma: thắng được, thua được, đứng vào đường kiếm thì đỡ được, tính lại ra cùng kết quả', () => {
  const tu = { step: 8, up: { tam: 0, kiem: 10, ho: 10 } }, L = manTamMa(tu, true), cfg = battleCfg(L, CFG.mobs, tu); let thang = 0, do_ = 0;
  for (let seed = 1; seed <= 6; seed++) { const g = createSim(seed, 'van', cfg); g.setAuto(true); while (!g.s.over && g.s.t < 400) { if (g.s.pick) g.choose(0); g.tick(); for (const e of g.drain()) do_ += e.k === 'chan'; } assert.ok(g.s.over, 'trận phải kết thúc'); thang += g.s.win; } assert.ok(thang >= 1); assert.ok(do_ > 20);
  const yeu = createSim(1, 'van', battleCfg(L, CFG.mobs, { step: 0, up: { tam: 0, kiem: 0, ho: 0 } }, [])); while (!yeu.s.over && yeu.s.t < 400) { if (yeu.s.pick) yeu.choose(0); yeu.tick(); yeu.drain(); } assert.equal(yeu.s.win, false);
  const r = choi({ seed: 3, cfg }); assert.equal(tinhLai({ seed: 3, who: 'van', cfg: goi(cfg), lenh: r.lenh, buoc: r.buoc }).dau, r.dau);
});
test('rương chỉ mời thẻ hiệu ứng, mỗi thẻ nhiều nhất ba cấp', () => { const g = createSim(4, 'van', man[9].cfg(tuTheoMan(9, 6))); g.setAuto(true); let ruong = 0; while (!g.s.over && g.s.t < 400) { g.tick(); if (g.s.pick) { const hu = g.s.moiHieu; ruong += hu; for (const k of g.s.pick) assert.equal(!!HIEU[k], !!hu, k); g.choose(0); } g.drain(); } assert.ok(ruong >= 2); for (const v of Object.values(g.s.hu)) assert.ok(v <= 3); });

test('sáu người thêm sau: kỹ năng, chiêu cuối và lương duyên đều có tác dụng, tính lại ra cùng kết quả', () => {
  const MOI = ['moc', 'muc', 'phong', 'cam', 'cung', 'diep'], chay = (id, lv, n = 60 * 45, doi = [id, 'bang']) => { const g = createSim(7, 'van', man[9].cfg(tuTheoMan(9, 5), doi)), s = g.s, dem = {}; let gan = 0; g.setAuto(true); for (let i = 0; i < n && !s.over; i++) { while (s.pick) g.choose(Math.max(0, s.pick.indexOf(id))); if (s.lv[id] && !gan) { gan = 1; s.lv[id] = lv; } g.tick(); for (const e of g.drain()) { dem[e.k] = (dem[e.k] || 0) + 1; if (e.k === 'hit') dem['hit-' + e.src] = (dem['hit-' + e.src] || 0) + 1; if (e.k === 'cuoiPhu') dem['cuoi-' + e.kn] = 1; } } return { s, dem }; };
  const VIEC = { moc: ['moc', 'mocDat', 'mocDau', 'mocVo', 'hit-moc'], muc: ['muc', 'hit-muc'], phong: ['gio', 'gioTan', 'hit-phong'], cam: ['dan', 'danTrung', 'hit-cam'], cung: ['ten', 'tenTrung', 'hit-cung'], diep: ['buom', 'doc', 'docLan', 'docNo', 'hit-doc', 'hit-docNo'] };
  for (const id of MOI) for (const lv of [1, 6]) { const a = chay(id, lv), b = chay(id, lv); assert.equal(dauVan(a.s), dauVan(b.s), id); for (const v of VIEC[id]) assert.ok(a.dem[v] > 0, `${id} cấp ${lv} thiếu ${v}`); assert.ok(a.dem['cuoi-' + id], id + ' chưa tung chiêu cuối'); assert.ok(a.s.mobs.every(m => Number.isFinite(m.x) && Number.isFinite(m.z) && Number.isFinite(m.hp)), id); }
  // không mang đội thì không bao giờ mời sáu kỹ năng này
  const g = createSim(3, 'van', { ...man[4].cfg(tuTheoMan(4, 5)), doi: undefined }); g.setAuto(true); for (let i = 0; i < 60 * 60 && !g.s.over; i++) { while (g.s.pick) { assert.ok(!g.s.pick.some(k => MOI.includes(k))); g.choose(0); } g.tick(); g.drain(); }
});
test('dựng lại cổng: mỗi trận một lần, chỉ khi thua, đánh tiếp được và tính lại ra cùng kết quả', () => {
  const chay = () => { const sim = createSim(5, 'van', man[19].cfg(tuTheoMan(0, 5))), di = n => { for (let i = 0; i < n && !sim.s.over; i++) { sim.tick(); sim.drain(); if (sim.s.pick) sim.choose(0); } }, vo = () => { sim.s.gate = sim.s.khien = .001; di(60 * 200); assert.ok(sim.s.over); assert.equal(sim.s.win, false); };
    di(2400); assert.equal(sim.hoiSinh(.5), false, 'chưa thua thì không dựng lại'); vo(); const t = sim.s.t; assert.ok(sim.hoiSinh(.5)); assert.equal(sim.s.gate, sim.s.gateMax * .5); di(600); assert.ok(sim.s.t > t + 1); vo(); assert.equal(sim.hoiSinh(.5), false, 'mỗi trận một lần'); return [sim.s.t, sim.s.kills].join(); };
  assert.equal(chay(), chay());
});
