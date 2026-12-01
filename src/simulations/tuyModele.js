// Modèle pur de la simulation 329 « Colonne d’air : tuyau ouvert, tuyau fermé » (TSTL, SPCL, Ondes, séquence 5).
// Tuyau de longueur L, rempli d’air (célérité du son V_SON), excité par un haut-parleur placé à l’extrémité droite. On décrit le MOUVEMENT des particules d’air (déplacement) :
//  - extrémité fermée : les particules ne peuvent pas avancer → nœud ; extrémité ouverte : ventre.
//  - tuyau ouvert aux deux bouts : f_h = h·v/(2L), h = 1, 2, 3… (tous les harmoniques), λ_h = 2L/h, amplitude A(x) = cos(hπx/L).
//  - tuyau fermé à gauche, ouvert à droite : f_h = h·v/(4L), h = 1, 3, 5… (harmoniques impairs), λ_h = 4L/h, amplitude A(x) = sin(hπx/(2L)).
// Hypothèses : tuyau étroit (pas de correction d’extrémité), air sans pertes, v indépendante de la fréquence.
export const V_SON = 340;
export const REGLAGES = { L: 0.5, Lmin: 0.2, Lmax: 1.0, Lscene: 1.2 };
export const f1De = (type, L, v = V_SON) => (type === 'ouvert' ? v / (2 * L) : v / (4 * L));
export const rangsPossibles = (type, nmax = 6) => Array.from({ length: nmax }, (_, i) => (type === 'ouvert' ? i + 1 : 2 * i + 1));
export const fMode = (type, h, L, v = V_SON) => h * f1De(type, L, v);
export const lambdaMode = (type, h, L) => (type === 'ouvert' ? 2 * L / h : 4 * L / h);
export const amplitude = (type, h, x, L) => (type === 'ouvert' ? Math.cos(h * Math.PI * x / L) : Math.sin(h * Math.PI * x / (2 * L)));
// positions (m depuis l’extrémité gauche) des nœuds et des ventres de déplacement
export function noeuds(type, h, L) {
  if (type === 'ouvert') return Array.from({ length: h }, (_, j) => (2 * j + 1) * L / (2 * h));
  return Array.from({ length: (h + 1) / 2 }, (_, j) => 2 * j * L / h);
}
export function ventres(type, h, L) {
  if (type === 'ouvert') return Array.from({ length: h + 1 }, (_, j) => j * L / h);
  return Array.from({ length: (h + 1) / 2 }, (_, j) => (2 * j + 1) * L / h);
}
// Spectre d’un son de tuyau : amplitudes relatives (illustratives) des harmoniques de rang 1 à nmax ; absents : 0.
export const spectre = (type, nmax = 8) => Array.from({ length: nmax }, (_, i) => { const h = i + 1; return type === 'ouvert' || h % 2 === 1 ? 1 / h : 0; });
// Défi 1 : régler la longueur du tuyau pour obtenir un fondamental donné. Défi 2 : compter les ventres puis calculer f₁.
export const COMBOS_LONGUEUR = [
  { type: 'ouvert', f: 170, Lcm: 100 }, { type: 'ouvert', f: 340, Lcm: 50 }, { type: 'ouvert', f: 425, Lcm: 40 }, { type: 'ouvert', f: 500, Lcm: 34 }, { type: 'ouvert', f: 680, Lcm: 25 },
  { type: 'ferme', f: 85, Lcm: 100 }, { type: 'ferme', f: 100, Lcm: 85 }, { type: 'ferme', f: 170, Lcm: 50 }, { type: 'ferme', f: 250, Lcm: 34 }, { type: 'ferme', f: 340, Lcm: 25 }, { type: 'ferme', f: 425, Lcm: 20 },
];
export const TOL_LONGUEUR = 0.06;
export function tirageLongueur() { const c = COMBOS_LONGUEUR[Math.floor(Math.random() * COMBOS_LONGUEUR.length)]; return { ...c, v: V_SON, cle: Math.random() }; }
export function diagLongueur(d, Lcm) {
  const bon = d.Lcm, r = Lcm / bon, autre = d.type === 'ferme' ? 100 * V_SON / (2 * d.f) : 100 * V_SON / (4 * d.f);
  if (Math.abs(r - 1) <= TOL_LONGUEUR) return { ok: true, msg: '' };
  if (Math.abs(Lcm / autre - 1) <= 0.1) return { ok: false, msg: d.type === 'ferme' ? 'Vous avez utilisé la formule du tuyau ouvert : ici un tuyau fermé à une extrémité, où L = frac(λ₁|4) = frac(v|4 × f₁).' : 'Vous avez utilisé la formule du tuyau fermé : ici le tuyau est ouvert aux deux bouts, où L = frac(λ₁|2) = frac(v|2 × f₁).' };
  return { ok: false, msg: r > 1 ? 'Votre tuyau est trop long : la fréquence du fondamental est trop basse. Raccourcissez-le.' : 'Votre tuyau est trop court : la fréquence du fondamental est trop haute. Allongez-le.' };
}
export const F1_VENTRES = [100, 170, 200, 250, 340];
export function tirageVentres() {
  const type = Math.random() < 0.5 ? 'ouvert' : 'ferme', liste = F1_VENTRES.filter(f => (type === 'ouvert' ? V_SON / (2 * f) : V_SON / (4 * f)) <= REGLAGES.Lscene), f1 = liste[Math.floor(Math.random() * liste.length)];
  const L = type === 'ouvert' ? V_SON / (2 * f1) : V_SON / (4 * f1);
  const choix = type === 'ouvert' ? [2, 3, 4] : [3, 5];
  const h = choix[Math.floor(Math.random() * choix.length)];
  return { type, f1, L, h, f: h * f1, v: V_SON, nv: type === 'ouvert' ? h + 1 : (h + 1) / 2, cle: Math.random() };
}
export const TOL_F1 = 0.03;
export function diagF1(d, saisie) {
  const x = parseFloat(String(saisie).replace(',', '.').replace(/\s/g, ''));
  if (!isFinite(x)) return { ok: false, msg: 'Écrivez la fréquence fondamentale f₁ en hertz.' };
  if (Math.abs(x / d.f1 - 1) <= TOL_F1) return { ok: true, msg: '' };
  if (Math.abs(x / d.f - 1) <= TOL_F1) return { ok: false, msg: 'Vous avez donné la fréquence du haut-parleur : c’est celle du mode excité, un multiple de f₁. Divisez-la par le rang h du mode.' };
  if (d.type === 'ferme' && Math.abs(x / (d.f / ((d.h + 1) / 2)) - 1) <= TOL_F1) return { ok: false, msg: 'Dans un tuyau fermé, le rang du mode est h = 2 × (nombre de ventres) − 1, pas le nombre de ventres : seuls les rangs impairs existent.' };
  if (d.type === 'ouvert' && Math.abs(x / (d.f / (d.h + 1)) - 1) <= TOL_F1) return { ok: false, msg: 'Dans un tuyau ouvert, le rang h est le nombre de fuseaux : il y a h + 1 ventres (extrémités comprises), donc un de moins que ce que vous avez compté.' };
  return { ok: false, msg: 'Comptez les ventres, déduisez le rang h du mode (h = 1, 3, 5… pour un tuyau fermé ; h = nombre de fuseaux pour un tuyau ouvert) : f₁ = frac(f|h).' };
}
