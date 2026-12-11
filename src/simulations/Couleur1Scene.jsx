// Scènes et cartes de la simulation 417 « Voir les couleurs » (première STL). Couleurs des cônes : S bleu, M vert, L rouge (convention du schéma, rappelée :
// les cônes ne « voient » pas une seule couleur). Toutes les valeurs viennent de couleur1Modele.js.
import * as M from "./couleur1Modele";

const B = M.B, nb = M.nbf;
const K = { S: '#2563eb', M: '#16a34a', L: '#dc2626', txt: '#0f172a', gris: '#475569', axe: '#94a3b8', clair: '#e2e8f0' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const Txt = ({ x, y, children, s = 15, c = K.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c}>{children}</text>;

// ───────────── Courbes de sensibilité des cônes ─────────────
export function GrapheCones({ marques = [], sans = null, valeurs = true, label }) {
  const x0 = 54, x1 = 466, y0 = 204, y1 = 40, X = l => x0 + (x1 - x0) * (l - M.LMIN) / (M.LMAX - M.LMIN), Y = p => y0 - (y0 - y1) * p / 100;
  const courbe = k => { const p = []; for (let l = M.LMIN; l <= M.LMAX; l += 2) p.push(`${X(l).toFixed(1)},${Y(100 * M.cone(k, l)).toFixed(1)}`); return p.join(' '); };
  const pics = { S: 450, M: 550, L: 580 };
  const bandes = []; for (let l = M.LMIN; l < M.LMAX; l += 5) bandes.push(l);
  return (
    <svg viewBox="0 -18 480 288" style={stl()} role="img" aria-label={label || `Courbes de sensibilité des trois types de cônes en fonction de la longueur d’onde : S maximal vers 450 nm, M vers 550 nm, L vers 580 nm.${marques.length ? ` Repère${marques.length > 1 ? 's' : ''} à ${marques.map(m => m.lam).join(' et ')} nm.` : ''}${sans ? ` Cônes ${sans} absents.` : ''}`}>
      <Txt x={x0} y={2} a="start" s={15} c={K.gris} w={600}>sensibilité (% du maximum)</Txt>
      {[0, 50, 100].map(p => <g key={p}><line x1={x0} x2={x1} y1={Y(p)} y2={Y(p)} stroke={p ? K.clair : K.axe} strokeWidth={p ? 1 : 1.5} /><Txt x={x0 - 6} y={Y(p) + 5} a="end" s={14} c={K.gris} w={600}>{p}</Txt></g>)}
      {bandes.map(l => <rect key={l} x={X(l)} y={212} width={X(l + 5) - X(l) + 0.6} height={12} fill={M.cssMono(l + 2.5)} />)}
      {[400, 450, 500, 550, 600, 650, 700].map(l => <g key={l}><line x1={X(l)} x2={X(l)} y1={y0} y2={y0 + 6} stroke={K.gris} strokeWidth="1.4" /><Txt x={X(l)} y={242} s={14} c={K.gris} w={600}>{l}</Txt></g>)}
      <Txt x={x1} y={264} a="end" s={14} c={K.gris} w={600}>longueur d’onde λ (nm)</Txt>
      {['S', 'M', 'L'].map(k => <g key={k}>
        <polyline points={courbe(k)} fill="none" stroke={sans === k ? '#cbd5e1' : K[k]} strokeWidth="3" strokeDasharray={sans === k ? '6 5' : undefined} strokeLinejoin="round" />
        <Txt x={X(pics[k]) + (k === 'L' ? 22 : k === 'M' ? -20 : 0)} y={Y(100) - 6} c={sans === k ? '#94a3b8' : K[k]} s={16}>{sans === k ? `${k} absent` : k}</Txt>
      </g>)}
      {marques.map((m, i) => <g key={i}>
        <line x1={X(m.lam)} x2={X(m.lam)} y1={y1 - 4} y2={y0} stroke={M.cssMono(m.lam)} strokeWidth="3" opacity="0.9" />
        {valeurs && ['S', 'M', 'L'].filter(k => k !== sans && M.cone(k, m.lam) > 0.02).map(k => { const p = 100 * M.cone(k, m.lam); return <g key={k}><circle cx={X(m.lam)} cy={Y(p)} r="5.5" fill={K[k]} stroke="white" strokeWidth="2" />
          <Txt x={X(m.lam) + (m.lam > 640 ? -10 : 10)} y={Y(p) + 5} a={m.lam > 640 ? 'end' : 'start'} s={14} c={K[k]}>{nb(p, 0)} %</Txt></g>; })}
        <Txt x={X(m.lam)} y={y1 - 24} s={14} c={K.txt}>{m.lam} nm</Txt>
      </g>)}
    </svg>);
}

// ───────────── Stimulation des cônes et couleur perçue ─────────────
export function Barres({ rep, couleur, sans = null, titre = 'répartition de la stimulation', percu = 'couleur perçue' }) {
  const ks = ['S', 'M', 'L'], X0 = 98, W = 220;
  return (
    <svg viewBox="0 0 480 150" style={stl()} role="img" aria-label={`Stimulation relative des cônes : S ${nb(rep.S)} %, M ${nb(rep.M)} %, L ${nb(rep.L)} %${sans ? `, cônes ${sans} absents` : ''}. Couleur perçue affichée dans le disque.`}>
      <Txt x={10} y={20} a="start" s={14} c={K.gris} w={600}>{titre}</Txt>
      {ks.map((k, i) => { const y = 36 + 36 * i; return <g key={k}>
        <Txt x={X0 - 10} y={y + 17} a="end" s={15} c={sans === k ? '#94a3b8' : K[k]}>cônes {k}</Txt>
        <rect x={X0} y={y} width={W} height={24} rx="5" fill="#f1f5f9" />
        {sans !== k && <rect x={X0} y={y} width={W * Math.min(100, rep[k]) / 100} height={24} rx="5" fill={K[k]} style={{ transition: 'width .25s' }} />}
        <Txt x={X0 + W + 8} y={y + 17} a="start" s={15} c={sans === k ? '#94a3b8' : K.txt}>{sans === k ? 'absents' : `${nb(rep[k])} %`}</Txt>
      </g>; })}
      <circle cx={418} cy={74} r={44} fill={couleur} stroke="#cbd5e1" strokeWidth="2" />
      <Txt x={418} y={140} s={14} c={K.gris} w={600}>{percu}</Txt>
    </svg>);
}

// ───────────── Écran : trois lumières qui se superposent, et un pixel vu de près ─────────────
export function Ecran({ r, v, b, pixel = true }) {
  const c = [[118, 84, 'rgb(255,0,0)', r], [180, 84, 'rgb(0,255,0)', v], [149, 138, 'rgb(0,0,255)', b]];
  return (
    <svg viewBox="0 0 480 220" style={stl()} role="img" aria-label={`Trois lumières rouge, verte et bleue d’intensités ${nb(r * 100)} %, ${nb(v * 100)} % et ${nb(b * 100)} % se superposent sur un fond noir ; là où elles se recouvrent, les couleurs s’additionnent. À droite, un pixel d’écran vu de près et la couleur vue de loin.`}>
      <rect x="6" y="6" width="290" height="208" rx="12" fill="#000" />
      <g style={{ isolation: 'isolate' }}>{c.map(([x, y, col, a], i) => <circle key={i} cx={x} cy={y} r="56" fill={col} opacity={a} style={{ mixBlendMode: 'screen' }} />)}</g>
      {pixel && <g>
        <Txt x={388} y={24} s={14} c={K.gris} w={600}>un pixel, de près</Txt>
        <rect x={340} y={34} width={96} height={96} rx="6" fill="#111" />
        {[[0, 'rgb(255,0,0)', r], [1, 'rgb(0,255,0)', v], [2, 'rgb(0,0,255)', b]].map(([i, col, a]) => <rect key={i} x={346 + 30 * i} y={40} width={24} height={84} rx="3" fill={col} opacity={Math.max(0.06, a)} />)}
        <Txt x={388} y={156} s={14} c={K.gris} w={600}>vu de loin</Txt>
        <rect x={356} y={164} width={64} height={44} rx="8" fill={M.cssRVB(r, v, b)} stroke="#cbd5e1" strokeWidth="2" />
      </g>}
    </svg>);
}

// ───────────── Objet éclairé, éventuellement à travers un filtre ─────────────
function Bandes({ x, y, c, titre }) {
  return (<g>
    <Txt x={x + 46} y={y - 8} s={13.5} c={K.gris} w={600}>{titre}</Txt>
    {[0, 1, 2].map(i => <g key={i}><rect x={x + 32 * i} y={y} width="26" height="26" rx="5" fill={c[i] > 0.05 ? ['#ef4444', '#22c55e', '#3b82f6'][i] : '#fff'} stroke="#94a3b8" strokeWidth="1.5" />
      <Txt x={x + 32 * i + 13} y={y + 18} s={14} c={c[i] > 0.05 ? '#fff' : '#94a3b8'}>{'RVB'[i]}</Txt></g>)}
  </g>);
}
function FormeObjet({ forme, cx, cy, fill }) {
  const st = { fill, stroke: '#334155', strokeWidth: 2.5 };
  if (forme === 'long') return <rect x={cx - 46} y={cy - 18} width={92} height={36} rx="18" {...st} />;
  if (forme === 'feuille' || forme === 'ardoise') return <rect x={cx - 34} y={cy - 40} width={68} height={80} rx="4" {...st} />;
  if (forme === 'citron') return <ellipse cx={cx} cy={cy} rx="44" ry="30" {...st} />;
  if (forme === 'fleur') return <g>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx={cx + 20 * Math.cos(a * Math.PI / 180)} cy={cy + 20 * Math.sin(a * Math.PI / 180)} rx="16" ry="11" transform={`rotate(${a} ${cx + 20 * Math.cos(a * Math.PI / 180)} ${cy + 20 * Math.sin(a * Math.PI / 180)})`} {...st} />)}<circle cx={cx} cy={cy} r="9" fill="#1e293b" /></g>;
  return <circle cx={cx} cy={cy} r="38" {...st} />;
}
// cache : 'diff' masque la lumière diffusée et la couleur de l'objet ; 'filtre' masque aussi la lumière après le filtre (question pas encore résolue).
export function SceneObjet({ lum, filtre = null, obj, montrerBandes = true, cache = null }) {
  const apresF = filtre ? B.traverse(lum, filtre.v) : lum, diff = B.traverse(apresF, obj.v);
  const col = c => (c.every(x => x < 0.05) ? 'transparent' : M.cssRVB(...c));
  const percu = diff.every(x => x < 0.05) ? '#1e1e1e' : M.cssRVB(...diff);
  const fx = 170, ox = 300, cF = cache === 'filtre', cD = !!cache;
  return (
    <svg viewBox="0 0 480 250" style={stl()} role="img" aria-label={cD ? `Une lampe envoie de la lumière ${B.nomCouleur(lum)}${filtre ? `, qui traverse ${filtre.nom}` : ''}. Elle éclaire ${obj.nom} : à vous de prévoir ce qu’on voit.` : `Une lampe envoie de la lumière ${B.nomCouleur(lum)}${filtre ? `, qui traverse ${filtre.nom} et devient ${B.nomCouleur(apresF)}` : ''}. Elle éclaire ${obj.nom}, qui diffuse ${B.listeBandes(diff)} : il paraît ${B.nomCouleur(diff)}.`}>
      <rect x="0" y="0" width="480" height="168" rx="12" fill="#1f2937" />
      {/* lampe */}
      <rect x="18" y="62" width="34" height="44" rx="6" fill="#475569" /><path d="M52,66 L70,56 L70,112 L52,102 Z" fill="#64748b" />
      {/* faisceaux */}
      <path d={`M70,62 L${filtre ? fx : ox - 40},70 L${filtre ? fx : ox - 40},98 L70,106 Z`} fill={col(lum)} opacity="0.55" />
      {filtre && !cF && <path d={`M${fx + 8},70 L${ox - 40},74 L${ox - 40},94 L${fx + 8},98 Z`} fill={col(apresF)} opacity="0.55" />}
      {filtre && <g><rect x={fx} y="50" width="9" height="68" rx="2" fill={M.cssRVB(...filtre.v)} stroke="#e2e8f0" strokeWidth="1.5" opacity="0.9" /><Txt x={fx + 4} y={140} s={14} c="#e2e8f0" w={600}>{filtre.court}</Txt></g>}
      <FormeObjet forme={obj.forme} cx={ox} cy={84} fill={cD ? '#64748b' : percu} />
      {cD && <Txt x={ox} y={92} s={26} c="#f8fafc" w={800}>?</Txt>}
      <Txt x={ox} y={150} s={14} c="#e2e8f0" w={600}>{obj.court}</Txt>
      {/* lumière diffusée vers l'œil */}
      {!cD && diff.some(x => x > 0.05) && <path d={`M${ox + 40},78 L430,68 L430,100 L${ox + 40},90 Z`} fill={col(diff)} opacity="0.55" />}
      <g transform="translate(446 84)"><path d="M-16,0 Q0,-14 16,0 Q0,14 -16,0 Z" fill="#f8fafc" /><circle r="6" fill="#0f172a" /></g>
      <Txt x={446} y={124} s={14} c="#e2e8f0" w={600}>œil</Txt>
      {montrerBandes && <g>
        <Bandes x={10} y={196} c={lum} titre="lumière émise" />
        {filtre && !cF && <Bandes x={170} y={196} c={apresF} titre="après le filtre" />}
        {!cD && <Bandes x={filtre ? 330 : 250} y={196} c={diff} titre="diffusée vers l’œil" />}
      </g>}
    </svg>);
}

