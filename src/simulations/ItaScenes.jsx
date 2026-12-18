// Scènes de la simulation 460 « Incertitude d'un titrage » (TSTL) : montage du titrage avec ses sources d'erreurs, barres du budget d'incertitude,
// histogramme des titrages virtuels (Monte-Carlo) et histogrammes d'une classe de binômes.
import * as M from './itaModele';

const ENCRE = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', VIOLET = '#6d28d9';
const nb = M.nbf, NB = M.NB;
const svgBase = (mw = 480) => ({ width: '100%', maxWidth: mw, height: 'auto', display: 'block', margin: '0 auto' });
// étiquette lisible sur tout fond
const Etiq = ({ x, y, t, c = ENCRE, s = 14, a = 'middle', w = 700 }) => (
  <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} stroke="white" strokeWidth="3.2" paintOrder="stroke" strokeLinejoin="round">{t}</text>);
// lettre avec indice : X_i (indice décalé par dy, puis retour à la ligne de base)
export const Idx = ({ l, i, suite = '' }) => <>{l}<tspan dy="0.3em" fontSize="0.72em">{i}</tspan><tspan dy="-0.3em">{suite}</tspan></>;
// cadre orange autour de la source mise en avant
const Halo = ({ x, y, w, h, on }) => on ? <rect className="ita-halo" x={x} y={y} width={w} height={h} rx="10" fill="#ffedd5" fillOpacity="0.55" stroke={ORANGE} strokeWidth="3"/> : null;
const Zone = ({ x, y, w, h, onClic, nom }) => onClic ? <rect x={x} y={y} width={w} height={h} fill="transparent" style={{ cursor: 'pointer' }} role="button" tabIndex={0} aria-label={nom}
  onClick={onClic} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClic(); } }}/> : null;

// ---------- instrument de prise d'essai ----------
function Prise({ cle, x, y, h }) {
  if (cle === 'eprouvette10') {
    const ys = []; for (let k = 0; k <= 10; k++) ys.push(y + 22 + (h - 52) * (1 - k / 10));
    return (<g>
      <path d={`M${x - 16} ${y + 4} H${x + 16}`} stroke="#64748b" strokeWidth="2.4"/>
      <rect x={x - 13} y={y + 4} width="26" height={h - 26} rx="3" fill="white" stroke="#64748b" strokeWidth="2.2"/>
      <rect x={x - 11} y={ys[10]} width="22" height={y + h - 24 - ys[10]} fill="#fecaca" opacity="0.8"/>
      {ys.map((yy, k) => <line key={k} x1={x - 13} y1={yy} x2={x - (k % 5 === 0 ? 1 : 6)} y2={yy} stroke={ENCRE} strokeWidth={k % 5 === 0 ? 1.4 : 0.8}/>)}
      <path d={`M${x - 24} ${y + h - 22} H${x + 24} V${y + h - 14} H${x - 24} Z`} fill="#cbd5e1" stroke="#64748b"/>
    </g>);
  }
  const jauge = cle === 'pip10' || cle === 'pip20', grad = cle === 'pipGrad10';
  const yb = y + h * 0.48, rb = cle === 'pip20' ? 13 : 10;
  return (<g>
    <rect x={x - 3} y={y} width="6" height={jauge ? yb - rb - y : h - 26} rx="2" fill="white" stroke="#64748b" strokeWidth="1.8"/>
    {jauge && <><ellipse cx={x} cy={yb} rx={rb} ry={rb * 2.3} fill="#fecaca" fillOpacity="0.75" stroke="#64748b" strokeWidth="1.8"/>
      <rect x={x - 3} y={yb + rb * 2.3} width="6" height={y + h - 26 - yb - rb * 2.3} fill="white" stroke="#64748b" strokeWidth="1.8"/>
      <path d={`M${x - 3} ${y + h - 26} L${x} ${y + h - 16} L${x + 3} ${y + h - 26}`} fill="white" stroke="#64748b" strokeWidth="1.6"/>
      <line x1={x - 8} y1={y + 22} x2={x + 8} y2={y + 22} stroke={ENCRE} strokeWidth="1.8"/>
      <rect x={x - 2} y={y + 23} width="4" height={yb - rb * 2.3 - y - 23} fill="#fecaca"/></>}
    {grad && <><rect x={x - 2} y={y + 20} width="4" height={h - 48} fill="#fecaca"/>
      {Array.from({ length: 21 }, (_, k) => <line key={k} x1={x + 3} y1={y + 20 + k * (h - 50) / 20} x2={x + (k % 10 === 0 ? 11 : 7)} y2={y + 20 + k * (h - 50) / 20} stroke={ENCRE} strokeWidth="0.9"/>)}
      <path d={`M${x - 3} ${y + h - 26} L${x} ${y + h - 16} L${x + 3} ${y + h - 26}`} fill="white" stroke="#64748b" strokeWidth="1.6"/></>}
  </g>);
}

