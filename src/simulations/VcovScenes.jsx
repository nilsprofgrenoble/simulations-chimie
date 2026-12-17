// Scènes de la simulation 444 « Solvants : volatilité, séchage et COV » :
//  • FilmVernis : coupe d'un film de vernis sur une planche ; les molécules de chaque solvant quittent le film (couleur = léger, moyen, lourd),
//    le film s'amincit, devient trouble si la résine précipite ; barre de composition à deux poignées (exploration) ;
//  • GrapheSechage : masse de chaque solvant restant (ou épaisseur du film) en fonction du temps, repères « sec au toucher » et « sec à cœur » ;
//  • schémas du parcours et des cartes : deux gouttes, thermobalance (t₉₀), échelle des taux d'évaporation, blanchiment, solvant de queue, tri des COV, composition.
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";
import * as M from "./vcovModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const rnd0 = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const coulDe = id => M.COUL_CLASSE[M.classe(M.SOLVANTS[id].E)];
const nb1 = v => M.nbf(v, v < 10 ? 1 : 0);

const { imageA, flux } = M;

// ---------- film de vernis ----------
const FB = { x0: 22, x1: 498, bois: 182, h0: 78 };                    // bois en haut à y = 182 ; film humide de 78 px
const BAR = { x0: 46, x1: 474, y: 240, h: 26 };
// sim : résultat de M.secher ; t : instant simulé (min) ; ta : temps d'animation (s, pour les molécules qui s'envolent)
// compo : { ids:[3], m:[3] } ; onCompo({ m:[3] }) : poignées de la barre ; onAppliquer : clic sur le film ; air : 1 ou 2
export function FilmVernis({ sim, t, ta = 0, etroit = false, onCompo, onAppliquer, invite = false, air = 1 }) {
  const im = imageA(sim, t), fx = flux(sim, t), ids = sim.ids;
  const f = etroit ? 1.25 : 1, poign = !!onCompo, H = poign ? (etroit ? 336 : 318) : 222;
  const e = im.e, yTop = FB.bois - FB.h0 * e, hF = FB.bois - yTop;
  const trouble = im.trouble;
  const total0 = sim.images[0].ms;
  // molécules dans le film (au plus 60) : nombre proportionnel à la masse restante
  const dots = [];
  ids.forEach((id, k) => {
    const n = Math.round(54 * im.m[k] / Math.max(1, total0));
    for (let j = 0; j < n; j++) {
      const q = k * 97 + j;
      dots.push(<circle key={`d${q}`} cx={FB.x0 + 10 + (FB.x1 - FB.x0 - 20) * rnd0(q + 3)} cy={yTop + 5 + Math.max(0, hF - 10) * rnd0(q + 17)} r={3.4} fill={coulDe(id)} stroke="#fff" strokeWidth=".8"/>);
    }
  });
  // molécules qui s'envolent : nombre proportionnel au flux
  const envol = [];
  ids.forEach((id, k) => {
    const n = Math.min(14, Math.round(fx[k] * 5 / air));
    for (let j = 0; j < n; j++) {
      const q = k * 53 + j, ph = (ta * (0.55 + 0.25 * rnd0(q + 5)) + rnd0(q + 11)) % 1;
      const x = FB.x0 + 20 + (FB.x1 - FB.x0 - 40) * rnd0(q + 29) + (air > 1 ? 70 * ph : 10 * Math.sin(ph * 7 + q));
      const y = yTop - 4 - ph * (yTop - 36);
      envol.push(<circle key={`v${q}`} cx={Math.min(FB.x1 - 6, x)} cy={y} r={3.4} fill={coulDe(id)} opacity={0.95 - 0.8 * ph}/>);
    }
  });
  // chaînes de résine : lignes ondulées grises dans le film
  const chaines = Array.from({ length: 6 }, (_, j) => {
    const y = yTop + hF * (0.18 + 0.66 * j / 5);
    const pts = Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'} ${(FB.x0 + 8 + i * (FB.x1 - FB.x0 - 16) / 24).toFixed(1)} ${(y + Math.min(5, hF * 0.08) * Math.sin(i * 1.3 + j * 2)).toFixed(1)}`).join(' ');
    return <path key={`c${j}`} d={pts} fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" opacity=".8"/>;
  });
  const mtot = 70, gX = m => BAR.x0 + (BAR.x1 - BAR.x0) * m / mtot;
  const coupures = [im && sim.images[0].m[0], sim.images[0].m[0] + sim.images[0].m[1]];
  const glisser = (k, ev) => {
    const { X } = coordSvg(ev.currentTarget.ownerSVGElement, ev), gm = Math.round((X - BAR.x0) / (BAR.x1 - BAR.x0) * mtot);
    const [a, , c] = sim.images[0].m;
    if (k === 0) { const na = Math.max(5, Math.min(mtot - 5 - c, gm)); onCompo({ m: [na, mtot - na - c, c] }); }
    else { const g2 = Math.max(a + 5, Math.min(mtot - 5, gm)); onCompo({ m: [a, g2 - a, mtot - g2] }); }
  };
  const clavier = (k, ev) => {
    const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0;
    if (!d) return; ev.preventDefault();
    const [a, b, c] = sim.images[0].m;
    if (k === 0) { const na = Math.max(5, Math.min(mtot - 5 - c, a + d)); onCompo({ m: [na, mtot - na - c, c] }); }
    else { const g2 = Math.max(a + 5, Math.min(mtot - 5, a + b + d)); onCompo({ m: [a, g2 - a, mtot - g2] }); }
  };
  const etat = M.etatFilm(im.s);
  return (
    <svg viewBox={etroit ? `0 -44 520 ${H + 44}` : `0 0 520 ${H}`} style={{ ...cadre, maxWidth: 500, userSelect: 'none' }} role="img"
      aria-label={`Coupe d’un film de vernis sur une planche, au bout de ${Math.round(t)} min : ${etat}${trouble ? ', film trouble (la résine précipite)' : ''}. Solvants restants : ${ids.map((id, k) => `${M.SOLVANTS[id].nom} ${nb1(im.m[k])} g`).join(', ')} pour 100 g de vernis appliqué.`}>
      <defs>
        <linearGradient id="vcov-bois" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d6a56b"/><stop offset="1" stopColor="#a16207"/></linearGradient>
        <linearGradient id="vcov-film" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fef3c7" stopOpacity=".95"/><stop offset="1" stopColor="#fde68a" stopOpacity=".95"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="520" height={FB.bois} fill="#f8fafc"/>
      <Tx x={506} y={24} a="end" s={13.5 * f} c={GRIS} w={600}>{air > 1 ? 'air ventilé →' : 'air calme'}</Tx>
      {envol}
      {/* film */}
      <rect x={FB.x0} y={yTop} width={FB.x1 - FB.x0} height={hF} rx="4" fill="url(#vcov-film)" stroke="#d97706" strokeWidth="1.4"/>
      {chaines}{dots}
      {trouble && <g><rect x={FB.x0} y={yTop} width={FB.x1 - FB.x0} height={hF} rx="4" fill="#fff" opacity=".62"/>
        {Array.from({ length: 40 }, (_, j) => <circle key={j} cx={FB.x0 + 8 + (FB.x1 - FB.x0 - 16) * rnd0(j + 300)} cy={yTop + 3 + Math.max(0, hF - 6) * rnd0(j + 400)} r="2" fill="#e2e8f0"/>)}</g>}
      {onAppliquer && <rect x={FB.x0} y={yTop - 10} width={FB.x1 - FB.x0} height={hF + 10} fill="transparent" style={{ cursor: 'pointer' }} onClick={onAppliquer}><title>Appliquer une nouvelle couche</title></rect>}
      {/* planche */}
      <rect x={FB.x0 - 10} y={FB.bois} width={FB.x1 - FB.x0 + 20} height="30" rx="4" fill="url(#vcov-bois)"/>
      {[8, 18].map(d => <path key={d} d={`M ${FB.x0} ${FB.bois + d} Q 140 ${FB.bois + d - 5} 260 ${FB.bois + d} T ${FB.x1} ${FB.bois + d}`} fill="none" stroke="#92400e" strokeWidth="1" opacity=".5"/>)}
      {/* épaisseur */}
      <line x1={FB.x1 + 8} x2={FB.x1 + 8} y1={yTop} y2={FB.bois} stroke={INK} strokeWidth="1.4"/>
      <line x1={FB.x1 + 4} x2={FB.x1 + 12} y1={yTop} y2={yTop} stroke={INK} strokeWidth="1.4"/>
      <Tx x={FB.x1 - 2} y={Math.max(yTop - 8, 44)} a="end" s={13 * f} c={trouble ? ROUGE : '#92400e'}>{trouble ? 'film trouble' : `épaisseur : ${Math.round(100 * e)} %`}</Tx>
      {!poign && <Tx x={260} y={FB.bois + 26} s={13 * f} c="#fff" h={false} w={700}>planche</Tx>}
      {poign && <g>
        <Tx x={BAR.x0} y={BAR.y - 8} a="start" s={13 * f} c={GRIS} w={600}>{etroit ? '70 g de solvants : faites glisser' : '70 g de solvants pour 30 g de résine : faites glisser les poignées'}</Tx>
        {ids.map((id, k) => {
          const a0 = k === 0 ? 0 : k === 1 ? sim.images[0].m[0] : sim.images[0].m[0] + sim.images[0].m[1], w = sim.images[0].m[k];
          return <g key={id}><rect x={gX(a0)} y={BAR.y} width={gX(a0 + w) - gX(a0)} height={BAR.h} fill={coulDe(id)} opacity=".88"/>
            <Tx x={(gX(a0) + gX(a0 + w)) / 2} y={BAR.y + BAR.h + 20 * f} s={12.5 * f} c={coulDe(id)}>{etroit ? M.NOM_CLASSE[M.classe(M.SOLVANTS[id].E)] : M.SOLVANTS[id].court}</Tx>
            <Tx x={(gX(a0) + gX(a0 + w)) / 2} y={BAR.y + BAR.h + 38 * f} s={12.5 * f} c={GRIS} w={600}>{`${w}\u00a0g`}</Tx></g>;
        })}
        <rect x={BAR.x0} y={BAR.y} width={BAR.x1 - BAR.x0} height={BAR.h} fill="none" stroke={INK} strokeWidth="1.2"/>
        {coupures.map((m, k) => <g key={k} role="slider" tabIndex={0} aria-label={k === 0 ? 'Partage entre le solvant léger et le solvant moyen' : 'Partage entre le solvant moyen et le solvant lourd'}
          aria-valuemin={5} aria-valuemax={65} aria-valuenow={m} aria-valuetext={`${m} grammes`} className="vcov-poignee"
          onKeyDown={ev => clavier(k, ev)} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); glisser(k, ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) glisser(k, ev); }}>
          <rect x={gX(m) - (etroit ? 34 : 22)} y={BAR.y - (etroit ? 34 : 16)} width={etroit ? 68 : 44} height={BAR.h + (etroit ? 68 : 32)} fill="transparent"/>
          {invite && <circle className="vcov-pulse" cx={gX(m)} cy={BAR.y + BAR.h / 2} r={etroit ? 24 : 18} fill="none" stroke={ORANGE} strokeWidth="3"/>}
          <line x1={gX(m)} x2={gX(m)} y1={BAR.y - 6} y2={BAR.y + BAR.h + 6} stroke={INK} strokeWidth="3"/>
          <circle className="vcov-anneau" cx={gX(m)} cy={BAR.y + BAR.h / 2} r={etroit ? 16 : 10} fill="#fff" stroke={INK} strokeWidth="2.5"/>
          <path d={`M ${gX(m) - (etroit ? 6 : 4)} ${BAR.y + BAR.h / 2} l -4 0 M ${gX(m) + (etroit ? 6 : 4)} ${BAR.y + BAR.h / 2} l 4 0`} stroke={INK} strokeWidth="2"/>
        </g>)}
      </g>}
    </svg>);
}
export const LegendeClasses = () => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', fontSize: 13.5, color: KIT.txt, margin: '4px 6px 0', justifyContent: 'center' }}>
    {['leger', 'moyen', 'lourd'].map(c => <span key={c}><span style={{ display: 'inline-block', width: 11, height: 11, borderRadius: 6, background: M.COUL_CLASSE[c], verticalAlign: 'middle', marginRight: 4 }}/>solvant {M.NOM_CLASSE[c]}</span>)}
    <span><span style={{ display: 'inline-block', width: 18, height: 3, background: '#94a3b8', verticalAlign: 'middle', marginRight: 4 }}/>résine</span>
  </div>);

