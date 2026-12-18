// Scènes de la simulation 451 « Longévité d’un produit formulé : conservateurs, challenge test et vieillissement » :
//  • Boites : boîtes de Petri du challenge test (J0, J2, J7, J14, J28), colonies de bactéries et de champignons ;
//  • GrapheLog : log₁₀ N en fonction des jours, critères du challenge test ;
//  • Predominance : diagramme de prédominance d’un acide conservateur et pH du produit ;
//  • Flacons : vieillissement d’une huile sur l’étagère (25 °C) et à l’étuve (45 °C) ; GrapheIP : indice de peroxyde ;
//  • schémas des cartes « À retenir ».
import { KIT } from "../commun";
import { FormuleSvg } from "../svgFrac";
import * as M from "./longModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const COL_B = '#c2410c', COL_F = '#15803d';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const puissance = M.puissance;

// une boîte de Petri
function Boite({ cx, cy, r, LB, LF, visible = true, etroit }) {
  const nB = visible ? Math.round(3.2 * (LB - 1)) : 0, nF = visible ? Math.round(1.6 * (LF - 1)) : 0;
  const pt = (i, k) => { const a = 2 * Math.PI * rnd0(i * 3 + k), d = (r - 8) * Math.sqrt(rnd0(i * 7 + k + 1)); return [cx + d * Math.cos(a), cy + d * Math.sin(a)]; };
  return <g>
    <circle cx={cx} cy={cy} r={r + 3} fill="#e2e8f0" stroke={VERRE} strokeWidth="1.4"/>
    <circle cx={cx} cy={cy} r={r} fill={visible ? '#fef9c3' : '#f1f5f9'} stroke="#cbd5e1"/>
    {Array.from({ length: nF }, (_, i) => { const [x, y] = pt(i, 31); const rr = 4 + 3 * rnd0(i + 5);
      return <g key={`f${i}`}>{Array.from({ length: 6 }, (_, k) => { const a = k * Math.PI / 3 + rnd0(i + k); return <line key={k} x1={x} y1={y} x2={x + (rr + 3) * Math.cos(a)} y2={y + (rr + 3) * Math.sin(a)} stroke="#4d7c0f" strokeWidth=".8" opacity=".7"/>; })}
        <circle cx={x} cy={y} r={rr} fill="#a3a3a3" stroke="#3f6212" strokeWidth="1"/><circle cx={x} cy={y} r={rr * 0.45} fill="#3f6212"/></g>; })}
    {Array.from({ length: nB }, (_, i) => { const [x, y] = pt(i, 7); return <circle key={`b${i}`} cx={x} cy={y} r={etroit ? 2.6 : 2.2} fill="#fde68a" stroke={COL_B} strokeWidth="1"/>; })}
  </g>;
}
// jours : valeurs de log N { B, F } aux JOURS ; tCur : jour atteint (on ne montre que les boîtes déjà lues)
export function Boites({ L, tCur = 28, etroit = false, titre = 'Boîtes de Petri du challenge test' }) {
  const f = etroit ? 1.25 : 1, r = 36, xs = [56, 158, 260, 362, 464];
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 520 210" style={{ ...cadre, maxWidth: 520 }} role="img" aria-label={`Challenge test : dénombrement aux jours ${M.JOURS.filter(j => j <= tCur).join(', ')}. ${M.JOURS.map((j, i) => (j <= tCur ? `Jour ${j} : bactéries ${puissance(L[i].B)}, champignons ${puissance(L[i].F)} UFC par gramme` : '')).filter(Boolean).join(' ; ')}`}>
        <rect x="6" y="6" width="508" height="198" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
        {M.JOURS.map((j, i) => { const vu = j <= tCur + 1e-9; return <g key={j}>
          <Tx x={xs[i]} y={30} s={14 * f} c={INK}>{`J${j}`}</Tx>
          <Boite cx={xs[i]} cy={84} r={r} LB={L[i].B} LF={L[i].F} visible={vu} etroit={etroit}/>
          {vu ? <><Tx x={xs[i]} y={144} s={11.5 * f} c={COL_B}>{puissance(L[i].B)}</Tx><Tx x={xs[i]} y={162} s={11.5 * f} c={COL_F}>{puissance(L[i].F)}</Tx></>
            : <Tx x={xs[i]} y={150} s={11.5 * f} c={GRIS} w={600}>à venir</Tx>}
        </g>; })}
        <circle cx="22" cy="186" r="4" fill="#fde68a" stroke={COL_B}/><Tx x={32} y={190} a="start" s={12 * f} c={COL_B}>bactéries (UFC/g)</Tx>
        <circle cx="230" cy="186" r="5" fill="#a3a3a3" stroke="#3f6212"/><Tx x={240} y={190} a="start" s={12 * f} c={COL_F}>champignons (UFC/g)</Tx>
      </svg>
    </div>);
}

