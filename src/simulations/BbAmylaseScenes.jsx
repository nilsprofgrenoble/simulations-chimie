// Dessins de la simulation 503 « La digestion de l’amidon par l’amylase » : paillasse, molécules, enzyme, liqueur de Fehling, courbes, trajet de l’aliment, cartes, schémas d’exercices.
// Scènes de 460 unités de large, textes de 15 au moins (lisibles à 390 px) ; cartes de 300 de large, textes de 12,5 au moins.
import { useId, useRef } from "react";
import { coordSvg } from "./exploAnim";
import { SVG, T, Fleche, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET, borner, melange } from "./Sti2dPileCommun";
import * as M from "./bbAmylaseModele";
const { NB, nbf, teinte } = M;
const FOND = { ...SVG, maxWidth: 480, background: 'linear-gradient(#f8fbff, #eef4fb)', border: '1px solid #dbe4ee' };
const BRIQUE = '#b3391c', FEHLING = '#2563c9', SUCRE = '#f7c948', SUCRE_B = '#b7791f', ENZ = '#7fb3e6', ENZ_B = '#2b5f9a';
const doux = v => { const x = borner(v); return x * x * (3 - 2 * x); };

// ════════════════ VERRERIE ════════════════
// Empois d’amidon : trouble ; il s’éclaircit quand l’amidon est digéré
const empois = X => { const u = borner(X / M.X_FIN); return `rgb(${[232, 236, 240].map((c, i) => Math.round(melange(c, [221, 240, 250][i], u))).join(',')})`; };
export function Tube({ x, y, h = 150, l = 34, niveau = 0.6, couleur = '#e8ecf0', nom, depot, opacite = 0.95 }) {
  const r = l / 2, yl = y + h * (1 - niveau), bas = y + h, id = useId().replace(/:/g, '');
  const forme = (g, y0) => `M${x - r + g},${y0} V${bas - r} A${r - g},${r - g} 0 0 0 ${x + r - g},${bas - r} V${y0} Z`;
  return <g>
    <defs><linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity=".75"/><stop offset=".25" stopColor="#fff" stopOpacity=".1"/><stop offset=".8" stopColor="#0f172a" stopOpacity="0"/><stop offset="1" stopColor="#0f172a" stopOpacity=".16"/></linearGradient><clipPath id={`c${id}`}><path d={forme(2, yl)}/></clipPath></defs>
    <path d={forme(0, y)} fill="#fff" opacity=".55"/>
    <path d={forme(2, yl)} fill={couleur} opacity={opacite}/><ellipse cx={x} cy={yl} rx={r - 2} ry="3.5" fill="#fff" opacity=".45"/>
    {depot && <g clipPath={`url(#c${id})`}><rect x={x - r} y={bas - r - 14} width={l} height={r + 16} fill={BRIQUE}/><ellipse cx={x} cy={bas - r - 14} rx={r} ry="5" fill="#cf5233"/>{[0, 1, 2, 3, 4, 5, 6].map(i => <circle key={i} cx={x - 11 + (i * 9) % 23} cy={bas - r - 26 - (i * 13) % 42} r="2.2" fill={BRIQUE} opacity=".75"/>)}</g>}
    <path d={forme(0, y)} fill={`url(#${id})`} stroke="#64748b" strokeWidth="2"/>
    <rect x={x - r - 3} y={y - 5} width={l + 6} height="7" rx="3.5" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.8"/>
    {nom && <g><rect x={x - 12} y={y + 14} width="24" height="22" rx="4" fill="#fff" stroke="#94a3b8"/><T x={x} y={y + 31} s={16} halo={false}>{nom}</T></g>}
  </g>;
}

const TH = { y0: 214, y100: 54, x: 236 };                     // graduations 0 et 100 °C du thermomètre
const yT = t => TH.y0 + (TH.y100 - TH.y0) * t / 100;
function Thermometre({ temp }) {
  const { x } = TH;
  return <g>
    <rect x={x - 8} y="34" width="16" height="196" rx="8" fill="#fff" stroke="#64748b" strokeWidth="2"/>
    {[0, 20, 40, 60, 80, 100].map(g => <g key={g}><line x1={x + 8} x2={x + 15} y1={yT(g)} y2={yT(g)} stroke="#475569" strokeWidth="1.6"/></g>)}
    <circle cx={x} cy="229" r="11" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5"/><rect x={x - 3.5} y={yT(temp)} width="7" height={226 - yT(temp)} rx="3" fill="#dc2626"/>
    <circle cx={x - 3.5} cy="226" r="2.8" fill="#fff" opacity=".7"/>
  </g>;
}

