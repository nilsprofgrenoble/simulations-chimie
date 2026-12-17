import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./justesseModele";
import { SvgJustesse, SvgStudent, SvgDixon, TableStudent, TableDixon } from "./JustesseScenes";
import { SvgRetenirJustesse, SvgRetenirEcartReduit, SvgRetenirRegle, SvgRetenirEffectifs, SvgRetenirDixon, SvgRetenirRisques } from "./JustesseSchemas";

// ====================================================
// SIM 433 — « Justesse et valeurs aberrantes (tests de Student et de Dixon) » (BTS Métiers de la chimie, Analyse, Mesures et fiabilité).
//  Référentiel, S5 « Comment valider une méthode d'analyse pour répondre aux besoins du client ? » (texte exact) : « Valider la justesse d’une méthode selon un critère fourni. » ;
//  « Utiliser un matériau de référence (interne ou certifié) et prendre en compte ses caractéristiques métrologiques pour réaliser un contrôle ou pour qualifier un appareillage. » ;
//  « Associer l’erreur systématique à la justesse d’une mesure. » ; « Associer l’erreur aléatoire à la fidélité d’une mesure. »
//  Mathématiques (tests d'hypothèse) : « Le test de Student est présenté sur des exemples en insistant sur son importance pour des échantillons de faibles effectifs. » ;
//  « valeurs aberrantes (test de Dixon simple avec soit valeur supérieure soit valeur inférieure aberrante) » ; « Analyser les risques d’erreur de première et de seconde espèce associés à la prise de décision. »
//  Situation fictive : un matériau de référence certifié de calcium dans l'eau, x_ref = 80,0 mg/L, dosé 6 fois (série A), puis 3 fois (série B), puis une 7e mesure suspecte (série C).
//  Notations (ordre d'apparition) : x_ref (valeur de référence), x̄ (moyenne), n (nombre de mesures), s (écart-type de la série), u (incertitude-type de la moyenne, s/√n), H₀ (hypothèse « méthode juste »),
//  α (risque), t (écart en nombre d'incertitudes-types), ν = n − 1 (degrés de liberté), t_c (valeur critique de Student), r (rapport de Dixon), Q_c (valeur critique de Dixon).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 433, CLE = 'jvt-guide-v1';
declarerDefis(SIM_ID, [['justesse', 'La méthode est-elle juste ?'], ['dixon', 'Valeur aberrante ou non ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const XREF = 80.0;
const SA = [80.6, 81.4, 80.2, 81.5, 80.9, 80.8], SB = [80.5, 81.4, 80.8], SC = [...SA, 83.9];
const DOM_A = [79.5, 82.5], DOM_C = [79.5, 84.5];
const Z = [0.34, -1.12, 0.78, 0.05, -0.41, 1.26, -0.67, 0.93, -0.18, -1.45, 0.52, 0.11, -0.88, 1.7, -0.29, 0.64, -1.03, 0.2, 0.86, -0.55];   // série « de départ » de l'exploration
const Z2 = [0.4, -0.6, 0.1, 0.9, -1.1, 0.3, -0.2, 0.7, -0.8, 0.5];
const OPT_J = [['sig', 'Écart significatif : on rejette l’hypothèse de justesse'], ['nonsig', 'Écart non significatif : on ne peut pas rejeter l’hypothèse de justesse']];
const OPT_D = [['ab', 'Valeur suspecte (aberrante) au risque choisi'], ['ok', 'Valeur non suspecte : on la garde dans le test']];
const echelle = vals => {
  const mn = Math.min(...vals), mx = Math.max(...vals), sp = Math.max(mx - mn, 1e-9), c = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20].find(p => sp * 1.3 / p <= 8) || 20;
  return { dom: [Math.floor((mn - sp * 0.15) / c + 1e-9) * c, Math.ceil((mx + sp * 0.15) / c - 1e-9) * c], pas: c };
};
const decimales = vals => Math.max(0, ...vals.map(v => { const t = String(v).split('.')[1]; return t ? t.length : 0; }));

export function SimulationJustesse() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviJ, noterJ] = useCompteurDefi(), [suiviD, noterD] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, table: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'mr', titre: 'Un matériau de référence',
      texte: <>Un laboratoire veut vérifier sa méthode de dosage du calcium dans l’eau. Il utilise un <strong>matériau de référence certifié</strong> : une eau dont la teneur en calcium est connue, <strong>x<sub>ref</sub> = 80,0{NB}mg/L</strong> (valeur fictive). Il le dose 6 fois dans les mêmes conditions : 80,6 ; 81,4 ; 80,2 ; 81,5 ; 80,9 ; 80,8{NB}mg/L (points bleus).</>,
      tache: { type: 'qcm', q: 'À quoi sert la valeur de référence du matériau ?', ordreFixe: true, bonne: 1,
        options: ['À choisir le risque du test statistique avant la série', 'À comparer la moyenne à la valeur certifiée connue', 'À supprimer l’erreur aléatoire de la méthode', 'À remplacer l’étalonnage de l’appareil'],
        expl: 'La valeur certifiée est connue à l’avance : l’écart entre la moyenne des mesures et cette valeur chiffre l’erreur systématique de la méthode, donc sa justesse.',
        indice: 'Quelle grandeur connaît-on d’avance pour un matériau de référence ?' } },
    { id: 'moy', titre: 'La moyenne des mesures',
      texte: <>Les 6 résultats ne sont pas identiques : le hasard joue. On résume la série par sa <strong>moyenne</strong> x̄. Rappel : n = 6 mesures (80,6 ; 81,4 ; 80,2 ; 81,5 ; 80,9 ; 80,8{NB}mg/L).</>,
      tache: { type: 'num', q: 'Que vaut la moyenne x̄, en mg/L ?', unite: 'mg/L', vrai: 80.9, tol: 0.0006, affiche: v => nb(v, 1), cs: 3, carnet: 'x̄',
        calcul: ['Somme : 80,6 + 81,4 + 80,2 + 81,5 + 80,9 + 80,8 = 485,4 mg/L.', 'x̄ = frac(485,4|6) = 80,9 mg/L (somme divisée par le nombre de mesures n = 6).'], pieges: [[485.4, 'C’est la somme : divisez par le nombre de mesures, n = 6.', 0.001]],
        expl: 'x̄ = frac(485,4|6) = 80,9 mg/L.', indice: 'Additionnez les 6 valeurs, puis divisez la somme par 6.' } },
    { id: 'ecart', titre: 'L’écart avec la référence',
      retenirTitre: 'Justesse et fidélité', retenir: <><SvgRetenirJustesse/><ul style={ULS}><li>Erreur systématique : moyenne décalée de la référence, défaut de justesse.</li><li>Erreur aléatoire : résultats dispersés, défaut de fidélité.</li></ul></>,
      texte: <>La justesse se chiffre par l’<strong>écart entre la moyenne et la valeur de référence</strong>. Rappel : x̄ = 80,9{NB}mg/L ; x<sub>ref</sub> = 80,0{NB}mg/L.</>,
      tache: { type: 'num', q: 'Que vaut l’écart x̄ − x_ref, en mg/L ?', unite: 'mg/L', vrai: 0.9, tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 'écart',
        calcul: ['x̄ − x_ref = 80,9 − 80,0 = 0,9 mg/L.'], pieges: [[80.9, 'C’est la moyenne : retirez la valeur de référence.', 0.001]],
        expl: 'x̄ − x_ref = 80,9 − 80,0 = 0,9 mg/L.', indice: 'Soustrayez la valeur de référence de la moyenne.' } },
    { id: 'u', titre: 'Cet écart peut-il venir du hasard ?',
      texte: <>Une autre série de 6 mesures donnerait une autre moyenne : la moyenne fluctue, moins que chaque mesure. On chiffre cette fluctuation par l’<strong>incertitude-type de la moyenne</strong> u = <Frac haut="s" bas="√n"/>, où s est l’<strong>écart-type de la série</strong> (calculé avec n − 1). La calculatrice (mode statistiques) donne <strong>s = 0,49{NB}mg/L</strong>. Rappel : n = 6.</>,
      tache: { type: 'num', q: 'Que vaut l’incertitude-type de la moyenne u, en mg/L ?', unite: 'mg/L', vrai: 0.49 / Math.sqrt(6), tol: 0.02, affiche: v => nb(v, 2), cs: 2, carnet: 'u',
        calcul: ['u = frac(s|√n) = frac(0,49|√6) = frac(0,49|2,449) = 0,20 mg/L.', 'Hypothèse : les 6 mesures sont indépendantes ; sans elle, cette formule ne s’applique pas.'], pieges: [[0.49 / 6, 'Vous avez divisé par n : il faut diviser par √n.'], [0.49, 'C’est s : divisez-le par √n pour obtenir l’incertitude-type de la moyenne.']],
        expl: 'u = frac(0,49|√6) = 0,20 mg/L.', indice: 'Calculez d’abord √6 (touche racine), puis divisez 0,49 par ce nombre.' } },
    { id: 'risque', titre: 'L’hypothèse et le risque',
      texte: <>On teste l’<strong>hypothèse H<sub>0</sub> : la méthode est juste</strong> (la valeur moyenne vraie des mesures est x<sub>ref</sub> ; l’écart observé vient du hasard). On fixe, <em>avant</em> d’analyser, le <strong>risque α = 5 %</strong>. On suppose aussi que les mesures sont indépendantes et suivent une loi normale.</>,
      tache: { type: 'qcm', q: 'Que signifie un risque α = 5 % ?', ordreFixe: true, bonne: 3,
        options: ['La probabilité que la méthode soit fausse', 'L’écart toléré est de 5 % de la valeur de référence du matériau', 'Une incertitude élargie égale à 5 % de x̄', 'Rejeter à tort une méthode juste dans 5 % des séries'],
        expl: 'Le risque α est la probabilité de rejeter H₀ alors qu’elle est vraie (erreur de première espèce). Ce n’est pas la probabilité que la méthode soit fausse.',
        indice: 'Imaginez une méthode vraiment juste, testée sur beaucoup de séries : dans quelle part des séries le test la rejettera-t-il ?' } },
    { id: 'stat', titre: 'L’écart en nombre d’incertitudes-types',
      texte: <>Le critère fourni compare l’écart à l’incertitude-type de la moyenne : <Formule><mi>t</mi><mo>=</mo><mfrac><mrow><mo>|</mo><mover><mi>x</mi><mo accent="true">¯</mo></mover><mo>−</mo><msub><mi>x</mi><mi>ref</mi></msub><mo>|</mo></mrow><mi>u</mi></mfrac></Formule> (t est sans unité). Rappel : écart = 0,9{NB}mg/L ; u = 0,20{NB}mg/L.</>,
      tache: { type: 'num', q: 'Que vaut t ?', unite: '', vrai: 0.9 / 0.2, tol: 0.03, affiche: v => nb(v, 1), cs: 2, carnet: 't',
        calcul: ['t = frac(0,9|0,20) = 4,5 (sans unité : mg/L divisé par mg/L).'], pieges: [[0.9 / 0.49, 'Vous avez divisé par s : le dénominateur est l’incertitude-type de la moyenne u = 0,20 mg/L.'], [0.2 / 0.9, 'Le rapport est inversé : l’écart est au numérateur.']],
        expl: 't = frac(0,9|0,20) = 4,5.', indice: 'Divisez l’écart par l’incertitude-type de la moyenne : les deux sont en mg/L.' } },
    { id: 'table', titre: 'Lire la valeur critique',
      retenirTitre: 'Écart en nombre d’incertitudes-types', retenir: <><SvgRetenirEcartReduit/><ul style={ULS}><li>On compare l’écart à l’incertitude-type de la moyenne.</li><li>u = <Frac haut="s" bas="√n"/> : plus n est grand, plus u est petit.</li></ul></>,
      texte: <>La valeur critique t<sub>c</sub> se lit dans la <strong>table de Student</strong> (test bilatéral : l’écart peut être dans les deux sens) pour ν = n − 1 degrés de liberté et le risque choisi, ici 5 %. Ici n = 6.</>,
      tache: { type: 'num', q: 'Quelle valeur critique t_c lit-on dans la table ?', unite: '', vrai: 2.571, tol: 0.0004, affiche: v => nb(v, 3), cs: 4, carnet: 't_c',
        calcul: ['ν = n − 1 = 5 degrés de liberté ; colonne « risque 5 % » : t_c = 2,571.'], pieges: [[2.776, 'Ligne ν = 4 : ici ν = n − 1 = 5.', 0.0004], [2.447, 'Ligne ν = 6 : ici ν = n − 1 = 5.', 0.0004], [4.032, 'Colonne du risque 1 % : on lit celle de 5 %.', 0.0004]],
        expl: 'ν = 5, risque 5 % : t_c = 2,571.', indice: 'ν = n − 1 ; lisez la ligne de ν et la colonne « risque 5 % ».' } },
    { id: 'decision', titre: 'Décider',
      texte: <>Rappel : t = 4,5 ; t<sub>c</sub> = 2,571 (ν = 5, risque 5 %). Règle : on <strong>rejette</strong> H<sub>0</sub> si t dépasse t<sub>c</sub>.</>,
      tache: { type: 'qcm', q: 'Que conclut-on ?', ordreFixe: true, bonne: 0,
        options: ['Rejet : t > t_c, écart significatif au risque 5 %', 'Pas de rejet : t dépasse la valeur critique, donc tout va bien', 'Pas de rejet : 0,9 mg/L est un écart trop petit', 'Rejet seulement si t dépasse 1,96 de la loi normale'],
        expl: 't = 4,5 est supérieur à t_c = 2,571 : t est dans la zone de rejet. Un écart de 0,9 mg/L est trop grand pour venir du seul hasard : on rejette l’hypothèse de justesse, avec un risque de 5 % de se tromper. La méthode a probablement un biais.',
        indice: 'Comparez t et t_c : lequel est le plus grand ?' } },
    { id: 'faible', titre: 'Avec seulement trois mesures',
      retenirTitre: 'Règle de décision de Student', retenir: <><SvgRetenirRegle/><ul style={ULS}><li>t &gt; t<sub>c</sub> : rejet, écart significatif au risque α.</li><li>t<sub>c</sub> se lit dans la table (ν = n − 1, risque α).</li></ul></>,
      texte: <>Un autre jour, 3 mesures seulement : 80,5 ; 81,4 ; 80,8{NB}mg/L. Même moyenne x̄ = 80,9{NB}mg/L (écart 0,9{NB}mg/L), s = 0,46{NB}mg/L, d’où <strong>t = 3,4</strong>. Table de Student, ν = 2, risque 5 % : <strong>t<sub>c</sub> = 4,303</strong> (la loi normale donnerait 1,96).</>,
      tache: { type: 'qcm', q: 'Que conclut-on ?', ordreFixe: true, bonne: 2,
        options: ['Rejet : t = 3,4 dépasse 1,96 (loi normale)', 'Rejet : l’écart de 0,9 mg/L est le même qu’avec 6 mesures', 'Pas de rejet : t = 3,4 est inférieur à t_c = 4,303 (ν = 2)', 'Pas de rejet : trois mesures prouvent que la méthode est juste'],
        expl: 't = 3,4 est inférieur à t_c = 4,303 : pas de rejet. Avec 3 mesures, la moyenne est très incertaine : la loi de Student exige un écart bien plus grand (4,303 au lieu de 1,96). Mais ne pas rejeter ne prouve pas que la méthode est juste : le test est peu puissant.',
        indice: 'Comparez t = 3,4 à la valeur critique de Student, pas à celle de la loi normale.' } },
    { id: 'suspecte', titre: 'Une valeur suspecte',
      retenirTitre: 'Petits effectifs', retenir: <><SvgRetenirEffectifs/><ul style={ULS}><li>Peu de mesures : t<sub>c</sub> est grand ; il faut un grand écart pour rejeter.</li><li>La loi de Student tient compte de s estimé sur peu de valeurs.</li></ul></>,
      texte: <>Une 7e mesure donne <strong>83,9{NB}mg/L</strong>, très au-dessus des six autres (80,2 ; 80,6 ; 80,8 ; 80,9 ; 81,4 ; 81,5{NB}mg/L). Pour savoir si elle est aberrante, on utilise le <strong>test de Dixon simple</strong> (valeur supérieure suspecte) : <Formule><mi>r</mi><mo>=</mo><mfrac><mtext>écart</mtext><mtext>étendue</mtext></mfrac></Formule> où l’écart est la différence entre la valeur suspecte et sa voisine, et l’étendue la plus grande valeur moins la plus petite (r sans unité).</>,
      tache: { type: 'num', q: 'Que vaut r ?', unite: '', vrai: 2.4 / 3.7, tol: 0.015, affiche: v => nb(v, 2), cs: 2, carnet: 'r',
        calcul: ['Valeur suspecte : 83,9 ; voisine : 81,5 ; écart = 2,4 mg/L.', 'Étendue = 83,9 − 80,2 = 3,7 mg/L.', 'r = frac(2,4|3,7) = 0,65 (sans unité).'], pieges: [[3.7 / 2.4, 'Le rapport est inversé : l’écart est au numérateur.'], [2.4, 'C’est l’écart seul : divisez par l’étendue.'], [3.7 / 83.9, 'L’étendue est 83,9 − 80,2, pas la valeur suspecte.']],
        expl: 'r = frac(2,4|3,7) = 0,65.', indice: 'Écart = valeur suspecte − valeur voisine ; étendue = plus grande − plus petite valeur.' } },
    { id: 'dixon', titre: 'La valeur critique de Dixon',
      retenirTitre: 'Test de Dixon', retenir: <><SvgRetenirDixon/><ul style={ULS}><li>r = <Frac haut="écart" bas="étendue"/>.</li><li>r &gt; Q<sub>c</sub> (table, n et α) : valeur suspecte.</li></ul></>,
      texte: <>La valeur critique Q<sub>c</sub> se lit dans la <strong>table de Dixon</strong> selon n (nombre de mesures, entre 3 et 10) et le risque. Ici n = 7 et le risque est 5 %.</>,
      tache: { type: 'num', q: 'Quelle valeur critique Q_c lit-on ?', unite: '', vrai: 0.568, tol: 0.003, affiche: v => nb(v, 3), cs: 3, carnet: 'Q_c',
        calcul: ['n = 7 ; colonne « risque 5 % » : Q_c = 0,568.'], pieges: [[0.526, 'Ligne n = 8 : ici n = 7.', 0.0008], [0.625, 'Ligne n = 6 : ici n = 7 mesures.', 0.0008], [0.680, 'Colonne du risque 1 % : on lit celle de 5 %.', 0.0008]],
        expl: 'n = 7, risque 5 % : Q_c = 0,568.', indice: 'Lisez la ligne n = 7 et la colonne « risque 5 % ».' } },
    { id: 'conclure', titre: 'Que faire de la valeur suspecte ?',
      texte: <>Rappel : r = 0,65 ; Q<sub>c</sub> = 0,568 (n = 7, risque 5 %). Le test de Dixon est un test statistique : il compare r à Q<sub>c</sub>.</>,
      tache: { type: 'qcm', q: 'Quelle démarche est correcte ?', ordreFixe: true, bonne: 1,
        options: ['La conserver : r est inférieur à Q_c et elle compte comme les autres', 'Valeur suspecte : chercher une cause avant de l’écarter, et le noter', 'L’écarter sans autre vérification, puisque le test l’a décidé seul', 'La remplacer par la moyenne des six autres'],
        expl: 'r = 0,65 est supérieur à Q_c = 0,568 : la valeur est suspecte au risque 5 %. Le test ne dit pas pourquoi elle est éloignée : on cherche une cause (manipulation, contamination, transcription). Si on l’écarte, on le note ; on ne la remplace pas par une autre valeur.',
        indice: 'Comparez r à Q_c, puis demandez-vous ce que le test peut, ou ne peut pas, expliquer.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Deux erreurs possibles', retenir: <><SvgRetenirRisques/><ul style={ULS}><li>Rejeter à tort une méthode juste : première espèce, probabilité α.</li><li>Ne pas voir un biais réel : seconde espèce ; pas de rejet ne prouve pas la justesse.</li></ul></>,
      texte: <>Vous savez relier l’erreur systématique à la justesse, comparer la moyenne d’un matériau de référence à sa valeur avec le test de Student, lire une valeur critique, juger une valeur suspecte avec le test de Dixon et dire ce que ces tests ne prouvent pas. En exploration, faites varier le biais réel, la dispersion, le nombre de mesures et le risque, et regardez la part de séries rejetées.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [vue, setVue] = useState('student');
  const [z, setZ] = useState(Z), [biais, setBiais] = useState(0.6), [sv, setSv] = useState(0.5), [nE, setNE] = useState(6), [alE, setAlE] = useState(0.05), [touche, setTouche] = useState(false), [taux, setTaux] = useState(null);
  const serieE = z.slice(0, nE).map(v => Math.round((XREF + biais + sv * v) * 100) / 100), jE = M.justesse(serieE, XREF, alE);
  const [z2, setZ2] = useState(Z2), [nD, setNDx] = useState(7), [alD, setAlD] = useState(0.05), [xs, setXs] = useState(83.5), [tauxD, setTauxD] = useState(null);
  const serieD = [...z2.slice(0, nD - 1).map(v => Math.round((81 + 0.45 * v) * 10) / 10), xs], dD = M.dixon(serieD, alD);
  const nouvelle = () => { setTouche(true); setTaux(null); setZ(Array.from({ length: 20 }, () => M.gauss(Math.random))); };
  const nouvelleD = () => { setTauxD(null); setZ2(Array.from({ length: 10 }, () => M.gauss(Math.random))); };
  const repeter = () => { setTouche(true); setTaux({ f: M.tauxRejet({ n: nE, biais, s: sv, alpha: alE, N: 1000 }, M.hasard()), n: nE, biais, sv, alE }); };
  const tauxAJour = taux && taux.n === nE && taux.biais === biais && taux.sv === sv && taux.alE === alE;
  const repeterD = () => setTauxD({ f: M.tauxDixon({ n: nD, alpha: alD, N: 1000 }, M.hasard()), n: nD, alD });

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('justesse'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi(t === 'justesse' ? { genre: 'justesse', d: M.tirageJustesse(r), rep: '', dec: '', verifie: false } : { genre: 'dixon', d: M.tirageDixon(r), rep: '', dec: '', verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, x = lireNombre(defi.rep);
    if (defi.genre === 'justesse') {
      const ecartAbs = Math.abs(d.m - d.xref), okN = accepte(x, defi.rep, d.t, 0.05), okD = defi.dec === (d.rejet ? 'sig' : 'nonsig');
      const pieges = [[ecartAbs / d.s, 'Vous avez divisé par s : le dénominateur est l’incertitude-type de la moyenne u.'], [ecartAbs / (d.s / d.n), 'Vous avez divisé s par n : il faut diviser par √n.'], [d.s / Math.sqrt(d.n) / ecartAbs, 'Le rapport est inversé : l’écart est au numérateur.']];
      const msg = !okN ? diagnostiquer(defi.rep, d.t, { pieges, tol: 0.05 }) : !defi.dec ? 't juste. Choisissez maintenant la décision.' : okD ? `✓ Juste : t = ${nb(d.t, 2)} ${d.rejet ? 'dépasse' : 'ne dépasse pas'} t_c = ${nb(d.tc, 3)}.` : `t juste, mais pas la décision : comparez t = ${nb(d.t, 2)} à t_c = ${nb(d.tc, 3)} (ν = ${d.n - 1}, risque ${M.nomRisque(d.alpha)}).`;
      const ok = okN && okD; setDefi(o => ({ ...o, verifie: true, ok, msg })); noterJ(ok);
    } else {
      const okN = accepte(x, defi.rep, d.r, 0.04), okD = defi.dec === (d.aberrante ? 'ab' : 'ok');
      const s = [...d.vals].sort((p, q) => p - q), nn = s.length;
      const pieges = [[d.etendue / Math.abs(d.suspect - d.voisine), 'Le rapport est inversé : l’écart est au numérateur.'], [Math.abs(d.suspect - d.voisine) / d.suspect, 'Il faut diviser par l’étendue (plus grande moins plus petite valeur).'], [Math.abs(d.suspect - (d.cote === 'haut' ? s[0] : s[nn - 1])) / d.etendue, 'L’écart se calcule avec la voisine de la valeur suspecte, pas avec l’autre extrémité.']];
      const msg = !okN ? diagnostiquer(defi.rep, d.r, { pieges, tol: 0.04 }) : !defi.dec ? 'r juste. Choisissez maintenant la décision.' : okD ? `✓ Juste : r = ${nb(d.r, 2)} ${d.aberrante ? 'dépasse' : 'ne dépasse pas'} Q_c = ${nb(d.qc, 3)}.` : `r juste, mais pas la décision : comparez r = ${nb(d.r, 2)} à Q_c = ${nb(d.qc, 3)} (n = ${d.n}, risque ${M.nomRisque(d.alpha)}).`;
      const ok = okN && okD; setDefi(o => ({ ...o, verifie: true, ok, msg })); noterD(ok);
    }
  };
  const dm = defi ? (defi.genre === 'justesse' ? defi.d.dm : decimales(defi.d.vals)) : 1;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['justesse', 'Justesse'], ['dixon', 'Valeur aberrante']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'justesse' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : la méthode est-elle juste ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>On dose {defi.d.n} fois un matériau de référence ({defi.d.quoi}) : valeur de référence <strong>x<sub>ref</sub> = {nb(defi.d.xref, dm)}{NB}{defi.d.unite}</strong>. Résultats : moyenne <strong>x̄ = {nb(defi.d.m, dm)}{NB}{defi.d.unite}</strong>, écart-type <strong>s = {nb(defi.d.s, dm)}{NB}{defi.d.unite}</strong>. Risque choisi : <strong>{M.nomRisque(defi.d.alpha)}</strong>, test bilatéral de Student avec n − 1 degrés de liberté. Calculez t = <Frac haut="e" bas="u"/> avec e = |x̄ − x<sub>ref</sub>| et u = <Frac haut="s" bas="√n"/> (positif, 2 chiffres significatifs), puis décidez.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>t = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Statistique t" style={{ ...champ, width: 100 }}/></label>
      <div role="radiogroup" aria-label="Décision" style={{ display: 'grid', gap: 6, marginTop: 8 }}>
        {OPT_J.map(([v, t]) => <label key={v} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', minHeight: 44, padding: '6px 8px', borderRadius: 10, border: `1.5px solid ${defi.dec === v ? BLEU : KIT.bord}`, background: defi.dec === v ? '#e0f2fe' : '#fff', cursor: 'pointer' }}>
          <input type="radio" name="decj" checked={defi.dec === v} onChange={() => majDefi({ dec: v })}/>{t}</label>)}
      </div>
      <div style={{ marginTop: 8 }}><Section titre="Table de Student (valeurs critiques)" ouvert={ouv.table} onBascule={() => setOuv(o => ({ ...o, table: !o.table }))}>{indicesProfond(<TableStudent/>)}</Section></div>
      <IndiceDefi cache={defi.verifie && defi.ok}>t = <Frac haut="e" bas="u"/> avec e = |x̄ − x<sub>ref</sub>| et u = <Frac haut="s" bas="√n"/>. Puis lisez t<sub>c</sub> dans la table (ligne ν = n − 1, colonne du risque) : rejet si t &gt; t<sub>c</sub>.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : valeur aberrante ou non ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>{defi.d.n} dosages d’un même échantillon ({defi.d.quoi}, en {defi.d.unite}) : <strong>{defi.d.vals.map(v => nb(v, dm)).join(' ; ')}</strong>. Test de Dixon simple, risque <strong>{M.nomRisque(defi.d.alpha)}</strong> : r = <Frac haut="écart" bas="étendue"/> pour la valeur la plus éloignée de ses voisines (valeur supérieure ou inférieure). Calculez r (2 chiffres significatifs), puis décidez.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>r = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Rapport r de Dixon" style={{ ...champ, width: 100 }}/></label>
      <div role="radiogroup" aria-label="Décision" style={{ display: 'grid', gap: 6, marginTop: 8 }}>
        {OPT_D.map(([v, t]) => <label key={v} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', minHeight: 44, padding: '6px 8px', borderRadius: 10, border: `1.5px solid ${defi.dec === v ? BLEU : KIT.bord}`, background: defi.dec === v ? '#e0f2fe' : '#fff', cursor: 'pointer' }}>
          <input type="radio" name="decd" checked={defi.dec === v} onChange={() => majDefi({ dec: v })}/>{t}</label>)}
      </div>
      <div style={{ marginTop: 8 }}><Section titre="Table de Dixon (valeurs critiques)" ouvert={ouv.table} onBascule={() => setOuv(o => ({ ...o, table: !o.table }))}>{indicesProfond(<TableDixon/>)}</Section></div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Rangez les valeurs. Écart = valeur suspecte − voisine la plus proche ; étendue = plus grande − plus petite. Puis lisez Q<sub>c</sub> (ligne n, colonne du risque) : valeur suspecte si r &gt; Q<sub>c</sub>.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'justesse'
        ? <>Écart = |{nb(defi.d.m, dm)} − {nb(defi.d.xref, dm)}| = {nb(Math.abs(defi.d.m - defi.d.xref), dm)}{NB}{defi.d.unite} ; u = <Frac haut={nb(defi.d.s, dm)} bas={`√${defi.d.n}`}/> = {nb(defi.d.u, 3)} ; t = <Frac haut={nb(Math.abs(defi.d.m - defi.d.xref), dm)} bas={nb(defi.d.u, 3)}/> = <strong>{nb(defi.d.t, 2)}</strong>. t<sub>c</sub> = {nb(defi.d.tc, 3)} (ν = {defi.d.n - 1}, risque {M.nomRisque(defi.d.alpha)}) : <strong>{defi.d.rejet ? 'écart significatif, on rejette' : 'écart non significatif, on ne rejette pas'}</strong>.</>
        : <>Valeur suspecte : {nb(defi.d.suspect, dm)} ; voisine : {nb(defi.d.voisine, dm)} ; écart = {nb(Math.abs(defi.d.suspect - defi.d.voisine), dm)} ; étendue = {nb(defi.d.etendue, dm)} ; r = <Frac haut={nb(Math.abs(defi.d.suspect - defi.d.voisine), dm)} bas={nb(defi.d.etendue, dm)}/> = <strong>{nb(defi.d.r, 2)}</strong>. Q<sub>c</sub> = {nb(defi.d.qc, 3)} (n = {defi.d.n}, risque {M.nomRisque(defi.d.alpha)}) : <strong>{defi.d.aberrante ? 'valeur suspecte' : 'valeur non suspecte'}</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!defi) return null;
    if (defi.genre === 'justesse') {
      const d = defi.d, dem = Math.max(Math.abs(d.m - d.xref) * 1.8, d.s * 1.5), c = (d.m + d.xref) / 2, e = echelle([c - dem, c + dem]);
      return <SvgJustesse dom={e.dom} pas={e.pas} xref={d.xref} pts={[]} moy={d.m} montre={{ moy: true, ecart: true }} etroit={etroit} unite={d.unite} dec={dm} titre="Valeur de référence et moyenne du défi"/>;
    }
    const e = echelle(defi.d.vals);
    return <div style={{ display: 'grid', gap: 8 }}><SvgDixon vals={defi.d.vals} dom={e.dom} pas={e.pas} etroit={etroit} unite={defi.d.unite} dec={dm} titre="Les valeurs de ce défi"/></div>;
  };

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Indépendance</strong> : les mesures sont répétées dans les mêmes conditions et ne dépendent pas les unes des autres ; c’est ce qui justifie u = <Frac haut="s" bas="√n"/>.</li>
      <li><strong>Loi normale</strong> : les mesures suivent une loi normale. Avec 3 à 10 valeurs, on ne peut pas la vérifier : l’hypothèse est à discuter, et les tests de Student et de Dixon y sont sensibles.</li>
      <li><strong>Valeur de référence exacte</strong> : l’incertitude de la valeur certifiée est ici négligée. Un traitement complet en tiendrait compte (« caractéristiques métrologiques » du matériau) : l’écart serait comparé à une incertitude plus grande, et on rejetterait un peu moins souvent.</li>
      <li><strong>Risque choisi avant l’analyse</strong> : α = 5 % ici, test bilatéral (l’écart peut être dans les deux sens). Le choisir après avoir vu les résultats n’a pas de sens.</li>
      <li><strong>Valeurs de tables</strong> : Student bilatéral (ν = n − 1) et Dixon simple r<sub>10</sub> (3 ≤ n ≤ 10), lues dans les tables affichées. Dixon : une seule valeur suspecte, testée une fois ; table <strong>bilatérale</strong> (la valeur la plus éloignée, vers le haut ou vers le bas, est testée avec la même colonne) : une table unilatérale, que certains manuels utilisent, donne d’autres valeurs critiques.</li>
      <li><strong>Ce que le test ne dit pas</strong> : ne pas rejeter ne prouve pas la justesse (surtout avec peu de mesures) ; une valeur signalée par Dixon n’est écartée qu’avec une cause identifiée et notée.</li>
      <li><strong>Valeurs fictives</strong> : matériau, résultats et tirages sont inventés.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Mettez le biais réel à 0 et répétez 1 000 séries : quelle part est rejetée ? Comparez au risque choisi, pour n = 3 puis n = 20.</li>
        <li>Gardez un biais de 0,3 mg/L : combien de mesures faut-il pour le détecter dans la plupart des séries ?</li>
        <li>Passez le risque de 5 % à 1 % : que deviennent les rejets à tort (biais nul) et les biais détectés ?</li>
        <li>Dixon : déplacez la valeur suspecte. À partir de quelle valeur devient-elle aberrante ? Que change n ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Justesse : écart entre la moyenne et la valeur de référence ; erreur systématique.</li>
        <li>Student : t = frac(e|u) avec e = |x̄ − x_ref|, u = frac(s|√n) ; rejet si t &gt; t_c (ν = n − 1, risque α).</li>
        <li>Peu de mesures : t_c grand ; ne pas rejeter ne prouve pas la justesse.</li>
        <li>Dixon : r = frac(écart|étendue) ; valeur suspecte si r &gt; Q_c ; chercher une cause avant d’écarter.</li>
      </ul>)}
    </Section>);

  // ---------- scènes ----------
  const sceneGuide = () => {
    const A = { dom: DOM_A, xref: XREF, pts: SA, etroit }, uA = 0.49 / Math.sqrt(6);
    if (idE === 'mr' || idE === 'moy') return <SvgJustesse {...A}/>;
    if (idE === 'ecart') return <SvgJustesse {...A} moy={80.9} montre={{ moy: true, ecart: true }}/>;
    if (idE === 'u') return <SvgJustesse {...A} moy={80.9} montre={{ moy: true }}/>;
    if (idE === 'risque' || idE === 'stat') return <SvgJustesse {...A} moy={80.9} u={uA} montre={{ moy: true, u: true, ecart: true }}/>;
    if (idE === 'table') return <div style={{ display: 'grid', gap: 8 }}><SvgJustesse {...A} moy={80.9} u={uA} montre={{ moy: true, u: true, ecart: true }}/><TableStudent/></div>;
    if (idE === 'decision') return <SvgStudent nu={5} alpha={0.05} etroit={etroit}/>;
    if (idE === 'faible') return <div style={{ display: 'grid', gap: 8 }}><SvgJustesse dom={DOM_A} xref={XREF} pts={SB} moy={80.9} u={0.458 / Math.sqrt(3)} montre={{ moy: true, u: true, ecart: true }} etroit={etroit} titre="Trois mesures seulement"/><SvgStudent nu={2} alpha={0.05} normale etroit={etroit}/></div>;
    if (idE === 'suspecte') return <SvgDixon vals={SC} dom={DOM_C} etroit={etroit} montre={{ gap: true, etendue: true }} titre="Sept mesures, une valeur suspecte"/>;
    if (idE === 'dixon') return <div style={{ display: 'grid', gap: 8 }}><SvgDixon vals={SC} dom={DOM_C} etroit={etroit} montre={{ gap: true, etendue: true }} titre="Sept mesures, une valeur suspecte"/><TableDixon/></div>;
    if (idE === 'conclure') return <SvgDixon vals={SC} dom={DOM_C} etroit={etroit} montre={{ gap: true, etendue: true }} titre="Sept mesures, une valeur suspecte"/>;
    return <SvgStudent nu={5} alpha={0.05} t={4.5} etroit={etroit} titre="Série de 6 mesures : t dans la zone de rejet"/>;
  };

  const ligne = (t, v, c) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{t}</span><strong style={{ color: c || KIT.txt }}>{v}</strong></div>;
  const selectChamp = (titre, val, set, opts, fmt) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={val} onChange={ev => { set(Number(ev.target.value)); setTaux(null); setTauxD(null); }} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(v => <option key={v} value={v}>{fmt(v)}</option>)}</select></label>;
  const explorationStudent = (
    <div className="jvt-ex">
      <div className="jvt-a" style={{ display: 'grid', gap: 8 }}>
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Changez le biais ou le nombre de mesures, ou tirez une nouvelle série.</div>}
        <SvgJustesse dom={[XREF - 2.5, XREF + 3.5]} xref={XREF} pts={serieE} moy={jE.m} u={jE.u} montre={{ moy: true, u: true, ecart: true }} etroit={etroit} titre="Une série de mesures du matériau de référence" dec={1}/>
        <SvgStudent nu={nE - 1} alpha={alE} t={jE.t} etroit={etroit} titre="Où se place t ?"/>
        <div role="status" style={{ ...styleBoite, padding: '8px 12px', fontSize: 14.5, textAlign: 'center', color: KIT.txt, lineHeight: 1.5 }}>
          x̄ = {nb(jE.m, 2)}{NB}mg/L, s = {nb(jE.s, 2)}{NB}mg/L, u = {nb(jE.u, 2)}{NB}mg/L : t = <strong>{nb(jE.t, 2)}</strong> contre t<sub>c</sub> = {nb(jE.tc, 3)} → <strong style={{ color: jE.rejet ? '#dc2626' : '#15803d' }}>{jE.rejet ? 'rejet : écart significatif' : 'pas de rejet'}</strong>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={nouvelle} style={styleBouton(true, BLEU)}><Pic n="refresh"/>Nouvelle série</button>
          <button onClick={repeter} style={styleBouton(false)}>Répéter 1 000 séries</button>
        </div>
        {taux && <div style={{ ...styleBoite, padding: '8px 12px' }}>
          {!tauxAJour && <div style={{ fontSize: 13, color: '#b45309', marginBottom: 4 }}>Réglages modifiés depuis ce bilan : répétez les séries.</div>}
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Bilan de 1 000 séries de {taux.n} mesures</div>
          {ligne('séries rejetées', `${nb(taux.f * 100, 1)} %`, taux.f > 0.5 ? '#dc2626' : '#15803d')}
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginTop: 2 }}>{taux.biais === 0 ? `Le biais réel est nul : ces rejets sont des rejets à tort, leur part est proche du risque choisi (${M.nomRisque(taux.alE)}).` : `Le biais réel est de ${nb(taux.biais, 1)} mg/L : les séries non rejetées sont des biais non vus (erreur de seconde espèce).`}</div>
        </div>}
      </div>
      <div className="jvt-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          {selectChamp('Biais réel de la méthode', biais, setBiais, [0, 0.3, 0.6, 1, 2], v => `${nb(v, 1)} mg/L`)}
          {selectChamp('Dispersion réelle des mesures s', sv, setSv, [0.3, 0.5, 1], v => `${nb(v, 1)} mg/L`)}
          {selectChamp('Nombre de mesures n', nE, setNE, [3, 4, 6, 10, 20], v => `${v} mesures`)}
          {selectChamp('Risque α', alE, setAlE, [0.10, 0.05, 0.01], v => M.nomRisque(v))}
          <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Matériau certifié : x<sub>ref</sub> = 80,0{NB}mg/L (valeur fictive). Le biais réel est connu ici seulement : au laboratoire, on ne le connaît pas.</div>
        </div>
      </div>
    </div>);
  const explorationDixon = (
    <div className="jvt-ex">
      <div className="jvt-a" style={{ display: 'grid', gap: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Faites glisser le rond orange (valeur suspecte) sur l’axe.</div>
        <SvgDixon vals={serieD} dom={[79.5, 86]} pas={0.5} cote={dD.cote} montre={{ gap: true, etendue: true }} etroit={etroit} onSuspect={v => setXs(Math.round(v * 10) / 10)} iSuspect={serieD.length - 1} titre="Une série de mesures et une valeur mobile"/>
        <div role="status" style={{ ...styleBoite, padding: '8px 12px', fontSize: 14.5, textAlign: 'center', color: KIT.txt, lineHeight: 1.5 }}>
          valeur extrême : {nb(dD.suspect, 1)}{NB}mg/L ; r = <strong>{nb(dD.r, 2)}</strong> contre Q<sub>c</sub> = {nb(dD.qc, 3)} → <strong style={{ color: dD.aberrante ? '#dc2626' : '#15803d' }}>{dD.aberrante ? 'valeur suspecte' : 'valeur non suspecte'}</strong>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={nouvelleD} style={styleBouton(true, BLEU)}><Pic n="refresh"/>Nouvelle série</button>
          <button onClick={repeterD} style={styleBouton(false)}>1 000 séries sans valeur aberrante</button>
        </div>
        {tauxD && <div style={{ ...styleBoite, padding: '8px 12px' }}>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Séries normales de {tauxD.n} valeurs, sans valeur aberrante</div>
          {ligne('séries où le test signale une valeur', `${nb(tauxD.f * 100, 1)} %`)}
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginTop: 2 }}>Ce sont de fausses alarmes : leur part est proche du risque choisi ({M.nomRisque(tauxD.alD)}). Un test statistique se trompe parfois, même sur des mesures normales.</div>
        </div>}
      </div>
      <div className="jvt-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          {selectChamp('Nombre de mesures n', nD, setNDx, [5, 7, 9], v => `${v} mesures`)}
          {selectChamp('Risque α', alD, setAlD, [0.10, 0.05, 0.01], v => M.nomRisque(v))}
          <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Test de Dixon simple : on teste la valeur la plus éloignée de ses voisines, en haut ou en bas. Les autres valeurs sont tirées autour de 81,0{NB}mg/L (valeurs fictives).</div>
        </div>
      </div>
    </div>);
  const exploration = (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 8 }}>
        {[['student', 'Justesse (Student)'], ['dixon', 'Valeur suspecte (Dixon)']].map(([v, l]) => <button key={v} onClick={() => setVue(v)} aria-pressed={vue === v} style={stylePetitBouton(vue === v, BLEU)}>{l}</button>)}
      </div>
      {vue === 'student' ? explorationStudent : explorationDixon}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .jvt-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .jvt-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .jvt-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .jvt-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } .jvt-ex > .jvt-a { grid-column: 1; grid-row: 1; } .jvt-ex > .jvt-c { grid-column: 2; grid-row: 1; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Justesse et valeurs aberrantes (tests de Student et de Dixon)</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une méthode est-elle juste ? Une valeur est-elle aberrante ? Deux tests pour décider, et ce qu’ils ne disent pas.</div>
      {!enExplore && <div className={`jvt-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'justesse' ? suiviJ : suiviD}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
