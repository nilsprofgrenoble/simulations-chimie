// Sim 475 « Niveau sonore : décibels, oreille et protection auditive » (Tle STI2D, « Ondes sonores »).
// Capacités (BO, annexe 3) : exploiter la relation entre l'intensité acoustique et le niveau sonore ; citer et exploiter le décibel ;
// exploiter les courbes de sensibilité de l'oreille (fréquences audibles, seuil d'audibilité, seuil de douleur) ; mesurer des niveaux sonores.
// Sources : ISO 226:2003 (seuil d'audibilité) ; décret du 7 août 2017 (concerts) ; INRS (repères de 80, 85 et 120 dB(A)) ;
// fiche 3M E-A-R Classic (mousse, SNR 29 dB) ; notice Alpine MusicSafe Pro, filtre argent (SNR 19 dB). Valeurs « APV » = protection estimée.
// Unités : I en W·m⁻², L en dB, f en Hz. Aucun calcul avec la distance (hors programme).
import { NB, nbf } from './sti1SignauxModele.js';
export { NB, nbf };

export const I0 = 1e-12;
export const niveau = I => 10 * Math.log10(I / I0);
export const intensite = L => I0 * 10 ** (L / 10);
export const I1 = 1e-2;                                    // une enceinte, au point de mesure (situation inventée)
export const LIMITE = 102;                                 // dB(A), moyenne sur 15 minutes
export const DOULEUR = 120, RISQUE = 80, TRAVAIL = 85;
export const niveauEnceintes = (n, p = 1) => (n > 0 && p > 0 ? niveau(n * p * I1) : null);

export const SEUIL = [[31.5, 59.5], [63, 37.5], [125, 22.1], [250, 11.4], [500, 4.4], [1000, 2.4], [2000, -1.3], [3150, -6.0], [4000, -5.4], [8000, 12.6], [12500, 12.3]];
export const FMIN = 20, FMAX = 20000;
// Entre deux fréquences de la norme : interpolation sur l'échelle logarithmique des fréquences. Hors du tableau : inconnu.
export function seuil(f) {
  if (f < SEUIL[0][0] || f > SEUIL[SEUIL.length - 1][0]) return null;
  const i = Math.max(1, SEUIL.findIndex(([x]) => x >= f)), [a, la] = SEUIL[i - 1], [b, lb] = SEUIL[i];
  return la + (lb - la) * Math.log(f / a) / Math.log(b / a);
}
export function verdict(f, L) {
  if (f < FMIN || f > FMAX) return 'inaudible';
  if (L >= DOULEUR) return 'douloureux';
  const s = seuil(f);
  return s === null ? 'inconnu' : L >= s ? 'audible' : 'inaudible';
}

export const FREQ_BOUCHON = [125, 250, 500, 1000, 2000, 4000, 8000];
export const BOUCHONS = {
  mousse: { nom: 'bouchon en mousse', court: 'mousse', snr: 29, att: [21.3, 22.0, 24.4, 25.1, 28.4, 38.0, 33.6], couleur: '#d97706' },
  filtre: { nom: 'bouchon à filtre pour musiciens', court: 'filtre', snr: 19, att: [8.6, 11.9, 15.0, 16.1, 20.2, 19.5, 25.8], couleur: '#2563eb' },
};
export const sousBouchon = (L, id) => L - (BOUCHONS[id] ? BOUCHONS[id].snr : 0);

// Écoute : un « morceau » de six sinusoïdes. Sous un bouchon, chacune perd son atténuation ; la baisse globale est réduite de moitié pour rester audible.
const MORCEAU = [[125, 1], [250, 0.8], [500, 0.65], [1000, 0.5], [2000, 0.4], [4000, 0.3]];
export function morceau(id) {
  const b = BOUCHONS[id];
  return { comps: MORCEAU.map(([f, a]) => ({ f, a: b ? a * 10 ** (-b.att[FREQ_BOUCHON.indexOf(f)] / 20) : a })), gain: b ? 10 ** (-b.snr / 40) : 1 };
}

// ---------- défis ----------
const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
export const PROTECTIONS = [['aucune', 'aucune protection'], ['filtre', 'filtre pour musiciens (SNR 19 dB)'], ['mousse', 'mousse (SNR 29 dB)']];
export const protectionSuffisante = L => (L < 80 ? 'aucune' : L - 19 < 80 ? 'filtre' : 'mousse');
export function tirageDefi(genre, r = Math.random) {
  if (genre === 'sources') {
    const L = choisir([70, 72, 75, 78, 80, 85, 88, 90], r), n = choisir([2, 3, 4, 5, 8, 10], r);
    return { genre, L, n, vrai: L + 10 * Math.log10(n), unite: 'dB' };
  }
  if (genre === 'audible') {
    const cas = choisir(['audible', 'inaudible', 'douloureux'], r);
    if (cas === 'douloureux') return { genre, f: choisir([125, 500, 1000, 4000], r), L: choisir([124, 126, 130], r), vrai: cas, unite: '' };
    const f = choisir([31.5, 63, 125, 250, 8000], r), s = seuil(f), e = choisir([8, 12, 18], r);
    const L = Math.round(cas === 'audible' ? s + e : s - e);
    return { genre, f, L, vrai: cas, unite: '' };
  }
  const L = choisir([70, 74, 86, 90, 94, 96, 101, 103, 105, 107], r);
  return { genre: 'protection', L, vrai: protectionSuffisante(L), unite: '' };
}
