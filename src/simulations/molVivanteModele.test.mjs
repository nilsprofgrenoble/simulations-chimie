import * as M from './molVivanteModele.js';
import { SCENES } from './typeReactionVivant.js';
import { SCENES as ALC } from './alcoolsVivant.js';
import { SCENES as ACI } from './aciditeVivant.js';
import { scenesTranspo } from './transpoVivant.js';
import { CAS as CAS_T } from './transpoModele.js';
import { scenesOs, scenesH2 } from './synVivant.js';
import { sceneChimio } from './chimioVivant.js';
import { COUPLES, bilan as bilanC } from './chimioModele.js';
import { scenesSn } from './snVivant.js';
import { scenesRegio } from './regioVivant.js';
import { scenesBr, lettresDessin } from './brVivant.js';
import { etat } from './br3dModele.js';
import { ALCENES, voies } from './regioModele.js';
let n = 0, ko = 0; const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
export function verifier(nom, d) {
  for (const e of M.controler([...d.reactifs, ...d.produits])) ok(false, `${nom} : ${e}`);
  const a = M.bilan(d.reactifs), b = M.bilan(d.produits);
  ok(a.atomes === b.atomes, `${nom} : atomes\n ${a.atomes}\n ${b.atomes}`); ok(a.q === b.q, `${nom} : charges`);
  const R = M.preparer(d);
  for (const t of [0, 0.3, M.CONTACT, 0.7, 1]) for (const p of Object.values(M.etatA(R, t))) ok(Number.isFinite(p.x) && Number.isFinite(p.y), `${nom} : position à ${t}`);
  // aucun atome superposé au départ, au contact ni à la fin
  for (const t of [0, M.CONTACT, 1]) { const p = Object.values(M.etatA(R, t)); for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const dd = Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y); ok(dd > 0.38, `${nom} : ${p[i].id} et ${p[j].id} se chevauchent à ${t} (${dd.toFixed(2)})`); } }
  for (const f of d.fleches || []) for (const e of [f.de, f.a]) for (const id of e.l || [e.lp || e.at]) ok(R.ids.includes(id), `${nom} : flèche ${id}`);
  for (const k of [d.cible, d.attaquant, ...(d.ciblesOk || []), ...(d.sites || []).map(s => s[0])]) if (k) ok(R.ids.includes(k), `${nom} : atome ${k}`);
}
for (const [k, d] of Object.entries(SCENES)) verifier(k, d);
for (const [k, d] of Object.entries(ALC)) verifier('alcools ' + k, d);
for (const [k, d] of Object.entries(ACI)) verifier('acidite ' + k, d);
for (const a of ALCENES) for (const v of voies(a)) { const s = scenesRegio(a.id, v.h); verifier(`regio ${a.id} H sur C${v.h} étape 1`, s.e1); verifier(`regio ${a.id} H sur C${v.h} étape 2`, s.e2); }
for (const alc of ['Z', 'E', 'cyclo']) for (const face of ['dessus', 'dessous']) for (const att of ['C2', 'C3']) {
  const s = scenesBr(alc, face, att); verifier(`Br2 ${alc} ${face} étape 1`, s.e1); verifier(`Br2 ${alc} ${face} ${att} étape 2`, s.e2);
  // le dessin doit donner les mêmes configurations que la géométrie 3D pour l’un des deux carbones attaqués
  const l = lettresDessin(alc, face, att).join(), l3 = ['C2', 'C3'].map(c => etat(alc, face, 1, false, c).lettres.join());
  ok(l3.includes(l), `Br2 ${alc} ${face} ${att} : ${l} absent de la 3D (${l3})`);
  ok(alc === 'E' ? l === 'R,S' || l === 'S,R' : l === 'R,R' || l === 'S,S', `Br2 ${alc} : ${l}`);
}
for (const meca of ['SN2', 'E2', 'SN1', 'E1']) for (const s of ['prim', 'sec', 'tert']) for (const re of ['HO', 'tBuO', 'H2O']) for (const face of ['dessus', 'dessous'])
  scenesSn(meca, s, re, face).forEach((d, i) => verifier(`${meca} ${s} ${re} ${face} ${i}`, d));
for (const k of Object.values(CAS_T)) { const s = scenesTranspo(k.cle, k.groupe, 'Le groupe'); for (const n of ['e1', 'e2', 'a']) verifier(`transposition ${k.cle} ${n}`, s[n]); }
for (const alc of ['Z', 'E', 'cyc']) for (const face of ['dessus', 'dessous']) {
  for (const att of ['C2', 'C3']) { const s = scenesBr(alc, face, att); verifier(`syn Br2 ${alc} ${face} 1`, s.e1); verifier(`syn Br2 ${alc} ${face} ${att} 2`, s.e2); }
  scenesOs(alc, face).forEach((d, i) => verifier(`OsO4 ${alc} ${face} ${i}`, d)); scenesH2(alc, face).forEach(d => verifier(`H2 ${alc} ${face}`, d));
}
for (const [s, r] of COUPLES) verifier(`chimio ${s} ${r}`, sceneChimio(s, r, bilanC(s, r).touches));
console.log(ko ? `${ko} échec(s)` : `molVivanteModele OK (${n} vérifications)`); process.exit(ko ? 1 : 0);
