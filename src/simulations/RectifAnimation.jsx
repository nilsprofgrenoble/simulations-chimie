/* eslint-disable react-refresh/only-export-components */
// Animation de la colonne de rectification continue (simulation 434, BTS MDC).
// Bulles de vapeur qui montent de plateau en plateau, gouttes de liquide qui descendent (déversoirs alternés), condenseur à eau
// (contre-courant), partage du liquide condensé entre reflux L et distillat D, alimentation F au milieu, bouilleur qui chauffe le
// liquide de pied : une partie remonte en vapeur V′, le reste sort (résidu W).
// Les courants sont montrés un par un (9 temps lents, vitesse lente par défaut), puis tous ensemble (régime permanent).
// La densité de bulles ou de gouttes sur un tuyau est proportionnelle au débit molaire (q) : en exploration, elle suit les réglages.
// Hypothèses du modèle de la simulation : alimentation liquide à son point d'ébullition (L′ = L + F, V′ = V), condenseur total.
// Deux usages : « complet » (exploration et première étape du parcours) et une partie des temps (de, a) pour l'étape « Le reflux ».
// La scène fixe `SvgColonne` (RectifScenes.jsx) est gardée telle quelle pour les autres étapes, les défis et l'exploration.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { KIT, styleBouton, stylePetitBouton } from "../commun";
import { reduitMouvement } from "./hookHorloge";
import { useEtroit } from "./exploAnim";
import { Fleche } from "./rectifFleche";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c';
const VAP = '#f97316', LIQ = '#0284c7', LIQC = '#bae6fd', TUBE = '#e2e8f0', TUBEB = '#94a3b8';

// ---------- temps ----------
const PHASES = [
  { d: 4.5, txt: () => <>Le <strong>bouilleur</strong> chauffe le liquide du pied de colonne : il bout. Les courants sont montrés un par un ; en marche, ils circulent tous en même temps.</> },
  { d: 5.5, txt: () => <>La <strong>vapeur monte</strong> dans la colonne et traverse les plateaux. En montant, elle se refroidit et s’enrichit en constituant le plus volatil (l’hexane).</> },
  { d: 5, txt: () => <>En tête, la vapeur (débit <strong>V</strong>) entre dans le <strong>condenseur</strong>. L’eau froide, qui circule à contre-courant, la refroidit : toute la vapeur se condense (condenseur total).</> },
  { d: 5, txt: () => <><strong>Reflux</strong> : une partie du liquide condensé, de débit <strong>L</strong>, est renvoyée en tête de colonne.</> },
  { d: 7, txt: () => <>Le <strong>liquide descend</strong> de plateau en plateau. Sur chaque plateau, la vapeur qui monte barbote dans le liquide qui descend : le liquide s’enrichit en heptane, la vapeur en hexane.</> },
  { d: 4.5, txt: () => <>Le reste du liquide condensé est soutiré : c’est le <strong>distillat</strong>, de débit <strong>D</strong>, riche en hexane.</> },
  { d: 5, txt: () => <>L’<strong>alimentation</strong> F, liquide à son point d’ébullition, entre au milieu de la colonne et rejoint le liquide qui descend : en dessous, il descend plus de liquide (L′ = L + F).</> },
  { d: 5.5, txt: () => <>En pied, le liquide L′ va au bouilleur. Une partie est vaporisée et remonte dans la colonne (<strong>V′</strong>) ; le reste sort : c’est le <strong>résidu</strong>, de débit <strong>W</strong>, riche en heptane.</> },
  { d: 7, txt: () => <><strong>Régime permanent</strong> : tous les courants circulent en même temps et les débits ne changent plus ; ce qui entre (F) ressort (D + W). Plus un tuyau porte de bulles ou de gouttes, plus son débit est grand.</> },
];
const DEB = []; { let a = 0; for (const p of PHASES) { DEB.push(a); a += p.d; } }
export const NB_TEMPS = PHASES.length;
const finP = i => DEB[i] + PHASES[i].d;
const phaseA = t => { let i = 0; while (i < PHASES.length - 1 && t >= DEB[i + 1] - 1e-9) i++; return i; };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (a, b, u) => a + (b - a) * u;
const prog = (t, i) => cl((t - DEB[i]) / PHASES[i].d);

