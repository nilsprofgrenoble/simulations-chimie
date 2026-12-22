import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule, lireNombre, accepte, diagnostiquer } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Chips, coordSvg } from "./exploAnim";
import { StyleForces, useHorloge, reduit } from "./Sti1ForcesScenes";
import * as M from "./sti2dPacModele";
import { Equation, Bandeau, Pas, VITESSE, VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneVelo, SceneCellule, SceneChaine, SceneBanc, SceneMasses, SceneEmpilement, GrapheMasse, SvgCarteCellule, SvgCarteEquations, SvgCarteCharge, SvgCarteMasses, SvgCarteEmpilement } from "./Sti2dPacScenes";

// ====================================================
// SIM 478 — « Pile à combustible : du dihydrogène à l'électricité » (terminale STI2D, « Oxydo-réduction : piles, accumulateurs et piles à combustible »).
//  Capacités, données et modèle : en-tête de sti2dPacModele.js. Un vélo à hydrogène : la cellule ouverte, le bilan de matière, l'empilement.
//  Notations (ordre d'apparition) : e⁻, I (intensité, A), n (quantité de matière, mol), Q (charge, C), Δt (durée, s), F (charge d'une mole d'électrons, C·mol⁻¹), m (masse, g), M (masse molaire), U (tension, V).
// ====================================================
const { NB, nbf } = M;
const SIM_ID = 478, CLE = 'sti2-pac-p1';
declarerDefis(SIM_ID, [['legende', 'Légender la cellule'], ['hydrogene', 'Dihydrogène consommé par une cellule'], ['eau', 'Masse d’eau formée']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLOC = { background: '#fff', border: `1.5px solid ${KIT.bord}`, borderRadius: 12, padding: '6px 10px' };
const E1 = <mrow><mi>n</mi><mo>(</mo><msup><mi>e</mi><mo>−</mo></msup><mo>)</mo></mrow>, H2F = <mrow><mi>n</mi><mo>(</mo><msub><mi mathvariant="normal">H</mi><mn>2</mn></msub><mo>)</mo></mrow>, EAUF = <mrow><mi>n</mi><mo>(</mo><msub><mi mathvariant="normal">H</mi><mn>2</mn></msub><mi mathvariant="normal">O</mi><mo>)</mo></mrow>;
const F_Q = <Formule><mi>Q</mi><mo>=</mo><mi>I</mi><mo>×</mo><mi mathvariant="normal">Δ</mi><mi>t</mi></Formule>;
const F_NE = <Formule>{E1}<mo>=</mo><mfrac><mi>Q</mi><mi>F</mi></mfrac></Formule>;
const F_NH = <Formule>{H2F}<mo>=</mo><mfrac>{E1}<mn>2</mn></mfrac></Formule>;
const F_M = <Formule><mi>n</mi><mo>=</mo><mfrac><mi>m</mi><mi>M</mi></mfrac></Formule>;
const F_EAU = <Formule>{EAUF}<mo>=</mo>{H2F}</Formule>;

// Téléphone, schéma collé en bas : place pour l'équation et la légende, et pour le bouton « Replier » à droite de l'équation
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.pc-scene) { max-height: 48vh; } [data-scene-haut] .pc-scene [data-equation] { padding-right: 94px !important; } [data-scene-haut] .pc-scene [data-equation] > span { font-size: 15px !important; } }';
// Pictogramme « inflammable » (losange rouge, flamme)
const Inflammable = () => <svg viewBox="0 0 60 60" width="46" height="46" role="img" aria-label="Pictogramme : gaz très inflammable" style={{ flex: 'none' }}><path d="M30,3 L57,30 L30,57 L3,30 Z" fill="#fff" stroke="#dc2626" strokeWidth="4" strokeLinejoin="round"/><path d="M31,13 C33,20 41,23 40,32 C39.5,38 35,41 30,41 C25,41 20.5,38 20.5,32.5 C20.5,28 24,26 25,21.5 C27,23.5 27.5,25.5 27.5,28 C30.5,24 32,19 31,13 Z" fill="#0f172a"/><path d="M19,44.5 H41" stroke="#0f172a" strokeWidth="3"/></svg>;
const PAS_MIN = 10;                                                // exploration : une seconde à l'écran = 10 minutes de trajet
const NEUF = { m: M.CARTOUCHE, h: 0, ph: 0, d: 0, eau: 0, vide: 0, pts: [[0, M.CARTOUCHE]] };
// Avance l'exploration de dt secondes d'écran ; sec : durée réelle correspondante, en heures
function avancer(s, dt, pente, n, continuer) {
  const vide = s.m <= 0, I = vide ? 0 : M.intensite(pente, n), dh = dt * PAS_MIN / 60, dm = Math.min(s.m, M.debitH2(I, n) * dh), m = s.m - dm < 1e-6 ? 0 : s.m - dm, h = vide ? s.h : s.h + dh;
  if (vide && continuer && s.vide > 6) return NEUF;
  const der = s.pts[s.pts.length - 1];
  return { m, h, ph: s.ph + dt * VITESSE * Math.min(I, 12) / 6, d: s.d + dt * (vide ? 45 : 95), eau: s.eau + M.bilanMatiere(dm).mH2O, vide: vide ? s.vide + dt : 0, pts: !vide && (h - der[0] > 0.06 || m === 0) ? [...s.pts, [h, m]].slice(-900) : s.pts };
}

