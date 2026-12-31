// Hướng dẫn người mới: làm sáng đúng một nút, nói một câu, trận đứng yên chờ. Mỗi câu hiện một lần cho mỗi máy, chỉ trong ba màn đầu.
import { t } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
const $ = s => document.querySelector(s), MAN_CUOI = 3, CACH = 4; // CACH: giây trong trận giữa hai câu, để người chơi kịp thử
// o: nút được làm sáng; khi: lúc hiện (s là trạng thái trận); bam: phải chạm đúng nút đó mới qua
const TRAN = [
  { ma: 'keo', o: () => { const w = innerWidth, h = innerHeight; return { left: w * .12, right: w * .84, top: h * .68, bottom: h * .79 }; }, khi: s => s.t > 1.5 },
  { ma: 'cong', o: '#hp', khi: s => s.t > 7 },
  { ma: 'chieu', o: '#ult', bam: true, khi: () => $('#ult').classList.contains('ready') && $('#auto').getAttribute('aria-pressed') !== 'true' },
  { ma: 'bi', o: '#bi', khi: s => !$('#bi').hidden && s.t > 12 },
  { ma: 'toc', o: '#speed', bam: true, khi: s => s.wave >= 3 },
  { ma: 'tu', o: '#auto', bam: true, khi: (s, da) => da.has('chieu') && $('#auto').getAttribute('aria-pressed') !== 'true' }
];
const NGOAI = [
  { ma: 'vao', o: '#vao', bam: true, khi: sao => !Object.keys(sao).length },
  { ma: 'nang', o: 'nav [data-go=tu]', bam: true, khi: sao => Object.keys(sao).length === 1 }
];
export function createHuongDan(app, set) {
  let da = new Set(set.get('hd', [])), ht = null, luc = -9, tran = null; const e = $('#hd'), thay = q => { const o = $(q); return o && !o.hidden; };
  const nho = (ma, bo) => { da.add(ma); set.set('hd', [...da]); ghiSuKien('buoc_huong_dan', { buoc: ma, bo: !!bo }); };
  const dat = () => { const o = typeof ht.o === 'function' ? ht.o() : $(ht.o).getBoundingClientRect(), g = ht.bam ? 8 : 6, l = e.querySelector('i').style, h = e.querySelector('div').style; ht.r = o; l.left = o.left - g + 'px'; l.top = o.top - g + 'px'; l.width = o.right - o.left + g * 2 + 'px'; l.height = o.bottom - o.top + g * 2 + 'px'; const tren = o.top > innerHeight * .45; h.top = tren ? 'auto' : o.bottom + 24 + 'px'; h.bottom = tren ? innerHeight - o.top + 24 + 'px' : 'auto'; };
  const hien = b => { ht = b; app.battle?.dung(true); e.querySelector('p').textContent = t('hd.' + b.ma); e.querySelector('small').textContent = t(b.bam ? 'hd.bam' : 'hd.tiep'); e.hidden = false; dat(); };
  const dong = bo => { const b = ht; ht = null; e.hidden = true; app.battle?.dung(false); luc = app.battle?.sim?.s.t ?? 0; if (bo) for (const q of [...TRAN, ...NGOAI, { ma: 'the' }]) da.add(q.ma); nho(b.ma, bo); };
  e.onclick = v => { if (!ht) return; if (v.target.tagName === 'BUTTON') return dong(true); const r = ht.r, trong = v.clientX > r.left - 12 && v.clientX < r.right + 12 && v.clientY > r.top - 12 && v.clientY < r.bottom + 12; if (ht.bam && !trong) return; const o = ht.bam && $(ht.o); app.snd.play('tap'); dong(false); o?.click(); };
  addEventListener('resize', () => ht && dat());
  return {
    lai() { da = new Set(); set.set('hd', []); },
    // Gọi mỗi khung hình: tìm câu tới lượt
    nhip() { if (ht || app.busy || app.bia || thay('#thoai') || document.querySelector('.ov:not([hidden]):not(#pick)')) return; const chua = b => !da.has(b.ma);
      if (app.scr === 'sanh') { const b = NGOAI.find(b => chua(b) && b.khi(app.save.s.man.sao)); if (b) hien(b); return; }
      const B = app.battle, m = B?.man, s = B?.sim?.s; if (app.scr !== 'tran' || !m || m.tamMa || !(m.so <= MAN_CUOI) || !s || s.over) return; if (s !== tran) { tran = s; luc = -9; }
      if (s.pick) { if (thay('#pick') && chua({ ma: 'the' })) hien({ ma: 'the', o: '#pick ol' }); return; }
      if (!B.playing || s.cast || s.t - luc < CACH) return; const b = TRAN.find(b => chua(b) && b.khi(s, da)); if (b) hien(b); }
  };
}
