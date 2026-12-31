// Đồ sưu tầm ngoài nhân vật: phi kiếm, pháp bảo, bí tịch, trang phục. Bảng quay cũng nằm ở đây. Món có sẵn từ đầu (kiếm gốc, Phân Quang) không nằm trong bảng.
import { NHAN_VAT } from './nhan-vat.js';
import { KIEM, BAO, SACH } from './tran-so-lieu.js';
const lay = (ds, loai, bo) => Object.fromEntries(Object.keys(ds).filter(k => k !== bo).map(k => [k, { loai, hang: ds[k].hang }]));
// Trang phục phải có trong kho mới mặc được, chỉ đổi vẻ ngoài, không có sao. Hình ở AO (ngoai-hinh.js). canh: tặng khi lên tới cảnh giới lớn thứ mấy (1 là Trúc Cơ), không nằm trong bảng quay.
const ao = (ma, o) => [ma, { loai: 'ao', ...o }], AO_KHO = Object.fromEntries([ao('ao-ngoc', { canh: 1 }), ao('ao-dan', { canh: 2 }), ao('ao-nguyet', { canh: 3 }), ao('ao-duong', { canh: 4 }), ao('ao-truc', { hang: 'pham' }), ao('ao-da', { hang: 'pham' }), ao('ao-sen', { hang: 'linh' }), ao('ao-tuyet', { hang: 'linh' }), ao('ao-vu', { hang: 'dia' }), ao('ao-sao', { hang: 'thien' })]);
export const DO = { ...lay(KIEM, 'kiem', 'goc'), ...lay(BAO, 'bao'), ...lay(SACH, 'sach', 'phan'), ...AO_KHO };
const loc = f => Object.fromEntries(Object.entries(DO).filter(([, d]) => f(d)));
// Các bảng quay, đều dùng phiếu kiếm được khi chơi. tyLe: phần trăm từng bậc, chia đều cho các món trong bậc. chac: quay nhiều nhất bấy nhiêu lượt là chắc chắn có bậc đó hoặc cao hơn.
// moiTrong: trong bấy nhiêu lượt đầu tiên của mỗi bảng chắc chắn có một món chưa có. manh: ra món đã có thì được bấy nhiêu mảnh nâng sao của món đó.
// doiManh: món đã đủ sao thì mỗi mảnh đổi thành bấy nhiêu linh thạch. Tỷ lệ, số mảnh là số khởi điểm, chủ dự án chưa chốt. Luật nằm ở luat-quay.js.
export const QUAY = { gia: 1, nhieu: 10, moiTrong: 10, doiManh: 2, bang: {
  nguoi: { tyLe: { pham: 60, linh: 28, dia: 10, thien: 2 }, chac: { dia: 10, thien: 60 }, manh: { pham: 5, linh: 8, dia: 15, thien: 40 } },
  bao: { tyLe: { pham: 55, linh: 33, dia: 10, thien: 2 }, chac: { dia: 10, thien: 60 }, manh: { pham: 5, linh: 8, dia: 15, thien: 40 } },
  ao: { tyLe: { pham: 60, linh: 28, dia: 10, thien: 2 }, chac: { dia: 10, thien: 60 }, manh: { pham: 5, linh: 8, dia: 15, thien: 40 } } // ra bộ đã có thì đổi hết số mảnh này thành linh thạch theo doiManh
} };
const TRONG = { nguoi: NHAN_VAT, bao: loc(d => d.loai !== 'ao'), ao: loc(d => d.loai === 'ao' && d.hang) };
export const coSao = id => Object.hasOwn(MON, id) && MON[id].loai !== 'ao'; // món nâng sao được
export const monBang = b => TRONG[b], MON = { ...NHAN_VAT, ...DO }; // mọi thứ có bậc, có sao, có mảnh
