// Sim 491 (1re STI2D) : notion d'onde. Modèle pur, testé par sti1OndeModele.test.mjs.
// Capacités (BO, 1re STI2D, « Notion d'onde ») : ondes mécaniques et milieux ; onde électromagnétique sans milieu ; transfert d'énergie
// sans déplacement de matière ; longitudinale ou transversale ; guide d'onde ; période, longueur d'onde, célérité ; λ = c/f ;
// onde et transport de l'information. Transmission, réflexion et absorption sont traitées par les exercices (hors de ce parcours).
export const NB = '\u00a0';
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const puissance10 = n => `10${String(n).split('').map(c => SUP[c] ?? c).join('')}`;
export const nbf = (v, d) => (d === undefined ? String(Number(v.toPrecision(6))) : Number(v).toFixed(d)).replace('.', ',');
export function sci(x, cs = 2) { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${m.replace('.', ',')}${NB}×${NB}${puissance10(Number(e))}`; }

export const lambda = (c, f) => c / f;       // m
export const celerite = (l, T) => l / T;     // m/s
export const frequence = T => 1 / T;         // Hz

// Exploration : milieux, célérités usuelles (m/s) et fréquences proposées (Hz)
export const MILIEUX = {
  corde: { nom: 'une corde', c: 4, sorte: 'corde', long: false, meca: true, f: [1, 2, 4] },
  ressort: { nom: 'un ressort', c: 2, sorte: 'ressort', long: true, meca: true, f: [0.5, 1, 2] },
  air: { nom: 'le son dans l’air', c: 340, sorte: 'son', long: true, meca: true, f: [20, 440, 4000, 20000] },
  eau: { nom: 'le son dans l’eau', c: 1500, sorte: 'son', long: true, meca: true, f: [440, 4000, 40000] },
  acier: { nom: 'le son dans l’acier', c: 5900, sorte: 'son', long: true, meca: true, f: [440, 4000, 40000] },
  vide: { nom: 'une onde radio dans l’air', c: 3.0e8, sorte: 'radio', long: false, meca: false, f: [1.0e8, 9.0e8, 2.4e9] },
  fibre: { nom: 'la lumière dans une fibre optique', c: 2.0e8, sorte: 'fibre', long: false, meca: false, f: [2.0e14] },
};
export const freqTexte = f => (f >= 1e12 ? `${sci(f)}${NB}Hz` : f >= 1e9 ? `${nbf(f / 1e9)}${NB}GHz` : f >= 1e6 ? `${nbf(f / 1e6)}${NB}MHz` : f >= 1000 ? `${nbf(f / 1000)}${NB}kHz` : `${nbf(f)}${NB}Hz`);
export function longueurTexte(l) {
  if (l >= 1) return `${nbf(l, l >= 100 ? 0 : 1)}${NB}m`;
  if (l >= 0.01) return `${nbf(l * 100, 1)}${NB}cm`;
  if (l >= 0.001) return `${nbf(l * 1000, 1)}${NB}mm`;
  return `${nbf(l * 1e6, 1)}${NB}µm`;
}
export const celeriteTexte = c => (c >= 1e6 ? `${sci(c)}${NB}m/s` : `${nbf(c)}${NB}m/s`);

// Code tout ou rien : un bit 1 = onde émise, un bit 0 = silence
export const bitsTexte = bits => bits.join('');
export const ORDRES = { '1010': 'allumer la lampe', '1100': 'fermer les volets', '0110': 'sonner à la porte', '1001': 'monter le chauffage' };

const tire = (l, prev) => { let x; do x = l[Math.floor(Math.random() * l.length)]; while (l.length > 1 && x === prev); return x; };
export const TYPES = [
  ['le son d’une sonnette dans l’air', 'meca', 'long'], ['une vague à la surface d’un bassin', 'meca', 'trans'], ['une secousse sur une corde tendue', 'meca', 'trans'],
  ['une compression qui parcourt un ressort', 'meca', 'long'], ['un ultrason dans l’eau', 'meca', 'long'], ['le signal radio d’un téléphone', 'em', 'trans'],
  ['la lumière d’une fibre optique', 'em', 'trans'], ['l’infrarouge d’une télécommande', 'em', 'trans'],
];
export function tirageDefi(genre, prev) {
  if (genre === 'calc') {
    const q = tire(['lambda', 'c', 'f']);
    if (q === 'c') { const l = tire([0.4, 0.8, 1.5, 2, 2.5, 3]), T = tire([0.2, 0.25, 0.5, 0.8]); return { genre, q, l, T, vrai: celerite(l, T) }; }
    if (q === 'f') { const c = tire([340, 1500]), l = tire([0.5, 0.85, 1.7, 3]); return { genre, q, c, l, vrai: c / l }; }
    const c = tire([340, 1500]), f = tire([500, 1000, 2000, 4000, 40000]); return { genre, q, c, f, vrai: lambda(c, f) };
  }
  if (genre === 'type') { const t = tire(TYPES, prev && prev.t); const q = t[1] === 'em' ? 'milieu' : tire(['milieu', 'sens']); return { genre, t, q, vrai: q === 'milieu' ? (t[1] === 'meca' ? 'mécanique' : 'électromagnétique') : (t[2] === 'long' ? 'longitudinale' : 'transversale') }; }
  let bits; do bits = [0, 1, 2, 3].map(() => (Math.random() < 0.5 ? 0 : 1)); while (!bits.includes(1) || !bits.includes(0) || (prev && prev.bits && bitsTexte(prev.bits) === bitsTexte(bits)));
  return { genre: 'code', bits, vrai: bitsTexte(bits) };
}
