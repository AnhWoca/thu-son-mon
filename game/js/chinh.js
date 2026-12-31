// Chỉnh số từ xa: mỗi dòng là một đường dẫn và giá trị mới, ví dụ { "SKILLS.phan.k": [...], "CFG.tower.dmg.0": 8 }.
// Chỉ nhận đường dẫn có thật, cùng kiểu, cùng độ dài. Sai thì bỏ qua và ghi vào danh sách sai, game vẫn chạy số gốc.
import { VE, CFG, SKILLS, SACH, HIEU, KIEM, BAO, THU, TAM_MA, BOONS, PICKS, CUOI } from './tran-so-lieu.js';
import { NHAN_VAT, HANG, SAO_NV } from './nhan-vat.js';
import { QUAY } from './kho-do.js';
import { TU, ADS, SHOP, ENERGY, PAY, GIA, PHIEU, VIEC, TREO, RUONG } from './so-lieu.js';
export const GOC = { VE, CFG, SKILLS, SACH, HIEU, KIEM, BAO, THU, TAM_MA, BOONS, PICKS, CUOI, NHAN_VAT, HANG, SAO_NV, QUAY, TU, ADS, SHOP, ENERGY, PAY, GIA, PHIEU, VIEC, TREO, RUONG, MAN: {} }; // MAN: các màn theo mã, điền lúc nạp dữ liệu màn
const hop = (a, b) => { // giá trị mới có cùng dáng với giá trị cũ không
  if (typeof a === 'function' || a === undefined || typeof a !== typeof b || (a === null) !== (b === null)) return false;
  if (typeof b === 'number') return Number.isFinite(b); if (typeof b !== 'object' || b === null) return typeof b !== 'string' || b.length < 200;
  if (Array.isArray(a) !== Array.isArray(b)) return false; if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => hop(x, b[i])); return Object.keys(b).every(k => Object.hasOwn(a, k) && hop(a[k], b[k])) && Object.keys(a).every(k => Object.hasOwn(b, k));
};
export function chinhSo(bang) {
  const dung = [], sai = []; for (const [d, v] of Object.entries(bang && typeof bang === 'object' ? bang : {})) { const p = d.split('.'), k = p.pop(); let o = { ...GOC }; for (const q of p) o = o && typeof o === 'object' && Object.hasOwn(o, q) ? o[q] : undefined; if (p.length && o && typeof o === 'object' && Object.prototype.propertyIsEnumerable.call(o, k) && hop(o[k], v)) { o[k] = v; dung.push(d); } else sai.push(d); } return { dung, sai };
}
