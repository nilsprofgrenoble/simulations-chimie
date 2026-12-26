import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { PariDessine } from './PariDessine';
import { SchemaDoigt, DoigtClasse } from './DoigtDirect';
import { situer } from './doigtModele';
import { useDimensions } from './useDimensions';
import { QUESTIONS_DOIGT } from './doigtListe';
import { PARIS, ENONCES, pariDe } from './pariListe';

// ====================================================
//  LES QUESTIONS INTERACTIVES en un seul endroit (page « Questions en direct ») : filtre par type et par niveau, essai une par une,
//  lancement pendant une séance (Montre du doigt et Pari dessiné). Les autres types se font dans leur simulation : on y renvoie.
//  Une nouvelle activité dans une simulation s'ajoute à DANS_SIM.
// ====================================================
const DANS_SIM = [
  { type: 'invisible', niveau: 'TG', nom: 'Titrage conductimétrique : le bécher ion par ion (étape 7)', url: '?sim=135' },
  { type: 'rate', niveau: '1STL', nom: 'Titrage direct : la courbe du pH', url: '?sim=411&tp-rate' },
  { type: 'rate', niveau: 'TSTL', nom: 'Titrage pH-métrique : la courbe du pH', url: '?sim=85&tp-rate' },
  { type: 'rate', niveau: 'BTS', nom: 'Titrage potentiométrique fer(II) par cérium(IV)', url: '?sim=3&tp-rate' },
  { type: 'rate', niveau: 'BTS', nom: 'Dosage par étalonnage', url: '?sim=11&tp-rate' },
];
const TYPES = { doigt: 'Montre du doigt', pari: 'Pari dessiné', invisible: 'Dessine l’invisible', rate: 'Le TP raté' };
const NIVEAUX = ['2GT', '1G', 'TG', '1STL', 'TSTL', 'BTS'];
const ACTIVITES = [
  ...QUESTIONS_DOIGT.map(q => ({ id: q.cle, cle: q.cle, type: 'doigt', niveaux: q.niveaux, nom: q.nom, q })),
  ...PARIS.map(p => ({ id: p.cle, cle: p.cle, type: 'pari', niveaux: [p.niveau], nom: p.nom })),
  ...DANS_SIM.map(d => ({ id: d.url, type: d.type, niveaux: [d.niveau], nom: d.nom, url: d.url })),
];

// ---------- essayer (comme un élève, rien n'est envoyé ni enregistré) ----------
function EssaiDoigt({ q, onFictifs }) {
  const [moi, setMoi] = useState(null);
  const [dim, boite] = useDimensions();
  const s = moi && dim ? situer(q, [moi[0] * dim[0], moi[1] * dim[1]]) : null;
  return (<>
    <p style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.45, margin: '10px 0' }}>{q.question}</p>
    <div ref={boite}><SchemaDoigt q={q} moi={moi} zones={!!moi} onPoint={moi ? undefined : setMoi} largeurMax={560}/></div>
    <div role="status" style={{ fontSize: 16, lineHeight: 1.5, marginTop: 10 }}>
      {!s ? <span style={{ color: KIT.txt2 }}>Touchez le schéma : la correction s’affiche tout de suite.</span> : <>
        <p style={{ margin: '0 0 8px', padding: '10px 12px', borderRadius: 12, background: s.ok ? '#dcfce7' : '#ffedd5' }}><b>{s.ok ? 'Bon endroit.' : s.erreur ? `Vous avez montré ${s.erreur[1]}.` : 'Ce n’est pas la zone verte.'}</b>{s.erreur ? ` ${s.erreur[2][0].toUpperCase()}${s.erreur[2].slice(1)}.` : ''}</p>
        <p style={{ margin: 0 }}>{q.explication}</p></>}
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
      {moi && <button type="button" onClick={() => setMoi(null)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Recommencer</button>}
      <button type="button" data-fictifs onClick={onFictifs} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Voir le tableau avec des élèves fictifs</button>
    </div>
  </>);
}
function EssaiPari({ cle }) {
  const [pari, setPari] = useState(null), [etat, setEtat] = useState({ t: null, revele: false, premier: null });
  useEffect(() => { let vivant = true; pariDe(cle).charger().then(p => { if (vivant) setPari(p); }).catch(() => {}); return () => { vivant = false; }; }, [cle]);
  return (<>
    <p style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.45, margin: '10px 0' }}>{ENONCES[cle]}</p>
    {pari ? <PariDessine {...pari} cle={undefined} etat={etat} setEtat={setEtat}/> : <p>Chargement…</p>}
  </>);
}