// ───────────── Synthèse soustractive : filtres ou encres superposés sur fond blanc ─────────────
export function Soustractive({ c, m, j, label = 'encres' }) {
  const d = [[118, 84, '#00ffff', c, 'cyan'], [180, 84, '#ff00ff', m, 'magenta'], [149, 138, '#ffff00', j, 'jaune']];
  const t = [c ? 0 : 1, m ? 0 : 1, j ? 0 : 1];   // bandes absorbées : cyan absorbe R, magenta absorbe V, jaune absorbe B
  const reste = [t[0], t[1], t[2]];
  return (
    <svg viewBox="0 0 480 220" style={stl()} role="img" aria-label={`Synthèse soustractive : ${label} ${[c && 'cyan', m && 'magenta', j && 'jaune'].filter(Boolean).join(', ') || 'aucune'} superposées sur fond blanc. Là où elles se recouvrent, chacune retire sa part de lumière.`}>
      <rect x="6" y="6" width="290" height="208" rx="12" fill="#fff" stroke="#cbd5e1" />
      <g style={{ isolation: 'isolate' }}>{d.map(([x, y, col, on, n]) => on ? <circle key={n} cx={x} cy={y} r="56" fill={col} style={{ mixBlendMode: 'multiply' }} /> : <circle key={n} cx={x} cy={y} r="56" fill="none" stroke="#cbd5e1" strokeDasharray="5 5" />)}</g>
      <Txt x={388} y={30} s={14} c={K.gris} w={600}>au centre, il reste</Txt>
      {[0, 1, 2].map(i => <g key={i}><rect x={346 + 30 * i} y={42} width="26" height="26" rx="5" fill={reste[i] ? ['#ef4444', '#22c55e', '#3b82f6'][i] : '#fff'} stroke="#94a3b8" strokeWidth="1.5" /><Txt x={359 + 30 * i} y={60} s={14} c={reste[i] ? '#fff' : '#94a3b8'}>{'RVB'[i]}</Txt></g>)}
      <rect x={356} y={86} width={64} height={44} rx="8" fill={M.cssRVB(...reste)} stroke="#cbd5e1" strokeWidth="2" />
      <Txt x={388} y={152} s={15} c={K.txt}>{B.nomCouleur(reste)}</Txt>
    </svg>);
}

