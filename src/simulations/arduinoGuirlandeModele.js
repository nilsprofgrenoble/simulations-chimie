// ====================================================
// « Défi de Noël : allumer la guirlande » (étape facultative du parcours enseignant de la sim 465) : modèle PUR (aucun dessin).
// Il s'appuie sur le modèle de programme de la 465 (arduinoProgrammeModele.js : lecture, compilation, exécution) : même langage, mêmes durées.
//
// Ce que le modèle représente (hypothèses, rappelées dans le panneau d'hypothèses de la simulation) :
//  - Trois LED, chacune avec sa résistance (non dessinée), sur les broches 8, 9 et 10 : une boule rouge en haut, une jaune au milieu, une bleue en bas.
//  - Le programme est un texte à trous : l'enseignant CHOISIT des mots dans des listes (jamais de saisie libre de code).
//  - Niveau 1 « allumer » : pinMode(…, OUTPUT) dans setup(), digitalWrite(…, HIGH) dans loop(). Sans OUTPUT, digitalWrite(HIGH) ne fait que brancher
//    une résistance interne de tirage : la LED brille très faiblement (comme dans la 465).
//  - Niveau 2 « chenillard » : une boule après l'autre, du haut vers le bas, avec le même delay entre deux changements.
//  - Réussite jugée sur le COMPORTEMENT du programme téléversé dans la carte (états des trois broches échantillonnés sur plusieurs tours),
//    jamais sur une comparaison de texte.
//  - Sécurité : une lumière qui change d'état plus de 3 fois par seconde peut gêner (photosensibilité) : les delay proposés sont d'au moins 150 ms,
//    donc chaque boule du chenillard change d'état au plus 2,2 fois par seconde.
// ====================================================
import * as P from './arduinoProgrammeModele.js';

export const LUMIERES = [
  { broche: 8, nom: 'rouge', place: 'en haut', couleur: '#ef4444' },
  { broche: 9, nom: 'jaune', place: 'au milieu', couleur: '#facc15' },
  { broche: 10, nom: 'bleue', place: 'en bas', couleur: '#3b82f6' },
];
export const ORDRE = LUMIERES.map(l => l.broche);
export const lumiere = b => LUMIERES.find(l => l.broche === b);
export const nomBoule = b => `la boule ${lumiere(b).nom} (broche ${b})`;
const Maj = t => t.charAt(0).toUpperCase() + t.slice(1);

export const MODES = ['OUTPUT', 'INPUT', 'INPUT_PULLUP'];
export const NIVEAUX_ETAT = ['HIGH', 'LOW'];
export const DELAIS = [150, 250, 500, 1000];

// choix de départ (volontairement incomplets) et listes proposées pour chaque trou
export const CFG0 = {
  1: { m9: 'INPUT', m10: 'INPUT', e9: 'LOW', e10: 'LOW' },
  2: { p2: 8, p3: 8, dl: 500 },
};
export const CHAMPS = {
  1: { m9: MODES, m10: MODES, e9: NIVEAUX_ETAT, e10: NIVEAUX_ETAT },
  2: { p2: ORDRE, p3: ORDRE, dl: DELAIS },
};
export const TITRES = { 1: 'Allumer la guirlande', 2: 'Le chenillard' };

