import * as M from "./ajoutsDosesModele";

// Scènes SVG de la simulation « Ajouts dosés avec une électrode spécifique ». Palette : bleu = fluorure libre / donnée, orange = grandeur à repérer,
// vert = valeur juste, rouge = piège, gris = texte secondaire. Textes ≥ 13 px dans un viewBox de 480.
const BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', GRIS = '#475569', NB = M.NB, nb = M.nbf;
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };

// positions fixes des ions dans le bécher (x 170–310, y de 215 à 285), pour que la scène ne « saute » pas d’un réglage à l’autre
const POS = [[182, 262], [214, 247], [246, 268], [278, 252], [300, 270], [196, 232], [230, 226], [262, 238], [292, 228], [178, 280], [208, 276], [240, 284], [272, 280], [304, 244], [222, 258], [256, 256], [188, 250], [286, 266], [312, 280], [236, 238]];

// ---------- le bécher, l’électrode, le millivoltmètre ----------
export function SceneBecher({ Vet = 0, E = null, ratio = 0.3, f = 0, g = 0, cleAjout = 0, montrePipette = true, montreIons = true, titre }) {
  const niveau = 214 - 26 * Math.min(1, Vet / 1.5);
  const n = Math.max(3, Math.min(POS.length, Math.round(4 + 14 * Math.min(1, ratio))));
  const nPiege = f > 0 ? Math.min(6, Math.round(n * f / (1 - f) * 0.8)) : 0;
  const nInvis = g > 0 ? Math.min(6, Math.round(n * g / (1 - g) * 0.8)) : 0;
  const aff = E === null || !Number.isFinite(E) ? '— —' : nb(E, 1);
  return (
    <svg viewBox="0 0 480 330" width="100%" role="img" style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}
      aria-label={`Bécher contenant l’échantillon et le tampon, électrode spécifique plongée dedans, millivoltmètre ; volume d’étalon ajouté ${nb(Vet, 2)} mL${E !== null && Number.isFinite(E) ? `, potentiel ${nb(E, 1)} mV` : ''}.`}>
      <style>{`
        .ad-goutte { animation: adGoutte 0.9s ease-in forwards; }
        @keyframes adGoutte { 0% { transform: translateY(0); opacity: 1; } 85% { opacity: 1; } 100% { transform: translateY(${Math.max(40, niveau - 78)}px); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .ad-goutte { animation: none; opacity: 0; } }
      `}</style>
      <defs>
        <linearGradient id="adLiq" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#bae6fd"/><stop offset="1" stopColor="#7dd3fc"/></linearGradient>
        <linearGradient id="adTige" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset="0.5" stopColor="#f8fafc"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient>
        <filter id="adOmbre" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" floodOpacity="0.22"/></filter>
      </defs>
      <rect x="1.5" y="1.5" width="477" height="327" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      {titre && <text x="240" y="26" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">{titre}</text>}
      {/* millivoltmètre */}
      <g filter="url(#adOmbre)"><rect x="18" y="64" width="118" height="84" rx="10" fill="#1e293b"/><rect x="28" y="74" width="98" height="40" rx="6" fill="#d9f99d"/>
        <text x="77" y="102" textAnchor="middle" fontSize="22" fontWeight="700" fill="#14532d" fontFamily="ui-monospace, monospace">{aff}</text>
        <text x="77" y="132" textAnchor="middle" fontSize="14" fontWeight="700" fill="#e2e8f0">E en mV</text></g>
      {/* fils */}
      <path d="M136 92 C 170 92 180 70 214 70" stroke="#475569" strokeWidth="2.5" fill="none"/>
      <path d="M136 122 C 190 140 300 150 332 100" stroke="#94a3b8" strokeWidth="2.5" fill="none" strokeDasharray="1 0"/>
      {/* électrode spécifique */}
      <rect x="208" y="52" width="26" height="170" rx="6" fill="url(#adTige)" stroke="#64748b"/>
      <rect x="214" y="222" width="14" height="16" rx="3" fill="#3b82f6" stroke="#1d4ed8"/>
      <text x="221" y="44" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={GRIS}>électrode F⁻</text>
      {/* électrode de référence */}
      <rect x="326" y="76" width="14" height="150" rx="5" fill="url(#adTige)" stroke="#64748b"/><text x="333" y="68" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={GRIS}>référence</text>
      {/* bécher et liquide */}
      <path d={`M158 ${niveau} H352 L346 296 Q346 304 338 304 H172 Q164 304 164 296 Z`} fill="url(#adLiq)" fillOpacity="0.85"/>
      <path d="M156 160 V296 Q156 306 166 306 H344 Q354 306 354 296 V160" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round"/>
      <line x1="156" x2="168" y1="160" y2="160" stroke="#475569" strokeWidth="3"/><line x1="342" x2="354" y1="160" y2="160" stroke="#475569" strokeWidth="3"/>
      {/* ions */}
      {montreIons && POS.slice(0, n).map(([x, y], i) => <circle key={`f${i}`} cx={x + 8} cy={Math.max(y, niveau + 14)} r="6.5" fill={BLEU} stroke="#fff" strokeWidth="1.5"/>)}
      {montreIons && POS.slice(n, n + nPiege).map(([x, y], i) => <g key={`p${i}`}><circle cx={x + 8} cy={Math.max(y, niveau + 14)} r="10" fill="#fed7aa" stroke={ORANGE} strokeWidth="2"/><circle cx={x + 8} cy={Math.max(y, niveau + 14)} r="5" fill={BLEU} stroke="#fff" strokeWidth="1.2"/></g>)}
      {montreIons && POS.slice(n + nPiege, n + nPiege + nInvis).map(([x, y], i) => <g key={`i${i}`}><rect x={x - 3} y={Math.max(y, niveau + 14) - 8} width="22" height="16" rx="5" fill="#bbf7d0" stroke={VERT} strokeWidth="2"/><circle cx={x + 8} cy={Math.max(y, niveau + 14)} r="4" fill="#86efac" stroke={VERT}/></g>)}
      {/* pipette et goutte */}
      {montrePipette && <g><path d="M404 30 L404 98 L414 124 L424 98 L424 30 Z" fill="#f1f5f9" stroke="#64748b" strokeWidth="2.2"/><rect x="402" y="30" width="24" height="26" rx="6" fill="#fed7aa" stroke={ORANGE} strokeWidth="1.6"/>
        <text x="414" y="150" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#c2410c">étalon F⁻</text>
        {cleAjout > 0 && <circle key={cleAjout} className="ad-goutte" cx="414" cy="132" r="6" fill={ORANGE}/>}
        <line x1="414" x2="414" y1="140" y2={niveau - 4} stroke="#fdba74" strokeWidth="1.4" strokeDasharray="2 5" opacity="0.8"/></g>}
      <text x="255" y="322" textAnchor="middle" fontSize="13.5" fill={GRIS}>échantillon + tampon : {nb(M.PARAM.Vech + M.PARAM.Vtampon + Vet, 2)}{NB}mL</text>
    </svg>);
}

