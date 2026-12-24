import { useState, useEffect, useId } from "react";
import { calques, effetSuivant, DUREE_MS, pauseMs } from "./animNiveaux";
import "./animNiveaux.css";

// ═══════════════════════════════════════════════════════════════════════════
//  Illustration de niveau ou de palier qui s'anime de temps en temps : environ 3 s de mouvement,
//  puis immobile pendant 3 à 11 s (durée tirée au sort). Toucher l'image la relance.
//  Rien ne bouge si l'appareil demande de réduire les animations.
// ═══════════════════════════════════════════════════════════════════════════
const sansMouvement = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function IllustrationAnimee({ cle, url, taille, ...reste }) {
  const prefixe = 'an' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [jeu, setJeu] = useState({ effet: null, tour: 0 });   // effet nul : image au repos
  const [dernier, setDernier] = useState('motif');

  useEffect(() => {
    if (sansMouvement()) return undefined;
    // au repos : on attend la pause (courte la première fois) puis on lance un effet ; sinon on le laisse finir
    const t = setTimeout(() => {
      if (jeu.effet) { setDernier(jeu.effet); setJeu(j => ({ effet: null, tour: j.tour })); return; }
      if (document.hidden) { setJeu(j => ({ effet: null, tour: j.tour + 1 })); return; }
      setJeu(j => ({ effet: j.tour === 0 ? 'motif' : effetSuivant(dernier), tour: j.tour + 1 }));
    }, jeu.effet ? DUREE_MS : jeu.tour === 0 ? 700 : pauseMs());
    return () => clearTimeout(t);
  }, [jeu, dernier]);

  const relancer = () => { if (!sansMouvement()) setJeu(j => ({ effet: 'motif', tour: j.tour + 1 })); };
  return (
    <svg viewBox="0 0 480 480" width={taille} height={taille} onClick={relancer} data-illustration={cle} data-effet={jeu.effet || undefined} style={{ mixBlendMode: 'multiply', overflow: 'hidden' }} {...reste}>
      <image href={url} width="480" height="480" />
      {jeu.effet && <g key={jeu.tour} dangerouslySetInnerHTML={{ __html: calques(cle, jeu.effet, url, prefixe) }} />}
    </svg>);
}
