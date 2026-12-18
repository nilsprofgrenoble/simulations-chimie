// Scènes de la simulation 449 « Résistance mécanique : courbe de traction, module élastique et dureté » :
//  • MachineTraction : machine de traction, éprouvette haltère qu’on étire en glissant la traverse ; striction, rupture, retour élastique au lâcher ;
//  • GrapheTraction : courbe σ = f(ε) tracée en direct, zones élastique / plastique / striction, repères σm et εR ;
//  • Durometre : duromètre Shore (A ou D) qu’on appuie sur l’échantillon, indenteur qui s’enfonce, aiguille du cadran ;
//  • schémas des cartes « À retenir ».
import { useEffect, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { FormuleSvg } from "../svgFrac";
import * as M from "./rmatModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b', VIOLET = '#7c3aed';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const Fl = ({ x1, y1, x2, y2, c = GRIS, w = 2.4, t = 9 }) => {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, xb = x2 - ux * t, yb = y2 - uy * t;
  return <g><line x1={x1} y1={y1} x2={xb + ux} y2={yb + uy} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={`${x2},${y2} ${xb - uy * t * 0.55},${yb + ux * t * 0.55} ${xb + uy * t * 0.55},${yb - ux * t * 0.55}`} fill={c}/></g>;
};
const nb = M.nbf;
const nbs = M.nbs;
function useSansDefilement(actif) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const stop = e => { if (e.cancelable) e.preventDefault(); };
    el.addEventListener('touchstart', stop, { passive: false }); el.addEventListener('touchmove', stop, { passive: false });
    return () => { el.removeEventListener('touchstart', stop); el.removeEventListener('touchmove', stop); };
  }, [actif]);
  return ref;
}
const pas = m => { const b = Math.pow(10, Math.floor(Math.log10(m / 5))), r = m / 5 / b; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * b; };

