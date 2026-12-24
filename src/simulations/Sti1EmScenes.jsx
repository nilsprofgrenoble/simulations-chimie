/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 493 « Ondes électromagnétiques » (1re STI2D).
// Réutilisable : SceneSpectre (échelle radio → gamma, curseur), SceneCourse (même vitesse), SceneOeil (400 à 800 nm), SceneSource (spectre d'une lampe), SceneFaisceau (laser et lampe).
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { SVG, T, Fleche, haut, borner, reste, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti1EmModele";

const { NB, DOMAINES, SOURCES, NM_MIN, NM_MAX, couleur } = M;
const W = 460, uid = s => s.replace(/:/g, '');
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const ARC = ['#8b5cf6', '#2563eb', '#06b6d4', '#22c55e', '#eab308', '#f97316', '#dc2626'];
const chemin = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

// ══════════ 1. L'échelle des ondes électromagnétiques ══════════
// Abscisse logarithmique : grandes longueurs d'onde (basses fréquences) à gauche
const LA = 1e4, LB = 1e-13, X0 = 16, X1 = 444;
export const xL = l => X0 + (X1 - X0) * Math.log10(LA / l) / Math.log10(LA / LB);
export const lDeX = x => LA * (LB / LA) ** borner((x - X0) / (X1 - X0));
export const bornerL = l => Math.min(LA, Math.max(LB, l));
// Allure de l'onde dessinée : plus la longueur d'onde est grande, plus le motif est large (échelle non respectée, annoncé dans les hypothèses)
const motif = l => 14 + 150 * borner(Math.log10(l / LB) / Math.log10(LA / LB)) ** 1.6;
// l : longueur d'onde repérée ; onL : la rend réglable ; noms : écrire les noms des domaines ; valeurs : bulle λ et f ; visites : domaines déjà touchés
export function SceneSpectre({ l = null, onL, noms = true, valeurs = true, t = 0, etroit, visites, surligne, axes = true }) {
  const id = uid(useId()), ref = useRef(null), H = l === null ? 196 : 300, dz = l === null ? 56 : 68, d = l === null ? null : M.domaineDe(l), gx = l === null ? 0 : xL(l);
  const poser = ev => { const { X } = coordSvg(ref.current, ev); onL(lDeX(X)); };
  const cl = ev => { const k = { ArrowRight: 1 / 1.25, ArrowUp: 1 / 1.25, ArrowLeft: 1.25, ArrowDown: 1.25, PageUp: 1 / 10, PageDown: 10 }[ev.key]; if (k) { ev.preventDefault(); onL(bornerL(l * k)); } };
  const yB = l === null ? 68 : 150, p = l === null ? 0 : motif(l);
  const bande = dm => { const a = xL(Math.min(LA, dm.lmax)), b = xL(Math.max(LB, dm.lmin)); return [a, b - a]; };
  const vis = DOMAINES[2], [vx, vw] = bande(vis), bulle = Math.min(W - 112, Math.max(112, gx));
  return (
    <svg ref={ref} {...cadre(H, etroit)} role={onL ? 'group' : 'img'} data-scene-spectre="1" aria-label={`Les ondes électromagnétiques rangées en six domaines : ondes radio à gauche, puis infrarouge, lumière visible, ultraviolet, rayons X et rayons gamma à droite.${l === null || !valeurs ? '' : ` Curseur sur ${d ? d.nom : ''}, longueur d’onde ${M.longueurTexte(l)}.`}`}>
      <defs><linearGradient id={`${id}a`} x1="0" x2="1" y1="0" y2="0">{[...ARC].reverse().map((c, i) => <stop key={c} offset={i / (ARC.length - 1)} stopColor={c}/>)}</linearGradient></defs>
      {l !== null && <g>
        <path d={chemin(Array.from({ length: 215 }, (_, i) => { const x = X0 + i * 2; return [x, 56 - 30 * Math.sin((x - X0) / p * 2 * Math.PI - t * 2 * Math.PI)]; }))} fill="none" stroke={d ? d.c : ENCRE} strokeWidth="3.5"/>
        {valeurs && <T x={230} y={116} s={19} c={d ? d.c : ENCRE}>{d ? d.nom : ''}</T>}
      </g>}
      {axes && <g>
        <T x={X0} y={yB - 14} a="start" s={15} c={GRIS}>fréquence plus petite</T><Fleche x1={180} x2={290} y1={yB - 19} c={GRIS} ep={2.5}/><T x={X1} y={yB - 14} a="end" s={15} c={GRIS}>plus grande</T>
      </g>}
      {DOMAINES.map(dm => { const [x, w] = bande(dm), on = surligne === dm.id || (l !== null && d && d.id === dm.id), vu = visites && visites.includes(dm.id);
        return <g key={dm.id} data-domaine={dm.id}>
          <rect x={x} y={yB} width={w} height="34" fill={dm.id === 'visible' ? `url(#${id}a)` : dm.c} fillOpacity={dm.id === 'visible' ? 1 : on ? 0.95 : 0.72} stroke="#fff" strokeWidth="1.5"/>
          {dm.id !== 'visible' && noms && <text x={x + w / 2} y={yB + 22} textAnchor="middle" fontSize={dm.id === 'gamma' ? 14 : 15.5} fontWeight="800" fill="#fff">{dm.court}</text>}
          {vu && <text x={x + w / 2} y={yB - 2} textAnchor="middle" fontSize="15" fontWeight="800" fill="#15803d">✓</text>}
        </g>; })}
      {/* le visible est très étroit : on l'agrandit dessous */}
      <path d={`M${vx},${yB + 34} L${150},${yB + dz} M${vx + vw},${yB + 34} L${350},${yB + dz}`} stroke={GRIS} strokeWidth="1.6" fill="none"/>
      <rect x="150" y={yB + dz} width="200" height="26" rx="5" fill={`url(#${id}a)`}/>
      {noms && <T x={146} y={yB + dz + 19} a="end" s={15.5}>visible</T>}
      <T x={156} y={yB + dz + 42} a="start" s={15}>800{NB}nm</T><T x={344} y={yB + dz + 42} a="end" s={15}>400{NB}nm</T>
      {l !== null && <g>
        <line x1={gx} x2={gx} y1={yB - 8} y2={yB + 40} stroke={ENCRE} strokeWidth="3.5"/>
        {valeurs && <g><rect x={bulle - 108} y={yB + 118} width="216" height="28" rx="8" fill={ENCRE}/><text x={bulle} y={yB + 137} textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#fff">λ = {M.longueurTexte(l, 2)}<tspan fill="#fdba74" dx="14">f = {M.freqTexte(M.frequence(l), 2)}</tspan></text></g>}
      </g>}
      {onL && <g className="fo-poignee" tabIndex={0} role="slider" aria-label="Curseur sur l’échelle des ondes" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((gx - X0) / (X1 - X0) * 100)} aria-valuetext={`${d ? d.nom : ''}, longueur d’onde ${M.longueurTexte(l, 2)}`} onKeyDown={cl}
        onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }} style={{ cursor: 'ew-resize', touchAction: 'none' }}>
        <rect x={X0 - 10} y={yB - 6} width={X1 - X0 + 20} height="70" fill="transparent"/><circle cx={gx} cy={yB + 49} r="13" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${gx - 3},${yB + 44} l-4,5 l4,5 M${gx + 3},${yB + 44} l4,5 l-4,5`} fill="none" stroke={ORANGE} strokeWidth="2.4" strokeLinecap="round"/>
      </g>}
    </svg>);
}

// ══════════ 2. La course : même vitesse pour toutes ══════════
export function SceneCourse({ u = 0, etroit }) {
  const H = 236, x0 = 90, x1 = 420, front = x0 + borner(u) * (x1 - x0);
  const rangs = [['radio', 'ondes radio', 150, DOMAINES[0].c], ['visible', 'lumière', 66, '#15803d'], ['x', 'rayons X', 24, DOMAINES[4].c]];
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-course="1" aria-label="Trois ondes électromagnétiques de longueurs d’onde différentes partent ensemble dans le vide. Leurs fronts avancent exactement à la même vitesse et franchissent la ligne d’arrivée en même temps.">
      <T x={etroit ? 66 : 14} y={22} a="start" s={16}>trois ondes partent ensemble, dans le vide</T>
      <line x1={x1} x2={x1} y1="34" y2="222" stroke={ORANGE} strokeWidth="4" strokeDasharray="6 4"/><T x={x1 + 18} y={228} a="end" s={15} c={ORANGE}>arrivée</T>
      {rangs.map(([k, nom, l, c], i) => { const y = 70 + i * 62;
        return <g key={k} data-onde={k}><T x={14} y={y + 6} a="start" s={15.5} c={c}>{nom}</T>
          <line x1={x0} x2={x1} y1={y} y2={y} stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 4"/>
          {front > x0 + 2 && <path d={chemin(Array.from({ length: Math.round((front - x0) / 2) + 1 }, (_, j) => { const x = x0 + j * 2; return [x, y - 20 * Math.sin((front - x) / l * 2 * Math.PI)]; }))} fill="none" stroke={c} strokeWidth="3.5"/>}
          <circle cx={front} cy={y} r="6" fill={c}/></g>; })}
    </svg>);
}

// ══════════ 3. L'œil : de 400 à 800 nm ══════════
export const bornerNm = n => Math.min(1000, Math.max(200, Math.round(n / 5) * 5));
export function SceneOeil({ nm, onNm, etroit, cacheVerdict }) {
  const id = uid(useId()), ref = useRef(null), H = 250, v = M.visible(nm), c = couleur(nm);
  const xN = n => 30 + 400 * (n - 200) / 800;
  const poser = ev => { const { X } = coordSvg(ref.current, ev); onNm(bornerNm(200 + 800 * (X - 30) / 400)); };
  const cl = ev => { const k = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 50, PageDown: -50 }[ev.key]; if (k) { ev.preventDefault(); onNm(bornerNm(nm + k)); } };
  return (
    <svg ref={ref} {...cadre(H, etroit)} role={onNm ? 'group' : 'img'} data-scene-oeil={v ? 1 : 0} aria-label={`Une source de longueur d’onde ${nm} nanomètres éclaire un œil. ${cacheVerdict ? '' : v ? 'L’œil voit la lumière.' : 'L’œil ne voit rien.'}`}>
      <defs><linearGradient id={`${id}a`} x1="0" x2="1" y1="0" y2="0">{ARC.map((k, i) => <stop key={k} offset={i / (ARC.length - 1)} stopColor={k}/>)}</linearGradient></defs>
      <rect x="22" y="56" width="56" height="44" rx="8" fill="#334155"/><circle cx="78" cy="78" r="14" fill={v ? c : '#64748b'} stroke="#0f172a" strokeWidth="2"/><T x={50} y={122} s={15.5}>source</T>
      <path d="M92,72 L330,62 L330,96 L92,84 Z" fill={v ? c : '#94a3b8'} opacity={v ? 0.55 : 0.18}/>
      {!v && <path d="M92,78 H328" stroke="#64748b" strokeWidth="2.5" strokeDasharray="5 6"/>}
      <path d="M330,78 Q372,36 416,78 Q372,120 330,78 Z" fill="#fff" stroke="#0f172a" strokeWidth="2.5"/><circle cx="356" cy="78" r="21" fill="#7c4a21"/><circle cx="350" cy="78" r="10" fill="#0f172a"/>{v && <circle cx="347" cy="74" r="4" fill={c}/>}
      <T x={374} y={132} s={16} c={cacheVerdict ? GRIS : v ? '#15803d' : ROUGE}>{cacheVerdict ? 'l’œil' : v ? 'l’œil voit' : 'l’œil ne voit rien'}</T>
      <T x={230} y={32} s={18}>λ = {nm}{NB}nm</T>
      <rect x="30" y="168" width="400" height="26" rx="5" fill="#e2e8f0"/>
      <rect x={xN(400)} y="168" width={xN(800) - xN(400)} height="26" fill={`url(#${id}a)`}/>
      <T x={xN(300)} y={186} s={15} c={VIOLET}>{cacheVerdict ? '' : 'UV'}</T><T x={xN(900)} y={186} s={15} c={ROUGE}>{cacheVerdict ? '' : 'IR'}</T>
      {[200, 400, 600, 800, 1000].map(n => <g key={n}><line x1={xN(n)} x2={xN(n)} y1="194" y2="201" stroke={ENCRE} strokeWidth="1.6"/>{(!cacheVerdict || (n !== 400 && n !== 800)) && <T x={xN(n)} y={220} s={15}>{n}</T>}</g>)}
      <T x={430} y={242} a="end" s={15} c={GRIS}>nm</T>
      <line x1={xN(nm)} x2={xN(nm)} y1="160" y2="200" stroke={ENCRE} strokeWidth="3.5"/>
      {onNm && <g className="fo-poignee" tabIndex={0} role="slider" aria-label="Longueur d’onde de la source" aria-valuemin={200} aria-valuemax={1000} aria-valuenow={nm} aria-valuetext={`${nm} nanomètres`} onKeyDown={cl}
        onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }} style={{ cursor: 'ew-resize', touchAction: 'none' }}>
        <rect x="20" y="152" width="420" height="58" fill="transparent"/><circle cx={xN(nm)} cy="181" r="13" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${xN(nm) - 3},176 l-4,5 l4,5 M${xN(nm) + 3},176 l4,5 l-4,5`} fill="none" stroke={ORANGE} strokeWidth="2.4" strokeLinecap="round"/>
      </g>}
    </svg>);
}

// ══════════ 4. Le spectre d'une source ══════════
const Ampoule = ({ k, x = 40, y = 40 }) => {
  if (k === 'soleil') return <g><circle cx={x} cy={y} r="24" fill="#fde047" stroke="#f59e0b" strokeWidth="2.5"/>{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <path key={i} d={`M${x + 30 * Math.cos(i * Math.PI / 4)},${y + 30 * Math.sin(i * Math.PI / 4)} L${x + 38 * Math.cos(i * Math.PI / 4)},${y + 38 * Math.sin(i * Math.PI / 4)}`} stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round"/>)}</g>;
  if (k === 'filament') return <g><circle cx={x} cy={y - 6} r="24" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5"/><path d={`M${x - 10},${y + 4} l5,-16 l5,10 l5,-10 l5,16`} fill="none" stroke="#ea580c" strokeWidth="2.5"/><rect x={x - 11} y={y + 18} width="22" height="16" rx="3" fill="#94a3b8" stroke="#475569" strokeWidth="2"/></g>;
  if (k === 'ledBlanche' || k === 'ledRouge') { const c = k === 'ledRouge' ? '#ef4444' : '#fef9c3'; return <g><path d={`M${x - 18},${y + 8} V${y - 8} a18,20 0 0 1 36,0 V${y + 8} Z`} fill={c} stroke="#475569" strokeWidth="2.5"/><rect x={x - 22} y={y + 8} width="44" height="8" rx="2" fill="#94a3b8"/><path d={`M${x - 8},${y + 16} V${y + 34} M${x + 8},${y + 16} V${y + 34}`} stroke="#475569" strokeWidth="3"/></g>; }
  if (k === 'laser') return <g><rect x={x - 30} y={y - 12} width="46" height="24" rx="6" fill="#334155"/><rect x={x + 16} y={y - 6} width="8" height="12" fill="#94a3b8"/><path d={`M${x + 24},${y} H${x + 42}`} stroke="#ef4444" strokeWidth="4" strokeLinecap="round"/></g>;
  const c = k === 'uv' ? '#a78bfa' : '#c7d2fe';
  return <g><rect x={x - 13} y={y - 30} width="26" height="52" rx="12" fill={c} stroke="#475569" strokeWidth="2.5"/><rect x={x - 15} y={y + 22} width="30" height="12" rx="3" fill="#94a3b8" stroke="#475569" strokeWidth="2"/>{k !== 'uv' && <path d={`M${x - 4},${y - 22} V${y + 14} M${x + 4},${y - 22} V${y + 14}`} stroke="#6366f1" strokeWidth="1.6"/>}</g>;
};
const GX0 = 30, GX1 = 440, xS = n => GX0 + (GX1 - GX0) * (n - NM_MIN) / (NM_MAX - NM_MIN);
// k : clé de SOURCES ; T : température (corps chauffé, k = 'corps') ; nom : écrire le nom sous le dessin
export function SceneSource({ k = 'soleil', T: temp, nom = true, etroit }) {
  const id = uid(useId()), H = 282, base = 222, sommet = 96, corps = k === 'corps';
  const sp = corps ? (n => { const p = M.planck(Math.min(NM_MAX, Math.max(NM_MIN, M.picCorps(temp))), temp); return M.planck(n, temp) / p; }) : SOURCES[k].spectre;
  const pts = Array.from({ length: (NM_MAX - NM_MIN) / 2 + 1 }, (_, i) => { const n = NM_MIN + i * 2; return [xS(n), base - (base - sommet) * Math.min(1, sp(n))]; });
  const c = corps ? (temp < 2400 ? '#ea580c' : temp < 3600 ? '#f59e0b' : temp < 5000 ? '#fde68a' : '#fefce8') : null;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-source={k} aria-label={`Spectre émis par ${corps ? `un corps chauffé à ${temp} kelvins` : nom ? SOURCES[k].nom : 'une source à identifier'} : intensité selon la longueur d’onde, de 200 à 1600 nanomètres. La zone visible est colorée.`}>
      <defs><linearGradient id={`${id}a`} x1="0" x2="1" y1="0" y2="0">{ARC.map((a, i) => <stop key={a} offset={i / (ARC.length - 1)} stopColor={a}/>)}</linearGradient></defs>
      {corps ? <g><rect x={etroit ? 72 : 22} y="30" width="56" height="44" rx="10" fill={c} stroke="#7f1d1d" strokeWidth="2.5"/><circle cx={etroit ? 100 : 50} cy="52" r="38" fill={c} opacity="0.25"/></g> : nom ? <Ampoule k={k} x={etroit ? 100 : 50} y={40}/> : <g><rect x={etroit ? 76 : 26} y="16" width="48" height="48" rx="10" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><T x={etroit ? 100 : 50} y={50} s={28}>?</T></g>}
      {nom && <T x={etroit ? 152 : 104} y={38} a="start" s={16.5}>{corps ? 'corps chauffé' : SOURCES[k].nom}</T>}
      {corps && <T x={etroit ? 152 : 104} y={62} a="start" s={16} c={ORANGE}>T = {temp}{NB}K</T>}
      <rect x={xS(400)} y={sommet} width={xS(800) - xS(400)} height={base - sommet} fill={`url(#${id}a)`} opacity="0.22"/>
      <rect x={GX0} y={base + 2} width={xS(400) - GX0} height="8" fill="#c4b5fd"/><rect x={xS(400)} y={base + 2} width={xS(800) - xS(400)} height="8" fill={`url(#${id}a)`}/><rect x={xS(800)} y={base + 2} width={GX1 - xS(800)} height="8" fill="#fecaca"/>
      <path d={chemin(pts)} fill="none" stroke={ENCRE} strokeWidth="3" strokeLinejoin="round"/>
      <Fleche x1={GX0} x2={GX1 + 10} y1={base} c={GRIS} ep={2}/><Fleche x1={GX0} x2={GX0} y1={base} y2={sommet - 12} c={GRIS} ep={2}/>
      <T x={GX0 + 6} y={sommet - 6} a="start" s={15} c={GRIS}>intensité</T>
      {[400, 800, 1200, 1600].map(n => <g key={n}><line x1={xS(n)} x2={xS(n)} y1={base + 10} y2={base + 16} stroke={ENCRE} strokeWidth="1.6"/><T x={n === 1600 ? GX1 + 6 : xS(n)} y={base + 33} a={n === 1600 ? 'end' : 'middle'} s={15}>{n}</T></g>)}
      <T x={xS(300)} y={base + 52} s={15} c={VIOLET}>UV</T><T x={xS(600)} y={base + 52} s={15} c="#15803d">visible</T><T x={xS(1100)} y={base + 52} s={15} c={ROUGE}>IR</T><T x={GX1} y={base + 52} a="end" s={15} c={GRIS}>nm</T>
    </svg>);
}

// ══════════ 5. Laser et lampe : la directivité ══════════
// d : distance (m) ; th : divergence (mrad) ; lampe : montrer en plus une lampe de poche
export function SceneFaisceau({ d = 50, th = 1, lampe = true, t = 0, etroit, tacheTexte, distanceTexte }) {
  const H = lampe ? 262 : 170, xm = 390, a = 0.5 + 0.5 * Math.min(1, d / 200);
  const h = Math.min(34, 3 + M.tache(d, th) * 60);                       // demi-hauteur dessinée de la tache (grossie)
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-faisceau="1" aria-label={`Un laser envoie un faisceau très étroit sur un mur situé à ${distanceTexte || `${d} mètres`}.${lampe ? ' Au-dessous, une lampe de poche envoie un faisceau qui s’élargit beaucoup.' : ''}`}>
      <T x={etroit ? 66 : 14} y={20} a="start" s={16} c={ROUGE}>laser</T>
      <rect x="14" y="60" width="62" height="34" rx="8" fill="#334155"/><rect x="76" y="70" width="10" height="14" fill="#94a3b8"/>
      <path d={`M86,${77 - 2} L${xm},${77 - h} L${xm},${77 + h} L86,${77 + 2} Z`} fill="#ef4444" opacity={0.55}/>
      {[0, 1, 2].map(i => <circle key={i} cx={86 + reste(t * 90 + i * 100, xm - 86)} cy="77" r="3.2" fill="#fff"/>)}
      <rect x={xm} y="34" width="16" height="96" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/><ellipse cx={xm + 1} cy="77" rx="4" ry={h} fill="#dc2626" opacity={a}/>
      <Fleche x1={90} x2={xm - 3} y1={140} c={BLEU} ep={2.5}/><Fleche x1={xm - 3} x2={90} y1={140} c={BLEU} ep={2.5}/>
      <T x={(90 + xm) / 2} y={160} s={17} c={BLEU}>{distanceTexte || `distance : ${d}${NB}m`}</T>
      {tacheTexte && <T x={xm + 8} y={22} a="middle" s={16} c={ROUGE}>{tacheTexte}</T>}
      {lampe && <g><T x={14} y={182} a="start" s={16} c="#a16207">lampe de poche</T>
        <rect x="14" y="206" width="56" height="30" rx="7" fill="#a16207"/><rect x="70" y="200" width="16" height="42" rx="4" fill="#fde047"/>
        <path d={`M86,214 L${xm},184 L${xm},256 L86,228 Z`} fill="#fde047" opacity="0.5"/><rect x={xm} y="180" width="16" height="80" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/></g>}
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14} halo={false} {...p}/>;
export const CarteCelerite = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Dans le vide, toutes les ondes électromagnétiques vont à la même vitesse : environ 3,00 fois 10 puissance 8 mètres par seconde.">
    <C x={150} y={28}>toutes, dans le vide</C><C x={150} y={66} s={22} c={ORANGE}>c = 3,00 × 10⁸ m/s</C><C x={150} y={100} w={600}>λ = c divisée par f</C></svg>);
