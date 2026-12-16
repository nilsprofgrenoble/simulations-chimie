// Mesures en direct de la page « Arduino en direct » vers la simulation 435 (château d'eau du labo).
// Canal du navigateur entre onglets du même site (BroadcastChannel « paillasse-mesures ») : la page Arduino garde la connexion à la carte
// (Web Serial ne permet qu'une page par carte) et diffuse ses mesures ; la simulation les reçoit, sans copier-coller ni fichier.
// Messages de la page : { type: 'mesures', tp, titres, essais: [{ nom, lignes: [[...valeurs]] }], carte: 'carte' | 'demo' | 'aucune', pause }
//                       { type: 'vivant', tp, carte, pause } (toutes les secondes) ; { type: 'fermee', tp } (page fermée ou rechargée)
// Message de la simulation : { type: 'demande', tp } (à l'ouverture : la page renvoie aussitôt toutes ses mesures).
import { useEffect, useRef, useState } from 'react';

export const CANAL = 'paillasse-mesures';
export const SILENCE_MS = 5000;   // plus de nouvelles de la page depuis 5 s : « Mesures arrêtées »

// statut : 'aucun' (jamais rien reçu), 'direct' (la page est ouverte), 'arrete' (page fermée ou silencieuse) ; les mesures reçues restent affichées
export function useMesuresArduino(tp) {
  const [etat, setEtat] = useState({ statut: 'aucun', titres: '', essais: [], carte: 'aucune', pause: false, recu: 0 });
  const dernier = useRef(0), aRecu = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return undefined;
    const canal = new BroadcastChannel(CANAL);
    canal.onmessage = ev => {
      const d = ev.data || {};
      if (d.tp !== tp) return;
      if (d.type === 'fermee') { dernier.current = 0; setEtat(e => (e.statut === 'aucun' ? e : { ...e, statut: 'arrete' })); return; }
      dernier.current = Date.now();
      if (d.type === 'mesures' && Array.isArray(d.essais)) {
        aRecu.current = true;
        setEtat({ statut: 'direct', titres: String(d.titres || ''), essais: d.essais.filter(x => x && Array.isArray(x.lignes)), carte: d.carte || 'aucune', pause: !!d.pause, recu: Date.now() });
      } else if (d.type === 'vivant') {
        if (!aRecu.current) { canal.postMessage({ type: 'demande', tp }); return; }   // la simulation s'est ouverte après le dernier envoi : tout redemander
        setEtat(e => (e.statut === 'direct' && e.carte === d.carte && e.pause === !!d.pause ? e : { ...e, statut: 'direct', carte: d.carte || 'aucune', pause: !!d.pause }));
      }
    };
    canal.postMessage({ type: 'demande', tp });
    const id = setInterval(() => {
      if (dernier.current && Date.now() - dernier.current > SILENCE_MS) { dernier.current = 0; setEtat(e => (e.statut === 'direct' ? { ...e, statut: 'arrete' } : e)); }
    }, 1000);
    return () => { clearInterval(id); canal.close(); };
  }, [tp]);
  return etat;
}
