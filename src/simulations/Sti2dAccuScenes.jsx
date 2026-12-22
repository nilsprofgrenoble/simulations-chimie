// Scènes, cartes et schémas d'exercices de la simulation 479 « Accumulateur : décharge, charge et bilan de matière » (terminale STI2D).
// Électrons, ions, pôles, équations, flèches : Sti2dPileCommun.jsx. Vélo : SceneVelo (batterie) de Sti2dPacScenes.jsx. Avancée de l'élément : phi (0 chargé, 1 déchargé), voir sti2dAccuModele.js.
import { KIT } from "../commun";
import { Electron, Ion, FluxIons, FilElectrons, Pole, T, Fleche, SVG, haut, borner, melange, sur, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti2dAccuModele";

const { NB, nbf } = M;
const MONO = 'ui-monospace, Menlo, Consolas, monospace', LI = '#7c3aed';
const Ecran = ({ x, y, w, h = 32, v, s = 21 }) => <g><rect x={x} y={y} width={w} height={h} rx="4" fill="#cfe3d4" stroke="#0f172a" strokeWidth="2.5"/><text x={x + w / 2} y={y + h / 2 + s * 0.36} textAnchor="middle" fontSize={s} fontWeight="700" fontFamily={MONO} fill="#14231a">{v}</text></g>;
const Lithium = ({ x, y, r = 11.5, op = 1 }) => <g opacity={op}><circle cx={x} cy={y} r={r} fill={LI} stroke="#fff" strokeWidth="1.6"/><circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.24} fill="#fff" opacity="0.6"/><text x={x} y={y + 5} textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#fff">Li</text></g>;

// ══════════ 1. L'élément ouvert ══════════
// Feuillet de graphite vu par la tranche : atomes de carbone en zigzag. Rangée de phosphate de fer : fer en losange, phosphate en triangle.
const Graphite = ({ x0, x1, y }) => { const n = Math.round((x1 - x0) / 11), p = Array.from({ length: n + 1 }, (_, i) => [x0 + i * (x1 - x0) / n, y + (i % 2 ? 3.5 : -3.5)]); return <g><polyline points={p.map(q => q.join(',')).join(' ')} fill="none" stroke="#334155" strokeWidth="2.4"/>{p.map(([x, yy], i) => <circle key={i} cx={x} cy={yy} r="3.6" fill="#1e293b"/>)}</g>; };
const Phosphate = ({ x0, x1, y }) => { const n = 5, l = (x1 - x0) / n; return <g>{Array.from({ length: n }, (_, i) => { const x = x0 + i * l; return <g key={i}><path d={`M${x + 1},${y} l8,-8.5 l8,8.5 l-8,8.5 Z`} fill="#d97706" stroke="#7c2d12" strokeWidth="1.3"/><path d={`M${x + 17},${y + 6.5} h${l - 17} l${-(l - 17) / 2},-13 Z`} fill="#93c5fd" stroke="#1e40af" strokeWidth="1.3"/></g>; })}</g>; };
const Cristaux = ({ x, s, phi, y0, y1 }) => <g>{Array.from({ length: 40 }, (_, i) => { const u = borner(phi * 2 - (i % 20) / 20), y = y0 + 8 + ((i * 0.618) % 1) * (y1 - y0 - 16), q = (7 + i % 4) * u; return u > 0.03 && <path key={i} transform={`translate(${x + s * (i % 2 ? 2 : -9 - (i * 7 % 30))} ${y}) rotate(${i * 37})`} d={`M${-q},0 L0,${-q} L${q},0 L0,${q} Z`} fill="#f8fafc" stroke="#64748b" strokeWidth="1.4"/>; })}</g>;

