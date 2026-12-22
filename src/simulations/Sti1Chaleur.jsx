import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, Seg } from "./exploAnim";
import * as M from "./sti1ChaleurModele";
import { StyleChaleur, SceneVerre, GrapheMelange, SceneMolecules, SceneSubstances, SvgCarteAgitation, SvgCarteSens, SvgCarteCapacite, SvgCarteFusion, SvgCarteEtat } from "./Sti1ChaleurScenes";

// ====================================================
// SIM 467 — « Chaleur, glaçon et changement d'état : capacité thermique et énergie massique » (première STI2D, chapitre « Énergie interne »).
//  Programme (annexe 2, capacités exigibles) et hypothèses du modèle : voir l'en-tête de sti1ChaleurModele.js.
//  Idées reprises (pas le code) des simulations 2GT « Changement d'état et énergie » et TSTL « Diagramme d'état… ». Rien hors programme : ni enthalpie ni loi de Hess.
//  Notations (ordre d'apparition) : T (température), ΔT (écart), m (masse, kg), c (capacité thermique massique), ΔU (variation d'énergie interne, J),
//  Q (énergie reçue pour le changement d'état, J), L (énergie massique de fusion, J·kg⁻¹).
// ====================================================
const { NB, nbf, C_EAU, L_FUS } = M;
const SIM_ID = 467, CLE = 'sti1-chaleur-p1';
declarerDefis(SIM_ID, [['etat', 'Prévoir l’état final d’une boisson avec des glaçons'], ['masse', 'Masse de glace qui reste']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const ORANGE = '#ea580c', BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUREE = 8;   // secondes d'animation

const F_DU = <Formule><mi>Δ</mi><mi>U</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>c</mi><mo>×</mo><mo>(</mo><msub><mi>T</mi><mtext>f</mtext></msub><mo>−</mo><msub><mi>T</mi><mtext>i</mtext></msub><mo>)</mo></Formule>;
const F_Q = <Formule><mi>Q</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>L</mi></Formule>;
const F_K = <Formule><mi>T</mi><mtext>&#x2009;(K)</mtext><mo>=</mo><mi>θ</mi><mtext>&#x2009;(°C)</mtext><mo>+</mo><mn>273,15</mn></Formule>;

// Valeurs du parcours : 200 g de boisson à 20 °C, puis 2 glaçons (30 g) ou 5 glaçons (75 g) sortis du bac à 0 °C
const P2 = M.melange({ mb: 0.2, tb: 20, mg: 0.030 });
const P5 = M.melange({ mb: 0.2, tb: 20, mg: 0.075 });
const TF_LUE = 7.0;
const DU = M.deltaU(0.2, C_EAU, 20, TF_LUE) / 1000;       // −10,9 kJ
const Q_FUS = M.chaleurFusion(0.030) / 1000;               // 10,0 kJ
const E_HUILE = 8000, C_HUILE = E_HUILE / (0.2 * 20);      // 2 000 J·kg⁻¹·K⁻¹
const DISPO = P5.dispo / 1000, FONTE5 = P5.fonte / 1000;   // 16,7 kJ et 25,1 kJ
const M_FONDUE = P5.mFondue * 1000;                        // 50 g

export function SimulationChaleurSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviEtat, noterEtat] = useCompteurDefi(), [suiviMasse, noterMasse] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [rg, setRg] = useEtatPersistant('sti1-chaleur-reglage', { chauffe: false, melange: false });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, table: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ── animations du parcours ──
  const Lm = useLecture(DUREE, false), Lc = useLecture(DUREE / 2, false);
  const partM = rg.melange ? (Lm.joue || (Lm.t > 0 && !Lm.fin) ? Lm.t / DUREE : 1) : 0;
  const partC = rg.chauffe ? (Lc.joue || (Lc.t > 0 && !Lc.fin) ? Lc.t / (DUREE / 2) : 1) : 0;
  const lancerM = () => { setRg(x => ({ ...x, melange: true })); if (!reduitMvt()) Lm.demarrer(); };
  const lancerC = () => { setRg(x => ({ ...x, chauffe: true })); if (!reduitMvt()) Lc.demarrer(); };

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'agitation', titre: 'Un soda, des glaçons',
      texte: <>Un soda sorti du placard est à 20{NB}°C. On veut le rafraîchir avec des glaçons. D’abord, qu’est-ce que la <strong>température</strong> ? Observez les molécules d’eau dans la glace, dans l’eau froide et dans la boisson à 20{NB}°C.</>,
      tache: { type: 'qcm', q: 'Que traduit une température plus élevée ?', ordreFixe: true, bonne: 1,
        options: ['Des molécules devenues nettement plus grosses et lourdes', 'Une agitation plus forte des molécules du liquide', 'Un nombre plus grand de molécules dans le verre'],
        expl: 'La température traduit l’agitation des constituants microscopiques : plus elle est élevée, plus les molécules s’agitent. Leur taille et leur nombre ne changent pas.',
        indice: 'Comparez les mouvements dessinés : qu’est-ce qui change entre l’eau à 0 °C et la boisson à 20 °C ?' } },
    { id: 'kelvin', titre: 'Degré Celsius et kelvin',
      texte: <>Les scientifiques utilisent aussi le <strong>kelvin</strong> (K) :{F_K}Un écart de température a la même valeur dans les deux unités : passer de 20{NB}°C à 7{NB}°C, c’est perdre 13{NB}°C, soit 13{NB}K.</>,
      tache: { type: 'num', q: 'Température du soda, 20 °C, exprimée en kelvins', unite: 'K', vrai: M.kelvin(20), tol: 0.001, cs: 3, affiche: v => nbf(v, 2),
        calcul: () => ['Formule littérale : T (K) = θ (°C) + 273,15.', 'Application numérique : T = 20 + 273,15 = 293,15 K.'],
        pieges: [[20 - 273.15, 'Pour passer en kelvins, on ajoute 273,15.'], [20, 'C’est la valeur en degrés Celsius.']],
        expl: 'T = 20 + 273,15 = 293,15 K.', indice: 'Ajoutez 273,15 à la température en degrés Celsius.' } },
    { id: 'sens', titre: 'Qui donne de l’énergie à qui ?',
      retenirTitre: 'Sens d’un transfert thermique', retenir: <><SvgCarteSens/><ul style={ULS}><li>Le transfert thermique (la « chaleur ») va spontanément du corps le plus chaud vers le plus froid.</li><li>Il s’arrête quand les deux températures sont égales. Il n’y a pas de « transfert de froid ».</li></ul></>,
      texte: <>On plonge deux glaçons dans le soda. Ils sortent du bac à 0{NB}°C.</>,
      tache: { type: 'qcm', q: 'Comment l’énergie est-elle transférée ?', ordreFixe: true, bonne: 2,
        options: ['Des glaçons vers le soda : le froid pénètre dans le liquide', 'Dans les deux sens, à parts égales entre eux', 'Du soda, plus chaud, vers les glaçons, plus froids'],
        expl: 'Le soda cède de l’énergie aux glaçons, et c’est pour cela qu’il se refroidit. La « chaleur » désigne ce transfert d’énergie, pas la température.',
        indice: 'Lequel des deux est le plus chaud ?' } },
    { id: 'interne', titre: 'Où va l’énergie reçue ?',
      retenirTitre: 'Température et énergie interne', retenir: <><SvgCarteAgitation/><ul style={ULS}><li>L’énergie interne U d’un système regroupe l’énergie cinétique des molécules (agitation) et leur énergie potentielle d’interaction (liaisons).</li><li>La température traduit l’agitation.</li></ul></>,
      texte: <>Un système possède une <strong>énergie interne U</strong> : l’énergie cinétique de ses molécules (elles s’agitent) et leur énergie potentielle d’interaction (elles s’attirent). Pendant qu’un glaçon fond, il reçoit de l’énergie et pourtant sa température reste à 0{NB}°C.</>,
      tache: { type: 'qcm', q: 'À quoi sert alors l’énergie reçue pendant la fusion ?', ordreFixe: true, bonne: 0,
        options: ['À défaire les liaisons qui tiennent les molécules rangées', 'À agiter davantage les molécules, sans toucher aux liaisons', 'À rien : elle repart aussitôt vers la boisson'],
        expl: 'La température ne change pas : l’agitation reste la même. L’énergie reçue augmente l’énergie potentielle d’interaction : les molécules quittent la disposition rangée de la glace.',
        indice: 'Si l’agitation augmentait, que ferait la température ?' } },
    { id: 'chauffer', titre: 'La même énergie, des effets différents',
      texte: <>Tous les corps ne s’échauffent pas de la même façon. Voici 200{NB}g d’eau, d’huile et d’aluminium, tous à 20{NB}°C : on fournit à chacun la même énergie, 8{NB}kJ.</>,
      tache: { type: 'action', ok: rg.chauffe && (Lc.fin || !Lc.joue), attente: Lc.joue, label: 'Fournir 8 kJ à chacun', faire: lancerC, consigne: !rg.chauffe ? 'Touchez le bouton et comparez les trois thermomètres.' : null } },
    { id: 'c', titre: 'La capacité thermique massique',
      retenirTitre: 'Capacité thermique massique', retenir: <><SvgCarteCapacite/>{F_DU}<ul style={ULS}><li>c : énergie à fournir à 1{NB}kg pour élever sa température de 1{NB}K (J·kg<sup>−1</sup>·K<sup>−1</sup>).</li><li>Pour un solide ou un liquide : ΔU en J, m en kg. ΔU &gt; 0 s’il s’échauffe, ΔU &lt; 0 s’il se refroidit.</li></ul></>,
      texte: <>La <strong>capacité thermique massique c</strong> d’un corps est l’énergie nécessaire pour élever de 1{NB}K la température de 1{NB}kg. La variation d’énergie interne d’un solide ou d’un liquide vaut :{F_DU}L’huile (0,200{NB}kg) a reçu ΔU = 8{NB}000{NB}J et sa température est passée de 20{NB}°C à 40{NB}°C.</>,
      tache: { type: 'num', q: 'Capacité thermique massique de l’huile', unite: 'J·kg⁻¹·K⁻¹', vrai: C_HUILE, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : c = frac(ΔU|m × (T_f − T_i)).', `Application numérique : c = frac(8 000|0,200 × 20) = ${nbf(C_HUILE, 0)} J·kg⁻¹·K⁻¹.`],
        pieges: [[E_HUILE / (200 * 20), 'La masse doit être en kilogrammes : 200 g = 0,200 kg.'], [E_HUILE / (0.2 * 40), 'Il faut l’écart T_f − T_i = 20 K, pas la température finale.'], [E_HUILE * 0.2 * 20, 'On isole c : c = frac(ΔU|m × (T_f − T_i)).']],
        expl: `c = frac(8 000|0,200 × 20) = ${nbf(C_HUILE, 0)} J·kg⁻¹·K⁻¹ : environ deux fois moins que l’eau (4 180). L’eau demande beaucoup d’énergie pour s’échauffer.`, indice: 'Isolez c dans la formule : divisez ΔU par m et par l’écart de température.' } },
    { id: 'melanger', titre: 'Les deux glaçons dans le soda',
      texte: <>Retour au verre : <strong>200{NB}g</strong> de soda à 20{NB}°C (on le traite comme de l’eau) et <strong>30{NB}g</strong> de glace à 0{NB}°C. Lancez, et suivez les deux courbes.<br/>Pour raisonner, on découpe en <strong>deux temps</strong> : <strong>①</strong> la glace fond, à 0{NB}°C ; <strong>②</strong> l’eau de fonte se réchauffe. En réalité les deux ont lieu en même temps, mais le bilan d’énergie est le même.</>,
      tache: { type: 'action', ok: rg.melange && (Lm.fin || !Lm.joue), attente: Lm.joue, label: 'Plonger les glaçons', faire: lancerM, consigne: !rg.melange ? 'Touchez le bouton et observez le verre et le graphique.' : null } },
    { id: 'lire', titre: 'Lire la température finale',
      texte: <>Les deux courbes finissent par se rejoindre : le soda et l’eau de fonte sont alors à la même température, et le transfert s’arrête.</>,
      tache: { type: 'num', q: 'Température finale de la boisson (lisez le graphique)', unite: '°C', vrai: TF_LUE, tol: 0.08, cs: 1, affiche: v => nbf(v, 1),
        calcul: () => ['Sur l’axe vertical, chaque petit carreau vaut 1 °C.', 'Repérez le point où la courbe rouge et la courbe bleue se rejoignent, puis lisez sa température sur l’axe vertical : environ 7 °C.'],
        pieges: [[0, 'C’est la température de la glace pendant la fusion, pas la température finale.'], [20, 'C’est la température de départ du soda.'], [10.9, 'C’est une valeur de l’axe horizontal (énergie, en kJ) : lisez la température, sur l’axe vertical.', 0.03]],
        expl: 'La boisson finit vers 7,0 °C : elle s’est refroidie de 13 °C.', indice: 'Au bout des deux courbes, comptez les petits carreaux : chacun vaut 1 °C.' } },
    { id: 'du', titre: 'L’énergie cédée par le soda',
      texte: <>Calculons la variation d’énergie interne du soda : m = 0,200{NB}kg, c = 4{NB}180{NB}J·kg<sup>−1</sup>·K<sup>−1</sup>, de 20{NB}°C à 7,0{NB}°C.{F_DU}</>,
      tache: { type: 'num', q: 'Variation d’énergie interne ΔU du soda, en kJ (avec son signe)', unite: 'kJ', vrai: DU, tol: 0.02, cs: 3, affiche: v => nbf(v, 1),
        calcul: () => ['Formule littérale : ΔU = m × c × (T_f − T_i).', `Application numérique : ΔU = 0,200 × 4 180 × (7,0 − 20) = ${nbf(DU * 1000, 0)} J, soit ${nbf(DU, 1)} kJ.`],
        pieges: [[-DU, 'Le signe : le soda se refroidit, donc son énergie interne diminue (ΔU négative).'], [DU * 1000, 'C’est la valeur en joules : divisez par 1 000 pour des kilojoules.'], [M.deltaU(0.2, C_EAU, 0, 7) / 1000, 'L’écart va de 20 °C à 7,0 °C : T_f − T_i = −13 K.']],
        expl: `ΔU = 0,200 × 4 180 × (−13) ≈ ${nbf(DU, 1)} kJ : le soda a cédé environ 10,9 kJ.`, indice: 'T_f − T_i = 7,0 − 20 est négatif.' } },
    { id: 'fusion', titre: 'L’énergie pour fondre la glace',
      retenirTitre: 'Énergie massique de changement d’état', retenir: <><SvgCarteFusion/>{F_Q}<ul style={ULS}><li>L : énergie nécessaire pour faire changer d’état 1{NB}kg d’une espèce (J·kg<sup>−1</sup>). Fusion de la glace : 334{NB}kJ·kg<sup>−1</sup>.</li><li>Pendant le changement d’état d’un corps pur, sa température ne varie pas.</li></ul></>,
      texte: <>Pour faire fondre 1{NB}kg de glace à 0{NB}°C, il faut <strong>L = 334{NB}kJ</strong> : c’est l’<strong>énergie massique de fusion</strong> de l’eau. Pour une masse m :{F_Q}</>,
      tache: { type: 'num', q: 'Énergie nécessaire pour fondre les 30 g de glace, en kJ', unite: 'kJ', vrai: Q_FUS, tol: 0.02, cs: 3, affiche: v => nbf(v, 1),
        calcul: () => ['Formule littérale : Q = m × L.', `Application numérique : Q = 0,030 × 334 = ${nbf(Q_FUS, 1)} kJ.`],
        pieges: [[30 * 334, 'La masse doit être en kilogrammes : 30 g = 0,030 kg.'], [334 / 0.030, 'On multiplie la masse par L.']],
        expl: `Q = 0,030 × 334 ≈ ${nbf(Q_FUS, 1)} kJ. Sur les 10,9 kJ cédés par le soda, il reste environ 0,9 kJ : ils réchauffent l’eau de fonte de 0 °C à 7 °C.`, indice: 'Q = m × L, avec m en kg et L en kJ·kg⁻¹.' } },
    { id: 'predire', titre: 'Cinq glaçons : que va-t-il se passer ?',
      texte: <>Nouveau verre : même soda, mais <strong>75{NB}g</strong> de glace. En descendant jusqu’à 0{NB}°C, le soda peut céder au maximum <strong>{nbf(DISPO, 1)}{NB}kJ</strong>. Fondre toute la glace demanderait <strong>{nbf(FONTE5, 1)}{NB}kJ</strong>.</>,
      tache: { type: 'qcm', q: 'Quel sera l’état final ?', ordreFixe: true, bonne: 2,
        options: ['La glace fond en entier, la boisson finit à 3 °C', 'La boisson passe sous 0 °C et la glace reste entièrement solide', 'Il reste de la glace, et tout le mélange est à 0 °C'],
        expl: `Le soda ne peut céder que ${nbf(DISPO, 1)} kJ, moins que les ${nbf(FONTE5, 1)} kJ nécessaires : il atteint 0 °C avant que toute la glace soit fondue. Le transfert s’arrête, les deux sont à la même température.`,
        indice: 'Le soda peut-il fournir assez d’énergie pour fondre les 75 g ?' } },
    { id: 'masse', titre: 'Quelle masse de glace a fondu ?',
      retenirTitre: 'Prévoir l’état final', retenir: <><SvgCarteEtat/><ul style={ULS}><li>Comparer l’énergie que le corps chaud peut céder jusqu’à 0{NB}°C à l’énergie m{NB}×{NB}L pour fondre toute la glace.</li><li>Pas assez d’énergie : il reste de la glace, état final à 0{NB}°C. La masse fondue est Q / L.</li></ul></>,
      texte: <>Les {nbf(DISPO, 1)}{NB}kJ cédés par le soda servent entièrement à fondre une partie de la glace (L = 334{NB}kJ·kg<sup>−1</sup>).</>,
      tache: { type: 'num', q: 'Masse de glace fondue, en grammes', unite: 'g', vrai: M_FONDUE, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : m = frac(Q|L).', `Application numérique : m = frac(${nbf(DISPO, 1)}|334) = ${nbf(M_FONDUE / 1000, 3)} kg, soit ${nbf(M_FONDUE, 0)} g.`],
        pieges: [[M_FONDUE / 1000, 'C’est en kilogrammes : multipliez par 1 000 pour des grammes.'], [75, 'C’est toute la glace : le soda n’a pas assez d’énergie pour la fondre entièrement.'], [25, 'C’est la glace qui reste : la question porte sur la glace fondue.']],
        expl: `m = frac(${nbf(DISPO, 1)}|334) ≈ ${nbf(M_FONDUE / 1000, 3)} kg : environ ${nbf(M_FONDUE, 0)} g de glace fondent, il en reste ${nbf(75 - M_FONDUE, 0)} g.`, indice: 'Q = m × L, donc m = Q divisée par L.' } },
    { id: 'hypo', titre: 'Sur quoi reposent ces calculs ?',
      texte: <>Ouvrez l’encadré « Hypothèses de travail » sous la simulation, puis répondez.</>,
      tache: { type: 'qcm', q: 'Dans un vrai verre posé sur la table, la température finale serait plutôt…', ordreFixe: true, bonne: 1,
        options: ['plus basse que prévu, car la table absorbe une partie de l’énergie du soda', 'plus haute que prévu, car l’air et le verre apportent de l’énergie', 'exactement la même, quel que soit le temps d’attente'],
        expl: 'Le calcul suppose que la boisson et la glace n’échangent qu’entre elles. En réalité l’air et le verre, plus chauds, apportent de l’énergie : la glace fond davantage et la boisson finit un peu plus chaude.',
        indice: 'La pièce est-elle plus chaude ou plus froide que la boisson rafraîchie ?' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Vous savez relier température et agitation, donner le sens d’un transfert thermique, calculer ΔU = m × c × (T<sub>f</sub> − T<sub>i</sub>) et Q = m × L, et prévoir l’état final en comparant l’énergie disponible à l’énergie nécessaire pour fondre la glace. À vous d’explorer : combien de glaçons pour un soda bien frais ?</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const iE = id => ETAPES.findIndex(e => e.id === id);

  const sceneGuide = () => {
    if (idE === 'agitation' || idE === 'interne' || idE === 'kelvin') return <SceneMolecules etroit={etroit}/>;
    if (idE === 'chauffer' || idE === 'c') return <SceneSubstances m={0.2} E={E_HUILE} part={idE === 'c' ? 1 : partC} etroit={etroit}/>;
    if (idE === 'sens') return <SceneVerre M={P2} E={1} n={2} etroit={etroit} afficherT/>;
    const cinq = idx >= iE('predire') && idx < iE('hypo');
    const Mx = cinq ? P5 : P2;
    // avant la réponse, jamais l'état final ; ensuite, le mélange est montré terminé
    const reussie = !!(guide.reussies && guide.reussies[idx]);
    const E = idE === 'melanger' ? partM * P2.transfert : idE === 'predire' ? (reussie ? P5.transfert : 0) : idE === 'masse' ? (reussie ? P5.transfert : 0) : P2.transfert;
    const graphe = idE === 'melanger' || idE === 'lire' || idx >= iE('hypo') || (cinq && reussie);
    // lecture : le graphique seul (au téléphone, la zone est trop basse pour le verre ET le graphique) ; pendant le mélange au téléphone, graphique en premier
    const verre = idE !== 'lire' && <SceneVerre key="v" M={Mx} E={E} n={cinq ? 5 : 2} etroit={etroit} afficherT/>;
    const courbes = graphe && <GrapheMelange key="g" M={Mx} E={E} etroit={etroit}/>;
    return <div style={{ display: 'grid', gap: 8 }}>{etroit && idE === 'melanger' ? [courbes, verre] : [verre, courbes]}</div>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [ong, setOng] = useState('verre');
  const [X, setX] = useState({ mb: 0.2, tb: 20, n: 2, tg: 0 });
  const [part, setPart] = useState(0), [touche, setTouche] = useState(false);
  const Lx = useLecture(DUREE, false);
  const Mx = M.melange({ mb: X.mb, tb: X.tb, mg: X.n * M.BORNES.mGlacon, tg: X.tg });
  const p = Lx.joue ? Lx.t / DUREE : Lx.fin ? 1 : part;
  const regler = o => { Lx.reset(); setPart(0); setTouche(true); setX(x => ({ ...x, ...o })); };
  const curseur = v => { Lx.reset(); setTouche(true); setPart(v); };
  const jouer = () => { setTouche(true); setPart(0); if (reduitMvt()) Lx.setT(DUREE); else Lx.demarrer(); };
  const [S3, setS3] = useState({ m: 0.2, E: 8000, part: 1 });

  const sel = (titre, val, opts, agir, aide) => (
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
      <select value={String(val)} onChange={ev => agir(Number(ev.target.value))} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
        {opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select>
      {aide && <span style={{ display: 'block', fontWeight: 400, fontSize: 13, color: KIT.txt2, marginTop: 2 }}>{aide}</span>}
    </label>);
  const final = p >= 1;
  const exploration = ong === 'verre' ? (
    <div className="ch-ex">
      <div style={{ minWidth: 0, display: 'grid', gap: 8 }}>
        <SceneVerre M={Mx} E={p * Mx.transfert} n={X.n} etroit={etroit} onTb={v => regler({ tb: v })} onN={v => regler({ n: v })} invite={!touche}/>
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Ajoutez des glaçons, faites glisser le thermomètre, puis lancez le mélange.</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
          {Lx.joue ? <button type="button" onClick={() => { setPart(Lx.t / DUREE); Lx.reset(); }} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button type="button" onClick={jouer} style={styleBouton(true, ORANGE)}>{final ? '↻ Recommencer' : '▶ Lancer le mélange'}</button>}
          <Seg label="Vitesse" valeur={Lx.vit} onChange={Lx.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
        </div>
        <label style={{ ...lbl, fontWeight: 700 }}>Avancer pas à pas : énergie transférée {nbf(p * Mx.transfert / 1000, 1)}{NB}kJ
          <input type="range" min="0" max="100" value={Math.round(p * 100)} onChange={ev => curseur(Number(ev.target.value) / 100)} style={{ width: '100%', display: 'block' }}/></label>
        <GrapheMelange M={Mx} E={p * Mx.transfert} etroit={etroit}/>
        <div role="status" className="ch-chips">
          {[['Énergie transférée', `${nbf(p * Mx.transfert / 1000, 1)}${NB}kJ`, ORANGE], ['Température de la boisson', `${nbf(M.instant(Mx, p * Mx.transfert).tBoisson, 1)}${NB}°C`, '#b91c1c'], ['Glace fondue', `${nbf(M.instant(Mx, p * Mx.transfert).fondue * 1000, 0)}${NB}g`, BLEU],
            ['État final', final ? (Mx.etat === 'tout' ? `tout fondu, ${nbf(Mx.tf, 1)}${NB}°C` : `glace : ${nbf(Mx.mRestante * 1000, 0)}${NB}g, 0${NB}°C`) : 'à découvrir', KIT.txt]].map(([n, v, c]) => (
            <div key={n} style={{ ...styleBoite, padding: '6px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div>
              <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 15, fontWeight: 700, color: c }}>{v}</div>
            </div>))}
        </div>
      </div>
      <div style={{ ...styleBoite, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: KIT.txt }}>Réglages du verre</div>
        {sel('Masse de boisson', X.mb, [0.15, 0.2, 0.25, 0.3, 0.35, 0.4].map(v => [v, `${nbf(v * 1000, 0)} g`]), v => regler({ mb: v }))}
        {sel('Température de la boisson', X.tb, Array.from({ length: 21 }, (_, k) => [10 + k, `${10 + k} °C`]), v => regler({ tb: v }))}
        {sel('Nombre de glaçons (15 g)', X.n, Array.from({ length: 8 }, (_, k) => [k + 1, `${k + 1} (${15 * (k + 1)} g)`]), v => regler({ n: v }))}
        {sel('Température des glaçons', X.tg, [[0, '0 °C (ils commencent à fondre)'], [-6, '−6 °C'], [-12, '−12 °C'], [-18, '−18 °C (sortis du congélateur)']], v => regler({ tg: v }), 'sous 0 °C, la glace se réchauffe avant de fondre')}
      </div>
    </div>
  ) : (
    <div className="ch-ex">
      <div style={{ minWidth: 0 }}>
        <SceneSubstances m={S3.m} E={S3.E} part={S3.part} etroit={etroit}/>
        <label style={{ ...lbl, fontWeight: 700 }}>Énergie fournie à chacun : {nbf(S3.part * S3.E / 1000, 1)}{NB}kJ
          <input type="range" min="0" max="100" value={Math.round(S3.part * 100)} onChange={ev => setS3(x => ({ ...x, part: Number(ev.target.value) / 100 }))} style={{ width: '100%', display: 'block' }}/></label>
      </div>
      <div style={{ ...styleBoite, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: KIT.txt }}>Réglages</div>
        {sel('Masse de chaque corps', S3.m, [0.1, 0.2, 0.3, 0.4].map(v => [v, `${nbf(v * 1000, 0)} g`]), v => setS3(x => ({ ...x, m: v, E: Math.min(x.E, v * 900 * 80) })), 'départ : 20 °C')}
        {sel('Énergie maximale', S3.E, [2000, 4000, 6000, 8000, 12000, 16000].filter(v => v <= S3.m * 900 * 80).map(v => [v, `${v / 1000} kJ`]), v => setS3(x => ({ ...x, E: v, part: 1 })))}
        <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{Object.values(M.SUBSTANCES).map(s => <li key={s.nom}>{s.nom} : c = {M.nbf(s.c, 0)}{NB}J·kg⁻¹·K⁻¹</li>)}</ul>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('etat'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => setDefi({ genre: t, d: t === 'etat' ? M.tirageEtat() : M.tirageMasse(), rep: { a: '', b: '', c: '' }, verifie: false });
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majRep = o => setDefi(d => ({ ...d, rep: { ...d.rep, ...o }, verifie: false }));
  const dc = defi ? defi.d : null;
  const verifier = () => {
    const tol = 0.03;
    if (defi.genre === 'etat') {
      const e1 = dc.dispo / 1000, e2 = dc.fonte / 1000;
      const okA = accepte(lireNombre(defi.rep.a), defi.rep.a, e1, tol), okB = accepte(lireNombre(defi.rep.b), defi.rep.b, e2, tol), okC = defi.rep.c === dc.etat;
      const msg = okA && okB && okC ? '✓ Juste : vous avez comparé les deux énergies et conclu correctement.'
        : !okA ? `Énergie cédée : ${diagnostiquer(defi.rep.a, e1, { pieges: [[e1 * 1000, 'C’est en joules : divisez par 1 000 pour des kilojoules.']], tol })}`
          : !okB ? `Énergie de fusion : ${diagnostiquer(defi.rep.b, e2, { pieges: [[e2 * 1000, 'La masse doit être en kg (ou le résultat est en J) : vérifiez les unités.']], tol })}`
            : !defi.rep.c ? 'Choisissez l’état final.' : 'Vos deux énergies sont justes : comparez-les. Si la boisson peut céder plus que m × L, toute la glace fond.';
      setDefi(o => ({ ...o, verifie: true, ok: okA && okB && okC, msg })); noterEtat(okA && okB && okC); return;
    }
    const vrai = dc.mRestante * 1000;
    const ok = accepte(lireNombre(defi.rep.a), defi.rep.a, vrai, 0.04);
    const msg = ok ? `✓ Juste : il reste environ ${nbf(vrai, 0)} g de glace, à 0 °C.` : diagnostiquer(defi.rep.a, vrai, { pieges: [[dc.mFondue * 1000, 'C’est la masse de glace fondue : retirez-la de la masse de départ.'], [dc.mg * 1000, 'C’est la masse de départ : une partie a fondu.'], [vrai / 1000, 'La réponse est demandée en grammes.']], tol: 0.04 });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterMasse(ok);
  };
  const champNum = (cle, avant, unite, nom) => (
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>{avant} <input inputMode="decimal" value={defi.rep[cle]} onChange={ev => majRep({ [cle]: ev.target.value })} aria-label={nom} style={{ ...champ, width: 120 }}/>{NB}{unite}</label>);
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['etat', 'Tout va-t-il fondre ?'], ['masse', 'Glace restante']].map(([t, l]) => <button key={t} type="button" onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.genre === 'etat' ? 'Défi : prévoir l’état final' : 'Défi : combien de glace reste-t-il ?'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>On plonge <strong>{nbf(dc.mg * 1000, 0)}{NB}g</strong> de glace à 0{NB}°C dans <strong>{nbf(dc.mb * 1000, 0)}{NB}g</strong> de boisson à <strong>{dc.tb}{NB}°C</strong>.
      {defi.genre === 'masse' && ' La glace n’a pas entièrement fondu à la fin : le mélange est à 0 °C.'} Données : c = 4{NB}180{NB}J·kg<sup>−1</sup>·K<sup>−1</sup> ; L = 334{NB}kJ·kg<sup>−1</sup>.</div>
    {defi.genre === 'etat' ? <>
      {champNum('a', 'Énergie que la boisson peut céder jusqu’à 0 °C :', 'kJ', 'Énergie cédée par la boisson en kilojoules')}
      {champNum('b', 'Énergie pour fondre toute la glace :', 'kJ', 'Énergie de fusion en kilojoules')}
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>État final
        <select value={defi.rep.c} onChange={ev => majRep({ c: ev.target.value })} style={{ ...champ, display: 'block', width: '100%', maxWidth: 360 }}>
          <option value="">choisir…</option><option value="tout">toute la glace fond, mélange au-dessus de 0 °C</option><option value="partiel">il reste de la glace, mélange à 0 °C</option></select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Énergie cédée : m<sub>boisson</sub> × c × (T<sub>i</sub> − 0). Énergie de fusion : m<sub>glace</sub> × L. Masses en kilogrammes.</IndiceDefi>
    </> : <>
      {champNum('a', 'Masse de glace restante :', 'g', 'Masse de glace restante en grammes')}
      <IndiceDefi cache={defi.verifie && defi.ok}>La boisson descend jusqu’à 0{NB}°C : calculez l’énergie cédée, puis la masse fondue <Frac haut="Q" bas="L"/>, puis retirez-la de la masse de départ.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep.a + defi.rep.b).trim()} key={defi.msg}>
      <div>Énergie cédée par la boisson jusqu’à 0{NB}°C : {nbf(dc.mb, 3)} × 4{NB}180 × {dc.tb} = <strong>{nbf(dc.dispo / 1000, 1)}{NB}kJ</strong>.</div>
      <div>Énergie pour fondre toute la glace : {nbf(dc.mg, 3)} × 334 = <strong>{nbf(dc.fonte / 1000, 1)}{NB}kJ</strong>.</div>
      {defi.genre === 'etat' ? <div>{dc.etat === 'tout' ? 'La boisson peut céder davantage : toute la glace fond.' : 'La boisson ne peut pas céder assez : il reste de la glace, à 0 °C.'}</div>
        : <div>Masse fondue : {nbf(dc.dispo / 1000, 1)} / 334 = {nbf(dc.mFondue * 1000, 0)}{NB}g ; il reste <strong>{nbf(dc.mRestante * 1000, 0)}{NB}g</strong>.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => dc && <SceneVerre M={dc} E={defi.verifie && defi.ok ? dc.transfert : 0} n={Math.max(1, Math.min(8, Math.round(dc.mg / 0.015)))} etroit={etroit} afficherT={defi.verifie && defi.ok}/>;

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Deux temps pour raisonner</strong> : sur le graphique, la glace fond d’abord, puis l’eau de fonte se réchauffe. En réalité les deux se produisent en même temps ; l’état final est le même.</li>
      <li><strong>Système isolé</strong> : la boisson et la glace n’échangent de l’énergie qu’entre elles. On néglige l’air, le verre et la table, qui en réalité apportent de l’énergie (la boisson finit un peu plus chaude).</li>
      <li><strong>Boisson assimilée à de l’eau</strong> : c = 4{NB}180{NB}J·kg<sup>−1</sup>·K<sup>−1</sup>. Un soda contient du sucre, sa valeur réelle est un peu différente.</li>
      <li><strong>Capacités thermiques constantes</strong> : c ne dépend pas de la température (glace : 2{NB}100{NB}J·kg<sup>−1</sup>·K<sup>−1</sup>).</li>
      <li><strong>Fusion à 0{NB}°C</strong>, sous la pression atmosphérique, avec L = 334{NB}kJ·kg<sup>−1</sup>.</li>
      <li><strong>Températures uniformes</strong> : on suppose la boisson bien mélangée.</li>
      <li><strong>Axe horizontal en énergie</strong> : le graphique montre les températures en fonction de l’énergie déjà transférée, pas en fonction du temps (la vitesse du transfert n’est pas modélisée).</li>
      <li>Les autres valeurs (huile, aluminium) sont des valeurs <strong>typiques</strong>.</li>
    </ul>);
  const panneauHypo = <div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>;
  const bloc = (cle, titre, contenu) => <Section titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;

  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleChaleur/>
      <style>{`
        .ch-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ch-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .ch-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ch-ex { grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); } }
        .ch-chips { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
        @media (min-width: 640px) { .ch-chips { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Chaleur, glaçon et changement d’état : capacité thermique et énergie massique</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Rafraîchir un soda avec des glaçons : température, énergie interne, ΔU = m × c × ΔT, fusion de la glace et état final du mélange.</div>
      {!enExplore && <div className={`ch-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : enDefi && defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'etat' ? suiviEtat : suiviMasse}/></div> : <div/>}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <div role="tablist" aria-label="Choix de la scène" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10 }}>
          {[['verre', '🧊 Le verre et les glaçons'], ['trois', '🌡️ Même énergie, trois corps']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={ong === k} onClick={() => setOng(k)} style={styleBouton(ong === k, BLEU)}>{l}</button>)}
        </div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Combien de glaçons faut-il, au minimum, pour qu’il en reste à la fin ?</li>
            <li>Comparez des glaçons à 0{NB}°C et à −18{NB}°C : la température finale change-t-elle beaucoup ? Pourquoi ?</li>
            <li>Doublez la masse de boisson et le nombre de glaçons : que devient la température finale ?</li>
            <li>Onglet « trois corps » : lequel s’échauffe le plus ? Que dire de sa capacité thermique massique ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_DU}{F_Q}<ul style={ULS}><li>Le transfert thermique va du chaud vers le froid, jusqu’à l’égalité des températures.</li><li>ΔU : solide ou liquide dont la température varie. Q = m × L : changement d’état, à température constante.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && (idx >= ETAPES.length - 1 || idE === 'hypo') && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
