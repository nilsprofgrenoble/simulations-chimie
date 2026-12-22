// Sim 476 « Isolation acoustique : réfléchir, absorber, transmettre » (Tle STI2D, « Ondes sonores »).
// Capacités (BO, annexe 3) : mettre en évidence expérimentalement la transmission ou l'absorption d'un son par différents matériaux ;
// exploiter la relation entre intensité acoustique et niveau sonore ; mesurer des niveaux sonores. Situation du programme : « étude comparative des solutions d'isolation acoustique ».
// R = L₁ − L₂ et α ne sont pas au programme : relations et tableaux toujours donnés.
// Sources : fiche B2 du CIDB (R_w, épaisseurs, masses, coefficients d'absorption) ; fiches d'essai Rockwool BAT AR316 (72/48, R_w = 42 dB) et BAT AR317 (120/70, R_w = 50 dB),
// valeurs PAR OCTAVE (à 125 Hz : 17,5 dB pour la 72/48 ; 15,7 dB est la valeur par tiers d'octave) ; fiche A5 du CIDB (écart entre laboratoire et réalité, souvent plus de 5 dB).
import { NB, nbf } from './sti1SignauxModele.js';
export { NB, nbf };

// couches : [matière, épaisseur en cm] ; R : indice global R_w en dB ; m : masse en kg par m²
export const CLOISONS = {
  vide: { nom: 'Plaques de plâtre 72/48, vide', court: 'plaques, vide', e: 7.2, R: 34, m: 24, face: 0.03, couches: [['plaque', 1.2], ['vide', 4.8], ['plaque', 1.2]] },
  carreaux: { nom: 'Carreaux de plâtre', court: 'carreaux de plâtre', e: 10, R: 38, m: 100, face: 0.03, couches: [['carreau', 10]] },
  laine: { nom: 'Plaques de plâtre 72/48, laine minérale', court: 'plaques et laine', e: 7.2, R: 42, m: 24, face: 0.03, couches: [['plaque', 1.2], ['laine', 4.8], ['plaque', 1.2]] },
  doubleVide: { nom: 'Doubles plaques 98/48, vide', court: 'doubles plaques, vide', e: 9.8, R: 42, m: 48, face: 0.03, couches: [['plaque', 1.25], ['plaque', 1.25], ['vide', 4.8], ['plaque', 1.25], ['plaque', 1.25]] },
  double: { nom: 'Doubles plaques 98/48, laine minérale', court: 'doubles plaques et laine', e: 9.8, R: 49, m: 48, face: 0.03, couches: [['plaque', 1.25], ['plaque', 1.25], ['laine', 4.8], ['plaque', 1.25], ['plaque', 1.25]] },
  d120Vide: { nom: 'Doubles plaques 120/70, vide', court: 'doubles plaques larges, vide', e: 12, R: 44, m: 48, face: 0.03, couches: [['plaque', 1.25], ['plaque', 1.25], ['vide', 7], ['plaque', 1.25], ['plaque', 1.25]] },
  d120: { nom: 'Doubles plaques 120/70, laine minérale', court: 'doubles plaques larges et laine', e: 12, R: 52, m: 48, face: 0.03, couches: [['plaque', 1.25], ['plaque', 1.25], ['laine', 7], ['plaque', 1.25], ['plaque', 1.25]] },
  beton: { nom: 'Béton', court: 'béton', e: 15, R: 55, m: 350, face: 0.02, couches: [['beton', 15]] },
};
export const TABLEAU = ['vide', 'carreaux', 'laine', 'double', 'd120', 'beton'];
// Structures à construire dans l'exploration : [clé, nom, cloison vide, cloison avec laine]
export const STRUCTURES = [
  ['simple', 'Une plaque de chaque côté (72/48)', 'vide', 'laine'],
  ['double', 'Deux plaques de chaque côté (98/48)', 'doubleVide', 'double'],
  ['large', 'Deux plaques, vide plus large (120/70)', 'd120Vide', 'd120'],
  ['carreaux', 'Carreaux de plâtre (10 cm)', 'carreaux', 'carreaux'],
  ['beton', 'Béton (15 cm)', 'beton', 'beton'],
];
export const cloisonDe = (structure, laine) => { const s = STRUCTURES.find(x => x[0] === structure) || STRUCTURES[0]; return laine ? s[3] : s[2]; };

