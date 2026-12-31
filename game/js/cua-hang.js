// Cửa hàng, bảng hết năng lượng và màn quảng cáo giả. Quảng cáo chỉ mở khi người chơi bấm; bỏ giữa chừng thì không mất lượt.
// Tiên ngọc và gói nạp chưa mở, chưa có giá: chỉ hiện một dòng nói rõ là chưa mở.
import { ADS, ENERGY, SHOP } from './so-lieu.js';
import { CLOCK } from './luu.js';
import { hoiNl, choNl, giaTran, tieuNl, conQC, tinhQC, giaNl, conDoi } from './tien-ich.js';
import { fmt } from './tu-luyen.js';
import { t } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
const $ = s => document.querySelector(s), SET = '<svg class="set" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L5 13.500h5L9 22l9-12h-5.500z"/></svg>', PHIM = '<svg class="phim" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.500" y="5" width="19" height="14" rx="3"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>';
const phutGiay = g => { g = Math.max(0, Math.ceil(g)); return `${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}`; }, CHO_QC = 5;
export { SET, PHIM, phutGiay };
export function createCuaHang(app) {
  const ti = () => app.save.s.ti, day = () => CLOCK.day(), now = () => CLOCK.now(), F = app.flags; let dem = 0, xongQC = null, hoiLai = 0, muonVao = null;
  const con = k => F.quangCao ? conQC(ti(), day(), k) : 0;
  // Quảng cáo giả: đếm vài giây rồi mới cho nhận. Trả về true khi đã xem hết. Bản app chỉ thay ruột của hàm này bằng quảng cáo thật.
  const xem = (k, thuong) => new Promise(ok => {
    if (con(k) < 1 || xongQC) return ok(false); let n = CHO_QC; const p = $('#p-qc'), nut = $('#qc-nhan'), ve = () => { $('#qc-ta').textContent = n > 0 ? t('qc.ta', n) : t('qc.xong'); nut.disabled = n > 0; }; $('#qc-thuong').textContent = thuong; ve(); p.hidden = false; ghiSuKien('xem_quang_cao', { cho: k, ket_qua: 'mo' });
    clearInterval(dem); dem = setInterval(() => { n--; ve(); if (n <= 0) clearInterval(dem); }, 1000);
    xongQC = duoc => { clearInterval(dem); xongQC = null; p.hidden = true; duoc = duoc && tinhQC(ti(), day(), k); app.save.keep(); ghiSuKien('xem_quang_cao', { cho: k, ket_qua: duoc ? 'het' : 'bo' }); ok(duoc); };
  });
  $('#qc-nhan').onclick = () => xongQC?.(true); $('#qc-bo').onclick = () => { app.snd.play('tap'); xongQC?.(false); };
  const ma = k => `doi-${k}-${now().toString(36)}-${Math.random() * 1e6 | 0}`, phat = (k, do_, vi) => { app.save.give(ma(k), do_, vi); app.snd.play('chose'); ve(); veNut(); };
  // Từng món đổi được. con: còn mấy lượt, gia: linh thạch phải trả, qc: chỗ xem quảng cáo
  const MON = {
    phieu: { nhom: 'doi', co: () => F.gacha, con: () => conDoi(ti(), day()), gia: () => SHOP.phieu.lt, tra: { phieu: 1 }, lay() { ti().tuan.doi++; } },
    nl: { nhom: 'doi', co: () => app.coNl, con: () => SHOP.nl.gia.length - ti().ngay.mua, gia: () => giaNl(ti(), day()), tra: { nl: SHOP.nl.cong }, lay() { ti().ngay.mua++; } },
    qcPhieu: { nhom: 'xem', co: () => F.quangCao && F.gacha, qc: 'phieu', tra: { phieu: ADS.phieu.cong } },
    qcNhanh: { nhom: 'xem', co: () => F.quangCao && F.tocDo3, qc: 'tocDo3', tra: { nhanh: ADS.tocDo3.phut * 60 } },
    qcNl: { nhom: 'xem', co: () => F.quangCao && app.coNl, qc: 'nangLuong', tra: { nl: ADS.nangLuong.cong } }
  };
  const so = k => MON[k].qc ? con(MON[k].qc) : MON[k].con(), duoc = k => so(k) > 0 && (MON[k].qc || app.save.has('lt', MON[k].gia()));
  const ten = k => t('ch.' + k, k === 'qcNhanh' ? ADS.tocDo3.phut : fmt(Object.values(MON[k].tra)[0]));
  async function lay(k) {
    const M = MON[k]; if (so(k) < 1) return false; if (M.qc) { if (!await xem(M.qc, ten(k))) return false; } else { const g = M.gia(); if (!app.save.has('lt', g)) { app.toast(t('ch.thieu', g - app.save.s.wallet.lt)); return false; } M.lay(); app.save.spend('lt', g, 'cua-hang-' + k); }
    hoiNl(ti(), now()); phat(k, M.tra, 'cua-hang-' + k); ghiSuKien('doi_cua_hang', { mon: k }); app.toast(t('ch.nhan', ten(k))); return true;
  }
  const hang = k => { const n = so(k), M = MON[k]; return `<div class="viec${n ? '' : ' xong'}"><b>${ten(k)}</b><small>${n ? t(k === 'phieu' ? 'ch.contuan' : 'ch.conngay', n) : t(k === 'phieu' ? 'ch.hettuan' : 'ch.hetngay')}${k === 'qcNhanh' && ti().nhanh > 0 ? ' ' + t('ch.nhanhcon', phutGiay(ti().nhanh)) : ''}</small><button data-lay="${k}" class="${n && !duoc(k) ? 'thieu' : ''}" ${n ? '' : 'disabled'}>${M.qc ? PHIM + t('ch.xem') : `<i class="xu lt">${fmt(M.gia() || SHOP.nl.gia.at(-1))}</i>`}</button></div>`; };
  const ve = () => {
    if (!$('#p-ch').hidden) $('#p-ch .cuon').innerHTML = `<p class="vi"><i class="xu lt">${fmt(app.save.s.wallet.lt)}</i><i class="xu phieu">${fmt(app.save.s.wallet.phieu)}</i></p>` + ['doi', 'xem'].map(n => { const L = Object.keys(MON).filter(k => MON[k].nhom === n && MON[k].co()); return L.length ? `<h3>${t('ch.nhom.' + n)}</h3>${L.map(hang).join('')}` : ''; }).join('') + `<h3>${t('ch.nhom.ngoc')}</h3><p>${t('ch.ngoc')}</p>`;
    if (!$('#p-nl').hidden) { const n = hoiNl(ti(), now()), can = ENERGY.tran, cho = choNl(ti(), now()); $('#nl-so').innerHTML = `${SET}${n}/${ENERGY.max}`; $('#nl-cho').textContent = n >= can ? t('nl.du') : t('nl.cho', can, phutGiay(cho)); $('#nl-ds').innerHTML = ['qcNl', 'nl'].filter(k => MON[k].co()).map(hang).join(''); $('#nl-vao').hidden = n < can || !muonVao; }
  };
  const bam = e => { const k = e.target.closest('[data-lay]')?.dataset.lay; if (k) { app.snd.start(); app.snd.play('tap'); lay(k); } }; $('#p-ch .cuon').onclick = bam; $('#nl-ds').onclick = bam;
  // Con số năng lượng trên nút Vào trận
  const veNut = m => { if (m) veNut.m = m; const g = app.coNl && veNut.m ? giaTran(veNut.m) : 0, e = $('#vao-nl'); e.hidden = !g; if (g) e.innerHTML = `${SET}${g} <small>${t('nl.dang', hoiNl(ti(), now()), ENERGY.max)}</small>`; };
  const dongNl = () => { $('#p-nl').hidden = true; clearInterval(hoiLai); muonVao = null; }, moNl = vao => { muonVao = vao; $('#p-nl').hidden = false; ve(); clearInterval(hoiLai); hoiLai = setInterval(ve, 1000); };
  $('#nl-dong').onclick = () => { app.snd.play('tap'); dongNl(); }; $('#nl-vao').onclick = () => { const f = muonVao; dongNl(); f?.(); };
  // Trả năng lượng cho một trận. Không đủ thì mở bảng ba cách: chờ, xem quảng cáo, dùng linh thạch.
  const traTran = (m, vao) => { const g = app.coNl ? giaTran(m) : 0; if (!g) return true; if (tieuNl(ti(), now(), g)) { app.save.keep(); veNut(); return true; } moNl(vao); return false; };
  document.querySelectorAll('[data-ch]').forEach(b => b.addEventListener('click', () => { app.snd.start(); app.snd.play('tap'); $('#p-vi').hidden = true; $('#p-ch').hidden = false; ve(); $('#p-ch .cuon').scrollTop = 0; })); $('#ch-dong').onclick = () => { app.snd.play('tap'); $('#p-ch').hidden = true; };
  document.querySelectorAll('[data-ch]').forEach(b => b.hidden = !F.cuaHang);
  return { xem, con, lay, traTran, veNut, ve };
}
