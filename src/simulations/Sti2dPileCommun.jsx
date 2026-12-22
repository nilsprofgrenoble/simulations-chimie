/* eslint-disable react-refresh/only-export-components */
// Dessins communs aux simulations de piles et d'accumulateurs de STI2D (477, puis la pile à combustible et l'accumulateur). Rien ici n'est propre à une simulation.
// Tous les composants sont des morceaux de SVG, à placer dans un <svg> de 460 unités de large (textes de 15 au moins : lisibles à 390 px).
//   <FilElectrons pts={[[x, y]…]} ph={px} sens={1} vide={false}/> : fil et électrons qui avancent de ph unités, dans le sens des points (1) ou à l'envers (−1).
//        ph vient d'une durée × VITESSE ; le laisser constant arrête les électrons. vide : fil seul.
//   <Ion x y nom genre/> : ion en étiquette ; genre '+' (cation) ou '-' (anion) ; couleur facultative.
//   <FluxIons flux={[{ nom, genre, y, a, b, dec }]} ph t/> : ions qui vont de x = a à x = b en boucle ; ph constant = ils restent sur place (petite agitation avec t).
//   <Loupe cx cy r genre t red ox/> : ce qui se passe à la surface d'un métal, en boucle de DUREE_LOUPE secondes.
//        genre 'direct' (le métal red touche la solution d'ions ox), 'moins' (électrode − : un atome red cède ses électrons), 'plus' (électrode + : un ion ox les capte).
//        red et ox : objets { m: 'Zn', ion: 'Zn²⁺', z: 2 }, couleurs prises dans METAL et IONS (à compléter pour un nouvel élément).
//   <Plaque x y0 y1 metal largeur use depot/> : lame de métal ; use (0 à 1) la creuse, depot (0 à 1) la couvre du métal couleurDepot.
//   <Pole x y plus/> : pastille + ou − . <VoltmetrePile valeur borneV …/> : voltmètre, borne COM à gauche et borne V à droite.
//   <Bandeau eq/> (HTML) : l'équation encadrée, au-dessus de la scène. <Pas nom v set min max/> (HTML) : réglage par − et +.
//   <Equation eq fleche/> (HTML, pas SVG) : équation { g: [[k, espèce, état]…], d: […] } qui passe à la ligne entre deux termes.
import { Fragment, useId } from "react";
import { stylePetitBouton } from "../commun";

export const NB = '\u00a0', ENCRE = '#0f172a', GRIS = '#475569', VERT = '#15803d', ORANGE = '#c2410c', BLEU = '#0369a1', ROUGE = '#b91c1c', VIOLET = '#6d28d9';
export const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
export const VITESSE = 46;                                         // unités par seconde, pour les électrons et les ions (très ralenti)
export const METAL = { Zn: ['#dbe4ec', '#8b9bac'], Cu: ['#f0a878', '#b4562a'], Ag: ['#ffffff', '#b8c2cc'], Fe: ['#a8adb5', '#596069'], Al: ['#eef2f6', '#aab4be'], Mg: ['#e9e6dc', '#a39d8b'] };
export const IONS = { 'Zn²⁺': '#64748b', 'Cu²⁺': '#0284c7', 'Ag⁺': '#7c6f9c', 'Fe²⁺': '#4d8a4a', 'Al³⁺': '#7c8794', 'Mg²⁺': '#7a7466' };
export const SOLUTION = { 'Zn²⁺': ['#e2eef4', 0.9], 'Cu²⁺': ['#5bb8ea', 0.85], 'Ag⁺': ['#eceff5', 0.95], 'Fe²⁺': ['#cfe8c9', 0.9], 'Al³⁺': ['#e2eef4', 0.9] };
// Outils de dessin partagés : texte à contour blanc, flèche pleine, interpolation, point sur une ligne brisée
export const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
export const haut = etroit => (etroit ? 40 : 0);                          // téléphone : place du bouton « agrandir »
export const T = ({ x, y, s = 16, c = ENCRE, a = 'middle', w = 800, halo = true, children }) => <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} {...(halo ? lisible : {})}>{children}</text>;
export const Fleche = ({ x1, y1, x2, y2 = y1, c, ep = 4 }) => { const a = Math.atan2(y2 - y1, x2 - x1), k = 11; return <g><line x1={x1} y1={y1} x2={x2 - k * Math.cos(a)} y2={y2 - k * Math.sin(a)} stroke={c} strokeWidth={ep} strokeLinecap="round"/><path transform={`translate(${x2} ${y2}) rotate(${a * 180 / Math.PI})`} d="M0,0 l-13,-7 v14 Z" fill={c}/></g>; };
export const borner = v => Math.min(1, Math.max(0, v)), melange = (a, b, u) => a + (b - a) * u, reste = (a, b) => ((a % b) + b) % b;
// Point situé à la fraction u d'une ligne brisée
export function sur(pts, u) { const l = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), L = l.reduce((s, x) => s + x, 0); let q = borner(u) * L; for (let i = 0; i < l.length; i++) { if (q <= l[i] || i === l.length - 1) { const v = l[i] ? q / l[i] : 0; return [melange(pts[i][0], pts[i + 1][0], v), melange(pts[i][1], pts[i + 1][1], v)]; } q -= l[i]; } return pts[0]; }
const doux = v => { const x = borner(v); return x * x * (3 - 2 * x); };

