/* eslint-disable react-refresh/only-export-components */
// Animation détaillée de la préparation d'une solution par dissolution (simulation 420, 1STL PCM).
// 5 gestes découpés en 14 temps lents : capsule de pesée et tare, spatule, entonnoir, rinçage de la capsule puis de l'entonnoir,
// remplissage aux deux tiers et agitation, complément jusqu'à 1 cm du trait puis goutte à goutte (loupe sur le ménisque, œil au niveau du trait),
// bouchon et retournements (la couche d'eau ajoutée, plus claire, se mélange).
// Deux usages : mode « complet » (exploration : lecture automatique à l'ouverture, pause, rejouer, gestes cliquables, vitesse)
// et mode « geste » (parcours guidé : le geste demandé par la carte est joué, avec pause et « Revoir ce geste »).
// L'ancienne scène fixe `Preparation` (Sol1Scene.jsx) est gardée telle quelle pour les autres étapes et les défis.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import * as S from "./sol1Modele";
import { KIT, styleBouton, stylePetitBouton, styleBoite } from "../commun";
import { reduitMouvement } from "./hookHorloge";
import { useEtroit } from "./exploAnim";

const NB = S.NB, ec = S.ecrit, nb = S.nbf;
const BLEU = '#0369a1', ORANGE = '#ea580c', VERRE = '#64748b', TXT = '#0f172a', TXT2 = '#475569';
export const GESTES = ['1. Peser', '2. Transférer', '3. Dissoudre', '4. Compléter', '5. Homogénéiser'];
const TARE = 1.284;   // masse de la capsule vide (g), affichée avant la tare

// temps : durée (s), geste, consigne
const PHASES = [
  { d: 2.6, g: 0, txt: () => 'Poser une capsule de pesée propre et sèche sur le plateau de la balance.' },
  { d: 2.4, g: 0, txt: ({ o }) => `Tarer : appuyer sur « Tare ». L’affichage revient à 0,${'0'.repeat(o.dec)} g : la balance ne comptera que le solide.` },
  { d: 5.4, g: 0, txt: ({ m, o }) => `Prélever le solide avec une spatule et l’ajouter peu à peu dans la capsule, jusqu’à ${nb(m, o.dec)}${NB}g.` },
  { d: 4.8, g: 1, txt: () => 'Placer un entonnoir sur la fiole jaugée, puis y verser le solide.' },
  { d: 4.8, g: 1, txt: () => 'Rincer la capsule à l’eau distillée au-dessus de l’entonnoir : les grains restés dans la capsule passent dans la fiole.' },
  { d: 4.8, g: 1, txt: () => 'Rincer l’entonnoir (jet d’eau distillée sur ses parois), puis le retirer.' },
  { d: 4.2, g: 2, txt: ({ o }) => o.remplir },
  { d: 5.4, g: 2, txt: () => 'Agiter par un mouvement circulaire jusqu’à dissolution complète : plus aucun grain visible.' },
  { d: 3.8, g: 3, txt: () => 'Compléter avec de l’eau distillée jusqu’à environ 1 cm sous le trait de jauge.' },
  { d: 5.6, g: 3, txt: ({ o }) => o.goutte },
  { d: 3.4, g: 3, txt: ({ V }) => `Le bas du ménisque est sur le trait de jauge : la solution occupe exactement ${V},0${NB}mL.` },
  { d: 2.4, g: 4, txt: () => 'Boucher la fiole.' },
  { d: 6.6, g: 4, txt: () => 'Retourner la fiole plusieurs fois en tenant le bouchon : la couche d’eau ajoutée en dernier se mélange, la solution devient homogène.' },
  { d: 3.0, g: 4, txt: ({ c, s, o }) => o.fin || `La solution est prête : c = ${ec(c, 3)}${NB}mol/L dans tout le volume${s.couleur ? ' (même teinte partout)' : ''}.` },
];
// Options : la simulation 420 (1STL, quantité de matière) garde les valeurs par défaut ; la 61 (2GT, concentration en masse) passe les siennes.
// vMi : fraction du volume atteinte au remplissage intermédiaire ; dec : décimales de la balance ; couleurConc(k) : teinte pour k fois la concentration finale.
export const OPTIONS_420 = { vMi: 0.62, dec: 3, remplir: 'Remplir la fiole aux deux tiers environ avec de l’eau distillée.', goutte: 'Finir goutte à goutte à la pissette, l’œil au niveau du trait de jauge (loupe à gauche).', fin: null, couleurConc: null };
const DEB = []; { let a = 0; for (const p of PHASES) { DEB.push(a); a += p.d; } }
export const DUREE = DEB[DEB.length - 1] + PHASES[PHASES.length - 1].d;
const debutGeste = g => DEB[PHASES.findIndex(p => p.g === g)];
const finGeste = g => { const i = PHASES.map(p => p.g).lastIndexOf(g); return DEB[i] + PHASES[i].d; };
const phaseA = t => { let i = 0; while (i < PHASES.length - 1 && t >= DEB[i + 1] - 1e-9) i++; return i; };

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (a, b, u) => a + (b - a) * u;
const ease = u => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const seg = (u, a, b) => cl((u - a) / (b - a));   // progression de u entre a et b