// ───────────── Spectre d'absorption d'un colorant ─────────────
export function SceneColorant({ centre }) {
  const x0 = 54, x1 = 330, y0 = 170, y1 = 40, X = l => x0 + (x1 - x0) * (l - 400) / 300, Y = a => y0 - (y0 - y1) * a / 1.6;
  const p = []; for (let l = 400; l <= 700; l += 3) p.push(`${X(l).toFixed(1)},${Y(M.absorbance(l, centre)).toFixed(1)}`);
  const bandes = []; for (let l = 400; l < 700; l += 5) bandes.push(l);
  return (
    <svg viewBox="0 0 480 230" style={stl()} role="img" aria-label={`Spectre d’absorption d’un colorant : il absorbe surtout vers ${centre} nanomètres (${M.nomAbsorbe(centre)}). En lumière blanche, la solution paraît ${M.nomPercuColorant(centre)}.`}>
      <Txt x={x0} y={24} a="start" s={14} c={K.gris} w={600}>absorbance A</Txt>
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={K.axe} strokeWidth="1.5" /><line x1={x0} x2={x0} y1={y1 - 6} y2={y0} stroke={K.axe} strokeWidth="1.5" />
      {bandes.map(l => <rect key={l} x={X(l)} y={y0 + 6} width={X(l + 5) - X(l) + 0.6} height={12} fill={M.cssMono(l + 2.5)} />)}
      {[400, 500, 600, 700].map(l => <Txt key={l} x={X(l)} y={y0 + 36} s={14} c={K.gris} w={600}>{l}</Txt>)}
      <Txt x={x1} y={y0 + 56} a="end" s={14} c={K.gris} w={600}>λ (nm)</Txt>
      <polyline points={p.join(' ')} fill="none" stroke="#7c3aed" strokeWidth="3" />
      <Txt x={404} y={30} s={14} c={K.gris} w={600}>la solution</Txt>
      <path d="M372,44 L372,150 Q372,166 388,166 L420,166 Q436,166 436,150 L436,44" fill="none" stroke="#64748b" strokeWidth="3" />
      <rect x={375} y={72} width={58} height={91} fill={M.cssColorant(centre)} />
      <Txt x={404} y={196} s={14} c={K.gris} w={600}>en lumière blanche</Txt>
    </svg>);
}

