// Scènes, cartes et schémas d'exercices de la simulation 489 « Fission et fusion : défaut de masse et énergie libérée » (Tle STI2D).
// Textes et cadre SVG : Sti2dPileCommun.jsx. Réutilisable : SceneReaction (noyaux qui se cassent ou fusionnent), SceneBalance (masses avant et après).
import { useId } from "react";
import { KIT } from "../commun";
import { SVG, T, reste, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti2FisModele";

const { NB, nbf } = M, uid = s => s.replace(/:/g, '');
const hautB = etroit => (etroit ? 58 : 0);                         // téléphone : place des boutons « agrandir » et « Replier »
const cadre = (W, H, etroit, fond) => ({ viewBox: `0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`, style: { ...SVG, maxWidth: 560, background: fond } });
const JAUNE = '#f59e0b';
const lisse = u => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

// Noyau dessiné par ses nucléons (protons rouges, neutrons gris) : au plus 90 grains, la taille suit le nombre de nucléons.
// Protons et neutrons sont mélangés au hasard. Le tirage est fixe pour un noyau donné : rien ne clignote pendant l'animation.
const GRAINS = {};
function grains(k) {
  if (GRAINS[k]) return GRAINS[k];
  const { A, Z } = M.NOYAUX[k], n = Math.min(A, 90), R = 6.4 * Math.cbrt(A), p = Math.round(n * Z / A), r = A < 10 ? 9 : 4.6, g = Math.PI * (3 - Math.sqrt(5));
  let graine = A * 131 + Z;
  const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
  const melange = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  for (let i = 0; i < 20; i++) alea();
  const types = melange(Array.from({ length: n }, (_, i) => i < p));
  GRAINS[k] = melange(types.map((proton, i) => {
    const rho = n === 1 ? 0 : (A < 10 ? R * 1.15 : R * 0.93) * Math.sqrt((i + 0.5) / n), th = i * g, ecart = A < 10 ? 0 : r * 0.9;
    return { x: rho * Math.cos(th) + (alea() - 0.5) * ecart, y: rho * Math.sin(th) + (alea() - 0.5) * ecart, r, proton };
  }));
  return GRAINS[k];
}
function noyau(k, x, y, cle, op = 1) {
  return <g key={cle} opacity={op}>{grains(k).map((q, i) => <circle key={i} cx={x + q.x} cy={y + q.y} r={q.r} fill={q.proton ? ROUGE : '#64748b'} stroke="#fff" strokeWidth="0.8"/>)}</g>;
}
const Etiquette = ({ x, y, k, c = ENCRE }) => <T x={x} y={y} s={17} c={c}>{M.symbole(k)}</T>;

// ══════════ La réaction ══════════
// u : avancement (0 : avant ; 1 : après)
export function SceneReaction({ r = 'fis1', u = 0, etroit, t = 0, noms = true }) {
  const W = 460, H = 300, R = M.REACTIONS[r], fis = R.genre === 'fission', cx = 230, cy = 138;
  const a = lisse(u / 0.45), b = lisse((u - 0.55) / 0.45), choc = u > 0.42 && u < 0.68;
  const gros = R.apres.filter(k => M.NOYAUX[k].A > 1), petits = R.apres.filter(k => M.NOYAUX[k].A === 1);
  const pos = fis ? gros.map((k, i) => ({ k, x: cx + (i ? 1 : -1) * (30 + 118 * b), y: cy + (i ? 14 : -10) * b })) : gros.map(k => ({ k, x: cx - 92 * b, y: cy }));
  const vol = petits.map((k, i) => { const n = petits.length, ang = fis ? [-Math.PI / 2, Math.PI / 2, -0.95][i] : n === 1 ? 0 : (i ? 0.5 : -0.5); return { k, x: cx + (fis ? 120 : 150) * b * Math.cos(ang), y: cy + (fis ? 100 : 120) * b * Math.sin(ang) }; });
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-reaction={u >= 1 ? 'apres' : u > 0 ? 'cours' : 'avant'} aria-label={`Réaction nucléaire : ${M.equation(r)}. ${u >= 1 ? 'Après la réaction.' : u > 0 ? 'La réaction se produit.' : 'Avant la réaction.'}`}>
      {u <= 0.5 ? (fis ? <g>
        {noyau('U235', cx + 40, cy, 'u')}<Etiquette x={cx + 40} y={cy + 62} k="U235"/>
        {noyau('n', 40 + (cx - 6 - 40) * a, cy, 'n')}<Etiquette x={52} y={cy - 18} k="n"/>
        {u === 0 && <path d={`M58,${cy} H${cx - 44}`} stroke={GRIS} strokeWidth="2.4" strokeDasharray="6 6" strokeDashoffset={-t * 26}/>}
      </g> : <g>
        {R.avant.map((k, i) => { const x = cx + (i ? 1 : -1) * (150 - 140 * a); return <g key={i}>{noyau(k, x, cy, 'x')}<Etiquette x={x} y={cy + 40} k={k}/></g>; })}
        {u === 0 && <path d={`M104,${cy} H${cx - 40} M${W - 104},${cy} H${cx + 40}`} stroke={GRIS} strokeWidth="2.4" strokeDasharray="6 6" strokeDashoffset={-t * 26}/>}
      </g>) : <g>
        {pos.map((p, i) => <g key={i}>{noyau(p.k, p.x, p.y, 'g')}<Etiquette x={p.x} y={p.y + 6.4 * Math.cbrt(M.NOYAUX[p.k].A) + 24} k={p.k}/></g>)}
        {vol.map((p, i) => <g key={i}>{noyau(p.k, p.x, p.y, 'p')}{b > 0.6 && <Etiquette x={p.x + (fis && i < 2 ? 40 : 0)} y={p.y + (fis && i < 2 ? 6 : 30)} k={p.k}/>}</g>)}
      </g>}
      {choc && <g>{Array.from({ length: 16 }, (_, i) => { const an = i * Math.PI / 8, d = 40 + 130 * lisse((u - 0.42) / 0.26); return <line key={i} x1={cx + (d - 26) * Math.cos(an)} y1={cy + (d - 26) * Math.sin(an) * 0.8} x2={cx + d * Math.cos(an)} y2={cy + d * Math.sin(an) * 0.8} stroke={JAUNE} strokeWidth="5" strokeLinecap="round"/>; })}</g>}
      {u >= 1 && <T x={W - 8} y={22} s={16} a="end" c={ORANGE}>énergie libérée</T>}
      {noms && <T x={8} y={22} s={16} a="start" c={GRIS}>{u >= 1 ? 'après' : u > 0 ? '' : 'avant'}</T>}
      <rect x="6" y="256" width="448" height="38" rx="9" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5"/><T x={230} y={281} s={17} halo={false}>{M.equation(r)}</T>
    </svg>);
}

