// Scènes de la simulation 457 « Préparer une solution au laboratoire » :
//  • VerrerieInEx : fiole jaugée (In) et pipette jaugée (Ex) avec leurs inscriptions ;
//  • AtelierDilution : flacon de solution mère, pipette, fiole jaugée ; protocole en 5 temps (prélever, vider, compléter, ajuster, homogénéiser) ;
//  • Etagere : cinq flacons de solutions au cours du stockage (titre restant, dépôt de MnO₂, bulles d’O₂, couleur de la Javel) ;
//  • Titrateur : titrateur automatique (burette à piston, tube, bécher, électrode), bulle d’air éventuelle ; schémas des cartes « À retenir ».
import { KIT } from "../commun";
import * as M from "./psolModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const carteSvg = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '4px auto' };
const nb = M.nbf;
const Titre = ({ titre }) => titre ? <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 8px' }}>{titre}</div> : null;

// fiole jaugée centrée en (cx, base) ; niveau 0 à 1.08 (1 = trait) ; couleur et opacité du liquide
function Fiole({ cx, base, h = 170, niveau = 0, couleur = BLEU, op = 0.5, uniforme = true, bouchon = false }) {
  const rB = h * 0.3, yCol = base - 2 * rB + 6, yTrait = base - h * 0.78, yHaut = base - h;
  const yLiq = niveau <= 0 ? base : niveau < 0.62 ? base - niveau / 0.62 * (2 * rB - 10) : yCol - (niveau - 0.62) / 0.38 * (yCol - yTrait);
  const id = `psol-fio-${cx}`;
  return (<g>
    <defs><clipPath id={id}><path d={`M ${cx - 9} ${yHaut} V ${yCol} C ${cx - 9} ${yCol + 8}, ${cx - rB} ${base - 2 * rB + 20}, ${cx - rB} ${base - rB} A ${rB} ${rB * 0.9} 0 0 0 ${cx + rB} ${base - rB} C ${cx + rB} ${base - 2 * rB + 20}, ${cx + 9} ${yCol + 8}, ${cx + 9} ${yCol} V ${yHaut} Z`}/></clipPath>
      <linearGradient id={`${id}-g`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={couleur} stopOpacity={uniforme ? op : op * 0.35}/><stop offset="1" stopColor={couleur} stopOpacity={op}/></linearGradient></defs>
    {niveau > 0 && <rect x={cx - rB - 2} y={yLiq} width={2 * rB + 4} height={base - yLiq + 2} fill={`url(#${id}-g)`} clipPath={`url(#${id})`} style={{ transition: 'y .8s ease, height .8s ease' }}/>}
    <path d={`M ${cx - 9} ${yHaut} V ${yCol} C ${cx - 9} ${yCol + 8}, ${cx - rB} ${base - 2 * rB + 20}, ${cx - rB} ${base - rB} A ${rB} ${rB * 0.9} 0 0 0 ${cx + rB} ${base - rB} C ${cx + rB} ${base - 2 * rB + 20}, ${cx + 9} ${yCol + 8}, ${cx + 9} ${yCol} V ${yHaut}`} fill="none" stroke={VERRE} strokeWidth="2.2"/>
    <line x1={cx - 12} x2={cx + 12} y1={yTrait} y2={yTrait} stroke={INK} strokeWidth="1.8"/>
    {bouchon && <rect x={cx - 11} y={yHaut - 12} width="22" height="14" rx="3" fill="#94a3b8"/>}
  </g>);
}
// pipette jaugée : pointe en (x, yb) ; remplissage 0 à 1
function Pipette({ x, yb, rempli = 0, couleur = BLEU, op = 0.5, L = 190 }) {
  const yR1 = yb - 40, yR2 = yb - 95, yT = yb - L, yTrait = yb - 140;
  const yLiq = rempli >= 1 ? yTrait : rempli <= 0 ? yb : yb - rempli * (yb - yTrait);
  return (<g>
    <path d={`M ${x - 3} ${yb} L ${x - 3} ${yR1} L ${x - 10} ${yR1 - 10} L ${x - 10} ${yR2 + 10} L ${x - 3} ${yR2} L ${x - 3} ${yT} M ${x + 3} ${yb} L ${x + 3} ${yR1} L ${x + 10} ${yR1 - 10} L ${x + 10} ${yR2 + 10} L ${x + 3} ${yR2} L ${x + 3} ${yT}`} fill="none" stroke={VERRE} strokeWidth="1.8"/>
    {rempli > 0 && <path d={`M ${x - 2} ${yb} L ${x - 2} ${Math.max(yLiq, yR1)} ${yLiq < yR1 ? `L ${x - 9} ${Math.max(yLiq, yR1 - 10)} L ${x - 9} ${Math.max(yLiq, yR2 + 10)} L ${x - 2} ${Math.max(yLiq, yR2)} L ${x - 2} ${yLiq} L ${x + 2} ${yLiq} L ${x + 2} ${Math.max(yLiq, yR2)} L ${x + 9} ${Math.max(yLiq, yR2 + 10)} L ${x + 9} ${Math.max(yLiq, yR1 - 10)} L ${x + 2} ${Math.max(yLiq, yR1)}` : `L ${x + 2} ${Math.max(yLiq, yR1)}`} L ${x + 2} ${yb} Z`} fill={couleur} opacity={op}/>}
    <line x1={x - 7} x2={x + 7} y1={yTrait} y2={yTrait} stroke={INK} strokeWidth="1.8"/>
    <ellipse cx={x} cy={yT - 10} rx="7" ry="11" fill="#cbd5e1" stroke="#94a3b8"/>
  </g>);
}

// ---------- verrerie In / Ex ----------
export function VerrerieInEx({ etroit = false, titre }) {
  const f = etroit ? 1.25 : 1;
  return (<div><Titre titre={titre}/>
    <svg viewBox="0 0 520 300" style={{ ...cadre, maxWidth: 520 }} role="img" aria-label="Une fiole jaugée de 100 mL marquée In et une pipette jaugée de 10 mL marquée Ex, avec leur classe, leur tolérance et la température de référence">
      <Fiole cx={110} base={270} h={210} niveau={1} op={0.35}/>
      <rect x={190} y={170} width="112" height="66" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
      <Tx x={246} y={190} s={13 * f}>100 mL  In</Tx><Tx x={246} y={208} s={12 * f} c={GRIS} w={600}>20 °C  ± 0,10 mL</Tx><Tx x={246} y={226} s={12 * f} c={GRIS} w={600}>classe A</Tx>
      <Tx x={110} y={24} s={13.5 * f} c={BLEU}>fiole jaugée</Tx>
      <Pipette x={390} yb={276} rempli={0} L={220}/>
      <rect x={410} y={150} width="102" height="66" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
      <Tx x={461} y={170} s={13 * f}>10 mL  Ex</Tx><Tx x={461} y={188} s={12 * f} c={GRIS} w={600}>20 °C ± 0,02</Tx><Tx x={461} y={206} s={12 * f} c={GRIS} w={600}>classe A</Tx>
      <Tx x={390} y={24} s={13.5 * f} c={BLEU}>pipette jaugée</Tx>
      
    </svg></div>);
}

// ---------- atelier de dilution ----------
export function AtelierDilution({ temps = 0, Vp = 10, Vf = 100, ratio = 1, ratioMere = 1, etroit = false, titre, libMere = 'solution mère' }) {
  const f = etroit ? 1.25 : 1, col = '#1d4ed8';
  const opM = 0.12 + 0.6 * Math.min(1, ratioMere), opF = 0.08 + 0.6 * Math.min(1, ratio);
  const xP = temps === 1 ? 112 : temps === 2 ? 360 : 232, ybP = temps === 1 ? 236 : temps === 2 ? 136 : 298;
  const rempli = temps === 1 ? 1 : temps === 2 ? 0.05 : 0;
  const niveau = temps < 2 ? 0 : temps === 2 ? 0.12 : temps === 3 ? 0.66 : 1;
  const opFiole = temps === 2 ? opM : temps === 3 ? Math.min(opM, opF * 1.6) : opF;
  return (<div><Titre titre={titre}/>
    <svg viewBox="0 -46 520 376" style={{ ...cadre, maxWidth: 520, userSelect: 'none' }} role="img" aria-label={`Dilution : pipette jaugée de ${Vp} mL, fiole jaugée de ${Vf} mL ; temps ${temps} sur 5 : ${M.TEMPS[Math.max(0, temps - 1)] || 'avant de commencer'}`}>
      <rect x="0" y="300" width="520" height="30" fill="#f1f5f9"/>
      {/* flacon de solution mère */}
      <rect x="62" y="196" width="100" height="104" rx="10" fill="#fff" stroke={VERRE} strokeWidth="2"/>
      <rect x="64" y="216" width="96" height="82" rx="8" fill={col} opacity={opM}/>
      <rect x="88" y="180" width="48" height="18" rx="3" fill="#e2e8f0" stroke={VERRE}/>
      <Tx x={112} y={322} s={12.5 * f} c={GRIS} w={600}>{libMere}</Tx>
      {/* pipette */}
      <g style={{ transform: `translate(${xP - 112}px, ${ybP - 236}px)`, transition: 'transform .9s ease' }}><Pipette x={112} yb={236} rempli={rempli} couleur={col} op={opM} L={170}/></g>
      {/* fiole */}
      <g style={temps >= 5 ? { transformOrigin: '380px 230px', animation: 'psolRet 1.6s ease-in-out 2' } : undefined}>
        <Fiole cx={380} base={298} h={190} niveau={niveau} couleur={col} op={opFiole} uniforme={temps !== 3 && temps !== 2} bouchon={temps >= 5}/>
      </g>
      <Tx x={380} y={322} s={12.5 * f} c={GRIS} w={600}>{`fiole jaugée ${Vf} mL`}</Tx>
      {/* pissette */}
      {(temps === 3 || temps === 4) && <g><path d="M 478 200 q -6 -40 18 -46 l 10 0 l 0 46 z" fill="#e0f2fe" stroke={VERRE}/><path d="M 482 160 Q 450 110 398 100" fill="none" stroke={VERRE} strokeWidth="2"/><Tx x={488} y={226} s={12 * f} c={GRIS} w={600}>eau</Tx></g>}
      {temps === 4 && <g><circle cx="300" cy="60" r="30" fill="#fff" stroke={ORANGE} strokeWidth="2"/><path d="M 278 60 Q 300 68 322 60" fill="none" stroke={col} strokeWidth="3"/><line x1="276" x2="324" y1="60" y2="60" stroke={INK} strokeWidth="1.4"/><Tx x={300} y={108} s={11.5 * f} c={ORANGE}>bas du ménisque</Tx><line x1="330" x2="368" y1="66" y2="150" stroke={ORANGE} strokeWidth="1.4" strokeDasharray="4 3"/></g>}
    </svg></div>);
}

// ---------- étagère de conservation ----------
export function Etagere({ mois = 0, bon = false, etroit = false, titre, ids = M.ORDRE_SOL, mesures = null }) {
  const f = etroit ? 1.25 : 1, n = ids.length, pas = 500 / n, x0 = 10 + pas / 2;
  return (<div><Titre titre={titre}/>
    <svg viewBox="0 0 520 300" style={{ ...cadre, maxWidth: 520 }} role="img" aria-label={`Étagère de flacons après ${Math.round(mois)} mois de stockage${bon ? ' dans de bonnes conditions' : ''}`}>
      <rect x="6" y="226" width="508" height="10" rx="3" fill="#a16207"/>
      {ids.map((k, i) => {
        const S = M.SOLUTIONS[k], x = x0 + i * pas, t = mesures ? mesures[k] : M.titreRestant(bon ? S.kB : S.kM, mois), perte = 1 - t;
        const col = k === 'kmno4' ? '#86198f' : k === 'javel' ? `rgba(234,179,8,${Math.max(0.08, 0.5 * t)})` : S.couleur;
        return <g key={k}>
          <rect x={x - 30} y={110} width="60" height="116" rx="8" fill={k === 'kmno4' || (k === 'h2o2' && bon) ? '#78350f22' : '#fff'} stroke={VERRE} strokeWidth="1.8"/>
          <rect x={x - 28} y={128} width="56" height="96" rx="6" fill={col} opacity={k === 'kmno4' ? 0.35 + 0.5 * t : 0.9}/>
          <rect x={x - 14} y={94} width="28" height="18" rx="3" fill="#64748b"/>
          {k === 'kmno4' && perte > 0.01 && <ellipse cx={x} cy={220} rx={Math.min(24, 6 + 300 * perte)} ry={Math.min(5, 1.5 + 40 * perte)} fill="#713f12"/>}
          {k === 'h2o2' && perte > 0.005 && [0, 1, 2, 3, 4].map(j => <circle key={j} className="psol-bulle" cx={x - 14 + 7 * j} cy={200 - 14 * (j % 3)} r={2 + (j % 2)} fill="none" stroke="#60a5fa" strokeWidth="1.2" style={{ animationDelay: `${j * 0.4}s` }}/>)}
          {k === 'naoh' && perte > 0.01 && <rect x={x - 14} y={108} width="28" height={Math.min(6, 2 + 60 * perte)} fill="#f1f5f9" stroke="#cbd5e1"/>}
          <rect x={x - 26} y={150} width="52" height="34" rx="4" fill="#fff" stroke="#cbd5e1"/>
          <Tx x={x} y={166} s={12 * f} c={INK} h={false}>{S.formule}</Tx>
          <Tx x={x} y={180} s={10.5 * f} c={GRIS} w={600} h={false}>{k === 'javel' ? '2,6 %' : k === 'h2o2' ? '3 %' : S.c.replace(' mol/L', '')}</Tx>
          <rect x={x - 26} y={250} width="52" height="10" rx="4" fill="#e2e8f0"/>
          <rect x={x - 26} y={250} width={52 * Math.max(0, Math.min(1, t))} height="10" rx="4" fill={t > 0.97 ? VERT : t > 0.9 ? ORANGE : ROUGE}/>
          <Tx x={x} y={280} s={12.5 * f} c={t > 0.97 ? VERT : t > 0.9 ? ORANGE : ROUGE}>{`${nb(100 * t, 0)} %`}</Tx>
        </g>;
      })}
      <Tx x={260} y={36} s={13 * f} c={INK}>{mesures ? 'titre mesuré, en % du titre affiché' : `après ${nb(mois, 0)} mois : titre restant`}</Tx>
      {!mesures && <Tx x={260} y={58} s={12 * f} c={GRIS} w={600}>{bon ? 'flacons bouchés, bruns, au frais' : 'flacons ouverts souvent, à la lumière, à 25 °C'}</Tx>}
    </svg></div>);
}

// ---------- titrateur automatique ----------
export function Titrateur({ bulle = false, etroit = false, titre, ecran = ['Ajouts : dynamiques', 'Dérive ≤ 0,5 mV/min', 'V max : 20 mL'] }) {
  const f = etroit ? 1.25 : 1;
  return (<div><Titre titre={titre}/>
    <svg viewBox="0 0 520 300" style={{ ...cadre, maxWidth: 520 }} role="img" aria-label={`Titrateur automatique : burette à piston, tube de distribution, bécher agité, électrode${bulle ? ' ; une bulle d’air est visible dans le tube' : ''}`}>
      <rect x="20" y="40" width="190" height="200" rx="12" fill="#e2e8f0" stroke={VERRE}/>
      <rect x="34" y="56" width="162" height="78" rx="6" fill="#1e293b"/>
      {ecran.map((l, i) => <text key={l} x="42" y={80 + 20 * i} fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#ecfccb">{l}</text>)}
      <rect x="60" y="150" width="40" height="76" rx="4" fill="#fff" stroke={VERRE}/><rect x="62" y="170" width="36" height="54" fill="#bae6fd"/><rect x="62" y="160" width="36" height="8" fill="#334155"/>
      <Tx x={80} y={262} s={12 * f} c={GRIS} w={600}>burette à piston</Tx>
      <path d="M 100 160 C 180 160, 260 90, 330 110 L 330 196" fill="none" stroke="#94a3b8" strokeWidth="5"/>
      <path d="M 100 160 C 180 160, 260 90, 330 110 L 330 196" fill="none" stroke="#e0f2fe" strokeWidth="3"/>
      {bulle && <g><ellipse cx="262" cy="104" rx="10" ry="4" fill="#fff" stroke={ROUGE} strokeWidth="1.6"/><circle cx="262" cy="104" r="18" fill="none" stroke={ROUGE} strokeWidth="2"/><Tx x={262} y={76} s={12.5 * f} c={ROUGE}>bulle d’air</Tx></g>}
      <rect x="300" y="190" width="120" height="70" rx="6" fill="#fef9c3" opacity=".8"/><path d="M 296 160 v 96 q 0 8 8 8 h 112 q 8 0 8 -8 v -96" fill="none" stroke={VERRE} strokeWidth="2"/>
      <rect x="380" y="100" width="12" height="130" rx="5" fill="#e2e8f0" stroke={VERRE}/><circle cx="386" cy="234" r="8" fill="#f1f5f9" stroke={VERRE}/>
      <rect x="292" y="268" width="140" height="14" rx="4" fill="#cbd5e1"/><rect x="340" y="250" width="36" height="6" rx="3" fill="#475569"/>
      <Tx x={470} y={120} s={12 * f} c={GRIS} w={600}>électrode</Tx><Tx x={470} y={210} s={12 * f} c={GRIS} w={600}>bécher</Tx>
    </svg></div>);
}

// ---------- schémas des cartes « À retenir » ----------
export function SvgInExCarte() {
  return (<svg viewBox="0 0 300 172" style={carteSvg} role="img" aria-label="Verrerie In : contient le volume indiqué (fiole jaugée) ; verrerie Ex : délivre le volume indiqué (pipette jaugée), la dernière goutte reste dans la pointe">
    <Fiole cx={70} base={136} h={120} niveau={1} op={0.4}/><Tx x={70} y={160} s={13} c={BLEU}>In : contient</Tx>
    <Pipette x={190} yb={136} rempli={0} L={112}/><path d="M 190 138 q -3 6 0 9 q 3 -3 0 -9" fill="#93c5fd"/>
    <Tx x={190} y={164} s={13} c={ORANGE}>Ex : délivre</Tx><Tx x={206} y={128} a="start" s={12} c={GRIS} w={600}>goutte :</Tx><Tx x={206} y={144} a="start" s={12} c={GRIS} w={600}>ne pas souffler</Tx>
  </svg>);
}
export function SvgEtalonCarte() {
  const L = [['pur, stable', VERT], ['non hygroscopique', VERT], ['grande masse molaire', VERT]];
  return (<svg viewBox="0 0 300 150" style={carteSvg} role="img" aria-label="Solution étalon : un étalon primaire pur, stable, non hygroscopique, pesé à la balance analytique et dissous dans une fiole jaugée de classe A">
    <rect x="4" y="24" width="132" height="110" rx="10" fill="#f0fdf4" stroke="#bbf7d0"/><Tx x={70} y={46} s={13} c={VERT}>étalon primaire</Tx>
    {L.map(([t, c], i) => <Tx key={t} x={70} y={72 + 22 * i} s={11} c={c} w={600}>{t}</Tx>)}
    <path d="M 140 80 h 22" stroke={GRIS} strokeWidth="2.4"/><polygon points="166,80 158,75 158,85" fill={GRIS}/>
    <rect x="172" y="96" width="66" height="22" rx="4" fill="#e2e8f0" stroke={VERRE}/><Tx x={205} y={112} s={11.5} c={INK}>0,1 mg</Tx><Tx x={205} y={88} s={12} c={GRIS} w={600}>balance</Tx>
    <Fiole cx={268} base={136} h={100} niveau={1} op={0.3}/><Tx x={268} y={20} s={12} c={GRIS} w={600}>fiole A</Tx>
  </svg>);
}
export function SvgTitreCarte() {
  return (<svg viewBox="0 0 300 150" style={carteSvg} role="img" aria-label="D’une solution commerciale à sa concentration : 1 litre pèse d fois 1 000 grammes ; le titre massique w en donne la part de soluté ; on divise par la masse molaire">
    {[['1 L pèse', 'd × 1 000 g', 50], ['soluté', 'w × m', 150], ['c', 'frac', 250]].map(([a, b, x], i) => <g key={a}>
      <rect x={x - 44} y="40" width="88" height="72" rx="10" fill={i === 2 ? '#fff7ed' : '#eff6ff'} stroke={i === 2 ? ORANGE : '#bfdbfe'}/>
      <Tx x={x} y={64} s={13.5} c={INK}>{a}</Tx>
      {b === 'frac' ? <g><Tx x={x} y={86} s={12} c={INK} w={600}>w × m</Tx><line x1={x - 22} x2={x + 22} y1={92} y2={92} stroke={INK}/><Tx x={x} y={106} s={12} c={INK} w={600}>M</Tx></g> : <Tx x={x} y={92} s={11.5} c={GRIS} w={600}>{b}</Tx>}
      {i < 2 && <g><path d={`M ${x + 45} 76 h 7`} stroke={GRIS} strokeWidth="2.2"/><polygon points={`${x + 56},76 ${x + 50},71 ${x + 50},81`} fill={GRIS}/></g>}</g>)}
    <Tx x={150} y={140} s={12} c={GRIS} w={600}>c en mol/L si m en g et M en g/mol</Tx>
  </svg>);
}
export function SvgConservCarte() {
  const L = [['NaOH', 'CO₂ de l’air'], ['KMnO₄', 'lumière, MnO₂'], ['Javel', 'chaleur, lumière'], ['H₂O₂', 'dégage O₂']];
  return (<svg viewBox="0 0 300 150" style={carteSvg} role="img" aria-label="Solutions de conservation limitée : soude, permanganate, eau de Javel, eau oxygénée ; on les retitre avant usage">
    {L.map(([a, b], i) => <g key={a}><rect x="8" y={10 + 32 * i} width="86" height="26" rx="6" fill="#fef2f2" stroke="#fecaca"/><Tx x={51} y={28 + 32 * i} s={13} c={INK}>{a}</Tx><Tx x={104} y={28 + 32 * i} a="start" s={12.5} c={GRIS} w={600}>{b}</Tx></g>)}
    <Tx x={250} y={70} s={12.5} c={ORANGE}>retitrer</Tx><Tx x={250} y={88} s={12.5} c={ORANGE}>avant usage</Tx>
  </svg>);
}
export function SvgNoticeCarte() {
  const L = ['1 lire la notice', '2 mettre en route', '3 vérifier, ajuster', '4 mesurer', '5 réparer : 1er niveau'];
  return (<svg viewBox="0 0 300 150" style={carteSvg} role="img" aria-label="Notice et procédure : lire la notice, mettre en route, vérifier et ajuster, mesurer ; réparations de premier niveau (purger une bulle, remplir l’électrolyte)">
    {L.map((t, i) => <g key={t}><rect x={20 + (i % 2) * 8} y={8 + 28 * i} width="236" height="22" rx="6" fill={i === 4 ? '#fff7ed' : '#eff6ff'} stroke={i === 4 ? ORANGE : '#bfdbfe'}/><Tx x={36 + (i % 2) * 8} y={24 + 28 * i} a="start" s={12.5} c={INK}>{t}</Tx></g>)}
  </svg>);
}
