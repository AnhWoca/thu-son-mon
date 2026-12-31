// Lấy chữ theo khoá. Thêm ngôn ngữ: tạo tệp cùng khoá với vi.js rồi khai trong LANGS. Thiếu khoá thì lùi về tiếng Việt.
import vi from './vi.js';
// 'gia' là ngôn ngữ giả: chữ dài thêm 40% và có dấu ngoặc, dùng để soát chỗ tràn chữ hoặc chỗ còn sót chữ trong code
const gia = new Proxy({}, { has: (_, k) => k in vi, get: (_, k) => typeof vi[k] === 'string' ? '[' + vi[k] + '~'.repeat(Math.ceil(vi[k].length * .4)) + ']' : undefined });
export const LANGS = { vi: { ten: 'Tiếng Việt', loc: 'vi-VN', chu: vi }, gia: { ten: '[~~~]', loc: 'vi-VN', chu: gia } };
let ma = 'vi'; try { const l = JSON.parse(localStorage.getItem('tsm-nn')); if (LANGS[l]) ma = l; } catch {}
const them = {}; // chữ nạp thêm từ tệp dữ liệu: tên quái, tên màn, lời thoại
export const themChu = o => { for (const [k, v] of Object.entries(o || {})) if (typeof v === 'string') them[k] = v; };
export const nn = () => ma, loc = () => LANGS[ma].loc, has = k => k in vi || k in them;
export const setLang = l => { if (!LANGS[l]) return; ma = l; try { localStorage.setItem('tsm-nn', JSON.stringify(l)); } catch {} };
export const t = (k, ...a) => (LANGS[ma].chu[k] ?? them[k] ?? vi[k] ?? k).replace(/\{(\d)\}/g, (_, i) => a[i] ?? '');
// Điền chữ vào trang: data-t là nội dung, data-ta là nhãn cho máy đọc màn hình, data-tp là chữ gợi ý trong ô nhập
export const dienChu = (goc = document) => { goc.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); goc.querySelectorAll('[data-ta]').forEach(e => e.setAttribute('aria-label', t(e.dataset.ta))); goc.querySelectorAll('[data-tp]').forEach(e => e.placeholder = t(e.dataset.tp)); if (goc === document) document.documentElement.lang = ma === 'gia' ? 'vi' : ma; };
