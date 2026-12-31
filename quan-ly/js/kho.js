// Kho duyệt thiết kế: từng kỹ năng, từng loài quái, từng trùm màn. Hình chạy thật nằm trong khung xem-mau.html.
import { SACH, KIEM, BAO, SKILLS, TIERS, CHU, DS_MAN, CFG, NHAN_VAT } from './game.js';
import { TEN_MAN, tenQuai, taQuai, tenTrum, DS_QUAI } from './ten-man.js';
import { $, esc, tag, p, bao } from './ve.js';
import { tenKN } from './xem.js';
const them = await fetch(new URL('../kho/kho.json', import.meta.url)).then(r => r.ok ? r.json() : []).catch(() => []);
const so1 = v => String(Math.round(v * 10) / 10).replace('.', ','), ghep = (s, a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]);
// Số điền vào mô tả từng cấp, giống bảng VAL trong tran.js của game
const SO = { phan: (S, i) => [S.n[i]], lien: (S, i) => [S.hoa[i], S.hits[i]], loi: (S, i) => [S.tia[i], S.jump[i]], suong: (S, i) => [S.nth[i], Math.round(S.slow[i] * 100), so1(S.ice[i]), S.cho[i]], luan: (S, i) => [S.n[i]], hoi: (S, i) => [so1(S.every[i]), so1(S.v[i]), S.khien[i], S.re[i]], chung: (S, i) => [S.qua[i], so1(S.giam[i]), S.vang[i]], atk: (S, i) => [Math.round(S.v[i] * 100)], rate: (S, i) => [Math.round(S.v[i] * 100)] };
Object.assign(SO, { moc: (S, i) => [S.so[i], S.mau[i]], muc: (S, i) => [S.so[i], Math.round(S.them[i] * 100), so1(S.dai[i])], phong: (S, i) => [S.so[i], so1(S.dai[i])], cam: (S, i) => [Math.round(S.nhanh[i] * 100), so1(S.dai[i])], cung: (S, i) => [S.so[i]], diep: (S, i) => [S.so[i], S.lay[i]] });
SO.anh = (S, i) => [S.n[i]]; SO.doc = (S, i) => [S.xuyen[i]];
// Số điền vào mô tả trang bị, giống bảng SO trong trang-bi.js của game
const pt = v => Math.round(v * 100), DO = { lieu: q => [pt(q.nhanh)], ham: q => [q.lanh, pt(q.cham)], kimo: q => [so1(q.chay)], tinh: q => [q.sao], holo: q => [so1(q.every)], an: q => [so1(q.every)], den: q => [q.can, pt(q.nap)] };
const moTa = (k, n) => ghep(CHU[`${k}.d${n}`] || CHU[`${k}.d`] || '', SO[k]?.(SKILLS[k] || SACH[k].so, n - 1) || []);
const coMat = k => DS_MAN.filter(m => m.dot.some(w => w[1].some(q => q[0] === k || q[0] === k + '+'))).map(m => m.so);
// Trùm màn mượn hình của một loài quái (mã có dấu *) thì đi theo kết quả duyệt của loài đó, trừ khi có mục riêng trong kho.json
const theoLoai = k => { const q = k.endsWith('*') && them.find(y => y.id === 'quai-' + k.slice(0, -1)); return q ? { ban: q.ban, trangThai: q.trangThai, theo: q.id, doi: `Cùng hình với ${tenQuai(k.slice(0, -1))}, to hơn và có thêm sừng. Duyệt ở mục của loài đó là đủ.` } : {}; };
const muc = [
  ...Object.keys(SKILLS).map(k => ({ id: 'kn-' + k, nhom: 'ky-nang', ten: tenKN(k), ta: `Khi thức tỉnh: ${CHU[k + '.6']}.`, cap: [1, 2, 3, 4, 5, 6].map(n => moTa(k, n)), xem: { kieu: 'kn', k } })),
  ...['anh', 'doc'].map(k => ({ id: 'kn-' + k, nhom: 'ky-nang', ten: tenKN(k), ta: `Bí tịch chính. Khi thức tỉnh: ${CHU[k + '.6']}.`, cap: [1, 2, 3, 4, 5, 6].map(n => moTa(k, n)), xem: { kieu: 'kn', k: 'phan', sach: k } })),
  ...[['van', 'Vân Kiếm'], ['lan', 'Nguyệt Lan']].map(([w, t]) => ({ id: 'ult-' + w, nhom: 'ky-nang', ten: CHU['chieu.' + w], ta: `Chiêu cuối của ${t}.`, xem: { kieu: 'ult', k: w, who: w } })),
  ...Object.entries(NHAN_VAT).map(([id, n]) => ({ id: 'cp-' + n.kn, nhom: 'ky-nang', ten: CHU['cuoi.' + n.kn], ta: `Tuyệt chiêu của ${CHU['nhanvat.' + id]}, tự tung khi đầy mana.`, xem: { kieu: 'cp', k: n.kn, cap: 1 } })),
  ...[[KIEM, 'kiem', 'Phi kiếm'], [BAO, 'bao', 'Pháp bảo']].flatMap(([B, o, t]) => Object.keys(B).filter(k => k !== 'goc').map(k => ({ id: 'do-' + k, nhom: 'trang-bi', ten: CHU['mac.' + k], ta: `${t}, bậc ${CHU['hang.' + B[k].hang]}. ${ghep(CHU[`mac.${k}.ta`], DO[k]?.(B[k]) || [])}`, anh: new URL(`../../game/tranh/trang-bi/${k}.webp`, import.meta.url).href, xem: { kieu: 'do', k: 'phan', cap: 2, [o]: k } }))),
  ...DS_QUAI.filter(k => !/[+*]$/.test(k) && !CFG.mobs[k].boss).map(k => ({ id: 'quai-' + k, nhom: 'quai', ten: tenQuai(k), ta: `${taQuai(k)} Có ở màn ${coMat(k).join(', ')}.`, tinhAnh: DS_QUAI.includes(k + '+'), xem: { kieu: 'quai', k } })),
  ...DS_MAN.filter(m => m.trum).map(m => ({ id: 'trum-' + m.so, nhom: 'trum', ten: tenTrum(m), ...theoLoai(m.trum), ta: `Trùm màn ${m.so}, ${TEN_MAN[m.so - 1]}. ${taQuai(m.trum)}`, xem: { kieu: 'quai', k: m.trum, trum: 1, man: m.so } }))
].map(x => ({ ban: 1, trangThai: 'cu', ...x, ...((y => y && { theo: undefined, ...y })(them.find(y => y.id === x.id)) || {}) }));
const NHOM = { 'duyet-trang-bi': ['trang-bi', 'trang bị'], 'duyet-ky-nang': ['ky-nang', 'kỹ năng'], 'duyet-quai': ['quai', 'loài quái'], 'duyet-trum': ['trum', 'trùm'] };
export const K = { tai: {}, cap: 6, gan: { 'ky-nang': 0, 'trang-bi': 0, quai: 1, trum: 1 }, ta: 0, db: undefined, tl: {}, nhap: {}, loi: '' }; // tl: câu trả lời theo "mã bản"
const khoa = m => `${m.id}-${m.ban}`, ds = nh => muc.filter(m => m.nhom === nh), dang = nh => ds(nh).find(m => m.id === K.tai[nh]) || ds(nh)[0];
try { K.tl = JSON.parse(localStorage.getItem('gw-duyet')) || {}; } catch { /* chưa có câu trả lời nào trong máy */ }
const TT = { cu: [3, 'Bản cũ'], 'dang-lam': [3, 'Đang thiết kế'], 'cho-duyet': [1, 'Chờ bạn duyệt'], duyet: [0, 'Đã duyệt'], sua: [2, 'Cần sửa'], gopy: [3, 'Đã góp ý'] };
const tt = m => { const q = (K.tl[khoa(m)] || m.theo && K.tl[`${m.theo}-${m.ban}`])?.kq; return q && (q !== 'gopy' || m.trangThai === 'dang-lam') ? q : m.trangThai; }, the = m => tag(...TT[tt(m)] || TT.cu);

