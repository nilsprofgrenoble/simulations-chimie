/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 416 « L'œil : voir net, accommoder, corriger » (première STL).
// Code visuel repris de la simulation 2GT « L'œil réduit » (mêmes couleurs) : rayons du bord de la pupille = bleu, faisceau = bleu pâle, image nette = point vert,
// tache floue = rouge, lentille = bleu foncé, rétine = brun. L'œil est à l'échelle (13 unités par mm) ; la distance de l'objet ne l'est pas (annoncé).
// Les rayons viennent du modèle (oeil1Modele.rayons) : aucun tracé à la main.
import { useRef } from "react";
import * as M from "./oeil1Modele";
import { C } from "./oeilReduit2gtCouleurs";
import { coordSvg } from "./exploAnim";

const NB = M.NB, nb = M.nbf;
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const Txt = ({ x, y, children, s = 16, c = C.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c}>{children}</text>;
const Pointe = ({ x, y, ang, c, t = 6 }) => <polygon points={`0,0 ${-2 * t},${-0.8 * t} ${-2 * t},${0.8 * t}`} fill={c} transform={`translate(${x},${y}) rotate(${ang})`} />;
function Seg({ p, q, c, w = 2.4, dash, fleche = true }) {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  return <g><line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
    {fleche && l > 40 && <Pointe x={(p[0] + q[0]) / 2 + ux * 6} y={(p[1] + q[1]) / 2 + uy * 6} ang={Math.atan2(dy, dx) * 180 / Math.PI} c={c} />}</g>;
}
// symbole d'une lentille mince : flèches vers l'extérieur (convergente) ou vers l'intérieur (divergente)
function Lentille({ x, y0, h, c, type = 'convergente', w = 4 }) {
  const a = 7, pt = type === 'convergente'
    ? [`${x},${y0 - h - 6} ${x - a},${y0 - h + 5} ${x + a},${y0 - h + 5}`, `${x},${y0 + h + 6} ${x - a},${y0 + h - 5} ${x + a},${y0 + h - 5}`]
    : [`${x},${y0 - h + 4} ${x - a},${y0 - h - 7} ${x + a},${y0 - h - 7}`, `${x},${y0 + h - 4} ${x - a},${y0 + h + 7} ${x + a},${y0 + h + 7}`];
  return <g><line x1={x} y1={y0 - h} x2={x} y2={y0 + h} stroke={c} strokeWidth={w} />{pt.map((p, i) => <polygon key={i} points={p} fill={c} />)}</g>;
}

// position de l'objet sur le schéma (pas à l'échelle) : de 10 cm (x = 196) à 10 m (x = 26), échelle logarithmique
const X_PROCHE = 196, X_LOIN = 26;
export const xDeD = D => (D >= M.INFINI ? null : X_PROCHE - (X_PROCHE - X_LOIN) * Math.log10(Math.max(100, Math.min(10000, D)) / 100) / 2);
const dDeX = x => 100 * 10 ** (2 * (X_PROCHE - Math.max(X_LOIN, Math.min(X_PROCHE, x))) / (X_PROCHE - X_LOIN));
const ARRONDIS = [100, 120, 150, 170, 200, 250, 300, 350, 400, 500, 600, 700, 800, 1000, 1500, 2000, 3000, 5000, 7000, 10000];
const arrondirD = D => ARRONDIS.reduce((m, v) => (Math.abs(Math.log(v / D)) < Math.abs(Math.log(m / D)) ? v : m), ARRONDIS[0]);

// ───────────── Scène principale : point objet A sur l'axe, faisceau, œil réduit à l'échelle ─────────────
// Cc : vergence du cristallin (δ) ; cv : vergence de la lentille de contact (δ, 0 = aucune) ; etiq : { F, cristallin, retine, iris, image } ; setD : poignée (exploration)
export function SceneOeil1({ D, L = M.L0, Cc = M.C0, cv = 0, dp = M.DP_DEFAUT, etiq = {}, setD, touche = true, label, legendeDistance = true, zoom = true }) {
  const ref = useRef(null);
  const W = 480, H = zoom ? 364 : 258, y0 = 118, K = 13, XL = 232, XR = XL + K * L;
  const X = x => XL + K * x, Y = y => y0 - K * y;
  const Ctot = Cc + cv, f = M.fDeC(Cc), R = M.rayons(0, D, Ctot, dp), net = M.nette(D, L, Ctot);
  const xo = xDeD(D), loin = xo === null;
  const [rh, rb] = [R.liste[1], R.liste[2]];
  const yH = rh.yApres(L), yB = rb.yApres(L), OAp = R.OAp;
  const visibleImg = OAp !== null && X(OAp) <= W - 8;
  const avantH = loin ? [16, Y(rh.yl)] : [xo, y0], avantB = loin ? [16, Y(rb.yl)] : [xo, y0];
  const rx = K * Math.max(0.55, 0.6 + (17.6 - f) * 0.9);
  // poignée de l'objet
  const glisser = ev => { if (!setD) return; const { X: px } = coordSvg(ref.current, ev); setD(arrondirD(dDeX(px))); };
  const ptr = setD ? {
    onPointerDown: ev => { ev.currentTarget.setPointerCapture(ev.pointerId); ev.currentTarget.dataset.d = '1'; glisser(ev); },
    onPointerMove: ev => { if (ev.currentTarget.dataset.d === '1') glisser(ev); },
    onPointerUp: ev => { ev.currentTarget.dataset.d = ''; },
  } : {};
  const clavier = ev => {
    if (!setD) return;
    const i = ARRONDIS.indexOf(arrondirD(loin ? 10000 : D));
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { ev.preventDefault(); setD(ARRONDIS[Math.min(ARRONDIS.length - 1, i + 1)]); }
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { ev.preventDefault(); setD(ARRONDIS[Math.max(0, i - 1)]); }
  };
  const aria = label || `Œil réduit à l’échelle : cristallin de distance focale ${nb(f, 1)} millimètres${cv ? `, lentille de contact ${M.typeVerre(cv)}` : ''}, rétine à ${nb(L, 1)} millimètres. Point objet ${loin ? 'très loin' : `à ${M.distTexte(D)}`} (distance pas à l’échelle). ${net ? 'Les rayons se rejoignent sur la rétine : image nette.' : OAp !== null && OAp < L ? 'Les rayons se rejoignent devant la rétine : tache floue.' : 'Les rayons se rejoindraient derrière la rétine : tache floue.'}`;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} style={stl()} role="img" aria-label={aria}>
      <line x1="6" y1={y0} x2={W - 6} y2={y0} stroke={C.axe} strokeWidth="1.4" strokeDasharray="8 5" />
      {/* contour de l'œil */}
      <path d={`M${XL},${y0 - 5.4 * K} C${XL + 5 * K},${y0 - 8.6 * K} ${XR - 6 * K},${y0 - 8 * K} ${XR},${y0 - 6.5 * K} L${XR},${y0 + 6.5 * K} C${XR - 6 * K},${y0 + 8 * K} ${XL + 5 * K},${y0 + 8.6 * K} ${XL},${y0 + 5.4 * K}`} fill="#f8fafc" stroke={C.axe} strokeWidth="2" />
      {/* faisceau */}
      <polygon points={`${avantH[0]},${avantH[1]} ${XL},${Y(rh.yl)} ${XR},${Y(yH)} ${XR},${Y(yB)} ${XL},${Y(rb.yl)} ${avantB[0]},${avantB[1]}`} fill={C.bord} opacity="0.12" />
      <ellipse cx={XL} cy={y0} rx={rx} ry={4.4 * K} fill="#bae6fd" opacity="0.7" style={{ transition: 'rx 0.35s' }} />
      {/* iris (diaphragme) */}
      <rect x={XL + 5} y={y0 - 5.8 * K} width="8" height={(5.8 - dp / 2) * K} fill={C.iris} /><rect x={XL + 5} y={y0 + (dp / 2) * K} width="8" height={(5.8 - dp / 2) * K} fill={C.iris} />
      <line x1={XR} y1={y0 - 6.5 * K} x2={XR} y2={y0 + 6.5 * K} stroke={C.ret} strokeWidth="7" />
      {/* rayons */}
      {[rh, rb].map((r, i) => <g key={r.id}>
        <Seg p={i === 0 ? avantH : avantB} q={[XL, Y(r.yl)]} c={C.bord} />
        <Seg p={[XL, Y(r.yl)]} q={[XR, Y(r.yApres(L))]} c={C.bord} />
        {!net && OAp !== null && OAp > L && visibleImg && <line x1={XR} y1={Y(r.yApres(L))} x2={X(OAp)} y2={y0} stroke={C.bord} strokeWidth="2" strokeDasharray="4 4" />}
      </g>)}
      {/* lentilles */}
      <Lentille x={XL} y0={y0} h={5.9 * K} c={C.lent} />
      {cv !== 0 && <Lentille x={XL - 14} y0={y0} h={4.6 * K} c="#7c3aed" type={cv < 0 ? 'divergente' : 'convergente'} w={3.4} />}
      {/* image */}
      {net
        ? <g><circle cx={XR} cy={y0} r="6.5" fill={C.img} stroke="white" strokeWidth="2" />{etiq.image !== false && <Txt x={XR - 12} y={y0 + 30} a="end" c={C.img}>image nette</Txt>}</g>
        : <g><line x1={XR} y1={Y(yH)} x2={XR} y2={Y(yB)} stroke={C.flou} strokeWidth="8" />
          {visibleImg && <circle cx={X(OAp)} cy={y0} r="4.5" fill="white" stroke={C.txt} strokeWidth="2" />}
          {etiq.image !== false && <Txt x={XR - 12} y={Math.max(Y(yB), y0) + 26} a="end" c={C.flou}>tache floue</Txt>}</g>}
      {etiq.F && X(f) < W - 6 && <g><circle cx={X(f)} cy={y0} r="5" fill={C.lent} stroke="white" strokeWidth="1.5" /><Txt x={X(f) - 8} y={y0 - 12} a="end" c={C.lent}>F′</Txt></g>}
      {/* objet */}
      {loin ? <Txt x={14} y={y0 - 62} a="start" s={15} c={C.encre}>rayons parallèles :</Txt> : null}
      {loin ? <Txt x={14} y={y0 - 44} a="start" s={15} c={C.encre}>objet très loin</Txt> : null}
      {!loin && <g>
        {setD && !touche && <circle className="o1-pulse" cx={xo} cy={y0} r="16" fill="none" stroke="#ea580c" strokeWidth="3" />}
        <circle cx={xo} cy={y0} r="6" fill={C.obj} stroke="white" strokeWidth="2" />
        <Txt x={xo} y={y0 + 26} c={C.obj}>A</Txt>
      </g>}
      {setD && <g role="slider" tabIndex={0} aria-label="Distance du point objet : flèches gauche et droite pour l’éloigner ou le rapprocher" aria-valuetext={M.distTexte(D)} aria-valuenow={loin ? 10000 : D} aria-valuemin={100} aria-valuemax={10000} onKeyDown={clavier}>
        <rect x="6" y={y0 - 70} width={X_PROCHE + 18} height="140" fill="transparent" style={{ cursor: 'ew-resize', touchAction: 'none' }} {...ptr} />
      </g>}
      {/* encadré agrandi : ce qui se passe près de la rétine (× 5 par rapport au schéma) */}
      {zoom && (() => {
        const BX = 150, BY = 246, BW = 324, BH = 92, KZ = 65, xa = L - 2.2, Xz = x => BX + (x - xa) * KZ, Yz = y => BY + BH / 2 - y * KZ, xb = xa + BW / KZ;
        const pts = [rh, rb].map(r => ({ a: [Xz(xa), Yz(r.yApres(xa))], r: [Xz(L), Yz(r.yApres(L))], b: [Xz(xb), Yz(r.yApres(xb))] }));
        return (<g>
          <defs><clipPath id="o1-zoom"><rect x={BX} y={BY} width={BW} height={BH} rx="8" /></clipPath></defs>
          <rect x={BX} y={BY} width={BW} height={BH} rx="8" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" strokeDasharray="4 3" />
          <g clipPath="url(#o1-zoom)">
            <line x1={BX} y1={BY + BH / 2} x2={BX + BW} y2={BY + BH / 2} stroke={C.axe} strokeWidth="1.2" strokeDasharray="6 4" />
            {pts.map((q, i) => <g key={i}><line x1={q.a[0]} y1={q.a[1]} x2={q.r[0]} y2={q.r[1]} stroke={C.bord} strokeWidth="2.4" /><line x1={q.r[0]} y1={q.r[1]} x2={q.b[0]} y2={q.b[1]} stroke={C.bord} strokeWidth="2" strokeDasharray="4 4" opacity="0.8" /></g>)}
            <line x1={Xz(L)} y1={BY} x2={Xz(L)} y2={BY + BH} stroke={C.ret} strokeWidth="7" />
            {net ? <circle cx={Xz(L)} cy={BY + BH / 2} r="6" fill={C.img} stroke="white" strokeWidth="2" />
              : <><line x1={Xz(L)} y1={pts[0].r[1]} x2={Xz(L)} y2={pts[1].r[1]} stroke={C.flou} strokeWidth="9" />{OAp !== null && <circle cx={Xz(OAp)} cy={BY + BH / 2} r="5" fill="white" stroke={C.txt} strokeWidth="2" />}</>}
          </g>
          <Txt x={BX - 10} y={BY + 24} a="end" s={15} c="#b45309">zoom × 5</Txt>
          <Txt x={BX - 10} y={BY + 44} a="end" s={15} c="#b45309">sur la rétine</Txt>
          <circle cx={BX - 118} cy={BY + 66} r="5" fill="white" stroke={C.txt} strokeWidth="2" /><Txt x={BX - 108} y={BY + 71} a="start" s={14} c={C.txt} w={600}>: image de A</Txt>
        </g>);
      })()}
      {/* légendes */}
      {etiq.cristallin !== false && <Txt x={XL} y={226} c={C.lent}>cristallin</Txt>}
      {etiq.retine !== false && <Txt x={W - 6} y={24} a="end" c={C.ret}>rétine</Txt>}
      {cv !== 0 && <Txt x={XL - 18} y={y0 + 4.6 * K + 24} a="end" c="#7c3aed">lentille de contact</Txt>}
      {etiq.iris && <Txt x={XL + 22} y={24} a="start" c={C.iris}>iris</Txt>}
      {legendeDistance && <Txt x={10} y={H - 10} a="start" s={15} c={C.txt} w={600}>{loin ? 'objet à l’infini' : `point A à ${M.distTexte(D)}`} (distance pas à l’échelle)</Txt>}
      <g><line x1={12} y1={20} x2={77} y2={20} stroke={C.txt} strokeWidth="3" /><line x1={12} y1={14} x2={12} y2={26} stroke={C.txt} strokeWidth="2" /><line x1={77} y1={14} x2={77} y2={26} stroke={C.txt} strokeWidth="2" /><Txt x={84} y={25} a="start" s={14} c={C.txt}>5{NB}mm (œil)</Txt></g>
    </svg>);
}

