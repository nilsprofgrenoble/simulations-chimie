/* eslint-disable react-refresh/only-export-components */
// Schémas fixes de la simulation 440 « Extraction liquide-liquide » : courbe de partage, ampoule avec son bilan,
// rendements selon le nombre d'extractions, procédé continu à contre-courant, séchage, et schémas des cartes « À retenir ».
import { demiLargeur, EAU, EAUB, SOLV, SOLVB } from "./EllAnimation";
import { nbf } from "./ellModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', VERT = '#15803d', VERRE = '#64748b';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const T = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={halo}>{children}</text>;
const Sub = ({ children }) => <tspan fontSize="0.75em" dy="0.3em">{children}</tspan>;
const Up = () => <tspan dy="-0.3em">{'\u200b'}</tspan>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Titre = ({ children, x = 240, y = 22, s = 16 }) => <T x={x} y={y} s={s}>{children}</T>;
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.6, t = 10 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w}/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
// « n_aq = ? » → n avec « aq » en indice (textes SVG)
export const avecSub = v => {
  if (typeof v !== 'string') return v;
  const morceaux = v.split(/([A-Za-zη])_([A-Za-z0-9]+)/);
  if (morceaux.length === 1) return v;
  const out = [];
  for (let i = 0; i < morceaux.length; i += 3) {
    if (morceaux[i]) out.push(morceaux[i]);
    if (i + 1 < morceaux.length) out.push(<tspan key={i}>{morceaux[i + 1]}<tspan fontSize="0.75em" dy="0.3em">{morceaux[i + 2]}</tspan><tspan dy="-0.3em">{'\u200b'}</tspan></tspan>);
  }
  return out;
};
const pt = (i, s) => { const x = Math.sin(i * 91.7 + s * 37.3) * 43758.5; return x - Math.floor(x); };

// ---------- courbe de partage ----------
export const POINTS_PARTAGE = [[0.005, 0.021], [0.010, 0.039], [0.015, 0.061], [0.020, 0.080], [0.025, 0.099], [0.035, 0.141]];
export function SvgCourbePartage({ droite = true, etroit = false }) {
  const X0 = 82, X1 = 452, Y0 = 292, Y1 = 56, xm = 0.040, ym = 0.16;
  const X = c => X0 + (X1 - X0) * c / xm, Y = c => Y0 - (Y0 - Y1) * c / ym, f = etroit ? 1.15 : 1;
  const gx = Array.from({ length: 9 }, (_, i) => i * 0.005), gy = Array.from({ length: 9 }, (_, i) => i * 0.02);
  return (
    <svg viewBox="0 0 480 350" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label="Courbe de partage du soluté E entre l’acétate d’éthyle et l’eau : concentration dans la phase organique en fonction de la concentration dans la phase aqueuse, à l’équilibre. Les points mesurés sont alignés sur une droite qui passe par l’origine.">
      <Titre s={15.5 * f}>Courbe de partage de E (valeurs fictives, acétate d’éthyle et eau, 25 °C)</Titre>
      {gx.map(c => <line key={`x${c}`} x1={X(c)} x2={X(c)} y1={Y0} y2={Y1} stroke={c * 1000 % 10 === 0 ? '#cbd5e1' : '#e2e8f0'} strokeWidth="1"/>)}
      {gy.map(c => <line key={`y${c}`} x1={X0} x2={X1} y1={Y(c)} y2={Y(c)} stroke="#e2e8f0" strokeWidth="1"/>)}
      <line x1={X0} x2={X1 + 6} y1={Y0} y2={Y0} stroke={INK} strokeWidth="1.8"/><line x1={X0} x2={X0} y1={Y0} y2={Y1 - 6} stroke={INK} strokeWidth="1.8"/>
      {gx.filter((c, i) => i % 2 === 0).map(c => <T key={`lx${c}`} x={X(c)} y={Y0 + 20} s={13.5 * f} w={500} c={GRIS}>{nbf(c, 2 + (c * 100 % 1 ? 1 : 0))}</T>)}
      {gy.filter((c, i) => i % 2 === 0).map(c => <T key={`ly${c}`} x={X0 - 8} y={Y(c) + 5} s={13.5 * f} w={500} c={GRIS} a="end">{nbf(c, 2)}</T>)}
      <T x={(X0 + X1) / 2} y={Y0 + 44} s={14 * f} w={600}>c<Sub>aq</Sub><Up/> : concentration dans l’eau (mol/L)</T>
      <T x={X0 - 6} y={Y1 - 14} s={14 * f} w={600} a="start">c<Sub>org</Sub><Up/> (mol/L)</T>
      {droite && <line x1={X(0)} y1={Y(0)} x2={X(0.039)} y2={Y(0.156)} stroke={ORANGE} strokeWidth="2.4"/>}
      {POINTS_PARTAGE.map(([a, b]) => <g key={a}><circle cx={X(a)} cy={Y(b)} r="5.5" fill="#fff" stroke={BLEU} strokeWidth="2.4"/></g>)}
      <T x={X(0.033)} y={Y(0.152) - 4} s={13 * f} c={ORANGEF} a="end">droite de partage</T>
      <T x={X1} y={Y0 - 10} s={12 * f} w={500} c={GRIS} a="end">quadrillage : 0,005 et 0,02 mol/L</T>
    </svg>);
}

