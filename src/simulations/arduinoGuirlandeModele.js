// ====================================================
// « Défi de Noël : allumer les guirlandes » (étape facultative du parcours enseignant de la sim 465) : modèle PUR (aucun dessin).
// Il s'appuie sur le modèle de programme de la 465 (arduinoProgrammeModele.js : lecture, compilation, exécution) : même langage, mêmes durées.
//
// Ce que le modèle représente (hypothèses, rappelées dans le panneau d'hypothèses de la simulation) :
//  - Trois guirlandes, chacune faite de 5 LED en parallèle, chaque LED avec sa résistance (non dessinée), sur UNE broche : rouge sur la 8
//    (en haut), jaune sur la 9 (au milieu), bleue sur la 10 (en bas). Les 5 LED d'une guirlande font donc toujours la même chose.
//  - Courant : on suppose des LED économes (environ 2 mA chacune, soit environ 10 mA par broche) : sous les 20 mA conseillés par broche d'une
//    carte Uno (40 mA est le maximum absolu). Avec de grosses LED ou des guirlandes plus longues, il faudrait un transistor : non traité.
//  - Le programme est un texte à trous : l'enseignant CHOISIT des mots dans des listes (jamais de saisie libre de code).
//  - Mode 1 « tout allumé » : pinMode(…, OUTPUT) dans setup(), digitalWrite(…, HIGH) dans loop(). Sans OUTPUT, digitalWrite(HIGH) ne fait que
//    brancher une résistance interne de tirage (20 à 50 kΩ) : les LED brillent très faiblement (comme dans la 465).
//  - Mode 2 « les unes après les autres » (chenillard) : une guirlande à la fois, du haut vers le bas, avec le même delay entre deux changements.
//  - Mode 3 « tout clignote » : les trois ensemble, allumées d1 ms puis éteintes d2 ms.
//  - Mode 4 « en alternance » : rouge et bleue ensemble pendant que la jaune est éteinte, puis l'inverse.
//  - Réussite jugée sur le COMPORTEMENT du programme téléversé dans la carte (états des trois broches échantillonnés sur un tour de loop()),
//    jamais sur une comparaison de texte.
//  - Sécurité : une lumière qui s'allume plus de 3 fois par seconde peut gêner (photosensibilité). Toutes les durées proposées respectent cette
//    limite : chaque guirlande s'allume au plus 2,2 fois par seconde (chenillard à 150 ms) et 2 fois par seconde pour les autres modes.
//  - Ce langage n'a ni variable ni test (if) : un « mode » est donc un programme, pas un réglage qu'on change en route.
// ====================================================
import * as P from './arduinoProgrammeModele.js';

export const LUMIERES = [
  { broche: 8, nom: 'rouge', place: 'en haut', couleur: '#ef4444' },
  { broche: 9, nom: 'jaune', place: 'au milieu', couleur: '#facc15' },
  { broche: 10, nom: 'bleue', place: 'en bas', couleur: '#3b82f6' },
];
export const NB_LED = 5;   // LED par guirlande
export const ORDRE = LUMIERES.map(l => l.broche);
export const lumiere = b => LUMIERES.find(l => l.broche === b);
export const nomGuirlande = b => `la guirlande ${lumiere(b).nom} (broche ${b})`;
const Maj = t => t.charAt(0).toUpperCase() + t.slice(1);
const liste = bs => bs.map(nomGuirlande).join(' et ');

export const MODES = ['OUTPUT', 'INPUT', 'INPUT_PULLUP'];
export const NIVEAUX_ETAT = ['HIGH', 'LOW'];
export const DELAIS = [150, 250, 500, 1000];          // chenillard : 3 × 150 ms → chaque guirlande s'allume 2,2 fois par seconde au plus
export const DELAIS_CLIGNOTE = [250, 500, 1000];      // clignotement : période d'au moins 500 ms → 2 fois par seconde au plus

// les quatre modes (numéros gardés : 1 et 2 existaient déjà sous le nom de niveaux)
export const NIVEAUX = [1, 2, 3, 4];
export const TITRES = { 1: 'Tout allumé', 2: 'Les unes après les autres', 3: 'Tout clignote', 4: 'En alternance' };
// guirlandes allumées à chaque phase, dans l'ordre (cycle) ; le mode 1 est un régime permanent
const ATTENDU = { 2: [[8], [9], [10]], 3: [[8, 9, 10], []], 4: [[8, 10], [9]] };

