// Test : chaque pseudo (164 noms), chaque domaine et les icônes de secours ont un pictogramme dessiné (plus d'emoji dans les classements).
//   node src/pictosPseudos.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NOMS, DOMAINES } from './classe.js';
import { ICONES_PSEUDOS, EMOJIS_PSEUDOS } from './pictosPseudos.js';

const norm = e => e.replace(/️/g, '');
const src = readFileSync(new URL('./Pictos.jsx', import.meta.url), 'utf8');

// Pictogrammes de Pictos.jsx (clés de ICONES_BASE) et table EMOJIS (hors fusion avec pictosPseudos)
const base = new Set([...src.slice(src.indexOf('const ICONES_BASE'), src.indexOf('const ICONES =')).matchAll(/^ {2}(\w+): C\(/gm)].map(m => m[1]));
const tableTxt = src.slice(src.indexOf('const EMOJIS = {'), src.indexOf('const normaliser'));
const emojis = new Map([...tableTxt.matchAll(/'([^']+)':\s*'(\w+)'/g)].map(m => [norm(m[1]), m[2]]));
for (const [e, n] of Object.entries(EMOJIS_PSEUDOS)) if (!emojis.has(norm(e))) emojis.set(norm(e), n);          // Pictos.jsx fusionne EMOJIS_PSEUDOS (base prioritaire)
const existe = n => base.has(n) || n in ICONES_PSEUDOS;

const manquants = [], inconnus = [];
const aCouvrir = [...NOMS.map(n => n[2]), ...DOMAINES.map(d => d.icone), '🙂', '❔'];
for (const e of aCouvrir) {
  const n = emojis.get(norm(e));
  if (!n) manquants.push(e); else if (!existe(n)) inconnus.push(`${e} → ${n}`);
}
assert.deepEqual(manquants, [], `emojis sans pictogramme : ${manquants.join(' ')}`);
assert.deepEqual(inconnus, [], `pictogrammes inexistants : ${inconnus.join(' ; ')}`);

// Dessins : aucun contenu vide, balises <g> équilibrées, pas de valeur invalide
for (const [nom, svg] of Object.entries(ICONES_PSEUDOS)) {
  assert.ok(svg.length > 20, `${nom} : dessin vide`);
  assert.equal((svg.match(/<g[ >]/g) || []).length, (svg.match(/<\/g>/g) || []).length, `${nom} : <g> non équilibrées`);
  assert.ok(!/NaN|undefined/.test(svg), `${nom} : valeur invalide`);
}
// Chaque pictogramme dessiné sert à au moins un emoji
const utilises = new Set(Object.values(EMOJIS_PSEUDOS));
const orphelins = Object.keys(ICONES_PSEUDOS).filter(n => !utilises.has(n));
assert.deepEqual(orphelins, [], `pictogrammes jamais utilisés : ${orphelins.join(' ')}`);

console.log(`OK : ${aCouvrir.length} emojis couverts, ${Object.keys(ICONES_PSEUDOS).length} pictogrammes dessinés`);
