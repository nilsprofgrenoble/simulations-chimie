import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./fibModele";
import { SceneFibre, SceneImpulsions } from "./FibScene";
import { SvgGuidageCarte, SvgOuvertureCarte, SvgElargissementCarte } from "./FibSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 340 — « Fibre optique : guidage, ouverture numérique et élargissement temporel » (terminale STL, SPCL, Ondes, séquence 16 : transmission de l’information).
//  Une idée : une fibre à saut d’indice guide la lumière par réflexion totale ; son ouverture numérique fixe l’angle d’acceptance ; les rayons de trajets différents élargissent les impulsions, ce qui limite le débit.
//  Capacités visées (jamais affichées à l’élève) : guidage par réflexion totale ; O.N. et angle d’acceptance ; élargissement Δt et débit maximal ; atténuation en dB/km.
//  Modèle : fibModele.js (réutilise les idées de la sim 334, sans modifier son code). Dernière des quatre simulations de la séquence 16 (337 atténuation, 338 numérique, 339 porteuse).
// ====================================================
const ROUGE = '#0369a1';
const SIM_ID = 340, CLE_GUIDE = 'fib-guide-v1';
declarerDefis(SIM_ID, [['acceptance', 'Angle d’acceptance d’une fibre'], ['debit', 'Débit maximal d’une fibre']]);
const IDS = ['guidage', 'condition', 'limite', 'entree', 'ouverture', 'acceptance', 'test', 'elargissement', 'dt', 'debit', 'longueur', 'atten', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0];
const DEF = {
  guidage: { fibre: true, alpha: 8 }, condition: { fibre: true, alpha: 8 }, limite: { fibre: true, alpha: 8 }, entree: { fibre: true, alpha: 12 },
  ouverture: { fibre: true, alpha: 8 }, acceptance: { fibre: true, alpha: 8 }, test: { fibre: true, alpha: 20, poignee: true, cone: true },
  elargissement: { imp: true, cache: true, curs: ['L'], L: 2, D: 5 }, dt: { imp: true, cache: true, L: 2, D: 5 }, debit: { imp: true, cache: true, L: 2, D: 5 },
  longueur: { imp: true, cache: true, L: 2, D: 5 }, atten: { fibre: true, alpha: 8 }, fin: { fibre: true, imp: true, alpha: 8, L: 2, D: 5 },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}

// Panneau de scènes partagé par le parcours guidé et l’exploration
function PanneauFib({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [alpha, setAlpha] = useState(cfg.alpha ?? 8), [nc, setNc] = useState(cfg.nc ?? 1.48), [ec, setEc] = useState(cfg.ec ?? 0.02), [L, setL] = useState(cfg.L ?? 2), [D, setD] = useState(cfg.D ?? 5);
  const ng = Math.round((nc - ec) * 1000) / 1000, dt = M.dtElarg(L * 1000, nc, ng), T = 1 / (D * 1e6);
  const montrerF = complet || cfg.fibre, montrerI = complet || cfg.imp, poignee = complet || cfg.poignee;
  const items = complet ? [['Angle limite', `${nbs(M.angleLim(nc, ng), 1)}°`, '#be123c'], ['Ouverture numérique', nbs(M.ON(nc, ng), 3), '#15803d'], ['Angle d’acceptance', `${nbs(M.alphaMax(nc, ng), 1)}°`, '#15803d'], ['Élargissement Δt', `${nbs(dt * 1e9, 0)}${NB}ns`, '#c2410c'], ['Débit maximal', `${nbs(1 / dt / 1e6, 1)}${NB}Mbit/s`, '#0369a1']] : [];
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {montrerF && <SceneFibre alpha={alpha} nc={nc} ng={ng} t={lec.t} etroit={etroit} onAlpha={poignee ? setAlpha : null} montreCone={complet || !!cfg.cone} aria="Coupe d’une fibre optique : un rayon entre avec un angle alpha, se réfléchit sur la gaine et reste guidé, ou sort dans la gaine s’il entre avec un angle trop grand."/>}
      {montrerI && <div style={{ marginTop: montrerF ? 10 : 0 }}><SceneImpulsions bits={BITS} T={T} dt={dt} t={lec.t} etroit={etroit} cache={!complet && !!cfg.cache} aria="Train d’impulsions à l’entrée de la fibre et à la sortie : les impulsions sont élargies, et les bits lus en vert ou en rouge selon qu’ils sont corrects."/></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10 }}>
        {complet && <Curseur id="fib-nc" label="Indice du cœur" min={1.46} max={1.70} step={0.01} val={nc} onChange={setNc} fmt={x => nbs(x, 2)}/>}
        {complet && <Curseur id="fib-ec" label="Écart d’indice cœur − gaine" min={0.005} max={0.05} step={0.005} val={ec} onChange={setEc} fmt={x => nbs(x, 3)}/>}
        {(complet || cfg.curs?.includes('L')) && <Curseur id="fib-L" label="Longueur de la fibre" min={0.1} max={20} step={0.1} val={L} onChange={setL} fmt={x => `${nbs(x, 1)}${NB}km`}/>}
        {complet && <Curseur id="fib-D" label="Débit envoyé" min={1} max={300} step={1} val={D} onChange={setD} fmt={x => `${x}${NB}Mbit/s`}/>}
      </div>
      {items.length > 0 && <Chips items={items}/>}
    </div>);
}

