// Scènes de la simulation 434 « Rectification et bilan de matière » : schéma d'une colonne de rectification continue (flux et compositions)
// et barres de bilan (le constituant le plus volatil entre et sort : F·z_F = D·x_D + W·x_W).
import { useId } from 'react';

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', VERT = '#15803d', VIOLET = '#7c3aed';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Sub = ({ children }) => <tspan fontSize="0.75em" dy="0.3em">{children}</tspan>;
const Back = () => <tspan dy="-0.3em">{"​"}</tspan>;
const cadre = (W, H) => ({ viewBox: `0 0 ${W} ${H}`, width: '100%', style: { display: 'block', maxWidth: 520, margin: '0 auto', background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0' } });
const eps = (q, ref) => (q > 0 && ref > 0 ? 2.6 + 4.4 * Math.min(1, q / ref) : 4);

// v : textes affichés ({F, zF, xD, xW, D, W, L, V, Lb, Vb}) ; une clé absente ou null = lettre seule ou rien selon `lettres`.
// q : débits numériques pour l'épaisseur des flèches ; foc : flux à surligner en orange ; montre : { reflux, bas, compo }.
export function SvgColonne({ v = {}, q = null, foc = [], montre = {}, titre = 'Colonne de rectification continue', etroit = false }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), { reflux = false, bas = false, compo = true } = montre, ref = q ? q.F : 0;
  const c = k => (foc.includes(k) ? ORANGE : GRIS), tc = k => (foc.includes(k) ? ORANGEF : INK), w = k => (q && q[k] != null ? eps(q[k], ref) : 4), fs = etroit ? 16 : 13.5;
  const mk = k => <marker key={k} id={`${id}${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={c(k)}/></marker>;
  const ar = (k, d) => <path d={d} fill="none" stroke={c(k)} strokeWidth={w(k)} strokeLinejoin="round" markerEnd={`url(#${id}${k})`}/>;
  const txt = (x, y, k, lettre, sub, val, anchor = 'start') => <text x={x} y={y} textAnchor={anchor} fontSize={fs} fontWeight="700" fill={tc(k)} style={halo}>{lettre}{sub ? <Sub>{sub}</Sub> : null}{sub ? <Back/> : null}{val != null && val !== '' ? ` = ${val}` : ''}</text>;
  const aria = `${titre} : l’alimentation F entre au milieu, le distillat D sort en tête après le condenseur, le résidu W sort en pied par le bouilleur${reflux ? ' ; une partie du liquide condensé L retourne en tête et la vapeur V monte' : ''}.`;
  return (
    <svg {...cadre(480, 304)} role="img" aria-label={aria}>
      <defs>{['F', 'D', 'W', 'L', 'V', 'Lb', 'Vb'].map(mk)}</defs>
      {!etroit && <text x="14" y="20" fontSize="14.5" fontWeight="700" fill={INK}>{titre}</text>}
      <rect x="130" y="36" width="70" height="216" rx="10" fill="#f1f5f9" stroke={GRIS} strokeWidth="2"/>
      {[56, 84, 112, 168, 196, 224].map(y => <line key={y} x1="136" x2="194" y1={y} y2={y} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 3"/>)}
      {ar('F', 'M14 148 H126')}
      {txt(14, 138, 'F', 'F', null, v.F)}
      {compo && txt(14, 168, 'F', 'z', 'F', v.zF)}
      <rect x="282" y="40" width="94" height="44" rx="8" fill="#e0f2fe" stroke={BLEU} strokeWidth="2"/><text x="329" y="68" textAnchor="middle" fontSize={etroit ? 15 : 12.5} fontWeight="700" fill={BLEU}>condenseur</text>
      <rect x="282" y="210" width="94" height="44" rx="8" fill="#ffedd5" stroke={ORANGE} strokeWidth="2"/><text x="329" y="238" textAnchor="middle" fontSize={etroit ? 15 : 12.5} fontWeight="700" fill={ORANGEF}>bouilleur</text>
      {ar('V', 'M200 62 H278')}
      {reflux ? txt(239, 52, 'V', 'V', null, v.V, 'middle') : <text x="239" y="52" textAnchor="middle" fontSize={fs - 1} fill={GRIS}>vapeur</text>}
      {ar('D', 'M376 62 H436')}
      {txt(382, 52, 'D', 'D', null, v.D)}
      {compo && txt(382, 82, 'D', 'x', 'D', v.xD)}
      {reflux && <g>{ar('L', 'M329 84 V112 H204')}{txt(336, 106, 'L', 'L', null, v.L)}</g>}
      {bas && <g>{ar('Vb', 'M280 222 H204')}{txt(242, 212, 'Vb', 'V′', null, v.Vb, 'middle')}{ar('Lb', 'M204 244 H278')}{txt(242, 264, 'Lb', 'L′', null, v.Lb, 'middle')}</g>}
      {ar('W', 'M329 254 V292')}
      {txt(338, 270, 'W', 'W', null, v.W)}
      {compo && txt(338, 292, 'W', 'x', 'W', v.xW)}
      <text x="14" y="296" fontSize={etroit ? 14 : 12.5} fill={GRIS}>débits en kmol/h</text>
    </svg>);
}

// Barres de bilan : dessus, ce qui entre (F, dont le constituant volatil F·z_F) ; dessous, ce qui sort (D puis W, dont D·x_D et W·x_W).
// b : { F, zF, D, xD, W, xW } (nombres) ; montre : { sortie } ; les largeurs sont proportionnelles à F.
export function SvgBarresBilan({ b, montre = { sortie: true }, etroit = false, titre = 'Ce qui entre, ce qui sort' }) {
  const X0 = 24, L = 412, fs = etroit ? 16 : 13.5, k = L / b.F, bar = (x, y, tot, vol, nom, col) => <g>
    <rect x={x} y={y} width={tot * k} height="38" rx="6" fill="#e2e8f0" stroke={GRIS} strokeWidth="1.5"/>
    <rect x={x} y={y} width={vol * k} height="38" rx="6" fill={col} fillOpacity="0.85"/>
    <text x={x + tot * k / 2} y={y - 6} textAnchor="middle" fontSize={fs} fontWeight="700" fill={INK} style={halo}>{nom}</text></g>;
  return (
    <svg {...cadre(460, 190)} role="img" aria-label={`${titre} : en haut le débit d’alimentation F dont une part est du constituant le plus volatil ; en bas le distillat D et le résidu W avec leur part de constituant volatil.`}>
      {!etroit && <text x="14" y="20" fontSize="14.5" fontWeight="700" fill={INK}>{titre}</text>}
      {bar(X0, 56, b.F, b.F * b.zF, 'F', BLEU)}
      {montre.sortie && <g>{bar(X0, 128, b.D, b.D * b.xD, 'D', BLEU)}{bar(X0 + b.D * k, 128, b.W, b.W * b.xW, 'W', BLEU)}</g>}
      <rect x="24" y="168" width="14" height="14" rx="3" fill={BLEU} fillOpacity="0.85"/><text x="44" y="180" fontSize={fs - 1} fill={INK}>constituant le plus volatil</text>
      <rect x="236" y="168" width="14" height="14" rx="3" fill="#e2e8f0" stroke={GRIS}/><text x="256" y="180" fontSize={fs - 1} fill={INK}>l’autre constituant</text>
    </svg>);
}
