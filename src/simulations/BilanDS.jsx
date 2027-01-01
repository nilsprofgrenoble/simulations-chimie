// « Après le DS : la préparation a-t-elle servi ? » Le fichier de Trajectoire est lu ici, dans le navigateur : ni les noms ni les notes
// ne sont envoyés au site. Seules la correspondance questions → exercices et les liaisons nom → identifiant sont gardées sur cet ordinateur.
import { useMemo, useState } from 'react';
import { KIT, styleBouton } from '../commun';
import { useCarnet } from '../carnetEleves';
import { lireExport, lireCorrespondance, relierNoms, bilan, MIN_GROUPE } from '../bilanDS';
import { codesParcours } from './ParcoursDS';
import { questionsDevoir } from '../parcoursDS';

const CLE = 'paillasse-bilan-ds-';
const lire = id => { try { return JSON.parse(window.localStorage.getItem(CLE + id) || '{}') || {}; } catch { return {}; } };
const pc = x => (x == null ? '·' : `${Math.round(x)} %`);
const nb = x => (x == null ? '·' : x.toLocaleString('fr-FR', { maximumFractionDigits: 1 }));

export function BilanDS({ d, eleves, lignes }) {
  const carnet = useCarnet();
  const [memo, setMemo] = useState(() => lire(d.id));
  const [donnees, setDonnees] = useState(null);
  const garder = m => { const n = { ...memo, ...m }; setMemo(n); try { window.localStorage.setItem(CLE + d.id, JSON.stringify(n)); } catch { /* stockage refusé */ } };
  // d’office : les lignes « Question » données à la création du devoir
  const prevu = useMemo(() => { const code = Object.fromEntries(Object.entries(codesParcours()).map(([k, v]) => [v, k])); return questionsDevoir(d).map(x => `Question ${x.q} : ${x.cles.map(c => code[c]).filter(Boolean).join(', ')}`).join('\n'); }, [d]);
  const texte = memo.texte ?? prevu;
  const corr = useMemo(() => lireCorrespondance(texte, codesParcours()), [texte]);
  const ids = eleves.map(e => e.identifiant);
  const lien = donnees?.eleves ? relierNoms(donnees.eleves.map(e => e.nom), ids, carnet, memo.liens || {}) : {};
  const res = donnees?.eleves ? bilan(d, eleves, lignes, donnees, corr.corr, lien) : null;
  const aRelier = donnees?.eleves ? donnees.eleves.filter(e => !lien[e.nom] || (memo.liens && Object.hasOwn(memo.liens, e.nom))) : [];
  const charger = f => { if (f) f.text().then(t => setDonnees(lireExport(t))); };
  const td = { padding: '4px 8px', textAlign: 'center', borderTop: `1px solid ${KIT.bord}` };
  const titre = { fontWeight: 800, fontSize: 14, margin: '14px 0 4px' };
  return (
    <div data-bilan-ds style={{ marginTop: 6, fontSize: 14, lineHeight: 1.5 }}>
      <ol style={{ margin: '0 0 8px', paddingLeft: 20 }}>
        <li>Dans Trajectoire : Résultats, « Par devoir », puis « Exporter pour la Paillasse ».</li>
        <li>Déposez le fichier ici. Il est lu sur cet ordinateur et n’est pas envoyé au site.</li>
      </ol>
      <input type="file" accept=".csv,text/csv" aria-label="Fichier exporté de Trajectoire" onChange={x => charger(x.target.files?.[0])} style={{ maxWidth: '100%' }}/>
      {donnees?.erreur && <p style={{ color: '#991b1b', fontWeight: 700 }}>{donnees.erreur}</p>}
      <div style={titre}>Quel exercice préparait quelle question ?</div>
      <textarea aria-label="Correspondance entre les questions du DS et les exercices" value={texte} onChange={x => garder({ texte: x.target.value })} rows={6}
        placeholder={'Question 1 : ANA2096\nQuestion 11 : SAPP1176'} style={{ width: '100%', boxSizing: 'border-box', font: 'inherit', padding: 8, borderRadius: 8, border: `1.5px solid ${KIT.bord}` }}/>
      {corr.erreurs.map(e => <div key={e} style={{ color: '#991b1b', fontSize: 13 }}>{e}</div>)}
      {res && aRelier.length > 0 && <>
        <div style={titre}>Qui est qui ? ({aRelier.filter(e => !lien[e.nom]).length} à choisir)</div>
        {aRelier.map(e => (
          <label key={e.nom} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 }}>
            <span style={{ minWidth: 150 }}>{e.nom}</span>
            <select value={lien[e.nom] || ''} onChange={x => garder({ liens: { ...(memo.liens || {}), [e.nom]: x.target.value } })} style={{ font: 'inherit', padding: '3px 6px', borderRadius: 6 }}>
              <option value="">pas dans ce devoir</option>
              {ids.map(i => <option key={i} value={i}>{carnet[i.toLowerCase()] ? `${carnet[i.toLowerCase()]} (${i})` : i}</option>)}
            </select>
          </label>))}
      </>}
      {res && <>
        <p style={{ margin: '10px 0 0', fontWeight: 700 }}>{res.relies.length} élève{res.relies.length > 1 ? 's' : ''} du fichier sur {donnees.eleves.length} relié{res.relies.length > 1 ? 's' : ''} à un compte.</p>
        {res.questions.length > 0 && <>
          <div style={titre}>Question par question</div>
          {res.questions.map(x => (
            <div key={x.q} data-question={x.q} style={{ borderTop: `1px solid ${KIT.bord}`, padding: '6px 0' }}>
              <b>Question {x.q}</b> · {x.codes.join(', ')}
              {!x.connue ? <div style={{ color: '#991b1b' }}>Cette question n’est pas dans le fichier.</div> : <>
                <div>Exercice réussi avant le DS : <b>{pc(x.faits.taux)}</b> ({x.faits.n} élève{x.faits.n > 1 ? 's' : ''}) · pas réussi : <b>{pc(x.sans.taux)}</b> ({x.sans.n} élève{x.sans.n > 1 ? 's' : ''})</div>
                {x.aAmeliorer ? <div style={{ color: '#991b1b', fontWeight: 700 }}>Encore ratée malgré l’entraînement : exercice à améliorer ou notion à reprendre.</div>
                  : !x.comparable && <div style={{ color: KIT.txt2, fontSize: 13 }}>Moins de {MIN_GROUPE} élèves dans un des deux groupes : ne concluez pas.</div>}
              </>}
            </div>))}
        </>}
        {res.relies.length > 0 && <>
          <div style={titre}>Élève par élève</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead><tr style={{ color: KIT.txt2 }}><th style={{ ...td, textAlign: 'left' }}>Élève</th><th style={td}>Réussis avant le DS</th><th style={td}>Note</th><th style={td} title="Note moins sa moyenne aux devoirs précédents">Écart</th></tr></thead>
              <tbody>{res.relies.map(e => (
                <tr key={e.nom}><td style={{ ...td, textAlign: 'left', whiteSpace: 'nowrap' }}>{e.nom}</td><td style={{ ...td, whiteSpace: 'nowrap' }}>{e.parcours}</td><td style={td}>{nb(e.note)}</td>
                  <td style={{ ...td, fontWeight: 700, color: e.ecart > 0 ? '#15803d' : e.ecart < 0 ? '#991b1b' : KIT.txt }}>{e.ecart > 0 ? '+' : ''}{nb(e.ecart)}</td></tr>))}</tbody>
            </table>
          </div>
        </>}
        <p style={{ fontSize: 13, color: KIT.txt2 }}>Écart : note du DS moins la moyenne de l’élève aux devoirs précédents. Avec une seule classe, c’est un indice et pas une preuve : les bons élèves s’entraînent souvent plus.</p>
        <button type="button" onClick={() => setDonnees(null)} style={styleBouton(false, '#0b4f94')}>Retirer le fichier</button>
      </>}
    </div>);
}