// ---------- une ampoule décantée avec son bilan (scène fixe, viewBox 480 × 330) ----------
const CX = 150, YN = 74, YB = 300;
const CORPS = (() => {
  const g = [], d = [];
  for (let y = YN; y <= YB; y += 4) { g.push([CX - demiLargeur(y), y]); d.push([CX + demiLargeur(y), y]); }
  return `M${CX - 11} 44 V${YN} ${g.map(([x, y]) => `L${x.toFixed(1)} ${y}`).join(' ')} ${d.reverse().map(([x, y]) => `L${x.toFixed(1)} ${y}`).join(' ')} L${CX + 11} ${YN} V44 Z`;
})();
// v : { n0, naq, norg, Vaq, Vorg, haut, bas } (textes) ; sel : grains de sel ; nE : [points dans l'eau, points dans le solvant]
export function SvgBilanAmpoule({ v = {}, titre, sel = false, nE = [6, 12], id = 'a', etroit = false }) {
  const f = etroit ? 1.2 : 1, yMil = 196, yTop = 128;
  const pts = (nb, y0, y1, s) => Array.from({ length: nb }, (_, i) => { const y = y0 + 8 + (y1 - y0 - 16) * pt(i, s), w = demiLargeur(y) - 10; return [CX + (2 * pt(i, s + 1) - 1) * w, y]; });
  const lig = (y, c, a, b) => <><T x={240} y={y} a="start" s={15 * f} c={c}>{a}</T>{b && <T x={240} y={y + 20 * f} a="start" s={15 * f} c={c} w={600}>{b}</T>}</>;
  const S = avecSub;
  return (
    <svg viewBox="0 0 480 330" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={`Ampoule à décanter après décantation : phase organique (acétate d’éthyle) en haut, phase aqueuse en bas ; le soluté E se partage entre les deux phases.${sel ? ' On ajoute du chlorure de sodium dans la phase aqueuse.' : ''}`}>
      <defs><clipPath id={`ellb-${id}`}><path d={CORPS}/></clipPath></defs>
      {titre && <Titre x={240} y={22} s={15.5 * f}>{titre}</Titre>}
      <g clipPath={`url(#ellb-${id})`}>
        <rect x={CX - 80} y={yMil} width="160" height={YB - yMil + 2} fill={EAU}/>
        <rect x={CX - 80} y={yTop} width="160" height={yMil - yTop} fill={SOLV}/>
        <line x1={CX - 80} x2={CX + 80} y1={yMil} y2={yMil} stroke={GRIS} strokeWidth="1.4"/>
      </g>
      <path d={CORPS} fill="none" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
      <rect x={CX - 13} y="28" width="26" height="18" rx="4" fill="#cbd5e1" stroke={VERRE} strokeWidth="1.6"/>
      <rect x={CX - 4} y={YB} width="8" height="24" fill="#f1f5f9" stroke={VERRE} strokeWidth="1.6"/>
      <rect x={CX - 16} y={YB + 6} width="32" height="9" rx="3" fill="#94a3b8" stroke={VERRE}/>
      {pts(nE[0], yMil, YB - 20, 1).map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r="3.6" fill={ORANGE} stroke="#fff" strokeWidth="0.8"/>)}
      {pts(nE[1], yTop, yMil, 2).map(([x, y], i) => <circle key={`o${i}`} cx={x} cy={y} r="3.6" fill={ORANGE} stroke="#fff" strokeWidth="0.8"/>)}
      {sel && <g>
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={CX - 30 + 60 * pt(i, 8)} y={40 + 140 * pt(i, 9)} width="5" height="5" fill="#fff" stroke={GRIS} strokeWidth="1" transform={`rotate(${45 * pt(i, 3)} ${CX} 100)`}/>)}
        <T x={CX + 62} y={60} a="start" s={15 * f} c={GRIS}>NaCl</T>
      </g>}
      {v.haut && <T x={240} y={56} a="start" s={15 * f}>{S(v.haut)}</T>}
      {lig(150, SOLVB, 'phase organique', v.Vorg || v.norg ? <>{S(v.Vorg)}{v.Vorg && v.norg ? ' ; ' : ''}{S(v.norg)}</> : null)}
      {lig(240, BLEU, 'phase aqueuse', v.Vaq || v.naq ? <>{S(v.Vaq)}{v.Vaq && v.naq ? ' ; ' : ''}{S(v.naq)}</> : null)}
      {v.bas && <T x={240} y={306} a="start" s={14.5 * f} c={GRIS} w={600}>{S(v.bas)}</T>}
    </svg>);
}