// ---------- géométrie de la fiole (centre x = FX, haut du col FY) ----------
const FX = 390, FY = 74, FW = 100, FH = FW * 1.9, FN = 7, FR = FW / 2;
const F_BASE = FY + FH, F_YC = FY + FH * 0.5, F_YT = FY + FH * 0.18;   // fond, bas du col, trait de jauge
const F_BAS = F_BASE - 1, F_HAUT = F_YC + FR * 0.15;
// niveau du liquide pour une fraction v du volume nominal (v = 1 : trait de jauge) ; 90 % du volume dans la panse
const niveau = v => (v <= 0.9 ? F_BAS - (v / 0.9) * (F_BAS - F_HAUT) : F_HAUT - ((v - 0.9) / 0.1) * (F_HAUT - F_YT));
const CONTOUR = (() => {
  const x = FX, y = FY, n = FN, R = FR, yb = F_BASE, yc = F_YC, f = R * 0.66, rc = R * 0.22;
  return `M ${x - n - 2} ${y} L ${x - n} ${y + 4} L ${x - n} ${yc} C ${x - n} ${yc + R * 0.5}, ${x - R} ${yc + R * 0.5}, ${x - R} ${yb - R * 0.6}`
    + ` C ${x - R} ${yb - R * 0.3}, ${x - f - rc * 0.2} ${yb}, ${x - f + rc} ${yb} L ${x + f - rc} ${yb}`
    + ` C ${x + f + rc * 0.2} ${yb}, ${x + R} ${yb - R * 0.3}, ${x + R} ${yb - R * 0.6} C ${x + R} ${yc + R * 0.5}, ${x + n} ${yc + R * 0.5}, ${x + n} ${yc} L ${x + n} ${y + 4} L ${x + n + 2} ${y}`;
})();
const PIVOT_Y = (FY + F_BASE) / 2;

// grains pseudo-aléatoires (toujours les mêmes)
const GR = (() => { let s = 0.31; const R = () => { s = (s * 9301 + 0.49297) % 1; return s; }; return Array.from({ length: 22 }, () => [R(), R(), R()]); })();

