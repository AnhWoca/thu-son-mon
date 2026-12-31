// Công cụ viết số, dựng khối và vẽ biểu đồ. Chữ do người dùng nhập luôn đi qua esc().
export const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const so = (v, k = 0) => v.toLocaleString('vi-VN', { minimumFractionDigits: k, maximumFractionDigits: k }), so0 = v => v.toLocaleString('vi-VN', { maximumFractionDigits: 3 });
export const pt = (v, k = 1) => so(v, k) + '%', gon = v => Math.abs(v) >= 1e9 ? so(v / 1e9, 1) + ' tỷ' : Math.abs(v) >= 1e6 ? so(v / 1e6, 1) + ' triệu' : so(Math.round(v)), tien = v => gon(v) + (Math.abs(v) >= 1e6 ? '' : 'đ');
export const tong = a => a.reduce((x, y) => x + y, 0), tb = a => tong(a) / a.length;
export const docSo = s => { const v = String(s).trim().replace(',', '.'); return v === '' || !/^\d*\.?\d*$/.test(v) ? NaN : +v; }; // nhận cả dấu phẩy thập phân
const TT = ['Ổn', 'Để ý', 'Cần xử lý'];
export const tag = (s, t) => `<span class="tag t${s}">${t || TT[s]}</span>`;
export const doi = (a, b, cu = 'kỳ trước') => b ? `${a >= b ? '▲' : '▼'} ${so(Math.abs(a / b - 1) * 100)}% so với ${cu}` : 'Chưa có kỳ trước';
export const GT = {}; // lời giải thích từng ô, mở khi bấm
const nho = a => { const lo = Math.min(...a), hi = Math.max(...a), k = hi - lo || 1; return `<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M${a.map((v, i) => `${(i / (a.length - 1) * 100).toFixed(1)} ${(21 - (v - lo) / k * 18).toFixed(1)}`).join('L')}" fill="none" stroke="var(--s1)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; };
export const o = (l, v, s, d, nghia, lo, { day, to, tinh } = {}) => { GT[l] = { l, v, s, nghia, lo, tinh }; return `<button class="t${to ? ' w' : ''}" data-a="gt" data-k="${l}"><span class="l">${l}</span><i class="dot d${s}" role="img" aria-label="${TT[s]}"></i><span class="v">${v}</span>${d ? `<span class="d">${d}</span>` : ''}${day ? nho(day) : ''}<span class="ex">${nghia} <b>Lo khi</b> ${lo}</span></button>`; };
export const p = (c, t, h, them = '') => `<section class="p ${c}"><h2><span>${t}</span>${them}</h2>${h}</section>`;
export const rows = (a, max, f = v => so0(v) + '%') => `<div class="rows">${a.map(([t, v, g, hot]) => `<div class="row"><span>${t}</span><em>${f(v)}</em><div class="bar"><i class="${hot ? 'hot' : ''}" style="width:${Math.min(100, v / max * 100)}%"></i></div>${g ? `<small>${g}</small>` : ''}</div>`).join('')}</div>`;
export const bang = (th, tr, sc = 1) => `<div class="${sc ? 'sc' : ''}"><table><thead><tr>${th.map((t, i) => `<th${t[0] === '#' ? ' class="n"' : ''}>${t.replace('#', '')}</th>`).join('')}</tr></thead><tbody>${tr.map(r => `<tr>${r.map((c, i) => `<td${th[i][0] === '#' ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

let CH = [];
export const xoaBieu = () => { CH = []; };
export function bieu(id, ss, from, { f = so, kieu = 'duong', lab, lo } = {}) {
  CH.push({ id, ss, from, f, kieu }); const n = ss[0].a.length;
  return `<div>${ss.length > 1 ? `<div class="key">${ss.map(s => `<span><i style="background:var(${s.c})"></i>${s.t}</span>`).join('')}</div>` : ''}<svg class="ch${lo ? ' lo' : ''}" id="${id}" role="img" tabindex="0" aria-label="${lab}. Phím trái phải để xem từng ngày."></svg><details><summary>Xem dạng bảng</summary><div class="box">${bang(['Ngày', ...ss.map(s => '#' + s.t)], Array.from({ length: n }, (_, i) => n - 1 - i).map(i => [from + i + 1, ...ss.map(s => f(s.a[i]))]), 0)}</div></details></div>`;
}
function veMot(c) {
  const e = document.getElementById(c.id); if (!e || !e.clientWidth) return; const W = e.clientWidth, H = e.clientHeight, n = c.ss[0].a.length, R = W - 5, T = 10, B = H - 20;
  const mxv = Math.max(...(c.kieu === 'cot' ? c.ss[0].a.map((_, i) => tong(c.ss.map(s => s.a[i]))) : c.ss.flatMap(s => s.a))), raw = mxv / 3 || 1, q = 10 ** Math.floor(Math.log10(raw)), st = [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].map(x => x * q).find(x => x * 3 >= mxv * .999), mx = st * 3;
  const L = Math.max(...[1, 2, 3].map(k => c.f(st * k).length)) * 8 + 10, y = v => B - v / mx * (B - T), bw = (R - L) / n, x = i => c.kieu === 'cot' ? L + bw * (i + .5) : L + 4 + (R - L - 8) * i / (n - 1);
  let h = ''; for (let k = 0; k < 4; k++) h += `<path d="M${L} ${y(st * k)}H${R}" stroke="var(--line)"/>` + (k ? `<text x="${L - 7}" y="${y(st * k) + 4}" text-anchor="end">${c.f(st * k)}</text>` : '');
  if (c.kieu === 'cot') { const g = n > 40 ? 1 : 2; for (let i = 0; i < n; i++) { let b = 0; c.ss.forEach((s, j) => { const y0 = y(b), y1 = y(b += s.a[i]), w = Math.max(1, Math.min(bw - g, 22)), last = j === c.ss.length - 1; h += `<rect x="${x(i) - w / 2}" width="${w}" y="${y1}" height="${Math.max(1, y0 - y1 - (j ? 2 : 0))}" rx="${last ? Math.min(3, w / 4) : 0}" fill="var(${s.c})"/>`; }); } }
  else c.ss.forEach(s => { h += `<path d="M${s.a.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}" fill="none" stroke="var(${s.c})" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(n - 1)}" cy="${y(s.a[n - 1])}" r="4" fill="var(${s.c})" stroke="var(--sf)" stroke-width="2"/>`; });
  e.innerHTML = h + `<text x="${L}" y="${H - 5}">Ngày ${c.from + 1}</text><text x="${R}" y="${H - 5}" text-anchor="end">Hôm nay</text><path class="cr" stroke="var(--mut)" visibility="hidden"/>`;
  let cur = n - 1; const cr = e.querySelector('.cr'), hide = () => { cr.setAttribute('visibility', 'hidden'); chi(); };
  const show = i => { cur = Math.max(0, Math.min(n - 1, i)); cr.setAttribute('d', `M${x(cur)} ${T}V${B}`); cr.setAttribute('visibility', 'visible'); const r = e.getBoundingClientRect(); chi(`<b>Ngày ${c.from + cur + 1}</b>` + c.ss.map(s => `${c.ss.length > 1 ? s.t + ': ' : ''}${c.f(s.a[cur])}`).join('<br>'), r.left + x(cur), r.top); };
  e.onpointermove = e.onpointerdown = v => show(Math.round((v.clientX - e.getBoundingClientRect().left - x(0)) / ((x(n - 1) - x(0)) / (n - 1))));
  e.onpointerleave = e.onblur = hide; e.onkeydown = v => { const k = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (k) { v.preventDefault(); show(cur + k); } };
}
export const veBieu = () => CH.forEach(veMot);
export function chi(h, x, y) { const t = $('#tip'); if (!h) { t.style.opacity = 0; return; } t.innerHTML = h; t.style.opacity = 1; const w = t.offsetWidth; t.style.left = Math.max(6, Math.min(innerWidth - w - 6, x - w / 2)) + 'px'; t.style.top = Math.max(6, y - t.offsetHeight + 14) + 'px'; }
let hen; export const bao = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(hen); hen = setTimeout(() => e.classList.remove('on'), 3200); };
export const hop = h => { const d = $('#dlg'); d.innerHTML = `<div>${h}</div>`; d.querySelector('h2')?.setAttribute('id', 'dlg-t'); if (!d.open) d.showModal(); }, dong = () => $('#dlg').close();
