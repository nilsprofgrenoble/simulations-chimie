import { useEffect, useState } from "react";
import { ecouterReussite } from "./carnet";
import { getSession, estEleve, estProf } from "./serveur";
import { estDefi } from "./suivi";
import { ActionsDefi } from "./DefiAmi";
import { amiDeLAdresse } from "./defiAmi";

// Petite fenêtre « bravo » à chaque réussite d'un exercice ou d'un défi (un professeur la voit aussi : il découvre ce que voient ses élèves).
const MESSAGES_PARCOURS = {
  3: 'Un parcours sans aucune erreur : bravo !',
  2: 'Parcours terminé avec 1 à 3 erreurs : refais-le sans erreur pour les 3 étoiles (« revenir au début »).',
  1: 'Parcours terminé ! Refais-le pour gagner plus d’étoiles (« revenir au début ») : l’indice ne coûte rien.',
};
const MESSAGES = {
  3: 'Sans aucune aide : du premier coup !',
  2: 'Réussi avec une seule erreur : encore un effort pour les 3 étoiles !',
  1: 'Réussi ! Refais-le sans voir la correction et avec moins d’erreurs pour gagner plus d’étoiles.',
};

export function ToastRecompense({ naviguer }) {
  const [info, setInfo] = useState(null);
  useEffect(() => ecouterReussite(i => setInfo({ ...i, id: Date.now() })), []);
  useEffect(() => {
    if (!info) return undefined;
    // un défi propose de défier un ami : on laisse le temps de le voir, et la fenêtre reste ouverte pour qui vient du lien d'un ami
    const defi = estDefi(info.cle) && !/:defi\.parcours$/.test(info.cle);
    if (defi && amiDeLAdresse()) return undefined;
    const t = setTimeout(() => setInfo(null), defi ? 20000 : 6500);
    return () => clearTimeout(t);
  }, [info]);
  if (!info) return null;
  const eleve = estEleve(getSession());
  return (
    <div role="status" aria-live="polite" data-toast-recompense className="dock-toast" key={info.id}
      style={{ position: 'fixed', left: '50%', bottom: 18, transform: 'translateX(-50%)', zIndex: 1000, width: 'min(420px, calc(100vw - 24px))', boxSizing: 'border-box',
        color: '#fff', borderRadius: 18, padding: '14px 16px', background: '#1d6f66', border: '2px solid #0f3f3a',
        animation: 'toast-entree .45s cubic-bezier(.2,1.2,.3,1) both' }}>
      <style>{`
        @keyframes toast-entree { from { opacity: 0; transform: translate(-50%, 30px) scale(.9); } to { opacity: 1; transform: translate(-50%, 0) scale(1); } }
        @keyframes toast-etoile { 0% { transform: scale(0) rotate(-40deg); opacity: 0; } 70% { transform: scale(1.35) rotate(8deg); } 100% { transform: scale(1) rotate(0); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { [data-toast-recompense], [data-toast-recompense] * { animation: none !important; } }
      `}</style>
      <button onClick={() => setInfo(null)} aria-label="Fermer" style={{ position: 'absolute', right: 8, top: 4, background: 'none', border: 'none', color: 'rgba(255,255,255,.7)', fontSize: 20, cursor: 'pointer' }}>×</button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div aria-label={`${info.etoiles} étoile${info.etoiles > 1 ? 's' : ''}`} style={{ display: 'flex', gap: 2, fontSize: 30, lineHeight: 1 }}>
          {[1, 2, 3].map(k => <span key={k} style={{ color: k <= info.etoiles ? '#fbbf24' : 'rgba(255,255,255,.25)', textShadow: k <= info.etoiles ? '0 0 14px rgba(251,191,36,.8)' : 'none',
            display: 'inline-block', animation: k <= info.etoiles ? `toast-etoile .55s ${0.15 + 0.2 * k}s both` : 'none' }}>★</span>)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 16 }}>{/:defi\.parcours$/.test(info.cle || '') ? 'Parcours terminé !' : estDefi(info.cle) ? 'Défi relevé !' : 'Exercice réussi !'}</div>
          <div style={{ fontSize: 13.5, color: 'rgba(255,255,255,.85)', lineHeight: 1.4 }}>{(/:defi\.parcours$/.test(info.cle || '') ? MESSAGES_PARCOURS : MESSAGES)[info.etoiles]}</div>
        </div>
      </div>
      {estDefi(info.cle) && !/:defi\.parcours$/.test(info.cle) && <ActionsDefi sim={Number(info.cle.split(':')[0])} etoiles={info.etoiles} />}
      {!estProf(getSession()) && <div style={{ marginTop: 8, fontSize: 12.5 }}>
        {eleve ? <button onClick={() => { naviguer(39); setInfo(null); }} style={{ background: 'rgba(255,255,255,.15)', color: '#fff', border: 'none', borderRadius: 8, padding: '5px 10px', fontWeight: 700, cursor: 'pointer' }}>Voir mon carnet <span aria-hidden="true">▶</span></button>
          : <button onClick={() => { naviguer(39); setInfo(null); }} style={{ background: 'rgba(255,255,255,.15)', color: '#fff', border: 'none', borderRadius: 8, padding: '5px 10px', fontWeight: 700, cursor: 'pointer' }}>Se connecter pour garder mes étoiles <span aria-hidden="true">▶</span></button>}
      </div>}
    </div>);
}