// Bain-marie, tubes, thermomètre, chronomètre, eau iodée et plaque à godets.
//   tubes : [{ nom, X, vide }] (deux au plus) ; lignes : [{ nom, X: [six valeurs ou null] }] ; duree : pas des étiquettes de temps ; goutte : godet en train de recevoir une goutte
//   onT : règle la température en tirant la poignée du thermomètre
export function ScenePaillasse({ temp = 37, tubes = [{ X: 0 }], lignes = [{ X: Array(6).fill(null) }], duree = 10, t = null, goutte = -1, onT, touche, bain = true, alt, marge = 0 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), n = lignes.length, H = 306 + n * 54;
  const regler = ev => { const { Y } = coordSvg(ref.current, ev); onT(Math.round(borner((TH.y0 - Y) / (TH.y0 - TH.y100)) * 100)); };
  const clavier = ev => { const p = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[ev.key]; if (p) { ev.preventDefault(); onT(Math.min(100, Math.max(0, temp + p))); } };
  const glace = temp <= 5, bout = temp >= 95, xs = tubes.length > 1 ? [82, 150] : [112], xg = i => 96 + i * 63;
  const nomBain = glace ? 'glace et eau' : bout ? 'eau bouillante' : 'bain-marie', inst = M.instants(duree);
  return (
    <svg ref={ref} viewBox={`0 ${-marge} 460 ${H + marge}`} style={FOND} role="img" aria-label={alt || `Paillasse : ${tubes.length > 1 ? 'deux tubes' : 'un tube'} d’empois d’amidon à ${temp} °C, eau iodée et plaque à godets. ${lignes.map(l => `${l.nom ? `Ligne ${l.nom} : ` : ''}${l.X.map((X, i) => (X === null ? null : `${nbf(inst[i], 0)} min, ${M.nomTeinte(X)}`)).filter(Boolean).join(' ; ') || 'godets vides'}`).join('. ')}`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={glace ? '#d9f1fd' : '#bfe3f7'}/><stop offset="1" stopColor={glace ? '#a9d8f2' : '#8fc9ea'}/></linearGradient>
        <radialGradient id={`p${id}`} cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#d5dde6"/></radialGradient></defs>
      <rect x="0" y="246" width="460" height={H - 246} fill="#e7dccb"/><rect x="0" y="246" width="460" height="4" fill="#cdbda5"/>
      {bain && <g>
        <ellipse cx="146" cy="250" rx="132" ry="7" fill="#0f172a" opacity=".12"/>
        <rect x="24" y="116" width="244" height="130" rx="12" fill="#f8fafc" stroke="#64748b" strokeWidth="2.5"/>
        <rect x="31" y="132" width="230" height="107" rx="8" fill={`url(#${id})`}/>
      </g>}
      {tubes.map((tb, i) => <Tube key={i} x={xs[i]} y={74} h={152} niveau={0.52} couleur={empois(tb.X)} nom={tb.nom}/>)}
      {bain && <g>
        <Thermometre temp={temp}/>
        <rect x="31" y="132" width="230" height="107" rx="8" fill={glace ? '#c6e8f9' : '#9fd3f0'} opacity=".22"/>
        {glace && [[44, 134, 8], [104, 140, -10], [170, 133, 12], [196, 150, -6], [52, 160, 14]].map(([a, b, r], i) => <rect key={i} x={a} y={b} width="22" height="19" rx="4" transform={`rotate(${r} ${a + 11} ${b + 9})`} fill="#fff" opacity=".85" stroke="#7cc4e8" strokeWidth="1.5"/>)}
        {bout && [[46, 220], [60, 186], [118, 206], [180, 224], [196, 180], [50, 152], [112, 160], [184, 148], [210, 206]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3 + (i % 3) * 1.6} fill="#fff" opacity=".8" stroke="#5aa9d6" strokeWidth="1.2"/>)}
        <T x={26} y={26} a="start" s={16} c={GRIS}>{nomBain}</T>
        {onT ? <g className="xa-poignee" role="slider" tabIndex={0} aria-label="Température du bain" aria-valuemin={0} aria-valuemax={100} aria-valuenow={temp} aria-valuetext={`${temp} degrés Celsius`} onKeyDown={clavier} onClick={ev => ev.stopPropagation()}
          onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); regler(ev); }} onPointerMove={ev => { if (ev.buttons || ev.pointerType === 'touch') regler(ev); }}>
          <rect x="200" y="28" width="120" height="210" fill="transparent"/>
          {!touche && <circle className="xa-pulse" cx="292" cy={yT(temp)} r="26" fill={ORANGE} opacity=".35"/>}
          <path className="xa-anneau" d={`M${TH.x + 14},${yT(temp)} l14,-17 h62 a8,8 0 0 1 8,8 v18 a8,8 0 0 1 -8,8 h-62 Z`} fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>
          <T x={294} y={yT(temp) + 6} s={17} c="#fff" halo={false}>{temp}{NB}°C</T></g>
          : <g><path d={`M${TH.x + 14},${yT(temp)} l12,-15 h58 a7,7 0 0 1 7,7 v16 a7,7 0 0 1 -7,7 h-58 Z`} fill="#fff" stroke={ROUGE} strokeWidth="2"/><T x={291} y={yT(temp) + 6} s={17} c={ROUGE} halo={false}>{temp}{NB}°C</T></g>}
      </g>}
      {t !== null && <g><rect x="354" y="14" width="92" height="40" rx="10" fill="#1e293b"/><rect x="360" y="20" width="80" height="28" rx="5" fill="#cfe3d4"/><T x={400} y={41} s={19} c="#14231a" halo={false}>{nbf(t, 0)}{NB}min</T></g>}
      <g><ellipse cx="390" cy="248" rx="38" ry="5" fill="#0f172a" opacity=".14"/>
        <path d="M356,164 q0,-14 16,-20 v-14 h36 v14 q16,6 16,20 v74 a8,8 0 0 1 -8,8 h-52 a8,8 0 0 1 -8,-8 Z" fill="#9a5a1b" stroke="#6b3d10" strokeWidth="2"/>
        <rect x="376" y="100" width="28" height="30" rx="4" fill="#1f2937"/><path d="M380,100 q0,-26 10,-26 t10,26 Z" fill="#374151"/>
        <rect x="359" y="172" width="62" height="46" rx="4" fill="#fff"/><T x={390} y={192} s={15} halo={false}>eau</T><T x={390} y={210} s={15} halo={false}>iodée</T></g>
      <rect x="14" y="260" width="432" height={12 + n * 54} rx="10" fill="#fff" stroke="#94a3b8" strokeWidth="2"/><rect x="14" y={264 + n * 54} width="432" height="8" rx="4" fill="#cbd5e1"/>
      {lignes.map((l, j) => <g key={j}>{l.nom && <T x={46} y={292 + j * 54} s={l.nom.length > 2 ? 15 : 18} halo={false}>{l.nom}</T>}
        {l.X.map((X, i) => <g key={i}><circle cx={xg(i)} cy={287 + j * 54} r="22" fill={`url(#p${id})`} stroke="#94a3b8" strokeWidth="1.8"/>
          {X !== null && <g><circle cx={xg(i)} cy={287 + j * 54} r="18" fill={teinte(X)}/><path d={`M${xg(i) - 11},${280 + j * 54} a13,13 0 0 1 12,-8`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".5"/></g>}</g>)}</g>)}
      {goutte >= 0 && <g transform={`translate(${xg(goutte)} ${276})`}><path d="M-2.5,0 L-5,-20 V-44 h10 V-20 L2.5,0 Z" fill="#fff" opacity=".95" stroke="#64748b" strokeWidth="1.6"/><path d="M-2,-1 L-4,-18 h8 L2,-1 Z" fill="#d7dee6"/><path d="M-7,-42 v-13 q7,-11 14,0 v13 Z" fill="#dc2626"/></g>}
      {inst.map((m, i) => <T key={i} x={xg(i)} y={H - 10} s={15.5} c={ENCRE} halo={false}>{nbf(m, 0)}{NB}min</T>)}
    </svg>);
}

