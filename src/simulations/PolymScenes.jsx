// Scènes de la simulation 439 « Choisir sa polymérisation » (BTS MDC, Synthèse : les polymères).
//  SvgReacteur : les monomères (perles) qui s'assemblent, en chaîne (centres actifs) ou par étapes (H₂O éliminée à chaque liaison).
//  Equation : équation de la polymérisation (HTML), affichée en tête.
import * as M from "./polymerisationModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', VERT = '#15803d', ROUGE = '#dc2626';
const COUL = { m: '#16a34a', a: ORANGE, A: '#dc2626', B: BLEU };
const W = 300, H = 210;

export function SvgReacteur({ A, kind, k = 0, temps = 0, etroit, titre, legende = true }) {
  const f = etroit ? 1.08 : 1;
  const E = M.etatAnimation(A, k), P = E.P, n = E.n, fr = E.fr, v = A.evts[n];
  // centres actifs (en chaîne) : dernier maillon de chaque chaîne
  const actifs = [];
  if (kind === 'addition') {
    const bout = { 0: 0, 1: 1 }; let fini = false;
    for (let e = 0; e < n; e++) { const x = A.evts[e]; if (x.phase === 'propagation') bout[x.chaine] = x.deplace[0]; if (x.fin) fini = true; }
    if (!fini) actifs.push(bout[0], bout[1]);
  }
  // molécules : taille de chaque molécule (pour les compteurs)
  const par = A.perles.map((_, i) => i), trouve = i => (par[i] === i ? i : (par[i] = trouve(par[i])));
  for (const [a, b] of E.liens) par[trouve(a)] = trouve(b);
  const tailles = {}; A.perles.forEach((p, i) => { if (kind === 'addition' && p.type === 'm' && !E.liens.some(l => l.includes(i))) return; const r = trouve(i); tailles[r] = (tailles[r] || 0) + 1; });
  const libres = kind === 'addition' ? A.perles.filter((p, i) => p.type === 'm' && !E.liens.some(l => l.includes(i))).length : Object.values(tailles).filter(t => t === 1).length;
  const plusGrande = Math.max(1, ...Object.values(tailles));
  const bouge = i => (fr > 0 && v && v.deplace.includes(i));   // pas d'agitation pour la molécule qui se déplace
  const lbl = kind === 'addition' ? 'Polymérisation en chaîne : deux centres actifs ajoutent les monomères un à un.' : kind === 'reseau' ? 'Polymérisation par étapes avec un triol : les molécules se relient en réseau, une molécule d’eau est éliminée à chaque liaison.' : 'Polymérisation par étapes : les molécules réagissent deux à deux, une molécule d’eau est éliminée à chaque liaison.';
  return (
    <svg viewBox={`0 0 ${W} ${H + (legende ? 34 : 0)}`}  width="100%" role="img" aria-label={`${titre || 'Dans le réacteur'} : ${lbl} Monomères encore libres : ${libres}.`}
      style={{ display: 'block', maxWidth: 420, margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      <text x={W / 2} y={17} textAnchor="middle" fontSize={13 * f} fontWeight="700" fill={INK}>{titre || 'Dans le réacteur'}</text>
      <rect x="4" y="24" width={W - 8} height={H - 30} rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
      {E.liens.map(([a, b], j) => <line key={j} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={kind === 'addition' ? '#15803d' : '#7c3aed'} strokeWidth="3.4" strokeLinecap="round"/>)}
      {v && fr > 0 && v.lien && <line x1={P[v.lien[0]][0]} y1={P[v.lien[0]][1]} x2={P[v.lien[1]][0]} y2={P[v.lien[1]][1]} stroke="#7c3aed" strokeWidth="2" strokeDasharray="3 3" opacity={fr}/>}
      {A.perles.map((p, i) => {
        const j = (i * 2.399) % 6.283, x = P[i][0] + (bouge(i) ? 0 : 0.6 * Math.sin(temps * 3 + j)), y = P[i][1] + (bouge(i) ? 0 : 0.6 * Math.cos(temps * 2.6 + j));
        const t = actifs.includes(i) ? 'a' : p.type === 'a' ? 'm' : p.type;
        return <g key={i}><circle cx={x} cy={y} r={p.f === 3 ? 6.4 : 5.6} fill={COUL[t]} stroke="#fff" strokeWidth="1.5"/>
          {p.f === 3 && <circle cx={x} cy={y} r="2" fill="#fff"/>}
          {actifs.includes(i) && <g><circle cx={x + 7} cy={y - 7} r="3" fill={ORANGEF}/><circle cx={x} cy={y} r="9.5" fill="none" stroke={ORANGE} strokeWidth="1.8" strokeDasharray="3 2"/></g>}</g>;
      })}
      <defs><clipPath id={`pm-clip-${kind}`}><rect x="4" y="24" width={W - 8} height={H - 30} rx="10"/></clipPath></defs>
      <g clipPath={`url(#pm-clip-${kind})`}>{E.eaux.map((w, j) => { const age = n + fr - w.e; if (age > 7) return null; return <text key={j} x={w.x} y={w.y - 6 - age * 6} textAnchor="middle" fontSize={10.5 * f} fontWeight="700" fill={BLEU} opacity={Math.max(0, 1 - age / 7)}>H₂O</text>; })}</g>
      <text x="12" y={H - 10} fontSize={11.5 * f} fill={GRIS}>monomères libres : {libres}</text>
      <text x={W - 12} y={H - 10} textAnchor="end" fontSize={11.5 * f} fill={GRIS}>plus grande molécule : {plusGrande}</text>
      {legende && <g transform={`translate(0 ${H + 4})`}>
        {(kind === 'addition' ? [['m', 'monomère', 16], ['a', 'centre actif (radical)', 130]] : [['A', 'diacide', 14], ['B', kind === 'reseau' ? 'triol (3 fonctions)' : 'diamine ou diol', 92], ['w', 'éliminée', 232]]).map(([t, l, x]) => {
          return <g key={t}>{t === 'w' ? <text x={x} y={16} textAnchor="middle" fontSize={10.5 * f} fontWeight="700" fill={BLEU}>H₂O</text> : <circle cx={x} cy={12} r="5.6" fill={COUL[t]}/>}<text x={x + (t === 'w' ? 16 : 10)} y={16} fontSize={11.5 * f} fill={INK}>{l}</text></g>;
        })}
      </g>}
    </svg>);
}

// Équation (HTML) d'une combinaison de monomères
export function Equation({ m1, m2, c, taille = 17 }) {
  const s = { fontSize: taille, color: INK, lineHeight: 1.6, textAlign: 'center', padding: '6px 8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12 };
  const b = { whiteSpace: 'nowrap', display: 'inline-block', margin: '0 3px' };
  if (!c || !c.ok) return <div style={{ ...s, color: GRIS, fontSize: taille - 2 }}>{c ? c.raison : ''}</div>;
  const A = M.MONOMERES[m1], Bm = m2 ? M.MONOMERES[m2] : null;
  if (c.type === 'addition') return <div style={s}><span style={b}>n {A.formule}</span> <span style={b}>→</span> <span style={b}>−[{c.motif.replace(/^−|−$/g, '')}]<sub>n</sub>−</span></div>;
  if (c.archi === 'reseau') return <div style={s}><span style={b}>{A.formule}</span> <span style={b}>+</span> <span style={b}>{Bm.formule}</span> <span style={b}>→</span> <span style={b}>réseau polyester</span> <span style={b}>+ H₂O</span><div style={{ fontSize: taille - 4, color: GRIS }}>chaque fonction alcool du triol peut former une liaison ester : les chaînes se relient en réseau</div></div>;
  return <div style={s}><span style={b}>n {A.formule}</span> <span style={b}>+ n {Bm.formule}</span> <span style={b}>→</span> <span style={b}>HO−[{c.motif.replace(/^−|−$/g, '')}]<sub>n</sub>−H</span>{' '}<span style={b}>+ (2n − 1) H₂O</span></div>;
}
export { VERT, ROUGE };
