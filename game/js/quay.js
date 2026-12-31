// Màn quay, mỗi bảng một thẻ ở trên cùng (đồng môn, bảo vật…): quay bằng phiếu kiếm được khi chơi. Luật và tỷ lệ ở luat-quay.js, đồ nhận được đi qua save.quay. Kết quả đã lưu xong rồi mới lật thẻ, nên bỏ qua hay tắt máy giữa chừng cũng không mất gì.
import { NHAN_VAT, HANG } from './nhan-vat.js';
import { QUAY, MON } from './kho-do.js';
import { BANG, bacCua, monBac, mocCua, tyLe, tyLeMon, tyLeThat, conLai } from './luat-quay.js';
import { tenMon, hinhMon } from './hinh-mon.js';
import { taSach } from './sach.js';
import { taMac } from './trang-bi.js';
import { fmt } from './tu-luyen.js';
import { t, loc } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
const $ = s => document.querySelector(s), tuHiem = b => bacCua(b).reverse(), nguoi = id => Object.hasOwn(NHAN_VAT, id);
const pt = x => t('quay.pt', (x * 100).toLocaleString(loc(), { maximumFractionDigits: 2 }));
const SAU = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="22"/><circle cx="30" cy="30" r="15"/><path d="M30 8v44M8 30h44M14.500 14.500l31 31M45.500 14.500l-31 31"/><circle cx="30" cy="30" r="5" fill="currentColor"/></svg>';
// Một câu nói món đồ làm gì, lấy đúng câu ở bảng trang bị và bí tịch
const moTa = id => MON[id].loai === 'ao' ? t('ao.ta.' + id) : MON[id].loai === 'sach' ? taSach(id) : taMac(id);
export function createQuay(app, veLai) {
  const S = () => app.save.s, em = () => document.body.classList.contains('diu') || matchMedia('(prefers-reduced-motion: reduce)').matches; const keu = b => { if (b === 'thien') app.snd.play('awaken'); else if (b === 'dia') app.snd.play('level'); else app.snd.play('chose'); };
  let hen = [], chuaLat = 0, bang = BANG[0], noi = '', doiNoi = 0; const that = {}, co = id => (nguoi(id) ? S().nv : S().do).includes(id);
  const dau = () => { const n = S().wallet.phieu, mo = app.flags.gacha; for (const e of document.querySelectorAll('[data-quay]')) { e.hidden = !mo; const p = e.querySelector('.phieu'); if (p) p.textContent = fmt(n); e.classList.toggle('du', n >= QUAY.gia); } };
  // Món đang được trưng ở giữa: tự đổi lần lượt các món bậc cao, chạm món nào ở hàng dưới thì trưng món đó
  const veNoi = () => { const h = MON[noi].hang, e = $('#q-noi'); e.style.setProperty('--h', HANG[h].mau); e.innerHTML = `${hinhMon(noi)}<b><i>${t('hang.' + h)}</i>${tenMon(noi)}</b>`; document.querySelectorAll('#q-ds [data-ai]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ai === noi)); };
  const chayNoi = () => { clearInterval(doiNoi); if (em()) return; doiNoi = setInterval(() => { if ($('#p-quay').hidden) return clearInterval(doiNoi); if (!$('#p-ra').hidden) return; const L = tuHiem(bang).slice(0, 2).flatMap(b => monBac(bang, b)); noi = L[(L.indexOf(noi) + 1) % L.length]; veNoi(); }, 3600); };
  const ve = () => {
    const s = S(), q = s.quay[bang], c = conLai(bang, q), ds = tuHiem(bang).flatMap(b => monBac(bang, b)); $('#p-quay').dataset.b = bang; $('#p-quay h2').textContent = t('quay.ten.' + bang); $('#q-bang').innerHTML = BANG.map(b => `<button data-bang="${b}" aria-pressed="${b === bang}">${hinhMon(monBac(b, tuHiem(b)[0])[0])}<span>${t('quay.bang.' + b)}</span></button>`).join(''); $('#q-phieu').textContent = fmt(s.wallet.phieu);
    if (!ds.includes(noi)) noi = ds[0]; $('#q-ds').innerHTML = ds.map(id => `<button data-ai="${id}" style="--h:${HANG[MON[id].hang].mau}" aria-label="${t('doi.the', tenMon(id), t('hang.' + MON[id].hang))}">${hinhMon(id)}${co(id) ? '<u>✓</u>' : ''}</button>`).join(''); veNoi();
    $('#q-chac').innerHTML = mocCua(bang).map(b => `<p style="--h:${HANG[b].mau}"><span>${t('quay.chac.' + b, c[b])}</span><span class="track"><span class="fill" style="transform:scaleX(${1 - (c[b] - 1) / QUAY.bang[bang].chac[b]})"></span></span></p>`).join('');
    for (const b of document.querySelectorAll('button[data-q]')) { const n = b.dataset.q === 'nhieu' ? QUAY.nhieu : 1; b.innerHTML = `${t('quay.luot', n)}<i class="xu phieu">${n * QUAY.gia}</i>`; b.classList.toggle('thieu', s.wallet.phieu < n * QUAY.gia); }
  };
  const mo = b => { if (!app.flags.gacha) return; if (BANG.includes(b)) bang = b; ve(); $('#p-quay').hidden = false; chayNoi(); };
  // Bảng tỷ lệ đọc thẳng từ bảng số đang dùng để quay
  const veTyLe = () => { const B = QUAY.bang[bang], T = that[bang] ||= tyLeThat(bang); $('#p-tyle .cuon').innerHTML = `<p>${t('quay.tl.cach')} ${mocCua(bang).map(b => t('quay.tl.chac', B.chac[b], t('hang.' + b))).join(' ')}</p>` + tuHiem(bang).map(b => `<article style="--h:${HANG[b].mau}"><h3><i>${t('hang.' + b)}</i><b>${pt(tyLe(bang, b))}</b></h3><ul>${monBac(bang, b).map(id => `<li><span>${tenMon(id)}</span><span>${pt(tyLeMon(bang, id))}</span></li>`).join('')}</ul><small>${t('quay.tl.that', pt(T[b]))}</small><small>${bang === 'ao' ? t('quay.tl.trungao', B.manh[b] * QUAY.doiManh) : t('quay.tl.trung', B.manh[b])}</small></article>`).join('') + `<p>${t('quay.tl.dau', QUAY.moiTrong)}${bang === 'ao' ? '' : ' ' + t('quay.tl.du', QUAY.doiManh)}</p>`; $('#p-tyle').hidden = false; $('#p-tyle .cuon').scrollTop = 0; };
  const veLich = () => { const q = S().quay[bang], L = [...q.lich].reverse(), gio = new Intl.DateTimeFormat(loc(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); $('#p-lich .cuon').innerHTML = `<p>${L.length ? t('quay.ls.tong', fmt(q.tong), L.length) : t('quay.ls.trong')}</p>` + L.map(([g, id, m]) => `<div style="--h:${HANG[MON[id].hang].mau}"><i>${t('hang.' + MON[id].hang)}</i><b>${tenMon(id)}</b><span>${m ? t('quay.manh', m) : t('quay.co')}</span><time>${gio.format(g)}</time></div>`).join(''); $('#p-lich').hidden = false; $('#p-lich .cuon').scrollTop = 0; };
  // Lật thẻ lần lượt; thẻ Địa và Thiên lật sau cùng và chậm hơn. Chạm vào màn hình thì lật hết.
  const lat = e => { if (e.classList.contains('mo')) return; e.classList.add('mo'); const b = e.dataset.bac; keu(b); if (!--chuaLat) xongLat(); };
  const xongLat = () => { $('#p-ra section').classList.remove('cho'); const n = $('#p-ra [data-q]'); n.disabled = false; };
  const latHet = () => { hen.forEach(clearTimeout); hen = []; const L = [...document.querySelectorAll('#ra-the>div:not(.mo)')]; if (!L.length) return; L.forEach(e => e.classList.add('mo')); chuaLat = 0; keu(L.some(e => e.dataset.bac === 'thien') ? 'thien' : 'dia'); xongLat(); };
  function quay(n) {
    const thieu = n * QUAY.gia - S().wallet.phieu; if (thieu > 0) return app.toast(t('quay.thieu', thieu)); const kq = app.save.quay(bang, n); if (!kq) return;
    ghiSuKien('quay_gacha', { bang, luot: n, bac: kq.map(k => MON[k.id].hang), moi: kq.filter(k => k.moi).map(k => k.id), tong: S().quay[bang].tong }); veLai(); $('#p-ra h2').textContent = t('quay.ra.' + bang);
    $('#p-ra').dataset.q = n > 1 ? 'nhieu' : 'mot'; $('#p-ra [data-q]').dataset.q = n > 1 ? 'nhieu' : 'mot'; ve(); $('#ra-the').innerHTML = kq.map(k => { const b = MON[k.id].hang; return `<div data-bac="${b}" style="--h:${HANG[b].mau}"><div><s>${SAU}</s><div class="the${nguoi(k.id) ? '' : ' khac'}"><i>${t('hang.' + b)}</i>${hinhMon(k.id)}<b>${tenMon(k.id)}</b><em class="${k.moi ? 'moi' : ''}">${k.moi ? t(nguoi(k.id) ? 'quay.moi' : 'quay.moido') : k.lt ? t('quay.lt', k.lt) : t('quay.manh', k.manh)}</em></div></div></div>`; }).join('');
    $('#p-ra').hidden = false; $('#p-ra section').classList.add('cho'); $('#p-ra [data-q]').disabled = true; chuaLat = kq.length; hen.forEach(clearTimeout); hen = []; if (em()) return latHet();
    // Sao băng mang màu của bậc cao nhất trong lượt này
    const sao = $('#ra-sao'); sao.style.setProperty('--h', HANG[tuHiem(bang).find(b => kq.some(k => MON[k.id].hang === b))].mau); sao.className = ''; void sao.offsetWidth; sao.className = 'on'; app.snd.play('tower'); let luc = 1150; const the = [...$('#ra-the').children]; for (const hiem of [false, true]) for (const e of the) if (['dia', 'thien'].includes(e.dataset.bac) === hiem) { hen.push(setTimeout(() => lat(e), luc)); luc += hiem ? 650 : 170; } // thẻ hiếm để dành tới cuối
  }
  const bam = (q, f) => document.querySelectorAll(q).forEach(e => e.addEventListener('click', v => { app.snd.start(); app.snd.play('tap'); f(e, v); }));
  bam('[data-quay]', () => mo()); bam('#q-dong', () => $('#p-quay').hidden = true); bam('#q-tyle', veTyLe); bam('#q-lich', veLich); bam('#tyle-dong', () => $('#p-tyle').hidden = true); bam('#lich-dong', () => $('#p-lich').hidden = true);
  document.querySelectorAll('button[data-q]').forEach(b => { b.onclick = e => { e.stopPropagation(); app.snd.start(); quay(b.dataset.q === 'nhieu' ? QUAY.nhieu : 1); }; });
  $('#ra-dong').onclick = e => { e.stopPropagation(); if (chuaLat) return latHet(); app.snd.play('tap'); $('#p-ra').hidden = true; }; $('#p-ra').onclick = latHet;
  $('#q-bang').onclick = e => { const b = e.target.closest('[data-bang]'); if (!b) return; bang = b.dataset.bang; app.snd.play('tap'); ve(); chayNoi(); };
  $('#q-ds').onclick = e => { const id = e.target.closest('[data-ai]')?.dataset.ai; if (!id) return; noi = id; veNoi(); chayNoi(); app.toast(t('quay.ai', tenMon(id), nguoi(id) ? t(NHAN_VAT[id].kn + '.name') : moTa(id))); };
  $('#q-noi').onclick = () => app.toast(t('quay.ai', tenMon(noi), nguoi(noi) ? t(NHAN_VAT[noi].kn + '.name') : moTa(noi)));
  return { dau, mo };
}
