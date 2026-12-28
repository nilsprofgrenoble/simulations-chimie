// Écran du professeur (à ne pas projeter) : pari sur l'erreur de la classe et idées derrière les erreurs. Voir pariErreur.js et ideesQcm.js.
import { useState } from 'react';
import { KIT, stylePetitBouton } from './commun';
import { TexteDirect } from './simulations/TexteDirect';
import { LETTRES } from './simulations/directCalculs';
import { juger } from './pariErreur';
import { ideesReperees } from './ideesQcm';

const ACCENT = '#0b4f94', GRIS = '#475569';

export function ParierErreur({ q, pari, onParier }) {
  const [ouvert, setOuvert] = useState(false);
  if (!ouvert && pari === undefined) return <button type="button" data-parier-erreur onClick={() => setOuvert(true)} style={{ ...stylePetitBouton(false, ACCENT), minHeight: 44, marginTop: 8 }}>Que vont-ils répondre ? Parier (vous seul)</button>;
  return (
    <fieldset data-pari-erreur style={{ border: '1px dashed #94a3b8', borderRadius: 12, padding: '8px 12px', marginTop: 8, display: 'grid', gap: 6, background: '#f8fafc', minWidth: 0 }}>
      <legend style={{ fontSize: 13.5, fontWeight: 800, color: GRIS }}>Votre pari : quelle mauvaise réponse sera la plus choisie ?</legend>
      {q.choix.map((c, i) => i !== q.bonne && (
        <label key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 44, cursor: 'pointer', fontSize: 14.5, fontWeight: pari === i ? 800 : 400 }}>
          <input type="radio" name={`pari-${q.id}`} checked={pari === i} onChange={() => onParier(i)} style={{ width: 20, height: 20, accentColor: ACCENT, flex: 'none' }} />
          <span>{LETTRES[i]}. <TexteDirect t={c} /></span>
        </label>))}
      <button type="button" onClick={() => { onParier(null); setOuvert(false); }} style={{ ...stylePetitBouton(false, GRIS), justifySelf: 'start', minHeight: 44 }}>{pari === undefined ? 'Fermer' : 'Retirer mon pari'}</button>
    </fieldset>);
}

// Après le vote : le pari comparé à la classe
export function VerdictPari({ q, pari, reponses }) {
  if (pari === undefined || !q.choix?.[pari] || !reponses.length) return null;
  const v = juger(q, pari, reponses);
  const eleves = `${v.k} élève${v.k > 1 ? 's' : ''} sur ${v.n}`;
  return (
    <p data-verdict-pari style={{ margin: '8px 0', padding: '8px 12px', borderRadius: 12, fontSize: 14.5, lineHeight: 1.45, background: v.vu ? '#dcfce7' : '#fef3c7' }}>
      {v.top === null ? <>Votre pari : « <TexteDirect t={q.choix[pari]} /> ». Personne ne s’est trompé.</>
        : v.vu ? <><b>Bien vu.</b> « <TexteDirect t={q.choix[pari]} /> » est l’erreur la plus choisie ({eleves}).</>
          : <>Vous attendiez « <TexteDirect t={q.choix[pari]} /> ». {eleves} ont choisi « <TexteDirect t={q.choix[v.top]} /> ».</>}
    </p>);
}

// liste : [{ q, reponses }]
export function IdeesErreurs({ liste, titre = 'Idées derrière les erreurs' }) {
  const idees = ideesReperees(liste);
  if (!idees.length) return null;
  return (
    <div data-idees-erreurs style={{ margin: '8px 0', padding: '8px 12px', borderRadius: 12, background: '#eff6ff', fontSize: 14.5, lineHeight: 1.5 }}>
      <b>{titre}</b>
      <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
        {idees.map(x => <li key={x.cle}>« {x.nom} » : {x.eleves} réponse{x.eleves > 1 ? 's' : ''}{x.questions > 1 ? ` sur ${x.questions} questions` : ''}</li>)}
      </ul>
      {idees.some(x => x.serie) && <a href={`${import.meta.env.BASE_URL}?sim=601&type=selon`} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, color: ACCENT, fontWeight: 800 }}>Travailler une idée avec « Selon vous » →</a>}
    </div>);
}
