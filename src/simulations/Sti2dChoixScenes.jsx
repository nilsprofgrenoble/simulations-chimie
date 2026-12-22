// Scènes, cartes et schémas d'exercices de la simulation 480 « Pile ou accumulateur ? » (terminale STI2D). Outils de dessin : Sti2dPileCommun.jsx.
import { Pole, T, SVG, haut, borner, reste, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti2dChoixModele";

const { NB, nbf } = M;
const FOND = '#f8fafc';
const Cadre = ({ H, etroit, label, children, max = 540, data, fond = FOND }) => <svg viewBox={`0 ${-haut(etroit)} 460 ${H + haut(etroit)}`} role="img" data-scene={data} style={{ ...SVG, maxWidth: max, background: fond }} aria-label={label}>{children}</svg>;

// ══════════ Les éléments, dessinés ══════════
// Pile ou accumulateur AA, debout : x, y = coin haut gauche
const AA = ({ x, y, w, h, c }) => <g><rect x={x + w * 0.3} y={y - h * 0.09} width={w * 0.4} height={h * 0.1} fill="#94a3b8"/><rect x={x} y={y} width={w} height={h} rx={w * 0.2} fill={c} stroke="#1e293b" strokeWidth={Math.min(1.4, w * 0.09)}/><rect x={x} y={y} width={w} height={h * 0.22} rx={w * 0.2} fill="#e2e8f0" opacity="0.85"/><rect x={x + w * 0.18} y={y + h * 0.25} width={w * 0.16} height={h * 0.65} fill="#fff" opacity="0.35"/></g>;
const Plomb = ({ x, y, w, h }) => <g><rect x={x + w * 0.1} y={y - h * 0.09} width={w * 0.14} height={h * 0.1} fill={ROUGE}/><rect x={x + w * 0.76} y={y - h * 0.09} width={w * 0.14} height={h * 0.1} fill={ENCRE}/><rect x={x} y={y} width={w} height={h} rx="2" fill="#475569" stroke="#0f172a" strokeWidth="1.2"/><rect x={x + w * 0.1} y={y + h * 0.3} width={w * 0.8} height={h * 0.42} rx="1.5" fill="#f8fafc"/><rect x={x + w * 0.16} y={y + h * 0.44} width={w * 0.68} height={h * 0.14} fill="#f59e0b"/></g>;
const Pack = ({ x, y, w, h, c }) => <g><rect x={x} y={y} width={w} height={h} rx={h * 0.28} fill="#1f2937" stroke="#0f172a" strokeWidth="1.6"/><rect x={x + w * 0.08} y={y + h * 0.3} width={w * 0.66} height={h * 0.4} rx="2" fill={c}/><circle cx={x + w * 0.87} cy={y + h * 0.5} r={h * 0.14} fill="#22c55e"/></g>;
// La solution à sa taille (180 unités pour 1 m), posée : cx = milieu, bas = dessous. k = part déjà posée (0 à 1)
export function Charge({ type, serie, rangees, cx, bas, k = 1 }) {
  const n = serie * rangees, vus = Math.round(n * borner(k)), out = [];
  if (type === 'alcaline' || type === 'nimh') {
    const col = Math.min(serie, 36), lg = Math.max(1, Math.ceil(n / col)), w = 2.6, pas = Math.min(2.7, 110 / col), dy = Math.min(9, 54 / lg), x0 = cx - col * pas / 2;
    for (let i = 0; i < vus; i++) { const l = Math.floor(i / col), c = i % col; out.push(<AA key={i} x={x0 + c * pas} y={bas - (l + 1) * dy + 0.4} w={Math.min(w, pas - 0.2)} h={dy - 0.8} c={M.TYPES[type].couleur}/>); }
  } else if (type === 'plomb') {
    for (let i = 0; i < vus; i++) out.push(<Plomb key={i} x={cx - Math.min(serie, 4) * 14 + (i % 4) * 28} y={bas - 18 * (Math.floor(i / 4) + 1)} w={27} h={17}/>);
  } else if (vus > 0) {
    const [w, h] = type === 'nmc' ? [63, 16] : [66, 22], f = Math.sqrt(Math.max(0.25, n / (type === 'nmc' ? 10 : 12)));
    out.push(<Pack key="p" x={cx - w * f / 2} y={bas - h * f} w={w * f} h={h * f} c={M.TYPES[type].couleur}/>);
  }
  return <g>{out}</g>;
}

// ══════════ 1. Le vélo (ou un autre engin) sur la balance ══════════
const Roue = ({ x, y, r, a = 0 }) => <g><circle cx={x} cy={y} r={r} fill="none" stroke="#1f2937" strokeWidth={r > 30 ? 8 : 6}/><circle cx={x} cy={y} r={r - 7} fill="none" stroke="#cbd5e1" strokeWidth="2.5"/><g transform={`translate(${x} ${y}) rotate(${a})`}>{Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="0" x2={(r - 8) * Math.cos(i * Math.PI / 6)} y2={(r - 8) * Math.sin(i * Math.PI / 6)} stroke="#94a3b8" strokeWidth="1.2"/>)}</g><circle cx={x} cy={y} r="6" fill="#475569"/></g>;
const SOL = 262;
function Engin({ objet, a, porte }) {
  if (objet === 'trottinette') return <g><Roue x={118} y={SOL - 24} r={20} a={a}/><Roue x={340} y={SOL - 24} r={20} a={a}/><path d={`M112,${SOL - 40} H310 L322,${SOL - 28}`} fill="none" stroke="#1d4ed8" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/><path d={`M338,${SOL - 26} L306,90`} stroke="#334155" strokeWidth="8" strokeLinecap="round"/><path d="M288,90 H330" stroke="#1f2937" strokeWidth="10" strokeLinecap="round"/><path d={`M118,${SOL - 44} V${porte} M80,${porte + 3} H170 M160,${porte + 3} V${SOL - 40}`} stroke="#64748b" strokeWidth="5" fill="none"/></g>;
  if (objet === 'fauteuil') return <g><Roue x={150} y={SOL - 58} r={54} a={a}/><Roue x={320} y={SOL - 23} r={19} a={a}/><path d={`M120,96 L150,190 H270 V${SOL - 34} H320`} fill="none" stroke="#1d4ed8" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round"/><path d="M126,96 L152,182 H262" stroke="#1f2937" strokeWidth="16" strokeLinecap="round" fill="none"/><path d="M150,150 H240 V180" stroke="#334155" strokeWidth="6" fill="none"/><path d={`M270,${SOL - 34} L296,${SOL - 8} H326`} stroke="#334155" strokeWidth="6" fill="none"/><path d={`M80,${porte + 3} H170 M118,94 L92,${porte + 3}`} stroke="#64748b" strokeWidth="5"/></g>;
  if (objet === 'balise') return <g><path d={`M180,${SOL - 6} L198,150 H302 L320,${SOL - 6} Z`} fill="#facc15" stroke="#854d0e" strokeWidth="3"/><path d="M188,212 H312" stroke="#854d0e" strokeWidth="3"/><path d="M222,150 L242,108 H258 L278,150 M232,130 H268" stroke="#475569" strokeWidth="6" fill="none"/><rect x="236" y="96" width="28" height="14" rx="6" fill={Math.floor(a / 40) % 2 ? '#fde047' : '#fee2e2'} stroke="#854d0e" strokeWidth="2.5"/><path d={`M80,${porte + 3} H170 V${SOL - 6} M86,${porte + 3} V${SOL - 6}`} stroke="#64748b" strokeWidth="5" fill="none"/></g>;
  const R = 56, y = SOL - R - 2;
  return <g><Roue x={116} y={y} r={R} a={a}/><Roue x={336} y={y} r={R} a={a}/>
    <g fill="none" stroke="#1d4ed8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"><path d={`M116,${y} L212,${y + 4} L188,128 Z`} strokeWidth="6"/><path d={`M188,128 L300,122 M212,${y + 4} L186,114`}/><path d={`M296,104 L308,146 L336,${y}`}/><path d={`M305,140 L212,${y + 4}`}/></g>
    <path d="M297,108 L293,94 L314,88" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/><path d="M164,111 Q186,102 208,109 L204,117 H172 Z" fill="#1f2937"/>
    <circle cx="212" cy={y + 4} r="13" fill="#e2e8f0" stroke="#334155" strokeWidth="2.6"/><path d={`M200,${y + 18} L224,${y - 10}`} stroke="#334155" strokeWidth="5" strokeLinecap="round"/>
    {/* porte-bagages */}
    <path d={`M74,${porte + 3} H164 M96,${porte + 3} L116,${y} M150,${porte + 3} L116,${y} M164,${porte + 3} L184,134`} stroke="#475569" strokeWidth="5" fill="none" strokeLinecap="round"/></g>;
}
// Gros plan : les éléments vus de face, comptés
function GrosPlan({ type, serie, rangees, k }) {
  const n = serie * rangees, vus = Math.round(n * borner(k)), W = 222, x0 = 228, t = M.TYPES[type];
  const col = type === 'alcaline' || type === 'nimh' ? serie : Math.min(serie, 12), lg = Math.ceil(n / col), pas = Math.min(type === 'plomb' ? 56 : 24, (W - 14) / col), h = Math.min(type === 'plomb' ? 34 : 38, 56 / lg), x = x0 + (W - col * pas) / 2;
  const out = [];
  for (let i = 0; i < Math.min(vus, 240); i++) { const X = x + (i % col) * pas, Y = 30 + Math.floor(i / col) * h; out.push(type === 'plomb' ? <Plomb key={i} x={X + 2} y={Y + 4} w={pas - 4} h={h - 6}/> : type === 'alcaline' || type === 'nimh' ? <AA key={i} x={X + pas * 0.1} y={Y + 2} w={pas * 0.8} h={h - 3} c={t.couleur}/> : <g key={i}><AA x={X + pas * 0.08} y={Y + 3} w={pas * 0.84} h={h - 5} c={t.couleur}/></g>); }
  return <g><rect x={x0} y="4" width={W} height="84" rx="10" fill="#fff" stroke="#94a3b8" strokeWidth="1.5"/><T x={x0 + W / 2} y={22} s={15} c={t.couleur} halo={false}>{type === 'nmc' || type === 'lfp' ? `${n} éléments dans le boîtier` : type === 'plomb' ? `${n} batterie${n > 1 ? 's' : ''} de 12 V` : `${rangees} rangée${rangees > 1 ? 's' : ''} de ${serie}`}</T>{out}</g>;
}
// type null : porte-bagages vide ; k : part des éléments posés ; chiffres : false = masse à trouver
export function SceneParc({ type = null, serie = 0, rangees = 1, k = 1, objet = 'velo', etroit, chiffres = true, plan = true, a = 0, maxWidth = 540 }) {
  const porte = 140, b = type ? M.batterie(type, serie, rangees) : null, m = b ? b.m * borner(k) : 0;
  const nom = { velo: 'Un vélo électrique', trottinette: 'Une trottinette', fauteuil: 'Un fauteuil roulant', balise: 'Une balise en mer' }[objet];
  return (
    <Cadre H={316} etroit={etroit} max={maxWidth} data="parc" fond="#eaf5fc" label={`${nom} sur une balance${b ? `, avec, à leur taille : ${M.TYPES[type].nom}, ${b.n} élément(s)${chiffres ? `, ${nbf(b.m, 1)} kilogrammes` : ''}` : ''}.`}>
      <Engin objet={objet} a={a} porte={porte}/>
      {b && <Charge type={type} serie={serie} rangees={rangees} cx={118} bas={porte} k={k}/>}
      <path d={`M40,${SOL} H420 L438,${SOL + 16} H22 Z`} fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round"/><rect x="22" y={SOL + 16} width="416" height="36" rx="6" fill="#475569" stroke="#1e293b" strokeWidth="2"/>
      <rect x="128" y={SOL + 20} width="204" height="28" rx="5" fill="#cfe3d4" stroke="#0f172a" strokeWidth="2"/><text x="230" y={SOL + 40} textAnchor="middle" fontSize="18" fontWeight="800" fill="#14231a" fontFamily="ui-monospace, Menlo, Consolas, monospace">{chiffres ? `${nbf(m, 1)} kg` : '? kg'}</text>
      <T x={34} y={SOL + 40} a="start" s={15} c="#f8fafc" halo={false}>balance</T>
      {b && plan && <><GrosPlan type={type} serie={serie} rangees={rangees} k={k}/><path d={`M228,70 L${150},${porte - 26}`} stroke={GRIS} strokeWidth="1.6" strokeDasharray="5 4"/></>}
    </Cadre>);
}

