// Modèle de la simulation 370 « Rendement d'une synthèse : du produit brut au produit purifié » (1re STL, SPCL).
// Capacités visées (jamais affichées) : déterminer le réactif limitant ; calculer un rendement ; interpréter un rendement en produit purifié.
// Réaction fictive A + 2 B → P. Masses molaires arrondies fictives : A 120, B 60, P 150 g/mol.
export const MM = { A: 120, B: 60, P: 150 };
export const nb = (x, d = 2) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const bilan = (mA, mB) => {
  const nA = mA / MM.A, nB = mB / MM.B, xA = nA, xB = nB / 2, xmax = Math.min(xA, xB);
  return { nA, nB, xA, xB, xmax, lim: xA <= xB ? 'A' : 'B', mth: xmax * MM.P };
};
export const rendement = (mobt, mth) => mobt / mth;
export const ETAPES_PERTE = [['reac', 'réaction'], ['filtre', 'isolement (filtration)'], ['recris', 'recristallisation'], ['sech', 'séchage']];
export const defaut = { reac: 0.92, filtre: 0.96, recris: 0.88, sech: 0.96 };
// masses successives (g) : théorique, après réaction, après filtration, après recristallisation, après séchage
export const cascade = (mA, mB, eta = defaut) => {
  const mth = bilan(mA, mB).mth, m1 = mth * eta.reac, m2 = m1 * eta.filtre, m3 = m2 * eta.recris, m4 = m3 * eta.sech;
  return { mth, m: [mth, m1, m2, m3, m4], R: m4 / mth };
};
const tire = t => t[Math.floor(Math.random() * t.length)];
const melange = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const arr = x => Math.round(x * 10) / 10;
// Défi 1 : calculer le rendement (le réactif limitant est tiré)
export function tirageRendement() {
  for (let i = 0; i < 300; i++) {
    const mA = tire([6, 9, 12, 15, 18, 24]), mB = tire([6, 9, 12, 15, 18, 24]), b = bilan(mA, mB);
    const mobt = arr(b.mth * tire([0.55, 0.62, 0.7, 0.78, 0.85]));
    const R = mobt / b.mth, autre = bilan(mA, mB).lim === 'A' ? Math.min(bilan(mA, mB).xB, 1e9) * MM.P : bilan(mA, mB).xA * MM.P;
    const Rfaux = mobt / autre, Rcoef = mobt / (b.nB * MM.P);
    const opts = [R, Rfaux, Rcoef, mobt / mA].map(v => Math.round(v * 100));
    if (new Set(opts).size === 4 && opts.every(v => v > 0 && v < 100) && Math.abs(autre - b.mth) / b.mth > 0.15) return { mA, mB, mobt, b, bonne: opts[0], options: melange(opts) };
  }
  return { mA: 12, mB: 9, mobt: 8.4, b: bilan(12, 9), bonne: 75, options: [75, 60, 56, 70] };
}
export const diagRendement = (d, rep) => {
  const txt = `Réactif limitant : ${d.b.lim}. Avancement maximal ${nb(d.b.xmax, 3)} mol, masse théorique de P : ${nb(d.b.mth, 1)} g. Rendement : ${nb(d.mobt, 1)} g sur ${nb(d.b.mth, 1)} g, soit ${d.bonne} %.`;
  return { ok: rep === d.bonne, msg: txt };
};
// Défi 2 : cause probable d'un rendement anormal
export const CAUSES = {
  humide: { obs: 'Un élève obtient 12,6 g de produit pour une masse théorique de 11,3 g (rendement calculé : 112 %).', nom: 'le produit n’est pas sec ou contient des impuretés', why: 'Un rendement supérieur à 100 % est impossible : la masse pesée comprend du solvant ou des impuretés. Il faut sécher le produit et vérifier sa pureté.' },
  solvant: { obs: 'Après recristallisation, un élève ne récupère que 3,1 g de produit, alors que le brut en contenait 9,0 g.', nom: 'beaucoup de produit est resté dissous : trop de solvant', why: 'Trop de solvant de recristallisation laisse une grande part du produit dissous dans les eaux-mères : la perte à cette étape est très grande.' },
  limitant: { obs: 'Un élève calcule un rendement de 41 % avec la masse théorique obtenue à partir du réactif en excès, alors que son collègue trouve 63 % avec le même produit.', nom: 'la masse théorique a été calculée avec le mauvais réactif', why: 'La masse théorique se calcule à partir du réactif limitant : avec le réactif en excès, elle est trop grande et le rendement trop faible.' },
  transfert: { obs: 'Un élève trouve toujours 5 à 10 % de moins que ses camarades : il laisse du solide collé sur les parois et sur le papier-filtre.', nom: 'pertes mécaniques lors des transferts et de la filtration', why: 'Des pertes accompagnent chaque transfert, chaque filtration : on rince la verrerie avec peu de solvant froid pour récupérer le solide.' },
};
export const tirageCause = () => ({ k: tire(Object.keys(CAUSES)), options: melange(Object.keys(CAUSES)) });
export const diagCause = (d, rep) => ({ ok: rep === d.k, msg: CAUSES[d.k].why });