// ---------- géométrie (viewBox 0 -16 560 420) ----------
const CX0 = 170, CX1 = 270, CY0 = 46, CY1 = 330;                // colonne
const YP = [82, 112, 142, 172, 202, 232, 262];                  // plateaux ; i pair : déversoir à gauche, impair : à droite
const XDG = 177, XDD = 263, MG = 184, MD = 256;                 // chute dans les déversoirs, murets
const SURF = y => y - 3;                                         // surface du liquide sur un plateau
const YAL = 164, IP_ALIM = 3;                                    // alimentation au-dessus du plateau 3 (côté gauche)
const LANES = [200, 220, 242];
const PART = [430, 70];                                          // partage reflux / distillat
const BO = { x0: 350, x1: 460, y0: 296, y1: 344, niv: 312 };     // bouilleur
const YVB = 280, YLB = 322;                                      // retour de vapeur, sortie du liquide de pied

// chemins (listes de points), avec longueurs cumulées
const chemin = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, c, L: c[c.length - 1] }; };
const point = (ch, s) => {
  s = cl(s, 0, ch.L); let i = 1;
  while (i < ch.c.length - 1 && ch.c[i] < s) i++;
  const a = ch.pts[i - 1], b = ch.pts[i], u = (s - ch.c[i - 1]) / ((ch.c[i] - ch.c[i - 1]) || 1);
  return [lin(a[0], b[0], u), lin(a[1], b[1], u)];
};
const sAuPoint = (ch, k) => ch.c[k];   // abscisse curviligne du k-ième point

const descente = (() => {   // liquide : du plateau 0 jusqu'au bouilleur
  const p = [];
  YP.forEach((y, i) => {
    const s = SURF(y), fin = i % 2 === 0 ? XDG : XDD;
    p.push([fin, s]);
    if (i < YP.length - 1) p.push([fin, SURF(YP[i + 1])]);
  });
  p.push([XDG, YLB], [BO.x0 + 10, YLB]);
  return p;
})();
const CH_L = chemin([[PART[0], PART[1]], [CX1 - 4, PART[1]], [CX1 - 4, SURF(YP[0])], ...descente]);
const iAlim = descente.findIndex(([x, y]) => y === SURF(YP[IP_ALIM]) && x === XDG);   // arrivée sur le plateau 3, côté gauche
const CH_F = chemin([[24, YAL], [CX0 + 4, YAL], [CX0 + 7, SURF(YP[IP_ALIM])], ...descente.slice(iAlim + 1)]);
const CH_V = LANES.map(x => chemin([[376, BO.niv], [376, YVB], [x, YVB], [x, CY0 + 10], [220, CY0], [220, 26], [330, 26], [PART[0], 26], [PART[0], 44], PART]));
const CH_D = chemin([PART, [530, PART[1]]]);
const CH_W = chemin([[450, BO.y1], [450, 368], [530, 368]]);
// repères (abscisses curvilignes) pour dévoiler les chemins temps par temps
const SV_HAUT = sAuPoint(CH_V[1], 4), SV_PART = CH_V[1].L;            // haut de colonne, partage
const SL_P1 = sAuPoint(CH_L, 5), SL_FIN = CH_L.L;                     // après le plateau 1, bouilleur
const SF_JOINT = sAuPoint(CH_F, 2);

// part dévoilée de chaque chemin à l'instant t (en longueur)
export function fronts(t) {
  const f = {};
  f.chauffe = cl((t - DEB[0]) / 1.2);
  f.V = t < DEB[1] ? 0 : t < DEB[2] ? lin(0, SV_HAUT, prog(t, 1)) : lin(SV_HAUT, SV_PART, prog(t, 2));
  f.froid = cl((t - DEB[2]) / 1);
  f.L = t < DEB[3] ? 0 : t < DEB[4] ? lin(0, SL_P1, prog(t, 3)) : lin(SL_P1, SL_FIN, prog(t, 4));
  f.D = t < DEB[5] ? 0 : lin(0, CH_D.L, prog(t, 5));
  f.F = t < DEB[6] ? 0 : lin(0, CH_F.L, cl(prog(t, 6) * 1.25));
  f.W = t < DEB[7] ? 0 : lin(0, CH_W.L, cl(prog(t, 7) * 1.4));
  f.fin = cl((t - DEB[8]) / 1);
  return f;
}

// bulles ou gouttes le long d'un chemin : densité ∝ débit (par 100 px), vitesse fixe ; masquées au-delà du front
const densite = q => (q > 0 ? cl(q / 45, 0.8, 12) : 0);
const VIT_V = 46, VIT_L = 30;
function particules(ch, q, vit, t, front, decal = 0) {
  const n = Math.max(1, Math.round(ch.L * densite(q) / 100)), pas = ch.L / n, out = [];
  if (!q || front <= 0) return out;
  for (let i = 0; i < n; i++) {
    const s = (((t * vit + i * pas + decal * pas) % ch.L) + ch.L) % ch.L;
    if (s <= front) out.push([...point(ch, s), s]);
  }
  return out;
}

