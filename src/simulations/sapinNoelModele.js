// ====================================================
//  Modèle du jeu 461 « Le sapin de la Paillasse » (jeu de Noël). Module pur, testé par sapinNoelModele.test.mjs.
//  1. La guirlande : pH d'une solution d'acide fort (HCl) ou de base forte (NaOH) après dilution, teinte d'un indicateur universel.
//  2. Les boules qui clignotent : préparation des solutions A, B, C de la réaction de Briggs-Rauscher
//     (concentrations de la recette MIT OpenCourseWare « Chemistry behind the magic » : H2O2 ≈ 4 mol/L, KIO3 0,20 mol/L, acide malonique 0,15 mol/L).
//  3. L'étoile : programme Arduino qui fait clignoter une DEL (broche, deux delay()).
// ====================================================

export const KE = 1.0e-14;                       // produit ionique de l'eau à 25 °C
export const C_MERE = 0.10;                      // mol/L, acide chlorhydrique S0 et soude S0'
export const PIPETTES = [1, 2, 5, 10, 20];       // mL, pipettes jaugées
export const FIOLES = [50, 100, 200];            // mL, fioles jaugées
export const CIBLES = [1, 3, 5, 7, 9, 11, 13];   // pH visés par les 7 boules de la guirlande
export const TOL_PH = 0.2;                       // écart de pH toléré pour une boule

// Solution : { type: 'acide' | 'base' | 'eau', c } (c en mol/L : concentration apportée d'acide fort ou de base forte)
export const SOURCES = {
  acide: { type: 'acide', c: C_MERE },
  base: { type: 'base', c: C_MERE },
  eau: { type: 'eau', c: 0 },
};

// Dilution : on prélève Vp (mL) et on complète à Vf (mL). L'eau reste de l'eau.
export function diluer(sol, Vp, Vf) {
  if (!sol || sol.type === 'eau') return { type: 'eau', c: 0 };
  if (!(Vp > 0) || !(Vf > 0) || Vp > Vf) return null;
  return { type: sol.type, c: sol.c * Vp / Vf };
}

// pH à 25 °C, acide fort ou base forte totalement dissociés, autoprotolyse de l'eau comprise :
// acide : [H3O+] = (c + √(c² + 4 Ke)) / 2 ; base : [HO-] = même expression, [H3O+] = Ke / [HO-].
export function pHde(sol) {
  if (!sol) return NaN;
  if (sol.type === 'eau' || !(sol.c > 0)) return 7;
  const x = (sol.c + Math.sqrt(sol.c * sol.c + 4 * KE)) / 2;
  const h = sol.type === 'acide' ? x : KE / x;
  return -Math.log10(h);
}

// Teintes indicatives d'un indicateur universel (elles varient selon les fabricants) : interpolation entre des repères.
const REPERES = [
  [1, [205, 35, 52]], [2, [226, 62, 45]], [3, [240, 104, 42]], [4, [246, 150, 40]], [5, [244, 192, 44]],
  [6, [216, 214, 52]], [7, [72, 170, 72]], [8, [34, 156, 128]], [9, [40, 120, 196]], [10, [52, 84, 184]],
  [11, [86, 62, 170]], [12, [104, 46, 150]], [13, [112, 36, 132]], [14, [96, 28, 112]],
];
export function teinteIndicateur(pH) {
  const p = Math.min(14, Math.max(1, Number.isFinite(pH) ? pH : 7));
  let i = 0;
  while (i < REPERES.length - 2 && p > REPERES[i + 1][0]) i++;
  const [p0, a] = REPERES[i], [p1, b] = REPERES[i + 1];
  const t = Math.min(1, Math.max(0, (p - p0) / (p1 - p0)));
  const m = a.map((v, k) => Math.round(v + (b[k] - v) * t));
  return `rgb(${m[0]}, ${m[1]}, ${m[2]})`;
}

// Écriture française d'un nombre (virgule, n chiffres après la virgule)
export const fr = (x, n = 1) => (Number.isFinite(x) ? x.toFixed(n).replace('.', ',').replace('-', '−') : '—');
// Concentration lisible : 0,10 ; 1,0 × 10⁻³…
const EXP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export function fmtC(c) {
  if (!(c > 0)) return '0';
  if (c >= 0.01) return String(Number(c.toPrecision(2))).replace('.', ',');
  const e = Math.floor(Math.log10(c) + 1e-9), m = c / 10 ** e;
  return `${m.toFixed(1).replace('.', ',')} × 10${String(e).split('').map(ch => EXP[ch]).join('')}`;
}

