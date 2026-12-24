// Modèle de la simulation 503 « La digestion de l’amidon par l’amylase » (1re STL, biochimie-biologie).
// Programme : « Présenter la digestion comme une simplification moléculaire » ; température optimale, pH optimal ; dénaturation, température limite, pH limite.
//
// Travail accompli X, en « minutes de référence » : dX/dt = k(T) · f(pH) · E, où E est la fraction d’enzyme encore active (dE/dt = −(kT + kpH) · E).
// Référence : 37 °C, pH 6,8 ; X = 10 min → l’eau iodée ne se colore plus (dose d’enzyme choisie pour un TP de 10 min : valeur illustrative).
// Étalonnage :
//  • k double tous les 10 °C : activité de la salive humaine × 3,2 ± 0,7 entre 20 et 37 °C (Scientific Reports, août 2025, PMC12373966) ; le modèle donne 3,25.
//  • kT : α-amylase humaine (BRENDA, EC 3.2.1.1, réf. 393435) : 15 % de perte en 90 min à 45 °C, 80 % en 30 min à 55 °C.
//  • kpH, à 37 °C : à pH 3, sans amidon, il reste 6 % d’activité après 60 min (Rosenblum, Irwin et Alpers, 1988) ; à pH 4,3, la moitié après 150 min (Fried, Abramson et Magee, 1987).
//    Non pris en compte : l’amidon protège l’enzyme (56 % au lieu de 6 %, même article) ; le suc gastrique l’inactive plus vite (20 min à pH 3,3, Fried 1987).
//  • f(pH) : cloche centrée sur 6,8 (optimum publié : 6,7 à 7,0) ; sa largeur est illustrative.
// La vitesse est extrapolée au-delà de 37 °C : l’optimum calculé (54 °C pour 10 min) dépasse les valeurs souvent publiées pour cette enzyme (environ 40 °C). C’est dit à l’élève.
// L’optimum de température n’est pas réglé à la main : il sort du calcul et dépend de la durée de l’essai (Almeida et Marana, PLoS ONE, 2019).
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const T_CORPS = 37, PH_OPT = 6.8, X_FIN = 10;
export const vitesseT = T => 2 ** ((T - T_CORPS) / 10);
const cloche = pH => 1 / (1 + 10 ** (5.2 - pH) + 10 ** (pH - 8.4));
export const effetPH = pH => cloche(pH) / cloche(PH_OPT);
export const pertesT = T => 0.0536 * Math.exp(0.339 * (Math.min(T, 100) - 55));               // min⁻¹
export const pertesPH = (pH, T = T_CORPS) => 0.047 * 10 ** (-0.78 * (pH - 3)) * vitesseT(Math.min(T, 60));   // min⁻¹
const pertes = (T, pH) => pertesT(T) + pertesPH(pH, T);
// enzyme : 'active', 'bouillie' (dénaturée avant l’essai) ou 'absente'
export const active0 = enzyme => (enzyme === 'active' ? 1 : 0);
export const fractionActive = (t, { T = 37, pH = PH_OPT, enzyme = 'active' } = {}) => active0(enzyme) * Math.exp(-pertes(T, pH) * t);
export function travail(t, { T = 37, pH = PH_OPT, enzyme = 'active' } = {}) {
  const k = pertes(T, pH);
  return active0(enzyme) * vitesseT(T) * effetPH(pH) * (k * t < 1e-9 ? t : -Math.expm1(-k * t) / k);
}
// Activité moyenne pendant l’essai, en % de la plus grande valeur de la courbe
export const TS = Array.from({ length: 101 }, (_, i) => i), PHS = Array.from({ length: 81 }, (_, i) => 2 + i / 10);
const maxi = l => l.reduce((m, x) => (x.a > m.a ? x : m));
export function courbeT(duree, pH = PH_OPT) { const l = TS.map(T => ({ x: T, a: travail(duree, { T, pH }) })), m = maxi(l).a; return l.map(p => ({ x: p.x, a: 100 * p.a / m })); }
export function courbePH(duree, T = T_CORPS) { const l = PHS.map(pH => ({ x: pH, a: travail(duree, { T, pH }) })), m = maxi(l).a; return l.map(p => ({ x: p.x, a: 100 * p.a / m })); }
export const optimum = courbe => maxi(courbe).x;

