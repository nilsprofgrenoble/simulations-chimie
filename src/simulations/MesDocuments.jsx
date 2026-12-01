import { useState, useEffect } from "react";
import { getSession, estEleve, estProf, useSession } from "../serveur";
import { API, COURS, MODES, NOM_OUTIL } from "../grapheurClasse";
import { aller } from "../ouvertureFenetre";
import { enRetard, dateHeure, etatDevoirEleve } from "../devoirsClasse";
import { stylePetitBouton, cardStyle } from "../commun";
import "./Grapheur.css";

// ====================================================
//  MES DOCUMENTS : un seul endroit pour retrouver ses devoirs et ses fenêtres (grapheur, tableur, texte).
//  • Élève : « À faire » (devoirs pas encore rendus, par date limite), « Rendus », fenêtres partagées avec des camarades, accès à « Mon grapheur / tableur / texte ».
//  • Professeur : ses devoirs déposés (par outil) avec le nombre de copies rendues ; le suivi détaillé se fait dans l'outil.
//  Hypothèse : les devoirs et fenêtres sont lus dans les mêmes tables que les outils (pas de doublon) ; un script SQL manquant masque simplement la rubrique concernée.
// ====================================================
const OUTILS = ['grapheur', 'tableur', 'texte'], ICONE = { grapheur: '📈', tableur: '🧮', texte: '📝' };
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
  const devoirs = [], documents = [];
  await Promise.all(OUTILS.map(async o => {
    const m = await API.modelesRecus(o).catch(() => []);
    for (const d of m || []) devoirs.push({ ...d, outil: o });
    documents.push(...await documentsDe(o));
  }));
  return { devoirs, documents, dossiers: await dossiersDe(), cours: await coursDe() };
}
async function chargerProf() {
  const devoirs = [], documents = [];
  await Promise.all(OUTILS.map(async o => {
    for (const d of (await API.modelesProf(o).catch(() => [])) || []) devoirs.push({ ...d, outil: o });
    documents.push(...await documentsDe(o));
  }));
  return { devoirs, documents, dossiers: await dossiersDe() };
}
const parMaj = (a, b) => new Date(b.maj) - new Date(a.maj);
function ListeDocuments({ docs, vide, onSupprimer, onRenommer, onQuitter, onDeplacer, onCreerDossier, dossiers }) {
  const [choix, setChoix] = useState(null);   // document dont le choix de dossier est ouvert
  if (!docs.length) return <p className="gr-note">{vide}</p>;
  const peutRanger = f => f.moi_proprio && onDeplacer && dossiers;
  return <ul className="gr-doc-liste" data-documents="1">{docs.map(f => <li key={f.id} className="gr-doc-ligne" data-document={f.id} draggable={!!peutRanger(f)} onDragStart={e => { e.dataTransfer.setData('text/plain', f.id); e.dataTransfer.effectAllowed = 'move'; }}>
    <span className="gr-doc-icone" aria-hidden="true">{ICONE[f.outil]}</span>
    <span className="gr-doc-titre"><b>{f.titre}</b> <span className="gr-note">{NOM_OUTIL[f.outil]}{f.moi_proprio ? '' : ` · de ${f.proprietaire}`}{f.membres && f.membres.length ? ` · avec ${f.membres.join(', ')}` : ''} · modifié le {new Date(f.maj).toLocaleDateString('fr-FR')}</span></span>
    <button onClick={() => aller(f.outil, f.id)} style={stylePetitBouton(false, '#6366f1')}>Ouvrir</button>
    {f.moi_proprio && onRenommer && <button onClick={() => onRenommer(f)} aria-label={`Renommer ${f.titre}`} title="Changer le nom de ce document" style={stylePetitBouton(false, '#475569')}>✎ Renommer</button>}
    {!f.moi_proprio && onQuitter && <button onClick={() => onQuitter(f)} aria-label={`Quitter ${f.titre}`} title="Ne plus voir ce document partagé" style={stylePetitBouton(false, '#b91c1c')}>🚪 Quitter</button>}
    {peutRanger(f) && <button onClick={() => setChoix(c => c === f.id ? null : f.id)} aria-expanded={choix === f.id} aria-label={`Déplacer ${f.titre} dans un dossier`} title="Ranger ce document dans un dossier" data-deplacer={f.id} style={stylePetitBouton(choix === f.id, '#475569')}>📁 Déplacer</button>}
    {f.moi_proprio && onSupprimer && <button onClick={() => onSupprimer(f)} aria-label={`Supprimer ${f.titre}`} title="Supprimer ce document" style={stylePetitBouton(false, '#b91c1c')}>🗑 Supprimer</button>}
    {choix === f.id && peutRanger(f) && <div style={{ flexBasis: '100%' }} className="gr-ranger-choix" data-choix-dossier={f.id} role="group" aria-label={`Choisir le dossier de ${f.titre}`}>
      <div className="gr-note">Déplacer vers :</div>
      <div className="gr-ligne-btn">
        <button disabled={!f.dossier} onClick={() => { setChoix(null); onDeplacer(f, null); }} style={stylePetitBouton(!f.dossier, '#475569')}>📂 Mes documents (racine)</button>
        {arbreDossiers(dossiers).map(d => <button key={d.id} disabled={f.dossier === d.id} onClick={() => { setChoix(null); onDeplacer(f, d.id); }} data-vers-dossier={d.id} style={{ ...stylePetitBouton(f.dossier === d.id, '#475569'), marginLeft: d.niv * 14 }}>📁 {d.nom}</button>)}
        {onCreerDossier && <button onClick={() => { setChoix(null); onCreerDossier(null, id => onDeplacer(f, id)); }} data-nouveau-dossier-pour={f.id} style={stylePetitBouton(false, '#15803d')}>＋ Nouveau dossier…</button>}
      </div>
    </div>}</li>)}</ul>;
}

