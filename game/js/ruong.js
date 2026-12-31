// Quà treo máy (hồ lô tụ bảo) và rương thưởng theo số sao của từng chương. Con số ở TREO, RUONG (so-lieu.js).
// Phần tính không tự đọc giờ: nơi gọi đưa giờ vào, nên sau này máy chủ chạy lại đúng các hàm này.
import { TREO, RUONG } from './so-lieu.js';
import { CLOCK } from './luu.js';
import { SAO_NV } from './nhan-vat.js';
import { tenMon } from './hinh-mon.js';
import { fmt } from './tu-luyen.js';
import { t } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
const $ = s => document.querySelector(s), GIO = 3600;
// Hồ lô bắt đầu tích từ lúc qua màn đầu tiên. Gọi lúc mở game và sau mỗi trận thắng.
export const moTreo = (s, now) => { if (!s.treo.at && Object.values(s.man.sao).some(Boolean)) s.treo.at = now; };
export const giayTreo = (s, now) => s.treo.at ? Math.min(TREO.toiDa * GIO, Math.max(0, (now - s.treo.at) / 1000)) : 0;
// Mảnh chia lần lượt cho những người đang mang theo mà chưa đủ sao. du: số giây lẻ chưa đủ một mảnh, để dành cho lần sau.
export function quaTreo(s, now, moiTran) {
  const g = giayTreo(s, now), moi = TREO.manhGio * GIO, ai = s.doi.filter(id => (s.sao[id] || 1) < SAO_NV.max), n = ai.length ? Math.floor((g + s.treo.du) / moi) : 0, manh = {};
  for (let i = 0; i < n; i++) { const id = ai[(s.treo.n + i) % ai.length]; manh[id] = (manh[id] || 0) + 1; }
  return { giay: g, vang: Math.floor(moiTran * TREO.tranGio * g / GIO), manh, n, du: ai.length ? g + s.treo.du - n * moi : 0 };
}
export const nhanDuocTreo = (s, now) => giayTreo(s, now) >= TREO.itNhat * 60;
export function nhanTreo(save, now, moiTran) {
  const s = save.s; if (!nhanDuocTreo(s, now)) return null; const q = quaTreo(s, now, moiTran), id = `treo-${s.treo.at}`; if (s.da.includes(id)) return null;
  s.treo = { at: now, du: q.du, n: (s.treo.n + q.n) % 1e6 }; save.give(id, { vang: q.vang, manh: q.manh }, 'treo-may'); ghiSuKien('nhan_treo', { phut: Math.round(q.giay / 60), vang: q.vang, manh: q.n }); return q;
}
// Rương chương: đủ số sao trong chương thì mở, mỗi rương một lần
export const saoChuong = (s, man, chuong) => man.filter(m => m.chuong === chuong).reduce((a, m) => a + (s.man.sao[m.id] || 0), 0);
export const maRuong = (chuong, i) => `ruong-${chuong}-${i}`;
export const ruongMo = (s, man, chuong, i) => saoChuong(s, man, chuong) >= RUONG.sao[i] && !s.da.includes(maRuong(chuong, i));
export const quaRuong = (i, moiTran) => { const { tran, lt, phieu } = RUONG.qua[i]; return { ...(tran && { vang: Math.round(tran * moiTran) }), ...(lt && { lt }), ...(phieu && { phieu }) }; };
export const coRuong = (s, man) => [...new Set(man.map(m => m.chuong))].some(c => RUONG.sao.some((_, i) => ruongMo(s, man, c, i)));
export function nhanRuong(save, man, chuong, i, moiTran) {
  if (!ruongMo(save.s, man, chuong, i)) return null; const q = quaRuong(i, moiTran); if (!save.give(maRuong(chuong, i), q, 'ruong-chuong')) return null; ghiSuKien('nhan_ruong', { chuong, sao: RUONG.sao[i], ...q }); return q;
}