// ---------- montage du titrage ----------
// hl : source(s) mise(s) en avant ('cB', 'VA', 'tol', 'lec', 'rep', 'eau') ; vers : fraction de la burette vidée (0 à 1) ; rose : solution rose (équivalence dépassée)
export function MontageTitrage({ cfg = M.CONFIG_INITIALE, hl = [], VE = 8.12, rose = false, clic = null, etiquettes = true, titre, etroit = false, aria }) {
  const H = Array.isArray(hl) ? hl : [hl], on = id => H.includes(id);
  const P = M.PRISES[cfg.prise], s = etroit ? 15 : 13.5;
  const bx = 150, by0 = 30, bH = 170, niveau = by0 + 8 + Math.min(1, VE / 25) * (bH - 16);
  return (
    <svg viewBox="0 0 440 330" role="img" style={svgBase(500)} aria-label={aria || `Montage du titrage : burette (${M.BURETTES[cfg.burette].nom}), bécher sur agitateur, prise d’essai à la ${P.nom}, flacon de solution titrante.`}>
      <defs><linearGradient id="ita-verre" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset="0.5" stopColor="#ffffff"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient></defs>
      <rect x="2" y="2" width="436" height="326" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      {titre && <text x="220" y="22" textAnchor="middle" fontSize={s + 1} fontWeight="800" fill={ENCRE}>{titre}</text>}
      {/* halos (sous les objets) */}
      <Halo x={126} y={by0 - 6} w={48} h={bH + 44} on={on('tol') || on('lec')}/>
      <Halo x={98} y={208} w={104} h={70} on={on('rep') || on('eau')}/>
      <Halo x={238} y={64} w={58} h={226} on={on('VA')}/>
      <Halo x={318} y={150} w={104} h={132} on={on('cB')}/>
      {/* support */}
      <rect x="40" y="300" width="200" height="10" rx="3" fill="#94a3b8"/>
      <rect x="58" y="36" width="7" height="266" rx="3" fill="#94a3b8"/>
      <rect x="62" y="108" width="80" height="7" rx="2" fill="#64748b"/><rect x="134" y="102" width="14" height="19" rx="3" fill="#475569"/>
      {/* burette */}
      <rect x={bx - 9} y={by0} width="18" height={bH} rx="4" fill="url(#ita-verre)" stroke="#64748b" strokeWidth="2"/>
      <rect x={bx - 7} y={niveau} width="14" height={by0 + bH - niveau - 2} fill="#bae6fd"/>
      {Array.from({ length: 26 }, (_, k) => { const yy = by0 + 8 + k * (bH - 16) / 25; return <line key={k} x1={bx - 9} y1={yy} x2={bx - (k % 5 === 0 ? 1 : 5)} y2={yy} stroke={ENCRE} strokeWidth={k % 5 === 0 ? 1.3 : 0.7}/>; })}
      <rect x={bx - 14} y={by0 + bH + 2} width="28" height="9" rx="3" fill="#334155"/>
      <path d={`M${bx - 3} ${by0 + bH + 11} V${by0 + bH + 26} L${bx} ${by0 + bH + 32} L${bx + 3} ${by0 + bH + 26} V${by0 + bH + 11}`} fill="#e2e8f0" stroke="#64748b" strokeWidth="1.4"/>
      {/* agitateur et bécher */}
      <rect x="104" y="280" width="92" height="20" rx="4" fill="#334155"/><circle cx="182" cy="290" r="4" fill="#22c55e"/>
      <path d="M112 222 V270 Q112 278 120 278 H180 Q188 278 188 270 V222" fill="url(#ita-verre)" stroke="#64748b" strokeWidth="2.2"/>
      <path d="M114 240 H186 V270 Q186 276 180 276 H120 Q114 276 114 270 Z" fill={rose ? '#f9a8d4' : '#e0f2fe'}/>
      <rect x="138" y="268" width="24" height="5" rx="2.5" fill="#f8fafc" stroke="#64748b"/>
      {/* prise d'essai */}
      <Prise cle={cfg.prise} x={266} y={70} h={208}/>
      {/* flacon de solution titrante */}
      <path d="M342 200 Q342 186 356 184 V164 H384 V184 Q398 186 398 200 V270 Q398 278 390 278 H350 Q342 278 342 270 Z" fill="#dbeafe" stroke="#64748b" strokeWidth="2"/>
      <rect x="352" y="156" width="36" height="12" rx="3" fill="#1e3a8a"/>
      <rect x="346" y="212" width="48" height="46" rx="4" fill="white" stroke="#94a3b8"/>
      <text x="370" y="230" textAnchor="middle" fontSize="12" fontWeight="800" fill={ENCRE}>soude</text>
      <text x="370" y="248" textAnchor="middle" fontSize="12" fill={ENCRE}>0,1000</text>
      {etiquettes && <g>
        <Etiq x={bx - 14} y={by0 + 26} a="end" s={s} t="burette" c={on('tol') || on('lec') ? ORANGE : ENCRE}/>
        <Etiq x={bx - 14} y={by0 + 26 + s + 4} a="end" s={s} t={`classe ${cfg.burette}`} c={on('tol') || on('lec') ? ORANGE : ENCRE}/>
        <Etiq x={150} y={324} s={s} t="bécher sur agitateur" c={on('rep') || on('eau') ? ORANGE : GRIS}/>
        <Etiq x={266} y={58} s={s} t={P.court} c={on('VA') ? ORANGE : ENCRE}/>
        <Etiq x={370} y={146} s={s} t="solution titrante" c={on('cB') ? ORANGE : ENCRE}/>
        <Etiq x={370} y={300} s={s - 1} t={<Idx l="c" i="B" suite=" = 0,1000 mol/L"/>} c={GRIS} w={600}/>
      </g>}
      {clic && <g>
        <Zone x={126} y={by0 - 6} w={48} h={bH + 44} onClic={clic.burette} nom="Changer la classe de la burette"/>
        <Zone x={98} y={208} w={104} h={70} onClic={clic.reperage} nom="Changer la façon de repérer l’équivalence"/>
        <Zone x={238} y={64} w={58} h={226} onClic={clic.prise} nom="Changer l’instrument de prise d’essai"/>
        <Zone x={318} y={150} w={104} h={132} onClic={clic.certificat} nom="Changer le certificat de la solution titrante"/>
      </g>}
    </svg>);
}