// Dossiers : arbre à plat (avec le niveau) et chemin d'un dossier ; 3 niveaux au plus
const arbreDossiers = (dossiers, parent = null, niv = 0) => niv > 2 ? [] : dossiers.filter(d => (d.parent || null) === parent).flatMap(d => [{ ...d, niv }, ...arbreDossiers(dossiers, d.id, niv + 1)]);
const cheminDossier = (dossiers, id) => { const r = []; let c = id, n = 0; while (c && n++ < 5) { const d = dossiers.find(x => x.id === c); if (!d) break; r.unshift(d); c = d.parent; } return r; };

// Mes documents rangés en dossiers : on navigue dossier par dossier (fil d'Ariane), les documents s'affichent là où on les a rangés
function DocumentsRanges({ docs, dossiers, vide, actions }) {
  const [courant, setCourant] = useState(null);
  const existe = id => dossiers.some(d => d.id === id);
  const ici = existe(courant) ? courant : null;
  const chemin = cheminDossier(dossiers, ici), sous = dossiers.filter(d => (d.parent || null) === ici);
  const dansDossier = f => (existe(f.dossier) ? f.dossier : null);
  const visibles = docs.filter(f => dansDossier(f) === ici);
  const nb = id => docs.filter(f => dansDossier(f) === id).length;
  const [survol, setSurvol] = useState(undefined);   // dossier (ou null = racine) au-dessus duquel on glisse un document
  const cible = id => ({ onDragOver: e => { e.preventDefault(); setSurvol(id); }, onDragLeave: () => setSurvol(v => v === id ? undefined : v), onDrop: e => { e.preventDefault(); setSurvol(undefined); const doc = e.dataTransfer.getData('text/plain'); if (doc) actions.deplacer({ id: doc }, id); } });
  const surligne = id => survol === id ? { outline: '3px dashed #6366f1', outlineOffset: 2 } : undefined;
  return <div data-dossiers="1">
    <nav className="gr-fil" aria-label="Dossier courant">
      <button onClick={() => setCourant(null)} {...cible(null)} style={{ ...stylePetitBouton(ici === null, '#475569'), ...surligne(null) }} data-fil="racine">📂 Mes documents</button>
      {chemin.map(d => <span key={d.id}> › <button onClick={() => setCourant(d.id)} {...cible(d.id)} style={{ ...stylePetitBouton(d.id === ici, '#475569'), ...surligne(d.id) }}>{d.nom}</button></span>)}
      {chemin.length < 3 && <button onClick={() => actions.creerDossier(ici, setCourant)} style={{ ...stylePetitBouton(false, '#15803d'), marginLeft: 8 }} data-nouveau-dossier="1">＋ Nouveau dossier</button>}
    </nav>
    {visibles.length + sous.length > 0 && <p className="gr-note">Astuce : « 📁 Déplacer » range un document ; sur ordinateur, vous pouvez aussi le glisser sur un dossier.</p>}
    {sous.length > 0 && <ul className="gr-doc-liste" data-sous-dossiers="1">{sous.map(d => <li key={d.id} className="gr-doc-ligne" data-dossier={d.id} {...cible(d.id)} style={surligne(d.id)}>
      <span className="gr-doc-icone" aria-hidden="true">📁</span>
      <span className="gr-doc-titre"><b>{d.nom}</b> <span className="gr-note">{nb(d.id)} document{nb(d.id) > 1 ? 's' : ''}{dossiers.filter(x => x.parent === d.id).length ? ` · ${dossiers.filter(x => x.parent === d.id).length} sous-dossier(s)` : ''}</span></span>
      <button onClick={() => setCourant(d.id)} style={stylePetitBouton(false, '#6366f1')}>Ouvrir</button>
      <button onClick={() => actions.renommerDossier(d)} aria-label={`Renommer le dossier ${d.nom}`} style={stylePetitBouton(false, '#475569')}>✎ Renommer</button>
      <button onClick={() => actions.supprimerDossier(d)} aria-label={`Supprimer le dossier ${d.nom}`} title="Supprime le dossier, pas les documents" style={stylePetitBouton(false, '#b91c1c')}>🗑 Supprimer</button></li>)}</ul>}
    <ListeDocuments docs={visibles} dossiers={dossiers} onSupprimer={actions.supprimer} onRenommer={actions.renommer} onDeplacer={actions.deplacer} onCreerDossier={actions.creerDossier} vide={sous.length ? 'Aucun document directement ici.' : ici ? 'Ce dossier est vide : rangez-y un document avec la liste « Racine » de sa ligne.' : vide}/>
  </div>;
}

