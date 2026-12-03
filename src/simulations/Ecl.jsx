import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./eclModele";
import { SceneEclairage } from "./EclScene";
import { SvgEfficaciteCarte, SvgUtileCarte, SvgCouleurCarte } from "./EclSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim, nbf } from "./exploAnim";

// ====================================================
// SIM 332 — « Sources d’éclairage : efficacité lumineuse et température de couleur » (terminale STL, SPCL, Ondes, séquence 6).
//  Une idée : une lampe se caractérise par son flux lumineux, son efficacité lumineuse (lm/W) et sa température de couleur (K). Un filament chaud rayonne surtout dans l’infrarouge : peu de lumière par watt.
//  Capacité visée (jamais affichée à l’élève) : identifier les caractéristiques d’une source d’éclairage artificielle (flux lumineux, efficacité lumineuse, température de couleur) à partir d’une documentation. Modèle : eclModele.js.
// ====================================================
const BLEU = '#a16207';
const SIM_ID = 332, CLE_GUIDE = 'ecl-guide-v1';
declarerDefis(SIM_ID, [['puissance', 'Régler la puissance pour obtenir un flux lumineux'], ['efficacite', 'Lire une documentation et calculer l’efficacité lumineuse']]);
const IDS = ['source', 'spectre', 'temp', 'eta', 'calcp', 'econo', 'tc', 'wien', 'doc', 'bilan', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => nbf(v, d);
const NB = ' ';
const DEF = {
  source: { T: 2800, montrerV: false, jauge: false },
  spectre: { T: 2800 },
  temp: { T: 2800, ctl: true, chips: ['Kr'] },
  eta: { T: 2800, jauge: false },
  calcp: { T: 3000, jauge: false },
  econo: { T: 3000, jauge: false },
  tc: { T: 2700, ctl: true, montrerV: false, jauge: false, chips: ['Tc'] },
  wien: { T: 4000, montrerV: false, jauge: false, chips: ['Tc'] },
  doc: { T: 4000, montrerV: false, jauge: false },
  bilan: { T: 6500, montrerV: false, jauge: false },
  fin: { T: 2800, ctl: true, chips: ['Kr', 'Tc'] },
};
const PRESETS = [[1900, 'Flamme 1 900 K'], [2700, 'Blanc chaud 2 700 K'], [2800, 'Filament 2 800 K'], [4000, 'Blanc neutre 4 000 K'], [5800, 'Surface du Soleil 5 800 K'], [6500, 'Blanc froid 6 500 K']];

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: BLEU }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: BLEU, touchAction: 'pan-y' }}/>
    </div>);
}
function phrase(T) {
  const lm = M.lambdaMaxNm(T);
  if (lm > 800) return 'Le maximum d’émission est dans l’infrarouge : la plus grande partie du rayonnement est invisible, donc perdue pour l’éclairage.';
  if (lm >= 400) return 'Le maximum d’émission est dans le visible : une grande partie du rayonnement est utile à l’œil.';
  return 'Le maximum d’émission est dans l’ultraviolet : une partie du rayonnement est invisible, de l’autre côté du visible.';
}

