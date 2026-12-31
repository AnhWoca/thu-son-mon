// Luật lên cảnh giới. Không vẽ, không đọc giờ máy: nơi gọi đưa vào số giây và mã ngày.
// Mỗi bậc cần đầy hai thanh: tu vi (tự tích theo thời gian) và căn cơ (chỉ có khi đánh trận).
export const taoLuat = D => {
  const bac = D.canh.flatMap((c, i) => c.gio.map((gio, j) => ({ canh: i, ma: c.ma, thu: j, gio, phut: c.phut[j], cong: c.cong[j] })));
  const cuoi = bac.length - 1, dau = ma => bac.findIndex(b => b.ma === ma), N = D.nap;
  const tocDo = (s, tam = 0, the = false) => D.tocDo.goc * D.tocDo.tangMoiBac ** s * (1 + Math.min(D.tamPhap.toiDa, tam * D.tamPhap.moiCap) + (the ? N.theThang.tuVi : 0));
  const canTuVi = s => tocDo(s) * bac[s].gio * 3600, canCanCo = s => bac[s].phut * 60;
  const themTuVi = (tu, diem) => { const cu = tu.xp; tu.xp = Math.min(canTuVi(tu.step), tu.xp + diem); return tu.xp - cu; };
  const themCanCo = (tu, giay) => { const cu = tu.cc; tu.cc = Math.min(canCanCo(tu.step), tu.cc + giay); return tu.cc - cu; };
  // Đếm lượt trong ngày. Sang ngày mới thì đếm lại từ đầu.
  const dem = (tu, ngay) => (tu.ngay?.so === ngay ? tu.ngay : (tu.ngay = { so: ngay, van: 0, danTV: 0, danCC: 0 }));
  return {
    bac, cuoi, dau, tocDo, canTuVi, canCanCo,
    moi: () => ({ step: 0, xp: 0, cc: 0, up: { tam: 0, kiem: 0, ho: 0 } }),
    // Đang mở game: tích theo số giây trôi qua
    tich: (tu, giay, the) => themTuVi(tu, tocDo(tu.step, tu.up.tam, the) * giay),
    // Vừa quay lại sau khi vắng mặt
    veLai: (tu, giay, the) => themTuVi(tu, tocDo(tu.step, tu.up.tam, the) * Math.min(giay, (the ? N.theThang.vangMatGio : D.vangMat.gio) * 3600)),
    conVan: (tu, ngay) => (tu.ngay?.so === ngay ? tu.ngay.van : 0) < D.vanCong.phutMoiNgay * 60,
    // Bấm vận công. Mỗi ngày chỉ tính tới một mức, nên bấm liên tục không vượt được thời gian.
    vanCong(tu, ngay) { const d = dem(tu, ngay), g = Math.min(D.vanCong.giayMoiLan, D.vanCong.phutMoiNgay * 60 - d.van); if (g <= 0) return 0; d.van += g; return themTuVi(tu, tocDo(tu.step, tu.up.tam) * g); },
    // giay: số giây thật đã đánh. Chạy nhanh 2x hay 3x thì trận ngắn lại, căn cơ cũng ít đi theo.
    danh: (tu, giay, the, danCanCo) => themCanCo(tu, giay * (1 + (the ? N.theThang.canCo : 0) + (danCanCo ? N.danCanCo.them : 0))),
    uongDanTuVi(tu, ngay) { const d = dem(tu, ngay); if (d.danTV >= N.danTuVi.moiNgay) return false; d.danTV++; themTuVi(tu, tocDo(tu.step) * N.danTuVi.gio * 3600); return true; },
    uongDanCanCo(tu, ngay) { const d = dem(tu, ngay); if (d.danCC >= N.danCanCo.moiNgay) return false; d.danCC++; return N.danCanCo.phut * 60; }, // trả về số giây còn tác dụng
    du: tu => tu.xp >= canTuVi(tu.step) * (1 - 1e-9) && tu.cc >= canCanCo(tu.step) * (1 - 1e-9),
    dotPha(tu) { if (tu.step >= cuoi || !this.du(tu)) return false; tu.step++; tu.xp = tu.cc = 0; return true; },
    sucManh: s => ({ cong: 1 + bac[s].cong, cua: 1 + bac[s].cong / 2 })
  };
};
// Bản lưu cũ (3 cảnh giới, mỗi cảnh giới 9 tầng) sang bậc mới. Giữ nguyên tên cảnh giới, không ai yếu đi.
const CU = [0, 1, 2, 3, 4, 5, 6, 7, 8, 13, 13, 14, 14, 14, 15, 15, 16, 16, 17, 17, 18, 18, 18, 19, 19, 20, 20];
// day: phần tu vi đang tích dở của tầng cũ, từ 0 tới 1. Căn cơ là thanh mới nên bắt đầu từ 0.
export const chuyenBac = (L, stepCu, day = 0) => { const step = CU[Math.max(0, Math.min(CU.length - 1, Math.floor(stepCu) || 0))]; return { step, xp: L.canTuVi(step) * Math.max(0, Math.min(1, day || 0)), cc: 0 }; };
