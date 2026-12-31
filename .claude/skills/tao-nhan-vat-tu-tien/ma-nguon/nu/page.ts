/** Nạp nhân vật, cho cô cử động, và vẽ. Dùng chung cho phòng chụp và trang xem. */
import * as T from "three";
import { clipsOf } from "./models/dang";
import { rigged } from "./models/person";
import { HEAD, Shape, TALL, drop, shorter } from "./models/rig";
import { Knees } from "./src/player/knees";
import { paintPerson } from "./src/player/look";
import { Limb, Springs } from "./src/player/springs";
import { updateToon } from "./src/player/toon";
import { KEY } from "./src/world/light";

export type Stage = { canvas: HTMLCanvasElement; renderer: T.WebGLRenderer; camera: T.PerspectiveCamera; scene: T.Scene; pose(name: "dung" | "kiem"): void; step(dt: number): void; draw(): void; look(deg: number, y: number, high: number, up?: number): void; size(w: number, h: number, dpr: number): void; sky(on: boolean): void; stop(): void };

function unpack(text: string): ArrayBuffer { const raw = atob(text), out = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) { out[i] = raw.charCodeAt(i); } return out.buffer; }
async function part(url: string): Promise<T.BufferGeometry> {
    const res = await fetch(url); if (!res.ok) { throw new Error(url + " " + res.status); }
    const b = url.endsWith(".json") ? unpack((await res.json()).b64) : await res.arrayBuffer(), [n, m] = new Uint32Array(b, 0, 2), box = new Float32Array(b, 8, 6), g = new T.BufferGeometry(); let at = 32;
    const take = <A>(make: new (b: ArrayBuffer, o: number, n: number) => A, count: number, bytes: number): A => { const a = new make(b, at, count); at += Math.ceil(count * bytes / 4) * 4; return a; };
    const index = take(Uint32Array, m, 4), uv = take(Float32Array, n * 2, 4), color = take(Float32Array, n * 4, 4), pos16 = take(Uint16Array, n * 3, 2), nor = take(Int8Array, n * 4, 1), joint = take(Uint8Array, n * 4, 1), weight = take(Uint8Array, n * 4, 1), pos = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) { pos[i] = box[i % 3] + pos16[i] / 65535 * box[3 + i % 3]; }
    g.setIndex(new T.BufferAttribute(index, 1)); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 4, true)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.setAttribute("color", new T.BufferAttribute(color, 4));
    g.setAttribute("skinIndex", new T.BufferAttribute(joint, 4)); g.setAttribute("skinWeight", new T.BufferAttribute(weight, 4, true));
    return g;
}

