// Scènes, cartes et schémas d'exercices de la simulation 478 « Pile à combustible : du dihydrogène à l'électricité » (terminale STI2D).
// Électrons, ions, pôles, équations : Sti2dPileCommun.jsx. Avancée des particules : ph, en unités de dessin (voir « Chorégraphie » dans sti2dPacModele.js).
import { useId } from "react";
import { KIT } from "../commun";
import { Electron, Ion, Pole, T, Fleche, SVG, haut, borner, melange, reste, sur, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti2dPacModele";

const { NB, PAS, TRAJET, PHI } = M;
// ══════════ 1. Molécules (hydrogène blanc, oxygène rouge) ══════════
const At = ({ x, y, r, o }) => <g><circle cx={x} cy={y} r={r} fill={o ? '#dc2626' : '#ffffff'} stroke={o ? '#7f1d1d' : '#475569'} strokeWidth="1.6"/><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.25} fill="#fff" opacity={o ? 0.55 : 0.9}/></g>;
export const MolH2 = ({ x, y, a = 0, k = 1, op = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`} opacity={op}><At x={-6.5} y={0} r={8.5}/><At x={6.5} y={0} r={8.5}/></g>;
export const MolO2 = ({ x, y, a = 0, k = 1, op = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`} opacity={op}><At x={-8} y={0} r={11} o/><At x={8} y={0} r={11} o/></g>;
export const MolEau = ({ x, y, a = 0, k = 1, op = 1 }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`} opacity={op}><At x={-10} y={7.5} r={7.5}/><At x={10} y={7.5} r={7.5}/><At x={0} y={0} r={11} o/></g>;
const Goutte = ({ x, y, k = 1, op = 1 }) => <path transform={`translate(${x} ${y}) scale(${k})`} opacity={op} d="M0,-9 C5,-2 6.5,1 6.5,4.5 A6.5,6.5 0 0 1 -6.5,4.5 C-6.5,1 -5,-2 0,-9 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5"/>;

// ══════════ 2. La cellule en coupe ══════════
// ph : avancée ; montre : { ions, circuit, o2, eau } ; noms : étiquettes anode, membrane, cathode ; poles, sens (flèches) ; miroir : anode à droite ; reperes : lettres à la place des noms
export function SceneCellule({ ph = 0, t = 0, etroit, montre = {}, noms = true, poles = false, sens = false, miroir = false, gaz = true, percee = false, bouchee = false, reperes = null, fige = false, arret = false, maxWidth = 540, marge }) {
  const id = useId().replace(/:/g, ''), W = 460, H = 392, mg = marge ?? haut(etroit), X = x => (miroir ? W - x : x);
  const { ions = true, circuit = true, o2 = true, eau = true } = montre;
  const y0 = 170, y1 = 334, spot = n => (reste(n, 2) ? 290 : 220), xa = 150, xc = 310, yF = 86, Lf = 84 + 160 + 84, bord = (v, a, b) => borner((v - a) / 14) * borner((b - v) / 14);
  const objets = [], devant = [];
  // Dihydrogène : un toutes les deux avancées d'électron ; il se sépare à τ = 0
  for (let j = Math.floor((ph - 700) / (2 * PAS)); j <= Math.ceil((ph + TRAJET.h2) / (2 * PAS)); j++) {
    const tau = ph - 2 * PAS * j, y = spot(j), mr = Math.floor(j / 2), yr = spot(mr), rang = reste(j, 2);
    if (tau >= -TRAJET.h2 && tau < 0) { const [x, yy] = sur([[-16, 194], [76, 194], [76, y], [xa - 6, y]], 1 + tau / TRAJET.h2); objets.push(<MolH2 key={`h${j}`} x={X(x)} y={yy} a={30 * Math.sin(t * 1.1 + j)}/>); }
    if (ions && tau >= 0) for (const i of [0, 1]) {
      const fin = 4 * PAS * mr + PHI - 2 * PAS * j; if (tau >= fin) continue;
      const u = borner(tau / TRAJET.hplus), place = rang * 2 + i, bx = xc - 24, by = yr + (place - 1.5) * 21, yd = y + (i ? 13 : -13);
      if (!o2 && u >= 1) continue;
      objets.push(<Ion key={`p${j}${i}`} x={X(melange(xa + 6, bx, u))} y={melange(yd, by, u) + 2 * Math.sin(t * 2 + j + i * 2)} nom="H⁺" couleur={ORANGE} opacite={o2 ? 1 : borner((1 - u) * 6)}/>);
    }
  }
  // Électrons : dans l'anode, dans le fil, dans la cathode, puis captés
  if (circuit) for (let k = Math.floor((ph - 700) / PAS); k <= Math.floor(ph / PAS); k++) {
    const tau = ph - PAS * k, j = Math.floor(k / 2), y = spot(j), arrive = 2 * TRAJET.monte + Lf, mr = Math.ceil((PAS * k + arrive - PHI) / (4 * PAS)), yr = spot(mr), fin = 4 * PAS * mr + PHI - PAS * k;
    let p;
    if (tau < TRAJET.monte) p = sur([[xa - 8, y], [xa, y0 - 2]], tau / TRAJET.monte);
    else if (tau < TRAJET.monte + Lf) p = sur([[xa, y0 - 2], [xa, yF], [xc, yF], [xc, y0 - 2]], (tau - TRAJET.monte) / Lf);
    else if (!o2) continue;
    else if (tau < fin) { const r = reste(k + 3 - (4 * mr - Math.floor((arrive - PHI) / PAS)), 4), cible = [xc + 22, yr + (r - 1.5) * 15]; p = sur([[xc, y0 - 2], cible], (tau - TRAJET.monte - Lf) / TRAJET.monte); }
    else continue;
    devant.push(<Electron key={`e${k}`} x={X(p[0])} y={p[1]} r={6.5}/>);
  }
  // Dioxygène et eau
  if (o2) for (let m = Math.floor((ph - PHI - 400) / (4 * PAS)); m <= Math.ceil((ph - PHI + 400) / (4 * PAS)); m++) {
    const tau = ph - (4 * PAS * m + PHI), yr = spot(m), avant = TRAJET.h2 + TRAJET.attend;
    if (tau >= -avant && tau < 0) { const [x, y] = sur([[476, 194], [378, 194], [378, yr], [xc + 2, yr]], (tau + avant) / TRAJET.h2); objets.push(<MolO2 key={`o${m}`} x={X(x)} y={y} a={90 + (tau < -TRAJET.attend ? 60 * Math.sin(t + m) : 0)}/>); }
    if (tau >= 0 && tau < 26) devant.push(<circle key={`f${m}`} cx={X(xc)} cy={yr} r={14 + tau} fill="#fde047" opacity={0.75 * (1 - tau / 26)}/>);
    if (eau) for (const i of [0, 1]) { const v = tau - i * 34; if (tau >= 0 && v < TRAJET.eau) { const [x, y] = sur([[xc, yr + (i ? 15 : -15)], [398, yr], [398, 312], [480, 312]], Math.max(0, v) / TRAJET.eau); devant.push(<MolEau key={`w${m}${i}`} x={X(x)} y={y} op={bord(TRAJET.eau - Math.max(0, v), 0, 999)}/>); } }
  }
  const zone = (x, w, f, op = 1) => <rect x={miroir ? W - x - w : x} y={y0} width={w} height={y1 - y0} fill={f} opacity={op}/>;
  const tuyau = (x, y, f) => <g><rect x={miroir ? W - x - 44 : x} y={y - 15} width="44" height="30" fill={f}/><path d={`M${miroir ? W - x - 44 : x},${y - 15} h44 M${miroir ? W - x - 44 : x},${y + 15} h44`} stroke="#64748b" strokeWidth="3"/></g>;
  const tourne = arret ? 0 : (ph * 1.6) % 360, xe = [70, 186], xi = [390, 274];
  return (
    <svg viewBox={`0 ${-mg} ${W} ${H + mg}`} role="img" data-scene-cellule="1" style={{ ...SVG, maxWidth, background: '#f8fafc' }}
      aria-label={reperes ? 'Cellule de pile à combustible en coupe, avec des repères à identifier.' : `Cellule de pile à combustible en coupe. Le dihydrogène arrive ${miroir ? 'à droite' : 'à gauche'}${noms ? `, à l’anode${o2 ? ' ; le dioxygène de l’air arrive de l’autre côté, à la cathode' : ''}` : ''}.${ions ? ' Des ions H⁺ traversent la membrane.' : ''}${circuit ? ' Des électrons passent par le fil et le moteur.' : ''}${o2 && eau ? ' De l’eau sort.' : ''}`}>
      <defs>
        <pattern id={`${id}c`} width="11" height="11" patternUnits="userSpaceOnUse"><rect width="11" height="11" fill="#475569"/><circle cx="3" cy="3" r="2.1" fill="#1e293b"/><circle cx="8.5" cy="7.5" r="2.3" fill="#1e293b"/><circle cx="3" cy="9" r="1" fill="#94a3b8"/></pattern>
        <clipPath id={`${id}k`}><rect x="0" y="60" width={W} height="284"/></clipPath>
      </defs>
      {/* corps de la cellule */}
      {tuyau(0, 194, '#fdf2f8')}{tuyau(416, 194, '#e0f2fe')}{tuyau(416, 312, '#e0f2fe')}
      {zone(40, 78, '#fdf2f8')}{zone(118, 64, `url(#${id}c)`)}{zone(182, 96, '#fde9b8')}{zone(278, 64, `url(#${id}c)`)}{zone(342, 78, '#e0f2fe')}
      <path d={`M${X(182)},${y0} V${y1} M${X(278)},${y0} V${y1}`} stroke="#b7791f" strokeWidth="2"/>
      {percee && <path d={`M${X(180)},246 l14,-7 l16,5 l18,-6 l18,7 l16,-5 l18,6 v20 l-16,6 l-18,-6 l-16,5 l-18,-6 l-16,6 l-16,-5 Z`} fill="#f8fafc" stroke={ROUGE} strokeWidth="2.5"/>}
      <path d={`M${X(40)},${y0} V179 M${X(40)},209 V${y1} M${X(420)},${y0} V179 M${X(420)},209 V297 M${X(420)},327 V${y1}`} stroke="#64748b" strokeWidth="6"/><path d={`M37,${y0} H423 M37,${y1} H423`} stroke="#64748b" strokeWidth="6"/>
      {bouchee && <g><path d={`M${X(444)},181 v26`} stroke={ROUGE} strokeWidth="13"/><path d={`M${X(444) - 5},188 l10,12 m0,-12 l-10,12`} stroke="#fff" strokeWidth="2.6"/></g>}
      {/* circuit extérieur */}
      <path d={`M${xa},${y0} V${yF} H${xc} V${y0}`} fill="none" stroke="#334155" strokeWidth="5" strokeLinejoin="round"/>
      {!fige && <g clipPath={`url(#${id}k)`}>{objets}{devant}</g>}
      <g transform={`translate(230 ${yF})`}><circle r="31" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/><g transform={`rotate(${tourne})`}>{[0, 60, 120, 180, 240, 300].map(a => <rect key={a} x="-5" y="-26" width="10" height="15" rx="2.5" fill="#b4562a" transform={`rotate(${a})`}/>)}<circle r="10" fill="#475569"/><path d="M0,-10 V-3" stroke="#fff" strokeWidth="3"/></g></g>
      {!reperes && <T x={230} y={46}>moteur</T>}
      {sens && <g><Fleche x1={X(xe[0])} x2={X(xe[1])} y1={58} c={VERT}/><T x={X(118)} y={44} c={VERT}>électrons</T><Fleche x1={X(xi[0])} x2={X(xi[1])} y1={58} c={ORANGE}/><T x={X(340)} y={44} c={ORANGE}>courant I</T></g>}
      {gaz && <><T x={X(62)} y={158}>H₂</T>{(o2 || reperes) && <T x={X(394)} y={158}>air (O₂)</T>}</>}
      {gaz && o2 && eau && !reperes && <T x={X(438)} y={352} c={BLEU}>eau</T>}
      {poles && <><Pole x={X(178)} y={140}/><Pole x={X(282)} y={140} plus/></>}
      {noms && !reperes && <><T x={X(142)} y={358}>anode</T><T x={230} y={358} c="#92580c">membrane</T><T x={X(322)} y={358}>cathode</T></>}
      {reperes && reperes.map(([l, x, y, vx, vy]) => <g key={l}><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="2"/><circle cx={vx} cy={vy} r="4" fill={ENCRE} stroke="#fff" strokeWidth="1.5"/><circle cx={x} cy={y} r="14" fill="#fff" stroke={ENCRE} strokeWidth="2.2"/><T x={x} y={y + 6} halo={false}>{l}</T></g>)}
      {!fige && <g transform="translate(0 378)">{[[<MolH2 key="m" x={0} y={0} k={0.8}/>, 'H₂', 34], ...(ions ? [[<circle key="m" r="9" fill={ORANGE}/>, 'H⁺', 118]] : []), ...(circuit ? [[<Electron key="m" x={0} y={0}/>, 'e⁻', 198]] : []), ...(o2 ? [[<MolO2 key="m" x={0} y={0} k={0.75}/>, 'O₂', 272]] : []), ...(o2 && eau ? [[<MolEau key="m" x={0} y={-3} k={0.75}/>, 'H₂O', 356]] : [])].map(([g, n, x]) => <g key={n} transform={`translate(${x} 0)`}>{g}<T x={18} y={5} s={15} a="start" c={GRIS}>{n}</T></g>)}</g>}
    </svg>);
}

// ══════════ 3. Le vélo ══════════
const bille = 'round';
function Jambe({ hx, hy, fx, fy, l1, l2, c, fonce }) {
  const d = Math.min(Math.hypot(fx - hx, fy - hy), l1 + l2 - 0.5), a = Math.atan2(fy - hy, fx - hx), b = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), kx = hx + l1 * Math.cos(a - b), ky = hy + l1 * Math.sin(a - b);
  return <g strokeLinecap={bille} strokeLinejoin={bille} fill="none"><path d={`M${hx},${hy} L${kx},${ky} L${fx},${fy - 4}`} stroke={fonce} strokeWidth="17"/><path d={`M${hx},${hy} L${kx},${ky} L${fx},${fy - 4}`} stroke={c} strokeWidth="13"/><path d={`M${fx - 7},${fy} h17`} stroke="#1f2937" strokeWidth="9"/></g>;
}
const Roue = ({ x, y, r, a }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="none" stroke="#1f2937" strokeWidth="6.5"/><circle r={r - 5} fill="none" stroke="#cbd5e1" strokeWidth="2.5"/><g transform={`rotate(${a})`}>{Array.from({ length: 9 }, (_, i) => <line key={i} x1="0" y1={-(r - 6)} x2="0" y2={r - 6} stroke="#94a3b8" strokeWidth="1.2" transform={`rotate(${i * 20})`}/>)}<circle cx="0" cy={-(r - 9)} r="3" fill={ORANGE}/></g></g>;
// batterie : une batterie sur le cadre à la place de la cartouche et de la pile (sim 479) ; cycliste : false = vélo à l'arrêt sur sa béquille ; branche : garage et chargeur mural
// d : distance parcourue (unités de dessin) ; niveau : cartouche (0 à 1) ; gouttes : avancée ou null ; pente en % (exagérée au dessin)
export function SceneVelo({ batterie = false, cycliste = true, branche = false, d = 0, niveau = 1, gouttes = null, pente = 0, moteur = true, etiquettes = {}, etroit, poignee, maxWidth = 560, refSvg, gestes = {} }) {
  const W = 460, H = 326, id = useId().replace(/:/g, ''), sol = 250, R = 50, aR = d / R * 180 / Math.PI, ped = d / 58, bx = 208, by = 204, cr = 19, rot = -pente * 2.4;
  const p1 = [bx + cr * Math.cos(ped), by + cr * Math.sin(ped)], p2 = [bx - cr * Math.cos(ped), by - cr * Math.sin(ped)];
  const arbres = [0, 170, 330, 500].map((x, i) => [reste(x - d * 0.35, 660) - 90, i]), traits = Array.from({ length: 9 }, (_, i) => reste(i * 80 - d, 720) - 120);
  const { pile = 'pile à combustible', cartouche = 'cartouche de H₂', air = false, sortie = null } = etiquettes;
  return (
    <svg ref={refSvg} viewBox={`0 ${-34 - haut(etroit)} ${W} ${H + 34 + haut(etroit)}`} role={poignee ? 'group' : 'img'} data-scene-velo="1" style={{ ...SVG, maxWidth, background: '#eaf5fc', touchAction: poignee ? 'pan-y' : 'manipulation' }} {...gestes}
      aria-label={batterie ? `Un vélo électrique ${branche ? 'à l’arrêt, branché à son chargeur' : 'roule'}. Sa batterie, sur le cadre, est chargée à ${Math.round(niveau * 100)} %${branche ? '' : ' et alimente le moteur de la roue arrière'}.` : `Un vélo électrique à hydrogène roule. Dans le cadre, une cartouche de dihydrogène remplie à ${Math.round(niveau * 100)} % et une pile à combustible${moteur ? ' qui alimente le moteur de la roue arrière' : ' ; le moteur est au repos'}.`}>
      <defs><linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="0.45" stopColor="#7dd3fc"/><stop offset="1" stopColor="#0284c7"/></linearGradient><clipPath id={`${id}b`}><rect x="0" y="-13" width="92" height="26" rx="12"/></clipPath></defs>
      {branche ? <g><rect x="-300" y="-90" width="1060" height="340" fill="#efe6da"/>{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M-300,${-30 + i * 56} H760`} stroke="#ddd0be" strokeWidth="2"/>)}</g> : <>
      <circle cx="408" cy="4" r="17" fill="#fde68a"/>
      <path d="M-10,190 Q70,118 160,176 T330,160 T480,176 V330 H-10 Z" fill="#cfe6c4"/>
      {arbres.map(([x, i]) => <g key={i} transform={`translate(${x} ${206 - (i % 2) * 10}) scale(${i % 2 ? 0.8 : 1})`}><rect x="-4" y="-22" width="8" height="34" fill="#92653f"/><circle cy="-42" r="25" fill="#86b97a"/><circle cx="-13" cy="-31" r="15" fill="#79ad6d"/></g>)}</>}
      <g transform={`rotate(${rot} 225 ${sol})`}>
        <rect x="-300" y={sol - 10} width="1060" height="160" fill={branche ? '#b8ada0' : '#a9cc98'}/><rect x="-300" y={sol} width="1060" height="34" fill={branche ? '#8d8378' : '#64748b'}/>{!branche && traits.map((x, i) => <rect key={i} x={x} y={sol + 15} width="36" height="4" fill="#f8fafc"/>)}
        {/* jambe et pédale du fond */}
        {cycliste ? <Jambe hx={176} hy={92} fx={p2[0]} fy={p2[1]} l1={68} l2={70} c="#33507e" fonce="#1e293b"/> : <path d={`M202,196 L184,${sol}`} stroke="#334155" strokeWidth="5" strokeLinecap="round"/>}
        <Roue x={118} y={sol - R - 3} r={R} a={aR}/><Roue x={332} y={sol - R - 3} r={R} a={aR}/>
        {/* moteur dans le moyeu arrière */}
        <circle cx="118" cy={sol - R - 3} r="17" fill={moteur ? '#f59e0b' : '#94a3b8'} stroke="#334155" strokeWidth="3"/><g transform={`translate(118 ${sol - R - 3}) rotate(${aR})`}>{[0, 90, 180, 270].map(a => <circle key={a} cx="10" r="2.2" fill="#334155" transform={`rotate(${a})`}/>)}</g>
        {/* cadre */}
        <g fill="none" stroke="#1d4ed8" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"><path d={`M118,${sol - R - 3} L${bx},${by} L186,112 Z`} strokeWidth="6.5"/><path d={`M186,112 L302,108 M${bx},${by} L183,98`}/><path d={`M298,92 L310,136 L332,${sol - R - 3}`} strokeWidth="7.5"/><path d={`M308,132 L${bx},${by}`}/></g>
        <path d="M298,94 L294,80 L312,76" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/><path d="M160,95 Q182,86 204,94 L200,101 H168 Z" fill="#1f2937"/>
        {batterie && <g><g transform="translate(300 134) rotate(142.5)"><rect x="6" y="-14" width="100" height="28" rx="7" fill="#1f2937" stroke="#0f172a" strokeWidth="2.4"/><rect x="13" y="-8" width="80" height="16" rx="3" fill="#f8fafc"/><rect x={13 + 80 * (1 - borner(niveau))} y="-8" width={80 * borner(niveau)} height="16" rx="3" fill={niveau > 0.25 ? '#22c55e' : '#f59e0b'}/><path d="M33,-8 v16 M53,-8 v16 M73,-8 v16" stroke="#1f2937" strokeWidth="2"/></g><path d={`M212,190 L176,196 L128,${sol - R - 8}`} fill="none" stroke="#f59e0b" strokeWidth="3.2" strokeLinejoin="round"/></g>}
        {!batterie && <>
        {/* cartouche le long du cadre */}
        <g transform="translate(300 134) rotate(142.5)"><rect x="4" y="-13" width="92" height="26" rx="12" fill="#f8fafc" stroke="#334155" strokeWidth="2.6"/><g transform="translate(4 0)" clipPath={`url(#${id}b)`}><rect x={92 * (1 - borner(niveau))} y="-13" width={92 * borner(niveau)} height="26" fill={`url(#${id}a)`}/></g><rect x="4" y="-13" width="92" height="26" rx="12" fill="none" stroke="#334155" strokeWidth="2.6"/><rect x="95" y="-6" width="9" height="12" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.6"/></g>
        {/* pile à combustible */}
        <path d="M222,196 Q222,176 226,158" fill="none" stroke="#64748b" strokeWidth="4"/>
        <g><rect x="197" y="119" width="58" height="40" rx="6" fill="#0f766e" stroke="#134e4a" strokeWidth="2.6"/>{Array.from({ length: 8 }, (_, i) => <line key={i} x1={204 + i * 6.3} x2={204 + i * 6.3} y1="125" y2="153" stroke="#99f6e4" strokeWidth="2"/>)}</g>
        <path d={`M197,146 L176,160 L122,${sol - R - 20}`} fill="none" stroke="#f59e0b" strokeWidth="3.2" strokeLinejoin="round"/></>}
        {gouttes !== null && [0, 1].map(i => { const u = reste(gouttes / 150 + i * 0.5, 1); return <Goutte key={i} x={222 - 34 * u * u} y={206 + 40 * u * u} op={borner((1 - u) * 6)}/>; })}
        {/* pédalier et jambe de devant */}
        <circle cx={bx} cy={by} r="12" fill="#e2e8f0" stroke="#334155" strokeWidth="2.6"/><path d={`M${p2[0]},${p2[1]} L${p1[0]},${p1[1]}`} stroke="#334155" strokeWidth="5" strokeLinecap="round"/>
        {cycliste && <><Jambe hx={178} hy={90} fx={p1[0]} fy={p1[1]} l1={68} l2={70} c="#3f63a0" fonce="#1e3a5f"/>
        {/* buste, bras, tête casquée */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M178,84 L214,26" stroke="#9a3412" strokeWidth="34"/><path d="M178,84 L214,26" stroke="#ea580c" strokeWidth="30"/><path d="M218,30 L254,68 L302,76" stroke="#9a3412" strokeWidth="15"/><path d="M218,30 L254,68 L298,76" stroke="#f97316" strokeWidth="11.5"/><circle cx="304" cy="76" r="6.5" fill="#e8b48f" stroke="#7c4a2d" strokeWidth="1.5"/></g>
        <path d="M222,16 L228,4" stroke="#e8b48f" strokeWidth="13" strokeLinecap="round"/><circle cx="234" cy="-8" r="15.5" fill="#e8b48f" stroke="#7c4a2d" strokeWidth="1.5"/><path d="M216,-9 Q217,-29 236,-29 Q253,-28 254,-12 Q236,-17 216,-9 Z" fill="#0f766e" stroke="#134e4a" strokeWidth="1.6"/><circle cx="243" cy="-7" r="1.8" fill={ENCRE}/><path d="M241,1 q4,1 6,-2" fill="none" stroke="#7c4a2d" strokeWidth="1.6" strokeLinecap="round"/></>}
        {poignee && <g {...poignee.props} role="slider" tabIndex={0} className="fo-poignee" data-poignee="pente" aria-label="Pente de la route" aria-valuemin={M.PENTES.min} aria-valuemax={M.PENTES.max} aria-valuenow={pente} aria-valuetext={`${M.nbf(pente, 1)} %`} style={{ touchAction: 'none', cursor: 'grab' }}>
          <rect x="396" y={sol - 34} width="64" height="78" fill="transparent"/>{poignee.invite && <circle cx="432" cy={sol + 5} r="22" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx="432" cy={sol + 5} r="17" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M432,${sol - 6} v22 m-6,-16 l6,-7 l6,7 m-12,10 l6,7 l6,-7`} fill="none" stroke={ORANGE} strokeWidth="2.8" strokeLinejoin="round"/></g>}
      </g>
      {batterie && <g><path d="M368,46 L368,96 L282,149" fill="none" stroke={ENCRE} strokeWidth="1.8"/><circle cx="282" cy="149" r="3" fill={ENCRE}/><T x={452} y={38} a="end" c={VERT}>batterie {Math.round(niveau * 100)}{NB}%</T>{!branche && <g><path d="M60,112 L60,150 L108,192" fill="none" stroke={ENCRE} strokeWidth="1.8"/><circle cx="108" cy="192" r="3" fill={ENCRE}/><T x={60} y={104} c="#b45309">moteur</T></g>}</g>}
      {branche && <g><path d="M74,62 C74,150 96,60 150,96 S196,214 224,186" fill="none" stroke="#fff" strokeWidth="7"/><path d="M74,62 C74,150 96,60 150,96 S196,214 224,186" fill="none" stroke="#334155" strokeWidth="4"/><rect x="34" y="4" width="80" height="58" rx="9" fill="#e2e8f0" stroke="#334155" strokeWidth="3"/><path d="M78,12 l-13,20 h10 l-5,18 l16,-22 h-10 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" strokeLinejoin="round"/><circle cx="102" cy="50" r="4.5" fill="#22c55e"/><T x={122} y={32} a="start" c={BLEU}>chargeur</T></g>}
      {!batterie && pile && <g><path d="M112,62 L112,84 L200,130" fill="none" stroke={ENCRE} strokeWidth="1.8"/><circle cx="200" cy="130" r="3" fill={ENCRE}/><T x={6} y={40} a="start" c="#0f766e">{pile.split(' à ')[0]}{pile.includes(' à ') ? ' à' : ''}</T>{pile.includes(' à ') && <T x={6} y={59} a="start" c="#0f766e">{pile.split(' à ')[1]}</T>}</g>}
      {!batterie && cartouche && <g><path d="M368,66 L368,96 L292,152" fill="none" stroke={ENCRE} strokeWidth="1.8"/><circle cx="292" cy="152" r="3" fill={ENCRE}/><T x={452} y={42} a="end" c={BLEU}>{cartouche.split(' de ')[0]}</T><T x={452} y={61} a="end" c={BLEU}>{`de ${cartouche.split(' de ')[1]}`}</T></g>}
      {air && <g><Fleche x1={44} x2={104} y1={112} y2={122} c={ROUGE}/><T x={6} y={104} a="start" c={ROUGE}>O₂ de l’air</T></g>}
      {sortie && <T x={228} y={H - 12} c={BLEU} s={17}>{sortie}</T>}
    </svg>);
}

// ══════════ 4. La chaîne énergétique ══════════
export function SceneChaine({ t = 0, etroit, reponse = true }) {
  const flux = (x1, x2, y, c, v = 34) => <g><line x1={x1} x2={x2 - 9} y1={y} y2={y} stroke={c} strokeWidth="13" opacity="0.28"/><path d={`M${x2},${y} l-14,-13 v26 Z`} fill={c} opacity="0.55"/>{[0, 1, 2].map(i => { const u = reste(t * v / (x2 - x1) + i / 3, 1); return <circle key={i} cx={melange(x1 + 6, x2 - 14, u)} cy={y} r="5" fill={c}/>; })}</g>;
  const perte = x => <g><path d={`M${x},138 v38`} stroke={ROUGE} strokeWidth="9" opacity="0.28"/><path d={`M${x},190 l-10,-13 h20 Z`} fill={ROUGE} opacity="0.55"/><circle cx={x} cy={140 + 34 * reste(t * 0.7 + x / 300, 1)} r="4.5" fill={ROUGE}/></g>;
  const conv = (x, a, b, c) => <g><circle cx={x} cy="100" r="38" fill="#fff" stroke={c} strokeWidth="3.5"/>{b ? <><T x={x} y={98} s={15} halo={false}>{a}</T><T x={x} y={115} s={15} halo={false}>{b}</T></> : <T x={x} y={106} halo={false}>{a}</T>}</g>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 460 ${232 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 560, background: '#f8fafc' }} aria-label={`Chaîne énergétique du vélo : la pile à combustible reçoit ${reponse ? 'de l’énergie chimique et fournit de l’énergie électrique' : 'une énergie à trouver et en fournit une autre à trouver'} ; le moteur fournit de l’énergie mécanique. Une partie est perdue en énergie thermique.`}>
      {flux(8, 100, 100, BLEU)}{conv(142, 'pile', '', '#0f766e')}{flux(184, 278, 100, '#d97706')}{conv(320, 'moteur', '', '#d97706')}{flux(362, 454, 100, VERT)}{perte(142)}{perte(320)}
      <T x={54} y={50} s={15} c={BLEU}>énergie</T><T x={54} y={68} s={15} c={BLEU}>{reponse ? 'chimique' : '?'}</T><T x={230} y={50} s={15} c="#b45309">énergie</T><T x={230} y={68} s={15} c="#b45309">{reponse ? 'électrique' : '?'}</T><T x={407} y={50} s={15} c={VERT}>énergie</T><T x={407} y={68} s={15} c={VERT}>mécanique</T>
      <T x={231} y={214} s={15} c={ROUGE}>énergie thermique (pertes)</T>
    </svg>);
}

// ══════════ 5. Le banc d'essai : une seule cellule, ampèremètre, chronomètre, bouteille sur une balance ══════════
export function SceneBanc({ I = 6, minutes = 10, ph = 0, etroit, masse = '412,3', chrono }) {
  const W = 460, H = 286, m = Math.floor(chrono ?? minutes), s = Math.floor(((chrono ?? minutes) - m) * 60), ecran = (x, y, w, v) => <g><rect x={x} y={y} width={w} height="32" rx="4" fill="#cfe3d4" stroke="#0f172a" strokeWidth="2.5"/><text x={x + w / 2} y={y + 24} textAnchor="middle" fontSize="21" fontWeight="700" fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#14231a">{v}</text></g>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" data-scene-banc="1" style={{ ...SVG, maxWidth: 560, background: '#f8fafc' }} aria-label={`Banc d’essai : une seule cellule débite ${M.nbf(I, 1)} ampères ; la durée de l’essai est de ${minutes} minutes ; une petite bouteille de dihydrogène est posée sur une balance qui affiche ${masse} grammes.`}>
      <rect x="0" y="250" width={W} height="8" fill="#c9a27a"/>
      {/* bouteille et balance */}
      <rect x="18" y="204" width="116" height="46" rx="6" fill="#475569" stroke="#1e293b" strokeWidth="2"/><rect x="24" y="196" width="104" height="8" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5"/>{ecran(30, 211, 92, `${masse} g`)}
      <path d="M52,196 V120 Q52,102 76,100 Q100,102 100,120 V196 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><rect x="52" y="138" width="48" height="26" fill={ROUGE}/><T x={76} y={157} s={17} c="#fff" halo={false}>H₂</T><rect x="69" y="84" width="14" height="17" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.6"/>
      <path d="M83,92 H140 Q160,92 160,112 V188 H192" fill="none" stroke="#e879a9" strokeWidth="6"/><circle cx={sur([[83, 92], [160, 92], [160, 188], [192, 188]], reste(ph / 190, 1))[0]} cy={sur([[83, 92], [160, 92], [160, 188], [192, 188]], reste(ph / 190, 1))[1]} r="4" fill="#fff" stroke="#9d174d" strokeWidth="1.5"/>
      {/* cellule */}
      <g stroke="#334155" strokeWidth="1.6"><rect x="192" y="158" width="18" height="92" fill="#94a3b8"/><rect x="210" y="166" width="13" height="80" fill="#1e293b"/><rect x="223" y="166" width="12" height="80" fill="#fde9b8"/><rect x="235" y="166" width="13" height="80" fill="#1e293b"/><rect x="248" y="158" width="18" height="92" fill="#94a3b8"/></g>
      <Goutte x={278} y={226 + 20 * reste(ph / 140, 1)} op={1 - reste(ph / 140, 1)}/>
      <T x={229} y={278} s={15}>une seule cellule</T><T x={76} y={278} s={15}>balance</T>
      {/* circuit : ampèremètre et récepteur */}
      <path d="M201,158 V60 H262 M352,60 H404 V206 M404,206 H257 V158" fill="none" stroke="#334155" strokeWidth="4.5" strokeLinejoin="round"/>
      {Array.from({ length: 5 }, (_, i) => { const p = sur([[201, 158], [201, 60], [262, 60]], reste(ph / 160 + i / 5, 1)); return <Electron key={i} x={p[0]} y={p[1]} r={6}/>; })}
      <rect x="258" y="26" width="98" height="68" rx="10" fill="#f59e0b" stroke="#b45309" strokeWidth="2"/>{ecran(267, 34, 80, `${M.nbf(I, 1)} A`)}<T x={307} y={86} s={15} halo={false}>ampèremètre</T>
      <rect x="300" y="190" width="76" height="32" rx="4" fill="#fff" stroke="#334155" strokeWidth="3"/><T x={338} y={211} s={15} halo={false}>résistor</T>
      <g transform="translate(330 138)"><rect x="-6" y="-37" width="12" height="9" fill="#334155"/><circle r="29" fill="#fff" stroke="#334155" strokeWidth="4"/><text y="6" textAnchor="middle" fontSize="16.5" fontWeight="800" fontFamily="ui-monospace, Menlo, Consolas, monospace" fill={ENCRE}>{`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`}</text></g>
    </svg>);
}

// ══════════ 6. Bilan de la cartouche : masses de H₂, de O₂ et d'eau ══════════
export function SceneMasses({ t = 0, etroit, eau = true, m = M.CARTOUCHE }) {
  const b = M.bilanMatiere(m), p = eau ? borner((reste(t, 9) - 0.4) / 5) : 0, plein = b.mH2O / 500 * p;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 460 ${258 + haut(etroit)}`} role="img" data-scene-masses="1" style={{ ...SVG, maxWidth: 560, background: '#f8fafc' }} aria-label={`La cartouche contient ${M.nbf(m, 0)} grammes de dihydrogène. ${eau ? `Avec ${M.nbf(b.mO2, 0)} grammes de dioxygène pris à l’air, elle donne ${M.nbf(b.mH2O, 0)} grammes d’eau, dans une gourde graduée de 500 millilitres.` : 'La masse d’eau formée est à trouver.'}`}>
      <rect x="0" y="206" width="460" height="6" fill="#c9a27a"/>
      <rect x="38" y="76" width="54" height="130" rx="22" fill="#f8fafc" stroke="#334155" strokeWidth="3"/><rect x="41" y={79 + 124 * p} width="48" height={124 * (1 - p)} rx={p < 0.8 ? 19 : 4} fill="#7dd3fc"/><rect x="56" y="62" width="18" height="15" rx="3" fill="#94a3b8" stroke="#334155" strokeWidth="2"/><T x={65} y={146} s={18}>H₂</T>
      <T x={65} y={232} s={16}>{M.nbf(m, 0)}{NB}g</T><T x={65} y={251} s={15} c={GRIS}>cartouche</T>
      <T x={122} y={148} s={26}>+</T>
      <g fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2"><path d="M150,176 q-14,-24 10,-34 q2,-30 34,-26 q26,-14 38,14 q28,4 18,30 q-4,18 -24,16 Z"/></g>{[[172, 160], [204, 136], [226, 162]].map(([x, y], i) => <MolO2 key={i} x={x + 3 * Math.sin(t * 1.3 + i * 2)} y={y + 3 * Math.cos(t * 1.1 + i)} a={40 * i + 20 * Math.sin(t + i)}/>)}
      <T x={200} y={232} s={16} c={ROUGE}>{eau ? <>{M.nbf(b.mO2, 0)}{NB}g</> : '?'}</T><T x={200} y={251} s={15} c={GRIS}>O₂ de l’air</T>
      <Fleche x1={266} x2={312} y1={142} c={ENCRE}/>
      <path d="M340,206 V92 Q340,78 354,74 V60 H400 V74 Q414,78 414,92 V206 Z" fill="#fff" stroke="#334155" strokeWidth="3" strokeLinejoin="round"/>{plein > 0.01 && <rect x="342" y={204 - 118 * plein} width="70" height={118 * plein} fill="#38bdf8" opacity="0.85"/>}<rect x="352" y="46" width="50" height="16" rx="4" fill="#0f766e"/>
      {[100, 200, 300, 400, 500].map(v => <g key={v}><line x1="400" x2="414" y1={204 - 118 * v / 500} y2={204 - 118 * v / 500} stroke="#334155" strokeWidth="2"/>{v % 200 === 100 && <T x={419} y={209 - 118 * v / 500} s={15} a="start" c={GRIS}>{v}</T>}</g>)}<T x={440} y={76} s={15} c={GRIS}>mL</T>
      <T x={377} y={232} s={16} c={BLEU}>{eau ? <>{M.nbf(b.mH2O, 0)}{NB}g</> : '?'}</T><T x={377} y={251} s={15} c={GRIS}>eau formée</T>
    </svg>);
}

// ══════════ 7. L'empilement : n cellules en série, et trois d'entre elles à la loupe ══════════
export function SceneEmpilement({ n = M.N_CELLULES, ph = 0, etroit, tension = true, onAjouter, onRetirer, maxWidth = 560 }) {
  const W = 460, H = 386, L = 300, x0 = 80, e = L / n, tourne = (ph * 1.6) % 360, fil = [[x0 - 14, 128], [x0 - 14, 66], [394, 66], [394, 128]], Lf = 62 + 328 + 62, grains = [];
  for (let s = reste(ph, PAS); s < Lf; s += PAS) grains.push(sur(fil, s / Lf));
  const cel = i => 34 + i * 132, bouton = (x, plus, f, nom) => <g role="button" tabIndex={0} aria-label={nom} style={{ cursor: 'pointer' }} data-bouton-pile={plus ? 'plus' : 'moins'} onClick={ev => { ev.stopPropagation(); f(); }} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } }}><rect x={x} y="138" width="44" height="50" rx="9" fill="#fff" stroke={plus ? VERT : ROUGE} strokeWidth="2.2" strokeDasharray="5 4"/><path d={`M${x + 13},163 h18${plus ? ' m-9,-9 v18' : ''}`} stroke={plus ? VERT : ROUGE} strokeWidth="3.6"/></g>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role={onAjouter ? 'group' : 'img'} data-scene-empilement={n} style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`Empilement de ${n} cellules en série${tension ? `, tension totale ${M.nbf(n * M.U_CELLULE, 0)} volts` : ''}. À la loupe, trois cellules voisines : les ions H⁺ traversent chaque membrane, les électrons passent d’une cellule à la suivante par la plaque conductrice.`}>
      <polyline points={fil.map(p => p.join(',')).join(' ')} fill="none" stroke="#334155" strokeWidth="5" strokeLinejoin="round"/>{grains.map(([x, y], i) => <Electron key={i} x={x} y={y} r={6.5}/>)}
      <g transform="translate(230 66)"><circle r="28" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/><g transform={`rotate(${tourne})`}>{[0, 60, 120, 180, 240, 300].map(a => <rect key={a} x="-4.5" y="-23" width="9" height="13" rx="2.5" fill="#b4562a" transform={`rotate(${a})`}/>)}<circle r="9" fill="#475569"/><path d="M0,-9 V-3" stroke="#fff" strokeWidth="3"/></g></g><T x={230} y={30}>moteur</T>
      {/* empilement en perspective */}
      <path d={`M${x0},128 l14,-16 h${L} l-14,16 Z`} fill="#64748b"/><path d={`M${x0 + L},128 l14,-16 v70 l-14,16 Z`} fill="#475569"/>
      {Array.from({ length: n }, (_, i) => <g key={i}><rect x={x0 + i * e} y="128" width={e} height="70" fill="#1e293b"/><rect x={x0 + i * e} y="128" width={e * 0.3} height="70" fill="#a8b5c4"/><rect x={x0 + (i + 0.55) * e} y="128" width={e * 0.22} height="70" fill="#fcd34d"/></g>)}
      <rect x={x0 - 18} y="120" width="18" height="86" rx="3" fill="#94a3b8" stroke="#334155" strokeWidth="2.2"/><rect x={x0 + L} y="120" width="18" height="86" rx="3" fill="#94a3b8" stroke="#334155" strokeWidth="2.2"/>
      <Pole x={x0 - 36} y={106}/><Pole x={x0 + L + 38} y={106} plus/>
      {onRetirer && bouton(8, false, onRetirer, 'Retirer dix cellules')}{onAjouter && bouton(408, true, onAjouter, 'Ajouter dix cellules')}
      {/* trois cellules voisines */}
      <path d={`M${x0 + L * 0.4},200 L34,240 M${x0 + L * 0.4 + 3 * e},200 L426,240`} stroke="#334155" strokeWidth="1.6" strokeDasharray="5 4"/>
      <rect x={tension ? 98 : 140} y="208" width={tension ? 264 : 180} height="25" fill="#f8fafc"/>
      <T x={230} y={226} c={VIOLET} s={17}>{n} cellules en série{tension ? ` : U = ${M.nbf(n * M.U_CELLULE, 0)}${NB}V` : ''}</T>
      <rect x="22" y="240" width="416" height="96" rx="6" fill="#fff" stroke="#334155" strokeWidth="2.6"/>
      {[0, 1, 2].map(i => <g key={i}><rect x={cel(i) - 10} y="242" width="22" height="92" fill="#a8b5c4"/><rect x={cel(i) + 12} y="242" width="30" height="92" fill="#1e293b"/><rect x={cel(i) + 42} y="242" width="48" height="92" fill="#fde9b8"/><rect x={cel(i) + 90} y="242" width="32" height="92" fill="#1e293b"/></g>)}<rect x={cel(3) - 10} y="242" width="22" height="92" fill="#a8b5c4"/>
      {[0, 1, 2].map(i => { const u = reste(ph / 92, 1); return [0, 1].map(j => <Ion key={`${i}${j}`} x={melange(cel(i) + 32, cel(i) + 100, reste(u + j * 0.5, 1))} y={264 + j * 26} nom="H⁺" couleur={ORANGE} opacite={borner(Math.min(reste(u + j * 0.5, 1), 1 - reste(u + j * 0.5, 1)) * 8)}/>); })}
      {[0, 1, 2, 3].map(i => { const u = reste(ph / PAS / 1.4, 1), x = melange(cel(i) + 24, cel(i) - 24, u), op = borner(Math.min(u, 1 - u) * 8) * borner((x - 28) / 6) * borner((432 - x) / 6); return <g key={i} opacity={op}><Electron x={x} y={318} r={6.5}/></g>; })}
      <T x={230} y={357} s={15} c={GRIS}>trois cellules voisines : la même charge</T><T x={230} y={373} s={15} c={GRIS}>traverse chacune d’elles</T>
    </svg>);
}

