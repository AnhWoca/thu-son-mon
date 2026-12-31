// Kỹ năng của sáu nhân vật phụ thêm sau: mộc nhân, mực, gió, đàn, tên, độc. Cũng là phần tính trận nên không vẽ, không âm thanh, không số ngẫu nhiên riêng.
// q: những hàm và biến của createSim mà phần này dùng chung.
import { SKILLS, CUOI, AWAKE } from './tran-so-lieu.js';
import { hypot as hyp } from './toan.js';
export function createKnPhu(q) {
  const { s, C, W, G, emit, near, cum, dense, hurt, push, cung, chill, alive, free, trongVung, at, suc, MANH, choCua, clamp, tiep } = q, T = { moc: .6, muc: .8, phong: 1, cam: 2, cung: .8, diep: .8 };
  s.moc = []; s.muc = []; s.gio = []; s.ten = []; s.loan = null; s.buom = 0; s.nhacT = 0; s.nhac = 0;
  const cham = m => alive(m) && !m.under && m.st !== 'come', nhieuMau = bo => { let b = null; for (const m of s.mobs) if (free(m) && m.z > W.reach && !bo.includes(m) && (!b || m.hp > b.hp)) b = m; return b; };

  // Mộc nhân: đứng chắn, có máu riêng, tính bằng sức cắn cổng của quái. to: mộc nhân khổng lồ, chặn cả quái bay
  const dungMoc = (x, z, mau, r, k, lv, to = false) => { const w = { id: q.id(), x: clamp(x, -W.half + .3, W.half - .3), z: clamp(z, W.reach + 4, G - 2.2), hp: mau, max: mau, r, k, lv, to, t: SKILLS.moc.dai, roi: SKILLS.moc.roi }; s.moc.push(w); emit('moc', { w }); };
  const chanLai = (m, k, dt) => { if (!s.moc.length || m.under || m.st === 'air' || m.z >= G) return false; const w = s.moc.find(w => w.hp > 0 && w.roi <= 0 && (!m.d.fly || w.to || w.lv >= AWAKE) && Math.abs(m.x - w.x) < w.r && m.z > w.z - m.d.r - .55 && m.z < w.z + .35); if (!w) return false;
    m.cd -= dt * k; if (m.cd <= 0) { m.cd = m.d.every; m.bite = s.t; w.hp -= m.d.dmg; emit('mocDau', { w, m }); } return true; };
  const mocTick = dt => { for (let i = s.moc.length - 1; i >= 0; i--) { const w = s.moc[i]; if (w.roi > 0) { if ((w.roi -= dt) <= 0) { emit('mocDat', { w }); near(w.x, w.z, w.r + .3, m => { hurt(m, w.k, 'moc'); push(m, 3); }); if (s.over) return; } continue; }
    if ((w.t -= dt) > 0 && w.hp > 0) continue; s.moc.splice(i, 1); emit('mocVo', { w }); near(w.x, w.z, w.r + .7, m => { hurt(m, w.k * SKILLS.moc.no, 'moc'); push(m, SKILLS.moc.day); }); if (s.over) return; } };

  // Độc: mỗi con mang một vết độc; con dính độc chết thì vết độc nhảy sang con gần nhất, mỗi lần nhảy bớt một lượt nên không lan mãi
  const gieo = (m, k, dai, lan) => { const d = m.doc; if (d) { d.k = Math.max(d.k, k); d.t = Math.max(d.t, dai); d.lan = Math.max(d.lan, lan); } else m.doc = { k, t: dai, nhip: SKILLS.diep.nhip, lan }; emit('doc', { m }); };
  const lanDoc = m => { const d = m.doc; if (!d || d.lan <= 0) return; let con = at('diep', 'lay'); const L = s.mobs.filter(e => cham(e) && !e.doc && hyp(e.x - m.x, e.z - m.z) < SKILLS.diep.xa).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z)); for (const e of L) { if (con-- <= 0) break; gieo(e, d.k, SKILLS.diep.dai, d.lan - 1); emit('docLan', { tu: m, m: e }); } };
  const docTick = dt => { for (const m of [...s.mobs]) { const d = m.doc; if (!d || !alive(m)) continue; d.t -= dt; if ((d.nhip -= dt) <= 0) { d.nhip += SKILLS.diep.nhip; if (!m.under) hurt(m, d.k, 'doc'); if (s.over) return; } if (d.t <= 0) m.doc = null; } };

  const loc = (x, z, r, t, k, lv, v = 0) => { const g = { id: q.id(), x, z, r, t, dai: t, k, lv, v, hit: 0 }; s.gio.push(g); emit('gio', { g }); };
  const gioTick = dt => { for (let i = s.gio.length - 1; i >= 0; i--) { const g = s.gio[i]; g.t -= dt; g.z += g.v * dt;
    near(g.x, g.z, g.r, m => { if (m.d.boss) return; const v = Math.min(1, SKILLS.phong.hut * dt * (m.d.ta ? .35 : m.d.heavy ? .55 : 1)); if (m.under || hyp(m.x - g.x, m.z - g.z) < SKILLS.phong.loi + m.d.r * .5) return chill(m, .8, .15); /* tới gần tâm thì thôi hút, để quái dồn thành đám chứ không chồng làm một */ m.x += (g.x - m.x) * v; m.z = Math.max(W.spawn, m.z + (g.z - m.z) * v); chill(m, .8, .15); });
    if ((g.hit -= dt) <= 0) { g.hit += SKILLS.phong.nhip; near(g.x, g.z, g.r * .7, m => hurt(m, g.k, 'phong')); if (s.over) return; }
    if (g.t > 0) continue; s.gio.splice(i, 1); emit('gioTan', { g }); if (g.v || g.lv >= AWAKE) near(g.x, g.z, g.r, m => push(m, g.v ? CUOI.phong.day : SKILLS.phong.day)); } };

  // Tên bay thẳng qua mục tiêu tới hết sân, trúng mọi con trên đường. Con được nhắm chịu đủ đòn, con khác chịu một phần
  const ban = (m, k, rong, lv, to = false) => { const [x, z] = choCua('cung'), d = hyp(m.x - x, m.z - z) || 1, a = { id: q.id(), x, z, dx: (m.x - x) / d, dz: (m.z - z) / d, k, rong, lv, to, m, hit: new Set() }; s.ten.push(a); emit('ten', { a }); };
  const tenTick = dt => { for (let i = s.ten.length - 1; i >= 0; i--) { const a = s.ten[i], v = SKILLS.cung.v * dt; for (const m of [...s.mobs]) { if (!cham(m) || a.hit.has(m.id)) continue; const px = m.x - a.x, pz = m.z - a.z, doc = px * a.dx + pz * a.dz, le = Math.abs(px * a.dz - pz * a.dx); if (doc < -.6 || doc > v + .3 || le > a.rong + m.d.r * .5) continue; a.hit.add(m.id); const Q = CUOI.cung;
      hurt(m, m === a.m ? a.k * (a.to ? 1 + (1 - m.hp / m.max) * Q.can : 1) : a.k * SKILLS.cung.phu, 'cung'); emit('tenTrung', { a, m }); if (s.over) return; }
    a.x += a.dx * v; a.z += a.dz * v; if (a.z < W.reach - 4 || Math.abs(a.x) > 9) s.ten.splice(i, 1); } };

  const co = (k, dt) => s.lv[k] && (T[k] -= dt) <= 0, xong = k => { T[k] = at(k, 'every'); };
  return {
    chanLai, lanDoc,
    // Sát thương thêm lên quái đang giẫm mực
    them: m => m.muc > s.t ? m.mucK : 0,
    tick(dt, dk) { // dk: thời gian hồi kỹ năng, chạy nhanh hơn khi có lương duyên của người đánh đàn
      if (s.nhacT > 0 && (s.nhacT -= dt) <= 0) s.nhac = 0;
      if (co('moc', dk)) { const r = SKILLS.moc.r, L = cum(1.4, at('moc', 'so')); if (L.length) { xong('moc'); for (let i = 0; i < at('moc', 'so'); i++) { const m = L[i % L.length], le = Math.floor(i / L.length) * (i % 2 ? -1 : 1) * r * 1.8; dungMoc(m.x + le, m.z + 1.6 + (m.d.boss ? 1.6 : m.spd * SKILLS.moc.roi), at('moc', 'mau') * MANH.moc, r, suc('moc'), s.lv.moc); } } }
      if (s.moc.length) { mocTick(dt); if (s.over) return; }
      if (co('muc', dk)) { const r = at('muc', 'r'), L = cum(r, at('muc', 'so')); if (L.length) { xong('muc'); for (const m of L) { const v = { id: q.id(), x: clamp(m.x, -2.6, 2.6), z: m.z + (m.d.boss ? 0 : m.spd * .7), r, t: at('muc', 'dai'), dai: at('muc', 'dai'), them: at('muc', 'them') * MANH.muc, lv: s.lv.muc }; s.muc.push(v); emit('muc', { v }); near(v.x, v.z, r, e => hurt(e, suc('muc'), 'muc')); if (s.over) return; } } }
      for (let i = s.muc.length - 1; i >= 0; i--) { const v = s.muc[i]; near(v.x, v.z, v.r, m => { m.mucK = m.muc > s.t ? Math.max(m.mucK, v.them) : v.them; m.muc = s.t + SKILLS.muc.dinh; if (v.lv >= AWAKE) chill(m, SKILLS.muc.cham, .2); }); if ((v.t -= dt) <= 0) s.muc.splice(i, 1); }
      if (co('phong', dk)) { const r = at('phong', 'r'), L = cum(r, at('phong', 'so')); if (L.length) { xong('phong'); for (const m of L) loc(clamp(m.x, -2.2, 2.2), m.z, r, at('phong', 'dai'), suc('phong'), s.lv.phong); } }
      if (s.gio.length) { gioTick(dt); if (s.over) return; }
      if (co('cam', dk) && s.mobs.some(free)) { xong('cam'); s.nhac = Math.max(s.nhac, at('cam', 'nhanh') * tiep('cam')); s.nhacT = at('cam', 'dai'); emit('dan', { lv: s.lv.cam }); for (const m of cum(SKILLS.cam.r, at('cam', 'so'))) { emit('danTrung', { x: m.x, z: m.z, r: SKILLS.cam.r }); near(m.x, m.z, SKILLS.cam.r, e => hurt(e, suc('cam'), 'cam')); if (s.over) return; } }
      if (co('cung', dk)) { const bo = []; for (let i = 0; i < at('cung', 'so'); i++) { const m = nhieuMau(bo) || bo[0]; if (!m) break; if (!i) xong('cung'); bo.push(m); ban(m, suc('cung') * (bo.indexOf(m) < i ? .5 : 1), at('cung', 'rong'), s.lv.cung); } }
      if (s.ten.length) { tenTick(dt); if (s.over) return; }
      if (co('diep', dk)) { const L = s.mobs.filter(m => free(m) && m.z > W.reach).sort((a, b) => !!a.doc - !!b.doc || b.hp - a.hp).slice(0, at('diep', 'so')); if (L.length) { xong('diep'); emit('buom', { L, lv: s.lv.diep }); for (const m of L) gieo(m, suc('diep'), SKILLS.diep.dai, SKILLS.diep.lan); } }
      if (s.lv.diep) { docTick(dt); if (s.over) return; }
      // Chiêu cuối của Dạ Điệp: bướm phủ sân một lúc rồi mọi vết độc nổ cùng lúc
      if (s.loan && (s.loan.t -= dt) <= 0) { const { k } = s.loan, L = s.mobs.filter(m => cham(m) && m.doc); s.loan = null; emit('docNo', { L }); for (const m of L) { hurt(m, k, 'docNo'); if (s.over) return; } }
    },
    // Chiêu cuối. k: hệ số sát thương đã nhân bậc, sao và cấp
    cuoi(d, m, k) { const Q = CUOI[d.kn];
      if (d.kn === 'moc') for (let i = 0; i < Q.so; i++) { const r = (W.half / Q.so + .15) * .7; dungMoc(clamp(m.x, -W.half * .3, W.half * .3) + (i - (Q.so - 1) / 2) * r * 1.9, clamp(m.z + 2.4, -9, G - 4), Q.mau * d.manh, r, k, AWAKE, true); }
      else if (d.kn === 'muc') for (const e of [...s.mobs]) { if (!cham(e) || !trongVung(e, m)) continue; e.nat = s.t + Q.dai; hurt(e, k, 'muc'); if (s.over) return; }
      else if (d.kn === 'phong') loc(clamp(m.x, -1, 1), Math.min(m.z + 3, G - 5), Q.r, Q.dai, k, AWAKE, Q.v);
      else if (d.kn === 'cam') { for (const e of s.ra) if (e !== d) e.nl = Math.min(1, e.nl + Q.nap); s.nhac = Math.max(s.nhac, Q.nhanh); s.nhacT = Math.max(s.nhacT, Q.dai); emit('dan', { lv: AWAKE, cuoi: true }); }
      else if (d.kn === 'cung') { const b = nhieuMau([]); if (b) ban(b, k, Q.rong, AWAKE, true); }
      else if (d.kn === 'diep') { for (const e of s.mobs) if (cham(e) && trongVung(e, m)) gieo(e, suc('diep'), SKILLS.diep.dai, SKILLS.diep.lan); s.loan = { t: Q.cho, k }; }
    }
  };
}
