// Scènes de la simulation « Caractéristique d'une pile » (1G) : le montage à manipuler et le graphe U = f(I).
import { pointsSurFil } from "./elecOutils";
import { nbf } from "./puissanceJouleModele";
import { cadre, bouton, Txt, Defs, Table, Cable } from "./DebitChargesScenes";

const ENCRE = '#0f172a', ORANGE = '#c2410c', BLEU = '#1d4ed8', VERT = '#15803d', GRIS = '#475569', ROUGE = '#b91c1c', NB = '\u00a0';

// Appareil à affichage numérique ; (x, y) = centre
const Appareil = ({ x, y, nom, val, c }) => <g transform={`translate(${x} ${y})`} filter="url(#dc2-ombre)">
  <rect x="-74" y="-42" width="148" height="84" rx="12" fill="#334155" stroke="#1e293b" strokeWidth="2"/>
  <rect x="-64" y="-32" width="128" height="40" rx="6" fill="#d9f99d"/>
  <text x="0" y="-3" textAnchor="middle" fontSize="27" fontWeight="800" fill="#14532d" fontFamily="ui-monospace, monospace">{val}</text>
  <text x="0" y="31" textAnchor="middle" fontSize="19" fontWeight="800" fill={c}>{nom}</text></g>;

// Pile plate « 4,5 V » avec ses deux lames ; (x, y) = centre
const PilePlate = ({ x, y, usee, nom }) => <g transform={`translate(${x} ${y})`} filter="url(#dc2-ombre)">
  <path d="M-44,-58 v-26 h16 v26 M28,-58 v-26 h16 v26" fill="#e7c16b" stroke="#92400e" strokeWidth="2"/>
  <rect x="-64" y="-62" width="128" height="122" rx="10" fill={usee ? '#78716c' : '#1d4ed8'} stroke="#1e293b" strokeWidth="2.5"/>
  <rect x="-64" y="-28" width="128" height="34" fill="#fbbf24"/>
  <text x="0" y="-4" textAnchor="middle" fontSize="23" fontWeight="800" fill={ENCRE}>{nom}</text>
  <text x="-36" y="-40" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">+</text><text x="36" y="-40" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">−</text></g>;

// Intérieur de la pile : source idéale en série avec r ; chaleur (0 à 1) colore r
const PileModele = ({ x, y, U0, r, chaleur }) => <g transform={`translate(${x} ${y})`}>
  <rect x="-80" y="-112" width="160" height="200" rx="14" fill="#fff7ed" stroke={ORANGE} strokeWidth="3" strokeDasharray="10 6"/>
  <path d="M0,-112 V88" stroke="#1e3a5f" strokeWidth="6"/>
  {chaleur > 0.02 && <rect x="-30" y="-92" width="60" height="78" rx="14" fill="#ef4444" opacity={0.15 + 0.55 * Math.min(1, chaleur)}/>}
  <rect x="-18" y="-86" width="36" height="66" rx="5" fill="#fff" stroke={ENCRE} strokeWidth="3"/>
  <text x="0" y="-45" textAnchor="middle" fontSize="23" fontWeight="800">r</text>
  <circle cx="0" cy="36" r="32" fill="#fff" stroke={ENCRE} strokeWidth="3"/><path d="M0,4 V68" stroke={ENCRE} strokeWidth="3"/>
  <Txt x={46} y={-44} a="start" s={17}>{nbf(r, r % 1 ? 1 : 0)}{NB}Ω</Txt><Txt x={-52} y={34} s={19} c={BLEU}>U₀</Txt><Txt x={-52} y={56} s={16} c={BLEU}>{nbf(U0, 2)}{NB}V</Txt></g>;

