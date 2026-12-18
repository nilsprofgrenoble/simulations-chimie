import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./cmesModele";
import { ChaineSvg, BainSonde, GrapheT, PhMetre, GrapheE, SvgChaineCarte, SvgCaractCarte, SvgConditionsCarte, SvgEtalCarte, SvgPanneCarte } from "./CmesScenes";

// ====================================================
// SIM 456 — « Chaîne de mesure au laboratoire : choisir, adapter, étalonner, détecter une défaillance » (BTS Métiers de la chimie, Analyse,
//  chapitre « Mesures et fiabilité »). Référentiel, « Comment choisir et mettre en œuvre une chaîne de mesure ? » (texte exact) :
//  « Déterminer la grandeur d’entrée d’une chaîne de mesure. » ; « À partir d’une documentation, choisir une chaîne de mesure adaptée au cahier des charges. » ;
//  « Adapter les conditions de l’expérience à une chaîne de mesure fournie. » ; « Valider à l’aide des résultats expérimentaux le choix de la chaîne de mesure
//  et des conditions de l’expérience. » ; « Détecter une éventuelle défaillance d’une chaîne de mesure. » ; « Identifier le capteur ou le détecteur sur une chaîne
//  de mesure numérique. » ; « Étalonner une chaîne de mesure à partir d’une procédure donnée. »
//  Ne duplique pas : 372 et 374 (1STL : caractéristique d’un capteur, conditionneur, CAN), 410 (1STL, ALI). Ici : instruments du laboratoire (sondes de
//  température, pH-mètre, spectrophotomètre), documentation, conditions de mesure, étalonnage à deux tampons, défaillances. Un seul calcul, très simple (la pente).
//  Notations : t₉₀ (s) temps de réponse à 90 % ; E (mV) potentiel de l’électrode ; E₇, E₄ (mV) dans les tampons 7,00 et 4,01 ; s (mV par unité de pH) pente = sensibilité.
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 456, CLE = 'cmes-guide-v1';
declarerDefis(SIM_ID, [['choix', 'Choisir la sonde adaptée'], ['etal', 'Accepter ou refuser un étalonnage']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const E7P = -6, E4P = 165, CALP = M.etalonner(E7P, E4P), E7B = 31, E4B = 189, CALB = M.etalonner(E7B, E4B);
const S_P = Math.round(CALP.s * 10) / 10, PCT_P = Math.round(CALP.pct * 10) / 10, S_B = Math.round(CALB.s * 10) / 10, PCT_B = Math.round(CALB.pct);
const T_IMM = Math.round(M.tSensible(60, 20, M.SONDES.pt100.lambda) * 10) / 10;       // 54,6 °C
const courbePt = (Tf, tmax, s = 'pt100') => Array.from({ length: 121 }, (_, i) => { const t = tmax * i / 120; return { t, T: M.affichage(M.reponse(M.T_AIR, Tf, t, M.SONDES[s].t90), s).val }; });
const PTH = th => th.toFixed(2).replace('.', ',');
const ficheDoc = (ids = M.ORDRE_SONDES) => (<div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, color: KIT.txt, minWidth: 330 }}>
  <thead><tr>{['sonde', 'étendue (°C)', 'résolution', 't₉₀', 'exactitude'].map(h => <th key={h} style={{ textAlign: 'left', padding: '3px 7px', borderBottom: `1px solid ${KIT.bord}` }}>{h}</th>)}</tr></thead>
  <tbody>{ids.map(k => { const S = M.SONDES[k]; return <tr key={k}><td style={{ padding: '3px 7px', fontWeight: 700 }}>{S.court}</td><td style={{ padding: '3px 7px', whiteSpace: 'nowrap' }}>{nb(S.min, 0)} à {nb(S.max, 0)}</td><td style={{ padding: '3px 7px', whiteSpace: 'nowrap' }}>{nb(S.res, S.res < 1 ? 1 : 0)}{NB}°C</td><td style={{ padding: '3px 7px', whiteSpace: 'nowrap' }}>{S.t90}{NB}s</td><td style={{ padding: '3px 7px', whiteSpace: 'nowrap' }}>±{NB}{nb(S.exact, 1)}{NB}°C</td></tr>; })}</tbody></table>
  <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>Extraits de notices (valeurs fictives réalistes) ; t₉₀ mesuré dans l’eau agitée.</div></div>);
const OPTS_ETAL = [['accepter', 'Accepter l’étalonnage'], ['pente', 'Refuser : pente hors limites'], ['decalage', 'Refuser : décalage hors limites'], ['deux', 'Refuser : pente et décalage hors limites']];

