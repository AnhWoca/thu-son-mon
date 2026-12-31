// Các thế đứng lúc nhân vật được ngắm ở sảnh: đổi qua lại vài giây một lần, tay chân và đầu luôn cử động nhẹ.
// Trong trận không dùng. Ra chiêu thì động tác chiêu trộn đè lên, xong lại về thế đang đứng.
// Tay: p chỗ đặt cổ tay (vai ở cao 1,385, xa tối đa 0,45 tính từ vai), n hướng ngón, l hướng lòng bàn tay, k hướng khuỷu, c độ co ngón, g 1 là kiếm chỉ. +x bên trái nhân vật, +z trước mặt.
// h: hông dời, x: hông xoay, u: ngực xoay, d: đầu xoay (độ). tr, ph: chân trái, chân phải (ngang, trước sau, mũi chân mở).
const T = (p, n, l, k, c = .22, g = 0) => ({ p, n, l, k, c, g }), PI = Math.PI;
const BUONG_T = T([.305, .985, .06], [.22, -.95, .2], [-.88, -.42, .1], [.55, -.1, -.85]), BUONG_P = T([-.305, .985, .06], [-.22, -.95, .2], [.88, -.42, .1], [-.55, -.1, -.85]);
export const THE = {
  // Kiếm chỉ đưa ra trước, tay kia mở sau: thế gốc, trùng thế nghỉ trong trận
  goc: { h: [0, -.05, .03], x: [4, 20, 0], u: [5, 14, -2], d: [-1, -2, 0], tr: [.034, .075, 8], ph: [-.034, -.12, 34], T: T([.235, 1.3, .425], [-.18, .18, .97], [-.6, -.78, .05], [.75, -.65, -.1], .3, 1), P: T([-.4, 1.055, -.105], [-.72, -.62, -.25], [.45, -.75, .3], [-.35, .1, -.95], .18) },
  // Hai tay buông, dồn trọng tâm sang một chân
  buong: { h: [.05, -.045, .01], x: [2, -8, 7], u: [2, -4, -8], d: [0, 10, 3], tr: [.06, .03, 14], ph: [-.10, -.02, 22], T: BUONG_T, P: BUONG_P },
  // Một tay chắp sau lưng, một tay kiếm chỉ dựng trước ngực
  chi: { h: [-.02, -.045, .01], x: [2, 10, -3], u: [0, 8, 2], d: [2, -6, -2], tr: [.08, .05, 16], ph: [-.05, -.05, 20], T: T([.13, 1.06, -.20], [-.85, -.35, -.2], [.1, -.1, -1], [.8, -.1, -.6], .35), P: T([-.05, 1.2, .29], [.06, .98, .16], [.96, -.05, .25], [-.78, -.6, .1], .25, 1) },
  // Chống hông, tay kia buông
  hong: { h: [-.055, -.045, 0], x: [2, 14, -8], u: [1, 10, 9], d: [-2, -12, -5], tr: [.11, .04, 24], ph: [-.05, -.03, 12], T: T([.215, 1.05, .07], [-.55, -.45, .7], [-.8, -.2, -.55], [.95, .05, -.3], .45), P: BUONG_P },
  // Ngửa lòng bàn tay, ngắm linh khí
  ngua: { h: [.025, -.045, .02], x: [3, 4, 3], u: [4, 14, -3], d: [12, 16, 4], tr: [.05, .07, 12], ph: [-.08, -.05, 26], T: T([.25, 1.22, .36], [-.1, .1, .98], [.0, 1, -.1], [.6, -.75, -.25], .28), P: BUONG_P },
  // Vuốt lọn tóc trước vai
  toc: { h: [.045, -.045, .01], x: [2, -4, 7], u: [2, -6, -7], d: [6, -10, 7], tr: [.05, .04, 10], ph: [-.09, -.02, 24], T: BUONG_T, P: T([-.15, 1.27, .23], [.3, .92, .05], [.55, -.1, -.8], [-.75, -.6, .15], .4) },
};
const THU_TU = { van: ['goc', 'chi', 'buong', 'hong', 'chi', 'ngua'], lan: ['goc', 'ngua', 'toc', 'buong', 'chi', 'toc', 'hong'] };
const em = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); }, tron = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), DOI = 1.7;
const tay = (a, b, k, s) => { const v = Math.sin(PI * k), xa = Math.min(1, Math.hypot(...a.p.map((q, i) => q - b.p[i])) / .45), vong = a.p[2] * b.p[2] < 0 ? .2 : .06, p = tron(a.p, b.p, k); p[0] += s * v * vong * xa; p[1] += v * .04 * xa; p[2] += v * .05 * xa; // tay đi vòng ra ngoài để không xuyên qua thân
  const x = p[0] - .152 * s, y = p[1] - 1.385, l = Math.hypot(x, y, p[2]); if (l > .45) { const q = .45 / l; p[0] = .152 * s + x * q; p[1] = 1.385 + y * q; p[2] *= q; } return { p, n: tron(a.n, b.n, k), l: tron(a.l, b.l, k), k: tron(a.k, b.k, k), c: a.c + (b.c - a.c) * k, g: a.g + (b.g - a.g) * k }; };
