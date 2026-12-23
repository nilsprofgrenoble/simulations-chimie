// La scène « comme on la verrait » depuis le référentiel choisi : la caméra est fixe par rapport à lui,
// tout le reste (décor, véhicules) défile. Synchronisée avec la chronophotographie.

const L = 520, H = 170;
const LARGEUR = { wagon: 2.2, avion: 120, deux: 20, freinage: 4 };   // largeur des véhicules (m)

export default function VueReelle({ S, fid, t }) {
  if (!LARGEUR[S.id]) return null;
  const F = S.frames.find(f => f.id === fid), O = F.O(t), l = LARGEUR[S.id];
  const mobile = S.frames.find(f => f.id === 'mobile');
  // même échelle pour tous les points de vue : celle qui contient tout le mouvement vu depuis le sol
  const dates = Array.from({ length: 25 }, (_, i) => S.T * i / 24);
  const xs = g => dates.flatMap(d => [...S.objets.map(o => o.pos(d).x - g.O(d).x), ...(mobile ? [mobile.O(d).x - g.O(d).x] : [])]);
  const etendue = a => [Math.min(...a) - l * 0.7, Math.max(...a) + l * 0.7];
  const [s0, s1] = etendue(xs(S.frames[0])), [a0, a1] = etendue(xs(F));
  const larg = Math.max(s1 - s0, a1 - a0), x0 = (a0 + a1) / 2 - larg / 2, ech = L / larg;
  const X = x => (x - O.x - x0) * ech;                       // x : position dans le repère du sol
  const haut = S.id === 'avion' ? 560 : S.id === 'wagon' ? 1.9 : 1;
  const oy = dates.map(d => F.O(d).y), bas = Math.max(...oy);
  const solY = H - 26, Y = y => (S.id === 'avion' ? solY - (y - O.y + bas) * (solY - 22) / haut : solY - y * (S.id === 'wagon' ? 62 : 1));
  const pas = larg / 5, premier = Math.floor((x0 + O.x) / pas) - 1;
  const decor = Array.from({ length: 9 }, (_, i) => (premier + i) * pas);
  const roues = (xa, xb, y) => [xa, xb].map(x => <circle key={x} cx={x} cy={y} r="6" fill="#1e293b" />);
  const vehicule = (cx, y, col, w, label) => (
    <g key={label}>
      <rect x={cx - w / 2} y={y - 24} width={w} height="18" rx="5" fill={col} />
      <rect x={cx - w / 5} y={y - 34} width={w / 2.2} height="12" rx="4" fill={col} opacity="0.75" />
      {roues(cx - w / 3, cx + w / 3, y - 5)}
      <text x={cx} y={y - 11} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{label}</text>
    </g>);
  return (
    <svg className="sans-zoom" viewBox={`0 0 ${L} ${H}`} width="100%" role="img" aria-label={`Vue animée de la scène depuis ${F.nom}`} style={{ display: 'block', background: '#e0f2fe', borderRadius: 8, marginBottom: 6 }}>
      <rect x="0" y={Y(0)} width={L} height={Math.max(0, H - Y(0))} fill="#a3a380" />
      {decor.map(x => (
        <g key={Math.round(x / pas)} transform={`translate(${X(x)} ${Y(0)})`}>
          <rect x="-3" y="-18" width="6" height="18" fill="#7c5c3b" /><circle cy="-27" r="13" fill="#4d7c5a" />
        </g>))}
      {S.id === 'wagon' && (() => { const c = X(mobile.O(t).x), w = l * ech; return (<g>
        <rect x={c - w / 2} y={Y(1.65)} width={w} height={Y(0) - Y(1.65) - 8} rx="8" fill="#fff" fillOpacity="0.55" stroke="#4338ca" strokeWidth="3" />
        {roues(c - w / 3, c + w / 3, Y(0) - 5)}
      </g>); })()}
      {S.id === 'freinage' && vehicule(X(mobile.O(t).x), Y(0), '#4338ca', l * ech, 'train')}
      {S.id === 'deux' && S.objets.map(o => vehicule(X(o.pos(t).x), Y(0) + (o.voie ? 18 : -2), o.col, l * ech, o.court))}
      {S.id === 'avion' && (() => { const c = X(mobile.O(t).x), y = Y(500); return (
        <path transform={`translate(${c} ${y})`} d="M28 0 Q24 -6 14 -6 L2 -6 L-10 -20 L-17 -20 L-10 -6 L-22 -6 L-28 -14 L-32 -14 L-28 0 L-32 4 L-10 4 L-18 14 L-10 14 L4 4 L14 4 Q24 4 28 0 Z" fill="#7c3aed" />); })()}
      {S.objets.filter(o => o.id === 'bille' || o.id === 'colis').map(o => {
        const p = o.pos(t), y = S.id === 'wagon' ? Y(p.y) - 8 : S.id === 'freinage' ? Y(0) - 30 : Y(p.y) + 6;
        return o.id === 'colis'
          ? <rect key={o.id} x={X(p.x) - 7} y={y - 7} width="14" height="14" rx="2" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
          : <circle key={o.id} cx={X(p.x)} cy={y} r="7" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />;
      })}
      <text x={L - 8} y="18" textAnchor="end" fontSize="16" fontWeight="800" fill="#1e3a8a">Caméra fixée à : {F.nom}</text>
    </svg>
  );
}
