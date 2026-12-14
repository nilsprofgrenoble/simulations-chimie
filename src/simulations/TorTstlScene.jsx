// Scène et cartes « À retenir » de la simulation 429 « Régulation tout ou rien : seuils, hystérésis et courbe T(t) » (terminale STL).
// Enceinte (incubateur) chauffée par une lampe, commandée par un relais : dessin pur. Les graphiques T(t), la caractéristique et le
// programme viennent de TorScene.jsx.
import * as M from "./torTstlModele";
import { K, svgStyle } from "./schemaOutils";

const nb = M.nbf;
const TXT = '#0f172a', GRIS = '#475569', ORANGE = '#ea580c', BLEU = '#2563eb', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed';
const halo = { stroke: '#ffffff', strokeWidth: 3.5, paintOrder: 'stroke' };

const couleurAir = T => { const k = Math.max(0, Math.min(1, (T - 18) / 22)); const r = Math.round(224 + k * (254 - 224)), g = Math.round(242 + k * (215 - 242)), b = Math.round(254 + k * (170 - 254)); return `rgb(${r},${g},${b})`; };

// ---------- enceinte chauffée par une lampe, relais, microcontrôleur ----------
export function EnceinteScene({ T, m, y, P, aria, lampe, voyant }) {
  // lampe : fraction de la puissance réellement cédée (0 à 1), inertielle ; sans elle, la lampe suit directement le relais
  const chaud = lampe === undefined ? !!y : lampe > 0.12, lum = lampe === undefined ? 1 : Math.min(1, lampe);
  return (
    <svg viewBox="0 0 400 262" width="100%" role="img" aria-label={aria} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <defs>
        <filter id="tt-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.2"/></filter>
        <radialGradient id="tt-lampe" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#fef9c3"/><stop offset="0.6" stopColor="#fde047"/><stop offset="1" stopColor="#f59e0b"/></radialGradient>
      </defs>
      <rect x="0" y="0" width="400" height="262" rx="14" fill="#f8fafc"/>
      <rect x="0" y="238" width="400" height="24" fill="#e7e5e4"/>
      {/* enceinte : air, parois, porte vitrée, étagère et boîtes */}
      <g filter="url(#tt-ombre)"><rect x="28" y="46" width="152" height="188" rx="10" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.4"/></g>
      <rect x="38" y="56" width="132" height="168" rx="5" fill={couleurAir(T)}/>
      <rect x="38" y="130" width="132" height="5" fill="#94a3b8"/>
      {[48, 84, 120].map(x => <g key={x}><ellipse cx={x + 12} cy="124" rx="13" ry="6" fill="#fff" stroke="#94a3b8"/><ellipse cx={x + 12} cy="122" rx="9" ry="3" fill="#bbf7d0"/></g>)}
      {/* lampe chauffante au fond */}
      <rect x="95" y="203" width="20" height="14" rx="3" fill="#475569"/>
      <circle cx="105" cy="194" r="15" fill={chaud ? 'url(#tt-lampe)' : '#e5e7eb'} stroke={chaud ? '#b45309' : '#64748b'} strokeWidth="1.8" opacity={chaud ? 0.55 + 0.45 * lum : 1}/>
      <path d="M 98 198 q 3 -10 7 0 t 7 0" fill="none" stroke={chaud ? '#b45309' : '#64748b'} strokeWidth="1.6"/>
      {chaud && <circle className="tr-lueur" cx="105" cy="194" r="25" fill="#fde047" opacity={0.12 + 0.28 * lum}/>}
      {chaud && [64, 86, 105, 126, 148].map((x, i) => <path key={x} className="tr-bulle" style={{ animationDelay: `${-i * 0.33}s` }} d={`M ${x} 176 q 5 -6 0 -12`} fill="none" stroke={ORANGE} strokeWidth="2.2" strokeLinecap="round" opacity="0.8"/>)}
      {/* sonde (thermistance) */}
      <circle cx="152" cy="86" r="6" fill="#475569" stroke="#0f172a"/>
      <path d="M 152 80 V 62 Q 152 52 164 52 H 196 Q 210 52 210 44" fill="none" stroke="#111827" strokeWidth="2.2"/>
      <text x="150" y="108" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={GRIS} {...halo}>sonde</text>
      <text x="104" y="252" textAnchor="middle" fontSize="13" fontWeight="800" fill={TXT}>enceinte chauffée</text>
      {/* microcontrôleur */}
      <g filter="url(#tt-ombre)"><rect x="212" y="34" width="110" height="66" rx="8" fill="#166534" stroke="#052e16" strokeWidth="1.4"/></g>
      <rect x="220" y="42" width="94" height="28" rx="4" fill="#1f2937"/>
      <text x="267" y="62" textAnchor="middle" fontSize="15" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#bef264">{`${nb(m, 1)} °C`}</text>
      <text x="267" y="90" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#dcfce7">microcontrôleur</text>
      {voyant !== undefined && <g><circle cx="360" cy="58" r="14" fill={voyant ? '#ef4444' : '#e5e7eb'} stroke={voyant ? '#991b1b' : '#64748b'} strokeWidth="2"/>
        {voyant && <circle className="tr-lueur" cx="360" cy="58" r="22" fill="#ef4444" opacity="0.28"/>}
        <text x="360" y="90" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={voyant ? ROUGE : GRIS} {...halo}>{voyant ? 'allumé' : 'voyant'}</text></g>}
      {/* relais */}
      <path d="M 267 100 V 132" stroke="#111827" strokeWidth="2.2"/>
      <g filter="url(#tt-ombre)"><rect x="222" y="132" width="90" height="64" rx="8" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.6"/></g>
      {[0, 1, 2, 3].map(i => <path key={i} d={`M 236 ${146 + i * 9} q 8 4 0 9`} fill="none" stroke="#b45309" strokeWidth="2"/>)}
      <circle cx="262" cy="176" r="3" fill="#111827"/><circle cx="296" cy="176" r="3" fill="#111827"/>
      <line x1="262" y1="176" x2={y ? 296 : 290} y2={y ? 176 : 156} stroke="#111827" strokeWidth="2.6" strokeLinecap="round"/>
      <text x="300" y="250" textAnchor="middle" fontSize="13" fontWeight="800" fill={y ? ORANGE : GRIS} {...halo}>{`relais ${y ? 'fermé' : 'ouvert'}`}</text>
      {/* secteur et fils vers la lampe */}
      <rect x="326" y="138" width="72" height="42" rx="6" fill="#fef3c7" stroke="#b45309"/>
      <text x="362" y="155" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={TXT}>secteur</text>
      <text x="362" y="172" textAnchor="middle" fontSize="11.5" fill={GRIS}>{`lampe ${P} W`}</text>
      <path d="M 296 176 H 326" stroke="#111827" strokeWidth="2"/>
      <path d="M 362 180 V 230 H 105 V 217" fill="none" stroke={y ? ORANGE : '#111827'} strokeWidth="2"/>
      <path d="M 262 176 V 226 H 118 Q 112 226 112 220 V 208" fill="none" stroke="#111827" strokeWidth="2" opacity="0.6"/>
    </svg>);
}