// ---------- graphique du séchage ----------
const GX = { x0: 58, x1: 500, y0: 236, y1: 26 };
const pasAxe = T => (T <= 30 ? 5 : T <= 60 ? 10 : T <= 120 ? 20 : T <= 180 ? 30 : 60);
const tAxe = sim => { const T = Math.max(10, sim.tFin); const p = pasAxe(T); return Math.ceil(T / p) * p; };
// mode : 'masses' (masse de chaque solvant) ou 'epaisseur' (épaisseur du film et états) ; t : instant (min), null = courbes entières
export function GrapheSechage({ sim, t = null, mode = 'masses', etroit = false, titre }) {
  const f = etroit ? 1.3 : 1, T = tAxe(sim), p = pasAxe(T);
  const gx = x => GX.x0 + (GX.x1 - GX.x0) * Math.min(x, T) / T;
  const yMax = mode === 'masses' ? 70 : 100, gy = v => GX.y0 - (GX.y0 - GX.y1) * v / yMax;
  const tc = t === null ? sim.tFin : Math.min(t, sim.tFin);
  const pas = Math.max(1, Math.floor(sim.images.length / 240));
  const pts = sim.images.filter((im, i) => i % pas === 0 && im.t <= tc + 1e-9);
  const courbe = val => pts.map((im, i) => `${i ? 'L' : 'M'} ${gx(im.t).toFixed(1)} ${gy(val(im)).toFixed(1)}`).join(' ');
  const tTrouble = (sim.images.find(im => im.trouble) || {}).t;
  const bandes = mode === 'epaisseur' ? [[0, (sim.images.find(im => im.s <= 0.45) || { t: T }).t, '#dbeafe', 'humide'], [(sim.images.find(im => im.s <= 0.45) || { t: T }).t, sim.tToucher ?? T, '#fef3c7', 's’épaissit'], [sim.tToucher ?? T, sim.tSec ?? T, '#dcfce7', 'sec au toucher'], [sim.tSec ?? T, T, '#f1f5f9', 'sec']] : [];
  const imc = imageA(sim, tc);
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit ? '0 -44 520 324' : '0 0 520 280'} style={{ ...cadre, maxWidth: 500 }} role="img" aria-label={mode === 'masses'
        ? `Graphique : masse de chaque solvant restant dans le film en fonction du temps, de 0 à ${T} min. ${sim.ids.map((id, k) => `${M.SOLVANTS[id].nom} : ${nb1(imc.m[k])} g`).join(' ; ')} au bout de ${Math.round(tc)} min.${sim.tToucher !== null ? ` Sec au toucher vers ${Math.round(sim.tToucher)} min.` : ''}`
        : `Graphique : épaisseur du film en fonction du temps, de 100 % à ${Math.round(100 * sim.images.at(-1).e)} % ; périodes humide, s’épaissit, sec au toucher puis sec.`}>
        {bandes.map(([a, b, c, nom]) => b > a && <g key={nom}><rect x={gx(a)} y={GX.y1} width={Math.max(0, gx(b) - gx(a))} height={GX.y0 - GX.y1} fill={c}/>
          {gx(b) - gx(a) > 56 * f && <Tx x={(gx(a) + gx(b)) / 2} y={GX.y1 + 18 * f} s={12 * f} c={GRIS} w={600}>{nom}</Tx>}</g>)}
        {(mode === 'masses' ? [0, 10, 20, 30, 40, 50, 60, 70] : [0, 25, 50, 75, 100]).map(v => <g key={v}><line x1={GX.x0} x2={GX.x1} y1={gy(v)} y2={gy(v)} stroke="#e2e8f0"/>{(mode !== 'masses' || v % 20 === 0 || v === 70) && <Tx x={GX.x0 - 6} y={gy(v) + 5} a="end" s={12.5 * f} w={600} c={GRIS}>{v}</Tx>}</g>)}
        {Array.from({ length: T / p + 1 }, (_, i) => i * p).filter((v, i, a) => !etroit || i % 2 === 0 || i === a.length - 1).map(v => <Tx key={v} x={gx(v)} y={GX.y0 + 20} s={12.5 * f} w={600} c={GRIS}>{v}</Tx>)}
        <line x1={GX.x0} x2={GX.x1} y1={GX.y0} y2={GX.y0} stroke={GRIS} strokeWidth="1.6"/><line x1={GX.x0} x2={GX.x0} y1={GX.y0} y2={GX.y1 - 6} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={GX.x1} y={GX.y0 + 40} a="end" s={12.5 * f} w={600} c={GRIS}>t (min)</Tx>
        <Tx x={GX.x0 + 6} y={GX.y1 - (etroit ? 22 : 10)} a="start" s={12.5 * f} w={600} c={GRIS}>{mode === 'masses' ? 'masse restante (g)' : 'épaisseur du film (% de l’épaisseur humide)'}</Tx>
        {mode === 'masses' && tTrouble !== undefined && tTrouble <= tc && <g><line x1={gx(tTrouble)} x2={gx(tTrouble)} y1={GX.y1} y2={GX.y0} stroke={ROUGE} strokeWidth="2" strokeDasharray="5 4"/><Tx x={gx(tTrouble) + 5} y={GX.y1 + 16} a="start" s={12 * f} c={ROUGE}>la résine précipite</Tx></g>}
        {mode === 'masses' && sim.tToucher !== null && sim.tToucher <= tc && <g><line x1={gx(sim.tToucher)} x2={gx(sim.tToucher)} y1={GX.y1 + 22} y2={GX.y0} stroke={VERT} strokeWidth="2" strokeDasharray="3 4"/><Tx x={gx(sim.tToucher) + 5} y={GX.y1 + 36 * f} a="start" s={12 * f} c={VERT}>sec au toucher</Tx></g>}
        {mode === 'masses' ? sim.ids.map((id, k) => <path key={id} d={courbe(im => im.m[k])} fill="none" stroke={coulDe(id)} strokeWidth="3" strokeLinecap="round"/>)
          : <path d={courbe(im => 100 * im.e)} fill="none" stroke="#b45309" strokeWidth="3.2" strokeLinecap="round"/>}
        {t !== null && (mode === 'masses' ? sim.ids.map((id, k) => <circle key={id} cx={gx(tc)} cy={gy(imc.m[k])} r="4.5" fill={coulDe(id)}/>) : <circle cx={gx(tc)} cy={gy(100 * imc.e)} r="5" fill="#b45309"/>)}
      </svg>
      {mode === 'masses' && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', fontSize: 13.5, color: KIT.txt, margin: '4px 6px 0' }}>
        {sim.ids.map(id => <span key={id}><span style={{ display: 'inline-block', width: 18, height: 3, background: coulDe(id), verticalAlign: 'middle', marginRight: 4 }}/>{M.SOLVANTS[id].nom} (E = {M.nbf(M.SOLVANTS[id].E, M.SOLVANTS[id].E < 0.1 ? 2 : 1)})</span>)}
      </div>}
    </div>);
}

