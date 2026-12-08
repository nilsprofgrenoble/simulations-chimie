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
  // 2e onglet : la zone tampon (de 3 à 13 mL), déjà modélisée par une droite, avec le point faux écarté ; ses cellules recopient l'onglet « Titrage »
  const c2 = { A1: '=Titrage!A1', B1: '=Titrage!B1' };
  VOLUMES.forEach((_, i) => { c2['A' + (i + 2)] = `=Titrage!A${i + 2}`; c2['B' + (i + 2)] = `=Titrage!B${i + 2}`; });
  const l = VOLUMES.length + 1, ligneFaux = VOLUMES.indexOf(POINT_ABERRANT) + 1;
  const gx = [{ id: 'gtampon', x: 330, y: 20, w: 460, h: 320, type: 'nuage', pts: true, ent: true, px: `A1:A${l}`, titre: 'Zone tampon : droite sur les mesures de 3 à 13 mL', tx: '', ty: '', res: true,
    s: [{ p: `B1:B${l}`, axe: 'g', ms: [{ modele: 'affine', bmin: '3', bmax: '13' }], ex: [ligneFaux] }] }];
  return { o: { o1: { nom: 'Titrage', c, f: {}, nl: 40, nc: 8 }, o2: { nom: 'Zone tampon', c: c2, f: {}, nl: 40, nc: 8, gx } }, ordre: ['o1', 'o2'], cs: 0 };
}
