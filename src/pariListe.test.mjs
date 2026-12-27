// Chaque pari posé dans une simulation figure dans la liste du pari en direct, avec un énoncé. Lancer : node src/pariListe.test.mjs
import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
const liste = readFileSync(new URL('./pariListe.js', import.meta.url), 'utf8');
const sims = readdirSync(new URL('./simulations/', import.meta.url)).filter(f => f.endsWith('.jsx') && readFileSync(new URL('./simulations/' + f, import.meta.url), 'utf8').includes('<PariDessine'));
for (const f of sims) assert(liste.includes(`import('./simulations/${f.slice(0, -4)}')`), `${f} : pari absent de src/pariListe.js`);
const cles = [...liste.matchAll(/P\('([a-z0-9-]+-pari)'/g)].map(m => m[1]);
assert.equal(cles.filter(c => !/^(therm|tensio|milieux|mouillage|solubilite|matiere|etats|mouvement|circuit|lumiere|fluide|procede|combustion|pression|palet|generateur|son|phy)-/.test(c)).length, sims.length);   // les paris « therm- » et « tensio- » n'ont pas de simulation (pariThermique.js, pariTensio.js)
for (const c of cles) assert(liste.includes(`'${c}': '`), `énoncé manquant : ${c}`);
console.log(`pariListe : OK (${cles.length} paris)`);