// ══════════ 8. Exploration : masse de dihydrogène restante en fonction du temps ══════════
export function GrapheMasse({ pts, tMax, m, h, etroit }) {
  const W = 460, H = 272, x0 = 56, dx = 384, y0 = 24, dy = 192, X = v => x0 + dx * v / tMax, Y = v => y0 + dy * (1 - v / 40), pas = tMax > 12 ? 4 : tMax > 6 ? 2 : 1;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" data-graphe-masse="1" style={{ ...SVG, maxWidth: 560, background: '#fff', border: `1px solid ${KIT.bord}` }} aria-label={`Graphique : masse de dihydrogène restante, en grammes, en fonction du temps, en heures. À ${M.nbf(h, 1)} heures, il reste ${M.nbf(m, 1)} grammes.`}>
      {Array.from({ length: Math.round(tMax / pas * 2) + 1 }, (_, i) => <line key={i} x1={X(i * pas / 2)} x2={X(i * pas / 2)} y1={y0} y2={y0 + dy} stroke={i % 2 ? '#eef2f7' : '#cbd5e1'}/>)}{Array.from({ length: 9 }, (_, i) => <line key={i} x1={x0} x2={x0 + dx} y1={Y(i * 5)} y2={Y(i * 5)} stroke={i % 2 ? '#eef2f7' : '#cbd5e1'}/>)}
      <path d={`M${x0},${y0} V${y0 + dy} H${x0 + dx}`} fill="none" stroke={ENCRE} strokeWidth="2.2"/>
      {[0, 10, 20, 30, 40].map(v => <T key={v} x={x0 - 7} y={Y(v) + 5} s={15} a="end" w={600}>{v}</T>)}{Array.from({ length: Math.floor(tMax / pas) + 1 }, (_, i) => <T key={i} x={X(i * pas)} y={y0 + dy + 18} s={15} w={600}>{i * pas}</T>)}
      <polyline points={pts.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')} fill="none" stroke={BLEU} strokeWidth="3.6" strokeLinejoin="round"/><circle cx={X(h)} cy={Y(m)} r="6.5" fill={BLEU} stroke="#fff" strokeWidth="2"/>
      <T x={x0 + 8} y={16} s={15} a="start" c={BLEU}>masse de H₂ restante (g)</T><T x={x0 + dx / 2} y={H - 10} s={15} c={GRIS}>durée (h)</T>
    </svg>);
}