// ════════════════ PREMIER TEST ════════════════
// Une goutte d’eau iodée seule et la même sur l’empois
export function SceneIode({ fait, marge = 0 }) {
  return <svg viewBox={`0 ${-marge} 460 ${270 + marge}`} style={FOND} role="img" aria-label={fait ? 'L’eau iodée est jaune ; sur une goutte d’empois d’amidon, le mélange est bleu-noir.' : 'Un tube d’empois d’amidon et un flacon d’eau iodée jaune, godets prêts.'}>
    <rect y="196" width="460" height="74" fill="#e7dccb"/><rect y="196" width="460" height="4" fill="#cdbda5"/>
    <Tube x={64} y={34} h={158} niveau={0.55} couleur={empois(0)}/>
    <T x={92} y={150} a="start" s={16}>empois</T><T x={92} y={170} a="start" s={16}>d’amidon</T>
    {[[226, 'eau iodée seule', teinte(10), true], [380, 'eau iodée + empois', fait ? teinte(0) : null, fait]].map(([x, n, c]) => <g key={x}>
      <ellipse cx={x} cy="134" rx="60" ry="8" fill="#0f172a" opacity=".1"/><circle cx={x} cy="88" r="50" fill="#fff" stroke="#94a3b8" strokeWidth="2"/><circle cx={x} cy="88" r="41" fill="#e9eef4"/>{c && <circle cx={x} cy="88" r="38" fill={c}/>}<path d={`M${x - 24},74 a30,30 0 0 1 24,-16`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".5"/>
      <T x={x} y={226} s={16} halo={false}>{n}</T><T x={x} y={250} s={16} c={GRIS} halo={false}>{c ? (x < 300 ? 'jaune' : 'bleu-noir') : 'à tester'}</T></g>)}
  </svg>;
}

// ════════════════ LIQUEUR DE FEHLING ════════════════
export function SceneFehling({ fait, marge = 0 }) {
  return <svg viewBox={`0 ${-marge} 460 ${290 + marge}`} style={FOND} role="img" aria-label={fait ? 'Après chauffage avec la liqueur de Fehling : le tube sans amylase reste bleu, le tube avec amylase contient un précipité rouge brique.' : 'Deux tubes bleus de liqueur de Fehling dans l’eau très chaude : contenu sans amylase, contenu avec amylase.'}>
    <rect y="222" width="460" height="68" fill="#e7dccb"/><rect y="222" width="460" height="4" fill="#cdbda5"/>
    <rect x="108" y="202" width="244" height="20" rx="6" fill="#334155"/><circle cx="330" cy="212" r="5" fill={fait ? '#f97316' : '#94a3b8'}/>
    <path d="M126,84 V192 a10,10 0 0 0 10,10 H324 a10,10 0 0 0 10,-10 V84" fill="#fff" fillOpacity=".5" stroke="#64748b" strokeWidth="2.5"/><path d="M128,112 V191 a9,9 0 0 0 9,9 H323 a9,9 0 0 0 9,-9 V112 Z" fill="#a8d8f0"/>
    <Tube x={186} y={36} h={154} niveau={0.52} couleur={FEHLING}/><Tube x={274} y={36} h={154} niveau={0.52} couleur={fait ? '#8f5a6a' : FEHLING} depot={fait}/>
    <path d="M128,112 V191 a9,9 0 0 0 9,9 H323 a9,9 0 0 0 9,-9 V112 Z" fill="#a8d8f0" opacity=".25"/>
    {[[146, 180], [152, 150], [222, 186], [236, 152], [312, 176], [318, 140]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3 + i % 3} fill="#fff" opacity=".8"/>)}
    <T x={112} y={250} s={16} halo={false}>empois sans amylase</T><T x={352} y={250} s={16} halo={false}>empois avec amylase</T>
    <T x={112} y={274} s={16} c={fait ? BLEU : GRIS} halo={false}>{fait ? 'reste bleu' : 'à chauffer'}</T><T x={352} y={274} s={16} c={fait ? BRIQUE : GRIS} halo={false}>{fait ? 'précipité rouge brique' : 'à chauffer'}</T>
    <T x={30} y={34} a="start" s={16} c={GRIS}>liqueur de</T><T x={30} y={54} a="start" s={16} c={GRIS}>Fehling</T><path d="M104,46 H160" stroke={GRIS} strokeWidth="1.6"/>
  </svg>;
}

