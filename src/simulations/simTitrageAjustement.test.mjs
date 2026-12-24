// Tests de « Ajuster le modèle à mes mesures » : node src/simulations/simTitrageAjustement.test.mjs
// (lancé par Vite/Node comme les autres tests du simulateur)
import { ajuster } from './simTitrageAjustement.js';
import { pointUnique, exclusParDefaut } from './simTitrageG.js';
import { potentiel } from './simTitrageExport.js';

let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const bruit = i => Math.sin(i * 12.9898) * 0.5;
const volumes = (fin, pas) => Array.from({ length: Math.floor(fin / pas) + 1 }, (_, i) => i * pas);

// pH-métrie : acide éthanoïque de concentration inconnue
{
  const vrai = { becher: [{ id: 'acetique-0', c: 0.0630 }], V0: 20, Veau: 0, burette: { id: 'naoh', c: 0.1 } };
  const mes = volumes(20, 0.5).map((V, i) => ({ V, y: pointUnique(vrai, V, []).pH + 0.12 + bruit(i) * 0.04 }));
  const depart = { ...vrai, becher: [{ id: 'acetique-0', c: 0.05 }] };
  const t0 = Date.now(), r = ajuster(depart, mes, { grandeur: 'pH', libres: [0], decaler: true });
  console.log('pH :', r.c[0].toFixed(5), 'décalage', r.decalage.toFixed(3), 'écart', r.ecart.toFixed(3), `${Date.now() - t0} ms`);
  ok(Math.abs(r.c[0] - 0.063) < 0.001, 'concentration retrouvée (pH)');
  ok(Math.abs(r.decalage - 0.12) < 0.03, 'décalage retrouvé (pH)');
  ok(!r.incertaines.length && !r.bords.length, 'bien déterminé (pH)');
  // mesures arrêtées bien avant l'équivalence : la concentration doit être signalée comme mal déterminée
  const court = ajuster(depart, mes.filter(m => m.V <= 4), { grandeur: 'pH', libres: [0], decaler: true });
  ok(court.incertaines.includes(0) || court.bords.includes(0), 'mesures trop courtes signalées');
}

// potentiométrie : la courbe en S de la démonstration du titrateur (sel de Mohr par le permanganate, V_E = 10 mL)
{
  const p = { becher: [{ id: 'selmohr', c: 0.08 }, { id: 'h2so4', c: 0.5 }], V0: 10, Veau: 50, burette: { id: 'kmno4', c: 0.02 } };
  const exclus = Object.keys(exclusParDefaut(p, []));
  const mes = volumes(20, 0.2).map((V, i) => ({ V, y: 0.40 + 0.5 / (1 + Math.exp(-(V - 10) * 2.2)) + bruit(i) * 0.006 }));
  const t0 = Date.now(), r = ajuster(p, mes, { grandeur: 'E', electrode: 'pt', ref: 'esh', exclus, libres: [0], decaler: true });
  console.log('E :', r.c[0].toFixed(5), r.c[1], 'décalage', r.decalage.toFixed(3), 'écart', r.ecart.toFixed(3), `${Date.now() - t0} ms`);
  ok(Math.abs(r.c[0] - 0.1) < 0.004, 'concentration du sel de Mohr retrouvée (E)');
  ok(r.c[1] === 0.5, 'espèce bloquée inchangée');
  ok(r.ecart < r.ecartAvant, 'écart réduit');
  ok(potentiel(pointUnique(p, 1, exclus), 'pt', 'esh') != null, 'potentiel défini');
}

console.log(`${n} vérifications, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
