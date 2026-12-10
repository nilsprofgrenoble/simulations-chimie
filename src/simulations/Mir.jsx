import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./mirModele";
import { SceneReflexion, ScenePlan, SceneConcave, SceneChamp } from "./MirScene";
import { SvgPlanCarte, SvgConcaveCarte, SvgSituationsCarte } from "./MirSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 341 — « Miroirs plan et sphérique concave : images, foyer et construction » (terminale STL, SPCL, Ondes, séquence 15 : le télescope).
//  Une idée : un miroir donne d’un objet une image que l’on construit avec des rayons particuliers ; le miroir plan donne une image symétrique virtuelle, le miroir concave a un foyer au milieu de CS.
//  Capacités visées (jamais affichées à l’élève) : loi de la réflexion ; image par un miroir plan et champ de vision ; foyer d’un miroir concave (f′ = R/2) ; construction graphique de l’image ; image d’un objet à l’infini.
//  Modèle : mirModele.js (constructions graphiques et théorème de Thalès ; la relation de conjugaison n’est pas enseignée, elle sert seulement à tracer). Première des trois simulations de la séquence 15 (342 télescope de Newton, 343 résolution).
// ====================================================
const ROUGE = '#0369a1';
const SIM_ID = 341, CLE_GUIDE = 'mir-guide-v1';
declarerDefis(SIM_ID, [['rayon', 'Rayon de courbure d’un miroir concave'], ['champ', 'Champ de vision d’un miroir plan']]);
const IDS = ['reflexion', 'plan', 'virtuelle', 'champ', 'concave', 'foyer', 'rayons', 'loin', 'centre', 'enF', 'pres', 'infini', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = '\u00a0';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  reflexion: { sc: 'refl', i: 35 }, plan: { sc: 'plan', d: 45, cotes: false, fixe: true }, virtuelle: { sc: 'plan', d: 45 },
  champ: { sc: 'champ', w: 30, d: 50, e: 2, resultat: false }, concave: { sc: 'conc', R: 56, p: 130, cotes: false }, foyer: { sc: 'conc', R: 56, infini: true, cotes: false },
  rayons: { sc: 'conc', R: 56, p: 100, cotes: false }, loin: { sc: 'conc', R: 56, p: 84, cotes: false }, centre: { sc: 'conc', R: 56, p: 56, cotes: false }, enF: { sc: 'conc', R: 56, p: 28, cotes: false },
  pres: { sc: 'conc', R: 56, p: 12, cotes: false }, infini: { sc: 'conc', R: 56, infini: true, ang: 4, cotes: false }, fin: { sc: 'conc', R: 56, p: 84 },
};
const NAT = { reelle: 'réelle', virtuelle: 'virtuelle', infini: 'à l’infini' }, SENS = { renversee: 'renversée', droite: 'droite' }, TAI = { egale: 'même taille', agrandie: 'agrandie', reduite: 'réduite' };

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}

