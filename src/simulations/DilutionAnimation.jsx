/* eslint-disable react-refresh/only-export-components */
// Animation détaillée d'une dilution à la pipette jaugée (simulation 457, BTS « Préparer une solution au laboratoire »).
// Même principe que l'animation de la dissolution (Sol1Animation.jsx, sim 420) : 5 gestes découpés en temps lents, lecture, pause,
// gestes cliquables, vitesse ; loupe sur le ménisque (pipette puis fiole), œil au niveau du trait.
// Gestes exacts (Nils, 18 déc. : « on forme des techniciens supérieurs, ça doit être parfait ») :
//   1. verser un peu de solution mère dans un bécher propre et sec (on ne pipette jamais dans le flacon), propipette, rinçage de la pipette ;
//   2. aspirer au-dessus du trait, ajuster le bas du ménisque au trait, pointe contre la paroi du bécher, hors du liquide ;
//   3. pipette verticale, pointe contre la paroi intérieure du col de la fiole inclinée, écoulement libre, attente, dernière goutte non soufflée ;
//   4. eau distillée aux deux tiers, agitation circulaire, complément à 1 cm du trait, goutte à goutte jusqu'au trait (œil au niveau du trait) ;
//   5. boucher, retourner plusieurs fois en tenant le bouchon.
// Option eauDabord (acide concentré) : la fiole contient déjà de l'eau avant le transfert (on verse l'acide dans l'eau).
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { KIT, styleBouton, stylePetitBouton, styleBoite } from "../commun";
import { useEtroit } from "./exploAnim";

const NB = '\u00a0';
const BLEU = '#0369a1', ORANGE = '#ea580c', VERRE = '#64748b', TXT = '#0f172a', TXT2 = '#475569';
export const GESTES_DIL = ['1. Préparer', '2. Prélever', '3. Transférer', '4. Compléter', '5. Homogénéiser'];
const reduit = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PHASES = [
  { d: 4.6, g: 0, txt: () => 'Verser un peu de solution mère dans un petit bécher propre et sec. On ne pipette jamais directement dans le flacon : on risquerait de le contaminer.' },
  { d: 2.8, g: 0, txt: ({ Vp }) => `Adapter la propipette sur la pipette jaugée de ${Vp}${NB}mL (jamais de pipetage à la bouche).` },
  { d: 5.4, g: 0, txt: () => 'Rincer la pipette : aspirer un peu de solution, en mouiller les parois, puis la jeter dans le bécher de récupération.' },
  { d: 4.0, g: 1, txt: () => 'Plonger la pointe dans la solution et aspirer un peu au-dessus du trait de jauge.' },
  { d: 5.8, g: 1, txt: () => 'Sortir la pointe du liquide, la poser contre la paroi du bécher, pipette verticale ; laisser descendre jusqu’à ce que le bas du ménisque soit sur le trait (loupe), l’œil au niveau du trait.' },
  { d: 4.0, g: 2, txt: ({ o }) => (o.eauDabord ? 'La fiole contient déjà de l’eau distillée (on verse toujours l’acide dans l’eau). Incliner légèrement la fiole ; pointe de la pipette contre la paroi intérieure du col, pipette verticale.' : 'Incliner légèrement la fiole jaugée ; poser la pointe de la pipette contre la paroi intérieure du col, pipette verticale.') },
  { d: 5.6, g: 2, txt: () => 'Laisser la pipette se vider librement, puis attendre quelques secondes, pointe toujours contre la paroi. La goutte qui reste dans la pointe est prévue par l’étalonnage : on ne la souffle pas.' },
  { d: 2.6, g: 2, txt: () => 'Retirer la pipette et redresser la fiole.' },
  { d: 4.0, g: 3, txt: () => 'Ajouter de l’eau distillée à la pissette jusqu’aux deux tiers environ de la fiole.' },
  { d: 4.0, g: 3, txt: () => 'Agiter par un mouvement circulaire, fiole posée : la solution se mélange.' },
  { d: 3.6, g: 3, txt: () => 'Compléter avec de l’eau distillée jusqu’à environ 1 cm sous le trait de jauge.' },
  { d: 5.6, g: 3, txt: () => 'Finir goutte à goutte, l’œil au niveau du trait de jauge (loupe à gauche).' },
  { d: 3.0, g: 3, txt: ({ Vf }) => `Le bas du ménisque est sur le trait de jauge : la solution occupe exactement ${Vf}${NB}mL.` },
  { d: 2.2, g: 4, txt: () => 'Boucher la fiole.' },
  { d: 6.4, g: 4, txt: () => 'Retourner la fiole plusieurs fois en tenant le bouchon : l’eau ajoutée en dernier se mélange, la solution devient homogène.' },
  { d: 2.8, g: 4, txt: ({ F }) => `La solution fille est prête : sa concentration est ${F} fois plus petite que celle de la solution mère.` },
];
const DEB = []; { let a = 0; for (const p of PHASES) { DEB.push(a); a += p.d; } }
export const DUREE_DIL = DEB[DEB.length - 1] + PHASES[PHASES.length - 1].d;
const debutGeste = g => DEB[PHASES.findIndex(p => p.g === g)];
const finGeste = g => { const i = PHASES.map(p => p.g).lastIndexOf(g); return DEB[i] + PHASES[i].d; };
const phaseA = t => { let i = 0; while (i < PHASES.length - 1 && t >= DEB[i + 1] - 1e-9) i++; return i; };
// instants remarquables, pour les scènes fixes du parcours guidé
export const INSTANTS_DIL = { paillasse: 0, preleve: DEB[4] + PHASES[4].d, transfert: DEB[6] + PHASES[6].d * 0.4, complete: DEB[11], fin: DUREE_DIL };

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (a, b, u) => a + (b - a) * u;
const ease = u => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const seg = (u, a, b) => cl((u - a) / (b - a));

