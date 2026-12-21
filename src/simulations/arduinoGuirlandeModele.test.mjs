// Test du modèle du « Défi de Noël : allumer la guirlande » (étape facultative de la sim 465) : node src/simulations/arduinoGuirlandeModele.test.mjs
import * as G from './arduinoGuirlandeModele.js';
import * as P from './arduinoProgrammeModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const eq = (a, b, m) => ok(a === b, `${m} (obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)})`);

// forme des programmes
eq(G.generer(1).length, 12, 'niveau 1 : 12 lignes');
eq(G.generer(2).length, 18, 'niveau 2 : 18 lignes');
eq(P.texteLigne(G.generer(1)[3]), '  pinMode(9, INPUT);', 'niveau 1 : trou pinMode de départ');
eq(P.texteLigne(G.generer(2)[11]), '  digitalWrite(8, HIGH);', 'niveau 2 : bloc 2 de départ commande la broche 8');
for (const niv of [1, 2]) for (const l of G.generer(niv)) ok(!/\s\/\s/.test(P.texteLigne(l)), 'aucune « / » isolée');

// tous les choix proposés compilent (aucun trou ne peut produire une erreur de compilation)
const combi = chs => Object.entries(chs).reduce((acc, [c, opts]) => acc.flatMap(a => opts.map(v => ({ ...a, [c]: v }))), [{}]);
for (const niv of [1, 2]) {
  const toutes = combi(G.CHAMPS[niv]);
  eq(toutes.length, niv === 1 ? 36 : 36, `niveau ${niv} : 36 combinaisons`);
  for (const cfg of toutes) { const c = G.compilerNiveau(niv, cfg); ok(c.ok, `compile ${niv} ${JSON.stringify(cfg)}`); ok(c.ok && c.prog.loop && c.prog.setup, 'setup et loop présents'); }
}

// niveau 1 : seule la combinaison (OUTPUT, OUTPUT, HIGH, HIGH) allume les trois boules
const bonnes1 = combi(G.CHAMPS[1]).filter(cfg => G.evaluer(1, G.compilerNiveau(1, cfg).prog).ok);
eq(bonnes1.length, 1, 'niveau 1 : une seule solution');
eq(JSON.stringify(bonnes1[0]), JSON.stringify({ m9: 'OUTPUT', m10: 'OUTPUT', e9: 'HIGH', e10: 'HIGH' }), 'niveau 1 : la solution attendue');
const dep1 = G.evaluer(1, G.compilerNiveau(1, G.CFG0[1]).prog);
ok(!dep1.ok, 'niveau 1 : le départ ne réussit pas');
eq(dep1.lignes.map(l => l.statut).join(), 'allumee,eteinte,eteinte', 'niveau 1 : au départ, seule la rouge est allumée');
// HIGH sans OUTPUT : brille à peine
const faible = G.evaluer(1, G.compilerNiveau(1, { m9: 'INPUT', m10: 'OUTPUT', e9: 'HIGH', e10: 'HIGH' }).prog);
eq(faible.lignes[1].statut, 'faible', 'niveau 1 : HIGH sans OUTPUT → faible');
ok(/à peine/.test(faible.resume) && /déclarée en sortie/.test(faible.resume), 'niveau 1 : message « déclarée en sortie »');
// INPUT_PULLUP et HIGH : aussi faible ; OUTPUT et LOW : éteinte
eq(G.evaluer(1, G.compilerNiveau(1, { m9: 'INPUT_PULLUP', m10: 'OUTPUT', e9: 'LOW', e10: 'HIGH' }).prog).lignes[1].statut, 'faible', 'niveau 1 : INPUT_PULLUP → faible');
eq(G.evaluer(1, G.compilerNiveau(1, { m9: 'OUTPUT', m10: 'OUTPUT', e9: 'LOW', e10: 'HIGH' }).prog).lignes[1].statut, 'eteinte', 'niveau 1 : OUTPUT et LOW → éteinte');

// niveau 2 : pour chaque delay, une seule solution (broches 9 puis 10)
for (const dl of G.DELAIS) {
  const sols = combi({ p2: G.ORDRE, p3: G.ORDRE }).filter(c => G.evaluer(2, G.compilerNiveau(2, { ...c, dl }).prog).ok);
  eq(sols.length, 1, `niveau 2, delay ${dl} : une seule solution`);
  eq(`${sols[0].p2},${sols[0].p3}`, '9,10', `niveau 2, delay ${dl} : 9 puis 10`);
  const ev = G.evaluer(2, G.compilerNiveau(2, { p2: 9, p3: 10, dl }).prog);
  ok(Math.abs(ev.phases[0].ms - dl) < dl / 40 + 1, `niveau 2, delay ${dl} : chaque boule reste allumée ${dl} ms (obtenu ${ev.phases[0].ms})`);
  ok(Math.abs(ev.periode - 3 * dl) < 3 * dl / 40 + 1, `niveau 2, delay ${dl} : période 3 × ${dl}`);
  ok(3 * dl >= 450, 'chaque boule change d’état au plus 2,2 fois par seconde (≤ 3 Hz)');
  ok(ev.resume.includes(`${dl} ms`), 'message de réussite avec la durée');
}
// niveau 2 : messages des fautes classiques
const m = (p2, p3) => G.evaluer(2, G.compilerNiveau(2, { p2, p3, dl: 250 }).prog);
ok(/Seule la boule rouge/.test(m(8, 8).resume), 'niveau 2 : départ → seule la rouge');
ok(/La boule bleue \(broche 10\) ne s’allume jamais/.test(m(9, 9).resume), 'niveau 2 : 9, 9 → la bleue ne s’allume jamais');
ok(/La boule jaune \(broche 9\) ne s’allume jamais/.test(m(10, 10).resume), 'niveau 2 : 10, 10 → la jaune ne s’allume jamais');
ok(/dans l’ordre rouge, bleue, jaune/.test(m(10, 9).resume), 'niveau 2 : 10, 9 → ordre faux');
ok(!m(10, 9).ok && !m(8, 8).ok, 'niveau 2 : les fautes ne réussissent pas');

// lumières à partir de l'état de la carte
const prog1 = G.compilerNiveau(1, { m9: 'OUTPUT', m10: 'OUTPUT', e9: 'HIGH', e10: 'LOW' }).prog;
const E = P.etapes(prog1); let mach = P.MACHINE0;
for (let i = 0; i < E.setup.length + E.loop.length; i++) mach = P.pas(mach, E);
const lum = G.lumieres(mach.etat);
eq(`${lum[8]},${lum[9]},${lum[10]}`, 'haut,haut,bas', 'lumières : 8 et 9 hautes, 10 basse');
eq(G.eclat('pullup') < 0.2 && G.eclat('haut') === 1 && G.eclat('bas') === 0, true, 'éclat : haut 1, faible < 0,2, bas 0');

console.log(`${n - ko}/${n} vérifications réussies`);
if (ko) process.exit(1);
