// Scènes et cartes de la simulation 305 « Piles : polarité, équation de fonctionnement et durée » (TSTL, PCM) : pile de laboratoire en deux béchers,
// pont salin déplaçable, voltmètre ou ampèremètre, usure des lames. Électrons, ions, loupe, lames : Sti2dPileCommun.jsx.
import { useId, useRef } from 'react';
import { Becher, VerreDefs, useRejoint, borner, carte, txt } from './PhPaillasse';
import { useGlisser, fleches } from './SonScenes';
import { nbf, NB } from './sti1SignauxModele';
import { SVG, T, Fleche, haut, sur, FilElectrons, FluxIons, Ion, Loupe, Plaque, Pole, VoltmetrePile, VOLT, SOLUTION, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE } from './Sti2dPileCommun';
import * as M from './pilePcmModele';

const { METAUX } = M, BORD = { border: '1px solid #cbd5e1' }, KPLUS = '#b45309', NITRATE = '#a16207';
const XG = 80, XD = 380, NIV = 236;
const anion = id => (id === 'ag' ? 'NO₃⁻' : 'SO₄²⁻');
// Ion du pont salin, en petite boule signée : + orange (K⁺), − blanc cerclé (NO₃⁻)
const Boule = ({ x, y, plus, o = 1 }) => <g opacity={o}><circle cx={x} cy={y} r="8.5" fill={plus ? KPLUS : '#fff'} stroke={plus ? '#fff' : NITRATE} strokeWidth={plus ? 1.4 : 2.4}/><path d={`M${x - 4.4},${y} h8.8${plus ? ` M${x},${y - 4.4} v8.8` : ''}`} stroke={plus ? '#fff' : NITRATE} strokeWidth="2.2"/></g>;
const REPOS = [[152, 262, 1], [152, 232, 0], [152, 202, 1], [176, 176, 0], [203, 176, 1], [230, 176, 0], [257, 176, 1], [284, 176, 0], [308, 202, 1], [308, 232, 0], [308, 262, 1]];
const VERS_D = [[238, 176], [308, 176], [308, 284], [292, 322]], VERS_G = [[222, 176], [152, 176], [152, 284], [168, 322]];
const Resistance = ({ x, y }) => <g><path d={`M${x},${y} h76`} stroke="#94a3b8" strokeWidth="4"/><rect x={x + 9} y={y - 12} width="58" height="24" rx="10" fill="#e8d3a8" stroke="#8a6d46" strokeWidth="1.8"/>{['#92400e', '#111827', '#dc2626', '#d4a93a'].map((c, i) => <rect key={c} x={x + 19 + i * 11} y={y - 11} width="5" height="22" fill={c}/>)}</g>;