// etat : 'decharge', 'charge' ou 'repos' ; appareil : 'moteur', 'chargeur' ou null ; montre : { circuit, ions } ; reperes : lettres à la place des noms ; accu : 'lfp' ou 'plomb'
// commande : { I, refSvg, props, gestes, invite } : la poignée « charger, arrêt, rouler » de l'exploration
const RAIL = { y: 425, x0: 58, x1: 402, c: 230 };
export function SceneElement({ phi = 0, t = 0, etroit, etat = 'decharge', appareil = 'moteur', affiche = null, montre = {}, poles = false, sens = false, noms = true, miroir = false, accu = 'lfp', reperes = null, fige = false, commande = null, legende = true, maxWidth = 540, marge, titre }) {
  const W = 460, H = (commande ? 470 : legende ? 392 : 364), mg = marge ?? haut(etroit), X = x => (miroir ? W - x : x), li = accu === 'lfp';
  const { circuit = true, ions = true } = montre, top = circuit ? -mg : 104 - mg, y0 = 150, y1 = 330, yF = 86, xg = 31, xd = 429;
  const yR = r => y0 + 28.5 + r * 41, xG = c => 58 + c * 32, xP = c => 306 + c * 32, ORDRE = [1, 3, 0, 2];
  const objets = [], electrons = [];
  if (li) for (let i = 0; i < M.NB_LI; i++) {
    const u = M.trajet(phi, i), c = M.COLS - 1 - Math.floor(i / M.RANGS), y = yR(ORDRE[i % M.RANGS]), x = melange(xG(c), xP(c), u), bouge = u > 0 && u < 1, dans = x < 166 || x > 294;
    const dx = fige ? 0 : 1.2 * Math.sin(t * 2.1 + i * 1.7), dy = fige ? 0 : 1.2 * Math.sin(t * 2.7 + i * 2.3);
    if (ions || !bouge) objets.push(dans ? <Lithium key={i} x={X(x) + dx} y={y + dy}/> : <Ion key={i} x={X(x)} y={y + dy} nom="Li⁺" couleur={LI}/>);
    if (circuit && bouge) { const p = sur([[xg, y], [xg, yF], [xd, yF], [xd, y]], u); electrons.push(<Electron key={i} x={X(p[0])} y={p[1]} r={6.5}/>); }
  }
  const zone = (x, w, f, k) => <rect key={k} x={miroir ? W - x - w : x} y={y0} width={w} height={y1 - y0} fill={f}/>, m = v => (miroir ? [W - v[1], W - v[0]] : v), g = m([44, 170]), p = m([292, 418]);
  const ph = phi * 900, tourne = fige ? 20 : phi * 2600, eG = etat === 'charge' ? [166, 66] : [66, 166], iG = etat === 'charge' ? [294, 394] : [394, 294];
  const noms3 = li ? ['graphite', 'électrolyte', 'phosphate de fer'] : ['plomb', 'acide sulfurique', 'dioxyde de plomb'], cx = commande ? (commande.I >= 0 ? RAIL.c + (RAIL.x1 - RAIL.c) * commande.I / commande.max : RAIL.c + (RAIL.c - RAIL.x0) * commande.I / commande.min) : 0;
  const dire = etat === 'repos' ? 'aucun courant' : etat === 'charge' ? 'charge : le chargeur force les électrons vers le pôle −' : 'décharge : les électrons vont du pôle − au pôle + par le fil';
  return (
    <svg ref={commande?.refSvg} viewBox={`0 ${top} ${W} ${H - top}`} role={commande ? 'group' : 'img'} data-scene-element={etat} data-phi={phi.toFixed(3)} style={{ ...SVG, maxWidth, background: '#f8fafc', touchAction: commande ? 'pan-y' : 'manipulation' }} {...(commande?.gestes || {})}
      aria-label={titre || (reperes || !noms ? 'Élément d’accumulateur en coupe : deux électrodes, un électrolyte et un circuit extérieur, à compléter.' : `Élément d’accumulateur en coupe : ${noms3.join(', ')}.${circuit && poles && sens ? ` ${dire}.` : ''}`)}>
      {/* boîtier et électrodes */}
      <rect x="16" y={y0 - 8} width={W - 32} height={y1 - y0 + 16} rx="8" fill="#cbd5e1" stroke="#475569" strokeWidth="3"/>
      {zone(24, 14, li ? '#c2703d' : '#94a3b8', 'c1')}{zone(422, 14, '#b9c3ce', 'c2')}{zone(38, li ? 136 : 96, li ? '#e8ecf1' : '#7d8794', 'g')}{zone(li ? 174 : 134, li ? 112 : 192, li ? '#e6f4fa' : '#e0f2fe', 'e')}{zone(li ? 286 : 326, li ? 136 : 96, li ? '#fdf3e3' : '#6b3f2a', 'p')}
      {li ? <>{[0, 1, 2, 3, 4].map(i => <g key={i}><Graphite x0={g[0]} x1={g[1]} y={y0 + 8 + i * 41}/><Phosphate x0={p[0]} x1={p[1]} y={y0 + 8 + i * 41}/></g>)}<path d={`M230,${y0} V${y1}`} stroke="#fff" strokeWidth="9"/><path d={`M230,${y0 + 2} V${y1}`} stroke="#94a3b8" strokeWidth="7" strokeDasharray="7 5"/></>
        : <>{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${m([42, 130]).join(` ,${y0 + 14 + i * 30} H`)} M${m([330, 418]).join(` ,${y0 + 14 + i * 30} H`)}`.replace(/ ,/g, ',')} stroke="#fff" strokeWidth="2" opacity="0.22"/>)}<Cristaux x={X(134)} s={miroir ? -1 : 1} phi={phi} y0={y0} y1={y1}/><Cristaux x={X(326)} s={miroir ? 1 : -1} phi={phi} y0={y0} y1={y1}/></>}
      {/* circuit extérieur */}
      {circuit && (li ? <path d={`M${xg},${y0 + 10} V${yF} H${xd} V${y0 + 10}`} fill="none" stroke="#334155" strokeWidth="5" strokeLinejoin="round"/> : <FilElectrons pts={[[X(xg), y0 + 10], [X(xg), yF], [X(xd), yF], [X(xd), y0 + 10]]} ph={ph * 1.5} esp={58}/>)}
      {!circuit && <path d={`M${xg},${y0 + 10} V${y0 - 22} M${xd},${y0 + 10} V${y0 - 22}`} stroke="#334155" strokeWidth="9" strokeLinecap="round"/>}
      {objets}{electrons}
      {!li && ions && <FluxIons t={fige ? 0 : t} ph={ph} flux={[0, 1, 2, 3, 4, 5].map(i => (i % 2 ? { nom: 'SO₄²⁻', genre: '-', y: y0 + 22 + i * 28, a: X(292), b: X(168), dec: i * 0.29 } : { nom: 'H⁺', genre: '+', couleur: ORANGE, y: y0 + 22 + i * 28, a: X(160), b: X(300), dec: i * 0.23 }))}/>}
      {circuit && appareil === 'moteur' && <g transform={`translate(230 ${yF})`}><circle r="31" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/><g transform={`rotate(${tourne})`}>{[0, 60, 120, 180, 240, 300].map(a => <rect key={a} x="-5" y="-26" width="10" height="15" rx="2.5" fill="#b4562a" transform={`rotate(${a})`}/>)}<circle r="10" fill="#475569"/><path d="M0,-10 V-3" stroke="#fff" strokeWidth="3"/></g></g>}
      {circuit && appareil === 'chargeur' && <g><rect x="176" y={yF - 30} width="108" height="60" rx="9" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="3"/>{affiche ? <Ecran x={188} y={yF - 20} w={84} h={38} v={affiche} s={20}/> : <path d={`M234,${yF - 21} l-15,24 h11 l-5,19 l18,-26 h-11 Z`} fill="#fde047" stroke="#92400e" strokeWidth="1.5" strokeLinejoin="round"/>}</g>}
      {circuit && appareil === 'inconnu' && <g><rect x="190" y={yF - 28} width="80" height="56" rx="9" fill="#fff" stroke="#334155" strokeWidth="3" strokeDasharray="7 5"/><T x={230} y={yF + 10} s={28} halo={false}>?</T></g>}
      {circuit && !reperes && (appareil === 'moteur' || appareil === 'chargeur') && <T x={230} y={44}>{li || appareil === 'chargeur' ? appareil : 'démarreur'}</T>}
      {circuit && sens && etat !== 'repos' && <g>{sens !== 'courant' && sens !== 'ions' && <><Fleche x1={X(eG[0])} x2={X(eG[1])} y1={58} c={VERT}/><T x={X(116)} y={44} c={VERT}>électrons</T></>}{sens !== 'electrons' && sens !== 'ions' && <><Fleche x1={X(iG[0])} x2={X(iG[1])} y1={58} c={ORANGE}/><T x={X(344)} y={44} c={ORANGE}>courant I</T></>}{sens === 'ions' && <><Fleche x1={X(etat === 'charge' ? 276 : 184)} x2={X(etat === 'charge' ? 184 : 276)} y1={y0 + 110} c={LI} ep={5}/><Ion x={230} y={y0 + 82} nom="Li⁺" couleur={LI}/></>}</g>}
      {poles && <><Pole x={X(62)} y={122}/><Pole x={X(398)} y={122} plus/></>}
      {noms && !reperes && noms3.map((n, i) => <T key={n} x={X([etroit ? 84 : 106, etroit ? 210 : 230, li ? (etroit ? 368 : 354) : 374][i]) + (i === 0 && !li ? (miroir ? 20 : -20) : 0)} y={359} s={i === 1 && !li ? 15 : 16} c={i === 1 ? BLEU : ENCRE}>{n}</T>)}
      {reperes && reperes.map(([l, x, y, vx, vy]) => <g key={l}><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="2"/><circle cx={vx} cy={vy} r="4" fill={ENCRE} stroke="#fff" strokeWidth="1.5"/><circle cx={x} cy={y} r="14" fill="#fff" stroke={ENCRE} strokeWidth="2.2"/><T x={x} y={y + 6} halo={false}>{l}</T></g>)}
      {legende && !commande && li && <g transform="translate(0 380)">{[[<Lithium key="m" x={0} y={0} r={9.5}/>, 'lithium', 22], [<g key="m"><circle r="4.5" cx="-4" fill="#1e293b"/><circle r="4.5" cx="5" cy="-4" fill="#1e293b"/></g>, 'carbone', etroit ? 132 : 112], [<path key="m" d="M-9,0 l9,-9 l9,9 l-9,9 Z" fill="#d97706" stroke="#7c2d12"/>, 'fer', etroit ? 258 : 208], [<path key="m" d="M-9,7 h18 l-9,-15 Z" fill="#93c5fd" stroke="#1e40af"/>, 'phosphate', etroit ? 332 : 268], ...(circuit && !etroit ? [[<Electron key="m" x={0} y={0}/>, 'électron', 378]] : [])].map(([d, n, x]) => <g key={n} transform={`translate(${x} 0)`}>{d}<T x={14} y={5} s={15} a="start" c={GRIS}>{n}</T></g>)}</g>}
      {commande && <g>
        <path d={`M${RAIL.x0},${RAIL.y} H${RAIL.x1}`} stroke="#cbd5e1" strokeWidth="12" strokeLinecap="round"/><path d={`M${RAIL.c},${RAIL.y} H${cx}`} stroke={commande.I >= 0 ? VERT : '#1d4ed8'} strokeWidth="12" strokeLinecap="round"/><path d={`M${RAIL.c},${RAIL.y - 13} v26`} stroke={GRIS} strokeWidth="3"/>
        <T x={40} y={395} a="start" c="#1d4ed8">charger</T><T x={RAIL.c} y={395} c={GRIS}>arrêt</T><T x={420} y={395} a="end" c={VERT}>{li ? 'rouler' : 'démarrer'}</T>
        <g {...commande.props} role="slider" tabIndex={0} className="fo-poignee" data-poignee="commande" aria-label="Charger, arrêter ou débiter" aria-valuemin={commande.min} aria-valuemax={commande.max} aria-valuenow={commande.I} aria-valuetext={commande.I === 0 ? 'arrêt' : `${commande.I < 0 ? 'charge' : 'décharge'} à ${nbf(Math.abs(commande.I), 1)} ampères`} style={{ touchAction: 'none', cursor: 'grab' }}>
          <rect x={cx - 34} y={RAIL.y - 30} width="68" height="62" fill="transparent"/>{commande.invite && <circle cx={cx} cy={RAIL.y} r="24" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx={cx} cy={RAIL.y} r="19" fill="#fff" stroke={ORANGE} strokeWidth="3.5"/><path d={`M${cx - 11},${RAIL.y} h22 m-16,-6 l-7,6 l7,6 m10,-12 l7,6 l-7,6`} fill="none" stroke={ORANGE} strokeWidth="2.8" strokeLinejoin="round"/></g>
        <T x={Math.min(390, Math.max(70, cx))} y={462} s={16} c={commande.I === 0 ? GRIS : commande.I > 0 ? VERT : '#1d4ed8'}>{commande.I === 0 ? 'I = 0' : `I = ${nbf(Math.abs(commande.I), li ? 1 : 0)}${NB}A`}</T>
      </g>}
    </svg>);
}

// ══════════ 2. La batterie ouverte : douze éléments ══════════
export function SceneBatterie({ etroit = false, t = 0 }) {
  return (
    <svg viewBox={`0 ${-haut(etroit)} 460 ${166 + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 540, background: '#f8fafc' }} aria-label="Batterie de vélo ouverte : douze éléments identiques reliés en série, 38,4 volts en tout. L’un d’eux est entouré.">
      <rect x="10" y="34" width="440" height="96" rx="14" fill="#1f2937" stroke="#0f172a" strokeWidth="3"/><rect x="20" y="44" width="420" height="76" rx="7" fill="#475569"/>
      {Array.from({ length: 12 }, (_, i) => { const x = 25 + i * 34.4, h = i % 2; return <g key={i}><rect x={x} y="50" width="31" height="64" rx="3" fill={i === 5 ? '#bfdbfe' : '#e2e8f0'} stroke="#1e293b" strokeWidth="1.6"/><rect x={x + 9} y="54" width="13" height="8" rx="2" fill={h ? ROUGE : ENCRE}/><rect x={x + 9} y="102" width="13" height="8" rx="2" fill={h ? ENCRE : ROUGE}/>{i < 11 && <path d={`M${x + 15},${h ? 58 : 106} h34.4`} stroke="#f59e0b" strokeWidth="5"/>}</g>; })}
      <rect x="195" y="46" width="35" height="72" rx="5" fill="none" stroke={ORANGE} strokeWidth="4" strokeDasharray="8 5" strokeDashoffset={-t * 12}/>
      <T x={212} y={153} c={ORANGE}>un élément : 3,2{NB}V</T><T x={448} y={22} a="end">12 éléments en série : 38,4{NB}V</T>
    </svg>);
}

// ══════════ 3. L'afficheur du guidon ══════════
export function SceneAfficheur({ u = 1, etroit, I = '3,0 A' }) {
  const min = Math.round(60 * u), n = 100 - 30 * u;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 460 ${196 + haut(etroit)}`} role="img" data-afficheur="1" style={{ ...SVG, maxWidth: 540, background: '#eaf5fc' }} aria-label={`Guidon du vélo et son afficheur : intensité ${I}, durée ${min} minutes, batterie à ${Math.round(n)} %.`}>
      <path d="M190,196 L206,-60 M270,196 L254,-60" stroke="#fff" strokeWidth="6" strokeDasharray="26 20" strokeDashoffset={u * 900} opacity="0.9"/>
      <path d="M26,176 C40,120 92,104 150,104 H310 C368,104 420,120 434,176" fill="none" stroke="#1f2937" strokeWidth="13" strokeLinecap="round"/><path d="M26,176 Q32,148 52,130 M434,176 Q428,148 408,130" fill="none" stroke="#7c4a2d" strokeWidth="20" strokeLinecap="round"/><path d="M96,96 Q56,96 34,120 M364,96 Q404,96 426,120" fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round"/>
      <rect x="128" y="16" width="204" height="160" rx="18" fill="#1f2937" stroke="#0f172a" strokeWidth="3"/><rect x="138" y="26" width="184" height="140" rx="10" fill="#f1f5f9"/>
      <T x={150} y={56} a="start" s={15} w={600} halo={false}>intensité</T><T x={312} y={57} a="end" s={20} halo={false} c={ORANGE}>{I}</T><path d="M146,69 H314 M146,107 H314" stroke="#cbd5e1" strokeWidth="1.5"/>
      <T x={150} y={95} a="start" s={15} w={600} halo={false}>durée</T><T x={312} y={96} a="end" s={20} halo={false}>{Math.floor(min / 60)}{NB}h{NB}{String(min % 60).padStart(2, '0')}</T>
      <rect x="150" y="121" width="92" height="30" rx="5" fill="#fff" stroke="#334155" strokeWidth="2.5"/><rect x="242" y="130" width="6" height="12" rx="2" fill="#334155"/><rect x="153" y="124" width={86 * n / 100} height="24" rx="3" fill="#22c55e"/><T x={314} y={143} a="end" s={18} halo={false} c={VERT}>{Math.round(n)}{NB}%</T>
    </svg>);
}

// ══════════ 4. La pesée des électrodes ══════════
// masses : [[nom, masse, masse de départ]…] ; chiffres : false = valeurs à trouver ; niv : niveau de charge (0 à 1)
export function SceneBalance({ masses, chiffres = true, etroit, dec = 1, note = 'la masse totale ne change pas', maxWidth = 540 }) {
  const n = masses.length, W = 460, l = W / n, tot = masses.reduce((s, x) => s + x[1], 0), max = Math.max(...masses.map(x => x[1]));
  const COUL = { 'pôle −': n === 2 ? ['#64748b', '#334155'] : ['#8b95a3', '#4b5563'], 'pôle +': n === 2 ? ['#f3c58b', '#b45309'] : ['#7c4a32', '#4a2817'], 'électrolyte': ['#bae6fd', '#0369a1'] };
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${228 + haut(etroit)}`} role="img" data-balance="1" style={{ ...SVG, maxWidth, background: '#f8fafc' }} aria-label={chiffres ? `Balances. ${masses.map(([a, b]) => `${a} : ${nbf(b, dec)} grammes`).join(' ; ')}. Total : ${nbf(tot, dec)} grammes.` : 'Deux balances : l’électrode du pôle − s’allège, celle du pôle + s’alourdit. Les valeurs sont à trouver.'}>
      <rect x="0" y="180" width={W} height="6" fill="#c9a27a"/>
      {masses.map(([nom, v, v0], i) => { const cx = l * (i + 0.5), w = Math.min(150, l - 18), h = 26 + 34 * v / max, [a, b] = COUL[nom], d = v - v0, s = d > 0.004; return <g key={nom}>
        <path d={`M${cx - w / 2},180 l8,-46 h${w - 16} l8,46 Z`} fill="#475569" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round"/><rect x={cx - w / 2 + 4} y="125" width={w - 8} height="9" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5"/><Ecran x={cx - w / 2 + 16} y={142} w={w - 32} h={30} v={chiffres ? `${nbf(v, dec)} g` : '? g'} s={n === 2 ? 21 : 17}/>
        <rect x={cx - w * 0.3} y={125 - h} width={w * 0.6} height={h} rx="4" fill={a} stroke={b} strokeWidth="2.5"/>
        {nom === 'électrolyte' ? <T x={cx} y={25} s={15} c={BLEU}>électrolyte</T> : <><Pole x={cx - 18} y={20} plus={nom === 'pôle +'} r={11}/><T x={cx} y={25} s={15} a="start">pôle {nom.slice(-1)}</T></>}
        {Math.abs(d) > 0.004 && <><Fleche x1={cx + w * 0.3 + 14} x2={cx + w * 0.3 + 14} y1={s ? 116 : 82} y2={s ? 82 : 116} c={s ? VERT : ROUGE}/>{chiffres && <T x={cx} y={125 - h / 2 + 5} s={15} c={s ? VERT : ROUGE}>{s ? '+' : '−'}{nbf(Math.abs(d), dec)}{NB}g</T>}</>}
      </g>; })}
      <T x={W / 2} y={211} c={VIOLET}>{chiffres ? `total ${nbf(tot, dec)}${NB}g : ` : ''}{note}</T>
    </svg>);
}

