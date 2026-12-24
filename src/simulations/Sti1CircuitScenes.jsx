// Scènes et schémas de la simulation 471 « Circuit électrique : qui fournit, qui reçoit ? » (première STI2D).
import { KIT } from "../commun";
import { Fil } from "./elecCommun";
import { coordSvg } from "./exploAnim";
import { useRef } from "react";
import * as M from "./sti1CircuitModele";

const { NB, nbf, signe } = M;
export const ORANGE = '#c2410c', ROUGE = '#dc2626', BLEU = '#0369a1', VERT = '#15803d', VIOLET = '#6d28d9', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
// Téléphone : marge en haut, sous les boutons « agrandir » et « Replier » de la bande collée en bas
const haut = etroit => (etroit ? 46 : 0);

// ══════════ 1. L'abri de bus : le soleil, le panneau, la batterie sous le banc, l'éclairage ══════════
// soleil : hauteur de 0 (nuit) à 1 (plein soleil) ; regler : poignée sur le soleil (exploration)
export function SceneAbri({ soleil, allume = 'normal', t = 0, etroit, regler, invite }) {
  const W = 440, H = 190, ref = useRef(null), geste = useRef(false);
  const jour = soleil > 0.02;
  const ciel = !jour ? '#1e293b' : soleil < 0.4 ? '#fed7aa' : '#dbeafe';
  const sx = 392, sy = 150 - soleil * 112;
  const lum = allume === 'eteint' ? 0 : allume === 'reduit' ? 0.3 : 0.65;
  const bouge = ev => { if (geste.current && ref.current) regler((150 - coordSvg(ref.current, ev).Y) / 112); };
  return (
    <svg ref={ref} viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 520, background: ciel }}
      aria-label={`Abri de bus solaire : panneau sur le toit, batterie sous le banc, éclairage ${M.ECLAIRAGES[allume].nom}. ${jour ? 'Il fait jour.' : 'Il fait nuit.'}`}
      onPointerMove={bouge} onPointerUp={() => { geste.current = false; }} onPointerCancel={() => { geste.current = false; }}>
      {jour ? <g transform={`translate(${sx} ${sy})`}>
        <g transform={`rotate(${(t * 20) % 360})`}>{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1="0" y1="-23" x2="0" y2="-31" transform={`rotate(${a})`} stroke="#f59e0b" strokeWidth="4" strokeLinecap="round"/>)}</g>
        <circle r="18" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2"/></g>
        : <g><path d="M384,26 a17,17 0 1 0 20,24 a14,14 0 1 1 -20,-24 Z" fill="#f1f5f9"/>{[[60, 22], [320, 18], [352, 70], [28, 76], [410, 100]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.8" fill="#f8fafc"/>)}</g>}
      <rect x="0" y="166" width={W} height="24" fill={jour ? '#a8a29e' : '#57534e'}/>
      <rect x="104" y="62" width="210" height="104" fill="#bae6fd" opacity={jour ? 0.45 : 0.15}/>
      {lum > 0 && <path d="M112,72 L86,166 H334 L306,72 Z" fill="#fde047" opacity={lum * (jour ? 0.25 : 0.55)}/>}
      <rect x="96" y="60" width="9" height="106" fill="#475569"/><rect x="313" y="60" width="9" height="106" fill="#475569"/>
      <path d="M78,62 H340 V52 H78 Z" fill="#334155"/>
      <g transform="translate(118 52) skewX(-28)">
        <rect x="20" y="-24" width="140" height="24" fill="#1e3a8a" stroke="#94a3b8" strokeWidth="2"/>
        {[48, 76, 104, 132].map(x => <line key={x} x1={x} x2={x} y1="-24" y2="0" stroke="#93c5fd" strokeWidth="1.5"/>)}<line x1="20" x2="160" y1="-12" y2="-12" stroke="#93c5fd" strokeWidth="1.5"/></g>
      <rect x="112" y="64" width="194" height="7" rx="3.5" fill={lum > 0 ? '#fde047' : '#94a3b8'} stroke="#475569" strokeWidth="1"/>
      <rect x="130" y="126" width="160" height="8" rx="3" fill="#a16207"/><rect x="140" y="134" width="7" height="32" fill="#78716c"/><rect x="273" y="134" width="7" height="32" fill="#78716c"/>
      <rect x="182" y="140" width="56" height="26" rx="4" fill="#15803d" stroke="#14532d" strokeWidth="2"/><rect x="190" y="135" width="9" height="6" fill="#dc2626"/><rect x="221" y="135" width="9" height="6" fill="#1e293b"/>
      <g fontSize="13.5" fontWeight="800" fill={ENCRE} {...lisible}>
        <text x="120" y="20">panneau</text><line x1="160" y1="25" x2="176" y2="36" stroke={ENCRE} strokeWidth="1.5"/>
        <text x="8" y="100">éclairage</text><line x1="44" y1="92" x2="112" y2="69" stroke={ENCRE} strokeWidth="1.5"/>
        <text x="250" y="158">batterie</text>
      </g>
      {regler && <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} aria-label="Hauteur du soleil, en pourcentage" aria-valuenow={Math.round(soleil * 100)} aria-valuemin={0} aria-valuemax={100}
        onPointerDown={ev => { ev.preventDefault(); ref.current.setPointerCapture?.(ev.pointerId); geste.current = true; }}
        onKeyDown={ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 0.1 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -0.1 : 0; if (d) { ev.preventDefault(); regler(soleil + d); } }}>
        {invite && <circle cx={sx} cy={jour ? sy : 150} r="30" fill={ROUGE} className="fo-pulse" opacity="0.35"/>}
        <circle cx={sx} cy={jour ? sy : 150} r="34" fill="transparent"/>
        <circle className="fo-anneau" cx={sx} cy={jour ? sy : 150} r="24" fill="none" stroke={ROUGE} strokeWidth="3" strokeDasharray="5 4"/>
      </g>}
    </svg>);
}

