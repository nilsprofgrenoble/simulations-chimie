import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./oemModele";
import { SceneOem } from "./OemScene";
import { SvgDomainesCarte, SvgPhotonCarte, SvgIonisantCarte, SvgIndiceCarte } from "./OemSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 333 — « Spectre électromagnétique : domaines, indice, photon et effets du rayonnement » (terminale STL, SPCL, Ondes, séquence 6).
//  Une idée : toutes les ondes électromagnétiques se propagent à c dans le vide ; on les classe par longueur d’onde (domaines) ; un photon a l’énergie E = hf ;
//  un milieu transparent d’indice n divise la célérité et la longueur d’onde par n sans changer la fréquence ; le seuil d’environ 10 eV sépare rayonnements non ionisants (chauffage) et ionisants.
//  Capacités visées (jamais affichées à l’élève) : citer l’ordre de grandeur de c ; indice d’un milieu transparent ; repérer les domaines du spectre ; effets de l’exposition aux ondes électromagnétiques ; relier fréquence et énergie du photon. Modèle : oemModele.js.
// ====================================================
const BLEU = '#0f766e';
const SIM_ID = 333, CLE_GUIDE = 'oem-guide-v1';
declarerDefis(SIM_ID, [['photon', 'Régler la longueur d’onde pour obtenir un photon d’énergie donnée'], ['milieu', 'Identifier un milieu transparent par son indice']]);
const IDS = ['spectre', 'celerite', 'domaine', 'energie', 'ev', 'ionisant', 'effets', 'indice', 'lambda', 'freq', 'bilan', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sci = (v, d = 1) => { const e = Math.floor(Math.log10(v) + 1e-12), m = v / 10 ** e; return `${nbs(m, d)}×10${String(e).split('').map(c => SUP[c]).join('')}`; };
const grp = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const fmtE = e => e >= 100 ? `${grp(e)}${NB}eV` : e >= 1 ? `${nbs(e, 1)}${NB}eV` : e >= 0.01 ? `${nbs(e, 2)}${NB}eV` : `${sci(e, 1)}${NB}eV`;
const fmtF = f => `${sci(f, 2)}${NB}Hz`;
const DEF = {
  spectre: { logL: -6.26, ctl: true, chips: ['dom'], partie: 'spectre' },
  celerite: { logL: 0.48, chips: ['L'], partie: 'spectre' },
  domaine: { logL: -6.26, ctl: true, chips: ['L'], partie: 'spectre' },
  energie: { logL: -6.3, ctl: true, chips: ['dom'], partie: 'spectre' },
  ev: { logL: -6.3, chips: ['dom'], partie: 'spectre' },
  ionisant: { logL: -6.26, ctl: true, chips: ['dom', 'E'], partie: 'spectre' },
  effets: { logL: -1, ctl: true, chips: ['dom', 'E'], partie: 'spectre' },
  indice: { logL: -6.22, n: 1.5, inconnu: true, partie: 'milieu', lab0: '600 nm' },
  lambda: { logL: -6.22, n: 1.33, partie: 'milieu', lab0: '600 nm', lab: 'λ ?' },
  freq: { logL: -6.3, n: 1.5, partie: 'milieu', ctl: true },
  bilan: { logL: -6.26, ctl: true, chips: ['dom', 'E'], partie: 'spectre' },
  fin: { logL: -6.26, ctl: true, chips: ['dom', 'E'] },
};
const PRESETS = [[0.48, 'Radio FM 3 m'], [-0.9, 'Four 12 cm'], [-5, 'Corps humain 10 µm'], [-6.26, 'Lumière verte 550 nm'], [-6.52, 'Bronzage 300 nm'], [-10, 'Radiographie 0,1 nm'], [-12, 'Gamma 1 pm']];

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: BLEU }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: BLEU, touchAction: 'pan-y' }}/>
    </div>);
}

