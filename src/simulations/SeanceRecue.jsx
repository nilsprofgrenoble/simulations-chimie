// Séance envoyée par un collègue (lien « Envoyer cette séance à un collègue ») : à la première visite de « Mes classes », elle attend, prête à être préparée.
// Les questions viennent de la banque ; la séance est préparée « avec code » (aucune classe nécessaire) et retrouvée dans « Questions en direct ».
import { useState } from 'react';
import { styleBouton } from '../commun';
import { chapitreDe } from '../chapitres';
import { BANQUE_DIRECT, versQuestion } from './directBanque';
import { lireRecue, effacerRecue } from './directPartage';
import { creerSeance, ajouterQuestion } from './direct';

export function SeanceRecue() {
  const [recue, setRecue] = useState(() => lireRecue(BANQUE_DIRECT));
  const [occupe, setOccupe] = useState(false), [msg, setMsg] = useState(''), [erreur, setErreur] = useState('');
  if (!recue && !msg) return null;
  if (!recue) return <div role="status" data-seance-recue-ok style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 14, padding: '10px 14px', margin: '0 0 12px', color: '#14532d', fontWeight: 700, maxWidth: 760 }}>{msg}</div>;
  const B = BANQUE_DIRECT[recue.chapitre], chap = chapitreDe(recue.chapitre);
  const titre = B?.titre || 'Séance reçue';
  const preparer = async () => {
    setOccupe(true); setErreur('');
    try {
      const s = await creerSeance(null, titre.slice(0, 80), true, true);
      for (const [i, id] of recue.ids.entries()) { const bq = B.questions.find(q => q.id === id); if (bq) await ajouterQuestion(s.id, { ...versQuestion(bq), ordre: i + 1 }); }
      effacerRecue(); setRecue(null);
      setMsg(`Séance préparée « ${titre} » (${recue.ids.length} question${recue.ids.length > 1 ? 's' : ''}) : retrouvez-la dans l’onglet « Questions en direct », bouton « Avec un code (sans compte) », rubrique « Séances préparées ».`);
    } catch (e) { setErreur(e?.message || 'Impossible de préparer la séance pour le moment.'); }
    setOccupe(false);
  };
  return (
    <section data-seance-recue style={{ background: '#fffbeb', border: '2px solid #f59e0b', borderRadius: 16, padding: '12px 16px', margin: '0 0 14px', maxWidth: 760, display: 'grid', gap: 8 }}>
      <b style={{ fontSize: 16.5 }}>Une séance vous attend</b>
      <span style={{ fontSize: 14.5, lineHeight: 1.5 }}>Un collègue vous a envoyé {recue.ids.length} question{recue.ids.length > 1 ? 's' : ''} sur « {chap ? chap.label.replace(/^[^\p{L}\p{N}]+/u, '') : titre} ». Vous pouvez la préparer telle quelle, avec un code pour vos élèves (sans rien écrire), puis la lancer en classe.</span>
      {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{erreur}</div>}
      <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" data-preparer-recue onClick={preparer} disabled={occupe} style={styleBouton(true, '#0b4f94')}>{occupe ? 'Préparation…' : 'Préparer cette séance'}</button>
        <button type="button" onClick={() => { effacerRecue(); setRecue(null); }} disabled={occupe} style={styleBouton(false, '#475569')}>Non merci</button>
      </span>
    </section>);
}
