import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { API } from "../grapheurClasse";
import { stylePetitBouton } from "../commun";
import { statutDevoir, LIBELLE_STATUT, COULEUR_STATUT, enRetard, dateHeure, resumeSuivi, actifMaintenant, filtrerSuivi, FILTRES_SUIVI, copieVoisine } from "../devoirsClasse";
import "./Grapheur.css";

// ====================================================
//  DEVOIRS : ce que voient l'élève et le professeur autour d'une copie (supabase/37-devoirs.sql ; états : src/devoirs.js)
//  • Élève : bandeau au-dessus de sa copie (consigne, date limite, état, retour du professeur) et bouton « Rendre ». Une copie rendue est figée (lecture seule)
//    jusqu'à ce que l'élève annule son rendu (tant que le professeur n'a pas répondu) ou que le professeur la renvoie.
//  • Professeur : tableau de suivi d'un devoir (élève par élève), et formulaire de retour (commentaire, niveau libre, « renvoyer pour correction »).
//  Hypothèse : le niveau est un texte libre de 20 caractères (« A », « 14/20 », « Acquis ») : le professeur garde son propre barème.
// ====================================================
const Visionneuse = lazy(() => import('./GrapheurEleveProf').then(m => ({ default: m.Visionneuse })));   // chargé seulement quand le professeur ouvre une copie

export function PastilleStatut({ ligne }) {
  const st = statutDevoir(ligne), retard = enRetard(ligne);
  return <span className="gr-etat-devoir" style={{ borderColor: COULEUR_STATUT[st], color: COULEUR_STATUT[st] }}>{LIBELLE_STATUT[st]}{retard && st !== 'absent' && st !== 'corrige' ? ' · en retard' : retard && st === 'corrige' ? ' · rendu en retard' : ''}</span>;
}

// Liste des remarques du professeur sur une copie (élève : lecture ; professeur : avec bouton pour retirer)
export function ListeRemarques({ remarques, retirer }) {
  if (!remarques || !remarques.length) return null;
  return <ul className="gr-remarques" data-remarques="1" aria-label="Remarques du professeur">
    {remarques.map(r => <li key={r.id}>
      {r.ancre && <b className="gr-remarque-ancre">{r.ancre}</b>}<span style={{ whiteSpace: 'pre-wrap' }}>{r.t}</span>
      {retirer && <button onClick={() => retirer(r.id)} className="gr-remarque-x" title="Retirer cette remarque" aria-label="Retirer cette remarque">×</button>}
    </li>)}
  </ul>;
}

