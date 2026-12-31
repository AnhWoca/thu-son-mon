// Tên màn và tên quái, lấy từ kịch bản thật của game.
import { CHU, DS_MAN } from './game.js';
const chu = await fetch(new URL('../../game/du-lieu/chu-kich-ban.vi.json', import.meta.url)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
export const TEN_MAN = Array.from({ length: 30 }, (_, i) => chu[`man.${i + 1}.ten`] || `Màn ${i + 1}`);
export const tenQuai = k => { const g = k.replace(/[+*]$/, ''), t = chu[`quai.${g}.ten`] || CHU[`quai.${g}.ten`] || g; return g === k ? t : k.endsWith('*') ? `${t} trùm màn` : CHU['quai.tinhanh'].replace('{0}', t); };
export const DS_QUAI = [...new Set(DS_MAN.flatMap(m => m.dot.flatMap(w => w[1].map(q => q[0]))))]; // những loại có mặt trong các màn, theo thứ tự gặp
export const taQuai = k => chu[`quai.${k.replace(/[+*]$/, '')}.ta`] || '';
export const tenTrum = m => chu[`man.${m.id}.trum`] || tenQuai(m.trum);
