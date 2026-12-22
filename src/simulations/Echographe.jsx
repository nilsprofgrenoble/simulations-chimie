import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, ORANGE_GUIDE, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import { NB, nbf } from "./sti1SignauxModele";
import { AnalyseurActif, BLEU, VERT, ORANGE } from "./SonScenes";
import { SceneTelemetre, SceneMannequin, SceneBilles, TMAX, SvgCarteAllerRetour, SvgCarteMilieux, SvgCarteInterface, SvgCarteAbsorption, SvgCarteCompromis } from "./EchoScenes";
import * as M from "./echoModele";

// ====================================================
// SIM 88 — « Échographe : écho, célérité et résolution » (TSTL SPCL, « Des ondes pour observer », « Ondes progressives », « Ondes acoustiques »).
//  Capacités (BO) : mesurer un retard et une célérité ; comparer la célérité dans différents milieux, étudier l'influence d'un paramètre ; coefficients énergétiques de
//  réflexion et de transmission ; coefficient d'absorption ; durée, distance et célérité pour décrire l'échographie ; résolution et longueur d'onde ; intérêt des ultrasons.
//  Parcours 1 : un télémètre à ultrasons sur un banc. Parcours 2 : une sonde d'échographie sur un mannequin d'entraînement. Refaite le 22 déc. 2026.
//  Notations (ordre d'apparition) : d (m ou cm), Δt (ms ou µs), v (m/s) ; R, T (sans unité) ; f (MHz), λ (mm), s (mm).
// ====================================================
const SIM_ID = 88, CLES = ['echographe-guide-v2', 'echographe-guide-v2-p2'];
declarerDefis(SIM_ID, [['distance', 'Quelle est la distance de l’obstacle ?'], ['celerite', 'Quelle est la célérité du son dans ce gaz ?'],
  ['profondeur', 'À quelle profondeur se trouve l’organe ?'], ['frequence', 'Quelle fréquence minimale sépare les deux détails ?']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const NOMS_PARC = ['1. Mesurer avec un écho', '2. L’échographe'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_V = <Formule><mi>v</mi><mo>=</mo><mfrac><mrow><mn>2</mn><mo>×</mo><mi>d</mi></mrow><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;
const F_D = <Formule><mi>d</mi><mo>=</mo><mfrac><mrow><mi>v</mi><mo>×</mo><mi>Δ</mi><mi>t</mi></mrow><mn>2</mn></mfrac></Formule>;
const F_LAM = <Formule><mi>λ</mi><mo>=</mo><mfrac><mi>v</mi><mi>f</mi></mfrac></Formule>;
const ORANGE_C = '#fdba74', BLEU_C = '#7dd3fc', ORG = M.MILIEUX.organe.v, FBAS = 4;
const retard = (d, T, gaz = 'air') => M.retardAllerRetour(d, M.celeriteGaz(T, M.GAZ[gaz])) * 1e3;   // ms
const fenetre = te => (te < 8.6 ? 10 : te < 18.4 ? 20 : 25);
const ecran = (te, d, o = {}) => { const tm = o.tm || fenetre(te); return { type: 'signal', n: 900, tmax: tm / 1000, pasT: tm / 10000, yMin: -1, yMax: 1, pas: 0.5, h: 130, nom: 'tension (V)', legende: [['émission', ORANGE_C], ['écho', BLEU_C]],
  courbes: [{ f: t => M.salve(t, te / 1000, M.amplitudeEcho(d)), couleur: BLEU_C, ep: 2.4 }, { f: t => (t < M.DUREE_SALVE ? M.salve(t, 0, 0.95) : NaN), couleur: ORANGE_C, ep: 2.4 }], ...o }; };
const TOL_REP = 0.11;

export function SimulationEchographe() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [sDis, nDis] = useCompteurDefi(), [sCel, nCel] = useCompteurDefi(), [sPro, nPro] = useCompteurDefi(), [sFre, nFre] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [parcBrut, setParc] = useEtatPersistant('echographe-parcours-v2', 1), parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, donnees: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const curseur = (nom, v, min, max, pas, agir, texte) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom} : {texte}<input type="range" aria-label={nom} min={min} max={max} step={pas} value={v} onChange={ev => agir(+ev.target.value)} style={{ width: '100%', minHeight: 36 }}/></label>;

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [rep, setRep] = useState([2, 11]), [dG, setDG] = useState(1.2), [TG, setTG] = useState(20), [rT, setRT] = useState(20), [fH, setFH] = useState(4), [fB, setFB] = useState(1), [gelG, setGelG] = useState(false);
  const tg = useHorloge(enGuide || enDefi, `guide${mode}${parc}-${guide.etape}`, 1.1);
  const te20 = retard(1.2, 20), tOrg = M.echos({ fMHz: 5 }).find(e => e.id === 'muscle/organe').t * 1e6;
  const repOk = Math.abs(rep[0]) <= TOL_REP && Math.abs(rep[1] - te20) <= TOL_REP, orgOk = Math.abs(rT - tOrg) <= 0.7;
  const mesure = (nom, v) => <div role="status" style={{ marginTop: 8, fontWeight: 700 }}>{nom} : <span style={{ color: BLEU }}>{v}{NB}ms</span></div>;
  const P1 = [
    { id: 'principe', titre: 'Un son qui revient',
      texte: <>Un <strong>capteur à ultrasons</strong>, comme celui d’une aide au stationnement, envoie une salve d’ultrasons très brève. Elle se réfléchit sur le panneau et revient : c’est l’<strong>écho</strong>. Le mouvement est très ralenti.</>,
      tache: { type: 'qcm', q: 'Que mesure directement le capteur ?', ordreFixe: true, bonne: 1,
        options: ['La distance du panneau, comme un mètre ruban', 'La durée entre l’émission et le retour', 'La célérité des ultrasons dans l’air de la salle'],
        expl: 'Le capteur chronomètre. La durée entre l’émission et l’écho est le retard, noté Δt. La distance se calcule ensuite.',
        indice: 'Il contient un émetteur, un récepteur et une horloge.' } },
    { id: 'trajet', titre: 'Le chemin parcouru',
      texte: <>Le panneau est à la distance d = 1,20{NB}m du capteur. Suivez la salve : orange à l’aller, bleue au retour.</>,
      tache: { type: 'qcm', q: 'Quelle distance a-t-elle parcourue quand elle revient ?', ordreFixe: true, bonne: 2,
        options: ['d, soit 1,20 m', 'la moitié de d, soit 0,60 m', '2 × d, soit 2,40 m'],
        expl: 'Un aller et un retour : 1,20 + 1,20 = 2,40 m.', indice: 'Comptez un aller et un retour.' } },
    { id: 'reperes', titre: 'Mesurer le retard',
      retenirTitre: 'Un aller et un retour', retenir: <><SvgCarteAllerRetour/><ul style={ULS}><li>Pendant le retard Δt, le signal parcourt 2 × d.</li></ul></>,
      texte: <>Un oscilloscope affiche la salve émise, puis l’écho, plus faible. Le retard Δt se mesure de <strong>début à début</strong>.{mesure('Durée entre les repères', nbf(Math.abs(rep[1] - rep[0]), 1))}</>,
      tache: { type: 'action', ok: repOk, label: 'Placer pour moi', faire: () => setRep([0, 7]), consigne: 'Placez le repère 1 au début de l’émission et le repère 2 au début de l’écho.' } },
    { id: 'celerite', titre: 'La célérité du son dans l’air',
      texte: <>Vous avez mesuré Δt = 7,0{NB}ms = 0,0070{NB}s, avec d = 1,20{NB}m. La <strong>célérité</strong> v est la distance parcourue divisée par la durée :{F_V}</>,
      tache: { type: 'num', q: 'Célérité v', unite: 'm/s', vrai: 343, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['v = frac(2 × 1,20|0,0070) ≈ 343 m/s.'],
        pieges: [[171, 'Vous avez compté seulement l’aller : le trajet est 2 × d.'], [0.343, 'Δt est restée en millisecondes : utilisez 0,0070 s.'], [0.0168, 'Il faut diviser la distance par la durée, pas les multiplier.']],
        expl: 'v ≈ 343 m/s : c’est bien l’ordre de grandeur de la célérité du son dans l’air, environ 340 m/s.', indice: 'Calculez 2 × 1,20, puis divisez par 0,0070.' } },
    { id: 'double', titre: 'Un retard deux fois plus grand',
      texte: <>La célérité ne change pas : 343{NB}m/s. Le retard était de 7,0{NB}ms pour 1,20{NB}m. Faites glisser le panneau pour obtenir un retard de <strong>14,0{NB}ms</strong>.{mesure('Retard mesuré Δt', nbf(retard(dG, 20), 1))}</>,
      tache: { type: 'action', ok: Math.abs(dG - 2.4) < 0.001, label: 'Placer pour moi', faire: () => setDG(2.4), consigne: 'Reculez le panneau jusqu’à ce que l’écho commence à 14,0 ms.' } },
    { id: 'froid', titre: 'Et s’il gèle ?',
      texte: <>Le panneau revient à 1,20{NB}m. À 20{NB}°C, l’écho arrivait à 7,0{NB}ms. Refroidissez l’air en surveillant l’écho.<div style={{ marginTop: 8 }}>{curseur('Température de l’air', TG, 0, 40, 1, setTG, `${TG}${NB}°C`)}</div></>,
      tache: { type: 'action', ok: TG === 0, label: 'Régler 0 °C', faire: () => setTG(0), consigne: 'Descendez jusqu’à 0 °C.' } },
    { id: 'retard0', titre: 'L’effet du froid',
      texte: <>À 0{NB}°C, l’écho arrive à 7,25{NB}ms au lieu de 7,0{NB}ms. Le panneau n’a pas bougé.</>,
      tache: { type: 'qcm', q: 'Que peut-on en déduire ?', ordreFixe: true, bonne: 0,
        options: ['Le son va moins vite dans l’air froid', 'Le son va plus vite dans l’air froid', 'La célérité est la même, mais le trajet du son s’est allongé'],
        expl: 'Même trajet, durée plus grande : la célérité a diminué. Elle vaut environ 331 m/s à 0 °C, contre 343 m/s à 20 °C.',
        indice: 'Le trajet est toujours de 2,40 m. Il dure plus longtemps.' } },
    { id: 'erreur', titre: 'Un capteur qui se trompe',
      texte: <>Le capteur, lui, ignore la température : il calcule toujours avec <strong>v = 340{NB}m/s</strong>.{F_D}À 0{NB}°C, il mesure Δt = 7,25{NB}ms = 0,00725{NB}s.</>,
      tache: { type: 'num', q: 'Distance d affichée par le capteur', unite: 'm', vrai: 1.2325, tol: 0.006, cs: 3, affiche: v => nbf(v, 2),
        calcul: () => ['d = frac(340 × 0,00725|2) ≈ 1,23 m.'],
        pieges: [[2.465, 'C’est l’aller-retour : divisez par 2.'], [1232.5, 'Δt est restée en millisecondes : utilisez 0,00725 s.'], [1.2, 'C’est la vraie distance, mais le capteur calcule avec 340 m/s.']],
        expl: 'Le capteur affiche 1,23 m au lieu de 1,20 m : 3 cm de trop. Certains capteurs mesurent aussi la température pour corriger cette erreur.', indice: 'Multipliez 340 par 0,00725, puis divisez par 2.' } },
    { id: 'helium', titre: 'Dans un autre gaz',
      texte: <>On enferme le tout dans un caisson rempli d’<strong>hélium</strong>, à 20{NB}°C. Le panneau est toujours à 1,20{NB}m. Dans l’air, l’écho arrivait à 7,0{NB}ms.</>,
      tache: { type: 'qcm', q: 'Comment est la célérité du son dans l’hélium ?', ordreFixe: true, bonne: 2,
        options: ['La même que dans l’air, car la température est la même', 'Environ trois fois plus petite', 'Environ trois fois plus grande'],
        expl: 'L’écho arrive vers 2,4 ms, presque trois fois plus tôt : le son va environ trois fois plus vite, à 1 000 m/s. La célérité dépend du milieu.',
        indice: 'Lisez le début de l’écho sur l’écran et comparez-le à 7,0 ms.' } },
    { id: 'milieux', titre: 'Et dans l’eau ?',
      texte: <>Le son va plus vite dans un liquide que dans l’air, et encore plus vite dans la plupart des solides. Dans l’acier, il atteint presque 6{NB}000{NB}m/s.</>,
      tache: { type: 'qcm', q: 'Quel ordre de grandeur convient pour l’eau ?', ordreFixe: true, bonne: 1,
        options: ['150 m/s', '1 500 m/s', '15 000 m/s'],
        expl: 'Environ 1 500 m/s, quatre à cinq fois plus que dans l’air. Le corps humain contient beaucoup d’eau : on y trouve des valeurs voisines, ce qui servira pour l’échographe.',
        indice: 'La valeur est entre celle de l’air (340 m/s) et celle de l’acier.' } },
    { id: 'bilan1', titre: 'Le bilan',
      retenirTitre: 'La célérité dépend du milieu', retenir: <><SvgCarteMilieux/><ul style={ULS}><li>Dans l’air, elle augmente avec la température.</li></ul></>,
      texte: <>Un retard Δt donne une célérité si l’on connaît la distance, ou une distance si l’on connaît la célérité :{F_V}{F_D}Le parcours 2 utilise la même idée pour voir à l’intérieur du corps.</>,
      tache: null },
  ];
  const P2 = [
    { id: 'interface', titre: 'Voir à l’intérieur',
      texte: <>Une <strong>sonde d’échographie</strong> est posée sur un mannequin d’entraînement, dessiné en coupe. Elle envoie une impulsion d’ultrasons vers le bas et reçoit les échos. L’écran montre quand ils arrivent, avec le temps vers le bas.</>,
      tache: { type: 'qcm', q: 'Où naissent les échos ?', ordreFixe: true, bonne: 0,
        options: ['Aux limites entre deux milieux', 'Partout, de façon continue', 'Seulement au fond du mannequin'],
        expl: 'Une limite entre deux milieux s’appelle une interface. Une partie de l’énergie y est réfléchie : c’est l’écho. Le reste est transmis et continue vers le bas.',
        indice: 'Suivez les traits pointillés jaunes, du mannequin vers l’écran.' } },
    { id: 'sansgel', titre: 'Sans gel',
      texte: <>On essuie le gel. Il reste une fine couche d’air entre la sonde et la peau. À l’interface air / peau, la part d’énergie réfléchie, appelée <strong>coefficient de réflexion R</strong>, vaut <strong>0,99</strong>.</>,
      tache: { type: 'num', q: 'Pourcentage de l’énergie transmise à la peau', unite: '%', vrai: 1, tol: 0.02, affiche: v => nbf(v, 0),
        calcul: () => ['Coefficient de transmission : T = 1 − R = 1 − 0,99 = 0,01, soit 1 %.'],
        pieges: [[99, 'C’est la part réfléchie. Cherchez ce qui reste.'], [0.01, 'C’est la bonne fraction : exprimez-la en pourcentage.']],
        expl: 'R + T = 1 : seulement 1 % de l’énergie entre dans le corps, et l’écho subit la même perte pour ressortir. L’organe disparaît de l’écran.', indice: 'Ce qui n’est pas réfléchi est transmis : R + T = 1.' } },
    { id: 'gel', titre: 'À quoi sert le gel ?',
      retenirTitre: 'Réflexion et transmission', retenir: <><SvgCarteInterface/><ul style={ULS}><li>R et T : parts de l’énergie réfléchie et transmise.</li></ul></>,
      texte: <>À l’interface gel / peau, le coefficient de réflexion n’est plus que R = 0,02. Remettez du gel et comparez l’écran.</>,
      tache: { type: 'action', ok: gelG, label: 'Mettre du gel', faire: () => setGelG(true), consigne: 'Appliquez le gel : 98 % de l’énergie entre alors dans la peau.' } },
    { id: 'pointer', titre: 'Trouver l’organe',
      texte: <>On cherche la profondeur de l’organe. Son bord supérieur est l’interface <strong>muscle / organe</strong>. Repérez l’écho qui lui correspond.</>,
      tache: { type: 'action', ok: orgOk, label: 'Placer pour moi', faire: () => setRT(Math.round(tOrg * 5) / 5), consigne: 'Faites glisser le repère orange jusqu’au sommet de cet écho.' } },
    { id: 'profondeur', titre: 'La profondeur de l’organe',
      texte: <>Vous avez trouvé Δt = 45,8{NB}µs = 45,8 × 10⁻⁶{NB}s. L’appareil calcule avec une célérité moyenne dans le corps, v = 1{NB}540{NB}m/s.{F_D}</>,
      tache: { type: 'num', q: 'Profondeur d de l’organe', unite: 'cm', vrai: 3.527, tol: 0.015, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['d = frac(1 540 × 45,8 × 10⁻⁶|2) = 0,0353 m, soit environ 3,5 cm.'],
        pieges: [[7.053, 'C’est l’aller-retour : divisez par 2.'], [0.03527, 'C’est la valeur en mètres : convertissez en centimètres.']],
        expl: 'd ≈ 3,5 cm. L’échographe fait ce calcul pour chaque écho : c’est ainsi qu’il construit une image.', indice: 'Le résultat du calcul est en mètres : multipliez-le par 100.' } },
    { id: 'absorption', titre: 'L’onde s’affaiblit',
      texte: <>En chemin, chaque milieu <strong>absorbe</strong> une partie de l’onde. À 5{NB}MHz, le muscle fait perdre <strong>5,5{NB}dB par centimètre</strong>. La couche de muscle mesure 2,0{NB}cm, et l’onde la traverse à l’aller puis au retour.</>,
      tache: { type: 'num', q: 'Perte de niveau due au muscle', unite: 'dB', vrai: 22, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Distance parcourue dans le muscle : 2 × 2,0 = 4,0 cm.', 'Perte : 5,5 × 4,0 = 22 dB.'],
        pieges: [[11, 'C’est la perte à l’aller seulement : ajoutez le retour.']],
        expl: '22 dB de moins. C’est pour cela que les échos profonds sont souvent plus faibles.', indice: 'Cherchez d’abord la distance parcourue dans le muscle.' } },
    { id: 'monter', titre: 'Changer de fréquence',
      texte: <>La sonde travaille à 4{NB}MHz. Augmentez sa fréquence en regardant les échos les plus profonds.<div style={{ marginTop: 8 }}>{curseur('Fréquence de la sonde', fH, 2, 10, 0.5, setFH, `${nbf(fH, 1)}${NB}MHz`)}</div></>,
      tache: { type: 'action', ok: fH === 10, label: 'Régler 10 MHz', faire: () => setFH(10), consigne: 'Montez jusqu’à 10 MHz.' } },
    { id: 'pourquoi', titre: 'Des échos perdus',
      retenirTitre: 'L’absorption', retenir: <><SvgCarteAbsorption/><ul style={ULS}><li>Elle augmente avec la distance parcourue et avec la fréquence.</li></ul></>,
      texte: <>À 10{NB}MHz, l’organe et le fond ne sont plus visibles. À 4{NB}MHz, on les voyait.</>,
      tache: { type: 'qcm', q: 'Pourquoi ont-ils disparu ?', ordreFixe: true, bonne: 2,
        options: ['À 10 MHz, les interfaces ne réfléchissent plus les ultrasons', 'À 10 MHz, les ultrasons sont trop lents', 'À 10 MHz, les ultrasons sont plus absorbés'],
        expl: 'L’absorption augmente avec la fréquence. Les échos profonds reviennent trop faibles pour être détectés : ils passent sous le seuil.',
        indice: 'Que devient l’énergie d’une onde pendant un long trajet ?' } },
    { id: 'lambda', titre: 'La longueur d’onde',
      texte: <>Pourquoi ne pas toujours choisir une basse fréquence ? À cause des détails. Il faut comparer leur taille à la <strong>longueur d’onde λ</strong> :{F_LAM}Dans l’organe, v = 1{NB}590{NB}m/s. La sonde est réglée sur f = 1,0{NB}MHz = 1,0 × 10⁶{NB}Hz.</>,
      tache: { type: 'num', q: 'Longueur d’onde λ', unite: 'mm', vrai: 1.59, tol: 0.02, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['λ = frac(1 590|1,0 × 10⁶) = 1,59 × 10⁻³ m, soit environ 1,6 mm.'],
        pieges: [[0.00159, 'C’est la valeur en mètres : convertissez en millimètres.'], [1590, 'Convertissez la fréquence en hertz : 1,0 × 10⁶ Hz.']],
        expl: 'λ ≈ 1,6 mm.', indice: 'Divisez 1 590 par 1,0 × 10⁶, puis passez des mètres aux millimètres.' } },
    { id: 'billes', titre: 'Deux billes, un seul pic',
      texte: <>L’organe contient deux petites billes, l’une sous l’autre, écartées de s = 0,8{NB}mm. À 1,0{NB}MHz, la longueur d’onde est de 1,6{NB}mm.</>,
      tache: { type: 'qcm', q: 'Pourquoi le signal ne montre-t-il qu’un pic ?', ordreFixe: true, bonne: 1,
        options: ['La première bille cache la seconde', 'La longueur d’onde est plus grande que l’écart', 'Les billes sont trop profondes pour réfléchir l’onde'],
        expl: 'Les deux échos sont trop longs : ils se recouvrent. La résolution, le plus petit écart visible, est de l’ordre de la longueur d’onde.',
        indice: 'Comparez les longueurs des deux traits blancs, s et λ.' } },
    { id: 'separer', titre: 'Séparer les billes',
      texte: <>Pour distinguer les billes, il faut une longueur d’onde plus petite que leur écart, s = 0,8{NB}mm. Augmentez la fréquence jusqu’à voir <strong>deux pics</strong>.<div style={{ marginTop: 8 }}>{curseur('Fréquence de la sonde', fB, 1, 6, 0.5, setFB, `${nbf(fB, 1)}${NB}MHz`)}</div></>,
      tache: { type: 'action', ok: fB >= 3, label: 'Régler 3 MHz', faire: () => setFB(3), consigne: 'Cherchez deux pics bien séparés, à 3 MHz ou plus.' } },
    { id: 'compromis', titre: 'Choisir la bonne sonde',
      texte: <>On veut voir le <strong>fond</strong> de l’organe, à 7{NB}cm, avec le plus de détails possible. Avec ce mannequin, son écho est perdu au-dessus de 5,6{NB}MHz.</>,
      tache: { type: 'qcm', q: 'Quelle fréquence choisir ?', ordreFixe: true, bonne: 2,
        options: ['1 MHz : l’onde est très peu absorbée', '15 MHz : c’est là que la longueur d’onde est la plus petite', '5 MHz : le fond est visible et λ est petite'],
        expl: 'À 5 MHz, le fond est encore détecté et λ ≈ 0,3 mm. À 1 MHz, on perd les détails ; à 15 MHz, on perd le fond. C’est un compromis.',
        indice: 'Écartez d’abord la fréquence qui fait perdre le fond.' } },
    { id: 'interet', titre: 'Pourquoi des ultrasons ?',
      retenirTitre: 'Profondeur ou détails', retenir: <><SvgCarteCompromis/><ul style={ULS}><li>La résolution est de l’ordre de la longueur d’onde λ.</li></ul></>,
      texte: <>Une radiographie utilise des rayons X, qui sont <strong>ionisants</strong> : ils peuvent abîmer les cellules. L’échographie utilise des ondes mécaniques, et montre l’image en direct.</>,
      tache: { type: 'qcm', q: 'Pour quel examen l’échographie est-elle la mieux adaptée ?', ordreFixe: true, bonne: 0,
        options: ['Suivre les mouvements d’un bébé avant la naissance', 'Voir l’intérieur des poumons, qui sont remplis d’air', 'Observer une cellule de quelques micromètres'],
        expl: 'Pas de rayonnement ionisant et une image en direct. Dans les poumons, l’air réfléchit presque tout, comme sans gel. Une cellule est bien plus petite que la longueur d’onde.',
        indice: 'Repensez à l’interface air / peau, puis à la longueur d’onde.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Ce que fait un échographe :
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14.5 }}><tbody>
          {[['Interface', 'une part R est réfléchie : c’est l’écho'], ['Gel', 'supprime l’air, qui réfléchirait tout'], ['Retard', 'donne la profondeur'], ['Haute fréquence', 'détails plus fins, mais on voit moins profond']].map(l => <tr key={l[0]}>{l.map((v, i) => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: i ? 400 : 700 }}>{v}</td>)}</tr>)}
        </tbody></table>
        En exploration, changez vous-même l’épaisseur des couches.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? P1 : P2, idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
  // Télémètre et oscilloscope, animés ensemble
  const banc = ({ d, T = 20, gaz = 'air', ecr = true, tm, reperes, setReperes, invite, o, rappel, h, seul }) => {
    const te = retard(d, T, gaz), cyc = te * 1.35 + 1.2, t = (tg * (gaz === 'he' ? 1 : 2.6)) % cyc, max = tm || fenetre(te);
    return pile((!etroit || seul !== 'ecran') && <div key="b"><SceneTelemetre d={d} T={T} gaz={gaz} t={t} te={te} etroit={etroit} {...o}/></div>,
      ecr && (!etroit || seul !== 'banc') && <div key="e"><AnalyseurActif etroit={etroit} plat={false} maxWidth={620} spot={Math.min(t / 1000, max / 1000)} reperes={reperes} setReperes={setReperes} invite={invite}
        panneaux={[ecran(te, d, { tm: max, h: h || (etroit ? 150 : 130), calque: rappel ? ({ X, y0, y1 }) => <g><path d={`M${X(rappel / 1000)},${y0} V${y1}`} stroke="#fca5a5" strokeWidth="2.4" strokeDasharray="7 4"/><text x={X(rappel / 1000) - 7} y={y1 - 8} textAnchor="end" fontSize="15" fontWeight="800" fill="#fca5a5" stroke="#0e2836" strokeWidth="5" paintOrder="stroke">air, 20 °C</text></g> : undefined })]}/></div>);
  };
  const sceneP1 = () => {
    if (idE === 'principe' || idE === 'trajet') return banc({ d: 1.2, ecr: false });
    if (idE === 'reperes') return banc({ seul: 'ecran', d: 1.2, reperes: rep, setReperes: setRep, tm: 20, invite: rep[0] === 2 && rep[1] === 11 ? 'reperes' : null });
    if (idE === 'double') return banc({ seul: 'banc', d: dG, tm: 20, o: { bouger: setDG, invite: dG === 1.2 } });
    if (idE === 'froid') return banc({ seul: 'ecran', d: 1.2, T: TG, tm: 10, rappel: te20 });
    if (idE === 'retard0' || idE === 'erreur') return banc({ seul: 'ecran', d: 1.2, T: 0, tm: 10, rappel: te20 });
    if (idE === 'helium') return banc({ seul: 'ecran', d: 1.2, gaz: 'he', tm: 10, rappel: te20 });
    return banc({ seul: idE === 'celerite' ? 'ecran' : 'banc', d: 1.2, tm: 10 });
  };
  const usT = (tg * 24) % (TMAX + 14);
  const mannequin = ({ gel = true, f = FBAS, ...o }) => <div key="m"><SceneMannequin t={usT} gel={gel} f={f} lst={M.echos({ gel, fMHz: f })} billes={false} etroit={etroit} {...o}/></div>;
  const sceneP2 = () => {
    if (idE === 'sansgel') return mannequin({ gel: false });
    if (idE === 'gel') return mannequin({ gel: gelG });
    if (idE === 'pointer') return mannequin({ repere: rT, poser: setRT, invite: rT === 20 });
    if (idE === 'profondeur') return mannequin({ repere: Math.round(tOrg * 5) / 5 });
    if (idE === 'absorption') return mannequin({ f: 5 });
    if (idE === 'monter') return mannequin({ f: fH });
    if (idE === 'pourquoi') return mannequin({ f: 10 });
    if (idE === 'lambda') return mannequin({ f: 1, billes: true });
    if (idE === 'billes') return <SceneBilles f={1} s={0.8} etroit={etroit}/>;
    if (idE === 'separer') return <SceneBilles f={fB} s={0.8} etroit={etroit}/>;
    if (idE === 'compromis') return mannequin({ f: 5, billes: true });
    return mannequin({ billes: idE === 'bilan' });
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('mannequin'), [cap, setCap] = useState({ d: 1.5, T: 20, gaz: 'air' }), [ec, setEc] = useState({ f: 4, s: 0.8, gel: true, graisse: 1.2, muscle: 2 }), [rX, setRX] = useState(60), [bouge, setBouge] = useState(false);
  const tx = useHorloge(enExplore, `explore-${vue}`, 1.1), teX = retard(cap.d, cap.T, cap.gaz), vX = M.celeriteGaz(cap.T, M.GAZ[cap.gaz]);
  const epX = { ...M.EP_DEFAUT, graisse: ec.graisse, muscle: ec.muscle }, lstX = M.echos({ ep: epX, gel: ec.gel, fMHz: ec.f, sDetail: ec.s }), lamX = M.longueurOnde(ORG, ec.f), detX = lstX.find(e => e.id === 'detail2').detecte;
  const setC = f => { setBouge(true); setCap(o => ({ ...o, ...f })); }, setE = f => { setBouge(true); setEc(o => ({ ...o, ...f })); };
  const exploTelemetre = () => { const cyc = teX * 1.35 + 1.2, t = (tx * (cap.gaz === 'he' ? 1 : 2.6)) % cyc; return (
    <div className="eg-ex">
      <div className="eg-col">
        <div><SceneTelemetre {...cap} t={t} te={teX} etroit={etroit} bouger={d => setC({ d })} invite={!bouge}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Faites glisser le panneau et suivez l’écho sur l’écran.</div>
        <div><AnalyseurActif etroit={etroit} marge={etroit ? 42 : 0} plat={false} maxWidth={620} spot={Math.min(t, 25) / 1000} panneaux={[ecran(teX, cap.d, { tm: 25, pasT: 0.005, finT: 0.001, h: 140 })]}/></div>
      </div>
      <div className="eg-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          <label style={{ ...lbl, fontWeight: 700 }}>Gaz traversé<select value={cap.gaz} onChange={ev => setC({ gaz: ev.target.value })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(M.GAZ).map(([k, g]) => <option key={k} value={k}>{g.nom}</option>)}</select></label>
          {curseur('Température', cap.T, -20, 40, 1, T => setC({ T }), `${String(cap.T).replace('-', '−')}${NB}°C`)}
          {curseur('Distance d', cap.d, 0.4, 3, 0.05, d => setC({ d }), `${nbf(cap.d, 2)}${NB}m`)}
        </div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Retard de l’écho Δt" valeur={`${nbf(teX, 2)}${NB}ms`} couleur={BLEU}/>
          <LigneMesure nom="Célérité v" valeur={`${nbf(vX, 0)}${NB}m/s`}/>
          <LigneMesure nom="Distance affichée (réglage 340 m/s)" valeur={`${nbf(M.distanceAffichee(teX / 1000), 2)}${NB}m`} couleur={ORANGE}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{cap.gaz !== 'air' ? 'Un capteur prévu pour l’air se trompe beaucoup dans un autre gaz.' : Math.abs(M.distanceAffichee(teX / 1000) - cap.d) < 0.015 ? 'Près de 15 °C, le capteur réglé sur 340 m/s est presque exact.' : cap.T < 15 ? 'Air froid : le son est plus lent, le capteur annonce une distance trop grande.' : 'Air chaud : le son est plus rapide, le capteur annonce une distance trop petite.'}</div>
        </div>
      </div>
    </div>); };
  const exploMannequin = () => (
    <div className="eg-ex">
      <div className="eg-col">
        <div><SceneMannequin t={(tx * 24) % (TMAX + 14)} ep={epX} gel={ec.gel} f={ec.f} s={ec.s} lst={lstX} etroit={etroit} repere={rX} poser={v => { setBouge(true); setRX(v); }} invite={!bouge} tirer={(c, v) => setE({ [c]: v })}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Tirez les limites des couches, ou le repère sur l’écran.</div>
        <div><SceneBilles f={ec.f} s={ec.s} etroit={etroit} detecte={detX}/></div>
      </div>
      <div className="eg-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          {curseur('Fréquence de la sonde', ec.f, 1, 15, 0.5, f => setE({ f }), `${nbf(ec.f, 1)}${NB}MHz`)}
          {curseur('Écart s entre les billes', ec.s, 0.2, 2, 0.1, s => setE({ s }), `${nbf(ec.s, 1)}${NB}mm`)}
          <button type="button" aria-pressed={ec.gel} onClick={() => setE({ gel: !ec.gel })} style={{ ...stylePetitBouton(ec.gel, '#0e7490'), minHeight: 44, fontSize: 14.5 }}>{ec.gel ? 'Essuyer le gel' : 'Mettre du gel'}</button>
        </div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Repère : retard Δt" valeur={`${nbf(rX, 1)}${NB}µs`} couleur={ORANGE}/>
          <LigneMesure nom="Profondeur calculée (1 540 m/s)" valeur={`${nbf(M.profondeurApparente(rX * 1e-6), 2)}${NB}cm`} couleur={ORANGE}/>
          <LigneMesure nom="Longueur d’onde λ dans l’organe" valeur={`${nbf(lamX, 2)}${NB}mm`}/>
          <LigneMesure nom="Fond de l’organe" valeur={lstX.find(e => e.id === 'fond').detecte ? 'visible' : 'perdu'}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{!ec.gel ? 'Sans gel, l’air réfléchit 99 % de l’énergie : on ne voit presque rien.' : !detX ? 'Fréquence trop élevée : les échos profonds sont absorbés en route.' : M.separables(ec.s, lamX) ? 'λ est plus petite que l’écart s : on distingue les deux billes.' : 'λ est plus grande que l’écart s : les deux billes se confondent.'}</div>
        </div>
        {bloc('donnees', 'Données des milieux', <div style={{ fontSize: 14, color: KIT.txt }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr>{['Milieu', 'v (m/s)', 'Perte (dB/cm)'].map((h, i) => <th key={h} style={{ textAlign: i ? 'right' : 'left', padding: '3px 4px' }}>{h}</th>)}</tr></thead>
            <tbody>{Object.entries(M.MILIEUX).filter(([k]) => k !== 'gel').map(([k, m]) => <tr key={k} style={{ borderTop: `1px solid ${KIT.bord}` }}><td style={{ padding: '3px 4px' }}>{m.nom}</td><td style={{ padding: '3px 4px', textAlign: 'right' }}>{nbf(m.v, 0)}</td><td style={{ padding: '3px 4px', textAlign: 'right' }}>{nbf(M.alpha(k, ec.f), 1)}</td></tr>)}</tbody></table>
          <div style={{ margin: '6px 0 10px' }}>Pertes pour la fréquence choisie, {nbf(ec.f, 1)}{NB}MHz.</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr>{['Interface', 'R', 'T'].map((h, i) => <th key={h} style={{ textAlign: i ? 'right' : 'left', padding: '3px 4px' }}>{h}</th>)}</tr></thead>
            <tbody>{Object.entries(M.R_INTERFACE).filter(([k]) => k !== 'détail').map(([k, R]) => <tr key={k} style={{ borderTop: `1px solid ${KIT.bord}` }}><td style={{ padding: '3px 4px' }}>{k.replace('/', ' / ')}</td><td style={{ padding: '3px 4px', textAlign: 'right' }}>{nbf(R, 2)}</td><td style={{ padding: '3px 4px', textAlign: 'right' }}>{nbf(1 - R, 2)}</td></tr>)}</tbody></table>
        </div>)}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('distance'), [defi, setDefi] = useState(null), [repD, setRepD] = useState([2, 12]), [rD, setRD] = useState(20), [fD, setFD] = useState(2), [regle, setRegle] = useState([-1.5, 1.5]);
  const nouveauDefi = g => { setDefi({ g, d: M.nouveauDefiEcho(g), rep: '', verifie: false }); setRepD([2, 12]); setRD(20); setFD(2); setRegle([-1.5, 1.5]); };
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const g = defi && defi.g, d = defi && defi.d, vraiD = defi ? M.reponseDefiEcho(g, d) : null;
  const INFO = { distance: ['Distance', 'm', 2, 0.05], celerite: ['Célérité', 'm/s', 0, 0.06], profondeur: ['Profondeur', 'cm', 1, 0.04], frequence: ['Fréquence', 'MHz', 1, 0.12] }, [, uniteD, decD, tolD] = INFO[g || 'distance'];
  const piegesD = () => (g === 'distance' ? [[2 * vraiD, 'C’est l’aller-retour : divisez par 2.'], [1000 * vraiD, 'Δt est restée en millisecondes : convertissez-la en secondes.'], [2000 * vraiD, 'Convertissez Δt en secondes, puis divisez par 2.']]
    : g === 'celerite' ? [[vraiD / 2, 'Vous avez compté seulement l’aller : le trajet est 2 × d.'], [vraiD / 1000, 'Δt est restée en millisecondes : convertissez-la en secondes.']]
    : g === 'profondeur' ? [[2 * vraiD, 'C’est l’aller-retour : divisez par 2.'], [vraiD / 100, 'C’est la valeur en mètres : convertissez en centimètres.']]
    : [[vraiD * 1e6, 'C’est la valeur en hertz : divisez par un million.'], [vraiD / 1000, 'Vérifiez les unités : s doit être en mètres et v en mètres par seconde.']]);
  const verifier = () => {
    const ok = accepte(lireNombre(defi.rep), defi.rep, vraiD, tolD);
    setDefi(o => ({ ...o, verifie: true, ok, msg: ok ? `✓ Juste : ${nbf(vraiD, decD)} ${uniteD}.` : diagnostiquer(defi.rep, vraiD, { pieges: piegesD(), tol: tolD }) }));
    ({ distance: nDis, celerite: nCel, profondeur: nPro, frequence: nFre })[g](ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(INFO).map(([k, l]) => <button key={k} type="button" onClick={() => choisirDefi(k)} aria-pressed={typeDefi === k} style={stylePetitBouton(typeDefi === k, BLEU)}>{l[0]}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {INFO[g][0].toLowerCase()}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {g === 'distance' && <>À quelle distance se trouve le panneau ? L’air est à {String(d.T).replace('-', '−')}{NB}°C : la célérité du son y est <strong>v = {d.v}{NB}m/s</strong>. Mesurez le retard avec les deux repères.</>}
      {g === 'celerite' && <>Le caisson contient un gaz inconnu. Le panneau est à <strong>d = {nbf(d.d, 1)}{NB}m</strong> du capteur. Quelle est la célérité du son dans ce gaz ?</>}
      {g === 'profondeur' && <>Ce mannequin a d’autres épaisseurs de graisse et de muscle. À quelle <strong>profondeur</strong> commence l’organe ? L’appareil calcule avec v = 1{NB}540{NB}m/s.</>}
      {g === 'frequence' && <>Mesurez l’écart s entre les deux billes, avec une fréquence assez haute pour voir deux pics. Calculez ensuite la <strong>fréquence minimale</strong> qui les sépare, celle pour laquelle λ = s. Dans l’organe, v = 1{NB}590{NB}m/s.<div style={{ marginTop: 6 }}>{curseur('Fréquence de la sonde', fD, 1, 7, 1, setFD, `${fD}${NB}MHz`)}</div></>}
      {(g === 'distance' || g === 'celerite') && <div style={{ fontWeight: 700, marginTop: 4 }}>Durée entre les repères : {nbf(Math.abs(repD[1] - repD[0]), 1)}{NB}ms</div>}
      {g === 'frequence' && <div style={{ fontWeight: 700 }}>Écart entre les repères : {nbf(Math.abs(regle[1] - regle[0]), 2)}{NB}mm</div>}
    </div>
    <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="text" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}{uniteD}</label>
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{g === 'distance' ? <>Repère 1 au début de l’émission, repère 2 au début de l’écho. Convertissez Δt en secondes, puis d = <Frac haut="v × Δt" bas="2"/>.</>
      : g === 'celerite' ? <>Mesurez Δt de début à début et convertissez-le en secondes. Puis v = <Frac haut="2 × d" bas="Δt"/>.</>
      : g === 'profondeur' ? <>Placez le repère sur l’écho de l’interface muscle / organe. Puis d = <Frac haut="v × Δt" bas="2"/>, avec Δt en secondes. Le résultat est en mètres.</>
      : <>Placez un repère sur chaque pic pour lire s, et convertissez s en mètres. Comme λ = s, f = <Frac haut="v" bas="s"/>, en hertz.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(g)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {g === 'distance' && <div>L’écho commence à Δt = {nbf(retard(d.d, d.T), 1)}{NB}ms = {nbf(retard(d.d, d.T) / 1000, 4)}{NB}s. d = <Frac haut={`${d.v} × ${nbf(retard(d.d, d.T) / 1000, 4)}`} bas="2"/> ≈ <strong>{nbf(vraiD, 2)}{NB}m</strong>.</div>}
      {g === 'celerite' && <div>L’écho commence à Δt = {nbf(retard(d.d, d.T, d.gaz), 1)}{NB}ms = {nbf(retard(d.d, d.T, d.gaz) / 1000, 4)}{NB}s. v = <Frac haut={`2 × ${nbf(d.d, 1)}`} bas={nbf(retard(d.d, d.T, d.gaz) / 1000, 4)}/> ≈ <strong>{nbf(vraiD, 0)}{NB}m/s</strong>. Le gaz est {{ air: 'de l’air', he: 'de l’hélium', co2: 'du dioxyde de carbone' }[d.gaz]}.</div>}
      {g === 'profondeur' && <div>L’écho de l’interface muscle / organe arrive à Δt ≈ {nbf(vraiD * 2 / 0.154, 1)}{NB}µs. d = <Frac haut={`1 540 × ${nbf(vraiD * 2 / 0.154, 1)} × 10⁻⁶`} bas="2"/> ≈ {nbf(vraiD / 100, 4)}{NB}m, soit <strong>{nbf(vraiD, 1)}{NB}cm</strong>.</div>}
      {g === 'frequence' && <div>L’écart est s = {nbf(d.s, 1)}{NB}mm = {nbf(d.s / 1000, 4)}{NB}m. f = <Frac haut="1 590" bas={nbf(d.s / 1000, 4)}/> ≈ <strong>{nbf(vraiD, 1)} × 10⁶{NB}Hz</strong>, soit {nbf(vraiD, 1)}{NB}MHz.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (g === 'distance' || g === 'celerite') {
      const gaz = d.gaz || 'air', te = retard(d.d, d.T, gaz), t = (tg * 2.6) % (te * 1.35 + 1.2), max = g === 'celerite' ? 25 : 20;
      return pile(!etroit && <div key="b"><SceneTelemetre d={g === 'distance' ? 1.8 : d.d} T={d.T} t={t} te={te} cacher={g === 'distance'}/></div>,
        <div key="e"><AnalyseurActif etroit={etroit} plat={false} maxWidth={620} reperes={repD} setReperes={setRepD} invite={repD[0] === 2 && repD[1] === 12 ? 'reperes' : null} panneaux={[ecran(te, 1.6, { tm: max, pasT: max === 25 ? 0.005 : 0.002, finT: 0.001, h: 150 })]}/></div>); }
    if (g === 'profondeur') { const ep = { ...M.EP_DEFAUT, graisse: d.graisse, muscle: d.muscle }; return <SceneMannequin t={usT} ep={ep} f={3} lst={M.echos({ ep, fMHz: 3 })} billes={false} cacher etroit={etroit} repere={rD} poser={setRD} invite={rD === 20}/>; }
    return <SceneBilles f={fD} s={d.s} cacher etroit={etroit} detecte={M.echos({ fMHz: fD, sDetail: d.s }).find(e => e.id === 'detail2').detecte} regle={regle} setRegle={setRegle}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Capteur</strong> : ultrasons de 40{NB}kHz, célérité uniforme, panneau bien en face. La salve est dessinée avec beaucoup moins d’oscillations qu’en réalité, et les tensions sont des exemples.</li>
      <li><strong>Gaz</strong> : supposés parfaits et secs. La célérité est calculée à partir de la température et de la nature du gaz.</li>
      <li><strong>Mannequin</strong> : couches planes. Les célérités et les absorptions sont des ordres de grandeur arrondis ; les coefficients de réflexion sont choisis pour que les échos restent bien visibles. Dans un vrai corps, beaucoup sont plus petits.</li>
      <li><strong>Niveau d’un écho</strong> : 0{NB}dB correspond à l’onde émise. Le récepteur ne détecte rien au-dessous de −80{NB}dB. Un vrai appareil amplifie davantage les échos profonds.</li>
      <li><strong>Résolution</strong> : ici, deux billes sont séparées si leur écart est au moins égal à λ. Dans un vrai appareil, la durée de l’impulsion et la largeur du faisceau comptent aussi.</li>
      <li><strong>Mouvements</strong> très ralentis.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button type="button" onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : l’échographe</button>}
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .eg-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .eg-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .eg-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .eg-ex { grid-template-columns: minmax(0, 1.3fr) minmax(300px, 1fr); } }
        .eg-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .eg-ex > *, .eg-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Échographe : écho, célérité et résolution</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      {!enExplore && <div className="eg-l1">
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={l} type="button" onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours key={parc} rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${g}`} etat={{ distance: sDis, celerite: sCel, profondeur: sPro, frequence: sFre }[g]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && <div>{sceneDefi()}</div>}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['mannequin', 'L’échographe'], ['telemetre', 'Le capteur de distance']]}/></div>
        {vue === 'telemetre' ? exploTelemetre() : exploMannequin()}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{vue === 'telemetre' ? <>
            <li>À quelle température le capteur réglé sur 340{NB}m/s affiche-t-il la bonne distance ?</li>
            <li>Dans quel gaz l’écho arrive-t-il le plus tard ?</li>
            <li>Doublez la distance : que devient le retard ?</li></> : <>
            <li>Épaississez la graisse : quels échos se déplacent, et dans quel sens ?</li>
            <li>À partir de quelle fréquence perd-on le fond de l’organe ? Et avec plus de muscle ?</li>
            <li>Placez les billes à 0,4{NB}mm l’une de l’autre. Quelle fréquence les sépare ?</li>
            <li>Essuyez le gel : quels échos restent visibles à 2{NB}MHz ?</li></>}
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{vue === 'telemetre' ? <>{F_V}<ul style={ULS}><li>Le signal fait un aller-retour : il parcourt 2 × d.</li><li>La célérité dépend du milieu et de la température.</li></ul></> : <>{F_D}{F_LAM}<ul style={ULS}><li>À une interface, R + T = 1.</li><li>Haute fréquence : détails plus fins, mais on voit moins profond.</li></ul></>}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
