// Nối với trang quản lý (thư mục quan-ly/): đọc và ghi bảng số chủ game đã lưu trong kho dữ liệu của link.
// Bảng có dạng { "CFG.quaiToc": 0.7 }, đúng dạng chinhSo() nhận. Chỉ chủ link ghi được, luật đó đặt ở kho dữ liệu chứ không ở đây.
// Không có mạng hay kho trả lời chậm thì dùng bản nhớ trong máy; chưa có gì thì trả về null và game chạy số gốc.
const NOI = 'chinh/hien-tai', NHO = 'tsm-so-chung';
const laBang = v => !!v && typeof v === 'object' && !Array.isArray(v);
const doc = () => { try { const v = JSON.parse(localStorage.getItem(NHO)); return laBang(v) ? v : null; } catch { return null; } };
const nho = v => { try { localStorage.setItem(NHO, JSON.stringify(v)); } catch { /* máy không cho lưu thì lần sau tải lại */ } };
const hen = (p, ms, thay) => Promise.race([p, new Promise(r => setTimeout(r, ms, thay))]);
const dung = ten => globalThis.claude?.use ? globalThis.claude.use(ten).catch(() => null) : Promise.resolve(null);
// Chạy trên máy tính của chủ game (chay-game.bat, chay-web.bat): không có kho của link thì lưu ngay trong trình duyệt, game và trang quản lý mở cùng trình duyệt đọc chung.
export const TAI_MAY = !globalThis.claude?.use && ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname);
const khoMay = { doc: () => ({ get: async () => ({ exists: true, data: () => ({ so: doc() || {}, luc: 0 }) }), set: async v => localStorage.setItem(NHO, JSON.stringify(v.so)) }) };
let kho; export const layKho = () => kho ||= TAI_MAY ? Promise.resolve(khoMay) : dung('db');
// Trả { co, so, luc }: co là false khi không hỏi được kho.
async function hoi() {
  const db = await layKho(); if (!db) return { co: false }; const s = await db.doc(NOI).get();
  if (!s.exists) return s.metadata?.fromCache ? { co: false } : { co: true, so: {}, luc: 0 };
  const d = s.data(); return laBang(d?.so) ? { co: true, so: { ...d.so }, luc: d.luc || 0 } : { co: false };
}
let dangHoi; const hoiMot = () => dangHoi ||= hoi().then(r => { if (r.co) nho(r.so); return r; }).catch(() => ({ co: false })).finally(() => { dangHoi = null; });
// Bảng số để game dùng lúc mở. Trả lời muộn hơn `cho` thì được nhớ lại cho lần mở sau.
export async function docSo(cho = 2500) { if (!globalThis.claude?.use) return doc(); const r = await hen(hoiMot(), cho, null); return r?.co ? r.so : doc(); }
// Dành cho trang quản lý: hỏi lâu hơn và biết có hỏi được không.
export const xemSo = (cho = 15000) => hen(hoiMot(), cho, { co: false });
export async function ghiSo(so, ban = '') { const db = await hen(layKho(), 15000, null); if (!db) throw new Error('khong-co-kho'); const luc = Date.now(); await Promise.race([db.doc(NOI).set({ so, luc, ban }), new Promise((_, r) => setTimeout(r, 20000, new Error('cham')))]); nho(so); return luc; }
// Người đang xem có phải chủ link không. Mở ngoài link thì không biết, trả về null.
export async function laChu(cho = 15000) { if (TAI_MAY) return true; const u = await hen(dung('user'), cho, null); if (!u) return null; try { return !!await hen(u.isOwner(), cho, null); } catch { return null; } }
