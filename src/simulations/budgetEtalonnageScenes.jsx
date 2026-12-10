// Scènes de la simulation « Où se cache mon incertitude ? » (sim 401) : protocole, zone du résultat, barre du budget,
// droite d'étalonnage, groupes virtuels, schémas des cartes « À retenir ».
import * as M from './budgetEtalonnageModele';
import { KIT } from '../commun';

const { COUL, NOMS_COURTS } = M;
const nb = M.nbf, NB = M.NB;
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 4, strokeLinejoin: 'round' };

// ---------- verrerie ----------
function Fiole({ x, y, r = 22, liq = '#fca5a5', etiq }) {
  // (x, y) : bas de la fiole
  const cy = y - r, col = y - 2 * r + 4;
  return (<g>
    <path d={`M ${x - 5} ${col - 34} L ${x - 5} ${col} A ${r} ${r} 0 1 0 ${x + 5} ${col} L ${x + 5} ${col - 34}`} fill="#f8fafc" stroke="#475569" strokeWidth="2"/>
    <path d={`M ${x - r + 3} ${cy + 4} A ${r - 3} ${r - 3} 0 0 0 ${x + r - 3} ${cy + 4} Z`} fill={liq} opacity="0.85"/>
    <circle cx={x} cy={cy} r={r - 3} fill={liq} opacity="0.55"/>
    <rect x={x - 4} y={col - 18} width="8" height="16" fill={liq} opacity="0.55"/>
    <line x1={x - 8} y1={col - 18} x2={x + 8} y2={col - 18} stroke="#0f172a" strokeWidth="1.5"/>
    {etiq && <text x={x} y={y + 18} fontSize="17" textAnchor="middle" fill={KIT.txt} style={halo}>{etiq}</text>}
  </g>);
}
function Pipette({ x, y, etiq }) {
  return (<g>
    <rect x={x - 2.5} y={y - 92} width="5" height="92" rx="2" fill="#f8fafc" stroke="#475569" strokeWidth="1.6"/>
    <ellipse cx={x} cy={y - 50} rx="7" ry="13" fill="#f8fafc" stroke="#475569" strokeWidth="1.6"/>
    <rect x={x - 2} y={y - 40} width="4" height="38" fill="#fca5a5" opacity="0.8"/>
    <ellipse cx={x} cy={y - 50} rx="5" ry="10" fill="#fca5a5" opacity="0.6"/>
    {etiq && <text x={x} y={y + 18} fontSize="17" textAnchor="middle" fill={KIT.txt} style={halo}>{etiq}</text>}
  </g>);
}
function Cuve({ x, y, liq = '#f87171' }) {
  return (<g><rect x={x - 9} y={y - 34} width="18" height="34" rx="2" fill="#f8fafc" stroke="#475569" strokeWidth="1.6"/><rect x={x - 7} y={y - 24} width="14" height="22" fill={liq} opacity="0.75"/></g>);
}
function Spectro({ x, y }) {
  return (<g>
    <rect x={x - 46} y={y - 50} width="92" height="62" rx="10" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/>
    <rect x={x - 34} y={y - 40} width="52" height="22" rx="4" fill="#0f172a"/>
    <text x={x - 8} y={y - 23} fontSize="14" fontWeight="700" textAnchor="middle" fill="#4ade80">A</text>
    <rect x={x + 24} y={y - 40} width="12" height="22" rx="2" fill="#94a3b8"/>
    <text x={x} y={y + 30} fontSize="17" textAnchor="middle" fill={KIT.txt} style={halo}>510 nm</text>
  </g>);
}
const Badge = ({ x, y, c, t, actif = true }) => (!actif ? null :
  <g><rect x={x} y={y} width={t.length * 9.4 + 16} height="26" rx="13" fill={c}/><text x={x + 8} y={y + 19} fontSize="16" fontWeight="700" fill="#fff">{t}</text></g>);
const Fleche = ({ x1, y1, x2, y2 }) => <g><line x1={x1} y1={y1} x2={x2 - 8} y2={y2} stroke="#64748b" strokeWidth="2.2"/><path d={`M ${x2} ${y2} l -9 -5 v 10 z`} fill="#64748b"/></g>;

