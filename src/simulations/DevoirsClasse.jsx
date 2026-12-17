import { useState, useEffect, useCallback, useRef, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import { API, COURS, MODES } from "../grapheurClasse";
import { avertissementsRendu } from "../controleRendu";
import { CONVENTIONS_RELECTURE } from "../relectureScientifique";
import { useSession, estEleve } from "../serveur";
import { etatDevoirEleve } from "../devoirsClasse";
import { stylePetitBouton } from "../commun";
import { useCarnet, nomAffiche } from "../carnetEleves";
import { statutDevoir, LIBELLE_STATUT, COULEUR_STATUT, enRetard, dateHeure, resumeSuivi, actifMaintenant, filtrerSuivi, FILTRES_SUIVI, copieVoisine } from "../devoirsClasse";
import "./Grapheur.css";
import { Emo, Pic } from "../Pictos";
import { NavigationTP } from "./CompteRenduAide";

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
    <div className="gr-devoir-ligne"><b><Pic n="pencil"/> Devoir : {meta.titre}</b> <PastilleStatut ligne={ligne}/>{d.echeance && <span className="gr-note">À rendre pour le {dateHeure(d.echeance)}</span>}</div>
    {d.consigne && <div className="gr-note" style={{ whiteSpace: 'pre-wrap' }}>{d.consigne}</div>}
    {(d.retour || d.niveau) && <div className="gr-devoir-retour" role="status">
      <b>Retour de votre professeur{d.niveau ? ` : ${d.niveau}` : ''}</b>{d.retour_le ? <span className="gr-note"> ({dateHeure(d.retour_le)})</span> : null}
      {d.retour && <div style={{ whiteSpace: 'pre-wrap' }}>{d.retour}</div>}
      {st === 'renvoye' && <div><b>Votre copie vous est renvoyée pour correction :</b> modifiez-la puis rendez-la de nouveau.</div>}
    </div>}
    {d.remarques && d.remarques.length > 0 && <div className="gr-devoir-retour" role="status"><b><Pic n="chat"/> Remarques de votre professeur sur votre copie ({d.remarques.length})</b><ListeRemarques remarques={d.remarques}/></div>}
    <div className="gr-ligne-btn">
      {d.rendu_le
        ? <>
          <span className="gr-note"><Pic n="ok"/> Rendu le {dateHeure(d.rendu_le)} : la copie est en lecture seule.</span>
          {!repondu && <button disabled={occupe} onClick={() => agir(false)} style={stylePetitBouton(false, '#475569')}><Pic n="undo"/> Annuler le rendu et modifier</button>}
        </>
        : <button disabled={occupe || !pret} onClick={() => { if (window.confirm('Rendre cette copie ? Elle sera en lecture seule (vous pourrez annuler le rendu tant que votre professeur n’a pas répondu).')) agir(true); }} style={stylePetitBouton(true, '#15803d')}>{pret ? <><Pic n="upload"/>Rendre ma copie</> : 'Enregistrement en cours…'}</button>}
    </div>
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
  </div>;
}