// Élève : bandeau d'une copie de devoir. meta : réponse de grapheur_lire ; statut : état d'enregistrement de la fenêtre partagée ('ok' = tout est envoyé)
export function BandeauDevoir({ meta, statut }) {
  const d = meta && meta.devoir, [occupe, setOccupe] = useState(false), [erreur, setErreur] = useState('');
  if (!d || !meta.moi_proprio) return null;
  const ligne = { copie: meta.id, version: meta.version, rendu_le: d.rendu_le, retour_le: d.retour_le, echeance: d.echeance };
  const st = statutDevoir(ligne), pret = statut === 'ok';
  const agir = async rendre => { setErreur(''); setOccupe(true); try { await API.devoirRendre(meta.id, rendre); } catch (e) { setErreur(e.message || 'Action impossible pour le moment.'); } setOccupe(false); };
  const repondu = d.retour_le && d.rendu_le && new Date(d.retour_le) >= new Date(d.rendu_le);
  return <div className="gr-devoir" data-devoir-eleve="1" role="region" aria-label="Devoir">
    <div className="gr-devoir-ligne"><b>📝 Devoir : {meta.titre}</b> <PastilleStatut ligne={ligne}/>{d.echeance && <span className="gr-note">À rendre pour le {dateHeure(d.echeance)}</span>}</div>
    {d.consigne && <div className="gr-note" style={{ whiteSpace: 'pre-wrap' }}>{d.consigne}</div>}
    {(d.retour || d.niveau) && <div className="gr-devoir-retour" role="status">
      <b>Retour de votre professeur{d.niveau ? ` : ${d.niveau}` : ''}</b>{d.retour_le ? <span className="gr-note"> ({dateHeure(d.retour_le)})</span> : null}
      {d.retour && <div style={{ whiteSpace: 'pre-wrap' }}>{d.retour}</div>}
      {st === 'renvoye' && <div><b>Votre copie vous est renvoyée pour correction :</b> modifiez-la puis rendez-la de nouveau.</div>}
    </div>}
    {d.remarques && d.remarques.length > 0 && <div className="gr-devoir-retour" role="status"><b>💬 Remarques de votre professeur sur votre copie ({d.remarques.length})</b><ListeRemarques remarques={d.remarques}/></div>}
    <div className="gr-ligne-btn">
      {d.rendu_le
        ? <>
          <span className="gr-note">✔ Rendu le {dateHeure(d.rendu_le)} : la copie est en lecture seule.</span>
          {!repondu && <button disabled={occupe} onClick={() => agir(false)} style={stylePetitBouton(false, '#475569')}>↩ Annuler le rendu et modifier</button>}
        </>
        : <button disabled={occupe || !pret} onClick={() => { if (window.confirm('Rendre cette copie ? Elle sera en lecture seule (vous pourrez annuler le rendu tant que votre professeur n’a pas répondu).')) agir(true); }} style={stylePetitBouton(true, '#15803d')}>{pret ? '📤 Rendre ma copie' : 'Enregistrement en cours…'}</button>}
    </div>
    {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
  </div>;
}

// Professeur : retour sur une copie (affiché au-dessus de la copie dans la vue professeur)
export function RetourProf({ copie, devoir, surChangement }) {
  const [ancre, setAncre] = useState(''), [rem, setRem] = useState(''), [retour, setRetour] = useState(devoir.retour || ''), [niveau, setNiveau] = useState(devoir.niveau || ''), [msg, setMsg] = useState(''), [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false);
  const ligne = { copie, version: 2, rendu_le: devoir.rendu_le, retour_le: devoir.retour_le, echeance: devoir.echeance };
  const envoyer = async renvoyer => {
    setMsg(''); setErreur(''); setOccupe(true);
    try { await API.devoirRetour(copie, retour, niveau, renvoyer); setMsg(renvoyer ? 'Copie renvoyée à l’élève pour correction.' : 'Retour enregistré : l’élève le voit sur sa copie.'); surChangement && surChangement(); }
    catch (e) { setErreur(e.message || 'Action impossible pour le moment.'); }
    setOccupe(false);
  };
  const ajouterRemarque = async () => {
    if (!rem.trim()) return;
    setMsg(''); setErreur(''); setOccupe(true);
    try { await API.remarqueAjouter(copie, ancre, rem); setRem(''); setAncre(''); setMsg('Remarque ajoutée : l’élève la voit sur sa copie.'); surChangement && surChangement(); }
    catch (e) { setErreur(e.message || 'Action impossible pour le moment.'); }
    setOccupe(false);
  };
  const retirerRemarque = async id => {
    setMsg(''); setErreur('');
    try { await API.remarqueRetirer(copie, id); surChangement && surChangement(); } catch (e) { setErreur(e.message || 'Action impossible pour le moment.'); }
  };
  return <div className="gr-devoir" data-retour-prof="1" role="region" aria-label="Retour sur la copie">
    <div className="gr-devoir-ligne"><b>📝 Devoir</b> <PastilleStatut ligne={ligne}/>{devoir.rendu_le && <span className="gr-note">rendu le {dateHeure(devoir.rendu_le)}</span>}{devoir.echeance && <span className="gr-note">date limite : {dateHeure(devoir.echeance)}</span>}</div>
    <label className="gr-courbe-champ" style={{ display: 'block' }}>Commentaire pour l’élève
      <textarea className="gr-in" rows={3} maxLength={1000} value={retour} onChange={ev => setRetour(ev.target.value)} style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' }}/></label>
    <div className="gr-remarque-saisie" data-remarque-saisie="1">
      <b>💬 Remarques sur la copie</b>
      <ListeRemarques remarques={devoir.remarques} retirer={retirerRemarque}/>
      <div className="gr-ligne-btn">
        <input className="gr-in" aria-label="Où ? (cellule, question, paragraphe…)" value={ancre} maxLength={40} onChange={ev => setAncre(ev.target.value)} placeholder="Où ? ex. B3, question 2" style={{ width: '11em' }}/>
        <input className="gr-in" aria-label="Remarque" value={rem} maxLength={300} onChange={ev => setRem(ev.target.value)} onKeyDown={ev => { if (ev.key === 'Enter') ajouterRemarque(); }} placeholder="Votre remarque pour l’élève" style={{ flex: '1 1 14em' }}/>
        <button disabled={occupe || !rem.trim()} onClick={ajouterRemarque} style={stylePetitBouton(true, '#6366f1')}>+ Ajouter</button>
      </div>
    </div>
    <div className="gr-ligne-btn">
      <label className="gr-courbe-champ">Niveau / note <input className="gr-in" value={niveau} maxLength={20} onChange={ev => setNiveau(ev.target.value)} placeholder="ex. B, 14/20" style={{ width: '8em' }}/></label>
      <button disabled={occupe} onClick={() => envoyer(false)} style={stylePetitBouton(true, '#15803d')}>✔ Enregistrer le retour</button>
      <button disabled={occupe} onClick={() => envoyer(true)} style={stylePetitBouton(false, '#b45309')} title="La copie est rouverte à l’élève, avec votre commentaire">↩ Renvoyer pour correction</button>
    </div>
    {msg && <div className="gr-statut" role="status">✔ {msg}</div>}
    {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
  </div>;
}

// Professeur : tableau de suivi d'un devoir (une ligne par élève de la classe) ; « Ouvrir » affiche la copie sous le tableau
export function SuiviDevoir({ modele, outil, surChangement }) {
  const [lignes, setLignes] = useState(undefined), [ouvert, setOuvert] = useState(null), [erreur, setErreur] = useState(''), [filtre, setFiltre] = useState('tous'), [direct, setDirect] = useState(true), [, forcer] = useState(0);
  const charger = useCallback(async () => { try { setLignes(await API.devoirSuivi(modele.id)); setErreur(''); } catch (e) { setErreur(e.message || 'Suivi indisponible.'); } }, [modele.id]);
  useEffect(() => { const t = setTimeout(charger, 0); return () => clearTimeout(t); }, [charger]);
  useEffect(() => {   // suivi en direct : le tableau se met à jour tout seul toutes les 10 s (onglet visible seulement)
    if (!direct) return undefined;
    const t = setInterval(() => { if (!document.hidden) { charger(); forcer(n => n + 1); } }, 10000);
    return () => clearInterval(t);
  }, [direct, charger]);
  if (lignes === undefined) return <div className="gr-note">{erreur || 'Chargement du suivi…'}</div>;
  const r = resumeSuivi(lignes.map(l => ({ ...l, echeance: modele.echeance })));
  const ouverte = ouvert && lignes.find(l => l.copie === ouvert), visibles = filtrerSuivi(lignes, filtre);
  const aller = sens => { const c = copieVoisine(visibles, ouvert, sens); if (c) setOuvert(c); };
  return <div className="gr-suivi-devoir" data-suivi-devoir="1">
    <div className="gr-note">{lignes.length} élève{lignes.length > 1 ? 's' : ''} : {r.rendu + r.corrige} rendu{r.rendu + r.corrige > 1 ? 's' : ''}, {r.en_cours} en cours, {r.ouvert} copie{r.ouvert > 1 ? 's' : ''} prise{r.ouvert > 1 ? 's' : ''} sans modification, {r.absent} pas commencé{r.absent > 1 ? 's' : ''}{r.renvoye ? `, ${r.renvoye} renvoyé${r.renvoye > 1 ? 's' : ''}` : ''}.
      <button onClick={() => { charger(); surChangement && surChangement(); }} style={{ ...stylePetitBouton(false, '#475569'), marginLeft: 8 }}>↻ Actualiser</button>
      <label className="gr-note" style={{ marginLeft: 8 }}><input type="checkbox" checked={direct} onChange={ev => setDirect(ev.target.checked)}/> suivi en direct (toutes les 10 s)</label>
      <select value={filtre} onChange={ev => setFiltre(ev.target.value)} className="gr-select" aria-label="Filtrer les élèves" style={{ marginLeft: 8 }}>
        {Object.entries(FILTRES_SUIVI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
    <div className="gr-tableau-suivi" role="region" aria-label="Suivi du devoir" tabIndex={0}>
      <table>
        <thead><tr><th>Élève</th><th>État</th><th>Dernière modif.</th><th>Niveau</th><th></th></tr></thead>
        <tbody>{visibles.map(l => <tr key={l.eleve}>
          <td>{actifMaintenant(l) && <span className="gr-actif" title="Modifie sa copie en ce moment" aria-label="en train de travailler">●</span>} {l.identifiant}</td>
          <td><PastilleStatut ligne={{ ...l, echeance: modele.echeance }}/></td>
          <td>{l.copie ? dateHeure(l.maj) : ''}</td>
          <td>{l.niveau || ''}</td>
          <td>{l.copie && <button onClick={() => setOuvert(o => (o === l.copie ? null : l.copie))} style={stylePetitBouton(ouvert === l.copie, '#7c3aed')}>{ouvert === l.copie ? 'Fermer' : 'Ouvrir la copie'}</button>}</td>
        </tr>)}</tbody>
      </table>
    </div>
    {ouverte && <div className="gr-ligne-btn" data-navigation-copies="1">
      <button onClick={() => aller(-1)} disabled={!copieVoisine(visibles, ouvert, -1)} style={stylePetitBouton(false, '#475569')}>◀ Élève précédent</button>
      <b>{ouverte.identifiant}</b>
      <button onClick={() => aller(1)} disabled={!copieVoisine(visibles, ouvert, 1)} style={stylePetitBouton(false, '#475569')}>Élève suivant ▶</button>
      <span className="gr-note">({FILTRES_SUIVI[filtre]})</span></div>}
    {ouverte && <Suspense fallback={<div className="gr-note">Chargement de la copie…</div>}>
      <Visionneuse key={ouverte.copie} id={ouverte.copie} identifiant={ouverte.identifiant} outil={outil} surRetour={charger}/>
    </Suspense>}
    {erreur && <div className="gr-avert" role="alert">⚠ {erreur}</div>}
  </div>;
}
