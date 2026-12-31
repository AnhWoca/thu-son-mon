// Nhân vật phụ: mỗi người ra trận là một kỹ năng. Chữ ở chu/vi.js theo khoá nhanvat.<mã>. Thêm người mới thì thêm một mục ở đây.
// kn: khoá kỹ năng trong SKILLS. hang: bậc hiếm. Hình dáng nằm ở kiem-tra/mau-nhan-vat.js, chụp sẵn thành ảnh trong tranh/nhan-vat/ bằng kiem-tra/ve-nhan-vat.mjs.
export const HANG = { pham: { manh: 1, mau: '#aab4c0' }, linh: { manh: 1.15, mau: '#4a9bff' }, dia: { manh: 1.3, mau: '#b06bff' }, thien: { manh: 1.5, mau: '#ffc02e' } }; // manh: nhân vào sát thương kỹ năng của người đó
// mau: máu của người đó, đang dùng để tính lượng hồi. duyen: lương duyên với nhân vật chính, có tác dụng ngay khi người đó ra trận:
// cua: cổng thêm độ bền, chi: thêm tỷ lệ chí mạng, nhanh: đánh nhanh thêm, satChi: chí mạng đau thêm, cong: thêm công, hoi: mỗi giây hồi bấy nhiêu phần máu của chính người đó,
// chan: cổng mất ít hơn khi trùm đánh, xuyen: kiếm bỏ qua bấy nhiêu phần giáp, nap: chiêu cuối nạp nhanh thêm, kn: kỹ năng người phụ hồi nhanh thêm, trum: đánh trùm và tinh anh mạnh thêm, doc: đánh quái dính độc mạnh thêm
export const NHAN_VAT = {
  thu: { kn: 'chung', hang: 'pham', mau: 140, duyen: { cua: .15 } }, bang: { kn: 'suong', hang: 'pham', mau: 90, duyen: { chi: .1 } },
  ngu: { kn: 'luan', hang: 'pham', mau: 100, duyen: { nhanh: .2 } }, loi: { kn: 'loi', hang: 'dia', mau: 90, duyen: { satChi: .6 } },
  sen: { kn: 'lien', hang: 'linh', mau: 100, duyen: { cong: .12 } }, duoc: { kn: 'hoi', hang: 'dia', mau: 100, duyen: { hoi: .0015 } },
  moc: { kn: 'moc', hang: 'pham', mau: 130, duyen: { chan: .25 } }, muc: { kn: 'muc', hang: 'linh', mau: 90, duyen: { xuyen: .35 } },
  phong: { kn: 'phong', hang: 'linh', mau: 90, duyen: { nap: .2 } }, cam: { kn: 'cam', hang: 'dia', mau: 100, duyen: { kn: .12 } },
  cung: { kn: 'cung', hang: 'thien', mau: 90, duyen: { trum: .2 } }, diep: { kn: 'diep', hang: 'thien', mau: 90, duyen: { doc: .15 } }
};
// Nâng sao bằng mảnh vỡ triệu hồi của đúng người đó. can[i]: số mảnh để lên từ i+1 sao. Mỗi sao thêm sức kỹ năng, máu và lương duyên.
// roi: số mảnh nhận mỗi trận thắng theo số sao, chia cho người đã ra trận trong trận đó. Số khởi điểm, chưa duyệt.
export const SAO_NV = { max: 5, can: [10, 25, 50, 100], suc: .06, mau: .25, duyen: .1, roi: [1, 2, 3] };
export const TANG = ['thu', 'bang', 'ngu', 'loi']; // tặng khi vào game: ba người Phàm, một người Địa
export const DOI_MAX = 4, MANG_MAX = 6; // nhiều nhất bốn người ra trận; mang theo tới sáu người để thẻ mời lấy ra
export const quanhKn = Object.fromEntries(Object.entries(NHAN_VAT).map(([id, n]) => [n.kn, id])); // kỹ năng này của ai
// Những người mang theo, cho phần tính trận: giữ người có thật, không trùng. sao: số sao của từng người
export const doiTran = (ids, sao = {}) => [...new Set(ids)].filter(id => Object.hasOwn(NHAN_VAT, id)).slice(0, MANG_MAX).map(id => { const n = NHAN_VAT[id], b = Math.max(0, Math.min(SAO_NV.max, sao?.[id] || 1) - 1); return { id, kn: n.kn, sao: b + 1, manh: HANG[n.hang].manh * (1 + SAO_NV.suc * b), mau: n.mau * (1 + SAO_NV.mau * b), duyen: Object.fromEntries(Object.entries(n.duyen).map(([k, v]) => [k, v * (1 + SAO_NV.duyen * b)])) }; });
