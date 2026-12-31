/**
 * Nét vẽ mảnh trên y phục: viền vàng, mây cuộn, hoa mai, chuyển màu gấu áo. Vẽ bằng khoảng cách tới đường cong nên phóng gần vẫn sắc.
 * models/robe.ts để lại trong uv: u = 10 * tờ + 5 + chỗ theo chiều ngang (mét), v = chỗ tính từ mép (mét); v từ 4 trở lên là mặt trong.
 */
export const PAINT = `
const vec3 GOLD = vec3(0.800, 0.600, 0.300), WINE = vec3(0.150, 0.105, 0.340), BLUSH = vec3(0.600, 0.480, 0.830), SNOW = vec3(0.880, 0.850, 0.870);
float gGilt;
float ink(float d, float w) { return clamp(0.5 - d / max(w, 1.0e-6), 0.0, 1.0); }
float turnTo(float a) { return mod(a + 3.14159265, 6.2831853) - 3.14159265; }
/** Hoa mai năm cánh, bán kính r. */
float plum(vec2 p, float r, float spin) {
    float a = atan(p.y, p.x) + spin, k = 6.2831853 / 5.0, q = (fract(a / k) - 0.5) * k, l = length(p);
    vec2 m = l * vec2(cos(q), sin(q));
    float petal = length(m - vec2(0.62 * r, 0.0)) - 0.42 * r;
    return max(petal, 0.13 * r - l);
}
/** Mây cuộn lặp lại, một ô dài 1. */
float cloud(vec2 p) {
    p.x = fract(p.x) - 0.5;
    float d = 1.0e3;
    vec2 c = p - vec2(-0.12, 0.02); float l = length(c), a = atan(c.y, c.x);
    float s = 0.055 + 0.030 * (a + 3.14159);
    d = min(d, abs(l - s) - 0.022);
    d = min(d, max(abs(length(p - vec2(0.20, -0.04)) - 0.15) - 0.022, -(p.y + 0.06)));
    d = min(d, max(abs(p.y + 0.10 + 0.05 * cos(p.x * 6.2831853)) - 0.020, abs(p.x) - 0.48));
    return d;
}
vec3 decorate(vec3 base, float kind, out float drawn) {
    drawn = 0.0; gGilt = 0.0;
    float part = floor(vArt.x / 10.0);
    if (vArt.x < 0.0 || kind != 1.0) { gGilt = kind == 2.0 && base.r > 0.5 && base.r > base.b * 1.3 ? 1.0 : 0.0; return base; }
    float s = vArt.x - part * 10.0 - 5.0, v = vArt.y, w = max(fwidth(v), 1.0e-6) * 1.1, ws = max(fwidth(s), 1.0e-6) * 1.1, both = max(w, ws);
    bool back = v > 4.0;
    if (back) { v -= 5.0; }
    vec3 c = base; float gold = 0.0;
    float rise = s, plainly = 1.0;
    if (part == 1.0 && !back) {
        // Viền chạy dọc mép vạt trước rồi vòng theo gấu.
        base = vec3(0.584, 0.497, 0.807); c = base;
        float e = vPaint.r; plainly = smoothstep(0.075, 0.080, e);
        if (e < v) { rise = vPaint.g; }
    }
    float d0 = part == 1.0 && !back ? min(v, vPaint.r) : v, wd = part == 1.0 && !back ? max(w, fwidth(vPaint.r) * 1.1) : w;
    if (part == 1.0 || part == 3.0) {
        if (back) { return mix(base, base * vec3(0.78, 0.72, 0.90), smoothstep(0.0, 0.5, v)); }
        // Đỏ son, sẫm dần về gấu, rồi một dải viền sẫm giữa hai chỉ vàng.
        float hem = part == 1.0 ? 0.046 : 0.034;
        c = mix(c, vec3(0.330, 0.250, 0.620), 0.85 * smoothstep(part == 1.0 ? 0.62 : 0.30, 0.02, v));
        c = mix(c, WINE, ink(d0 - hem, wd));
        gold = max(ink(abs(d0 - 0.0035) - 0.0024, wd), ink(abs(d0 - hem) - 0.0016, wd));
        float cell = part == 1.0 ? 0.066 : 0.050;
        gold = max(gold, ink(cloud(vec2(rise / cell, (d0 - hem * 0.52) / cell)) * cell, max(both, wd)) * step(d0, hem));
        gold = max(gold, 0.85 * ink(abs(d0 - hem - 0.007) - 0.0007, wd));
        if (part == 1.0) {
            // Cành mai thêu phía trên viền.
            vec3 cloth_ = c; float trim = gold;
            for (int i = 0; i < 9; i++) {
                float f = float(i), x = -0.76 + 0.19 * f, y = 0.115 + 0.052 * sin(f * 2.3) + 0.02 * cos(f * 5.1), r = 0.020 + 0.006 * sin(f * 3.7);
                float stem = abs(v - y - 0.030 * sin((s - x) * 26.0 + f) + 0.004) - 0.0011;
                gold = max(gold, 0.80 * ink(max(stem, abs(s - x) - 0.085), both));
                float e = plum(vec2(s - x, v - y), r, f * 1.3);
                c = mix(c, vec3(0.950, 0.900, 0.960), ink(e, both)); gold = max(gold, ink(abs(e) - 0.0008, both)); if (e < 0.0) { gold *= step(-0.0022, e); }
                gold = max(gold, ink(length(vec2(s - x, v - y)) - 0.18 * r, both));
                float g = plum(vec2(s - x - 0.055, v - y - 0.050 - 0.012 * cos(f)), r * 0.62, f);
                c = mix(c, vec3(0.950, 0.900, 0.960), ink(g, both));
                float h = length(vec2(s - x + 0.060, v - y - 0.036)) - r * 0.24; c = mix(c, vec3(0.930, 0.800, 0.950), ink(h, both));
            }
            c = mix(cloth_, c, plainly); gold = mix(trim, gold, plainly);
        } else {
            for (int i = 0; i < 5; i++) { float f = float(i), x = -0.24 + 0.12 * f, y = 0.080 + 0.030 * sin(f * 2.9), e = plum(vec2(s - x, v - y), 0.013 + 0.004 * cos(f * 2.0), f); c = mix(c, vec3(0.950, 0.900, 0.960), ink(e, both)); gold = max(gold, ink(length(vec2(s - x, v - y)) - 0.0026, both)); }
        }
    } else if (part == 2.0) {
        if (back) { return base * 0.85; }
        c = mix(SNOW, BLUSH, 0.85 * smoothstep(0.42, 0.0, v));
        c = mix(c, vec3(0.360, 0.270, 0.640), ink(v - 0.012, w));
        gold = max(ink(abs(v - 0.013) - 0.0014, w), 0.7 * ink(abs(v - 0.024) - 0.0007, w));
    } else if (part == 4.0) {
        // Nẹp cổ: hồi văn nhỏ giữa hai chỉ vàng.
        gold = ink(abs(abs(s) - 0.0150) - 0.0011, ws);
        gold = max(gold, ink(cloud(vec2(v / 0.026, s / 0.026)) * 0.026, both) * step(abs(s), 0.0125));
    } else if (part == 5.0) {
        // Đai: mây cuộn chạy ngang giữa hai chỉ bạc.
        gold = 0.8 * ink(cloud(vec2(s / 0.050, (v - 0.041) / 0.050)) * 0.050, both) * step(abs(v - 0.041), 0.022);
        gold = max(gold, ink(abs(v - 0.010) - 0.0010, w)); gold = max(gold, ink(abs(v - 0.072) - 0.0010, w));
    } else if (part == 6.0) {
        c = mix(base, vec3(0.780, 0.800, 0.960), 0.70 * smoothstep(0.55, 0.0, v));
        c = mix(c, base * vec3(0.72, 0.68, 0.92), 0.5 * smoothstep(0.9, 1.7, v));
        gold = 0.9 * ink(abs(v - 0.022) - 0.0012, w);
    } else if (part == 7.0) {
        gold = ink(abs(v - 0.010) - 0.0012, w) * step(0.05, abs(vArt.y));
        gold = max(gold, 0.0);
    }
    drawn = gold; gGilt = gold;
    return mix(c, GOLD, gold);
}
vec3 finish(vec3 c, vec3 base, float kind, float lit, vec3 n, vec3 v) {
    // Chỉ vàng và đồ vàng bắt sáng theo hướng nhìn.
    float sweep = smoothstep(0.35, 0.95, dot(n, normalize(v + uKey))), band = smoothstep(0.80, 0.86, dot(n, normalize(v + uKey)));
    c += gGilt * vec3(0.36, 0.27, 0.12) * (0.25 * sweep + 0.55 * band * step(1.5, kind));
    if (kind == 1.0) {
        // Bóng của vải ngả đỏ rượu chứ không xám.
        float warm = smoothstep(0.02, 0.20, base.r - base.g);
        c *= mix(vec3(1.0), vec3(1.0), warm);
    }
    return c;
}
`;