// Panneau de scène partagé par le parcours guidé et l’exploration
function PanneauMir({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [mode, setMode] = useState(cfg.sc || 'conc');
  const [i, setI] = useState(cfg.i ?? 35), [d, setD] = useState(cfg.d ?? 45), [R, setR] = useState(cfg.R ?? 56), [p, setP] = useState(cfg.p ?? 84);
  const [w, setW] = useState(cfg.w ?? 30), [dd, setDd] = useState(cfg.d ?? 50), [e, setE] = useState(cfg.e ?? 2);
  const sc = complet ? mode : cfg.sc, f = M.focale(R), pp = Math.min(Math.max(p, 0.3 * f), 3.6 * f);
  const cotes = complet || cfg.cotes !== false;
  let items = [];
  if (complet && sc === 'refl') items = [['Angle d’incidence i', `${i}°`, '#c2410c'], ['Angle de réflexion', `${i}°`, '#15803d'], ['Angle avec la surface', `${M.angleAvecMiroir(i)}°`, '#0369a1']];
  if (complet && sc === 'plan') items = [['Distance objet – miroir', `${d}${NB}cm`, '#c2410c'], ['Distance image – miroir', `${d}${NB}cm`, '#6d28d9'], ['Nature de l’image', 'virtuelle', '#6d28d9']];
  if (complet && sc === 'conc') { const g = M.nature(pp, f); items = [['Distance focale f′', `${nbs(f, 1)}${NB}cm`, '#c2410c'], ['Image', NAT[g], '#6d28d9'], ['Sens', g === 'infini' ? '—' : SENS[M.sens(pp, f)], '#0369a1'], ['Taille', g === 'infini' ? '—' : TAI[M.taille(pp, f)], '#15803d']]; }
  if (complet && sc === 'champ') items = [['Champ de vision', `${nbs(M.champPlan(w / 100, dd / 100, e), 2)}${NB}m`, '#be123c'], ['Distance œil – image', `${2 * dd}${NB}cm`, '#6d28d9']];
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {complet && <div style={{ marginBottom: 8 }}><Seg label="" valeur={mode} onChange={setMode} options={[['refl', 'Réflexion'], ['plan', 'Miroir plan'], ['conc', 'Miroir concave'], ['champ', 'Champ de vision']]}/></div>}
      {sc === 'refl' && <SceneReflexion i={i} t={lec.t} etroit={etroit} onI={cfg.fixe ? null : setI} aria="Réflexion d’un rayon sur un miroir plan : le rayon incident et le rayon réfléchi font le même angle avec la normale."/>}
      {sc === 'plan' && <ScenePlan d={d} t={lec.t} etroit={etroit} onD={cfg.fixe ? null : setD} montreCotes={cotes} aria="Un objet devant un miroir plan et son image symétrique derrière le miroir, avec deux rayons et leurs prolongements en pointillés."/>}
      {sc === 'conc' && <SceneConcave R={R} p={pp} t={lec.t} etroit={etroit} onP={cfg.infini || cfg.fixe ? null : setP} montreCotes={cotes} infini={!!cfg.infini} angInf={cfg.ang || 0} aria="Un objet devant un miroir sphérique concave avec trois rayons particuliers et l’image construite, réelle en trait plein ou virtuelle en pointillés."/>}
      {sc === 'champ' && <SceneChamp w={w} d={dd} e={e} t={lec.t} etroit={etroit} montreResultat={complet || cfg.resultat !== false} aria="Vue de dessus : un observateur devant un miroir plan voit dans le miroir une partie d’un mur opposé, construite avec l’image de son œil."/>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      {complet && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10 }}>
        {sc === 'refl' && <Curseur id="mir-i" label="Angle d’incidence" min={5} max={80} step={1} val={i} onChange={setI} fmt={x => `${x}°`}/>}
        {sc === 'plan' && <Curseur id="mir-d" label="Distance objet – miroir" min={20} max={120} step={1} val={d} onChange={setD} fmt={x => `${x}${NB}cm`}/>}
        {sc === 'conc' && <Curseur id="mir-R" label="Rayon de courbure R" min={30} max={80} step={2} val={R} onChange={setR} fmt={x => `${x}${NB}cm`}/>}
        {sc === 'conc' && <Curseur id="mir-p" label="Distance objet – miroir" min={Math.ceil(0.3 * f)} max={Math.floor(3.6 * f)} step={1} val={Math.round(pp)} onChange={setP} fmt={x => `${x}${NB}cm`}/>}
        {sc === 'champ' && <Curseur id="mir-w" label="Largeur du miroir" min={20} max={80} step={2} val={w} onChange={setW} fmt={x => `${x}${NB}cm`}/>}
        {sc === 'champ' && <Curseur id="mir-dd" label="Distance œil – miroir" min={30} max={100} step={1} val={dd} onChange={setDd} fmt={x => `${x}${NB}cm`}/>}
        {sc === 'champ' && <Curseur id="mir-e" label="Distance du mur au miroir" min={1.5} max={4} step={0.1} val={e} onChange={setE} fmt={x => `${nbs(x, 1)}${NB}m`}/>}
      </div>}
      {items.length > 0 && <Chips items={items}/>}
    </div>);
}

