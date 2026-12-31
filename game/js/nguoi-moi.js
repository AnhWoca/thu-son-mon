// Nhân vật kiểu mới, cao vừa (bộ dựng chung ở js/nguoi/, theo anime-pilot, giấy phép MIT ở js/nguoi/LICENSE.txt).
// Mỗi người chỉ có một bản, sảnh và trận chuyền tay nhau vì không bao giờ hiện cùng lúc. Bọc lại để gọi y như createHero cũ.
import * as THREE from 'three';
import { taoDongTac } from './dong-tac.js';
import { taoNguoi } from './nguoi/nguoi.js';
import { taoDaiSao } from './dai-sao.js';
import { taoTheDung } from './the-dung.js';
import { HUES } from './draw.js';
import { MAT0, AO, dien, MAU_TOC, DA_MOI } from './ngoai-hinh.js';
export const DU = { toc: true, ao: true }; // bộ mới đã có đủ kiểu tóc, trang phục chưa; tắt thì ẩn mục đó
const DL = new URL('../du-lieu/nguoi', import.meta.url).href, CAO = 1.62, HA = -.06; // phóng cho cao bằng nhân vật cũ, hạ chân chạm mặt kiếm
const co = {}, dangTai = {}; let bat = true; try { bat = localStorage.getItem('tsm-nguoi') !== '"cu"'; } catch {}
export const kieuMoi = { get bat() { return bat; } };
// Tải trước một người. Lỗi mạng thì trả về null và game dùng nhân vật cũ.
export const napNguoi = id => !bat ? Promise.resolve(null) : dangTai[id] ||= (async () => { const dt = taoDongTac(); return co[id] = boc(id, await taoNguoi({ gioi: id, kiem: false }, dt, { duLieu: DL }), dt); })().catch(() => { delete dangTai[id]; return null; });
// Tải rồi mặc luôn theo bản lưu, chờ cả tệp kiểu tóc để không hiện nhầm tóc cũ
export const napMac = async (id, s) => { const h = await napNguoi(id); await h?.mac(s); return h; };
export const nguoiMoi = id => bat && co[id] || null;

function boc(id, n, tac, mauDai) {
  const g = new THREE.Group(), than = { position: new THREE.Vector3() }, luon = () => n.group.traverse(o => { if (o.isMesh || o.isPoints) o.frustumCulled = false; }); let mat = { ...MAT0 }, bay = 0, tuoi = 'goc/khong/goc', ao = '', toc = '', cho = null, sao = null; n.group.scale.setScalar(CAO); g.add(n.group); luon();
  const the = taoTheDung(id); n.the = (dt, ban) => the.buoc(dt, o.xem, ban);
  const o = {
    // xem: đang được ngắm ở sảnh thì đổi thế đứng qua lại; trong trận thì false
    xem: false, the, moi: true, id, group: g, body: than, head: n.head, look: null, attackTime: -1, eyeAt: [0, 0], huong: 0, xa: 0,
    get face() { return mat; }, get sitting() { return n.sitting; }, get dang() { return n.dang; }, get cao() { return n.cao; },
    ra: k => n.ra(k), attack: () => n.ra('thuong'), sit(on) { bay = 0; n.sit(on); }, rise() { bay = 1; n.rise(); },
    setFace(p) { mat = { ...mat, ...p }; const { hue, khuon, kieuMat, ...so } = mat; n.dat({ mat: so, khuon, kieuMat, mauMat: HUES[hue]?.[2] || null }); },
    // Mặc theo bản lưu: trang phục, màu tóc, màu da, ấn ký, khuôn mặt. Đổi trang phục phải may lại lưới nên chỉ làm khi thật sự đổi bộ.
    // Kiểu tóc là tệp riêng, tải khi chọn; trả về lời hứa xong khi tóc đã đổi, tải lỗi thì giữ tóc cũ và lần mặc sau thử lại
    mac(s) { const d = dien(id, s.dien[id]); if (DU.ao && d.ao !== ao) { n.dat({ ao: ao = d.ao }); luon(); sao?.bo(); sao = taoDaiSao(EO, AO[ao], mauDai); n.group.getObjectByName('Robe').parent.add(sao.group); } n.dat({ mauToc: MAU_TOC[d.mau], da: DA_MOI[d.da], an: d.an === 'khong' ? null : { kieu: d.an, mau: d.anMau } }); { const k = `${d.tuoi}/${d.rau}/${d.bac}`; if (k !== tuoi) { tuoi = k; n.dat({ tuoi: d.tuoi, rau: d.rau, bac: d.bac }); luon(); } } this.setFace({ ...MAT0, ...s.mat[id] }); if (!DU.toc || d.toc === toc) return cho; toc = d.toc; return cho = Promise.resolve(n.dat({ toc })).catch(() => { toc = ''; }); },
    update(dt, t) { n.huong = this.huong; n.xa = this.xa; bay = Math.max(0, bay - dt / 2.4); than.position.y = n.sitting ? NGOI + Math.sin(Math.PI * bay) * .3 : Math.sin(t * 1.7) * .012; n.group.position.y = n.sitting ? SEN : than.position.y + HA; n.update(Math.min(dt, .1), t); this.attackTime = tac.tien; sao?.chay(t); },
    truocVe(cam, dt) { n.truocVe(cam, dt); }
  };
  return o;
}
// Tâm ma: người thứ hai cùng giới với người chơi, mặc y hệt nhưng tối tím, mắt đỏ. Chỉ giữ một người, đổi giới thì dỡ người cũ
let ma = null; export const napTamMa = async (id, s) => { if (!nguoiMoi(id)) return null; try { if (ma?.id !== id) { const dt = taoDongTac(), n = await taoNguoi({ gioi: id, ban: 2, kiem: false, tamMa: true, mauMat: '#ff2a3a' }, dt, { duLieu: DL }); ma?.n.bo(); ma = { id, n, h: boc(id, n, dt, ['#ffb0c0', '#ff2a4a', '#6a1ad8']) }; const goc = n.dat.bind(n); n.dat = o => goc('mauMat' in o ? { ...o, mauMat: '#ff2a3a' } : o); } await ma.h.mac(s); return ma.h; } catch { return null; } };
const EO = .84, SEN = .2, NGOI = -.3; // EO: độ cao ngang eo, chỗ dải sao vòng quanh. SEN: nhấc lên khỏi lòng đài sen. // quầng linh khí trong lòng bàn tay lúc ngồi đo theo số này
