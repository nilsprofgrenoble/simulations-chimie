// Scènes de la simulation 453 « Fabriquer un produit formulé : composition, ordre d’introduction, appareils » :
//  • Cuve : disperseur (moteur, arbre, turbine dentée) dans la cuve ; vortex selon la vitesse, agglomérats, mousse, grains ;
//  • Jauge : jauge de finesse (grindomètre), lecture de la finesse en µm ;
//  • schémas des cartes « À retenir ».
import { KIT } from "../commun";
import { FormuleSvg } from "../svgFrac";
import * as M from "./fpfModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const nb = M.nbf;

// ---------- cuve et disperseur ----------
// S : état de fabrication (fpfModele.fabriquer) ; N : vitesse (tr/min), tourne : la turbine tourne
export function Cuve({ S, N = 0, tourne = false, etroit = false, titre, cacheV = false }) {
  const f = etroit ? 1.25 : 1, v = M.vitessePeripherique(M.D_TURBINE, N), dans = S.dans;
  const X0 = 110, X1 = 330, yFond = 300, nIng = dans.length;
  const niveau = nIng ? 170 - Math.min(40, nIng * 5) : 280;
  const peinture = dans.includes('poudres'), liant = dans.includes('liant');
  const coul = peinture ? (S.grumeaux ? '#e7e5e4' : '#f8fafc') : dans.length ? '#dbeafe' : '#fff';
  const creux = tourne ? Math.min(60, 4 + v * (peinture ? 1.6 : 2.6)) : 0, cx = (X0 + X1) / 2, yT = Math.min(yFond - 40, niveau + 80);
  const nAgg = peinture && S.finesse != null ? Math.round(Math.min(26, Math.max(0, (S.finesse - 15) / 3.2))) : 0;
  const duree = tourne && N > 0 ? Math.max(0.08, 60 / N * 4) : 0;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 460 340" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={`Cuve de fabrication : ${dans.length ? `contient ${dans.map(k => M.COURTS[k]).join(', ')}` : 'vide'} ; disperseur ${tourne ? `à ${N} tours par minute${cacheV ? '' : ` (vitesse périphérique ${nb(v, 1)} m/s)`}` : 'à l’arrêt'}${S.mousse ? ' ; mousse en surface' : ''}${S.grains ? ' ; grains de latex coagulé' : ''}${S.grumeaux ? ' ; grumeaux' : ''}`}>
        <defs><linearGradient id="fpf-cuve" x1="0" x2="1"><stop offset="0" stopColor="#cbd5e1"/><stop offset=".5" stopColor="#f1f5f9"/><stop offset="1" stopColor="#94a3b8"/></linearGradient></defs>
        {/* moteur et arbre */}
        <rect x={cx - 40} y="18" width="80" height="44" rx="8" fill="#334155"/><Tx x={cx + 52} y={36} a="start" s={12 * f} c={GRIS} w={600}>moteur</Tx>
        <rect x={cx - 4} y="62" width="8" height={yT - 62} fill="#94a3b8"/><Tx x={cx + 52} y={96} a="start" s={12 * f} c={GRIS} w={600}>arbre</Tx>
        {/* cuve */}
        <path d={`M ${X0} 110 L ${X0} ${yFond} Q ${X0} ${yFond + 14} ${X0 + 14} ${yFond + 14} L ${X1 - 14} ${yFond + 14} Q ${X1} ${yFond + 14} ${X1} ${yFond} L ${X1} 110`} fill="none" stroke={VERRE} strokeWidth="3"/>
        {nIng > 0 && <path d={`M ${X0 + 2} ${niveau} Q ${cx - 50} ${niveau} ${cx} ${niveau + creux} Q ${cx + 50} ${niveau} ${X1 - 2} ${niveau} L ${X1 - 2} ${yFond} Q ${X1 - 2} ${yFond + 12} ${X1 - 14} ${yFond + 12} L ${X0 + 14} ${yFond + 12} Q ${X0 + 2} ${yFond + 12} ${X0 + 2} ${yFond} Z`} fill={coul} stroke="#cbd5e1"/>}
        {/* agglomérats de poudre */}
        {Array.from({ length: nAgg }, (_, i) => { const x = X0 + 20 + (X1 - X0 - 40) * rnd0(i + 3), y = niveau + 20 + (yFond - niveau - 30) * rnd0(i + 11); return <g key={i}><circle cx={x} cy={y} r={3.5 + 2 * rnd0(i)} fill="#a8a29e"/><circle cx={x + 3} cy={y + 2} r={2.5} fill="#a8a29e"/></g>; })}
        {S.grains && Array.from({ length: 30 }, (_, i) => <circle key={`g${i}`} cx={X0 + 14 + (X1 - X0 - 28) * rnd0(i + 41)} cy={niveau + 12 + (yFond - niveau - 20) * rnd0(i + 51)} r="2.2" fill="#fde047" stroke="#ca8a04" strokeWidth=".8"/>)}
        {S.mousse && Array.from({ length: 22 }, (_, i) => <circle key={`m${i}`} cx={X0 + 10 + (X1 - X0 - 20) * rnd0(i + 61)} cy={niveau - 4 - 14 * rnd0(i + 71)} r={4 + 4 * rnd0(i + 81)} fill="#fff" stroke="#94a3b8"/>)}
        {/* turbine dentée */}
        <g>
          <rect x={cx - 34} y={yT - 3} width="68" height="6" rx="2" fill="#475569"/>
          <g className={tourne ? 'fpf-dents' : undefined} style={tourne ? { animationDuration: `${duree}s` } : undefined}>
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={cx - 34 + i * 9} y={yT + (i % 2 ? -9 : 3)} width="6" height="6" fill="#64748b"/>)}
          </g>
        </g>
        {tourne && N > 0 && [-1, 1].map(s => <path key={s} d={`M ${cx + s * 40} ${yT} q ${s * 40} -10 ${s * 40} -50`} fill="none" stroke={BLEU} strokeWidth="1.8" strokeDasharray="4 3" opacity=".7"/>)}
        <Tx x={X0 - 8} y={yT + 4} a="end" s={12 * f} c={INK}>turbine</Tx><Tx x={X0 - 8} y={yT + 20} a="end" s={12 * f} c={INK}>dentée</Tx>
        <Tx x={X1 + 8} y={yFond} a="start" s={12 * f} c={GRIS} w={600}>cuve</Tx>
        {nIng > 0 && <Tx x={X1 + 8} y={niveau + 4} a="start" s={12 * f} c={peinture ? INK : BLEU}>{liant ? 'peinture' : peinture ? (etroit ? 'pâte' : 'pâte pigmentaire') : 'phase aqueuse'}</Tx>}
        {creux > 20 && <Tx x={X1 + 8} y={niveau + 24} a="start" s={11.5 * f} c={BLEU}>vortex</Tx>}
        {S.mousse && <Tx x={X0 + 8} y={niveau - 24} a="start" s={12 * f} c={ROUGE}>mousse</Tx>}
        {nAgg > 6 && <Tx x={X1 + 8} y={niveau + 44} a="start" s={11.5 * f} c="#57534e">agglomérats</Tx>}
        {S.grains && <Tx x={X1 + 8} y={niveau + 64} a="start" s={11.5 * f} c="#a16207">{etroit ? 'grains' : 'grains (latex coagulé)'}</Tx>}
        {/* afficheur */}
        <g transform="translate(0 38)"><rect x="14" y="18" width="128" height="50" rx="8" fill="#0f172a"/>
        <text x="78" y="40" textAnchor="middle" fontSize="14" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#ecfccb">{tourne ? `${N} tr/min` : 'arrêt'}</text>
        <text x="78" y="60" textAnchor="middle" fontSize="12.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill={v > 25 ? '#fca5a5' : '#a5f3fc'}>{tourne && !cacheV ? `v = ${nb(v, 1)} m/s` : ' '}</text></g>
      </svg>
    </div>);
}