export const L1 = 95, OBJECTIF = 45;                                 // situation inventée : niveau d'une batterie, niveau maximal voulu à côté
export const transmis = (L, R) => L - R;                             // R = L₁ − L₂
export const partTransmise = R => 10 ** (-R / 10);                   // I transmise / I incidente
export const affaiblissement = part => -10 * Math.log10(part);
// Trois parts de l'intensité, en % de l'intensité incidente. α compte tout ce qui n'est pas renvoyé, donc aussi ce qui traverse.
export function parts(alpha, R) { const tr = Math.min(alpha, partTransmise(R)); return { r: 100 * (1 - alpha), a: 100 * (alpha - tr), t: 100 * tr }; }
export const PANNEAU = { r: 90, a: 9, t: 1 };                        // panneau de bois léger : valeurs d'exemple

export const BANDES = [125, 250, 500, 1000, 2000, 4000];
export const R_BANDES = {
  laine: [17.5, 31.8, 46.4, 53.6, 55.7, 44.7],                       // Rockwool BAT AR316
  d120: [24.3, 42.6, 52.6, 58.1, 60.0, 52.6],                        // Rockwool BAT AR317
};
export const SOURCES = {                                             // niveaux par bande, en dB : valeurs choisies pour la simulation
  essai: { nom: 'Bruit d’essai (70 dB partout)', L: [70, 70, 70, 70, 70, 70] },
  batterie: { nom: 'Batterie', L: [82, 78, 75, 74, 73, 72] },
  voix: { nom: 'Voix', L: [52, 66, 70, 65, 60, 52] },
};
export const bandesTransmises = (source, cloison) => SOURCES[source].L.map((L, i) => Math.max(0, L - R_BANDES[cloison][i]));
export const bandeDominante = l => BANDES[l.indexOf(Math.max(...l))];
// Écoute : six sinusoïdes, une par bande. Derrière la cloison, chacune perd l'affaiblissement mesuré à sa fréquence ; seule la baisse d'ensemble est réduite, pour rester audible.
export function ecoute(source, cloison) {
  const L = SOURCES[source].L, max = Math.max(...L);
  return { comps: BANDES.map((f, i) => ({ f, a: 10 ** ((L[i] - max - (cloison ? R_BANDES[cloison][i] : 0)) / 20) })), gain: cloison ? 0.45 : 1, rythme: source === 'voix' ? 0 : 2 };
}

export const SURFACES = {                                            // α à 1000 Hz (CIDB, fiche B2)
  beton: { nom: 'béton lisse', alpha: 0.02 },
  platre: { nom: 'plâtre peint', alpha: 0.03 },
  moquette: { nom: 'moquette', alpha: 0.40 },
  velours: { nom: 'rideau de velours', alpha: 0.80 },
  mousse: { nom: 'mousse acoustique 50 mm', alpha: 0.90 },
};
export const perteReflexion = alpha => -10 * Math.log10(1 - alpha);  // dB perdus à chaque réflexion
export const niveauApres = (L, alpha, n) => Math.max(0, L - n * perteReflexion(alpha));

// ---------- défis ----------
const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
export const CHOIX_CLOISON = ['laine', 'double', 'd120', 'beton'];   // de la plus mince à la plus épaisse
export const plusMince = Rmin => CHOIX_CLOISON.find(k => CLOISONS[k].R >= Rmin) || null;
export const PLAINTES = [
  ['Dans une cantine aux murs nus, on doit crier pour se comprendre à la même table.', 'absorber'],
  ['Dans un gymnase, chaque coup de sifflet semble durer plusieurs secondes.', 'absorber'],
  ['Dans une salle de classe carrelée, la voix du professeur est brouillée par l’écho.', 'absorber'],
  ['Dans un studio d’enregistrement vide, les paroles enregistrées résonnent.', 'absorber'],
  ['Un locataire suit le film que regarde son voisin de palier.', 'isoler'],
  ['Dans un cabinet médical, on entend la consultation depuis la salle d’attente.', 'isoler'],
  ['Une chambre d’hôtel donne sur la machinerie de l’ascenseur, qui réveille les clients.', 'isoler'],
  ['Un bureau est installé contre un atelier : les machines gênent les appels.', 'isoler'],
];
export function tirageDefi(genre, r = Math.random) {
  if (genre === 'niveau') { const c = choisir(TABLEAU, r), L = choisir([80, 84, 88, 90, 92, 96, 100], r); return { genre, c, L, vrai: L - CLOISONS[c].R }; }
  if (genre === 'cloison') {
    const vrai = choisir(CHOIX_CLOISON, r), R = { laine: [38, 40, 41], double: [44, 46, 48], d120: [50, 51], beton: [53, 54] };
    const besoin = choisir(R[vrai], r), max = choisir([35, 38, 40, 42], r); return { genre, L: max + besoin, max, besoin, vrai };
  }
  const [texte, vrai] = choisir(PLAINTES, r); return { genre: 'plainte', texte, vrai };
}
