// Khung thẻ bí kíp theo cấp: xám, xanh, tím, vàng, đỏ, thức tỉnh, và khung ngọc (7) cho thẻ dùng ngay. Lấy khung vàng trong index.html làm mẫu rồi thay màu.
const GOLD = ['#fff2a8', '#f5b41c', '#ffe27a', '#c97c0c', '#ffd93b', '#f09a08', '#fffbd0', '#ffe24a', '#8a5209', '#b56a08', '#e8a51a', '#fffbe8', '#f4e4b4'];
const TINT = [
  ['#f6f8fa', '#97a1ae', '#dfe5ec', '#5a6470', '#c6ced8', '#7d8895', '#ffffff', '#e2e9f1', '#3d4550', '#5b6470', '#8b96a3', '#fbfaf5', '#dcdcd6'],
  ['#dbeeff', '#2f7ff0', '#9fd0ff', '#164fae', '#6ab8ff', '#1b60d8', '#ecf8ff', '#9ad6ff', '#0d3a86', '#1a52ad', '#3f8cf2', '#fbfcf6', '#d6e5f2'],
  ['#f2e0ff', '#9a4bf0', '#dab2ff', '#5a1ea6', '#c68cff', '#7629d4', '#fcf0ff', '#e2b4ff', '#3f1278', '#5c20a5', '#a05cf0', '#fdf9f8', '#e6d6f0'],
  GOLD,
  ['#ffdccb', '#e5322a', '#ffa08a', '#90110e', '#ff7256', '#c81a1a', '#fff2dc', '#ffb894', '#5e0808', '#86100f', '#e8483c', '#fff9ee', '#f6d6c0'],
  ['#fffbe0', '#ffc23a', '#fff6bc', '#b06a08', '#4a38b8', '#120d2c', '#fff2b0', '#8f6bff', '#171233', '#ffd76a', '#ffcf5a', '#fffaf0', '#dccdf6'],
  ['#e2fff2', '#2fae86', '#a6eecf', '#0d6a50', '#6fe0b6', '#188a68', '#f2fff9', '#b0ffdc', '#0a4a38', '#148060', '#3fc89a', '#fbfdf4', '#d4ecdc']
];
// Thẻ thức tỉnh: viền và đầu thẻ bảy sắc cầu vồng chạy vòng quanh, thân thẻ ánh xà cừ
const CAU = ['#ff4d6a', '#ff9a2e', '#ffe14a', '#4be38a', '#35d0ff', '#5b7bff', '#c65cff'], moc = (M, mo = 1) => [...M, M[0]].map((c, i) => `<stop offset="${(i / M.length).toFixed(3)}" stop-color="${c}" stop-opacity="${mo}"/>`).join('');
const chay = (id, M, x2, y2, giay) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${x2}" y2="${y2}" spreadMethod="repeat">${moc(M)}<animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="${x2} ${y2}" dur="${giay}s" repeatCount="indefinite"/></linearGradient>`;
const cauVong = s => { for (const [k, moi] of [['kv', chay('kv6', CAU, 90, 170, 2.4)], ['kd', chay('kd6', ['#e23a78', '#f0762a', '#e0a91c', '#25b06c', '#1f9be0', '#4d55dc', '#9a3fdc'], 110, 60, 5)], ['kt', chay('kt6', ['#fff0f4', '#fff6e6', '#fffde8', '#effff4', '#ecfaff', '#f0f2ff', '#fbf0ff'], 60, 220, 6)]]) s = s.replace(new RegExp(`<(linear|radial)Gradient id="${k}6"[\\s\\S]*?</\\1Gradient>`), moi); return s; };
export function frames() {
  if (document.getElementById('khung-1')) return; const defs = document.getElementById('khung-the').parentNode, src = defs.innerHTML;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute';
  svg.innerHTML = cauVong('<defs>' + TINT.map((c, i) => src.replace(/#[0-9a-f]{6}/g, h => { const j = GOLD.indexOf(h); return j < 0 ? h : c[j]; }).replace(/khung-the/g, 'khung-' + (i + 1)).replace(/(id="|#)(k[a-z])(?=["\)])/g, `$1$2${i + 1}`)).join('') + '</defs>'); document.body.append(svg);
}
