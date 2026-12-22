import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1PileModele";
import { Equation, VITESSE, VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneContact, ScenePile, DeuxLoupes, SceneLigne, SvgCarteEspeces, SvgCartePile, SvgCarteSens, SvgCarteEquation, SvgCarteSerie } from "./Sti1PileScenes";

// ====================================================
// SIM 477 — « Pile : du transfert d'électrons au courant électrique » (première STI2D, « Oxydo-réduction, corrosion des matériaux, piles »).
//  Capacités et modèle : en-tête de sti1PileModele.js. Les piles Daniell d'un télégraphe : même réaction, au contact ou par le fil.
//  Notations (ordre d'apparition) : e⁻ (électron), U (tension à vide, V), I (courant).
// ====================================================
const { NB, nbf, METAUX, PILES } = M;
const SIM_ID = 477, CLE = 'sti1-pile-p1';
declarerDefis(SIM_ID, [['especes', 'Retrouver l’oxydant et le réducteur'], ['equation', 'Écrire l’équation de la réaction'], ['polarite', 'Trouver les pôles au voltmètre']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLOC = { background: '#fff', border: `1.5px solid ${KIT.bord}`, borderRadius: 12, padding: '6px 10px' };
const EQ_ZC = M.equation('zn', 'cu');
const F_SERIE = <Formule><mi>U</mi><mo>=</mo><msub><mi>U</mi><mn>1</mn></msub><mo>+</mo><msub><mi>U</mi><mn>2</mn></msub><mo>+</mo><msub><mi>U</mi><mn>3</mn></msub><mo>+</mo><msub><mi>U</mi><mn>4</mn></msub></Formule>;

// Téléphone, schéma collé en bas : place pour l'équation et la légende, et pour le bouton « Replier » à droite de l'équation
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-pile) { max-height: 46vh; } [data-scene-haut] .sp-pile [data-equation] { padding-right: 94px !important; } [data-scene-haut] .sp-pile [data-equation] > span { font-size: 15px !important; } }';

// L'équation de la réaction, au-dessus de la scène dès qu'elle est trouvée
const Bandeau = ({ eq }) => <div data-equation="1" style={{ ...BLOC, borderColor: VERT, textAlign: 'center', padding: '4px 8px' }}><Equation eq={eq}/></div>;
// Réglage par − et + (nombre d'électrons, multiplicateur)
const Pas = ({ nom, v, set, min = 1, max = 6 }) => (
  <span role="group" aria-label={nom} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
    <button type="button" aria-label={`Diminuer : ${nom}`} disabled={v <= min} onClick={() => set(v - 1)} style={{ ...stylePetitBouton(false, BLEU), minWidth: 44, minHeight: 44, fontSize: 19, opacity: v <= min ? 0.4 : 1 }}>−</button>
    <strong aria-live="polite" style={{ minWidth: 30, textAlign: 'center', fontSize: 18 }}>{v}</strong>
    <button type="button" aria-label={`Augmenter : ${nom}`} disabled={v >= max} onClick={() => set(v + 1)} style={{ ...stylePetitBouton(false, BLEU), minWidth: 44, minHeight: 44, fontSize: 19, opacity: v >= max ? 0.4 : 1 }}>+</button>
  </span>);
const Points = ({ n }) => <span aria-hidden="true" style={{ whiteSpace: 'nowrap' }}>{Array.from({ length: n }, (_, i) => <span key={i} style={{ display: 'inline-block', width: 13, height: 13, borderRadius: 7, background: VERT, marginRight: 3, verticalAlign: -1 }}/>)}</span>;
// Constructeur d'équation : deux demi-équations, leurs multiplicateurs ; aide : compte des électrons cédés et captés
function Constructeur({ red, ox, a, b, setA, setB, aide = true }) {
  const cedes = a * METAUX[red].z, captes = b * METAUX[ox].z;
  const ligne = (nom, eq, v, set, c) => <div style={{ ...BLOC, borderColor: c, marginBottom: 6 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}><strong style={{ fontSize: 13.5, color: c }}>{nom}</strong><span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 15 }}>×{NB}<Pas nom={`multiplicateur, ${nom}`} v={v} set={set}/></span></div>
    <Equation eq={eq} taille={16}/></div>;
  return (<div style={{ marginTop: 8 }}>
    {ligne('oxydation', M.oxydation(red, aide ? a : 1), a, setA, ORANGE)}
    {ligne('réduction', M.reduction(ox, aide ? b : 1), b, setB, BLEU)}
    {aide && <div role="status" style={{ ...lbl, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 10, alignItems: 'center' }}><span>électrons cédés</span><span><Points n={cedes}/> {cedes}</span><span>électrons captés</span><span><Points n={captes}/> {captes}</span></div>}
  </div>);
}

