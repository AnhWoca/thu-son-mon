// Khung trang: danh mục, bộ lọc, chuyển trang và nhận thao tác.
import { nguon } from './nguon.js';
import { NUOC, MAY, TRAN, THU } from './nguon-gia.js';
import { $, esc, so, docSo, bao, hop, dong, veBieu, xoaBieu, chi, GT, tag } from './ve.js';
import { XEM, XM, datNuoc, docNhatKy, nhatKyChoi } from './xem.js';
import { CHINH, C, VIEC_CHINH, suaO, chayThu, doChuong, nap, N, noiGame } from './chinh.js';
import { KHO, VIEC_KHO } from './kho.js';
import { CANH_GIOI, VIEC_CANH_GIOI, CO_CANH_GIOI } from './canh-gioi.js';
import { DK, F, U, o_, dsNguoi, dsLog } from './dieu-khien.js';
datNuoc(NUOC);
const NHOM = [
  ['Hôm nay', 'Hôm nay', '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>', [['tong-quan', 'Tổng quan']]],
  ['Duyệt thiết kế', 'Duyệt', '<path d="M4 5h16v14H4z"/><path d="M8 12l3 3 5-6"/>', [['duyet-ky-nang', 'Kỹ năng'], ['duyet-trang-bi', 'Trang bị'], ['duyet-quai', 'Quái'], ['duyet-trum', 'Trùm từng màn']]],
  ['Thống kê', 'Thống kê', '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', [['giu-chan', 'Giữ chân'], ['pheu', 'Phễu người mới'], ['man-choi', 'Từng màn chơi'], ['can-bang', 'Cân bằng'], ['kinh-te', 'Kinh tế'], ['doanh-thu', 'Doanh thu'], ['quang-cao', 'Quảng cáo'], ['xem-gacha', 'Gacha thực tế'], ['xem-su-kien', 'Kết quả sự kiện'], ['ky-thuat', 'Kỹ thuật'], ['nguon', 'Nguồn người chơi'], ['xem-ho-tro', 'Hỗ trợ và điểm'], ['chi-phi', 'Chi phí'], ['may-toi', 'Máy của tôi']]],
  ['Cân chỉnh', 'Chỉnh', '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', [['ky-nang', 'Kỹ năng'], ['nhan-vat', 'Nhân vật'], ['nhan-vat-phu', 'Nhân vật phụ'], ['bi-tich', 'Bí tịch và đồ'], ['quai', 'Quái và trùm'], ['tung-man', 'Từng màn'], ['thuong', 'Thưởng'], ['quay', 'Quay và cửa hàng'], ...(CO_CANH_GIOI ? [['canh-gioi', 'Cảnh giới']] : []), ['bo-so', 'Bộ số và mã']]],
  ['Người chơi', 'Người chơi', '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', [['tra-cuu', 'Tra cứu'], ['hop-thu', 'Hộp thư, đền bù'], ['ho-tro', 'Hỗ trợ'], ['giao-dich', 'Giao dịch'], ['ma-qua', 'Mã quà'], ['vi-pham', 'Vi phạm'], ['du-lieu', 'Dữ liệu cá nhân']]],
  ['Vận hành', 'Vận hành', '<path d="M12 3v9"/><path d="M6.500 6.500a8 8 0 1 0 11 0"/>', [['cong-tac', 'Công tắc, bảo trì'], ['thong-bao', 'Thông báo'], ['day', 'Thông báo đẩy'], ['su-kien', 'Sự kiện'], ['gacha', 'Gacha'], ['ab', 'Thử nghiệm A/B'], ['phien-ban', 'Phiên bản'], ['phan-quyen', 'Phân quyền'], ['nhat-ky', 'Nhật ký']]]
];
const loc = { r: 30, nuoc: '', may: '' }; let giai = false, D, S, trang = '', NK = null;
try { giai = localStorage.getItem('gw-giai') === '1'; NK = docNhatKy(localStorage.getItem('gw-nhat-ky') || '').j || null; } catch { /* không lưu được thì thôi */ }
const cat = (k, v) => { try { localStorage.setItem(k, v); } catch { /* chỉ giữ tới khi đóng trang */ } };
XEM['may-toi'] = () => `<div class="g">${NK ? nhatKyChoi(NK) : ''}<section class="p"><h2>${NK ? 'Nạp nhật ký mới hơn' : 'Xem số thật từ điện thoại của bạn'}</h2><p>Đây là trang duy nhất dùng số thật. Trong game, mở Cài đặt, bấm <b>Chép nhật ký chơi</b>, rồi dán vào ô dưới.</p><label>Nhật ký chơi<textarea id="f-nk" data-f>${esc(F['f-nk'] ?? '')}</textarea></label><div class="btns"><button class="go" data-a="nk">Đọc nhật ký</button>${NK ? '<button data-a="nkxoa">Xoá khỏi trang này</button>' : ''}</div></section></div>`;
const tim = id => { for (const n of NHOM) for (const t of n[3]) if (t[0] === id) return [n, t]; };
function khung() {
  const [n, t] = tim(trang), cur = c => c ? ' aria-current="page"' : '', xem = n === NHOM[0] || n === NHOM[2] && trang !== 'may-toi';
  document.title = 'Quản lý game mẫu';
  $('#side').innerHTML = `<span class="lg">Quản lý game</span><p>${tag(1, 'Số liệu giả')}</p>` + NHOM.map(g => `<b><svg viewBox="0 0 24 24" aria-hidden="true">${g[2]}</svg>${g[0]}</b>${g[3].map(x => `<a href="#${x[0]}"${cur(x === t)}>${x[1]}</a>`).join('')}`).join('');
  $('#bot').innerHTML = NHOM.map(g => `<a href="#${g[3][0][0]}"${cur(g === n)}><svg viewBox="0 0 24 24" aria-hidden="true">${g[2]}</svg>${g[1]}</a>`).join('');
  $('#chips').innerHTML = n[3].length > 1 ? n[3].map(x => `<a href="#${x[0]}"${cur(x === t)}>${x[1]}</a>`).join('') : '';
  const that = n === NHOM[1] ? 'Hình chạy thật từ game' : n === NHOM[3] ? 'Số thật của game' : trang === 'may-toi' ? 'Số thật từ máy bạn' : `Số liệu giả, ngày ${D.ngay} sau ra mắt`;
  $('#top').innerHTML = `<div><h1>${t[1]}</h1><span class="who">${that}</span></div>${N.mo ? '<button data-a="vegame">Vào game</button>' : ''}${xem ? `<button data-a="giai" aria-pressed="${giai}">Giải thích</button><div class="f"><select data-l="r" aria-label="Khoảng ngày">${[7, 30, 90].map(v => `<option value="${v}"${v === loc.r ? ' selected' : ''}>${v} ngày</option>`).join('')}</select><select data-l="nuoc" aria-label="Nước"><option value="">Mọi nước</option>${NUOC.map(v => `<option${v[0] === loc.nuoc ? ' selected' : ''}>${v[0]}</option>`).join('')}</select><select data-l="may" aria-label="Loại điện thoại"><option value="">Mọi máy</option>${MAY.map(v => `<option${v[0] === loc.may ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></div>` : n === NHOM[4] || n === NHOM[5] ? '<button data-a="reset">Đặt lại mẫu</button>' : ''}`;
  { const s = $('#side'), a = s.querySelector('[aria-current]'); if (a.offsetTop + 40 > s.scrollTop + s.clientHeight || a.offsetTop < s.scrollTop) s.scrollTop = a.offsetTop - s.clientHeight / 2; }
  $('#chips [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function ve() { xoaBieu(); chi(); $('#app').innerHTML = (XEM[trang] || KHO[trang] || (trang === 'canh-gioi' && CANH_GIOI) || CHINH[trang] || DK[trang])(D, S); $('#app').classList.toggle('giai', giai); veBieu(); }
let luot = 0;
async function tai() { const l = ++luot, d = await nguon.tai({ ...loc }), s = await nguon.trangThai(); if (l !== luot) return; D = d; S = s; khung(); ve(); }
const di = () => { const id = location.hash.slice(1).replace(/^quan-ly\/?/, ''), moi = tim(id) ? id : 'tong-quan', doi = moi !== trang; trang = moi; if ($('#dlg').open) dong(); return tai().then(() => { if (doi) scrollTo(0, 0); }); };
async function lam(viec, d, ok = 'Đã xong và ghi vào nhật ký') { const r = await nguon.lam(viec, d); if (!r.ok) { bao(r.loi); return false; } S = await nguon.trangThai(); if ($('#dlg').open) dong(); ve(); bao(ok); return true; }
const v = id => F[id] ?? $('#' + id)?.value ?? '', n = id => docSo(v(id)), xoa = (...a) => a.forEach(k => delete F[k]);
const hoi = (t, h, nut, kieu = 'go') => hop(`<h2>${t}</h2>${h}<div class="btns">${nut}<button data-a="dong">Thôi</button></div>`);
const thu = () => ({ to: v('th-to') || 'Tất cả', ai: v('th-ai').trim(), t: v('th-t'), n: v('th-n'), sl: n('th-sl'), han: v('th-han') === '' ? 7 : n('th-han') });
const MAU = { 'Văng game': 'Chào bạn, lỗi này do bản 1.3.1 trên máy ít bộ nhớ. Chúng tôi đang sửa và sẽ gửi quà bù khi xong.', 'Nạp tiền': 'Chào bạn, đơn của bạn đã được phát bù kèm 50 linh thạch. Bạn mở hộp thư để nhận nhé.', 'Góp ý độ khó': 'Cảm ơn bạn đã góp ý. Đội đang xem lại màn này, bạn thử dồn thẻ vào một bí kíp trong lúc chờ nhé.' };
const VIEC = {
  dong: () => dong(), vegame: async () => (await import('./mo.js')).veGame(), ch: e => { XM.ch = +e.dataset.c; ve(); }, giai: () => { giai = !giai; cat('gw-giai', giai ? '1' : '0'); khung(); ve(); },
  gt: e => { const g = GT[e.dataset.k]; hop(`<h2>${g.l}</h2><p style="font-size:26px;font-weight:700;line-height:1.1">${g.v} ${tag(g.s)}</p><p>${g.nghia}</p><p><b>Lo khi</b> ${g.lo}</p><button data-a="dong">Đóng</button>`); },
  reset: () => hoi('Đặt lại trang mẫu?', '<p>Mọi thứ bạn bấm thử ở phần Người chơi và Vận hành sẽ về như ban đầu. Số đã sửa ở phần Cân chỉnh được giữ nguyên, trừ các bộ số đã lưu.</p>', '<button class="go" data-a="reset2">Đặt lại</button>'),
  reset2: async () => { S = await nguon.veGoc(); Object.keys(F).forEach(k => delete F[k]); dong(); ve(); bao('Đã đặt lại'); },
  lam: e => { const { v: viec, hoi: h, a, ...d } = e.dataset; for (const k of ['i', 'pt']) if (k in d) d[k] = +d[k]; if (h) { VIEC.tiep = () => lam(viec, d); return hoi('Bạn chắc chứ?', `<p>${esc(h)}</p>`, '<button class="go" data-a="tiep">Vẫn làm</button>'); } return lam(viec, d); },
  ai: e => { U.ai = e.dataset.id; ve(); },
  thucho: e => { F['th-to'] = 'Một người'; F['th-ai'] = e.dataset.id; location.hash = 'hop-thu'; },
  khoa: e => { const x = S.ng.find(q => q.id === e.dataset.id); hoi(`Khoá ${esc(x.ten)}?`, '<p>Người chơi sẽ không vào game được cho tới khi bạn mở khoá.</p><label>Lý do<input id="ly" placeholder="Ví dụ: sửa số linh thạch"></label>', `<button class="no" data-a="khoa2" data-id="${x.id}">Khoá</button>`); },
  khoa2: e => lam('khoa', { id: e.dataset.id, ly: $('#ly').value }),
  ghichu: e => lam('ghiChu', { id: e.dataset.id, n: $('#gc-n').value }),
  thu1: () => lam('guiThu', { ...thu(), chiThu: 1 }, 'Đã gửi vào tài khoản thử của bạn'),
  thu2: () => { const t = thu(); if (t.to !== 'Một người' && S.daThu !== JSON.stringify([t.t, t.n, t.sl, t.han])) return bao('Phải gửi thử cho mình trước. Sửa thư sau khi thử thì phải thử lại.'); hoi('Gửi thật?', `<p>Gửi "${esc(t.t)}" kèm <b>${so(t.sl)} linh thạch</b> cho <b>${esc(t.to === 'Một người' ? t.ai : t.to.toLowerCase())}</b>. ${$('#th-tong').textContent}</p>${t.sl > TRAN ? `<label>Vượt trần ${TRAN}. Gõ lại số linh thạch để xác nhận<input id="go" inputmode="numeric"></label>` : ''}`, '<button class="go" data-a="thu3">Gửi</button>'); },
  thu3: () => lam('guiThu', { ...thu(), go: docSo($('#go')?.value ?? '') }, 'Đã gửi thư (mẫu, không ai nhận thật)'),
  henBt: async () => { if (await lam('henBt', { luc: v('bt-luc'), phut: n('bt-phut'), qua: n('bt-qua'), ly: v('bt-ly') })) xoa('bt-luc', 'bt-phut', 'bt-qua', 'bt-ly'); },
  batBuoc: () => lam('batBuoc', { v: v('bb') }),
  dangTb: async () => { if (await lam('dangTb', { t: v('tb-t'), n: v('tb-n'), nn: v('tb-nn') })) { xoa('tb-t', 'tb-n', 'tb-nn'); ve(); } },
  henDay: async () => { if (await lam('henDay', { t: v('dy-t'), gio: v('dy-g'), toi: v('dy-n') })) { xoa('dy-t'); ve(); } },
  taoSk: async () => { if (await lam('taoSk', { ten: v('sk-ten'), ta: v('sk-m'), tu: n('sk-tu'), den: n('sk-den') })) { xoa('sk-ten'); ve(); } },
  taoMa: async () => { if (await lam('taoMa', { ma: v('mq-m'), qua: n('mq-q'), luot: n('mq-l'), han: n('mq-h') })) { xoa('mq-m'); ve(); } },
  gacha: () => { const tl = [0, 1, 2, 3].map(i => n('gc-' + i)), bh = n('gc-bh'); hoi('Đổi tỷ lệ gacha?', `<p>Từ ${S.gc.tl.map(x => String(x).replace('.', ',')).join(' / ')} thành <b>${tl.map(x => Number.isFinite(x) ? String(x).replace('.', ',') : '?').join(' / ')}</b>. Bảo hiểm ${S.gc.bh} thành <b>${Number.isFinite(bh) ? bh : '?'}</b> lượt.</p><p class="sm">Trang công bố đổi theo ngay. Nên báo trước cho người chơi.</p>`, '<button class="go" data-a="gacha2">Áp dụng</button>'); },
  gacha2: async () => { if (await lam('gacha', { tl: [0, 1, 2, 3].map(i => n('gc-' + i)), bh: n('gc-bh') })) { xoa('gc-0', 'gc-1', 'gc-2', 'gc-3', 'gc-bh'); ve(); } },
  mau_: e => { const i = +e.dataset.i; F['ht-' + i] = MAU[S.ht[i].loai]; ve(); },
  traLoi: e => lam('traLoi', { i: +e.dataset.i, n: v('ht-' + e.dataset.i) }),
  thu: () => { if (trang === 'tung-man') return VIEC.dochuong(); if (!$('#kq')) location.hash = 'ky-nang'; return chayThu(() => { if (CHINH[trang]) ve(); }); }, dochuong: () => doChuong(() => { if (CHINH[trang]) ve(); }),
  chep: async () => { const o = $('#o-ma'); try { await navigator.clipboard.writeText(o.value); bao('Đã chép mã'); } catch { o.focus(); o.select(); bao('Máy không cho chép tự động. Mã đã được bôi đen, hãy bấm Sao chép.'); } },
  luuban: async () => { const t = v('f-bo').trim(); if (!Object.keys(C.doi).length) return bao('Chưa sửa số nào để lưu'); if (!t) return bao('Đặt tên cho bộ số trước'); if (await lam('luuBan', { ten: t, doi: structuredClone(C.doi) }, 'Đã lưu bộ số')) { xoa('f-bo'); ve(); } },
  dungban: e => { nap(structuredClone(S.ban[e.dataset.i].doi)); ve(); bao('Đã nạp bộ số'); },
  xoaban: e => { VIEC.tiep = () => lam('xoaBan', { i: +e.dataset.i }); hoi('Xoá bộ số này?', '<p>Không lấy lại được.</p>', '<button class="no" data-a="tiep">Xoá</button>'); },
  dan: () => { let j = null; try { j = JSON.parse(v('f-dan')); } catch { /* báo ở dưới */ } const r = j && nap(j); if (!r) return bao('Mã không đọc được. Hãy chép lại đủ cả đoạn.'); xoa('f-dan'); ve(); bao(r[1] ? `Nạp ${r[0]} chỗ, bỏ qua ${r[1]} chỗ game không có` : `Đã nạp ${r[0]} chỗ sửa`); },
  nk: () => { const r = docNhatKy(v('f-nk')); if (r.loi) return bao(r.loi); NK = r.j; cat('gw-nhat-ky', JSON.stringify(NK)); xoa('f-nk'); ve(); bao('Đã đọc nhật ký'); },
  nkxoa: () => { NK = null; cat('gw-nhat-ky', ''); ve(); }
};
Object.assign(VIEC, VIEC_KHO);
for (const [k, f] of Object.entries({ ...VIEC_CHINH, ...VIEC_CANH_GIOI })) VIEC[k] = e => { if (!f(e, () => { if (CHINH[trang]) ve(); })) ve(); if (k === 'goc1' && $('#dlg').open) VIEC_CHINH.xemdoi(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) VIEC[b.dataset.a]?.(b); });
document.addEventListener('input', e => { const t = e.target; if ('f' in t.dataset) { F[t.id] = t.value; const xt = $('#app .ph'); if (xt && t.tagName !== 'SELECT') { const m = document.createElement('template'); m.innerHTML = DK[trang](D, S); xt.innerHTML = m.content.querySelector('.ph').innerHTML; } if (t.id === 'th-sl') { const m = $('#th-tong'), k = docSo(t.value) || 0, q = +m.textContent.split(' người')[0].replace(/\D/g, ''); m.textContent = `Tới ${so(q)} người, tổng cộng ${so(q * k)} linh thạch.`; } } if (t.dataset.p) suaO(t); if (t.id === 'tim') { U.tim = t.value; $('#ds-ng').innerHTML = dsNguoi(S); } if (t.id === 'loc-log') { U.log = t.value; $('#ds-log').innerHTML = dsLog(S); } });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.l) { loc[t.dataset.l] = t.dataset.l === 'r' ? +t.value : t.value; tai(); } else if (t.dataset.c) { C[t.dataset.c] = /^(dh|sc|sp|ki|ba|th)$/.test(t.dataset.c) ? t.value : +t.value; } else if (t.dataset.q) { const [i, j] = t.dataset.q.split(',').map(Number); lam('quyen', { i, j }); } else if (t.dataset.p) { if (!suaO(t)) bao('Số này không hợp lệ, game vẫn giữ số cũ'); } else if ('f' in t.dataset && DK[trang] && t.tagName === 'SELECT') { F[t.id] = t.value; const y = document.activeElement?.id; ve(); if (y) document.getElementById(y)?.focus(); } });
document.addEventListener('pointerover', e => { const b = e.target.closest?.('[data-t]'); if (b) { const r = b.getBoundingClientRect(); chi(b.dataset.t, r.left + r.width / 2, r.top - 14); } else if (!e.target.closest?.('.ch')) chi(); });
$('#dlg').addEventListener('click', e => { if (e.target === e.currentTarget) dong(); });
let rong = innerWidth; addEventListener('resize', () => { if (innerWidth !== rong) { rong = innerWidth; veBieu(); } });
addEventListener('hashchange', di);
self.claude?.hot?.snapshot?.(() => ({ F: Object.fromEntries(Object.entries(F).filter(([, x]) => typeof x === 'string')) }));
self.claude?.hot?.ready?.(d => { if (d?.F) { Object.assign(F, d.F); if (S) ve(); } });
await di();
noiGame(() => { if (CHINH[trang]) ve(); });
