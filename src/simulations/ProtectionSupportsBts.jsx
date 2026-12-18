import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./protModele";
import { Panneau, Coupe, GrapheBrillant, SvgSpectre, SvgRadicalaire, SvgDeuxProtections, SvgHydrolyse, SvgAcier, SvgPeau, SvgDiagnostic } from "./ProtScenes";

// ====================================================
// SIM 450 — « Protéger un support : rayonnements UV, eau et corrosion » (BTS Métiers de la chimie, Formulation, chapitre « Films et séchage »).
//  Référentiel, « Comment adapter la protection aux différents supports ? » (texte exact) :
//   notions « Problèmes liés à l’action des rayonnements » ; « Photo-oxydation : mécanisme radicalaire » ; « Photoprotection : absorbants UV, anti-oxydants » ;
//   « Problèmes liés à la présence ou à l’absence d’eau » ; « Hydrolyse, fragilisation mécanique, corrosion, déshydratation » ;
//   « Protection : imperméabilisation, additifs anticorrosion (inhibiteurs, pigments anticorrosion), agents humectants et émollients » ;
//   capacités « Identifier les défauts liés à une protection insuffisante. » ; « Expliquer le choix d’une méthode de protection en fonction du problème à résoudre. »
//  Notions du manuel de formulation (Antzoulatos, Éduscol, chap. 9), sans texte ni figure recopiés. Ne refait pas l’adhérence (448) ni le séchage (14, 101).
//  Notations : λ (longueur d’onde), A (absorbance, sans unité), ε (coefficient d’absorption molaire), ℓ (épaisseur traversée), c (concentration), P• (radical).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 450, CLE = 'prot-guide-v1';
declarerDefis(SIM_ID, [['diag', 'Identifier le défaut'], ['prot', 'Choisir la protection']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const VITESSE = 0.75;                     // années par seconde
const A_PARC = M.parcA();
const COUL_ESSAIS = ['#94a3b8', '#a78bfa', '#f59e0b'];

// démo du parcours : un panneau qui vieillit jusqu’à tFin
function DemoVieillissement({ o, tFin = 4, etroit, coupe = null, etiquettes = true }) {
  const [t, setT] = useState(reduitMvt() ? tFin : 0), [cycle, setCycle] = useState(0);
  useEffect(() => {
    if (reduitMvt()) return undefined;
    let raf = 0, der = performance.now(), cur = 0;
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; cur = Math.min(tFin, cur + dt * VITESSE * 1.2); setT(cur); if (cur < tFin) raf = requestAnimationFrame(pas); };
    const id = setTimeout(() => { raf = requestAnimationFrame(pas); }, 500);
    return () => { clearTimeout(id); cancelAnimationFrame(raf); };
  }, [cycle, tFin]);
  const d = M.defauts(o, t);
  return (<div style={{ display: 'grid', gap: 6 }}>
    <Panneau o={o} d={d} t={t} etroit={etroit} etiquettes={etiquettes}/>
    <div style={{ display: 'flex', justifyContent: 'center' }}><button type="button" onClick={() => { setT(reduitMvt() ? tFin : 0); setCycle(c => c + 1); }} style={stylePetitBouton(true, BLEU)}>↻ Refaire vieillir</button></div>
    {coupe && <Coupe o={o} d={d} etroit={etroit} montre={coupe}/>}
  </div>);
}
function SvgCreme() {
  return (<svg viewBox="0 0 300 170" style={{ width: '100%', height: 'auto', display: 'block', margin: '0 auto', maxWidth: 320, background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }} role="img" aria-label="Pot de crème pour peau sèche ; composition : eau, glycérol, huile d’amande douce, céramides, vaseline, émulsionnant, conservateur">
    <rect x="30" y="58" width="110" height="80" rx="12" fill="#fdf2f8" stroke="#db2777" strokeWidth="1.6"/><rect x="24" y="40" width="122" height="22" rx="6" fill="#f472b6"/>
    <text x="85" y="104" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9d174d">crème</text><text x="85" y="120" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#9d174d">peau sèche</text>
    {['eau', 'glycérol', 'huile d’amande douce', 'céramides', 'vaseline', 'émulsionnant, conservateur'].map((l, i) => <text key={l} x="158" y={52 + 17 * i} fontSize="11.5" fontWeight="600" fill="#334155">{l}</text>)}
    <text x="158" y="34" fontSize="12" fontWeight="800" fill="#0f172a">composition</text>
  </svg>);
}

export function SimulationProtectionBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'uv', titre: 'Pourquoi les UV abîment les matériaux',
      texte: <>Le rayonnement solaire contient des <strong>ultraviolets</strong> (UV), de longueur d’onde λ comprise entre 100 et 400{NB}nm : UVA de 315 à 400{NB}nm, UVB de 280 à 315{NB}nm (les UVC sont arrêtés par l’ozone). L’énergie d’un photon vaut
        <Formule><mi>E</mi><mo>=</mo><mfrac><mrow><mi>h</mi><mo>×</mo><mi>c</mi></mrow><mi>λ</mi></mfrac></Formule>
        (h : constante de Planck ; c : vitesse de la lumière) : plus λ est courte, plus le photon est énergétique. Au soleil, une peinture, un vernis ou une matière plastique jaunissent, deviennent mats ou cassants, alors qu’à l’intérieur, derrière une vitre, ils durent bien plus longtemps.</>,
      tache: { type: 'qcm', q: 'Pourquoi les UV dégradent-ils les polymères plus que la lumière visible ?', ordreFixe: true, bonne: 2,
        options: ['Ils chauffent beaucoup plus le matériau que la lumière visible', 'Ils sont plus nombreux que les photons visibles dans le rayonnement solaire', 'Leurs photons, plus énergétiques, peuvent rompre des liaisons', 'Ils sont absorbés seulement par les pigments'],
        expl: 'Un photon UV transporte assez d’énergie pour rompre une liaison covalente du polymère et créer des radicaux : c’est le point de départ du vieillissement. Les UV ne sont qu’une petite part du rayonnement solaire et ne chauffent pas plus que le visible.',
        indice: 'Comparez l’énergie d’un photon UV et celle d’un photon visible : que peut faire un photon très énergétique à une molécule ?' } },
    { id: 'radicaux', titre: 'La photo-oxydation : une réaction en chaîne',
      texte: <>Un photon UV coupe une liaison du polymère (noté PH) : il se forme des <strong>radicaux</strong> P•, qui portent un électron célibataire et sont très réactifs (<strong>initiation</strong>). Avec le dioxygène de l’air, P• donne un radical peroxyle POO•, qui arrache un atome d’hydrogène à une autre chaîne : il se forme un hydroperoxyde POOH et un <strong>nouveau</strong> radical P• (<strong>propagation</strong>). Les POOH se décomposent et coupent les chaînes. Deux radicaux qui se rencontrent s’annulent (<strong>terminaison</strong>).</>,
      tache: { type: 'qcm', q: 'Pourquoi un seul photon peut-il dégrader beaucoup de chaînes ?', ordreFixe: true, bonne: 1,
        options: ['Le photon traverse le film et coupe toutes les chaînes sur son passage', 'Chaque étape de propagation régénère un radical P•', 'Le dioxygène de l’air absorbe lui-même les UV', 'Les radicaux formés sont stables et s’accumulent sans réagir'],
        expl: 'La propagation consomme un radical et en reforme un : la réaction se poursuit en chaîne tant qu’il y a du dioxygène et des chaînes à attaquer, et ne s’arrête qu’à la terminaison. C’est pour cela que le dioxygène accélère beaucoup le vieillissement (photo-oxydation).',
        indice: 'Regardez la propagation : un radical est consommé, combien en sont formés ?' } },
    { id: 'farinage', titre: 'Le défaut : une peinture qui farine',
      retenirTitre: 'La photo-oxydation', retenir: <><SvgRadicalaire/><ul style={ULS}><li>UV + dioxygène : réaction radicalaire en chaîne.</li><li>Conséquences : coupures de chaînes, jaunissement, perte de brillant.</li></ul></>,
      texte: <>Un portail en acier, peint en blanc, est resté quatre ans au soleil de montagne. La peinture est devenue mate et, quand on passe le doigt dessus, il reste une poudre blanche sur le doigt. Ci-contre, regardez le panneau vieillir.</>,
      tache: { type: 'qcm', q: 'Quel est ce défaut et que s’est-il passé ?', ordreFixe: true, bonne: 3,
        options: ['De la rouille sous le film : l’eau a atteint l’acier', 'Un cloquage : de l’eau piégée sous le film', 'Une rupture adhésive : le film s’est décollé', 'Du farinage : le liant de surface est détruit'],
        expl: 'C’est le farinage : la photo-oxydation détruit le liant à la surface du film ; les grains de pigment (ici le TiO₂ blanc) ne sont plus tenus et partent en poudre. La surface devient mate : le brillant chute. Le film s’amincit et finit par ne plus protéger l’acier.',
        indice: 'Mat, poudreux, blanc sur le doigt : le défaut est à la surface du film. Qu’est-ce qui l’attaque au soleil ?' } },
    { id: 'absorbant', titre: 'Un absorbant UV dans le vernis',
      texte: <>Pour protéger un bois, on ajoute à un vernis incolore un <strong>absorbant UV</strong> (un benzotriazole) : il absorbe les UV et rend leur énergie sous forme de chaleur, sans être détruit. Son effet suit la loi de Beer-Lambert. Dans le vernis sec : coefficient d’absorption molaire ε = 1,6{NB}×{NB}10⁴{NB}L·mol⁻¹·cm⁻¹ à 340{NB}nm ; concentration c = 0,020{NB}mol/L ; épaisseur du film ℓ = 30{NB}µm (valeurs fictives d’ordre de grandeur réaliste).
        <Formule><mi>A</mi><mo>=</mo><mi>ε</mi><mo>×</mo><mi>ℓ</mi><mo>×</mo><mi>c</mi></Formule></>,
      tache: { type: 'num', q: 'Quelle est l’absorbance A du film entier à 340 nm ? (sans unité)', unite: '', vrai: A_PARC, tol: 0.03, affiche: v => nb(v, 2), cs: 2, carnet: 'A vernis',
        calcul: ['Épaisseur en cm : ℓ = 30 µm = 30 × 10⁻⁴ cm = 3,0 × 10⁻³ cm.', 'A = ε × ℓ × c = 1,6 × 10⁴ × 3,0 × 10⁻³ × 0,020 ≈ 0,96.'],
        pieges: [[1.6e4 * 30 * 0.02, 'L’épaisseur doit être en cm : 30 µm = 3,0 × 10⁻³ cm.', 0.03], [1.6e4 * 30e-6 * 0.02, 'ε est en L·mol⁻¹·cm⁻¹ : l’épaisseur doit être en cm, pas en m.', 0.03], [1.6e4 * 3e-3, 'Il manque la concentration c.', 0.03]],
        expl: 'A ≈ 0,96 : la fraction transmise, 10 puissance (−A), vaut environ 0,11. Seuls 11 % des UV de 340 nm atteignent le bois : le support, sous toute l’épaisseur du vernis, est bien protégé.', indice: 'Convertissez ℓ en cm (1 µm = 10⁻⁴ cm), puis A = ε × ℓ × c.' } },
    { id: 'surface', titre: 'Et à la surface du film ?',
      texte: <>Reprenons le même vernis : sur toute son épaisseur (30{NB}µm), A ≈ {nb(A_PARC, 2)} et seuls 11{NB}% des UV atteignent le bois. Mais la photo-oxydation commence à la surface du film, là où les UV arrivent en premier. Pensez à l’épaisseur ℓ traversée par les UV au premier micromètre sous la surface.</>,
      tache: { type: 'qcm', q: 'Que protège mal un absorbant UV, et pourquoi ?', ordreFixe: true, bonne: 0,
        options: ['La surface du film : ℓ y est presque nulle, donc A aussi', 'Le support : les UV qui atteignent le bois sont très nombreux', 'Le cœur du film : l’absorbant s’y détruit très vite', 'Rien : un absorbant UV protège partout de la même façon'],
        expl: 'Au premier micromètre, ℓ ≈ 1 µm : A ≈ 0,03, presque tous les UV sont encore là. La surface du film n’est pas protégée par l’absorbant : il n’empêche pas le farinage ni la perte de brillant. Il protège bien, en revanche, le support placé sous toute l’épaisseur (bois sous un vernis, peau sous une crème solaire).',
        indice: 'A = ε × ℓ × c : que vaut A quand ℓ tend vers 0 ?' } },
    { id: 'hals', titre: 'Bloquer les radicaux',
      texte: <>Une deuxième famille d’additifs agit sur le mécanisme lui-même : les <strong>capteurs de radicaux</strong> (antioxydants). Les amines encombrées (HALS) réagissent avec les radicaux POO• et arrêtent la propagation ; elles se régénèrent en partie, ce qui les rend durables. Les phénols encombrés (comme la vitamine E) jouent le même rôle mais sont consommés. Ils agissent dans tout le film, surface comprise. On veut refaire la peinture du portail qui farinait ; elle contient déjà un absorbant UV.</>,
      tache: { type: 'qcm', q: 'Que faut-il ajouter pour limiter le farinage ?', ordreFixe: true, bonne: 2,
        options: ['Deux fois plus du même absorbant UV', 'Un pigment anticorrosion', 'Un capteur de radicaux (HALS)', 'Un hydrofuge siliconé'],
        expl: 'Le farinage est une photo-oxydation de surface, que l’absorbant UV protège mal. Le HALS, lui, bloque la réaction en chaîne en surface comme en profondeur. En pratique, on associe souvent les deux : l’absorbant protège l’épaisseur et le support, le HALS la surface.',
        indice: 'Le défaut est en surface : quel additif agit même là où ℓ est presque nulle ?' } },
    { id: 'tio2', titre: 'Le choix du pigment blanc',
      retenirTitre: 'Deux façons de se protéger des UV', retenir: <><SvgDeuxProtections/><ul style={ULS}><li>Absorbant UV : protège l’épaisseur et le support (Beer-Lambert).</li><li>Capteur de radicaux (HALS) : bloque la propagation, surface comprise.</li></ul></>,
      texte: <>Le dioxyde de titane TiO₂, pigment blanc de presque toutes les peintures, n’est pas neutre vis-à-vis des UV. Sous sa forme <strong>anatase</strong>, il catalyse la photo-oxydation du liant ; sous sa forme <strong>rutile</strong>, il est bien moins actif, surtout s’il est <strong>enrobé</strong> d’alumine. Le noir de carbone, lui, absorbe les UV et protège. Le bardage blanc d’un hangar, peint avec un TiO₂ prévu pour l’intérieur, farine après deux ans alors qu’il contient un HALS.</>,
      tache: { type: 'qcm', q: 'Quelle modification de la formule proposer ?', ordreFixe: true, bonne: 1,
        options: ['Remplacer le TiO₂ par du noir de carbone et garder la même teinte', 'Utiliser un TiO₂ rutile enrobé, prévu pour l’extérieur', 'Supprimer le HALS, qui gêne l’action du pigment', 'Ajouter un pigment anticorrosion au phosphate de zinc'],
        expl: 'Le TiO₂ anatase, prévu pour l’intérieur, catalyse la photo-oxydation : en extérieur il accélère le farinage. On le remplace par un rutile enrobé. Le noir de carbone protégerait, mais la teinte ne serait plus blanche ; le pigment anticorrosion ne joue pas sur les UV.',
        indice: 'Lequel des deux TiO₂ accélère la photo-oxydation ?' } },
    { id: 'bois', titre: 'Un bois qui grise sous son vernis',
      texte: <>Un chalet en bois est protégé par un vernis incolore et hydrofuge, sans absorbant UV. Après deux ans au soleil d’altitude, le bois est devenu gris sous le vernis, puis le vernis s’écaille par plaques : il n’accroche plus sur le bois dégradé.</>,
      tache: { type: 'qcm', q: 'Quelle protection a manqué ?', ordreFixe: true, bonne: 3,
        options: ['Un pigment anticorrosion', 'Plus d’hydrofuge dans le vernis', 'Un pigment TiO₂ anatase', 'Un absorbant UV dans le vernis'],
        expl: 'Le vernis incolore laisse passer les UV : ils dégradent les tanins et la lignine de la surface du bois, qui grise ; le vernis perd alors son accroche et s’écaille. Ici, c’est le support qui doit être protégé, sous toute l’épaisseur du vernis : c’est le cas idéal pour un absorbant UV (on y ajoute souvent un HALS pour le vernis lui-même).',
        indice: 'Qu’est-ce qui atteint le bois à travers un vernis incolore ?' } },
    { id: 'hydrolyse', titre: 'L’eau peut couper les chaînes : l’hydrolyse',
      texte: <>Certains polymères portent des fonctions <strong>hydrolysables</strong> : esters (polyesters, polyacrylates, polycarbonate) ou amides (polyamides). L’eau peut couper ces liaisons ; l’hydrolyse est accélérée par la chaleur et en milieu acide ou basique. Un panier en polyamide de lave-vaisselle devient cassant après quelques années.</>,
      tache: { type: 'qcm', q: 'Comment expliquer cette fragilisation ?', ordreFixe: true, bonne: 0,
        options: ['L’eau chaude hydrolyse les amides et coupe les chaînes', 'Le polyamide se dissout lentement dans l’eau chaude', 'Les UV de la cuisine provoquent une photo-oxydation', 'L’eau fait gonfler le polyamide, qui devient plus souple'],
        expl: 'À chaque hydrolyse d’une fonction amide, une chaîne est coupée en deux : les chaînes raccourcissent, le matériau perd sa résistance et casse. C’est une fragilisation mécanique. Protéger un polymère de l’hydrolyse est difficile : on peut le rendre moins hydrophile ou ajouter un additif qui piège les acides formés (carbodiimide), car ils accélèrent la réaction.',
        indice: 'Quelle réaction l’eau peut-elle faire avec une fonction amide ? Que devient la chaîne ?' } },
    { id: 'respirer', titre: 'Imperméabiliser sans enfermer l’eau',
      retenirTitre: 'L’hydrolyse', retenir: <><SvgHydrolyse/><ul style={ULS}><li>Esters et amides : sensibles à l’eau, surtout à chaud.</li><li>Chaînes coupées : fragilisation mécanique.</li></ul></>,
      texte: <>L’eau abîme aussi le bois (gonflement, fissures, pourriture) et les supports minéraux (efflorescences de sels, mousses et algues). On les <strong>imperméabilise</strong> avec un produit hydrophobe, souvent siliconé (hydrofuge). Une façade en béton contient encore de l’humidité qui doit pouvoir sortir. Un collègue propose de la recouvrir d’une peinture parfaitement étanche, à l’eau liquide comme à la vapeur d’eau.</>,
      tache: { type: 'qcm', q: 'Pourquoi est-ce une mauvaise idée ?', ordreFixe: true, bonne: 2,
        options: ['Une peinture étanche laisse passer les UV', 'Le béton ne peut pas être peint', 'L’humidité du mur, piégée, fait cloquer et décoller le film', 'Une peinture étanche est toujours plus fragile'],
        expl: 'L’eau du mur ne peut plus s’évaporer : elle s’accumule sous le film, qui cloque et se décolle. On choisit un revêtement imperméable à l’eau liquide mais perméable à la vapeur (microporeux, ou hydrofuge siliconé en imprégnation) : le support est protégé de la pluie et continue de « respirer ».',
        indice: 'Que devient l’eau déjà présente dans le mur si plus rien ne la laisse sortir ?' } },
    { id: 'rayure', titre: 'La rouille part de la rayure',
      texte: <>Un garde-corps en acier, au bord de la mer, est peint avec une peinture qui contient des <strong>charges lamellaires</strong> (paillettes de mica) : elles allongent le chemin de l’eau dans le film, c’est l’<strong>effet barrière</strong>. Le garde-corps a été rayé jusqu’au métal lors du montage. Deux ans plus tard, la rouille part de la rayure et coule sur le film.</>,
      tache: { type: 'qcm', q: 'Quel additif aurait limité cette rouille ?', ordreFixe: true, bonne: 1,
        options: ['Davantage de charges lamellaires dans le film', 'Un pigment anticorrosion', 'Un absorbant UV dans la peinture', 'Un hydrofuge siliconé en finition'],
        expl: 'À la rayure, l’acier est à nu : l’effet barrière ne sert plus. Un pigment anticorrosion agit sur le métal lui-même : le phosphate de zinc forme une couche protectrice sur l’acier (passivation) ; la poudre de zinc, métal moins noble que le fer, s’oxyde à sa place (protection sacrificielle, comme la galvanisation). Un inhibiteur organique, adsorbé sur le métal, ralentit aussi la corrosion.',
        indice: 'Que reste-t-il de l’effet barrière là où le film est entaillé jusqu’au métal ?' } },
    { id: 'peau', titre: 'Protéger la peau de la déshydratation',
      retenirTitre: 'Protéger l’acier de la corrosion', retenir: <><SvgAcier/><ul style={ULS}><li>Barrière : ralentit l’eau, inutile là où le film est percé.</li><li>Pigment anticorrosion, inhibiteur : agissent sur le métal.</li></ul></>,
      texte: <>La peau perd sans cesse de l’eau par évaporation. Une crème « hydratante » ne lui apporte pas vraiment d’eau : elle l’aide à garder la sienne. On y trouve des <strong>humectants</strong> (glycérol, urée), des <strong>émollients</strong> (huiles végétales, céramides) et parfois des <strong>occlusifs</strong> (vaseline). Voici la composition d’une crème pour peau sèche.</>,
      tache: { type: 'qcm', q: 'Quel est le rôle du glycérol dans cette crème ?', ordreFixe: true, bonne: 3,
        options: ['Former un film gras imperméable à la surface de la peau', 'Combler les espaces entre les cellules de surface', 'Absorber les UV pour protéger la peau', 'Capter l’eau et la retenir dans la couche cornée'],
        expl: 'Le glycérol, très hydrophile, est un humectant : il capte l’eau et la retient dans la couche superficielle de la peau. Les huiles et céramides (émollients) comblent les espaces entre les cellules ; la vaseline (occlusif) forme un film qui freine l’évaporation.',
        indice: 'Le glycérol porte trois groupes –OH : avec quoi fait-il des liaisons hydrogène ?' } },
    { id: 'choix', titre: 'Choisir la protection d’un cahier des charges',
      retenirTitre: 'Hydrater la peau', retenir: <><SvgPeau/><ul style={ULS}><li>Humectant : retient l’eau ; émollient : comble les fentes.</li><li>Occlusif : film qui freine l’évaporation.</li></ul></>,
      texte: <>Cahier des charges : une peinture blanche pour des portails en acier installés au bord de la mer, en plein soleil. Elle doit garder son brillant et protéger l’acier, même aux rayures inévitables.</>,
      tache: { type: 'qcm', q: 'Quelle formule de protection choisir ?', ordreFixe: true, bonne: 2,
        options: ['TiO₂ anatase, absorbant UV et HALS, hydrofuge siliconé', 'TiO₂ rutile enrobé, absorbant UV seul, charges lamellaires', 'TiO₂ rutile enrobé, HALS, absorbant UV, pigment anticorrosion', 'TiO₂ anatase, HALS, charges lamellaires, pigment anticorrosion'],
        expl: 'Pour le brillant (surface), il faut un HALS, avec un TiO₂ rutile enrobé ; l’absorbant UV protège en plus l’épaisseur du film. Pour l’acier, même rayé, il faut un pigment anticorrosion ; des charges lamellaires peuvent s’y ajouter, mais seules elles ne protègent pas une rayure. L’anatase est à proscrire en extérieur.',
        indice: 'Reprenez chaque problème : surface au soleil, acier en milieu salin, rayures. Quel additif répond à chacun ?' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Diagnostiquer, puis protéger', retenir: <><SvgDiagnostic/><ul style={ULS}><li>On identifie d’abord le défaut et sa cause.</li><li>La protection dépend du problème : UV, eau, corrosion, déshydratation.</li></ul></>,
      texte: <>Vous savez relier un défaut à une protection insuffisante (farinage, jaunissement, bois grisé, écaillage, rouille sous le film ou à une rayure, efflorescences, hydrolyse, peau sèche) et choisir la protection adaptée : absorbant UV, capteur de radicaux, TiO₂ rutile enrobé, hydrofuge qui laisse respirer, pigment anticorrosion, humectants et émollients. En exploration, faites vieillir un panneau d’acier, de bois ou de béton, rayez-le et changez sa protection.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [R, setR] = useState({ sup: 'acier', climat: 'ville', pigment: 'rutile', add: {}, raye: false });
  const [t, setT] = useState(0), [joue, setJoue] = useState(false), [touche, setTouche] = useState(false), [essais, setEssais] = useState([]);
  const o = R, dEx = M.defauts(o, t), tRef = useRef(0);
  useEffect(() => { tRef.current = t; }, [t]);
  useEffect(() => {
    if (!joue) return undefined;
    let raf = 0, der = performance.now(), cur = tRef.current;
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; cur = Math.min(M.T_MAX, cur + dt * VITESSE); setT(cur); if (cur >= M.T_MAX) setJoue(false); else raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [joue]);
  const courbe = (oo, tFin = M.T_MAX) => Array.from({ length: Math.max(2, Math.round(tFin * 10) + 1) }, (_, i) => { const tt = Math.min(tFin, i / 10); return { t: tt, b: M.brillant(M.defauts(oo, tt)) }; });
  const nomEssai = oo => [oo.pigment === 'anatase' ? 'anatase' : 'rutile', ...Object.keys(oo.add).filter(k => oo.add[k]).map(k => M.ADDITIFS[k].nom), M.CLIMATS[oo.climat].nom].join(', ');
  const regler = nv => {
    setTouche(true);
    if (R.sup === 'acier') setEssais(e => [...e, { pts: courbe(R), nom: nomEssai(R) }].slice(-3));
    setR(v => ({ ...v, ...nv }));
  };
  const basculer = k => regler({ add: { ...R.add, [k]: !R.add[k] } });
  const lancer = () => { setTouche(true); if (reduitMvt()) { setT(M.T_MAX); return; } if (t >= M.T_MAX - 1e-9) setT(0); setJoue(true); };
  const selectChamp = (titre, valeur, opts, onCh) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={valeur} onChange={ev => onCh(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const barre = (k, v) => <div key={k} style={{ display: 'grid', gridTemplateColumns: '128px 1fr 62px', alignItems: 'center', gap: 6, fontSize: 13.5, color: KIT.txt }}>
    <span style={{ fontWeight: v >= 0.4 ? 700 : 500 }}>{M.COURTS[k]}</span>
    <span style={{ height: 14, borderRadius: 7, background: '#f1f5f9', position: 'relative', overflow: 'hidden' }}><span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.round(100 * v)}%`, background: v >= 0.7 ? '#dc2626' : v >= 0.4 ? '#ea580c' : v >= 0.15 ? '#f59e0b' : '#86efac' }}/></span>
    <strong style={{ textAlign: 'right', color: v >= 0.4 ? '#b91c1c' : KIT.txt2, fontSize: 12.5 }}>{M.gravite(v)}</strong></div>;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('diag'), [defi, setDefi] = useState(null);
  const nouveauDefi = ty => { const r = M.hasard(); const cas = M.tirageCas(r); setDefi({ genre: ty, cas, opts: ty === 'diag' ? M.optionsDefaut(cas, r) : M.optionsRemede(cas, r), choix: null, verifie: false }); };
  const choisirDefi = ty => { setTypeDefi(ty); nouveauDefi(ty); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    const bonne = defi.genre === 'diag' ? defi.cas.defaut : defi.cas.remede, ok = defi.choix === bonne;
    const msg = defi.choix == null ? 'Choisissez une réponse.' : ok ? (defi.genre === 'diag' ? '✓ Bon diagnostic.' : '✓ Bonne protection : le défaut est fortement réduit.')
      : defi.genre === 'diag' ? 'Regardez où se trouve le défaut (surface du film, support, autour de la rayure) et ce que le climat apporte (soleil, eau, sel).'
        : 'Identifiez d’abord le défaut principal, puis cherchez la protection qui agit sur sa cause (UV en surface, UV jusqu’au support, eau, métal à nu).';
    setDefi(x => ({ ...x, verifie: true, ok, msg }));
    if (defi.choix != null) (defi.genre === 'diag' ? noterD : noterP)(ok);
  };
  const dc = defi ? defi.cas : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['diag', 'Identifier le défaut'], ['prot', 'Choisir la protection']].map(([ty, l]) => <button key={ty} onClick={() => choisirDefi(ty)} aria-pressed={typeDefi === ty} style={stylePetitBouton(typeDefi === ty, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.genre === 'diag' ? 'Défi : quel est le défaut principal ?' : 'Défi : quelle protection ajouter ?'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>{dc.recit} Voici son état après {M.T_DEFI}{NB}ans. {defi.genre === 'diag' ? 'Quel est le défaut principal ?' : 'Quelle modification de la protection corrigerait le défaut principal ?'}</div>
    <div role="radiogroup" style={{ display: 'grid', gap: 6 }}>{defi.opts.map(k => <button key={k} type="button" role="radio" aria-checked={defi.choix === k} onClick={() => setDefi(x => ({ ...x, choix: k, verifie: false }))} style={{ ...stylePetitBouton(defi.choix === k, BLEU), textAlign: 'left', minHeight: 44, whiteSpace: 'normal' }}>{defi.genre === 'diag' ? M.NOMS_DEFAUTS[k] : M.REMEDES[k]}</button>)}</div>
    <IndiceDefi cache={defi.verifie && defi.ok}>{defi.genre === 'diag' ? 'Surface mate et poudreuse : farinage ; bois gris sous un vernis intact : UV jusqu’au support ; rouille qui coule d’une entaille : rayure ; traces blanches sur un mur : sels dissous par l’eau.' : 'UV en surface : capteur de radicaux ou pigment moins actif ; UV jusqu’au support : absorbant UV ; métal à nu : pigment anticorrosion ; eau dans un matériau poreux : hydrofuge.'}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.choix != null} key={defi.msg + defi.choix}>
      Défaut principal : <strong>{M.NOMS_DEFAUTS[dc.defaut]}</strong>. Protection à ajouter : <strong>{M.REMEDES[dc.remede]}</strong>.
    </VoirCorrection>
    {defi.verifie && defi.ok && defi.genre === 'prot' && <div style={{ marginTop: 8 }}><Panneau o={M.avecRemede(dc.o, dc.remede)} d={M.defauts(M.avecRemede(dc.o, dc.remede), M.T_DEFI)} t={M.T_DEFI} etroit={etroit} titre="Avec cette protection, après 5 ans" legende={false}/></div>}
  </div>);
  const sceneDefi = () => defi && <Panneau key={dc.id + defi.genre} o={dc.o} d={M.defauts(dc.o, M.T_DEFI)} t={M.T_DEFI} etroit={etroit} etiquettes={false} titre="État après 5 ans d’exposition"/>;

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle illustratif</strong> : chaque défaut est noté de 0 (aucun) à 1 (très marqué) et croît avec la dose reçue (UV, eau) ; ses vitesses et l’effet de chaque additif sont <strong>choisis</strong> pour reproduire les tendances décrites dans les manuels, pas mesurés. Les durées (en années) et les climats sont des ordres de grandeur.</li>
      <li><strong>Tendances reprises</strong> : l’absorbant UV protège l’épaisseur et le support (loi de Beer-Lambert), mal la surface ; le HALS protège aussi la surface ; le TiO₂ anatase catalyse la photo-oxydation, le rutile enrobé beaucoup moins ; le sel et l’eau accélèrent la corrosion ; à une rayure, seule une protection qui agit sur le métal (pigment anticorrosion) reste efficace ; l’hydrofuge freine l’entrée de l’eau dans le bois et le béton.</li>
      <li><strong>Simplifications</strong> : un seul climat constant toute l’année ; pas d’usure des additifs (en réalité, les phénols encombrés sont consommés et l’efficacité des HALS finit aussi par baisser) ; pas d’effet de l’épaisseur du film ni de la teinte ; un seul défaut à la fois dans les défis, alors qu’en réalité plusieurs causes se cumulent.</li>
      <li><strong>Brillant</strong> : brillant spéculaire à 60° en unités de brillant (UB), valeurs illustratives (≈ 88 UB pour une laque brillante neuve).</li>
      <li><strong>Beer-Lambert dans un film</strong> (parcours) : ε, c et ℓ sont des valeurs fictives d’ordre de grandeur réaliste pour un absorbant de type benzotriazole ; on suppose l’absorbant réparti uniformément.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(x => !x)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(x => ({ ...x, essayer: !x.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Acier en montagne : comparez « absorbant UV » seul et « HALS » seul sur la courbe du brillant. Lequel garde la surface brillante ?</li>
        <li>Passez le pigment en « anatase » : que devient le brillant, même avec un HALS ?</li>
        <li>Au bord de la mer, rayez le panneau : les charges lamellaires suffisent-elles ? et le pigment anticorrosion ?</li>
        <li>Sur le béton, cochez absorbant UV et HALS : les efflorescences diminuent-elles ? Pourquoi ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(x => ({ ...x, retenir: !x.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Photo-oxydation : réaction radicalaire en chaîne, accélérée par le dioxygène.</li>
        <li>Absorbant UV : protège l’épaisseur et le support ; HALS : bloque les radicaux, surface comprise.</li>
        <li>Eau : hydrolyse, corrosion, efflorescences ; protections : hydrofuge qui respire, pigment anticorrosion, barrière, inhibiteur.</li>
        <li>Peau : humectants et émollients freinent la déshydratation.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'uv') return <SvgSpectre/>;
    if (idE === 'radicaux') return <SvgRadicalaire/>;
    if (idE === 'farinage') return <DemoVieillissement key="g-far" o={{ sup: 'acier', climat: 'montagne', add: { zinc: true }, pigment: 'rutile' }} tFin={4} etroit={etroit} etiquettes={false}/>;
    if (idE === 'absorbant') return <Coupe o={{ sup: 'bois', add: { uv: true } }} etroit={etroit} montre={['uv']}/>;
    if (idE === 'surface') return <Coupe o={{ sup: 'bois', add: { uv: true } }} etroit={etroit} montre={['uv']}/>;
    if (idE === 'hals') return <DemoVieillissement key="g-hals" o={{ sup: 'acier', climat: 'montagne', add: { uv: true, zinc: true }, pigment: 'rutile' }} tFin={4} etroit={etroit}/>;
    if (idE === 'tio2') return <DemoVieillissement key="g-tio" o={{ sup: 'acier', climat: 'ville', add: { hals: true, zinc: true }, pigment: 'anatase' }} tFin={3} etroit={etroit}/>;
    if (idE === 'bois') return <DemoVieillissement key="g-bois" o={{ sup: 'bois', climat: 'montagne', add: { hydro: true }, pigment: 'rutile' }} tFin={3} etroit={etroit}/>;
    if (idE === 'hydrolyse') return <SvgHydrolyse/>;
    if (idE === 'respirer') return <DemoVieillissement key="g-bet" o={{ sup: 'beton', climat: 'mer', add: {}, pigment: 'rutile' }} tFin={4} etroit={etroit}/>;
    if (idE === 'rayure') return <DemoVieillissement key="g-ray" o={{ sup: 'acier', climat: 'mer', add: { uv: true, hals: true, barriere: true }, pigment: 'rutile', raye: true }} tFin={2} etroit={etroit}/>;
    if (idE === 'peau') return <SvgCreme/>;
    if (idE === 'choix') return <Panneau o={{ sup: 'acier', climat: 'mer', add: {}, pigment: 'rutile' }} d={M.defauts({ sup: 'acier', climat: 'mer', add: {} }, 0)} t={0} etroit={etroit} titre="Portail neuf, au bord de la mer"/>;
    return <SvgDiagnostic/>;
  };

  const addSup = M.ADDITIFS_DU_SUPPORT[R.sup];
  const courbesBrillant = R.sup === 'acier' ? [...essais.map((e, i) => ({ pts: e.pts, couleur: COUL_ESSAIS[i % 3] })), { pts: courbe(R, t), couleur: '#0369a1' }] : [];
  const exploration = (
    <div className="prot-ex">
      <div className="prot-duo">
        <div style={{ display: 'grid', gap: 8 }}>
          <Panneau o={R} d={dEx} t={t} etroit={etroit} onRayer={R.sup === 'acier' ? () => { setTouche(true); setR(v => ({ ...v, raye: true })); } : undefined}/>
          <div style={{ display: 'grid', gap: 6, padding: '8px 10px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              {joue ? <button type="button" onClick={() => setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
                : <button type="button" onClick={lancer} className={!touche ? 'prot-pulse-btn' : undefined} style={styleBouton(true, BLEU)}>{t >= M.T_MAX - 1e-9 ? '↻ Refaire vieillir' : '▶ Faire vieillir'}</button>}
              <button type="button" onClick={() => { setJoue(false); setT(0); setR(v => ({ ...v, raye: false })); }} style={stylePetitBouton(false)}>Panneau neuf</button>
              {R.sup === 'acier' && <button type="button" disabled={R.raye} onClick={() => { setTouche(true); setR(v => ({ ...v, raye: true })); }} style={stylePetitBouton(!R.raye, '#c2410c')}>Rayer le film</button>}
            </div>
            <label style={{ display: 'block' }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Durée d’exposition : {nb(t, 1)}{NB}an{t >= 2 ? 's' : ''}</span>
              <input type="range" min={0} max={M.T_MAX} step={0.1} value={t} aria-label="Durée d’exposition en années" onChange={ev => { setJoue(false); setTouche(true); setT(Number(ev.target.value)); }} style={{ width: '100%', minHeight: 32 }}/></label>
          </div>
          <Coupe o={R} d={dEx} etroit={etroit} montre={R.sup === 'acier' ? ['uv', 'radicaux', 'eau', 'corrosion'] : ['uv', 'radicaux', 'eau']}/>
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div style={styleBoite}>
            {selectChamp('Support', R.sup, M.ORDRE_SUPPORTS.map(k => [k, M.SUPPORTS[k].nom]), v => { setEssais([]); setR(x => ({ ...x, sup: v, raye: false })); setTouche(true); })}
            {selectChamp('Exposition', R.climat, M.ORDRE_CLIMATS.map(k => [k, M.CLIMATS[k].nom]), v => regler({ climat: v }))}
            {R.sup === 'acier' && selectChamp('Pigment blanc', R.pigment, Object.entries(M.PIGMENTS), v => regler({ pigment: v }))}
            <div style={{ ...lbl, fontWeight: 700, marginTop: 10 }}>Protection ajoutée</div>
            <div style={{ display: 'grid', gap: 4, marginTop: 4 }}>
              {addSup.map(k => <label key={k} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14, color: KIT.txt, minHeight: 40, cursor: 'pointer' }}>
                <input type="checkbox" checked={!!R.add[k]} onChange={() => basculer(k)} style={{ width: 20, height: 20, marginTop: 2 }}/>
                <span><strong>{M.ADDITIFS[k].nom}</strong><br/><span style={{ fontSize: 12.5, color: KIT.txt2 }}>{M.ADDITIFS[k].detail}</span></span></label>)}
            </div>
          </div>
          <div role="status" style={{ ...styleBoite, display: 'grid', gap: 6 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Défauts après {nb(t, 1)}{NB}an{t >= 2 ? 's' : ''}</div>
            {Object.entries(dEx).filter(([k]) => k !== 'rayure' || R.raye).map(([k, v]) => barre(k, v))}
            {R.sup === 'acier' && <div style={{ fontSize: 13.5, color: KIT.txt2 }}>Brillant : <strong style={{ color: KIT.txt }}>{nb(M.brillant(dEx), 0)}{NB}UB</strong> (neuf : 88{NB}UB)</div>}
          </div>
          {R.sup === 'acier' && <div>
            <GrapheBrillant courbes={courbesBrillant} tCur={t} etroit={etroit}/>
            {essais.length > 0 && <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4, lineHeight: 1.5 }}>En pointillés, les essais précédents : {essais.map((e, i) => <span key={i} style={{ color: COUL_ESSAIS[i % 3], fontWeight: 700 }}>{i ? ' ; ' : ''}{e.nom}</span>)}.</div>}
          </div>}
        </div>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Appuyez sur « Faire vieillir », puis changez la protection : le panneau et la coupe réagissent aussitôt.</div>}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .prot-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .prot-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .prot-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .prot-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .prot-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @keyframes protp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .prot-pulse { animation: protp 1.4s ease-in-out infinite; }
        @keyframes protb { 0%, 100% { box-shadow: 0 0 0 0 rgba(234,88,12,.55); } 50% { box-shadow: 0 0 0 8px rgba(234,88,12,0); } } .prot-pulse-btn { animation: protb 1.6s ease-in-out infinite; }
        @keyframes protsol { to { transform: rotate(360deg); } } .prot-soleil { animation: protsol 24s linear infinite; transform-box: fill-box; transform-origin: center; }
        @keyframes protpl { from { transform: translateY(0); opacity: .9; } to { transform: translateY(70px); opacity: 0; } } .prot-pluie line { animation: protpl 1.1s linear infinite; }
        .prot-pluie line:nth-child(3n) { animation-delay: -.4s; } .prot-pluie line:nth-child(3n+1) { animation-delay: -.8s; }
        @media (prefers-reduced-motion: reduce) { .prot-pulse, .prot-pulse-btn, .prot-soleil, .prot-pluie line { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Protéger un support : rayonnements UV, eau et corrosion</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Reconnaître les défauts d’une protection insuffisante (UV, eau, corrosion, déshydratation) et choisir la bonne protection pour chaque support.</div>
      {!enExplore && <div className={`prot-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'diag' ? suiviD : suiviP}/></div>}</div> : null}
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
