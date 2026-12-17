// Scènes de la simulation 437 « Thermogramme DSC » (BTS MDC, Synthèse : les polymères).
//  SvgThermogramme : le thermogramme (tracé au fur et à mesure de la chauffe), avec convention endo vers le haut ou vers le bas,
//    construction des tangentes (Tg à mi-hauteur), repère de lecture déplaçable au doigt, flèche vers un événement (défi).
//  SvgChaines : les chaînes vues de très près (pelotes des zones amorphes, chaînes repliées des zones cristallines), qui s'agitent selon l'état.
//  SvgBarreau : le même matériau en barreau tenu par un bout (rigide, souple, fondu).
//  SvgAppareil : le principe de l'appareil (four, creuset de l'échantillon et creuset de référence vide).
import { useRef } from "react";
import { coordSvg } from "./exploAnim";
import * as M from "./dscModele";

const INK = '#0f172a', GRIS = '#475569', GRISC = '#94a3b8', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed';
const Sub = ({ children }) => <tspan fontSize="0.74em" dy="0.3em">{children}</tspan>;
const Back = () => <tspan dy="-0.3em">{"\u200b"}</tspan>;
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 4, strokeLinejoin: 'round' };

// ---------- thermogramme ----------
const W = 520, H = 300, X0 = 64, X1 = 500, Y0 = 40, Y1 = 246;
export function SvgThermogramme({ p, Tcur = null, endoHaut = true, tangentes = false, marqueur = null, onMarqueur, fleche = null, noms = false, titre, etroit, label }) {
  const ref = useRef(null), glisse = useRef(false);
  const b = M.bornesFlux(p), Tm = p.Tmin, TM = p.Tmax;
  const X = T => X0 + (T - Tm) / (TM - Tm) * (X1 - X0);
  const Y = y => endoHaut ? Y1 - (y - b.lo) / (b.hi - b.lo) * (Y1 - Y0) : Y0 + (y - b.lo) / (b.hi - b.lo) * (Y1 - Y0);
  const Tfin = Tcur == null ? TM : Math.max(Tm, Math.min(TM, Tcur));
  const pts = M.courbe(p).filter(([T]) => T <= Tfin + 1e-9);
  const d = pts.map(([T, y], i) => `${i ? 'L' : 'M'}${X(T).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ');
  const f = etroit ? 1.3 : 1, fs = 14.5 * f, fsS = 13 * f;
  const pasG = (TM - Tm) > 150 ? 50 : 20;
  const grad = []; for (let T = Math.ceil(Tm / pasG) * pasG; T <= TM + 1e-9; T += pasG) grad.push(T);
  const fins = []; for (let T = Math.ceil(Tm / 10) * 10; T <= TM + 1e-9; T += 10) fins.push(T);
  const tg = M.tangentes(p);
  const evs = M.evenements(p).filter(e => Tfin >= e.T + (e.type === 'tg' ? 2 * p.w : 6));
  const deplacer = ev => { if (!onMarqueur || !ref.current) return; const { X: xs } = coordSvg(ref.current, ev); const T = Tm + (xs - X0) / (X1 - X0) * (TM - Tm); onMarqueur(Math.round(Math.max(Tm, Math.min(TM, T)))); };
  const lbl = label || `Thermogramme DSC du ${p.nom} : flux thermique en fonction de la température, chauffe à 10 °C par minute, phénomènes endothermiques ${endoHaut ? 'vers le haut' : 'vers le bas'}.`;
  // flèche vers un événement (défi) : pointe sur la courbe, du côté opposé au pic
  let fl = null;
  if (fleche) {
    const xe = X(fleche.T), ye = Y(M.flux(p, fleche.T));
    const versBas = fleche.type === 'tf' ? !endoHaut : fleche.type === 'tc' ? endoHaut : false;   // pic qui pointe vers le bas : flèche par-dessous
    const y0 = versBas ? Math.min(Y1 - 4, ye + 46) : Math.max(Y0 + 4, ye - 46), y1 = versBas ? ye + 8 : ye - 8;
    fl = <g><line x1={xe} y1={y0} x2={xe} y2={y1 + (versBas ? 10 : -10)} stroke={VIOLET} strokeWidth="3.4" strokeLinecap="round"/>
      <path d={versBas ? `M${xe - 8} ${y1 + 12} L${xe} ${y1} L${xe + 8} ${y1 + 12} Z` : `M${xe - 8} ${y1 - 12} L${xe} ${y1} L${xe + 8} ${y1 - 12} Z`} fill={VIOLET}/>
      <text x={xe} y={versBas ? y0 + fs + 2 : y0 - 6} textAnchor="middle" fontSize={fs} fontWeight="700" fill={VIOLET} style={halo}>?</text></g>;
  }
  return (
    <svg ref={ref} className={onMarqueur ? 'sans-zoom' : undefined} viewBox={`0 ${titre ? -26 : 0} ${W} ${H + (titre ? 26 : 0)}`} width="100%" role="img" aria-label={lbl}
      style={{ display: 'block', maxWidth: 500, margin: '0 auto', touchAction: onMarqueur ? 'none' : 'auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}
      onPointerDown={ev => { if (!onMarqueur) return; glisse.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); deplacer(ev); }}
      onPointerMove={ev => { if (glisse.current) deplacer(ev); }} onPointerUp={() => { glisse.current = false; }} onPointerCancel={() => { glisse.current = false; }}>
      {titre && <text x={W / 2} y={-8} textAnchor="middle" fontSize={fs + 1} fontWeight="700" fill={INK}>{titre}</text>}
      {fins.map(T => <line key={`g${T}`} x1={X(T)} x2={X(T)} y1={Y0} y2={Y1} stroke={grad.includes(T) ? '#e2e8f0' : '#f1f5f9'} strokeWidth="1"/>)}
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="none" stroke="#cbd5e1"/>
      {grad.map(T => <g key={T}><line x1={X(T)} x2={X(T)} y1={Y1} y2={Y1 + 6} stroke={GRIS}/><text x={X(T)} y={Y1 + 8 + fsS} textAnchor="middle" fontSize={fsS} fill={GRIS}>{String(T).replace('-', '−')}</text></g>)}
      <text x={(X0 + X1) / 2} y={H - 4} textAnchor="middle" fontSize={fsS} fontWeight="700" fill={INK}>température (°C)</text>
      <text transform={`translate(${X0 - 16} ${(Y0 + Y1) / 2}) rotate(-90)`} textAnchor="middle" fontSize={fsS} fontWeight="700" fill={INK}>flux thermique φ</text>
      {/* sens endothermique, dans la marge au-dessus du graphique */}
      <g transform={`translate(${X0 + 4} ${Y0 - 30})`}>
        <path d={endoHaut ? 'M6 24 V4 M0 10 L6 2 L12 10' : 'M6 2 V22 M0 16 L6 24 L12 16'} stroke={ROUGE} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        <text x={18} y={19} fontSize={fsS} fontWeight="700" fill={ROUGE}>endo {endoHaut ? 'vers le haut' : 'vers le bas'}</text>
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth="2.6" strokeLinejoin="round"/>
      {tangentes && p.Tg > Tm && Tfin > tg.fin && <g>
        <line x1={X(Math.max(Tm, p.Tg - 45))} y1={Y(tg.avant(Math.max(Tm, p.Tg - 45)))} x2={X(Math.min(TM, p.Tg + 28))} y2={Y(tg.avant(Math.min(TM, p.Tg + 28)))} stroke={BLEU} strokeWidth="2.2" strokeDasharray="8 5"/>
        <line x1={X(Math.max(Tm, p.Tg - 28))} y1={Y(tg.apres(Math.max(Tm, p.Tg - 28)))} x2={X(Math.min(TM, p.Tg + 45))} y2={Y(tg.apres(Math.min(TM, p.Tg + 45)))} stroke={BLEU} strokeWidth="2.2" strokeDasharray="8 5"/>
        <line x1={X(Math.max(Tm, p.Tg - 22))} y1={Y(tg.mi(Math.max(Tm, p.Tg - 22)))} x2={X(Math.min(TM, p.Tg + 22))} y2={Y(tg.mi(Math.min(TM, p.Tg + 22)))} stroke={ORANGE} strokeWidth="2.4"/>
        <text x={X(Math.min(TM, p.Tg + 24))} y={Y(tg.mi(Math.min(TM, p.Tg + 22))) + 5} fontSize={fsS} fontWeight="700" fill={ORANGEF} style={halo}>mi-hauteur</text>
      </g>}
      {Tcur != null && pts.length > 0 && <circle cx={X(Tfin)} cy={Y(M.flux(p, Tfin))} r="5.5" fill={ORANGE} stroke="#fff" strokeWidth="2"/>}
      {noms && evs.map(e => {
        const y = Y(M.flux(p, e.T)), haut = e.type === 'tg' ? true : (e.type === 'tf') === endoHaut;
        const t = e.type === 'tg' ? 'Tg' : e.type === 'tc' ? 'Tc' : 'Tf', c = e.type === 'tg' ? BLEU : e.type === 'tc' ? VERT : ROUGE;
        const yt = e.type === 'tg' ? y - 18 : haut ? y - 10 : y + 10 + fs;
        return <text key={e.type} x={X(e.T) + (e.type === 'tg' ? -8 : 0)} y={Math.max(Y0 + fs, Math.min(Y1 - 4, yt))} textAnchor={e.type === 'tg' ? 'end' : 'middle'} fontSize={fs} fontWeight="700" fill={c} style={halo}>{t[0]}<Sub>{t.slice(1)}</Sub><Back/></text>;
      })}
      {fl}
      {marqueur != null && <g>
        <line x1={X(marqueur)} x2={X(marqueur)} y1={Y0} y2={Y1} stroke={VIOLET} strokeWidth="2.4"/>
        <rect x={Math.max(X0, Math.min(X1 - 92, X(marqueur) - 46))} y={Y0 + 4} width="92" height={fs + 10} rx="7" fill={VIOLET}/>
        <text x={Math.max(X0, Math.min(X1 - 92, X(marqueur) - 46)) + 46} y={Y0 + 4 + fs + 2} textAnchor="middle" fontSize={fs} fontWeight="700" fill="#fff">{String(marqueur).replace('-', '−')} °C</text>
        <circle cx={X(marqueur)} cy={Y1 - 14} r="11" fill={VIOLET} stroke="#fff" strokeWidth="2.5"/>
        <path d={`M${X(marqueur) - 5} ${Y1 - 14} h10 M${X(marqueur) - 5} ${Y1 - 14} l3 -3 M${X(marqueur) - 5} ${Y1 - 14} l3 3 M${X(marqueur) + 5} ${Y1 - 14} l-3 -3 M${X(marqueur) + 5} ${Y1 - 14} l-3 3`} stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      </g>}
    </svg>);
}

// ---------- chaînes ----------
const NCH = 8, NP = 14, CW = 300, CH = 196;
const PELOTES = (() => {
  const r = M.mulberry32(4370), out = [];
  for (let i = 0; i < NCH; i++) {
    let x = 30 + r() * 240, y = 40 + r() * 110, a = r() * 6.28; const pts = [];
    for (let k = 0; k < NP; k++) {
      pts.push([x, y]); a += (r() - 0.5) * 1.9; x += 13 * Math.cos(a); y += 13 * Math.sin(a);
      if (x < 16 || x > 284) { a = Math.PI - a; x = Math.max(16, Math.min(284, x)); }
      if (y < 34 || y > 160) { a = -a; y = Math.max(34, Math.min(160, y)); }
    }
    out.push(pts);
  }
  return out;
})();
const ZONES = [{ x: 40, y: 42 }, { x: 176, y: 92 }];
const REPLIS = Array.from({ length: NCH }, (_, i) => {
  const z = ZONES[i % 2], s = Math.floor(i / 2), xs = z.x + s * 22, pts = [];
  for (let j = 0; j < 7; j++) { const x = xs + j * 3.1, h = z.y, b = z.y + 56; pts.push(j % 2 ? [x, b] : [x, h], j % 2 ? [x, h] : [x, b]); }
  return pts;
});
const PH = Array.from({ length: NCH * NP }, (_, k) => [(k * 2.399) % 6.283, 2.2 + (k * 0.731) % 1.7]);
const lisse = pts => pts.reduce((s, [x, y], k) => {
  if (!k) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
  const [px, py] = pts[k - 1]; const mx = (px + x) / 2, my = (py + y) / 2;
  return `${s} Q${px.toFixed(1)} ${py.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}${k === pts.length - 1 ? ` L${x.toFixed(1)} ${y.toFixed(1)}` : ''}`;
}, '');
// ordre de la chaîne i (0 : pelote ; 1 : repliée dans une zone cristalline) à la température T
function ordre(p, i, T) {
  const n0 = Math.round(p.xc0 * NCH), ncc = Math.round((p.xc0 + p.xcc) * NCH) - n0;
  const fond = p.Tf ? 1 - Math.max(0, Math.min(1, (T - (p.Tf - 12)) / 16)) : 1;
  if (i < n0) return fond;
  if (i < n0 + ncc) return Math.max(0, Math.min(1, (T - (p.Tc - 10)) / 20)) * fond;
  return 0;
}
const melange = (a, b, u) => {
  const h = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const A = h(a), B = h(b); return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * u)).join(',')})`;
};
export function SvgChaines({ p, T, temps = 0, fige = false, etroit }) {
  const e = M.etat(p, T), mob = e.mob, fondu = e.cle === 'fondu';
  const f = etroit ? 1.08 : 1;
  const ords = Array.from({ length: NCH }, (_, i) => ordre(p, i, T));
  const zoneOp = ZONES.map((_, z) => Math.max(0, ...ords.filter((_, i) => i % 2 === z)));
  return (
    <svg viewBox={`0 0 ${CW} ${CH}`} width="100%" role="img" aria-label={`Les chaînes vues de très près à ${Math.round(T)} °C : ${e.nom}.`}
      style={{ display: 'block', maxWidth: 330, margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      <text x={CW / 2} y={18} textAnchor="middle" fontSize={13 * f} fontWeight="700" fill={INK}>Les chaînes, vues de très près</text>
      {ZONES.map((z, k) => zoneOp[k] > 0.15 && <rect key={k} x={z.x - 7} y={z.y - 7} width={84} height={70} rx="8" fill="#ffedd5" stroke="#fdba74" strokeDasharray="4 3" opacity={zoneOp[k]}/>)}
      {PELOTES.map((pel, i) => {
        const o = ords[i], amp = fige ? 0 : fondu ? 3.6 : o > 0.6 ? 0.5 : 0.35 + 2.6 * mob;
        const derive = fige ? 0 : (fondu ? 6 : 4 * mob) * (1 - o);
        const pts = pel.map(([x, y], k) => {
          const [rx, ry] = REPLIS[i][k], [ph, w] = PH[i * NP + k];
          const bx = x + (rx - x) * o, by = y + (ry - y) * o;
          return [bx + amp * Math.sin(temps * w * 2.4 + ph) + derive * Math.sin(temps * 0.8 + i), by + amp * Math.cos(temps * w * 2.1 + ph) + derive * Math.cos(temps * 0.6 + i * 1.7)];
        });
        return <path key={i} d={lisse(pts)} fill="none" stroke={melange(BLEU, ORANGEF, o)} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>;
      })}
      <text x={CW / 2} y={CH - 10} textAnchor="middle" fontSize={12.5 * f} fontWeight="700" fill={fondu ? ROUGE : e.cle === 'vitreux' ? BLEU : ORANGEF}>{e.court}</text>
    </svg>);
}

// ---------- barreau ----------
export function SvgBarreau({ p, T, etroit }) {
  const a = M.affaissement(p, T), e = M.etat(p, T), f = etroit ? 1.08 : 1, fondu = e.cle === 'fondu';
  const L = 170, x0 = 70, y0 = 62, dy = a * 92, xe = x0 + L * Math.cos(Math.min(1.25, a * 1.25)) * (1 - 0.15 * a), ye = y0 + dy;
  const d = `M${x0} ${y0} Q${x0 + L * 0.55} ${y0 + dy * 0.1} ${xe} ${ye}`;
  return (
    <svg viewBox="0 0 300 170" width="100%" role="img" aria-label={`Un barreau du même matériau, tenu par un bout, à ${Math.round(T)} °C : ${fondu ? 'il coule' : a > 0.35 ? 'il s’affaisse' : 'il reste droit'}.`}
      style={{ display: 'block', maxWidth: 330, margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      <defs><linearGradient id="dsc-pince" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#cbd5e1"/><stop offset="1" stopColor="#64748b"/></linearGradient></defs>
      <text x={150} y={18} textAnchor="middle" fontSize={13 * f} fontWeight="700" fill={INK}>Le matériau, en barreau tenu par un bout</text>
      <rect x="30" y="40" width="40" height="46" rx="5" fill="url(#dsc-pince)" stroke={GRIS}/><rect x="22" y="86" width="56" height="10" rx="3" fill="#94a3b8"/>
      <path d={d} fill="none" stroke={fondu ? '#7dd3fc' : '#38bdf8'} strokeWidth="14" strokeLinecap="round"/>
      <path d={d} fill="none" stroke="#0284c7" strokeWidth="14" strokeLinecap="round" opacity="0.25"/>
      {fondu && <g><path d={`M${xe} ${ye + 6} q-5 14 0 22 q5 -8 0 -22`} fill="#38bdf8"/><circle cx={xe} cy={Math.min(150, ye + 40 + 20 * a)} r="5" fill="#38bdf8"/></g>}
      <line x1="20" x2="290" y1="160" y2="160" stroke="#cbd5e1" strokeWidth="2"/>
      <text x="292" y="150" textAnchor="end" fontSize={12.5 * f} fill={GRIS}>T = {String(Math.round(T)).replace('-', '−')} °C</text>
    </svg>);
}

// ---------- appareil ----------
export function SvgAppareil({ etroit, anime = true }) {
  const f = etroit ? 1.25 : 1;
  const creuset = (x, plein, nom, sous) => <g>
    <rect x={x - 26} y="118" width="52" height="8" rx="2" fill="#64748b"/>
    <path d={`M${x - 22} 92 L${x - 18} 116 H${x + 18} L${x + 22} 92`} fill="#e2e8f0" stroke="#64748b" strokeWidth="2"/>
    {plein && <ellipse cx={x} cy="110" rx="12" ry="5" fill="#38bdf8" stroke={BLEU}/>}
    <line x1={x} y1="126" x2={x} y2="196" stroke={ORANGE} strokeWidth="2.2"/><line x1={x + 3} y1="126" x2={x + 3} y2="196" stroke={BLEU} strokeWidth="2.2"/>
    <text x={x} y={70} textAnchor="middle" fontSize={13 * f} fontWeight="700" fill={INK}>{nom}</text>
    <text x={x} y={70 + 15 * f} textAnchor="middle" fontSize={12 * f} fill={GRIS}>{sous}</text>
  </g>;
  return (
    <svg viewBox="0 0 440 250" width="100%" role="img" aria-label="Principe de l’analyse calorimétrique différentielle : dans un four, un creuset contient l’échantillon de polymère, l’autre creuset est vide (référence). Les deux sont chauffés à la même vitesse, 10 °C par minute ; l’appareil mesure la différence de flux thermique qu’il faut leur fournir."
      style={{ display: 'block', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      <style>{`@keyframes dsc-r { 0%,100% { opacity: .55 } 50% { opacity: 1 } } .dsc-res { animation: dsc-r 1.6s ease-in-out infinite } @media (prefers-reduced-motion: reduce) { .dsc-res { animation: none } }`}</style>
      <defs><linearGradient id="dsc-four" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient></defs>
      <rect x="20" y="40" width="270" height="170" rx="16" fill="url(#dsc-four)" stroke={GRIS} strokeWidth="2"/>
      <rect x="36" y="80" width="238" height="112" rx="10" fill="#fff7ed" stroke="#fdba74"/>
      <text x={155} y={32} textAnchor="middle" fontSize={13.5 * f} fontWeight="700" fill={INK}>four : même chauffe pour les deux creusets</text>
      {creuset(100, true, 'échantillon', '≈ 10 mg de polymère')}
      {creuset(210, false, 'référence', 'creuset vide')}
      <path className={anime ? 'dsc-res' : undefined} d="M44 184 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8" fill="none" stroke={ROUGE} strokeWidth="3" strokeLinejoin="round"/>
      <text x={155} y={205} textAnchor="middle" fontSize={12 * f} fill={ROUGE} fontWeight="700">résistance chauffante</text>
      <path d="M103 196 V228 H318" fill="none" stroke={GRIS} strokeWidth="2"/><path d="M213 196 V222 H318" fill="none" stroke={GRIS} strokeWidth="2"/>
      <rect x="318" y="150" width="108" height="88" rx="10" fill="#0f172a"/>
      <path d="M330 220 H350 q8 0 10 -8 q3 -10 6 0 H385 q5 -30 10 0 H414" fill="none" stroke="#34d399" strokeWidth="2.2"/>
      <text x={372} y={168} textAnchor="middle" fontSize={11.5 * f} fill="#e2e8f0" fontWeight="700">thermogramme</text>
      <text x={372} y={58} textAnchor="middle" fontSize={12.5 * f} fill={INK} fontWeight="700">on mesure la</text>
      <text x={372} y={58 + 15 * f} textAnchor="middle" fontSize={12.5 * f} fill={INK} fontWeight="700">différence de flux</text>
      <text x={372} y={58 + 30 * f} textAnchor="middle" fontSize={12.5 * f} fill={INK} fontWeight="700">thermique φ</text>
      <text x={372} y={58 + 48 * f} textAnchor="middle" fontSize={12 * f} fill={GRIS}>chauffe : 10 °C/min</text>
    </svg>);
}
export { VERT, ROUGE, BLEU, ORANGEF };

// Schéma d'exercice (type 'dsc' de SchemasC1.jsx) : thermogramme d'un polymère du catalogue, sans repère ni tangentes.
//  poly : identifiant (ps, pmma, pvc-18, pet-t, pet-l, pp, pa66) ; endoHaut : sens d'affichage ; fleche : 'tg' | 'tc' | 'tf' (flèche « ? » vers l'événement)
export function SchemaDsc({ poly = 'ps', endoHaut = true, fleche = null, titre, nomCache = false }) {
  const p = M.polymere(poly); if (!p) return null;
  const e = fleche ? M.evenements(p).find(x => x.type === fleche) : null;
  return <div style={{ margin: '8px auto', maxWidth: 500 }}><SvgThermogramme p={p} etroit endoHaut={endoHaut} fleche={e || null} titre={titre || (nomCache ? 'Thermogramme' : p.nom)}
    label={`Thermogramme DSC${nomCache ? '' : ` du ${p.nom}`}, chauffe à 10 °C par minute, phénomènes endothermiques ${endoHaut ? 'vers le haut' : 'vers le bas'}.`}/></div>;
}
