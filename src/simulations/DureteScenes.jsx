// Scènes de la simulation 431 « Dureté d'une eau par l'EDTA » : burette et erlenmeyer, courbe pM = f(V), schéma du complexe.
import { nbf } from './dureteEdtaModele';

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ROUGE = '#dc2626', VERT = '#15803d';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };

// ───────────────────────── Burette, erlenmeyer, agitateur ─────────────────────────
// V : volume versé (mL) ; Vmax : capacité de la burette ; coul : couleur du mélange ; goutte : clé qui change à chaque ajout ; cE : concentration de l'EDTA
export function SvgTitrage({ V, Vmax = 25, coul, nom, goutte = 0, cE = 0.01, V0 = 50, pH = 10, onClic = null, pulse = false }) {
  const bx = 132, bTop = 18, bBas = 214, bw = 22;                     // burette
  const yNiv = bTop + 6 + (bBas - bTop - 12) * Math.min(1, V / Vmax);  // niveau du liquide
  const grad = [];
  for (let k = 0; k <= Vmax; k++) { const y = bTop + 6 + (bBas - bTop - 12) * k / Vmax; grad.push(<line key={k} x1={bx + bw - (k % 5 ? 6 : 11)} x2={bx + bw} y1={y} y2={y} stroke={GRIS} strokeWidth={k % 5 ? 0.8 : 1.4}/>); if (k % 5 === 0) grad.push(<text key={'t' + k} x={bx - 4} y={y + 4} textAnchor="end" fontSize="11.5" fill={GRIS}>{k}</text>); }
  const ey = 300, hLiq = 34 + Math.min(18, V * 0.6);                  // erlenmeyer
  const cliquable = !!onClic;
  return (
    <svg viewBox="0 0 330 380" width="100%" role="img" aria-label={`Titrage : burette d’EDTA à ${nbf(cE, 4)} mol/L, ${nbf(V, 2)} mL versés ; dans l’erlenmeyer, ${V0} mL d’eau, tampon de pH ${pH} et noir ériochrome T. Couleur : ${nom}.`}
      style={{ display: 'block', maxWidth: 340, margin: '0 auto', cursor: cliquable ? 'pointer' : 'default' }}
      onClick={cliquable ? onClic : undefined} tabIndex={cliquable ? 0 : undefined} onKeyDown={cliquable ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onClic(); } } : undefined}>
      <defs>
        <linearGradient id="du-verre" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0" stopOpacity="0.55"/><stop offset="0.5" stopColor="#fff" stopOpacity="0.2"/><stop offset="1" stopColor="#cbd5e1" stopOpacity="0.6"/></linearGradient>
        <filter id="du-ombre" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.16"/></filter>
      </defs>
      {/* potence */}
      <rect x="40" y="356" width="250" height="10" rx="4" fill="#94a3b8"/><rect x="58" y="12" width="7" height="346" rx="3" fill="#94a3b8"/>
      <rect x="62" y="46" width="72" height="7" rx="3" fill="#94a3b8"/><rect x="124" y="40" width="16" height="18" rx="3" fill="#64748b"/>
      {/* burette */}
      <rect x={bx} y={yNiv} width={bw} height={bBas - yNiv} fill="#f8fafc" stroke="none"/>
      <rect x={bx} y={yNiv} width={bw} height={bBas - yNiv} fill="#e0f2fe" opacity="0.8"/>
      <rect x={bx} y={bTop} width={bw} height={bBas - bTop} rx="3" fill="url(#du-verre)" stroke="#64748b" strokeWidth="1.4"/>
      <line x1={bx} x2={bx + bw} y1={yNiv} y2={yNiv} stroke={BLEU} strokeWidth="2"/>
      {grad}
      <path d={`M${bx} ${bBas} h${bw} l-7 14 h-8 z`} fill="#e0f2fe" stroke="#64748b"/>
      <rect x={bx - 6} y={bBas + 12} width={bw + 12} height="8" rx="3" fill="#334155"/>
      <path d={`M${bx + 9} ${bBas + 20} h4 v14 h-4 z`} fill="#cbd5e1" stroke="#64748b"/>
      <g key={goutte} className="du-goutte"><path d={`M${bx + 11} ${bBas + 38} c-3 5 -4 8 0 10 c4 -2 3 -5 0 -10 z`} fill="#bae6fd" stroke={BLEU} strokeWidth="0.8"/></g>
      <rect x={bx + bw + 10} y={bTop} width="92" height="26" rx="6" fill="#fff" stroke={BLEU}/>
      <text x={bx + bw + 56} y={bTop + 18} textAnchor="middle" fontSize="14" fontWeight="700" fill={BLEU}>{nbf(V, 2)} mL</text>
      <text x={bx + bw + 12} y={bTop + 48} fontSize="13" fontWeight="700" fill={BLEU}>EDTA</text>
      <text x={bx + bw + 12} y={bTop + 64} fontSize="12.5" fill={INK}>{nbf(cE, 4)} mol/L</text>
      <path d={`M${bx + bw + 2} ${yNiv} l7 -5 v10 z`} fill={BLEU}/>
      {/* erlenmeyer */}
      <g filter="url(#du-ombre)">
        <path d={`M${bx - 2} ${ey - 52} h${bw + 4} v26 l38 64 a8 8 0 0 1 -7 12 h-106 a8 8 0 0 1 -7 -12 l38 -64 z`} fill="#fff" stroke="#64748b" strokeWidth="1.5"/>
      </g>
      <clipPath id="du-erl"><path d={`M${bx - 2} ${ey - 52} h${bw + 4} v26 l38 64 a8 8 0 0 1 -7 12 h-106 a8 8 0 0 1 -7 -12 l38 -64 z`}/></clipPath>
      <rect x={bx - 80} y={ey + 50 - hLiq} width="200" height={hLiq} fill={coul} clipPath="url(#du-erl)" style={{ transition: 'fill 0.35s' }}/>
      <path d={`M${bx - 2} ${ey - 52} h${bw + 4} v26 l38 64 a8 8 0 0 1 -7 12 h-106 a8 8 0 0 1 -7 -12 l38 -64 z`} fill="url(#du-verre)" stroke="#64748b" strokeWidth="1.5"/>
      <rect x={bx - 8} y={ey + 40} width="40" height="6" rx="3" fill="#f8fafc" stroke="#94a3b8" className="du-barreau"/>
      {/* agitateur */}
      <rect x={bx - 66} y={ey + 52} width="154" height="22" rx="6" fill="#cbd5e1" stroke="#94a3b8"/><circle cx={bx + 66} cy={ey + 63} r="6" fill="#fff" stroke="#94a3b8"/>
      <text x={bx + 106} y={ey - 34} fontSize="12.5" fontWeight="700" fill={INK}>eau {V0} mL</text>
      <text x={bx + 106} y={ey - 18} fontSize="12" fill={GRIS}>+ tampon pH {pH}</text>
      <text x={bx + 106} y={ey - 2} fontSize="12" fill={GRIS}>+ NET</text>
      <text x={bx + 106} y={ey + 22} fontSize="12.5" fontWeight="700" fill={INK}>couleur :</text>
      <text x={bx + 106} y={ey + 38} fontSize="12.5" fontWeight="700" fill={INK}>{nom.replace(' (virage en cours)', '')}</text>
      {cliquable && <g className={pulse ? 'du-pulse' : undefined}><circle cx={bx + bw + 30} cy={bBas + 24} r="14" fill={ORANGE}/><text x={bx + bw + 30} y={bBas + 29} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">+</text></g>}
    </svg>);
}

