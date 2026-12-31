/** Lá hẹp dựng đứng, nửa cao h, nửa rộng w. */
float la(vec2 p, float h, float w) { float r = (h * h + w * w) / (2.0 * w); return length(vec2(abs(p.x) + r - w, p.y)) - r; }
/** Cánh mọc từ gốc g, nghiêng a. */
float canh(vec2 p, vec2 g, float a, float h, float w) { p -= g; p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)); return la(p - vec2(0.0, h), h, w); }
float net(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 e = b - a, w = p - a; float h = clamp(dot(w, e) / dot(e, e), 0.0, 1.0); return length(w - e * h) - mix(ra, rb, h); }
/** Mười sáu ấn ký vẽ mới. 1 tới 8 cho nữ, 9 tới 16 cho nam. m tính bằng mm từ giữa trán. */
float anKy(vec2 m) {
    vec2 a = vec2(abs(m.x), m.y); float d = 99.0;
    if (uAn == 1) { // Liên Hoa
        float g = canh(a, vec2(0.0, -7.0), 0.0, 9.0, 3.1), b = canh(a, vec2(0.6, -7.0), 0.52, 7.4, 2.5), c = canh(a, vec2(1.4, -7.2), 1.08, 5.6, 1.9);
        d = min(g, min(max(b, 0.8 - g), max(c, 0.8 - b))); d = min(d, length(a - vec2(0.0, -10.2)) - 1.1);
    } else if (uAn == 2) { // Tân Nguyệt
        d = max(length(a - vec2(0.0, 1.0)) - 8.4, 7.6 - length(a - vec2(0.0, 4.2))); d = min(d, la(a - vec2(0.0, 3.6), 5.0, 1.7)); d = min(d, length(a - vec2(0.0, -10.4)) - 1.0);
    } else if (uAn == 3) { // Hàn Mai
        float q = atan(m.x, m.y), k = 6.2831853 / 5.0; q = abs(mod(q + k * 0.5, k) - k * 0.5); vec2 p = length(m) * vec2(sin(q), cos(q));
        d = max(length(p - vec2(0.0, 5.3)) - 3.4, 0.45 - p.x + 0.0 * p.y); d = max(length(p - vec2(0.0, 5.3)) - 3.3, 2.2 - length(p)); d = max(d, 0.35 - (p.x < 0.0 ? 0.0 : k * 0.5 - q) * length(m)); d = min(d, length(m) - 1.2);
    } else if (uAn == 4) { // Hoả Liên
        d = max(length(a - vec2(-5.2, -1.5)) - 7.6, -a.x); d = max(length(m - vec2(-5.2, -1.5)) - 7.6, length(m - vec2(5.2, -1.5)) - 7.6);
        d = min(d, max(length(a - vec2(1.2, -0.2)) - 5.8, 4.3 - length(a - vec2(0.6, 2.2)))); d = min(d, length((a - vec2(0.0, 9.0)) / vec2(1.0, 1.25)) - 1.15);
    } else if (uAn == 5) { // Hồ Điệp
        d = canh(a, vec2(0.5, -1.0), 0.80, 5.8, 2.7); d = min(d, canh(a, vec2(0.5, -2.0), 2.15, 4.0, 1.7)); d = min(d, la(a - vec2(0.0, -1.5), 5.0, 0.8)); d = min(d, net(a, vec2(0.3, 3.5), vec2(2.6, 9.0), 0.5, 0.15)); d = min(d, length(a - vec2(2.8, 9.4)) - 0.7);
    } else if (uAn == 6) { // Lệ Châu
        vec2 p = a - vec2(0.0, -1.0); float w = max(length(p) - 4.4, -99.0); w = min(w, max(p.x * 0.88 + p.y * 0.47 - 4.4, 1.0 - p.y)); d = abs(w) - 0.55; d = min(d, length(p) - 1.7);
        d = min(d, canh(a, vec2(5.4, -4.0), 0.25, 4.0, 0.9)); d = min(d, length(a - vec2(0.0, -9.6)) - 0.9);
    } else if (uAn == 7) { // Băng Hoa
        float q = atan(m.x, m.y), k = 6.2831853 / 6.0; q = abs(mod(q + k * 0.5, k) - k * 0.5); vec2 p = length(m) * vec2(sin(q), cos(q));
        d = la(p - vec2(0.0, 5.0), 5.4, 0.95); d = min(d, net(p, vec2(0.0, 4.6), vec2(2.3, 7.0), 0.55, 0.2)); d = min(d, length(m) - 1.3);
    } else if (uAn == 8) { // Phượng Vũ
        d = la(a - vec2(0.0, 2.5), 9.5, 1.7); d = max(d, 0.9 - length(a - vec2(0.0, 4.5))); d = min(d, length(a - vec2(0.0, 4.5)) - 0.55);
        d = min(d, max(abs(length(a - vec2(8.0, -4.5)) - 6.2) - 0.75 * smoothstep(-8.0, 0.0, a.y), max(a.x - 7.0, -4.5 - a.y))); d = min(d, length(a - vec2(7.4, 1.6)) - 1.15); d = min(d, net(a, vec2(5.2, -3.6), vec2(1.6, -9.2), 0.75, 0.15));
    } else if (uAn == 9) { // Kiếm Ý
        d = la(a - vec2(0.0, 2.0), 11.0, 1.55); d = min(d, net(a, vec2(0.0, -6.4), vec2(4.6, -4.6), 0.85, 0.2)); d = min(d, net(a, vec2(0.0, -6.4), vec2(0.0, -11.0), 0.7, 0.5)); d = min(d, canh(a, vec2(2.6, -2.0), 0.16, 4.6, 0.6));
    } else if (uAn == 10) { // Lôi Ấn
        d = net(m, vec2(2.4, 11.5), vec2(-2.6, 0.6), 0.25, 1.25); d = min(d, net(m, vec2(-2.6, 0.6), vec2(2.6, 1.4), 1.0, 1.0)); d = min(d, net(m, vec2(2.6, 1.4), vec2(-2.0, -11.5), 1.25, 0.15)); d = min(d, net(m, vec2(-5.6, 5.4), vec2(-6.2, -2.0), 0.6, 0.1)); d = min(d, net(m, vec2(5.8, 3.4), vec2(5.2, -4.4), 0.6, 0.1));
    } else if (uAn == 11) { // Thiên Viêm
        vec2 p = vec2(m.x + 1.5 * sin(m.y * 0.30), m.y); d = la(p - vec2(0.0, 1.0), 10.5, 2.0); d = min(d, max(canh(vec2(p.x, p.y), vec2(1.6, -8.0), 0.42, 6.0, 1.35), 0.7 - d)); d = min(d, max(canh(vec2(-p.x, p.y), vec2(1.6, -8.0), 0.50, 5.0, 1.25), 0.7 - la(p - vec2(0.0, 1.0), 10.5, 2.0)));
    } else if (uAn == 12) { // Thiên Nhãn
        d = abs(la(a, 11.5, 4.4)) - 0.60; d = min(d, la(a, 6.0, 1.6)); d = min(d, canh(a, vec2(6.4, -3.5), 0.0, 3.5, 0.65));
    } else if (uAn == 13) { // Long Giác
        d = min(net(a, vec2(1.3, -9.5), vec2(3.4, -1.0), 0.5, 1.15), net(a, vec2(3.4, -1.0), vec2(7.0, 4.0), 1.15, 0.85)); d = min(d, net(a, vec2(7.0, 4.0), vec2(6.6, 11.5), 0.85, 0.1)); d = min(d, net(a, vec2(4.2, 0.4), vec2(3.2, 6.0), 0.8, 0.1)); d = min(d, la(a - vec2(0.0, -2.0), 4.4, 1.1));
    } else if (uAn == 14) { // Vân Văn
        float v = min(length(a - vec2(0.0, 5.0)) - 4.0, length(a - vec2(4.9, 0.6)) - 3.1); v = min(v, length(a - vec2(0.0, 0.0)) - 3.2); d = abs(v) - 0.6; d = min(d, la(a - vec2(0.0, 3.2), 4.2, 1.1)); d = min(d, length(a - vec2(4.9, 0.6)) - 0.95); d = min(d, la(a - vec2(0.0, -8.0), 3.6, 0.95));
    } else if (uAn == 15) { // Tinh Thần
        d = min(la(a, 11.5, 1.75), la(a.yx, 7.4, 1.45)); vec2 p = vec2(a.x - a.y, a.x + a.y) * 0.7071; d = min(d, la(p, 4.4, 0.9)); d = max(d, 0.75 - abs(length(a) - 0.0)); 
    } else { // Liệt Nhật
        d = abs(length(a - vec2(0.0, -3.0)) - 4.2) - 0.65; d = min(d, length(a - vec2(0.0, -3.0)) - 1.5); d = min(d, la(a - vec2(0.0, 7.4), 4.6, 0.95)); d = min(d, canh(a, vec2(2.9, 2.0), 0.52, 3.4, 0.8)); d = min(d, canh(a, vec2(5.2, -0.6), 1.05, 2.4, 0.65));
    }
    return d;
}
