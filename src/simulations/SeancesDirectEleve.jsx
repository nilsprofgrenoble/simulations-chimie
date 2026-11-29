// Carte « Mes séances en direct » de l'espace élève : étoiles gagnées et conseils « à retravailler » (inscrits automatiquement par le serveur)
import { useEffect, useState } from 'react';
import { Etoiles } from '../commun';
import { chapitreDe, allerChapitre } from '../chapitres';
import { sousThemesDe, dansSousTheme } from '../sousThemes';
import { mesBilans, mesConseils, messageBilan, conseilFait } from './direct';

export function SeancesDirectEleve({ lignes, naviguer }) {
  const [d, setD] = useState(null);
  useEffect(() => {
    let vivant = true;
    Promise.all([mesBilans(), mesConseils()]).then(([bilans, conseils]) => { if (vivant) setD({ bilans, conseils }); }).catch(() => {});
    return () => { vivant = false; };
  }, []);
  if (!d || (!d.bilans.length && !d.conseils.length)) return null;
  const conseils = d.conseils.map(c => {
    const st = sousThemesDe(c.chapitre).find(x => x.id === c.theme);
    return st ? { ...c, st, fait: conseilFait(c, lignes, cle => dansSousTheme(cle, st)) } : null;
  }).filter(Boolean);
  const total = d.bilans.reduce((n, b) => n + b.etoiles, 0);
  return (
    <section data-seances-direct style={{ textAlign: 'left', border: '1.5px solid #e2e8f0', borderRadius: 14, padding: '12px 14px', margin: '12px 0', background: '#fff' }}>
      <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>🎯 Mes séances en direct</h3>
      {d.bilans.length > 0 && <div style={{ color: '#475569', fontSize: 14, marginBottom: 6 }}>{total} étoile{total > 1 ? 's' : ''} gagnée{total > 1 ? 's' : ''} en classe.</div>}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {d.bilans.slice(0, 3).map(b => (
          <li key={b.seance_id} style={{ fontSize: 14.5 }}>
            <b>{b.titre}</b> · {b.etoiles > 0 ? <Etoiles n={b.etoiles} /> : '🌱'} <span style={{ color: '#475569' }}>{b.nb_justes} réussie{b.nb_justes > 1 ? 's' : ''} sur {b.nb_questions} · {messageBilan(b)}</span>
          </li>))}
      </ul>
      {conseils.length > 0 && (
        <div data-a-retravailler style={{ marginTop: 10 }}>
          <b style={{ fontSize: 15 }}>À retravailler pour consolider</b>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20, display: 'grid', gap: 8 }}>
            {conseils.map(c => (
              <li key={c.id}>
                <b>{c.st.nom}</b> {c.fait && <span style={{ color: '#15803d', fontWeight: 700 }}>✓ travaillé depuis</span>}
                <div style={{ color: '#475569', fontSize: 13.5 }}>{c.st.capacite}</div>
                {!c.fait && chapitreDe(c.chapitre) && <button type="button" className="ee-lien" style={{ marginTop: 4 }} onClick={() => { allerChapitre(naviguer, c.chapitre); window.scrollTo?.({ top: 0 }); }}>Ouvrir « {chapitreDe(c.chapitre).label} » →</button>}
              </li>))}
          </ul>
        </div>)}
    </section>);
}
