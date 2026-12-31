// Hàm toán cho kết quả giống nhau tới từng chữ số trên mọi trình duyệt và máy chủ.
// Math.sin, cos, exp, hypot và phép ** được phép lệch ở chữ số cuối tuỳ máy, nên trận tính lại ở máy khác không khớp hoàn toàn.
// Ở đây chỉ dùng cộng, trừ, nhân, chia và căn bậc hai, là các phép có kết quả quy định chính xác. Công thức theo fdlibm (Sun Microsystems, dùng tự do).
const S = [-1.66666666666666324348e-01, 8.33333333332248946124e-03, -1.98412698298579493134e-04, 2.75573137070700676789e-06, -2.50507602534068634195e-08, 1.58969099521155010221e-10];
const K = [4.16666666666666019037e-02, -1.38888888888741095749e-03, 2.48015872894767294178e-05, -2.75573143513906633035e-07, 2.08757232129817482790e-09, -1.13596475577881948265e-11];
const PI2 = 1.57079632673412561417, PI2_DU = 6.07710050650619224932e-11, HAI_PI = 6.36619772367581382433e-01;
const sinNho = (x, y) => { const z = x * x, v = z * x, r = S[1] + z * (S[2] + z * (S[3] + z * (S[4] + z * S[5]))); return x - ((z * (.5 * y - v * r) - y) - v * S[0]); };
const cosNho = (x, y) => { const z = x * x, r = z * (K[0] + z * (K[1] + z * (K[2] + z * (K[3] + z * (K[4] + z * K[5]))))), h = .5 * z, w = 1 - h; return w + (((1 - w) - h) + (z * r - x * y)); };
const luongGiac = (x, lech) => { // đúng tốt khi |x| dưới một triệu, thừa cho một trận
  const n = Math.round(x * HAI_PI), r = x - n * PI2, w = n * PI2_DU, a = r - w, b = (r - a) - w, q = ((n + lech) % 4 + 4) % 4;
  return q === 0 ? sinNho(a, b) : q === 1 ? cosNho(a, b) : q === 2 ? -sinNho(a, b) : -cosNho(a, b);
};
export const sin = x => luongGiac(x, 0), cos = x => luongGiac(x, 1);
export const exp = x => { // dùng cho |x| dưới 700
  const k = Math.round(x * 1.44269504088896338700), hi = x - k * 6.93147180369123816490e-01, lo = k * 1.90821492927058770002e-10, r = hi - lo, t = r * r;
  const c = r - t * (1.66666666666666019037e-01 + t * (-2.77777777770155933842e-03 + t * (6.61375632143793436117e-05 + t * (-1.65339022054652515390e-06 + t * 4.13813679705723846039e-08))));
  let y = 1 - ((lo - (r * c) / (2 - c)) - hi);
  for (let i = k; i < 0; i++) y /= 2; for (let i = k; i > 0; i--) y *= 2;
  return y;
};
export const hypot = (x, y) => Math.sqrt(x * x + y * y);
export const luyThua = (a, n) => { let r = 1; for (let i = 0; i < n; i++) r *= a; return r; }; // n là số nguyên không âm
// Góc lệch từ hướng `a` tới hướng (x, y), với hướng 0 là (0, 1). Trả về sin của góc lệch, quay mặt đi thì là 1 hoặc -1: đủ để bẻ lái mà không cần arctan
export const gocLech = (x, y, a) => { const d = hypot(x, y) || 1, s = sin(a), c = cos(a), cheo = (x * c - y * s) / d, cung = (x * s + y * c) / d; return cung < 0 ? (cheo < 0 ? -1 : 1) : cheo; };
