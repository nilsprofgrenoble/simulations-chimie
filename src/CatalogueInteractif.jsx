import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { Pic } from './Pictos';
import { useSansDefilement } from './useSansDefilement';
import { SceneSelon } from './VignettesSelon';
import { ACCROCHES } from './accrochesSelon';
import { PariDessine } from './PariDessine';
import { SchemaDoigt, DoigtClasse, DoigtEleve } from './DoigtDirect';
import TelephoneDessine from './TelephoneDessine';
import { situer } from './doigtModele';
import { useDimensions } from './useDimensions';
import { CHAPITRES } from './chapitres';
import { sousThemesDe } from './sousThemes';
import { TYPES, ACTIVITES, activitesDuChapitre, aDesActivites } from './interactifListe';
import { SimEleve, SimClasse } from './DirectSim';
import { ENONCES, pariDe } from './pariListe';
import { PRESENTATION } from './selonModele';
import { lireSeanceInteractive, ecrireSeanceInteractive } from './seanceInteractive';

// ====================================================
//  LES QUESTIONS INTERACTIVES en un seul endroit (page « Questions en direct ») : filtre par type et par niveau, essai une par une,
//  lancement pendant une séance. Une nouvelle activité « TP raté » ou « invisible » s'ajoute dans directModele.js.
// ====================================================
const NIVEAUX = ['2GT', '1G', 'TG', '1STL', 'TSTL', '1STI2D', 'TSTI2D', 'BTS'];

