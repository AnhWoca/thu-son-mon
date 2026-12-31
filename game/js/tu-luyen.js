// Tu luyện và nâng cấp. Đột phá cần đầy hai thanh: tu vi tự tích, kể cả lúc vắng mặt; căn cơ chỉ có khi đánh trận. Vàng đánh trận dùng để nâng cấp.
import { LUAT, TU, UPS, LUC, power, upCost, tranUp } from './so-lieu.js';
import { doiTran } from './nhan-vat.js';
import { CFG } from './tran-so-lieu.js';
import { CLOCK } from './luu.js';
import { t, loc } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
export const fmt = n => n < 1e4 ? Math.floor(n).toLocaleString(loc()) : (Math.floor(n / (n < 1e6 ? 100 : 1e5)) / 10).toLocaleString(loc(), { maximumFractionDigits: 1 }) + (n < 1e6 ? 'K' : 'M');
export const title = s => { const b = LUAT.bac[s], c = t('canh.' + b.canh); return b.canh ? t('tu.tieudeky', c, t('ky.' + b.thu)) : t('tu.tieude', c, b.thu + 1); };
// Gộp công, độ bền cổng, người mang theo (theo cấp chỗ đứng) và cấp phi kiếm, pháp bảo
export const lucChien = s => { const p = power(s.tu), o = p.o.reduce((a, b) => a + b, 0) / p.o.length; return Math.round(CFG.hero.atk * p.atk * LUC.cong + CFG.gate.hp * p.gate * LUC.cua + doiTran(s.doi, s.sao).reduce((a, d) => a + d.manh, 0) * LUC.nguoi * o + (s.tu.up.phi + s.tu.up.bao) * LUC.mon); };
const tenNang = k => k[0] === 'o' ? t('doi.o', k[1]) : t('tu.' + k);
export const nhanNang = (k, lv) => t('tu.nang', tenNang(k), fmt(upCost(lv, k)));
// Mua một cấp bằng vàng, dùng chung cho màn tu luyện và màn đội. Trả về true khi mua được.
export function nangCap(app, k) {
  const save = app.save, g = save.s.tu, lv = g.up[k], c = upCost(lv, k); if (lv >= tranUp(k, g.step)) return app.toast(t(k === 'tam' && lv >= LUAT.tamToiDa ? 'tu.tamhet' : 'tu.tran', lv)); if (!save.has('vang', c)) return app.toast(t('tu.thieu', fmt(c - save.s.wallet.vang)));
  g.up[k]++; save.spend('vang', c, 'nang-' + k); ghiSuKien('nang_cap', { loai: k, bac: g.up[k] }); app.snd.play('tower'); return true;
}
export function createTu(app, on) {
  const save = app.save, G = () => save.s.tu, $ = s => document.querySelector('#p-tu ' + s), rate = () => LUAT.tocDo(G().step, G().up.tam), need = () => LUAT.canTuVi(G().step), full = () => G().xp >= need() * (1 - 1e-9), du = () => LUAT.du(G()), end = () => G().step >= LUAT.cuoi && du(), realm = () => LUAT.bac[G().step].canh, lon = () => LUAT.bac[G().step + 1]?.canh > realm(); // bậc sau là cảnh giới mới thì phải thắng tâm ma
  $('.ups').innerHTML = UPS.map(u => `<button data-u="${u.k}"><svg viewBox="0 0 24 24" aria-hidden="true">${u.icon}</svg><b>${t('tu.' + u.k)} <i></i></b><span></span><em class="vang"></em></button>`).join('');
  const set = (el, v) => { if (el.textContent !== v) el.textContent = v; }; let state = '', acc = 0, qua = -1;
  // Bù thời gian vắng mặt, trả về số tu vi vừa tích
  const catchUp = () => { const g = G(), gone = Math.max(0, (CLOCK.now() - g.at) / 1000), them = LUAT.veLai(g, gone); g.at = CLOCK.now(); return gone > 60 ? them : 0; };
  function draw() {
    const g = G(), n = need(), left = (n - g.xp) / rate(); set($('.xp'), `${fmt(g.xp)} / ${fmt(n)}`); set($('.rate'), full() ? t('tu.day') : left > 172800 ? t('tu.ngay', Math.round(left / 86400)) : left > 5400 ? t('tu.gio', Math.round(left / 3600)) : left > 90 ? t('tu.phut', Math.round(left / 60)) : t('tu.giay', Math.ceil(left))); $('.fill').style.transform = `scaleX(${g.xp / n})`; const cc = LUAT.canCanCo(g.step); set($('.cc'), t('tu.ccso', Math.floor(g.cc / 60 + 1e-6), Math.round(cc / 60))); $('.track.co .fill').style.transform = `scaleX(${g.cc / cc})`; if (qua !== g.step) { qua = g.step; $('.qua').innerHTML = end() || !LUAT.bac[g.step + 1] ? '' : t('tu.qua', `<i class="xu lt">${TU.gift(g.step + 1)}</i>`); } set($('h2'), title(g.step));
    for (const u of UPS) { const b = $(`[data-u=${u.k}]`), lv = g.up[u.k], c = upCost(lv); set(b.querySelector('i'), lv ? `+${lv}` : ''); set(b.querySelector('span'), t(`tu.${u.k}.d`, Math.min(lv, u.k === 'tam' ? LUAT.tamToiDa : lv) * u.moi)); set(b.querySelector('em'), fmt(c)); b.classList.toggle('poor', !save.has('vang', c) || lv >= tranUp(u.k, g.step)); b.setAttribute('aria-label', nhanNang(u.k, lv)); }
    const s = end() ? 'end' : du() ? lon() ? 'tamma' : 'up' : !full() && LUAT.conVan(g, CLOCK.day()) ? 'go' : g.cc < cc ? 'danh' : 'cho'; if (s !== state) { state = s; const m = $('.big'); m.textContent = t('tu.' + s); m.dataset.s = s; $('#tam-thu').hidden = s === 'tamma' || s === 'end'; m.disabled = s === 'end' || s === 'cho'; }
  }
  $('.ups').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (nangCap(app, b.dataset.u)) { on.pulse(); on.change(); draw(); } };
  const tap = () => { if (full()) return; if (!LUAT.conVan(G(), CLOCK.day())) return app.toast(t('tu.vanhet')); LUAT.vanCong(G(), CLOCK.day()); on.pulse(); app.snd.play('tap'); draw(); };
  $('.big').onclick = () => { const g = G(); if (state === 'danh') return app.go('sanh'); if (!du()) return tap(); if (lon()) return app.vaoTamMa(true); dotPha(); hoan?.(); hoan = null; };
  // Lên bậc và phát thưởng. Hình đột phá để dành trong hoan, vì sau trận tâm ma thì phải về màn tu luyện mới thấy được. Trả về tên bậc mới.
  let hoan = null; const dotPha = () => { const g = G(), old = realm(); if (!LUAT.dotPha(g)) return ''; save.give(`bac-${g.step}`, { lt: TU.gift(g.step) }, 'dot-pha'); ghiSuKien('nang_cap', { loai: 'canh-gioi', bac: g.step }); on.change(); draw(); const lonHon = realm() > old, ten = title(g.step), lt = TU.gift(g.step); hoan = () => on.burst(lonHon, ten, lt); return title(g.step); };
  $('#tam-thu').onclick = () => { app.snd.play('tap'); app.vaoTamMa(false); }; app.xongTamMa = () => { hoan?.(); hoan = null; };
  const tick = dt => { const g = G(); LUAT.tich(g, dt); g.at = CLOCK.now(); if ((acc += dt) > 5) { acc = 0; save.keep(); } if (app.scr === 'tu') draw(); };
  save.onChange(draw); draw(); return { dotPha, tick, tap, draw, catchUp, full, title: () => title(G().step), realm, fill: () => G().xp / need(), danh: giay => LUAT.danh(G(), giay) };
}
