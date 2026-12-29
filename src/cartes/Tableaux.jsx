// Ce que le professeur voit sur son appareil : combien de cartes par lettre, et ce que chaque carte a répondu.
import { LETTRES, COULEURS } from './lettres';

export function Barres({ reponses, nb }) {
  const comptes = Array.from({ length: nb }, (_, i) => Object.values(reponses).filter(r => r === i).length);
  const max = Math.max(1, ...comptes);
  return (
    <div className="barres">
      {comptes.map((n, i) => <div key={i}><b style={{ background: COULEURS[i] }}>{LETTRES[i]}</b><span><i style={{ width: `${100 * n / max}%`, background: COULEURS[i] }} /></span><strong>{n}</strong></div>)}
    </div>);
}

export function Grille({ nombre, numeros, reponses, attente }) {
  return (
    <div className="grille">
      {(numeros || Array.from({ length: nombre }, (_, i) => i + 1)).map(n => {
        const r = reponses[n];
        return <span key={n} style={r != null ? { background: COULEURS[r], color: '#fff', borderColor: COULEURS[r], opacity: attente?.[n] ? 0.55 : 1 } : undefined}>{n}{r != null && <b>{LETTRES[r]}</b>}</span>;
      })}
    </div>);
}
