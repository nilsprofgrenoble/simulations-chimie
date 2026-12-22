/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 477 « Pile : du transfert d'électrons au courant électrique » (première STI2D).
// Électrons, ions, loupe, plaques, voltmètre : Sti2dPileCommun.jsx (communs aux piles et accumulateurs de STI2D).
import { useId } from "react";
import { KIT } from "../commun";
import { FilElectrons, FluxIons, Ion, Loupe, Plaque, Pole, VoltmetrePile, VOLT, Electron, METAL, SOLUTION, lisible, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti1PileModele";

const { NB, METAUX, PILES } = M;
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
const haut = etroit => (etroit ? 40 : 0);                          // téléphone : place du bouton « agrandir »
const T = ({ x, y, s = 16, c = ENCRE, a = 'middle', w = 800, halo = true, children }) => <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} {...(halo ? lisible : {})}>{children}</text>;
const Fleche = ({ x1, x2, y, c, ep = 4 }) => { const s = Math.sign(x2 - x1); return <g><line x1={x1} x2={x2 - 10 * s} y1={y} y2={y} stroke={c} strokeWidth={ep} strokeLinecap="round"/><path d={`M${x2},${y} l${-13 * s},-7 v14 Z`} fill={c}/></g>; };
const Bois = ({ w }) => <g><rect x="0" y="82" width={w} height="16" rx="3" fill="#a9713f" stroke="#6b4423" strokeWidth="1.6"/><path d={`M6,87 H${w - 10} M10,93 H${w - 6}`} stroke="#6b4423" strokeWidth="1" opacity="0.45"/></g>;

// ══════════ 1. Le télégraphe : manipulateur (88 de large) et récepteur (90 de large), posés sur la ligne y = 90 ══════════
export function Manipulateur({ x, y = 0, appui, onAppui, invite }) {
  const a = appui ? 0 : 9;
  const prop = onAppui ? { role: 'button', tabIndex: 0, 'aria-label': 'Manipulateur : maintenir appuyé pour fermer le circuit', 'aria-pressed': appui, 'data-manipulateur': 1, className: 'fo-poignee', style: { cursor: 'pointer' },
    onPointerDown: ev => { ev.preventDefault(); onAppui(true); }, onPointerUp: () => onAppui(false), onPointerLeave: () => onAppui(false), onPointerCancel: () => onAppui(false),
    onKeyDown: ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); onAppui(true); } }, onKeyUp: () => onAppui(false), onBlur: () => onAppui(false) } : {};
  return <g transform={`translate(${x} ${y})`} {...prop}>
    {onAppui && <rect x="-8" y="26" width="104" height="80" fill="transparent"/>}
    <Bois w={88}/>
    <rect x="16" y="72" width="12" height="10" fill="#d4a93a" stroke="#7c5c10"/><rect x="38" y="58" width="13" height="24" rx="2" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.4"/>
    <path d="M66,82 l5,-4 l-10,-4 l10,-4 l-5,-4" fill="none" stroke="#64748b" strokeWidth="2"/>
    <g transform={`rotate(${a} 44 60)`}>
      <rect x="4" y="56" width="78" height="8" rx="3.5" fill="#e6c154" stroke="#7c5c10" strokeWidth="1.5"/><rect x="18" y="63" width="8" height="9" fill="#b98f22"/>
      <rect x="6" y="46" width="7" height="11" fill="#1f2937"/><ellipse cx="9.5" cy="44" rx="15" ry="6.5" fill="#1f2937" stroke="#64748b" strokeWidth="1.2"/>
    </g>
    <circle cx="44.5" cy="60" r="3.6" fill="#7c5c10"/>
    {appui && <circle cx="22" cy="72" r="6" fill="#fde047" opacity="0.75"/>}
    {invite && <circle cx="10" cy="44" r="15" fill="#fb7185" className="fo-pulse"/>}
    <circle cx="3" cy="90" r="5" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.5"/><circle cx="85" cy="90" r="5" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.5"/>
  </g>;
}
export function Recepteur({ x, y = 0, actif }) {
  const b = actif ? 4.5 : 0, bobine = cx => <g><rect x={cx - 10} y="54" width="20" height="28" rx="3" fill="#b4562a" stroke="#6b2d10" strokeWidth="1.4"/>{[59, 64, 69, 74].map(v => <line key={v} x1={cx - 10} x2={cx + 10} y1={v} y2={v + 2} stroke="#f0a878" strokeWidth="1.6"/>)}<rect x={cx - 4} y="49" width="8" height="6" fill="#475569"/></g>;
  return <g transform={`translate(${x} ${y})`}>
    <Bois w={90}/>{bobine(24)}{bobine(48)}
    <rect x="68" y="36" width="10" height="46" rx="2" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.4"/><rect x="2" y="32" width="6" height="50" rx="2" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.4"/>
    <g transform={`rotate(${-b} 73 42)`}><rect x="0" y="38.5" width="80" height="7" rx="3" fill="#e6c154" stroke="#7c5c10" strokeWidth="1.4"/><rect x="12" y="43" width="48" height="4.5" fill="#475569"/></g>
    <circle cx="73" cy="42" r="3.4" fill="#7c5c10"/>
    {actif && <g fill="none" stroke={ORANGE} strokeWidth="3" strokeLinecap="round"><path d="M-6,30 q-7,10 0,20"/><path d="M-13,25 q-11,15 0,30"/></g>}
    <circle cx="3" cy="90" r="5" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.5"/><circle cx="87" cy="90" r="5" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.5"/>
  </g>;
}