export const Electron = ({ x, y, r = 7 }) => <g><circle cx={x} cy={y} r={r} fill={VERT} stroke="#fff" strokeWidth="1.5"/><line x1={x - r * 0.5} x2={x + r * 0.5} y1={y} y2={y} stroke="#fff" strokeWidth="2"/></g>;

export function FilElectrons({ pts, ph = 0, sens = 1, vide = false, esp = 32, couleur = '#334155', ep = 4.5, r = 6.5 }) {
  const seg = pts.slice(1).map((p, i) => ({ a: pts[i], b: p, l: Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) })), L = seg.reduce((s, x) => s + x.l, 0);
  const grains = [];
  if (!vide) for (let s = ((sens * ph) % esp + esp) % esp; s < L; s += esp) { let q = s; for (const { a, b, l } of seg) { if (q <= l) { grains.push([a[0] + (b[0] - a[0]) * q / l, a[1] + (b[1] - a[1]) * q / l]); break; } q -= l; } }
  return <g><polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke={couleur} strokeWidth={ep} strokeLinejoin="round" strokeLinecap="round"/>{grains.map(([x, y], i) => <Electron key={i} x={x} y={y} r={r}/>)}</g>;
}

const largeurIon = n => 14 + [...n].reduce((s, c) => s + (/[²³⁺⁻₂₃₄]/.test(c) ? 5.8 : 10.5), 0);
export function Ion({ x, y, nom, genre = '+', couleur, opacite = 1 }) {
  const l = largeurIon(nom), c = couleur || (genre === '+' ? IONS[nom] || '#64748b' : '#fff'), clair = genre !== '+';
  return <g opacity={opacite}><rect x={x - l / 2} y={y - 11.5} width={l} height="23" rx="11.5" fill={c} stroke={clair ? '#a16207' : '#fff'} strokeWidth={clair ? 2 : 1.5}/><text x={x} y={y + 5.5} textAnchor="middle" fontSize="15.5" fontWeight="800" fill={clair ? '#854d0e' : '#fff'}>{nom}</text></g>;
}
export function FluxIons({ flux, ph = 0, t = 0 }) {
  return <g>{flux.map(({ nom, genre, y, a, b, dec = 0, fixe }, i) => {
    const u = fixe ? 0.5 : ((ph / Math.abs(b - a) + dec) % 1 + 1) % 1, op = fixe ? 1 : borner(Math.min(u, 1 - u) * 9);
    return <Ion key={i} x={(fixe ? a : a + (b - a) * u) + 2.5 * Math.sin(t * 1.7 + i * 2.1)} y={y + 3 * Math.sin(t * 2.3 + i * 1.3)} nom={nom} genre={genre} opacite={op}/>;
  })}</g>;
}