function PanneauEcl({ cfg, complet = false, onVals }) {
  const [T, setT] = useState(cfg.T ?? 2800), [tech, setTech] = useState('led'), [P, setP] = useState(10);
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const ctl = complet || cfg.ctl, chips = complet ? ['T', 'lam', 'Kr', 'Tc', 'lampe'] : (cfg.chips || []);
  const chT = x => { setT(x); onVals && onVals({ T: x }); };
  const kr = M.efficaciteRayonnement(T), tc = M.TECHNOS.find(x => x.id === tech);
  const aria = `Un filament à ${nbs(T)} kelvins rayonne ; ses photons visibles sont pleins, les invisibles sont vides. À droite, son spectre d’émission, la courbe de sensibilité de l’œil et la partie utile pour l’œil. Efficacité lumineuse du rayonnement : ${nbs(kr)} lumens par watt rayonné.`;
  const items = [];
  if (chips.includes('T')) items.push(['Température', `${nbs(T)}${NB}K`, BLEU]);
  if (chips.includes('lam')) items.push(['Maximum d’émission λmax', `${nbs(M.lambdaMaxNm(T))}${NB}nm`, '#b45309']);
  if (chips.includes('Kr')) items.push(['Lumens par watt rayonné', `${nbs(kr)}${NB}lm/W`, '#15803d']);
  if (chips.includes('Tc')) items.push(['Température de couleur', `${nbs(T)}${NB}K · ${M.categorieTc(T)}`, '#334155']);
  if (chips.includes('lampe')) { items.push([`Flux d’une lampe ${tc.nom} de ${nbs(P, 1)}${NB}W`, `${nbs(tc.eta * P)}${NB}lm`, '#a16207']); items.push([`Puissance pour 1 000 lm (${tc.nom})`, `${nbs(1000 / tc.eta, 1)}${NB}W`, '#dc2626']); }
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneEclairage T={T} t={lec.t} etroit={etroit} montrerV={cfg.montrerV !== false} jauge={cfg.jauge !== false} aria={aria}/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, BLEU)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      {complet && <div style={{ marginTop: 10 }}><Seg label="Exemples de températures" valeur={PRESETS.some(p => p[0] === T) ? T : 0} onChange={chT} options={PRESETS}/></div>}
      {complet && <div style={{ marginTop: 10 }}><Seg label="Technologie de lampe (ordre de grandeur)" valeur={tech} onChange={setTech} options={M.TECHNOS.map(x => [x.id, `${x.nom} ${x.eta} lm/W`])}/></div>}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
        {ctl && <Curseur id="ecl-T" label="Température de la source" min={M.T_MIN_E} max={M.T_MAX_E} step={50} val={T} onChange={chT} fmt={x => `${nbs(x)} K`}/>}
        {complet && <Curseur id="ecl-P" label="Puissance électrique de la lampe" min={1} max={100} step={0.5} val={P} onChange={setP} fmt={x => `${nbs(x, 1)} W`}/>}
      </div>
      {items.length > 0 && <Chips items={items}/>}
      {complet && <div role="status" aria-live="polite" style={{ maxWidth: 920, margin: '8px auto 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{phrase(T)}</div>}
    </div>);
}

// ---------- défis ----------
function DefiPuiss({ d, onVals }) {
  const [P, setP] = useState(20), racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const phi = d.techno.eta * P;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneEclairage T={2800} t={lec.t} etroit={etroit} ampouleSeule couleurFixe={[255, 214, 170]} lumiere={Math.max(0.25, Math.min(1, Math.log10(1 + phi) / 3.3))} etiquette={`Lampe ${d.techno.nom} · ${nbs(d.techno.eta)} lm/W · ${nbs(P, 1)} W`} aria={`Lampe ${d.techno.nom} d’efficacité lumineuse ${d.techno.eta} lumens par watt, dont on règle la puissance électrique.`}/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="ecl-Pd" label="Puissance électrique" min={M.P_MIN_D} max={M.P_MAX_D} step={0.5} val={P} onChange={x => { setP(x); onVals(x); }} fmt={x => `${nbs(x, 1)} W`}/></div>
    </div>);
}
function DefiDoc({ d }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneEclairage T={d.Tc} t={lec.t} etroit={etroit} ampouleSeule couleurFixe={M.couleurTc(d.Tc)} etiquette="Lampe étudiée" aria="Une lampe allumée dont la documentation donne le flux lumineux, la puissance électrique et la température de couleur."/>
      <div style={{ marginTop: 8, maxWidth: 420, padding: '10px 12px', borderRadius: 10, border: '1.5px solid #94a3b8', background: '#f8fafc', fontSize: 14, lineHeight: 1.7, color: KIT.txt }}>
        <strong>Documentation</strong><br/>Flux lumineux : {nbs(d.phi)}{NB}lm<br/>Puissance électrique : {nbs(d.P, d.P % 1 ? 1 : 0)}{NB}W<br/>Température de couleur : {nbs(d.Tc)}{NB}K
      </div>
    </div>);
}

