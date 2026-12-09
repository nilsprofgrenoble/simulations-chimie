import { useState, useEffect, useRef } from "react";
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
import { chargerAcces, avertissementSuppression } from "./accesDocuments";
import { ExplorateurDocuments } from "./ExplorateurDocuments";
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
    // comme dans Google Drive : pas de question pour un document à soi seul (il part à la corbeille, « Annuler » le fait revenir)
    if (av ? !window.confirm(av) : f.membres && f.membres.length ? !window.confirm(`Mettre « ${f.titre} » à la corbeille ? Il disparaît aussi pour les camarades invités (${f.membres.join(', ')}) ; vous pourrez le restaurer pendant 30 jours.`) : false) return;
    setErreur('');
    try {
      await API.supprimer(f.id);
      try { if (localStorage.getItem(`doc-courant-${f.outil}-v1`) === f.id) localStorage.removeItem(`doc-courant-${f.outil}-v1`); } catch { /* stockage indisponible */ }
      setData(d => ({ ...d, documents: d.documents.filter(x => x.id !== f.id) }));
      setToast({ texte: `« ${f.titre} » a été placé dans la corbeille.`, ids: [f.id] });
    } catch { setErreur('La suppression a échoué : réessayez dans un instant.'); }
  };
  // corbeille : restaurer (le toast « Annuler », ou la vue Corbeille), supprimer définitivement, vider
  const [corbeille, setCorbeille] = useState(null), [toast, setToast] = useState(null);
  const chargerCorbeille = async () => { try { setCorbeille((await API.corbeille()) || []); } catch { setCorbeille([]); } };
  const restaurer = async ids => {
    setErreur(''); let ok = 0;
    for (const id of ids) { try { await API.restaurer(id); ok++; } catch { /* on continue */ } }
    setToast(ok ? { texte: ok > 1 ? `${ok} documents restaurés.` : 'Document restauré.' } : null);
    if (ok < ids.length) setErreur('Un document n’a pas pu être restauré : réessayez dans un instant.');
    setRafraichir(n => n + 1); if (corbeille) chargerCorbeille();
  };
  const supprimerDefinitivement = async f => {
    if (!window.confirm(`Supprimer définitivement « ${f.titre} » ? Il ne pourra plus être récupéré.`)) return;
    try { await API.viderCorbeille(f.id); chargerCorbeille(); } catch { setErreur('La suppression a échoué : réessayez dans un instant.'); }
  };
  const viderCorbeille = async () => {
    if (!window.confirm(`Vider la corbeille ? Les ${corbeille.length} document${corbeille.length > 1 ? 's' : ''} seront supprimés définitivement.`)) return;
    try { await API.viderCorbeille(null); chargerCorbeille(); } catch { setErreur('La corbeille n’a pas pu être vidée : réessayez dans un instant.'); }
  };
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(null), 8000); return () => clearTimeout(t); }, [toast]);
  const renommer = async (f, donne) => {
    const t = donne !== undefined ? donne : window.prompt('Nouveau nom du document :', f.titre);
    if (t === null) return;
    const nom = t.trim().slice(0, 60);
    if (!nom) { setErreur('Le nom ne peut pas être vide.'); return; }
    setErreur('');
    try { await API.renommer(f.id, nom); setData(d => ({ ...d, documents: d.documents.map(x => x.id === f.id ? { ...x, titre: nom } : x) })); }
    catch { setErreur('Le nom n’a pas pu être changé : réessayez dans un instant.'); }
  };
  // « Créer une copie » (comme Google Drive) : même contenu, même dossier, nom suivi de « (copie) »
  const copier = async f => {
    setErreur('');
    try {
      const r = await API.lire(f.id); if (!r || !r.etat) throw new Error();
      const id = await API.creer(`${f.titre} (copie)`.slice(0, 60), r.etat, f.outil);
      if (f.dossier) await API.deplacer(id, f.dossier).catch(() => {});
      setRafraichir(n => n + 1);
    } catch { setErreur('La copie n’a pas pu être créée : réessayez dans un instant.'); }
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
  const renommerDossier = async (f, donne) => {
    const t = donne !== undefined ? donne : window.prompt('Nouveau nom du dossier :', f.nom);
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
    if ((utilises.length || partage) && !window.confirm(`Mettre ${n} document${n > 1 ? 's' : ''} à la corbeille ?${partage ? ' Certains sont partagés : ils disparaissent aussi pour les camarades invités.' : ''}${utilises.length ? `\n\nAttention : ${utilises.length} ${utilises.length > 1 ? 'sont utilisés' : 'est utilisé'} dans des devoirs (${utilises.map(f => f.titre).slice(0, 3).join(', ')}). Les élèves garderont la version enregistrée à la publication.` : ''}\n\nVous pourrez les restaurer pendant 30 jours.`)) return false;
    setErreur('');
    const faits = [];
    for (const f of liste) {
      try { await API.supprimer(f.id); faits.push(f.id); try { if (localStorage.getItem(`doc-courant-${f.outil}-v1`) === f.id) localStorage.removeItem(`doc-courant-${f.outil}-v1`); } catch { /* stockage indisponible */ } } catch { /* on continue : le message dit combien ont échoué */ }
    }
    setData(d => ({ ...d, documents: d.documents.filter(x => !faits.includes(x.id)) }));
    if (faits.length) setToast({ texte: `${faits.length} document${faits.length > 1 ? 's placés' : ' placé'} dans la corbeille.`, ids: faits });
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
  const actions = { creerDossier, renommerDossier, supprimerDossier, deplacer, supprimer, renommer, supprimerPlusieurs, deplacerPlusieurs, copier, quitter,
    chargerCorbeille, restaurer, supprimerDefinitivement, viderCorbeille };
  const toastEl = toast && <div className="xd-toast" role="status" data-toast><span>{toast.texte}</span>
    {toast.ids && <button type="button" onClick={() => restaurer(toast.ids)} data-toast-annuler>Annuler</button>}
    <button type="button" className="xd-toast-x" onClick={() => setToast(null)} aria-label="Fermer le message"><Pic n="x"/></button></div>;
  const rangement = data.dossiers != null;
  const cours = data.cours || [];
  const coursAFaire = cours.filter(d => ['afaire', 'renvoye'].includes(etatDevoirEleve(d))).sort(parEcheance);
  const coursRendus = cours.filter(d => ['rendu', 'corrige'].includes(etatDevoirEleve(d))).sort((a, b) => new Date(b.rendu_le) - new Date(a.rendu_le));
  const mesDocs = data.documents.filter(f => f.moi_proprio).sort(parMaj), partages = data.documents.filter(f => !f.moi_proprio).sort(parMaj);
  return (
    <div className="gr-racine" style={{ ...cardStyle, textAlign: 'left' }} data-mes-documents="1">
      {eleve && <>
        <h3 className="gr-titre-bloc"><Pic n="clipboard"/> À faire {coursAFaire.length > 0 && <span className="gr-note">({coursAFaire.length})</span>}</h3>
        {coursAFaire.length === 0 ? <p className="gr-note">Rien à rendre pour le moment.</p> : <ul className="gr-doc-liste" data-afaire="1">{coursAFaire.map(d => <CarteDevoir key={d.id} d={d} onRecharger={recharger}/>)}</ul>}
        {coursRendus.length > 0 && <><h3 className="gr-titre-bloc"><Pic n="ok"/> Rendus</h3><ul className="gr-doc-liste" data-rendus="1">{coursRendus.map(d => <CarteDevoir key={d.id} d={d} onRecharger={recharger}/>)}</ul></>}
        <h3 className="gr-titre-bloc"><Pic n="folder"/> Mes documents</h3>
        {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
        <ExplorateurDocuments docs={mesDocs} partages={partages} dossiers={rangement ? data.dossiers : null} actions={actions} corbeille={corbeille} courant={dossierCourant} setCourant={setDossierCourant} nouveau={nouveauDocument}
          vide="Aucun document pour le moment : « + Nouveau » pour en créer un."/>
        {toastEl}
      </>}
      {prof && <>
        {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
        <ExplorateurDocuments docs={mesDocs} partages={partages} dossiers={rangement ? data.dossiers : null} acces={acces} actions={actions} corbeille={corbeille} courant={dossierCourant} setCourant={setDossierCourant} nouveau={nouveauDocument}
          vide="Aucun document pour le moment : « + Nouveau » pour en créer un."/>
        {toastEl}
      </>}
    </div>
  );
}