// ══════════ 9. Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14} halo={false} {...p}/>;
export const SvgCarteCellule = () => (
  <div><svg viewBox="0 -26 300 200" role="img" style={CARTE} aria-label="Pile à combustible : le dihydrogène arrive à l’anode, pôle moins ; le dioxygène arrive à la cathode, pôle plus. Les électrons passent par le fil, les ions H plus par la membrane.">
    <C x={150} y={14} s={15} c={VERT}>électrons : par le fil</C><path d="M112,62 V34 H188 V62" fill="none" stroke="#334155" strokeWidth="4"/><Electron x={128} y={34} r={6.5}/><Electron x={172} y={34} r={6.5}/><path d="M145,28 l10,6 l-10,6 Z" fill={VERT}/>
    <rect x="98" y="62" width="28" height="72" fill="#334155"/><rect x="126" y="62" width="48" height="72" fill="#fde9b8" stroke="#b7791f"/><rect x="174" y="62" width="28" height="72" fill="#334155"/>
    <Fleche x1={52} x2={94} y1={98} c={ENCRE} ep={3}/><Fleche x1={248} x2={206} y1={98} c={ROUGE} ep={3}/><C x={30} y={103} s={17}>H₂</C><C x={270} y={103} s={17} c={ROUGE}>O₂</C>
    <circle cx="140" cy="98" r="11" fill={ORANGE}/><C x={140} y={103} s={13} c="#fff">H⁺</C><path d="M153,98 h15 m-6,-5 l6,5 l-6,5" fill="none" stroke={ORANGE} strokeWidth="2.6"/>
    <Pole x={84} y={62} r={10}/><Pole x={216} y={62} plus r={10}/><C x={80} y={151}>anode</C><C x={220} y={151}>cathode</C><C x={150} y={168} s={15} c={ORANGE}>H⁺ : par la membrane</C>
  </svg></div>);