// ───────────── Une corbeille de fruits, vue par un œil normal ou daltonien ─────────────
export function Fruits({ sans = null }) {
  const c = h => M.vuPar(h, sans);
  return (
    <svg viewBox="0 0 480 200" style={stl()} role="img" aria-label={`Une corbeille avec des fraises rouges, des feuilles vertes, une orange, une prune bleue et un citron jaune, ${sans ? `telle que la voit une personne atteinte de ${M.NOM_SANS[sans]}` : 'vue par un œil sans défaut'}.`}>
      <rect x="0" y="0" width="480" height="200" rx="12" fill={c('#f8fafc')} />
      <path d="M70,120 L410,120 L380,186 L100,186 Z" fill={c('#a16207')} />
      {[[120, 96], [200, 80], [300, 84]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="40" ry="16" fill={c('#16a34a')} transform={`rotate(${-20 + 20 * i} ${x} ${y})`} />)}
      {[[150, 108], [178, 112], [164, 92]].map(([x, y], i) => <path key={i} d={`M${x},${y - 16} q15,0 14,14 q-4,14 -14,20 q-10,-6 -14,-20 q-1,-14 14,-14 z`} fill={c('#dc2626')} />)}
      <circle cx={250} cy={100} r={26} fill={c('#f97316')} />
      <circle cx={320} cy={104} r={22} fill={c('#4338ca')} />
      <ellipse cx={372} cy={104} rx={26} ry={19} fill={c('#facc15')} />
      <Txt x={240} y={30} s={15} c={c('#0f172a')}>{sans ? `vue par un œil atteint de ${sans === 'M' ? 'deutéranopie' : sans === 'L' ? 'protanopie' : 'tritanopie'}` : 'vue par un œil sans défaut'}</Txt>
    </svg>);
}