// ---------- deux gouttes à 20 °C ----------
// p : avancement de 0 à 1 (animation)
export function SvgGouttes({ p = 0.6, etroit = false }) {
  const f = etroit ? 1.25 : 1;
  const r1 = 34 * Math.max(0, 1 - 1.25 * p), r2 = 34 * (1 - 0.06 * p);
  const goutte = (cx, r, c) => r > 0.5 ? <path d={`M ${cx - r} 150 Q ${cx - r} ${150 - r * 0.7} ${cx} ${150 - r * 0.75} Q ${cx + r} ${150 - r * 0.7} ${cx + r} 150 Z`} fill={c} opacity=".75" stroke={c} strokeWidth="1.5"/> : null;
  const verre = cx => <path d={`M ${cx - 70} 140 Q ${cx} 172 ${cx + 70} 140`} fill="none" stroke="#64748b" strokeWidth="2.4"/>;
  return (
    <svg viewBox={etroit ? '0 -40 440 270' : '0 0 440 230'} style={{ ...cadre, maxWidth: 460 }} role="img" aria-label={`Deux gouttes de même volume posées à 20 °C sur des verres de montre : la goutte d’acétone (température d’ébullition 56 °C) ${p > 0.75 ? 'a disparu' : 'diminue vite'}, celle de 2-butoxyéthanol (171 °C) a à peine changé.`}>
      <Tx x={220} y={28} s={14.5 * f}>{`Deux gouttes à 20 °C, au bout de ${Math.round(10 * p)} min`}</Tx>
      {verre(115)}{verre(325)}
      {goutte(115, r1, ORANGE)}{goutte(325, r2, VIOLET)}
      {r1 > 0.5 && Array.from({ length: 6 }, (_, i) => <Fl key={i} x1={95 + i * 8} y1={110 - 10 * rnd0(i)} x2={95 + i * 8} y2={78 - 10 * rnd0(i)} c={ORANGE} w={1.8} t={6}/>)}
      <Tx x={115} y={196} s={14 * f} c={ORANGE}>acétone</Tx>
      <Tx x={115} y={218} s={12.5 * f} c={GRIS} w={600}>bout à 56 °C</Tx>
      <Tx x={325} y={196} s={14 * f} c={VIOLET}>2-butoxyéthanol</Tx>
      <Tx x={325} y={218} s={12.5 * f} c={GRIS} w={600}>bout à 171 °C</Tx>
    </svg>);
}