// ══════════ 2. La plaque dans la solution, avec la loupe ══════════
// p : avancement (0 à 1) ; loupe : montre la surface du métal
export const avancee = t => { const x = Math.max(0, t) % 10; return x < 1 ? 0 : x < 8 ? (x - 1) / 7 : 1; };
export function SceneContact({ t, loupe = false, red = 'zn', ox = 'cu', etroit }) {
  const p = avancee(t), R = METAUX[red], O = METAUX[ox], cx = loupe ? 108 : 230, W = 460, H = loupe ? 262 : 250, [cS] = SOLUTION[O.ion], id = useId().replace(/:/g, '');
  const plonge = Math.min(1, (Math.max(0, t) % 10) / 0.8), dy = -40 * (1 - plonge), g = cx - 78, d = cx + 78, paroi = `M${g},66 V206 Q${g},222 ${g + 16},222 H${d - 16} Q${d},222 ${d},206 V66`;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 540, background: '#f8fafc' }}
      aria-label={`Plaque ${R.de} plongée dans une solution contenant des ions ${O.ion} : un dépôt ${ox === 'cu' ? 'rouge ' : ''}se forme sur la plaque${ox === 'cu' ? ' et la solution pâlit' : ''}.${loupe ? ` La loupe montre un atome ${R.m} qui cède ${R.z} électrons à un ion ${O.ion}.` : ''}`}>
      <defs><clipPath id={id}><path d={`${paroi} Z`}/></clipPath></defs>
      <g clipPath={`url(#${id})`}><rect x={g} y="98" width="156" height="126" fill="#eef6fa"/><rect x={g} y="98" width="156" height="126" fill={cS} opacity={0.95 - 0.68 * p}/><rect x={g} y="98" width="156" height="126" fill={SOLUTION[R.ion][0]} opacity={0.75 * p}/><rect x={g} y="98" width="156" height="4" fill="#fff" opacity="0.6"/></g>
      <g transform={`translate(0 ${dy})`}><Plaque x={cx} y0={34} y1={204} metal={R.m} largeur={30} niveau={98} use={0.5 * p} depot={doux2(p * 1.4)} couleurDepot={O.m}/></g>
      <path d={paroi} fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round"/><path d={`M${g + 9},112 V196`} stroke="#fff" strokeWidth="4" opacity="0.6" strokeLinecap="round"/>
      {loupe ? <>
        <path d={`M${cx + 14},128 L262,52 M${cx + 14},148 L262,208`} stroke="#334155" strokeWidth="2" strokeDasharray="5 4"/><circle cx={cx + 12} cy="138" r="13" fill="none" stroke="#334155" strokeWidth="3"/>
        <Loupe cx={338} cy={128} r={112} genre="direct" t={t} red={R} ox={O}/>
        <T x={cx} y={H - 8} s={16}>plaque {R.de}</T><T x={338} y={H - 6} s={15} c={GRIS}>à la surface {R.de}</T></> : <>
        <T x={cx - 100} y={62} a="end" s={17}>plaque {R.de}</T><path d={`M${cx - 96},57 L${cx - 19},57`} stroke={ENCRE} strokeWidth="1.8"/>
        <T x={d + 14} y={128} a="start" s={17} c={BLEU}>solution</T><T x={d + 14} y={149} a="start" s={17} c={BLEU}>d’ions {O.ion}</T>
        {p > 0.35 && <g opacity={Math.min(1, (p - 0.35) * 5)}><T x={g - 14} y={158} a="end" s={17} c="#9a3412">dépôt</T><path d={`M${g - 10},153 L${cx - 22},153`} stroke="#9a3412" strokeWidth="1.8"/></g>}
        <T x={W / 2} y={H - 8} s={15} c={GRIS}>animation accélérée</T></>}
    </svg>);
}
const doux2 = v => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x); };

