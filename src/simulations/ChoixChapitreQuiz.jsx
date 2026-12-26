import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, stylePetitBouton } from '../commun';

// Choix du chapitre : un panneau dessiné par le site, à la place de la liste déroulante du téléphone (illisible avec des titres longs).
// chapitres = [{ id, nom, niveau, nb }] ; groupés par niveau quand aucun niveau n'est choisi. « Titre : détail » s'écrit sur deux lignes.
const BLEU = '#0b4f94';
const couper = nom => { const i = nom.indexOf(' : '); return i < 0 ? [nom, ''] : [nom.slice(0, i), nom.slice(i + 3)]; };
const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);

export default function ChoixChapitreQuiz({ valeur, nomValeur, chapitres, niveaux, grouper, onChoisir }) {
  const [ouvert, setOuvert] = useState(false), fermerRef = useRef(null), ouvrirRef = useRef(null);
  const fermer = () => { setOuvert(false); ouvrirRef.current?.focus(); };
  useEffect(() => {
    if (!ouvert) return undefined;
    const f = e => { if (e.key === 'Escape') { setOuvert(false); ouvrirRef.current?.focus(); } };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f); fermerRef.current?.focus();
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; };
  }, [ouvert]);
  const choisir = id => { onChoisir(id); fermer(); };
  const groupes = grouper ? niveaux.map(v => [v, chapitres.filter(c => c.niveau === v)]).filter(([, l]) => l.length) : [['', chapitres]];
  const ligne = (id, nom, nb) => {
    const [titre, detail] = couper(nom), actif = valeur === id;
    return (
      <button key={id || 'tous'} type="button" data-chapitre={id || 'tous'} aria-pressed={actif} onClick={() => choisir(id)}
        style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%', minHeight: 48, padding: '8px 12px', textAlign: 'left', font: 'inherit', cursor: 'pointer', borderRadius: 10, border: `1.5px solid ${actif ? BLEU : 'transparent'}`, background: actif ? '#eff6ff' : 'transparent', color: KIT.txt }}>
        <span style={{ flex: 1, minWidth: 0, lineHeight: 1.3 }}>
          <b style={{ display: 'block', fontSize: 15.5, color: actif ? BLEU : KIT.txt }}>{titre}</b>
          {detail && <span style={{ display: 'block', fontSize: 13, color: KIT.txt2 }}>{majuscule(detail)}</span>}
        </span>
        {nb !== undefined && <span style={{ flex: 'none', fontSize: 13, fontWeight: 800, color: KIT.txt2, background: '#f1f5f9', borderRadius: 999, padding: '2px 9px', fontVariantNumeric: 'tabular-nums' }}>{nb}</span>}
      </button>);
  };
  const [titre] = couper(nomValeur || 'Tous les chapitres');
  return (<>
    <button ref={ouvrirRef} type="button" data-quiz-chapitre aria-haspopup="dialog" onClick={() => setOuvert(true)}
      style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 48, width: '100%', padding: '6px 12px', textAlign: 'left', font: 'inherit', cursor: 'pointer', borderRadius: 10, border: `1.5px solid ${valeur ? BLEU : KIT.bord}`, background: valeur ? '#eff6ff' : '#fff', color: KIT.txt }}>
      <span style={{ fontSize: 13, color: KIT.txt2, flex: 'none' }}>Chapitre</span>
      <b style={{ flex: 1, minWidth: 0, fontSize: 15.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: valeur ? BLEU : KIT.txt }}>{valeur ? titre : 'Tous'}</b>
      <span aria-hidden="true" style={{ flex: 'none', color: BLEU }}>▾</span>
    </button>
    {ouvert && createPortal(
      <div onClick={fermer} style={{ position: 'fixed', inset: 0, zIndex: 100001, background: 'rgba(12,26,46,.5)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
        <div role="dialog" aria-modal="true" aria-label="Choisir un chapitre" data-choix-chapitre onClick={e => e.stopPropagation()}
          style={{ width: '100%', maxWidth: 560, maxHeight: '85dvh', display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: '18px 18px 0 0', textAlign: 'left', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', borderBottom: `1px solid ${KIT.bord}` }}>
            <b style={{ flex: 1, fontSize: 18, fontFamily: "'Outfit', sans-serif", color: '#0c1a2e' }}>Choisir un chapitre</b>
            <button ref={fermerRef} type="button" onClick={fermer} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Fermer</button>
          </div>
          <div style={{ overflowY: 'auto', overscrollBehavior: 'contain', padding: '8px 8px max(16px, env(safe-area-inset-bottom))' }}>
            {ligne('', 'Tous les chapitres')}
            {groupes.map(([v, l]) => <div key={v || 'seul'}>
              {v && <div style={{ fontSize: 13, fontWeight: 800, color: BLEU, padding: '12px 12px 4px' }}>{v}</div>}
              {l.map(c => ligne(c.id, c.nom, c.nb))}
            </div>)}
          </div>
        </div>
      </div>, document.body)}
  </>);
}