export const Pole = ({ x, y, plus, r = 13 }) => <g><circle cx={x} cy={y} r={r} fill={plus ? ROUGE : ENCRE} stroke="#fff" strokeWidth="2"/><path d={`M${x - r * 0.52},${y} h${r * 1.04}${plus ? ` M${x},${y - r * 0.52} v${r * 1.04}` : ''}`} stroke="#fff" strokeWidth="3" strokeLinecap="round"/></g>;

export function Plaque({ x, y0, y1, metal, largeur = 24, use = 0, depot = 0, couleurDepot = 'Cu', niveau = y0 }) {
  const id = useId().replace(/:/g, ''), [clair, fonce] = METAL[metal], g = x - largeur / 2, d = x + largeur / 2, c = use * largeur * 0.32;
  const pas = (y1 - niveau) / 6, bord = (xb, s) => Array.from({ length: 6 }, (_, i) => `Q${xb + s * c * (i % 2 ? 1.5 : 0.9)},${niveau + pas * (i + 0.5)} ${xb + s * c * 0.6},${niveau + pas * (i + 1)}`);
  const contour = use > 0.02 ? `M${g},${y0} H${d} V${niveau} ${bord(d, -1).join(' ')} L${g + c * 0.6},${y1} ${Array.from({ length: 6 }, (_, i) => `Q${g + c * (i % 2 ? 0.9 : 1.5)},${y1 - pas * (i + 0.5)} ${i === 5 ? g : g + c * 0.6},${y1 - pas * (i + 1)}`).join(' ')} Z` : `M${g},${y0} H${d} V${y1} H${g} Z`;
  const grains = Array.from({ length: 26 }, (_, i) => { const h = (i * 0.618) % 1, cote = i % 2 ? 1 : -1; return [x + cote * (largeur / 2 + 1 + (i % 3)), niveau + 8 + h * (y1 - niveau - 12), 4 + (i * 7 % 4)]; });
  return <g>
    <defs><linearGradient id={id} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor={clair}/><stop offset="0.35" stopColor={clair}/><stop offset="1" stopColor={fonce}/></linearGradient></defs>
    <path d={contour} fill={`url(#${id})`} stroke="#334155" strokeWidth="1.8" strokeLinejoin="round"/>
    {depot > 0.02 && <g><rect x={g - 3 * depot} y={niveau + 4} width={largeur + 6 * depot} height={y1 - niveau - 2} rx="3" fill={METAL[couleurDepot][1]} opacity={0.9 * depot}/>{grains.map(([gx, gy, r], i) => <circle key={i} cx={gx} cy={gy} r={r * depot} fill={METAL[couleurDepot][i % 3 ? 1 : 0]} stroke={METAL[couleurDepot][1]} strokeWidth="0.8"/>)}</g>}
  </g>;
}