// ---------- graphique commun ----------
const ech = (v, a, b, p, q) => p + (v - a) / (b - a) * (q - p);
const graduations = (a, b, k = 5) => { const pas0 = (b - a) / k, e = 10 ** Math.floor(Math.log10(pas0)), r = pas0 / e, pas = (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * e; const t = []; for (let v = Math.ceil(a / pas) * pas; v <= b + 1e-9; v += pas) t.push(Math.abs(v) < pas * 1e-9 ? 0 : v); return t; };
function Axes({ x0, x1, y0, y1, xlab, ylab, W = 480, H = 280, mg = { l: 62, r: 16, t: 16, b: 46 }, dx = 0, dy = 0 }) {
  const gx = graduations(x0, x1), gy = graduations(y0, y1, 4);
  return (<g>
    {gy.map(v => <g key={`y${v}`}><line x1={mg.l} x2={W - mg.r} y1={ech(v, y0, y1, H - mg.b, mg.t)} y2={ech(v, y0, y1, H - mg.b, mg.t)} stroke="#e2e8f0"/><text x={mg.l - 6} y={ech(v, y0, y1, H - mg.b, mg.t) + 5} textAnchor="end" fontSize="13" fill={GRIS}>{nb(v, dy)}</text></g>)}
    {gx.map(v => <g key={`x${v}`}><line x1={ech(v, x0, x1, mg.l, W - mg.r)} x2={ech(v, x0, x1, mg.l, W - mg.r)} y1={mg.t} y2={H - mg.b} stroke="#f1f5f9"/><text x={ech(v, x0, x1, mg.l, W - mg.r)} y={H - mg.b + 18} textAnchor="middle" fontSize="13" fill={GRIS}>{nb(v, dx)}</text></g>)}
    <line x1={mg.l} x2={mg.l} y1={mg.t} y2={H - mg.b} stroke="#64748b" strokeWidth="1.6"/><line x1={mg.l} x2={W - mg.r} y1={H - mg.b} y2={H - mg.b} stroke="#64748b" strokeWidth="1.6"/>
    <text x={(mg.l + W - mg.r) / 2} y={H - 8} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">{xlab}</text>
    <text transform={`translate(15 ${(mg.t + H - mg.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">{ylab}</text>
  </g>);
}

// ---------- E en fonction du volume d’étalon ajouté ----------
export function SceneCourbeE({ vets, Es, n = vets.length }) {
  const W = 480, H = 270, mg = { l: 62, r: 16, t: 16, b: 46 };
  const v = vets.slice(0, n), e = Es.slice(0, n);
  const ymin = Math.floor((Math.min(...Es) - 4) / 10) * 10, ymax = Math.ceil((Math.max(...Es) + 4) / 10) * 10, xmax = Math.max(...vets) * 1.08 || 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Potentiel de l’électrode en fonction du volume d’étalon ajouté : le potentiel diminue quand on ajoute du fluorure." style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <Axes x0={0} x1={xmax} y0={ymin} y1={ymax} xlab="volume d’étalon ajouté Vet (mL)" ylab="E (mV)" W={W} H={H} mg={mg} dx={1} dy={0}/>
      {e.length > 1 && <polyline fill="none" stroke={BLEU} strokeWidth="2.4" strokeDasharray="5 4" points={v.map((x, i) => `${ech(x, 0, xmax, mg.l, W - mg.r)},${ech(e[i], ymin, ymax, H - mg.b, mg.t)}`).join(' ')}/>}
      {v.map((x, i) => <circle key={i} cx={ech(x, 0, xmax, mg.l, W - mg.r)} cy={ech(e[i], ymin, ymax, H - mg.b, mg.t)} r="6" fill={i === 0 ? ORANGE : BLEU} stroke="#fff" strokeWidth="1.6"/>)}
      {v.length > 0 && <text x={ech(v[0], 0, xmax, mg.l, W - mg.r) + 12} y={ech(e[0], ymin, ymax, H - mg.b, mg.t) - 8} fontSize="13.5" fontWeight="700" fill="#c2410c" style={halo}>échantillon seul</text>}
    </svg>);
}

// ---------- la droite des ajouts dosés ----------
export function SceneDroite({ an, montreX0 = true, titreX = 'quantité de F⁻ ajoutée, corrigée de la dilution (µg)', titreY = 'volume corrigé (mL)' }) {
  const W = 480, H = 300, mg = { l: 62, r: 18, t: 18, b: 48 };
  if (!an) return null;
  const xs = an.pts.map(q => q.x), ys = an.pts.map(q => q.y), x0 = -an.b / an.a;
  const xmin = montreX0 ? Math.min(x0, 0) * 1.08 : 0, xmax = Math.max(...xs) * 1.08 || 1, ymax = Math.max(...ys, an.b) * 1.08 || 1;
  const X = v => ech(v, xmin, xmax, mg.l, W - mg.r), Y = v => ech(v, 0, ymax, H - mg.b, mg.t);
  const xa = montreX0 ? x0 : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Droite des ajouts dosés : volume corrigé en fonction de la quantité ajoutée ; pente ${M.nbs(an.a, 3)} mL par microgramme, ordonnée à l’origine ${nb(an.b, 1)} mL.`} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <Axes x0={xmin} x1={xmax} y0={0} y1={ymax} xlab={titreX} ylab={titreY} W={W} H={H} mg={mg} dx={0} dy={0}/>
      <line x1={X(xa)} x2={X(xmax)} y1={Y(an.a * xa + an.b)} y2={Y(an.a * xmax + an.b)} stroke={ORANGE} strokeWidth="2.4"/>
      {montreX0 && <circle cx={X(x0)} cy={Y(0)} r="6.5" fill="#fff" stroke={ORANGE} strokeWidth="2.5"/>}
      <circle cx={X(0)} cy={Y(an.b)} r="5" fill="#fff" stroke={GRIS} strokeWidth="2"/>
      <g>
        {montreX0 && <g><circle cx={mg.l + 16} cy={mg.t + 14} r="6" fill="#fff" stroke={ORANGE} strokeWidth="2.5"/><text x={mg.l + 28} y={mg.t + 19} fontSize="13.5" fontWeight="700" fill="#c2410c">l’extrapolation coupe l’axe des x</text></g>}
        <g><circle cx={mg.l + 16} cy={mg.t + 36} r="5" fill="#fff" stroke={GRIS} strokeWidth="2"/><text x={mg.l + 28} y={mg.t + 41} fontSize="13.5" fontWeight="700" fill={GRIS}>ordonnée à l’origine : {nb(an.b, 1)}{NB}mL</text></g>
      </g>
      {an.pts.map((q, i) => <circle key={i} cx={X(q.x)} cy={Y(q.y)} r="6" fill={BLEU} stroke="#fff" strokeWidth="1.6"/>)}
    </svg>);
}

// ---------- comparaison des méthodes : barres en ppm ----------
export function SceneBarres({ teneur, ppmEtal, ppmAjouts, montreAjouts = true, montreEtal = true, titre = 'Teneur trouvée (mg de F⁻ par kg de pâte)' }) {
  const W = 480, H = 250, mg = { l: 20, r: 20, t: 40, b: 36 };
  const vmax = Math.max(teneur, ppmEtal || 0, ppmAjouts || 0) * 1.12, hh = H - mg.t - mg.b, bw = 78;
  const barres = [['étiquette', teneur, '#94a3b8'], ...(montreEtal ? [['étalonnage externe', ppmEtal, ORANGE]] : []), ...(montreAjouts ? [['ajouts dosés', ppmAjouts, BLEU]] : [])];
  const pas = (W - mg.l - mg.r) / barres.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${titre} : ${barres.map(([nom, v]) => `${nom} ${Number.isFinite(v) ? Math.round(v) : 'sans valeur'}`).join(', ')}.`} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <text x={W / 2} y="24" textAnchor="middle" fontSize="14.5" fontWeight="700" fill="#0f172a">{titre}</text>
      <line x1={mg.l} x2={W - mg.r} y1={H - mg.b} y2={H - mg.b} stroke="#64748b" strokeWidth="1.6"/>
      <line x1={mg.l} x2={W - mg.r} y1={H - mg.b - teneur / vmax * hh} y2={H - mg.b - teneur / vmax * hh} stroke="#64748b" strokeDasharray="5 4"/>
      {barres.map(([nom, v, c], i) => { const cx = mg.l + pas * (i + 0.5), h = Number.isFinite(v) ? Math.max(2, v / vmax * hh) : 0; return (<g key={nom}>
        <rect x={cx - bw / 2} y={H - mg.b - h} width={bw} height={h} rx="6" fill={c} fillOpacity="0.9"/>
        <text x={cx} y={H - mg.b - h - 8} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">{Number.isFinite(v) ? Math.round(v) : '—'}</text>
        <text x={cx} y={H - 12} textAnchor="middle" fontSize="13.5" fill={GRIS}>{nom}</text></g>); })}
    </svg>);
}
