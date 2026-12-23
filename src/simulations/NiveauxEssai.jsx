import { arbreBanque } from "./arbreBanque";
import { KIT } from "../commun";

// Début de l'essai : un bouton par niveau, pour ne pas devoir ouvrir l'arbre des chapitres. Choisit le premier chapitre du niveau.
export function NiveauxEssai({ banque, valeur, onChoisir }) {
  const niveaux = arbreBanque(banque);
  const ids = n => n.rubriques.flatMap(r => r.groupes.flatMap(g => g.chapitres.map(c => c.id)));
  return (
    <div role="group" aria-label="Niveau" data-niveaux-essai style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {niveaux.map(n => {
        const actif = ids(n).includes(valeur);
        return <button key={n.key} type="button" aria-pressed={actif} onClick={() => { if (!actif) onChoisir(ids(n)[0]); }}
          style={{ border: `2px solid ${actif ? '#0b4f94' : KIT.bord}`, background: actif ? '#0b4f94' : '#fff', color: actif ? '#fff' : KIT.txt, borderRadius: 999, padding: '7px 14px', font: '800 14px Inter, system-ui, sans-serif', cursor: 'pointer' }}>{n.label}</button>;
      })}
    </div>);
}
