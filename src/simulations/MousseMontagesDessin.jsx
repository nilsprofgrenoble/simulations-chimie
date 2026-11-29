// Dessins PURS des montages de la simulation 226 (aucune dépendance au reste du site : ils servent aussi aux exercices). Montages ANIMÉS de la simulation 226 « Mousses » : Ross-Miles (on verse, puis la mousse vieillit) et Bikerman (le gaz traverse un fritté, la mousse monte jusqu'au plateau).
// Principe : un dessin pur (MontageRM, MontageBik) qui ne dépend que de l'état et du temps ; deux petits « lecteurs » (LectureRM, LectureBik) qui le font vivre.
// Le temps de l'expérience (minutes) vient du modèle mousseModele.js : l'animation n'invente rien, elle montre ce que le modèle calcule.
import * as M from "./mousseModele";
import { fr, clamp, BK } from "./mousseMontagesTemps";

const C = { eau: '#dbeafe', eauFort: '#93c5fd', trait: '#475569', txt: '#0f172a', gris: '#64748b', orange: '#b45309', vert: '#15803d', rouge: '#b91c1c', violet: '#7c3aed', bleu: '#1d4ed8', verre: '#94a3b8', metal: '#cbd5e1' };

const PXCM = 6.5;                                              // pixels par centimètre de mousse (même échelle que l'éprouvette statique)

const T = (x, y, s, o = {}) => <text x={x} y={y} fontSize={o.size ?? 13} fontWeight={o.gras ? 700 : 400} fill={o.fill ?? C.txt} textAnchor={o.anchor ?? 'middle'} fontFamily="inherit" {...(o.rot ? { transform: `rotate(-90 ${x} ${y})` } : {})} {...(o.halo ? { stroke: '#f8fafc', strokeWidth: 3, paintOrder: 'stroke' } : {})}>{s}</text>;

// Durées de l'animation (secondes réelles) et correspondance avec le temps de l'expérience (minutes)






const STYLE = `
  .mo-jet { stroke-dasharray: 7 6; }
  .mo-reflet { fill: white; opacity: .55; }
  @media (prefers-reduced-motion: no-preference) {
    .mo-jet.vit { animation: mo-jet .35s linear infinite; }
    @keyframes mo-jet { to { stroke-dashoffset: -13; } }
    .mo-monte { animation: mo-mt 2.4s linear infinite; } @keyframes mo-mt { from { transform: translateY(0); } to { transform: translateY(-30px); } }
    .mo-bul { animation: mo-bl 1.3s ease-in infinite; } @keyframes mo-bl { from { transform: translateY(0); opacity: .95; } to { transform: translateY(-30px); opacity: .25; } }
    .mo-pop { animation: mo-pp .9s ease-out infinite; transform-box: fill-box; transform-origin: center; } @keyframes mo-pp { 0% { transform: scale(1); opacity: 1; } 70% { transform: scale(1.45); opacity: .15; } 100% { transform: scale(1.5); opacity: 0; } }
    .mo-gaz { animation: mo-gz .6s linear infinite; } @keyframes mo-gz { to { stroke-dashoffset: -14; } }
  }`;

// ---------- mousse : bulles accolées dans une colonne [x0, x0 + w], de la base yliq au sommet ytop ----------
function Mousse({ id, x0, w, ytop, yliq, monte }) {
  const rows = Math.ceil((yliq - ytop) / 15) + 3, els = [];
  for (let k = -1; k < rows; k++) for (let j = 0; j < 5; j++) els.push(<circle key={`${k}-${j}`} cx={x0 + 12 + (((k % 2) + 2) % 2) * 9 + j * 18} cy={yliq - 9 - k * 15} r={7 + ((j + (k + 2) * 3) % 3)} fill="white" stroke="#94a3b8" strokeWidth="1.4"/>);
  return <g>
    <defs><clipPath id={id}><rect x={x0} y={ytop} width={w} height={Math.max(0, yliq - ytop)}/></clipPath></defs>
    <g clipPath={`url(#${id})`}><rect x={x0} y={ytop} width={w} height={Math.max(0, yliq - ytop)} fill="#f8fafc"/>
      <g className={monte ? 'mo-monte' : undefined} style={monte === false ? { animationPlayState: 'paused' } : undefined}>{els}</g></g>
  </g>;
}
function Echelle({ x, yliq, vals }) {
  return <g>{vals.map(v => <g key={v}><line x1={x} y1={yliq - v * PXCM} x2={x + 9} y2={yliq - v * PXCM} stroke={C.trait} strokeWidth="1.6"/>{T(x + 13, yliq - v * PXCM + 4, String(v), { size: 12, anchor: 'start' })}</g>)}</g>;
}

