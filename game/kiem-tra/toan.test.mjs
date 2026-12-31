import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../js/toan.js';
const gan = (a, b, x) => assert.ok(Math.abs(a - b) <= 4e-16 * Math.max(1, Math.abs(b)), `tại ${x}: ${a} khác ${b}`);
test('sin, cos đúng tới chữ số cuối trong khoảng một trận dùng', () => { for (let i = -50000; i < 50000; i++) { const x = i * .0217; gan(T.sin(x), Math.sin(x), x); gan(T.cos(x), Math.cos(x), x); } });
test('exp đúng tới chữ số cuối', () => { for (let i = -20000; i < 4000; i++) { const x = i * .0011; gan(T.exp(x), Math.exp(x), x); } assert.equal(T.exp(0), 1); });
test('hypot và luỹ thừa', () => { for (let i = 0; i < 20000; i++) { const x = i * .013 - 90, y = 31 - i * .007; gan(T.hypot(x, y), Math.hypot(x, y), x); } assert.equal(T.luyThua(1.5, 3), 3.375); assert.equal(T.luyThua(.8, 0), 1); });