// ---------- thermobalance : masse (%) en fonction du temps, t₉₀ ----------
// solv : [{ nom, t90, c }] ; carte : version réduite
export function SvgThermobalance({ solv, carte = false, etroit = false, tMax = 600 }) {
  const W = carte ? 300 : 480, H = carte ? 200 : 260, x0 = carte ? 40 : 58, x1 = W - 14, y0 = H - (carte ? 34 : 40), y1 = 24;
  const s = (carte ? 12.5 : 13) * (etroit && !carte ? 1.3 : 1);
  const gx = t => x0 + (x1 - x0) * t / tMax, gy = v => y0 - (y0 - y1) * v / 100;
  return (
    <svg viewBox={etroit && !carte ? `0 -44 ${W} ${H + 44}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label={`Masse restante (en % de la masse initiale) en fonction du temps pour ${solv.map(o => `${o.nom} (t₉₀ = ${o.t90} s)`).join(' et ')} : t₉₀ est la durée pour que 90 % de la masse s’évapore, la courbe passe alors à 10 %.`}>
      {[0, 10, 50, 100].map(v => <g key={v}><line x1={x0} x2={x1} y1={gy(v)} y2={gy(v)} stroke={v === 10 ? ORANGE : '#e2e8f0'} strokeDasharray={v === 10 ? '5 4' : undefined} strokeWidth={v === 10 ? 1.6 : 1}/><Tx x={x0 - 6} y={gy(v) + 4.5} a="end" s={s} w={600} c={v === 10 ? ORANGE : GRIS}>{v}</Tx></g>)}
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.6"/>
      <Tx x={x0 + 4} y={y1 - 8} a="start" s={s} w={600} c={GRIS}>masse restante (%)</Tx>
      <Tx x={x1} y={H - 6} a="end" s={s} w={600} c={GRIS}>t (s)</Tx>
      {solv.map(o => { const tf = o.t90 / 0.9; return <g key={o.nom}>
        <path d={`M ${gx(0)} ${gy(100)} L ${gx(Math.min(tf, tMax))} ${gy(Math.max(0, 100 - 90 * Math.min(tf, tMax) / o.t90))}`} stroke={o.c} strokeWidth="3" fill="none" strokeLinecap="round"/>
        <line x1={gx(o.t90)} x2={gx(o.t90)} y1={gy(10)} y2={y0} stroke={o.c} strokeWidth="1.6" strokeDasharray="3 3"/>
        <circle cx={gx(o.t90)} cy={gy(10)} r="4.5" fill={o.c}/>
        <Tx x={gx(o.t90)} y={y0 + 16} s={s} c={o.c}>{carte ? 't₉₀' : `${o.t90} s`}</Tx>
        <Tx x={gx(o.t90) - 8} y={gy(10) - 10} a="end" s={s} c={o.c}>{o.nom}</Tx></g>; })}
    </svg>);
}

// ---------- échelle des taux d'évaporation ----------
// ids : solvants placés ; carte : version réduite ; marque : { E, nom } solvant à placer par l'élève (non placé)
export function SvgEchelleE({ ids = M.IDS, carte = false, etroit = false }) {
  const W = carte ? 300 : 500, H = carte ? 170 : (etroit ? 290 : 250), x0 = 20, x1 = W - 20, yA = carte ? 86 : 118;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.25 : 1);
  const lmin = Math.log10(0.05), lmax = Math.log10(10), gx = E => x0 + (x1 - x0) * (Math.log10(E) - lmin) / (lmax - lmin);
  const zones = [[0.05, M.SEUIL_LOURD, 'lourd'], [M.SEUIL_LOURD, M.SEUIL_LEGER, 'moyen'], [M.SEUIL_LEGER, 10, 'leger']];
  const places = ids.map(id => ({ id, x: gx(M.SOLVANTS[id].E) })).sort((a, b) => a.x - b.x);
  places.forEach((p, i) => { p.r = i % 2; });
  return (
    <svg viewBox={etroit && !carte ? `0 -36 ${W} ${H + 36}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label={`Échelle des taux d’évaporation E (acétate de butyle = 1), en graduation logarithmique de 0,05 à 10 : solvants lourds pour E < 0,8, moyens de 0,8 à 3, légers pour E > 3.${carte ? '' : ` Solvants placés : ${places.map(p => `${M.SOLVANTS[p.id].nom} (${M.nbf(M.SOLVANTS[p.id].E, M.SOLVANTS[p.id].E < 0.1 ? 2 : 1)})`).join(', ')}.`}`}>
      {zones.map(([a, b, c]) => <g key={c}><rect x={gx(a)} y={yA - 12} width={gx(b) - gx(a)} height="24" fill={M.COUL_CLASSE[c]} opacity=".22"/>
        <Tx x={(gx(a) + gx(b)) / 2} y={yA - 20} s={s + 1} c={M.COUL_CLASSE[c]}>{`${M.NOM_CLASSE[c]}s`}</Tx></g>)}
      <line x1={x0} x2={x1} y1={yA} y2={yA} stroke={INK} strokeWidth="2"/>
      {[0.1, 0.8, 3, 10].map(v => <g key={v}><line x1={gx(v)} x2={gx(v)} y1={yA - 6} y2={yA + 6} stroke={INK} strokeWidth="1.6"/><Tx x={gx(v)} y={yA + 24} s={s} w={600} c={v === 0.8 || v === 3 ? INK : GRIS}>{M.nbf(v, v < 1 ? 1 : 0)}</Tx></g>)}
      <Tx x={carte ? x1 : W / 2} y={carte ? yA + 44 : H - 8} a={carte ? "end" : "middle"} s={s} w={600} c={GRIS}>{carte ? 'E (acétate de butyle = 1)' : 'taux d’évaporation E (acétate de butyle = 1)'}</Tx>
      {!carte && places.map(p => { const yL = yA + 72 + p.r * 34 * (etroit ? 1.25 : 1); return <g key={p.id}>
        <line x1={p.x} x2={p.x} y1={yA + 8} y2={yL - 14} stroke={coulDe(p.id)} strokeWidth="1.4"/><circle cx={p.x} cy={yA} r="5.5" fill={coulDe(p.id)} stroke="#fff" strokeWidth="1.5"/>
        <Tx x={Math.max(x0 + 30, Math.min(x1 - 30, p.x))} y={yL} s={s - 0.5} c={coulDe(p.id)}>{M.SOLVANTS[p.id].court}</Tx></g>; })}
      {carte && <g><Tx x={gx(0.33)} y={yA + 64} s={12} c={VIOLET}>restent longtemps</Tx><Tx x={gx(5)} y={yA + 64} s={12} c={ORANGE}>partent vite</Tx></g>}
    </svg>);
}

// ---------- blanchiment par l'humidité ----------
export function SvgBlanchiment({ etroit = false }) {
  const f = etroit ? 1.25 : 1;
  return (
    <svg viewBox={etroit ? '0 -40 480 280' : '0 0 480 240'} style={{ ...cadre, maxWidth: 480 }} role="img" aria-label="Un solvant très léger s’évapore vite : l’évaporation prend de la chaleur au film, qui se refroidit ; la vapeur d’eau de l’air humide se condense alors en fines gouttelettes sur le film, qui blanchit.">
      <Tx x={240} y={26} s={14.5 * f}>Solvant très léger, air humide</Tx>
      <rect x="30" y="150" width="420" height="34" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4"/>
      <rect x="20" y="184" width="440" height="24" rx="4" fill="#c08a4b"/>
      {Array.from({ length: 10 }, (_, i) => <Fl key={i} x1={60 + i * 40} y1={146} x2={60 + i * 40} y2={92} c={ORANGE} w={2} t={7}/>)}
      <Tx x={150} y={76} s={13 * f} c={ORANGE}>le solvant part très vite…</Tx>
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={46 + i * 26} cy={142 - 6 * rnd0(i + 9)} r={3.2} fill="#fff" stroke="#0ea5e9" strokeWidth="1.4"/>)}
      <Tx x={330} y={110} s={13 * f} c="#0369a1">…le film se refroidit,</Tx>
      <Tx x={330} y={128} s={13 * f} c="#0369a1">l’eau de l’air s’y condense</Tx>
      <Tx x={240} y={230} s={12.5 * f} c={GRIS} w={600}>film froid et blanchi</Tx>
    </svg>);
}

