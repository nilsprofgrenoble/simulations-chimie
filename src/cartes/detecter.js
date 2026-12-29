// ═══════════════════════════════════════════════════════════════════════════
//  VOTE PAR CARTES : lecture des cartes dans une image.
//  Chaque carte porte un carré noir et blanc (marqueur ArUco, dictionnaire MIP 36h12, copie de js-aruco2, licence MIT).
//  Le marqueur donne le numéro de la carte ; son orientation donne la réponse : la lettre tenue en haut.
//  Tout se calcule sur l'appareil : aucune image n'est envoyée ni gardée.
// ═══════════════════════════════════════════════════════════════════════════
import { AR } from './aruco/aruco.js';

export const DICTIONNAIRE = 'ARUCO_MIP_36h12';
export const NB_CARTES_MAX = 50;   // les 50 premiers marqueurs ; au-delà, une lecture est forcément une erreur
const ECART_MAX = 4;               // cases mal lues tolérées sur 36 (la bibliothèque en tolère 11 par défaut : trop de fausses cartes)

// Orientation de la carte : angle de son bord haut dans l'image (y vers le bas). Debout = A ; côté droit en haut = B ; tête en bas = C ; côté gauche en haut = D.
export function lettreDeCoins(coins) {
  const angle = Math.atan2(coins[1].y - coins[0].y, coins[1].x - coins[0].x) * 180 / Math.PI;
  return ((Math.round(-angle / 90) % 4) + 4) % 4;
}

let detecteur = null;
export function lireCartes(image) {   // image : { width, height, data RGBA } (ImageData)
  if (!detecteur) detecteur = new AR.Detector({ dictionaryName: DICTIONNAIRE, maxHammingDistance: ECART_MAX + 1 });
  const vues = new Map();
  for (const m of detecteur.detect(image)) {
    if (m.id >= NB_CARTES_MAX || m.hammingDistance > ECART_MAX) continue;
    const deja = vues.get(m.id + 1);
    if (deja && deja.ecart <= m.hammingDistance) continue;
    vues.set(m.id + 1, { numero: m.id + 1, lettre: lettreDeCoins(m.corners), coins: m.corners, ecart: m.hammingDistance });
  }
  return [...vues.values()].sort((a, b) => a.numero - b.numero);
}

// Une réponse n'est retenue que si elle est vue deux fois de suite pour la même carte (en vidéo), ou d'emblée si la lecture est nette.
export function creerFiltre() {
  const dernieres = new Map();
  return (lues, { photo = false } = {}) => lues.filter(c => {
    const avant = dernieres.get(c.numero);
    dernieres.set(c.numero, c.lettre);
    return photo ? c.ecart <= 2 : avant === c.lettre;
  });
}

// Les bits d'une carte (6 × 6, 1 = blanc) : pour dessiner le marqueur à imprimer
let dico = null;
export function bitsDeCarte(numero) {
  if (!dico) dico = new AR.Dictionary(DICTIONNAIRE);
  return dico.codeList[numero - 1];
}
