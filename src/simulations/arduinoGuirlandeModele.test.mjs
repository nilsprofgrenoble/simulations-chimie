// Test du modèle du « Défi de Noël : allumer les guirlandes » (étape facultative de la sim 465) : node src/simulations/arduinoGuirlandeModele.test.mjs
import * as G from './arduinoGuirlandeModele.js';
import * as P from './arduinoProgrammeModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
const eq = (a, b, m) => ok(a === b, `${m} (obtenu ${JSON.stringify(a)}, attendu ${JSON.stringify(b)})`);

// forme des programmes
eq(G.generer(1).length, 12, 'mode 1 : 12 lignes');
eq(G.generer(2).length, 18, 'mode 2 : 18 lignes');
eq(G.generer(3).length, 17, 'mode 3 : 17 lignes');
eq(G.generer(4).length, 17, 'mode 4 : 17 lignes');
eq(P.texteLigne(G.generer(1)[3]), '  pinMode(9, INPUT);', 'mode 1 : trou pinMode de départ');
eq(P.texteLigne(G.generer(2)[11]), '  digitalWrite(8, HIGH);', 'mode 2 : bloc 2 de départ commande la broche 8');
eq(P.texteLigne(G.generer(3)[13]), '  digitalWrite(9, HIGH);', 'mode 3 : la jaune reste à HIGH au départ');
eq(P.texteLigne(G.generer(4)[9]), '  digitalWrite(9, HIGH);', 'mode 4 : départ, la jaune à HIGH dans le premier bloc');
for (const niv of G.NIVEAUX) for (const l of G.generer(niv)) ok(!/\s\/\s/.test(P.texteLigne(l)), 'aucune « / » isolée');
eq(G.NIVEAUX.length, 4, 'quatre modes');
ok(G.NIVEAUX.every(k => G.TITRES[k] && G.CFG0[k] && G.CHAMPS[k]), 'chaque mode a un titre, un départ et des listes');
// chaque champ du départ est bien l'une des valeurs proposées, et chaque champ apparaît dans le programme
for (const niv of G.NIVEAUX) {
  for (const [c, opts] of Object.entries(G.CHAMPS[niv])) {
    ok(opts.includes(G.CFG0[niv][c]), `mode ${niv} : le départ de ${c} est dans la liste`);
    ok(G.generer(niv).some(l => l.segs.some(s => s.champ === c)), `mode ${niv} : le champ ${c} est dans le programme`);
  }
}

// tous les choix proposés compilent (aucun trou ne peut produire une erreur de compilation)
const combi = chs => Object.entries(chs).reduce((acc, [c, opts]) => acc.flatMap(a => opts.map(v => ({ ...a, [c]: v }))), [{}]);
const NB_COMBI = { 1: 36, 2: 36, 3: 36, 4: 12 };
for (const niv of G.NIVEAUX) {
  const toutes = combi(G.CHAMPS[niv]);
  eq(toutes.length, NB_COMBI[niv], `mode ${niv} : ${NB_COMBI[niv]} combinaisons`);
  for (const cfg of toutes) { const c = G.compilerNiveau(niv, cfg); ok(c.ok, `compile ${niv} ${JSON.stringify(cfg)}`); ok(c.ok && c.prog.loop && c.prog.setup, 'setup et loop présents'); }
}

