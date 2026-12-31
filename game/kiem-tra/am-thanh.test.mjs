// Mọi tiếng game gọi tới đều có tệp, và không có tệp thừa
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NHAC, TIENG, TEN, VIEC } from '../js/sound.js';
const o = p => new URL('../' + p, import.meta.url);

test('tệp âm thanh khớp với bảng trong sound.js', () => {
  assert.deepEqual(fs.readdirSync(o('am-thanh')).sort(), [...Object.values(NHAC).map(q => q[0]), ...TEN].map(k => k + '.mp3').sort());
});

test('mọi việc game phát tiếng đều có tên trong bảng', () => {
  const ma = fs.readdirSync(o('js')).filter(f => f.endsWith('.js') && f !== 'sound.js').map(f => fs.readFileSync(o('js/' + f), 'utf8')).join('\n');
  const goi = [...ma.matchAll(/snd\.play\(([^)]*)\)/g)].flatMap(m => [...m[1].split(',')[0].matchAll(/'(\w+)'/g)].map(x => x[1]));
  assert.ok(goi.length > 20); for (const k of goi) assert.ok(VIEC[k], k);
  for (const v of Object.values(VIEC)) for (const k of typeof v === 'function' ? [v('van', 'tran'), v('lan', 'sanh'), v(false, 'tran')] : [v]) assert.ok(TIENG[k], k);
});
