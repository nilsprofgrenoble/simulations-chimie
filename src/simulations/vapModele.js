// Modèle de la simulation 445 « Entraînement à la vapeur et distillation sous pression réduite » (BTS Métiers de la chimie, Synthèse, chapitre « Protocoles »).
//  • Pression de vapeur saturante P*(T) par la relation d'Antoine, constantes publiées (NIST Chemistry WebBook pour les composés organiques ;
//    eau : constantes usuelles en mmHg, 1 à 100 °C). Un liquide pur bout quand P*(T) = P.
//  • Deux liquides NON MISCIBLES (miscibilité nulle) : chacun exerce sa propre pression de vapeur ; le mélange bout quand P*_eau(T) + P*_org(T) = P,
//    à une température plus basse que les deux températures d'ébullition (hétéroazéotrope). Vapeur : n_org divisé par n_eau = P*_org divisé par P*_eau.
//  • Diagramme isobare à miscibilité nulle : palier à T_H, courbes de rosée y = 1 − P*_eau(T) / P (côté eau) et y = P*_org(T) / P (côté organique).
// Contrôles : T_éb(1,013 bar) = 100 °C (eau), 110,6 (toluène), 131,7 (chlorobenzène), 125,7 (octane), 78,3 (éthanol) ;
// hétéroazéotropes avec l'eau ≈ 84 °C (toluène, litt. 84,1), 91 °C (chlorobenzène, litt. 90,2), 89,5 °C (octane, litt. 89,6).
export { NB, nbf, mulberry32, hasard } from './capabiliteModele.js';

