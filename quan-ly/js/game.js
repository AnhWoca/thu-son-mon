// Cầu nối duy nhất tới mã và dữ liệu của game. Đổi chỗ thư mục game thì chỉ sửa tệp này và ten-man.js.
import { GOC } from '../../game/js/chinh.js';
import { dungMan } from '../../game/js/man.js';
import { napLuat } from '../../game/js/so-lieu.js';
import { THU } from '../../game/js/tran-so-lieu.js';
// Mã chỉnh số của game có nhận số thần thú chưa. Chưa nhận thì ở đây vẫn sửa và đánh thử được, chỉ không dán vào game được.
export const THU_VAO_GAME = 'THU' in GOC; GOC.THU ??= THU;
export { GOC };
export { TIERS, DS_THU } from '../../game/js/tran-so-lieu.js';
export { battleCfg, thuong, manTamMa, SAO } from '../../game/js/man.js';
export { upCost, chiaVang, LUAT, MAN_THU, FLAGS, TIEN_THU, VERSION } from '../../game/js/so-lieu.js';
export { NHAN_VAT, HANG, TANG, SAO_NV } from '../../game/js/nhan-vat.js';
export { createSim } from '../../game/js/sim.js';
export { default as CHU } from '../../game/js/chu/vi.js';
export const { CFG, SKILLS, PICKS, TU, PAY, VIEC, SACH, HIEU, KIEM, BAO, TAM_MA, CUOI, QUAY } = GOC;
const doc = f => fetch(new URL('../../game/du-lieu/' + f, import.meta.url)).then(r => r.ok ? r.json() : null).catch(() => null);
const [quai, luat, canh, ...chuong] = await Promise.all(['quai.json', 'luat-man.json', 'canh-gioi.json', ...[1, 2, 3].map(i => `man/chuong-${i}.json`)].map(doc));
napLuat(canh);
// Nạp bảng quái và các màn vào đúng chỗ như game làm lúc mở, để đường dẫn trong mã chỉnh số khớp với game
const d = dungMan(quai, chuong.filter(Boolean), luat);
CFG.mobs = d.mobs; GOC.MAN = Object.fromEntries(d.man.map(m => [m.id, m]));
export const DS_MAN = d.man;