// ---------- Ross-Miles : l'ampoule de 200 mL verse de 90 cm de haut dans l'éprouvette qui contient 50 mL ----------
// pour : 0 (ampoule pleine, rien versé) à 1 (tout versé) ; tps : minutes écoulées depuis la fin du versement
export function MontageRM({ e, tps = 0, pour = 1, verse = false, titre = true, max = 420 }) {
  const yliq = 382, H0 = M.H0(e);
  const hh = pour < 1 ? H0 * (1 - Math.pow(1 - pour, 2)) : M.hauteurRM(e, tps);
  const h = clamp(hh, 0, 26), ytop = yliq - h * PXCM, yJet = Math.min(yliq, ytop);
  const niveau = 24 + 100 * clamp(pour);                       // sommet du liquide dans l'ampoule
  return (
    <svg role="img" viewBox="0 0 360 436" width="100%" style={{ display: 'block', maxWidth: max, margin: '0 auto' }}
      aria-label={`Montage de Ross-Miles : une ampoule de 200 mL de solution tensioactive, placée 90 cm au-dessus, se vide dans une éprouvette graduée qui contient déjà 50 mL de la même solution ; la mousse formée atteint ${fr(h, 1)} cm${pour >= 1 ? ` à ${fr(tps, 1)} minutes` : ' pendant le versement'}`}>
      <style>{STYLE}</style>
      <defs>
        <clipPath id="mo-amp"><path d="M160,20 H200 V112 L186,128 H174 L160,112 Z"/></clipPath>
        <linearGradient id="mo-verre" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset=".5" stopColor="#ffffff"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient>
      </defs>
      {/* support */}
      <rect x="28" y="410" width="250" height="9" rx="3" fill="#94a3b8"/>
      <rect x="56" y="30" width="7" height="382" rx="3" fill="#94a3b8"/><rect x="63" y="60" width="97" height="6" rx="2" fill="#94a3b8"/>
      {/* ampoule */}
      <path d="M160,20 H200 V112 L186,128 H174 L160,112 Z" fill="white" stroke={C.verre} strokeWidth="3" strokeLinejoin="round"/>
      <g clipPath="url(#mo-amp)"><rect x="160" y={niveau} width="40" height={130 - niveau} fill={C.eauFort}/></g>
      <rect x="165" y="26" width="4" height="82" rx="2" className="mo-reflet"/>
      {T(210, 54, 'ampoule de', { size: 12, anchor: 'start', fill: C.gris })}{T(210, 70, '200 mL de', { size: 12, anchor: 'start', fill: C.gris })}{T(210, 86, 'solution', { size: 12, anchor: 'start', fill: C.gris })}
      {/* hauteur de chute */}
      <g stroke={C.orange} strokeWidth="2" fill={C.orange}>
        <line x1="112" y1="132" x2="112" y2="236" fill="none"/><line x1="112" y1="268" x2="112" y2="378" fill="none"/>
        <polygon points="112,129 107,139 117,139" stroke="none"/><polygon points="112,381 107,371 117,371" stroke="none"/>
        <line x1="104" y1="240" x2="120" y2="232" fill="none"/><line x1="104" y1="270" x2="120" y2="262" fill="none"/>
      </g>
      {T(100, 252, '90 cm', { size: 13, gras: true, fill: C.orange, rot: true, anchor: 'middle' })}
      {/* jet de solution : il tombe sur la mousse en formation */}
      {pour > 0 && pour < 1 && <line x1="180" y1="130" x2="180" y2={yJet} stroke={C.eauFort} strokeWidth="4" strokeLinecap="round" className={`mo-jet ${verse ? 'vit' : ''}`}/>}
      {/* éprouvette, 50 mL de solution et mousse */}
      <rect x="130" y="200" width="100" height="210" rx="6" fill="url(#mo-verre)" stroke={C.verre} strokeWidth="3"/>
      <rect x="132" y={yliq} width="96" height="26" fill={C.eau}/>
      <Mousse id="mo-clipRM" x0={131} w={98} ytop={ytop} yliq={yliq}/>
      {h > 0.05 && <line x1="124" y1={ytop} x2="236" y2={ytop} stroke={C.violet} strokeWidth="2.5" strokeDasharray="5 3"/>}
      <Echelle x={230} yliq={yliq} vals={[0, 5, 10, 15, 20, 25]}/>
      {T(240, 196, 'cm', { size: 12, fill: C.gris })}
      {T(244, 404, '50 mL de solution', { size: 12, anchor: 'start', fill: C.gris })}
      {/* lecture */}
      {titre && <g>{T(306, 262, 'hauteur', { size: 13, gras: true, fill: C.violet })}{T(306, 282, `${fr(h, 1)} cm`, { size: 16, gras: true, fill: C.violet })}
        {pour >= 1 ? T(306, 306, `t = ${fr(tps, 1)} min`, { size: 13, gras: true }) : T(306, 306, 'on verse…', { size: 13, gras: true, fill: C.bleu })}</g>}
      {T(180, 430, 'schéma non à l’échelle', { size: 12, fill: C.gris })}
    </svg>);
}