// ---------- rendement selon le nombre d'extractions (même volume total) ----------
export function SvgBarresEta({ etas, courant, titre = 'Rendement selon le nombre d’extractions', sousTitre, etroit = false }) {
  const f = etroit ? 1.15 : 1, X0 = 70, X1 = 456, Y0 = 270, Y1 = 70, n = etas.length, w = (X1 - X0) / n;
  const Y = e => Y0 - (Y0 - Y1) * e;
  return (
    <svg viewBox="0 0 480 330" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={`${titre} : ${etas.map((e, i) => `${i + 1} extraction${i ? 's' : ''}, ${Math.round(e * 100)} %`).join(' ; ')}.`}>
      <Titre s={15.5 * f}>{titre}</Titre>
      {sousTitre && <T x={240} y={44} s={13.5 * f} w={500} c={GRIS}>{sousTitre}</T>}
      {[0, 0.25, 0.5, 0.75, 1].map(e => <g key={e}><line x1={X0} x2={X1} y1={Y(e)} y2={Y(e)} stroke="#e2e8f0"/><T x={X0 - 8} y={Y(e) + 5} a="end" s={13.5 * f} w={500} c={GRIS}>{Math.round(e * 100)} %</T></g>)}
      {etas.map((e, i) => {
        const x = X0 + i * w + w * 0.18, ww = w * 0.64, c = i + 1 === courant;
        return <g key={i}>
          <rect x={x} y={Y(e)} width={ww} height={Y0 - Y(e)} rx="4" fill={c ? ORANGE : '#93c5fd'} stroke={c ? ORANGEF : BLEU} strokeWidth="1.5"/>
          <T x={x + ww / 2} y={Y(e) - 7} s={14 * f} c={c ? ORANGEF : INK}>{e >= 0.995 && e < 1 ? '> 99' : Math.round(e * 100)} %</T>
          <T x={x + ww / 2} y={Y0 + 20} s={14 * f} w={600}>{i + 1}</T>
        </g>;
      })}
      <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={INK} strokeWidth="1.8"/>
      <T x={(X0 + X1) / 2} y={Y0 + 44} s={14 * f} w={600}>nombre d’extractions (solvant partagé en parts égales)</T>
    </svg>);
}

