// Scènes de la simulation 71 « Puissance, effet Joule et rendement » (1G spécialité) : prise et appareils, circuit (bilan de puissance),
//  résistance dans l'eau, treuil électrique, ligne à haute tension, flux d'énergie. Dessins non à l'échelle, mouvements accélérés.
import { pointsSurFil } from "./elecOutils";
import { ORANGE, BLEU, VERT, ENCRE, GRIS, useDerive, Txt, Fl, Defs, Table, Cable, Ampoule, cadre, bouton } from "./DebitChargesScenes";
import * as M from "./puissanceJouleModele";

const { NB, nbf, entier } = M;
const mono = { fontFamily: 'ui-monospace, monospace' };
const Ecran = ({ x, y, w, h = 52, c = '#4ade80', s = 28, children }) => <g><rect x={x} y={y} width={w} height={h} rx="7" fill="#0f172a"/><text x={x + w / 2} y={y + h / 2 + s * 0.35} textAnchor="middle" fontSize={s} fontWeight="800" fill={c} style={mono}>{children}</text></g>;
const Boitier = ({ x, y, w, h, c = '#334155' }) => <rect x={x} y={y} width={w} height={h} rx="14" fill={c} stroke={ENCRE} strokeWidth="2" filter="url(#dc2-ombre)"/>;
const Courant = ({ pts, d, c = '#fdba74', s = ORANGE }) => pointsSurFil(pts, 1, d, 32).map(([x, y], j) => <circle key={j} cx={x} cy={y} r="5" fill={c} stroke={s} strokeWidth="1.6"/>);
const Chaud = ({ x, y, t, n = 4, pas = 26, o = 1 }) => Array.from({ length: n }, (_, i) => { const f = (t * 0.6 + i * 0.37) % 1; return <path key={i} d={`M${x + i * pas},${y - 26 * f} q9,-9 0,-18 q-9,-9 0,-18`} fill="none" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" opacity={o * (1 - f)}/>; });
const Btn = ({ x, y, w, h = 52, sel, on, label, children, s = 21 }) => <g {...bouton(on, label, sel)}><rect x={x} y={y} width={w} height={h} rx="12" fill={sel ? '#0369a1' : '#fff'} stroke={sel ? '#0c4a6e' : '#64748b'} strokeWidth="2.2"/><text x={x + w / 2} y={y + h / 2 + s * 0.35} textAnchor="middle" fontSize={s} fontWeight="800" fill={sel ? '#fff' : ENCRE}>{children}</text></g>;
const Pulse = ({ x, y, w, h }) => <rect className="xa-pulse" x={x} y={y} width={w} height={h} rx="16" fill="none" stroke={ORANGE} strokeWidth="4.5"/>;

// ── dessins d'appareils, centrés en (0, 0) dans un carré d'environ 170 ──
function Dessin({ id, on, t }) {
  if (id === 'lampe') return <g transform="translate(0 46) scale(1.35)"><Ampoule x={0} y={0} ecl={on ? 0.9 : 0}/></g>;
  if (id === 'ordi') return <g><rect x="-70" y="-58" width="140" height="92" rx="8" fill="#1e293b"/><rect x="-61" y="-50" width="122" height="76" fill={on ? '#38bdf8' : '#0f172a'}/>{on && [0, 1, 2].map(i => <rect key={i} x="-48" y={-36 + 18 * i} width={50 + 34 * Math.abs(Math.sin(t + i))} height="8" rx="4" fill="#fff" opacity="0.85"/>)}<path d="M-92,54 H92 L72,36 H-72 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/></g>;
  if (id === 'aspi') return <g transform={on ? `translate(${1.5 * Math.sin(t * 40)} 0)` : undefined}><path d="M-10,-6 C-60,-80 -92,-30 -76,58" fill="none" stroke="#475569" strokeWidth="11" strokeLinecap="round"/><rect x="-98" y="56" width="48" height="14" rx="6" fill="#334155"/><path d="M-26,48 V8 Q-26,-30 18,-30 Q78,-30 78,20 V48 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5"/><circle cx="-6" cy="52" r="17" fill="#1f2937"/><circle cx="60" cy="52" r="17" fill="#1f2937"/><circle cx="34" cy="2" r="13" fill="#fecaca"/>{on && <Fl x1={-132} x2={-104} y={63} c="#64748b" w={4}/>}</g>;
  if (id === 'radiateur') return <g><rect x="-80" y="-40" width="160" height="96" rx="12" fill="#f8fafc" stroke="#64748b" strokeWidth="2.5"/>{[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={-66 + i * 23} y="-28" width="14" height="72" rx="7" fill={on ? '#fb923c' : '#cbd5e1'}/>)}<path d="M-62,56 v14 M62,56 v14" stroke="#64748b" strokeWidth="8"/>{on && <Chaud x={-48} y={-48} t={t}/>}</g>;
  return <g><path d="M-48,62 L-38,-30 Q-36,-44 0,-44 Q36,-44 38,-30 L48,62 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><path d="M38,-24 Q82,-18 70,24 Q64,44 43,42" fill="none" stroke="#1f2937" strokeWidth="11"/><path d="M-38,-26 L-72,-40 L-44,-8 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2"/><rect x="-14" y="-54" width="28" height="12" rx="5" fill="#1f2937"/><rect x="-60" y="62" width="120" height="14" rx="6" fill="#1f2937"/><rect x="-9" y="-10" width="18" height="52" rx="7" fill={on ? '#bae6fd' : '#cbd5e1'} stroke="#64748b"/>{on && <><circle cx="0" cy={32 - (t * 40) % 36} r="3.5" fill="#fff"/><circle cx="-3" cy={32 - (t * 55 + 18) % 36} r="2.6" fill="#fff"/><g opacity="0.8"><Chaud x={-84} y={-44} t={t} n={1}/></g></>}</g>;
}

// ══════════ 1. Prise, wattmètre, appareil ══════════
// id : appareil branché ou null ; choisir(id) ; heures : durée affichée sous le compteur (ou null)
export function SceneMaison({ t, etroit, id, choisir, invite, ligne1, ligne2 }) {
  const a = id ? M.appareil(id) : null, d = useDerive(a ? 30 + 12 * Math.log2(a.P) : 0), W = 680;
  return (<svg viewBox={etroit ? '0 -20 680 452' : '0 0 680 432'} role="img" width="100%" style={cadre()} aria-label={a ? `Un wattmètre mesure la puissance reçue par l’appareil branché : ${a.nom}, ${a.P} watts.` : 'Une prise et un wattmètre ; aucun appareil branché.'}>
    <Defs/><Table y0={0} h={432}/>
    <Cable pts={[[92, 160], [180, 160]]}/><Cable pts={[[390, 160], [520, 160], [520, 200]]}/>{a && <><Courant pts={[[92, 160], [180, 160]]} d={d}/><Courant pts={[[390, 160], [520, 160]]} d={d}/></>}
    <g filter="url(#dc2-ombre)"><rect x="24" y="112" width="76" height="96" rx="14" fill="#f8fafc" stroke="#64748b" strokeWidth="2.5"/></g><circle cx="62" cy="160" r="30" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2"/><circle cx="50" cy="160" r="6" fill={ENCRE}/><circle cx="74" cy="160" r="6" fill={ENCRE}/><Txt x={62} y={236}>230{NB}V</Txt>
    <Boitier x={180} y={70} w={210} h={180}/><Txt x={285} y={100} s={21} c="#fff" nu>wattmètre</Txt>
    <Ecran x={196} y={112} w={178} s={33}>{a ? entier(a.P) : 0}{NB}W</Ecran>
    {ligne1 && <Ecran x={196} y={174} w={178} h={30} s={19} c="#fdba74">{ligne1}</Ecran>}{ligne2 && <Ecran x={196} y={210} w={178} h={30} s={19} c="#7dd3fc">{ligne2}</Ecran>}
    <g transform="translate(535 232)">{a ? <Dessin id={a.id} on t={t}/> : <Txt x={-10} y={0} c={GRIS} nu>rien de branché</Txt>}</g>
    {choisir && M.APPAREILS.map((p, i) => <g key={p.id}><Btn x={8 + i * (W - 16) / 5 + 3} y={352} w={(W - 16) / 5 - 6} h={64} sel={id === p.id} on={() => choisir(p.id)} label={`Brancher : ${p.nom}`} s={p.nom.length > 10 ? 19 : 21}>{p.nom}</Btn></g>)}
    {invite && <Pulse x={4} y={346} w={672} h={76}/>}
  </svg>);
}

// ══════════ 2. Un générateur et deux lampes en série : bilan de puissance ══════════
export function SceneBilan({ etroit, P1 = 8, P2 = 16, txtG, U, I }) {
  const d = useDerive(60), boucle = [[120, 130], [120, 70], [590, 70], [590, 300], [120, 300], [120, 230]];
  return (<svg viewBox={etroit ? '0 -30 680 414' : '0 -10 680 374'} role="img" width="100%" style={cadre()} aria-label={`Un générateur alimente des lampes en série.${U ? ` Tension ${U}, intensité ${I}.` : ''}`}>
    <Defs/><Table y0={-20} h={400}/><Cable pts={boucle}/><Courant pts={boucle} d={d} c="#93c5fd" s={BLEU}/>
    <Boitier x={50} y={122} w={140} h={116} c="#e2e8f0"/><Txt x={120} y={152} s={20} nu>générateur</Txt><Ecran x={62} y={164} w={116} h={40} s={23}>{U || `12${NB}V`}</Ecran><Txt x={120} y={228} s={19} c={GRIS} nu>fournit</Txt>
    {P2 === null ? <Ampoule x={360} y={70} ecl={0.9}/> : <><Ampoule x={300} y={70} ecl={0.45}/><Ampoule x={480} y={70} ecl={0.9}/></>}
    {P2 === null ? <Txt x={360} y={128}>lampe</Txt> : <><Txt x={300} y={132} c={ORANGE} s={24}>{P1}{NB}W</Txt><Txt x={480} y={132} c={ORANGE} s={24}>{P2}{NB}W</Txt><Txt x={390} y={166} c={GRIS} s={20}>puissances reçues</Txt></>}
    {I && <g><circle cx="590" cy="190" r="36" fill="#fff" stroke={ENCRE} strokeWidth="3"/><Txt x={590} y={201} s={30} nu>A</Txt><Ecran x={420} y={170} w={120} h={40} s={23} c="#fdba74">{I}</Ecran></g>}
    {txtG && <><Txt x={390} y={232} s={21}>puissance fournie par le générateur</Txt><Txt x={390} y={270} c={VERT} s={30}>{txtG}</Txt></>}
  </svg>);
}

// ══════════ 3. Une résistance chauffante dans l'eau ══════════
// I (A) ; temps : durée de chauffage atteinte (s) ou null ; regler(I), lancer()
export function SceneEau({ t, etroit, I, temps, regler, lancer, invite, mesures }) {
  const e = temps === null ? { th: M.TH0 } : M.etatEau(I, temps), on = temps !== null && temps < 300, d = useDerive(on ? 40 * I : 0), P = M.joule(M.R_PLONGEUR, I), rouge = on ? Math.min(1, P / 37) : 0;
  const boucle = [[150, 70], [300, 70], [300, 250], [420, 250], [420, 40], [110, 40], [110, 70]], hT = 40 + (e.th - M.TH0) * 9;
  return (<svg viewBox={etroit ? '0 -20 680 452' : '0 0 680 432'} role="img" width="100%" style={cadre()} aria-label={`Une résistance plongée dans l’eau, parcourue par ${nbf(I, 1)} ampère. Température : ${nbf(e.th, 1)} degrés.`}>
    <Defs/><Table y0={0} h={432}/><Cable pts={boucle}/>{on && <Courant pts={boucle} d={d} c="#93c5fd" s={BLEU}/>}
    <path d="M250,150 V334 Q250,354 270,354 H480 Q500,354 500,334 V150" fill="#f8fdff" fillOpacity="0.7"/><path d="M254,192 H496 V332 Q496,350 478,350 H272 Q254,350 254,332 Z" fill={`rgb(${Math.round(190 + 4 * (e.th - 20))},227,247)`}/>
    <path d="M300,250 q10,44 20,0 t20,0 t20,0 t20,0 t20,0 t20,0" fill="none" stroke={rouge ? `rgb(239,${Math.round(150 - 90 * rouge)},${Math.round(60 - 30 * rouge)})` : '#64748b'} strokeWidth="9" strokeLinecap="round"/>
    {on && <Chaud x={318} y={232} t={t} n={4} pas={34} o={0.4 + 0.6 * rouge}/>}
    <path d="M240,150 Q250,150 250,162 V334 Q250,354 270,354 H480 Q500,354 500,334 V162 Q500,150 510,150" fill="none" stroke="#64748b" strokeWidth="4"/>
    <g><rect x="458" y="100" width="18" height="226" rx="9" fill="#fff" stroke="#475569" strokeWidth="2.5"/><circle cx="467" cy="326" r="15" fill="#dc2626" stroke="#475569" strokeWidth="2.5"/><rect x="463" y={326 - hT} width="8" height={hT} fill="#dc2626"/></g>
    <Ecran x={490} y={84} w={150} s={29} c="#fca5a5">{nbf(e.th, 1)}{NB}°C</Ecran>
    <Boitier x={22} y={70} w={150} h={150} c="#e2e8f0"/><Txt x={97} y={100} s={20} nu>générateur</Txt><Ecran x={36} y={110} w={122} h={44} s={26}>{nbf(I, 1)}{NB}A</Ecran>
    {regler && [[-0.5, '−', 36], [0.5, '+', 100]].map(([s, l, x]) => <Btn key={l} x={x} y={162} w={58} h={48} on={() => regler(Math.max(0.5, Math.min(2.5, I + s)))} label={s > 0 ? 'Augmenter l’intensité' : 'Diminuer l’intensité'} s={32}>{l}</Btn>)}
    <Txt x={375} y={388} s={20}>résistance R = {nbf(M.R_PLONGEUR, 1)}{NB}Ω</Txt>
    <Ecran x={490} y={146} w={150} h={40} s={23}>{temps === null ? 0 : Math.round(temps)}{NB}s</Ecran>
    {lancer && <Btn x={22} y={250} w={176} h={60} on={lancer} label="Chauffer pendant 300 secondes" sel>▶ chauffer</Btn>}{invite && <Pulse x={16} y={244} w={188} h={72}/>}
    {mesures && <Txt x={340} y={420} s={21} c={ORANGE}>{mesures}</Txt>}
  </svg>);
}

// ══════════ 4. Le treuil : un moteur monte une masse ══════════
// p : fraction de la montée (0 à 1) ; m en kg
export function SceneTreuil({ etroit, m, p, lancer, invite, txtT, txtE }) {
  const on = p > 0 && p < 1, d = useDerive(on ? 46 : 0), ang = p * 900, y = 330 - 210 * p, c = 30 + m * 70;
  const boucle = [[160, 120], [250, 120], [360, 120], [360, 200], [160, 200]];
  return (<svg viewBox={etroit ? '0 -20 680 452' : '0 0 680 432'} role="img" width="100%" style={cadre()} aria-label={`Un moteur électrique monte une masse de ${nbf(m, 1)} kilogramme d’une hauteur d’un mètre.`}>
    <Defs/><Table y0={0} h={432}/><Cable pts={boucle}/>{on && <Courant pts={boucle} d={d}/>}
    <Boitier x={22} y={84} w={152} h={150} c="#e2e8f0"/><Txt x={98} y={112} s={20} nu>générateur</Txt><Ecran x={36} y={122} w={124} h={44} s={25}>{nbf(M.MOTEUR.U, 1)}{NB}V</Ecran><Ecran x={36} y={174} w={124} h={44} s={25} c="#fdba74">{on || p >= 1 ? nbf(M.MOTEUR.I, 2) : '0,00'}{NB}A</Ecran>
    <Boitier x={290} y={90} w={140} h={140}/><g transform={`translate(360 160) rotate(${ang})`}><circle r="48" fill="#94a3b8" stroke={ENCRE} strokeWidth="3"/>{[0, 60, 120].map(a => <path key={a} d="M-42,0 H42" stroke="#475569" strokeWidth="7" transform={`rotate(${a})`}/>)}<circle r="10" fill={ENCRE}/></g><Txt x={360} y={262}>moteur</Txt>
    <path d={`M360,112 L548,62`} stroke="#57534e" strokeWidth="4"/><path d={`M572,70 V${y}`} stroke="#57534e" strokeWidth="4"/>
    <path d="M540,400 V40 H640" fill="none" stroke="#475569" strokeWidth="10"/><circle cx="560" cy="70" r="14" fill="#cbd5e1" stroke={ENCRE} strokeWidth="3"/>
    <path d={`M${572 - c / 2},${y + 14} h${c} l6,${c * 0.8} h${-c - 12} z`} fill="#64748b" stroke={ENCRE} strokeWidth="2.5"/><circle cx="572" cy={y + 7} r="8" fill="none" stroke={ENCRE} strokeWidth="3.5"/><Txt x={572} y={y + 20 + c * 0.42} s={19} c="#fff" nu>{nbf(m, 1)}{NB}kg</Txt>
    <path d="M500,344 V134" stroke={GRIS} strokeWidth="2.5"/><path d="M490,344 h20 M490,134 h20" stroke={GRIS} strokeWidth="3"/><Txt x={488} y={246} a="end">1,0{NB}m</Txt>
    {txtT && <Ecran x={22} y={262} w={152} h={44} s={25}>{txtT}</Ecran>}{txtE && <><Txt x={372} y={356} s={20}>énergie utile reçue par la masse</Txt><Txt x={372} y={388} s={28} c={VERT}>{txtE}</Txt></>}
    {lancer && <Btn x={22} y={316} w={152} h={56} on={lancer} label="Faire monter la masse" sel>▶ monter</Btn>}{invite && <Pulse x={16} y={310} w={164} h={68}/>}
  </svg>);
}

// ══════════ 5. La ligne à haute tension ══════════
const TENSIONS = [63, 225, 400];
export function SceneLigne({ t, etroit, P = 100, U, L = 100, choisir, invite, cacher }) {
  const l = M.ligne(P, U, L), part = Math.min(1, l.part), d = useDerive(30 + l.I / 20), chaud = Math.min(1, part * 4);
  const coul = `rgb(${Math.round(30 + 209 * chaud)},${Math.round(58 + 10 * chaud)},${Math.round(95 - 30 * chaud)})`, fil = [[112, 190], [220, 150], [340, 190], [460, 150], [570, 190]];
  return (<svg viewBox={etroit ? '0 -20 680 432' : '0 0 680 412'} role="img" width="100%" style={cadre(620, '#e0f2fe')} aria-label={`Une ligne de ${L} kilomètres sous ${U} kilovolts transporte ${P} mégawatts d’une centrale vers une ville.`}>
    <Defs/><rect x="0" y="306" width="680" height="126" fill="#bbf7d0"/>
    <g filter="url(#dc2-ombre)"><path d="M18,308 V220 H112 V308 Z" fill="#94a3b8"/><path d="M34,220 L40,150 H64 L70,220 Z" fill="#64748b"/></g>{[0, 1, 2].map(i => { const f = (t * 0.25 + i / 3) % 1; return <circle key={i} cx={52 + 22 * f} cy={140 - 52 * f} r={9 + 13 * f} fill="#fff" opacity={0.85 * (1 - f)}/>; })}
    {[220, 460].map(x => <g key={x} stroke="#475569" strokeWidth="4" fill="none"><path d={`M${x - 30},306 L${x},140 L${x + 30},306 M${x - 22},262 L${x + 16},212 M${x + 22},262 L${x - 16},212 M${x - 32},150 H${x + 32}`}/></g>)}
    <g filter="url(#dc2-ombre)">{[[566, 240, 34], [600, 206, 38], [638, 256, 30]].map(([x, y, w]) => <g key={x}><rect x={x} y={y} width={w} height={308 - y} fill="#475569"/>{[0, 1, 2].map(j => y + 12 + j * 20 < 296 && <rect key={j} x={x + 7} y={y + 10 + j * 20} width={w - 14} height="9" fill="#fde047"/>)}</g>)}</g>
    <polyline points={fil.map(q => q.join(',')).join(' ')} fill="none" stroke={coul} strokeWidth="7" strokeLinejoin="round"/><Courant pts={fil} d={d} c="#fef3c7" s={coul}/>
    {chaud > 0.05 && <Chaud x={150} y={148} t={t} n={5} pas={88} o={chaud}/>}
    <Txt x={65} y={340} s={20}>centrale</Txt><Txt x={610} y={340} s={20}>ville</Txt>
    <Txt x={340} y={40} s={23}>{P}{NB}MW transportés sur {L}{NB}km</Txt>
    <Txt x={340} y={72} s={23} c={ORANGE}>{cacher ? 'pertes : ?' : `I = ${entier(l.I)}${NB}A · pertes : ${M.nb(l.perte, 2)}${NB}MW (${M.nb(100 * part, 2)}${NB}%)`}</Txt>
    {choisir ? TENSIONS.map((v, i) => <Btn key={v} x={110 + i * 160} y={354} w={140} sel={v === U} on={() => choisir(v)} label={`Tension de la ligne : ${v} kilovolts`}>{v}{NB}kV</Btn>) : <Txt x={340} y={386} s={25} c={BLEU}>U = {U}{NB}kV</Txt>}
    {invite && <Pulse x={104} y={348} w={472} h={64}/>}
  </svg>);
}

// ══════════ Flux d'énergie : la largeur des flèches suit la valeur ══════════
export function Flux({ recu, utile, nomR = 'reçu', nomU = 'utile', nomP = 'perdu', txtR, txtU, txtP }) {
  const h = 74, hu = Math.max(4, h * utile / recu), hp = Math.max(4, h - hu);
  return (<svg viewBox="0 -24 340 200" role="img" aria-label={`Bilan : ${nomR} ${txtR}, ${nomU} ${txtU}, ${nomP} ${txtP}.`} style={{ width: '100%', maxWidth: 440, display: 'block', margin: '0 auto' }}>
    <path d={`M6,40 H140 V${40 + hu} H6 Z`} fill="#f59e0b"/><path d={`M6,${40 + hu} H140 V${40 + h} H6 Z`} fill="#f59e0b"/>
    <path d={`M140,40 H270 V${32} L300,${40 + hu / 2} L270,${48 + hu} V${40 + hu} H140 Z`} fill={VERT}/>
    <path d={`M140,${40 + hu} C200,${40 + hu} 200,118 200,140 H${190} L${200 + hp / 2},166 L${210 + hp},140 H${200 + hp} C${200 + hp},100 190,${40 + h} 140,${40 + h} Z`} fill="#ef4444"/>
    <text x="8" y="20" fontSize="16" fontWeight="800" fill="#b45309">{nomR}</text><text x="8" y="136" fontSize="17" fontWeight="800" fill="#b45309">{txtR}</text>
    <text x="332" y="20" textAnchor="end" fontSize="16" fontWeight="800" fill={VERT}>{nomU} : {txtU}</text>
    <text x={226 + hp} y="134" fontSize="16" fontWeight="800" fill="#b91c1c">{nomP}</text><text x={226 + hp} y="156" fontSize="16" fontWeight="800" fill="#b91c1c">{txtP}</text>
  </svg>);
}