// ---------- les programmes (segments : chaîne simple ou { champ, v } pour un trou à choisir) ----------
export function generer(niv, cfg = CFG0[niv]) {
  const c = { ...CFG0[niv], ...cfg };
  const L = [];
  const ligne = (cle, ...segs) => L.push({ cle, segs });
  if (niv === 1) {
    ligne('com', '// Guirlande : trois LED, broches 8, 9 et 10');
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
  ligne('com', '// Chenillard : une boule après l’autre');
  ligne('setup', 'void setup() {');
  for (const b of ORDRE) ligne(`pm${b}`, `  pinMode(${b}, OUTPUT);`);
  ligne('finSetup', '}');
  ligne('vide', '');
  ligne('loop', 'void loop() {');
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
export const compilerNiveau = (niv, cfg) => P.compiler(generer(niv, cfg));

// ---------- état des trois boules à partir de l'état des broches ----------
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
// renvoie { ok, resume, lignes: [{ broche, nom, statut, texte }], phases, periode }
export function evaluer(niv, prog) {
  if (!prog) return { ok: false, resume: 'Le programme n’est pas valide : la carte n’a rien à exécuter.', lignes: [], phases: [], periode: 0 };
  const { L, pas } = echantillons(prog);
  const lignes = ORDRE.map(b => {
    const st = statutDe(new Set(L.map(e => e[b])));
    return { broche: b, nom: lumiere(b).nom, statut: st, texte: `${Maj(nomBoule(b))} : ${STATUT_TXT[st]}` };
  });
  if (niv === 1) {
    const ok = lignes.every(l => l.statut === 'allumee');
    const faibles = lignes.filter(l => l.statut === 'faible'), eteintes = lignes.filter(l => l.statut === 'eteinte');
    let resume;
    if (ok) resume = 'Les trois boules sont allumées : la guirlande brille.';
    else if (faibles.length) resume = `${Maj(faibles.map(l => nomBoule(l.broche)).join(' et '))} ${faibles.length > 1 ? 'brillent' : 'brille'} à peine : la broche n’a pas été déclarée en sortie. Quelle ligne de setup() a-t-on oubliée ?`;
    else resume = `${Maj(eteintes.map(l => nomBoule(l.broche)).join(' et '))} ${eteintes.length > 1 ? 'restent éteintes' : 'reste éteinte'} : que doit commander digitalWrite pour allumer une LED ?`;
    return { ok, resume, lignes, phases: [], periode: 0 };
  }
  // niveau 2 : suite des boules allumées, fondue en phases de même contenu
  const phases = [];
  for (const e of L) {
    const lit = ORDRE.filter(b => e[b] === 'haut');
    const cle = lit.join(',');
    const der = phases[phases.length - 1];
    if (der && der.cle === cle) der.ms += pas; else phases.push({ cle, lit, ms: pas });
  }
  // on retire une éventuelle phase coupée en deux par le début et la fin de l'échantillonnage (même contenu au début et à la fin)
  if (phases.length > 1 && phases[0].cle === phases[phases.length - 1].cle) { phases[0].ms += phases[phases.length - 1].ms; phases.pop(); }
  const vues = new Set(phases.flatMap(p => p.lit));
  const manquantes = ORDRE.filter(b => !vues.has(b));
  const plusieurs = phases.some(p => p.lit.length > 1), vide = phases.some(p => p.lit.length === 0);
  const suite = phases.filter(p => p.lit.length === 1).map(p => p.lit[0]);
  const suivant = b => ORDRE[(ORDRE.indexOf(b) + 1) % ORDRE.length];
  const bonOrdre = suite.length > 0 && suite.every((b, i) => suite[(i + 1) % suite.length] === suivant(b));
  const trop_court = phases.some(p => p.ms < 100);
  const periode = phases.reduce((s, p) => s + p.ms, 0);
  const ok = !plusieurs && !vide && manquantes.length === 0 && bonOrdre && !trop_court && phases.length === ORDRE.length;
  let resume;
  const dl = (prog.loop.instr.find(i => i.k === 'delay') || {}).ms;
  if (ok) resume = `Chenillard réussi : une boule à la fois, du haut vers le bas, toutes les ${dl} ms.`;
  else if (manquantes.length === ORDRE.length - 1 && vues.size === 1) resume = `Seule ${nomBoule([...vues][0])} s’allume, les deux autres restent éteintes : les trois blocs commandent la même broche.`;
  else if (manquantes.length) resume = `${Maj(manquantes.map(nomBoule).join(' et '))} ne s’allume${manquantes.length > 1 ? 'nt' : ''} jamais. Regardez les numéros de broche des deux derniers blocs.`;
  else if (plusieurs) resume = 'Plusieurs boules sont allumées en même temps : ce n’est pas un chenillard.';
  else if (!bonOrdre) resume = `Les boules s’allument dans l’ordre ${suite.slice(0, 3).map(b => lumiere(b).nom).join(', ')} : il faut aller du haut vers le bas, rouge, puis jaune, puis bleue.`;
  else resume = 'Le chenillard ne se déroule pas comme prévu : relisez les trois blocs.';
  return { ok, resume, lignes, phases, periode };
}