// choix de départ (volontairement incomplets) et listes proposées pour chaque trou
export const CFG0 = {
  1: { m9: 'INPUT', m10: 'INPUT', e9: 'LOW', e10: 'LOW' },
  2: { p2: 8, p3: 8, dl: 500 },
  3: { e9: 'HIGH', e10: 'HIGH', d1: 500, d2: 500 },
  4: { a9: 'HIGH', b9: 'LOW', dl: 500 },
};
export const CHAMPS = {
  1: { m9: MODES, m10: MODES, e9: NIVEAUX_ETAT, e10: NIVEAUX_ETAT },
  2: { p2: ORDRE, p3: ORDRE, dl: DELAIS },
  3: { e9: NIVEAUX_ETAT, e10: NIVEAUX_ETAT, d1: DELAIS_CLIGNOTE, d2: DELAIS_CLIGNOTE },
  4: { a9: NIVEAUX_ETAT, b9: NIVEAUX_ETAT, dl: DELAIS_CLIGNOTE },
};
// modes réussis (ceux déjà faits + le mode en cours s'il réussit) ; le sapin est terminé quand les quatre le sont
export const nbFaits = (fait, niv, reussi) => NIVEAUX.filter(k => fait[k] || (niv === k && reussi)).length;
export const sapinTermine = (fait, niv, reussi) => nbFaits(fait, niv, reussi) === NIVEAUX.length;

// ---------- les programmes (segments : chaîne simple ou { champ, v } pour un trou à choisir) ----------
export function generer(niv, cfg = CFG0[niv]) {
  const c = { ...CFG0[niv], ...cfg };
  const L = [];
  const ligne = (cle, ...segs) => L.push({ cle, segs });
  const setupFixe = () => {
    ligne('setup', 'void setup() {');
    for (const b of ORDRE) ligne(`pm${b}`, `  pinMode(${b}, OUTPUT);`);
    ligne('finSetup', '}');
    ligne('vide', '');
    ligne('loop', 'void loop() {');
  };
  if (niv === 1) {
    ligne('com', '// Guirlandes : rouge sur la broche 8, jaune sur la 9, bleue sur la 10');
    ligne('setup', 'void setup() {');
    ligne('pm8', '  pinMode(8, OUTPUT);');
    ligne('pm9', '  pinMode(9, ', { champ: 'm9', v: c.m9 }, ');');
    ligne('pm10', '  pinMode(10, ', { champ: 'm10', v: c.m10 }, ');');
    ligne('finSetup', '}');
    ligne('vide', '');
    ligne('loop', 'void loop() {');
    ligne('dw8', '  digitalWrite(8, HIGH);');
    ligne('dw9', '  digitalWrite(9, ', { champ: 'e9', v: c.e9 }, ');');
    ligne('dw10', '  digitalWrite(10, ', { champ: 'e10', v: c.e10 }, ');');
    ligne('finLoop', '}');
    return L;
  }
  if (niv === 2) {
    ligne('com', '// Les unes après les autres : une guirlande à la fois');
    setupFixe();
    ligne('dw1h', '  digitalWrite(8, HIGH);');
    ligne('d1', '  delay(', { champ: 'dl', v: c.dl }, ');');
    ligne('dw1b', '  digitalWrite(8, LOW);');
    ligne('dw2h', '  digitalWrite(', { champ: 'p2', v: c.p2 }, ', HIGH);');
    ligne('d2', '  delay(', { champ: 'dl', v: c.dl }, ');');
    ligne('dw2b', '  digitalWrite(', { champ: 'p2', v: c.p2 }, ', LOW);');
    ligne('dw3h', '  digitalWrite(', { champ: 'p3', v: c.p3 }, ', HIGH);');
    ligne('d3', '  delay(', { champ: 'dl', v: c.dl }, ');');
    ligne('dw3b', '  digitalWrite(', { champ: 'p3', v: c.p3 }, ', LOW);');
    ligne('finLoop', '}');
    return L;
  }
  if (niv === 3) {
    ligne('com', '// Tout clignote : les trois guirlandes ensemble');
    setupFixe();
    for (const b of ORDRE) ligne(`dw${b}h`, `  digitalWrite(${b}, HIGH);`);
    ligne('d1', '  delay(', { champ: 'd1', v: c.d1 }, ');');
    ligne('dw8b', '  digitalWrite(8, LOW);');
    ligne('dw9b', '  digitalWrite(9, ', { champ: 'e9', v: c.e9 }, ');');
    ligne('dw10b', '  digitalWrite(10, ', { champ: 'e10', v: c.e10 }, ');');
    ligne('d2', '  delay(', { champ: 'd2', v: c.d2 }, ');');
    ligne('finLoop', '}');
    return L;
  }
  ligne('com', '// En alternance : rouge et bleue, puis jaune');
  setupFixe();
  ligne('dw8h', '  digitalWrite(8, HIGH);');
  ligne('dw9a', '  digitalWrite(9, ', { champ: 'a9', v: c.a9 }, ');');
  ligne('dw10h', '  digitalWrite(10, HIGH);');
  ligne('d1', '  delay(', { champ: 'dl', v: c.dl }, ');');
  ligne('dw8b', '  digitalWrite(8, LOW);');
  ligne('dw9b', '  digitalWrite(9, ', { champ: 'b9', v: c.b9 }, ');');
  ligne('dw10b', '  digitalWrite(10, LOW);');
  ligne('d2', '  delay(', { champ: 'dl', v: c.dl }, ');');
  ligne('finLoop', '}');
  return L;
}
export const compilerNiveau = (niv, cfg) => P.compiler(generer(niv, cfg));