// ══════════ 2. Le schéma : trois branches entre A et B ══════════
const XP = 80, XB = 230, XL = 370, YH = 76, YB = 286;
// Flèche d'intensité posée sur un fil vertical ; sens = +1 vers le bas, −1 vers le haut
const FlecheI = ({ x, y, sens, nom, cote = -1 }) => (
  <g><path d={`M${x - 9},${y - 8 * sens} L${x},${y + 9 * sens} L${x + 9},${y - 8 * sens} Z`} fill={ROUGE} stroke="#fff" strokeWidth="1.5"/>
    <text x={x + 13 * cote} y={y + 5} textAnchor={cote < 0 ? 'end' : 'start'} fontSize="17" fontWeight="800" fontStyle="italic" fill={ROUGE} {...lisible}>I<tspan fontSize="12" dy="3">{nom}</tspan></text></g>);
// Flèche de tension à côté d'un dipôle : la pointe désigne la première lettre (ici le haut)
const FlecheU = ({ x, y1, y2, nom, versBas }) => {
  const a = versBas ? y1 : y2, b = versBas ? y2 : y1, s = versBas ? 1 : -1;
  return <g><line x1={x} y1={a} x2={x} y2={b - 9 * s} stroke={BLEU} strokeWidth="2.6"/><path d={`M${x - 6},${b - 10 * s} L${x},${b} L${x + 6},${b - 10 * s} Z`} fill={BLEU}/>
    <text x={x + 8} y={(y1 + y2) / 2 + 5} fontSize="17" fontWeight="800" fontStyle="italic" fill={BLEU} {...lisible}>U<tspan fontSize="12" dy="3">{nom}</tspan></text></g>;
};
const Appareil = ({ x, y, lettre }) => <g><circle cx={x} cy={y} r="15" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/><text x={x} y={y + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE}>{lettre}</text></g>;
// Flèche d'énergie à gauche d'un dipôle : vers le dipôle s'il reçoit, depuis le dipôle s'il fournit
const FlecheE = ({ x, y, p }) => {
  if (Math.abs(p) < 1e-9) return null;
  const vers = p > 0 ? 1 : -1, c = p > 0 ? VIOLET : VERT, x1 = x - 16 * vers, x2 = x + 16 * vers;
  return <path d={`M${x1},${y - 6} H${x2 - 11 * vers} V${y - 13} L${x2},${y} L${x2 - 11 * vers},${y + 13} V${y + 6} H${x1} Z`} fill={c} stroke="#fff" strokeWidth="1.5"/>;
};

