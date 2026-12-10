import { useMemo, useState } from "react";
import * as CR from "../compteRendu";
import { enTexteBrut } from "./texteDoc";
import { Pic } from "../Pictos";

// ═════════════════════════════════════════════════════════════════
//  PLAN DU COMPTE RENDU, modifiable par l'élève : renommer une partie, la monter / descendre (avec son texte, ses figures
//  et ses sous-parties), la passer en sous-partie (ou l'inverse), ajouter une partie ou une sous-partie, supprimer un titre.
//  Aucune de ces actions n'efface de texte ni de figure (compteRendu.js) : supprimer un titre rattache son contenu à la partie du dessus.
//  Utilisé dans le volet « Mon compte rendu » (tableur, grapheur) et dans le panneau « Plan » du Texte.
//  Une partie imposée par le professeur (v: 1, menu « Modèle ») ne se renomme pas et ne se supprime pas côté élève ; elle peut être déplacée.
// ═════════════════════════════════════════════════════════════════

export default function PlanCompteRendu({ etat, setEtat, lecture = false, eleve = false }) {
  const titres = useMemo(() => (etat && etat.ordre ? etat.ordre.filter(id => CR.estTitre(etat.b[id])) : []), [etat]);
  const nums = useMemo(() => CR.numeros(etat), [etat]);
  const [sel, setSel] = useState(null), [renomme, setRenomme] = useState(null), [ajout, setAjout] = useState(null);
  const [confirme, setConfirme] = useState(null), [annulable, setAnnulable] = useState(null);
  if (!etat) return null;
  const nom = id => enTexteBrut(etat.b[id].h).trim() || 'Partie sans titre';
  const fermerTout = () => { setRenomme(null); setAjout(null); setConfirme(null); };
  const choisir = id => { fermerTout(); setSel(s => (s === id ? null : id)); };
  const agir = f => { setAnnulable(null); setEtat(doc => f(doc)); };
  const valider = (e, id) => { e.preventDefault(); const t = renomme.texte; if (t.trim()) agir(doc => CR.renommerPartie(doc, id, t)); setRenomme(null); };
  const ajouter = e => {
    e.preventDefault();
    const { mode, id, texte } = ajout, f = mode === 'sous' ? CR.ajouterSousPartie : mode === 'fin' ? null : CR.ajouterPartieApres;
    const r = f ? f(etat, id, texte) : CR.ajouterPartie(etat, texte);
    if (!r.ids.length) return;
    agir(doc => (f ? f(doc, id, texte, r.ids) : CR.ajouterPartie(doc, texte, r.ids)).doc);
    setAjout(null); setSel(r.ids[0]);
  };
  const supprimer = id => {
    const i = etat.ordre.indexOf(id), avant = i > 0 ? etat.ordre[i - 1] : null, bloc = etat.b[id], titre = nom(id);
    agir(doc => CR.supprimerTitre(doc, id)); setConfirme(null); setSel(null);
    setAnnulable({ titre, remettre: () => setEtat(doc => {
      if (doc.b[id]) return doc;
      const ordre = [...doc.ordre], k = avant ? ordre.indexOf(avant) + 1 : 0;
      ordre.splice(k, 0, id);
      return { ...doc, ordre, b: { ...doc.b, [id]: bloc } };
    }) });
  };
  const demanderSuppression = id => (CR.partieRemplie(etat, id) ? setConfirme(id) : supprimer(id));
  const ajoutForm = (placeholder) => <form className="pl-form" onSubmit={ajouter} data-pl-ajout-form>
    <input autoFocus value={ajout.texte} onChange={e => setAjout(a => ({ ...a, texte: e.target.value }))} placeholder={placeholder} aria-label={placeholder} maxLength={120}
      onKeyDown={e => { if (e.key === 'Escape') setAjout(null); }}/>
    <button type="submit" className="pl-ok" disabled={!ajout.texte.trim()}>Ajouter</button>
    <button type="button" className="pl-lien" onClick={() => setAjout(null)}>Annuler</button>
  </form>;

  return <div className="pl-plan" data-pl-plan>
    <style>{CSS}</style>
    {annulable && <div className="pl-annul" role="status" data-pl-annul>
      <span>Titre « {annulable.titre} » supprimé (son contenu est gardé).</span>
      <button type="button" onClick={() => { annulable.remettre(); setAnnulable(null); }} data-pl-annuler>Annuler</button>
    </div>}
    {!titres.length && <p className="pl-note">Ce document n’a pas encore de titre. Ajoute une première partie : elle apparaîtra ici.</p>}
    <ol className="pl-liste">
      {titres.map((id, k) => {
        const bl = etat.b[id], sous = bl.t === 'h3', verrou = eleve && !!bl.v, ouvert = sel === id && !lecture;
        const haut = CR.peutDeplacer(etat, id, -1), bas = CR.peutDeplacer(etat, id, +1);
        return <li key={id} className={'pl-item' + (sous ? ' pl-sous' : '') + (ouvert ? ' pl-sel' : '')} data-pl-titre={id} data-pl-rang={k}>
          {renomme && renomme.id === id
            ? <form className="pl-form" onSubmit={e => valider(e, id)}>
                <span className="pl-num">{nums[id]}</span>
                <input autoFocus value={renomme.texte} onChange={e => setRenomme({ id, texte: e.target.value })} aria-label="Nouveau titre" maxLength={120} data-pl-renommer-champ
                  onKeyDown={e => { if (e.key === 'Escape') setRenomme(null); }}/>
                <button type="submit" className="pl-ok" disabled={!renomme.texte.trim()}>OK</button>
              </form>
            : <button type="button" className="pl-ligne" onClick={() => choisir(id)} aria-expanded={ouvert} disabled={lecture} data-pl-choisir>
                <span className="pl-num">{nums[id]}</span><span className="pl-nom">{nom(id)}</span>{verrou && <span className="pl-cadenas" title="Partie imposée par ton professeur"><Pic n="lock"/></span>}
              </button>}
          {ouvert && !(renomme && renomme.id === id) && <div className="pl-actions" role="group" aria-label={`Modifier « ${nom(id)} »`}>
            <button type="button" onClick={() => agir(doc => CR.deplacerPartie(doc, id, -1))} disabled={!haut} title="Monter (avec son texte, ses figures et ses sous-parties)" data-pl-monter><span aria-hidden="true">↑</span> Monter</button>
            <button type="button" onClick={() => agir(doc => CR.deplacerPartie(doc, id, +1))} disabled={!bas} title="Descendre (avec son texte, ses figures et ses sous-parties)" data-pl-descendre><span aria-hidden="true">↓</span> Descendre</button>
            {!verrou && <button type="button" onClick={() => { setAjout(null); setConfirme(null); setRenomme({ id, texte: nom(id) }); }} data-pl-renommer><Pic n="pencil"/>Renommer</button>}
            {!verrou && (bl.t === 'h2' || bl.t === 'h3') && <button type="button" onClick={() => agir(doc => CR.changerNiveau(doc, id))} title={sous ? 'Devient une partie' : 'Devient une sous-partie de la partie du dessus'} data-pl-niveau>
              <span aria-hidden="true">{sous ? '←' : '→'}</span> {sous ? 'En partie' : 'En sous-partie'}</button>}
            {!sous && <button type="button" onClick={() => { setConfirme(null); setAjout({ mode: 'sous', id, texte: '' }); }} data-pl-plus-sous><Pic n="plus"/>Sous-partie</button>}
            <button type="button" onClick={() => { setConfirme(null); setAjout({ mode: 'apres', id, texte: '' }); }} data-pl-plus-partie><Pic n="plus"/>Partie après</button>
            {!verrou && <button type="button" className="pl-rouge" onClick={() => demanderSuppression(id)} data-pl-supprimer>Supprimer le titre</button>}
          </div>}
          {ouvert && ajout && ajout.id === id && ajoutForm(ajout.mode === 'sous' ? `Titre de la sous-partie (dans « ${nom(id)} »)` : 'Titre de la nouvelle partie')}
          {ouvert && confirme === id && <div className="pl-confirme" role="alertdialog" aria-label="Confirmer la suppression du titre" data-pl-confirme>
            <span>Seul le titre disparaît : son texte, ses figures et ses sous-parties sont gardés et rejoignent {CR.titreAuDessus(etat, id) ? `« ${CR.titreAuDessus(etat, id)} »` : 'le début du document'}.</span>
            <span className="pl-boutons"><button type="button" className="pl-rouge-plein" onClick={() => supprimer(id)} data-pl-confirmer>Supprimer le titre</button>
              <button type="button" className="pl-lien" onClick={() => setConfirme(null)}>Garder</button></span>
          </div>}
        </li>;
      })}
    </ol>
    {!lecture && (ajout && ajout.mode === 'fin'
      ? ajoutForm('Titre de la nouvelle partie (à la fin)')
      : <button type="button" className="pl-lien pl-fin" onClick={() => { fermerTout(); setSel(null); setAjout({ mode: 'fin', id: null, texte: '' }); }} data-pl-plus-fin><Pic n="plus"/>Nouvelle partie à la fin</button>)}
  </div>;
}