// ════════════════ MOLÉCULES ════════════════
const hexa = (x, y, r) => `M${[0, 60, 120, 180, 240, 300].map(a => `${(x + r * Math.cos(a * Math.PI / 180)).toFixed(1)},${(y + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`).join(' L')} Z`;
export const Glucose = ({ x, y, r = 12 }) => <path d={hexa(x, y, r)} fill={SUCRE} stroke={SUCRE_B} strokeWidth="1.8" strokeLinejoin="round"/>;
export function Fragment({ x, y, n, pas = 33, r = 12, branche = 0, pos = 1 }) {
  const xs = Array.from({ length: n }, (_, i) => x + i * pas);
  return <g><line x1={x} x2={x + (n - 1) * pas} y1={y} y2={y} stroke={SUCRE_B} strokeWidth="4"/>{branche > 0 && <g><path d={`M${x + pos * pas},${y} v${-pas * 1.25}`} stroke={ORANGE} strokeWidth="5"/><line x1={x + pos * pas} x2={x + (pos + branche - 1) * pas} y1={y - pas * 1.25} y2={y - pas * 1.25} stroke={SUCRE_B} strokeWidth="4"/>{Array.from({ length: branche }, (_, i) => <Glucose key={i} x={x + (pos + i) * pas} y={y - pas * 1.25} r={r}/>)}</g>}{xs.map(a => <Glucose key={a} x={a} y={y} r={r}/>)}</g>;
}
const Eau = ({ x, y, op = 1, k = 1 }) => <g opacity={op} transform={`translate(${x} ${y}) scale(${k})`}><circle cx="-8" cy="6" r="5" fill="#fff" stroke="#64748b" strokeWidth="1.5"/><circle cx="8" cy="6" r="5" fill="#fff" stroke="#64748b" strokeWidth="1.5"/><circle r="8.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.2"/></g>;
// Chaîne principale (12 glucoses) et ramification (7 glucoses) portée par le 5ᵉ glucose. Morceaux après les six coupures, avec leur déplacement final.
const PAS = 34, X0 = 43, YM = 176, YB = 122;
const MORCEAUX = [
  { l: 'm', a: 0, b: 2, dx: -10, dy: 44 }, { l: 'd', a: 3, b: 5, dx: 0, dy: 0 }, { l: 'm', a: 6, b: 7, dx: 10, dy: 48 }, { l: 'm', a: 8, b: 9, dx: 4, dy: 0 }, { l: 'm', a: 10, b: 11, dx: 10, dy: 46 },
  { l: 'b', a: 2, b: 4, dx: 8, dy: -34 }, { l: 'b', a: 5, b: 6, dx: 24, dy: 4 }];
const xm = i => X0 + i * PAS, xb = i => X0 + (4 + i) * PAS;
// Coupures dans l’ordre (l’amylase coupe n’importe où à l’intérieur) : ligne, rang du glucose de gauche
const COUPES = [['m', 5], ['b', 4], ['m', 9], ['b', 1], ['m', 2], ['m', 7]];
const DUREE_COUPE = 1.7;
export const DUREE_MOL = COUPES.length * DUREE_COUPE + 1;
const libre = (mo, t) => {                       // un morceau s’écarte quand ses deux extrémités sont libres
  const fin = (l, i) => { const k = COUPES.findIndex(c => c[0] === l && c[1] === i); return k < 0 ? 0 : (k + 0.75) * DUREE_COUPE; };
  if (mo.l === 'd') return 0;
  return doux((t - Math.max(mo.a > 0 ? fin(mo.l, mo.a - 1) : 0, fin(mo.l, mo.b))) / 0.8);
};
export function SceneMolecules({ t = 0, compte = true, marge = 0 }) {
  const id = useId().replace(/:/g, ''), k = Math.min(COUPES.length - 1, Math.floor(t / DUREE_COUPE)), u = t / DUREE_COUPE - k, fini = t >= COUPES.length * DUREE_COUPE;
  const coupees = COUPES.filter((_, i) => t >= (i + 0.6) * DUREE_COUPE).length, [lg, rg] = COUPES[k], xc = (lg === 'm' ? xm(rg) : xb(rg)) + PAS / 2, yc = lg === 'm' ? YM : YB;
  const prec = k ? COUPES[k - 1] : null, xp = prec ? (prec[0] === 'm' ? xm(prec[1]) : xb(prec[1])) + PAS / 2 : 230, yp = prec ? (prec[0] === 'm' ? YM : YB) : 60, v = doux(u / 0.4), xe = melange(xp, xc, v), ye = melange(yp, yc, v);
  const lien = (l, i, x, y) => { const n = COUPES.findIndex(c => c[0] === l && c[1] === i); return n >= 0 && t >= (n + 0.6) * DUREE_COUPE ? null : <line key={`${l}${i}`} x1={x} x2={x + PAS} y1={y} y2={y} stroke={SUCRE_B} strokeWidth="4.5"/>; };
  const actif = t > 0 && !fini;
  return (
    <svg viewBox={`0 ${-marge} 460 ${300 + marge}`} style={FOND} role="img" aria-label={`Une molécule d’amidon : une longue chaîne de glucoses avec une ramification. ${coupees} liaisons coupées par l’amylase, ${coupees} molécules d’eau consommées. La liaison de la ramification n’est pas coupée.`}>
      <defs><radialGradient id={id} cx=".4" cy=".3" r=".9"><stop offset="0" stopColor="#d6e8fa"/><stop offset="1" stopColor={ENZ}/></radialGradient></defs>
      <T x={16} y={26} a="start" s={16}>{coupees ? 'Fragments d’amidon' : 'Amidon : des glucoses en chaînes ramifiées'}</T>
      {actif && <g opacity=".9"><path transform={`translate(${xe} ${ye})`} d="M-46,-26 C-50,-52 -18,-58 -6,-44 C2,-34 -10,-20 0,-20 C10,-20 -2,-34 6,-44 C18,-58 50,-52 46,-26 C60,0 50,34 22,40 C6,46 -8,46 -22,40 C-50,34 -60,0 -46,-26 Z" fill={`url(#${id})`} stroke={ENZ_B} strokeWidth="2.2"/><T x={xe} y={ye + 32} s={15} c={ENZ_B}>amylase</T></g>}
      {MORCEAUX.map((mo, i) => { const e = libre(mo, t), base = mo.l === 'b' ? xb : xm, y = mo.l === 'b' ? YB : YM, g = []; for (let j = mo.a; j <= mo.b; j++) g.push(j);
        const relie = e === 0;
        return <g key={i} transform={`translate(${mo.dx * e} ${mo.dy * e})`}>
          {mo.l === 'd' && <g><line x1={xm(4)} x2={xm(4)} y1={YM} y2={YB} stroke={ORANGE} strokeWidth="6"/><line x1={xb(0)} x2={xb(1)} y1={YB} y2={YB} stroke={SUCRE_B} strokeWidth="4.5"/>{lien('b', 1, xb(1), YB)}</g>}
          {g.map(j => (j < mo.b || relie || mo.l === 'd') && (mo.l === 'b' ? j < 6 : j < 11) && lien(mo.l === 'b' ? 'b' : 'm', j, base(j), y))}
          {mo.l === 'd' && [0, 1].map(j => <Glucose key={`b${j}`} x={xb(j)} y={YB}/>)}
          {g.map(j => <Glucose key={j} x={base(j)} y={y}/>)}</g>; })}
      {actif && u < 0.62 && <Eau x={melange(xc + 60, xc, doux(u / 0.6))} y={melange(yc - 74, yc - 6, doux(u / 0.6))}/>}
      <line x1="16" x2="444" y1="246" y2="246" stroke="#cbd5e1"/>
      <line x1="18" x2="44" y1="266" y2="266" stroke={SUCRE_B} strokeWidth="5"/><T x={52} y={271} a="start" s={15} halo={false}>liaison α(1→4)</T>
      <line x1="18" x2="44" y1="288" y2="288" stroke={ORANGE} strokeWidth="6"/><T x={52} y={293} a="start" s={15} halo={false} c={ORANGE}>liaison α(1→6)</T>
      <Glucose x={208} y={266} r={10}/><T x={224} y={271} a="start" s={15} halo={false}>glucose</T><Eau x={208} y={286} k={0.85}/><T x={224} y={293} a="start" s={15} halo={false}>eau</T>
      {compte && <g><T x={446} y={271} a="end" s={15} halo={false}>liaisons coupées : {coupees}</T><T x={446} y={293} a="end" s={15} c={ROUGE} halo={false}>eaux consommées : {coupees}</T></g>}
    </svg>);
}
// Bilan : ce qui reste dans le tube
export const SceneProduits = ({ marge = 0 }) => (
  <svg viewBox={`0 ${-marge} 460 ${250 + marge}`} style={FOND} role="img" aria-label="Produits de l’action de l’amylase : maltose, deux glucoses ; maltotriose, trois glucoses ; dextrine limite, petit fragment ramifié.">
    {[[0, 'maltose', '2 glucoses'], [1, 'maltotriose', '3 glucoses'], [2, 'dextrine limite', 'ramifiée']].map(([i, n, d]) => <g key={i}><rect x={12 + i * 148} y="16" width="140" height="218" rx="12" fill="#fff" stroke="#dbe4ee"/><T x={82 + i * 148} y={190} s={17} halo={false}>{n}</T><T x={82 + i * 148} y={214} s={15} c={GRIS} halo={false}>{d}</T></g>)}
    <Fragment x={65} y={106} n={2} r={14} pas={36}/><Fragment x={196} y={106} n={3} r={13} pas={34}/><Fragment x={342} y={134} n={3} r={13} pas={34} branche={2}/>
  </svg>);

// ════════════════ L’ENZYME ════════════════
// 26 billes = la chaîne d’acides aminés, dans le même ordre pliée ou dépliée. Trois acides aminés du site actif, non consécutifs sur la chaîne, voisins dans l’enzyme pliée.
const NB_AA = 26, SITE = [17, 21, 25];
const PLIEE = Array.from({ length: NB_AA }, (_, i) => { const ext = i < 17, a = (ext ? 38 + i * 284 / 16 : 292 - (i - 17) * 224 / 8) * Math.PI / 180, r = ext ? 64 : 35; return [r * Math.sin(a), -r * Math.cos(a)]; });
const DEPLIEE = (() => { const p = [[0, 0]]; for (let i = 1; i < NB_AA; i++) { const c = 1.65 * Math.sin(i * 0.83) + 0.45 * Math.sin(i * 0.37 + 1), [x, y] = p[i - 1]; p.push([x + 17 * Math.cos(c), y + 17 * Math.sin(c)]); } const xs = p.map(q => q[0]), ys = p.map(q => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2; return p.map(([x, y]) => [x - mx, y - my]); })();
// La chaîne d’amidon traverse le creux et dépasse des deux côtés : l’amylase coupe à l’intérieur, pas au bout
const SUBSTRAT = [[-66, -90], [-41, -82], [-23, -62], [-14, -38], [0, -17], [14, -38], [23, -62], [41, -82], [66, -90]];
const FAIBLES = [[1, 25], [3, 24], [5, 23], [8, 22], [10, 20], [13, 18], [15, 17]];
export function Enzyme({ x, y, u = 0, k = 1, substrat = false }) {
  const p = PLIEE.map((q, i) => [melange(q[0], DEPLIEE[i][0], u), melange(q[1], DEPLIEE[i][1], u)]);
  return <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r="80" fill="#dcebfa" opacity={0.9 * (1 - u)}/>
    {FAIBLES.map(([a, b], i) => <line key={i} x1={p[a][0]} y1={p[a][1]} x2={p[b][0]} y2={p[b][1]} stroke={VIOLET} strokeWidth="2.6" strokeDasharray="3 4" opacity={borner(1 - 2.5 * u)}/>)}
    <polyline points={p.map(q => q.map(c => c.toFixed(1)).join(',')).join(' ')} fill="none" stroke={ENZ_B} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"/>
    {p.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={SITE.includes(i) ? 9 : 7} fill={SITE.includes(i) ? ORANGE : ENZ} stroke="#fff" strokeWidth="1.6"/>)}
    {substrat && <g><polyline points={SUBSTRAT.map(q => q.join(',')).join(' ')} fill="none" stroke={SUCRE_B} strokeWidth="4"/>{SUBSTRAT.map(([a, b]) => <Glucose key={a} x={a} y={b} r={9.5}/>)}</g>}
  </g>;
}
// Comparaison enzyme native / dénaturée
export function SceneEnzyme({ u = 1, legende = true, marge = 0 }) {
  return <svg viewBox={`0 ${-marge} 460 ${330 + marge}`} style={FOND} role="img" aria-label="À gauche, l’amylase repliée : trois acides aminés qui ne se suivent pas sur la chaîne se retrouvent voisins et forment le site actif, où se place l’amidon. À droite, la même chaîne dépliée après chauffage : les liaisons faibles sont rompues, les trois acides aminés sont dispersés, la chaîne n’est pas coupée.">
    <T x={118} y={26} s={17}>enzyme active</T><T x={342} y={26} s={17} c={ROUGE}>enzyme bouillie</T>
    <line x1="230" x2="230" y1="38" y2="246" stroke="#cbd5e1" strokeDasharray="5 5"/>
    <Enzyme x={118} y={160} substrat/><Enzyme x={342} y={150} u={u}/>
    {legende && <g><line x1="16" x2="444" y1="258" y2="258" stroke="#cbd5e1"/>
      <circle cx="28" cy="280" r="8" fill={ORANGE}/><T x={44} y={286} a="start" s={15} halo={false}>acides aminés du site actif</T>
      <line x1="20" x2="38" y1="308" y2="308" stroke={VIOLET} strokeWidth="3" strokeDasharray="3 4"/><T x={44} y={313} a="start" s={15} halo={false}>liaisons faibles</T>
      <Glucose x={276} y={280} r={9}/><T x={292} y={286} a="start" s={15} halo={false}>chaîne d’amidon</T><line x1="266" x2="286" y1="308" y2="308" stroke={ENZ_B} strokeWidth="6"/><T x={292} y={313} a="start" s={15} halo={false}>chaîne de l’enzyme</T></g>}
  </svg>;
}
// Dix enzymes du tube : combien sont encore repliées ?
export function RangeeEnzymes({ f, enzyme }) {
  const n = enzyme === 'absente' ? 0 : enzyme === 'bouillie' ? 0 : Math.round(10 * f);
  return <svg viewBox="0 0 460 92" style={{ ...FOND, maxWidth: 480 }} role="img" aria-label={enzyme === 'absente' ? 'Aucune enzyme dans le tube.' : `Sur 10 enzymes, ${n} encore actives et ${10 - n} dénaturées.`}>
    {enzyme === 'absente' ? <T x={230} y={44} c={GRIS}>pas d’enzyme dans ce tube</T> : Array.from({ length: 10 }, (_, i) => <Enzyme key={i} x={32 + i * 44} y={34} k={i < n ? 0.26 : 0.2} u={i < n ? 0 : 1}/>)}
    {enzyme !== 'absente' && <T x={230} y={80} s={15.5} halo={false}>enzymes actives : {n} sur 10</T>}
  </svg>;
}

// ════════════════ COURBES ════════════════
const CX = { T: [0, 100, 20, 'température (°C)'], pH: [2, 10, 1, 'pH'] };
// courbes : [{ pts, c, nom, tirets }] ; val : point choisi ; onVal : on le fait glisser
export function Courbe({ genre = 'T', courbes, val, onVal, touche, reperes = [], note, alt, marge = 0 }) {
  const ref = useRef(null), [a, b, pas, nom] = CX[genre], X = v => 62 + (v - a) / (b - a) * 376, Y = p => 222 - p * 1.6, { pts } = courbes[0];
  const lire = v => pts.reduce((m, p) => (Math.abs(p.x - v) < Math.abs(m.x - v) ? p : m));
  const arr = v => (genre === 'T' ? Math.round(v) : Math.round(v * 10) / 10), regler = ev => onVal(arr(Math.min(b, Math.max(a, a + (coordSvg(ref.current, ev).X - 62) / 376 * (b - a)))));
  const clavier = ev => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (s) { ev.preventDefault(); onVal(arr(Math.min(b, Math.max(a, val + s * (genre === 'T' ? 1 : 0.1))))); } };
  const gr = []; for (let v = a; v <= b + 1e-9; v += pas) gr.push(v);
  const pv = val === undefined ? null : lire(val);
  return <svg ref={ref} viewBox={`0 ${-marge} 460 ${282 + marge}`} style={FOND} role="img" aria-label={alt || `Courbe de l’activité de l’amylase selon ${genre === 'T' ? 'la température' : 'le pH'}, en cloche.${note ? ` ${note}.` : ''}`}>
    <rect x="62" y="62" width="376" height="160" fill="#fff"/>
    {[0, 50, 100].map(p => <g key={p}><line x1="62" x2="438" y1={Y(p)} y2={Y(p)} stroke="#e2e8f0"/><T x={55} y={Y(p) + 5} a="end" s={15} w={600} c={GRIS} halo={false}>{p}</T></g>)}
    {gr.map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1="62" y2="227" stroke="#eef2f7"/><T x={X(v)} y={243} s={15} w={600} c={GRIS} halo={false}>{v}</T></g>)}
    <path d="M62,56 V222 H444" fill="none" stroke={ENCRE} strokeWidth="2"/>
    <T x={16} y={24} a="start" s={15} halo={false}>activité (% du maximum)</T><T x={250} y={268} s={16} halo={false}>{nom}</T>
    {note && <T x={446} y={24} a="end" s={15} c={GRIS} halo={false}>{note}</T>}
    {reperes.map(r => <g key={r.x}><line x1={X(r.x)} x2={X(r.x)} y1="62" y2="222" stroke={r.c || VERT} strokeWidth="2" strokeDasharray="6 5"/><T x={X(r.x) + (r.a === 'end' ? -6 : 6)} y={r.y || 78} a={r.a || 'start'} s={15} c={r.c || VERT}>{r.nom}</T></g>)}
    {courbes.map((q, i) => <polyline key={i} points={q.pts.map(p => `${X(p.x).toFixed(1)},${Y(p.a).toFixed(1)}`).join(' ')} fill="none" stroke={q.c} strokeWidth="4" strokeLinejoin="round" strokeDasharray={q.tirets}/>)}
    {courbes.length > 1 && courbes.map((q, i) => <g key={i}><line x1={90 + i * 170} x2={118 + i * 170} y1="44" y2="44" stroke={q.c} strokeWidth="4" strokeDasharray={q.tirets}/><T x={124 + i * 170} y={49} a="start" s={15} c={q.c} halo={false}>{q.nom}</T></g>)}
    {pv && <g {...(onVal ? { className: 'xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': genre === 'T' ? 'Température lue' : 'pH lu', 'aria-valuemin': a, 'aria-valuemax': b, 'aria-valuenow': val, 'aria-valuetext': `${nbf(val, 1)}, activité ${nbf(pv.a, 0)} %`, onKeyDown: clavier, onClick: ev => ev.stopPropagation(), onPointerDown: ev => { ev.currentTarget.setPointerCapture(ev.pointerId); regler(ev); }, onPointerMove: ev => { if (ev.buttons || ev.pointerType === 'touch') regler(ev); } } : {})}>
      {onVal && <rect x={X(val) - 30} y="56" width="60" height="176" fill="transparent"/>}
      <line x1={X(val)} x2={X(val)} y1={Y(pv.a)} y2="222" stroke={ORANGE} strokeWidth="2" strokeDasharray="4 4"/>
      {onVal && !touche && <circle className="xa-pulse" cx={X(val)} cy={Y(pv.a)} r="17" fill={ORANGE} opacity=".35"/>}
      <circle className="xa-anneau" cx={X(val)} cy={Y(pv.a)} r="11" fill={ORANGE} stroke="#fff" strokeWidth="3"/>
      <T x={436} y={80} a="end" s={17} c={ORANGE}>{genre === 'T' ? `${nbf(val, 0)}${NB}°C` : `pH${NB}${nbf(val, 1)}`}</T><T x={436} y={101} a="end" s={15} c={ORANGE}>activité {nbf(pv.a, 0)}{NB}%</T></g>}
  </svg>;
}