// ---------- Bikerman : un gaz à débit constant traverse un fritté ; la mousse s'accumule jusqu'à un plateau ----------
// tMin : minutes écoulées ; marche : le gaz est-il en train de passer ? ; joue : l'animation tourne
export function MontageBik({ e, tMin = 0, joue = false, neutre = false, max = 420 }) {
  const yliq = 362, gazOn = tMin < BK.stop;
  const h = clamp(M.hauteurB(e, tMin, BK.stop), 0, 30), ytop = yliq - h * PXCM, pl = M.plateauB(e);
  const vit = joue && gazOn;
  const bulles = [[146, 0], [160, .45], [174, .9], [188, .2], [202, .65], [216, 1.05]];
  return (
    <svg role="img" viewBox="0 84 360 356" width="100%" style={{ display: 'block', maxWidth: max, margin: '0 auto' }}
      aria-label={`Montage de Bikerman : une colonne contient 20 mL de solution ; un gaz à débit constant, injecté à travers un fritté en bas, fabrique la mousse qui s'accumule jusqu'à ${fr(h, 1)} cm à ${fr(tMin, 1)} minutes ; ${gazOn ? 'le gaz passe' : 'le gaz est arrêté'}`}>
      <style>{STYLE}</style>
      <defs><linearGradient id="mo-verre2" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset=".5" stopColor="#ffffff"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient></defs>
      {/* colonne, liquide, fritté */}
      <rect x="130" y="110" width="100" height="296" rx="6" fill="url(#mo-verre2)" stroke={C.verre} strokeWidth="3"/>
      <rect x="132" y={yliq} width="96" height="30" fill={C.eau}/>
      <Mousse id="mo-clipBK" x0={131} w={98} ytop={ytop} yliq={yliq} monte={h > 0.3 ? (vit ? true : false) : undefined}/>
      {/* bulles de gaz qui montent dans le liquide */}
      {bulles.map(([x, d]) => <circle key={x} cx={x} cy={yliq + 26} r="3.2" fill="white" stroke={C.bleu} strokeWidth="1.3" className={vit ? 'mo-bul' : undefined} style={vit ? { animationDelay: `${d}s` } : undefined}/>)}
      <rect x="132" y="392" width="96" height="10" fill={C.metal} stroke={C.trait} strokeWidth="1.2"/>
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={140 + i * 8} cy="397" r="1.6" fill={C.trait}/>)}
      {T(244, 400, 'fritté', { size: 12, anchor: 'start', fill: C.gris })}
      {T(244, yliq + 22, '20 mL de solution', { size: 12, anchor: 'start', fill: C.gris })}
      {/* arrivée du gaz */}
      <path d="M62,424 H180 V404" fill="none" stroke={gazOn ? C.bleu : C.metal} strokeWidth="5" strokeLinecap="round"/>
      {gazOn && <path d="M66,424 H180 V408" fill="none" stroke="white" strokeWidth="2" strokeDasharray="4 10" className={vit ? 'mo-gaz' : undefined}/>}
      <rect x="22" y="394" width="40" height="40" rx="9" fill={gazOn ? '#dbeafe' : '#f1f5f9'} stroke={gazOn ? C.bleu : C.gris} strokeWidth="2.5"/>
      {T(42, 419, 'gaz', { size: 13, gras: true, fill: gazOn ? C.bleu : C.gris })}
      {T(8, 380, gazOn ? 'gaz : débit constant' : 'gaz arrêté', { size: 12, gras: true, anchor: 'start', fill: gazOn ? C.bleu : C.rouge })}
      {/* plateau, échelle, lecture */}
      {!neutre && pl < 28 && <g><line x1="124" y1={yliq - pl * PXCM} x2="236" y2={yliq - pl * PXCM} stroke={C.orange} strokeWidth="1.8" strokeDasharray="5 4"/></g>}
      {h > 0.05 && <line x1="124" y1={ytop} x2="236" y2={ytop} stroke={C.violet} strokeWidth="2.5" strokeDasharray="5 3"/>}
      <Echelle x={230} yliq={yliq} vals={[0, 10, 20, 30]}/>
      {T(240, 124, 'cm', { size: 12, fill: C.gris })}
      {!neutre && h > 4.5 && T(300, ytop + 4, 'rupture', { size: 12.5, gras: true, anchor: 'start', fill: C.rouge })}
      {!neutre && h > 0.3 && <g stroke={C.rouge} strokeWidth="2.2" fill={C.rouge}><line x1="296" y1={ytop} x2="284" y2={ytop}/><polygon points={`280,${ytop} 288,${ytop - 5} 288,${ytop + 5}`} stroke="none"/></g>}
      {!neutre && gazOn && h > 0.3 && <g>{T(300, yliq - 14, 'formation', { size: 12.5, gras: true, anchor: 'start', fill: C.bleu })}<g stroke={C.bleu} strokeWidth="2.2" fill={C.bleu}><line x1="296" y1={yliq - 10} x2="284" y2={yliq - 10}/><polygon points={`280,${yliq - 10} 288,${yliq - 15} 288,${yliq - 5}`} stroke="none"/></g></g>}
      {vit && h > 1 && [150, 182, 212].map((x, i) => <circle key={x} cx={x} cy={ytop + 9 + (i % 2) * 5} r="7" fill="none" stroke={C.rouge} strokeWidth="2" className="mo-pop" style={{ animationDelay: `${i * 0.3}s` }}/>)}
      {!neutre && <g>{T(70, 150, 'hauteur', { size: 13, gras: true, fill: C.violet })}{T(70, 172, `${fr(h, 1)} cm`, { size: 16, gras: true, fill: C.violet })}{T(70, 196, `t = ${fr(tMin, 1)} min`, { size: 13, gras: true })}</g>}
      {T(180, 100, 'colonne à mousse', { size: 12, fill: C.gris })}
    </svg>);
}

