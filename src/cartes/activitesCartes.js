// « Avant », « Après » et « Selon vous » avec des cartes : une réponse se vote en plusieurs fois (une lettre par étape), puis elle
// est envoyée en une seule, comme celle d'un téléphone. L'ordre des lettres est celui de l'écran projeté. Test : activitesCartes.test.mjs
import { BILANS, ordreChoix, coderBilan } from '../encoreModele.js';
import { SELON, coderSelon } from '../selonModele.js';

export const SUR = ['Sûr·e', 'J’hésite'];

/** { nom, etapes: [{ titre, texte, choix }], coder(lettres) } ou null si l'activité ne se fait pas avec des cartes. */
export function activiteCartes(cle) {
  const b = BILANS.find(x => x.cle === cle);
  if (b) return {
    nom: b.nom,
    etapes: b.sujets.map((s, i) => { const x = s[b.moment], textes = [x.ok, x.idee, 'Je ne sais pas']; return { titre: `Question ${i + 1}`, texte: x.q, choix: ordreChoix(b, i).map(c => textes[c]) }; }),
    coder: lettres => coderBilan(b, lettres.map((l, i) => ordreChoix(b, i)[l])),
  };
  const a = SELON.find(x => x.cle === cle);
  if (a) return {
    nom: a.nom,
    etapes: [
      { titre: 'Le schéma', texte: a.question, choix: a.options.map((o, i) => `Schéma ${'ABC'[i]}`) },
      { titre: 'La raison', texte: 'Pourquoi ?', choix: a.raisons.map(r => r.txt) },
      { titre: 'Sûr·e ?', texte: 'Es-tu sûr·e de toi ?', choix: SUR },
    ],
    coder: ([o, r, s]) => coderSelon(a, { o, r, s: s === 0 ? 1 : 0 }),
  };
  return null;
}
export const complet = (act, lettres) => !!lettres && act.etapes.every((_, i) => lettres[i] != null);