// ════════════════ TRAJET DE L’ALIMENT ════════════════
// Vue de face, simplifiée : l’estomac est à gauche de la personne, donc à droite sur le dessin.
export function SceneTrajet({ montre = 0, marge = 0 }) {
  const actif = (i, c) => (montre === i || montre >= 3 ? c : '#cbd5e1');
  const Cadre = (i, y, titre, l1, l2, c) => <g key={i}><rect x="248" y={y} width="200" height="80" rx="12" fill="#fff" stroke={actif(i, c)} strokeWidth={montre === i ? 3.5 : 2}/><T x={262} y={y + 25} a="start" s={17} c={c} halo={false}>{titre}</T><T x={262} y={y + 47} a="start" s={15} halo={false}>{l1}</T><T x={262} y={y + 68} a="start" s={15} w={600} halo={false}>{l2}</T></g>;
  return <svg viewBox={`0 ${-marge} 460 ${390 + marge}`} style={FOND} role="img" aria-label="Trajet de l’aliment, vu de face : bouche, œsophage, estomac, intestin grêle, avec le pancréas. pH de la bouche proche de 7, pH de l’estomac de 1 à 3 à jeun, pH de l’intestin grêle de 6 à 7,4.">
    <path d="M66,16 C66,-4 164,-4 164,16 V64 C164,84 148,96 140,104 V122 C176,130 214,136 222,172 V390 H8 V172 C16,136 54,130 90,122 V104 C82,96 66,84 66,64 Z" fill="#fdeee3" stroke="#e3b899" strokeWidth="2"/>
    {/* bouche et glandes salivaires */}
    <path d="M88,56 Q115,42 142,56 Q115,84 88,56 Z" fill="#c2414b" stroke="#8f2530" strokeWidth="2"/><path d="M96,56 Q115,50 134,56 Q115,60 96,56 Z" fill="#fff"/><path d="M101,66 Q115,58 129,66 Q115,75 101,66 Z" fill="#ef8d96"/>
    <ellipse cx="78" cy="72" rx="8" ry="12" fill="#f6c66b" stroke="#b7791f" strokeWidth="1.6"/><ellipse cx="152" cy="72" rx="8" ry="12" fill="#f6c66b" stroke="#b7791f" strokeWidth="1.6"/>
    {/* œsophage */}
    <path d="M115,78 V170 Q115,186 128,190" fill="none" stroke="#b4534f" strokeWidth="15" strokeLinecap="round"/><path d="M115,78 V170 Q115,186 128,190" fill="none" stroke="#f0a7a0" strokeWidth="10" strokeLinecap="round"/>
    {/* pancréas, derrière l’estomac */}
    <path d="M84,250 C96,234 128,240 150,236 C176,232 190,226 196,232 C200,240 176,250 152,254 C128,258 104,272 88,268 C78,264 78,256 84,250 Z" fill="#f3c98b" stroke="#b7791f" strokeWidth="2"/>
    {/* estomac */}
    <path d="M122,186 C130,190 134,180 140,170 C154,152 188,158 194,186 C200,218 176,240 146,240 C122,240 108,236 92,232 L90,218 C108,220 124,220 130,208 C134,200 128,196 120,194 Z" fill="#ec9a94" stroke="#a63f42" strokeWidth="2.4" strokeLinejoin="round"/>
    <path d="M136,212 C150,220 178,214 186,198 C186,220 166,232 144,231 C128,230 116,229 106,227 C122,228 132,222 136,212 Z" fill="#f7d774" opacity=".9"/>
    {/* duodénum puis intestin grêle */}
    {[['#a63f42', 18], ['#f5bdb0', 13]].map(([c, w]) => <path key={c} d="M92,226 C66,222 60,240 62,262 C64,286 84,286 100,284 H168 C184,284 184,304 168,304 H74 C58,304 58,324 74,324 H164 C180,324 180,344 164,344 H78 C62,344 62,364 78,364 H150" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"/>)}
    {[[115, 128], [115, 154], [166, 206], [118, 304], [96, 344]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill={SUCRE} stroke={SUCRE_B} strokeWidth="1.4"/>)}
    <path d="M138,52 H246 M160,76 L236,116" stroke={GRIS} strokeWidth="1.5" fill="none"/><T x={240} y={124} a="start" s={15} c={SUCRE_B}>glandes salivaires</T><path d="M94,258 Q80,262 66,256" stroke="#b7791f" strokeWidth="4" fill="none" strokeLinecap="round"/><circle cx="262" cy="376" r="5" fill={SUCRE} stroke={SUCRE_B} strokeWidth="1.4"/><T x={274} y={381} a="start" s={15} w={600}>la bouchée avalée</T><path d="M190,186 H246" stroke={GRIS} strokeWidth="1.5"/><path d="M178,322 H246" stroke={GRIS} strokeWidth="1.5"/>
    {Cadre(0, 24, 'bouche', `pH proche de 7`, 'amylase salivaire', BLEU)}{Cadre(1, 146, 'estomac', 'pH de 1 à 3 à jeun', 'milieu très acide', ROUGE)}{Cadre(2, 282, 'intestin grêle', `pH de 6 à 7,4`, 'amylase du pancréas', VERT)}
    <path d="M192,238 Q222,246 232,252" fill="none" stroke={GRIS} strokeWidth="1.5"/><T x={236} y={257} a="start" s={15} c={SUCRE_B}>pancréas</T>
  </svg>;
}

// ════════════════ LE TP RATÉ (défi) ════════════════
// En haut la plaque ratée, en bas les essais déjà faits et ce qu’ils montrent.
export function SceneEnquete({ faits, cause, pH = M.PH_OPT }) {
  const noms = { rechauffer: ['remis', 'à 37 °C'], fraiche: ['amylase', 'neuve'], ph: ['mesure', 'du pH'], biuret: ['test du', 'biuret'] };
  const dit = e => M.lireEssai(e, cause, pH);
  return <svg viewBox="0 0 460 330" style={FOND} role="img" aria-label={`Plaque du TP raté : les six godets sont restés foncés. ${faits.length ? `Essais faits : ${faits.map(e => `${M.ESSAIS[e]}, résultat ${dit(e)}`).join(' ; ')}.` : 'Aucun essai fait.'}`}>
    <T x={16} y={26} a="start" s={16}>La plaque obtenue</T><rect x="14" y="38" width="432" height="54" rx="10" fill="#fff" stroke="#94a3b8" strokeWidth="2"/>
    {M.instants(10).map((m, i) => <g key={i}><Godet x={62 + i * 67} y={65} X={0} r={17}/><T x={62 + i * 67} y={112} s={15} halo={false}>{nbf(m, 0)}{NB}min</T></g>)}
    <T x={16} y={146} a="start" s={16}>Vos essais</T>
    {Object.keys(M.ESSAIS).map((e, i) => { const x = 14 + i * 109, f = faits.includes(e), r = M.resultat(e, cause), c = x + 51.5; return <g key={e}>
      <rect x={x} y="158" width="103" height="158" rx="12" fill={f ? '#fff' : '#f1f5f9'} stroke={f ? BLEU : '#cbd5e1'} strokeWidth={f ? 2.5 : 1.6} strokeDasharray={f ? undefined : '6 5'}/>
      <T x={c} y={180} s={15} c={f ? ENCRE : GRIS} halo={false}>{noms[e][0]}</T><T x={c} y={198} s={15} c={f ? ENCRE : GRIS} halo={false}>{noms[e][1]}</T>
      {!f ? <T x={c} y={258} s={26} c="#94a3b8" halo={false}>?</T> : <g>
        {(e === 'rechauffer' || e === 'fraiche') && <Godet x={c} y={245} X={r === 'jaune' ? 10 : 0} r={24}/>}
        {e === 'biuret' && <Tube x={c} y={216} h={70} l={28} niveau={0.62} couleur={r === 'positif' ? '#8e63c7' : '#7cb8ee'}/>}
        {e === 'ph' && <g><rect x={c - 34} y="222" width="68" height="46" rx="9" fill="#1e293b"/><rect x={c - 28} y="228" width="56" height="34" rx="5" fill="#cfe3d4"/><T x={c} y={253} s={22} c="#14231a" halo={false}>{nbf(cause === 'acide' ? pH : M.PH_OPT, 1)}</T></g>}
        <T x={c} y={306} s={15} halo={false}>{dit(e)}</T></g>}</g>; })}
  </svg>;
}

// ════════════════ CARTES ════════════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' };
const Godet = ({ x, y, X, r = 17 }) => <g><circle cx={x} cy={y} r={r + 3} fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5"/><circle cx={x} cy={y} r={r} fill={teinte(X)}/></g>;
const puces = l => <ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.55 }}>{l.map((x, i) => <li key={i}>{x}</li>)}</ul>;
export const CarteIode = () => <><svg viewBox="0 0 300 104" style={CARTE} role="img" aria-label="L’eau iodée est bleu-noir avec l’amidon, brun-rouge quand il est en partie coupé, jaune quand il n’y en a plus.">
  {[[50, 0, 'bleu-noir', 'amidon'], [150, 6, 'brun-rouge', 'en partie coupé'], [250, 10, 'jaune', 'plus d’amidon']].map(([x, X, a, b]) => <g key={x}><Godet x={x} y={26} X={X} r={18}/><T x={x} y={68} s={14} halo={false}>{a}</T><T x={x} y={88} s={13} w={600} c={GRIS} halo={false}>{b}</T></g>)}
  <Fleche x1={82} y1={26} x2={118} c={GRIS} ep={2.5}/><Fleche x1={182} y1={26} x2={218} c={GRIS} ep={2.5}/></svg>{puces(['L’eau iodée révèle l’amidon.', 'Un tube témoin sans enzyme prouve que c’est bien elle qui agit.'])}</>;