function PanneauOem({ cfg, complet = false }) {
  const [logL, setLogL] = useState(cfg.logL ?? -6.26), [n, setN] = useState(cfg.n ?? 1.5);
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const ctl = complet || cfg.ctl, chips = complet ? ['L', 'f', 'E', 'dom'] : (cfg.chips || []);
  const partie = complet ? 'tout' : (cfg.partie || 'tout');
  const l0 = 10 ** logL, dom = M.domaineDe(l0), eff = M.effetDe(l0), E = M.energieEV(l0), f = M.fDeLambda(l0);
  const items = [];
  if (chips.includes('L')) items.push(['Longueur d’onde dans le vide', M.nomEchelle(l0).replace(' ', NB), '#0f766e']);
  if (chips.includes('f')) items.push(['Fréquence', fmtF(f), '#1d4ed8']);
  if (chips.includes('E')) items.push(['Énergie d’un photon', fmtE(E), '#b45309']);
  if (chips.includes('dom')) items.push(['Domaine', dom.nom, dom.col]);
  if (complet && n !== 1) { items.push(['Célérité dans le milieu', `${nbs(3.00 / n, 2)}×10⁸${NB}m/s`, '#0369a1']); items.push(['Longueur d’onde dans le milieu', M.nomEchelle(l0 / n).replace(' ', NB), '#0369a1']); }
  const aria = `Le spectre électromagnétique en échelle logarithmique, avec un repère placé à ${M.nomEchelle(l0)} (domaine ${dom.nom}). ${partie !== 'spectre' ? `En dessous, une onde passe du vide à un milieu d’indice ${nbs(n, 2)} : sa longueur d’onde diminue, sa fréquence reste la même.` : ''}`;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneOem logL={logL} n={n} t={lec.t} etroit={etroit} partie={partie} onDrag={ctl ? setLogL : null} lab0={cfg.lab0} lab={cfg.lab} milieuInconnu={!!cfg.inconnu} aria={aria} marqueur={partie !== 'milieu'}/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, BLEU)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      {complet && <div style={{ marginTop: 10 }}><Seg label="Exemples de rayonnements" valeur={PRESETS.some(p => p[0] === logL) ? logL : 99} onChange={setLogL} options={PRESETS}/></div>}
      {complet && <div style={{ marginTop: 10 }}><Seg label="Milieu transparent traversé" valeur={n} onChange={setN} options={[[1, 'vide'], ...M.MILIEUX.map(m => [m.n, `${m.nom} n = ${nbs(m.n, 2)}`])]}/></div>}
      {ctl && <div style={{ marginTop: 10, maxWidth: 520 }}><Curseur id="oem-L" label="Longueur d’onde dans le vide (échelle logarithmique)" min={M.LOG_MIN + 0.05} max={M.LOG_MAX - 0.05} step={0.02} val={logL} onChange={setLogL} fmt={x => M.nomEchelle(10 ** x)}/></div>}
      {items.length > 0 && <Chips items={items}/>}
      {complet && <div role="status" aria-live="polite" style={{ maxWidth: 920, margin: '8px auto 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}><strong>{dom.nom[0].toUpperCase() + dom.nom.slice(1)}</strong> : {M.USAGES[dom.id]}. Les photons ont une énergie de {fmtE(E)} : {eff.txt}.</div>}
    </div>);
}

// ---------- défis ----------
function DefiPhoton({ onVals }) {
  const [lg, setLg] = useState(-6.5), racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const l = 10 ** lg;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneOem logL={lg} t={lec.t} etroit={etroit} partie="spectre" onDrag={x => { const v = Math.max(-10.2, Math.min(-3, x)); setLg(v); onVals(10 ** v); }} aria={`Le spectre électromagnétique avec un repère déplaçable, placé à ${M.nomEchelle(l)}.`}/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="oem-Ld" label="Longueur d’onde dans le vide" min={-10.2} max={-3} step={0.02} val={lg} onChange={x => { setLg(x); onVals(10 ** x); }} fmt={x => M.nomEchelle(10 ** x)}/></div>
    </div>);
}
function DefiMilieu({ d }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneOem logL={Math.log10(d.l0 * 1e-9)} n={d.l0 / d.l} t={lec.t} etroit={etroit} partie="milieu" marqueur={false} milieuInconnu lab0={`${d.l0} nm`} lab={`${d.l} nm`} aria={`Une onde lumineuse de longueur d’onde ${d.l0} nanomètres dans le vide a une longueur d’onde de ${d.l} nanomètres dans un milieu transparent inconnu.`}/>
    </div>);
}

