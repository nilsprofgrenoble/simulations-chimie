import { LCD_ANA, LCD_VAL, LCD_SAPP } from './lcdExos.js';
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); process.exit(1); } };
for (const e of LCD_ANA) {
  ok(e.options.filter(o => o[1]).length === 1, e.id + ' une seule bonne option'); ok(new Set(e.options.map(o => o[0])).size === e.options.length, e.id + ' options distinctes');
  ok(e.options.find(o => o[1])[0].length < Math.max(...e.options.map(o => o[0].length)), e.id + ' la bonne option n’est pas la plus longue');
}
console.log('positions des bonnes réponses ANA :', LCD_ANA.map(e => e.options.findIndex(o => o[1])).join(','));
for (const e of LCD_VAL) { ok(e.options.filter(o => o[1]).length === 1, e.id + ' VAL une bonne'); ok(typeof e.plausible === 'boolean' && e.verdict[0][1] === e.plausible, e.id + ' verdict cohérent avec plausible'); ok(e.options.find(o => o[1])[0].length < Math.max(...e.options.map(o => o[0].length)), e.id + ' bonne VAL pas la plus longue'); }
console.log('positions VAL :', LCD_VAL.map(e => e.options.findIndex(o => o[1])).join(','));
for (const e of LCD_SAPP) for (let i = 0; i < 400; i++) { const p = e.gen(); for (const q of [0, 1]) { const b = e.build(p, q); ok(b.solution.val > 0 && Number.isFinite(b.solution.val), e.id + ' valeur > 0'); for (const k of b.utiles) ok(b.tokens[k], e.id + ' jeton utile ' + k); ok(b.texte.filter(t => t && t.t).every(t => b.tokens[t.t]), e.id + ' jetons définis'); ok(Object.keys(b.tokens).filter(k => !b.utiles.includes(k)).every(k => b.raisons[k]), e.id + ' raison pour chaque jeton inutile (' + k0(b) + ')'); if (b.solution.u === '°') ok(b.solution.val < 90, e.id + ' angle < 90°'); } }
function k0(b) { return Object.keys(b.tokens).join(','); }
console.log(`lcdExos OK (${n} vérifications)`);