// ══════════ La centrale ══════════
export function SceneCentrale({ t = 0, etroit }) {
  const W = 460, H = 292, id = uid(useId());
  return (
    <svg {...cadre(W, H, etroit, '#dbeefa')} role="img" data-scene-centrale="1" aria-label="Une centrale nucléaire : deux tours qui rejettent de la vapeur d’eau, le bâtiment du réacteur et une ligne électrique.">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fd1ee"/><stop offset="1" stopColor="#eaf6fd"/></linearGradient></defs>
      <rect x="0" y={-hautB(etroit)} width={W} height={236 + hautB(etroit)} fill={`url(#${id})`}/><rect x="0" y="236" width={W} height="56" fill="#a3c585"/>
      {[50, 140].map((x, j) => <g key={x}>{Array.from({ length: 5 }, (_, i) => { const v = reste(t * 0.22 + i / 5 + j * 0.13, 1); return <circle key={i} cx={x + 32 + 34 * v + 6 * Math.sin(i * 2)} cy={96 - 84 * v} r={12 + 16 * v} fill="#fff" opacity={0.9 * (1 - v)}/>; })}<path d={`M${x},236 C${x + 22},190 ${x + 14},140 ${x + 8},100 H${x + 58} C${x + 52},140 ${x + 44},190 ${x + 66},236 Z`} fill="#cbd5e1" stroke="#64748b" strokeWidth="2.5"/></g>)}
      <path d="M238,236 V158 a40,40 0 0 1 80,0 V236 Z" fill="#f1f5f9" stroke="#475569" strokeWidth="3"/><rect x="262" y="190" width="32" height="46" fill="#1e293b"/><circle cx="278" cy="212" r={7 + 2 * Math.sin(t * 3)} fill="#fde047" stroke={ORANGE} strokeWidth="2"/>
      <path d="M392,236 L408,92 L424,236 M397,190 H419 M401,150 H415 M388,108 H428" fill="none" stroke="#475569" strokeWidth="3"/><path d="M318,176 Q352,150 390,108 M428,108 Q446,118 460,116" fill="none" stroke="#334155" strokeWidth="2.4"/><path d="M318,176 Q352,150 390,108" fill="none" stroke={JAUNE} strokeWidth="3" strokeDasharray="8 10" strokeDashoffset={-t * 36}/>
      <T x={92} y={262} s={16}>tours : vapeur d’eau</T><T x={278} y={262} s={16}>réacteur</T><T x={396} y={262} s={16}>réseau</T>
    </svg>);
}