// ---------- barres du budget : poids de chaque source ----------
// b : résultat de M.budget ; montre : 'poids' (part en %) ou 'ur' (incertitude-type relative)
export function BarresBudget({ b, montre = 'poids', titre = 'Poids de chaque source', etroit = false, aria, montreTotal = false }) {
  const s = etroit ? 16 : 13.5, L = b.sources.length, hRow = etroit ? 46 : 38, W = 440, x0 = etroit ? 10 : 12, xb = etroit ? 10 : 196, wMax = etroit ? 330 : 190;
  const H = 40 + L * hRow + (etroit ? L * 20 : 0) + (montreTotal ? 34 : 6);
  const urMax = Math.max(...b.sources.map(q => q.ur));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" style={svgBase(480)} aria-label={aria || `${titre} : ${b.sources.map(q => `${q.court} ${Math.round(100 * q.poids)} %`).join(', ')}.`}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
      <text x={W / 2} y="24" textAnchor="middle" fontSize={s + 1} fontWeight="800" fill={ENCRE}>{titre}</text>
      {b.sources.map((q, i) => {
        const y = 38 + i * (hRow + (etroit ? 20 : 0)), dom = q.id === b.dominante.id, frac = montre === 'poids' ? q.poids : q.ur / urMax;
        const lab = montre === 'poids' ? `${Math.round(100 * q.poids)}${NB}%` : `${nb(100 * q.ur, 2)}${NB}%`;
        const yb = etroit ? y + 20 : y;
        return (<g key={q.id}>
          <text x={x0} y={etroit ? y + 14 : y + 19} fontSize={s} fontWeight={dom ? 800 : 600} fill={dom ? ORANGE : ENCRE}>{q.court}</text>
          <rect x={xb} y={yb + 4} width={wMax} height={hRow - 16} rx="5" fill="#e2e8f0"/>
          <rect className="ita-barre" x={xb} y={yb + 4} width={Math.max(2, wMax * frac)} height={hRow - 16} rx="5" fill={dom ? ORANGE : BLEU}/>
          <text x={Math.min(xb + wMax * frac + 6, xb + wMax - 4)} y={yb + 4 + (hRow - 16) / 2 + 5} textAnchor={xb + wMax * frac + 60 > xb + wMax ? 'end' : 'start'} fontSize={s} fontWeight="800"
            fill={xb + wMax * frac + 60 > xb + wMax ? 'white' : ENCRE}>{lab}</text>
        </g>);
      })}
      {montreTotal && <text x={W / 2} y={H - 14} textAnchor="middle" fontSize={s} fontWeight="800" fill={VIOLET}><Idx l="u" i="r" suite="(c"/><tspan dy="0.3em" fontSize="0.72em">A</tspan><tspan dy="-0.3em">{`) = ${nb(100 * b.urCA, 2)}${NB}%`}</tspan></text>}
    </svg>);
}