export function SimulationChaineMesureBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, doc: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'entree', titre: 'La grandeur d’entrée',
      texte: <>Un <strong>pH-mètre</strong> est une chaîne de mesure numérique : une électrode de verre combinée plonge dans la solution ; un amplificateur, un convertisseur analogique-numérique (CAN) et un microcontrôleur traitent son signal ; un écran affiche le résultat.</>,
      tache: { type: 'qcm', q: 'Quelle est la grandeur d’entrée de cette chaîne de mesure ?', ordreFixe: true, bonne: 1,
        options: ['La tension délivrée par l’électrode', 'Le pH de la solution', 'Le nombre binaire en sortie du CAN', 'La température de la solution'],
        expl: 'La grandeur d’entrée est celle que la chaîne doit mesurer : le pH de la solution. La tension de l’électrode est la grandeur de sortie du capteur (et l’entrée du conditionneur). La température n’est pas mesurée par l’électrode : c’est une grandeur d’influence, que le pH-mètre compense avec une sonde séparée.',
        indice: 'Que veut connaître la personne qui utilise un pH-mètre ?' } },
    { id: 'detecteur', titre: 'Repérer le détecteur',
      texte: <>Voici la chaîne de mesure d’un <strong>spectrophotomètre UV-visible</strong>. Dans un appareil d’analyse, on appelle <strong>détecteur</strong> l’élément qui reçoit le signal venant de l’échantillon et le convertit en signal électrique : il joue le rôle du capteur.</>,
      tache: { type: 'qcm', q: 'Quel élément est le détecteur de cette chaîne ?', ordreFixe: true, bonne: 3,
        options: ['La lampe', 'Le réseau de diffraction', 'La cuve', 'La photodiode'],
        expl: 'La photodiode reçoit la lumière transmise par l’échantillon et délivre un courant électrique : c’est le détecteur. La lampe et le réseau préparent la lumière ; la cuve contient l’échantillon ; l’amplificateur est le conditionneur. Autres détecteurs : détecteur UV en CLHP, catharomètre ou FID en CPG.',
        indice: 'Quel élément transforme de la lumière en courant électrique ?' } },
    { id: 'doc', titre: 'Choisir avec la documentation',
      retenirTitre: 'Chaîne de mesure numérique', retenir: <><SvgChaineCarte/><ul style={ULS}><li>Grandeur d’entrée : celle qu’on veut mesurer.</li><li>Capteur ou détecteur : premier élément, il la convertit en signal électrique.</li></ul></>,
      texte: <>Le laboratoire dispose de trois sondes de température. Leurs notices indiquent l’<strong>étendue de mesure</strong> (valeurs mesurables), la <strong>résolution</strong> (plus petite variation affichée), le <strong>temps de réponse t₉₀</strong> (durée pour parcourir 90 % d’un changement brusque) et l’exactitude. Cahier des charges : suivre la température d’un <strong>four de calcination</strong> jusqu’à 550{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quelle sonde choisir ?', ordreFixe: true, bonne: 2,
        options: ['La sonde Pt100', 'La thermistance CTN', 'Le thermocouple K', 'Aucune des trois sondes'],
        expl: 'Seul le thermocouple K a une étendue qui va jusqu’à 550 °C (jusqu’à 1 000 °C). La Pt100 s’arrête à 250 °C, la CTN à 100 °C : au-delà, la mesure est impossible (affichage « OL ») et la sonde peut être détruite.',
        indice: 'Quelle colonne de la notice faut-il regarder en premier ?' } },
    { id: 'rapide', titre: 'Un deuxième cahier des charges',
      texte: <>Cahier des charges : suivre l’échauffement d’une <strong>dissolution exothermique</strong>, de 20 à 45{NB}°C ; la température monte en une dizaine de secondes et on veut lire le <strong>dixième de degré</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle sonde choisir ?', ordreFixe: true, bonne: 0,
        options: ['La thermistance CTN', 'La sonde Pt100 gainée', 'Le thermocouple K fin', 'Aucune des trois sondes'],
        expl: 'La CTN couvre 20 à 45 °C, affiche le dixième de degré et répond en 3 s. La Pt100 est trop lente (t₉₀ = 25 s) : elle « lisserait » l’échauffement. Le thermocouple répond vite, mais n’affiche que le degré.',
        indice: 'Trois critères : étendue, résolution, temps de réponse. Une seule sonde les remplit tous.' } },
    { id: 'attendre', titre: 'Attendre le temps de réponse',
      retenirTitre: 'Caractéristiques d’une chaîne de mesure', retenir: <><SvgCaractCarte/><ul style={ULS}><li>Étendue : valeurs mesurables ; résolution : plus petite variation affichée.</li><li>Temps de réponse t₉₀ ; sensibilité : variation de la sortie par unité d’entrée.</li></ul></>,
      texte: <>On mesure la température d’un bain thermostaté à 37{NB}°C avec la <strong>sonde Pt100</strong> (la plus exacte). On la sort de l’air de la pièce (20{NB}°C) et on la plonge à t = 0. Sa notice indique t₉₀ = 25{NB}s. Le graphique montre ce qu’affiche la sonde.</>,
      tache: { type: 'qcm', q: 'À quel moment noter la température du bain ?', ordreFixe: true, bonne: 2,
        options: ['Dès que la sonde est plongée dans le bain', 'À t₉₀ exactement, au bout de 25 s', 'Après plusieurs t₉₀, affichage stable', 'Dès que l’affichage dépasse 37 °C'],
        expl: 'À t₉₀, il reste encore 10 % de l’écart : la sonde affiche environ 35,3 °C. Il faut attendre plusieurs t₉₀ (vers 3 t₉₀, l’écart restant est inférieur à 0,1 %) et vérifier que l’affichage est stable. Une sonde du premier ordre ne dépasse pas la valeur finale.',
        indice: 'À t₉₀, quelle part de l’écart reste-t-il à parcourir ?' } },
    { id: 'immersion', titre: 'Adapter les conditions : l’immersion',
      texte: <>Dans un bain à 60{NB}°C, la Pt100 se stabilise à <strong>{nb(T_IMM, 1)}{NB}°C</strong> alors qu’un thermomètre de référence indique 60,0{NB}°C. La sonde n’est enfoncée que de 20{NB}mm ; sa notice indique : « immersion minimale 60{NB}mm ».</>,
      tache: { type: 'qcm', q: 'Que faire ?', ordreFixe: true, bonne: 3,
        options: ['Ajouter 5,4 °C à toutes les mesures suivantes', 'Changer de sonde : cette Pt100 est défectueuse', 'Attendre encore : pas fini de monter', 'L’enfoncer d’au moins 60 mm, puis relire'],
        expl: 'Trop peu immergée, la sonde est refroidie par sa gaine et par l’air : elle indique moins que le bain. On adapte les conditions à la chaîne fournie : immersion d’au moins 60 mm, puis lecture stable. Corriger après coup serait faux (l’écart dépend de l’immersion et de l’écart avec l’air) ; la sonde n’est pas en panne et l’affichage est déjà stable.',
        indice: 'Relisez la notice : quelle condition n’est pas respectée ?' } },
    { id: 'valider', titre: 'Valider par une mesure de référence',
      texte: <>Bien immergée, la Pt100 est contrôlée dans la <strong>glace fondante</strong> (0{NB}°C, référence facile à réaliser) : elle affiche <strong>0,2{NB}°C</strong> une fois stable. Notice : exactitude ±{NB}0,3{NB}°C. Cahier des charges : connaître la température du bain à ±{NB}0,5{NB}°C près.</>,
      tache: { type: 'qcm', q: 'Le choix de la sonde et des conditions est-il validé ?', ordreFixe: true, bonne: 0,
        options: ['Oui : écart de 0,2 °C, dans l’exactitude', 'Non : une sonde juste afficherait 0,0 °C', 'Non : la glace fondante n’est pas une référence de température', 'On ne peut rien dire sans dix mesures'],
        expl: 'L’écart à la référence (0,2 °C) est inférieur à l’exactitude annoncée (0,3 °C) et à ce que demande le cahier des charges (0,5 °C) : le choix est validé par l’expérience. Aucun instrument n’affiche exactement la valeur vraie ; on juge l’écart par rapport à une tolérance. Hypothèse : ce contrôle porte sur un seul point (0 °C) ; on suppose l’erreur de la sonde du même ordre à 60 °C, ce qu’un second point de référence permettrait de vérifier.',
        indice: 'Comparez l’écart observé à l’exactitude de la notice.' } },
    { id: 'procedure', titre: 'Étalonner un pH-mètre : la procédure',
      retenirTitre: 'Bonnes conditions de mesure', retenir: <><SvgConditionsCarte/><ul style={ULS}><li>Respecter la notice : immersion, temps de réponse, lecture stable.</li><li>Valider sur une référence (glace fondante, tampon de contrôle).</li></ul></>,
      texte: <>Procédure du laboratoire :
        <ol style={{ margin: '6px 0 0', paddingLeft: 22, lineHeight: 1.55 }}>
          <li>Rincer l’électrode à l’eau distillée, sécher sans frotter.</li>
          <li>Plonger dans le tampon 7,00 ; attendre la stabilité ; valider.</li>
          <li>Rincer, sécher ; tampon 4,01 ; attendre ; valider.</li>
          <li>L’appareil calcule la pente et le décalage. Accepter si la pente est entre {M.CRIT.pMin}{NB}% et {M.CRIT.pMax}{NB}% de la pente théorique et si le décalage est entre −{M.CRIT.offMax} et +{M.CRIT.offMax}{NB}mV.</li>
          <li>Contrôler avec le tampon 10,01 : écart toléré ±{NB}0,05.</li>
        </ol></>,
      tache: { type: 'qcm', q: 'Pourquoi étalonner avec deux tampons ?', ordreFixe: true, bonne: 1,
        options: ['Pour faire la moyenne des deux mesures de pH', 'Deux points fixent la droite E = f(pH)', 'Pour vérifier que l’électrode est bien propre', 'Parce que le tampon 4,01 corrige la température'],
        expl: 'Le potentiel E de l’électrode varie de façon affine avec le pH. Un tampon fixe le décalage (E à pH 7), le second fixe la pente. Le pH-mètre en déduit ensuite le pH de toute solution à partir de E.',
        indice: 'Combien de points faut-il pour tracer une droite ?' } },
    { id: 'pente', titre: 'La pente : sensibilité de l’électrode',
      texte: <>Dans le tampon 7,00 : E₇ = {nb(E7P, 0)}{NB}mV ; dans le tampon 4,01 : E₄ = +{E4P}{NB}mV. La <strong>pente</strong> s de l’électrode est sa <strong>sensibilité</strong> : la variation de E pour une unité de pH.
        <Formule><mi>s</mi><mo>=</mo><mfrac><mrow><msub><mi>E</mi><mn>4</mn></msub><mo>−</mo><msub><mi>E</mi><mn>7</mn></msub></mrow><mrow><mn>7,00</mn><mo>−</mo><mn>4,01</mn></mrow></mfrac></Formule></>,
      tache: { type: 'num', q: 'Quelle est la pente s ? (en mV par unité de pH)', unite: 'mV', vrai: CALP.s, tol: 0.02, affiche: v => nb(v, 1), cs: 3, carnet: 's',
        calcul: ['s = frac(E₄ − E₇|7,00 − 4,01)', `s = frac(165 − (−6)|2,99) = frac(171|2,99) ≈ ${nb(CALP.s, 1)} mV par unité de pH`],
        pieges: [[(E4P + E7P) / 2.99, 'E₇ vaut −6 mV : soustraire un nombre négatif revient à l’ajouter (165 + 6).', 0.01], [E4P - E7P, 'Il faut encore diviser par l’écart de pH entre les tampons (2,99).', 0.01]],
        expl: `s ≈ ${nb(CALP.s, 1)} mV par unité de pH : quand le pH augmente d’une unité, E diminue d’environ 57 mV.`, indice: 'Écart des potentiels : 165 − (−6) ; écart des pH : 7,00 − 4,01 = 2,99.' } },
    { id: 'accepter', titre: 'Accepter ou refuser l’étalonnage',
      texte: <>Pente : {nb(S_P, 1)}{NB}mV par unité de pH. La pente théorique à 25{NB}°C est {PTH(M.PENTE_TH)}{NB}mV ; l’appareil affiche donc <strong>{nb(PCT_P, 1)}{NB}%</strong>. Décalage (E à pH 7) : <strong>{nb(E7P, 0)}{NB}mV</strong>. Procédure : pente entre {M.CRIT.pMin} et {M.CRIT.pMax}{NB}% ; décalage entre −{M.CRIT.offMax} et +{M.CRIT.offMax}{NB}mV.</>,
      tache: { type: 'qcm', q: 'Que décider ?', ordreFixe: true, bonne: 0,
        options: ['Accepter l’étalonnage', 'Refuser : pente hors limites', 'Refuser : décalage hors limites', 'Refuser : pente et décalage hors limites'],
        expl: `${nb(PCT_P, 1)} % est entre 95 et 102 % ; −6 mV est entre −20 et +20 mV : l’étalonnage est accepté. Ces critères sont ceux de la procédure ; ils ne sont pas universels (chaque laboratoire fixe les siens d’après les notices).`,
        indice: 'Comparez chacune des deux valeurs à son intervalle.' } },
    { id: 'electrodeB', titre: 'Détecter une défaillance',
      retenirTitre: 'Étalonner un pH-mètre', retenir: <><SvgEtalCarte/><ul style={ULS}><li>Deux tampons fixent la droite E = f(pH) : pente (sensibilité) et décalage.</li><li>On accepte selon la procédure, puis on contrôle avec un troisième tampon.</li></ul></>,
      texte: <>Le lendemain, avec une autre électrode : E₇ = +{E7B}{NB}mV ; E₄ = +{E4B}{NB}mV. L’appareil affiche une pente de {nb(S_B, 1)}{NB}mV par unité de pH, soit <strong>{PCT_B}{NB}%</strong>. De plus, l’affichage met près de deux minutes à se stabiliser dans chaque tampon.</>,
      tache: { type: 'qcm', q: 'Que faire ?', ordreFixe: true, bonne: 2,
        options: ['Accepter : l’étalonnage corrige ces défauts', 'Garder l’étalonnage fait la veille au soir', 'Refuser, nettoyer l’électrode, recommencer', 'Afficher plus de décimales pour être précis'],
        expl: 'Pente trop faible (89 %), décalage trop grand (+31 mV) et réponse lente : ce sont les signes d’une électrode encrassée ou vieillie. On refuse l’étalonnage, on nettoie ou on régénère l’électrode selon la notice, puis on recommence ; si le défaut persiste, on la remplace. L’étalonnage de la veille ne vaut plus : l’électrode a changé.',
        indice: 'Trois symptômes à la fois : de quoi viennent-ils, l’appareil ou l’électrode ?' } },
    { id: 'controle', titre: 'Contrôler avec un troisième tampon',
      texte: <>Avec l’électrode de la veille, bien étalonnée, on mesure le tampon de contrôle 10,01 : le pH-mètre affiche <strong>9,97</strong>. Procédure : écart toléré ±{NB}0,05.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', ordreFixe: true, bonne: 1,
        options: ['Refaire l’étalonnage : il faut lire 10,01', 'Valider : écart de 0,04, dans la tolérance', 'Corriger toutes les mesures de +0,04', 'Refuser : l’écart devrait être nul'],
        expl: 'L’écart (0,04) est inférieur à la tolérance (0,05) : la chaîne est validée sur un point qui n’a pas servi à l’étalonnage, et loin des deux tampons. On peut mesurer les échantillons. On ne « corrige » pas les mesures : l’écart est dans ce qu’on accepte.',
        indice: 'Écart = |9,97 − 10,01| ; comparez-le à 0,05.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Détecter une défaillance', retenir: <><SvgPanneCarte/><ul style={ULS}><li>Un symptôme oriente vers une cause, puis une action (nettoyer, réétalonner, réparer).</li><li>On ne « corrige » pas après coup la mesure d’une chaîne défaillante.</li></ul></>,
      texte: <>Vous savez déterminer la grandeur d’entrée d’une chaîne, repérer le capteur ou le détecteur, choisir une chaîne d’après sa documentation (étendue, résolution, temps de réponse, sensibilité), adapter les conditions (immersion, attente), valider par une mesure de référence, étalonner un pH-mètre selon une procédure et détecter une défaillance. En exploration : plongez une sonde dans un bain, faites-la tomber en panne, étalonnez un pH-mètre avec une électrode en bon ou mauvais état.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [onglet, setOnglet] = useState('temp');
  const [touche, setTouche] = useState(false);
  // sonde de température : intégration du premier ordre en direct
  const [sonde, setSonde] = useState('pt100'), [Tbain, setTbain] = useState(60), [imm, setImm] = useState(0), [panne, setPanne] = useState('aucune');
  const [sim, setSim] = useState({ t: 0, Tv: M.T_AIR, pts: [{ t: 0, T: M.T_AIR }] }), [marche, setMarche] = useState(false), [vit, setVit] = useState(1);
  const P = useRef({ sonde, Tbain, imm, vit }); useEffect(() => { P.current = { sonde, Tbain, imm, vit }; }, [sonde, Tbain, imm, vit]);
  useEffect(() => {
    if (!marche || onglet !== 'temp') return undefined;
    let raf = 0, der = performance.now();
    const pas = now => {
      const { sonde: s, Tbain: Tb, imm: p, vit: v } = P.current, S = M.SONDES[s];
      const dt = Math.min(0.05, (now - der) / 1000) * v; der = now;
      setSim(x => {
        if (x.t >= 300) return x;
        const Tf = M.tSensible(Tb, p, S.lambda), n = 8; let Tv = x.Tv;
        for (let k = 0; k < n; k++) Tv += (Tf - Tv) * (1 - Math.exp(-(dt / n) / M.tauDe(S.t90)));
        const t = x.t + dt, last = x.pts[x.pts.length - 1];
        return { t, Tv, pts: t - last.t >= 0.25 ? [...x.pts, { t, T: Tv }] : x.pts };
      });
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [marche, onglet]);
  const lect = panne === 'coupure' ? { txt: 'Err', val: NaN, hors: true } : M.affichage(sim.Tv, sonde, panne === 'decalage' ? 2.4 : 0);
  const zero = () => { setSim({ t: 0, Tv: M.T_AIR, pts: [{ t: 0, T: M.T_AIR }] }); setImm(0); setMarche(false); };
  const changeImm = v => { setTouche(true); setImm(v); if (!marche && sim.t < 300 && !reduitMvt()) setMarche(true); if (reduitMvt()) { const S = M.SONDES[sonde]; const Tf = M.tSensible(Tbain, v, S.lambda); setSim(x => ({ t: x.t + 5 * S.t90, Tv: Tf, pts: [...x.pts, { t: x.t + 5 * S.t90, T: Tf }] })); } };
  const tFen = Math.max(30, Math.ceil(4 * M.SONDES[sonde].t90 / 10) * 10), tmaxG = Math.max(tFen, Math.ceil(sim.t / 10) * 10);
  const ptsAff = sim.pts.map(q => ({ t: q.t, T: panne === 'coupure' ? NaN : M.affichage(q.T, sonde, panne === 'decalage' ? 2.4 : 0).val }));
  const TmaxG = Math.max(80, Math.ceil((Tbain + 10) / 20) * 20), TminG = Tbain <= 0.5 ? -10 : 0;

  // pH-mètre
  const [elec, setElec] = useState('neuve'), [bech, setBech] = useState('b7'), [cal, setCal] = useState({ E7: null, E4: null });
  const pHde = { b4: 4.01, b7: 7.0, b10: 10.01, ech: 7.8 };
  const EL = M.ELECTRODES[elec];
  const [Eaff, setEaff] = useState(() => M.eElectrode(M.ELECTRODES.neuve, 7));
  const dipRef = useRef({ el: M.ELECTRODES.neuve, pH: 7, E0: M.eElectrode(M.ELECTRODES.neuve, 7), t0: 0, rnd: M.hasard(5) });
  useEffect(() => {
    if (onglet !== 'ph') return undefined;
    let raf = 0, dernier = 0;
    const pas = now => {
      if (now - dernier > 120) { dernier = now; const d = dipRef.current; if (!d.t0) d.t0 = now; setEaff(M.eAffiche(d.el, d.pH, d.E0, reduitMvt() ? 600 : (now - d.t0) / 1000, d.rnd)); }
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [onglet]);
  const Ef = M.eElectrode(EL, pHde[bech]), stable = !EL.bruit && Math.abs(Eaff - Ef) < 0.5;
  const replonger = (el, k) => { dipRef.current = { ...dipRef.current, el, pH: pHde[k], E0: Eaff, t0: 0 }; };
  const plonger = k => { setTouche(true); if (k === bech) return; replonger(EL, k); setBech(k); };
  const calib = cal.E7 !== null && cal.E4 !== null ? M.etalonner(cal.E7, cal.E4) : null, verdict = calib ? M.verdictEtal(calib) : null;
  const pHlu = calib ? M.phMesure(calib, Eaff) : NaN;
  const ligne2 = calib ? `pH ${nb(pHlu, 2)}` : cal.E7 !== null ? 'étalonnage 1/2' : 'non étalonné';
  const changeElec = v => { setElec(v); setCal({ E7: null, E4: null }); replonger(M.ELECTRODES[v], bech); };

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('choix'), [defi, setDefi] = useState(null);
  const nouveauDefi = ty => { const r = M.hasard(); setDefi(ty === 'choix' ? { genre: 'choix', d: M.tirageCahier(r), choix: '', verifie: false } : { genre: 'etal', d: M.tirageEtal(r), choix: '', verifie: false }); };
  const choisirDefi = ty => { setTypeDefi(ty); nouveauDefi(ty); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    if (!defi.choix) { setDefi(x => ({ ...x, verifie: true, ok: false, msg: 'Faites un choix.' })); return; }
    if (defi.genre === 'choix') {
      const ok = defi.choix === defi.d.bonne, S = M.SONDES[defi.choix], c = defi.d;
      const pourquoi = S.min > c.tmin || S.max < c.tmax ? 'son étendue ne couvre pas les températures à mesurer' : S.res > c.res + 1e-9 ? 'sa résolution est trop grossière' : 'elle est trop lente (t₉₀ trop grand)';
      setDefi(x => ({ ...x, verifie: true, ok, msg: ok ? '✓ Bon choix : étendue, résolution et temps de réponse conviennent.' : `Cette sonde ne convient pas : ${pourquoi}. Vérifiez les trois critères pour chaque sonde.` })); noterC(ok); return;
    }
    const ok = defi.choix === defi.d.cle;
    setDefi(x => ({ ...x, verifie: true, ok, msg: ok ? '✓ Décision conforme à la procédure.' : 'Calculez la pente en % de 59,16 mV, puis comparez séparément la pente (95 à 102 %) et le décalage E₇ (−20 à +20 mV).' })); noterE(ok);
  };
  const dd = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['choix', 'Choisir la sonde'], ['etal', 'Accepter un étalonnage']].map(([ty, l]) => <button key={ty} onClick={() => choisirDefi(ty)} aria-pressed={typeDefi === ty} style={stylePetitBouton(typeDefi === ty, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'choix' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir la sonde adaptée</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Cahier des charges : suivre {dd.quoi}, de {nb(dd.tmin, 0)} à {nb(dd.tmax, 0)}{NB}°C ; lire au <strong>{dd.res < 1 ? 'dixième de degré' : 'degré près'}</strong> ; temps de réponse t₉₀ <strong>au plus {dd.t90max}{NB}s</strong>.</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Sonde
        <select value={defi.choix} onChange={ev => setDefi(x => ({ ...x, choix: ev.target.value, verifie: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{M.ORDRE_SONDES.map(k => <option key={k} value={k}>{M.SONDES[k].nom}</option>)}</select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Pour chaque sonde, vérifiez dans l’ordre : l’étendue contient-elle {nb(dd.tmin, 0)} et {nb(dd.tmax, 0)}{NB}°C ? la résolution est-elle assez fine ? t₉₀ est-il assez court ?</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : accepter ou refuser un étalonnage</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Étalonnage à 25{NB}°C : tampon 7,00 → E₇ = <strong>{dd.e7 > 0 ? '+' : ''}{nb(dd.e7, 0)}{NB}mV</strong> ; tampon 4,01 → E₄ = <strong>{dd.e4 > 0 ? '+' : ''}{nb(dd.e4, 0)}{NB}mV</strong>. L’appareil affiche une pente de <strong>{nb(dd.cal.s, 1)}{NB}mV</strong> par unité de pH (théorique : 59,16{NB}mV). Procédure : pente entre 95 et 102{NB}% ; décalage entre −20 et +20{NB}mV.</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Décision
        <select value={defi.choix} onChange={ev => setDefi(x => ({ ...x, choix: ev.target.value, verifie: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{OPTS_ETAL.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Pente en % = <Frac haut="s" bas="59,16"/> × 100 ; le décalage est E₇.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.choix} key={defi.msg}>
      {defi.genre === 'choix' ? <>{M.ORDRE_SONDES.map(k => { const S = M.SONDES[k], c = dd; const e = S.min <= c.tmin && S.max >= c.tmax, r = S.res <= c.res + 1e-9, t = S.t90 <= c.t90max; return <div key={k}>{S.court} : étendue {e ? '✓' : '✗'}, résolution {r ? '✓' : '✗'}, t₉₀ {t ? '✓' : '✗'}</div>; })}<div>Sonde à choisir : <strong>{M.SONDES[dd.bonne].nom}</strong>.</div></>
        : <>Pente : <Frac haut={nb(dd.cal.s, 1)} bas="59,16"/> × 100 ≈ {nb(dd.cal.pct, 1)}{NB}% ({dd.cal.pct >= 95 && dd.cal.pct <= 102 ? 'dans' : 'hors de'} l’intervalle) ; décalage {nb(dd.e7, 0)}{NB}mV ({Math.abs(dd.e7) <= 20 ? 'dans' : 'hors de'} l’intervalle). Décision : <strong>{OPTS_ETAL.find(o => o[0] === dd.cle)[1]}</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'choix' ? <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Documentation des sondes</div>{ficheDoc()}</div>
    : <GrapheE points={[{ pH: 7, E: dd.e7 }, { pH: 4.01, E: dd.e4 }]} etroit={etroit} titre="Les deux points d’étalonnage"/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Sondes</strong> : caractéristiques fictives, dans les ordres de grandeur des notices (Pt100 gainée lente et exacte, thermocouple K fin rapide mais affiché au degré, CTN rapide sur une étendue réduite). t₉₀ dépend du milieu : il est plus long dans l’air ou dans un liquide non agité.</li>
      <li><strong>Réponse du premier ordre</strong> : l’affichage se rapproche de la valeur finale sans la dépasser ; t₉₀ ≈ 2,3 fois la constante de temps τ. Après 3 t₉₀, l’écart restant est inférieur à 0,1 %.</li>
      <li><strong>Immersion</strong> : l’erreur due à une immersion insuffisante est modélisée par une décroissance exponentielle avec la profondeur (modèle illustratif) ; la notice donne l’immersion minimale.</li>
      <li><strong>Électrode de verre</strong> : E varie de façon affine avec le pH ; pente théorique 59,16{NB}mV par unité de pH à 25{NB}°C (elle est proportionnelle à la température absolue, d’où la compensation de température des pH-mètres). Tampons techniques 4,01 / 7,00 / 10,01 à 25{NB}°C. Critères d’acceptation (95 à 102{NB}% ; ±{NB}20{NB}mV ; ±{NB}0,05) : procédure fictive d’un laboratoire, d’ordres de grandeur usuels ; chaque fabricant et chaque laboratoire fixe les siens.</li>
      <li><strong>Défaillances</strong> : effets simplifiés (électrode vieillie : pente faible et réponse lente ; encrassée : décalage et réponse très lente ; bulle d’air dans le bulbe : affichage instable ; décalage d’une sonde de température : +2,4{NB}°C).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(x => !x)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(x => ({ ...x, essayer: !x.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Plongez la Pt100 puis la CTN dans le bain à 60{NB}°C : laquelle se stabilise le plus vite ?</li>
        <li>Remontez la sonde à 10{NB}mm d’immersion : que devient l’écart avec le thermomètre de référence ?</li>
        <li>Mettez la CTN dans le bain à 150{NB}°C : que lit-on ?</li>
        <li>Activez « décalage » et contrôlez la sonde dans la glace fondante : comment le repérer ?</li>
        <li>Étalonnez le pH-mètre avec l’électrode vieillie, puis avec la bulle d’air : quels symptômes ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(x => ({ ...x, retenir: !x.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Choisir d’après la notice : étendue, résolution, temps de réponse, sensibilité, exactitude.</li>
        <li>Respecter les conditions de la notice (immersion, attente) ; lire une valeur stable.</li>
        <li>Valider sur une référence ; étalonner selon la procédure ; refuser un étalonnage hors critères.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'entree') return <ChaineSvg type="ph" etroit={etroit} titre="La chaîne de mesure d’un pH-mètre"/>;
    if (idE === 'detecteur') return <ChaineSvg type="spectro" etroit={etroit} titre="La chaîne de mesure d’un spectrophotomètre"/>;
    if (idE === 'doc' || idE === 'rapide') return <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Documentation des trois sondes</div>{ficheDoc()}</div>;
    if (idE === 'attendre') return <GrapheT courbes={[{ pts: courbePt(37, 100), c: BLEU, label: 'affichage de la Pt100' }]} tmax={100} Tmin={10} Tmax={50} t90={25} refT={37} etroit={etroit} titre="Pt100 plongée à t = 0 dans le bain à 37 °C"/>;
    if (idE === 'immersion') return <BainSonde s="pt100" Tbain={60} p={20} lecture={{ txt: nb(T_IMM, 1), hors: false }} refT={60} etroit={etroit} titre="Pt100 enfoncée de 20 mm"/>;
    if (idE === 'valider') return <BainSonde s="pt100" Tbain={0} p={70} lecture={{ txt: '0,2', hors: false }} refT={0} etroit={etroit} titre="Contrôle dans la glace fondante"/>;
    if (idE === 'procedure') return <PhMetre becher="b7" E={E7P} ligne2="étalonnage 1/2" etroit={etroit} titre="Étape 2 de la procédure : tampon 7,00"/>;
    if (idE === 'pente') return <GrapheE points={[{ pH: 7, E: E7P }, { pH: 4.01, E: E4P }]} etroit={etroit} titre="Les deux points d’étalonnage"/>;
    if (idE === 'accepter') return <GrapheE cal={CALP} points={[{ pH: 7, E: E7P }, { pH: 4.01, E: E4P }]} etroit={etroit} titre="Droite d’étalonnage et droite théorique"/>;
    if (idE === 'electrodeB') return <PhMetre becher="b4" E={E4B} ligne2="étalonnage 2/2" stable={false} etroit={etroit} titre="Autre électrode, tampon 4,01"/>;
    if (idE === 'controle') return <PhMetre becher="b10" E={-176} ligne2="pH 9,97" etroit={etroit} titre="Tampon de contrôle 10,01"/>;
    return <SvgPanneCarte/>;
  };

  // ---------- exploration : rendu ----------
  const ongletTemp = (<div className="cmes-duo">
    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
      <BainSonde s={sonde} Tbain={Tbain} p={imm} onP={changeImm} lecture={lect} refT={Tbain} invite={!touche && !reduitMvt()} etroit={etroit} panne={panne}/>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Faites glisser la poignée orange de la sonde vers le bas pour la plonger dans le bain.</div>}
      <GrapheT courbes={[{ pts: ptsAff, c: BLEU }]} tmax={tmaxG} Tmin={TminG} Tmax={TmaxG} refT={Tbain} t90={null} tCur={sim.t} etroit={etroit} titre={`Température affichée (t = ${nb(sim.t, 0)} s)`}/>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        {marche ? <button type="button" onClick={() => setMarche(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={() => { setTouche(true); if (sim.t >= 300) zero(); setMarche(true); }} disabled={reduitMvt()} style={styleBouton(true, BLEU)}>▶ Reprendre le temps</button>}
        <button type="button" onClick={zero} style={styleBouton(false)}><Pic n="refresh"/>Sortir la sonde, t = 0</button>
        {[1, 4].map(v => <button key={v} type="button" aria-pressed={vit === v} onClick={() => setVit(v)} style={stylePetitBouton(vit === v, BLEU)}>{v === 1 ? 'temps réel' : 'accéléré ×4'}</button>)}
      </div>
    </div>
    <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
      <div style={styleBoite}>
        <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>Choisissez la sonde et le bain ; la courbe suit en direct ce qu’affiche la sonde.</div>
        <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Sonde
          <select value={sonde} onChange={ev => { setSonde(ev.target.value); setTouche(true); }} style={{ ...champ, display: 'block', width: '100%' }}>{M.ORDRE_SONDES.map(k => <option key={k} value={k}>{M.SONDES[k].nom}</option>)}</select></label>
        <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>Bain
          <select value={Tbain} onChange={ev => { setTbain(Number(ev.target.value)); setTouche(true); }} style={{ ...champ, display: 'block', width: '100%' }}>
            {[[0, 'glace fondante (0 °C)'], [37, 'eau à 37 °C'], [60, 'eau à 60 °C'], [90, 'eau à 90 °C'], [150, 'huile de silicone à 150 °C']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>Panne
          <select value={panne} onChange={ev => { setPanne(ev.target.value); setTouche(true); }} style={{ ...champ, display: 'block', width: '100%' }}>
            <option value="aucune">aucune</option><option value="decalage">sonde décalée (étalonnage perdu)</option><option value="coupure">câble coupé</option></select></label>
      </div>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Notice de la sonde choisie</div>
        {(() => { const S = M.SONDES[sonde]; return <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>Étendue {nb(S.min, 0)} à {nb(S.max, 0)}{NB}°C ; résolution {nb(S.res, S.res < 1 ? 1 : 0)}{NB}°C ; t₉₀ = {S.t90}{NB}s ; exactitude ±{NB}{nb(S.exact, 1)}{NB}°C ; immersion minimale {S.imm}{NB}mm.</div>; })()}
      </div>
      <div style={styleBoite}><Section titre="Documentation des trois sondes" ouvert={ouv.doc} onBascule={() => setOuv(x => ({ ...x, doc: !x.doc }))}>{ficheDoc()}</Section></div>
      <div style={styleBoite}><Section titre="Réglage précis de l’immersion" ouvert={ouv.precis} onBascule={() => setOuv(x => ({ ...x, precis: !x.precis }))}>
        <label style={{ ...lbl, display: 'block' }}>Immersion : {imm}{NB}mm<input type="range" min="0" max="80" step="1" value={imm} onChange={ev => changeImm(Number(ev.target.value))} style={{ width: '100%' }} aria-label="Profondeur d’immersion en millimètres"/></label>
      </Section></div>
    </div>
  </div>);
  const ongletPh = (<div className="cmes-duo">
    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
      <PhMetre becher={bech} E={Eaff} ligne2={ligne2} stable={stable} onBecher={plonger} invite={!touche && !reduitMvt()} etroit={etroit}/>
      <div style={{ fontSize: 13.5, color: KIT.txt2, textAlign: 'center' }}>Touchez un bécher pour y plonger l’électrode (rinçage et séchage supposés faits entre deux béchers). On ne valide un tampon qu’une fois l’affichage « stable ».</div>
      {EL.bruit > 0 && <div style={{ fontSize: 13.5, fontWeight: 700, color: '#b91c1c', textAlign: 'center' }}>L’affichage ne se stabilise jamais : impossible de valider. Quelle défaillance soupçonner ?</div>}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button type="button" disabled={bech !== 'b7' || !stable} onClick={() => setCal({ E7: Math.round(Eaff), E4: null })} style={styleBouton(bech === 'b7' && stable, BLEU)}>Valider le tampon 7,00</button>
        <button type="button" disabled={bech !== 'b4' || cal.E7 === null || !stable} onClick={() => setCal(c => ({ ...c, E4: Math.round(Eaff) }))} style={styleBouton(bech === 'b4' && cal.E7 !== null && stable, BLEU)}>Valider le tampon 4,01</button>
        <button type="button" onClick={() => setCal({ E7: null, E4: null })} style={styleBouton(false)}><Pic n="refresh"/>Effacer l’étalonnage</button>
      </div>
      <GrapheE cal={calib} points={[...(cal.E7 !== null ? [{ pH: 7, E: cal.E7 }] : []), ...(cal.E4 !== null ? [{ pH: 4.01, E: cal.E4 }] : [])]} mesure={calib ? { pH: pHlu, E: Eaff } : null} etroit={etroit} titre="Droite d’étalonnage E = f(pH)"/>
    </div>
    <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
      <div style={styleBoite}>
        <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>État de l’électrode
          <select value={elec} onChange={ev => changeElec(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>{M.ORDRE_ELEC.map(k => <option key={k} value={k}>{M.ELECTRODES[k].nom}</option>)}</select></label>
        <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Procédure : tampon 7,00 puis 4,01, chacun validé une fois stable ; contrôle avec le tampon 10,01.</div>
      </div>
      <div style={styleBoite}>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Résultat de l’étalonnage</div>
        {!calib ? <div style={{ fontSize: 14, color: KIT.txt2 }}>{cal.E7 === null ? 'Plongez l’électrode dans le tampon 7,00, attendez « stable », validez.' : `E₇ = ${nb(cal.E7, 0)} mV noté. Passez au tampon 4,01.`}</div>
          : <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
            <div>E₇ = {nb(cal.E7, 0)}{NB}mV ; E₄ = {nb(cal.E4, 0)}{NB}mV</div>
            <div>Pente : {nb(calib.s, 1)}{NB}mV par unité de pH, soit <strong>{nb(calib.pct, 1)}{NB}%</strong> <span style={{ color: verdict.okP ? '#15803d' : '#b91c1c' }}>{verdict.okP ? '✓' : '✗'}</span></div>
            <div>Décalage : <strong>{nb(calib.off, 0)}{NB}mV</strong> <span style={{ color: verdict.okO ? '#15803d' : '#b91c1c' }}>{verdict.okO ? '✓' : '✗'}</span></div>
            <div style={{ fontWeight: 700, color: verdict.ok ? '#15803d' : '#b91c1c', marginTop: 4 }}>{verdict.ok ? 'Étalonnage accepté : contrôlez avec le tampon 10,01.' : 'Étalonnage refusé : nettoyer ou régénérer l’électrode, puis recommencer.'}</div>
            {calib && bech === 'b10' && stable && <div style={{ marginTop: 4 }}>Contrôle : écart au tampon {nb(Math.abs(pHlu - 10.01), 2)} {Math.abs(pHlu - 10.01) <= M.CRIT.ctrl ? '≤ 0,05 ✓' : '> 0,05 ✗'}</div>}
          </div>}
      </div>
    </div>
  </div>);
  const exploration = (
    <div className="cmes-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['temp', 'Sonde de température'], ['ph', 'pH-mètre : étalonnage']].map(([k, l]) => <button key={k} type="button" aria-pressed={onglet === k} onClick={() => setOnglet(k)} style={stylePetitBouton(onglet === k, BLEU)}>{l}</button>)}</div>
      {onglet === 'temp' ? ongletTemp : ongletPh}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .cmes-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .cmes-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .cmes-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .cmes-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .cmes-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @keyframes cmesp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .cmes-pulse { animation: cmesp 1.4s ease-in-out infinite; }
        @keyframes cmesv { 0% { transform: translateY(0); opacity: .8; } 100% { transform: translateY(-14px); opacity: 0; } } .cmes-vapeur path { animation: cmesv 2.4s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .cmes-pulse, .cmes-vapeur path { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Chaîne de mesure au laboratoire : choisir, adapter, étalonner, détecter une défaillance</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Choisir une chaîne de mesure d’après sa documentation, l’utiliser dans de bonnes conditions, l’étalonner selon une procédure et repérer ses défaillances.</div>
      {!enExplore && <div className={`cmes-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'choix' ? suiviC : suiviE}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1000, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