// Protocole complet ; montre : ids des sources mises en valeur (badges colorés), les autres en pâle
export function SvgProtocole({ montre = ['ech', 'droite', 'mere', 'dil'], p = 1 }) {
  const on = id => montre.includes(id);
  return (
    <svg viewBox="0 0 560 330" width="100%" style={{ maxWidth: 480, display: 'block', margin: '0 auto' }} role="img"
      aria-label="Protocole : le comprimé est dissous dans une fiole de 250 mL, 5 mL sont dilués dans une fiole de 100 mL, puis l’absorbance est mesurée à 510 nm. Les étalons sont préparés à partir d’une solution mère et donnent la droite d’étalonnage.">
      <rect x="2" y="2" width="556" height="326" rx="14" fill="#fff" stroke="#e2e8f0"/>
      <text x="16" y="26" fontSize="17" fontWeight="700" fill={KIT.txt}>L’échantillon</text>
      {/* comprimé */}
      <ellipse cx="46" cy="118" rx="20" ry="11" fill="#f9a8d4" stroke="#be185d" strokeWidth="1.6"/>
      <text x="46" y="146" fontSize="17" textAnchor="middle" fill={KIT.txt} style={halo}>comprimé</text>
      <Fleche x1={70} y1={118} x2={94} y2={118}/>
      <Fiole x={124} y={132} r={24} liq="#fecaca" etiq="250 mL"/>
      <Fleche x1={154} y1={110} x2={184} y2={110}/>
      <Pipette x={200} y={132} etiq="5 mL"/>
      <Fleche x1={212} y1={110} x2={240} y2={110}/>
      <Fiole x={268} y={132} r={20} liq="#fca5a5" etiq="100 mL"/>
      <Fleche x1={294} y1={110} x2={322} y2={110}/>
      <Cuve x={338} y={132}/>
      <Fleche x1={352} y1={112} x2={398} y2={112}/>
      <Spectro x={450} y={140}/>
      <Badge x={96} y={168} c={COUL.dil} t="dilutions" actif={on('dil')}/>
      <Badge x={224} y={168} c={COUL.ech} t={p > 1 ? `${p} préparations` : '1 préparation'} actif={on('ech')}/>
      <line x1="16" y1="204" x2="544" y2="204" stroke="#e2e8f0" strokeWidth="1.5"/>
      <text x="16" y="230" fontSize="17" fontWeight="700" fill={KIT.txt}>Les étalons</text>
      {/* solution mère */}
      <rect x="26" y="252" width="32" height="44" rx="5" fill="#fef3c7" stroke="#475569" strokeWidth="1.8"/><rect x="34" y="242" width="16" height="12" rx="2" fill="#94a3b8"/>
      <text x="42" y="318" fontSize="17" textAnchor="middle" fill={KIT.txt} style={halo}>mère</text>
      <Fleche x1={64} y1={276} x2={92} y2={276}/>
      {[0, 1, 2, 3, 4, 5].map(i => <Cuve key={i} x={106 + i * 22} y={298} liq={`rgba(239,68,68,${0.15 + i * 0.15})`}/>)}
      <text x="161" y="318" fontSize="17" textAnchor="middle" fill={KIT.txt} style={halo}>6 étalons</text>
      <Fleche x1={232} y1={276} x2={262} y2={276}/>
      {/* mini-droite */}
      <g transform="translate(272 236)"><rect width="88" height="66" rx="6" fill="#f8fafc" stroke="#cbd5e1"/><line x1="10" y1="58" x2="80" y2="10" stroke={COUL.droite} strokeWidth="2.5"/>
        {[[16, 52], [27, 46], [38, 37], [52, 29], [66, 20], [77, 12]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r="3" fill={KIT.txt}/>)}</g>
      <Badge x={128} y={214} c={COUL.mere} t="solution mère" actif={on('mere')}/>
      <Badge x={372} y={258} c={COUL.droite} t="droite" actif={on('droite')}/>
      <path d="M 450 196 L 450 214 Q 450 250 372 250" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="5 4"/>
    </svg>);
}