// ───────────── Cartes « À retenir » ─────────────
const cs = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto 6px', background: 'white', borderRadius: 8 };
const Tc = ({ x, y, children, s = 14, c = K.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export function CarteCones() {
  const x0 = 24, x1 = 286, y0 = 120, y1 = 40, X = l => x0 + (x1 - x0) * (l - 400) / 300, Y = p => y0 - (y0 - y1) * p;
  const c = k => { const p = []; for (let l = 400; l <= 700; l += 4) p.push(`${X(l).toFixed(1)},${Y(M.cone(k, l)).toFixed(1)}`); return p.join(' '); };
  return (
    <svg viewBox="0 0 300 236" style={cs} role="img" aria-label="Trois types de cônes S, M et L, de sensibilités différentes selon la longueur d’onde. Les bâtonnets servent la nuit et ne distinguent pas les couleurs. La couleur perçue dépend de la façon dont les trois cônes sont stimulés.">
      <Tc x={150} y={22}>Trois types de cônes</Tc>
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={K.axe} />
      {['S', 'M', 'L'].map(k => <polyline key={k} points={c(k)} fill="none" stroke={K[k]} strokeWidth="2.6" />)}
      <Tc x={X(445)} y={y1 - 4} c={K.S}>S</Tc><Tc x={X(535)} y={y1 - 4} c={K.M}>M</Tc><Tc x={X(585)} y={y1 - 4} c={K.L}>L</Tc>
      <Tc x={x0} y={y0 + 18} a="start" s={12.5} c={K.gris} w={600}>400 nm</Tc><Tc x={x1} y={y0 + 18} a="end" s={12.5} c={K.gris} w={600}>700 nm</Tc>
      <rect x="6" y="150" width="288" height="80" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <Tc x={150} y={172} s={13.5} c="#15803d">jour : les cônes (couleurs)</Tc>
      <Tc x={150} y={192} s={13.5} c="#15803d">nuit : les bâtonnets (pas de couleur)</Tc>
      <Tc x={150} y={214} s={13} c={K.txt} w={500}>couleur = stimulation de S, M et L</Tc>
    </svg>);
}
export function CarteAdditive() {
  return (
    <svg viewBox="0 0 300 236" style={cs} role="img" aria-label="Synthèse additive : rouge plus vert donne jaune, vert plus bleu donne cyan, rouge plus bleu donne magenta, les trois ensemble donnent blanc. C’est le principe des écrans RVB.">
      <rect x="6" y="6" width="170" height="160" rx="10" fill="#000" />
      <g style={{ isolation: 'isolate' }}>{[[70, 66, '#f00'], [112, 66, '#0f0'], [91, 104, '#00f']].map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="40" fill={c} style={{ mixBlendMode: 'screen' }} />)}</g>
      <Tc x={238} y={40} s={13.5}>R + V = jaune</Tc><Tc x={238} y={64} s={13.5}>V + B = cyan</Tc><Tc x={238} y={88} s={13.5}>R + B = magenta</Tc><Tc x={238} y={112} s={13.5}>R + V + B</Tc><Tc x={238} y={130} s={13.5}>= blanc</Tc>
      <rect x="6" y="178" width="288" height="52" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <Tc x={150} y={200} s={13.5} c="#15803d">synthèse additive : lumières (écrans)</Tc><Tc x={150} y={220} s={13} c={K.txt} w={500}>composantes (R, V, B) d’une couleur</Tc>
    </svg>);
}
export function CarteObjet() {
  return (
    <svg viewBox="0 0 300 220" style={cs} role="img" aria-label="Un objet éclairé absorbe une partie de la lumière et diffuse le reste : on voit la lumière diffusée. Une tomate en lumière blanche diffuse le rouge et paraît rouge ; en lumière verte, elle ne diffuse rien et paraît noire.">
      <rect x="6" y="6" width="140" height="128" rx="10" fill="#1f2937" /><rect x="154" y="6" width="140" height="128" rx="10" fill="#1f2937" />
      <Tc x={76} y={28} s={13} c="#e2e8f0">lumière blanche</Tc><Tc x={224} y={28} s={13} c="#e2e8f0">lumière verte</Tc>
      <circle cx={76} cy={80} r="30" fill="#ef4444" stroke="#e2e8f0" strokeWidth="2" /><circle cx={224} cy={80} r="30" fill="#111" stroke="#e2e8f0" strokeWidth="2" />
      <Tc x={76} y={126} s={13} c="#e2e8f0">rouge</Tc><Tc x={224} y={126} s={13} c="#e2e8f0">noire</Tc>
      <rect x="6" y="146" width="288" height="68" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <Tc x={150} y={168} s={13.5} c="#15803d">on voit la lumière diffusée</Tc><Tc x={150} y={188} s={13} c={K.txt} w={500}>(le reste est absorbé)</Tc><Tc x={150} y={206} s={13} c={K.txt} w={500}>elle dépend de la lumière reçue</Tc>
    </svg>);
}
export function CarteSoustractive() {
  return (
    <svg viewBox="0 0 300 236" style={cs} role="img" aria-label="Synthèse soustractive : chaque encre retire une lumière. Cyan plus jaune donne vert, cyan plus magenta donne bleu, magenta plus jaune donne rouge, les trois ensemble donnent noir. C’est le principe de l’imprimante et des peintures mélangées.">
      <rect x="6" y="6" width="170" height="160" rx="10" fill="#fff" stroke="#cbd5e1" />
      <g style={{ isolation: 'isolate' }}>{[[70, 66, '#0ff'], [112, 66, '#f0f'], [91, 104, '#ff0']].map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="40" fill={c} style={{ mixBlendMode: 'multiply' }} />)}</g>
      <Tc x={238} y={40} s={13.5}>C + J = vert</Tc><Tc x={238} y={64} s={13.5}>C + M = bleu</Tc><Tc x={238} y={88} s={13.5}>M + J = rouge</Tc><Tc x={238} y={112} s={13.5}>C + M + J</Tc><Tc x={238} y={130} s={13.5}>= noir</Tc>
      <rect x="6" y="178" width="288" height="52" rx="10" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="1.5" />
      <Tc x={150} y={200} s={13.5} c="#7c3aed">synthèse soustractive : encres, filtres</Tc><Tc x={150} y={220} s={13} c={K.txt} w={500}>chaque encre absorbe une lumière</Tc>
    </svg>);
}