// ══════════ 2. Quatre objets : pile ou accumulateur ? ══════════
const Case = ({ x, y, titre, sous, ok, children, reponse }) => <g transform={`translate(${x} ${y})`}><rect width="218" height="128" rx="12" fill="#fff" stroke={reponse && ok ? ORANGE : '#cbd5e1'} strokeWidth={reponse && ok ? 3.5 : 1.5}/>{children}<T x={109} y={104} s={16} halo={false}>{titre}</T><T x={109} y={121} s={15} w={600} c={GRIS} halo={false}>{sous}</T></g>;
export function SceneTri({ t = 0, etroit, reponse = false }) {
  const u = reste(t / 4, 1);
  const jauge = (x, y) => <g><rect x={x} y={y} width="36" height="16" rx="3" fill="#fff" stroke="#334155" strokeWidth="2"/><rect x={x + 36} y={y + 4} width="3" height="8" fill="#334155"/><rect x={x + 2} y={y + 2} width={32 * u} height="12" fill="#22c55e"/></g>;
  return (
    <Cadre H={270} etroit={etroit} data="tri" label="Quatre objets : un téléphone posé sur son chargeur, une batterie de voiture rechargée en roulant, une montre à pile bouton, une brosse à dents électrique sur son socle.">
      <Case reponse={reponse} x={8} y={4} titre="téléphone" sous="chargé chaque nuit"><rect x="88" y="10" width="42" height="74" rx="8" fill="#1f2937"/><rect x="93" y="17" width="32" height="58" rx="3" fill="#dbeafe"/>{jauge(90, 38)}<path d="M109,84 q0,10 40,6" stroke="#334155" strokeWidth="3" fill="none"/></Case>
      <Case reponse={reponse} x={234} y={4} titre="batterie de voiture" sous="rechargée en roulant"><rect x="66" y="30" width="86" height="52" rx="6" fill="#334155"/><rect x="76" y="22" width="14" height="9" fill="#94a3b8"/><rect x="128" y="22" width="14" height="9" fill="#94a3b8"/><Pole x={84} y={46} r={8}/><Pole x={134} y={46} plus r={8}/>{jauge(91, 58)}</Case>
      <Case reponse={reponse} x={8} y={138} titre="montre" sous="pile changée tous les 3 ans" ok><path d="M96,6 h26 l4,18 h-34 Z M92,72 h34 l-4,16 h-26 Z" fill="#7c4a2d"/><circle cx="109" cy="48" r="30" fill="#fff" stroke="#475569" strokeWidth="5"/><path d={`M109,48 L109,30 M109,48 L${109 + 20 * Math.sin(t)},${48 - 20 * Math.cos(t)}`} stroke={ENCRE} strokeWidth="3" strokeLinecap="round"/></Case>
      <Case reponse={reponse} x={234} y={138} titre="brosse à dents" sous="posée sur son socle"><rect x="80" y="74" width="58" height="12" rx="5" fill="#94a3b8"/><rect x="98" y="22" width="22" height="54" rx="9" fill="#e2e8f0" stroke="#334155" strokeWidth="2"/><rect x="106" y="4" width="6" height="20" fill="#cbd5e1"/><rect x="103" y="2" width="18" height="7" rx="2" fill="#38bdf8"/>{jauge(91, 44)}</Case>
    </Cadre>);
}

