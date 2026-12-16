/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 412 « Spectroscopies UV-visible et IR, dosage par étalonnage » (première STL, SPCL).
import * as M from "./spc1Modele";
import { FormuleSvg } from "../svgFrac";

const nb = M.nbf;
export const COUL = { txt: '#0f172a', txt2: '#475569', grille: '#e2e8f0', a: '#0369a1', or: '#ea580c', vert: '#15803d', ir: '#7c2d12' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
const estEtroit = () => typeof window !== 'undefined' && window.innerWidth < 600;
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
export const I = ({ b, i, s = 15 }) => <>{b}<tspan fontSize={s * 0.72} dy={s * 0.25}>{i}</tspan><tspan dy={-s * 0.25}>{'​'}</tspan></>;

// ---------- spectrophotomètre ----------
export function Spectrophotometre({ lam = 630, A = null, coul = '#e0f2fe', cuve = 'échantillon', label }) {
  const f = estEtroit() ? 1.3 : 1, cl = M.couleurLambda(lam), T0 = A == null ? 1 : M.transmis(A);
  return (
    <svg viewBox="0 0 480 236" style={stl(480)} role="img" aria-label={label || `Spectrophotomètre réglé sur ${lam} nm${A != null ? `, absorbance affichée ${nb(A, 3)}` : ''}.`}>
      <defs><linearGradient id="spc1arc" x1="0" x2="0" y1="0" y2="1">{[400, 450, 500, 550, 600, 650, 700].map((l, k) => <stop key={l} offset={k / 6} stopColor={M.couleurLambda(l)} />)}</linearGradient></defs>
      <rect x="4" y="28" width="472" height="150" rx="14" fill="#f1f5f9" stroke="#94a3b8" />
      {/* source */}
      <circle cx="40" cy="100" r="17" fill="#fef9c3" stroke="#ca8a04" strokeWidth="2" /><path d="M 32 100 q 4 -8 8 0 q 4 8 8 0" fill="none" stroke="#ca8a04" strokeWidth="2" />
      <line x1="57" y1="100" x2="98" y2="100" stroke="#facc15" strokeWidth="6" />
      {/* système dispersif */}
      <path d="M 98 128 L 124 72 L 150 128 Z" fill="#e0f2fe" stroke={COUL.txt2} strokeWidth="1.6" />
      <path d="M 140 100 L 196 66 L 196 134 Z" fill="url(#spc1arc)" opacity="0.75" />
      {/* fente */}
      <rect x="198" y="58" width="7" height={100 - 4 - 58} fill={COUL.txt} /><rect x="198" y="104" width="7" height="40" fill={COUL.txt} />
      {/* faisceau monochromatique, cuve, faisceau transmis */}
      <line x1="205" y1="100" x2="268" y2="100" stroke={cl} strokeWidth="6" />
      <rect x="268" y="68" width="44" height="74" rx="3" fill={coul} stroke={COUL.txt} strokeWidth="2" />
      <line x1="312" y1="100" x2="372" y2="100" stroke={cl} strokeWidth={Math.max(1.2, 6 * T0)} opacity={0.35 + 0.65 * T0} />
      <rect x="372" y="80" width="18" height="40" rx="3" fill="#475569" />
      {/* afficheur */}
      <rect x="398" y="70" width="72" height="60" rx="8" fill="#0f172a" />
      <text x="434" y="92" fontSize={11 * f} textAnchor="middle" fill="#94a3b8">A</text>
      <text x="434" y="119" fontSize={A == null ? 15 : 17} fontWeight="700" textAnchor="middle" fill="#86efac" fontFamily="ui-monospace, monospace">{A == null ? '—' : nb(A, 3)}</text>
      <T x={234} y={92} s={13 * f} c={COUL.txt2} w={700}>I₀</T><T x={344} y={92} s={13 * f} c={COUL.txt2} w={700}>I</T>
      <T x={240} y={22} s={15 * f}>λ = {lam} nm ({M.domaine(lam)})</T>
      <T x={40} y={168} s={12 * f} c={COUL.txt2} w={600}>source</T><T x={130} y={168} s={12 * f} c={COUL.txt2} w={600}>réseau</T>
      <T x={201} y={168} s={12 * f} c={COUL.txt2} w={600}>fente</T><T x={290} y={168} s={12 * f} c={COUL.txt2} w={600}>cuve</T><T x={384} y={168} s={12 * f} c={COUL.txt2} w={600}>détecteur</T>
      <T x={290} y={198} s={12 * f} c={COUL.txt2} w={600}>{cuve}</T>
      <FormuleSvg x={110} y={216} s={14 * f} w={700} c={COUL.a} parts={['A = log ', { h: 'I₀', b: 'I' }]} />
    </svg>);
}

// ---------- spectre UV-visible A = f(λ) ----------
// courbes : [{ c, C (mol/L), ell, coul, nom }] ; lam : repère vertical ; Amax : échelle
export function SpectreUV({ courbes, lam = null, Amax = null, domaines = false, cacheValeurs = false, label }) {
  const e = estEtroit() ? 1.3 : 1, x0 = 52, x1 = 464, y0 = 236, y1 = 24;
  const X = l => x0 + (x1 - x0) * (l - M.LMIN) / (M.LMAX - M.LMIN);
  const tous = courbes.map(k => { const pts = []; for (let l = M.LMIN; l <= M.LMAX; l += 3) pts.push([l, M.absorbanceLue(M.absorbanceVraie(k.c, k.C, l, k.ell || 1))]); return { ...k, pts }; });
  const top = Amax || Math.max(0.2, ...tous.flatMap(k => k.pts.map(p => p[1]))) * 1.12;
  const Y = a => y0 - (y0 - y1) * a / top;
  const pas = top > 1.5 ? 0.5 : top > 0.6 ? 0.2 : 0.1;
  return (
    <svg viewBox="0 0 480 290" style={stl(480)} role="img" aria-label={label || `Spectre d’absorption A en fonction de la longueur d’onde, de ${M.LMIN} à ${M.LMAX} nm.`}>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#f8fafc" stroke="#cbd5e1" />
      {domaines && <rect x={x0} y={y1} width={X(400) - x0} height={y0 - y1} fill="#ede9fe" opacity="0.7" />}
      {domaines && <T x={(x0 + X(400)) / 2} y={y1 + 18} s={13 * e} c="#6d28d9">UV</T>}
      {Array.from({ length: 41 }, (_, k) => k * pas).filter(a => a <= top + 1e-9).map(a => <g key={a}><line x1={x0} x2={x1} y1={Y(a)} y2={Y(a)} stroke={COUL.grille} />{!cacheValeurs && <text x={x0 - 6} y={Y(a) + 4} fontSize={12 * e} textAnchor="end" fill={COUL.txt2}>{nb(a, pas < 0.2 ? 1 : 1)}</text>}</g>)}
      {Array.from({ length: 401 }, (_, k) => 400 + k).filter(l => l < 780).map(l => <line key={l} x1={X(l)} x2={X(l) + 1.2} y1={y0 + 2} y2={y0 + 10} stroke={M.couleurLambda(l)} />)}
      {[300, 400, 500, 600, 700, 800].map(l => <g key={l}><line x1={X(l)} x2={X(l)} y1={y1} y2={y0} stroke={COUL.grille} /><text x={X(l)} y={y0 + 26} fontSize={12 * e} textAnchor="middle" fill={COUL.txt2}>{l}</text></g>)}
      <T x={x0 - 4} y={y1 - 8} s={13 * e} a="start" c={COUL.a}>A</T>
      <T x={x1} y={y0 + 48} s={12.5 * e} a="end" c={COUL.txt2} w={600}>longueur d’onde λ (nm)</T>
      {tous.map((k, i) => <polyline key={i} points={k.pts.map(([l, a]) => `${X(l)},${Y(a)}`).join(' ')} fill="none" stroke={k.coul || COUL.a} strokeWidth="2.6" />)}
      {tous.map((k, i) => k.nom && <T key={i} x={X(M.lambdaMax(k.c)) + (M.lambdaMax(k.c) > 600 ? -8 : 8)} y={Math.max(y1 + 30, Y(M.absorbanceLue(M.absorbanceVraie(k.c, k.C, M.lambdaMax(k.c), k.ell || 1))) - 8)} s={13 * e} a={M.lambdaMax(k.c) > 600 ? 'end' : 'start'} c={k.coul || COUL.a}>{k.nom}</T>)}
      {lam != null && <g><line x1={X(lam)} x2={X(lam)} y1={y1} y2={y0} stroke={COUL.or} strokeWidth="2.2" strokeDasharray="6 4" /><T x={X(lam) + (lam > 650 ? -6 : 6)} y={y0 - 10} s={13 * e} a={lam > 650 ? 'end' : 'start'} c={COUL.or}>{lam} nm</T></g>}
    </svg>);
}

// ---------- droite d'étalonnage ----------
export function DroiteEtalonnage({ pts, pente = null, Ax = null, Cx = null, cmax = 10, amax = 1.4, unite = 'µmol/L', points2 = [], ligneA = null, label }) {
  const e = estEtroit() ? 1.3 : 1, x0 = 56, x1 = 462, y0 = 232, y1 = 22;
  const X = c => x0 + (x1 - x0) * c / cmax, Y = a => y0 - (y0 - y1) * a / amax;
  const pasC = cmax > 20 ? 10 : 2, pasA = amax > 1.6 ? 0.5 : 0.2;
  return (
    <svg viewBox="0 0 480 286" style={stl(480)} role="img" aria-label={label || 'Courbe d’étalonnage : absorbance en fonction de la concentration des solutions étalons.'}>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#f8fafc" stroke="#cbd5e1" />
      {Array.from({ length: 30 }, (_, k) => k * pasA).filter(a => a <= amax + 1e-9).map(a => <g key={a}><line x1={x0} x2={x1} y1={Y(a)} y2={Y(a)} stroke={COUL.grille} /><text x={x0 - 6} y={Y(a) + 4} fontSize={12 * e} textAnchor="end" fill={COUL.txt2}>{nb(a, 1)}</text></g>)}
      {Array.from({ length: 30 }, (_, k) => k * pasC).filter(c => c <= cmax + 1e-9).map(c => <g key={c}><line x1={X(c)} x2={X(c)} y1={y1} y2={y0} stroke={COUL.grille} /><text x={X(c)} y={y0 + 20} fontSize={12 * e} textAnchor="middle" fill={COUL.txt2}>{c}</text></g>)}
      <T x={x0 - 4} y={y1 - 6} s={13 * e} a="start" c={COUL.a}>A</T>
      <T x={x1} y={y0 + 42} s={12.5 * e} a="end" c={COUL.txt2} w={600}>concentration C ({unite})</T>
      {pente != null && <line x1={X(0)} y1={Y(0)} x2={X(Math.min(cmax, amax / pente))} y2={Y(Math.min(cmax * pente, amax))} stroke={COUL.a} strokeWidth="2" opacity="0.7" />}
      {pts.map(([c, a], i) => <circle key={i} cx={X(c)} cy={Y(a)} r="5" fill={COUL.a} />)}
      {ligneA != null && <g><line x1={x0} x2={x1} y1={Y(Math.min(ligneA, amax))} y2={Y(Math.min(ligneA, amax))} stroke="#dc2626" strokeWidth="2.2" strokeDasharray="6 4" /><T x={x0 + 8} y={Y(Math.min(ligneA, amax)) + 15} s={13 * e} a="start" c="#dc2626">A du sirop : hors gamme</T></g>}
      {points2.map(([c, a], i) => <g key={i}><circle cx={X(c)} cy={Y(Math.min(a, amax))} r="6" fill="#fff" stroke="#dc2626" strokeWidth="2.5" /></g>)}
      {Ax != null && <g>
        <line x1={x0} x2={Cx != null ? X(Cx) : x1} y1={Y(Ax)} y2={Y(Ax)} stroke={COUL.or} strokeWidth="2" strokeDasharray="6 4" />
        <T x={x0 + 6} y={Y(Ax) - 7} s={13 * e} a="start" c={COUL.or}>Aₓ = {nb(Ax, 3)}</T>
        {Cx != null && <line x1={X(Cx)} x2={X(Cx)} y1={Y(Ax)} y2={y0} stroke={COUL.or} strokeWidth="2" strokeDasharray="6 4" />}
      </g>}
    </svg>);
}

// ---------- spectre IR ----------
export function SpectreIR({ m, zones = [], label, titre = true }) {
  const e = estEtroit() ? 1.3 : 1, x0 = 50, x1 = 464, y0 = 222, y1 = 30, sMax = 4000, sMin = 500;
  const X = s => x0 + (x1 - x0) * (sMax - s) / (sMax - sMin), Y = t => y0 - (y0 - y1) * t / 100;
  const M0 = M.moleculeIR(m); const pts = []; for (let s = sMax; s >= sMin; s -= 6) pts.push(`${X(s)},${Y(M.transmittanceIR(M0, s))}`);
  return (
    <svg viewBox="0 0 480 278" style={stl(480)} role="img" aria-label={label || `Spectre infrarouge : transmittance en fonction du nombre d’onde, de 4000 à 500 cm⁻¹.`}>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#f8fafc" stroke="#cbd5e1" />
      {zones.map((z, i) => <rect key={i} x={X(z.b)} y={y1} width={X(z.a) - X(z.b)} height={y0 - y1} fill={z.c || '#fed7aa'} opacity="0.45" />)}
      {[0, 50, 100].map(t => <g key={t}><line x1={x0} x2={x1} y1={Y(t)} y2={Y(t)} stroke={COUL.grille} /><text x={x0 - 6} y={Y(t) + 4} fontSize={12 * e} textAnchor="end" fill={COUL.txt2}>{t}</text></g>)}
      {[4000, 3000, 2000, 1500, 1000, 500].map(s => <g key={s}><line x1={X(s)} x2={X(s)} y1={y1} y2={y0} stroke={COUL.grille} /><text x={X(s)} y={y0 + 20} fontSize={12 * e} textAnchor="middle" fill={COUL.txt2}>{s}</text></g>)}
      <T x={x0 - 4} y={y1 - 10} s={12.5 * e} a="start" c={COUL.ir}>transmittance (%)</T>
      {titre && <T x={x1} y={y1 - 10} s={13 * e} a="end">{M0.nom}</T>}
      <T x={x1} y={y0 + 44} s={12.5 * e} a="end" c={COUL.txt2} w={600}>nombre d’onde σ (cm⁻¹)</T>
      <polyline points={pts.join(' ')} fill="none" stroke={COUL.ir} strokeWidth="2" />
    </svg>);
}

// ---------- cartes « À retenir » ----------
export function CarteRayonnement() {
  const b = (x, w, c, t1, t2, t3) => <g><rect x={x} y="40" width={w} height="34" fill={c} /><text x={x + w / 2} y={62} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">{t1}</text>
    <T x={x + w / 2} y={96} s={12.5} c={COUL.txt} w={600}>{t2}</T><T x={x + w / 2} y={114} s={12.5} c={COUL.txt2} w={600}>{t3}</T></g>;
  return (
    <svg viewBox="0 0 300 182" style={cs} role="img" aria-label="UV et visible : transitions électroniques ; une molécule avec de nombreuses doubles liaisons conjuguées absorbe dans le visible et est colorée. Infrarouge : vibrations des liaisons, qui renseignent sur les groupes caractéristiques.">
      <T x={150} y={24} s={14}>λ croissante →</T>
      {b(6, 70, '#7c3aed', 'UV', 'électrons', '')}
      {b(78, 104, '#0ea5e9', 'visible', 'électrons :', 'molécule colorée')}
      {b(184, 110, '#b45309', 'IR', 'vibrations', 'des liaisons')}
      <rect x="6" y="128" width="288" height="48" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={148} s={13}>beaucoup de doubles liaisons conjuguées</T>
      <T x={150} y={168} s={13} c={COUL.txt2} w={600}>→ absorption dans le visible</T>
    </svg>);
}
export function CarteCouleur() {
  const cx = 150, cy = 98, R = 62, sect = [['rouge', '#ef4444'], ['orange', '#f97316'], ['jaune', '#facc15'], ['vert', '#22c55e'], ['bleu', '#3b82f6'], ['violet', '#8b5cf6']];
  const arc = k => { const a0 = (k * 60 - 90) * Math.PI / 180, a1 = ((k + 1) * 60 - 90) * Math.PI / 180; return `M ${cx} ${cy} L ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A ${R} ${R} 0 0 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`; };
  return (
    <svg viewBox="0 0 300 212" style={cs} role="img" aria-label="Cercle chromatique : la couleur perçue d’une solution est la couleur complémentaire, diamétralement opposée, de la couleur qu’elle absorbe le plus. Exemple : une solution qui absorbe l’orange paraît bleue.">
      {sect.map(([n, c], k) => <path key={n} d={arc(k)} fill={c} stroke="#fff" strokeWidth="2" />)}
      {sect.map(([n], k) => { const a = (k * 60 + 30 - 90) * Math.PI / 180; return <T key={n} x={cx + (R + 24) * Math.cos(a)} y={cy + (R + 24) * Math.sin(a) + 5} s={12.5} w={600}>{n}</T>; })}
      <line x1={cx + R * 0.7} y1={cy} x2={cx - R * 0.7} y2={cy} stroke="#0f172a" strokeWidth="2.5" markerEnd="url(#spc1fl)" /><defs><marker id="spc1fl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#0f172a" /></marker></defs>
      <T x={150} y={196} s={13.5}>couleur perçue = couleur opposée</T>
      <T x={150} y={210} s={12} c={COUL.txt2} w={600}>à la couleur la plus absorbée</T>
    </svg>);
}
export function CarteIR() {
  return (
    <svg viewBox="0 0 300 178" style={cs} role="img" aria-label="Spectre infrarouge, du plus grand nombre d’onde au plus petit : O–H large vers 3200 à 3400 cm⁻¹ ; C–H vers 2900 ; C=O fine et forte vers 1700. On compare aux tables pour identifier les groupes caractéristiques.">
      <line x1="16" x2="290" y1="34" y2="34" stroke={COUL.txt2} />
      <path d="M 16 34 L 44 34 Q 62 110 82 34 L 96 34 L 100 72 L 104 34 L 191 34 L 195 120 L 199 34 L 290 34" fill="none" stroke={COUL.ir} strokeWidth="2.4" />
      <T x={62} y={130} s={12.5} c={COUL.ir}>O–H</T><T x={62} y={146} s={11.5} c={COUL.txt2} w={600}>large</T>
      <T x={102} y={92} s={12.5} c={COUL.ir}>C–H</T>
      <T x={176} y={140} s={12.5} c={COUL.ir}>C=O</T><T x={176} y={156} s={11.5} c={COUL.txt2} w={600}>fine, forte</T>
      <T x={230} y={60} s={12} c={COUL.txt2} w={600}>empreinte</T>
      <T x={20} y={22} s={12} a="start" c={COUL.txt2} w={600}>4000 cm⁻¹</T><T x={288} y={22} s={12} a="end" c={COUL.txt2} w={600}>500 cm⁻¹</T>
      <T x={150} y={174} s={12.5} w={600}>bandes comparées à une table de données</T>
    </svg>);
}
export function CarteBeer() {
  const X = c => 40 + c * 22, Y = a => 132 - a * 80;
  return (
    <svg viewBox="0 0 300 206" style={cs} role="img" aria-label="Loi de Beer-Lambert : A égale k fois C, droite passant par l’origine. k dépend de l’espèce, du solvant, de la longueur d’onde et de la longueur de la cuve. Valable pour une solution limpide et diluée ; aux grandes absorbances, la courbe s’écarte de la droite.">
      <line x1="40" x2="290" y1="132" y2="132" stroke={COUL.txt2} /><line x1="40" x2="40" y1="20" y2="132" stroke={COUL.txt2} />
      <line x1={X(0)} y1={Y(0)} x2={X(10)} y2={Y(1.25)} stroke={COUL.a} strokeWidth="2.4" />
      <path d={`M ${X(6)} ${Y(0.75)} Q ${X(9)} ${Y(1.05)} ${X(11)} ${Y(1.1)}`} fill="none" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="5 3" />
      {[1, 2, 3, 4, 5].map(c => <circle key={c} cx={X(c * 1.2)} cy={Y(c * 0.15)} r="4" fill={COUL.a} />)}
      <T x={46} y={28} s={13} a="start" c={COUL.a}>A</T><T x={290} y={148} s={12} a="end" c={COUL.txt2} w={600}>C</T>
      <T x={290} y={Y(0.5)} s={12} a="end" c="#dc2626" w={600}>trop concentrée</T>
      <T x={150} y={172} s={15}>A = k × C</T>
      <T x={150} y={194} s={12} c={COUL.txt2} w={600}>k : espèce, solvant, λ, longueur de cuve</T>
    </svg>);
}