// Un atome ou un ion, en boule
export function Boule({ x, y, nom, c, r = 21, op = 1 }) {
  const sombre = Array.isArray(c), f = sombre ? c[0] : c;
  return <g opacity={op}><circle cx={x} cy={y} r={r} fill={f} stroke={sombre ? c[1] : '#fff'} strokeWidth="2.5"/><circle cx={x - r * 0.3} cy={y - r * 0.38} r={r * 0.26} fill="#fff" opacity="0.45"/><text x={x} y={y + 5.5} textAnchor="middle" fontSize="15" fontWeight="800" fill={sombre ? ENCRE : '#fff'}>{nom}</text></g>;
}
export const DUREE_LOUPE = 5.5;
// Le métal est à gauche, la solution à droite ; 'plus' est retourné (métal à droite). Rayon conseillé : 92 à 110.
export function Loupe({ cx, cy, r = 100, genre = 'direct', t = 0, red, ox }) {
  const id = useId().replace(/:/g, ''), u = (Math.max(0, t) % DUREE_LOUPE) / DUREE_LOUPE, s = genre === 'plus' ? -1 : 1, k = r / 100;
  const metal = genre === 'plus' ? ox : red, sol = genre === 'moins' ? red : ox, cM = METAL[metal.m], pas = 41;
  const atomes = []; for (let i = -3; i <= 3; i++) { atomes.push([-88, i * pas + 12]); atomes.push([-50, i * pas - 8]); }
  const A = [-12, 26], B = [-12, -30], X = x => s * x;             // A : atome qui part ; B : place où l'ion se fixe
  const vient = doux(u / 0.3), fait = u > 0.6, part = doux((u - 0.66) / 0.28), fond = u > 0.94 ? (1 - u) / 0.06 : 1;
  const nE = genre === 'plus' ? ox.z : red.z, e = [];
  if (u > 0.3 && u <= 0.6) for (let i = 0; i < nE; i++) {
    const v = doux((u - 0.33 - i * 0.05) / 0.2), dy = (i - (nE - 1) / 2) * 17;
    if (genre === 'direct') e.push([A[0] + 26 + 14 * Math.sin(Math.PI * v), A[1] + dy * 0.6 + (B[1] - A[1]) * v]);
    if (genre === 'moins') e.push([A[0] - 57 * doux(v * 1.6), A[1] + dy * (1 - v) - 150 * doux((v - 0.3) / 0.7)]);
    if (genre === 'plus') e.push([-69 + 57 * doux((v - 0.45) / 0.55), -120 + (B[1] + 120 + dy) * doux(v / 0.7)]);
  }
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <defs><clipPath id={id}><circle r={r - 3}/></clipPath></defs>
      <circle r={r} fill="#fff"/>
      <g clipPath={`url(#${id})`}><g transform={`scale(${k})`}>
        <rect x="-110" y="-110" width="220" height="220" fill={SOLUTION[sol.ion][0]}/>
        <rect x={s > 0 ? -110 : 31} y="-110" width="79" height="220" fill={cM[1]} opacity="0.35"/>
        {atomes.map(([x, y], i) => <Boule key={i} x={X(x)} y={y} nom={metal.m} c={cM}/>)}
        {genre !== 'plus' && (fait ? <Boule x={A[0] + 118 * part} y={A[1] + 34 * part} nom={red.ion} c={IONS[red.ion]} op={fond}/> : <Boule x={A[0]} y={A[1]} nom={red.m} c={cM} op={borner(u / 0.05)}/>)}
        {genre !== 'moins' && (fait ? <Boule x={X(B[0])} y={B[1]} nom={ox.m} c={METAL[ox.m]} op={fond}/> : <Boule x={X(B[0] + 112 * (1 - vient))} y={B[1] - 26 * (1 - vient)} nom={ox.ion} c={IONS[ox.ion]}/>)}
        {e.map(([x, y], i) => <Electron key={i} x={X(x)} y={y} r={9}/>)}
        {e.length > 0 && <text x={X(genre === 'direct' ? 68 : 20)} y={genre === 'direct' ? 4 : -72} textAnchor="middle" fontSize="19" fontWeight="800" fill={VERT} {...lisible}>{nE > 1 ? `${nE} e⁻` : 'e⁻'}</text>}
      </g></g>
      <circle r={r} fill="none" stroke="#334155" strokeWidth="5"/><circle r={r - 4} fill="none" stroke="#e2e8f0" strokeWidth="2"/>
    </g>);
}