/** Trời chiều, trăng, núi xa và mây trôi. Vẽ bằng mã, không dùng ảnh ngoài. */
function sky(scene: T.Scene): { show(on: boolean): void; move(dt: number, speed: number, camera: T.Camera): void } {
    let seed = 7; const dice = (): number => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    const c = document.createElement("canvas"); c.width = 720; c.height = 1280; const g = c.getContext("2d")!, wash = g.createLinearGradient(0, 0, 0, 1280);
    for (const [k, v] of [[0, "#3f86d8"], [0.35, "#74b0ee"], [0.62, "#b5dafa"], [0.80, "#e2f2fd"], [1, "#f4fafd"]] as [number, string][]) { wash.addColorStop(k, v); }
    g.fillStyle = wash; g.fillRect(0, 0, 720, 1280);
    const halo = g.createRadialGradient(520, 270, 60, 520, 270, 330); halo.addColorStop(0, "rgba(255,255,250,.70)"); halo.addColorStop(1, "rgba(255,246,226,0)"); g.fillStyle = halo; g.fillRect(0, 0, 720, 700);
        for (const [base, tall, tint, rough] of [[930, 250, "#a9cdea", 3], [1010, 210, "#86b7d6", 4], [1110, 170, "#6aa3b8", 5]] as [number, number, string, number][]) {
        const f = g.createLinearGradient(0, base - tall, 0, base + 90); f.addColorStop(0, tint); f.addColorStop(1, "rgba(236,247,252,.92)"); g.fillStyle = f; g.beginPath(); g.moveTo(0, 1280);
        const a = dice() * 6, b = dice() * 6; for (let x = 0; x <= 720; x += 4) { const u = x / 720; g.lineTo(x, base - tall * (0.35 + 0.45 * Math.abs(Math.sin(u * rough + a)) + 0.16 * Math.abs(Math.sin(u * rough * 2.7 + b)) + 0.04 * Math.sin(u * 60 + a))); }
        g.lineTo(720, 1280); g.fill();
    }
    const back = new T.CanvasTexture(c); back.colorSpace = T.SRGBColorSpace;
    const puff = document.createElement("canvas"); puff.width = 512; puff.height = 192; const h = puff.getContext("2d")!;
    for (let i = 0; i < 46; i++) { const x = 256 + (dice() + dice() - 1) * 200, y = 128 - Math.pow(dice(), 1.4) * 62 * (1 - Math.abs(x - 256) / 230), q = 18 + 32 * dice() * (1 - Math.abs(x - 256) / 260), f = h.createRadialGradient(x, y - q * 0.3, q * 0.2, x, y, q); f.addColorStop(0, "rgba(255,255,255,.66)"); f.addColorStop(1, "rgba(232,244,255,0)"); h.fillStyle = f; h.fillRect(0, 0, 512, 192); }
    const map = new T.CanvasTexture(puff); map.colorSpace = T.SRGBColorSpace;
    const clouds = [...Array(16).keys()].map((i) => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0.9 })), w = 2.2 + 2.6 * dice(); s.scale.set(w, w * 0.375, 1); s.position.set((i % 2 ? 1 : -1) * (1.5 + 3.4 * dice()), -0.75 - 1.1 * dice() + (i % 5 === 0 ? 2.6 : 0), (dice() - 0.5) * 16); s.visible = false; scene.add(s); return s; });
    let on = false; const plainly = scene.background;
    return {
        show(v) { on = v; scene.background = v ? back : plainly; for (const s of clouds) { s.visible = v; } },
        move(dt, speed, camera) { if (!on) { return; } for (const s of clouds) { s.position.z -= dt * (0.15 + speed * 0.9); if (s.position.z < -8) { s.position.z += 16; } s.material.opacity = 0.9 * T.MathUtils.smoothstep(8 - Math.abs(s.position.z), 0, 2.5) * T.MathUtils.smoothstep(s.position.distanceTo(camera.position) - camera.position.length(), 0.8, 2.2); } },
    };
}

