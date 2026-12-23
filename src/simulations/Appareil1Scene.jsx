/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 415 « L'appareil photo numérique » (première STL).
// Photo : paysage décrit en angles (vu depuis l'appareil), cadré par l'angle de champ ; flou de chaque plan = tache réelle sur le capteur, à l'échelle de la photo.
// Vue de côté : objectif + diaphragme + capteur ; échelle dilatée près du capteur (annoncée). Toutes les valeurs viennent d'appareil1Modele.js.
import { useRef } from "react";
import { Formule } from "../commun";
import { useEtroit } from "./exploAnim";
import * as M from "./appareil1Modele";

const K = { txt: '#0f172a', gris: '#475569', axe: '#94a3b8', proche: '#ea580c', loin: '#2563eb', inf: '#7c3aed', lent: '#0369a1', cap: '#334155' };
const Txt = ({ x, y, children, s = 15, c = K.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} stroke="white" strokeWidth="3" paintOrder="stroke">{children}</text>;

// plans de la scène : distance (mm), et décor
export const PLANS = { fleur: 2000, personne: 6000, arbre: 25000, montagne: M.INF };

// ───────────── La photo obtenue ─────────────
// f : focale (mm) ; cap : capteur ; Lmap : distance de mise au point (mm) ; N ; t ; zn : zoom numérique (×) ; montrer : plans affichés
export function Photo({ f = 50, cap = 'plein', Lmap = 3000, N = 4, t = 1 / 125, zn = 1, legende = true, titre = 'la photo', expo = true, onViser = null }) {
  const c = M.capteur(cap), W = 360, H = Math.round(W * c.h / c.l);
  const s = M.sImage(Lmap, f);
  const ax = Math.atan(c.l / (2 * f)) / zn, ay = Math.atan(c.h / (2 * f)) / zn;  // demi-angles de champ (rad)
  const X = th => W / 2 + (Math.tan(th) / Math.tan(ax)) * (W / 2);
  const Y = th => H / 2 - (Math.tan(th) / Math.tan(ay)) * (H / 2);
  const flou = L => Math.min(14, (M.tache(L, f, N, s) / c.l) * W * zn / 2.2);   // écart-type ≈ diamètre / 2,2, en px de la photo
  const yO = 1.5;                                                       // hauteur de l'appareil (m)
  const sol = L => Y(Math.atan(-yO / (L / 1000)));
  const ang = (x, L) => Math.atan(x / (L / 1000));
  const il = expo ? M.ecartIL(t, N) : 0, lum = Math.max(0.15, Math.min(2.6, 2 ** (0.85 * il)));
  const id = k => `ap${k}${Math.round(f)}${Math.round(N * 10)}${Math.round(Lmap)}${zn}`;
  const plan = (k, L, el) => { const b = flou(L); return <g filter={b > 0.25 ? `url(#${id(k)})` : undefined}>{el}<defs><filter id={id(k)} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={b} /></filter></defs></g>; };
  // montagnes (à l'infini) : silhouette en angles
  const mont = []; for (let a = -60; a <= 60; a += 4) mont.push(`${X((a * Math.PI) / 180)},${Y(((4 + 3 * Math.sin(a / 7) + 1.6 * Math.cos(a / 3)) * Math.PI) / 180)}`);
  const Lp = PLANS.personne, La = PLANS.arbre, Lf = PLANS.fleur;
  const xa = X(ang(3, La)), ya0 = sol(La), ya1 = Y(ang(8 - yO, La)), ra = X(ang(3 + 3, La)) - X(ang(3, La));
  const xp = X(ang(-0.6, Lp)), yp0 = sol(Lp), yp1 = Y(ang(1.75 - yO, Lp)), lp = X(ang(0.22, Lp)) - X(0);
  const xf = X(ang(-0.25, Lf)), yf0 = sol(Lf), yf1 = Y(ang(0.45 - yO, Lf)), rf = X(ang(0.07, Lf)) - X(0);
  // sujets visables : centre, demi-largeur, haut et bas dans la photo
  const sujets = [[Lf, xf, rf, yf1, yf0], [Lp, xp, lp / 2, yp1, yp0], [La, xa, ra / 2, ya1, ya0]];
  const viser = ev => {
    const r = ev.currentTarget.getBoundingClientRect(), k = W / r.width, x = (ev.clientX - r.left) * k, y = (ev.clientY - r.top) * k;
    const t = sujets.find(([, cx, dl, haut, bas]) => Math.abs(x - cx) <= Math.max(dl, 22) && y >= haut - 16 && y <= bas + 16);
    onViser(t ? t[0] : M.INF);
  };
  const vise = onViser && sujets.find(([L]) => L === Lmap);
  return (
    <svg onClick={onViser ? viser : undefined} className={onViser ? 'sans-zoom' : undefined} viewBox={`0 0 ${W} ${H + (legende ? 26 : 0)}`} style={{ width: '100%', maxWidth: 380, display: 'block', margin: '0 auto', cursor: onViser ? 'crosshair' : undefined }} role="img"
      aria-label={`${titre} : focale ${f} mm, nombre d’ouverture ${N}, mise au point ${Lmap >= M.INF ? 'à l’infini' : `à ${M.nbf(Lmap / 1000, 1)} m`}${zn > 1 ? `, zoom numérique ×${zn}` : ''}.`}>
      <defs><clipPath id={id('c')}><rect x="0" y="0" width={W} height={H} rx="6" /></clipPath></defs>
      <g clipPath={`url(#${id('c')})`} style={{ filter: `brightness(${lum})` }}>
        <rect x="0" y="0" width={W} height={H} fill="#bfdbfe" />
        {plan('m', M.INF, <polygon points={`${X(-1.2)},${H} ${mont.join(' ')} ${X(1.2)},${H}`} fill="#64748b" />)}
        <rect x="0" y={Y(0)} width={W} height={H} fill="#86efac" />
        {plan('a', La, <g><rect x={xa - ra * 0.08} y={ya1 + (ya0 - ya1) * 0.55} width={ra * 0.16} height={(ya0 - ya1) * 0.45} fill="#7c2d12" /><ellipse cx={xa} cy={ya1 + (ya0 - ya1) * 0.33} rx={ra * 0.5} ry={(ya0 - ya1) * 0.36} fill="#15803d" /></g>)}
        {plan('p', Lp, <g><rect x={xp - lp / 2} y={yp1 + (yp0 - yp1) * 0.18} width={lp} height={(yp0 - yp1) * 0.47} rx={lp * 0.2} fill="#ea580c" /><circle cx={xp} cy={yp1 + (yp0 - yp1) * 0.09} r={(yp0 - yp1) * 0.09} fill="#fcd34d" />
          <rect x={xp - lp * 0.38} y={yp1 + (yp0 - yp1) * 0.65} width={lp * 0.3} height={(yp0 - yp1) * 0.35} fill="#1e3a8a" /><rect x={xp + lp * 0.08} y={yp1 + (yp0 - yp1) * 0.65} width={lp * 0.3} height={(yp0 - yp1) * 0.35} fill="#1e3a8a" /></g>)}
        {plan('f', Lf, <g><line x1={xf} y1={yf0} x2={xf} y2={yf1 + rf} stroke="#166534" strokeWidth={Math.max(1.5, rf * 0.25)} /><circle cx={xf} cy={yf1 + rf * 0.6} r={rf} fill="#db2777" /><circle cx={xf} cy={yf1 + rf * 0.6} r={rf * 0.35} fill="#fde047" /></g>)}
      </g>
      {onViser && (() => {
        const [cx, cy] = vise ? [vise[1], (vise[3] + vise[4]) / 2] : [W / 2, Y(0) - 14];
        const x = Math.min(W - 22, Math.max(22, cx)), y = Math.min(H - 22, Math.max(22, cy));
        return <path d={`M${x - 18} ${y - 10}v-8h8 M${x + 10} ${y - 18}h8v8 M${x + 18} ${y + 10}v8h-8 M${x - 10} ${y + 18}h-8v-8`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 1.5px #0f172a)' }}/>;
      })()}
      {zn > 1 && <g>{Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={(W * (i + 1)) / 10} y1="0" x2={(W * (i + 1)) / 10} y2={H} stroke="white" strokeOpacity="0.15" />)}<Txt x={W - 6} y={18} s={13} a="end" c={K.cap}>zoom numérique ×{zn}</Txt></g>}
      <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="6" fill="none" stroke="#475569" strokeWidth="1.5" />
      {legende && <text x={W / 2} y={H + 19} textAnchor="middle" fontSize="14" fontWeight="700" fill={K.gris}>{titre}</text>}
    </svg>);
}

// ───────────── Vue de côté : objectif, diaphragme, capteur ─────────────
// points objets : liste de { L, c } ; s : distance objectif-capteur (mm)
export function Cote({ f = 50, N = 4, s = 50, points = [{ L: 3000, c: K.proche }], pixUm = 6, montrerTache = true, titre }) {
  const ref = useRef(null), kf = useEtroit(ref, 560) ? 1.8 : 1;
  const xL = 150, xF = 470, KZ = 110;                              // f′ dessinée sur 320 px ; près du capteur, 1 mm = 110 px (échelle dilatée)
  const X = d => xF + (d - f) * KZ;
  const ap = Math.min(92, 168 / N);                                  // demi-ouverture dessinée (px)
  const ya = 140, xs = Math.min(690, Math.max(xL + 30, X(s)));
  const cones = points.map((p, i) => {
    const si = M.sImage(p.L, f), xi = Math.min(760, X(si));
    const h = ap * Math.abs(xi - xs) / Math.max(1, xi - xL);        // demi-tache dessinée
    return <g key={i}>
      <path d={`M${xL - 60},${ya - ap * 0.55} L${xL},${ya - ap} L${xi},${ya} L${xL},${ya + ap} L${xL - 60},${ya + ap * 0.55}`} fill={p.c} fillOpacity="0.12" stroke={p.c} strokeWidth="1.8" />
      {xi < xs && <path d={`M${xi},${ya} L${xs},${ya - h} M${xi},${ya} L${xs},${ya + h}`} stroke={p.c} strokeWidth="1.8" strokeDasharray="5 3" />}
      {montrerTache && <rect x={xs - 4} y={ya - Math.max(1.5, h)} width="8" height={2 * Math.max(1.5, h)} fill={p.c} opacity="0.85" />}
      <circle cx={xi} cy={ya} r="3.5" fill={p.c} />
    </g>;
  });
  return (
    <svg ref={ref} viewBox="0 0 700 300" style={{ width: '100%', maxWidth: 700, display: 'block', margin: '0 auto', background: '#f8fafc', borderRadius: 10 }} role="img"
      aria-label={titre || `Vue de côté : objectif de focale ${f} mm, diaphragme N = ${N}, capteur à ${M.nbf(s, 2)} mm de l’objectif.`}>
      <line x1="10" y1={ya} x2="690" y2={ya} stroke={K.axe} strokeDasharray="7 5" />
      {cones}
      {/* objectif + diaphragme */}
      <path d={`M${xL},${ya - 110} Q${xL + 14},${ya} ${xL},${ya + 110} Q${xL - 14},${ya} ${xL},${ya - 110} Z`} fill="#bae6fd" opacity="0.8" stroke={K.lent} strokeWidth="2" />
      <rect x={xL - 3} y={ya - 118} width="6" height={118 - ap} fill="#0f172a" /><rect x={xL - 3} y={ya + ap} width="6" height={118 - ap} fill="#0f172a" />
      <Txt x={xL + (kf > 1 ? 10 : 0)} y={ya + 140} s={14 * kf} c={K.lent} a={kf > 1 ? 'start' : 'middle'}>{kf > 1 ? 'objectif' : 'objectif + diaphragme'}</Txt>
      {/* foyer et capteur */}
      <circle cx={xF} cy={ya} r="4" fill={K.lent} /><Txt x={xF} y={ya - 10} s={14 * kf} c={K.lent}>F′</Txt>
      <rect x={xs - 3} y={ya - 100} width="6" height="200" fill={K.cap} />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={xs + 3} y1={ya - 25 + i * 5} x2={xs + 9} y2={ya - 25 + i * 5} stroke={K.cap} strokeWidth="1" />)}
      <Txt x={xs - 6} y={ya + 122} s={14 * kf} c={K.cap} a="end">capteur</Txt>
      {kf === 1 && <g><line x1={xL} y1={ya + 156} x2={xF} y2={ya + 156} stroke={K.gris} strokeWidth="1.2" /><Txt x={(xL + xF) / 2} y={ya + 152} s={13} c={K.gris}>{`f′ = ${f} mm (raccourcie)`}</Txt></g>}
      <text x="10" y={20 * kf} fontSize={13 * kf} fill={K.gris}>{kf > 1 ? 'échelle dilatée près du capteur' : 'vue de côté ; échelle très dilatée près du capteur ; tirets = au-delà du point de convergence'}</text>
      <text x="10" y={40 * kf} fontSize={13 * kf} fill={K.gris}>{`un photorécepteur ≈ ${M.nbf(pixUm, 1)} µm`}</text>
    </svg>);
}

