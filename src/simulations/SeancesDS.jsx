// Carte élève « préparer un contrôle » : jauge des questions préparées, séance du jour, exercices à refaire.
// La logique est dans parcoursDS.js (testée). Rien n’est ajouté en base.
import { Pic } from '../Pictos';
import { preparation, seances, aRefaire, joursAvant } from '../parcoursDS';

const boite = (bord, fond) => ({ border: `2px solid ${bord}`, background: fond, borderRadius: 14, padding: '10px 12px', display: 'grid', gap: 6, marginTop: 10, textAlign: 'left' });
const titre = { fontSize: 14, fontWeight: 800, color: '#0c1a2e' };
const petit = { fontSize: 13, color: '#475569', lineHeight: 1.45 };
const jourDit = j => j.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

export function Jauge({ d, lignes }) {
  const p = preparation(d, lignes);
  if (!p.total) return null;
  return (
    <div data-jauge style={boite('#86efac', '#f0fdf4')}>
      <div style={titre}><Pic n="target"/> Questions du contrôle préparées : {p.faites.length} sur {p.total}</div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={p.total} aria-valuenow={p.faites.length} aria-label="Questions du contrôle préparées" style={{ display: 'flex', gap: 3 }}>
        {Array.from({ length: p.total }, (_, i) => <i key={i} style={{ flex: 1, height: 10, borderRadius: 3, background: i < p.faites.length ? '#16a34a' : '#dbe7df' }} />)}</div>
      <div style={petit}>Une question compte quand tu as réussi un de ses exercices sans regarder la correction.</div>
    </div>);
}

export function Seance({ liste, echeance, maintenant, ligne }) {
  const s = seances(liste, echeance), k = s.findIndex(x => !x.finie);
  if (k < 0) return null;
  const x = s[k], avance = x.jour && joursAvant(x.jour.toLocaleDateString('sv-SE'), maintenant) > 0;
  return (
    <div data-seance={k + 1} style={boite('#f5a31a', '#fff')}>
      <div style={titre}>Séance {k + 1} sur {s.length} · {x.exos.filter(e => !e.fait).length} exercice{x.exos.filter(e => !e.fait).length > 1 ? 's' : ''} à faire</div>
      {x.jour && <div style={petit}>{avance ? <>Prévue le {jourDit(x.jour)} : tu peux prendre de l’avance.</> : <>C’est le moment de la faire.</>}</div>}
      <div style={petit}><b>La méthode :</b> sur ta feuille, écris les données, la relation, le calcul et la conclusion. Réponds seulement ensuite à l’écran.</div>
      {x.exos.map(e => ligne(e))}
    </div>);
}

export function Refaire({ d, lignes, maintenant, ligne }) {
  const { prets, plusTard } = aRefaire(d, lignes, maintenant);
  if (!prets.length && !plusTard) return null;
  return (
    <div data-refaire style={boite('#93c5fd', '#f3f8fe')}>
      <div style={titre}><Pic n="refresh"/> À refaire sans regarder la correction</div>
      {prets.length > 0 ? <>
        <div style={petit}>Tu les avais réussis avec de l’aide. Refais-les : c’est là qu’on retient.</div>
        {prets.map(cle => ligne({ cle, fait: false }, cle))}
      </> : <div style={petit}>{plusTard} exercice{plusTard > 1 ? 's' : ''} à refaire dans deux jours. Reviens, c’est ce qui fait retenir.</div>}
    </div>);
}