// ══════════ 3. La batterie du vélo, son étiquette, et ce qu'elle débite ══════════
// h : heures écoulées (0 à 11) à 1,0 A ; null : étiquette seule
export function SceneEtiquette({ h = null, t = 0, etroit }) {
  const n = h === null ? 1 : 1 - h / 11, flux = reste(t * 46, 34);
  return (
    <Cadre H={h === null ? 150 : 250} etroit={etroit} data="etiquette" label={h === null ? 'Batterie de vélo et son étiquette : 36 volts, 11 ampères-heures, lithium-ion.' : `La batterie débite 1,0 ampère. Après ${Math.round(h)} heures, il reste ${Math.round(n * 11)} ampères-heures.`}>
      <rect x="40" y="16" width="380" height="118" rx="34" fill="#1f2937" stroke="#0f172a" strokeWidth="3"/><rect x="66" y="34" width="248" height="82" rx="8" fill="#f8fafc"/>
      <T x={190} y={62} s={16} halo={false}>batterie lithium-ion</T><T x={190} y={100} s={30} halo={false} c={BLEU}>36 V{NB}{NB}11 Ah</T>
      <rect x="338" y="36" width="44" height="78" rx="6" fill="#fff" stroke="#94a3b8" strokeWidth="2"/><rect x="342" y={40 + 70 * (1 - n)} width="36" height={70 * n} rx="3" fill={n > 0.2 ? '#22c55e' : '#f59e0b'}/>
      {h !== null && <g>
        <path d="M400,134 C420,176 380,180 340,180" fill="none" stroke="#334155" strokeWidth="5"/>{h < 10.9 && Array.from({ length: 3 }, (_, i) => <circle key={i} cx={398 - ((flux + i * 34) % 90) * 0.6} cy={176} r="5" fill={VERT}/>)}
        <circle cx="306" cy="180" r="32" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/><g transform={`translate(306 180) rotate(${h < 10.9 ? t * 180 : 0})`}>{[0, 60, 120, 180, 240, 300].map(a => <rect key={a} x="-5" y="-27" width="10" height="15" rx="2" fill="#b4562a" transform={`rotate(${a})`}/>)}<circle r="9" fill="#475569"/></g>
        <T x={28} y={172} a="start" c={ORANGE}>I = 1,0 A</T><T x={28} y={200} a="start">durée : {Math.floor(h + 0.001)} h</T>
        {Array.from({ length: 11 }, (_, i) => <g key={i}><rect x={28 + i * 37} y="216" width="34" height="26" rx="4" fill={i < Math.floor(h + 0.001) ? '#22c55e' : '#fff'} stroke="#475569" strokeWidth="1.5"/><T x={45 + i * 37} y={234} s={15} halo={false}>{i + 1}</T></g>)}
      </g>}
    </Cadre>);
}