const Echelle = createContext(1);
const T = ({ x, y, children, s = 13, c = INK, a = 'middle', w = 700, op = 1 }) => <text x={x} y={y} textAnchor={a} fontSize={s * useContext(Echelle)} fontWeight={w} fill={c} opacity={op} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' }}>{children}</text>;
const Sub = ({ children }) => <tspan fontSize="0.75em" dy="0.3em">{children}</tspan>;
const Back = () => <tspan dy="-0.3em">{"​"}</tspan>;
const Tube = ({ d, w = 9 }) => <g><path d={d} fill="none" stroke={TUBEB} strokeWidth={w + 2.5} strokeLinejoin="round"/><path d={d} fill="none" stroke={TUBE} strokeWidth={w} strokeLinejoin="round"/></g>;
const lbl = (lettre, sub, val) => <>{lettre}{sub ? <><Sub>{sub}</Sub><Back/></> : null}{val != null && val !== '' ? ` = ${val}` : ''}</>;

// ---------- scène à l'instant t ----------
// v : textes des valeurs ({F, zF, xD, xW, D, W, L, V, Lb, Vb}) ; q : débits (nombres) pour la densité des bulles et gouttes.
export function SceneRectif({ t, v = {}, q, grand = false }) {
  const f = fronts(t), ph = phaseA(Math.min(t, finP(PHASES.length - 1) - 1e-6)), E = grand ? 1.3 : 1;
  const vapeurs = CH_V.flatMap((ch, k) => particules(ch, q.V / 3, VIT_V, t, f.V, k / 3));
  const gouttesL = particules(CH_L, q.L, VIT_L, t, f.L), gouttesF = particules(CH_F, q.F, VIT_L, t, f.F, 0.5);
  const gouttesD = particules(CH_D, q.D, VIT_L, t, f.D), gouttesW = particules(CH_W, q.W, VIT_L, t, f.W);
  // liquide visible sur chaque plateau : dès que le front de liquide (reflux ou alimentation) l'a atteint
  const plateauMouille = i => {
    const kL = 3 + 2 * i, okL = f.L >= sAuPoint(CH_L, Math.max(0, kL - 1));
    const okF = i >= IP_ALIM && f.F >= sAuPoint(CH_F, Math.min(CH_F.pts.length - 1, 2 + 2 * (i - IP_ALIM)));
    return okL || okF;
  };
  const op = x => cl(x * 3);   // apparition rapide des étiquettes
  const chaud = f.chauffe, flamme = 0.55 + 0.45 * Math.sin(t * 5.3);
  const bulles = Array.from({ length: Math.round(4 + 6 * cl(q.Vb / 300, 0.3, 1.6)) }, (_, i) => {
    const k = ((t * 0.9 + i * 0.37) % 1 + 1) % 1, x = 364 + ((i * 53) % 84);
    return { x: x + 2 * Math.sin(t * 4 + i), y: lin(BO.y1 - 12, BO.niv + 2, k), r: 1.6 + 1.6 * k, k };
  });
  const eauDash = -t * 18;
  return (
    <Echelle.Provider value={E}>
      <svg viewBox="0 -16 560 420" style={{ width: '100%', maxWidth: 600, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}
        role="img" aria-label="Animation d’une colonne de rectification continue : la vapeur produite au bouilleur monte de plateau en plateau, elle est condensée en tête ; une partie du liquide condensé retourne dans la colonne (reflux L), le reste est soutiré (distillat D) ; l’alimentation F entre au milieu ; le liquide descend jusqu’au bouilleur, d’où sort le résidu W.">
        {/* tuyaux */}
        <Tube d={`M220 ${CY0} V26 H330`}/>
        <Tube d={`M${PART[0]} 44 V${PART[1]} H${CX1}`}/>
        <Tube d={`M${PART[0]} ${PART[1]} H530`}/>
        <Tube d={`M24 ${YAL} H${CX0}`}/>
        <Tube d={`M376 ${BO.y0} V${YVB} H${CX1}`}/>
        <Tube d={`M${CX1} ${YLB} H${BO.x0}`}/>
        <Tube d={`M450 ${BO.y1} V368 H530`}/>
        {/* eau de refroidissement : entre à droite (froide), sort à gauche (tiède) */}
        <path d="M500 34 H452" fill="none" stroke="#93c5fd" strokeWidth="6"/>
        <path d="M342 10 V-6" fill="none" stroke="#93c5fd" strokeWidth="6"/>
        {f.froid > 0 && <g opacity={f.froid}>
          <path d="M500 34 H452" fill="none" stroke="#1d4ed8" strokeWidth="2.4" strokeDasharray="6 6" strokeDashoffset={eauDash}/>
          <path d="M342 10 V-6" fill="none" stroke="#1d4ed8" strokeWidth="2.4" strokeDasharray="6 6" strokeDashoffset={eauDash}/>
          <T x={556} y={24} a="end" s={12} c="#1d4ed8" w={600}>eau froide</T>
          <T x={350} y={-2} a="start" s={12} c="#1d4ed8" w={600}>eau tiède</T>
        </g>}
        {/* colonne et plateaux */}
        <rect x={CX0} y={CY0} width={CX1 - CX0} height={CY1 - CY0} rx="10" fill="#f8fafc" stroke={GRIS} strokeWidth="2.2"/>
        <rect x={CX0 + 2} y={304} width={CX1 - CX0 - 4} height={CY1 - 306} rx="7" fill={LIQC}/>
        {YP.map((y, i) => {
          const g = i % 2 === 0, x0 = g ? MG : CX0, x1 = g ? CX1 : MD, xm = g ? MG : MD;
          return <g key={y}>
            {plateauMouille(i) && <rect x={x0} y={y - 5} width={x1 - x0} height={5} fill={LIQC}/>}
            <line x1={x0} x2={x1} y1={y} y2={y} stroke={GRIS} strokeWidth="2.2"/>
            <line x1={xm} x2={xm} y1={y - 6} y2={y + 22} stroke={GRIS} strokeWidth="1.8"/>
          </g>;
        })}
        {/* condenseur (faisceau de tubes) */}
        <rect x="330" y="10" width="120" height="34" rx="8" fill="#e0f2fe" stroke={BLEU} strokeWidth="2"/>
        {[18, 26, 34].map(y => <line key={y} x1="336" x2="444" y1={y} y2={y} stroke="#7dd3fc" strokeWidth="1.4"/>)}
        <circle cx={PART[0]} cy={PART[1]} r="5" fill="#fff" stroke={GRIS} strokeWidth="2"/>
        {/* bouilleur */}
        <rect x={BO.x0} y={BO.y0} width={BO.x1 - BO.x0} height={BO.y1 - BO.y0} rx="9" fill="#fff7ed" stroke={ORANGE} strokeWidth="2"/>
        <rect x={BO.x0 + 2} y={BO.niv} width={BO.x1 - BO.x0 - 4} height={BO.y1 - BO.niv - 2} rx="6" fill={LIQC}/>
        <path d={`M362 ${BO.y1 - 9} ${Array.from({ length: 11 }, (_, i) => `L${370 + i * 8} ${BO.y1 - (i % 2 ? 9 : 15)}`).join(' ')}`} fill="none" stroke={chaud > 0 ? '#dc2626' : '#94a3b8'} strokeWidth="2.4" strokeLinejoin="round" opacity={chaud > 0 ? 0.55 + 0.45 * flamme * chaud : 1}/>
        {chaud > 0 && bulles.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="#fff" stroke={LIQ} strokeWidth="1" opacity={chaud * (b.k < 0.9 ? 1 : (1 - b.k) * 10)}/>)}
        {/* bulles de vapeur et gouttes de liquide */}
        {vapeurs.map(([x, y], i) => {
          const dansCond = x >= 330 && y <= 44, cond = dansCond ? cl((x - 350) / 70) : y > 44 && x === PART[0] ? 1 : 0;
          if (cond >= 1 || (x === PART[0] && y > 44)) return <circle key={`v${i}`} cx={x} cy={y} r="2.6" fill={LIQ}/>;
          const surPlateau = x > CX0 && x < CX1 && YP.some(yp => y > yp - 7 && y < yp);
          const wob = x > CX0 && x < CX1 && y < YVB - 4 ? 2.2 * Math.sin(y * 0.21 + i) : 0;
          if (cond > 0) return <circle key={`v${i}`} cx={x} cy={y} r={lin(3.2, 2.6, cond)} fill={cond > 0.5 ? LIQ : VAP} opacity={0.85}/>;
          return surPlateau ? <circle key={`v${i}`} cx={x + wob} cy={y} r="3.4" fill="#fff" stroke={VAP} strokeWidth="1.6"/>
            : <circle key={`v${i}`} cx={x + wob} cy={y} r="3.2" fill={VAP} opacity="0.8"/>;
        })}
        {[...gouttesL, ...gouttesF].map(([x, y], i) => <circle key={`l${i}`} cx={x} cy={y} r="2.7" fill={LIQ}/>)}
        {gouttesD.map(([x, y], i) => <circle key={`d${i}`} cx={x} cy={y} r="2.7" fill={LIQ}/>)}
        {gouttesW.map(([x, y], i) => <circle key={`w${i}`} cx={x} cy={y} r="2.7" fill={LIQ}/>)}
        {/* entrées et sorties */}
        <g opacity={op(f.F / CH_F.L * 4)}><Fleche d={`M120 ${YAL} H${CX0 - 3}`} couleur={GRIS} w={2.6} tete={[12, 7]}/></g>
        <g opacity={op(f.D / CH_D.L)}><Fleche d={`M512 ${PART[1]} H552`} couleur={GRIS} w={2.6} tete={[12, 7]}/></g>
        <g opacity={op(f.W / CH_W.L)}><Fleche d="M512 368 H552" couleur={GRIS} w={2.6} tete={[12, 7]}/></g>
        {/* repères sur un plateau (temps « le liquide descend ») */}
        {ph === 4 && <g>
          <rect x={CX0 - 4} y={YP[4] - 16} width={CX1 - CX0 + 8} height={22} rx="6" fill="none" stroke={ORANGE} strokeWidth="2" strokeDasharray="5 4"/>
          <T x={CX0 - 10} y={YP[4] - 12} a="end" s={12} c={ORANGEF}>sur un plateau,</T>
          <T x={CX0 - 10} y={YP[4] + 3} a="end" s={12} c={ORANGEF}>la vapeur barbote</T>
          <T x={CX0 - 10} y={YP[4] + 18} a="end" s={12} c={ORANGEF}>dans le liquide</T>
        </g>}
        {/* étiquettes */}
        <T x={390} y={31} s={12.5} c={BLEU}>condenseur</T>
        <T x={392} y={362} s={12.5} c={ORANGEF}>bouilleur</T>
        <T x={CX0 - 8} y={62} a="end" s={12.5} c={GRIS} w={600}>tête : plus froid,</T>
        <T x={CX0 - 8} y={77} a="end" s={12.5} c={GRIS} w={600}>riche en hexane</T>
        <T x={CX0 - 8} y={296} a="end" s={12.5} c={GRIS} w={600}>pied : plus chaud,</T>
        <T x={CX0 - 8} y={311} a="end" s={12.5} c={GRIS} w={600}>riche en heptane</T>
        <T x={276} y={18} op={op(f.V / SV_PART)} c={ORANGEF}>{lbl('V', null, v.V)}</T>
        <T x={350} y={90} op={op(f.L / SL_P1)} c={BLEU} a="start">{lbl('L', null, v.L)}</T>
        <T x={512} y={62} op={op(f.D / CH_D.L)} a="middle">{lbl('D', null, v.D)}</T>
        {v.xD && <T x={512} y={90} op={op(f.D / CH_D.L)} a="middle" w={600}>{lbl('x', 'D', v.xD)}</T>}
        <T x={24} y={YAL - 10} op={op(f.F / CH_F.L * 4)} a="start">{lbl('F', null, v.F)}</T>
        {v.zF && <T x={24} y={YAL + 22} op={op(f.F / CH_F.L * 4)} a="start" w={600}>{lbl('z', 'F', v.zF)}</T>}
        <T x={323} y={YVB - 7} op={op(f.V / 60)} c={ORANGEF}>{lbl('V′', null, f.fin > 0 ? v.Vb : null)}</T>
        <T x={310} y={YLB + 20} op={op((f.L - SL_FIN + 60) / 60)} c={BLEU}>{lbl('L′', null, f.fin > 0 ? v.Lb : null)}</T>
        <T x={500} y={360} op={op(f.W / CH_W.L)} a="middle">{lbl('W', null, v.W)}</T>
        {v.xW && <T x={500} y={388} op={op(f.W / CH_W.L)} a="middle" w={600}>{lbl('x', 'W', v.xW)}</T>}
        {/* légende */}
        <circle cx="22" cy="352" r="3.4" fill={VAP} opacity="0.8"/><T x={32} y={356} a="start" s={12.5} w={600}>vapeur qui monte</T>
        <circle cx="22" cy="372" r="2.9" fill={LIQ}/><T x={32} y={376} a="start" s={12.5} w={600}>liquide qui descend</T>
        <T x={22} y={396} a="start" s={12} c={GRIS} w={500}>débits en kmol/h ; plus de gouttes = plus de débit</T>
      </svg>
    </Echelle.Provider>);
}