// ══════════ 5. Exploration : niveau de charge en fonction du temps ══════════
export function GrapheNiveau({ pts, h, niv, etroit }) {
  const W = 460, H = 258, x0 = 62, dx = 380, y0 = 28, dy = 172, L = M.FENETRE, t0 = Math.max(0, h - L), X = v => x0 + dx * (v - t0) / L, Y = v => y0 + dy * (1 - v), vus = pts.filter((p, i) => p[0] >= t0 || (pts[i + 1] && pts[i + 1][0] >= t0)), i0 = Math.ceil(t0 * 2);
  return (
    <svg viewBox={`0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`} role="img" data-graphe-niveau="1" style={{ ...SVG, maxWidth: 560, background: '#fff', border: `1px solid ${KIT.bord}` }} aria-label={`Graphique : niveau de charge, en pour cent, en fonction du temps, en heures. À ${nbf(h, 1)} heures, il vaut ${Math.round(niv * 100)} %.`}>
      <defs><clipPath id="accu-fenetre"><rect x={x0} y={y0 - 8} width={dx + 8} height={dy + 16}/></clipPath></defs>
      {Array.from({ length: L * 2 + 1 }, (_, i) => i0 + i).filter(k => k / 2 <= t0 + L).map(k => <line key={k} x1={X(k / 2)} x2={X(k / 2)} y1={y0} y2={y0 + dy} stroke={k % 2 ? '#eef2f7' : '#cbd5e1'}/>)}{Array.from({ length: 11 }, (_, i) => <line key={i} x1={x0} x2={x0 + dx} y1={Y(i / 10)} y2={Y(i / 10)} stroke={i % 2 ? '#eef2f7' : '#cbd5e1'}/>)}
      <path d={`M${x0},${y0} V${y0 + dy} H${x0 + dx}`} fill="none" stroke={ENCRE} strokeWidth="2.2"/>
      {[0, 20, 40, 60, 80, 100].map(v => <T key={v} x={x0 - 7} y={Y(v / 100) + 5} s={15} a="end" w={600}>{v}</T>)}{Array.from({ length: L + 1 }, (_, i) => Math.ceil(t0) + i).filter(k => k <= t0 + L).map(k => <T key={k} x={X(k)} y={y0 + dy + 19} s={15} w={600}>{k}</T>)}
      <g clipPath="url(#accu-fenetre)"><polyline points={[...vus, [h, niv]].map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')} fill="none" stroke={VERT} strokeWidth="3.6" strokeLinejoin="round"/><circle cx={X(h)} cy={Y(niv)} r="6.5" fill={VERT} stroke="#fff" strokeWidth="2"/></g>
      <T x={x0 + 8} y={17} s={15} a="start" c={VERT}>niveau de charge (%)</T><T x={x0 + dx / 2} y={H - 8} s={15} c={GRIS}>durée (h)</T>
    </svg>);
}

// ══════════ 6. Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14} halo={false} {...p}/>;
export const SvgCarteDifference = () => (
  <div><svg viewBox="0 -26 300 184" role="img" style={CARTE} aria-label="Une pile ne fonctionne que dans un sens. Un accumulateur fonctionne dans les deux sens : décharge puis charge.">
    <C x={74} y={14} s={16}>pile</C><rect x="48" y="30" width="52" height="66" rx="6" fill="#334155"/><rect x="63" y="22" width="22" height="9" rx="2" fill="#94a3b8"/><rect x="48" y="30" width="52" height="20" rx="6" fill="#d97706"/><Fleche x1={28} x2={122} y1={114} c={VERT} ep={3.5}/><C x={74} y={135} w={600}>un seul sens</C>
    <line x1="150" x2="150" y1="4" y2="140" stroke="#cbd5e1" strokeWidth="2"/>
    <C x={226} y={14} s={16}>accumulateur</C><rect x="192" y="34" width="68" height="60" rx="8" fill="#1f2937"/><rect x="200" y="54" width="52" height="30" rx="3" fill="#22c55e"/><rect x="202" y="26" width="13" height="9" fill="#94a3b8"/><rect x="237" y="26" width="13" height="9" fill="#94a3b8"/><Fleche x1={180} x2={272} y1={106} c={VERT} ep={3.5}/><Fleche x1={272} x2={180} y1={121} c="#1d4ed8" ep={3.5}/><C x={226} y={142} s={13.5} w={600}>décharge, puis charge</C>
  </svg></div>);
// sens : 'decharge' ou 'charge'
const CarteSens = ({ sens }) => { const d = sens === 'decharge', a = d ? [108, 192] : [192, 108]; return (
  <div><svg viewBox="0 -26 300 220" role="img" style={CARTE} aria-label={d ? 'Décharge : les électrons vont du pôle moins au pôle plus par le fil. Au pôle moins, le réducteur est oxydé ; au pôle plus, l’oxydant est réduit.' : 'Charge : le chargeur force les électrons vers le pôle moins. Au pôle moins, une réduction ; au pôle plus, une oxydation. Les pôles ne changent pas.'}>
    <C x={150} y={12} s={15} c={VERT}>électrons : par le fil</C><path d="M62,72 V34 H238 V72" fill="none" stroke="#334155" strokeWidth="4"/><Fleche x1={a[0]} x2={a[1]} y1={34} c={VERT} ep={5}/>{!d && <g><rect x="115" y="42" width="70" height="20" rx="4" fill="#1d4ed8"/><C x={150} y={57} s={13} c="#fff">chargeur</C></g>}
    <rect x="34" y="72" width="60" height="62" rx="3" fill="#475569"/><rect x="94" y="72" width="112" height="62" fill="#e0f2fe" stroke="#7dd3fc"/><rect x="206" y="72" width="60" height="62" rx="3" fill="#d97706"/><Ion x={150} y={92} nom="Li⁺" couleur={LI}/><Fleche x1={d ? 118 : 182} x2={d ? 182 : 118} y1={118} c={LI} ep={3.5}/>
    <Pole x={38} y={56} r={11}/><Pole x={262} y={56} plus r={11}/>
    <C x={6} y={154} a="start" c={d ? ORANGE : BLEU} s={15}>{d ? 'oxydation' : 'réduction'}</C><C x={294} y={154} a="end" c={d ? BLEU : ORANGE} s={15}>{d ? 'réduction' : 'oxydation'}</C>
    <C x={150} y={180} w={600}>{d ? 'pôle − : réducteur ; pôle + : oxydant' : 'tout s’inverse, sauf les pôles − et +'}</C>
  </svg></div>); };
export const SvgCarteDecharge = () => <CarteSens sens="decharge"/>;
export const SvgCarteCharge = () => <CarteSens sens="charge"/>;
export const SvgCarteMasse = () => (
  <div><svg viewBox="0 -30 300 192" role="img" style={CARTE} aria-label="De l’intensité à la masse, pour un électron échangé : Q égale I fois delta t, puis n égale Q sur F, puis m égale n fois M.">
    {[['Q = I × Δt', 'charge, en C (Δt en s)', 20, BLEU], ['n', 'quantité, en mol', 74, VERT], ['m', 'masse, en g', 128, ORANGE]].map(([f, d, y, c]) => <g key={f}><rect x="10" y={y - 18} width="108" height="32" rx="8" fill="#fff" stroke={c} strokeWidth="2.4"/><C x={64} y={y + 4} s={16} c={c}>{f}</C><C x={128} y={y + 4} a="start" w={600}>{d}</C></g>)}
    <path d="M64,37 V52 m-5,-6 l5,7 l5,-7 M64,91 V106 m-5,-6 l5,7 l5,-7" fill="none" stroke="#334155" strokeWidth="2.6"/><C x={82} y={49} a="start" s={13.5} c={GRIS}>on divise par F (1 e⁻ échangé)</C><C x={82} y={103} a="start" s={13.5} c={GRIS}>on multiplie par M</C>
  </svg></div>);
export const SvgCarteRecharge = () => (
  <div><svg viewBox="0 -26 300 186" role="img" style={CARTE} aria-label="Pour recharger : la tension du chargeur dépasse celle de l’accumulateur, et la durée est la charge divisée par l’intensité. La masse totale ne change pas.">
    <rect x="26" y="10" width="92" height="46" rx="8" fill="#1d4ed8"/><C x={72} y={39} s={15} c="#fff">chargeur</C><rect x="188" y="14" width="86" height="42" rx="6" fill="#1f2937"/><rect x="195" y="21" width="56" height="28" rx="3" fill="#22c55e"/><path d="M118,24 H188 M118,44 H188" stroke="#334155" strokeWidth="4"/>
    <C x={150} y={80} s={15} c="#1d4ed8">tension du chargeur &gt; tension de l’accu</C>
    <text x="104" y="119" fontSize="17" fontWeight="800" fill={ENCRE}>Δt =</text><text x="164" y="108" fontSize="17" fontWeight="800" textAnchor="middle" fill={ENCRE}>Q</text><line x1="150" x2="178" y1="113" y2="113" stroke={ENCRE} strokeWidth="2"/><text x="164" y="130" fontSize="17" fontWeight="800" textAnchor="middle" fill={ENCRE}>I</text>
    <C x={150} y={152} w={600}>la masse totale ne change pas</C>
  </svg></div>);

// ══════════ 7. Schémas d'exercices ══════════
const FICHE = { width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', borderRadius: 12 };
// vue 'reperes' : élément à compléter ; 'etiquette' : plaque ; 'voiture', 'telephone', 'casque', 'pilechargeur', 'trottinette', 'tondeuse', 'cargo' : l'objet et son accumulateur
export function SchemaSti2Accu({ titre, vue, lignes = [], donnees = [] }) {
  const base = { ...FICHE, background: '#f8fafc' };
  const leg = (x, y, txt, vx, vy, a = 'middle', lx = x) => <g><line x1={vx} y1={vy} x2={lx} y2={vy > y ? y + 6 : y - 14} stroke={ENCRE} strokeWidth="1.7"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><T x={x} y={y} a={a} s={15.5}>{txt}</T></g>;
  const accu = (x, y, w, h, n = 0.6) => <g><rect x={x} y={y} width={w} height={h} rx="5" fill="#1f2937" stroke="#0f172a" strokeWidth="2.2"/><rect x={x + 5} y={y + 5} width={w - 10} height={h - 10} rx="2" fill="#f8fafc"/><rect x={x + 5} y={y + 5} width={(w - 10) * n} height={h - 10} rx="2" fill="#22c55e"/></g>;
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'reperes' && <SceneElement fige marge={0} maxWidth={420} noms={false} poles legende={false} phi={0.5} sens={false} appareil="inconnu" montre={{ circuit: true, ions: true }} titre={`${titre} : le pôle − à gauche, le pôle + à droite, l’électrolyte entre les deux. Repères A, B et C.`} reperes={[['A', 230, 28, 320, 86], ['B', 230, 350, 230, 300], ['C', 106, 350, 106, 300]]}/>}
      {vue === 'etiquette' && <svg viewBox={`0 0 400 ${64 + donnees.length * 34}`} role="img" style={{ ...base, background: '#e2e8f0' }} aria-label={`${titre} : ${donnees.flat().filter(Boolean).join(' ; ')}`}>
        <rect x="8" y="8" width="384" height={48 + donnees.length * 34} rx="12" fill="#1f2937" stroke="#0f172a" strokeWidth="2.5"/><rect x="16" y="16" width="368" height="32" rx="6" fill="#f59e0b"/><T x={200} y={38} s={17} halo={false}>{lignes[0]}</T>{donnees.map(([a, b], i) => <g key={a}>{i > 0 && <line x1="24" x2="376" y1={48 + i * 34} y2={48 + i * 34} stroke="#475569"/>}<T x={b ? 112 : 200} y={71 + i * 34} s={17} c="#f8fafc" halo={false}>{a}</T>{b && <T x={288} y={71 + i * 34} s={17} c="#f8fafc" halo={false}>{b}</T>}</g>)}
      </svg>}
      {vue === 'voiture' && <svg viewBox="0 0 400 240" role="img" style={base} aria-label={`${titre}. Batterie de voiture à six éléments, avec ses deux bornes et ses câbles.`}>
        <rect x="70" y="86" width="260" height="118" rx="8" fill="#334155" stroke="#0f172a" strokeWidth="3"/><rect x="64" y="72" width="272" height="24" rx="5" fill="#1f2937" stroke="#0f172a" strokeWidth="2.5"/>{[0, 1, 2, 3, 4, 5].map(i => <g key={i}><circle cx={101 + i * 40} cy="84" r="7" fill="#475569" stroke="#94a3b8" strokeWidth="1.6"/>{i > 0 && <line x1={71 + i * 43} x2={71 + i * 43} y1="98" y2="202" stroke="#475569" strokeWidth="2"/>}</g>)}
        <rect x="88" y="52" width="24" height="20" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="2"/><rect x="288" y="52" width="24" height="20" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="2"/><path d="M100,54 C100,14 60,26 8,20" fill="none" stroke="#0f172a" strokeWidth="9" strokeLinecap="round"/><path d="M300,54 C300,14 340,26 392,20" fill="none" stroke="#b91c1c" strokeWidth="9" strokeLinecap="round"/><Pole x={134} y={56}/><Pole x={266} y={56} plus/>
        <rect x="118" y="120" width="164" height="54" rx="6" fill="#f8fafc"/><T x={200} y={143} s={16} halo={false}>plomb-acide</T><T x={200} y={164} s={15} halo={false} c={GRIS}>6 éléments</T><T x={200} y={228} s={15.5}>batterie de démarrage</T>
      </svg>}
      {vue === 'telephone' && <svg viewBox="0 0 400 220" role="img" style={base} aria-label={`${titre}. Téléphone relié à un chargeur branché sur une prise.`}>
        <rect x="246" y="20" width="96" height="176" rx="14" fill="#1f2937" stroke="#0f172a" strokeWidth="3"/><rect x="254" y="34" width="80" height="142" rx="5" fill="#dbeafe"/>{accu(266, 84, 56, 30, 0.45)}<rect x="322" y="93" width="5" height="12" fill="#1f2937"/><path d="M297,122 l-12,19 h9 l-4,16 l14,-21 h-9 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.4"/>
        <rect x="22" y="52" width="76" height="76" rx="10" fill="#fff" stroke="#94a3b8" strokeWidth="3"/><circle cx="60" cy="90" r="27" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2"/><rect x="42" y="70" width="60" height="42" rx="7" fill="#f8fafc" stroke="#334155" strokeWidth="2.6"/><path d="M102,91 C168,91 150,212 220,212 S294,212 294,197" fill="none" stroke="#334155" strokeWidth="4.5"/>
        {leg(72, 156, 'chargeur', 72, 112)}{leg(150, 40, 'accumulateur', 270, 92, 'middle', 200)}
      </svg>}
      {vue === 'casque' && <svg viewBox="0 0 400 210" role="img" style={base} aria-label={`${titre}. Casque audio sans fil avec son petit accumulateur dans un écouteur.`}>
        <path d="M112,122 C104,-6 296,-6 288,122" fill="none" stroke="#1f2937" strokeWidth="15" strokeLinecap="round"/><path d="M130,72 C150,26 250,26 270,72" fill="none" stroke="#64748b" strokeWidth="9" strokeLinecap="round"/>{[[86, 1], [314, -1]].map(([x, s]) => <g key={x}><rect x={x - 26} y="100" width="52" height="84" rx="22" fill="#334155" stroke="#0f172a" strokeWidth="3"/><rect x={s > 0 ? x + 24 : x - 40} y="108" width="16" height="68" rx="8" fill="#94a3b8" stroke="#475569" strokeWidth="2"/></g>)}{accu(296, 128, 36, 26, 0.7)}
        {leg(200, 150, 'accumulateur', 300, 141, 'middle', 248)}<T x={200} y={194} s={15} c={GRIS}>casque sans fil</T>
      </svg>}
      {vue === 'pilechargeur' && <svg viewBox="0 0 400 210" role="img" style={base} aria-label={`${titre}. Un chargeur à quatre places ; une pile alcaline est posée dans l’une d’elles, à côté de trois accumulateurs.`}>
        <rect x="60" y="24" width="280" height="150" rx="16" fill="#334155" stroke="#0f172a" strokeWidth="3"/>{[0, 1, 2, 3].map(i => { const x = 80 + i * 62, p = i === 2; return <g key={i}><rect x={x} y="40" width="52" height="112" rx="8" fill="#0f172a"/><rect x={x + 19} y="45" width="14" height="8" rx="2" fill="#cbd5e1"/><rect x={x + 9} y="52" width="34" height="92" rx="5" fill={p ? '#d97706' : '#16a34a'} stroke="#f8fafc" strokeWidth="1.6"/>{p && <rect x={x + 9} y="82" width="34" height="62" rx="5" fill="#111827"/>}<T x={x + 26} y={73} s={17} c="#fff" halo={false}>+</T><T x={x + 26} y={138} s={17} c="#fff" halo={false}>−</T><circle cx={x + 26} cy="163" r="4" fill={p ? '#ef4444' : '#22c55e'}/></g>; })}
        {leg(230, 200, 'pile alcaline', 244, 126, 'middle', 244)}<T x={98} y={200} s={15.5} c={VERT}>accumulateurs</T>
      </svg>}
      {vue === 'trottinette' && <svg viewBox="0 0 400 220" role="img" style={base} aria-label={`${titre}. Trottinette électrique avec son accumulateur dans le plateau.`}>
        <rect y="196" width="400" height="6" fill="#94a3b8"/><path d="M286,150 L250,30" stroke="#334155" strokeWidth="9" strokeLinecap="round"/><path d="M222,34 L268,26" stroke="#1f2937" strokeWidth="11" strokeLinecap="round"/><path d="M96,158 H262 L292,146" fill="none" stroke="#475569" strokeWidth="22" strokeLinejoin="round" strokeLinecap="round"/>{accu(130, 148, 104, 20, 0.7)}{[86, 306].map(x => <g key={x}><circle cx={x} cy="172" r="23" fill="#1f2937"/><circle cx={x} cy="172" r="9" fill="#cbd5e1"/></g>)}<path d="M66,146 Q84,134 106,146" fill="none" stroke="#475569" strokeWidth="6"/>
        {leg(120, 96, 'accumulateur', 176, 150, 'middle', 140)}
      </svg>}
      {vue === 'tondeuse' && <svg viewBox="0 0 400 220" role="img" style={base} aria-label={`${titre}. Tondeuse à gazon électrique ; sa batterie est posée sur deux balances différentes, avant et après la recharge.`}>
        <rect y="196" width="400" height="24" fill="#a9cc98"/>{Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${i * 12 + 4},198 l3,-9 l3,9`} fill="#7fae6b"/>)}<path d="M126,140 L40,42 L22,48" fill="none" stroke="#334155" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/><path d="M104,176 Q104,128 150,126 H250 Q290,130 292,176 Z" fill="#16a34a" stroke="#14532d" strokeWidth="3"/><rect x="158" y="106" width="84" height="24" rx="6" fill="#334155"/>{accu(168, 90, 64, 30, 1)}{[126, 272].map(x => <g key={x}><circle cx={x} cy="180" r="21" fill="#1f2937"/><circle cx={x} cy="180" r="9" fill="#cbd5e1"/></g>)}
        {leg(290, 66, 'batterie', 226, 98)}
      </svg>}
      {vue === 'cargo' && <svg viewBox="0 0 400 220" role="img" style={base} aria-label={`${titre}. Vélo cargo de livraison avec sa batterie, relié à un chargeur.`}>
        <rect y="196" width="400" height="6" fill="#94a3b8"/>{[[84, 158, 36], [336, 164, 30]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="none" stroke="#1f2937" strokeWidth="7"/><circle cx={x} cy={y} r="5" fill="#334155"/>{[0, 45, 90, 135].map(a => <line key={a} x1={-r + 5} x2={r - 5} y1="0" y2="0" stroke="#94a3b8" strokeWidth="1.4" transform={`translate(${x} ${y}) rotate(${a})`}/>)}</g>)}
        <path d="M84,158 L118,88 L172,158 Z M118,88 L190,92 L172,158 L300,170 L336,164" fill="none" stroke="#1d4ed8" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/><path d="M114,78 h26" stroke="#1f2937" strokeWidth="9" strokeLinecap="round"/><path d="M190,92 L182,54 L160,50" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/><path d="M206,104 H312 L298,160 H216 Z" fill="#d6a56b" stroke="#7c4a1d" strokeWidth="3" strokeLinejoin="round"/>{accu(120, 100, 52, 24, 0.2)}
        <rect x="326" y="26" width="58" height="42" rx="7" fill="#e2e8f0" stroke="#334155" strokeWidth="2.6"/><path d="M357,33 l-9,14 h7 l-3,12 l11,-16 h-7 Z" fill="#f59e0b"/><path d="M326,50 C250,40 250,84 200,74 S166,88 162,102" fill="none" stroke="#334155" strokeWidth="4"/>{leg(112, 32, 'batterie', 138, 104, 'middle', 116)}<T x={355} y={88} s={15.5}>chargeur</T>
      </svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{(vue === 'etiquette' ? lignes.slice(1) : lignes).map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
