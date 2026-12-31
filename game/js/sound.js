// Âm thanh: nhạc nền từng cảnh và tiếng kỹ năng. Tệp trong am-thanh/ được dựng bằng mã ở thư mục am-thanh ngoài gốc kho.
// Chỉ lo phần nghe, không đụng vào phần tính trận.
const GOC = 'am-thanh/', dB = v => 10 ** (v / 20);
// vong: độ dài một vòng (giây). Tệp dài hơn một đoạn đuôi vang, vòng sau phát chồng lên đuôi đó nên không nghe chỗ nối.
export const NHAC = { sanh: ['shenxian', 144.4898], tu: ['taohua', 84.375], tran: ['wuxia', 142.9412], trum: ['wuxia3', 92.4444] };
// nhom: nho = tiếng dày đặc, vua = kỹ năng, lon = chiêu cuối và mốc lớn. cach: tối thiểu bao nhiêu giây giữa hai lần.
// ha: hạ nhạc bao nhiêu dB, giu: hạ trong bao lâu. so: có mấy bản khác nhau.
export const TIENG = {
  phan: { nhom: 'nho', cach: .11 }, trung: { nhom: 'nho', cach: .16, so: 5 }, 'chi-mang': { nhom: 'nho', cach: .25 }, 'quai-tan': { nhom: 'nho', cach: .14 }, 'quai-nha': { nhom: 'nho', cach: .2 }, cham: { nhom: 'nho', cach: .04 }, cong: { nhom: 'vua', cach: .2 },
  lien: { nhom: 'vua', cach: .5, ha: 3 }, 'lien-no': { nhom: 'vua', cach: .2 }, loi: { nhom: 'vua', cach: .18, ha: 3 }, suong: { nhom: 'vua', cach: .3, ha: 2 }, 'vo-bang': { nhom: 'vua', cach: .2 }, luan: { nhom: 'vua', cach: .6, ha: 2 }, chung: { nhom: 'vua', cach: 1, ha: 4 },
  chon: { nhom: 'vua', cach: .05 }, 'len-cap': { nhom: 'vua', cach: .3, ha: 3 }, 'dot-moi': { nhom: 'vua', cach: .5, ha: 2 }, 'dap-dat': { nhom: 'vua', cach: .25, ha: 3 }, 'no-lon': { nhom: 'vua', cach: .3, ha: 4 },
  'van-dang': { nhom: 'lon', cach: .5, ha: 6, giu: .8 }, 'van-no': { nhom: 'lon', cach: .5, ha: 9, giu: 1 }, 'lan-dang': { nhom: 'lon', cach: .5, ha: 6, giu: 2.4 }, 'lan-canh': { nhom: 'lon', cach: .08, so: 6 },
  // Sáu nhân vật thêm ở 0.27, dựng bằng am-thanh/tieng_nguoi.py
  'moc-dat': { nhom: 'vua', cach: .15, ha: 2, so: 2 }, 'moc-dau': { nhom: 'nho', cach: .22, so: 3 }, 'moc-vo': { nhom: 'vua', cach: .3, ha: 2 }, 'moc-cuoi': { nhom: 'lon', cach: .5, ha: 5, giu: .6 }, 'moc-to': { nhom: 'lon', cach: .3, ha: 6, giu: .4 },
  muc: { nhom: 'vua', cach: .3, ha: 2, so: 2 }, 'muc-cuoi': { nhom: 'lon', cach: .5, ha: 7, giu: .8 }, gio: { nhom: 'vua', cach: .5, ha: 2 }, 'gio-cuoi': { nhom: 'lon', cach: .5, ha: 6, giu: 2 },
  dan: { nhom: 'vua', cach: .8, ha: 4, giu: .8, so: 3 }, 'dan-cuoi': { nhom: 'lon', cach: .5, ha: 8, giu: 1.8 }, ten: { nhom: 'vua', cach: .15, ha: 1 }, 'ten-trung': { nhom: 'nho', cach: .12 }, 'ten-cuoi': { nhom: 'lon', cach: .5, ha: 6, giu: .4 },
  buom: { nhom: 'vua', cach: .5, ha: 2 }, 'buom-cuoi': { nhom: 'lon', cach: .5, ha: 6, giu: 1 }, 'doc-no': { nhom: 'lon', cach: .3, ha: 6, giu: .4 },
  'thuc-tinh': { nhom: 'lon', cach: .5, ha: 8, giu: 1.2 }, 'bao-don': { nhom: 'lon', cach: .4, ha: 5 }, 'trum-gam': { nhom: 'lon', cach: .8, ha: 7, giu: 1 }, thang: { nhom: 'lon', cach: 1, ha: 12, giu: 2.6 }, thua: { nhom: 'lon', cach: 1, ha: 12, giu: 2.6 }
};
const PHAN = [1, 3, 5, 6], TOI_DA = { nho: 7, vua: 8, lon: 8 };
export const TEN = Object.entries(TIENG).flatMap(([k, c]) => k === 'phan' ? PHAN.map(i => `phan-${i}`) : c.so ? Array.from({ length: c.so }, (_, i) => `${k}-${i + 1}`) : [k]);
// Tên việc trong game đổi sang tên tiếng. Hàm nhận tham số đi kèm và cảnh đang mở.
export const VIEC = {
  shoot: 'phan', hit: 'trung', crit: 'chi-mang', die: 'quai-tan', tower: (_, canh) => canh === 'tran' || canh === 'trum' ? 'quai-nha' : 'chon', tap: 'cham', gate: 'cong', lotus: 'lien', lotusHit: 'lien-no', bolt: 'loi', frost: 'suong', shatter: 'vo-bang', wheel: 'luan', bell: 'chung', hoi: 'lien', khien: 'vo-bang', cuu: 'thuc-tinh',
  mocDat: to => to ? 'moc-to' : 'moc-dat', mocDau: 'moc-dau', mocVo: 'moc-vo', mocCuoi: 'moc-cuoi', muc: 'muc', mucCuoi: 'muc-cuoi', gio: cuoi => cuoi ? 'gio-cuoi' : 'gio', dan: cuoi => cuoi ? 'dan-cuoi' : 'dan',
  ten: cuoi => cuoi ? 'ten-cuoi' : 'ten', tenTrung: 'ten-trung', buom: 'buom', buomCuoi: 'buom-cuoi', docNo: 'doc-no',
  thu: ma => ({ tho: 'gio', rua: 'chung', ho: 'buom', bach: 'dap-dat', tuoc: 'no-lon', long: 'gio' })[ma] || 'gio', // tiếng mượn, chờ tiếng riêng (AT-25)
  ult: who => who === 'lan' ? 'lan-dang' : 'van-dang', ultHit: 'no-lon', petal: 'lan-canh', level: 'len-cap', awaken: 'thuc-tinh', chose: 'chon', wave: 'dot-moi', roar: 'trum-gam', warn: 'bao-don', slam: 'dap-dat', break: 'vo-bang', win: 'thang', lose: 'thua'
};
export const MUC_AM = 70; // mức mặc định của hai thanh âm lượng, 0 tới 100
const doTo = v => (Math.max(0, Math.min(100, v)) / MUC_AM) ** 1.7; // tai nghe theo đường cong, nên kéo nửa thanh thì nghe chừng một nửa