// ══════════ Masses avant et après ══════════
// compare : les valeurs sont affichées et la balance penche ; ecart : la différence est écrite
export function SceneBalance({ r = 'fis1', compare, ecart, etroit }) {
  const W = 460, H = 270, R = M.REACTIONS[r], a = M.total(R.avant), b = M.total(R.apres), ang = compare ? -7 : 0, rad = ang * Math.PI / 180, L = 128, cx = 230, cy = 70;
  const bout = s => [cx + s * L * Math.cos(rad), cy + s * L * Math.sin(rad)];
  const plateau = (s, titre, liste, v) => { const [x, y] = bout(s), yp = y + 70; return <g>
    <path d={`M${x},${y} L${x - 62},${yp} M${x},${y} L${x + 62},${yp}`} stroke="#64748b" strokeWidth="2"/><path d={`M${x - 76},${yp} H${x + 76} Q${x},${yp + 34} ${x - 76},${yp}`} fill="#cbd5e1" stroke="#475569" strokeWidth="2"/>
    {liste.map((k, i) => { const large = n => (M.NOYAUX[n].A < 10 ? 24 : 8.4 * Math.cbrt(M.NOYAUX[n].A)), tot = liste.reduce((z, n) => z + large(n), 0), xk = x - tot / 2 + liste.slice(0, i).reduce((z, n) => z + large(n), 0) + large(k) / 2; return <g key={i} transform={`translate(${xk} ${yp - large(k) / 2 + 2}) scale(0.62)`}>{noyau(k, 0, 0, 'b')}</g>; })}
    <rect x={x - 92} y={yp + 46} width="184" height="56" rx="8" fill="#0f172a"/><text x={x} y={yp + 68} textAnchor="middle" fontSize="15" fontWeight="700" fill="#e2e8f0">{titre}</text><text x={x} y={yp + 92} textAnchor="middle" fontSize="18" fontWeight="800" fill="#fde68a">{v}</text></g>; };
  return (
    <svg {...cadre(W, H, etroit, '#f1f5f9')} role="img" data-scene-balance={compare ? 1 : 0} aria-label={`Balance. D’un côté les noyaux avant la réaction, de l’autre les noyaux après.${compare ? ` Masse avant : ${nbf(a, 4)} fois dix puissance moins 27 kilogramme. Masse après : ${nbf(b, 4)} fois dix puissance moins 27 kilogramme.` : ''}`}>
      <path d={`M${cx},${cy} V232 M${cx - 40},236 H${cx + 40}`} stroke="#475569" strokeWidth="8" strokeLinecap="round"/><line x1={bout(-1)[0]} y1={bout(-1)[1]} x2={bout(1)[0]} y2={bout(1)[1]} stroke="#334155" strokeWidth="7" strokeLinecap="round"/><circle cx={cx} cy={cy} r="9" fill="#fff" stroke="#334155" strokeWidth="3"/>
      {plateau(-1, 'masse avant (10⁻²⁷ kg)', R.avant, compare ? nbf(a, 4) : '?')}{plateau(1, 'masse après (10⁻²⁷ kg)', R.apres, compare ? nbf(b, 4) : '?')}
      {compare && <T x={230} y={28} s={16} c={ORANGE}>{ecart ? `il manque ${nbf(a - b, 4)} × 10⁻²⁷ kg` : 'la balance penche'}</T>}
    </svg>);
}