// « U_R = 3 V » : la lettre après le tiret bas est écrite en indice
const indice = t => { const m = /^(\w)_(\w+)(.*)$/.exec(t); return m ? <>{m[1]}<tspan fontSize="10.5" dy="3">{m[2]}</tspan><tspan dy="-3">{m[3]}</tspan></> : t; };

// s : état du modèle ; ph : phase d'animation ; montre : { I, U, maille, appareils, conv, valeurs: {pv, bat, led}, energie }
export function Schema({ s, ph, etroit, montre = {} }) {
  const W = 460, H = etroit ? 278 : 386;
  // Téléphone : même schéma, tassé en hauteur pour rester lisible dans la bande collée en bas
  const YH = etroit ? 44 : 76, YB = etroit ? 190 : 286, M0 = (YH + YB) / 2, o = v => M0 + v * (etroit ? 0.72 : 1);
  const k = etroit ? 1.18 : 1, yi = YH + (etroit ? 17 : 28), marge = etroit ? 46 : 0, legende = montre.energie ? 24 : 0;
  const v = i => i * 16, fil = (pts, i) => (Math.abs(i) > 1e-9 ? <Fil pts={pts} v={v(i)} ph={ph} couleur="#f59e0b" rayon={4}/> : <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke={ENCRE} strokeWidth="3"/>);
  const gen = montre.conv === 'generateur';
  const valeurs = montre.valeurs || {};
  const cadre = (x, lignes, w) => lignes && lignes.length > 0 && <g>
    <rect x={x - w / 2} y={YB + (etroit ? 24 : 32)} width={w} height={lignes.length * 19 * k + 8} rx="7" fill="#fff" stroke={KIT.bord} strokeWidth="1.5"/>
    {lignes.map(([txt, c], i) => <text key={i} x={x} y={YB + (etroit ? 24 : 32) + (18 + i * 19) * k} textAnchor="middle" fontSize={14.5 * k} fontWeight="800" fill={c || ENCRE}>{indice(txt)}</text>)}</g>;
  return (
    <svg viewBox={`0 ${-marge} ${W} ${H + marge + legende}`} role="img" style={{ ...SVG, maxWidth: 520, background: '#fff', border: `1px solid ${KIT.bord}` }}
      aria-label="Schéma électrique : panneau, batterie et éclairage branchés entre les deux mêmes points A et B.">
      {fil([[XB, YB], [XP, YB], [XP, YH], [XB, YH]], s.ipv)}
      {fil([[XB, YH], [XL, YH], [XL, YB], [XB, YB]], s.il)}
      {fil([[XB, YH], [XB, YB]], s.ibat)}
      {[[YH, 'A', -10], [YB, 'B', 20]].map(([y, n, d]) => <g key={n}><circle cx={XB} cy={y} r="5.5" fill={ENCRE}/><text x={XB} y={y + d} textAnchor="middle" fontSize="18" fontWeight="800" fill={ENCRE} {...lisible}>{n}</text></g>)}
      {/* panneau photovoltaïque : rectangle traversé d'une diagonale, lumière reçue */}
      <rect x={XP - 17} y={o(-31)} width="34" height={o(31) - o(-31)} fill="#fff" stroke={ENCRE} strokeWidth="3"/>
      <path d={`M${XP - 17},${o(-31)} L${XP},${o(-11)} L${XP + 17},${o(-31)}`} fill="none" stroke={ENCRE} strokeWidth="2.5"/>
      <path d={`M${XP - 44},${o(-53)} l20,16 m-10,-1 l10,1 l-3,-9 M${XP - 32},${o(-63)} l20,16 m-10,-1 l10,1 l-3,-9`} fill="none" stroke="#d97706" strokeWidth="2.5"/>
      <text x={XP} y={YH - 26} textAnchor="middle" fontSize={15 * k} fontWeight="800" fill={ENCRE}>panneau</text>
      {/* batterie */}
      <rect x={XB - 22} y={M0 - 17} width="44" height="34" fill="#fff"/>
      <line x1={XB - 22} x2={XB + 22} y1={M0 - 9} y2={M0 - 9} stroke={ENCRE} strokeWidth="4"/><line x1={XB - 11} x2={XB + 11} y1={M0 + 9} y2={M0 + 9} stroke={ENCRE} strokeWidth="7"/>
      <line x1={XB} x2={XB} y1={M0 - 9} y2={M0 - 17} stroke={ENCRE} strokeWidth="3"/><line x1={XB} x2={XB} y1={M0 + 9} y2={M0 + 17} stroke={ENCRE} strokeWidth="3"/>
      <text x={XB} y={YH - 26} textAnchor="middle" fontSize={15 * k} fontWeight="800" fill={ENCRE}>batterie</text>
      {/* résistor et ruban de LED */}
      <rect x={XL - 11} y={o(-53)} width="22" height={o(-3) - o(-53)} fill="#fff" stroke={ENCRE} strokeWidth="3"/>
      <text x={XL - 17} y={o(-28) + 5} textAnchor="end" fontSize={15 * k} fontWeight="800" fill={ENCRE} {...lisible}>R</text>
      <g transform={`translate(0 ${o(46) - 227})`}>
      <rect x={XL - 17} y={212} width="34" height="30" fill="#fff"/>
      <path d={`M${XL - 14},216 H${XL + 14} L${XL},238 Z`} fill={s.il > 0 ? '#fde047' : '#fff'} stroke={ENCRE} strokeWidth="2.5"/>
      <line x1={XL - 14} x2={XL + 14} y1={240} y2={240} stroke={ENCRE} strokeWidth="3"/><line x1={XL} x2={XL} y1={212} y2={216} stroke={ENCRE} strokeWidth="3"/>
      <path d={`M${XL - 20},232 l-14,12 m2,-8 l-2,8 l8,-1 M${XL - 18},244 l-12,11 m2,-8 l-2,8 l8,-1`} fill="none" stroke="#d97706" strokeWidth="2.2"/></g>
      <text x={XL} y={YH - 26} textAnchor="middle" fontSize={15 * k} fontWeight="800" fill={ENCRE}>éclairage</text>

      {montre.I && <><FlecheI x={XP} y={yi} sens={-1} nom="pv" cote={1}/>{!montre.appareils && <FlecheI x={XB} y={etroit ? yi : 118} sens={gen ? -1 : 1} nom="bat"/>}<FlecheI x={XL} y={yi} sens={1} nom="L" cote={-1}/></>}
      {montre.U && <><FlecheU x={XP + 30} y1={o(-35)} y2={o(35)} nom="pv"/><FlecheU x={XB + 32} y1={o(-31)} y2={o(31)} nom="bat"/>
        {montre.maille ? <><FlecheU x={XL + 24} y1={o(-57)} y2={o(1)} nom="R"/><FlecheU x={XL + 24} y1={o(17)} y2={o(75)} nom="LED"/></> : <FlecheU x={XL + 30} y1={o(-41)} y2={o(55)} nom="L"/>}</>}
      {montre.maille && <g fill="none" stroke={VERT} strokeWidth="2.5" strokeDasharray="7 5"><path d={`M${XB + 76},${o(-69)} H${XL - 42} V${o(81)} H${XB + 76} Z`}/><path d={`M${XB + 90},${o(-69) - 7} l12,7 l-12,7`} strokeDasharray="none"/></g>}
      {montre.appareils && <g>
        <Appareil x={XB} y={o(-65)} lettre="A"/><text x={XB + 20} y={o(-65) + 24} fontSize="13" fontWeight="800" fill={ENCRE} {...lisible}>COM</text>
        <path d={`M${XB},${o(-35)} H${XB - 66} V${M0 - 15} M${XB - 66},${M0 + 15} V${o(77)} H${XB}`} fill="none" stroke={ENCRE} strokeWidth="2.5"/>
        <circle cx={XB} cy={o(-35)} r="4" fill={ENCRE}/><circle cx={XB} cy={o(77)} r="4" fill={ENCRE}/>
        <Appareil x={XB - 66} y={M0} lettre="V"/><text x={XB - 62} y={M0 + 31} fontSize="13" fontWeight="800" fill={ENCRE} {...lisible}>COM</text></g>}
      {montre.energie && <><FlecheE x={XP - 40} y={M0} p={-s.ppv}/><FlecheE x={XB - 44} y={M0} p={s.pbat}/><FlecheE x={XL - 52} y={M0} p={s.pl}/></>}
      {legende > 0 && <text x={W / 2} y={H + 16} textAnchor="middle" fontSize={13.5 * k} fontWeight="700" fill={ENCRE}>Énergie : <tspan fill={VERT}>flèche verte, fournie</tspan> ; <tspan fill={VIOLET}>violette, reçue</tspan></text>}
      {cadre(XP, valeurs.pv, 124)}{cadre(XB, valeurs.bat, 136)}{cadre(XL + 18, valeurs.led, 136)}
    </svg>);
}

