import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./indModele";
import { SceneInd } from "./IndScene";
import { SvgIndiceRefractionCarte, SvgIndiceLimiteMesureCarte, SvgIncertitudeCarte, SvgCompatibiliteCarte } from "./IndSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 335 — « Mesurer un indice : réfraction, angle limite et incertitude » (terminale STL, SPCL, Ondes, séquence 7 : des ondes pour mesurer).
//  Une idée : mesurer l’indice d’un milieu transparent avec un hémicylindre et un rapporteur, par deux méthodes (réfraction n = sin i / sin r ; angle limite n = 1 / sin i_lim),
//  donner le résultat avec son incertitude (lecture de type B, propagation) et dire si les deux résultats sont compatibles (score z).
//  Capacités visées (jamais affichées à l’élève) : mesurer un indice de réfraction ; évaluer une incertitude de type B et la propager ; comparer deux résultats par un score z ; distinguer erreurs aléatoires et systématiques.
//  Modèle : indModele.js (réutilise optiqueModele.js de la sim 64, sans le modifier). Suite de la sim 334 (lois de Snell-Descartes, angle limite).
// ====================================================
const ROUGE = '#be123c';
const SIM_ID = 335, CLE_GUIDE = 'ind-guide-v1';
declarerDefis(SIM_ID, [['mesure', 'Mesurer l’indice d’un milieu inconnu avec une incertitude inférieure à 0,02'], ['compat', 'Deux méthodes, un même milieu : résultats compatibles ou non ?']]);
const IDS = ['montage', 'n', 'typeb', 'propag', 'angle', 'pente', 'limite', 'ulim', 'z', 'interp', 'sys', 'disp', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const sg2 = x => Number(x.toPrecision(2)).toString().replace('.', ',');
const N_GUIDE = 1.515;           // indice du milieu des étapes guidées (raie D du sodium)
const MILIEUX_EXPLORE = [['verre', 1.52, 'verre'], ['flint', 1.62, 'verre flint'], ['glycerol', 1.47, 'glycérol'], ['eau', 1.33, 'eau'], ['diamant', 2.42, 'diamant']];
const DEF = {
  montage: { mode: 'refraction', i: 50, drag: true, chips: ['i', 'r'] },
  n: { mode: 'refraction', i: 45, chips: [] },
  typeb: { mode: 'refraction', i: 45, chips: [] },
  propag: { mode: 'refraction', i: 45, chips: [] },
  angle: { mode: 'refraction', i: 20, drag: true, chips: ['i', 'r', 'n', 'un'] },
  pente: { mode: 'refraction', i: 45, chips: [] },
  limite: { mode: 'limite', i: 38, drag: true, chips: ['i', 'r'] },
  ulim: { mode: 'limite', i: 41, chips: [] },
  z: { mode: 'limite', i: 41, chips: [] },
  interp: { mode: 'limite', i: 41, chips: [] },
  sys: { mode: 'refraction', i: 50, drag: true, decal: true, chips: ['n1', 'n2', 'z'] },
  disp: { mode: 'refraction', i: 50, chips: ['nl'], lasers: true },
  fin: { mode: 'refraction', i: 55, drag: true, decal: true, chips: ['i', 'r', 'n1', 'n2', 'z'] },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}

// Panneau de scène partagé par le parcours guidé et l’exploration
function PanneauInd({ cfg, complet = false }) {
  const [i, setI] = useState(cfg.i ?? 45), [mode, setMode] = useState(cfg.mode ?? 'refraction'), [dec, setDec] = useState(0), [idMil, setIdMil] = useState('verre'), [laser, setLaser] = useState(589);
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const drag = complet || cfg.drag, chips = complet ? ['i', 'r', 'n1', 'n2', 'z', 'vrai'] : (cfg.chips || []);
  const nMil = complet ? MILIEUX_EXPLORE.find(m => m[0] === idMil)[1] : (cfg.lasers ? M.nLambda(laser) : N_GUIDE);
  const m1 = M.mesureRefraction(nMil, i, dec), m2 = M.mesureLimite(nMil), z = M.zScore(m1.n, m1.u, m2.n, m2.u);
  const lim = mode === 'limite', total = lim && nMil * Math.sin(i * Math.PI / 180) > 1;
  const rLuAff = lim ? (total ? null : M.lire(Math.asin(nMil * Math.sin(i * Math.PI / 180)) * 180 / Math.PI)) : m1.rLu;
  const items = [];
  if (chips.includes('i')) items.push([lim ? 'Angle d’incidence i lu' : 'Angle d’incidence i lu (air)', `${nbs(m1.iLu, 0)}${NB}°`, '#0f172a']);
  if (chips.includes('r')) items.push([lim ? 'Angle de réfraction lu (air)' : 'Angle de réfraction r lu', rLuAff == null ? 'aucun rayon' : `${nbs(rLuAff, 0)}${NB}°`, rLuAff == null ? ROUGE : '#0369a1']);
  if (chips.includes('n')) items.push(['n = sin i / sin r', nbs(m1.n, 3), '#0f172a']);
  if (chips.includes('un')) items.push(['Incertitude u(n)', nbs(m1.u, 3), ROUGE]);
  if (chips.includes('n1')) items.push(['Réfraction : n₁ ± u₁', `${nbs(m1.n, 3)} ± ${sg2(m1.u)}`, '#0f172a']);
  if (chips.includes('n2')) items.push(['Angle limite : n₂ ± u₂', `${nbs(m2.n, 3)} ± ${sg2(m2.u)}`, '#0369a1']);
  if (chips.includes('z')) items.push(['Score z', nbs(z, 2), z <= 2 ? '#15803d' : ROUGE]);
  if (chips.includes('vrai')) items.push(['Indice vrai du milieu', nbs(nMil, 2), '#475569']);
  if (chips.includes('nl')) items.push([`n à ${laser} nm`, nbs(nMil, 4), '#475569']);
  const aria = lim
    ? `Un faisceau laser arrive de l’intérieur d’un hémicylindre transparent sur le centre de sa face plane, sous l’angle ${nbs(m1.iLu, 0)} degrés lu au rapporteur. ${total ? 'Il n’y a plus de rayon réfracté : la lumière est totalement réfléchie.' : `Le rayon réfracté dans l’air fait ${nbs(rLuAff, 0)} degrés avec la normale.`}`
    : `Un faisceau laser arrive de l’air sur le centre de la face plane d’un hémicylindre transparent, sous l’angle d’incidence ${nbs(m1.iLu, 0)} degrés. Le rayon réfracté fait ${nbs(m1.rLu, 0)} degrés avec la normale.`;
  const statut = complet && (mode === 'refraction'
    ? `Par réfraction : n₁ = ${nbs(m1.n, 3)} ± ${sg2(m1.u)}. Plus l’incidence est grande, plus u(n) est petite. ${dec !== 0 ? `Avec un décalage de ${dec > 0 ? '+' : ''}${dec}° sur la lecture de i, n₁ est faussé (erreur systématique).` : ''}`
    : `Par l’angle limite : n₂ = ${nbs(m2.n, 3)} ± ${sg2(m2.u)}. ${total ? 'Au-delà de l’angle limite, il n’y a plus de rayon réfracté.' : 'Augmentez l’angle jusqu’à la disparition du rayon réfracté.'}`);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneInd mode={mode} nVrai={nMil} i={i} t={lec.t} etroit={etroit} onDrag={drag ? setI : null} aria={aria}/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      {complet && <div style={{ marginTop: 10 }}><Seg label="Méthode" valeur={mode} onChange={setMode} options={[['refraction', 'Réfraction (air vers le milieu)'], ['limite', 'Angle limite (milieu vers l’air)']]}/></div>}
      {complet && <div style={{ marginTop: 10 }}><Seg label="Milieu de l’hémicylindre" valeur={idMil} onChange={setIdMil} options={MILIEUX_EXPLORE.map(m => [m[0], m[2]])}/></div>}
      {cfg.lasers && <div style={{ marginTop: 10 }}><Seg label="Longueur d’onde du laser" valeur={laser} onChange={setLaser} options={[[589, '589 nm (sodium)'], ...M.LASERS.map(([n, l]) => [l, `${n} ${l} nm`])]}/></div>}
      {drag && <div style={{ marginTop: 10, maxWidth: 520 }}><Curseur id="ind-i" label={lim ? 'Angle d’incidence i (dans le milieu)' : 'Angle d’incidence i (dans l’air)'} min={0} max={89} step={1} val={i} onChange={setI} fmt={x => `${x}°`}/></div>}
      {(complet || cfg.decal) && <div style={{ marginTop: 6, maxWidth: 520 }}><Curseur id="ind-dec" label="Décalage du rapporteur sur la lecture de i (erreur systématique)" min={-3} max={3} step={1} val={dec} onChange={setDec} fmt={x => `${x > 0 ? '+' : ''}${x}°`}/></div>}
      {items.length > 0 && <Chips items={items}/>}
      {complet && <div role="status" aria-live="polite" style={{ maxWidth: 920, margin: '8px auto 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{statut}</div>}
    </div>);
}

// ---------- défis ----------
function ScenesDefi({ n, i, setI, mode = 'refraction', fixe = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneInd mode={mode} nVrai={n} i={i} t={lec.t} etroit={etroit} onDrag={fixe ? null : setI} aria={`Un faisceau laser arrive sur le centre de la face plane d’un hémicylindre transparent d’indice inconnu, sous l’angle ${i} degrés lu au rapporteur.`}/>
      {!fixe && <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="ind-id" label="Angle d’incidence i (dans l’air)" min={0} max={89} step={1} val={i} onChange={setI} fmt={x => `${x}°`}/></div>}
    </div>);
}

export function SimulationInd() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviM, noterM] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('mesure');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  // valeurs des étapes de calcul (nombres lus affichés dans les énoncés)
  const nA = M.nRefraction(45, 28), uA = M.uRefraction(45, 28), nB = M.nLimite(41), uB = M.uLimite(41);
  const zA = M.zScore(1.506, 0.016, 1.524, 0.0088);
  const ETAPES = [
    { id: 'montage', titre: 'Un hémicylindre sur un rapporteur',
      texte: <>Un bloc transparent en demi-cylindre, d’<strong>indice n inconnu</strong>, est posé sur un rapporteur gradué au degré, <strong>face plane horizontale</strong>. Un laser, dans l’air, vise le <strong>centre O</strong> de la face plane. <strong>Déplacez la source</strong> (poignée jaune ou curseur) et observez les angles lus : i dans l’air, r dans le milieu.</>,
      tache: { type: 'qcm', q: 'Pourquoi vise-t-on le centre O de la face plane ?', options: ['pour que i et r soient toujours égaux', 'pour éviter la déviation sur la face courbe', 'pour supprimer la réflexion partielle sur la face plane', 'pour que la lumière soit totalement réfléchie en ce point'], bonne: 1,
        expl: 'Un rayon qui passe par O sort de la face courbe suivant un rayon du cercle, donc perpendiculairement à cette face : il n’est pas dévié. Seule la face plane dévie la lumière, et les angles se lisent directement sur le rapporteur.', indice: 'Regardez le rayon qui sort de la face courbe : change-t-il de direction ? Tracez mentalement la normale à la face courbe.' } },
    { id: 'n', titre: 'Calculer l’indice par réfraction',
      texte: <>La lumière passe de l’air (n = 1,00) dans le milieu : <strong>n sin i = sin r</strong> écrit pour le milieu inconnu donne <strong>n = {avecIndices('frac(sin i|sin r)')}</strong>, avec i l’angle dans l’air et r l’angle dans le milieu. Sur le rapporteur, vous lisez <strong>i = 45°</strong> et <strong>r = 28°</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’indice n du milieu ? (3 chiffres significatifs)', unite: '', vrai: nA, tol: 0.01, affiche: v => nbs(v, 3), cs: 3, carnet: false,
        calcul: () => ['n = frac(sin i|sin r) avec la calculatrice en degrés.', `n = frac(sin 45°|sin 28°) = frac(0,7071|0,4695) = ${nbs(nA, 3)}.`],
        pieges: [[1 / nA, 'Vous avez inversé le rapport : le sinus de l’angle dans l’air est au numérateur.'], [45 / 28, 'Vous avez divisé les angles : la loi relie les sinus des angles.']],
        expl: `n = frac(sin 45°|sin 28°) = ${nbs(nA, 3)}.`, indice: 'n = frac(sin i|sin r) : sinus de l’angle dans l’air au numérateur, calculatrice en mode degrés.' } },
    { id: 'typeb', titre: 'Incertitude de lecture d’un angle',
      retenirTitre: 'À retenir : indice par réfraction', retenir: <><SvgIndiceRefractionCarte/><ul style={ULS}>
        <li>Air vers milieu : <strong>{avecIndices('n = frac(sin i|sin r)')}</strong>, angles lus depuis la <strong>normale</strong>.</li>
        <li>Le rayon qui passe par O sort de la face courbe sans déviation.</li></ul></>,
      texte: <>Le rapporteur est gradué <strong>tous les degrés</strong>. On estime chaque angle à une <strong>demi-graduation</strong> près : la valeur vraie est, avec la même chance, n’importe où dans l’intervalle de demi-largeur <strong>a = 0,5°</strong> (loi rectangulaire, incertitude de <strong>type B</strong>) : <strong>u = {avecIndices('frac(a|√3)')}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u sur la lecture d’un angle, en degrés ? (2 chiffres significatifs)', unite: '°', vrai: M.uAngle(), tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['u = frac(a|√3) avec a = 0,5°.', `u = frac(0,5|1,732) = ${nbs(M.uAngle(), 2)}°.`],
        pieges: [[0.5, 'C’est la demi-largeur a : il faut la diviser par √3 (loi rectangulaire).'], [1 / Math.sqrt(3), 'Vous avez pris la graduation entière : a est la demi-graduation, 0,5°.']],
        expl: `u = frac(0,5|√3) = ${nbs(M.uAngle(), 2)}°.`, indice: 'a est la demi-graduation : 0,5° pour un rapporteur au degré ; on divise par √3.' } },
    { id: 'propag', titre: 'Propager l’incertitude jusqu’à n',
      texte: <>On lit toujours <strong>i = 45°</strong> et <strong>r = 28°</strong>, soit <strong>n = {nbs(nA, 3)}</strong>. Les erreurs sur i et sur r sont indépendantes ; en <strong>radians</strong> (u = 0,29° = 0,0050 rad), elles se composent ainsi : <strong>{avecIndices('frac(u(n)|n)')} = √(({avecIndices('frac(u|tan i)')})² + ({avecIndices('frac(u|tan r)')})²)</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u(n) sur l’indice ? (2 chiffres significatifs)', unite: '', vrai: uA, tol: 0.06, affiche: v => nbs(v, 3), cs: 2, carnet: false,
        calcul: () => [`frac(u(n)|n) = √((frac(0,0050|tan 45°))² + (frac(0,0050|tan 28°))²) = ${nbs(uA / nA, 4)}.`, `u(n) = n × ${nbs(uA / nA, 4)} = ${nbs(nA, 3)} × ${nbs(uA / nA, 4)} = ${nbs(uA, 3)}.`],
        pieges: [[uA / nA, 'C’est l’incertitude relative u(n)/n : il faut la multiplier par n.'], [M.uAngle(), 'C’est l’incertitude sur un angle, en degrés : on cherche u(n), sans unité.']],
        expl: `u(n) = n × √((frac(0,0050|tan 45°))² + (frac(0,0050|tan 28°))²) = ${nbs(nA, 3)} × ${nbs(uA / nA, 4)} = ${nbs(uA, 3)}. Résultat : n = ${nbs(nA, 2)} ± ${nbs(uA, 2)}.`, indice: 'Calculez d’abord u/tan i et u/tan r (avec u = 0,0050 rad), combinez-les en racine de somme de carrés, puis multipliez par n.' } },
    { id: 'angle', titre: 'Quelle incidence choisir ?',
      retenirTitre: 'À retenir : incertitude de lecture', retenir: <><SvgIncertitudeCarte/><ul style={ULS}>
        <li>Lecture à la demi-graduation : <strong>u = {avecIndices('frac(a|√3)')}</strong>, avec a la demi-graduation (type B).</li>
        <li>L’incertitude sur n se déduit de celles des angles par <strong>somme quadratique</strong> (angles en radians).</li></ul></>,
      texte: <>Déplacez la source et observez comment l’incertitude <strong>u(n)</strong> (en rouge) varie avec l’angle d’incidence, avec le même rapporteur. Faites varier i de 10° à 80°.</>,
      tache: { type: 'qcm', q: 'Pour avoir la plus petite incertitude sur n, il vaut mieux choisir…', options: ['une incidence faible, proche de 10°', 'une incidence de 45° exactement, quand i et r sont proches', 'une incidence assez grande, entre 60° et 80°', 'n’importe quelle incidence : u(n) ne dépend pas de i'], bonne: 2,
        expl: 'u(n)/n = √((frac(u|tan i))² + (frac(u|tan r))²) diminue quand les angles augmentent. On évite pourtant l’incidence rasante (lecture difficile, faisceau étalé) : un angle de 60° à 70° est un bon compromis.', indice: 'Notez u(n) pour 10°, 30°, 50° et 70° : dans quel ordre varie-t-elle ?' } },
    { id: 'pente', titre: 'Plusieurs mesures : la pente d’une droite',
      texte: <>On mesure plusieurs couples (i, r) et on trace <strong>sin i en fonction de sin r</strong> : la loi s’écrit <strong>sin i = n × sin r</strong>, donc les points s’alignent sur une droite passant par l’origine, de <strong>pente n</strong>. Deux points de la droite tracée : <strong>(sin r ; sin i) = (0,20 ; 0,30)</strong> et <strong>(0,60 ; 0,89)</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la pente de la droite, donc l’indice n ? (3 chiffres significatifs)', unite: '', vrai: (0.89 - 0.30) / (0.60 - 0.20), tol: 0.03, affiche: v => nbs(v, 3), cs: 3, carnet: false,
        calcul: () => ['pente = frac(Δ(sin i)|Δ(sin r)) = frac(0,89 − 0,30|0,60 − 0,20).', `pente = frac(0,59|0,40) = ${nbs(0.59 / 0.4, 3)}.`],
        pieges: [[0.4 / 0.59, 'Vous avez inversé la pente : sin i est en ordonnée, sin r en abscisse.'], [0.89 / 0.6, 'Vous avez divisé les coordonnées d’un seul point : la pente se calcule avec deux points (ou par la droite passant par l’origine).']],
        expl: `pente = frac(0,89 − 0,30|0,60 − 0,20) = ${nbs(0.59 / 0.4, 3)}. Le tracé de plusieurs points moyenne les erreurs aléatoires de lecture.`, indice: 'pente = frac(variation de sin i|variation de sin r) entre les deux points.' } },
    { id: 'limite', titre: 'Deuxième méthode : l’angle limite',
      texte: <>Retournons le montage : le laser est dans le milieu et arrive en O sur la face plane, vers l’air. On augmente i jusqu’à la <strong>disparition du rayon réfracté</strong> : à l’angle limite, le rayon réfracté longe la surface (r = 90°) et <strong>n sin i<sub>lim</sub> = 1 × sin 90°</strong>, donc <strong>n = {avecIndices('frac(1|sin i_lim)')}</strong>. On lit <strong>i<sub>lim</sub> = 41°</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’indice n du milieu ? (3 chiffres significatifs)', unite: '', vrai: nB, tol: 0.01, affiche: v => nbs(v, 3), cs: 3, carnet: false,
        calcul: () => ['n = frac(1|sin i lim).', `n = frac(1|sin 41°) = frac(1|0,6561) = ${nbs(nB, 3)}.`],
        pieges: [[Math.sin(41 * Math.PI / 180), 'Vous avez donné sin i lim : l’indice est son inverse.'], [1 / Math.cos(41 * Math.PI / 180), 'Vous avez utilisé le cosinus : la relation fait intervenir sin i lim.']],
        expl: `n = frac(1|sin 41°) = ${nbs(nB, 3)}.`, indice: 'n = frac(1|sin i lim), calculatrice en degrés.' } },
    { id: 'ulim', titre: 'Incertitude par l’angle limite',
      retenirTitre: 'À retenir : indice par l’angle limite', retenir: <><SvgIndiceLimiteMesureCarte/><ul style={ULS}>
        <li>À l’angle limite, le rayon réfracté longe la surface : <strong>{avecIndices('n = frac(1|sin i_lim)')}</strong>.</li>
        <li>Un seul angle à lire : l’incertitude relative est <strong>{avecIndices('frac(u(i_lim)|tan i_lim)')}</strong> (en radians).</li></ul></>,
      texte: <>Un seul angle est lu : <strong>{avecIndices('frac(u(n)|n)')} = {avecIndices('frac(u(i_lim)|tan i_lim)')}</strong>, avec u(i<sub>lim</sub>) = 0,29° = 0,0050 rad. Avec <strong>n = {nbs(nB, 3)}</strong> et <strong>i<sub>lim</sub> = 41°</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’incertitude-type u(n) ? (2 chiffres significatifs)', unite: '', vrai: uB, tol: 0.08, affiche: v => nbs(v, 4), cs: 2, carnet: false,
        calcul: () => [`frac(u(n)|n) = frac(0,0050|tan 41°) = frac(0,0050|0,8693) = ${nbs(uB / nB, 4)}.`, `u(n) = ${nbs(nB, 3)} × ${nbs(uB / nB, 4)} = ${nbs(uB, 4)}.`],
        pieges: [[uB / nB, 'C’est l’incertitude relative u(n)/n : il faut la multiplier par n.'], [M.uAngle(), 'C’est l’incertitude sur l’angle (en degrés) : on cherche u(n), sans unité.']],
        expl: `u(n) = n × frac(0,0050|tan 41°) = ${nbs(uB, 4)}. Résultat : n = ${nbs(nB, 3)} ± ${sg2(uB)}.`, indice: 'u(n) = n × frac(u|tan i lim), avec u en radians (0,0050 rad).' } },
    { id: 'z', titre: 'Comparer les deux méthodes',
      texte: <>Sur le même hémicylindre : par réfraction, <strong>n₁ = 1,506 ± 0,016</strong> ; par l’angle limite, <strong>n₂ = 1,524 ± 0,0088</strong> (incertitudes-types). Pour décider si ces résultats sont compatibles, on compare leur écart à leurs incertitudes : <strong>z = {avecIndices('frac(∣n₁ − n₂∣|√(u₁² + u₂²))')}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la valeur du score z ? (2 chiffres significatifs)', unite: '', vrai: zA, tol: 0.05, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['z = frac(∣1,506 − 1,524∣|√(0,016² + 0,0088²)).', `z = frac(0,018|${nbs(Math.hypot(0.016, 0.0088), 4)}) = ${nbs(zA, 2)}.`],
        pieges: [[0.018, 'C’est l’écart seul : il faut le diviser par √(u₁² + u₂²).'], [0.018 / (0.016 + 0.0088), 'Vous avez additionné les incertitudes : on additionne leurs carrés, puis on prend la racine.']],
        expl: `z = frac(0,018|${nbs(Math.hypot(0.016, 0.0088), 4)}) = ${nbs(zA, 2)}.`, indice: 'Calculez l’écart |n₁ − n₂|, puis √(u₁² + u₂²), puis le quotient.' } },
    { id: 'interp', titre: 'Compatibles ou non ?',
      retenirTitre: 'À retenir : compatibilité de deux résultats', retenir: <><SvgCompatibiliteCarte/><ul style={ULS}>
        <li>Deux résultats sont <strong>compatibles</strong> si <strong>z ≤ 2</strong> (convention, niveau de confiance voisin de 95 %).</li>
        <li>Ce critère suppose des incertitudes-types correctes et un résultat de loi à peu près normale.</li></ul></>,
      texte: <>Convention : deux résultats sont <strong>compatibles</strong> si <strong>z ≤ 2</strong>. Elle suppose des incertitudes-types bien évaluées et des erreurs de loi à peu près normale (niveau de confiance voisin de 95 %). Vous avez trouvé z = {nbs(zA, 2)}.</>,
      tache: { type: 'qcm', q: 'Que peut-on conclure ?', options: ['les résultats sont compatibles : l’écart s’explique par les incertitudes', 'les résultats sont différents, car n₁ n’est pas égal à n₂', 'il faut recommencer, car deux méthodes doivent donner exactement la même valeur', 'seule la méthode de l’angle limite est valable, car elle a la plus petite incertitude'], bonne: 0,
        expl: 'z ≤ 2 : l’écart entre n₁ et n₂ reste de l’ordre des incertitudes, les deux résultats sont compatibles avec un même indice. Deux mesures ne donnent jamais exactement la même valeur.', indice: 'Comparez z à la valeur seuil 2 donnée par la convention.' } },
    { id: 'sys', titre: 'Une erreur qui ne se moyenne pas',
      texte: <>Si le rapporteur est mal placé, toutes les lectures de l’incidence sont décalées du même angle : c’est une <strong>erreur systématique</strong>. Réglez le <strong>décalage</strong> et observez n₁ (réfraction), n₂ (angle limite) et z : les deux méthodes ne sont plus d’accord.</>,
      tache: { type: 'qcm', q: 'Avec ce décalage, répéter la mesure dix fois et faire la moyenne…', options: ['ne corrige pas le décalage, qui reste le même', 'corrige le décalage, car les erreurs se compensent', 'augmente le décalage, car les erreurs s’additionnent', 'supprime aussi l’incertitude de type B de chaque lecture'], bonne: 0,
        expl: 'La moyenne réduit les erreurs aléatoires (type A), pas une erreur systématique : le décalage est le même à chaque mesure. Il se détecte en comparant deux méthodes (z grand) ou en étalonnant avec un milieu connu.', indice: 'Le décalage est-il le même à chaque lecture, ou tantôt dans un sens, tantôt dans l’autre ?' } },
    { id: 'disp', titre: 'Un indice dépend de la couleur',
      texte: <>L’indice d’un milieu transparent dépend un peu de la <strong>longueur d’onde</strong> λ (dispersion) : ici <strong>n(λ) = A + {avecIndices('frac(B|λ²)')}</strong>. Les valeurs tabulées sont données pour la raie D du sodium (589 nm). Changez le laser : l’écart entre deux couleurs (de l’ordre de 0,005 à 0,01) reste plus petit que u(n) ≈ 0,016 avec ce rapporteur.</>,
      tache: { type: 'qcm', q: 'Avec un laser vert (532 nm) à la place d’un laser rouge (650 nm), l’indice réel du milieu est…', options: ['plus petit, car la lumière verte est moins énergétique', 'identique, car l’indice ne dépend que du milieu', 'plus grand, car n diminue quand λ augmente', 'plus grand seulement au-delà de l’angle limite'], bonne: 2,
        expl: 'Dans un milieu transparent, n(λ) = A + frac(B|λ²) diminue quand λ augmente : 532 nm donne un indice plus grand que 650 nm. On précise donc la longueur d’onde utilisée avec l’indice mesuré.', indice: 'Comparez n à 450, 532 et 650 nm dans les indicateurs : dans quel ordre varient-ils ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez mesurer un indice par réfraction ou par l’angle limite, lui associer une incertitude de type B, la propager, et décider si deux résultats sont compatibles avec le score z. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'mesure') setDefi({ genre: 'mesure', d: M.tirageDefiMesure(), i: 20, reps: { n: '', u: '' }, verifie: false, corr: false });
    else setDefi({ genre: 'compat', d: M.tirageDefiCompat(), rep: null, verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierM = () => {
    const nS = lireNombre(defi.reps.n), uS = lireNombre(defi.reps.u);
    const r = M.diagDefiMesure(defi.d, defi.i, nS, uS, (x, v, tol) => accepte(x, defi.reps.n, v, tol), (x, v, tol) => accepte(x, defi.reps.u, v, tol));
    setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterM(r.ok);
  };
  const verifierC = () => { if (!defi.rep) return; const r = M.diagDefiCompat(defi.d, defi.rep); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterC(r.ok); };
  const boutons = (verifier, genre, off = false) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} disabled={off} style={{ ...styleBouton(true, '#15803d'), opacity: off ? 0.5 : 1 }}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const champ = (cle, aria, bon) => (
    <input value={defi.reps[cle]} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('ind-verif')?.click()}
      onChange={e => setDefi(d => ({ ...d, reps: { ...d.reps, [cle]: e.target.value }, verifie: false, corr: false }))}
      style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (bon ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/>);
  const voletDefi = defi && (() => {
    if (defi.genre === 'mesure') {
      const m = M.mesureRefraction(defi.d.nVrai, defi.i), pasOk = m.u > M.U_MAX;
      const bonN = defi.verifie && defi.r.etape !== 'n' && defi.r.etape !== 'angle', bonU = defi.verifie && defi.ok;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : mesurer l’indice d’un milieu inconnu</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Un hémicylindre d’<strong>indice inconnu</strong> est posé sur un rapporteur gradué au degré. Choisissez l’<strong>incidence</strong> (poignée ou curseur) pour que l’incertitude sur n soit <strong>inférieure à {nbs(M.U_MAX, 2)}</strong>, lisez i et r, puis calculez <strong>n</strong> et son <strong>incertitude-type u(n)</strong> (lecture à la demi-graduation, loi rectangulaire).</div>
        <ScenesDefi key={defi.d.cle} n={defi.d.nVrai} i={defi.i} setI={x => modifie({ i: x })}/>
        <div style={{ ...lbl, margin: '8px 0 4px' }}>Angles lus : <strong>i = {nbs(m.iLu, 0)}{NB}°</strong> ; <strong>r = {nbs(m.rLu, 0)}{NB}°</strong>.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14 }}>
          <label>n = {champ('n', 'Indice n', bonN)}</label><label>u(n) = {champ('u', 'Incertitude u(n)', bonU)}</label>
        </div>
        <IndiceDefi cache={false}>n = {avecIndices('frac(sin i|sin r)')} ; u(n) = n × √(({avecIndices('frac(u|tan i)')})² + ({avecIndices('frac(u|tan r)')})²) avec u = 0,29° converti en radians.</IndiceDefi>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          <button id="ind-verif" onClick={verifierM} style={styleBouton(true, '#15803d')}>Vérifier</button>
          <button onClick={() => nouveauDefi('mesure')} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
          {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
        </div>
        {retour(defi.ok, `✓ Correct : n = ${nbs(m.n, 3)} ± ${sg2(m.u)}.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`n = frac(sin ${nbs(m.iLu, 0)}°|sin ${nbs(m.rLu, 0)}°) = `}<strong>{nbs(m.n, 3)}</strong> ; <strong>u(n) = {sg2(m.u)}</strong>. {pasOk ? `Cette incidence est trop faible : u(n) dépasse ${nbs(M.U_MAX, 2)}.` : ''}</div>}
      </div>);
    }
    const { m1, m2, i } = defi.d, n1 = Math.round(m1.n * 1000) / 1000, n2 = Math.round(m2.n * 1000) / 1000, u1 = Number(m1.u.toPrecision(2)), u2 = Number(m2.u.toPrecision(2)), zAff = M.zScore(n1, u1, n2, u2);
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : deux méthodes, compatibles ou non ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On a mesuré l’indice d’un même hémicylindre par <strong>deux méthodes</strong> (incertitudes-types). Calculez le <strong>score z</strong> = |n₁ − n₂| / √(u₁² + u₂²), puis dites si les résultats sont compatibles (<strong>z ≤ 2</strong>).</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <div style={{ ...styleBoite, flex: '1 1 180px', padding: '8px 12px' }}><div style={{ fontSize: 13, color: KIT.txt2 }}>Réfraction (i = {i}{NB}°)</div><div style={{ fontSize: 17, fontWeight: 800, color: '#0f172a' }}>n₁ = {nbs(n1, 3)} ± {sg2(u1)}</div></div>
        <div style={{ ...styleBoite, flex: '1 1 180px', padding: '8px 12px' }}><div style={{ fontSize: 13, color: KIT.txt2 }}>Angle limite</div><div style={{ fontSize: 17, fontWeight: 800, color: '#0369a1' }}>n₂ = {nbs(n2, 3)} ± {sg2(u2)}</div></div>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[['oui', 'Compatibles (z ≤ 2)'], ['non', 'Non compatibles (z > 2)']].map(([k, l]) => <button key={k} onClick={() => modifie({ rep: k })} aria-pressed={defi.rep === k} style={stylePetitBouton(defi.rep === k, ROUGE)}>{l}</button>)}
      </div>
      <IndiceDefi cache={false}>z = {avecIndices('frac(∣n₁ − n₂∣|√(u₁² + u₂²))')} : calculez l’écart, puis la racine de la somme des carrés des incertitudes.</IndiceDefi>
      {boutons(verifierC, 'compat', !defi.rep)}
      {retour(defi.ok, `✓ Correct : z = ${nbs(zAff, 2)}, ${zAff <= 2 ? 'les résultats sont compatibles' : 'les résultats ne sont pas compatibles'}.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`z = frac(∣${nbs(n1, 3)} − ${nbs(n2, 3)}∣|√(${sg2(u1)}² + ${sg2(u2)}²)) = `}<strong>{nbs(zAff, 2)}</strong>. {zAff <= 2 ? 'z ≤ 2 : compatibles.' : 'z > 2 : écart significatif, à chercher du côté d’une erreur systématique.'}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Optique géométrique</strong> : rayons rectilignes, face plane parfaite, centre O bien repéré ; le rayon qui passe par O sort de la face courbe sans déviation (il est radial). L’indice de l’air est pris égal à 1,00.</li>
      <li><strong>Lecture au rapporteur (type B)</strong> : un angle est lu à une demi-graduation près (a = 0,5° pour un rapporteur au degré), avec une loi <strong>rectangulaire</strong> : u = a / √3 ≈ 0,29°. Dans la simulation, l’angle lu est l’angle exact arrondi au degré ; l’incidence est réglée sans erreur (seule la lecture de r ou de i lim est incertaine).</li>
      <li><strong>Propagation</strong> : les lectures de i et de r sont supposées indépendantes ; la somme quadratique est valable pour de petites incertitudes relatives (de l’ordre de 1 %), sinon il faut une méthode plus complète.</li>
      <li><strong>Angle limite</strong> : l’instant où le rayon réfracté « disparaît » est repéré à l’œil ; supposer qu’il est lu à ± 0,5° est une hypothèse forte, sans doute optimiste pour un rayon rasant qui s’affaiblit progressivement.</li>
      <li><strong>Score z</strong> : compatibles si z ≤ 2, ce qui suppose des incertitudes-types bien évaluées et une loi à peu près normale pour la différence de deux résultats (niveau de confiance voisin de 95 %) ; c’est une convention, pas une preuve.</li>
      <li><strong>Erreurs systématiques</strong> : le décalage de lecture de l’incidence est un biais constant, ignoré par la propagation de type B ; il se détecte en comparant deux méthodes.</li>
      <li><strong>Indice et couleur</strong> : indices usuels pour la raie D du sodium (589 nm) ; dispersion modélisée par n(λ) = A + {avecIndices('frac(B|λ²)')} avec A = 1,5030 et B = 4200 nm² (verre type crown), valeurs choisies pour la simulation.</li>
      <li><strong>Défis</strong> : on accepte n à 1,2 % près et u(n) à 10 % près (ou correctement arrondis) ; u(n) doit être inférieure à 0,02 ; deux résultats sont dits compatibles si z ≤ 2.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Par réfraction, comparez u₁ pour i = 15° et i = 70° : de combien est-elle divisée ?</li>
        <li>Passez au diamant : l’angle limite devient petit. L’incertitude u₂ est-elle plus grande ou plus petite que pour le verre ?</li>
        <li>Réglez un décalage de +2° : que deviennent n₁, n₂ et z ? Pourquoi les deux méthodes réagissent-elles en sens contraires ?</li>
        <li>Pour quel décalage minimal les deux résultats cessent-ils d’être compatibles (z &gt; 2) ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Réfraction (air vers milieu) : {avecIndices('n = frac(sin i|sin r)')} ; angle limite : {avecIndices('n = frac(1|sin i_lim)')}.</li>
        <li>Lecture à la demi-graduation : u = a / √3 (type B) ; elle se propage en somme quadratique, avec les angles en radians.</li>
        <li>Deux résultats sont compatibles si z = |n₁ − n₂| / √(u₁² + u₂²) ≤ 2 ; une erreur systématique ne se corrige pas par la moyenne.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ind-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ind-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .ind-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .ind-in { animation: ind-fondu 0.35s ease-out; } @keyframes ind-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Mesurer un indice : réfraction, angle limite et incertitude</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment mesurer l’indice d’un milieu transparent avec un rapporteur, et avec quelle incertitude ?</div>
      {!enExplore && <div className={`ind-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'mesure' ? suiviM : suiviC}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['mesure', 'Mesurer un milieu inconnu'], ['compat', 'Compatibles ou non ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="ind-in" key="scene"><PanneauInd key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauInd cfg={{ mode: 'refraction', i: 50 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
