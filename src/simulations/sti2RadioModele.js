// Modèle de la simulation 488 « Radioactivité : rayonnements, activité et demi-vie » (Tle STI2D). Fichier sans React, testé par sti2RadioModele.test.mjs.
// Capacités (BO, annexe 2, terminale STI2D, « Propriétés des matériaux et organisation de la matière » ; jamais affichées à l'élève) :
//   distinguer la radioactivité naturelle de la radioactivité artificielle ; citer les types de rayonnement et la nature des particules émises ;
//   définition et unité de l'activité ; exploiter la définition de la demi-vie ; comparer la décroissance de deux espèces.
// La demi-vie est notée t½ : A(t) = A(0) × (1/2)^(t / t½). (Le texte du programme confond la demi-vie avec la constante de temps τ : non repris.)
// Demi-vies : valeurs usuelles arrondies.
export const NB = '\u00a0';
export const nbf = (v, d = 0) => { const [e, f] = Math.abs(v).toFixed(d).split('.'), g = e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); return `${v < 0 && Number(Math.abs(v).toFixed(d)) ? '−' : ''}${g}${f ? `,${f}` : ''}`; };

export const SOURCES = {
  f18: { nom: 'fluor 18', th: 110, u: 'min', ray: 'b+', origine: 'artificielle', usage: 'imagerie médicale' },
  tc99m: { nom: 'technétium 99m', th: 6, u: 'h', ray: 'g', origine: 'artificielle', usage: 'imagerie médicale' },
  rn222: { nom: 'radon 222', th: 3.8, u: 'jours', ray: 'a', origine: 'naturelle', usage: 'gaz sortant du sol' },
  i131: { nom: 'iode 131', th: 8, u: 'jours', ray: 'b-', origine: 'artificielle', usage: 'soin de la thyroïde' },
  co60: { nom: 'cobalt 60', th: 5.3, u: 'ans', ray: 'b-', origine: 'artificielle', usage: 'stérilisation de matériel' },
  cs137: { nom: 'césium 137', th: 30, u: 'ans', ray: 'b-', origine: 'artificielle', usage: 'déchets de réacteurs' },
};
export const HEURES = { min: 1 / 60, h: 1, jours: 24, ans: 24 * 365.25 };

export const activite = (A0, t, th) => A0 * 0.5 ** (t / th);         // t et th dans la même unité
export const comptage = (N, duree) => N / duree;                     // Bq, N désintégrations pendant duree secondes
export const restant = n => 0.5 ** n;                                // fraction restante après n demi-vies
export const dureeH = (s, t) => t * HEURES[SOURCES[s].u];            // durée en heures

// ── La seringue du parcours (inventée) : fluor 18, 800 MBq à 8 h ──
export const SERINGUE = { A0: 800, th: 110 };                        // MBq, minutes
export const CONTROLE = { N: 30000, duree: 20 };                     // goutte de contrôle : 30 000 désintégrations en 20 s → 1500 Bq
export const horloge = min => { const t = 480 + Math.round(min); return `${Math.floor(t / 60) % 24}${NB}h${NB}${String(t % 60).padStart(2, '0')}`; };

// ── Rayonnements et écrans : ce que chaque écran arrête (ordre de grandeur, le plomb atténue les γ sans les arrêter tous) ──
export const ECRANS = { papier: { nom: 'feuille de papier' }, alu: { nom: 'aluminium, quelques mm' }, plomb: { nom: 'plomb épais' } };
export const RAYONS = { a: { nom: 'α', particule: 'noyau d’hélium 4' }, b: { nom: 'β', particule: 'électron ou positon' }, g: { nom: 'γ', particule: 'photon' } };
export const passe = (ray, ecran) => !ecran || (ray === 'a' ? false : ray === 'b' ? ecran === 'papier' : ecran === 'plomb' ? 'attenue' : true);

// ── Défis ──
const tire = (t, r) => t[Math.floor(r() * t.length) % t.length], rond = x => Number(x.toPrecision(6));
export function tirageDefi(genre, avant, r = Math.random) {
  let d;
  for (let i = 0; i < 40; i++) {
    if (genre === 'comptage') { const duree = tire([10, 20, 30, 60], r), A = tire([40, 120, 250, 600, 1500, 3200], r); d = { genre, duree, N: A * duree, vrai: A }; }
    else if (genre === 'restante') { const s = tire(Object.keys(SOURCES), r), n = tire([2, 3, 4, 5], r), A0 = tire([160, 320, 640, 800, 1600], r); d = { genre, s, n, A0, t: rond(n * SOURCES[s].th), vrai: rond(A0 * restant(n)) }; }
    else { const s = tire(Object.keys(SOURCES), r), n = tire([2, 3, 4], r), A0 = tire([160, 320, 640, 800], r); d = { genre, s, n, A0, A: rond(A0 * restant(n)), t: rond(n * SOURCES[s].th), vrai: SOURCES[s].th }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) break;
  }
  return d;
}