// ══════════ 3. La pile en coupe, sur l'établi ══════════
// k : pile ; gauche : métal de gauche (dans le vase poreux) ; appareil : 'telegraphe', 'volt' ou null ; ph : avancée des électrons ; t : horloge ; paroi : 'poreuse', 'verre', 'aucune'
export function ScenePile({ k = 'zncu', gauche, appareil = 'telegraphe', appui = false, ph = 0, t = 0, paroi = 'poreuse', poles = false, sens = false, borneV = 'd', valeur, onAppui, invite, onBorne, etroit, maxWidth = 540, neutre = false, marge }) {
  const id = useId().replace(/:/g, ''), P = PILES[k], g = gauche || P.moins, d = g === P.moins ? P.plus : P.moins, G = METAUX[g], D = METAUX[d], moinsG = g === P.moins, s = moinsG ? 1 : -1;
  const W = 460, H = 384, XG = 98, XD = 362, an = M.anion(k), mg = marge ?? haut(etroit), marche = appareil === 'telegraphe' && paroi === 'poreuse', actif = marche && appui, melange = paroi === 'aucune';
  const vase = 'M42,172 V326 Q42,344 60,344 H400 Q418,344 418,326 V172', yL = 200, [cG] = SOLUTION[G.ion], [cD, oD] = SOLUTION[D.ion];
  const ionG = moinsG ? { nom: G.ion, genre: '+', a: 134, b: 300 } : { nom: G.ion, genre: '+', a: 206, b: 126 }, ionD = moinsG ? { nom: D.ion, genre: '+', a: 254, b: 336 } : { nom: D.ion, genre: '+', a: 330, b: 160 };
  const neg = { nom: an, genre: '-', a: moinsG ? 330 : 134, b: moinsG ? 134 : 330 };
  const flux = melange ? [{ nom: P.moins === g ? G.ion : D.ion, genre: '+', y: 226, a: 170, fixe: 1 }, { nom: METAUX[P.plus].ion, genre: '+', y: 262, a: 150, fixe: 1 }, { nom: an, genre: '-', y: 300, a: 180, fixe: 1 }, { nom: METAUX[P.plus].ion, genre: '+', y: 288, a: 292, fixe: 1 }, { nom: an, genre: '-', y: 236, a: 300, fixe: 1 }]
    : paroi === 'verre' || appareil !== 'telegraphe' ? [{ ...ionG, y: 226, a: 160, fixe: 1 }, { ...neg, y: 262, a: 180, fixe: 1 }, { ...ionG, y: 300, a: 156, fixe: 1 }, { ...ionD, y: 232, a: 304, fixe: 1 }, { ...neg, y: 270, a: 280, fixe: 1 }, { ...ionD, y: 308, a: 306, fixe: 1 }]
    : [{ ...ionG, y: 222, dec: 0.12 }, { ...neg, y: 246, dec: 0.1 }, { ...ionG, y: 272, dec: 0.62 }, { ...ionD, y: 296, dec: 0.3 }, { ...neg, y: 320, dec: 0.55 }];
  const depotMelange = melange ? 1 : 0, xV = borneV === 'g' ? XG : XD, xC = borneV === 'g' ? XD : XG, vx = 149, com = [vx + VOLT.com[0], VOLT.com[1] + 4], bv = [vx + VOLT.v[0], VOLT.v[1] + 4];
  const cable = ([x, y], xe, c) => <g><path d={`M${x},${y} C${x},${y + 48} ${xe},${y + 12} ${xe},142`} fill="none" stroke="#fff" strokeWidth="8"/><path d={`M${x},${y} C${x},${y + 48} ${xe},${y + 12} ${xe},142`} fill="none" stroke={c} strokeWidth="4.5"/></g>;
  const pince = (x, c, clic) => <g {...(clic ? { role: 'button', tabIndex: 0, className: 'fo-poignee', 'data-borne': 1, 'aria-label': 'Échanger les deux fils du voltmètre', style: { cursor: 'pointer' }, onClick: ev => { ev.stopPropagation(); clic(); }, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); clic(); } } } : {})}>
    {clic && <circle cx={x} cy="146" r="26" fill="transparent"/>}{clic && invite && <circle cx={x} cy="146" r="15" fill="#fb7185" className="fo-pulse"/>}<path className="fo-anneau" d={`M${x - 8},134 h16 l-3,24 h-10 Z`} fill={c} stroke="#fff" strokeWidth="1.8"/></g>;
  return (
    <svg viewBox={`0 ${-mg} ${W} ${H + mg}`} role={onAppui || onBorne ? 'group' : 'img'} data-scene-pile={appareil} style={{ ...SVG, maxWidth, background: '#f8fafc', touchAction: 'manipulation' }}
      aria-label={`Pile en coupe : ${G.nom} à gauche, ${D.nom} à droite, ${paroi === 'poreuse' ? 'séparés par une paroi de terre poreuse' : paroi === 'verre' ? 'séparés par un verre étanche' : 'sans paroi entre les solutions'}. ${appareil === 'volt' ? `Voltmètre : borne V sur ${borneV === 'g' ? G.le : D.le}${valeur === undefined || valeur === null ? '' : `, affichage ${M.nbf(valeur)} V`}.` : appareil ? (actif ? 'Le récepteur du télégraphe claque.' : 'Le récepteur du télégraphe est au repos.') : ''}`}>
      <defs>
        <clipPath id={`${id}v`}><path d={`${vase} Z`}/></clipPath>
        <pattern id={`${id}p`} width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#d08a5e"/><circle cx="2.4" cy="2.6" r="1.3" fill="#8a4a26"/><circle cx="6.8" cy="6.6" r="1.1" fill="#f3c9ac"/></pattern>
      </defs>
      {/* établi */}
      <rect x="0" y="344" width={W} height="7" fill="#c9a27a"/>
      {/* solutions */}
      <g clipPath={`url(#${id}v)`}>
        <rect x="42" y={yL} width="376" height="146" fill="#eef6fa"/><rect x="42" y={yL} width="376" height="146" fill={cD} opacity={melange ? 0.45 : oD}/>
        {melange && <rect x="42" y={yL} width="376" height="146" fill={cG} opacity="0.35"/>}
        <rect x="42" y={yL} width="376" height="4" fill="#fff" opacity="0.55"/>
      </g>
      {!melange && <g>
        <path d="M61,182 V322 Q61,331 70,331 H217 Q226,331 226,322 V182" fill="#fff"/><path d={`M66,${yL} V320 Q66,326 72,326 H215 Q221,326 221,320 V${yL} Z`} fill={cG}/>
        <path d="M61,182 V322 Q61,331 70,331 H217 Q226,331 226,322 V182" fill="none" stroke={paroi === 'verre' ? '#64748b' : '#7c3f1d'} strokeWidth="13" strokeLinejoin="round"/>
        <path d="M61,183 V322 Q61,331 70,331 H217 Q226,331 226,322 V183" fill="none" stroke={paroi === 'verre' ? '#dbeafe' : `url(#${id}p)`} strokeWidth="9.5" strokeLinejoin="round"/>
      </g>}
      <FluxIons flux={flux} ph={ph} t={t}/>
      {/* plaques */}
      <Plaque x={XG} y0={138} y1={314} metal={G.m} niveau={yL} use={moinsG && !melange && !neutre ? 0.45 : 0} depot={moinsG ? depotMelange : 0} couleurDepot={METAUX[P.plus].m}/>
      <Plaque x={XD} y0={138} y1={322} metal={D.m} niveau={yL} use={!moinsG && !melange && !neutre ? 0.45 : 0} depot={!moinsG ? depotMelange : 0} couleurDepot={METAUX[P.plus].m}/>
      <path d={vase} fill="none" stroke="#64748b" strokeWidth="4" strokeLinecap="round"/><path d="M50,214 V318" stroke="#fff" strokeWidth="4" opacity="0.6" strokeLinecap="round"/>
      {/* circuit extérieur */}
      {appareil === 'telegraphe' && <g>
        <FilElectrons pts={[[XG, 140], [XG, 90], [118, 90]]} ph={ph} sens={s}/><FilElectrons pts={[[202, 90], [252, 90]]} ph={ph} sens={s}/><FilElectrons pts={[[338, 90], [XD, 90], [XD, 140]]} ph={ph} sens={s}/>
        <Manipulateur x={116} appui={appui} onAppui={onAppui} invite={invite}/><Recepteur x={250} actif={actif}/>
        <T x={160} y={26} s={15.5}>manipulateur</T><T x={299} y={26} s={15.5} c={actif ? ORANGE : ENCRE}>{actif ? 'clac !' : 'récepteur'}</T>
      </g>}
      {sens && appareil === 'telegraphe' && <g><Fleche x1={s > 0 ? 126 : 206} x2={s > 0 ? 206 : 126} y={121} c={VERT}/><T x={218} y={127} a="start" s={16} c={VERT}>électrons</T><Fleche x1={s > 0 ? 206 : 126} x2={s > 0 ? 126 : 206} y={145} c={ORANGE}/><T x={218} y={151} a="start" s={16} c={ORANGE}>courant I</T></g>}
      {appareil === 'volt' && <g>{cable(com, xC, '#0f172a')}{cable(bv, xV, '#dc2626')}<VoltmetrePile x={vx} y={4} valeur={valeur}/>{pince(xC, '#0f172a')}{pince(xV, '#dc2626', onBorne)}</g>}
      {!appareil && <g><path d={`M${XG},140 V118 h12 M${XD},140 V118 h-12`} fill="none" stroke="#334155" strokeWidth="4.5" strokeLinecap="round"/></g>}
      {poles && <><Pole x={66} y={148} plus={!moinsG}/><Pole x={394} y={148} plus={moinsG}/></>}
      <T x={118} y={172} a="start" s={17}>{G.nom}</T><T x={342} y={172} a="end" s={17}>{D.nom}</T>
      <T x={W / 2} y={374} s={16} c={melange ? ROUGE : paroi === 'verre' ? BLEU : '#8a4a26'}>{melange ? 'les deux solutions sont mélangées' : paroi === 'verre' ? 'séparation en verre étanche' : 'séparation en terre poreuse'}</T>
    </svg>);
}