// ───────────── Détail agrandi : quelques photorécepteurs et le bord d'un objet ─────────────
// 1 photorécepteur = 14 px ; flou dessiné = tache réelle rapportée à la taille d'un photorécepteur
export function Detail({ tacheUm = 0, pixUm = 6, titre = 'détail', c = K.proche }) {
  const P = 14, n = 10, sd = Math.min(30, (tacheUm / pixUm) * P / 2.2), net = tacheUm <= pixUm;
  const id = `dt${Math.round(sd * 10)}${c.slice(1)}`;
  return (
    <svg viewBox="0 0 160 186" style={{ width: '100%', maxWidth: 170, display: 'block', margin: '0 auto' }} role="img" aria-label={`${titre} : tache de ${M.nbf(tacheUm, 0)} µm pour des photorécepteurs de ${M.nbf(pixUm, 1)} µm, ${net ? 'net' : 'flou'}.`}>
      <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={sd} /></filter><clipPath id={`${id}c`}><rect x="10" y="8" width={P * n} height={P * n} /></clipPath></defs>
      <g clipPath={`url(#${id}c)`}><rect x="10" y="8" width={P * n} height={P * n} fill="#f8fafc" />
        <g filter={sd > 0.3 ? `url(#${id})` : undefined}><path d={`M10,${8 + P * 6} L${10 + P * 5},${8 + P * 3} L${10 + P * 10},${8 + P * 4.5} L${10 + P * 10},${8 + P * 10} L10,${8 + P * 10} Z`} fill={c} /></g>
        {Array.from({ length: n + 1 }, (_, i) => <g key={i}><line x1={10 + i * P} y1="8" x2={10 + i * P} y2={8 + P * n} stroke="#94a3b8" strokeWidth="0.6" /><line x1="10" y1={8 + i * P} x2={10 + P * n} y2={8 + i * P} stroke="#94a3b8" strokeWidth="0.6" /></g>)}
      </g>
      <rect x="10" y="8" width={P * n} height={P * n} fill="none" stroke="#475569" strokeWidth="1.5" />
      <text x="80" y="164" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={c}>{titre}</text>
      <text x="80" y="181" textAnchor="middle" fontSize="12.5" fill={net ? '#15803d' : '#b45309'} fontWeight="700">{net ? 'net' : 'flou'} · tache {M.nbf(tacheUm, 0)} µm</text>
    </svg>);
}