const keDo = q => ['vang', 'lt', 'phieu'].filter(k => q[k]).map(k => `${fmt(q[k])} ${t('tien.' + k)}`).join(', ');
export function createRuong(app, moiTran) {
  const S = () => app.save.s, now = () => CLOCK.now(), dai = g => { const h = Math.floor(g / GIO), p = Math.floor(g % GIO / 60); return h ? t('treo.gio', h, p) : t('treo.phut', p); }; let hen = 0, tuVi = 0;
  const ve = () => {
    const s = S(), q = quaTreo(s, now(), moiTran()), max = TREO.toiDa * GIO, day = q.giay >= max, duoc = nhanDuocTreo(s, now());
    $('#treo-gio').textContent = day ? t('treo.day') : dai(q.giay); $('#p-treo .fill').style.transform = `scaleX(${q.giay / max})`; $('#treo-toi').textContent = t('treo.toi', TREO.toiDa);
    $('#treo-qua').innerHTML = `<div><i class="xu vang">${fmt(q.vang)}</i></div>` + Object.entries(q.manh).map(([id, n]) => `<div><img src="./tranh/nhan-vat/${id}.webp" alt="${t('het.manh', tenMon(id))}"><b>${n}</b></div>`).join('');
    const e = $('#treo-tuvi'); e.hidden = tuVi < 1; e.textContent = t('treo.tuvi', fmt(tuVi)); $('#treo-ta').textContent = !s.treo.at ? t('treo.chua') : t('treo.ta', fmt(moiTran() * TREO.tranGio), TREO.manhGio); const b = $('#treo-nhan'); b.disabled = !duoc; b.textContent = duoc || !s.treo.at ? t('viec.nhan') : t('treo.cho', TREO.itNhat);
  };
  const dong = () => { clearInterval(hen); $('#p-treo').hidden = true; tuVi = 0; }, mo = (tv = 0) => { tuVi = tv; ve(); $('#p-treo').hidden = false; clearInterval(hen); hen = setInterval(ve, 1000); };
  // Chấm đỏ: hồ lô tích được từ một phần tư trở lên, bản đồ có rương mở được
  const dau = () => { const h = $('#treo b'); h.textContent = '!'; h.hidden = giayTreo(S(), now()) < TREO.toiDa * GIO / 4; $('#treo').hidden = !S().treo.at; const r = $('#man-mo i'); r.hidden = !coRuong(S(), app.game.man); };
  $('#treo-dong').onclick = () => { app.snd.play('tap'); dong(); }; $('#treo-nhan').onclick = () => { const q = nhanTreo(app.save, now(), moiTran()); if (!q) return; app.snd.play('chose'); dong(); app.toast(t('treo.duoc', fmt(q.vang), q.n)); dau(); };
  setInterval(dau, 30000);
  // Hàng rương dưới tên chương ở bảng Chọn màn
  const hang = c => { const s = S(), n = saoChuong(s, app.game.man, c), max = RUONG.sao.at(-1); return `<div class="ruong"><b>${n}/${max} ★</b><div class="track"><div class="fill" style="transform:scaleX(${Math.min(1, n / max)})"></div></div>${RUONG.sao.map((x, i) => { const roi = s.da.includes(maRuong(c, i)), co = ruongMo(s, app.game.man, c, i); return `<button data-ruong="${c}.${i}" class="${roi ? 'roi' : co ? 'co' : ''}" style="left:${x / max * 100}%" aria-label="${t(roi ? 'ruong.roi' : 'ruong.a', x)}"><img src="./tranh/ruong/${roi ? 'mo' : i + 1}.webp" alt=""><small>${roi ? '✓' : x + ' ★'}</small></button>`; }).join('')}</div>`; };
  const bam = v => { const [c, i] = v.split('.').map(Number), q = nhanRuong(app.save, app.game.man, c, i, moiTran()); if (q) { app.snd.play('awaken'); app.toast(t('ruong.duoc', keDo(q)), true); dau(); return true; } app.snd.play('tap'); app.toast(t(S().da.includes(maRuong(c, i)) ? 'ruong.roi' : 'ruong.can', RUONG.sao[i], keDo(quaRuong(i, moiTran())))); return false; };
  return { mo, dau, hang, bam, vangMat: tv => { if (S().treo.at && giayTreo(S(), now()) >= TREO.baoLai * 60) { mo(tv); return true; } return false; } };
}
