import { useState } from 'react';

// Envoi d'une réponse en direct (robot obéissant, charge cachée) : garder ce qui est parti, permettre de changer d'avis.
// cle : texte qui résume la réponse en cours (null : pas de réponse) ; envoyer(point) absent : essai, rien ne part.
export function useEnvoi(envoyer, cle, envoye) {
  const [parti, setParti] = useState(null), [envoi, setEnvoi] = useState(false), [msg, setMsg] = useState('');
  const partir = async point => {
    setMsg(''); setEnvoi(true);
    try { await envoyer(point.map(v => Math.round(v * 1e6) / 1e6)); setParti(cle); navigator.vibrate?.(25); }
    catch (e) { setMsg(e?.message || 'Réponse non envoyée, réessaie.'); }
    setEnvoi(false);
  };
  return { parti, envoi, msg, partir, change: cle !== null && cle !== parti, deja: !!parti || !!envoye };
}
