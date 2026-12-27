import { circuit } from './selonModele';

// ====================================================
//  « SELON VOUS », série « courant » : dessins des circuits (petit schéma d'une réponse, situation, circuit animé). Textes et valeurs : selonCourant.js.
//  Le courant est montré dans son sens conventionnel : hors de la pile, du + vers le −.
// ====================================================
const ORANGE = '#c2410c', TXT = '#1e293b', FIL = '#475569', FOND = '#eff6ff';
const ampere = v => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(2).replace('.', ',')} A`;
const NOM = { lampe: 'Une pile reliée à une lampe.', deux: 'Une pile reliée à deux lampes identiques, l’une à la suite de l’autre.', resistance: 'Une pile, une lampe, puis une résistance réglable, en série.' };

const Texte = ({ x, y, a = 'middle', s = 16, c = TXT, fond = '#fff', children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c} stroke={fond} strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">{children}</text>;
// Lampe : symbole, halo et rayons selon l'éclat (0 à 1)
const Lampe = ({ x, y, r, e }) => <g data-eclat={e.toFixed(2)}>
  <circle cx={x} cy={y} r={r * 1.75} fill="#fde047" opacity={0.75 * e}/>
  {e > 0.02 && <path d={Array.from({ length: 8 }, (_, i) => { const u = Math.cos(i * Math.PI / 4 + 0.39), v = Math.sin(i * Math.PI / 4 + 0.39), p = r + 4, q = p + r * (0.15 + 0.75 * e); return `M${x + u * p} ${y + v * p}L${x + u * q} ${y + v * q}`; }).join('')} stroke="#ca8a04" strokeWidth="2.5" strokeLinecap="round"/>}
  <circle cx={x} cy={y} r={r} fill="#fff"/><circle cx={x} cy={y} r={r} fill="#fde047" fillOpacity={e} stroke={TXT} strokeWidth="2.5"/>
  <path d={[1, -1].map(s => `M${x - r * 0.707} ${y - s * r * 0.707}L${x + r * 0.707} ${y + s * r * 0.707}`).join('')} stroke={TXT} strokeWidth="2.5"/></g>;
// Résistance réglable : rectangle traversé par une flèche
const Resistance = ({ x, y, k = 1 }) => <g><rect x={x - 24 * k} y={y - 10 * k} width={48 * k} height={20 * k} fill="#fff" stroke={TXT} strokeWidth="2.5"/>
  <path d={`M${x - 18 * k} ${y + 20 * k}L${x + 16 * k} ${y - 18 * k}`} stroke={TXT} strokeWidth="2"/><path d={`M${x + 21 * k} ${y - 24 * k}l${-12 * k} ${5 * k}l${7 * k} ${6 * k}z`} fill={TXT}/></g>;
// Pile : grande plaque = borne +, à gauche
const Pile = ({ x, y, k = 1, s = 16, fond }) => <g><rect x={x - 6 * k} y={y - 3} width={12 * k} height="6" fill={fond}/><path d={`M${x - 6 * k} ${y - 16 * k}v${32 * k}`} stroke={TXT} strokeWidth="2.5"/><path d={`M${x + 6 * k} ${y - 8 * k}v${16 * k}`} stroke={TXT} strokeWidth={5 * k}/>
  <Texte x={x - 18 * k} y={y - 7 * k} s={s} fond={fond}>+</Texte><Texte x={x + 20 * k} y={y - 7 * k} s={s} fond={fond}>−</Texte></g>;
// Flèche de courant : l'épaisseur montre l'intensité
const Courant = ({ x, y, dx, dy, i }) => {
  const n = Math.hypot(dx, dy), u = dx / n, w = dy / n, e = Math.abs(i) > 0.15 ? 6 : 2.5, t = Math.abs(i) > 0.15 ? 14 : 10, X = x + dx, Y = y + dy, bx = X - u * t, by = Y - w * t, m = t * 0.62;
  return <><path d={`M${x} ${y}L${bx} ${by}`} stroke={ORANGE} strokeWidth={e}/><path d={`M${X} ${Y}L${bx - w * m} ${by + u * m}L${bx + w * m} ${by - u * m}z`} fill={ORANGE}/></>;
};
const places = (montage, b) => (montage === 'lampe' ? [b.x + b.l / 2] : [b.x + b.l * 0.26, b.x + b.l * 0.74]);

/** Petit schéma d'une réponse possible. */
export function SchemaCourant({ a, o }) {
  const b = { x: 30, y: 36, l: 180, h: o.fils ? 94 : 68 }, [p, q] = places(a.montage, b), xs = a.montage === 'deux' ? [p, q] : [p], d = b.x + b.l;
  return <svg viewBox={`0 0 240 ${b.h + 56}`} aria-hidden="true" style={{ width: '100%', display: 'block' }}>
    <rect x={b.x} y={b.y} width={b.l} height={b.h} fill="none" stroke={FIL} strokeWidth="2.5"/>
    {a.montage === 'lampe' && <><Courant x={42} y={b.y} dx={46} dy={0} i={o.a1}/>{o.a2 > 0 ? <Courant x={152} y={b.y} dx={46} dy={0} i={o.a2}/> : <Courant x={198} y={b.y} dx={-46} dy={0} i={o.a2}/>}</>}
    {o.fils && <><Courant x={b.x} y={112} dx={0} dy={-46} i={o.a1}/><Courant x={d} y={66} dx={0} dy={46} i={o.a2}/>
      <Texte x={b.x + 11} y={99} a="start" s={13.5} c={ORANGE}>{o.fils[0]}</Texte><Texte x={d - 11} y={99} a="end" s={13.5} c={ORANGE}>{o.fils[1]}</Texte></>}
    {xs.map((x, i) => <g key={i}><Lampe x={x} y={b.y} r={13} e={o.l[i]}/>{o.mots && <Texte x={x} y={b.y + 34} s={13.5}>{o.mots[i]}</Texte>}</g>)}
    {a.montage === 'resistance' && <Resistance x={q} y={b.y} k={0.8}/>}
    <Pile x={120} y={b.y + b.h} k={0.75} s={15} fond="#fff"/>
  </svg>;
}

/** La situation de départ, sans aucune indication sur le courant. */
export function SituationCourant({ a }) {
  const b = { x: 60, y: 44, l: 360, h: 88 }, [p, q] = places(a.montage, b);
  return <svg viewBox="0 0 480 160" role="img" aria-label={NOM[a.montage]} style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', borderRadius: 12, background: FOND }}>
    <rect x={b.x} y={b.y} width={b.l} height={b.h} fill="none" stroke={FIL} strokeWidth="3"/>
    <Lampe x={p} y={b.y} r={18} e={a.montage === 'lampe' ? 1 : 0}/>
    {a.montage === 'deux' && <><Lampe x={q} y={b.y} r={18} e={0}/><Texte x={p} y={92} fond={FOND}>lampe 1</Texte><Texte x={q} y={92} fond={FOND}>lampe 2</Texte></>}
    {a.montage === 'resistance' && <><Resistance x={q} y={b.y}/><Texte x={p} y={92} fond={FOND}>lampe</Texte><Texte x={q} y={92} fond={FOND}>résistance</Texte></>}
    <Pile x={240} y={b.y + b.h} fond={FOND}/>
  </svg>;
}

// Chevrons répartis le long d'un chemin (liste de points) ; phase : distance déjà parcourue
const PAS = 34;
function Chevrons({ pts, phase, sens }) {
  const res = []; let reste = ((phase % PAS) + PAS) % PAS;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i - 1], [X, Y] = pts[i], n = Math.hypot(X - x, Y - y), u = (X - x) / n, v = (Y - y) / n;
    let s = reste;
    for (; s < n; s += PAS) { const c = [x + u * s, y + v * s], U = u * sens, V = v * sens; res.push(`M${c[0] - U * 5 - V * 6} ${c[1] - V * 5 + U * 6}L${c[0] + U * 5} ${c[1] + V * 5}L${c[0] - U * 5 + V * 6} ${c[1] - V * 5 - U * 6}`); }
    reste = s - n;
  }
  return <path d={res.join('')} fill="none" stroke={ORANGE} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"/>;
}
const Amperemetre = ({ x, y, i, cote }) => <g data-amperemetre={i.toFixed(2)}><circle cx={x} cy={y} r="19" fill="#fff" stroke={TXT} strokeWidth="2.5"/><text x={x} y={y + 7} textAnchor="middle" fontSize="20" fontWeight="700" fill={TXT}>A</text>
  <rect x={cote > 0 ? x + 25 : x - 99} y={y - 15} width="74" height="30" rx="6" fill={TXT}/><text x={cote > 0 ? x + 62 : x - 62} y={y + 6.5} textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff">{ampere(i)}</text></g>;

/** Le circuit à la date t. Les chevrons avancent d'autant plus vite que l'intensité est grande. */
export function PisteCourant({ a, o, t, nom }) {
  const e = circuit(a, o, t), b = { x: 60, y: 48, l: 360, h: 118 }, [p, q] = places(a.montage, b), d = b.x + b.l, bas = b.y + b.h, my = b.y + b.h / 2 + 6;
  const coupe = a.coupe === 2 ? q : p, k = 300, deux = a.montage === 'deux' && e.apres;
  const mots = { deux: ['une seule lampe', 'deux lampes'], resistance: ['petite résistance', 'grande résistance'] }[a.montage];
  const desc = `${nom} : ${ampere(e.a1)} avant, ${ampere(e.a2)} après. ${e.l.map((v, i) => `Lampe ${i + 1} : ${v > 0.9 ? 'brille fort' : v > 0.3 ? 'brille moins fort' : 'brille faiblement'}.`).join(' ')}`;
  return <svg viewBox="0 0 480 196" role="img" aria-label={desc} style={{ width: '100%', display: 'block', borderRadius: 10, background: FOND }}>
    <rect x={b.x} y={b.y} width={b.l} height={b.h} fill="none" stroke="#94a3b8" strokeWidth="3"/>
    <Chevrons pts={[[230, bas], [b.x, bas], [b.x, b.y], [coupe, b.y]]} phase={e.d1 * k} sens={e.a1 < 0 ? -1 : 1}/>
    <Chevrons pts={[[coupe, b.y], [d, b.y], [d, bas], [250, bas]]} phase={e.d2 * k} sens={e.a2 < 0 ? -1 : 1}/>
    <Lampe x={p} y={b.y} r={18} e={e.l[0]}/>{deux && <Lampe x={q} y={b.y} r={18} e={e.l[1]}/>}{a.montage === 'resistance' && <Resistance x={q} y={b.y}/>}
    <Amperemetre x={b.x} y={my} i={e.a1} cote={1}/><Amperemetre x={d} y={my} i={e.a2} cote={-1}/>
    {mots && <Texte x={240} y={my + 6} fond={FOND}>{mots[e.apres ? 1 : 0]}</Texte>}
    <Pile x={240} y={bas} fond={FOND}/>
  </svg>;
}

export const LegendeCourant = () => <span><b style={{ color: ORANGE }}>➤</b> courant : plus il défile vite, plus l’intensité est grande</span>;