// Couleur de l’eau iodée mêlée au prélèvement, selon le travail accompli
const ETAPES = [[0, [24, 27, 64], 'bleu-noir'], [2, [62, 40, 110], 'bleu-violet'], [4, [116, 46, 92], 'violet'], [6, [150, 66, 44], 'brun-rouge'], [8, [205, 132, 52], 'brun clair'], [10, [240, 196, 84], 'jaune']];
export function teinte(X) {
  const x = Math.min(X_FIN, Math.max(0, X)), i = Math.min(ETAPES.length - 2, Math.floor(x / 2)), u = (x - ETAPES[i][0]) / 2;
  return `rgb(${ETAPES[i][1].map((c, j) => Math.round(c + (ETAPES[i + 1][1][j] - c) * u)).join(',')})`;
}
export const nomTeinte = X => ETAPES[Math.min(5, Math.max(0, Math.round(X / 2)))][2];
export const digere = X => X >= X_FIN - 1;
// Plaque : six prélèvements régulièrement espacés pendant l’essai
export const instants = duree => Array.from({ length: 6 }, (_, i) => i * duree / 5);
export const plaque = (duree, cond) => instants(duree).map(t => ({ t, X: travail(t, cond) }));

// ───── Défi 1 : le TP raté ─────
export const CAUSES = { oubli: 'l’enzyme a été oubliée', bouillie: 'l’enzyme avait bouilli', acide: 'le milieu était trop acide', froid: 'le tube était trop froid' };
export const ESSAIS = { rechauffer: 'Remettre le tube à 37 °C', fraiche: 'Ajouter de l’amylase neuve, sans rien changer d’autre', ph: 'Mesurer le pH', biuret: 'Chercher des protéines (biuret)' };
export const condCause = d => ({ T: d.cause === 'froid' ? d.T : 37, pH: d.cause === 'acide' ? d.pH : PH_OPT, enzyme: d.cause === 'oubli' ? 'absente' : d.cause === 'bouillie' ? 'bouillie' : 'active' });
// Résultat observé d’un essai (chaîne courte servant aussi à comparer les causes entre elles)
export function resultat(essai, cause) {
  if (essai === 'rechauffer') return cause === 'froid' ? 'jaune' : 'bleu';
  if (essai === 'fraiche') return cause === 'oubli' || cause === 'bouillie' ? 'jaune' : 'bleu';
  if (essai === 'ph') return cause === 'acide' ? 'acide' : 'neutre';
  return cause === 'oubli' ? 'negatif' : 'positif';
}
// Ce que l’élève lit après un essai
export const lireEssai = (essai, cause, pH) => { const r = resultat(essai, cause); return essai === 'ph' ? `pH ${nbf(cause === 'acide' ? pH : PH_OPT, 1)}` : essai === 'biuret' ? (r === 'positif' ? 'violet' : 'bleu') : r === 'jaune' ? 'jaune' : 'encore foncé'; };
export const possibles = (faits, cause) => Object.keys(CAUSES).filter(c => faits.every(e => resultat(e, c) === resultat(e, cause)));
// ───── Défi 2 : prévoir la plaque ─────
export const CAS = [
  { T: 37, pH: 6.8, enzyme: 'active' }, { T: 40, pH: 7, enzyme: 'active' }, { T: 45, pH: 6.8, enzyme: 'active' },
  { T: 20, pH: 6.8, enzyme: 'active' }, { T: 22, pH: 7, enzyme: 'active' }, { T: 25, pH: 6.8, enzyme: 'active' },
  { T: 0, pH: 6.8, enzyme: 'active' }, { T: 37, pH: 2, enzyme: 'active' }, { T: 37, pH: 6.8, enzyme: 'bouillie' }, { T: 80, pH: 6.8, enzyme: 'active' }, { T: 37, pH: 7, enzyme: 'absente' },
];
export const genreCas = c => { const X = travail(10, c); return digere(X) ? 'vite' : X < 1.2 ? 'rien' : 'lent'; };
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 60; i++) {
    let d;
    if (genre === 'cause') d = { genre, cause: choisir(Object.keys(CAUSES), rnd), T: choisir([0, 2, 4], rnd), pH: choisir([2, 2.4, 2.8], rnd) };
    else { const g = choisir(['vite', 'lent', 'rien'], rnd), c = choisir(CAS.filter(x => genreCas(x) === g), rnd); d = { genre: 'plaque', ...c, vrai: g, ordre: choisir([['vite', 'lent', 'rien'], ['rien', 'vite', 'lent'], ['lent', 'rien', 'vite']], rnd) }; }
    if (!avant || (genre === 'cause' ? d.cause !== avant.cause : d.T !== avant.T || d.pH !== avant.pH || d.enzyme !== avant.enzyme)) return d;
  }
  return avant;
}
