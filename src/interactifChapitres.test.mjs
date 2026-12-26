// node src/interactifChapitres.test.mjs (ou npx vite-node) : chaque question interactive est rangée dans un chapitre existant.
import assert from 'node:assert';
import { CHAPITRES } from './chapitres.js';
import { sousThemesDe } from './sousThemes.js';
import { BANQUE_DIRECT } from './simulations/directBanque.js';
import { QUESTIONS_DOIGT } from './doigtListe.js';
import { ACTIVITES_SIM } from './directModele.js';
import { PARIS } from './pariListe.js';
import { RATTACHEMENTS, PAR_JEU, lieuxDe } from './interactifChapitres.js';

const cles = [...QUESTIONS_DOIGT, ...ACTIVITES_SIM, ...PARIS].map(a => a.cle);
const problemes = [];
for (const cle of cles) {
  const L = lieuxDe(cle);
  if (!L.length) problemes.push(`${cle} : aucun chapitre`);
  for (const { chap, sousTheme, cap } of L) {
    if (!CHAPITRES.some(c => c.id === chap)) { problemes.push(`${cle} : chapitre inconnu ${chap}`); continue; }
    if (!(sousThemesDe(chap) || []).some(s => s.id === sousTheme)) problemes.push(`${cle} : sous-thème inconnu ${chap} ${sousTheme}`);
    const B = BANQUE_DIRECT[chap];
    if (B && !B.capacites.some(c => c[0] === cap)) problemes.push(`${cle} : capacité de banque inconnue ${chap} ${cap}`);
    if (!B && cap) problemes.push(`${cle} : ${chap} n'a pas de banque`);
  }
}
for (const k of Object.keys(RATTACHEMENTS)) if (!cles.some(c => c === k || c === `${k}-doigt`)) problemes.push(`entrée sans activité : ${k}`);
for (const k of Object.keys(PAR_JEU)) if (!cles.some(c => c.startsWith(`${k}-`))) problemes.push(`jeu sans activité : ${k}`);
assert.deepEqual(problemes, []);
console.log(`interactifChapitres : ${cles.length} activités rangées, OK`);
