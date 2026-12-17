import { useId, useRef } from "react";
import * as M from "./lineariteModele";
import { coordSvg } from "./exploAnim";

// Scènes SVG de la simulation « Linéarité d'une méthode : écart à la droite et test de Fisher ».
// Palette du site : bleu = mesures (fioles), orange = écart à la droite (grandeur à repérer), gris foncé = droite, vert / rouge = verdict.
export const BLEU = '#0369a1', ORANGE = '#c2410c', DROITE = '#334155', VERT = '#15803d', ROUGE = '#dc2626';
const GRIS = '#475569', ENCRE = '#0f172a', GRILLE = '#e2e8f0';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 4, strokeLinejoin: 'round' };
const nbf = M.nbf;

// Couleur du complexe fer(II)-phénanthroline (orange-rouge) selon l'absorbance
const teinte = A => `rgba(214, 72, 34, ${Math.min(0.92, 0.12 + 0.55 * A)})`;

// ───────── Les fioles de la gamme (8 niveaux, n fioles indépendantes par niveau) ─────────
function Fiole({ x, y, A, h = 80, ombre = false }) {
  // x : axe ; y : fond de la fiole ; fiole jaugée : ballon à fond plat, col étroit, trait de jauge, bouchon
  const R = h * 0.27, wN = h * 0.055, yb = y - R * 0.95, yneck = yb - R * 1.05, ytop = y - h, jauge = ytop + (yneck - ytop) * 0.42;
  const profil = (yHaut) => `M${x - wN} ${yHaut} L${x - wN} ${yneck} C ${x - wN} ${yneck + R * 0.35} ${x - R} ${yb - R * 0.75} ${x - R} ${yb} C ${x - R} ${yb + R * 0.55} ${x - R * 0.72} ${y} ${x - R * 0.45} ${y} L${x + R * 0.45} ${y} C ${x + R * 0.72} ${y} ${x + R} ${yb + R * 0.55} ${x + R} ${yb} C ${x + R} ${yb - R * 0.75} ${x + wN} ${yneck + R * 0.35} ${x + wN} ${yneck} L${x + wN} ${yHaut}`;
  return (
    <g opacity={ombre ? 0.5 : 1}>
      <path d={profil(jauge) + ' Z'} fill={teinte(A)}/>
      <path d={profil(ytop + 6)} fill="none" stroke="#64748b" strokeWidth="1.5" strokeLinejoin="round"/>
      <line x1={x - wN - 3} x2={x + wN + 3} y1={jauge} y2={jauge} stroke="#1e293b" strokeWidth="1.4"/>
      <rect x={x - wN - 2} y={ytop} width={2 * wN + 4} height="7" rx="2.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1"/>
      <ellipse cx={x - R * 0.5} cy={yb - R * 0.15} rx={R * 0.13} ry={R * 0.32} fill="#fff" opacity="0.65"/>
    </g>);
}
export function SvgFioles({ n = 3, s = M.S_PARASITE, etroit = false, titre = 'La gamme : 8 niveaux, fioles préparées indépendamment' }) {
  const W = etroit ? 420 : 560, H = etroit ? 160 : 170, x0 = etroit ? 30 : 40, x1 = W - (etroit ? 64 : 62), dx = (x1 - x0) / 7, base = H - 42;
  const vis = Math.min(n, 3), fs = etroit ? 14.5 : 13.5, h = etroit ? 64 : 80, ec = etroit ? 5 : 7;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${titre}. ${n} fiole${n > 1 ? 's' : ''} par niveau, de 1 à 8 mg/L de fer ; la couleur orange-rouge fonce avec la concentration.`} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke={GRILLE}/>
      <text x="16" y="23" fontSize={fs} fontWeight="700" fill={ENCRE}>{titre}</text>
      <rect x="14" y={base + 1} width={W - 28} height="7" rx="3" fill="#cbd5e1"/>
      {M.NIVEAUX.map((c, i) => {
        const x = x0 + i * dx, A = M.absorbance(c, s);
        return (<g key={c}>
          {Array.from({ length: vis }, (_, k) => vis - 1 - k).map(k => <Fiole key={k} x={x + (k - (vis - 1) / 2) * ec} y={base - k * 3} A={A} h={h} ombre={k > 0}/>)}
          <text x={x} y={base + 26} textAnchor="middle" fontSize={fs} fill={GRIS}>{c}</text>
        </g>);
      })}
      <text x={W - 14} y={base + 26} textAnchor="end" fontSize={fs} fill={GRIS}>mg/L</text>
      {!etroit && <text x={W - 16} y="23" textAnchor="end" fontSize={fs} fontWeight="700" fill={BLEU}>× {n} par niveau</text>}
    </svg>);
}

// ───────── Échelle d'un graphe ─────────

// ───────── La gamme : absorbance en fonction de la concentration ─────────
// x, y : mesures ; montre : { droite, ideale, r2 } ; cMax : fin du domaine (null = tout) ; onDomaine : poignée mobile ; vus : nombre de points déjà mesurés (animation)
export function SvgGamme({ x, y, montre = {}, cMax = null, onDomaine = null, vus = null, etroit = false, titre = 'Absorbance mesurée en fonction de la concentration', s = M.S_PARASITE }) {
  const W = etroit ? 420 : 560, H = etroit ? 330 : 320, X0 = etroit ? 52 : 58, X1 = W - 18, Y0 = 40, Y1 = H - 50;
  const fs = etroit ? 14.5 : 13.5, ref = useRef(null);
  const xmax = 9, ymax = 1.75;
  const px = c => X0 + c / xmax * (X1 - X0), py = A => Y1 - A / ymax * (Y1 - Y0);
  const rang = x.map((c, i) => x.slice(0, i).filter(v => v === c).length), parNiv = x.filter(v => v === x[0]).length;
  const dom = cMax == null ? xmax : cMax;
  const g = cMax == null ? { x, y } : M.restreindre(x, y, cMax);
  const A = montre.droite ? M.analyse(g.x, g.y) : null;
  const nVus = vus == null ? x.length : vus;
  const fin = cMax == null ? null : Math.min(cMax + 0.5, xmax);
  const choisir = ev => {
    if (!onDomaine || !ref.current) return;
    const { X } = coordSvg(ref.current, ev);
    const c = (X - X0) / (X1 - X0) * xmax;
    onDomaine(Math.max(M.NIVEAUX[M.MIN_NIVEAUX - 1], Math.min(8, Math.round(c - 0.5))));
  };
  const clavier = ev => {
    if (!onDomaine) return;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { ev.preventDefault(); onDomaine(Math.max(M.NIVEAUX[M.MIN_NIVEAUX - 1], cMax - 1)); }
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { ev.preventDefault(); onDomaine(Math.min(8, cMax + 1)); }
  };
  const ticksX = etroit ? [0, 2, 4, 6, 8] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width="100%" role="img"
      aria-label={`${titre}. ${nVus} mesure${nVus > 1 ? 's' : ''}${A ? `, droite des moindres carrés, R² = ${M.nbs(A.R2, 4)}` : ''}${cMax != null ? `, domaine étudié de 1 à ${cMax} mg/L` : ''}.`}
      style={{ display: 'block', maxWidth: 480, margin: '0 auto', touchAction: onDomaine ? 'pan-y' : 'auto' }}
      onPointerDown={onDomaine ? ev => { ev.currentTarget.setPointerCapture?.(ev.pointerId); choisir(ev); } : undefined}
      onPointerMove={onDomaine ? ev => { if (ev.buttons) choisir(ev); } : undefined}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke={GRILLE}/>
      <text x="16" y="24" fontSize={fs} fontWeight="700" fill={ENCRE}>{titre}</text>
      {[0, 0.5, 1, 1.5].map(t => <g key={t}><line x1={X0} x2={X1} y1={py(t)} y2={py(t)} stroke={GRILLE}/><text x={X0 - 7} y={py(t) + 5} textAnchor="end" fontSize={fs} fill={GRIS}>{nbf(t, 1)}</text></g>)}
      {ticksX.map(t => <g key={t}><line x1={px(t)} x2={px(t)} y1={Y1} y2={Y1 + 5} stroke="#94a3b8"/><text x={px(t)} y={Y1 + 21} textAnchor="middle" fontSize={fs} fill={GRIS}>{t}</text></g>)}
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} stroke="#94a3b8" strokeWidth="1.5"/>
      <line x1={X0} x2={X0} y1={Y0 - 4} y2={Y1} stroke="#94a3b8" strokeWidth="1.5"/>
      <text x={X1} y={Y1 + 40} textAnchor="end" fontSize={fs} fill={GRIS}>concentration en fer C (mg/L)</text>
      <text x={X0 + 6} y={Y0 + 6} fontSize={fs} fill={GRIS}>absorbance A</text>
      {fin != null && fin < 8.4 && <g>
        <rect x={px(fin)} y={Y0 - 4} width={X1 - px(fin)} height={Y1 - Y0 + 4} fill="#e2e8f0" opacity="0.7"/>
        <text x={(px(fin) + X1) / 2} y={Y1 - 10} textAnchor="middle" fontSize={fs - 1} fill={GRIS} fontWeight="700">{X1 - px(fin) > 100 ? 'hors domaine' : 'retiré'}</text>
      </g>}
      {montre.ideale && <g>
        <line x1={px(0)} y1={py(0)} x2={px(xmax)} y2={py(M.PENTE * xmax)} stroke={VERT} strokeWidth="2" strokeDasharray="7 5"/>
        <text x={px(6.1)} y={py(M.PENTE * 7.6) - 4} textAnchor="end" fontSize={fs} fill={VERT} fontWeight="700" style={halo}>loi de Beer-Lambert idéale</text>
      </g>}
      {montre.courbe && <path d={'M' + Array.from({ length: 44 }, (_, i) => { const c = i * xmax / 43; return `${px(c).toFixed(1)} ${py(M.absorbance(c, s)).toFixed(1)}`; }).join(' L')} fill="none" stroke={ORANGE} strokeWidth="1.8" strokeDasharray="3 4" opacity="0.9"/>}
      {A && <g>
        <line x1={px(0)} y1={py(A.b)} x2={px(Math.min(dom + 0.4, xmax))} y2={py(A.a * Math.min(dom + 0.4, xmax) + A.b)} stroke={DROITE} strokeWidth="2.4"/>
      </g>}
      {x.slice(0, nVus).map((c, i) => {
        const dedans = cMax == null || c <= cMax + 1e-9, dernier = vus != null && i === nVus - 1 && nVus < x.length;
        return <g key={i} opacity={dedans ? 1 : 0.3}>
          {dernier && <circle cx={px(c) + (rang[i] - (parNiv - 1) / 2) * 4} cy={py(y[i])} r="11" fill="none" stroke={BLEU} strokeWidth="2" opacity="0.5"/>}
          <circle cx={px(c) + (rang[i] - (parNiv - 1) / 2) * 4} cy={py(y[i])} r={etroit ? 5 : 4.5} fill={BLEU} fillOpacity="0.8" stroke="#fff" strokeWidth="1.2"/>
        </g>;
      })}
      {A && montre.r2 !== false && <g>
        <rect x={X0 + 14} y={Y0 + 18} width={etroit ? 142 : 134} height="28" rx="8" fill="#fff" stroke={DROITE} strokeWidth="1.5"/>
        <text x={X0 + 14 + (etroit ? 71 : 67)} y={Y0 + 37} textAnchor="middle" fontSize={fs + 1} fontWeight="700" fill={DROITE}>R² = {M.nbs(A.R2, 4)}</text>
      </g>}
      {onDomaine && fin != null && <g role="slider" tabIndex={0} aria-label="Fin du domaine étudié" aria-valuemin={5} aria-valuemax={8} aria-valuenow={cMax} aria-valuetext={`de 1 à ${cMax} mg/L`} onKeyDown={clavier} style={{ cursor: 'ew-resize', outline: 'none' }}>
        <line x1={px(fin)} x2={px(fin)} y1={Y0 - 2} y2={Y1} stroke={ORANGE} strokeWidth="2.5" strokeDasharray="6 4"/>
        <rect x={px(fin) - 26} y={Y0 - 4} width="52" height={Y1 - Y0 + 8} fill="transparent"/>
        <circle cx={px(fin)} cy={Y0 + 2} r="13" fill={ORANGE} stroke="#fff" strokeWidth="2"/>
        <path d={`M${px(fin) - 7} ${Y0 + 2} l5 -5 v10 z M${px(fin) + 7} ${Y0 + 2} l-5 -5 v10 z`} fill="#fff"/>
      </g>}
    </svg>);
}

// ───────── Loupe sur l'écart à la droite : les résidus ─────────
// A : analyse (lineariteModele.analyse) ; montre : { moyennes, ecarts, disp, forme }
export function SvgResidus({ A, montre = {}, etroit = false, titre = 'Loupe sur l’écart à la droite (résidus)', ymaxFixe = null }) {
  const leg = (montre.ecarts ? 1 : 0) + (montre.disp ? 1 : 0) + (montre.moyennes ? 1 : 0);
  const W = etroit ? 420 : 560, H = (etroit ? 300 : 280) + leg * 20, X0 = etroit ? 66 : 70, X1 = W - 18, Y0 = 62, Y1 = H - 52 - leg * 20;
  const fs = etroit ? 14.5 : 13.5;
  if (!A) return null;
  const xmax = 9;
  const emax = Math.max(1e-6, ...A.residus.map(Math.abs));
  const ymax = ymaxFixe || [0.01, 0.02, 0.03, 0.04, 0.06, 0.08, 0.1, 0.15].find(v => v >= emax * 1.15) || 0.2;
  const px = c => X0 + c / xmax * (X1 - X0), py = e => (Y0 + Y1) / 2 - e / ymax * (Y1 - Y0) / 2;
  const ticks = [-ymax, -ymax / 2, 0, ymax / 2, ymax];
  const dec = ymax < 0.02 ? 3 : 3;
  const parNiveau = A.niveaux;
  const forme = parNiveau.map(nv => `${px(nv.c).toFixed(1)} ${py(nv.ecart).toFixed(1)}`).join(' L');
  const xticks = etroit ? [0, 2, 4, 6, 8] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img"
      aria-label={`${titre}. Écart de chaque mesure à la droite, en absorbance, de −${nbf(ymax, dec)} à +${nbf(ymax, dec)}.${montre.moyennes ? ' Losanges orange : moyenne de chaque niveau.' : ''}`}
      style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#fffbf5" stroke="#fed7aa"/>
      <text x="16" y="24" fontSize={fs} fontWeight="700" fill={ENCRE}>{titre}</text>
      {ticks.map(t => <g key={t}><line x1={X0} x2={X1} y1={py(t)} y2={py(t)} stroke={t === 0 ? DROITE : GRILLE} strokeWidth={t === 0 ? 2.4 : 1}/>
        <text x={X0 - 7} y={py(t) + 5} textAnchor="end" fontSize={fs} fill={GRIS}>{t > 0 ? '+' : ''}{nbf(t, dec)}</text></g>)}
      <text x={X1 - 4} y={py(0) - 7} textAnchor="end" fontSize={fs} fill={DROITE} fontWeight="700" style={halo}>la droite</text>
      {xticks.map(t => <g key={t}><line x1={px(t)} x2={px(t)} y1={Y1} y2={Y1 + 5} stroke="#94a3b8"/><text x={px(t)} y={Y1 + 21} textAnchor="middle" fontSize={fs} fill={GRIS}>{t}</text></g>)}
      <text x={X1} y={Y1 + 38} textAnchor="end" fontSize={fs} fill={GRIS}>C (mg/L)</text>
      <text x={X0 - 52} y={Y0 - 16} fontSize={fs} fill={GRIS}>écart à la droite (en absorbance)</text>
      {montre.forme && <path d={'M' + forme} fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="6 5" opacity="0.8"/>}
      {parNiveau.map(nv => {
        const x = px(nv.c), lo = nv.min - nv.pred, hi = nv.max - nv.pred;
        return <g key={nv.c}>
          {montre.disp && nv.n > 1 && <rect x={x - 7} y={py(hi) - 3} width="14" height={Math.max(6, py(lo) - py(hi) + 6)} rx="7" fill={BLEU} fillOpacity="0.18" stroke={BLEU} strokeWidth="1.4"/>}
          {montre.ecarts && Math.abs(py(nv.ecart) - py(0)) > 6 && <g stroke={ORANGE} strokeWidth="2.6" fill={ORANGE}>
            <line x1={x + 13} x2={x + 13} y1={py(0)} y2={py(nv.ecart) + (nv.ecart > 0 ? 6 : -6)}/>
            <path d={nv.ecart > 0 ? `M${x + 13} ${py(nv.ecart)} l-5 8 h10 z` : `M${x + 13} ${py(nv.ecart)} l-5 -8 h10 z`} stroke="none"/>
          </g>}
          {nv.ys.map((v, j) => <circle key={j} cx={x + (nv.n > 1 ? (j - (nv.n - 1) / 2) * 3 : 0)} cy={py(v - nv.pred)} r={etroit ? 4.6 : 4.2} fill={BLEU} fillOpacity="0.85" stroke="#fff" strokeWidth="1.1"/>)}
          {montre.moyennes && <path d={`M${x} ${py(nv.ecart) - 7} l7 7 l-7 7 l-7 -7 z`} fill={ORANGE} stroke="#fff" strokeWidth="1.3"/>}
        </g>;
      })}
      {leg > 0 && <g fontSize={fs - 0.5} fontWeight="700">
        {[montre.disp && [BLEU, 'bande bleue : dispersion des fioles d’un même niveau'], montre.moyennes && [ORANGE, 'losange orange : moyenne des fioles du niveau'], montre.ecarts && [ORANGE, 'flèche orange : écart de la moyenne à la droite']].filter(Boolean)
          .map(([c, t], k) => <text key={k} x={16} y={H - 14 - (leg - 1 - k) * 20} fill={c}>{t}</text>)}
      </g>}
    </svg>);
}

// ───────── Les deux variances comparées ─────────
export function SvgDeuxVariances({ s2lin, s2rep, etroit = false }) {
  const W = etroit ? 420 : 540, H = etroit ? 186 : 176, X0 = 18, X1 = W - 18, fs = etroit ? 14.5 : 13.5;
  const vmax = Math.max(s2lin, s2rep, 1e-12), L = v => Math.max(4, v / vmax * (X1 - X0));
  const rangee = (y, coul, nom, v) => <g>
    <text x={X0} y={y} fontSize={fs} fontWeight="700" fill={coul}>{nom}</text>
    <rect x={X0} y={y + 8} width={X1 - X0} height="24" rx="6" fill="#f1f5f9"/>
    <rect x={X0} y={y + 8} width={L(v)} height="24" rx="6" fill={coul} fillOpacity="0.85"/>
    <text x={Math.min(X0 + L(v) + 8, X1 - 6)} y={y + 26} textAnchor={X0 + L(v) + 8 > X1 - 120 ? 'end' : 'start'} fontSize={fs} fontWeight="700" fill={X0 + L(v) + 8 > X1 - 120 ? '#fff' : ENCRE}>{M.sci(v)}</text>
  </g>;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Deux variances : écart à la droite ${M.sci(s2lin)}, répétabilité ${M.sci(s2rep)}.`} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke={GRILLE}/>
      {rangee(30, ORANGE, 'Variance de l’écart à la droite', s2lin)}
      {rangee(etroit ? 100 : 94, BLEU, 'Variance de répétabilité (fioles d’un même niveau)', s2rep)}
      <text x={X0} y={H - 20} fontSize={fs} fill={GRIS}>Même échelle pour les deux barres.</text>
    </svg>);
}

