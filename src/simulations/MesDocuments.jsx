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

async function chargerEleve() {
  const devoirs = [], fenetres = [];
  await Promise.all(OUTILS.map(async o => {
    const [m, l] = await Promise.all([API.modelesRecus(o).catch(() => []), API.liste(o).catch(() => [])]);
    const copies = new Set();
    for (const d of m || []) { if (d.copie) copies.add(d.copie); devoirs.push({ ...d, outil: o }); }
    for (const f of l || []) if (!copies.has(f.id)) fenetres.push({ ...f, outil: o });
  }));
  return { devoirs, fenetres };
}
async function chargerProf() {
  const devoirs = [];
  await Promise.all(OUTILS.map(async o => { for (const d of (await API.modelesProf(o).catch(() => [])) || []) devoirs.push({ ...d, outil: o }); }));
  return { devoirs, fenetres: [] };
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
  const [data, setData] = useState(undefined);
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
  const rendus = data.devoirs.filter(d => ['rendu', 'corrige'].includes(etatDevoirEleve(d))).sort((a, b) => new Date(b.rendu_le) - new Date(a.rendu_le));
  return (
    <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }} data-mes-documents="1">
      <h2 style={{ margin: '0 0 8px' }}>📂 Mes documents</h2>
      {eleve && <>
        <h3 className="gr-titre-bloc">📝 À faire {afaire.length > 0 && <span className="gr-note">({afaire.length})</span>}</h3>
        {afaire.length === 0 ? <p className="gr-note">Rien à rendre pour le moment. 🎉</p> : <ul className="gr-doc-liste" data-afaire="1">{afaire.map(d => <LigneDevoir key={d.id} d={d}/>)}</ul>}
        {rendus.length > 0 && <><h3 className="gr-titre-bloc">✔ Rendus</h3><ul className="gr-doc-liste" data-rendus="1">{rendus.map(d => <LigneDevoir key={d.id} d={d}/>)}</ul></>}
        {data.fenetres.length > 0 && <><h3 className="gr-titre-bloc">👥 Fenêtres partagées</h3>
          <ul className="gr-doc-liste" data-fenetres="1">{data.fenetres.map(f => <li key={f.id} className="gr-doc-ligne">
            <span className="gr-doc-icone" aria-hidden="true">{ICONE[f.outil]}</span>
            <span className="gr-doc-titre"><b>{f.titre}</b> <span className="gr-note">{NOM_OUTIL[f.outil]}{f.moi_proprio ? '' : ` · de ${f.proprietaire}`}{f.membres && f.membres.length ? ` · avec ${f.membres.join(', ')}` : ''}</span></span>
            <button onClick={() => aller(f.outil, f.id)} style={stylePetitBouton(false, '#6366f1')}>Ouvrir</button></li>)}</ul></>}
        <h3 className="gr-titre-bloc">Mes outils</h3>
        <div className="gr-ligne-btn">{OUTILS.map(o => <button key={o} onClick={() => aller(o, null)} style={stylePetitBouton(false, '#475569')}>{ICONE[o]} Mon {NOM_OUTIL[o]}</button>)}</div>
      </>}
      {prof && <>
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