// ---------- zone du résultat ----------
// m, U : résultat ; spec : fourchette (affichée si montreSpec) ; vraie : valeur vraie de la simulation (si fournie)
export function SceneZone({ m, U, montreSpec = false, titre = 'Masse de fer dans le comprimé', ecriture }) {
  const lo = 12.6, hi = 15.0, W = 480, g = 24, d = 24, X = v => g + (v - lo) / (hi - lo) * (W - g - d);
  const e = ecriture || M.ecrire(m, U);
  const dec = e ? M.decision(e.m, e.U) : M.decision(m, U);   // décision sur le résultat écrit (ce que l'élève voit)
  return (
    <svg viewBox="0 0 480 150" width="100%" style={{ maxWidth: 480, display: 'block', margin: '0 auto' }} role="img"
      aria-label={`${titre} : ${e ? e.texte : nb(m, 2)} mg${montreSpec ? `, fourchette ${nb(M.SPEC.min, 1)} à ${nb(M.SPEC.max, 1)} mg` : ''}`}>
      <rect x="1" y="1" width="478" height="148" rx="12" fill="#fff" stroke="#e2e8f0"/>
      <text x="240" y="24" fontSize="18" fontWeight="700" textAnchor="middle" fill={KIT.txt}>{titre}</text>
      {montreSpec && <g>
        <rect x={X(M.SPEC.min)} y="54" width={X(M.SPEC.max) - X(M.SPEC.min)} height="46" fill="#dcfce7" stroke="#16a34a" strokeDasharray="5 4"/>
        <text x={(X(M.SPEC.min) + X(M.SPEC.max)) / 2} y="70" fontSize="15" textAnchor="middle" fill="#15803d" fontWeight="700">fourchette du fabricant</text>
      </g>}
      <line x1={g} y1="104" x2={W - d} y2="104" stroke="#94a3b8" strokeWidth="2"/>
      {[12.6, 13, 13.4, 13.8, 14.2, 14.6, 15].map(v => <g key={v}><line x1={X(v)} y1="100" x2={X(v)} y2="108" stroke="#94a3b8"/><text x={X(v)} y="128" fontSize="17" textAnchor="middle" fill={KIT.txt2}>{nb(v, 1)}</text></g>)}
      <text x={W - d} y="146" fontSize="15" textAnchor="end" fill={KIT.txt2}>mg</text>
      {U > 0 && <rect x={X(Math.max(lo, m - U))} y="74" width={Math.max(2, X(Math.min(hi, m + U)) - X(Math.max(lo, m - U)))} height="22" rx="11" fill="#fed7aa" stroke="#c2410c" strokeWidth="2"/>}
      <circle cx={X(m)} cy="85" r="7" fill="#c2410c"/>
      {montreSpec && <text x="240" y="46" fontSize="16" textAnchor="middle" fontWeight="700" fill={dec === 'conforme' ? '#15803d' : dec === 'nonConforme' ? '#b91c1c' : '#b45309'}>
        {dec === 'conforme' ? 'Toute la zone est dans la fourchette : conforme' : dec === 'nonConforme' ? 'Toute la zone est hors fourchette : non conforme' : 'La zone chevauche une limite : on ne peut pas conclure'}</text>}
    </svg>);
}