// ══════════ 1. La pile de laboratoire ══════════
// g, d : métaux de gauche et de droite ; appareil : 'volt' ou 'amp' ; pont : en place ou soulevé ; ph : avancée des charges ; reactif : false cache leur mouvement (question posée), ions : false celui des seuls ions ; p : usure (0 à 1) ; temps : { p, set } pour la glissière
export function ScenePileLabo({ g = 'zn', d = 'cu', appareil = 'amp', borneV = 'd', valeur, pont = true, setPont, ph = 0, t = 0, p = 0, poles, noms, sens, onBorne, invite, temps, reactif = true, ions = true, etroit, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), h0 = etroit ? 8 : 0, FOND = etroit ? 326 : 372, H = FOND + (temps ? 84 : 36), yT = FOND + 62, tx = etroit ? 17.5 : 15.5, [yI, yA, yM] = etroit ? [254, 281, 308] : [264, 306, 346], meme = g === d;
  const { plus, moins } = meme ? { plus: d, moins: g } : M.poles(g, d), mg = moins === g, G = METAUX[g], D = METAUX[d], vide = p >= 1, marche = appareil === 'amp' && pont && !vide && !meme && reactif;
  const [, dy] = useRejoint([0, pont ? 0 : -52]), s = mg ? 1 : -1, X = u => (mg ? u : 460 - u);
  const phE = marche ? ph : 0, coul = id2 => SOLUTION[METAUX[id2].ion], op = id2 => coul(id2)[1] * (id2 === plus && !meme ? 1 - 0.85 * p : 1);
  const ionsFixes = [{ id: g, x: 115 }, { id: d, x: 345 }];
  const fluxM = marche && ions ? [{ nom: METAUX[moins].ion, genre: '+', y: yM, a: X(118), b: X(166) }, { nom: METAUX[plus].ion, genre: '+', y: yM, a: X(292), b: X(342), dec: 0.4 }] : [];
  const xV = borneV === 'g' ? XG : XD, xC = borneV === 'g' ? XD : XG, com = [149 + VOLT.com[0], VOLT.com[1] + 4], bv = [149 + VOLT.v[0], VOLT.v[1] + 4];
  const cable = ([x, y], xe, c) => ['#fff', c].map((k, i) => <path key={k} d={`M${x},${y} C${x},${y + 52} ${xe},${y + 14} ${xe},158`} fill="none" stroke={k} strokeWidth={i ? 4.5 : 8}/>);
  const pince = (x, c, clic) => <g {...(clic ? { role: 'button', tabIndex: 0, className: 'fo-poignee', 'data-borne': 1, 'aria-label': 'Échanger les deux fils du voltmètre', style: { cursor: 'pointer' }, onClick: ev => { ev.stopPropagation(); clic(); }, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); clic(); } } } : {})}>
    {clic && <circle cx={x} cy="160" r="26" fill="transparent"/>}{clic && invite === 'borne' && <circle cx={x} cy="160" r="17" fill="#fb7185" className="fo-pulse"/>}<path className="fo-anneau" d={`M${x - 8},148 h16 l-3,24 h-10 Z`} fill={c} stroke="#fff" strokeWidth="1.8"/></g>;
  const poserPont = q => setPont(q.Y > 150), xT = 40 + (temps ? temps.p : 0) * 380, poserT = q => temps.set(Math.round(borner((q.X - 40) / 380, 0, 1) * 100) / 100);
  const lame = (idm, x) => <Plaque x={x} y0={148} y1={etroit ? 306 : 350} metal={METAUX[idm].m} largeur={26} niveau={NIV} use={idm === moins && !meme ? 0.75 * p : 0} depot={idm === plus && !meme ? Math.min(1, 1.3 * p) : 0} couleurDepot={METAUX[plus].m}/>;
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 460 ${H + h0}`} role={setPont || onBorne || temps ? 'group' : 'img'} data-scene-pile={appareil} style={{ ...SVG, ...BORD, maxWidth, touchAction: 'pan-y', userSelect: 'none', WebkitUserSelect: 'none' }} {...(setPont || temps ? gestes : {})}
      aria-label={`Pile de laboratoire en coupe. À gauche, une lame ${M.DE[g]} dans une solution d’ions ${G.ion} ; à droite, une lame ${M.DE[d]} dans une solution d’ions ${D.ion}. Pont salin ${pont ? 'en place' : 'retiré'}. ${appareil === 'volt' ? `Voltmètre : borne V sur la lame ${M.DE[borneV === 'g' ? g : d]}${valeur === undefined || valeur === null ? '' : `, affichage ${nbf(valeur, 2)} V`}.` : `Ampèremètre et résistance en série${valeur === undefined || valeur === null ? '' : `, affichage ${nbf(valeur, 2)} mA`}.`}`}>
      <VerreDefs id={id}/><defs><clipPath id={`${id}t`}><path d="M137,282 V178 Q137,161 154,161 H306 Q323,161 323,178 V282 Z"/></clipPath></defs>
      <rect y={-h0} width="460" height={H + h0} fill={`url(#${id}m)`}/><rect y={FOND} width="460" height="7" fill="#c9a27a"/>
      {/* pont salin : derrière le verre des béchers */}
      <g transform={`translate(0 ${dy})`} {...(setPont ? { className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Pont salin', 'aria-valuemin': 0, 'aria-valuemax': 1, 'aria-valuenow': pont ? 1 : 0, 'aria-valuetext': pont ? 'en place' : 'soulevé', style: { cursor: 'grab', outline: 'none' }, onPointerDown: prendre(poserPont), onKeyDown: fleches(k => setPont(k < 0)) } : {})}>
        <path d="M152,282 V180 Q152,176 156,176 H304 Q308,176 308,180 V282" fill="none" stroke="#64748b" strokeWidth="33" strokeLinejoin="round"/><path d="M152,281 V180 Q152,176 156,176 H304 Q308,176 308,180 V281" fill="none" stroke="#fdf6e3" strokeWidth="28" strokeLinejoin="round"/>
        {[152, 308].map(x => <rect key={x} x={x - 14} y="273" width="28" height="11" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.4"/>)}
        {!(marche && ions) && REPOS.map(([x, y, q], i) => <Boule key={i} x={x + 1.6 * Math.sin(t * 1.4 + i * 2)} y={y + 1.6 * Math.cos(t * 1.7 + i * 1.3)} plus={q}/>)}
        {setPont && !pont && <>{invite === 'pont' && <circle cx="265" cy="176" r="28" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx="265" cy="176" r="17" fill="#fff" stroke={ORANGE} strokeWidth="4"/><path d="M265,167 v18 M260,172 l5,-6 l5,6 M260,180 l5,6 l5,-6" fill="none" stroke={ENCRE} strokeWidth="2.4"/></>}
      </g>
      {/* béchers, solutions, lames */}
      {[[g, 110, XG], [d, 350, XD]].map(([m, x, xl], i) => <g key={i}>
        <g opacity="0.72"><rect x={x - 72} y={NIV} width="144" height={FOND - NIV - 3} rx="8" fill="#eef6fa"/></g><rect x={x - 72} y={NIV} width="144" height={FOND - NIV - 3} rx="8" fill={coul(m)[0]} opacity={0.72 * op(m)}/>
        {lame(m, xl)}<Becher x={x} y={FOND} l={150} h={FOND - 194} n={0.78} liquide="transparent" id={id} grad={false}/></g>)}
      {ionsFixes.map(({ id: m, x }, i) => <g key={i}><Ion x={x + 2 * Math.sin(t * 1.5 + i)} y={yI + 2 * Math.sin(t * 2 + i)} nom={METAUX[m].ion} opacite={m === plus && !meme ? Math.max(0, 1 - 1.05 * p) : 1}/><Ion x={x + (i ? -7 : 7) + 2 * Math.sin(t * 1.2 + 2 + i)} y={yA + 2 * Math.sin(t * 1.8 + i)} nom={anion(m)} genre="-"/></g>)}
      <FluxIons flux={fluxM} ph={ph} t={t}/>
      {marche && ions && [0, 1, 2, 3, 4].map(k => { const u = (ph / 210 + k / 5) % 1, o = Math.min(1, Math.min(u, 1 - u) * 9), [a, b] = sur(mg ? VERS_D : VERS_G, u), [c, e] = sur(mg ? VERS_G : VERS_D, u); return <g key={k}><Boule x={a} y={b} plus o={o}/><Boule x={c} y={e} o={o}/></g>; })}
      <T x={230} y={218} s={tx} c={GRIS}>pont salin</T><g><Boule x={208} y={244} plus/><T x={222} y={249} s={tx} a="start" c={KPLUS}>K⁺</T><Boule x={208} y={270}/><T x={222} y={275} s={tx} a="start" c={NITRATE}>NO₃⁻</T></g>
      {/* circuit extérieur */}
      {appareil === 'amp' && <g>
        <FilElectrons pts={[[XG, 150], [XG, 122], [100, 122], [100, 88]]} ph={phE} sens={s} vide={!marche}/><FilElectrons pts={[[182, 88], [182, 124], [232, 124], [232, 58], [262, 58]]} ph={phE} sens={s} vide={!marche}/><FilElectrons pts={[[338, 58], [XD, 58], [XD, 150]]} ph={phE} sens={s} vide={!marche}/>
        <Resistance x={262} y={58}/><T x={300} y={36} s={tx}>résistance</T><VoltmetrePile x={60} y={4} valeur={valeur} unite="mA" borne="mA"/>
        {[XG, XD].map(x => <path key={x} d={`M${x - 8},142 h16 l-3,22 h-10 Z`} fill="#334155" stroke="#fff" strokeWidth="1.6"/>)}
      </g>}
      {sens && marche && <g><T x={242} y={96} a="start" s={tx} c={VERT}>électrons</T><Fleche x1={s > 0 ? 320 : 366} x2={s > 0 ? 366 : 320} y1={91} c={VERT}/><T x={242} y={122} a="start" s={tx} c={ORANGE}>courant I</T><Fleche x1={s > 0 ? 366 : 320} x2={s > 0 ? 320 : 366} y1={117} c={ORANGE}/></g>}
      {appareil === 'volt' && <g>{cable(com, xC, '#0f172a')}{cable(bv, xV, '#dc2626')}<VoltmetrePile x={149} y={4} valeur={valeur}/>{pince(xC, '#0f172a', onBorne)}{pince(xV, '#dc2626', onBorne)}</g>}
      {poles && !meme && <><Pole x={48} y={174} plus={!mg}/><Pole x={412} y={174} plus={mg}/></>}
      {[[g, 110], [d, 350]].map(([m, x], i) => <T key={i} x={x} y={FOND + 27} s={etroit ? 18 : 16.5}>{METAUX[m].nom}{noms && !meme && <tspan fill={m === moins ? ENCRE : ROUGE}> : {m === moins ? 'anode' : 'cathode'}</tspan>}</T>)}
      {temps && <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} aria-label="Usure de la pile" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 * temps.p)} aria-valuetext={`${Math.round(100 * temps.p)} %`} style={{ cursor: 'grab', outline: 'none' }} onPointerDown={prendre(poserT)} onKeyDown={fleches(k => temps.set(borner(Math.round((temps.p + k * 0.05) * 100) / 100, 0, 1)))}>
        <rect x="16" y={yT - 22} width="428" height="42" fill="transparent"/><path d={`M40,${yT} H420`} stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round"/><path d={`M40,${yT} H${xT}`} stroke={ORANGE} strokeWidth="8" strokeLinecap="round"/>
        {invite === 'temps' && <circle cx={xT} cy={yT} r="20" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx={xT} cy={yT} r="13" fill="#fff" stroke={ORANGE} strokeWidth="4"/><path d={`M${xT - 6},${yT} h12 M${xT - 3},${yT - 4} l-4,4 l4,4 M${xT + 3},${yT - 4} l4,4 l-4,4`} fill="none" stroke={ENCRE} strokeWidth="1.8"/>
        {temps.p < 0.62 ? <T x={420} y={yT - 13} a="end" s={14.5} c={GRIS}>le temps passe</T> : <T x={40} y={yT - 13} a="start" s={14.5} c={GRIS}>le temps passe</T>}</g>}
    </svg>);
}

// ══════════ 2. Les lames à la loupe ══════════
export function SceneLoupes({ moins = 'zn', plus = 'cu', vue = 'deux', t, equations, etroit, maxWidth = 600 }) {
  const R = METAUX[moins], O = METAUX[plus], deux = vue === 'deux', W = deux ? 460 : 300, x1 = deux ? 116 : 150, x2 = deux ? 344 : 150, H = equations ? 264 : 234, h0 = haut(etroit) * (deux ? 1 : 0.5);
  const dit = (e, nom, x) => <><T x={x} y={239} s={deux ? 16.5 : 17}>{M.texteEq(e)}</T><T x={x} y={258} s={15} c={GRIS}>{nom}</T></>;
  return (
    <svg viewBox={`0 ${-h0} ${W} ${H + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth: deux ? maxWidth : 400, background: '#f8fafc' }} aria-label={[vue !== 'plus' && `À la surface de la lame ${M.DE[moins]}, un atome ${R.m} cède ${R.z} électron${R.z > 1 ? 's' : ''} et passe en solution.`, vue !== 'moins' && `À la surface de la lame ${M.DE[plus]}, un ion ${O.ion} capte ${O.z} électron${O.z > 1 ? 's' : ''} et se dépose.`].filter(Boolean).join(' ')}>
      {vue !== 'plus' && <><Loupe cx={x1} cy={114} r={100} genre="moins" t={t} red={R} ox={O}/><Pole x={x1 - 88} y={26} r={12}/>{equations && dit(M.oxydation(moins), 'oxydation', x1)}</>}
      {vue !== 'moins' && <><Loupe cx={x2} cy={114} r={100} genre="plus" t={t} red={R} ox={O}/><Pole x={x2 + 88} y={26} plus r={12}/>{equations && dit(M.reduction(plus), 'réduction', x2)}</>}
    </svg>);
}

// ══════════ 3. Réserves des deux réactifs ══════════
export function SceneReserves({ moins = 'zn', plus = 'cu', nIon, nMet, p = 0, valeurs, etroit, maxWidth = 600 }) {
  const a = M.autonomie(moins, plus, nIon, nMet, 1), r = M.reste(a, moins, plus, nIon, nMet, p), max = Math.max(nIon, nMet), L = 258, h0 = etroit ? 34 : 0, mol = x => `${nbf(x, 4)}${NB}mol`;
  return (
    <svg viewBox={`0 ${-h0} 400 ${112 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth, background: '#f8fafc' }} aria-label={`Réactifs restants : ${Math.round(100 * r.nMet / nMet)} % du métal ${METAUX[moins].m} et ${Math.round(100 * r.nIon / nIon)} % des ions ${METAUX[plus].ion}.`}>
      <T x={12} y={20} a="start" s={14} c={GRIS}>réactifs restants</T>
      {[[METAUX[moins].m, r.nMet, nMet, '#8b9bac', 30], [METAUX[plus].ion, r.nIon, nIon, '#0284c7', 70]].map(([nom, x, x0, c, y]) => <g key={nom}><T x={60} y={y + 21} a="end" s={16.5}>{nom}</T>
        <rect x="70" y={y} width={L * x0 / max} height="30" rx="5" fill="#fff" stroke={c} strokeWidth="2" strokeDasharray="5 4"/><rect x="70" y={y} width={L * x / max} height="30" rx="5" fill={c}/>
        {valeurs ? <T x={L * x0 / max + 78 > 300 ? 318 : L * x0 / max + 78} y={y + 21} a={L * x0 / max + 78 > 300 ? 'end' : 'start'} s={15}>{mol(x)}</T> : x <= 1e-9 && <T x={L * x0 / max + 80} y={y + 21} a="start" s={15} c={ROUGE}>épuisé</T>}</g>)}
    </svg>);
}

// ══════════ 4. La pile du commerce et la lampe ══════════
export function ScenePileAA({ t = 0, etroit, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), h0 = haut(etroit), o = 0.55 + 0.08 * Math.sin(t * 3);
  return (
    <svg viewBox={`0 ${-h0} 460 ${212 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} aria-label={`Une pile du commerce de 1,5 volt, sur laquelle est écrit 2{NB}800 mAh, alimente une petite lampe de poche qui consomme ${M.AA.i} milliampères.`}>
      <defs><linearGradient id={`${id}a`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1e293b"/><stop offset="0.3" stopColor="#64748b"/><stop offset="1" stopColor="#0f172a"/></linearGradient><linearGradient id={`${id}b`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b4762a"/><stop offset="0.3" stopColor="#f5c983"/><stop offset="1" stopColor="#8a5a1e"/></linearGradient><linearGradient id={`${id}c`}><stop offset="0" stopColor="#fde047" stopOpacity="0.9"/><stop offset="1" stopColor="#fde047" stopOpacity="0"/></linearGradient></defs>
      <rect y={-h0} width="460" height={212 + h0} fill="#f1f5f9"/><rect y="180" width="460" height="7" fill="#c9a27a"/>
      <ellipse cx="116" cy="181" rx="98" ry="5" fill={ENCRE} opacity="0.15"/><rect x="24" y="116" width="126" height="62" rx="7" fill={`url(#${id}a)`}/><rect x="146" y="116" width="52" height="62" rx="7" fill={`url(#${id}b)`}/><rect x="198" y="135" width="9" height="24" rx="3" fill="#cbd5e1" stroke="#64748b"/>
      <text x="86" y="144" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">1,5{NB}V</text><text x="86" y="166" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fde68a">2{NB}800{NB}mAh</text><text x="174" y="155" textAnchor="middle" fontSize="24" fontWeight="800" fill={ENCRE}>+</text><text x="34" y="133" fontSize="22" fontWeight="800" fill="#fff" textAnchor="middle">−</text>
      <path d={`M372,132 L460,84 V204 L372,162 Z`} fill={`url(#${id}c)`} opacity={o}/><rect x="256" y="130" width="86" height="34" rx="6" fill="#334155"/><path d="M342,128 L368,116 V178 L342,166 Z" fill="#475569"/><path d="M368,116 q9,31 0,62 z" fill="#fef9c3" stroke="#475569" strokeWidth="1.5"/><rect x="286" y="124" width="22" height="8" rx="3" fill={ROUGE}/><path d="M268,138 V156 M276,138 V156 M322,138 V156 M330,138 V156" stroke="#64748b" strokeWidth="2.4"/>
      <T x={116} y={104} s={16}>pile du commerce</T><T x={312} y={104} s={16} c={BLEU}>lampe : {M.AA.i}{NB}mA</T><T x={230} y={204} s={14.5} c={GRIS}>mAh : milliampère-heure</T>
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large, rien dans les 50 premières unités en haut à gauche) ══════════
const petit = (x, c, m) => <g><path d={`M${x - 36},70 V112 Q${x - 36},120 ${x - 28},120 H${x + 28} Q${x + 36},120 ${x + 36},112 V70 Z`} fill={c}/><path d={`M${x - 36},54 V112 Q${x - 36},120 ${x - 28},120 H${x + 28} Q${x + 36},120 ${x + 36},112 V54`} fill="none" stroke="#64748b" strokeWidth="2.4"/>{m}</g>;
const lamelle = (x, c, y0 = 34) => <rect x={x - 6} y={y0} width="12" height={110 - y0} fill={c} stroke="#334155" strokeWidth="1.4"/>;
const pontPetit = <><path d="M118,96 V54 Q118,46 126,46 H174 Q182,46 182,54 V96" fill="none" stroke="#64748b" strokeWidth="14"/><path d="M118,95 V54 Q118,46 126,46 H174 Q182,46 182,54 V95" fill="none" stroke="#fdf6e3" strokeWidth="10.5"/></>;
const corps = <>{petit(98, '#e2eef4', lamelle(76, '#8b9bac'))}{petit(202, '#9fd6f3', lamelle(224, '#b4562a'))}{pontPetit}</>;
export const SvgCarteConstitution = () => carte(150, 'Une pile : deux demi-piles, chacune avec un métal et son ion, reliées par un pont salin.', <g>{corps}{txt(150, 26, 'pont salin', KPLUS, 14)}{txt(98, 141, 'demi-pile', ENCRE, 14)}{txt(202, 141, 'demi-pile', ENCRE, 14)}</g>);
export const SvgCarteVoltmetre = () => carte(126, 'Le voltmètre affiche un nombre positif quand sa borne V est sur le pôle plus.', <g>
  <rect x="86" y="8" width="128" height="58" rx="9" fill="#334155"/><rect x="98" y="14" width="104" height="26" rx="4" fill="#cfe3d4"/>{txt(150, 33, `+ 1,10${NB}V`, ENCRE, 16)}
  <circle cx="110" cy="53" r="6" fill="#0b1120" stroke="#cbd5e1" strokeWidth="2"/><circle cx="190" cy="53" r="6" fill={ROUGE} stroke="#fecaca" strokeWidth="2"/><text x="121" y="58" fontSize="12.5" fontWeight="800" fill="#f8fafc">COM</text><text x="173" y="58" fontSize="13" fontWeight="800" fill="#fecaca">V</text>
  <path d="M110,58 C110,84 62,70 62,92" fill="none" stroke={ENCRE} strokeWidth="3.4"/><path d="M190,58 C190,84 238,70 238,92" fill="none" stroke={ROUGE} strokeWidth="3.4"/><Pole x={62} y={104} r={12}/><Pole x={238} y={104} plus r={12}/>{txt(82, 109, 'pôle −', ENCRE, 14, 'start')}{txt(218, 109, 'pôle +', ROUGE, 14, 'end')}</g>);
export const SvgCarteSens = () => carte(194, 'Les électrons vont de l’anode, pôle moins, à la cathode, pôle plus, par le fil. Le courant va en sens inverse. Dans le pont salin, les cations vont vers la cathode et les anions vers l’anode.', <g transform="translate(0 24)">
  <path d="M76,34 V8 H224 V34" fill="none" stroke="#334155" strokeWidth="3"/>{corps}<Fleche x1={104} x2={140} y1={8} c={VERT} ep={3.4}/>{txt(122, -4, 'e⁻', VERT, 15)}<Fleche x1={196} x2={160} y1={8} c={ORANGE} ep={3.4}/>{txt(178, -4, 'I', ORANGE, 15)}
  <Fleche x1={150} x2={178} y1={46} c={KPLUS} ep={3}/><Fleche x1={150} x2={122} y1={46} c={NITRATE} ep={3}/>{txt(166, 34, '+', KPLUS, 17)}{txt(134, 34, '−', NITRATE, 17)}
  <Pole x={48} y={44} r={10}/><Pole x={252} y={44} plus r={10}/>{txt(98, 141, 'anode', ENCRE, 15)}{txt(98, 159, 'oxydation', GRIS, 13.5)}{txt(202, 141, 'cathode', ROUGE, 15)}{txt(202, 159, 'réduction', GRIS, 13.5)}</g>);
export const SvgCarteEquation = () => carte(134, 'On écrit l’oxydation de l’anode, la réduction de la cathode multipliée pour avoir autant d’électrons, puis on additionne.', <g>
  {txt(166, 28, 'Zn → Zn²⁺ + 2 e⁻', ENCRE, 16)}{txt(166, 60, '2 × ( Ag⁺ + e⁻ → Ag )', ENCRE, 16)}<path d="M40,74 H290" stroke={GRIS} strokeWidth="2"/><rect x="34" y="84" width="262" height="34" rx="8" fill="#f0fdf4" stroke={VERT} strokeWidth="1.8"/>{txt(165, 107, 'Zn + 2 Ag⁺ → Zn²⁺ + 2 Ag', VERT, 16)}</g>);
export const SvgCarteCharge = () => carte(96, 'Une mole d’électrons transporte une charge de 96\u00a0500 coulombs.', <g>
  <rect x="62" y="14" width="96" height="58" rx="10" fill="#f0fdf4" stroke={VERT} strokeWidth="2"/>{[[80, 30], [104, 26], [130, 32], [92, 52], [118, 54], [143, 54]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="7" fill={VERT}/><path d={`M${x - 3.6},${y} h7.2`} stroke="#fff" strokeWidth="2"/></g>)}{txt(110, 89, '1 mol d’électrons', ENCRE, 13.5)}
  <Fleche x1={166} x2={194} y1={43} c={GRIS} ep={3.4}/>{txt(246, 49, `96{NB}500${NB}C`, ORANGE, 17)}</g>);
export const SvgCarteDuree = () => carte(124, 'À charge égale, un courant deux fois plus grand vide la pile deux fois plus vite.', <g>
  {txt(174, 18, 'même charge Q', GRIS, 14)}<rect x="66" y="30" width="216" height="26" rx="5" fill="#bae6fd" stroke={BLEU} strokeWidth="1.8"/><rect x="66" y="66" width="108" height="26" rx="5" fill="#fed7aa" stroke={ORANGE} strokeWidth="1.8"/>{txt(56, 48, 'I', BLEU, 16, 'end')}{txt(56, 84, '2 I', ORANGE, 16, 'end')}
  <path d="M66,104 H284" stroke={ENCRE} strokeWidth="2"/><path d="M290,104 l-10,-5 v10 z" fill={ENCRE}/>{txt(284, 121, 'durée', ENCRE, 13.5, 'end')}</g>);
