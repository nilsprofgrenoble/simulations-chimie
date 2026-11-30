import { useState, useEffect, useCallback } from "react";
import { getSession, estEleve, estProf } from "../serveur";
import { API, TAILLE_MAX, NOM_OUTIL } from "../grapheurClasse";
import { stylePetitBouton } from "../commun";
import { PastilleStatut, SuiviDevoir } from "./DevoirsClasse";
import { dateHeure, versChampDate, depuisChampDate, enRetard } from "../devoirsClasse";
import "./Grapheur.css";

// ====================================================
//  MODÈLES DÉPOSÉS PAR L'ENSEIGNANT (grapheur, tableur, traitement de texte) — comme un « document modèle » de Google Classroom.
//  Professeur : construit sa fenêtre dans l'outil, puis « Déposer ce document comme modèle » pour une ou plusieurs de ses classes.
//  Élève : voit les modèles de sa classe, « Obtient sa copie » (créée une seule fois, à lui) et la modifie ; le professeur la retrouve dans la fiche de l'élève.
//  Hypothèses de travail : la copie est un instantané du modèle au moment où l'élève la prend (une modification ultérieure du modèle ne change pas les copies) ;
//  retirer un modèle ne supprime pas les copies déjà prises ; une copie est une fenêtre ordinaire de l'élève (il peut la partager avec des camarades).
//  Côté serveur : supabase/36-modeles-enseignant.sql.
// ====================================================
const jour = iso => (iso ? new Date(iso).toLocaleDateString('fr-FR') : '');

