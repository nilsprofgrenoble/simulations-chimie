// Mes classes > Résultats > Idées des élèves : ce que la classe pense, et si cela dure. Rien à noter : tout vient des séances terminées.
import React, { useEffect, useMemo, useState } from 'react';
import { historiqueClasse, creerSeance } from './direct';
import { IDEES, suivre, tendance, suivante } from '../suiviIdees';
import { ACTIVITES } from '../interactifListe';
import { Pic } from '../Pictos';

const ORANGE = '#c2410c', BLEU = '#0b4f94', GRIS = '#475569';
const MOMENT = { avant: 'Avant le chapitre', selon: 'Selon vous', apres: 'Après le chapitre' };
const COULEUR = { recule: '#15803d', rare: '#15803d', dure: ORANGE, monte: ORANGE, une: GRIS };
const date = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const nomDe = cle => ACTIVITES.find(a => a.cle === cle)?.nom || cle;
const bouton = { display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '8px 16px', borderRadius: 10, border: `2px solid ${BLEU}`, background: '#fff', color: BLEU, font: '800 14.5px Inter, system-ui, sans-serif', cursor: 'pointer' };

function Courbe({ points }) {
  return <ol data-points style={{ listStyle: 'none', margin: '10px 0 0', padding: '0 0 4px', display: 'flex', gap: 10, overflowX: 'auto' }}>
    {points.map((p, i) => {
      const part = Math.round(100 * p.nb / p.total);
      return <li key={i} style={{ flex: '1 0 84px', maxWidth: 130, textAlign: 'center', fontSize: 13, lineHeight: 1.35 }}>
        <b style={{ display: 'block', fontSize: 15, color: ORANGE }}>{p.nb} sur {p.total}</b>
        <span aria-hidden="true" style={{ display: 'flex', alignItems: 'flex-end', height: 76, margin: '4px auto', width: 36, background: '#eef2f7', borderRadius: 6, overflow: 'hidden' }}>
          <span style={{ display: 'block', width: '100%', height: `${part}%`, background: ORANGE }}/></span>
        <b style={{ display: 'block' }}>{date(p.date)}</b>
        <span style={{ color: GRIS }}>{MOMENT[p.moment]}</span>
      </li>;
    })}
  </ol>;
}

export default function IdeesProf({ classeId, onPrepare }) {
  const [historique, setHistorique] = useState(null), [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false);
  useEffect(() => {
    let vivant = true;
    historiqueClasse(classeId).then(h => { if (vivant) setHistorique(h); }).catch(e => { if (vivant) setErreur(e.message); });
    return () => { vivant = false; };
  }, [classeId]);
  const suivies = useMemo(() => suivre(historique || []), [historique]);
  const preparer = async (cle, titre) => {
    setOccupe(true); setErreur('');
    try { onPrepare(await creerSeance(classeId, titre.slice(0, 80), true, false, [cle])); }
    catch (e) { setErreur(e.message); setOccupe(false); }
  };
  if (erreur) return <p role="alert" style={{ color: '#b91c1c' }}>{erreur}</p>;
  if (!historique) return <p role="status" style={{ color: GRIS }}>Lecture des séances…</p>;
  const faites = historique.map(h => h.cle), jamais = IDEES.filter(x => !suivies.some(s => s.id === x.id));
  return <div data-idees style={{ display: 'grid', gap: 12, maxWidth: 760 }}>
    <div>
      <h3 style={{ margin: 0, fontSize: 20 }}>Les idées qui font obstacle, et si elles durent</h3>
      <ol data-etapes style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 8 }}>
        {[['search', '1. Faire émerger', 'Avant le chapitre, sans corriger.'], ['chat', '2. Discuter', 'Voter, convaincre, revoter.'], ['chartup', '3. Revérifier', 'Des semaines plus tard.']].map(([ic, t, s]) =>
          <li key={t} style={{ display: 'flex', gap: 10, alignItems: 'center', background: '#f1f5f9', borderRadius: 12, padding: '10px 12px', lineHeight: 1.35 }}>
            <Pic n={ic} style={{ width: 28, height: 28, flex: 'none', color: BLEU }}/>
            <span><b style={{ display: 'block' }}>{t}</b><span style={{ fontSize: 13, color: GRIS }}>{s}</span></span></li>)}
      </ol>
    </div>
    {!suivies.length && <p style={{ margin: 0, lineHeight: 1.5 }}>Rien pour cette classe pour l’instant. Préparez un premier test ci-dessous : les chiffres arriveront ici dès la fin de la séance.</p>}
    {suivies.map(x => {
      const t = tendance(x.points), cle = suivante(x, faites);
      return <section key={x.id} data-idee={x.id} style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: 14, background: '#fff' }}>
        <h4 style={{ margin: 0, fontSize: 17 }}>« {x.nom} »</h4>
        <p data-tendance style={{ margin: '4px 0 0', fontWeight: 800, color: COULEUR[t.code] }}>{t.texte}</p>
        <Courbe points={x.points}/>
        <button type="button" data-reverifier disabled={occupe} title={nomDe(cle)} onClick={() => preparer(cle, `Revérifier : ${x.nom}`)} style={{ ...bouton, marginTop: 8 }}><Pic n="direct"/>Préparer la vérification</button>
      </section>;
    })}
    {jamais.length > 0 && <details data-autres open={!suivies.length} style={{ border: '1px solid #e2e8f0', borderRadius: 14, padding: '4px 14px' }}>
      <summary style={{ cursor: 'pointer', fontWeight: 800, minHeight: 44, lineHeight: '44px' }}>Tester une autre idée ({jamais.length})</summary>
      <ul style={{ listStyle: 'none', margin: 0, padding: '0 0 10px', display: 'grid', gap: 8 }}>
        {jamais.map(x => <li key={x.id} style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', borderTop: '1px solid #eef2f7', paddingTop: 8 }}>
          <span style={{ flex: '1 1 220px' }}>« {x.nom} »</span>
          <button type="button" disabled={occupe} title={nomDe(x.activites[0])} onClick={() => preparer(x.activites[0], `Faire émerger : ${x.nom}`)} style={bouton}>Préparer</button></li>)}
      </ul>
    </details>}
    <p style={{ margin: 0, fontSize: 13, color: GRIS, lineHeight: 1.5 }}>La question change d’une date à l’autre : lisez une tendance, pas une mesure. Les chiffres ne portent aucun nom. Il faut au moins 3 réponses. Supprimer une séance passée efface ses chiffres.</p>
  </div>;
}