// Élève : fenêtre « Avant de rendre » posée par-dessus la feuille (elle ne pousse plus rien vers le bas). Échap ou « Je corrige d’abord » la ferment sans rendre.
function FenetreAvantRendre({ avert, occupe, rendre, annuler }) {
  const ref = useRef(null);
  useEffect(() => {
    const avant = document.activeElement, racine = ref.current;
    const b = racine && racine.querySelector('[data-rendre-annule]'); if (b) b.focus();
    return () => { try { if (avant && avant.isConnected && avant.focus) avant.focus(); } catch { /* rien */ } };
  }, []);
  const touche = ev => {
    if (ev.key === 'Escape') { ev.stopPropagation(); annuler(); return; }
    if (ev.key !== 'Tab') return;
    const liste = [...ref.current.querySelectorAll('button:not(:disabled)')]; if (!liste.length) return;
    const premier = liste[0], dernier = liste[liste.length - 1];
    if (ev.shiftKey && document.activeElement === premier) { ev.preventDefault(); dernier.focus(); }
    else if (!ev.shiftKey && document.activeElement === dernier) { ev.preventDefault(); premier.focus(); }
  };
  const normaux = avert.filter(a => !a.science), science = avert.filter(a => a.science);
  return createPortal(<div className="gr-controle-fond" data-controle-fond>
    <div className="gr-controle-rendu" role="alertdialog" aria-modal="true" aria-label="Avant de rendre le TP" data-controle-rendu ref={ref} onKeyDown={touche}>
      <div className="gr-controle-corps">
        {avert.length === 0
          ? <div><b><Pic n="ok"/> Tout semble en ordre.</b> Rendre le TP ? Vos copies passeront en lecture seule (vous pourrez annuler le rendu tant que votre professeur n’a pas répondu).</div>
          : <div>
            {normaux.length > 0 && <><b><Pic n="warn"/> Avant de rendre, vérifiez :</b><ul>{normaux.map(a => <li key={a.cle} data-avertissement={a.cle}>{a.texte}</li>)}</ul></>}
            {science.length > 0 && <><b><Pic n="warn"/> Relecture scientifique de votre compte rendu :</b><ul>{science.map(a => <li key={a.cle} data-avertissement={a.cle}>{a.texte}</li>)}</ul>
              <span className="gr-note">{CONVENTIONS_RELECTURE} Dans le compte rendu, « Affichage › Relecture scientifique » montre où se trouve chaque point.</span></>}
          </div>}
      </div>
      <div className="gr-ligne-btn">
        <button type="button" disabled={occupe} onClick={rendre} style={stylePetitBouton(avert.length === 0, avert.length ? '#b45309' : '#15803d')} data-rendre-confirme>{avert.length ? 'Rendre quand même' : 'Oui, rendre le TP'}</button>
        <button type="button" onClick={annuler} style={stylePetitBouton(avert.length > 0, '#0b4f94')} data-rendre-annule>{avert.length ? 'Je corrige d’abord' : 'Pas encore'}</button>
      </div>
    </div>
  </div>, document.body);
}