const chan = (a, b, k) => { const xa = Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1]) / .06), q = tron(a, b, k); return [q[0], q[1], q[2], Math.sin(PI * k) * .035 * xa]; };
const dua = (a, k, f) => ({ ...a, p: [a.p[0] + f[0], a.p[1] + f[1], a.p[2] + f[2]], n: [a.n[0] + f[3], a.n[1] + f[4], a.n[2]], c: a.c + f[5] });

// Mỗi nhân vật giữ một bộ. Trả về dáng của khung hình này. xem: đang được ngắm hay không; không thì về thế gốc
export function taoTheDung(id) {
  const L = THU_TU[id] || THU_TU.van; let i = 0, tu = THE.goc, den = THE.goc, k = 1, giu = 3.5, t = 0;
  const sang = o => { tu = nay; den = o; k = 0; }; let nay = THE.goc;
  return { ten: () => Object.keys(THE).find(q => THE[q] === den), dat: q => { sang(THE[q]); giu = 6; },
    buoc(dt, xem, ban) { t += dt; if (k < 1) k = Math.min(1, k + dt / (xem ? DOI : .5)); else if (!xem) { if (den !== THE.goc) { i = 0; giu = 3.5; sang(THE.goc); } } else if (!ban && (giu -= dt) <= 0) { i = (i + 1) % L.length; giu = 5 + 1.6 * Math.abs(Math.sin(i * 2.3 + 1)); sang(THE[L[i]]); }
      const a = em(k / .8), b = em((k - .1) / .85), c = em((k - .2) / .8), kt = em(k / .55), kp = em((k - .4) / .55); // hông đi trước, rồi tới ngực và tay, đầu sau cùng; hai chân bước lần lượt
      nay = { h: tron(tu.h, den.h, a), x: tron(tu.x, den.x, a), u: tron(tu.u, den.u, b), d: tron(tu.d, den.d, c), tr: chan(tu.tr, den.tr, kt).slice(0, 3), ph: chan(tu.ph, den.ph, kp).slice(0, 3), T: tay(tu.T, den.T, b, 1), P: tay(tu.P, den.P, b, -1) };
      if (!xem && k >= 1) return null;
      const tho = Math.sin(t * 2.1), cham = Math.sin(t * .9), le = Math.sin(t * .53 + 1), nhin = Math.sin(t * .37) * Math.sin(t * .83);
      return { hong: [nay.h[0] + .008 * cham, nay.h[1] + .006 * tho, nay.h[2]], chau: [nay.x[0], nay.x[1] + 2.5 * cham, nay.x[2] + 1.2 * cham], nguc: [nay.u[0] - 1.6 * tho, nay.u[1] + 3 * le, nay.u[2] + 1.6 * cham], dau: [nay.d[0] + 1.2 * tho + 2 * le, nay.d[1] + 7 * nhin, nay.d[2] + 2 * cham],
        trai: dua(nay.T, 1, [.008 * cham, .012 * tho + .006 * le, .012 * le, .06 * le, .05 * cham, .07 * Math.sin(t * 1.3)]), phai: dua(nay.P, 1, [.008 * le, .012 * tho + .006 * cham, .012 * cham, .06 * cham, .05 * le, .07 * Math.sin(t * 1.1 + 2)]),
        chanTrai: chan(tu.tr, den.tr, kt), chanPhai: chan(tu.ph, den.ph, kp) }; } };
}