// ---------- cartes « À retenir » (cas général, viewBox de 300 de large, textes de 12,5 à 15, maxWidth 320) ----------
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const halo2 = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const fleche = (x1, y1, x2, y2, c = '#64748b', w = 2) => { const a = Math.atan2(y2 - y1, x2 - x1), l = 7; return (<g><line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={c} strokeWidth={w}/>
  <polygon points={`${x2},${y2} ${x2 - l * Math.cos(a - 0.45)},${y2 - l * Math.sin(a - 0.45)} ${x2 - l * Math.cos(a + 0.45)},${y2 - l * Math.sin(a + 0.45)}`} fill={c}/></g>); };

// Carte « Lire une courbe T(t) » : seuils, extrêmes, durée de chauffe, période (cas général, aucune valeur de la simulation)
export function SvgLireCourbeCarte() {
  // courbe de principe : T oscille entre deux extrêmes, autour de deux seuils ; la commande est en créneaux
  const X0 = 40, X1 = 284, yH = 58, yB = 100, yMax = 46, yMin = 112;
  const T = `M ${X0} 104 L 62 ${yMin} L 112 ${yMax} L 170 ${yMin} L 220 ${yMax} L 268 ${yMin}`;
  const cmd = `M ${X0} 190 H 62 V 164 H 112 V 190 H 170 V 164 H 220 V 190 H 268 V 164`;
  return cadre('Lire une courbe de régulation tout ou rien : la température oscille autour des deux seuils, qu’elle dépasse un peu à cause de l’inertie. La commande du relais est en créneaux : sa mise en marche a lieu au seuil bas, son arrêt au seuil haut. La période est la durée entre deux mises en marche.', 252, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Lire une courbe T(t)</text>
    <line x1={X0} y1={yH} x2={X1} y2={yH} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="6 4"/>
    <line x1={X0} y1={yB} x2={X1} y2={yB} stroke={VIOLET} strokeWidth="1.8" strokeDasharray="6 4"/>
    <text x={X1} y={yH - 5} textAnchor="end" fontSize="12.5" fontWeight="800" fill={ORANGE}>seuil haut</text>
    <text x={X1} y={yB + 15} textAnchor="end" fontSize="12.5" fontWeight="800" fill={VIOLET}>seuil bas</text>
    <path d={T} fill="none" stroke={BLEU} strokeWidth="2.8" strokeLinejoin="round"/>
    <text x="118" y={yMax - 4} fontSize="12.5" fontWeight="700" fill={BLEU}>T max</text>
    <text x="176" y={yMin + 14} fontSize="12.5" fontWeight="700" fill={BLEU}>T min</text>
    <path d={cmd} fill="none" stroke={VERT} strokeWidth="2.4"/>
    <text x="44" y="158" fontSize="12.5" fontWeight="700" fill={VERT}>relais en marche</text>
    {/* période : de la 1re à la 2e mise en marche */}
    {fleche(112, 208, 220, 208, K.txt, 1.8)}{fleche(220, 208, 112, 208, K.txt, 1.8)}
    <text x="166" y="228" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={K.txt}>période</text>
    <text x="166" y="244" textAnchor="middle" fontSize="12" fill={K.txt}>(entre deux mises en marche)</text>
  </g>);
}