// ----- mode 1 : seule la combinaison (OUTPUT, OUTPUT, HIGH, HIGH) allume les trois guirlandes -----
const bonnes1 = combi(G.CHAMPS[1]).filter(cfg => G.evaluer(1, G.compilerNiveau(1, cfg).prog).ok);
eq(bonnes1.length, 1, 'mode 1 : une seule solution');
eq(JSON.stringify(bonnes1[0]), JSON.stringify({ m9: 'OUTPUT', m10: 'OUTPUT', e9: 'HIGH', e10: 'HIGH' }), 'mode 1 : la solution attendue');
const dep1 = G.evaluer(1, G.compilerNiveau(1, G.CFG0[1]).prog);
ok(!dep1.ok, 'mode 1 : le départ ne réussit pas');
eq(dep1.lignes.map(l => l.statut).join(), 'allumee,eteinte,eteinte', 'mode 1 : au départ, seule la rouge est allumée');
// HIGH sans OUTPUT : brille à peine
const faible = G.evaluer(1, G.compilerNiveau(1, { m9: 'INPUT', m10: 'OUTPUT', e9: 'HIGH', e10: 'HIGH' }).prog);
eq(faible.lignes[1].statut, 'faible', 'mode 1 : HIGH sans OUTPUT → faible');
ok(/à peine/.test(faible.resume) && /déclarée en sortie/.test(faible.resume), 'mode 1 : message « déclarée en sortie »');
ok(/La guirlande jaune \(broche 9\) brille à peine/.test(faible.resume), 'mode 1 : message avec « guirlande »');
// INPUT_PULLUP et HIGH : aussi faible ; OUTPUT et LOW : éteinte
eq(G.evaluer(1, G.compilerNiveau(1, { m9: 'INPUT_PULLUP', m10: 'OUTPUT', e9: 'LOW', e10: 'HIGH' }).prog).lignes[1].statut, 'faible', 'mode 1 : INPUT_PULLUP → faible');
eq(G.evaluer(1, G.compilerNiveau(1, { m9: 'OUTPUT', m10: 'OUTPUT', e9: 'LOW', e10: 'HIGH' }).prog).lignes[1].statut, 'eteinte', 'mode 1 : OUTPUT et LOW → éteinte');

// ----- mode 2 : pour chaque delay, une seule solution (broches 9 puis 10) -----
for (const dl of G.DELAIS) {
  const sols = combi({ p2: G.ORDRE, p3: G.ORDRE }).filter(c => G.evaluer(2, G.compilerNiveau(2, { ...c, dl }).prog).ok);
  eq(sols.length, 1, `mode 2, delay ${dl} : une seule solution`);
  eq(`${sols[0].p2},${sols[0].p3}`, '9,10', `mode 2, delay ${dl} : 9 puis 10`);
  const ev = G.evaluer(2, G.compilerNiveau(2, { p2: 9, p3: 10, dl }).prog);
  ok(Math.abs(ev.phases[0].ms - dl) < dl / 40 + 1, `mode 2, delay ${dl} : chaque guirlande reste allumée ${dl} ms (obtenu ${ev.phases[0].ms})`);
  ok(Math.abs(ev.periode - 3 * dl) < 3 * dl / 40 + 1, `mode 2, delay ${dl} : période 3 × ${dl}`);
  ok(3 * dl >= 450, 'chaque guirlande s’allume au plus 2,2 fois par seconde (≤ 3 Hz)');
  ok(ev.resume.includes(`${dl} ms`), 'message de réussite avec la durée');
}
// mode 2 : messages des fautes classiques
const m2 = (p2, p3) => G.evaluer(2, G.compilerNiveau(2, { p2, p3, dl: 250 }).prog);
ok(/Seule la guirlande rouge/.test(m2(8, 8).resume), 'mode 2 : départ → seule la rouge');
ok(/La guirlande bleue \(broche 10\) ne s’allume jamais/.test(m2(9, 9).resume), 'mode 2 : 9, 9 → la bleue ne s’allume jamais');
ok(/La guirlande jaune \(broche 9\) ne s’allume jamais/.test(m2(10, 10).resume), 'mode 2 : 10, 10 → la jaune ne s’allume jamais');
ok(/dans l’ordre rouge, bleue, jaune/.test(m2(10, 9).resume), 'mode 2 : 10, 9 → ordre faux');
ok(!m2(10, 9).ok && !m2(8, 8).ok, 'mode 2 : les fautes ne réussissent pas');

