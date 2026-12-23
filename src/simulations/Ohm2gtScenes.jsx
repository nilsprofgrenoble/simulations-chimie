// Scènes de la simulation 69 « Loi d'Ohm, caractéristique et capteur résistif » (2GT) : banc de mesure (montage ou schéma), capteurs, graphiques manipulables.
//  Les appareils viennent de la simulation 68 (Circuits2gtScenes.jsx) : même table, mêmes couleurs (ampèremètre orange, voltmètre bleu).
import { useRef, useState } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { pointsSurFil } from "./elecOutils";
import { Generateur, LampeReelle, ResistorReel, Multimetre, Etiquette, Pointe, useDefile, ROUGE, BLEU, VERT, VIOLET, ENCRE, GRIS } from "./Circuits2gtScenes";
import * as M from "./ohm2gtModele";

const { NB, nbf } = M;
const lisible = { stroke: '#fff', strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const mono = 'ui-monospace, monospace';
const borner = (v, a, b) => Math.min(b, Math.max(a, v));
const fleches = f => ev => { const d = ['ArrowRight', 'ArrowUp'].includes(ev.key) ? 1 : ['ArrowLeft', 'ArrowDown'].includes(ev.key) ? -1 : 0; if (d) { ev.preventDefault(); f(d); } };
const entree = f => ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
const UG = <>U<tspan fontSize="15" dy="4">G</tspan></>;
const cadre = fond => ({ display: 'block', margin: '0 auto', borderRadius: 14, border: `1px solid ${KIT.bord}`, background: fond, userSelect: 'none', WebkitUserSelect: 'none' });

// Glissement d'une poignée : prend(nom) sur la poignée, bouge/lache sur le svg ; f(nom, {X, Y}) pendant le geste
function useGlisse(f) {
  const ref = useRef(null), [quoi, setQuoi] = useState(null);
  const prend = nom => ev => { ev.preventDefault(); ev.stopPropagation(); ref.current.setPointerCapture?.(ev.pointerId); setQuoi(nom); };
  return { ref, prend, gestes: { onPointerMove: ev => { if (quoi) f(quoi, coordSvg(ref.current, ev)); }, onPointerUp: () => setQuoi(null), onPointerCancel: () => setQuoi(null) } };
}

// Bouton « Noter la mesure » dessiné sur la table, à côté des appareils
const BoutonNoter = ({ x, y, f }) => <g role="button" tabIndex={0} aria-label="Noter cette mesure" className="ci2-clic" onClick={f} onKeyDown={entree(f)} transform={`translate(${x} ${y})`}>
  <rect x="-80" y="-29" width="160" height="58" rx="14" fill="#15803d" stroke="#fff" strokeWidth="3" filter="url(#ci2-ombre)"/><path d="M-60,0 h18 M-51,-9 v18" stroke="#fff" strokeWidth="4" strokeLinecap="round"/><text x="16" y="7" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">Noter</text></g>;

// ══════════ Le banc de mesure ══════════
const XG = 95, YH = 108, YB = 312, XD = 548, XR = 415, XA = 226, YV = 214, XP = 330;
// eslint-disable-next-line react-refresh/only-export-components
export const nomDip = d => d === 'lampe' ? 'lampe' : d === '?' ? 'R = ?' : `${d}${NB}Ω`;
// dip : 'lampe', une résistance ou '?' (résistor dont la valeur est cachée) ; u, i : tension aux bornes du dipôle (V) et intensité (mA)
// ug : tension du générateur ; rp : résistor en série (point de fonctionnement) ; bac : dipôles de la réserve ; on : { ug, dip }
export function SceneBanc({ dip, u, i, ug = u, vue = 'montage', etroit, rp = null, bac = null, on = {}, invite, texteA, texteV, fleche }) {
  const reel = vue === 'montage', W = bac ? 690 : 600, haut = etroit ? 44 : 0, def = useDefile({ I: i * 2.6, I1: 0, I2: 0 });
  const angle = ((ug / M.U_MAX) - 0.5) * 4.7;
  const { ref, prend, gestes } = useGlisse((_, p) => { const a = borner(Math.atan2(p.X - XG, 238 - p.Y), -2.35, 2.35); on.ug(M.borneU((a / 4.7 + 0.5) * M.U_MAX)); });
  const fil = [[XG, 218], [XG, YH], [XD, YH], [XD, YB], [XG, YB], [XG, 218]];
  const ecl = dip === 'lampe' ? Math.min(1, Math.pow((u * i) / 600, 0.75)) : 0, lampe = dip === 'lampe';
  const tA = texteA || `${nbf(i, 1)}${NB}mA`, tV = texteV || `${nbf(u, 2)}${NB}V`;
  return (
    <svg ref={ref} viewBox={`0 ${-haut} ${W} ${350 + haut}`} role="img" width="100%" {...gestes} style={{ ...cadre(reel ? '#f3e9db' : '#fff'), maxWidth: 620 }}
      aria-label={`${reel ? 'Montage' : 'Schéma'} : un générateur réglable, un ampèremètre en série et un voltmètre aux bornes ${lampe ? 'd’une lampe' : 'd’un résistor'}${rp ? ' ; un second résistor est en série' : ''}.`}>
      <defs>
        <radialGradient id="ci2-halo"><stop offset="0" stopColor="#fde047" stopOpacity="0.95"/><stop offset="0.45" stopColor="#fde047" stopOpacity="0.5"/><stop offset="1" stopColor="#fde047" stopOpacity="0"/></radialGradient>
        <filter id="ci2-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.28"/></filter>
      </defs>
      {reel && <g stroke="#e6d6bf" strokeWidth="2">{[46, 134, 222, 310].map(y => <line key={y} x1="0" x2={W} y1={y} y2={y}/>)}<path d="M150,46 V134 M470,134 V222 M250,222 V310 M40,310 V350 M420,310 V350 M330,-46 V46"/></g>}
      <polyline points={fil.map(p => p.join(',')).join(' ')} fill="none" stroke={reel ? '#1e3a5f' : ENCRE} strokeWidth={reel ? 9 : 3.2} strokeLinejoin="round"/>
      {reel && <polyline points={fil.map(p => p.join(',')).join(' ')} fill="none" stroke="#5b7fa8" strokeWidth="2.5" strokeLinejoin="round" transform="translate(-1 -2.4)" opacity="0.75"/>}
      {i > 0 && pointsSurFil(fil, 1, def.I, 26).map(([x, y], j) => <circle key={j} cx={x} cy={y} r="4.6" fill="#f59e0b" stroke={reel ? '#fff7ed' : '#fff'} strokeWidth="1"/>)}
      {/* générateur */}
      {reel ? <Generateur ug={ug} angle={angle}/> : <g><circle cx={XG} cy="218" r="27" fill="#fff" stroke={ENCRE} strokeWidth="3.2"/><text x={XG} y="226" textAnchor="middle" fontSize="24" fontWeight="800" fill={ENCRE}>G</text></g>}
      <text x={XG + 16} y="162" fontSize="25" fontWeight="800" fill="#b91c1c" {...lisible}>+</text><text x={XG + 16} y={reel ? 291 : 283} fontSize="25" fontWeight="800" fill={ENCRE} {...lisible}>−</text>
      {reel && on.ug && <g className="xa-poignee" role="slider" tabIndex={0} aria-label="Tension du générateur, en volts" aria-valuemin={0} aria-valuemax={M.U_MAX} aria-valuenow={ug} aria-valuetext={`${nbf(ug, 1)} V`} onPointerDown={prend('ug')} onKeyDown={fleches(d => on.ug(M.borneU(ug + d * M.U_PAS)))}>
        <circle cx={XG} cy="238" r="34" fill="transparent"/>{invite === 'ug' && <circle className="xa-pulse" cx={XG} cy="238" r="27" fill="none" stroke={ROUGE} strokeWidth="4"/>}<circle className="xa-anneau" cx={XG} cy="238" r="22" fill="none" stroke={ROUGE} strokeWidth="2.5" strokeDasharray="5 4"/></g>}
      {/* cordons du voltmètre, puis dipôle */}
      {reel ? <><path d={`M${XR - 36},${YV + 24} C${XR - 92},${YV + 60} ${XR - 96},${YH + 40} ${XR - 50},${YH}`} fill="none" stroke="#dc2626" strokeWidth="5" strokeLinecap="round"/><path d={`M${XR + 36},${YV + 24} C${XR + 92},${YV + 60} ${XR + 96},${YH + 40} ${XR + 50},${YH}`} fill="none" stroke="#111827" strokeWidth="5" strokeLinecap="round"/></>
        : <><path d={`M${XR - 62},${YH} V${YV} H${XR + 62} V${YH}`} fill="none" stroke={ENCRE} strokeWidth="2.6"/>{[-62, 62].map(d => <circle key={d} cx={XR + d} cy={YH} r="5" fill={ENCRE}/>)}</>}
      {reel ? (lampe ? <LampeReelle x={XR} y={YH} h ecl={ecl} i0={100}/> : dip === '?' ? <g transform={`translate(${XR} ${YH})`}><rect x="-48" y="-22" width="96" height="44" rx="8" fill="#334155" stroke="#1e293b" strokeWidth="1.5"/><line x1="-38" x2="38" y1="0" y2="0" stroke="#cbd5e1" strokeWidth="3.5"/><rect x="-27" y="-14" width="54" height="28" rx="6" fill="#ede9fe" stroke={VIOLET} strokeWidth="2.5"/><text y="8" textAnchor="middle" fontSize="22" fontWeight="800" fill={VIOLET}>?</text></g> : <ResistorReel x={XR} y={YH} h R={dip}/>)
        : lampe ? <g><circle cx={XR} cy={YH} r="23" fill={ecl > 0.01 ? `rgb(255,${Math.round(250 - 26 * ecl)},${Math.round(225 - 150 * ecl)})` : '#fff'} stroke={ENCRE} strokeWidth="3.2"/><path d={`M${XR - 16.3},${YH - 16.3} l32.6,32.6 m-32.6,0 l32.6,-32.6`} stroke={ENCRE} strokeWidth="3"/></g>
          : <rect x={XR - 34} y={YH - 14} width="68" height="28" fill="#fff" stroke={ENCRE} strokeWidth="3.2"/>}
      {reel && [-50, 50].map(d => <circle key={d} cx={XR + d} cy={YH} r="7.5" fill={d < 0 ? '#dc2626' : '#111827'} stroke="#fff" strokeWidth="2.5"/>)}
      <text x={lampe && reel ? XR + 34 : XR} y={lampe && reel ? YH - 40 : YH - (reel ? 34 : fleche ? 60 : 36)} textAnchor={lampe && reel ? 'start' : 'middle'} fontSize="22" fontWeight="800" fill={dip === '?' ? VIOLET : ENCRE} {...lisible}>{nomDip(dip)}</text>
      {!reel && fleche && <g><line x1={XR + 44} x2={XR - 36} y1={YH - 32} y2={YH - 32} stroke={BLEU} strokeWidth="3.2"/><Pointe x={XR - 40} y={YH - 32} s="g" c={BLEU}/><text x={XR - 54} y={YH - 25} textAnchor="end" fontSize="22" fontWeight="800" fill={BLEU} {...lisible}>U</text>
        <Pointe x={306} y={YH} s="d" c={ROUGE} t={11}/><text x="306" y={YH + 34} textAnchor="middle" fontSize="22" fontWeight="800" fill={ROUGE} {...lisible}>I</text>
        {rp && <><line x1={XG - 42} x2={XG - 42} y1="262" y2="184" stroke={BLEU} strokeWidth="3.2"/><Pointe x={XG - 42} y={180} s="h" c={BLEU}/><text x={XG - 42} y="166" textAnchor="middle" fontSize="22" fontWeight="800" fill={BLEU}>{UG}</text></>}</g>}
      {rp && (reel ? <ResistorReel x={XP} y={YB} h R={rp}/> : <rect x={XP - 34} y={YB - 14} width="68" height="28" fill="#fff" stroke={ENCRE} strokeWidth="3.2"/>)}
      {rp && <text x={XP} y={YB - 30} textAnchor="middle" fontSize="22" fontWeight="800" fill={ENCRE} {...lisible}>R = {rp}{NB}Ω</text>}
      {/* appareils */}
      {reel ? <><Multimetre petit x={XA} y={YH} lettre="A" texte={tA}/><Multimetre x={XR} y={YV} lettre="V" texte={tV}/></>
        : <><circle cx={XA} cy={YH} r="21" fill="#fff" stroke={ROUGE} strokeWidth="3.4"/><text x={XA} y={YH + 8} textAnchor="middle" fontSize="23" fontWeight="800" fill={ROUGE}>A</text><Etiquette x={XA} y={YH - 40} texte={tA} c={ROUGE}/>
          <circle cx={XR} cy={YV} r="21" fill="#fff" stroke={BLEU} strokeWidth="3.4"/><text x={XR} y={YV + 8} textAnchor="middle" fontSize="23" fontWeight="800" fill={BLEU}>V</text><Etiquette x={XR} y={YV + 44} texte={tV} c={BLEU}/></>}
      {on.noter && <BoutonNoter x={234} y={226} f={on.noter}/>}
      {/* réserve de dipôles */}
      {bac && <g><rect x="574" y="10" width="106" height={16 + bac.length * 78} rx="12" fill="#c8a77c" stroke="#8b6b41" strokeWidth="2.5"/><rect x="581" y="17" width="92" height={2 + bac.length * 78} rx="8" fill="#a88557"/>
        {bac.map((d, k) => { const y = 21 + k * 78, act = d === dip; return <g key={d} {...(on.dip ? { role: 'button', tabIndex: 0, 'aria-pressed': act, 'aria-label': `Brancher ${d === 'lampe' ? 'la lampe' : `le résistor de ${d} ohms`}`, onClick: () => on.dip(d), onKeyDown: entree(() => on.dip(d)), className: 'ci2-clic' } : {})}>
          <rect x="585" y={y} width="84" height="72" rx="8" fill={act ? '#fff7ed' : '#f5e6cf'} stroke={act ? ROUGE : '#8b6b41'} strokeWidth={act ? 3.5 : 1.5}/>
          {invite === 'dip' && !act && <rect className="xa-pulse" x="585" y={y} width="84" height="72" rx="8" fill="none" stroke={ROUGE} strokeWidth="4"/>}
          <g opacity={act ? 0.35 : 1} transform={`translate(627 ${y + (d === 'lampe' ? 44 : 25)}) scale(${d === 'lampe' ? 0.62 : 0.78})`}>{d === 'lampe' ? <g><rect x="-9" y="-16" width="18" height="17" rx="2" fill="#d6d3d1" stroke="#78716c"/><path d="M-8,-15 C-9,-22 -20,-24 -20,-36 A20,20 0 1 1 20,-36 C20,-24 9,-22 8,-15 Z" fill="#e2f0fa" stroke="#64748b" strokeWidth="2.4"/><path d="M-4,-16 L-7,-34 L-3.5,-39 L0,-33 L3.5,-39 L7,-34 L4,-16" fill="none" stroke="#57534e" strokeWidth="2.6"/></g> : <ResistorReel x={0} y={0} h R={d}/>}</g>
          <text x="627" y={y + 64} textAnchor="middle" fontSize="18" fontWeight="800" fill={ENCRE}>{nomDip(d)}</text></g>; })}</g>}
    </svg>);
}

// ══════════ Les capteurs résistifs ══════════
const TY = th => 262 - ((th - 0) / 80) * 176;                        // thermomètre : y de la graduation θ
const HY = h => 196 - ((h - 10) / 40) * 96;                          // hauteur de la lampe de bureau
// cap : 'ctn' | 'ldr' ; th (°C), h (cm) ; texte : affichage de l'ohmmètre ; on(v) : nouvelle température ou nouvelle hauteur
export function SceneCapteur({ cap, th, h, etroit, on, invite, texte, micro, noter }) {
  const haut = etroit ? 44 : 0, ctn = cap === 'ctn', e = M.lux(h), R = ctn ? M.rCtn(th) : M.rLdr(e);
  const { ref, prend, gestes } = useGlisse((_, p) => on(ctn ? borner(Math.round((262 - p.Y) / 176 * 80 / 5) * 5, M.TH_MIN, M.TH_MAX) : borner(Math.round(((196 - p.Y) / 96 * 40 + 10) / 2) * 2, M.H_MIN, M.H_MAX)));
  const chaud = borner((th - 10) / 60, 0, 1), seuil = micro && micro.seuil, alarme = micro && th >= seuil;
  const eau = `rgb(${Math.round(186 + 40 * chaud)},${Math.round(226 - 24 * chaud)},${Math.round(253 - 40 * chaud)})`;
  return (
    <svg ref={ref} viewBox={`0 ${-haut} 600 ${350 + haut}`} role="img" width="100%" {...gestes} style={{ ...cadre('#f3e9db'), maxWidth: 620 }}
      aria-label={ctn ? `Une thermistance et un thermomètre plongent dans un bécher d’eau à ${th} °C ; un ohmmètre mesure la résistance du capteur.` : `Une lampe éclaire une photorésistance : éclairement de ${e} lux ; un ohmmètre mesure la résistance du capteur.`}>
      <defs><filter id="ci2-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.28"/></filter>
        <linearGradient id="oh2-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde047" stopOpacity="0.85"/><stop offset="1" stopColor="#fde047" stopOpacity="0.15"/></linearGradient></defs>
      <rect x="0" y="306" width="600" height="44" fill="#dcc7a6"/><line x1="0" x2="600" y1="306" y2="306" stroke="#c4a97f" strokeWidth="2"/>
      {ctn ? <g>
        {/* plaque chauffante, bécher */}
        <rect x="58" y="284" width="250" height="34" rx="7" fill="#475569" stroke="#1e293b" strokeWidth="2"/><rect x="82" y="277" width="202" height="9" rx="3" fill={th > 25 ? `rgb(${Math.round(120 + 120 * chaud)},${Math.round(80 - 20 * chaud)},60)` : '#94a3b8'}/><circle cx="286" cy="302" r="7" fill={th > 25 ? '#f97316' : '#94a3b8'}/>
        <path d="M94,128 V266 Q94,276 104,276 H262 Q272,276 272,266 V128 Z" fill={eau} opacity="0.85"/>
        <ellipse cx="183" cy="128" rx="89" ry="7" fill="#fff" opacity="0.55"/>
        {th <= 15 && [[120, 122], [226, 124], [198, 119]].map(([x, y], k) => <rect key={k} x={x} y={y} width="24" height="20" rx="5" fill="#fff" fillOpacity="0.85" stroke="#93c5fd" strokeWidth="1.8" transform={`rotate(${[-9, 12, 5][k]} ${x + 12} ${y + 10})`}/>)}
        {th >= 45 && [[112, 0], [236, 0.7], [214, 1.4]].map(([x, d], k) => <path key={k} className="oh2-vapeur" style={{ animationDelay: `${d}s` }} d={`M${x},108 q9,-12 0,-24 q-9,-12 0,-24`} fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" opacity="0.6"/>)}
        <path d="M86,88 H94 V266 Q94,276 104,276 H262 Q272,276 272,266 V88 H280" fill="none" stroke="#64748b" strokeWidth="3.5" strokeLinejoin="round" opacity="0.85"/>
        {/* sonde : thermistance au bout d'une gaine */}
        <path d="M136,216 V60 C136,24 330,30 392,84" fill="none" stroke="#111827" strokeWidth="4.5"/>
        <rect x="129" y="96" width="14" height="112" rx="6" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8"/><circle cx="136" cy="220" r="13" fill="#7c2d12" stroke="#431407" strokeWidth="2"/><path d="M130,215 a7,7 0 0 1 7,-5" stroke="#fed7aa" strokeWidth="2.4" fill="none" strokeLinecap="round"/>
        <text x="136" y="256" textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE} {...lisible}>capteur</text>
        {/* thermomètre */}
        <rect x="205" y="62" width="20" height="206" rx="10" fill="#fff" stroke="#475569" strokeWidth="2.2"/><circle cx="215" cy="262" r="12" fill="#dc2626"/><rect x="211" y={TY(th)} width="8" height={262 - TY(th)} fill="#dc2626"/>
        {[0, 20, 40, 60, 80].map(v => <line key={v} x1="225" x2="233" y1={TY(v)} y2={TY(v)} stroke={ENCRE} strokeWidth="2"/>)}
        <g {...(on ? { className: 'xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Température de l’eau', 'aria-valuemin': M.TH_MIN, 'aria-valuemax': M.TH_MAX, 'aria-valuenow': th, 'aria-valuetext': `${th} °C`, onPointerDown: prend('th'), onKeyDown: fleches(d => on(borner(th + 5 * d, M.TH_MIN, M.TH_MAX))) } : {})}>
          {on && <rect x="180" y={TY(th) - 30} width="150" height="60" fill="transparent"/>}
          {on && invite && <circle className="xa-pulse" cx="215" cy={TY(th)} r="18" fill="none" stroke={ROUGE} strokeWidth="4"/>}
          <path d={`M229,${TY(th)} l12,-15 h70 v30 h-70 Z`} fill="#fff" stroke={ROUGE} strokeWidth="2.6" strokeLinejoin="round"/><text x="275" y={TY(th) + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill={ROUGE}>{th}{NB}°C</text>
          {on && <circle className="xa-anneau" cx="215" cy={TY(th)} r="12" fill={ROUGE} stroke="#fff" strokeWidth="3"/>}</g>
      </g> : <g>
        {/* lampe de bureau, réglable en hauteur */}
        <rect x="66" y="298" width="96" height="12" rx="5" fill="#334155"/><rect x="108" y="44" width="10" height="256" fill="#64748b"/>
        <path d={`M196,${HY(h)} L${196 - 62 - (298 - HY(h)) * 0.12},298 H${258 + (298 - HY(h)) * 0.12} Z`} fill="url(#oh2-cone)"/>
        <g><rect x="104" y={HY(h) - 40} width="18" height="24" rx="4" fill="#1e293b"/><path d={`M118,${HY(h) - 28} H196`} stroke="#334155" strokeWidth="8"/><path d={`M176,${HY(h) - 32} H216 L238,${HY(h) + 2} H154 Z`} fill="#0f766e" stroke="#134e4a" strokeWidth="2" strokeLinejoin="round"/><ellipse cx="196" cy={HY(h) + 3} rx="22" ry="9" fill="#fef08a" stroke="#facc15" strokeWidth="2"/></g>
        <g {...(on ? { className: 'xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Hauteur de la lampe', 'aria-valuemin': M.H_MIN, 'aria-valuemax': M.H_MAX, 'aria-valuenow': h, 'aria-valuetext': `${h} cm, éclairement ${e} lux`, onPointerDown: prend('h'), onKeyDown: fleches(d => on(borner(h + 2 * d, M.H_MIN, M.H_MAX))) } : {})}>
          {on && <rect x="96" y={HY(h) - 48} width="150" height="68" fill="transparent"/>}{on && invite && <circle className="xa-pulse" cx="113" cy={HY(h) - 28} r="20" fill="none" stroke={ROUGE} strokeWidth="4"/>}{on && <circle className="xa-anneau" cx="113" cy={HY(h) - 28} r="13" fill={ROUGE} stroke="#fff" strokeWidth="3"/>}</g>
        {/* photorésistance vue de trois quarts */}
        <path d="M222,300 C300,336 350,210 392,98" fill="none" stroke="#111827" strokeWidth="4.5"/>
        <ellipse cx="196" cy="294" rx="32" ry="14" fill="#fef3c7" stroke="#a16207" strokeWidth="2.4"/><path d="M174,294 h8 v-6 h8 v12 h8 v-12 h8 v12 h8 v-6 h6" fill="none" stroke="#b45309" strokeWidth="3"/>
        <text x="196" y="337" textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE} {...lisible}>photorésistance</text>
        <text x="258" y="70" fontSize="19" fontWeight="800" fill={ROUGE} {...lisible}>{e}{NB}lux</text>
      </g>}
      {/* ohmmètre */}
      <g transform="translate(470 110) scale(1.35)"><Multimetre x={0} y={0} lettre="Ω" texte={texte || `${nbf(R, 2)} kΩ`}/></g>
      <text x="470" y="184" textAnchor="middle" fontSize="18" fontWeight="800" fill={VIOLET} {...lisible}>ohmmètre</text>
      {noter && <BoutonNoter x={470} y={248} f={noter}/>}
      {micro && <g transform="translate(470 252)"><rect x="-92" y="-44" width="184" height="88" rx="8" fill="#0f766e" stroke="#134e4a" strokeWidth="2.5" filter="url(#ci2-ombre)"/><rect x="-80" y="-34" width="116" height="36" rx="4" fill="#0f172a"/><text x="-22" y="-9" textAnchor="middle" fontSize="21" fontWeight="700" fontFamily={mono} fill="#4ade80">{`${nbf(M.thDe(R), 0)} °C`}</text>
        <rect x="-74" y="12" width="62" height="20" rx="3" fill="#111827"/>{[0, 1, 2, 3, 4].map(k => <path key={k} d={`M${-68 + k * 12},12 v-4 M${-68 + k * 12},32 v4`} stroke="#cbd5e1" strokeWidth="3"/>)}
        {alarme && <circle cx="62" cy="-12" r="26" fill="#ef4444" opacity="0.3"/>}<circle cx="62" cy="-12" r="13" fill={alarme ? '#ef4444' : '#7f1d1d'} stroke="#fecaca" strokeWidth="2"/><text x="42" y="32" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">alarme</text></g>}
    </svg>);
}

// ══════════ Graphique manipulable ══════════
// ax : { xmax, dx, sx, ymax, dy, sy, xlab, ylab } (dx, dy : graduations chiffrées ; sx, sy : quadrillage fin)
// courbes : [{ pts, c, tirets }] ; nuages : [{ pts, c, r }] ; textes : [{ x, y, t, c, a }] (en unités du graphique)
// pivot : { k, on } droite U = k × I à incliner ; barre : { i, on, ys: [[y, couleur]] } ligne verticale à glisser ; lecture : { y, on, x } ligne horizontale à glisser
export function GrapheU({ ax, courbes = [], nuages = [], textes = [], pivot, barre, lecture, courant, etroit, label, invite }) {
  const W = 480, H = 316, L = 58, T = etroit ? 44 : 26, B = 50, D = 24, pw = W - L - D, ph = H - T - B;
  const X = x => L + (x / ax.xmax) * pw, Y = y => T + ph - (y / ax.ymax) * ph;
  const iX = px => (px - L) / pw * ax.xmax, iY = py => (T + ph - py) / ph * ax.ymax;
  const { ref, prend, gestes } = useGlisse((q, p) => {
    if (q === 'pivot') { const i = Math.max(iX(p.X), 0.5), u = Math.max(iY(p.Y), 0.02); pivot.on(borner(Math.round(1000 * u / i / 5) * 5, 20, 400)); }
    if (q === 'barre') barre.on(borner(Math.round(iX(p.X)), 0, barre.max));
    if (q === 'lecture') lecture.on(borner(Math.round(iY(p.Y) * 10) / 10, lecture.min, lecture.max));
  });
  const suite = (m, d) => Array.from({ length: Math.round(m / d) + 1 }, (_, k) => k * d), n = v => String(Math.round(v * 100) / 100).replace('.', ',');
  const id = `oh2-${label.length}-${ax.xmax}`;
  const kb = pivot && Math.min(ax.xmax, 1000 * ax.ymax / pivot.k), px = pivot && kb * 0.82, py = pivot && pivot.k * px / 1000;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" width="100%" {...gestes} aria-label={label} style={{ ...cadre('#fff'), maxWidth: 500 }}>
      <defs><clipPath id={id}><rect x={L} y={T - 4} width={pw + 4} height={ph + 4}/></clipPath></defs>
      {ax.sx && suite(ax.xmax, ax.sx).map(v => <line key={'a' + v} x1={X(v)} x2={X(v)} y1={T} y2={T + ph} stroke="#eef2f7" strokeWidth="1.2"/>)}{ax.sy && suite(ax.ymax, ax.sy).map(v => <line key={'b' + v} y1={Y(v)} y2={Y(v)} x1={L} x2={L + pw} stroke="#eef2f7" strokeWidth="1.2"/>)}
      {suite(ax.xmax, ax.dx).map(v => <g key={'x' + v}><line x1={X(v)} x2={X(v)} y1={T} y2={T + ph} stroke="#cfd8e3" strokeWidth="1.3"/><text x={X(v)} y={T + ph + 20} fontSize="16.5" textAnchor="middle" fill={GRIS}>{n(v)}</text></g>)}
      {suite(ax.ymax, ax.dy).map(v => <g key={'y' + v}><line y1={Y(v)} y2={Y(v)} x1={L} x2={L + pw} stroke="#cfd8e3" strokeWidth="1.3"/><text x={L - 8} y={Y(v) + 6} fontSize="16.5" textAnchor="end" fill={GRIS}>{n(v)}</text></g>)}
      <path d={`M${L},${T - 6} V${T + ph} H${L + pw + 6}`} fill="none" stroke={ENCRE} strokeWidth="2.2"/>
      <text x={L + pw} y={H - 9} fontSize="17.5" fontWeight="800" textAnchor="end" fill={ENCRE}>{ax.xlab}</text>
      <text transform={`translate(18 ${T + ph / 2}) rotate(-90)`} fontSize="17.5" fontWeight="800" textAnchor="middle" fill={ENCRE}>{ax.ylab}</text>
      <g clipPath={`url(#${id})`}>{courbes.map((c, k) => <polyline key={k} fill="none" stroke={c.c} strokeWidth={c.e || 3.4} strokeDasharray={c.tirets ? '9 6' : undefined} strokeLinejoin="round" points={c.pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}/>)}
        {pivot && <line x1={X(0)} y1={Y(0)} x2={X(kb)} y2={Y(pivot.k * kb / 1000)} stroke={VERT} strokeWidth="3.6"/>}</g>
      {lecture && <g>{lecture.x && <path d={`M${L},${Y(lecture.y)} H${X(lecture.x)} V${T + ph}`} fill="none" stroke={ROUGE} strokeWidth="2.8" strokeDasharray="7 5"/>}{lecture.x && <><circle cx={X(lecture.x)} cy={Y(lecture.y)} r="6.5" fill={ROUGE} stroke="#fff" strokeWidth="2"/><Pointe x={X(lecture.x)} y={T + ph - 9} s="b" c={ROUGE}/></>}</g>}
      {barre && <g><line x1={X(barre.i)} x2={X(barre.i)} y1={T} y2={T + ph} stroke={ENCRE} strokeWidth="2.4" strokeDasharray="6 5"/>{barre.ys.map(([y, c], k) => y >= 0 && y <= ax.ymax && <circle key={k} cx={X(barre.i)} cy={Y(y)} r={7 + (barre.ok && k === 0 ? 3 : 0)} fill={barre.ok ? VERT : c} stroke="#fff" strokeWidth="2.4"/>)}</g>}
      {nuages.map((s, k) => <g key={k}>{s.pts.map(([x, y], j) => <circle key={j} className="oh2-pt" cx={X(x)} cy={Y(y)} r={s.r || 6} fill={s.c} stroke="#fff" strokeWidth="1.8"/>)}</g>)}
      {courant && courant[0] <= ax.xmax && <circle cx={X(courant[0])} cy={Y(courant[1])} r="9.5" fill="none" stroke={ROUGE} strokeWidth="3" strokeDasharray="4 3"/>}
      {textes.map((t, k) => <text key={k} x={X(t.x)} y={Y(t.y)} textAnchor={t.a || 'start'} fontSize="17.5" fontWeight="800" fill={t.c} {...lisible}>{t.t}</text>)}
      {pivot && <g className="xa-poignee" role="slider" tabIndex={0} aria-label="Inclinaison de la droite" aria-valuemin={20} aria-valuemax={400} aria-valuenow={pivot.k} aria-valuetext={`pente ${pivot.k} ohms`} onPointerDown={prend('pivot')} onKeyDown={fleches(d => pivot.on(borner(pivot.k + 5 * d, 20, 400)))}><circle cx={X(px)} cy={Y(py)} r="32" fill="transparent"/>{invite === 'pivot' && <circle className="xa-pulse" cx={X(px)} cy={Y(py)} r="19" fill="none" stroke={VERT} strokeWidth="4"/>}<circle className="xa-anneau" cx={X(px)} cy={Y(py)} r="13" fill={VERT} stroke="#fff" strokeWidth="3"/></g>}
      {barre && barre.on && <g className="xa-poignee" role="slider" tabIndex={0} aria-label="Intensité essayée" aria-valuemin={0} aria-valuemax={barre.max} aria-valuenow={barre.i} aria-valuetext={`${barre.i} mA`} onPointerDown={prend('barre')} onKeyDown={fleches(d => barre.on(borner(barre.i + d, 0, barre.max)))}><rect x={X(barre.i) - 26} y={T} width="52" height={ph + 26} fill="transparent"/>{invite === 'barre' && <circle className="xa-pulse" cx={X(barre.i)} cy={T + ph} r="19" fill="none" stroke={ROUGE} strokeWidth="4"/>}<circle className="xa-anneau" cx={X(barre.i)} cy={T + ph} r="13" fill={ROUGE} stroke="#fff" strokeWidth="3"/></g>}
      {lecture && lecture.on && <g className="xa-poignee" role="slider" tabIndex={0} aria-label="Résistance repérée sur l’axe vertical" aria-valuemin={lecture.min} aria-valuemax={lecture.max} aria-valuenow={lecture.y} aria-valuetext={`${n(lecture.y)} kilo-ohms`} onPointerDown={prend('lecture')} onKeyDown={fleches(d => lecture.on(borner(Math.round((lecture.y + 0.1 * d) * 10) / 10, lecture.min, lecture.max)))}><circle cx={L} cy={Y(lecture.y)} r="32" fill="transparent"/>{invite === 'lecture' && <circle className="xa-pulse" cx={L} cy={Y(lecture.y)} r="19" fill="none" stroke={ROUGE} strokeWidth="4"/>}<circle className="xa-anneau" cx={L} cy={Y(lecture.y)} r="12" fill={ROUGE} stroke="#fff" strokeWidth="3"/>
        <text x={L + 18} y={Y(lecture.y) - 9} fontSize="18" fontWeight="800" fill={ROUGE} {...lisible}>{nbf(lecture.y, 1)}{NB}kΩ</text></g>}
    </svg>);
}
export const StyleOhm = () => <style>{`@keyframes oh2v { from { transform: translateY(8px); opacity: 0; } 40% { opacity: .65; } to { transform: translateY(-16px); opacity: 0; } } .oh2-vapeur { animation: oh2v 2.4s ease-in-out infinite; }
  @keyframes oh2p { from { r: 15; } } .oh2-pt { animation: oh2p .4s ease-out; } @media (prefers-reduced-motion: reduce) { .oh2-vapeur, .oh2-pt { animation: none; } }`}</style>;