// ---------- état des trois guirlandes à partir de l'état des broches ----------
// 'haut' (5 V : allumée), 'bas' (0 V : éteinte), 'pullup' (brille très faiblement), 'libre' (non commandée : éteinte)
export function lumieres(etat) {
  return Object.fromEntries(ORDRE.map(b => [b, P.etatBroche(etat, `D${b}`)]));
}
export const eclat = e => (e === 'haut' ? 1 : e === 'pullup' ? 0.12 : 0);

// ---------- jugement du comportement du programme dans la carte ----------
const NB_ECH = 80;
// états des broches 8, 9, 10 à des instants régulièrement répartis sur UN tour de loop(), en régime établi (3e tour)
export function echantillons(prog) {
  const per = P.periodeLoop(prog).P;
  const pas = per / 80, t0 = per * 2;
  const L = [];
  for (let k = 0; k < NB_ECH; k++) {
    const r = P.etatAuTemps(prog, t0 + (k + 0.5) * pas, () => 0, { tours: 0 });
    L.push(lumieres(r.etat));
  }
  return { L, pas, per };
}
const STATUT_TXT = { allumee: 'allumée', eteinte: 'éteinte', faible: 'allumée très faiblement', clignote: 'clignote' };
function statutDe(vus) {
  if (vus.has('haut')) return vus.size === 1 ? 'allumee' : 'clignote';
  if (vus.has('pullup')) return 'faible';
  return 'eteinte';
}
// suite des guirlandes allumées, fondue en phases de même contenu : [{ cle, lit, ms }]
function phasesDe(L, pas) {
  const phases = [];
  for (const e of L) {
    const lit = ORDRE.filter(b => e[b] === 'haut');
    const cle = lit.join(',');
    const der = phases[phases.length - 1];
    if (der && der.cle === cle) der.ms += pas; else phases.push({ cle, lit, ms: pas });
  }
  // on retire une éventuelle phase coupée en deux par le début et la fin de l'échantillonnage (même contenu au début et à la fin)
  if (phases.length > 1 && phases[0].cle === phases[phases.length - 1].cle) { phases[0].ms += phases[phases.length - 1].ms; phases.pop(); }
  return phases;
}
// deux suites cycliques sont-elles les mêmes, à un décalage près ?
const memeCycle = (a, b) => a.length === b.length && a.some((_, d) => a.every((x, i) => x === b[(i + d) % b.length]));
// nombre d'allumages d'une guirlande par tour (suites de phases consécutives, en cycle)
export function allumagesParTour(phases, b) {
  const n = phases.length, vue = phases.map(p => p.lit.includes(b));
  if (vue.every(Boolean) || !vue.some(Boolean)) return 0;
  return vue.filter((v, i) => v && !vue[(i + n - 1) % n]).length;
}

