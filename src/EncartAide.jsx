import { Riche } from './AideTexte';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { stylePetitBouton, Etoiles, KIT } from './commun';
import { Pic } from './Pictos';
import { SERIES_AIDE } from './aideSeries';
import { exercice } from './aideModele';
import { Schema } from './AideSchemas';
import AideEfface from './AideEfface';
import { codePas } from './codesPas';
import { chapDeLUrl } from './slugs';
import { cleAide, etoilesAide, lireAide, garderAide } from './aideEtoiles';
import { enregistrerAide } from './aideEnvoi';

const TITRE_B = "'Outfit', 'Inter', sans-serif";
// Le programme ne se distingue pas de la commande par son schéma : sa vignette montre la règle à écrire.
const Regle = () => <svg viewBox="0 0 320 200" className="ae-schema">
  {[['SI T < 37 °C', 'allumer', '#c2410c', 14], ['SI T > 38 °C', 'éteindre', '#0b4f94', 108]].map(([si, alors, c, y]) => <g key={si} fontWeight="700">
    <rect x="18" y={y} width="284" height="78" rx="14" fill="#fff" stroke={c} strokeWidth="3"/>
    <text x="36" y={y + 33} fontSize="24" fill="#0f172a">{si}</text><text x="70" y={y + 63} fontSize="24" fill={c}>→ {alors}</text></g>)}
</svg>;

// Dans un chapitre : une carte par type d'exercice « L'aide qui s'efface », avec son dessin et ses étoiles.

export default function EncartAide({ chap, eleve, etoilesSrv, noterEtoiles }) {
  const [ouvert, setOuvert] = useState(false);
  const commences = useRef(new Set());   // types dont le « commencé » est déjà envoyé
  useEffect(() => {
    if (!ouvert) return undefined;
    const f = e => { if (e.key === 'Escape') setOuvert(false); };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f);
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; };
  }, [ouvert]);
  const serie = SERIES_AIDE[chap];
  // Arrivée par un code PASn : « pas=famille » dans l'adresse, lu puis retiré ; l'événement couvre le cas où la page du chapitre est déjà affichée
  useEffect(() => {
    const lire = () => {
      const u = new URL(window.location.href), famille = u.searchParams.get('pas');
      if (!famille || !serie || chapDeLUrl() !== chap || !serie.familles.some(f => f.id === famille)) return;
      u.searchParams.delete('pas'); window.history.replaceState(null, '', u.toString());
      garderAide(serie.id, { ...lireAide(serie.id), famille }); setOuvert(true);
    };
    const t = setTimeout(lire, 0);
    window.addEventListener('ouvrir-pas', lire);
    return () => { clearTimeout(t); window.removeEventListener('ouvrir-pas', lire); };
  }, [chap, serie]);
  if (!serie) return null;
  const notes = etoilesAide(serie.id, eleve, etoilesSrv);
  const ouvrir = famille => { garderAide(serie.id, { ...lireAide(serie.id), famille }); setOuvert(true); };
  // élève connecté : on n'envoie que ce qui dépasse les étoiles déjà dans son compte
  const gagner = async (cle, n) => {
    if (!eleve) noterEtoiles(cle, 0);                      // visiteur : la page se relit sur l'appareil
    else if (n > (etoilesSrv[cle] || 0)) { if (await enregistrerAide(cle, n)) noterEtoiles(cle, n); }
    else if (!n && !etoilesSrv[cle] && !commences.current.has(cle)) { commences.current.add(cle); enregistrerAide(cle, 0); }
  };
  return (
    <div data-encart-aide style={{ margin: '0 0 16px', textAlign: 'left' }}>
      <div style={{ fontSize: 15, fontWeight: 800, color: KIT.txt, margin: '0 0 2px', fontFamily: TITRE_B }}><Pic n="bulb"/>S’entraîner pas à pas</div>
      <div style={{ fontSize: 13, color: KIT.txt2, margin: '0 0 8px', lineHeight: 1.45 }}>Un exemple résolu, puis une ligne de plus à faire à chaque réussite.</div>
      <div className="en-sims">
        {serie.familles.map((f, i) => (
          <button type="button" key={f.id} data-ouvrir-aide={f.id} className="en-simcarte" onClick={() => ouvrir(f.id)}>
            <span className="en-simcarte-img" style={{ background: '#fff', padding: 6, boxSizing: 'border-box', width: '100%' }} aria-hidden="true">
              {f.id === 'programme' ? <Regle/> : <Schema s={exercice(serie, f.id, 0).schema} su={() => true}/>}
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, padding: '8px 10px', width: '100%', boxSizing: 'border-box' }}>
              <span style={{ fontWeight: 800, fontSize: 14.5, color: '#0b4f94', fontFamily: TITRE_B }}><Riche t={f.court}/></span>
              <span style={{ fontSize: 12, color: KIT.txt2, fontWeight: 700 }}>code {codePas(chap, f.id)}</span>
              <span data-etoiles={cleAide(serie.id, f.id)}><Etoiles n={notes[i]} taille={13}/></span>
            </span>
          </button>))}
      </div>
      {ouvert && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Exercices : l’aide qui s’efface" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 100001, background: '#f8fafc', overflowY: 'auto', textAlign: 'left' }}>
          <div style={{ maxWidth: 560, margin: '0 auto', padding: '10px 12px 0', textAlign: 'right' }}>
            <button type="button" data-fermer-aide onClick={() => setOuvert(false)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Fermer</button>
          </div>
          <AideEfface serie={serie} onEtoiles={gagner}/>
        </div>, document.body)}
    </div>);
}
