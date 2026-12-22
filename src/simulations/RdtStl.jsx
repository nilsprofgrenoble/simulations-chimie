import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, ORANGE_GUIDE, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge, reduit } from "./Sti1ForcesScenes";
import { NB, nbf } from "./sti1SignauxModele";
import { BLEU, VERT, ORANGE } from "./SonScenes";
import { SceneReaction, SceneFiltration, SceneBalance, SceneEtuve, SceneRecrist, SceneTubes, C1, C2, CP, SvgCarteLimitant, SvgCarteSechage, SvgCarteRecrist, SvgCarteVolume, SvgCarteCoef } from "./RdtStlScenes";
import * as R from "./rdtStlModele";

// ====================================================
// SIM 370 — « Rendement d'une synthèse : du produit brut au produit purifié » (1STL SPCL, « Chimie et développement durable », Synthèses chimiques).
//  Capacité (BO) : déterminer le réactif limitant d'une synthèse pour calculer le rendement en produit purifié.
//  Parcours 1 : synthèse du paracétamol, du ballon à la pesée finale. Parcours 2 : où part le produit, puis une équation avec un coefficient 2
//  (dibenzalacétone). Refaite le 22 déc. 2026 (avant : réaction fictive A + 2 B → P et barres grises, RdtPur.jsx).
//  Notations (ordre d'apparition) : n en mmol, M en g/mol, m_max en g, η.
// ====================================================
const SIM_ID = 370, CLES = ['rdtpur-guide-v2', 'rdtpur-guide-v2-p2'];
declarerDefis(SIM_ID, [['rendement', 'Calculer le rendement'], ['cause', 'Pourquoi ce rendement ?']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const NOMS_PARC = ['1. Du ballon à la balance', '2. Comprendre les pertes'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const S = R.SYNTHESES, g2 = x => `${nbf(x, 2)}${NB}g`, pc = x => `${nbf(x, 0)}${NB}%`;
const de = nom => (/^[aeiou]/.test(nom) ? `d’${nom}` : `de ${nom}`);
const mMax = <><em>m</em><sub>max</sub></>;
const F_N = <Formule><mi>m</mi><mo>=</mo><mi>n</mi><mo>×</mo><mi>M</mi></Formule>;
const F_ETA = <Formule><mi>η</mi><mo>=</mo><mfrac><mi>m</mi><msub><mi>m</mi><mtext>max</mtext></msub></mfrac></Formule>;
// L'équation de la réaction, toujours visible, avec le nom des espèces suivies
const Equation = ({ s }) => { const e = (k, f, nom, c) => <span style={{ display: 'inline-grid', justifyItems: 'center', color: c, whiteSpace: 'nowrap' }}><span>{k > 1 ? `${k} ` : ''}{f}</span>{nom && <span style={{ fontSize: 12.5, fontWeight: 600 }}>{nom}</span>}</span>, op = o => <span style={{ alignSelf: 'start' }}>{o}</span>; return (
  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 8, fontSize: 17, fontWeight: 700, color: KIT.txt, padding: '6px 8px', background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 10, lineHeight: 1.4 }}>
    {e(s.R1.a, s.R1.f, s.R1.nom, C1)}{op('+')}{e(s.R2.a, s.R2.f, s.R2.nom, C2)}{op('→')}{e(1, s.P.f, s.P.nom, CP)}{op('+')}{e(s.nAutre, s.autre, s.autre === 'H₂O' ? 'eau' : 'acide éthanoïque', KIT.txt2)}
  </div>); };

export function SimulationRdtPur() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [sRd, nRd] = useCompteurDefi(), [sCa, nCa] = useCompteurDefi();
  const [e1, setE1] = useEtatPersistant(CLES[0], VIDE), [e2, setE2] = useEtatPersistant(CLES[1], VIDE);
  const [parcBrut, setParc] = useEtatPersistant('rdtpur-parcours-v2', 1), parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? e1 : e2, setGuide = parc === 1 ? setE1 : setE2;
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [lance, setLance] = useState({}), [tC, setTC] = useState(20), [tF, setTF] = useState(100), [vG, setVG] = useState(10);
  const tg = useHorloge(enGuide || enDefi, `guide${mode}${parc}-${guide.etape}`, 1.3);
  const lancer = id => setLance(o => ({ ...o, [id]: tg }));
  // avancement d'une animation lancée par l'élève : 0 avant, 1 à la fin ; une étape revue plus tard s'affiche terminée
  const avance = (id, duree) => (lance[id] === undefined ? 0 : reduit() || tg < lance[id] ? 1 : Math.min(1, (tg - lance[id]) / duree));
  const P1 = [
    { id: 'reaction', titre: 'La synthèse du paracétamol',
      texte: <>On chauffe à reflux 50{NB}mmol de 4-aminophénol et 75{NB}mmol d’anhydride éthanoïque. Une molécule de l’un réagit avec une molécule de l’autre.</>,
      tache: { type: 'action', ok: lance.reaction !== undefined, label: 'Chauffer', faire: () => lancer('reaction'), consigne: 'Lancez le chauffage et regardez les molécules.' } },
    { id: 'limitant', titre: 'Qui s’épuise le premier ?',
      texte: <>La réaction s’est arrêtée. Au départ, il y avait 50{NB}mmol de 4-aminophénol et 75{NB}mmol d’anhydride éthanoïque.</>,
      tache: { type: 'qcm', q: 'Pourquoi la réaction s’est-elle arrêtée ?', ordreFixe: true, bonne: 1,
        options: ['Il ne reste plus d’anhydride éthanoïque', 'Il ne reste plus de 4-aminophénol', 'Les deux réactifs sont épuisés'],
        expl: 'Le 4-aminophénol est le réactif limitant : il est épuisé le premier. L’anhydride éthanoïque est en excès, il en reste 25 mmol.', indice: 'Regardez quelle ligne de molécules s’est vidée.' } },
    { id: 'max', titre: 'La quantité maximale',
      retenirTitre: 'Le réactif limitant', retenir: <><SvgCarteLimitant/><ul style={ULS}><li>C’est lui qui fixe la quantité maximale de produit.</li></ul></>,
      texte: <>Chaque molécule de 4-aminophénol consommée donne une molécule de paracétamol. On est parti de 50{NB}mmol de 4-aminophénol, le réactif limitant.</>,
      tache: { type: 'num', q: 'Quantité maximale de paracétamol', unite: 'mmol', vrai: 50, tol: 0.1, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Une molécule pour une molécule : 50 mmol de 4-aminophénol donnent 50 mmol de paracétamol.'], pieges: [[75, 'L’anhydride éthanoïque est en excès : une partie ne réagit pas.'], [125, 'Les quantités des deux réactifs ne s’ajoutent pas.'], [25, 'C’est l’anhydride éthanoïque qui reste.']],
        expl: '50 mmol, pas plus : même un chimiste parfait n’en obtiendrait pas davantage.', indice: 'Combien de molécules de 4-aminophénol ont réagi ?' } },
    { id: 'mth', titre: 'La masse maximale',
      texte: <>On peut donc obtenir au plus <em>n</em> = 0,050{NB}mol de paracétamol. Sa masse molaire est <em>M</em> = 151{NB}g/mol. La masse correspondante est la <strong>masse maximale</strong>, notée {mMax}.{F_N}</>,
      tache: { type: 'num', q: 'Masse maximale', unite: 'g', vrai: R.MTH, tol: 0.008, cs: 2, affiche: v => nbf(v, 2),
        calcul: () => ['m_max = 0,050 × 151 = 7,55 g.'], pieges: [[7550, 'Prenez la quantité en mol : 0,050 mol.'], [3020, 'Il faut multiplier par M, pas diviser.']],
        expl: 'm_max = 7,55 g. On l’appelle aussi masse théorique.', indice: 'Multipliez 0,050 par 151.' } },
    { id: 'filtrer', titre: 'Récupérer le solide',
      texte: <>On ajoute de l’eau et on refroidit : le paracétamol cristallise. Il faut maintenant séparer les cristaux du liquide.</>,
      tache: { type: 'action', ok: lance.filtrer !== undefined, label: 'Mettre sous vide', faire: () => lancer('filtrer'), consigne: 'Ouvrez la trompe à eau pour aspirer le liquide.' } },
    { id: 'humide', titre: 'Une pesée étonnante',
      texte: <>On pèse aussitôt le produit brut : <strong>9,10{NB}g</strong>. Or la masse maximale de paracétamol est de 7,55{NB}g.</>,
      tache: { type: 'qcm', q: 'Comment l’expliquer ?', ordreFixe: true, bonne: 2,
        options: ['La réaction a produit plus que prévu', 'La balance est mal réglée', 'Le solide contient encore de l’eau'],
        expl: 'On ne peut pas dépasser la masse maximale. Le solide sort de l’entonnoir mouillé : on a pesé aussi de l’eau.', indice: 'D’où sort ce solide ?' } },
    { id: 'secher', titre: 'Sécher',
      texte: <>On place le solide à l’étuve, à 80{NB}°C. On le sort toutes les 10 minutes pour le peser.</>,
      tache: { type: 'action', ok: lance.secher !== undefined, label: 'Sécher et peser', faire: () => lancer('secher'), consigne: 'Suivez la masse au cours du séchage.' } },
    { id: 'brun', titre: 'Le produit est-il pur ?',
      retenirTitre: 'Sécher un solide', retenir: <><SvgCarteSechage/><ul style={ULS}><li>Une masse supérieure à la masse maximale trahit un solide humide ou impur.</li></ul></>,
      texte: <>La masse ne change plus : le produit brut est sec et pèse 6,40{NB}g. Mais il est un peu brun, et il fond à 163{NB}°C. Le paracétamol pur est blanc et fond à 169{NB}°C.</>,
      tache: { type: 'qcm', q: 'Que faut-il en conclure ?', ordreFixe: true, bonne: 0,
        options: ['Il contient encore des impuretés', 'Il contient encore beaucoup d’eau', 'Ce n’est pas du paracétamol'],
        expl: 'Une couleur inattendue et une température de fusion trop basse révèlent des impuretés. Il faut purifier le produit brut.', indice: 'La masse est constante : ce n’est plus de l’eau.' } },
    { id: 'chaud', titre: 'Recristalliser : dissoudre à chaud',
      texte: <>On met le produit brut dans 50{NB}mL d’eau. Le paracétamol est peu soluble dans l’eau froide, mais très soluble dans l’eau bouillante.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>{tC}{NB}°C · {R.BRUT.pur - R.dissous(R.V0, tC) > 0.03 ? `il reste ${nbf(R.BRUT.pur - R.dissous(R.V0, tC), 1)}${NB}g de solide` : 'tout est dissous'}</div></>,
      tache: { type: 'action', ok: tC >= 98, label: 'Chauffer à 100 °C', faire: () => setTC(100), consigne: 'Glissez le thermomètre jusqu’à l’ébullition.' } },
    { id: 'froid', titre: 'Recristalliser : refroidir',
      texte: <>Tout est dissous, impuretés comprises. On laisse maintenant refroidir, puis on plonge le bécher dans la glace.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>{tF}{NB}°C · cristaux : {nbf(R.BRUT.pur - R.dissous(R.V0, tF), 1)}{NB}g</div></>,
      tache: { type: 'action', ok: tF <= 6, label: 'Refroidir à 5 °C', faire: () => setTF(5), consigne: 'Glissez le thermomètre jusqu’à 5 °C et regardez les cristaux.' } },
    { id: 'rendement', titre: 'Le rendement',
      retenirTitre: 'Recristalliser pour purifier', retenir: <><SvgCarteRecrist/></>,
      texte: <>On filtre, on sèche, on pèse : <strong>5,27{NB}g</strong> de paracétamol blanc et pur. La masse maximale était de 7,55{NB}g. Le <strong>rendement</strong> η (êta) compare les deux :{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement', unite: '%', vrai: R.rendement(5.27, R.MTH), tol: 0.012, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['η = frac(5,27|7,55) = 0,70, soit 70 %.'], pieges: [[0.7, 'C’est juste, mais on le demande en % : multipliez par 100.'], [143, 'Vous avez inversé la fraction : un rendement ne dépasse pas 100 %.'], [85, 'Vous avez pris la masse du produit brut, qui n’est pas pur.']],
        expl: 'η = 70 % : on a récupéré, pur, 70 % de ce qui était possible.', indice: 'Divisez 5,27 par 7,55, puis multipliez par 100.' } },
    { id: 'bilan1', titre: 'Le bilan',
      retenirTitre: 'Le rendement', retenir: <>{F_ETA}<ul style={ULS}><li><em>m</em> : masse de produit obtenu, pur et sec.</li><li>{mMax} : masse maximale, calculée avec le réactif limitant.</li><li>η est toujours inférieur à 100{NB}%.</li></ul></>,
      texte: <>Vous avez suivi toute la synthèse : réaction, filtration, séchage, recristallisation, pesée. Il manque 30{NB}% du produit. Le parcours 2 cherche où il est passé, et comment en perdre moins.</>,
      tache: null },
  ];
  const P2 = [
    { id: 'ou', titre: 'Où est passé le produit ?',
      texte: <>On a pesé 6,40{NB}g de produit brut, puis 5,27{NB}g de produit purifié. Les impuretés, en brun, ne comptent que pour 0,40{NB}g dans cet écart.</>,
      tache: { type: 'qcm', q: 'Où est passé le reste du paracétamol ?', ordreFixe: true, bonne: 2,
        options: ['Il s’est évaporé dans l’étuve', 'Il est redevenu du 4-aminophénol', 'Il est resté dissous dans l’eau froide'],
        expl: 'Même dans la glace, l’eau garde un peu de paracétamol dissous : il part avec le filtrat. Un peu de solide reste aussi collé à la verrerie.', indice: 'Le paracétamol est peu soluble dans l’eau froide. Peu ne veut pas dire pas du tout.' } },
    { id: 'pourquoi', titre: 'Quel rendement annoncer ?',
      texte: <>Avec le produit brut, on aurait calculé un rendement de 85{NB}%. Avec le produit purifié, on trouve 70{NB}%.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne pas annoncer 85 % ?', ordreFixe: true, bonne: 0,
        options: ['Le produit brut contient des impuretés', 'Le produit brut contient encore de l’eau', 'Un bon rendement est toujours inférieur à 80 %'],
        expl: 'Dans le produit brut, on pèse aussi les impuretés. Le rendement se calcule avec le produit pur et sec : c’est le rendement en produit purifié.', indice: 'Que représente la partie brune du tube ?' } },
    { id: 'volume', titre: 'Dissoudre avec le moins d’eau possible',
      texte: <>On recommence la recristallisation. L’eau est à 100{NB}°C, mais il n’y en a que 10{NB}mL : tout ne se dissout pas.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>{vG}{NB}mL · {R.recristallise(vG, 100).intact > 0.03 ? `il reste ${nbf(R.recristallise(vG, 100).intact, 1)}${NB}g de solide` : 'tout est dissous'}</div></>,
      tache: { type: 'action', ok: vG >= 24 && vG <= 35, label: 'Régler à 25 mL', faire: () => setVG(25), consigne: 'Glissez le niveau de l’eau : dissolvez tout, avec le moins d’eau possible.' } },
    { id: 'temp', titre: 'Jusqu’où refroidir ?',
      texte: <>Avec 50{NB}mL d’eau, on compare deux façons de finir : filtrer à 20{NB}°C, avec 5,3{NB}g de cristaux, ou attendre 5{NB}°C dans la glace, avec 5,6{NB}g.</>,
      tache: { type: 'qcm', q: 'Pourquoi refroidir dans la glace ?', ordreFixe: true, bonne: 1,
        options: ['Les impuretés cristallisent avec le produit', 'Le produit est encore moins soluble', 'Les cristaux sèchent plus vite ensuite'],
        expl: 'À 5 °C, l’eau garde 0,4 g de paracétamol dissous, au lieu de 0,7 g à 20 °C : on récupère davantage de cristaux.', indice: 'Comparez la masse de solide au fond du bécher.' } },
    { id: 'noye', titre: 'Et avec beaucoup d’eau ?',
      texte: <>Un élève pressé dissout le même produit brut dans 200{NB}mL d’eau bouillante, puis refroidit à 5{NB}°C. Avec 50{NB}mL, on avait obtenu un rendement de 70{NB}%.</>,
      tache: { type: 'qcm', q: 'Que devient son rendement ?', ordreFixe: true, bonne: 0,
        options: ['Il baisse : plus de produit reste dissous', 'Il augmente : le produit se dissout mieux', 'Il ne change pas : la température est la même'],
        expl: 'Quatre fois plus d’eau froide garde quatre fois plus de paracétamol : 1,7 g part avec le filtrat. Le rendement tombe à 53 %.', indice: 'Chaque millilitre d’eau froide garde un peu de produit.' } },
    { id: 'coef', titre: 'Une équation avec un coefficient 2',
      retenirTitre: 'Le bon volume de solvant', retenir: <><SvgCarteVolume/></>,
      texte: <>Autre synthèse, à température ambiante : la dibenzalacétone, un solide jaune. On part de 20{NB}mmol de benzaldéhyde et de 15{NB}mmol de propanone. Attention, il faut <strong>2</strong> molécules de benzaldéhyde pour 1 de propanone.</>,
      tache: { type: 'qcm', q: 'Quel est le réactif limitant ?', ordreFixe: true, bonne: 1,
        options: ['La propanone, car il y en a moins', 'Le benzaldéhyde, consommé deux fois plus vite', 'Aucun des deux : ils s’épuisent ensemble'],
        expl: 'On divise chaque quantité par son coefficient : frac(20|2) = 10 pour le benzaldéhyde, frac(15|1) = 15 pour la propanone. Le plus petit résultat désigne le réactif limitant.', indice: 'Combien de paires de benzaldéhyde peut-on former ? Combien y a-t-il de propanone ?' } },
    { id: 'nmax', titre: 'La quantité maximale',
      retenirTitre: 'Avec des coefficients', retenir: <><SvgCarteCoef/><ul style={ULS}><li>Le plus petit des deux résultats désigne le réactif limitant.</li></ul></>,
      texte: <>Le benzaldéhyde est limitant : il y en a 20{NB}mmol. Il faut 2 molécules de benzaldéhyde pour faire 1 molécule de dibenzalacétone.</>,
      tache: { type: 'num', q: 'Quantité maximale de dibenzalacétone', unite: 'mmol', vrai: 10, tol: 0.05, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['n = frac(20|2) = 10 mmol.'], pieges: [[20, 'Il faut deux molécules de benzaldéhyde pour chaque molécule de produit.'], [15, 'La propanone est en excès : elle ne fixe pas le maximum.'], [40, 'Divisez par 2 au lieu de multiplier.']],
        expl: '10 mmol. Il reste 5 mmol de propanone, en excès.', indice: 'Regroupez les molécules de benzaldéhyde deux par deux.' } },
    { id: 'rdt2', titre: 'Le rendement',
      texte: <>10{NB}mmol de dibenzalacétone pèsent {mMax} = 2,34{NB}g. Après recristallisation et séchage, on obtient 1,87{NB}g de cristaux jaunes et purs.{F_ETA}</>,
      tache: { type: 'num', q: 'Rendement', unite: '%', vrai: R.rendement(1.87, 2.34), tol: 0.012, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['η = frac(1,87|2,34) = 0,80, soit 80 %.'], pieges: [[0.8, 'C’est juste, mais on le demande en % : multipliez par 100.'], [125, 'Vous avez inversé la fraction.']],
        expl: 'η = 80 %.', indice: 'Divisez la masse obtenue par la masse maximale.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Pour calculer un rendement :
        <ol style={{ ...ULS, margin: '6px 0' }}><li>trouver le réactif limitant, en tenant compte des coefficients ;</li><li>calculer la masse maximale de produit ;</li><li>diviser la masse de produit pur et sec par cette masse maximale.</li></ol>
        Purifier fait toujours perdre un peu de produit. En exploration, essayez d’en perdre le moins possible.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? P1 : P2, idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]) || !!(guide.verifs && guide.verifs[idx] && ETAPES[idx].tache && guide.reps[idx] === ETAPES[idx].tache.bonne);
  const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
  const eq = s => !etroit && <Equation key="e" s={s}/>;
  const reac = (x, o = {}) => <div key="r"><SceneReaction cle="para" n1={R.N1} n2={R.N2} x={x} t={tg} etroit={etroit} {...o}/></div>;
  const recr = (V, T, o = {}) => <div key="c"><SceneRecrist V={V} T={T} t={tg} etroit={etroit} {...o}/></div>;
  const tubes = (l, o = {}) => <div key="t"><SceneTubes tubes={l} etroit={etroit} {...o}/></div>;
  const T_BRUT = { nom: 'produit brut', sous: 'sec', m: R.MBRUT, imp: R.BRUT.imp }, T_PUR = { nom: 'produit purifié', sous: 'sec', m: R.FINAL.m };
  const sceneP1 = () => {
    if (idE === 'reaction') return pile(etroit ? null : eq(S.para), reac(avance('reaction', 6), { cacheP: true }));
    if (idE === 'limitant' || idE === 'max' || idE === 'mth') return pile(eq(S.para), reac(1, { cacheP: idE !== 'mth' && !reussie }));
    if (idE === 'filtrer') return pile(<div key="f"><SceneFiltration p={avance('filtrer', 5)} t={tg} etroit={etroit}/></div>);
    if (idE === 'humide') return pile(<div key="b"><SceneBalance m={R.BRUT.humide} humide etroit={etroit}/></div>);
    if (idE === 'secher') return pile(<div key="s"><SceneEtuve temps={40 * avance('secher', 6)} t={tg} etroit={etroit}/></div>);
    if (idE === 'brun') return pile(<div key="b"><SceneBalance m={R.MBRUT} etroit={etroit}/></div>);
    if (idE === 'chaud') return pile(recr(R.V0, tC, { setT: setTC, invite: tC === 20 && 'T' }));
    if (idE === 'froid') return pile(recr(R.V0, tF, { setT: setTF, dissousAChaud: true, invite: tF === 100 && 'T' }));
    return pile(eq(S.para), tubes([T_PUR], { pct: reussie || idE === 'bilan1' ? [0] : [] }));
  };
  const sceneP2 = () => {
    if (idE === 'ou') return pile(tubes([T_BRUT, T_PUR]));
    if (idE === 'pourquoi') return pile(tubes([T_BRUT, T_PUR], { pct: [0, 1] }));
    if (idE === 'volume') return pile(recr(vG, 100, { setV: setVG, invite: vG === 10 && 'V' }));
    if (idE === 'temp') return pile(!etroit && <div key="a"><SceneRecrist V={50} T={20} dissousAChaud t={tg}/></div>, recr(50, 5, { dissousAChaud: true }));
    if (idE === 'noye') return pile((!etroit || !reussie) && recr(200, reussie ? 5 : 100, { dissousAChaud: true }), reussie && tubes([{ nom: 'avec 50 mL', m: R.FINAL.m }, { nom: 'avec 200 mL', m: R.recristallise(200, 5).m }], { pct: [0, 1] }));
    if (idE === 'coef' || idE === 'nmax') return pile(eq(S.dba), reac(reussie ? 1 : 0, { cle: 'dba', n1: 20, n2: 15 }));
    return pile(eq(S.dba), tubes([{ nom: 'dibenzalacétone', sous: 'pure et sèche', m: 1.87, coul: '#fde047' }], { max: 2.34, pct: reussie || idE === 'bilan' ? [0] : [] }));
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('recrist'), [xr, setXr] = useState({ V: 80, T: 30 }), [xl, setXl] = useState({ cle: 'para', n1: 50, n2: 75 }), [bouge, setBouge] = useState(false);
  const tx = useHorloge(enExplore, `explore-${vue}`, 1.3), rX = R.recristallise(xr.V, xr.T), sX = S[xl.cle], bX = R.bilan(sX, xl.n1, xl.n2);
  const majR = f => { setBouge(true); setXr(o => ({ ...o, ...f })); }, majL = f => { setBouge(true); setXl(o => ({ ...o, ...f })); };
  const aide = t => <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{t}</div>;
  const exploRecrist = () => (
    <div className="rs-ex">
      <div className="rs-col">
        <div><SceneRecrist V={xr.V} T={xr.T} setV={V => majR({ V })} setT={T => majR({ T })} tMax={60} dissousAChaud t={tx} etroit={etroit} invite={!bouge && 'V'}/></div>
        {aide('Glissez le niveau de l’eau et la température à laquelle on filtre.')}
      </div>
      <div className="rs-col">
        <div><SceneTubes tubes={[T_BRUT, { nom: 'recristallisé', sous: 'sec', m: rX.m, imp: rX.imp }]} pct={[]} etroit={etroit}/></div>
        <div style={styleBoite}>{[['Volume d’eau', 'V', 10, 200, 5, `${xr.V}${NB}mL`], ['Température de filtration', 'T', 0, 60, 1, `${xr.T}${NB}°C`]].map(([nom, k, min, max, pas, texte]) => <label key={k} style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom} : {texte}<input type="range" aria-label={nom} min={min} max={max} step={pas} value={xr[k]} onChange={ev => majR({ [k]: +ev.target.value })} style={{ width: '100%', minHeight: 36 }}/></label>)}</div>
        <div style={styleBoite} role="status"><LigneMesure nom="Resté solide dans l’eau bouillante" valeur={g2(rX.intact)}/><LigneMesure nom="Resté dissous dans l’eau froide" valeur={g2(rX.perte)} couleur={BLEU}/><LigneMesure nom="Pureté du produit" valeur={rX.purete === null ? 'aucun cristal' : rX.purete > 99.5 ? `plus de 99${NB}%` : pc(rX.purete)} couleur={CP}/><LigneMesure nom="Rendement en paracétamol" valeur={pc(rX.rdt)} couleur={VERT}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{rX.pur <= 0 ? 'Trop d’eau, et trop chaude : rien ne cristallise.' : rX.intact > 0.03 ? 'Pas assez d’eau : une partie du solide ne s’est jamais dissoute et garde ses impuretés.' : rX.perte > 1.5 ? 'Beaucoup de paracétamol part avec le filtrat.' : 'Tout s’est dissous à chaud, et peu de produit reste dans l’eau froide.'}</div></div>
      </div>
    </div>);
  const exploLimitant = () => (
    <div className="rs-ex">
      <div className="rs-col">
        <Equation s={sX}/>
        <div><SceneReaction cle={xl.cle} n1={xl.n1} n2={xl.n2} x={1} t={tx} etroit={etroit} regler={(k, n) => majL({ [`n${k}`]: n })} invite={!bouge}/></div>
        {aide('Glissez le bout de chaque ligne : en pâle, ce qui a réagi.')}
      </div>
      <div className="rs-col">
        <div style={styleBoite}><label style={{ ...lbl, fontWeight: 700 }}>Synthèse<select value={xl.cle} onChange={ev => majL({ cle: ev.target.value })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(S).map(([k, s]) => <option key={k} value={k}>{s.nom}</option>)}</select></label></div>
        <div style={styleBoite} role="status"><LigneMesure nom={`${sX.R1.nom} au départ`} valeur={`${xl.n1}${NB}mmol`} couleur={C1}/><LigneMesure nom={`${sX.R2.nom} au départ`} valeur={`${xl.n2}${NB}mmol`} couleur={C2}/><LigneMesure nom="Réactif limitant" valeur={bX.lim ? sX[`R${bX.lim}`].nom : 'aucun'}/><LigneMesure nom={`Maximum : ${sX.P.nom}`} valeur={`${nbf(bX.xmax, Number.isInteger(bX.xmax) ? 0 : 1)}${NB}mmol`} couleur={CP}/><LigneMesure nom="Masse maximale" valeur={g2(bX.mth)} couleur={CP}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{bX.lim ? `Un supplément ${de(bX.lim === 1 ? sX.R2.nom : sX.R1.nom)} ne donnerait pas plus de produit.` : 'Les deux réactifs s’épuisent en même temps : ce sont les proportions de l’équation.'}</div></div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('rendement'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ g, d: g === 'rendement' ? R.defiRendement() : R.defiCause(), rep: '', choix: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const maj = f => setDefi(o => ({ ...o, ...f, verifie: false }));
  const g = defi && defi.g, d = defi && defi.d, sD = g === 'rendement' ? S[d.cle] : null, vrai = sD ? R.vraiRendement(d) : null;
  const verifier = () => {
    let ok, msg;
    if (g === 'rendement') {
      const x = lireNombre(defi.rep), pres = v => isFinite(x) && Math.abs(x - v) <= Math.max(1.05, 0.02 * v), bonLim = +defi.choix === d.lim; ok = bonLim && pres(vrai);
      msg = ok ? `✓ Juste : ${sD[`R${d.lim}`].nom} limitant, rendement de ${pc(vrai)}.` : !defi.choix ? 'Choisissez d’abord le réactif limitant.' : !isFinite(x) ? 'Écrivez un nombre, par exemple 65.' : !bonLim ? 'Ce réactif est en excès : comparez les quantités divisées par les coefficients.' : pres(R.fauxRendement(d)) ? 'Vous avez calculé la masse maximale avec le réactif en excès.' : pres(100 * vrai) || Math.abs(x - vrai / 100) < 0.012 ? 'Donnez le rendement en %.' : x > 100 ? 'Un rendement ne dépasse pas 100 % : la masse maximale va au dénominateur.' : 'Le réactif limitant est bon. Reprenez la masse maximale, puis le quotient.';
    } else { ok = defi.choix === d.k; msg = ok ? `✓ Juste. ${R.CAUSES[d.k].why}` : 'Ce n’est pas la cause : relisez chaque observation du cahier.'; }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (g === 'rendement' ? nRd : nCa)(ok);
  };
  const OBS = { humide: ['blanc, il colle à la spatule', 'non mesurée', 'incolore'], impur: ['brun clair, poudre sèche', `162${NB}°C`, 'coloré'], noye: ['blanc, poudre sèche', `169${NB}°C`, 'dépose encore beaucoup de cristaux au réfrigérateur'], transfert: ['blanc, poudre sèche', `169${NB}°C`, 'ne dépose presque rien au réfrigérateur'] };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['rendement', 'Calculer le rendement'], ['cause', 'Pourquoi ce rendement ?']].map(([k, l]) => <button key={k} type="button" onClick={() => choisirDefi(k)} aria-pressed={typeDefi === k} style={stylePetitBouton(typeDefi === k, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {g === 'rendement' ? `le rendement de la synthèse ${sD.de}` : 'expliquer une masse de paracétamol'}</div>
    {g === 'rendement' ? <div style={{ ...lbl, marginBottom: 8 }}><div style={{ marginBottom: 8 }}><Equation s={sD}/></div>
      On fait réagir <strong>{d.n1}{NB}mmol</strong> {de(sD.R1.nom)} et <strong>{d.n2}{NB}mmol</strong> {de(sD.R2.nom)}. On obtient <strong>{g2(d.m)}</strong> de produit pur et sec, de masse molaire {sD.P.M}{NB}g/mol. Donnez le rendement au pour cent près.
      <div style={{ display: 'grid', gap: 8, marginTop: 8 }}><label style={{ fontWeight: 700 }}>Réactif limitant <select aria-label="Réactif limitant" value={defi.choix} onChange={ev => maj({ choix: ev.target.value })} style={{ ...champ, maxWidth: '100%' }}><option value="">choisir</option><option value="1">{sD.R1.nom}</option><option value="2">{sD.R2.nom}</option></select></label>
        <label style={{ fontWeight: 700 }}>η = <input inputMode="decimal" aria-label="Rendement en pour cent" value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} style={{ ...champ, width: 90 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/> %</label></div></div>
      : <div style={{ ...lbl, marginBottom: 8 }}>Pour cette synthèse, la masse maximale est de 7,55{NB}g. Voici le cahier d’un élève :
        <ul style={ULS}><li>masse pesée : <strong>{g2(d.m)}</strong>, soit {pc(R.rendement(d.m, R.MTH))} de la masse maximale ;</li><li>aspect : {OBS[d.k][0]} ;</li><li>température de fusion : {OBS[d.k][1]} (paracétamol pur : 169{NB}°C) ;</li><li>filtrat de la recristallisation : {d.k === 'impur' ? 'pas de recristallisation faite' : OBS[d.k][2]}.</li></ul>
        <div style={{ fontWeight: 700, margin: '8px 0 6px' }}>Quelle est la cause la plus probable ?</div>
        <div style={{ display: 'grid', gap: 6 }}>{d.ordre.map(k => <button key={k} type="button" onClick={() => maj({ choix: k })} aria-pressed={defi.choix === k} style={{ ...stylePetitBouton(defi.choix === k, BLEU), minHeight: 44, textAlign: 'left' }}>{R.CAUSES[k].nom}</button>)}</div></div>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{g === 'rendement' ? <>Divisez chaque quantité par son coefficient : le plus petit résultat donne le réactif limitant et la quantité maximale de produit, en mmol. Multipliez-la par la masse molaire et par 0,001 pour avoir {mMax} en g. Puis η = <Frac haut="m" bas={mMax}/>.</> : 'La masse dépasse-t-elle le maximum ? Le produit est-il blanc, et fond-il à la bonne température ? Le filtrat contient-il encore du produit ?'}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} disabled={g === 'cause' && !defi.choix} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(g)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.choix} key={defi.msg}>
      {g === 'rendement' ? <div>{sD.R1.nom} : <Frac haut={d.n1} bas={sD.R1.a}/> = {d.n1 / sD.R1.a} ; {sD.R2.nom} : <Frac haut={d.n2} bas={sD.R2.a}/> = {d.n2 / sD.R2.a}. Le plus petit : {sD[`R${d.lim}`].nom}, limitant. {mMax} = {nbf(Math.min(d.n1 / sD.R1.a, d.n2 / sD.R2.a) / 1000, 3)} × {sD.P.M} = {g2(d.mth)}. η = <Frac haut={nbf(d.m, 2)} bas={nbf(d.mth, 2)}/> = <strong>{pc(vrai)}</strong>.</div>
        : g === 'cause' && <div><strong>{R.CAUSES[d.k].nom}.</strong> {R.CAUSES[d.k].why}</div>}
    </VoirCorrection>
  </div>);
  const COUL_D = { humide: '#e0f2fe', impur: '#d2a56d', noye: '#ffffff', transfert: '#ffffff' };
  const sceneDefi = () => d && (g === 'rendement' ? pile(<div key="r"><SceneReaction cle={d.cle} n1={d.n1} n2={d.n2} x={defi.verifie && defi.ok ? 1 : 0} t={tg} etroit={etroit}/></div>, defi.verifie && defi.ok && tubes([{ nom: sD.P.nom, sous: 'pur et sec', m: d.m, coul: d.cle === 'dba' ? '#fde047' : undefined }], { max: d.mth, pct: [0] }))
    : pile(tubes([{ nom: 'produit pesé', m: d.m, coul: COUL_D[d.k] }])));

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Synthèses</strong> : ce sont de vraies synthèses, avec des masses molaires arrondies au gramme par mole. Les masses obtenues, elles, sont des exemples choisis pour rester proches de ce que l’on trouve au laboratoire.</li>
      <li><strong>Réaction</strong> : elle est supposée totale. En réalité, une réaction secondaire ou incomplète fait aussi baisser le rendement.</li>
      <li><strong>Solubilité du paracétamol dans l’eau</strong> : 7{NB}g/L à 0{NB}°C, environ 14{NB}g/L à 20{NB}°C, 250{NB}g/L à 100{NB}°C ; entre ces valeurs, une courbe régulière est supposée.</li>
      <li><strong>Impuretés</strong> : celles qui se dissolvent à chaud restent toutes dans l’eau froide. Dans la réalité, il en reste des traces.</li>
      <li><strong>Transferts</strong> : on compte 0,30{NB}g de solide perdu sur la verrerie et le papier filtre à chaque recristallisation.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button type="button" onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : comprendre les pertes</button>}
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .rs-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .rs-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .rs-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .rs-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .rs-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .rs-ex > *, .rs-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Rendement d’une synthèse</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      {!enExplore && <div className="rs-l1">
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={l} type="button" onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours key={parc} rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${g}`} etat={g === 'rendement' ? sRd : sCa}/></div> : <div/>}
        <div>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['recrist', 'Recristalliser'], ['limitant', 'Réactif limitant']]}/></div>
        {vue === 'recrist' ? exploRecrist() : exploLimitant()}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{vue === 'recrist' ? <>
            <li>Quel est le meilleur rendement possible sans perdre en pureté ?</li>
            <li>Avec 15{NB}mL d’eau, le tube est bien rempli. Pourquoi est-ce une mauvaise idée ?</li>
            <li>À 200{NB}mL, que gagne-t-on à refroidir de 40{NB}°C à 5{NB}°C ?</li></> : <>
            <li>Doublez le réactif en excès : obtient-on plus de produit ?</li>
            <li>Pour la dibenzalacétone, trouvez des quantités qui ne laissent aucun reste.</li>
            <li>Peut-on avoir moins de millimoles d’un réactif et qu’il soit pourtant en excès ?</li></>}
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_ETA}<ul style={ULS}><li>Le réactif limitant fixe la masse maximale {mMax}.</li><li>On pèse le produit pur et sec.</li><li>Pour recristalliser : le moins possible de solvant bouillant, puis la glace.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