// ---------- solvant de queue : film clair ou trouble ----------
export function SvgQueue({ carte = false, etroit = false }) {
  const W = carte ? 300 : 480, H = carte ? 190 : 230, s = (carte ? 12.5 : 13.5) * (etroit && !carte ? 1.25 : 1);
  const film = (x, w, trouble) => <g>
    <rect x={x} y={H - 70} width={w} height="30" rx="4" fill="#fde68a" stroke="#d97706" strokeWidth="1.2"/>
    {Array.from({ length: 3 }, (_, j) => <path key={j} d={`M ${x + 6} ${H - 63 + j * 8} q ${w / 6} -4 ${w / 3} 0 t ${w / 3} 0 t ${w / 3 - 12} 0`} fill="none" stroke="#94a3b8" strokeWidth="2"/>)}
    {trouble && <g><rect x={x} y={H - 70} width={w} height="30" rx="4" fill="#fff" opacity=".65"/>{Array.from({ length: 14 }, (_, j) => <circle key={j} cx={x + 6 + (w - 12) * rnd0(j + 70)} cy={H - 66 + 22 * rnd0(j + 90)} r="2.6" fill="#cbd5e1"/>)}</g>}
    <rect x={x - 8} y={H - 40} width={w + 16} height="14" rx="3" fill="#c08a4b"/></g>;
  const w = (W - 60) / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label="À gauche, le dernier solvant à partir dissout la résine : le film reste clair et brillant. À droite, le dernier solvant ne la dissout pas : la résine précipite avant la fin du séchage, le film devient trouble.">
      <Tx x={20 + w / 2} y={carte ? 24 : 30} s={s} c={VERT}>{carte ? 'dernier solvant :' : 'le dernier solvant'}</Tx>
      <Tx x={20 + w / 2} y={carte ? 42 : 50} s={s} c={VERT}>{carte ? 'bon solvant' : 'dissout la résine'}</Tx>
      <Tx x={40 + 1.5 * w} y={carte ? 24 : 30} s={s} c={ROUGE}>{carte ? 'dernier solvant :' : 'le dernier solvant'}</Tx>
      <Tx x={40 + 1.5 * w} y={carte ? 42 : 50} s={s} c={ROUGE}>{carte ? 'non-solvant' : 'ne la dissout pas'}</Tx>
      {film(20, w, false)}{film(40 + w, w, true)}
      <Tx x={20 + w / 2} y={H - 82} s={s} c={GRIS} w={600}>film clair</Tx>
      <Tx x={40 + 1.5 * w} y={H - 82} s={s} c={GRIS} w={600}>film trouble</Tx>
      <Tx x={W / 2} y={H - 8} s={s - 0.5} c={GRIS} w={600}>{carte ? 'la résine reste dissoute jusqu’au bout ?' : 'la résine doit rester dissoute jusqu’à la fin du séchage'}</Tx>
    </svg>);
}