// ---------- géométrie ----------
const SOL = 318;                                   // dessus de la paillasse
const FX = 404, FW = 96, FH = 182, FN = 7, FR = FW / 2;
const FY = SOL - FH, F_BASE = SOL, F_YC = FY + FH * 0.5, F_YT = FY + FH * 0.18;
const F_BAS = F_BASE - 1, F_HAUT = F_YC + FR * 0.15;
const niveauF = v => (v <= 0.9 ? F_BAS - (v / 0.9) * (F_BAS - F_HAUT) : F_HAUT - ((v - 0.9) / 0.1) * (F_HAUT - F_YT));
const CONTOUR = (() => {
  const x = FX, y = FY, n = FN, R = FR, yb = F_BASE, yc = F_YC, f = R * 0.66, rc = R * 0.22;
  return `M ${x - n - 2} ${y} L ${x - n} ${y + 4} L ${x - n} ${yc} C ${x - n} ${yc + R * 0.5}, ${x - R} ${yc + R * 0.5}, ${x - R} ${yb - R * 0.6}`
    + ` C ${x - R} ${yb - R * 0.3}, ${x - f - rc * 0.2} ${yb}, ${x - f + rc} ${yb} L ${x + f - rc} ${yb}`
    + ` C ${x + f + rc * 0.2} ${yb}, ${x + R} ${yb - R * 0.3}, ${x + R} ${yb - R * 0.6} C ${x + R} ${yc + R * 0.5}, ${x + n} ${yc + R * 0.5}, ${x + n} ${yc} L ${x + n} ${y + 4} L ${x + n + 2} ${y}`;
})();
const PIVOT_Y = (FY + F_BASE) / 2;
const INCL = 10;                                   // inclinaison de la fiole pendant le transfert (degrés)
const rot = (x, y, a, ox, oy) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return { x: ox + (x - ox) * c - (y - oy) * s, y: oy + (x - ox) * s + (y - oy) * c }; };
// point de contact de la pointe : paroi intérieure gauche du col, 24 unités sous le haut, fiole inclinée (pivot : bas de la fiole)
const PIV_INCL = { x: FX + FR * 0.62, y: F_BASE };   // la fiole inclinée repose sur le bord droit de son fond
const POINTE_FIOLE = rot(FX - FN + 1.6, FY + 26, INCL, PIV_INCL.x, PIV_INCL.y);
// bécher de prélèvement (centre BX), bécher de récupération (centre DX)
const BX = 170, BW = 66, BH = 84, B_HAUT = SOL - BH;
const DX = 268, DW = 48, DH = 58;
const niveauB = b => SOL - 2 - b * (BH - 8);
// pipette jaugée : pointe en (px, ty) ; tube de pointe 50, bulbe 44 (rx 10), tube supérieur 66, trait à 24 au-dessus du bulbe
const P_BULBE_B = 50, P_BULBE_H = 94, P_TRAIT = 118, P_HAUT = 160;
const niveauP = (ty, f) => {
  if (f <= 0) return ty;
  if (f <= 0.05) return ty - (f / 0.05) * P_BULBE_B;
  if (f <= 0.93) return ty - P_BULBE_B - ((f - 0.05) / 0.88) * (P_BULBE_H - P_BULBE_B);
  if (f <= 1) return ty - P_BULBE_H - ((f - 0.93) / 0.07) * (P_TRAIT - P_BULBE_H);
  return ty - P_TRAIT - ((f - 1) / 0.15) * 30;
};