// ───────────── Persistance rétinienne : éclairs reçus et sensation (chronogramme) ─────────────
export function Persistance({ f, tau = M.TAU_PERSIST }) {
  const W = 480, H = 214, x0 = 20, x1 = 466, tmax = 300, Xt = t => x0 + (x1 - x0) * t / tmax;
  const T = 1000 / f, eclairs = []; for (let t = 10; t < tmax; t += T) eclairs.push(t);
  const zones = []; eclairs.forEach(t => { const a = t, b = Math.min(tmax, t + tau); if (zones.length && a <= zones[zones.length - 1][1]) zones[zones.length - 1][1] = b; else zones.push([a, b]); });
  const cont = M.continue_(f);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={stl()} role="img" aria-label={`Chronogramme sur 300 millisecondes : ${eclairs.length} éclairs brefs, un toutes les ${nb(T, 0)} millisecondes. La sensation dure environ ${tau} millisecondes après chaque éclair : elle est ${cont ? 'continue' : 'hachée, avec des trous'}.`}>
      <Txt x={x0} y={22} a="start" c="#b45309">lumière reçue par l’œil (éclairs)</Txt>
      <line x1={x0} y1={74} x2={x1} y2={74} stroke="#94a3b8" strokeWidth="1.5" />
      {eclairs.map((t, i) => <rect key={i} x={Xt(t)} y={34} width={Math.max(3, Xt(t + 4) - Xt(t))} height={40} fill="#f59e0b" />)}
      <Txt x={x0} y={104} a="start" c={C.img}>sensation (ce que l’on voit)</Txt>
      <line x1={x0} y1={156} x2={x1} y2={156} stroke="#94a3b8" strokeWidth="1.5" />
      {zones.map(([a, b], i) => <rect key={i} x={Xt(a)} y={116} width={Xt(b) - Xt(a)} height={40} rx="4" fill={C.img} opacity="0.75" />)}
      {[0, 50, 100, 150, 200, 250, 300].map(t => <g key={t}><line x1={Xt(t)} y1={158} x2={Xt(t)} y2={166} stroke="#64748b" strokeWidth="1.5" /><Txt x={Xt(t)} y={184} s={14} c={C.txt} w={600}>{t}</Txt></g>)}
      <Txt x={x1} y={206} a="end" s={14} c={C.txt} w={600}>temps (ms)</Txt>
      <Txt x={x0} y={206} a="start" s={15} c={cont ? C.img : C.flou}>{cont ? 'image vue en continu' : 'image vue hachée'}</Txt>
    </svg>);
}