// ───────── Loi de Fisher et zone de rejet (risque α) ─────────
export function SvgFisher({ d1, d2, F = null, alpha = M.ALPHA, etroit = false, montreF = true }) {
  const uid = useId().replace(/:/g, '');
  const W = etroit ? 420 : 520, H = etroit ? 300 : 280, X0 = 30, X1 = W - 22, Y0 = 34, Y1 = H - 98, fs = etroit ? 14.5 : 13.5;
  const fc = M.fTable(d1, d2, alpha);
  const xmax = Math.max(fc * 2.3, 6);
  const px = v => X0 + Math.min(v, xmax) / xmax * (X1 - X0);
    const dens = v => M.densiteF(v, d1, d2);
  const xs = Array.from({ length: 170 }, (_, i) => 0.05 + (xmax - 0.05) * i / 169), ds = xs.map(dens);
  const dmax = Math.max(...ds.filter(Number.isFinite)), py = v => Y1 - Math.min(v, dmax) / dmax * (Y1 - Y0 - 10);
  const courbe = 'M' + xs.map((v, i) => `${px(v).toFixed(1)} ${py(ds[i]).toFixed(1)}`).join(' L');
  const i0 = xs.findIndex(v => v >= fc);
  const zone = `M${px(fc).toFixed(1)} ${Y1} L` + xs.slice(i0).map((v, i) => `${px(v).toFixed(1)} ${py(ds[i0 + i]).toFixed(1)}`).join(' L') + ` L${px(xmax).toFixed(1)} ${Y1} Z`;
  const rouge = F != null && F > fc, horsCadre = F != null && F > xmax, fx = F == null ? null : (horsCadre ? X1 - 4 : px(F));
  const pasT = xmax > 12 ? 4 : 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Loi de Fisher à ${d1} et ${d2} degrés de liberté, risque ${Math.round(alpha * 100)} % : Ftable = ${nbf(fc, 2)}.${montreF && F != null ? ` Fexp = ${M.nbs(F, 3)}, ${rouge ? 'dans' : 'hors de'} la zone de rejet.` : ''}`} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke={GRILLE}/>
      <defs><linearGradient id={`f${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd"/><stop offset="1" stopColor="#e0f2fe"/></linearGradient></defs>
      <path d={`${courbe} L${px(xmax)} ${Y1} L${px(0.05)} ${Y1} Z`} fill={`url(#f${uid})`}/>
      <path d={zone} fill={ROUGE} fillOpacity="0.65" stroke={ROUGE} strokeWidth="2" strokeLinejoin="round"/>
      <path d={courbe} fill="none" stroke={BLEU} strokeWidth="2.4"/>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} stroke="#94a3b8" strokeWidth="1.5"/>
      {Array.from({ length: Math.floor(xmax / pasT) + 1 }, (_, k) => k * pasT).filter(v => v < xmax - 0.3).map(v => <g key={v}><line x1={px(v)} x2={px(v)} y1={Y1} y2={Y1 + 5} stroke="#94a3b8"/><text x={px(v)} y={Y1 + 21} textAnchor="middle" fontSize={fs} fill={GRIS}>{v}</text></g>)}
      <text x={X1} y={Y1 + 40} textAnchor="end" fontSize={fs} fill={GRIS}>valeur de F →</text>
      <line x1={px(fc)} x2={px(fc)} y1={Y0 + 14} y2={Y1} stroke="#991b1b" strokeWidth="2" strokeDasharray="5 3"/>
      <text x={Math.min(px(fc), X1 - 60)} y={Y0 + 6} textAnchor="middle" fontSize={fs} fontWeight="700" fill="#991b1b" style={halo}>Ftable = {nbf(fc, 2)}</text>
      <g stroke="#991b1b" strokeWidth="2.4" fill="none"><line x1={px(fc)} x2={X1} y1={Y1 + 56} y2={Y1 + 56}/><line x1={px(fc)} x2={px(fc)} y1={Y1 + 50} y2={Y1 + 62}/><line x1={X1} x2={X1} y1={Y1 + 50} y2={Y1 + 62}/></g>
      <text x={X1} y={Y1 + 80} textAnchor="end" fontSize={fs} fontWeight="700" fill="#7f1d1d">zone de rejet : {Math.round(alpha * 100)} % des gammes linéaires</text>
      {montreF && F != null && Number.isFinite(F) && <g>
        <line x1={fx} x2={fx} y1={Y0 + 40} y2={Y1} stroke={rouge ? ROUGE : VERT} strokeWidth="3.5"/>
        <path d={`M${fx} ${Y1} l-7 -13 h14 z`} fill={rouge ? ROUGE : VERT}/>
        <rect x={Math.max(X0, Math.min(fx - 52, X1 - 104))} y={Y0 + 16} width="104" height="24" rx="6" fill={rouge ? ROUGE : VERT}/>
        <text x={Math.max(X0, Math.min(fx - 52, X1 - 104)) + 52} y={Y0 + 33} textAnchor="middle" fontSize={fs} fontWeight="700" fill="#fff">Fexp = {M.nbs(F, F < 10 ? 2 : 3)}{horsCadre ? ' ▶' : ''}</text>
      </g>}
    </svg>);
}