// ----- mode 3 : tout clignote ; pour chaque couple de durées, une seule solution (LOW, LOW) -----
for (const d1 of G.DELAIS_CLIGNOTE) for (const d2 of G.DELAIS_CLIGNOTE) {
  const sols = combi({ e9: G.NIVEAUX_ETAT, e10: G.NIVEAUX_ETAT }).filter(c => G.evaluer(3, G.compilerNiveau(3, { ...c, d1, d2 }).prog).ok);
  eq(sols.length, 1, `mode 3, ${d1}/${d2} : une seule solution`);
  eq(`${sols[0].e9},${sols[0].e10}`, 'LOW,LOW', `mode 3, ${d1}/${d2} : LOW et LOW`);
  const ev = G.evaluer(3, G.compilerNiveau(3, { e9: 'LOW', e10: 'LOW', d1, d2 }).prog);
  eq(ev.phases.length, 2, `mode 3, ${d1}/${d2} : deux phases`);
  const pas = ev.periode / 80;
  const allumee = ev.phases.find(p => p.lit.length === 3), eteinte = ev.phases.find(p => p.lit.length === 0);
  ok(Math.abs(allumee.ms - d1) <= pas + 1 && Math.abs(eteinte.ms - d2) <= pas + 1, `mode 3, ${d1}/${d2} : allumée ${d1} ms, éteinte ${d2} ms (obtenu ${allumee.ms.toFixed(0)} / ${eteinte.ms.toFixed(0)})`);
  ok(ev.resume.includes(`allumées ${d1} ms`) && ev.resume.includes(`éteintes ${d2} ms`), 'mode 3 : message de réussite avec les deux durées');
}
const m3 = (e9, e10) => G.evaluer(3, G.compilerNiveau(3, { e9, e10, d1: 500, d2: 500 }).prog);
ok(/La guirlande jaune \(broche 9\) et la guirlande bleue \(broche 10\) restent allumées tout le temps/.test(m3('HIGH', 'HIGH').resume), 'mode 3 : départ → jaune et bleue toujours allumées');
ok(/La guirlande jaune \(broche 9\) reste allumée tout le temps/.test(m3('HIGH', 'LOW').resume) && !/bleue/.test(m3('HIGH', 'LOW').resume), 'mode 3 : HIGH, LOW → seule la jaune reste allumée');
ok(/La guirlande bleue \(broche 10\) reste allumée tout le temps/.test(m3('LOW', 'HIGH').resume) && !/jaune/.test(m3('LOW', 'HIGH').resume), 'mode 3 : LOW, HIGH → seule la bleue reste allumée');
ok(/pour les éteindre \?$/.test(m3('HIGH', 'HIGH').resume) && /pour l’éteindre \?$/.test(m3('HIGH', 'LOW').resume), 'mode 3 : « les éteindre » / « l’éteindre » bien écrits');
ok(!m3('HIGH', 'HIGH').ok && !m3('HIGH', 'LOW').ok && !m3('LOW', 'HIGH').ok && m3('LOW', 'LOW').ok, 'mode 3 : seul LOW, LOW réussit');

