// Sảnh, nhân vật, chỉnh mặt và tu luyện: cùng một nhân vật, chỉ đổi tư thế, góc máy và bảng điều khiển.
import * as THREE from 'three';
import { U, LOD, lerp, clamp } from './kit.js';
import { createHero } from './hero.js';
import { EYES, HUES } from './draw.js';
import { t as chu } from './chu/index.js';
import { ghiSuKien } from './su-kien.js';
import { FACE0, FACE_UI } from './look.js';
import { TOC, MAU, DA, AO, AO_SAN, AN_KY, MAU_AN, MAT_UI, MAT0, KHUON, KIEU_MAT, MAT_HOP, TUOI, RAU, BAC, dien, dang, kiemCua } from './ngoai-hinh.js';
import { createBao } from './phap-bao.js';
import { LOOKS } from './look.js';
import { createWorld, createFx, T } from './world.js';
import { createTu } from './tu-luyen.js';
import { AURA, RIM } from './so-lieu.js';
import { createNen } from './nen.js';
import { nguoiMoi, napMac, kieuMoi, DU } from './nguoi-moi.js';

const $ = s => document.querySelector(s), cv = $('#stage'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NHO = .6; // cỡ nhỏ nhất, cũng là cỡ mặc định ở các trang: người chơi tự phóng to nếu muốn
export function createHome(app) {
  const R = app.R, save = app.save, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .8, 120);
  const key = new THREE.DirectionalLight('#fff1de', 2.35); key.position.set(-2.6, 5.2, 4.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -.0012; key.shadow.normalBias = .035;
  Object.assign(key.shadow.camera, { left: -1.7, right: 1.7, top: 2.2, bottom: -1.7, near: 1, far: 12 }); key.target.position.set(0, 1.2, 0); scene.add(key, key.target, new THREE.HemisphereLight('#dfeaff', '#8a98d8', .55));
  // Phòng chụp ảo: các tấm đèn mềm phản chiếu lên tóc, lụa, kim loại
  { const e = new THREE.Scene(), box = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: '#6f86ad', side: THREE.BackSide }))); box(7, 5, -5, 8, 5, '#fff6e8', 7); box(2.2, 9, 9, 2, 3, '#d8ecff', 5); box(3, 9, -9, 1, -3, '#bcdcff', 4); box(8, 3, 0, 5, -9, '#ffffff', 4); box(20, 20, 0, -9, 0, '#8fa6cf', .7);
    const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(e, .02).texture; scene.environmentIntensity = .62; pm.dispose(); }
  const back = new THREE.DirectionalLight('#a9d4ff', 1.3); back.position.set(3.5, 3, -4); scene.add(back);
  const cast = {}, SL0 = FACE_UI.flatMap(t => t[2]);
  const boDi = h => h.group.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } });
  const load = id => { const m = nguoiMoi(id); if (m) { m.look = dang(id, save.s.dien[id]); m.mac(save.s); return m; } const khoa = JSON.stringify(dien(id, save.s.dien[id])), cu = cast[id]; if (cu?.khoa === khoa) return cu.h; const l = LOD.k; LOD.k = 1; const h = createHero(dang(id, save.s.dien[id])); LOD.k = l; const o = save.s.faces[id] || {}, p = {}; for (const k of SL0) if (Number.isFinite(o[k])) p[k] = clamp(o[k], -50, 150); if (EYES[o.style]) p.style = o.style; if (HUES[o.hue]) p.hue = o.hue; h.setFace(p); if (cu) boDi(cu.h); cast[id] = { khoa, h }; return h; };
  const deoKiem = h => { h.look = { ...h.look, sword: kiemCua(h.look.id, save.s.mac.kiem) }; return h; }; // đổi kiếm không phải dựng lại người
  let hero = deoKiem(load(save.s.who)), mode = 'sanh'; scene.add(hero.group); const troi = new THREE.Group(), truoc = scene.children.length, world = createWorld(scene); troi.add(...scene.children.slice(truoc)); scene.add(troi); const nen = createNen(scene, troi), chanV = new THREE.Vector3(), fx = createFx(scene, hero), bao = createBao(scene); bao.dat(save.s.mac.bao);
  // Thần thú bay lượn quanh nhân vật bằng mô hình 3D. Chưa mang con nào thì chưa tải mô hình
  let thu = null, thuMa = null; const datThu = async k => { thuMa = k; if (!thu && k) { const { createThuBay } = await import('./thu-bay.js'); thu ||= createThuBay(scene); } thu?.dat(thuMa); }; datThu(save.s.mac.thu);
  const S = { yaw: .22, pitch: .07, zoom: 1, vy: 0, touched: false, lift: 0, base: 1 }, col = new THREE.Color(), rim = new THREE.Color();
  const aura = now => { const i = tu.realm(); col.set(AURA[i]); rim.set(RIM[i]); document.documentElement.style.setProperty('--c', AURA[i]); if (now) { T.col.value.copy(col); T.sky.value.copy(col); U.rim.value.copy(rim); } };
  const tu = createTu(app, { pulse: () => fx.pulse(), change: () => { aura(); app.top(); }, burst: (big, ten, lt) => { hero.rise(); fx.burst(); app.snd.play(big ? 'ultHit' : 'level'); navigator.vibrate?.(big ? [40, 60, 90] : 40); app.mungLen(ten, lt, big); } });
  const chonNV = () => document.querySelectorAll('[data-who]').forEach(b => b.setAttribute('aria-pressed', b.dataset.who === hero.look.id)), names = () => { chonNV(); veChon(); }, veChon = () => { veAn(); veTuoi(); const d = dien(save.s.who, save.s.dien[save.s.who]); document.querySelectorAll('.pn [data-k]').forEach(b => b.setAttribute('aria-pressed', d[b.dataset.k] === b.dataset.v)); document.body.classList.toggle('moi', !save.s.ten); $('#tao-xong').textContent = chu(save.s.ten ? 'chung.xong' : 'tao.tiep'); AOMAU(); DAGOC(); };
  const pick = id => { const moi = load(id); if (hero !== moi || hero.group.parent !== scene) { if (hero.group.parent === scene) scene.remove(hero.group); hero = moi; scene.add(hero.group); hero.sit(mode === 'tu'); fx.setHero(deoKiem(hero)); save.s.who = id; save.keep(); } names(); want = null; dirtyEyes = true; show(); eyes(); app.top(); };
  const thayDo = o => { if (o === 'ao') { if (hero.moi && !DU.ao && dien(save.s.who, save.s.dien[save.s.who]).ao !== 'goc') app.toast(chu('ao.cho')); app.veil(() => pick(save.s.who)); } else if (o === 'bao') bao.dat(save.s.mac.bao); else if (o === 'thu') datThu(save.s.mac.thu); else { fx.setHero(deoKiem(hero)); hero.attack(); } };
  document.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { app.snd.play('tap'); const id = b.dataset.who; if (nguoiMoi(id) || cast[id]) return pick(id); app.veil(() => pick(id), napMac(id, save.s)); });
  // Kiểu tóc, màu tóc, trang phục. Dựng lại nhân vật mất một nhịp nên che bằng màn sáng rất ngắn.
  const nut = (k, v, st = '') => `<button data-k="${k}" data-v="${v}" style="${st}">${chu(`tao.${k}.${v}`)}</button>`, AOMAU = () => document.querySelectorAll('#tao-ao [data-k=ao]').forEach(b => { const o = { ...LOOKS[save.s.who], ...AO[b.dataset.v] }; b.style.setProperty('--a', o.main); b.style.setProperty('--b', o.hem); }), DAGOC = () => document.querySelectorAll('[data-k=da][data-v=goc]').forEach(b => { b.style.setProperty('--a', LOOKS[save.s.who].skin); b.style.setProperty('--b', LOOKS[save.s.who].skin); });
  $('#tao-toc').innerHTML = TOC.map(v => nut('toc', v)).join(''); $('#tao-mau').innerHTML = Object.entries(MAU).map(([v, m]) => nut('mau', v, `--a:${m[1]};--b:${m[0]}`)).join(''); $('#mat-da').innerHTML = $('#tao-da').innerHTML = Object.entries(DA).map(([v, m]) => nut('da', v, m ? `--a:${m.skin};--b:${m.skin}` : '')).join(''); $('#tao-ao').innerHTML = AO_SAN.map(v => nut('ao', v)).join('');
  const doi = (k, v) => { const w = save.s.who, d = dien(w, save.s.dien[w]); if (d[k] === v) return; app.snd.play('tap'); save.s.dien[w] = { ...d, [k]: v }; names(); if (hero.moi && k !== 'ao') { hero.mac(save.s); hero.look = dang(w, save.s.dien[w]); deoKiem(hero); return save.keep(); } app.veil(() => pick(w)); };
  // Ấn ký giữa trán: mỗi giới một bộ mẫu, tô bằng màu đang chọn
  $('#tao-anmau').innerHTML = Object.entries(MAU_AN).map(([v, m]) => nut('anMau', v, `--a:${m}`)).join('');
  const veAn = () => { const w = save.s.who, d = dien(w, save.s.dien[w]), o = $('#tao-an'); if (o.dataset.w !== w) { o.dataset.w = w; o.innerHTML = ['khong', ...AN_KY[w]].map(v => nut('an', v, `--h:url(${new URL(`tranh/an-ky/${v}.webp`, document.baseURI)})`)).join(''); } o.style.setProperty('--a', MAU_AN[d.anMau]); };
  // Độ tuổi, râu (chỉ Nam), tóc bạc: nút có hình, hình theo giới đang chọn
  const veTuoi = () => { const w = save.s.who, o = $('#tao-tuoi'); if (o.dataset.w === w) return; o.dataset.w = w; for (const [id, k, ds] of [['#tao-tuoi', 'tuoi', TUOI], ['#tao-rau', 'rau', RAU], ['#tao-bac', 'bac', BAC]]) $(id).innerHTML = k === 'rau' && w !== 'van' ? '' : ds.map(v => `<button data-k="${k}" data-v="${v}"><img src="./tranh/chon-mat/${k}-${w}-${v}.webp" alt="" loading="lazy">${chu(`tao.${k}.${v}`)}</button>`).join(''); document.body.classList.toggle('khong-rau', w !== 'van'); };
  $('#p-tao').addEventListener('click', e => { const b = e.target.closest(':is(#tao-an,.m-tuoi) [data-k]'); if (b) doi(b.dataset.k, b.dataset.v); });
  document.querySelectorAll('.pn [data-k]').forEach(b => b.onclick = () => doi(b.dataset.k, b.dataset.v));
  const mucTao = m => { document.body.dataset.tao = m; document.querySelectorAll('[data-tao-to]').forEach(b => b.setAttribute('aria-pressed', b.dataset.taoTo === m)); if (mode === 'tao') { S.lift = m === 'dang' ? 0 : 1; S.yaw = m === 'an' ? 0 : m === 'mat' || m === 'tuoi' ? -.2 : .2; S.vy = 0; place(); } };
  document.querySelectorAll('[data-tao-to]').forEach(b => b.onclick = () => { app.snd.play('tap'); mucTao(b.dataset.taoTo); });

  // Bảng chỉnh mặt: mỗi nhân vật một bộ số, kéo được quá 0 và 100
  const KM = !!hero.moi, UI = KM ? MAT_UI : FACE_UI, SL = UI.flatMap(([, , r], t) => r.map(k => [k, chu('mat.s.' + k), t])), LO = KM ? 0 : -50, HI = KM ? 100 : 150, ST = UI.findIndex(t => t[0] === 'kieu'), TK = UI.findIndex(t => t[0] === 'khuon'), MDA = UI.findIndex(t => t[0] === 'da'); document.body.classList.toggle('km', KM); document.body.classList.toggle('khong-toc', KM && !DU.toc); document.body.classList.toggle('khong-ao', KM && !DU.ao);
  const GOC = () => KM ? MAT0 : { ...FACE0, ...hero.look.sets.goc };
  $('#tabs').innerHTML = UI.map(([n], i) => `<button data-tab-to="${i}">${chu('mat.tab.' + n)}</button>`).join('');
  $('#rows').innerHTML = SL.map(([k, n, t]) => `<div class="r" data-g="${t}"><label for="f-${k}">${n}</label><input id="f-${k}" type="range" min="${LO}" max="${HI}"><output id="o-${k}"></output></div>`).join('');
  $('#styles').innerHTML = Object.entries(EYES).map(([k, e]) => `<button data-e="${k}"><canvas width="132" height="72"></canvas>${chu('mat.eye.' + k)}</button>`).join('');
  $('#hues').innerHTML = Object.entries(HUES).map(([k, h]) => `<button data-h="${k}" style="--a:${h[2] || 'transparent'};--b:${h[3] || 'transparent'};--d:${h[1] || '#fff'}">${chu('mat.hue.' + k)}</button>`).join('');
  // Khuôn mặt và dáng mắt chọn sẵn, có ở cả trang tạo nhân vật và bảng chỉnh mặt. Bấm khuôn thì đổi luôn dáng mắt hợp với khuôn đó
  const veMau = () => { const id = hero.look.id, nut = (k, ds) => ds.map(m => `<button data-${k}="${m}"><img src="./tranh/chon-mat/${k}-${id}-${m}.webp" alt="" loading="lazy">${chu(k === 'mat' ? 'mat.dang.' + m : `mat.khuon.${id}.${m}`)}</button>`).join(''); document.querySelectorAll('.mau-khuon:not(.hinh)').forEach(e => e.innerHTML = nut('khuon', KHUON[id])); document.querySelectorAll('.mau-mat').forEach(e => e.innerHTML = nut('mat', KIEU_MAT)); };
  document.querySelectorAll('.mau-khuon:not(.hinh),.mau-mat').forEach(e => e.onclick = v => { const b = v.target.closest('button'); if (!b) return; app.snd.play('tap'); want ||= {}; if (b.dataset.khuon) { want.khuon = b.dataset.khuon; want.kieuMat = MAT_HOP[want.khuon]; } else want.kieuMat = b.dataset.mat; show(); });
  let want = null, dirtyEyes = true, mauCua = ''; const val = () => ({ ...hero.face, ...want });
  const show = () => { const v = val(); if (KM) { if (mauCua !== hero.look.id) { mauCua = hero.look.id; veMau(); } document.querySelectorAll('.mau-khuon:not(.hinh) button').forEach(b => b.setAttribute('aria-pressed', b.dataset.khuon === v.khuon)); document.querySelectorAll('.mau-mat button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mat === v.kieuMat)); } SL.forEach(([k]) => { $('#f-' + k).value = v[k]; $('#o-' + k).textContent = v[k]; }); document.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === v.style)); document.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === v.hue)); };
  const tmp = document.createElement('canvas'); tmp.width = 1024; tmp.height = 768;
  const eyes = () => { if (KM || !dirtyEyes || document.body.dataset.tab != ST) return; dirtyEyes = false; const g = tmp.getContext('2d'); document.querySelectorAll('[data-e]').forEach(b => { hero.drawEyes(g, 1024, 768, b.dataset.e); const c = b.firstChild, x = c.getContext('2d'); x.fillStyle = hero.look.skin; x.fillRect(0, 0, 132, 72); x.drawImage(tmp, 512 + (hero.eyeAt[0] - .17) / .86 * 1024, (.74 - hero.eyeAt[1] - .11) / .645 * 768, 1024 * .35 / .86, 768 * .191 / .645, 0, 0, 132, 72); }); };
  const keep = () => { save.s[KM ? 'mat' : 'faces'][hero.look.id] = { ...hero.face }; dirty = 1; }; let dirty = 0;
  SL.forEach(([k]) => $('#f-' + k).oninput = e => { (want ||= {})[k] = +e.target.value; show(); if (SL.find(s => s[0] === k)[2] > ST) dirtyEyes = true; });
  $('#undo').onclick = () => { const t = +document.body.dataset.tab, D0 = GOC(); if (t === MDA) return doi('da', 'goc'); want ||= {}; if (t === TK) Object.assign(want, { khuon: 'goc', kieuMat: 'goc' }); if (t === ST) Object.assign(want, KM ? { hue: D0.hue, kieuMat: 'goc' } : { style: D0.style, hue: D0.hue }); SL.forEach(([k, , g]) => { if (g === t) want[k] = D0[k]; }); dirtyEyes = true; show(); };
  $('#styles').onclick = e => { const b = e.target.closest('button'); if (b) { (want ||= {}).style = b.dataset.e; show(); } };
  $('#hues').onclick = e => { const b = e.target.closest('button'); if (b) { (want ||= {}).hue = b.dataset.h; dirtyEyes = true; show(); } };
  $('#mat-goc').onclick = () => { want = { ...GOC() }; dirtyEyes = true; show(); };
  $('#copy').onclick = async () => { const v = val(), t = `${chu('tao.' + hero.look.id)}. ` + SL.map(([k, n]) => `${n}: ${v[k]}`).join(', ') + (KM ? `, ${chu('mat.tab.khuon')}: ${chu(`mat.khuon.${hero.look.id}.${v.khuon}`)}, ${chu('mat.eye')}: ${chu('mat.dang.' + v.kieuMat)}` : `, ${chu('mat.eye')}: ${chu('mat.eye.' + v.style)}`) + `, ${chu('mat.hue')}: ${chu('mat.hue.' + v.hue)}, ${chu('tao.da')}: ${chu('tao.da.' + dien(hero.look.id, save.s.dien[hero.look.id]).da)}`; try { await navigator.clipboard.writeText(t); $('#copy').textContent = chu('mat.dachep'); } catch { $('#copy').textContent = chu('mat.khongchep'); } setTimeout(() => $('#copy').textContent = chu('mat.chep'), 1600); };
  const tab = t => { document.body.dataset.tab = t; document.querySelectorAll('[data-tab-to]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.tabTo == t); if (b.dataset.tabTo == t) $('#tabs').scrollTo({ left: b.offsetLeft - 120, behavior: calm ? 'auto' : 'smooth' }); }); document.querySelectorAll('.r').forEach(e => e.hidden = e.dataset.g != t); $('#hues').hidden = t != ST; $('#mat-khuon').hidden = t != TK; $('#mat-dang').hidden = !KM || t != ST; $('#styles').hidden = KM || t != ST; $('#rows').hidden = t == ST || t == MDA || t == TK; $('#mat-da').hidden = t != MDA; S.yaw = UI[t][1]; S.vy = 0; eyes(); place(); };
  document.querySelectorAll('[data-tab-to]').forEach(b => b.onclick = () => tab(b.dataset.tabTo));

  // Kéo để xoay, chụm để phóng
  const P = new Map(); let pinch = 0; const mine = () => app.scr !== 'tran';
  cv.addEventListener('pointerdown', e => { if (!mine()) return; cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY]); S.touched = true; pinch = 0; });
  cv.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY;
    if (P.size === 1) { S.yaw -= dx * .0085; S.vy = clamp(-dx * .3, -4, 4); S.pitch = clamp(S.pitch + dy * .005, -.3, .75); } else { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) S.zoom = clamp(S.zoom * d / pinch, S.base * NHO, S.base * 3); pinch = d; } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { const o = P.get(e.pointerId); P.delete(e.pointerId); pinch = 0; if (n === 'pointerup' && o && mine() && mode !== 'mat' && Math.hypot(e.clientX - o[2], e.clientY - o[3]) < 8) mode === 'tu' ? tu.tap() : hero.attack(); }); // chạm vào nhân vật thì xuất kiếm
  cv.addEventListener('wheel', e => { if (!mine()) return; e.preventDefault(); S.zoom = clamp(S.zoom * Math.exp(-e.deltaY * .0012), S.base * NHO, S.base * 3); }, { passive: false });

  const look = new THREE.Vector3(); let t = 0, z = 1, lift = 0, W = 1, Hh = 1; const off = [0, 0], goal = [0, 0];
  // Đặt nhân vật vào giữa vùng trống giữa thanh trên và bảng dưới (máy ngang thì bảng ở bên phải)
  const place = () => {
    if (mode === 'thanh' || mode === 'doi') return; // hai màn này che kín cảnh 3D
    const el = $({ sanh: '#p-sanh', nv: '#p-nv', tu: '#p-tu', mat: '#p-mat', tao: '#p-tao' }[mode]), b = el.getBoundingClientRect(), side = b.left > W * .4, w = side ? b.left : W, top = mode === 'mat' ? 8 : mode === 'tao' ? 20 : Math.max(74, $('#t-canh').getBoundingClientRect().bottom + 4), h = Math.max(80, (side ? Hh : b.top) - top), see = Math.max(3.95, 2.9 * Hh / W);
    goal[0] = side ? (W - b.left) / 2 / W : 0; goal[1] = .5 - (top + h / 2) / Hh; const [a, c] = { sanh: [3.05, 2.15], nv: [2.9, 2.1], tu: [2.72, 2.05], mat: [1.5, 1.35], tao: document.body.dataset.tao === 'dang' ? [3.45, 2.2] : [1.5, 1.35] }[mode]; S.base = Math.min(see * h / Hh / a, see * w / Hh / c); S.zoom = S.base * (mode === 'mat' || mode === 'tao' ? 1 : NHO);
  };
  const size = () => { W = cv.clientWidth || 1; Hh = cv.clientHeight || 1; R.setPixelRatio(app.dpr); R.setSize(W, Hh, false); cam.aspect = W / Hh; fx.pts.material.uniforms.uD.value = app.dpr * Hh / 800; place(); };
  const setMode = (m, now) => { mode = m; if (load(save.s.who) !== hero || hero.group.parent !== scene) pick(save.s.who); /* vừa lên cảnh giới trong trận thì áo đã đổi */ const sit = m === 'tu'; if (hero.sitting !== sit) hero.sit(sit); S.lift = m === 'mat' ? 1 : 0; S.vy = 0; Object.assign(S, { sanh: { yaw: -.3, pitch: .1 }, nv: { yaw: .2, pitch: .06 }, tu: { yaw: .16, pitch: .13 }, mat: { pitch: .03 }, tao: { yaw: .2, pitch: .06 } }[m]); if (m === 'mat') tab(document.body.dataset.tab || '0'); if (m === 'tao') mucTao(document.body.dataset.tao || 'dang'); size(); aura(now); names(); show(); if (now) { z = S.zoom; off[0] = goal[0]; off[1] = goal[1]; lift = S.lift; } };
  const xongTao = () => { const w = save.s.who, d = dien(w, save.s.dien[w]); ghiSuKien('tao_nhan_vat', { ai: w, chinh_mat: !!Object.keys(save.s[KM ? 'mat' : 'faces'][w] || {}).length, ...d }); };
  $('#m-xong').onclick = () => { save.keep(); app.go('nv'); };
  function frame(dt) {
    if (want) { hero.setFace(want); want = null; keep(); eyes(); } if (dirty && (dirty += dt) > 2) { dirty = 0; save.keep(); }
    if (mode === 'thanh' || mode === 'doi') { tu.tick(dt); return; } // không vẽ cảnh đang bị che, đỡ nóng máy
    t += dt; hero.xem = true; hero.update(dt, t); world.update(dt, cam, mode === 'tu'); tu.tick(dt); fx.filled = tu.fill();
    const k = 1 - Math.exp(-dt * 5); T.col.value.lerp(col, k); T.sky.value.lerp(col, k); U.rim.value.lerp(rim, k); if (!P.size) { S.yaw += S.vy * dt; S.vy *= Math.exp(-dt * 4); }
    const yaw = S.yaw + (S.touched || calm || mode === 'mat' ? 0 : Math.sin(t * .35) * .3); z = lerp(z, S.zoom, 1 - Math.exp(-dt * 10)); const sit = mode === 'tu', th = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(3.95 / 2 / th, 2.9 / 2 / (th * cam.aspect)) / z, f = clamp((z / S.base - 1) / 1.6);
    lift = lerp(lift, S.lift, 1 - Math.exp(-dt * 8)); look.set(0, sit ? lerp(1.08, 1.6, clamp(z / S.base - 1)) : lerp(lerp(1.2, 1.95, f), 2.02, lift), 0);
    cam.position.set(Math.sin(yaw) * Math.cos(S.pitch) * dist, look.y + Math.sin(S.pitch) * dist, Math.cos(yaw) * Math.cos(S.pitch) * dist); cam.lookAt(look);
    for (const i of [0, 1]) off[i] = lerp(off[i], goal[i], 1 - Math.exp(-dt * 10)); cam.setViewOffset(W, Hh, off[0] * W, off[1] * Hh, W, Hh); fx.update(dt, t, cam); bao.update(dt, t, { x: sit ? -1.05 : -.98, y: sit ? 1.75 : 2.15, z: .25 }, .52, mode !== 'mat'); thu?.update(dt, { y: sit ? -.15 : 0, huong: yaw, cao: Hh * app.dpr / 2 }, mode !== 'mat'); cam.updateMatrixWorld(); hero.truocVe?.(cam, dt); chanV.set(0, sit ? -.1 : -.6, 0).project(cam); nen.update(mode, W, Hh, clamp(.5 - chanV.y / 2, .2, .8)); R.render(scene, cam);
  }
  show(); names();
  return { xongTao, thayDo, frame, size, setMode, tu, get hero() { return hero; }, S, pick, attack: () => hero.attack() };
}
