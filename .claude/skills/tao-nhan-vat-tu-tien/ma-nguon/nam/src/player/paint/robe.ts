/**
 * Nét vẽ mảnh trên y phục: viền vàng, mây cuộn, hoa mai, chuyển màu gấu áo. Vẽ bằng khoảng cách tới đường cong nên phóng gần vẫn sắc.
 * models/robe.ts để lại trong uv: u = 10 * tờ + 5 + chỗ theo chiều ngang (mét), v = chỗ tính từ mép (mét); v từ 4 trở lên là mặt trong.
 */
export const PAINT = `
const vec3 GOLD = vec3(0.700, 0.640, 0.530), WINE = vec3(0.016, 0.022, 0.034), TEAL = vec3(0.060, 0.270, 0.270), BLUSH = vec3(0.260, 0.520, 0.510), SNOW = vec3(0.860, 0.850, 0.830);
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
/** Vân mây lành: ba múi tròn, đuôi kéo dài, trong mỗi múi một vòng cuộn. Khung rộng chừng 1. */
float omen(vec2 p) {
    float a = length(p - vec2(-0.20, 0.00)), b = length(p - vec2(0.02, 0.09)), c = length(p - vec2(0.22, 0.00));
    float puff = min(min(a - 0.13, b - 0.16), c - 0.11);
    float d = max(abs(puff) - 0.016, -(p.y + 0.055));
    d = min(d, max(abs(b - 0.075) - 0.013, p.x - 0.045 - p.y * 0.2 + 0.02));
    d = min(d, max(abs(a - 0.060) - 0.012, -p.y - 0.02));
    d = min(d, max(abs(p.y + 0.055 + 0.018 * sin(p.x * 9.0)) - 0.016 * smoothstep(0.55, 0.20, abs(p.x)), abs(p.x) - 0.52));
    d = min(d, max(abs(p.y + 0.125 - 0.018 * sin(p.x * 9.0)) - 0.011 * smoothstep(0.30, 0.10, abs(p.x - 0.10)), abs(p.x - 0.10) - 0.30));
    return d;
}
vec3 decorate(vec3 base, float kind, out float drawn) {
    drawn = 0.0; gGilt = 0.0;
    float part = floor(vArt.x / 10.0);
    if (vArt.x < 0.0 || kind != 1.0) { gGilt = kind == 2.0 && base.r > 0.5 && base.r > base.b * 1.08 ? 1.0 : 0.0; return base; }
    float s = vArt.x - part * 10.0 - 5.0, v = vArt.y, w = max(fwidth(v), 1.0e-6) * 1.1, ws = max(fwidth(s), 1.0e-6) * 1.1, both = max(w, ws);
    bool back = v > 4.0;
    if (back) { v -= 5.0; }
    vec3 c = base; float gold = 0.0;
    float rise = s, plainly = 1.0;
    if (part == 1.0 && !back) {
        // Viền chạy dọc mép vạt trước rồi vòng theo gấu.
        base = vec3(0.0630, 0.0685, 0.0976); c = base;
        float e = vPaint.r; plainly = smoothstep(0.075, 0.080, e);
        if (e < v) { rise = vPaint.g; }
    }
    float d0 = part == 1.0 && !back ? min(v, vPaint.r) : v, wd = part == 1.0 && !back ? max(w, fwidth(vPaint.r) * 1.1) : w;
    if (part == 1.0 || part == 3.0) {
        if (back) { return mix(base, base * vec3(0.55, 0.70, 0.80), smoothstep(0.0, 0.5, v)); }
        // Đỏ son, sẫm dần về gấu, rồi một dải viền sẫm giữa hai chỉ vàng.
        float hem = part == 1.0 ? 0.046 : 0.034;
        c = mix(c, TEAL, 0.95 * smoothstep(part == 1.0 ? 0.62 : 0.30, 0.02, v));
        c = mix(c, WINE, ink(d0 - hem, wd));
        gold = max(ink(abs(d0 - 0.0035) - 0.0024, wd), ink(abs(d0 - hem) - 0.0016, wd));
        float cell = part == 1.0 ? 0.066 : 0.050;
        gold = max(gold, ink(cloud(vec2(rise / cell, (d0 - hem * 0.52) / cell)) * cell, max(both, wd)) * step(d0, hem));
        gold = max(gold, 0.85 * ink(abs(d0 - hem - 0.007) - 0.0007, wd));
        if (part == 1.0) {
            // Mây cuộn thêu chỉ bạc phía trên viền, to nhỏ so le.
            vec3 cloth_ = c; float trim = gold;
            for (int i = 0; i < 9; i++) {
                float f = float(i), x = -0.76 + 0.19 * f, y = 0.125 + 0.045 * sin(f * 2.3), r = 0.120 + 0.030 * sin(f * 3.7);
                vec2 m = vec2((s - x) * (mod(f, 2.0) * 2.0 - 1.0), v - y) / r;
                gold = max(gold, 0.85 * ink(omen(m) * r, both));
                m = vec2(s - x - 0.085, v - y - 0.085) / (r * 0.60); gold = max(gold, 0.55 * ink(omen(m) * r * 0.60, both));
            }
            c = mix(cloth_, c, plainly); gold = mix(trim, gold, plainly);
        } else {
            for (int i = 0; i < 4; i++) { float f = float(i), x = -0.23 + 0.15 * f; vec2 m = vec2(s - x, v - 0.082 - 0.012 * sin(f * 2.9)) / 0.090; gold = max(gold, 0.80 * ink(omen(m) * 0.090, both)); }
        }
    } else if (part == 2.0) {
        if (back) { return base * 0.85; }
        c = mix(SNOW, BLUSH, 0.85 * smoothstep(0.42, 0.0, v));
        c = mix(c, TEAL * 0.6, ink(v - 0.012, w));
        gold = max(ink(abs(v - 0.013) - 0.0014, w), 0.7 * ink(abs(v - 0.024) - 0.0007, w));
    } else if (part == 4.0) {
        // Nẹp cổ: hồi văn nhỏ giữa hai chỉ vàng.
        gold = ink(abs(abs(s) - 0.0150) - 0.0011, ws);
        gold = max(gold, ink(cloud(vec2(v / 0.026, s / 0.026)) * 0.026, both) * step(abs(s), 0.0125));
    } else if (part == 5.0) {
        // Đai: mây cuộn chạy ngang giữa hai chỉ bạc.
        gold = 0.8 * ink(cloud(vec2(s / 0.050, (v - 0.037) / 0.050)) * 0.050, both) * step(abs(v - 0.037), 0.022);
        gold = max(gold, ink(abs(v - 0.010) - 0.0010, w)); gold = max(gold, ink(abs(v - 0.064) - 0.0010, w));
    } else if (part == 6.0) {
        c = mix(base, vec3(0.170, 0.520, 0.470), 0.60 * smoothstep(0.55, 0.0, v));
        c = mix(c, base * vec3(0.45, 0.62, 0.70), 0.5 * smoothstep(0.9, 1.7, v));
        gold = 0.9 * ink(abs(v - 0.022) - 0.0012, w);
    } else if (part == 8.0) {
        // Vân kiên: viền sẫm giữa hai chỉ bạc, một chỉ mảnh chạy song song.
        if (back) { return base * 0.6; }
        c = mix(c, WINE, ink(v - 0.021, w));
        gold = max(ink(abs(v - 0.0030) - 0.0024, w), ink(abs(v - 0.021) - 0.0013, w));
        gold = max(gold, 0.6 * ink(abs(v - 0.029) - 0.0007, w));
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
    c += gGilt * vec3(0.30, 0.29, 0.26) * (0.25 * sweep + 0.55 * band * step(1.5, kind));
    if (kind == 1.0) {
        // Bóng của vải ngả đỏ rượu chứ không xám.
        float warm = smoothstep(0.02, 0.20, base.r - base.g);
        c *= mix(vec3(1.0), mix(vec3(1.0, 0.98, 0.96), vec3(1.0), lit), warm);
    }
    return c;
}
`;