// ══════════ Par kilogramme de combustible ══════════
// Trois barres à l'échelle logarithmique : pétrole brûlé, fission de l'uranium, fusion deutérium-tritium
export function SceneKilo({ montre = ['petrole', 'fission', 'fusion'], etroit }) {
  const W = 460, H = 262, X = e => 30 + (Math.log10(e) - 6) / 9 * 400;
  const L = [['petrole', 'pétrole brûlé', M.PETROLE, GRIS], ['fission', 'fission de l’uranium 235', M.energieParKg('fis1'), ORANGE], ['fusion', 'fusion deutérium + tritium', M.energieParKg('dt'), VIOLET]];
  return (
    <svg {...cadre(W, H, etroit, '#fff')} role="img" data-scene-kilo={montre.length} aria-label={`Énergie libérée par kilogramme. ${L.filter(l => montre.includes(l[0])).map(l => `${l[1]} : ${M.sci(l[2], 1)} joules`).join(' ; ')}.`}>
      {[6, 9, 12, 15].map(n => <g key={n}><line x1={X(10 ** n)} x2={X(10 ** n)} y1="10" y2="214" stroke="#e2e8f0" strokeWidth="1.5"/><T x={X(10 ** n)} y={232} s={15} w={600}>{M.puissance10(n)}</T></g>)}
      {L.map(([k, nom, e, c], i) => { const y = 16 + i * 66, vu = montre.includes(k); return <g key={k}><T x={32} y={y + 14} s={16} a="start" c={c}>{nom}</T>{vu ? <g><rect x="30" y={y + 22} width={X(e) - 30} height="26" rx="5" fill={c}/>{X(e) > 180 ? <T x={X(e) - 8} y={y + 41} s={16} a="end" c="#fff" halo={false}>{M.sci(e, 1)}{NB}J</T> : <T x={X(e) + 8} y={y + 41} s={16} a="start" c={c}>{M.sci(e, 1)}{NB}J</T>}</g> : <T x={60} y={y + 42} s={20} c={GRIS}>?</T>}</g>; })}
      <T x={230} y={255} s={15} c={GRIS}>énergie par kilogramme, en J (chaque trait : × 1000)</T>
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
const Rond = ({ x, y, r, c }) => <circle cx={x} cy={y} r={r} fill={c} stroke="#fff" strokeWidth="1.5"/>;
export const CarteGenres = () => (
  <svg viewBox="0 0 300 176" role="img" style={CARTE} aria-label="Fission : un noyau lourd se casse en deux noyaux plus légers. Fusion : deux noyaux légers s’unissent en un noyau plus lourd.">
    <rect x="6" y="6" width="288" height="78" rx="10" fill="#ffedd5"/><C x={16} y={28} a="start" c={ORANGE} s={16}>fission</C><Rond x={62} y={54} r={22} c={ORANGE}/><C x={116} y={60}>→</C><Rond x={158} y={50} r={15} c={ORANGE}/><Rond x={196} y={60} r={14} c={ORANGE}/><C x={252} y={40} w={600}>un lourd</C><C x={252} y={58} w={600}>en deux</C><C x={252} y={76} w={600}>plus légers</C>
    <rect x="6" y="92" width="288" height="78" rx="10" fill="#ede9fe"/><C x={16} y={114} a="start" c={VIOLET} s={16}>fusion</C><Rond x={46} y={144} r={10} c={VIOLET}/><Rond x={78} y={140} r={11} c={VIOLET}/><C x={116} y={146}>→</C><Rond x={160} y={142} r={18} c={VIOLET}/><C x={252} y={126} w={600}>deux légers</C><C x={252} y={144} w={600}>en un</C><C x={252} y={162} w={600}>plus lourd</C></svg>);
export const CarteDefaut = () => (
  <svg viewBox="0 0 300 126" role="img" style={CARTE} aria-label="Défaut de masse : delta m égale la masse avant la réaction moins la masse après la réaction. Il est positif quand la réaction libère de l’énergie.">
    <C x={150} y={32} s={20} c={ORANGE}>Δm = m avant − m après</C><C x={150} y={64} w={600}>La masse diminue un peu.</C><C x={150} y={90} c={BLEU}>Additionner tous les noyaux</C><C x={150} y={110} c={BLEU}>de chaque côté de la flèche.</C></svg>);
export const CarteEnergie = () => (
  <svg viewBox="0 0 300 130" role="img" style={CARTE} aria-label="Énergie libérée : E égale delta m fois c au carré. E en joules, delta m en kilogrammes, c vitesse de la lumière, trois fois dix puissance huit mètres par seconde.">
    <C x={150} y={34} s={25} c={ORANGE}>E = Δm × c²</C><C x={150} y={66} w={600}>E en J ; Δm en kg</C><C x={150} y={92} w={600}>c = 3,00 × 10⁸{NB}m/s</C><C x={150} y={118} c={BLEU}>très petite masse, grande énergie</C></svg>);
export const CarteKilo = () => (
  <svg viewBox="0 0 300 146" role="img" style={CARTE} aria-label="Par kilogramme de combustible, les réactions nucléaires libèrent environ un million à dix millions de fois plus d’énergie qu’une combustion.">
    <rect x="14" y="14" width="10" height="30" rx="3" fill={GRIS}/><C x={36} y={34} a="start">combustion</C><rect x="14" y="54" width="272" height="30" rx="5" fill={ORANGE}/><C x={150} y={74} c="#fff">réaction nucléaire</C><C x={150} y={110} c={BLEU}>par kilogramme, environ un million</C><C x={150} y={132} c={BLEU}>à dix millions de fois plus</C></svg>);

// ══════════ Schémas d'exercices ══════════
const Rep = ({ x, y, l, vx, vy }) => <g><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="1.8"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><circle cx={x} cy={y} r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x={x} y={y + 6} s={16} halo={false}>{l}</T></g>;
export function SchemaSti2Fis({ titre, vue, lignes = [], textes = [] , sansReperes }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' };
  const cadres = () => <g>{textes.map((x, i) => <g key={x}><rect x="24" y={140 + i * 34} width="352" height="28" rx="6" fill="#fff" stroke="#cbd5e1"/><T x={200} y={160 + i * 34} s={17} halo={false}>{x}</T></g>)}</g>;
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'equation' && <svg viewBox={`0 -44 400 ${190 + textes.length * 34}`} role="img" style={base} aria-label={`${titre}. ${textes.join(' ; ')}.`}>
        <Rond x={70} y={60} r={16} c="#64748b"/><Rond x={150} y={60} r={46} c={ORANGE}/><T x={228} y={68} s={28}>?</T><Rond x={300} y={40} r={28} c={VIOLET}/><Rond x={330} y={88} r={22} c={VIOLET}/><T x={200} y={-12} s={16}>une réaction nucléaire</T>{cadres()}</svg>}
      {vue === 'soleil' && <svg viewBox="0 -44 400 240" role="img" style={{ ...base, background: '#0f172a' }} aria-label={`${titre}. Le Soleil et son cœur, où se produisent des réactions entre noyaux légers.`}>
        <circle cx="200" cy="76" r="96" fill="#fbbf24"/><circle cx="200" cy="76" r="44" fill="#fef08a" stroke="#f97316" strokeWidth="4"/><T x={200} y={82} s={17}>cœur</T>{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <line key={i} x1={200 + 106 * Math.cos(i * Math.PI / 4)} y1={76 + 106 * Math.sin(i * Math.PI / 4)} x2={200 + 122 * Math.cos(i * Math.PI / 4)} y2={76 + 122 * Math.sin(i * Math.PI / 4)} stroke="#f59e0b" strokeWidth="5" strokeLinecap="round"/>)}</svg>}
      {vue === 'reacteur' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Coupe d’un réacteur avec trois éléments repérés A, B et C.`}>
        <path d="M110,170 V30 a90,60 0 0 1 180,0 V170 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="3"/><rect x="150" y="60" width="100" height="100" rx="12" fill="#bae6fd" stroke={BLEU} strokeWidth="3"/>{[0, 1, 2, 3].map(i => <rect key={i} x={164 + i * 21} y="84" width="10" height="66" fill={ORANGE}/>)}{[0, 1, 2].map(i => <rect key={i} x={175 + i * 21} y="50" width="9" height="60" fill="#1e293b"/>)}{!sansReperes && <><Rep x={56} y={130} l="A" vx={166} vy={130}/><Rep x={344} y={130} l="B" vx={238} vy={146}/><Rep x={344} y={20} l="C" vx={222} vy={52}/></>}</svg>}
      {vue === 'sonde' && <svg viewBox={`0 -44 400 ${190 + textes.length * 34}`} role="img" style={{ ...base }} aria-label={`${titre}. Une sonde spatiale. ${textes.join(' ; ')}.`}>
        <rect x="170" y="30" width="60" height="50" rx="8" fill="#94a3b8" stroke="#475569" strokeWidth="2.5"/><path d="M170,55 H90 M230,55 H330" stroke="#475569" strokeWidth="5"/><rect x="40" y="36" width="60" height="38" fill="#1e3a8a" stroke="#dbeafe" strokeWidth="2"/><rect x="326" y="42" width="34" height="26" rx="5" fill={ORANGE}/><path d="M200,30 q-34,-26 0,-44 q34,18 0,44" fill="#e2e8f0" stroke="#475569" strokeWidth="2"/><T x={343} y={98} s={16}>pile</T>{cadres()}</svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}

