import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, ORANGE_GUIDE, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import { NB, nbf } from "./sti1SignauxModele";
import { BLEU, VERT, ORANGE, ROUGE, VIOLET } from "./SonScenes";
import { SceneAjout, SceneReserves, CourbeAjout, SceneMelange, SceneCouples, CAH, CA, SvgCarteDefinition, SvgCarteMecanisme, SvgCarteLimite, SvgCarteZone } from "./TamponStlScenes";
import * as T from "./tamponStlModele";

// ====================================================
// SIM 149 — « Acides et bases : la solution tampon » (TSTL SPCL, « Chimie et développement durable », Acides et bases).
//  Capacités (BO) : établir la relation de Henderson-Hasselbalch à partir du Ka d'un couple ; estimer la valeur du pH d'une solution tampon ;
//  écrire l'équation de réaction d'un acide avec une base. Au-delà : choix du couple et préparation (le programme de PCM le demande, sim 141).
//  Parcours 1 : pourquoi le pH résiste, jusqu'où. Parcours 2 : la relation, prévoir et préparer. Refaite le 22 déc. 2026 (avant : dans AcidesBases.jsx).
//  Notations (ordre d'apparition) : pH, pKa, n(AH) et n(A⁻) en mmol, Ka, [ ] en mol/L.
// ====================================================
const SIM_ID = 149, CLES = ['tampon-stl-guide-v2', 'tampon-stl-guide-v2-p2'];
declarerDefis(SIM_ID, [['tampon', 'Préparer une solution tampon de pH donné'], ['ajout', 'Prévoir le pH après un ajout']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const NOMS_PARC = ['1. Un pH qui résiste', '2. Prévoir et préparer'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const ETH = T.COUPLES.etha, PHO = T.COUPLES.phos, EQ = { nAH: 10, nA: 10, pKa: ETH.pKa };
const Cr = ({ e }) => <><mo>[</mo><mtext>{e}</mtext><mo>]</mo></>;
const F_KA = <Formule><msub><mi>K</mi><mi>a</mi></msub><mo>=</mo><mfrac><mrow><Cr e="A⁻"/><mo>×</mo><Cr e="H₃O⁺"/></mrow><mrow><Cr e="AH"/></mrow></mfrac></Formule>;
const F_H = <Formule><Cr e="H₃O⁺"/><mo>=</mo><msub><mi>K</mi><mi>a</mi></msub><mo>×</mo><mfrac><mrow><Cr e="AH"/></mrow><mrow><Cr e="A⁻"/></mrow></mfrac></Formule>;
const F_HH = <Formule><mi>pH</mi><mo>=</mo><mi>p</mi><msub><mi>K</mi><mi>a</mi></msub><mo>+</mo><mi>log</mi><mfrac><mrow><Cr e="A⁻"/></mrow><mrow><Cr e="AH"/></mrow></mfrac></Formule>;
const pKa = <>p<em>K</em><sub>a</sub></>;
const mm = x => `${nbf(x, Number.isInteger(x) ? 0 : 1)}${NB}mmol`;
// L'équation de la réaction, toujours visible : acide ajouté (sens < 0), base ajoutée (sens > 0), ou couple seul
const Equation = ({ c, sens = 0 }) => { const ah = <span style={{ color: CAH }}>{c.AH}</span>, a = <span style={{ color: CA }}>{c.A}</span>; return (
  <div style={{ fontSize: 17, fontWeight: 700, color: KIT.txt, textAlign: 'center', padding: '6px 8px', background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 10, lineHeight: 1.5 }}>
    {sens < 0 ? <><span style={{ whiteSpace: 'nowrap' }}>{a} + <span style={{ color: ROUGE }}>H₃O⁺</span></span> <span style={{ whiteSpace: 'nowrap' }}>→ {ah} + H₂O</span></> : sens > 0 ? <><span style={{ whiteSpace: 'nowrap' }}>{ah} + <span style={{ color: VIOLET }}>HO⁻</span></span> <span style={{ whiteSpace: 'nowrap' }}>→ {a} + H₂O</span></> : <><span style={{ whiteSpace: 'nowrap' }}>{ah} + H₂O</span> <span style={{ whiteSpace: 'nowrap' }}>⇌ {a} + H₃O⁺</span></>}
  </div>); };

export function SimulationTamponStl() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [sTa, nTa] = useCompteurDefi(), [sAj, nAj] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [parcBrut, setParc] = useEtatPersistant('tampon-stl-parcours-v2', 1), parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [verse, setVerse] = useState({}), [aL, setAL] = useState(0), [vG, setVG] = useState(80);
  const tg = useHorloge(enGuide || enDefi, `guide${mode}${parc}-${guide.etape}`, 1.3);
  const verser = id => setVerse(o => ({ ...o, [id]: tg })), goutte = id => verse[id] !== undefined && tg - verse[id] < 1.6;
  const P1 = [
    { id: 'eau', titre: 'De l’eau et un peu d’acide',
      texte: <>Un bécher contient 100{NB}mL d’eau pure et quelques gouttes d’<strong>indicateur universel</strong>, dont la couleur dépend du pH. On va y ajouter 1{NB}mmol d’ions H₃O⁺ : quelques gouttes d’acide chlorhydrique concentré.</>,
      tache: { type: 'action', ok: verse.eau !== undefined, label: 'Ajouter l’acide', faire: () => verser('eau'), consigne: 'Ajoutez l’acide et regardez le pH.' } },
    { id: 'tampon', titre: 'Le même ajout, dans un tampon',
      texte: <>Le pH de l’eau est passé de 7,00 à <strong>2,00</strong>. L’autre bécher contient 100{NB}mL d’une solution avec 10{NB}mmol d’acide éthanoïque CH₃COOH et 10{NB}mmol de sa <strong>base conjuguée</strong>, l’ion éthanoate CH₃COO⁻.</>,
      tache: { type: 'action', ok: verse.tampon !== undefined, label: 'Ajouter le même acide', faire: () => verser('tampon'), consigne: 'Ajoutez 1 mmol de H₃O⁺ dans la seconde solution.' } },
    { id: 'compare', titre: 'Comparer',
      texte: <>Dans l’eau : de 7,00 à 2,00. Dans l’autre solution : de 4,80 à 4,71. On a pourtant ajouté la même quantité d’acide.</>,
      tache: { type: 'qcm', q: 'Comment décrire cette seconde solution ?', ordreFixe: true, bonne: 1,
        options: ['Elle est neutre et le reste après l’ajout', 'Son pH varie très peu quand on ajoute un acide', 'Son pH augmente quand on ajoute un acide'],
        expl: 'C’est une solution tampon : son pH varie peu quand on lui ajoute un peu d’acide ou un peu de base.', indice: 'Regardez les deux valeurs du pH avant et après l’ajout.' } },
    { id: 'qui', titre: 'Où sont passés les ions H₃O⁺ ?',
      retenirTitre: 'Une solution tampon', retenir: <><SvgCarteDefinition/><ul style={ULS}><li>Elle contient un acide faible et sa base conjuguée, en quantités voisines.</li></ul></>,
      texte: <>Voici les deux réserves de la solution tampon : une boule représente 1{NB}mmol. On ajoute 1{NB}mmol d’ions H₃O⁺.</>,
      tache: { type: 'qcm', q: 'Quelle espèce réagit avec les ions H₃O⁺ ?', ordreFixe: true, bonne: 2,
        options: ['L’acide CH₃COOH', 'L’eau, le solvant', 'La base CH₃COO⁻'],
        expl: 'Une base capte un proton : CH₃COO⁻ + H₃O⁺ → CH₃COOH + H₂O. Presque tous les ions H₃O⁺ ajoutés disparaissent.', indice: 'H₃O⁺ est un acide : il réagit avec une base.' } },
    { id: 'bilanm', titre: 'Le bilan des réserves',
      texte: <>Il y avait 10{NB}mmol de chaque espèce. L’ion éthanoate a réagi avec 1{NB}mmol de H₃O⁺ :<div style={{ margin: '8px 0' }}><Equation c={ETH} sens={-1}/></div>Il reste 9{NB}mmol de CH₃COO⁻.</>,
      tache: { type: 'num', q: 'Quantité de CH₃COOH', unite: 'mmol', vrai: 11, tol: 0.01, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['n(CH₃COOH) = 10 + 1 = 11 mmol.'], pieges: [[9, 'C’est la quantité de CH₃COO⁻ qui diminue. CH₃COOH, lui, est formé.'], [10, 'La réaction forme du CH₃COOH.']],
        expl: '11 mmol : ce qui disparaît d’une réserve passe dans l’autre. Le total reste 20 mmol.', indice: 'Chaque ion CH₃COO⁻ qui réagit donne une molécule CH₃COOH.' } },
    { id: 'base', titre: 'Et si on ajoute une base ?',
      texte: <>On repart du tampon neuf, 10{NB}mmol de chaque espèce. Cette fois, on ajoute 1{NB}mmol d’ions HO⁻ : quelques gouttes de soude.</>,
      tache: { type: 'qcm', q: 'Quelle est la réaction ?', ordreFixe: true, bonne: 0,
        options: ['CH₃COOH + HO⁻ → CH₃COO⁻ + H₂O', 'CH₃COO⁻ + HO⁻ → CH₃COOH + O²⁻', 'CH₃COOH + H₂O → CH₃COO⁻ + H₃O⁺'],
        expl: 'La base HO⁻ réagit avec l’acide du tampon. Le pH passe de 4,80 à 4,89 seulement.', indice: 'HO⁻ est une base : elle réagit avec l’acide de la solution.' } },
    { id: 'limite', titre: 'Jusqu’où ?',
      retenirTitre: 'Comment le tampon résiste', retenir: <><SvgCarteMecanisme/></>,
      texte: <>Le graphique donne le pH du tampon selon la quantité ajoutée : acide vers la gauche, base vers la droite.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>{aL === 0 ? 'Aucun ajout' : `Ajout : ${mm(Math.abs(aL))} de ${aL < 0 ? 'H₃O⁺' : 'HO⁻'}`} · pH = {nbf(T.phTampon({ ...EQ, ajout: aL }), 2)}</div></>,
      tache: { type: 'action', ok: aL <= -11, label: 'Ajouter 12 mmol d’acide', faire: () => setAL(-12), consigne: 'Glissez le point vers la gauche, jusqu’à ce que le tampon ne résiste plus.' } },
    { id: 'epuise', titre: 'Le tampon ne résiste plus',
      texte: <>Le pH s’est effondré à partir de 10{NB}mmol environ d’acide ajouté. Au départ, la solution contenait 10{NB}mmol de CH₃COOH et 10{NB}mmol de CH₃COO⁻.</>,
      tache: { type: 'qcm', q: 'Pourquoi le pH s’effondre-t-il à ce moment ?', ordreFixe: true, bonne: 1,
        options: ['Il n’y a plus d’eau pour diluer l’acide', 'Il ne reste plus d’ions CH₃COO⁻', 'Il ne reste plus de molécules CH₃COOH'],
        expl: 'La réserve de base est épuisée : les ions H₃O⁺ ajoutés ensuite restent en solution, comme dans l’eau pure.', indice: 'Quelle espèce consommait les ions H₃O⁺ ajoutés ?' } },
    { id: 'bilan1', titre: 'Le bilan',
      retenirTitre: 'La limite du tampon', retenir: <><SvgCarteLimite/><ul style={ULS}><li>Plus les réserves sont grandes, plus le tampon encaisse d’acide ou de base.</li></ul></>,
      texte: <>Un tampon résiste parce qu’il contient à la fois une base, qui consomme les ions H₃O⁺, et un acide, qui consomme les ions HO⁻. Votre sang en contient plusieurs : son pH reste voisin de 7,4. Le parcours 2 montre comment <strong>calculer</strong> le pH d’un tampon et le préparer.</>,
      tache: null },
  ];
  const P2 = [
    { id: 'isoler', titre: 'Partir de la constante d’acidité',
      texte: <>Un tampon contient un acide AH et sa base conjuguée A⁻. Leur constante d’acidité relie les concentrations :{F_KA}</>,
      tache: { type: 'qcm', q: 'Que vaut [H₃O⁺] ?', ordreFixe: true, bonne: 2,
        options: ['frac(Kₐ × [A⁻]|[AH])', 'frac([AH]|Kₐ × [A⁻])', 'frac(Kₐ × [AH]|[A⁻])'],
        expl: 'On multiplie les deux côtés par [AH], puis on les divise par [A⁻].', indice: 'Multipliez les deux côtés par [AH]. Il reste à enlever [A⁻].' } },
    { id: 'hender', titre: 'Passer au pH',
      texte: <>On a obtenu :{F_H}On prend « −log » des deux côtés. À gauche, on trouve le pH ; −log <em>K</em><sub>a</sub> donne le {pKa}. Et prendre l’opposé d’un logarithme revient à retourner la fraction.</>,
      tache: { type: 'qcm', q: 'Quelle relation obtient-on ?', ordreFixe: true, bonne: 0,
        options: ['pH = pKₐ + log frac([A⁻]|[AH])', 'pH = pKₐ + log frac([AH]|[A⁻])', 'pH = pKₐ × log frac([A⁻]|[AH])'],
        expl: 'C’est la relation de Henderson-Hasselbalch. S’il y a plus de base A⁻ que d’acide, le pH dépasse le pKₐ : c’est logique.', indice: 'S’il y a beaucoup de base A⁻, le pH doit être grand.' } },
    { id: 'egal', titre: 'Autant d’acide que de base',
      retenirTitre: 'Relation de Henderson-Hasselbalch', retenir: <>{F_HH}<ul style={ULS}><li>AH : l’acide ; A⁻ : sa base conjuguée.</li><li>Dans une même solution, on peut remplacer les concentrations par les quantités de matière.</li></ul></>,
      texte: <>Notre tampon contient 10{NB}mmol de CH₃COOH et 10{NB}mmol de CH₃COO⁻. Le {pKa} du couple vaut 4,8.{F_HH}</>,
      tache: { type: 'num', q: 'pH du tampon', unite: '', vrai: 4.8, tol: 0.005, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['frac([A⁻]|[AH]) = frac(10|10) = 1, et log(1) = 0.', 'pH = 4,8 + 0 = 4,8.'], pieges: [[5.8, 'log(1) vaut 0, pas 1.']],
        expl: 'pH = pKₐ = 4,8 : c’est toujours le cas quand il y a autant d’acide que de base.', indice: 'Les quantités sont égales : le quotient vaut 1, et log(1) = 0.' } },
    { id: 'double', titre: 'Deux fois plus de base',
      texte: <>Un autre tampon contient 5{NB}mmol de CH₃COOH et 10{NB}mmol de CH₃COO⁻. Le {pKa} vaut toujours 4,8.{F_HH}</>,
      tache: { type: 'num', q: 'pH du tampon', unite: '', vrai: 5.101, tol: 0.006, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['pH = 4,8 + log frac(10|5) = 4,8 + log(2) = 4,8 + 0,3 = 5,1.'], pieges: [[4.5, 'Vous avez inversé le quotient : la base A⁻ va au numérateur.'], [6.8, 'Il faut ajouter log(2), et non 2.']],
        expl: 'pH = 5,1 : plus de base, donc un pH un peu au-dessus du pKₐ.', indice: 'log(2) ≈ 0,3.' } },
    { id: 'resiste', titre: 'Quel mélange résiste le mieux ?',
      texte: <>Les deux tampons contiennent 20{NB}mmol en tout. Le vert : 10 et 10. L’orange : 18{NB}mmol de CH₃COOH et 2{NB}mmol de CH₃COO⁻. On ajoute de l’acide, vers la gauche.</>,
      tache: { type: 'qcm', q: 'Pourquoi la courbe orange chute-t-elle plus tôt ?', ordreFixe: true, bonne: 1,
        options: ['Il contient trop peu d’acide au départ', 'Sa réserve de base est vite épuisée', 'Son pKₐ est plus petit que l’autre'],
        expl: 'Avec 2 mmol de CH₃COO⁻, il ne peut consommer que 2 mmol de H₃O⁺. Un tampon est le plus efficace quand ses deux réserves sont égales, donc quand le pH est voisin du pKₐ.', indice: 'Quelle espèce consomme les ions H₃O⁺ ? Combien y en a-t-il ?' } },
    { id: 'couple', titre: 'Choisir le couple',
      texte: <>Un couple tamponne bien entre {pKa}{NB}−{NB}1 et {pKa}{NB}+{NB}1. On veut un tampon de pH = 7,0, par exemple pour étalonner un pH-mètre. Trois couples sont disponibles.</>,
      tache: { type: 'qcm', q: 'Quel couple faut-il choisir ?', ordreFixe: true, bonne: 2,
        options: ['CH₃COOH / CH₃COO⁻', 'NH₄⁺ / NH₃', 'H₂PO₄⁻ / HPO₄²⁻'],
        expl: 'Son pKₐ, 7,2, est le plus proche de 7,0. Sa zone tampon va de 6,2 à 8,2 : elle contient le pH visé.', indice: 'Cherchez le pKₐ le plus proche de la ligne orange.' } },
    { id: 'preparer', titre: 'Préparer 100 mL à pH 7,0',
      retenirTitre: 'La zone tampon', retenir: <><SvgCarteZone/><ul style={ULS}><li>On choisit un couple dont le {pKa} est proche du pH voulu.</li></ul></>,
      texte: <>On mélange deux solutions de même concentration : l’acide H₂PO₄⁻ et sa base HPO₄²⁻ ({pKa} = 7,2). Le volume total reste 100{NB}mL.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>{100 - vG}{NB}mL d’acide + {vG}{NB}mL de base · pH = {nbf(T.phMelange(vG, PHO.pKa), 2)}</div></>,
      tache: { type: 'action', ok: Math.abs(T.lirePh(T.phMelange(vG, PHO.pKa)) - 7) <= 0.02, label: 'Régler pour moi', faire: () => setVG(39), consigne: 'Glissez le niveau de la base pour obtenir pH = 7,0 (entre 6,98 et 7,02).' } },
    { id: 'plus', titre: 'Plus d’acide ou plus de base ?',
      texte: <>Pour un pH de 7,0, il a fallu environ 61{NB}mL d’acide et 39{NB}mL de base. Le {pKa} du couple vaut 7,2.</>,
      tache: { type: 'qcm', q: 'Et pour préparer un tampon de pH = 7,5 ?', ordreFixe: true, bonne: 0,
        options: ['Il faut plus de base que d’acide', 'Il faut plus d’acide que de base', 'Il faut autant d’acide que de base'],
        expl: 'Le pH voulu est supérieur au pKₐ : le logarithme doit être positif, donc la base doit être majoritaire.', indice: 'Comparez 7,5 au pKₐ.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Pour préparer un tampon :
        <ol style={{ ...ULS, margin: '6px 0' }}><li>choisir un couple de {pKa} proche du pH voulu ;</li><li>mélanger l’acide et sa base conjuguée : plus de base pour un pH supérieur au {pKa}, plus d’acide sinon ;</li><li>contrôler au pH-mètre.</li></ol>
        En exploration, malmenez les tampons de votre choix.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? P1 : P2, idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]) || !!(guide.verifs && guide.verifs[idx] && ETAPES[idx].tache && guide.reps[idx] === ETAPES[idx].tache.bonne);
  const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
  const eq = (c, sens) => !etroit && <Equation key="e" c={c} sens={sens}/>;
  const bE = a => ({ nom: 'eau pure', sous: '100 mL', ph: T.phEau(a) }), bT = (a, r = EQ, nom = 'solution tampon') => ({ nom, sous: '100 mL', ph: T.phTampon({ ...r, ajout: a }) });
  const ajoutS = (bechers, ajout, o = {}) => <div key="a"><SceneAjout bechers={bechers} ajout={ajout} t={tg} etroit={etroit} {...o}/></div>;
  const res = (ajout, o = {}) => <div key="r"><SceneReserves couple={ETH} nAH={10} nA={10} ajout={ajout} t={tg} etroit={etroit} {...o}/></div>;
  const courbeT = { nom: 'tampon', coul: CA, f: a => T.phTampon({ ...EQ, ajout: a }), place: [6.4, 7.2] };
  const C2 = { nom: '18 et 2', coul: '#c2410c', f: a => T.phTampon({ nAH: 18, nA: 2, pKa: 4.8, ajout: a }), place: [8, 3.1] };
  const sceneP1 = () => {
    if (idE === 'eau') { const v = verse.eau !== undefined; return pile(ajoutS([bE(v ? -1 : 0)], v ? -1 : 0, { reactif: -1, goutte: goutte('eau') })); }
    if (idE === 'tampon') { const v = verse.tampon !== undefined; return pile(eq(ETH), ajoutS([bE(-1), bT(v ? -1 : 0)], v ? -1 : 0, { reactif: -1, goutte: goutte('tampon') })); }
    if (idE === 'compare') return pile(eq(ETH), ajoutS([bE(-1), bT(-1)], -1));
    if (idE === 'qui') return pile(reussie && eq(ETH, -1), res(-1, reussie ? {} : { nAH: 10, nA: 10, ajout: 0 }));
    if (idE === 'bilanm') return pile(eq(ETH, -1), reussie ? res(-1) : res(0));
    if (idE === 'base') return pile(reussie && eq(ETH, 1), res(reussie ? 1 : 0), reussie && !etroit && ajoutS([bE(1), bT(1)], 1));
    if (idE === 'limite') return pile(<div key="c"><CourbeAjout courbes={[courbeT]} ajout={aL} setAjout={setAL} etroit={etroit} invite={aL === 0}/></div>, !etroit && res(aL));
    if (idE === 'epuise') return pile(<div key="c"><CourbeAjout courbes={[courbeT]} ajout={-12} etroit={etroit}/></div>, reussie && !etroit && res(-12));
    return pile(res(-3), !etroit && ajoutS([bE(-3), bT(-3)], -3));
  };
  const sceneP2 = () => {
    if (idE === 'isoler' || idE === 'hender') return pile(eq(ETH), res(0));
    if (idE === 'egal') return pile((!etroit || !reussie) && res(0), reussie && ajoutS([bT(0)], 0));
    if (idE === 'double') { const r = { nAH: 5, nA: 10, pKa: 4.8 }; return pile(<div key="r"><SceneReserves couple={ETH} nAH={5} nA={10} t={tg} etroit={etroit}/></div>, reussie && !etroit && ajoutS([bT(0, r)], 0)); }
    if (idE === 'resiste') return pile(<div key="c"><CourbeAjout courbes={[{ ...courbeT, nom: '10 et 10' }, C2]} etroit={etroit}/></div>);
    if (idE === 'couple') return pile(<div key="s"><SceneCouples cible={7} montre={reussie ? ['phos'] : []} etroit={etroit}/></div>);
    if (idE === 'preparer') return pile(eq(PHO), <div key="m"><SceneMelange couple={PHO} vB={vG} setVB={setVG} etroit={etroit} invite={vG === 80}/></div>);
    return pile(eq(PHO), <div key="m"><SceneMelange couple={PHO} vB={idE === 'plus' && reussie ? 66 : 39} etroit={etroit}/></div>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('ajout'), [xa, setXa] = useState({ couple: 'etha', nAH: 10, nA: 10, ajout: 0 }), [xp, setXp] = useState({ couple: 'phos', vB: 50 }), [bouge, setBouge] = useState(false), [tV, setTV] = useState(-9);
  const tx = useHorloge(enExplore, `explore-${vue}`, 1.3), cX = T.COUPLES[xa.couple], rX = T.reserves(xa), phX = T.phTampon({ ...xa, pKa: cX.pKa });
  const majA = f => { setBouge(true); if (f.ajout !== undefined && f.ajout !== 0) setTV(tx); setXa(o => ({ ...o, ...f })); };
  const choixCouple = (valeur, agir) => <label style={{ ...lbl, fontWeight: 700 }}>Couple<select value={valeur} onChange={ev => agir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(T.COUPLES).map(([k, c]) => <option key={k} value={k}>{c.AH} / {c.A} (pKa {nbf(c.pKa, 1)})</option>)}</select></label>;
  const curseur = (nom, v, min, max, pas, agir, texte) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom} : {texte}<input type="range" aria-label={nom} min={min} max={max} step={pas} value={v} onChange={ev => agir(+ev.target.value)} style={{ width: '100%', minHeight: 36 }}/></label>;
  const exploAjout = () => (
    <div className="tp-ex">
      <div className="tp-col">
        <div><CourbeAjout courbes={[{ nom: 'tampon', coul: CA, f: a => T.phTampon({ ...xa, pKa: cX.pKa, ajout: a }), place: [-4.5, cX.pKa + 1.3] }, { nom: 'eau pure', coul: '#64748b', f: T.phEau, place: [-4.5, 2] }]} ajout={xa.ajout} setAjout={ajout => majA({ ajout })} bande={[cX.pKa - 1, cX.pKa + 1]} etroit={etroit} invite={!bouge}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Glissez le point : acide vers la gauche, base vers la droite.</div>
        <div><SceneAjout bechers={[bE(xa.ajout), { nom: 'tampon', sous: '100 mL', ph: phX }]} ajout={xa.ajout} goutte={tx - tV < 1.2} t={tx} etroit={etroit}/></div>
      </div>
      <div className="tp-col">
        <Equation c={cX} sens={xa.ajout}/>
        <div><SceneReserves couple={cX} nAH={xa.nAH} nA={xa.nA} ajout={xa.ajout} t={tx} etroit={etroit}/></div>
        <div style={{ ...styleBoite, display: 'grid', gap: 8 }}>{choixCouple(xa.couple, couple => majA({ couple }))}{curseur(`Quantité de ${cX.AH}`, xa.nAH, 1, 12, 1, nAH => majA({ nAH }), mm(xa.nAH))}{curseur(`Quantité de ${cX.A}`, xa.nA, 1, 12, 1, nA => majA({ nA }), mm(xa.nA))}</div>
        <div style={styleBoite} role="status"><LigneMesure nom="pH du tampon" valeur={nbf(phX, 2)} couleur={CA}/><LigneMesure nom="pH de l’eau pure" valeur={nbf(T.phEau(xa.ajout), 2)} couleur="#475569"/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{rX.exces > 0 ? 'Une réserve est épuisée : le tampon ne résiste plus.' : Math.abs(phX - cX.pKa) > 1 ? 'Le pH est sorti de la zone tampon : le prochain ajout le fera varier plus vite.' : 'Les deux réserves sont encore là : le pH varie peu.'}</div></div>
      </div>
    </div>);
  const cP = T.COUPLES[xp.couple], phP = T.phMelange(xp.vB, cP.pKa), majP = f => { setBouge(true); setXp(o => ({ ...o, ...f })); };
  const exploPrepa = () => (
    <div className="tp-ex">
      <div className="tp-col">
        <div><SceneMelange couple={cP} vB={xp.vB} setVB={vB => majP({ vB })} etroit={etroit} invite={!bouge}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Glissez le niveau de la base : le volume total reste 100{NB}mL.</div>
      </div>
      <div className="tp-col">
        <Equation c={cP}/>
        <div style={styleBoite}>{choixCouple(xp.couple, couple => majP({ couple }))}</div>
        <div style={styleBoite} role="status"><LigneMesure nom={`Solution de ${cP.AH}`} valeur={`${100 - xp.vB}${NB}mL`} couleur={CAH}/><LigneMesure nom={`Solution de ${cP.A}`} valeur={`${xp.vB}${NB}mL`} couleur={CA}/><LigneMesure nom="pKa du couple" valeur={nbf(cP.pKa, 1)}/><LigneMesure nom="pH du mélange" valeur={nbf(phP, 2)} couleur={BLEU}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{Math.abs(phP - cP.pKa) > 1 ? 'Hors de la zone tampon : une des deux réserves est trop petite.' : xp.vB === 50 ? 'Autant d’acide que de base : pH = pKa.' : `Plus ${xp.vB > 50 ? 'de base' : 'd’acide'} : le pH est ${xp.vB > 50 ? 'au-dessus' : 'au-dessous'} du pKa.`}</div></div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('tampon'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ g, d: T.nouveauDefiTampon(g), rep: '', choix: '', vB: 50, verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const maj = f => setDefi(o => ({ ...o, ...f, verifie: false }));
  const g = defi && defi.g, d = defi && defi.d, cD = d && T.COUPLES[d.couple], cE = defi && defi.choix && T.COUPLES[defi.choix], vraiA = g === 'ajout' ? T.reponseDefiAjout(d) : null, rD = g === 'ajout' ? T.reserves(d) : null;
  const vPrepa = g === 'tampon' ? Array.from({ length: 99 }, (_, i) => i + 1).reduce((b, v) => (Math.abs(T.phMelange(v, d.pKa) - d.cible) < Math.abs(T.phMelange(b, d.pKa) - d.cible) ? v : b), 50) : null;
  const verifier = () => {
    let ok, msg;
    if (g === 'tampon') {
      const ph = cE && T.lirePh(T.phMelange(defi.vB, cE.pKa)); ok = !!cE && defi.choix === d.couple && Math.abs(ph - d.cible) <= T.TOL_PREPA;
      msg = ok ? `✓ Réussi : pH = ${nbf(ph, 2)} avec un couple bien choisi.` : !cE ? 'Choisissez d’abord un couple.' : defi.choix !== d.couple ? `Ce couple a un pKa de ${nbf(cE.pKa, 1)}, trop loin du pH visé : il tamponnerait mal.` : `Le bon couple, mais le pH est trop ${ph > d.cible ? 'grand : diminuez' : 'petit : augmentez'} le volume de base.`;
    } else {
      const x = lireNombre(defi.rep), pres = v => isFinite(x) && Math.abs(x - v) <= 0.05; ok = pres(vraiA);
      msg = ok ? `✓ Juste : pH = ${nbf(vraiA, 2)}.` : !isFinite(x) ? 'Écrivez un nombre, par exemple 4,65.' : pres(2 * d.pKa - vraiA) ? `Le bon écart, mais du mauvais côté : ${d.ajout < 0 ? 'un acide fait baisser le pH' : 'une base fait augmenter le pH'}.` : pres(d.pKa) ? 'C’est le pH avant l’ajout : les deux quantités ont changé.' : 'Calculez d’abord les deux nouvelles quantités, puis leur quotient.';
    }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (g === 'tampon' ? nTa : nAj)(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['tampon', 'Préparer un tampon'], ['ajout', 'pH après un ajout']].map(([k, l]) => <button key={k} type="button" onClick={() => choisirDefi(k)} aria-pressed={typeDefi === k} style={stylePetitBouton(typeDefi === k, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {g === 'tampon' ? <>un tampon de pH = {nbf(d.cible, 1)}</> : 'quel sera le pH après l’ajout ?'}</div>
    {g === 'tampon' ? <div style={{ ...lbl, marginBottom: 8, display: 'grid', gap: 8 }}><div>Préparez 100{NB}mL de solution tampon de pH = <strong>{nbf(d.cible, 1)}</strong> (à 0,05 près). Choisissez le couple, puis glissez le niveau de la base.</div>
      <label style={{ fontWeight: 700 }}>Couple <select aria-label="Couple" value={defi.choix} onChange={ev => maj({ choix: ev.target.value })} style={{ ...champ, maxWidth: '100%' }}><option value="">choisir</option>{Object.entries(T.COUPLES).map(([k, c]) => <option key={k} value={k}>{c.AH} / {c.A} (pKa {nbf(c.pKa, 1)})</option>)}</select></label>
      {cE && <div style={{ fontWeight: 700 }}>{100 - defi.vB}{NB}mL d’acide + {defi.vB}{NB}mL de base · pH = {nbf(T.phMelange(defi.vB, cE.pKa), 2)}</div>}</div>
      : <div style={{ ...lbl, marginBottom: 8 }}>Un tampon contient {mm(d.nAH)} de {cD.AH} et {mm(d.nA)} de {cD.A} ({pKa} = {nbf(d.pKa, 1)}). On ajoute <strong>{mm(Math.abs(d.ajout))} d’ions {d.ajout < 0 ? 'H₃O⁺' : 'HO⁻'}</strong>, sans changer le volume. Donnez le pH avec deux décimales.<div style={{ margin: '8px 0' }}><Equation c={cD} sens={d.ajout}/></div>
        <label style={{ fontWeight: 700 }}>pH = <input inputMode="decimal" aria-label="pH après l’ajout" value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} style={{ ...champ, width: 110 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/></label></div>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{g === 'tampon' ? <>Prenez le couple dont le {pKa} est le plus proche du pH voulu. pH plus grand que le {pKa} : plus de base que d’acide. pH plus petit : l’inverse.</> : <>{d.ajout < 0 ? 'A⁻ diminue et AH augmente' : 'AH diminue et A⁻ augmente'} de la quantité ajoutée. Puis pH = {pKa} + log <Frac haut="n(A⁻)" bas="n(AH)"/>.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(g)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && (g === 'tampon' ? !!cE : !!defi.rep.trim())} key={defi.msg}>
      {g === 'tampon' ? <div>Le {pKa} le plus proche de {nbf(d.cible, 1)} est {nbf(d.pKa, 1)} : couple {cD.AH} / {cD.A}. Il faut environ <strong>{100 - vPrepa}{NB}mL</strong> d’acide et <strong>{vPrepa}{NB}mL</strong> de base.</div>
        : <div>n(A⁻) = {d.nA} {d.ajout < 0 ? '−' : '+'} {Math.abs(d.ajout)} = {mm(rD.nA)} et n(AH) = {d.nAH} {d.ajout < 0 ? '+' : '−'} {Math.abs(d.ajout)} = {mm(rD.nAH)}. pH = {nbf(d.pKa, 1)} + log <Frac haut={rD.nA} bas={rD.nAH}/> = <strong>{nbf(vraiA, 2)}</strong>.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => d && (g === 'tampon' ? pile(<div key="c"><SceneCouples cible={d.cible} etroit={etroit}/></div>, cE && <div key="m"><SceneMelange couple={cE} vB={defi.vB} setVB={vB => maj({ vB })} etroit={etroit} invite={defi.vB === 50}/></div>)
    : pile(<div key="r"><SceneReserves couple={cD} nAH={d.nAH} nA={d.nA} ajout={defi.verifie && defi.ok ? d.ajout : 0} t={tg} etroit={etroit}/></div>, defi.verifie && defi.ok && <div key="a"><SceneAjout bechers={[{ nom: 'tampon', sous: '100 mL', ph: vraiA }]} ajout={d.ajout} t={tg} etroit={etroit}/></div>));

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Solutions</strong> : 100{NB}mL, à 25{NB}°C. L’acide ou la base ajoutés sont assez concentrés pour que le volume ne change presque pas.</li>
      <li><strong>pH</strong> : calculé avec tous les ions présents, ceux de l’eau compris. On confond activités et concentrations : un vrai tampon phosphate à 0,10{NB}mol/L aurait un pH un peu plus petit que celui calculé ici.</li>
      <li><strong>Relation de Henderson-Hasselbalch</strong> : elle suppose que les quantités d’acide et de base sont celles que l’on a introduites. C’est vrai tant qu’aucune des deux réserves n’est presque vide.</li>
      <li><strong>Zone {pKa} ± 1</strong> : règle pratique. À la limite, une espèce est dix fois plus abondante que l’autre.</li>
      <li><strong>Réserves</strong> : une boule vaut 1{NB}mmol. La réaction avec l’acide fort ou la base forte est considérée comme totale.</li>
      <li><strong>Couleurs</strong> : teintes approchées d’un indicateur universel.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button type="button" onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : prévoir et préparer</button>}
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .tp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .tp-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .tp-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .tp-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .tp-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .tp-ex > *, .tp-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>La solution tampon</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      {!enExplore && <div className="tp-l1">
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={l} type="button" onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours key={parc} rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${g}`} etat={g === 'tampon' ? sTa : sAj}/></div> : <div/>}
        <div>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['ajout', 'Ajouter un acide ou une base'], ['prepa', 'Préparer un tampon']]}/></div>
        {vue === 'ajout' ? exploAjout() : exploPrepa()}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{vue === 'ajout' ? <>
            <li>Avec 3{NB}mmol de chaque espèce, à partir de quel ajout le tampon ne résiste-t-il plus ?</li>
            <li>Comment composer un tampon qui résiste surtout aux bases ?</li>
            <li>Changez de couple sans toucher aux quantités : qu’est-ce qui change sur la courbe ?</li></> : <>
            <li>Quel volume de base donne un pH égal au {pKa} ? Est-ce le même pour les trois couples ?</li>
            <li>Que se passe-t-il quand il ne reste que quelques millilitres de base ?</li>
            <li>Comment préparer un tampon de pH 9,0 ?</li></>}
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_HH}<ul style={ULS}><li>La base du tampon consomme les ions H₃O⁺, l’acide consomme les ions HO⁻.</li><li>Le tampon résiste bien entre {pKa}{NB}−{NB}1 et {pKa}{NB}+{NB}1.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
