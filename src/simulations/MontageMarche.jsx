// ════════════════════════════════════════════════════════════════════════════
//  Dessin animé de « Mettre en route le montage » (scénario : montageMarche.js).
//  Animations CSS (MontageExo.css, préfixe mx-a-) : elles démarrent quand l'élément apparaît ; les distances passent par des variables CSS.
// ════════════════════════════════════════════════════════════════════════════
const hasard = graine => { let s = graine >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const fonce = c => (c && c.startsWith('#') && c.length === 7 ? `#${[1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.7).toString(16).padStart(2, '0')).join('')}` : '#475569');
const chemin = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
const st = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' && k.startsWith('--') ? `${v}px` : v]));

function Effet({ e, i, t, uid }) {
  const R = hasard(i * 97 + 13);
  switch (e.k) {
    case 'lueur': return <ellipse className="mx-a-lueur" cx={e.x} cy={e.y} rx={e.rx} ry={e.ry} fill={`url(#${uid}lueur)`}/>;
    case 'bulles': return <g>{Array.from({ length: e.fort ? 6 : 9 }, (_, k) => {
      const x = e.x + (R() * 2 - 1) * e.demi, r = e.fort ? 3 + R() * 4 : 1.4 + R() * 1.6, d = e.fort ? 0.5 + R() * 0.5 : 0.9 + R() * 0.8;
      return <circle key={k} className={e.fort ? 'mx-a-bulle mx-a-bulle-fort' : 'mx-a-bulle'} cx={x} cy={e.yb} r={r} fill="rgba(255,255,255,.75)" stroke="rgba(71,85,105,.45)" strokeWidth=".7"
        style={st({ '--dy': Math.min(0, e.ys - e.yb), animationDuration: `${d}s`, animationDelay: `${-R() * d}s` })}/>;
    })}</g>;
    case 'vapeur': return <g>{Array.from({ length: 4 }, (_, k) => <circle key={k} className="mx-a-vapeur" cx={e.x + (R() - 0.5) * 8} cy={e.y} r="5" fill="#cbd5e1"
      style={st({ '--dy': -e.h, animationDelay: `${-k * 0.55}s` })}/>)}</g>;
    case 'eau': case 'air': return <path className={e.k === 'eau' ? 'mx-a-eau' : 'mx-a-air'} d={chemin(e.pts)} fill="none" stroke={e.k === 'eau' ? '#0ea5e9' : '#64748b'} strokeWidth={e.gaine ? 3.5 : 2.2} strokeLinecap="round" strokeDasharray={e.gaine ? '4 8' : '5 9'} opacity={e.gaine ? 0.55 : 0.9}/>;
    case 'goutte': {
      const [a, b, c] = e.pts, fin = c || b;
      return <g>{[0, 1, 2].map(k => <circle key={k} className="mx-a-goutte" cx={a[0]} cy={a[1]} r="3" fill={e.c} stroke={fonce(e.c)} strokeWidth=".9"
        style={st({ '--ax': b[0] - a[0], '--ay': b[1] - a[1], '--bx': fin[0] - a[0], '--by': fin[1] - a[1], animationDelay: `${k * 0.5}s` })}/>)}</g>;
    }
    case 'flaque': return <ellipse className="mx-a-flaque" cx={e.x} cy={e.y - 1.5} rx={e.rx} ry="4" fill={e.c} stroke={fonce(e.c)} strokeWidth="1" opacity=".85"/>;
    case 'fumee': return <g>{Array.from({ length: 7 }, (_, k) => <circle key={k} className="mx-a-fumee" cx={e.x + (R() - 0.5) * 10} cy={e.y} r="7" fill="#e2e8f0" stroke="#cbd5e1"
      style={st({ '--dx': (R() - 0.3) * 50, '--dy': -60 - R() * 50, animationDelay: `${(e.retard || 0) + k * 0.28}s` })}/>)}</g>;
    case 'projection': return <g>{Array.from({ length: 8 }, (_, k) => <circle key={k} className="mx-a-projection" cx={e.x + (R() - 0.5) * e.demi} cy={e.y} r={1.8 + R() * 1.6} fill="#93c5fd" stroke="#2563eb" strokeWidth=".6"
      style={st({ '--dx': (R() - 0.5) * 70, '--dy': -70 - R() * 70, animationDelay: `${0.6 + R() * 1.6}s` })}/>)}</g>;
    case 'flamme': return <g className="mx-a-flamme-g" style={{ animationDelay: `${e.retard || 0}s` }}>
      <g transform={`translate(${e.x} ${e.y}) scale(${e.s})`}><g className="mx-a-flamme">
        <path d="M0 0 C-9 -4 -10 -16 -3 -24 C-4 -16 2 -15 0 -30 C8 -20 11 -8 0 0 Z" fill="#f97316" opacity=".9"/>
        <path d="M0 -1 C-5 -4 -5 -11 -1 -15 C0 -10 3 -10 2 -17 C6 -11 6 -5 0 -1 Z" fill="#fde047"/></g></g></g>;
    case 'front': return <g>
      <rect className="mx-a-front" x={e.x} y={e.y1} width={e.w} height={Math.max(1, e.y0 - e.y1)} fill="rgba(59,130,246,.2)" style={{ transformOrigin: `0 ${e.y0}px` }}/>
      <circle className="mx-a-tache" cx={e.x + e.w * 0.32} cy={e.y0 - (e.y0 - e.y1) * 0.62} r="3" fill="#7c3aed"/>
      <circle className="mx-a-tache" cx={e.x + e.w * 0.68} cy={e.y0 - (e.y0 - e.y1) * 0.35} r="3" fill="#dc2626"/></g>;
    case 'cristaux': return <g>{Array.from({ length: 12 }, (_, k) => { const x = e.x + (R() * 2 - 1) * e.demi, y = e.y - R() * 14, s = 2 + R() * 2;
      return <path key={k} className="mx-a-cristal" d={`M${x} ${y - s} L${x + s} ${y} L${x} ${y + s} L${x - s} ${y} Z`} fill="#fff" stroke="#64748b" strokeWidth=".7" style={{ animationDelay: `${0.4 + k * 0.35}s` }}/>; })}</g>;
    case 'mesure': { const v = e.u === 'pH' ? `pH ${(3 + 7.6 * Math.pow(Math.min(1, t), 3)).toFixed(1).replace('.', ',')}` : `${(1.2 + 0.9 * Math.min(1, t)).toFixed(2).replace('.', ',')} mS/cm`;
      return <g><rect x={e.x - 36} y={e.y - 13} width="72" height="20" rx="5" fill="#0f172a"/><text x={e.x} y={e.y + 1.5} textAnchor="middle" fontSize="12" fontFamily="ui-monospace, monospace" fill="#4ade80">{v}</text></g>; }
    case 'eclats': return <g>{Array.from({ length: 7 }, (_, k) => <path key={k} className="mx-a-eclat" d={`M${e.x} ${e.y - 2} l${4 + R() * 4} ${-2 - R() * 3}`} stroke="#64748b" strokeWidth="1.4" fill="none"
      style={st({ '--dx': (R() - 0.5) * 70, '--dy': -8 - R() * 18, animationDelay: `${e.retard || 0}s` })}/>)}</g>;
    case 'bandes': return <g>
      <rect x={e.x} y={e.y0} width={e.w} height={e.y1 - e.y0} fill="#f1f5f9"/>
      {e.bandes.map((b, k) => <rect key={k} className={b.sort ? 'mx-a-bande mx-a-bande-sort' : 'mx-a-bande'} x={e.x} y={b.y} width={e.w} height={b.h} fill={b.c} opacity=".85" style={st({ '--dy': b.dy })}/>)}</g>;
    case 'etiquette': return <g><rect x={e.x - 26} y={e.y - 22} width="52" height="18" rx="9" fill="#f1f5f9" stroke="#94a3b8"/><text x={e.x} y={e.y - 9} textAnchor="middle" fontSize="11.5" fontFamily="system-ui, sans-serif" fill="#475569">inutile</text></g>;
    default: return null;
  }
}
export function MarcheEffets({ sc, t, uid }) {
  return <g pointerEvents="none" aria-hidden="true">
    <defs><radialGradient id={`${uid}lueur`}><stop offset="0" stopColor="#fb923c" stopOpacity=".95"/><stop offset=".6" stopColor="#ef4444" stopOpacity=".55"/><stop offset="1" stopColor="#ef4444" stopOpacity="0"/></radialGradient></defs>
    {sc.ef.map((e, i) => <Effet key={i} e={e} i={i} t={t} uid={uid}/>)}
  </g>;
}
// animation d'une pièce (style du groupe <g> de la pièce)
export function styleAnime(a) {
  if (!a) return undefined;
  if (a.a === 'tombe') return { '--dy': `${a.dy}px`, animation: 'mx-a-tombe .75s cubic-bezier(.55,0,1,.45) forwards', transformBox: 'fill-box', transformOrigin: '50% 100%' };
  if (a.a === 'bascule') return { '--dy': `${a.dy}px`, animation: 'mx-a-bascule 2.2s ease-in .3s forwards', transformBox: 'view-box', transformOrigin: `${a.ox}px ${a.oy}px` };
  if (a.a === 'descend') return { animation: 'mx-a-descend .8s ease-in-out .2s forwards' };
  if (a.a === 'ecrase') return { animation: 'mx-a-ecrase .8s ease-in-out .2s forwards', transformBox: 'fill-box', transformOrigin: '50% 100%' };
  if (a.a === 'tourne') return { animation: 'mx-a-tourne .35s linear infinite', transformBox: 'fill-box', transformOrigin: 'center' };
  if (a.a === 'gris') return { opacity: 0.35, transition: 'opacity .6s' };
  if (a.a === 'clignote') return { animation: 'mx-a-clignote .5s ease-in-out 4' };
  return undefined;
}
