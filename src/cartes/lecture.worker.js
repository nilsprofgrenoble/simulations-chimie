// La lecture des cartes tourne à part : l'écran du téléphone reste fluide pendant qu'on balaie.
import { lireCartes } from './detecter';
self.onmessage = e => { try { self.postMessage({ cartes: lireCartes(e.data) }); } catch { self.postMessage({ cartes: null }); } };