// log N en fonction du temps (jours) ; series : [{ pts:[{j,L}], c, nom, pointille }] ; criteres : afficher les seuils
export function GrapheLog({ series, tCur = null, criteres = true, etroit = false, carte = false, titre }) {
  const W = carte ? 300 : 520, H = carte ? 190 : 250, x0 = carte ? 34 : 50, x1 = W - 14, y0 = H - (carte ? 30 : 40), y1 = carte ? 20 : 24, s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const gx = j => x0 + (x1 - x0) * j / 28, gy = L => y0 - (y0 - y1) * (L - 0) / 8;
  const seuil = (j, L, c, lbl) => <g key={`${lbl}${j}`}><line x1={gx(j) - 9} x2={gx(j) + 9} y1={gy(L)} y2={gy(L)} stroke={c} strokeWidth="3"/><line x1={gx(j)} x2={gx(j)} y1={gy(L)} y2={gy(L) + 10} stroke={c} strokeWidth="2"/>
    {!carte && <Tx x={gx(j) + 11} y={gy(L) + 4} a="start" s={s * 0.85} c={c} w={600}>{lbl}</Tx>}</g>;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit && !carte ? `0 -26 ${W} ${H + 26}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label="Logarithme décimal du nombre de germes par gramme en fonction du temps, en jours, avec les seuils du challenge test">
        {[0, 2, 4, 6, 8].map(L => <g key={L}>{!carte && <line x1={x0} x2={x1} y1={gy(L)} y2={gy(L)} stroke="#eef2f7"/>}<Tx x={x0 - 6} y={gy(L) + 4.5} a="end" s={s} w={600} c={GRIS}>{L}</Tx></g>)}
        {M.JOURS.map(j => <Tx key={j} x={gx(j)} y={y0 + 17} s={s} w={600} c={GRIS}>{j}</Tx>)}
        <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={x0 + 4} y={y1 - 10} a="start" s={s} w={600} c={GRIS}>log₁₀ N (N en UFC/g)</Tx><Tx x={x1} y={H - 4} a="end" s={s} w={600} c={GRIS}>jours</Tx>
        <line x1={x0} x2={x1} y1={gy(1)} y2={gy(1)} stroke="#94a3b8" strokeDasharray="3 4"/>{!carte && <Tx x={x1} y={gy(1) - 5} a="end" s={s * 0.8} c={GRIS} w={600}>limite de détection</Tx>}
        {criteres && [seuil(2, 4, COL_B, 'bactéries'), seuil(7, 3, COL_B, 'bactéries'), seuil(14, 4, COL_F, 'champignons')]}
        {series.map((se, i) => se.pts.length > 1 && <path key={i} d={se.pts.map((p, k) => `${k ? 'L' : 'M'} ${gx(p.j).toFixed(1)} ${gy(p.L).toFixed(1)}`).join(' ')} fill="none" stroke={se.c} strokeWidth="3" strokeDasharray={se.pointille ? '6 4' : undefined}/>)}
        {series.map((se, i) => se.nom && se.pts.length > 1 && <Tx key={`n${i}`} x={gx(se.pts[se.pts.length - 1].j) - 4} y={gy(se.pts[se.pts.length - 1].L) - 8} a="end" s={s} c={se.c}>{se.nom}</Tx>)}
        {tCur != null && <line x1={gx(tCur)} x2={gx(tCur)} y1={y1} y2={y0} stroke={ORANGE} strokeWidth="1.4" strokeDasharray="4 3"/>}
      </svg>
    </div>);
}

// diagramme de prédominance d’un acide conservateur
export function Predominance({ pKa, pH, nom = 'acide sorbique', etroit = false, carte = false }) {
  const W = carte ? 300 : 480, H = carte ? 120 : 130, x0 = 20, x1 = W - 20, s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const gx = p => x0 + (x1 - x0) * (p - 2) / 8;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label={`Diagramme de prédominance de l’${nom} : forme acide AH active pour pH inférieur à ${M.nbf(pKa, 2)}, forme basique A⁻ inactive au-dessus${pH != null ? ` ; pH du produit ${M.nbf(pH, 1)}` : ''}`}>
      <rect x={x0} y="44" width={gx(pKa) - x0} height="30" fill="#bbf7d0" stroke={VERT}/><rect x={gx(pKa)} y="44" width={x1 - gx(pKa)} height="30" fill="#f1f5f9" stroke="#94a3b8"/>
      <Tx x={(x0 + gx(pKa)) / 2} y={64} s={s} c={VERT}>AH : active</Tx><Tx x={(gx(pKa) + x1) / 2} y={64} s={s} c={GRIS}>A⁻ : inactive</Tx>
      {[2, 4, 6, 8, 10].map(p => <g key={p}><line x1={gx(p)} x2={gx(p)} y1="74" y2="80" stroke={GRIS}/><Tx x={gx(p)} y={94} s={s * 0.9} c={GRIS} w={600}>{p}</Tx></g>)}
      <Tx x={x1} y={112} a="end" s={s * 0.9} c={GRIS} w={600}>pH</Tx>
      <Tx x={gx(pKa)} y={36} s={s * 0.9} c={INK}>{`pKa = ${M.nbf(pKa, 2)}`}</Tx>
      {pH != null && <g><Fl x1={gx(pH)} y1={122} x2={gx(pH)} y2={80} c={ORANGE} w={2.6}/><Tx x={gx(pH) + (pH > 8 ? -8 : 8)} y={118} a={pH > 8 ? 'end' : 'start'} s={s * 0.95} c={ORANGE}>{`pH du produit : ${M.nbf(pH, 1)}`}</Tx></g>}
      <Tx x={x0} y={18} a="start" s={s * 0.9} c={INK}>{nom}</Tx>
    </svg>);
}

// vieillissement : deux flacons d’huile (étagère 25 °C, étuve 45 °C)
const couleurHuile = ip => { const u = Math.max(0, Math.min(1, (ip - 1) / 14)); const a = [250, 224, 120], b = [161, 98, 7]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',')})`; };
export function Flacons({ ipNat, ipAcc, sem, transparent = false, etroit = false }) {
  const f = etroit ? 1.25 : 1;
  const flacon = (x, ip, titre, sous, chaud) => <g>
    <Tx x={x + 60} y={24} s={13.5 * f} c={chaud ? ROUGE : BLEU}>{titre}</Tx><Tx x={x + 60} y={42} s={11.5 * f} c={GRIS} w={600}>{sous}</Tx>
    <rect x={x} y="52" width="120" height="170" rx="10" fill={chaud ? '#fee2e2' : '#e0f2fe'} opacity=".5" stroke={chaud ? '#fca5a5' : '#bae6fd'}/>
    <rect x={x + 44} y="74" width="32" height="18" rx="3" fill={transparent ? '#e2e8f0' : '#78350f'}/>
    <path d={`M ${x + 40} 92 L ${x + 80} 92 L ${x + 84} 110 Q ${x + 98} 118 ${x + 98} 136 L ${x + 98} 200 Q ${x + 98} 208 ${x + 90} 208 L ${x + 30} 208 Q ${x + 22} 208 ${x + 22} 200 L ${x + 22} 136 Q ${x + 22} 118 ${x + 36} 110 Z`} fill={transparent ? '#f8fafc' : '#92400e'} opacity={transparent ? 0.7 : 0.9} stroke={VERRE} strokeWidth="1.4"/>
    {transparent && <rect x={x + 25} y="138" width="70" height="67" rx="6" fill={couleurHuile(ip)}/>}
    {!transparent && <Tx x={x + 60} y={176} s={11 * f} c="#fff7ed" h={false}>{'flacon opaque'}</Tx>}
    {ip >= M.IP_LIMITE && [0, 1, 2].map(i => <path key={i} d={`M ${x + 90 + 9 * i} 112 q 5 -7 0 -12 q -5 -7 0 -12`} fill="none" stroke="#a16207" strokeWidth="2" opacity=".8"/>)}
    <Tx x={x + 60} y={240} s={12.5 * f} c={ip >= M.IP_LIMITE ? ROUGE : INK}>{ip > 20 ? 'IP > 20 meq/kg' : `IP ≈ ${M.nbf(ip, 1)} meq/kg`}</Tx>
    {ip >= M.IP_LIMITE && <Tx x={x + 60} y={258} s={12 * f} c={ROUGE}>odeur de rance</Tx>}
  </g>;
  return (
    <svg viewBox="0 0 420 270" style={{ ...cadre, maxWidth: 440 }} role="img" aria-label={`Huile après ${Math.round(sem)} semaines : sur l’étagère à 25 °C, indice de peroxyde ${M.nbf(ipNat, 1)} ; à l’étuve à 45 °C, ${M.nbf(ipAcc, 1)} meq O₂ par kg${transparent ? ' ; flacons transparents' : ''}`}>
      {flacon(30, ipNat, 'étagère, 25 °C', transparent ? 'à la lumière' : 'flacon opaque', false)}
      {flacon(270, ipAcc, 'étuve, 45 °C', 'dans le noir', true)}
      {transparent && <g><circle cx="190" cy="70" r="12" fill="#fde68a" stroke="#f59e0b"/><Fl x1={180} y1={80} x2={150} y2={120} c="#f59e0b" w={2} t={7}/><Tx x={210} y={100} a="middle" s={11 * f} c="#b45309">lumière</Tx></g>}
      <Tx x={210} y={262} s={11.5 * f} c={GRIS} w={600}>{`${Math.round(sem)} semaines`}</Tx>
    </svg>);
}
export function GrapheIP({ fNat, fAcc, sem, tMax = 60, etroit = false }) {
  const W = 520, H = 240, x0 = 50, x1 = W - 14, y0 = H - 40, y1 = 24, s = 13 * (etroit ? 1.3 : 1), ymax = 25;
  const gx = t => x0 + (x1 - x0) * t / tMax, gy = v => y0 - (y0 - y1) * Math.min(v, ymax) / ymax;
  const tr = (fn, t) => Array.from({ length: 61 }, (_, i) => { const tt = Math.min(t, tMax * i / 60); return `${i ? 'L' : 'M'} ${gx(tt).toFixed(1)} ${gy(fn(tt)).toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox={etroit ? `0 -24 ${W} ${H + 24}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: 500 }} role="img" aria-label="Indice de peroxyde en fonction du temps : étagère à 25 °C et étuve à 45 °C, limite de 10 meq par kilogramme">
      {[0, 5, 10, 15, 20, 25].map(v => <g key={v}><line x1={x0} x2={x1} y1={gy(v)} y2={gy(v)} stroke="#eef2f7"/><Tx x={x0 - 6} y={gy(v) + 4.5} a="end" s={s} w={600} c={GRIS}>{v}</Tx></g>)}
      {[0, 10, 20, 30, 40, 50, 60].filter(t => t <= tMax).map(t => <Tx key={t} x={gx(t)} y={y0 + 17} s={s} w={600} c={GRIS}>{t}</Tx>)}
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
      <Tx x={x0 + 4} y={y1 - 10} a="start" s={s} w={600} c={GRIS}>IP (meq O₂/kg)</Tx><Tx x={x1} y={H - 4} a="end" s={s} w={600} c={GRIS}>semaines</Tx>
      <line x1={x0} x2={x1} y1={gy(M.IP_LIMITE)} y2={gy(M.IP_LIMITE)} stroke={ROUGE} strokeWidth="1.6" strokeDasharray="6 4"/><Tx x={x1 - 2} y={gy(M.IP_LIMITE) - 6} a="end" s={s * 0.9} c={ROUGE} w={600}>limite : produit rance</Tx>
      <path d={tr(fNat, sem)} fill="none" stroke={BLEU} strokeWidth="3"/><path d={tr(fAcc, sem)} fill="none" stroke={ROUGE} strokeWidth="3"/>
      <Tx x={x0 + 8} y={gy(2.2)} a="start" s={s * 0.9} c={BLEU}>étagère 25 °C</Tx>
      <Tx x={gx(Math.min(sem, 12)) + 6} y={gy(Math.min(fAcc(Math.min(sem, 12)), 18)) - 4} a="start" s={s * 0.9} c={ROUGE}>étuve 45 °C</Tx>
    </svg>);
}

