// ═════════════════════════════════════════════════════════════════
//  LECTURE SONORE DES PARCOURS GUIDÉS : couche pure (aucune dépendance au navigateur, testable avec node).
//  Voix = voix LOCALE du navigateur (Web Speech API) : rien ne quitte l'appareil, aucune requête réseau, fonctionne hors ligne.
//  • prononcer(texte)       : transforme le texte AFFICHÉ en texte à PRONONCER (le texte affiché n'est jamais modifié)
//  • decouperPhrases(texte) : phrases courtes (voix d'iOS qui coupe sur les textes longs) avec leur position dans le texte affiché
//  • choisirVoix(voix)      : meilleure voix française LOCALE (jamais une voix « en ligne » : elle enverrait le texte à un tiers)
//  • creerLecteur(...)      : file d'attente phrase par phrase (pause, reprise, arrêt, vitesse)
//  • lectureActivee(simId)  : la lecture n'est proposée que sur les simulations des niveaux de NIVEAUX_LECTURE
// ═════════════════════════════════════════════════════════════════

import { TEXTES_ORAUX } from './lectureSonoreTextes.js';

export const NIVEAUX_LECTURE = ['TSTL', 'BTS', '2GT'];
// Phase de déploiement : simulations dont les enregistrements existent (tout le TSTL, puis la 2nde). Mettre null pour ouvrir à tous les parcours des niveaux ci-dessus.
export const SIMS_TEST_LECTURE = [141, 46, 44, 45, 5, 6, 384, 31, 32, 30, 89, 78, 460, 8, 15, 33, 316, 317, 315, 429, 26, 27, 28, 17, 42, 41, 43, 7, 309, 311, 312, 147, 148, 149, 85, 255, 256, 257, 258, 292, 293, 294, 295, 297, 298, 350, 351, 306, 307, 308, 86, 92, 90, 318, 319, 320, 321, 322, 323, 83, 84, 87, 88, 91, 114, 383, 327, 328, 329, 330, 331, 332, 333, 334, 335, 336, 117, 118, 120, 341, 342, 343, 337, 338, 339, 340, 344, 345, 346, 347, 348, 137, 145, 144, 138, 139, 142, 143, 378, 305, 376, 377, 310, 264, 265, 266, 267, 268, 269, 270, 233, 238, 244, 245, 250, 251, 260, 261, 262, 263, 379, 380, 227, 232, 231, 228, 229, 230, 193, 194, 61, 62, 63, 196, 197, 198, 57, 58, 178, 202, 195, 179, 180, 204, 203, 56, 59, 60, 140, 67, 190, 191, 192, 64, 65, 66, 199, 200, 201, 68, 69];
export const niveauxSim = {};      // id → niveau, rempli par App (comme nomsSim dans suivi.js)

export function lectureActivee(simId, niveaux = niveauxSim, test = SIMS_TEST_LECTURE) {
  if (!Number.isFinite(simId)) return false;
  if (!NIVEAUX_LECTURE.includes(String(niveaux[simId] || '').trim())) return false;
  return test == null || test.includes(simId);
}

export const VITESSES = { lent: 0.85, normal: 1.05, rapide: 1.2 };

// ─────────────────────────────────────────────────────────────────
//  Prononciation
// ─────────────────────────────────────────────────────────────────
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
const sup = s => s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUP[c]);
const sub = s => s.replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080));
const motsExposant = (signe, chiffres) => `${signe === '⁻' ? 'moins ' : ''}${sup(chiffres)}`;