// ---------- état de la scène à l'instant t ----------
export function etatA(t, vMi = 0.62) {
  const P = i => cl((t - DEB[i]) / PHASES[i].d);
  const e = {};
  // capsule : position, angle, quantité de solide dedans
  const u0 = ease(P(0)), u3 = P(3), u5 = P(5);
  let cx = 130, cy = lin(150, 222, u0), ang = 0;
  if (t >= DEB[3]) { const a = ease(seg(u3, 0, 0.42)); cx = lin(130, 360, a); cy = lin(222, 22, a); ang = 52 * ease(seg(u3, 0.42, 0.62)); }
  if (t >= DEB[5]) { const a = ease(seg(u5, 0, 0.3)); cx = lin(360, 236, a); cy = lin(22, 276, a); ang = lin(52, 0, a); }
  e.cap = { x: cx, y: cy, ang, vis: true };
  // solide : dans la capsule (qCap), tombé dans la fiole (qF), fraction dissoute (fd)
  const u2 = P(2), trajets = 3;
  const tr = Math.min(trajets - 1, Math.floor(u2 * trajets)), w = u2 * trajets - tr;
  const parts = [0.5, 0.85, 1];   // masse affichée après chaque trajet (dernier : ajustement fin)
  const qPese = t < DEB[2] ? 0 : u2 >= 1 ? 1 : (tr ? parts[tr - 1] : 0) + (w >= 0.55 ? parts[tr] - (tr ? parts[tr - 1] : 0) : 0);
  const verse = ease(seg(u3, 0.6, 1)), rinceCap = seg(P(4), 0.15, 0.85);
  e.qCap = qPese * (1 - 0.88 * verse) * (1 - rinceCap);
  e.qF = 0.88 * verse + 0.12 * rinceCap;
  e.spatule = t >= DEB[2] && t < DEB[3] ? { tr, w, porte: w < 0.55 } : null;
  e.flacon = t < DEB[3] + 0.6 ? 1 - cl((t - DEB[3]) / 0.6) : 0;
  // grains qui tombent (versement)
  e.chute = t >= DEB[3] && t < DEB[4] ? seg(u3, 0.6, 1) : null;
  // balance
  const u1 = P(1);
  e.affiche = t < DEB[0] + PHASES[0].d * 0.85 ? 0 : t < DEB[1] + PHASES[1].d * 0.45 ? TARE : t < DEB[3] + PHASES[3].d * 0.1 ? -1 : null;
  e.qPese = qPese;   // fraction de la masse voulue déjà dans la capsule
  e.tare = t >= DEB[1] && u1 > 0.25 && u1 < 0.6;
  // entonnoir
  const u4 = P(4);
  e.ent = t < DEB[3] ? null : t < DEB[5] ? { y: lin(-40, 0, ease(seg(u3, 0, 0.3))), op: 1 } : { y: -70 * ease(seg(u5, 0.7, 1)), op: 1 - seg(u5, 0.75, 1) };
  if (e.ent && e.ent.op <= 0) e.ent = null;
  // eau : fraction v du volume nominal, fraction dissoute fd
  const u6 = P(6), u7 = P(7), u8 = P(8), u9 = P(9);
  let v = 0;
  if (t >= DEB[4]) v = 0.03 * seg(u4, 0.15, 0.85);
  if (t >= DEB[5]) v = 0.03 + 0.04 * seg(u5, 0.3, 0.75);
  if (t >= DEB[6]) v = 0.07 + (vMi - 0.07) * ease(seg(u6, 0.1, 0.95));
  if (t >= DEB[8]) v = vMi + (0.975 - vMi) * ease(seg(u8, 0.1, 0.95));
  const gouttes = 6;
  if (t >= DEB[9]) v = 0.975 + 0.025 * Math.min(1, Math.floor(seg(u9, 0.05, 0.92) * gouttes + 1e-9) / gouttes);
  e.v = v;
  e.gouttesPhase = t >= DEB[9] && t < DEB[10] ? (seg(u9, 0.05, 0.92) * gouttes) % 1 : null;
  let fd = 0;
  if (t >= DEB[4]) fd = 0.05 * seg(u4, 0.3, 1);
  if (t >= DEB[5]) fd = 0.05 + 0.07 * u5;
  if (t >= DEB[6]) fd = 0.12 + 0.2 * u6;
  if (t >= DEB[7]) fd = 0.32 + 0.68 * ease(seg(u7, 0.05, 0.9));
  e.fd = fd;
  e.agite = t >= DEB[7] && t < DEB[8] ? u7 : null;
  // pissette : position du bec, direction, jet
  e.pis = null;
  if (t >= DEB[4] && t < DEB[5]) e.pis = { x: 318, y: 4, cote: -1, jet: rinceCap > 0 && rinceCap < 1 ? [[318, 4], [352, 16]] : null, gouttesCap: rinceCap > 0 && rinceCap < 1 };
  if (t >= DEB[5] && t < DEB[6] && u5 > 0.28 && u5 < 0.78) { const b = seg(u5, 0.3, 0.75); e.pis = { x: 446, y: 18, cote: 1, jet: [[446, 18], [lin(410, 372, b), 52]] }; }
  if (t >= DEB[6] && t < DEB[7]) e.pis = { x: 414, y: 50, cote: 1, jet: u6 > 0.08 && u6 < 0.95 ? [[414, 50], [FX + 2, FY + 12]] : null };
  if (t >= DEB[8] && t < DEB[9]) e.pis = { x: 414, y: 50, cote: 1, jet: u8 > 0.08 && u8 < 0.95 ? [[414, 50], [FX + 2, FY + 12]] : null };
  if (t >= DEB[9] && t < DEB[10]) e.pis = { x: FX + 3, y: FY - 20, cote: 1, jet: null };
  // loupe sur le ménisque
  e.loupe = t >= DEB[9] - 0.4 && t < DEB[11] + 0.6 ? cl(Math.min((t - DEB[9] + 0.4) / 0.5, (DEB[11] + 0.6 - t) / 0.5)) : 0;
  e.meniscOk = t >= DEB[10];
  // bouchon, retournements, homogénéité h (0 : couche d'eau claire au-dessus ; 1 : homogène)
  const u11 = P(11), u12 = P(12);
  e.bouchon = t < DEB[11] ? null : { dy: lin(-50, 0, ease(u11)) };
  const nRet = 3;
  e.rot = t >= DEB[12] && t < DEB[13] ? 180 * (1 - Math.cos(2 * Math.PI * nRet * seg(u12, 0.05, 0.95))) / 2 : 0;
  e.h = t < DEB[12] ? 0 : cl(seg(u12, 0.05, 0.95) * 1.15);
  e.pret = t >= DEB[13];
  return e;
}

