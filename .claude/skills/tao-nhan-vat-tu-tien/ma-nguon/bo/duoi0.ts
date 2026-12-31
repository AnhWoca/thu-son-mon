    // NAM_VAI: nam vai rộng hơn khung chung. Xương vẫn quay như cũ, chỉ đầu vai dời ra.
    if (where.endsWith("nam")) { for (const n of ["upperarm_l", "upperarm_r"]) { bone(n).position.multiplyScalar(1.13); } root.updateMatrixWorld(true); }
    const figure = new Figure(plainRig), from0 = plainRig.bones.get("pelvis")!.position, to0 = bone("pelvis").position.clone(), group = new T.Group(), swap = new T.Quaternion(), hips = new T.Vector3();
    group.add(root); root.add(blade); const kiemRieng = chon.kiem !== false; blade.visible = kiemRieng;

    // ---- Dáng ngồi: vải váy không uốn theo đùi được, nên dựng sẵn một tấm váy trải quanh chỗ ngồi và đổi lưới khi ngồi xuống.
    const robe = her.Robe, dung = robe.geometry, ngoiSan = 0.565 - (0.21 - drop(shape)), names_ = rig.joints.map((j) => j.name);
    const ngoi = (() => {
        const g = dung.clone(), p = g.getAttribute("position") as T.BufferAttribute, uv = g.getAttribute("uv"), col = g.getAttribute("color"), j = g.getAttribute("skinIndex") as T.BufferAttribute, w = g.getAttribute("skinWeight") as T.BufferAttribute, n = g.getAttribute("normal") as T.BufferAttribute;
        const vay = names_.map((n) => /^(skirt|cord|thigh|calf|knee)/.test(n)), chan = names_.map((n) => /^(foot|ball)/.test(n)), hong = names_.indexOf("pelvis"), W = 0.985 - drop(shape), moved = new Uint8Array(p.count);
        for (let i = 0; i < p.count; i++) {
            let a = 0, b = 0; for (let k = 0; k < 4; k++) { const s = w.getComponent(i, k), q = j.getComponent(i, k); if (vay[q]) { a += s; } if (chan[q]) { b += s; } }
            const y = p.getY(i), x = p.getX(i), z = p.getZ(i) - 0.02, part = Math.floor(uv.getX(i) / 10), cloth = part === 1 || part === 2 || part === 6;
            if (b > 0.3 || (a > 0.5 && part < 0 && y < 0.40)) { p.setXYZ(i, 0, 0.70, 0.02); moved[i] = 2; }
            else if (y < W && (a > 0.02 || (cloth && y < W - 0.04))) {
                // h: đã xuôi theo vải bao xa kể từ eo. Vải phủ qua đùi, gập ở đầu gối rồi trải ra sàn.
                const h = W - y, ang = Math.atan2(x, z), c = Math.cos(ang), s = Math.abs(Math.sin(ang)), r0 = Math.hypot(x, z), knee = c > 0 ? 0.255 + 0.10 * Math.pow(s, 1.5) : 0.17 + 0.185 * Math.pow(s, 2);
                const start = 0.115, lap = Math.hypot(knee - start, 0.055), side = W - 0.055 - ngoiSan - 0.03, trong = n.getX(i) * x + n.getZ(i) * z < 0, over = (part === 1 ? (trong ? 0.012 : 0.026) : part === 6 ? (trong ? 0.036 : 0.046) : part < 1 ? 0.050 : trong ? -0.014 : -0.004) * Math.min(1, h / 0.05);
                let r: number, Y: number;
                if (h < lap) { const t = h / lap; r = mix(Math.max(start, Math.min(r0, 0.15)), knee, t); Y = W - 0.055 * t * t; }
                else if (h < lap + side) { const t = (h - lap) / side; r = knee + 0.035 * Math.sin(t * Math.PI / 2) + 0.012 * Math.sin(ang * 13) * t; Y = W - 0.055 - (side) * (t * t * (3 - 2 * t)); }
                else { const t = h - lap - side; r = knee + 0.035 + t * 0.62 + 0.012 * Math.sin(ang * 13); Y = ngoiSan + 0.03 - 0.022 * Math.min(1, t * 8) + 0.012 * Math.max(0, Math.sin(ang * 13)) * Math.min(1, t * 6); }
                r += over; Y += Math.max(over, h > lap + side ? 0 : -1);
                p.setXYZ(i, Math.sin(ang) * r, Y, Math.cos(ang) * r + 0.02); moved[i] = 1;
            }
            if (moved[i]) { j.setXYZW(i, hong, 0, 0, 0); w.setXYZW(i, 1, 0, 0, 0); }
        }
        const old = n.clone(), idx = g.index!, sum = new Float32Array(p.count * 3), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3();
        for (let t = 0; t < idx.count; t += 3) { const q = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)]; if (!moved[q[0]] && !moved[q[1]] && !moved[q[2]]) { continue; } A.fromBufferAttribute(p, q[0]); B.fromBufferAttribute(p, q[1]).sub(A); C.fromBufferAttribute(p, q[2]).sub(A); B.cross(C); for (const v of q) { sum[v * 3] += B.x; sum[v * 3 + 1] += B.y; sum[v * 3 + 2] += B.z; } }
        for (let i = 0; i < p.count; i++) { if (moved[i] === 1) { A.set(sum[i * 3], sum[i * 3 + 1], sum[i * 3 + 2]); if (A.lengthSq() > 0) { A.normalize(); n.setXYZ(i, A.x, A.y, A.z); } } else { n.setXYZ(i, old.getX(i), old.getY(i), old.getZ(i)); } }
        void col; return g;
    })();
    let choToc: Promise<void> = Promise.resolve(); const dauX = names_.indexOf("Head"), matMu = new WeakMap<T.BufferGeometry, T.BufferAttribute>();
    /** Nam đứng thì mặc quần (tờ 9), ngồi thì thay bằng trường trong (tờ 2) trải quanh chỗ ngồi. */
    const locPhan = (g: T.BufferGeometry): T.BufferAttribute => {
        const full = dayDu.get(g) ?? (g.index as T.BufferAttribute); dayDu.set(g, full); if (!where.endsWith("nam")) { return full; }
        const uv = g.getAttribute("uv"), bo = g.userData.ngoi ? 9 : 2, out: number[] = []; for (let i = 0; i < full.count; i += 3) { if (Math.floor(uv.getX(full.getX(i)) / 10) !== bo) { out.push(full.getX(i), full.getX(i + 1), full.getX(i + 2)); } }
        return new T.Uint32BufferAttribute(out, 1);
    };
    /** Cất hoặc trả lại những tam giác chỉ dính vào xương đầu (mũ, trâm, hoa cài). */
    const mu = (g: T.BufferGeometry): void => {
        const du = matMu.get(g) ?? locPhan(g); matMu.set(g, du); if (!muMu) { g.setIndex(du); return; }
        const j = g.getAttribute("skinIndex"), w = g.getAttribute("skinWeight"), p = g.getAttribute("position"), out: number[] = [], tren = 1.50 - drop(shape);
        for (let i = 0; i < du.count; i += 3) { const v = du.getX(i); let s = 0; for (let k = 0; k < 4; k++) { if (j.getComponent(v, k) === dauX) { s += w.getComponent(v, k); } } if (s < 0.9 || p.getY(v) < tren) { out.push(v, du.getX(i + 1), du.getX(i + 2)); } }
        g.setIndex(out);
    };
    const thayLuoi = (g: T.BufferGeometry): void => { mu(g); root.traverse((o) => { if (o instanceof T.Mesh && o.name.startsWith("Robe")) { o.geometry = g; } }); };

    // ---- Người chơi chọn: màu tóc, da, mắt, ấn ký, khuôn mặt
    const mau = (h: string): T.Color => new T.Color(h), man = (h: string, to: T.Vector3): void => { const c = new T.Color(h).convertLinearToSRGB(); to.set(c.r, c.g, c.b); };
    const matGoc = Float32Array.from(her.Face.geometry.getAttribute("position").array as Float32Array), DA_GOC = mau("#ffe6da"), camY = 1.405 - drop(shape);
    let kMat = "goc", kKhuon = "goc", chinhMat: Record<string, number> = {}, gia = 0, bac = 0, rauMa = "khong", mauLong: string | null = null, rau: Bo | null = null; const sonRau = toonRau();
    /** Màu lông mày: theo tóc, ngả trắng theo phần đã bạc. */
    const datMay = (): void => { datNen(); const v = CHINH.uMay.value; if (mauLong) { man(mauLong, v); v.multiplyScalar(0.62); } else { v.set(0.137, 0.114, 0.149); } if (!mauLong && bac === 0) { v.set(-1, 0, 0); return; } v.lerp(new T.Vector3(0.74, 0.76, 0.82), Math.pow(bac, 1.3)); };
    const datNen = (): void => { const v = new T.Vector3(0.285, 0.270, 0.330); if (mauLong) { man(mauLong, v); v.multiplyScalar(0.92); } v.lerp(new T.Vector3(0.70, 0.715, 0.775), Math.pow(bac, 0.8)); CHINH.uRauNen.value.set(v.x, v.y, v.z, rauMa === "quai" || rauMa === "tien" ? 1 : 0); };
    const moRau = (): void => { rau?.bo(); rau = dungRau(rauMa, her.Face.geometry, bone("Head"), rig.inverses[dauX], 4 * ((chinhMat.miengCao ?? 50) - 50) / 50, (m) => { dress(m, sonRau); m.frustumCulled = false; }); CHINH.uLun.value = rauMa === "lun" ? 1 : 0; datNen(); };
    const datMat = (f: Record<string, number>): void => {
        chinhMat = f; face.datDang(kMat, kKhuon, gia); const K = { ...face.khuon, ...khuonTheoTuoi(face.khuon, gia) }; CHINH.uTuoi.value = Math.max(0, gia);
        const k = (n: string): number => ((f[n] ?? 50) - 50) / 50, C = CHINH.uChinh.value;
        C[0].set(K.mat[0] + 2.6 * k("matXa"), K.mat[1] + 5 * k("matCao"), K.mat[2] * (1 + 0.14 * k("matTo") + 0.10 * k("matDai")), K.mat[2] * (1 + 0.16 * k("matTo"))); C[1].set(0.16 * k("matXech"), 4.5 * k("mayCao"), 0.20 * k("mayXech"), K.may * (1 + 0.55 * k("mayDay")));
        C[2].set(1 + 0.30 * k("miengRong"), 4 * k("miengCao"), 2.4 * k("cuoi"), 4 * k("muiCao")); C[3].set(K.moi + 0.45 * k("moiDam"), K.ma + 0.40 * k("maHong"), face.trong * (1 + 0.14 * k("trongTo")), 0);
        const p = her.Face.geometry.getAttribute("position") as T.BufferAttribute, uv = her.Face.geometry.getAttribute("uv"), ham = k("hamRong"), cam = k("camDai");
        for (let i = 0; i < p.count; i++) { let x = matGoc[i * 3], y = matGoc[i * 3 + 1], h = y - camY; if (uv.getX(i) < 200 && h > -0.004 && h < 0.13) { const a = T.MathUtils.smoothstep(h, -0.004, 0.012) * (1 - T.MathUtils.smoothstep(h, 0.045, 0.125)); x *= (1 + 0.10 * ham * a) * K.ngang(h); y -= 0.008 * cam * (1 - T.MathUtils.smoothstep(h, 0.0, 0.05)) + K.cam * (1 - T.MathUtils.smoothstep(h, 0.0, 0.075)); } p.setX(i, x); p.setY(i, y); } p.needsUpdate = true; if (rau) { moRau(); }
    };
    // ---- Kiểu tóc: mỗi kiểu một tệp lưới, tải khi cần và giữ lại. Xoã tóc thì cất mũ và trâm.
    const TOC_GOC = where.endsWith("nam") ? "duoi" : "nua", luoiToc: Record<string, Promise<T.BufferGeometry>> = { [TOC_GOC]: Promise.resolve(her.Hair.geometry) }; let toc = TOC_GOC, muMu = false;
    const datToc = async (k: string): Promise<void> => {
        if (!["duoi", "nua", "xoa", "bui"].includes(k)) { k = TOC_GOC; } toc = k;
        const g = await (luoiToc[k] ??= part(`${where}/Hair-${k}.bin`).then((g) => { const p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) { p.setY(i, shorter(shape, p.getY(i))); } return g; }).catch((e) => { delete luoiToc[k]; throw e; }));
        if (toc !== k) { return; } root.traverse((o) => { if (o instanceof T.Mesh && o.name.startsWith("Hair")) { o.geometry = g; } });
        if (muMu !== (k === "xoa")) { muMu = k === "xoa"; mu(dung); ngoi?.dispose(); ngoi = dangNgoi ? maySanNgoi(dung) : null; thayLuoi(ngoi ?? dung); }
    };
    const dat = (o: any): void => {
        if (o.toc !== undefined) { choToc = datToc(o.toc ?? TOC_GOC); choToc.catch(() => {}); }
        if (o.mauToc !== undefined) { const t = o.mauToc; CHON.uTocBat.value = t ? 1 : 0; if (t) { CHON.uToc.value.copy(mau(t[0])); CHON.uTocNgon.value.copy(mau(t[1] ?? t[0])); } mauLong = t ? t[0] : null; datMay(); }
        if (o.bac !== undefined) { bac = typeof o.bac === "number" ? Math.min(1, Math.max(0, o.bac)) : BAC[o.bac] ?? 0; CHON.uBac.value = bac; datMay(); }
        if (o.da !== undefined) { if (o.da) { const c = mau(o.da); CHON.uDa.value.setRGB(c.r / DA_GOC.r, c.g / DA_GOC.g, c.b / DA_GOC.b); } else { CHON.uDa.value.setRGB(1, 1, 1); } }
        if (o.mauMat !== undefined) { CHINH.uMatBat.value = o.mauMat ? 1 : 0; if (o.mauMat) { man(o.mauMat, CHINH.uMatMau.value); } }
        if (o.an !== undefined) { const ds = [...AN_KY.lan, ...AN_KY.van]; CHINH.uAn.value = o.an ? ds.indexOf(o.an.kieu) + 1 : 0; if (o.an?.mau) { man(MAU_AN[o.an.mau] ?? o.an.mau, CHINH.uAnMau.value); } }
        if (o.tamMa !== undefined) { CHON.uMa.value = o.tamMa === true ? 1 : Number(o.tamMa) || 0; }
        if (o.kieuMat !== undefined) { kMat = o.kieuMat ?? "goc"; } if (o.khuon !== undefined) { kKhuon = o.khuon ?? "goc"; }
        if (o.tuoi !== undefined) { gia = TUOI[o.tuoi] ?? 0; }
        if (o.mat !== undefined || o.kieuMat !== undefined || o.khuon !== undefined || o.tuoi !== undefined) { datMat(o.mat ?? (o.mat === null ? {} : chinhMat)); }
        if (o.rau !== undefined && (o.rau ?? "khong") !== rauMa) { rauMa = where.endsWith("nam") ? o.rau ?? "khong" : "khong"; moRau(); }
    };

    /** Đặt xương theo một dáng, như Figure.clip làm nhưng ngay trong khung hình. */
    const ghi = (b: Body): void => {
        figure.pose(b);
        for (const n of ALL) { const j = figure.joint(n), up = j.parent!; bone(n).quaternion.copy(swap.copy(up.turn).multiply(up.rest).invert().multiply(j.turn).multiply(j.rest).normalize()); }
        const p = figure.joint("pelvis"), r = figure.joint("root"); hips.copy(p.place).sub(r.at).applyQuaternion(swap.copy(r.rest).invert());
        bone("pelvis").position.set(to0.x + (hips.x - from0.x) * shape.legs, to0.y + (hips.y - from0.y) * shape.legs, to0.z + (hips.z - from0.z) * shape.legs);
    };
    // Người đứng chéo trên kiếm một góc này so với hướng quái, để từ sau lưng thấy được cả thanh kiếm.
    const CHEO = 0.62, than: Dang = JSON.parse(JSON.stringify(NGHI)), tay = new T.Vector3(), e3 = new T.Euler(), speed = new T.Vector3(0, 0, 2.3), feet = new T.Vector3(), here = new T.Vector3();
    let w = 0, spin = 0, last = 0, tung = 0, dangNgoi = false, len = 0;
    const lerp3 = (a: number[], b: number[], k: number): number[] => a.map((v, i) => v + (b[i] - v) * k);
    const onBall = (x: number, z: number, out: number, up: number, ra: number): any => { const a = ankleOf(BALL + up, 0, 0), t = out * DEG; return { p: [x + Math.sin(t) * a[1] * (x > 0 ? 1 : -1), a[0], z + ra + Math.cos(t) * a[1]], heel: 0, out, toes: 0 }; };
    /** Tay theo bảng động tác của game: đo từ vai của game rồi đặt vào vai của người này, cùng xoay theo ngực. */
    const vung = (p: number[], s: number, g: number[], sum: number): Hand => {
        tay.set(p[0] - 0.20 * s, p[1] - 1.385, p[2]).multiplyScalar(0.80); const far = tay.length(); if (far > 0.455) { tay.multiplyScalar(0.455 / far); }
        e3.set(g[0], sum, g[2], "YXZ"); tay.x += 0.152 * s; tay.applyEuler(e3); const from = new T.Vector3(0.152 * s, 0, 0).applyEuler(e3), way = tay.clone().sub(from).normalize();
        return hand([tay.x, 1.345 + tay.y + 0.02 * g[0], tay.z + 0.02 + 0.10 * g[0]], [way.x, way.y, way.z], [-way.y * 0.4 - 0.15 * s, -1, 0.1], [0.75 * s, -0.7, -0.25], 0.2, s < 0 ? 1 : 0.6);
    };
    /** Ngồi xếp bằng, hai bàn tay kết ấn trước bụng; bay lên thì hai tay mở ra. */
    const ngoiThien = (dt: number, t: number, bay: number): void => {
        const th = wave(t / 5.4), l3 = (a: number[], b: number[]): number[] => lerp3(a, b, bay);
        const ta = (s: number): Hand => hand(l3([0.052 * s, 1.035 + 0.003 * th, 0.215 + (s > 0 ? 0.012 : 0)], [0.400 * s, 1.30, 0.10]), l3([-0.93 * s, -0.10, 0.34], [0.72 * s, 0.35, 0.60]), l3([0, 0.96, -0.28], [0, 0.85, 0.50]), l3([0.95 * s, -0.45, -0.20], [0.6 * s, -0.8, -0.3]), 0.22);
        ghi({ hips: [0, 0, 0], pelvis: [0, 0, 0], chest: [1.5 - 1.3 * th - 5 * bay, 0, 0], head: [5 + 0.8 * th - 14 * bay, 0, 0.6 * wave(t / 13)], left: ta(1), right: ta(-1), feet: [{ p: [0.085, ANKLE, 0], heel: 0, out: 5, toes: 0 }, { p: [-0.085, ANKLE, 0], heel: 0, out: 5, toes: 0 }] });
        root.parent = null; root.rotation.y = 0; root.position.set(0, -ngoiSan + 0.35 * bay, 0); root.updateMatrixWorld(true); speed.set(0, 0, 0.25);
        const n = Math.max(1, Math.ceil(dt / 0.02)); for (let i = 0; i < n; i++) { springs.update(feet.copy(bone("pelvis").getWorldPosition(here)), speed, 0, t - dt + dt * (i + 1) / n, dt / n); }
        root.parent = group; last = t;
    };
    const nguoi = {
        group, xuong: rig.bones, dat(o: any): Promise<void> { dat(o); return choToc; }, huong: 0, xa: 0, head: bone("Head"), eyeAt: [0, 0], anime: true, get dang() { return than; },
        ra(k: string): boolean { return !dangNgoi && dt3.ra(k); }, setFace(m: any): void { datMat(m ?? {}); }, attack(): void { if (!dangNgoi) { dt3.ra("thuong"); } },
        get sitting() { return dangNgoi; },
        /** Ngồi xếp bằng hay đứng dậy. Đổi ngay trong một khung hình. */
        sit(on: boolean): void { dangNgoi = on; dt3.nghi(); len = 0; thayLuoi(on ? ngoi : dung); blade.visible = kiemRieng && !on; },
        /** Bay lên khi đột phá, chừng 2,4 giây. */
        rise(): void { len = 1; },
        bo(): void { group.removeFromParent(); ngoi.dispose(); group.traverse((o) => { if (o instanceof T.Mesh) { o.geometry.dispose(); } }); dung.dispose(); },
        cam: null as T.PerspectiveCamera | null,
        update(dt: number, t: number): void {
            len = Math.max(0, len - dt / 2.4); const u0 = Math.min(1, Math.max(0, len)), bay = Math.sin(Math.PI * u0 * u0 * (3 - 2 * u0));
            if (dangNgoi) { ngoiThien(dt, t, bay); return; }
            const D = dt3.buoc(dt), k1 = 1 - Math.exp(-dt * (D ? 24 : 8)), xoay = D !== null && (dt3.ten === "luan" || dt3.ten === "cuoi");
            // Vừa xoay trọn vòng thì coi như đã về chỗ, không quay ngược lại.
            if (!D) { const v = Math.round(than.g[1] / (2 * Math.PI)) * 2 * Math.PI; than.g[1] -= v; spin -= Math.round(spin / (2 * Math.PI)) * 2 * Math.PI; }
            for (const k of Object.keys(than) as (keyof Dang)[]) { const to = D ? D[k] : NGHI[k]; for (let i = 0; i < to.length; i++) { than[k][i] += (to[i] - than[k][i]) * k1; } }
            w += ((D ? 1 : 0) - w) * k1; if (xoay) { tung = 1; } else if (!D) { tung = 0; } spin += ((tung ? than.g[1] : 0) - spin) * (tung ? 1 : k1);
            const h = this.huong * CHEO, b = wave(t / 3), slow = wave(t / 6), late = wave(t / 3 - 0.15), g = than.g, d = than.d, m = than.m, yaw = (tung ? 0 : g[1]) + this.huong * (1 - CHEO), f = than.b, R = 180 / Math.PI;
            const ngucNghi = [5 - 1.2 * b, 14 + 2 * slow, -2 + 2.5 * slow], nguc = lerp3(ngucNghi, [4 + g[0] * R, yaw * R, g[2] * R], w);
            const trai = hand([0.235, 1.300 + 0.012 * late, 0.425], [-0.18, 0.18, 0.97], [-0.60, -0.78, 0.05], [0.75, -0.65, -0.10], 0.3, 1), phai = hand([-0.400, 1.055 + 0.014 * b, -0.105], [-0.72, -0.62, -0.25], [0.45, -0.75, 0.30], [-0.35, 0.10, -0.95], 0.18);
            const tron = (a: Hand, z: Hand): Hand => ({ p: lerp3(a.p, z.p, w), fingers: lerp3(a.fingers, z.fingers, w), palm: lerp3(a.palm, z.palm, w), elbow: lerp3(a.elbow, z.elbow, w), curl: mix(a.curl, z.curl, w), gun: mix(a.gun ?? 0, z.gun ?? 0, w) });
            ghi({
                hips: [0.010 * slow + d[0] * 0.5 * w, -0.050 + 0.007 * b + Math.min(0, d[1]) * 0.8 * w, 0.030 + d[2] * 0.30 * w], pelvis: lerp3([4, 20 + 2 * slow, 2 * slow], [g[0] * R * 0.35, yaw * R * 0.45, g[2] * R * 0.4], w), chest: nguc,
                head: lerp3([-1 + 0.8 * late, -2 + 3 * slow + this.huong * (1 - CHEO) * R * 0.8, 1.5 * slow], [(g[0] * 0.3 + m[0]) * R, (yaw * 0.6 + m[1]) * R, 0], w),
                left: tron(trai, vung(than.T, 1, g, yaw)), right: tron(phai, vung(than.P, -1, g, yaw)),
                feet: [onBall(0.034, 0.075, 8, f[3] * 0.5 * w, f[2] * 0.35 * w), onBall(-0.034, -0.120, 34, f[1] * 0.5 * w, f[0] * 0.35 * w)],
            });
            // Lò xo của tóc và áo tính theo mét thật, nên tách khỏi khung đã thu nhỏ của game trong lúc tính.
            root.parent = null; root.rotation.y = h + spin; root.position.set(0, Math.max(0, d[1]) * 0.5 * w + bay * 0.35, 0); root.updateMatrixWorld(true); knees.update();
            speed.set(Math.sin(this.huong) * 2.3, 0, Math.cos(this.huong) * 2.3); const n = Math.max(1, Math.ceil(dt / 0.02)); for (let i = 0; i < n; i++) { springs.update(feet.copy(bone("pelvis").getWorldPosition(here)), speed, 0, t - dt + dt * (i + 1) / n, dt / n); }
            blade.scale.set(2.5, 1, 1.15); blade.rotation.set(0.02 * Math.sin(t), -spin, 0); blade.position.set(0, -root.position.y, 0.02); root.parent = group; last = t;
        },
        /** Ngay trước khi vẽ: mắt nhìn theo máy quay, nét viền theo cỡ điểm ảnh. */
        truocVe(camera: T.PerspectiveCamera, dt: number): void { group.updateWorldMatrix(true, true); updateToon(camera); rau?.dien(dt, last); CHON.uSan.value = dangNgoi ? group.localToWorld(here.set(0, 0.004 + root.position.y + ngoiSan, 0)).y : -1000; face.update(camera, dt); },
        get cao() { return bone("Head").getWorldPosition(here).y; },
    };
    dat(chon); await choToc; return nguoi;
}