export const CarteDomaines = () => (
  <svg viewBox="0 0 300 138" role="img" style={CARTE} aria-label="Du plus grand au plus petit en longueur d’onde : radio, infrarouge, visible, ultraviolet, rayons X, rayons gamma. La fréquence augmente dans ce même ordre.">
    {[['radio', DOMAINES[0].c, 0], ['IR', DOMAINES[1].c, 1], ['vis.', DOMAINES[2].c, 2], ['UV', DOMAINES[3].c, 3], ['X', DOMAINES[4].c, 4], ['γ', DOMAINES[5].c, 5]].map(([n, c, i]) => <g key={n}><rect x={8 + i * 48} y="36" width="44" height="34" rx="6" fill={c}/><text x={30 + i * 48} y="59" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#fff">{n}</text></g>)}
    <C x={8} y={24} a="start">λ grande</C><C x={292} y={24} a="end">λ petite</C><Fleche x1={20} x2={280} y1={94} c={ORANGE} ep={3}/><C x={150} y={124} c={ORANGE}>la fréquence augmente</C></svg>);
export const CarteVisible = () => (
  <svg viewBox="0 0 300 116" role="img" style={CARTE} aria-label="L’œil voit les longueurs d’onde d’environ 400 à 800 nanomètres : du violet au rouge. En dessous : ultraviolet ; au-dessus : infrarouge.">
    <defs><linearGradient id="emv" x1="0" x2="1" y1="0" y2="0">{ARC.map((a, i) => <stop key={a} offset={i / (ARC.length - 1)} stopColor={a}/>)}</linearGradient></defs>
    <rect x="70" y="40" width="160" height="30" fill="url(#emv)"/><rect x="10" y="40" width="60" height="30" fill="#c4b5fd"/><rect x="230" y="40" width="60" height="30" fill="#fecaca"/>
    <C x={40} y={60}>UV</C><C x={260} y={60}>IR</C><C x={70} y={28}>400 nm</C><C x={230} y={28}>800 nm</C><C x={150} y={98} c={BLEU}>ce que l’œil voit</C></svg>);
export const CarteSources = () => (
  <svg viewBox="0 0 300 156" role="img" style={CARTE} aria-label="Corps chauffé : spectre continu, qui se déplace vers le bleu quand la température augmente. Lampe spectrale : des raies. Laser : une seule longueur d’onde.">
    <path d="M14,56 C28,56 38,14 52,14 C66,14 72,48 90,52" fill="none" stroke={ENCRE} strokeWidth="3"/><C x={52} y={80}>chauffé</C><C x={52} y={100} w={600}>continu</C>
    <path d="M110,56 H124 V16 H128 V56 H146 V30 H150 V56 H170 V22 H174 V56 H190" fill="none" stroke={ENCRE} strokeWidth="3"/><C x={150} y={80}>spectrale</C><C x={150} y={100} w={600}>des raies</C>
    <path d="M208,56 H246 V14 H250 V56 H290" fill="none" stroke={ROUGE} strokeWidth="3"/><C x={249} y={80}>laser</C><C x={249} y={100} w={600}>une seule λ</C>
    <C x={150} y={140} c={ORANGE}>plus chaud : vers le bleu</C></svg>);
export const CarteLaser = () => (
  <svg viewBox="0 0 300 126" role="img" style={CARTE} aria-label="Un laser a une longueur d’onde, une puissance et une directivité. La tache a pour diamètre environ la distance multipliée par la divergence en radians.">
    <rect x="12" y="44" width="40" height="22" rx="6" fill="#334155"/><path d="M52,55 L270,44 L270,66 Z" fill="#ef4444" opacity="0.5"/><rect x="270" y="28" width="10" height="54" fill="#cbd5e1"/>
    <C x={150} y={24} w={600}>faisceau très étroit</C><C x={150} y={96} c={ORANGE}>diamètre = distance × angle</C><C x={150} y={118} w={600}>angle en radians (1 mrad = 0,001)</C></svg>);
export const CarteRisques = () => (
  <svg viewBox="0 0 300 138" role="img" style={CARTE} aria-label="Plus l’énergie portée par le rayonnement est grande, plus il faut se protéger : ne jamais viser les yeux avec un laser, protéger la peau et les yeux des ultraviolets, limiter la dose de rayons X et gamma.">
    {[['laser', 'jamais vers les yeux'], ['UV', 'lunettes, peau couverte'], ['X, γ', 'dose limitée, blindage']].map(([a, b], i) => <g key={a}><rect x="10" y={10 + i * 42} width="62" height="34" rx="8" fill={[ROUGE, VIOLET, '#475569'][i]}/><text x="41" y={32 + i * 42} textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#fff">{a}</text><C x={84} y={32 + i * 42} a="start">{b}</C></g>)}</svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti1Em({ titre, vue, lignes = [], k, T: temp, l, d, th, nom, noms }) {
  const scene = vue === 'spectre' ? <SceneSpectre l={l ?? null} valeurs={false} noms={noms !== false} etroit/>
    : vue === 'source' ? <SceneSource k={k} T={temp} nom={nom !== false} etroit/>
    : vue === 'oeil' ? <SceneOeil nm={l ?? 600} cacheVerdict etroit/>
    : vue === 'laser' ? <SceneFaisceau d={d ?? 50} th={th ?? 1} lampe={false} distanceTexte="distance" etroit/>
    : <SceneCourse u={1} etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
