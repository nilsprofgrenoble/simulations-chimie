// Modèle de la simulation 428 « Lumière : spectre électromagnétique, sources et photons » (première STL, PCM).
// Constantes usuelles du programme ; spectres des sources simplifiés (formes qualitatives) ; niveaux d'énergie du potassium arrondis (tables).
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const C = 3.00e8, H = 6.63e-34, EV = 1.60e-19;
export const HC_EVNM = H * C / EV * 1e9; // ≈ 1 243 eV·nm

export const frequence = lam => C / lam;              // lam en m → Hz
export const longueurOnde = f => C / f;               // f en Hz → m
export const energieJ = f => H * f;                   // J
export const energieEV = f => H * f / EV;             // eV
export const lambdaDeltaE = dEeV => H * C / (dEeV * EV); // m

// écriture scientifique française : 3,00 × 10⁸
const EXP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export function sci(v, cs = 3) {
  if (!Number.isFinite(v) || v === 0) return Number.isFinite(v) ? '0' : '—';
  let e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e;
  let ms = m.toFixed(cs - 1);
  if (Math.abs(Number(ms)) >= 10) { e += 1; m = v / 10 ** e; ms = m.toFixed(cs - 1); }
  if (e === 0) return ms.replace('.', ',');
  return `${ms.replace('.', ',')} × 10${String(e).split('').map(ch => EXP[ch]).join('')}`;
}
// longueur d'onde lisible avec une unité adaptée
export function lamTexte(lam) {
  const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm']];
  for (const [k, n] of u) if (lam >= k * 0.999) { const v = lam / k; return `${nbf(v, v >= 100 ? 0 : v >= 10 ? 1 : 2)} ${n}`; }
  return `${nbf(lam / 1e-12, 3)} pm`;
}

// domaines du spectre électromagnétique (bornes conventionnelles en longueur d'onde dans le vide)
export const DOMAINES = [
  { id: 'gamma', nom: 'rayons gamma', min: 0, max: 1e-11, coul: '#7c3aed', usage: 'radiothérapie, stérilisation du matériel médical' },
  { id: 'x', nom: 'rayons X', min: 1e-11, max: 1e-8, coul: '#6366f1', usage: 'radiographie, contrôle des bagages' },
  { id: 'uv', nom: 'ultraviolets (UV)', min: 1e-8, max: 4e-7, coul: '#a855f7', usage: 'désinfection de l’eau, lampes à UV, bronzage' },
  { id: 'visible', nom: 'visible', min: 4e-7, max: 8e-7, coul: '#16a34a', usage: 'vision, éclairage, lasers de pointage' },
  { id: 'ir', nom: 'infrarouges (IR)', min: 8e-7, max: 1e-3, coul: '#dc2626', usage: 'caméras thermiques, chauffage, fibres optiques' },
  { id: 'mo', nom: 'micro-ondes', min: 1e-3, max: 1, coul: '#ea580c', usage: 'Wi-Fi, téléphonie mobile, radars' },
  { id: 'radio', nom: 'ondes radio', min: 1, max: Infinity, coul: '#b45309', usage: 'radio FM et AM, télécommandes de portail' },
];
export const domaine = lam => DOMAINES.find(d => lam >= d.min && lam < d.max) || DOMAINES[DOMAINES.length - 1];
export const visible = lamNm => lamNm >= 400 && lamNm <= 800;

