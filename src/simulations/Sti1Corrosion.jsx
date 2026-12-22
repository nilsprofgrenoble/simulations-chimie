import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1CorrosionModele";
import { Equation, Bandeau, Pas, VITESSE, VERT, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import { LoupeCorrosion, SceneBateau, SceneTubes, SceneGel, SceneCouches, SceneCouple, Classement, RAYURE, CarteOxydation, CarteEquation, CarteBarriere, CarteResistants, CarteAnode } from "./Sti1CorrosionScenes";

// ====================================================
// SIM 481 — « Corrosion : comprendre et protéger un métal » (première STI2D, « Oxydo-réduction, corrosion des matériaux, piles »).
//  Capacités, modèle et sources : en-tête de sti1CorrosionModele.js. Fil : la coque en acier d'un bateau de pêche et ses blocs de zinc.
//  Notations (ordre d'apparition) : e⁻ (électron), m₀ (masse du bloc neuf, kg), m₁ (masse au remplacement, kg), v (masse perdue par mois, kg/mois), t (durée, mois).
// ====================================================
const { NB, nbf, METAUX } = M;
const SIM_ID = 481, CLE = 'sti1-corrosion-p1';
declarerDefis(SIM_ID, [['couple', 'Trouver le métal qui s’oxyde'], ['equation', 'Écrire l’équation d’une corrosion'], ['protection', 'Interpréter une protection']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLOC = { background: '#fff', border: `1.5px solid ${KIT.bord}`, borderRadius: 12, padding: '6px 10px' };
const EQ_FE = M.equation('fe'), EQ_ZN = M.equation('zn');
const F_DUREE = <Formule><mi>t</mi><mo>=</mo><mfrac><mrow><msub><mi>m</mi><mn>0</mn></msub><mo>−</mo><msub><mi>m</mi><mn>1</mn></msub></mrow><mi>v</mi></mfrac></Formule>;
const V_TEMPS = 0.36;                                              // exploration : années par seconde

// Téléphone, schéma collé en bas : place pour l'équation et pour le bouton « Replier »
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-corr) { max-height: 46vh; } [data-scene-haut] .sp-corr [data-equation] { padding-right: 94px !important; } [data-scene-haut] .sp-corr [data-equation] > span { font-size: 14.5px !important; } }';

const Points = ({ n }) => <span aria-hidden="true">{Array.from({ length: n }, (_, i) => <span key={i} style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 6, background: VERT, marginRight: 3, verticalAlign: -1 }}/>)}</span>;
// Deux demi-équations et leurs multiplicateurs ; aide : compte des électrons cédés et captés
function Constructeur({ id, a, b, setA, setB, aide = true }) {
  const cedes = a * METAUX[id].z, captes = 4 * b;
  const ligne = (nom, eq, v, set, c) => <div style={{ ...BLOC, borderColor: c, marginBottom: 6 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}><strong style={{ fontSize: 13.5, color: c }}>{nom}</strong><span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 15 }}>×{NB}<Pas nom={`multiplicateur, ${nom}`} v={v} set={set}/></span></div>
    <Equation eq={eq} taille={16}/></div>;
  return (<div style={{ marginTop: 8 }}>
    {ligne(`oxydation ${METAUX[id].du}`, M.oxydation(id, aide ? a : 1), a, setA, ORANGE)}
    {ligne('réduction du dioxygène', M.reductionO2(aide ? b : 1), b, setB, BLEU)}
    {aide && <div role="status" style={{ ...lbl, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 10, alignItems: 'center' }}><span>électrons cédés</span><span><Points n={cedes}/> {cedes}</span><span>électrons captés</span><span><Points n={captes}/> {captes}</span></div>}
  </div>);
}