// ───────────── Angle de champ (vue de dessus) ─────────────
export function Champ({ f = 50, l = 36 }) {
  const ref = useRef(null), kf = useEtroit(ref, 560) ? 1.8 : 1;
  const xL = 470, sc = 6, xs = xL + Math.min(200, f * sc * 0.6), ya = 120, half = l * 2.2;
  const al = M.angleChamp(l, f), tg = half / (xs - xL);
  const yAt = x => tg * (xL - x);
  return (
    <svg ref={ref} viewBox="0 0 700 240" style={{ width: '100%', maxWidth: 700, display: 'block', margin: '0 auto', background: '#f8fafc', borderRadius: 10 }} role="img" aria-label={`Vue de dessus : angle de champ de ${M.nbf(M.deg(al), 0)} degrés pour une focale de ${f} mm et un capteur de ${M.nbf(l, 1)} mm.`}>
      <line x1="10" y1={ya} x2="690" y2={ya} stroke={K.axe} strokeDasharray="7 5" />
      <path d={`M${xs},${ya - half} L${xL},${ya} L${xs},${ya + half}`} fill="none" stroke={K.inf} strokeWidth="2" />
      <path d={`M${xL},${ya} L20,${ya - Math.min(110, yAt(20))} M${xL},${ya} L20,${ya + Math.min(110, yAt(20))}`} stroke={K.inf} strokeWidth="2" />
      <path d={`M${xL},${ya} L20,${ya - Math.min(110, yAt(20))} L20,${ya + Math.min(110, yAt(20))} Z`} fill={K.inf} fillOpacity="0.08" />
      <path d={`M${xL - 60},${ya - 60 * tg} A60,60 0 0 0 ${xL - 60},${ya + 60 * tg}`} fill="none" stroke={K.inf} strokeWidth="1.5" />
      <Txt x={xL - 80} y={ya + 5} s={15 * kf} c={K.inf}>α</Txt>
      <path d={`M${xL},${ya - 50} Q${xL + 10},${ya} ${xL},${ya + 50} Q${xL - 10},${ya} ${xL},${ya - 50} Z`} fill="#bae6fd" stroke={K.lent} strokeWidth="2" />
      <rect x={xs - 3} y={ya - half} width="6" height={2 * half} fill={K.cap} />
      <Txt x={xs - 8} y={ya - half - 6} s={14 * kf} c={K.cap} a="end">{`capteur ${M.nbf(l, 1)} mm`}</Txt>
      <Txt x={(xL + xs) / 2} y={ya + half + 20} s={14 * kf} c={K.lent}>f′</Txt>
      <text x="10" y={20 * kf} fontSize={13 * kf} fill={K.gris}>vue de dessus, objet à l’infini</text>
    </svg>);
}