// ---------- jauge de finesse ----------
export function Jauge({ finesse, etroit = false, titre = 'Jauge de finesse (grindomètre)' }) {
  const f = etroit ? 1.25 : 1, X0 = 40, X1 = 420, gx = um => X0 + (X1 - X0) * (100 - um) / 100;   // 100 µm à gauche, 0 à droite
  const fin = finesse == null ? null : Math.max(0, Math.min(100, finesse));
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 460 190" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={`Jauge de finesse : ${fin == null ? 'pas de poudre à contrôler' : `les grains apparaissent à partir de ${nb(fin, 0)} µm`}`}>
        <rect x={X0 - 10} y="40" width={X1 - X0 + 20} height="64" rx="6" fill="url(#fpf-acier)" stroke={VERRE}/>
        <defs><linearGradient id="fpf-acier" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset="1" stopColor="#94a3b8"/></linearGradient></defs>
        <path d={`M ${X0} 58 L ${X1} 66 L ${X1} 78 L ${X0} 86 Z`} fill="#cbd5e1" stroke={VERRE}/>
        {fin != null && <path d={`M ${X0} 60 L ${X1} 67 L ${X1} 77 L ${X0} 84 Z`} fill="#f8fafc"/>}
        {fin != null && Array.from({ length: 26 }, (_, i) => { const um = fin * Math.sqrt(rnd0(i + 5)); const x = gx(um); return <circle key={i} cx={x} cy={62 + 20 * rnd0(i + 9)} r="1.8" fill="#57534e"/>; })}
        {[100, 75, 50, 25, 0].map(um => <g key={um}><line x1={gx(um)} x2={gx(um)} y1="104" y2="112" stroke={GRIS}/><Tx x={gx(um)} y={128} s={12 * f} c={GRIS} w={600}>{um}</Tx></g>)}
        <Tx x={X0 - 8} y={150} a="start" s={11.5 * f} c={GRIS} w={600}>profondeur du sillon (µm)</Tx>
        <line x1={gx(M.SPEC.finesse)} x2={gx(M.SPEC.finesse)} y1="34" y2="108" stroke={VERT} strokeWidth="2" strokeDasharray="5 4"/><Tx x={gx(M.SPEC.finesse)} y={26} s={11.5 * f} c={VERT}>spécification : 25 µm</Tx>
        {fin != null && <g><Fl x1={gx(fin)} y1={182} x2={gx(fin)} y2={110} c={ORANGE} w={2.4}/><Tx x={gx(fin) + (fin < 50 ? -8 : 8)} y={178} a={fin < 50 ? 'end' : 'start'} s={12.5 * f} c={ORANGE}>{`grains visibles dès ≈ ${nb(fin, 0)} µm`}</Tx></g>}
      </svg>
    </div>);
}

