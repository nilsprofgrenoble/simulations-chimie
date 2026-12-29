import { nomInvite } from './direct';
// Classement des 5 premiers d'une séance : pseudos choisis par les élèves (« Élève anonyme » s'ils n'ont pas rendu leur pseudo visible)
import { pseudo } from '../classe';
import { Pic, Emo } from '../Pictos';
import { medaille } from '../classement';
import { PastilleTitre } from './TitresDirect';
import { titreDe } from '../directEleve';

// Élève sans compte (séance avec code, supabase/51) : son numéro, « Élève 7 »
const nomClassement = l => (l.numero ? { texte: nomInvite(l.numero), pic: 'user' } : l.adj === null || l.adj === undefined ? { texte: 'Élève anonyme', pic: 'user' } : pseudo(l.adj, l.nom));

export function ClassementDirect({ lignes, gros = false, titre = 'Le top 5 de la séance', titres = null }) {      // titres : valeur de useTitresClasse (facultatif)
  if (!lignes?.length) return null;
  return (
    <section data-classement-direct aria-label={titre} style={{ textAlign: 'left' }}>
      <b style={{ fontSize: gros ? 'clamp(24px, calc(3 * var(--pw, 1vw)), 44px)' : 15 }}><Pic n="trophy"/>{titre}</b>
      <div style={{ color: '#475569', fontSize: gros ? 'clamp(15px, calc(1.6 * var(--pw, 1vw)), 22px)' : 12.5 }}>Classés au nombre de bonnes réponses ; à égalité, le temps de réponse (cumulé sur les bonnes réponses) les départage : le plus court gagne.</div>
      <ol style={{ listStyle: 'none', margin: gros ? '14px 0 0' : '6px 0 0', padding: 0, display: 'grid', gap: gros ? 12 : 6 }}>
        {lignes.map(l => {
          const n = nomClassement(l);
          return (
            <li key={l.rang} style={{ display: 'flex', alignItems: 'center', gap: gros ? 18 : 10, fontSize: gros ? 'clamp(22px, calc(3 * var(--pw, 1vw)), 40px)' : 15.5, fontWeight: l.rang <= 3 ? 800 : 600, background: l.rang === 1 ? '#fef3c7' : '#f1f5f9', borderRadius: 12, padding: gros ? '10px 20px' : '6px 12px' }}>
              <span aria-label={`Rang ${l.rang}`} style={{ width: gros ? 64 : 28, textAlign: 'center' }}>{medaille(l.rang) ? <Pic n="medal" t={gros ? 44 : 24} style={{ '--ia': medaille(l.rang).couleur }}/> : l.rang}</span>
              <span style={{ flex: 1 }}>{n.pic ? <Pic n={n.pic}/> : <Emo e={n.icone}/>}{n.texte}<PastilleTitre titre={titreDe(titres, l)} t={gros ? 34 : 20}/></span>
              <span style={{ color: '#475569', fontWeight: 600, textAlign: 'right' }}>{l.nb_justes} / {l.nb_questions}{typeof l.temps === 'number' && l.temps > 0 && <span style={{ display: 'block', fontSize: gros ? '0.62em' : 12.5, fontWeight: 500 }}><Pic n="stopwatch"/> {String(Math.round(l.temps * 10) / 10).replace('.', ',')} s</span>}</span>
            </li>);
        })}
      </ol>
    </section>);
}
