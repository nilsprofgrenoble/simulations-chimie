// Les cartes à imprimer : deux par feuille A4 (chaque carte = une demi-feuille, 210 × 148,5 mm).
import { bitsDeCarte } from './detecter';

const L = 210, H = 148.5, COTE = 100, C = COTE / 8, X = (L - COTE) / 2, Y = (H - COTE) / 2;
// Lettres autour du marqueur, chacune à l'endroit quand son côté est en haut. Elles restent à plus d'une case du noir (marge blanche nécessaire à la lecture).
const PLACES = [['A', L / 2, 11, 0], ['B', L / 2 + COTE / 2 + 24, H / 2, 90], ['C', L / 2, H - 11, 180], ['D', L / 2 - COTE / 2 - 24, H / 2, -90]];

export function Carte({ numero }) {
  const bits = bitsDeCarte(numero);
  return (
    <svg viewBox={`0 0 ${L} ${H}`} width="100%" role="img" aria-label={`Carte ${numero}`} style={{ display: 'block', background: '#fff' }}>
      <rect x={X} y={Y} width={COTE} height={COTE} fill="#000" />
      {[...bits].map((b, i) => (b === '1' ? <rect key={i} x={X + C * (1 + (i % 6))} y={Y + C * (1 + Math.floor(i / 6))} width={C + 0.05} height={C + 0.05} fill="#fff" /> : null))}
      {PLACES.map(([l, x, y, a]) => <text key={l} x={x} y={y} transform={`rotate(${a} ${x} ${y})`} textAnchor="middle" dominantBaseline="central" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="11">{l}</text>)}
      {[[14, 14, 0], [L - 14, H - 14, 180]].map(([x, y, a]) => <text key={a} x={x} y={y} transform={`rotate(${a} ${x} ${y})`} textAnchor="middle" dominantBaseline="central" fontFamily="Arial, sans-serif" fontSize="9" fill="#444">{numero}</text>)}
    </svg>);
}

// grandes : une carte par feuille (marqueur 1,4 fois plus grand, lisible d'autant plus loin)
export function Planches({ nombre, grandes }) {
  const feuilles = [];
  for (let n = 1; n <= nombre; n += grandes ? 1 : 2) feuilles.push((grandes ? [n] : [n, n + 1]).filter(k => k <= nombre));
  return feuilles.map(f => (
    <div key={f[0]} className={grandes ? 'feuille grande' : 'feuille'}>
      {f.map(n => <Carte key={n} numero={n} />)}
    </div>));
}
