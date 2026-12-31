// Thần thú theo nhân vật chính: tự tung một chiêu theo nhịp, không chiếm thẻ, không chiếm chỗ của người phụ. Phần tính trận: không vẽ, không âm thanh, không số ngẫu nhiên riêng.
import { THU } from './tran-so-lieu.js';
export function createThu(q, ma) {
  const S = THU[ma]; if (!S) return { tick() {} };
  const { s, W, G, emit, near, cum, hurt, push, cung, chill, alive, free, clamp } = q; let cho = S.dau; s.vet = []; s.luon = null;
  const suc = () => S.k * (1 + THU.moiAi * s.wave), dat = m => alive(m) && !m.under && m.st !== 'come';
  // Đồng bọn gần nhất mà con bị mê hoặc với tới được
  const banGan = (m, xa) => { let b = null, bd = xa; for (const e of s.mobs) { if (e === m || e.me > s.t || e.hid || !dat(e)) continue; const d = Math.hypot(e.x - m.x, e.z - m.z); if (d < bd) bd = d, b = e; } return b; };
  // Con chọn làm mục tiêu. Huyền Vũ chỉ hỗ trợ nên không có trong bảng này: nó ở lại bên nhân vật
  const NHAM = {
    tho: () => cum(S.r, 1)[0], tuoc: () => cum(S.rx, 1)[0], long: () => cum(S.r, 1)[0],
    ho: () => { let b = null; for (const m of s.mobs) if (free(m) && m.z > W.reach && !m.d.boss && (!b || m.hp > b.hp) && banGan(m, S.xa)) b = m; return b || s.mobs.find(m => m.d.boss && free(m)); },
    bach: () => { let b = null, bn = -1; for (const m of s.mobs) { if (!free(m) || m.z < W.reach) continue; const n = (m.d.boss ? 2e9 : m.d.ta ? 1e9 : 0) + m.hp; if (n > bn) bn = n, b = m; } return b; }
  };
  let daBao = false;
  const TUNG = {
    // Vệt mây nằm giữa đám đông nhất: làm chậm và cắn nhẹ
    tho: () => { const m = NHAM.tho(); if (!m) return false; const v = { x: clamp(m.x, -2.4, 2.4), z: m.z + (m.d.boss ? 0 : m.spd), rx: S.r, rz: S.r, t: S.dai, nhip: 0, k: suc() }; s.vet.push(v); emit('thu', { ma, m, x: v.x, z: v.z }); return true; },
    // Khiên cổng, và đẩy lùi quái đang cắn cổng
    rua: () => { if (!s.mobs.some(free)) return false; const m = s.gateMax * S.khien; s.khien = Math.max(s.khien, Math.min(s.gateMax * S.tran, s.khien + m)); emit('thu', { ma, x: 0, z: G }); for (const e of [...s.mobs]) if (dat(e) && e.z > G - S.gan) { hurt(e, suc(), 'thu'); push(e, S.day); if (s.over) return true; } return true; },
    // Mê hoặc con thường hoặc tinh anh nhiều máu nhất mà gần đó có đồng bọn: nó quay sang đuổi đánh đồng bọn, đội mình không nhắm vào nó. Không có con nào như vậy mà có trùm thì trùm bị chậm
    ho: () => { const b = NHAM.ho(); if (!b) return false; if (b.d.boss) { chill(b, S.cham, S.dai); hurt(b, suc() * 2, 'thu'); } else { b.me = s.t + S.dai; b.meN = .25; b.giu = 0; b.kv = 0; } emit('thu', { ma, m: b, x: b.x, z: b.z }); return true; },
    // Vồ trùm trước, rồi tinh anh, rồi con nhiều máu nhất
    bach: () => { const b = NHAM.bach(); if (!b) return false; emit('thu', { ma, m: b, x: b.x, z: b.z }); if (b.d.boss) b.stun = Math.max(b.stun || 0, S.trum); else cung(b, S.choang); near(b.x, b.z, S.r, e => { if (e !== b) hurt(e, suc() * S.phu, 'thu'); }); if (s.over) return true; hurt(b, suc(), 'thu'); return true; },
    // Bay dọc đường, để lại một dải lửa vàng hẹp
    tuoc: () => { const m = NHAM.tuoc(); if (!m) return false; const x = clamp(m.x, -2.6, 2.6); s.vet.push({ x, z: clamp(m.z, W.reach + S.rz, G - S.rz), rx: S.rx, rz: S.rz, t: S.dai, nhip: 0, k: suc() }); emit('thu', { ma, m, x, z: m.z }); return true; },
    // Lượn từ cổng ngược lên, cuốn quái lùi lại, mỗi con chỉ trúng một lần
    long: () => { const m = NHAM.long(); if (!m) return false; s.luon = { x: clamp(m.x, -2.2, 2.2), z: Math.min(G, m.z + 3), xa: S.xa, k: suc(), hit: new Set() }; emit('thu', { ma, m, x: s.luon.x, z: s.luon.z }); return true; }
  };
  return { tick(dt) {
    if (!daBao && cho <= THU.di && NHAM[ma]) { const m = NHAM[ma](); if (m) { daBao = true; emit('thuDi', { ma, m }); } }
    if ((cho -= dt) <= 0) { if (TUNG[ma]()) { cho = S.every; daBao = false; } else cho = .3; if (s.over) return; }
    for (let i = s.vet.length - 1; i >= 0; i--) { const v = s.vet[i], cat = (v.nhip -= dt) <= 0; if (cat) v.nhip += S.nhip; for (const m of [...s.mobs]) { if (!dat(m) || Math.abs(m.x - v.x) > v.rx + m.d.r * .5 || Math.abs(m.z - v.z) > v.rz + m.d.r * .5) continue; if (S.cham) chill(m, S.cham, .2); if (cat) hurt(m, v.k, 'thu'); if (s.over) return; } if ((v.t -= dt) <= 0) s.vet.splice(i, 1); }
    if (ma === 'ho') for (const m of [...s.mobs]) { if (!(m.me > s.t) || !alive(m)) continue; m.meN -= dt;
      const e = banGan(m, S.xa * 1.5); if (!e) { m.me = 0; continue; } // hết đồng bọn để đánh thì tỉnh lại, đội mình đánh nó như thường
      const dx = e.x - m.x, dz = e.z - m.z, d = Math.hypot(dx, dz) || 1, tam = (m.d.r + e.d.r) * .8 + .15;
      if (d > tam) { const v = Math.min(d - tam, S.chay * dt) / d; m.x = clamp(m.x + dx * v, -W.half, W.half); m.z = Math.min(G, m.z + dz * v); }
      if (d < tam + .35 && m.meN <= 0) { m.meN = S.nhip; m.bite = s.t; emit('thuMe', { m, e, x: e.x, z: e.z }); near(e.x, e.z, S.r, q => { if (q !== m) hurt(q, suc(), 'thu'); }); if (s.over) return; } }
    const L = s.luon; if (L) { const d = S.v * dt; L.z -= d; L.xa -= d; near(L.x, L.z, S.r, m => { if (L.hit.has(m.id)) return; L.hit.add(m.id); push(m, S.day); hurt(m, L.k, 'thu'); }); if (L.xa <= 0) s.luon = null; }
  } };
}