// couleur perçue (approximation usuelle) d'une radiation de longueur d'onde lamNm (nm), en #rrggbb
export function couleurLam(l) {
  let r = 0, g = 0, b = 0;
  if (l >= 380 && l < 440) { r = -(l - 440) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; }
  else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else if (l <= 800) { r = 1; }
  let k = 1; if (l < 420) k = 0.35 + 0.65 * (l - 380) / 40; else if (l > 700) k = Math.max(0.25, 0.35 + 0.65 * (800 - l) / 100);
  if (l < 380 || l > 800) k = 0;
  const h = v => Math.round(255 * Math.max(0, Math.min(1, v * k))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}
export function nomCouleur(l) {
  if (l < 400) return 'ultraviolet (invisible)'; if (l < 450) return 'violet'; if (l < 490) return 'bleu'; if (l < 560) return 'vert';
  if (l < 590) return 'jaune'; if (l < 630) return 'orange'; if (l <= 800) return 'rouge'; return 'infrarouge (invisible)';
}

// ---------- sources de lumière : intensité relative I(λ) entre 380 et 800 nm (formes simplifiées) ----------
const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const planck = (lnm, T) => { const l = lnm * 1e-9; return 1 / (l ** 5 * (Math.exp(1.4388e-2 / (l * T)) - 1)); };
const normPlanck = T => { let m = 0; for (let l = 380; l <= 800; l += 2) m = Math.max(m, planck(l, T)); return m; };
const N2800 = normPlanck(2800), N5800 = normPlanck(5800);
export const SOURCES = [
  { id: 'incand', nom: 'lampe à incandescence (filament à 2 800 K)', type: 'continu', I: l => planck(l, 2800) / N2800 },
  { id: 'soleil', nom: 'Soleil (surface à 5 800 K)', type: 'continu', I: l => planck(l, 5800) / N5800 },
  { id: 'led', nom: 'LED blanche', type: 'continu', I: l => Math.min(1, gauss(l, 452, 11) + 0.62 * gauss(l, 565, 55)) },
  { id: 'cadmium', nom: 'lampe spectrale au cadmium', type: 'raies', raies: [[468, 0.55], [480, 0.75], [509, 1], [644, 0.9]] },
  { id: 'laser', nom: 'laser vert (532 nm)', type: 'raies', raies: [[532, 1]], fin: 0.6 },
];
export const source = id => SOURCES.find(s => s.id === id) || SOURCES[0];
export function intensite(src, l) {
  if (src.type === 'continu') return src.I(l);
  return Math.min(1, src.raies.reduce((a, [m, k]) => a + k * gauss(l, m, src.fin || 1.2), 0));
}

// ---------- solutions colorées : absorbance A(λ) (bande d'absorption simplifiée), transmission = 10^(−A) ----------
export const SOLUTIONS = [
  { id: 'tartrazine', nom: 'tartrazine (E102)', max: 427, larg: 38, Amax: 1.6, vue: 'jaune', coulVue: '#eab308' },
  { id: 'allura', nom: 'rouge allura (E129)', max: 504, larg: 42, Amax: 1.6, vue: 'rouge', coulVue: '#dc2626' },
  { id: 'bleu', nom: 'bleu patenté V (E131)', max: 638, larg: 32, Amax: 1.8, vue: 'bleue', coulVue: '#2563eb' },
];
export const solution = id => SOLUTIONS.find(s => s.id === id) || SOLUTIONS[0];
export const transmission = (sol, l) => 10 ** (-sol.Amax * gauss(l, sol.max, sol.larg));

// ---------- atome de potassium : niveaux d'énergie (eV, fondamental pris à 0) et transitions observées ----------
export const NIVEAUX = [
  { n: 1, E: 0, nom: 'fondamental' }, { n: 2, E: 1.61 }, { n: 3, E: 2.61 }, { n: 4, E: 2.67 }, { n: 5, E: 3.06 },
];
export const niveau = n => NIVEAUX.find(v => v.n === n);
// transitions permises (les autres sont très improbables : règles de sélection, hors programme)
export const TRANSITIONS = [[2, 1], [5, 1], [3, 2], [4, 2], [5, 3], [5, 4]];
export function transition(haut, bas) {
  const dE = niveau(haut).E - niveau(bas).E, lam = lambdaDeltaE(dE);
  return { haut, bas, dE, lam, lamNm: lam * 1e9, f: C / lam };
}
export const RAIES_K = TRANSITIONS.map(([h, b]) => transition(h, b));

// raies visibles principales de quelques éléments (nm, valeurs arrondies de tables)
export const ELEMENTS = [
  { id: 'li', nom: 'lithium', raies: [610, 671] },
  { id: 'k', nom: 'potassium', raies: [404, 767] },
  { id: 'ca', nom: 'calcium', raies: [423] },
  { id: 'ba', nom: 'baryum', raies: [554] },
  { id: 'cu', nom: 'cuivre', raies: [510, 515, 522] },
  { id: 'cd', nom: 'cadmium', raies: [468, 480, 509, 644] },
];

// ---------- défis ----------
const FREQS = [
  { f: 9.8e7, t: '98,0 MHz', ctx: 'un émetteur de radio FM' }, { f: 3.5e9, t: '3,5 GHz', ctx: 'une antenne de téléphonie 5G' },
  { f: 5.0e9, t: '5,0 GHz', ctx: 'un radar météorologique' }, { f: 3.0e13, t: '3,0 × 10¹³ Hz', ctx: 'le rayonnement d’un corps humain' },
  { f: 5.0e14, t: '5,0 × 10¹⁴ Hz', ctx: 'une lumière orangée' }, { f: 7.5e14, t: '7,5 × 10¹⁴ Hz', ctx: 'une lumière violette' },
  { f: 1.2e15, t: '1,2 × 10¹⁵ Hz', ctx: 'une lampe à UV de désinfection' }, { f: 3.0e18, t: '3,0 × 10¹⁸ Hz', ctx: 'un appareil de radiographie' },
];
export function tirageLambdaEM(R = Math.random) { const q = FREQS[Math.floor(R() * FREQS.length)]; return { ...q, rep: '' }; }
export const attenduLambdaEM = q => C / q.f;
const proche = (x, v, r = 0.03) => Math.abs(x - v) <= r * Math.abs(v);
export function diagLambdaEM(q, x) {
  const v = attenduLambdaEM(q);
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Entrez une longueur d’onde positive, en mètres (ex. 3,0e-7).' };
  if (proche(x, v)) {
    if (!q.repDom) return { ok: false, msg: 'Il manque le domaine : situez votre longueur d’onde sur le spectre électromagnétique et choisissez-le.' };
    if (q.repDom !== domaine(v).id) return { ok: false, msg: `Votre longueur d’onde est juste, mais pas le domaine : comparez-la aux bornes (visible de 400 à 800 nm, micro-ondes de 1 mm à 1 m…).` };
    return { ok: true, msg: `✓ λ = ${sci(v, 2)} m : domaine ${domaine(v).nom}.` };
  }
  if (proche(x, C * q.f)) return { ok: false, msg: 'On divise la célérité par la fréquence : λ = c divisé par f.' };
  if (proche(x, q.f / C)) return { ok: false, msg: 'Fraction renversée : λ = c divisé par f.' };
  for (const k of [1e3, 1e6, 1e9, 1e-3, 1e-6, 1e-9]) if (proche(x, v * k)) return { ok: false, msg: 'Le résultat est demandé en mètres, avec c = 3,00 × 10⁸ m/s et f en Hz : vérifiez les puissances de 10.' };
  for (const k of [10, 0.1, 100, 0.01]) if (proche(x, v * k)) return { ok: false, msg: 'Erreur de puissance de 10 : c = 3,00 × 10⁸ m/s.' };
  return { ok: false, msg: 'λ = c divisé par f, avec c = 3,00 × 10⁸ m/s et f en hertz.' };
}
const LAMS = [310, 405, 450, 532, 590, 780, 940, 1550];
export function tiragePhoton(R = Math.random) { return { lamNm: LAMS[Math.floor(R() * LAMS.length)], rep: '' }; }
export const attenduPhoton = q => H * C / (q.lamNm * 1e-9) / EV;
export function diagPhoton(q, x) {
  const v = attenduPhoton(q), J = v * EV;
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Entrez une énergie positive, en électronvolts (eV).' };
  if (proche(x, v)) return { ok: true, msg: `✓ E = ${nbf(v, 2)} eV (${sci(J, 3)} J).` };
  if (proche(x, J)) return { ok: false, msg: 'C’est l’énergie en joules : divisez par 1,60 × 10⁻¹⁹ pour l’avoir en eV.' };
  if (proche(x, v * 1e9) || proche(x, J * 1e9)) return { ok: false, msg: 'La longueur d’onde doit être en mètres : λ = ' + q.lamNm + ' × 10⁻⁹ m.' };
  if (proche(x, H * C / (q.lamNm * 1e-9) * EV) || proche(x, 1 / v)) return { ok: false, msg: 'Pour passer des joules aux eV, on divise par 1,60 × 10⁻¹⁹.' };
  for (const k of [10, 0.1, 100, 0.01, 1000, 0.001]) if (proche(x, v * k)) return { ok: false, msg: 'Erreur de puissance de 10 : vérifiez λ en mètres et les constantes.' };
  return { ok: false, msg: 'f = c divisé par λ, puis E = h × f (en J), puis division par 1,60 × 10⁻¹⁹ pour l’avoir en eV.' };
}
