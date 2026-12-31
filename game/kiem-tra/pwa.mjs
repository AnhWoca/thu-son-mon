// Kiểu tóc phụ (Hair-….bin, 0,65 MB mỗi tệp) không giữ sẵn: chọn kiểu nào thì sw.js giữ kiểu đó.
// Ghi danh sách tệp và phiên bản vào sw.js. Dùng: node kiem-tra/pwa.mjs (thêm --soat để chỉ kiểm, không ghi)
import fs from 'fs'; import { VERSION } from '../js/so-lieu.js';
const G = new URL('../', import.meta.url), di = d => fs.readdirSync(new URL(d, G), { withFileTypes: true }).flatMap(e => e.isDirectory() ? di(d + e.name + '/') : [d + e.name]);
const tep = ['./', 'manifest.webmanifest', 'cau-hinh.json', 'giao-dien.css', ...['js/', 'du-lieu/', 'bieu-tuong/', 'tranh/', 'kieu-chu/'].flatMap(di)].filter(t => !/\/Hair-/.test(t)).sort(), f = new URL('sw.js', G), cu = fs.readFileSync(f, 'utf8');
const moi = cu.replace(/^const PB = .*$/m, `const PB = 'gw-${VERSION}';`).replace(/^const TEP = .*$/m, `const TEP = ${JSON.stringify(tep)};`);
if (process.argv.includes('--soat')) { if (moi !== cu) { console.log('sw.js đã cũ, chạy: node kiem-tra/pwa.mjs'); process.exit(1); } console.log(`sw.js khớp, ${tep.length} tệp`); } else { fs.writeFileSync(f, moi); console.log(`đã ghi ${tep.length} tệp, bản ${VERSION}`); }