// Carte « Seuils centrés ou non autour de la consigne »
export function SvgSeuilsCentresCarte() {
  const cas = (x, titre, hb, hh, tm, c, ok) => (<g>
    <text x={x + 62} y="48" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={c}>{titre}</text>
    <rect x={x} y="60" width="124" height="104" rx="8" fill="#fff" stroke={K.clair}/>
    <line x1={x + 8} y1="112" x2={x + 116} y2="112" stroke={K.txt} strokeWidth="1.6" strokeDasharray="2 4"/>
    <text x={x + 114} y="108" textAnchor="end" fontSize="12" fontWeight="700" fill={K.txt} {...halo2}>consigne</text>
    <line x1={x + 8} y1={hh} x2={x + 116} y2={hh} stroke={ORANGE} strokeWidth="1.8" strokeDasharray="6 4"/>
    <line x1={x + 8} y1={hb} x2={x + 116} y2={hb} stroke={VIOLET} strokeWidth="1.8" strokeDasharray="6 4"/>
    <path d={`M ${x + 8} ${hb + 8} L ${x + 28} ${hh + 4} L ${x + 52} ${hb + 8} L ${x + 76} ${hh + 4} L ${x + 100} ${hb + 8} L ${x + 116} ${hh + 4}`} fill="none" stroke={BLEU} strokeWidth="2.6" strokeLinejoin="round"/>
    <line x1={x + 8} y1={tm} x2={x + 116} y2={tm} stroke={c} strokeWidth="2"/>
    <text x={x + 62} y="186" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={c}>{ok}</text></g>);
  return cadre('Choisir les seuils autour de la consigne : des seuils centrés sur la consigne donnent une température moyenne égale à la consigne ; des seuils tous deux au-dessus de la consigne décalent la température moyenne vers le haut.', 232, <g>
    <text x="150" y="24" textAnchor="middle" fontSize="14.5" fontWeight="800" fill={K.txt}>Seuils et consigne</text>
    {cas(14, 'centrés', 128, 96, 112, VERT, 'moyenne = consigne')}
    {cas(162, 'décalés', 112, 80, 96, ROUGE, 'moyenne > consigne')}
    <text x="150" y="212" textAnchor="middle" fontSize="12.5" fill={K.txt}>moyenne ≈ milieu des deux seuils</text>
    <text x="150" y="228" textAnchor="middle" fontSize="12" fill={K.txt}> </text>
  </g>);
}