// Unités : [singulier, pluriel]
const UNITES = {
  mol: ['molle', 'molle'], mmol: ['millimolle', 'millimolle'], µmol: ['micromolle', 'micromolle'], kmol: ['kilomolle', 'kilomolle'],
  L: ['litre', 'litres'], mL: ['millilitre', 'millilitres'], dL: ['décilitre', 'décilitres'], cL: ['centilitre', 'centilitres'], µL: ['microlitre', 'microlitres'],
  g: ['gramme', 'grammes'], mg: ['milligramme', 'milligrammes'], kg: ['kilogramme', 'kilogrammes'], µg: ['microgramme', 'microgrammes'],
  J: ['joule', 'joules'], kJ: ['kilojoule', 'kilojoules'], W: ['watt', 'watts'], kW: ['kilowatt', 'kilowatts'],
  µs: ['microseconde', 'microsecondes'], µrad: ['microradian', 'microradians'], mrad: ['milliradian', 'milliradians'],
  V: ['volt', 'volts'], mV: ['millivolt', 'millivolts'], mA: ['milliampère', 'milliampères'],
  Hz: ['hertz', 'hertz'], kHz: ['kilohertz', 'kilohertz'], MHz: ['mégahertz', 'mégahertz'],
  Pa: ['pascal', 'pascals'], hPa: ['hectopascal', 'hectopascals'], kPa: ['kilopascal', 'kilopascals'], MPa: ['mégapascal', 'mégapascals'],
  m: ['mètre', 'mètres'], cm: ['centimètre', 'centimètres'], mm: ['millimètre', 'millimètres'], nm: ['nanomètre', 'nanomètres'], µm: ['micromètre', 'micromètres'], km: ['kilomètre', 'kilomètres'],
  s: ['seconde', 'secondes'], ms: ['milliseconde', 'millisecondes'], min: ['minute', 'minutes'], h: ['heure', 'heures'],
  Ω: ['ohm', 'ohms'], kΩ: ['kilo-ohm', 'kilo-ohms'], MΩ: ['méga-ohm', 'méga-ohms'],
  K: ['kelvin', 'kelvins'], T: ['tesla', 'teslas'], mT: ['milli tesla', 'milli teslas'], µT: ['micro tesla', 'micro teslas'], '°C': ['degré Celsius', 'degrés Celsius'],
};
const NOMS_UNITES = Object.keys(UNITES).sort((a, b) => b.length - a.length);
const ATOME = `(?:${NOMS_UNITES.join('|')})`;
const EXPO = '(?:[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)';
const SANS_LETTRE_AVANT = '(?<![\\p{L}\\d_])';
const SANS_LETTRE_APRES = '(?![\\p{L}₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻_])';

// Unité composée (mol·L⁻¹, g/mol, J·g⁻¹·°C⁻¹, m/s) ou unité seule avec exposant (s⁻¹, m²)
const RE_COMPOSEE = new RegExp(`${SANS_LETTRE_AVANT}${ATOME}${EXPO}?(?:[·/]${ATOME}${EXPO}?)+${SANS_LETTRE_APRES}`, 'gu');
const RE_SEULE_EXPO = new RegExp(`${SANS_LETTRE_AVANT}${ATOME}${EXPO}${SANS_LETTRE_APRES}`, 'gu');
// Unité après un nombre (5,0 mmol ; 100 mL ; 25 °C ; 10⁻³ mol)
const RE_APRES_NOMBRE = new RegExp(`(\\d+(?:[.,]\\d+)?)(${EXPO}?)(\\s*)(${ATOME})${SANS_LETTRE_APRES}`, 'gu');

function lireUnite(jeton) {
  const m = new RegExp(`^(${ATOME})(${EXPO})?$`, 'u').exec(jeton);
  if (!m) return null;
  const [, nom, e] = m;
  const mot = UNITES[nom][0];
  if (!e) return { mot, dessous: false };
  const signe = e[0] === '⁻' ? '⁻' : '';
  const n = sup(e.replace(/[⁻⁺]/, ''));
  if (signe) return { mot: n === '1' ? mot : `${mot} ${n === '2' ? 'carré' : n === '3' ? 'cube' : n}`, dessous: true };
  return { mot: n === '1' ? mot : n === '2' ? `${mot} carré` : n === '3' ? `${mot} cube` : `${mot} puissance ${n}`, dessous: false };
}

function unitesComposees(expr) {
  const morceaux = expr.split(/([·/])/);
  const dessus = [], dessous = [];
  let apresBarre = false;
  for (let k = 0; k < morceaux.length; k += 2) {
    const u = lireUnite(morceaux[k]);
    if (!u) return expr;
    if (k > 0 && morceaux[k - 1] === '/') apresBarre = true;
    (u.dessous || apresBarre ? dessous : dessus).push(u.mot);
  }
  const haut = dessus.length ? dessus.join(' ') : 'un';
  return dessous.length ? `${haut} par ${dessous.join(' et par ')}` : haut;
}