// ---------- machine de traction ----------
// u : allongement dessiné (0 = éprouvette au repos, 1 = bout de l’axe) ; uRes : longueur gardée après lâcher ; etat : 'charge' | 'relache' | 'rompue'
// domaine : 'élastique' | 'plastique' | 'striction' ; v : avancement de la striction (0 à 1) ; type : comportement
export function MachineTraction({ u = 0, F = 0, etat = 'charge', domaine = 'élastique', v = 0, type = 'ductile', couleur = VIOLET, nom = '', onU, onFin, invite = false, etroit = false, titre }) {
  const f = etroit ? 1.25 : 1, refP = useSansDefilement(!!onU);
  const DEPL = 84, yT0 = 156, yT = yT0 - DEPL * Math.min(1.2, u), cx = 210, yBas = 306;
  const yHaut = yT + 46, L = yBas - yHaut, ep = 20, epo = 40, epaule = 14;
  const glisser = ev => { const { Y } = coordSvg(ev.currentTarget.ownerSVGElement, ev); onU(Math.max(0, Math.min(1.2, (yT0 - (Y - 6)) / DEPL))); };
  // profil de l’éprouvette (zone utile) : rétrécie au milieu pendant la striction
  const wc = ep * (1 - 0.55 * (domaine === 'striction' ? v : 0)), yc = (yHaut + epaule + yBas - epaule) / 2;
  const larg = y => ep - (ep - wc) * Math.exp(-(((y - yc) / 13) ** 2));
  const bord = (s, y0, y1) => Array.from({ length: 25 }, (_, i) => { const y = y0 + (y1 - y0) * i / 24; return `${i ? 'L' : 'M'} ${(cx + s * larg(y) / 2).toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
  const moitie = (y0, y1, coupe) => {
    // y0 < y1 ; coupe : 'bas' (cassure en bas) | 'haut' | null
    const g = bord(-1, y0, y1), d = bord(1, y1, y0);
    const dent = type === 'fragile' ? '' : 'l 3 3 l 3 -3 l 3 3';
    return <g>
      <path d={`${g} L ${cx + larg(y1) / 2} ${y1} ${d.replace('M', 'L')} Z`} fill={couleur} opacity=".85" stroke={INK} strokeWidth="1"/>
      {coupe && dent && <path d={`M ${cx - larg(coupe === 'bas' ? y1 : y0) / 2} ${coupe === 'bas' ? y1 : y0} ${dent}`} fill="none" stroke="#fff" strokeWidth="1.4"/>}
    </g>;
  };
  const rompu = etat === 'rompue';
  const gap = 12;
  const yMilieu = yc;
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 420 400" className={onU ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: 440, userSelect: 'none' }} role="img"
        aria-label={`Machine de traction : éprouvette de ${nom} ${rompu ? 'rompue' : etat === 'relache' ? 'relâchée' : `étirée, domaine ${domaine}`}, force ${Math.round(F)} N`}>
        <defs>
          <linearGradient id="rmat-col" x1="0" x2="1"><stop offset="0" stopColor="#cbd5e1"/><stop offset=".5" stopColor="#f1f5f9"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
          <linearGradient id="rmat-mors" x1="0" x2="1"><stop offset="0" stopColor="#64748b"/><stop offset=".5" stopColor="#94a3b8"/><stop offset="1" stopColor="#475569"/></linearGradient>
        </defs>
        {/* bâti */}
        <rect x="40" y="350" width="340" height="34" rx="6" fill="#334155"/>
        <rect x="70" y="30" width="16" height="322" fill="url(#rmat-col)" stroke={VERRE}/>
        <rect x="334" y="30" width="16" height="322" fill="url(#rmat-col)" stroke={VERRE}/>
        <rect x="60" y="22" width="300" height="14" rx="4" fill="#475569"/>
        {/* éprouvette */}
        {!rompu && <g>
          <rect x={cx - epo / 2} y={yHaut - 30} width={epo} height="32" fill={couleur} opacity=".85" stroke={INK}/>
          <path d={`M ${cx - epo / 2} ${yHaut + 2} Q ${cx - epo / 2} ${yHaut + epaule} ${cx - ep / 2} ${yHaut + epaule} L ${cx + ep / 2} ${yHaut + epaule} Q ${cx + epo / 2} ${yHaut + epaule} ${cx + epo / 2} ${yHaut + 2} Z`} fill={couleur} opacity=".85" stroke={INK}/>
          {moitie(yHaut + epaule, yBas - epaule, null)}
          <path d={`M ${cx - epo / 2} ${yBas - 2} Q ${cx - epo / 2} ${yBas - epaule} ${cx - ep / 2} ${yBas - epaule} L ${cx + ep / 2} ${yBas - epaule} Q ${cx + epo / 2} ${yBas - epaule} ${cx + epo / 2} ${yBas - 2} Z`} fill={couleur} opacity=".85" stroke={INK}/>
          <rect x={cx - epo / 2} y={yBas - 2} width={epo} height="32" fill={couleur} opacity=".85" stroke={INK}/>
          {/* repères de la longueur utile */}
          <line x1={cx - 16} x2={cx + 16} y1={yHaut + epaule + 4} y2={yHaut + epaule + 4} stroke="#fff" strokeWidth="2"/>
          <line x1={cx - 16} x2={cx + 16} y1={yBas - epaule - 4} y2={yBas - epaule - 4} stroke="#fff" strokeWidth="2"/>
          <line x1={cx + 34} x2={cx + 34} y1={yHaut + epaule + 4} y2={yBas - epaule - 4} stroke={GRIS} strokeWidth="1.4"/>
          <line x1={cx + 29} x2={cx + 39} y1={yHaut + epaule + 4} y2={yHaut + epaule + 4} stroke={GRIS} strokeWidth="1.4"/>
          <line x1={cx + 29} x2={cx + 39} y1={yBas - epaule - 4} y2={yBas - epaule - 4} stroke={GRIS} strokeWidth="1.4"/>
          <Tx x={cx + 44} y={(yHaut + yBas) / 2 + 5} a="start" s={13 * f} c={GRIS}>{u > 0.02 ? 'L₀ + ΔL' : 'L₀'}</Tx>
          {domaine === 'striction' && v > 0.15 && <g><Fl x1={cx - 64} y1={yMilieu} x2={cx - wc / 2 - 4} y2={yMilieu} c={ROUGE} w={2} t={7}/><Tx x={cx - 68} y={yMilieu + 5} a="end" s={13 * f} c={ROUGE}>striction</Tx></g>}
        </g>}
        {rompu && <g>
          <rect x={cx - epo / 2} y={yHaut - 30} width={epo} height="32" fill={couleur} opacity=".85" stroke={INK}/>
          {moitie(yHaut, yMilieu - gap / 2, 'bas')}
          {moitie(yMilieu + gap / 2, yBas, 'haut')}
          <rect x={cx - epo / 2} y={yBas - 2} width={epo} height="32" fill={couleur} opacity=".85" stroke={INK}/>
          <Tx x={cx - 30} y={yMilieu + 5} a="end" s={13.5 * f} c={ROUGE}>rupture</Tx>
        </g>}
        {/* mors inférieur (fixe) */}
        <rect x={cx - 34} y={yBas + 2} width="68" height="38" rx="4" fill="url(#rmat-mors)" stroke={INK}/>
        <rect x={cx - 10} y={yBas + 40} width="20" height="12" fill="#475569"/>
        {/* traverse mobile + mors supérieur + capteur de force */}
        <g ref={refP} role={onU ? 'slider' : undefined} tabIndex={onU ? 0 : undefined} aria-label={onU ? 'Monter la traverse pour étirer l’éprouvette' : undefined}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 * Math.min(1, u))} className={onU ? 'rmat-poignee' : undefined}
          onKeyDown={onU ? ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 0.03 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -0.03 : 0; if (d) { ev.preventDefault(); onU(Math.max(0, Math.min(1.2, u + d))); } } : undefined}
          onKeyUp={onU && onFin ? ev => { if (ev.key.startsWith('Arrow')) onFin(); } : undefined}
          onPointerDown={onU ? ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); glisser(ev); } : undefined}
          onPointerMove={onU ? ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) { ev.preventDefault(); glisser(ev); } } : undefined}
          onPointerUp={onU && onFin ? () => onFin() : undefined} onPointerCancel={onU && onFin ? () => onFin() : undefined}>
          {onU && <rect x="60" y={yT - 50} width="300" height="110" fill="transparent"/>}
          <rect x="62" y={yT} width="296" height="20" rx="5" fill="#475569" stroke={INK}/>
          <rect x={cx - 42} y={yT - 40} width="84" height="36" rx="6" fill="#1e293b"/>
          <rect x={cx - 37} y={yT - 35} width="74" height="24" rx="3" fill="#ecfccb"/>
          <text x={cx} y={yT - 17} textAnchor="middle" fontSize="14.5" fontWeight="800" fontFamily="ui-monospace, monospace" fill={INK}>{`${nbs(F)} N`}</text>
          <rect x={cx - 34} y={yT + 20} width="68" height="28" rx="4" fill="url(#rmat-mors)" stroke={INK}/>
          {onU && invite && <circle className="rmat-pulse" cx={312} cy={yT + 10} r={etroit ? 26 : 20} fill="none" stroke={ORANGE} strokeWidth="3"/>}
          {onU && <circle cx={312} cy={yT + 10} r={etroit ? 16 : 12} fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>}
          {onU && <Tx x={312} y={yT - 12} s={13 * f} c="#c2410c">↕ tirer</Tx>}
        </g>
        <Tx x={94} y={yT - 8} a="start" s={12 * f} c={GRIS} w={600}>traverse</Tx>
        <Tx x={210} y={372} s={12.5 * f} c="#e2e8f0" w={600} h={false}>éprouvette haltère, section S₀</Tx>
      </svg>
    </div>);
}

// ---------- courbe de traction ----------
// courbes : [{ pts: [{e, s}], couleur, nom, fin }] ; e sans unité (affiché en %) ; zones : paramètres q pour colorer les domaines
export function GrapheTraction({ courbes = [], xmax = 0.5, ymax = 60, point = null, zones = null, reperes = null, etroit = false, carte = false, titre, axeNeutre = false, decharge = null, aria }) {
  const W = carte ? 300 : 520, H = carte ? 180 : 270, x0 = carte ? 40 : 60, x1 = W - 16, y0 = H - (carte ? 30 : 40), y1 = carte ? 22 : 26;
  const s = (carte ? 12 : 13) * (etroit && !carte ? 1.3 : 1);
  const gx = e => x0 + (x1 - x0) * Math.min(e, xmax * 1.02) / xmax, gy = v => y0 - (y0 - y1) * Math.min(v, ymax * 1.05) / ymax;
  const px = pas(xmax * 100) / 100, py = pas(ymax);
  const tx = Array.from({ length: Math.floor(xmax / px + 1e-9) + 1 }, (_, i) => i * px), ty = Array.from({ length: Math.floor(ymax / py + 1e-9) + 1 }, (_, i) => i * py);
  const fmtE = e => nbs(e * 100);
  const dans = p => Number.isFinite(p.s) && p.e <= xmax * 1.02 + 1e-12 && p.s <= ymax * 1.05;
  const chemin = pts => pts.filter(dans).map((p, i) => `${i ? 'L' : 'M'} ${gx(p.e).toFixed(1)} ${gy(p.s).toFixed(1)}`).join(' ');
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox={etroit && !carte ? `-8 -26 ${W + 8} ${H + 30}` : `0 0 ${W} ${H}`} style={{ ...cadre, maxWidth: carte ? 320 : 500 }} role="img" aria-label={aria || 'Courbe de traction : contrainte σ en fonction de la déformation ε'}>
        {zones && zones.type === 'ductile' && <g>
          <rect x={x0} y={y1} width={gx(zones.eE) - x0} height={y0 - y1} fill="#e0f2fe" opacity=".7"/>
          <rect x={gx(zones.eE)} y={y1} width={gx(zones.em) - gx(zones.eE)} height={y0 - y1} fill="#ffedd5" opacity=".7"/>
          <rect x={gx(zones.em)} y={y1} width={gx(zones.eR) - gx(zones.em)} height={y0 - y1} fill="#fee2e2" opacity=".6"/>
        </g>}
        {!carte && !axeNeutre && ty.map(v => v + py / 2 <= ymax * 1.001 && <line key={`hm${v}`} x1={x0} x2={x1} y1={gy(v + py / 2)} y2={gy(v + py / 2)} stroke="#f5f7fa"/>)}
        {!carte && !axeNeutre && tx.map(e => e + px / 2 <= xmax * 1.001 && <line key={`vm${e}`} x1={gx(e + px / 2)} x2={gx(e + px / 2)} y1={y1} y2={y0} stroke="#f5f7fa"/>)}
        {!carte && !axeNeutre && ty.map(v => <line key={`h${v}`} x1={x0} x2={x1} y1={gy(v)} y2={gy(v)} stroke="#e5e9f0"/>)}
        {!carte && !axeNeutre && tx.map(e => <line key={`v${e}`} x1={gx(e)} x2={gx(e)} y1={y1} y2={y0} stroke="#e5e9f0"/>)}
        {!carte && ty.map(v => <Tx key={`ty${v}`} x={x0 - 6} y={gy(v) + 4.5} a="end" s={s} w={600} c={GRIS}>{nbs(v)}</Tx>)}
        {!carte && tx.map(e => <Tx key={`tx${e}`} x={gx(e)} y={y0 + s + 4} s={s} w={600} c={GRIS}>{fmtE(e)}</Tx>)}
        <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.6"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 8} stroke={GRIS} strokeWidth="1.6"/>
        <Tx x={x0 + 6} y={y1 - 10} a="start" s={s} w={700} c={GRIS}>σ (MPa)</Tx>
        <Tx x={x1} y={carte ? H - 8 : y0 - 8} a="end" s={s} w={700} c={GRIS}>ε (%)</Tx>
        {zones && zones.type === 'ductile' && !carte && <g>
          <Tx x={(x0 + gx(zones.eE)) / 2 + 2} y={y0 - 10} s={s * 0.92} c={BLEU}>{gx(zones.eE) - x0 > 60 ? 'élastique' : 'él.'}</Tx>
          <Tx x={(gx(zones.eE) + gx(zones.em)) / 2} y={y0 - 10} s={s * 0.92} c="#c2410c">plastique</Tx>
          <Tx x={(gx(zones.em) + gx(zones.eR)) / 2} y={y0 - 10} s={s * 0.92} c={ROUGE}>striction</Tx>
        </g>}
        {courbes.map((c, i) => <g key={i}>
          <path d={chemin(c.pts)} fill="none" stroke={c.couleur} strokeWidth={c.fin ? 1.8 : 3} opacity={c.fin ? 0.55 : 1} strokeLinejoin="round"/>
          {c.rompue && c.pts.length > 0 && dans(c.pts[c.pts.length - 1]) && (() => { const p = c.pts[c.pts.length - 1]; return <g><line x1={gx(p.e) - 6} x2={gx(p.e) + 6} y1={gy(p.s) - 6} y2={gy(p.s) + 6} stroke={c.couleur} strokeWidth="2.4"/><line x1={gx(p.e) - 6} x2={gx(p.e) + 6} y1={gy(p.s) + 6} y2={gy(p.s) - 6} stroke={c.couleur} strokeWidth="2.4"/></g>; })()}
          {c.nom && c.etiquette && (() => { const X = gx(c.etiquette.e); const a = X > x1 - 60 ? 'end' : X < x0 + 50 ? 'start' : 'middle'; return <Tx x={a === 'start' ? X + 8 : Math.min(x1 - 4, X)} y={gy(c.etiquette.s) - 8} a={a} s={s * 0.95} c={c.couleur}>{c.nom}</Tx>; })()}
        </g>)}
        {decharge && <line x1={gx(decharge.e)} y1={gy(decharge.s)} x2={gx(decharge.eRes)} y2={gy(0)} stroke={ORANGE} strokeWidth="2.2" strokeDasharray="6 4"/>}
        {decharge && decharge.eRes > xmax * 0.01 && <Tx x={gx(decharge.eRes) + 4} y={y0 - 24} a="start" s={s * 0.9} c="#c2410c">ε permanente</Tx>}
        {reperes && reperes.sm != null && <g>
          <line x1={x0} x2={gx(reperes.em)} y1={gy(reperes.sm)} y2={gy(reperes.sm)} stroke={ORANGE} strokeWidth="1.6" strokeDasharray="5 4"/>
          <Tx x={x0 + 6} y={gy(reperes.sm) - 6} a="start" s={s} c="#c2410c">σm</Tx></g>}
        {reperes && reperes.eR != null && <g>
          <line x1={gx(reperes.eR)} x2={gx(reperes.eR)} y1={gy(reperes.sR)} y2={y0} stroke={ROUGE} strokeWidth="1.6" strokeDasharray="5 4"/>
          <Tx x={gx(reperes.eR) - 4} y={y0 - 26} a="end" s={s} c={ROUGE}>εR</Tx></g>}
        {reperes && reperes.sE != null && <g>
          <circle cx={gx(reperes.eE)} cy={gy(reperes.sE)} r="4.5" fill={BLEU}/>
          <Tx x={gx(reperes.eE) + 8} y={gy(reperes.sE) + 16} a="start" s={s} c={BLEU}>σE</Tx></g>}
        {point && dans(point) && <circle cx={gx(point.e)} cy={gy(point.s)} r={carte ? 4 : 6} fill={ORANGE} stroke="#fff" strokeWidth="2"/>}
      </svg>
    </div>);
}

// ---------- duromètre Shore ----------
// appui : 0 (levé) à 1 (pied posé) ; H : dureté du matériau sur l’échelle choisie (lecture plafonnée à 100) ; echelle : 'A' | 'D'
export function Durometre({ appui = 0, H = 0, echelle = 'A', couleur = VIOLET, nom = '', onAppui, onFin, invite = false, etroit = false, titre }) {
  const f = etroit ? 1.25 : 1, refP = useSansDefilement(!!onAppui);
  const yEch = 268, COURSE = 30, LEVE = 70;
  const yPied = yEch - LEVE * (1 - appui);                    // dessous du pied presseur
  const g = Math.max(0, yEch - yPied), touche = g < COURSE;
  const enfFin = (100 - H) / 100 * COURSE, prog = touche ? 1 - g / COURSE : 0;
  const enf = enfFin * prog;                                   // enfoncement de la pointe dans l’échantillon (px)
  const longPointe = touche ? g + enf : COURSE;                // longueur de pointe sortie du pied
  const Hlu = H * prog;
  const ang = -135 + 270 * Hlu / 100, cxD = 210, cyD = yPied - 120;
  const glisser = ev => { const { Y } = coordSvg(ev.currentTarget.ownerSVGElement, ev); onAppui(Math.max(0, Math.min(1, 1 - (yEch - (Y + 100)) / LEVE))); };
  return (
    <div>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 40px' }}>{titre}</div>}
      <svg viewBox="0 0 420 342" className={onAppui ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: 440, userSelect: 'none' }} role="img"
        aria-label={`Duromètre Shore ${echelle} ${appui >= 1 ? `posé sur l’échantillon de ${nom} : lecture ${Math.round(Hlu)}` : 'levé au-dessus de l’échantillon'}`}>
        {/* paillasse et échantillon */}
        <rect x="20" y="300" width="380" height="14" rx="3" fill="#cbd5e1"/>
        <rect x="90" y={yEch} width="240" height="32" rx="4" fill={couleur} opacity=".85" stroke={INK}/>
        {enf > 0.5 && <path d={`M ${cxD - 4} ${yEch} L ${cxD} ${yEch + enf} L ${cxD + 4} ${yEch} Z`} fill="#fff" opacity=".8"/>}
        <Tx x={210} y={334} s={12.5 * f} c={INK} w={700}>{`échantillon : ${nom}`}</Tx>
        <g ref={refP} role={onAppui ? 'slider' : undefined} tabIndex={onAppui ? 0 : undefined} aria-label={onAppui ? 'Appuyer le duromètre sur l’échantillon' : undefined}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 * appui)} className={onAppui ? 'rmat-poignee' : undefined}
          onKeyDown={onAppui ? ev => { const d = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? 0.1 : ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? -0.1 : 0; if (d) { ev.preventDefault(); onAppui(Math.max(0, Math.min(1, appui + d))); } } : undefined}
          onKeyUp={onAppui && onFin ? ev => { if (ev.key.startsWith('Arrow')) onFin(); } : undefined}
          onPointerDown={onAppui ? ev => { ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); glisser(ev); } : undefined}
          onPointerMove={onAppui ? ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) { ev.preventDefault(); glisser(ev); } } : undefined}
          onPointerUp={onAppui && onFin ? () => onFin() : undefined}>
          {onAppui && <rect x="110" y={cyD - 70} width="200" height="200" fill="transparent"/>}
          {/* pointe (indenteur) */}
          {longPointe > 0.5 && (echelle === 'A'
            ? <path d={`M ${cxD - 5} ${yPied} L ${cxD - 5} ${yPied + Math.max(0, longPointe - 4)} L ${cxD - 2} ${yPied + longPointe} L ${cxD + 2} ${yPied + longPointe} L ${cxD + 5} ${yPied + Math.max(0, longPointe - 4)} L ${cxD + 5} ${yPied} Z`} fill="#94a3b8" stroke={INK} strokeWidth="1"/>
            : <path d={`M ${cxD - 5} ${yPied} L ${cxD - 5} ${yPied + Math.max(0, longPointe - 8)} L ${cxD} ${yPied + longPointe} L ${cxD + 5} ${yPied + Math.max(0, longPointe - 8)} L ${cxD + 5} ${yPied} Z`} fill="#94a3b8" stroke={INK} strokeWidth="1"/>)}
          {/* pied presseur et boîtier */}
          <rect x={cxD - 46} y={yPied - 8} width="92" height="8" rx="2" fill="#64748b" stroke={INK}/>
          <rect x={cxD - 22} y={yPied - 52} width="44" height="44" fill="#334155"/>
          <circle cx={cxD} cy={cyD} r="62" fill="#1e293b"/>
          <circle cx={cxD} cy={cyD} r="54" fill="#f8fafc"/>
          {Array.from({ length: 11 }, (_, i) => { const a = (-135 + 27 * i - 90) * Math.PI / 180; return <g key={i}>
            <line x1={cxD + 46 * Math.cos(a)} y1={cyD + 46 * Math.sin(a)} x2={cxD + 53 * Math.cos(a)} y2={cyD + 53 * Math.sin(a)} stroke={INK} strokeWidth="1.6"/>
            {i % 2 === 0 && i > 0 && i < 10 && <text x={cxD + 36 * Math.cos(a)} y={cyD + 36 * Math.sin(a) + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK}>{10 * i}</text>}
          </g>; })}
          <text x={cxD} y={cyD + 24} textAnchor="middle" fontSize="11" fontWeight="800" fill={BLEU}>{`SHORE ${echelle}`}</text>
          <line x1={cxD} y1={cyD} x2={cxD + 42 * Math.cos((ang - 90) * Math.PI / 180)} y2={cyD + 42 * Math.sin((ang - 90) * Math.PI / 180)} stroke={ROUGE} strokeWidth="3" strokeLinecap="round"/>
          <circle cx={cxD} cy={cyD} r="5" fill={INK}/>
          {onAppui && invite && <circle className="rmat-pulse" cx={cxD + 84} cy={cyD} r={etroit ? 26 : 20} fill="none" stroke={ORANGE} strokeWidth="3"/>}
          {onAppui && <circle cx={cxD + 84} cy={cyD} r={etroit ? 16 : 12} fill={ORANGE} stroke="#fff" strokeWidth="2.5"/>}
          {onAppui && <Tx x={cxD + 84} y={cyD + 34} s={13 * f} c="#c2410c">↕ appuyer</Tx>}
        </g>
        {appui >= 1 && <g>
          <line x1={cxD + 3} x2={cxD + 70} y1={yEch + enf} y2={yEch - 24} stroke={ORANGE} strokeWidth="1.4"/>
          <Tx x={cxD + 74} y={yEch - 36} a="start" s={12 * f} c="#c2410c">enfoncement</Tx>
          <Tx x={cxD + 74} y={yEch - 20} a="start" s={12 * f} c="#c2410c">{`${nb((100 - H) * M.P_MAX / 100, 2)} mm`}</Tx>
        </g>}
      </svg>
    </div>);
}

// ---------- cartes ----------
export function SvgDeformations() {
  const cases = ['traction', 'cisaillement', 'torsion', 'pliage'];
  return (<svg viewBox="0 0 300 196" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Quatre déformations : traction (on étire), cisaillement (deux faces glissent l’une sur l’autre), torsion (on tord autour de l’axe), pliage (on fléchit)">
    {cases.map((t, i) => { const x = 8 + (i % 2) * 146, y = 8 + Math.floor(i / 2) * 94, cx = x + 69, cy = y + 50; return <g key={t}>
      <rect x={x} y={y} width="138" height="86" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
      {i === 0 && <g><rect x={cx - 30} y={cy - 7} width="60" height="14" fill={VIOLET} opacity=".8"/><Fl x1={cx - 32} y1={cy} x2={cx - 60} y2={cy} c={ROUGE}/><Fl x1={cx + 32} y1={cy} x2={cx + 60} y2={cy} c={ROUGE}/></g>}
      {i === 1 && <g><path d={`M ${cx - 26} ${cy + 12} L ${cx + 22} ${cy + 12} L ${cx + 32} ${cy - 12} L ${cx - 16} ${cy - 12} Z`} fill={VIOLET} opacity=".8"/><Fl x1={cx - 20} y1={cy - 20} x2={cx + 26} y2={cy - 20} c={ROUGE}/><Fl x1={cx + 16} y1={cy + 20} x2={cx - 30} y2={cy + 20} c={ROUGE}/></g>}
      {i === 2 && <g><rect x={cx - 34} y={cy - 7} width="68" height="14" fill={VIOLET} opacity=".8"/>{[-20, -4, 12, 28].map(d => <line key={d} x1={cx + d - 6} x2={cx + d + 2} y1={cy - 7} y2={cy + 7} stroke="#fff" strokeWidth="1.4"/>)}<path d={`M ${cx - 46} ${cy - 14} a 6 14 0 1 0 0 28`} fill="none" stroke={ROUGE} strokeWidth="2.2"/><path d={`M ${cx + 46} ${cy + 14} a 6 14 0 1 0 0 -28`} fill="none" stroke={ROUGE} strokeWidth="2.2"/></g>}
      {i === 3 && <g><path d={`M ${cx - 40} ${cy - 6} Q ${cx} ${cy + 14} ${cx + 40} ${cy - 6} L ${cx + 40} ${cy + 6} Q ${cx} ${cy + 26} ${cx - 40} ${cy + 6} Z`} fill={VIOLET} opacity=".8"/><Fl x1={cx} y1={cy - 24} x2={cx} y2={cy + 2} c={ROUGE}/><polygon points={`${cx - 40},${cy + 8} ${cx - 46},${cy + 20} ${cx - 34},${cy + 20}`} fill={GRIS}/><polygon points={`${cx + 40},${cy + 8} ${cx + 34},${cy + 20} ${cx + 46},${cy + 20}`} fill={GRIS}/></g>}
      <Tx x={cx} y={y + 20} s={13} c={INK}>{t}</Tx>
    </g>; })}
  </svg>);
}
export function SvgContrainte() {
  return (<svg viewBox="0 0 300 200" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Éprouvette de longueur utile L₀ et de section S₀ tirée par une force F ; contrainte σ égale F divisée par S₀, déformation ε égale ΔL divisé par L₀, loi de Hooke σ égale E fois ε">
    <rect x="40" y="56" width="110" height="20" fill={VIOLET} opacity=".8"/>
    <Fl x1={38} y1={66} x2={10} y2={66} c={ROUGE}/><Fl x1={152} y1={66} x2={182} y2={66} c={ROUGE}/>
    <Tx x={172} y={54} s={14} c={ROUGE}>F</Tx>
    <ellipse cx="95" cy="66" rx="5" ry="10" fill="#fde68a" stroke="#b45309"/>
    <Tx x={95} y={44} s={12.5} c="#b45309">S₀</Tx>
    <line x1="40" x2="150" y1="92" y2="92" stroke={GRIS} strokeWidth="1.4"/><line x1="40" x2="40" y1="86" y2="98" stroke={GRIS}/><line x1="150" x2="150" y1="86" y2="98" stroke={GRIS}/>
    <Tx x={95} y={110} s={12.5} c={GRIS}>L₀</Tx>
    <FormuleSvg x={248} y={46} s={16} w={700} parts={['σ = ', { h: 'F', b: 'S₀' }]}/>
    <FormuleSvg x={248} y={98} s={16} w={700} parts={['ε = ', { h: 'ΔL', b: 'L₀' }]}/>
    <rect x="22" y="134" width="256" height="50" rx="8" fill="#e0f2fe"/>
    <FormuleSvg x={150} y={158} s={17} w={800} c={BLEU} parts={['σ = E × ε']}/>
    <Tx x={150} y={178} s={11.5} c={GRIS} w={600}>σ et E en MPa ; ε sans unité</Tx>
  </svg>);
}
export function SvgCourbeAnnotee() {
  const q = { type: 'ductile', E: 1000, sE: 30, sm: 46, em: 0.12, eR: 0.36, sR: 34, eE: 0.03 };
  const pts = M.courbe(q, q.eR, 120);
  return (<div>
    <GrapheTraction carte courbes={[{ pts, couleur: VIOLET, rompue: true }]} xmax={0.4} ymax={55} zones={q} reperes={{ sm: q.sm, em: q.em, eR: q.eR, sR: q.sR, sE: q.sE, eE: q.eE }}
      aria="Courbe de traction annotée : domaine élastique (droite, limite d’élasticité σE), domaine plastique jusqu’au maximum σm, striction puis rupture à εR"/>
    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', fontSize: 12.5, marginTop: 4, color: KIT.txt }}>
      <span><span style={{ display: 'inline-block', width: 12, height: 10, background: '#e0f2fe', border: '1px solid #93c5fd', marginRight: 4 }}/>élastique</span>
      <span><span style={{ display: 'inline-block', width: 12, height: 10, background: '#ffedd5', border: '1px solid #fdba74', marginRight: 4 }}/>plastique</span>
      <span><span style={{ display: 'inline-block', width: 12, height: 10, background: '#fee2e2', border: '1px solid #fca5a5', marginRight: 4 }}/>striction</span>
    </div>
  </div>);
}
export function SvgProprietes() {
  const lignes = [['pente E', 'rigidité', BLEU], ['maximum σm', 'résistance', ORANGE], ['allongement εR', 'ductilité', ROUGE]];
  return (<svg viewBox="0 0 300 150" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Ce qu’on lit sur la courbe : la pente E donne la rigidité, le maximum σm la résistance, l’allongement à la rupture εR la ductilité">
    <Tx x={86} y={22} s={12.5} c={GRIS}>lu sur la courbe</Tx><Tx x={222} y={22} s={12.5} c={GRIS}>propriété</Tx>
    {lignes.map(([a, b, c], i) => { const y = 50 + 36 * i; return <g key={a}>
      <rect x="12" y={y - 18} width="132" height="28" rx="6" fill="#f8fafc" stroke={c}/>
      <Tx x={78} y={y + 1} s={13} c={c}>{a}</Tx>
      <Fl x1={148} y1={y - 4} x2={162} y2={y - 4} c={GRIS} w={2} t={7}/>
      <Tx x={228} y={y + 1} s={13} c={INK} w={700}>{b}</Tx>
    </g>; })}
  </svg>);
}
export function SvgCrayon() {
  const grades = ['6B', '4B', '2B', 'HB', 'F', 'H', '2H', '4H', '6H'];
  return (<svg viewBox="0 0 420 260" style={{ ...cadre, maxWidth: 440 }} role="img" aria-label="Essai de dureté crayon : une mine poussée à 45 degrés sous une charge fixée sur le vernis ; mines de la plus tendre (6B) à la plus dure (6H)">
    <rect x="30" y="150" width="360" height="24" rx="3" fill="#94a3b8"/><rect x="30" y="142" width="360" height="8" fill="#fcd34d" opacity=".9"/>
    <Tx x={384} y={167} a="end" s={12.5} c="#fff" w={700} h={false}>support</Tx><Tx x={384} y={136} a="end" s={12.5} c="#b45309">vernis</Tx>
    <g transform="rotate(-45 150 140)">
      <rect x="150" y="133" width="170" height="14" fill="#fbbf24" stroke={INK}/>
      <polygon points="150,133 128,140 150,147" fill="#f5deb3" stroke={INK}/>
      <polygon points="134,138 128,140 134,142" fill="#334155"/>
      <rect x="320" y="133" width="18" height="14" fill="#cbd5e1" stroke={INK}/>
    </g>
    <Fl x1={300} y1={50} x2={256} y2={94} c={ROUGE}/><Tx x={306} y={50} a="start" s={12.5} c={ROUGE}>charge fixée</Tx>
    <Tx x={150} y={110} a="end" s={12.5} c={GRIS}>45°</Tx>
    <path d="M 128 142 L 84 142" stroke={GRIS} strokeWidth="1.2" strokeDasharray="4 3"/>
    {grades.map((g, i) => { const x = 40 + i * 42; return <g key={g}>
      <rect x={x} y="196" width="30" height="34" rx="4" fill={`hsl(${30 + i * 4}, 70%, ${85 - i * 5}%)`} stroke={VERRE}/>
      <Tx x={x + 15} y={218} s={13} c={INK}>{g}</Tx></g>; })}
    <Tx x={40} y={250} a="start" s={12} c={GRIS} w={600}>plus tendre</Tx><Tx x={388} y={250} a="end" s={12} c={GRIS} w={600}>plus dure</Tx>
  </svg>);
}
export function SvgTg() {
  const x0 = 40, x1 = 284, y0 = 128, y1 = 26, gx = t => x0 + (x1 - x0) * (t + 80) / 200;
  const E = t => { const w = 1 / (1 + Math.exp(-(t - 20) / 6)); return Math.exp(Math.log(3000) * (1 - w) + Math.log(5) * w); };
  const gy = e => y0 - (y0 - y1) * (Math.log10(e) - 0) / 4;
  const pts = Array.from({ length: 81 }, (_, i) => -80 + 2.5 * i);
  return (<svg viewBox="0 0 300 170" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Module d’un polymère amorphe en fonction de la température : élevé et vitreux sous Tg, chute de plusieurs ordres de grandeur au passage de Tg, faible et caoutchoutique au-dessus">
    <rect x={x0} y={y1} width={gx(20) - x0} height={y0 - y1} fill="#e0f2fe" opacity=".7"/><rect x={gx(20)} y={y1} width={x1 - gx(20)} height={y0 - y1} fill="#fef3c7" opacity=".7"/>
    <line x1={x0} x2={x1} y1={y0} y2={y0} stroke={GRIS} strokeWidth="1.4"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={GRIS} strokeWidth="1.4"/>
    <path d={pts.map((t, i) => `${i ? 'L' : 'M'} ${gx(t).toFixed(1)} ${gy(E(t)).toFixed(1)}`).join(' ')} fill="none" stroke={VIOLET} strokeWidth="3"/>
    <line x1={gx(20)} x2={gx(20)} y1={y1} y2={y0} stroke={ROUGE} strokeWidth="1.6" strokeDasharray="5 4"/>
    <Tx x={gx(20)} y={y0 + 16} s={12.5} c={ROUGE}>Tg</Tx>
    <Tx x={(x0 + gx(20)) / 2} y={y0 - 28} s={12} c={BLEU}>vitreux</Tx><Tx x={(x0 + gx(20)) / 2} y={y0 - 12} s={10.5} c={GRIS} w={600}>rigide, cassant</Tx>
    <Tx x={(gx(20) + x1) / 2 + 6} y={y1 + 14} s={12} c="#b45309">caoutchoutique</Tx><Tx x={(gx(20) + x1) / 2 + 6} y={y1 + 30} s={10.5} c={GRIS} w={600}>souple</Tx>
    <Tx x={x0 + 4} y={y1 - 10} a="start" s={11.5} c={GRIS}>module E (échelle log)</Tx><Tx x={x1} y={y0 + 16} a="end" s={11.5} c={GRIS}>température</Tx>
    <Tx x={150} y={160} s={11} c={GRIS} w={600}>plastifiant : Tg plus basse, film plus souple</Tx>
  </svg>);
}
export function SvgDurete() {
  return (<svg viewBox="0 0 300 170" style={{ ...cadre, maxWidth: 320 }} role="img" aria-label="Dureté : résistance à la pénétration d’une pointe. Duromètre Shore, lecture 100 sans enfoncement, 0 pour un enfoncement de 2,5 mm ; Shore A pour les matériaux souples, Shore D pour les rigides ; dureté crayon et échelle de Mohs par rayure">
    <rect x="16" y="92" width="120" height="26" rx="3" fill={VIOLET} opacity=".8"/>
    <rect x="46" y="74" width="60" height="8" rx="2" fill="#64748b"/>
    <path d="M 72 82 L 72 94 L 76 102 L 80 94 L 80 82 Z" fill="#94a3b8" stroke={INK} strokeWidth="1"/>
    <Fl x1={76} y1={40} x2={76} y2={70} c={ROUGE}/>
    <Tx x={76} y={34} s={11.5} c={ROUGE}>appui</Tx>
    <Tx x={76} y={138} s={12} c={INK}>Shore : 0 à 100</Tx><Tx x={76} y={154} s={10.5} c={GRIS} w={600}>100 = la pointe n’entre pas</Tx>
    <rect x="156" y="30" width="134" height="30" rx="6" fill="#e0f2fe"/><Tx x={223} y={50} s={11.8} c={BLEU}>Shore A : souples</Tx>
    <rect x="156" y="66" width="134" height="30" rx="6" fill="#ede9fe"/><Tx x={223} y={86} s={11.8} c={VIOLET}>Shore D : rigides</Tx>
    <rect x="156" y="102" width="134" height="52" rx="6" fill="#f1f5f9"/><Tx x={223} y={122} s={11.2} c={INK}>rayure : crayon, Mohs</Tx><Tx x={223} y={142} s={10.5} c={GRIS} w={600}>6B &lt; HB &lt; H &lt; 6H</Tx>
  </svg>);
}