export function BarreModeles({ outil, etatCourant, onOuvrir }) {
  const session = getSession(), eleve = estEleve(session), prof = estProf(session);
  const nom = NOM_OUTIL[outil] || outil;
  const [liste, setListe] = useState(null), [classes, setClasses] = useState([]);
  const [ouvert, setOuvert] = useState(false), [titre, setTitre] = useState(''), [consigne, setConsigne] = useState(''), [choix, setChoix] = useState([]);
  const [msg, setMsg] = useState(''), [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false), [echeance, setEcheance] = useState(''), [suivi, setSuivi] = useState(null), [dup, setDup] = useState(null), [dupChoix, setDupChoix] = useState([]), [dupEch, setDupEch] = useState('');

  const charger = useCallback(async () => {
    try { setListe(eleve ? await API.modelesRecus(outil) : prof ? await API.modelesProf(outil) : null); } catch { setListe(null); }
  }, [eleve, prof, outil]);
  useEffect(() => { const t = setTimeout(charger, 0); return () => clearTimeout(t); }, [charger]);
  useEffect(() => { if (ouvert && prof) API.mesClasses().then(setClasses).catch(() => setClasses([])); }, [ouvert, prof]);
  if ((!eleve && !prof) || liste === null) return null;   // pas connecté, ou script SQL 36 pas encore exécuté : rien de plus

  const action = async f => { setMsg(''); setErreur(''); setOccupe(true); try { await f(); } catch (e) { setErreur(e.message || 'Action impossible pour le moment.'); } setOccupe(false); };
  const deposer = () => action(async () => {
    if (!choix.length) throw new Error('Choisissez au moins une classe.');
    if (etatCourant && JSON.stringify(etatCourant).length > TAILLE_MAX) throw new Error('Ce document est trop volumineux pour être déposé.');
    const n = await API.deposerModele(outil, titre || 'Modèle', consigne, etatCourant, choix, depuisChampDate(echeance));
    setMsg(`Modèle déposé dans ${n} classe${n > 1 ? 's' : ''} : les élèves peuvent maintenant obtenir leur copie.`); setTitre(''); setConsigne(''); setEcheance(''); setChoix([]); await charger();
  });
  const dupliquer = m => action(async () => {
    if (!dupChoix.length) throw new Error('Choisissez au moins une classe.');
    const n = await API.dupliquerModele(m.id, dupChoix, depuisChampDate(dupEch));
    setMsg(`Devoir « ${m.titre} » dupliqué dans ${n} autre${n > 1 ? 's' : ''} classe${n > 1 ? 's' : ''}.`); setDup(null); setDupChoix([]); setDupEch(''); await charger();
  });
  const prendre = m => action(async () => { const id = await API.prendreModele(m.id); await charger(); onOuvrir && onOuvrir(id); });

  const nouveaux = eleve ? liste.filter(m => !m.copie).length : 0;
  return (
    <div className="gr-modeles-classe" data-modeles-classe="1">
      <button onClick={() => { setOuvert(o => !o); setMsg(''); setErreur(''); }} aria-expanded={ouvert} style={stylePetitBouton(ouvert || nouveaux > 0, eleve ? '#b45309' : '#7c3aed')}>
        {eleve ? `📥 Modèles de mon professeur${nouveaux ? ` (${nouveaux} à récupérer)` : liste.length ? ` (${liste.length})` : ''}` : `📤 Modèles pour mes classes${liste.length ? ` (${liste.length})` : ''}`}</button>
      {ouvert && <div className="gr-panneau-partage">
        {eleve && <>
          {liste.length === 0 && <p className="gr-note">Votre professeur n’a pas déposé de modèle de {nom} pour votre classe.</p>}
          {liste.map(m => <div key={m.id} className="gr-carte-modele" style={{ borderLeftColor: m.copie ? '#15803d' : '#b45309' }}>
            <div><b>{m.titre}</b> <span className="gr-note">— de {m.auteur}, déposé le {jour(m.cree_le)}</span> {m.copie && <PastilleStatut ligne={m}/>}</div>
            {m.echeance && <div className="gr-note" style={{ color: enRetard(m) && !m.rendu_le ? '#b91c1c' : undefined }}>À rendre pour le {dateHeure(m.echeance)}</div>}
            {m.niveau && <div className="gr-note"><b>Retour : {m.niveau}</b>{m.retour ? ` — ${m.retour}` : ''}</div>}
            {m.consigne && <div className="gr-note" style={{ whiteSpace: 'pre-wrap' }}>{m.consigne}</div>}
            <div className="gr-ligne-btn"><button disabled={occupe} onClick={() => prendre(m)} style={stylePetitBouton(!m.copie, m.copie ? '#15803d' : '#b45309')}>{m.copie ? 'Ouvrir ma copie' : 'Obtenir ma copie'}</button></div>
          </div>)}
          <p className="gr-note">Votre copie est à vous : vous la modifiez librement, elle est enregistrée dans votre compte et votre professeur peut la consulter. Le modèle d’origine n’est pas modifié.</p>
        </>}
        {prof && <>
          <p className="gr-note">Déposez le contenu actuel de cette fenêtre comme <b>modèle</b> : chaque élève de la classe choisie pourra en obtenir <b>sa propre copie</b> à modifier. Les copies sont des instantanés : si vous changez le modèle plus tard, déposez-en un nouveau.</p>
          <label className="gr-courbe-champ">Titre <input className="gr-in" value={titre} maxLength={60} placeholder="ex. TP titrage : feuille de mesures" onChange={ev => setTitre(ev.target.value)}/></label>
          <label className="gr-courbe-champ" style={{ display: 'block' }}>Consigne pour les élèves (facultatif)
            <textarea className="gr-in" rows={3} maxLength={600} value={consigne} onChange={ev => setConsigne(ev.target.value)} style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' }} placeholder="ex. Complétez la colonne C, puis tracez σ corrigée en fonction de V."/></label>
          <label className="gr-courbe-champ">Date limite (facultatif) <input type="datetime-local" className="gr-in" value={echeance} onChange={ev => setEcheance(ev.target.value)}/></label>
          <fieldset style={{ border: '1px solid #d5dfeb', borderRadius: 8, margin: '6px 0' }}><legend className="gr-note">Classes concernées</legend>
            {classes.length === 0 && <span className="gr-note">Aucune classe.</span>}
            {classes.map(c => <label key={c.id} style={{ display: 'inline-flex', gap: 4, marginRight: 12 }}><input type="checkbox" checked={choix.includes(c.id)} onChange={ev => setChoix(x => (ev.target.checked ? [...x, c.id] : x.filter(i => i !== c.id)))}/>{c.nom}</label>)}</fieldset>
          <div className="gr-ligne-btn"><button disabled={occupe || !choix.length} onClick={deposer} style={stylePetitBouton(true, '#7c3aed')}>📤 Déposer comme modèle</button></div>
          {liste.length > 0 && <>
            <div className="gr-titre-bloc">Modèles déjà déposés</div>
            {liste.map(m => <div key={m.id} className="gr-carte-modele">
              <div><b>{m.titre}</b> <span className="gr-note">— {m.classe_nom}, le {jour(m.cree_le)} · {m.copies} copie{m.copies > 1 ? 's' : ''} prise{m.copies > 1 ? 's' : ''}, {m.rendus} rendue{m.rendus > 1 ? 's' : ''}, sur {m.eleves} élève{m.eleves > 1 ? 's' : ''}{m.echeance ? ` · à rendre pour le ${dateHeure(m.echeance)}` : ''}</span></div>
              <div className="gr-ligne-btn">
                <button onClick={() => setSuivi(x => (x === m.id ? null : m.id))} aria-expanded={suivi === m.id} style={stylePetitBouton(suivi === m.id, '#7c3aed')}>📊 Suivi des élèves</button>
                <label className="gr-note">Date limite <input type="datetime-local" className="gr-in" defaultValue={versChampDate(m.echeance)} onBlur={ev => { const v = depuisChampDate(ev.target.value); if (v !== (m.echeance ? new Date(m.echeance).toISOString() : null)) action(async () => { await API.devoirEcheance(m.id, v); await charger(); }); }}/></label>
                <button onClick={() => { setDup(x => (x === m.id ? null : m.id)); setDupChoix([]); setDupEch(versChampDate(m.echeance)); }} aria-expanded={dup === m.id} style={stylePetitBouton(dup === m.id, '#0f766e')} title="Déposer le même devoir dans d’autres de vos classes">⧉ Dupliquer vers d’autres classes</button>
                <button disabled={occupe} onClick={() => { if (window.confirm('Retirer ce devoir ? Les copies déjà prises par les élèves restent à eux (mais vous ne verrez plus le suivi).')) action(async () => { await API.retirerModele(m.id); await charger(); }); }} style={stylePetitBouton(false, '#b91c1c')}>🗑 Retirer</button></div>
              {dup === m.id && <div className="gr-panneau-partage" data-dupliquer="1">
                {classes.filter(c => c.id !== m.classe_id).length === 0 && <span className="gr-note">Vous n’avez pas d’autre classe.</span>}
                <div>{classes.filter(c => c.id !== m.classe_id).map(c => <label key={c.id} style={{ display: 'inline-flex', gap: 4, marginRight: 12 }}><input type="checkbox" checked={dupChoix.includes(c.id)} onChange={ev => setDupChoix(x => (ev.target.checked ? [...x, c.id] : x.filter(i => i !== c.id)))}/>{c.nom}</label>)}</div>
                <div className="gr-ligne-btn">
                  <label className="gr-courbe-champ">Date limite (facultatif) <input type="datetime-local" className="gr-in" value={dupEch} onChange={ev => setDupEch(ev.target.value)}/></label>
                  <button disabled={occupe || !dupChoix.length} onClick={() => dupliquer(m)} style={stylePetitBouton(true, '#0f766e')}>⧉ Dupliquer</button>
                </div>
                <p className="gr-note">Le document et la consigne sont copiés tels qu’ils étaient déposés ; les élèves de ces classes obtiennent leur propre copie, et le suivi se fait classe par classe.</p>
              </div>}
              {suivi === m.id && <SuiviDevoir modele={m} outil={outil} surChangement={charger}/>}
            </div>)}
          </>}
        </>}
        {msg && <div className="gr-statut" role="status">✔ {msg}</div>}
        {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
      </div>}
    </div>
  );
}
