// Cartes « À retenir » de la simulation 346 (interférences des deux faisceaux, codage 0/1, profondeur d’un creux) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const BLEU = '#2563eb', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#be123c', MARINE = '#0369a1';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const onde = (x0, y, ph, c, L = 100, lp = 25, A = 9) => { const pts = []; for (let x = 0; x <= L; x += 2) pts.push(`${x0 + x},${(y - A * Math.sin(2 * Math.PI * x / lp - ph)).toFixed(1)}`); return <polyline points={pts.join(' ')} fill="none" stroke={c} strokeWidth="2.2"/>; };
const somme = (x0, y, ph, L = 100, lp = 25, A = 9) => { const pts = []; for (let x = 0; x <= L; x += 2) pts.push(`${x0 + x},${(y - A * (Math.sin(2 * Math.PI * x / lp) + Math.sin(2 * Math.PI * x / lp - ph))).toFixed(1)}`); return <polyline points={pts.join(' ')} fill="none" stroke="#0f172a" strokeWidth="2.6"/>; };

export function SvgInterfCarte() {
  return cadre('Deux faisceaux réfléchis, l’un sur le plat, l’autre au fond du creux. Si la différence de chemin vaut un nombre entier de longueurs d’onde, ils sont en phase : interférence constructive, signal fort. Si elle vaut une demi-longueur d’onde, ils sont en opposition : interférence destructive, signal faible.', 236,
    <g>{t(150, 22, 'deux faisceaux qui interfèrent', { gras: true, size: 12.5 })}
      {[[20, 0, 'différence de chemin', 'δ = λm', 'en phase : signal fort', VERT], [160, Math.PI, 'différence de chemin', 'δ = λm / 2', 'opposition : signal faible', ROUGE]].map(([x, ph, , d, res, c], k) => <g key={k}>
        {t(x + 60, 50, d, { gras: true, size: 11.5 })}
        {onde(x + 10, 80, 0, BLEU, 100)}{onde(x + 10, 110, ph, ORANGE, 100)}{somme(x + 10, 150, ph, 100)}
        {t(x + 60, 184, res, { gras: true, size: 11, fill: c })}</g>)}
      {t(150, 214, 'constructive : amplitudes qui s’ajoutent ; destructive : elles s’annulent', { size: 10.5, fill: K.gris })}</g>);
}
export function SvgCodageCarte() {
  const niv = [0, 0, 1, 1, 0, 1, 1], b = [0, 1, 0, 1, 1, 0], w = 38, x0 = 17;
  return cadre('Codage d’une piste : le bit lu vaut 1 quand le spot passe d’un plat à un creux ou d’un creux à un plat, car les deux faisceaux interfèrent de façon destructive ; il vaut 0 sinon.', 236,
    <g>{t(150, 22, 'lecture d’une piste', { gras: true, size: 12.5 })}
      <rect x={x0} y="40" width={7 * w} height="46" rx="6" fill="#e2e8f0" stroke="#94a3b8"/>
      {niv.map((v, i) => v ? <rect key={i} x={x0 + i * w + 2} y="46" width={w - 4} height="34" rx="6" fill="#475569"/> : null)}
      {niv.map((v, i) => <g key={i}>{t(x0 + (i + 0.5) * w, 68, v ? 'creux' : 'plat', { size: 9.5, fill: v ? '#e2e8f0' : '#64748b' })}</g>)}
      {b.map((v, i) => <g key={i}><line x1={x0 + (i + 1) * w} x2={x0 + (i + 1) * w} y1="86" y2="112" stroke="#cbd5e1" strokeDasharray="2 3"/>{t(x0 + (i + 1) * w, 134, String(v), { gras: true, size: 18, fill: v ? ROUGE : VERT })}</g>)}
      {t(150, 166, 'changement de niveau : bit 1', { gras: true, size: 11.5, fill: ROUGE })}{t(150, 186, 'même niveau : bit 0', { gras: true, size: 11.5, fill: VERT })}
      {t(150, 212, 'bord = interférence destructive = signal faible', { size: 11, fill: K.gris })}</g>);
}
export function SvgProfondeurCarte() {
  return cadre('Profondeur d’un creux : la différence de chemin est 2p. Pour une interférence destructive elle vaut λm sur 2, avec λm = λ divisé par n, donc p = λ divisé par 4n.', 236,
    <g>{t(150, 22, 'profondeur d’un creux', { gras: true, size: 12.5 })}
      <path d="M 20,70 L 110,70 L 110,104 L 190,104 L 190,70 L 280,70" fill="none" stroke="#94a3b8" strokeWidth="8"/><path d="M 20,70 L 110,70 L 110,104 L 190,104 L 190,70 L 280,70" fill="none" stroke="#e2e8f0" strokeWidth="3.5"/>
      <rect x="20" y="40" width="260" height="30" fill="rgba(125,211,252,0.25)"/><text x="30" y="56" fontSize="10.5" fill={MARINE}>milieu d’indice n</text>
      <line x1="210" x2="210" y1="70" y2="104" stroke={VERT} strokeWidth="2"/>{t(222, 92, 'p', { gras: true, size: 13, fill: VERT })}
      {t(150, 134, 'λm = λ / n        δ = 2p', { gras: true, size: 13 })}{t(150, 160, 'destructive : 2p = λm / 2', { gras: true, size: 12.5, fill: ROUGE })}
      {t(150, 188, 'p = λm / 4 = λ / (4 n)', { gras: true, size: 14, fill: VERT })}{t(150, 214, 'λ : longueur d’onde dans le vide', { size: 11, fill: K.gris })}</g>);
}
export function DopSchema({ type2: type = 'coupe' }) {
  if (type === 'piste') return cadre('Une piste vue de dessus : une succession de plats et de creux, avec le spot du laser.', 150,
    <g><rect x="20" y="44" width="260" height="46" rx="6" fill="#e2e8f0" stroke="#94a3b8"/>{[[56, 70], [150, 70], [220, 40]].map(([x, w], k) => <rect key={k} x={x} y="50" width={w} height="34" rx="9" fill="#475569"/>)}
      <circle cx="150" cy="67" r="20" fill="rgba(220,38,38,0.28)" stroke="#dc2626" strokeWidth="2.2"/>{t(150, 36, 'spot laser', { size: 10.5, fill: '#dc2626', gras: true })}{t(85, 112, 'creux', { size: 10.5 })}{t(30, 112, 'plat', { size: 10.5 })}</g>);
  return cadre('Coupe d’une piste : un faisceau est réfléchi sur le plat, l’autre au fond du creux de profondeur p, dans un milieu d’indice n.', 150,
    <g><path d="M 20,92 L 120,92 L 120,116 L 190,116 L 190,92 L 280,92" fill="none" stroke="#94a3b8" strokeWidth="8"/><path d="M 20,92 L 120,92 L 120,116 L 190,116 L 190,92 L 280,92" fill="none" stroke="#e2e8f0" strokeWidth="3.5"/>
      <rect x="20" y="52" width="260" height="40" fill="rgba(125,211,252,0.25)"/>{t(70, 74, 'milieu d’indice n', { size: 10.5, fill: MARINE })}
      {[[104, BLEU, 92], [136, ORANGE, 116]].map(([x, c, y]) => <g key={x}><line x1={x} x2={x} y1="30" y2={y} stroke={c} strokeWidth="2.6"/><line x1={x + 8} x2={x + 8} y1={y} y2="30" stroke={c} strokeWidth="2.6"/></g>)}
      <line x1="206" x2="206" y1="92" y2="116" stroke={VERT} strokeWidth="2"/>{t(218, 108, 'p', { size: 12, fill: VERT, gras: true })}{t(150, 138, 'creux', { size: 10.5, fill: K.gris })}</g>);
}
