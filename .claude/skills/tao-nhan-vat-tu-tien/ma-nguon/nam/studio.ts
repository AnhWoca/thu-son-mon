import { stage, Stage } from "./page";
const W = window as any;
const V: any = { cao: undefined, vua: { legs: 0.72, head: 1.34, hand: 1.12, arm: 0.94 }, thap: { legs: 0.56, head: 1.62, hand: 1.22, arm: 0.88 } }, Q = new URLSearchParams(location.search);
stage(Q.get("m") ?? "out/web", undefined, V[Q.get("v") ?? "cao"]).then((s: Stage) => {
    document.body.appendChild(s.canvas);
    // shot(dáng, giây, góc, cao, khung, ngẩng, rộng, cao ảnh)
    let pose = "", t = 0;
    W.shot = (p: "dung" | "kiem", at: number, deg: number, y: number, high: number, up = 0, w = 1000, h = 1000, sky = 0, fov = 8) => {
        s.sky(sky > 0);
        s.size(w, h, 1); s.camera.fov = fov; s.camera.updateProjectionMatrix(); s.look(deg, y, high, up);
        if (p !== pose) { s.pose(p); pose = p; for (let i = 0; i < 90; i++) { s.step(1 / 30); } }
        while (t < at) { s.step(1 / 30); t += 1 / 30; }
        s.look(deg, y, high, up); s.step(0.0001); s.draw(); return s.canvas.toDataURL("image/jpeg", 0.93);
    };
    W.stage = s; W.ready = true;
}).catch((e) => { W.error = String(e.stack ?? e); });
