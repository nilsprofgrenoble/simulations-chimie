// Scènes et graphiques de la simulation « Régulation d'un bain chauffé » (sim 384, TSTL SPCL, Systèmes et procédés).
import { nbf, NB, PMAX } from './regulBainModele';

const ENCRE = '#0f172a', GRIS = '#475569', BLEU = '#2563eb', ORANGE = '#ea580c', VERT = '#15803d', VIOLET = '#6d28d9', ROUGE = '#dc2626';
const mix = (a, b, t) => Math.round(a + (b - a) * Math.max(0, Math.min(1, t)));

// Le bain : bécher en verre, eau colorée selon la température, résistance qui rougeoie avec la commande, sonde, régulateur.
// Les flèches de pertes (rouge) ont une épaisseur proportionnelle à la puissance perdue k(T − Ta) ; la chauffe vaut Y × 2 W : à l'équilibre, les deux sont égales.
const rampe = t => { const u = Math.max(0, Math.min(1, t)); return u < 0.5 ? [[147, 197, 253], [253, 230, 138], u * 2] : [[253, 230, 138], [251, 146, 60], (u - 0.5) * 2]; };
const eau = T => { const [a, b, f] = rampe((T - 15) / 65); return `rgb(${mix(a[0], b[0], f)},${mix(a[1], b[1], f)},${mix(a[2], b[2], f)})`; };
export function BainScene({ T = 20, m = 20, Y = 0, Ta = 20, k = 4, mode = 'p', c = null, aria }) {
  const Pch = Y * PMAX / 100, Pp = Math.max(0, k * (T - Ta)), pn = Math.min(1, Pp / PMAX), ferme = k < 5;
  const equilibre = Pch > 5 && Math.abs(Pch - Pp) <= 0.05 * Pch + 1;
  const bobine = Array.from({ length: 8 }, (_, i) => `${78 + i * 12},${i % 2 ? 168 : 182}`).join(' ');
  const lueur = Y / 100;
  return (
    <svg viewBox="0 0 360 250" role="img" aria-label={aria || `Bain d’eau à ${nbf(T, 1)} degrés chauffé par une résistance à ${nbf(Y, 0)} pour cent de sa puissance, dans une pièce à ${nbf(Ta, 0)} degrés.`}
      style={{ width: '100%', maxWidth: 400, height: 'auto', display: 'block', margin: '0 auto' }}>
      <rect x="4" y="6" width="352" height="238" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <text x="16" y="26" fontSize="13" fontWeight="700" fill={GRIS}>pièce : {nbf(Ta, 0)}{NB}°C</text>
      {/* bécher, eau, surface */}
      <path d="M63 88 H177 V186 Q177 192 171 192 H69 Q63 192 63 186 Z" fill={eau(T)}/>
      <path d="M63 88 Q78 83 92 88 T120 88 T148 88 T177 88" fill="none" stroke="white" strokeWidth="2" opacity="0.8"/>
      <path d="M58 72 V188 Q58 198 68 198 H172 Q182 198 182 188 V72" fill="none" stroke="#64748b" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      {ferme ? <rect x="54" y="64" width="132" height="7" rx="3" fill="#94a3b8" stroke="#64748b" strokeWidth="1.4"/>
        : [78, 120, 162].map(x => <g key={x} opacity={0.3 + 0.7 * pn}><path d={`M${x} 80 q-5 -7 0 -14 t0 -14`} fill="none" stroke={ROUGE} strokeWidth={1.6 + 2.2 * pn} strokeLinecap="round"/></g>)}
      {/* résistance chauffante */}
      {Y > 3 && <polyline points={bobine} fill="none" stroke="#fb923c" strokeWidth={8 + 6 * lueur} strokeLinejoin="round" strokeLinecap="round" opacity={0.18 + 0.3 * lueur}/>}
      <polyline points={bobine} fill="none" stroke={Y > 3 ? ORANGE : '#94a3b8'} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"/>
      {/* température de l'eau */}
      <rect x="66" y="96" width="64" height="24" rx="8" fill="white" opacity="0.88"/>
      <text x="98" y="113.5" textAnchor="middle" fontSize="15" fontWeight="800" fill={ENCRE}>{nbf(T, 1)}{NB}°C</text>
      {/* pertes vers la pièce */}
      {[104, 132, 160].map(y => <g key={y} opacity={0.3 + 0.7 * pn}><line x1="56" y1={y} x2={50 - 36 * pn} y2={y} stroke={ROUGE} strokeWidth={1.8 + 3.4 * pn} strokeLinecap="round"/><polygon points={`${46 - 36 * pn},${y} ${55 - 36 * pn},${y - 5 - 3 * pn} ${55 - 36 * pn},${y + 5 + 3 * pn}`} fill={ROUGE}/></g>)}
      {/* sonde */}
      <rect x="136" y="44" width="7" height="104" rx="3" fill="#e2e8f0" stroke={GRIS} strokeWidth="1.6"/>
      <circle cx="139.5" cy="150" r="6.5" fill={eau(Math.max(T, 20) + 25)} stroke={GRIS} strokeWidth="1.6"/>
      <text x="130" y="52" textAnchor="end" fontSize="12" fill={GRIS} fontWeight="700">sonde</text>
      {/* régulateur */}
      <rect x="214" y="38" width="136" height="92" rx="10" fill="white" stroke={VIOLET} strokeWidth="2.8"/>
      <text x="282" y="58" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={VIOLET}>Régulateur</text>
      <text x="282" y="75" textAnchor="middle" fontSize="12" fill={GRIS}>{mode === 'tor' ? 'tout ou rien' : mode === 'pi' ? 'PI' : mode === 'manuel' ? 'commande manuelle' : 'P'}{c != null && mode !== 'manuel' ? ` · consigne ${nbf(c, 0)}${NB}°C` : ''}</text>
      <text x="282" y="93" textAnchor="middle" fontSize="12.5" fill={GRIS}>mesure {nbf(m, 1)}{NB}°C</text>
      <rect x="232" y="102" width="100" height="16" rx="5" fill="#ede9fe"/><rect x="232" y="102" width={Y} height="16" rx="5" fill="#c4b5fd"/>
      <text x="282" y="114.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4c1d95">Y = {nbf(Y, 0)}{NB}%</text>
      {/* fils : mesure vers le régulateur, commande vers la résistance */}
      <polyline points="139.5,44 139.5,30 232,30 232,36" fill="none" stroke={GRIS} strokeWidth="2.2" strokeLinejoin="round"/>
      <polygon points="232,38 227,29 237,29" fill={GRIS}/>
      <text x="186" y="24" textAnchor="middle" fontSize="11.5" fill={GRIS}>mesure</text>
      <polyline points="282,130 282,175 168,175" fill="none" stroke={ORANGE} strokeWidth="2.2" strokeLinejoin="round"/>
      <polygon points="162,175 172,170 172,180" fill={ORANGE}/>
      <text x="274" y="153" textAnchor="end" fontSize="11.5" fill={VIOLET} fontWeight="700">commande Y</text>
      {/* bilan de puissance */}
      <text x="16" y="222" fontSize="12.5" fontWeight="700" fill={ORANGE}>chauffe : {nbf(Pch, 0)}{NB}W</text>
      <text x="16" y="238" fontSize="12.5" fontWeight="700" fill={ROUGE}>pertes : {nbf(Pp, 0)}{NB}W</text>
      {equilibre && <g><rect x="150" y="208" width="190" height="28" rx="8" fill="#dcfce7" stroke="#16a34a"/><text x="245" y="226" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#166534">équilibre : chauffe = pertes</text></g>}
    </svg>);
}

// Axes communs
const Axe = ({ x0, y0, x1, y1, ticksX, ticksY, X, Y, fmtX = v => v, fmtY = v => v, nomX, nomY, grille = true }) => (
  <g>
    {grille && ticksY.map(v => <line key={`gy${v}`} x1={x0} y1={Y(v)} x2={x1} y2={Y(v)} stroke="#e8edf3"/>)}
    {grille && ticksX.map(v => <line key={`gx${v}`} x1={X(v)} y1={y1} x2={X(v)} y2={y0} stroke="#f1f5f9"/>)}
    <line x1={x0} y1={y0} x2={x1} y2={y0} stroke={ENCRE} strokeWidth="1.6"/><line x1={x0} y1={y0} x2={x0} y2={y1} stroke={ENCRE} strokeWidth="1.6"/>
    {ticksX.map(v => <text key={`tx${v}`} x={X(v)} y={y0 + 16} fontSize="12.5" fill={GRIS} textAnchor="middle">{fmtX(v)}</text>)}
    {ticksY.map(v => <text key={`ty${v}`} x={x0 - 6} y={Y(v) + 4} fontSize="12.5" fill={GRIS} textAnchor="end">{fmtY(v)}</text>)}
    <text x={(x0 + x1) / 2} y={y0 + 34} fontSize="13" fontWeight="700" fill={ENCRE} textAnchor="middle">{nomX}</text>
    <text x={14} y={(y0 + y1) / 2} fontSize="13" fontWeight="700" fill={ENCRE} textAnchor="middle" transform={`rotate(-90 14 ${(y0 + y1) / 2})`}>{nomY}</text>
  </g>);

// Température de l'eau et commande au cours du temps (temps en minutes)
export function CourbesTemps({ images, tCur, duree = 3600, c1, c0, bande = null, t5 = null, tmin = 30, tmax = 60, montreMesure = false, aria }) {
  const W = 480, l = 52, r = 12, hT = 190, hY = 70, g = 38, y0 = 12 + hT, yy0 = y0 + g + hY;
  const X = t => l + t / duree * (W - l - r), YT = v => 12 + (1 - (v - tmin) / (tmax - tmin)) * hT, YY = v => y0 + g + (1 - v / 100) * hY;
  const vis = images.filter(f => f.t <= tCur);
  const ch = (f, Yf) => vis.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)},${Yf(f(p)).toFixed(1)}`).join(' ');
  const tt = Array.from({ length: 7 }, (_, i) => i * duree / 6), tv = []; for (let v = Math.ceil(tmin / 5) * 5; v <= tmax; v += 5) tv.push(v);
  return (
    <svg viewBox={`0 0 ${W} ${yy0 + 40}`} role="img" aria-label={aria || 'Température de l’eau et commande de la résistance en fonction du temps.'} style={{ width: '100%', height: 'auto', display: 'block', background: 'white', borderRadius: 8, border: '1px solid #cbd5e1' }}>
      <Axe x0={l} y0={y0} x1={W - r} y1={12} ticksX={[]} ticksY={tv} X={X} Y={YT} nomX="" nomY="T (°C)"/>
      <Axe x0={l} y0={yy0} x1={W - r} y1={y0 + g} ticksX={tt} ticksY={[0, 50, 100]} X={X} Y={YY} fmtX={v => Math.round(v / 60)} nomX="temps (min)" nomY="Y (%)"/>
      {bande && <rect x={l} y={YT(bande.Tf + bande.demi)} width={W - l - r} height={Math.max(1, YT(bande.Tf - bande.demi) - YT(bande.Tf + bande.demi))} fill="#bbf7d0" opacity="0.55"/>}
      {c0 != null && c0 !== c1 && <line x1={l} y1={YT(c0)} x2={W - r} y2={YT(c0)} stroke="#94a3b8" strokeDasharray="2 4"/>}
      {c1 != null && <line x1={l} y1={YT(c1)} x2={W - r} y2={YT(c1)} stroke={VERT} strokeWidth="1.8" strokeDasharray="6 4"/>}
      {c1 != null && <text x={W - r - 4} y={YT(c1) - 5} fontSize="12" fontWeight="700" fill={VERT} textAnchor="end">consigne {nbf(c1, 0)}{NB}°C</text>}
      {bande && <text x={W - r - 4} y={YT(bande.Tf - bande.demi) + 14} fontSize="11.5" fill={VERT} textAnchor="end">bande ±5 %</text>}
      {montreMesure && <path d={ch(p => p.m, YT)} fill="none" stroke={ORANGE} strokeWidth="1.6"/>}
      <path d={ch(p => p.T, YT)} fill="none" stroke={BLEU} strokeWidth="2.6"/>
      <path d={ch(p => p.Y, YY)} fill="none" stroke={VIOLET} strokeWidth="2.2"/>
      {t5 != null && <line x1={X(t5)} y1={12} x2={X(t5)} y2={y0} stroke={VERT} strokeDasharray="3 3"/>}
      <line x1={X(tCur)} y1={12} x2={X(tCur)} y2={yy0} stroke="#f59e0b" strokeWidth="1.5"/>
    </svg>);
}

// Caractéristiques statiques : T en fonction de la commande Y (axe horizontal), procédé et régulateur ; point de fonctionnement
export function CarteStatique({ Ta = 20, G = 0.5, c = null, Kp = null, points = [], montreProcede = true, montrePF = false, pf = null, montreXp = false, repereY = null, aria }) {
  const W = 460, l = 54, r = 14, t0 = 14, b0 = 196, Tmin = 10, Tmax = 80;
  const X = y => l + y / 100 * (W - l - r), Y = T => t0 + (1 - (T - Tmin) / (Tmax - Tmin)) * (b0 - t0);
  const proc = `${X(0)},${Y(Ta)} ${X(100)},${Y(Ta + G * 100)}`;
  const reg = c != null && Kp != null ? `${X(0)},${Y(c)} ${X(100)},${Y(c - 100 / Kp)}` : null;
  return (
    <svg viewBox={`0 0 ${W} ${b0 + 42}`} role="img" aria-label={aria || 'Caractéristiques statiques : température de l’eau en fonction de la commande, pour le procédé et pour le régulateur.'} style={{ width: '100%', height: 'auto', display: 'block', background: 'white', borderRadius: 8, border: '1px solid #cbd5e1' }}>
      <Axe x0={l} y0={b0} x1={W - r} y1={t0} ticksX={[0, 20, 40, 60, 80, 100]} ticksY={[10, 20, 30, 40, 50, 60, 70, 80]} X={X} Y={Y} nomX="commande Y (%)" nomY="T (°C)"/>
      {montreProcede && <><polyline points={proc} fill="none" stroke={BLEU} strokeWidth="2.8"/><text x={X(100) - 6} y={Y(Ta + G * 100) - 8} fontSize="12.5" fontWeight="700" fill={BLEU} textAnchor="end">procédé</text></>}
      {reg && <><polyline points={reg} fill="none" stroke={VIOLET} strokeWidth="2.8"/><text x={X(100) - 6} y={Y(c - 100 / Kp) + 16} fontSize="12.5" fontWeight="700" fill={VIOLET} textAnchor="end">régulateur</text>
        <line x1={l} y1={Y(c)} x2={X(0)} y2={Y(c)} stroke={VERT} strokeWidth="1.8" strokeDasharray="5 4"/><text x={l + 6} y={Y(c) - 5} fontSize="12" fontWeight="700" fill={VERT}>consigne {nbf(c, 0)}{NB}°C</text></>}
      {montreXp && reg && <g><line x1={X(100) + 3} y1={Y(c)} x2={X(100) + 3} y2={Y(c - 100 / Kp)} stroke={VIOLET} strokeWidth="2"/><text x={X(100) - 40} y={(Y(c) + Y(c - 100 / Kp)) / 2} fontSize="12" fill={VIOLET} textAnchor="end">Xp = {nbf(100 / Kp, 1)}{NB}°C</text></g>}
      {repereY != null && <g><line x1={X(repereY)} y1={t0} x2={X(repereY)} y2={b0} stroke="#f59e0b" strokeWidth="1.6"/>{montreProcede && <circle cx={X(repereY)} cy={Y(Ta + G * repereY)} r="4.5" fill={BLEU}/>}{reg && <circle cx={X(repereY)} cy={Y(c - repereY / Kp)} r="4.5" fill={VIOLET}/>}</g>}
      {points.map((p, i) => <circle key={i} cx={X(p.Y)} cy={Y(p.T)} r="5.5" fill={BLEU} stroke="white" strokeWidth="1.6"/>)}
      {montrePF && pf && <g>
        <line x1={X(pf.Y)} y1={Y(pf.T)} x2={X(pf.Y)} y2={b0} stroke={ENCRE} strokeDasharray="3 3"/><line x1={l} y1={Y(pf.T)} x2={X(pf.Y)} y2={Y(pf.T)} stroke={ENCRE} strokeDasharray="3 3"/>
        <circle cx={X(pf.Y)} cy={Y(pf.T)} r="7" fill={ENCRE} stroke="white" strokeWidth="2"/>
        {pf.ES > 0.05 && c != null && <g><line x1={l + 30} y1={Y(pf.T)} x2={l + 30} y2={Y(c)} stroke={VERT} strokeWidth="2.4"/><polygon points={`${l + 30},${Y(c)} ${l + 25},${Y(c) + 8} ${l + 35},${Y(c) + 8}`} fill={VERT}/><text x={l + 38} y={(Y(pf.T) + Y(c)) / 2 + 4} fontSize="12.5" fontWeight="800" fill={VERT}>ES</text></g>}
      </g>}
    </svg>);
}
