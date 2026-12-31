float hvLa(vec2 p, float h, float w) { float r = (h * h + w * w) / (2.0 * w); return length(vec2(abs(p.x) + r - w, p.y)) - r; }
float hvCanh(vec2 p, vec2 g, float a, float h, float w) { p -= g; p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)); return hvLa(p - vec2(0.0, h), h, w); }
/** Hoa văn trong khung bán kính 1: 1 cành trúc, 2 lửa, 3 mây, 4 sao, 5 sen, 6 bông tuyết. */
float hoaMot(vec2 m, float f) {
    vec2 a = vec2(abs(m.x), m.y); float d = 9.0;
    if (uVan == 1) { d = abs(m.x + 0.10 * sin(m.y * 2.0)) - 0.035; d = max(d, abs(m.y) - 1.0); d = min(d, hvCanh(m, vec2(0.0, 0.15), 0.75, 0.48, 0.11)); d = min(d, hvCanh(m, vec2(0.0, -0.15), -0.85, 0.46, 0.11)); d = min(d, hvCanh(m, vec2(0.0, 0.45), -0.45, 0.40, 0.09)); d = min(d, hvCanh(m, vec2(0.0, -0.45), 1.05, 0.40, 0.10)); }
    else if (uVan == 2) { vec2 p = vec2(m.x + 0.16 * sin(m.y * 3.4 + f), m.y); float g = hvLa(p, 1.0, 0.24); d = abs(g) - 0.045; d = min(d, hvLa(p + vec2(0.0, 0.35), 0.45, 0.10)); d = min(d, max(hvCanh(p, vec2(0.18, -0.85), 0.55, 0.52, 0.13), 0.07 - g)); d = min(d, max(hvCanh(vec2(-p.x, p.y), vec2(0.18, -0.85), 0.65, 0.44, 0.12), 0.07 - g)); }
    else if (uVan == 3) { float v = min(length(m - vec2(0.0, 0.18)) - 0.42, min(length(m - vec2(-0.48, -0.05)) - 0.30, length(m - vec2(0.46, -0.02)) - 0.34)); d = max(abs(v) - 0.05, -0.25 - m.y); d = min(d, abs(length(m - vec2(0.0, 0.18)) - 0.17) - 0.04); d = min(d, max(abs(m.y + 0.30 + 0.05 * sin(m.x * 5.0)) - 0.05, abs(m.x) - 1.0)); d = min(d, max(abs(m.y + 0.50 - 0.05 * sin(m.x * 5.0)) - 0.035, abs(m.x - 0.2) - 0.5)); }
    else if (uVan == 4) { d = min(hvLa(m, 1.0, 0.15), hvLa(m.yx, 0.72, 0.13)); vec2 p = vec2(a.x - a.y, a.x + a.y) * 0.7071; d = min(d, hvLa(p, 0.34, 0.08)); d = min(d, abs(length(m) - 0.62) - 0.022); }
    else if (uVan == 5) { m.y += 0.45; a.y = m.y; float g = hvCanh(a, vec2(0.0), 0.0, 0.55, 0.22), b = hvCanh(a, vec2(0.03, 0.0), 0.55, 0.50, 0.19), c = hvCanh(a, vec2(0.06, 0.0), 1.10, 0.42, 0.15); d = min(g, min(max(b, 0.05 - g), max(c, 0.05 - b))); d = min(d, max(abs(m.y + 0.10) - 0.03, a.x - 0.62)); }
    else { float q = atan(m.x, m.y), k = 6.2831853 / 6.0; q = abs(mod(q + k * 0.5, k) - k * 0.5); vec2 p = length(m) * vec2(sin(q), cos(q)); d = max(p.x - 0.045, p.y - 1.0); vec2 r = p - vec2(0.0, 0.45); d = min(d, max(abs(r.y - r.x * 1.1) - 0.05, abs(r.x) - 0.24)); r = p - vec2(0.0, 0.70); d = min(d, max(abs(r.y - r.x * 1.1) - 0.045, abs(r.x) - 0.15)); }
    return d;
}
/** Rải hoa văn dọc gấu: to nhỏ so le. o: bước, y0: cao từ gấu, r0: bán kính. */
float hoaVan(float s, float v, float o, float y0, float r0) {
    float i = floor(s / o), f = i * 2.31, x = s - (i + 0.5) * o, r = r0 * (1.0 + 0.16 * sin(f * 1.7)), a = 0.16 * sin(f * 3.1);
    vec2 p = vec2(x, v - y0 - 0.22 * r0 * sin(f)); p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)); float d = hoaMot(p / r, f) * r;
    float j = floor(s / o + 0.5), y = s - j * o; r = r0 * 0.46; p = vec2(y, v - y0 - r0 * (1.25 + 0.35 * sin(j * 1.9))); return min(d, hoaMot(p / r, j) * r);
}