// ───────────── Sténopé ─────────────
export function Stenope({ d = 1 }) {
  const ref = useRef(null), kf = useEtroit(ref, 560) ? 1.8 : 1;
  const xo = 90, xt = 360, xe = 560, ya = 130, H = 80, hi = (H * (xe - xt)) / (xt - xo), tr = 3 + d * 5;
  return (
    <svg ref={ref} viewBox="0 0 700 276" style={{ width: '100%', maxWidth: 700, display: 'block', margin: '0 auto', background: '#f8fafc', borderRadius: 10 }} role="img" aria-label="Sténopé : boîte noire percée d’un petit trou ; l’image sur le fond est renversée ; plus le trou est grand, plus elle est floue.">
      <rect x={xt} y={ya - 110} width={xe - xt + 8} height="220" fill="#1f2937" rx="6" />
      <rect x={xt - 4} y={ya - tr} width="10" height={2 * tr} fill="#f8fafc" />
      <rect x={xe} y={ya - 100} width="8" height="200" fill="#f1f5f9" />
      <line x1={xo} y1={ya + 40} x2={xo} y2={ya - H + 40} stroke={K.proche} strokeWidth="5" />
      <path d={`M${xo - 9},${ya - H + 52} L${xo},${ya - H + 40} L${xo + 9},${ya - H + 52}`} fill="none" stroke={K.proche} strokeWidth="4" />
      {[-1, 1].map(k => <g key={k}><line x1={xo} y1={ya - H + 40} x2={xe} y2={ya + hi - 40 + k * tr * (xe - xo) / (xt - xo) * 0.5} stroke="#fde047" strokeWidth="1.4" /></g>)}
      <rect x={xe - 1} y={ya - 40 + 2} width="10" height={hi - 2} fill="#fb923c" opacity="0.9" />
      <Txt x={xo} y={ya + 64} s={14 * kf} c={K.proche}>objet</Txt>
      <Txt x={xt} y={ya + 138} s={14 * kf} c={K.gris}>trou</Txt>
      <Txt x={xe + 4} y={ya + 138} s={14 * kf} c={K.gris}>fond (écran)</Txt>
    </svg>);
}

