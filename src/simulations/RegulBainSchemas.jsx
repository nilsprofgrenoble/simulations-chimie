// Cartes « À retenir » de la simulation 384 (régulation d'un bain chauffé). viewBox 300 de large, textes de 12,5 à 16, plafonnées à 320 px.
const C = { bleu: '#0e7490', violet: '#6d28d9', orange: '#c2410c', vert: '#15803d', rouge: '#b91c1c', gris: '#475569', encre: '#0f172a', fond: '#ecfeff' };
const base = { width: '100%', maxWidth: 320, margin: '0 auto', display: 'block', background: 'white', borderRadius: 8, border: '1px solid #d5dfeb', height: 'auto' };
const Fl = ({ x1, y1, x2, y2, c, w = 2 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 7;
  return <g stroke={c} fill={c} strokeWidth={w}><line x1={x1} y1={y1} x2={x2} y2={y2}/><polygon points={`${x2},${y2} ${x2 - L * Math.cos(a - 0.4)},${y2 - L * Math.sin(a - 0.4)} ${x2 - L * Math.cos(a + 0.4)},${y2 - L * Math.sin(a + 0.4)}`} stroke="none"/></g>;
};
const Phrase = ({ y, t, t2 }) => <g><rect x="10" y={y} width="280" height={t2 ? 44 : 30} rx="8" fill={C.fond} stroke={C.bleu}/><text x="150" y={y + 19} textAnchor="middle" fontSize="14" fontWeight="700" fill={C.encre}>{t}</text>{t2 && <text x="150" y={y + 36} textAnchor="middle" fontSize="14" fontWeight="700" fill={C.encre}>{t2}</text>}</g>;

// ---- carte 1 : procédé stable ----
export function CarteProcedeStable() {
  const X = Y => 40 + Y * 2.3, T = t => 150 - (t - 20) * 1.7;
  return (
    <svg viewBox="0 0 300 250" style={base} role="img" aria-label="Caractéristique statique d'un procédé stable : droite croissante T = Ta + G fois Y, qui part de la température de la pièce.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>procédé stable</text>
      <Fl x1="40" y1="150" x2="40" y2="30" c={C.gris}/><Fl x1="40" y1="150" x2="280" y2="150" c={C.gris}/>
      <text x="46" y="38" fontSize="12.5" fill={C.gris}>T (°C)</text><text x="278" y="168" textAnchor="end" fontSize="12.5" fill={C.gris}>Y (%)</text>
      <line x1={X(0)} y1={T(20)} x2={X(100)} y2={T(70)} stroke={C.bleu} strokeWidth="3.2"/>
      <circle cx={X(0)} cy={T(20)} r="4" fill={C.orange}/><text x="48" y="140" fontSize="13" fontWeight="700" fill={C.orange}>Ta = 20 °C</text>
      <line x1={X(40)} y1={T(40)} x2={X(80)} y2={T(40)} stroke={C.gris} strokeDasharray="3 3"/><line x1={X(80)} y1={T(40)} x2={X(80)} y2={T(60)} stroke={C.gris} strokeDasharray="3 3"/>
      <text x={X(60)} y={T(40) + 16} textAnchor="middle" fontSize="12.5" fill={C.gris}>ΔY</text><text x={X(80) + 5} y={T(50)} fontSize="12.5" fill={C.gris}>ΔT</text>
      <text x="40" y="186" fontSize="15" fontWeight="800" fill={C.bleu}>T = Ta + G × Y</text>
      <text x="40" y="204" fontSize="13" fill={C.encre}>G = ΔT / ΔY = 0,50 °C par %</text>
      <Phrase y={212} t="Stable : la température se fixe seule"/>
    </svg>);
}

// ---- carte 2 : point de fonctionnement ----
export function CartePointFonctionnement() {
  const X = Y => 40 + Y * 2.3, T = t => 150 - (t - 20) * 1.7;
  const px = X(20.8), py = T(40.8);
  return (
    <svg viewBox="0 0 300 250" style={base} role="img" aria-label="Point de fonctionnement : intersection de la droite du procédé et de la droite du régulateur P ; l'écart statique est la distance à la consigne.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>régulation P</text>
      <Fl x1="40" y1="150" x2="40" y2="30" c={C.gris}/><Fl x1="40" y1="150" x2="280" y2="150" c={C.gris}/>
      <text x="46" y="38" fontSize="12.5" fill={C.gris}>T</text><text x="278" y="168" textAnchor="end" fontSize="12.5" fill={C.gris}>Y</text>
      <line x1={X(0)} y1={T(20)} x2={X(100)} y2={T(70)} stroke={C.bleu} strokeWidth="3"/><text x="272" y="62" textAnchor="end" fontSize="13" fontWeight="700" fill={C.bleu}>procédé</text>
      <line x1={X(0)} y1={T(45)} x2={X(45)} y2={T(0)} stroke={C.violet} strokeWidth="3"/><text x={X(26)} y={T(24) + 4} fontSize="13" fontWeight="700" fill={C.violet}>régulateur</text>
      <line x1="40" y1={T(45)} x2="280" y2={T(45)} stroke={C.vert} strokeDasharray="4 3"/><text x="278" y={T(45) - 4} textAnchor="end" fontSize="12.5" fill={C.vert}>consigne 45 °C</text>
      <circle cx={px} cy={py} r="5.5" fill={C.orange}/><line x1={px} y1={py} x2={px} y2={T(45)} stroke={C.rouge} strokeWidth="2.4"/>
      <text x={px + 8} y={(py + T(45)) / 2 + 4} fontSize="12.5" fontWeight="700" fill={C.rouge}>ES</text>
      <text x="150" y="186" textAnchor="middle" fontSize="13" fill={C.encre}>Kp = 10 %/°C : T = 40,8 °C, ES = 4,2 °C</text>
      <text x="150" y="204" textAnchor="middle" fontSize="13" fill={C.encre}>ES = (c − Ta) / (1 + G·Kp)</text>
      <Phrase y={212} t="Point de fonctionnement = intersection"/>
    </svg>);
}

// ---- carte 3 : critères de performance ----
export function CarteCriteres() {
  const x0 = 30, y0 = 130;
  const pts = []; for (let i = 0; i <= 100; i++) { const t = i / 100 * 10; const v = i < 8 ? 0 : 1 - Math.exp(-(t - 0.8) / 1.4) * Math.cos((t - 0.8) * 1.3) * 1.0; pts.push([x0 + 8 + i * 2.2, y0 - Math.max(0, v) * 80 * 1.0]); }
  const pic = pts.reduce((a, p) => (p[1] < a[1] ? p : a), pts[0]);
  const yf = y0 - 80, h = 0.05 * 80;
  return (
    <svg viewBox="0 0 300 250" style={base} role="img" aria-label="Réponse à un échelon : écart statique, temps de réponse à 5 pour cent et premier dépassement.">
      <text x="150" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.encre}>trois critères</text>
      <Fl x1={x0} y1={y0 + 5} x2={x0} y2="28" c={C.gris}/><Fl x1={x0} y1={y0 + 5} x2="290" y2={y0 + 5} c={C.gris}/>
      <text x="286" y={y0 + 22} textAnchor="end" fontSize="12.5" fill={C.gris}>temps</text>
      <rect x={x0} y={yf - h} width="258" height={2 * h} fill="#bbf7d0" opacity="0.7"/>
      <line x1={x0} y1={yf - 5} x2="288" y2={yf - 5} stroke={C.vert} strokeDasharray="4 3"/><text x="40" y={yf - 10} fontSize="12.5" fill={C.vert}>consigne</text>
      <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke={C.bleu} strokeWidth="3"/>
      <line x1={pic[0]} y1={pic[1]} x2={pic[0]} y2={yf} stroke={C.violet} strokeWidth="2.2"/><text x={pic[0] + 5} y={pic[1] + 2} fontSize="12.5" fontWeight="700" fill={C.violet}>D₁</text>
      <line x1="195" y1={y0 + 5} x2="195" y2={yf - h} stroke={C.orange} strokeDasharray="3 3"/><text x="195" y={y0 + 22} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.orange}>t₅%</text>
      <text x="150" y="184" textAnchor="middle" fontSize="13" fill={C.encre}><tspan fontWeight="700" fill={C.rouge}>précision</tspan> : écart statique ES</text>
      <text x="150" y="200" textAnchor="middle" fontSize="13" fill={C.encre}><tspan fontWeight="700" fill={C.orange}>rapidité</tspan> : temps de réponse t₅%</text>
      <text x="150" y="216" textAnchor="middle" fontSize="13" fill={C.encre}><tspan fontWeight="700" fill={C.violet}>stabilité</tspan> : dépassement D₁</text>
      <Phrase y={222} t="Précis, rapide, stable"/>
    </svg>);
}