// ---------- histogramme d'une série de résultats (Monte-Carlo ou classe) ----------
function axeTicks(lo, hi, pas) { const t = []; for (let v = Math.ceil(lo / pas - 1e-9) * pas; v <= hi + 1e-12; v += pas) t.push(Number(v.toFixed(6))); return t; }
export function HistoMC({ xs, lo, hi, pas, cA, u = null, montreU = false, titre, etroit = false, aria, dec = 4 }) {
  const s = etroit ? 16 : 13.5, W = 440, H = 230, x0 = 26, x1 = 414, yB = 172, yH = 48, h = M.histo(xs, lo, hi, pas), cm = Math.max(1, ...h.c), X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
  const pasT = (hi - lo) / 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" style={svgBase(480)} aria-label={aria || `Histogramme de ${xs.length} résultats${u ? `, incertitude-type ${nb(u, dec + 1)} mol/L` : ''}.`}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
      {titre && <text x={W / 2} y="24" textAnchor="middle" fontSize={s + 1} fontWeight="800" fill={ENCRE}>{titre}</text>}
      {h.c.map((c, i) => c > 0 && <rect key={i} x={x0 + i * (x1 - x0) / h.n + 0.5} y={yB - (yB - yH) * c / cm} width={Math.max(1, (x1 - x0) / h.n - 1)} height={(yB - yH) * c / cm} fill={BLEU}/>)}
      <line x1={x0} y1={yB} x2={x1} y2={yB} stroke={ENCRE} strokeWidth="1.8"/>
      {axeTicks(lo, hi, pasT).map(v => <g key={v}><line x1={X(v)} y1={yB} x2={X(v)} y2={yB + 5} stroke={ENCRE}/><text x={X(v)} y={yB + 21} textAnchor="middle" fontSize={s - 1} fill={GRIS}>{nb(v, dec)}</text></g>)}
      <text x={x1} y={yB + 44} textAnchor="end" fontSize={s - 0.5} fontWeight="700" fill={ENCRE}>concentration <Idx l="c" i="A" suite=" calculée (mol/L)"/></text>
      {cA != null && <line x1={X(cA)} y1={yH - 8} x2={X(cA)} y2={yB} stroke={ORANGE} strokeWidth="2.4"/>}
      {montreU && u != null && cA != null && <g><line x1={X(cA - u)} y1={yH - 4} x2={X(cA + u)} y2={yH - 4} stroke={VIOLET} strokeWidth="3"/><line x1={X(cA - u)} y1={yH - 10} x2={X(cA - u)} y2={yH + 2} stroke={VIOLET} strokeWidth="2"/><line x1={X(cA + u)} y1={yH - 10} x2={X(cA + u)} y2={yH + 2} stroke={VIOLET} strokeWidth="2"/>
        <Etiq x={X(cA + u) + 6} y={yH} a="start" s={s} c={VIOLET} t="± u"/></g>}
    </svg>);
}