export function SimulationOem() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviP, noterP] = useCompteurDefi(), [suiviM, noterM] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('photon');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'spectre', titre: 'Le spectre électromagnétique',
      texte: <>Les ondes radio, la lumière visible ou les rayons X sont toutes des <strong>ondes électromagnétiques</strong> : elles ne diffèrent que par leur longueur d’onde. L’échelle est <strong>logarithmique</strong> : chaque graduation multiplie par 1 000. <strong>Déplacez le repère</strong> jaune et lisez le domaine.</>,
      tache: { type: 'qcm', q: 'Quel domaine est situé juste après le visible, du côté des longueurs d’onde plus courtes ?', options: ['l’infrarouge', 'les micro-ondes', 'l’ultraviolet', 'les rayons gamma'], bonne: 2,
        expl: 'Du côté des grandes longueurs d’onde, le visible est suivi de l’infrarouge ; du côté des petites, de l’ultraviolet, puis des rayons X et gamma.', indice: 'Placez le repère sur le visible, puis déplacez-le vers les longueurs d’onde plus petites.' } },
    { id: 'celerite', titre: 'Une même célérité dans le vide',
      texte: <>Dans le vide, toutes les ondes électromagnétiques se propagent à la <strong>même célérité</strong> <strong>c ≈ 3,00×10⁸ m/s</strong>. Pour une onde de longueur d’onde λ et de fréquence f : <strong>λ = {avecIndices('frac(c|f)')}</strong>. Une onde radio a une longueur d’onde de <strong>3,00 m</strong> dans le vide.</>,
      tache: { type: 'num', q: 'Quelle est sa fréquence, en MHz ?', unite: 'MHz', vrai: 100, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['f = frac(c|λ).', 'f = frac(3,00×10⁸ m/s|3,00 m) = 1,00×10⁸ Hz = 100 MHz.'],
        pieges: [[1e8, 'Vous avez gardé le résultat en Hz : il est demandé en MHz (1 MHz = 10⁶ Hz).'], [9e8, 'Vous avez multiplié c par λ : la fréquence est c divisée par λ.']],
        expl: 'f = frac(c|λ) = frac(3,00×10⁸ m/s|3,00 m) = 1,00×10⁸ Hz = 100 MHz.', indice: 'f = frac(c|λ), avec λ en mètres ; 1 MHz = 10⁶ Hz.' } },
    { id: 'domaine', titre: 'Dans quel domaine ?',
      texte: <>Un réseau sans fil émet à la fréquence <strong>f = 2,4 GHz</strong>. Calculez sa longueur d’onde dans le vide (c = 3,00×10⁸ m/s), puis placez le repère dans le spectre pour trouver son domaine.</>,
      tache: { type: 'qcm', q: 'Dans quel domaine du spectre se trouve ce rayonnement ?', options: ['les ondes radio de grande longueur d’onde', 'l’infrarouge', 'le visible', 'les micro-ondes'], bonne: 3,
        expl: 'λ = frac(c|f) = frac(3,00×10⁸ m/s|2,4×10⁹ Hz) ≈ 0,13 m, entre 1 mm et 1 m : domaine des micro-ondes.', indice: 'Calculez λ = frac(c|f) en mètres, puis repérez-la sur l’échelle (1 mm à 1 m).' } },
    { id: 'energie', titre: 'L’énergie d’un photon',
      retenirTitre: 'À retenir : les domaines du spectre', retenir: <><SvgDomainesCarte/><ul style={ULS}>
        <li>On classe les ondes électromagnétiques par <strong>longueur d’onde dans le vide</strong> ; le visible va d’environ 400 à 780 nm.</li>
        <li>Quand λ diminue, la fréquence et l’énergie des photons augmentent.</li></ul></>,
      texte: <>Une onde électromagnétique est aussi un ensemble de <strong>photons</strong>. Chaque photon a l’énergie <strong>E = h f</strong>, avec la constante de Planck <strong>h = 6,63×10⁻³⁴ J·s</strong>. Une lumière a la fréquence <strong>f = 6,0×10¹⁴ Hz</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’énergie d’un photon, en joules ?', unite: 'J', vrai: 6.63e-34 * 6.0e14, tol: 0.03, affiche: v => `${sci(v, 2)}`, cs: 2, carnet: false,
        calcul: () => ['E = h f.', 'E = 6,63×10⁻³⁴ J·s × 6,0×10¹⁴ Hz = 3,98×10⁻¹⁹ J.'],
        pieges: [[6.63e-34 / 6.0e14, 'Vous avez divisé h par f : l’énergie est le produit h f.'], [6.63e-34 * 3.00e8 / 6.0e14, 'Vous avez utilisé c : E = h f s’obtient directement avec la fréquence.']],
        expl: 'E = h f = 6,63×10⁻³⁴ J·s × 6,0×10¹⁴ Hz = 3,98×10⁻¹⁹ J.', indice: 'E = h f : multipliez la constante de Planck par la fréquence.' } },
    { id: 'ev', titre: 'L’électronvolt',
      texte: <>Les énergies de photons sont très petites en joules : on utilise l’<strong>électronvolt</strong>, avec <strong>1 eV = 1,60×10⁻¹⁹ J</strong>. Un photon a une énergie de <strong>3,98×10⁻¹⁹ J</strong>.</>,
      tache: { type: 'num', q: 'Quelle est cette énergie, en eV ?', unite: 'eV', vrai: 3.98e-19 / 1.60e-19, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['E (eV) = frac(E (J)|1,60×10⁻¹⁹).', 'E = frac(3,98×10⁻¹⁹ J|1,60×10⁻¹⁹ J/eV) = 2,5 eV.'],
        pieges: [[3.98e-19 * 1.60e-19, 'Vous avez multiplié par 1,60×10⁻¹⁹ : pour passer des joules aux électronvolts, on divise.'], [3.98e-19, 'Vous avez gardé la valeur en joules : il est demandé en eV.']],
        expl: 'E = frac(3,98×10⁻¹⁹ J|1,60×10⁻¹⁹ J/eV) = 2,5 eV : c’est l’ordre de grandeur de l’énergie d’un photon visible.', indice: 'Divisez l’énergie en joules par 1,60×10⁻¹⁹ J.' } },
    { id: 'ionisant', titre: 'Rayonnement ionisant ?',
      retenirTitre: 'À retenir : le photon', retenir: <><SvgPhotonCarte/><ul style={ULS}>
        <li><strong>E = h f = {avecIndices('frac(hc|λ)')}</strong> : plus λ est petite, plus le photon est énergétique.</li>
        <li>L’énergie se donne en joules ou en électronvolts (1 eV = 1,60×10⁻¹⁹ J).</li></ul></>,
      texte: <>Un rayonnement est <strong>ionisant</strong> si l’énergie de ses photons est supérieure à environ <strong>10 eV</strong> : il peut alors arracher des électrons à la matière. Déplacez le repère et regardez l’énergie des photons selon le domaine.</>,
      tache: { type: 'qcm', q: 'Lequel de ces rayonnements est ionisant ?', options: ['la lumière visible d’une lampe de bureau', 'les micro-ondes d’un four de cuisine', 'les rayons X d’une radiographie dentaire', 'l’infrarouge d’un radiateur électrique'], bonne: 2,
        expl: 'Les photons X ont des énergies de plusieurs centaines d’eV ou plus, bien au-dessus de 10 eV. Visible, micro-ondes et infrarouge ont des photons de moins de 3 eV.', indice: 'Placez le repère dans chaque domaine et comparez l’énergie à 10 eV.' } },
    { id: 'effets', titre: 'Chauffer sans ioniser',
      texte: <>Les photons des <strong>micro-ondes</strong> ont une énergie très inférieure à 10 eV, pourtant un four à micro-ondes chauffe les aliments. Placez le repère sur 12 cm et lisez l’énergie.</>,
      tache: { type: 'qcm', q: 'Comment l’expliquer ?', options: ['les photons sont ionisants et brûlent les aliments de l’intérieur', 'l’énergie absorbée agite les molécules d’eau, sans arracher d’électrons', 'les micro-ondes ont une énergie de photon supérieure à celle des rayons X', 'les aliments émettent eux-mêmes des rayons gamma très faibles'], bonne: 1,
        expl: 'Les micro-ondes ne sont pas ionisantes : leur énergie, absorbée par les molécules d’eau, augmente l’agitation thermique et échauffe les aliments.', indice: 'Comparez l’énergie des photons au seuil de 10 eV, puis pensez à ce que devient l’énergie absorbée.' } },
    { id: 'indice', titre: 'L’indice d’un milieu transparent',
      retenirTitre: 'À retenir : effets d’un rayonnement', retenir: <><SvgIonisantCarte/><ul style={ULS}>
        <li>Au-dessus d’environ 10 eV par photon, le rayonnement est <strong>ionisant</strong> et peut altérer les molécules du vivant.</li>
        <li>En dessous, il est non ionisant : l’absorption du rayonnement l’échauffe.</li></ul></>,
      texte: <>Dans un milieu transparent, la lumière se propage moins vite que dans le vide. L’<strong>indice</strong> du milieu est <strong>n = {avecIndices('frac(c|v)')}</strong>. Dans un verre, la lumière se propage à la célérité <strong>v = 2,00×10⁸ m/s</strong> (c = 3,00×10⁸ m/s).</>,
      tache: { type: 'num', q: 'Quel est l’indice de ce verre ?', unite: '', vrai: 1.5, tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['n = frac(c|v).', 'n = frac(3,00×10⁸ m/s|2,00×10⁸ m/s) = 1,50.'],
        pieges: [[2 / 3, 'Vous avez inversé le rapport : n = frac(c|v), et n est supérieur à 1.'], [6, 'Vous avez multiplié c par v : l’indice est le rapport frac(c|v).']],
        expl: 'n = frac(c|v) = frac(3,00×10⁸ m/s|2,00×10⁸ m/s) = 1,50. Un indice est sans unité et supérieur ou égal à 1.', indice: 'n = frac(c|v) : divisez la célérité dans le vide par celle dans le milieu.' } },
    { id: 'lambda', titre: 'Longueur d’onde dans un milieu',
      texte: <>En entrant dans un milieu d’indice n, la longueur d’onde devient <strong>λ = {avecIndices('frac(λ0|n)')}</strong>, où λ0 est la longueur d’onde dans le vide. Une lumière de longueur d’onde <strong>λ0 = 600 nm</strong> dans le vide entre dans l’eau, d’indice <strong>n = 1,33</strong>.</>,
      tache: { type: 'num', q: 'Quelle est sa longueur d’onde dans l’eau, en nm ?', unite: 'nm', vrai: 600 / 1.33, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['λ = frac(λ0|n).', 'λ = frac(600 nm|1,33) = 451 nm.'],
        pieges: [[600 * 1.33, 'Vous avez multiplié λ0 par n : la longueur d’onde diminue dans un milieu d’indice supérieur à 1.']],
        expl: 'λ = frac(λ0|n) = frac(600 nm|1,33) = 451 nm : plus courte que dans le vide.', indice: 'Divisez λ0 par l’indice n.' } },
    { id: 'freq', titre: 'Et la fréquence ?',
      texte: <>Regardez les deux points jaunes : l’un est dans le vide, l’autre dans le milieu. La <strong>fréquence</strong> est celle de la source, qui impose le rythme d’oscillation de l’onde.</>,
      tache: { type: 'qcm', q: 'Quand l’onde passe du vide au milieu transparent, sa fréquence…', options: ['augmente, comme l’indice', 'diminue, comme la célérité', 'reste la même', 'est divisée par n'], bonne: 2,
        expl: 'La fréquence est imposée par la source et ne change pas ; c’est la longueur d’onde qui diminue, car la célérité diminue : λ = frac(v|f).', indice: 'Comparez le rythme d’oscillation des deux points jaunes.' } },
    { id: 'bilan', titre: 'Classer par énergie',
      retenirTitre: 'À retenir : l’indice d’un milieu', retenir: <><SvgIndiceCarte/><ul style={ULS}>
        <li><strong>n = {avecIndices('frac(c|v)')}</strong> et <strong>λ = {avecIndices('frac(λ0|n)')}</strong> : célérité et longueur d’onde sont divisées par n.</li>
        <li>La <strong>fréquence</strong> ne change pas à l’entrée dans le milieu.</li></ul></>,
      texte: <>Les photons ont des énergies très différentes selon le domaine. Placez le repère successivement dans plusieurs domaines et comparez les énergies.</>,
      tache: { type: 'qcm', q: 'Quel classement des domaines par énergie croissante des photons est correct ?', options: ['rayons X, visible, infrarouge, ondes radio', 'ondes radio, infrarouge, visible, rayons X', 'ondes radio, visible, infrarouge, rayons X', 'infrarouge, ondes radio, rayons X, visible'], bonne: 1,
        expl: 'L’énergie du photon croît quand la fréquence croît, donc quand la longueur d’onde décroît : ondes radio, infrarouge, visible, puis rayons X.', indice: 'E = h f : classez d’abord les domaines par longueur d’onde décroissante.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez repérer les domaines du spectre, relier fréquence, longueur d’onde et énergie d’un photon, distinguer rayonnements ionisants et non ionisants, et caractériser un milieu transparent par son indice. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  const nouveauDefi = type => {
    if (type === 'photon') setDefi({ genre: 'photon', d: M.tirageDefiPhoton(), l: 10 ** -6.5, verifie: false, corr: false });
    else setDefi({ genre: 'milieu', d: M.tirageDefiMilieu(), choix: null, verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierP = () => { const r = M.diagDefiPhoton(defi.d, defi.l); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterP(r.ok); };
  const verifierM = () => { const r = M.diagDefiMilieu(defi.d, defi.choix); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterM(r.ok); };
  const boutons = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const voletDefi = defi && (() => {
    if (defi.genre === 'photon') {
      const { eV, lambda } = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler la longueur d’onde pour obtenir un photon d’énergie donnée</div>
        <div style={{ ...lbl, marginBottom: 8 }}>On veut des photons d’énergie <strong>E = {nbs(eV, eV < 10 ? 1 : 0)}{NB}eV</strong>. Calculez la <strong>longueur d’onde dans le vide</strong> correspondante (h = 6,63×10⁻³⁴ J·s ; c = 3,00×10⁸ m/s ; 1 eV = 1,60×10⁻¹⁹ J), <strong>réglez-la</strong> avec le curseur ou le repère, puis cliquez sur « Vérifier ».</div>
        <DefiPhoton key={defi.d.cle} onVals={x => modifie({ l: x })}/>
        <IndiceDefi cache={false}>E = {avecIndices('frac(hc|λ)')}, donc λ = {avecIndices('frac(hc|E)')}, avec E en joules (E en eV × 1,60×10⁻¹⁹) et λ en mètres.</IndiceDefi>
        {boutons(verifierP, 'photon')}
        {retour(defi.ok, `✓ Correct : à ${M.nomEchelle(defi.l)}, les photons ont environ ${nbs(M.energieEV(defi.l), M.energieEV(defi.l) < 10 ? 1 : 0)} eV (${M.domaineDe(defi.l).nom}).`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`λ = frac(hc|E) = frac(6,63×10⁻³⁴ × 3,00×10⁸|${nbs(eV, eV < 10 ? 1 : 0)} × 1,60×10⁻¹⁹) ≈ `}<strong>{M.nomEchelle(lambda)}</strong> ({M.domaineDe(lambda).nom}). Votre réglage est {M.nomEchelle(defi.l)}.</div>}
      </div>);
    }
    const { l0, l, milieu } = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : identifier un milieu transparent par son indice</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une lumière de longueur d’onde <strong>{l0}{NB}nm</strong> dans le vide a une longueur d’onde de <strong>{l}{NB}nm</strong> dans un milieu transparent. Calculez son indice, puis choisissez le milieu : eau (1,33), verre (1,50), saphir (1,77) ou diamant (2,42).</div>
      <DefiMilieu key={defi.d.cle} d={defi.d}/>
      <div style={{ marginTop: 8 }}><Seg label="Milieu" valeur={defi.choix ?? ''} onChange={v => modifie({ choix: v })} options={M.MILIEUX.map(m => [m.id, m.nom])}/></div>
      <IndiceDefi cache={false}>n = {avecIndices('frac(c|v)')} = {avecIndices('frac(λ0|λ)')} : l’indice est le rapport de la longueur d’onde dans le vide à celle dans le milieu.</IndiceDefi>
      {boutons(verifierM, 'milieu')}
      {retour(defi.ok, `✓ Correct : n = ${nbs(l0 / l, 2)}, c’est ${milieu.nom === 'eau' ? 'de l’eau' : milieu.nom === 'verre' ? 'du verre' : milieu.nom === 'saphir' ? 'du saphir' : 'du diamant'}.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`n = frac(λ0|λ) = frac(${l0} nm|${l} nm) = `}<strong>{nbs(l0 / l, 2)}</strong> : milieu <strong>{milieu.nom}</strong> (n = {nbs(milieu.n, 2)}).</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Domaines du spectre</strong> : les limites (par exemple micro-ondes entre 1 mm et 1 m, visible de 400 à 780 nm, ultraviolet jusqu’à 10 nm) sont conventionnelles et varient selon les sources ; les domaines se recouvrent un peu dans la réalité.</li>
      <li><strong>Vide et air</strong> : la célérité dans l’air est très proche de c ; l’air est assimilé au vide (n = 1). On prend c = 3,00×10⁸ m/s et h = 6,63×10⁻³⁴ J·s.</li>
      <li><strong>Indices</strong> : valeurs usuelles arrondies, pour une lumière visible ; l’indice dépend un peu de la longueur d’onde (dispersion), ce qui n’est pas traité ici. Le milieu est supposé transparent, homogène et sans absorption.</li>
      <li><strong>Seuil d’ionisation</strong> : environ 10 eV est un ordre de grandeur ; l’énergie nécessaire pour arracher un électron dépend de l’atome ou de la molécule (de 4 à 25 eV environ). Une partie de l’ultraviolet est donc ionisante, le reste ne l’est pas.</li>
      <li><strong>Effets</strong> : pour un rayonnement non ionisant, l’effet dépend aussi de la puissance reçue et de la durée d’exposition ; les ultraviolets non ionisants peuvent provoquer des lésions photochimiques. Les usages affichés sont indicatifs.</li>
      <li><strong>Échelle logarithmique</strong> : chaque graduation multiplie la longueur d’onde par 1 000 ; les longueurs de l’animation de l’onde sont relatives (quatre longueurs d’onde du vide dans la zone de gauche).</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Déplacez le repère de la radio FM aux rayons gamma : comment évoluent la fréquence et l’énergie des photons ?</li>
        <li>À partir de quel domaine l’énergie dépasse-t-elle 10 eV ? Que devient le texte sous la scène ?</li>
        <li>Choisissez le diamant : combien de fois la longueur d’onde est-elle plus courte que dans le vide ?</li>
        <li>Changez de milieu avec la lumière verte : qu’est-ce qui ne change pas dans l’animation ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Dans le vide, toutes les ondes électromagnétiques se propagent à c ≈ 3,00×10⁸ m/s : λ = {avecIndices('frac(c|f)')}.</li>
        <li>On classe les ondes par longueur d’onde : radio, micro-ondes, infrarouge, visible, ultraviolet, X, gamma.</li>
        <li>Un photon a l’énergie E = h f = {avecIndices('frac(hc|λ)')} ; au-dessus d’environ 10 eV, le rayonnement est ionisant.</li>
        <li>Dans un milieu d’indice n = {avecIndices('frac(c|v)')} : λ = {avecIndices('frac(λ0|n)')} et la fréquence est inchangée.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .oem-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .oem-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .oem-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .oem-in { animation: oem-fondu 0.35s ease-out; } @keyframes oem-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Spectre électromagnétique : domaines, indice, photon et effets du rayonnement</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Quel point commun entre les ondes radio, la lumière et les rayons X ? Pourquoi les uns chauffent, les autres abîment les cellules ?</div>
      {!enExplore && <div className={`oem-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'photon' ? suiviP : suiviM}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['photon', 'Régler la longueur d’onde'], ['milieu', 'Identifier un milieu']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="oem-in" key="scene"><PanneauOem key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauOem cfg={{ logL: -6.26 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