export const SvgCarteEquations = () => (
  <div><svg viewBox="0 0 300 172" role="img" style={CARTE} aria-label="À l’anode, oxydation : H2 donne 2 H plus et 2 électrons. À la cathode, réduction : O2, 4 H plus et 4 électrons donnent 2 H2O. Bilan : 2 H2 plus O2 donnent 2 H2O.">
    <C x={14} y={22} a="start" c={ORANGE}>anode : oxydation du réducteur H₂</C><C x={14} y={44} a="start" s={15.5}>H₂ → 2 H⁺ + <tspan fill={VERT}>2 e⁻</tspan></C><C x={288} y={44} a="end" c={GRIS}>× 2</C>
    <C x={14} y={74} a="start" c={BLEU}>cathode : réduction de l’oxydant O₂</C><C x={14} y={96} a="start" s={15.5}>O₂ + 4 H⁺ + <tspan fill={VERT}>4 e⁻</tspan> → 2 H₂O</C><C x={288} y={96} a="end" c={GRIS}>× 1</C>
    <line x1="14" x2="286" y1="110" y2="110" stroke="#334155" strokeWidth="2"/><C x={150} y={136} s={17.5}>2 H₂ + O₂ → 2 H₂O</C><C x={150} y={159} w={600}>les H⁺ et les électrons se simplifient</C>
  </svg></div>);
