// Tranh nền vẽ tay cho sảnh và phòng tu luyện. Màn nào không có tranh thì vẫn là bầu trời với mây trôi.
// y: điểm nhân vật đứng hoặc ngồi trong tranh (phần chiều cao tính từ trên), được đặt trùng với dưới chân nhân vật trên màn hình
import * as THREE from 'three';
import { NEN } from './so-lieu.js';
export function createNen(scene, troi) {
  const kho = {}, tai = new THREE.TextureLoader();
  return {
    // chan: chỗ chân nhân vật trên màn hình, phần chiều cao tính từ trên
    update(mode, W, H, chan) {
      const N = NEN[mode], T = N && (kho[N.tranh] ||= (() => { const t = tai.load(N.tranh, () => { t.san = true; }); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; })());
      const co = !!T?.san; troi.visible = !co; scene.background = co ? T : null; if (!co) return;
      // Phủ kín màn hình, đủ lớn để dời được tới chỗ đứng mà không hở mép trên hay mép dưới
      const a = T.image.width / T.image.height, can = Math.max(chan / N.y, (1 - chan) / (1 - N.y)), h = Math.max(can, W / H / a), rong = h * a * H / W;
      T.repeat.set(1 / rong, 1 / h); T.offset.set((1 - 1 / rong) / 2, 1 - N.y - (1 - chan) / h); T.updateMatrix();
    }
  };
}
