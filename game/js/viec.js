// Nhiệm vụ ngày và tuần, số trận trong ngày và bảng ví. Con số ở so-lieu.js, chữ ở chu/vi.js theo khoá viec.<mã>.
import { VIEC, PAY, PHIEU, MAN_THU } from './so-lieu.js';
import { CLOCK } from './luu.js';
import { fmt } from './tu-luyen.js';
import { t } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
const $ = s => document.querySelector(s), KY = ['ngay', 'tuan'];
// Ngày tính theo CLOCK.day, tuần bắt đầu từ thứ hai (ngày 0 của máy tính là thứ năm)
export const soKy = (ky, day = CLOCK.day()) => ky === 'ngay' ? day : Math.floor((day + 3) / 7);
// Sang ngày hoặc tuần mới thì đếm lại từ đầu. Mở game đã tính là việc `vao`.
export function lamMoi(s) { for (const ky of KY) { const so = soKy(ky); if (s.viec[ky].so !== so) s.viec[ky] = { so, dem: ky === 'ngay' ? { vao: 1 } : {}, nhan: [] }; } return s.viec; }
export const them = (s, ma, n = 1) => { const v = lamMoi(s); for (const ky of KY) v[ky].dem[ma] = (v[ky].dem[ma] || 0) + n; };
// Việc `du` của ngày là làm xong mọi việc khác trong ngày; `du` của tuần là số ngày đã làm đủ
export const daLam = (s, ky, ma) => { const v = lamMoi(s)[ky], n = ky === 'ngay' && ma === 'du' ? Object.keys(VIEC.ngay).filter(k => k !== 'du' && (v.dem[k] || 0) >= VIEC.ngay[k].can).length : v.dem[ma] || 0; return Math.min(n, VIEC[ky][ma].can); };
export const nhanDuoc = (s, ky, ma) => daLam(s, ky, ma) >= VIEC[ky][ma].can && !s.viec[ky].nhan.includes(ma);
export const soCho = s => KY.reduce((a, ky) => a + Object.keys(VIEC[ky]).filter(ma => nhanDuoc(s, ky, ma)).length, 0);
// Phần thưởng của một việc. moiTran: vàng của một trận thắng ở màn cao nhất đã qua.
export const phan = (ky, ma, moiTran) => { const q = VIEC[ky][ma]; return { ...(q.tran && { vang: Math.round(q.tran * moiTran) }), ...(q.lt && { lt: q.lt }), ...(q.phieu && { phieu: q.phieu }) }; };
export function nhan(save, ky, ma, moiTran) {
  const s = save.s; if (!nhanDuoc(s, ky, ma)) return null; const q = phan(ky, ma, moiTran), v = s.viec[ky]; v.nhan.push(ma);
  if (!save.give(`viec-${ky}-${v.so}-${ma}`, q, `viec-${ky}-${ma}`)) return null; if (ky === 'ngay' && ma === 'du') { s.viec.tuan.dem.du = (s.viec.tuan.dem.du || 0) + 1; save.keep(); } ghiSuKien('nhan_viec', { ky, viec: ma, ...q }); return q;
}
// Trận thứ mấy trong ngày, và hệ số vàng của trận đó
export const heSoVang = s => (lamMoi(s).ngay.dem.tran || 0) >= PAY.tranDu ? PAY.sauDo : 1;

const TIEN = { vang: 'vang', lt: 'lt', ngoc: 'ngoc', phieu: 'phieu' };
const the = q => Object.keys(TIEN).filter(k => q[k]).map(k => `<i class="xu ${k}" aria-label="${t('tien.' + k)}">${fmt(q[k])}</i>`).join('');
export function createViec(app, moiTran) {
  const S = () => app.save.s;
  const hen = ky => { const ngay = CLOCK.day(), con = (ky === 'ngay' ? ngay + 1 : soKy('tuan') * 7 + 4) * 864e5 - 7 * 36e5 - CLOCK.now(), g = Math.ceil(con / 36e5); return g > 48 ? t('viec.conngay', Math.floor(g / 24)) : t('viec.congio', g); };
  const ve = () => { $('#p-viec .cuon').innerHTML = KY.map(ky => `<h3>${t('viec.' + ky)}<small>${hen(ky)}</small></h3>` + Object.entries(VIEC[ky]).map(([ma, q]) => { const n = daLam(S(), ky, ma), xong = S().viec[ky].nhan.includes(ma), co = nhanDuoc(S(), ky, ma); return `<div class="viec${xong ? ' xong' : ''}"><b>${t(`viec.${ky}.${ma}`, fmt(q.can))} (${fmt(n)}/${fmt(q.can)})</b><span class="tra">${the(phan(ky, ma, moiTran()))}</span><div class="track"><div class="fill" style="transform:scaleX(${n / q.can})"></div></div><button data-viec="${ky}.${ma}" ${co ? '' : 'disabled'}>${t(xong ? 'viec.roi' : co ? 'viec.nhan' : 'viec.chua')}</button></div>`; }).join('')).join('') + `<p>${t('viec.tran', S().viec.ngay.dem.tran || 0, PAY.tranDu + 1)}</p>`; };
  // Ô nhắc việc ở màn xuất chiến: việc đã xong đang chờ nhận, không thì việc ngày gần xong nhất
  const gan = () => { const L = KY.flatMap(ky => Object.keys(VIEC[ky]).filter(ma => !S().viec[ky].nhan.includes(ma)).map(ma => ({ ky, ma, co: nhanDuoc(S(), ky, ma), n: daLam(S(), ky, ma), can: VIEC[ky][ma].can }))), v = L.find(q => q.co) || L.filter(q => q.ky === 'ngay' && q.ma !== 'du').sort((a, b) => b.n / b.can - a.n / a.can)[0], e = $('#gan-viec'); e.hidden = !v; if (!v) return; const q = phan(v.ky, v.ma, moiTran()); e.className = `${v.co ? 'co ' : ''}${q.phieu ? 'phieu' : q.lt ? 'lt' : 'vang'}`; e.querySelector('b').textContent = t(`viec.${v.ky}.${v.ma}`, fmt(v.can)); e.querySelector('span').textContent = v.co ? t('viec.nhanngay') : `${fmt(v.n)}/${fmt(v.can)}`; };
  const dau = () => { gan(); const n = soCho(S()); for (const b of document.querySelectorAll('#viec b,[data-noi=viec] b')) { b.textContent = n || ''; b.hidden = !n; } for (const k in TIEN) $('#vi .' + k).textContent = fmt(S().wallet[k]); };
  $('#p-viec .cuon').onclick = e => { const b = e.target.closest('[data-viec]'); if (!b) return; const q = nhan(app.save, ...b.dataset.viec.split('.'), moiTran()); if (q) app.snd.play('chose'); ve(); dau(); };
  const veVi = () => $('#p-vi section div').innerHTML = Object.keys(TIEN).map(k => `<div><i class="xu ${k}"></i><b>${t('tien.' + k)}<em>${fmt(S().wallet[k])}</em></b><span>${t(`tien.${k}.tu`, MAN_THU.length || PHIEU.manDau)}</span><span>${t(`tien.${k}.tieu`)}</span></div>`).join('');
  return { dau, mo() { ve(); $('#p-viec').hidden = false; }, moVi() { veVi(); $('#p-vi').hidden = false; } };
}