export const SvgCarteCharge = () => (
  <div><svg viewBox="0 -34 300 184" role="img" style={CARTE} aria-label="De l’intensité au dihydrogène consommé : Q égale I fois delta t ; la quantité d’électrons est Q sur F ; la quantité de dihydrogène en est la moitié.">
    {[['Q = I × Δt', 'charge, en C', 22, BLEU], ['n(e⁻)', 'électrons, en mol', 72, VERT], ['n(H₂)', 'dihydrogène, en mol', 122, ORANGE]].map(([f, d, y, c]) => <g key={f}><rect x="12" y={y - 18} width="112" height="32" rx="8" fill="#fff" stroke={c} strokeWidth="2.4"/><C x={68} y={y + 4} s={16} c={c}>{f}</C><C x={138} y={y + 4} a="start" w={600}>{d}</C></g>)}
    <path d="M68,38 V52 m-5,-6 l5,7 l5,-7 M68,88 V102 m-5,-6 l5,7 l5,-7" fill="none" stroke="#334155" strokeWidth="2.6"/><C x={84} y={49} a="start" s={13.5} c={GRIS}>on divise par F</C><C x={84} y={99} a="start" s={13.5} c={GRIS}>on divise par 2 (H₂ cède 2 e⁻)</C>
  </svg></div>);