// ---------- dessins ----------
const Echelle = createContext(1);   // textes agrandis quand le dessin est affiché en petit (téléphone)
const T = ({ x, y, children, s = 14, c = TXT, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s * useContext(Echelle)} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
function BalanceA({ x, y, affiche, tare, dec = 3 }) {
  const txt = affiche == null ? '' : `${nb(affiche, dec)} g`;
  return <g>
    <rect x={x - 70} y={y} width="140" height="46" rx="8" fill="#e2e8f0" stroke="#94a3b8" />
    <rect x={x - 54} y={y + 10} width="78" height="26" rx="4" fill={affiche == null ? '#e5e7eb' : '#ecfccb'} stroke="#65a30d" />
    <text x={x - 15} y={y + 29} textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#14532d">{txt}</text>
    <rect x={x + 32} y={y + 12} width="30" height="22" rx="5" fill={tare ? ORANGE : '#cbd5e1'} stroke={tare ? '#9a3412' : '#94a3b8'} />
    <text x={x + 47} y={y + 27} textAnchor="middle" fontSize="10.5" fontWeight="800" fill={tare ? 'white' : TXT2}>Tare</text>
    <rect x={x - 44} y={y - 8} width="88" height="8" rx="3" fill="#94a3b8" />
    <T x={x} y={y + 66} s={13.5} c={TXT2} w={600}>balance</T>
  </g>;
}
function Capsule({ x, y, ang, q, couleur }) {
  // capsule de pesée : origine au centre du fond ; le solide forme un petit tas
  const hT = 3 + 10 * Math.sqrt(q);
  return <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    {q > 0.005 && <path d={`M ${-14 * Math.sqrt(q) - 3} 0 Q 0 ${-hT * 2} ${14 * Math.sqrt(q) + 3} 0 Z`} fill={couleur} stroke="#475569" strokeWidth="0.8" />}
    <path d="M -24 -10 L 24 -10 L 18 2 L -18 2 Z" fill="rgba(241,245,249,0.55)" stroke="#475569" strokeWidth="1.8" strokeLinejoin="round" />
  </g>;
}
function Flacon({ x, y, op, f, couleur }) {
  return <g opacity={op}>
    <rect x={x - 20} y={y} width="40" height="54" rx="6" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
    <rect x={x - 11} y={y - 10} width="22" height="11" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
    <rect x={x - 17} y={y + 28} width="34" height="23" rx="3" fill={couleur} opacity="0.85" />
    <rect x={x - 16} y={y + 8} width="32" height="16" rx="2" fill="white" stroke="#cbd5e1" />
    <text x={x} y={y + 20} textAnchor="middle" fontSize="8.5" fontWeight="800" fill={TXT}>{f.length > 8 ? 'solide' : f}</text>
  </g>;
}
function Spatule({ x, y, ang = -18, porte, couleur }) {
  return <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    <line x1="0" y1="0" x2="58" y2="-6" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="-4" cy="0.5" rx="8" ry="3.4" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
    {porte && <ellipse cx="-4" cy="-2.5" rx="5.5" ry="3" fill={couleur} stroke="#475569" strokeWidth="0.6" />}
  </g>;
}
function Entonnoir({ y, op }) {
  const x = FX, yt = FY - 34 + y;
  return <g opacity={op}>
    <path d={`M ${x - 30} ${yt} L ${x + 30} ${yt} L ${x + 4} ${yt + 28} L ${x + 4} ${yt + 64} L ${x - 4} ${yt + 64} L ${x - 4} ${yt + 28} Z`} fill="rgba(226,232,240,0.55)" stroke="#475569" strokeWidth="2" strokeLinejoin="round" />
    <T x={x - 34} y={yt + 40} s={13} a="end" c={TXT2} w={600}>entonnoir</T>
  </g>;
}
function Pissette({ x, y, cote, jet, montrerNom = true }) {
  // bec en (x, y) ; corps au-dessus, du côté « cote » (1 : à droite, −1 : à gauche)
  const bx = x + cote * 38, by = y - 8;
  return <g>
    <path d={`M ${bx} ${by - 2} L ${bx} ${by - 14} Q ${bx} ${by - 22} ${bx - cote * 10} ${by - 18} L ${x} ${y}`} fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <rect x={bx - 7} y={by - 4} width="14" height="7" rx="2" fill="#475569" />
    <rect x={bx - 17} y={by + 3} width="34" height="44" rx="9" fill="#e0f2fe" stroke="#64748b" strokeWidth="2" />
    {montrerNom && <T x={Math.min(bx, 462)} y={y > 30 ? by - 30 : by + 60} s={13} c={BLEU}>eau distillée</T>}
    {jet && <path d={`M ${jet[0][0]} ${jet[0][1]} Q ${(jet[0][0] + jet[1][0]) / 2} ${Math.min(jet[0][1], jet[1][1]) - 6} ${jet[1][0]} ${jet[1][1]}`} fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="5 3" className="sol1a-jet" />}
  </g>;
}

export function SceneAnimation({ s, m, V, c, t, label, grand = false, options = OPTIONS_420 }) {
  const o = { ...OPTIONS_420, ...options }, vMi = o.vMi;
  const e = etatA(t, vMi);
  const sol = s.couleur ? `rgb(${s.couleur.join(',')})` : '#f1f5f9';
  const col = k => (o.couleurConc ? o.couleurConc(k) : S.couleurSolution(s, c * k));
  // concentration de la partie colorée : avant le complément, tout le liquide ; ensuite, la couche du bas (volume ≈ vMi × V) puis le mélange
  const v = e.v, yLiq = niveau(Math.max(v, 0.001)), ySep = niveau(vMi);
  const cAvant = v > 0 ? Math.min(3, e.fd / Math.max(v, 0.05)) : 0;
  const cBas = v > vMi ? lin(1 / vMi, 1, e.h) : cAvant, cHaut = v > vMi ? lin(0, 1, e.h) : cAvant;
  const tasF = e.qF * (1 - e.fd);
  const idG = 'sol1a-gr', idC = 'sol1a-clip';
  const enRot = e.rot > 0.5;
  // bulle d'air pendant les retournements (glisse vers le haut réel)
  const cosr = Math.cos(e.rot * Math.PI / 180), bulleY = lin(FY + 18, F_BASE - 14, (1 - cosr) / 2);
  const agX = e.agite != null ? 4 * Math.sin(2 * Math.PI * 3 * e.agite) : 0, agA = e.agite != null ? 5 * Math.sin(2 * Math.PI * 3 * e.agite + 1.2) : 0;
  const ph = phaseA(t), geste = PHASES[ph].g;
  return (
    <Echelle.Provider value={grand ? 1.32 : 1}><svg viewBox="0 -44 520 372" style={{ width: '100%', maxWidth: 560, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }} role="img"
      aria-label={label || `${GESTES[geste]} : ${PHASES[ph].txt({ m, V, c, s, o })}`}>
      <defs>
        <clipPath id={idC}><path d={CONTOUR + ' Z'} /></clipPath>
        <linearGradient id={idG} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={ySep - 10} y2={ySep + 10}><stop offset="0" stopColor={col(cHaut)} /><stop offset="1" stopColor={col(cBas)} /></linearGradient>
        <marker id="sol1a-fl" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={ORANGE} /></marker>
      </defs>
      <T x={260} y={-22} s={18} c={ORANGE}>{GESTES[geste]}</T>
      <line x1="10" x2="510" y1="318" y2="318" stroke="#cbd5e1" strokeWidth="2" />
      {/* balance et flacon de solide */}
      <BalanceA x={130} y={232} affiche={e.affiche === -1 ? e.qPese * m : e.affiche} tare={e.tare} dec={o.dec} />
      {e.flacon > 0 && <Flacon x={34} y={170} op={e.flacon} f={s.f} couleur={sol} />}
      {/* fiole (avec agitation et retournements) */}
      <g transform={`translate(${agX} 0) rotate(${e.rot + agA} ${FX} ${e.agite != null ? F_BASE : PIVOT_Y})`}>
        <g clipPath={`url(#${idC})`}>
          {enRot
            ? <><rect x={FX - FR - 4} y={FY - 4} width={2 * FR + 8} height={FH + 8} fill={v > vMi ? `url(#${idG})` : col(cAvant)} />
              <ellipse cx={FX} cy={bulleY} rx="6" ry="9" fill="white" opacity="0.9" /></>
            : v > 0 && <rect x={FX - FR - 4} y={yLiq} width={2 * FR + 8} height={F_BASE - yLiq + 4} fill={v > vMi ? `url(#${idG})` : col(cAvant)} />}
          {tasF > 0.01 && <path d={`M ${FX - 24 * Math.sqrt(tasF)} ${F_BASE} Q ${FX} ${F_BASE - 26 * Math.sqrt(tasF)} ${FX + 24 * Math.sqrt(tasF)} ${F_BASE} Z`} fill={sol} stroke="#475569" strokeWidth="0.8" />}
          {e.agite != null && e.fd < 0.98 && GR.slice(0, 10).map(([a, b2, c2], i) => <circle key={i} cx={FX - 34 + 68 * a} cy={lin(F_BASE - 8, niveau(o.vMi) + 12, b2 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (2 * e.agite + c2))) )} r={1.8 * (1 - e.fd)} fill={sol} stroke="#475569" strokeWidth="0.4" />)}
        </g>
        <path d={CONTOUR} fill="none" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        <path d={`M ${FX - FR * 0.45} ${F_YC + FR * 0.62} Q ${FX - FR * 0.78} ${F_YC + FR * 0.75} ${FX - FR * 0.8} ${F_BASE - FR * 0.75}`} fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        <line x1={FX - FN - 6} x2={FX + FN + 6} y1={F_YT} y2={F_YT} stroke={TXT} strokeWidth="2" />
        {!enRot && <T x={FX + FN + 10} y={F_YT + 4} s={13} a="start" c={TXT2} w={600}>trait de jauge</T>}
        {!enRot && <T x={FX} y={F_BASE - FR * 0.3} s={15}>{`${V}${NB}mL`}</T>}
        {e.bouchon && <g transform={`translate(0 ${e.bouchon.dy})`}><path d={`M ${FX - 9} ${FY - 12} L ${FX + 9} ${FY - 12} L ${FX + 7} ${FY + 6} L ${FX - 7} ${FY + 6} Z`} fill="#475569" /><rect x={FX - 12} y={FY - 16} width="24" height="6" rx="2" fill="#334155" /></g>}
      </g>
      {/* repères au sol de la fiole */}
      {e.agite != null && <><path d={`M ${FX - 52} ${F_BASE + 14} A 52 10 0 1 0 ${FX + 52} ${F_BASE + 14}`} fill="none" stroke={ORANGE} strokeWidth="2.2" markerEnd="url(#sol1a-fl)" /><T x={FX} y={F_BASE + 46} s={14} c={ORANGE} w={700}>agiter en rond</T></>}
      {(enRot || (e.h > 0 && e.h < 1 && t < DEB[13])) && <><path d={`M ${FX + 70} ${PIVOT_Y - 60} A 70 70 0 0 1 ${FX + 70} ${PIVOT_Y + 60}`} fill="none" stroke={ORANGE} strokeWidth="2.2" markerEnd="url(#sol1a-fl)" /><T x={FX - 40} y={F_BASE + 46} s={14} c={ORANGE} w={700}>retourner en tenant le bouchon</T></>}
      {e.v > vMi && e.v < 1.001 && !enRot && e.h < 0.3 && s.couleur && e.loupe === 0 && t >= DEB[8] && t < DEB[12] && <T x={FX - FR - 8} y={ySep - 22} s={13} a="end" c={TXT2} w={600}>eau ajoutée : plus claire</T>}
      {e.pret && <T x={FX} y={F_BASE + 46} s={14} c="#15803d">✓ solution homogène</T>}
      {/* entonnoir */}
      {e.ent && <Entonnoir y={e.ent.y} op={e.ent.op} />}
      {/* grains qui tombent dans l'entonnoir */}
      {e.chute != null && GR.slice(0, 14).map(([a, b2], i) => { const k = cl((e.chute - b2 * 0.55) / 0.45); if (k <= 0 || k >= 1) return null; const y = lin(36, F_BASE - 10, k * k), x = y < FY - 6 ? lin(380, FX + (a - 0.5) * 4, cl((y - 36) / 30)) : FX + (a - 0.5) * (y > F_YC ? 30 : 6); return <circle key={i} cx={x} cy={y} r="2.2" fill={sol} stroke="#475569" strokeWidth="0.5" />; })}
      {/* eau de rinçage qui coule de la capsule */}
      {e.pis && e.pis.gouttesCap && [0, 1, 2].map(i => { const k = ((t * 1.3) + i / 3) % 1; return <ellipse key={i} cx={lin(379, FX - 2, k)} cy={lin(36, FY + 40, k)} rx="2" ry="3" fill="#38bdf8" />; })}
      {/* capsule et spatule */}
      <Capsule x={e.cap.x} y={e.cap.y} ang={e.cap.ang} q={e.qCap} couleur={sol} />
      {t < DEB[3] && <T x={e.cap.x} y={e.cap.y - (t < DEB[1] ? 34 : 30)} s={13} c={TXT2} w={600}>capsule de pesée</T>}
      {e.spatule && (() => { const { w, porte } = e.spatule; const aller = w < 0.55 ? ease(w / 0.55) : 1 - ease(seg(w, 0.65, 1)); const x = lin(38, 126, aller), y = lin(164, 210, aller) - 26 * Math.sin(Math.PI * aller); return <Spatule x={x} y={y} porte={porte && aller > 0.02} couleur={sol} />; })()}
      {/* pissette */}
      {e.pis && <Pissette x={e.pis.x} y={e.pis.y} cote={e.pis.cote} jet={e.pis.jet} montrerNom={t < DEB[9]} />}
      {e.gouttesPhase != null && <ellipse cx={FX + 3} cy={lin(FY - 18, F_YT + 6, e.gouttesPhase ** 2)} rx="2.4" ry="3.4" fill="#38bdf8" />}
      {/* loupe sur le ménisque */}
      {e.loupe > 0 && <Loupe op={e.loupe} v={v} ok={e.meniscOk} />}
    </svg></Echelle.Provider>);
}
// loupe : col de la fiole agrandi autour du trait ; le niveau du bas du ménisque monte jusqu'au trait
function Loupe({ op, v, ok }) {
  const cx = 120, cy = 100, r = 74, yTrait = cy;
  const yM = lin(cy + 52, yTrait, cl((v - 0.975) / 0.025));   // bas du ménisque
  const g = cx - 28, d = cx + 28;
  return <g opacity={op}>
    <line x1={cx + r * 0.93} y1={cy - 4} x2={FX - FN - 8} y2={F_YT} stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 3" />
    <circle cx={cx} cy={cy} r={r} fill="white" stroke="#334155" strokeWidth="2.5" />
    <clipPath id="sol1a-loupe"><circle cx={cx} cy={cy} r={r - 2} /></clipPath>
    <g clipPath="url(#sol1a-loupe)">
      <path d={`M ${g} ${yM - 9} Q ${g + 3} ${yM} ${cx} ${yM} Q ${d - 3} ${yM} ${d} ${yM - 9} L ${d} ${cy + r} L ${g} ${cy + r} Z`} fill="#e0f2fe" />
      <path d={`M ${g} ${yM - 9} Q ${g + 3} ${yM} ${cx} ${yM} Q ${d - 3} ${yM} ${d} ${yM - 9}`} fill="none" stroke="#0284c7" strokeWidth="2" />
      <line x1={g} x2={g} y1={cy - r} y2={cy + r} stroke={VERRE} strokeWidth="3" /><line x1={d} x2={d} y1={cy - r} y2={cy + r} stroke={VERRE} strokeWidth="3" />
      <line x1={g - 8} x2={d + 8} y1={yTrait} y2={yTrait} stroke={TXT} strokeWidth="2.4" />
      <line x1={cx - r} x2={g - 10} y1={yTrait} y2={yTrait} stroke={ok ? '#15803d' : '#94a3b8'} strokeWidth="1.4" strokeDasharray="4 3" />
    </g>
    {/* œil au niveau du trait */}
    <g transform={`translate(${cx - r + 14} ${yTrait})`}><path d="M -10 0 Q 0 -8 10 0 Q 0 8 -10 0 Z" fill="white" stroke={TXT} strokeWidth="1.6" /><circle cx="2" cy="0" r="3" fill={TXT} /></g>
    <T x={cx + 34} y={yTrait - 8} s={13} a="start" c={TXT} w={700}>trait</T>
    <T x={cx} y={cy + r + 20} s={13.5} c={ok ? '#15803d' : TXT2} w={700}>{ok ? '✓ ménisque sur le trait' : 'bas du ménisque'}</T>
  </g>;
}