export function SimulationPileSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviE, noterE] = useCompteurDefi(), [suiviQ, noterQ] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [nE, setNE] = useState(1), [mA, setMA] = useState(1), [mB, setMB] = useState(1), [paroiG, setParoiG] = useState('poreuse'), [borneG, setBorneG] = useState('g');
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 5.8);
  const mg = M.manipulateur(tg), phG = mg.ferme * VITESSE;
  const qG = 2 - nE, chargeTxt = q => (q === 0 ? '0' : q > 0 ? `+${q}` : `−${-q}`);
  const deuxDemi = <div style={{ ...BLOC, margin: '8px 0' }}><div><Equation eq={M.oxydation('zn')} taille={16}/></div><div><Equation eq={M.reduction('cu')} taille={16}/></div></div>;
  const ETAPES = [
    { id: 'reel', titre: 'Un télégraphe et ses piles',
      texte: <>Vers 1850, les messages voyagent d’une ville à l’autre par le <strong>télégraphe électrique</strong>. Dans la ville A, on appuie sur le <strong>manipulateur</strong>. Dans la ville B, le <strong>récepteur</strong> claque. L’énergie vient d’une rangée de <strong>piles</strong>, inventées par John Daniell en 1836.</>,
      tache: { type: 'qcm', q: 'Observez la ligne. Quand le récepteur claque-t-il ?', ordreFixe: true, bonne: 1,
        options: ['Quand le manipulateur est relevé : le circuit est fermé', 'Quand le manipulateur est abaissé : le circuit est fermé', 'Tout le temps, car les piles restent toujours reliées à la ligne'],
        expl: 'Le manipulateur est un interrupteur. Abaissé, il ferme le circuit : un courant passe et le récepteur claque. D’où vient ce courant ? C’est ce que nous allons chercher dans la pile.',
        indice: 'Regardez en même temps le manipulateur et le mot « clac ».' } },
    { id: 'contact', titre: 'D’abord, une plaque de zinc dans un bécher',
      texte: <>La pile de Daniell contient du zinc, du cuivre et leurs ions. Commençons par une expérience plus simple. On plonge une plaque de <strong>zinc</strong>, un métal gris, dans une solution d’ions cuivre <strong>Cu²⁺</strong>. Ce sont ces ions qui la colorent en bleu. Le <strong>cuivre</strong> métallique Cu, lui, est rouge.</>,
      tache: { type: 'qcm', q: 'D’après les couleurs, que s’est-il passé ?', ordreFixe: true, bonne: 2,
        options: ['Du zinc s’est déposé sur la plaque, les ions Cu²⁺ sont restés', 'La plaque de zinc a rouillé, les ions Cu²⁺ n’ont pas réagi', 'Du cuivre métallique s’est formé, des ions Cu²⁺ ont disparu'],
        expl: 'Le dépôt rouge est du cuivre Cu. La solution pâlit : il y a moins d’ions Cu²⁺. Un test montre aussi que des ions zinc Zn²⁺ sont apparus.',
        indice: 'Quelle espèce est rouge ? Quelle espèce rend la solution bleue ?' } },
    { id: 'transfert', titre: 'À la surface du zinc',
      texte: <>La loupe montre ce que l’on ne peut pas voir : un atome de zinc et un ion cuivre qui se touchent. Les <strong>électrons</strong>, notés e⁻, portent chacun une charge négative. Ils sont dessinés en vert.</>,
      tache: { type: 'qcm', q: 'Que montre la loupe ?', ordreFixe: true, bonne: 0,
        options: ['L’atome Zn cède deux électrons, l’ion Cu²⁺ les capte', 'L’ion Cu²⁺ cède deux électrons, l’atome Zn les capte', 'L’atome Zn et l’ion Cu²⁺ se séparent sans échanger d’électrons'],
        expl: 'L’atome Zn perd deux charges négatives : il devient l’ion Zn²⁺ et part dans la solution. L’ion Cu²⁺ les reçoit : il devient un atome de cuivre Cu, qui se dépose. C’est un transfert d’électrons.',
        indice: 'Suivez les deux boules vertes : d’où partent-elles, où arrivent-elles ?' } },
    { id: 'especes', titre: 'Réducteur et oxydant',
      texte: <>Une réaction avec transfert d’électrons est une réaction d’<strong>oxydo-réduction</strong>. Deux <strong>espèces chimiques</strong> y participent :<ul style={ULS}><li>le <strong>réducteur</strong> cède des électrons ;</li><li>l’<strong>oxydant</strong> capte des électrons.</li></ul></>,
      tache: { type: 'qcm', q: 'Dans ce bécher, quel est l’oxydant ?', ordreFixe: true, bonne: 1,
        options: ['Le zinc Zn, car il cède des électrons', 'L’ion cuivre Cu²⁺, car il capte des électrons', 'Le cuivre Cu, car il se dépose sur la plaque de zinc'],
        expl: 'L’oxydant est l’ion Cu²⁺. Le réducteur est le zinc Zn. Le cuivre Cu est le produit formé.',
        indice: 'L’oxydant capte. Quelle espèce reçoit les boules vertes ?' } },
    { id: 'transformations', titre: 'Oxydation et réduction',
      texte: <>Oxydant et réducteur sont des <strong>espèces</strong>. Oxydation et réduction sont des <strong>transformations</strong> :<ul style={ULS}><li>une <strong>oxydation</strong> est une perte d’électrons ;</li><li>une <strong>réduction</strong> est un gain d’électrons.</li></ul>On a vu que le zinc Zn est le réducteur.</>,
      tache: { type: 'qcm', q: 'Que subit le réducteur Zn ?', ordreFixe: true, bonne: 2,
        options: ['Une réduction : il est réduit', 'Une réduction : il est oxydé', 'Une oxydation : il est oxydé'],
        expl: 'Le réducteur cède des électrons, donc il en perd : il subit une oxydation, il est oxydé. C’est la confusion la plus fréquente. De même, l’oxydant Cu²⁺ est réduit.',
        indice: 'Le zinc gagne-t-il ou perd-il des électrons ?' } },
    { id: 'demi1', titre: 'Le couple du cuivre et sa demi-équation',
      retenirTitre: 'Réducteur et oxydant', retenir: <SvgCarteEspeces/>,
      texte: <>L’ion Cu²⁺ et le métal Cu se transforment l’un en l’autre : ils forment un <strong>couple oxydant/réducteur</strong>, noté <strong>Cu²⁺/Cu</strong>, l’oxydant en premier. Sa <strong>demi-équation électronique</strong> s’écrit avec le signe = . La charge doit être la même des deux côtés.
        <div style={{ ...BLOC, margin: '8px 0', textAlign: 'center' }}><Equation eq={{ g: [[1, 'Cu²⁺', 'aq'], [nE, 'e⁻']], d: [[1, 'Cu', 's']] }} fleche="="/>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14.5 }}>nombre d’électrons <Pas nom="nombre d’électrons" v={nE} set={setNE} max={4}/></div>
          <div role="status" style={{ fontSize: 14.5, fontWeight: 700, color: qG === 0 ? VERT : ORANGE }}>charge à gauche : {chargeTxt(qG)} ; charge à droite : 0</div></div></>,
      tache: { type: 'action', ok: nE === 2, consigne: nE === 2 ? 'Deux électrons : la charge est nulle des deux côtés, et il y a un élément cuivre de chaque côté.' : 'Réglez le nombre d’électrons pour que la charge soit la même des deux côtés.' } },
    { id: 'demi2', titre: 'La demi-équation du zinc',
      texte: <>L’autre couple est <strong>Zn²⁺/Zn</strong>. Quand on connaît le sens de la transformation, on remplace le signe = par une flèche. Pour le cuivre : <div style={{ margin: '4px 0' }}><Equation eq={M.reduction('cu')} taille={16}/></div>Dans le bécher, le zinc Zn disparaît et des ions Zn²⁺ se forment.</>,
      tache: { type: 'qcm', q: 'Quelle demi-équation traduit la transformation du zinc ?', ordreFixe: true, bonne: 0,
        options: [M.texte(M.oxydation('zn')), `Zn(s) + 2${NB}e⁻ → Zn²⁺(aq)`, `Zn²⁺(aq) + 2${NB}e⁻ → Zn(s)`],
        expl: 'Le zinc métallique cède deux électrons : ils sont du côté des produits. La charge est nulle à gauche, et +2 − 2 = 0 à droite.',
        indice: 'Le zinc est oxydé : de quel côté de la flèche sont les électrons cédés ?' } },
    { id: 'somme', titre: 'L’équation de la réaction',
      texte: <>Les deux transformations ont lieu en même temps. On additionne les deux demi-équations :{deuxDemi}Les électrons cédés par le zinc sont exactement ceux que captent les ions Cu²⁺ : <strong>aucun électron ne reste dans le bilan</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle est l’équation de la réaction ?', ordreFixe: true, bonne: 1,
        options: [`Zn(s) + Cu²⁺(aq) + 2${NB}e⁻ → Zn²⁺(aq) + Cu(s)`, M.texte(EQ_ZC), 'Zn²⁺(aq) + Cu(s) → Zn(s) + Cu²⁺(aq)'],
        expl: 'On écrit à gauche tout ce qui disparaît, à droite tout ce qui se forme. Les deux électrons sont des deux côtés de la flèche : ils se simplifient.',
        indice: 'Additionnez les membres de gauche, puis ceux de droite, et supprimez ce qui est présent des deux côtés.' } },
    { id: 'separer', titre: 'Pourquoi le bécher ne fait pas marcher le télégraphe',
      texte: <>Des électrons sont bien transférés dans ce bécher. Pourtant, on ne peut pas s’en servir : l’énergie libérée ne fait que <strong>chauffer</strong> un peu la solution.</>,
      tache: { type: 'qcm', q: 'Pourquoi n’obtient-on aucun courant dans un fil ?', ordreFixe: true, bonne: 2,
        options: ['Les électrons restent dans le zinc, la réaction ne les libère pas', 'Les électrons se promènent dans la solution avant de disparaître', 'Les électrons passent directement du zinc aux ions qui le touchent'],
        expl: 'Contact direct, transfert direct. L’idée de la pile : séparer le zinc des ions Cu²⁺. Le seul chemin qui reste aux électrons est le fil, et le télégraphe fonctionne. La réaction, elle, est la même.',
        indice: 'Revoyez la loupe : le zinc et l’ion Cu²⁺ sont-ils éloignés quand les électrons passent ?' } },
    { id: 'paroi', titre: 'Le rôle de la paroi poreuse',
      texte: <>Voici la pile, coupée en deux. Sur l’établi, un récepteur sensible fonctionne avec une seule pile. Entre les deux solutions se trouve un vase en <strong>terre poreuse</strong>. Remplacez-le et observez le récepteur, le fil et les ions.
        <div style={{ marginTop: 8 }}><Seg label="Entre les deux solutions" valeur={paroiG} onChange={setParoiG} options={[['poreuse', 'terre poreuse'], ['verre', 'verre étanche'], ['aucune', 'rien']]}/></div></>,
      tache: { type: 'qcm', q: 'À quoi sert la paroi de terre poreuse ?', ordreFixe: true, bonne: 0,
        options: ['Elle laisse passer des ions, ce qui ferme le circuit', 'Elle laisse passer des électrons, ce qui ferme le circuit', 'Elle bloque tous les ions, ce qui protège le zinc'],
        expl: 'Dans le fil circulent des électrons ; dans les solutions et la paroi, des ions. Avec du verre, les ions sont bloqués : le circuit est ouvert. Sans paroi, les ions Cu²⁺ atteignent le zinc, qui se couvre de cuivre : on retrouve le bécher du début.',
        indice: 'Avec la terre poreuse, quelles étiquettes traversent la paroi ?' } },
    { id: 'voltmetre', titre: 'Trouver le pôle + au voltmètre',
      retenirTitre: 'Le circuit d’une pile', retenir: <SvgCartePile/>,
      texte: <>On remplace le télégraphe par un <strong>voltmètre</strong>. Il mesure la <strong>tension à vide</strong> U : celle de la pile quand elle ne débite pas de courant. L’affichage est positif quand la borne <strong>V</strong> (fil rouge) touche le pôle + et la borne <strong>COM</strong> (fil noir) le pôle −.
        <div style={{ marginTop: 8 }}><button type="button" onClick={() => setBorneG(b => (b === 'g' ? 'd' : 'g'))} style={styleBouton(true, BLEU)}><Pic n="refresh"/>Échanger les deux fils</button></div></>,
      tache: { type: 'qcm', q: 'Quel est le pôle + de cette pile ?', ordreFixe: true, bonne: 1,
        options: ['Le zinc : l’affichage est négatif quand la borne V le touche', 'Le cuivre : l’affichage est positif quand la borne V le touche', 'Cela dépend de la façon dont on branche le voltmètre'],
        expl: 'Quand la borne V touche le cuivre, on lit +1,10 V : le cuivre est le pôle +, le zinc le pôle −. Échanger les fils change le signe affiché, pas les pôles de la pile.',
        indice: 'Échangez les fils jusqu’à lire une valeur positive, puis regardez ce que touche le fil rouge.' } },
    { id: 'sens', titre: 'Sens des électrons, sens du courant',
      texte: <>Le télégraphe est de nouveau branché. Le zinc est le pôle −, le cuivre le pôle +. Par convention, à l’extérieur de la pile, le <strong>courant I</strong> va du <strong>pôle +</strong> vers le <strong>pôle −</strong>. Regardez maintenant dans quel sens avancent les électrons.</>,
      tache: { type: 'qcm', q: 'Dans le fil, quand le manipulateur est abaissé :', ordreFixe: true, bonne: 2,
        options: ['les électrons et le courant vont tous les deux du zinc au cuivre', 'les électrons vont du cuivre au zinc, le courant aussi', 'les électrons vont du zinc au cuivre, le courant en sens inverse'],
        expl: 'Le zinc est oxydé : il cède les électrons, qui partent du pôle −. Les ions Cu²⁺ les captent au pôle +. Il en arrive autant qu’il en part : les électrons ne sont pas consommés. Ce qui s’use, ce sont le zinc et les ions Cu²⁺.',
        indice: 'Suivez une boule verte pendant un appui long.' } },
    { id: 'argent', titre: 'Changer un métal : zinc et argent',
      retenirTitre: 'Pôles, électrons et courant', retenir: <SvgCarteSens/>,
      texte: <>On remplace le cuivre et ses ions par de l’<strong>argent</strong> et des ions <strong>Ag⁺</strong>. Un ion Ag⁺ ne capte qu’<strong>un</strong> électron, mais un atome Zn en cède <strong>deux</strong>. Chaque demi-équation peut être multipliée par un nombre entier.<Constructeur red="zn" ox="ag" a={mA} b={mB} setA={setMA} setB={setMB}/></>,
      tache: { type: 'action', ok: mA === 1 && mB === 2, consigne: mA === 1 && mB === 2 ? 'Deux ions Ag⁺ pour un atome Zn : l’équation s’affiche à côté de la pile. La tension passe à 1,56 V.'
        : mA * 2 === mB ? 'Autant d’électrons cédés que captés, mais on peut prendre des nombres plus petits.' : 'Réglez les multiplicateurs pour qu’il y ait autant d’électrons cédés que captés.' } },
    { id: 'serie', titre: 'Assez de tension pour toute la ligne',
      retenirTitre: 'Écrire l’équation de la réaction', retenir: <SvgCarteEquation/>,
      texte: <>Retour à la pile zinc-cuivre, de tension 1,10{NB}V. Sur l’établi, elle suffisait. Sur une ligne de plusieurs kilomètres, le récepteur demande au moins <strong>4{NB}V</strong>. On relie donc quatre piles <strong>en série</strong>, le pôle + de l’une au pôle − de la suivante. Leurs tensions s’ajoutent :{F_SERIE}</>,
      tache: { type: 'num', q: 'Tension U de la rangée de quatre piles', unite: 'V', vrai: 4.4, tol: 0.02, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Les quatre tensions sont égales : U = 4 × U₁.', 'U = 4 × 1,10 = 4,4 V.'],
        pieges: [[1.1, 'C’est la tension d’une seule pile.'], [0.275, 'En série, les tensions s’ajoutent, elles ne se partagent pas.'], [5.1, 'Il faut multiplier par 4, pas ajouter 4.'], [3.3, 'Vous avez compté trois piles : il y en a quatre.']],
        expl: 'U = 4,4 V : c’est plus que 4 V, le récepteur de la ville B claque.', indice: 'Quatre tensions égales de 1,10 V s’ajoutent.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Des piles en série', retenir: <SvgCarteSerie/>,
      texte: <>La même réaction, deux résultats :
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14.5 }}><tbody>
          {[['Zinc au contact des ions Cu²⁺', 'transfert direct', 'chaleur'], ['Zinc séparé des ions Cu²⁺', 'électrons dans le fil', 'courant électrique']].map(l => <tr key={l[0]}>{l.map((v, i) => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: i === 2 ? 700 : 400 }}>{v}</td>)}</tr>)}
        </tbody></table>
        Une pile ne stocke pas d’électricité : elle <strong>convertit de l’énergie chimique</strong> en énergie électrique. Elle est usée quand il n’y a plus assez de zinc ou d’ions Cu²⁺. À vous d’explorer : changez les métaux, la paroi, le nombre de piles.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const pile = (...l) => <div className="sp-pile" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}><style>{STYLE_ETROIT}</style>{l}</div>;
  const sceneGuide = () => {
    const pileG = o => <div key="p"><ScenePile appui={mg.appui} ph={phG} t={tg} etroit={etroit} {...o}/></div>;
    const loupes = o => <div key="l"><DeuxLoupes k="zncu" t={mg.ferme} etroit={etroit} {...o}/></div>;
    const eq = <Bandeau key="e" eq={EQ_ZC}/>;
    if (idE === 'reel') return <SceneLigne appui={mg.appui} ph={phG} etroit={etroit} tension={false}/>;
    if (idE === 'contact') return <SceneContact t={tg} etroit={etroit}/>;
    if (['transfert', 'especes', 'transformations', 'demi1', 'demi2'].includes(idE)) return <SceneContact t={tg} loupe etroit={etroit}/>;
    if (idE === 'somme' || (idE === 'separer' && !reussie)) return pile((reussie || idE === 'separer') && eq, <div key="c"><SceneContact t={tg} loupe etroit={etroit}/></div>);
    if (idE === 'separer') return pile(eq, pileG(), !etroit && loupes());
    if (idE === 'paroi') return pile(eq, pileG({ paroi: paroiG }), !etroit && paroiG === 'poreuse' && loupes());
    if (idE === 'voltmetre') return pile(eq, pileG({ appareil: 'volt', borneV: borneG, valeur: M.lecture('zncu', 'zn', borneG), onBorne: () => setBorneG(b => (b === 'g' ? 'd' : 'g')), invite: !reussie, poles: reussie }));
    if (idE === 'sens') return pile(eq, pileG({ poles: true, sens: reussie }), !etroit && loupes());
    if (idE === 'argent') { const ok = mA === 1 && mB === 2; return pile(ok && <Bandeau key="e" eq={M.equation('zn', 'ag')}/>, pileG(ok ? { k: 'znag', appareil: 'volt', valeur: PILES.znag.U, poles: true } : { k: 'znag', poles: true }), !etroit && loupes({ k: 'znag' })); }
    if (idE === 'serie') return pile(eq, <div key="s"><SceneLigne appui={mg.appui} ph={phG} etroit={etroit} tension={reussie} fonctionne={reussie}/></div>);
    return pile(eq, <div key="s"><SceneLigne appui={mg.appui} ph={phG} etroit={etroit}/></div>, !etroit && pileG({ poles: true, sens: true }));
  };

  // ════════════════ EXPLORATION ════════════════
  const [k, setK] = useState('zncu'), [vue, setVue] = useState('banc'), [appareil, setAppareil] = useState('telegraphe'), [paroi, setParoi] = useState('poreuse'), [borne, setBorne] = useState('d'), [n, setN] = useState(4);
  const [main, setMain] = useState(null);                          // null : démonstration automatique ; sinon { appui, base, t0 } : l'élève tient le manipulateur
  const tx = useHorloge(enExplore, 'explore', 5.8), auto = M.manipulateur(tx);
  const appuiX = main ? main.appui : auto.appui, fermeX = main ? main.base + (main.appui ? tx - main.t0 : 0) : auto.ferme;
  const tenir = a => { if (main ? main.appui !== a : a) setMain({ appui: a, base: fermeX, t0: tx }); };
  const P = PILES[k], R = METAUX[P.moins], O = METAUX[P.plus], melange = vue === 'banc' && paroi === 'aucune', Uv = M.tensionBanc(k, paroi) * (borne === 'd' ? 1 : -1), Us = M.tensionSerie(k, n);
  const message = vue === 'ligne' ? (Us >= M.U_LIGNE ? `${nbf(Us)}${NB}V : c’est assez pour la ligne, qui demande 4${NB}V. Le récepteur claque.` : `${nbf(Us)}${NB}V : ce n’est pas assez pour la ligne, qui demande 4${NB}V. Ajoutez des piles.`)
    : melange ? `Les ions ${O.ion} touchent ${R.le} : dépôt ${O.de}, transfert direct. Le récepteur reste muet.`
      : paroi === 'verre' ? 'Les ions ne peuvent plus passer : le circuit est ouvert.'
        : appareil === 'volt' ? (borne === 'd' ? `Affichage positif : la borne V touche le pôle +, ${O.le}.` : `Affichage négatif : la borne V touche le pôle −, ${R.le}.`)
          : appuiX ? `Circuit fermé : les électrons vont ${P.moins === 'zn' ? 'du zinc' : P.moins === 'fe' ? 'du fer' : 'du cuivre'} ${P.plus === 'cu' ? 'au cuivre' : 'à l’argent'} par le fil.` : 'Circuit ouvert : rien ne circule.';
  const accueil = vue === 'banc' && appareil === 'volt' ? 'Touchez la pince rouge pour la changer de plaque.' : main ? 'Maintenez le manipulateur appuyé pour fermer le circuit.' : 'Appuyez sur le manipulateur pour envoyer votre message.';
  const fiche = (titre, eq, c) => <div style={{ ...BLOC, borderColor: c }}><div style={{ fontSize: 13.5, fontWeight: 800, color: c }}>{titre}</div><Equation eq={eq} taille={16}/></div>;
  const choix = (nom, valeur, set, options) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={valeur} onChange={ev => set(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const exploration = (
    <div className="pi-ex">
      <div className="pi-col">
        <Bandeau eq={M.equation(P.moins, P.plus)}/>
        <div>{vue === 'ligne' ? <SceneLigne k={k} n={n} appui={appuiX} ph={fermeX * VITESSE} etroit={etroit} onAppui={tenir} invite={!main} onAjouter={() => setN(v => Math.min(M.NMAX, v + 1))} onRetirer={() => setN(v => Math.max(1, v - 1))} maxWidth={620}/>
          : <ScenePile k={k} appareil={appareil} appui={appuiX} ph={fermeX * VITESSE} t={tx} paroi={paroi} poles={!melange} sens={appareil === 'telegraphe' && paroi === 'poreuse'} borneV={borne} valeur={Uv} onAppui={appareil === 'telegraphe' ? tenir : undefined}
            onBorne={appareil === 'volt' ? () => setBorne(b => (b === 'g' ? 'd' : 'g')) : undefined} invite={appareil === 'telegraphe' ? !main : true} etroit={etroit} maxWidth={620}/>}</div>
        <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center' }}>{message}</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{accueil}</div>
      </div>
      <div className="pi-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          {choix('Les deux métaux, avec leurs ions', k, setK, Object.keys(PILES).map(x => [x, M.nomPile(x)]))}
          {choix('Ce que l’on regarde', vue, setVue, [['banc', 'une pile, sur l’établi'], ['ligne', 'des piles en série, sur la ligne']])}
          {vue === 'banc' && choix('Entre les plaques, on branche', appareil, setAppareil, [['telegraphe', 'le télégraphe'], ['volt', 'un voltmètre']])}
          {vue === 'banc' && choix('Entre les deux solutions', paroi, setParoi, [['poreuse', 'une paroi de terre poreuse'], ['verre', 'un verre étanche'], ['aucune', 'rien : les solutions se mélangent']])}
          {vue === 'ligne' && <div style={{ ...lbl, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>Nombre de piles <Pas nom="nombre de piles" v={n} set={setN} max={M.NMAX}/></div>}
        </div>
        {fiche(melange ? `Oxydation : ${R.le} est oxydé` : `Pôle − : ${R.le} est oxydé`, M.oxydation(P.moins), ORANGE)}
        {fiche(melange ? `Réduction : l’ion ${O.ion} est réduit` : `Pôle + : l’ion ${O.ion} est réduit`, M.reduction(P.plus), BLEU)}
        <div>{melange ? <SceneContact t={tx} loupe red={P.moins} ox={P.plus} etroit={etroit}/> : <DeuxLoupes k={k} t={paroi === 'poreuse' && (vue === 'ligne' ? Us >= M.U_LIGNE : appareil === 'telegraphe') ? fermeX : 0} equations={false} etroit={etroit}/>}</div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('especes');
  const RIEN = { especes: { a: '', b: '', c: '' }, equation: { a: 1, b: 1 }, polarite: { a: '', b: '' } };
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), rep: RIEN[g], verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, td = useHorloge(enDefi, d ? d.genre : '', 7), md = M.manipulateur(td);
  const repondre = (c, v) => setDefi(o => ({ ...o, rep: { ...o.rep, [c]: v }, verifie: false }));
  const complet = d && Object.values(defi.rep).every(v => v !== '');
  const verifier = () => {
    const r = defi.rep; let ok = false, msg = '';
    if (!complet) msg = 'Répondez à toutes les questions avant de vérifier.';
    else if (d.genre === 'especes') {
      const okA = r.a === METAUX[d.red].m, okB = r.b === METAUX[d.ox].ion, okC = r.c === 'ox'; ok = okA && okB && okC;
      msg = ok ? 'Juste.' : r.a === METAUX[d.ox].ion && r.b === METAUX[d.red].m ? 'Vous avez échangé les deux : le réducteur cède des électrons, l’oxydant les capte.' : !okA ? 'Le réducteur est l’espèce de départ qui cède des électrons : c’est le métal qui disparaît.' : !okB ? 'L’oxydant est l’espèce de départ qui capte des électrons : c’est l’ion qui disparaît.' : 'Oxydant et réducteur sont justes. Mais le réducteur perd des électrons : comment s’appelle cette transformation ?';
    } else if (d.genre === 'equation') {
      const e1 = r.a * METAUX[d.red].z, e2 = r.b * METAUX[d.ox].z; ok = r.a === d.kRed && r.b === d.kOx;
      msg = ok ? 'Juste.' : e1 === e2 ? 'Les électrons sont en nombres égaux, mais on peut prendre des multiplicateurs plus petits.' : `Il y aurait ${e1} électron${e1 > 1 ? 's' : ''} cédé${e1 > 1 ? 's' : ''} et ${e2} capté${e2 > 1 ? 's' : ''} : ces deux nombres doivent être égaux.`;
    } else {
      const okA = r.a === d.plus, okB = r.b === (d.gauche === d.moins ? 'gd' : 'dg'); ok = okA && okB;
      msg = ok ? 'Juste.' : !okA ? `L’affichage est ${d.lu > 0 ? 'positif : la borne V (fil rouge) touche le pôle +' : 'négatif : la borne V (fil rouge) touche le pôle −'}.` : 'Le pôle + est juste. Les électrons partent du pôle −, où le métal les cède.';
    }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); if (complet) ({ especes: noterE, equation: noterQ, polarite: noterP })[d.genre](ok);
  };
  const TITRES = { especes: 'Oxydant et réducteur', equation: 'Équation', polarite: 'Pôles' };
  const sel = (nom, c, options) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{nom}<select value={defi.rep[c]} onChange={ev => repondre(c, ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value="">choisir…</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const especes = d && d.genre === 'especes' ? [METAUX[d.ox].m, METAUX[d.red].m, METAUX[d.red].ion, METAUX[d.ox].ion].map(x => [x, x]) : [];
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES[d.genre].toLowerCase()}</div>
    {d.genre === 'especes' && <><div style={lbl}>{d.txt}</div>{sel('Le réducteur est', 'a', especes)}{sel('L’oxydant est', 'b', especes)}{sel('Le réducteur subit', 'c', [['re', 'une réduction'], ['ox', 'une oxydation']])}</>}
    {d.genre === 'equation' && <><div style={lbl}>{METAUX[d.red].Le} {METAUX[d.red].m} réagit avec les ions {METAUX[d.ox].ion}. Les couples sont <strong>{METAUX[d.red].ion}/{METAUX[d.red].m}</strong> et <strong>{METAUX[d.ox].ion}/{METAUX[d.ox].m}</strong>. Choisissez les <strong>plus petits multiplicateurs</strong> qui permettent d’additionner les deux demi-équations.</div>
      <Constructeur red={d.red} ox={d.ox} a={defi.rep.a} b={defi.rep.b} setA={v => repondre('a', v)} setB={v => repondre('b', v)} aide={false}/>{defi.verifie && defi.ok && <Bandeau eq={M.equation(d.red, d.ox)}/>}</>}
    {d.genre === 'polarite' && <><div style={lbl}>Cette pile est faite de deux métaux, {METAUX[d.gauche].le} et {METAUX[d.droite].le}. Le fil rouge part de la borne V, le fil noir de la borne COM.</div>
      {sel('Le pôle + est', 'a', [[d.gauche, METAUX[d.gauche].le], [d.droite, METAUX[d.droite].le]])}{sel('Dans un fil reliant les deux plaques, les électrons iraient', 'b', [['gd', 'de gauche à droite'], ['dg', 'de droite à gauche']])}</>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{{ especes: 'Repérez d’abord les deux espèces de départ, celles qui disparaissent. Le métal qui devient un ion positif a cédé des électrons.', equation: 'Comptez les électrons de chaque demi-équation, puis cherchez le plus petit nombre qui convient aux deux.', polarite: 'Affichage positif : la borne V touche le pôle +. Les électrons partent du pôle −.' }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={defi.msg}>
      {d.genre === 'especes' && <div>{METAUX[d.red].m} devient {METAUX[d.red].ion} : il cède des électrons. C’est le <strong>réducteur</strong>, il subit une <strong>oxydation</strong>. {METAUX[d.ox].ion} devient {METAUX[d.ox].m} : il capte des électrons. C’est l’<strong>oxydant</strong>.</div>}
      {d.genre === 'equation' && <div>Il faut {d.n} électrons de chaque côté : oxydation × {d.kRed}, réduction × {d.kOx}. <div><Equation eq={M.equation(d.red, d.ox)} taille={16}/></div></div>}
      {d.genre === 'polarite' && <div>L’affichage est {d.lu > 0 ? 'positif' : 'négatif'} et la borne V touche {METAUX[d.borneV === 'g' ? d.gauche : d.droite].le} : le pôle + est <strong>{METAUX[d.plus].le}</strong>. Les électrons partent du pôle −, {METAUX[d.moins].le} : ils iraient de {d.gauche === d.moins ? 'gauche à droite' : 'droite à gauche'}.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'especes') return <SceneContact t={td} red={d.red} ox={d.ox} etroit={etroit}/>;
    if (d.genre === 'equation') return <SceneContact t={td} loupe={defi.verifie && defi.ok} red={d.red} ox={d.ox} etroit={etroit}/>;
    return defi.verifie && defi.ok ? <ScenePile k={d.k} gauche={d.gauche} appui={md.appui} ph={md.ferme * VITESSE} t={td} poles sens etroit={etroit}/>
      : <ScenePile k={d.k} gauche={d.gauche} appareil="volt" borneV={d.borneV} valeur={d.lu} t={td} neutre etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Tensions à vide</strong>, à 25{NB}°C, pour des solutions de même concentration. La pile zinc-cuivre donne 1,10{NB}V. Une vraie pile s’en écarte un peu, et sa tension baisse quand elle débite.</li>
      <li><strong>Paroi poreuse</strong> : elle laisse passer les ions des deux solutions, pas les électrons. En réalité, des ions Cu²⁺ finissent par la traverser lentement, même quand la pile ne sert pas.</li>
      <li><strong>Sans paroi</strong>, on montre l’état après mélange : une plaque couverte du métal déposé, et plus de tension utile.</li>
      <li><strong>Le télégraphe</strong> : un seul fil de ligne et un fil de retour. Sur l’établi, on suppose le récepteur assez sensible pour une seule pile. Le besoin de 4{NB}V au bout de la ligne est une valeur inventée.</li>
      <li><strong>Dessins</strong> : ions, atomes et électrons sont énormément agrandis et ralentis. Leurs couleurs sont des repères. L’usure du zinc et les dépôts sont exagérés. Le vase est en verre pour voir l’intérieur ; Daniell utilisait un récipient en cuivre.</li>
      <li><strong>Ions négatifs</strong> : sulfate SO₄²⁻ ; nitrate NO₃⁻ avec l’argent. Ils ne participent pas à la réaction.</li>
      <li><strong>Sources</strong> : histoire et tension de la pile Daniell, article « Daniell cell » de Wikipédia (en anglais). Les autres tensions sont calculées avec les valeurs usuelles des tables.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .pi-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .pi-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .pi-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .pi-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .pi-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .pi-ex > *, .pi-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Pile : du transfert d’électrons au courant électrique</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment deux métaux et deux solutions ont fait parler le télégraphe.</div>
      {!enExplore && <div className="pi-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ especes: suiviE, equation: suiviQ, polarite: suiviP }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Le cuivre est-il toujours le pôle + ? Comparez « zinc et cuivre » et « cuivre et argent ».</li>
            <li>Avec le verre étanche, appuyez sur le manipulateur. Qu’est-ce qui manque pour fermer le circuit ?</li>
            <li>Combien de piles « fer et cuivre » faut-il pour faire claquer le récepteur de la ville B ?</li>
            <li>Regardez les loupes : quand la réaction s’arrête-t-elle ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Le réducteur cède des électrons : il est oxydé. L’oxydant les capte : il est réduit.</li><li>Dans une pile, les deux sont séparés : les électrons passent par le fil, les ions par les solutions et la paroi.</li><li>Pôle − : oxydation. Pôle + : réduction. Dans le fil, les électrons vont du pôle − au pôle +, le courant du pôle + au pôle −.</li><li>Piles en série : les tensions s’ajoutent.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