// Éléments chimiques usuels (pour ne lire comme une formule que ce qui en est une)
const ELEMENTS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'As', 'Se', 'Br', 'Rb', 'Sr', 'Ag', 'Ce', 'Cd', 'Sn', 'I', 'Ba', 'Pt', 'Au', 'Hg', 'Pb']
  .sort((a, b) => b.length - a.length);
const EL = `(?:${ELEMENTS.join('|')})`;
const MOTIF_FORMULE = new RegExp(`^(?:(?:${EL}|\\((?:${EL}(?:[₀-₉]+|\\d+)?)+\\))(?:[₀-₉]+|\\d+)?)+([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])?$`);
const FORMULES_SANS_CHIFFRE = new Set(['HCl', 'NaOH', 'NaCl', 'KOH', 'KCl', 'HF', 'HBr', 'HI', 'AgCl', 'CaCl']);
const FORMULES_UN_ELEMENT = /^(?:H|O|N|Cl|F|Br|I)(?:2|₂)$/;
const RE_CANDIDAT_FORMULE = /(?<![\p{L}\d_])[A-Z][A-Za-z0-9()₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]*/gu;

// Les lettres des formules sont épelées à la française : un « H » collé à un chiffre serait lu « heures » (« C2H6 »)
const NOM_LETTRE = { a: 'a', b: 'bé', c: 'cé', d: 'dé', e: 'e', f: 'effe', g: 'gé', h: 'ache', i: 'i', j: 'ji', k: 'ka', l: 'elle', m: 'emme', n: 'enne', o: 'o', p: 'pé',
  q: 'ku', r: 'erre', s: 'esse', t: 'té', u: 'u', v: 'vé', w: 'double vé', x: 'ixe', y: 'i grec', z: 'zède' };
const lettres = jeton => NOM_LETTRE[jeton.toLowerCase()] || jeton;

function lireFormule(jeton) {
  const m = MOTIF_FORMULE.exec(jeton);
  if (!m) return null;
  const charge = m[1] || '';
  const corps = charge ? jeton.slice(0, jeton.length - charge.length) : jeton;
  const nbElements = (corps.match(/[A-Z]/g) || []).length;
  const ok = charge || /[₀-₉]/.test(corps) || (/\d/.test(corps) && (nbElements >= 2 || FORMULES_UN_ELEMENT.test(corps))) || FORMULES_SANS_CHIFFRE.has(corps);
  if (!ok) return null;
  if (nbElements >= 5) return REMPLACEMENT_FORMULE.trim();      // formule longue (C₂H₅COO⁻…) : épelée, elle est incompréhensible ; on renvoie à l'écran
  // chaque symbole d'élément est épelé (« C₂H₅COOH » → « C 2 H 5 C O O H »), les indices deviennent des nombres
  let sortie = sub(corps).replace(/([A-Z][a-z]?)/g, ' $1 ').replace(/\(/g, ' ').replace(/\)/g, ' ').replace(/([A-Za-z])/g, ' $1 ');
  sortie = sortie.replace(/\s+/g, ' ').trim().split(' ').map(m => (/^[A-Za-z]$/.test(m) ? lettres(m) : m)).join(' ');
  if (charge) {
    const signe = charge.endsWith('⁺') ? 'plus' : 'moins';
    const n = sup(charge.slice(0, -1));
    sortie += ` ${n ? `${n} ` : ''}${signe}`;
  }
  return sortie;
}