// renvoie { ok, resume, lignes: [{ broche, nom, statut, texte }], phases, periode }
export function evaluer(niv, prog) {
  if (!prog) return { ok: false, resume: 'Le programme n’est pas valide : la carte n’a rien à exécuter.', lignes: [], phases: [], periode: 0 };
  const { L, pas } = echantillons(prog);
  const lignes = ORDRE.map(b => {
    const st = statutDe(new Set(L.map(e => e[b])));
    return { broche: b, nom: lumiere(b).nom, statut: st, texte: `${Maj(nomGuirlande(b))} : ${STATUT_TXT[st]}` };
  });
  if (niv === 1) {
    const ok = lignes.every(l => l.statut === 'allumee');
    const faibles = lignes.filter(l => l.statut === 'faible'), eteintes = lignes.filter(l => l.statut === 'eteinte');
    let resume;
    if (ok) resume = 'Les trois guirlandes sont allumées : le sapin brille.';
    else if (faibles.length) resume = `${Maj(liste(faibles.map(l => l.broche)))} ${faibles.length > 1 ? 'brillent' : 'brille'} à peine : la broche n’a pas été déclarée en sortie. Quelle ligne de setup() a-t-on oubliée ?`;
    else resume = `${Maj(liste(eteintes.map(l => l.broche)))} ${eteintes.length > 1 ? 'restent éteintes' : 'reste éteinte'} : que doit commander digitalWrite pour allumer une LED ?`;
    return { ok, resume, lignes, phases: [], periode: 0 };
  }
  const phases = phasesDe(L, pas);
  const periode = phases.reduce((s, p) => s + p.ms, 0);
  const delais = prog.loop.instr.filter(i => i.k === 'delay').map(i => i.ms);
  const ok = memeCycle(phases.map(p => p.cle), ATTENDU[niv].map(a => a.join(','))) && !phases.some(p => p.ms < 100);
  const statut = b => lignes.find(l => l.broche === b).statut;
  let resume;
  if (niv === 2) {
    const vues = new Set(phases.flatMap(p => p.lit));
    const manquantes = ORDRE.filter(b => !vues.has(b));
    const plusieurs = phases.some(p => p.lit.length > 1);
    const suite = phases.filter(p => p.lit.length === 1).map(p => p.lit[0]);
    if (ok) resume = `Chenillard réussi : une guirlande à la fois, du haut vers le bas, toutes les ${delais[0]} ms.`;
    else if (manquantes.length === ORDRE.length - 1 && vues.size === 1) resume = `Seule ${nomGuirlande([...vues][0])} s’allume, les deux autres restent éteintes : les trois blocs commandent la même broche.`;
    else if (manquantes.length) resume = `${Maj(liste(manquantes))} ne s’allume${manquantes.length > 1 ? 'nt' : ''} jamais. Regardez les numéros de broche des deux derniers blocs.`;
    else if (plusieurs) resume = 'Plusieurs guirlandes sont allumées en même temps : ce n’est pas un chenillard.';
    else resume = `Les guirlandes s’allument dans l’ordre ${suite.slice(0, 3).map(b => lumiere(b).nom).join(', ')} : il faut aller du haut vers le bas, rouge, puis jaune, puis bleue.`;
  } else if (niv === 3) {
    const toujours = lignes.filter(l => l.statut === 'allumee').map(l => l.broche);
    if (ok) resume = `Les trois guirlandes clignotent ensemble : allumées ${delais[0]} ms, puis éteintes ${delais[1]} ms.`;
    else if (toujours.length) resume = `${Maj(liste(toujours))} ${toujours.length > 1 ? 'restent allumées' : 'reste allumée'} tout le temps : ${toujours.length > 1 ? 'elles ne sont jamais éteintes' : 'elle n’est jamais éteinte'}. Que doit commander digitalWrite dans le deuxième bloc pour ${toujours.length > 1 ? 'les éteindre' : 'l’éteindre'} ?`;
    else resume = 'Les guirlandes ne clignotent pas ensemble : relisez le deuxième bloc.';
  } else {
    if (ok) resume = `Alternance réussie : la rouge et la bleue sont allumées pendant que la jaune est éteinte, puis l’inverse, toutes les ${delais[0]} ms.`;
    else if (statut(9) === 'allumee') resume = 'La guirlande jaune reste allumée tout le temps : elle devrait être éteinte quand la rouge et la bleue sont allumées.';
    else if (statut(9) === 'eteinte') resume = 'La guirlande jaune reste éteinte tout le temps : elle devrait s’allumer quand la rouge et la bleue sont éteintes.';
    else if (phases.length === 2 && phases[0].lit.length === ORDRE.length) resume = 'Les trois guirlandes s’allument et s’éteignent ensemble : ce n’est pas une alternance. La jaune doit faire l’inverse de la rouge et de la bleue.';
    else resume = 'Ce n’est pas une alternance : relisez les deux blocs.';
  }
  return { ok, resume, lignes, phases, periode };
}