// ══════════ 4. Les deux électrodes à la loupe, avec leurs demi-équations ══════════
export function DeuxLoupes({ k, t, equations = true, etroit, maxWidth = 540 }) {
  const P = PILES[k], R = METAUX[P.moins], O = METAUX[P.plus], eq = e => M.texte(e, '→', false);
  return (
    <svg viewBox={`0 ${-haut(etroit)} 460 ${(equations ? 266 : 232) + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={`À gauche, au pôle moins, un atome ${R.m} cède ${R.z} électrons. À droite, au pôle plus, un ion ${O.ion} capte ${O.z} électron${O.z > 1 ? 's' : ''}.`}>
      <Loupe cx={114} cy={124} r={98} genre="moins" t={t} red={R} ox={O}/><Loupe cx={346} cy={124} r={98} genre="plus" t={t} red={R} ox={O}/>
      <Pole x={34} y={26} r={12}/><Pole x={426} y={26} plus r={12}/>
      {equations && <><T x={114} y={243} s={16.5}>{eq(M.oxydation(P.moins))}</T><T x={346} y={243} s={16.5}>{eq(M.reduction(P.plus))}</T><T x={114} y={262} s={15} c={GRIS}>oxydation</T><T x={346} y={262} s={15} c={GRIS}>réduction</T></>}
    </svg>);
}

// ══════════ 5. La ligne : n piles en série, deux villes ══════════
function MiniPile({ x, y, k }) {
  const P = PILES[k];
  return <g transform={`translate(${x} ${y})`}>
    <rect x="1" y="20" width="52" height="46" rx="5" fill={SOLUTION[METAUX[P.plus].ion][0]}/><rect x="5" y="16" width="25" height="46" rx="3" fill="#d08a5e" stroke="#7c3f1d" strokeWidth="1.6"/><rect x="9" y="22" width="17" height="36" fill={SOLUTION[METAUX[P.moins].ion][0]}/>
    <rect x="13" y="4" width="9" height="50" fill={METAL[METAUX[P.moins].m][1]} stroke="#334155" strokeWidth="1.2"/><rect x="37" y="4" width="9" height="56" fill={METAL[METAUX[P.plus].m][1]} stroke="#334155" strokeWidth="1.2"/>
    <path d="M1,12 V61 Q1,67 7,67 H47 Q53,67 53,61 V12" fill="none" stroke="#64748b" strokeWidth="2.6" strokeLinecap="round"/>
  </g>;
}
export function SceneLigne({ k = 'zncu', n = 4, appui, ph, etroit, tension = true, onAppui, invite, onAjouter, onRetirer, maxWidth = 560, fonctionne }) {
  const W = 460, H = 292, U = M.tensionSerie(k, n), marche = fonctionne ?? U >= M.U_LIGNE, actif = appui && marche, pas = 62, x0 = W / 2 - n * pas / 2 + 4, yB = 190, avance = marche ? ph : ph * 0.35;
  const xm = i => x0 + i * pas + 17.5, xp = i => x0 + i * pas + 41.5;
  const poteau = x => <g><rect x={x - 3} y="40" width="6" height="86" fill="#8a6242"/><rect x={x - 15} y="46" width="30" height="5" rx="1.5" fill="#8a6242"/><circle cx={x - 11} cy="44" r="3.5" fill="#e2e8f0" stroke="#64748b"/><circle cx={x + 11} cy="44" r="3.5" fill="#e2e8f0" stroke="#64748b"/></g>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role={onAppui ? 'group' : 'img'} data-scene-ligne={n} style={{ ...SVG, maxWidth, background: '#eef6fb', touchAction: 'manipulation' }}
      aria-label={`Ligne télégraphique alimentée par ${n} pile${n > 1 ? 's' : ''} en série${tension ? `, tension totale ${M.nbf(U)} volts` : ''}. ${actif ? 'Le récepteur claque.' : 'Le récepteur est au repos.'}`}>
      <path d="M0,112 Q90,84 180,108 T360,104 T460,110 V132 H0 Z" fill="#b9d8b0"/><rect x="0" y="126" width={W} height="166" fill="#f8fafc"/><line x1="0" x2={W} y1="126" y2="126" stroke="#7fa874" strokeWidth="2.5"/>
      {[168, 230, 292].map(x => <g key={x}>{poteau(x)}</g>)}
      <g transform="translate(0 28)">
        <FilElectrons pts={[[xm(0), yB - 24], [xm(0), 142], [15, 142], [15, 90]]} ph={avance} vide={!marche && !appui && !ph}/>
        <FilElectrons pts={[[445, 90], [445, 142], [xp(n - 1), 142], [xp(n - 1), yB - 24]]} ph={avance}/>
      </g>
      <FilElectrons pts={[[99, 118], [122, 118], [157, 44], [230, 49], [303, 44], [340, 118], [360, 118]]} ph={avance} ep={3}/>
      <g transform="translate(0 28)"><Manipulateur x={14} appui={appui} onAppui={onAppui} invite={invite}/><Recepteur x={356} actif={actif}/></g>
      <T x={58} y={48} s={15.5}>ville A</T><T x={402} y={48} s={15.5} c={actif ? ORANGE : ENCRE}>{actif ? 'clac !' : 'ville B'}</T>
      {Array.from({ length: n }, (_, i) => <g key={i}><MiniPile x={x0 + i * pas} y={yB} k={k}/>{i > 0 && <path d={`M${xp(i - 1)},${yB + 6} V${yB - 9} H${xm(i)} V${yB + 6}`} fill="none" stroke="#334155" strokeWidth="3.5"/>}</g>)}
      <Pole x={xm(0) - 17} y={yB - 6} r={10}/><Pole x={xp(n - 1) + 17} y={yB - 6} plus r={10}/>
      {onAjouter && n < M.NMAX && <g role="button" tabIndex={0} aria-label="Ajouter une pile" data-ajouter="1" style={{ cursor: 'pointer' }} onClick={ev => { ev.stopPropagation(); onAjouter(); }} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onAjouter(); } }}><rect x={418} y={yB + 14} width="36" height="48" rx="8" fill="#fff" stroke={VERT} strokeWidth="2" strokeDasharray="5 4"/><path d={`M428,${yB + 38} h16 m-8,-8 v16`} stroke={VERT} strokeWidth="3.5"/></g>}
      {onRetirer && n > 1 && <g role="button" tabIndex={0} aria-label="Retirer une pile" data-retirer="1" style={{ cursor: 'pointer' }} onClick={ev => { ev.stopPropagation(); onRetirer(); }} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onRetirer(); } }}><rect x={6} y={yB + 14} width="36" height="48" rx="8" fill="#fff" stroke={ROUGE} strokeWidth="2" strokeDasharray="5 4"/><path d={`M16,${yB + 38} h16`} stroke={ROUGE} strokeWidth="3.5"/></g>}
      <T x={W / 2} y={H - 10} s={17} c={tension ? (marche ? VERT : ROUGE) : ENCRE}>{n > 1 ? `${n} piles en série` : 'une seule pile'}{tension ? ` : U = ${M.nbf(U)}${NB}V` : ''}</T>
    </svg>);
}

// ══════════ 6. Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14} halo={false} {...p}/>;
const boule = (x, y, n, c, cT = '#fff') => <g><circle cx={x} cy={y} r="25" fill={c} stroke="#334155" strokeWidth="1.8"/><C x={x} y={y + 5} s={15} c={cT}>{n}</C></g>;
export const SvgCarteEspeces = () => (
  <div><svg viewBox="0 -28 300 178" role="img" style={CARTE} aria-label="Le réducteur cède des électrons : il est oxydé, il subit une oxydation. L’oxydant les capte : il est réduit, il subit une réduction.">
    <C x={66} y={20} s={16} c={ORANGE}>réducteur</C><C x={234} y={20} s={16} c={BLEU}>oxydant</C>
    {boule(66, 62, 'Red', '#fdba74', ENCRE)}{boule(234, 62, 'Ox', '#0284c7')}
    <path d="M100,56 Q150,30 192,52" fill="none" stroke={VERT} strokeWidth="3.5"/><path d="M200,57 l-15,-1 l7,-11 Z" fill={VERT}/><C x={148} y={66} s={15} c={VERT}>électrons</C>
    <C x={66} y={112} w={600}>cède des électrons</C><C x={234} y={112} w={600}>capte des électrons</C><C x={66} y={135} c={ORANGE}>subit l’oxydation</C><C x={234} y={135} c={BLEU}>subit la réduction</C>
  </svg></div>);
export const SvgCartePile = () => (
  <div><svg viewBox="0 0 300 176" role="img" style={CARTE} aria-label="Pile : les électrons passent par le fil, les ions passent par les solutions et la paroi poreuse.">
    <C x={150} y={18} s={15} c={VERT}>électrons : dans le fil</C>
    <path d="M62,82 V36 H238 V82" fill="none" stroke="#334155" strokeWidth="4"/>{[86, 126, 166, 206].map(x => <Electron key={x} x={x} y={36} r={6.5}/>)}<path d="M150,29 l11,7 l-11,7 Z" fill={VERT}/>
    <rect x="30" y="92" width="118" height="54" fill="#dcebf2"/><rect x="152" y="92" width="118" height="54" fill="#8fcdf0"/><rect x="145" y="80" width="10" height="68" fill="#d08a5e" stroke="#7c3f1d" strokeWidth="1.4"/>
    <rect x="55" y="70" width="14" height="66" fill="#aab8c4" stroke="#334155" strokeWidth="1.5"/><rect x="231" y="70" width="14" height="66" fill="#c97a4c" stroke="#334155" strokeWidth="1.5"/>
    <path d="M28,78 V141 Q28,149 36,149 H264 Q272,149 272,141 V78" fill="none" stroke="#64748b" strokeWidth="3"/>
    <circle cx="112" cy="108" r="10" fill="#64748b"/><C x={112} y={113} c="#fff">+</C><path d="M126,108 h48 m-8,-5 l8,5 l-8,5" fill="none" stroke="#334155" strokeWidth="2.2"/><circle cx="190" cy="131" r="10" fill="#fff" stroke="#a16207" strokeWidth="2"/><C x={190} y={135} c="#854d0e">−</C><path d="M176,131 h-48 m8,-5 l-8,5 l8,5" fill="none" stroke="#a16207" strokeWidth="2.2"/>
    <C x={150} y={169} s={15} c="#8a4a26">ions : dans les solutions et la paroi</C>
  </svg></div>);
export const SvgCarteSens = () => (
  <div><svg viewBox="0 0 300 164" role="img" style={CARTE} aria-label="À l’extérieur de la pile, les électrons vont du pôle moins au pôle plus ; le courant va du pôle plus au pôle moins. Au pôle moins, une oxydation ; au pôle plus, une réduction.">
    <path d="M50,96 V48 H250 V96" fill="none" stroke="#334155" strokeWidth="4"/><Fleche x1={92} x2={208} y={48} c={VERT}/><C x={150} y={36} s={15} c={VERT}>électrons</C><Fleche x1={208} x2={92} y={72} c={ORANGE}/><C x={150} y={92} s={15} c={ORANGE}>courant I</C>
    <Pole x={50} y={108} r={15}/><Pole x={250} y={108} plus r={15}/><C x={50} y={141} s={15}>oxydation</C><C x={250} y={141} s={15}>réduction</C><C x={50} y={158} s={13} w={600}>électrons cédés</C><C x={250} y={158} s={13} w={600}>électrons captés</C>
  </svg></div>);
export const SvgCarteEquation = () => (
  <div><svg viewBox="0 0 300 166" role="img" style={CARTE} aria-label="Exemple avec le cuivre et l’argent : la demi-équation de l’argent est multipliée par deux, puis on additionne ; les électrons disparaissent.">
    <C x={14} y={30} a="start" s={15.5}>Cu → Cu²⁺ + <tspan fill={VERT}>2 e⁻</tspan></C><C x={286} y={30} a="end" c={ORANGE}>× 1</C>
    <C x={14} y={60} a="start" s={15.5}>Ag⁺ + <tspan fill={VERT}>e⁻</tspan> → Ag</C><C x={286} y={60} a="end" c={ORANGE}>× 2</C>
    <line x1="14" x2="286" y1="76" y2="76" stroke="#334155" strokeWidth="2"/>
    <C x={150} y={104} s={16}>Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag</C><C x={150} y={132} w={600}>autant d’électrons cédés que captés :</C><C x={150} y={151} w={600}>ils n’apparaissent plus dans le bilan</C>
  </svg></div>);
export const SvgCarteSerie = () => (
  <div><svg viewBox="0 0 300 128" role="img" style={CARTE} aria-label="Trois piles en série, le pôle plus de l’une relié au pôle moins de la suivante : les tensions s’ajoutent.">
    {[46, 128, 210].map((x, i) => <g key={x}><rect x={x} y="40" width="50" height="34" rx="6" fill="#dbeafe" stroke="#334155" strokeWidth="2"/><C x={x + 11} y={63} s={17}>−</C><C x={x + 39} y={63} s={17} c={ROUGE}>+</C>{i < 2 && <line x1={x + 50} x2={x + 82} y1="57" y2="57" stroke="#334155" strokeWidth="3.5"/>}<C x={x + 25} y={32} s={15} c={BLEU}>{['U₁', 'U₂', 'U₃'][i]}</C></g>)}
    <path d="M46,57 H20 M260,57 H282" stroke="#334155" strokeWidth="3.5"/><C x={150} y={106} s={17} c={VIOLET}>U = U₁ + U₂ + U₃</C>
  </svg></div>);

// ══════════ 7. Schémas d'exercices ══════════
// vue 'bouton' : pile bouton en coupe, repères A, B, C ; 'plaque' : métal red plongé dans des ions ox, avant et après ; 'volt' : deux métaux et un voltmètre ; 'becher2' : deux béchers sans jonction ;
// 'usee' : zinc percé ; 'cellules' : piles rondes en série
const Lettre = ({ x, y, l, vx, vy }) => <g><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="1.8"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><circle cx={x} cy={y} r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x={x} y={y + 6} s={16} halo={false}>{l}</T></g>;
export function SchemaSti1Pile({ titre, vue, red = 'fe', ox = 'cu', gauche = 'fe', droite = 'ag', valeur = null, n = 3, lignes = [] }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' }, R = METAUX[red], O = METAUX[ox];
  const becher = (x, w, c) => <g><rect x={x} y="112" width={w} height="86" fill={c}/><path d={`M${x},88 V188 Q${x},200 ${x + 12},200 H${x + w - 12} Q${x + w},200 ${x + w},188 V88`} fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round"/></g>;
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'bouton' && <svg viewBox="0 0 400 190" role="img" style={base} aria-label={`${titre}. Pile bouton en coupe, trois parties repérées A, B et C.`}>
        <path d="M70,82 V148 Q70,160 82,160 H318 Q330,160 330,148 V82 h-9 V108 H79 V82 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5"/>
        <path d="M80,80 h12 V104 h216 V80 h12 V112 H80 Z" fill="#166534"/>
        <path d="M93,106 V66 Q93,54 105,54 H295 Q307,54 307,66 V106 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5"/>
        <rect x="100" y="62" width="200" height="42" rx="5" fill="#94a3b8"/>{Array.from({ length: 48 }, (_, i) => <circle key={i} cx={105 + (i * 47) % 191} cy={67 + (i * 17) % 33} r="3" fill={i % 2 ? '#e2e8f0' : '#64748b'}/>)}
        <rect x="93" y="104" width="214" height="11" fill="#fef3c7" stroke="#a16207" strokeWidth="1.2"/><rect x="79" y="115" width="242" height="36" rx="3" fill="#3f3f46"/>
        <Lettre x={26} y={84} l="A" vx={120} vy={84}/><Lettre x={374} y={110} l="B" vx={296} vy={110}/><Lettre x={26} y={134} l="C" vx={120} vy={132}/>
        <Pole x={200} y={38}/><Pole x={200} y={174} plus/>
      </svg>}
      {vue === 'plaque' && <svg viewBox="0 0 400 236" role="img" style={base} aria-label={`${titre}. Une tige ${R.de} au-dessus d’une solution d’ions ${O.ion}.`}>
        {becher(120, 160, SOLUTION[O.ion][0])}<Plaque x={200} y0={14} y1={76} metal={R.m} largeur={22}/><path d="M236,34 V74 m-7,-10 l7,12 l7,-12" fill="none" stroke={ENCRE} strokeWidth="3"/>
        <T x={180} y={40} a="end" s={16}>{R.nom} {R.m}</T><T x={200} y={160} s={16}>ions {O.ion}</T><T x={200} y={224} s={15} c={GRIS}>avant de plonger le métal</T>
      </svg>}
      {vue === 'volt' && <svg viewBox="0 0 400 262" role="img" style={base} aria-label={`${titre}. Voltmètre : borne COM reliée à la plaque ${METAUX[gauche].de}, borne V à la plaque ${METAUX[droite].de}${valeur !== null ? ` ; il affiche ${M.nbf(valeur)} V` : ''}.`}>
        <g transform="translate(0 40)">{becher(60, 280, '#dcebf2')}<Plaque x={110} y0={74} y1={186} metal={METAUX[gauche].m}/><Plaque x={290} y0={74} y1={186} metal={METAUX[droite].m}/><rect x="195" y="84" width="10" height="114" fill="#d08a5e" stroke="#7c3f1d" strokeWidth="1.4"/></g>
        <path d="M159,84 C159,120 110,90 110,116" fill="none" stroke="#0f172a" strokeWidth="4.5"/><path d="M241,84 C241,120 290,90 290,116" fill="none" stroke="#dc2626" strokeWidth="4.5"/>
        <VoltmetrePile x={119} y={4} valeur={valeur}/><T x={132} y={192} a="start" s={16}>{METAUX[gauche].nom}</T><T x={268} y={192} a="end" s={16}>{METAUX[droite].nom}</T><T x={200} y={256} s={15} c={GRIS}>coupe de la pile</T>
      </svg>}
      {vue === 'becher2' && <svg viewBox="0 0 400 236" role="img" style={base} aria-label={`${titre}. Deux béchers séparés, une plaque de métal dans chacun, reliées par un fil et une lampe.`}>
        {becher(36, 130, SOLUTION[METAUX[gauche].ion][0])}{becher(234, 130, SOLUTION[METAUX[droite].ion][0])}<Plaque x={100} y0={70} y1={186} metal={METAUX[gauche].m}/><Plaque x={300} y0={70} y1={186} metal={METAUX[droite].m}/>
        <path d="M100,72 V34 H184 M216,34 H300 V72" fill="none" stroke="#334155" strokeWidth="4"/><circle cx="200" cy="34" r="16" fill="#fff" stroke={ENCRE} strokeWidth="3"/><path d="M189,23 L211,45 M211,23 L189,45" stroke={ENCRE} strokeWidth="2.5"/>
        <T x={82} y={84} a="end" s={16}>{METAUX[gauche].nom}</T><T x={318} y={84} a="start" s={16}>{METAUX[droite].nom}</T><Ion x={134} y={140} nom={METAUX[gauche].ion}/><Ion x={62} y={166} nom="SO₄²⁻" genre="-"/><Ion x={262} y={140} nom={METAUX[droite].ion}/><Ion x={334} y={166} nom="SO₄²⁻" genre="-"/><T x={200} y={226} s={15} c={GRIS}>deux béchers, une plaque dans chacun</T>
      </svg>}
      {vue === 'usee' && <svg viewBox="0 0 400 210" role="img" style={base} aria-label={`${titre}. Pile ronde en coupe : enveloppe en zinc, pâte humide, tige centrale.`}>
        <path d="M130,40 H270 V186 H130 Z" fill="#8b9bac" stroke="#334155" strokeWidth="2.5"/><path d="M142,44 H258 V174 H142 Z" fill="#e9dcc3"/><path d="M158,50 H242 V166 H158 Z" fill="#3f3f46"/><rect x="190" y="22" width="20" height="136" rx="3" fill="#71717a" stroke="#27272a" strokeWidth="1.6"/><rect x="186" y="16" width="28" height="13" rx="3" fill="#d4a93a" stroke="#7c5c10" strokeWidth="1.6"/>
        <path d="M128,96 q14,6 10,16 q-2,12 -10,14 Z M272,128 q-14,4 -11,14 q3,10 11,12 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2"/><path d="M124,120 q-8,12 0,20 q8,-8 0,-20 Z" fill="#d6b98a" stroke="#92703a"/>
        <Pole x={238} y={22} plus r={11}/><Pole x={200} y={196} r={11}/><T x={112} y={160} a="end" s={16}>enveloppe</T><T x={112} y={179} a="end" s={16}>en zinc</T><path d="M116,156 L134,156" stroke={ENCRE} strokeWidth="1.8"/><T x={290} y={146} a="start" s={16}>trou</T><T x={290} y={76} a="start" s={16}>pâte humide</T><path d="M286,72 L252,72" stroke={ENCRE} strokeWidth="1.8"/>
      </svg>}
      {vue === 'cellules' && <svg viewBox="0 0 400 120" role="img" style={base} aria-label={`${titre}. ${n} piles en série.`}>
        {Array.from({ length: n }, (_, i) => { const l = Math.min(104, 340 / n), x = 200 - n * l / 2 + i * l; return <g key={i}><rect x={x} y="38" width={l - 9} height="44" rx="6" fill={i % 2 ? '#fde68a' : '#fcd34d'} stroke="#334155" strokeWidth="2"/><rect x={x + l - 9} y="52" width="7" height="16" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5"/><T x={x + 13} y={67} s={19} halo={false}>−</T><T x={x + l - 23} y={67} s={19} halo={false} c={ROUGE}>+</T></g>; })}
      </svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