// Noms de variables, indices collés et sigles des cours : le texte affiché (Rth, TFE, QvC…) serait lu comme un mot par la voix.
const LECTURES_FIXES = {
  Rth: 'erre té ache', TFE: 'té froid entrée', TFS: 'té froid sortie', TCE: 'té chaud entrée', TCS: 'té chaud sortie',
  QmF: 'ku emme froid', QmC: 'ku emme chaud', QvC: 'ku vé chaud', QvF: 'ku vé froid', Qv: 'ku vé', Qc: 'ku cé', Qf: 'ku effe',
  Vbase: 'vé base', Vacide: 'vé acide', Qmax: 'ku max', Qpompe: 'ku pompe', Qpuisage: 'ku puisage', Qvpompe: 'ku vé pompe', Qv_pompe_new: 'ku vé pompe nouveau',
  Tmarche: 'té marche', tmarche: 'té marche', Rmin: 'erre min', 'Rplâtre': 'erre plâtre', Rbrique: 'erre brique', Tchaud: 'té chaud', Tfroid: 'té froid',
  Tm: 'té emme', Ti: 'té i', Ta: 'té a', Tc: 'té cé', Tf: 'té effe', Text: 'té exte', Kp: 'ka pé',
  COP: 'cop', COPmax: 'cop max', EER: 'e e erre', PAC: 'pac', TOR: 'tor', MAX: 'max', PAS: 'pas', PI: 'pé i', ES: 'e esse', TP: 'té pé', PF: 'pé froid', PC: 'pé chaud', TD: 'té dé', ABS: 'a bé esse',
  HClO: 'ache cé elle o', Ks: 'ka esse', VE: 'vé e', cA: 'cé a', cB: 'cé bé', Veq: 'vé équivalent', 'Véq': 'vé équivalent', meau: 'emme eau', Ceau: 'cé eau', delay: 'délai', mole: 'molle', moles: 'molle', millimole: 'millimolle', millimoles: 'millimolle', molaire: 'molère', molaires: 'molère', équimolaire: 'équimolère', équimolaires: 'équimolère', Arduino: 'ardouino', 'θmoy': 'thêta moyen',
};
const RE_LECTURES_FIXES = new RegExp(`(?<![\\p{L}\\d_'’])(?:${Object.keys(LECTURES_FIXES).sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}\\d_])`, 'gu');

// Formules, calculs et équations de réaction ne sont PAS lus (épelés, ils sont incompréhensibles à l'oreille) : on renvoie à l'écran.
// Texte à dire pour une phrase affichée : sa version orale rédigée à la main (calculs décrits avec des mots) si elle existe
export const cleTexte = t => String(t).replace(/[\s\u00a0\u202f]+/g, ' ').trim();
export const texteOral = t => TEXTES_ORAUX[cleTexte(t)] ?? t;

export const REMPLACEMENT_FORMULE = ', voir la formule écrite, ';
const REMPLACEMENT_REACTION = ", voir l'équation de réaction écrite, ";
const OPERANDE = String.raw`(?:[\p{L}\d₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺.,_|′″\uE000]+(?:\([^()]*\))?|\([^()]*\))`;
const RE_EXPRESSION = new RegExp(`${OPERANDE}(?:\\s*[=+−×·/]\\s*${OPERANDE})+`, 'gu');
const NOMBRE = String.raw`[−-]?\d[\d.,]*(?:\s*×\s*10[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]*`;
const UNITE_BRUTE = String.raw`[\p{L}µ°]+[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]*(?:[·/][\p{L}µ°]+[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]*)*`;
// « Y = 50 », « M = 249,68 g·mol⁻¹ », « n(X) = 4,0 mmol » : une grandeur égale à un nombre se lit ; tout le reste est un calcul
const RE_EGALITE_SIMPLE = new RegExp(`^[^=+×/−]*=\\s*${NOMBRE}(?:\\s*${UNITE_BRUTE})?$`, 'u');
const RE_RESULTAT = new RegExp(`=\\s*(${NOMBRE})$`, 'u');
const ESPECE = String.raw`(?:\d+\s)?[\p{L}\d₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻()]+`;
const RE_REACTION = new RegExp(`${ESPECE}(?:\\s\\+\\s${ESPECE})*\\s*(?:→|⟶|⟹|⇌|⇄|↔)\\s*${ESPECE}(?:\\s\\+\\s${ESPECE})*`, 'gu');

