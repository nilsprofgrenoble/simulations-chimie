// Scènes et cartes de la simulation 370 « Rendement d'une synthèse » (1STL SPCL) : montage à reflux et molécules, filtration sous vide,
// balance, étuve, recristallisation à la température et au volume réglables, tubes de solide.
import { useId, useRef } from 'react';
import { Becher, VerreDefs, SVG, borner, carte, txt } from './PhPaillasse';
import { useGlisser, fleches, BLEU, VERT, ORANGE, ROUGE, ENCRE, GRIS } from './SonScenes';
import { nbf, NB } from './sti1SignauxModele';
import * as R from './rdtStlModele';

const SOL = 252, BORD = { border: '1px solid #cbd5e1' }, lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
export const C1 = '#1d4ed8', C2 = '#c2410c', CP = '#0f766e';            // réactif 1, réactif 2, produit : partout
const melange = k => `rgb(${[[191, 214], [219, 160], [254, 96]].map(([a, b]) => Math.round(a + (b - a) * Math.min(1, 0.25 * (k > 0.02) + k))).join(',')})`;   // de l'eau claire au liquide coloré
const BRUN = '#d2a56d', BLANC = '#ffffff', EAU = '#bfdbfe';
const Fond = ({ id, h0 }) => (<g><VerreDefs id={id}/><rect y={-h0} width="400" height={SOL + h0} fill={`url(#${id}m)`}/><rect y={SOL - 4} width="400" height="50" fill={`url(#${id}p)`}/><path d={`M0,${SOL - 4} H400`} stroke="#8a6d46" strokeWidth="1.6"/></g>);
const T = ({ x, y, c = ENCRE, s = 14.5, a = 'middle', g = 800, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={g} fill={c} {...lisible}>{children}</text>;
const poignee = (nom, min, max, v, texte, prise, agir) => ({ className: 'fo-poignee xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': nom, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': v, 'aria-valuetext': texte, style: { cursor: 'grab', outline: 'none' }, onPointerDown: prise, onKeyDown: fleches(agir) });
const Rond = ({ x, y, invite, vertical, c = ORANGE }) => (<g><circle cx={x} cy={y} r="25" fill="transparent"/>{invite && <circle cx={x} cy={y} r="21" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}<circle className="fo-anneau" cx={x} cy={y} r="13" fill="#fff" stroke={c} strokeWidth="4"/>
  <path transform={`translate(${x} ${y})${vertical ? ' rotate(90)' : ''}`} d="M-7,0 h14 m-4,-3.5 l4,3.5 l-4,3.5 M-3,-3.5 l-4,3.5 l4,3.5" fill="none" stroke={ENCRE} strokeWidth="1.8"/></g>);

// ---------- molécules schématisées : un dessin vaut 5 mmol ----------
const hexa = r => Array.from({ length: 6 }, (_, i) => `${(r * Math.sin(i * Math.PI / 3)).toFixed(1)},${(-r * Math.cos(i * Math.PI / 3)).toFixed(1)}`).join(' ');
const Hexa = ({ x, y, r = 6.5 }) => <polygon transform={`translate(${x} ${y})`} points={hexa(r)} fill={C1} stroke="#172554" strokeWidth="1"/>;
const Bille = ({ x, y, r = 4.6 }) => <circle cx={x} cy={y} r={r} fill="#fb923c" stroke="#7c2d12" strokeWidth="1"/>;
export function Molecule({ cle, role, x, y }) {
  const dba = cle === 'dba';
  if (role === 1) return <Hexa x={x} y={y}/>;
  if (role === 2) return dba ? <Bille x={x} y={y} r={5.6}/> : <g><Bille x={x} y={y - 4.4}/><Bille x={x} y={y + 4.4}/></g>;
  return dba ? <g><Hexa x={x - 8.6} y={y} r={5.8}/><Hexa x={x + 8.6} y={y} r={5.8}/><Bille x={x} y={y}/></g> : <g><Hexa x={x} y={y + 3.4} r={6}/><Bille x={x} y={y - 6}/></g>;
}

// ══════════ 1. Montage à reflux et tableau des molécules ══════════
// x : part de la réaction déjà faite (0 à 1) ; regler(role, n) : quantités réglables ; cache : ne pas écrire la quantité de produit
const RX = 134, RL = 252;
export function SceneReaction({ cle, n1, n2, x, t, etroit, regler, invite, nMax = 100, cacheP, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), s = R.SYNTHESES[cle], b = R.bilan(s, n1, n2), h0 = etroit ? 40 : 0, bout = x > 0 && x < 1;
  const u = x * b.xmax, dba = cle === 'dba', pasP = dba ? 25 : 12.6, pas = regler ? RL / (nMax / 5) : Math.min(16, RL / (Math.max(n1, n2) / 5));
  const ligne = (role, y, nom, n, reste, c) => { const N = n / 5, k = Math.round(reste / 5), xb = RX + N * pas; return (<g key={role}>
    <T x={RX - 6} y={y - 17} c={c} a="start">{nom}</T><T x={394} y={y - 17} c={c} a="end">{nbf(Math.round(reste), 0)}{NB}mmol</T>
    <rect x={RX - 7} y={y - 11} width={RL + 13} height="22" rx="7" fill="#fff" stroke={c} strokeOpacity="0.35"/>
    {Array.from({ length: N }, (_, i) => <g key={i} opacity={i < k ? 1 : 0.13}><Molecule cle={cle} role={role} x={RX + (i + 0.5) * pas} y={y}/></g>)}
    {regler && <g {...poignee(`Quantité de ${nom}`, 5, nMax, n, `${n} millimoles`, prendre(q => regler(role, borner(Math.round((q.X - RX) / pas / s[`R${role}`].a) * 5 * s[`R${role}`].a, 5 * s[`R${role}`].a, nMax))), p => regler(role, borner(n + 5 * s[`R${role}`].a * p, 5 * s[`R${role}`].a, nMax)))}><Rond x={Math.min(xb + 4, 384)} y={y} c={c} invite={invite && role === 1}/></g>}
  </g>); };
  const nP = Math.floor(u / 5 + 1e-6);
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 400 ${262 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} {...(regler ? gestes : {})}
      aria-label={`${dba ? 'Erlenmeyer sous agitation' : 'Montage à reflux'}, et les molécules présentes. ${s.R1.nom} : ${Math.round(n1 - u * s.R1.a)} millimoles ; ${s.R2.nom} : ${Math.round(n2 - u * s.R2.a)} millimoles ; ${s.P.nom} : ${cacheP ? 'quantité à trouver' : `${Math.round(u)} millimoles`}.`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef4fb"/><stop offset="1" stopColor="#fff"/></linearGradient><linearGradient id={`${id}c`} x1="0" x2="1"><stop offset="0" stopColor="#475569"/><stop offset="0.5" stopColor="#94a3b8"/><stop offset="1" stopColor="#334155"/></linearGradient></defs>
      <rect y={-h0} width="400" height={262 + h0} fill={`url(#${id}f)`}/>
      {dba ? <g>{/* erlenmeyer sur agitateur magnétique : cette synthèse se fait à température ambiante */}
        <rect x="8" y="212" width="96" height="32" rx="7" fill={`url(#${id}c)`} stroke={ENCRE} strokeWidth="1.6"/><rect x="16" y="207" width="80" height="6" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2"/><circle cx="56" cy="229" r="5.5" fill="#cbd5e1"/>
        <path d="M34.5,158 L18,196 Q14,205 25,205 H87 Q98,205 94,196 L77.5,158 z" fill={x > 0 ? '#fde047' : '#e8edf5'} opacity="0.9"/>
        <ellipse cx="56" cy="200" rx={bout ? 5 + 11 * Math.abs(Math.cos(7 * t)) : 16} ry="3.4" fill="#fff" stroke="#475569" strokeWidth="1.4"/>
        <path d="M43,92 Q46,95 46,99 V132 L18,196 Q14,206 25,206 H87 Q98,206 94,196 L66,132 V99 Q66,95 69,92" fill="#fff" fillOpacity="0.25" stroke="#64748b" strokeWidth="2.2" strokeLinejoin="round"/><path d="M40,164 l-10,24" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8"/></g> : <g>
      {/* réfrigérant : manchon d'eau, tube central, arrivée et sortie */}
      <rect x="43" y="30" width="26" height="92" rx="11" fill="#dbeafe" stroke="#64748b" strokeWidth="2"/><rect x="51" y="14" width="10" height="132" fill="#fff" stroke="#64748b" strokeWidth="1.6"/>
      <path d="M69,110 h16 q6,0 6,6 v14 M43,42 h-14 q-6,0 -6,-6 v-14" fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" opacity="0.75"/>
      {bout && [0, 1].map(i => { const k = (t * 0.7 + i / 2) % 1; return <ellipse key={i} cx="56" cy={92 + 56 * k} rx="2.6" ry="3.8" fill="#60a5fa"/>; })}
      {/* ballon */}
      <path d="M49,132 V158 A35,35 0 1 0 63,158 V132 z" fill="#fff" fillOpacity="0.7" stroke="#64748b" strokeWidth="2.2"/><path d="M23.5,184 A35,35 0 1 0 88.5,184 z" fill={x > 0 ? '#f3d9b1' : '#e8edf5'} opacity="0.95"/><ellipse cx="56" cy="184" rx="32" ry="4" fill="#fff" opacity="0.6"/>
      {bout && [0, 1, 2, 3, 4].map(i => { const k = (t * 1.1 + i * 0.23) % 1; return <circle key={i} cx={38 + i * 9} cy={216 - 30 * k} r={2 + 1.4 * k} fill="#fff" stroke="#94a3b8" strokeWidth="0.8"/>; })}
      {/* chauffe-ballon */}
      <path d="M12,196 A44,44 0 0 0 100,196 V244 H12 z" fill={`url(#${id}c)`} stroke={ENCRE} strokeWidth="1.6"/><circle cx="56" cy="238" r="3.6" fill={bout ? '#ef4444' : '#64748b'}/>
      {bout && <path d="M17,200 A40,40 0 0 0 95,200" fill="none" stroke="#f97316" strokeWidth="3" opacity={0.6 + 0.3 * Math.sin(5 * t)}/>}
      </g>}
      {ligne(1, 42, s.R1.nom, n1, n1 - u * s.R1.a, C1)}{ligne(2, 108, s.R2.nom, n2, n2 - u * s.R2.a, C2)}
      <path d={`M${RX + RL / 2},124 v14 m-8,-8 l8,9 l8,-9`} fill="none" stroke={GRIS} strokeWidth="3" strokeLinecap="round"/>
      <T x={RX - 6} y={164} c={CP} a="start">{s.P.nom}</T><T x={394} y={164} c={CP} a="end">{cacheP ? '?' : nbf(Math.round(u), 0)}{NB}mmol</T>
      <rect x={RX - 7} y={171} width={RL + 13} height="32" rx="7" fill="#fff" stroke={CP} strokeOpacity="0.45" strokeWidth="1.6"/>
      {Array.from({ length: nP }, (_, i) => <Molecule key={i} cle={cle} role={3} x={RX + (i + 0.5) * pasP + (dba ? 4 : 0)} y={187}/>)}
      <T x={RX - 6} y={232} c={GRIS} s={13} a="start" g={700}>Un dessin représente 5{NB}mmol.</T>
    </svg>);
}

// ══════════ Solide : tas de cristaux ══════════
const alea = i => { const v = Math.sin(i * 91.7 + 3.1) * 4375.5; return v - Math.floor(v); };
export const Tas = ({ x, y, l, h, coul = BLANC, graine = 0 }) => h < 0.8 ? null : (<g>
  <path d={`M${x - l / 2},${y} Q${x - l * 0.3},${y - h * 0.5} ${x - l * 0.12},${y - h * 0.94} Q${x},${y - h * 1.08} ${x + l * 0.13},${y - h * 0.9} Q${x + l * 0.32},${y - h * 0.45} ${x + l / 2},${y} z`} fill={coul} stroke="#64748b" strokeWidth="1.5" strokeLinejoin="round"/>
  {Array.from({ length: Math.round(borner(l * h / 45, 4, 40)) }, (_, i) => { const u = alea(i + graine) * 1.7 - 0.85, v = alea(i + 50 + graine) * (1 - Math.abs(u)) * 0.9; return <path key={i} transform={`translate(${x + u * l / 2} ${y - 2 - v * h}) rotate(${180 * alea(i + 90)})`} d="M-4,0 h8" stroke={i % 3 ? '#94a3b8' : '#475569'} strokeWidth="1.3" opacity="0.75"/>; })}</g>);

// ══════════ 2. Filtration sous vide (entonnoir Büchner) ; p de 0 à 1 ══════════
export function SceneFiltration({ p, t, etroit, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), h0 = etroit ? 24 : 0, x = 168, hl = 40 * (1 - p), coule = p > 0.02 && p < 0.98, yf = 240 - 40 * p, dl = 1 - (240 - yf) / 92, demi = 17 + 47 * dl;
  return (
    <svg viewBox={`0 ${-h0} 400 ${298 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} aria-label={`Filtration sous vide sur entonnoir Büchner. ${p <= 0 ? 'Le mélange refroidi vient d’être versé dans l’entonnoir.' : p < 1 ? 'Le liquide traverse le papier filtre.' : 'Les cristaux humides restent sur le papier filtre, le filtrat est dans la fiole.'}`}>
      <Fond id={id} h0={h0}/><ellipse cx={x} cy="247" rx="72" ry="5" fill={ENCRE} opacity="0.13"/>
      {/* tuyau vers la trompe à eau */}
      <path d={`M${x + 24},160 H262 C300,160 296,118 330,118 H400`} fill="none" stroke="#b91c1c" strokeWidth="9" strokeLinecap="round" opacity="0.75"/><path d={`M${x + 24},158 H262 C298,158 294,116 330,116 H400`} fill="none" stroke="#fff" strokeWidth="2" opacity="0.5"/>
      <T x={394} y={104} s={13.5} a="end" c="#7f1d1d">vers la trompe à eau</T>
      {/* fiole à vide */}
      {p > 0.02 && <path d={`M${x - demi},${yf} L${x - 63},238 Q${x - 64},243 ${x - 56},243 H${x + 56} Q${x + 64},243 ${x + 63},238 L${x + demi},${yf} z`} fill="#ecd3a6" opacity="0.9"/>}
      <path d={`M${x - 18},138 V152 L${x - 66},236 Q${x - 69},246 ${x - 57},246 H${x + 57} Q${x + 69},246 ${x + 66},236 L${x + 18},152 V138`} fill={`url(#${id}v)`} stroke="#64748b" strokeWidth="2.4" strokeLinejoin="round"/><path d={`M${x - 40},208 l14,-26`} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7"/>
      {/* entonnoir */}
      <path d={`M${x - 7},118 V166 L${x + 6},174 V118 z`} fill="#fff" stroke="#64748b" strokeWidth="1.8"/><rect x={x - 21} y="128" width="42" height="15" rx="3" fill="#334155"/>
      <path d={`M${x - 58},28 V88 Q${x - 56},112 ${x - 10},122 H${x + 10} Q${x + 56},112 ${x + 58},88 V28`} fill="#fff" stroke="#64748b" strokeWidth="2.6" strokeLinejoin="round"/><path d={`M${x - 56},90 H${x + 56}`} stroke="#64748b" strokeWidth="4"/>{[-40, -24, -8, 8, 24, 40].map(d => <circle key={d} cx={x + d} cy="90" r="1.8" fill="#fff"/>)}
      {hl > 1 && <path d={`M${x - 55},${87 - hl} H${x + 55} V87 H${x - 55} z`} fill="#ecd3a6"/>}
      {hl > 1 && Array.from({ length: 26 }, (_, i) => <path key={i} transform={`translate(${x - 50 + 100 * alea(i)} ${84 - (hl - 5) * alea(i + 40)}) rotate(${180 * alea(i + 70) + (coule ? 20 * Math.sin(t + i) : 0)})`} d="M-4,0 h8" stroke="#7c5a2b" strokeWidth="1.6"/>)}
      <rect x={x - 54} y={87 - 15 * p} width="108" height={15 * p} rx="4" fill={BRUN}/>{p > 0.4 && Array.from({ length: 22 }, (_, i) => <path key={i} transform={`translate(${x - 48 + 96 * alea(i + 5)} ${85 - 11 * p * alea(i + 33)}) rotate(${180 * alea(i + 9)})`} d="M-4,0 h8" stroke="#7c5a2b" strokeWidth="1.3"/>)}
      <path d={`M${x - 55},87 H${x + 55}`} stroke="#f8fafc" strokeWidth="2.4"/>
      {coule && [0, 1, 2].map(i => { const k = (t * 1.6 + i / 3) % 1; return <ellipse key={i} cx={x} cy={176 + (yf - 176) * k} rx="2.8" ry="4.2" fill="#c99a55"/>; })}
      <path d={`M${x + 58},${p > 0.6 ? 80 : 66} H244`} stroke={GRIS} strokeWidth="1.4"/><T x={248} y={p > 0.6 ? 85 : 71} a="start" s={14}>{p > 0.6 ? 'produit brut, humide' : 'mélange refroidi'}</T>
      {p > 0.3 && <g><path d={`M${x + 62},228 H250`} stroke={GRIS} strokeWidth="1.4"/><T x={254} y={226} a="start" s={14}>filtrat</T><T x={254} y={242} a="start" s={13} g={700} c={GRIS}>{etroit ? 'liquide coloré' : 'liquide coloré, jeté'}</T></g>}
      <T x={x} y={SOL + 24} s={14.5}>filtration sous vide</T>
    </svg>);
}

// ══════════ 3. Balance ══════════
export function SceneBalance({ m, humide, coul = BRUN, note, etroit, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), h0 = etroit ? 20 : 0, x = 200;
  return (
    <svg viewBox={`0 ${-h0} 400 ${298 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} aria-label={`Une balance de précision : un verre de montre avec ${humide ? 'le solide encore humide' : 'le solide sec'}. Affichage : ${nbf(m, 2)} grammes.`}>
      <Fond id={id} h0={h0}/><ellipse cx={x} cy="247" rx="112" ry="6" fill={ENCRE} opacity="0.14"/>
      <path d={`M${x - 104},246 L${x - 92},164 Q${x - 90},156 ${x - 80},156 H${x + 80} Q${x + 90},156 ${x + 92},164 L${x + 104},246 z`} fill="#e2e8f0" stroke="#475569" strokeWidth="2.2"/>
      <rect x={x - 66} y="182" width="132" height="44" rx="6" fill="#1a2e05"/><rect x={x - 63} y="185" width="126" height="38" rx="4" fill="#d9f99d"/>
      <text x={x + 54} y="214" textAnchor="end" fontSize="27" fontWeight="800" fill="#1a2e05" fontFamily="ui-monospace, monospace">{nbf(m, 2)} g</text>
      <rect x={x - 9} y="142" width="18" height="16" fill="#94a3b8"/><rect x={x - 82} y="132" width="164" height="11" rx="5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.8"/>
      <path d={`M${x - 68},112 Q${x},142 ${x + 68},112`} fill="#e0f2fe" fillOpacity="0.8" stroke="#64748b" strokeWidth="2.2"/>
      <Tas x={x} y={122} l={98} h={humide ? 50 : 44} coul={coul}/>
      {humide && [[-34, 108], [-12, 90], [14, 96], [34, 112], [2, 112], [-22, 118]].map(([dx, y], i) => <path key={i} d={`M${x + dx},${y - 7} q5,7 0,10 q-5,-3 0,-10`} fill="#38bdf8" stroke="#0369a1" strokeWidth="0.9"/>)}
      {humide && <ellipse cx={x} cy="122" rx="54" ry="4.5" fill="#7dd3fc" opacity="0.65"/>}
      {note && <T x={x} y={42} s={15.5} c={ORANGE}>{note}</T>}
    </svg>);
}

// ══════════ 4. Étuve et pesées successives ; temps en min (0 à 40) ══════════
const gx = t => 236 + t / 40 * 146, gy = m => 206 - (m - 5) / 4.5 * 148;
export function SceneEtuve({ temps, t, etroit, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), h0 = etroit ? 34 : 0, pesees = [0, 10, 20, 30, 40].filter(v => v <= temps + 0.01), actif = temps > 0 && temps < 40;
  return (
    <svg viewBox={`0 ${-h0} 400 ${272 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} aria-label={`Séchage à l’étuve. Pesées : ${pesees.map(v => `${v} minutes, ${nbf(R.masseEtuve(v), 2)} grammes`).join(' ; ')}.`}>
      <defs><linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient><radialGradient id={`${id}i`}><stop offset="0" stopColor="#fef3c7"/><stop offset="1" stopColor={actif ? '#fdba74' : '#e2e8f0'}/></radialGradient></defs>
      <rect y={-h0} width="400" height={272 + h0} fill="#f8fafc"/>
      <rect x="14" y="26" width="164" height="222" rx="12" fill={`url(#${id}e)`} stroke="#475569" strokeWidth="2.2"/><path d="M28,248 v10 M164,248 v10" stroke="#334155" strokeWidth="9"/>
      <rect x="28" y="40" width="82" height="26" rx="5" fill="#1a2e05"/><text x="69" y="59" textAnchor="middle" fontSize="17" fontWeight="800" fill="#bef264" fontFamily="ui-monospace, monospace">80 °C</text><circle cx="136" cy="53" r="9" fill="#64748b" stroke="#334155" strokeWidth="1.6"/><path d="M136,53 V46" stroke="#fff" strokeWidth="2"/>
      <rect x="28" y="78" width="136" height="156" rx="8" fill={`url(#${id}i)`} stroke="#334155" strokeWidth="3"/><path d="M30,206 H162" stroke="#64748b" strokeWidth="3" strokeDasharray="7 3"/>
      <path d="M48,192 Q96,214 144,192" fill="#e0f2fe" stroke="#64748b" strokeWidth="2"/><Tas x={96} y={199} l={74} h={34} coul={BRUN}/>
      {actif && [0, 1, 2, 3].map(i => { const k = (t * 0.5 + i / 4) % 1; return <path key={i} d={`M${70 + i * 17},${158 - 50 * k} q5,-6 0,-12 q-5,-6 0,-12`} fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" opacity={0.9 * (1 - k)}/>; })}
      <T x={236} y={40} a="middle" s={14} c={GRIS}>m (g)</T>
      {[5, 6, 7, 8, 9].map(m => <g key={m}><path d={`M236,${gy(m)} H386`} stroke="#e2e8f0" strokeWidth="1.4"/><text x="229" y={gy(m) + 5} textAnchor="end" fontSize="14" fill={GRIS}>{m}</text></g>)}
      {[0, 10, 20, 30, 40].map(v => <text key={v} x={gx(v)} y="224" textAnchor="middle" fontSize="14" fill={GRIS}>{v}</text>)}<path d="M236,52 V206 H388" fill="none" stroke={GRIS} strokeWidth="1.8"/><T x={312} y={246} s={14} c={GRIS}>durée à l’étuve (min)</T>
      {pesees.length > 1 && <polyline points={Array.from({ length: Math.round(temps) + 1 }, (_, v) => `${gx(v).toFixed(1)},${gy(R.masseEtuve(v)).toFixed(1)}`).join(' ')} fill="none" stroke={CP} strokeWidth="2.4" opacity="0.6"/>}
      {pesees.map(v => <g key={v}><circle cx={gx(v)} cy={gy(R.masseEtuve(v))} r="5.5" fill={CP} stroke="#fff" strokeWidth="1.8"/>{(v === 0 || v === 40 || v === 10) && <T x={gx(v) + (v === 40 ? 4 : 8)} y={gy(R.masseEtuve(v)) - (v === 40 ? 12 : 4)} a={v === 40 ? 'end' : 'start'} s={14} c={CP}>{nbf(R.masseEtuve(v), 2)}</T>}</g>)}
    </svg>);
}

// ══════════ 5. Recristallisation : V (mL) et température réglables ══════════
// dissousAChaud : le solide a déjà été porté à 100 °C (il recristallise blanc) ; sinon le solide brut, coloré, attend au fond
const VMAX = 200, niveau = V => 222 - 6 - V * 0.62, yT = T => 206 - T * 1.5;
export function SceneRecrist({ V, T: temp, setV, setT, tMax = 100, dissousAChaud, etroit, invite, t, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), ref = useRef(null), { prendre, gestes } = useGlisser(ref), h0 = etroit ? 34 : 0, x = 176, l = 156;
  const intact = R.BRUT.pur - R.dissous(V, 100), solide = R.BRUT.pur - R.dissous(V, temp), blanc = dissousAChaud ? Math.max(0, solide - intact) : 0, brun = solide - blanc, yl = niveau(V);
  const teinte = borner((dissousAChaud ? 1 - intact / 6 : R.dissous(V, temp) / 6) * 40 / (V + 12), 0, 0.85), bout = temp >= 96;
  const poseV = q => setV(borner(Math.round((216 - q.Y) / 0.62 / 5) * 5, 10, VMAX)), poseT = q => setT(borner(Math.round((206 - q.Y) / 1.5), 0, tMax));
  return (
    <svg ref={ref} viewBox={`0 ${-h0} 400 ${288 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} {...(setV || setT ? gestes : {})}
      aria-label={`Recristallisation : un bécher avec ${V} millilitres d’eau à ${temp} degrés. Solide au fond : ${nbf(solide, 1)} gramme${solide >= 2 ? 's' : ''}${solide > 0.05 ? (blanc > brun ? ', en cristaux blancs' : ', coloré') : ''}. Paracétamol dissous : ${nbf(6 - solide, 1)} gramme${6 - solide >= 2 ? 's' : ''}.`}>
      <VerreDefs id={id}/><rect y={-h0} width="400" height={288 + h0} fill={`url(#${id}m)`}/><rect y="262" width="400" height="26" fill={`url(#${id}p)`}/><path d="M0,262 H400" stroke="#8a6d46" strokeWidth="1.6"/>
      {temp < 15 ? <g><path d={`M${x - 112},186 L${x - 102},264 H${x + 102} L${x + 112},186 z`} fill="#dbeafe" stroke="#64748b" strokeWidth="2"/>{Array.from({ length: 20 }, (_, i) => { const g = i % 2 ? 1 : -1, y = 192 + 10 * (i % 7); return <rect key={i} x={-7} y={-7} width="14" height="14" rx="3" transform={`translate(${x + g * (91 + 9 * alea(i))} ${Math.min(y, 252)}) rotate(${90 * alea(i + 4)})`} fill="#fff" stroke="#93c5fd" strokeWidth="1.4"/>; })}<rect x={x - 96} y="228" width="192" height="32" fill="#eff6ff"/></g>
        : <g><rect x={x - 104} y="226" width="208" height="36" rx="7" fill="#475569" stroke={ENCRE} strokeWidth="1.6"/><rect x={x - 92} y="222" width="184" height="6" rx="3" fill={temp > 30 ? `rgba(239,68,68,${borner(temp / 100, 0.3, 1)})` : '#94a3b8'}/><circle cx={x + 80} cy="245" r="8" fill="#cbd5e1"/><path d={`M${x + 80},245 l${6 * Math.sin(temp / 20)},${-6 * Math.cos(temp / 20)}`} stroke={ENCRE} strokeWidth="2"/></g>}
      <Becher x={x} y={222} l={l} h={150} n={(222 - 4 - yl) / 140} id={id} grad={false} liquide={melange(teinte)} remous={bout ? 1.2 * Math.sin(8 * t) : 0}/>
      {[50, 100, 150, 200].map(v => <text key={v} x={x + l / 2 - 22} y={niveau(v) + 5} textAnchor="end" fontSize="13" fontWeight="700" fill={GRIS} {...lisible}>{v}</text>)}{[50, 100, 150, 200].map(v => <path key={`g${v}`} d={`M${x + l / 2 - 6},${niveau(v)} h-12`} stroke="#64748b" strokeWidth="1.5"/>)}
      {bout && [0, 1, 2, 3, 4, 5, 6].map(i => { const k = (t * 1.2 + i * 0.17) % 1; return <circle key={i} cx={x - 58 + i * 17} cy={214 - (208 - yl) * k} r={2 + 2 * k} fill="#fff" stroke="#94a3b8" strokeWidth="0.8"/>; })}
      {bout && [0, 1, 2].map(i => { const k = (t * 0.4 + i / 3) % 1; return <path key={i} d={`M${x - 34 + i * 34},${64 - 30 * k} q7,-7 0,-14 q-7,-7 0,-14`} fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" opacity={0.7 * (1 - k)}/>; })}
      <Tas x={x} y={217} l={brun > 0.03 ? 60 + 12 * brun : 0} h={brun > 0.03 ? 5 + 4.6 * brun : 0} coul={BRUN}/>
      <Tas x={x} y={brun > 0.03 ? 213 - 4 * brun : 217} l={blanc > 0.03 ? 62 + 12 * blanc : 0} h={blanc > 0.03 ? 4 + 4.8 * blanc : 0} coul={BLANC} graine={7}/>
      {setV && <g {...poignee('Volume d’eau', 10, VMAX, V, `${V} millilitres`, prendre(poseV), s => setV(borner(V + 5 * s, 10, VMAX)))}><rect x="30" y={yl - 24} width="60" height="48" fill="transparent"/><path d={`M52,${yl} H${x - l / 2 + 2}`} stroke={ORANGE} strokeWidth="2.6"/><Rond x={48} y={yl} vertical invite={invite === 'V'}/></g>}
      <T x={48} y={yl - 34 < 40 ? yl + 34 : yl - 24} c={ORANGE} s={15}>{V}{NB}mL</T>
      {/* thermomètre */}
      <rect x="318" y="44" width="16" height="170" rx="8" fill="#fff" stroke="#475569" strokeWidth="2"/><circle cx="326" cy="222" r="14" fill="#dc2626" stroke="#475569" strokeWidth="2"/><rect x="322" y={yT(temp)} width="8" height={214 - yT(temp)} fill="#dc2626"/>
      {[0, 20, 40, 60, 80, 100].map(v => <g key={v} opacity={v > tMax ? 0.35 : 1}><path d={`M318,${yT(v)} h-7`} stroke="#475569" strokeWidth="1.6"/><text x="307" y={yT(v) + 5} textAnchor="end" fontSize="13" fill={GRIS}>{v}</text></g>)}
      {setT ? <g {...poignee('Température', 0, tMax, temp, `${temp} degrés Celsius`, prendre(poseT), s => setT(borner(temp + 2 * s, 0, tMax)))}><rect x="304" y={yT(temp) - 24} width="64" height="48" fill="transparent"/><Rond x={350} y={yT(temp)} c={ROUGE} vertical invite={invite === 'T'}/></g> : null}
      <T x={setT ? 350 : 362} y={setT ? yT(temp) - 22 : yT(temp) + 5} c={ROUGE} s={15}>{temp}{NB}°C</T>
      <T x={x} y={281} s={14}>{solide > 0.03 ? `solide : ${nbf(solide, solide < 0.95 ? 2 : 1)} g` : 'tout est dissous'}</T>
    </svg>);
}

// ══════════ 6. Tubes de solide : ce qui reste, comparé au maximum ══════════
// tubes : [{ nom, sous, m, imp, coul }] ; max : masse maximale ; pct : rang(s) dont on écrit le rendement
const BT = 222, ECH = 19;
export function SceneTubes({ tubes, max = R.MTH, pct = [], etroit, maxWidth = 600 }) {
  const id = useId().replace(/:/g, ''), h0 = etroit ? 18 : 0, pas = 400 / tubes.length, k = ECH * R.MTH / Math.max(max, ...tubes.map(q => q.m || 0)), ym = BT - 4 - max * k, xm = tubes.length === 1 ? 318 : 200;
  return (
    <svg viewBox={`0 ${-h0} 400 ${274 + h0}`} role="img" style={{ ...SVG, ...BORD, maxWidth }} aria-label={`Masses de solide comparées à la masse maximale, ${nbf(max, 2)} grammes. ${tubes.map((q, i) => `${q.nom}${q.sous ? ` ${q.sous}` : ''} : ${nbf(q.m, 2)} grammes${pct.includes(i) ? `, soit ${Math.round(100 * q.m / max)} pour cent` : ''}`).join(' ; ')}.`}>
      <VerreDefs id={id}/><rect y={-h0} width="400" height={274 + h0} fill="#dbe6f2"/><rect y={BT} width="400" height="8" fill={`url(#${id}p)`}/>
      {tubes.map((q, i) => { const x = pas * (i + 0.5), h = q.m * k, hi = (q.imp || 0) * k; return (<g key={q.nom + i}>
        <rect x={x - 32} y={BT - 4 - h} width="64" height={h} fill={q.coul || BLANC}/>{hi > 0 && <rect x={x - 32} y={BT - 4 - h} width="64" height={hi} fill="#92400e" opacity="0.75"/>}
        {!q.vide && Array.from({ length: Math.round(h / 3) }, (_, j) => <path key={j} transform={`translate(${x - 27 + 54 * alea(j + i * 7)} ${BT - 8 - (h - 9 - hi) * alea(j + 60)}) rotate(${180 * alea(j + 20)})`} d="M-4,0 h8" stroke="#94a3b8" strokeWidth="1.3"/>)}
        <path d={`M${x - 36},${BT - 172} Q${x - 32},${BT - 170} ${x - 32},${BT - 164} V${BT - 10} Q${x - 32},${BT - 2} ${x - 24},${BT - 2} H${x + 24} Q${x + 32},${BT - 2} ${x + 32},${BT - 10} V${BT - 164} Q${x + 32},${BT - 170} ${x + 36},${BT - 172}`} fill={`url(#${id}v)`} stroke="#64748b" strokeWidth="2.2"/>
        <T x={x} y={BT - 4 - h + (h > 60 ? 38 : -8)} s={17}>{nbf(q.m, 2)}{NB}g</T>{pct.includes(i) && <T x={x} y={BT - 4 - h + (h > 60 ? 62 : -28)} s={17} c={VERT}>{Math.round(100 * q.m / max)}{NB}%</T>}
        <T x={x} y={BT + 25} s={14}>{q.nom}</T>{q.sous && <T x={x} y={BT + 42} s={13} c={GRIS} g={700}>{q.sous}</T>}</g>); })}
      <path d={`M6,${ym} H394`} stroke={ORANGE} strokeWidth="2.4" strokeDasharray="8 5"/><T x={xm} y={ym - 9} c={ORANGE} s={14.5}>maximum</T><T x={xm} y={ym + 21} c={ORANGE} s={15.5}>{nbf(max, 2)}{NB}g</T>
    </svg>);
}

// ═════════════════════ CARTES « À RETENIR » (viewBox de 300) ═════════════════════
const rangee = (y, role, n, k, cle = 'para') => <g>{Array.from({ length: n }, (_, i) => <g key={i} opacity={i < k ? 1 : 0.15}><Molecule cle={cle} role={role} x={132 + i * (cle === 'dba' && role === 3 ? 34 : 22)} y={y}/></g>)}</g>;
export const SvgCarteLimitant = () => carte(128, 'Le réactif limitant est épuisé le premier ; l’autre est en excès.', <g>
  {txt(118, 36, 'limitant', C1, 14.5, 'end')}{rangee(31, 1, 4, 0)}{txt(118, 74, 'en excès', C2, 14.5, 'end')}{rangee(69, 2, 7, 3)}{txt(118, 112, 'produit', CP, 14.5, 'end')}{rangee(107, 3, 4, 4)}{txt(228, 36, 'épuisé', C1, 14.5, 'start')}{txt(228, 112, 'maximum', CP, 14.5, 'start')}</g>);
export const SvgCarteSechage = () => carte(140, 'La masse d’un solide humide diminue à l’étuve, puis devient constante : il est sec.', <g>
  <path d="M60,16 V112 H288" fill="none" stroke={GRIS} strokeWidth="2"/><polyline points={Array.from({ length: 45 }, (_, i) => `${60 + 5 * i},${(88 - 60 * Math.exp(-i / 8)).toFixed(1)}`).join(' ')} fill="none" stroke={CP} strokeWidth="3.4"/>
  {txt(60, 12, '')}{txt(98, 30, 'humide', '#0369a1', 14.5, 'start')}{txt(284, 76, 'masse constante : sec', CP, 14.5, 'end')}{txt(48, 66, 'm', GRIS, 15)}{txt(174, 132, 'durée à l’étuve', GRIS, 14)}</g>);
const mb = (x, y, n, sol, coul, id) => <g transform={`translate(${x} ${y}) scale(0.62)`}><VerreDefs id={id}/><Becher x={0} y={0} l={96} h={100} n={n} id={id} liquide={coul}/>{sol > 0 && <Tas x={0} y={-5} l={66} h={sol} coul={BLANC}/>}</g>;
export const SvgCarteRecrist = () => carte(150, 'Recristallisation : à chaud, tout se dissout ; à froid, le produit cristallise et les impuretés restent dans l’eau.', <g>
  {txt(84, 20, 'à chaud', ROUGE, 15)}{mb(84, 100, 0.6, 0, '#e9c48e', 'rcA')}<path d="M130,72 H166 m-9,-6 l9,6 l-9,6" fill="none" stroke={ENCRE} strokeWidth="2.8"/>{txt(214, 20, 'à froid', BLEU, 15)}{mb(214, 100, 0.6, 30, '#ecd3a6', 'rcB')}
  {txt(84, 122, 'tout est dissous', ENCRE, 13.5)}{txt(214, 122, 'cristaux purs', ENCRE, 13.5)}{txt(214, 140, 'impuretés dans l’eau', '#92400e', 13)}</g>);
export const SvgCarteVolume = () => carte(150, 'Trop peu d’eau : tout ne se dissout pas. Juste assez : bon rendement. Trop d’eau : une partie du produit reste dissoute.', <g>
  {[[52, 0.25, 'trop peu', 'reste impur', 26, '#e9c48e', ROUGE], [150, 0.45, 'juste assez', 'peu de pertes', 30, '#ecd3a6', VERT], [248, 0.92, 'trop', 'produit perdu', 9, '#f3e3c5', ROUGE]].map(([x, n, a, b, s, c, k], i) => <g key={a}>{i === 0 ? null : null}{mb(x, 106, n, s, c, `rv${i}`)}{txt(x, 126, a, k, 14.5)}{txt(x, 143, b, ENCRE, 13)}</g>)}{txt(170, 22, 'volume d’eau chaude', GRIS, 14)}</g>);
export const SvgCarteCoef = () => carte(118, 'Quand l’équation consomme deux molécules d’un réactif pour une de l’autre, on compare les quantités divisées par les coefficients.', <g>
  <Molecule cle="dba" role={1} x={76} y={34}/><Molecule cle="dba" role={1} x={96} y={34}/>{txt(122, 40, '+', ENCRE, 18)}<Molecule cle="dba" role={2} x={146} y={34}/><path d="M168,34 H200 m-8,-6 l8,6 l-8,6" fill="none" stroke={ENCRE} strokeWidth="2.6"/><Molecule cle="dba" role={3} x={234} y={34}/>
  {txt(86, 68, '2 pour', C1, 15)}{txt(146, 68, '1', C2, 15)}{txt(150, 94, 'On compare n₁ divisé par 2', ENCRE, 14.5)}{txt(150, 112, 'et n₂ divisé par 1.', ENCRE, 14.5)}</g>);
