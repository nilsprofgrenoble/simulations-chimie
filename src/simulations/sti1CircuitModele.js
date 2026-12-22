// Sim 471 « Circuit électrique : qui fournit, qui reçoit l'énergie ? » (première STI2D, chapitre « Énergie électrique »).
// Capacités (BO, annexe 2) : conventions d'orientation ; loi des nœuds et loi des mailles ; signe de la puissance, générateur ou récepteur ;
// puissance moyenne et énergie sur une durée ; branchement d'un ampèremètre et d'un voltmètre.
// Modèle : abri de bus solaire. Trois branches entre les points A et B : panneau, batterie, éclairage (résistor R en série avec un ruban de LED).
// Tension de la batterie supposée constante (E), tension des LED supposée constante (U_LED), fils parfaits, régulateur non représenté.
export const NB = '\u00a0';
export const E = 12, U_LED = 9, R = 2, I_MAX = 5;
export const ECLAIRAGES = { normal: { nom: 'normal', R: 2 }, reduit: { nom: 'réduit', R: 6 }, eteint: { nom: 'éteint', R: null } };
export const MOMENTS = { soleil: { nom: 'Plein soleil', ipv: 5 }, soir: { nom: 'Fin de journée', ipv: 1.5 }, nuit: { nom: 'Nuit', ipv: 0 } };
export const H_JOUR = 4, H_NUIT = 8;

export const nbf = (v, d = 1) => {
  const s = Number(v).toFixed(d);
  const [e, dec] = (Number(s) === 0 ? s.replace('-', '') : s).split('.');
  const ent = e.replace(/\B(?=(\d{3})+(?!\d))/g, e.replace('-', '').length >= 5 ? '\u202f' : '');
  return (dec ? `${ent},${dec}` : ent).replace('-', '−');
};
export const signe = (v, d = 1) => (v > 1e-9 ? '+' : '') + nbf(v, d);

// État du circuit ; ibat est compté en convention récepteur (positif : la batterie reçoit)
export function etat(ipv, eclairage = 'normal') {
  const r = ECLAIRAGES[eclairage].R;
  const il = r ? (E - U_LED) / r : 0;
  const ibat = ipv - il;
  return { ipv, il, ibat, ppv: E * ipv, pl: E * il, pbat: E * ibat, r, ur: r ? r * il : 0, uled: il ? U_LED : 0, pr: il ? r * il * il : 0, pled: il ? U_LED * il : 0 };
}
export const role = p => (p > 1e-9 ? 'reçoit' : p < -1e-9 ? 'fournit' : 'n’échange rien');
export const energie = (p, h) => p * h;                                   // W·h
export function journee() {
  const jour = etat(MOMENTS.soleil.ipv), nuit = etat(0);
  const eJ = energie(jour.pbat, H_JOUR), eN = energie(nuit.pbat, H_NUIT), bilan = eJ + eN;
  return { pJ: jour.pbat, pN: nuit.pbat, eJ, eN, bilan, pmoy: bilan / (H_JOUR + H_NUIT) };
}

const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
export function tirageDefi(genre, r = Math.random) {
  if (genre === 'noeud') {
    let ipv, il;
    do { ipv = choisir([0, 0.5, 1, 2, 3, 4, 4.5, 6], r); il = choisir([0.5, 1.5, 2, 2.5, 3.5], r); } while (ipv === il);
    return { genre, ipv, il, vrai: ipv - il, unite: 'A' };
  }
  if (genre === 'role') {
    const conv = choisir(['recepteur', 'generateur'], r), p = choisir([-60, -24, -18, -6, 6, 18, 24, 60], r);
    const recoit = conv === 'recepteur' ? p > 0 : p < 0;
    return { genre, conv, p, vrai: recoit ? 'recoit' : 'fournit' };
  }
  const p = choisir([6, 12, 18, 24, 36, 42], r), h = choisir([2, 3, 5, 6, 10], r);
  return { genre: 'energie', p, h, vrai: p * h, unite: 'W·h' };
}
