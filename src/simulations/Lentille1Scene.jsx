/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 414 « Lentille mince : images, focométrie et loupe » (première STL).
// Banc d'optique vu de côté (échelle horizontale du banc ; échelle verticale agrandie, annoncée) et écran vu de face.
// Toutes les valeurs viennent de lentille1Modele.js.
import { useRef } from "react";
import { Formule } from "../commun";
import { coordSvg, useEtroit } from "./exploAnim";
import * as M from "./lentille1Modele";

const K = { txt: '#0f172a', gris: '#475569', axe: '#94a3b8', obj: '#ea580c', img: '#15803d', lent: '#0369a1', r: ['#0072b2', '#d55e00', '#7c3aed'], banc: '#64748b' };
const stl = (max = 700) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10, touchAction: 'none', userSelect: 'none' });
const Txt = ({ x, y, children, s = 15, c = K.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} stroke="white" strokeWidth="3" paintOrder="stroke">{children}</text>;
export const Alg = ({ children }) => <span style={{ textDecoration: 'overline', textDecorationThickness: '1.5px' }}>{children}</span>;

// ───────────── Banc d'optique ─────────────
const X0 = 30, YA = 150, PY = 13;                            // x(cm) = X0 + PX·(cm − début de la vue) ; axe optique à YA ; 13 px par cm verticalement
const Y = h => YA - PY * h;
const clampY = y => Math.max(16, Math.min(282, y));
// Segment de rayon coupé au bord du cadre (16 ≤ y ≤ 282) SANS changer sa pente : ramener une extrémité dans le cadre ferait passer le rayon à côté de F′ ou de B′.
function Seg({ x1, y1, x2, y2, ...prop }) {
  const lo = 16, hi = 282, dy = y2 - y1;
  let t0 = 0, t1 = 1;
  if (Math.abs(dy) < 1e-9) { if (y1 < lo || y1 > hi) return null; }
  else {
    const ta = (lo - y1) / dy, tb = (hi - y1) / dy;
    t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
    if (t0 >= t1) return null;
  }
  const px = t => x1 + (x2 - x1) * t, py = t => y1 + dy * t;
  return <line x1={px(t0)} y1={py(t0)} x2={px(t1)} y2={py(t1)} {...prop} />;
}
function Fleche({ x, h, c, tirets = false, larg = 3.5 }) {
  const y1 = clampY(Y(h)), haut = h >= 0;
  return <g>
    <line x1={x} y1={YA} x2={x} y2={y1} stroke={c} strokeWidth={larg} strokeDasharray={tirets ? '6 4' : undefined} strokeLinecap="round" />
    <path d={haut ? `M${x - 7},${y1 + 11} L${x},${y1} L${x + 7},${y1 + 11}` : `M${x - 7},${y1 - 11} L${x},${y1} L${x + 7},${y1 - 11}`} fill="none" stroke={c} strokeWidth={larg} strokeLinejoin="round" strokeLinecap="round" />
  </g>;
}
function Poignee({ x, y, nom, valeur, onDown, label }) {
  return <g className="l1-poignee" role="slider" tabIndex={0} aria-label={label} aria-valuenow={valeur} aria-valuetext={`${M.nbf(valeur)} cm`} onPointerDown={ev => onDown(nom, ev)} style={{ cursor: 'grab' }}>
    <circle cx={x} cy={y} r="22" fill="transparent" />
    <circle className="l1-anneau" cx={x} cy={y} r="11" fill="white" stroke={K.obj} strokeWidth="3" />
    <path d={`M${x - 5},${y} L${x - 2},${y - 3} M${x - 5},${y} L${x - 2},${y + 3} M${x + 5},${y} L${x + 2},${y - 3} M${x + 5},${y} L${x + 2},${y + 3}`} stroke={K.obj} strokeWidth="2" strokeLinecap="round" />
  </g>;
}

// mode : 'ecran' (objet, lentille, écran) ; 'miroir' (autocollimation) ; 'oeil' (loupe : pas d'écran, l'œil regarde) ; 'infini' (faisceau parallèle, sans objet sur le banc)
export function Banc({ vue = [0, 100], xo = 0, xl = 30, xs = 60, f = 10, mode = 'ecran', rayons = true, ecran = true, image = true, foyers = true, virtuel = false, cotes = false, deplacer = [], onDeplacer, pulse = null, montrerF = true }) {
  const ref = useRef(null), prise = useRef(null);
  const etroit = useEtroit(ref, 560), kf = etroit ? 1.75 : 1;
  const PX = 640 / (vue[1] - vue[0]), X = c => X0 + PX * (c - vue[0]), BANCMAX = vue[1] + 4;
  const OA = xo - xl, OAp = M.conj(OA, f), g = M.gamma(OA, OAp), s = xs - xl;
  const xL = X(xl), hL = 7.5;                                             // demi-hauteur dessinée de la lentille (cm, échelle verticale)
  const down = (nom, ev) => { if (!onDeplacer) return; prise.current = nom; ev.currentTarget.setPointerCapture && ev.currentTarget.setPointerCapture(ev.pointerId); };
  const move = ev => { if (!prise.current || !ref.current) return; const { X: px } = coordSvg(ref.current, ev); onDeplacer(prise.current, Math.round((vue[0] + (px - X0) / PX) * 2) / 2); };
  const up = () => { prise.current = null; };
  const raysEls = [];
  const fin = mode === 'ecran' && ecran && OAp > 0 ? Math.max(s, 0.5) : (BANCMAX - xl);
  if (rayons && mode !== 'infini' && mode !== 'miroir') {
    M.rayonsB(OA, f).forEach((r, i) => {
      const c = K.r[i];
      const yEnd = M.yRayon(r, fin);
      raysEls.push(<g key={r.nom}>
        <Seg x1={X(xo)} y1={Y(M.AB)} x2={xL} y2={Y(r.pL[1])} stroke={c} strokeWidth="2" />
        <Seg x1={xL} y1={Y(r.pL[1])} x2={X(xl + fin)} y2={Y(yEnd)} stroke={c} strokeWidth="2" />
        {virtuel && OAp < 0 && Math.abs(OAp) < 200 && <Seg x1={xL} y1={Y(r.pL[1])} x2={X(xl + OAp)} y2={Y(g * M.AB)} stroke={c} strokeWidth="1.6" strokeDasharray="5 4" />}
      </g>);
    });
  }
  if (mode === 'infini') {
    [-1.6, 0, 1.6].forEach((h, i) => {
      const yEnd = h + (-h / f) * (BANCMAX - xl);
      raysEls.push(<g key={i}><line x1={X0} y1={Y(h)} x2={xL} y2={Y(h)} stroke={K.r[i]} strokeWidth="2" />
        <Seg x1={xL} y1={Y(h)} x2={X(Math.min(BANCMAX, ecran ? xs : BANCMAX))} y2={Y(h + (-h / f) * ((ecran ? xs : BANCMAX) - xl))} stroke={K.r[i]} strokeWidth="2" />{void yEnd}</g>);
    });
  }
  if (mode === 'miroir' && rayons) {
    const x = -OA, e = 2;
    [-1.8, 1.8].forEach((h, i) => {
      const s1 = h / x - h / f;                                            // pente après la lentille (aller)
      const yM = h + s1 * e;                                               // sur le miroir
      const yL2 = yM + s1 * e;                                             // retour sur la lentille (pente inversée : on repart vers la gauche)
      const s2 = s1 - yL2 / f;                                             // pente (en distance parcourue vers la gauche) après la lentille au retour
      const yObj = yL2 + s2 * x;
      raysEls.push(<g key={i}>
        <line x1={X(xo)} y1={YA} x2={xL} y2={Y(h)} stroke={K.r[i]} strokeWidth="2" />
        <Seg x1={xL} y1={Y(h)} x2={X(xl + e)} y2={Y(yM)} stroke={K.r[i]} strokeWidth="2" />
        <Seg x1={X(xl + e)} y1={Y(yM)} x2={xL} y2={Y(yL2)} stroke={K.r[i]} strokeWidth="2" strokeDasharray="7 3" />
        <Seg x1={xL} y1={Y(yL2)} x2={X(xo)} y2={Y(yObj)} stroke={K.r[i]} strokeWidth="2" strokeDasharray="7 3" />
      </g>);
    });
  }
  const grad = [];
  const pas = vue[1] - vue[0] <= 50 ? 5 : 10, lab = etroit ? 2 * pas : pas;
  for (let c = vue[0]; c <= vue[1]; c += pas / (pas === 5 ? 5 : 2)) grad.push(<g key={c}><line x1={X(c)} y1={296} x2={X(c)} y2={c % pas ? 301 : 306} stroke={K.banc} strokeWidth="1.5" />{c % lab === 0 && <text x={X(c)} y={318 + 4 * kf} textAnchor="middle" fontSize={13 * kf} fill={K.gris}>{c}</text>}</g>);
  const hImg = Math.abs(g * M.AB) < 30 ? g * M.AB : Math.sign(g) * 30;
  const etat = mode === 'infini' ? 'objet très éloigné' : `objet à ${M.nbf(-OA)} cm de la lentille`;
  return (
    <svg ref={ref} viewBox="0 0 700 334" style={stl()} role="img" aria-label={`Banc d’optique : ${etat}, lentille convergente de distance focale ${M.nbf(f)} cm${mode === 'ecran' && ecran ? `, écran à ${M.nbf(s)} cm de la lentille` : ''}${mode === 'miroir' ? ', miroir plan derrière la lentille' : ''}.`}
      onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      <rect x="0" y="0" width="700" height="334" rx="10" fill="#f8fafc" />
      {/* banc */}
      <rect x={X(vue[0]) - 6} y={288} width={X(vue[1]) - X(vue[0]) + 12} height={8} rx="3" fill="#cbd5e1" />
      {grad}
      <text x={X(vue[1]) + 12} y={318 + 4 * kf} textAnchor="start" fontSize={13 * kf} fill={K.gris}>cm</text>
      {/* axe optique */}
      <line x1={X0 - 10} y1={YA} x2={688} y2={YA} stroke={K.axe} strokeWidth="1.5" strokeDasharray="8 5" />
      {raysEls}
      {/* foyers */}
      {foyers && montrerF && [-1, 1].map(k => { const xf = X(xl + k * f); return xf > 12 && xf < 690 ? <g key={k}><circle cx={xf} cy={YA} r="4.5" fill={K.lent} />{(mode === 'infini' || Math.abs(xf - X(xo)) > 16) && <Txt x={xf} y={YA + 22} s={15 * kf} c={K.lent}>{k < 0 ? 'F' : 'F′'}</Txt>}</g> : null; })}
      {/* objet + lanterne */}
      {mode !== 'infini' && <g>
        <rect x={X(xo) - 30} y={YA - 26} width="22" height="52" rx="5" fill="#334155" />
        <path d={`M${X(xo) - 8},${YA - 20} L${X(xo) - 2},${YA - 24} L${X(xo) - 2},${YA + 24} L${X(xo) - 8},${YA + 20} Z`} fill="#fde68a" />
        <Fleche x={X(xo)} h={M.AB} c={K.obj} />
        <Txt x={X(xo) + 4} y={YA + 22} s={14 * kf} c={K.obj} a="start">A</Txt><Txt x={X(xo) + 8} y={Y(M.AB) - 4} s={14 * kf} c={K.obj} a="start">B</Txt>
      </g>}
      {/* lentille */}
      <g>
        <path d={`M${xL},${Y(hL)} Q${xL + 13},${YA} ${xL},${Y(-hL)} Q${xL - 13},${YA} ${xL},${Y(hL)} Z`} fill="#bae6fd" opacity="0.75" stroke={K.lent} strokeWidth="2" />
        <path d={`M${xL - 7},${Y(hL) + 9} L${xL},${Y(hL)} L${xL + 7},${Y(hL) + 9} M${xL - 7},${Y(-hL) - 9} L${xL},${Y(-hL)} L${xL + 7},${Y(-hL) - 9}`} fill="none" stroke={K.lent} strokeWidth="2.5" />
        <Txt x={xL + 4} y={YA + 22} s={14 * kf} c={K.lent} a="start">O</Txt>
        <rect x={xL - 4} y={Y(-hL)} width="8" height={288 - Y(-hL)} fill="#94a3b8" />
      </g>
      {/* miroir */}
      {mode === 'miroir' && <g><rect x={X(xl + 2)} y={Y(5)} width="6" height={PY * 10} fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" /><Txt x={X(xl + 2) + 14} y={Y(5) - 6} s={14 * kf} c={K.gris} a="start">miroir plan</Txt></g>}
      {/* image */}
      {image && mode !== 'infini' && mode !== 'miroir' && Number.isFinite(OAp) && Math.abs(OAp) < 400 && (OAp > 0 || virtuel) && X(xl + OAp) > 8 && X(xl + OAp) < 692 &&
        <g><Fleche x={X(xl + OAp)} h={hImg} c={K.img} tirets={OAp < 0} /><Txt s={15 * kf} x={X(xl + OAp) + 8} y={clampY(Y(hImg)) + (hImg >= 0 ? -4 : 16)} s={14} c={K.img} a="start">B′</Txt></g>}
      {/* écran */}
      {ecran && mode !== 'oeil' && mode !== 'miroir' && <g>
        <rect x={X(xs) - 3} y={Y(8)} width="7" height={PY * 16} fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
        <rect x={X(xs) - 2} y={Y(-8)} width="5" height={288 - Y(-8)} fill="#94a3b8" />
        <Txt x={X(xs)} y={Y(8) - 6} s={14 * kf} c={K.gris}>écran</Txt>
      </g>}
      {/* œil (loupe) */}
      {mode === 'oeil' && <g transform={`translate(${Math.min(675, X(xl) + 150)} ${YA})`}><path d="M-16,0 Q0,-14 16,0 Q0,14 -16,0 Z" fill="white" stroke="#0f172a" strokeWidth="1.6" /><circle r="6" fill="#0f172a" /><Txt x={0} y={30} s={14 * kf} c={K.gris}>œil</Txt></g>}
      {/* cotes */}
      {cotes && mode !== 'infini' && <g>
        <line x1={xL} y1={60} x2={X(xo)} y2={60} stroke={K.obj} strokeWidth="1.6" markerEnd="url(#l1fl)" />
        <Txt x={(xL + X(xo)) / 2} y={54} s={13.5 * kf} c={K.obj}><tspan textDecoration="overline">OA</tspan>{` = ${M.nbf(OA)} cm`}</Txt>
      </g>}
      <defs><marker id="l1fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={K.obj} /></marker></defs>
      {/* poignées */}
      {deplacer.includes('o') && <Poignee x={X(xo)} y={268} nom="o" valeur={xo} onDown={down} label="Position de l’objet sur le banc" />}
      {deplacer.includes('l') && <Poignee x={xL} y={268} nom="l" valeur={xl} onDown={down} label="Position de la lentille sur le banc" />}
      {deplacer.includes('s') && ecran && mode === 'ecran' && <Poignee x={X(xs)} y={268} nom="s" valeur={xs} onDown={down} label="Position de l’écran sur le banc" />}
      {pulse && <circle cx={pulse === 'l' ? xL : X(pulse === 's' ? xs : xo)} cy={268} r="16" fill="none" stroke={K.obj} strokeWidth="2.5" className="l1-pulse" />}
      <text x="12" y={18 * kf} fontSize={13 * kf} fill={K.gris}>{etroit ? 'hauteurs agrandies' : 'schéma : hauteurs agrandies (échelle verticale ≠ horizontale)'}</text>
    </svg>);
}

// ───────────── Écran vu de face (ce que l'on observe) ─────────────
// diam : diamètre de la tache de flou (cm) ; g : grandissement ; titre : légende
export function EcranVu({ g = -1, diam = 0, titre = 'sur l’écran', vide = false }) {
  const S = 16, h = Math.max(-4.5, Math.min(4.5, g * M.AB)), k = h / M.AB;          // ×16 px/cm, image bornée à ± 4,5 cm
  const sd = Math.min(18, (diam * S) / 2.4);
  const tache = diam > 2.5 || vide;
  const id = `l1b${Math.round(sd * 10)}`;
  return (
    <svg viewBox="0 0 190 210" style={{ width: '100%', maxWidth: 200, display: 'block', margin: '0 auto' }} role="img" aria-label={vide ? 'Rien sur l’écran : seulement une tache faiblement éclairée.' : tache ? 'Sur l’écran : une large tache floue.' : `Sur l’écran : l’image de la flèche, ${g < 0 ? 'renversée' : 'droite'}, ${Math.abs(g) > 1 ? 'agrandie' : 'rétrécie'}, ${diam <= M.LAT ? 'nette' : 'floue'}.`}>
      <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={sd} /></filter></defs>
      <rect x="5" y="5" width="180" height="180" rx="8" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" />
      <g transform="translate(95 95)">
        {tache ? <circle r="58" fill="#fde68a" opacity={vide ? 0.25 : 0.55} filter={`url(#${id})`} />
          : <g filter={sd > 0.3 ? `url(#${id})` : undefined} transform={`scale(${k})`}>
            {/* flèche asymétrique (fanion à droite) : on voit si l'image est renversée */}
            <line x1="0" y1={S * 1} x2="0" y2={-S * 1} stroke={K.img} strokeWidth={4 / Math.max(0.3, Math.abs(k))} />
            <path d={`M${-S * 0.45},${-S * 0.5} L0,${-S * 1.05} L${S * 0.45},${-S * 0.5}`} fill="none" stroke={K.img} strokeWidth={4 / Math.max(0.3, Math.abs(k))} />
            <path d={`M0,${-S * 0.2} L${S * 0.7},${S * 0.05} L0,${S * 0.3} Z`} fill={K.img} />
          </g>}
      </g>
      <text x="95" y="204" textAnchor="middle" fontSize="14" fontWeight="700" fill={K.gris}>{titre}</text>
    </svg>);
}
// l'objet vu de face (référence pour comparer)
export const ObjetVu = () => <EcranVu g={1} diam={0} titre="l’objet (vu de face)" />;

// ───────────── Cartes « À retenir » ─────────────
const Carte = ({ children, label, h = 200 }) => <svg viewBox={`0 0 300 ${h}`} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: 'white', borderRadius: 8 }} role="img" aria-label={label}>{children}</svg>;
export function CarteRayons() {
  const ya = 100, xo = 40, xl = 140, f = 50, h = 34;
  const xi = xl + (f * (xl - xo)) / (xl - xo - f), hi = -h * (xi - xl) / (xl - xo);
  return <Carte label="Trois rayons particuliers issus de B : parallèle à l’axe puis par F′ ; par O sans déviation ; par F puis parallèle à l’axe. Ils se croisent en B′." h={196}>
    <line x1="10" y1={ya} x2="292" y2={ya} stroke={K.axe} strokeDasharray="6 4" />
    <path d={`M${xl},${ya - 62} Q${xl + 9},${ya} ${xl},${ya + 62} Q${xl - 9},${ya} ${xl},${ya - 62} Z`} fill="#bae6fd" stroke={K.lent} strokeWidth="1.8" />
    <line x1={xo} y1={ya} x2={xo} y2={ya - h} stroke={K.obj} strokeWidth="3" /><text x={xo - 6} y={ya - h - 4} fontSize="14" fontWeight="700" fill={K.obj} textAnchor="end">B</text>
    <line x1={xo} y1={ya - h} x2={xl} y2={ya - h} stroke={K.r[0]} strokeWidth="2" /><line x1={xl} y1={ya - h} x2={xi + 20} y2={ya - h + (h * (xi + 20 - xl)) / f} stroke={K.r[0]} strokeWidth="2" />
    <line x1={xo} y1={ya - h} x2={xi + 20} y2={ya - h + (h * (xi + 20 - xo)) / (xl - xo)} stroke={K.r[1]} strokeWidth="2" />
    <line x1={xo} y1={ya - h} x2={xl} y2={ya - h + (h * (xl - xo)) / (xl - f - xo)} stroke={K.r[2]} strokeWidth="2" /><line x1={xl} y1={ya - h + (h * (xl - xo)) / (xl - f - xo)} x2={xi + 20} y2={ya - h + (h * (xl - xo)) / (xl - f - xo)} stroke={K.r[2]} strokeWidth="2" />
    <line x1={xi} y1={ya} x2={xi} y2={ya - hi} stroke={K.img} strokeWidth="3" /><text x={xi + 6} y={ya - hi + 14} fontSize="14" fontWeight="700" fill={K.img}>B′</text>
    {[xl - f, xl + f].map((x, i) => <g key={i}><circle cx={x} cy={ya} r="3.5" fill={K.lent} /><text x={x} y={ya + 18} fontSize="13.5" fontWeight="700" fill={K.lent} textAnchor="middle">{i ? 'F′' : 'F'}</text></g>)}
    <text x={xl + 6} y={ya + 18} fontSize="13.5" fontWeight="700" fill={K.lent}>O</text>
    <text x="150" y="186" fontSize="13" fill={K.gris} textAnchor="middle">trois rayons issus de B se croisent en B′</text>
  </Carte>;
}
const bar = t => <mi mathvariant="normal" style={{ textDecoration: "overline" }}>{t}</mi>;   // distance algébrique : barre au-dessus
const FP = <mi mathvariant="normal">f′</mi>;
export const F_CONJ = <Formule><mfrac><mn>1</mn>{bar('OA′')}</mfrac><mo>−</mo><mfrac><mn>1</mn>{bar('OA')}</mfrac><mo>=</mo><mfrac><mn>1</mn>{FP}</mfrac></Formule>;
export const F_GAMMA = <Formule><mi>γ</mi><mo>=</mo><mfrac>{bar('A′B′')}{bar('AB')}</mfrac><mo>=</mo><mfrac>{bar('OA′')}{bar('OA')}</mfrac></Formule>;
export const F_BESSEL = <Formule>{FP}<mo>=</mo><mfrac><mrow><msup><mi>D</mi><mn>2</mn></msup><mo>−</mo><msup><mi>d</mi><mn>2</mn></msup></mrow><mrow><mn>4</mn><mi>D</mi></mrow></mfrac></Formule>;
export const F_TYPEA = <Formule><mi>u</mi><mo>(</mo>{FP}<mo>)</mo><mo>=</mo><mfrac><msub><mi>s</mi><mi>exp</mi></msub><msqrt><mi>N</mi></msqrt></mfrac></Formule>;
export function CarteSignes() {
  return <Carte label="Axe orienté dans le sens de la lumière, origine O : OA est négatif (objet avant la lentille), OA′ positif pour une image réelle." h={120}>
    <line x1="10" y1="70" x2="290" y2="70" stroke={K.axe} strokeWidth="1.5" /><path d="M282,64 L292,70 L282,76" fill="none" stroke={K.axe} strokeWidth="2" />
    <path d="M150,24 Q158,70 150,116 Q142,70 150,24 Z" fill="#bae6fd" stroke={K.lent} strokeWidth="1.6" />
    <line x1="50" y1="70" x2="50" y2="40" stroke={K.obj} strokeWidth="3" /><line x1="240" y1="70" x2="240" y2="96" stroke={K.img} strokeWidth="3" />
    <text x="100" y="58" fontSize="14" fontWeight="700" fill={K.obj} textAnchor="middle"><tspan textDecoration="overline">OA</tspan> &lt; 0</text>
    <text x="196" y="58" fontSize="14" fontWeight="700" fill={K.img} textAnchor="middle"><tspan textDecoration="overline">OA′</tspan> &gt; 0</text>
    <text x="150" y="16" fontSize="13" fill={K.gris} textAnchor="middle">sens de la lumière →</text>
  </Carte>;
}
export function CarteAutocol() {
  const ya = 70;
  return <Carte label="Autocollimation : objet au foyer F, les rayons sortent parallèles, le miroir les renvoie, ils reconvergent dans le plan de l’objet." h={150}>
    <line x1="10" y1={ya} x2="290" y2={ya} stroke={K.axe} strokeDasharray="6 4" />
    <line x1="40" y1={ya} x2="40" y2={ya - 22} stroke={K.obj} strokeWidth="3" /><text x="40" y={ya + 20} fontSize="13.5" fontWeight="700" fill={K.obj} textAnchor="middle">A = F</text>
    <path d="M150,24 Q158,70 150,116 Q142,70 150,24 Z" fill="#bae6fd" stroke={K.lent} strokeWidth="1.6" />
    <rect x="252" y="22" width="6" height="96" fill="#cbd5e1" stroke="#475569" />
    {[-30, 30].map((h, i) => <g key={i}><line x1="40" y1={ya} x2="150" y2={ya + h} stroke={K.r[i]} strokeWidth="2" /><line x1="150" y1={ya + h} x2="252" y2={ya + h} stroke={K.r[i]} strokeWidth="2" /></g>)}
    <text x="201" y={ya - 8} fontSize="12.5" fill={K.gris} textAnchor="middle">parallèles</text>
    <text x="150" y="140" fontSize="13" fill={K.gris} textAnchor="middle">distance objet-lentille = f′</text>
  </Carte>;
}
export function CarteBessel() {
  return <Carte label="Méthode de Bessel : objet et écran à distance D fixe, deux positions de la lentille donnent une image nette, séparées de d." h={120}>
    <line x1="20" y1="60" x2="280" y2="60" stroke={K.axe} strokeDasharray="6 4" />
    <line x1="30" y1="60" x2="30" y2="38" stroke={K.obj} strokeWidth="3" />
    <rect x="266" y="20" width="6" height="80" fill="#e2e8f0" stroke="#64748b" />
    {[100, 196].map((x, i) => <path key={i} d={`M${x},26 Q${x + 7},60 ${x},94 Q${x - 7},60 ${x},26 Z`} fill="#bae6fd" stroke={K.lent} strokeWidth="1.5" opacity={i ? 1 : 0.6} />)}
    <line x1="30" y1="110" x2="268" y2="110" stroke={K.txt} strokeWidth="1.3" /><text x="150" y="106" fontSize="14" fontWeight="700" textAnchor="middle">D</text>
    <line x1="100" y1="14" x2="196" y2="14" stroke={K.obj} strokeWidth="1.5" /><text x="148" y="11" fontSize="14" fontWeight="700" fill={K.obj} textAnchor="middle">d</text>
  </Carte>;
}
export function CarteLoupe() {
  const ya = 90, xl = 160, f = 70, xo = 120, h = 22;
  const OA = xo - xl, OAp = (OA * f) / (OA + f), hi = h * OAp / OA, xi = xl + OAp;
  return <Carte label="Image virtuelle : l’objet est entre F et la lentille ; les rayons sortent divergents, leurs prolongements se croisent en B′, droite et agrandie." h={180}>
    <line x1="6" y1={ya} x2="294" y2={ya} stroke={K.axe} strokeDasharray="6 4" />
    <path d={`M${xl},30 Q${xl + 9},${ya} ${xl},150 Q${xl - 9},${ya} ${xl},30 Z`} fill="#bae6fd" stroke={K.lent} strokeWidth="1.6" />
    <line x1={xo} y1={ya} x2={xo} y2={ya - h} stroke={K.obj} strokeWidth="3" />
    <line x1={xi} y1={ya} x2={xi} y2={ya - hi} stroke={K.img} strokeWidth="3" strokeDasharray="5 4" /><text x={xi - 4} y={ya - hi - 5} fontSize="14" fontWeight="700" fill={K.img} textAnchor="middle">B′</text>
    <line x1={xo} y1={ya - h} x2={xl} y2={ya - h} stroke={K.r[0]} strokeWidth="2" /><line x1={xl} y1={ya - h} x2={290} y2={ya - h + (h / f) * (290 - xl)} stroke={K.r[0]} strokeWidth="2" />
    <line x1={xl} y1={ya - h} x2={xi} y2={ya - hi} stroke={K.r[0]} strokeWidth="1.5" strokeDasharray="4 4" />
    <line x1={xo} y1={ya - h} x2={290} y2={ya - h + (h * (290 - xo)) / (xl - xo)} stroke={K.r[1]} strokeWidth="2" /><line x1={xi} y1={ya - hi} x2={xo} y2={ya - h} stroke={K.r[1]} strokeWidth="1.5" strokeDasharray="4 4" />
    {[xl - f, xl + f].map((x, i) => <g key={i}><circle cx={x} cy={ya} r="3.5" fill={K.lent} /><text x={x} y={ya + 18} fontSize="13.5" fontWeight="700" fill={K.lent} textAnchor="middle">{i ? 'F′' : 'F'}</text></g>)}
    <text x="150" y="172" fontSize="13" fill={K.gris} textAnchor="middle">objet entre F et O : image virtuelle, droite</text>
  </Carte>;
}
