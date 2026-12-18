import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./emecModele";
import { Etapes, ChocScene, PliageScene, EmboutScene, TaberScene, HumideScene, TextureScene, GrapheTexture, SvgChoc, SvgPliage, SvgAbrasion, SvgCompromis, SvgTexture } from "./EmecScenes";

// ====================================================
// SIM 454 — « Essais mécaniques : choc, abrasion, pliage, emboutissage, texture » (BTS Métiers de la chimie, Formulation, chapitre « Matériaux »).
//  Référentiel, « Résistance mécanique : Comment améliorer la résistance mécanique d’un matériau ? » (texte exact) :
//  « Mettre en œuvre différents tests relatifs aux contraintes mécaniques (choc, abrasion sèche et humide, pliage, emboutissage). » ;
//  « Mettre en œuvre une méthode de contrôle de la texture. »
//  Traction, dureté et transition vitreuse : simulation 449 ; adhérence : simulation 448 (on y renvoie sans les refaire).
//  Notions du manuel de formulation (Antzoulatos, Éduscol, chap. 12 : agressions mécaniques, texture), sans texte ni figure recopiés.
//  Notations : m (masse tombante, kg), g (intensité de la pesanteur, N/kg), h (hauteur de chute, m ou cm), E (énergie du choc, J) ;
//  D (diamètre du mandrin, mm) ; d (profondeur d’emboutissage, mm) ; N (nombre de cycles), Δm (perte de masse, mg), I (indice d’usure, mg pour 1 000 cycles) ;
//  F (force mesurée par le texturomètre, N).
// ====================================================
const NB = M.NB, nb = M.nbf, nbs = M.nbs;
const SIM_ID = 454, CLE = 'emec-guide-v1';
declarerDefis(SIM_ID, [['choc', 'Énergie de choc'], ['taber', 'Indice d’usure Taber']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const F_EPOXY = M.film('epoxy'), F_PU = M.film('pu'), F_ACRYL = M.film('acryl');
const P_CREME = M.PRODUITS.creme, P_BAUME = M.PRODUITS.baume;
const PARC = { m: 1.0, h: 0.50, N: 500, m0: 48.2365, m1: 48.2240, T: 25 };
const DM_PARC = Math.round((PARC.m0 - PARC.m1) * 1e5) / 100;   // mg (12,50)
const ONGLETS = [['choc', 'Choc'], ['pliage', 'Pliage'], ['embout', 'Emboutissage'], ['abrasion', 'Abrasion'], ['texture', 'Texture']];
const DUREES = { choc: 1.4, pliage: 1.8, abr: 4, hum: 5, texture: 6 };

export function SimulationEssaisMecaBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviT, noterT] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'agressions', titre: 'Quelles agressions pour un revêtement ?',
      texte: <>Un vernis de carrosserie doit résister aux gravillons projetés sur la route ; une peinture de cuisine, aux lavages répétés ; un revêtement de tôle, au pliage quand on façonne la pièce déjà peinte ; une crème doit garder la même consistance d’un lot à l’autre. Pour chaque agression, on dispose d’un essai normalisé de laboratoire : <strong>choc</strong> par chute de masse, <strong>abrasion</strong> sèche ou humide, <strong>pliage</strong> sur mandrin, <strong>emboutissage</strong> par une bille, et pour un produit pâteux, contrôle de la <strong>texture</strong>.</>,
      tache: { type: 'qcm', q: 'Quel essai reproduit le mieux les gravillons qui frappent une carrosserie ?', ordreFixe: true, bonne: 1,
        options: ['Le pliage de la tôle peinte autour d’un mandrin cylindrique', 'Le choc par chute de masse', 'L’abrasion aux meules', 'La mesure de la fermeté au texturomètre'],
        expl: 'Un gravillon apporte en un instant une énergie sur une petite surface : c’est un choc. L’essai de chute de masse le reproduit (on parle aussi de « résistance au gravillonnage », avec un appareil qui projette de vrais gravillons). L’abrasion simule un frottement répété, le pliage une mise en forme lente.',
        indice: 'Un gravillon : un frottement qui dure, une déformation lente, ou un coup bref ?' } },
    { id: 'energie', titre: 'L’essai de choc : l’énergie de la masse',
      texte: <>On pose une tôle d’acier peinte sur une matrice percée. Une masse m{NB}={NB}1,0{NB}kg, guidée par un tube gradué, tombe d’une hauteur h{NB}={NB}50{NB}cm sur un percuteur à tête arrondie posé sur la tôle. L’énergie du choc est l’énergie potentielle de pesanteur perdue par la masse :
        <Formule><mi>E</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>g</mi><mo>×</mo><mi>h</mi></Formule>
        avec m en kg, g{NB}={NB}9,81{NB}N/kg et h en m : E est en joules (J).</>,
      tache: { type: 'num', q: 'Quelle est l’énergie E du choc ? (en J)', unite: 'J', vrai: M.energie(PARC.m, PARC.h), tol: 0.03, affiche: v => nb(v, 1), cs: 2, carnet: 'E (choc)',
        calcul: ['h = 50 cm = 0,50 m.', 'E = 1,0 kg × 9,81 N/kg × 0,50 m ≈ 4,9 J.'],
        pieges: [[PARC.m * M.G * 50, 'La hauteur doit être en mètres : 50 cm = 0,50 m.'], [PARC.m * PARC.h, 'N’oubliez pas g = 9,81 N/kg.'], [PARC.m * 10 * PARC.h * 100, 'h en mètres et g = 9,81 N/kg.']],
        expl: 'E = m × g × h = 1,0 × 9,81 × 0,50 ≈ 4,9 J. On compare des films en cherchant l’énergie la plus grande qu’ils supportent sans fissurer : on monte la masse de 5 cm en 5 cm.', indice: 'Convertissez h en mètres, puis multipliez m, g et h.' } },
    { id: 'inverse', titre: 'Choc direct ou choc inversé',
      texte: <>On fait l’essai avec h{NB}={NB}10{NB}cm (E{NB}≈{NB}1,0{NB}J) sur deux tôles peintes du même vernis époxy. En <strong>choc direct</strong>, le percuteur frappe la face peinte : le film se retrouve au fond du creux. En <strong>choc inversé</strong>, on retourne la tôle : le percuteur frappe la face nue et le film est sur la bosse qui se forme dessous. Résultat : film intact en choc direct, fissuré en choc inversé.</>,
      tache: { type: 'qcm', q: 'Pourquoi le choc inversé est-il plus sévère pour le film ?', ordreFixe: true, bonne: 2,
        options: ['La masse tombe de plus haut', 'Le film est en contact direct avec l’acier du percuteur', 'Sur la face bombée, le film est fortement étiré', 'La tôle retournée devient plus dure sous le choc'],
        expl: 'L’énergie est la même. Mais sur la bosse, la face peinte s’allonge : le film doit s’étirer avec l’acier, et un film peu ductile fissure. Dans le creux (choc direct), le film est plutôt comprimé. On note l’énergie maximale sans fissure, en direct et en inversé.',
        indice: 'Sur une bosse, la surface extérieure s’allonge-t-elle ou se raccourcit-elle ?' } },
    { id: 'pliage', titre: 'Le pliage sur mandrin cylindrique',
      retenirTitre: 'Essai de choc', retenir: <><SvgChoc/><Formule><mi>E</mi><mo>=</mo><mi>m</mi><mo>×</mo><mi>g</mi><mo>×</mo><mi>h</mi></Formule><ul style={ULS}><li>On cherche l’énergie la plus grande sans fissure.</li><li>Choc inversé : film étiré, essai plus sévère.</li></ul></>,
      texte: <>Une tôle mince peinte est pliée à 180° en une à deux secondes autour d’un <strong>mandrin</strong> (cylindre d’acier), film à l’extérieur du pli. On commence par le plus gros mandrin, puis on passe aux plus fins. Résultats pour le vernis époxy : 32, 25, 20 et 16{NB}mm sans fissure ; 12{NB}mm : fissures sur le pli.</>,
      tache: { type: 'qcm', q: 'Quel résultat note-t-on pour ce vernis ?', ordreFixe: true, bonne: 0,
        options: ['16 mm', '12 mm', '32 mm', '8 mm'],
        expl: 'Le résultat d’un pliage est le plus petit diamètre de mandrin qui ne provoque pas de fissure : ici 16 mm. Plus ce diamètre est petit, plus le film résiste au pliage.',
        indice: 'On garde le dernier mandrin réussi avant la première fissure.' } },
    { id: 'ductilite', titre: 'Pliage et ductilité du film',
      texte: <>Plus le mandrin est fin, plus la face extérieure du pli s’allonge : avec une tôle de 0,3{NB}mm, le film s’étire d’environ 2{NB}% sur un mandrin de 16{NB}mm, mais de 13{NB}% sur un mandrin de 2{NB}mm. Une peinture polyuréthane passe sans fissure le mandrin de 2{NB}mm, le vernis époxy seulement celui de 16{NB}mm.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire des deux films ?', ordreFixe: true, bonne: 3,
        options: ['L’époxy est plus ductile : il résiste aux mandrins les plus gros', 'Les deux films ont la même ductilité, seule l’épaisseur compte ici', 'Le polyuréthane est plus dur, donc il résiste moins bien au pliage', 'Le polyuréthane est plus ductile : il s’allonge plus sans fissurer'],
        expl: 'Le pliage teste la capacité du film à s’allonger sans se rompre : c’est sa ductilité, lue sur une courbe de traction par l’allongement à la rupture (simulation « Résistance mécanique »). Le film polyuréthane supporte environ 13 % d’allongement, l’époxy très réticulé moins de 2 %.',
        indice: 'Quel film supporte le mandrin le plus fin, donc l’allongement le plus grand ?' } },
    { id: 'embout', titre: 'L’emboutissage',
      texte: <>La tôle peinte est serrée entre une <strong>matrice</strong> et un <strong>serre-flan</strong>, film vers la matrice. Un poinçon terminé par une bille de 20{NB}mm de diamètre l’enfonce lentement par l’arrière : il se forme un dôme, et le film du sommet s’étire dans toutes les directions. On l’observe à la loupe pendant l’essai.</>,
      tache: { type: 'qcm', q: 'Quel résultat note-t-on ?', ordreFixe: true, bonne: 1,
        options: ['La force maximale exercée par le poinçon sur la tôle', 'La profondeur d’enfoncement à la première fissure du film', 'Le nombre de fissures quand la tôle d’acier se déchire', 'Le diamètre du dôme formé à la fin de l’essai'],
        expl: 'On lit la profondeur d (en mm) au moment où la première fissure (ou un décollement) apparaît : plus elle est grande, plus le film supporte la déformation, comme pour un capot embouti après peinture. L’essai doit être lent pour repérer cet instant.',
        indice: 'L’essai sert à savoir jusqu’où on peut déformer la tôle peinte sans abîmer le film.' } },
    { id: 'abrasion', titre: 'L’abrasion sèche : la perte de masse',
      retenirTitre: 'Pliage et emboutissage', retenir: <><SvgPliage/><ul style={ULS}><li>Pliage : plus petit mandrin sans fissure.</li><li>Emboutissage : profondeur à la première fissure ; les deux mesurent la ductilité du film.</li></ul></>,
      texte: <>Dans un abrasimètre, l’éprouvette peinte tourne sous deux meules abrasives chargées ; une buse aspire la poussière. On pèse l’éprouvette avant et après N{NB}={NB}500 cycles : m<sub>avant</sub>{NB}={NB}48,2365{NB}g et m<sub>après</sub>{NB}={NB}48,2240{NB}g. On compare les films par l’<strong>indice d’usure</strong> I, perte de masse rapportée à 1{NB}000 cycles :
        <Formule><mi>I</mi><mo>=</mo><mfrac><mrow><mi>Δ</mi><mi>m</mi><mo>×</mo><mn>1000</mn></mrow><mi>N</mi></mfrac></Formule>
        avec Δm, la perte de masse, en mg.</>,
      tache: { type: 'num', q: 'Quel est l’indice d’usure I ? (en mg pour 1 000 cycles)', unite: 'mg', vrai: M.indiceTaber(DM_PARC, PARC.N), tol: 0.03, affiche: v => nb(v, 0), cs: 2, carnet: 'I (abrasion)',
        calcul: ['Δm = 48,2365 g − 48,2240 g = 0,0125 g = 12,5 mg.', 'I = frac(12,5 × 1 000|500) = 25 mg pour 1 000 cycles.'],
        pieges: [[DM_PARC, 'Rapportez la perte à 1 000 cycles : multipliez par 1 000 et divisez par N.'], [DM_PARC / 1000 * 1000 / PARC.N, 'Δm doit être en mg : 0,0125 g = 12,5 mg.'], [DM_PARC * PARC.N / 1000, 'I = Δm × 1 000 divisé par N, et non Δm × N divisé par 1 000.']],
        expl: 'Δm = 12,5 mg et I = 25 mg pour 1 000 cycles. Plus I est petit, plus le film résiste à l’abrasion. Les deux pesées doivent se faire au dixième de milligramme, après dépoussiérage.', indice: 'Calculez Δm = m avant − m après, convertissez en mg, puis appliquez la formule.' } },
    { id: 'humide', titre: 'L’abrasion humide : une peinture lessivable ?',
      texte: <>Pour une peinture murale, on frotte le film avec une brosse (ou un tampon) mouillée d’eau savonneuse, en 200 allers-retours, puis on mesure la perte d’épaisseur du film. La norme des peintures intérieures (EN 13300) les range en classes : classe 1 si la perte est inférieure à 5{NB}µm ; classe 2 de 5 à 20{NB}µm ; classe 3 de 20 à 70{NB}µm (les classes 4 et 5 sont jugées après 40 allers-retours seulement). Une peinture acrylique mate perd 12{NB}µm.</>,
      tache: { type: 'qcm', q: 'Dans quelle classe est-elle ?', ordreFixe: true, bonne: 2,
        options: ['Classe 1 : la meilleure, pour les pièces humides', 'Classe 3', 'Classe 2, entre 5 et 20 µm', 'Aucune : on ne peut pas classer une peinture mate'],
        expl: '12 µm se situe entre 5 et 20 µm : classe 2, une bonne résistance au lessivage. L’eau et le détergent ramollissent ou entraînent un film trop hydrophile ou trop peu réticulé : c’est pourquoi l’essai humide ne remplace pas l’essai sec.',
        indice: 'Situez 12 µm dans les intervalles de la norme.' } },
    { id: 'formuler', titre: 'Formuler : dur ou ductile ?',
      retenirTitre: 'Abrasion sèche et humide', retenir: <><SvgAbrasion/><Formule><mi>I</mi><mo>=</mo><mfrac><mrow><mi>Δ</mi><mi>m</mi><mo>×</mo><mn>1000</mn></mrow><mi>N</mi></mfrac></Formule><ul style={ULS}><li>Sèche : perte de masse, I petit = résistant.</li><li>Humide : perte d’épaisseur, classes de lessivabilité.</li></ul></>,
      texte: <>Le vernis époxy très réticulé résiste très bien à l’abrasion (I{NB}≈{NB}35{NB}mg pour 1{NB}000 cycles) mais fissure au pliage dès le mandrin de 12{NB}mm et dès 0,7{NB}J en choc inversé. Un client veut l’utiliser sur des tôles qui seront pliées après peinture.</>,
      tache: { type: 'qcm', q: 'Quelle modification de la formule proposer ?', ordreFixe: true, bonne: 0,
        options: ['Un liant moins réticulé, plus souple, en vérifiant l’abrasion', 'Un liant encore plus réticulé, pour durcir davantage le film', 'Ajouter de la silice, une charge dure', 'Appliquer une couche deux fois plus épaisse, pour mieux protéger la tôle'],
        expl: 'Il faut gagner de la ductilité : un liant plus souple (moins réticulé, de Tg plus basse, ou un plastifiant) allonge le film avant rupture. Mais un film plus souple s’use souvent plus vite : on refait l’essai d’abrasion. La silice et la réticulation améliorent l’abrasion mais rendent le film plus cassant ; un film plus épais fissure plus tôt au pliage. Les meilleurs liants (polyuréthanes) réunissent dureté et ductilité.',
        indice: 'Le défaut est une rupture quand le film s’étire : quelle propriété faut-il améliorer ?' } },
    { id: 'texture', titre: 'Contrôler la texture d’une crème',
      retenirTitre: 'Dur ou ductile : un compromis', retenir: <><SvgCompromis/><ul style={ULS}><li>Réticuler, charger : résiste à l’abrasion, mais fissure.</li><li>Assouplir : plie et encaisse les chocs, mais s’use.</li></ul></>,
      texte: <>La texture d’un produit pâteux (crème, gel, baume, mais aussi mousse au chocolat ou biscuit) est liée à ses propriétés mécaniques. On la contrôle au <strong>texturomètre</strong> : une sonde cylindrique descend à vitesse constante dans le pot sur 10{NB}mm, puis remonte ; un capteur enregistre la force F au cours du temps. Voici la courbe d’une crème de jour à 20{NB}°C.</>,
      tache: { type: 'qcm', q: 'Où lit-on la fermeté de la crème ?', ordreFixe: true, bonne: 3,
        options: ['À la fin de la remontée, quand la force est revenue à zéro', 'Au point le plus bas de la courbe, pendant la remontée', 'Sur la pente tout au début de la descente de la sonde', 'Au maximum de la force, en fin de descente'],
        expl: 'La fermeté est la force maximale nécessaire pour enfoncer la sonde (ici environ 2 N) : plus elle est grande, plus le produit est ferme. La partie négative, à la remontée, mesure l’adhésivité : le produit retient la sonde (effet « collant »).',
        indice: 'Fermeté : la force qu’il faut pour pénétrer dans le produit. Quand est-elle la plus grande ?' } },
    { id: 'temperature', titre: 'Contrôle d’un lot : attention à la température',
      texte: <>Cahier des charges d’un baume au karité : fermeté de 6,0 à 7,0{NB}N, mesurée à 20{NB}°C. Un lot est mesuré juste après sa sortie de l’étuve, à 25{NB}°C : fermeté {nb(M.fermete(P_BAUME, PARC.T), 1)}{NB}N.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', ordreFixe: true, bonne: 1,
        options: ['Lot non conforme : la fermeté mesurée est sous 6,0 N', 'Rien pour l’instant : il faut refaire la mesure à 20 °C', 'Lot conforme, puisque le baume est plus chaud', 'Il faut augmenter la vitesse de la sonde pour corriger'],
        expl: 'Un baume riche en beurre de karité ramollit quand la température monte : sa fermeté baisse nettement entre 20 et 25 °C. Le contrôle doit se faire dans les conditions du cahier des charges (température, vitesse et profondeur de la sonde, temps de repos) : on remet le lot à 20 °C et on recommence avant de conclure.',
        indice: 'La mesure a-t-elle été faite dans les conditions du cahier des charges ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Contrôler la texture', retenir: <><SvgTexture/><ul style={ULS}><li>Fermeté : force maximale ; adhésivité : force négative au retrait.</li><li>Toujours à la température et à la vitesse prescrites.</li></ul></>,
      texte: <>Vous savez mettre en œuvre et interpréter les essais de choc (énergie E{NB}={NB}m{NB}×{NB}g{NB}×{NB}h, direct ou inversé), de pliage sur mandrin, d’emboutissage, d’abrasion sèche (indice d’usure) et humide (classes), et contrôler une texture au texturomètre. En exploration, faites passer ces essais à quatre films, modifiez leur formule (plastifiant, silice), puis mesurez la texture de trois produits à trois températures. La traction et la dureté sont dans la simulation « Résistance mécanique », l’adhérence dans « Adhérence ».</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [R, setR] = useState({ onglet: 'choc', film: 'epoxy', add: 'aucun', abr: 'sec', prod: 'creme', T: 20 });
  const [ch, setCh] = useState({ h: 40, inverse: false, m: 1, fait: false, touche: false });
  const [pl, setPl] = useState({ D: 32, fait: false });
  const [em, setEm] = useState({ fait: false, dFin: 0 });
  const [ab, setAb] = useState({ fait: false });
  const [tx, setTx] = useState({ fait: false, gardees: [] });
  const [an, setAn] = useState({ cle: null, p: 0, dur: 1 });
  const [journal, setJournal] = useState([]);
  const [touche, setTouche] = useState(false);
  const { onglet, film: idF, add, abr, prod, T } = R;
  const fi = M.film(idF, add), nomF = `${fi.court}${add === 'aucun' ? '' : ` + ${M.ADDITIFS[add].nom}`}`;
  const P = M.PRODUITS[prod];
  const noter = (essai, res, ok) => setJournal(j => [{ id: `${Date.now()}-${Math.random()}`, film: onglet === 'texture' ? `${P.nom}, ${T}${NB}°C` : nomF, essai, res, ok }, ...j].slice(0, 8));
  const lancer = (cle, dur) => { setTouche(true); setAn({ cle, p: reduitMvt() ? 1 : 0, dur }); };
  useEffect(() => {
    if (!an.cle || an.p >= 1) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; let fin = false;
      setAn(a => { if (!a.cle || a.p >= 1) { fin = true; return a; } const p = Math.min(1, a.p + dt / a.dur); if (p >= 1) fin = true; return { ...a, p }; });
      if (!fin) raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [an.cle, an.dur, an.p >= 1]);
  const finRef = useRef(null);
  finRef.current = cle => {
    if (cle === 'choc') { const E = M.energie(ch.m, ch.h / 100), fis = M.fissureChoc(fi, E, ch.inverse); setCh(c => ({ ...c, fait: true })); noter(`choc ${ch.inverse ? 'inversé' : 'direct'}`, `${ch.h}${NB}cm, ${nb(E, 1)}${NB}J : ${fis ? 'fissuré' : 'intact'}`, !fis); }
    if (cle === 'pliage') { const fis = M.fissurePliage(fi, pl.D); setPl(p => ({ ...p, fait: true })); noter('pliage', `Ø${NB}${pl.D}${NB}mm : ${fis ? 'fissuré' : 'intact'}`, !fis); }
    if (cle === 'embout') { setEm(e => ({ ...e, fait: true })); noter('emboutissage', em.dFin >= M.D_RUPT_TOLE ? `tôle déchirée à ${nb(em.dFin, 1)}${NB}mm, film intact` : `1re fissure à ${nb(em.dFin, 1)}${NB}mm`, em.dFin >= 6); }
    if (cle === 'abr') { setAb({ fait: true }); noter('abrasion sèche', `I = ${nbs(fi.taber)} mg / 1${NB}000 cycles`, fi.taber < 50); }
    if (cle === 'hum') { const L = M.perteHumide(fi); setAb({ fait: true }); noter('abrasion humide', `perte ${nbs(L)}${NB}µm : classe ${M.classeHumide(L)}`, M.classeHumide(L) <= 2); }
    if (cle === 'texture') { setTx(t => ({ fait: true, gardees: [{ nom: `${P.nom}, ${T}${NB}°C`, prod, T }, ...t.gardees.filter(g => !(g.prod === prod && g.T === T))].slice(0, 4) })); noter('texture', `fermeté ${nb(M.fermete(P, T), 1)}${NB}N ; adhésivité ${nb(M.adhesivite(P, T), 2)}${NB}N`, true); }
  };
  useEffect(() => { if (an.cle && an.p >= 1) { finRef.current(an.cle); setAn({ cle: null, p: 0, dur: 1 }); } }, [an.cle, an.p]);
  const occupe = !!an.cle;
  const regler = o => { if (occupe) return; setTouche(true); setR(v => ({ ...v, ...o })); setCh(c => ({ ...c, fait: false })); setPl(p => ({ ...p, fait: false })); setEm({ fait: false, dFin: 0 }); setAb({ fait: false }); setTx(t => ({ ...t, fait: false })); };
  const pr = cle => (an.cle === cle ? an.p : 0);
  // affichages courants
  const tChoc = an.cle === 'choc' ? an.p : ch.fait ? 1 : 0;
  const Echoc = M.energie(ch.m, ch.h / 100), fisChoc = M.fissureChoc(fi, Echoc, ch.inverse);
  const tPli = an.cle === 'pliage' ? an.p : pl.fait ? 1 : 0, fisPli = M.fissurePliage(fi, pl.D);
  const dEm = an.cle === 'embout' ? an.p * em.dFin : em.fait ? em.dFin : 0, fisEm = em.fait && em.dFin < M.D_RUPT_TOLE;
  const cyc = an.cle === 'abr' ? Math.round(pr('abr') * 500) : an.cle === 'hum' ? Math.round(pr('hum') * 200) : ab.fait ? (abr === 'sec' ? 500 : 200) : 0;
  const tTex = an.cle === 'texture' ? an.p * M.T_TOT : tx.fait ? M.T_TOT : 0;
  const pesee0 = 50.1234, pesee1 = Math.round((pesee0 - M.perteTaber(fi, 500) / 1000) * 1e4) / 1e4;
  const cur = {
    choc: !ch.touche && !ch.fait && tChoc === 0 ? 0 : tChoc === 0 ? 1 : tChoc < 1 ? 2 : 3,
    pliage: tPli === 0 ? 0 : tPli < 1 ? 1 : 2 + (fisPli ? 0 : 1),
    embout: dEm === 0 ? 0 : !em.fait ? 1 : 3,
    abrasion: cyc === 0 ? 0 : !ab.fait ? 1 : 3,
    texture: tTex === 0 ? 0 : tTex < M.T_DESC ? 1 : tTex < M.T_TOT ? 2 : 3,
  }[onglet];
  const PROTO = {
    choc: ['Poser la tôle sur la matrice : film au-dessus (choc direct) ou en dessous (choc inversé)', 'Monter la masse à la hauteur h choisie (poignée orange)', 'Lâcher la masse sur le percuteur', 'Observer le film à la loupe ; recommencer plus haut ou plus bas'],
    pliage: ['Choisir un mandrin, en commençant par le plus gros', 'Plier la tôle à 180° en une à deux secondes', 'Observer le pli à la loupe', 'Passer au mandrin plus fin ; noter le plus petit diamètre sans fissure'],
    embout: ['Serrer la tôle entre matrice et serre-flan, film vers la matrice', 'Enfoncer lentement la bille par l’arrière', 'S’arrêter à la première fissure (loupe)', 'Lire la profondeur d au comparateur (mm)'],
    abrasion: abr === 'sec' ? ['Peser l’éprouvette au dixième de mg (m avant)', 'Faire 500 cycles sous les meules, avec aspiration', 'Dépoussiérer et repeser (m après)', 'Calculer Δm et l’indice d’usure I'] : ['Mesurer l’épaisseur du film sec', 'Faire 200 allers-retours à la brosse avec l’eau savonneuse', 'Rincer, sécher, mesurer l’épaisseur restante', 'Classer selon la perte d’épaisseur'],
    texture: [`Mettre le produit à la température prescrite (ici ${T}${NB}°C)`, 'Faire descendre la sonde de 10 mm à vitesse constante', 'Faire remonter la sonde', 'Lire la fermeté (maximum) et l’adhésivité (minimum)'],
  }[onglet];
  const selectChamp = (titre, cle, opts, aide) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={String(R[cle])} disabled={occupe} onChange={ev => regler({ [cle]: typeof R[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontWeight: 400, fontSize: 13.5, color: KIT.txt2, marginTop: 3 }}>{aide}</span>}</label>;
  const puce = (t, v, c = KIT.txt) => <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '4px 8px', fontSize: 13.5, color: KIT.txt2 }}>{t}<br/><strong style={{ fontSize: 15.5, color: c }}>{v}</strong></div>;
  const boutons = (...b) => <div style={{ display: 'flex', gap: 6, justifyContent: 'center', margin: '6px 0', flexWrap: 'wrap' }}>{b.filter(Boolean)}</div>;

  const sceneExplore = () => {
    if (onglet === 'choc') return <>
      <ChocScene h={ch.h} m={ch.m} t={tChoc} inverse={ch.inverse} fissure={fisChoc} couleur={fi.couleur} etroit={etroit} invite={!touche}
        onH={occupe ? undefined : hh => { setTouche(true); setCh(c => ({ ...c, h: hh, fait: false, touche: true })); }}/>
      {boutons(<button key="l" type="button" disabled={occupe} onClick={() => { setCh(c => ({ ...c, fait: false, touche: true })); lancer('choc', DUREES.choc); }} style={styleBouton(true, BLEU)}>▼ Lâcher la masse</button>,
        <button key="r" type="button" disabled={occupe} onClick={() => setCh(c => ({ ...c, fait: false }))} style={stylePetitBouton(false)}>↻ Nouvelle tôle</button>)}
    </>;
    if (onglet === 'pliage') return <>
      <PliageScene D={pl.D} t={tPli} fissure={fisPli} couleur={fi.couleur} etroit={etroit}/>
      {boutons(<button key="p" type="button" disabled={occupe} onClick={() => { setPl(p => ({ ...p, fait: false })); lancer('pliage', DUREES.pliage); }} style={styleBouton(true, BLEU)}>↻ Plier à 180°</button>,
        pl.fait && !fisPli && pl.D > 2 && <button key="s" type="button" disabled={occupe} onClick={() => { setTouche(true); setPl({ D: M.MANDRINS[M.MANDRINS.indexOf(pl.D) + 1], fait: false }); }} style={stylePetitBouton(false, BLEU)}>Mandrin plus fin →</button>)}
    </>;
    if (onglet === 'embout') return <>
      <EmboutScene d={dEm} fissure={fisEm} couleur={fi.couleur} etroit={etroit}/>
      {boutons(<button key="e" type="button" disabled={occupe} onClick={() => { const dF = M.profondeurFissure(fi); setEm({ fait: false, dFin: dF }); lancer('embout', dF / 1.6); }} style={styleBouton(true, BLEU)}>▲ Enfoncer lentement la bille</button>)}
    </>;
    if (onglet === 'abrasion') return <>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>{[['sec', 'Abrasion sèche (meules)'], ['humide', 'Abrasion humide (brosse)']].map(([k, l]) => <button key={k} type="button" disabled={occupe} aria-pressed={abr === k} onClick={() => regler({ abr: k })} style={stylePetitBouton(abr === k, BLEU)}>{l}</button>)}</div>
      {abr === 'sec' ? <TaberScene angle={pr('abr') * 360 * 14} cycles={cyc} usure={cyc / 500 * Math.min(1, fi.taber / 120)} couleur={fi.couleur} etroit={etroit}/>
        : <HumideScene pos={0.5 + 0.5 * Math.sin(pr('hum') * Math.PI * 2 * 12)} cycles={cyc} perte={M.perteHumide(fi) * cyc / 200} couleur={fi.couleur} etroit={etroit}/>}
      {boutons(<button key="a" type="button" disabled={occupe} onClick={() => { setAb({ fait: false }); lancer(abr === 'sec' ? 'abr' : 'hum', abr === 'sec' ? DUREES.abr : DUREES.hum); }} style={styleBouton(true, BLEU)}>{abr === 'sec' ? '▶ Lancer 500 cycles' : '▶ Lancer 200 allers-retours'}</button>)}
    </>;
    const pts = M.courbeTexture(P, T, tTex, Math.max(2, Math.round(160 * tTex / M.T_TOT)));
    const ymax = Math.max(2.5, Math.ceil(Math.max(...tx.gardees.map(g => M.fermete(M.PRODUITS[g.prod], g.T)), M.fermete(P, T)) * 1.15));
    return <>
      <div className="emec-tex"><TextureScene t={tTex} couleur={P.couleur} nom={P.nom} etroit={etroit}/>
        <GrapheTexture courbes={[...tx.gardees.filter(g => !(tx.fait && g.prod === prod && g.T === T)).map(g => ({ pts: M.courbeTexture(M.PRODUITS[g.prod], g.T), couleur: '#94a3b8', fin: true })), { pts, couleur: '#b45309' }]}
          ymax={ymax} ymin={-Math.max(0.5, Math.ceil(M.adhesivite(P, T) * 2) / 2 + 0.5)} point={tTex > 0 && tTex < M.T_TOT ? { t: tTex, F: M.forceTexture(P, T, tTex) } : null}
          annot={tx.fait ? { F: M.fermete(P, T), A: M.adhesivite(P, T) } : null} etroit={etroit} aria={`Courbe force en fonction du temps du ${P.nom} à ${T} °C${tx.fait ? ` : fermeté ${nb(M.fermete(P, T), 1)} N` : ''}`}/></div>
      {boutons(<button key="t" type="button" disabled={occupe} onClick={() => { setTx(t => ({ ...t, fait: false })); lancer('texture', DUREES.texture); }} style={styleBouton(true, BLEU)}>▼ Lancer la mesure</button>,
        tx.gardees.length > 0 && <button key="x" type="button" disabled={occupe} onClick={() => setTx({ fait: false, gardees: [] })} style={stylePetitBouton(false)}>Effacer les courbes</button>)}
    </>;
  };
  const resultat = () => {
    if (onglet === 'choc') return <>{puce('Énergie E', `${nb(Echoc, 1)} J`, '#c2410c')}{puce('Résultat', tChoc >= 1 ? (fisChoc ? 'film fissuré' : 'film intact') : '—', fisChoc && tChoc >= 1 ? '#b91c1c' : '#15803d')}</>;
    if (onglet === 'pliage') return <>{puce('Allongement du film', `≈ ${nb(100 * M.defPliage(pl.D), 1)} %`, BLEU)}{puce('Résultat', tPli >= 1 ? (fisPli ? 'fissuré' : 'intact') : '—', fisPli && tPli >= 1 ? '#b91c1c' : '#15803d')}</>;
    if (onglet === 'embout') return <>{puce('Profondeur d', `${nb(dEm, 1)} mm`, '#c2410c')}{puce('Résultat', em.fait ? (fisEm ? `1re fissure à ${nb(em.dFin, 1)} mm` : 'tôle déchirée, film intact') : '—')}</>;
    if (onglet === 'abrasion') return abr === 'sec'
      ? <>{puce('m avant', `${nb(pesee0, 4)} g`)}{puce('m après', ab.fait ? `${nb(pesee1, 4)} g` : '—')}{puce('Indice I', ab.fait ? `${nbs(fi.taber)} mg / 1 000 cycles` : '—', '#c2410c')}</>
      : <>{puce('Perte d’épaisseur', ab.fait ? `${nbs(M.perteHumide(fi))} µm` : '—', '#c2410c')}{puce('Classe', ab.fait ? `${M.classeHumide(M.perteHumide(fi))}` : '—')}</>;
    return <>{puce('Fermeté', tx.fait ? `${nb(M.fermete(P, T), 1)} N` : '—', '#c2410c')}{puce('Adhésivité', tx.fait ? `${nb(M.adhesivite(P, T), 2)} N` : '—', '#15803d')}</>;
  };
  const exploration = (
    <div className="emec-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {ONGLETS.map(([t, l]) => <button key={t} type="button" disabled={occupe} aria-pressed={onglet === t} onClick={() => setR(v => ({ ...v, onglet: t }))} style={stylePetitBouton(onglet === t, BLEU)}>{l}</button>)}
      </div>
      <div className="emec-duo">
        <div>{sceneExplore()}</div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <Etapes liste={PROTO} cur={cur}/>
          <div style={styleBoite}>
            {onglet !== 'texture' ? <>
              {selectChamp('Film essayé', 'film', M.ORDRE_FILMS.map(k => [k, M.FILMS[k].nom]))}
              {selectChamp('Modifier la formule', 'add', Object.entries(M.ADDITIFS).map(([k, a]) => [k, k === 'aucun' ? 'formule de départ' : `ajouter : ${a.nom}`]), 'Le plastifiant assouplit le film ; la silice, charge dure, le durcit.')}
              {onglet === 'choc' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {[[false, 'Choc direct'], [true, 'Choc inversé']].map(([v, l]) => <button key={l} type="button" disabled={occupe} aria-pressed={ch.inverse === v} onClick={() => { setTouche(true); setCh(c => ({ ...c, inverse: v, fait: false, touche: true })); }} style={stylePetitBouton(ch.inverse === v, BLEU)}>{l}</button>)}
                {[0.5, 1, 2].map(v => <button key={v} type="button" disabled={occupe} aria-pressed={ch.m === v} onClick={() => setCh(c => ({ ...c, m: v, fait: false, touche: true }))} style={stylePetitBouton(ch.m === v, '#334155')}>{`${nb(v, 1)} kg`}</button>)}
              </div>}
              {onglet === 'pliage' && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Mandrin
                <select value={pl.D} disabled={occupe} onChange={ev => { setTouche(true); setPl({ D: Number(ev.target.value), fait: false }); }} style={{ ...champ, display: 'block', width: '100%' }}>{M.MANDRINS.map(D => <option key={D} value={D}>{`Ø ${D} mm`}</option>)}</select></label>}
            </> : <>
              {selectChamp('Produit', 'prod', M.ORDRE_PRODUITS.map(k => [k, M.PRODUITS[k].nom]))}
              {selectChamp('Température du produit', 'T', M.TEMP_TEXTURE.map(t => [t, `${t}${NB}°C`]))}
            </>}
          </div>
          <div role="status" style={{ ...styleBoite, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{resultat()}</div>
          {journal.length > 0 && <div style={{ ...styleBoite, overflowX: 'auto' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Mes essais</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><tbody>{journal.map(j => <tr key={j.id} style={{ borderTop: '1px solid #e2e8f0' }}>
              <td style={{ padding: '3px 4px' }}>{j.film}</td><td style={{ padding: '3px 4px' }}>{j.essai}</td><td style={{ padding: '3px 4px', fontWeight: 700, color: j.ok ? '#15803d' : '#b91c1c' }}>{j.res}</td></tr>)}</tbody></table>
            <button type="button" onClick={() => setJournal([])} style={{ ...stylePetitBouton(false), marginTop: 6 }}>Effacer</button>
          </div>}
        </div>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Montez la masse avec la poignée orange, puis lâchez-la. Les autres essais sont dans les onglets.</div>}
    </div>);

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('choc'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: t === 'choc' ? M.tirageChoc(r) : M.tirageTaber(r), rep: '', verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    const d = defi.d;
    if (defi.genre === 'choc') {
      const tol = 0.05, ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, tol);
      const hF = d.serie.find(s => s.fissure);
      const pieges = [[d.vrai * 100, 'La hauteur doit être en mètres : divisez les cm par 100.'], [d.vrai / M.G, 'N’oubliez pas g = 9,81 N/kg.'], ...(hF ? [[M.energie(d.m, hF.h / 100), 'Prenez la plus grande hauteur SANS fissure, pas la première avec fissure.']] : [])];
      const msg = ok ? `✓ Juste : E ≈ ${nb(d.vrai, 1)} J.` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterC(ok); return;
    }
    const tol = 0.04, ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, tol);
    const pieges = [[d.dm, 'Rapportez la perte à 1 000 cycles : × 1 000, puis divisez par N.'], [d.vrai / 1000, 'Δm doit être en mg (1 g = 1 000 mg).'], [d.dm * d.N / 1000, 'I = Δm × 1 000 divisé par N, et non l’inverse.']];
    const msg = ok ? `✓ Juste : I ≈ ${nbs(d.vrai)} mg pour 1 000 cycles.` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterT(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['choc', 'Énergie de choc'], ['taber', 'Indice d’usure']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'choc' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : énergie de choc supportée</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Série d’essais en choc inversé, masse <strong>m{NB}={NB}{nb(dc.m, 1)}{NB}kg</strong>, sur une nouvelle tôle à chaque fois :</div>
      <table style={{ borderCollapse: 'collapse', fontSize: 14.5, marginBottom: 8 }}><thead><tr><th style={{ padding: '2px 10px', textAlign: 'left' }}>h (cm)</th>{dc.serie.map(s => <td key={s.h} style={{ padding: '2px 8px', fontWeight: 700 }}>{s.h}</td>)}</tr></thead>
        <tbody><tr><th style={{ padding: '2px 10px', textAlign: 'left' }}>film</th>{dc.serie.map(s => <td key={s.h} style={{ padding: '2px 8px', color: s.fissure ? '#b91c1c' : '#15803d', fontWeight: 700 }}>{s.fissure ? 'fissuré' : 'intact'}</td>)}</tr></tbody></table>
      <div style={{ ...lbl, marginBottom: 8 }}>Quelle est l’énergie de choc maximale supportée sans fissure (en J, 2 chiffres significatifs) ? g{NB}={NB}9,81{NB}N/kg.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>E = <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} aria-label="Votre énergie en joules" style={{ ...champ, width: 110 }}/>{NB}J</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Prenez la plus grande hauteur sans fissure, convertissez-la en mètres, puis E = m × g × h.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : indice d’usure d’un film</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Abrasion sèche, <strong>N{NB}={NB}{dc.N}{NB}cycles</strong>. Pesées : <strong>m<sub>avant</sub>{NB}={NB}{nb(dc.m0, 4)}{NB}g</strong>, <strong>m<sub>après</sub>{NB}={NB}{nb(dc.m1, 4)}{NB}g</strong>. Calculez l’indice d’usure I (en mg pour 1{NB}000 cycles, 2 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>I = <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} aria-label="Votre indice d’usure en milligrammes pour mille cycles" style={{ ...champ, width: 110 }}/>{NB}mg</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Δm = m<sub>avant</sub> − m<sub>après</sub>, en mg ; puis I = <Frac haut="Δm × 1 000" bas="N"/>.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'choc' ? <>Plus grande hauteur sans fissure : {dc.hOk}{NB}cm = {nb(dc.hOk / 100, 2)}{NB}m ; E = {nb(dc.m, 1)} × 9,81 × {nb(dc.hOk / 100, 2)} ≈ <strong>{nb(dc.vrai, 1)}{NB}J</strong>.</>
        : <>Δm = {nb(dc.m0, 4)} − {nb(dc.m1, 4)} = {nb(dc.dm / 1000, 4)}{NB}g = {nb(dc.dm, 1)}{NB}mg ; I = <Frac haut={`${nb(dc.dm, 1)} × 1 000`} bas={`${dc.N}`}/> ≈ <strong>{nbs(dc.vrai)}{NB}mg</strong> pour 1{NB}000 cycles.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'choc'
    ? <ChocScene h={dc.hOk} m={dc.m} inverse etroit={etroit} aria={`Appareil de choc, masse de ${nbs(dc.m)} kg, choc inversé`}/>
    : <TaberScene cycles={dc.N} usure={0.5} etroit={etroit}/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Films et résultats fictifs</strong> : chaque film est résumé par son allongement à la rupture (époxy très réticulé 2 %, polyuréthane 15 %, acrylique souple 40 %, alkyde trop cuite 1 %), un indice d’usure et une perte au frottement humide ; le plastifiant multiplie l’allongement par 2,5 et l’usure par 1,8, la silice divise l’usure par 2 et l’allongement par 1,4. Ordres de grandeur choisis pour illustrer, pas des mesures.</li>
      <li><strong>Pliage</strong> : la face extérieure du film s’allonge d’environ <Frac haut="e" bas="D + e"/> (e = 0,3 mm, épaisseur de la tôle ; D, diamètre du mandrin) ; le film fissure si cet allongement dépasse son allongement à la rupture. L’épaisseur du film est négligée.</li>
      <li><strong>Emboutissage</strong> : allongement du film au sommet du dôme pris égal à ½ × (frac(d|R))² (R = 10 mm, rayon de la bille) ; relation simplifiée. La tôle elle-même se déchire vers 11 mm.</li>
      <li><strong>Choc</strong> : E = m × g × h (frottements dans le tube négligés). La déformation du film croît avec E ; elle est prise deux fois plus grande en choc inversé qu’en choc direct (valeurs du modèle).</li>
      <li><strong>Abrasion</strong> : perte de masse proportionnelle au nombre de cycles ; abrasion humide : classes de la norme EN 13300 (perte d’épaisseur après 200 cycles : classe 1 sous 5 µm, classe 2 de 5 à 20 µm, classe 3 de 20 à 70 µm ; classes 4 et 5 jugées après 40 cycles).</li>
      <li><strong>Texture</strong> : sonde cylindrique, 10 mm à vitesse constante puis remontée ; courbe modèle ; fermetés et adhésivités indicatives ; la fermeté baisse de façon exponentielle avec la température (coefficients choisis, plus fort pour le baume riche en beurre de karité).</li>
      <li>Les conditions réelles (masse et percuteur, mandrins, meules et charges, brosse, détergent, sonde et vitesse) sont fixées par les normes de chaque essai : on ne compare que des résultats obtenus dans les mêmes conditions.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Vernis époxy : cherchez la hauteur de chute maximale sans fissure en choc direct, puis en choc inversé.</li>
        <li>Pliez chaque film du mandrin de 32 mm au plus fin : quel film va le plus loin ?</li>
        <li>Ajoutez un plastifiant à l’époxy : que gagnez-vous au pliage, que perdez-vous à l’abrasion ?</li>
        <li>Comparez la peinture acrylique en abrasion sèche et humide.</li>
        <li>Mesurez la fermeté du baume à 5, 20 et 35 °C.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Choc : E = m × g × h ; on cherche l’énergie maximale sans fissure ; le choc inversé étire le film.</li>
        <li>Pliage, emboutissage : mesurent la ductilité du film (plus petit mandrin, plus grande profondeur sans fissure).</li>
        <li>Abrasion sèche : I = frac(Δm × 1 000|N) ; humide : perte d’épaisseur et classes.</li>
        <li>Texture : fermeté = force maximale, adhésivité = force négative ; à température fixée.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'agressions') return <ChocScene h={50} m={1} couleur={F_EPOXY.couleur} etroit={etroit}/>;
    if (idE === 'energie') return <ChocScene h={50} m={1} couleur={F_EPOXY.couleur} etroit={etroit}/>;
    if (idE === 'inverse') return <div style={{ display: 'grid', gap: 8 }}><ChocScene h={10} m={1} t={1} couleur={F_EPOXY.couleur} fissure={M.fissureChoc(F_EPOXY, M.energie(1, 0.1), false)} etroit={etroit}/><ChocScene h={10} m={1} t={1} inverse couleur={F_EPOXY.couleur} fissure={M.fissureChoc(F_EPOXY, M.energie(1, 0.1), true)} etroit={etroit}/></div>;
    if (idE === 'pliage') return <PliageScene D={12} t={1} fissure={M.fissurePliage(F_EPOXY, 12)} couleur={F_EPOXY.couleur} etroit={etroit}/>;
    if (idE === 'ductilite') return <PliageScene D={2} t={1} fissure={M.fissurePliage(F_PU, 2)} couleur={F_PU.couleur} etroit={etroit}/>;
    if (idE === 'embout') return <EmboutScene d={M.profondeurFissure(F_PU)} fissure couleur={F_PU.couleur} etroit={etroit} montrerD={false}/>;
    if (idE === 'abrasion') return <TaberScene cycles={500} usure={0.4} couleur={F_PU.couleur} etroit={etroit}/>;
    if (idE === 'humide') return <HumideScene pos={0.6} cycles={200} perte={12} couleur={F_ACRYL.couleur} etroit={etroit}/>;
    if (idE === 'formuler') return <PliageScene D={12} t={1} fissure couleur={F_EPOXY.couleur} etroit={etroit}/>;
    if (idE === 'texture') return <div className="emec-tex"><TextureScene t={M.T_DESC} couleur={P_CREME.couleur} nom={P_CREME.nom} etroit={etroit}/><GrapheTexture courbes={[{ pts: M.courbeTexture(P_CREME, 20), couleur: '#b45309' }]} ymax={2.5} ymin={-1} etroit={etroit} aria="Courbe force en fonction du temps de la crème de jour à 20 °C"/></div>;
    if (idE === 'temperature') return <GrapheTexture courbes={[{ pts: M.courbeTexture(P_BAUME, PARC.T), couleur: '#b45309' }]} ymax={8} ymin={-2} etroit={etroit} aria="Courbe force en fonction du temps du baume au karité mesuré à 25 °C"/>;
    return <SvgCompromis/>;
  };

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .emec-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .emec-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .emec-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .emec-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .emec-tex { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); }
        .emec-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .emec-poignee { cursor: grab; outline: none; }
        @keyframes emecp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .emec-pulse { animation: emecp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .emec-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Essais mécaniques : choc, abrasion, pliage, emboutissage, texture</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Faire passer à un film de peinture les essais de choc, de pliage, d’emboutissage et d’abrasion, relier les résultats à la formule, et contrôler la texture d’un produit pâteux.</div>
      {!enExplore && <div className={`emec-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'choc' ? suiviC : suiviT}/></div>}</div> : null}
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
