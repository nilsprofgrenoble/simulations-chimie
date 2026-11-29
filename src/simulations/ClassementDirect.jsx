// Classement des 5 premiers d'une séance : pseudos choisis par les élèves (« Élève anonyme » s'ils n'ont pas rendu leur pseudo visible)
import { pseudo } from '../classe';

const MEDAILLES = ['🥇', '🥈', '🥉', '4', '5'];
const nomClassement = l => (l.adj === null || l.adj === undefined ? { texte: 'Élève anonyme', icone: '🙂' } : pseudo(l.adj, l.nom));

export function ClassementDirect({ lignes, gros = false, titre = 'Le top 5 de la séance' }) {
  if (!lignes?.length) return null;
  return (
    <section data-classement-direct aria-label={titre} style={{ textAlign: 'left' }}>
      <b style={{ fontSize: gros ? 'clamp(24px, 3vw, 44px)' : 15 }}>🏆 {titre}</b>
      <ol style={{ listStyle: 'none', margin: gros ? '14px 0 0' : '6px 0 0', padding: 0, display: 'grid', gap: gros ? 12 : 6 }}>
        {lignes.map(l => {
          const n = nomClassement(l);
          return (
            <li key={l.rang} style={{ display: 'flex', alignItems: 'center', gap: gros ? 18 : 10, fontSize: gros ? 'clamp(22px, 3vw, 40px)' : 15.5, fontWeight: l.rang <= 3 ? 800 : 600, background: l.rang === 1 ? '#fef3c7' : '#f1f5f9', borderRadius: 12, padding: gros ? '10px 20px' : '6px 12px' }}>
              <span aria-label={`Rang ${l.rang}`} style={{ width: gros ? 64 : 28, textAlign: 'center' }}>{MEDAILLES[l.rang - 1] || l.rang}</span>
              <span style={{ flex: 1 }}>{n.icone} {n.texte}</span>
              <span style={{ color: '#475569', fontWeight: 600 }}>{l.nb_justes} / {l.nb_questions}</span>
            </li>);
        })}
      </ol>
    </section>);
}
