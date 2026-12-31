// Khung game: giữ máy vẽ, âm thanh, bản lưu và chuyển màn hình. Sảnh và trận là hai phần rời, chỉ gặp nhau ở đây.
import * as THREE from 'three';
import { openSave, CLOCK } from './luu.js';
import { createSound, MUC_AM } from './sound.js';
import { createHome } from './sanh.js';
import { napMac, kieuMoi } from './nguoi-moi.js';
import { createBattle } from './tran.js';
import { createHuongDan } from './huong-dan.js';
import { createDoi } from './doi.js';
import { createQuay } from './quay.js';
import { createCuaHang } from './cua-hang.js';
import { createSach } from './sach.js';
import { createTrangBi } from './trang-bi.js';
import { TANG, SAO_NV, NHAN_VAT } from './nhan-vat.js';
import { tenMon, theoNguoi, saoHinh } from './hinh-mon.js';
import { MON, DO } from './kho-do.js';
import { createViec, them, heSoVang } from './viec.js';
import { fmt, title, lucChien } from './tu-luyen.js';
import { VERSION, FLAGS, LUAT, ENERGY, ADS, power, napLuat, HINH, MUC_HINH, doanMuc, MAN_THU, TIEN_THU, PHIEU, CHAN_DUNG } from './so-lieu.js';
import { sachTen, TEN_MIN, TEN_MAX, dien } from './ngoai-hinh.js';
import { CFG } from './tran-so-lieu.js';
import { createRuong, moTreo } from './ruong.js';
import { dungMan, thuong, thuongDau, sao, manTamMa } from './man.js';
import { GOC, chinhSo } from './chinh.js';
import { docSo, laChu } from './noi-so.js';
import { ghiSuKien, xuatSuKien, luuNgay } from './su-kien.js';
import { t, has, loc, nn, setLang, LANGS, dienChu, themChu } from './chu/index.js';

