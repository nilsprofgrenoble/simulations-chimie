import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, stylePetitBouton } from './commun';
import { CHAPITRES_AIDE } from './aideChapitres';
import { SERIES_AIDE } from './aideSeries';
import AideEfface from './AideEfface';

// En haut d'un chapitre : les exercices « L'aide qui s'efface », ouverts par-dessus la page.
export default function EncartAide({ chap }) {
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => {
    if (!ouvert) return undefined;
    const f = e => { if (e.key === 'Escape') setOuvert(false); };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f);
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; };
  }, [ouvert]);
  const serie = SERIES_AIDE[chap];
  if (!serie) return null;
  return (
    <div data-encart-aide style={{ margin: '0 0 16px', padding: '12px 16px', borderRadius: 20, border: '2px solid #f5a31a', background: '#fffbeb', textAlign: 'left', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
      <div style={{ flex: '1 1 240px', minWidth: 0, lineHeight: 1.45 }}>
        <div style={{ fontSize: 17, fontWeight: 800, color: '#7c2d12' }}>Exercices : l’aide qui s’efface</div>
        <div style={{ fontSize: 14, color: KIT.txt2 }}>{CHAPITRES_AIDE[chap]}. Le premier exercice est résolu, puis vous faites une ligne de plus à chaque réussite.</div>
      </div>
      <button type="button" data-ouvrir-aide onClick={() => setOuvert(true)} style={{ ...stylePetitBouton(true, '#0b4f94'), minHeight: 44 }}>Commencer</button>
      {ouvert && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Exercices : l’aide qui s’efface" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 100001, background: '#f8fafc', overflowY: 'auto', textAlign: 'left' }}>
          <div style={{ maxWidth: 560, margin: '0 auto', padding: '10px 12px 0', textAlign: 'right' }}>
            <button type="button" data-fermer-aide onClick={() => setOuvert(false)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Fermer</button>
          </div>
          <AideEfface serie={serie}/>
        </div>, document.body)}
    </div>);
}