export const CarteHydrolyse = () => <><svg viewBox="0 0 300 122" style={CARTE} role="img" aria-label="Une chaîne d’amidon et de l’eau donnent, en présence d’amylase, des sucres plus petits comme le maltose.">
  <Fragment x={18} y={34} n={5} pas={22} r={8}/><T x={62} y={62} s={13} halo={false}>amidon</T><T x={122} y={39} s={18} halo={false}>+</T><Eau x={144} y={33} k={0.9}/><T x={144} y={62} s={13} halo={false}>eau</T>
  <Fleche x1={164} y1={34} x2={212} c={ENZ_B} ep={3}/><T x={188} y={20} s={12.5} c={ENZ_B} halo={false}>amylase</T>
  <Fragment x={232} y={22} n={2} pas={22} r={8}/><Fragment x={258} y={46} n={2} pas={22} r={8}/><T x={256} y={76} s={13} halo={false}>maltose</T>
  <T x={150} y={106} s={13} w={600} c={GRIS} halo={false}>1 liaison coupée : 1 molécule d’eau</T></svg>{puces([<>La digestion est une <strong>simplification moléculaire</strong> : de grandes molécules sont coupées en petites.</>, <>Couper une liaison avec de l’eau s’appelle une <strong>hydrolyse</strong> ; l’enzyme l’accélère sans être consommée.</>])}</>;