// ----- mode 4 : en alternance ; pour chaque durée, une seule solution (LOW, HIGH) -----
for (const dl of G.DELAIS_CLIGNOTE) {
  const sols = combi({ a9: G.NIVEAUX_ETAT, b9: G.NIVEAUX_ETAT }).filter(c => G.evaluer(4, G.compilerNiveau(4, { ...c, dl }).prog).ok);
  eq(sols.length, 1, `mode 4, ${dl} : une seule solution`);
  eq(`${sols[0].a9},${sols[0].b9}`, 'LOW,HIGH', `mode 4, ${dl} : LOW puis HIGH`);
  const ev = G.evaluer(4, G.compilerNiveau(4, { a9: 'LOW', b9: 'HIGH', dl }).prog);
  eq(ev.phases.map(p => p.cle).join('|'), '8,10|9', `mode 4, ${dl} : rouge et bleue, puis jaune`);
  ok(ev.phases.every(p => Math.abs(p.ms - dl) <= ev.periode / 80 + 1), `mode 4, ${dl} : chaque phase dure ${dl} ms`);
  ok(ev.resume.includes(`${dl} ms`), 'mode 4 : message de réussite avec la durée');
}
const m4 = (a9, b9) => G.evaluer(4, G.compilerNiveau(4, { a9, b9, dl: 500 }).prog);
ok(/Les trois guirlandes s’allument et s’éteignent ensemble/.test(m4('HIGH', 'LOW').resume), 'mode 4 : départ → les trois ensemble');
ok(/La guirlande jaune reste allumée tout le temps/.test(m4('HIGH', 'HIGH').resume), 'mode 4 : HIGH, HIGH → jaune toujours allumée');
ok(/La guirlande jaune reste éteinte tout le temps/.test(m4('LOW', 'LOW').resume), 'mode 4 : LOW, LOW → jaune toujours éteinte');
ok(!m4('HIGH', 'LOW').ok && !m4('HIGH', 'HIGH').ok && !m4('LOW', 'LOW').ok && m4('LOW', 'HIGH').ok, 'mode 4 : seul LOW, HIGH réussit');

// ----- sécurité : aucune guirlande ne s'allume plus de 3 fois par seconde, quel que soit le choix proposé -----
for (const niv of [2, 3, 4]) for (const cfg of combi(G.CHAMPS[niv])) {
  const ev = G.evaluer(niv, G.compilerNiveau(niv, cfg).prog);
  if (!ev.phases.length || ev.periode <= 0) continue;
  for (const b of G.ORDRE) {
    const hz = G.allumagesParTour(ev.phases, b) / (ev.periode / 1000);
    ok(hz <= 3, `mode ${niv} ${JSON.stringify(cfg)} : la guirlande ${b} s’allume ${hz.toFixed(2)} fois par seconde (≤ 3)`);
  }
}

// ----- lumières à partir de l'état de la carte -----
const prog1 = G.compilerNiveau(1, { m9: 'OUTPUT', m10: 'OUTPUT', e9: 'HIGH', e10: 'LOW' }).prog;
const E = P.etapes(prog1); let mach = P.MACHINE0;
for (let i = 0; i < E.setup.length + E.loop.length; i++) mach = P.pas(mach, E);
const lum = G.lumieres(mach.etat);
eq(`${lum[8]},${lum[9]},${lum[10]}`, 'haut,haut,bas', 'lumières : 8 et 9 hautes, 10 basse');
eq(G.eclat('pullup') < 0.2 && G.eclat('haut') === 1 && G.eclat('bas') === 0, true, 'éclat : haut 1, faible < 0,2, bas 0');

// ----- le sapin n'est terminé que lorsque les quatre modes sont réussis -----
eq(G.nbFaits({}, 1, false), 0, 'aucun mode réussi au départ');
eq(G.nbFaits({ 1: true }, 2, true), 2, 'un mode fait + le mode en cours réussi = 2');
eq(G.nbFaits({ 1: true, 2: true, 3: true }, 4, false), 3, 'trois modes faits, le quatrième pas encore');
eq(G.sapinTermine({ 1: true, 2: true, 3: true }, 4, false), false, 'trois modes sur quatre : pas terminé');
eq(G.sapinTermine({ 1: true, 2: true, 3: true }, 4, true), true, 'quatre modes : terminé');
eq(G.sapinTermine({ 1: true, 2: true, 3: true, 4: true }, 1, false), true, 'quatre modes faits : terminé, même en revenant sur le premier');
eq(G.NB_LED, 5, '5 LED par guirlande');

console.log(`${n - ko}/${n} vérifications réussies`);
if (ko) process.exit(1);
