// Hình và tên của mọi thứ sưu tầm được, dùng chung cho màn quay, bảng trang bị và bảng bí tịch
import { NHAN_VAT, SAO_NV } from './nhan-vat.js';
import { MON, coSao } from './kho-do.js';
import { t } from './chu/index.js';
// Dấu trên bìa sách, mỗi cuốn một dấu
const DAU = {
  phan: 'M12 5v14M12 5l-2 4h4zM7 8v9M17 8v9', anh: 'M7 6v12M10 5v14M13 6v12M16 7v10', doc: 'M12 3l2.500 4v9h-5V7zM8 16h8M12 16v5', loitam: 'M13 3l-6 10h4l-1 8 7-11h-4z', nguyet: 'M15 4a8 8 0 1 0 4 12A7 7 0 0 1 15 4z', dan: 'M12 3c4 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 1 1 1 2 2 2 1-3 0-5 1-8z'
};
export const sachHinh = id => `<svg class="sach" viewBox="0 0 48 60" aria-hidden="true"><path d="M6 6q0-3 3-3h33v46H10q-4 0-4 4z" fill="color-mix(in srgb,var(--h) 60%,#141a2b)" stroke="#e9d8a6" stroke-width="1.6"/><path d="M6 53q0 4 4 4h32v-8" fill="#f4ead0" stroke="#e9d8a6" stroke-width="1.6"/><path d="M12 3v46" stroke="#e9d8a688" stroke-width="1.6"/><g transform="translate(15.500 14)" stroke="#fff3c9" stroke-width="1.7"><path d="${DAU[id]}"/></g></svg>`;
// Hàng sao: sao đã có màu vàng, sao chưa có màu tối
export const saoHinh = (n, max) => '★'.repeat(n) + `<q>${'★'.repeat(max - n)}</q>`;
let ai = 'van'; export const theoNguoi = who => { ai = who; }; // ảnh trang phục theo Nam hay Nữ
export const hinhAo = id => `<img class="ao" src="./tranh/trang-phuc/${id}-${ai}.webp" alt="">`;
export const tenMon = id => t(Object.hasOwn(NHAN_VAT, id) ? 'nhanvat.' + id : MON[id].loai === 'ao' ? 'tao.ao.' + id : MON[id].loai === 'sach' ? id + '.name' : 'mac.' + id);
export const hinhMon = id => Object.hasOwn(NHAN_VAT, id) ? `<img src="./tranh/nhan-vat/${id}.webp" alt="">` : MON[id].loai === 'ao' ? hinhAo(id) : MON[id].loai === 'sach' ? sachHinh(id) : `<img src="./tranh/trang-bi/${id}.webp" alt="">`;
// Đã mở phần quay thì món nào có bậc cũng phải có trong kho mới dùng được; món không có trong bảng (kiếm gốc, Phân Quang) lúc nào cũng dùng được
export const coMon = (app, id) => !app.flags.gacha || !Object.hasOwn(MON, id) || app.save.s.nv.includes(id) || app.save.s.do.includes(id);
// Hàng nâng sao của một món đang có, dùng trong bảng chọn
export const hangSao = (app, id) => { const s = app.save.s; if (!coSao(id) || !s.do.includes(id)) return ''; const n = s.sao[id] || 1, can = SAO_NV.can[n - 1], m = s.manh[id] || 0; return `<div class="sm"><b>${saoHinh(n, SAO_NV.max)}</b><span>${can ? t('mon.manh', m, can) : t('doi.manhdu')}</span>${can ? `<button data-nang="${id}" ${m < can ? 'disabled' : ''}>${t('doi.nang')}</button>` : ''}</div>`; };