// ---------- procédé continu à contre-courant ----------
// v : textes { Qaq, c0, Qorg, cR, cE } ; foc : liste des grandeurs à entourer
export function SvgContinu({ v = {}, foc = [], titre = 'Extraction continue à contre-courant', etroit = false, t = 0 }) {
  const f = etroit ? 1.15 : 1, C0 = 196, C1 = 284;
  const gouttes = Array.from({ length: 16 }, (_, i) => ({ x: C0 + 12 + (C1 - C0 - 24) * pt(i, 4), y: 300 - ((pt(i, 5) * 220 + t * 30) % 220) }));
  const lab = (k, x, y, a, nom, val, c) => <g>
    {foc.includes(k) && <rect x={a === 'end' ? x - 150 : x - 6} y={y - 18} width="156" height={val ? 48 * f : 26} rx="7" fill="none" stroke={ORANGE} strokeWidth="2.2" strokeDasharray="5 4"/>}
    <T x={x} y={y} a={a} s={14.5 * f} c={c}>{nom}</T>
    {val && <T x={x} y={y + 21 * f} a={a} s={14.5 * f} c={c} w={600}>{avecSub(val)}</T>}
  </g>;
  return (
    <svg viewBox="0 0 480 384" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label="Colonne d’extraction continue à contre-courant : la solution aqueuse entre en haut et descend, elle sort en bas épuisée (raffinat) ; le solvant pur entre en bas et monte en gouttes, il sort en haut chargé de soluté (extrait).">
      <Titre s={15.5 * f}>{titre}</Titre>
      <rect x={C0} y="56" width={C1 - C0} height="260" rx="12" fill={EAU} stroke={VERRE} strokeWidth="2.4"/>
      {[96, 136, 176, 216, 256].map(y => <line key={y} x1={C0 + 4} x2={C1 - 4} y1={y} y2={y} stroke="#93c5fd" strokeWidth="2" strokeDasharray="6 5"/>)}
      {gouttes.map((g, i) => <circle key={i} cx={g.x} cy={g.y + 6} r="4.2" fill={SOLV} stroke={SOLVB} strokeWidth="1"/>)}
      {/* entrées et sorties */}
      <Fl x1={70} y1={78} x2={C0 - 2} y2={78} c={EAUB}/>
      <Fl x1={C1 + 2} y1={78} x2={410} y2={78} c={SOLVB}/>
      <Fl x1={410} y1={296} x2={C1 + 2} y2={296} c={SOLVB}/>
      <Fl x1={C0 - 2} y1={296} x2={70} y2={296} c={EAUB}/>
      {lab('Qaq', 8, 106, 'start', 'eau + E', v.Qaq || v.c0 ? <>{v.Qaq}{v.Qaq && v.c0 ? ' ; ' : ''}{v.c0}</> : null, BLEU)}
      {lab('cE', 472, 106, 'end', 'extrait', v.cE, SOLVB)}
      {lab('Qorg', 472, 324, 'end', 'solvant pur', v.Qorg, SOLVB)}
      {lab('cR', 8, 324, 'start', 'raffinat', v.cR, BLEU)}
      <T x={240} y={376} s={13 * f} w={600} c={GRIS}>l’eau, plus dense, descend ; le solvant monte</T>
    </svg>);
}

// ---------- séchage de la phase organique ----------
export function SvgSechage({ etroit = false }) {
  const f = etroit ? 1.15 : 1;
  return (
    <svg viewBox="0 0 480 300" style={{ ...cadre, maxWidth: 480 }} role="img" aria-label="Phase organique dans un erlenmeyer, à laquelle on ajoute une poudre blanche de sulfate de magnésium anhydre ; on filtre ensuite vers un ballon.">
      <Titre s={15.5 * f}>Après l’extraction : la phase organique</Titre>
      <path d="M100 60 V100 L50 250 H190 L140 100 V60" fill="#fff" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M78 170 L56 246 H184 L162 170 Z" fill={SOLV}/>
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={66 + 104 * pt(i, 6)} y={232 + 12 * pt(i, 7)} width="5" height="4" fill="#fff" stroke={GRIS} strokeWidth="0.8"/>)}
      <T x={120} y={284} s={14 * f} c={GRIS} w={600}>poudre blanche ajoutée</T>
      <Fl x1={200} y1={170} x2={262} y2={170}/>
      <path d="M290 70 H370 L340 120 V150 H320 V120 Z" fill="#fff" stroke={VERRE} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M300 76 H360 L330 116 Z" fill="#f1f5f9" stroke="#94a3b8"/>
      <circle cx="330" cy="220" r="46" fill="#fff" stroke={VERRE} strokeWidth="2.4"/>
      <path d="M318 176 V160 H342 V176" fill="#fff" stroke={VERRE} strokeWidth="2.2"/>
      <path d="M290 236 A46 46 0 0 0 370 236 Z" fill={SOLV}/>
      <T x={330} y={292} s={14 * f} c={GRIS} w={600}>filtration</T>
      <T x={392} y={98} a="start" s={14 * f} c={GRIS} w={600}>papier</T>
      <T x={392} y={116} a="start" s={14 * f} c={GRIS} w={600}>filtre</T>
    </svg>);
}

