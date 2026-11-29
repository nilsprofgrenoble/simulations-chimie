// Bilan nominatif des séances terminées (étoiles, réussite, conseils « à retravailler » que le professeur peut retirer)
import { useState, useEffect } from 'react';
import { Etoiles, styleBoite } from '../commun';
import { sousThemesDe } from '../sousThemes';
import { seancesTerminees, bilansDeSeance, conseilsDeSeance, retirerConseil } from './direct';

export function BilanDirectProf({ classeId, eleves, rafraichir }) {
  const [liste, setListe] = useState(null), [choix, setChoix] = useState(null), [data, setData] = useState(null), [err, setErr] = useState('');
  useEffect(() => {
    let vivant = true;
    seancesTerminees(classeId).then(l => { if (vivant) { setListe(l); setChoix(l[0]?.id ?? null); } }).catch(() => { if (vivant) setListe([]); });
    return () => { vivant = false; };
  }, [classeId, rafraichir]);
  const [maj, setMaj] = useState(0);
  useEffect(() => {
    if (!choix) return undefined;
    let vivant = true;
    Promise.all([bilansDeSeance(choix), conseilsDeSeance(choix)])
      .then(([b, c]) => { if (vivant) { setData({ id: choix, b, c }); setErr(''); } })
      .catch(() => { if (vivant) setErr('Bilan indisponible pour le moment.'); });
    return () => { vivant = false; };
  }, [choix, maj]);
  if (!liste?.length) return null;
  const nom = id => eleves.find(e => e.user_id === id)?.identifiant || 'élève';
  const nomTheme = c => sousThemesDe(c.chapitre).find(x => x.id === c.theme)?.nom;
  const basculer = async c => { try { await retirerConseil(c.id, !c.retire); setMaj(m => m + 1); } catch { setErr('Modification impossible.'); } };
  const lignes = data?.id === choix ? [...data.b].sort((a, b) => nom(a.user_id).localeCompare(nom(b.user_id), 'fr')) : [];
  return (
    <div data-bilan-direct style={{ ...styleBoite, display: 'grid', gap: 8, maxWidth: 760, marginTop: 12 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <b style={{ fontSize: 17 }}>Bilan des séances</b>
        <select value={choix ?? ''} onChange={e => setChoix(e.target.value)} aria-label="Séance" style={{ padding: '4px 8px', borderRadius: 8 }}>
          {liste.map(s => <option key={s.id} value={s.id}>{s.titre}</option>)}
        </select>
      </div>
      {err && <div role="alert" style={{ color: '#b91c1c' }}>{err}</div>}
      {data?.id === choix && !lignes.length && <p style={{ margin: 0, color: '#64748b' }}>Aucun élève n’a répondu pendant cette séance.</p>}
      {lignes.length > 0 && (
        <table style={{ borderCollapse: 'collapse', fontSize: 14 }}>
          <thead><tr style={{ textAlign: 'left', color: '#475569' }}><th>Élève</th><th>Étoiles</th><th>Réussies</th><th>À retravailler (proposé automatiquement à l’élève)</th></tr></thead>
          <tbody>{lignes.map(b => (
            <tr key={b.user_id} style={{ borderTop: '1px solid #e2e8f0', verticalAlign: 'top' }}>
              <td style={{ padding: '6px 10px 6px 0', fontWeight: 700 }}>{nom(b.user_id)}</td>
              <td style={{ padding: '6px 10px 6px 0' }}>{b.etoiles > 0 ? <Etoiles n={b.etoiles} /> : '—'}</td>
              <td style={{ padding: '6px 10px 6px 0' }}>{b.nb_justes} / {b.nb_repondues} <span style={{ color: '#64748b' }}>({b.nb_questions} posées)</span></td>
              <td style={{ padding: '6px 0' }}>{data.c.filter(c => c.user_id === b.user_id && nomTheme(c)).map(c => (
                <div key={c.id} style={{ textDecoration: c.retire ? 'line-through' : 'none', color: c.retire ? '#94a3b8' : 'inherit' }}>
                  {nomTheme(c)} <span style={{ color: '#64748b' }}>({c.nb_ratees}/{c.nb_reponses})</span>{' '}
                  <button type="button" onClick={() => basculer(c)} style={{ border: 0, background: 'none', color: '#1d4ed8', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontSize: 13 }}>{c.retire ? 'rétablir' : 'retirer'}</button>
                </div>))}</td>
            </tr>))}</tbody>
        </table>)}
    </div>);
}