const trong = nh => { const a = ds(nh), m = dang(nh), i = a.indexOf(m), l = K.tl[khoa(m)], cho = a.filter(x => !x.theo && tt(x) === 'cho-duyet').length;
  const nhan = m.xem.kieu === 'kn' ? `<b style="--v:${TIERS[K.cap - 1]}">${K.cap < 6 ? 'CẤP ' + K.cap : 'THỨC TỈNH'}</b>` : m.xem.kieu === 'quai' && K.ta && m.tinhAnh ? '<b>TINH ANH</b>' : '';
  return { nhan: nhan + (m.ban > 1 && m.trangThai === 'dang-lam' ? '<span>Hình bản cũ</span>' : ''), dau: `<div class="kd"><button class="mi" data-a="k-doi" data-h="-1" ${i ? '' : 'disabled'} aria-label="Mẫu trước">‹</button><div><b>${esc(m.ten)}</b><span class="sm mut">${i + 1} trên ${a.length}, bản ${m.ban}</span></div>${the(m)}<button class="mi" data-a="k-doi" data-h="1" ${i < a.length - 1 ? '' : 'disabled'} aria-label="Mẫu sau">›</button></div>`,
    nut: `${m.xem.kieu === 'kn' ? `<div class="kc">${[1, 2, 3, 4, 5, 6].map(n => `<button data-a="k-cap" data-n="${n}" aria-pressed="${K.cap === n}" style="--v:${TIERS[n - 1]}">${n < 6 ? 'Cấp ' + n : 'Thức tỉnh'}</button>`).join('')}</div>` : ''}<div class="btns"><button class="mi" data-a="k-gan" aria-pressed="${!!K.gan[nh]}">${K.gan[nh] ? 'Xem như trong trận' : 'Xem gần'}</button>${m.tinhAnh ? `<button class="mi" data-a="k-ta">${K.ta ? 'Xem con thường' : 'Xem con tinh anh'}</button>` : ''}${m.xem.kieu === 'quai' ? '<button class="mi" data-a="k-chet">Xem lúc chết</button>' : ''}${m.xem.kieu === 'kn' ? `<button class="mi" data-a="k-luot" aria-pressed="${!!K.luot}">${K.luot ? 'Dừng chạy lần lượt' : 'Chạy lần lượt 6 cấp'}</button>` : ''}<button class="mi" data-a="k-lai">Xem lại từ đầu</button></div>${m.xem.kieu === 'kn' && SKILLS[m.xem.k].every ? '<p class="sm mut">Ở đây chiêu ra dày hơn lúc chơi để bạn dễ xem.</p>' : ''}${m.xem.kieu === 'cp' ? '<p class="sm mut">Ở đây cứ vài giây lại tung một lần để bạn dễ xem. Trong trận phải chờ khoảng nửa phút mới đầy mana.</p>' : ''}${m.xem.bao ? '<p class="sm mut">Ở đây pháp bảo ra tay dày hơn lúc chơi để bạn dễ xem.</p>' : ''}${m.ban > 1 && m.trangThai === 'dang-lam' ? `<p class="sm">${tag(1, 'Hình trên là bản cũ')} Bản mới chưa vẽ xong trong game, xem bản nháp ở phần mô tả.</p>` : ''}${K.gan[nh] ? '<p class="sm mut">Vuốt ngang trên hình để xoay góc nhìn.' + (nh === 'ky-nang' ? '' : ' Ô nhỏ là góc nhìn trong trận, thu bé lại. Bấm Xem như trong trận để thấy cỡ gần với lúc chơi.') + '</p>' : ''}`,
    chu: `${m.anh ? `<img src="${m.anh}" alt="${esc(m.ten)}" style="float:right;width:112px;margin:0 0 6px 10px">` : ''}${m.xem.kieu === 'kn' && m.cap?.[K.cap - 1] ? `<p>${esc(m.cap[K.cap - 1])}.</p>` : ''}<p>${esc(m.ta || '')}</p>${m.doi ? `<p><b>Bản này đổi:</b> ${esc(m.doi)}</p>` : ''}${m.trangThai === 'cu' ? '<p class="sm mut">Đây là bản đang có trong game, chưa thiết kế lại. Bạn có thể ghi trước điều muốn đổi.</p>' : m.trangThai === 'dang-lam' ? '<p class="sm mut">Bản mới đang được vẽ, chưa cần duyệt.</p>' : ''}${(m.hinh || []).map(h => `${m.trangThai === 'dang-lam' ? `<p>${tag(3, 'Bản nháp')} Tranh phác, hình người và quái chỉ là hình thế.</p>` : ''}<img src="${esc(new URL(`../${h}`, import.meta.url).href)}" alt="Tranh mẫu ${esc(m.ten)}" style="width:100%;border-radius:8px">`).join('')}`,
    tl: `${l ? `<p>${tag(...TT[l.kq])} ${esc(new Date(l.luc).toLocaleString('vi-VN', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }))}${l.ghi ? `<br>${esc(l.ghi)}` : ''}</p>` : ''}<label>Ghi chú, muốn sửa gì<textarea id="k-ghi" placeholder="Ví dụ: mắt phải dữ hơn, thêm nanh, bớt tròn">${esc(K.nhap[khoa(m)] ?? '')}</textarea></label><div class="btns">${m.trangThai === 'dang-lam' ? '<button class="go" data-a="k-tl" data-kq="gopy">Gửi góp ý</button>' : `<button class="go" data-a="k-tl" data-kq="duyet">${m.trangThai === 'cu' ? 'Giữ như cũ' : 'Duyệt'}</button><button class="no" data-a="k-tl" data-kq="sua">Cần sửa</button>`}</div>${luuO()}`,
    ds: `${cho ? `<p>Có <b>${cho}</b> mẫu đang chờ bạn.</p>` : ''}<div class="pk kds">${a.map(x => `<button data-a="k-chon" data-id="${x.id}" aria-pressed="${x === m}"><span>${esc(x.ten)}</span>${the(x)}</button>`).join('')}</div>` }; };
