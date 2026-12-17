import { useState, useEffect, useCallback } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { PROJET, jourDe } from "../projetServeur";
import { API } from "../grapheurClasse";
import { ouvrirOnglet, ouvrirCopie, preparerOnglet, fermerOnglet } from "../ouvertureFenetre";
import { useCarnet, nomAffiche } from "../carnetEleves";
import { dateFr } from "./cahierProjet";
import { champ, carte, lien, ACCENT, GRIS, VERT, ROUGE } from "./cahierProjetStyle";

// ═══════════════════════════════════════════════════════════════════════════
//  DOCUMENTS DU PROJET (supabase/76-cahier-projet-documents.sql)
//  Tableurs et textes où le groupe garde ses mesures (titrages, relevés…) et ses écrits, à la place des Google Sheets.
//  Ce sont des documents ordinaires de « Mes documents » : l'élève qui le crée (ou l'ajoute) en est propriétaire,
//  tous ses camarades du groupe y sont invités et le modifient avec lui, en direct ; le professeur le lit.
//  Ils s'ouvrent dans un NOUVEL ONGLET, comme depuis « Mes documents ».
//  Si le script 76 n'est pas installé sur le serveur, la rubrique ne s'affiche pas (le reste du cahier fonctionne).
// ═══════════════════════════════════════════════════════════════════════════
const OUTILS = {
  tableur: { nom: 'Tableur', pic: 'table', defaut: n => `Mesures - séance ${n}` },
  texte: { nom: 'Texte', pic: 'file', defaut: n => `Notes - séance ${n}` },
  grapheur: { nom: 'Grapheur', pic: 'chartup', defaut: n => `Graphique - séance ${n}` },
};
// Documents vides : mêmes valeurs que Tableur.jsx (vide) et texteDoc.js (videDoc), recopiées pour ne pas charger les outils dans le cahier
const etatVide = outil => {
  if (outil === 'tableur') return { c: {}, f: {}, nl: 30, nc: 8, cs: 0 };
  const id = 'b' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
  return { ordre: [id], b: { [id]: { t: 'p', h: '' } } };
};
const heureMaj = t => {
  if (!t) return '';
  const j = jourDe(t), auj = jourDe(new Date().toISOString());
  return j === auj ? `aujourd’hui à ${new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` : `le ${dateFr(j)}`;
};

function Nouveau({ outil, n, groupe, onFait, onAnnuler }) {
  const [titre, setTitre] = useState(OUTILS[outil].defaut(n)), [occupe, setOccupe] = useState(false), [err, setErr] = useState('');
  const creer = async e => {
    e.preventDefault(); setOccupe(true); setErr('');
    const onglet = preparerOnglet();   // ouvert dès le clic : sinon certains navigateurs bloquent l'onglet ouvert après l'attente
    try {
      const id = await API.creer(titre.trim() || OUTILS[outil].defaut(n), etatVide(outil), outil);
      await PROJET.docLier(groupe, id, n);
      ouvrirOnglet(outil, id, onglet);
      onFait();
    } catch (x) { fermerOnglet(onglet); setErr(x.message || 'Création impossible pour le moment.'); }
    setOccupe(false);
  };
  return (
    <form onSubmit={creer} data-nouveau-doc={outil} style={{ display: 'grid', gap: 6, padding: '8px 10px', background: '#f8fafc', borderRadius: 12 }}>
      <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Nom du {OUTILS[outil].nom.toLowerCase()}
        <input value={titre} maxLength={60} onChange={e => setTitre(e.target.value)} style={{ ...champ, fontWeight: 400, width: '100%' }} autoFocus /></label>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="submit" disabled={occupe} style={styleBouton(true, VERT)}>{occupe ? 'Création…' : 'Créer et ouvrir'}</button>
        <button type="button" onClick={onAnnuler} style={lien}>Annuler</button></div>
      {err && <div role="alert" style={{ fontSize: 13.5, color: ROUGE }}>{err}</div>}
    </form>);
}

