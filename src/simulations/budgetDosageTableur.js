// ====================================================
// Encart « Où se cache mon incertitude ? » du tableur : budget d'incertitude d'un dosage par étalonnage externe,
// calculé à partir de la droite d'étalonnage de l'élève (modèle « affine » de l'éditeur de graphique).
// Pur (sans React), testé par budgetDosageTableur.test.mjs. C'est le MÊME calcul que la simulation 401 (budgetEtalonnageModele.js),
// écrit ici pour des données quelconques : le test vérifie que les deux donnent les mêmes nombres sur les données de la classe.
//
// Grandeurs : droite y = a·x + b (x : concentration des étalons, y : signal, ex. absorbance), n étalons, dispersion s des points autour
// de la droite (n − 2 degrés de liberté), moyenne x̄ des x et Sxx = Σ(x − x̄)². L'échantillon donne un signal moyen Ā ; c₀ = (Ā − b)/a ;
// le résultat final est R = c₀ × F (F : facteur de dilution ou de conversion, 1 par défaut).
//
// Sources d'incertitude (incertitudes RELATIVES sur c₀, combinées en quadrature : sources supposées indépendantes) :
//  • droite : s/a × √(1/n + (c₀ − x̄)²/Sxx) / c₀   (ISO 8466-1 ; la corrélation entre a et b est incluse par cette formule) ;
//  • préparations de l'échantillon : s/(a√p) / c₀, avec p préparations INDÉPENDANTES (relire la même cuve ne compte pas) ;
//    hypothèse : une préparation se disperse comme un étalon (même s) — c'est une prévision statistique ;
//  • solution mère des étalons et verrerie de dilution : incertitudes relatives données par l'élève (en %) ; non renseignées = non comptées.
// Les deux premières reposent sur le même s, estimé avec n − 2 degrés de liberté : on les regroupe pour Welch-Satterthwaite (ν_eff arrondi
// à l'entier inférieur). Les sources saisies sont supposées connues exactement (ν infini).
// Facteur d'élargissement : k = 2, ou facteur de Student t(97,5 % ; ν_eff).
// ====================================================
import { student95, decision, ecrire } from './budgetEtalonnageModele.js';
import { lireNombre } from './grapheurModele.js';

export { decision, ecrire };
export const NOMS = { ech: 'les préparations de l’échantillon', droite: 'la droite d’étalonnage', mere: 'la solution mère des étalons', dil: 'la verrerie de dilution' };

// n étalons régulièrement répartis entre lo et hi (scénario « Et si j’avais plus d’étalons ? »)
export const xsReguliers = (lo, hi, n) => Array.from({ length: n }, (_, i) => lo + (hi - lo) * i / (n - 1));

// o : { a, b, sr, n, xb, sxx, xmin, xmax, A (moyenne des signaux de l'échantillon), p (≥ 1), F, urMere, urDil, k: 'deux'|'student', nAlt? }
// nAlt : nombre d'étalons du scénario « Et si » (répartis régulièrement sur la même gamme, même dispersion s).
export function budgetDosage(o) {
  const p = Math.max(1, Math.round(o.p || 1)), F = o.F > 0 ? o.F : 1;
  let { n, xb, sxx } = o;
  if (o.nAlt && o.nAlt >= 3 && o.nAlt !== n) {
    const xs = xsReguliers(o.xmin, o.xmax, o.nAlt);
    n = o.nAlt; xb = xs.reduce((t, v) => t + v, 0) / n; sxx = xs.reduce((t, v) => t + (v - xb) ** 2, 0);
  }
  const { a, b, sr } = o, A = o.A;
  if (![a, b, sr, A, n, xb, sxx].every(Number.isFinite) || !(a > 0) || !(sxx > 0) || n < 3 || !(sr >= 0)) return null;
  const c0 = (A - b) / a;
  if (!(c0 > 0)) return null;
  const uDroite = sr / a * Math.sqrt(1 / n + (c0 - xb) ** 2 / sxx) / c0;
  const uEch = sr / (a * Math.sqrt(p)) / c0;
  const urMere = o.urMere > 0 ? o.urMere : 0, urDil = o.urDil > 0 ? o.urDil : 0;
  const comps = [
    { id: 'ech', urel: uEch }, { id: 'droite', urel: uDroite },
    ...(urMere > 0 ? [{ id: 'mere', urel: urMere }] : []), ...(urDil > 0 ? [{ id: 'dil', urel: urDil }] : []),
  ];
  const urel = Math.hypot(...comps.map(c => c.urel)), tot2 = urel * urel;
  if (!(urel > 0)) return null;
  const R = c0 * F, uc = urel * R;
  comps.forEach(c => { c.part = c.urel * c.urel / tot2; c.u = c.urel * R; });
  const uReg = Math.hypot(uDroite, uEch), nuReg = n - 2;
  const nuEff = uReg > 0 ? Math.floor(urel ** 4 / (uReg ** 4 / nuReg)) : nuReg;
  const kStudent = student95(nuEff);
  const k = o.k === 'student' ? kStudent : 2;
  return { c0, R, uc, urel, U: k * uc, k, kStudent, nuEff, nuReg, comps, n, p, F, hors: c0 < o.xmin || c0 > o.xmax, dominante: [...comps].sort((x, y) => y.part - x.part)[0] };
}

// Lecture des saisies de l'élève. Renvoie { valeurs, erreur }.
export function lireListe(texte) {
  const brut = String(texte || '').trim();
  if (!brut) return { valeurs: [], erreur: '' };
  const morceaux = brut.split(/[;\s]+/).filter(Boolean), valeurs = morceaux.map(lireNombre);
  if (valeurs.some(v => !Number.isFinite(v))) return { valeurs: [], erreur: 'Écrivez des nombres séparés par des points-virgules, par exemple 0,537 ; 0,540 ; 0,533.' };
  return { valeurs, erreur: '' };
}
// Pourcentage facultatif (« 0,6 » pour 0,6 %) → fraction ; vide = pas de source
export function lirePourcent(texte) {
  const t = String(texte || '').trim();
  if (!t) return { v: 0, erreur: '' };
  const x = lireNombre(t.replace('%', ''));
  if (!Number.isFinite(x) || x < 0 || x > 100) return { v: 0, erreur: 'Écrivez un pourcentage entre 0 et 100, par exemple 0,6.' };
  return { v: x / 100, erreur: '' };
}
// Facteur F facultatif (> 0), vide = 1
export function lireFacteur(texte) {
  const t = String(texte || '').trim();
  if (!t) return { v: 1, erreur: '' };
  const x = lireNombre(t);
  return Number.isFinite(x) && x > 0 ? { v: x, erreur: '' } : { v: 1, erreur: 'Le facteur doit être un nombre strictement positif, par exemple 20.' };
}

export const moyenne = v => v.reduce((t, x) => t + x, 0) / v.length;
