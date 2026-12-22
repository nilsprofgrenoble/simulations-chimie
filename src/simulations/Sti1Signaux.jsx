import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, coordSvg, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1SignauxModele";
import { Oscillo, Multimetre, BoutonsReglage } from "./Sti2dAppareils";
import { SceneRetro, SchemaRetro, Chronogramme, DeuxRetros, givre, SvgCartePeriode, SvgCarteMoy, SvgCarteComposantes, SvgCarteEff, SvgCarteReglages, SvgCarteSinus,
  ORANGE, BLEU, VERT, VIOLET, ROUGE } from "./Sti1SignauxScenes";

// ====================================================
// SIM 472 — « Signaux périodiques : valeur moyenne, valeur efficace » (première STI2D, « Énergie électrique »).
//  Capacités et modèle : en-tête de sti1SignauxModele.js. Un rétroviseur dégivrant alimenté par des créneaux de tension.
//  Notations (ordre d'apparition) : R (Ω), u(t) (V), T (s), f (Hz), U_max (V), U_moy (V), P (W), P_moy (W), U_eff (V).
// ====================================================
const { NB, nbf } = M;
const SIM_ID = 472, CLE = 'sti1-signaux-p1';
declarerDefis(SIM_ID, [['frequence', 'Lire une période, calculer une fréquence'], ['moyenne', 'Valeur moyenne d’un créneau'], ['reglage', 'Choisir le réglage du multimètre']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const Um = <>U<sub>moy</sub></>, Ue = <>U<sub>eff</sub></>, Ux = <>U<sub>max</sub></>;
const mU = i => <msub><mi>U</mi><mtext>{i}</mtext></msub>;

const F_F = <Formule><mi>f</mi><mo>=</mo><mfrac><mn>1</mn><mi>T</mi></mfrac></Formule>;
const F_P = <Formule><mi>P</mi><mo>=</mo><mfrac><msup><mi>U</mi><mn>2</mn></msup><mi>R</mi></mfrac></Formule>;
const F_PMOY = <Formule><msub><mi>P</mi><mtext>moy</mtext></msub><mo>=</mo><mfrac><msubsup><mi>U</mi><mtext>eff</mtext><mn>2</mn></msubsup><mi>R</mi></mfrac></Formule>;
const F_SIN = <Formule>{mU('eff')}<mo>=</mo><mfrac>{mU('max')}<msqrt><mn>2</mn></msqrt></mfrac></Formule>;

const RALENTI = 3.2;                                               // une période de 2,0 ms dure 3,2 s à l'écran (1 600 fois plus lent)
const S = M.RETRO, voie = (s, o = {}) => ({ trace: tm => M.trace(s, tm), cal: 5, ...o });
const enMs = pts => pts.map(([t, v]) => [t * 1000, v]);
const auCarre = (pts, r = M.R) => pts.map(([t, v]) => [t, v * v / r]);
// Aire qui s'étale : 0 = rectangle haut et étroit, 1 = même aire sur toute la période
const etale = t => { const x = t % 7; const y = x < 1.2 ? 0 : x < 3.4 ? (x - 1.2) / 2.2 : 1; return y * y * (3 - 2 * y); };

export function SimulationSignauxSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviF, noterF] = useCompteurDefi(), [suiviM, noterM] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [posDC, setPosDC] = useState('off'), [posEff, setPosEff] = useState('dc'), [uc, setUc] = useState(3);
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 0.4);
  const nT = tg / RALENTI, x = nT % 1, part = S.ton / S.T, ferme = x < part;
  const ph = (Math.floor(nT) * part + Math.min(x, part)) * RALENTI;   // les charges n'avancent que lorsque l'interrupteur est fermé
  const spot = (nT * S.T) % (2 * S.T);
  const curseurU = (
    <label style={{ ...lbl, display: 'block', fontWeight: 700, marginTop: 8 }}>Tension continue U = {nbf(uc, 1)}{NB}V
      <input type="range" min="0" max="12" step="0.5" value={uc} aria-label="Tension continue du deuxième rétroviseur, en volts" onChange={ev => setUc(+ev.target.value)} style={{ width: '100%', minHeight: 36 }}/></label>);
  const ETAPES = [
    { id: 'reel', titre: 'Un rétroviseur qui dégivre',
      texte: <>En hiver, une <strong>résistance chauffante</strong> collée derrière la vitre fait fondre le givre. Entre la batterie de 12{NB}V et la résistance, un <strong>interrupteur électronique</strong> s’ouvre et se ferme des centaines de fois par seconde. Ici, le mouvement est très ralenti.{etroit && <div style={{ marginTop: 8 }}><SceneRetro g={givre(6, tg)} chauffe={ferme ? 1 : 0} etroit/></div>}</>,
      tache: { type: 'qcm', q: 'Observez le schéma. Quelle est la tension u(t) aux bornes de la résistance ?', ordreFixe: true, bonne: 1,
        options: ['12 V en permanence, puisque la batterie ne change pas', '12 V si l’interrupteur est fermé, 0 V s’il est ouvert', '0 V si l’interrupteur est fermé, 12 V s’il est ouvert'],
        expl: 'Interrupteur fermé, la résistance est reliée à la batterie : u = 12 V. Ouvert, aucun courant ne la traverse : u = 0 V. La tension est en créneaux.',
        indice: 'Quand la résistance est-elle reliée aux deux bornes de la batterie ?' } },
    { id: 'brancher', titre: 'Brancher l’oscilloscope',
      texte: <>u(t) change trop vite pour être suivie à l’œil. Un <strong>oscilloscope</strong> dessine la tension au cours du temps. Comme un voltmètre, il a une borne <strong>COM</strong>. La notation u(t) désigne la tension à chaque instant : la valeur <strong>instantanée</strong>.</>,
      tache: { type: 'qcm', q: 'Comment le brancher pour voir u(t) ?', ordreFixe: true, bonne: 2,
        options: ['En série avec la résistance, pour que le courant le traverse', 'Aux bornes de la batterie, là où la tension est produite', 'Aux bornes de la résistance, COM à la base de la flèche'],
        expl: 'L’oscilloscope mesure une tension : il se branche en dérivation. La borne COM va à la base de la flèche de u(t), l’entrée de la voie 1 à sa pointe.',
        indice: 'La flèche bleue montre les deux points entre lesquels on mesure.' } },
    { id: 'periode', titre: 'Lire la période',
      texte: <>La tension répète toujours le même motif : elle est <strong>périodique</strong>. La <strong>période</strong> T est la durée d’un motif. À l’écran, un grand carreau s’appelle une division (div). Le réglage est écrit en bas : 0,5{NB}ms par division horizontale.</>,
      tache: { type: 'num', q: 'Période T de la tension', unite: 'ms', vrai: 2, tol: 0.03, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Entre deux montées de la courbe, on compte 4 divisions.', 'T = 4 × 0,5 = 2,0 ms.'],
        pieges: [[4, 'C’est le nombre de divisions : multipliez par la durée d’une division.'], [0.5, 'C’est la durée du niveau haut, pas celle du motif complet.'], [1.5, 'C’est la durée du niveau bas, pas celle du motif complet.'], [5, 'C’est la durée de tout l’écran.']],
        expl: 'T = 4 × 0,5 = 2,0 ms.', indice: 'Comptez les divisions entre deux montées de la courbe, puis multipliez par 0,5 ms.' } },
    { id: 'frequence', titre: 'Calculer la fréquence',
      texte: <>La <strong>fréquence</strong> f est le nombre de périodes par seconde, en hertz (Hz) :{F_F}T doit être en <strong>secondes</strong> : 2,0{NB}ms = 0,0020{NB}s.</>,
      tache: { type: 'num', q: 'Fréquence f de la tension', unite: 'Hz', vrai: 500, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['T = 2,0 ms = 0,0020 s.', 'f = frac(1|T) = frac(1|0,0020) = 500 Hz.'],
        pieges: [[0.5, 'T est restée en millisecondes : convertissez en secondes.'], [0.002, 'C’est la période en secondes : il faut calculer 1 divisé par T.']],
        expl: 'f = 500 Hz : l’interrupteur se ferme 500 fois par seconde.', indice: 'Divisez 1 par 0,0020.' } },
    { id: 'niveaux', titre: 'Niveau haut et durée',
      retenirTitre: 'Période et fréquence', retenir: <><SvgCartePeriode/>{F_F}<ul style={ULS}><li>T en secondes, f en hertz.</li></ul></>,
      texte: <>Lisez maintenant la <strong>valeur maximale</strong> {Ux} et la durée pendant laquelle la tension garde cette valeur, à chaque période. Une petite graduation verticale vaut un cinquième de division, donc 1{NB}V.</>,
      tache: { type: 'qcm', q: 'Que lit-on sur l’écran ?', ordreFixe: true, bonne: 0,
        options: ['U_max = 12 V, pendant 0,50 ms à chaque période', 'U_max = 2,4 V, pendant 1,0 ms à chaque période', 'U_max = 12 V, pendant 1,5 ms à chaque période'],
        expl: 'Le niveau haut est à 2,4 divisions du zéro : 2,4 × 5 = 12 V. Il dure 1 division, soit 0,50 ms.',
        indice: 'Comptez les divisions à partir du repère 0, puis utilisez 5 V par division et 0,5 ms par division.' } },
    { id: 'moyenne', titre: 'La valeur moyenne',
      texte: <>La <strong>valeur moyenne</strong> {Um} est la hauteur du rectangle qui a la <strong>même aire</strong> que la courbe, étalé sur toute une période. Aire d’un rectangle : hauteur × largeur. Ici, le rectangle orange mesure 12{NB}V sur 0,50{NB}ms, et la période dure 2,0{NB}ms.</>,
      tache: { type: 'num', q: 'Valeur moyenne U_moy de la tension', unite: 'V', vrai: 3, tol: 0.02, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Aire du rectangle orange : 12 × 0,50 = 6,0 V·ms.', 'Même aire étalée sur T = 2,0 ms : U_moy × 2,0 = 6,0.', 'U_moy = frac(12 × 0,50|2,0) = 3,0 V.'],
        pieges: [[6, 'C’est l’aire du rectangle orange : divisez-la par la période.'], [4, 'Divisez par la période complète (2,0 ms), pas par la durée du niveau bas.'], [9, 'Le niveau haut dure 0,50 ms, pas 1,5 ms.']],
        expl: 'U_moy = 6,0 V·ms divisés par 2,0 ms = 3,0 V. Regardez le rectangle s’étaler : son aire ne change pas.', indice: 'Calculez l’aire du rectangle orange, puis divisez-la par la période.' } },
    { id: 'dc', titre: 'Le multimètre confirme',
      retenirTitre: 'Valeur moyenne', retenir: <><SvgCarteMoy/><ul style={ULS}><li>Valeur moyenne : aire sous la courbe pendant une période, divisée par la période.</li></ul></>,
      texte: <>On branche un <strong>multimètre</strong> aux bornes de la résistance. Son commutateur a trois réglages de tension. Le réglage <strong>V{NB}DC</strong> mesure la valeur moyenne. On a trouvé {Um} = 3,0{NB}V par le calcul.<div style={{ marginTop: 8 }}><BoutonsReglage position={posDC} regler={setPosDC}/></div></>,
      tache: { type: 'action', ok: posDC === 'dc', consigne: posDC === 'dc' ? `L’appareil affiche 3,00${NB}V : la mesure confirme le calcul.` : 'Tournez le commutateur sur V DC et lisez la valeur affichée.' } },
    { id: 'composantes', titre: 'Deux composantes',
      texte: <>Une tension périodique est la somme d’une <strong>composante continue</strong>, constante et égale à la valeur moyenne, et d’une <strong>composante alternative</strong>, dont la valeur moyenne est nulle. Exemple plus facile à lire : la tension d’une alimentation qui ondule entre 2{NB}V et 10{NB}V.</>,
      tache: { type: 'qcm', q: 'Quelles sont les composantes de cette tension ?', ordreFixe: true, bonne: 1,
        options: ['Continue : 10 V ; alternative : elle varie entre 0 V et 8 V', 'Continue : 6 V ; alternative : elle varie entre −4 V et +4 V', 'Continue : 2 V ; alternative : elle varie entre 0 V et 10 V'],
        expl: 'La courbe oscille autour de 6 V, à mi-hauteur entre 2 et 10 V. En retirant 6 V, il reste une sinusoïde entre −4 V et +4 V.',
        indice: 'Autour de quelle valeur la courbe oscille-t-elle ? Retirez-la à 10 V, puis à 2 V.' } },
    { id: 'puissance', titre: 'La puissance reçue',
      retenirTitre: 'Deux composantes', retenir: <><SvgCarteComposantes/><ul style={ULS}><li>Composante continue : la valeur moyenne.</li><li>Composante alternative : ce qui reste, de valeur moyenne nulle.</li></ul></>,
      texte: <>Retour au rétroviseur. La loi d’Ohm (U = R × I) et P = U × I donnent la puissance reçue par une résistance :{F_P}Interrupteur ouvert, P = 0{NB}W. Interrupteur fermé, U = 12{NB}V et R = 6,0{NB}Ω.</>,
      tache: { type: 'num', q: 'Puissance P reçue, interrupteur fermé', unite: 'W', vrai: 24, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : P = frac(U²|R).', 'Application numérique : P = frac(12²|6,0) = frac(144|6,0) = 24 W.'],
        pieges: [[2, 'C’est l’intensité, en ampères : la tension est au carré dans la formule.'], [4, 'Le carré porte sur la tension, pas sur le quotient.'], [864, 'On divise par R, on ne multiplie pas.']],
        expl: 'P = 144 divisé par 6,0 = 24 W. La puissance est elle aussi en créneaux : 24 W, puis 0 W.', indice: 'Calculez d’abord 12 × 12.' } },
    { id: 'pmoy', titre: 'La puissance moyenne',
      texte: <>Le givre fond en plusieurs minutes : il ne «{NB}voit{NB}» pas les créneaux, seulement la <strong>puissance moyenne</strong> P<sub>moy</sub>. Même méthode qu’avant, avec les aires : 24{NB}W pendant 0,50{NB}ms, sur une période de 2,0{NB}ms.</>,
      tache: { type: 'num', q: 'Puissance moyenne P_moy reçue', unite: 'W', vrai: 6, tol: 0.02, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Aire sous la courbe pendant une période : 24 × 0,50 = 12 W·ms.', 'P_moy = frac(24 × 0,50|2,0) = 6,0 W.'],
        pieges: [[12, 'Deux possibilités : c’est l’aire (il reste à diviser par la période), ou vous avez pris la moitié de 24 W alors que l’interrupteur n’est fermé qu’un quart du temps.'], [1.5, 'Vous êtes parti de U_moy = 3,0 V : il faut faire la moyenne de la puissance, pas celle de la tension.'], [24, 'C’est la puissance quand l’interrupteur est fermé.']],
        expl: 'La résistance reçoit 24 W un quart du temps : 6,0 W en moyenne.', indice: 'Calculez l’aire d’un rectangle de puissance, puis divisez-la par la période.' } },
    { id: 'equivalente', titre: 'Quelle tension continue chaufferait autant ?',
      texte: <>À gauche, le rétroviseur en créneaux : P<sub>moy</sub> = 6,0{NB}W. À droite, le même, alimenté par une tension <strong>continue</strong> que vous réglez. On commence à 3,0{NB}V, la valeur moyenne des créneaux : la vitre dégivre trop lentement.{curseurU}</>,
      tache: { type: 'action', ok: Math.abs(uc - 6) < 0.01, consigne: Math.abs(uc - 6) < 0.01 ? `Avec 6,0${NB}V en continu, les deux vitres dégivrent au même rythme : 6,0${NB}W des deux côtés.` : 'Réglez la tension continue pour que les deux vitres dégivrent au même rythme.' } },
    { id: 'efficace', titre: 'La valeur efficace',
      texte: <>La tension de 6,0{NB}V que vous venez de trouver est la <strong>valeur efficace</strong> {Ue} des créneaux : <strong>la tension continue qui fournirait la même puissance moyenne à la même résistance</strong>. Le réglage <strong>V{NB}AC+DC</strong> du multimètre la mesure directement.<div style={{ marginTop: 8 }}><BoutonsReglage position={posEff} regler={setPosEff}/></div></>,
      tache: { type: 'action', ok: posEff === 'acdc', consigne: posEff === 'acdc' ? `L’appareil affiche 6,00${NB}V : c’est bien U_eff. La valeur moyenne, elle, vaut 3,0${NB}V.` : 'Trouvez le réglage qui affiche la valeur efficace.' } },
    { id: 'piege', titre: 'Le piège du réglage V AC',
      retenirTitre: 'Valeur efficace', retenir: <><SvgCarteEff/>{F_PMOY}<ul style={ULS}><li>C’est elle qui sert à calculer une puissance moyenne.</li></ul></>,
      texte: <>Un élève veut mesurer {Ue} = 6,0{NB}V. Il choisit <strong>V{NB}AC</strong> parce que la tension varie. L’appareil affiche 5,20{NB}V. Il n’est pas en panne.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’affichage est-il trop petit ?', ordreFixe: true, bonne: 2,
        options: ['La fréquence de 500 Hz est trop élevée pour ce type de multimètre', 'Le réglage AC donne toujours la valeur moyenne des créneaux', 'Le réglage AC retire la composante continue avant de mesurer'],
        expl: 'En AC, l’appareil ne mesure que la composante alternative : il ignore les 3,0 V de composante continue. Il faut AC+DC pour la valeur efficace complète.',
        indice: 'Que veut dire « + DC » dans le nom de l’autre réglage ?' } },
    { id: 'secteur', titre: 'Le cas du secteur',
      retenirTitre: 'Choisir le réglage', retenir: <SvgCarteReglages/>,
      texte: <>Voici la tension d’une prise, enregistrée par un professionnel avec une sonde adaptée. <strong>Ne branchez jamais un appareil de mesure sur une prise vous-même.</strong> C’est une sinusoïde sans composante continue : {Um} = 0{NB}V et {Ux} = 325{NB}V. Dans ce cas seulement :{F_SIN}</>,
      tache: { type: 'num', q: 'Valeur efficace U_eff de cette tension', unite: 'V', vrai: 325 / Math.SQRT2, tol: 0.02, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : U_eff = frac(U_max|sqrt(2)).', 'Application numérique : U_eff = frac(325|1,414) = 230 V.'],
        pieges: [[162.5, 'On divise par la racine carrée de 2 (environ 1,414), pas par 2.'], [459.6, 'On divise par √2 : la valeur efficace est plus petite que la valeur maximale.'], [0, 'C’est la valeur moyenne.']],
        expl: 'U_eff = 230 V : c’est la valeur écrite sur les appareils. Sans composante continue, les réglages AC et AC+DC donnent le même résultat.', indice: '√2 vaut environ 1,414.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Cas de la sinusoïde', retenir: <><SvgCarteSinus/>{F_SIN}<ul style={ULS}><li>Seulement pour une sinusoïde sans composante continue.</li></ul></>,
      texte: <>Mêmes créneaux, trois affichages :
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14.5 }}><tbody>
          {[['V DC', 'valeur moyenne', '3,0 V'], ['V AC', 'composante alternative seule', '5,2 V'], ['V AC+DC', 'valeur efficace', '6,0 V']].map(([a, b, c]) => <tr key={a}>{[a, b, c].map((v, i) => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: i === 1 ? 400 : 700, whiteSpace: i === 1 ? 'normal' : 'nowrap' }}>{v}</td>)}</tr>)}
        </tbody></table>
        Pour savoir combien une résistance chauffe, c’est la valeur efficace qu’il faut. À vous d’explorer : déformez la courbe et tournez le commutateur.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const m0 = M.mesures(S);

  const sceneGuide = () => {
    const osc = o => <Oscillo etroit={etroit} base={0.0005} voies={[voie(S, { nom: 'u(t)', zero: -2 })]} spot={spot} {...o}/>;
    const schema = o => <SchemaRetro ferme={ferme} ph={ph} etroit={etroit} {...o}/>;
    const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
    const multi = (pos, regler, cle) => <Multimetre key={cle} etroit={etroit} position={pos} valeur={m0[pos] ?? null} regler={regler} surligne={!!regler && !reussie}/>;
    const uPts = enMs(M.trace(S, 0.005)), pPts = auCarre(uPts), e = etale(tg), curs = etroit ? null : spot * 1000;
    if (idE === 'reel') return pile(!etroit && <SceneRetro key="r" g={givre(6, tg)} chauffe={ferme ? 1 : 0}/>, <div key="s">{schema()}</div>);
    if (idE === 'brancher') return pile(<div key="s">{schema({ appareil: reussie ? 'oscillo' : null })}</div>, !etroit && reussie && <div key="o">{osc()}</div>);
    if (idE === 'periode' || idE === 'frequence' || idE === 'niveaux') {
      const fl = ({ X, Y }) => idE !== 'periode' || reussie ? <g stroke="#fb923c" strokeWidth="2.6" fill="none"><path d={`M${X(0.002)},${Y(16.5)} H${X(0.004)} m-9,-5 l9,5 l-9,5 M${X(0.002) + 9},${Y(16.5) - 5} l-9,5 l9,5`}/><text x={X(0.003)} y={Y(16.5) - 7} textAnchor="middle" fontSize="16" fontWeight="800" fill="#fdba74" stroke="#0e2836" strokeWidth="4" paintOrder="stroke">T = 2,0 ms</text></g> : null;
      return pile(!etroit && idE === 'periode' && <div key="s">{schema({ appareil: 'oscillo', maxWidth: 440 })}</div>, <div key="o">{osc({ calque: fl })}</div>);
    }
    if (idE === 'moyenne') return <Chronogramme etroit={etroit} traces={[{ pts: uPts, c: BLEU }]} yMin={0} yMax={14} pas={2} fin={1} yNom="tension u (V)" curseur={curs}
      aire={{ v: 12, ton: 0.5, n: reussie ? 2 : 1, m: reussie ? e : 0, c: ORANGE }} lignes={reussie ? [{ v: 3, nom: `U moyenne = 3,0${NB}V`, c: VERT }] : []}/>;
    if (idE === 'dc') return pile(<div key="m">{multi(posDC, setPosDC)}</div>, !etroit && <div key="s">{schema({ appareil: 'V' })}</div>);
    if (idE === 'composantes') {
      const p = enMs(M.trace(M.ONDULE, 0.005));
      return <Chronogramme etroit={etroit} yMin={reussie ? -4 : 0} yMax={12} pas={2} fin={1} yNom="tension u (V)" curseur={reussie ? null : (nT * 2) % 4.9}
        traces={[{ pts: p, c: BLEU }, ...(reussie ? [{ pts: p.map(([t, v]) => [t, v - 6]), c: VIOLET }] : [])]}
        lignes={reussie ? [{ v: 6, nom: 'continue', c: VERT, muet: true }] : []} legende={reussie ? [['continue', VERT], ['alternative', VIOLET]] : []}/>;
    }
    if (idE === 'puissance') return pile(<div key="s">{etroit && reussie ? null : schema()}</div>, reussie && <Chronogramme key="p" etroit={etroit} traces={[{ pts: pPts, c: ORANGE }]} yMin={0} yMax={28} pas={4} fin={2} yNom="puissance P (W)" yCouleur={ORANGE} curseur={curs}/>);
    if (idE === 'pmoy') return <Chronogramme etroit={etroit} traces={[{ pts: pPts, c: ORANGE }]} yMin={0} yMax={28} pas={4} fin={2} yNom="puissance P (W)" yCouleur={ORANGE} curseur={curs}
      aire={{ v: 24, ton: 0.5, n: reussie ? 2 : 1, m: reussie ? e : 0, c: '#f59e0b' }} lignes={reussie ? [{ v: 6, nom: `P moyenne = 6,0${NB}W`, c: VERT }] : []}/>;
    if (idE === 'equivalente') return <DeuxRetros t={tg} U={uc} ferme={ferme} etroit={etroit}/>;
    if (idE === 'efficace') return pile(<div key="m">{multi(posEff, setPosEff)}</div>, !etroit && <DeuxRetros key="d" t={tg} U={6} ferme={ferme}/>);
    if (idE === 'piege') return pile(<div key="m">{multi('ac')}</div>, !etroit && <Chronogramme key="c" traces={[{ pts: uPts, c: BLEU }, ...(reussie ? [{ pts: uPts.map(([t, v]) => [t, v - 3]), c: VIOLET }] : [])]} yMin={-4} yMax={14} pas={2} fin={1} yNom="tension u (V)"
      lignes={reussie ? [{ v: 3, nom: 'continue', c: VERT, muet: true }] : []} legende={reussie ? [['continue', VERT], ['alternative', VIOLET]] : []}/>);
    if (idE === 'secteur') return <Oscillo etroit={etroit} base={0.005} voies={[voie(M.SECTEUR, { cal: 100, nom: 'u(t)' })]} spot={(nT * 0.02) % 0.049}
      reperes={[{ v: 325, nom: 'U max = 325 V', couleur: '#fca5a5' }, ...(reussie ? [{ v: 230, nom: 'U efficace = 230 V', couleur: '#fdba74', dessous: true }] : [])]}/>;
    return pile(<div key="o">{osc({ reperes: [{ v: m0.acdc, nom: 'U efficace', couleur: '#fdba74', cote: 'gauche' }, { v: m0.dc, nom: 'U moyenne', couleur: '#86efac', cote: 'gauche', dessous: true }] })}</div>, !etroit && <div key="m">{multi('acdc')}</div>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [sig, setSig] = useState(S), [pos, setPos] = useState('acdc'), [touche, setTouche] = useState(false), [voir, setVoir] = useState('reperes');
  const refO = useRef(null), prise = useRef(null), saisie = useRef(false);
  const tx = useHorloge(enExplore, 'explore', 0.4);
  const forme = sig.forme;
  const [choix, setChoix] = useState('creneau');
  const FORMES = { creneau: ['créneau', S], triangle: ['triangle', M.triangle(12, 0, 0.002)], sinus: ['sinusoïde', M.sinus(12, -12, 0.002)], decalee: ['sinusoïde décalée', M.ONDULE] };
  const mx = M.mesures(sig), px = M.pmoy(sig), pMoyU = M.puissance(mx.dc), nX = tx / RALENTI, fX = nX % 1;
  const uInst = M.u(sig, fX * sig.T);
  const HMAX = 15, BMIN = -10, amp = (sig.haut - sig.bas) / 2, moyS = (sig.haut + sig.bas) / 2;
  const rond = (v, p = 0.5) => Math.round(v / p) * p;
  const regler = (quoi, v) => {
    setTouche(true);
    setSig(s => {
      if (quoi === 'ton') return { ...s, ton: Math.min(0.9 * s.T, Math.max(0.1 * s.T, Math.round(v / (s.T / 20)) * s.T / 20)) };
      if (choix === 'sinus') { const a = Math.min(HMAX, Math.max(1, rond(v))); return { ...s, haut: a, bas: -a }; }
      if (choix === 'decalee') {
        if (quoi === 'haut') { const a = Math.max(1, Math.min(HMAX - moyS, moyS - BMIN, rond(v - moyS))); return { ...s, haut: moyS + a, bas: moyS - a }; }
        const c = Math.min(HMAX - amp, Math.max(BMIN + amp, rond(v))); return { ...s, haut: c + amp, bas: c - amp };
      }
      if (quoi === 'haut') return { ...s, haut: Math.min(HMAX, Math.max(s.bas + 1, rond(v))) };
      return { ...s, bas: Math.max(BMIN, Math.min(s.haut - 1, rond(v))) };
    });
  };
  const T0 = sig.T, sommet = forme === 'creneau' ? sig.ton / 2 : forme === 'triangle' ? T0 / 2 : T0 / 4;
  const poignees = [
    { q: 'haut', t: T0 + sommet, v: sig.haut, n: 'Niveau haut', u: 'V', val: sig.haut, p: 0.5 },
    ...(forme === 'creneau' ? [{ q: 'ton', t: T0 + sig.ton, v: (sig.haut + sig.bas) / 2, n: 'Durée du niveau haut', u: 'ms', val: sig.ton * 1000, p: T0 / 20, h: true }] : []),
    ...(choix === 'sinus' ? [] : choix === 'decalee' ? [{ q: 'bas', t: 2 * T0, v: moyS, n: 'Décalage', u: 'V', val: moyS, p: 0.5 }]
      : [{ q: 'bas', t: forme === 'creneau' ? T0 + (sig.ton + T0) / 2 : 2 * T0, v: sig.bas, n: 'Niveau bas', u: 'V', val: sig.bas, p: 0.5 }]),
  ];
  const calqueExpl = ({ X, Y, x0, y0, dx, dy, Ht }) => <g>{poignees.map(p => {
    const cx = X(p.t), cy = Y(p.v);
    return <g key={p.q} className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-poignee={p.q} aria-label={`${p.n}, en ${p.u === 'V' ? 'volts' : 'millisecondes'}`} aria-valuenow={Number(p.val.toFixed(2))} aria-valuemin={p.h ? T0 * 100 : BMIN} aria-valuemax={p.h ? T0 * 900 : HMAX} aria-valuetext={`${nbf(p.val, p.h ? 2 : 1)} ${p.u}`}
      onPointerDown={ev => { ev.preventDefault(); refO.current.setPointerCapture?.(ev.pointerId); saisie.current = true; prise.current = { q: p.q, inv: c => (p.h ? (c.X - x0) / dx * 0.0005 - T0 : -((c.Y - y0 - Ht / 2) / dy) * 5) }; }}
      onKeyDown={ev => { const d = /Up|Right/.test(ev.key) ? 1 : /Down|Left/.test(ev.key) ? -1 : 0; if (ev.key.startsWith('Arrow') && d) { ev.preventDefault(); regler(p.q, (p.h ? sig.ton : p.v) + d * p.p); } }}>
      {!touche && <circle cx={cx} cy={cy} r="17" fill="#fb7185" className="fo-pulse" opacity="0.5"/>}
      <circle cx={cx} cy={cy} r="24" fill="transparent"/>
      <circle className="fo-anneau" cx={cx} cy={cy} r="11" fill="#fff" stroke={ROUGE} strokeWidth="3"/>
      <path d={p.h ? `M${cx - 6},${cy} h12 m-4,-3.5 l4,3.5 l-4,3.5 M${cx - 2},${cy - 3.5} l-4,3.5 l4,3.5` : `M${cx},${cy - 6} v12 m-3.5,-4 l3.5,4 l3.5,-4 M${cx - 3.5},${cy - 2} l3.5,-4 l3.5,4`} fill="none" stroke={ROUGE} strokeWidth="2"/></g>;
  })}</g>;
  const gestes = { onPointerMove: ev => { if (prise.current && refO.current) regler(prise.current.q, prise.current.inv(coordSvg(refO.current, ev))); }, onPointerUp: () => { prise.current = null; }, onPointerCancel: () => { prise.current = null; }, onClick: ev => { if (saisie.current) ev.stopPropagation(); saisie.current = false; } }; // sinon, sur téléphone, lâcher la poignée ouvre le plein écran
  const barre = (nom, v, c, note) => <div style={{ marginBottom: 7 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, color: KIT.txt }}><span>{nom}</span><strong style={{ color: c, whiteSpace: 'nowrap' }}>{nbf(v, 1)}{NB}W</strong></div>
    <div style={{ height: 14, borderRadius: 7, background: '#e2e8f0', overflow: 'hidden' }} title={note}><div style={{ width: `${Math.min(100, v / 37.5 * 100)}%`, height: '100%', background: c }}/></div></div>;
  const choisirForme = k => { setChoix(k); setSig(FORMES[k][1]); setTouche(true); };
  const exploration = (
    <div className="si-ex">
      <div className="si-col">
        <div><Oscillo svgRef={refO} gestes={gestes} etroit={etroit} marge={etroit ? undefined : 0} maxWidth={620} base={0.0005} voies={[voie(sig, { nom: 'u(t)' })]} spot={(nX * sig.T) % (2 * sig.T)} calque={calqueExpl}
          reperes={voir === 'reperes' ? [{ v: mx.acdc, nom: 'U efficace', couleur: '#fdba74', cote: 'gauche' }, { v: mx.dc, nom: 'U moyenne', couleur: '#86efac', cote: 'gauche', dessous: mx.acdc - mx.dc < 2.9 }] : []}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{touche ? 'Les mesures, la puissance et le dégivrage suivent la courbe.' : 'Faites glisser les poignées rouges pour déformer la tension.'}</div>
        <div><Multimetre position={pos} valeur={mx[pos] ?? null} regler={setPos} marge={etroit ? undefined : 0}/></div>
        <div style={{ fontSize: 14, color: KIT.txt, textAlign: 'center' }}>{pos === 'off' ? 'Multimètre éteint : tournez le commutateur.' : <>Ce réglage mesure <strong>{M.REGLAGES[pos]}</strong>.</>}</div>
      </div>
      <div className="si-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          <label style={{ ...lbl, fontWeight: 700 }}>Forme de la tension
            <select value={choix} onChange={ev => choisirForme(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(FORMES).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></label>
          <Seg label="Sur l’écran" valeur={voir} onChange={setVoir} options={[['reperes', 'avec U moyenne et U efficace'], ['rien', 'courbe seule']]}/>
        </div>
        <div><SceneRetro g={givre(px, tx)} chauffe={Math.min(1, M.puissance(uInst) / 24)} etroit={etroit}/></div>
        <div style={styleBoite} role="status">
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Qu’est-ce qui chauffe la résistance de 6,0{NB}Ω ?</div>
          {barre('Cette tension, en moyenne', px, ORANGE)}
          {barre(<>Une tension continue de {nbf(mx.acdc, 1)}{NB}V (sa valeur efficace)</>, px, '#ea580c')}
          {barre(<>Une tension continue de {nbf(mx.dc, 1)}{NB}V (sa valeur moyenne)</>, pMoyU, VERT)}
        </div>
        {bloc('precis', 'Réglage précis', <div style={{ display: 'grid', gap: 8 }}>{poignees.map(p => <label key={p.q} style={{ ...lbl, fontWeight: 700 }}>{p.n} : {nbf(p.val, p.h ? 2 : 1)}{NB}{p.u}
          <input type="range" aria-label={p.n} min={p.h ? T0 * 100 : BMIN} max={p.h ? T0 * 900 : HMAX} step={p.h ? T0 * 50 : 0.5} value={p.val} onChange={ev => regler(p.q, p.h ? ev.target.value / 1000 : +ev.target.value)} style={{ width: '100%', minHeight: 34 }}/></label>)}</div>)}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('frequence'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ d: M.tirageDefi(g), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d;
  const td = useHorloge(enDefi, d ? d.genre : '', 0.4);
  const noter = ok => ({ frequence: noterF, moyenne: noterM, reglage: noterR })[d.genre](ok);
  const pieges = () => d.genre === 'frequence' ? [[d.vrai / 1000, 'La période est restée en millisecondes : convertissez-la en secondes.'], [d.s.T * 1000, 'C’est la période en millisecondes : il reste à calculer la fréquence.'], [2 * d.vrai, 'Vous avez compté une demi-période : un motif complet, c’est un haut et un bas.'], [1 / (10 * d.base), 'C’est la fréquence d’un motif qui occuperait tout l’écran.']]
    : [[d.s.haut, 'C’est la valeur maximale : la tension n’a cette valeur qu’une partie du temps.'], [d.s.haut * d.m / (d.n - d.m), 'Divisez par la période complète, pas par la durée du niveau bas.'], [d.s.haut * (d.n - d.m) / d.n, 'Vous avez utilisé la durée du niveau bas à la place de celle du niveau haut.'], [d.s.haut / 2, 'La moitié de la valeur maximale ne convient que si le niveau haut dure une demi-période.']];
  const verifier = () => {
    if (d.genre === 'reglage') {
      const ok = defi.rep === d.vrai, msg = ok ? '✓ Juste.' : defi.rep ? `V ${defi.rep === 'acdc' ? 'AC+DC' : defi.rep.toUpperCase()} mesure ${M.REGLAGES[defi.rep]}. Est-ce la grandeur demandée ?` : 'Tournez d’abord le commutateur.';
      setDefi(o => ({ ...o, verifie: true, ok, msg })); if (defi.rep) noter(ok); return;
    }
    const v = lireNombre(defi.rep), ok = accepte(v, defi.rep, d.vrai, 0.05);
    const msg = ok ? `✓ Juste : ${nbf(d.vrai, d.genre === 'moyenne' ? 1 : 0)} ${d.unite}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges(), tol: 0.05 });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noter(ok);
  };
  const tms = v => nbf(v * 1000, v * 1000 < 1 ? 2 : 1), tsec = v => nbf(v, v < 0.001 ? 5 : 4);
  const TITRES = { frequence: 'Fréquence', moyenne: 'Valeur moyenne', reglage: 'Choix du réglage' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES[d.genre].toLowerCase()}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {d.genre === 'frequence' && <>Un oscilloscope affiche cette tension périodique. Les réglages sont écrits sous l’écran. Quelle est sa <strong>fréquence</strong>, en hertz ?</>}
      {d.genre === 'moyenne' && <>Un variateur alimente un petit moteur avec cette tension en créneaux. Quelle est sa <strong>valeur moyenne</strong>, en volts ?</>}
      {d.genre === 'reglage' && <>{d.q} Quel réglage choisir ? <strong>Tournez le commutateur.</strong></>}
    </div>
    {d.genre === 'reglage' ? <BoutonsReglage position={defi.rep} regler={k => setDefi(o => ({ ...o, rep: k, verifie: false }))}/>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="text" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }}
        onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}{d.unite}</label>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{{ frequence: <>Comptez les divisions d’un motif complet, multipliez par la durée d’une division, convertissez en secondes, puis f = <Frac haut="1" bas="T"/>.</>,
      moyenne: <>{Um} = <Frac haut="valeur maximale × durée du niveau haut" bas="période"/>. Les deux durées peuvent être comptées en divisions.</>, reglage: <>Pour une chauffe ou une puissance, c’est la valeur efficace. Pour la composante continue, c’est la valeur moyenne.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {d.genre === 'frequence' && <div>Un motif occupe {d.n} divisions : T = {d.n} × {tms(d.base)} = {tms(d.s.T)}{NB}ms = {tsec(d.s.T)}{NB}s. Puis f = <Frac haut="1" bas={tsec(d.s.T)}/> = <strong>{nbf(d.vrai, 0)}{NB}Hz</strong>.</div>}
      {d.genre === 'moyenne' && <div>Valeur maximale : {d.s.haut / d.cal} × {d.cal} = {nbf(d.s.haut, 0)}{NB}V. Elle dure {d.m} division{d.m > 1 ? 's' : ''} sur {d.n}. {Um} = <Frac haut={`${nbf(d.s.haut, 0)} × ${d.m}`} bas={d.n}/> = <strong>{nbf(d.vrai, 1)}{NB}V</strong>.</div>}
      {d.genre === 'reglage' && <div>Il faut <strong>{M.REGLAGES[d.vrai]}</strong> : réglage <strong>V {d.vrai === 'acdc' ? 'AC+DC' : d.vrai.toUpperCase()}</strong>.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'reglage') return <Multimetre etroit={etroit} position={defi.rep || 'off'} valeur={null} regler={k => setDefi(o => ({ ...o, rep: k, verifie: false }))}/>;
    return <Oscillo etroit={etroit} base={d.base} voies={[voie(d.s, { cal: d.cal, zero: d.genre === 'moyenne' || d.s.bas === 0 ? -1 : 0 })]} spot={(td / RALENTI * d.s.T) % (2 * d.s.T)}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Interrupteur parfait</strong> : il s’ouvre et se ferme instantanément, sans tension à ses bornes quand il est fermé.</li>
      <li><strong>Résistance constante</strong> : 6,0{NB}Ω, même quand elle chauffe. La batterie garde 12{NB}V.</li>
      <li><strong>Chauffage lent</strong> : la vitre met des minutes à dégivrer, la période dure 2,0{NB}ms. Seule la puissance moyenne compte.</li>
      <li><strong>Animation accélérée</strong> pour le givre, ralentie pour l’interrupteur. Le givre fond ici à une vitesse proportionnelle à la puissance moyenne ; en réalité, le froid et le vent comptent aussi.</li>
      <li><strong>Valeurs inventées</strong> mais réalistes pour le rétroviseur. Une tension négative ou supérieure à 12{NB}V, possible dans l’exploration, demanderait une autre source que la batterie.</li>
      <li><strong>Multimètre « TRMS »</strong> à trois réglages. Un multimètre simple, non TRMS, n’est juste en AC que pour une sinusoïde. Beaucoup d’appareils n’ont pas le réglage AC+DC.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .si-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .si-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .si-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .si-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .si-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .si-ex > *, .si-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Signaux périodiques : valeur moyenne, valeur efficace</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un rétroviseur dégivrant : la tension est découpée en créneaux pour doser le chauffage.</div>
      {!enExplore && <div className="si-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ frequence: suiviF, moyenne: suiviM, reglage: suiviR }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Créneau : allongez la durée du niveau haut jusqu’à 1,5{NB}ms. Que deviennent les trois affichages ?</li>
            <li>Créneau : pour quelle durée les réglages DC et AC donnent-ils la même valeur ?</li>
            <li>Sinusoïde : la valeur moyenne est nulle. La résistance chauffe-t-elle ?</li>
            <li>Sinusoïde décalée : changez seulement le décalage. Quel réglage ne bouge pas ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_F}{F_PMOY}<ul style={ULS}><li>Valeur moyenne : aire sous la courbe pendant une période, divisée par la période. Réglage DC.</li><li>Valeur efficace : tension continue qui fournirait la même puissance moyenne à la même résistance. Réglage AC+DC.</li><li>Sinusoïde sans composante continue, et seulement elle :</li></ul>{F_SIN}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