const CSS = `
  .pl-plan { display: flex; flex-direction: column; gap: 6px; font: 14px/1.4 Inter, system-ui, sans-serif; color: #0c1a2e; text-align: left; }
  .pl-note { margin: 0; color: #64748b; font-size: 13px; }
  .pl-liste { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 3px; }
  .pl-item { border-radius: 10px; }
  .pl-sous { margin-left: 22px; }
  .pl-sel { background: #f3f8fe; box-shadow: inset 0 0 0 1px #b8d3f1; padding-bottom: 6px; }
  .pl-ligne { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: transparent; text-align: left; padding: 7px 10px; border-radius: 10px; font: 700 14px Outfit, Inter, sans-serif; color: #0c1a2e; cursor: pointer; min-height: 38px; }
  .pl-sous .pl-ligne { font-weight: 600; font-size: 13.5px; }
  .pl-ligne:disabled { cursor: default; }
  @media (hover: hover) { .pl-ligne:not(:disabled):hover { background: #eef4fb; } .pl-actions button:not(:disabled):hover { background: #eef4fb; } }
  .pl-num { flex: none; min-width: 26px; font: 800 12.5px Inter, sans-serif; color: #0b4f94; }
  .pl-nom { flex: 1; overflow-wrap: anywhere; }
  .pl-cadenas { color: #94a3b8; flex: none; }
  .pl-actions { display: flex; flex-wrap: wrap; gap: 5px; padding: 2px 8px 2px 10px; }
  .pl-actions button { display: inline-flex; align-items: center; gap: 3px; border: 1px solid #d5dfeb; background: #fff; border-radius: 9px; padding: 5px 9px; font: 700 12.5px Inter, sans-serif; color: #0c1a2e; cursor: pointer; min-height: 34px; }
  .pl-actions button:disabled { opacity: .4; cursor: default; }
  .pl-actions .pl-rouge { color: #b91c1c; border-color: #f3c4c4; }
  .pl-form { display: flex; gap: 6px; align-items: center; padding: 4px 8px; flex-wrap: wrap; }
  .pl-form input { flex: 1; min-width: 140px; border: 1px solid #b8d3f1; border-radius: 9px; padding: 7px 9px; font: 14px Inter, sans-serif; color: #0c1a2e; }
  .pl-ok { border: 0; background: #0b4f94; color: #fff; border-radius: 9px; padding: 7px 12px; font: 800 13px Inter, sans-serif; cursor: pointer; min-height: 34px; }
  .pl-ok:disabled { opacity: .5; cursor: default; }
  .pl-lien { border: 0; background: transparent; color: #0b4f94; font: 700 13px Inter, sans-serif; cursor: pointer; padding: 6px 4px; display: inline-flex; align-items: center; gap: 2px; }
  .pl-fin { align-self: flex-start; }
  .pl-confirme { margin: 4px 8px 2px 10px; padding: 8px 10px; border-radius: 10px; background: #fff7ed; border: 1px solid #fed7aa; font-size: 13px; display: flex; flex-direction: column; gap: 6px; }
  .pl-boutons { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .pl-rouge-plein { border: 0; background: #b91c1c; color: #fff; border-radius: 9px; padding: 6px 11px; font: 800 13px Inter, sans-serif; cursor: pointer; min-height: 34px; }
  .pl-annul { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 7px 10px; border-radius: 10px; background: #0c1a2e; color: #fff; font-size: 13px; }
  .pl-annul button { border: 0; background: rgba(255,255,255,.16); color: #fff; border-radius: 8px; padding: 4px 10px; font: 800 12.5px Inter, sans-serif; cursor: pointer; }
`;