// Élève : bandeau d'un document d'un devoir de « Ma classe » (supabase/43-classe-devoirs.sql). meta.cours : consigne, date limite, rendu, retour, remarques.
// Le rendu concerne tout le devoir (tous ses documents) ; il fige les copies, pas le document commun.
const ETAT_COURS = { afaire: ['À faire', '#b45309'], renvoye: ['Renvoyé pour correction', '#b91c1c'], rendu: ['Rendu', '#15803d'], corrige: ['Corrigé', '#0f766e'] };
export function BandeauCours({ meta, statut }) {
  const c = meta.cours, eleve = estEleve(useSession());
  const [occupe, setOccupe] = useState(false), [erreur, setErreur] = useState(''), [fait, setFait] = useState(null);
  const rendu = fait && fait.base === (c.rendu_le || null) ? (fait.v ? 'en cours' : null) : c.rendu_le;   // l'action est affichée tout de suite ; dès que le serveur répond autre chose, il prend le relais
  const ligne = { rendu_le: rendu, retour_le: c.retour_le, echeance: c.echeance };
  const st = etatDevoirEleve(ligne), [libelle, couleur] = ETAT_COURS[st], retard = enRetard(ligne) && st !== 'corrige';
  const repondu = c.retour_le && c.rendu_le && new Date(c.retour_le) >= new Date(c.rendu_le);
  const agir = async v => { setErreur(''); setOccupe(true); try { await COURS.rendre(c.devoir, v); setFait({ base: c.rendu_le || null, v }); } catch (e) { setErreur(e.message || 'Action impossible pour le moment.'); } setOccupe(false); };
  // Avant de rendre : on regarde le compte rendu (figures, texte, données modifiées) et on prévient l'élève, sans l'empêcher de rendre
  const [controle, setControle] = useState(null);   // null | 'cours' (vérification) | { avert: [...] }
  const preparerRendu = async () => {
    setErreur(''); setControle('cours');
    try {
      const liste = await COURS.mesDevoirs();
      const dv = (Array.isArray(liste) ? liste : []).find(x => x.id === c.devoir);
      // un TP peut avoir plusieurs documents texte (copie individuelle ou document commun) : on les regarde tous
      const crs = [];
      for (const x of dv ? (dv.docs || []).filter(y => y.outil === 'texte' && y.mode !== 'lecture') : []) {
        const esp = x.copie || (x.mode === 'commun' ? (await COURS.ouvrir(x.id).catch(() => null))?.espace : null);   // un document commun n'a pas de « copie » : on retrouve son espace
        if (esp) crs.push(esp);
      }
      if (!crs.length) { setControle(null); if (window.confirm('Rendre ce TP ? Toutes vos copies seront en lecture seule (vous pourrez annuler le rendu tant que votre professeur n’a pas répondu).')) agir(true); return; }
      const lus = await Promise.all(crs.map(esp => API.lire(esp)));
      const fusion = { ordre: [], b: {} };   // les documents texte du TP sont contrôlés comme un seul compte rendu
      lus.forEach((l, k) => { const e = l && l.etat; if (!e || !Array.isArray(e.ordre)) return; for (const id of e.ordre) if (e.b && e.b[id]) { fusion.ordre.push(`${k}:${id}`); fusion.b[`${k}:${id}`] = e.b[id]; } });
      const maj = {};
      for (const o of ['tableur']) for (const d of ((await API.documents(o).catch(() => [])) || [])) maj[d.id] = { maj: Date.parse(d.maj), titre: d.titre };
      setControle({ avert: avertissementsRendu(fusion, maj) });
    } catch { setControle(null); if (window.confirm('Rendre ce TP ? Toutes vos copies seront en lecture seule (vous pourrez annuler le rendu tant que votre professeur n’a pas répondu).')) agir(true); }
  };
  const mode = MODES[c.mode];
  // Bandeau repliable (une seule ligne : titre, état, date, « Rendre ») pour laisser la place au document ; ouvert / fermé mémorisé par TP
  const cleRepli = `tp-bandeau-ouvert-${c.devoir}`;
  const [ouvert, setOuvertB] = useState(() => { try { return window.localStorage.getItem(cleRepli) === '1'; } catch { return false; } });
  const basculer = () => setOuvertB(o => { try { if (o) window.localStorage.removeItem(cleRepli); else window.localStorage.setItem(cleRepli, '1'); } catch { /* sans mémorisation */ } return !o; });
  const aDetails = !!(c.consigne || eleve || (c.mode === 'copie' && c.groupe && c.groupe.length) || mode);
  // Retour du professeur : une ligne (« Retour : B · 4 remarques »), le détail s'ouvre à la demande
  const [retourOuvert, setRetourOuvert] = useState(false);
  const nbRem = c.remarques ? c.remarques.length : 0, aRetour = !!(c.retour || c.niveau || nbRem);
  const resumeRetour = (c.niveau ? `Retour : ${c.niveau}` : 'Retour du professeur') + (nbRem ? ` · ${nbRem} remarque${nbRem > 1 ? 's' : ''}` : '');
  return <div className="gr-devoir" data-cours-eleve="1" role="region" aria-label="TP">
    <div className="gr-devoir-ligne"><b><Pic n="pencil"/> {/^TP\b/i.test(c.titre) ? '' : 'TP : '}{c.titre}</b> <span className="gr-etat-devoir" style={{ borderColor: couleur, color: couleur }}>{libelle}{retard ? ' · en retard' : ''}</span>
      {c.echeance && <span className="gr-note">À rendre pour le {dateHeure(c.echeance)}</span>}
      {aRetour && <button type="button" className="gr-devoir-retour-bt" onClick={() => setRetourOuvert(o => !o)} aria-expanded={retourOuvert} data-retour-repli title={retourOuvert ? 'Masquer le retour de votre professeur' : 'Voir le retour de votre professeur'}><Pic n="chat"/>{resumeRetour} {retourOuvert ? '▴' : '▾'}</button>}
      <span className="gr-devoir-actions">
        {eleve && !rendu && <button disabled={occupe || statut !== 'ok' || !!controle} onClick={preparerRendu} data-rendre-tp style={stylePetitBouton(true, '#15803d')} title="Quand tu as terminé, rends ton TP à ton professeur.">{statut !== 'ok' ? 'Enregistrement en cours…' : controle === 'cours' ? 'Vérification…' : <><Pic n="upload"/>Rendre mon TP</>}</button>}
        {aDetails && <button type="button" className="gr-devoir-repli" onClick={basculer} aria-expanded={ouvert} data-bandeau-repli>{ouvert ? 'Masquer la consigne ▴' : 'Consigne et détails ▾'}</button>}
      </span></div>
    {ouvert && <>
      {c.consigne && <div className="gr-note gr-devoir-consigne" tabIndex={0} role="region" aria-label="Consigne du TP" style={{ whiteSpace: 'pre-wrap' }}>{c.consigne}</div>}
      {eleve && <NavigationTP meta={meta}/>}
      {c.mode === 'copie' && c.groupe && c.groupe.length > 0 && <div className="gr-note" data-groupe-eleve="1"><Pic n="users"/> Vous travaillez en groupe avec : <b>{c.groupe.join(', ')}</b>. La copie, le rendu et le retour sont communs.</div>}
      {c.mode === 'commun' && <div className="gr-note"><Pic n="users"/> Document commun : tous les élèves concernés le modifient ensemble.</div>}
    </>}
    {aRetour && retourOuvert && <div className="gr-devoir-retour-detail" data-retour-detail tabIndex={0} role="region" aria-label="Retour de votre professeur">
      {(c.retour || c.niveau) && <div className="gr-devoir-retour" role="status">
        <b>Retour de votre professeur{c.niveau ? ` : ${c.niveau}` : ''}</b>{c.retour_le ? <span className="gr-note"> ({dateHeure(c.retour_le)})</span> : null}
        {c.retour && <div style={{ whiteSpace: 'pre-wrap' }}>{c.retour}</div>}
        {st === 'renvoye' && <div><b>Le TP vous est renvoyé pour correction :</b> modifiez vos documents puis rendez-le de nouveau.</div>}
      </div>}
      {nbRem > 0 && <div className="gr-devoir-retour" role="status"><b><Pic n="chat"/> Remarques de votre professeur sur votre copie ({nbRem})</b><ListeRemarques remarques={c.remarques}/></div>}
    </div>}
    {eleve && rendu && <div className="gr-ligne-btn">
      <span className="gr-note"><Pic n="ok"/> TP rendu{c.rendu_le ? ` le ${dateHeure(c.rendu_le)}` : ''} : vos copies sont en lecture seule.</span>
      {!repondu && <button disabled={occupe} onClick={() => agir(false)} style={stylePetitBouton(false, '#475569')}><Pic n="undo"/> Annuler le rendu et modifier</button>}
    </div>}
    {eleve && !rendu && controle && controle !== 'cours' && <FenetreAvantRendre avert={controle.avert} occupe={occupe} rendre={() => { setControle(null); agir(true); }} annuler={() => setControle(null)}/>}
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
  </div>;
}
// Élève : document que le professeur propose « en lecture seule » (toujours la dernière version)
export function BandeauLecture({ meta }) {
  return <div className="gr-devoir" data-lecture-seule="1" role="region" aria-label="Document en lecture seule">
    <div className="gr-devoir-ligne"><b><Pic n="eye"/> {meta.titre}</b> <span className="gr-etat-devoir" style={{ borderColor: '#475569', color: '#475569' }}>Lecture seule</span></div>
    <div className="gr-note">Document proposé par {meta.proprietaire} : vous pouvez le lire, pas le modifier. Il se met à jour tout seul si votre professeur le change.</div>
  </div>;
}
// Enveloppe commune des trois outils : bandeaux (ancien devoir, devoir de « Ma classe », lecture seule) + contenu figé quand il doit l'être
// lectureCopiable : l'outil gère lui-même la lecture seule (texte sélectionnable, tout le reste figé) : le contenu n'est alors pas rendu inerte pour un document en lecture seule
export function CadreDevoir({ meta, statut, outil, children, lectureCopiable = false }) {
  const c = meta ? meta.cours : null, lecture = !!(meta && meta.lecture_seule), idDoc = meta ? meta.id : null;
  const fige = !!(meta && meta.devoir && meta.devoir.rendu_le) || (lecture && !lectureCopiable) || !!(c && c.mode === 'copie' && c.rendu_le);
  // un document en lecture seule n'est pas « mon dernier document » : au prochain passage l'outil rouvre le mien
  useEffect(() => { if (lecture && idDoc && outil) { try { if (window.localStorage.getItem(`doc-courant-${outil}-v1`) === idDoc) window.localStorage.removeItem(`doc-courant-${outil}-v1`); } catch { /* stockage indisponible */ } } }, [lecture, idDoc, outil]);
  return <><BandeauDevoir meta={meta} statut={statut}/>{c && <BandeauCours meta={meta} statut={statut}/>}{lecture && <BandeauLecture meta={meta}/>}<div inert={fige}>{children}</div></>;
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
    <div className="gr-devoir-ligne"><b><Pic n="pencil"/> Devoir</b> <PastilleStatut ligne={ligne}/>{devoir.rendu_le && <span className="gr-note">rendu le {dateHeure(devoir.rendu_le)}</span>}{devoir.echeance && <span className="gr-note">date limite : {dateHeure(devoir.echeance)}</span>}</div>
    <label className="gr-courbe-champ" style={{ display: 'block' }}>Commentaire pour l’élève
      <textarea className="gr-in" rows={3} maxLength={1000} value={retour} onChange={ev => setRetour(ev.target.value)} style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' }}/></label>
    <div className="gr-remarque-saisie" data-remarque-saisie="1">
      <b><Pic n="chat"/> Remarques sur la copie</b>
      <ListeRemarques remarques={devoir.remarques} retirer={retirerRemarque}/>
      <div className="gr-ligne-btn">
        <input className="gr-in" aria-label="Où ? (cellule, question, paragraphe…)" value={ancre} maxLength={40} onChange={ev => setAncre(ev.target.value)} placeholder="Où ? ex. B3, question 2" style={{ width: '11em' }}/>
        <input className="gr-in" aria-label="Remarque" value={rem} maxLength={300} onChange={ev => setRem(ev.target.value)} onKeyDown={ev => { if (ev.key === 'Enter') ajouterRemarque(); }} placeholder="Votre remarque pour l’élève" style={{ flex: '1 1 14em' }}/>
        <button disabled={occupe || !rem.trim()} onClick={ajouterRemarque} style={stylePetitBouton(true, '#6366f1')}>+ Ajouter</button>
      </div>
    </div>
    <div className="gr-ligne-btn">
      <label className="gr-courbe-champ">Niveau / note <input className="gr-in" value={niveau} maxLength={20} onChange={ev => setNiveau(ev.target.value)} placeholder="ex. B, 14/20" style={{ width: '8em' }}/></label>
      <button disabled={occupe} onClick={() => envoyer(false)} style={stylePetitBouton(true, '#15803d')}><Pic n="ok"/> Enregistrer le retour</button>
      <button disabled={occupe} onClick={() => envoyer(true)} style={stylePetitBouton(false, '#b45309')} title="La copie est rouverte à l’élève, avec votre commentaire"><Pic n="undo"/> Renvoyer pour correction</button>
    </div>
    {msg && <div className="gr-statut" role="status"><Pic n="ok"/> {msg}</div>}
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
  </div>;
}

