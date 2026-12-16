// Cartes « À retenir » de la simulation 334 (lois de Snell-Descartes, réfraction limite, réflexion totale, indice et angle limite) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";
import { angleLimite } from "./rflModele";

const NOIR = '#1e293b', ROUGE = '#c2410c', BLEU = '#1d4ed8', LASER = '#e11d48';
const RAD = Math.PI / 180;
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
// rayon avec pointe de flèche à l’arrivée ; dash pour un rayon faible ou absent
const fl = (x0, y0, x1, y1, col = LASER, o = {}) => {
  const a = Math.atan2(y1 - y0, x1 - x0), L = 9, W = 4.6, bx = x1 - L * Math.cos(a), by = y1 - L * Math.sin(a);
  return (<g opacity={o.op ?? 1}>
    <line x1={x0} y1={y0} x2={bx} y2={by} stroke={col} strokeWidth={o.w || 3} strokeDasharray={o.dash} strokeLinecap="round"/>
    <polygon points={`${x1},${y1} ${bx - W * Math.sin(a)},${by + W * Math.cos(a)} ${bx + W * Math.sin(a)},${by - W * Math.cos(a)}`} fill={col}/>
  </g>);
};
// interface horizontale en yI, milieu 1 en haut (teinte selon l’indice), normale en pointillés
const Interf = ({ x0 = 16, x1 = 284, xI = 150, yI = 118, yA = 22, yB = 216, n1 = 1, n2 = 1.5, noms = true }) => (
  <g>
    <rect x={x0} y={yA} width={x1 - x0} height={yI - yA} fill="#0ea5e9" opacity={0.05 + 0.2 * (n1 - 1) / 1.4}/><rect x={x0} y={yI} width={x1 - x0} height={yB - yI} fill="#0ea5e9" opacity={0.05 + 0.2 * (n2 - 1) / 1.4}/>
    <line x1={x0} x2={x1} y1={yI} y2={yI} stroke={K.gris} strokeWidth="2.4"/><line x1={xI} x2={xI} y1={yA} y2={yB} stroke={NOIR} strokeWidth="1.4" strokeDasharray="5 4"/>
    {noms && t(x0 + 6, yA + 15, 'milieu 1 : n', { a: 'start', size: 12.5, gras: true, fill: K.gris })}{noms && t(x0 + 6, yB - 6, 'milieu 2 : n′', { a: 'start', size: 12.5, gras: true, fill: K.gris })}
  </g>);
const arcA = (xI, yI, rad, a, haut, droite) => { const x1 = xI + (droite ? 1 : -1) * rad * Math.sin(a * RAD), y1 = haut ? yI - rad * Math.cos(a * RAD) : yI + rad * Math.cos(a * RAD); return `M${xI},${haut ? yI - rad : yI + rad} A${rad},${rad} 0 0 ${haut ? (droite ? 1 : 0) : (droite ? 0 : 1)} ${x1.toFixed(1)},${y1.toFixed(1)}`; };
const dir = (a, L) => [L * Math.sin(a * RAD), L * Math.cos(a * RAD)];

