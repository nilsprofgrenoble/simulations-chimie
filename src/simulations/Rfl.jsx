import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./rflModele";
import { SceneRfl } from "./RflScene";
import { SvgSnellCarte, SvgRefractionLimiteCarte, SvgReflexionTotaleCarte, SvgIndiceLimiteCarte } from "./RflSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 334 — « Réflexion totale et angle limite » (terminale STL, SPCL, Ondes, séquence 7 : des ondes pour mesurer).
//  Une idée : à la traversée d’une surface, un rayon est réfléchi (i′ = i) et réfracté (n sin i = n′ sin r) ; vers un milieu plus réfringent le rayon réfracté existe toujours (réfraction limite) ;
//  vers un milieu moins réfringent, au-delà de l’angle limite i lim = arcsin(n′/n), il n’y a plus de rayon réfracté : réflexion totale.
//  Capacités visées (jamais affichées à l’élève) : citer et exploiter les lois de Snell-Descartes ; établir et exploiter la relation entre l’angle de réfraction limite et les indices ; établir et exploiter les conditions de réflexion totale.
//  Modèle : rflModele.js (réutilise optiqueModele.js de la sim 64, sans le modifier).
// ====================================================
const ROUGE = '#be123c';
const SIM_ID = 334, CLE_GUIDE = 'rfl-guide-v1';
declarerDefis(SIM_ID, [['limite', 'Régler l’incidence à l’angle limite'], ['indice', 'Régler l’indice du second milieu pour juste obtenir la réflexion totale']]);
const IDS = ['faisceau', 'reflexion', 'snell', 'rapproche', 'rlim', 'eloigne', 'ilim', 'condition', 'impossible', 'compare', 'bilan', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = '\u00a0';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DANS = { air: 'dans l’air', eau: 'dans l’eau', glycerol: 'dans le glycérol', verre: 'dans le verre', flint: 'dans le verre flint', diamant: 'dans le diamant' };
const DU = { air: 'de l’air', eau: 'de l’eau', glycerol: 'du glycérol', verre: 'du verre', flint: 'du verre flint', diamant: 'du diamant' };
const PAIRES_CONDITION = [['eau', 'air'], ['air', 'eau'], ['verre', 'air'], ['glycerol', 'eau']];
const DEF = {
  faisceau: { m1: 'air', m2: 'verre', i: 50, drag: true, chips: ['i', 'ir'], marques: false },
  reflexion: { m1: 'air', m2: 'eau', i: 35, chips: [], marques: false },
  snell: { m1: 'air', m2: 'eau', i: 50, chips: [], marques: false },
  rapproche: { m1: 'air', m2: 'verre', i: 30, drag: true, chips: ['i', 'r'], marques: false },
  rlim: { m1: 'air', m2: 'glycerol', i: 89, chips: [], marques: false },
  eloigne: { m1: 'eau', m2: 'air', i: 25, drag: true, chips: ['i', 'r'], marques: false },
  ilim: { m1: 'flint', m2: 'air', i: 25, chips: [], marques: false },
  condition: { m1: 'eau', m2: 'air', i: 30, drag: true, paires: PAIRES_CONDITION, chips: ['i', 'r'], marques: true },
  impossible: { m1: 'eau', m2: 'air', i: 55, rayons: 'incident', chips: [], marques: false },
  compare: { m1: 'eau', m2: 'air', i: 30, drag: true, hauts: ['eau', 'verre', 'flint', 'diamant'], chips: ['i', 'r', 'lim'], marques: true },
  bilan: { m1: 'glycerol', m2: 'eau', i: 30, chips: [], marques: false },
  fin: { m1: 'verre', m2: 'air', i: 30, drag: true, hauts: ['eau', 'verre', 'flint', 'diamant'], chips: ['i', 'r', 'lim'], marques: true },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}
const texteStatut = (m1, m2, o, i) => {
  if (m1.n === m2.n) return 'Les deux milieux ont le même indice : le rayon traverse la surface sans changer de direction.';
  if (m1.n < m2.n) return `Vers un milieu plus réfringent (n < n′) : le rayon se rapproche de la normale, r < i. Un rayon réfracté existe toujours, avec r au plus égal à r lim = ${nbs(o.rlim, 1)}°.`;
  if (o.total) return `i = ${nbs(i, 1)}° dépasse l’angle limite i lim = ${nbs(o.ilim, 1)}° : il n’y a plus de rayon réfracté, toute la lumière est réfléchie. C’est la réflexion totale.`;
  return `Vers un milieu moins réfringent (n > n′) : le rayon s’éloigne de la normale, r > i. Au-delà de i lim = ${nbs(o.ilim, 1)}°, il y aurait réflexion totale.`;
};

function PanneauRfl({ cfg, complet = false }) {
  const [i, setI] = useState(cfg.i ?? 40), [id1, setId1] = useState(cfg.m1 ?? 'air'), [id2, setId2] = useState(cfg.m2 ?? 'verre');
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const drag = complet || cfg.drag, chips = complet ? ['i', 'ir', 'r', 'lim'] : (cfg.chips || []);
  const m1 = M.milieu(id1), m2 = M.milieu(id2), o = M.rayons(m1.n, m2.n, i);
  const items = [];
  if (chips.includes('i')) items.push(['Angle d’incidence i', `${nbs(i, 1)}${NB}°`, '#0f172a']);
  if (chips.includes('ir')) items.push(['Angle de réflexion i′', `${nbs(i, 1)}${NB}°`, '#0f172a']);
  if (chips.includes('r')) items.push(['Angle de réfraction r', o.r == null ? 'aucun rayon' : `${nbs(o.r, 1)}${NB}°`, o.r == null ? ROUGE : '#0369a1']);
  if (chips.includes('lim')) items.push(m1.n > m2.n ? ['Angle limite i lim', `${nbs(o.ilim, 1)}${NB}°`, ROUGE] : m1.n < m2.n ? ['Réfraction limite r lim', `${nbs(o.rlim, 1)}${NB}°`, '#475569'] : ['Angle limite', 'aucun', '#475569']);
  const aria = `Un faisceau laser arrive sous l’angle d’incidence ${nbs(i, 1)} degrés sur la surface entre ${m1.nom} d’indice ${nbs(m1.n, 2)} et ${m2.nom} d’indice ${nbs(m2.n, 2)}. ${cfg.rayons === 'incident' ? 'Les rayons réfléchi et réfracté sont masqués.' : o.total ? 'Il n’y a pas de rayon réfracté : toute la lumière est réfléchie.' : `Le rayon réfracté fait ${nbs(o.r, 1)} degrés avec la normale.`}`;
  const changerPaire = k => { const [a, b] = PAIRES_CONDITION[k]; setId1(a); setId2(b); };
  const kPaire = PAIRES_CONDITION.findIndex(([a, b]) => a === id1 && b === id2);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneRfl n1={m1.n} n2={m2.n} nom1={m1.nom} nom2={m2.nom} i={i} t={lec.t} etroit={etroit} onDrag={drag ? setI : null} rayonsAffiches={cfg.rayons || 'tous'} marques={complet ? true : cfg.marques !== false} aria={aria}/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      {complet && <div style={{ marginTop: 10 }}><Seg label="Milieu 1 : d’où vient la lumière" valeur={id1} onChange={setId1} options={M.MILIEUX.map(m => [m.id, `${m.nom} ${nbs(m.n, 2)}`])}/></div>}
      {complet && <div style={{ marginTop: 10 }}><Seg label="Milieu 2 : où elle arrive" valeur={id2} onChange={setId2} options={M.MILIEUX.map(m => [m.id, `${m.nom} ${nbs(m.n, 2)}`])}/></div>}
      {!complet && cfg.paires && <div style={{ marginTop: 10 }}><Seg label="Interface étudiée (milieu 1 → milieu 2)" valeur={kPaire} onChange={changerPaire} options={PAIRES_CONDITION.map(([a, b], k) => [k, `${M.milieu(a).nom} → ${M.milieu(b).nom}`])}/></div>}
      {!complet && cfg.hauts && <div style={{ marginTop: 10 }}><Seg label="Milieu d’où vient la lumière (la lumière sort dans l’air)" valeur={id1} onChange={setId1} options={cfg.hauts.map(h => [h, `${M.milieu(h).nom} ${nbs(M.milieu(h).n, 2)}`])}/></div>}
      {drag && <div style={{ marginTop: 10, maxWidth: 520 }}><Curseur id="rfl-i" label="Angle d’incidence i" min={0} max={89} step={0.5} val={i} onChange={setI} fmt={x => `${nbs(x, 1)}°`}/></div>}
      {items.length > 0 && <Chips items={items}/>}
      {complet && <div role="status" aria-live="polite" style={{ maxWidth: 920, margin: '8px auto 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{texteStatut(m1, m2, o, i)}</div>}
    </div>);
}

// ---------- défis ----------
function DefiLimite({ d, i, setI }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneRfl n1={d.m1.n} n2={d.m2.n} nom1={d.m1.nom} nom2={d.m2.nom} i={i} t={lec.t} etroit={etroit} onDrag={setI} marques={false} cacheRefracte aria={`Un faisceau laser dans ${d.m1.nom} arrive sous l’incidence ${nbs(i, 1)} degrés sur la surface avec ${d.m2.nom}. Le rayon réfracté est masqué.`}/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="rfl-id" label="Angle d’incidence i" min={0} max={89} step={0.5} val={i} onChange={setI} fmt={x => `${nbs(x, 1)}°`}/></div>
    </div>);
}
function DefiIndice({ d, n2, setN2 }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneRfl n1={d.n1} n2={n2} nom1="bloc transparent" nom2="milieu réglable" i={d.i} t={lec.t} etroit={etroit} marques={false} cacheRefracte aria={`Un faisceau laser dans un bloc d’indice ${nbs(d.n1, 2)} arrive sous l’incidence ${d.i} degrés sur un milieu d’indice réglable, ici ${nbs(n2, 2)}. Le rayon réfracté est masqué.`}/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="rfl-n2" label="Indice n′ du milieu 2" min={1} max={2} step={0.01} val={n2} onChange={setN2} fmt={x => nbs(x, 2)}/></div>
    </div>);
}

export function SimulationRfl() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviL, noterL] = useCompteurDefi(), [suiviI, noterI] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('limite');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'faisceau', titre: 'Un faisceau arrive sur une surface',
      texte: <>Un faisceau laser arrive sur la surface plane qui sépare deux milieux transparents, ici de l’air et du verre. <strong>Déplacez la source</strong> (poignée jaune ou curseur) et observez les rayons qui partent du <strong>point d’incidence I</strong>. Les angles se mesurent par rapport à la <strong>normale</strong>, perpendiculaire à la surface en I.</>,
      tache: { type: 'qcm', q: 'Que constatez-vous pour le rayon réfléchi quand vous déplacez la source ?', options: ['il part de l’autre côté de la normale avec le même angle : i′ = i', 'il part dans le prolongement du rayon incident, au-delà de la surface', 'son angle avec la normale vaut toujours 90° moins l’angle d’incidence', 'il se rapproche de la normale quand l’angle d’incidence augmente'], bonne: 0,
        expl: 'Le rayon réfléchi reste dans le milieu 1, dans le plan d’incidence : l’angle de réflexion i′ est égal à l’angle d’incidence i.', indice: 'Comparez les deux indicateurs i et i′ pour plusieurs positions de la source.' } },
    { id: 'reflexion', titre: 'Le rayon réfléchi',
      texte: <>La loi de la réflexion s’écrit <strong>i′ = i</strong>. Un faisceau arrive sur une surface avec un angle d’incidence <strong>i = 35°</strong> par rapport à la normale.</>,
      tache: { type: 'num', q: 'Quel angle forment entre eux le rayon incident et le rayon réfléchi, en degrés ?', unite: '°', vrai: 70, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['Le rayon incident fait i = 35° avec la normale d’un côté, le rayon réfléchi i′ = 35° de l’autre.', 'Entre eux : i + i′ = 35° + 35° = 70°.'],
        pieges: [[35, 'C’est l’angle de chaque rayon avec la normale : on demande l’angle entre les deux rayons, de part et d’autre de la normale.'], [55, 'Vous avez calculé l’angle entre le rayon incident et la surface (90° − 35°) : on demande l’angle entre les deux rayons.']],
        expl: 'i + i′ = 35° + 35° = 70° : les deux rayons sont de part et d’autre de la normale.', indice: 'L’angle de réflexion i′ est égal à i ; les deux rayons sont de part et d’autre de la normale.' } },
    { id: 'snell', titre: 'La loi de la réfraction',
      texte: <>La <strong>loi de Snell-Descartes</strong> relie l’angle d’incidence i et l’angle de réfraction r : <strong>n sin i = n′ sin r</strong>, avec n l’indice du milieu 1 et n′ celui du milieu 2. Un rayon passe de l’air (<strong>n = 1,00</strong>) dans l’eau (<strong>n′ = 1,33</strong>) avec <strong>i = 50°</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’angle de réfraction r, en degrés ?', unite: '°', vrai: Math.asin(Math.sin(50 * Math.PI / 180) / 1.33) * 180 / Math.PI, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['sin r = frac(n sin i|n′).', 'sin r = frac(1,00 × sin 50°|1,33) = 0,576 ; r = arcsin(0,576) = 35,2°.'],
        pieges: [[0.576, 'Vous avez donné sin r : il faut en déduire l’angle r avec la touche arcsin (mode degrés).'], [50 / 1.33, 'Vous avez divisé l’angle par l’indice : la loi relie les sinus des angles, pas les angles.']],
        expl: 'sin r = frac(1,00 × sin 50°|1,33) = 0,576, donc r = arcsin(0,576) = 35,2°.', indice: 'sin r = frac(n sin i|n′) ; ensuite, arcsin dans la calculatrice réglée en degrés.' } },
    { id: 'rapproche', titre: 'Se rapprocher ou s’éloigner ?',
      retenirTitre: 'À retenir : lois de Snell-Descartes', retenir: <><SvgSnellCarte/><ul style={ULS}>
        <li>Rayons incident, réfléchi, réfracté et normale sont dans un <strong>même plan</strong>.</li>
        <li>Les angles se mesurent à partir de la <strong>normale</strong>, jamais de la surface.</li></ul></>,
      texte: <>La lumière passe de l’<strong>air</strong> (n = 1,00) au <strong>verre</strong> (n′ = 1,52). Déplacez la source et comparez les angles i et r.</>,
      tache: { type: 'qcm', q: 'Quand la lumière passe de l’air au verre, le rayon réfracté…', options: ['s’éloigne de la normale, avec r supérieur à i', 'se rapproche de la normale, avec r inférieur à i', 'garde la direction du rayon incident, avec r égal à i', 'se rapproche ou s’éloigne de la normale selon la valeur de i'], bonne: 1,
        expl: 'n′ > n : sin r = frac(n sin i|n′) est plus petit que sin i, donc r < i : le rayon se rapproche de la normale.', indice: 'Regardez les deux indicateurs i et r en déplaçant la source : lequel est le plus petit ?' } },
    { id: 'rlim', titre: 'Incidence rasante : la réfraction limite',
      texte: <>Quand l’incidence devient rasante, <strong>i = 90°</strong>, l’angle de réfraction prend sa valeur maximale, la <strong>réfraction limite</strong> r<sub>lim</sub> : <strong>n sin 90° = n′ sin r<sub>lim</sub></strong>. Un rayon passe de l’air (<strong>n = 1,00</strong>) dans du glycérol (<strong>n′ = 1,47</strong>).</>,
      tache: { type: 'num', q: 'Quel est l’angle de réfraction limite r lim, en degrés ?', unite: '°', vrai: Math.asin(1 / 1.47) * 180 / Math.PI, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['sin r lim = frac(n × sin 90°|n′) = frac(n|n′).', 'sin r lim = frac(1,00|1,47) = 0,680 ; r lim = arcsin(0,680) = 42,9°.'],
        pieges: [[1 / 1.47, 'Vous avez donné sin r lim : il faut en déduire l’angle avec arcsin.'], [90 / 1.47, 'Vous avez divisé l’angle 90° par l’indice : la loi relie les sinus.']],
        expl: 'sin r lim = frac(1,00|1,47) = 0,680, donc r lim = arcsin(0,680) = 42,9°.', indice: 'sin 90° = 1 : sin r lim = frac(n|n′) ; puis arcsin en degrés.' } },
    { id: 'eloigne', titre: 'Vers un milieu moins réfringent',
      retenirTitre: 'À retenir : réfraction limite', retenir: <><SvgRefractionLimiteCarte/><ul style={ULS}>
        <li>Vers un milieu <strong>plus réfringent</strong> (n &lt; n′), un rayon réfracté existe <strong>toujours</strong>.</li>
        <li>L’angle de réfraction ne dépasse jamais r<sub>lim</sub>, atteint pour i = 90°.</li></ul></>,
      texte: <>Inversons le sens : la lumière passe maintenant de l’<strong>eau</strong> (n = 1,33) à l’<strong>air</strong> (n′ = 1,00). Déplacez la source à partir de 0° et suivez l’angle de réfraction r tant que le rayon réfracté existe.</>,
      tache: { type: 'qcm', q: 'Quand la lumière passe de l’eau dans l’air, tant que le rayon réfracté existe, il…', options: ['se rapproche de la normale, avec r inférieur à i', 'garde la direction du rayon incident, avec r égal à i', 's’éloigne de la normale, avec r supérieur à i', 'est parallèle à la surface, quelle que soit la valeur de i'], bonne: 2,
        expl: 'n > n′ : sin r = frac(n sin i|n′) est plus grand que sin i, donc r > i : le rayon s’éloigne de la normale.', indice: 'Comparez r et i dans les indicateurs, avant que le rayon réfracté ne disparaisse.' } },
    { id: 'ilim', titre: 'L’angle limite d’incidence',
      texte: <>Vers un milieu moins réfringent, r atteint 90° pour une incidence particulière, l’<strong>angle limite</strong> i<sub>lim</sub> : <strong>n sin i<sub>lim</sub> = n′ sin 90° = n′</strong>. Un rayon, dans du verre flint (<strong>n = 1,62</strong>), arrive sur la surface qui le sépare de l’air (<strong>n′ = 1,00</strong>).</>,
      tache: { type: 'num', q: 'Quel est l’angle limite d’incidence i lim, en degrés ?', unite: '°', vrai: Math.asin(1 / 1.62) * 180 / Math.PI, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['sin i lim = frac(n′|n).', 'sin i lim = frac(1,00|1,62) = 0,617 ; i lim = arcsin(0,617) = 38,1°.'],
        pieges: [[1 / 1.62, 'Vous avez donné sin i lim : il faut en déduire l’angle avec arcsin.'], [90 / 1.62, 'Vous avez divisé 90° par l’indice : la loi relie les sinus.']],
        expl: 'sin i lim = frac(1,00|1,62) = 0,617, donc i lim = arcsin(0,617) = 38,1°.', indice: 'sin i lim = frac(n′|n), avec n l’indice du milieu d’où vient la lumière (le plus grand).' } },
    { id: 'condition', titre: 'Réflexion totale : à quelles conditions ?',
      texte: <>Choisissez une interface, puis déplacez la source jusqu’à 89°. Observez dans quels cas le rayon réfracté <strong>disparaît</strong> : la bande rouge marque les incidences pour lesquelles toute la lumière est réfléchie.</>,
      tache: { type: 'qcm', q: 'À quelles conditions observe-t-on la réflexion totale ?', options: ['la lumière va vers un milieu plus réfringent et i dépasse 80°', 'la lumière va vers un milieu moins réfringent, quelle que soit la valeur de i', 'dès que l’angle d’incidence dépasse l’angle de réfraction', 'la lumière va vers un milieu moins réfringent et i dépasse i lim'], bonne: 3,
        expl: 'Il faut n > n′ (milieu moins réfringent) et i > i lim = arcsin(frac(n′|n)). Vers un milieu plus réfringent, un rayon réfracté existe toujours.', indice: 'Essayez les quatre interfaces : dans lesquelles la bande rouge apparaît-elle ? Que se passe-t-il en dessous de la bande ?' } },
    { id: 'impossible', titre: 'Réflexion totale ou réfraction ?',
      retenirTitre: 'À retenir : réflexion totale', retenir: <><SvgReflexionTotaleCarte/><ul style={ULS}>
        <li>Il faut <strong>n &gt; n′</strong> et <strong>i &gt; i<sub>lim</sub></strong> : alors il n’y a plus de rayon réfracté.</li>
        <li>Sinon, un rayon réfracté existe : la lumière est réfléchie en partie seulement.</li></ul></>,
      texte: <>Un rayon passe de l’<strong>eau</strong> (n = 1,33) à l’<strong>air</strong> (n′ = 1,00) avec <strong>i = 55°</strong> ; les rayons sont masqués, à vous de prévoir. En calculant sin r = {avecIndices('frac(n sin i|n′)')}, vous trouvez <strong>1,09</strong>.</>,
      tache: { type: 'qcm', q: 'Que signifie un sinus supérieur à 1 ?', options: ['le rayon réfracté existe, mais il est presque parallèle à la surface', 'la calculatrice doit être réglée en radians pour obtenir un angle', 'aucun angle r ne convient : pas de rayon réfracté, réflexion totale', 'le rayon réfracté existe avec r égal à 90°, rasant la surface'], bonne: 2,
        expl: 'Un sinus ne dépasse jamais 1 : aucun angle de réfraction n’existe. Ici i = 55° dépasse i lim = 48,8° : la lumière est totalement réfléchie.', indice: 'Aucun angle n’a un sinus supérieur à 1. Comparez aussi 55° à l’angle limite de l’eau vers l’air.' } },
    { id: 'compare', titre: 'Quel indice, quel angle limite ?',
      texte: <>La lumière sort maintenant dans l’<strong>air</strong>. Changez le milieu d’où elle vient et relevez l’angle limite (indicateur rouge) pour chacun.</>,
      tache: { type: 'qcm', q: 'Quand l’indice du milieu d’où vient la lumière augmente, l’angle limite…', options: ['augmente : la réflexion totale exige une incidence plus grande', 'diminue : la réflexion totale apparaît pour une incidence moindre', 'ne change pas, car le milieu extérieur reste toujours de l’air', 'devient égal à 90° pour tous les milieux très réfringents'], bonne: 1,
        expl: 'i lim = arcsin(frac(n′|n)) : quand n augmente, le rapport n′/n diminue, donc i lim diminue.', indice: 'Notez l’angle limite pour l’eau, le verre flint et le diamant : dans quel ordre varient-ils ?' } },
    { id: 'bilan', titre: 'Deux liquides',
      texte: <>La réflexion totale n’exige pas l’air. Un rayon, dans du <strong>glycérol</strong> (<strong>n = 1,47</strong>), arrive sur la surface qui le sépare de l’<strong>eau</strong> (<strong>n′ = 1,33</strong>).</>,
      tache: { type: 'num', q: 'Quel est l’angle limite d’incidence, en degrés ?', unite: '°', vrai: Math.asin(1.33 / 1.47) * 180 / Math.PI, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['sin i lim = frac(n′|n) = frac(1,33|1,47) = 0,905.', 'i lim = arcsin(0,905) = 64,8°.'],
        pieges: [[1.33 / 1.47, 'Vous avez donné sin i lim : il faut en déduire l’angle avec arcsin.'], [90 * 1.33 / 1.47, 'Vous avez appliqué le rapport des indices à 90° : la loi relie les sinus.']],
        expl: 'sin i lim = frac(1,33|1,47) = 0,905, donc i lim = arcsin(0,905) = 64,8°.', indice: 'sin i lim = frac(n′|n) avec n = 1,47 (milieu de départ) et n′ = 1,33.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : indice et angle limite', retenir: <><SvgIndiceLimiteCarte/><ul style={ULS}>
        <li>i<sub>lim</sub> = arcsin({avecIndices('frac(n′|n)')}) diminue quand l’indice n du milieu de départ augmente.</li>
        <li>La réflexion totale est exploitée dans les prismes, les fibres optiques et pour mesurer des indices.</li></ul></>,
      texte: <>Vous savez prévoir la direction d’un rayon réfléchi et réfracté, calculer l’angle de réfraction limite et l’angle limite, et dire quand la réflexion est totale. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  const nouveauDefi = type => {
    if (type === 'limite') setDefi({ genre: 'limite', d: M.tirageDefiLimite(), i: 20, verifie: false, corr: false });
    else setDefi({ genre: 'indice', d: M.tirageDefiIndice(), n2: 1.0, verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierL = () => { const r = M.diagDefiLimite(defi.d, defi.i); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterL(r.ok); };
  const verifierI = () => { const r = M.diagDefiIndice(defi.d, defi.n2); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterI(r.ok); };
  const boutons = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const voletDefi = defi && (() => {
    if (defi.genre === 'limite') {
      const { m1, m2, lim } = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler l’incidence à l’angle limite</div>
        <div style={{ ...lbl, marginBottom: 8 }}>La lumière se propage {DANS[m1.id]} (<strong>n = {nbs(m1.n, 2)}</strong>) et arrive sur la surface qui la sépare {DU[m2.id]} (<strong>n′ = {nbs(m2.n, 2)}</strong>). Le rayon réfracté est masqué. Calculez l’<strong>angle limite</strong>, <strong>réglez-le</strong> avec la poignée ou le curseur, puis cliquez sur « Vérifier ».</div>
        <DefiLimite key={defi.d.cle} d={defi.d} i={defi.i} setI={x => modifie({ i: x })}/>
        <IndiceDefi cache={false}>i lim = arcsin({avecIndices('frac(n′|n)')}), avec n l’indice du milieu d’où vient la lumière ; calculatrice en degrés.</IndiceDefi>
        {boutons(verifierL, 'limite')}
        {retour(defi.ok, `✓ Correct : l’angle limite est d’environ ${nbs(lim, 1)}° ; vous avez réglé ${nbs(defi.i, 1)}°.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`i lim = arcsin(frac(n′|n)) = arcsin(frac(${nbs(m2.n, 2)}|${nbs(m1.n, 2)})) = `}<strong>{nbs(lim, 1)}°</strong>. Votre réglage est {nbs(defi.i, 1)}°.</div>}
      </div>);
    }
    const { n1, i, n2 } = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler l’indice du second milieu</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un rayon, dans un bloc d’indice <strong>n = {nbs(n1, 2)}</strong>, arrive sur la surface sous l’incidence <strong>i = {i}°</strong>. On l’entoure d’un milieu d’indice n′ réglable. Trouvez la <strong>plus grande valeur de n′</strong> pour laquelle la lumière est encore totalement réfléchie, réglez-la avec le curseur, puis cliquez sur « Vérifier ».</div>
      <DefiIndice key={defi.d.cle} d={defi.d} n2={defi.n2} setN2={x => modifie({ n2: x })}/>
      <IndiceDefi cache={false}>À la limite, i est l’angle limite : n sin i = n′ × sin 90° = n′.</IndiceDefi>
      {boutons(verifierI, 'indice')}
      {retour(defi.ok, `✓ Correct : n′ max = n sin i ≈ ${nbs(n2, 2)} ; vous avez réglé ${nbs(defi.n2, 2)}.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`n′ max = n sin i = ${nbs(n1, 2)} × sin ${i}° = `}<strong>{nbs(n1 * Math.sin(i * Math.PI / 180), 2)}</strong>. Votre réglage est {nbs(defi.n2, 2)}.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Optique géométrique</strong> : la lumière est décrite par des rayons rectilignes dans un milieu homogène et isotrope ; la surface de séparation est plane et parfaitement lisse, et le premier milieu est assez grand pour que le rayon réfléchi ne rencontre aucune autre surface.</li>
      <li><strong>Indices</strong> : valeurs usuelles arrondies pour une lumière monochromatique visible (autour de 589 nm ; air : 1,00 ; eau : 1,33 ; glycérol : 1,47 ; verre : 1,52 ; verre flint : 1,62 ; diamant : 2,42) ; l’indice dépend un peu de la longueur d’onde (dispersion), ce qui n’est pas traité ici. Les milieux sont transparents et sans absorption.</li>
      <li><strong>Réflexion toujours présente</strong> : à la surface, une faible partie de la lumière est toujours réfléchie, même quand il y a un rayon réfracté. L’opacité des rayons affichés suit les coefficients de Fresnel en lumière non polarisée : elle est indicative et hors programme.</li>
      <li><strong>Réflexion totale</strong> : dans ce modèle, toute l’énergie est réfléchie au-delà de l’angle limite. En réalité, une onde très faible (évanescente) pénètre sur une fraction de longueur d’onde ; elle n’est pas traitée.</li>
      <li><strong>Animation</strong> : les points lumineux avancent à la célérité {avecIndices('frac(c|n)')} : plus lentement et plus serrés dans un milieu d’indice plus grand, avec la même fréquence de passage.</li>
      <li><strong>Calculs</strong> : angles en degrés (calculatrice en mode degrés) ; tolérances des défis : 3° ou 8 % pour l’angle, 0,05 pour l’indice.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Passez de l’air à l’eau, puis réglez i à 89° : le rayon réfracté existe-t-il ? Que vaut alors r ?</li>
        <li>Passez de l’eau à l’air : à partir de quel angle le rayon réfracté disparaît-il ? Comment évolue le rayon réfléchi près de cet angle ?</li>
        <li>Choisissez le diamant puis l’air, et comparez l’angle limite à celui de l’eau.</li>
        <li>Quelle est la vitesse des points lumineux dans le diamant, comparée à l’air ? Et leur fréquence de passage ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Réflexion : i′ = i. Réfraction : n sin i = n′ sin r, angles mesurés depuis la normale.</li>
        <li>Vers un milieu plus réfringent (n &lt; n′) : r &lt; i, un rayon réfracté existe toujours, avec r ≤ r lim = arcsin({avecIndices('frac(n|n′)')}).</li>
        <li>Vers un milieu moins réfringent (n &gt; n′) : r &gt; i, et au-delà de i lim = arcsin({avecIndices('frac(n′|n)')}) il n’y a plus de rayon réfracté : réflexion totale.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rfl-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .rfl-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .rfl-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .rfl-in { animation: rfl-fondu 0.35s ease-out; } @keyframes rfl-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Réflexion totale et angle limite</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi un rayon sort-il de l’eau dans certaines directions seulement, et reste-t-il prisonnier dans d’autres ?</div>
      {!enExplore && <div className={`rfl-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'limite' ? suiviL : suiviI}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['limite', 'Régler l’angle limite'], ['indice', 'Régler l’indice limite']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="rfl-in" key="scene"><PanneauRfl key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauRfl cfg={{ m1: 'eau', m2: 'air', i: 30 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