// ---------- schémas des cartes « À retenir » (viewBox 300 de large) ----------
const carte = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '4px auto 6px' };
export function SvgRetenirPartage() {
  const X = c => 48 + c * 220, Y = c => 150 - c * 120;
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Courbe de partage : la concentration dans le solvant est proportionnelle à la concentration dans l’eau ; la pente de la droite est le coefficient de partage K.">
      <line x1={X(0)} x2={X(1.05)} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.6"/><line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(1.05)} stroke={INK} strokeWidth="1.6"/>
      <line x1={X(0)} y1={Y(0)} x2={X(0.95)} y2={Y(0.95)} stroke={ORANGE} strokeWidth="2.6"/>
      <path d={`M${X(0.45)} ${Y(0.45)} H${X(0.75)} V${Y(0.75)}`} fill="none" stroke={GRIS} strokeWidth="1.6" strokeDasharray="4 3"/>
      <T x={X(0.6)} y={Y(0.45) + 18} s={13} c={GRIS} w={600}>Δc<Sub>aq</Sub></T>
      <T x={X(0.77)} y={Y(0.6) + 5} s={13} c={GRIS} w={600} a="start">Δc<Sub>org</Sub></T>
      <T x={X(0.95)} y={Y(0.95) - 8} s={15} c={ORANGEF} a="end">pente = K</T>
      <T x={X(1.05)} y={Y(0) + 22} s={13.5} a="end" w={600}>c<Sub>aq</Sub></T>
      <T x={X(0) + 6} y={Y(1.05) + 4} s={13.5} a="start" w={600}>c<Sub>org</Sub></T>
      <T x={X(0) - 8} y={Y(0) + 16} s={13} a="end" w={500} c={GRIS}>0</T>
    </svg>);
}
export function SvgRetenirBilan() {
  const amp = (x, y0) => <path d={`M${x - 6} ${y0} V${y0 + 14} L${x - 34} ${y0 + 70} L${x - 4} ${y0 + 112} H${x + 4} L${x + 34} ${y0 + 70} L${x + 6} ${y0 + 14} V${y0} Z`} fill="none" stroke={VERRE} strokeWidth="2"/>;
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Bilan de matière d’une extraction : la quantité de soluté au départ, toute dans l’eau, se retrouve partagée entre la phase aqueuse et la phase organique.">
      <path d="M70 52 L48 92 L66 134 H74 L92 92 Z" fill={EAU}/>
      {amp(70, 24)}
      {[[62, 96], [76, 104], [70, 118], [80, 90], [60, 112], [72, 84]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" fill={ORANGE}/>)}
      <T x={70} y={160} s={14}>n<Sub>0</Sub></T>
      <T x={70} y={180} s={12.5} c={GRIS} w={600}>au départ</T>
      <Fl x1={110} y1={90} x2={150} y2={90}/>
      <path d="M216 48 L194 92 L212 134 H220 L238 92 Z" fill={EAU}/>
      <path d="M216 48 L203 74 H229 Z" fill={SOLV}/>
      <path d="M203 74 L194 92 L238 92 L229 74 Z" fill={SOLV}/>
      {amp(216, 24)}
      {[[210, 80], [222, 84], [214, 70], [226, 76]].map(([x, y], i) => <circle key={`o${i}`} cx={x} cy={y} r="3.4" fill={ORANGE}/>)}
      {[[212, 112], [222, 104]].map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r="3.4" fill={ORANGE}/>)}
      <T x={250} y={80} a="start" s={14} c={SOLVB}>n<Sub>org</Sub></T>
      <T x={250} y={114} a="start" s={14} c={BLEU}>n<Sub>aq</Sub></T>
      <T x={216} y={172} s={14}>n<Sub>0</Sub><Up/> = n<Sub>aq</Sub><Up/> + n<Sub>org</Sub></T>
    </svg>);
}
export function SvgRetenirFractionner() {
  const bar = (x, h, c, t1, t2) => <g><rect x={x} y={150 - h} width="54" height={h} rx="4" fill={c}/><T x={x + 27} y={150 - h - 8} s={13.5}>{t1}</T><T x={x + 27} y={170} s={12.5} w={600} c={GRIS}>{t2}</T></g>;
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Avec le même volume total de solvant, une extraction laisse plus de soluté dans l’eau que plusieurs extractions successives.">
      <T x={150} y={20} s={13.5} w={600} c={GRIS}>soluté laissé dans l’eau, même volume total</T>
      {bar(36, 100, '#93c5fd', '', '1 fois')}
      {bar(122, 60, '#93c5fd', '', '2 fois')}
      {bar(208, 40, ORANGE, '', '3 fois')}
      <line x1={24} x2={276} y1={150} y2={150} stroke={INK} strokeWidth="1.6"/>
      <Fl x1={60} y1={36} x2={240} y2={92} c={VERT}/>
      <T x={186} y={50} s={13} c={VERT}>de moins en moins</T>
    </svg>);
}
export function SvgRetenirSolvant() {
  const lignes = [['ne se mélange pas à l’eau', '✓'], ['dissout bien E (K grand)', '✓'], ['peu nocif, peu polluant', '✓'], ['facile à évaporer ensuite', '✓']];
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Critères de choix d’un solvant d’extraction : non miscible à l’eau, coefficient de partage grand, peu dangereux et peu polluant, facile à éliminer.">
      <path d="M38 40 H70 V60 L84 160 H24 L38 60 Z" fill={SOLV} stroke={SOLVB} strokeWidth="2"/>
      <rect x="34" y="28" width="40" height="14" rx="3" fill="#cbd5e1" stroke={VERRE}/>
      {lignes.map(([t, c], i) => <g key={i}>
        <circle cx={112} cy={50 + i * 34} r="10" fill={VERT}/><T x={112} y={55 + i * 34} s={13} c="#fff" w={800}>{c}</T>
        <T x={128} y={55 + i * 34} a="start" s={13.5} w={600}>{t}</T>
      </g>)}
    </svg>);
}
export function SvgRetenirApres() {
  const etape = (x, t1, t2, c) => <g><rect x={x} y="56" width="68" height="72" rx="9" fill="#f8fafc" stroke={c} strokeWidth="2"/><T x={x + 34} y={88} s={12.5} c={c}>{t1}</T><T x={x + 34} y={106} s={11.5} w={600} c={GRIS}>{t2}</T></g>;
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Après l’extraction : relarguer (sel dans l’eau), laver la phase organique, la sécher par un sel anhydre, filtrer.">
      {etape(2, 'relarguer', 'NaCl', BLEU)}
      {etape(78, 'laver', 'eau', BLEU)}
      {etape(154, 'sécher', 'sel anhydre', SOLVB)}
      {etape(230, 'filtrer', 'papier', GRIS)}
      {[70, 146, 222].map(x => <Fl key={x} x1={x} y1={92} x2={x + 8} y2={92} w={2} t={6}/>)}
      <T x={150} y={160} s={13} w={600} c={GRIS}>relarguer : avant ou pendant l’extraction</T>
      <T x={150} y={180} s={13} w={600} c={GRIS}>sécher : retirer les traces d’eau</T>
    </svg>);
}
export function SvgRetenirContinu() {
  return (
    <svg viewBox="0 0 300 190" style={carte} role="img" aria-label="Bilan de matière d’une extraction continue en régime permanent : le soluté qui entre avec l’eau ressort dans le raffinat et dans l’extrait.">
      <rect x="112" y="34" width="76" height="120" rx="10" fill={EAU} stroke={VERRE} strokeWidth="2"/>
      {[[130, 120], [160, 96], [146, 70], [172, 132], [138, 50]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill={SOLV} stroke={SOLVB}/>)}
      <Fl x1={30} y1={48} x2={110} y2={48} c={EAUB}/><T x={30} y={38} a="start" s={13.5} c={BLEU}>Q<Sub>aq</Sub><Up/>·c<Sub>0</Sub></T>
      <Fl x1={110} y1={140} x2={30} y2={140} c={EAUB}/><T x={30} y={164} a="start" s={13.5} c={BLEU}>Q<Sub>aq</Sub><Up/>·c<Sub>R</Sub></T>
      <Fl x1={190} y1={48} x2={270} y2={48} c={SOLVB}/><T x={270} y={38} a="end" s={13.5} c={SOLVB}>Q<Sub>org</Sub><Up/>·c<Sub>E</Sub></T>
      <Fl x1={270} y1={140} x2={190} y2={140} c={SOLVB}/><T x={270} y={164} a="end" s={13} c={SOLVB} w={600}>solvant pur</T>
      <T x={150} y={184} s={13} w={600} c={GRIS}>entrée de E = sorties de E</T>
    </svg>);
}
