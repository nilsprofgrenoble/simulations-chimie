// Tests du modèle de la simulation 438 : node src/simulations/structPolyModele.test.mjs
import assert from 'node:assert/strict';
import { MATERIAUX, LISTE, etatChauffe, etirer, solvant, tirageFamille, tirageCahier, CAHIERS, FAMILLES, mulberry32, T_MIN, T_MAX } from './structPolyModele.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const { ps, cao, epo } = MATERIAUX;
// chauffage : seul le thermoplastique s'écoule ; les réseaux se dégradent sans fondre
ok(etatChauffe(ps, 20).cle === 'rigide' && etatChauffe(ps, 130).cle === 'souple' && etatChauffe(ps, 200).cle === 'fluide', 'PS : rigide, souple, fluide');
ok(etatChauffe(cao, 20).cle === 'elastique' && etatChauffe(cao, 250).cle === 'degrade', 'caoutchouc : élastique puis dégradé');
ok(etatChauffe(epo, 20).cle === 'rigide' && etatChauffe(epo, 200).cle === 'elastique' && etatChauffe(epo, T_MAX).cle === 'degrade', 'époxy : rigide, ne fond pas, se dégrade');
for (const id of LISTE) for (let T = T_MIN; T <= T_MAX; T += 2) { const e = etatChauffe(MATERIAUX[id], T); ok(id === 'ps' || e.cle !== 'fluide', `${id} ne coule jamais s’il est réticulé`); }
// étirement
ok(etirer(cao, 20, 2.5).rompu === false && Math.abs(etirer(cao, 20, 2.5).residuel - 1) < 1e-12, 'élastomère : grand allongement réversible');
ok(etirer(epo, 20, 1.2).rompu === true && etirer(ps, 20, 1.2).rompu === true, 'vitreux : rupture fragile');
ok(etirer(ps, 130, 1.8).rompu === false && etirer(ps, 130, 1.8).residuel > 1.5, 'PS au-dessus de Tg : déformation permanente');
ok(etirer(epo, 200, 1.1).rompu === false && etirer(epo, 200, 1.1).residuel === 1 && etirer(epo, 200, 1.5).rompu === true, 'époxy au-dessus de Tg : peu déformable, revient');
for (const id of LISTE) for (let T = 20; T <= 280; T += 20) for (let s = 1; s <= 3; s += 0.1) { const r = etirer(MATERIAUX[id], T, s); ok(r.residuel >= 1 && r.residuel <= r.sEff + 1e-12 && Number.isFinite(r.residuel), 'résiduel borné'); }
// solvant
ok(solvant(ps, 1).dissous > 0.99 && solvant(cao, 1).dissous === 0 && solvant(epo, 1).dissous === 0, 'seul le linéaire se dissout');
ok(Math.abs(solvant(cao, 1).gonfle - cao.gonfleMax) < 1e-9 && solvant(epo, 1).gonfle < 1.05 && solvant(cao, 1).gonfle > solvant(epo, 1).gonfle, 'réseau lâche gonfle plus que réseau dense');
for (const id of LISTE) { let prev = 0; for (let u = 0; u <= 1; u += 0.02) { const s = solvant(MATERIAUX[id], u); ok(s.gonfle >= 1 - 1e-12 && s.dissous >= prev - 1e-12, 'monotone'); prev = s.dissous; } }
// défis
const r = mulberry32(438); const vus = new Set(), vc = new Set();
for (let i = 0; i < 2000; i++) { const d = tirageFamille(r); ok(FAMILLES.includes(d.vrai), 'famille'); vus.add(d.vrai); const c = tirageCahier(r); ok(FAMILLES.includes(c.vrai), 'cahier'); vc.add(c.id); }
ok(vus.size === 3 && vc.size === CAHIERS.length, 'tous les cas tirés');
console.log(`${n} vérifications OK`);
