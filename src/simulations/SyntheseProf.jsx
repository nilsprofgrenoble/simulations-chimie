import { useState, useEffect, useMemo } from "react";
import { KIT } from "../commun";
import { lireDevoirs } from "../devoirsServeur";
import { catalogueDevoirs as catalogue } from "./catalogue";
import { aReprendreEnClasse } from "../reprise";
import { suiviClasse, infoEcheance, finEcheance } from "../devoirs";
import { ACCENT } from "../theme";
import { syntheseClasse, JOURS_ACTIF, JOURS_RELANCE } from "../synthese";
import { Pic } from "../Pictos";
import { Etiquette } from "./DevoirsTP";

// ═══════════════════════════════════════════════════════════════════════════
//  SYNTHÈSE (suivi professeur) : la page d'accueil de la classe choisie. Chiffres de la semaine,
//  devoirs en cours, exercices à reprendre, élèves à relancer. Hypothèses : voir ../synthese.js et ../reprise.js.
// ═══════════════════════════════════════════════════════════════════════════
const ROSE = ACCENT;
const TONS = { retard: '#b91c1c', urgent: '#b45309', ok: '#2f7a52', aucune: '#64748b' };

// tp : devoirs de TP de la classe (déjà lus par le parent) ; sansCorrection(id) : « ne plus me le rappeler » (devoir de TP qui sert de support et n'est pas corrigé) ; allerA(onglet, idTP) : ouvre un onglet, éventuellement directement sur un devoir de TP
// carteDirect : carte « Questions en direct » placée juste sous les chiffres (fournie par SuiviProf) ; pied : ce qui vient sous les cartes (ligne « Mon parcours »)
export function SyntheseProf({ classe, eleves, lignes, allerA, onApercu, tp = [], sansCorrection, carteDirect = null, pied = null }) {
  const [dev, setDev] = useState(null);
  useEffect(() => {
    let vivant = true;
    lireDevoirs(classe.id, 40).then(r => { if (vivant) setDev(r); });
    return () => { vivant = false; };
  }, [classe.id]);
  const items = useMemo(() => catalogue(), []);
  const S = useMemo(() => syntheseClasse(eleves, lignes), [eleves, lignes]);
  const R = useMemo(() => aReprendreEnClasse(eleves, lignes, items, JOURS_ACTIF, new Date(), 3), [eleves, lignes, items]);
  const devoirs = useMemo(() => {
    const sim = dev?.dispo ? dev.liste.map(d => {
      const s = suiviClasse(d, eleves, lignes), complet = s.effectif > 0 && s.termines === s.effectif;
      return { nature: 'sim', d, s, complet, e: infoEcheance(d.echeance, new Date(), complet), fin: d.echeance ? (finEcheance(d.echeance) || new Date(d.echeance)).getTime() : Infinity };
    }).filter(x => !x.complet) : [];
    const tps = tp.filter(d => d.publie_le && !d.sans_correction && !(d.eleves > 0 && d.corriges >= d.eleves)).map(d => (
      { nature: 'tp', d, fin: d.echeance ? new Date(d.echeance).getTime() : Infinity }));
    return [...sim, ...tps].sort((a, b) => (a.fin === b.fin ? 0 : a.fin < b.fin ? -1 : 1)).slice(0, 4);
  }, [dev, eleves, lignes, tp]);
  // Copies de TP rendues et pas encore corrigées : ce qui attend l'enseignant en premier
  const aCorriger = useMemo(() => tp.filter(d => d.publie_le && !d.sans_correction && d.rendus > d.corriges).map(d => ({ d, n: d.rendus - d.corriges })), [tp]);
  const totalCorriger = aCorriger.reduce((t, x) => t + x.n, 0);

  if (!eleves.length) return <div>{carteDirect}<div style={{ fontSize: 14, color: KIT.txt2, margin: '10px 0' }}>Cette classe n’a pas encore d’élèves : ajoutez-en dans l’onglet « Réglages », carte « Élèves et comptes ».</div>{pied}</div>;
  const lien = (txt, f, extra = {}) => <button type="button" className="sy-lien" onClick={f} {...extra}>{txt}</button>;
  return (
    <div className="sy">
      <style>{`
        .sy-ligne { margin: 0 0 14px; color: #4a5b73; font-size: 15px; line-height: 1.6; }
        .sy-ligne b { color: #0c1a2e; font-weight: 800; }
        .sy-grille { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px; align-items: start; }
        .sy-carte { background: #fff; border: 1px solid #e3eaf3; border-radius: 18px; padding: 16px 18px; }
        .sy-attention { border-left: 4px solid #f5a31a; margin-bottom: 12px; }
        .sy-carte h3 { margin: 0 0 6px; font: 800 17px Outfit, Inter, sans-serif; color: #0c1a2e; display: flex; align-items: baseline; gap: 8px; }
        .sy-carte h3 .sy-tout { margin-left: auto; }
        .sy-rang { display: flex; gap: 6px 12px; align-items: center; flex-wrap: wrap; padding: 9px 0; border-top: 1px solid #eef2f7; font-size: 14px; }
        .sy-rang:first-of-type { border-top: 0; }
        .sy-rang > b { color: #0c1a2e; font-weight: 800; }
        .sy-meta { flex-basis: 100%; font-size: 13px; color: #4a5b73; }
        .sy-lien { background: none; border: 0; padding: 0; color: #0b4f94; font: 700 13.5px Inter, system-ui, sans-serif; cursor: pointer; }
        .sy-lien:hover { text-decoration: underline; }
        .sy-discret { background: none; border: 0; padding: 0; color: #64748b; font: 600 12.5px Inter, system-ui, sans-serif; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
        .sy-discret:hover { color: #0c1a2e; }
        .sy-vide { font-size: 14px; color: #4a5b73; margin: 2px 0; }
        .sy-puces { display: flex; flex-wrap: wrap; gap: 6px; }
        .sy-puces span { padding: 2px 10px; border-radius: 999px; background: #f1f5f9; font-size: 13.5px; color: #0c1a2e; }
        .sy-puces small { color: #64748b; }
      `}</style>
      <p className="sy-ligne" data-chiffres>
        <b>{S.effectif}</b> élèves · <b>{S.actifs}</b> actif{S.actifs > 1 ? 's' : ''} ces {JOURS_ACTIF} derniers jours · <b>{S.reussis}</b> exercice{S.reussis > 1 ? 's' : ''} réussi{S.reussis > 1 ? 's' : ''} cette semaine{S.aRelancer.length > 0 ? <> · <b>{S.aRelancer.length}</b> à relancer</> : null}
      </p>
      {carteDirect}
      {totalCorriger > 0 && (
        <section className="sy-carte sy-attention" data-a-corriger aria-label="Copies à corriger">
          <h3>{totalCorriger} copie{totalCorriger > 1 ? 's' : ''} à corriger</h3>
          {aCorriger.map(({ d, n }) => (
            <div key={d.id} className="sy-rang">
              <b>{d.titre}</b><span style={{ color: '#4a5b73' }}>{n} rendu{n > 1 ? 's' : ''}</span>
              {lien('Corriger →', () => allerA('devoirs', d.id), { 'data-corriger': d.id })}
              {sansCorrection && <button type="button" className="sy-discret" onClick={() => sansCorrection(d.id, true)} data-ne-plus-rappeler={d.id} title="Ce devoir sert de support : je ne le corrige pas">Ne plus me le rappeler</button>}
            </div>))}
        </section>)}
      <div className="sy-grille">
        {(dev?.dispo || tp.length > 0) && (
          <section className="sy-carte" aria-label="Devoirs en cours">
            <h3>Devoirs en cours <span className="sy-tout">{lien('Gérer →', () => allerA('devoirs'))}</span></h3>
            {devoirs.length === 0 ? (
              <div className="sy-vide">{(dev?.liste.length || tp.length) ? 'Rien à suivre pour le moment.' : 'Aucun devoir pour l’instant.'}
                {!(dev?.liste.length || tp.length) && <> {lien('Créer un devoir', () => allerA('devoirs'))}{onApercu && <> · {lien('Voir ce que verront vos élèves', onApercu)}</>}</>}</div>
            ) : devoirs.slice(0, 4).map(({ nature, d, s, e }) => (
              <div key={`${nature}${d.id}`} className="sy-rang">
                <b>{d.titre}</b><Etiquette type={nature} court />
                <span className="sy-meta">{nature === 'sim'
                  ? <>{s.termines} / {s.effectif} ont tout fait · <span style={{ color: TONS[e.ton], fontWeight: 700 }}>{e.texte}</span></>
                  : <>{d.rendus} / {d.eleves} rendu{d.rendus > 1 ? 's' : ''}{d.corriges > 0 ? ` · ${d.corriges} corrigé${d.corriges > 1 ? 's' : ''}` : ''}{sansCorrection && <> · <button type="button" className="sy-discret" onClick={() => sansCorrection(d.id, true)} data-ne-plus-rappeler={d.id}>Ne plus me le rappeler</button></>}</>}</span>
              </div>))}
          </section>)}
        <section className="sy-carte" aria-label="À relancer">
          <h3>À relancer <span className="sy-tout">{lien('Par élève →', () => allerA('eleves'))}</span></h3>
          {S.aRelancer.length === 0 ? <div className="sy-vide">Tous les élèves ont travaillé sur le site depuis {JOURS_RELANCE} jours.</div> : (
            <div className="sy-puces">
              {S.aRelancer.slice(0, 8).map(x => <span key={x.identifiant}>{x.identifiant} <small>{x.jamais ? 'jamais connecté·e' : `${x.jours} j`}</small></span>)}
              {S.aRelancer.length > 8 && <small style={{ alignSelf: 'center' }}>… et {S.aRelancer.length - 8} autre{S.aRelancer.length - 8 > 1 ? 's' : ''}</small>}
            </div>)}
        </section>
        <section className="sy-carte" aria-label="À reprendre en classe">
          <h3>À reprendre en classe <span className="sy-tout">{lien('Voir tout →', () => allerA('reprendre'))}</span></h3>
          {R.aReprendre.length === 0 ? <div className="sy-vide">{R.travailles === 0 ? 'Aucun exercice travaillé cette semaine.' : 'Rien ne pose problème à plusieurs élèves cette semaine.'}</div> : R.aReprendre.map(({ item, travailles, nbDiff }) => (
            <div key={item.cle} className="sy-rang"><b>{item.titre}</b><span className="sy-meta">{nbDiff} élève{nbDiff > 1 ? 's' : ''} sur {travailles} {nbDiff > 1 ? 'ont' : 'a'} eu du mal</span></div>))}
        </section>
      </div>
      {pied}
      <details style={{ marginTop: 14, fontSize: 12.5, color: KIT.txt2 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Comment lire ces chiffres</summary>
        <p style={{ margin: '6px 0 0' }}>« Actifs » : au moins une séance dans les {JOURS_ACTIF} derniers jours ; « réussis » : un même exercice est compté une fois par élève. Ces chiffres viennent des séances enregistrées par le navigateur des élèves : un élève qui travaille hors du site, ou sans être connecté, n’apparaît pas comme actif. C’est une aide pour décider, pas une mesure exacte.</p>
      </details>
    </div>);
}