// ---------- cartes ----------
export function SvgFacteurs() {
  const c = [['pH', 'bactéries freinées sous 4,5'], ['eau disponible', 'aw basse : sucre, sel'], ['température', 'entre 20 et 45 °C : danger'], ['nutriments', 'sucres, protéines, huiles']];
  return (<svg viewBox="0 0 300 176" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label={`Facteurs de prolifération des micro-organismes : ${c.map(([a, b]) => `${a}, ${b}`).join(' ; ')}`}>
    {c.map(([t, d], i) => { const x = 8 + (i % 2) * 146, y = 8 + Math.floor(i / 2) * 84; return <g key={t}><rect x={x} y={y} width="138" height="76" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      <Tx x={x + 69} y={y + 28} s={13} c={BLEU}>{t}</Tx><Tx x={x + 69} y={y + 52} s={10.4} c={GRIS} w={600}>{d}</Tx></g>; })}
  </svg>);
}
export function SvgActions() {
  const gx = j => 34 + j * 8.6, gy = L => 150 - L * 15;
  const c = (f, col, lbl, y) => <g><path d={Array.from({ length: 29 }, (_, j) => `${j ? 'L' : 'M'} ${gx(j)} ${gy(f(j))}`).join(' ')} fill="none" stroke={col} strokeWidth="3"/><Tx x={gx(28) + 2} y={y} a="end" s={12} c={col}>{lbl}</Tx></g>;
  return (<svg viewBox="0 0 300 176" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Sans conservateur, les germes se multiplient ; un conservateur bactériostatique ou fongistatique les empêche de se multiplier, le nombre reste constant ; un bactéricide ou fongicide les tue, le nombre diminue">
    <line x1="34" x2="276" y1="150" y2="150" stroke={GRIS} strokeWidth="1.4"/><line x1="34" x2="34" y1="150" y2="18" stroke={GRIS} strokeWidth="1.4"/>
    <Tx x={38} y={16} a="start" s={11.5} c={GRIS} w={600}>log N</Tx><Tx x={276} y={168} a="end" s={11.5} c={GRIS} w={600}>temps</Tx>
    {c(j => Math.min(8, 6 + 0.25 * j), ROUGE, 'sans conservateur', 26)}{c(() => 6, ORANGE, '…statique : bloque', 80)}{c(j => Math.max(1, 6 - 0.4 * j), VERT, '…cide : tue', 126)}
  </svg>);
}
export function SvgChallenge() {
  return (<div><GrapheLog carte series={[{ pts: [{ j: 0, L: 6 }, { j: 2, L: 3.6 }, { j: 7, L: 1 }, { j: 28, L: 1 }], c: COL_B }, { pts: [{ j: 0, L: 6 }, { j: 14, L: 3 }, { j: 28, L: 1.5 }], c: COL_F }]}/>
    <div style={{ fontSize: 12.5, color: KIT.txt2, textAlign: 'center', marginTop: 4 }}><span style={{ color: COL_B, fontWeight: 700 }}>bactéries</span> : −2 log à J2, −3 log à J7 ; <span style={{ color: COL_F, fontWeight: 700 }}>champignons</span> : −2 log à J14</div></div>);
}
export function SvgDenombrement({ n = 47, k = 3 }) {
  return (<svg viewBox="0 0 300 168" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label={`Dénombrement : 1 g de produit dans 9 mL de diluant (10⁻¹), puis dilutions de 10 en 10 jusqu’à 10⁻${k} ; 0,1 mL étalé sur une boîte ; ${n} colonies comptées`}>
    {[1, 2, 3].map(i => { const x = 18 + (i - 1) * 62; return <g key={i}><rect x={x} y="40" width="26" height="70" rx="6" fill="#e0f2fe" stroke={VERRE}/><rect x={x + 2} y={70 - 6 * i} width="22" height={38 + 6 * i} rx="5" fill="#fde68a" opacity={0.9 - 0.2 * i}/>
      <Tx x={x + 13} y={128} s={12} c={INK}>{`10⁻${['', '¹', '²', '³'][i]}`}</Tx>{i < 3 && <Fl x1={x + 30} y1={56} x2={x + 56} y2={56} c={BLEU} w={1.8} t={6}/>}</g>; })}
    <Tx x={80} y={24} s={11.5} c={BLEU}>dilutions de 10 en 10</Tx>
    <Fl x1={170} y1={74} x2={196} y2={74} c={BLEU} w={1.8} t={6}/><Tx x={180} y={96} s={10.5} c={BLEU} w={600}>0,1 mL</Tx>
    <circle cx="246" cy="76" r="44" fill="#fef9c3" stroke={VERRE} strokeWidth="1.4"/>
    {Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * rnd0(i + 3), d = 38 * Math.sqrt(rnd0(i + 9)); return <circle key={i} cx={246 + d * Math.cos(a)} cy={76 + d * Math.sin(a)} r="2.2" fill="#fde68a" stroke={COL_B}/>; })}
    <Tx x={246} y={140} s={12} c={COL_B}>{`${n} colonies`}</Tx>
    <Tx x={150} y={160} s={11} c={GRIS} w={600}>on compte une boîte qui a entre 30 et 300 colonies</Tx>
  </svg>);
}
// trois boîtes de Petri étalées avec trois dilutions (étape « Dénombrer les germes ») : tapis de colonies, 47 colonies, 4 colonies
export function TroisBoites({ cas = [['10⁻²', 'tapis'], ['10⁻³', 47], ['10⁻⁴', 4]] }) {
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Trois boîtes de gélose étalées avec 0,1 mL de trois dilutions : dilution 10⁻², un tapis de colonies qui se touchent ; dilution 10⁻³, 47 colonies séparées ; dilution 10⁻⁴, 4 colonies">
    {cas.map(([dil, n], b) => { const cx = 52 + 98 * b, cy = 62, nn = n === 'tapis' ? 260 : n;
      return <g key={dil}><circle cx={cx} cy={cy} r="40" fill="#fef9c3" stroke={VERRE} strokeWidth="1.4"/>
        {Array.from({ length: nn }, (_, i) => { const a = 2 * Math.PI * rnd0(i + 3 + 40 * b), d = 36 * Math.sqrt(rnd0(i + 9 + 40 * b)); return <circle key={i} cx={cx + d * Math.cos(a)} cy={cy + d * Math.sin(a)} r={n === 'tapis' ? 3.4 : 2.2} fill="#fde68a" stroke={COL_B}/>; })}
        <Tx x={cx} y={124} s={12.5} c={INK}>{`dilution ${dil}`}</Tx><Tx x={cx} y={141} s={11.5} c={COL_B}>{n === 'tapis' ? 'colonies jointives' : `${n} colonies`}</Tx></g>; })}
  </svg>);
}
export function SvgAntiox() {
  return (<svg viewBox="0 0 300 170" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Antioxydants : un antioxydant phénolique comme la vitamine E cède un atome H au radical ROO• et forme un radical stable qui arrête la chaîne ; la vitamine C régénère la vitamine E ; un chélatant comme l’EDTA piège les ions métalliques qui catalysent l’oxydation">
    <Tx x={150} y={20} s={12.5} c={INK}>ROO• + AH → ROOH + A•</Tx>
    <Tx x={150} y={40} s={11} c={GRIS} w={600}>A• stable : la chaîne s’arrête</Tx>
    <rect x="16" y="54" width="122" height="54" rx="8" fill="#f0fdf4" stroke={VERT}/><Tx x={77} y={76} s={12} c={VERT}>vitamine E, BHT</Tx><Tx x={77} y={96} s={10.5} c={GRIS} w={600}>capteurs de radicaux</Tx>
    <rect x="162" y="54" width="122" height="54" rx="8" fill="#eff6ff" stroke={BLEU}/><Tx x={223} y={76} s={12} c={BLEU}>EDTA, citrique</Tx><Tx x={223} y={96} s={10.5} c={GRIS} w={600}>piègent Fe²⁺, Cu²⁺</Tx>
    <path d="M 60 118 C 60 150, 100 150, 100 118" fill="none" stroke={ORANGE} strokeWidth="2"/><polygon points="96,122 100,112 104,122" fill={ORANGE}/>
    <Tx x={108} y={140} a="start" s={11} c={ORANGE}>vitamine C : régénère la vitamine E</Tx>
    <Tx x={150} y={162} s={10.5} c={GRIS} w={600}>à ajouter avant que l’oxydation commence</Tx>
  </svg>);
}
export function SvgCorrelation() {
  return (<svg viewBox="0 0 300 166" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Vieillissement naturel et accéléré : le même état est atteint en 48 semaines à 25 °C et en 6 semaines à 45 °C ; facteur d’accélération 8. La corrélation est bonne si les formules sont classées dans le même ordre par les deux méthodes.">
    <line x1="20" x2="280" y1="46" y2="46" stroke={BLEU} strokeWidth="6" strokeLinecap="round"/><Tx x={20} y={30} a="start" s={12} c={BLEU}>naturel (25 °C) : t(nat)</Tx>
    <line x1="20" x2="52" y1="92" y2="92" stroke={ROUGE} strokeWidth="6" strokeLinecap="round"/><Tx x={20} y={76} a="start" s={12} c={ROUGE}>accéléré (45 °C) : t(acc)</Tx>
    <Tx x={170} y={98} a="middle" s={12.5} c={INK}>même défaut atteint</Tx>
    <FormuleSvg x={150} y={126} s={14} w={700} parts={['AF = ', { h: 't(nat)', b: 't(acc)' }]}/>
    <Tx x={150} y={156} s={11} c={GRIS} w={600}>corrélation : même classement des formules</Tx>
  </svg>);
}
export function SvgExpertise() {
  const b = (x, y, t, c) => <g><rect x={x} y={y} width="128" height="34" rx="8" fill="#f8fafc" stroke={c}/><Tx x={x + 64} y={y + 22} s={11.5} c={c}>{t}</Tx></g>;
  return (<svg viewBox="0 0 300 168" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Démarche d’expertise : réclamation ; on analyse le lot témoin conservé au laboratoire ; s’il présente le défaut, le problème vient de la formule ou de la fabrication ; s’il est sain, on cherche du côté des conditions d’utilisation">
    {b(86, 6, 'réclamation client', INK)}<Fl x1={150} y1={42} x2={150} y2={58} c={GRIS} w={1.8} t={6}/>
    {b(86, 60, 'lot témoin du labo ?', BLEU)}
    <Fl x1={110} y1={96} x2={70} y2={118} c={GRIS} w={1.8} t={6}/><Fl x1={190} y1={96} x2={230} y2={118} c={GRIS} w={1.8} t={6}/>
    {b(8, 120, 'défaut : la formule', ROUGE)}{b(164, 120, 'sain : l’utilisation', VERT)}
    <Tx x={150} y={112} s={10.5} c={GRIS} w={600}>même défaut ?</Tx>
  </svg>);
}
