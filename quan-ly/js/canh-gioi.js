// Trang chỉnh tốc độ lên cảnh giới. Luật lấy từ game/js/canh-gioi.js; ở đây chỉ sửa số và tính người nhanh nhất mất bao lâu.
import { so, tag, p, esc, docSo, bao, $ } from './ve.js';
const goc = await fetch(new URL('../../game/du-lieu/canh-gioi.json', import.meta.url)).then(r => r.ok ? r.json() : null).catch(() => null);
const luat = goc && await import('../../game/js/canh-gioi.js').catch(() => null);
export const CO_CANH_GIOI = !!luat; // chưa có tệp số trong game thì ẩn trang
const TEN = { 'luyen-khi': 'Luyện Khí', 'truc-co': 'Trúc Cơ', 'ket-dan': 'Kết Đan', 'nguyen-anh': 'Nguyên Anh', 'hoa-than': 'Hóa Thần' }, KY = ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Đỉnh phong'];
let doi = {}; try { doi = JSON.parse(localStorage.getItem('gw-canh-gioi')) || {}; } catch { /* chưa có bản nháp */ }
const lay = (d, o) => d.split('.').reduce((x, k) => x?.[k], o), viet = v => String(+(+v).toFixed(3)).replace('.', ',');
for (const d in doi) if (typeof lay(d, goc) !== 'number' || !(doi[d] >= 0)) delete doi[d];
const banSo = () => { const D = structuredClone(goc); for (const [d, v] of Object.entries(doi)) { const k = d.split('.'), c = k.pop(); lay(k.join('.'), D)[c] = v; } return D; };
const nhap = () => { try { localStorage.setItem('gw-canh-gioi', JSON.stringify(doi)); } catch { /* chỉ giữ tới khi đóng trang */ } };

// Người nhanh nhất có thể: mở game và đánh suốt ngày đêm, Tâm pháp tối đa từ đầu, bấm vận công hết mức. Cùng cách tính với kiem-tra/canh-gioi.test.mjs.
export function nhanhNhat(D, nap) {
  const L = luat.taoLuat(D), dich = L.dau(D.san.toi), tu = L.moi(), B = 30, moc = {}; tu.up.tam = 999; let t = 0, choi = 0, dan = 0;
  for (; tu.step < dich; t += B) {
    if (t > 400 * 86400) return null;
    const ngay = Math.floor((t + 86400 - 60) / 86400), can = tu.cc < L.canCanCo(tu.step); L.tich(tu, B, nap);
    if (tu.xp < L.canTuVi(tu.step)) while (L.vanCong(tu, ngay) > 0);
    if (nap && tu.xp < L.canTuVi(tu.step) * .7) L.uongDanTuVi(tu, ngay); if (nap && can && dan <= 0) dan = L.uongDanCanCo(tu, ngay) || 0;
    if (can) { L.danh(tu, B, nap, dan > 0); dan -= B; choi += B; }
    if (L.dotPha(tu) && !L.bac[tu.step].thu) moc[L.bac[tu.step].ma] = [t / 86400, choi / 3600];
  }
  return { ngay: (t - B) / 86400, gio: choi / 3600, moc };
}
const n1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
const ketQua = () => { const D = banSo(), S = D.san, o = (ten, r, s) => { if (!r) return `<div><span class="sm">${ten}</span><b>Trên 400 ngày</b><span class="sm">Có thể quá chậm</span></div>`; const kem = r.ngay < s.ngay || r.gio < s.gioChoi - 1e-6; return `<div><span class="sm">${ten}</span><b>${n1(r.ngay)} ngày, ${n1(r.gio)} giờ chơi</b><span>${kem ? tag(2, 'Quá nhanh') : tag(0, 'Đạt')}</span><span class="sm">Ít nhất phải ${so(s.ngay)} ngày và ${so(s.gioChoi)} giờ chơi</span></div>`; };
  const a = nhanhNhat(D, false), b = nhanhNhat(D, true), len = D.canh.flatMap(c => c.gio.map((g, i) => [g, c.phut[i]])), tut = len.some((x, i) => i && (x[0] <= len[i - 1][0] || x[1] <= len[i - 1][1]));
  return `<div class="vs">${o('Không nạp, nhanh nhất có thể', a, S.mienPhi)}${o('Nạp hết mức, nhanh nhất có thể', b, S.nap)}</div>${a ? `<p class="sm">Không nạp, sớm nhất tới: ${Object.entries(a.moc).map(([k, v]) => `<b>${TEN[k] || esc(k)}</b> ${v[0] < 1 ? n1(v[0] * 24) + ' giờ' : n1(v[0]) + ' ngày'}`).join(', ')}.</p>` : ''}${tut ? `<p class="sm">${tag(1, 'Xem lại')} Có bậc cần ít hơn hoặc bằng bậc trước nó. Bậc sau nên luôn cần nhiều hơn.</p>` : ''}<p class="sm mut">Đây là người mở game đánh suốt ngày đêm. Người chơi thật luôn chậm hơn.</p>`; };