// ───────────── Maquette d'œil réduit sur un banc (parcours 2) ─────────────
export function SceneMaquette() {
  return (
    <svg viewBox="0 0 480 200" style={stl()} role="img" aria-label="Maquette d’œil réduit sur un banc d’optique : un diaphragme, une lentille convergente et un écran blanc qui peut glisser le long du banc.">
      <rect x="20" y="132" width="440" height="14" rx="4" fill="#cbd5e1" stroke="#94a3b8" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <line key={i} x1={40 + 40 * i} y1="132" x2={40 + 40 * i} y2="140" stroke="#64748b" strokeWidth="1.5" />)}
      <line x1="30" y1="86" x2="450" y2="86" stroke={C.axe} strokeWidth="1.4" strokeDasharray="8 5" />
      <rect x="140" y="40" width="10" height="92" rx="3" fill={C.iris} /><rect x="140" y="80" width="10" height="12" fill="white" />
      <Lentille x={210} y0={86} h={40} c={C.lent} />
      <rect x="350" y="34" width="12" height="98" rx="3" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
      <path d="M330,166 l-14,0 m14,0 l-6,-5 m6,5 l-6,5 M382,166 l14,0 m-14,0 l6,-5 m-6,5 l6,5" fill="none" stroke="#ea580c" strokeWidth="2.4" strokeLinecap="round" />
      <Txt x={356} y={192} s={15} c="#ea580c">l’écran glisse</Txt>
      <Txt x={145} y={28} s={15}>diaphragme</Txt><Txt x={232} y={28} a="start" s={15} c={C.lent}>lentille</Txt><Txt x={356} y={24} s={15} c="#475569">écran</Txt>
    </svg>);
}

