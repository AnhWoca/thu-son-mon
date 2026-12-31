/** Một nét cong thuôn hai đầu: đi từ a qua gần b tới c. */
float netCong(vec2 p, vec2 a, vec2 b, vec2 c, float rong) {
    float d = 1.0e6; vec2 u = a;
    for (int i = 1; i <= 7; i++) {
        float t = float(i) / 7.0; vec2 v = mix(mix(a, b, t), mix(b, c, t), t), e = v - u, w = p - u; float h = clamp(dot(w, e) / dot(e, e), 0.0, 1.0), k = (float(i) - 1.0 + h) / 7.0;
        d = min(d, length(w - e * h) - 0.5 * rong * (0.25 + 0.75 * sin(3.1416 * min(1.0, k + 0.12)))); u = v;
    }
    return d;
}
//--- THÂN: chạy trong drawFeatures, trước mắt mũi miệng. c là màu da đang vẽ, half_ là toạ độ nửa mặt.
    if (uBehind < 1.0 && uTuoi + uLun + uRauNen.w > 0.0 && half_.x < 72.0) {
        float xa = smoothstep(2.2, 0.9, gPixel), trungNien = smoothstep(0.0, 0.5, uTuoi), caoNien = smoothstep(0.55, 1.0, uTuoi), hieu = uChinh[0].y; vec3 nep = da * vec3(0.815, 0.605, 0.545);
        float it = max(0.55, 0.8 * gPixel);
        if (uTuoi > 0.0) {
            float m = 0.0;
            // Rãnh từ cánh mũi xuống khoé miệng, rồi hai bên cằm.
            m = max(m, (0.62 * trungNien + 0.30 * caoNien) * cover(netCong(half_, vec2(15.5, 1454.5), vec2(20.0, 1451.0), vec2(22.5, 1443.0 - 5.0 * caoNien), it + 0.9 * trungNien)));
            m = max(m, 0.60 * caoNien * cover(netCong(half_, vec2(18.5, 1431.0), vec2(20.5, 1426.5), vec2(18.8, 1421.0), it + 0.5)));
            // Bọng mắt.
            vec2 q = half_ - vec2(36.8, 1489.2 + hieu);
            m = max(m, (0.42 * trungNien + 0.38 * caoNien) * cover(netCong(q, vec2(-13.0, -11.5), vec2(-2.0, -20.0), vec2(12.0, -15.5), it + 0.35)));
            m = max(m, 0.45 * caoNien * cover(netCong(q, vec2(-11.0, -16.5), vec2(-2.0, -24.0), vec2(9.0, -21.0), it)));
            // Vết chân chim.
            m = max(m, 0.55 * trungNien * cover(netCong(q, vec2(25.5, -1.0), vec2(29.0, -2.0), vec2(31.5, -5.0), it + 0.2)));
            m = max(m, 0.62 * caoNien * cover(min(netCong(q, vec2(26.0, 3.5), vec2(30.0, 4.5), vec2(33.5, 3.0), it + 0.2), netCong(q, vec2(23.0, -6.0), vec2(26.5, -8.5), vec2(28.5, -12.0), it + 0.2))));
            // Nếp giữa hai mày và trên trán.
            m = max(m, 0.50 * caoNien * cover(netCong(half_, vec2(5.2, 1507.0), vec2(4.2, 1512.0), vec2(5.4, 1518.0), it + 0.3)));
            float ne = uAn > 0 ? smoothstep(17.0, 21.0, half_.x) : 1.0;
            m = max(m, ne * 0.42 * trungNien * cover(netCong(half_, vec2(-1.0, 1531.5), vec2(14.0, 1530.0), vec2(31.0, 1534.0), it + 0.3)));
            m = max(m, ne * 0.42 * caoNien * cover(netCong(half_, vec2(-1.0, 1541.0), vec2(14.0, 1539.5), vec2(27.0, 1543.0), it + 0.3)));
            c = mix(c, nep, m * xa * DO_DAM);
        }
        if (uLun > 0.0) {
            // Râu mới nhú: một lớp xám nhạt quanh miệng và hàm.
            float ham = 1446.0 + 0.50 * max(0.0, half_.x - 30.0) + 0.016 * pow(max(0.0, half_.x - 38.0), 2.0) - 13.0 * smoothstep(33.0, 21.0, half_.x), mep = smoothstep(1.25, 0.55, length((half_ - vec2(9.0, 1444.0 + uChinh[2].y - 0.12 * half_.x)) / vec2(13.0, 5.6)));
            float vung = max(smoothstep(4.0, -7.0, half_.y - ham), mep) * smoothstep(1400.0, 1408.0, half_.y + 6.0) * smoothstep(1.0, 1.6, length((half_ - vec2(0.0, 1433.0 + uChinh[2].y)) / vec2(11.0, 3.4)));
            vec3 rau = uMay.x < 0.0 ? vec3(0.20, 0.18, 0.22) : uMay; c = mix(c, mix(c, rau, 0.20), vung);
        }
        if (uRauNen.w > 0.0 && at.y > 1395.0) {
            // Nền dưới râu quai nón, để các lọn râu không hở da.
            float x = half_.x, tren = x < 22.0 ? 1423.0 + 0.0060 * x * x : 1426.0 + 0.62 * (x - 22.0) + 0.0175 * (x - 22.0) * (x - 22.0), rang = 1.6 * abs(fract(at.x * 0.21) - 0.5) + 1.0 * abs(fract(at.x * 0.37) - 0.5);
            c = mix(c, uRauNen.rgb, smoothstep(0.6, -0.6, (half_.y - tren - 5.0 + 3.0 * rang) / max(1.0, 2.0 * gPixel)));
        }
        if (at.y < 1420.0 || (at.y > 1526.0 && !(uAn > 0 && half_.x < 18.0 && at.y < 1564.0))) { return pow(c, vec3(2.2)) / LIFT; }
    }
