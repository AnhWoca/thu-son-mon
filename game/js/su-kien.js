// Ghi sự kiện: cả game chỉ gọi một hàm này. Bản hiện tại lưu trong máy, sau này đổi phần gửi là xong. Danh mục theo docs/17.
import { VERSION } from './so-lieu.js';
export const DANH_MUC = { // tên sự kiện: các trường được phép kèm
  mo_game: ['lan_dau'], buoc_huong_dan: ['buoc', 'bo'], tai_xong: ['giay'], tao_nhan_vat: ['ai', 'chinh_mat', 'toc', 'mau', 'ao', 'tuoi', 'rau', 'bac'], doi_doi: ['doi'], nang_sao: ['ai', 'sao'], quay_gacha: ['bang', 'luot', 'bac', 'moi', 'tong'], ra_tran: ['man', 'ai', 'thu', 'dot'], khep_doi: ['man', 'so', 'dot'], doi_sach: ['chinh', 'phu'], tam_ma: ['that', 'thang', 'canh_gioi', 'cong'], doi_trang_bi: ['kiem', 'bao', 'thu', 'ao'], vao_tran: ['man', 'lan_thu', 'ai', 'canh_gioi', 'doi', 'sach', 'kiem', 'bao', 'thu'], chon_the: ['man', 'dua_ra', 'chon', 'cap', 'lan'], doi_the: ['man', 'dua_ra', 'qc', 'lan'], dung_chieu_cuoi: ['man', 'tu_dong', 'dot'], doi_toc_do: ['muc'],
  het_tran: ['man', 'ket_qua', 'giay', 'dot', 'cong', 'seed', 'cap', 'lan_chon', 'ha', 've_day', 've_tay', 've_may', 've_vong', 've_huy'], nhan_thuong: ['man', 'kieu', 'vang', 'lt', 'phieu', 'manh'], nang_cap: ['loai', 'bac'], xem_quang_cao: ['cho', 'ket_qua'], doi_cua_hang: ['mon'], doi_cai_dat: ['muc', 'gia_tri'], do_muot: ['man', 'tb', 'thap', 'net', 'hinh'], do_may: ['muc', 'tb', 'cham'], nhan_treo: ['phut', 'vang', 'manh'], nhan_ruong: ['chuong', 'sao', 'vang', 'lt', 'phieu'], nhan_viec: ['ky', 'viec', 'vang', 'lt', 'phieu'], loi: ['tin', 'man_hinh'], chinh_so: ['dung', 'sai']
};
const KEY = 'gw-su-kien', MAX = 600, ma = () => Math.random().toString(36).slice(2, 10), doc = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const tk = doc('gw-ma', null) || (() => { const m = ma() + ma(); ghi('gw-ma', m); return m; })(), phien = ma(), dong = doc(KEY, []); let hen = 0;
const chung = () => { const u = navigator.userAgent; return { tk, nn: document.documentElement.lang, nuoc: Intl.DateTimeFormat().resolvedOptions().timeZone, may: (/\(([^)]*)\)/.exec(u)?.[1] || '').slice(0, 80), hdh: /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'macOS' : 'khac' }; };
export function ghiSuKien(ten, duLieu = {}) {
  const f = DANH_MUC[ten]; if (!f) return console.warn('su kien ngoai danh muc', ten); dong.push({ gio: Date.now(), phien, ban: VERSION, ten, dl: Object.fromEntries(f.filter(k => duLieu[k] !== undefined).map(k => [k, duLieu[k]])) });
  if (dong.length > MAX) dong.splice(0, dong.length - MAX); clearTimeout(hen); hen = setTimeout(() => ghi(KEY, dong), 800);
}
export const xuatSuKien = () => JSON.stringify({ kieu: 'gw-su-kien', v: 1, chung: chung(), dong });
export const luuNgay = () => ghi(KEY, dong);
addEventListener('error', e => ghiSuKien('loi', { tin: String(e.message).slice(0, 200), man_hinh: document.body.dataset.scr })); addEventListener('unhandledrejection', e => ghiSuKien('loi', { tin: String(e.reason?.message || e.reason).slice(0, 200), man_hinh: document.body.dataset.scr })); addEventListener('pagehide', luuNgay);