const luuO = () => K.db ? '<p class="sm mut">Câu trả lời được lưu lại cho Claude đọc. Xem xong một lượt thì nhắn "xong" trong khung chat để Claude vào lấy.</p>' : K.db === undefined ? '<p class="sm mut">Đang mở chỗ lưu…</p>' : `<p class="sm">${tag(1, 'Chỉ lưu trong máy này')} Claude chưa đọc được từ đây. Bấm Chép câu trả lời rồi dán vào khung chat.</p><button class="mi" data-a="k-chep">Chép câu trả lời</button>`;
let nhom = 'ky-nang';
const trang = id => () => { nhom = NHOM[id][0]; const t = trong(nhom); setTimeout(noiKhung);
  return `<div class="g kho">${p('s5', 'Đang xem', `<div id="k-dau">${t.dau}</div><div id="k-vien"><iframe id="k-khung" title="Mẫu chạy thật" src="${new URL('../xem-mau.html', import.meta.url).href}#${dang(nhom).ban}"></iframe><div id="k-nhan" class="${nhom === 'ky-nang' ? 'kn' : ''}">${t.nhan}</div></div><div id="k-nut">${t.nut}</div>`)}${p('s3', 'Mô tả và trả lời', `<div id="k-chu">${t.chu}</div><div id="k-tl">${t.tl}</div>`)}${p('s4', `Tất cả ${NHOM[id][1]}`, `<div id="k-ds">${t.ds}</div>`)}</div>`; };