export function SimulationCorrosionSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviC, noterC] = useCompteurDefi(), [suiviQ, noterQ] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, classement: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [nE, setNE] = useState(1), [mA, setMA] = useState(1), [mB, setMB] = useState(1), [peintG, setPeintG] = useState('aucune'), [poseG, setPoseG] = useState('nu');
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 7.6), chargeTxt = q => (q === 0 ? '0' : q > 0 ? `+${q}` : `−${-q}`);
  const rampe = Math.min(1, Math.max(0, (tg % 12) - 0.8) / 8);
  const ETAPES = [
    { id: 'reel', titre: 'Un bateau en acier dans l’eau de mer',
      texte: <>Le Goéland est un bateau de pêche. Sa coque est en <strong>acier</strong>, un alliage fait surtout de fer. Imaginons-la sans aucune protection. L’animation montre plusieurs années en quelques secondes. En bas, la tôle est coupée pour voir son épaisseur.</>,
      tache: { type: 'qcm', q: 'Que devient la tôle sous la rouille ?', ordreFixe: true, bonne: 1,
        options: ['Elle garde son épaisseur sous la rouille', 'Elle s’amincit : du métal disparaît sous la rouille', 'Elle s’épaissit : la rouille est du métal ajouté par la mer'],
        expl: 'Du fer disparaît et la tôle se creuse. C’est la corrosion : le métal est attaqué par son milieu. Pour l’éviter, il faut comprendre ce qui se passe.',
        indice: 'Comparez la surface de la tôle avec la ligne en pointillés, qui marque le niveau de départ.' } },
    { id: 'tubes', titre: 'De quoi la rouille a-t-elle besoin ?',
      texte: <>Quatre clous en fer sont observés pendant sept jours. Dans le tube A, un produit absorbe l’humidité de l’air. Dans le tube B, l’eau a bouilli, ce qui a chassé le <strong>dioxygène</strong> dissous, et une couche d’huile empêche l’air de revenir.</>,
      tache: { type: 'qcm', q: 'Que faut-il pour que le fer rouille ?', ordreFixe: true, bonne: 2,
        options: ['De l’eau seule, même sans dioxygène', 'Du dioxygène seul : l’eau n’a pas d’effet sur le fer', 'De l’eau et du dioxygène en même temps'],
        expl: 'Le clou reste intact sans eau (A) et sans dioxygène (B). Il rouille quand les deux sont là (C et D). Le sel n’est pas indispensable, mais il accélère la corrosion : la mer est un milieu sévère.',
        indice: 'Repérez les deux tubes sans rouille : que manque-t-il dans chacun ?' } },
    { id: 'transfert', titre: 'À la surface de l’acier',
      texte: <>La loupe montre la surface de l’acier dans l’eau. Les boules grises sont des atomes de fer. Les électrons, notés e⁻, sont dessinés en vert. L’eau contient du dioxygène O₂ dissous.</>,
      tache: { type: 'qcm', q: 'Quel transfert d’électrons observez-vous ?', ordreFixe: true, bonne: 0,
        options: ['Le fer cède des électrons, le dioxygène les capte', 'Le dioxygène cède des électrons, le fer les capte', 'L’eau cède des électrons, les ions Fe²⁺ les captent'],
        expl: 'Deux atomes Fe cèdent chacun deux électrons et deviennent des ions Fe²⁺, qui partent dans l’eau. Les électrons passent par le métal. Le dioxygène les capte et forme, avec l’eau, des ions hydroxyde HO⁻.',
        indice: 'Suivez les boules vertes : d’où partent-elles, où arrivent-elles ?' } },
    { id: 'demi1', titre: 'Le fer est oxydé',
      texte: <>Rappel : le <strong>réducteur</strong> cède des électrons, il subit une <strong>oxydation</strong>. L’<strong>oxydant</strong> les capte, il subit une <strong>réduction</strong>. Ici, le fer est le réducteur, du couple <strong>Fe²⁺/Fe</strong>. Le dioxygène est l’oxydant, du couple <strong>O₂/HO⁻</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle demi-équation traduit l’oxydation du fer ?', ordreFixe: true, bonne: 1,
        options: [`Fe²⁺(aq) + 2${NB}e⁻ → Fe(s)`, M.texte(M.oxydation('fe')), `Fe(s) + 2${NB}e⁻ → Fe²⁺(aq)`],
        expl: 'Le fer métallique disparaît : il est à gauche. Les deux électrons cédés sont à droite. La charge est nulle des deux côtés : +2 − 2 = 0.',
        indice: 'Le fer Fe est au départ. De quel côté de la flèche sont les électrons cédés ?' } },
    { id: 'demi2', titre: 'Le dioxygène est réduit',
      retenirTitre: 'Corrosion : le métal est oxydé', retenir: <CarteOxydation/>,
      texte: <>Dans une eau comme celle de la mer, le dioxygène réagit avec l’eau et forme des ions HO⁻. Les éléments O et H sont déjà équilibrés. Il reste à trouver le nombre d’électrons captés.
        <div style={{ ...BLOC, margin: '8px 0', textAlign: 'center' }}><Equation eq={{ g: [[1, 'O₂', 'aq'], [2, 'H₂O', 'l'], [nE, 'e⁻']], d: [[4, 'HO⁻', 'aq']] }}/>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14.5 }}>nombre d’électrons <Pas nom="nombre d’électrons" v={nE} set={setNE} max={6}/></div>
          <div role="status" style={{ fontSize: 14.5, fontWeight: 700, color: nE === 4 ? VERT : ORANGE }}>charge à gauche : {chargeTxt(-nE)} ; charge à droite : −4</div></div></>,
      tache: { type: 'action', ok: nE === 4, consigne: nE === 4 ? 'Quatre électrons : la charge vaut −4 des deux côtés.' : 'Réglez le nombre d’électrons pour que la charge soit la même des deux côtés.' } },
    { id: 'somme', titre: 'L’équation de la corrosion du fer',
      texte: <>Un atome Fe cède <strong>deux</strong> électrons, une molécule O₂ en capte <strong>quatre</strong>. On multiplie chaque demi-équation par un nombre entier, puis on additionne.<Constructeur id="fe" a={mA} b={mB} setA={setMA} setB={setMB}/></>,
      tache: { type: 'action', ok: mA === 2 && mB === 1, consigne: mA === 2 && mB === 1 ? 'Quatre électrons cédés, quatre captés : ils disparaissent du bilan. L’équation s’affiche au-dessus du schéma.' : mA === 2 * mB ? 'Autant d’électrons cédés que captés, mais on peut prendre des nombres plus petits.' : 'Réglez les multiplicateurs pour qu’il y ait autant d’électrons cédés que captés.' } },
    { id: 'rouille', titre: 'De l’équation à la rouille',
      texte: <>Les ions Fe²⁺ et HO⁻ réagissent ensuite entre eux et avec le dioxygène. Ils forment la <strong>rouille</strong>, un oxyde de fer qui contient de l’eau. Regardez la couche de rouille grandir, et les molécules qui arrivent au-dessus.</>,
      tache: { type: 'qcm', q: 'Pourquoi la corrosion ne s’arrête-t-elle pas quand l’acier est couvert de rouille ?', ordreFixe: true, bonne: 2,
        options: ['La rouille contient des électrons qui attaquent l’acier à la place du dioxygène', 'La rouille se transforme de nouveau en fer, qui rouille encore une fois', 'La rouille est poreuse : l’eau et le dioxygène atteignent encore le fer'],
        expl: 'Les deux réactifs de l’équation, l’eau et le dioxygène, continuent d’arriver sur le fer. La réaction se poursuit et la tôle peut finir percée.',
        indice: 'Suivez les molécules : sont-elles arrêtées par la couche brune ?' } },
    { id: 'peinture', titre: 'Première protection : une barrière',
      retenirTitre: 'Équation de la corrosion du fer', retenir: <CarteEquation/>,
      texte: <>L’équation donne une idée : priver le fer d’un réactif. On peint donc la coque. Essayez les trois cas et observez la surface.
        <div style={{ marginTop: 8 }}><Seg label="La tôle est" valeur={peintG} onChange={setPeintG} options={[['aucune', 'nue'], ['intacte', 'peinte'], ['rayee', 'peinte et rayée']]}/></div></>,
      tache: { type: 'qcm', q: 'Comment la peinture protège-t-elle l’acier ?', ordreFixe: true, bonne: 0,
        options: ['Elle empêche l’eau et le dioxygène d’arriver jusqu’au fer', 'Elle cède des électrons au dioxygène à la place du fer', 'Elle change le fer en un métal qui ne s’oxyde pas'],
        expl: 'La peinture est une barrière, comme un vernis, une graisse ou l’émail d’une casserole. Son point faible : dès qu’elle est rayée, l’eau et le dioxygène touchent le fer et la corrosion reprend. Or une coque frotte contre les quais.',
        indice: 'Choisissez « peinte » : jusqu’où descendent les molécules ?' } },
    { id: 'inox', titre: 'Changer de métal ?',
      retenirTitre: 'Une barrière contre la corrosion', retenir: <CarteBarriere/>,
      texte: <>Certains métaux résistent. L’<strong>inox</strong>, ou acier inoxydable, contient du fer et au moins 10,5{NB}% de <strong>chrome</strong>. L’<strong>aluminium</strong> résiste aussi. L’<strong>or</strong> et le platine sont des <strong>métaux nobles</strong> : ils ne s’oxydent pas dans l’air ni dans l’eau.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’inox ne rouille-t-il pas comme l’acier ordinaire ?', ordreFixe: true, bonne: 1,
        options: ['Il ne contient pas de fer, donc rien ne peut rouiller', 'Un film d’oxyde mince et étanche couvre sa surface', 'Il est aussi noble que l’or : aucun de ses atomes ne s’oxyde'],
        expl: 'Le chrome s’oxyde en surface et forme un film très mince, étanche, qui se répare seul à l’air. L’aluminium se protège de la même façon. Toute la coque en inox coûterait bien plus cher, et le sel de mer peut percer le film des inox courants.',
        indice: 'Comparez la surface de l’acier, celle de l’inox et celle de l’or.' } },
    { id: 'gel', titre: 'Un clou, du cuivre, du zinc',
      retenirTitre: 'Des métaux qui résistent', retenir: <CarteResistants/>,
      texte: <>Cherchons une protection qui marche même sur une coque rayée. Trois clous en fer sont placés dans un gel qui contient de l’eau, du sel et du dioxygène. Deux produits le colorent : <strong>bleu</strong> là où se forment des ions Fe²⁺, <strong>rose</strong> là où se forment des ions HO⁻. L’expérience dure quelques heures.</>,
      tache: { type: 'qcm', q: 'D’après les couleurs, quel clou est protégé ?', ordreFixe: true, bonne: 2,
        options: ['Le clou seul, car du rose apparaît', 'Le clou entouré de cuivre : le cuivre s’oxyde à la place du fer', 'Le clou entouré de zinc : aucun ion Fe²⁺ ne se forme'],
        expl: 'Avec le zinc, pas de bleu : le fer n’est plus oxydé. Le rose est toujours là : le dioxygène capte bien des électrons, mais ils viennent du zinc. Avec le cuivre, c’est pire que sans rien : le bleu s’étend.',
        indice: 'Un fer attaqué donne des ions Fe²⁺. Quelle couleur faut-il chercher ?' } },
    { id: 'anode', titre: 'Un bloc de zinc sur la coque',
      texte: <>On visse un bloc de <strong>zinc</strong> sur l’acier, sous l’eau. Le zinc cède ses électrons <strong>plus facilement</strong> que le fer. La peinture est rayée, et pourtant la rayure ne rouille pas.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand le bloc est en place ?', ordreFixe: true, bonne: 0,
        options: ['Le zinc est oxydé et s’use ; l’acier reçoit ses électrons', 'Le fer est oxydé et s’use ; le zinc reçoit ses électrons', 'Le zinc fond et recouvre l’acier comme une peinture'],
        expl: 'Le zinc est le réducteur : Zn → Zn²⁺ + 2 e⁻. Ses électrons traversent l’acier et rejoignent le dioxygène. Le fer n’a plus à céder les siens. L’électrode où a lieu l’oxydation s’appelle l’anode : ce bloc est une anode sacrificielle.',
        indice: 'Qui rétrécit, le bloc ou la tôle ? D’où partent les boules vertes ?' } },
    { id: 'contact', titre: 'Bien poser le bloc',
      texte: <>Au chantier, trois façons de poser le bloc de zinc sont proposées. Essayez-les et regardez quel métal est oxydé.
        <div style={{ marginTop: 8 }}><Seg label="Le bloc de zinc est" valeur={poseG} onChange={setPoseG} options={[['nu', 'vissé sur l’acier nu'], ['joint', 'posé sur un joint isolant'], ['peint', 'vissé, puis peint']]}/></div></>,
      tache: { type: 'qcm', q: 'Quelle pose protège l’acier ?', ordreFixe: true, bonne: 1,
        options: ['Le bloc posé sur un joint isolant : il ne touche pas l’acier', 'Le bloc vissé sur l’acier nu : il touche l’acier et l’eau', 'Le bloc vissé, puis peint : il est à l’abri de l’eau et dure longtemps'],
        expl: 'Il faut un contact avec l’acier, pour que les électrons passent, et un contact avec l’eau, pour que les ions Zn²⁺ s’y dissolvent. Un bloc isolé ou peint ne s’use pas, mais il ne protège rien.',
        indice: 'Dans chaque cas, cherchez si des atomes Fe deviennent des ions Fe²⁺.' } },
    { id: 'duree', titre: 'Quand changer le bloc ?',
      retenirTitre: 'Anode sacrificielle', retenir: <CarteAnode/>,
      texte: <>Le bloc neuf a une masse m₀ = <strong>4,0{NB}kg</strong>. On le remplace quand il est à moitié usé, à m₁ = <strong>2,0{NB}kg</strong>. Sur ce bateau, il perd v = <strong>0,16{NB}kg par mois</strong>. La durée t avant le remplacement est :{F_DUREE}</>,
      tache: { type: 'num', q: 'Durée t avant le remplacement', unite: 'mois', vrai: M.duree(), tol: 0.03, cs: 3, affiche: v => nbf(v, 1),
        calcul: () => ['t = frac(m₀ − m₁|v)', 't = frac(4,0 − 2,0|0,16) = 12,5 mois'],
        pieges: [[25, 'C’est la durée pour user tout le bloc. On le change à 2,0 kg.'], [0.32, 'Vous avez multiplié : il faut diviser la masse perdue par la masse perdue chaque mois.'], [0.08, 'La fraction est inversée : la masse perdue est au numérateur.'], [37.5, 'Calculez d’abord la différence m₀ − m₁, puis divisez par v.'], [-8.5, 'Calculez d’abord la différence m₀ − m₁, puis divisez par v.']],
        expl: 'Un peu plus de 12 mois : on change les blocs une fois par an, quand le bateau est sorti de l’eau.', indice: 'Calculez la masse perdue entre le bloc neuf et le remplacement, puis divisez-la par la masse perdue chaque mois.' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Trois façons de protéger l’acier, une même équation :
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14.5 }}><thead><tr>{['Méthode', 'Idée', 'Limite'].map(h => <th key={h} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', textAlign: 'left', background: '#f1f5f9' }}>{h}</th>)}</tr></thead><tbody>
          {[['Peinture', 'barrière : ni eau ni dioxygène sur le fer', 'une rayure suffit'], ['Inox', 'film d’oxyde étanche', 'prix, sel de mer'], ['Bloc de zinc', 'il est oxydé à la place du fer', 'il s’use : à remplacer']].map(l => <tr key={l[0]}>{l.map((v, i) => <td key={v} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: i === 0 ? 700 : 400 }}>{v}</td>)}</tr>)}
        </tbody></table>
        Sur le Goéland, on combine la peinture et le zinc. À vous d’explorer : changez de bloc, rayez la peinture, laissez passer cinq ans.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussie = !!(guide.reussies && guide.reussies[idx]);
  const pile = (...l) => <div className="sp-corr" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}><style>{STYLE_ETROIT}</style>{l}</div>;
  const sceneGuide = () => {
    const loupe = o => <div key="l"><LoupeCorrosion t={tg} etroit={etroit} {...o}/></div>, bateau = o => <div key="b"><SceneBateau t={tg} etroit={etroit} {...o}/></div>;
    const eq = <Bandeau key="e" eq={EQ_FE} etats={!etroit}/>, eqZ = <Bandeau key="z" eq={EQ_ZN} etats={!etroit}/>;
    if (idE === 'reel') return bateau({ p: rampe, coupe: true });
    if (idE === 'tubes') return <SceneTubes t={tg} etroit={etroit}/>;
    if (['transfert', 'demi1', 'demi2'].includes(idE)) return loupe({ compte: false });
    if (idE === 'somme') return pile(mA === 2 && mB === 1 && eq, loupe());
    if (idE === 'rouille') return pile(eq, <div key="c"><SceneCouches metaux={['acier']} t={tg} etroit={etroit}/></div>);
    if (idE === 'peinture') return pile(eq, loupe({ peinture: peintG }), !etroit && bateau({ peinture: peintG, p: peintG === 'intacte' ? 0 : rampe }));
    if (idE === 'inox') return pile(eq, <div key="c"><SceneCouches t={tg} etroit={etroit}/></div>);
    if (idE === 'gel') return pile(eq, <div key="g"><SceneGel t={tg} etroit={etroit}/></div>);
    if (idE === 'anode') return pile(reussie && eqZ, bateau({ bloc: 'zn', peinture: 'rayee', use: rampe * 0.8, elec: 1 + tg * VITESSE * 0.7 }), !etroit && loupe({ gauche: 'zn' }));
    if (idE === 'contact') return pile(poseG === 'nu' ? eqZ : eq, loupe(poseG === 'nu' ? { gauche: 'zn' } : poseG === 'joint' ? { gauche: 'zn', joint: true } : {}), <div key="n" role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center' }}>{poseG === 'nu' ? 'Le zinc est oxydé.' : poseG === 'joint' ? 'Le joint arrête les électrons : le fer est oxydé.' : 'Loupe placée sur une rayure de la coque : le bloc peint n’agit pas, le fer est oxydé.'}</div>);
    if (idE === 'duree') return pile(eqZ, bateau({ bloc: 'zn', peinture: 'rayee', use: rampe * 0.5, elec: 1 + tg * VITESSE * 0.7, titre: 'du bloc neuf au bloc à moitié usé' }));
    return pile(eqZ, bateau({ bloc: 'zn', peinture: 'rayee', use: rampe * 0.8, elec: 1 + tg * VITESSE * 0.7 }), !etroit && loupe({ gauche: 'zn' }));
  };

  // ════════════════ EXPLORATION ════════════════
  const [bloc, setBloc] = useState(null), [peinture, setPeinture] = useState('aucune'), [contact, setContact] = useState(true), [milieu, setMilieu] = useState('mer'), [rayures, setRayures] = useState(RAYURE), [touche, setTouche] = useState(false);
  const [lect, setLect] = useState({ joue: true, base: 0, t0: 0 });   // temps qui passe : base en années à l'instant t0 de l'horloge
  const tx = useHorloge(enExplore, 'explore', 0), CYCLE = M.T_FIN + 1.2;
  const brut = lect.joue ? (lect.base + Math.max(0, tx - lect.t0) * V_TEMPS) % CYCLE : lect.base, an = Math.min(M.T_FIN, brut);
  const agir = f => v => { f(v); setTouche(true); setLect(o => ({ joue: o.joue, base: 0, t0: tx })); };   // un réglage change : le bateau repart à neuf
  const poserBloc = agir(setBloc), changerPeinture = agir(v => { setPeinture(v); if (v === 'rayee') setRayures(RAYURE); });
  const rayer = pt => { setRayures(l => (peinture === 'rayee' ? [...l, pt].slice(-6) : [pt])); setPeinture('rayee'); setTouche(true); setLect(o => ({ joue: o.joue, base: 0, t0: tx })); };
  const S = M.etat({ bloc, contact, peinture, milieu, an }), B = bloc && METAUX[bloc], mer = milieu === 'mer', use = bloc ? 1 - S.masse / M.M0 : 0, auCuivre = S.relie && bloc === 'cu';
  const message = !mer ? 'Au sec, il n’y a pas d’eau : ni le fer ni le bloc ne s’oxydent.'
    : peinture === 'intacte' ? `La peinture est intacte : l’acier est protégé.${bloc && contact && bloc !== 'cu' ? ' Le bloc servira à la première rayure.' : ''}`
      : S.protege ? `${B.Le} s’oxyde à la place du fer : l’acier est protégé.`
        : S.anode ? 'Le bloc a disparu : il n’y a plus rien pour protéger l’acier, qui s’oxyde.'
          : auCuivre ? 'Le cuivre cède ses électrons moins facilement que le fer : c’est le fer qui s’oxyde, et plus vite.'
            : bloc && !contact ? 'Le joint isolant arrête les électrons : le bloc ne sert à rien et l’acier s’oxyde.'
              : peinture === 'rayee' ? 'À la rayure, l’eau et le dioxygène touchent le fer : il s’oxyde.' : 'L’acier nu s’oxyde partout sous l’eau.';
  const accueil = !touche ? 'Glissez un bloc de métal de la réserve jusqu’à la coque, ou touchez-le.' : peinture === 'intacte' ? 'Touchez la peinture rouge, sous la bande bleue, pour la rayer.' : bloc ? 'Touchez le bloc posé pour le retirer.' : 'Peignez la coque, ou fixez un bloc.';
  const loupeX = S.protege ? { gauche: bloc } : auCuivre ? { gauche: 'fe', droite: 'cu' } : bloc && !contact ? { gauche: bloc, joint: true } : {};
  const choix = (nom, valeur, set, options) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={valeur} onChange={ev => set(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const moisT = Math.floor(an * 12 + 1e-6), date = `${Math.floor(moisT / 12)} an${moisT >= 24 ? 's' : ''} ${moisT % 12} mois`;
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const exploration = (
    <div className="co-ex">
      <div className="co-col">
        {S.oxyde ? <Bandeau eq={M.equation(S.oxyde)}/> : <div data-equation="0" style={{ ...BLOC, textAlign: 'center', fontSize: 16, fontWeight: 700, color: KIT.txt2 }}>aucune réaction</div>}
        <div><SceneBateau t={tx} p={Math.min(1, S.perte / 0.25)} bloc={bloc} use={use} contact={contact} peinture={peinture} rayures={rayures} milieu={milieu} elec={S.protege ? 1 + tx * VITESSE * 0.7 : 0} reserve onBloc={poserBloc} onRayer={rayer} invite={!touche ? 'bloc' : undefined} etroit={etroit} maxWidth={620}/></div>
        <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 45 }}>{message}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{puce('temps', date)}{puce('acier perdu', `${nbf(S.perte, 2)}${NB}mm`, S.perte > 0.005 ? ROUGE : VERT)}{puce('bloc restant', bloc ? `${nbf(S.masse, 1)}${NB}kg` : 'pas de bloc')}</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button type="button" onClick={() => setLect(o => (o.joue ? { joue: false, base: an, t0: tx } : { joue: true, base: an >= M.T_FIN ? 0 : an, t0: tx }))} style={{ ...styleBouton(true, '#0369a1'), flex: '0 0 auto' }}><Pic n={lect.joue ? 'pause' : 'play'}/>{lect.joue ? 'Pause' : 'Lancer'}</button>
          <input type="range" min={0} max={M.T_FIN} step={1 / 12} value={an} aria-label="Temps écoulé, en années" aria-valuetext={date} onChange={ev => { setLect({ joue: false, base: Number(ev.target.value), t0: tx }); setTouche(true); }} style={{ flex: 1, minWidth: 0, minHeight: 34 }}/>
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{accueil}</div>
      </div>
      <div className="co-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          {choix('La peinture de la coque', peinture, changerPeinture, [['aucune', 'aucune : acier nu'], ['intacte', 'peinture intacte'], ['rayee', 'peinture rayée']])}
          {choix('Le bloc fixé sous la coque', bloc || '', v => poserBloc(v || null), [['', 'aucun bloc'], ...M.ORDRE.filter(k => k !== 'fe').map(k => [k, METAUX[k].nom])])}
          {bloc && choix('La pose du bloc', contact ? 'nu' : 'joint', agir(v => setContact(v === 'nu')), [['nu', 'vissé sur l’acier nu'], ['joint', 'posé sur un joint isolant']])}
          {choix('Le bateau est', milieu, agir(setMilieu), [['mer', 'dans l’eau de mer'], ['sec', 'au sec, sous un hangar']])}
        </div>
        <div><LoupeCorrosion t={tx} eau={mer} peinture={S.protege || auCuivre ? 'aucune' : peinture} {...loupeX} etroit={etroit}/></div>
        {bloc && <div className="sans-zoom"><Classement choisis={['fe', bloc]}/></div>}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('couple');
  const rien = d => ({ couple: { a: '', b: '' }, equation: { a: d.dep ? d.dep[0] : 1, b: d.dep ? d.dep[1] : 1 }, protection: { a: '', b: '' } })[d.genre];
  const nouveauDefi = g => setDefi(o => { const n = M.tirageDefi(g, o && o.d); return { d: n, rep: rien(n), verifie: false, ok: false, msg: '' }; });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, td = useHorloge(enDefi, d ? d.genre : '', 5), gagne = !!defi && defi.verifie && defi.ok;
  const repondre = (c, v) => setDefi(o => ({ ...o, rep: { ...o.rep, [c]: v }, verifie: false }));
  const complet = d && Object.values(defi.rep).every(v => v !== '');
  const verifier = () => {
    const r = defi.rep; let ok = false, msg = '';
    if (!complet) msg = 'Répondez à toutes les questions avant de vérifier.';
    else if (d.genre === 'couple') {
      const okA = r.a === d.ox, okB = r.b === (d.ox === d.gauche ? 'gd' : 'dg'); ok = okA && okB;
      msg = ok ? 'Juste.' : !okA ? 'Le métal oxydé est celui qui cède le plus facilement ses électrons. Relisez le classement.' : 'Le métal oxydé est juste. C’est lui qui cède les électrons : ils partent de sa plaque.';
    } else if (d.genre === 'equation') {
      const e1 = r.a * METAUX[d.id].z, e2 = r.b * 4; ok = r.a === d.a && r.b === d.b;
      msg = ok ? 'Juste.' : e1 === e2 ? 'Les électrons sont en nombres égaux, mais on peut prendre des multiplicateurs plus petits.' : `Il y aurait ${e1} électrons cédés et ${e2} captés : ces deux nombres doivent être égaux.`;
    } else {
      const okA = r.a === d.f, okB = r.b === d.r; ok = okA && okB;
      msg = ok ? 'Juste.' : !okA ? (d.f === 'barriere' ? 'Ici, aucun métal ne cède ses électrons à la place du fer : le fer est seulement isolé.' : 'Il y a bien un revêtement, mais aussi un métal qui cède ses électrons plus facilement que le fer. Que fait-il ?') : d.r === 'oui' ? 'La protection est bien trouvée. À la rayure, l’eau et le dioxygène touchent le fer : quelque chose peut-il s’oxyder à sa place ?' : 'La protection est bien trouvée. Tant qu’il reste du métal sacrifié, qui cède les électrons ?';
    }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); if (complet) ({ couple: noterC, equation: noterQ, protection: noterP })[d.genre](ok);
  };
  const TITRES = { couple: 'Quel métal s’oxyde ?', equation: 'Équation', protection: 'Protection' };
  const sel = (nom, c, options) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{nom}<select value={defi.rep[c]} onChange={ev => repondre(c, ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value="">choisir…</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ couple: 'le métal qui s’oxyde', equation: 'l’équation d’une corrosion', protection: 'interpréter une protection' }[d.genre]}</div>
    {d.genre === 'couple' && <><div style={lbl}>Une plaque {METAUX[d.gauche].de} et une plaque {METAUX[d.droite].de} sont reliées par un fil et plongées dans l’eau de mer. Voici le classement des métaux :</div><div className="sans-zoom" style={{ margin: '6px 0' }}><Classement/></div>
      {sel('Le métal oxydé est', 'a', [[d.gauche, METAUX[d.gauche].le], [d.droite, METAUX[d.droite].le]])}{sel('Dans le fil, les électrons vont', 'b', [['gd', 'de gauche à droite'], ['dg', 'de droite à gauche']])}</>}
    {d.genre === 'equation' && <><div style={lbl}>{METAUX[d.id].Le} {METAUX[d.id].m} est corrodé dans une eau qui contient du dioxygène. Les couples sont <strong>{METAUX[d.id].ion}/{METAUX[d.id].m}</strong> et <strong>O₂/HO⁻</strong>. Choisissez les <strong>plus petits multiplicateurs</strong> qui permettent d’additionner les deux demi-équations.</div>
      <Constructeur id={d.id} a={defi.rep.a} b={defi.rep.b} setA={v => repondre('a', v)} setB={v => repondre('b', v)} aide={false}/>{gagne && <Bandeau eq={M.equation(d.id)}/>}</>}
    {d.genre === 'protection' && <><div style={{ ...lbl, fontSize: 15.5 }}>{d.txt}</div>
      {sel('Le fer est protégé par', 'a', [['barriere', 'une barrière seulement'], ['sacrifice', 'un métal qui s’oxyde à sa place']])}{sel('Si le revêtement est rayé jusqu’à l’acier, le fer est-il attaqué ?', 'b', [['oui', 'oui'], ['non', 'non, tant qu’il reste du métal sacrifié']])}</>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ couple: 'Dans le classement, repérez les deux métaux : le plus à gauche cède le plus facilement ses électrons. Il est oxydé, et les électrons partent de lui.', equation: 'Comptez les électrons de chaque demi-équation, puis cherchez le plus petit nombre qui convient aux deux.', protection: 'Cherchez s’il y a, au contact de l’acier, un métal comme le zinc, l’aluminium ou le magnésium. Ils cèdent leurs électrons plus facilement que le fer.' }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}${defi.ok && d.genre === 'protection' ? ` ${d.e}` : ''}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={defi.msg}>
      {d.genre === 'couple' && <div>{METAUX[d.ox].Le} est le plus à gauche dans le classement : il cède ses électrons, il est <strong>oxydé</strong>. Les électrons partent de lui : ils vont de {d.ox === d.gauche ? 'gauche à droite' : 'droite à gauche'}. L’autre métal est protégé.</div>}
      {d.genre === 'equation' && <div>Il faut {d.n} électrons de chaque côté : oxydation × {d.a}, réduction × {d.b}. <div><Equation eq={M.equation(d.id)} taille={16}/></div></div>}
      {d.genre === 'protection' && <div>{d.e}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'couple') return <SceneCouple gauche={d.gauche} droite={d.droite} ox={gagne ? d.ox : null} t={td} etroit={etroit}/>;
    if (d.genre === 'equation') return <LoupeCorrosion gauche={d.id} droite={d.id} t={gagne ? td : 0} etroit={etroit}/>;
    return gagne ? (d.f === 'sacrifice' ? <LoupeCorrosion gauche={/magnésium/.test(d.txt) ? 'mg' : /aluminium/.test(d.txt) ? 'al' : 'zn'} t={td} etroit={etroit}/> : <LoupeCorrosion peinture="rayee" t={td} etroit={etroit}/>) : <SceneCouches metaux={['acier']} t={td} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Acier perdu</strong> : 0,05{NB}mm par an en moyenne sous l’eau de mer, d’après l’Eurocode 3 (0,25{NB}mm en 5 ans). C’est une moyenne : une corrosion locale, en trou, peut aller bien plus vite. Les dessins exagèrent la perte.</li>
      <li><strong>Usure des blocs</strong> : 0,16{NB}kg par mois est une valeur inventée. Sur une coque nue, on suppose une usure trois fois plus rapide. L’alliage d’aluminium s’use moins vite que le zinc, d’après leurs capacités (2000 et 780{NB}Ah/kg). Pour le magnésium, l’usure est supposée ; en mer, il s’use vite, on le garde pour l’eau douce.</li>
      <li><strong>Cuivre</strong> : au contact du cuivre, on suppose que l’acier s’oxyde trois fois plus vite. Tout dépend des surfaces en contact.</li>
      <li><strong>Classement des métaux</strong> : il vaut dans l’eau de mer, pour un alliage d’aluminium fabriqué pour les anodes. Un aluminium ordinaire est freiné par son film d’oxyde.</li>
      <li><strong>Peinture intacte</strong> : on la suppose parfaite et le bloc ne s’use pas. En réalité, elle a toujours de petits défauts et le bloc s’use lentement.</li>
      <li><strong>Loupe</strong> : atomes, molécules et électrons sont énormément agrandis et ralentis. Un schéma montre deux zones voisines ; sur une vraie tôle, elles sont nombreuses et mêlées. Les ions zinc et hydroxyde forment ensuite un dépôt blanc, non dessiné.</li>
      <li><strong>Gel</strong> : la place exacte du bleu sur un clou seul change d’un clou à l’autre.</li>
      <li><strong>Rouille</strong> : mélange d’oxydes de fer contenant de l’eau. Sa formation à partir de Fe²⁺ et HO⁻ n’est pas détaillée.</li>
      <li><strong>Sources</strong> : épaisseurs de l’Eurocode 3, partie 5 (site d’ArcelorMittal) ; capacités des anodes, article « Galvanic anode » de Wikipédia ; remplacement à moitié d’usure, magazine Yachting Monthly. Le bateau est inventé.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et sources" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc_(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .co-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .co-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .co-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .co-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .co-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .co-ex > *, .co-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Corrosion : comprendre et protéger un métal</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi visse-t-on des blocs de zinc sur la coque des bateaux en acier ?</div>
      {!enExplore && <div className="co-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ couple: suiviC, equation: suiviQ, protection: suiviP }[d.genre]}/></div> : <div/>}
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
          {bloc_('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Sur une coque rayée, quel bloc protège l’acier le plus longtemps ?</li>
            <li>Fixez un bloc de cuivre : l’acier perd-il plus ou moins de matière que sans bloc ?</li>
            <li>Le même bloc de zinc dure-t-il plus longtemps sur une coque nue ou sur une coque peinte et rayée ?</li>
            <li>Que se passe-t-il quand le bloc a disparu ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>La corrosion est une oxydo-réduction : le métal est oxydé, le dioxygène est réduit, en présence d’eau.</li><li>Barrière : la peinture prive le fer d’eau et de dioxygène. Elle ne protège plus là où elle est rayée.</li><li>L’inox et l’aluminium se couvrent d’un film d’oxyde étanche. L’or et le platine, métaux nobles, ne s’oxydent pas.</li><li>Anode sacrificielle : un métal qui cède plus facilement ses électrons que le fer s’oxyde à sa place. Il doit toucher l’acier et l’eau.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
