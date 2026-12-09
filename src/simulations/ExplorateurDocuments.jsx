import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { ouvrirOnglet } from "../ouvertureFenetre";
import { Pic } from '../Pictos';
import { IconeFichier } from "../IconeFichier";
import { typeDe } from "../typesFichier";
import { etiquette, phrase, qui } from "./accesDocuments";
import { useFavoris, basculerFavori } from "../favorisDocuments";
import "./ExplorateurDocuments.css";

const ApercuDocument = lazy(() => import("./ApercuDocument"));

// ═════════════════════════════════════════════════════════════════
//  EXPLORATEUR « MES DOCUMENTS », à la manière de Google Drive :
//  • « + Nouveau » (tableur, texte, dossier), recherche dans tous les dossiers, filtres Type et Accès, tri par nom ou par date.
//  • Dossiers en cartes ; documents en tableau léger (Nom · Accès · Modifié). Survol : actions rapides ; « ⋮ » ou clic droit : toutes les actions.
//  • Clavier : Entrée ouvre, F2 renomme, Suppr supprime (la sélection s'il y en a une). Glisser un document sur un dossier le range.
//  • Professeur : sous chaque modèle de devoir, le document commun que modifient les élèves (vert).
// ═════════════════════════════════════════════════════════════════
const arbre = (dossiers, parent = null, niv = 0) => niv > 2 ? [] : dossiers.filter(d => (d.parent || null) === parent).flatMap(d => [{ ...d, niv }, ...arbre(dossiers, d.id, niv + 1)]);
const chemin = (dossiers, id) => { const r = []; let c = id, n = 0; while (c && n++ < 5) { const d = dossiers.find(x => x.id === c); if (!d) break; r.unshift(d); c = d.parent; } return r; };
const dateCourte = iso => {
  if (!iso) return '';
  const d = new Date(iso), auj = new Date();
  if (d.toDateString() === auj.toDateString()) return `aujourd’hui ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: d.getFullYear() === auj.getFullYear() ? undefined : 'numeric' });
};
const sansAccent = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Menu contextuel (« ⋮ » ou clic droit) : positionné sur l'écran, fermé au clic à côté, à Échap ou au défilement
export function MenuContexte({ x, y, items, fermer }) {
  const ref = useRef(null), [pos, setPos] = useState({ left: x, top: y }), fermerRef = useRef(fermer);
  useEffect(() => { fermerRef.current = fermer; });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ left: Math.max(8, Math.min(x, window.innerWidth - r.width - 8)), top: Math.max(8, y + r.height > window.innerHeight - 8 ? y - r.height : y) });
  }, [x, y]);
  useEffect(() => {
    const f = () => fermerRef.current();
    const dehors = e => { if (ref.current && !ref.current.contains(e.target)) f(); };
    const touche = e => { if (e.key === 'Escape') f(); };
    document.addEventListener('pointerdown', dehors, true); document.addEventListener('keydown', touche); window.addEventListener('scroll', f, true); window.addEventListener('resize', f);
    ref.current?.querySelector('button:not(:disabled)')?.focus();
    return () => { document.removeEventListener('pointerdown', dehors, true); document.removeEventListener('keydown', touche); window.removeEventListener('scroll', f, true); window.removeEventListener('resize', f); };
  }, []);
  return createPortal(<div ref={ref} className="xd-menu" role="menu" style={pos} data-menu-contexte onContextMenu={e => e.preventDefault()}>
    {items.filter(Boolean).map((it, i) => it === '-' ? <div key={i} className="xd-sep" role="separator"/> :
      <button key={it.t} type="button" role="menuitem" className={it.danger ? 'xd-danger' : ''} disabled={it.off} onClick={() => { fermer(); it.on(); }} data-action={it.cle || it.t}>
        <Pic n={it.ic}/><span>{it.t}</span>{it.kb && <kbd>{it.kb}</kbd>}</button>)}
  </div>, document.body);
}

// Fenêtre (qui a accès, déplacer vers…)
function Fenetre({ titre, fermer, children, large = false }) {
  const fermerRef = useRef(fermer);
  useEffect(() => { fermerRef.current = fermer; });
  useEffect(() => { const t = e => { if (e.key === 'Escape') fermerRef.current(); }; document.addEventListener('keydown', t); return () => document.removeEventListener('keydown', t); }, []);
  return createPortal(<div className="xd-voile" onPointerDown={e => { if (e.target === e.currentTarget) fermer(); }}>
    <div className={'xd-fenetre' + (large ? ' xd-fenetre-large' : '')} role="dialog" aria-modal="true" aria-label={titre} data-fenetre>
      <div className="xd-fenetre-tete"><b>{titre}</b><button type="button" className="xd-ic" onClick={fermer} aria-label="Fermer"><Pic n="x"/></button></div>
      {children}
    </div>
  </div>, document.body);
}

function QuiAcces({ f, us, commun }) {
  if (commun) return <ul className="xd-acces">
    <li><span className="xd-av xd-av-moi"><Pic n="user"/></span><span><b>Vous</b><br/><span className="xd-note">Vous pouvez le lire et le modifier.</span></span></li>
    <li><span className="xd-av xd-av-vert"><Pic n="users"/></span><span><b>{qui(commun)}</b><br/><span className="xd-note">Le modifient ensemble · devoir « {commun.devoirTitre} » ({commun.classeNom})</span></span></li>
    <li className="xd-note">Créé à la publication du devoir{commun.modele ? ', à partir de votre modèle (qui, lui, reste à vous seul)' : ''}. Il se supprime avec le devoir, dans « Ma classe ».</li>
  </ul>;
  return <ul className="xd-acces">
    <li><span className="xd-av xd-av-moi"><Pic n="user"/></span><span><b>Vous</b> <span className="xd-note">· propriétaire</span><br/><span className="xd-note">Vous seul pouvez le modifier.</span></span></li>
    {f.membres && f.membres.length > 0 && <li><span className="xd-av"><Pic n="users"/></span><span><b>{f.membres.join(', ')}</b><br/><span className="xd-note">Invités : peuvent le modifier.</span></span></li>}
    {(us || []).map(u => { const p = phrase(u); return <li key={u.devoir + u.mode} data-acces-devoir={u.devoir}>
      <span className={'xd-av ' + (u.mode === 'lecture' ? 'xd-av-orange' : 'xd-av-bleu')}><Pic n={u.mode === 'lecture' ? 'eye' : 'clipboard'}/></span>
      <span><b>{p.titre}</b><br/><span className="xd-note">{p.texte}</span>
        {u.commun && <><br/><button type="button" className="xd-lien" onClick={() => ouvrirOnglet(u.outil, u.commun)}>Ouvrir le document des élèves <Pic n="external"/></button></>}</span></li>; })}
    {!(us || []).length && !(f.membres && f.membres.length) && <li className="xd-note">Utilisé dans aucun devoir : le supprimer n’a aucun effet pour vos élèves.</li>}
  </ul>;
}

function ChoixDossier({ dossiers, actuel, choisir, creer }) {
  return <div className="xd-choix-dossier">
    <button type="button" disabled={!actuel} onClick={() => choisir(null)}><Pic n="home"/>Mes documents</button>
    {arbre(dossiers).map(d => <button key={d.id} type="button" disabled={actuel === d.id} onClick={() => choisir(d.id)} style={{ paddingLeft: 12 + d.niv * 18 }} data-vers-dossier={d.id}><Pic n="folder"/>{d.nom}</button>)}
    {creer && <button type="button" className="xd-vert" onClick={creer}><Pic n="plus"/>Nouveau dossier…</button>}
  </div>;
}

// Nom modifiable sur place (F2 ou « Renommer ») : Entrée valide, Échap annule
function NomEditable({ valeur, valider, annuler, max = 60 }) {
  const [v, setV] = useState(valeur), ref = useRef(null);
  useEffect(() => { ref.current?.focus(); ref.current?.select(); }, []);
  return <input ref={ref} className="xd-renommer" value={v} maxLength={max} onChange={e => setV(e.target.value)} onClick={e => e.stopPropagation()}
    onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') valider(v); if (e.key === 'Escape') annuler(); }} onBlur={() => valider(v)} aria-label="Nouveau nom"/>;
}

// Corbeille : documents supprimés depuis moins de 30 jours
function Corbeille({ liste, actions, fermer, ouvrirMenu }) {
  const items = f => [
    { t: 'Restaurer', ic: 'undo', on: () => actions.restaurer([f.id]) },
    '-', { t: 'Supprimer définitivement', ic: 'trash', danger: true, on: () => actions.supprimerDefinitivement(f) },
  ];
  const [maintenant] = useState(() => Date.now());
  const reste = f => Math.max(0, 30 - Math.floor((maintenant - new Date(f.supprime_le)) / 86400000));
  return <div data-vue-corbeille>
    <div className="xd-corbeille-tete">
      <button type="button" className="xd-ic" onClick={fermer} aria-label="Revenir à mes documents" title="Revenir à mes documents"><Pic n="chevron" style={{ transform: 'rotate(90deg)' }}/></button>
      <h3 className="xd-titre" style={{ margin: 0 }}><Pic n="trash"/>Corbeille</h3>
      <span style={{ flex: 1 }}/>
      {liste && liste.length > 0 && <button type="button" className="xd-lien" onClick={actions.viderCorbeille} data-vider-corbeille>Vider la corbeille</button>}
    </div>
    <p className="xd-note">Les documents placés dans la corbeille sont supprimés définitivement au bout de 30 jours. « Restaurer » les remet à leur place, dans leur dossier et leurs devoirs.</p>
    {liste === null ? <p className="xd-vide">Chargement…</p> : liste.length === 0 ? <p className="xd-vide">La corbeille est vide.</p> :
      <div className="xd-table" role="table" aria-label="Corbeille">{liste.map(f => <div key={f.id} role="row" tabIndex={0} className="xd-ligne xd-ligne-corbeille" data-corbeille={f.id} onContextMenu={e => ouvrirMenu(e, items(f))}>
        <span className="xd-c-case"/>
        <span className="xd-c-nom" role="cell"><span className="xd-nom-ligne"><IconeFichier type={typeDe(f.outil)} t={22}/><span className="xd-nom" style={{ cursor: 'default' }}>{f.titre}</span></span></span>
        <span className="xd-c-acces xd-note" role="cell">encore {reste(f)} jour{reste(f) > 1 ? 's' : ''}</span>
        <span className="xd-c-date" role="cell">supprimé {dateCourte(f.supprime_le)}</span>
        <span className="xd-c-actions" role="cell">
          <button type="button" className="xd-ic" onClick={() => actions.restaurer([f.id])} title="Restaurer" aria-label={`Restaurer ${f.titre}`} data-restaurer={f.id}><Pic n="undo"/></button>
          <button type="button" className="xd-ic xd-plus" onClick={e => ouvrirMenu(e, items(f))} aria-label={`Plus d’actions pour ${f.titre}`}>⋮</button>
        </span>
      </div>)}</div>}
  </div>;
}

export function ExplorateurDocuments({ docs, partages = [], dossiers, acces = null, actions, corbeille = null, courant, setCourant, nouveau, vide }) {
  const avecDossiers = Array.isArray(dossiers);
  const existe = id => avecDossiers && dossiers.some(d => d.id === id);
  const ici = existe(courant) ? courant : null;
  const [recherche, setRecherche] = useState(''), [type, setType] = useState(''), [filtreAcces, setFiltreAcces] = useState('');
  const [tri, setTri] = useState({ c: 'maj', sens: -1 }), [vueCorbeille, setVueCorbeille] = useState(false), [soloFav, setSoloFav] = useState(false);
  const fav = useFavoris();
  const [sel, setSel] = useState([]), [menu, setMenu] = useState(null), [fen, setFen] = useState(null), [edite, setEdite] = useState(null), [survol, setSurvol] = useState(undefined), [nouveauOuvert, setNouveauOuvert] = useState(null);
  const dansDossier = f => (existe(f.dossier) ? f.dossier : null);
  const usages = f => (acces && acces.usages[f.id]) || [];
  const cherche = recherche.trim().length > 0;
  const filtrer = f => (!type || f.outil === type) && (!soloFav || !!fav[f.id]) && (!cherche || sansAccent(f.titre).includes(sansAccent(recherche)))
    && (!filtreAcces || (filtreAcces === 'devoir' ? usages(f).length > 0 : filtreAcces === 'seul' ? !usages(f).length && !(f.membres && f.membres.length) : !!(f.membres && f.membres.length)));
  const filtreActif = cherche || type || filtreAcces || soloFav;
  const nbFav = docs.filter(f => fav[f.id]).length + partages.filter(f => fav[f.id]).length;
  const trier = l => [...l].sort((a, b) => tri.c === 'nom' ? tri.sens * sansAccent(a.titre).localeCompare(sansAccent(b.titre), 'fr') : tri.sens * (new Date(a.maj) - new Date(b.maj)));
  // en recherche ou avec un filtre : tous les dossiers ; sinon le dossier ouvert
  const lignes = (() => {
    const base = trier(docs.filter(f => filtrer(f) && (filtreActif || !avecDossiers || dansDossier(f) === ici)));
    if (!acces || filtreActif) return base;
    const r = [];
    for (const f of base) { r.push(f); for (const u of acces.communs) if (u.modele === f.id) r.push({ id: u.id, titre: u.titre, outil: u.outil, commun: u }); }
    if (ici === null) for (const u of acces.communs) if (!u.modele || !docs.some(f => f.id === u.modele)) r.push({ id: u.id, titre: u.titre, outil: u.outil, commun: u });
    return r;
  })();
  const sousDossiers = avecDossiers && !filtreActif ? dossiers.filter(d => (d.parent || null) === ici).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')) : [];
  const nbDans = id => docs.filter(f => dansDossier(f) === id).length + dossiers.filter(d => d.parent === id).length;
  const fil = avecDossiers ? chemin(dossiers, ici) : [];
  const mesLignes = lignes.filter(f => !f.commun);
  const choisis = mesLignes.filter(f => sel.includes(f.id));
  useEffect(() => { setSel([]); }, [ici]);   // eslint-disable-line react-hooks/set-state-in-effect

  const cible = id => ({
    onDragOver: e => { e.preventDefault(); setSurvol(id); }, onDragLeave: () => setSurvol(v => (v === id ? undefined : v)),
    onDrop: e => { e.preventDefault(); setSurvol(undefined); const ids = (e.dataTransfer.getData('text/plain') || '').split(',').filter(Boolean); const l = docs.filter(f => ids.includes(f.id)); if (l.length > 1) actions.deplacerPlusieurs(l, id); else if (l[0]) actions.deplacer(l[0], id); setSel([]); },
  });
  const ouvrirMenu = (e, items) => { e.preventDefault(); e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); setMenu({ x: e.type === 'contextmenu' ? e.clientX : r.right - 230, y: e.type === 'contextmenu' ? e.clientY : r.bottom + 4, items }); };
  const fermerMenu = () => setMenu(null);
  const fermerFen = () => setFen(null);
  const ouvrir = f => ouvrirOnglet(f.outil, f.id);
  const supprimerSel = async () => { if (choisis.length === 1) await actions.supprimer(choisis[0]); else if (await actions.supprimerPlusieurs(choisis)) setSel([]); };

  const itemsDoc = f => {
    const apercu = { t: 'Aperçu', ic: 'eye', on: () => setFen({ k: 'apercu', f }), cle: 'apercu' };
    const etoile = { t: fav[f.id] ? 'Retirer des favoris' : 'Ajouter aux favoris', ic: 'star', on: () => basculerFavori(f.id), cle: 'favori' };
    if (f.commun) return [
      { t: 'Ouvrir', ic: 'external', on: () => ouvrir(f), kb: 'Entrée' },
      apercu,
      { t: 'Qui a accès ?', ic: 'users', on: () => setFen({ k: 'acces', f }) },
    ];
    if (!f.moi_proprio) return [
      { t: 'Ouvrir', ic: 'external', on: () => ouvrir(f), kb: 'Entrée' },
      apercu, etoile,
      '-', { t: 'Quitter ce document', ic: 'ko', danger: true, on: () => actions.quitter(f) },
    ];
    return [
      { t: 'Ouvrir', ic: 'external', on: () => ouvrir(f), kb: 'Entrée' },
      apercu, etoile,
      '-',
      { t: 'Renommer', ic: 'pencil', on: () => setEdite(f.id), kb: 'F2' },
      { t: 'Créer une copie', ic: 'cards', on: () => actions.copier(f) },
      avecDossiers && { t: 'Déplacer vers…', ic: 'folder', on: () => setFen({ k: 'deplacer', l: [f] }) },
      '-',
      acces && { t: 'Qui a accès ?', ic: 'users', on: () => setFen({ k: 'acces', f }) },
      acces && '-',
      { t: 'Placer dans la corbeille', ic: 'trash', danger: true, on: () => actions.supprimer(f), kb: 'Suppr' },
    ];
  };
  const itemsDossier = d => [
    { t: 'Ouvrir', ic: 'folder', on: () => setCourant(d.id) },
    { t: 'Renommer', ic: 'pencil', on: () => setEdite('d' + d.id), kb: 'F2' },
    '-', { t: 'Supprimer le dossier', ic: 'trash', danger: true, on: () => actions.supprimerDossier(d) },
  ];
  const clavier = (e, f) => {
    if (edite) return;
    if (e.key === 'Enter') { e.preventDefault(); ouvrir(f); }
    else if (e.key === 'F2' && f.moi_proprio && !f.commun) { e.preventDefault(); setEdite(f.id); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && f.moi_proprio && !f.commun) { e.preventDefault(); if (choisis.length > 1 && sel.includes(f.id)) supprimerSel(); else actions.supprimer(f); }
    else if (e.key === ' ' && f.moi_proprio && !f.commun) { e.preventDefault(); setSel(s => s.includes(f.id) ? s.filter(x => x !== f.id) : [...s, f.id]); }
  };
  const etiq = f => {
    if (f.commun) return { texte: `Commun · ${f.commun.eleves.length} élève${f.commun.eleves.length > 1 ? 's' : ''}`, ton: 'vert', aide: `Document que modifient ensemble les élèves du devoir « ${f.commun.devoirTitre} »` };
    if (!f.moi_proprio) return { texte: `De ${f.proprietaire}`, ton: 'gris', aide: 'Document partagé avec vous' };
    return acces ? etiquette(usages(f), f.membres || []) : (f.membres && f.membres.length ? { texte: `Avec ${f.membres.length}`, ton: 'vert', aide: `Partagé avec ${f.membres.join(', ')}` } : null);
  };
  const ligne = f => {
    const e = etiq(f), coche = sel.includes(f.id), proprio = f.moi_proprio && !f.commun;
    return <div key={(f.commun ? 'c' : '') + f.id} role="row" tabIndex={0} className={'xd-ligne' + (f.commun ? ' xd-commun' : '') + (coche ? ' xd-coche' : '')} data-document={f.commun ? undefined : f.id} data-commun={f.commun ? f.id : undefined}
      draggable={proprio && avecDossiers} onDragStart={ev => { ev.dataTransfer.setData('text/plain', (coche ? choisis.map(x => x.id) : [f.id]).join(',')); ev.dataTransfer.effectAllowed = 'move'; }}
      onContextMenu={ev => ouvrirMenu(ev, itemsDoc(f))} onKeyDown={ev => clavier(ev, f)} onDoubleClick={() => ouvrir(f)}>
      <span className="xd-c-case" role="cell">{proprio && <input type="checkbox" checked={coche} onChange={() => setSel(s => coche ? s.filter(x => x !== f.id) : [...s, f.id])} aria-label={`Sélectionner ${f.titre}`} data-case={f.id}/>}</span>
      <span className="xd-c-nom" role="cell">
        <span className="xd-nom-ligne">{f.commun && f.commun.modele && <span className="xd-branche" aria-hidden="true">↳</span>}<IconeFichier type={typeDe(f.outil)} t={22}/>
        {edite === f.id ? <NomEditable valeur={f.titre} valider={v => { setEdite(null); const n = v.trim(); if (n && n !== f.titre) actions.renommer(f, n); }} annuler={() => setEdite(null)}/>
          : <button type="button" className="xd-nom" onClick={() => ouvrir(f)} title={`Ouvrir « ${f.titre} » dans un nouvel onglet`}>{f.titre}</button>}
          {!f.commun && <button type="button" className={'xd-etoile' + (fav[f.id] ? ' xd-etoile-on' : '')} onClick={() => basculerFavori(f.id)} aria-pressed={!!fav[f.id]} aria-label={fav[f.id] ? `Retirer ${f.titre} des favoris` : `Ajouter ${f.titre} aux favoris`} title={fav[f.id] ? 'Retirer des favoris' : 'Ajouter aux favoris'} data-etoile={f.id}>{fav[f.id] ? '★' : '☆'}</button>}</span>
        {f.commun && <span className="xd-sous">document des élèves · « {f.commun.devoirTitre} »</span>}
        {filtreActif && !f.commun && avecDossiers && dansDossier(f) && <span className="xd-sous"><Pic n="folder"/>{chemin(dossiers, dansDossier(f)).map(d => d.nom).join(' › ')}</span>}
        <span className="xd-date-tel">{f.commun ? '' : dateCourte(f.maj)}</span>
      </span>
      <span className="xd-c-acces" role="cell">{e && <button type="button" className={'xd-etiq xd-' + e.ton} title={`${e.aide}${acces || f.commun ? ' · cliquer pour voir qui a accès' : ''}`} onClick={() => (acces || f.commun) && setFen({ k: 'acces', f })} data-acces={f.id}>
        <Pic n={e.ton === 'gris' && f.moi_proprio ? 'lock' : 'users'}/>{e.texte}</button>}</span>
      <span className="xd-c-date" role="cell">{f.commun ? '' : dateCourte(f.maj)}</span>
      <span className="xd-c-actions" role="cell">
        {proprio && <span className="xd-rapides">
          <button type="button" className="xd-ic" onClick={() => setEdite(f.id)} title="Renommer (F2)" aria-label={`Renommer ${f.titre}`}><Pic n="pencil"/></button>
          {avecDossiers && <button type="button" className="xd-ic" onClick={() => setFen({ k: 'deplacer', l: [f] })} title="Déplacer vers un dossier" aria-label={`Déplacer ${f.titre}`}><Pic n="folder"/></button>}
          <button type="button" className="xd-ic" onClick={() => actions.supprimer(f)} title="Placer dans la corbeille (Suppr)" aria-label={`Supprimer ${f.titre}`}><Pic n="trash"/></button>
        </span>}
        <button type="button" className="xd-ic xd-plus" onClick={ev => ouvrirMenu(ev, itemsDoc(f))} aria-label={`Plus d’actions pour ${f.titre}`} title="Plus d’actions" data-plus={f.id}>⋮</button>
      </span>
    </div>;
  };
  const entete = (c, nom) => <button type="button" className="xd-tri" onClick={() => setTri(t => ({ c, sens: t.c === c ? -t.sens : c === 'nom' ? 1 : -1 }))} aria-sort={tri.c === c ? (tri.sens > 0 ? 'ascending' : 'descending') : 'none'}>
    {nom}{tri.c === c && <span aria-hidden="true">{tri.sens > 0 ? ' ↑' : ' ↓'}</span>}</button>;
  const toutCocher = mesLignes.filter(f => f.moi_proprio);
  const choixNouveau = [['tableur', 'Tableur', 'Mesures et graphiques'], ['texte', 'Texte', 'Compte rendu, notes']];

  return <div className="xd" data-explorateur onKeyDown={e => { if (e.key === 'Escape' && sel.length) setSel([]); }}>
    <div className="xd-barre">
      <div className="xd-nouveau-zone">
        <button type="button" className="xd-nouveau" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setNouveauOuvert(nouveauOuvert ? null : { x: r.left, y: r.bottom + 6 }); }} aria-haspopup="menu" aria-expanded={!!nouveauOuvert} data-nouveau-document><Pic n="plus"/>Nouveau</button>
        {nouveauOuvert && <MenuContexte x={nouveauOuvert.x} y={nouveauOuvert.y} fermer={() => setNouveauOuvert(null)} items={[
          ...choixNouveau.map(([o, t, sous]) => ({ t: `${t} · ${sous}`, cle: 'nouveau-' + o, ic: o === 'tableur' ? 'table' : 'file', on: () => nouveau(o) })),
          avecDossiers && fil.length < 3 && '-', avecDossiers && fil.length < 3 && { t: 'Dossier', cle: 'nouveau-dossier', ic: 'folder', on: () => actions.creerDossier(ici, setCourant) },
        ]}/>}
      </div>
      <label className="xd-recherche"><Pic n="search"/><input value={recherche} onChange={e => setRecherche(e.target.value)} placeholder="Rechercher dans mes documents" aria-label="Rechercher dans mes documents" data-recherche/>
        {recherche && <button type="button" className="xd-ic" onClick={() => setRecherche('')} aria-label="Effacer la recherche"><Pic n="x"/></button>}</label>
    </div>
    <div className="xd-filtres" role="group" aria-label="Filtres">
      <select value={type} onChange={e => setType(e.target.value)} className={'xd-filtre' + (type ? ' xd-filtre-on' : '')} aria-label="Type" data-filtre-type>
        <option value="">Type</option><option value="tableur">Tableurs</option><option value="texte">Textes</option></select>
      {acces && <select value={filtreAcces} onChange={e => setFiltreAcces(e.target.value)} className={'xd-filtre' + (filtreAcces ? ' xd-filtre-on' : '')} aria-label="Accès" data-filtre-acces>
        <option value="">Accès</option><option value="devoir">Utilisés dans un devoir</option><option value="seul">Vous seul (aucun devoir)</option><option value="partage">Partagés</option></select>}
      <button type="button" className={'xd-filtre xd-fav-bt' + (soloFav ? ' xd-filtre-on' : '')} onClick={() => setSoloFav(v => !v)} aria-pressed={soloFav} data-filtre-favoris>{soloFav ? '★' : '☆'} Favoris{nbFav ? ` (${nbFav})` : ''}</button>
      {filtreActif && <button type="button" className="xd-lien" onClick={() => { setRecherche(''); setType(''); setFiltreAcces(''); setSoloFav(false); }}>Tout afficher</button>}
      {actions.chargerCorbeille && <button type="button" className={'xd-corbeille-bt' + (vueCorbeille ? ' xd-filtre-on' : '')} onClick={() => { const v = !vueCorbeille; setVueCorbeille(v); if (v) actions.chargerCorbeille(); }} aria-pressed={vueCorbeille} data-corbeille-bouton><Pic n="trash"/>Corbeille</button>}
    </div>
    {vueCorbeille ? <Corbeille liste={corbeille} actions={actions} fermer={() => setVueCorbeille(false)} ouvrirMenu={ouvrirMenu}/> : <>

    {avecDossiers && !filtreActif && <nav className="xd-fil" aria-label="Dossier ouvert">
      <button type="button" onClick={() => setCourant(null)} {...cible(null)} className={survol === null ? 'xd-survol' : ''} aria-current={ici === null ? 'page' : undefined} data-fil="racine">Mes documents</button>
      {fil.map(d => <span key={d.id}><Pic n="chevron" style={{ transform: 'rotate(-90deg)' }}/><button type="button" onClick={() => setCourant(d.id)} {...cible(d.id)} className={survol === d.id ? 'xd-survol' : ''} aria-current={d.id === ici ? 'page' : undefined}>{d.nom}</button></span>)}
    </nav>}
    {filtreActif && <p className="xd-note" data-resultats>{lignes.length} résultat{lignes.length > 1 ? 's' : ''} dans tous vos dossiers</p>}

    {sousDossiers.length > 0 && <div className="xd-dossiers" data-sous-dossiers>{sousDossiers.map(d => <div key={d.id} role="button" tabIndex={0} className={'xd-dossier' + (survol === d.id ? ' xd-survol' : '')} data-dossier={d.id} {...cible(d.id)}
      onClick={() => edite !== 'd' + d.id && setCourant(d.id)} onKeyDown={e => { if (edite) return; if (e.key === 'Enter') setCourant(d.id); if (e.key === 'F2') setEdite('d' + d.id); if (e.key === 'Delete') actions.supprimerDossier(d); }} onContextMenu={e => ouvrirMenu(e, itemsDossier(d))}>
      <Pic n="folder"/>
      {edite === 'd' + d.id ? <NomEditable valeur={d.nom} max={40} valider={v => { setEdite(null); const n = v.trim(); if (n && n !== d.nom) actions.renommerDossier(d, n); }} annuler={() => setEdite(null)}/>
        : <span className="xd-dossier-nom"><b>{d.nom}</b><span className="xd-note">{nbDans(d.id)} élément{nbDans(d.id) > 1 ? 's' : ''}</span></span>}
      <button type="button" className="xd-ic xd-plus" onClick={e => ouvrirMenu(e, itemsDossier(d))} aria-label={`Plus d’actions pour le dossier ${d.nom}`}>⋮</button>
    </div>)}</div>}

    {choisis.length > 0 ? <div className="xd-selection" data-selection-barre>
      <button type="button" className="xd-ic" onClick={() => setSel([])} aria-label="Tout désélectionner"><Pic n="x"/></button>
      <b data-nb-selection>{choisis.length} sélectionné{choisis.length > 1 ? 's' : ''}</b>
      {avecDossiers && <button type="button" onClick={() => setFen({ k: 'deplacer', l: choisis })} data-deplacer-selection><Pic n="folder"/>Déplacer</button>}
      <button type="button" className="xd-danger" onClick={supprimerSel} data-supprimer-selection><Pic n="trash"/>Placer dans la corbeille</button>
    </div>
    : lignes.length > 0 && <div className="xd-entete" role="row">
      <span className="xd-c-case">{toutCocher.length > 1 && <input type="checkbox" checked={false} onChange={() => setSel(toutCocher.map(f => f.id))} aria-label="Tout sélectionner" data-tout-selectionner/>}</span>
      <span className="xd-c-nom">{entete('nom', 'Nom')}</span><span className="xd-c-acces">Accès</span><span className="xd-c-date">{entete('maj', 'Modifié')}</span><span className="xd-c-actions"/>
    </div>}
    {lignes.length > 0 ? <div className="xd-table" role="table" aria-label="Documents" data-documents>{lignes.map(ligne)}</div>
      : <p className="xd-vide">{filtreActif ? 'Aucun document ne correspond.' : sousDossiers.length ? '' : ici ? 'Ce dossier est vide : glissez-y un document, ou « ⋮ › Déplacer vers… ».' : vide}</p>}

    {partages.length > 0 && !filtreActif && ici === null && <>
      <h3 className="xd-titre"><Pic n="users"/>Partagés avec moi</h3>
      <div className="xd-table" role="table" aria-label="Documents partagés avec moi">{trier(partages).map(ligne)}</div>
    </>}

    </>}
    {menu && <MenuContexte {...menu} fermer={fermerMenu}/>}
    {fen && fen.k === 'acces' && <Fenetre titre={`Qui a accès à « ${fen.f.titre} » ?`} fermer={fermerFen}><QuiAcces f={fen.f} us={usages(fen.f)} commun={fen.f.commun}/></Fenetre>}
    {fen && fen.k === 'apercu' && <Fenetre titre={fen.f.titre} fermer={fermerFen} large>
      <Suspense fallback={<p className="xd-note">Chargement de l’aperçu…</p>}><ApercuDocument id={fen.f.id} titre={fen.f.titre} outil={fen.f.outil}/></Suspense>
      <div className="xd-apercu-pied"><button type="button" className="xd-nouveau" onClick={() => { const f = fen.f; setFen(null); ouvrir(f); }} data-apercu-ouvrir>Ouvrir ce document</button></div>
    </Fenetre>}
    {fen && fen.k === 'deplacer' && <Fenetre titre={fen.l.length > 1 ? `Déplacer ${fen.l.length} documents vers…` : `Déplacer « ${fen.l[0].titre} » vers…`} fermer={fermerFen}>
      <ChoixDossier dossiers={dossiers} actuel={fen.l.length === 1 ? dansDossier(fen.l[0]) : undefined}
        choisir={id => { const l = fen.l; setFen(null); if (l.length > 1) actions.deplacerPlusieurs(l, id); else actions.deplacer(l[0], id); setSel([]); }}
        creer={() => { const l = fen.l; setFen(null); actions.creerDossier(ici, id => { if (l.length > 1) actions.deplacerPlusieurs(l, id); else actions.deplacer(l[0], id); }); }}/>
    </Fenetre>}
  </div>;
}