// Carte 1 : lois de Snell-Descartes
export function SvgSnellCarte() {
  const xI = 150, yI = 118, i = 45, r = 28, [a, b] = dir(i, 96), [c, d] = dir(r, 96);
  return cadre('Un rayon incident arrive en un point I de la surface de séparation de deux milieux d’indices n et n prime. Il donne un rayon réfléchi, tel que l’angle de réflexion i prime est égal à l’angle d’incidence i, et un rayon réfracté, tel que n sin i est égal à n prime sin r. Les angles se mesurent depuis la normale.', 252,
    <g>
      <Interf n1={1} n2={1.5}/>
      {fl(xI - a, yI - b, xI, yI)}{fl(xI, yI, xI + a, yI - b, LASER, { op: 0.6 })}{fl(xI, yI, xI + c, yI + d)}
      <path d={arcA(xI, yI, 44, i, true, false)} fill="none" stroke={NOIR} strokeWidth="1.8"/>{t(xI - 41, yI - 44, 'i', { gras: true, size: 14 })}
      <path d={arcA(xI, yI, 44, i, true, true)} fill="none" stroke={NOIR} strokeWidth="1.8"/>{t(xI + 42, yI - 44, 'i′', { gras: true, size: 14 })}
      <path d={arcA(xI, yI, 50, r, false, true)} fill="none" stroke={NOIR} strokeWidth="1.8"/>{t(xI + 33, yI + 62, 'r', { gras: true, size: 14 })}
      {t(150, 232, 'réflexion : i′ = i  ;  réfraction : n sin i = n′ sin r', { size: 12.5, gras: true })}
    </g>);
}
// Carte 2 : réfraction limite (n < n′)
export function SvgRefractionLimiteCarte() {
  const xI = 150, yI = 112, rl = 40, [c, d] = dir(rl, 100);
  return cadre('Si la lumière passe d’un milieu à un milieu plus réfringent, n inférieur à n prime, et arrive en incidence rasante, i égal 90 degrés, le rayon réfracté fait l’angle limite r lim avec la normale, tel que r lim est l’arc sinus de n sur n prime. C’est la valeur maximale de l’angle de réfraction.', 262,
    <g>
      <Interf n1={1} n2={1.6} yI={yI} yB={206}/>
      {fl(24, yI - 6, xI - 6, yI - 1.5)}{t(66, yI - 16, 'i = 90°', { size: 12.5, gras: true })}
      {fl(xI, yI, xI + c, yI + d)}
      <path d={`M${xI + 78},${yI} A78,78 0 0 1 ${(xI + 78 * Math.sin(rl * RAD)).toFixed(1)},${(yI + 78 * Math.cos(rl * RAD)).toFixed(1)}`} fill="none" stroke="#64748b" strokeWidth="6" opacity="0.35" strokeLinecap="round"/>
      <path d={arcA(xI, yI, 44, rl, false, true)} fill="none" stroke={NOIR} strokeWidth="1.8"/>{t(xI + 32, yI + 60, 'r lim', { gras: true, size: 12.5 })}
      {t(xI + 96, yI + 24, 'jamais atteint', { size: 11.5, fill: K.gris, a: 'middle' })}
      {t(150, 226, 'n < n′ :  r lim = arcsin(n / n′)', { size: 13, gras: true, fill: ROUGE })}
      {t(150, 246, 'r ne dépasse jamais r lim', { size: 12.5 })}
    </g>);
}
// Carte 3 : réflexion totale (n > n′), trois incidences
export function SvgReflexionTotaleCarte() {
  const col = (cx, titre, bas, mode) => {
    const yI = 104, x0 = cx - 46, x1 = cx + 46, i = mode === 'moins' ? 28 : mode === 'lim' ? 40 : 56, lim = 40, r = mode === 'moins' ? Math.asin(Math.sin(28 * RAD) / Math.sin(lim * RAD)) / RAD : 90, [a, b] = dir(i, 52);
    return (<g key={mode}>
      <rect x={x0} y="40" width="92" height={yI - 40} fill="#0ea5e9" opacity="0.22"/><rect x={x0} y={yI} width="92" height="62" fill="#0ea5e9" opacity="0.05"/>
      <line x1={x0} x2={x1} y1={yI} y2={yI} stroke={K.gris} strokeWidth="2"/><line x1={cx} x2={cx} y1="40" y2="166" stroke={NOIR} strokeWidth="1.1" strokeDasharray="4 3"/>
      {fl(cx - a, yI - b, cx, yI, LASER, { w: 2.6 })}
      {mode !== 'plus' ? <g>{fl(cx, yI, cx + a, yI - b, LASER, { op: 0.45, w: 2.2 })}{mode === 'moins' ? fl(cx, yI, cx + 50 * Math.sin(r * RAD), yI + 50 * Math.cos(r * RAD), LASER, { w: 2.6 }) : fl(cx, yI, cx + 44, yI + 1.5, LASER, { w: 2.6 })}</g> : fl(cx, yI, cx + a, yI - b, LASER, { w: 3.6 })}
      {t(cx, 30, titre, { size: 12.5, gras: true })}{t(cx, 184, bas, { size: 11.5, gras: true, fill: mode === 'plus' ? ROUGE : NOIR })}
    </g>);
  };
  return cadre('Pour un rayon qui passe d’un milieu à un milieu moins réfringent, n supérieur à n prime : sous l’angle limite il y a un rayon réfracté ; à l’angle limite le rayon réfracté longe la surface, r égal 90 degrés ; au-delà de l’angle limite il n’y a plus de rayon réfracté, toute la lumière est réfléchie : c’est la réflexion totale.', 280,
    <g>
      {col(58, 'i < i lim', 'réfracté', 'moins')}{col(150, 'i = i lim', 'r = 90°', 'lim')}{col(242, 'i > i lim', 'tout réfléchi', 'plus')}
      {t(150, 214, 'n > n′ :  i lim = arcsin(n′ / n)', { size: 13, gras: true, fill: ROUGE })}
      {t(150, 236, 'réflexion totale si n > n′ et i > i lim', { size: 12.5 })}
      {t(150, 258, 'sinon, un rayon réfracté existe toujours', { size: 12.5, fill: K.gris })}
    </g>);
}
// Carte 4 : plus l’indice est grand, plus l’angle limite est petit
export function SvgIndiceLimiteCarte() {
  const L = [['eau → air', 1.33], ['verre → air', 1.52], ['diamant → air', 2.42]];
  return cadre('Pour un même milieu extérieur, l’angle limite diminue quand l’indice du milieu d’où vient la lumière augmente : il est plus petit pour le diamant que pour le verre, et plus petit pour le verre que pour l’eau. Les prismes et les fibres exploitent la réflexion totale.', 232,
    <g>
      {t(150, 22, 'Angle limite vers l’air', { size: 14, gras: true })}
      {L.map(([nom, n], k) => { const lim = angleLimite(n, 1), w = 150 * lim / 50; return <g key={nom}>{t(18, 62 + k * 40, nom, { a: 'start', size: 12.5, gras: true })}<rect x="112" y={46 + k * 40} width={w} height="24" rx="5" fill={['#38bdf8', '#2563eb', '#1e3a8a'][k]}/>{t(112 + w + 6, 63 + k * 40, 'i lim', { a: 'start', size: 12, fill: K.gris })}</g>; })}
      <line x1="104" x2="104" y1="42" y2="164" stroke={NOIR} strokeWidth="1.6"/>
      {t(150, 186, 'n augmente : i lim diminue', { size: 13, gras: true, fill: ROUGE })}
      {t(150, 208, 'i lim = arcsin(n′ / n)', { size: 12.5 })}
    </g>);
}

