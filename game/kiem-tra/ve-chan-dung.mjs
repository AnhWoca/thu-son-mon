// Vẽ tranh/chan-dung/{van,lan}.webp cho đoạn đối thoại, chụp từ chính nhân vật trong game với bộ đồ gốc, quay mặt sang trái.
// Chạy lại khi mẫu nhân vật đổi. Dùng: PLAYWRIGHT=... node kiem-tra/ve-chan-dung.mjs
import fs from 'node:fs'; import { GAME, moMayChu, playwright } from './may-chu.mjs';
const s = await moMayChu({}), b = await playwright().chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const id of ['van', 'lan']) {
  const p = await b.newPage({ viewport: { width: 412, height: 743 } }); await p.route('**/fonts.g*/**', r => r.abort()); await p.goto(s.url + '/'); await p.waitForFunction('window.app?.home', null, { timeout: 60000 });
  await p.evaluate(() => { app.run = false; }); await p.evaluate(id => document.querySelector(`[data-who=${id}]`).click(), id); await p.waitForTimeout(4000);
  await p.evaluate(() => app.vaoMan(app.game.man[0])); await p.waitForFunction('app.battle?.nguoi', null, { timeout: 60000 });
  const anh = await p.evaluate(id => { if (app.battle.H.id !== id || !app.battle.H.h.moi) throw new Error('chưa đúng nhân vật ' + id); return app.battle.chanDung(-1).toDataURL('image/webp', .9); }, id);
  fs.writeFileSync(`${GAME}/tranh/chan-dung/${id}.webp`, Buffer.from(anh.split(',')[1], 'base64')); await p.close(); console.log('đã vẽ', id);
}
await b.close(); s.dong();
