// Ngoại hình người chơi tự chọn: kiểu tóc, màu tóc, màu da, trang phục. Thêm kiểu mới thì thêm một mục ở đây và một dòng chữ ở chu/.
// Bộ theo cảnh giới và bộ từ bảng quay có mã bắt đầu bằng 'ao-', phải có trong kho mới mặc được (kho-do.js); phi kiếm nằm riêng ở LOOKS[..].sword nên đổi đồ không đụng tới kiếm.
import { LOOKS, KIEM_HINH } from './look.js';
import { AN_KY, MAU_AN, MAU_TOC, DA as DA_MOI, KHUON, KIEU_MAT, MAT_HOP, TUOI, RAU, BAC } from './nguoi/nguoi.js';
export { AN_KY, MAU_AN, MAU_TOC, DA_MOI, KHUON, KIEU_MAT, MAT_HOP, TUOI, RAU, BAC };
// Chỉnh khuôn mặt của nhân vật kiểu mới: [mục, góc quay xem, các thanh 0 tới 100]. Lưu ở save.s.mat, tách khỏi bộ số của kiểu cũ (save.s.faces).
export const MAT_UI = [['khuon', -.2, []], ['kieu', -.12, []], ['da', -.3, []], ['mat', -.12, ['matTo', 'matDai', 'matXa', 'matCao', 'matXech', 'trongTo']], ['may', -.12, ['mayCao', 'mayXech', 'mayDay']], ['mui', -.8, ['muiCao']], ['mieng', -.3, ['miengRong', 'miengCao', 'cuoi', 'moiDam']], ['ham', -.4, ['maHong', 'hamRong', 'camDai']]];
export const MAT0 = { ...Object.fromEntries(MAT_UI.flatMap(t => t[2]).map(k => [k, 50])), hue: 'goc', khuon: 'goc', kieuMat: 'goc' }; // khuon, kieuMat: khuôn mặt và dáng mắt chọn sẵn, các thanh kéo cộng thêm lên trên
export const sachMat = m => { const o = {}; for (const k in MAT0) { const v = m?.[k]; if (k === 'khuon' ? KHUON.van.includes(v) || KHUON.lan.includes(v) : k === 'kieuMat' ? KIEU_MAT.includes(v) : k === 'hue' ? typeof v === 'string' && v.length < 9 : Number.isFinite(v) && v >= 0 && v <= 100) o[k] = v; } return o; };
export const TOC = ['duoi', 'nua', 'xoa', 'bui']; // buộc đuôi ngựa cao, búi nửa đầu, xoã dài, búi gọn
export const MAU = { den: ['#4b454d', '#5b545e'], nau: ['#7a5442', '#946a52'], bac: ['#c9ced8', '#e6eaf2'], lam: ['#3f5a8c', '#5f7fb8'], tim: ['#6a4a86', '#8a68a8'] };
// Màu da. 'goc' là da sẵn của từng nhân vật. skin: da, tai: lòng tai, lip: môi [màu, viền, độ đậm], blush: má hồng [màu, độ đậm]
export const DA = {
  goc: null,
  su: { skin: '#fff3ec', tai: '#f6bfb0' },
  hong: { skin: '#ffd8ca', tai: '#ee9f8c' },
  mat: { skin: '#eebd94', tai: '#d98f6c', blush: ['222,120,92', .26] },
  nau: { skin: '#c78a62', tai: '#a8623f', lip: ['#b5685a', '#8a4538', .8], blush: ['190,84,60', .28] },
  dam: { skin: '#8d5a40', tai: '#6e3c28', lip: ['#8f4a42', '#5c2822', .85], blush: ['150,52,40', .3] }
};
// vai: số lớp vân kiên trên vai. Bộ 'goc' là bộ sẵn của từng nhân vật.
export const AO = {
  goc: { vai: 2 },
  bach: { vai: 0, main: '#e9edf2', mid: '#dfe7ee', hem: '#a9c6d8', lining: '#c4dae6', trim: '#d9b36a', inner: '#fbf8f2', innerLow: '#ded8ce', belt: '#5a86a8', sash: '#d9b36a', boot: '#8fa6b8', sole: '#e6ddd0', thread: ['#d9b36a', '#9fb4c4'], tassel: '#7fb4d6' },
  tim: { vai: 2, main: '#4a3d6e', mid: '#54478a', hem: '#8468c0', lining: '#a58fd8', trim: '#e6d6a0', inner: '#ece6f4', innerLow: '#cdc2de', belt: '#2c2444', sash: '#c9a24e', boot: '#2e2646', sole: '#cfc3b2', thread: ['#ecd9a0', '#8d7ab8'], tassel: '#d8b45a' },
  xanh: { vai: 1, main: '#3f7f8f', mid: '#4b93a0', hem: '#8fd0c8', lining: '#bfe8de', trim: '#f2ead2', inner: '#f6f3e8', innerLow: '#d6d4c4', belt: '#1f4a5a', sash: '#e08a5a', boot: '#28505e', sole: '#d8ccb8', thread: ['#f6efd8', '#79b8b8'], tassel: '#f0a070' },
  // Tặng khi lên cảnh giới lớn. phu: món gắn thêm ở phu-kien.js, van: hoa văn thêu ở draw.js, sang: bộ càng quý càng rực, từ 0 (không sáng) tới 4, sangMau: màu ngoài và màu lõi của ánh sáng
  'ao-ngoc': { sang: 1, sangMau: ['#7dffd0', '#e0fff2'], vai: 1, phu: 'ngoc', van: 'la', main: '#dff0e6', mid: '#bfe3d0', hem: '#4fae8a', lining: '#8fd6b8', trim: '#f4fbf2', inner: '#ffffff', innerLow: '#d6e8dc', belt: '#2a7a60', sash: '#58c49c', boot: '#2f7a62', sole: '#dfe8dc', thread: ['#ffffff', '#6fc4a2'], tassel: '#58c49c', gem: '#6fe6b8', gemE: '#0a6a48' },
  'ao-dan': { sang: 2, sangMau: ['#ffb63a', '#fff0b0'], vai: 1, phu: 'dan', van: 'lua', main: '#1c2748', mid: '#26355f', hem: '#e0982c', lining: '#d8862a', trim: '#ffdf90', inner: '#fff0d8', innerLow: '#e8c89a', belt: '#121a34', sash: '#f0b03c', boot: '#161f3c', sole: '#e0c08a', thread: ['#ffe49a', '#c07a28'], tassel: '#ffc24a', gem: '#ffb02e', gemE: '#a85a00', metal: '#f0c868', metalE: '#8a5a14' },
  'ao-nguyet': { sang: 3, sangMau: ['#a98cff', '#e8f0ff'], vai: 1, phu: 'nguyet', van: 'may', main: '#5d45a8', mid: '#7a5cc8', hem: '#c0a4f4', lining: '#d8c6ff', trim: '#eef0ff', inner: '#f8f4ff', innerLow: '#d2c4ec', belt: '#34246e', sash: '#a98cf0', boot: '#3a2a78', sole: '#d6cbe8', thread: ['#f4f0ff', '#a48ae0'], tassel: '#cdb8ff', gem: '#d2bcff', gemE: '#5a34c0', metal: '#e4e6f6', metalE: '#7474a8' },
  'ao-duong': { sang: 4, sangMau: ['#ffc64a', '#fffbe0'], vai: 1, phu: 'duong', van: 'sao', main: '#fbf7ec', mid: '#f6ead0', hem: '#e8b948', lining: '#f0cc70', trim: '#ffd668', inner: '#ffffff', innerLow: '#ecdfc0', belt: '#c08a24', sash: '#f2c24c', boot: '#d8a83c', sole: '#fff4d8', thread: ['#e8b03a', '#c8923a'], tassel: '#ffcf5a', gem: '#ff8a4a', gemE: '#b83a08', metal: '#f4cc66', metalE: '#8f5f12' },
  // Từ bảng quay trang phục
  'ao-truc': { vai: 0, phu: 'la', van: 'la', main: '#3d7a48', mid: '#4f9455', hem: '#a8d070', lining: '#8fbf5e', trim: '#f0f2cf', inner: '#f7f6e4', innerLow: '#d6d8b4', belt: '#254a30', sash: '#c9a04c', boot: '#2c5236', sole: '#d8cfae', thread: ['#e6f2b4', '#7fb85c'], tassel: '#d8b45a', gem: '#a8e86a', gemE: '#3a7a1a' },
  'ao-da': { vai: 0, phu: 'khan', van: 'may', main: '#2b2d38', mid: '#343846', hem: '#4d5468', lining: '#7a2230', trim: '#a8b0c4', inner: '#d6d9e2', innerLow: '#a4aabc', belt: '#17181f', sash: '#d23a48', boot: '#1c1d25', sole: '#8c8f9c', thread: ['#aeb6cc', '#5a6176'], tassel: '#d23a48', gem: '#ff6a72', gemE: '#8a0a18', metal: '#b8bfce', metalE: '#565d70' },
  'ao-sen': { sang: 1, sangMau: ['#ff8fc0', '#ffe6f2'], vai: 0, phu: 'sen', van: 'sen', main: '#fff0f3', mid: '#ffd6e2', hem: '#f27ba4', lining: '#ffadc8', trim: '#ffe7b0', inner: '#ffffff', innerLow: '#f6dde4', belt: '#c84a7a', sash: '#ff94b8', boot: '#e87aa2', sole: '#fff0e6', thread: ['#ff8fb4', '#f2b8cc'], tassel: '#ff9cc0', gem: '#ff7aa8', gemE: '#b0184e', metal: '#f2d08a', metalE: '#8a6420' },
  'ao-tuyet': { sang: 1, sangMau: ['#7fd4ff', '#f0fbff'], vai: 0, phu: 'tuyet', van: 'bang', main: '#eaf3fb', mid: '#c8e0f4', hem: '#5fa8e0', lining: '#a8d4f4', trim: '#ffffff', inner: '#ffffff', innerLow: '#d4e4f2', belt: '#3a72a8', sash: '#8cc8f2', boot: '#6fa8d4', sole: '#f2f8fc', thread: ['#6fb4e8', '#b4d6f0'], tassel: '#a8dcff', gem: '#8fdcff', gemE: '#1a6fae', metal: '#dbe6f0', metalE: '#6a8099' },
  'ao-vu': { sang: 2, sangMau: ['#ff6a1e', '#ffe07a'], vai: 0, phu: 'vu', van: 'lua', main: '#c8301e', mid: '#e04a20', hem: '#ffb02e', lining: '#ff8a2a', trim: '#ffe08a', inner: '#fff0d6', innerLow: '#f2c890', belt: '#6a1410', sash: '#ffbe3a', boot: '#7a1a12', sole: '#f0c070', thread: ['#ffe28a', '#f0902a'], tassel: '#ffb02e', gem: '#ffd24a', gemE: '#c05a00', metal: '#f4c65a', metalE: '#8a5410' },
  'ao-sao': { sang: 4, dai: ['#ffd483', '#61acff', '#9559f9'], sangMau: ['#6a7cff', '#8ff0ff'], vai: 0, phu: 'sao', van: 'sao', main: '#141a4a', mid: '#2a2f7e', hem: '#7a5ae0', lining: '#5a7af0', trim: '#ffe39a', inner: '#e8ecff', innerLow: '#b4bcf0', belt: '#0c1030', sash: '#6a86ff', boot: '#141840', sole: '#c0b8f0', thread: ['#ffeeb0', '#8a9aff'], tassel: '#9fb4ff', gem: '#9fd0ff', gemE: '#2a50d8', metal: '#f2d27a', metalE: '#8a6414' }
};
export const AO_SAN = Object.keys(AO).filter(k => !k.startsWith('ao-')); // bốn bộ có sẵn khi tạo nhân vật
export const macDinh = who => ({ toc: who === 'lan' ? 'nua' : 'duoi', mau: 'den', ao: 'goc', da: 'goc', an: who === 'lan' ? 'lien-hoa' : 'kiem-y', anMau: who === 'lan' ? 'tu' : 'bich', tuoi: 'goc', rau: 'khong', bac: 'goc' }); // tuoi, rau, bac: có từ 0.47.0, bản lưu cũ chưa có thì giữ như trước
export const dien = (who, d) => { const m = macDinh(who); return { toc: TOC.includes(d?.toc) ? d.toc : m.toc, mau: Object.hasOwn(MAU, d?.mau || '') ? d.mau : m.mau, ao: Object.hasOwn(AO, d?.ao || '') ? d.ao : m.ao, da: Object.hasOwn(DA, d?.da || '') ? d.da : m.da, an: d?.an === 'khong' || AN_KY[who].includes(d?.an) ? d.an : m.an, anMau: Object.hasOwn(MAU_AN, d?.anMau || '') ? d.anMau : m.anMau, tuoi: TUOI.includes(d?.tuoi) ? d.tuoi : m.tuoi, rau: who === 'van' && RAU.includes(d?.rau) ? d.rau : m.rau, bac: BAC.includes(d?.bac) ? d.bac : m.bac }; };
// Phi kiếm đang mang. Kiếm 'goc' là kiếm riêng của nhân vật; ma dùng để nhớ hình đã dựng
export const kiemCua = (who, kiem) => Object.hasOwn(KIEM_HINH, kiem || '') ? { ma: kiem, ...KIEM_HINH[kiem] } : LOOKS[who].sword;
// Ghép lựa chọn vào thiết kế gốc để đưa cho createHero
export const dang = (who, d, kiem) => { const o = dien(who, d), L = LOOKS[who]; return { ...L, sword: kiemCua(who, kiem), ...AO[o.ao], ...DA[o.da], toc: o.toc, ...(o.mau === 'den' ? {} : { hair: MAU[o.mau][0], hairTip: MAU[o.mau][1] }) }; };
// Tên người chơi: bỏ ký tự lạ, gộp khoảng trắng, tối đa 14 ký tự
export const TEN_MAX = 14, TEN_MIN = 2;
export const sachTen = x => typeof x === 'string' ? [...x.normalize('NFC').replace(/[\p{C}<>&"'`\\]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, TEN_MAX).join('').trim() : '';
