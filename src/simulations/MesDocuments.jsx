import { useState, useEffect } from "react";
import { getSession, estEleve, estProf, useSession } from "../serveur";
import { API, NOM_OUTIL } from "../grapheurClasse";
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
async function chargerEleve() {
  const devoirs = [], documents = [];
  await Promise.all(OUTILS.map(async o => {
    const m = await API.modelesRecus(o).catch(() => []);
    for (const d of m || []) devoirs.push({ ...d, outil: o });
    documents.push(...await documentsDe(o));
  }));
  return { devoirs, documents };
}
async function chargerProf() {
  const devoirs = [], documents = [];
  await Promise.all(OUTILS.map(async o => {
    for (const d of (await API.modelesProf(o).catch(() => [])) || []) devoirs.push({ ...d, outil: o });
    documents.push(...await documentsDe(o));
  }));
  return { devoirs, documents };
}
const parMaj = (a, b) => new Date(b.maj) - new Date(a.maj);
function ListeDocuments({ docs, vide, onSupprimer, onRenommer, onQuitter }) {
  if (!docs.length) return <p className="gr-note">{vide}</p>;
  return <ul className="gr-doc-liste" data-documents="1">{docs.map(f => <li key={f.id} className="gr-doc-ligne" data-document={f.id}>
    <span className="gr-doc-icone" aria-hidden="true">{ICONE[f.outil]}</span>
    <span className="gr-doc-titre"><b>{f.titre}</b> <span className="gr-note">{NOM_OUTIL[f.outil]}{f.moi_proprio ? '' : ` · de ${f.proprietaire}`}{f.membres && f.membres.length ? ` · avec ${f.membres.join(', ')}` : ''} · modifié le {new Date(f.maj).toLocaleDateString('fr-FR')}</span></span>
    <button onClick={() => aller(f.outil, f.id)} style={stylePetitBouton(false, '#6366f1')}>Ouvrir</button>
    {f.moi_proprio && onRenommer && <button onClick={() => onRenommer(f)} aria-label={`Renommer ${f.titre}`} title="Changer le nom de ce document" style={stylePetitBouton(false, '#475569')}>✎ Renommer</button>}
    {!f.moi_proprio && onQuitter && <button onClick={() => onQuitter(f)} aria-label={`Quitter ${f.titre}`} title="Ne plus voir ce document partagé" style={stylePetitBouton(false, '#b91c1c')}>🚪 Quitter</button>}
    {f.moi_proprio && onSupprimer && <button onClick={() => onSupprimer(f)} aria-label={`Supprimer ${f.titre}`} title="Supprimer ce document" style={stylePetitBouton(false, '#b91c1c')}>🗑 Supprimer</button>}</li>)}</ul>;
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
  useEffect(() => {
    let vivant = true;
    if (!eleve && !prof) return undefined;
    (eleve ? chargerEleve() : chargerProf()).then(d => { if (vivant) setData(d); }).catch(() => { if (vivant) setData(null); });
    return () => { vivant = false; };
  }, [eleve, prof]);
  if (!getSession() || (!eleve && !prof)) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Connectez-vous (compte élève ou professeur) pour retrouver vos documents.</div></div>;
  if (data === undefined) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-vide">Chargement…</div></div>;
  if (data === null) return <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }}><div className="gr-avert">Vos documents ne sont pas disponibles pour le moment.</div></div>;
  const afaire = data.devoirs.filter(d => ['afaire', 'renvoye'].includes(etatDevoirEleve(d))).sort(parEcheance);
  const mesDocs = data.documents.filter(f => f.moi_proprio).sort(parMaj), partages = data.documents.filter(f => !f.moi_proprio).sort(parMaj);
  const rendus = data.devoirs.filter(d => ['rendu', 'corrige'].includes(etatDevoirEleve(d))).sort((a, b) => new Date(b.rendu_le) - new Date(a.rendu_le));
  return (
    <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }} data-mes-documents="1">
      <h2 style={{ margin: '0 0 8px' }}>📂 Mes documents</h2>
      {eleve && <>
        <h3 className="gr-titre-bloc">📝 À faire {afaire.length > 0 && <span className="gr-note">({afaire.length})</span>}</h3>
        {afaire.length === 0 ? <p className="gr-note">Rien à rendre pour le moment. 🎉</p> : <ul className="gr-doc-liste" data-afaire="1">{afaire.map(d => <LigneDevoir key={d.id} d={d}/>)}</ul>}
        {rendus.length > 0 && <><h3 className="gr-titre-bloc">✔ Rendus</h3><ul className="gr-doc-liste" data-rendus="1">{rendus.map(d => <LigneDevoir key={d.id} d={d}/>)}</ul></>}
        <h3 className="gr-titre-bloc">📁 Mes documents</h3>
        {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
        <ListeDocuments docs={mesDocs} onSupprimer={supprimer} onRenommer={renommer} vide="Aucun document pour le moment : ouvrez un outil ci-dessous, il en crée un automatiquement."/>
        {partages.length > 0 && <><h3 className="gr-titre-bloc">👥 Partagés avec moi</h3><ListeDocuments docs={partages} onQuitter={quitter} vide=""/></>}
        <h3 className="gr-titre-bloc">Ouvrir un outil</h3>
        <div className="gr-ligne-btn">{OUTILS.map(o => <button key={o} onClick={() => aller(o, null)} style={stylePetitBouton(false, '#475569')}>{ICONE[o]} {NOM_OUTIL[o][0].toUpperCase() + NOM_OUTIL[o].slice(1)}</button>)}</div>
        <p className="gr-note">Chaque document est enregistré automatiquement dans votre compte ; le nom se change dans l’outil (zone « Nom »). « 🗑 Supprimer » retire définitivement un de vos documents.</p>
      </>}
      {prof && <>
        <h3 className="gr-titre-bloc">📁 Mes documents</h3>
        {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
        <ListeDocuments docs={mesDocs} onSupprimer={supprimer} onRenommer={renommer} vide="Aucun document pour le moment : ouvrez un outil, il en crée un automatiquement dans votre compte."/>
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