// ══════════ 3. Chronogramme de la puissance reçue par la batterie (convention récepteur) ══════════
export function Chrono({ etroit, t = 0, aires = {} }) {
  const W = 460, H = 318, g = 52, d = 14, h = 40, b = 42;
  const X = x => g + x / 12 * (W - g - d), Y = y => h + (48 - y) / 72 * (H - h - b);
  const j = M.journee(), cur = (t * 1.5) % 12;
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 520, background: '#fff', border: `1px solid ${KIT.bord}` }}
      aria-label="Chronogramme de la puissance reçue par la batterie, en watts, en fonction du temps en heures, sur 12 heures : deux paliers.">
      {aires.jour && <rect x={X(0)} y={Y(j.pJ)} width={X(4) - X(0)} height={Y(0) - Y(j.pJ)} fill={VIOLET} opacity="0.18"/>}
      {aires.nuit && <rect x={X(4)} y={Y(0)} width={X(12) - X(4)} height={Y(j.pN) - Y(0)} fill={VERT} opacity="0.2"/>}
      {Array.from({ length: 13 }, (_, x) => <line key={x} x1={X(x)} x2={X(x)} y1={h} y2={H - b} stroke="#e2e8f0"/>)}
      {Array.from({ length: 13 }, (_, i) => -24 + 6 * i).map(y => <line key={y} x1={g} x2={W - d} y1={Y(y)} y2={Y(y)} stroke={y % 12 === 0 ? '#b6c2d1' : '#e8eef5'}/>)}
      {[-24, -12, 0, 12, 24, 36, 48].map(y => <text key={y} x={g - 6} y={Y(y) + 5} textAnchor="end" fontSize="14" fill={GRIS}>{nbf(y, 0)}</text>)}
      {[0, 2, 4, 6, 8, 10, 12].map(x => <text key={x} x={X(x)} y={H - b + 18} textAnchor="middle" fontSize="14" fill={GRIS}>{x}</text>)}
      <line x1={g} x2={g} y1={h - 4} y2={H - b} stroke={ENCRE} strokeWidth="1.6"/><line x1={g} x2={W - d} y1={Y(0)} y2={Y(0)} stroke={ENCRE} strokeWidth="1.8"/>
      <text x={etroit ? 62 : 10} y={22} fontSize="15" fontWeight="800" fill={ORANGE}>puissance P de la batterie (W)</text>
      <text x={W - d} y={H - 6} textAnchor="end" fontSize="14" fontWeight="700" fill={ENCRE}>temps t (h)</text>
      <path d={`M${X(0)},${Y(j.pJ)} H${X(4)} M${X(4)},${Y(j.pN)} H${X(12)}`} stroke={ORANGE} strokeWidth="4" fill="none"/>
      <line x1={X(4)} x2={X(4)} y1={Y(j.pJ)} y2={Y(j.pN)} stroke={ORANGE} strokeWidth="1.5" strokeDasharray="5 4"/>
      <circle cx={X(cur)} cy={Y(cur < 4 ? j.pJ : j.pN)} r="6.5" fill={ORANGE} stroke="#fff" strokeWidth="2"/>
      <text x={X(2)} y={h + 6} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={GRIS} {...lisible}>jour</text>
      <text x={X(8)} y={h + 6} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={GRIS} {...lisible}>nuit</text>
      {aires.valJ && <text x={X(2)} y={Y(18)} textAnchor="middle" fontSize="14" fontWeight="800" fill={VIOLET} {...lisible}>{signe(j.eJ, 0)}{NB}W·h</text>}
      {aires.valN && <text x={X(8)} y={Y(-7)} textAnchor="middle" fontSize="14" fontWeight="800" fill={VERT} {...lisible}>{signe(j.eN, 0)}{NB}W·h</text>}
    </svg>);
}

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 150, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const tete = (x, y, dir, c) => <path d={dir === 'bas' ? `M${x - 7},${y - 10} L${x},${y} L${x + 7},${y - 10} Z` : dir === 'haut' ? `M${x - 7},${y + 10} L${x},${y} L${x + 7},${y + 10} Z` : `M${x - 10},${y - 7} L${x},${y} L${x - 10},${y + 7} Z`} fill={c}/>;
const txt = (x, y, t, c = ENCRE, s = 13.5, anc = 'middle') => <text x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c}>{t}</text>;
export const SvgCarteFleches = () => (
  <Carte label="La flèche d’intensité est choisie avant la mesure : une valeur négative indique que le courant va en sens contraire de la flèche." h={132}>
    {[[75, 'I > 0', false], [225, 'I < 0', true]].map(([x, n, inv]) => <g key={n}>
      <line x1={x - 55} x2={x + 55} y1="40" y2="40" stroke={ENCRE} strokeWidth="3"/>{tete(x + 10, 40, 'droite', ROUGE)}
      {txt(x, 26, 'flèche choisie', ROUGE, 13)}
      <path d={inv ? `M${x + 35},66 H${x - 35} m10,-6 l-10,6 l10,6` : `M${x - 35},66 H${x + 35} m-10,-6 l10,6 l-10,6`} fill="none" stroke="#d97706" strokeWidth="3"/>
      {txt(x, 88, 'courant réel', '#b45309', 13)}{txt(x, 116, n, ENCRE, 16)}</g>)}
  </Carte>);