// ───────── Part des gammes où la linéarité est rejetée (1 000 gammes simulées) ─────────
export function SvgTaux({ lignes, etroit = false, titre = 'Sur 1 000 gammes préparées : part où la linéarité est rejetée' }) {
  const W = etroit ? 420 : 540, fs = etroit ? 14.5 : 13.5, X0 = 18, X1 = W - 18, h = etroit ? 70 : 62, H = 48 + lignes.length * h;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${titre}. ${lignes.map(l => `${l.nom} : ${l.taux == null ? 'à simuler' : `${Math.round(l.taux * 100)} %`}`).join(' ; ')}.`} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="14" fill="#f8fafc" stroke={GRILLE}/>
      <text x="16" y="24" fontSize={fs} fontWeight="700" fill={ENCRE}>{titre}</text>
      {lignes.map((l, i) => {
        const y = 42 + i * h, w = l.taux == null ? 0 : Math.max(3, l.taux * (X1 - X0));
        return <g key={i}>
          <text x={X0} y={y + 14} fontSize={fs} fill={ENCRE}>{l.nom}</text>
          <rect x={X0} y={y + 22} width={X1 - X0} height="22" rx="6" fill="#e2e8f0"/>
          {l.taux != null && <rect x={X0} y={y + 22} width={w} height="22" rx="6" fill={l.couleur || ORANGE}/>}
          <text x={l.taux != null && l.taux > 0.75 ? X0 + w - 8 : X0 + w + 8} y={y + 38} textAnchor={l.taux != null && l.taux > 0.75 ? 'end' : 'start'} fontSize={fs} fontWeight="700" fill={l.taux != null && l.taux > 0.75 ? '#fff' : ENCRE}>{l.taux == null ? 'à simuler' : `${Math.round(l.taux * 100)} %`}</text>
        </g>;
      })}
    </svg>);
}

// ───────── Table de Fisher (risque α) ─────────
const DDL1_T = [2, 3, 4, 5, 6, 7];
const DDL2_T = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 21, 24, 25, 30, 35, 40];
export function TableFisherLin({ alpha = M.ALPHA, haut = 260, marque = null }) {
  const cell = { padding: '3px 7px', textAlign: 'center', borderBottom: '1px solid #e2e8f0', fontSize: 14, fontVariantNumeric: 'tabular-nums' };
  return (
    <div style={{ maxHeight: haut, overflowY: 'auto', border: '1.5px solid #cbd5e1', borderRadius: 10, background: '#fff' }} tabIndex={0} role="region" aria-label={`Table de Fisher, risque ${Math.round(alpha * 100)} %`}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <caption style={{ captionSide: 'top', fontSize: 13, fontWeight: 700, color: '#334155', padding: '5px 8px', textAlign: 'left' }}>Table de Fisher, risque {Math.round(alpha * 100)} % : Ftable selon ddl₁ (colonne) et ddl₂ (ligne)</caption>
        <thead><tr style={{ position: 'sticky', top: 0, background: '#e0f2fe' }}><th style={{ ...cell, fontWeight: 700 }}>ddl₂ ↓ · ddl₁ →</th>{DDL1_T.map(c => <th key={c} style={{ ...cell, fontWeight: 700 }}>{c}</th>)}</tr></thead>
        <tbody>{DDL2_T.map(r => <tr key={r}><th style={{ ...cell, fontWeight: 700, background: '#f1f5f9' }}>{r}</th>
          {DDL1_T.map(c => { const ici = marque && marque[0] === c && marque[1] === r; return <td key={c} style={{ ...cell, background: ici ? '#fed7aa' : undefined, fontWeight: ici ? 700 : 400 }}>{nbf(M.fTable(c, r, alpha), 2)}</td>; })}</tr>)}</tbody>
      </table>
    </div>);
}

// ───────── Deux gammes côte à côte (R² ne juge pas la linéarité) ─────────
export function SvgDeuxGammes({ g1, g2, etroit = false }) {
  const W = etroit ? 440 : 560, H = 280, fs = etroit ? 13 : 13.5;
  const panneau = (g, ox, oy, w, h, nom) => {
    const A = M.analyse(g.x, g.y), X0 = ox + 14, X1 = ox + w - 12, Y0 = oy + 70, Y1 = oy + h - 64, ymax = 0.08;
    const px = c => X0 + c / 9 * (X1 - X0), py = e => (Y0 + Y1) / 2 - e / ymax * (Y1 - Y0) / 2;
    const rej = A.test.rejet;
    return <g>
      <rect x={ox} y={oy} width={w} height={h} rx="12" fill="#fff" stroke={GRILLE}/>
      <text x={ox + 12} y={oy + 22} fontSize={fs} fontWeight="700" fill={ENCRE}>{nom}</text>
      <text x={ox + 12} y={oy + 42} fontSize={fs} fill={DROITE} fontWeight="700">R² = {M.nbs(A.R2, 4)}</text>
      <text x={ox + 12} y={oy + 62} fontSize={fs - 1} fill={GRIS}>écarts à la droite</text>
      <line x1={X0} x2={X1} y1={py(0)} y2={py(0)} stroke={DROITE} strokeWidth="2"/>
      {A.niveaux.map(nv => nv.ys.map((v, j) => <circle key={`${nv.c}-${j}`} cx={px(nv.c) + (j - 1) * 3} cy={py(v - nv.pred)} r="3.6" fill={BLEU} fillOpacity="0.85" stroke="#fff" strokeWidth="1"/>))}
      <text x={ox + 12} y={oy + h - 38} fontSize={fs} fill={ENCRE}>Fexp = {M.nbs(A.test.F, 3)} ; Ftable = {nbf(A.test.Ft, 2)}</text>
      <text x={ox + 12} y={oy + h - 16} fontSize={fs} fontWeight="700" fill={rej ? ROUGE : VERT}>{rej ? 'linéarité rejetée' : 'pas de rejet'}</text>
    </g>;
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Deux gammes de la même méthode courbée : écarts à la droite, R² et test de Fisher." style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      {panneau(g1, 4, 4, W / 2 - 8, H - 8, etroit ? 'Gamme 1 : σ faible' : 'Gamme 1 : dispersion faible')}{panneau(g2, W / 2 + 4, 4, W / 2 - 8, H - 8, etroit ? 'Gamme 2 : σ forte' : 'Gamme 2 : dispersion forte')}
    </svg>);
}
