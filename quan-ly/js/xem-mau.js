// Dựng khung xem mẫu. Trang kho gửi { kieu: 'kn' | 'ult' | 'cp' | 'quai', k, cap, who, ban, gan, trum, man } qua postMessage; đổi mẫu thì dựng lại trận, không tải lại trang.
const $ = s => document.querySelector(s), goc = new URL('../../game/', import.meta.url), noi = m => parent.postMessage({ mau: 1, ...m }, '*');
const doc = f => fetch(new URL(f, goc)).then(r => r.ok ? r.json() : null).catch(() => null);
globalThis.MAU = { kieu: 'kn', k: 'phan', cap: 1, ban: parseInt(location.hash.slice(1)) || 1 };
try {
  // Lấy khung chữ và kiểu dáng của màn trận từ chính trang game
  const h = new DOMParser().parseFromString(await (await fetch(new URL('index.html', goc))).text(), 'text/html');
  document.head.append(...h.querySelectorAll('style')); const them = document.createElement('style');
  them.textContent = '#hud>:not(#nums,#hp),body:not(.hoi) #hp,#pick,#pause,#end,#say,#cut,#sanh,#hurt{display:none!important}body.gan #nums{display:none}body.hoi #hp{bottom:58px}#hud::before{display:none}#cho{position:absolute;inset:0;z-index:9;display:grid;place-items:center;margin:0;padding:20px;text-align:center;background:#5f9ad0}'; document.head.append(them);
  for (const e of [...h.body.children]) if (e.tagName !== 'SCRIPT' && e.id !== 'load') document.body.append(document.adoptNode(e)); document.body.dataset.scr = 'tran';
  const THREE = await import('three'), { quanhKn } = await import('../../game/js/nhan-vat.js'), { createBattle } = await import('../../game/js/tran.js'), { dungMan } = await import('../../game/js/man.js'), { themChu } = await import('../../game/js/chu/index.js'), { napLuat } = await import('../../game/js/so-lieu.js');
  const [quai, luat, canh, chu, ...chuong] = await Promise.all(['du-lieu/quai.json', 'du-lieu/luat-man.json', 'du-lieu/canh-gioi.json', 'du-lieu/chu-kich-ban.vi.json', ...[1, 2, 3].map(i => `du-lieu/man/chuong-${i}.json`)].map(doc)); themChu(chu); napLuat(canh);
  THREE.DefaultLoadingManager.setURLModifier(u => /^(\.\/)?tranh\//.test(u) ? new URL(u, goc).href : u); // game gọi tranh theo chỗ của trang game
  const game = dungMan(quai, chuong.filter(Boolean), luat), cv = $('#stage'), that = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  // Máy quay cận cảnh: thay máy quay của game ngay lúc vẽ, mọi thứ khác giữ nguyên
  const may = new THREE.PerspectiveCamera(32, 1, .3, 400), nhin = new THREE.Vector3(0, 1.4, -6), dich = new THREE.Vector3(); let xoay = .3, keo = null, co = 0, xaCu = 8;
  const R = new Proxy(that, { get: (o, k) => k === 'render' ? (s, c) => { if (!MAU.gan || !co) return o.render(s, c); const f = s.fog, luu = f && [f.near, f.far]; if (f) { f.near = 60; f.far = 220; } o.render(s, may); if (f) [f.near, f.far] = luu;
    // Ô nhỏ: đúng góc máy và cỡ như trong trận
    if (MAU.kieu === 'quai') { const W = cv.clientWidth, H = cv.clientHeight, w = Math.round(W * .32), h = Math.round(Math.min(H * .5, w * 1.7)), a = c.aspect; o.setScissorTest(true); o.setScissor(8, 8, w, h); o.setViewport(8, 8, w, h); c.aspect = w / h; c.updateProjectionMatrix(); o.render(s, c); c.aspect = a; c.updateProjectionMatrix(); o.setScissorTest(false); o.setViewport(0, 0, W, H); } } : typeof o[k] === 'function' ? o[k].bind(o) : o[k], set: (o, k, v) => { o[k] = v; return true; } });
  const tai = window.fetch.bind(window); window.fetch = (u, o) => tai(typeof u === 'string' && u.startsWith('./du-lieu/') ? new URL(u, goc) : u, o); // dữ liệu nhân vật kiểu mới cũng gọi theo chỗ của trang game
  const { napNguoi } = await import('../../game/js/nguoi-moi.js');
  const im = new Proxy({}, { get: () => () => {} });
  const { HINH } = await import('../../game/js/so-lieu.js');
  const MUC = location.hash.split(',')[1] || 'cao'; // thử mức đồ hoạ khác: xem-mau.html#2,thap
  new MutationObserver(ds => { for (const { target: a } of ds) { const u = a.getAttribute('src'); if (a.tagName === 'IMG' && /^(\.\/)?tranh\//.test(u || '')) a.src = new URL(u, goc).href; } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['src'] }); // ảnh nhỏ cạnh tên tuyệt chiêu
  const app = { R, game, flags: {}, ch: { con: () => 0, traTran: () => true, xem: async () => false }, toast() {}, hinh: HINH?.[MUC] || HINH?.cao, muc: MUC, snd: im, dpr: Math.min(devicePixelRatio || 1, 1.75), fps: 60, save: { s: { who: 'van', mac: { kiem: 'goc', bao: null, thu: null }, ti: { nhanh: 0 }, doi: [], faces: {}, mat: {}, dien: {}, tu: { step: 0, up: { tam: 0, kiem: 0, ho: 0 } }, man: { sao: {} } }, keep() {} }, tenMan: () => '', sauMan: () => null, go() {}, battleDone: () => ({}), thoai() {}, vaoMan() {} };
  const tran = createBattle(app); let luc = 0, chet = 0, truoc = 0, luot = 0;
  const vao = () => { const M = MAU, m = game.man.find(x => x.so === M.man) || game.man[9]; app.save.s.who = M.who || 'van'; app.save.s.sach = { chinh: M.sach || 'phan', phu: [] }; app.save.s.mac = { kiem: M.kiem || 'goc', bao: M.bao || null }; app.save.s.doi = /^(kn|cp)$/.test(M.kieu) && quanhKn[M.k] ? [quanhKn[M.k]] : []; luc = chet = 0; co = 0; document.body.classList.toggle('gan', !!M.gan); document.body.classList.toggle('hoi', M.k === 'hoi' && M.kieu !== 'quai');
    const nhom = i => M.kieu === 'quai' ? [[M.k, M.trum ? 1 : 2, 1.6, 0]] : M.k === 'chung' ? [['lang', 6, .4, 0]] : [['lang', 6, .5, 0], ...(i % 2 ? [['buc', 4, .5, 1]] : [['thach', 1, 1, .5]])];
    tran.start({ ...m, day: '', mau: 1, mauTrum: 1, dot: Array.from({ length: 200 }, (_, i) => [M.kieu === 'quai' ? i * 1e5 : .5 + i * 6, nhom(i)]) }); xoay = M.kieu === 'quai' ? (M.trum ? -.2 : -.4) : .18; $('#cho').hidden = true; };
  addEventListener('message', async e => { if (e.source !== parent || !e.data?.xem) return; const M = MAU, cu = JSON.stringify([M.kieu, M.k, M.cap, M.who, M.man, M.sach, M.kiem, M.bao]); Object.assign(M, e.data.xem); if (JSON.stringify([M.kieu, M.k, M.cap, M.who, M.man, M.sach, M.kiem, M.bao]) !== cu || e.data.lai) { const n = ++luot; await napNguoi(M.who || 'van'); if (n !== luot) return; vao(); } document.body.classList.toggle('gan', !!M.gan); });
  cv.addEventListener('pointerdown', e => { keo = [e.clientX, xoay]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (keo && MAU.gan) xoay = Math.max(-1.1, Math.min(1.1, keo[1] - (e.clientX - keo[0]) * .01)); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { keo = null; });
  addEventListener('resize', () => tran.size());
  await napNguoi(MAU.who || 'van'); vao(); tran.size();
  that.setAnimationLoop(t => {
    const dt = Math.min(truoc ? (t - truoc) / 1000 : .016, .1); truoc = t; if (document.hidden) return; luc += dt; const s = MAU.sim.s;
    if (MAU.kieu === 'quai') { // đi, đánh một lúc rồi chết để thấy đủ ba dáng, sau đó lặp lại
      const m = s.mobs[0]; if (m && !chet && (m.bite || m.z > -12 && MAU.trum) && !m.hen) m.hen = luc + (MAU.trum ? 22 : 5);
      if (MAU.chet && m && !chet || m?.hen && luc > m.hen && !chet) { chet = luc; MAU.chet = 0; for (const x of s.mobs) { x.giap = 0; x.moc = null; } tran.on.die({ m }); s.mobs.length = 0; s.boss = null; s.foes.length = 0; }
      if (chet && luc > chet + 1.6 || luc > 60) vao();
    }
    const q = MAU.kieu === 'quai' && s.mobs[0]; if (q) dich.set(q.rx ?? q.x, (q.d.fly || 0) * .8 + q.d.r * .9, q.rz ?? q.z); else if (MAU.kieu !== 'quai') dich.set(0, .6, -6);
    nhin.lerp(dich, co ? 1 - Math.exp(-dt * 6) : 1); co = 1; const xa = MAU.kieu === 'quai' ? (5 + (q || {}).d?.r * 4.5) * (MAU.trum ? 1.2 : 1) || xaCu : 22; xaCu = xa; may.aspect = cv.clientWidth / (cv.clientHeight || 1); const g = MAU.kieu === 'quai' ? .3 : .62; may.position.set(nhin.x + Math.sin(xoay) * Math.cos(g) * xa, nhin.y + Math.sin(g) * xa, nhin.z + Math.cos(xoay) * Math.cos(g) * xa); may.lookAt(nhin); const W = cv.clientWidth, H = cv.clientHeight || 1; if (MAU.kieu === 'quai') may.setViewOffset(W, H, -W * .13, H * .05, W, H); else may.clearViewOffset(); may.updateProjectionMatrix(); // quái lệch sang phải để ô nhỏ không che
    tran.frame(dt);
  });
  noi({ san: 1 });
} catch (e) { console.error(e); $('#cho').hidden = false; $('#cho').textContent = 'Máy này không dựng được cảnh 3D.'; noi({ loi: String(e.message || e) }); }
