import { Pic } from "../Pictos";
import { pseudo } from "../classe";
import { TITRES_DIRECT, ORDRE_TITRES as ORDRE } from "../directEleve";

// ═══════════════════════════════════════════════════════════════════════════
//  TITRES DU DIRECT (script 70) : trois « maillots » portés dans la classe jusqu'au prochain direct qui en donne, comme sur le Tour.
//    laurier : a gagné le dernier direct de la classe (le plus de bonnes réponses ; à égalité, le plus rapide)
//    lièvre  : parmi ceux qui répondent juste (70 % au moins), le plus rapide
//    tortue  : parmi ceux qui prennent leur temps (moitié la plus lente), le plus juste
//  Seuls les élèves qui montrent leur pseudo dans leur classe en portent un. Ce n'est jamais une note.
// ═══════════════════════════════════════════════════════════════════════════

// Le petit dessin à côté d'un pseudo (une info de plus au maximum sur la ligne)
export function PastilleTitre({ titre, t }) {
  const d = TITRES_DIRECT[titre];
  if (!d) return null;
  return <span data-titre-direct={titre} title={`${d.nom} : ${d.aide}`} role="img" aria-label={`${d.nom} : ${d.aide}`} style={{ color: d.couleur, marginLeft: 6, whiteSpace: 'nowrap' }}><Pic n={d.pic} t={t || 20} style={{ '--ia': d.couleur, verticalAlign: '-0.2em', marginRight: 0 }}/></span>;
}

// Qui porte quoi (titres = valeur de useTitresClasse ; rien à montrer sans titre)
export function BandeauTitres({ titres, gros = false, entete = 'Titres du dernier direct' }) {
  if (!titres || !ORDRE.some(k => titres.de[k])) return null;
  const f = gros ? 'clamp(18px, calc(2.2 * var(--pw, 1vw)), 32px)' : 14.5;
  return (
    <section data-titres-direct aria-label={entete} style={{ textAlign: 'left', marginTop: gros ? 22 : 10 }}>
      <b style={{ fontSize: gros ? 'clamp(20px, calc(2.4 * var(--pw, 1vw)), 34px)' : 14.5 }}>{entete}</b>
      <ul style={{ listStyle: 'none', margin: '6px 0 0', padding: 0, display: 'grid', gap: gros ? 10 : 4 }}>
        {ORDRE.filter(k => titres.de[k]).map(k => {
          const d = TITRES_DIRECT[k], p = pseudo(titres.de[k].adj, titres.de[k].nom);
          return (
            <li key={k} style={{ fontSize: f, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Pic n={d.pic} t={gros ? 34 : 22} style={{ '--ia': d.couleur, color: d.couleur }}/>
              <b style={{ color: d.couleur }}>{d.nom}</b><span aria-hidden="true">·</span><b>{p.texte}</b>
              <span style={{ color: '#475569' }}>({d.aide})</span>
            </li>);
        })}
      </ul>
    </section>);
}