// ───────────── Cartes « À retenir » ─────────────
const Carte = ({ children, label, h = 170 }) => <svg viewBox={`0 0 300 ${h}`} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: 'white', borderRadius: 8 }} role="img" aria-label={label}>{children}</svg>;
export function CarteModele() {
  return <Carte label="Modèle de l’appareil photo : objectif = lentille convergente, diaphragme, capteur = écran ; mise au point = déplacer l’objectif pour que l’image soit sur le capteur." h={150}>
    <line x1="10" y1="70" x2="290" y2="70" stroke={K.axe} strokeDasharray="6 4" />
    <path d="M110,22 Q120,70 110,118 Q100,70 110,22 Z" fill="#bae6fd" stroke={K.lent} strokeWidth="1.8" />
    <rect x="107" y="14" width="6" height="16" fill="#0f172a" /><rect x="107" y="110" width="6" height="16" fill="#0f172a" />
    <rect x="232" y="26" width="7" height="88" fill={K.cap} />
    <path d="M20,40 L110,32 L235,70 M20,100 L110,108 L235,70" fill="none" stroke={K.proche} strokeWidth="1.8" />
    <text x="110" y="142" fontSize="13" fontWeight="700" fill={K.lent} textAnchor="middle">objectif + diaphragme</text>
    <text x="236" y="142" fontSize="13" fontWeight="700" fill={K.cap} textAnchor="middle">capteur</text>
  </Carte>;
}
export function CarteChamp() {
  return <Carte label="Angle de champ : courte focale, champ large ; longue focale, champ étroit et image plus grande." h={158}>
    {[[0, 24, '#7c3aed', 'courte focale', 'champ large'], [150, 48, '#2563eb', 'longue focale', 'champ étroit']].map(([x0, fp, c, n, m]) => { const xl = x0 + 92, d = Math.min(52, (22 * 84) / fp); return <g key={x0}>
      <path d={`M${xl},70 L${x0 + 8},${70 - d} L${x0 + 8},${70 + d} Z`} fill={c} fillOpacity="0.1" stroke={c} strokeWidth="1.8" />
      <path d={`M${xl},70 L${xl + fp},48 M${xl},70 L${xl + fp},92`} stroke={c} strokeWidth="1.8" />
      <rect x={xl + fp - 2} y="48" width="4" height="44" fill={K.cap} />
      <path d={`M${xl},50 Q${xl + 6},70 ${xl},90 Q${xl - 6},70 ${xl},50 Z`} fill="#bae6fd" stroke={K.lent} strokeWidth="1.4" />
      <text x={x0 + 75} y="134" fontSize="13" fontWeight="700" fill={c} textAnchor="middle">{n}</text>
      <text x={x0 + 75} y="148" fontSize="12.5" fill={K.gris} textAnchor="middle">{m}</text></g>; })}
  </Carte>;
}
export function CarteOuverture() {
  return <Carte label="Diaphragme : N = f′/D. N grand : peu de lumière, grande profondeur de champ. N petit : beaucoup de lumière, faible profondeur de champ." h={160}>
    {[[0, 60, 'N petit (ouvert)'], [150, 22, 'N grand (fermé)']].map(([x0, r, n], i) => <g key={i}>
      <circle cx={x0 + 75} cy="62" r="52" fill="#0f172a" /><circle cx={x0 + 75} cy="62" r={r * 0.75} fill="#fde68a" />
      <text x={x0 + 75} y="132" fontSize="13" fontWeight="700" fill={K.txt} textAnchor="middle">{n}</text>
      <text x={x0 + 75} y="150" fontSize="12.5" fill={K.gris} textAnchor="middle">{i ? 'sombre, grande pdc' : 'lumineux, faible pdc'}</text></g>)}
  </Carte>;
}
export function CartePixel() {
  return <Carte label="Netteté approchée : l’image d’un point est nette si sa tache ne déborde pas d’un photorécepteur. Photorécepteurs plus grands : plus de lumière captée, plus grande profondeur de champ, mais moins de pixels." h={150}>
    {[0, 1].map(i => { const n = i ? 4 : 8, c = 110 / n; return <g key={i} transform={`translate(${20 + i * 150} 14)`}>
      {Array.from({ length: n * n }, (_, k) => <rect key={k} x={(k % n) * c} y={Math.floor(k / n) * c} width={c - 1} height={c - 1} fill="#e2e8f0" />)}
      <circle cx={55} cy={55} r="10" fill={K.proche} opacity="0.8" />
      <text x="55" y="130" fontSize="12.5" fontWeight="700" fill={K.txt} textAnchor="middle">{i ? 'gros photorécepteurs' : 'petits photorécepteurs'}</text></g>; })}
  </Carte>;
}
const mi = t => <mi mathvariant="normal">{t}</mi>;
export const F_N = <Formule><mi>N</mi><mo>=</mo><mfrac>{mi('f′')}<mi>D</mi></mfrac></Formule>;
export const F_CHAMP = <Formule><mi>tan</mi><mo>(</mo><mfrac><mi>α</mi><mn>2</mn></mfrac><mo>)</mo><mo>=</mo><mfrac><mi>ℓ</mi><mrow><mn>2</mn>{mi('f′')}</mrow></mfrac></Formule>;
export const F_EXPO = <Formule><mi>H</mi><mo>∝</mo><mfrac><mi>t</mi><msup><mi>N</mi><mn>2</mn></msup></mfrac></Formule>;
