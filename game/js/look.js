// Thiết kế từng nhân vật: màu, hoạ tiết, khuôn mặt, phi kiếm. Thêm nhân vật mới thì thêm một mục ở đây.
// Số đo khuôn mặt (mm, gốc ở cằm). rows: [cao, nửa bề rộng]. pic = vị trí ngũ quan theo ảnh mẫu; thanh 'lay' kéo dần từ đó (33) sang số đo (100).
const HM = { h: 360, depth: 142, rows: [[0, 0], [15, 39], [40, 78], [70, 107], [110, 134], [150, 148], [190, 153], [230, 155], [270, 143], [310, 112], [340, 65], [360, 0]], eye: [57.5, 155], nose: 100, mouth: 64, ear: 133, pic: { eye: [.17, .272], nose: .185, mouth: .11, ear: .225 } };
const HF = { h: 350, depth: 142, rows: [[0, 0], [15, 31], [40, 68], [70, 97], [105, 132], [145, 150], [185, 156], [225, 157], [265, 143], [300, 110], [330, 61], [350, 0]], eye: [60, 151], nose: 98, mouth: 61, ear: 130, pic: { eye: [.184, .272], nose: .185, mouth: .11, ear: .225 } };
// Bảng chỉnh mặt: [mã mục, góc nhìn, [khoá, …]], nhãn nằm ở chu/. Thêm thanh mới thì thêm vào đây, 50 luôn là "không đổi".
export const FACE_UI = [
  ['da', -.3, []],
  ['dau', -.25, ['headS', 'headH', 'faceW', 'flat', 'lowZ', 'lay']],
  ['tran', -.75, ['fore', 'high', 'foreB', 'foreS', 'temple', 'ridge']],
  ['ma', -.45, ['bone', 'boneY', 'cheek', 'cheekY', 'hollow', 'blush']],
  ['ham', -.5, ['jawW', 'square', 'jawY', 'jowl']],
  ['cam', -1.1, ['jaw', 'point', 'chin', 'long', 'dent', 'cleft']],
  ['mui', -1.1, ['nose', 'bridge', 'root', 'noseW', 'noseUp', 'noseY']],
  ['mieng', -.4, ['mouth', 'mouthW', 'lipT', 'cupid', 'smile', 'philt', 'mouthY']],
  ['kieu', -.12, []],
  ['mat', -.12, ['eye', 'eyeH', 'gap', 'tilt', 'sharp', 'inn', 'eyeY', 'socket']],
  ['mi', -.12, ['iris', 'pupil', 'spark', 'lid', 'fold', 'lowLid', 'bag', 'lash']],
  ['may', -.12, ['browY', 'browT', 'browA', 'browD', 'browL', 'browG']],
  ['tai', -.95, ['earS', 'earO', 'earY']]
];
export const FACE0 = { ...Object.fromEntries(FACE_UI.flatMap(t => t[2]).map(k => [k, 50])), earP: 50, style: 'hanh', hue: 'goc' };
// Hai bộ số do chủ dự án tự chỉnh (27/12): PICK cho nam, NU cho nữ chính và mọi nhân vật phụ nữ. Thanh không ghi ở đây là 50. sets.goc là bộ mặc định.
const PICK = { fore: 2, high: 38, bone: -1, cheek: 10, jawW: 48, square: 56, jaw: 86, point: 50, chin: 90, long: 26, mouth: 64, nose: 64, lay: 50, eye: 0, gap: 30, tilt: 48, sharp: 39, iris: 44, pupil: 69, lid: 36, lash: 66, style: 'phuong', hue: 'ngoc' };
const NU = { headS: 4, headH: 8, faceW: 12, flat: 40, lowZ: 53, lay: 66, fore: -9, high: 47, foreB: 18, foreS: 57, temple: 80, ridge: 65, bone: -50, boneY: 104, cheek: 150, hollow: 26, blush: 38, jawW: 75, square: 66, jawY: 56, jowl: 83, jaw: 86, chin: 90, long: 26, nose: 90, bridge: 58, root: 52, noseW: 44, noseY: 66, mouth: 58, mouthW: 63, lipT: 46, smile: 59, philt: 64, eye: 4, gap: 30, tilt: 48, sharp: 39, iris: 44, pupil: 69, lid: 36, lash: 66, browY: 28, browT: 43, browA: 64, style: 'tu', hue: 'tim' };
export const LOOKS = {
  van: { id: 'van', sets: { goc: PICK }, girl: false, face: HM, skin: '#fbdfcf', brow: '#302a31', lip: ['#d69991', '#ad716b', .5], blush: ['232,160,153', .16], hair: '#4b454d', hairTip: '#5b545e', iris: ['#3a293c', '#65504a', '#a58670'],
    main: '#46454f', mid: '#44555d', hem: '#4b8488', lining: '#43797d', trim: '#d8d3cb', inner: '#ece5dd', innerLow: '#cfc6bf', belt: '#2f2e36', sash: '#2f7f74', boot: '#2a2a31', sole: '#cfc3b2', thread: ['#e6e2da', '#77787f'], tassel: '#58b3a4',
    gem: '#3fc588', gemE: '#0a5c36', metal: '#cfc5b8', metalE: '#6f665b', sword: { grip: '#264049', face: ['#0f5e47', '#35a27a', '#9fe0be'], qi: '#9fe6d8' } },
  lan: { id: 'lan', sets: { goc: NU }, girl: true, face: HF, skin: '#ffe6d8', brow: '#3d303d', lip: ['#ea9fad', '#ca7888', .85], blush: ['244,163,181', .34], hair: '#4a424b', hairTip: '#5b515d', iris: ['#3a293c', '#9474b8', '#cdb2f2'],
    main: '#d3c8e8', mid: '#cdbfe6', hem: '#bfaee0', lining: '#fcf4ee', trim: '#f3e3cf', inner: '#f5ecdf', innerLow: '#e8dccd', belt: '#a9b9ec', sash: '#8fa8e6', boot: '#e6dcf0', sole: '#c9b6a0', thread: ['#fff4dd', '#c79f66'], tassel: '#a9c0f2',
    gem: '#6fd3ae', gemE: '#0d6b50', metal: '#e0c9a4', metalE: '#8a6a3c', sword: { grip: '#5b4a94', face: ['#4a3a94', '#8570cf', '#d3c6f7'], qi: '#d2c1fa' } }
};
// bay: màu lưỡi lúc bắn ra, màu lõi vệt sáng và loại hạt rơi theo (0 đốm lửa, 1 lá, 2 mảnh băng); màu ngoài của vệt vẫn theo cấp kỹ năng.
// Hình dáng phi kiếm theo mã trong KIEM (tran-so-lieu.js). dang: dáng lưỡi, áp cho cả kiếm cưỡi, kiếm bay quanh người và kiếm bắn ra. 'goc' là kiếm riêng của từng nhân vật.
export const KIEM_HINH = {
  lieu: { bay: { luoi: '#5cb82e', sang: '#dcff9a', hat: 1 }, dang: 'lieu', grip: '#2f5a3a', face: ['#3f8f3a', '#8fd05a', '#e6ffb0'], qi: '#c9f59a', blade: '#dfe8d2', metal: '#d9c46a', metalE: '#7a6420', gem: '#ff9d3c', gemE: '#7a3a00' },
  ham: { bay: { luoi: '#2f8df5', sang: '#d9f3ff', hat: 2 }, dang: 'bang', grip: '#23406e', face: ['#2f78d0', '#8fd4ff', '#ffffff'], qi: '#bfeaff', blade: '#cfeaff', metal: '#a9c3da', metalE: '#4a6a8a', gem: '#5fd0ff', gemE: '#0f5a9a' },
  kimo: { bay: { luoi: '#ff7a00', sang: '#ffe27a', hat: 0 }, dang: 'lua', grip: '#5a2a1a', face: ['#a8420c', '#f08a14', '#ffe9a0'], qi: '#ffd98a', blade: '#ffcf5a', metal: '#e8a52e', metalE: '#8a5410', gem: '#fff0a8', gemE: '#c98a10' },
  tinh: { bay: { luoi: '#6a5cff', sang: '#fff3c0', hat: 0 }, dang: 'sao', grip: '#1a1f4a', face: ['#2a2f8a', '#7a7dff', '#fff6d8'], qi: '#c9c6ff', blade: '#b9bdf5', metal: '#f2d27a', metalE: '#7a5a14', gem: '#ffffff', gemE: '#8a86ff' }
};
// Dáng lưỡi tại độ cao y (0 ở đốc, 1 ở mũi): [bề rộng so với kiếm gốc, độ lệch ngang]
export const DANG_KIEM = {
  goc: () => [1, 0], lieu: y => [.72 + .3 * Math.sin(Math.PI * Math.min(1, y * 1.05)), .3 * y * y * (1.35 - y) - .02 * y],
  bang: y => [y < .16 ? 1 + y * 4.4 : y < .2 ? 1.7 - (y - .16) * 14 : 1.14 + .62 * Math.sin(Math.PI * Math.min(1, (y - .2) / .95)), 0],
  lua: y => [1.3 + .75 * Math.pow((y * 5) % 1, 1.6) * (1 - y * .45) + (y < .12 ? .5 : 0), 0],
  sao: y => [1.05 + (y < .3 ? 1.5 * Math.max(0, 1 - Math.abs(y - .15) / .11) : y > .62 ? .75 * Math.max(0, 1 - Math.abs(y - .72) / .09) : 0), 0]
};