const $ = s => document.querySelector(s), cv = $('#stage'), T0 = performance.now();
const set = { get(k, d) { try { return JSON.parse(localStorage.getItem('tsm-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('tsm-' + k, JSON.stringify(v)); } catch {} } };
const press = (q, f) => document.querySelectorAll(q).forEach(e => e.addEventListener('click', () => f(e)));
const tai = f => fetch('./' + f, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
const chep = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { $('#c-ma').value = s; return false; } };

// Nạp cấu hình từ xa, quái, các chương và chữ kịch bản. Thiếu tệp nào thì game vẫn chạy bằng số gốc.
async function napDuLieu() {
  const [chung, cau, quai, luat, canh, chu, ...chuong] = await Promise.all([docSo(), tai('cau-hinh.json'), tai('du-lieu/quai.json'), tai('du-lieu/luat-man.json'), tai('du-lieu/canh-gioi.json'), tai(`du-lieu/chu-kich-ban.${nn() === 'gia' ? 'vi' : nn()}.json`), ...[1, 2, 3].map(i => tai(`du-lieu/man/chuong-${i}.json`))]);
  if (!canh || !quai) throw new Error('thieu-du-lieu'); napLuat(canh); // không có luật cảnh giới thì không đụng tới bản lưu
  themChu(chu); const game = dungMan(quai, chuong.filter(Boolean), luat); GOC.MAN = Object.fromEntries(game.man.map(m => [m.id, m])); GOC.CFG.mobs = game.mobs;
  const rieng = set.get('chinh', null), a = chinhSo(cau?.chinh), c = chinhSo(chung) /* số chủ game lưu ở trang quản lý */, b = chinhSo(rieng), dung = a.dung.length + c.dung.length + b.dung.length, sai = a.sai.length + c.sai.length + b.sai.length; if (dung + sai) ghiSuKien('chinh_so', { dung, sai }); return { cau, game, rieng: b.dung.length };
}

async function boot() {
  dienChu(); $('#load').textContent = t('sanh.bay'); const buoc = p => { $('#bia i').style.width = p + '%'; $('#bia p').textContent = t('bia.tai', p); }, hong = k => { $('#bia').hidden = true; $('#load').hidden = false; $('#load').textContent = t(k); }; buoc(5); $('#bia small').textContent = t('cai.ban', VERSION); let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch { return hong('loi.webgl'); }
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; let nap; try { nap = await napDuLieu(); } catch { return hong('loi.mang'); } buoc(35); const { cau, game, rieng } = nap, man = MAN_THU.length ? game.man.filter(m => MAN_THU.includes(m.so)) : game.man;
  // Mức đồ hoạ: người chơi chọn, hoặc để tự động thì đoán theo máy rồi hạ dần nếu giật
  let muc = set.get('hinh', 'tu'), tuMuc = set.get('hinh-tu', null) || doanMuc(navigator.deviceMemory, navigator.hardwareConcurrency); if (muc !== 'tu' && !HINH[muc]) muc = 'tu'; if (!HINH[tuMuc]) tuMuc = 'vua'; const mucDung = () => muc === 'tu' ? tuMuc : muc, netMuc = () => Math.min(devicePixelRatio || 1, HINH[mucDung()].net);
  let home, battle = null, toastT, chon = 0;
  const app = { R, game, danhGiay: s => { if (!app.dangDo) home.tu.danh(s); }, save: openSave(), snd: createSound(), dpr: netMuc(), hinh: HINH[mucDung()], get muc() { return mucDung(); }, fps: 60, scr: 'sanh', flags: { ...FLAGS, ...cau?.co },
    toast(s, big) { const e = $('#toast'); e.textContent = s; e.className = big ? 'on to' : 'on'; clearTimeout(toastT); toastT = setTimeout(() => e.className = '', big ? 2600 : 2000); },
    veil(f, doi) { /* doi: việc tải phải xong trước khi đổi cảnh */ $('#veil').classList.add('on'); setTimeout(async () => { await doi; f(); requestAnimationFrame(() => $('#veil').classList.remove('on')); }, 240); },
    top() { const s = app.save.s, p = power(s.tu); theoNguoi(s.who); aoCanh(); for (const q of ['#t-ten', '#n-ten']) $(q).textContent = s.ten || t('nv.chuaten'); $('#t-luc').textContent = lucChien(s).toLocaleString(loc()); document.body.dataset.ai = s.who; document.querySelectorAll('.mat').forEach(e => e.style.setProperty('--a', `url(${CHAN_DUNG[s.who]})`)); cham('tu', LUAT.du(s.tu) && s.tu.step < LUAT.cuoi); cham('doi', doi.coNang()); $('#t-canh').textContent = title(s.tu.step); viec.dau(); ruong.dau(); quay.dau(); app.ch.ve(); $('#n-cong').textContent = Math.round(CFG.hero.atk * p.atk).toLocaleString(loc()); $('#n-cong2').textContent = Math.round(CFG.gate.hp * p.gate); $('#n-chieu').textContent = t('chieu.' + s.who); $('#n-ta').textContent = t(`chieu.${s.who}.d`); },
    go(scr) { const old = app.scr; app.scr = scr; document.body.dataset.scr = scr; document.querySelectorAll('[data-go]').forEach(b => b.setAttribute('aria-current', b.dataset.go === (scr === 'mat' ? 'nv' : scr) ? 'page' : 'false')); if (scr === 'tran') return; app.snd.canh(scr === 'tu' ? 'tu' : 'sanh'); if (old === 'tran') home.tu.catchUp(); baoAo(); oMan(); app.top(); home.tu.draw(); if (scr === 'doi') doi.ve(); if (scr === 'nv') { sach.ve(); trangBi.ve(); } home.setMode(scr, old === 'tran' || (old === 'tu') !== (scr === 'tu')); },
    tenMan: m => m.ten && has(m.ten) ? t(m.ten) : t('man.tam'), sauMan: m => man[man.indexOf(m) + 1], daQua: () => man.findLastIndex(m => app.save.s.man.sao[m.id]), mo: m => { const i = man.indexOf(m); return i <= app.daQua() + 1 || m.so <= app.save.s.man.mo; }, // qua màn nào thì mở màn kế và mọi màn trước nó
   
    // Màn mừng đột phá: chạm để đóng
    mungLen(ten, lt, lon) { $('#p-len b').textContent = ten; $('#p-len p').textContent = t(lon ? 'len.lon' : 'len.nho'); $('#p-len .xu').textContent = '+' + lt; setTimeout(() => { $('#p-len').hidden = false; }, lon ? 1500 : 700); },
    datHinh(k, tam) { /* tam: đổi tạm lúc đo máy, không nhớ */ if (!tam) { muc = k; set.set('hinh', k); if (k === 'tu' && !HINH[tuMuc]) tuMuc = 'vua'; } app.hinh = HINH[tam ? k : mucDung()]; app.dpr = Math.min(devicePixelRatio || 1, app.hinh.net); battle?.hinh(app.hinh); },
    // Tính thưởng và ghi sổ xong rồi mới hiện màn kết quả
    battleDone({ id, win, kills, man: m, cong, cuoi = 0, chinh = null }) { if (m.tamMa) { ghiSuKien('tam_ma', { that: m.that, thang: win, canh_gioi: app.save.s.tu.step, cong: +cong.toFixed(2) }); return { vang: 0, canh: win && m.that ? home.tu.dotPha() : '' }; } const s = app.save.s, r = thuong(m, win, kills), he = heSoVang(s), dau = `lan-dau-${m.id}`; r.vang = Math.round(r.vang * he); r.nua = he < 1; them(s, 'tran'); them(s, 'quai', kills); if (cuoi) them(s, 'cuoi', cuoi); if (win) them(s, 'thang'); s.dem.tran++; if (win) { s.dem.thang++; s.man.sao[m.id] = Math.max(s.man.sao[m.id] || 0, sao(cong)); s.man.mo = Math.min(game.man.length, Math.max(s.man.mo, m.so + 1)); if (!s.da.includes(dau)) { const f = thuongDau(m); app.save.give(dau, f, 'qua-man-lan-dau'); r.lt = f.lt; r.ket = m.canhKet; } chon = Math.min(man.length - 1, man.indexOf(m) + 1); r.phieu = quaSao(); moTreo(s, CLOCK.now()); if (app.flags.tocDo3 && app.save.give('thu-3x', { nhanh: ADS.tocDo3.phut * 60 }, 'thu-3x')) r.nhanh = ADS.tocDo3.phut; } if (win && chinh && he === 1) r.manh = SAO_NV.roi[sao(cong) - 1]; app.save.give(id, { vang: r.vang, ...(r.manh && { manh: { [chinh]: r.manh } }) }, 'tran-' + m.id); ghiSuKien('nhan_thuong', { man: m.id, kieu: 'thuong', vang: r.vang, lt: r.lt, phieu: r.phieu || undefined, manh: r.manh }); return r; },
    // Trận tâm ma: that là trận đột phá thật, thắng thì lên cảnh giới ngay; không thì chỉ đánh thử, không thưởng
    vaoTamMa(that) { app.vaoMan({ ...manTamMa(app.save.s.tu, that), thoai: [['', 'tam.1'], ['', 'tam.2']] }); },
    vaoMan(m, daTra) { /* daTra: đã trả năng lượng rồi */ if (app.busy || !daTra && !app.ch.traTran(m, () => app.vaoMan(m))) return; if (!m.tamMa) chon = man.indexOf(m); app.busy = true; app.snd.start(); $('#ban-do').hidden = true; $('#load').hidden = !!battle; $('#load').textContent = t('sanh.bay'); $('#veil').classList.add('on'); setTimeout(() => { battle ||= app.battle = createBattle(app); battle.setHero(app.save.s.who); app.scr = 'tran'; const di = () => { battle.start(m); battle.frame(.016); }; di(); $('#load').hidden = true; $('#veil').classList.remove('on'); app.busy = false; const L = [...(m.canhMo ? [['', m.canhMo]] : []), ...(m.thoai || [])]; if (L.length && !app.save.s.man.sao[m.id]) { battle.dung(true); thoai(L, () => { battle.dung(false); const e = $('#say'); if (e.classList.contains('on')) { e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } /* tên màn bị đối thoại che, nói xong hiện lại */ }); } }, 260); }
  }; window.app = app; app.coNl = app.flags.nangLuong && man.some(m => m.so > ENERGY.mienPhi); app.ch = createCuaHang(app); const doi = createDoi(app), sach = createSach(app), trangBi = createTrangBi(app), quay = createQuay(app, () => { doi.ve(); sach.ve(); trangBi.ve(); });
  // Phiếu quay: lần đầu đạt 3 sao mỗi màn, và khi qua đủ mấy màn đầu (đang chỉ mở mấy màn thử thì tính mấy màn đó). Ai đạt từ bản trước thì được phát bù lúc mở game. Trả về số phiếu vừa nhận.
  function quaSao() { const sao = app.save.s.man.sao, dau = man.slice(0, PHIEU.manDau); let n = 0; for (const m of game.man) if (sao[m.id] === 3 && app.save.give(`ba-sao-${m.id}`, { phieu: PHIEU.baSao }, 'ba-sao-lan-dau')) n += PHIEU.baSao; if (dau.every(m => sao[m.id]) && app.save.give('qua-man-dau', { phieu: PHIEU.quaManDau }, 'qua-man-dau')) n += PHIEU.quaManDau; return n; }
  // Trang phục theo cảnh giới: lên cảnh giới lớn nào được tặng bộ đó. Đang mặc bộ có sẵn hoặc bộ cảnh giới cũ thì tự thay bộ mới, đang mặc bộ quay được thì giữ nguyên.
  function aoCanh() { const s = app.save.s, i = LUAT.bac[s.tu.step].canh; let moi = ''; for (const id in DO) if (DO[id].canh <= i && !s.da.includes('ao-canh-' + DO[id].canh) && app.save.give('ao-canh-' + DO[id].canh, { do: [id] }, 'ao-canh-gioi')) moi = id; if (!moi) return; const d = dien(s.who, s.dien[s.who]); if (!DO[d.ao] || DO[d.ao].canh) s.dien[s.who] = { ...d, ao: moi }; app.save.keep(); app.aoMoi = moi; baoAo(); }
  // Báo khi đã về sảnh, chờ câu mừng đột phá tan đã
  function baoAo() { if (!app.aoMoi || app.scr === 'tran' || !home) return; const id = app.aoMoi; app.aoMoi = ''; home.thayDo('ao'); setTimeout(() => { app.snd.play('chose'); app.toast(t('ao.tang', tenMon(id)), true); }, 2900); }
  // Vàng của một trận thắng ở màn cao nhất đã qua, dùng cho thưởng nhiệm vụ
  const moiTran = () => { const m = man.findLast(m => app.save.s.man.sao[m.id]) || man[0]; return thuong(m, true, m.dot.reduce((a, d) => a + d[1].reduce((b, q) => b + q[1], 0), 0)).vang; }, viec = createViec(app, moiTran), ruong = createRuong(app, moiTran); quaSao(); moTreo(app.save.s, CLOCK.now());
  app.moQuay = quay.mo;
  // Chạm nút nâng sao trong bảng trang bị hay bảng bí tịch
  app.nangMon = e => { const id = e.target.closest('[data-nang]')?.dataset.nang; if (!id || !app.save.nangSao(id)) return false; const sao = app.save.s.sao[id]; app.snd.play('awaken'); app.toast(t('doi.lensao', tenMon(id), sao), true); ghiSuKien('nang_sao', { ai: id, sao }); return true; };
  // Trước khi có phần quay, ai cũng mang theo được để chơi thử. Mở quay rồi thì người và đồ đang mang, từng dùng trong máy này, đã nâng sao hay đã có mảnh thành của người chơi luôn, chỉ làm một lần.
  if (app.flags.gacha) { const s = app.save.s, ds = JSON.parse(xuatSuKien()).dong, L = (ten, f) => ds.filter(d => d.ten === ten).flatMap(d => f(d.dl)).filter(id => Object.hasOwn(MON, id)), manh = b => [...Object.keys(s.sao), ...Object.keys(s.manh)].filter(id => !!NHAN_VAT[id] === b);
    app.save.give('giu-nguoi-cu', { nv: [...new Set([...s.doi, ...L('ra_tran', d => [d.ai]), ...manh(true)])] }, 'giu-nguoi-cu');
    app.save.give('giu-do-cu', { do: [s.mac.kiem, s.mac.bao, s.sach.chinh, ...s.sach.phu, ...L('doi_trang_bi', d => [d.kiem, d.bao]), ...L('doi_sach', d => [d.chinh, ...d.phu || []]), ...manh(false)] }, 'giu-do-cu'); }
  if (app.save.give('tang-dau', { nv: TANG }, 'tang-dau')) { app.save.s.doi = [...TANG]; app.save.keep(); if (app.save.s.ten) setTimeout(() => app.toast(t('doi.tang'), true), 1500); }

  // Ô chọn màn ở sảnh và bảng chọn màn
  const chuongMan = m => MAN_THU.length ? t('sanh.thu', man.indexOf(m) + 1, man.length) : t('sanh.chuong', m.chuong, man.at(-1).chuong, m.so, man.length);
  const oMan = () => { const s = app.save.s, moToi = man.filter(app.mo).length, m = man[chon = Math.max(0, Math.min(chon, moToi - 1))], n = s.man.sao[m.id]; $('#man b').textContent = MAN_THU.length ? chuongMan(m) : t('sanh.o', m.chuong, m.so); $('#man span').textContent = app.tenMan(m); $('#man em').innerHTML = saoHinh(n || 0, 3); app.ch.veNut(m); $('#man-l').disabled = chon <= 0; $('#man-r').disabled = chon + 1 >= moToi; };
  const banDo = () => { const s = app.save.s, tr = {}; let c = 0; for (const m of man) if (game.mobs[m.trum]?.hang === 3 && has(`quai.${m.trum}.ten`)) tr[m.chuong] = t(`quai.${m.trum}.ten`); $('#bd-tong').textContent = MAN_THU.length ? t('bando.thu', man.length, man[0].dot.length, game.man.length) : t('bando.tong', man.at(-1).chuong, man.length, man[0].dot.length, man.filter(m => s.man.sao[m.id]).length); $('#ban-do .cuon').innerHTML = man.map(m => { const n = s.man.sao[m.id] || 0, mo = app.mo(m), h = m.chuong !== c ? `<h3>${t('bando.chuong', c = m.chuong, t(`chuong.${c}.ten`))}${tr[c] ? `<small>${t('bando.trum', tr[c])}</small>` : ''}</h3>${ruong.hang(c)}` : ''; return `${h}<button data-man="${man.indexOf(m)}" class="${game.mobs[m.trum]?.hang === 3 ? 'trum' : ''}" ${mo ? '' : 'disabled'} aria-current="${man[chon] === m}" aria-label="${t('sanh.man', m.so, app.tenMan(m))}">${m.so}<small>${mo ? saoHinh(n, 3) : ''}</small></button>`; }).join(''); const h = $('#bd-het'); h.hidden = !(TIEN_THU > 0) || MAN_THU.length > 0; h.textContent = t(s.man.mo >= man.length ? 'bando.dong' : 'bando.het'); $('#ban-do').hidden = false; $('#ban-do [aria-current=true]')?.scrollIntoView({ block: 'center' }); };
  // Chỉ có khi còn chơi thử: mở hết màn để xem, bấm lần nữa thì về đúng tiến độ
  $('#bd-het').onclick = () => { const s = app.save.s.man; s.mo = s.mo >= man.length ? 1 : man.length; app.save.keep(); app.snd.play('tap'); banDo(); oMan(); };
  $('#ban-do .cuon').onclick = e => { const r = e.target.closest('[data-ruong]'); if (r) { if (ruong.bam(r.dataset.ruong)) banDo(); return; } const b = e.target.closest('[data-man]'); if (!b) return; chon = +b.dataset.man; app.snd.play('tap'); $('#ban-do').hidden = true; oMan(); };

  // Lời thoại đầu màn: chạm để sang câu sau. Mỗi câu là [vai, khoá chữ]; vai 'thu' là nhân vật của người chơi, để trống là lời kể.
  // Đối thoại: người chơi luôn đứng bên trái, Nguyệt Lan (hoặc Vân Kiếm) bên phải; ai đang nói thì sáng và nhích lên trước, người kia mờ đi
  let tiep = null; const thoai = app.thoai = (L, xong) => {
    let i = 0; const e = $('#thoai'), who = app.save.s.who, ban = who === 'van' ? 'lan' : 'van', ta = $('#th-ta'), khach = $('#th-ban'), coTa = !!battle.nguoi && L.some(q => q[0] === 'thu'), coBan = L.some(q => q[0] === 'an');
    if (coTa) { const x = ta.getContext('2d'); x.clearRect(0, 0, ta.width, ta.height); x.drawImage(battle.nguoi, 0, 0); } if (coBan) khach.src = CHAN_DUNG[ban];
    ta.hidden = !coTa; khach.hidden = !coBan;
    const hien = () => {
      if (i >= L.length) { tiep = null; e.hidden = true; return xong(); }
      const [ai, k] = L[i]; e.dataset.noi = ai === 'thu' ? 'ta' : ai === 'an' ? 'ban' : ''; e.querySelector('b').textContent = ai === 'thu' ? app.save.s.ten || t('nv.chuaten') : ai === 'an' ? t('nv.' + ban) : ai ? t('vai.' + ai) : ''; e.querySelector('p').textContent = t(k); $('#th-bo').hidden = L.length < 2; i++;
    };
    tiep = bo => { if (bo) i = L.length; app.snd.play('tap'); hien(); }; e.hidden = false; hien();
  };
  $('#thoai').onclick = e => tiep?.(e.target.id === 'th-bo');

  function cham(scr, co) { const b = $(`nav [data-go=${scr}] b`); b.textContent = '!'; b.hidden = !co; } // chấm đỏ trên menu dưới
  const tap = f => e => { app.snd.start(); app.snd.play('tap'); f(e); };
  press('#man-l', tap(() => { chon--; oMan(); })); press('#man-r', tap(() => { chon++; oMan(); })); press('#man-mo', tap(banDo)); press('#bd-dong', tap(() => $('#ban-do').hidden = true));
  press('[data-go]', tap(e => { const to = e.dataset.go; if (to === app.scr) return; (to === 'tu') !== (app.scr === 'tu') ? app.veil(() => app.go(to)) : app.go(to); }));
  press('#vao', () => app.vaoMan(man[chon])); press('#xuat', () => home.attack());

  // Tạo nhân vật: lần đầu chọn ngoại hình rồi đặt tên; về sau mở lại để đổi. Bàn phím điện thoại che nửa dưới nên ô tên nằm ở nửa trên.
  const moTen = () => { $('#ten-loi').textContent = ''; $('#ten-o').value = app.save.s.ten; $('#p-ten .big').textContent = t(app.save.s.ten ? 'chung.xong' : 'tao.vao'); $('#p-ten').hidden = false; $('#ten-o').focus(); }, dongTao = () => { home.xongTao(); app.save.keep(); };
  $('#ten-o').maxLength = TEN_MAX; press('#tao-ten', tap(moTen)); press('#tao-xong', tap(() => { if (!app.save.s.ten) return moTen(); dongTao(); app.go('nv'); })); press('#ten-huy', tap(() => { $('#p-ten').hidden = true; }));
  $('#p-ten form').onsubmit = e => { e.preventDefault(); const ten = sachTen($('#ten-o').value); if ([...ten].length < TEN_MIN) { $('#ten-loi').textContent = t('tao.ngan', TEN_MIN); return; } const dau = !app.save.s.ten; app.save.s.ten = ten; $('#ten-o').blur(); $('#p-ten').hidden = true; dongTao(); app.snd.play('chose'); if (dau) app.veil(() => { app.go('doi'); app.toast(t('doi.tang'), true); }); else app.top(); };

  // Cài đặt
  const tin = s => $('#c-tin').textContent = s; press('#cai', tap(() => { tin(rieng ? t('cai.chinh', rieng) : ''); $('#p-cai').hidden = false; })); press('#viec', tap(viec.mo)); press('#gan-viec', tap(viec.mo)); press('#treo', tap(() => ruong.mo())); press('[data-dong]', e => $('#' + e.dataset.dong).click()); press('#p-len', tap(() => { $('#p-len').hidden = true; }));
  // Các toà nhà ở màn Tông môn, mỗi toà mở một phần đã có của game
  const TOA = { quay: () => quay.mo('nguoi'), sach: sach.mo, thu: () => trangBi.mo('thu'), viec: viec.mo, ch: () => $('#ben [data-ch]').click(), mac: () => trangBi.mo('kiem') }; press('[data-noi]', tap(e => TOA[e.dataset.noi]())); $('[data-noi=quay]').hidden = !app.flags.gacha; $('[data-noi=ch]').hidden = !app.flags.cuaHang; press('#viec-dong', tap(() => $('#p-viec').hidden = true)); press('#vi', tap(viec.moVi)); press('#vi-dong', tap(() => $('#p-vi').hidden = true)); press('#c-dong', tap(() => $('#p-cai').hidden = true));
  // Hai thanh âm lượng, có ở Cài đặt và ở màn tạm dừng. Bản cũ chỉ có tắt bật: ai đã tắt thì vẫn tắt.
  for (const k of ['mus', 'sfx']) { const all = document.querySelectorAll(`[data-am=${k}]`), dat = v => { app.snd.datTo(k, v); all.forEach(b => { b.value = v; b.setAttribute('aria-valuetext', b.nextElementSibling.textContent = v ? v + '%' : t('cai.tat')); }); }; const v0 = set.get('am-' + k, set.get(k, true) ? MUC_AM : 0); dat(Number.isFinite(v0) ? Math.max(0, Math.min(100, v0)) : MUC_AM);
    all.forEach(b => { b.oninput = () => { app.snd.start(); dat(+b.value); }; b.onchange = () => { set.set('am-' + k, +b.value); if (k === 'sfx') app.snd.play('chose'); ghiSuKien('doi_cai_dat', { muc: k, gia_tri: +b.value }); }; }); }
  { const b = $('#c-ve'), dat = v => b.setAttribute('aria-pressed', v); dat(set.get('ve', true)); press('#c-ve', () => { const v = !set.get('ve', true); set.set('ve', v); dat(v); ghiSuKien('doi_cai_dat', { muc: 've', gia_tri: v }); }); }
  for (const k of ['diu', 'lon', 'pin']) { const b = $('#c-' + k), dat = v => { document.body.classList.toggle(k, v); b.setAttribute('aria-pressed', v); if (k === 'pin') app.pin = v; }; dat(set.get(k, false)); press('#c-' + k, () => { const v = !set.get(k, false); set.set(k, v); dat(v); ghiSuKien('doi_cai_dat', { muc: k, gia_tri: v }); }); } // giảm chớp, chữ to, tiết kiệm pin
  // Nhân vật kiểu mới hay kiểu cũ: đổi xong thì mở lại game cho sạch bộ nhớ
  $('#c-nguoi').textContent = t(kieuMoi.bat ? 'cai.nguoi.moi' : 'cai.nguoi.cu'); press('#c-nguoi', () => { const v = kieuMoi.bat ? 'cu' : 'moi'; set.set('nguoi', v); ghiSuKien('doi_cai_dat', { muc: 'nguoi', gia_tri: v }); app.save.keep(); luuNgay(); location.reload(); });
  // Mức đồ hoạ và màn đo máy
  const veHinh = () => $('#c-hinh').textContent = muc === 'tu' ? t('cai.hinhtu', t('hinh.' + tuMuc)) : t('cai.hinh', t('hinh.' + muc)); veHinh(); press('#c-hinh', () => { const L = ['tu', ...MUC_HINH]; app.datHinh(L[(L.indexOf(muc) + 1) % L.length]); if (app.scr !== 'tran') home.size(); veHinh(); ghiSuKien('doi_cai_dat', { muc: 'hinh', gia_tri: muc }); });
  press('#c-do', tap(() => { if (app.busy) return; $('#p-cai').hidden = true; app.busy = true; $('#load').hidden = !!battle; $('#load').textContent = t('sanh.bay'); $('#veil').classList.add('on'); setTimeout(() => { battle ||= app.battle = createBattle(app); app.scr = 'tran'; app.dangDo = true; battle.doMay(kq => { app.dangDo = false; if (kq) hienDo(kq); }); $('#load').hidden = true; $('#veil').classList.remove('on'); app.busy = false; }, 260); }));
  const hienDo = kq => { const hop = [...kq].reverse().find(x => x.tb >= 50 && x.cham >= 40) || kq[0]; $('#p-do table').innerHTML = `<tr><th></th><th>${t('do.tb')}</th><th>${t('do.cham')}</th></tr>` + kq.map(x => `<tr class="${x === hop ? 'hop' : ''}"><td>${t('hinh.' + x.muc)}</td><td>${Math.round(x.tb)}</td><td>${Math.round(x.cham)}</td></tr>`).join(''); $('#p-do p').textContent = t('do.canh', kq[0].quai); $('#do-dung').textContent = t('do.dung', t('hinh.' + hop.muc)); $('#do-dung').onclick = () => { app.datHinh(hop.muc); home.size(); veHinh(); $('#p-do').hidden = true; }; $('#p-do').hidden = false; for (const x of kq) ghiSuKien('do_may', { muc: x.muc, tb: Math.round(x.tb), cham: Math.round(x.cham) }); }; press('#do-dong', () => $('#p-do').hidden = true);
  const dsNn = Object.keys(LANGS).filter(k => k !== 'gia' || app.flags.ngonNguGia || nn() === 'gia'); $('#c-nn').textContent = t('cai.nn', LANGS[nn()].ten); $('#c-nn').hidden = dsNn.length < 2; $('#c-diu').parentElement.classList.toggle('mot', dsNn.length < 2); press('#c-nn', () => { setLang(dsNn[(dsNn.indexOf(nn()) + 1) % dsNn.length]); app.save.keep(); location.reload(); });
  press('#c-chep', async () => tin(t(await chep(app.save.code()) ? 'cai.daluu' : 'cai.tuchep'))); press('#c-nk', async () => { const s = xuatSuKien(); luuNgay(); tin(await chep(s) ? t('cai.dank', JSON.parse(s).dong.length) : t('cai.tuchep')); });
  const napLai = () => setTimeout(() => location.reload(), 700); press('#c-ql', () => { try { sessionStorage.setItem('mo-quan-ly', '1'); } catch { location.hash = 'quan-ly'; } location.reload(); }); laChu().then(v => { $('#c-ql').hidden = !v; }); /* chỉ chủ link thấy nút này */ press('#c-goc', () => { set.set('chinh', null); tin(t('cai.dagoc')); napLai(); });
  // Ô dán nhận hai loại mã: mã lưu tiến độ, hoặc mã chỉnh số từ trang quản lý (bắt đầu bằng dấu ngoặc nhọn)
  let sure = false; press('#c-nhap', () => { const v = $('#c-ma').value.trim(); if (!v) return tin(t('cai.trong')); if (v[0] === '{') { let o; try { o = JSON.parse(v); } catch { return tin(t('cai.sai')); } const b = o.chinh || o, r = chinhSo(b); if (!r.dung.length) return tin(t('cai.sai')); set.set('chinh', Object.fromEntries(r.dung.map(k => [k, b[k]]))); tin(t('cai.sodung', r.dung.length, r.sai.length)); return napLai(); } if (!sure) { sure = true; return tin(t('cai.hoi')); } sure = false; if (app.save.load(v)) location.reload(); else tin(t('cai.sai')); }); $('#c-ma').oninput = () => sure = false;
  $('#c-ban').textContent = t('cai.ban', VERSION); { const a = (u, s) => `<a href="${u}" target="_blank" rel="noopener">${s}</a>`; $('#c-nhac').innerHTML = t('cai.congnhac', 'Shenxian, Taohua, Wuxia, Wuxia3', a('https://peritune.com/', 'PeriTune'), a('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')); } // giấy phép nhạc buộc phải ghi tên tác giả
  if (cau?.baoTri) { $('#bao-tri p').textContent = `${cau.baoTri.lyDo} ${cau.baoTri.gio ? t('baotri.gio', cau.baoTri.gio) : ''}`; $('#bao-tri').hidden = false; }

  if (TIEN_THU) { const w = app.save.s.wallet, bu = Object.fromEntries(['vang', 'lt', 'phieu'].map(k => [k, Math.max(0, TIEN_THU - w[k])])); /* bản chơi thử: đầy túi và có sẵn bốn bộ cảnh giới để mặc thử */ if (Object.values(bu).some(Boolean)) app.save.give('doi-thu-' + CLOCK.now(), { ...bu, do: Object.keys(DO).filter(id => DO[id].canh) }, 'choi-thu'); }
  buoc(45); await napMac(app.save.s.who, app.save.s); buoc(85); await new Promise(r => setTimeout(r, 30)); home = app.home = createHome(app); chon = Math.min(app.daQua() + 1, man.length - 1); const got = home.tu.catchUp(); app.save.onChange(app.top);
  app.go(app.save.s.ten ? 'sanh' : 'tao'); home.setMode(app.scr, true); const now = () => app.scr === 'tran' ? battle : home; new ResizeObserver(() => now().size()).observe(cv); home.frame(.016); buoc(100); $('#bia').classList.add('xong'); $('#bia button').hidden = false; app.bia = true; $('#bia').onclick = () => { app.snd.start(); app.snd.play('chose'); app.bia = false; app.veil(() => { $('#bia').hidden = true; if (app.save.s.ten && ruong.vangMat(got)) return; if (got >= 1 && app.save.s.ten) app.toast(t('sanh.vang', fmt(got))); }); };
  ghiSuKien('mo_game', { lan_dau: app.save.first }); ghiSuKien('tai_xong', { giay: +((performance.now() - T0) / 1000).toFixed(1) });
  addEventListener('pointerup', () => app.snd.start()); // chạm lần đầu ở bất cứ đâu là có nhạc
  document.addEventListener('visibilitychange', () => { if (document.hidden) { battle?.hide(); app.snd.pause(true); app.save.keep(); } else { app.snd.pause(false); if (app.scr !== 'tran') home.tu.catchUp(); } });
  addEventListener('pagehide', () => app.save.keep());
  const hd = app.hd = createHuongDan(app, set); press('#c-hd', tap(() => { hd.lai(); tin(t('cai.hdlai')); }));
  let prev = 0, n = 0, sum = 0, giat = 0; app.run = true;
  R.setAnimationLoop(now1 => { const raw = prev ? (now1 - prev) / 1000 : .016; if (app.pin && !app.dangDo && raw < .03) return; prev = now1; if (!app.run || document.hidden) return; app.dtThat = raw; now().frame(Math.min(raw, app.scr === 'tran' ? .1 : .05)); hd.nhip(); if (raw < .5) { sum += raw; if (++n >= 45) { app.fps = n / sum; n = sum = 0; if (app.dangDo) return; giat = app.fps < (app.pin ? 24 : 42) ? giat + 1 : 0; if (giat > 1) { giat = 0; if (app.scr === 'tran' && muc === 'tu' && tuMuc !== 'thap') { set.set('hinh-tu', tuMuc = MUC_HINH[MUC_HINH.indexOf(tuMuc) - 1]); app.datHinh('tu', false); veHinh(); } else if (app.dpr > .75) { app.dpr = Math.max(.75, app.dpr * .85); now().size(); } } } } }); // máy chậm thì tự hạ mức đồ hoạ, hết mức thì hạ độ nét
}
requestAnimationFrame(() => setTimeout(boot, 30));
// Cài được lên máy và mở khi mất mạng: chỉ bật ở trang web riêng của game, không bật khi game nằm trong khung của trang khác
if (self === top && 'serviceWorker' in navigator && /^http/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