function LigneDevoir({ d }) {
  const st = etatDevoirEleve(d), retard = enRetard(d) && st !== 'corrige';
  return <li className="gr-doc-ligne" data-devoir-doc={d.id}>
    <span className="gr-doc-icone" aria-hidden="true">{ICONE[d.outil]}</span>
    <span className="gr-doc-titre"><b>{d.titre}</b> <span className="gr-note">{NOM_OUTIL[d.outil]}{d.auteur ? ` · ${d.auteur}` : ''}</span>
      {d.echeance && <span className="gr-note" style={{ color: retard ? '#b91c1c' : undefined }}> · à rendre pour le {dateHeure(d.echeance)}{retard ? ' (en retard)' : ''}</span>}
      {d.niveau && <span className="gr-note"> · {d.niveau}</span>}</span>
    <span className="gr-etat-devoir" style={{ borderColor: COULEUR[st], color: COULEUR[st] }}>{LIBELLE[st]}</span>
    <button onClick={() => aller(d.outil, d.copie)} style={stylePetitBouton(st === 'afaire' || st === 'renvoye', '#6366f1')}>{d.copie ? 'Ouvrir' : 'Commencer'}</button>
  </li>;
}

// Un devoir de « Ma classe » : consigne, documents (lire / ma copie / document commun), retour du professeur, bouton pour rendre
function CarteDevoir({ d, onRecharger }) {
  const [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false);
  const st = etatDevoirEleve(d), retard = enRetard(d) && st !== 'corrige';
  const docs = d.docs || [], avecCopie = docs.some(x => x.mode !== 'lecture');
  const repondu = d.retour_le && d.rendu_le && new Date(d.retour_le) >= new Date(d.rendu_le);
  const ouvrir = async x => {
    setErreur(''); setOccupe(true);
    try {
      const r = await COURS.ouvrir(x.id);
      if (r && r.espace) { aller(x.outil, r.espace); return; }
      setErreur('Ce document n’est plus disponible : votre professeur l’a retiré.');
    } catch (e) { setErreur(e.message || 'Impossible d’ouvrir ce document pour le moment.'); }
    setOccupe(false);
  };
  const rendre = async v => {
    if (v && !window.confirm(avecCopie ? 'Rendre ce devoir ? Toutes vos copies seront en lecture seule (vous pourrez annuler le rendu tant que votre professeur n’a pas répondu).' : 'Marquer ce devoir comme fait ?')) return;
    setErreur(''); setOccupe(true);
    try { await COURS.rendre(d.id, v); await onRecharger(); } catch (e) { setErreur(e.message || 'Action impossible pour le moment.'); }
    setOccupe(false);
  };
  return <li className="gr-doc-ligne gr-devoir-carte" data-devoir-cours={d.id} style={{ flexWrap: 'wrap' }}>
    <span className="gr-doc-icone" aria-hidden="true">📝</span>
    <span className="gr-doc-titre"><b>{d.titre}</b> <span className="gr-note">{d.auteur ? `${d.auteur}` : ''}</span>
      {d.echeance && <span className="gr-note" style={{ color: retard ? '#b91c1c' : undefined }}> · à rendre pour le {dateHeure(d.echeance)}{retard ? ' (en retard)' : ''}</span>}
      {d.niveau && <span className="gr-note"> · {d.niveau}</span>}</span>
    <span className="gr-etat-devoir" style={{ borderColor: COULEUR[st], color: COULEUR[st] }}>{LIBELLE[st]}</span>
    <div style={{ flexBasis: '100%' }}>
      {d.consigne && <div className="gr-note" style={{ whiteSpace: 'pre-wrap' }}>{d.consigne}</div>}
      {docs.length > 0 && <ul className="gr-doc-liste" data-docs-devoir="1">{docs.map(x => <li key={x.id} className="gr-doc-ligne" data-doc-devoir={x.id}>
        <span className="gr-doc-icone" aria-hidden="true">{ICONE[x.outil]}</span>
        <span className="gr-doc-titre"><b>{x.titre}</b> <span className="gr-note">{NOM_OUTIL[x.outil]} · {MODES[x.mode] ? MODES[x.mode].nom : x.mode}</span></span>
        <button disabled={occupe} onClick={() => ouvrir(x)} style={stylePetitBouton(!d.rendu_le && !(x.mode === 'copie' && x.commence), '#6366f1')}>{x.mode === 'lecture' ? '👁 Lire' : x.mode === 'commun' ? '👥 Ouvrir' : x.commence ? '✎ Ma copie' : 'Commencer'}</button></li>)}</ul>}
      {(d.retour || d.niveau) && <div className="gr-devoir-retour" role="status"><b>Retour de votre professeur{d.niveau ? ` : ${d.niveau}` : ''}</b>{d.retour && <div style={{ whiteSpace: 'pre-wrap' }}>{d.retour}</div>}{st === 'renvoye' && <div><b>Le devoir vous est renvoyé pour correction.</b></div>}</div>}
      <div className="gr-ligne-btn">
        {d.rendu_le
          ? <>{!repondu && <button disabled={occupe} onClick={() => rendre(false)} data-annuler-rendu="1" style={stylePetitBouton(false, '#475569')}>↩ Annuler le rendu</button>}</>
          : <button disabled={occupe} onClick={() => rendre(true)} data-rendre="1" style={stylePetitBouton(true, '#15803d')}>{avecCopie ? '📤 Rendre le devoir' : '✔ Marquer comme fait'}</button>}
      </div>
      {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
    </div>
  </li>;
}

export function SimulationMesDocuments() {
  const session = useSession(), eleve = estEleve(session), prof = estProf(session);
  const [data, setData] = useState(undefined), [erreur, setErreur] = useState('');
  const supprimer = async f => {
    if (!window.confirm(`Supprimer « ${f.titre} » (${NOM_OUTIL[f.outil]}) ? Cette action est définitive${f.membres && f.membres.length ? ' et le document disparaît aussi pour les camarades invités' : ''}.`)) return;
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
  const recharger = async () => { const c = await coursDe(); setData(d => ({ ...d, cours: c })); };
  useEffect(() => {
    let vivant = true;
    if (!eleve && !prof) return undefined;
    (eleve ? chargerEleve() : chargerProf()).then(d => { if (vivant) setData(d); }).catch(() => { if (vivant) setData(null); });
    return () => { vivant = false; };
  }, [eleve, prof]);
  if (!getSession() || (!eleve && !prof)) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Connectez-vous (compte élève ou professeur) pour retrouver vos documents.</div></div>;
  if (data === undefined) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Chargement…</div></div>;
  if (data === null) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-avert">Vos documents ne sont pas disponibles pour le moment.</div></div>;
  const actions = { creerDossier, renommerDossier, supprimerDossier, deplacer, supprimer, renommer };
  const rangement = data.dossiers != null;
  const cours = data.cours || [];
  const coursAFaire = cours.filter(d => ['afaire', 'renvoye'].includes(etatDevoirEleve(d))).sort(parEcheance);
  const coursRendus = cours.filter(d => ['rendu', 'corrige'].includes(etatDevoirEleve(d))).sort((a, b) => new Date(b.rendu_le) - new Date(a.rendu_le));
  const afaire = data.devoirs.filter(d => ['afaire', 'renvoye'].includes(etatDevoirEleve(d))).sort(parEcheance);
  const mesDocs = data.documents.filter(f => f.moi_proprio).sort(parMaj), partages = data.documents.filter(f => !f.moi_proprio).sort(parMaj);
  const rendus = data.devoirs.filter(d => ['rendu', 'corrige'].includes(etatDevoirEleve(d))).sort((a, b) => new Date(b.rendu_le) - new Date(a.rendu_le));
  return (
    <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }} data-mes-documents="1">
      <h2 style={{ margin: '0 0 8px' }}>📂 Mes documents</h2>
      {eleve && <>
        <h3 className="gr-titre-bloc">📝 À faire {afaire.length + coursAFaire.length > 0 && <span className="gr-note">({afaire.length + coursAFaire.length})</span>}</h3>
        {afaire.length + coursAFaire.length === 0 ? <p className="gr-note">Rien à rendre pour le moment. 🎉</p> : <ul className="gr-doc-liste" data-afaire="1">{coursAFaire.map(d => <CarteDevoir key={d.id} d={d} onRecharger={recharger}/>)}{afaire.map(d => <LigneDevoir key={d.id} d={d}/>)}</ul>}
        {rendus.length + coursRendus.length > 0 && <><h3 className="gr-titre-bloc">✔ Rendus</h3><ul className="gr-doc-liste" data-rendus="1">{coursRendus.map(d => <CarteDevoir key={d.id} d={d} onRecharger={recharger}/>)}{rendus.map(d => <LigneDevoir key={d.id} d={d}/>)}</ul></>}
        <h3 className="gr-titre-bloc">📁 Mes documents</h3>
        {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
        {rangement ? <DocumentsRanges docs={mesDocs} dossiers={data.dossiers} actions={actions} vide="Aucun document pour le moment : ouvrez un outil ci-dessous, il en crée un automatiquement."/> : <ListeDocuments docs={mesDocs} onSupprimer={supprimer} onRenommer={renommer} vide="Aucun document pour le moment : ouvrez un outil ci-dessous, il en crée un automatiquement."/>}
        {partages.length > 0 && <><h3 className="gr-titre-bloc">👥 Partagés avec moi</h3><ListeDocuments docs={partages} onQuitter={quitter} vide=""/></>}
        <h3 className="gr-titre-bloc">Ouvrir un outil</h3>
        <div className="gr-ligne-btn">{OUTILS.map(o => <button key={o} onClick={() => aller(o, null)} style={stylePetitBouton(false, '#475569')}>{ICONE[o]} {NOM_OUTIL[o][0].toUpperCase() + NOM_OUTIL[o].slice(1)}</button>)}</div>
        <p className="gr-note">Chaque document est enregistré automatiquement dans votre compte ; le nom se change dans l’outil (zone « Nom »). « 🗑 Supprimer » retire définitivement un de vos documents.</p>
      </>}
      {prof && <>
        <h3 className="gr-titre-bloc">📁 Mes documents</h3>
        {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
        {rangement ? <DocumentsRanges docs={mesDocs} dossiers={data.dossiers} actions={actions} vide="Aucun document pour le moment : ouvrez un outil, il en crée un automatiquement dans votre compte."/> : <ListeDocuments docs={mesDocs} onSupprimer={supprimer} onRenommer={renommer} vide="Aucun document pour le moment : ouvrez un outil, il en crée un automatiquement dans votre compte."/>}
        <div className="gr-ligne-btn">{OUTILS.map(o => <button key={o} onClick={() => aller(o, null)} style={stylePetitBouton(false, '#475569')}>{ICONE[o]} {NOM_OUTIL[o][0].toUpperCase() + NOM_OUTIL[o].slice(1)}</button>)}</div>
        <h3 className="gr-titre-bloc">📤 Mes devoirs déposés</h3>
        {data.devoirs.length === 0 ? <p className="gr-note">Aucun devoir déposé pour le moment. Construisez un document dans un outil puis « Déposer comme modèle ».</p> :
          <ul className="gr-doc-liste" data-devoirs-prof="1">{data.devoirs.sort((a, b) => new Date(b.cree_le) - new Date(a.cree_le)).map(d => <li key={d.id} className="gr-doc-ligne">
            <span className="gr-doc-icone" aria-hidden="true">{ICONE[d.outil]}</span>
            <span className="gr-doc-titre"><b>{d.titre}</b> <span className="gr-note">{d.classe_nom} · {d.rendus} rendu{d.rendus > 1 ? 's' : ''} sur {d.eleves} élève{d.eleves > 1 ? 's' : ''}{d.echeance ? ` · à rendre pour le ${dateHeure(d.echeance)}` : ''}</span></span>
            <button onClick={() => aller(d.outil, null)} style={stylePetitBouton(false, '#6366f1')}>Ouvrir le suivi</button></li>)}</ul>}
        <p className="gr-note">« Ouvrir le suivi » vous amène dans l’outil : « Modèles pour mes classes » → « Suivi des élèves ».</p>
      </>}
    </div>
  );
}