export const SvgCarteAppareils = () => (
  <Carte label="L’ampèremètre se branche en série dans la branche, le voltmètre en dérivation aux bornes du dipôle ; la borne COM est repérée." h={160}>
    <path d="M40,30 H260 V130 H40 Z" fill="none" stroke={ENCRE} strokeWidth="3"/>
    <Appareil x={95} y={30} lettre="A"/>{txt(132, 22, 'COM', ENCRE, 13)}
    <rect x="249" y="56" width="22" height="48" fill="#fff" stroke={ENCRE} strokeWidth="3"/>
    <path d="M260,46 H180 V64 M180,96 V114 H260" fill="none" stroke={ENCRE} strokeWidth="2.5"/><Appareil x={180} y={80} lettre="V"/>{txt(206, 108, 'COM', ENCRE, 13)}
    {txt(95, 62, 'en série', BLEU)}{txt(120, 85, 'en dérivation', VIOLET)}
  </Carte>);
export const SvgCarteLois = () => (
  <Carte label="Loi des nœuds : la somme des intensités qui arrivent égale la somme des intensités qui partent. Loi des mailles : la tension aux bornes de l’ensemble est la somme des tensions." h={140}>
    <path d="M14,60 H70 M70,60 L126,32 M70,60 L126,88" stroke={ENCRE} strokeWidth="3" fill="none"/><circle cx="70" cy="60" r="5.5" fill={ENCRE}/>
    {tete(48, 60, 'droite', ROUGE)}{txt(36, 46, 'I₁', ROUGE, 15)}{txt(122, 24, 'I₂', ROUGE, 15)}{txt(122, 112, 'I₃', ROUGE, 15)}
    {txt(70, 132, 'I₁ = I₂ + I₃', ENCRE, 15)}
    <line x1="200" x2="200" y1="12" y2="108" stroke={ENCRE} strokeWidth="3"/><rect x="190" y="24" width="20" height="30" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/><rect x="190" y="68" width="20" height="30" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/>
    <line x1="176" x2="176" y1="106" y2="24" stroke={BLEU} strokeWidth="2.5"/>{tete(176, 14, 'haut', BLEU)}{txt(164, 66, 'U', BLEU, 15)}
    {[[20, 'U₁'], [64, 'U₂']].map(([y, n]) => <g key={n}><line x1="226" x2="226" y1={y + 38} y2={y + 6} stroke={BLEU} strokeWidth="2.5"/>{tete(226, y, 'haut', BLEU)}{txt(244, y + 24, n, BLEU, 15)}</g>)}
    {txt(214, 132, 'U = U₁ + U₂', ENCRE, 15)}
  </Carte>);