export function SimulationFib() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('acceptance'), [alphaD, setAlphaD] = useState(6);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const NC = 1.48, NG = 1.46, TL = M.angleLim(NC, NG), RR = M.refractionEntree(12, NC), ON0 = M.ON(NC, NG), AM = M.alphaMax(NC, NG), DT = M.dtElarg(2000, NC, NG) * 1e9, DM = M.debitMax(2000, NC, NG) / 1e6, LM = 2000 * (1e9 / 50e6) / DT;
  const PS = M.psFibre(2.5, 0.25, 18);
  const ETAPES = [
    { id: 'guidage', titre: 'Guider la lumière',
      texte: <>Une <strong>fibre optique</strong> est un fil de verre très fin. Le <strong>cœur</strong> (au centre) est entouré d’une <strong>gaine</strong>. Un rayon de lumière entre par une extrémité et <strong>zigzague</strong> dans le cœur sans en sortir, même si la fibre est longue. Regardez le rayon rebondir sur la gaine.</>,
      tache: { type: 'qcm', q: 'Quel phénomène physique garde le rayon dans le cœur ?', options: ['la réflexion totale à l’interface cœur-gaine', 'l’absorption de la lumière par la gaine', 'la diffraction sur le bord de la fibre optique', 'la dispersion de la lumière blanche dans le cœur'], bonne: 0,
        expl: 'À l’interface entre le cœur et la gaine, le rayon est totalement réfléchi : il ne perd presque rien et reste dans le cœur.', indice: 'Pensez au phénomène étudié avec l’angle limite.' } },
    { id: 'condition', titre: 'Cœur et gaine : quel indice pour chacun ?',
      texte: <>La réflexion totale suppose que la lumière passe d’un milieu <strong>plus réfringent</strong> vers un milieu <strong>moins réfringent</strong>. Dans une fibre à saut d’indice, le cœur a l’indice <strong>n<sub>c</sub></strong> et la gaine l’indice <strong>n<sub>g</sub></strong>.</>,
      tache: { type: 'qcm', q: 'Quelle relation entre les indices permet le guidage ?', options: ['n(c) < n(g)', 'n(c) > n(g)', 'n(c) = n(g)', 'les deux indices peuvent être quelconques'], bonne: 1,
        expl: 'Il faut n(c) > n(g) : le rayon va d’un milieu d’indice élevé (le cœur) vers un milieu d’indice plus faible (la gaine), condition de la réflexion totale.', indice: 'La réflexion totale se produit en allant vers le milieu d’indice le plus faible.' } },
    { id: 'limite', titre: 'L’angle limite à l’interface',
      texte: <>Le rayon est réfléchi si son angle d’incidence sur la gaine dépasse l’<strong>angle limite</strong> <strong>θ<sub>l</sub> = arcsin({avecIndices('frac(n(g)|n(c))')})</strong>. Fibre étudiée : <strong>n<sub>c</sub> = 1,480</strong> et <strong>n<sub>g</sub> = 1,460</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’angle limite θ(l), en degrés ? (3 chiffres significatifs)', unite: '°', vrai: TL, tol: 0.01, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['θ(l) = arcsin(frac(n(g)|n(c))) avec n(g) = 1,460 et n(c) = 1,480.', `θ(l) = arcsin(${nbs(NG / NC, 4)}) = ${nbs(TL, 1)}°.`],
        pieges: [[90 - TL, 'C’est l’angle avec l’axe de la fibre : l’angle limite est mesuré avec la normale à l’interface.'], [NG / NC, 'C’est sin θ(l), pas l’angle : prenez l’arc sinus de ce quotient, qui est inférieur à 1.']],
        expl: `θ(l) = arcsin(frac(1,460|1,480)) = ${nbs(TL, 1)}°.`, indice: 'Calculez le quotient frac(n(g)|n(c)), puis prenez l’arc sinus, calculatrice en degrés.' } },
    { id: 'entree', titre: 'À l’entrée : la réfraction',
      texte: <>À l’entrée, un rayon venu de l’air (indice 1) arrive avec l’angle <strong>α = 12°</strong> par rapport à l’axe. Il se <strong>réfracte</strong> dans le cœur (n<sub>c</sub> = 1,480) : <strong>sin α = n<sub>c</sub> sin r</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’angle de réfraction r dans le cœur, en degrés ? (3 chiffres significatifs)', unite: '°', vrai: RR, tol: 0.02, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['sin r = frac(sin α|n(c)) = frac(sin 12°|1,480).', `r = arcsin(${nbs(Math.sin(12 * Math.PI / 180) / NC, 4)}) = ${nbs(RR, 2)}°.`],
        pieges: [[Math.asin(NC * Math.sin(12 * Math.PI / 180)) * 180 / Math.PI, 'Vous avez multiplié par n(c) au lieu de diviser : le rayon se rapproche de l’axe dans le cœur.'], [90 - RR, 'C’est l’angle d’incidence sur la gaine (90° − r), non l’angle avec l’axe.']],
        expl: `sin r = frac(sin 12°|1,480) = ${nbs(Math.sin(12 * Math.PI / 180) / NC, 4)}, donc r = ${nbs(RR, 2)}°.`, indice: 'Divisez sin 12° par 1,480, puis prenez l’arc sinus.' } },
    { id: 'ouverture', titre: 'Ouverture numérique',
      retenirTitre: 'À retenir : le guidage', retenir: <><SvgGuidageCarte/><ul style={ULS}>
        <li>Une fibre à saut d’indice guide la lumière par <strong>réflexion totale</strong> à l’interface cœur et gaine, avec <strong>n<sub>c</sub> &gt; n<sub>g</sub></strong>.</li>
        <li>Le rayon est guidé si son angle d’incidence sur la gaine dépasse θ<sub>l</sub>.</li></ul></>,
      texte: <>En combinant la réfraction à l’entrée et l’angle limite, on trouve la condition de guidage : <strong>sin α ≤ O.N.</strong>, avec l’<strong>ouverture numérique</strong> <strong>O.N. = √(n(c)² − n(g)²)</strong>. Pour la même fibre (n<sub>c</sub> = 1,480 ; n<sub>g</sub> = 1,460) :</>,
      tache: { type: 'num', q: 'Quelle est l’ouverture numérique O.N. ? (3 chiffres significatifs)', unite: '', vrai: ON0, tol: 0.02, affiche: v => nbs(v, 3), cs: 3, carnet: false,
        calcul: () => ['O.N. = √(n(c)² − n(g)²) = √(1,480² − 1,460²).', `O.N. = √${nbs(NC * NC - NG * NG, 4)} = ${nbs(ON0, 3)}.`],
        pieges: [[NC * NC - NG * NG, 'Vous avez oublié la racine carrée : O.N. = √(n(c)² − n(g)²).'], [NC - NG, 'Vous avez fait la différence des indices : il faut la différence des carrés, sous une racine.']],
        expl: `O.N. = √(1,480² − 1,460²) = ${nbs(ON0, 3)}.`, indice: 'Calculez 1,480² et 1,460², soustrayez, puis prenez la racine carrée.' } },
    { id: 'acceptance', titre: 'L’angle d’acceptance',
      texte: <>L’ouverture numérique fixe le plus grand angle d’entrée accepté : <strong>sin α(max) = O.N.</strong>, donc <strong>α(max) = arcsin(O.N.)</strong>. Au-delà, le rayon entre dans la fibre mais n’est plus guidé. Avec O.N. = {nbs(ON0, 3)} :</>,
      tache: { type: 'num', q: 'Quel est l’angle d’acceptance α(max), en degrés ? (3 chiffres significatifs)', unite: '°', vrai: AM, tol: 0.03, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['α(max) = arcsin(O.N.), calculatrice en degrés.', `α(max) = arcsin(${nbs(ON0, 3)}) = ${nbs(AM, 1)}°.`],
        pieges: [[ON0, 'C’est l’ouverture numérique : il reste à prendre l’arc sinus pour avoir un angle.'], [TL, 'C’est l’angle limite à l’interface : l’angle d’acceptance se mesure à l’entrée, avec l’axe.']],
        expl: `α(max) = arcsin(${nbs(ON0, 3)}) = ${nbs(AM, 1)}°.`, indice: 'Prenez l’arc sinus de l’ouverture numérique.' } },
    { id: 'test', titre: 'Tester un rayon trop incliné',
      retenirTitre: 'À retenir : ouverture numérique', retenir: <><SvgOuvertureCarte/><ul style={ULS}>
        <li>Seuls les rayons dans le <strong>cône d’acceptance</strong> (α ≤ α<sub>max</sub>) sont guidés.</li>
        <li>O.N. = sin α<sub>max</sub> = √(n<sub>c</sub>² − n<sub>g</sub>²) : plus l’écart d’indice est grand, plus le cône est large.</li></ul></>,
      texte: <>Le cône vert montre les angles acceptés. <strong>Déplacez le point de départ du rayon</strong> (glissez-le) : un rayon entré au-delà du cône <strong>sort dans la gaine</strong> et est perdu.</>,
      tache: { type: 'qcm', q: 'Pourquoi un rayon entré avec un angle supérieur à α(max) n’est-il pas guidé ?', options: ['son incidence sur la gaine est inférieure à l’angle limite', 'son incidence sur la gaine est supérieure à l’angle limite', 'il est absorbé par le cœur dès l’entrée', 'il est réfléchi par l’air à l’entrée'], bonne: 0,
        expl: 'Plus α est grand, plus le rayon est incliné dans le cœur et plus son incidence sur la gaine diminue. Sous l’angle limite, il est réfracté dans la gaine et perdu.', indice: 'Un rayon plus incliné dans le cœur tombe plus près de la normale à la gaine.' } },
    { id: 'elargissement', titre: 'Des trajets de longueurs différentes',
      texte: <>Un rayon qui suit l’axe va tout droit ; un rayon très incliné zigzague et parcourt un <strong>trajet plus long</strong>. La lumière va à la même vitesse dans le cœur, donc ils n’arrivent pas ensemble. Une impulsion qui entre courte <strong>sort plus longue</strong>. <strong>Changez la longueur</strong> pour voir l’effet.</>,
      tache: { type: 'qcm', q: 'Comment évolue la durée d’une impulsion quand on augmente la longueur de la fibre ?', options: ['elle diminue, car la lumière se resserre dans le cœur', 'elle augmente : les écarts de trajet s’accumulent', 'elle ne change pas, la lumière va à la même vitesse', 'elle oscille avec la longueur de la fibre optique'], bonne: 1,
        expl: 'L’écart entre l’arrivée du rayon le plus court et celle du plus long s’accumule sur la distance : l’élargissement est proportionnel à la longueur.', indice: 'Plus on avance, plus l’écart entre les rayons se creuse.' } },
    { id: 'dt', titre: 'Calculer l’élargissement',
      texte: <>Le rayon axial met <strong>t<sub>min</sub> = {avecIndices('frac(L n(c)|c)')}</strong> ; le rayon le plus incliné (à l’angle limite) met <strong>t<sub>max</sub> = {avecIndices('frac(L n(c)²|c n(g))')}</strong>. La différence vaut <strong>Δt = {avecIndices('frac(L n(c) (n(c) − n(g))|c n(g))')}</strong>. Fibre : L = 2,0 km, n<sub>c</sub> = 1,480 ; n<sub>g</sub> = 1,460 ; c = 3,00 × 10⁸ m/s.</>,
      tache: { type: 'num', q: 'Quel est l’élargissement Δt, en ns ? (3 chiffres significatifs)', unite: 'ns', vrai: DT, tol: 0.03, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['Δt = frac(L n(c) (n(c) − n(g))|c n(g)) avec L = 2 000 m.', `Δt = frac(2 000 × 1,480 × 0,020|3,00 × 10⁸ × 1,460) = ${nbs(DT, 0)} ns.`],
        pieges: [[DT / 1000, 'Il y a une erreur de puissance de 10 : 1 s = 10⁹ ns.'], [DT * NG / NC, 'Vous avez oublié de diviser par n(g) (ou de multiplier par n(c)) : relisez la formule.']],
        expl: `Δt = frac(2 000 × 1,480 × 0,020|3,00 × 10⁸ × 1,460) = ${nbs(DT, 0)} ns.`, indice: 'Calculez n(c) − n(g), multipliez par L et n(c), puis divisez par c et n(g) ; convertissez en ns.' } },
    { id: 'debit', titre: 'Le débit maximal',
      texte: <>Les impulsions s’étalent en traversant la fibre : tant que l’<strong>intervalle entre bits</strong> T reste plus grand que l’élargissement Δt, l’étalement ne remplit pas tout l’intervalle et les bits restent lisibles (critère simple, ordre de grandeur). Le débit est <strong>D = {avecIndices('frac(1|T)')}</strong>, donc <strong>D(max) ≈ {avecIndices('frac(1|Δt)')}</strong>. Avec Δt = {nbs(DT, 0)} ns (fibre de 2,0 km) :</>,
      tache: { type: 'num', q: 'Quel est le débit maximal D(max), en Mbit/s ? (3 chiffres significatifs)', unite: 'Mbit/s', vrai: DM, tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['D(max) = frac(1|Δt), Δt en secondes ; 1 Mbit/s = 10⁶ bit/s.', `D(max) = frac(1|${nbs(DT, 0)} × 10⁻⁹) = ${nbs(DM * 1e6, 0)} bit/s = ${nbs(DM, 2)} Mbit/s.`],
        pieges: [[DM * 1e6, 'C’est la valeur en bit/s : on demande des Mbit/s (÷ 10⁶).'], [DM * 1e3, 'Il y a une erreur de puissance de 10 : frac(1|1 ns) = 10³ Mbit/s.']],
        expl: `D(max) = frac(1|${nbs(DT, 0)} × 10⁻⁹) = ${nbs(DM, 2)} Mbit/s.`, indice: 'Prenez l’inverse de Δt exprimé en secondes, puis divisez par 10⁶.' } },
    { id: 'longueur', titre: 'Quelle longueur pour quel débit ?',
      texte: <>Δt est <strong>proportionnel à la longueur</strong> L : plus la fibre est longue, plus le débit maximal baisse. On veut transmettre <strong>50 Mbit/s</strong>, donc Δt(max) = {avecIndices('frac(1|D)')} = 20 ns, avec la même fibre (Δt = {nbs(DT, 0)} ns pour 2,0 km).</>,
      tache: { type: 'num', q: 'Quelle longueur maximale de cette fibre convient, en m ? (2 chiffres significatifs)', unite: 'm', vrai: LM, tol: 0.04, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['Δt proportionnel à L : L = 2 000 × frac(20|' + nbs(DT, 0) + ').', `L = ${nbs(LM, 0)} m.`],
        pieges: [[2000 * DT / 20, 'Vous avez inversé le rapport : une durée plus petite exige une fibre plus courte.'], [LM / 1000, 'Il y a une erreur de puissance de 10 : la longueur est ici en mètres.']],
        expl: `L = 2 000 × frac(20|${nbs(DT, 0)}) = ${nbs(LM, 0)} m.`, indice: 'Écrivez frac(Δt|L) = constante : L = frac(L(0) × Δt(max)|Δt(0)).' } },
    { id: 'atten', titre: 'L’atténuation dans la fibre',
      retenirTitre: 'À retenir : élargissement et débit', retenir: <><SvgElargissementCarte/><ul style={ULS}>
        <li>Les rayons de trajets différents arrivent décalés : les impulsions s’<strong>élargissent</strong> de Δt, proportionnel à L.</li>
        <li>Pour lire les bits, on exige T &gt; Δt (critère simple, ordre de grandeur) : le débit maximal est <strong>D<sub>max</sub> ≈ {avecIndices('frac(1|Δt)')}</strong>.</li></ul></>,
      texte: <>La fibre atténue aussi la lumière, mais très peu : de l’ordre de <strong>0,25 dB/km</strong> pour la silice, bien moins qu’un câble électrique à haute fréquence. Une impulsion de <strong>2,5 mW</strong> traverse <strong>18 km</strong> de fibre. Rappel : <strong>A = α L</strong> et <strong>P<sub>s</sub> = P<sub>e</sub> × 10<sup>−A/10</sup></strong>.</>,
      tache: { type: 'num', q: 'Quelle puissance P(s) reste-t-il en sortie, en mW ? (2 chiffres significatifs)', unite: 'mW', vrai: PS, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['A = α L = 0,25 × 18 = 4,5 dB ; P(s) = P(e) × 10^(−A/10).', `P(s) = 2,5 × 10^(−0,45) = ${nbs(PS, 2)} mW.`],
        pieges: [[2.5 * Math.pow(10, 0.45), 'Le signe de l’exposant est faux : la puissance diminue, P(s) < P(e).'], [2.5 * Math.pow(10, -4.5), 'Vous avez oublié de diviser A par 10 dans l’exposant.']],
        expl: `P(s) = 2,5 × 10^(−4,5/10) = ${nbs(PS, 2)} mW.`, indice: 'Calculez d’abord A = α L en dB, puis 10 à la puissance −A/10.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez dire pourquoi une fibre guide la lumière, calculer son ouverture numérique et son angle d’acceptance, et relier l’élargissement des impulsions à la longueur et au débit maximal. Explorez ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    setAlphaD(6);
    if (type === 'acceptance') setDefi({ genre: 'acceptance', d: M.tirageDefiAcceptance(), rep: '', verifie: false, corr: false });
    else setDefi({ genre: 'debit', d: M.tirageDefiDebitFibre(), rep: '', verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierA = () => { const r = M.diagDefiAcceptance(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); };
  const verifierB = () => { const r = M.diagDefiDebitFibre(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterB(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="fib-verif-b" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const champ = (aria, unite) => <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>
    <label>{aria} = <input value={defi.rep} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('fib-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/></label>{unite && <span>{unite}</span>}</div>;
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'acceptance') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : angle d’acceptance</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Une fibre à saut d’indice a un cœur d’indice <strong>{nbs(d.nc, 3)}</strong> et une gaine d’indice <strong>{nbs(d.ng, 3)}</strong>. Quel est l’<strong>angle d’acceptance</strong> à l’entrée, en degrés ? Vous pouvez tester un rayon en déplaçant son point de départ.</div>
        <div ref={racineD}><StyleAnim/><SceneFibre alpha={alphaD} nc={d.nc} ng={d.ng} t={lecD.t} etroit={etroitD} onAlpha={setAlphaD} montreCone={false} aria={`Une fibre de cœur d’indice ${nbs(d.nc, 3)} et de gaine d’indice ${nbs(d.ng, 3)}, avec un rayon à tester.`}/></div>
        {champ('angle', '°')}
        <IndiceDefi cache={false}>O.N. = √(n(c)² − n(g)²), puis α(max) = arcsin(O.N.), calculatrice en degrés. Vérifiez avec le rayon test : il est perdu au-delà de α(max).</IndiceDefi>
        {boutonsDefi(verifierA, 'acceptance')}
        {retour(defi.ok, `✓ Correct : α(max) ≈ ${nbs(d.amax, 1)}°.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>O.N. = √({nbs(d.nc, 3)}² − {nbs(d.ng, 3)}²) = {nbs(d.on, 3)} ; α(max) = arcsin({nbs(d.on, 3)}) = <strong>{nbs(d.amax, 1)}°</strong>.</div>}
      </div>);
    }
    const Dm = d.D / 1e6;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : débit maximal</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une fibre à saut d’indice de <strong>{nbs(d.L / 1000, 1)}{NB}km</strong> a un cœur d’indice <strong>{nbs(d.nc, 3)}</strong> et une gaine d’indice <strong>{nbs(d.ng, 3)}</strong> ; c = 3,00 × 10⁸ m/s. Quel est son <strong>débit maximal</strong> (une impulsion par bit), en Mbit/s ?</div>
      <div style={{ fontSize: 13, color: KIT.txt2, marginBottom: 4 }}>Illustration seulement : le train de bits ci-dessous n’est pas envoyé au débit maximal.</div>
      <div ref={racineD}><StyleAnim/><SceneImpulsions bits={BITS} T={2 * d.dt} dt={d.dt} t={lecD.t} etroit={etroitD} cache aria="Train d’impulsions à l’entrée et à la sortie de la fibre, les impulsions de sortie étant élargies."/></div>
      {champ('débit', 'Mbit/s')}
      <IndiceDefi cache={false}>Δt = L n(c) {avecIndices('frac(n(c) − n(g)|c n(g))')} en secondes, puis D(max) = {avecIndices('frac(1|Δt)')} en bit/s, à convertir en Mbit/s.</IndiceDefi>
      {boutonsDefi(verifierB, 'debit')}
      {retour(defi.ok, `✓ Correct : D(max) ≈ ${nbs(Dm, 2)} Mbit/s.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Δt = <Frac haut={<>{nbs(d.L, 0)} × {nbs(d.nc, 3)} × {nbs(d.nc - d.ng, 3)}</>} bas={<>3,00 × 10⁸ × {nbs(d.ng, 3)}</>} /> = {nbs(d.dt * 1e9, 0)} ns ; D(max) = 1 / Δt = <strong>{nbs(Dm, 2)}{NB}Mbit/s</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Fibre à saut d’indice, multimode</strong> : indice constant dans le cœur (n<sub>c</sub>) et dans la gaine (n<sub>g</sub> &lt; n<sub>c</sub>) ; dessin en coupe avec un cœur très élargi, angles respectés. Les fibres monomodes et à gradient d’indice ne sont pas traitées.</li>
      <li><strong>Rayons</strong> : optique géométrique, rayons dans un plan contenant l’axe ; entrée depuis l’air (indice 1). Dispersion chromatique et pertes aux courbures ignorées.</li>
      <li><strong>Élargissement</strong> : Δt = t<sub>max</sub> − t<sub>min</sub> entre le rayon axial et le rayon à l’angle limite (dispersion intermodale), sans mélange de modes.</li>
      <li><strong>Débit maximal</strong> : critère simple D<sub>max</sub> ≈ {avecIndices('frac(1|Δt)')} (impulsions de durée T/2 ; en sortie, bits lus au centre de chaque intervalle avec un seuil à la moitié). Avec ce critère, deux « 1 » consécutifs peuvent déjà se chevaucher avant D(max) : une séparation stricte des impulsions donnerait plutôt D ≈ 1/(2Δt). Les critères des fibres réelles sont plus sévères ou plus souples selon le codage. Les erreurs de la scène viennent de la perte d’amplitude des « 1 » ; l’interférence avec les voisins n’est pas modélisée.</li>
      <li><strong>Excitation</strong> : Δt est maximal quand la source envoie des rayons jusqu’à α(max) ; une source laser quasi axiale donnerait un Δt bien plus petit. Impulsions rectangulaires, élargissement par moyenne glissante uniforme, pas de bruit ; c = 3,00 × 10⁸ m·s⁻¹ dans le vide.</li>
      <li><strong>Atténuation</strong> : A = α L avec α constante (0,25 dB/km choisi pour la simulation) ; elle ne limite pas le débit ici.</li>
      <li><strong>Défis</strong> : angle accepté à 6 % près (rayon test réglé par pas de 0,5°) ; débit accepté à 4 % près. Indices de 1,46 à 1,58, longueurs de 0,5 à 8 km, choisis pour la simulation.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Glissez le point de départ du rayon : à partir de quel angle le rayon est-il perdu ? Comparez avec l’angle d’acceptance affiché.</li>
        <li>Augmentez l’écart d’indice cœur − gaine : que deviennent le cône d’acceptance et l’élargissement Δt ?</li>
        <li>Pour un débit de 20 Mbit/s, jusqu’à quelle longueur les bits sont-ils bien lus ?</li>
        <li>Doublez la longueur : comment varient Δt et le débit maximal ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Guidage par réflexion totale : n<sub>c</sub> &gt; n<sub>g</sub> et incidence sur la gaine supérieure à θ<sub>l</sub> = arcsin({avecIndices('frac(n_g|n_c)')}).</li>
        <li>O.N. = √(n<sub>c</sub>² − n<sub>g</sub>²) = sin α<sub>max</sub> : angle d’acceptance.</li>
        <li>Δt = L n<sub>c</sub> {avecIndices('frac(n_c − n_g|c n_g)')} ; D<sub>max</sub> ≈ {avecIndices('frac(1|Δt)')}.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .fib-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .fib-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .fib-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .fib-in { animation: fib-fondu 0.35s ease-out; } @keyframes fib-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Fibre optique : guidage et élargissement</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment une fibre guide-t-elle la lumière, et pourquoi limite-t-elle le débit sur de longues distances ?</div>
      {!enExplore && <div className={`fib-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'acceptance' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['acceptance', 'Angle d’acceptance'], ['debit', 'Débit maximal']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="fib-in" key="scene"><PanneauFib key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauFib cfg={{ alpha: 8, nc: 1.48, ec: 0.02, L: 2, D: 5 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
