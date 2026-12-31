// Bảng người mang theo: tối đa sáu người, vào trận dần qua thẻ, nhiều nhất bốn người ra trận. Mỗi người mang đúng một kỹ năng và một lương duyên.
import { NHAN_VAT, HANG, MANG_MAX, SAO_NV, doiTran } from './nhan-vat.js';
import { ART, UPS_O, upCost, tranUp } from './so-lieu.js';
import { nangCap, nhanNang, fmt } from './tu-luyen.js';
import { coMon, saoHinh } from './hinh-mon.js';
import { t } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
const $ = s => document.querySelector(s);
export const anhNV = id => `./tranh/nhan-vat/${id}.webp`;
const O_DOI = UPS_O.filter(u => u.k[0] === 'o'); // cấp phi kiếm và pháp bảo nằm ở màn Nhân vật
const sao = n => saoHinh(n, SAO_NV.max), THU_TU = Object.keys(NHAN_VAT).map((id, i) => [id, Object.keys(HANG).indexOf(NHAN_VAT[id].hang), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(q => q[0]); // bậc cao xếp trước
export function createDoi(app) {
  let xem = THU_TU[0], loc = '', bang = 'ds'; const S = () => app.save.s, nangDuoc = id => { const s = S(), c = SAO_NV.can[(s.sao[id] || 1) - 1]; return coMon(app, id) && !!c && (s.manh[id] || 0) >= c; }, coNang = () => THU_TU.some(nangDuoc);
  const xep = () => { const s = S(), hang = id => s.doi.includes(id) ? 0 : coMon(app, id) ? 1 : 2; return THU_TU.filter(id => !loc || NHAN_VAT[id].hang === loc).sort((a, b) => hang(a) - hang(b)); };
  // Một thẻ người: bậc ở góc, hình, tên, sao; người đang mang theo có nhãn riêng
  const the = id => { const s = S(), q = NHAN_VAT[id], co = coMon(app, id), ra = s.doi.includes(id); return `<button data-nv="${id}" class="the${co ? '' : ' chua'}${nangDuoc(id) ? ' len' : ''}" style="--h:${HANG[q.hang].mau}" aria-label="${t('doi.the', t('nhanvat.' + id), t('hang.' + q.hang))}"><i>${t('hang.' + q.hang)}</i><img src="${anhNV(id)}" alt="">${ra ? `<u>${t('doi.mang')}</u>` : co ? '' : `<u>${t(app.flags.gacha ? 'doi.chua' : 'doi.thu')}</u>`}<b>${t('nhanvat.' + id)}</b><s>${sao(s.sao[id] || 1)}</s></button>`; };
  const ve = () => {
    const s = S(); document.body.dataset.dt = bang; document.querySelectorAll('[data-dtab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dtab === bang)); $('#doi-ds').hidden = bang !== 'ds'; $('#doi-hinh').hidden = bang !== 'hinh';
    $('#doi-dem').textContent = bang === 'ds' ? t('doi.co', THU_TU.filter(id => coMon(app, id)).length, THU_TU.length) : t('doi.dem', s.doi.length, MANG_MAX);
    $('#doi-ds').innerHTML = xep().map(the).join(''); $('#doi-loc').innerHTML = ['', ...Object.keys(HANG)].map(h => `<button data-loc="${h}" style="--h:${HANG[h]?.mau || '#e0a02e'}" aria-pressed="${h === loc}">${t(h ? 'hang.' + h : 'doi.tatca')}</button>`).join('');
    $('#doi-mang').innerHTML = Array.from({ length: MANG_MAX }, (_, i) => s.doi[i] ? the(s.doi[i]) : `<button class="trong" data-them aria-label="${t('doi.them')}">+</button>`).join(''); veO(); if (!$('#p-ct').hidden) veCt();
  };
  // Trang chi tiết một người: kỹ năng, lương duyên, mảnh và sao
  const veCt = () => {
    const s = S(), n = NHAN_VAT[xem], ra = s.doi.includes(xem), co = coMon(app, xem), d = doiTran([xem], s.sao)[0], [k, v] = Object.entries(d.duyen)[0], c = SAO_NV.can[d.sao - 1], m = s.manh[xem] || 0, e = $('#p-ct'); e.style.setProperty('--h', HANG[n.hang].mau); e.classList.toggle('chua', !co);
    $('#doi-ten').textContent = t('nhanvat.' + xem); $('#doi-bac').textContent = t('hang.' + n.hang); $('#doi-sao').innerHTML = sao(d.sao); $('#ct-anh').src = anhNV(xem); e.querySelector('.ky img').src = ART[n.kn]; $('#doi-kn').textContent = t('doi.kn', t(n.kn + '.name')); $('#doi-ta').textContent = t(`nhanvat.${xem}.ta`);
    $('#doi-duyen').textContent = t('duyen.' + k, (Math.round(v * (k === 'hoi' ? d.mau : 100) * 100) / 100).toLocaleString('vi')); $('#doi-suc').textContent = t('doi.suc', Math.round(d.manh * 100));
    $('#doi-manh').textContent = c ? t('doi.manh', m, c) : t('doi.manhdu'); e.querySelector('.manh .fill').style.transform = `scaleX(${c ? Math.min(1, m / c) : 1})`; const b = $('#doi-nang'); b.hidden = !c; b.disabled = m < c || !co; $('#doi-nut').textContent = t(ra ? 'doi.nghi' : co ? 'doi.ra' : 'doi.moi'); $('#doi-nut').className = ra ? 'xanh' : 'vien';
  };
  const mo = id => { xem = id; app.snd.play('tap'); $('#p-ct').hidden = false; veCt(); }, sang = n => { const L = xep(), i = L.indexOf(xem); mo(L[(i + n + L.length) % L.length]); };
  // Bốn chỗ đứng trong trận. Cấp nằm ở chỗ nên đổi người không mất cấp.
  const veO = () => { const s = S(); $('#doi-o').innerHTML = O_DOI.map((u, i) => { const lv = s.tu.up[u.k], du = app.save.has('vang', upCost(lv, u.k)) && lv < tranUp(u.k, s.tu.step); return `<button data-o="${u.k}" class="${du ? '' : 'poor'}" aria-label="${nhanNang(u.k, lv)}"><b>${t('doi.o', i + 1)}${lv ? ` <i>+${lv}</i>` : ''}</b><span>${t('tu.kiem.d', lv * u.moi)}</span><em class="vang">${fmt(upCost(lv, u.k))}</em></button>`; }).join(''); };
  $('#doi-o').onclick = e => { const b = e.target.closest('[data-o]'); if (b && nangCap(app, b.dataset.o)) veO(); };
  for (const q of ['#doi-ds', '#doi-mang']) $(q).onclick = e => { const b = e.target.closest('[data-nv]'); if (b) return mo(b.dataset.nv); if (e.target.closest('[data-them]')) { app.snd.play('tap'); bang = 'ds'; ve(); } };
  document.querySelectorAll('[data-dtab]').forEach(b => b.onclick = () => { bang = b.dataset.dtab; app.snd.play('tap'); ve(); }); $('#doi-loc').onclick = e => { const b = e.target.closest('[data-loc]'); if (!b) return; loc = b.dataset.loc; app.snd.play('tap'); ve(); $('#doi-ds').scrollTop = 0; };
  $('#ct-l').onclick = () => sang(-1); $('#ct-r').onclick = () => sang(1); $('#ct-dong').onclick = () => { app.snd.play('tap'); $('#p-ct').hidden = true; ve(); };
  $('#doi-nut').onclick = () => { if (!coMon(app, xem)) return app.moQuay('nguoi'); const d = S().doi, i = d.indexOf(xem); if (i < 0 && d.length >= MANG_MAX) return app.toast(t('doi.day', MANG_MAX)); if (i < 0) d.push(xem); else d.splice(i, 1); app.snd.play(i < 0 ? 'chose' : 'tap'); app.save.keep(); ghiSuKien('doi_doi', { doi: [...d] }); app.top(); ve(); };
  $('#doi-nang').onclick = () => { if (!app.save.nangSao(xem)) return; app.snd.play('awaken'); app.toast(t('doi.lensao', t('nhanvat.' + xem), S().sao[xem]), true); ghiSuKien('nang_sao', { ai: xem, sao: S().sao[xem] }); app.top(); ve(); };
  return { ve, coNang };
}