// ---------- essayer (comme un élève, rien n'est envoyé ni enregistré) ----------
const MQ = '(min-width: 1000px)';
const useLarge = () => useSyncExternalStore(f => { const m = window.matchMedia(MQ); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, () => window.matchMedia(MQ).matches, () => true);
function EssaiDoigt({ q }) {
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

// Les deux écrans d'une question : ce qui est projeté, et le téléphone d'un élève dans lequel l'enseignant répond.
// Sa réponse s'ajoute au tableau, et la correction arrive sur le téléphone quand elle est montrée au tableau, comme en classe.
function DeuxEcrans({ a, large, vue, onFermer }) {
  const [moi, setMoi] = useState(null), [zone, setZone] = useState(false);
  const envoyer = useCallback(async point => { setMoi(point); }, []), ecrire = useCallback(async () => {}, []);
  const titreEcran = (pic, titre, note) => <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', padding: '8px 12px', background: '#0b4f94', color: '#fff', borderRadius: 14, marginBottom: 8 }}>
    <Pic n={pic} t={22}/><b style={{ fontSize: 16 }}>{titre}</b><span style={{ fontSize: 13.5, opacity: .85 }}>{note}</span></div>;
  const commun = { exemple: true, integre: true, onFermer, reponseEssai: moi, onZone: setZone };
  return <div style={{ display: 'grid', gap: 16, marginTop: 10, gridTemplateColumns: large ? 'minmax(0, 1fr) 360px' : 'minmax(0, 1fr)', alignItems: 'start' }}>
    <section data-ecran="tableau" hidden={!large && vue !== 'tableau'} style={{ minWidth: 0 }}>
      {titreEcran('projector', 'Votre écran, projeté au tableau', 'ici avec des élèves fictifs')}
      <div style={{ border: '6px solid #1e293b', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
        {a.q ? <DoigtClasse q={a.q} {...commun}/> : <SimClasse a={a.sim} {...commun}/>}
      </div>
    </section>
    <section data-ecran="eleve" hidden={!large && vue !== 'eleve'} style={{ minWidth: 0, ...(large ? { position: 'sticky', top: 0 } : null) }}>
      {titreEcran('phone', 'Téléphone de l’élève', 'c’est vous : répondez')}
      <TelephoneDessine>
        {a.q ? <DoigtEleve q={a.q} integre revele={zone} envoye={!!moi} envoyer={envoyer}/>
          : <SimEleve a={a.sim} revele={zone} envoye={!!moi} envoyer={envoyer} ecrire={ecrire}/>}
      </TelephoneDessine>
    </section>
  </div>;
}

// enTete, onTerminer : répétition d'une séance préparée (mêmes écrans, avec un bouton de fin)
export function Essai({ liste, i, setI, onFermer, prof = true, enTete, onTerminer }) {
  const a = liste[i];
  useEffect(() => {
    const f = e => { if (e.key === 'Escape') onFermer(); };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [onFermer]);
  useSansDefilement();
  const large = useLarge();
  const [vue, setVue] = useState('tableau');   // écran étroit : un des deux écrans à la fois
  const double = prof && (a.type === 'doigt' || !!a.sim);
  const nav = (d, texte, petit) => <button type="button" onClick={() => setI(i + d)} disabled={!liste[i + d]} style={{ ...(petit ? stylePetitBouton(false) : styleBouton(false)), minHeight: petit ? 44 : 48, flex: petit ? 'none' : 1, opacity: liste[i + d] ? 1 : .45 }}>{texte}</button>;
  const eleve = double ? null : a.type === 'doigt' ? <EssaiDoigt key={a.id} q={a.q}/> : a.sim ? <SimEleve key={a.id} a={a.sim}/> : <EssaiPari key={a.id} cle={a.cle}/>;
  return createPortal(
    <div data-essai-interactif role="dialog" aria-modal="true" aria-label="Essayer une question interactive" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 100001, background: double ? '#eef2f7' : '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left', padding: '12px 12px 24px', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: double ? 1360 : 560, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <b style={{ fontSize: 15, color: '#0b4f94', minWidth: 0 }}>{enTete || `${TYPES[a.type]} · ${a.niveaux.join(', ')}`} · {i + 1} sur {liste.length}</b>
          <span style={{ display: 'flex', gap: 8, flex: 'none' }}>
            {double && large && <>{nav(-1, '← Précédente', true)}{nav(1, 'Suivante →', true)}</>}
            <button type="button" onClick={onFermer} style={{ ...stylePetitBouton(false), minHeight: 44 }}>{enTete ? 'Quitter' : 'Fermer'}</button>
          </span>
        </div>
        {double ? <>
          {!large && <div role="tablist" aria-label="Choisir l’écran" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, padding: 4, borderRadius: 14, background: '#dbe4ee', marginTop: 8 }}>
            {[['tableau', 'Votre écran'], ['eleve', 'Téléphone élève']].map(([k, lib]) => <button key={k} type="button" role="tab" data-vue={k} aria-selected={vue === k} onClick={() => setVue(k)}
              style={{ minHeight: 44, border: 0, borderRadius: 11, font: 'inherit', fontWeight: 800, cursor: 'pointer', background: vue === k ? '#0b4f94' : 'transparent', color: vue === k ? '#fff' : '#334155' }}>{lib}</button>)}
          </div>}
          <DeuxEcrans key={a.id} a={a} large={large} vue={vue} onFermer={onFermer}/>
        </> : <div style={{ marginTop: 10 }}>{eleve}</div>}
        {!(double && large) && <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>{nav(-1, '← Précédente')}{nav(1, 'Suivante →')}</div>}
        {onTerminer && !liste[i + 1] && <button type="button" data-terminer-repetition onClick={onTerminer} style={{ ...styleBouton(true, '#15803d'), width: '100%', minHeight: 52, marginTop: 14 }}>Terminer la répétition</button>}
      </div>
    </div>, document.body);
}

// ---------- la liste ----------
// onLancer(cle) : présent pendant une séance seulement
export default function CatalogueInteractif({ onLancer, occupe }) {
  const [type, setType] = useState(''), [niveau, setNiveau] = useState(''), [chap, setChap] = useState(''), [essai, setEssai] = useState(null);
  const chapitres = CHAPITRES.filter(c => aDesActivites(c.id) && (!niveau || c.niveau === niveau));
  const duChapitre = chap ? activitesDuChapitre(chap) : ACTIVITES;
  const liste = duChapitre.filter(a => (!type || a.type === type) && (!niveau || a.niveaux.includes(niveau)));
  const fermer = useCallback(() => setEssai(null), []), aller = useCallback(i => setEssai(e => ({ ...e, i })), []);
  const champ = { minHeight: 44, fontSize: 16, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, padding: '0 8px', minWidth: 0 };
  return (
    <div data-catalogue-interactif style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <select data-filtre-type aria-label="Type de question" value={type} onChange={e => setType(e.target.value)} style={{ ...champ, flex: '1 1 200px' }}>
          <option value="">Tous les types</option>
          {Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t} ({ACTIVITES.filter(a => a.type === k).length})</option>)}
        </select>
        <select data-filtre-niveau aria-label="Niveau" value={niveau} onChange={e => { setNiveau(e.target.value); setChap(''); }} style={{ ...champ, flex: '1 1 130px' }}>
          <option value="">Tous les niveaux</option>
          {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
        <select data-filtre-chapitre aria-label="Chapitre" value={chap} onChange={e => setChap(e.target.value)} style={{ ...champ, flex: '1 1 200px' }}>
          <option value="">Tous les chapitres</option>
          {chapitres.map(c => <option key={c.id} value={c.id}>{c.niveau} · {c.label}</option>)}
        </select>
        <button type="button" data-essayer-suite onClick={() => setEssai({ liste: liste, i: 0 })} disabled={!liste.length} style={{ ...styleBouton(!!liste.length, '#0b4f94'), minHeight: 44, flex: '1 1 200px' }}>Essayer à la suite ({liste.length})</button>
      </div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {liste.map(a => <li key={a.id} data-activite={a.type} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '6px 10px', background: '#fff' }}>
          <span style={{ flex: '1 1 220px', minWidth: 0, lineHeight: 1.4 }}><b style={{ fontSize: 15 }}>{a.nom}</b><br/><span style={{ fontSize: 13.5, color: KIT.txt2 }}>{TYPES[a.type]} · {a.niveaux.join(', ')}</span></span>
          <span style={{ display: 'flex', gap: 6 }}>
            <button type="button" data-essayer onClick={() => setEssai({ liste, i: liste.indexOf(a) })} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Essayer</button>
            {onLancer && <button type="button" data-lancer onClick={e => { const d = e.currentTarget.closest('details'); if (d) d.open = false; onLancer(a.cle); }} disabled={occupe} style={{ ...stylePetitBouton(true, '#15803d'), minHeight: 44 }}>Lancer</button>}
          </span>
        </li>)}
      </ul>
      {!liste.length && <p style={{ margin: 0, color: KIT.txt2 }}>Aucune question de ce type à ce niveau pour l’instant.</p>}
      {essai && <Essai liste={essai.liste} i={essai.i} setI={aller} onFermer={fermer}/>}
    </div>);
}