// ---------- état de la scène à l'instant t ----------
export function etatDil(t, { r = 0.1, eauDabord = false } = {}) {
  const P = i => cl((t - DEB[i]) / PHASES[i].d);
  const e = {};
  // flacon de solution mère : bouche (x, y), angle ; versement vers le bécher
  const u0 = P(0);
  const aller = ease(seg(u0, 0, 0.28)), retour = ease(seg(u0, 0.8, 1));
  const k = aller * (1 - retour);
  e.flacon = { x: lin(62, 146, k), y: lin(SOL - 100, B_HAUT - 18, k), a: lin(0, 112, k), bouche: t < DEB[0] + PHASES[0].d * 0.98 && t >= DEB[0] + 0.15 };
  e.verse = t >= DEB[0] && u0 > 0.3 && u0 < 0.76;
  // niveau dans le bécher de prélèvement
  let b = 0.52 * ease(seg(u0, 0.3, 0.76));
  const u2 = P(2), u3 = P(3), u4 = P(4);
  if (t >= DEB[2]) b -= 0.06 * seg(u2, 0.2, 0.45);
  if (t >= DEB[3]) b -= 0.22 * ease(seg(u3, 0.35, 1));
  if (t >= DEB[4]) b += 0.03 * seg(u4, 0.3, 0.9);
  e.b = t < DEB[0] ? 0 : b;
  // déchets de rinçage
  e.dech = t >= DEB[2] ? 0.18 * seg(u2, 0.75, 1) : 0;
  // pipette : position de la pointe, remplissage f (1 : trait de jauge)
  const u1 = P(1), u5 = P(5), u6 = P(6), u7 = P(7);
  let px = BX, ty = B_HAUT - 30, f = 0, vis = t >= DEB[1] - 0.01, poire = t >= DEB[1] ? lin(-46, 0, ease(seg(u1, 0.1, 0.8))) : -46;
  const dedans = niveauB(0.2);       // pointe au fond du bécher
  if (t >= DEB[2]) {
    if (u2 < 0.25) ty = lin(B_HAUT - 30, dedans, ease(seg(u2, 0, 0.22)));
    else if (u2 < 0.45) { ty = dedans; f = 0.3 * seg(u2, 0.25, 0.45); }
    else if (u2 < 0.75) { const a = ease(seg(u2, 0.45, 0.75)); f = 0.3; px = lin(BX, DX, a); ty = lin(dedans, SOL - DH - 22, seg(a, 0, 0.4)); }
    else { px = DX; ty = SOL - DH - 22; f = 0.3 * (1 - seg(u2, 0.78, 1)); }
  }
  if (t >= DEB[3]) { const a = ease(seg(u3, 0, 0.3)); px = lin(DX, BX, a); ty = a < 1 ? lin(SOL - DH - 22, B_HAUT - 30, a) : lin(B_HAUT - 30, dedans, ease(seg(u3, 0.3, 0.42))); if (u3 >= 0.42) ty = dedans; f = 1.12 * ease(seg(u3, 0.45, 1)); }
  const contact = { x: BX - BW / 2 + 9, y: niveauB(e.b) - 22 };   // pointe contre la paroi, au-dessus du liquide
  if (t >= DEB[4]) { const a = ease(seg(u4, 0, 0.28)); px = lin(BX, contact.x, a); ty = lin(dedans, contact.y, a); f = 1.12 - 0.12 * ease(seg(u4, 0.32, 0.88)); }
  e.gouttesB = t >= DEB[4] && u4 > 0.32 && u4 < 0.88;
  e.contactB = contact;
  // transfert
  const incl = t >= DEB[5] && t < DEB[8] ? INCL * (t < DEB[7] ? ease(seg(u5, 0.45, 0.9)) : 1 - ease(seg(u7, 0.4, 1))) : 0;
  e.incl = incl;
  if (t >= DEB[5]) {
    const a1 = ease(seg(u5, 0, 0.35)), a2 = ease(seg(u5, 0.35, 0.95));
    const haut = 152;
    px = lin(contact.x, POINTE_FIOLE.x, a2); ty = a2 > 0 ? lin(haut, POINTE_FIOLE.y, a2) : lin(contact.y, haut, a1); f = 1;
  }
  if (t >= DEB[6]) { px = POINTE_FIOLE.x; ty = POINTE_FIOLE.y; f = Math.max(0.012, 1 - ease(seg(u6, 0.05, 0.72))); }
  if (t >= DEB[7]) { const a = ease(seg(u7, 0, 0.6)); px = lin(POINTE_FIOLE.x, 300, a); ty = lin(POINTE_FIOLE.y, 60, a); f = 0.012; vis = u7 < 0.62; }
  e.ecoule = t >= DEB[6] && u6 > 0.05 && u6 < 0.72;
  e.attente = t >= DEB[6] && u6 >= 0.72 && t < DEB[7];
  e.pip = vis && t < DEB[8] ? { x: px, ty, f, poire } : null;
  // fiole : volume v (fraction du volume jaugé), couches (bas : solution transférée, haut : eau), mélange
  const v0 = eauDabord ? 0.45 : 0;
  const rr = cl(r, 0.02, 0.5);
  let v = v0, vTrans = 0;
  if (t >= DEB[6]) vTrans = rr * ease(seg(u6, 0.05, 0.72));
  v = v0 + vTrans;
  const u8 = P(8), u9 = P(9), u10 = P(10), u11 = P(11), u14 = P(14);
  const v2 = Math.max(0.66, v0 + rr + 0.05);
  if (t >= DEB[8]) v = lin(v0 + rr, v2, ease(seg(u8, 0.1, 0.95)));
  if (t >= DEB[10]) v = lin(v2, 0.975, ease(seg(u10, 0.1, 0.95)));
  const gouttes = 6;
  if (t >= DEB[11]) v = 0.975 + 0.025 * Math.min(1, Math.floor(seg(u11, 0.05, 0.92) * gouttes + 1e-9) / gouttes);
  e.v = v;
  e.gouttesPhase = t >= DEB[11] && t < DEB[12] ? (seg(u11, 0.05, 0.92) * gouttes) % 1 : null;
  // mélange : m1 après l’agitation (phase 9), m2 après les retournements
  e.m1 = t < DEB[9] ? 0 : ease(seg(u9, 0.05, 0.9));
  e.m2 = t < DEB[14] ? 0 : cl(seg(u14, 0.05, 0.95) * 1.15);
  e.vSep1 = eauDabord ? null : rr;          // hauteur (volume) de la solution transférée avant mélange
  e.vSep2 = v2;                            // volume après les deux tiers (la suite est de l’eau pure jusqu’au retournement)
  e.agite = t >= DEB[9] && t < DEB[10] ? u9 : null;
  // pissette
  e.pis = null;
  if (t >= DEB[8] && t < DEB[9]) e.pis = { x: FX + 18, y: FY - 36, jet: u8 > 0.08 && u8 < 0.95 ? [[FX + 18, FY - 36], [FX + 2, FY + 14]] : null };
  if (t >= DEB[10] && t < DEB[11]) e.pis = { x: FX + 18, y: FY - 36, jet: u10 > 0.08 && u10 < 0.95 ? [[FX + 18, FY - 36], [FX + 2, FY + 14]] : null };
  if (t >= DEB[11] && t < DEB[12]) e.pis = { x: FX + 4, y: FY - 22, jet: null };
  // loupes
  e.loupeP = t >= DEB[4] + PHASES[4].d * 0.2 && t < DEB[5] + 0.6 ? cl(Math.min((t - DEB[4] - PHASES[4].d * 0.2) / 0.5, (DEB[5] + 0.6 - t) / 0.5)) : 0;
  e.fLoupe = f;
  e.loupeF = t >= DEB[11] - 0.4 && t < DEB[13] + 0.6 ? cl(Math.min((t - DEB[11] + 0.4) / 0.5, (DEB[13] + 0.6 - t) / 0.5)) : 0;
  e.meniscOk = t >= DEB[12];
  // bouchon, retournements
  const u13 = P(13);
  e.bouchon = t < DEB[13] ? null : { dy: lin(-50, 0, ease(u13)) };
  e.rot = t >= DEB[14] && t < DEB[15] ? 180 * (1 - Math.cos(2 * Math.PI * 3 * seg(u14, 0.05, 0.95))) / 2 : 0;
  e.pret = t >= DEB[15];
  return e;
}

