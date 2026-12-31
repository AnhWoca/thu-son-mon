// Hàng trang bị ở màn Nhân vật: phi kiếm, pháp bảo, trang phục, và bảng chọn. Đổi món nào thì hình trên người đổi theo ngay.
// Cấp nâng nằm ở ô, không nằm ở món đồ, nên đổi món không mất cấp.
import { KIEM, BAO, THU, DS_THU } from './tran-so-lieu.js';
import { UPS_O, TIEN_THU, upCost, tranUp } from './so-lieu.js';
import { HANG } from './nhan-vat.js';
import { AO, dien } from './ngoai-hinh.js';
import { DO } from './kho-do.js';
import { THU_HINH, anhThu } from './than-thu.js';
import { nangCap, nhanNang, fmt } from './tu-luyen.js';
import { coMon, hangSao, hinhAo } from './hinh-mon.js';
import { t } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
const $ = s => document.querySelector(s), pt = x => Math.round(x * 100), giay = x => String(x).replace('.', ',');
const O = { kiem: { ds: KIEM, up: 'phi' }, bao: { ds: BAO, up: 'bao' }, thu: { ds: Object.fromEntries(DS_THU.map(k => [k, THU[k]])) }, ao: { ds: AO } }, SO = { goc: () => [], lieu: q => [pt(q.nhanh)], ham: q => [q.lanh, pt(q.cham)], kimo: q => [q.chay], holo: q => [q.every], an: q => [q.every], den: q => [q.can, pt(q.nap)], tinh: q => [q.sao] };
const SOT = { tho: q => [q.every, pt(q.cham)], rua: q => [q.every, pt(q.khien)], ho: q => [q.every, q.dai], bach: q => [q.every, q.choang], tuoc: q => [q.every, q.dai], long: q => [q.every] }, taThu = ma => t(`thu.${ma}.ta`, ...SOT[ma](THU[ma]).map(giay));
export const taMac = ma => t(`mac.${ma}.ta`, ...SO[ma](KIEM[ma] || BAO[ma]).map(giay));
// Cách có từng con chưa chốt (giá chưa duyệt), nên lúc chỉ mở các màn chơi thử thì cho mang thử cả sáu con
export const coThu = () => TIEN_THU > 0; // còn chơi thử thì cho mang cả sáu con;
export function createTrangBi(app) {
  let o = 'kiem'; const S = () => app.save.s, aoNay = () => dien(S().who, S().dien[S().who]).ao, dung = k => k === 'ao' ? aoNay() : S().mac[k];
  const hinh = (k, ma) => k === 'ao' ? hinhAo(ma) : k === 'thu' && ma ? `<img src="${anhThu(ma)}" alt="">` : ma ? `<img src="./tranh/trang-bi/${ma === 'goc' ? S().who : ma}.webp" alt="">` : '<s class="trong"></s>';
  const ten = (k, ma) => k === 'ao' ? t('tao.ao.' + ma) : k === 'thu' && ma ? t('thu.' + ma) : ma ? t(ma === 'goc' ? 'mac.goc.' + S().who : `mac.${ma}`) : t('sach.trong'), cap = k => O[k].up ? S().tu.up[O[k].up] : 0;
  const ve = () => { $('#mac-o').innerHTML = Object.keys(O).map(k => `<button data-o="${k}">${hinh(k, dung(k))}<span><small>${t('mac.' + k)}${cap(k) ? ` <i>+${cap(k)}</i>` : ''}</small>${ten(k, dung(k))}</span></button>`).join(''); };
  const veBang = () => {
    const q = O[o]; $('#p-mac h2').textContent = t('mac.' + o); $('#p-mac p').textContent = t(`mac.${o}.y`); const nut = $('#mac-nang'); nut.hidden = !q.up;
    if (q.up) { const lv = cap(o), moi = UPS_O.find(u => u.k === q.up).moi; nut.className = 'nang' + (app.save.has('vang', upCost(lv, q.up)) && lv < tranUp(q.up, S().tu.step) ? '' : ' poor'); nut.setAttribute('aria-label', nhanNang(q.up, lv)); nut.innerHTML = `<b>${t('mac.nang', lv + 1)}</b><span>${t('mac.nang.d', lv * moi, (lv + 1) * moi)}</span><em class="vang">${fmt(upCost(lv, q.up))}</em>`; }
    $('#mac-ds').innerHTML = Object.entries(q.ds).map(([ma, d]) => { const co = dung(o) === ma, bac = d.hang || DO[ma]?.hang, canh = DO[ma]?.canh, nhan = bac ? t('hang.' + bac) : canh ? t('ao.canh') : '', khoa = canh && !coMon(app, ma) || o === 'thu' && !coThu(), bo = o === 'bao' || o === 'thu'; return `<article class="${co ? 'co' : ''}${coMon(app, ma) ? '' : ' chua'}" style="--h:${o === 'thu' ? THU_HINH[ma].c : HANG[bac]?.mau || '#ffe08a'}">${hinh(o, ma)}<div><b>${ten(o, ma)}</b>${nhan ? `<i>${nhan}</i>` : ''}${o === 'ao' || ma === 'goc' || app.flags.gacha && o !== 'thu' ? '' : `<em>${t('doi.thu')}</em>`}</div><span>${o === 'ao' ? t(khoa ? 'ao.khoa' : 'ao.ta.' + ma, canh && t('canh.' + canh)) : o === 'thu' ? taThu(ma) : taMac(ma)}</span><button data-mac="${ma}" ${co && !bo || khoa ? 'disabled' : ''}>${t(khoa ? o === 'thu' ? 'thu.chua' : 'ao.chua' : !coMon(app, ma) ? 'mon.quay' : co ? bo ? 'sach.bo' : 'sach.dang' : 'sach.dung')}</button>${hangSao(app, ma)}</article>`; }).join('');
  };
  const mo = k => { o = k; veBang(); $('#p-mac').hidden = false; $('#p-mac .ruot').scrollTop = 0; };
  $('#mac-o').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; app.snd.play('tap'); mo(b.dataset.o); };
  $('#mac-nang').onclick = () => { if (nangCap(app, O[o].up)) { veBang(); ve(); } };
  $('#mac-ds').onclick = e => { if (app.nangMon(e)) { veBang(); return; } const b = e.target.closest('[data-mac]'); if (!b) return; const ma = b.dataset.mac, s = S(); if (!coMon(app, ma)) return app.moQuay(o === 'ao' ? 'ao' : 'bao'); app.snd.play('chose');
    if (o === 'ao') s.dien[s.who] = { ...dien(s.who, s.dien[s.who]), ao: ma }; else s.mac[o] = s.mac[o] === ma ? null : ma;
    ghiSuKien('doi_trang_bi', { ...s.mac, ao: aoNay() });
    app.save.keep(); veBang(); ve(); app.home.thayDo(o); };
  $('#mac-dong').onclick = () => { $('#p-mac').hidden = true; };
  return { ve, mo };
}