// Professeur : tableau de suivi d'un devoir (une ligne par élève de la classe) ; « Ouvrir » affiche la copie sous le tableau
export function SuiviDevoir({ modele, outil, surChangement }) {
  const carnetS = useCarnet();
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
      <button onClick={() => { charger(); surChangement && surChangement(); }} style={{ ...stylePetitBouton(false, '#475569'), marginLeft: 8 }}><Pic n="refresh"/> Actualiser</button>
      <label className="gr-note" style={{ marginLeft: 8 }}><input type="checkbox" checked={direct} onChange={ev => setDirect(ev.target.checked)}/> suivi en direct (toutes les 10 s)</label>
      <select value={filtre} onChange={ev => setFiltre(ev.target.value)} className="gr-select" aria-label="Filtrer les élèves" style={{ marginLeft: 8 }}>
        {Object.entries(FILTRES_SUIVI).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
    <div className="gr-tableau-suivi" role="region" aria-label="Suivi du devoir" tabIndex={0}>
      <table>
        <thead><tr><th>Élève</th><th>État</th><th>Dernière modif.</th><th>Niveau</th><th></th></tr></thead>
        <tbody>{visibles.map(l => <tr key={l.eleve}>
          <td>{actifMaintenant(l) && <span className="gr-actif" title="Modifie sa copie en ce moment" aria-label="en train de travailler">●</span>} {nomAffiche(carnetS, l.identifiant)}</td>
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
      <button onClick={() => aller(1)} disabled={!copieVoisine(visibles, ouvert, 1)} style={stylePetitBouton(false, '#475569')}>Élève suivant <Pic n="play"/></button>
      <span className="gr-note">({FILTRES_SUIVI[filtre]})</span></div>}
    {ouverte && <Suspense fallback={<div className="gr-note">Chargement de la copie…</div>}>
      <Visionneuse key={ouverte.copie} id={ouverte.copie} identifiant={ouverte.identifiant} outil={outil} surRetour={charger}/>
    </Suspense>}
    {erreur && <div className="gr-avert" role="alert"><Pic n="warn"/> {erreur}</div>}
  </div>;
}
