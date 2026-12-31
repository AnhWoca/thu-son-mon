// Đọc, kiểm và ghi số của game theo đường dẫn, ví dụ "SKILLS.phan.k", "CFG.hero.atk" hoặc "MAN.12.mau".
import { GOC } from './game.js';
export const lay = (d, goc = GOC) => d.split('.').reduce((o, k) => o != null && Object.hasOwn(o, k) ? o[k] : undefined, goc);
const laSo = v => typeof v === 'number' && Number.isFinite(v);
// Giá trị mới phải cùng kiểu: số thay số, dãy số thay dãy số cùng độ dài.
export const hopLe = (d, v) => { const g = lay(d); return laSo(g) ? laSo(v) && v >= 0 : Array.isArray(g) && g.every(laSo) && Array.isArray(v) && v.length === g.length && v.every(x => laSo(x) && x >= 0); };
export const ghi = (doi, goc = GOC) => { for (const [d, v] of Object.entries(doi)) { if (!hopLe(d, v)) continue; const p = d.split('.'), c = p.pop(), o = lay(p.join('.'), goc); Array.isArray(v) ? o[c].splice(0, v.length, ...v) : o[c] = v; } };
