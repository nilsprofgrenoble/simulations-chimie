import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pic } from './Pictos';
import './modeProjection.css';

// « Projeter » : pour le vidéoprojecteur, on ne garde que la simulation (ni en-tête, ni titre, ni menus, ni boutons flottants).
// Le plein écran du navigateur est demandé en plus quand il est permis ; « Quitter la projection » ou Échap ramène la page.
export function ModeProjection() {
  const [actif, setActif] = useState(false);
  const quitter = useCallback(() => {
    setActif(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }, []);
  const entrer = () => {
    setActif(true);
    document.documentElement.requestFullscreen?.().catch(() => { /* refusé : la page épurée suffit */ });
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!actif) return undefined;
    document.body.classList.add('projection');
    window.dispatchEvent(new Event('resize'));
    const echap = e => { if (e.key === 'Escape') quitter(); };
    const plein = () => { if (!document.fullscreenElement) quitter(); };   // sortie du plein écran par le navigateur
    document.addEventListener('keydown', echap);
    document.addEventListener('fullscreenchange', plein);
    return () => {
      document.body.classList.remove('projection');
      document.removeEventListener('keydown', echap);
      document.removeEventListener('fullscreenchange', plein);
      window.dispatchEvent(new Event('resize'));
    };
  }, [actif, quitter]);
  // changement de page pendant la projection : on quitte aussi le plein écran
  useEffect(() => () => { if (document.body.classList.contains('projection') && document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); }, []);
  return (<>
    <button type="button" className="bouton-projeter" onClick={entrer} data-projeter title="Afficher seulement la simulation, pour le vidéoprojecteur"><Pic n="projector"/>Projeter</button>
    {actif && createPortal(<button type="button" className="quitter-projection" onClick={quitter} data-quitter-projection>Quitter la projection ×</button>, document.body)}
  </>);
}