// ---------- histogrammes d'une classe de binômes, un par protocole, même axe ----------
// series : [{ xs, nom, couleur }] ; ref : valeur de référence ; montreMoy : moyenne et écart-type de chaque série
export function HistoClasse({ series, vref = M.C_REF, lo = 0.0770, hi = 0.0830, pas = 0.0002, montreMoy = false, etroit = false, aria, titre }) {
  const s = etroit ? 16 : 13.5, W = 440, row = etroit ? 124 : 112, top = titre ? 34 : 12, H = top + series.length * row + 52, x0 = 22, x1 = 418, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
  const yAxe = top + series.length * row;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" style={svgBase(500)} aria-label={aria || `Histogrammes des résultats des binômes : ${series.map(q => q.nom).join(' ; ')} ; valeur de référence ${nb(vref, 4)} mol/L.`}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
      {titre && <text x={W / 2} y="24" textAnchor="middle" fontSize={s + 1} fontWeight="800" fill={ENCRE}>{titre}</text>}
      <line x1={X(vref)} y1={top - 2} x2={X(vref)} y2={yAxe} stroke={VERT} strokeWidth="2.4" strokeDasharray="6 4"/>
      {series.map((q, k) => {
        const h = M.histo(q.xs, lo, hi, pas), y0 = top + k * row, yB = y0 + row - 6, yH = y0 + 40, cm = Math.max(4, ...h.c), st = M.stats(q.xs);
        return (<g key={q.nom}>
          <Etiq x={k === 0 ? 50 : x0} y={y0 + 18} a="start" s={s} w={800} c={q.couleur} t={q.nom}/>
          {h.c.map((c, i) => c > 0 && <rect key={i} x={x0 + i * (x1 - x0) / h.n + 0.5} y={yB - (yB - yH) * c / cm} width={Math.max(1, (x1 - x0) / h.n - 1)} height={(yB - yH) * c / cm} fill={q.couleur} opacity="0.85"/>)}
          <line x1={x0} y1={yB} x2={x1} y2={yB} stroke="#94a3b8" strokeWidth="1.2"/>
          {montreMoy && <g><line x1={X(st.m)} y1={yH - 14} x2={X(st.m)} y2={yB} stroke={ENCRE} strokeWidth="2.4"/>
            <line x1={X(st.m - st.s)} y1={yH - 8} x2={X(st.m + st.s)} y2={yH - 8} stroke={ENCRE} strokeWidth="2.2"/>
            <line x1={X(st.m - st.s)} y1={yH - 13} x2={X(st.m - st.s)} y2={yH - 3} stroke={ENCRE} strokeWidth="2"/><line x1={X(st.m + st.s)} y1={yH - 13} x2={X(st.m + st.s)} y2={yH - 3} stroke={ENCRE} strokeWidth="2"/>
            <Etiq x={X(st.m + st.s) + 6} y={yH - 3} a="start" s={s - 1} c={ENCRE} t={`x̄ ± s`}/></g>}
        </g>);
      })}
      
      <line x1={x0} y1={yAxe} x2={x1} y2={yAxe} stroke={ENCRE} strokeWidth="1.8"/>
      {axeTicks(lo, hi, 0.0010).map(v => <g key={v}><line x1={X(v)} y1={yAxe} x2={X(v)} y2={yAxe + 5} stroke={ENCRE}/><text x={X(v)} y={yAxe + 21} textAnchor="middle" fontSize={s - 1.5} fill={GRIS}>{nb(v, 3)}</text></g>)}
      <Etiq x={X(vref)} y={yAxe + 42} s={s - 0.5} c={VERT} t={`référence ${nb(vref, 4)} mol/L`}/>
    </svg>);
}