// ---------- sur la page d'un chapitre : à essayer seul ----------
function useEssai() {
  const [essai, setEssai] = useState(null);
  const fermer = useCallback(() => setEssai(null), []), aller = useCallback(i => setEssai(e => ({ ...e, i })), []);
  return { essai, ouvrir: (liste, i) => setEssai({ liste, i }), fermer, aller };
}
const VERT_I = '#15803d';

// Puce de filtre à côté de « Toutes » : absente si le chapitre n'a pas de question interactive
export function PuceInteractif({ chap, active, onClick }) {
  const n = activitesDuChapitre(chap).length;
  if (!n) return null;
  return <button type="button" className="en-chip" data-filtre="interactives" aria-pressed={active} onClick={onClick} style={active ? { background: VERT_I, borderColor: VERT_I } : { borderColor: VERT_I, color: VERT_I }}><Pic n="hand"/>Interactives · {n}</button>;
}

// En haut d'un chapitre : les séries « Selon vous », à faire avant le cours. Le professeur prépare sa séance avec les deux premières
// situations (la troisième se donne plus tard) ; elles s'ajoutent à sa liste, puis « Mes classes » s'ouvre sur les questions en direct.
export function EncartSelon({ chap, prof, naviguer }) {
  const e = useEssai();
  // une série s'affiche, entière, dans les chapitres où se trouve sa première situation
  const serie = k => ACTIVITES.filter(a => a.type === 'selon' && a.sim.serie === k);
  const series = Object.keys(PRESENTATION).map(k => ({ k, ...PRESENTATION[k], liste: serie(k) }))
    .filter(g => g.liste.length && activitesDuChapitre(chap).some(a => a.id === g.liste[0].id));
  if (!series.length) return null;
  const preparer = liste => {
    const avant = lireSeanceInteractive(), gardees = avant.faites.length ? [] : avant.cles;   // une liste déjà lancée est finie
    ecrireSeanceInteractive({ cles: [...new Set([...gardees, ...liste.slice(0, 2).map(a => a.cle)])], faites: [] });
    try { window.sessionStorage.setItem('direct-preset', 'interactives'); } catch { /* on arrive sur la vue d’ensemble */ }
    naviguer(40);
  };
  return (
    <div data-encart-selon style={{ margin: '0 0 16px', display: 'grid', gap: 12, textAlign: 'left' }}>
      {series.map(g => <section key={g.k} data-serie={g.k} aria-label={g.titre} style={{ borderRadius: 20, overflow: 'hidden', background: '#fff', border: `1px solid ${KIT.bord}`, boxShadow: '0 6px 18px rgba(15,23,42,.08)', display: 'flex', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 260px', minWidth: 0, background: '#f0f7ff', padding: '14px 12px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><SceneSelon serie={g.k}/></div>
        <div style={{ flex: '1 1 280px', minWidth: 0, padding: '12px 16px 16px', display: 'grid', gap: 8, alignContent: 'center' }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: VERT_I }}>Avant de commencer · {prof ? 'que pensent vos élèves ?' : 'selon toi ?'}</div>
          <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.35, color: '#0f172a' }}>{ACCROCHES[g.k]}</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>{g.titre} · {g.liste.length} situations {prof ? <>à prédire en classe<br/>Idée testée : « {g.idee} »</> : ': tu prédis, puis tu vois'}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {prof && <button type="button" data-preparer onClick={() => preparer(g.liste)} style={{ ...styleBouton(true, VERT_I), minHeight: 48, flex: '2 1 190px' }}>Préparer pour ma classe</button>}
            <button type="button" data-essayer onClick={() => e.ouvrir(g.liste, 0)} style={{ ...(prof ? stylePetitBouton(false) : styleBouton(true, VERT_I)), minHeight: 48, flex: '1 1 110px' }}>{prof ? 'Essayer' : 'Je réponds'}</button>
          </div>
        </div>
      </section>)}
      {e.essai && <Essai liste={e.essai.liste} i={e.essai.i} setI={e.aller} onFermer={e.fermer} prof={prof}/>}
    </div>);
}