export const SvgCarteMasses = () => (
  <div><svg viewBox="0 0 300 150" role="img" style={CARTE} aria-label="Deux molécules de H2 et une molécule de O2 donnent deux molécules d’eau. La masse d’eau est la somme des masses de H2 et de O2 consommées.">
    <MolH2 x={38} y={24}/><MolH2 x={38} y={52}/><C x={78} y={44} s={20}>+</C><MolO2 x={118} y={38}/><Fleche x1={150} x2={188} y1={38} c={ENCRE} ep={3}/><MolEau x={214} y={34}/><MolEau x={262} y={34}/>
    <C x={38} y={84} s={15}>2 H₂</C><C x={118} y={84} s={15}>O₂</C><C x={238} y={84} s={15}>2 H₂O</C>
    <C x={150} y={112} s={15.5} c={BLEU}>m(eau) = m(H₂) + m(O₂)</C><C x={150} y={135} w={600}>autant de moles d’eau que de H₂</C>
  </svg></div>);
export const SvgCarteEmpilement = () => (
  <div><svg viewBox="0 0 300 146" role="img" style={CARTE} aria-label="Cellules en série : les tensions s’ajoutent, la même charge traverse chaque cellule, chaque cellule consomme du dihydrogène.">
    <path d="M62,58 H28 M238,58 H272" stroke="#334155" strokeWidth="4"/>{[62, 106, 150, 194].map(x => <g key={x}><rect x={x} y="32" width="10" height="52" fill="#a8b5c4"/><rect x={x + 10} y="32" width="10" height="52" fill="#334155"/><rect x={x + 20} y="32" width="14" height="52" fill="#fcd34d"/><rect x={x + 34} y="32" width="10" height="52" fill="#334155"/></g>)}<Pole x={28} y={36} r={10}/><Pole x={272} y={36} plus r={10}/>
    <C x={150} y={20} c={VIOLET} s={15}>N cellules : U = N × U₁</C><C x={150} y={108} w={600}>la même charge traverse chacune ;</C><C x={150} y={128} w={600}>chacune consomme du dihydrogène</C>
  </svg></div>);

