// Fin du parcours « Pour l'enseignant » des simulations « Apprendre Arduino sans carte » (462, 463, 465…) :
// « Donner cette simulation à mes élèves » (lien + QR code) et bouton vers la simulation suivante de la série.
// suite : { libelle, sim } ; sans sim, le bouton est grisé avec la mention « bientôt ».
import { useState, useEffect } from 'react';
import { KIT, styleBouton, stylePetitBouton, styleBoite, ORANGE_GUIDE } from '../commun';

const BLEU = '#0369a1';
export function FinEnseignantArduino({ simId, suite, texteEleves }) {
  const [ouvert, setOuvert] = useState(false);
  const [svg, setSvg] = useState('');
  const [copie, setCopie] = useState(false);
  const base = typeof window === 'undefined' ? '' : window.location.origin + import.meta.env.BASE_URL;
  const lien = `${base}?sim=${simId}`;
  useEffect(() => {
    if (!ouvert) return undefined;
    let vivant = true;
    import('qrcode-generator').then(m => {
      const q = m.default(0, 'M'); q.addData(lien); q.make();
      if (vivant) setSvg(q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }));
    }).catch(() => { /* sans QR : le lien reste utilisable */ });
    return () => { vivant = false; };
  }, [ouvert, lien]);
  const copier = () => { try { navigator.clipboard.writeText(lien).then(() => setCopie(true)); } catch { /* copie impossible : le lien reste affiché */ } };
  return (
    <span style={{ display: 'grid', gap: 8, width: '100%' }}>
      <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => setOuvert(o => !o)} aria-expanded={ouvert} style={{ ...styleBouton(true, ORANGE_GUIDE), minHeight: 44 }}>Donner cette simulation à mes élèves</button>
        {suite && (suite.sim
          ? <button onClick={() => { window.location.assign(`${base}?sim=${suite.sim}`); }} style={{ ...styleBouton(true, BLEU), minHeight: 44 }}>{suite.libelle}</button>
          : <button disabled style={{ ...styleBouton(false, BLEU), minHeight: 44, opacity: 0.6 }}>{suite.libelle} (bientôt)</button>)}
      </span>
      {ouvert && <span style={{ ...styleBoite, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', padding: 10 }}>
        <span role="img" aria-label="QR code du lien de la simulation" style={{ width: 120, height: 120, flex: 'none' }} dangerouslySetInnerHTML={{ __html: svg }} />
        <span style={{ display: 'grid', gap: 6, minWidth: 0, flex: 1, fontSize: 14, lineHeight: 1.5, color: KIT.txt }}>
          <span>{texteEleves}</span>
          <strong style={{ overflowWrap: 'anywhere' }}>{lien}</strong>
          <button onClick={copier} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40, justifySelf: 'start' }}>{copie ? 'Lien copié' : 'Copier le lien'}</button>
        </span>
      </span>}
    </span>);
}
