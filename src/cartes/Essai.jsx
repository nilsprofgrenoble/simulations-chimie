// Essai sans séance : on lit de vraies cartes, rien n'est envoyé.
import { useState, useCallback, useEffect } from 'react';
import { LecteurCartes } from './LecteurCartes';
import { Barres, Grille } from './Tableaux';

export function Essai({ nombre }) {
  const [reponses, setReponses] = useState({});
  const lire = useCallback(cartes => setReponses(r => {
    if (cartes.every(c => r[c.numero] === c.lettre)) return r;
    const n = { ...r }; for (const c of cartes) n[c.numero] = c.lettre; return n;
  }), []);
  const total = Object.keys(reponses).length;
  // une petite vibration à chaque nouvelle carte : on sent que ça lit sans regarder l'écran
  useEffect(() => { if (total) navigator.vibrate?.(30); }, [total]);
  const haut = Math.max(nombre, ...Object.keys(reponses).map(Number));
  return (
    <>
      <LecteurCartes onLecture={lire} compteur={`${total} / ${haut} lue${total > 1 ? 's' : ''}`} />
      <div className="entete"><h2>{total} carte{total > 1 ? 's' : ''} lue{total > 1 ? 's' : ''}</h2><button type="button" onClick={() => setReponses({})} disabled={!total}>Effacer</button></div>
      <Barres reponses={reponses} nb={4} />
      <Grille nombre={haut} reponses={reponses} />
    </>);
}