// ───────────────────────── Courbe pM = f(V), colorée par la couleur de la solution ─────────────────────────
// pts : courbe complète ; V : volume versé (la courbe s'arrête là) ; VE : volume équivalent à marquer (ou null) ; etroit
export function SvgCourbe({ pts, V, VE = null, Vmax, etroit = false, titre = 'pM = − log([Ca²⁺] + [Mg²⁺]) au cours du titrage', Vvir = null }) {
  const W = etroit ? 400 : 560, H = 290, x0 = 46, x1 = W - 16, y0 = 40, y1 = H - 44, pMax = 9, pMin = 2;
  const X = v => x0 + v / Vmax * (x1 - x0), Y = p => y0 + (pMax - Math.max(pMin, Math.min(pMax, p))) / (pMax - pMin) * (y1 - y0);
  const vus = pts.filter(q => q.V <= V + 1e-9);
  const pasV = Vmax > 20 ? 5 : 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${titre}. Volume versé : ${nbf(V, 2)} mL.${VE != null ? ` Équivalence à ${nbf(VE, 1)} mL.` : ''}`} style={{ display: 'block', maxWidth: etroit ? 480 : 560, margin: '0 auto', background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0' }}>
      <text x={x0 - 30} y="22" fontSize={etroit ? 14 : 14.5} fontWeight="700" fill={INK}>{titre}</text>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke="#cbd5e1"/>
      {[2, 3, 4, 5, 6, 7, 8, 9].map(p => <g key={p}><line x1={x0} x2={x1} y1={Y(p)} y2={Y(p)} stroke="#f1f5f9"/><text x={x0 - 6} y={Y(p) + 4} textAnchor="end" fontSize="13" fill={GRIS}>{p}</text></g>)}
      {Array.from({ length: Math.floor(Vmax / pasV) + 1 }, (_, i) => i * pasV).map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={y1} y2={y1 + 5} stroke={GRIS}/><text x={X(v)} y={y1 + 19} textAnchor="middle" fontSize="13" fill={GRIS}>{v}</text></g>)}
      <text x={(x0 + x1) / 2} y={H - 6} textAnchor="middle" fontSize="13" fill={GRIS}>V d’EDTA versé (mL)</text>
      <text x={x0 + 4} y={y0 + 16} fontSize="13" fill={GRIS}>pM</text>
      {Vvir != null && <g><rect x={X(Vvir) - 3} y={y0} width="6" height={y1 - y0} fill="#c4b5fd" opacity="0.5"/></g>}
      {VE != null && <g><line x1={X(VE)} x2={X(VE)} y1={y0} y2={y1} stroke={ORANGE} strokeWidth="2" strokeDasharray="6 4"/>
        <text x={X(VE) + (X(VE) > (x0 + x1) / 2 ? -6 : 6)} y={y1 - 10} textAnchor={X(VE) > (x0 + x1) / 2 ? 'end' : 'start'} fontSize="13" fontWeight="700" fill="#c2410c" style={halo}>équivalence : {nbf(VE, 1)} mL</text></g>}
      {vus.slice(1).map((q, i) => <line key={i} x1={X(vus[i].V)} y1={Y(vus[i].pM)} x2={X(q.V)} y2={Y(q.pM)} stroke={q.coul} strokeWidth="4.5" strokeLinecap="round"/>)}
      {vus.length > 0 && <circle cx={X(vus[vus.length - 1].V)} cy={Y(vus[vus.length - 1].pM)} r="6" fill="#fff" stroke={INK} strokeWidth="2"/>}
    </svg>);
}

// ───────────────────────── Le complexe M–EDTA (schéma, aussi utilisé par une carte) ─────────────────────────
export function SvgComplexe({ grand = false, ion = 'Ca²⁺' }) {
  const cx = 150, cy = 104, R = 62;
  // six atomes donneurs : 2 N (haut et bas) et 4 O, aux sommets d'un octaèdre vu de biais
  const pos = [[0, -1, 'N'], [0.87, -0.45, 'O'], [0.87, 0.45, 'O'], [0, 1, 'N'], [-0.87, 0.45, 'O'], [-0.87, -0.45, 'O']].map(([x, y, a]) => [cx + x * R, cy + y * R * 0.9, a]);
  const P = i => pos[i];
  return (
    <svg viewBox="0 0 300 214" width="100%" role="img" aria-label={`Complexe de l’ion ${ion} avec l’EDTA : la molécule entoure l’ion et se lie par six atomes, deux atomes d’azote et quatre atomes d’oxygène ; c’est un ligand hexadenté.`} style={{ display: 'block', maxWidth: grand ? 380 : 320, margin: '0 auto' }}>
      <rect x="1.5" y="1.5" width="297" height="211" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
      {/* squelette de l'EDTA : pont N–C–C–N et bras N–C–C(=O)–O */}
      <path d={`M${P(0)[0]} ${P(0)[1]} C ${cx + 40} ${cy - 30}, ${cx + 40} ${cy + 30}, ${P(3)[0]} ${P(3)[1]}`} fill="none" stroke="#64748b" strokeWidth="3"/>
      {[[0, 1], [0, 5], [3, 2], [3, 4]].map(([a, b], i) => <path key={i} d={`M${P(a)[0]} ${P(a)[1]} Q ${(P(a)[0] + P(b)[0]) / 2 + (P(b)[0] - cx) * 0.45} ${(P(a)[1] + P(b)[1]) / 2 + (P(b)[1] - cy) * 0.35} ${P(b)[0]} ${P(b)[1]}`} fill="none" stroke="#64748b" strokeWidth="3"/>)}
      {/* liaisons de coordination */}
      {pos.map(([x, y], i) => <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#a855f7" strokeWidth="2" strokeDasharray="4 3"/>)}
      <circle cx={cx} cy={cy} r="21" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2"/>
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#5b21b6">{ion}</text>
      {pos.map(([x, y, a], i) => <g key={'a' + i}><circle cx={x} cy={y} r="12" fill={a === 'N' ? '#dbeafe' : '#fee2e2'} stroke={a === 'N' ? BLEU : ROUGE} strokeWidth="1.8"/><text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill={a === 'N' ? BLEU : ROUGE}>{a}</text></g>)}
      <text x="18" y="200" fontSize="12.5" fill={GRIS}>6 liaisons : 2 N et 4 O</text>
      <text x="282" y="200" textAnchor="end" fontSize="12.5" fontWeight="700" fill={VERT}>ligand hexadenté</text>
      <text x="18" y="24" fontSize="13" fontWeight="700" fill={INK}>EDTA</text>
    </svg>);
}
