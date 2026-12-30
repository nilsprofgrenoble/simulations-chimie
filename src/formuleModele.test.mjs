import assert from 'node:assert/strict';
import * as M from './formuleModele.js';
import { CHAPITRES } from './chapitres.js';
import { SPECS } from './simulations/isolerChapitres.js';

// valeur numérique d'une expression
const val = (e, v) => e.reduce((s, t) => s + t.s * t.num.reduce((a, f) => a * valF(f, v), 1) / t.den.reduce((a, f) => a * valF(f, v), 1), 0);
const valF = (f, v) => (f.v !== undefined ? v[f.v] ** f.p : f.n !== undefined ? (f.n === 'π' ? Math.PI : Number(f.n.replace(',', '.'))) : f.g ? val(f.g, v) : Math.sqrt(val(f.r, v)));
const cibles = S => S.flatMap((t, ti) => [
  ...t.num.map((f, i) => ({ t: ti, lieu: 'num', i })), ...t.den.map((f, i) => ({ t: ti, lieu: 'den', i })),
  { t: ti, lieu: 'exp', i: 0 }, { t: ti, lieu: 'signe', i: 0 }]);
const possible = (etat, c) => {
  const t = etat[etat.cote][c.t];
  if (c.lieu === 'exp') return t.num.some(f => f.v === etat.x && f.p === 2);
  if (c.lieu === 'signe') return t.s < 0 && etat[etat.cote].length === 1;
  return true;
};

// cherche une suite de gestes permis qui isole l'inconnue, et vérifie à chaque pas que l'égalité reste vraie
function resoudre(etat, v, vus = 0) {
  if (M.fini(etat)) return true;
  assert.ok(vus < 14, `trop de gestes : ${M.texte(etat.g)} = ${M.texte(etat.d)}`);
  for (const c of cibles(etat[etat.cote]).filter(c => possible(etat, c))) {
    const r = M.toucher(etat, c);
    if (!r.ok) { assert.ok(r.dit.length > 10); continue; }
    const a = val(r.etat.g, v), b = val(r.etat.d, v);
    assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)), `égalité fausse après « ${r.dit} » : ${M.texte(r.etat.g)} = ${M.texte(r.etat.d)}`);
    const ligne = M.ecriture(etat, c, r.op);                                   // la ligne « sur la copie » reste juste
    const g = val(ligne.g, v), d = val(ligne.d, v);
    assert.ok(Math.abs(g - d) <= 1e-9 * Math.max(1, Math.abs(g)), `ligne « sur la copie » fausse après « ${r.dit} »`);
    return resoudre(r.etat, v, vus + 1);
  }
  return false;
}

const toutes = [...new Set([...Object.values(SPECS).flat().map(s => s.split('|')[0].trim()), ...Object.values(M.EN_PLUS).flat()])];
let n = 0;
for (const s of toutes) {
  const rel = M.lireRelation(s);
  for (const x of M.inconnues(rel)) {
    const v = {};
    let k = 2; for (const y of M.inconnues(rel)) v[y] = (k += 1.37);
    v.θ_f = 90; v.θ_i = 20;
    const [premier, ...autres] = rel.g[0].num;
    for (const f of autres) v[f.v] ??= (k += 1.37);
    v[premier.v] = val(rel.d, v) / autres.reduce((a, f) => a * v[f.v] ** f.p, 1);
    assert.ok(resoudre(M.debut(rel, x), v), `pas isolable : ${x} dans ${s}`);
    n++;
  }
}

// toutes les fonctions que le dessin appelle existent (une absente casserait chaque geste)
const dessin = (await import('node:fs')).readFileSync(new URL('./FormulePliee.jsx', import.meta.url), 'utf8');
for (const [, f] of dessin.matchAll(/\bM\.(\w+)/g)) assert.ok(M[f] !== undefined, `M.${f} manque dans formuleModele.js`);

// quelques gestes précis
const essai = (s, x, c) => M.toucher(M.debut(M.lireRelation(s), x), c);
assert.equal(essai('p_B = p_A + ρ·g·h', 'h', { t: 1, lieu: 'num', i: 0 }).ok, false);        // ρ avant p_A : refusé
assert.equal(essai('p_B = p_A + ρ·g·h', 'h', { t: 0, lieu: 'num', i: 0 }).dit, 'On soustrait p_A des deux côtés.');
assert.equal(essai('E = k·x²/2', 'x', { t: 0, lieu: 'exp', i: 0 }).ok, false);                 // racine avant de diviser : refusée
assert.equal(essai('Q = m·c·(θ_f − θ_i)', 'θ_f', { t: 0, lieu: 'num', i: 0, dans: true }).ok, false);
assert.equal(essai('Φ = Δθ/R_th', 'R_th', { t: 0, lieu: 'den', i: 0 }).etat.cote, 'g');       // l'inconnue monte et change de côté
for (const id of Object.keys(M.EN_PLUS)) assert.ok(CHAPITRES.some(c => c.id === id), `chapitre inconnu : ${id}`);
assert.equal(M.lireRelation('c = m/(M·V)').d[0].den.length, 2);
assert.ok(M.lireRelation('ρ = (m_2 − m_1)/V').d[0].num[0].g);
console.log(`formuleModele : ${toutes.length} relations, ${n} inconnues isolées, égalité vérifiée à chaque geste`);
