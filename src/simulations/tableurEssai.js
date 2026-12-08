// Mesures fictives pour l'essai public du tableur : titrage pH-métrique de 20,0 mL d'une solution d'acide éthanoïque (pKa 4,76) par de la soude à 0,100 mol/L (volume équivalent 15,0 mL).
// Le pH est calculé par la condition d'électroneutralité (Na⁺ + H⁺ = A⁻ + OH⁻), arrondi au centième ; un point est volontairement faux (faute de lecture) pour montrer comment écarter un point aberrant.
const KA = 10 ** -4.76, KE = 1e-14, VA = 20, CB = 0.1, CA = 0.075;
export function phTitrage(vb) {
  const na = CB * vb / (VA + vb), c = CA * VA / (VA + vb);
  const f = h => na + h - c * KA / (KA + h) - KE / h;
  let lo = 1e-13, hi = 1;   // f est croissante en h : dichotomie sur l'échelle logarithmique
  for (let i = 0; i < 200; i++) { const mid = Math.sqrt(lo * hi); if (f(mid) > 0) hi = mid; else lo = mid; }
  return -Math.log10(Math.sqrt(lo * hi));
}
export const VOLUMES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17, 18, 19, 20, 22, 24];
export const POINT_ABERRANT = 9;   // volume du point faux
export const mesuresEssai = () => VOLUMES.map(v => [v, v === POINT_ABERRANT ? 6.4 : Math.round(phTitrage(v) * 100) / 100]);
const virgule = x => String(x).replace('.', ',');
export function classeurEssai() {
  const c = { A1: 'V (mL)', B1: 'pH' };
  c.C1 = 'V moyen (mL)'; c.D1 = 'ΔpH/ΔV';   // dérivée déjà calculée : pente entre deux mesures voisines, placée au volume moyen
  const n = VOLUMES.length;
  mesuresEssai().forEach(([v, ph], i) => {
    const l = i + 2; c['A' + l] = virgule(v); c['B' + l] = virgule(ph);
    if (i < n - 1) { c['C' + l] = `=(A${l}+A${l + 1})/2`; c['D' + l] = `=(B${l + 1}-B${l})/(A${l + 1}-A${l})`; }
  });
  return { o: { o1: { nom: 'Titrage', c, f: {}, nl: 40, nc: 8 } }, ordre: ['o1'], cs: 0 };
}