export function SimulationEcl() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviP, noterP] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('puissance');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'source', titre: 'La lumière d’un filament',
      texte: <>Le filament d’une lampe à incandescence est un corps chaud, ici à <strong>2 800 K</strong>. Il émet des <strong>photons</strong> : pleins s’ils sont <strong>visibles</strong>, vides s’ils sont <strong>invisibles</strong> (infrarouge ou ultraviolet). Regardez leur répartition.</>,
      tache: { type: 'qcm', q: 'À 2 800 K, la plus grande partie du rayonnement du filament est…', options: ['visible, donc vue par l’œil', 'ultraviolette, donc invisible', 'infrarouge, donc invisible', 'absorbée par le verre de l’ampoule'], bonne: 2,
        expl: 'Le maximum d’émission d’un corps à 2 800 K est vers 1,0 µm, dans l’infrarouge (loi de Wien) : la plupart des photons sont invisibles.', indice: 'Comptez les photons pleins (visibles) et les photons vides (invisibles) autour de l’ampoule.' } },
    { id: 'spectre', titre: 'Ce que l’œil utilise',
      texte: <>Le spectre d’émission du filament (courbe orange) est superposé à la <strong>sensibilité de l’œil V(λ)</strong> (pointillés bleus). La zone <strong>jaune</strong> est la partie du rayonnement réellement utile pour l’éclairage : l’émission pondérée par la sensibilité de l’œil.</>,
      tache: { type: 'qcm', q: 'Pourquoi cette lampe produit-elle peu de lumière pour la puissance qu’elle rayonne ?', options: ['elle n’émet que du rouge', 'sa lumière n’est pas blanche', 'son rayonnement est trop intense pour l’œil', 'son rayonnement est surtout invisible'], bonne: 3,
        expl: 'La zone utile (jaune) est très petite par rapport à l’aire sous la courbe : l’essentiel de la puissance rayonnée est de l’infrarouge, qui chauffe mais n’éclaire pas.', indice: 'Comparez l’aire jaune à l’aire totale sous la courbe orange.' } },
    { id: 'temp', titre: 'Chauffer davantage',
      texte: <>Avec le curseur, <strong>augmentez la température</strong> de la source, de 2 800 K jusqu’à environ 5 800 K (la surface du Soleil), et observez les photons, la zone jaune et la jauge : elle donne les <strong>lumens obtenus par watt rayonné</strong>.</>,
      tache: { type: 'qcm', q: 'Quand la température passe de 2 800 K à 5 800 K, les lumens obtenus par watt rayonné…', options: ['diminuent', 'ne changent presque pas', 'augmentent beaucoup', 'deviennent nuls'], bonne: 2,
        expl: 'Plus la température est élevée, plus le maximum d’émission se rapproche du visible et plus la zone utile grandit : environ 15 lm/W rayonné à 2 800 K, environ 90 lm/W à 5 800 K.', indice: 'Regardez la jauge en déplaçant le curseur.' } },
    { id: 'eta', titre: 'L’efficacité lumineuse d’une lampe',
      retenirTitre: 'À retenir : le rayonnement utile pour l’œil', retenir: <><SvgUtileCarte/><ul style={ULS}>
        <li>L’œil n’utilise que la partie visible du rayonnement, pondérée par V(λ).</li>
        <li>Un filament peu chaud rayonne surtout de l’<strong>infrarouge</strong> : peu de lumière pour la puissance consommée.</li></ul></>,
      texte: <>Une lampe se caractérise par son <strong>efficacité lumineuse</strong> : le flux lumineux produit par watt <strong>consommé</strong>, <strong>ηlum = {avecIndices('frac(φlum|Pélec)')}</strong>, en <strong>lm·W⁻¹</strong>. Une lampe de bureau produit un flux lumineux de <strong>840 lm</strong> en consommant <strong>12 W</strong>.</>,
      tache: { type: 'num', q: 'Quelle est son efficacité lumineuse, en lm/W ?', unite: 'lm/W', vrai: 840 / 12, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['ηlum = frac(φlum|Pélec).', 'ηlum = frac(840 lm|12 W) = 70 lm·W⁻¹.'],
        pieges: [[12 / 840, 'Vous avez inversé le rapport : c’est le flux lumineux divisé par la puissance électrique.'], [840 * 12, 'Vous avez multiplié le flux par la puissance : il faut les diviser.']],
        expl: 'ηlum = frac(φlum|Pélec) = frac(840 lm|12 W) = 70 lm·W⁻¹.', indice: 'Divisez le flux lumineux (en lm) par la puissance électrique (en W).' } },
    { id: 'calcp', titre: 'Quelle puissance consommer ?',
      texte: <>Une lampe a une efficacité lumineuse <strong>ηlum = 75 lm/W</strong>. On veut obtenir un flux lumineux <strong>φlum = 1 200 lm</strong>.</>,
      tache: { type: 'num', q: 'Quelle puissance électrique doit-elle consommer, en W ?', unite: 'W', vrai: 1200 / 75, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['ηlum = frac(φlum|Pélec), donc Pélec = frac(φlum|ηlum).', 'Pélec = frac(1 200 lm|75 lm·W⁻¹) = 16 W.'],
        pieges: [[1200 * 75, 'Vous avez multiplié le flux par l’efficacité : la puissance cherchée est le flux divisé par l’efficacité.'], [75 / 1200, 'Vous avez inversé le rapport : Pélec = frac(φlum|ηlum).']],
        expl: 'Pélec = frac(φlum|ηlum) = frac(1 200 lm|75 lm·W⁻¹) = 16 W.', indice: 'Isolez Pélec dans ηlum = frac(φlum|Pélec).' } },
    { id: 'econo', titre: 'Comparer deux technologies',
      retenirTitre: 'À retenir : l’efficacité lumineuse', retenir: <><SvgEfficaciteCarte/><ul style={ULS}>
        <li><strong>ηlum = {avecIndices('frac(φlum|Pélec)')}</strong>, en lm·W⁻¹ : le flux lumineux obtenu par watt consommé.</li>
        <li>À flux lumineux égal, plus ηlum est grande, moins l’énergie consommée est grande.</li></ul></>,
      texte: <>Deux lampes produisent le même flux lumineux, <strong>1 200 lm</strong>. La lampe A a une efficacité lumineuse de <strong>12 lm/W</strong>, la lampe B de <strong>100 lm/W</strong>. B reste allumée pendant <strong>500 h</strong>.</>,
      tache: { type: 'num', q: 'Quelle énergie la lampe B consomme-t-elle pendant ces 500 h, en kWh ?', unite: 'kWh', vrai: 1200 / 100 * 500 / 1000, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['Pélec = frac(φlum|ηlum) = frac(1 200 lm|100 lm·W⁻¹) = 12 W.', 'E = Pélec × durée = 12 W × 500 h = 6 000 Wh = 6 kWh.'],
        pieges: [[1200 / 12 * 500 / 1000, 'Vous avez calculé l’énergie de la lampe A (12 lm/W) : on demande celle de la lampe B.'], [1200 / 100 * 500, 'Vous avez gardé le résultat en Wh : il est demandé en kWh (1 kWh = 1 000 Wh).']],
        expl: 'Pélec = frac(1 200 lm|100 lm·W⁻¹) = 12 W ; E = 12 W × 500 h = 6 000 Wh = 6 kWh.', indice: 'Calculez d’abord la puissance de B, puis multipliez par la durée et convertissez en kWh.' } },
    { id: 'tc', titre: 'La température de couleur',
      texte: <>La <strong>température de couleur</strong> d’une lampe est la température du <strong>corps noir</strong> dont la couleur est la plus proche de celle de la lampe. Déplacez le curseur : la couleur de la lumière change. Au-dessous de 3 300 K, on parle de blanc <strong>chaud</strong> ; au-dessus de 5 300 K, de blanc <strong>froid</strong>.</>,
      tache: { type: 'qcm', q: 'Une lampe porte l’indication « 2 700 K ». Quelle lumière donne-t-elle ?', options: ['une lumière blanche bleutée, dite froide', 'une lumière jaune orangé, dite chaude', 'une lumière verte', 'une lumière rouge vif'], bonne: 1,
        expl: 'Une température de couleur de 2 700 K correspond à un blanc chaud, jaune orangé, comme celui d’un filament. Les valeurs élevées (6 500 K) donnent un blanc bleuté, dit froid.', indice: 'Placez le curseur à 2 700 K et regardez la couleur de l’ampoule.' } },
    { id: 'wien', titre: 'Un lien avec la loi de Wien',
      texte: <>Plus la température de couleur est élevée, plus la lumière est bleutée : c’est la loi de Wien, <strong>λmax × T = 2,898×10⁻³ m·K</strong>. On suppose qu’une lampe émet comme un corps noir à sa température de couleur, <strong>4 000 K</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde de son maximum d’émission, en nm ?', unite: 'nm', vrai: 2.898e-3 / 4000 * 1e9, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['λmax = frac(B|T).', 'λmax = frac(2,898×10⁻³ m·K|4 000 K) = 7,2×10⁻⁷ m, soit 7,2×10² nm.'],
        pieges: [[2.898e-3 / 4000, 'Vous avez gardé le résultat en mètres : il est demandé en nanomètres (1 nm = 10⁻⁹ m).'], [2.898e-3 / 4000 * 1e6, 'Vous avez donné le résultat en micromètres : il est demandé en nanomètres.']],
        expl: 'λmax = frac(2,898×10⁻³ m·K|4 000 K) = 7,2×10⁻⁷ m = 7,2×10² nm : à la limite du rouge, car le filament émet aussi beaucoup d’infrarouge.', indice: 'λmax = frac(B|T), avec T en kelvins, puis convertissez en nanomètres (1 nm = 10⁻⁹ m).' } },
    { id: 'doc', titre: 'Lire une documentation',
      retenirTitre: 'À retenir : la température de couleur', retenir: <><SvgCouleurCarte/><ul style={ULS}>
        <li>La température de couleur, en kelvins, indique la <strong>couleur de la lumière</strong> (chaude ou froide).</li>
        <li>Elle ne dit rien de la chaleur de la lampe ni de son efficacité.</li></ul></>,
      texte: <>La documentation d’une lampe indique : <strong>flux lumineux 1 140 lm</strong> ; <strong>puissance électrique 19 W</strong> ; <strong>température de couleur 2 700 K</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’efficacité lumineuse de cette lampe, en lm/W ?', unite: 'lm/W', vrai: 60, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['ηlum = frac(φlum|Pélec).', 'ηlum = frac(1 140 lm|19 W) = 60 lm·W⁻¹.'],
        pieges: [[2700, 'Vous avez donné la température de couleur : l’efficacité lumineuse est le flux lumineux divisé par la puissance électrique.'], [19 / 1140, 'Vous avez inversé le rapport.']],
        expl: 'ηlum = frac(1 140 lm|19 W) = 60 lm·W⁻¹ ; 2 700 K est la température de couleur, pas l’efficacité.', indice: 'Repérez dans la documentation le flux lumineux (lm) et la puissance électrique (W).' } },
    { id: 'bilan', titre: 'Quelle caractéristique ?',
      texte: <>Une documentation de lampe donne trois grandeurs : le <strong>flux lumineux</strong> (lm), l’<strong>efficacité lumineuse</strong> (lm·W⁻¹) et la <strong>température de couleur</strong> (K). Vous choisissez une lampe pour une chambre, avec une ambiance chaleureuse.</>,
      tache: { type: 'qcm', q: 'Quelle caractéristique renseigne sur la couleur de la lumière émise ?', options: ['le flux lumineux, en lm', 'l’efficacité lumineuse, en lm/W', 'la température de couleur, en K', 'la puissance électrique, en W'], bonne: 2,
        expl: 'La température de couleur décrit la couleur de la lumière. Le flux lumineux mesure la quantité de lumière, l’efficacité lumineuse le rendement en lumière de la puissance consommée.', indice: 'Une seule des trois grandeurs se mesure en kelvins et se lit à la couleur de la lumière.' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez lire une documentation de lampe (flux lumineux, efficacité lumineuse, température de couleur), calculer une efficacité ou une puissance, et expliquer pourquoi un filament est peu efficace. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  const nouveauDefi = type => {
    if (type === 'puissance') setDefi({ genre: 'puissance', d: M.tirageDimension(), P: 20, verifie: false, corr: false });
    else setDefi({ genre: 'efficacite', d: M.tirageDoc(), saisie: '', verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierP = () => { const r = M.diagDimension(defi.d, defi.P); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterP(r.ok); };
  const verifierE = () => { const r = M.diagDoc(defi.d, defi.saisie); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterE(r.ok); };
  const boutons = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const voletDefi = defi && (() => {
    if (defi.genre === 'puissance') {
      const { techno, phi, P } = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler la puissance pour obtenir un flux lumineux</div>
        <div style={{ ...lbl, marginBottom: 8 }}>La documentation d’une lampe à {techno.nom} indique une efficacité lumineuse de <strong>{nbs(techno.eta)} lm/W</strong>. On veut obtenir un flux lumineux de <strong>{nbs(phi)} lm</strong>. Calculez la <strong>puissance électrique</strong> nécessaire, <strong>réglez-la</strong> avec le curseur, puis cliquez sur « Vérifier ».</div>
        <DefiPuiss key={defi.d.cle} d={defi.d} onVals={x => modifie({ P: x })}/>
        <IndiceDefi cache={false}>ηlum = {avecIndices('frac(φlum|Pélec)')}, donc Pélec = {avecIndices('frac(φlum|ηlum)')}, avec φlum en lm et ηlum en lm·W⁻¹.</IndiceDefi>
        {boutons(verifierP, 'puissance')}
        {retour(defi.ok, `✓ Correct : ${nbs(defi.P, 1)} W donnent environ ${nbs(defi.P * techno.eta)} lm.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`Pélec = frac(φlum|ηlum) = frac(${nbs(phi)} lm|${nbs(techno.eta)} lm·W⁻¹) = `}<strong>{nbs(P, 1)} W</strong>. Votre réglage est {nbs(defi.P, 1)} W.</div>}
      </div>);
    }
    const { phi, P, eta } = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : lire une documentation et calculer l’efficacité lumineuse</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Voici la documentation d’une lampe. Calculez son <strong>efficacité lumineuse</strong>, en lm/W.</div>
      <DefiDoc key={defi.d.cle} d={defi.d}/>
      <div style={{ marginTop: 8, maxWidth: 260 }}>
        <label htmlFor="ecl-saisie" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Efficacité lumineuse (lm/W)</label>
        <input id="ecl-saisie" type="text" inputMode="decimal" value={defi.saisie} onChange={e => modifie({ saisie: e.target.value })} placeholder="ex. 70" style={{ font: 'inherit', fontSize: 16, padding: '8px 10px', minHeight: 42, borderRadius: 10, border: `1px solid ${KIT.bord}`, width: '100%', boxSizing: 'border-box' }}/>
      </div>
      <IndiceDefi cache={false}>ηlum = {avecIndices('frac(φlum|Pélec)')} : repérez le flux lumineux (lm) et la puissance électrique (W). La température de couleur n’intervient pas.</IndiceDefi>
      {boutons(verifierE, 'efficacite')}
      {retour(defi.ok, `✓ Correct : ηlum ≈ ${nbs(eta, 0)} lm/W.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`ηlum = frac(φlum|Pélec) = frac(${nbs(phi)} lm|${nbs(P, P % 1 ? 1 : 0)} W) = `}<strong>{nbs(eta, 0)} lm/W</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Source</strong> : le filament est modélisé comme un corps noir à la température T (kelvins), tracé avec la loi de Planck (non exigible). La jauge « lumens par watt rayonné » est calculée avec la courbe V(λ) de l’œil de jour (K = 683 lm/W) : environ 15 lm/W à 2 800 K, 92 lm/W à 5 800 K, maximum d’environ 95 lm/W vers 6 600 K. C’est la limite de ce modèle de source à spectre continu et non un record pour une lampe.</li>
      <li><strong>Puissance rayonnée et puissance consommée</strong> : la jauge ne donne que le rayonnement ; l’efficacité lumineuse d’une lampe réelle, ηlum = {avecIndices('frac(φlum|P)')}élec, est plus faible (pertes de chaleur, conversion électrique). Les photons dessinés sont une image symbolique.</li>
      <li><strong>Technologies de lampes</strong> (incandescence 12 lm/W, halogène 20, fluocompacte 60, LED 100) : ordres de grandeur annoncés pour comparer ; ils varient beaucoup d’un modèle à l’autre et ont évolué avec le temps.</li>
      <li><strong>Température de couleur</strong> : température du corps noir de couleur la plus proche ; classes usuelles, chaud (moins de 3 300 K), neutre (de 3 300 à 5 300 K), froid (plus de 5 300 K). Pour une lampe réelle (LED, fluocompacte), le spectre n’est pas celui d’un corps noir : le lien avec la loi de Wien est une approximation. La couleur affichée dépend de l’écran.</li>
      <li><strong>Calcul de l’énergie</strong> : puissance constante pendant la durée d’allumage.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Chauffez la source de 2 000 K à 6 500 K : comment évoluent la couleur, la zone jaune et la jauge ?</li>
        <li>À quelle température la zone utile est-elle maximale ? Où est alors le maximum d’émission ?</li>
        <li>Comparez la puissance nécessaire pour 1 000 lm avec une lampe à incandescence et une lampe à LED.</li>
        <li>Placez la source à 2 700 K, puis à 6 500 K : laquelle donne une lumière « chaude » ? Que devient λmax ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Efficacité lumineuse : ηlum = {avecIndices('frac(φlum|P)')}élec, en lm·W⁻¹ ; à flux égal, une lampe plus efficace consomme moins.</li>
        <li>Un filament rayonne surtout de l’infrarouge : la partie utile pour l’œil est petite.</li>
        <li>La température de couleur (en K) décrit la couleur de la lumière : basse = chaude, élevée = froide.</li>
        <li>Une documentation de lampe donne le flux lumineux (lm), la puissance (W) et la température de couleur (K).</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ecl-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ecl-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .ecl-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .ecl-in { animation: ecl-fondu 0.35s ease-out; } @keyframes ecl-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Sources d’éclairage : efficacité lumineuse et température de couleur</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi a-t-on abandonné les lampes à filament ? Que disent les chiffres écrits sur l’emballage d’une lampe ?</div>
      {!enExplore && <div className={`ecl-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'puissance' ? suiviP : suiviE}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['puissance', 'Régler la puissance'], ['efficacite', 'Lire une documentation']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="ecl-in" key="scene"><PanneauEcl key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauEcl cfg={{ T: 2800 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