export const KHO = Object.fromEntries(Object.keys(NHOM).map(id => [id, trang(id)]));

// Chỉ vẽ lại phần chữ, giữ nguyên khung hình đang chạy
const capNhat = () => { if (!$('#k-khung')) return; const t = trong(nhom); const go = document.activeElement?.id === 'k-ghi' && $('#k-tl').dataset.m === khoa(dang(nhom)); for (const k of ['nhan', 'dau', 'nut', 'chu', 'tl', 'ds']) if (k !== 'tl' || !go) $('#k-' + k).innerHTML = t[k]; $('#k-tl').dataset.m = khoa(dang(nhom)); };
let banKhung = 1; const gui = x => $('#k-khung')?.contentWindow?.postMessage({ xem: mau(), ...x }, '*');
const mau = () => { const m = dang(nhom), x = m.xem; return { who: 'van', sach: '', kiem: '', bao: '', trum: 0, man: 0, cap: K.cap, ...x, k: x.k + (K.ta && m.tinhAnh ? '+' : ''), gan: K.gan[nhom], ban: m.ban }; };
const noiKhung = () => { banKhung = dang(nhom).ban; };
addEventListener('message', e => { if (e.source === $('#k-khung')?.contentWindow && e.data?.mau) { if (e.data.san) gui(); } });
const chon = id => { K.tai[nhom] = id; K.ta = 0; clearInterval(K.luot); K.luot = 0; const m = dang(nhom); capNhat(); if (m.ban !== banKhung) { banKhung = m.ban; const f = $('#k-khung'), g = f.cloneNode(); g.src = `${new URL('../xem-mau.html', import.meta.url).href}#${m.ban}`; f.replaceWith(g); } else gui(); }; // bản khác thì mở lại khung để game vẽ đúng bản đó
const cat = () => { try { localStorage.setItem('gw-duyet', JSON.stringify(K.tl)); } catch { /* chỉ giữ tới khi đóng trang */ } };
export const VIEC_KHO = {
  'k-doi': e => { const a = ds(nhom); chon(a[a.indexOf(dang(nhom)) + +e.dataset.h].id); },
  'k-chon': e => { chon(e.dataset.id); if (innerWidth < 1100) scrollTo({ top: 0, behavior: 'smooth' }); },
  'k-luot': () => { clearInterval(K.luot); K.luot = K.luot ? 0 : setInterval(() => { if (!$('#k-khung') || nhom !== 'ky-nang') { clearInterval(K.luot); K.luot = 0; return; } K.cap = K.cap % 6 + 1; capNhat(); gui(); }, 7000); if (K.luot) K.cap = 1; capNhat(); gui(); },
  'k-cap': e => { clearInterval(K.luot); K.luot = 0; K.cap = +e.dataset.n; capNhat(); gui(); }, 'k-gan': () => { K.gan[nhom] = K.gan[nhom] ? 0 : 1; capNhat(); gui(); }, 'k-ta': () => { K.ta = K.ta ? 0 : 1; capNhat(); gui(); },
  'k-chet': () => gui({ xem: { ...mau(), chet: 1 } }), 'k-lai': () => gui({ lai: 1 }),
  'k-tl': async e => { const m = dang(nhom), id = khoa(m), kq = e.dataset.kq, ghi = $('#k-ghi').value.trim(); if (kq !== 'duyet' && !ghi) { bao('Ghi vài chữ muốn sửa gì trước đã'); $('#k-ghi').focus(); return; }
    const d = { ma: m.id, ban: m.ban, ten: m.ten, kq, ghi, luc: Date.now() };
    if (K.db) { e.disabled = true; try { await K.db.doc('duyet/' + id).set(d); } catch (x) { bao('Chưa lưu được, bạn thử lại nhé'); e.disabled = false; return; } }
    K.tl[id] = d; delete K.nhap[id]; cat(); capNhat(); bao(K.db ? 'Đã lưu câu trả lời' : 'Đã lưu trong máy này'); },
  'k-chep': async () => { const t = Object.values(K.tl).map(d => `${d.ten} (${d.ma}, bản ${d.ban}): ${TT[d.kq][1]}${d.ghi ? '. ' + d.ghi : ''}`).join('\n'); if (!t) return bao('Chưa có câu trả lời nào'); try { await navigator.clipboard.writeText(t); bao('Đã chép, bạn dán vào khung chat nhé'); } catch { const o = $('#k-ghi'); o.value = t; o.select(); bao('Máy không cho chép tự động. Bạn chép trong ô ghi chú.'); } }
};
document.addEventListener('input', e => { if (e.target.id === 'k-ghi') K.nhap[khoa(dang(nhom))] = e.target.value; });
// Chỗ lưu chung của trang. Có thì Claude đọc được câu trả lời; không có thì chỉ giữ trong máy.
let daDay = 0;
(async () => {
  const c = globalThis.claude?.use ? await Promise.race([claude.use('db').catch(() => null), new Promise(r => setTimeout(r, 60000, null))]) : null; K.db = c;
  if (c) c.collection('duyet').onSnapshot(s => { const co = new Set(s.docs.map(d => d.id)); for (const d of s.docs) K.tl[d.id] = d.data(); cat();
    if (!daDay) { daDay = 1; for (const [id, d] of Object.entries(K.tl)) if (!co.has(id)) c.doc('duyet/' + id).set(d).catch(() => bao('Có câu trả lời chưa gửi lên được')); } // câu trả lời bấm lúc chưa mở được chỗ lưu
    capNhat(); }, () => { K.db = null; capNhat(); });
  else capNhat();
})();
