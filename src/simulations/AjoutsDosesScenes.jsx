import * as M from "./ajoutsDosesModele";

// Scènes SVG de la simulation « Ajouts dosés avec une électrode spécifique ». Palette : bleu = fluorure libre / donnée, orange = grandeur à repérer,
// vert = valeur juste, rouge = piège, gris = texte secondaire. Textes ≥ 13 px dans un viewBox de 480.
const BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', GRIS = '#475569', NB = M.NB, nb = M.nbf;
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3.5, strokeLinejoin: 'round' };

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

// ---------- étalonnage : E = f(log [F⁻]) ----------
// echantillon : { E, lu, vrai } (E de l’échantillon seul, concentration lue sur la droite, concentration réellement dans le bécher)
export function SceneEtalonnage({ echantillon = null, montreDecade = true, montreVrai = false, K = M.K_DEF, S = M.S_DEF }) {
  const W = 480, H = 300, mg = { l: 62, r: 20, t: 20, b: 52 };
  const lx0 = -1, lx1 = 2.2, ymin = 0, ymax = 200;
  const X = lg => ech(lg, lx0, lx1, mg.l, W - mg.r), Y = v => ech(v, ymin, ymax, H - mg.b, mg.t);
  const E = c => K + S * Math.log10(c);
  const etalons = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].filter(c => E(c) >= ymin && E(c) <= ymax);
  const decades = [[-1, '0,1'], [0, '1'], [1, '10'], [2, '100']];
  const lec = echantillon && Number.isFinite(echantillon.E) && echantillon.lu > 0 ? echantillon : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}
      aria-label={`Droite d’étalonnage : le potentiel E diminue d’environ ${nb(-S, 1)} millivolts chaque fois que la concentration en fluorure est multipliée par 10${lec ? `. Le potentiel de l’échantillon, ${nb(lec.E, 1)} millivolts, se lit sur la droite à ${nb(lec.lu, 2)} milligrammes par litre` : ''}.`}>
      <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      {graduations(ymin, ymax, 4).map(v => <g key={`y${v}`}><line x1={mg.l} x2={W - mg.r} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0"/><text x={mg.l - 6} y={Y(v) + 5} textAnchor="end" fontSize="13" fill={GRIS}>{nb(v, 0)}</text></g>)}
      {decades.map(([lg, t]) => <g key={t}><line x1={X(lg)} x2={X(lg)} y1={mg.t} y2={H - mg.b} stroke="#cbd5e1" strokeDasharray="3 4"/><text x={X(lg)} y={H - mg.b + 18} textAnchor="middle" fontSize="13" fill={GRIS}>{t}</text></g>)}
      <line x1={mg.l} x2={mg.l} y1={mg.t} y2={H - mg.b} stroke="#64748b" strokeWidth="1.6"/><line x1={mg.l} x2={W - mg.r} y1={H - mg.b} y2={H - mg.b} stroke="#64748b" strokeWidth="1.6"/>
      <text x={(mg.l + W - mg.r) / 2} y={H - 10} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">[F⁻] dans le bécher (mg/L), échelle logarithmique</text>
      <text transform={`translate(15 ${(mg.t + H - mg.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">E (mV)</text>
      <line x1={X(lx0)} x2={X(lx1)} y1={Y(E(10 ** lx0))} y2={Y(E(10 ** lx1))} stroke={BLEU} strokeWidth="2.6"/>
      {etalons.map(c => <circle key={c} cx={X(Math.log10(c))} cy={Y(E(c))} r="5.5" fill={BLEU} stroke="#fff" strokeWidth="1.5"/>)}
      <text x={mg.l + 12} y={Y(40)} fontSize="13.5" fontWeight="700" fill={BLEU} style={halo}>E = K + S × log[F⁻]</text>
      {montreDecade && <g>
        <line x1={X(0.4)} x2={X(1.4)} y1={Y(E(10 ** 0.4)) - 14} y2={Y(E(10 ** 0.4)) - 14} stroke={ORANGE} strokeWidth="2.4"/>
        <line x1={X(1.4)} x2={X(1.4)} y1={Y(E(10 ** 0.4)) - 14} y2={Y(E(10 ** 1.4)) - 14} stroke={ORANGE} strokeWidth="2.4"/>
        <text x={X(0.9)} y={Y(E(10 ** 0.4)) - 22} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#c2410c" style={halo}>×10</text>
        <text x={X(1.4) + 8} y={(Y(E(10 ** 0.4)) + Y(E(10 ** 1.4))) / 2 - 6} fontSize="14" fontWeight="700" fill="#c2410c" style={halo}>{nb(S, 1)}{NB}mV</text>
      </g>}
      {lec && <g>
        <line x1={mg.l} x2={X(Math.log10(lec.lu))} y1={Y(lec.E)} y2={Y(lec.E)} stroke={ORANGE} strokeWidth="2" strokeDasharray="6 4"/>
        <line x1={X(Math.log10(lec.lu))} x2={X(Math.log10(lec.lu))} y1={Y(lec.E)} y2={H - mg.b} stroke={ORANGE} strokeWidth="2" strokeDasharray="6 4"/>
        <circle cx={X(Math.log10(lec.lu))} cy={Y(lec.E)} r="7" fill="#fff" stroke={ORANGE} strokeWidth="3"/>
        <text x={mg.l + 8} y={Y(lec.E) + 20} fontSize="13.5" fontWeight="700" fill="#c2410c" style={halo}>E de l’échantillon : {nb(lec.E, 1)}{NB}mV</text>
        <text x={X(Math.log10(lec.lu)) + 8} y={H - mg.b - 10} fontSize="13.5" fontWeight="700" fill="#c2410c" style={halo}>lu : {nb(lec.lu, 2)}{NB}mg/L</text>
        {montreVrai && lec.vrai > 0 && Math.abs(lec.vrai / lec.lu - 1) > 0.03 && <g><line x1={X(Math.log10(lec.vrai))} x2={X(Math.log10(lec.vrai))} y1={H - mg.b} y2={H - mg.b - 40} stroke={VERT} strokeWidth="2.4"/><text x={X(Math.log10(lec.vrai)) + 6} y={H - mg.b - 44} fontSize="13.5" fontWeight="700" fill={VERT} style={halo}>réel : {nb(lec.vrai, 2)}{NB}mg/L</text></g>}
      </g>}
    </svg>);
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
export function SceneDroite({ an, montreX0 = true, titreX = 'x = Cet·Vet·Vtot,i / Vech (µg)', titreY = 'y = (Vtot,i + Vet)·10^(ΔE/S) (mL)' }) {
  const W = 480, H = 300, mg = { l: 62, r: 18, t: 18, b: 48 };
  if (!an) return null;
  const xs = an.pts.map(q => q.x), ys = an.pts.map(q => q.y), x0 = -an.b / an.a;
  const xmax = Math.max(...xs) * 1.08 || 1, xmin = montreX0 ? Math.min(x0, 0) * 1.08 : -0.1 * xmax, ymax = Math.max(...ys, an.b) * 1.08 || 1;
  const X = v => ech(v, xmin, xmax, mg.l, W - mg.r), Y = v => ech(v, 0, ymax, H - mg.b, mg.t);
  const xa = montreX0 ? x0 : xmin;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Droite des ajouts dosés : volume corrigé en fonction de la quantité ajoutée ; pente ${M.nbs(an.a, 3)} mL par microgramme, ordonnée à l’origine ${nb(an.b, 1)} mL.`} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <Axes x0={xmin} x1={xmax} y0={0} y1={ymax} xlab={titreX} ylab={titreY} W={W} H={H} mg={mg} dx={0} dy={0}/>
      <line x1={X(xa)} x2={X(xmax)} y1={Y(an.a * xa + an.b)} y2={Y(an.a * xmax + an.b)} stroke={ORANGE} strokeWidth="2.4"/>
      {montreX0 && <circle cx={X(x0)} cy={Y(0)} r="6.5" fill="#fff" stroke={ORANGE} strokeWidth="2.5"/>}
      <g>
        {montreX0 && <g><circle cx={X(0) + 18} cy={mg.t + 14} r="6" fill="#fff" stroke={ORANGE} strokeWidth="2.5"/><text x={X(0) + 30} y={mg.t + 19} fontSize="13.5" fontWeight="700" fill="#c2410c">l’extrapolation coupe l’axe des x</text></g>}
        <g><circle cx={X(0) + 18} cy={mg.t + 36} r="8" fill="none" stroke="#0f172a" strokeWidth="2.6"/><text x={X(0) + 30} y={mg.t + 41} fontSize="13.5" fontWeight="700" fill="#0f172a" style={halo}>b = ordonnée à l’origine : {nb(an.b, 1)}{NB}mL</text></g>
      </g>
      <line x1={X(0)} x2={X(0)} y1={Y(0)} y2={mg.t} stroke="#94a3b8" strokeWidth="1.6"/>
      <line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(an.b)} stroke="#0f172a" strokeWidth="6" strokeLinecap="butt"/>
      {an.pts.map((q, i) => <circle key={i} cx={X(q.x)} cy={Y(q.y)} r="6" fill={BLEU} stroke="#fff" strokeWidth="1.6"/>)}
      <circle cx={X(0)} cy={Y(an.b)} r="12" fill="none" stroke="#0f172a" strokeWidth="2.8"/>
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

// ---------- résidus de la droite y = f(x) : y − (a·x + b), en mL ----------
export function SceneResidus({ an }) {
  const W = 480, H = 230, mg = { l: 62, r: 18, t: 16, b: 46 };
  if (!an) return null;
  const xs = an.pts.map(q => q.x), rs = an.pts.map(q => q.res);
  const xmax = Math.max(...xs) * 1.08 || 1, rmax = Math.max(0.05, ...rs.map(Math.abs)) * 1.4;
  const X = v => ech(v, 0, xmax, mg.l, W - mg.r), Y = v => ech(v, -rmax, rmax, H - mg.b, mg.t);
  const dy = rmax < 0.5 ? 2 : rmax < 5 ? 1 : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Résidus de la droite : écarts entre y mesuré et y de la droite, de ${nb(Math.min(...rs), 2)} à ${nb(Math.max(...rs), 2)} mL.`} style={{ display: 'block', maxWidth: 480, margin: '0 auto' }}>
      <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="14" fill="#f8fafc" stroke="#e2e8f0"/>
      <Axes x0={0} x1={xmax} y0={-rmax} y1={rmax} xlab="x (µg)" ylab="résidu (mL)" W={W} H={H} mg={mg} dx={0} dy={dy}/>
      <line x1={mg.l} x2={W - mg.r} y1={Y(0)} y2={Y(0)} stroke={ORANGE} strokeWidth="2"/>
      {an.pts.map((q, i) => <g key={i}><line x1={X(q.x)} x2={X(q.x)} y1={Y(0)} y2={Y(q.res)} stroke={BLEU} strokeWidth="1.5" strokeDasharray="3 3"/><circle cx={X(q.x)} cy={Y(q.res)} r="6" fill={BLEU} stroke="#fff" strokeWidth="1.6"/></g>)}
    </svg>);
}