// Voltmètre : affiche valeur (null : écran vide) ; la borne COM est à gauche, la borne V à droite. Les fils partent de VOLT.com et VOLT.v (repère local).
export const VOLT = { com: [40, 80], v: [122, 80] };
// unite et borne : pour en faire un ampèremètre (« mA »)
export function VoltmetrePile({ x = 0, y = 0, valeur, unite = 'V', borne = 'V' }) {
  const id = useId().replace(/:/g, '');
  return <g transform={`translate(${x} ${y})`}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#475569"/><stop offset="1" stopColor="#1e293b"/></linearGradient></defs>
    <rect width="162" height="98" rx="15" fill="#f59e0b" stroke="#b45309" strokeWidth="2"/><rect x="7" y="7" width="148" height="84" rx="10" fill={`url(#${id})`}/>
    <rect x="17" y="14" width="128" height="44" rx="6" fill="#0f172a"/><rect x="20" y="17" width="122" height="38" rx="4" fill="#cfe3d4"/>
    <text x={unite.length > 1 ? 106 : 119} y="46" textAnchor="end" fontSize="29" fontWeight="700" fontFamily="ui-monospace, Menlo, Consolas, monospace" letterSpacing="-1" fill="#14231a">{valeur === null || valeur === undefined ? '' : Number(valeur).toFixed(2).replace('.', ',').replace('-', '−')}</text><text x={unite.length > 1 ? 110 : 123} y="46" fontSize="17" fontWeight="800" fill="#14231a">{unite}</text>
    <circle cx={VOLT.com[0]} cy={VOLT.com[1] - 5} r="9" fill="#0b1120" stroke="#cbd5e1" strokeWidth="2.5"/><text x="54" y="81" fontSize="15" fontWeight="800" fill="#f8fafc">COM</text>
    <circle cx={VOLT.v[0]} cy={VOLT.v[1] - 5} r="9" fill="#b91c1c" stroke="#fecaca" strokeWidth="2.5"/><text x={borne.length > 1 ? 133 : 137} y="80" fontSize={borne.length > 1 ? 11 : 15} fontWeight="800" fill="#fecaca">{borne}</text>
  </g>;
}

// Équation en HTML : coefficients, états, électrons en vert ; taille 17 par défaut
const partie = ([k, e, s], etats) => <>{k > 1 && <strong>{k}{NB}</strong>}{e === 'e⁻' ? <strong style={{ color: VERT }}>e⁻</strong> : e}{etats && s && <span style={{ fontSize: '0.82em' }}>({s})</span>}</>;
export function Equation({ eq, fleche = '→', etats = true, taille = 17 }) {
  const cote = l => l.map((x, i) => <Fragment key={i}><span style={{ whiteSpace: 'nowrap' }}>{i > 0 && <>+{NB}</>}{partie(x, etats)}</span> </Fragment>);
  return <span style={{ fontSize: taille, fontWeight: 700, lineHeight: 1.6, color: ENCRE }}>{cote(eq.g)}<span style={{ whiteSpace: 'nowrap' }}>{fleche}</span> {cote(eq.d)}</span>;
}

// L'équation de la réaction, au-dessus de la scène dès qu'elle est trouvée
export const Bandeau = ({ eq, etats = true }) => <div data-equation="1" style={{ background: '#fff', border: `1.5px solid ${VERT}`, borderRadius: 12, textAlign: 'center', padding: '4px 8px' }}><Equation eq={eq} etats={etats}/></div>;
// Réglage par − et + (nombre d'électrons, multiplicateur)
export const Pas = ({ nom, v, set, min = 1, max = 6 }) => (
  <span role="group" aria-label={nom} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
    <button type="button" aria-label={`Diminuer : ${nom}`} disabled={v <= min} onClick={() => set(v - 1)} style={{ ...stylePetitBouton(false, BLEU), minWidth: 44, minHeight: 44, fontSize: 19, opacity: v <= min ? 0.4 : 1 }}>−</button>
    <strong aria-live="polite" style={{ minWidth: 30, textAlign: 'center', fontSize: 18 }}>{v}</strong>
    <button type="button" aria-label={`Augmenter : ${nom}`} disabled={v >= max} onClick={() => set(v + 1)} style={{ ...stylePetitBouton(false, BLEU), minWidth: 44, minHeight: 44, fontSize: 19, opacity: v >= max ? 0.4 : 1 }}>+</button>
  </span>);
