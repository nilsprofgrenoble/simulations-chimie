// Tests du modèle électrique de l'atelier Arduino (node src/simulations/arduinoAtelierModele.test.mjs)
import * as M from './arduinoAtelierModele.js';

let ok = 0, ko = 0;
const verif = (cond, msg) => { if (cond) ok++; else { ko++; console.log('ÉCHEC :', msg); } };
const proche = (a, b, tol) => Math.abs(a - b) <= tol;

// plaque : liaisons
verif(M.bandeDe('a3') === M.bandeDe('e3'), 'a3 et e3 sont reliés');
verif(M.bandeDe('e3') !== M.bandeDe('f3'), 'la coupure centrale sépare e3 et f3');
verif(M.bandeDe('a3') !== M.bandeDe('a4'), 'deux colonnes différentes ne sont pas reliées');
verif(M.bandeDe('h+1') === M.bandeDe('h+12'), 'un rail est relié sur toute sa longueur');
verif(M.bandeDe('h-1') !== M.bandeDe('b-1'), 'rails du haut et du bas séparés');
verif(M.bandeDe('P:GND') === M.bandeDe('P:GND3'), 'les broches GND sont reliées');
verif(M.trousRelies('c5').length === 5 && M.trousRelies('h+5').length === M.NCOL, 'trous reliés');
verif(!M.posValide('a13') && M.posValide('j12') && M.posValide('P:A5') && !M.posValide('P:Z9'), 'positions valides');

// montage complet, LED allumée (D8 HIGH)
const r = M.evaluer(M.MONTAGE_COMPLET, { T: 25, sorties: { D8: 1 } });
verif(r.alimentee && r.port && !r.court, 'carte alimentée');
const led = r.leds.find(l => l.id === 'led');
verif(led.etat === 'allumee', 'LED allumée quand D8 est à 5 V');
verif(proche(led.I * 1000, (5 - 2) / (220 + 15 + 25) * 1000, 0.2), `courant LED ≈ 11,5 mA (${(led.I * 1000).toFixed(2)})`);
verif(r.alertes.length === 0, 'aucune alerte sur le montage correct : ' + r.alertes.map(a => a.msg).join(' | '));
// pont diviseur à 25 °C : CTN = 10 kΩ = R → 2,5 V → N = 512
verif(proche(r.lectures.A0.V, 2.5, 1e-6) && r.lectures.A0.N === 512, `A0 = 2,5 V et N = 512 (${r.lectures.A0.V}, ${r.lectures.A0.N})`);
// D8 LOW : LED éteinte
verif(M.evaluer(M.MONTAGE_COMPLET, { sorties: { D8: 0 } }).leds[0].etat === 'eteinte', 'LED éteinte quand D8 est à 0 V');
// thermistance chauffée : N augmente (CTN côté 5 V)
const N20 = M.evaluer(M.MONTAGE_COMPLET, { T: 20 }).lectures.A0.N, N35 = M.evaluer(M.MONTAGE_COMPLET, { T: 35 }).lectures.A0.N;
verif(N35 > N20, `N augmente quand la CTN chauffe (${N20} → ${N35})`);
verif(proche(M.rCtn(25), 10000, 1e-6) && M.rCtn(35) < M.rCtn(20), 'R de la CTN');

// clignotement
verif(M.etatSortie('clignote', 0) === 1 && M.etatSortie('clignote', 600) === 0 && M.etatSortie('clignote', 1100) === 1, 'clignotement 1 Hz');

// montage vide : alimenté, A0 flottante
const v = M.evaluer([], {});
verif(v.alimentee && v.lectures.A0.flottant, 'A0 flotte quand rien n’est branché');
const f1 = M.lectureFlottante(0), f2 = M.lectureFlottante(5000);
verif(f1 >= 260 && f1 <= 780 && f2 >= 260 && f2 <= 780, 'lecture flottante bornée');

