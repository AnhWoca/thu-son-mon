import { stage } from "./page";
/** Trang xem: xoay bằng ngón tay, chụm để phóng, hai dáng, cận mặt. */
const $ = (id: string): HTMLElement => document.getElementById(id)!, box = $("san"), bar = $("tai");
stage("nhan-vat", (k) => { bar.textContent = `Đang tải nhân vật: ${Math.round(k * 100)}%`; }).then((s) => {
    box.prepend(s.canvas); bar.hidden = true; s.sky(true); s.pose("dung"); s.camera.fov = 22;
    let deg = 20, up = 0.03, zoom = 1, near = 0, wantNear = 0, idle = 0, last = performance.now();
    const fit = (): void => { s.size(box.clientWidth, box.clientHeight, Math.min(devicePixelRatio, 2)); }; new ResizeObserver(fit).observe(box); fit();
    const held = new Map<number, [number, number]>(); let gap = 0;
    s.canvas.addEventListener("pointerdown", (e) => { s.canvas.setPointerCapture(e.pointerId); held.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
    for (const n of ["pointerup", "pointercancel"]) { s.canvas.addEventListener(n, (e) => { held.delete((e as PointerEvent).pointerId); gap = 0; }); }
    s.canvas.addEventListener("pointermove", (e) => {
        const p = held.get(e.pointerId); if (p === undefined) { return; }
        idle = 0;
        if (held.size === 1) { deg -= (e.clientX - p[0]) * 0.45; up = Math.max(-0.25, Math.min(0.7, up + (e.clientY - p[1]) * 0.004)); }
        held.set(e.pointerId, [e.clientX, e.clientY]);
        if (held.size === 2) { const [a, b] = [...held.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap > 0) { zoom = Math.max(0.5, Math.min(1.4, zoom * gap / d)); } gap = d; }
    });
    s.canvas.addEventListener("wheel", (e) => { e.preventDefault(); zoom = Math.max(0.5, Math.min(1.4, zoom * Math.exp(e.deltaY * 0.001))); }, { passive: false });
    const press = (id: string, on: boolean): void => { $(id).setAttribute("aria-pressed", String(on)); };
    const pose = (p: "dung" | "kiem"): void => { s.pose(p); press("dung", p === "dung"); press("kiem", p === "kiem"); if (p === "kiem" && wantNear === 0) { deg = 50; } };
    $("dung").onclick = () => pose("dung"); $("kiem").onclick = () => pose("kiem");
    $("mat").onclick = () => { wantNear = 1 - wantNear; press("mat", wantNear > 0); if (wantNear > 0) { deg = 15; up = 0; zoom = 1; } };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = (t: number): void => {
        const dt = Math.min(0.05, (t - last) / 1000); last = t; idle += dt;
        if (idle > 3 && !still && wantNear === 0) { deg += dt * 12; }
        near += (wantNear - near) * (1 - Math.exp(-5 * dt));
        const tall = 2.25 * Math.max(1, 0.62 / s.camera.aspect); s.look(deg, 0.93 + 0.57 * near, (tall + (0.72 - tall) * near) * zoom, up);
        s.step(dt); s.draw(); requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
}).catch((e) => { bar.hidden = false; bar.textContent = "Máy này chưa mở được cảnh 3D. Bạn xem ảnh và clip trong cuộc trò chuyện nhé."; console.error(e); });