export async function stage(where: string, told: (k: number) => void = () => {}, shape: Shape = TALL): Promise<Stage> {
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.toneMapping = T.LinearToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene(), sun = new T.DirectionalLight(0xffffff, 3); scene.background = new T.Color(0xc6c9d0);
    sun.castShadow = true; sun.position.copy(KEY).multiplyScalar(10); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 2, bottom: -2 }); scene.add(sun, new T.AmbientLight(0xffffff, 1));
    const plainRig = rigged(), rig = rigged(shape), root = rig.root.parent!, clips = await clipsOf(plainRig), joints = new T.Skeleton(rig.joints, rig.inverses), bone = (n: string): T.Bone => rig.bones.get(n)!;
    let had = 0; const names = ["Face", "Hair", "Robe", "Sword"], shapes = await Promise.all(names.map((n) => part(`${where}/${n}.${where.startsWith("nhan-vat") ? "json" : "bin"}`).then((g) => { told(++had / names.length); return g; })));
    // Vóc chibi: co phần dưới hông của lưới và của đường đi của hông đúng như đã co xương. Tay và tay áo chỉ hạ xuống.
    const arms = new Set(rig.joints.flatMap((b, i) => { let o: T.Object3D | null = b; while (o !== null && !/^(clavicle|upperarm)_/.test(o.name)) { o = o.parent; } return o === null ? [] : [i]; }));
    for (const g of shapes.slice(0, 3)) {
        const p = g.getAttribute("position"), j = g.getAttribute("skinIndex"), w = g.getAttribute("skinWeight");
        for (let i = 0; i < p.count; i++) { let arm = 0; for (let k = 0; k < 4; k++) { if (arms.has(j.getComponent(i, k))) { arm += w.getComponent(i, k); } } const y = p.getY(i); p.setY(i, T.MathUtils.lerp(shorter(shape, y), y - drop(shape), arm)); }
    }
    const from0 = plainRig.bones.get("pelvis")!.position, to0 = rig.bones.get("pelvis")!.position;
    for (const c of Object.values(clips)) { for (const t of c.tracks) { if (t.name === "pelvis.position") { for (let i = 0; i < t.values.length; i++) { const a = i % 3; t.values[i] = to0.getComponent(a) + (t.values[i] - from0.getComponent(a)) * shape.legs; } } } }
    const her: Record<string, T.Mesh> = {};
    names.forEach((n, i) => {
        if (n === "Sword") { return; }
        const mesh = new T.SkinnedMesh(shapes[i], new T.MeshBasicMaterial()); mesh.name = n; root.add(mesh); mesh.bind(joints, new T.Matrix4()); her[n] = mesh;
    });
    bone("Head").scale.setScalar(HEAD * shape.head); for (const n of ["hand_l", "hand_r"]) { bone(n).scale.setScalar(shape.hand); } for (const n of ["upperarm_l", "upperarm_r"]) { bone(n).scale.setScalar(shape.arm); } scene.add(root); root.updateMatrixWorld(true);
    const blade = new T.Group(), steel = new T.Mesh(shapes[3], new T.MeshBasicMaterial()); steel.name = "Sword"; blade.add(steel); scene.add(blade);
    if (shape.head > 1) {
        // Đầu to đẩy lọn mai ra xa ngực: kéo các khớp của nó về sát người và cho ngắn lại đôi chút.
        const hub = bone("Head").getWorldPosition(new T.Vector3()), at = new T.Vector3();
        for (const c of ["hair7", "hair8"]) { for (let i = 1; i < 5; i++) { const b = bone(`${c}_${i}`), d = b.getWorldPosition(at).sub(hub), grown = shape.head; d.z = d.z / grown * 1.04; if (i > 1) { d.y *= 0.88; } b.position.copy(b.parent!.worldToLocal(d.add(hub))); b.updateMatrixWorld(true); } }
    }
    const { face } = paintPerson(root, [steel]), knees = new Knees(root);
    const limb = (a: string, b: string, q: number, tip: number): Limb => ({ a: bone(a), b: bone(b), r: q, tip }), legs = ["l", "r"].flatMap((t) => [limb("thigh_" + t, "calf_" + t, 0.090, 0.075), limb("calf_" + t, "foot_" + t, 0.075, 0.075)]);
    const row = (n: string, count: number): string[] => [...Array(count).keys()].map((i) => n + i);
    const springs = new Springs(root, [
        { chains: row("skirt", 12), stiff: 13, loose: 7.5, damping: 0.55, air: 1.05, inertia: 0.25, weight: 6, limit: 0.22, clear: 0.030, inside: legs },
        { chains: row("hair", 7), stiff: 15, loose: 7.5, damping: 0.60, air: 1.5, inertia: 0.32, weight: 18, limit: 0.26, guide: { depth: [-0.142, -0.196, -0.196, -0.190] } },
        // Đầu to lên thì lọn mai không còn nằm đúng chỗ đã đo trên ngực, nên cho nó buông tự do và ít đung đưa.
        shape.head === 1 ? { chains: ["hair7", "hair8"], stiff: 25, loose: 15, damping: 0.68, air: 0.78, inertia: 0.15, weight: 6, limit: 0.19, lies: { on: her.Robe, hold: [0.15, 0.70, 1, 1], loose: [0.014, 0.008, 0.006, 0.006], aside: [0.030, 0.022, 0.018, 0.018] } }
            : { chains: ["hair7", "hair8"], stiff: 24, loose: 14, damping: 0.68, air: 0.5, inertia: 0.10, weight: 10, limit: 0.10 },
        { chains: ["cord0", "cord1"], stiff: 14, loose: 9, damping: 0.5, air: 1.0, inertia: 0.2, weight: 6, limit: 0.16, over: ["skirt0"] },
        { chains: ["cord2"], stiff: 14, loose: 9, damping: 0.5, air: 0.8, inertia: 0.2, weight: 6, limit: 0.14, over: ["skirt1"] },
        { chains: ["sleeve0", "sleeve1"], stiff: 12, loose: 8, damping: 0.6, air: 1.3, inertia: 0.2, weight: 14, limit: 0.42 },
        { chains: ["silk0", "silk1"], stiff: 7, loose: 4.0, damping: 0.45, air: 2.2, inertia: 0.2, weight: 0, limit: 0.34 },
    ], bone("spine_03"));
    const air = sky(scene);
    const camera = new T.PerspectiveCamera(5, 1, 0.05, 200), mixer = new T.AnimationMixer(root), acts = { dung: mixer.clipAction(clips.dung), kiem: mixer.clipAction(clips.kiem) }, from = new T.Vector3(), speed = new T.Vector3(), goal = new T.Vector3(), feet = new T.Vector3();
    let clock = 0, now: "dung" | "kiem" | "" = "";
    const st: Stage = {
        canvas: r.domElement, renderer: r, camera, scene, sky: air.show, stop() { r.dispose(); r.forceContextLoss(); r.domElement.remove(); },
        pose(name) { if (now === name) { return; } if (now !== "") { acts[now].fadeOut(0.5); } acts[name].reset().fadeIn(now === "" ? 0 : 0.5).play(); now = name; goal.set(0, 0, name === "kiem" ? 2.3 : 0); },
        step(dt) {
            clock += dt; mixer.update(dt); root.updateMatrixWorld(true); knees.update();
            speed.lerp(goal, 1 - Math.exp(-3 * dt)); springs.update(feet.copy(bone("pelvis").getWorldPosition(from)), speed, 0, clock, dt);
            // Phi kiếm: dưới chân khi bay, lơ lửng sau vai khi đứng.
            const k = Math.min(1, speed.z / 2.3), e = k * k * (3 - 2 * k), bob = Math.sin(clock * 1.7) * 0.012;
            blade.scale.setScalar(0.66 + 0.34 * e);
            blade.position.set(-0.50 * (1 - e), (1.16 - drop(shape)) * (1 - e) + bob * (1 - e), -0.34 * (1 - e) + 0.02 * e);
            blade.quaternion.setFromEuler(new T.Euler((1 - e) * 1.62 + 0.02 * Math.sin(clock), 0.0, (1 - e) * -0.20)); blade.updateMatrixWorld(true);
            root.updateMatrixWorld(true); face.update(camera, dt); air.move(dt, speed.z, camera);
        },
        look(deg, y, high, up = 0) { const a = deg * Math.PI / 180, far = high / 2 / Math.tan(camera.fov * Math.PI / 360); camera.position.set(Math.sin(a) * Math.cos(up) * far, y + Math.sin(up) * far, Math.cos(a) * Math.cos(up) * far); camera.lookAt(0, y, 0); camera.updateMatrixWorld(); },
        size(w, h, dpr) { r.setPixelRatio(dpr); r.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
        draw() { updateToon(camera); r.render(scene, camera); },
    };
    return st;
}