export function SimulationMir() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('rayon');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const F0 = M.focale(56), AB = M.tailleImageInfini(F0, 9), L0 = M.champPlan(0.30, 0.50, 2.0);
  const ETAPES = [
    { id: 'reflexion', titre: 'La loi de la réflexion',
      texte: <>Un rayon lumineux arrive sur un <strong>miroir plan</strong>. On mesure les angles avec la <strong>normale</strong> N, perpendiculaire au miroir. Le rayon incident (orange) et le rayon réfléchi (vert) sont dans un même plan avec la normale, et font <strong>le même angle</strong> avec elle : <strong>r = i</strong>. Ici, le rayon arrive avec <strong>i = 35°</strong>.</>,
      tache: { type: 'num', q: 'Quel angle fait le rayon réfléchi avec la surface du miroir, en degrés ?', unite: '°', vrai: M.angleAvecMiroir(35), tol: 0.01, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['r = i = 35° avec la normale ; la normale est perpendiculaire à la surface.', 'angle avec la surface = 90° − 35° = 55°.'],
        pieges: [[35, 'C’est l’angle de réflexion r, mesuré avec la normale : on demande l’angle avec la surface du miroir.'], [70, 'Vous avez additionné i et r : l’angle avec la surface se déduit de 90° − r.']],
        expl: 'r = i = 35° avec la normale, donc le rayon réfléchi fait 90° − 35° = 55° avec la surface du miroir.', indice: 'La normale et la surface font 90° : retranchez l’angle de réflexion à 90°.' } },
    { id: 'plan', titre: 'L’image dans un miroir plan',
      texte: <>On place un objet AB devant un miroir plan, à <strong>45 cm</strong> du miroir. Les rayons réfléchis semblent venir d’un point situé derrière le miroir : c’est l’<strong>image A′B′</strong> (en pointillés), <strong>symétrique</strong> de l’objet par rapport au plan du miroir.</>,
      tache: { type: 'num', q: 'Quelle est la distance AA′ entre l’objet et son image, en cm ?', unite: 'cm', vrai: 90, tol: 0.01, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['L’image est symétrique de l’objet : elle est à 45 cm derrière le miroir.', 'AA′ = 45 + 45 = 90 cm.'],
        pieges: [[45, 'C’est la distance de l’objet au miroir : l’image est aussi à 45 cm, de l’autre côté, donc AA′ est le double.'], [135, 'Vérifiez l’addition : 45 + 45.']],
        expl: 'A′ est le symétrique de A : à 45 cm derrière le miroir. Donc AA′ = 2 × 45 = 90 cm.', indice: 'L’image est à la même distance du miroir, mais de l’autre côté.' } },
    { id: 'virtuelle', titre: 'Une image virtuelle',
      texte: <>Les rayons réfléchis ne passent <strong>pas</strong> par A′ : ce sont leurs <strong>prolongements</strong> (pointillés) qui s’y croisent. Une image formée par des prolongements est dite <strong>virtuelle</strong> ; si les rayons s’y croisent vraiment, elle est <strong>réelle</strong>. <strong>Glissez l’objet</strong> pour voir bouger l’image.</>,
      tache: { type: 'qcm', q: 'Peut-on recueillir l’image d’un miroir plan sur un écran ?', options: ['oui, en plaçant l’écran derrière le miroir', 'oui, en plaçant l’écran devant le miroir', 'non, car l’image est virtuelle', 'non, car l’image est réduite'], bonne: 2,
        expl: 'Aucune lumière n’arrive réellement en A′ : on ne peut pas y recueillir l’image sur un écran. Seuls les prolongements des rayons passent par A′.', indice: 'Pensez à ce que les rayons font réellement derrière le miroir.' } },
    { id: 'champ', titre: 'Le champ de vision',
      retenirTitre: 'À retenir : le miroir plan', retenir: <><SvgPlanCarte/><ul style={ULS}>
        <li>L’image d’un objet est son <strong>symétrique</strong> par rapport au miroir : même distance, même taille, <strong>virtuelle</strong>.</li>
        <li>Pour un champ de vision, on construit l’image de l’œil, puis on utilise le théorème de <strong>Thalès</strong>.</li></ul></>,
      texte: <>Un observateur place son œil E à <strong>0,50 m</strong> d’un miroir plan de <strong>0,30 m</strong> de large. Un mur est derrière lui, à <strong>2,0 m</strong> du miroir. Les rayons réfléchis par les bords du miroir semblent partir de l’<strong>image E′ de l’œil</strong> : ils délimitent la partie du mur que l’observateur voit dans le miroir.</>,
      tache: { type: 'num', q: 'Quelle largeur de mur l’observateur voit-il dans le miroir, en m ? (2 chiffres significatifs)', unite: 'm', vrai: L0, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['E′ est à 0,50 m derrière le miroir, donc à 0,50 + 2,0 = 2,5 m du mur.', 'Thalès : frac(largeur|0,30) = frac(2,5|0,50), donc largeur = 0,30 × 5,0 = 1,5 m.'],
        pieges: [[0.30 * 2 / 0.5, 'Vous avez utilisé 2,0 m au lieu de 2,5 m : E′ est à 0,50 m derrière le miroir, donc à 2,0 + 0,50 du mur.'], [0.30 * 1.5 / 0.5, 'Vous avez retranché 0,50 m : E′ est derrière le miroir, donc plus loin du mur, à 2,0 + 0,50.']],
        expl: 'Thalès entre E′ et le mur : largeur vue = 0,30 × frac(2,0 + 0,50|0,50) = 1,5 m.', indice: 'Dans les triangles semblables de sommet E′, le rapport des largeurs est celui des distances à E′ : 0,50 m jusqu’au miroir, puis jusqu’au mur.' } },
    { id: 'concave', titre: 'Le miroir sphérique concave',
      texte: <>Un <strong>miroir sphérique concave</strong> est un morceau de sphère de centre <strong>C</strong>, de sommet <strong>S</strong>, dont l’intérieur réfléchit la lumière. L’<strong>axe optique</strong> passe par C et S. Observez ce que devient un faisceau de rayons parallèles à l’axe (lumière d’un astre lointain) : il est <strong>réfléchi</strong>.</>,
      tache: { type: 'qcm', q: 'Après réflexion, un faisceau parallèle à l’axe optique est :', options: ['divergent : les rayons s’écartent les uns des autres', 'convergent : les rayons se croisent en un même point', 'toujours parallèle, et simplement renvoyé vers l’arrière', 'absorbé par le miroir, qui ne renvoie aucune lumière'], bonne: 1,
        expl: 'Le miroir concave est convergent : les rayons réfléchis se croisent en un point de l’axe, le foyer.', indice: 'Regardez où se croisent les rayons réfléchis sur la scène.' } },
    { id: 'foyer', titre: 'Le foyer et la distance focale',
      texte: <>Le point où se croisent les rayons parallèles à l’axe est le <strong>foyer F</strong>. Il est au <strong>milieu du segment CS</strong> : la <strong>distance focale</strong> est <strong>f′ = SF = {avecIndices('frac(R|2)')}</strong>, où R = CS est le rayon de courbure. Un miroir a pour rayon de courbure <strong>R = 56 cm</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la distance focale f′ du miroir, en cm ?', unite: 'cm', vrai: F0, tol: 0.01, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['F est au milieu de CS : f′ = frac(R|2).', 'f′ = frac(56|2) = 28 cm.'],
        pieges: [[56, 'C’est le rayon de courbure : le foyer est au milieu de CS, donc f′ = frac(R|2).'], [112, 'Vous avez doublé au lieu de diviser par 2 : f′ = frac(R|2).']],
        expl: 'f′ = frac(R|2) = frac(56|2) = 28 cm.', indice: 'Le foyer est au milieu de CS : divisez R par 2.' } },
    { id: 'rayons', titre: 'Les rayons particuliers',
      texte: <>Pour construire l’image d’un objet AB, on trace des rayons <strong>faciles à suivre</strong> issus de B : <strong>(1)</strong> parallèle à l’axe, il est réfléchi <strong>vers F</strong> ; <strong>(2)</strong> passant par <strong>F</strong>, il est réfléchi <strong>parallèlement à l’axe</strong> ; <strong>(3)</strong> passant par <strong>C</strong>, il arrive perpendiculairement au miroir et <strong>revient sur lui-même</strong>. L’image B′ est à leur croisement. <strong>Glissez l’objet</strong> pour voir les trois rayons.</>,
      tache: { type: 'qcm', q: 'Un rayon passant par le centre C du miroir est réfléchi :', options: ['parallèlement à l’axe optique', 'en passant par le foyer F', 'en revenant sur lui-même, par C', 'symétriquement par rapport à l’axe optique'], bonne: 2,
        expl: 'Un rayon passant par C arrive perpendiculairement au miroir (il suit un rayon de la sphère) : son angle d’incidence est nul, il revient sur lui-même.', indice: 'Un rayon de la sphère est perpendiculaire à sa surface : quel est alors l’angle d’incidence ?' } },
    { id: 'loin', titre: 'Objet loin du miroir',
      retenirTitre: 'À retenir : le miroir concave', retenir: <><SvgConcaveCarte/><ul style={ULS}>
        <li>Le foyer F est au <strong>milieu de CS</strong> : <strong>f′ = {avecIndices('frac(R|2)')}</strong>.</li>
        <li>Trois rayons suffisent : parallèle à l’axe → F ; par F → parallèle à l’axe ; par C → sur lui-même.</li></ul></>,
      texte: <>L’objet est maintenant à <strong>84 cm</strong> du miroir, c’est-à-dire <strong>au-delà du centre C</strong> (R = 56 cm). Construisez l’image avec les rayons, ou regardez la scène.</>,
      tache: { type: 'qcm', q: 'Quelle est l’image de l’objet ?', options: ['réelle, renversée et réduite', 'réelle, droite et agrandie', 'virtuelle, droite et agrandie', 'virtuelle, renversée et réduite'], bonne: 0,
        expl: 'Au-delà de C, l’image est réelle (les rayons réfléchis se croisent vraiment), renversée et plus petite que l’objet.', indice: 'Regardez B′ : en trait plein ou en pointillés ? Au-dessus ou en dessous de l’axe ? Plus grand ou plus petit que B ?' } },
    { id: 'centre', titre: 'Objet en C',
      texte: <>Placez l’objet <strong>au centre C</strong> (à 56 cm). Le rayon passant par C revient sur lui-même, et le rayon parallèle à l’axe passe par F : leur croisement se fait en C aussi.</>,
      tache: { type: 'qcm', q: 'Où se forme l’image, et quelle est sa taille ?', options: ['en C, renversée, de même taille que l’objet', 'en F, renversée, réduite par rapport à l’objet', 'en C, droite, agrandie par rapport à l’objet', 'au-delà de C, renversée et agrandie'], bonne: 0,
        expl: 'Pour un objet en C, l’image est aussi en C : réelle, renversée et de même taille que l’objet.', indice: 'Le rayon passant par C revient sur lui-même : où se coupe-t-il avec les autres ?' } },
    { id: 'enF', titre: 'Objet au foyer',
      texte: <>Placez l’objet <strong>au foyer F</strong> (à 28 cm). Les rayons issus de B qui passent par F sont réfléchis <strong>parallèlement à l’axe</strong> : ils ne se croisent pas.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire de l’image ?', options: ['elle est en C, réelle, renversée et de même taille', 'elle est virtuelle, derrière le miroir, et réduite', 'elle est réelle, droite et de même taille que l’objet', 'elle est à l’infini : les rayons réfléchis sont parallèles'], bonne: 3,
        expl: 'Des rayons réfléchis parallèles ne se croisent qu’à l’infini : l’image se forme à l’infini (on n’en voit rien de net).', indice: 'Les rayons réfléchis se croisent-ils ? Que font des rayons parallèles ?' } },
    { id: 'pres', titre: 'Objet près du miroir',
      texte: <>Rapprochez l’objet : il est maintenant à <strong>12 cm</strong>, <strong>entre F et S</strong>. Les rayons réfléchis <strong>divergent</strong> ; ce sont leurs prolongements, derrière le miroir, qui se croisent. C’est le principe du miroir de maquillage.</>,
      tache: { type: 'qcm', q: 'Quelle est l’image de l’objet ?', options: ['réelle, renversée et agrandie', 'virtuelle, droite et agrandie', 'virtuelle, droite et réduite', 'réelle, droite et agrandie'], bonne: 1,
        expl: 'Entre F et S, l’image est virtuelle (formée par des prolongements, derrière le miroir), droite et agrandie : on peut l’observer mais pas la recueillir sur un écran.', indice: 'Les rayons réfléchis divergent : l’image est-elle en trait plein ou en pointillés ?' } },
    { id: 'infini', titre: 'Objet à l’infini',
      retenirTitre: 'À retenir : les situations d’image', retenir: <><SvgSituationsCarte/><ul style={ULS}>
        <li>Objet au-delà de F : image <strong>réelle et renversée</strong> ; en F : image <strong>à l’infini</strong>.</li>
        <li>Objet entre F et S : image <strong>virtuelle, droite et agrandie</strong>.</li></ul></>,
      texte: <>Un astre lointain a un <strong>diamètre apparent θ = 9,0 mrad</strong> (9,0 × 10⁻³ rad). Ses rayons arrivent presque parallèles et forment leur image <strong>dans le plan focal</strong> du miroir (f′ = 0,28 m). Taille de l’image : <strong>A′B′ = f′ × θ</strong> (θ en radians). <em>Sur la scène, l’inclinaison du faisceau est exagérée pour qu’on la voie.</em></>,
      tache: { type: 'num', q: 'Quelle est la taille A′B′ de l’image de l’astre, en mm ? (2 chiffres significatifs)', unite: 'mm', vrai: AB, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['A′B′ = f′ θ avec f′ = 0,28 m et θ = 9,0 × 10⁻³ rad.', 'A′B′ = 0,28 × 9,0 × 10⁻³ = 2,5 × 10⁻³ m = 2,5 mm.'],
        pieges: [[AB * 1000, 'Vous avez gardé θ en mrad : il faut le convertir en radians (÷ 1 000).'], [AB / 1000, 'Il y a une erreur de puissance de 10 : 1 m = 1 000 mm.']],
        expl: 'A′B′ = f′ θ = 0,28 × 9,0 × 10⁻³ = 2,5 × 10⁻³ m = 2,5 mm.', indice: 'Multipliez f′ (en m) par θ (en rad), puis convertissez en mm.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez construire l’image d’un objet par un miroir plan et par un miroir concave, trouver le foyer à partir du rayon de courbure, et caractériser l’image selon la position de l’objet. Explorez ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'rayon' ? { genre: 'rayon', d: M.tirageDefiRayon(), rep: '', verifie: false, corr: false } : { genre: 'champ', d: M.tirageDefiChamp(), rep: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierA = () => { const r = M.diagDefiRayon(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); };
  const verifierB = () => { const r = M.diagDefiChamp(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterB(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="mir-verif-b" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const champ = (aria, unite) => <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>
    <label>{aria} = <input value={defi.rep} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('mir-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/></label>{unite && <span>{unite}</span>}</div>;
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'rayon') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : rayon de courbure</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Un faisceau de lumière parallèle à l’axe arrive sur un miroir concave. Les rayons réfléchis se croisent au foyer F. <strong>Lisez la position de F sur la règle</strong> (graduée en cm à partir du sommet S), puis donnez le <strong>rayon de courbure R</strong> du miroir, en cm. Le centre C n’est pas affiché.</div>
        <div ref={racineD}><StyleAnim/><SceneConcave R={d.R} p={d.R} t={lecD.t} etroit={etroitD} infini regle cacheC montreCotes={false} aria="Un miroir concave éclairé par un faisceau parallèle à l’axe, avec une règle graduée à partir du sommet pour lire la position du foyer."/></div>
        {champ('R', 'cm')}
        <IndiceDefi cache={false}>Le foyer F est au milieu de CS : SF = f′ = {avecIndices('frac(R|2)')}, donc R = 2 × SF. Lisez SF sur la règle (graduations tous les 10 cm).</IndiceDefi>
        {boutonsDefi(verifierA, 'rayon')}
        {retour(defi.ok, `✓ Correct : R ≈ ${nbs(d.R, 0)} cm.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Le foyer est à SF = {nbs(d.f, 0)} cm du sommet ; R = 2 × SF = <strong>{nbs(d.R, 0)}{NB}cm</strong>.</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : champ de vision</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un observateur a l’œil à <strong>{d.d}{NB}cm</strong> d’un miroir plan de <strong>{d.w}{NB}cm</strong> de large. Un mur est derrière lui, à <strong>{nbs(d.e, 1)}{NB}m</strong> du miroir. Quelle <strong>largeur de mur</strong> voit-il dans le miroir, en mètres ?</div>
      <div ref={racineD}><StyleAnim/><SceneChamp w={d.w} d={d.d} e={d.e} t={lecD.t} etroit={etroitD} montreResultat={false} aria="Vue de dessus : un observateur devant un miroir plan voit une partie d’un mur situé derrière lui."/></div>
      {champ('largeur', 'm')}
      <IndiceDefi cache={false}>Construisez E′, image de l’œil, à d derrière le miroir. Les rayons réfléchis semblent partir de E′ : par Thalès, largeur = {avecIndices('frac(w × (e + d)|d)')}, avec w, e et d dans la même unité.</IndiceDefi>
      {boutonsDefi(verifierB, 'champ')}
      {retour(defi.ok, `✓ Correct : environ ${nbs(d.L, 2)} m.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>E′ est à {nbs(d.d / 100, 2)} m derrière le miroir, donc à {nbs(d.d / 100 + d.e, 2)} m du mur. Largeur = {nbs(d.w / 100, 2)} × <Frac haut={<>{nbs(d.d / 100 + d.e, 2)}</>} bas={<>{nbs(d.d / 100, 2)}</>} /> = <strong>{nbs(d.L, 2)}{NB}m</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Optique géométrique</strong> : la lumière se propage en rayons rectilignes ; la réflexion suit r = i.</li>
      <li><strong>Miroir concave</strong> : on suppose les rayons peu inclinés sur l’axe et peu éloignés de lui (approximation de Gauss) ; les défauts d’un miroir sphérique réel (aberration sphérique) sont ignorés. Le dessin agrandit l’ouverture du miroir pour qu’on voie les rayons.</li>
      <li><strong>Constructions</strong> : l’image est tracée avec les rayons particuliers ; la position exacte est calculée par le programme pour le dessin, la relation de conjugaison n’est pas à connaître.</li>
      <li><strong>Objet à l’infini</strong> : A′B′ = f′ θ avec θ petit (en radians) ; sur le dessin, l’inclinaison du faisceau est exagérée.</li>
      <li><strong>Champ de vision</strong> : œil réduit à un point, miroir plan fixé verticalement, mur parallèle au miroir et situé du même côté que l’observateur ; largeur vue = w {avecIndices('frac(e + d|d)')}.</li>
      <li><strong>Défis</strong> : rayon de courbure accepté à 10 % près (lecture sur la règle) ; largeur de mur acceptée à 3 % près. Valeurs choisies pour la simulation : R de 30 à 76 cm, miroirs de 24 à 60 cm, mur de 2,0 à 3,5 m.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Miroir plan : à quelle distance du miroir se forme l’image ? Qu’arrive-t-il à AA′ quand on double la distance de l’objet ?</li>
        <li>Miroir concave : placez l’objet au foyer, puis un peu plus près : que devient l’image ?</li>
        <li>À partir de quelle position l’image devient-elle virtuelle ?</li>
        <li>Champ de vision : comment varie la largeur de mur vue quand on s’approche du miroir ? quand on l’élargit ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Loi de la réflexion : r = i, mesurés avec la normale.</li>
        <li>Miroir plan : image symétrique, virtuelle, de même taille.</li>
        <li>Miroir concave : F au milieu de CS, f′ = {avecIndices('frac(R|2)')} ; l’image est réelle et renversée si l’objet est au-delà de F, virtuelle droite et agrandie entre F et S.</li>
        <li>Objet à l’infini : image dans le plan focal, A′B′ = f′ θ.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .mir-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .mir-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .mir-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .mir-in { animation: mir-fondu 0.35s ease-out; } @keyframes mir-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Miroirs plan et concave</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Où se forme l’image donnée par un miroir, et comment la construire avec quelques rayons ?</div>
      {!enExplore && <div className={`mir-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'rayon' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['rayon', 'Rayon de courbure'], ['champ', 'Champ de vision']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="mir-in" key="scene"><PanneauMir key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauMir cfg={{ sc: 'conc', R: 56, p: 84, i: 35, d: 45, w: 30, e: 2 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