export const P0 = 1.01325;                       // bar
// Antoine NIST : log10(P / bar) = A − B / (T / K + C)
export const CORPS = {
  eau: { nom: 'eau', M: 18.02, rho: 1.00, couleur: '#0284c7', psat: T => 10 ** (8.07131 - 1730.63 / (T + 233.426)) / 750.062 },
  toluene: { nom: 'toluène', M: 92.14, rho: 0.87, couleur: '#ea580c', A: [4.07827, 1343.943, -53.773] },
  chlorobenzene: { nom: 'chlorobenzène', M: 112.56, rho: 1.11, couleur: '#7c3aed', A: [4.11083, 1435.675, -55.124] },
  octane: { nom: 'octane', M: 114.23, rho: 0.70, couleur: '#15803d', A: [4.04867, 1355.126, -63.633] },
  ethanol: { nom: 'éthanol', M: 46.07, rho: 0.79, couleur: '#be185d', A: [5.24677, 1598.673, -46.424] },
};
export const ORGANIQUES = ['toluene', 'chlorobenzene', 'octane'];
export const psat = (id, T) => { const c = CORPS[id]; return c.psat ? c.psat(T) : 10 ** (c.A[0] - c.A[1] / (T + 273.15 + c.A[2])); };
// recherche par dichotomie (fonction croissante de T)
const dicho = (f, a = -20, b = 250) => { let fa = f(a); for (let i = 0; i < 80; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
export const teb = (id, P = P0) => dicho(T => psat(id, T) - P);
export const tHetero = (org, P = P0) => dicho(T => psat('eau', T) + psat(org, T) - P);
// vapeur de l'hétéroazéotrope : fraction molaire de l'organique, rapport des masses org / eau, fraction massique de l'organique
export function vapeurH(org, P = P0) {
  const T = tHetero(org, P), pe = psat('eau', T), po = psat(org, T);
  const r = (po * CORPS[org].M) / (pe * CORPS.eau.M);
  return { T, pe, po, y: po / P, rapportMasse: r, wOrg: r / (1 + r) };
}
export const rapportMasse = (po, pe, Mo, Me = CORPS.eau.M) => (po * Mo) / (pe * Me);
// courbes de rosée du diagramme isobare (fraction molaire y de l'organique dans la vapeur)
export function diagramme(org, P = P0, n = 60) {
  const H = vapeurH(org, P), Te = teb('eau', P), To = teb(org, P);
  const gauche = Array.from({ length: n + 1 }, (_, i) => { const T = H.T + (Te - H.T) * i / n; return { T, y: Math.max(0, 1 - psat('eau', T) / P) }; });
  const droite = Array.from({ length: n + 1 }, (_, i) => { const T = H.T + (To - H.T) * i / n; return { T, y: Math.min(1, psat(org, T) / P) }; });
  return { H, Te, To, gauche, droite };
}
// domaine d'un point (fraction molaire globale z, température T) du diagramme
export function domaine(org, P, z, T) {
  const d = diagramme(org, P, 2);
  if (T < d.H.T - 1e-9) return 'deux liquides non miscibles';
  const yG = 1 - psat('eau', T) / P, yD = psat(org, T) / P;
  if (z < d.H.y) return z > yG || T >= d.Te ? 'vapeur seule' : 'vapeur et eau liquide';
  return z < yD || T >= d.To ? 'vapeur seule' : 'vapeur et liquide organique';
}

// ---------- distillation de l'exploration ----------
// Ballon : m_eau et m_org (g). Chauffage : débit total de distillat F (g/s, ordre de grandeur choisi). Tant que les deux liquides sont présents :
// palier à T_H et distillat de fraction massique wOrg ; quand l'un est épuisé, la température monte à la température d'ébullition de l'autre (à P).
// contenu : 'eau', 'org' ou 'mel' (eau + organique). Renvoie des images toutes les dt secondes.
export const F = 0.5;
export function distiller({ org, P = P0, mEau = 60, mOrg = 30, contenu = 'mel' }, { dt = 0.5, tMax = 400 } = {}) {
  let me = contenu === 'org' ? 0 : mEau, mo = contenu === 'eau' ? 0 : mOrg, de = 0, dO = 0, t = 0;
  const H = vapeurH(org, P), Te = teb('eau', P), To = teb(org, P), images = [];
  const etat = () => {
    const T = me > 1e-6 && mo > 1e-6 ? H.T : me > 1e-6 ? Te : mo > 1e-6 ? To : NaN;
    return { t, me, mo, de, dO, T, vide: !(me > 1e-6 || mo > 1e-6) };
  };
  images.push(etat());
  while (t < tMax - 1e-9 && (me > 1e-6 || mo > 1e-6)) {
    let ve, vo;
    if (me > 1e-6 && mo > 1e-6) { vo = F * H.wOrg * dt; ve = F * (1 - H.wOrg) * dt; }
    else if (me > 1e-6) { ve = F * dt; vo = 0; } else { vo = F * dt; ve = 0; }
    const k = Math.min(1, ve > 0 ? me / ve : 1, vo > 0 ? mo / vo : 1);   // aucune masse négative
    me -= ve * k; mo -= vo * k; de += ve * k; dO += vo * k; t += dt;
    if (me < 1e-6) me = 0; if (mo < 1e-6) mo = 0;
    images.push(etat());
  }
  return { images, H, Te, To, tFin: t };
}
export function imageA(sim, t) { const im = sim.images, dt = im.length > 1 ? im[1].t - im[0].t : 1; return im[Math.max(0, Math.min(im.length - 1, Math.floor(t / dt)))]; }

// ---------- défis ----------
const R3 = v => Number(v.toPrecision(3));
// Défi 1 : température d'ébullition d'un liquide pur sous pression réduite, lue sur la courbe P*(T)
export const PRESSIONS = [100, 150, 200, 300, 400, 500, 600];          // mbar
export function tirageTeb(rnd) {
  const ids = ['eau', ...ORGANIQUES, 'ethanol'], id = ids[Math.floor(rnd() * ids.length)], P = PRESSIONS[Math.floor(rnd() * PRESSIONS.length)];
  return { id, nom: CORPS[id].nom, P, vrai: teb(id, P / 1000) };
}
// Défi 2 : masse d'organique entraînée par une masse d'eau, ou masse d'eau pour entraîner une masse d'organique
export function tirageEntr(rnd) {
  const org = ORGANIQUES[Math.floor(rnd() * ORGANIQUES.length)], H = vapeurH(org), po = R3(H.po * 1000), pe = R3(H.pe * 1000);   // mbar affichés à 3 CS
  const cible = rnd() < 0.5 ? 'org' : 'eau', m = [50, 100, 150, 200][Math.floor(rnd() * 4)];
  const r = rapportMasse(po, pe, CORPS[org].M);
  return { org, nom: CORPS[org].nom, T: Math.round(H.T), po, pe, Mo: CORPS[org].M, cible, m, vrai: cible === 'org' ? m * r : m / r };
}