// Préparer une boule : source (solution), pipette (ou 'direct'), fiole → solution, pH, réussite et message.
export function preparerBoule(cible, source, Vp, Vf) {
  // Vp === 'direct' : on verse la solution prélevée telle quelle, sans la diluer
  const sol = !source ? null : source.type === 'eau' ? { type: 'eau', c: 0 } : Vp === 'direct' ? { ...source } : diluer(source, Vp, Vf);
  if (!sol) return { ok: false, sol: null, pH: NaN, msg: 'Choisis une pipette et une fiole.' };
  const pH = pHde(sol);
  const ok = Math.abs(pH - cible) <= TOL_PH;
  if (ok) return { ok, sol, pH, msg: `Bravo : pH ${fr(pH)}, la boule prend la bonne couleur.` };
  let msg;
  if (cible === 7) msg = sol.type === 'eau' ? '' : `pH ${fr(pH)} : une solution ${sol.type === 'acide' ? "d'acide" : 'de soude'}, même diluée, ne donne pas une solution neutre avec cette verrerie. Que reste-t-il pour obtenir pH 7 ?`;
  else if (sol.type === 'eau') msg = `L'eau déminéralisée fraîche donne pH 7, pas pH ${cible}.`;
  else if (sol.type === 'acide' && cible > 7) msg = `pH ${fr(pH)} : une solution d'acide, même très diluée, a un pH inférieur à 7. Pour pH ${cible}, pars de la soude.`;
  else if (sol.type === 'base' && cible < 7) msg = `pH ${fr(pH)} : une solution de soude, même très diluée, a un pH supérieur à 7. Pour pH ${cible}, pars de l'acide.`;
  else {
    const tropDilue = sol.type === 'acide' ? pH > cible : pH < cible;
    msg = `pH ${fr(pH)} au lieu de ${cible} : ${tropDilue ? 'tu as trop dilué' : 'pas assez dilué'}.`;
    const besoin = Math.abs(cible - pHde(source));   // écart de pH à gagner depuis la solution prélevée
    if (!tropDilue && 10 ** besoin > 1.05 * Math.max(...FIOLES) / Math.min(...PIPETTES)) msg += ` Il faudrait diluer ${Math.round(10 ** besoin).toLocaleString('fr-FR')} fois : avec cette verrerie, on dilue au plus 200 fois d'un coup. Pars d'une solution déjà diluée (dilutions successives).`;
  }
  return { ok, sol, pH, msg };
}

// ---------------- 2. Briggs-Rauscher ----------------
export const M_KIO3 = 214.0;        // g/mol
export const M_MALO = 104.1;        // g/mol, acide malonique CH2(COOH)2
export const C_H2O2_COMM = 9.8;     // mol/L, eau oxygénée à 30 % en masse (ρ ≈ 1,11 g/mL)
export const BR = {
  A: { c: 4.0, V: 100.0 },          // mol/L, mL : solution A d'eau oxygénée
  B: { c: 0.20, V: 100.0, M: M_KIO3 },
  C: { c: 0.15, V: 100.0, M: M_MALO },
};
export const TOL_BR = 0.06;         // ±6 % autour de la recette (règle du jeu)
export const attenduBR = {
  A: BR.A.c * BR.A.V / C_H2O2_COMM,           // mL ≈ 40,8
  B: BR.B.c * (BR.B.V / 1000) * BR.B.M,       // g ≈ 4,28
  C: BR.C.c * (BR.C.V / 1000) * BR.C.M,       // g ≈ 1,56
};

// Verrerie pour prélever V = 40,8 mL d'eau oxygénée commerciale (solution A)
export const VERRES_A = [
  { id: 'pip50', nom: 'Pipette jaugée de 50 mL' },
  { id: 'pip25x2', nom: 'Pipette jaugée de 25 mL, utilisée deux fois' },
  { id: 'eprouvette', nom: 'Éprouvette graduée de 50 mL' },
  { id: 'becher', nom: 'Bécher gradué de 50 mL' },
];
export function verifierVerreA(id) {
  switch (id) {
    case 'eprouvette': return { ok: true, msg: 'Oui. L’éprouvette graduée mesure n’importe quel volume jusqu’à 50 mL, à mieux que 1 mL près : c’est suffisant ici (recette à ± 6 %). Le volume prélevé sera ensuite complété à 100,0 mL dans une fiole jaugée.' };
    case 'pip50': return { ok: false, msg: 'Une pipette jaugée n’a qu’un trait : elle prélève exactement 50,0 mL, pas 40,8 mL. Elle sert pour un volume qui est précisément celui de son trait.' };
    case 'pip25x2': return { ok: false, msg: 'Deux prélèvements de 25,0 mL font 50,0 mL, pas 40,8 mL. Une pipette jaugée ne donne qu’un seul volume.' };
    case 'becher': return { ok: false, msg: 'Les graduations d’un bécher sont seulement indicatives (erreur de plusieurs pour cent) : on ne s’en sert pas pour mesurer un volume avec précision. Il faut une verrerie graduée de précision.' };
    default: return { ok: false, msg: 'Choisis la verrerie qui convient pour prélever ce volume.' };
  }
}