// court-circuit 5V–GND par un fil
const c = M.evaluer([{ id: 'x', type: 'fil', a: 'P:5V', b: 'P:GND2' }]);
verif(!c.alimentee && c.court && !c.port && !c.ledCarte.ON, 'court-circuit : carte éteinte, plus de port');
// court-circuit via la plaque : 5V → rail +, rail + → rail − (fil), GND → rail −
const c2 = M.evaluer([{ id: 'a', type: 'fil', a: 'P:5V', b: 'h+2' }, { id: 'b', type: 'fil', a: 'h+5', b: 'h-5' }, { id: 'c', type: 'fil', a: 'P:GND', b: 'h-1' }]);
verif(c2.court, 'court-circuit à travers les rails');
// pas de court-circuit avec une résistance entre 5V et GND
verif(!M.evaluer([{ id: 'r', type: 'res', a: 'P:5V', b: 'P:GND', R: 220 }]).court, 'une résistance n’est pas un court-circuit');

// LED sans résistance sur 5V : trop de courant, pas de fusible
const sr = M.evaluer([{ id: 'l', type: 'led', a: 'P:5V', b: 'P:GND' }]);
verif(!sr.court && sr.leds[0].etat === 'trop' && sr.alertes.some(a => a.type === 'led'), 'LED sans résistance : trop de courant');
// sortie D8 reliée à GND par un fil : alerte de la broche quand elle est HIGH
const bc = M.evaluer([{ id: 'w', type: 'fil', a: 'P:D8', b: 'P:GND' }], { sorties: { D8: 1 } });
verif(bc.alimentee && bc.alertes.some(a => a.type === 'broche'), 'broche 8 en court-circuit : alerte');

// pannes du défi : chaque panne a son symptôme
const sym = id => M.evaluer(M.montagePanne(id), { T: 25, sorties: { D8: 1 } });
verif(sym('court').court, 'panne court-circuit');
verif(sym('ledInversee').leds.find(l => l.id === 'led').etat === 'eteinte', 'panne LED inversée : éteinte');
verif(sym('brocheD7').leds.find(l => l.id === 'led').etat === 'eteinte', 'panne broche 7 : éteinte');
verif(sym('resColonne').leds.find(l => l.id === 'led').etat === 'eteinte', 'panne résistance dans une colonne : éteinte');
const sR = sym('sansResistance');
verif(sR.leds.find(l => l.id === 'led').etat === 'trop' && sR.alertes.some(a => a.type === 'broche'), `panne sans résistance : trop de courant (${(sR.leds[0].I * 1000).toFixed(0)} mA)`);
verif(sym('a0Bas').lectures.A0.flottant, 'panne A0 dans l’autre moitié : flottante');
const g = sym('gndBas');
verif(g.leds.find(l => l.id === 'led').etat === 'eteinte' && g.lectures.A0.N === 1023, `panne GND : LED éteinte, N = 1023 (${g.lectures.A0.N})`);
verif(sym('ctnDecalee').lectures.A0.N === 0, 'panne CTN décalée : N = 0');
// chaque panne change bien quelque chose et l'élément fautif existe
for (const p of M.PANNES) verif(M.montagePanne(p.id).some(x => x.id === p.fautif), `élément fautif présent (${p.id})`);
// tirage
const vus = new Set(); let x = 0.0;
for (let i = 0; i < 400; i++) { x = (x + 0.6180339887) % 1; vus.add(M.tiragePanne(() => x)); }
verif(vus.size === M.PANNES.length, 'toutes les pannes sont tirées');
verif(M.tiragePanne(() => 0.999, 'court') !== 'court', 'pas deux fois de suite la même panne');
// robustesse : aucune tension NaN
for (const p of M.PANNES) { const e = M.evaluer(M.montagePanne(p.id), { T: 30 }); for (const l of e.leds) verif(Number.isFinite(l.I), 'courant fini'); }

console.log(`${ok} vérifications réussies, ${ko} échec(s)`);
if (ko) process.exit(1);
