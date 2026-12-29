// Carte « Mes séances en direct » de l'espace élève : étoiles gagnées et conseils « à retravailler » (inscrits automatiquement par le serveur)
import { useEffect, useState } from 'react';
import { Etoiles } from '../commun';
import { chapitreDe, allerChapitre } from '../chapitres';
import { sousThemesDe, dansSousTheme } from '../sousThemes';
import { exosDuChapitre } from '../chapitre';
import { tousLesExercices } from './Entrainement';
import { CarteCristal } from '../Cristal';
import { mesBilans, mesConseils, messageBilan, conseilFait, cibleConseil } from './direct';
import { Pic } from "../Pictos";

// Bouton d'un conseil : mène directement au prochain exercice du sous-thème pas encore réussi ;
// s'ils sont tous réussis, à un exercice à refaire ; sans exercice, au parcours guidé (la simulation du chapitre)
export function BoutonConseil({ conseil, st, reussis, naviguer, apres, style }) {
  const chap = chapitreDe(conseil.chapitre);
  if (!chap || !naviguer) return null;
  const exos = exosDuChapitre(tousLesExercices(), chap).filter(e => dansSousTheme(e.cle, st));
  const cible = cibleConseil(exos, reussis);
  const go = () => {
    apres?.();
    if (cible.type === 'parcours') { if (chap.sims?.length) naviguer(Number(chap.sims[0])); else allerChapitre(naviguer, chap.id); }
    else naviguer(cible.exo.atelier, cible.exo.ex);
    window.scrollTo?.({ top: 0 });
  };
  const lib = cible.type === 'exercice' ? 'Faire un exercice' : cible.type === 'refaire' ? 'Refaire un exercice' : 'Ouvrir le parcours guidé';
  return (<span style={{ display: 'inline-flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
    <button type="button" className="ee-lien" style={{ marginTop: 4, ...style }} onClick={go}>{lib} →</button>
    <button type="button" className="ee-lien" style={{ marginTop: 4, ...style, opacity: 0.8 }} onClick={() => { apres?.(); allerChapitre(naviguer, chap.id); window.scrollTo?.({ top: 0 }); }}>Voir le chapitre</button>
  </span>);
}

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
  const reussis = new Set((lignes || []).filter(l => l.reussi).map(l => l.cle));
  const total = d.bilans.reduce((n, b) => n + b.etoiles, 0), aRetravailler = conseils.filter(c => !c.fait).length;
  return (
    <details data-seances-direct style={{ textAlign: 'left', border: '1.5px solid #e2e8f0', borderRadius: 14, padding: '10px 14px', margin: '12px 0', background: '#fff' }}>
      <summary style={{ cursor: 'pointer', fontSize: 15.5, fontWeight: 700, color: '#334155' }}><Pic n="target"/> Mes séances en direct
        <span style={{ fontWeight: 500, color: '#64748b', fontSize: 14 }}>{d.bilans.length > 0 ? ` · ${total} étoile${total > 1 ? 's' : ''} gagnée${total > 1 ? 's' : ''} en classe` : ''}{aRetravailler > 0 ? ` · ${aRetravailler} point${aRetravailler > 1 ? 's' : ''} à retravailler` : ''}</span></summary>
      <div style={{ marginTop: 8 }}>
      <CarteCristal />
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {d.bilans.slice(0, 3).map(b => (
          <li key={b.seance_id} style={{ fontSize: 14.5 }}>
            <b>{b.titre}</b> · {b.etoiles > 0 ? <Etoiles n={b.etoiles} /> : <><Pic n="sprout"/></>} <span style={{ color: '#475569' }}>{b.nb_justes} réussie{b.nb_justes > 1 ? 's' : ''} sur {b.nb_questions} · {messageBilan(b)}</span>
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
                {!c.fait && <BoutonConseil conseil={c} st={c.st} reussis={reussis} naviguer={naviguer} />}
              </li>))}
          </ul>
        </div>)}
      </div>
    </details>);
}
