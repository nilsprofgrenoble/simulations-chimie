import { useState, useRef, useMemo } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, Seg } from "./exploAnim";
import * as M from "./vcovModele";
import { FilmVernis, LegendeClasses, GrapheSechage, SvgGouttes, SvgThermobalance, SvgEchelleE, SvgBlanchiment, SvgQueue, SvgTriCOV, SvgComposition, SvgFormuleE, SvgSechageCarte } from "./VcovScenes";
const { imageA } = M;

// ====================================================
// SIM 444 — « Solvants : volatilité, séchage et COV » (BTS Métiers de la chimie, Formulation, chapitre « Solubilité et solvants »).
//  Référentiel, « Comment solubiliser des matières premières ? » (texte exact) :
//   notions « Volatilité des solvants : taux d’évaporation » ; « Solvants lourds, légers et moyens » ; « Taux de COV (composés organiques volatils) » ;
//   capacités « Expliquer le choix des solvants en tenant compte de leur volatilité. » ; « Expliquer l’évolution des propriétés du produit formulé lors du séchage. » ;
//   « Évaluer un taux de COV à partir de la constitution du produit formulé. »
//  Complète la simulation 14 « Peinture à l'eau » (COV d'une peinture en phase aqueuse, en g/L) et la 4 (Hansen) : ici, produit en phase solvant.
//  Notations : E (taux d'évaporation, sans unité), t₉₀ (durée pour évaporer 90 % de la masse), T_éb (température d'ébullition), ρ (masse volumique), m, V.
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 444, CLE = 'vcov-guide-v1', DUREE = 16;
declarerDefis(SIM_ID, [['evap', 'Taux d’évaporation et famille d’un solvant'], ['cov', 'Taux de COV d’un produit formulé']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const VERNIS = { resine: 30, solvants: [['acetEt', 30], ['acetBu', 25], ['pma', 15]] };
const VERNIS_BUTANOL = { resine: 30, solvants: [['acetEt', 30], ['acetBu', 25], ['butanol', 15]] };
// vernis de la partie COV (100 g) : résine sans température d'ébullition (solide), plastifiant lourd
const COMPO = [
  { nom: 'Résine nitrocellulosique', m: 30, organique: true, Teb: null },
  { nom: 'Acétate d’éthyle', m: 30, organique: true, Teb: 77 },
  { nom: 'Acétate de butyle', m: 25, organique: true, Teb: 126 },
  { nom: 'Acétate de méthoxypropyle', m: 13, organique: true, Teb: 146 },
  { nom: 'Plastifiant', m: 2, organique: true, Teb: 330 },
];
const RHO_VERNIS = 0.95;
const TAUX = M.tauxCOV(COMPO), TENEUR = M.teneurCOV(COMPO, RHO_VERNIS);

// Film de vernis animé (parcours) : lecture automatique, graphique facultatif
function DemoFilm({ formule, etroit, graphe = 'masses' }) {
  const L = useLecture(DUREE, true);
  const sim = useMemo(() => M.secher(formule), [formule]);
  const t = L.t / DUREE * sim.tFin, im = imageA(sim, t);
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {!(etroit && graphe) && <div><FilmVernis sim={sim} t={t} ta={L.t} etroit={etroit}/><LegendeClasses/></div>}
      {graphe && <GrapheSechage sim={sim} t={t} mode={graphe} etroit={etroit}/>}
      <div style={{ fontSize: 14, textAlign: 'center', color: KIT.txt }}>Au bout de <strong>{Math.round(t)}{NB}min</strong> : {M.etatFilm(im.s)}{im.trouble ? <strong style={{ color: '#dc2626' }}> ; film trouble</strong> : ''}.</div>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
        {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={stylePetitBouton(false)}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={L.demarrer} style={stylePetitBouton(true, BLEU)}>{L.fin ? '↻ Rejouer' : '▶ Lancer le séchage'}</button>}
      </div>
    </div>);
}
function DemoGouttes({ etroit }) {
  const L = useLecture(8, true);
  return (<div style={{ display: 'grid', gap: 6 }}><SvgGouttes p={L.t / 8} etroit={etroit}/>
    <div style={{ display: 'flex', justifyContent: 'center' }}>{L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={stylePetitBouton(false)}><Pic n="pause"/>Pause</button>
      : <button type="button" onClick={L.demarrer} style={stylePetitBouton(true, BLEU)}>{L.fin ? '↻ Rejouer' : '▶ Lancer'}</button>}</div></div>);
}

export function SimulationVolatiliteCOV() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviE, noterE] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'volatil', titre: 'S’évaporer sans bouillir',
      texte: <>Un solvant est <strong>volatil</strong> s’il passe facilement à l’état de vapeur. On dépose à 20{NB}°C deux gouttes de même volume : de l’acétone (température d’ébullition 56{NB}°C) et du 2-butoxyéthanol (171{NB}°C).</>,
      tache: { type: 'qcm', q: 'Pourquoi la goutte d’acétone disparaît-elle alors qu’on est loin de 56 °C ?', ordreFixe: true, bonne: 1,
        options: ['L’acétone bout déjà à 20 °C sur le verre', 'Il s’évapore à toute température, par sa surface', 'Le verre de montre chauffe la goutte jusqu’à 56 °C', 'L’acétone réagit avec le dioxygène de l’air'],
        expl: 'L’évaporation a lieu à toute température, à la surface du liquide ; l’ébullition, elle, se produit dans tout le liquide, à une température fixe pour une pression donnée. L’acétone s’évapore beaucoup plus vite que le 2-butoxyéthanol : elle est plus volatile.',
        indice: 'Le linge sèche-t-il seulement quand il atteint 100 °C ? Évaporation et ébullition ne sont pas la même chose.' } },
    { id: 'taux', titre: 'Mesurer la volatilité : le taux d’évaporation',
      texte: <>Pour comparer les solvants, on suit sur une <strong>thermobalance</strong> la masse d’un échantillon dans des conditions fixées (température, débit d’air). On note <strong>t<sub>90</sub></strong>, la durée pour que 90{NB}% de la masse s’évapore. Le <strong>taux d’évaporation E</strong> (sans unité) compare cette durée à celle de l’acétate de butyle, le solvant de référence :
        <Formule><mi>E</mi><mo>=</mo><mfrac><mrow><msub><mi>t</mi><mn>90</mn></msub><mo>(</mo><mtext>acétate de butyle</mtext><mo>)</mo></mrow><mrow><msub><mi>t</mi><mn>90</mn></msub><mo>(</mo><mtext>solvant</mtext><mo>)</mo></mrow></mfrac></Formule>
        Mesures : t<sub>90</sub>(acétate de butyle) = 480{NB}s ; t<sub>90</sub>(toluène) = 240{NB}s.</>,
      tache: { type: 'num', q: 'Que vaut le taux d’évaporation E du toluène ?', unite: '', vrai: M.tauxEvap(480, 240), tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 'E(toluène)',
        calcul: ['Les deux durées sont dans la même unité (s).', 'E = frac(t₉₀(acétate de butyle)|t₉₀(toluène)) = frac(480|240) = 2,0 (sans unité).'],
        pieges: [[0.5, 'Le rapport est inversé : la durée de l’acétate de butyle est au numérateur. Un solvant qui s’évapore plus vite a un E plus grand.', 0.02], [240, 'E est un rapport de deux durées, sans unité.', 0.02]],
        expl: 'E = frac(480|240) = 2,0 : le toluène s’évapore deux fois plus vite que l’acétate de butyle (E = 1 par définition).', indice: 'Divisez la durée de la référence par celle du toluène.' } },
    { id: 'classes', titre: 'Légers, moyens, lourds',
      retenirTitre: 'Le taux d’évaporation', retenir: <><SvgFormuleE/><SvgThermobalance carte solv={[{ nom: 'référence', t90: 480, c: '#0369a1' }, { nom: 'plus volatil', t90: 240, c: '#ea580c' }]}/><ul style={ULS}><li>t<sub>90</sub> : durée pour évaporer 90{NB}% de la masse, dans des conditions fixées.</li><li>E &gt; 1 : plus volatil que l’acétate de butyle ; E &lt; 1 : moins volatil.</li></ul></>,
      texte: <>Selon leur taux d’évaporation, on classe les solvants en trois familles : <strong>légers</strong> si E &gt; 3, <strong>moyens</strong> si E est compris entre 0,8 et 3, <strong>lourds</strong> si E &lt; 0,8. L’échelle ci-contre place quelques solvants courants.</>,
      tache: { type: 'qcm', q: 'Le xylène bout à 139 °C et son taux d’évaporation vaut E = 0,7. Dans quelle famille le ranger ?', ordreFixe: true, bonne: 2,
        options: ['Moyen, car E est proche de 1', 'Léger, car il bout au-dessus de 100 °C', 'Lourd, car E est inférieur à 0,8', 'Aucune : il faut connaître sa masse volumique'],
        expl: 'E = 0,7 < 0,8 : le xylène est un solvant lourd, il s’évapore plus lentement que l’acétate de butyle. Le classement se fait sur E, pas sur la température d’ébullition ni sur la masse volumique.',
        indice: 'Comparez E = 0,7 aux deux limites 0,8 et 3.' } },
    { id: 'teb', titre: 'La température d’ébullition ne suffit pas',
      texte: <>On compare deux solvants courants : l’<strong>éthanol</strong> bout à 78{NB}°C et son taux d’évaporation vaut 1,7 ; le <strong>toluène</strong> bout à 111{NB}°C et son taux d’évaporation vaut 2,0.</>,
      tache: { type: 'qcm', q: 'Lequel des deux s’évapore le plus vite à 20 °C ?', ordreFixe: true, bonne: 0,
        options: ['Le toluène, dont le taux E est plus grand', 'L’éthanol, car il bout à plus basse température', 'Les deux au même rythme', 'On ne peut pas comparer deux familles chimiques'],
        expl: 'Le taux d’évaporation est mesuré dans les conditions d’usage : il fait foi. Les liaisons hydrogène entre molécules d’éthanol le retiennent davantage dans le liquide à 20 °C. La température d’ébullition donne une tendance, pas un classement sûr.',
        indice: 'Quelle grandeur mesure directement la vitesse d’évaporation à température ambiante ?' } },
    { id: 'melange', titre: 'Un vernis à trois solvants',
      retenirTitre: 'Légers, moyens, lourds', retenir: <><SvgEchelleE carte/><ul style={ULS}><li>Légers : E &gt; 3 ; moyens : 0,8 à 3 ; lourds : E &lt; 0,8.</li><li>On classe sur E mesuré, pas sur la température d’ébullition.</li></ul></>,
      texte: <>Un vernis pour bois contient 30{NB}g de résine (nitrocellulose) et 70{NB}g de solvants qui la dissolvent : 30{NB}g d’acétate d’éthyle (léger), 25{NB}g d’acétate de butyle (moyen) et 15{NB}g d’acétate de méthoxypropyle (lourd). On l’applique en couche mince et on suit la masse de chaque solvant restant dans le film.</>,
      tache: { type: 'qcm', q: 'Que montre le graphique sur le départ des trois solvants ?', ordreFixe: true, bonne: 3,
        options: ['Ils partent tous ensemble', 'Le lourd part d’abord, car il est le moins abondant', 'Le moyen part le premier, puis le léger et le lourd', 'Le léger part d’abord et le lourd reste le dernier'],
        expl: 'Chaque solvant s’évapore d’autant plus vite que son taux E est grand : l’acétate d’éthyle disparaît en premier, l’acétate de méthoxypropyle reste le dernier. La composition du solvant restant change donc pendant tout le séchage.',
        indice: 'Repérez quelle courbe tombe à zéro en premier, et laquelle reste au-dessus le plus longtemps.' } },
    { id: 'proprietes', titre: 'Ce que devient le film',
      texte: <>Le graphique montre maintenant l’<strong>épaisseur</strong> du film, en pourcentage de son épaisseur juste après l’application, et les étapes du séchage : le film reste humide, s’épaissit (sa viscosité augmente), devient sec au toucher puis sec à cœur.</>,
      tache: { type: 'qcm', q: 'Comment évoluent l’épaisseur et la viscosité du film pendant le séchage ?', ordreFixe: true, bonne: 1,
        options: ['L’épaisseur reste fixe ; seule la couleur change', 'Il s’amincit et devient de plus en plus visqueux', 'Il s’épaissit en gonflant, et devient plus fluide', 'Il garde sa viscosité jusqu’au dernier instant'],
        expl: 'Les solvants qui partent emportent leur volume : le film sec ne garde à peu près que le volume de la résine, ici environ le quart de l’épaisseur humide. La part de résine augmente, donc la viscosité aussi : le film cesse de couler, puis durcit.',
        indice: 'Que reste-t-il dans le film quand tous les solvants sont partis ?' } },
    { id: 'roles', titre: 'Pourquoi trois solvants ?',
      texte: <>Le formulateur aurait pu n’utiliser qu’un seul solvant. Il en associe un léger, un moyen et un lourd, ce qui est très courant pour les vernis, peintures et encres en phase solvant.</>,
      tache: { type: 'qcm', q: 'Quel rôle jouent le solvant léger et le solvant lourd ?', ordreFixe: true, bonne: 2,
        options: ['Le léger dissout la résine, le lourd n’a aucun rôle', 'Le léger rend le film brillant et le lourd lui donne sa couleur', 'Le léger épaissit vite ; le lourd garde le film fluide', 'Les deux servent seulement à baisser le prix'],
        expl: 'Le solvant léger part vite : la viscosité monte tôt et le vernis ne coule pas sur une surface verticale. Le solvant lourd reste longtemps : le film garde assez de fluidité pour se tendre (les traces s’effacent), sans défaut de séchage trop rapide. Le moyen assure la transition.',
        indice: 'Repensez à l’ordre de départ des solvants : que se passerait-il sans le léger ? Sans le lourd ?' } },
    { id: 'queue', titre: 'Le dernier solvant doit dissoudre la résine',
      retenirTitre: 'Pendant le séchage', retenir: <><SvgSechageCarte/><ul style={ULS}><li>Les légers partent d’abord, les lourds restent les derniers.</li><li>Le film s’amincit et sa viscosité augmente.</li></ul></>,
      texte: <>On remplace l’acétate de méthoxypropyle (lourd, qui dissout la nitrocellulose) par la même masse de <strong>butan-1-ol</strong>, lui aussi solvant lourd (E = 0,4), mais qui <strong>ne dissout pas seul</strong> la nitrocellulose.</>,
      tache: { type: 'qcm', q: 'Pourquoi le film devient-il trouble en fin de séchage ?', ordreFixe: true, bonne: 0,
        options: ['À la fin, il reste surtout du butanol : la résine précipite', 'Le butanol s’évapore trop vite et refroidit le film', 'Le butanol réagit avec la résine et la colore', 'Le film est devenu bien trop épais pour laisser passer la lumière'],
        expl: 'Le solvant qui reste le dernier, le « solvant de queue », doit dissoudre la résine jusqu’au bout. Ici, les bons solvants partent avant le butanol : la résine n’est plus dissoute avant d’être sèche, elle précipite et le film blanchit. On choisit donc un solvant lourd qui dissout la résine.',
        indice: 'Regardez quel solvant reste quand les acétates sont partis : dissout-il la résine ?' } },
    { id: 'blanchiment', titre: 'Un séchage trop rapide',
      texte: <>À l’inverse, un vernis dont le solvant est presque uniquement de l’acétone (très léger), appliqué un jour d’air humide, devient blanc en séchant.</>,
      tache: { type: 'qcm', q: 'Comment expliquer ce blanchiment ?', ordreFixe: true, bonne: 3,
        options: ['L’acétone dissout la vapeur d’eau de l’air et colore le film en blanc', 'L’acétone reste dans le film et le rend opaque', 'L’air humide empêche l’acétone de s’évaporer', 'Le film refroidit vite ; l’eau de l’air s’y condense'],
        expl: 'Pour s’évaporer, un liquide prend de la chaleur à son entourage. Un solvant très léger s’évapore si vite que le film se refroidit nettement : la vapeur d’eau de l’air se condense en fines gouttelettes, qui blanchissent le film. On ajoute un solvant plus lourd (« retardateur ») pour ralentir le séchage.',
        indice: 'Que ressentez-vous sur la peau quand de l’alcool s’y évapore ?' } },
    { id: 'cov', titre: 'Qu’est-ce qui compte dans les COV ?',
      retenirTitre: 'Le solvant de queue', retenir: <><SvgQueue carte/><ul style={ULS}><li>Le dernier solvant à partir doit dissoudre la résine.</li><li>Trop léger : séchage trop rapide (blanchiment, film mal tendu).</li></ul></>,
      texte: <>Les solvants qui s’évaporent polluent l’air : on limite leur part dans les produits. Un <strong>COV</strong> (composé organique volatil) est, d’après les directives européennes sur les peintures et vernis, un composé organique dont la température d’ébullition est inférieure ou égale à 250{NB}°C sous la pression normale (1,013{NB}bar). Voici la composition d’un autre vernis, pour 100{NB}g.</>,
      tache: { type: 'qcm', q: 'Quels constituants de ce vernis sont des COV ?', ordreFixe: true, bonne: 1,
        options: ['Tous les constituants', 'Les trois acétates seulement', 'La résine et le plastifiant, qui restent', 'Seulement l’acétate d’éthyle, le plus léger'],
        expl: 'Les trois acétates sont organiques et bouillent sous 250 °C : ce sont des COV. La résine, solide, ne s’évapore pas ; le plastifiant bout vers 330 °C et reste dans le film : ils ne comptent pas.',
        indice: 'Deux conditions : organique, et température d’ébullition au plus 250 °C.' } },
    { id: 'taux-cov', titre: 'Le taux de COV en masse',
      texte: <>Le <strong>taux de COV</strong> en masse est la masse de COV rapportée à la masse de produit, en pourcentage :
        <Formule><mtext>taux de COV</mtext><mo>=</mo><mfrac><mrow><mi>m</mi><mo>(</mo><mtext>COV</mtext><mo>)</mo></mrow><mrow><mi>m</mi><mo>(</mo><mtext>produit</mtext><mo>)</mo></mrow></mfrac><mo>×</mo><mn>100</mn></Formule>
        Les COV de ce vernis sont les trois acétates (30{NB}g, 25{NB}g et 13{NB}g), pour 100{NB}g de vernis.</>,
      tache: { type: 'num', q: 'Quel est le taux de COV de ce vernis, en % ?', unite: '%', vrai: TAUX, tol: 0.01, affiche: v => nb(v, 0), cs: 2, carnet: 'taux de COV',
        calcul: ['m(COV) = 30 + 25 + 13 = 68 g (les trois acétates).', 'taux de COV = frac(68 g|100 g) × 100 = 68 %.'],
        pieges: [[70, 'Le plastifiant bout vers 330 °C : ce n’est pas un COV.', 0.005], [100, 'La résine et le plastifiant ne s’évaporent pas : ce ne sont pas des COV.', 0.005], [0.68, 'Le taux est demandé en pourcentage : multipliez par 100.', 0.01]],
        expl: 'm(COV) = 68 g pour 100 g de vernis : taux de COV = 68 %.', indice: 'Additionnez les masses des seuls COV, puis divisez par la masse de vernis.' } },
    { id: 'teneur', titre: 'La teneur en COV par litre',
      texte: <>Les limites réglementaires des peintures et vernis s’expriment souvent en <strong>grammes de COV par litre</strong> de produit :
        <Formule><mtext>teneur en COV</mtext><mo>=</mo><mfrac><mrow><mi>m</mi><mo>(</mo><mtext>COV</mtext><mo>)</mo></mrow><mrow><mi>V</mi><mo>(</mo><mtext>produit</mtext><mo>)</mo></mrow></mfrac></Formule>
        Ce vernis contient 68{NB}g de COV pour 100{NB}g ; sa masse volumique vaut ρ = 0,95{NB}g/mL. Le volume s’obtient par V = <Frac haut="m" bas="ρ"/>.</>,
      tache: { type: 'num', q: 'Quelle est sa teneur en COV, en g/L ?', unite: 'g/L', vrai: TENEUR, tol: 0.02, affiche: v => nb(v, 0), cs: 2, carnet: 'teneur en COV',
        calcul: ['V(vernis) = frac(m|ρ) = frac(100 g|0,95 g/mL) ≈ 105 mL = 0,105 L.', 'teneur en COV = frac(68 g|0,105 L) ≈ 650 g/L.'],
        pieges: [[68 / 0.95 * 10, 'Le volume s’obtient en divisant la masse par ρ (100 divisé par 0,95), pas en la multipliant.', 0.02], [TENEUR / 1000, 'Le résultat est demandé en g/L : convertissez les mL en L.', 0.02], [680, 'Le volume de 100 g de vernis n’est pas 100 mL : utilisez ρ = 0,95 g/mL.', 0.01]],
        expl: 'V = frac(100|0,95) ≈ 105 mL ; teneur = frac(68 g|0,105 L) ≈ 650 g/L, soit 646 g/L avant arrondi.', indice: 'Calculez d’abord le volume de 100 g de vernis (V = frac(m|ρ)), en litres.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Le taux de COV', retenir: <><SvgTriCOV carte/><ul style={ULS}><li>taux de COV = <Frac haut="m(COV)" bas="m(produit)"/> × 100 ; teneur en COV = <Frac haut="m(COV)" bas="V(produit)"/>.</li><li>Ni l’eau, ni la résine, ni un plastifiant qui bout au-delà de 250{NB}°C.</li></ul></>,
      texte: <>Vous savez comparer la volatilité des solvants avec le taux d’évaporation, les classer en légers, moyens et lourds, expliquer leur choix et ce qui se passe pendant le séchage (ordre de départ, épaississement, solvant de queue, blanchiment), et évaluer le taux de COV d’un produit. En exploration, composez vous-même le mélange de solvants du vernis et regardez-le sécher.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [R, setR] = useState({ leger: 'acetEt', moyen: 'acetBu', lourd: 'pma', m: [30, 25, 15], air: 1 }), [touche, setTouche] = useState(false);
  const [vueG, setVueG] = useState('masses');
  const L = useLecture(DUREE, enExplore);
  const { leger, moyen, lourd, air } = R, [ma, mb, mc] = R.m;
  const sim = useMemo(() => M.secher({ resine: 30, solvants: [[leger, ma], [moyen, mb], [lourd, mc]] }, { air }), [leger, moyen, lourd, ma, mb, mc, air]);
  const tS = L.t / DUREE * sim.tFin, im = imageA(sim, tS);
  const regler = o => { setTouche(true); setR(x => ({ ...x, ...o })); if (!reduitMvt()) L.demarrer(); else L.reset(); };
  const selectChamp = (titre, cle, opts) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={String(R[cle])} onChange={ev => regler({ [cle]: typeof R[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select></label>;
  const optSolv = ids => ids.map(id => [id, `${M.SOLVANTS[id].nom} (E = ${nb(M.SOLVANTS[id].E, M.SOLVANTS[id].E < 0.1 ? 2 : 1)}${M.SOLVANTS[id].nc ? '' : ', ne dissout pas seul la résine'})`]);
  const domine = im.ms > 0.05 ? sim.ids[im.m.indexOf(Math.max(...im.m))] : null;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('evap'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi(d => ({ genre: t, d: t === 'evap' ? M.tirageEvap(r, d && d.genre === 'evap' ? d.d.id : undefined) : M.tirageCOV(r), rep: '', cl: '', verifie: false })); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, tol = 0.03, okN = accepte(lireNombre(defi.rep), defi.rep, d.vrai, tol);
    if (defi.genre === 'evap') {
      const okC = defi.cl === d.classe, ok = okN && okC;
      const msgN = okN ? '' : diagnostiquer(defi.rep, d.vrai, { pieges: [[1 / d.vrai, 'Le rapport est inversé : la durée de la référence (acétate de butyle) est au numérateur.']], tol });
      const msg = ok ? `✓ Juste : E = ${nb(d.vrai, d.vrai < 1 ? 2 : 1)}, solvant ${M.NOM_CLASSE[d.classe]}.`
        : !okN ? msgN : !defi.cl ? 'E est juste ; choisissez maintenant la famille du solvant.' : `E est juste, mais la famille ne l’est pas : comparez E = ${nb(d.vrai, d.vrai < 1 ? 2 : 1)} aux limites 0,8 et 3.`;
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterE(ok); return;
    }
    const pieges = d.cible === 'pct'
      ? [[100 * d.constituants.filter(c => c.organique && (c.Teb !== null)).reduce((s, c) => s + c.m, 0) / d.mTot, 'Un constituant qui bout au-delà de 250 °C n’est pas un COV.'], [100 * d.constituants.filter(c => c.Teb !== null).reduce((s, c) => s + c.m, 0) / d.mTot, 'L’eau s’évapore mais n’est pas organique : ce n’est pas un COV.'], [d.vrai / 100, 'Le taux est demandé en pourcentage : multipliez par 100.']]
      : [[d.mCOV / (d.mTot * d.rho) * 1000, 'Le volume s’obtient en divisant la masse par ρ, pas en la multipliant.'], [d.vrai / 1000, 'Le résultat est demandé en g/L : convertissez les mL en L.'], [d.mCOV / d.mTot * 1000, 'La masse volumique du produit n’est pas 1 g/mL : utilisez ρ.']];
    const msg = okN ? `✓ Juste : ${d.cible === 'pct' ? `taux de COV = ${nb(d.vrai, 0)} %` : `teneur en COV = ${nb(d.vrai, 0)} g/L`}.` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
    setDefi(o => ({ ...o, verifie: true, ok: okN, msg })); noterC(okN);
  };
  const dc = defi ? defi.d : null;
  const tMaxDefi = dc && defi.genre === 'evap' ? (() => { const m = Math.max(dc.t90, dc.t90ref) * 1.25; const p = m < 1000 ? 100 : m < 3000 ? 500 : 1000; return Math.ceil(m / p) * p; })() : 600;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['evap', 'Taux d’évaporation'], ['cov', 'Taux de COV']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'evap' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : un solvant à classer</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Sur la même thermobalance, dans les mêmes conditions : t<sub>90</sub>(acétate de butyle) = {dc.t90ref}{NB}s ; t<sub>90</sub>({dc.nom}) = {nb(dc.t90, 0)}{NB}s. Calculez son <strong>taux d’évaporation E</strong> (2 chiffres significatifs), puis donnez sa famille.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>E = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Votre taux d’évaporation" style={{ ...champ, width: 130 }}/></label>
      <div role="radiogroup" aria-label="Famille du solvant" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        {['leger', 'moyen', 'lourd'].map(c => <button key={c} role="radio" aria-checked={defi.cl === c} onClick={() => majDefi({ cl: c })} style={stylePetitBouton(defi.cl === c, BLEU)}>solvant {M.NOM_CLASSE[c]}</button>)}
      </div>
      <IndiceDefi cache={defi.verifie && defi.ok}>E = <Frac haut="t₉₀(acétate de butyle)" bas="t₉₀(solvant)"/> ; légers si E &gt; 3, moyens de 0,8 à 3, lourds si E &lt; 0,8.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {dc.produit}</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Composition d’un lot ; masse volumique du produit : ρ = {nb(dc.rho, 2)}{NB}g/mL. Calculez son {dc.cible === 'pct' ? <strong>taux de COV en masse, en %</strong> : <strong>teneur en COV, en g/L</strong>} (2 chiffres significatifs). Un COV est un composé organique qui bout à 250{NB}°C ou moins sous 1,013{NB}bar.</div>
      <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 14, color: KIT.txt, margin: '4px 0 8px' }}><thead><tr>{['Constituant', 'Masse', 'Nature', 'T éb.'].map(h => <th key={h} style={{ textAlign: 'left', padding: '3px 8px', borderBottom: `1.5px solid ${KIT.bord}` }}>{h}</th>)}</tr></thead>
        <tbody>{dc.constituants.map(c => <tr key={c.nom}><td style={{ padding: '3px 8px' }}>{c.nom}</td><td style={{ padding: '3px 8px', whiteSpace: 'nowrap' }}>{c.m}{NB}g</td><td style={{ padding: '3px 8px' }}>{c.organique ? 'organique' : 'minérale'}</td><td style={{ padding: '3px 8px', whiteSpace: 'nowrap' }}>{c.Teb ? `${c.Teb}${NB}°C` : 'ne bout pas (solide)'}</td></tr>)}</tbody></table></div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible === 'pct' ? 'taux de COV' : 'teneur en COV'} = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Votre résultat" style={{ ...champ, width: 130 }}/>{NB}{dc.cible === 'pct' ? '%' : 'g/L'}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>{dc.cible === 'pct' ? <>Additionnez les masses des seuls COV, divisez par la masse totale du lot, multipliez par 100.</> : <>Volume du lot : V = <Frac haut="m" bas="ρ"/> (en L) ; teneur = <Frac haut="m(COV)" bas="V"/>.</>}</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'evap'
        ? <>E = <Frac haut={`${dc.t90ref} s`} bas={`${nb(dc.t90, 0)} s`}/> = <strong>{nb(dc.vrai, dc.vrai < 1 ? 2 : 1)}</strong> : solvant <strong>{M.NOM_CLASSE[dc.classe]}</strong>.</>
        : <>COV : {dc.constituants.filter(M.estCOV).map(c => `${c.nom.toLowerCase()} (${c.m} g)`).join(', ')} ; m(COV) = {dc.mCOV}{NB}g pour {dc.mTot}{NB}g de produit.{' '}
          {dc.cible === 'pct' ? <>Taux = <Frac haut={`${dc.mCOV} g`} bas={`${dc.mTot} g`}/> × 100 = <strong>{nb(dc.vrai, 0)}{NB}%</strong>.</>
            : <>V = <Frac haut={`${dc.mTot} g`} bas={`${nb(dc.rho, 2)} g/mL`}/> = {nb(dc.mTot / dc.rho, 0)}{NB}mL ; teneur = <Frac haut={`${dc.mCOV} g`} bas={`${nb(dc.mTot / dc.rho / 1000, 3)} L`}/> = <strong>{nb(dc.vrai, 0)}{NB}g/L</strong>.</>}</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'evap'
    ? <SvgThermobalance solv={[{ nom: 'acétate de butyle', t90: dc.t90ref, c: '#0369a1' }, { nom: dc.nom, t90: dc.t90, c: '#ea580c' }]} tMax={tMaxDefi} etroit={etroit}/>
    : <SvgTriCOV etroit={etroit}/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Taux d’évaporation E</strong> : valeurs usuelles des tables techniques (acétate de butyle = 1), mesurées à température ambiante dans un air peu humide. Elles varient d’une source à l’autre (méthode, humidité, débit d’air) : ce sont des <strong>ordres de grandeur</strong>. L’eau (E ≈ 0,3) dépend beaucoup de l’humidité de l’air. Attention : une autre échelle (éther = 1) va dans l’autre sens.</li>
      <li><strong>Familles</strong> : légers E &gt; 3, moyens de 0,8 à 3, lourds E &lt; 0,8 (classement usuel des formulateurs) ; les limites sont des conventions.</li>
      <li><strong>Séchage</strong> : modèle simplifié. Chaque solvant s’évapore d’autant plus vite que son taux E est grand et qu’il est abondant parmi les solvants restants ; un solvant pur perd sa masse à vitesse constante (d’où E proportionnel à frac(1|t₉₀)). Quand le film s’épaissit, l’évaporation ralentit (les dernières molécules doivent traverser la résine). La vitesse de séchage, les durées en minutes et l’effet « air ventilé » (× 2) sont des <strong>ordres de grandeur choisis</strong>, pour un film mince.</li>
      <li><strong>Propriétés</strong> : l’épaisseur suit le volume du film (résine de masse volumique 1,4 g/mL) ; les étapes « s’épaissit », « sec au toucher » et « sec à cœur » sont repérées par la part de solvant restante (45 %, 20 % et 3 %), seuils choisis pour la simulation.</li>
      <li><strong>Résine</strong> : nitrocellulose, dissoute seule par les esters, les cétones et les éthers de glycol ; les alcools et les hydrocarbures aromatiques ne la dissolvent pas seuls. On suppose qu’elle précipite (film trouble) si les bons solvants font moins de 35 % des solvants restants alors que le film est encore humide : seuil choisi, en réalité il dépend de la résine et des solvants.</li>
      <li><strong>Blanchiment par l’humidité</strong> : décrit dans le parcours, non calculé dans l’exploration.</li>
      <li><strong>COV</strong> : définition des directives européennes sur les peintures et vernis (composé organique de température d’ébullition au plus 250 °C sous 101,3 kPa). D’autres définitions existent (par la pression de vapeur, par la chromatographie) ; les limites réglementaires dépendent du produit. Compositions des étapes et des défis inventées, ordres de grandeur réalistes.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Mettez presque tout en solvant léger : le film est-il vite sec au toucher ? Puis presque tout en lourd.</li>
        <li>Remplacez le solvant lourd par le butan-1-ol, puis par le xylène : le film reste-t-il clair ?</li>
        <li>Prenez l’éthanol comme solvant moyen avec peu de solvant léger : que se passe-t-il ?</li>
        <li>Passez en air ventilé : qu’est-ce qui change, qu’est-ce qui ne change pas ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>E = frac(t₉₀(acétate de butyle)|t₉₀(solvant)) ; légers E &gt; 3, moyens 0,8 à 3, lourds E &lt; 0,8.</li>
        <li>Les légers partent d’abord ; le dernier solvant doit dissoudre la résine ; le film s’amincit et s’épaissit.</li>
        <li>taux de COV = frac(m(COV)|m(produit)) × 100 ; teneur en COV = frac(m(COV)|V(produit)).</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'volatil') return <DemoGouttes etroit={etroit}/>;
    if (idE === 'taux') return <SvgThermobalance solv={[{ nom: 'acétate de butyle', t90: 480, c: '#0369a1' }, { nom: 'toluène', t90: 240, c: '#ea580c' }]} etroit={etroit}/>;
    if (idE === 'classes') return <SvgEchelleE ids={['acetone', 'acetEt', 'toluene', 'acetBu', 'butanol', 'butylglycol']} etroit={etroit}/>;
    if (idE === 'teb') return <SvgEchelleE ids={['acetone', 'ethanol', 'toluene', 'acetBu', 'xylene', 'butylglycol']} etroit={etroit}/>;
    if (idE === 'melange') return <DemoFilm key="g-mel" formule={VERNIS} etroit={etroit}/>;
    if (idE === 'proprietes') return <DemoFilm key="g-ep" formule={VERNIS} graphe="epaisseur" etroit={etroit}/>;
    if (idE === 'roles') return <DemoFilm key="g-roles" formule={VERNIS} graphe={null} etroit={etroit}/>;
    if (idE === 'queue') return <DemoFilm key="g-q" formule={VERNIS_BUTANOL} etroit={etroit}/>;
    if (idE === 'blanchiment') return <SvgBlanchiment etroit={etroit}/>;
    if (idE === 'cov') return <SvgTriCOV etroit={etroit}/>;
    if (idE === 'taux-cov' || idE === 'teneur') return <SvgComposition constituants={COMPO} titre="Vernis : composition pour 100 g" etroit={etroit}/>;
    return <SvgComposition constituants={COMPO} titre="Vernis : composition pour 100 g" etroit={etroit}/>;
  };

  const exploration = (
    <div className="vcov-ex">
      <div className="vcov-duo">
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: etroit ? '0 4px 6px 48px' : '0 4px 6px' }}>Vernis à la nitrocellulose sur une planche (coupe)</div>
          <div><FilmVernis sim={sim} t={tS} ta={L.t} etroit={etroit} air={air} invite={!touche} onCompo={o => regler(o)} onAppliquer={() => { setTouche(true); L.demarrer(); }}/></div>
          <LegendeClasses/>
          {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center', marginTop: 4 }}>Faites glisser les poignées de la barre pour changer le mélange, ou touchez le film pour appliquer une nouvelle couche.</div>}
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div role="status" style={{ ...styleBoite, padding: '8px 12px', display: 'grid', gap: 2 }}>
            {[['au bout de', `${Math.round(tS)} min`, KIT.txt], ['état du film', M.etatFilm(im.s), BLEU],
              ['sec au toucher vers', sim.tToucher !== null ? `${Math.round(sim.tToucher)} min` : 'pas encore', '#15803d'],
              ['solvant qui domine', domine ? M.SOLVANTS[domine].nom : 'plus de solvant', '#7c3aed'],
              ['aspect', im.trouble ? 'trouble : la résine a précipité' : 'clair', im.trouble ? '#dc2626' : '#15803d']].map(([a, b, c]) =>
              <div key={a} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{a}</span><strong style={{ color: c, textAlign: 'right' }}>{b}</strong></div>)}
          </div>
          <div style={styleBoite} className="vcov-regl">
            <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>30{NB}g de nitrocellulose et 70{NB}g de solvants : <strong>{ma}{NB}g</strong> de {M.SOLVANTS[leger].nom}, <strong>{mb}{NB}g</strong> de {M.SOLVANTS[moyen].nom}, <strong>{mc}{NB}g</strong> de {M.SOLVANTS[lourd].nom}.</div>
            {selectChamp('Solvant léger', 'leger', optSolv(M.CHOIX.leger))}
            {selectChamp('Solvant moyen', 'moyen', optSolv(M.CHOIX.moyen))}
            {selectChamp('Solvant lourd', 'lourd', optSolv(M.CHOIX.lourd))}
            {selectChamp('Air au-dessus du film', 'air', [[1, 'air calme'], [2, 'air ventilé']])}
          </div>
        </div>
      </div>
      <div className="xa-ctrl lect" style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)', alignItems: 'end' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button type="button" onClick={L.demarrer} style={styleBouton(true, BLEU)}>{L.fin ? '↻ Rejouer' : '▶ Lancer le séchage'}</button>}
          <Seg label="Vitesse de lecture" valeur={L.vit} onChange={L.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
        </div>
        <label style={{ display: 'block', minWidth: 0 }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Instant : {Math.round(tS)} min</span>
          <input type="range" min={0} max={DUREE} step={0.02} value={Math.min(L.t, DUREE)} aria-label="Instant du séchage" onChange={ev => { L.setJoue(false); L.setT(Number(ev.target.value)); }} style={{ width: '100%', minHeight: etroit ? 48 : 32, touchAction: 'pan-y' }}/>
        </label>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Seg label="Graphique" valeur={vueG} onChange={setVueG} options={[['masses', 'masses des solvants'], ['epaisseur', 'épaisseur du film']]}/></div>
      <GrapheSechage sim={sim} t={tS} mode={vueG} etroit={etroit}/>
      {L.fin && <div style={{ fontSize: 14, color: KIT.txt, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '6px 10px' }}>{im.trouble
        ? <>Le film est trouble : à la fin, il ne restait presque plus de solvant capable de dissoudre la nitrocellulose. Choisissez un solvant lourd qui la dissout.</>
        : <>Film clair, épaisseur sèche ≈ {Math.round(100 * im.e)}{NB}% de l’épaisseur humide. Le solvant lourd ({M.SOLVANTS[lourd].nom}) est parti le dernier : comparez les durées en changeant sa masse.</>}</div>}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .vcov-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .vcov-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .vcov-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .vcov-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .vcov-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .vcov-poignee { cursor: ew-resize; touch-action: none; outline: none; } .vcov-poignee:focus-visible .vcov-anneau { stroke: #ea580c; stroke-width: 4; }
        @keyframes vcovp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .vcov-pulse { animation: vcovp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .vcov-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Solvants : volatilité, séchage et COV</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comparer la volatilité des solvants, choisir un mélange qui sèche bien et évaluer le taux de COV d’un produit formulé.</div>
      {!enExplore && <div className={`vcov-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'evap' ? suiviE : suiviC}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 980, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