// ---------- schémas neutres des exercices (480 de large) ----------
const Cad = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 480 ${h}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={titre}>{children}</svg>
  </div>);
const Rayon = ({ x0, y0, x1, y1, col = LASER, dash, op = 1, w = 3.4 }) => { const a = Math.atan2(y1 - y0, x1 - x0), L = 11, W = 5.5, bx = x1 - L * Math.cos(a), by = y1 - L * Math.sin(a); return (<g opacity={op}><line x1={x0} y1={y0} x2={bx} y2={by} stroke={col} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round"/><polygon points={`${x1},${y1} ${bx - W * Math.sin(a)},${by + W * Math.cos(a)} ${bx + W * Math.sin(a)},${by - W * Math.cos(a)}`} fill={col}/></g>); };
// 'snell' : un rayon traverse une interface ; 'limite' : rayon rasant (n < n′) ; 'totale' : rayon incident seul, du milieu 1 vers un milieu moins réfringent (n > n′) ; 'deux' : deux interfaces voisines sans valeurs
export function RflSchema({ type2: type = 'snell' }) {
  const fondInt = (yI, h, n1, n2) => (<g><rect x="20" y="16" width="440" height={yI - 16} fill="#0ea5e9" opacity={0.05 + 0.2 * (n1 - 1) / 1.4}/><rect x="20" y={yI} width="440" height={h - 16 - yI} fill="#0ea5e9" opacity={0.05 + 0.2 * (n2 - 1) / 1.4}/><line x1="20" x2="460" y1={yI} y2={yI} stroke="#475569" strokeWidth="2.6"/><line x1="240" x2="240" y1="16" y2={h - 16} stroke="#1e293b" strokeWidth="1.4" strokeDasharray="6 5"/></g>);
  if (type === 'limite') return (
    <Cad h={220} titre="Un rayon arrive presque parallèlement à la surface sur un milieu d’indice plus élevé ; le rayon réfracté s’écarte de la normale d’un angle maximal">
      {fondInt(110, 220, 1, 1.6)}
      <Rayon x0="40" y0="102" x1="232" y1="108.5"/><Rayon x0="240" y0="110" x1="322" y1="192"/>
      <text x="40" y="132" fontSize="14" fontWeight="800" fill="#334155">milieu 1 : n</text><text x="40" y="198" fontSize="14" fontWeight="800" fill="#334155">{'milieu 2 : n′ (n < n′)'}</text>
    </Cad>);
  if (type === 'totale') return (
    <Cad h={220} titre="Un rayon arrive sur la surface qui sépare un milieu d’indice élevé d’un milieu d’indice plus faible ; seul le rayon incident est dessiné">
      {fondInt(110, 220, 1.6, 1)}
      <Rayon x0="120" y0="30" x1="240" y1="110"/><line x1="240" y1="40" x2="240" y2="180" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4"/><text x="250" y="52" fontSize="13" fill="#64748b">normale</text>
      <text x="30" y="40" fontSize="14" fontWeight="800" fill="#334155">milieu 1 : n</text><text x="30" y="204" fontSize="14" fontWeight="800" fill="#334155">{'milieu 2 : n′ (n > n′)'}</text>
    </Cad>);
  if (type === 'deux') return (
    <Cad h={190} titre="Trois milieux transparents d’indices croissants, de gauche à droite, chacun au contact de l’air">
      {[['eau', 0.13], ['verre', 0.2], ['diamant', 0.3]].map(([nom, o], k) => <g key={nom}><rect x={30 + k * 150} y="30" width="130" height="86" fill="#0ea5e9" opacity={o}/><line x1={30 + k * 150} x2={160 + k * 150} y1="116" y2="116" stroke="#475569" strokeWidth="2.6"/><text x={95 + k * 150} y="76" textAnchor="middle" fontSize="15" fontWeight="800" fill="#334155">{nom}</text><text x={95 + k * 150} y="150" textAnchor="middle" fontSize="14" fill="#475569">air</text></g>)}
      <text x="240" y="178" textAnchor="middle" fontSize="13.5" fill="#475569">la lumière vient du milieu transparent et rencontre l’air</text>
    </Cad>);
  return (
    <Cad h={230} titre="Un rayon incident arrive en un point I de la surface qui sépare deux milieux transparents ; un rayon réfléchi et un rayon réfracté en partent">
      {fondInt(112, 230, 1, 1.5)}
      <Rayon x0="130" y0="26" x1="240" y1="112"/><Rayon x0="240" y0="112" x1="350" y1="26" op={0.6}/><Rayon x0="240" y0="112" x1="320" y1="206"/>
      <text x="32" y="38" fontSize="14" fontWeight="800" fill="#334155">milieu 1 : n</text><text x="32" y="214" fontSize="14" fontWeight="800" fill="#334155">milieu 2 : n′</text>
    </Cad>);
}