// ───────────── Cartes « À retenir » (viewBox de 300, textes de 13 à 16) ─────────────
const cs = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto 6px', background: 'white', borderRadius: 8 };
const Tc = ({ x, y, children, s = 14, c = C.encre, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c}>{children}</text>;
// mini-faisceau d'un point de l'axe à travers une lentille (unités du dessin) : xo objet (null = infini), xl lentille, xr rétine, f focale (unités), hp demi-pupille
function Mini({ xo, xl, xr, y0, f, hp = 16, D = 200, couleurImg }) {
  const ps = [hp, -hp].map(yl => { const pIn = xo === null ? 0 : yl / D, pOut = pIn - yl / f; return { yl, yR: yl + pOut * (xr - xl) }; });
  const v = 1 / f - (xo === null ? 0 : 1 / D), xi = v > 0 ? xl + 1 / v : null, net = xi !== null && Math.abs(xi - xr) < 2;
  return (<g>
    <line x1={8} y1={y0} x2={292} y2={y0} stroke={C.axe} strokeWidth="1.1" strokeDasharray="5 4" />
    {ps.map((p, i) => <g key={i}>
      <line x1={xo === null ? 14 : xo} y1={xo === null ? y0 - p.yl : y0} x2={xl} y2={y0 - p.yl} stroke={C.bord} strokeWidth="2.2" />
      <line x1={xl} y1={y0 - p.yl} x2={xr} y2={y0 - p.yR} stroke={C.bord} strokeWidth="2.2" />
      {xi !== null && xi > xr + 2 && xi < 292 && <line x1={xr} y1={y0 - p.yR} x2={xi} y2={y0} stroke={C.bord} strokeWidth="1.8" strokeDasharray="3 3" />}
    </g>)}
    {xo !== null && <circle cx={xo} cy={y0} r="4" fill={C.obj} />}
    <Lentille x={xl} y0={y0} h={24} c={C.lent} w={3} />
    <line x1={xr} y1={y0 - 28} x2={xr} y2={y0 + 28} stroke={C.ret} strokeWidth="5" />
    {net ? <circle cx={xr} cy={y0} r="5" fill={couleurImg || C.img} /> : <line x1={xr} y1={y0 - ps[0].yR} x2={xr} y2={y0 - ps[1].yR} stroke={C.flou} strokeWidth="6" />}
  </g>);
}
// Carte 1 : œil réduit et vision nette
export function CarteModele() {
  return (
    <svg viewBox="0 0 300 228" style={cs} role="img" aria-label="Œil réduit : un diaphragme (l’iris), une lentille convergente (cornée et cristallin) et un écran (la rétine). Un point est vu net quand les rayons qui en viennent se rejoignent sur la rétine.">
      <rect x="150" y="34" width="6" height="26" fill={C.iris} /><rect x="150" y="96" width="6" height="26" fill={C.iris} />
      <Mini xo={30} xl={150} xr={252} y0={78} f={1 / (1 / 102 + 1 / 120)} D={120} />
      <Tc x={153} y={24} s={13.5} c={C.lent}>cornée + cristallin</Tc><Tc x={252} y={138} s={13.5} c={C.ret}>rétine</Tc><Tc x={30} y={100} s={13.5}>A</Tc><Tc x={110} y={138} s={13.5} c={C.iris}>iris</Tc>
      <rect x="6" y="152" width="288" height="68" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <Tc x={150} y={176} s={15} c="#15803d">Vu net : l’image se forme</Tc><Tc x={150} y={196} s={15} c="#15803d">sur la rétine</Tc><Tc x={150} y={213} s={13} c={C.txt} w={500}>lentille convergente + diaphragme + écran</Tc>
    </svg>);
}
// Carte 2 : accommodation
export function CarteAccommodation() {
  return (
    <svg viewBox="0 0 300 268" style={cs} role="img" aria-label="En haut, œil au repos et objet très loin : le foyer image est sur la rétine, la distance focale égale la distance cristallin-rétine. En bas, objet proche : le cristallin se bombe, il devient plus convergent, sa distance focale diminue et l’image revient sur la rétine. Un œil normal voit net de 25 centimètres environ (punctum proximum) à l’infini (punctum remotum).">
      <Tc x={150} y={20} s={14}>Au repos, objet à l’infini : F′ sur la rétine</Tc>
      <Mini xo={null} xl={150} xr={252} y0={64} f={102} />
      <Tc x={150} y={120} s={14}>Objet proche : le cristallin se bombe</Tc>
      <Mini xo={40} xl={150} xr={252} y0={164} f={1 / (1 / 102 + 1 / 110)} D={110} />
      <rect x="6" y="200" width="288" height="62" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <Tc x={150} y={222} s={14.5} c="#15803d">accommoder : f′ diminue</Tc><Tc x={150} y={242} s={13.5} c={C.txt} w={500}>œil normal : net de 25 cm environ</Tc><Tc x={150} y={257} s={13.5} c={C.txt} w={500}>(punctum proximum) à l’infini</Tc>
    </svg>);
}
// Carte 3 : myopie, hypermétropie et correction
export function CarteDefauts() {
  return (
    <svg viewBox="0 0 300 276" style={cs} role="img" aria-label="Œil myope, trop long : au repos, l’image d’un objet lointain se forme devant la rétine ; il voit mal de loin ; on le corrige avec une lentille divergente. Œil hypermétrope, trop court : l’image se formerait derrière la rétine ; il accommode même pour voir loin et voit mal de près ; on le corrige avec une lentille convergente.">
      <Tc x={150} y={20} s={14.5}>Myope (œil trop long)</Tc>
      <Mini xo={null} xl={110} xr={236} y0={60} f={102} />
      <Tc x={150} y={106} s={13.5} c={C.txt} w={500}>image devant la rétine : flou de loin</Tc>
      <Tc x={150} y={136} s={14.5}>Hypermétrope (œil trop court)</Tc>
      <Mini xo={null} xl={110} xr={196} y0={176} f={102} />
      <Tc x={150} y={222} s={13.5} c={C.txt} w={500}>au repos, image derrière la rétine : flou de près</Tc>
      <rect x="6" y="230" width="288" height="42" rx="10" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="1.5" />
      <Tc x={150} y={248} s={13.5} c="#7c3aed">myope : lentille divergente</Tc><Tc x={150} y={265} s={13.5} c="#7c3aed">hypermétrope : lentille convergente</Tc>
    </svg>);
}
// Carte 4 : persistance rétinienne
export function CartePersistance() {
  const Xt = t => 20 + 260 * t / 200;
  const ecl = [10, 50, 90, 130, 170];
  return (
    <svg viewBox="0 0 300 206" style={cs} role="img" aria-label="Des éclairs brefs toutes les 40 millisecondes : la sensation dure environ 50 millisecondes après chaque éclair, elle ne s’interrompt pas : on voit une image continue. Il faut au moins 20 images par seconde environ.">
      <Tc x={20} y={20} a="start" s={13.5} c="#b45309">éclairs reçus</Tc>
      {ecl.map(t => <rect key={t} x={Xt(t)} y={28} width="4" height="26" fill="#f59e0b" />)}
      <line x1={20} y1={54} x2={280} y2={54} stroke="#94a3b8" />
      <Tc x={20} y={80} a="start" s={13.5} c={C.img}>sensation : environ 50 ms par éclair</Tc>
      <rect x={Xt(10)} y={88} width={Xt(200) - Xt(10)} height="26" rx="4" fill={C.img} opacity="0.75" />
      <line x1={20} y1={114} x2={280} y2={114} stroke="#94a3b8" />
      <rect x="6" y="128" width="288" height="72" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <Tc x={150} y={150} s={14.5} c="#15803d">persistance rétinienne ≈ 50 ms</Tc><Tc x={150} y={170} s={13.5} c={C.txt} w={500}>au moins 20 images par seconde :</Tc><Tc x={150} y={188} s={13.5} c={C.txt} w={500}>cinéma, écrans, dessin animé</Tc>
    </svg>);
}