const o = (d, t, ng) => `<label>${t}<input data-cg="${d}" ${ng ? 'data-n="1"' : ''} inputmode="decimal" value="${viet(doi[d] ?? lay(d, goc))}" class="${d in doi ? 'sua' : ''}"></label>`;
const nutDuoi = () => { const n = Object.keys(doi).length; return `<span>${n ? `Đã sửa ${n} chỗ` : 'Chưa sửa số nào'}</span><span class="btns"><button class="mi" data-a="cg-goc" ${n ? '' : 'disabled'}>Về gốc</button><button class="mi go" data-a="cg-chep" ${n ? '' : 'disabled'}>Chép số đã sửa</button></span>`; };
export const CANH_GIOI = () => `<div class="g">${p('s5', 'Bao lâu thì tới Hóa Thần', `<p class="sm">${tag(0, 'Game đang dùng')} Từ bản 0.9.0. Sửa ở đây chưa đổi được game ngay.</p><div id="cg-kq">${ketQua()}</div>`)}
${p('s3', 'Luật chung', `<div class="num">${o('tamPhap.moiCap', 'Tâm pháp mỗi cấp (0,02 là 2%)')}${o('tamPhap.toiDa', 'Tâm pháp cộng tối đa')}${o('vanCong.phutMoiNgay', 'Vận công mỗi ngày (phút)')}${o('vangMat.gio', 'Vắng mặt tích tối đa (giờ)')}</div>`)}
${p('s4', `Người nạp tiền ${tag(3, 'Đề xuất, chưa bật')}`, `<div class="num">${o('nap.theThang.tuVi', 'Thẻ tháng: thêm tu vi')}${o('nap.theThang.canCo', 'Thẻ tháng: thêm căn cơ')}${o('nap.danTuVi.gio', 'Đan tu vi: số giờ mỗi viên')}${o('nap.danTuVi.moiNgay', 'Đan tu vi: viên mỗi ngày', 1)}${o('nap.danCanCo.them', 'Đan căn cơ: thêm (1 là 100%)')}${o('nap.danCanCo.moiNgay', 'Đan căn cơ: viên mỗi ngày', 1)}</div>`)}
${p('', 'Từng bậc', `<p class="sm mut">Muốn lên bậc phải đầy cả hai: <b>tu vi</b> tự tích theo giờ, kể cả lúc tắt máy; <b>căn cơ</b> chỉ có khi đánh trận, tính theo phút.</p>${goc.canh.map((c, i) => `<div class="pa"><div class="h"><b>${TEN[c.ma] || esc(c.ma)}</b></div>${[['gio', 'Giờ tu vi'], ['phut', 'Phút căn cơ']].map(([f, t]) => `<span class="sm">${t}</span><div class="lv" style="grid-template-columns:repeat(auto-fit,minmax(62px,1fr))">${c[f].map((_, j) => o(`canh.${i}.${f}.${j}`, c.bac > 4 ? 'Tầng ' + (j + 1) : KY[j])).join('')}</div>`).join('')}</div>`).join('')}`)}
${p('', 'Dùng số đã sửa', '<p>Số cảnh giới chưa dán thẳng vào game được. Bấm Chép số đã sửa rồi dán vào khung chat, Claude sẽ đưa vào game.</p>')}<div id="dock">${nutDuoi()}</div></div>`;
document.addEventListener('change', e => { const t = e.target, d = t.dataset?.cg; if (!d) return; const v = docSo(t.value), xau = !Number.isFinite(v) || v < 0 || t.dataset.n && !Number.isInteger(v) || /^canh\./.test(d) && v <= 0;
  t.setAttribute('aria-invalid', xau); t.style.outline = xau ? '2px solid var(--bad)' : ''; if (xau) return bao('Số này không hợp lệ, vẫn giữ số cũ');
  if (v === lay(d, goc)) delete doi[d]; else doi[d] = v; nhap(); t.classList.toggle('sua', d in doi); $('#cg-kq').innerHTML = ketQua(); $('#dock').innerHTML = nutDuoi(); });
export const VIEC_CANH_GIOI = {
  'cg-goc': () => { doi = {}; nhap(); bao('Đã về số gốc'); },
  'cg-chep': async () => { const t = 'Số cảnh giới đã sửa: ' + JSON.stringify({ canhGioi: doi }); try { await navigator.clipboard.writeText(t); bao('Đã chép, bạn dán vào khung chat nhé'); } catch { bao('Máy không cho chép tự động'); } return 1; }
};