export function SimulationPacSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviL, noterL] = useCompteurDefi(), [suiviH, noterH] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [nH, setNH] = useState(1), [nE, setNE] = useState(1);
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 6.2), phG = tg * VITESSE + 300;
  const hOk = nH === 4, qG = nH - nE, chargeTxt = q => (q === 0 ? '0' : q > 0 ? `+${q}` : `−${-q}`), catOk = hOk && nE === 4;
  const deuxDemi = <div style={{ ...BLOC, margin: '8px 0' }}><div>anode : <Equation eq={M.ANODE} taille={16}/></div><div>cathode : <Equation eq={M.CATHODE} taille={16}/></div></div>;
  const ETAPES = [
    { id: 'reel', titre: 'Un vélo qui roule au dihydrogène',
      texte: <>Le moteur de ce vélo à assistance électrique est alimenté par une <strong>pile à combustible</strong>. La cartouche du cadre contient 34{NB}g de <strong>dihydrogène H₂</strong>. Le <strong>dioxygène O₂</strong> vient de l’air.
        <span style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8, fontSize: 14 }}><Inflammable/><span>Le dihydrogène est un gaz très inflammable : pas de flamme ni d’étincelle près de la cartouche.</span></span></>,
      tache: { type: 'qcm', q: 'Observez ce qui tombe sous le vélo. Que rejette la pile ?', ordreFixe: true, bonne: 1,
        options: ['Du dioxyde de carbone CO₂', 'De l’eau H₂O', 'Du dihydrogène H₂'],
        expl: 'La pile consomme du dihydrogène et du dioxygène, et rejette de l’eau. Ni H₂ ni O₂ ne contiennent de carbone : elle ne peut pas former de CO₂.',
        indice: 'Regardez les gouttes. Pensez aux éléments chimiques qui entrent dans la pile : H et O.' } },
    { id: 'chaine', titre: 'La chaîne énergétique du vélo',
      texte: <>La pile est placée entre la cartouche et le moteur. Comme tout convertisseur, elle reçoit une forme d’énergie et en fournit une autre.</>,
      tache: { type: 'qcm', q: 'Que fait la pile à combustible ?', ordreFixe: true, bonne: 0,
        options: ['Elle convertit de l’énergie chimique en énergie électrique', 'Elle stocke de l’énergie électrique, puis la rend au moteur', 'Elle convertit de l’énergie thermique en énergie électrique'],
        expl: 'L’énergie est stockée sous forme chimique, dans le dihydrogène. La pile la convertit au fur et à mesure : elle fonctionne tant qu’on lui fournit H₂ et O₂. Une partie est perdue en énergie thermique.',
        indice: 'Sous quelle forme l’énergie arrive-t-elle de la cartouche ? De quoi le moteur a-t-il besoin ?' } },
    { id: 'anode', titre: 'À l’anode, le dihydrogène se sépare',
      texte: <>Ouvrons une cellule de la pile. Le dihydrogène arrive sur une électrode poreuse, l’<strong>anode</strong>. Chaque molécule H₂ s’y transforme en deux ions H⁺ et deux électrons e⁻ :<div style={{ ...BLOC, margin: '8px 0', textAlign: 'center' }}><Equation eq={M.ANODE}/></div></>,
      tache: { type: 'qcm', q: 'Que subit le dihydrogène à l’anode ?', ordreFixe: true, bonne: 2,
        options: ['Une réduction : il capte deux électrons', 'Une combustion : il brûle dans l’air', 'Une oxydation : il cède deux électrons'],
        expl: 'Les électrons sont du côté des produits : H₂ les cède. Il est oxydé, c’est le réducteur. L’anode est toujours l’électrode où a lieu l’oxydation.',
        indice: 'De quel côté de la flèche sont les électrons ? Une perte d’électrons porte un nom.' } },
    { id: 'membrane', titre: 'Deux chemins différents',
      texte: <>Au milieu de la cellule se trouve une <strong>membrane</strong>. Suivez les ions H⁺, en orange, puis les électrons, en vert.</>,
      tache: { type: 'qcm', q: 'Par où passent les ions H⁺ et les électrons ?', ordreFixe: true, bonne: 0,
        options: ['Les ions H⁺ par la membrane, les électrons par le fil', 'Les ions H⁺ par le fil, les électrons par la membrane', 'Les ions H⁺ et les électrons ensemble, par la membrane'],
        expl: 'La membrane laisse passer les ions H⁺, pas les électrons. Les électrons doivent faire le tour par le fil : au passage, ils font tourner le moteur.',
        indice: 'Regardez ce qui traverse la bande jaune, puis ce qui avance dans le moteur.' } },
    { id: 'sens', titre: 'Les pôles et le sens du courant',
      texte: <>Les électrons quittent l’anode par le fil. Rappel : à l’extérieur d’une pile, les <strong>électrons</strong> vont du pôle − au pôle +. Le <strong>courant I</strong> va dans l’autre sens, du pôle + au pôle −.</>,
      tache: { type: 'qcm', q: 'Quel est le pôle − de cette pile ?', ordreFixe: true, bonne: 1,
        options: ['La cathode, car les électrons y arrivent par le fil', 'L’anode, car les électrons en partent par le fil', 'La membrane, car les ions H⁺ la traversent'],
        expl: 'Anode : pôle −. Cathode : pôle +. Le courant I traverse le moteur de la cathode vers l’anode. C’est le schéma que l’on vous demande souvent de légender.',
        indice: 'Du pôle − ou du pôle +, d’où partent les électrons ?' } },
    { id: 'cathode', titre: 'À la cathode, le dioxygène attend',
      retenirTitre: 'Une cellule de pile à combustible', retenir: <SvgCarteCellule/>,
      texte: <>Le dioxygène de l’air arrive sur l’autre électrode, la <strong>cathode</strong>. Il y retrouve les ions H⁺ et les électrons, et de l’eau se forme. Équilibrez la demi-équation.
        <div style={{ ...BLOC, margin: '8px 0', textAlign: 'center' }}><Equation eq={M.cathode(nH, nE)}/>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '4px 16px', flexWrap: 'wrap', fontSize: 14.5 }}><span>ions H⁺ <Pas nom="nombre d’ions H⁺" v={nH} set={setNH}/></span><span>électrons <Pas nom="nombre d’électrons" v={nE} set={setNE}/></span></div>
          <div role="status" style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.6 }}><span style={{ color: hOk ? VERT : ORANGE, display: 'block' }}>élément H : {nH} à gauche, 4 à droite</span><span style={{ color: qG === 0 ? VERT : ORANGE, display: 'block' }}>charge : {chargeTxt(qG)} à gauche, 0 à droite</span></div></div></>,
      tache: { type: 'action', ok: catOk, consigne: catOk ? 'Quatre ions H⁺ et quatre électrons pour une molécule O₂. Le dioxygène capte des électrons : c’est une réduction. La cathode est l’électrode où elle a lieu.' : hOk ? 'L’élément H est équilibré. Réglez maintenant les électrons pour que la charge soit nulle.' : 'Commencez par l’élément H : combien d’atomes H dans deux molécules H₂O ?' } },
    { id: 'especes', titre: 'Oxydant et réducteur, d’après les couples',
      texte: <>Un couple s’écrit toujours <strong>oxydant/réducteur</strong>. Ici, les deux couples sont <strong style={{ whiteSpace: 'nowrap' }}>H⁺/H₂</strong> et <strong style={{ whiteSpace: 'nowrap' }}>O₂/H₂O</strong>. Les deux espèces de départ sont H₂ et O₂.</>,
      tache: { type: 'qcm', q: 'Quels sont l’oxydant et le réducteur qui réagissent ?', ordreFixe: true, bonne: 2,
        options: ['Oxydant : H₂ ; réducteur : O₂', 'Oxydant : H⁺ ; réducteur : H₂O', 'Oxydant : O₂ ; réducteur : H₂'],
        expl: 'O₂ est écrit en premier dans son couple : c’est l’oxydant, il capte des électrons. H₂ est écrit en second dans le sien : c’est le réducteur, il en cède. H⁺ et H₂O sont les espèces formées à chaque électrode.',
        indice: 'Cherchez H₂, puis O₂, dans les couples : première ou deuxième place ?' } },
    { id: 'somme', titre: 'L’équation de la réaction',
      texte: <>On additionne les deux demi-équations :{deuxDemi}Il faut autant d’électrons cédés que captés : on multiplie donc la première par 2. Elle donne alors 4 ions H⁺ et 4 électrons.</>,
      tache: { type: 'qcm', q: 'Quelle est l’équation de la réaction ?', ordreFixe: true, bonne: 1,
        options: ['H₂(g) + O₂(g) → 2 H₂O(l)', '2 H₂(g) + O₂(g) → 2 H₂O(l)', '2 H₂O(l) → 2 H₂(g) + O₂(g)'],
        expl: 'Les 4 ions H⁺ et les 4 électrons sont des deux côtés : ils se simplifient. C’est la même équation que la combustion du dihydrogène, mais ici H₂ et O₂ ne se rencontrent jamais : il n’y a pas de flamme. La réaction inverse est l’électrolyse de l’eau.',
        indice: 'Écrivez tous les réactifs, puis tous les produits, et supprimez ce qui est présent des deux côtés.' } },
    { id: 'moles', titre: 'Combien d’électrons pour une mole de dihydrogène ?',
      retenirTitre: 'Les deux demi-équations et le bilan', retenir: <SvgCarteEquations/>,
      texte: <>Une demi-équation se lit aussi en moles. À l’anode :<div style={{ ...BLOC, margin: '8px 0', textAlign: 'center' }}><Equation eq={M.ANODE}/></div>On note <strong>n(H₂)</strong> la quantité de dihydrogène consommée et <strong>n(e⁻)</strong> la quantité d’électrons cédés, en mol.</>,
      tache: { type: 'qcm', q: 'Quelle relation est juste ?', ordreFixe: true, bonne: 0,
        options: ['n(e⁻) = 2 × n(H₂)', 'n(H₂) = 2 × n(e⁻)', 'n(e⁻) = n(H₂)'],
        expl: 'Une mole de H₂ cède deux moles d’électrons : il y a deux fois plus d’électrons que de molécules H₂.',
        indice: 'Imaginez 10 molécules H₂ : combien d’électrons cèdent-elles ?' } },
    { id: 'charge', titre: 'La charge qui a circulé',
      texte: <>On teste <strong>une seule cellule</strong> sur un banc d’essai. Elle débite un courant d’intensité I = 6,0{NB}A pendant une durée Δt = 10{NB}min. La charge électrique Q qui a circulé, en coulombs (C), vaut :{F_Q}avec I en ampères et <strong>Δt en secondes</strong>. Rappel{NB}: 1{NB}min = 60{NB}s.</>,
      tache: { type: 'num', q: 'Charge Q', unite: 'C', vrai: 3600, tol: 0.01, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Durée en secondes : Δt = 10 × 60 = 600 s.', 'Q = I × Δt = 6,0 × 600 = 3600 C.'],
        pieges: [[60, 'La durée est restée en minutes : convertissez-la en secondes.'], [36000, 'Il y a 60 secondes dans une minute : 10 min = 600 s.'], [6000, 'Une minute dure 60 secondes, pas 100.'], [100, 'La charge est le produit de I par Δt, pas leur quotient.'], [1, 'La durée doit être en secondes, pas en heures.']],
        expl: 'Q = 3600 C. Voyons combien de dihydrogène il a fallu.', indice: 'Convertissez 10 min en secondes, puis multipliez par l’intensité.' } },
    { id: 'quantite', titre: 'Le dihydrogène consommé',
      texte: <>La charge Q = 3600{NB}C est portée par des électrons. Une mole d’électrons porte une charge F = 96{NB}500{NB}C·mol⁻¹. On en déduit la quantité d’électrons, puis celle de dihydrogène :{F_NE}{F_NH}</>,
      tache: { type: 'num', q: 'Quantité n(H₂) consommée par la cellule', unite: 'mol', vrai: 3600 / 193000, tol: 0.03, cs: 2, affiche: v => M.sig(v, 2),
        calcul: () => ['n(e⁻) = frac(Q|F) = frac(3600|96500) = 0,037 mol.', 'n(H₂) = frac(n(e⁻)|2) = frac(0,0373|2) = 0,019 mol.'],
        pieges: [[3600 / 96500, 'C’est la quantité d’électrons. Une molécule H₂ en cède deux.'], [3600 / 48250, 'Il y a moins de molécules H₂ que d’électrons : on divise par 2.'], [96500 / 3600, 'Le quotient est inversé : c’est Q divisé par F.'], [96500 / 7200, 'Le quotient est inversé : c’est Q divisé par F.']],
        expl: 'n(H₂) = 0,019 mol. C’est très peu.', indice: 'Calculez d’abord n(e⁻), puis divisez par 2. Gardez 3 chiffres au résultat intermédiaire.' } },
    { id: 'balance', titre: 'La balance ne voit rien',
      retenirTitre: 'De l’intensité au dihydrogène consommé', retenir: <SvgCarteCharge/>,
      texte: <>Avant l’essai de 10 minutes, la bouteille de dihydrogène pesait 412,3{NB}g. Après, la balance affiche encore 412,3{NB}g. Elle affiche les masses à 0,1{NB}g près. La cellule a consommé 0,019{NB}mol de H₂, et la masse molaire de H₂ est de 2,0{NB}g·mol⁻¹.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’affichage n’a-t-il pas changé ?', ordreFixe: true, bonne: 2,
        options: ['La cellule n’a pas consommé de dihydrogène', 'L’eau formée est revenue dans la bouteille', 'La masse consommée, 0,04 g, est trop faible'],
        expl: 'm = n × M = 0,019 × 2,0 ≈ 0,04 g : moins que 0,1 g. Le dihydrogène est très léger, et une seule cellule en consomme peu. Il faudrait un essai plus long, ou une balance plus précise.',
        indice: 'Estimez la masse consommée, puis comparez-la à la plus petite variation que la balance peut afficher.' } },
    { id: 'eau', titre: 'Toute la cartouche : quelle masse d’eau ?',
      texte: <>Le vélo a vidé sa cartouche de 34{NB}g. Cela représente n(H₂) = 17{NB}mol. D’après l’équation, deux H₂ donnent deux H₂O :{F_EAU}Pour passer de la quantité à la masse :{F_M}La masse molaire de l’eau est M(H₂O) = 18{NB}g·mol⁻¹.</>,
      tache: { type: 'num', q: 'Masse d’eau formée', unite: 'g', vrai: 306, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['n(H₂O) = n(H₂) = 17 mol.', 'm = n × M = 17 × 18 = 306 g.'],
        pieges: [[34, 'C’est la masse de dihydrogène. L’eau contient aussi de l’oxygène, plus lourd.'], [612, 'Il se forme autant de moles d’eau qu’il disparaît de moles de H₂.'], [153, 'Les coefficients de H₂ et de H₂O sont égaux : n(H₂O) = 17 mol.'], [272, 'C’est la masse de dioxygène pris à l’air. Ajoutez celle du dihydrogène.'], [0.944, 'La masse est le produit de n par M.']],
        expl: '306 g d’eau à partir de 34 g de dihydrogène ! Les 272 g de différence sont le dioxygène pris à l’air : 34 + 272 = 306. La masse se conserve.', indice: 'Trouvez d’abord n(H₂O), puis multipliez par la masse molaire de l’eau.' } },
    { id: 'empiler', titre: 'Une cellule ne suffit pas',
      retenirTitre: 'Le bilan de matière', retenir: <SvgCarteMasses/>,
      texte: <>En théorie, une cellule fournit 1,23{NB}V. En fonctionnement, elle ne donne qu’environ <strong>0,60{NB}V</strong>. Le moteur du vélo demande <strong>24{NB}V</strong>. On empile donc des cellules identiques, reliées <strong>en série</strong> : leurs tensions s’ajoutent.</>,
      tache: { type: 'num', q: 'Nombre de cellules à empiler', unite: 'cellules', vrai: 40, tol: 0.001, affiche: v => nbf(v, 0),
        calcul: () => ['Les tensions s’ajoutent : 24 = N × 0,60.', 'N = frac(24|0,60) = 40 cellules.'],
        pieges: [[14.4, 'Il faut diviser la tension voulue par celle d’une cellule.'], [19.5, 'C’est avec la tension théorique : en fonctionnement, une cellule donne 0,60 V.', 0.04], [4, 'Refaites la division : 4 × 0,60 = 2,4 V seulement.'], [0.025, 'Le quotient est inversé.']],
        expl: 'Il faut 40 cellules. Le même courant traverse chacune d’elles, et chacune consomme son propre dihydrogène : l’empilement en consomme 40 fois plus qu’une cellule seule.', indice: 'Combien de fois 0,60 V dans 24 V ?' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Des cellules en série', retenir: <SvgCarteEmpilement/>,
      texte: <>Une pile à combustible oxyde du dihydrogène à l’anode et réduit du dioxygène à la cathode. Elle ne s’use pas comme une pile ordinaire : ses réactifs arrivent <strong>en continu</strong>.
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14.5 }}><tbody>
          {[['Énergie chimique de 34 g de H₂', `1130${NB}Wh`], ['Énergie électrique fournie', `550${NB}Wh`], ['Rendement de la pile', `48${NB}%`]].map(l => <tr key={l[0]}>{l.map((v, i) => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: i ? 700 : 400, whiteSpace: i ? 'nowrap' : undefined }}>{v}</td>)}</tr>)}
        </tbody></table>
        <strong>« Zéro émission » ?</strong> Oui sur la route : le vélo ne rejette que de l’eau. Mais il faut fabriquer le dihydrogène. Dans le monde, il est encore produit surtout à partir de gaz naturel et de charbon, ce qui rejette du CO₂. À vous d’explorer : changez la pente et le nombre de cellules.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const pile = (...l) => <div className="pc-scene" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}><style>{STYLE_ETROIT}</style>{l}</div>;
  const sceneGuide = () => {
    const eq = <Bandeau key="e" eq={M.BILAN}/>, cel = o => <div key="c"><SceneCellule ph={phG} t={tg} etroit={etroit} {...o}/></div>;
    if (idE === 'reel') return <SceneVelo d={tg * 95} gouttes={tg * 60} etroit={etroit} etiquettes={{ air: true, sortie: reussie ? 'la pile rejette de l’eau' : null }}/>;
    if (idE === 'chaine') return <SceneChaine t={tg} etroit={etroit} reponse={reussie}/>;
    if (idE === 'anode') return cel({ montre: { o2: false, circuit: true, eau: false } });
    if (idE === 'membrane') return cel({ montre: { o2: false, eau: false } });
    if (idE === 'sens') return cel({ montre: { o2: false, eau: false }, poles: reussie, sens: reussie });
    if (idE === 'cathode' || idE === 'especes') return cel({ poles: true, sens: true });
    if (idE === 'somme') return pile(reussie && eq, cel({ poles: true, sens: true }));
    if (idE === 'moles') return pile(eq, cel({ poles: true, sens: true }));
    if (['charge', 'quantite', 'balance'].includes(idE)) return pile(eq, <div key="b"><SceneBanc ph={phG} etroit={etroit} chrono={idE === 'charge' ? Math.min(10, (tg % 12) * 1.1) : 10}/></div>);
    if (idE === 'eau') return pile(eq, <div key="m"><SceneMasses t={tg} etroit={etroit} eau={reussie}/></div>);
    if (idE === 'empiler') return pile(eq, <div key="n"><SceneEmpilement n={reussie ? 40 : 10} ph={phG} etroit={etroit} tension={reussie}/></div>);
    return pile(eq, <div key="v"><SceneVelo d={tg * 95} gouttes={tg * 60} etroit={etroit} etiquettes={{ air: true, sortie: 'sur la route : seulement de l’eau' }}/></div>, !etroit && cel({ poles: true, sens: true }));
  };

  // ════════════════ EXPLORATION ════════════════
  const [pente, setPente] = useState(2), [n, setN] = useState(M.N_CELLULES), [vue, setVue] = useState('cellule'), [touche, setTouche] = useState(false), [ex, setEx] = useState(NEUF);
  const reglage = useRef({ pente, n, touche }), refV = useRef(null), prise = useRef(false), saisie = useRef(false);
  useEffect(() => { reglage.current = { pente, n, touche }; }, [pente, n, touche]);
  useEffect(() => {
    if (!enExplore || reduit()) return undefined;
    let id, der = null;
    const pas = now => { const dt = der === null ? 0 : Math.min((now - der) / 1000, 0.05), r = reglage.current; der = now; setEx(s => avancer(s, dt, r.pente, r.n, !r.touche)); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [enExplore]);
  const P = M.PENTES, poserPente = v => { setTouche(true); setPente(Math.min(P.max, Math.max(P.min, Math.round(v / P.pas) * P.pas))); };
  const tx = ex.d / 95, vide = ex.m <= 0, Pel = M.puissanceElec(pente), I = vide ? 0 : M.intensite(pente, n), U = n * M.U_CELLULE, poserN = v => { setTouche(true); setN(Math.min(60, Math.max(20, v))); };
  const recharger = () => { setTouche(true); setEx(NEUF); };
  const tMax = ex.h > 11.8 ? 24 : ex.h > 5.8 ? 12 : 6;
  const message = vide ? 'Cartouche vide : plus de dihydrogène, donc plus de courant. Le cycliste pédale seul.'
    : I === 0 ? 'En descente, le moteur ne demande rien : pas de courant, et la pile ne consomme pas de dihydrogène.'
      : pente > 2.5 ? `Forte pente : le moteur demande ${nbf(Pel, 0)}${NB}W. La cartouche se vide vite.` : `Le moteur demande ${nbf(Pel, 0)}${NB}W : la pile consomme ${nbf(M.debitH2(I, n), 1)}${NB}g de dihydrogène par heure.`;
  const gestes = { onPointerMove: ev => { if (prise.current && refV.current) poserPente((250 - coordSvg(refV.current, ev).Y) / 207 / Math.tan(2.4 * Math.PI / 180)); }, onPointerUp: () => { prise.current = false; }, onPointerCancel: () => { prise.current = false; },
    onClick: ev => { if (saisie.current) ev.stopPropagation(); saisie.current = false; } };                    // sinon, sur téléphone, lâcher la poignée ouvre le plein écran
  const poignee = { invite: !touche, props: { onPointerDown: ev => { ev.preventDefault(); refV.current.setPointerCapture?.(ev.pointerId); prise.current = true; saisie.current = true; },
    onKeyDown: ev => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[ev.key]; if (k) { ev.preventDefault(); poserPente(pente + k * P.pas); } } } };
  const choix = (nom, valeur, set, options) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={valeur} onChange={ev => set(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const exploration = (
    <div className="pc-ex">
      <div className="pc-col">
        <Bandeau eq={M.BILAN}/>
        <div><SceneVelo d={ex.d} niveau={ex.m / M.CARTOUCHE} gouttes={I > 0 ? ex.ph * 1.3 : null} pente={pente} moteur={I > 0} etroit={etroit} refSvg={refV} poignee={poignee} gestes={gestes} etiquettes={{ sortie: `pente ${nbf(pente, 1)}${NB}% (exagérée sur le dessin)` }} maxWidth={620}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{touche ? `Une seconde à l’écran représente 10${NB}minutes de trajet.` : 'Tirez la pastille orange vers le haut ou vers le bas pour changer la pente.'}</div>
        <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 44 }}>{message}</div>
        <div><GrapheMasse pts={[...ex.pts, [ex.h, ex.m]]} tMax={tMax} m={ex.m} h={ex.h} etroit={etroit}/></div>
      </div>
      <div className="pc-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          {choix('Ce que l’on regarde dans la pile', vue, setVue, [['cellule', 'une cellule, en coupe'], ['empilement', 'l’empilement de cellules']])}
          {choix('Nombre de cellules en série', n, v => poserN(+v), [20, 30, 40, 50, 60].map(v => [v, `${v} cellules : ${nbf(v * M.U_CELLULE, 0)} V`]))}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button type="button" onClick={recharger} style={styleBouton(vide, BLEU)}><Pic n="refresh"/>Mettre une cartouche pleine</button>{reduit() && <button type="button" onClick={() => setEx(s => avancer(s, 1, pente, n, false))} style={styleBouton(true, VERT)}>Avancer de 10{NB}minutes</button>}</div>
        </div>
        <div>{vue === 'cellule' ? <SceneCellule ph={ex.ph + 300} t={tx} etroit={etroit} poles sens={I > 0} maxWidth={500}/> : <SceneEmpilement n={n} ph={ex.ph} etroit={etroit} onAjouter={n < 60 ? () => poserN(n + 10) : undefined} onRetirer={n > 20 ? () => poserN(n - 10) : undefined} maxWidth={500}/>}</div>
        <Chips items={[['Intensité I', `${nbf(I, 1)}${NB}A`, ORANGE], ['Tension U', `${nbf(U, 0)}${NB}V`], ['Durée', `${nbf(ex.h, 1)}${NB}h`], ['H₂ restant', `${nbf(ex.m, 1)}${NB}g`, BLEU], ['Eau formée', `${nbf(ex.eau, 0)}${NB}g`, BLEU], ['CO₂ rejeté', `0${NB}g`]]}/>
        {bloc('precis', `Réglage précis de la pente : ${nbf(pente, 1)}${NB}%`, <label style={{ ...lbl, fontWeight: 700 }}>Pente de la route<input type="range" min={P.min} max={P.max} step={P.pas} value={pente} onChange={ev => poserPente(+ev.target.value)} aria-label="Pente de la route, en pour cent" style={{ width: '100%', minHeight: 36 }}/></label>)}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('legende');
  const RIEN = { legende: { a: '', b: '', c: '' }, hydrogene: { x: '' }, eau: { x: '' } };
  const nouveauDefi = g => setDefi(o => ({ no: (o ? o.no : 0) + 1, d: M.tirageDefi(g, o && o.d), rep: RIEN[g], verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, td = useHorloge(enDefi, d ? d.genre : '', 6.2);
  const repondre = (c, v) => setDefi(o => ({ ...o, rep: { ...o.rep, [c]: v }, verifie: false }));
  const complet = d && Object.values(defi.rep).every(v => String(v).trim() !== '');
  const NOTER = { legende: noterL, hydrogene: noterH, eau: noterE };
  const verifier = () => {
    const r = defi.rep; let ok = false, msg = '';
    if (d.genre === 'legende') {
      const okA = r.a === (d.miroir ? 'cathode' : 'anode'), okB = r.b === (d.miroir ? 'dg' : 'gd'), okC = r.c === (d.miroir ? 'gd' : 'dg'); ok = okA && okB && okC;
      msg = !complet ? 'Répondez aux trois questions avant de vérifier.' : ok ? 'Juste.' : !okA ? 'Repérez l’électrode où arrive H₂ : il y cède des électrons, c’est une oxydation.' : !okB ? 'L’électrode est juste. Les électrons sont cédés par H₂ : d’où partent-ils dans le fil ?' : 'Les électrons sont justes. Le courant I va en sens inverse des électrons.';
    } else { const x = lireNombre(r.x); ok = accepte(x, r.x, d.vrai, M.TOL); msg = ok ? `Juste : ${d.genre === 'eau' ? `${nbf(d.vrai, 0)} g` : `${M.sig(d.vrai, 2)} mol`}.` : diagnostiquer(r.x, d.vrai, { pieges: M.piegesDefi(d), tol: M.TOL }); }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); if (complet) NOTER[d.genre](ok);
  };
  const TITRES = { legende: 'Légender', hydrogene: 'Dihydrogène', eau: 'Eau formée' }, TITRES_L = { legende: 'légender la cellule', hydrogene: 'dihydrogène consommé', eau: 'masse d’eau formée' };
  const sel = (nom, c, options) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{nom}<select value={defi.rep[c]} onChange={ev => repondre(c, ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value="">choisir…</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const saisir = u => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Réponse : <input inputMode="text" value={defi.rep.x} onChange={ev => repondre('x', ev.target.value)} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }} aria-label={`Votre réponse, en ${u}`} style={{ ...champ, width: 120 }}/> {u}</label>;
  const SENS = [['gd', 'de gauche à droite'], ['dg', 'de droite à gauche']];
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES_L[d.genre]}</div>
    {d.genre === 'legende' && <><div style={lbl}>Voici une cellule de pile à combustible. Le dihydrogène arrive <strong>{d.miroir ? 'à droite' : 'à gauche'}</strong>. Complétez la légende.</div>
      {sel('L’électrode de gauche est', 'a', [['cathode', 'la cathode'], ['anode', 'l’anode']])}{sel('Dans le moteur, les électrons vont', 'b', SENS)}{sel('Dans le moteur, le courant I va', 'c', SENS)}</>}
    {d.genre === 'hydrogene' && <><div style={lbl}><strong>Une seule cellule</strong> débite un courant I = <strong>{nbf(d.I, 1)}{NB}A</strong> pendant Δt = <strong>{d.min}{NB}min</strong>. Une mole d’électrons porte la charge F = 96{NB}500{NB}C·mol⁻¹. À l’anode{NB}:<div><Equation eq={M.ANODE} taille={16}/></div>Calculez la quantité n(H₂) consommée, avec <strong>2 chiffres significatifs</strong>. Puissance de dix : <span style={{ whiteSpace: 'nowrap' }}>2,5e-3</span>.</div>{saisir('mol')}</>}
    {d.genre === 'eau' && <><div style={lbl}>Un engin à pile à combustible a consommé <strong>{d.m}{NB}g</strong> de dihydrogène. Réaction :<div><Equation eq={M.BILAN} taille={16}/></div>Masses molaires : M(H₂) = 2,0{NB}g·mol⁻¹ ; M(H₂O) = 18{NB}g·mol⁻¹. Calculez la masse d’eau formée.</div>{saisir('g')}</>}
    <IndiceDefi key={`indice${defi.no}`} cache={defi.verifie && defi.ok}>{{ legende: 'H₂ est oxydé à l’anode, où il cède des électrons. L’anode est le pôle −. Le courant I va en sens inverse des électrons.', hydrogene: <>Trois étapes : la charge (Δt en secondes), la quantité d’électrons, puis H₂, deux fois moins nombreux.{F_Q}{F_NE}{F_NH}</>, eau: <>Calculez n(H₂), puis n(H₂O) d’après l’équation, enfin la masse d’eau.{F_M}</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={`corr${defi.no}${defi.msg}`}>
      {d.genre === 'legende' && <div>H₂ arrive {d.miroir ? 'à droite' : 'à gauche'} : cette électrode est l’<strong>anode</strong>, pôle −, l’autre est la <strong>cathode</strong>, pôle +. Les électrons vont de l’anode à la cathode par le fil, donc {d.miroir ? 'de droite à gauche' : 'de gauche à droite'}. Le courant I va en sens inverse.</div>}
      {d.genre === 'hydrogene' && <div style={{ lineHeight: 2.5 }}>{indicesProfond(`Q = I × Δt = ${nbf(d.I, 1)} × ${d.min * 60} = ${nbf(d.I * d.min * 60, 0)} C.`)}<br/>{indicesProfond(`n(e⁻) = frac(Q|F) = frac(${nbf(d.I * d.min * 60, 0)}|96${NB}500) = ${M.sig(d.vrai * 2, 3)} mol.`)}<br/>{indicesProfond(`n(H₂) = frac(n(e⁻)|2) = ${M.sig(d.vrai, 2)} mol.`)}</div>}
      {d.genre === 'eau' && <div style={{ lineHeight: 2.1 }}>{indicesProfond(`n(H₂) = frac(m|M) = frac(${d.m}|2,0) = ${nbf(d.m / 2, 0)} mol, et n(H₂O) = n(H₂).`)}<br/>m(eau) = {nbf(d.m / 2, 0)} × 18 = {nbf(d.vrai, 0)}{NB}g. Les {nbf(d.vrai - d.m, 0)}{NB}g en plus viennent du dioxygène de l’air.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    const juste = defi.verifie && defi.ok, phD = td * VITESSE + 300;
    if (d.genre === 'legende') return <SceneCellule ph={phD} t={td} miroir={d.miroir} montre={{ circuit: juste, ions: juste, o2: true, eau: juste }} noms={juste} poles={juste} sens={juste} arret={!juste} etroit={etroit}/>;
    if (d.genre === 'hydrogene') return <SceneBanc I={d.I} ph={phD} etroit={etroit} chrono={d.min} minutes={d.min}/>;
    return <SceneMasses t={td} etroit={etroit} m={d.m} eau={juste}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Le vélo</strong> : 34{NB}g de dihydrogène, comme un vélo vendu en France, qui annonce environ 500{NB}Wh et 100 à 130{NB}km. Le calcul donne ici 550{NB}Wh. Un vrai vélo a aussi une petite batterie, qui aide en côte.</li>
      <li><strong>Valeurs inventées, mais réalistes</strong> : 40 cellules, moteur de 24{NB}V, intensité de 6,0{NB}A, bouteille du banc d’essai.</li>
      <li><strong>Tension d’une cellule</strong> : 0,60{NB}V, supposée constante. En réalité, elle baisse quand l’intensité augmente.</li>
      <li><strong>Dihydrogène</strong> : on suppose que tout est utilisé, sans fuite ni purge. L’eau est comptée liquide ; dans une pile chaude, une partie sort en vapeur.</li>
      <li><strong>Exploration</strong> : vitesse de 18{NB}km/h, 100{NB}kg avec le cycliste. Le moteur fournit deux tiers de l’effort, avec un rendement de 75{NB}%. S’il n’y a pas 40 cellules, on suppose qu’un convertisseur adapte la tension au moteur.</li>
      <li><strong>Dessins</strong> : molécules, ions et électrons sont énormément agrandis et ralentis. L’air est réduit à son dioxygène. La pente est exagérée. Dans la membrane, les ions H⁺ sont liés à des molécules d’eau, non dessinées.</li>
      <li><strong>Rendement</strong> : énergie électrique divisée par l’énergie que libérerait la combustion du dihydrogène, 120{NB}MJ·kg⁻¹. La pile seule est comptée, pas le moteur.</li>
      <li><strong>Sources</strong> : vélo Alpha de Pragma Industries (Connaissance des énergies, 2024) ; tension et rendement d’une cellule (CEA, Clefs n°{NB}24-25) ; énergie du dihydrogène (CEA, livret « L’hydrogène ») ; production mondiale en 2023, près des deux tiers à partir de gaz naturel et environ 20{NB}% à partir de charbon (Agence internationale de l’énergie, citée par Connaissance des énergies).</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .pc-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .pc-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .pc-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1120px; margin: 0 auto; }
        @media (min-width: 1000px) { .pc-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .pc-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .pc-col .xa-chips { display: grid; width: 100%; gap: 8px; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 0; }
        .pc-ex > *, .pc-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Pile à combustible : du dihydrogène à l’électricité</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment 34 grammes de gaz font rouler un vélo pendant des heures.</div>
      {!enExplore && <div className="pc-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ legende: suiviL, hydrogene: suiviH, eau: suiviE }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1120, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>À quelle pente le moteur ne demande-t-il plus rien ? Que devient la courbe ?</li>
            <li>Passez de 20 à 60 cellules sans changer la pente. L’intensité change : le dihydrogène part-il plus vite ?</li>
            <li>Laissez la cartouche se vider. Comparez la masse d’eau formée à la masse de dihydrogène de départ.</li>
            <li>Combien de temps tient une cartouche sur le plat, puis dans une pente de 4{NB}% ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Anode, pôle − : H₂ est oxydé. Cathode, pôle + : O₂ est réduit. Bilan : de l’eau.</li><li>Les électrons passent par le fil, les ions H⁺ par la membrane.</li><li>Une mole de H₂ cède deux moles d’électrons.</li><li>Cellules en série : les tensions s’ajoutent, la même charge traverse chacune.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