// ---------- lecteur ----------
const btn = (actif, c) => ({ ...stylePetitBouton(actif, c), minHeight: 40 });
export function AnimationDissolution({ s, m, V, c, mode = 'complet', geste = 0, auto = true, options = OPTIONS_420 }) {
  const o = { ...OPTIONS_420, ...options };
  const enGeste = mode === 'geste';
  const debut = enGeste ? debutGeste(geste) : 0, fin = enGeste ? finGeste(geste) : DUREE;
  const [t, setT] = useState(() => (reduitMouvement() ? fin : debut));
  const [joue, setJoue] = useState(false), [vit, setVit] = useState(1), [touche, setTouche] = useState(false);
  const finRef = useRef(fin);
  useEffect(() => { finRef.current = fin; }, [fin]);
  // lecture automatique : à l'ouverture (exploration) ou à chaque nouveau geste (parcours)
  const [cle, setCle] = useState(debut);
  if (cle !== debut) { setCle(debut); setJoue(false); setT(reduitMouvement() ? fin : debut); }
  useEffect(() => {
    if (reduitMouvement() || !auto) return undefined;
    const id = setTimeout(() => setJoue(true), enGeste ? 350 : 700);
    return () => clearTimeout(id);
  }, [debut, auto, enGeste]);
  useEffect(() => {
    if (!joue) return undefined;
    let der = performance.now(), raf = 0, fini = false;
    const pas = now => {
      const dt = Math.min((now - der) / 1000, 0.05); der = now;
      setT(x => { const y = x + dt * vit; if (y >= finRef.current) { fini = true; return finRef.current; } return y; });
      if (fini) setJoue(false); else raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [joue, vit]);
  const termine = t >= fin - 1e-6;
  const lire = () => { setTouche(true); if (termine) setT(debut); setJoue(true); };
  const rejouer = () => { setTouche(true); setT(debut); setJoue(true); };
  const allerGeste = g => { setTouche(true); setT(debutGeste(g)); setJoue(true); };
  const ph = phaseA(Math.min(t, DUREE - 1e-6)), gCour = PHASES[ph].g;
  const boite = useRef(null), etroit = useEtroit(boite, 480);
  const progG = g => cl((t - debutGeste(g)) / (finGeste(g) - debutGeste(g)));
  return (
    <div className="sol1a" ref={boite}>
      <SceneAnimation s={s} m={m} V={V} c={c} t={t} grand={etroit} options={o} />
      <div aria-live="off" style={{ margin: '6px 4px 0', padding: '8px 10px', borderRadius: 8, background: '#fff7ed', border: `1.5px solid #fdba74`, minHeight: 46, fontSize: 15, lineHeight: 1.45, color: KIT.txt }}>
        <strong style={{ color: '#9a3412' }}>{GESTES[gCour]}</strong>{enGeste ? '' : ` (temps ${ph + 1} sur ${PHASES.length})`} : {PHASES[ph].txt({ m, V, c, s, o })}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', margin: '8px 4px 0' }}>
        {joue
          ? <button type="button" onClick={() => { setJoue(false); setTouche(true); }} style={styleBouton(true, '#475569')}>⏸ Pause</button>
          : <button type="button" onClick={lire} className={!touche && !termine && t <= debut + 1e-6 ? 'sol1a-pulse' : undefined} style={styleBouton(true, BLEU)}>{termine ? (enGeste ? '↻ Revoir ce geste' : '↻ Rejouer') : t > debut + 1e-6 ? '▶ Reprendre' : (enGeste ? '▶ Voir ce geste' : '▶ Lancer l’animation')}</button>}
        {!termine && (joue || t > debut + 1e-6) && <button type="button" onClick={rejouer} style={btn(false, '#334155')}>{enGeste ? '↺ Revoir ce geste' : '↺ Recommencer'}</button>}
        {!enGeste && <><button type="button" onClick={() => allerGeste(Math.max(0, gCour - (t - debutGeste(gCour) < 1 ? 1 : 0)))} style={btn(false, '#334155')} aria-label="Geste précédent">◀ Geste</button>
          <button type="button" onClick={() => allerGeste(Math.min(4, gCour + 1))} disabled={gCour >= 4} style={btn(false, '#334155')} aria-label="Geste suivant">Geste ▶</button></>}
        <span role="group" aria-label="Vitesse de l’animation" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2 }}>Vitesse</span>
          {[[0.5, 'lente'], [1, 'normale'], [2, 'rapide']].map(([k, l]) => <button key={k} type="button" aria-pressed={vit === k} onClick={() => setVit(k)} style={btn(vit === k, BLEU)}>{l}</button>)}
        </span>
      </div>
      {!enGeste && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 4, margin: '8px 4px 0' }}>
        {GESTES.map((n, g) => <button key={g} type="button" onClick={() => allerGeste(g)} aria-current={g === gCour ? 'step' : undefined} title={`Aller au geste ${n}`}
          style={{ ...styleBoite, cursor: 'pointer', padding: '5px 2px 4px', minHeight: 40, fontSize: 12.5, fontWeight: 700, lineHeight: 1.2, color: g === gCour ? '#9a3412' : KIT.txt2, borderColor: g === gCour ? ORANGE : KIT.bord, background: g === gCour ? '#fff7ed' : '#fff', overflow: 'hidden', position: 'relative' }}>
          {etroit ? <span aria-label={n}>{g + 1}</span> : n}<span aria-hidden="true" style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: `${100 * progG(g)}%`, background: ORANGE }} /></button>)}
      </div>}
      <style>{`
        @keyframes sol1aj { to { stroke-dashoffset: -16; } }
        .sol1a-jet { animation: sol1aj .35s linear infinite; }
        @keyframes sol1ap { 0%, 100% { box-shadow: 0 0 0 0 rgba(3,105,161,.55); } 60% { box-shadow: 0 0 0 9px rgba(3,105,161,0); } }
        .sol1a-pulse { animation: sol1ap 1.6s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .sol1a-jet, .sol1a-pulse { animation: none; } }
      `}</style>
    </div>);
}