export const CarteDenaturation = () => <><svg viewBox="0 0 300 138" style={CARTE} role="img" aria-label="L’enzyme repliée a un site actif ; chauffée trop fort, la même chaîne se déplie et le site actif disparaît.">
  <Enzyme x={62} y={58} k={0.62}/><Fleche x1={122} y1={58} x2={172} c={ROUGE} ep={3}/><T x={147} y={44} s={12.5} c={ROUGE} halo={false}>trop chaud</T><Enzyme x={234} y={58} k={0.58} u={1}/>
  <T x={62} y={130} s={14} halo={false}>site actif formé</T><T x={234} y={130} s={14} c={ROUGE} halo={false}>site actif perdu</T></svg>{puces(['Le froid ralentit l’enzyme : elle repart quand on la réchauffe.', <>Au-delà de la <strong>température limite</strong> ou des <strong>pH limites</strong>, les liaisons faibles se rompent et l’enzyme se déplie : c’est la <strong>dénaturation</strong>.</>])}</>;
const mini = (pts, a, b, x0, l) => pts.map(p => `${(x0 + (p.x - a) / (b - a) * l).toFixed(1)},${(92 - p.a * 0.62).toFixed(1)}`).join(' ');
export const CarteOptimum = () => <><svg viewBox="0 0 300 126" style={CARTE} role="img" aria-label="Deux courbes en cloche : activité selon la température et selon le pH, chacune avec un optimum.">
  {[[16, 'température', M.courbeT(10).filter(p => p.x <= 80), 0, 80, ORANGE], [166, 'pH', M.courbePH(10), 2, 10, BLEU]].map(([x, n, pts, a, b, c]) => { const o = x + (M.optimum(pts) - a) / (b - a) * 118; return <g key={n}><path d={`M${x},16 V92 H${x + 122}`} fill="none" stroke={ENCRE} strokeWidth="1.8"/><polyline points={mini(pts, a, b, x, 118)} fill="none" stroke={c} strokeWidth="3.2"/><line x1={o} x2={o} y1="30" y2="92" stroke={VERT} strokeWidth="1.8" strokeDasharray="4 3"/><T x={o} y={20} s={13} c={VERT} halo={false}>optimum</T><T x={x + 60} y={112} s={14} halo={false}>{n}</T></g>; })}</svg>{puces(['L’activité est la plus grande à la température optimale et au pH optimal.', 'La température optimale dépend de la durée et des conditions de l’essai. Pour l’amylase salivaire, beaucoup de manuels indiquent 37 à 40 °C.'])}</>;