function masquerFormules(t) {
  t = t.replace(RE_REACTION, REMPLACEMENT_REACTION);
  t = t.replace(RE_EXPRESSION, m => {
    const fin = (/[.,;]+$/.exec(m) || [''])[0];
    const corps = fin ? m.slice(0, m.length - fin.length) : m;
    if (!corps.includes('=') || RE_EGALITE_SIMPLE.test(corps)) return m;
    // « Vbase + Vacide = 100 mL » : le calcul est renvoyé à l'écran, le résultat chiffré reste lu
    const fin2 = RE_RESULTAT.exec(corps);
    if (fin2 && /[+×·/−]/.test(corps.slice(0, fin2.index))) return `${REMPLACEMENT_FORMULE}égale ${fin2[1]}${fin}`;
    return REMPLACEMENT_FORMULE + fin;
  });
  return t.replace(/\uE000/g, REMPLACEMENT_FORMULE);
}

export function prononcer(texteAffiche) {
  let t = String(texteAffiche ?? '');
  t = t.replace(/[\u00a0\u202f]/g, ' ').replace(/μ/g, 'µ').replace(/[’‘]/g, "'").replace(/[«»“”]/g, '');
  t = masquerFormules(t);

  // 0. Variables et sigles connus ; « il y a » : la voix marquerait une pause entre « y » et « a »
  t = t.replace(/(?<![\p{L}\d_'])([Yy]) a(?=[\s,.;:?!-]|$)/gu, '$1a');
  t = t.replace(RE_LECTURES_FIXES, m => LECTURES_FIXES[m]);
  t = t.replace(/(?<![\p{L}\d_])\bif\b/gu, 'si').replace(/(?<![\p{L}\d_])else(?![\p{L}\d_])/gu, 'sinon');
  t = t.replace(/10ˣ/g, 'dix puissance x').replace(/\|([^|]+)\|/g, 'valeur absolue de $1').replace(/±/g, ' plus ou moins ');

  // 0b. « P en Pa », « h en m » : la grandeur est nommée avant son unité (le symbole seul ne dit rien à l'oreille) ; l'unité est dite en toutes lettres
  const SYM = "(?<![\\p{L}\\d_'])";
  t = t.replace(new RegExp(`${SYM}(?<!pression )(?<!pression absolue )P en (?=[hkM]?Pa(?![\\p{L}]))`, 'gu'), 'la pression P en ');
  t = t.replace(new RegExp(`${SYM}(?<!hauteur )(?<!profondeur )(?<!altitude )h en (?=(?:c|m)?m(?![\\p{L}\\d]))`, 'gu'), 'la hauteur h en ');
  t = t.replace(new RegExp(`${SYM}(?<!température )T en (?=(?:K(?![\\p{L}])|°C))`, 'gu'), 'la température T en ');
  t = t.replace(new RegExp(`${SYM}(?<!volume )V en (?=(?:L|mL|dL|m³)(?![\\p{L}\\d]))`, 'gu'), 'le volume V en ');
  t = t.replace(new RegExp(`${SYM}(?<!masse )m en (?=(?:kg|g|mg)(?![\\p{L}\\d]))`, 'gu'), 'la masse m en ');
  t = t.replace(new RegExp(`(?<![\\p{L}\\d_])en (${ATOME})${SANS_LETTRE_APRES}(?![·/])`, 'gu'), (_, u) => `en ${UNITES[u][0]}`);

  // 1. Unités composées, puis unités après un nombre
  t = t.replace(/%\s*\/\s*m(?![\p{L}\d])/gu, 'pour cent par mètre').replace(/%\s*\/\s*°C/g, 'pour cent par degré Celsius');
  t = t.replace(RE_COMPOSEE, m => unitesComposees(m));
  t = t.replace(RE_SEULE_EXPO, m => unitesComposees(m));
  t = t.replace(RE_APRES_NOMBRE, (_, nombre, expo, esp, unite) => {
    const x = parseFloat(nombre.replace(',', '.'));
    const pluriel = !expo && Number.isFinite(x) && x >= 2;
    return `${nombre}${expo}${esp || ' '}${UNITES[unite][pluriel ? 1 : 0]}`;
  });
  t = t.replace(/°C/g, ' degrés Celsius ').replace(/\s*%/g, ' pour cent');

  // 2. Formules chimiques (avant les exposants : « SO₄²⁻ » contient un exposant qui est une charge)
  t = t.replace(RE_CANDIDAT_FORMULE, m => {
    let corps = m, queue = '';
    // la parenthèse fermante qui suit la formule (« n(C₂H₅COOH) ») ne lui appartient pas
    while (corps.endsWith(')') && (corps.match(/\(/g) || []).length < (corps.match(/\)/g) || []).length) { queue = ')' + queue; corps = corps.slice(0, -1); }
    const f = lireFormule(corps);
    return f == null ? m : f + queue;
  });

  // 2b. Lettres isolées (variables : T, Q, R, Y…), lettre + chiffre (T1, T2), lettres grecques, crochets de concentration, signes restants
  t = t.replace(/(?<![\p{L}\d_'])([A-Z])(\d+)(?![\p{L}\d])/gu, (_, l, n) => `${lettres(l)} ${n}`);
  t = t.replace(/(?<![\p{L}\d_'])([A-Z])(?![\p{L}\d_']|\s+a-t-)/gu, (_, l) => lettres(l));
  t = t.replace(/[✓✗🔍▶]/gu, '').replace(/⇒/g, ' donc ').replace(/Σ/g, ' somme des ').replace(/＋/g, ' plus ').replace(/½/g, ' un demi ').replace(/γ/g, ' gamma ').replace(/𝒫/g, 'P').replace(/[★✕]/g, '').replace(/E°/g, 'e zéro ').replace(/σ/g, ' sigma ').replace(/α/g, ' alpha ').replace(/τ/g, ' tau ').replace(/η/g, ' êta ').replace(/λ/g, ' lambda ').replace(/θ/g, ' thêta ').replace(/φ/g, ' phi ').replace(/π/g, ' pi ').replace(/′/g, ' prime').replace(/″/g, ' seconde');
  t = t.replace(/\[([^\]]+)\]/g, ' concentration en $1 ').replace(/⬜/g, ', ').replace(/_/g, ' ').replace(/…/g, '.');
  t = t.replace(/(\d)\s*°(?![A-Za-z])/g, '$1 degrés');
  t = t.replace(/(\d+(?:\s*–\s*\d+){2,})/g, m => m.replace(/\s*–\s*/g, ', ')).replace(/(\d)\s*–\s*(\d)/g, '$1 à $2').replace(/\s–\s/g, ', ');
  t = t.replace(/(\d)\+(\d)/g, '$1 plus $2').replace(/(\d)-(?=\d)/g, '$1, ');
  t = t.replace(/\s*\/\s*/g, ' sur ');

  // 3. Puissances de dix et exposants restants
  t = t.replace(/(\d)\s*[×x]\s*10([⁻⁺]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, a, s, e) => `${a} fois dix puissance ${motsExposant(s, e)}`);
  t = t.replace(/10([⁻⁺]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, s, e) => `dix puissance ${motsExposant(s, e)}`);
  t = t.replace(/([⁻⁺]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, s, e) => {
    if (!s && e === '²') return ' au carré ';
    if (!s && e === '³') return ' au cube ';
    return ` puissance ${motsExposant(s, e)} `;
  });
  t = t.replace(/⁺/g, ' plus ').replace(/⁻/g, ' moins ');
  t = t.replace(/[₀-₉]+/g, m => ` ${sub(m)} `);

  // 4. Sigles et symboles
  t = t.replace(/(?<![\p{L}\d])([pP]?)K([abse])(?![\p{L}\d])/gu, (_, p, l) => `${p ? 'pé ' : ''}ka ${lettres(l)}`);
  t = t.replace(/(?<![\p{L}\d])pH(?![\p{L}\d])/g, 'pé ache');
  t = t.replace(/⟶|→|⟹/g, ' donne ').replace(/⇌|⇄|↔/g, ' en équilibre avec ');
  t = t.replace(/≈/g, ' environ ').replace(/≥/g, ' supérieur ou égal à ').replace(/≤/g, ' inférieur ou égal à ').replace(/≠/g, ' différent de ');
  t = t.replace(/Δ/g, 'delta ').replace(/×/g, ' fois ').replace(/·/g, ' fois ');
  t = t.replace(/\s=\s/g, ' égale ').replace(/\s\+\s/g, ' plus ').replace(/\s−\s/g, ' moins ').replace(/\s<\s/g, ' inférieur à ').replace(/\s>\s/g, ' supérieur à ');
  t = t.replace(/(^|[\s(=])[−-](?=\d)/g, '$1moins ');
  t = t.replace(/−/g, ' moins ');

  // 5. Parenthèses → courtes pauses ; nettoyage
  t = t.replace(/\s*\(\s*/g, ', ').replace(/\s*\)\s*/g, ', ');
  t = t.replace(/(voir la formule écrite)(?:[,\s]*(?:donc|et|puis|soit)?[,\s]*voir la formule écrite)+/g, '$1').replace(/:\s*,/g, ':').replace(/,\s*$/, '');
  t = t.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').replace(/(,\s*){2,}/g, ', ').replace(/,\s*([.;:!?])/g, '$1').replace(/^[,\s]+/, '').trim();
  return t;
}

// ─────────────────────────────────────────────────────────────────
//  Découpage en phrases courtes (positions dans le texte affiché, pour la surbrillance)
// ─────────────────────────────────────────────────────────────────
export function decouperPhrases(texte, max = 200) {
  const sortie = [];
  const pousser = (d, f) => {
    let a = d, b = f;
    while (a < b && /\s/.test(texte[a])) a++;
    while (b > a && /\s/.test(texte[b - 1])) b--;
    if (b <= a) return;
    const seg = texte.slice(a, b);
    if (!/[\p{L}\d\uE000]/u.test(seg)) return;
    if (seg.length <= max) { sortie.push({ debut: a, fin: b, texte: seg }); return; }
    let coupe = -1;
    for (const sep of [/[;:]\s/g, /,\s/g, /\s/g]) {
      let meilleur = -1, k;
      while ((k = sep.exec(seg)) && k.index + (k[0].length > 1 ? 1 : 0) <= max) meilleur = k.index + (k[0].length > 1 ? 1 : 0);
      if (meilleur >= 20) { coupe = meilleur; break; }
    }
    if (coupe < 0) coupe = max;
    pousser(a, a + coupe);
    pousser(a + coupe, b);
  };
  const re = /[.!?…]+(?=\s|$)/g;
  let debut = 0, m;
  while ((m = re.exec(texte))) { pousser(debut, m.index + m[0].length); debut = m.index + m[0].length; }
  pousser(debut, texte.length);
  return sortie;
}

// ─────────────────────────────────────────────────────────────────
//  Choix de la voix : française et LOCALE uniquement (les voix « en ligne » envoient le texte à un tiers et ne marchent pas hors ligne)
// ─────────────────────────────────────────────────────────────────
const PREFEREES = ['Amélie', 'Thomas', 'Audrey', 'Aurélie', 'Hortense', 'Julie', 'Paul', 'Marie'];
export function choisirVoix(voix) {
  const liste = Array.from(voix || []).filter(v => v && v.localService && /^fr/i.test(String(v.lang || '').replace('_', '-')));
  if (!liste.length) return null;
  const rangPrefere = v => PREFEREES.findIndex(n => (v.name || '').includes(n));       // -1 si absente ; plus petit = préféré
  const note = v => (/^fr-FR$/i.test(String(v.lang).replace('_', '-')) ? 4 : 0)
    + (rangPrefere(v) >= 0 ? 2 + (PREFEREES.length - rangPrefere(v)) / 10 : 0)
    + (/enhanced|premium|améliorée/i.test(v.name || '') ? 1 : 0);
  return liste.slice().sort((a, b) => note(b) - note(a))[0];
}

// ─────────────────────────────────────────────────────────────────
//  Empreinte d'une phrase PRONONCÉE : nom du fichier audio enregistré (public/audio/lecture/<empreinte>.mp3).
//  Même fonction côté site et côté fabrication des enregistrements : si le texte prononcé change, l'empreinte change et la phrase
//  retombe automatiquement sur la voix du navigateur (jamais un vieil enregistrement qui ne correspond plus au texte).
// ─────────────────────────────────────────────────────────────────
export function empreinte(texte) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let k = 0; k < texte.length; k++) {
    const c = texte.charCodeAt(k);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
export const DOSSIER_AUDIO = 'audio/lecture/';

// ─────────────────────────────────────────────────────────────────
//  File d'attente de lecture. synth = window.speechSynthesis, Utterance = SpeechSynthesisUtterance (injectables pour les tests).
//  Chaque phrase est jouée avec son enregistrement si urlAudio(phrase) en donne un (un seul élément audio réutilisé : iOS n'autorise
//  la lecture que sur l'élément « débloqué » par le clic), sinon avec la voix du navigateur (si elle existe), sinon elle est sautée.
//  cancel() déclenche aussi « end » sur les anciennes phrases : le jeton les neutralise (sinon la lecture repartirait toute seule).
//  La pause d'une phrase de voix navigateur est un arrêt avec mémoire (synth.pause() est peu fiable, notamment sur Android) ;
//  celle d'un enregistrement est une vraie pause de l'élément audio.
// ─────────────────────────────────────────────────────────────────
export function creerLecteur({ synth, Utterance, voix = null, lang = 'fr-FR', vitesse = VITESSES.normal, phrases, onPhrase = () => {}, onFin = () => {}, onErreur = () => {}, attendre = fn => setTimeout(fn, 40), audio = null, urlAudio = null }) {
  let i = 0, jeton = 0, etat = 'arret', enAudio = false;
  const suivante = () => { i++; dire(); };
  const parlerNavigateur = mien => {
    if (!synth || !Utterance) { suivante(); return; }
    const u = new Utterance(phrases[i].parle);
    u.lang = lang;
    if (voix) u.voice = voix;
    u.rate = vitesse;
    u.onend = () => { if (mien !== jeton || etat !== 'lecture') return; suivante(); };
    u.onerror = e => {
      if (mien !== jeton) return;
      if (e && (e.error === 'canceled' || e.error === 'interrupted')) return;
      etat = 'arret'; onPhrase(-1); onErreur(e);
    };
    synth.speak(u);
  };
  const dire = () => {
    if (etat !== 'lecture') return;
    if (i >= phrases.length) { etat = 'arret'; enAudio = false; onPhrase(-1); onFin(); return; }
    const mien = ++jeton;
    const url = audio && urlAudio ? urlAudio(phrases[i]) : null;
    onPhrase(i);
    if (!url) { enAudio = false; parlerNavigateur(mien); return; }
    enAudio = true;
    const secours = () => { if (mien !== jeton || etat !== 'lecture') return; enAudio = false; parlerNavigateur(mien); };   // fichier introuvable ou lecture refusée
    audio.onended = () => { if (mien !== jeton || etat !== 'lecture') return; suivante(); };
    audio.onerror = secours;
    audio.src = url;
    audio.playbackRate = vitesse / VITESSES.normal;
    const r = audio.play();
    if (r && r.catch) r.catch(secours);
  };
  const couper = () => { jeton++; if (audio) { audio.onended = null; audio.onerror = null; audio.pause(); } if (synth) synth.cancel(); };
  // Un enregistrement se lance tout de suite (iOS exige que la lecture parte du clic) ; la voix du navigateur attend un instant après cancel()
  const relancer = () => { couper(); if (audio && urlAudio && phrases[i] && urlAudio(phrases[i])) dire(); else attendre(dire); };
  return {
    demarrer(depuis = 0) { i = depuis; etat = 'lecture'; relancer(); },
    pause() {
      if (etat !== 'lecture') return;
      etat = 'pause';
      if (enAudio && audio) { audio.pause(); return; }
      jeton++; if (synth) synth.cancel();
    },
    reprendre() {
      if (etat !== 'pause') return;
      etat = 'lecture';
      if (enAudio && audio) { const r = audio.play(); if (r && r.catch) r.catch(() => { enAudio = false; relancer(); }); return; }
      relancer();
    },
    arreter() { if (etat === 'arret') return; etat = 'arret'; enAudio = false; couper(); onPhrase(-1); },
    regler(v) {
      vitesse = v;
      if (enAudio && audio) { audio.playbackRate = v / VITESSES.normal; return; }
      if (etat === 'lecture') relancer();
    },
    etat: () => etat,
    phrase: () => i,
  };
}
