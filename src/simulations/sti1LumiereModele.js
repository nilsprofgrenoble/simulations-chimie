// Modèle de la simulation 484 « Énergie de la lumière : irradiance, panneau solaire et laser » (1re STI2D). Fichier sans React, testé par sti1LumiereModele.test.mjs.
// Capacités (BO, annexe 2, première STI2D, « Énergie transportée par la lumière » ; jamais affichées à l'élève) :
//   utiliser un appareil pour mesurer une irradiance (pyranomètre) ; calculer la puissance reçue par une surface, l'irradiance étant donnée ; bilan énergétique et rendement d'un panneau photovoltaïque ;
//   citer les principales caractéristiques de la lumière émise par un laser ; estimer l'irradiance d'un laser, la puissance étant connue, pour conclure sur ses domaines d'utilisation et les mesures de protection.
// Sources : conditions d'essai 1000 W/m², 25 °C, rendement des modules de 17 à 23 % (photovoltaique.info) ; 400 W pour 2 m² (selectra.info) ; classes de laser, lumière d'une seule longueur d'onde, dangers et prévention
//   (INRS, « Rayonnement laser ») ; soleil d'été par temps clair, puissances des lasers de découpe et de chirurgie (INRS, ND 2093) ; lunettes : irradiance maximale 10^(n+1) W/m² pour l'échelon LBn, faisceau continu, de 315 à 1400 nm (norme EN 207, d'après Wikipédia).
// Hypothèses : lumière directe du Soleil seulement (rayons parallèles) ; faisceau laser uniforme ; tache circulaire ; diamètre de la tache : règle de Thalès dans le cône de lumière, jamais moins de D_MIN.
export const NB = '\u00a0';
export const nbf = (v, d = 0) => { const [e, f] = Math.abs(v).toFixed(d).split('.'), g = e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); return `${v < 0 && Number(Math.abs(v).toFixed(d)) ? '−' : ''}${g}${f ? `,${f}` : ''}`; };
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const puissance10 = n => `10${String(n).split('').map(c => SUP[c]).join('')}`;
// Écriture scientifique ; un chiffre 1,0 disparaît si court est vrai (10⁷)
export function sci(v, d = 1, court) { let n = Math.floor(Math.log10(v) + 1e-9), m = v / 10 ** n; if (Number(m.toFixed(d)) >= 10) { m /= 10; n++; } return court && Number(m.toFixed(d)) === 1 ? puissance10(n) : `${nbf(m, d)}${NB}×${NB}${puissance10(n)}`; }
export const lire = v => (v >= 1e4 ? sci(v) : nbf(v, v < 10 ? 1 : 0));

// ── Soleil et panneau ──
export const CIELS = { clair: { nom: 'ciel clair', E: 1000 }, voile: { nom: 'ciel voilé', E: 500 }, couvert: { nom: 'ciel couvert', E: 100 } };
const rad = a => a * Math.PI / 180;
export const incidence = (hauteur, inclinaison) => Math.max(0, Math.sin(rad(hauteur + inclinaison)));   // 1 : panneau face au Soleil ; hauteur du Soleil et inclinaison du panneau, en degrés
export const recue = (E, S, k = 1) => E * S * k;                              // W
export const rendement = (Pelec, Precue) => Pelec / Precue;
export const PANNEAU = { S: 2, eta: 0.2, E: 800, P: 1600, Pelec: 320 };

// ── Laser ──
export const F = 100, D0 = 10, D_MIN = 0.16;                                   // focale de la lentille, diamètre du faisceau à la sortie, plus petit diamètre de tache, en mm
export const diametre = L => Math.max(D_MIN, D0 * Math.abs(1 - L / F));        // mm ; L : distance de la lentille à la tôle, en mm
export const aire = d => Math.PI * d * d / 4;                                  // mm²
export const irradiance = (P, Smm2) => P / (Smm2 * 1e-6);                      // W/m²
export const DECOUPE = { P: 1000, S: 2e-8, E: 5e10 };                          // tache de 0,020 mm² = 2,0 × 10⁻⁸ m²
export const SEUIL_COUPE = 1e10;                                               // ordre de grandeur pour fondre et percer l'acier
export const LASERS = {
  pointeur: { nom: 'pointeur', P: 1e-3, classe: '2', txt: '1 mW' }, bistouri: { nom: 'bistouri laser', P: 20, classe: '4', txt: '20 W' },
  graveur: { nom: 'graveur de bureau', P: 5, classe: '4', txt: '5 W' }, decoupe: { nom: 'découpeuse', P: 1000, classe: '4', txt: '1000 W' },
};
export const limiteLB = n => 10 ** (n + 1);                                    // W/m²
export const echelon = E => { for (let n = 1; n <= 10; n++) if (E <= limiteLB(n) * (1 + 1e-9)) return n; return null; };   // null : aucune lunette ne suffit

// ── Défis ──
const tire = (t, r) => t[Math.floor(r() * t.length) % t.length], rond = x => Number(x.toPrecision(6));
// Laser : irradiances limitées à celles du tableau des lunettes, de LB4 à LB8
export function tirageDefi(genre, avant, r = Math.random) {
  let d;
  for (let i = 0; i < 40; i++) {
    if (genre === 'puissance') { const [txt, S] = tire([['un panneau solaire', 2], ['un chauffe-eau solaire', 4], ['une voile de bateau', 15], ['un four solaire', 0.5], ['le toit d’un camping-car', 6], ['une lampe de jardin solaire', 0.02], ['une vitre', 1.5]], r), E = tire([200, 300, 600, 800, 900], r); d = { genre, txt, S, E, vrai: rond(E * S) }; }
    else if (genre === 'rendement') { const S = tire([1.6, 1.8, 2, 2.5], r), E = tire([500, 600, 800, 1000], r), eta = tire([0.15, 0.17, 0.19, 0.2, 0.22], r), Pe = Math.round(E * S * eta); d = { genre, S, E, Pe, vrai: 100 * Pe / (E * S) }; }
    else { const [txt, P] = tire([['un laser de marquage', 20], ['un graveur', 5], ['un laser de soudage', 500], ['une découpeuse', 1000], ['un laser de laboratoire', 0.5]], r), S = tire([1e-3, 1e-4, 1e-5, 1e-6], r), E = rond(P / S); if (E > 1e9 || E <= 1e4) continue; d = { genre, txt, P, S, E, vrai: echelon(E) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) break;
  }
  return d;
}