// ---------- tri des COV ----------
export function SvgTriCOV({ carte = false, etroit = false }) {
  const W = carte ? 300 : 480, H = carte ? 210 : 250, s = (carte ? 12 : 13.5) * (etroit && !carte ? 1.2 : 1);
  const bx = (x, y, w, h, c, t1, t2) => <g><rect x={x} y={y} width={w} height={h} rx="8" fill="#fff" stroke={c} strokeWidth="2"/><Tx x={x + w / 2} y={y + h / 2 + (t2 ? -3 : 5)} s={s} c={c}>{t1}</Tx>{t2 && <Tx x={x + w / 2} y={y + h / 2 + 15} s={s} c={c}>{t2}</Tx>}</g>;
  const cx = W / 2, lw = carte ? 160 : 230;
  return (
    <svg viewBox={etroit && !carte ? `0 -40 ${W} ${H + 40}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 480 }} role="img" aria-label="Pour chaque constituant : est-il organique ? Sinon (eau, pigments minéraux), ce n’est pas un COV. S’il l’est, bout-il à 250 °C ou moins sous la pression normale ? Si oui, c’est un COV ; sinon (résine, plastifiant lourd), ce n’en est pas un.">
      {bx(cx - lw / 2, 10, lw, carte ? 34 : 40, INK, 'constituant organique ?')}
      {bx(cx - lw / 2, carte ? 84 : 100, lw, carte ? 40 : 46, INK, carte ? 'bout à 250 °C' : 'bout à 250 °C ou moins', carte ? 'ou moins ?' : 'sous 1,013 bar ?')}
      {bx(cx - lw / 2, carte ? 160 : 192, lw, carte ? 34 : 42, ORANGE, 'COV')}
      <Fl x1={cx} y1={carte ? 44 : 50} x2={cx} y2={carte ? 82 : 98} c={VERT}/><Tx x={cx + 8} y={carte ? 68 : 80} a="start" s={s} c={VERT}>oui</Tx>
      <Fl x1={cx} y1={carte ? 124 : 146} x2={cx} y2={carte ? 158 : 190} c={VERT}/><Tx x={cx + 8} y={carte ? 146 : 174} a="start" s={s} c={VERT}>oui</Tx>
      <Fl x1={cx - lw / 2} y1={carte ? 27 : 30} x2={carte ? 14 : 22} y2={carte ? 27 : 30} c={ROUGE}/>
      <Fl x1={cx + lw / 2} y1={carte ? 104 : 123} x2={W - (carte ? 14 : 22)} y2={carte ? 104 : 123} c={ROUGE}/>
      {!carte && <g><Tx x={18} y={62} a="start" s={12.5} c={ROUGE}>non : eau,</Tx><Tx x={18} y={78} a="start" s={12.5} c={ROUGE}>pigments minéraux</Tx>
        <Tx x={W - 18} y={152} a="end" s={12.5} c={ROUGE}>non : résine,</Tx><Tx x={W - 18} y={168} a="end" s={12.5} c={ROUGE}>plastifiant lourd</Tx></g>}
      {carte && <g><Tx x={14} y={50} a="start" s={12} c={ROUGE}>non</Tx><Tx x={W - 14} y={126} a="end" s={12} c={ROUGE}>non</Tx></g>}
    </svg>);
}

// ---------- composition d'un produit (barre empilée), COV en orange ----------
// constituants : [{ nom, m, organique, Teb }] ; cov : surligner les COV
export function SvgComposition({ constituants, cov = true, etroit = false, titre }) {
  const s = 13 * (etroit ? 1.25 : 1), mt = M.masseTotale(constituants), W = 480, x0 = 20, x1 = W - 20;
  const lignes = constituants.length, H = 70 + lignes * 22 * (etroit ? 1.25 : 1);
  const debuts = constituants.map((c, i) => constituants.slice(0, i).reduce((t, d) => t + d.m, 0));
  return (
    <svg viewBox={etroit ? `0 -40 ${W} ${H + 40}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: 480 }} role="img" aria-label={`${titre || 'Composition du produit'} : ${constituants.map(c => `${c.nom} ${M.nbf(c.m, 0)} g${cov && M.estCOV(c) ? ' (COV)' : ''}`).join(', ')}.`}>
      <Tx x={W / 2} y={20} s={s + 0.5}>{titre || 'Composition'}</Tx>
      {constituants.map((c, i) => { const x = x0 + (x1 - x0) * debuts[i] / mt, w = (x1 - x0) * c.m / mt; const col = cov && M.estCOV(c) ? ORANGE : ['#cbd5e1', '#94a3b8', '#e2e8f0', '#a5b4fc', '#bae6fd', '#d6d3d1'][i % 6];
        return <g key={c.nom}><rect x={x} y={30} width={w} height="22" fill={col} stroke="#fff" strokeWidth="1.5"/>
          <rect x={x0} y={66 + i * 22 * (etroit ? 1.25 : 1) - 10} width="12" height="12" rx="2" fill={col}/>
          <Tx x={x0 + 18} y={66 + i * 22 * (etroit ? 1.25 : 1)} a="start" s={s} w={600} c={cov && M.estCOV(c) ? '#c2410c' : INK}>{`${c.nom} : ${M.nbf(c.m, 0)}\u00a0g${c.Teb ? ` (bout à ${c.Teb}\u00a0°C)` : ''}`}</Tx></g>; })}
    </svg>);
}