// ══════════ 4. L'énergie passe de la batterie au moteur ══════════
export function SceneEnergie({ u = 0, etroit, unite = 'Wh', valeur = null }) {
  return (
    <Cadre H={170} etroit={etroit} data="energie" label={`La batterie se vide dans le moteur.${valeur ? ` Énergie transférée : ${valeur} ${unite}.` : ''}`}>
      <rect x="20" y="30" width="110" height="110" rx="14" fill="#1f2937" stroke="#0f172a" strokeWidth="3"/><rect x="34" y="44" width="82" height="82" rx="6" fill="#fff"/><rect x="38" y={48 + 74 * u} width="74" height={74 * (1 - u)} rx="4" fill="#22c55e"/><T x={75} y={20}>batterie</T>
      {[0, 1, 2, 3].map(i => { const v = reste(u * 8 + i / 4, 1); return u < 0.999 && <path key={i} transform={`translate(${140 + 150 * v} 86)`} d="M-14,-10 h16 v-7 l18,17 l-18,17 v-7 h-16 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.2"/>; })}
      <circle cx="380" cy="86" r="50" fill="#cbd5e1" stroke="#334155" strokeWidth="4"/><g transform={`translate(380 86) rotate(${u * 2200})`}>{[0, 60, 120, 180, 240, 300].map(a => <rect key={a} x="-8" y="-42" width="16" height="24" rx="3" fill="#b4562a" transform={`rotate(${a})`}/>)}<circle r="14" fill="#475569"/></g><T x={380} y={20}>moteur</T>
      <T x={230} y={140} c={ORANGE} s={17}>{valeur === null ? `énergie : ? ${unite}` : `énergie : ${valeur} ${unite}`}</T>
    </Cadre>);
}