export const SvgCarteConventions = () => (
  <Carte label="Convention récepteur : flèches de tension et d’intensité de sens opposés. Convention générateur : flèches de même sens." h={158}>
    {[[72, 'récepteur', 'bas', 'P > 0 : reçoit'], [222, 'générateur', 'haut', 'P > 0 : fournit']].map(([x, n, sens, p]) => <g key={n}>
      {txt(x, 16, n, ENCRE, 14)}
      <line x1={x} x2={x} y1="26" y2="126" stroke={ENCRE} strokeWidth="3"/><rect x={x - 14} y="62" width="28" height="44" fill="#fff" stroke={ENCRE} strokeWidth="3"/>
      {tete(x, sens === 'bas' ? 50 : 36, sens, ROUGE)}{txt(x - 16, 48, 'I', ROUGE, 16)}
      <line x1={x + 28} x2={x + 28} y1="108" y2="68" stroke={BLEU} strokeWidth="2.6"/>{tete(x + 28, 60, 'haut', BLEU)}{txt(x + 44, 90, 'U', BLEU, 16)}
      {txt(x, 148, p, sens === 'bas' ? VIOLET : VERT, 14)}</g>)}
  </Carte>);
export const SvgCarteEnergie = () => (
  <Carte label="L’énergie échangée pendant une durée est l’aire du rectangle sous le chronogramme de la puissance constante." h={140}>
    <rect x="50" y="40" width="190" height="66" fill={VIOLET} opacity="0.2"/><path d="M50,40 H240" stroke={ORANGE} strokeWidth="4"/>
    <path d="M50,14 V106 H280" fill="none" stroke={ENCRE} strokeWidth="2"/>{txt(34, 45, 'P', ORANGE, 16)}{txt(272, 126, 't', ENCRE, 15)}
    {txt(145, 80, 'E = P × Δt', VIOLET, 16)}<path d="M54,120 H236 m-9,-5 l9,5 l-9,5 M63,115 l-9,5 l9,5" fill="none" stroke={ENCRE} strokeWidth="2"/>{txt(145, 137, 'Δt', ENCRE, 14)}
  </Carte>);