// ════════════════ SCHÉMAS DES EXERCICES ════════════════
// vue : 'plaque' (lignes : [{ nom, X }], sousTitres), 'tubes' (liste [{ nom, texte, T, pH }]), 'courbe' (genre, val), 'enzyme', 'amidon', 'fehling'
export function SchemaBbAmylase({ titre, vue = 'plaque', lignes = [], temps = ['0', '2', '4', '6', '8', '10'], tubes = [], genre = 'T', duree = 10, fait = false }) {
  const h = 14 + lignes.length * 46;
  const S = vue === 'plaque' ? <svg viewBox={`0 0 420 ${h + 34}`} style={{ ...FOND, maxWidth: 420 }} role="img" aria-label={`Plaque à godets : ${lignes.map(l => `${l.nom} : ${l.X.map((X, i) => (X === null ? 'vide' : `${temps[i]} min ${M.nomTeinte(X)}`)).join(', ')}`).join('. ')}`}>
      <rect x="10" y="10" width="400" height={h - 10} rx="10" fill="#fff" stroke="#94a3b8" strokeWidth="1.8"/>
      {lignes.map((l, j) => <g key={j}><T x={20} y={40 + j * 46} a="start" s={15} halo={false}>{l.nom}</T>{l.X.map((X, i) => (X === null ? <circle key={i} cx={136 + i * 50} cy={35 + j * 46} r="19" fill="#eef2f7" stroke="#94a3b8" strokeWidth="1.5"/> : <Godet key={i} x={136 + i * 50} y={35 + j * 46} X={X} r={16}/>))}</g>)}
      <T x={20} y={h + 20} a="start" s={15} c={GRIS} halo={false}>temps (min)</T>{temps.map((m, i) => <T key={i} x={136 + i * 50} y={h + 20} s={15} halo={false}>{m}</T>)}</svg>
    : vue === 'tubes' ? <svg viewBox="0 0 420 220" style={{ ...FOND, maxWidth: 420 }} role="img" aria-label={`Tubes : ${tubes.map(b => `${b.nom}, ${b.textes.join(', ')}`).join(' ; ')}`}>
      {tubes.map((b, i) => { const x = 420 * (i + 0.5) / tubes.length; return <g key={i}><Tube x={x} y={20} h={118} niveau={0.55} nom={b.nom}/>{b.textes.map((s, j) => <T key={j} x={x} y={164 + j * 20} s={15} w={j ? 600 : 800} halo={false}>{s}</T>)}</g>; })}</svg>
    : vue === 'courbe' ? <Courbe genre={genre} courbes={[{ pts: genre === 'T' ? M.courbeT(duree) : M.courbePH(duree), c: genre === 'T' ? ORANGE : BLEU }]} note={`essai de ${duree}${NB}min`}/>
    : vue === 'enzyme' ? <svg viewBox="0 0 420 190" style={{ ...FOND, maxWidth: 420 }} role="img" aria-label="Une enzyme repliée, avec ses liaisons faibles et son site actif."><Enzyme x={120} y={95}/><circle cx="246" cy="60" r="8" fill={ORANGE}/><T x={262} y={66} a="start" s={15} halo={false}>site actif</T><line x1="238" x2="256" y1="94" y2="94" stroke={VIOLET} strokeWidth="3" strokeDasharray="3 4"/><T x={262} y={99} a="start" s={15} halo={false}>liaisons faibles</T><line x1="238" x2="256" y1="128" y2="128" stroke={ENZ_B} strokeWidth="6"/><T x={262} y={133} a="start" s={15} halo={false}>chaîne protéique</T></svg>
    : vue === 'fehling' ? <SceneFehling fait={fait}/> : <SceneMolecules t={0} compte={false}/>;
  return <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{S}<figcaption style={{ textAlign: 'center', fontSize: 13.5, fontWeight: 700, color: ENCRE, lineHeight: 1.45, marginTop: 4 }}>{titre}</figcaption></figure>;
}