function AjouterExistant({ groupe, n, dejaLa, onFait, onAnnuler }) {
  const [liste, setListe] = useState(null), [choix, setChoix] = useState(''), [err, setErr] = useState(''), [occupe, setOccupe] = useState(false);
  useEffect(() => {
    let vivant = true;
    Promise.all(['tableur', 'texte', 'grapheur'].map(o => API.documents(o).then(l => (l || []).map(d => ({ ...d, outil: o }))).catch(() => [])))
      .then(r => { if (vivant) setListe(r.flat().filter(d => d.moi_proprio && !d.devoir && !dejaLa.includes(d.id))); });
    return () => { vivant = false; };
  }, [dejaLa]);
  const ajouter = () => {
    if (!choix) return;
    setOccupe(true); setErr('');
    PROJET.docLier(groupe, choix, n).then(onFait).catch(e => setErr(e.message)).finally(() => setOccupe(false));
  };
  return (
    <div data-ajouter-existant style={{ display: 'grid', gap: 6, padding: '8px 10px', background: '#f8fafc', borderRadius: 12 }}>
      {liste === null ? <span style={{ fontSize: 13.5, color: GRIS }}>Chargement de tes documents…</span>
        : liste.length === 0 ? <span style={{ fontSize: 13.5, color: GRIS }}>Aucun de tes documents ne peut être ajouté (les copies de devoir ne le peuvent pas).</span>
          : <label style={{ display: 'grid', gap: 4, fontSize: 13.5, fontWeight: 700 }}>Un de mes documents
            <select value={choix} onChange={e => setChoix(e.target.value)} style={{ ...champ, fontWeight: 400, width: '100%' }}>
              <option value="">— choisir —</option>
              {liste.map(d => <option key={d.id} value={d.id}>{OUTILS[d.outil].nom} : {d.titre}</option>)}
            </select></label>}
      <span style={{ fontSize: 12.5, color: GRIS, lineHeight: 1.4 }}>Il reste à toi ; tes camarades du groupe pourront l’ouvrir et le modifier.</span>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        {liste?.length > 0 && <button type="button" disabled={!choix || occupe} onClick={ajouter} style={{ ...styleBouton(!!choix, ACCENT), opacity: choix ? 1 : 0.6 }}>Ajouter au projet</button>}
        <button type="button" onClick={onAnnuler} style={lien}>{liste?.length ? 'Annuler' : 'Fermer'}</button></div>
      {err && <div role="alert" style={{ fontSize: 13.5, color: ROUGE }}>{err}</div>}
    </div>);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDocumentsProjet(groupe) {
  const [docs, setDocs] = useState(null);   // null : chargement ; false : pas installé sur le serveur
  const charger = useCallback(() => {
    PROJET.documents(groupe).then(r => setDocs(r || [])).catch(e => setDocs(o => (e.status === 404 ? false : (o || []))));
  }, [groupe]);
  useEffect(() => {
    charger();
    // un document créé ou renommé dans un autre onglet : la liste se met à jour au retour sur le cahier
    const f = () => { if (!document.hidden) charger(); };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [charger]);
  return [docs, charger];
}

export function DocumentsProjet({ groupe, n, peutEcrire, docs, onChange }) {
  const carnet = useCarnet();
  const [ouvert, setOuvert] = useState(''), [err, setErr] = useState(''), [aide, setAide] = useState(false);
  if (docs === false || docs === null) return null;
  const retirer = d => {
    if (!window.confirm(`Retirer « ${d.titre} » du projet ?\n\nLe document n’est pas supprimé : il reste dans « Mes documents » de ${d.moi_proprio ? 'toi seul(e)' : d.proprietaire}, et tes camarades du groupe ne pourront plus l’ouvrir.`)) return;
    setErr(''); PROJET.docRetirer(groupe, d.id).then(onChange).catch(e => setErr(e.message));
  };
  const ouvrir = d => (peutEcrire ? ouvrirOnglet(d.outil, d.id) : ouvrirCopie(d.outil, d.id));
  const fait = () => { setOuvert(''); onChange(); };
  return (
    <section data-documents-projet style={{ ...carte, display: 'grid', gap: 8 }}>
      <b style={{ fontSize: 14, color: '#0c1a2e', display: 'flex', gap: 6, alignItems: 'center' }}><Pic n="folder" t={16} />Documents du projet {docs.length > 0 && <span style={{ fontWeight: 500, color: GRIS }}>({docs.length})</span>}</b>
      {peutEcrire && docs.length === 0 && !ouvert && <span style={{ fontSize: 13, color: GRIS, lineHeight: 1.4 }}>Un tableur pour vos mesures (titrages, relevés…), un texte pour vos notes : tout le groupe les ouvre et les modifie ensemble.</span>}
      {!peutEcrire && docs.length === 0 && <span style={{ fontSize: 13, color: GRIS }}>Aucun document pour l’instant.</span>}
      {docs.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 4 }}>
          {docs.map(d => (
            <li key={d.id} data-doc-projet={d.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 4px', borderBottom: `1px solid ${KIT.bord}` }}>
              <span aria-hidden="true" style={{ flex: 'none', width: 30, height: 30, borderRadius: 8, display: 'grid', placeItems: 'center', background: d.outil === 'tableur' ? '#e8f5ec' : '#eaf2fb', color: d.outil === 'tableur' ? VERT : ACCENT }}><Pic n={OUTILS[d.outil]?.pic || 'file'} t={17} /></span>
              <button type="button" onClick={() => ouvrir(d)} title={peutEcrire ? 'Ouvrir dans un nouvel onglet' : 'Lire dans un nouvel onglet'} style={{ flex: 1, minWidth: 0, textAlign: 'left', background: 'none', border: 0, padding: 0, cursor: 'pointer', font: 'inherit' }}>
                <span style={{ display: 'block', fontWeight: 700, fontSize: 14, color: '#0c1a2e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.titre}</span>
                <span style={{ display: 'block', fontSize: 12.5, color: GRIS }}>{OUTILS[d.outil]?.nom || 'Document'}{d.n ? ` · séance ${d.n}` : ''} · modifié {heureMaj(d.maj)}{!peutEcrire && d.proprietaire ? ` · ${nomAffiche(carnet, d.proprietaire)}` : ''}</span>
              </button>
              <button type="button" onClick={() => ouvrir(d)} aria-label={`Ouvrir ${d.titre}`} style={{ ...lien, flex: 'none', display: 'inline-flex', gap: 4, alignItems: 'center', textDecoration: 'none', fontSize: 13.5 }}>{peutEcrire ? 'Ouvrir' : 'Lire'}<Pic n="external" t={14} /></button>
              {peutEcrire && <button type="button" data-retirer-doc onClick={() => retirer(d)} aria-label={`Retirer ${d.titre} du projet`} title="Retirer du projet (le document n’est pas supprimé)" style={{ ...lien, flex: 'none', color: GRIS, textDecoration: 'none', display: 'grid' }}><Pic n="x" t={15} /></button>}
            </li>))}
        </ul>)}
      {peutEcrire && ouvert === 'tableur' && <Nouveau outil="tableur" n={n} groupe={groupe} onFait={fait} onAnnuler={() => setOuvert('')} />}
      {peutEcrire && ouvert === 'texte' && <Nouveau outil="texte" n={n} groupe={groupe} onFait={fait} onAnnuler={() => setOuvert('')} />}
      {peutEcrire && ouvert === 'existant' && <AjouterExistant groupe={groupe} n={n} dejaLa={docs.map(d => d.id)} onFait={fait} onAnnuler={() => setOuvert('')} />}
      {peutEcrire && !ouvert && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" data-nouveau-tableur onClick={() => setOuvert('tableur')} style={{ ...styleBouton(false, VERT), color: VERT, display: 'inline-flex', gap: 5, alignItems: 'center', padding: '6px 10px', fontSize: 13.5 }}><Pic n="plus" t={15} />Tableur</button>
          <button type="button" data-nouveau-texte onClick={() => setOuvert('texte')} style={{ ...styleBouton(false, ACCENT), color: ACCENT, display: 'inline-flex', gap: 5, alignItems: 'center', padding: '6px 10px', fontSize: 13.5 }}><Pic n="plus" t={15} />Texte</button>
          <button type="button" data-ajouter-mien onClick={() => setOuvert('existant')} style={{ ...lien, fontSize: 13.5 }}>Ajouter un de mes documents</button>
        </div>)}
      {peutEcrire && (
        <div style={{ fontSize: 12.5, color: GRIS, lineHeight: 1.45 }}>
          <button type="button" onClick={() => setAide(a => !a)} aria-expanded={aide} style={{ ...lien, fontSize: 12.5, fontWeight: 600 }}>Vos mesures sont dans un Google Sheet ?</button>
          {aide && <div data-aide-gsheet style={{ marginTop: 4 }}>Dans Google Sheets&nbsp;: <b>Fichier › Télécharger › Microsoft Excel (.xlsx)</b>. Crée ensuite un tableur du projet et, dans le tableur&nbsp;: <b>Fichier › Importer un fichier</b>. Les formules simples sont gardées, tous les onglets aussi.</div>}
        </div>)}
      {err && <div role="alert" style={{ fontSize: 13.5, color: ROUGE }}>{err}</div>}
    </section>);
}