// ferme : interrupteur ; R : boîte à décades ; e : { I, U } ; on : { inter(), moins(), plus(), pile() }
export function SceneMontage({ t, etroit, pile = 'plate', U0 = 4.43, r = 5, R, ferme, e, modele, on = {}, invite, cacherU, cacherI, cacherR, nom = pile === 'usee' ? 'usée' : pile === 'labo' ? 'alim.' : '4,5 V' }) {
  const xa = 250, haut = 70, bas = 330, fil = [[xa, haut], [560, haut], [560, bas], [xa, bas], [xa, haut]];
  const pts = ferme && e.I > 0 ? pointsSurFil(fil, Math.min(220, 30 + 900 * e.I), t, 46) : [];
  const chaleur = ferme ? r * e.I * e.I / 0.25 : 0;
  return (<svg viewBox={etroit ? '0 -10 680 420' : '0 0 680 400'} role="img" width="100%" style={cadre()}
    aria-label={`Montage : la pile alimente une boîte à décades de ${R} ohms, interrupteur ${ferme ? 'fermé' : 'ouvert'}. Ampèremètre en série, voltmètre aux bornes de la pile.`}>
    <Defs/><Table h={420}/><Cable pts={fil}/>
    <Cable pts={[[xa, haut + 20], [84, haut + 20], [84, bas - 20], [xa, bas - 20]]}/>
    {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill="#fde047" stroke="#a16207" strokeWidth="1"/>)}
    <Appareil x={84} y={200} nom="voltmètre U" val={cacherU ? '?' : `${nbf(e.U, 2)} V`} c="#93c5fd"/>
    <g {...bouton(on.pile, 'Voir à l’intérieur de la pile')}>{modele ? <PileModele x={xa} y={200} U0={U0} r={r} chaleur={chaleur}/> : <><rect x={xa - 74} y="100" width="148" height="170" fill="transparent"/><PilePlate x={xa} y={204} usee={pile === 'usee'} nom={nom}/></>}
      {invite === 'pile' && <rect className="xa-pulse" x={xa - 72} y="116" width="144" height="154" rx="14" fill="none" stroke={ORANGE} strokeWidth="4"/>}</g>
    <g {...bouton(on.inter, ferme ? 'Ouvrir l’interrupteur' : 'Fermer l’interrupteur', ferme)}>
      <rect x="330" y="14" width="120" height="96" fill="transparent"/>
      <rect x="338" y="58" width="104" height="30" rx="8" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" filter="url(#dc2-ombre)"/>
      <path d={ferme ? 'M358,66 H424' : 'M358,66 L416,30'} stroke="#b45309" strokeWidth="8" strokeLinecap="round"/><circle cx="358" cy="68" r="7" fill="#fbbf24" stroke="#92400e"/><circle cx="424" cy="70" r="6" fill="#fbbf24" stroke="#92400e"/>
      <circle cx={ferme ? 424 : 416} cy={ferme ? 66 : 30} r="9" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2"/>
      <Txt x={390} y={112} s={18} c={GRIS}>{ferme ? 'fermé' : 'ouvert'}</Txt></g>
    {invite === 'inter' && <circle className="xa-pulse" cx="416" cy="30" r="24" fill="none" stroke={ORANGE} strokeWidth="4" pointerEvents="none"/>}
    <Appareil x={540} y={haut} nom="ampèremètre I" val={cacherI ? '?' : `${nbf(e.I * 1000, 1)} mA`} c="#fdba74"/>
    {/* boîte à décades */}
    <g filter="url(#dc2-ombre)"><rect x="452" y="140" width="216" height="126" rx="14" fill="#f8fafc" stroke="#475569" strokeWidth="3"/></g>
    <Txt x={560} y={170} s={19} c={GRIS} nu>boîte à décades</Txt>
    <text x="560" y="220" textAnchor="middle" fontSize="36" fontWeight="800" fill={ENCRE}>{cacherR ? '?' : R}{NB}Ω</text>
    {[[on.moins, 480, '−', 'Diminuer la résistance'], [on.plus, 640, '+', 'Augmenter la résistance']].map(([f, x, s, lab]) => f && <g key={s} {...bouton(f, lab)}><rect x={x - 24} y="228" width="48" height="34" rx="8" fill="#e2e8f0" stroke={ENCRE} strokeWidth="2.4"/><text x={x} y="254" textAnchor="middle" fontSize="30" fontWeight="800">{s}</text></g>)}
    {invite === 'R' && <circle className="xa-pulse" cx="480" cy="245" r="32" fill="none" stroke={ORANGE} strokeWidth="4"/>}
    {modele && chaleur > 0.15 && <Txt x={xa} y={374} c={ROUGE} s={20}>la pile chauffe</Txt>}
  </svg>);
}

