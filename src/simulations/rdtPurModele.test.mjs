import * as M from './rdtPurModele.js';
import assert from 'node:assert';
const b = M.bilan(12, 9); assert.equal(b.lim, 'B'); assert.ok(Math.abs(b.mth - 11.25) < 1e-9);
const c = M.cascade(12, 9); assert.ok(Math.abs(c.R - 0.92 * 0.96 * 0.88 * 0.96) < 1e-12); assert.ok(c.m[4] < c.m[3]);
for (let i = 0; i < 3000; i++) { const d = M.tirageRendement(); assert.equal(new Set(d.options).size, 4); assert.ok(d.options.includes(d.bonne)); assert.ok(d.bonne > 0 && d.bonne < 100); }
console.log('rdtPurModele : OK');