function Essai({ liste, i, setI, onFermer }) {
  const a = liste[i];
  const [fictifs, setFictifs] = useState(false);
  const fermerFictifs = () => setFictifs(false);
  useEffect(() => {
    const f = e => { if (e.key === 'Escape' && !fictifs) onFermer(); };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f);
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; };
  }, [onFermer, fictifs]);
  const nav = (d, texte) => <button type="button" onClick={() => setI(i + d)} disabled={!liste[i + d]} style={{ ...styleBouton(false), minHeight: 48, flex: 1, opacity: liste[i + d] ? 1 : .45 }}>{texte}</button>;
  return createPortal(
    <div data-essai-interactif role="dialog" aria-modal="true" aria-label="Essayer une question interactive" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 100001, background: '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left', padding: '12px 12px 24px', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <b style={{ fontSize: 15, color: '#0b4f94', minWidth: 0 }}>{TYPES[a.type]} · {a.niveaux.join(', ')} · {i + 1} sur {liste.length}</b>
          <button type="button" onClick={onFermer} style={{ ...stylePetitBouton(false), minHeight: 44, flex: 'none' }}>Fermer</button>
        </div>
        {a.type === 'doigt' ? <EssaiDoigt key={a.id} q={a.q} onFictifs={() => setFictifs(true)}/> : <EssaiPari key={a.id} cle={a.cle}/>}
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>{nav(-1, '← Précédente')}{nav(1, 'Suivante →')}</div>
      </div>
      {fictifs && a.q && <DoigtClasse q={a.q} exemple onFermer={fermerFictifs}/>}
    </div>, document.body);
}

// ---------- la liste ----------
// onLancer(cle) : présent pendant une séance seulement
export default function CatalogueInteractif({ onLancer, occupe }) {
  const [type, setType] = useState(''), [niveau, setNiveau] = useState(''), [essai, setEssai] = useState(null);
  const liste = ACTIVITES.filter(a => (!type || a.type === type) && (!niveau || a.niveaux.includes(niveau)));
  const essayables = liste.filter(a => !a.url);
  const fermer = useCallback(() => setEssai(null), []), aller = useCallback(i => setEssai(e => ({ ...e, i })), []);
  const champ = { minHeight: 44, fontSize: 16, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, padding: '0 8px', minWidth: 0 };
  return (
    <div data-catalogue-interactif style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <select data-filtre-type aria-label="Type de question" value={type} onChange={e => setType(e.target.value)} style={{ ...champ, flex: '1 1 200px' }}>
          <option value="">Tous les types</option>
          {Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t} ({ACTIVITES.filter(a => a.type === k).length})</option>)}
        </select>
        <select data-filtre-niveau aria-label="Niveau" value={niveau} onChange={e => setNiveau(e.target.value)} style={{ ...champ, flex: '1 1 130px' }}>
          <option value="">Tous les niveaux</option>
          {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
        <button type="button" data-essayer-suite onClick={() => setEssai({ liste: essayables, i: 0 })} disabled={!essayables.length} style={{ ...styleBouton(!!essayables.length, '#0b4f94'), minHeight: 44, flex: '1 1 200px' }}>Essayer à la suite ({essayables.length})</button>
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {liste.map(a => <li key={a.id} data-activite={a.type} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '6px 10px', background: '#fff' }}>
          <span style={{ flex: '1 1 220px', minWidth: 0, lineHeight: 1.4 }}><b style={{ fontSize: 15 }}>{a.nom}</b><br/><span style={{ fontSize: 13.5, color: KIT.txt2 }}>{TYPES[a.type]} · {a.niveaux.join(', ')}{a.url ? ' · dans la simulation' : ''}</span></span>
          <span style={{ display: 'flex', gap: 6 }}>
            {a.url ? <a href={a.url} target="_blank" rel="noopener" style={{ ...stylePetitBouton(false), minHeight: 44, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>Ouvrir</a> : <>
              <button type="button" data-essayer onClick={() => setEssai({ liste: essayables, i: essayables.indexOf(a) })} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Essayer</button>
              {onLancer && <button type="button" data-lancer onClick={e => { const d = e.currentTarget.closest('details'); if (d) d.open = false; onLancer(a.cle); }} disabled={occupe} style={{ ...stylePetitBouton(true, '#15803d'), minHeight: 44 }}>Lancer</button>}
            </>}
          </span>
        </li>)}
      </ul>
      {!liste.length && <p style={{ margin: 0, color: KIT.txt2 }}>Aucune question de ce type à ce niveau pour l’instant.</p>}
      {essai && <Essai liste={essai.liste} i={essai.i} setI={aller} onFermer={fermer}/>}
    </div>);
}
