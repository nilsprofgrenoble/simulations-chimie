// Scène animée de la simulation 370 : la « cascade » des masses de produit, de la masse théorique au produit purifié et sec.
import { useRef } from "react";
import { useEtroit } from "./exploAnim";
import * as M from "./rdtPurModele";

const CSS = `
.rd-bar { cursor: pointer; outline: none; }
.rd-bar:focus-visible rect.rd-sel { stroke: #1d4ed8; stroke-width: 3; }
`;
const NOMS = ['masse théorique', 'après la réaction', 'après la filtration', 'après la recristallisation', 'produit sec et purifié'];
const COUL = ['#94a3b8', '#60a5fa', '#38bdf8', '#a78bfa', '#16a34a'];
// m : 5 masses (g) ; avance : 0 à 1 ; montre : nombre de barres affichables (1 à 5) ; focus : indice mis en valeur ; onBarre(i)
export function CascadeScene({ m, avance = 1, montre = 5, focus = null, onBarre = null, valeurs = true, pertes = true, noms = null }) {
  const ref = useRef(null), etroit = useEtroit(ref, 560), fs = etroit ? 17 : 14;
  const W = 560, X0 = etroit ? 150 : 190, XL = W - X0 - (etroit ? 74 : 92), BH = 38, GAP = 26, H = 30 + 5 * (BH + GAP);
  const sc = XL / (Math.max(...m.slice(0, montre)) * 1.02);
  const lab = noms || (etroit ? ['théorique', 'réaction', 'filtration', 'recristall.', 'produit sec'] : NOMS);
  return (
    <div ref={ref}>
      <style>{CSS}</style>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxWidth: 640, margin: '0 auto' }} role="img"
        aria-label={`Masses de produit à chaque étape : ${m.slice(0, montre).map((v, i) => `${(noms || NOMS)[i]} ${M.nb(v, 1)} grammes`).join(' ; ')}.`}>
        <rect width={W} height={H} fill="#f8fafc"/>
        {m.slice(0, 5).map((v, i) => {
          if (i >= montre) return null;
          const y = 16 + i * (BH + GAP), p = Math.min(1, Math.max(0, avance * 5 - i)), w = v * sc * (i === 0 ? 1 : p);
          const act = focus === i;
          return (
            <g key={i} className={onBarre ? 'rd-bar' : undefined} role={onBarre ? 'button' : undefined} tabIndex={onBarre ? 0 : undefined} aria-label={onBarre ? `Étape : ${(noms || NOMS)[i]}` : undefined}
              onClick={onBarre ? () => onBarre(i) : undefined} onKeyDown={onBarre ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onBarre(i); } } : undefined}>
              <text x={X0 - 10} y={y + BH / 2 + 5} textAnchor="end" fontSize={fs} fontWeight="800" fill={act ? '#c2410c' : '#0f172a'}>{lab[i]}</text>
              <rect className="rd-sel" x={X0} y={y} width={Math.max(...m.slice(0, montre)) * sc} height={BH} rx="6" fill="#e2e8f0" stroke={act ? '#c2410c' : 'none'} strokeWidth="3"/>
              <rect x={X0} y={y} width={w} height={BH} rx="6" fill={COUL[i]}/>
              {pertes && i > 0 && p > 0.99 && <rect x={X0 + v * sc} y={y} width={(m[i - 1] - v) * sc} height={BH} fill="#fecaca" opacity="0.9"/>}
              {valeurs && p > 0.98 && <text x={X0 + Math.max(w, 0) + (pertes && i > 0 ? (m[i - 1] - v) * sc : 0) + 8} y={y + BH / 2 + 5} fontSize={fs} fontWeight="800" fill="#0f172a">{M.nb(v, 1)} g</text>}
              {pertes && i > 0 && p > 0.99 && (m[i - 1] - v) * sc > 40 && <text x={X0 + v * sc + (m[i - 1] - v) * sc / 2} y={y + BH / 2 + 5} textAnchor="middle" fontSize={fs - 1} fontWeight="800" fill="#b91c1c">perdu</text>}
            </g>);
        })}
      </svg>
    </div>);
}
