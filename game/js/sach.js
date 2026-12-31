// Ba ô bí tịch ở màn Nhân vật và bảng chọn. Số liệu ở SACH (tran-so-lieu.js), phần tính trận đọc save.sach.
import { SACH, SACH_O } from './tran-so-lieu.js';
import { HANG } from './nhan-vat.js';
import { title } from './tu-luyen.js';
import { sachHinh, coMon, hangSao } from './hinh-mon.js';
import { t } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
const $ = s => document.querySelector(s), pt = x => Math.round(x * 100);
const SO = { phan: () => [], anh: q => [pt(1 - q.so.trum)], doc: q => [pt(q.so.trum - 1)], loitam: q => [q.nhay], nguyet: q => [pt(q.them)], dan: q => [pt(q.them)] };
export const taSach = k => t(k + '.ta', ...SO[k](SACH[k]));
export function createSach(app) {
  let o = 0; const S = () => app.save.s, dung = i => i ? S().sach.phu[i - 1] : S().sach.chinh, mo = i => !i || S().tu.step >= SACH_O[i - 1];
  const ve = () => { $('#sach-o').innerHTML = [0, 1, 2].map(i => `<button data-o="${i}" ${mo(i) ? '' : 'disabled'}><small>${i ? t('sach.phu', i) : t('sach.chinh')}</small>${!mo(i) ? t('sach.khoa', title(SACH_O[i - 1])) : dung(i) ? t(dung(i) + '.name') : t('sach.trong')}</button>`).join(''); };
  const veBang = () => { $('#p-sach h2').textContent = o ? t('sach.phu', o) : t('sach.chinh'); $('#p-sach p').textContent = t(o ? 'sach.phu.y' : 'sach.chinh.y'); const loai = o ? 'phu' : 'chinh', kia = o ? S().sach.phu[2 - o] : null;
    $('#p-sach section div').innerHTML = Object.entries(SACH).filter(([k, q]) => q.o === loai && k !== kia).map(([k, q]) => { const co = dung(o) === k; return `<article class="${co ? 'co' : ''}${coMon(app, k) ? '' : ' chua'}" style="--h:${HANG[q.hang].mau}">${sachHinh(k)}<div><b>${t(k + '.name')}</b><i>${t('hang.' + q.hang)}</i>${k === 'phan' || app.flags.gacha ? '' : `<em>${t('doi.thu')}</em>`}</div><span>${taSach(k)}</span><button data-sach="${k}" ${co && !o ? 'disabled' : ''}>${t(!coMon(app, k) ? 'mon.quay' : co ? o ? 'sach.bo' : 'sach.dang' : 'sach.dung')}</button>${hangSao(app, k)}</article>`; }).join(''); };
  const bay = i => { o = i; veBang(); $('#p-sach').hidden = false; $('#p-sach .ruot').scrollTop = 0; };
  $('#sach-o').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; app.snd.play('tap'); bay(+b.dataset.o); };
  $('#p-sach').onclick = e => { if (app.nangMon(e)) return veBang(); const b = e.target.closest('[data-sach]'); if (!b) return; const k = b.dataset.sach, q = S().sach; if (!coMon(app, k)) return app.moQuay('bao'); if (!o) q.chinh = k; else { const i = q.phu.indexOf(k); if (i >= 0) q.phu.splice(i, 1); else q.phu[Math.min(o - 1, q.phu.length)] = k; } app.save.keep(); app.snd.play('chose'); ghiSuKien('doi_sach', { chinh: q.chinh, phu: [...q.phu] }); veBang(); ve(); };
  $('#sach-dong').onclick = () => { $('#p-sach').hidden = true; };
  return { ve, mo: () => bay(0) };
}