export function createSound() {
  let A, raNhac, haNhac, nghiNhac, raTieng, haNho, canh = 'sanh', ban = null, lanXin = 0, napTieng = false, lucKiem = -9; const kho = new Map(), lan = {}, dang = { nho: 0, vua: 0, lon: 0 }, to = { mus: MUC_AM, sfx: MUC_AM };
  const byte = {}, taiVe = ten => byte[ten] ||= fetch(GOC + ten + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { delete byte[ten]; throw e; });
  const giaiMa = async ten => { const b = await taiVe(ten); delete byte[ten]; return A.decodeAudioData(b); };
  // Nhạc giải mã ở 32 kHz: tệp MP3 vốn chỉ tới 16 kHz, mà bộ nhớ bớt được một phần ba. Máy không cho thì giải mã như thường.
  const giaiNhac = async ten => { const b = await taiVe(ten); delete byte[ten]; const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; try { return await new O(2, 1, 32000).decodeAudioData(b.slice(0)); } catch { return A.decodeAudioData(b); } };
  const len = (g, v, giay = .06) => { const t = A.currentTime, p = g.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + giay); };
  const ha = (g, db, giu, sau) => { const t = A.currentTime, p = g.gain, v = p.value, d = Math.min(v, dB(-db)); p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(d, t + .025); p.setValueAtTime(d, t + .025 + giu); p.linearRampToValueAtTime(1, t + .025 + giu + sau); };

  // ---- Nhạc ----
  function tatNhac(giay) { if (!ban) return; const b = ban; ban = null; clearTimeout(b.hen); len(b.g, 0, giay); b.ds.forEach(s => s.stop(A.currentTime + giay + .05)); }
  async function doiNhac() {
    if (!A || ban?.canh === canh) return; const xin = ++lanXin, muon = canh, [ten, vong] = NHAC[muon]; if (!to.mus) return tatNhac(.2); // tắt nhạc thì khỏi tải
    let b; try { b = await giaiNhac(ten); } catch { return; } if (xin !== lanXin) return;
    tatNhac(muon === 'trum' ? .35 : 1); const g = A.createGain(), me = ban = { canh: muon, g, ds: [], hen: 0 }; g.connect(haNhac);
    const noi = t => { const s = A.createBufferSource(); s.buffer = b; s.connect(g); s.start(t); me.ds.push(s); s.onended = () => me.ds.splice(me.ds.indexOf(s), 1); me.hen = setTimeout(() => ban === me && noi(t + vong), Math.max(50, (t + vong - A.currentTime - 6) * 1000)); };
    noi(A.currentTime + .05); if (muon === 'tran') taiVe(NHAC.trum[0]).catch(() => {}); // tải sẵn nhạc trùm, lúc cần mới giải mã cho đỡ tốn bộ nhớ
  }

  // ---- Tiếng ----
  async function napHet() { if (napTieng) return; napTieng = true; const L = TEN.filter(k => !kho.has(k)); await Promise.all(Array.from({ length: 4 }, async () => { while (L.length) { const k = L.shift(); try { kho.set(k, await giaiMa(k)); } catch { napTieng = false; } } })); }
  function phat(viec, a) {
    if (!A || A.state !== 'running' || !to.sfx) return; const t = A.currentTime; let ten = VIEC[viec]; if (typeof ten === 'function') ten = ten(a, canh);
    if (viec === 'ult' && a !== 'lan') lucKiem = t; if (viec === 'ultHit') { ten = canh === 'tran' || canh === 'trum' ? t - lucKiem < 1.6 ? 'van-no' : 'no-lon' : 'thuc-tinh'; if (ten === 'van-no') lucKiem = -9; } // cú nổ của chiêu cuối khác cú nổ thường
    const c = TIENG[ten]; if (!c || t - (lan[ten] ?? -9) < c.cach || dang[c.nhom] >= TOI_DA[c.nhom]) return;
    let k = ten; if (ten === 'phan') { let q = a >= 6 ? 6 : a >= 5 ? 5 : a >= 3 ? 3 : 1; if (q === 6) { if (t - (lan.chuong ?? -9) < 1.3) q = 5; else lan.chuong = t; } k = 'phan-' + q; } else if (c.so) k = `${ten}-${(viec === 'petal' ? a || 0 : Math.random() * c.so | 0) % c.so + 1}`; // kiếm thức tỉnh: chuông chỉ điểm thưa
    const b = kho.get(k); if (!b) return; lan[ten] = t; const s = A.createBufferSource(); s.buffer = b; s.connect(c.nhom === 'nho' ? haNho : raTieng); if (c.nhom === 'nho') s.playbackRate.value = .97 + Math.random() * .06; dang[c.nhom]++; s.onended = () => dang[c.nhom]--; s.start();
    if (c.ha) ha(haNhac, c.ha, c.giu ?? .25, .45); if (c.nhom !== 'nho') ha(haNho, c.nhom === 'lon' ? 9 : 4, .18, .3);
  }
  return {
    start() { // gọi trong lúc người chơi chạm màn hình, trình duyệt mới cho phát tiếng
      if (A) { if (A.state !== 'running') A.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; A = new AC({ latencyHint: 'interactive' });
      const chan = A.createDynamicsCompressor(); chan.threshold.value = -7; chan.knee.value = 4; chan.ratio.value = 12; chan.attack.value = .002; chan.release.value = .12; chan.connect(A.destination); // chặn đỉnh để loa không vỡ tiếng
      const nut = (v, toi) => { const g = A.createGain(); g.gain.value = v; g.connect(toi); return g; }; raNhac = nut(.8 * doTo(to.mus), chan); nghiNhac = nut(1, raNhac); haNhac = nut(1, nghiNhac); raTieng = nut(doTo(to.sfx), chan); haNho = nut(1, raTieng); A.resume(); napHet(); doiNhac();
    },
    play: phat, canh(c) { if (!NHAC[c] || c === canh) return; canh = c; if (A) { napHet(); doiNhac(); } }, boss(v) { if (canh === 'tran' || canh === 'trum') this.canh(v ? 'trum' : 'tran'); },
    datTo(k, v) { const cu = to[k]; to[k] = v; if (!A) return; if (k === 'sfx') return len(raTieng, doTo(v)); len(raNhac, .8 * doTo(v)); if (!v !== !cu) doiNhacLai(); },
    nghi(v) { if (A) { if (!v) A.resume(); len(nghiNhac, v ? .45 : 1, .3); } }, // tạm dừng trận: nhạc nhỏ lại chứ không tắt, để còn chỉnh được âm lượng
    pause(v) { if (A) v ? A.suspend() : A.resume(); }, get ctx() { return A; }, get dangPhat() { return ban?.canh ?? null; }, get daNap() { return kho.size; }
  };
  function doiNhacLai() { if (to.mus) return doiNhac(); lanXin++; tatNhac(.2); }
}