// ══════════ 10. Schémas d'exercices ══════════
const FICHE = { width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', borderRadius: 12 };
// vue 'coupe' : cellule à repères ; 'nue' : cellule sans animation, avec défaut (percee, bouchee) ; 'plaque' : plaque signalétique ; 'chariot', 'relais', 'bateau', 'drone', 'camping' : l'objet et sa pile
export function SchemaSti2Pac({ titre, vue, lignes = [], donnees = [], percee = false, bouchee = false }) {
  const base = { ...FICHE, background: '#f8fafc' }, bloc = (x, y, w = 58, h = 36) => <g><rect x={x} y={y} width={w} height={h} rx="5" fill="#0f766e" stroke="#134e4a" strokeWidth="2.4"/>{Array.from({ length: 7 }, (_, i) => <line key={i} x1={x + 8 + i * (w - 16) / 6} x2={x + 8 + i * (w - 16) / 6} y1={y + 6} y2={y + h - 6} stroke="#99f6e4" strokeWidth="2"/>)}</g>;
  const bouteille = (x, y, w = 62, h = 22) => <g><rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#7dd3fc" stroke="#334155" strokeWidth="2.4"/><T x={x + w / 2} y={y + h / 2 + 5.5} s={15} halo={false}>H₂</T></g>;
  const leg = (x, y, txt, vx, vy, a = 'middle') => <g><line x1={vx} y1={vy} x2={a === 'start' ? x + (vy > y ? 70 : 100) : x} y2={vy > y ? y + 6 : y - 14} stroke={ENCRE} strokeWidth="1.7"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><T x={x} y={y} a={a} s={15.5}>{txt}</T></g>;
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'coupe' && <SceneCellule fige marge={0} maxWidth={420} noms={false} montre={{ eau: false }} reperes={[['A', 88, 372, 150, 318], ['B', 230, 372, 230, 318], ['C', 372, 372, 310, 318], ['D', 60, 60, 150, 112]]}/>}
      {vue === 'nue' && <SceneCellule fige marge={0} maxWidth={420} percee={percee} bouchee={bouchee} montre={{ eau: !bouchee }}/>}
      {vue === 'plaque' && <svg viewBox={`0 0 400 ${64 + donnees.length * 34}`} role="img" style={{ ...base, background: '#e2e8f0' }} aria-label={`${titre} : ${donnees.flat().filter(Boolean).join(' ; ')}`}>
        <rect x="8" y="8" width="384" height={48 + donnees.length * 34} rx="10" fill="#f8fafc" stroke="#475569" strokeWidth="2.5"/>{[[20, 20], [380, 20], [20, 44 + donnees.length * 34], [380, 44 + donnees.length * 34]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.5" fill="#94a3b8" stroke="#475569"/>)}
        <T x={200} y={35} s={17} halo={false}>{lignes[0]}</T>{donnees.map(([n, v], i) => <g key={n}><line x1="24" x2="376" y1={46 + i * 34} y2={46 + i * 34} stroke="#cbd5e1"/><T x={v ? 116 : 200} y={69 + i * 34} s={17} halo={false}>{n}</T>{v && <T x={284} y={69 + i * 34} s={17} halo={false}>{v}</T>}</g>)}
      </svg>}
      {vue === 'chariot' && <svg viewBox="0 0 400 236" role="img" style={base} aria-label={`${titre}. Chariot élévateur : bouteille de dihydrogène et pile à combustible à l’arrière.`}>
        <rect x="0" y="204" width="400" height="6" fill="#94a3b8"/><path d="M286,40 V196 M300,40 V196" stroke="#334155" strokeWidth="7"/><path d="M300,186 H372" stroke="#334155" strokeWidth="8"/><rect x="314" y="128" width="54" height="52" fill="#d6a56b" stroke="#7c4a1d" strokeWidth="2.5"/><path d="M314,154 h54 M341,128 v52" stroke="#7c4a1d" strokeWidth="1.8"/>
        <path d="M112,188 V128 Q112,112 128,112 H190 L214,150 H276 V188 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="3" strokeLinejoin="round"/><path d="M150,112 V44 H246 L268,150" fill="none" stroke="#334155" strokeWidth="6" strokeLinejoin="round"/><path d="M196,146 V118 M196,146 h26" stroke="#1f2937" strokeWidth="10" strokeLinecap="round"/><path d="M240,150 L232,116" stroke="#1f2937" strokeWidth="4"/><circle cx="231" cy="113" r="9" fill="none" stroke="#1f2937" strokeWidth="4"/>
        <circle cx="146" cy="188" r="20" fill="#1f2937"/><circle cx="146" cy="188" r="8" fill="#cbd5e1"/><circle cx="250" cy="188" r="20" fill="#1f2937"/><circle cx="250" cy="188" r="8" fill="#cbd5e1"/>{bloc(120, 128, 54, 32)}{bouteille(172, 160, 56, 20)}
        {leg(12, 92, 'pile à combustible', 126, 134, 'start')}{leg(200, 230, 'bouteille de dihydrogène', 200, 178)}
      </svg>}
      {vue === 'relais' && <svg viewBox="0 0 400 236" role="img" style={base} aria-label={`${titre}. Antenne relais, armoire avec pile à combustible, bouteilles de dihydrogène.`}>
        <path d="M0,206 Q120,180 220,204 T400,200 V236 H0 Z" fill="#cfe6c4"/><path d="M88,204 L108,34 L128,204 M94,160 L124,130 M92,184 L126,160 M98,128 L120,100 M102,96 L116,72" fill="none" stroke="#475569" strokeWidth="4"/>{[-14, 14].map(d => <rect key={d} x={104 + d} y="32" width="9" height="36" rx="3" fill="#e2e8f0" stroke="#334155" strokeWidth="2"/>)}<g fill="none" stroke={BLEU} strokeWidth="3" strokeLinecap="round"><path d="M142,36 q10,14 0,28 M154,28 q16,22 0,44"/></g>
        <rect x="190" y="112" width="86" height="94" rx="5" fill="#e2e8f0" stroke="#334155" strokeWidth="3"/>{bloc(204, 126, 58, 40)}<path d="M190,190 H128" stroke="#334155" strokeWidth="4"/>{[300, 330].map(x => <g key={x}><rect x={x} y="126" width="24" height="80" rx="11" fill="#7dd3fc" stroke="#334155" strokeWidth="2.4"/><rect x={x + 7} y="116" width="10" height="11" fill="#94a3b8" stroke="#334155" strokeWidth="1.6"/></g>)}<path d="M312,116 V100 H262 V126 M342,116 V100 H312" fill="none" stroke="#e879a9" strokeWidth="4"/>
        {leg(232, 80, 'pile à combustible', 232, 126)}{leg(327, 228, 'dihydrogène', 327, 190)}
      </svg>}
      {vue === 'bateau' && <svg viewBox="0 0 400 216" role="img" style={base} aria-label={`${titre}. Navette fluviale électrique avec réservoir de dihydrogène et pile à combustible.`}>
        <rect y="150" width="400" height="66" fill="#bae0f5"/><path d="M44,124 H362 L334,172 H74 Z" fill="#f8fafc" stroke="#1e3a5f" strokeWidth="3" strokeLinejoin="round"/><path d="M52,138 H354" stroke={BLEU} strokeWidth="6"/><path d="M88,124 V74 H292 L318,124 Z" fill="#e0f2fe" stroke="#1e3a5f" strokeWidth="3"/>{[104, 146, 188, 230].map(x => <rect key={x} x={x} y="86" width="30" height="24" rx="4" fill="#7fb8d8" stroke="#1e3a5f" strokeWidth="1.8"/>)}{bouteille(120, 50, 100, 22)}<path d="M0,186 q20,-10 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#fff" strokeWidth="4"/>{bloc(96, 143, 54, 24)}
        {leg(170, 24, 'réservoir de dihydrogène', 170, 52)}{leg(190, 206, 'pile à combustible', 146, 160)}
      </svg>}
      {vue === 'drone' && <svg viewBox="0 0 400 190" role="img" style={base} aria-label={`${titre}. Drone à quatre hélices avec une bouteille de dihydrogène et une pile à combustible.`}>
        <path d="M200,84 L84,62 M200,84 L316,62 M200,84 L122,40 M200,84 L278,40" stroke="#334155" strokeWidth="7" strokeLinecap="round"/>{[[84, 56, 46], [316, 56, 46], [122, 34, 36], [278, 34, 36]].map(([x, y, r]) => <g key={x}><rect x={x - 5} y={y} width="10" height="10" fill="#334155"/><ellipse cx={x} cy={y - 2} rx={r} ry="5" fill="#94a3b8" opacity="0.65" stroke="#475569"/></g>)}<rect x="158" y="70" width="84" height="44" rx="12" fill="#e2e8f0" stroke="#334155" strokeWidth="3"/>{bloc(172, 76, 56, 32)}<g>{bouteille(150, 116, 100, 26)}</g><path d="M160,142 L146,166 M240,142 L254,166 M132,166 h28 M240,166 h28" stroke="#334155" strokeWidth="5" strokeLinecap="round"/>
        {leg(8, 128, 'pile à combustible', 174, 98, 'start')}<T x={392} y={135} s={15.5} a="end">dihydrogène</T><path d="M252,130 H300" stroke={ENCRE} strokeWidth="1.7"/>
      </svg>}
      {vue === 'camping' && <svg viewBox="0 0 400 200" role="img" style={base} aria-label={`${titre}. Un petit chargeur à dihydrogène devant une tente, relié à un téléphone.`}>
        <rect y="150" width="400" height="50" fill="#cfe6c4"/><path d="M20,154 L92,46 L164,154 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="3" strokeLinejoin="round"/><path d="M92,46 L74,154 H112 Z" fill="#7c2d12"/>{bloc(206, 116, 66, 44)}{bouteille(206, 92, 66, 24)}<path d="M272,140 Q300,140 304,158 T330,150" fill="none" stroke="#334155" strokeWidth="3.6"/><rect x="330" y="106" width="34" height="62" rx="6" fill="#1f2937"/><rect x="334" y="113" width="26" height="46" rx="2" fill="#7dd3fc"/><path d="M349,122 l-8,15 h7 l-3,14 l9,-17 h-7 Z" fill="#fde047"/>
        {leg(239, 66, 'cartouche', 239, 94)}{leg(239, 190, 'pile à combustible', 239, 156)}
      </svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{(vue === 'plaque' ? lignes.slice(1) : lignes).map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