// Lecture d'une saisie : « 4,3 », « 4.3 », « 4,3 g », « 2e-3 », « 2×10^-3 »
export function lireNombre(t) {
  if (t == null) return NaN;
  let s = String(t).trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/(mL|ml|g|L)$/, '');
  s = s.replace(/[×x*]10\^?\(?([−-]?\d+)\)?$/, (m, e) => `e${e.replace('−', '-')}`).replace(/−/g, '-');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
  return Number(s);
}

const pres = (v, ref, tol = 0.06) => Math.abs(v - ref) <= tol * Math.abs(ref);
export function verifierBR(cle, saisie) {
  const v = lireNombre(saisie), ref = attenduBR[cle];
  if (!Number.isFinite(v)) return { ok: false, msg: 'Écris un nombre (par exemple 2,5).' };
  if (v <= 0) return { ok: false, msg: 'Une masse ou un volume prélevé est positif.' };
  if (pres(v, ref, TOL_BR)) return { ok: true, msg: cle === 'A' ? 'Volume correct. Il reste à choisir la verrerie qui permet de le prélever.' : `Masse correcte : la solution ${cle} est prête.` };
  if (cle === 'A') {
    if (pres(v, ref / 1000)) return { ok: false, msg: 'Le volume est demandé en millilitres (mL), pas en litres.' };
    if (pres(v, C_H2O2_COMM * BR.A.V / BR.A.c)) return { ok: false, msg: 'Rapport inversé : la solution commerciale est plus concentrée, on en prélève MOINS que le volume final.' };
    if (v >= BR.A.V) return { ok: false, msg: 'On ne peut pas prélever plus que le volume de la fiole (100,0 mL).' };
    return { ok: false, msg: 'Pas la bonne valeur. Écris la conservation de la quantité de matière d’eau oxygénée pendant la dilution.' };
  }
  const { c, V, M } = BR[cle];
  if (pres(v, c * M)) return { ok: false, msg: 'Cette masse correspond à 1 L de solution : ici on n’en prépare que 100,0 mL.' };
  if (pres(v, c * V * M)) return { ok: false, msg: 'Le volume doit être converti en litres (100,0 mL = 0,1000 L).' };
  if (pres(v, c * V / 1000)) return { ok: false, msg: 'Ceci est une quantité de matière (en mol), pas une masse : il manque la masse molaire.' };
  if (pres(v, c * (V / 1000) / M)) return { ok: false, msg: 'Pour passer de la quantité de matière à la masse, on MULTIPLIE par la masse molaire.' };
  return { ok: false, msg: 'Pas la bonne masse. Calcule d’abord la quantité de matière, puis la masse.' };
}

// ---------------- 3. L'étoile (Arduino) ----------------
export const BROCHE_ETOILE = 8;
export const F_VISEE = 2;            // clignotements par seconde
export const F_MAX_ANIM = 3;         // on n'anime jamais un clignotement plus rapide (prudence : personnes photosensibles)

export function verifierEtoile({ broche, d1, d2 }) {
  const b = lireNombre(broche), a = lireNombre(d1), e = lireNombre(d2);
  if (![b, a, e].every(Number.isFinite)) return { ok: false, allume: false, f: NaN, msg: 'Complète les trois cases avec des nombres.' };
  if (![b, a, e].every(Number.isInteger)) return { ok: false, allume: false, f: NaN, msg: 'Arduino attend des nombres entiers : delay() compte en millisecondes (0,25 s = 250 ms).' };
  if (a < 1 || e < 1 || a > 10000 || e > 10000) return { ok: false, allume: false, f: NaN, msg: 'Choisis des durées entre 1 et 10 000 ms.' };
  const f = 1000 / (a + e);
  if (b !== BROCHE_ETOILE) return { ok: false, allume: false, f, msg: `Rien ne s'allume : rien n'est branché sur la broche ${b}. Regarde le schéma du montage.` };
  if (a === 250 && e === 250) return { ok: true, allume: true, f, msg: 'Parfait : l’étoile clignote 2 fois par seconde.' };
  if (Math.abs(f - F_VISEE) < 1e-9) return { ok: false, allume: true, f, msg: 'Bonne fréquence, mais l’étoile doit rester allumée aussi longtemps qu’éteinte.' };
  const fTxt = f >= 0.1 ? fr(f, f < 1 ? 2 : 1) : '< 0,1';
  return { ok: false, allume: true, f, msg: `Ton étoile clignote ${fTxt} fois par seconde (période ${fr((a + e) / 1000, 2)} s). Il en faut 2.` };
}