// ---------- lecteur ----------
const btn = (actif, c) => ({ ...stylePetitBouton(actif, c), minHeight: 40 });
// de, a : premier et dernier temps joués (parcours guidé) ; v, q : valeurs affichées et débits.
export function AnimationRectif({ v, q, de = 0, a = PHASES.length - 1, auto = true, titre }) {
  const debut = DEB[de], fin = finP(a);
  const [t, setT] = useState(() => (reduitMouvement() ? fin : debut));
  const [joue, setJoue] = useState(false), [vit, setVit] = useState(0.5), [touche, setTouche] = useState(false);
  const finRef = useRef(fin);
  useEffect(() => { finRef.current = fin; }, [fin]);
  const [cle, setCle] = useState(`${de}-${a}`);
  if (cle !== `${de}-${a}`) { setCle(`${de}-${a}`); setJoue(false); setT(reduitMouvement() ? fin : debut); }
  useEffect(() => {
    if (reduitMouvement() || !auto) return undefined;
    const id = setTimeout(() => setJoue(true), 600);
    return () => clearTimeout(id);
  }, [debut, auto]);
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
  const ph = phaseA(Math.min(t, fin - 1e-6));
  const aller = i => { setTouche(true); setT(DEB[cl(i, de, a)]); setJoue(true); };
  const boite = useRef(null), etroit = useEtroit(boite, 480);
  const partiel = de > 0 || a < PHASES.length - 1;
  return (
    <div ref={boite} className="rct-anim">
      {titre && !etroit && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px' }}>{titre}</div>}
      <SceneRectif t={t} v={v} q={q} grand={etroit}/>
      <div aria-live="off" style={{ margin: '6px 0 0', padding: '8px 10px', borderRadius: 8, background: '#fff7ed', border: '1.5px solid #fdba74', minHeight: 46, fontSize: etroit ? 14 : 15, lineHeight: 1.45, color: KIT.txt }}>
        <strong style={{ color: '#9a3412' }}>{partiel ? `Temps ${ph - de + 1} sur ${a - de + 1}` : `Temps ${ph + 1} sur ${PHASES.length}`}</strong> : {PHASES[ph].txt()}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', margin: '8px 0 0' }}>
        {joue
          ? <button type="button" onClick={() => { setJoue(false); setTouche(true); }} style={styleBouton(true, '#475569')}>⏸ Pause</button>
          : <button type="button" onClick={lire} className={!touche && !termine && t <= debut + 1e-6 ? 'rct-pulse' : undefined} style={styleBouton(true, BLEU)}>{termine ? '↻ Rejouer' : t > debut + 1e-6 ? '▶ Reprendre' : '▶ Lancer l’animation'}</button>}
        {!termine && (joue || t > debut + 1e-6) && <button type="button" onClick={rejouer} style={btn(false, '#334155')}>↺ Rejouer</button>}
        <button type="button" onClick={() => aller(ph - (t - DEB[ph] < 1 ? 1 : 0))} disabled={ph <= de && t - DEB[ph] < 1} style={btn(false, '#334155')} aria-label="Temps précédent">◀ Temps</button>
        <button type="button" onClick={() => aller(ph + 1)} disabled={ph >= a} style={btn(false, '#334155')} aria-label="Temps suivant">Temps ▶</button>
        <span role="group" aria-label="Vitesse de l’animation" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2 }}>Vitesse</span>
          {[[0.5, 'lente'], [1, 'normale'], [2, 'rapide']].map(([k, l]) => <button key={k} type="button" aria-pressed={vit === k} onClick={() => setVit(k)} style={btn(vit === k, BLEU)}>{l}</button>)}
        </span>
      </div>
      <style>{`
        @keyframes rctp { 0%, 100% { box-shadow: 0 0 0 0 rgba(3,105,161,.55); } 60% { box-shadow: 0 0 0 9px rgba(3,105,161,0); } }
        .rct-pulse { animation: rctp 1.6s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rct-pulse { animation: none; } }
      `}</style>
    </div>);
}
