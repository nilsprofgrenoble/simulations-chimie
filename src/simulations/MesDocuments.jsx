import { useState, useEffect, useContext, createContext, useRef } from "react";
import { getSession, estEleve, estProf, useSession } from "../serveur";
import { API, COURS, MODES, NOM_OUTIL } from "../grapheurClasse";
import { aller, IDS_OUTILS, ouvrirOnglet, preparerOnglet, fermerOnglet } from "../ouvertureFenetre";
import { enRetard, dateHeure, etatDevoirEleve } from "../devoirsClasse";
import { cardStyle } from "../commun";
import "./Grapheur.css";
import "./interfaceModerne.css";
import { Pic } from '../Pictos';
import { IconeFichier } from "../IconeFichier";
import { typeDe, nomType } from "../typesFichier";
import { chargerAcces, etiquette, phrase, qui, avertissementSuppression } from "./accesDocuments";
// Professeur : qui a accès à chaque document (devoirs de « Ma classe ») ; null tant que ce n'est pas lu, ou pour un élève
const CtxAcces = createContext(null);
const TONS = { orange: ['#fff7ed', '#c2410c', '#fed7aa'], bleu: ['#eff6ff', '#1d4ed8', '#bfdbfe'], vert: ['#f0fdf4', '#15803d', '#bbf7d0'], gris: ['#f8fafc', '#475569', '#e2e8f0'] };
const styleEtiquette = (ton, actif) => { const [bg, c, b] = TONS[ton]; return { display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 9px', borderRadius: 999, border: `1.5px solid ${actif ? c : b}`, background: bg, color: c, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }; };
// Panneau « Qui a accès ? » d'un document du professeur
function PanneauAcces({ f, us }) {
  return <div className="md-acces" data-acces-panneau={f.id} style={{ flexBasis: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 12px', fontSize: 13.5 }}>
    <b>Qui a accès à « {f.titre} » ?</b>
    <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
      <li><b>Vous</b> : propriétaire, vous seul pouvez le modifier.</li>
      {f.membres && f.membres.length > 0 && <li><b>{f.membres.join(', ')}</b> : invités, peuvent le modifier.</li>}
      {(us || []).map(u => { const p = phrase(u); return <li key={u.devoir + u.mode} data-acces-devoir={u.devoir}><b>{p.titre}</b> · {p.texte}
        {u.commun && <> <button type="button" className="mc-lien" onClick={() => ouvrirOnglet(u.outil, u.commun)} style={{ border: 0, background: 'none', color: '#0b4f94', textDecoration: 'underline', cursor: 'pointer', padding: 0, font: 'inherit' }}>Ouvrir le document commun</button></>}</li>; })}
    </ul>
    {!(us || []).length && !(f.membres && f.membres.length) && <p className="gr-note" style={{ margin: '4px 0 0' }}>Il n’est utilisé dans aucun devoir : vous pouvez le supprimer sans effet pour vos élèves.</p>}
  </div>;
}

// ====================================================
//  MES DOCUMENTS : un seul endroit pour retrouver ses devoirs et ses fenêtres (grapheur, tableur, texte).
//  • Élève : « À faire » et « Rendus » (devoirs de « Ma classe »), fenêtres partagées avec des camarades, accès à « Mon grapheur / tableur / texte ».
//  • Professeur : ses documents rangés en dossiers ; les devoirs et le suivi des élèves se font dans « Ma classe ».
//  Hypothèse : les devoirs et fenêtres sont lus dans les mêmes tables que les outils (pas de doublon) ; un script SQL manquant masque simplement la rubrique concernée.
// ====================================================
const OUTILS = ['tableur', 'texte'], ICONE = { grapheur: 'chartup', tableur: 'calc', texte: 'pencil' };   // grapheur retiré : ses documents ont été recopiés dans le tableur
const parEcheance = (a, b) => (a.echeance ? new Date(a.echeance).getTime() : Infinity) - (b.echeance ? new Date(b.echeance).getTime() : Infinity);
const LIBELLE = { afaire: 'À faire', renvoye: 'Renvoyé pour correction', rendu: 'Rendu', corrige: 'Corrigé' };
const COULEUR = { afaire: '#b45309', renvoye: '#b91c1c', rendu: '#15803d', corrige: '#0f766e' };

// Documents nommés d'un compte (hors copies de devoirs, qui ont leur rubrique) : les miens, puis ceux que des camarades ont partagés avec moi
const documentsDe = async o => ((await API.documents(o).catch(() => [])) || []).filter(f => !f.devoir).map(f => ({ ...f, outil: o }));
// Dossiers : null si le script SQL n'est pas installé (les documents s'affichent alors à plat, comme avant)
const dossiersDe = () => API.dossiers().then(d => d || []).catch(() => null);
// Devoirs de « Ma classe » (script SQL 43) : liste vide si le script n'est pas installé
const coursDe = () => COURS.mesDevoirs().then(d => (Array.isArray(d) ? d : [])).catch(() => []);
async function chargerEleve() {
  const documents = [];
  await Promise.all(OUTILS.map(async o => { documents.push(...await documentsDe(o)); }));
  return { documents, dossiers: await dossiersDe(), cours: await coursDe() };
}
async function chargerProf() {
  const documents = [];
  await Promise.all(OUTILS.map(async o => { documents.push(...await documentsDe(o)); }));
  return { documents, dossiers: await dossiersDe() };
}
// Boutons du site : fond blanc et contour fin, plein bleu quand ils sont actifs, rouge pour supprimer
const petitBouton = (actif, c) => { const rouge = c === '#b91c1c', col = rouge ? '#b42318' : '#0b4f94';
  return { padding: '7px 14px', minHeight: 38, borderRadius: 12, cursor: 'pointer', fontWeight: 700, fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 7,
    border: `2px solid ${actif ? col : rouge ? '#f5c2bd' : '#d5dfeb'}`, background: actif ? col : '#fff', color: actif ? '#fff' : rouge ? '#b42318' : '#0c1a2e' }; };
const parMaj = (a, b) => new Date(b.maj) - new Date(a.maj);
// Boutons d'une ligne de document : plus compacts que les grands boutons du site (une liste de 20 documents doit tenir à l'écran)
const boutonLigne = (actif, c) => ({ ...petitBouton(actif, c), padding: '3px 10px', minHeight: 30, fontSize: 13, borderRadius: 9, borderWidth: 1.5, gap: 5 });
// Professeur : les documents communs des devoirs (que les élèves modifient) se rangent juste sous leur modèle, dans le même dossier
function avecCommuns(docs, acces) {
  if (!acces || !acces.communs.length) return docs;
  const r = [];
  for (const f of docs) { r.push(f); for (const u of acces.communs) if (u.modele === f.id) r.push({ id: u.id, titre: u.titre, outil: u.outil, commun: u, moi_proprio: false }); }
  return r;
}
// Documents communs dont le modèle n'existe plus : à la racine
const communsOrphelins = (acces, tous) => (acces ? acces.communs.filter(u => !u.modele || !tous.some(f => f.id === u.modele)).map(u => ({ id: u.id, titre: u.titre, outil: u.outil, commun: u, moi_proprio: false })) : []);
function LigneCommun({ f, voir, setVoir }) {
  const u = f.commun, ouvert = voir === f.id;
  return <li className="gr-doc-ligne md-ligne md-commun" data-commun={f.id} style={{ marginLeft: u.modele ? 34 : 0, borderLeft: '3px solid #86efac' }}>
    <span className="gr-doc-icone" aria-hidden="true"><IconeFichier type={typeDe(f.outil)} t={26}/></span>
    <span className="gr-doc-titre"><b>{f.titre}</b> <span className="gr-note">document des élèves · devoir « {u.devoirTitre} »</span>
      {' '}<button type="button" onClick={() => setVoir(v => (v === f.id ? null : f.id))} aria-expanded={ouvert} data-acces={f.id} title="Le document que les élèves modifient ensemble. Cliquez pour voir qui a accès." style={styleEtiquette('vert', ouvert)}><Pic n="users"/>Commun · {u.eleves.length} élève{u.eleves.length > 1 ? 's' : ''} de {u.classeNom}</button></span>
    <button onClick={() => ouvrirOnglet(f.outil, f.id)} style={boutonLigne(false, '#6366f1')}>Ouvrir</button>
    {ouvert && <div className="md-acces" data-acces-panneau={f.id} style={{ flexBasis: '100%', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '8px 12px', fontSize: 13.5 }}>
      <b>Qui a accès à ce document des élèves ?</b>
      <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
        <li><b>Vous</b> : vous pouvez le lire et le modifier.</li>
        <li><b>{qui(u)}</b> ({u.classeNom}) : le modifient ensemble, pour le devoir « {u.devoirTitre} ».</li>
      </ul>
      <p className="gr-note" style={{ margin: '4px 0 0' }}>Créé à la publication du devoir{u.modele ? ', à partir du document juste au-dessus (qui, lui, reste à vous seul)' : ''}. Il se supprime avec le devoir, dans « Ma classe ».</p>
    </div>}
  </li>;
}
function ListeDocuments({ docs: docsBruts, vide, onSupprimer, onRenommer, onQuitter, onDeplacer, onCreerDossier, dossiers, onSupprimerPlusieurs, onDeplacerPlusieurs }) {
  const [choix, setChoix] = useState(null);   // document dont le choix de dossier est ouvert
  const [sel, setSel] = useState([]);   // identifiants cochés (sélection multiple)
  const acces = useContext(CtxAcces), [voir, setVoir] = useState(null);
  const docs = avecCommuns(docsBruts, acces);
  if (!docs.length) return <p className="gr-note">{vide}</p>;
  const peutRanger = f => f.moi_proprio && onDeplacer && dossiers;
  const cochables = docs.filter(f => f.moi_proprio && (onSupprimerPlusieurs || onDeplacerPlusieurs));
  const cochesIci = cochables.filter(f => sel.includes(f.id)), tout = cochables.length > 0 && cochesIci.length === cochables.length;
  const basculer = id => setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const fait = () => setSel([]);
  const petit = (actif, c) => boutonLigne(actif, c);
  return <><div className="md-selection" data-selection-barre>
    {cochables.length > 1 && <label className="md-tout"><input type="checkbox" checked={tout} onChange={() => setSel(tout ? [] : cochables.map(f => f.id))} data-tout-selectionner/> Tout sélectionner</label>}
    {cochesIci.length > 0 && <>
      <b data-nb-selection>{cochesIci.length} sélectionné{cochesIci.length > 1 ? 's' : ''}</b>
      {onDeplacerPlusieurs && dossiers && <select aria-label="Déplacer la sélection vers…" value="" data-deplacer-selection onChange={e => { const v = e.target.value; if (!v) return; onDeplacerPlusieurs(cochesIci, v === '__racine' ? null : v); fait(); }} style={{ ...petit(false, '#475569'), paddingRight: 6 }}>
        <option value="">Déplacer vers…</option><option value="__racine">Mes documents (racine)</option>{arbreDossiers(dossiers).map(d => <option key={d.id} value={d.id}>{'\u00a0'.repeat(d.niv * 3)}{d.nom}</option>)}</select>}
      {onSupprimerPlusieurs && <button type="button" data-supprimer-selection onClick={async () => { if (await onSupprimerPlusieurs(cochesIci)) fait(); }} style={petit(false, '#b91c1c')}><Pic n="trash"/>Supprimer</button>}
      <button type="button" onClick={fait} style={petit(false, '#475569')}>Annuler</button>
    </>}
  </div>
  <ul className="gr-doc-liste" data-documents="1">{docs.map(f => f.commun ? <LigneCommun key={'c' + f.id} f={f} voir={voir} setVoir={setVoir}/> : <li key={f.id} className="gr-doc-ligne md-ligne" data-document={f.id} draggable={!!peutRanger(f)} onDragStart={e => { e.dataTransfer.setData('text/plain', f.id); e.dataTransfer.effectAllowed = 'move'; }}>
    {cochables.length > 0 && (f.moi_proprio ? <input type="checkbox" className="md-case" checked={sel.includes(f.id)} onChange={() => basculer(f.id)} aria-label={`Sélectionner ${f.titre}`} data-case={f.id}/> : <span className="md-case"/>)}
    <span className="gr-doc-icone" aria-hidden="true"><IconeFichier type={typeDe(f.outil)} t={26}/></span>
    <span className="gr-doc-titre"><b>{f.titre}</b> <span className="gr-note">{nomType(f.outil)}{f.moi_proprio ? '' : ` · de ${f.proprietaire}`}{f.membres && f.membres.length ? ` · avec ${f.membres.join(', ')}` : ''} · modifié le {new Date(f.maj).toLocaleDateString('fr-FR')}</span>
      {acces && f.moi_proprio && (() => { const e = etiquette(acces.usages[f.id], f.membres || []); return <> <button type="button" onClick={() => setVoir(v => (v === f.id ? null : f.id))} aria-expanded={voir === f.id} title={`${e.aide} Cliquez pour voir qui a accès.`} data-acces={f.id} style={styleEtiquette(e.ton, voir === f.id)}>{e.ton === 'gris' ? <Pic n="lock"/> : <Pic n="users"/>}{e.texte}</button></>; })()}</span>
    <button onClick={() => ouvrirOnglet(f.outil, f.id)} style={petit(false, '#6366f1')}>Ouvrir</button>
    {f.moi_proprio && onRenommer && <button onClick={() => onRenommer(f)} aria-label={`Renommer ${f.titre}`} title="Changer le nom de ce document" style={petit(false, '#475569')}><Pic n="pencil"/>Renommer</button>}
    {!f.moi_proprio && onQuitter && <button onClick={() => onQuitter(f)} aria-label={`Quitter ${f.titre}`} title="Ne plus voir ce document partagé" style={petit(false, '#b91c1c')}><Pic n="ko"/>Quitter</button>}
    {peutRanger(f) && <button onClick={() => setChoix(c => c === f.id ? null : f.id)} aria-expanded={choix === f.id} aria-label={`Déplacer ${f.titre} dans un dossier`} title="Ranger ce document dans un dossier" data-deplacer={f.id} style={petit(choix === f.id, '#475569')}><Pic n="folder"/>Déplacer</button>}
    {f.moi_proprio && onSupprimer && <button onClick={() => onSupprimer(f)} aria-label={`Supprimer ${f.titre}`} title="Supprimer ce document" style={petit(false, '#b91c1c')}><Pic n="trash"/>Supprimer</button>}
    {voir === f.id && acces && <PanneauAcces f={f} us={acces.usages[f.id]}/>}
    {choix === f.id && peutRanger(f) && <div style={{ flexBasis: '100%' }} className="gr-ranger-choix" data-choix-dossier={f.id} role="group" aria-label={`Choisir le dossier de ${f.titre}`}>
      <div className="gr-note">Déplacer vers :</div>
      <div className="gr-ligne-btn">
        <button disabled={!f.dossier} onClick={() => { setChoix(null); onDeplacer(f, null); }} style={petitBouton(!f.dossier, '#475569')}><Pic n="home"/>Mes documents (racine)</button>
        {arbreDossiers(dossiers).map(d => <button key={d.id} disabled={f.dossier === d.id} onClick={() => { setChoix(null); onDeplacer(f, d.id); }} data-vers-dossier={d.id} style={{ ...petitBouton(f.dossier === d.id, '#475569'), marginLeft: d.niv * 14 }}><Pic n="folder"/>{d.nom}</button>)}
        {onCreerDossier && <button onClick={() => { setChoix(null); onCreerDossier(null, id => onDeplacer(f, id)); }} data-nouveau-dossier-pour={f.id} style={petitBouton(false, '#15803d')}><Pic n="plus"/>Nouveau dossier…</button>}
      </div>
    </div>}</li>)}</ul></>;
}

// Dossiers : arbre à plat (avec le niveau) et chemin d'un dossier ; 3 niveaux au plus
const arbreDossiers = (dossiers, parent = null, niv = 0) => niv > 2 ? [] : dossiers.filter(d => (d.parent || null) === parent).flatMap(d => [{ ...d, niv }, ...arbreDossiers(dossiers, d.id, niv + 1)]);
const cheminDossier = (dossiers, id) => { const r = []; let c = id, n = 0; while (c && n++ < 5) { const d = dossiers.find(x => x.id === c); if (!d) break; r.unshift(d); c = d.parent; } return r; };

// Mes documents rangés en dossiers : on navigue dossier par dossier (fil d'Ariane), les documents s'affichent là où on les a rangés
function DocumentsRanges({ docs, dossiers, vide, actions, courant, setCourant }) {
  const existe = id => dossiers.some(d => d.id === id);
  const ici = existe(courant) ? courant : null;
  const chemin = cheminDossier(dossiers, ici), sous = dossiers.filter(d => (d.parent || null) === ici);
  const dansDossier = f => (existe(f.dossier) ? f.dossier : null);
  const acces = useContext(CtxAcces);
  const visibles = [...docs.filter(f => dansDossier(f) === ici), ...(ici === null ? communsOrphelins(acces, docs) : [])];
  const nb = id => avecCommuns(docs.filter(f => dansDossier(f) === id), acces).length;
  const [survol, setSurvol] = useState(undefined);   // dossier (ou null = racine) au-dessus duquel on glisse un document
  const cible = id => ({ onDragOver: e => { e.preventDefault(); setSurvol(id); }, onDragLeave: () => setSurvol(v => v === id ? undefined : v), onDrop: e => { e.preventDefault(); setSurvol(undefined); const doc = e.dataTransfer.getData('text/plain'); if (doc) actions.deplacer({ id: doc }, id); } });
  const surligne = id => survol === id ? { outline: '3px dashed #6366f1', outlineOffset: 2 } : undefined;
  return <div data-dossiers="1">
    <nav className="gr-fil" aria-label="Dossier courant">
      <button onClick={() => setCourant(null)} {...cible(null)} style={{ ...petitBouton(ici === null, '#475569'), ...surligne(null) }} data-fil="racine"><Pic n="home"/>Mes documents</button>
      {chemin.map(d => <span key={d.id}> › <button onClick={() => setCourant(d.id)} {...cible(d.id)} style={{ ...petitBouton(d.id === ici, '#475569'), ...surligne(d.id) }}>{d.nom}</button></span>)}
      {chemin.length < 3 && <button onClick={() => actions.creerDossier(ici, setCourant)} style={{ ...petitBouton(false, '#15803d'), marginLeft: 8 }} data-nouveau-dossier="1"><Pic n="plus"/>Nouveau dossier</button>}
    </nav>
    {visibles.length + sous.length > 0 && <p className="gr-note">Astuce : « Déplacer » range un document ; sur ordinateur, vous pouvez aussi le glisser sur un dossier.</p>}
    {sous.length > 0 && <ul className="gr-doc-liste" data-sous-dossiers="1">{sous.map(d => <li key={d.id} className="gr-doc-ligne" data-dossier={d.id} {...cible(d.id)} style={surligne(d.id)}>
      <span className="gr-doc-icone" aria-hidden="true"><Pic n="folder"/></span>
      <span className="gr-doc-titre"><b>{d.nom}</b> <span className="gr-note">{nb(d.id)} document{nb(d.id) > 1 ? 's' : ''}{dossiers.filter(x => x.parent === d.id).length ? ` · ${dossiers.filter(x => x.parent === d.id).length} sous-dossier(s)` : ''}</span></span>
      <button onClick={() => setCourant(d.id)} style={petitBouton(false, '#6366f1')}>Ouvrir</button>
      <button onClick={() => actions.renommerDossier(d)} aria-label={`Renommer le dossier ${d.nom}`} style={petitBouton(false, '#475569')}><Pic n="pencil"/>Renommer</button>
      <button onClick={() => actions.supprimerDossier(d)} aria-label={`Supprimer le dossier ${d.nom}`} title="Supprime le dossier, pas les documents" style={petitBouton(false, '#b91c1c')}><Pic n="trash"/>Supprimer</button></li>)}</ul>}
    <ListeDocuments docs={visibles} dossiers={dossiers} onSupprimer={actions.supprimer} onRenommer={actions.renommer} onDeplacer={actions.deplacer} onCreerDossier={actions.creerDossier} onSupprimerPlusieurs={actions.supprimerPlusieurs} onDeplacerPlusieurs={actions.deplacerPlusieurs} vide={sous.length ? 'Aucun document directement ici.' : ici ? 'Ce dossier est vide : rangez-y un document avec la liste « Racine » de sa ligne.' : vide}/>
  </div>;
}


// Un devoir de « Ma classe » : consigne, documents (lire / ma copie / document commun), retour du professeur, bouton pour rendre
function CarteDevoir({ d, onRecharger }) {
  const [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false);
  const st = etatDevoirEleve(d), retard = enRetard(d) && st !== 'corrige';
  const docs = d.docs || [], avecCopie = docs.some(x => x.mode !== 'lecture');
  // TP avec mesures + compte rendu : les documents à faire sont numérotés (mesures d'abord, puis compte rendu)
  const aFaire = docs.filter(x => x.mode !== 'lecture'), mesures = aFaire.some(x => x.outil === 'tableur' || x.outil === 'grapheur'), compte = aFaire.some(x => x.outil === 'texte');
  const numero = x => (mesures && compte && x.mode !== 'lecture') ? aFaire.slice().sort((a, b) => (a.outil === 'texte') - (b.outil === 'texte')).indexOf(x) + 1 : 0;
  const repondu = d.retour_le && d.rendu_le && new Date(d.retour_le) >= new Date(d.rendu_le);
  const ouvrir = async x => {
    setErreur(''); setOccupe(true);
    const onglet = preparerOnglet();   // ouvert dès le clic (sinon bloqué par certains navigateurs), dirigé ensuite vers la copie
    try {
      const r = await COURS.ouvrir(x.id);
      if (r && r.espace) { ouvrirOnglet(x.outil, r.espace, onglet); setOccupe(false); return; }
      setErreur('Ce document n’est plus disponible : votre professeur l’a retiré.');
    } catch (e) { setErreur(e.message || 'Impossible d’ouvrir ce document pour le moment.'); }
    fermerOnglet(onglet); setOccupe(false);
  };
  const rendre = async v => {
    if (v && !window.confirm(avecCopie ? 'Rendre ce devoir ? Toutes vos copies seront en lecture seule (vous pourrez annuler le rendu tant que votre professeur n’a pas répondu).' : 'Marquer ce devoir comme fait ?')) return;
    setErreur(''); setOccupe(true);
    try { await COURS.rendre(d.id, v); await onRecharger(); } catch (e) { setErreur(e.message || 'Action impossible pour le moment.'); }
    setOccupe(false);
  };
  return <li className="gr-doc-ligne gr-devoir-carte" data-devoir-cours={d.id} style={{ flexWrap: 'wrap' }}>
    <span className="gr-doc-icone" aria-hidden="true"><Pic n="clipboard"/></span>
    <span className="gr-doc-titre"><b>{d.titre}</b> <span className="gr-note">{d.auteur ? `${d.auteur}` : ''}</span>
      {d.echeance && <span className="gr-note" style={{ color: retard ? '#b91c1c' : undefined }}> · à rendre pour le {dateHeure(d.echeance)}{retard ? ' (en retard)' : ''}</span>}
      {d.niveau && <span className="gr-note"> · {d.niveau}</span>}</span>
    <span className="gr-etat-devoir" style={{ borderColor: COULEUR[st], color: COULEUR[st] }}>{LIBELLE[st]}</span>
    <div style={{ flexBasis: '100%' }}>
      {d.consigne && <div className="gr-note" style={{ whiteSpace: 'pre-wrap' }}>{d.consigne}</div>}
      {docs.length > 0 && <ul className="gr-doc-liste" data-docs-devoir="1">{(mesures && compte ? docs.slice().sort((a, b) => numero(a) - numero(b)) : docs).map(x => <li key={x.id} className="gr-doc-ligne" data-doc-devoir={x.id}>
        <span className="gr-doc-icone" aria-hidden="true"><IconeFichier type={typeDe(x.outil, x.mode !== 'lecture')} t={30}/></span>
        <span className="gr-doc-titre">{numero(x) > 0 && <span className="gr-etape" data-etape={numero(x)}>{numero(x)}</span>}<b>{x.titre}</b>{x.outil === 'texte' && x.mode !== 'lecture' && <span className="gr-etiquette-cr" data-etiquette-cr>Compte rendu</span>} <span className="gr-note">{nomType(x.outil, x.mode !== 'lecture')} · {MODES[x.mode] ? MODES[x.mode].nom : x.mode}</span>
          {numero(x) === 1 && <span className="gr-note" style={{ display: 'block' }}>Fais d’abord tes mesures ici.</span>}
          {numero(x) === 2 && <span className="gr-note" style={{ display: 'block' }}>Tes tableaux et graphiques s’y ajoutent depuis tes mesures (bouton « Au compte rendu »).</span>}</span>
        <button disabled={occupe} onClick={() => ouvrir(x)} style={petitBouton(!d.rendu_le && !(x.mode === 'copie' && x.commence), '#6366f1')}>{x.mode === 'lecture' ? <><Pic n="eye"/>Lire</> : x.mode === 'commun' ? <><Pic n="users"/>Ouvrir</> : x.commence ? <><Pic n="pencil"/>Ma copie</> : 'Commencer'}</button></li>)}</ul>}
      {(d.retour || d.niveau) && <div className="gr-devoir-retour" role="status"><b>Retour de votre professeur{d.niveau ? ` : ${d.niveau}` : ''}</b>{d.retour && <div style={{ whiteSpace: 'pre-wrap' }}>{d.retour}</div>}{st === 'renvoye' && <div><b>Le devoir vous est renvoyé pour correction.</b></div>}</div>}
      <div className="gr-ligne-btn">
        {d.rendu_le
          ? <>{!repondu && <button disabled={occupe} onClick={() => rendre(false)} data-annuler-rendu="1" style={petitBouton(false, '#475569')}><Pic n="undo"/>Annuler le rendu</button>}</>
          : <button disabled={occupe} onClick={() => rendre(true)} data-rendre="1" style={petitBouton(true, '#15803d')}>{avecCopie ? <><Pic n="ok"/>Rendre le devoir</> : <><Pic n="ok"/>Marquer comme fait</>}</button>}
      </div>
      {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
    </div>
  </li>;
}

export function SimulationMesDocuments() {
  const session = useSession(), eleve = estEleve(session), prof = estProf(session);
  const [data, setData] = useState(undefined), [erreur, setErreur] = useState('');
  const [acces, setAcces] = useState(null), luAcces = useRef(0);
  const supprimer = async f => {
    const av = acces && avertissementSuppression(f, acces.usages[f.id]);
    if (av ? !window.confirm(av) : !window.confirm(`Supprimer « ${f.titre} » (${NOM_OUTIL[f.outil]}) ? Cette action est définitive${f.membres && f.membres.length ? ' et le document disparaît aussi pour les camarades invités' : ''}.`)) return;
    setErreur('');
    try {
      await API.supprimer(f.id);
      try { if (localStorage.getItem(`doc-courant-${f.outil}-v1`) === f.id) localStorage.removeItem(`doc-courant-${f.outil}-v1`); } catch { /* stockage indisponible */ }
      setData(d => ({ ...d, documents: d.documents.filter(x => x.id !== f.id) }));
    } catch { setErreur('La suppression a échoué : réessayez dans un instant.'); }
  };
  const renommer = async f => {
    const t = window.prompt('Nouveau nom du document :', f.titre);
    if (t === null) return;
    const nom = t.trim().slice(0, 60);
    if (!nom) { setErreur('Le nom ne peut pas être vide.'); return; }
    setErreur('');
    try { await API.renommer(f.id, nom); setData(d => ({ ...d, documents: d.documents.map(x => x.id === f.id ? { ...x, titre: nom } : x) })); }
    catch { setErreur('Le nom n’a pas pu être changé : réessayez dans un instant.'); }
  };
  const quitter = async f => {
    if (!window.confirm(`Quitter « ${f.titre} » ? Il disparaîtra de vos documents (${f.proprietaire} le garde ; il pourra vous réinviter).`)) return;
    setErreur('');
    try {
      await API.retirer(f.id);
      try { if (localStorage.getItem(`doc-courant-${f.outil}-v1`) === f.id) localStorage.removeItem(`doc-courant-${f.outil}-v1`); } catch { /* stockage indisponible */ }
      setData(d => ({ ...d, documents: d.documents.filter(x => x.id !== f.id) }));
    } catch { setErreur('Impossible de quitter ce document : réessayez dans un instant.'); }
  };
  const creerDossier = async (parent, aller) => {
    const t = window.prompt('Nom du nouveau dossier :');
    if (t === null) return;
    const nom = t.trim().slice(0, 40);
    if (!nom) { setErreur('Le nom du dossier ne peut pas être vide.'); return; }
    setErreur('');
    try { const id = await API.dossierCreer(nom, parent); setData(d => ({ ...d, dossiers: [...d.dossiers, { id, nom, parent }] })); aller(id); }
    catch { setErreur('Le dossier n’a pas pu être créé : réessayez dans un instant.'); }
  };
  const renommerDossier = async f => {
    const t = window.prompt('Nouveau nom du dossier :', f.nom);
    if (t === null) return;
    const nom = t.trim().slice(0, 40);
    if (!nom) { setErreur('Le nom du dossier ne peut pas être vide.'); return; }
    setErreur('');
    try { await API.dossierRenommer(f.id, nom); setData(d => ({ ...d, dossiers: d.dossiers.map(x => x.id === f.id ? { ...x, nom } : x) })); }
    catch { setErreur('Le dossier n’a pas pu être renommé : réessayez dans un instant.'); }
  };
  const supprimerDossier = async f => {
    if (!window.confirm(`Supprimer le dossier « ${f.nom} » ? Les documents qu’il contient ne sont pas supprimés : ils remontent d’un niveau.`)) return;
    setErreur('');
    try {
      await API.dossierSupprimer(f.id);
      setData(d => ({ ...d, dossiers: d.dossiers.filter(x => x.id !== f.id).map(x => x.parent === f.id ? { ...x, parent: f.parent } : x), documents: d.documents.map(x => x.dossier === f.id ? { ...x, dossier: f.parent || null } : x) }));
    } catch { setErreur('Le dossier n’a pas pu être supprimé : réessayez dans un instant.'); }
  };
  const deplacer = async (f, dossier) => {
    setErreur('');
    try { await API.deplacer(f.id, dossier); setData(d => ({ ...d, documents: d.documents.map(x => x.id === f.id ? { ...x, dossier } : x) })); }
    catch { setErreur('Le document n’a pas pu être déplacé : réessayez dans un instant.'); }
  };
  // Actions groupées (cases à cocher) : une seule confirmation ; renvoie vrai si tout s'est bien passé
  const supprimerPlusieurs = async liste => {
    const n = liste.length, partage = liste.some(f => f.membres && f.membres.length), utilises = acces ? liste.filter(f => (acces.usages[f.id] || []).length) : [];
    if (!window.confirm(`Supprimer ${n} document${n > 1 ? 's' : ''} ? Cette action est définitive${partage ? ' (certains sont partagés : ils disparaissent aussi pour les camarades invités)' : ''}.${utilises.length ? `\n\nAttention : ${utilises.length} ${utilises.length > 1 ? 'sont utilisés' : 'est utilisé'} dans des devoirs (${utilises.map(f => f.titre).slice(0, 3).join(', ')}). Les élèves garderont la version enregistrée à la publication, mais « Dupliquer ce devoir » ne pourra plus ${utilises.length > 1 ? 'les' : 'le'} recopier.` : ''}\n\n${liste.slice(0, 8).map(f => '• ' + f.titre).join('\n')}${n > 8 ? `\n… et ${n - 8} autre${n - 8 > 1 ? 's' : ''}` : ''}`)) return false;
    setErreur('');
    const faits = [];
    for (const f of liste) {
      try { await API.supprimer(f.id); faits.push(f.id); try { if (localStorage.getItem(`doc-courant-${f.outil}-v1`) === f.id) localStorage.removeItem(`doc-courant-${f.outil}-v1`); } catch { /* stockage indisponible */ } } catch { /* on continue : le message dit combien ont échoué */ }
    }
    setData(d => ({ ...d, documents: d.documents.filter(x => !faits.includes(x.id)) }));
    if (faits.length < n) { setErreur(`${n - faits.length} document${n - faits.length > 1 ? 's n’ont' : ' n’a'} pas pu être supprimé${n - faits.length > 1 ? 's' : ''} : réessayez dans un instant.`); return false; }
    return true;
  };
  const deplacerPlusieurs = async (liste, dossier) => {
    setErreur('');
    const faits = [];
    for (const f of liste) { try { await API.deplacer(f.id, dossier); faits.push(f.id); } catch { /* on continue */ } }
    setData(d => ({ ...d, documents: d.documents.map(x => faits.includes(x.id) ? { ...x, dossier } : x) }));
    if (faits.length < liste.length) setErreur(`${liste.length - faits.length} document${liste.length - faits.length > 1 ? 's n’ont' : ' n’a'} pas pu être déplacé${liste.length - faits.length > 1 ? 's' : ''} : réessayez dans un instant.`);
  };
  const recharger = async () => { const c = await coursDe(); setData(d => ({ ...d, cours: c })); };
  const [dossierCourant, setDossierCourant] = useState(null), [rafraichir, setRafraichir] = useState(0);
  useEffect(() => {
    let vivant = true;
    if (!eleve && !prof) return undefined;
    (eleve ? chargerEleve() : chargerProf()).then(d => { if (vivant) setData(d); }).catch(() => { if (vivant) setData(o => (o === undefined ? null : o)); });
    return () => { vivant = false; };
  }, [eleve, prof, rafraichir]);
  useEffect(() => {
    if (!prof || Date.now() - luAcces.current < 60000) return undefined;
    luAcces.current = Date.now(); let vivant = true;
    chargerAcces().then(a => { if (vivant) setAcces(a); }).catch(() => { /* sans étiquettes : la liste reste utilisable */ });
    return () => { vivant = false; };
  }, [prof, rafraichir]);
  // Un document créé dans un autre onglet apparaît quand on revient sur cet onglet
  useEffect(() => { const f = () => { if (!document.hidden) setRafraichir(n => n + 1); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  // « Nouveau » : l'outil s'ouvre dans un NOUVEL ONGLET (comme un document Google) et crée le document dans le dossier ouvert
  const nouveauDocument = o => {
    const u = new URL(window.location.href); u.search = ''; u.hash = '';
    u.searchParams.set('sim', String(IDS_OUTILS[o])); u.searchParams.set('nouveau', o);
    if (dossierCourant && (data?.dossiers || []).some(d => d.id === dossierCourant)) u.searchParams.set('dossier', dossierCourant);
    const w = window.open(u.toString(), '_blank');
    if (!w) { try { window.sessionStorage.setItem('nouveau-doc-v1', o); if (dossierCourant) window.sessionStorage.setItem('nouveau-doc-dossier-v1', dossierCourant); } catch { /* rien */ } aller(o); }   // fenêtre bloquée : même onglet
  };
  if (!getSession() || (!eleve && !prof)) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Connectez-vous (compte élève ou professeur) pour retrouver vos documents.</div></div>;
  if (data === undefined) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Chargement…</div></div>;
  if (data === null) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-avert">Vos documents ne sont pas disponibles pour le moment.</div></div>;
  const actions = { creerDossier, renommerDossier, supprimerDossier, deplacer, supprimer, renommer, supprimerPlusieurs, deplacerPlusieurs };
  const rangement = data.dossiers != null;
  const cours = data.cours || [];
  const coursAFaire = cours.filter(d => ['afaire', 'renvoye'].includes(etatDevoirEleve(d))).sort(parEcheance);
  const coursRendus = cours.filter(d => ['rendu', 'corrige'].includes(etatDevoirEleve(d))).sort((a, b) => new Date(b.rendu_le) - new Date(a.rendu_le));
  const mesDocs = data.documents.filter(f => f.moi_proprio).sort(parMaj), partages = data.documents.filter(f => !f.moi_proprio).sort(parMaj);
  return (
    <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }} data-mes-documents="1">
      <div className="md-nouveau" role="group" aria-label="Créer un nouveau document" data-nouveau-document>
        <b>Nouveau :</b>
        {[['tableur', 'Tableur (mesures et graphiques)'], ['texte', 'Texte']].map(([o, n]) => (
          <button key={o} type="button" className="md-nouveau-bt" data-nouveau-type={o} onClick={() => nouveauDocument(o)} title="S’ouvre dans un nouvel onglet"><IconeFichier type={o} t={26}/>{n}</button>))}
      </div>
      {eleve && <>
        <h3 className="gr-titre-bloc"><Pic n="clipboard"/> À faire {coursAFaire.length > 0 && <span className="gr-note">({coursAFaire.length})</span>}</h3>
        {coursAFaire.length === 0 ? <p className="gr-note">Rien à rendre pour le moment.</p> : <ul className="gr-doc-liste" data-afaire="1">{coursAFaire.map(d => <CarteDevoir key={d.id} d={d} onRecharger={recharger}/>)}</ul>}
        {coursRendus.length > 0 && <><h3 className="gr-titre-bloc"><Pic n="ok"/> Rendus</h3><ul className="gr-doc-liste" data-rendus="1">{coursRendus.map(d => <CarteDevoir key={d.id} d={d} onRecharger={recharger}/>)}</ul></>}
        <h3 className="gr-titre-bloc"><Pic n="folder"/> Mes documents</h3>
        {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
        {rangement ? <DocumentsRanges docs={mesDocs} dossiers={data.dossiers} actions={actions} courant={dossierCourant} setCourant={setDossierCourant} vide="Aucun document pour le moment : cliquez sur « Nouveau » ci-dessus."/> : <ListeDocuments docs={mesDocs} onSupprimer={supprimer} onRenommer={renommer} onSupprimerPlusieurs={supprimerPlusieurs} vide="Aucun document pour le moment : cliquez sur « Nouveau » ci-dessus."/>}
        {partages.length > 0 && <><h3 className="gr-titre-bloc"><Pic n="users"/> Partagés avec moi</h3><ListeDocuments docs={partages} onQuitter={quitter} vide=""/></>}
        <p className="gr-note">Chaque document est enregistré automatiquement dans votre compte ; le nom se change dans l’outil (zone « Nom »). « Supprimer » retire définitivement un de vos documents.</p>
      </>}
      {prof && <CtxAcces.Provider value={acces}>
        <p className="gr-note" data-acces-explication style={{ margin: '4px 0 8px' }}><Pic n="lock"/> Vos documents sont à vous seul. Quand vous en mettez un dans un devoir, les élèves reçoivent une copie ou un document commun, sauf en « lecture seule » où ils lisent le vôtre. Les documents des élèves (en vert) sont rangés juste sous leur modèle. Cliquez sur une étiquette pour voir qui a accès.</p>
        {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
        {rangement ? <DocumentsRanges docs={mesDocs} dossiers={data.dossiers} actions={actions} courant={dossierCourant} setCourant={setDossierCourant} vide="Aucun document pour le moment : ouvrez un outil, il en crée un automatiquement dans votre compte."/> : <ListeDocuments docs={mesDocs} onSupprimer={supprimer} onRenommer={renommer} onSupprimerPlusieurs={supprimerPlusieurs} vide="Aucun document pour le moment : ouvrez un outil, il en crée un automatiquement dans votre compte."/>}

      </CtxAcces.Provider>}
    </div>
  );
}