export const SvgCarteMoyenne = () => (
  <Carte label="La puissance moyenne est la puissance constante qui échangerait la même énergie sur la même durée : énergie totale divisée par la durée." h={140}>
    <rect x="50" y="24" width="70" height="56" fill={VIOLET} opacity="0.25"/><rect x="120" y="80" width="140" height="24" fill={VERT} opacity="0.3"/>
    <path d="M50,24 H120 M120,104 H260" stroke={ORANGE} strokeWidth="4"/><path d="M50,73 H260" stroke={ENCRE} strokeWidth="2.5" strokeDasharray="7 5"/>
    <path d="M50,10 V116 M50,80 H280" fill="none" stroke={ENCRE} strokeWidth="2"/>{txt(30, 40, 'P', ORANGE, 16)}{txt(204, 66, 'moyenne', ENCRE, 14)}
    {txt(150, 134, 'les énergies comptent avec leur signe', ENCRE, 13)}
  </Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type:'sti1Circ', objet, titre, lignes:[…] }
export function SchemaSti1Circ(s) {
  const boite = (x, y, w, n, c = '#fff') => <g><rect x={x} y={y} width={w} height="40" rx="7" fill={c} stroke={ENCRE} strokeWidth="2.5"/><text x={x + w / 2} y={y + 25} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ENCRE}>{n}</text></g>;
  const fils = (x1, x2) => <path d={`M${x1},78 H${x2} M${x1},102 H${x2}`} stroke={ENCRE} strokeWidth="2.5" fill="none"/>;
  const duo = (a, b) => <g>{fils(120, 200)}{boite(20, 70, 100, a, '#e0f2fe')}{boite(200, 70, 100, b, '#fef3c7')}</g>;
  const dessin = {
    libre: <g>{s.fleche ? <path d="M150,90 H170 M162,83 L172,90 L162,97" fill="none" stroke={ENCRE} strokeWidth="2.5"/> : fils(150, 170)}{boite(2, 70, 148, s.a, '#e0f2fe')}{boite(170, 70, 148, s.b, '#fef3c7')}</g>,
    velo: duo('batterie', 'moteur'), usb: duo('ordinateur', 'clé USB'), voiture: duo('batterie', 'démarreur'), chargeur: duo('chargeur', 'téléphone'), externe: duo('batterie ext.', 'téléphone'), appareil: duo('alimentation', 'appareil'),
    lampe: <g><path d="M60,60 H260 V130 H60 Z" fill="none" stroke={ENCRE} strokeWidth="2.5"/><line x1="44" x2="76" y1="90" y2="90" stroke={ENCRE} strokeWidth="3"/><rect x="50" y="94" width="20" height="8" fill="#fff"/><line x1="52" x2="68" y1="100" y2="100" stroke={ENCRE} strokeWidth="6"/><circle cx="260" cy="95" r="16" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/><path d="M249,84 l22,22 M271,84 l-22,22" stroke={ENCRE} strokeWidth="2"/><text x="60" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill={ENCRE}>pile</text><text x="260" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill={ENCRE}>lampe</text></g>,
    guirlande: <g><path d="M40,58 H270 M40,136 H270 M100,58 V136 M185,58 V136 M270,58 V136 M40,58 V136" fill="none" stroke={ENCRE} strokeWidth="2.5"/><rect x="24" y="78" width="32" height="36" rx="6" fill="#e0f2fe" stroke={ENCRE} strokeWidth="2"/>{[100, 185, 270].map(x => <circle key={x} cx={x} cy="97" r="13" fill="#fde047" stroke={ENCRE} strokeWidth="2.5"/>)}</g>,
    sources: <g>{fils(100, 220)}{boite(10, 70, 90, 'source', '#e0f2fe')}{boite(220, 40, 90, 'lampe', '#fef3c7')}{boite(220, 100, 90, 'ventilateur', '#fef3c7')}<path d="M160,78 V52 H220 M160,102 V128 H220" fill="none" stroke={ENCRE} strokeWidth="2.5"/></g>,
    mesures: <g><path d="M50,30 V130 H290" fill="none" stroke={ENCRE} strokeWidth="2"/><path d="M50,130 L250,50" stroke={GRIS} strokeWidth="2" strokeDasharray="6 4"/>{[[70, 122], [90, 114], [110, 106], [130, 98]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={BLEU}/>)}<text x="56" y="40" fontSize="13" fontWeight="800" fill={ENCRE}>U (V)</text><text x="290" y="150" textAnchor="end" fontSize="13" fontWeight="800" fill={ENCRE}>I (A)</text></g>,
  }[s.objet];
  return (
    <svg viewBox={`0 0 320 ${s.objet === 'libre' ? 148 + 18 * ((s.lignes || []).length - 1) : 196}`} role="img" aria-label={`${s.titre}. ${(s.lignes || []).join(', ')}`} style={{ width: '100%', maxWidth: 340, display: 'block', margin: '0 auto' }}>
      <text x="160" y="20" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={ENCRE}>{s.titre}</text>
      {dessin}
      {(s.lignes || []).map((l, i) => <text key={i} x="160" y={(s.objet === 'libre' ? 138 : 172) + i * 18} textAnchor="middle" fontSize="12.5" fill={GRIS}>{l}</text>)}
    </svg>);
}