// ---------- dessins ----------
const Echelle = createContext(1);
const T = ({ x, y, children, s = 14, c = TXT, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s * useContext(Echelle)} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
const teinte = (c, k) => `rgba(${c[0]},${c[1]},${c[2]},${(0.06 + 0.62 * cl(k)).toFixed(3)})`;
function Flacon({ x, y, a, coul, bouche, lib }) {
  // bouche en (x, y), corps « sous » la bouche dans le repère tourné
  return <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <rect x={-24} y={12} width="48" height="88" rx="8" fill={coul} stroke={VERRE} strokeWidth="2"/>
    <rect x={-24} y={12} width="48" height="12" rx="6" fill="#fff" opacity=".55"/>
    <path d="M -9 12 L -9 2 L 9 2 L 9 12" fill="#f8fafc" stroke={VERRE} strokeWidth="2"/>
    {!bouche && <rect x={-12} y={-8} width="24" height="11" rx="3" fill="#334155"/>}
    <rect x={-18} y={40} width="36" height="26" rx="3" fill="#fff" stroke="#cbd5e1"/>
    <text x="0" y="57" textAnchor="middle" fontSize="10" fontWeight="800" fill={TXT}>{lib}</text>
  </g>;
}
function Becher({ x, w, h, b, coul, bec = true }) {
  const g = x - w / 2, d = x + w / 2, top = SOL - h, yl = SOL - 2 - b * (h - 8);
  return <g>
    {b > 0.004 && <rect x={g + 2} y={yl} width={w - 4} height={SOL - 2 - yl} fill={coul}/>}
    <path d={`M ${g - (bec ? 5 : 0)} ${top - 3} Q ${g} ${top} ${g} ${top + 4} L ${g} ${SOL - 5} Q ${g} ${SOL} ${g + 5} ${SOL} L ${d - 5} ${SOL} Q ${d} ${SOL} ${d} ${SOL - 5} L ${d} ${top}`} fill="none" stroke={VERRE} strokeWidth="2.2" strokeLinejoin="round"/>
    {[0.3, 0.55, 0.8].map(k => <line key={k} x1={d - 10} x2={d - 2} y1={SOL - k * h} y2={SOL - k * h} stroke="#94a3b8" strokeWidth="1.2"/>)}
  </g>;
}
function Pipette({ x, ty, f, poire, coul, cote, Vp, id }) {
  const yb = ty - P_BULBE_B, ybh = ty - P_BULBE_H, yt = ty - P_TRAIT, yh = ty - P_HAUT, yc = (yb + ybh) / 2, ry = (yb - ybh) / 2;
  const yL = niveauP(ty, f);
  return <g>
    <clipPath id={id}><path d={`M ${x - 1} ${ty} L ${x - 2} ${ty - 10} L ${x - 2} ${yb} L ${x - 2} ${yb} A 8.5 ${ry - 1} 0 0 1 ${x - 2} ${ybh} L ${x - 2} ${yh} L ${x + 2} ${yh} L ${x + 2} ${ybh} A 8.5 ${ry - 1} 0 0 1 ${x + 2} ${yb} L ${x + 2} ${ty - 10} L ${x + 1} ${ty} Z`}/></clipPath>
    {f > 0 && <rect x={x - 11} y={yL} width="22" height={ty - yL + 1} fill={coul} clipPath={`url(#${id})`}/>}
    {f > 0 && f < 0.03 && <ellipse cx={x} cy={ty - 2} rx="1.8" ry="2.6" fill={coul}/>}
    <path d={`M ${x - 1.2} ${ty} L ${x - 3} ${ty - 10} L ${x - 3} ${yb + 1} Q ${x - 3} ${yb - 2} ${x - 6} ${yb - 4}`} fill="none" stroke={VERRE} strokeWidth="1.6"/>
    <path d={`M ${x + 1.2} ${ty} L ${x + 3} ${ty - 10} L ${x + 3} ${yb + 1} Q ${x + 3} ${yb - 2} ${x + 6} ${yb - 4}`} fill="none" stroke={VERRE} strokeWidth="1.6"/>
    <ellipse cx={x} cy={yc} rx="10" ry={ry} fill="rgba(241,245,249,0.25)" stroke={VERRE} strokeWidth="1.6"/>
    <line x1={x - 3} x2={x - 3} y1={ybh + 1} y2={yh} stroke={VERRE} strokeWidth="1.6"/><line x1={x + 3} x2={x + 3} y1={ybh + 1} y2={yh} stroke={VERRE} strokeWidth="1.6"/>
    <line x1={x - 6} x2={x + 6} y1={yt} y2={yt} stroke={TXT} strokeWidth="1.8"/>
    <g transform={`translate(0 ${poire})`} opacity={poire < -40 ? 0 : 1}>
      <rect x={x - 5} y={yh - 8} width="10" height="12" rx="2" fill="#7f1d1d"/>
      <ellipse cx={x} cy={yh - 22} rx="12" ry="15" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.4"/>
      <ellipse cx={x - 4} cy={yh - 27} rx="3" ry="5" fill="#fca5a5" opacity=".7"/>
    </g>
    {poire > -40 && <T x={x + cote * 18} y={yh - 18} s={12.5} a={cote > 0 ? 'start' : 'end'} c={TXT2} w={600}>propipette</T>}
    <T x={x + cote * 16} y={yc + 4} s={12.5} a={cote > 0 ? 'start' : 'end'} c={TXT2} w={600}>{`pipette jaugée ${Vp}${NB}mL`}</T>
    <T x={x + cote * 10} y={yt + 4} s={11.5} a={cote > 0 ? 'start' : 'end'} c={TXT2} w={600}>trait</T>
  </g>;
}
function Pissette({ x, y, jet }) {
  const bx = x + 38, by = y - 8;
  return <g>
    <path d={`M ${bx} ${by - 2} L ${bx} ${by - 14} Q ${bx} ${by - 22} ${bx - 10} ${by - 18} L ${x} ${y}`} fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x={bx - 7} y={by - 4} width="14" height="7" rx="2" fill="#475569"/>
    <rect x={bx - 17} y={by + 3} width="34" height="44" rx="9" fill="#e0f2fe" stroke="#64748b" strokeWidth="2"/>
    <T x={bx} y={by - 28} s={12.5} c={BLEU}>eau distillée</T>
    {jet && <path d={`M ${jet[0][0]} ${jet[0][1]} Q ${(jet[0][0] + jet[1][0]) / 2} ${Math.min(jet[0][1], jet[1][1]) - 6} ${jet[1][0]} ${jet[1][1]}`} fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="5 3" className="dila-jet"/>}
  </g>;
}
// loupe sur un trait de jauge : (cx, cy) centre, (tx, ty) point visé, d : demi-largeur du tube agrandi, k : 0 (ménisque bas) → 1 (sur le trait)
function Loupe({ id, cx, cy, r, tx, ty, d, k, ok, coul, haut = false, op }) {
  const yT = cy, yM = haut ? lin(cy - 46, yT, k) : lin(cy + 50, yT, k);
  const g = cx - d, dr = cx + d;
  return <g opacity={op}>
    <line x1={cx + (tx > cx ? r * 0.93 : -r * 0.93)} y1={cy} x2={tx} y2={ty} stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 3"/>
    <circle cx={cx} cy={cy} r={r} fill="white" stroke="#334155" strokeWidth="2.5"/>
    <clipPath id={id}><circle cx={cx} cy={cy} r={r - 2}/></clipPath>
    <g clipPath={`url(#${id})`}>
      <path d={`M ${g} ${yM - 8} Q ${g + 3} ${yM} ${cx} ${yM} Q ${dr - 3} ${yM} ${dr} ${yM - 8} L ${dr} ${cy + r} L ${g} ${cy + r} Z`} fill={coul}/>
      <path d={`M ${g} ${yM - 8} Q ${g + 3} ${yM} ${cx} ${yM} Q ${dr - 3} ${yM} ${dr} ${yM - 8}`} fill="none" stroke="#0284c7" strokeWidth="2"/>
      <line x1={g} x2={g} y1={cy - r} y2={cy + r} stroke={VERRE} strokeWidth="3"/><line x1={dr} x2={dr} y1={cy - r} y2={cy + r} stroke={VERRE} strokeWidth="3"/>
      <line x1={g - 8} x2={dr + 8} y1={yT} y2={yT} stroke={TXT} strokeWidth="2.4"/>
      <line x1={cx - r} x2={g - 10} y1={yT} y2={yT} stroke={ok ? '#15803d' : '#94a3b8'} strokeWidth="1.4" strokeDasharray="4 3"/>
    </g>
    <g transform={`translate(${cx - r + 14} ${yT})`}><path d="M -10 0 Q 0 -8 10 0 Q 0 8 -10 0 Z" fill="white" stroke={TXT} strokeWidth="1.6"/><circle cx="2" cy="0" r="3" fill={TXT}/></g>
    <T x={dr + 6} y={yT - 8} s={12.5} a="start" c={TXT} w={700}>trait</T>
    <T x={cx} y={cy + r + 18} s={13} c={ok ? '#15803d' : TXT2} w={700}>{ok ? '✓ ménisque sur le trait' : 'bas du ménisque'}</T>
  </g>;
}

export function SceneDilution({ t, Vp = 10, Vf = 100, F, couleur = [29, 78, 216], kMere = 1, libMere = 'solution mère', eauDabord = false, grand = false, label }) {
  const r = Vp / Vf, Fx = F ?? Math.round(Vf / Vp);
  const e = etatDil(t, { r, eauDabord });
  const cM = teinte(couleur, kMere), cEau = 'rgba(224,242,254,0.9)';
  const ph = phaseA(Math.min(t, DUREE_DIL - 1e-6)), geste = PHASES[ph].g;
  // couleur dans la fiole : couches [volume du haut de la couche, concentration relative] ; vA : contenu après le transfert
  const v0 = eauDabord ? 0.45 : 0, vT = Math.max(0, Math.min(r, e.v - v0)), vA = v0 + vT;
  const kA = eauDabord ? (vA > 0 ? kMere * vT / vA : 0) : kMere;
  const kDeux = kMere * r / Math.max(e.vSep2, 0.01), kFin = kMere * r;
  let couches;
  if (e.v <= vA + 1e-6) couches = [[e.v, kA]];
  else if (e.v <= e.vSep2 + 1e-6) couches = [[vA, lin(kA, kDeux, e.m1)], [e.v, lin(0, kDeux, e.m1)]];
  else couches = [[e.vSep2, lin(kDeux, kFin, e.m2)], [e.v, lin(0, kFin, e.m2)]];
  const enRot = e.rot > 0.5, cosr = Math.cos(e.rot * Math.PI / 180), bulleY = lin(FY + 18, F_BASE - 14, (1 - cosr) / 2);
  const agX = e.agite != null ? 4 * Math.sin(2 * Math.PI * 3 * e.agite) : 0, agA = 0, dyR = -50 * (1 - Math.cos(e.rot * Math.PI / 180)) / 2;
  const ang = e.incl + e.rot + agA, pivX = e.incl > 0 ? PIV_INCL.x : FX, piv = e.agite != null || e.incl > 0 ? F_BASE : PIVOT_Y;
  const pipCote = e.pip && e.pip.x > 225 ? -1 : 1;
  const lib = libMere.length > 14 ? 'mère' : libMere.replace('solution ', '');
  return (
    <Echelle.Provider value={grand ? 1.3 : 1}><svg viewBox="0 -44 520 392" className="sans-zoom" style={{ width: '100%', maxWidth: 560, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10, border: '1px solid #e2e8f0' }} role="img"
      aria-label={label || `Dilution : ${GESTES_DIL[geste]} ; ${PHASES[ph].txt({ Vp, Vf, F: Fx, o: { eauDabord } })}`}>
      <defs>
        <clipPath id="dila-clip"><path d={CONTOUR + ' Z'} transform={`translate(0 ${dyR}) rotate(${ang} ${pivX} ${piv}) translate(${agX} 0)`}/></clipPath>
        <marker id="dila-fl" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={ORANGE}/></marker>
      </defs>
      <T x={12} y={-20} s={18} a="start" c={ORANGE}>{GESTES_DIL[geste]}</T>
      <rect x="0" y={SOL} width="520" height="30" fill="#f1f5f9"/><line x1="0" x2="520" y1={SOL} y2={SOL} stroke="#cbd5e1" strokeWidth="2"/>
      {/* bécher de prélèvement et bécher de récupération */}
      <Becher x={BX} w={BW} h={BH} b={e.b} coul={cM}/>
      <Becher x={DX} w={DW} h={DH} b={e.dech} coul={teinte(couleur, kMere * 0.8)}/>
      <T x={BX} y={SOL + 20} s={12.5} c={TXT2} w={600}>bécher</T>
      <T x={DX} y={SOL + 20} s={12.5} c={TXT2} w={600}>récupération</T>
      {/* versement depuis le flacon */}
      {e.verse && <path d={`M ${e.flacon.x + 2} ${e.flacon.y + 4} Q ${e.flacon.x + 10} ${e.flacon.y + 30} ${e.flacon.x + 12} ${niveauB(e.b)}`} fill="none" stroke={cM} strokeWidth="4" strokeLinecap="round"/>}
      <Flacon x={e.flacon.x} y={e.flacon.y} a={e.flacon.a} coul={cM} bouche={e.flacon.bouche} lib={lib}/>
      {e.flacon.bouche && <rect x={16} y={SOL - 11} width="24" height="11" rx="3" fill="#334155"/>}
      <T x={62} y={SOL + 20} s={12.5} c={TXT2} w={600}>{libMere.length > 14 ? 'solution mère' : libMere}</T>
      {/* fiole jaugée */}
      <g clipPath="url(#dila-clip)">
        {enRot ? <><rect x={FX - FR - 60} y={FY - 60} width={2 * FR + 120} height={FH + 120} fill={teinte(couleur, kFin)}/><ellipse cx={FX} cy={bulleY + dyR} rx="6" ry="9" fill="white" opacity="0.9"/></>
          : couches.slice().reverse().map(([vv, k], i) => vv > 0.001 && <rect key={i} x={FX - FR - 60} y={niveauF(vv)} width={2 * FR + 120} height={F_BASE - niveauF(vv) + 20} fill={k > 0.005 ? teinte(couleur, k) : cEau}/>)}
      </g>
      <g transform={`translate(0 ${dyR}) rotate(${ang} ${pivX} ${piv}) translate(${agX} 0)`}>
        <path d={CONTOUR} fill="none" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"/>
        <path d={`M ${FX - FR * 0.45} ${F_YC + FR * 0.62} Q ${FX - FR * 0.78} ${F_YC + FR * 0.75} ${FX - FR * 0.8} ${F_BASE - FR * 0.75}`} fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.8"/>
        <line x1={FX - FN - 6} x2={FX + FN + 6} y1={F_YT} y2={F_YT} stroke={TXT} strokeWidth="2"/>
        {!enRot && e.incl < 1 && <T x={FX + FN + 10} y={F_YT + 4} s={12.5} a="start" c={TXT2} w={600}>trait de jauge</T>}
        {!enRot && <T x={FX} y={F_BASE - FR * 0.3} s={14}>{`${Vf}${NB}mL`}</T>}
        {e.bouchon && <g transform={`translate(0 ${e.bouchon.dy})`}><path d={`M ${FX - 9} ${FY - 12} L ${FX + 9} ${FY - 12} L ${FX + 7} ${FY + 6} L ${FX - 7} ${FY + 6} Z`} fill="#475569"/><rect x={FX - 12} y={FY - 16} width="24" height="6" rx="2" fill="#334155"/></g>}
      </g>
      <T x={FX} y={SOL + 20} s={12.5} c={TXT2} w={600}>{`fiole jaugée ${Vf}${NB}mL`}</T>
      {/* écoulement le long de la paroi du col */}
      {e.ecoule && (() => { const a = rot(FX - FN + 1.6, FY + 30, INCL, PIV_INCL.x, PIV_INCL.y), b2 = rot(FX - FN + 1.6, F_YC, INCL, PIV_INCL.x, PIV_INCL.y); return <line x1={a.x} y1={a.y} x2={b2.x} y2={b2.y} stroke={cM} strokeWidth="2.4" strokeLinecap="round"/>; })()}
      {e.attente && <T x={POINTE_FIOLE.x - 16} y={POINTE_FIOLE.y + 46} s={13} a="end" c={ORANGE}>attendre…</T>}
      {/* gouttes qui tombent de la pointe pendant l’ajustage */}
      {e.gouttesB && e.pip && [0, 1].map(i => { const k = ((t * 1.4) + i / 2) % 1; return <ellipse key={i} cx={e.pip.x + 1} cy={lin(e.pip.ty + 2, niveauB(e.b), k * k)} rx="1.8" ry="2.6" fill={cM}/>; })}
      {/* repères de mouvement */}
      {e.agite != null && <><path d={`M ${FX - 56} ${F_BASE - 14} A 56 10 0 1 0 ${FX + 56} ${F_BASE - 14}`} fill="none" stroke={ORANGE} strokeWidth="2.2" markerEnd="url(#dila-fl)"/><T x={FX} y={FY - 18} s={14} c={ORANGE}>agiter en rond</T></>}
      {(enRot || (e.m2 > 0 && e.m2 < 1 && !e.pret)) && <><path d={`M ${FX + 66} ${PIVOT_Y - 60} A 70 70 0 0 1 ${FX + 66} ${PIVOT_Y + 60}`} fill="none" stroke={ORANGE} strokeWidth="2.2" markerEnd="url(#dila-fl)"/><T x={FX - 30} y={FY - 26} s={13.5} c={ORANGE}>retourner en tenant le bouchon</T></>}
      {e.pret && <T x={FX} y={FY - 22} s={14} c="#15803d">✓ solution homogène</T>}
      {e.incl > 4 && e.pip && <T x={FX + 56} y={F_YC + 30} s={12.5} a="start" c={TXT2} w={600}>fiole</T>}{e.incl > 4 && e.pip && <T x={FX + 56} y={F_YC + 46} s={12.5} a="start" c={TXT2} w={600}>inclinée</T>}
      {/* pipette, pissette, gouttes */}
      {e.pip && <Pipette x={e.pip.x} ty={e.pip.ty} f={e.pip.f} poire={e.pip.poire} coul={cM} cote={pipCote} Vp={Vp} id="dila-pip"/>}
      {e.pis && <Pissette x={e.pis.x} y={e.pis.y} jet={e.pis.jet}/>}
      {e.gouttesPhase != null && <ellipse cx={FX + 3} cy={lin(FY - 18, F_YT + 6, e.gouttesPhase ** 2)} rx="2.4" ry="3.4" fill="#38bdf8"/>}
      {/* loupes */}
      {e.loupeP > 0 && e.pip && <Loupe id="dila-lp" cx={330} cy={64} r={62} tx={e.pip.x + 3} ty={e.pip.ty - P_TRAIT} d={16} k={cl((1.12 - e.fLoupe) / 0.12)} ok={e.fLoupe <= 1.0005} haut coul={cM} op={e.loupeP}/>}
      {e.loupeF > 0 && <Loupe id="dila-lf" cx={140} cy={86} r={70} tx={FX - FN - 8} ty={F_YT} d={28} k={cl((e.v - 0.975) / 0.025)} ok={e.meniscOk} coul={teinte(couleur, kDeux * 0.6)} op={e.loupeF}/>}
    </svg></Echelle.Provider>);
}

// ---------- lecteur ----------
const btn = (actif, c) => ({ ...stylePetitBouton(actif, c), minHeight: 40 });
export function AnimationDilution({ Vp, Vf, F, couleur, kMere = 1, libMere, eauDabord = false, auto = false, cle = '' }) {
  const [t, setT] = useState(() => (reduit() ? DUREE_DIL : 0));
  const [joue, setJoue] = useState(false), [vit, setVit] = useState(1), [touche, setTouche] = useState(false);
  const [cleV, setCleV] = useState(cle);
  if (cleV !== cle) { setCleV(cle); setJoue(false); setT(reduit() ? DUREE_DIL : 0); }
  useEffect(() => {
    if (reduit() || !auto) return undefined;
    const id = setTimeout(() => setJoue(true), 700);
    return () => clearTimeout(id);
  }, [auto]);
  useEffect(() => {
    if (!joue) return undefined;
    let der = performance.now(), raf = 0, fini = false;
    const pas = now => {
      const dt = Math.min((now - der) / 1000, 0.05); der = now;
      setT(x => { const y = x + dt * vit; if (y >= DUREE_DIL) { fini = true; return DUREE_DIL; } return y; });
      if (fini) setJoue(false); else raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [joue, vit]);
  const termine = t >= DUREE_DIL - 1e-6;
  const lire = () => { setTouche(true); if (termine) setT(0); setJoue(true); };
  const allerGeste = g => { setTouche(true); setT(debutGeste(g)); setJoue(true); };
  const ph = phaseA(Math.min(t, DUREE_DIL - 1e-6)), gCour = PHASES[ph].g;
  const boite = useRef(null), etroit = useEtroit(boite, 480);
  const progG = g => cl((t - debutGeste(g)) / (finGeste(g) - debutGeste(g)));
  const Fx = F ?? Math.round(Vf / Vp);
  return (
    <div ref={boite}>
      <SceneDilution t={t} Vp={Vp} Vf={Vf} F={Fx} couleur={couleur} kMere={kMere} libMere={libMere} eauDabord={eauDabord} grand={etroit}/>
      <div aria-live="off" style={{ margin: '6px 4px 0', padding: '8px 10px', borderRadius: 8, background: '#fff7ed', border: '1.5px solid #fdba74', minHeight: 46, fontSize: 15, lineHeight: 1.45, color: KIT.txt }}>
        <strong style={{ color: '#9a3412' }}>{GESTES_DIL[gCour]}</strong> (temps {ph + 1} sur {PHASES.length}) : {PHASES[ph].txt({ Vp, Vf, F: Fx, o: { eauDabord } })}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', margin: '8px 4px 0' }}>
        {joue
          ? <button type="button" onClick={() => { setJoue(false); setTouche(true); }} style={styleBouton(true, '#475569')}>⏸ Pause</button>
          : <button type="button" onClick={lire} className={!touche && !termine && t <= 1e-6 ? 'dila-pulse' : undefined} style={styleBouton(true, BLEU)}>{termine ? '↻ Rejouer' : t > 1e-6 ? '▶ Reprendre' : '▶ Préparer la dilution'}</button>}
        {!termine && (joue || t > 1e-6) && <button type="button" onClick={() => { setTouche(true); setT(0); setJoue(true); }} style={btn(false, '#334155')}>↺ Recommencer</button>}
        <span role="group" aria-label="Vitesse de l’animation" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2 }}>Vitesse</span>
          {[[0.5, 'lente'], [1, 'normale'], [2, 'rapide']].map(([k, l]) => <button key={k} type="button" aria-pressed={vit === k} onClick={() => setVit(k)} style={btn(vit === k, BLEU)}>{l}</button>)}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 4, margin: '8px 4px 0' }}>
        {GESTES_DIL.map((n, g) => <button key={g} type="button" onClick={() => allerGeste(g)} aria-current={g === gCour ? 'step' : undefined} title={`Aller au geste ${n}`}
          style={{ ...styleBoite, cursor: 'pointer', padding: '5px 2px 4px', minHeight: 40, fontSize: 12.5, fontWeight: 700, lineHeight: 1.2, color: g === gCour ? '#9a3412' : KIT.txt2, borderColor: g === gCour ? ORANGE : KIT.bord, background: g === gCour ? '#fff7ed' : '#fff', overflow: 'hidden', position: 'relative' }}>
          {etroit ? <span aria-label={n}>{g + 1}</span> : n}<span aria-hidden="true" style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: `${100 * progG(g)}%`, background: ORANGE }}/></button>)}
      </div>
      <style>{`
        @keyframes dilaj { to { stroke-dashoffset: -16; } }
        .dila-jet { animation: dilaj .35s linear infinite; }
        @keyframes dilap { 0%, 100% { box-shadow: 0 0 0 0 rgba(3,105,161,.55); } 60% { box-shadow: 0 0 0 9px rgba(3,105,161,0); } }
        .dila-pulse { animation: dilap 1.6s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .dila-jet, .dila-pulse { animation: none; } }
      `}</style>
    </div>);
}