// Graphe U (V) en fonction de I (mA). courbes : [{ pts: [[I, U]], c, tirets, nom }] ; pts : mesures ; point : point de fonctionnement
export function GrapheCarac({ etroit, pts = [], courbes = [], point, xmax = 200, ymin = 0, ymax = 5, U0, note }) {
  const W = 680, H = etroit ? 440 : 380, x0 = 74, x1 = W - 26, y0 = H - 58, y1 = 30;
  const X = i => x0 + i / xmax * (x1 - x0), Y = u => y0 - (u - ymin) / (ymax - ymin) * (y0 - y1);
  const pasY = (ymax - ymin) <= 2 ? 0.5 : (ymax - ymin) <= 6 ? 1 : 2, gy = [];
  for (let u = Math.ceil(ymin / pasY) * pasY; u <= ymax + 1e-9; u += pasY) gy.push(u);
  const gx = [0, 1, 2, 3, 4].map(k => k * xmax / 4);
  return (<svg viewBox={`0 0 ${W} ${H}`} role="img" width="100%" style={cadre(620, '#fff')}
    aria-label={`Graphe de la tension U en volts en fonction de l’intensité I en milliampères${pts.length ? `, ${pts.length} mesures` : ''}.`}>
    {gy.map(u => <g key={u}><path d={`M${x0},${Y(u)} H${x1}`} stroke="#e2e8f0" strokeWidth="1.5"/><text x={x0 - 10} y={Y(u) + 7} textAnchor="end" fontSize="20" fill={GRIS}>{nbf(u, pasY < 1 ? 1 : 0)}</text></g>)}
    {gx.map(i => <g key={i}><path d={`M${X(i)},${y1} V${y0}`} stroke="#e2e8f0" strokeWidth="1.5"/><text x={X(i)} y={y0 + 24} textAnchor="middle" fontSize="20" fill={GRIS}>{nbf(i, 0)}</text></g>)}
    <path d={`M${x0},${y1 - 10} V${y0} H${x1 + 8}`} fill="none" stroke={ENCRE} strokeWidth="2.6"/>
    <Txt x={x0 + 8} y={y1 - 6} a="start" s={20} nu>U (V){ymin > 0 ? ' — l’axe ne part pas de 0' : ''}</Txt><Txt x={x1} y={H - 8} a="end" s={20} nu>I (mA)</Txt>
    <clipPath id="cp-zone"><rect x={x0} y={y1} width={x1 - x0} height={y0 - y1}/></clipPath>
    <g clipPath="url(#cp-zone)">{courbes.map((c, k) => <polyline key={k} points={c.pts.map(([i, u]) => `${X(i)},${Y(u)}`).join(' ')} fill="none" stroke={c.c} strokeWidth="4" strokeDasharray={c.tirets ? '10 7' : undefined}/>)}</g>
    {pts.map(([i, u], k) => <circle key={k} cx={X(i)} cy={Y(u)} r="7" fill={BLEU} stroke="#fff" strokeWidth="2"/>)}
    {U0 !== undefined && <><circle cx={X(0)} cy={Y(U0)} r="10" fill="none" stroke={ORANGE} strokeWidth="4"/><Txt x={X(0) + 16} y={Y(U0) - 12} a="start" c={ORANGE} s={21}>U₀</Txt></>}
    {point && <><path d={`M${X(point[0])},${y0} V${Y(point[1])} H${x0}`} fill="none" stroke={VERT} strokeWidth="2.4" strokeDasharray="5 5"/><circle cx={X(point[0])} cy={Y(point[1])} r="10" fill={VERT} stroke="#fff" strokeWidth="2.5"/></>}
    {courbes.filter(c => c.nom).map((c, k) => <Txt key={c.nom} x={x1 - 6} y={y0 - 16 - 28 * k} a="end" c={c.c} s={19}>{c.nom}</Txt>)}
    {note && <Txt x={x1 - 6} y={y1 + 22} a="end" c={ORANGE} s={21}>{note}</Txt>}
  </svg>);
}
