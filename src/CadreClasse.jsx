import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton } from './commun';

// ====================================================
//  L'écran à projeter d'une question interactive : réponses reçues en direct (sans aucun nom, rien sous 3 réponses),
//  un bouton pour montrer les réponses de la classe, un pour montrer la correction. Utilisé par DoigtDirect.jsx et DirectSim.jsx.
// ====================================================
const VERT = '#15803d', BLEU = '#0b4f94', MIN = 3;

export const Barre = ({ titre, nb, total, couleur = VERT }) => (
  <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontWeight: 700 }}><span>{titre}</span><span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{nb} sur {total}</span></div>
    <div style={{ height: 10, borderRadius: 5, background: '#e2e8f0', overflow: 'hidden', marginTop: 4 }}><div style={{ width: `${total ? 100 * nb / total : 0}%`, height: '100%', background: couleur }}/></div>
  </div>);

// Barre du bas de l'écran projeté, comme pour les QCM : une seule action à la fois (montrer la réponse, puis question suivante ou classement).
// suite = { rang, total, onSuivante?, onClassement? } ; flèche droite, espace ou télécommande déclenchent l'action.
export function BarreSuite({ suite, revele, reveler }) {
  const action = !revele ? { lib: 'Montrer la réponse', fn: reveler }
    : suite.onSuivante ? { lib: 'Question suivante', fn: suite.onSuivante }
    : suite.onClassement ? { lib: 'Terminer et montrer le classement', fn: suite.onClassement } : null;
  useEffect(() => {
    const f = e => {
      if (e.target?.closest?.('input, textarea, select, button')) return;
      if ((e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') && action) { e.preventDefault(); action.fn(); }
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });
  return (<>
    <style>{'[data-doigt-classe]:has([data-barre-suite]), [data-paris-classe]:has([data-barre-suite]) { padding-bottom: 0; }'}</style>
    <div data-barre-suite style={{ position: 'sticky', bottom: 0, zIndex: 3, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', padding: '10px 0 max(6px, env(safe-area-inset-bottom))', marginTop: 12, background: '#fff', borderTop: '1px solid #e2e8f0' }}>
      {suite.total > 0 && <b style={{ color: '#475569' }}>Question interactive {suite.rang} / {suite.total}</b>}
      {action && <button type="button" data-action-suite onClick={action.fn} style={{ ...styleBouton(true, revele ? BLEU : VERT), minHeight: 50, fontSize: 18, padding: '10px 22px', flex: '0 1 420px' }}>{action.lib}</button>}
    </div></>);
}

export function CadreClasse({ titre, nomVoir, lire, reveler, exemple = false, fictifs, onFermer, visuel, children, suite }) {
  const [recu, setRecu] = useState(null), [erreur, setErreur] = useState(null);
  const [points, setPoints] = useState(false), [zone, setZone] = useState(false);
  const fermerRef = useRef(null);

  useEffect(() => {
    if (exemple) return undefined;
    let vivant = true, occupe = false;
    const tour = async () => {
      if (occupe || document.visibilityState === 'hidden') return;
      occupe = true;
      try { const r = await lire(); if (vivant) { setRecu(r); setErreur(null); if (r.etat === 'revele') { setPoints(true); setZone(true); } } }
      catch (e) { if (vivant) setErreur(e?.message || 'Connexion interrompue.'); }
      occupe = false;
    };
    tour(); const t = setInterval(tour, 2000);
    return () => { vivant = false; clearInterval(t); };
  }, [exemple, lire]);

  useEffect(() => {
    const f = e => { if (e.key === 'Escape') onFermer(); };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f); fermerRef.current?.focus();
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; };
  }, [onFermer]);

  const tous = exemple ? fictifs : recu?.traces ?? [], n = exemple ? fictifs.length : recu?.recus ?? 0;
  const vue = { tous, points, zone };
  const montrerZone = async v => {
    setErreur(null);
    if (!exemple) { try { await reveler(v); } catch (e) { setErreur(e?.message || 'Action non enregistrée, réessayez.'); return; } }
    setZone(v); if (v) setPoints(true);
  };
  return createPortal(
    <div data-doigt-classe role="dialog" aria-modal="true" aria-label="Les réponses de la classe" style={{ position: 'fixed', inset: 0, zIndex: 100002, background: '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left' }}>
      <style>{`
        [data-doigt-classe] { padding: 12px 14px 20px; box-sizing: border-box; }
        [data-doigt-classe] .dc-corps { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { [data-doigt-classe] { padding: 14px 24px; } [data-doigt-classe] .dc-corps { grid-template-columns: minmax(0, 1fr) minmax(300px, 30vw); align-items: start; } }`}</style>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 'clamp(19px, 2.2vw, 32px)', lineHeight: 1.35, color: KIT.txt, flex: 1, minWidth: 0 }}>{titre}</h2>
        <button ref={fermerRef} type="button" onClick={onFermer} style={{ ...styleBouton(false), minHeight: 44, flex: 'none' }}>Fermer</button>
      </div>
      <div className="dc-corps">
        {visuel(vue)}
        <div style={{ display: 'grid', gap: 12, minWidth: 0, alignContent: 'start' }}>
          <div role="status" style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 14, padding: '10px 14px' }}>
            {exemple || recu ? <><div style={{ fontSize: 'clamp(24px, 2.6vw, 38px)', fontWeight: 800, color: '#9a3412', fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}>{n} réponse{n > 1 ? 's' : ''}</div>
              <div style={{ fontSize: 15, color: KIT.txt2, lineHeight: 1.45 }}>{exemple ? 'Exemple avec des élèves fictifs.' : n < MIN ? `Les réponses s’affichent à partir de ${MIN}, pour que personne ne soit reconnaissable.` : 'Reçues en direct, sans aucun nom.'}</div></>
              : <div style={{ fontSize: 15, color: KIT.txt2 }}>{erreur ? 'Les réponses sont momentanément indisponibles.' : 'Lecture des réponses…'}</div>}
          </div>
          {!points && tous.length > 0 && <button type="button" onClick={() => setPoints(true)} style={{ ...styleBouton(true, BLEU), minHeight: 50, fontSize: 17 }}>{nomVoir}</button>}
          {zone ? <button type="button" onClick={() => montrerZone(false)} style={{ ...styleBouton(false), minHeight: 44 }}>Cacher la réponse</button>
            : suite ? null : <button type="button" onClick={() => montrerZone(true)} style={{ ...styleBouton(points, VERT), minHeight: 50, fontSize: 17 }}>Montrer la réponse</button>}
          {erreur && recu && <div role="alert" style={{ fontSize: 14, color: '#b91c1c' }}>{erreur}</div>}
          {children(vue)}
        </div>
      </div>
      {suite && <BarreSuite suite={suite} revele={zone} reveler={() => montrerZone(true)}/>}
    </div>, document.body);
}
