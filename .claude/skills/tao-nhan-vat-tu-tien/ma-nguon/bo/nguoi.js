// Bộ dựng người chung, kiểu mới cao vừa. Một lời gọi cho cả nam và nữ. Mã gốc anime-pilot, giấy phép MIT (LICENSE).
const TEP = { van: ['nam', () => import('./nguoi/nam.js'), () => import('./nguoi/nam.js?2')], lan: ['nu', () => import('./nguoi/nu.js'), () => import('./nguoi/nu.js?2')] };
// chon.ban: 2 là người thứ hai cùng giới, đứng cùng lúc với người thứ nhất (trận Tâm Ma). Màu của hai bản tách hẳn nhau.
export const DANG = { legs: .72, head: 1.34, hand: 1.12, arm: .94 };
// Ấn ký: tám mẫu vẽ cho nữ, tám mẫu vẽ cho nam. Cả hai người đều hiện được mọi mẫu.
export const AN_KY = { lan: ['lien-hoa', 'tan-nguyet', 'han-mai', 'hoa-lien', 'ho-diep', 'le-chau', 'bang-hoa', 'phuong-vu'], van: ['kiem-y', 'loi-an', 'thien-viem', 'thien-nhan', 'long-giac', 'van-van', 'tinh-than', 'liet-nhat'] };
export const MAU_AN = { son: '#d02c44', hong: '#f0708f', kim: '#e8ac38', bich: '#1fa886', lam: '#3a8cf0', tu: '#9a5cd8', ngan: '#f2f6ff', mac: '#2c2433' };
export const MAU_TOC = { den: null, nau: ['#6b4433', '#8d6146'], bac: ['#b9c2d6', '#e8edf8'], lam: ['#2f4f8a', '#5f8fd0'], tim: ['#5a3f96', '#a98be0'] };
export const DA = { goc: null, su: '#fff3ec', hong: '#ffd8ca', mat: '#eebd94', nau: '#c78a62', dam: '#8d5a40' };
// Thanh chỉnh khuôn mặt: 0 tới 100, giữa là 50.
export const TOC = ['duoi', 'nua', 'xoa', 'bui'];
export const AO_MA = ['goc', 'bach', 'tim', 'xanh', 'ao-ngoc', 'ao-dan', 'ao-nguyet', 'ao-duong', 'ao-truc', 'ao-da', 'ao-sen', 'ao-tuyet', 'ao-vu', 'ao-sao'];
// Dáng mắt và khuôn mặt chọn sẵn. Hai mục độc lập; MAT_HOP là dáng mắt hợp nhất với từng khuôn mặt, nên mặc kèm khi người chơi vừa chọn khuôn.
export const KIEU_MAT = ['goc', 'phuong', 'tron', 'dao', 'ho', 'lanh', 'cup'];
export const KHUON = { lan: ['goc', 'tron', 'vline', 'ngoc', 'hien', 'sac'], van: ['goc', 'tron', 'vuong', 'ngoc', 'hien', 'sac'] };
export const MAT_HOP = { goc: 'goc', tron: 'tron', vline: 'ho', vuong: 'lanh', ngoc: 'phuong', hien: 'cup', sac: 'lanh' };
// Độ tuổi, râu (chỉ nam) và phần tóc bạc. Tóc bạc cộng lên mọi màu tóc; lông mày và râu bạc theo.
export const TUOI = ['thieu', 'goc', 'trung', 'lao'];
export const RAU = ['khong', 'lun', 'ria', 'de', 'chom', 'quai', 'tien'];
export const BAC = ['goc', 'diem', 'ram', 'trang'];
export const THANH = { mat: ['matTo', 'matDai', 'matXa', 'matCao', 'matXech', 'trongTo'], may: ['mayCao', 'mayXech', 'mayDay'], mui: ['muiCao'], mieng: ['miengRong', 'miengCao', 'cuoi', 'moiDam'], mat_ngoai: ['maHong', 'hamRong', 'camDai'] };
/** dt3: bảng động tác taoDongTac() của game. duLieu: thư mục chứa nam/ và nu/. kiem: false thì không dựng kiếm riêng. */
export async function taoNguoi(chon, dt3, { duLieu = new URL('./du-lieu', import.meta.url).href } = {}) {
  const [ten, mot, hai] = TEP[chon.gioi] || TEP.van, lay = chon.ban === 2 ? hai : mot; return (await lay()).anime(`${duLieu}/${ten}`, DANG, dt3, chon);
}