// ---------- formule du taux d'évaporation (cartes) ----------
export function SvgFormuleE() {
  return (
    <svg viewBox="0 0 300 70" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="E égale t₉₀ de l’acétate de butyle divisé par t₉₀ du solvant.">
      <FormuleSvg x={150} y={42} s={16} parts={['E = ', { h: 't₉₀(acétate de butyle)', b: 't₉₀(solvant)' }]}/>
    </svg>);
}

// ---------- carte : séchage sélectif ----------
export function SvgSechageCarte() {
  const x0 = 36, x1 = 286, y0 = 160, y1 = 30, gx = t => x0 + (x1 - x0) * t, gy = v => y0 - (y0 - y1) * v;
  const c = (k, cl) => <path d={Array.from({ length: 41 }, (_, i) => { const t = i / 40; return `${i ? 'L' : 'M'} ${gx(t).toFixed(1)} ${gy(Math.max(0, 1 - k * t) ** 1.2).toFixed(1)}`; }).join(' ')} fill="none" stroke={M.COUL_CLASSE[cl]} strokeWidth="3"/>;
  return (
    <svg viewBox="0 0 300 200" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Masse restante de chaque solvant en fonction du temps : le solvant léger part d’abord, puis le moyen ; le lourd reste le dernier dans le film.">
      <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.5"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.5"/>
      <Tx x={x0 + 4} y={y1 - 14} a="start" s={12.5} w={600} c={GRIS}>masse restante</Tx>
      <Tx x={x1} y={y0 + 20} a="end" s={12.5} w={600} c={GRIS}>temps</Tx>
      {c(3.2, 'leger')}{c(1.4, 'moyen')}{c(0.55, 'lourd')}
      <Tx x={gx(0.12) + 8} y={gy(0.32)} a="start" s={12.5} c={ORANGE}>léger</Tx>
      <Tx x={gx(0.5)} y={gy(0.42)} a="start" s={12.5} c={BLEU}>moyen</Tx>
      <Tx x={gx(0.82)} y={gy(0.62)} a="middle" s={12.5} c={VIOLET}>lourd : le dernier</Tx>
    </svg>);
}