// ---------- cartes ----------
export function SvgProportions() {
  const parts = M.FORMULE.filter(([, , p]) => p >= 1), autres = 100 - parts.reduce((s, f) => s + f[2], 0), cols = ['#bfdbfe', '#e2e8f0', '#fde68a', '#bbf7d0', '#fecaca'];
  let x = 10;
  return (<svg viewBox="0 0 300 140" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Composition massique d’une peinture : chaque constituant a une proportion en pourcentage ; la masse à peser est cette proportion multipliée par la masse du lot">
    {[...parts.map(([k, , p], i) => [M.COURTS[k], p, cols[i % 5]]), ['additifs', autres, '#ddd6fe']].map(([t, p, c], i) => { const w = 280 * p / 100, xx = x; x += w; return <g key={t}><rect x={xx} y="20" width={w} height="34" fill={c} stroke="#fff"/>
      {w > 34 && <Tx x={xx + w / 2} y={42} s={10.5} c={INK} w={600} h={false}>{`${String(p).replace('.', ',')} %`}</Tx>}<Tx x={xx + w / 2} y={i % 2 ? 84 : 70} s={10.5} c={GRIS} w={600}>{t}</Tx></g>; })}
    <FormuleSvg x={150} y={116} s={13} w={700} parts={['m(constituant) = ', { h: 'p(%)', b: '100' }, ' × m(lot)']}/>
  </svg>);
}
export function SvgAppareils() {
  const app = [['disperseur', 'poudres dans un liquide'], ['émulsionneur', 'rotor-stator : émulsions'], ['malaxeur', 'pâtes très visqueuses'], ['broyeur à billes', 'réduire la taille des grains'], ['centrifugeuse', 'séparer, désaérer'], ['mélangeur', 'homogénéiser des liquides']];
  return (<svg viewBox="0 0 300 190" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label={`Matériel du laboratoire de formulation : ${app.map(([a, b]) => `${a}, ${b}`).join(' ; ')}`}>
    {app.map(([t, d], i) => { const x = 8 + (i % 2) * 146, y = 8 + Math.floor(i / 2) * 60; return <g key={t}><rect x={x} y={y} width="138" height="52" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <Tx x={x + 69} y={y + 22} s={12} c={BLEU}>{t}</Tx><Tx x={x + 69} y={y + 41} s={10.2} c={GRIS} w={600}>{d}</Tx></g>; })}
  </svg>);
}
export function SvgOrdre() {
  const et = ['eau, dispersant, antimousse', 'poudres peu à peu', 'dispersion rapide', 'latex, vitesse lente', 'pH, épaississant'];
  return (<svg viewBox="0 0 300 186" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label={`Ordre d’introduction d’une peinture à l’eau : ${et.join(', puis ')}`}>
    {et.map((t, i) => <g key={t}><circle cx="24" cy={20 + 35 * i} r="12" fill={i === 2 ? ORANGE : BLEU}/><Tx x={24} y={25 + 35 * i} s={12} c="#fff" h={false}>{i + 1}</Tx>
      <Tx x={44} y={25 + 35 * i} a="start" s={12.5} c={INK} w={i === 2 ? 800 : 600}>{t}</Tx>{i < 4 && <line x1="24" x2="24" y1={33 + 35 * i} y2={43 + 35 * i} stroke={GRIS} strokeWidth="2"/>}</g>)}
    <Tx x={290} y={95} a="end" s={10.5} c={ORANGE}>v ≈ 15 à 25 m/s</Tx>
  </svg>);
}
export function SvgControles() {
  const c = [['finesse', 'jauge de finesse', '≤ 25 µm'], ['viscosité', 'viscosimètre', '2 500 à 4 500', 'mPa·s'], ['pH', 'pH-mètre', '8,5 à 9,5']];
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Contrôles en cours de fabrication : finesse à la jauge, viscosité au viscosimètre, pH au pH-mètre, chacun comparé à une spécification ; on corrige avant de continuer">
    {c.map(([t, a, s, u], i) => <g key={t}><rect x={8 + i * 98} y="10" width="90" height="96" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <Tx x={53 + i * 98} y={34} s={12.5} c={BLEU}>{t}</Tx><Tx x={53 + i * 98} y={58} s={10.5} c={GRIS} w={600}>{a}</Tx><Tx x={53 + i * 98} y={u ? 80 : 86} s={10.5} c={VERT}>{s}</Tx>{u && <Tx x={53 + i * 98} y={96} s={10.5} c={VERT}>{u}</Tx>}</g>)}
    <Tx x={150} y={130} s={11.5} c={INK} w={600}>hors spécification : corriger, puis recontrôler</Tx>
    <Tx x={150} y={146} s={10.5} c={GRIS} w={600}>(spécifications fictives de cette peinture)</Tx>
  </svg>);
}
export function SvgFiche() {
  const l = ['formule et masses pesées', 'appareils et réglages', 'ordre d’introduction', 'durées, vitesses, températures', 'contrôles et spécifications', 'sécurité (EPI, hotte)'];
  return (<svg viewBox="0 0 300 170" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label={`Une fiche de fabrication contient : ${l.join(', ')}`}>
    <rect x="50" y="8" width="200" height="154" rx="6" fill="#fff" stroke={VERRE}/><rect x="50" y="8" width="200" height="22" rx="6" fill={BLEU}/>
    <Tx x={150} y={24} s={12} c="#fff" h={false}>fiche de fabrication</Tx>
    {l.map((t, i) => <g key={t}><rect x="60" y={40 + 20 * i} width="10" height="10" rx="2" fill="none" stroke={VERT}/><path d={`M 62 ${45 + 20 * i} l 3 3 l 5 -6`} fill="none" stroke={VERT} strokeWidth="1.6"/>
      <Tx x={76} y={49 + 20 * i} a="start" s={10.5} c={INK} w={600}>{t}</Tx></g>)}
  </svg>);
}
export function SvgVitesse() {
  return (<svg viewBox="0 0 300 140" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Vitesse périphérique de la turbine : v égale pi fois D fois N, avec D le diamètre en mètres et N en tours par seconde ; on vise environ 15 à 25 mètres par seconde">
    <circle cx="70" cy="62" r="40" fill="#f1f5f9" stroke={VERRE} strokeWidth="2"/>{Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return <rect key={i} x={70 + 38 * Math.cos(a) - 3} y={62 + 38 * Math.sin(a) - 3} width="6" height="6" fill="#64748b" transform={`rotate(${i * 30} ${70 + 38 * Math.cos(a)} ${62 + 38 * Math.sin(a)})`}/>; })}
    <line x1="30" x2="110" y1="62" y2="62" stroke={ORANGE} strokeWidth="1.6"/><Tx x={70} y={56} s={12} c={ORANGE}>D</Tx>
    <path d="M 110 30 A 50 50 0 0 1 112 92" fill="none" stroke={BLEU} strokeWidth="2"/><polygon points="106,88 112,96 116,86" fill={BLEU}/>
    <Tx x={210} y={52} s={16} c={INK}>v = π × D × N</Tx>
    <Tx x={210} y={76} s={11} c={GRIS} w={600}>D en m ; N en tours par seconde</Tx>
    <Tx x={210} y={100} s={11.5} c={VERT}>on vise 15 à 25 m/s</Tx>
    <Tx x={150} y={130} s={10.5} c={GRIS} w={600}>60 tr/min = 1 tr/s</Tx>
  </svg>);
}