// ══════════ 5. Éléments en série ══════════
export function SceneSerie({ n = 1, etroit, t = 0 }) {
  const U = n * 3.6, l = Math.min(34, 420 / Math.max(n, 1)), x0 = 230 - n * l / 2, bon = n === 10;
  return (
    <Cadre H={196} etroit={etroit} data="serie" label={`${n} élément(s) de 3,6 volts en série : ${nbf(U, 1)} volts et 11 ampères-heures.`}>
      {Array.from({ length: n }, (_, i) => <g key={i}><rect x={x0 + i * l + 3} y="34" width={l - 6} height="66" rx="4" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.8"/><rect x={x0 + i * l + l / 2 - 4} y="27" width="8" height="8" fill="#94a3b8"/>{i < n - 1 && <path d={`M${x0 + i * l + l / 2},27 v-9 h${l * 0.55} v88 h${l * 0.45}`} fill="none" stroke="#f59e0b" strokeWidth="2.5"/>}<circle cx={x0 + i * l + l / 2} cy={46 + reste(t * 20 + i * 9, 44)} r="3" fill="#fff" opacity="0.7"/></g>)}
      <rect x="140" y="120" width="180" height="42" rx="8" fill="#cfe3d4" stroke={bon ? VERT : '#0f172a'} strokeWidth={bon ? 3.5 : 2.5}/><text x="230" y="150" textAnchor="middle" fontSize="26" fontWeight="800" fill="#14231a" fontFamily="ui-monospace, Menlo, Consolas, monospace">{nbf(U, 1)} V</text>
      <T x={230} y={186} c={VIOLET}>capacité : 11 Ah, comme un seul élément</T>
    </Cadre>);
}

// ══════════ 6. Des rangées de piles ══════════
export function SceneRangees({ r = 1, etroit, total = true }) {
  return (
    <Cadre H={62 + 4 * 46 + 8} etroit={etroit} data="rangees" label={`${r} rangée(s) de 24 piles en série : 36 volts, ${nbf(2.5 * r, 1)} ampères-heures${total ? `, ${90 * r} wattheures` : ''}.`}>
      <T x={230} y={20} c={BLEU}>{`${r} rangée${r > 1 ? 's' : ''} de 24 piles de 1,5 V`}</T><T x={230} y={44} s={15} w={600} c={GRIS}>{`36 V, ${nbf(2.5 * r, 1)} Ah${total ? `, ${90 * r} Wh` : ''}`}</T>
      {Array.from({ length: 4 }, (_, j) => <g key={j} opacity={j < r ? 1 : 0.12}>{Array.from({ length: 24 }, (_, i) => <AA key={i} x={14 + i * 18} y={62 + j * 46} w={14} h={36} c="#b45309"/>)}</g>)}
    </Cadre>);
}

// ══════════ 7. La place prise : volumes à l'échelle ══════════
export function SceneVolumes({ montre = false, t = 0, etroit }) {
  const L = [['plomb', 360 / 104], ['NiMH', 360 / 280], ['LFP', 360 / 300], ['NMC', 360 / 580]];
  return (
    <Cadre H={210} etroit={etroit} data="volumes" label={`Volume des éléments qui stockent 360 wattheures : ${L.slice(montre ? 0 : 1).map(([n, v]) => `${n} ${nbf(v, 1)} litres`).join(', ')}.`}>
      <T x={230} y={20} s={16}>volume des éléments pour 360 Wh</T>
      {L.map(([n, v], i) => { const c = 66 * Math.cbrt(v), x = 62 + i * 112, y = 170, d = c * 0.24, m = i > 0 || montre, k = borner(t * 1.2 - i * 0.35); return <g key={n} transform={`translate(0 ${-(1 - k) * 30})`} opacity={k}><path d={`M${x - c / 2},${y - c} l${d},${-d} h${c} l${-d},${d} Z`} fill="#94a3b8" stroke="#334155" strokeWidth="1.5"/><path d={`M${x + c / 2},${y - c} l${d},${-d} v${c} l${-d},${d} Z`} fill="#475569" stroke="#334155" strokeWidth="1.5"/><rect x={x - c / 2} y={y - c} width={c} height={c} fill={['#64748b', '#0f766e', '#6d28d9', '#1d4ed8'][i]} stroke="#1e293b" strokeWidth="2"/><T x={x + d / 4} y={y + 20}>{n}</T><T x={x + d / 4} y={y + 38} s={15} c={ORANGE}>{m ? `${nbf(v, 1)} L` : '? L'}</T></g>; })}
    </Cadre>);
}

// ══════════ 8. Trois ans de recharges ══════════
const DUREES = [['plomb', '#475569'], ['NiMH', '#0f766e'], ['NMC', '#1d4ed8'], ['LFP', '#6d28d9']];
export function SceneCycles({ jour = 0, etroit }) {
  return (
    <Cadre H={232} etroit={etroit} data="cycles" label={`Après ${jour} recharges. Le plomb atteint sa fin de vie vers 200 cycles, le NiMH entre 300 et 800, le lithium NMC entre 1000 et 2300, le lithium LFP après plus de 2000.`}>
      <T x={230} y={24} s={18} c={ORANGE}>{`${jour} recharge${jour > 1 ? 's' : ''}`}</T>
      {DUREES.map(([n, c], i) => { const y = 46 + i * 44, mini = [200, 300, 1000, 2000][i], maxi = [200, 800, 2300, 2700][i], X = v => 84 + 356 * v / 2700, use = jour >= maxi, doute = jour >= mini && !use; return <g key={n}>
        <T x={76} y={y + 19} a="end">{n}</T><rect x={84} y={y + 4} width={356} height={22} rx="5" fill="#e2e8f0"/><rect x={84} y={y + 4} width={X(mini) - 84} height={22} rx="5" fill={c}/>{maxi > mini && <rect x={X(mini)} y={y + 4} width={X(maxi) - X(mini)} height={22} fill={c} opacity="0.4"/>}
        <line x1={X(jour)} x2={X(jour)} y1={y} y2={y + 30} stroke={ORANGE} strokeWidth="3.5"/>{(use || doute) && <T x={436} y={y + 20} a="end" s={15} c={use ? ROUGE : ORANGE}>{use ? 'usée' : 'affaiblie ?'}</T>}
      </g>; })}
      <T x={230} y={226} s={15} w={600} c={GRIS}>barre pleine : durée de vie sûre ; pâle : selon l’usage</T>
    </Cadre>);
}

// ══════════ 9. Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14} halo={false} {...p}/>;
export const SvgCartePile = () => (
  <div><svg viewBox="0 -26 300 176" role="img" style={CARTE} aria-label="Une pile s’utilise une fois. Un accumulateur se recharge : un chargeur inverse sa réaction.">
    <C x={74} y={16} s={16}>pile</C><AA x={60} y={36} w={28} h={66} c="#b45309"/><C x={74} y={128} w={600}>un seul usage</C><line x1="150" x2="150" y1="4" y2="140" stroke="#cbd5e1" strokeWidth="2"/>
    <C x={226} y={16} s={16}>accumulateur</C><AA x={212} y={36} w={28} h={66} c="#0f766e"/><path d="M196,50 q-16,20 0,40 m0,0 l-10,-2 m10,2 l1,-10 M256,90 q16,-20 0,-40 m0,0 l10,2 m-10,-2 l-1,10" fill="none" stroke={VERT} strokeWidth="3"/><C x={226} y={128} w={600}>se recharge</C>
  </svg></div>);
export const SvgCarteEnergie = () => (
  <div><svg viewBox="0 -26 300 190" role="img" style={CARTE} aria-label="Énergie stockée E égale tension U fois quantité d’électricité Q. Avec U en volts et Q en ampères-heures, E est en wattheures.">
    <rect x="70" y="6" width="160" height="44" rx="10" fill="#fff" stroke={ORANGE} strokeWidth="3"/><C x={150} y={36} s={22} c={ORANGE}>E = U × Q</C>
    {[['U', 'tension', 'V'], ['Q', 'capacité', 'Ah'], ['E', 'énergie', 'Wh']].map(([s, n, u], i) => <g key={s}><C x={56 + i * 94} y={80} s={19}>{s}</C><C x={56 + i * 94} y={100} w={600}>{n}</C><C x={56 + i * 94} y={120} c={BLEU} s={15}>{u}</C></g>)}
    <C x={150} y={152} w={600} s={15}>1 Ah = 3 600 C ; 1 Wh = 3 600 J</C>
  </svg></div>);
export const SvgCarteAssemblage = () => (
  <div><svg viewBox="0 -26 300 192" role="img" style={CARTE} aria-label="En série, les tensions s’ajoutent et la capacité ne change pas. En parallèle, les capacités s’ajoutent et la tension ne change pas.">
    <C x={74} y={12} s={15}>en série</C>{[0, 1, 2].map(i => <AA key={i} x={24 + i * 36} y={36} w={22} h={50} c="#1d4ed8"/>)}<path d="M35,30 v-6 h22 v68 h14 M71,30 v-6 h22 v68 h14" fill="none" stroke="#f59e0b" strokeWidth="2.5"/>
    <C x={74} y={114} c={ORANGE}>U s’ajoutent</C><C x={74} y={134} w={600}>Q inchangée</C><line x1="150" x2="150" y1="0" y2="146" stroke="#cbd5e1" strokeWidth="2"/>
    <C x={226} y={12} s={15}>en parallèle</C>{[0, 1, 2].map(i => <AA key={i} x={178 + i * 36} y={36} w={22} h={50} c="#1d4ed8"/>)}<path d="M189,30 h72 M189,90 h72 M189,86 v4 M225,86 v4 M261,86 v4" fill="none" stroke="#f59e0b" strokeWidth="2.5"/>
    <C x={226} y={114} c={ORANGE}>Q s’ajoutent</C><C x={226} y={134} w={600}>U inchangée</C><C x={150} y={162} w={600} c={VIOLET}>les masses s’ajoutent toujours</C>
  </svg></div>);
export const SvgCarteMassique = () => (
  <div><svg viewBox="0 -26 300 176" role="img" style={CARTE} aria-label="Énergie massique : énergie divisée par la masse, en wattheures par kilogramme. Énergie volumique : énergie divisée par le volume, en wattheures par litre.">
    <C x={74} y={14} s={15}>massique : léger</C><path d="M40,88 L52,42 H96 L108,88 Z" fill="#475569"/><C x={74} y={74} c="#fff">kg</C><C x={74} y={122} c={ORANGE} s={17}>Wh/kg</C>
    <line x1="150" x2="150" y1="0" y2="134" stroke="#cbd5e1" strokeWidth="2"/><C x={226} y={14} s={15}>volumique : petit</C><path d="M196,48 l14,-12 h46 l-14,12 Z M242,48 l14,-12 v40 l-14,12 Z" fill="#94a3b8"/><rect x="196" y="48" width="46" height="40" fill="#475569"/><C x={219} y={74} c="#fff">L</C><C x={226} y={122} c={ORANGE} s={17}>Wh/L</C>
  </svg></div>);
export const SvgCarteChoisir = () => (
  <div><svg viewBox="0 -26 300 192" role="img" style={CARTE} aria-label="Pour choisir : vérifier dans l’ordre la tension, l’énergie, la masse ou le volume, puis le nombre de cycles.">
    {[['tension', 'la bonne, en V'], ['énergie', 'assez, en Wh'], ['masse, volume', 'pas trop'], ['cycles', 'assez pour la durée']].map(([a, b], i) => <g key={a}><rect x="14" y={4 + i * 38} width="30" height="30" rx="6" fill="#fff" stroke={VERT} strokeWidth="2.5"/><path d={`M21,${20 + i * 38} l6,7 l11,-14`} fill="none" stroke={VERT} strokeWidth="3.5"/><C x={54} y={24 + i * 38} a="start" s={15}>{a}</C><C x={286} y={24 + i * 38} a="end" w={600} c={GRIS}>{b}</C></g>)}
  </svg></div>);

// ══════════ 10. Schémas d'exercices ══════════
const FICHE = { width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', borderRadius: 12, background: '#f8fafc' };
// vue 'etiquette' : lignes[0] = titre, donnees ; 'tableau' : lignes = en-têtes, donnees = lignes ; les autres : un objet
export function SchemaSti2Choix({ titre, vue, lignes = [], donnees = [] }) {
  const svg = (H, label, corps) => <figure style={{ margin: 0 }}><svg viewBox={`0 -34 400 ${H + 34}`} role="img" style={FICHE} aria-label={`${titre}. ${label}`}>{corps}</svg></figure>;
  if (vue === 'etiquette') return svg(64 + donnees.length * 34, donnees.flat().filter(Boolean).join(' ; '), <><rect x="8" y="8" width="384" height={48 + donnees.length * 34} rx="12" fill="#1f2937" stroke="#0f172a" strokeWidth="2.5"/><rect x="16" y="16" width="368" height="32" rx="6" fill="#f59e0b"/><T x={200} y={38} s={17} halo={false}>{lignes[0]}</T>{donnees.map(([a, b], i) => <g key={a}>{i > 0 && <line x1="24" x2="376" y1={48 + i * 34} y2={48 + i * 34} stroke="#475569"/>}<T x={b ? 112 : 200} y={71 + i * 34} s={17} c="#f8fafc" halo={false}>{a}</T>{b && <T x={288} y={71 + i * 34} s={17} c="#f8fafc" halo={false}>{b}</T>}</g>)}</>);
  if (vue === 'tableau') return svg(16 + (donnees.length + 1) * 36, donnees.map(l => l.map((v, i) => `${lignes[i]} ${v}`).join(', ')).join(' ; '), <><rect x="6" y="8" width="388" height={(donnees.length + 1) * 36} rx="8" fill="#fff" stroke="#94a3b8" strokeWidth="2"/><rect x="6" y="8" width="388" height="36" rx="8" fill="#e2e8f0"/>{[lignes, ...donnees].map((l, j) => l.map((v, i) => <T key={`${j}-${i}`} x={[70, 172, 260, 345][i]} y={32 + j * 36} s={j && i ? 16 : 15} w={j && i ? 600 : 800} halo={false}>{v}</T>))}{donnees.map((l, j) => <line key={j} x1="6" x2="394" y1={44 + j * 36} y2={44 + j * 36} stroke="#cbd5e1"/>)}</>);
  const dessins = {
    coeur: ['Un boîtier implanté sous la peau, relié au cœur.', 'stimulateur cardiaque', <><path d="M248,170 C190,130 196,70 232,70 C246,70 252,82 256,90 C262,80 270,70 284,70 C320,70 322,130 264,170 L256,176 Z" fill="#fca5a5" stroke="#b91c1c" strokeWidth="3"/><rect x="80" y="44" width="76" height="60" rx="20" fill="#cbd5e1" stroke="#475569" strokeWidth="3"/><path d="M156,66 C196,50 224,60 244,104" fill="none" stroke="#334155" strokeWidth="4"/></>],
    avion: ['Un avion et une batterie externe.', 'batterie externe en cabine', <><path d="M40,104 Q60,80 130,82 L190,34 h26 l-22,48 h110 l26,-36 h20 l-10,46 q18,6 18,14 t-30,14 H200 l22,44 h-26 l-60,-44 H80 Q40,122 40,104 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="3"/>{[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={104 + i * 30} cy="101" r="6" fill="#38bdf8"/>)}</>],
    detecteur: ['Un détecteur de fumée fixé au plafond.', 'détecteur de fumée', <><path d="M20,30 H380" stroke="#94a3b8" strokeWidth="8"/><path d="M130,34 h140 l-14,54 q-56,20 -112,0 Z" fill="#fff" stroke="#475569" strokeWidth="3"/><path d="M160,60 h80 M168,74 h64" stroke="#94a3b8" strokeWidth="4"/><circle cx="246" cy="48" r="5" fill="#dc2626"/><path d="M150,176 q-20,-20 4,-36 q22,-16 2,-34 M240,178 q22,-22 -2,-40 q-18,-18 4,-32" fill="none" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round"/></>],
    solaire: ['Des panneaux solaires sur un toit et une armoire de batteries au sol.', 'stockage solaire d’une maison', <><path d="M40,110 L150,36 L260,110 V176 H40 Z" fill="#fff" stroke="#475569" strokeWidth="3"/><path d="M66,88 L138,40 l10,14 L76,102 Z" fill="#1e3a8a" stroke="#38bdf8" strokeWidth="2"/><circle cx="330" cy="42" r="24" fill="#fde047"/><rect x="286" y="96" width="70" height="80" rx="6" fill="#334155"/><path d="M296,116 h50 M296,136 h50 M296,156 h50" stroke="#22c55e" strokeWidth="7"/><path d="M150,54 H270 V130 H286" fill="none" stroke="#f59e0b" strokeWidth="4"/></>],
    telephones: ['Deux batteries externes de tailles différentes.', 'deux batteries externes', <><rect x="70" y="50" width="90" height="120" rx="14" fill="#1d4ed8"/><rect x="240" y="80" width="90" height="90" rx="14" fill="#0f766e"/><circle cx="115" cy="150" r="7" fill="#22c55e"/><circle cx="285" cy="150" r="7" fill="#22c55e"/><T x={115} y={112} s={30} c="#fff" halo={false}>A</T><T x={285} y={124} s={30} c="#fff" halo={false}>B</T></>],
    trottinette: ['Une trottinette électrique et sa batterie dans le plancher.', 'trottinette électrique', <><Roue x={100} y={152} r={24}/><Roue x={300} y={152} r={24}/><path d="M94,136 H272 L284,150" fill="none" stroke="#1d4ed8" strokeWidth="14" strokeLinecap="round"/><rect x="140" y="128" width="100" height="18" rx="6" fill="#1f2937"/><path d="M298,150 L270,34 M252,34 H290" stroke="#334155" strokeWidth="9" strokeLinecap="round"/></>],
  };
  const [label, nom, corps] = dessins[vue] || dessins.trottinette;
  return svg(206, label, <>{corps}<T x={200} y={198} s={15.5}>{nom}</T></>);
}
