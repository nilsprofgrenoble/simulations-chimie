// Modèle de la simulation 510 « TP : mesurer un pH et réaliser une dilution » (terminale STI2D).
// Capacités : mesurer le pH d’une solution ; proposer et réaliser un protocole de dilution ; prévoir l’évolution du pH.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const KE = 1e-14;
export const SOLUTIONS = {
  'acide à 0,10 mol/L': { acide: true, c: 0.1 }, 'acide à 0,010 mol/L': { acide: true, c: 0.01 }, 'acide à 0,0050 mol/L': { acide: true, c: 0.005 }, 'soude à 0,010 mol/L': { acide: false, c: 0.01 },
};
export const FACTEURS = [2, 5, 10, 100];
export const FIOLES = [50, 100, 250];                         // mL
export const pH = (c, acide = true) => { const h = (c + Math.sqrt(c * c + 4 * KE)) / 2; return acide ? -Math.log10(h) : 14 + Math.log10(h); };
export const concentrationH = x => 10 ** -x;                  // mol/L
export const aPrelever = (fiole, F) => fiole / F;             // mL
export const PIPETTES = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50];  // pipettes jaugées ou graduées usuelles (mL)
export function mesurePh(c, acide, etalonne = true, rnd = Math.random) {
  return Math.round((pH(c, acide) + (etalonne ? 0 : 0.3) + (rnd() - 0.5) * 0.04) * 100) / 100;
}
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'conc') { const ph = choisir([1.7, 2.0, 2.3, 2.7, 3.0, 3.4], rnd); d = { genre, ph, vrai: concentrationH(ph) * 1000 }; }
    else if (genre === 'volume') { const F = choisir([4, 5, 10, 20, 50], rnd), V = choisir([50, 100, 200, 250], rnd); d = { genre, F, V, vrai: V / F }; }
    else if (genre === 'facteur') { const c1 = choisir([0.1, 0.2, 0.5], rnd), c2 = choisir([0.002, 0.005, 0.01, 0.02], rnd); d = { genre, c1, c2, vrai: c1 / c2 }; }
    else { const ph = choisir([1.3, 1.6, 2.0, 2.4, 2.8], rnd), k = choisir([1, 2], rnd); d = { genre: 'phdil', ph, F: 10 ** k, vrai: ph + k }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