// ---------- barre du budget (HTML : lisible sur téléphone) ----------
export function BarreBudget({ B, titre = 'D’où vient ce doute ?' }) {
  const ordre = ['ech', 'droite', 'mere', 'dil'], c = Object.fromEntries(B.comps.map(x => [x.id, x]));
  return (
    <div data-budget="1" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 12px' }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>{titre}</div>
      <div role="img" aria-label={ordre.map(id => `${NOMS_COURTS[id]} ${Math.round(c[id].part * 100)} %`).join(', ')} style={{ display: 'flex', height: 30, borderRadius: 8, overflow: 'hidden', marginBottom: 8 }}>
        {ordre.map(id => <div key={id} style={{ width: `${c[id].part * 100}%`, background: COUL[id], color: '#fff', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'width .35s' }}>{c[id].part >= 0.09 ? `${Math.round(c[id].part * 100)} %` : ''}</div>)}
      </div>
      <div style={{ display: 'grid', gap: 3 }}>
        {ordre.map(id => <div key={id} style={{ fontSize: 14, color: KIT.txt, display: 'flex', gap: 6, alignItems: 'baseline' }}>
          <span aria-hidden="true" style={{ flex: '0 0 auto', width: 12, height: 12, borderRadius: 3, background: COUL[id], transform: 'translateY(1px)' }}/>
          <span>{c[id].nom.replace(/^L[ae’'] ?/i, s => s)} : <strong>{Math.round(c[id].part * 100)}{NB}%</strong></span></div>)}
      </div>
    </div>);
}

// ---------- droite d'étalonnage de la classe ----------
export function GrapheDroite({ lecture = true }) {
  const R = M.REG, W = 480, H = 260, g = 56, d = 18, h = 18, b = 50;
  const X = c => g + c / 4.4 * (W - g - d), Y = A => H - b - A / 0.9 * (H - b - h);
  const c0 = M.c0De(M.A0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: 480, display: 'block', margin: '0 auto' }} role="img"
      aria-label={`Droite d’étalonnage : absorbance en fonction de la concentration en fer, 6 étalons de 0,5 à 4 mg/L${lecture ? `, échantillon A₀ = ${nb(M.A0, 3)}` : ''}`}>
      <rect x="1" y="1" width={W - 2} height={H - 2} rx="12" fill="#fff" stroke="#e2e8f0"/>
      {[0, 1, 2, 3, 4].map(c => <g key={c}><line x1={X(c)} y1={h} x2={X(c)} y2={H - b} stroke="#f1f5f9"/><text x={X(c)} y={H - b + 20} fontSize="14" textAnchor="middle" fill={KIT.txt2}>{c}</text></g>)}
      {[0, 0.2, 0.4, 0.6, 0.8].map(A => <g key={A}><line x1={g} y1={Y(A)} x2={W - d} y2={Y(A)} stroke="#f1f5f9"/><text x={g - 6} y={Y(A) + 5} fontSize="14" textAnchor="end" fill={KIT.txt2}>{nb(A, 1)}</text></g>)}
      <line x1={g} y1={H - b} x2={W - d} y2={H - b} stroke="#475569" strokeWidth="1.5"/><line x1={g} y1={h} x2={g} y2={H - b} stroke="#475569" strokeWidth="1.5"/>
      <text x={(g + W - d) / 2} y={H - 10} fontSize="14.5" fontWeight="700" textAnchor="middle" fill={KIT.txt}>c (mg/L de fer)</text>
      <text x="16" y={(h + H - b) / 2} fontSize="14.5" fontWeight="700" textAnchor="middle" fill={KIT.txt} transform={`rotate(-90 16 ${(h + H - b) / 2})`}>A</text>
      <line x1={X(0)} y1={Y(R.b)} x2={X(4.3)} y2={Y(R.a * 4.3 + R.b)} stroke={COUL.droite} strokeWidth="2.5"/>
      {M.ETALONS.map((c, i) => <circle key={i} cx={X(c)} cy={Y(M.ABS_ETALONS[i])} r="5" fill={KIT.txt}/>)}
      {lecture && <g>
        <line x1={g} y1={Y(M.A0)} x2={X(c0)} y2={Y(M.A0)} stroke={COUL.ech} strokeWidth="2" strokeDasharray="6 4"/>
        <line x1={X(c0)} y1={Y(M.A0)} x2={X(c0)} y2={H - b} stroke={COUL.ech} strokeWidth="2" strokeDasharray="6 4"/>
        <circle cx={X(c0)} cy={Y(M.A0)} r="6" fill={COUL.ech}/>
        <text x={X(c0) - 8} y={Y(M.A0) - 12} fontSize="14.5" fontWeight="700" textAnchor="end" fill={COUL.ech} style={halo}>échantillon : A₀ = {nb(M.A0, 3)}</text>
      </g>}
    </svg>);
}

// ---------- groupes virtuels ----------
export function SceneGroupes({ gs, titre }) {
  const W = 480, n = gs.length, H = 64 + n * 15 + 30, g = 24, d = 24, lo = 12.6, hi = 14.4, X = v => g + (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * (W - g - d);
  const nOk = gs.filter(x => x.couvre).length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: 480, display: 'block', margin: '0 auto' }} role="img"
      aria-label={`${n} groupes : ${nOk} zones sur ${n} contiennent la valeur vraie de ${nb(M.M_VRAIE, 2)} mg`}>
      <rect x="1" y="1" width={W - 2} height={H - 2} rx="12" fill="#fff" stroke="#e2e8f0"/>
      <text x="240" y="24" fontSize="16" fontWeight="700" textAnchor="middle" fill={KIT.txt}>{titre || `${n} groupes refont le dosage`}</text>
      <line x1={X(M.M_VRAIE)} y1="38" x2={X(M.M_VRAIE)} y2={H - 30} stroke="#0f172a" strokeWidth="2" strokeDasharray="6 4"/>
      <text x={X(M.M_VRAIE)} y="52" fontSize="13.5" textAnchor="middle" fill="#0f172a" style={halo}>valeur vraie (connue de la simulation seule)</text>
      {gs.map((x, i) => { const y = 66 + i * 15, c = x.couvre ? '#c2410c' : '#b91c1c';
        return <g key={i}><line x1={X(x.m - x.U)} y1={y} x2={X(x.m + x.U)} y2={y} stroke={x.couvre ? '#fdba74' : '#fca5a5'} strokeWidth="6" strokeLinecap="round"/>
          <circle cx={X(x.m)} cy={y} r="4" fill={c}/>{!x.couvre && <text x={X(x.m + x.U) + 8} y={y + 5} fontSize="13" fill="#b91c1c" fontWeight="700">✗</text>}</g>; })}
      <line x1={g} y1={H - 26} x2={W - d} y2={H - 26} stroke="#94a3b8"/>
      {[12.6, 13, 13.4, 13.8, 14.2].map(v => <text key={v} x={X(v)} y={H - 8} fontSize="13.5" textAnchor="middle" fill={KIT.txt2}>{nb(v, 1)}</text>)}
      <text x={W - d} y={H - 8} fontSize="13" textAnchor="end" fill={KIT.txt2}>mg</text>
    </svg>);
}

// ---------- schémas des cartes « À retenir » (viewBox 300 de large) ----------
const carte = (label, h, enfants) => <svg viewBox={`0 0 300 ${h}`} width="100%" style={{ maxWidth: 320, display: 'block', margin: '4px auto' }} role="img" aria-label={label}>{enfants}</svg>;
export const SvgCarteZone = () => carte('Un résultat de mesure : une valeur et une zone de largeur 2U autour d’elle, qui contient très probablement la valeur vraie', 96, <>
  <line x1="14" y1="58" x2="286" y2="58" stroke="#94a3b8" strokeWidth="2"/>
  <rect x="80" y="46" width="140" height="24" rx="12" fill="#fed7aa" stroke="#c2410c" strokeWidth="2"/><circle cx="150" cy="58" r="6" fill="#c2410c"/>
  <text x="150" y="30" fontSize="15" textAnchor="middle" fontWeight="700" fill={KIT.txt}>m ± U (niveau de confiance ≈ 95 %)</text>
  <text x="80" y="90" fontSize="14" textAnchor="middle" fill={KIT.txt2}>m − U</text><text x="220" y="90" fontSize="14" textAnchor="middle" fill={KIT.txt2}>m + U</text></>);
export const SvgCarteCarres = () => carte('Trois incertitudes 3, 2 et 1 : leur somme vaut 6, mais l’incertitude composée vaut seulement 3,7 car on additionne les carrés', 128, <>
  {[[COUL.ech, 3], [COUL.mere, 2], [COUL.dil, 1]].map(([c, v], i) => <g key={i}><rect x="14" y={12 + i * 26} width={v * 36} height="18" rx="4" fill={c}/><text x={20 + v * 36} y={26 + i * 26} fontSize="14" fill={KIT.txt}>{v}</text></g>)}
  <text x="150" y="26" fontSize="14.5" fill={KIT.txt}>somme : 6</text>
  <text x="150" y="50" fontSize="14.5" fontWeight="700" fill="#c2410c">composée :</text>
  <text x="150" y="70" fontSize="14.5" fontWeight="700" fill="#c2410c">√(9 + 4 + 1) ≈ 3,7</text>
  <text x="150" y="112" fontSize="13.5" textAnchor="middle" fill={KIT.txt2}>la plus grosse source domine le total</text></>);
export const SvgCartePlusGrosse = () => carte('Deux sources 3 et 1. Diviser la petite par deux réduit le total de 4 % ; diviser la grosse par deux le réduit de 43 %', 120, <>
  <text x="52" y="18" fontSize="14" fontWeight="700" fill={KIT.txt}>petite source divisée par 2</text>
  <rect x="14" y="26" width="180" height="16" rx="4" fill={COUL.ech}/><rect x="194" y="26" width="5" height="16" rx="2" fill={COUL.dil}/><text x="208" y="39" fontSize="13.5" fill={KIT.txt}>total −4 %</text>
  <text x="14" y="66" fontSize="14" fontWeight="700" fill={KIT.txt}>grosse source divisée par 2</text>
  <rect x="14" y="74" width="45" height="16" rx="4" fill={COUL.ech}/><rect x="59" y="74" width="20" height="16" rx="4" fill={COUL.dil}/><text x="88" y="87" fontSize="13.5" fill="#15803d" fontWeight="700">total −43 %</text>
  <text x="150" y="114" fontSize="12.5" textAnchor="middle" fill={KIT.txt2}>(longueur des barres : carré de chaque incertitude)</text></>);
export const SvgCarteCommune = () => carte('Erreur aléatoire : les points se dispersent de part et d’autre de la vraie valeur. Erreur commune : tous les points sont décalés du même côté', 124, <>
  <line x1="120" y1="12" x2="120" y2="104" stroke="#0f172a" strokeDasharray="5 4" strokeWidth="1.6"/>
  <text x="120" y="120" fontSize="12.5" textAnchor="middle" fill={KIT.txt2}>valeur vraie</text>
  <text x="10" y="40" fontSize="14" fontWeight="700" fill={KIT.txt}>aléatoire</text>
  {[96, 132, 110, 146, 104, 126].map((x, i) => <circle key={i} cx={x} cy={i % 2 ? 26 : 40} r="5" fill="#ea580c"/>)}
  <text x="10" y="84" fontSize="14" fontWeight="700" fill={KIT.txt}>commune</text>
  {[150, 166, 158, 176, 162, 184].map((x, i) => <circle key={i} cx={x} cy={i % 2 ? 72 : 86} r="5" fill={COUL.mere}/>)}
  <text x="204" y="76" fontSize="13" fill={KIT.txt2}>tous décalés</text><text x="204" y="92" fontSize="13" fill={KIT.txt2}>du même côté</text></>);
export const SvgCartePrep = () => carte('Répéter la mesure : relire la même cuve ne refait que l’affichage ; refaire une préparation complète (prise d’essai, dilution, cuve) répète vraiment', 126, <>
  <text x="14" y="20" fontSize="14" fontWeight="700" fill="#b91c1c">✗ relire 3 fois la même cuve</text>
  <Cuve x={30} y={58}/><text x="50" y="50" fontSize="13.5" fill={KIT.txt2}>→ seul l’affichage est répété</text>
  <text x="14" y="82" fontSize="14" fontWeight="700" fill="#15803d">✓ 3 préparations complètes</text>
  {[0, 1, 2].map(i => <g key={i}><Cuve x={30 + i * 28} y={122}/></g>)}<text x="110" y="114" fontSize="13.5" fill={KIT.txt2}>prise d’essai, dilution, cuve</text></>);
