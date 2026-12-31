// Phần tính trận: không vẽ, không âm thanh. Cùng seed và cùng thao tác thì luôn ra cùng kết quả, dù chạy ở tốc độ nào.
import { docNet, chia, trong } from './net-ve.js';
import { VE, CFG, SKILLS, CUOI, SACH, HIEU, HIEU_MAX, TAM_MA, BOONS, TICK, PICKS, AWAKE, MAXLV } from './tran-so-lieu.js';
import { createKnPhu } from './sim-phu.js';
import { createThu } from './sim-thu.js';
import { sin, cos, exp, hypot as hyp, luyThua, gocLech } from './toan.js';
const rngOf = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function createSim(seed = 1, who = 'van', C = CFG) {
  const R = rngOf(seed), ev = [], W = C.field, G = W.gate; let id = 0;
  const s = { t: 0, who, wave: 0, gate: C.gate.hp, gateMax: C.gate.hp, kills: 0, lvl: 1, exp: 0, need: C.exp(1), mobs: [], shots: [], arrays: [], wheels: [], lv: Object.fromEntries(Object.keys(SKILLS).map(k => [k, +!!(C.doi && k === 'phan')])), atk: 0, khien: 0, ngu: [], chuong: [], ra: [], khep: false, hop: 0, sach: C.sach?.chinh || 'phan', rate: C.hero.rate, x: 0, ult: C.ultDau ?? .35, auto: false, pick: null, over: false, win: false, boss: null, foes: [], cast: null, picks: 0, ruong: 0, doi: PICKS.doi, doiQC: PICKS.doiQC, crit: C.hero.chiMang };
  // KHO: những người mang theo. DOI (s.ra): người đã ra trận theo thứ tự được chọn, nhiều nhất bốn. Người ra trận thứ mấy thì hưởng cấp của ô thứ đó.
  const KHO = C.doi || [], DOI = s.ra, MANH = {}, CHO = {}, coNguoi = Object.fromEntries(KHO.map(d => [d.kn, d])), DU = { chi: 0, nhanh: 0, satChi: 0, cong: 0, hoi: 0, chan: 0, xuyen: 0, nap: 0, kn: 0, trum: 0, doc: 0 }; let cuu = false;
  const TAY = C.doi ? k => k === 'phan' || SKILLS[k].nen || MANH[k] || moiDuoc(k) : k => !SKILLS[k].doi /* kỹ năng chỉ có khi mang đội */, moiDuoc = k => !!coNguoi[k] && !MANH[k] && !s.khep && DOI.length < C.team.pads.length;
  // Tính lại công, tốc độ và chí mạng của nhân vật chính mỗi khi thêm người hoặc nâng công pháp
  const chiSo = () => { s.atk = Math.round(C.hero.atk * (1 + C.team.cong * DOI.length + DU.cong) * (1 + (s.lv.atk ? at('atk', 'v') : 0))); s.rate = C.hero.rate * (1 + DU.nhanh + (s.lv.rate ? at('rate', 'v') : 0)); s.crit = (s.lv.atk && awake('atk') ? SKILLS.atk.crit : C.hero.chiMang) + DU.chi; };
  const raTran = d => { const i = DOI.length, o = C.oSuc?.[i] ?? 1; DOI.push({ ...d, i, o, manh: d.manh * o, cd: .8, nl: .25 }); MANH[d.kn] = d.manh * o; for (const k in DU) DU[k] += d.duyen?.[k] || 0; if (d.duyen?.cua) { const n = s.gateMax * d.duyen.cua; s.gateMax += n; s.gate += n; } emit('raTran', { i, id: d.id, kn: d.kn }); };
  // Bí tịch: cuốn chính đổi số của kỹ năng `phan`, cuốn phụ thêm hiệu ứng khi kiếm trúng. s.hu: cấp của từng thẻ hiệu ứng trong rương
  const PH = { ...SKILLS.phan, ...SACH[C.sach?.chinh]?.so }, PHU = k => { const q = C.sach?.phu.includes(k) && SACH[k], f = C.sucSach?.[k] || 1; return q ? { ...q, ...(q.them && { them: q.them * f }), ...(q.tile && { tile: q.tile * f }) } : null; }, LOI = PHU('loitam'), NGUYET = PHU('nguyet'), DAN = PHU('dan'); const KI = C.kiem || {}, BA = C.bao; let lanh = 0, saoN = 0; s.hon = 0; s.hu = Object.fromEntries(Object.keys(HIEU).map(k => [k, 0]));
  if (C.ve) { s.y = VE.dau; s.net = []; } // kiếm ý và các nét đang bay, chỉ có ở màn cho vẽ
  const emit = (k, o = {}) => ev.push({ k, ...o }), due = []; let cd = .5, shotN = 0, steer = 0, wi = 0, lui = 0; const TOTAL = Math.min(PICKS.total, C.picks ?? PICKS.total); chiSo();
  const T = { lien: 1, loi: 1, chung: 1, hoi: 4, bao: 5 }, alive = m => m && m.hp > 0;
  const spawn = (kind, x = (R() * 2 - 1) * W.half, z = W.spawn) => { const d = C.mobs[kind], hp = d.hp * (d.boss ? 1 : 1 + C.grow * Math.max(0, wi - 1)); const m = { id: ++id, kind, x: d.boss ? 0 : x, z, hp, max: hp, d, ph: R() * 6.28, slow: 0, slowT: 0, ice: 0, kv: 0, cd: 0, due: 0, spd: d.spd * (.9 + R() * .2), born: s.t }; s.mobs.push(m); if (d.boss) { s.boss = m; m.st = 'come'; m.tm = C.boss.gap * .5; m.n = 0; m.add = 5; m.B = { ...C.boss, ...d.so }; if (d.so?.giaiDoan) m.add = Infinity; m.gd = 0; m.moc = (d.so?.giaiDoan || []).map(g => g[0]).filter(x => x < 1).sort((a, b) => b - a); if (!m.moc.length) m.moc = [.66, .33]; m.giap = 0; m.vao = d.tamMa ? (m.B.hold - z) / m.B.vao : m.B.vao; emit('boss', { m }); }
    else if (d.hv) { const h = d.hv; m.tm = R() * (h.nghi ?? h.nhip ?? 1); if (h.ma === 'an') m.hid = true; if (h.ma === 'bua') m.bua = h.chan; if (h.ma === 'donTho') m.dig = z + 3 + R() * 3; } return m; };
  const kill = m => { s.kills++; knPhu.lanDoc(m); s.ult = Math.min(1, s.ult + C.ult.perKill / 10); emit('die', { m }); if (BA?.ma === 'den' && ++s.hon >= BA.can) { s.hon = 0; s.ult = Math.min(1, s.ult + BA.nap * BA.manh); emit('bao', { ma: 'den' }); } if (m.d.boss) { if (m.d.tamMa || wi >= C.waves.length) return end(true); s.boss = null; s.ruong++; emit('haTrum', { m }); } else if (m.d.ta) { s.ruong++; emit('ruong', { m }); } s.exp += m.d.exp; if (s.exp >= s.need && !s.pick && s.capAi !== s.wave && s.lvl <= (C.lenCap ?? TOTAL)) level(); };
  // Sát thương một đòn = (công - giáp của quái) x hệ số đòn, làm tròn. Cùng công, cùng loại quái, cùng đòn thì luôn ra một số; chỉ chí mạng mới cao hơn.
  // src: đòn này từ đâu ra. Lương duyên bỏ qua giáp, đánh trùm, đánh quái dính độc chỉ tính cho đòn của chính nhân vật chính. Quái giẫm mực chịu thêm từ mọi đòn.
  const don = (m, k, src) => { const c = CHINH.has(src), giap = m.nat > s.t ? 0 : (m.d.giap || 0) * (c ? 1 - DU.xuyen : 1); if (c) k *= 1 + (m.d.boss || m.d.ta ? DU.trum : 0) + (m.doc ? DU.doc : 0); return Math.max(1, Math.round(Math.max(s.atk * C.hero.xuyen, s.atk - giap) * k * (1 + knPhu.them(m)))); };
  const hurt = (m, k, src) => { if (!alive(m) || m.under || m.st === 'come') return; if (m.giap > s.t) { emit('ward', { m }); return; } if (m.hid) { m.hid = false; emit('seen', { m }); } if (m.bua > 0) { m.bua--; emit('ward', { m }); return; } const crit = R() < s.crit; let n = don(m, k, src); if (crit) n = Math.round(n * (C.hero.satChiMang + DU.satChi)); const so = n;
    if (m.moc && m.hp - n < m.moc[m.gd] * m.max) { n = m.hp - m.moc[m.gd] * m.max; m.gd++; m.giap = s.t + m.B.giap; m.B = { ...m.B, gap: m.B.gap * (1 - m.B.gian) }; if (m.st === 'idle') m.tm = Math.min(m.tm, m.B.giap * .5); emit('rage', { m }); } // qua mỗi mốc máu trùm nổi giận, có khiên một lúc, nên không bị đánh gục trong một chiêu
    m.hp -= n; if (m.ring) m.ring.hp -= n; emit('hit', { m, n, so, crit, src }); if (m.hp <= 0) kill(m); };
  const near = (x, z, r, f) => { for (const m of [...s.mobs]) if (alive(m) && hyp(m.x - x, m.z - z) < r + m.d.r * .5) f(m); };
  const chill = (m, k, t) => { m.slow = Math.max(m.slowT > 0 ? m.slow : 0, k); m.slowT = t; };
  const push = (m, v) => { if (!m.d.boss) m.kv = -v * (m.d.heavy ? .45 : 1); };
  const cung = (m, t) => { m.giu = Math.max(m.giu || 0, t); }; // đứng yên tại chỗ, dùng cho chuông
  const at = (k, f) => (k === 'phan' ? PH : SKILLS[k])[f][s.lv[k] - 1], suc = k => at(k, 'k') * (MANH[k] || 1), awake = k => s.lv[k] >= AWAKE;
  // Ba thẻ: bí kíp đang luyện hay gặp hơn, đủ cấp 5 thì thẻ thức tỉnh gần như luôn có mặt. Mang đủ số bí kíp thì thôi mời cái mới.
  // ruong: rương của tinh anh và trùm giữa màn, thêm một lần chọn mà không tốn kinh nghiệm
  const level = (ruong = false, dau = false) => {
    s.picks++; if (ruong) s.ruong--; else if (!dau) { s.exp -= s.need; s.lvl++; s.capAi = s.wave; /* mỗi ải lên nhiều nhất một cấp, thẻ của rương tính riêng */ s.need = C.exp(s.lvl); } s.moiHieu = ruong; s.pick = boc(); emit('level', { ruong });
  };
  // tranh: ba thẻ vừa bị đổi, chỉ mời lại khi không còn đủ thẻ khác
  const boc = (tranh = []) => {
    const own = Object.keys(SKILLS).filter(k => !SKILLS[k].nen && s.lv[k]).length, pool = [], bo = [], out = [];
    if (s.moiHieu) for (const k in HIEU) if (s.hu[k] < HIEU_MAX) (tranh.includes(k) ? bo : pool).push([k, 1]);
    if (!s.moiHieu) for (const k in SKILLS) { const n = s.lv[k], p = SKILLS[k].nen; if (n >= AWAKE || !TAY(k) || !C.doi && !n && !p && own >= PICKS.slots) continue; (tranh.includes(k) ? bo : pool).push([k, n === MAXLV ? PICKS.awake : (n ? PICKS.held + PICKS.gan * (n - 1) : PICKS.fresh) * (p ? PICKS.passive : 1) * (n || !coNguoi[k] ? 1 : PICKS.moi / PICKS.fresh * luyThua(PICKS.che, CHO[k] || 0))]); }
    if (!s.moiHieu && s.gate < s.gateMax * .7) (tranh.includes('heal') ? bo : pool).push(['heal', 1.5]);
    for (const k of s.picks === 1 && !tranh.length && C.goiY || []) { const i = pool.findIndex(p => p[0] === k); if (i >= 0 && out.length < 3) out.push(pool.splice(i, 1)[0][0]); } // màn dạy kỹ năng nào thì lần chọn đầu mời kỹ năng đó
    // Lần chọn đầu mời ba người để người chơi chọn đồng hành đầu tiên; chưa đủ hai người thì lần nào cũng có một thẻ mời
    if (!s.moiHieu && C.doi && DOI.length < PICKS.itNhat) { let can = DOI.length || CHO.dau ? 1 : 3; while (can-- > 0 && out.length < 3) { const L = pool.filter(p => moiDuoc(p[0])); if (!L.length) break; let r = R() * L.reduce((a, p) => a + p[1], 0), i = 0; while (i < L.length - 1 && (r -= L[i][1]) > 0) i++; pool.splice(pool.indexOf(L[i]), 1); out.push(L[i][0]); } }
    while (out.length < 3 && (pool.length || bo.length)) { if (!pool.length) pool.push(...bo.splice(0)); let r = R() * pool.reduce((a, p) => a + p[1], 0), i = 0; while (i < pool.length - 1 && (r -= pool[i][1]) > 0) i++; out.push(pool.splice(i, 1)[0][0]); }
    return out.length ? out : ['heal'];
  };
  const end = win => { if (s.over) return; s.over = true; s.win = win; emit('end', { win }); };
  const free = m => alive(m) && !m.hid && !m.under && m.st !== 'come' && !(m.che > s.t) && !(m.me > s.t); // quái đang ẩn, được che, chui đất hoặc đang bị mê hoặc thì kiếm không nhắm được
  const gateHit = (n, m) => { if (DU.chan && (m?.d || m?.m?.d)?.boss) n *= 1 - Math.min(.8, DU.chan); if (s.khien > 0) { const c = Math.min(s.khien, n); s.khien -= c; n -= c; if (n <= 0) { emit('khien', { x: m ? m.x : 0 }); return; } } s.gate = Math.max(0, s.gate - n); if (s.gate <= 0 && awake('hoi') && !cuu) { cuu = true; s.gate = Math.min(s.gateMax, (coNguoi.hoi?.mau || 100) * SKILLS.hoi.cuu / 100); for (const e of [...s.mobs]) push(e, 16); emit('cuu'); } emit('gate', { n, x: m ? m.x : 0 }); if (s.gate <= 0) end(false); };
  const target = () => { let b = null, bz = -1e9; for (const m of s.mobs) { if (!free(m) || m.hp - m.due <= 0 || m.z < W.reach) continue; const k = m.z - Math.abs(m.x - s.x) * .35; if (k > bz) bz = k, b = m; } return b; };
  // Con để thanh kiếm tiếp theo nhắm vào: trải đều cả đám trong tầm, ưu tiên con gần cổng, con nào đủ đòn rồi thì thôi. Ít quái thì dồn vào một con.
  let luot = 0; const nham = () => { let a = null, d = null, bd = 1e9; const dau = target(); if (!dau) return null; if (luot++ % 3 === 0) return dau; for (const m of s.mobs) { if (!free(m) || m.z < W.reach || m.hp - m.due <= 0) continue; const q = m.d.boss ? -1 : (m.nh || 0) * 40 - m.z; if (q < bd) bd = q, a = m; } a ||= dau; a.nh = (a.nh || 0) + 1; return a; };
  const shoot = (m, k, o = {}) => { const n = don(m, k, o.k || 'kiem'); m.due += n; s.shots.push({ id: ++id, he: k, x: o.x ?? s.x, z: o.z ?? C.hero.z, y: o.y ?? 2.9, m, n, i: o.i ?? 0, sl: o.sl ?? 1, k: o.k || 'kiem', bend: (R() * 2 - 1) * (o.bend ?? 5), age: 0, v: o.v || C.hero.shot }); };
  // Kiếm của nhân vật chính trúng quái: cộng hiệu ứng của bí tịch phụ và thẻ rương. p.da: các con mà thanh này đã đi qua; thanh con thì không sinh thêm hiệu ứng.
  const KIEM = { kiem: 1, bong: 1, con: 1 }, bac = k => s.hu[k] ? HIEU[k].v[s.hu[k] - 1] : 0, quanh = (m, r, da) => { let b = null, bd = r; for (const e of s.mobs) { if (!free(e) || da.has(e.id) || e.z < W.reach) continue; const d = hyp(e.x - m.x, e.z - m.z) + (e.z > m.z + 1.5 ? 3 : 0); if (d < bd) bd = d, b = e; } return b; };
  const trungKiem = p => { const m = p.m, goc = !p.da && p.k !== 'con', da = p.da || new Set(), dong = s.shots.length < 150; da.add(m.id); let h = p.he;
    if (NGUYET && (m.slowT > 0 || m.ice > 0)) h *= 1 + NGUYET.them; if (DAN) h *= 1 + DAN.them * (1 - s.gate / s.gateMax); if (m.d.boss) h *= PH.trum || 1; if (m.d.boss || m.d.ta) h *= 1 + bac('san');
    hurt(m, h, p.k === 'con' ? 'bong' : p.k); if (s.over) return; if (goc && bac('chan') && R() < bac('chan')) push(m, HIEU.chan.day);
    if (goc && KI.lanh && (lanh += PH.nhip ? 2 : 1) >= KI.lanh) { lanh = 0; if (alive(m) && !m.d.boss) { chill(m, KI.cham, KI.giu); emit('lanh', { m }); } } if (goc && KI.lua && alive(m)) { if (!(m.chay > 0)) m.chayT = KI.nhip; m.chay = KI.chay; }
    if (goc && KI.sao && (saoN += PH.nhip ? 5 : 1) >= KI.sao) { saoN = 0; emit('saoRoi', { x: m.x, z: m.z, r: KI.r }); near(m.x, m.z, KI.r, e => hurt(e, KI.k * (C.phi || 1), 'sao')); if (s.over) return; }
    const xu = p.xu ?? (goc ? (PH.xuyen && s.lv.phan ? at('phan', 'xuyen') : 0) + bac('xuyen') : 0); if (xu > 0 && dong) { const e = quanh(m, 4.9, da); if (e) { shoot(e, p.he * (PH.giu || HIEU.xuyen.giu), { k: p.k, x: m.x, z: m.z - .2, y: m.d.fly || .9, bend: 0 }); Object.assign(s.shots.at(-1), { da, xu: xu - 1 }); } }
    if (goc && dong && bac('tach') && R() < HIEU.tach.tile * (PH.nhip ? 3 : 1)) { const co = new Set([m.id]); for (let i = 0; i < bac('tach'); i++) { const e = quanh(m, 5.6, co); if (!e) break; co.add(e.id); shoot(e, HIEU.tach.k, { k: 'con', x: m.x, z: m.z, y: m.d.fly || .9, bend: 0, i, sl: bac('tach') }); } emit('tach', { x: m.x, z: m.z }); }
    if (goc && LOI && R() < LOI.tile * (PH.nhip ? 5 : 1)) { const co = new Set(), pts = []; let e = m; for (let i = 0; i < LOI.nhay && e; i++) { co.add(e.id); pts.push([e.x, e.z, e.d.fly || .6]); if (alive(e)) strike(e, LOI.k); if (s.over) return; e = quanh(e, SKILLS.loi.xa, co); } emit('tia', { pts }); } };
  const dense = r => { let b = null, bn = 0; for (const m of s.mobs) { if (!alive(m) || m.under || m.st === 'come' || m.z < W.reach - 1) continue; let n = 0; near(m.x, m.z, r, () => n++); n += (m.d.boss ? 4 : 0) + (m.z + 30) * .02; if (n > bn) bn = n, b = m; } return b; };
  // Tối đa n con đứng giữa n đám khác nhau, đám đông trước. Ít đám hơn thì trả về ít hơn
  const cum = (r, n) => { const L = []; while (L.length < n) { let b = null, bn = 0; for (const m of s.mobs) { if (!alive(m) || m.under || m.st === 'come' || m.z < W.reach - 1 || L.some(e => hyp(e.x - m.x, e.z - m.z) < r * 1.3)) continue; let k = (m.d.boss ? 4 : 0) + (m.z + 30) * .02; near(m.x, m.z, r, () => k++); if (k > bn) bn = k, b = m; } if (!b) break; L.push(b); } return L; };
  const strike = (m, k) => { const ice = m.ice > 0; hurt(m, k, 'loi'); if (ice) { m.ice = 0; emit('shatter', { x: m.x, z: m.z }); near(m.x, m.z, SKILLS.suong.voR, e => hurt(e, SKILLS.suong.vo, 'bang')); } };

  function bossAI(m, dt) {
    const B = m.B, GD = B.giaiDoan?.filter(g => m.hp / m.max <= g[0]).at(-1), MV = GD?.[1] || ['lao', 'vong'], add = B.goi || ['buc', 'lang', 'lang']; m.tm -= dt; m.add -= dt; if (m.stun > 0) { m.stun -= dt; return; }
    if (m.add <= 0 && s.mobs.length < 40) { m.add = B.add; for (let i = 0; i < 6; i++) spawn(add[i % add.length], m.x + (R() * 2 - 1) * 3, m.z - 3 - R() * 4); emit('roar', { m }); }
    if (m.st === 'come') { m.z += m.vao * dt; if (m.z >= B.hien) { m.st = 'idle'; m.tm = B.gap * .3; } } // từ mép trên đi bộ vào, lọt vào tầm nhìn là đánh được
    else if (m.st === 'idle') { m.z = Math.max(m.z, Math.min(m.z + B.di * dt, B.hold)); m.x += sin(s.t * .7) * dt * .8; if (m.tm <= 0) { m.home = m.z; const mv = MV[m.n++ % MV.length]; if (mv === 'lao' && m.z < B.gan) m.tm = 1.5; /* còn xa thì cứ đi tiếp, không lao từ mép trên xuống */ else if (mv === 'goi') { m.tm = B.gap * .6; for (let i = 0; i < 5 && s.mobs.length < 50; i++) spawn(add[i % add.length], clamp(m.x + (i - 2) * 1.3, -W.half, W.half), m.z - 1 - R() * 2); emit('roar', { m }); } else if (mv === 'mua') { m.st = 'ban'; m.tm = 0; m.k = B.loat ?? 6; emit('aim', { m }); } else if (mv === 'donTho') { m.st = 'chui'; m.tm = B.chui ?? 1.8; m.under = true; m.gox = (R() * 2 - 1) * 2; emit('dig', { m }); } else if (mv === 'vong') { m.st = 'ring'; m.tm = B.ring; m.ring = { hp: B.ringHp, max: B.ringHp }; emit('ring', { m, t: B.ring }); } else { m.st = 'warn'; m.tm = B.warn; emit('warn', { x: m.x, z: m.z, t: B.warn }); } } }
    else if (m.st === 'ban') { if (m.tm <= 0) { m.tm = .42; m.k--; spit(m, B.banDmg, clamp(m.x + sin(m.k * 1.7) * 2.6, -3, 3)); if (m.k <= 0) { m.st = 'idle'; m.tm = B.gap; } } }
    else if (m.st === 'chui') { m.x += clamp(m.gox - m.x, -3 * dt, 3 * dt); if (m.tm <= 0) { m.under = false; m.st = 'idle'; m.tm = B.gap; emit('up', { m }); for (let i = 0; i < 4; i++) spawn(add[i % add.length], clamp(m.x + (i - 1.5) * 1.3, -W.half, W.half), m.z + 1.5); } }
    else if (m.st === 'warn') { if (m.tm <= 0) { m.st = 'dash'; emit('dash', { m }); } }
    else if (m.st === 'dash') { m.z += B.dash * dt; if (m.z >= G - 1.2) { gateHit(B.danhCong, m); m.st = 'back'; emit('slam', { m }); } }
    else if (m.st === 'back') { m.z -= 5 * dt; if (m.z <= m.home) { m.st = 'idle'; m.tm = B.gap; } }
    else if (m.st === 'ring') { if (m.ring.hp <= 0) { m.ring = null; m.stun = B.stun; m.st = 'idle'; m.tm = B.gap; emit('break', { m }); } else if (m.tm <= 0) { m.ring = null; m.st = 'idle'; m.tm = B.gap; gateHit(B.ringDmg, m); emit('slam', { m, ring: true }); } }
  }
  // Tâm ma: phóng kiếm về cổng như người chơi, chép kỹ năng của đội theo đúng cấp đang có. Đứng vào đường kiếm thì đỡ được.
  const phong = (m, n, lech, d) => { for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; s.foes.push({ id: ++id, x: m.x + o * .45, z: m.z + .8, tx: clamp(lech + o * 1.05, -3.3, 3.3), y: 1.3, v: TAM_MA.v * (.92 + R() * .16), n: d, m, kiem: true }); } emit('tamKiem', { m, n }); };
  const canh = k => spawn(k, (R() < .5 ? -1 : 1) * (2 + R() * (W.half - 2))); // bóng ma đi hai bên, không che bản sao
  function tamMaAI(m, dt) {
    const Q = TAM_MA; if (m.st === 'come') { m.z += m.vao * dt; if (m.z >= m.B.hold) { m.st = 'idle'; m.tm = 1; m.kn = Q.dau; m.ki = 0; } return; }
    if (s.set && (s.set.t -= dt) <= 0) { const q = s.set, do_ = Math.abs(s.x - q.x) < Q.chan * 1.4; s.set = null; emit('tamSet', { x: q.x, chan: do_ }); if (!do_) { gateHit(q.n, m); if (s.over) return; } }
    m.x += clamp(sin(s.t * .5) * 2.3 - m.x, -1.7 * dt, 1.7 * dt); if (m.stun > 0) { m.stun -= dt; return; } if (m.tre > s.t) return;
    if ((m.tm -= dt) <= 0) { m.tm = Q.nhip * (1 - .12 * m.gd); phong(m, Q.kiem[Math.max(1, s.lv.phan) - 1], (R() * 2 - 1) * 2.2, m.B.banDmg); }
    if ((m.kn -= dt) <= 0 && DOI.length) { m.kn = Q.kn; const kn = DOI[m.ki++ % DOI.length].kn, L = s.lv[kn], he = .7 + L * .1; emit('tamKn', { m, kn });
      if (kn === 'suong') s.te = s.t + Q.dong * he; else if (kn === 'loi') { s.set = { x: clamp(s.x + (R() < .5 ? -1 : 1) * (1.6 + R()), -3, 3), t: 1.3, n: Q.set * he * m.B.banDmg / Q.dmg }; emit('tamNgam', { x: s.set.x, t: 1.3 }); } else if (kn === 'chung' || kn === 'muc') m.giap = s.t + Q.chuong * he; else if (kn === 'hoi') { const tran = m.max * (m.gd ? m.moc[m.gd - 1] : 1); m.hp = Math.min(tran, m.hp + m.max * Q.hoi * he); } else if (kn === 'luan' || kn === 'cung' || kn === 'cam') phong(m, Q.vong, 0, m.B.banDmg); else for (let i = 0; i < Q.goi && s.mobs.length < 40; i++) spawn('bongma', (i - 1) * 2.8, m.z + 1); }
    if (wi >= C.waves.length && !due.length && (m.add = (m.add > 90 ? 0 : m.add) - dt) <= 0) { m.add = Q.cach; for (let i = 0; i < Q.con && s.mobs.length < 40; i++) canh('bongma'); }
  }
  // Đạn của quái bay thẳng về cổng, chuông vàng chặn được
  const spit = (m, n, x = m.x) => { s.foes.push({ id: ++id, x: m.x, z: m.z + .6, tx: x, y: (m.d.fly || 1), v: 8.5, n, m }); emit('spit', { m }); };
  // Tính nết riêng của từng loài. Trả về true nếu tự lo phần di chuyển.
  function habit(m, k, dt) {
    const h = m.d.hv; switch (h.ma) {
      case 'nhay': if (m.st === 'air') { m.p += dt * k / h.bay; m.z = Math.min(G, m.z + h.xa / h.bay * dt * k); m.y = sin(Math.min(1, m.p) * Math.PI) * 1.7; if (m.p >= 1 || m.z >= G) { m.st = ''; m.y = 0; m.tm = h.nghi; } } else if ((m.tm -= dt * k) <= 0) { m.st = 'air'; m.p = 0; } return true;
      case 'ban': if (m.z < G - h.tam) return false; if ((m.tm -= dt * k) <= 0) { m.tm = h.nhip; m.bite = s.t; spit(m, m.d.dmg); } return true;
      case 'an': if (m.hid && m.z > G - (h.gan ?? 7)) { m.hid = false; emit('seen', { m }); } return false;
      case 'donTho': if (!m.under && m.dig !== null && m.z > m.dig) { m.under = true; m.end = h.troi[0] + R() * (h.troi[1] - h.troi[0]); m.dig = null; emit('dig', { m }); } if (m.under) { m.z += m.d.spd * 1.5 * dt; if (m.z >= m.end || m.z > G - 3) { m.under = false; emit('up', { m }); } return true; } return false;
      case 'boNhao': if (m.done || m.z < G - h.tam) return false; if (m.st !== 'coil' && m.st !== 'air') { m.st = 'coil'; m.tm = h.lay ?? .7; } else if (m.st === 'coil') { if ((m.tm -= dt * k) <= 0) { m.st = 'air'; m.p = 0; m.z0 = m.z; } } else { m.p += dt * 2.6; m.z = m.z0 + (G - m.z0) * Math.min(1, m.p); m.y = sin(Math.min(1, m.p) * Math.PI) * 1.9; if (m.p >= 1) { m.st = ''; m.y = 0; m.done = true; gateHit(m.d.dmg / 4 * h.don, m); } } return true;
      case 'che': for (const e of s.mobs) if (e !== m && e.d.hv?.ma !== 'che' && !e.d.boss && hyp(e.x - m.x, e.z - m.z) < h.tam) e.che = s.t + .15; return false; // che cho cả đám quanh nó, hạ nó trước
      case 'no': if (m.z >= G - .3) { gateHit(m.d.dmg, m); emit('burstAt', { x: m.x, z: m.z }); m.hp = 0; m.gone = true; return true; } return false;
    } return false;
  }
  function castUlt(dt) {
    const c = s.cast, p = c.t; c.t += dt; const cut = x => p < x && c.t >= x;
    if (c.who === 'van') {
      if (cut(.95)) { emit('ultHit', { x: c.x, z: c.z }); c.r = 0; c.done = new Set(); near(c.x, c.z, 1.9, m => { hurt(m, C.ult.van.hit, 'ult'); push(m, 9); c.done.add(m.id); }); }
      if (c.t > .95) { c.r += 10.5 * dt; near(c.x, c.z, c.r, m => { if (!c.done.has(m.id)) { c.done.add(m.id); hurt(m, C.ult.van.wave, 'ult'); push(m, 10); } }); }
      if (c.t > 2.4) s.cast = null;
    } else { for (let i = 0; i < C.ult.lan.n; i++) if (cut(.9 + i * 1.8 / C.ult.lan.n)) { emit('petal', { x: c.x, z: c.z, i }); near(c.x, c.z, 3.8, m => { hurt(m, C.ult.lan.hit, 'ult'); chill(m, .4, 1.2); push(m, 6); }); } if (c.t > 3) s.cast = null; }
  }

  // ---- Kỹ năng của nhân vật phụ. Đòn thường và chiêu cuối cùng gọi các hàm này
  const mauHoi = () => (coNguoi.hoi?.mau || 100) * (DOI.find(d => d.kn === 'hoi')?.o || 1) / 100;
  const hoi = (v, khien) => { const n = v * mauHoi() * (s.gate < s.gateMax * SKILLS.hoi.nguy ? SKILLS.hoi.gap : 1), du = Math.max(0, s.gate + n - s.gateMax); emit('duocHoi', { n: n - du }); s.gate = Math.min(s.gateMax, s.gate + n); s.khien = Math.max(s.khien, Math.min(khien * mauHoi(), s.khien + du)); };
  const sen = (x, z, r, n, lv, k) => { const a = { x, z, r, n, t: -.45, lv, k }; s.arrays.push(a); emit('lotus', { a }); };
  /* thu: cột thứ mấy, từ 100 trở lên là cột của chiêu cuối */ const set = (m, jump, k, them, lv, thu) => { if (!alive(m)) return; const hit = [], pts = []; for (let i = 0; i <= jump && m; i++) { hit.push(m); pts.push([m.x, m.z, m.d.fly || .6]); let b = null, bd = SKILLS.loi.xa; for (const e of s.mobs) if (alive(e) && !hit.includes(e)) { const d = hyp(e.x - m.x, e.z - m.z); if (d < bd) bd = d, b = e; } m = b; } emit('bolt', { pts, lv, up: lv >= AWAKE, thu }); hit.forEach((e, i) => { if (!e.d.boss) cung(e, SKILLS.loi.choang); strike(e, k * luyThua(.8, i) + them); }); };
  // Chuông rơi `roi` giây rồi chụp xuống: nhốt quái bên trong, ngân từng hồi, hồi cuối hất chúng lùi ra
  const chup = (m, r, giam, vang, k, lv) => { const b = { id: ++id, x: clamp(m.x, -2.6, 2.6), z: m.z + (m.d.boss ? 0 : m.spd * SKILLS.chung.roi * .8), r, giam, vang, n: vang, k, lv, t: -SKILLS.chung.roi }; s.chuong.push(b); emit('bell', { b }); };
  function chuongTick(dt) { for (let i = s.chuong.length - 1; i >= 0; i--) { const b = s.chuong[i]; b.t += dt; if (b.t < 0) continue; const cach = b.giam / b.vang;
    if (b.n > 0 && b.t >= (b.vang - b.n) * cach) { const dau = b.n === b.vang; b.n--; emit('bellHit', { b, dau }); near(b.x, b.z, b.r, m => { if (dau) { if (m.d.boss) m.tre = Math.max(m.tre || 0, s.t + b.giam); else { cung(m, b.giam); m.kv = 0; } } hurt(m, b.k, 'chung'); }); if (s.over) return; }
    if (b.t >= b.giam) { s.chuong.splice(i, 1); emit('bellXong', { b }); near(b.x, b.z, b.r * 1.1, m => push(m, SKILLS.chung.day)); } } }
  // Ngự Kiếm: mỗi thanh một đường riêng. Bay ra, tự chọn một con bất kỳ mà lao tới, lướt qua rồi lượn vòng đổi con khác; hết giờ thì về chỗ người ngự kiếm nghỉ một lát rồi bay tiếp
  function nguKiem(dt) {
    const S = SKILLS.luan, n = at('luan', 'n'), di = at('luan', 'di'), d = DOI.find(d => d.kn === 'luan'), [hx, hz] = d ? C.team.pads[d.i] : [0, C.hero.z], k = suc('luan');
    while (s.ngu.length < n) s.ngu.push({ id: s.ngu.length, x: hx, z: hz, a: 0, st: 'nghi', t: s.ngu.length * .3, m: null, tm: 0, ph: R() * 6.28, hit: new Map() });
    for (const g of s.ngu) { g.t -= g.st === 'nghi' ? dt * (1 + DU.kn) : dt; const xong = g.t <= 0;
      if (g.st === 'nghi') { g.x = hx; g.z = hz; if (!xong || !s.mobs.some(free)) continue; g.st = 'bay'; g.t = at('luan', 'bay') * (.85 + R() * .3); g.a = (R() * 2 - 1) * .9; g.m = null; g.tm = .25; g.wx = g.x + (R() * 2 - 1) * 2; g.wz = -8; g.ph = R() * 6.28; continue; } // góc 0 là bay thẳng lên phía quái
      let tx, tz; if (g.st === 've') { tx = hx; tz = hz; if (hyp(tx - g.x, tz - g.z) < .9) { g.st = 'nghi'; g.t = S.nghi[0] + R() * (S.nghi[1] - S.nghi[0]); if (awake('luan')) g.t *= .4; g.hit.clear(); continue; } }
      else { if (xong) { g.st = 've'; g.t = 0; continue; }
        if ((g.tm -= dt) <= 0 || g.m && (!free(g.m) || hyp(g.m.x - g.x, g.m.z - g.z) < .5)) { const L = s.mobs.filter(m => free(m) && m.z > W.reach), gan = g.m; g.m = L.length ? L[Math.floor(R() * L.length)] : null; if (g.m === gan && L.length > 1) g.m = L[(L.indexOf(gan) + 1) % L.length]; g.tm = S.nham * (.7 + R() * .6); g.wx = (R() * 2 - 1) * 3.4; g.wz = -3 - R() * 13; }
        tx = g.m ? g.m.x : g.wx; tz = g.m ? g.m.z : g.wz; }
      let e = gocLech(tx - g.x, -(tz - g.z), g.a), lai = S.lai * (g.st === 've' ? 1.6 : 1); g.a += clamp(e * 4, -lai, lai) * dt; if (g.st === 'bay') g.a += sin(s.t * 2.1 + g.ph) * S.luon * dt;
      const v = di * (g.st === 've' ? 1.15 : 1); g.x += sin(g.a) * v * dt; g.z -= cos(g.a) * v * dt; if (Math.abs(g.x) > 4.6) { g.x = clamp(g.x, -4.6, 4.6); g.a += gocLech(-g.x, .4, g.a) * dt * 9; }
      near(g.x, g.z, S.cham, m => { if (s.t - (g.hit.get(m.id) ?? -9) > S.chem) { g.hit.set(m.id, s.t); hurt(m, k, 'luan'); } }); if (s.over) return; }
  }
  // Chiêu cuối của nhân vật phụ
  s.mua = [];
  const trongVung = (e, m) => e.z > W.reach && Math.abs(e.z - m.z) < CUOI.vung * (G - W.reach);
  function tungCuoi(d, i) {
    const Q = CUOI[d.kn], k = (Q.k || 0) * d.manh * (1 + C.team.cap * (s.lv[d.kn] - 1)), m = dense(Q.r || 3) || { x: 0, z: -6, d: {}, spd: 0 }; emit('cuoiPhu', { i, id: d.id, kn: d.kn, x: m.x, z: m.z });
    if (d.kn === 'chung') chup(m, Q.r, Q.giam, Q.vang, k, AWAKE);
    else if (d.kn === 'loi') s.mua.push({ t: .35, n: Q.n, k });
    else if (d.kn === 'lien') sen(clamp(m.x, -1, 1), m.z, Q.r, Q.hits, 5, k);
    else if (d.kn === 'luan') for (let j = 0; j < Q.so; j++) s.wheels.push({ id: ++id, x: clamp(m.x, -W.half * .3, W.half * .3), z: C.hero.z, v: Q.v, r: W.half * .7, lv: AWAKE, k, cho: .3 + j * Q.cach, hit: new Map() });
    else if (d.kn === 'suong') { for (const c of cum(Q.r, Q.cho)) emit('frost', { x: c.x, z: c.z, r: Q.r, up: true, lv: AWAKE }); for (const e of [...s.mobs]) if (alive(e) && !e.under && e.st !== 'come' && trongVung(e, m)) { chill(e, e.d.boss ? Q.slow * .5 : Q.slow, Q.giu); if (!e.d.boss) e.ice = Math.max(e.ice, Q.ice); hurt(e, k, 'suong'); if (s.over) return; } }
    else if (d.kn === 'hoi') { hoi(Q.v, Q.khien); for (const e of [...s.mobs]) if (alive(e) && e.z > G - 6) push(e, 10); }
    else knPhu.cuoi(d, m, k);
  }

  // Kiếm bay nối đuôi theo nét vẽ, không đuổi quái. Khép vòng thì quái bên trong đứng yên một lúc
  const CHINH = new Set(['kiem', 'bong', 'con', 'no', 've', 'ult', 'bang', 'lua']), knPhu = createKnPhu({ s, C, W, G, emit, near, cum, dense, hurt, push, cung, chill, alive, free, trongVung, at, suc, MANH, clamp, tiep: k => MANH[k] || 1, id: () => ++id, choCua: k => { const d = DOI.find(d => d.kn === k); return d ? C.team.pads[d.i] : [0, C.hero.z]; } });
  const thu = createThu({ s, W, G, emit, near, cum, hurt, push, cung, chill, alive, free, clamp }, C.thu);
  let choVe = 0; function netVe(dt) {
    if (s.y < 1) { s.y = Math.min(1, s.y + dt / VE.nap); choVe = 0; if (s.y >= 1) emit('kiemY'); } else if (s.auto && (choVe += dt) >= VE.mayCho) { choVe = VE.mayCho - .5; mayVe(); }
    for (let i = s.net.length - 1; i >= 0; i--) { const q = s.net[i]; q.t += dt; const he = VE.he * (1 + VE.the * s.picks) * (q.thang ? VE.nhanThang : 1);
      for (let k = 0; k < VE.kiem; k++) { const d = (q.t - k * VE.cach) * VE.nhanh / VE.buoc; if (d < 0 || d >= q.p.length) continue; const [x, z] = q.p[Math.floor(d)]; near(x, z, VE.rong, m => { const h = q.hit.get(m.id) || [], n = h.length; if (n < VE.toiDa && !h.includes(k)) { q.hit.set(m.id, [...h, k]); hurt(m, he, 've'); } }); if (s.over) return; }
      if (q.vong && !q.khep && q.t * VE.nhanh / VE.buoc >= q.p.length - 1) { q.khep = true; emit('khepVong', { v: q.vong }); for (const m of [...s.mobs]) if (alive(m) && !m.under && m.st !== 'come' && trong(q.vong, m.x, m.z)) { if (m.d.boss) m.tre = s.t + VE.giu; else chill(m, 1, VE.giu); hurt(m, VE.khep * (1 + VE.the * s.picks), 've'); if (s.over) return; } }
      if (q.t > q.p.length * VE.buoc / VE.nhanh + VE.kiem * VE.cach) s.net.splice(i, 1); }
  }
  // Nút Tự động bật mà người chơi chưa vẽ: thử chín góc cố định, lấy nét thẳng trúng nhiều quái nhất
  function mayVe() {
    let tot = null, nhieu = VE.mayCon - 1; for (let g = -4; g <= 4; g++) { const a = g * .1, dx = sin(a), dz = -cos(a), L = Math.min(21, g ? (VE.nua - (g > 0 ? s.x : -s.x)) / Math.abs(dx) : 21), hai = [[s.x + dx, C.hero.z + dz], [s.x + dx * L, C.hero.z + dz * L]], dinh = new Set(); let n = 0; for (const [x, z] of chia(hai)) near(x, z, VE.rong, m => { if (!dinh.has(m.id) && free(m)) { dinh.add(m.id); n += m.d.boss ? 6 : 1; } }); if (n > nhieu) nhieu = n, tot = hai; }
    if (tot) api.ve(tot, true);
  }

  // Pháp bảo: s.phep là lần ra tay đang diễn ra
  function baoTick(dt) {
    const p = s.phep; if (p) { p.t -= dt;
      if (p.ma === 'holo') near(p.x, p.z, p.r, m => { if (m.d.boss || m.under || m.d.ta) return; const v = Math.min(1, BA.hut * dt * (m.d.heavy ? .5 : 1)); m.x += (p.x - m.x) * v; m.z += (p.z - m.z) * v; chill(m, .85, .2); });
      if (p.t <= 0) { s.phep = null; emit('baoNo', { p }); near(p.x, p.z, p.ma === 'holo' ? p.r * .6 : p.r, m => { hurt(m, BA.k * BA.manh, 'bao'); if (BA.cham && !m.d.boss) chill(m, BA.cham, BA.giu); }); } return; }
    if (BA.ma === 'den' || (T.bao -= dt) > 0) return; const m = dense(BA.r); if (!m) return; T.bao = BA.every; s.phep = { ma: BA.ma, x: clamp(m.x, -2.4, 2.4), z: Math.max(W.reach, m.z - (BA.ma === 'holo' ? 1 : 0) + (BA.ma === 'an' && !m.d.boss ? m.spd * BA.tre * .7 : 0)), r: BA.r, t: BA.ma === 'holo' ? BA.giu : BA.tre }; emit('bao', { ma: BA.ma, p: s.phep });
  }

  function tick() {
    if (s.pick || s.over) return; if (KHO.length && !CHO.mo) { CHO.mo = 1; return level(false, true); } if (s.ruong > 0 && (s.ruongAi !== s.wave || wi >= C.waves.length)) { s.ruongAi = s.wave; return level(true); } // mỗi ải mở nhiều nhất một rương, dư thì để ải sau
    const dt = TICK; s.t += dt;
    // Sạch quái thì ải sau tới luôn; đang đánh trùm giữa màn thì ải sau chờ
    if (wi && wi < C.waves.length) { if (alive(s.boss) && !C.tamMa) lui -= dt; else if (!s.mobs.length && !due.length) { const con = C.waves[wi][0] - s.t - lui; if (con > 1) lui += con - 1; } }
    while (wi < C.waves.length && s.t + lui >= C.waves[wi][0]) { const w = C.waves[wi++], t0 = s.t; s.wave = wi; emit('wave', { n: wi, boss: w[1].some(q => C.mobs[q[0]].boss) }); for (const [k, n, gap, lag] of w[1]) for (let i = 0; i < n; i++) due.push([t0 + lag + i * gap, k]); }
    for (let i = due.length - 1; i >= 0; i--) if (s.t >= due[i][0] && s.mobs.length < C.dong) { C.tamMa && due[i][1] !== 'tamma' ? canh(due[i][1]) : spawn(due[i][1]); due.splice(i, 1); }
    // nhân vật tự lướt theo quái gần cổng nhất, trừ khi người chơi đang kéo
    steer -= dt; if (steer <= 0) { let m = target(); if (C.tamMa && s.auto) { let g = null; for (const f of s.foes) if (f.kiem && (!g || f.z > g.z)) g = f; const q = s.set ? s.set.x : g?.tx; if (q !== undefined) m = { x: q / .7 }; } s.x += clamp((m ? clamp(m.x * .7, -2.6, 2.6) : 0) - s.x, -2.2 * dt, 2.2 * dt); }
    if (C.ve) { netVe(dt); if (s.over) return; }
    s.ult = Math.min(1, s.ult + dt / C.ult.charge * (1 + DU.nap)); if (s.cast) castUlt(dt); else if (s.auto && s.ult >= 1) { let n = 0; for (const m of s.mobs) if (free(m) && m.z > -20) n += m.d.boss ? 6 : 1; if (n >= 5) api.ult(); }
    for (const m of s.mobs) { if (!alive(m)) continue;
      if (m.slowT > 0) m.slowT -= dt; if (m.ice > 0) m.ice -= dt; if (m.chay > 0) { m.chay -= dt; if ((m.chayT -= dt) <= 0) { m.chayT = KI.nhip; hurt(m, KI.lua * (C.phi || 1) * (PH.nhip ? 2.5 : 1), 'lua'); if (s.over) return; if (!alive(m)) continue; } } if (Math.abs(m.kv) > .05) { m.z = Math.max(W.spawn, m.z + m.kv * dt); m.kv *= exp(-dt * 4.5); }
      if (m.d.boss) { if (m.d.tamMa) tamMaAI(m, dt); else bossAI(m, m.tre > s.t ? dt * (1 - VE.trumCham) : dt); if (s.over) return; continue; }
      if (m.me > s.t) continue; /* bị mê hoặc: sim-thu.js lo phần di chuyển */ if (m.giu > 0) m.giu -= dt; const k = m.ice > 0 || m.giu > 0 ? 0 : m.slowT > 0 ? 1 - m.slow : 1; if (knPhu.chanLai(m, k, dt)) continue; if (m.d.hv && habit(m, k, dt)) { if (s.over) return; continue; } if (m.z < G) { m.z += m.spd * k * dt; const w = m.d.fly ? 1.5 : .35; m.x = clamp(m.x + cos(s.t * (m.d.fly ? 2.2 : 1) + m.ph) * w * k * dt, -W.half, W.half); }
      else { m.cd -= dt * k; if (m.cd <= 0) { m.cd = m.d.every; m.bite = s.t; gateHit(m.d.dmg, m); if (s.over) return; } } }
    // tách quái chồng lên nhau
    for (let i = 0; i < s.mobs.length; i++) for (let j = i + 1; j < s.mobs.length; j++) { const a = s.mobs[i], b = s.mobs[j], dx = b.x - a.x, dz = b.z - a.z, r = (a.d.r + b.d.r) * .8; if (Math.abs(dx) < r && Math.abs(dz) < r && !a.d.boss && !b.d.boss) { const p = (r - Math.abs(dx)) * dt * 1.5 * (dx < 0 ? -1 : 1); a.x = clamp(a.x - p, -W.half, W.half); b.x = clamp(b.x + p, -W.half, W.half); } }
    // đánh thường
    if (!(s.te > s.t)) cd -= dt * (s.cast && who === 'van' ? .4 : 1) * (1 + s.nhac); if (cd <= 0) { // mỗi nhịp phóng một đợt: chưa có Phân Quang thì một kiếm, có rồi thì đủ số kiếm của cấp đó
      const co = s.lv.phan > 0, so = co ? at('phan', 'n') : C.hero.kiem, them = awake('rate') ? 1 : 0, n = so + them, k = (so * (co ? at('phan', 'k') : C.hero.moi) + them * C.hero.them) / n * (C.phi || 1), M = []; for (let i = 0; i < n; i++) { const m = nham(); if (!m) break; m.due += don(m, k); M.push(m); }
      if (!M.length) cd = 0; else { cd += (PH.nhip || 1) / s.rate / (1 + (KI.nhanh || 0)); shotN += 1 + DU.kn; for (const m of M) m.due -= don(m, k); M.sort((a, b) => a.x - b.x); M.forEach((m, i) => shoot(m, k, { k: co ? 'bong' : 'kiem', bend: 0, i, sl: n })); // kiếm bên trái nhắm quái bên trái
        const ice = s.lv.suong && shotN % at('suong', 'nth') < 1 + DU.kn; if (ice) for (const m of cum(at('suong', 'r'), at('suong', 'cho'))) shoot(m, C.hero.bangKem, { k: 'bang', bend: 0 }); emit('shoot', { ice }); } }
    DOI.forEach((d, i) => { if ((d.nl += dt / C.team.mana * (1 + C.team.manaCap * (s.lv[d.kn] - 1)) * (1 + s.hop)) >= 1) { d.nl = 1; let n = 0; for (const m of s.mobs) if (free(m) && m.z > W.reach) n += m.d.boss ? 5 : 1; if (n >= CUOI.it || d.kn === 'hoi' && s.gate < s.gateMax * .5) { d.nl = 0; tungCuoi(d, i); } } if (s.over || (d.cd -= dt * (1 + s.nhac)) > 0) return; const m = nham(); if (!m) return; d.cd = C.team.nhip; const [x, z] = C.team.pads[i]; shoot(m, C.team.danh * (d.o || 1), { k: 'phu', x, z: z - .6, y: 2.2, bend: 2, i }); emit('phu', { i }); });
    for (let i = s.shots.length - 1; i >= 0; i--) { const p = s.shots[i]; p.age += dt; if (!alive(p.m) || p.m.under || p.m.me > s.t) { if (p.m.me > s.t) p.m.due = Math.max(0, p.m.due - p.n); p.m = target(); if (!p.m) { s.shots.splice(i, 1); emit('fade', { p }); continue; } p.n = don(p.m, p.he, p.k); p.m.due += p.n; }
      const dx = p.m.x - p.x, dz = p.m.z - p.z, d = hyp(dx, dz) || 1, v = p.v * dt * Math.min(1, .35 + p.age * 3), q = p.bend * exp(-p.age * 5) * dt * 3; p.px = p.x; p.pz = p.z; p.x += dx / d * Math.min(v, d) - dz / d * q; p.z += dz / d * Math.min(v, d) + dx / d * q;
      if (d < v + .35 || p.age > 3) { s.shots.splice(i, 1); p.m.due = Math.max(0, p.m.due - p.n); if (KIEM[p.k]) { trungKiem(p); if (s.over) return; } else hurt(p.m, p.he, p.k); if (p.k === 'bong' && awake('phan')) { const { x, z } = p.m; emit('boom', { x, z, r: PH.boom }); near(x, z, PH.boom, e => { if (e !== p.m) hurt(e, p.he * PH.lan, 'no'); }); }
      if (p.k === 'bang') { const r = at('suong', 'r'); emit('frost', { x: p.m.x, z: p.m.z, r, up: awake('suong') }); near(p.m.x, p.m.z, r, m => { chill(m, at('suong', 'slow'), SKILLS.suong.hold); if (at('suong', 'ice') && !m.d.boss) m.ice = at('suong', 'ice'); hurt(m, suc('suong'), 'suong'); }); } if (s.over) return; } }
    for (let i = s.foes.length - 1; i >= 0; i--) { const f = s.foes[i], d = G - f.z; f.z += f.v * dt; if (d > .1) f.x += (f.tx - f.x) * Math.min(1, f.v * dt / d); if (f.kiem && f.z >= G && Math.abs(f.x - s.x) < TAM_MA.chan) { s.foes.splice(i, 1); s.ult = Math.min(1, s.ult + TAM_MA.no); emit('chan', { x: f.x }); continue; } if (f.z >= G) { s.foes.splice(i, 1); gateHit(f.n, f); if (s.over) return; } }
    // bí kíp. dk: thời gian hồi kỹ năng của người phụ, nhanh hơn khi có lương duyên của người đánh đàn
    const dk = dt * (1 + DU.kn); knPhu.tick(dt, dk); if (s.over) return; thu.tick(dt); if (s.over) return;
    const L1 = s.lv.lien, L2 = s.lv.loi, L3 = s.lv.luan;
    if (L1 && (T.lien -= dk) <= 0) { const r = at('lien', 'r'), L = cum(r, at('lien', 'hoa')); if (L.length) { T.lien = at('lien', 'every'); for (const m of L) sen(m.x, m.z + (m.d.boss ? 0 : m.spd * .6), r, at('lien', 'hits'), L1, suc('lien')); } }
    for (let i = s.arrays.length - 1; i >= 0; i--) { const a = s.arrays[i]; a.t += dt; if (a.t >= .4) { a.t = 0; a.n--; emit('lotusHit', { a }); near(a.x, a.z, a.r, m => hurt(m, a.k, 'lien')); if (a.n <= 0) { s.arrays.splice(i, 1); if (a.lv >= AWAKE) { emit('bloom', { a }); near(a.x, a.z, a.r * 1.25, m => { hurt(m, SKILLS.lien.bloom * (MANH.lien || 1), 'lien'); push(m, 6); }); } } if (s.over) return; } }
    if (L2 && (T.loi -= dk) <= 0) { const L = cum(1.2, at('loi', 'tia')); if (L.length) { T.loi = at('loi', 'every'); const up = awake('loi'); /* thiếu đám thì các cột còn lại đánh tiếp vào đám đầu */ for (let i = 0; i < at('loi', 'tia'); i++) { set(L[i % L.length], at('loi', 'jump'), suc('loi') * (i < L.length ? 1 : .6), up ? SKILLS.loi.pillar * (MANH.loi || 1) : 0, L2, i); if (s.over) return; } } }
    if (L3) { nguKiem(dt); if (s.over) return; }
    if (s.lv.chung && (T.chung -= dk) <= 0) { const r = at('chung', 'r'), L = cum(r, at('chung', 'qua')); if (L.length) { T.chung = at('chung', 'every'); for (const m of L) chup(m, r, at('chung', 'giam'), at('chung', 'vang'), suc('chung'), s.lv.chung); } }
    chuongTick(dt); if (s.over) return;
    for (let i = s.wheels.length - 1; i >= 0; i--) { const w = s.wheels[i]; if ((w.cho -= dt) > 0) continue; w.z += w.v * dt; near(w.x, w.z, w.r, m => { if (!w.hit.has(m.id)) { w.hit.set(m.id, 1); hurt(m, w.k, 'luan'); push(m, CUOI.luan.day); } }); if (w.z < -22) s.wheels.splice(i, 1); if (s.over) return; }
    for (let i = s.mua.length - 1; i >= 0; i--) { const q = s.mua[i]; if ((q.t -= dt) > 0) continue; q.t += CUOI.loi.dai / CUOI.loi.n; const L = s.mobs.filter(free); if (L.length) set(L[Math.floor(R() * L.length)], CUOI.loi.jump, q.k, 0, 5, 100 + q.n); if (--q.n <= 0) s.mua.splice(i, 1); if (s.over) return; }
    if (BA) { baoTick(dt); if (s.over) return; }
    // Hồi Xuân: hồi theo máu của chính người hồi, phần dư thành khiên. Lương duyên của người hồi thì hồi từng chút một
    if (DU.hoi) s.gate = Math.min(s.gateMax, s.gate + DU.hoi * coNguoi.hoi.mau * dt);
    if (s.lv.hoi && (T.hoi -= dk) <= 0) { T.hoi = at('hoi', 'every'); hoi(at('hoi', 'v'), at('hoi', 'khien')); emit('hoi', { up: awake('hoi') });
      const r = at('hoi', 'r'); for (const m of cum(r, at('hoi', 're'))) { const { x, z } = m; const L = []; emit('re', { x, z, r, t: at('hoi', 'giam'), lv: s.lv.hoi, L }); near(x, z, r, e => { L.push(e); if (!e.d.boss) cung(e, at('hoi', 'giam')); hurt(e, suc('hoi'), 'hoi'); }); if (s.over) return; } }
    if (s.mobs.some(m => m.hp <= 0)) s.mobs = s.mobs.filter(m => m.hp > 0);
    if (!C.hasBoss && wi >= C.waves.length && !due.length && !s.mobs.length) end(true); // màn không có trùm: hết quái là thắng
  }
  s.total = TOTAL; const api = { s, tick, drain: () => ev.splice(0), move(x) { s.x = clamp(x, -3.2, 3.2); steer = 2.5; }, setAuto(on) { s.auto = on; },
    ult() { if (s.ult < 1 || s.cast || s.pick || s.over) return false; const m = dense(3); if (!m) return false; s.ult = 0; s.cast = { who, t: 0, x: clamp(m.x, -2.4, 2.4), z: Math.min(m.z + (m.d.boss ? 0 : 1), -5), r: 0 }; emit('ult', { who, x: s.cast.x, z: s.cast.z }); return true; },
    // Vẽ đường kiếm: diem là các điểm [x, z] trên mặt sân, chạy ở bước lúc nhấc tay. Nét quá ngắn thì không mất kiếm ý
    ve(diem, may = false) { if (!C.ve || s.y < 1 || s.pick || s.over) return false; const n = docNet(diem); if (!n) return false; s.y = 0; choVe = 0; s.net.push({ id: ++id, t: 0, p: [...chia([[s.x, C.hero.z], n.tay[0]]), ...n.tay], vong: n.vong, thang: n.thang, khep: false, hit: new Map() }); emit('net', { may, vong: !!n.vong, thang: n.thang }); return true; },
    // Đổi ba thẻ đang mời. qc: lượt đổi nhờ xem quảng cáo
    hoiSinh(mau) { if (!s.over || s.win || s.hs) return false; s.over = false; s.hs = true; s.gate = s.gateMax * mau; for (const e of [...s.mobs]) push(e, 16); emit('hoiSinh'); return true; }, // cổng vỡ rồi dựng lại một phần máu, mỗi trận một lần
    doiThe(qc = false) { const k = qc ? 'doiQC' : 'doi'; if (!s.pick || s.over || s[k] <= 0) return false; s[k]--; s.pick = boc(s.pick); emit('doiThe', { qc }); return true; },
    // Khép đội: không mời thêm người mới nữa, thẻ dồn cho những người đang ra trận và họ mạnh thêm theo số chỗ để trống. Khép rồi thì không mở lại
    khepDoi() { if (s.over || s.khep || DOI.length < PICKS.itNhat || DOI.length >= C.team.pads.length) return false; s.khep = true; s.hop = C.team.khep * (C.team.pads.length - DOI.length); for (const d of DOI) MANH[d.kn] = d.manh *= 1 + s.hop; emit('khepDoi', { n: DOI.length, hop: s.hop }); if (s.pick?.some(k => coNguoi[k] && !MANH[k])) s.pick = s.pick.flatMap(k => coNguoi[k] && !MANH[k] ? boc(s.pick).slice(0, 1) : [k]).filter((k, i, a) => a.indexOf(k) === i); return true; },
    choose(i) { const k = s.pick?.[i]; if (!k) return; CHO.dau = 1; for (const q of s.pick) if (q !== k && moiDuoc(q)) CHO[q] = (CHO[q] || 0) + 1; s.pick = null; const moi = !!SKILLS[k] && moiDuoc(k); if (moi) raTran(coNguoi[k]); if (SKILLS[k]) s.lv[k]++; else if (HIEU[k]) s.hu[k]++; else s.gate = Math.min(s.gateMax, s.gate + BOONS.heal.v); chiSo(); emit('chose', { key: k, up: !!SKILLS[k] && awake(k), moi }); if (s.exp >= s.need && s.capAi !== s.wave && s.lvl <= (C.lenCap ?? TOTAL)) level(); } };
  return api;
}