// Au pied d'une carte de sous-thème
export function PiedInteractif({ chap, sousTheme, prof }) {
  const e = useEssai();
  const liste = activitesDuChapitre(chap).filter(a => a.sousTheme === sousTheme);
  if (!liste.length) return null;
  return (<>
    <button type="button" data-pied-interactif onClick={() => e.ouvrir(liste, 0)} style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '0 14px 12px', minHeight: 44, padding: '0 14px', borderRadius: 999, border: `1.5px solid ${VERT_I}`, background: '#f0fdf4', color: '#14532d', font: 'inherit', fontSize: 14, fontWeight: 800, cursor: 'pointer' }}><Pic n="hand"/>{liste.length} question{liste.length > 1 ? 's' : ''} interactive{liste.length > 1 ? 's' : ''}</button>
    {e.essai && <Essai liste={e.essai.liste} i={e.essai.i} setI={e.aller} onFermer={e.fermer} prof={prof}/>}
  </>);
}

// La liste complète, rangée par sous-thème
export function InteractifChapitre({ chap, prof }) {
  const e = useEssai();
  const groupes = (sousThemesDe(chap) || []).map(s => ({ ...s, activites: activitesDuChapitre(chap).filter(a => a.sousTheme === s.id) })).filter(g => g.activites.length);
  const liste = groupes.flatMap(g => g.activites);
  if (!liste.length) return null;
  return (
    <div data-interactif-chapitre style={{ margin: '4px 0 14px', maxWidth: 760 }}>
      <p style={{ margin: '6px 0', fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>Toucher un schéma, dessiner une courbe, composer un bécher, programmer un robot, trouver l’erreur d’un TP ou donner ton idée avant de voir : la correction s’affiche tout de suite.</p>
      {groupes.map(g => <section key={g.id} aria-label={g.nom} style={{ marginTop: 10 }}>
        <h4 style={{ margin: '0 0 6px', fontSize: 14.5, color: '#0b4f94' }}>{g.nom}</h4>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
          {g.activites.map(a => <li key={a.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', border: `1px solid ${KIT.bord}`, borderLeft: `5px solid ${VERT_I}`, borderRadius: 10, padding: '6px 10px' }}>
            <span style={{ flex: '1 1 200px', minWidth: 0, lineHeight: 1.4 }}><b style={{ fontSize: 15 }}>{a.nom}</b><br/><span style={{ fontSize: 13.5, color: KIT.txt2 }}>{TYPES[a.type]}</span></span>
            <button type="button" data-essayer onClick={() => e.ouvrir(liste, liste.findIndex(x => x.id === a.id))} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Essayer</button>
          </li>)}
        </ul>
      </section>)}
      <p style={{ margin: '10px 0 0' }}><a href={`${import.meta.env.BASE_URL}?sim=601`} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, color: '#0b4f94', fontWeight: 800, fontSize: 14 }}>Toutes les questions interactives du site, par classe et chapitre →</a></p>
      {e.essai && <Essai liste={e.essai.liste} i={e.essai.i} setI={e.aller} onFermer={e.fermer} prof={prof}/>}
    </div>);
}