// ---- carte 4 : TOR, P, PI ----
export function CarteComparaison() {
  const w = 86, pan = (x, titre, col, pts, fin) => (
    <g>
      <rect x={x} y="30" width={w} height="86" rx="8" fill="white" stroke={col} strokeWidth="2"/>
      <line x1={x + 6} y1="58" x2={x + w - 6} y2="58" stroke={C.vert} strokeDasharray="3 3"/>
      <polyline points={pts.map(([a, b]) => `${x + 6 + a * (w - 12)},${30 + 80 - b * 60}`).join(' ')} fill="none" stroke={col} strokeWidth="2.6"/>
      <text x={x + w / 2} y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill={col}>{titre}</text>
      <text x={x + w / 2} y="134" textAnchor="middle" fontSize="12.5" fill={C.encre}>{fin[0]}</text>
      <text x={x + w / 2} y="150" textAnchor="middle" fontSize="12.5" fill={C.encre}>{fin[1]}</text>
    </g>);
  const n = 40, tor = [], p = [], pi = [];
  for (let i = 0; i <= n; i++) { const a = i / n; tor.push([a, a < 0.3 ? a / 0.3 * 1.0 : 1 + 0.06 * Math.sin((a - 0.3) * 40)]); p.push([a, 0.86 * (1 - Math.exp(-a * 7))]); pi.push([a, 1 - Math.exp(-a * 4) * Math.cos(a * 7) * 1.0]); }
  return (
    <svg viewBox="0 0 300 250" style={base} role="img" aria-label="Comparaison des régulations tout ou rien, P et PI : oscillation, écart statique, écart nul.">
      {pan(10, 'TOR', C.orange, tor, ['oscille', 'en permanence'])}
      {pan(107, 'P', C.violet, p, ['écart', 'statique'])}
      {pan(204, 'PI', C.vert, pi, ['écart', 'statique nul'])}
      <text x="150" y="172" textAnchor="middle" fontSize="13" fill={C.encre}>Ti trop petit : dépassement</text>
      <text x="150" y="188" textAnchor="middle" fontSize="13" fill={C.encre}>Ti trop grand : réponse lente</text>
      <Phrase y={204} t="L’intégrale annule l’écart statique"/>
    </svg>);
}
