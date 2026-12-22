import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, Formule, lireNombre, accepte, diagnostiquer } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Chips, coordSvg } from "./exploAnim";
import { StyleForces, useHorloge, reduit } from "./Sti1ForcesScenes";
import * as M from "./sti2dAccuModele";
import { Equation, Bandeau, borner, VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneVelo } from "./Sti2dPacScenes";
import { SceneElement, SceneBatterie, SceneAfficheur, SceneBalance, GrapheNiveau, SvgCarteDifference, SvgCarteDecharge, SvgCarteMasse, SvgCarteCharge, SvgCarteRecharge } from "./Sti2dAccuScenes";

// ====================================================
// SIM 479 — « Accumulateur : décharge, charge et bilan de matière » (terminale STI2D, « Oxydo-réduction : piles, accumulateurs et piles à combustible »).
//  Capacités, données et modèle : en-tête de sti2dAccuModele.js. La batterie d'un vélo électrique, ouverte : décharge, bilan de matière, charge.
//  Notations (ordre d'apparition) : e⁻, U (tension, V), I (intensité, A), Q (charge, C ou Ah), Δt (durée, s ou h), n (quantité de matière, mol), F (charge d'une mole d'électrons, C·mol⁻¹), m (masse, g), M (masse molaire, g·mol⁻¹).
// ====================================================
const { NB, nbf, LFP } = M, LFPC = M.enCharge(LFP);
const SIM_ID = 479, CLE = 'sti2-accu-p1';
declarerDefis(SIM_ID, [['sens', 'Charge ou décharge ?'], ['masse', 'Masse formée pendant une décharge'], ['duree', 'Durée d’une recharge']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { boxSizing: 'border-box', maxWidth: '100%', minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLOC = { background: '#fff', border: `1.5px solid ${KIT.bord}`, borderRadius: 12, padding: '6px 10px', margin: '8px 0' };
const E1 = <mrow><mi>n</mi><mo>(</mo><msup><mi>e</mi><mo>−</mo></msup><mo>)</mo></mrow>;
const F_Q = <Formule><mi>Q</mi><mo>=</mo><mi>I</mi><mo>×</mo><mi mathvariant="normal">Δ</mi><mi>t</mi></Formule>;
const F_NE = <Formule>{E1}<mo>=</mo><mfrac><mi>Q</mi><mi>F</mi></mfrac></Formule>;
const F_M = <Formule><mi>m</mi><mo>=</mo><mi>n</mi><mo>×</mo><mi>M</mi></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.ac-scene) { max-height: 48vh; } [data-scene-haut] .ac-scene [data-equation] { padding-right: 94px !important; } [data-scene-haut] .ac-scene [data-equation] > span { font-size: 15px !important; } }';
const eqBloc = eq => <div style={{ ...BLOC, textAlign: 'center' }}><Equation eq={eq}/></div>;
// Aller simple qui recommence : 0 → 1 en dur secondes, puis une pause
const aller = (t, dur = 18) => borner((Math.max(0, t) % (dur + 2.6) - 0.6) / dur);

export function SimulationAccuSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviS, noterS] = useCompteurDefi(), [suiviM, noterM] = useCompteurDefi(), [suiviD, noterD] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [uCh, setUCh] = useState(3.0), iCh = M.courantCharge(uCh), charge = iCh > 0.01, tensionOk = charge && uCh < M.U_MAX + 0.01;
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 6.2), tU = useHorloge(enGuide && charge, `u${guide.etape}`, 6.2);
  const ETAPES = [
    { id: 'reel', titre: 'Rouler, puis recharger',
      texte: <>La batterie de ce vélo électrique alimente le moteur. Le soir, on la branche sur un chargeur, et elle peut resservir le lendemain. La pile d’une télécommande, elle, se jette quand elle est usée.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui distingue un accumulateur d’une pile ?', ordreFixe: true, bonne: 1,
        options: ['Il fonctionne sans aucune réaction chimique', 'Sa réaction chimique peut être inversée', 'Il garde des électrons en réserve'],
        expl: 'Dans les deux cas, une réaction chimique fournit l’énergie électrique. Dans un accumulateur, un chargeur peut faire la réaction en sens inverse : les réactifs de départ se reforment. Une batterie est un assemblage d’accumulateurs.',
        indice: 'Que doit-il se passer pendant la nuit pour que la batterie resserve ?' } },
    { id: 'element', titre: 'La batterie ouverte',
      retenirTitre: 'Pile ou accumulateur', retenir: <SvgCarteDifference/>,
      texte: <>La batterie contient douze éléments <strong>lithium-ion</strong> en série. Chacun a une tension U = 3,2{NB}V.<div style={{ margin: '8px 0' }}><SceneBatterie t={tg}/></div>Le schéma montre <strong>un élément chargé</strong>, en coupe : deux électrodes, séparées par un <strong>électrolyte</strong>.</>,
      tache: { type: 'qcm', q: 'Où se trouve le lithium quand l’élément est chargé ?', ordreFixe: true, bonne: 0,
        options: ['Entre les feuillets de graphite', 'Dans le phosphate de fer', 'Au milieu, dans l’électrolyte'],
        expl: 'Le lithium est logé entre les feuillets de carbone du graphite. Cet ensemble se note LiC₆ : un lithium pour six carbones. Ce n’est pas un morceau de lithium métallique.',
        indice: 'Cherchez les boules violettes sur le schéma.' } },
    { id: 'poles', titre: 'L’élément alimente le moteur',
      texte: <>On relie l’élément à un petit moteur : il se <strong>décharge</strong>. Suivez les électrons, en vert. Rappel : à l’extérieur d’un générateur, les électrons vont du pôle − au pôle +.</>,
      tache: { type: 'qcm', q: 'Quel est le pôle − de cet élément ?', ordreFixe: true, bonne: 2,
        options: ['Le phosphate de fer', 'L’électrolyte', 'Le graphite'],
        expl: 'Les électrons quittent le graphite par le fil : c’est le pôle −. Ils arrivent au phosphate de fer : c’est le pôle +. Le courant I va dans l’autre sens, du pôle + au pôle −.',
        indice: 'De quelle électrode les électrons partent-ils ?' } },
    { id: 'moins', titre: 'Au pôle −, des électrons sont cédés',
      texte: <>La polarité donne une information sur la réaction : à la décharge, les électrons sortent par le pôle −. Une espèce les y a donc cédés :{eqBloc(LFP.moins)}</>,
      tache: { type: 'qcm', q: 'Quel est le rôle de LiC₆ ?', ordreFixe: true, bonne: 1,
        options: ['C’est l’oxydant : il est réduit', 'C’est le réducteur : il est oxydé', 'C’est l’électrolyte : il conduit le courant'],
        expl: 'Une espèce qui cède des électrons est un réducteur, et elle subit une oxydation. À la décharge, le réducteur est toujours au pôle −.',
        indice: 'Oxydation : perte d’électrons. Réduction : gain d’électrons.' } },
    { id: 'plus', titre: 'Au pôle +, des électrons sont captés',
      texte: <>Les électrons arrivent par le fil au pôle +, où ils sont captés :{eqBloc(LFP.plus)}Les deux couples oxydant/réducteur sont <strong style={{ whiteSpace: 'nowrap' }}>C₆/LiC₆</strong> et <strong style={{ whiteSpace: 'nowrap' }}>FePO₄/LiFePO₄</strong>.</>,
      tache: { type: 'qcm', q: 'Quel est l’oxydant qui réagit à la décharge ?', ordreFixe: true, bonne: 2,
        options: ['LiFePO₄', 'C₆', 'FePO₄'],
        expl: 'FePO₄ capte des électrons : c’est l’oxydant, écrit en premier dans son couple. Il est réduit en LiFePO₄. L’ion Li⁺ vient simplement se loger à côté de lui.',
        indice: 'L’oxydant est un réactif, et il est écrit en premier dans son couple.' } },
    { id: 'ions', titre: 'Et les ions lithium ?',
      texte: <>À chaque électron cédé, un ion <strong>Li⁺</strong> quitte aussi le graphite. Comparez les deux chemins.</>,
      tache: { type: 'qcm', q: 'Quel est le trajet des ions Li⁺ et des électrons ?', ordreFixe: true, bonne: 0,
        options: ['Li⁺ par l’électrolyte, électrons par le fil', 'Li⁺ par le fil, électrons par l’électrolyte', 'Li⁺ et électrons ensemble, par le fil'],
        expl: 'L’électrolyte laisse passer les ions, pas les électrons. Les électrons doivent donc passer par le fil, où ils font tourner le moteur. Il part autant de Li⁺ que d’électrons.',
        indice: 'Suivez une étiquette violette, puis une pastille verte.' } },
    { id: 'somme', titre: 'L’équation de la décharge',
      retenirTitre: 'À la décharge', retenir: <SvgCarteDecharge/>,
      texte: <>On additionne les deux demi-équations :<div style={{ ...BLOC, fontSize: 14.5 }}><div>pôle − : <Equation eq={LFP.moins} taille={15.5}/></div><div>pôle + : <Equation eq={LFP.plus} taille={15.5}/></div></div>Un électron est cédé, un électron est capté : il n’y a rien à multiplier.</>,
      tache: { type: 'qcm', q: 'Quelle est l’équation de la réaction ?', ordreFixe: true, bonne: 1,
        options: ['C₆ + LiFePO₄ → LiC₆ + FePO₄', 'LiC₆ + FePO₄ → C₆ + LiFePO₄', 'LiC₆ + LiFePO₄ → C₆ + FePO₄'],
        expl: 'Li⁺ et e⁻ sont des deux côtés : ils se simplifient. Au total, le lithium passe d’une électrode à l’autre.',
        indice: 'Écrivez tous les réactifs à gauche, tous les produits à droite, puis supprimez ce qui est des deux côtés.' } },
    { id: 'charge', titre: 'Une heure de promenade',
      texte: <>L’élément débite un courant d’intensité I = 3,0{NB}A pendant une durée Δt = 1{NB}h. La charge électrique Q qui a circulé, en coulombs (C), vaut :{F_Q}avec I en ampères et <strong>Δt en secondes</strong>. Rappel{NB}: 1{NB}h = 3600{NB}s.</>,
      tache: { type: 'num', q: 'Charge Q', unite: 'C', vrai: 10800, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Durée en secondes : Δt = 3600 s.', `Q = I × Δt = 3,0 × 3600 = 10${NB}800 C.`],
        pieges: [[3, 'C’est la charge en ampères-heures (Ah). Mettez la durée en secondes pour obtenir des coulombs.'], [180, 'Une heure dure 3600 s : 60 minutes de 60 secondes.'], [1200, 'La charge est le produit de I par Δt, pas leur quotient.']],
        expl: `Q = 10${NB}800 C. Sur une batterie, on lit plutôt 3,0 Ah (ampères-heures) : 1 Ah = 3600 C.`, indice: 'Remplacez 1 h par 3600 s, puis multipliez par l’intensité.' } },
    { id: 'quantite', titre: 'Combien d’ions lithium ?',
      texte: <>La charge Q = 10{NB}800{NB}C est portée par des électrons. Une mole d’électrons porte la charge F = 96{NB}500{NB}C·mol⁻¹. La quantité d’électrons est donc :{F_NE}Il part <strong>un ion Li⁺ par électron</strong> : n(Li⁺) = n(e⁻).</>,
      tache: { type: 'num', q: 'Quantité n(Li⁺) déplacée', unite: 'mol', vrai: 10800 / 96500, tol: 0.03, cs: 2, affiche: v => M.sig(v, 3),
        calcul: () => [`n(e⁻) = frac(Q|F) = frac(10${NB}800|96${NB}500) = 0,112 mol.`, 'n(Li⁺) = n(e⁻) = 0,112 mol.'],
        pieges: [[96500 / 10800, 'Le quotient est inversé : c’est Q divisé par F.'], [10800 / 193000, 'Un seul électron accompagne chaque ion Li⁺ : on ne divise pas par 2.'], [3 / 96500, 'Prenez la charge en coulombs, pas en ampères-heures.', 0.05]],
        expl: '0,112 mol d’ions Li⁺ sont passés d’une électrode à l’autre.', indice: 'Divisez la charge par F. Le résultat est plus petit que 1.' } },
    { id: 'masse', titre: 'Peser les deux électrodes',
      texte: <>Pendant la promenade, n = 0,112{NB}mol de lithium a quitté le graphite. Sa masse est :{F_M}La masse molaire du lithium est M(Li) = 6,94{NB}g·mol⁻¹.</>,
      tache: { type: 'num', q: 'Masse de lithium déplacée', unite: 'g', vrai: 0.777, tol: 0.03, cs: 2, affiche: v => nbf(v, 2),
        calcul: () => ['m = n × M = 0,112 × 6,94 = 0,78 g.'],
        pieges: [[61.96, 'La masse est le produit de n par M, pas leur quotient.'], [0.01614, 'La masse est le produit de n par M, pas leur quotient.'], [6.94, 'C’est la masse d’une mole : ici, il n’y a que 0,112 mol.']],
        expl: 'Le pôle − perd 0,78 g, le pôle + gagne 0,78 g. La masse de l’élément ne change pas : rien n’entre, rien ne sort.', indice: 'Multipliez la quantité par la masse molaire.' } },
    { id: 'brancher', titre: 'On branche le chargeur',
      retenirTitre: 'De l’intensité à la masse', retenir: <SvgCarteMasse/>,
      texte: <>De retour au garage, le chargeur remplace le moteur. Il va <strong>forcer</strong> les électrons à circuler. Pour recharger, il faut reformer LiC₆ dans le graphite.</>,
      tache: { type: 'qcm', q: 'Dans quel sens le chargeur pousse-t-il les électrons ?', ordreFixe: true, bonne: 0,
        options: ['Du phosphate de fer vers le graphite', 'Du graphite vers le phosphate de fer', 'Des deux électrodes vers l’électrolyte'],
        expl: 'Les électrons font le trajet inverse. Les ions Li⁺ aussi : ils retraversent l’électrolyte et se logent de nouveau dans le graphite.',
        indice: 'Pendant la décharge, ils allaient du graphite au phosphate de fer. Que faut-il faire pour revenir en arrière ?' } },
    { id: 'inverse', titre: 'Tout s’inverse, sauf les pôles',
      texte: <>À la charge, les demi-équations se lisent à l’envers :<div style={{ ...BLOC, fontSize: 14.5 }}><div>pôle − : <Equation eq={LFPC.moins} taille={15.5}/></div><div>pôle + : <Equation eq={LFPC.plus} taille={15.5}/></div></div>Le graphite reste le pôle −, le phosphate de fer reste le pôle +.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il au pôle − pendant la charge ?', ordreFixe: true, bonne: 2,
        options: ['Une oxydation : LiC₆ cède des électrons', 'Aucune réaction : seul le pôle + travaille', 'Une réduction : C₆ capte des électrons'],
        expl: 'À la charge, l’oxydant est C₆, au pôle −, et le réducteur est LiFePO₄, au pôle +. On dit « pôle » plutôt qu’« anode » ou « cathode », car ces deux noms suivent la réaction (anode : oxydation) : ils changent d’électrode à la charge.',
        indice: 'De quel côté de la flèche sont les électrons, dans la demi-équation du pôle − ?' } },
    { id: 'tension', titre: 'Régler la tension du chargeur',
      retenirTitre: 'À la charge', retenir: <SvgCarteCharge/>,
      texte: <>L’élément a une tension de 3,2{NB}V. Le fabricant interdit de dépasser 3,6{NB}V. Réglez le chargeur pour que l’élément se charge, sans danger.
        <label style={{ ...BLOC, display: 'block', fontWeight: 700 }}>Tension du chargeur : {nbf(uCh, 1)}{NB}V<input type="range" min={2.8} max={4} step={0.1} value={uCh} onChange={ev => setUCh(Math.round(+ev.target.value * 10) / 10)} aria-label="Tension du chargeur, en volts" style={{ width: '100%', minHeight: 40 }}/><span role="status" style={{ display: 'block', color: tensionOk ? VERT : ORANGE }}>courant de charge : {nbf(iCh, 1)}{NB}A</span></label></>,
      tache: { type: 'action', ok: tensionOk, consigne: tensionOk ? 'L’élément se charge. Le chargeur doit imposer une tension supérieure à celle de l’élément : c’est ainsi qu’il force la réaction à s’inverser.' : charge ? 'Il se charge, mais la tension dépasse 3,6 V : l’élément s’abîme et peut chauffer dangereusement. Baissez-la.' : 'Aucun courant ne passe : la tension du chargeur ne dépasse pas celle de l’élément. Augmentez-la.' } },
    { id: 'duree', titre: 'Combien de temps pour tout recharger ?',
      texte: <>Après plusieurs sorties, la batterie est vide. Pour la remplir, il faut faire circuler Q = 10{NB}Ah. Le chargeur fournit I = 5,0{NB}A.{F_Q}Avec Q en Ah et I en A, la durée Δt est en heures.</>,
      tache: { type: 'num', q: 'Durée Δt de la recharge', unite: 'h', vrai: 2, tol: 0.02, cs: 1, affiche: v => nbf(v, 1),
        calcul: () => ['Δt = frac(Q|I) = frac(10|5,0) = 2,0 h.'],
        pieges: [[50, 'Q = I × Δt, donc on divise Q par I.'], [0.5, 'Le quotient est inversé : c’est Q divisé par I.'], [7200, 'C’est la durée en secondes. Elle est demandée en heures.'], [120, 'C’est la durée en minutes. Elle est demandée en heures.']],
        expl: 'Il faut 2,0 h. En pratique, c’est un peu plus long : le chargeur réduit l’intensité à la fin.', indice: 'Isolez Δt dans la relation, puis remplacez.' } },
    { id: 'bilan', titre: 'Le bilan d’un cycle complet',
      retenirTitre: 'Bien recharger', retenir: <SvgCarteRecharge/>,
      texte: <>Une décharge complète, puis une charge complète, forment un <strong>cycle</strong>. Pour un élément :
        <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14 }}><thead><tr>{['', 'Décharge', 'Charge'].map(h => <th key={h} style={{ border: `1px solid ${KIT.bord}`, padding: '5px 7px' }}>{h}</th>)}</tr></thead><tbody>
          {[['Charge Q', `10${NB}Ah`, `10${NB}Ah`], ['Électrons et Li⁺', `0,373${NB}mol`, `0,373${NB}mol`], ['Lithium déplacé', `2,6${NB}g`, `2,6${NB}g, au retour`], ['LiFePO₄', `58,9${NB}g formés`, `58,9${NB}g consommés`]].map(l => <tr key={l[0]}>{l.map((v, i) => <td key={i} style={{ border: `1px solid ${KIT.bord}`, padding: '5px 7px', fontWeight: i ? 700 : 400 }}>{v}</td>)}</tr>)}
        </tbody></table></div>
        En théorie, on revient exactement au départ. En réalité, un peu de lithium reste bloqué à chaque cycle : la batterie <strong>vieillit</strong> et perd de la capacité.<br/><strong>Sécurité :</strong> une batterie choquée, percée ou gonflée peut prendre feu : on ne la recharge plus, on la rapporte au vendeur.<br/>À vous d’explorer : tirez la poignée entre « charger » et « rouler ».</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const pile = (...l) => <div className="ac-scene" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}><style>{STYLE_ETROIT}</style>{l}</div>;
  const sceneGuide = () => {
    const eq = c => <Bandeau key="e" eq={c ? LFPC.bilan : LFP.bilan} etats={!etroit}/>, el = o => <div key="c"><SceneElement t={tg} phi={aller(tg)} etroit={etroit} {...o}/></div>;
    const alterne = t => { const c = t % 13, roule = c < 7; return { batterie: true, cycliste: roule, branche: !roule, moteur: roule, d: 95 * (Math.floor(t / 13) * 7 + Math.min(7, c)), niveau: roule ? 0.95 - 0.11 * c : 0.18 + 0.128 * (c - 7) }; };
    if (idE === 'reel') return <SceneVelo {...alterne(tg)} etroit={etroit}/>;
    if (idE === 'element') return el({ phi: 0, montre: { circuit: false }, etat: 'repos' });
    if (idE === 'poles') return el({ montre: { ions: false }, poles: reussie, sens: reussie });
    if (['moins', 'plus'].includes(idE)) return el({ poles: true, sens: true });
    if (idE === 'ions') return el({ poles: true, sens: true });
    if (idE === 'somme') return pile(reussie && eq(), el({ poles: true, sens: true }));
    if (idE === 'charge' || idE === 'quantite') return pile(eq(), <div key="a"><SceneAfficheur u={idE === 'charge' ? borner((tg % 11) / 8) : 1} etroit={etroit}/></div>, !etroit && el({ poles: true, sens: true, phi: 0.3 * aller(tg, 8) }));
    if (idE === 'masse') { const u = 0.3 * aller(tg, 8), A = M.ACCUS.lfp, a = A.masses(1), b = A.masses(1 - (reussie ? u : 0.3)); return pile(eq(), <div key="b"><SceneBalance masses={b.map((x, i) => [x[0], x[1], a[i][1]])} chiffres={reussie} dec={2} etroit={etroit}/></div>, !etroit && el({ poles: true, sens: true, phi: u })); }
    if (idE === 'brancher') return pile(eq(reussie), el({ appareil: 'chargeur', etat: reussie ? 'charge' : 'repos', phi: reussie ? 1 - aller(tg) : 1, poles: true, sens: reussie }));
    if (idE === 'inverse') return pile(eq(true), el({ appareil: 'chargeur', etat: 'charge', phi: 1 - aller(tg), poles: true, sens: true }));
    if (idE === 'tension') return pile(eq(true), el({ appareil: 'chargeur', affiche: `${nbf(uCh, 1)} V`, etat: charge ? 'charge' : 'repos', phi: 1 - aller(tU), poles: true, sens: charge }));
    if (idE === 'duree') return pile(eq(true), <div key="v"><SceneVelo batterie branche cycliste={false} moteur={false} niveau={aller(tg, 9)} etroit={etroit}/></div>);
    const c = tg % 41.2 >= 20.6; return pile(eq(c), el({ appareil: c ? 'chargeur' : 'moteur', etat: c ? 'charge' : 'decharge', phi: c ? 1 - aller(tg) : aller(tg), poles: true, sens: true }));
  };

  // ════════════════ EXPLORATION ════════════════
  const [accu, setAccu] = useState('lfp'), [cmd, setCmd] = useState(6), [touche, setTouche] = useState(false), [ex, setEx] = useState(M.depart);
  const A = M.ACCUS[accu], reglage = useRef({}), refS = useRef(null), prise = useRef(false), saisie = useRef(false);
  useEffect(() => { reglage.current = { cmd, touche, accu }; }, [cmd, touche, accu]);
  useEffect(() => {
    if (!enExplore || reduit()) return undefined;
    let id, der = null;
    const pas = now => { const dt = der === null ? 0 : Math.min((now - der) / 1000, 0.05), r = reglage.current; der = now; if (r.accu) setEx(s => M.avancer(s, dt, r.cmd, r.accu, !r.touche)); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [enExplore]);
  const Icmd = touche ? cmd : ex.sens > 0 ? A.depart : -A.Icharge, Ir = M.courantReel(ex, cmd, accu, !touche), etat = Ir > 0 ? 'decharge' : Ir < 0 ? 'charge' : 'repos', pasI = accu === 'lfp' ? 0.5 : 1;
  const poser = v => { setTouche(true); const w = Math.min(A.Imax, Math.max(-A.Icharge, Math.round(v / pasI) * pasI)); setCmd(Math.abs(w) < A.Imax * 0.06 ? 0 : w); };
  const changerAccu = a => { setAccu(a); setTouche(false); setCmd(M.ACCUS[a].depart); setEx(M.depart()); };
  const eqsA = etat === 'charge' || (etat === 'repos' && Icmd < 0) ? M.enCharge(A.eqs) : A.eqs, Qah = (1 - ex.niv) * A.cap, ne = M.nElectrons(M.enCoulombs(Qah)), pleines = A.masses(1), reste = Ir > 0 ? ex.niv * A.cap / Ir : Ir < 0 ? Qah / -Ir : null;
  const message = Icmd > 0 && ex.niv <= 0 ? 'Élément déchargé : les réactifs sont épuisés, plus aucun courant. Tirez la poignée vers « charger ».'
    : Icmd < 0 && ex.niv >= 1 ? 'Élément chargé : le chargeur s’arrête.'
      : Ir === 0 ? 'Au repos : aucun courant, aucune réaction. Le niveau de charge ne change pas.'
        : `${Ir > 0 ? 'Décharge' : 'Charge'} à ${nbf(Math.abs(Ir), accu === 'lfp' ? 1 : 0)}${NB}A : ${Ir > 0 ? 'vide' : 'plein'} dans ${nbf(reste, 1)}${NB}h.`;
  const gestes = { onPointerMove: ev => { if (prise.current && refS.current) { const x = coordSvg(refS.current, ev).X - 230; poser(x >= 0 ? x / 172 * A.Imax : x / 172 * A.Icharge); } }, onPointerUp: () => { prise.current = false; }, onPointerCancel: () => { prise.current = false; },
    onClick: ev => { if (saisie.current) ev.stopPropagation(); saisie.current = false; } };                    // sinon, sur téléphone, lâcher la poignée ouvre le plein écran
  const commande = { I: Icmd, min: -A.Icharge, max: A.Imax, refSvg: refS, gestes, invite: !touche, props: { onPointerDown: ev => { ev.preventDefault(); refS.current.setPointerCapture?.(ev.pointerId); prise.current = true; saisie.current = true; },
    onKeyDown: ev => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[ev.key]; if (k) { ev.preventDefault(); setTouche(true); setCmd(Math.min(A.Imax, Math.max(-A.Icharge, Icmd + k * pasI))); } } } };
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const exploration = (
    <div className="ac-ex">
      <div className="ac-col">
        <Bandeau eq={eqsA.bilan}/>
        <div><SceneElement accu={accu} phi={1 - ex.niv} t={ex.t} etroit={etroit} etat={etat} appareil={Icmd < 0 ? 'chargeur' : 'moteur'} poles sens commande={commande} maxWidth={600}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{touche ? `Une seconde à l’écran représente ${M.PAS_MIN}${NB}minutes.` : 'Tirez la pastille orange : à gauche pour charger, à droite pour débiter.'}</div>
        <div role="status" style={{ ...lbl, fontWeight: 700, textAlign: 'center', minHeight: 44 }}>{message}</div>
        {accu === 'plomb' && <div style={{ ...lbl, textAlign: 'center' }}>Les cristaux blancs sont du sulfate de plomb PbSO₄ : il se forme sur les deux électrodes.</div>}
        <Chips items={[['Niveau', `${Math.round(ex.niv * 100)}${NB}%`, VERT], ['Q débitée', `${nbf(Qah, 1)}${NB}Ah`, BLEU], ['n(e⁻) passés', `${nbf(ne, 3)}${NB}mol`, VERT]]}/>
      </div>
      <div className="ac-col">
        <label style={{ ...styleBoite, ...lbl, fontWeight: 700, display: 'block', boxSizing: 'border-box', width: '100%', minWidth: 0 }}>Accumulateur étudié (un élément)<select value={accu} onChange={ev => changerAccu(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(M.ACCUS).map(([k, a]) => <option key={k} value={k}>{`${a.nom} : ${nbf(a.U, 1)} V, ${a.cap} Ah`}</option>)}</select></label>
        <div style={{ ...BLOC, margin: 0, fontSize: 14.5 }}><div>pôle − ({etat === 'charge' ? 'réduction' : 'oxydation'}) : <Equation eq={eqsA.moins} taille={15}/></div><div>pôle + ({etat === 'charge' ? 'oxydation' : 'réduction'}) : <Equation eq={eqsA.plus} taille={15}/></div></div>
        <div><GrapheNiveau pts={ex.pts} h={ex.h} niv={ex.niv} etroit={etroit}/></div>
        <div><SceneBalance masses={A.masses(ex.niv).map((x, i) => [x[0], x[1], pleines[i][1]])} dec={accu === 'lfp' ? 2 : 1} etroit={etroit} note="elle ne change pas" maxWidth={560}/></div>
        {reduit() && <button type="button" onClick={() => { setTouche(true); setCmd(Icmd); setEx(s => M.avancer(s, 2, Icmd, accu, false)); }} style={styleBouton(true, VERT)}>Avancer de 10{NB}minutes</button>}
        {bloc('precis', `Réglage précis de l’intensité`, <label style={{ ...lbl, fontWeight: 700 }}>{Icmd < 0 ? 'Charge' : 'Décharge'} : {nbf(Math.abs(Icmd), 1)}{NB}A<input type="range" min={-A.Icharge} max={A.Imax} step={pasI} value={Icmd} onChange={ev => { setTouche(true); setCmd(+ev.target.value); }} aria-label="Intensité : négative pour charger, positive pour débiter, en ampères" style={{ width: '100%', minHeight: 36 }}/></label>)}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('sens');
  const RIEN = { sens: { a: '', b: '', c: '' }, masse: { x: '' }, duree: { x: '' } };
  const nouveauDefi = g => setDefi(o => ({ no: (o ? o.no : 0) + 1, d: M.tirageDefi(g, o && o.d), rep: RIEN[g], verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, td = useHorloge(enDefi, d ? d.genre : '', 6.2);
  const repondre = (c, v) => setDefi(o => ({ ...o, rep: { ...o.rep, [c]: v }, verifie: false }));
  const complet = d && Object.values(defi.rep).every(v => String(v).trim() !== '');
  const NOTER = { sens: noterS, masse: noterM, duree: noterD };
  const verifier = () => {
    const r = defi.rep; let ok = false, msg = '';
    if (d.genre === 'sens') {
      const v = M.reponseSens(d), okA = r.a === v.a, okB = r.b === v.b, okC = r.c === v.c; ok = okA && okB && okC;
      msg = !complet ? 'Répondez aux trois questions avant de vérifier.' : ok ? 'Juste.' : !okA ? 'Comparez la flèche à ce qui se passe quand l’élément alimente un moteur.' : !okB ? 'Le fonctionnement est juste. Au pôle −, des électrons sont-ils cédés ou captés ?' : 'Le reste est juste. Les ions Li⁺ vont vers la même électrode que les électrons.';
    } else { const x = lireNombre(r.x); ok = accepte(x, r.x, d.vrai, M.TOL); msg = ok ? `Juste : ${d.genre === 'masse' ? `${M.sig(d.vrai, 2)} g` : `${nbf(d.vrai, 1)} h`}.` : diagnostiquer(r.x, d.vrai, { pieges: M.piegesDefi(d), tol: M.TOL }); }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); if (complet) NOTER[d.genre](ok);
  };
  const TITRES = { sens: 'Quel sens ?', masse: 'Masse formée', duree: 'Recharge' }, TITRES_L = { sens: 'charge ou décharge', masse: 'masse formée', duree: 'durée de recharge' };
  const sel = (nom, c, options) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{nom}<select value={defi.rep[c]} onChange={ev => repondre(c, ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value="">choisir…</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  const saisir = u => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Réponse : <input inputMode="text" value={defi.rep.x} onChange={ev => repondre('x', ev.target.value)} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }} aria-label={`Votre réponse, en ${u}`} style={{ ...champ, width: 120 }}/> {u}</label>;
  const INDICE = d && d.genre === 'sens' ? { electrons: 'le sens des électrons dans le fil', ions: 'le sens des ions Li⁺ dans l’électrolyte', courant: 'le sens du courant I dans le fil' }[d.indice] : '';
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES_L[d.genre]}</div>
    {d.genre === 'sens' && <><div style={lbl}>Un élément lithium-ion est relié à un appareil inconnu. Le schéma donne ses pôles et <strong>{INDICE}</strong>.</div>
      {sel('L’élément est', 'a', [['charge', 'en charge'], ['decharge', 'en décharge']])}{sel('Au pôle − a lieu', 'b', [['oxydation', 'une oxydation'], ['reduction', 'une réduction']])}{sel('Les ions Li⁺ vont', 'c', [['moins', 'vers le pôle −'], ['plus', 'vers le pôle +']])}</>}
    {d.genre === 'masse' && <><div style={lbl}>Un élément lithium-ion débite un courant I = <strong>{nbf(d.I, 1)}{NB}A</strong> pendant Δt = <strong>{d.min}{NB}min</strong>. Au pôle +{NB}:<div><Equation eq={LFP.plus} taille={16}/></div>Données : F = 96{NB}500{NB}C·mol⁻¹ ; M(LiFePO₄) = 157,8{NB}g·mol⁻¹. Calculez la masse de LiFePO₄ formée, avec <strong>2 chiffres significatifs</strong>.</div>{saisir('g')}</>}
    {d.genre === 'duree' && <><div style={lbl}>Une batterie a une capacité de <strong>{d.cap}{NB}Ah</strong> : c’est la charge qu’elle fournit quand elle est pleine. Son niveau est de <strong>{d.niv}{NB}%</strong>. On la branche sur un chargeur qui fournit I = <strong>{nbf(d.I, 1)}{NB}A</strong>. Combien d’heures faut-il pour atteindre 100{NB}% ?</div>{saisir('h')}</>}
    <IndiceDefi key={`indice${defi.no}`} cache={defi.verifie && defi.ok}>{{ sens: 'En décharge, les électrons sortent du pôle − par le fil. Les ions Li⁺ vont toujours vers la même électrode que les électrons. Le courant I va en sens inverse des électrons.', masse: <>Trois étapes : la charge (Δt en secondes), la quantité d’électrons, égale à celle de LiFePO₄, puis la masse.{F_Q}{F_NE}{F_M}</>, duree: <>Calculez d’abord la charge qui manque, en Ah. Avec I en A, la durée sera en heures.{F_Q}</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && complet} key={`corr${defi.no}${defi.msg}`}>
      {d.genre === 'sens' && <div>{d.etat === 'decharge' ? 'Les électrons sortent du pôle − : c’est une décharge. Au pôle −, une espèce cède ces électrons : oxydation. Les ions Li⁺ vont, comme les électrons, vers le pôle +.' : 'Les électrons arrivent au pôle − : un chargeur les y force, c’est une charge. Au pôle −, ils sont captés : réduction. Les ions Li⁺ vont, comme eux, vers le pôle −.'}</div>}
      {d.genre === 'masse' && <div style={{ lineHeight: 2.5 }}>{`Q = I × Δt = ${nbf(d.I, 1)} × ${d.min * 60} = ${nbf(d.I * d.min * 60, 0)} C.`}<br/>{indicesProfond(`n = frac(Q|F) = frac(${nbf(d.I * d.min * 60, 0)}|96${NB}500) = ${M.sig(M.nElectrons(d.I * d.min * 60), 3)} mol.`)}<br/>{`m = n × M = ${M.sig(M.nElectrons(d.I * d.min * 60), 3)} × 157,8 = ${M.sig(d.vrai, 2)} g.`}</div>}
      {d.genre === 'duree' && <div style={{ lineHeight: 2.5 }}>{`Il manque ${100 - d.niv} % de ${d.cap} Ah : Q = ${nbf(d.cap * (100 - d.niv) / 100, 1)} Ah.`}<br/>{indicesProfond(`Δt = frac(Q|I) = frac(${nbf(d.cap * (100 - d.niv) / 100, 1)}|${nbf(d.I, 1)}) = ${nbf(d.vrai, 1)} h.`)}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    const juste = defi.verifie && defi.ok;
    if (d.genre === 'sens') return <SceneElement miroir={d.miroir} t={td} phi={juste ? (d.etat === 'charge' ? 1 - aller(td) : aller(td)) : 0.5} etat={d.etat} fige={!juste} montre={{ ions: juste }} appareil={juste ? (d.etat === 'charge' ? 'chargeur' : 'moteur') : 'inconnu'} poles sens={juste ? true : d.indice} etroit={etroit}/>;
    if (d.genre === 'masse') return <SceneElement t={td} phi={aller(td)} poles sens etroit={etroit}/>;
    return <SceneVelo batterie branche cycliste={false} moteur={false} niveau={juste ? d.niv / 100 + (1 - d.niv / 100) * aller(td, 6) : d.niv / 100} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Élément du vélo</strong> : lithium-ion « LFP » (lithium, fer, phosphate), 3,2{NB}V en décharge et 3,6{NB}V au plus en charge (Wikipédia, « LFP battery »).</li>
      <li><strong>Valeurs inventées, mais réalistes</strong> : capacité de 10{NB}Ah, intensités et durées ; pour la voiture, un élément de 40{NB}Ah et 600{NB}g d’électrolyte.</li>
      <li><strong>Bilan de matière</strong> : on suppose que toute la charge sert à la réaction et que les réactifs sont utilisés entièrement. En réalité, il en reste toujours. Les masses des balances ne comptent que ces réactifs, sans le boîtier ni les feuilles de métal.</li>
      <li><strong>Tension et intensité</strong> : supposées constantes. En réalité, la tension varie un peu et le chargeur réduit l’intensité en fin de charge. À l’étape du chargeur, le lien entre la tension et le courant est simplifié.</li>
      <li><strong>Dessins</strong> : atomes et ions énormément agrandis, 16 lithium au lieu de milliards de milliards. C₆ représente six atomes de carbone du graphite, pas une molécule. L’électrolyte contient aussi d’autres ions, non dessinés. Le trait gris au milieu est un séparateur poreux, qui évite le contact des électrodes.</li>
      <li><strong>Accumulateur au plomb</strong> : l’acide sulfurique est noté H⁺ et SO₄²⁻, comme dans l’équation. Une batterie de voiture de 12{NB}V contient six éléments.</li>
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
        .ac-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ac-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ac-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1120px; margin: 0 auto; }
        @media (min-width: 1000px) { .ac-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .ac-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ac-col .xa-chips { display: grid; width: 100%; gap: 8px; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 0; }
        .ac-ex > *, .ac-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Accumulateur : décharge, charge et bilan de matière</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Ce qui se passe dans la batterie d’un vélo quand il roule, puis quand on le branche.</div>
      {!enExplore && <div className="ac-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ sens: suiviS, masse: suiviM, duree: suiviD }[d.genre]}/></div> : <div/>}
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
            <li>Passez de « rouler » à « charger ». Qu’est-ce qui s’inverse ? Qu’est-ce qui ne change pas ?</li>
            <li>Doublez l’intensité de décharge. Que devient la pente de la courbe ?</li>
            <li>Arrêtez à 50{NB}%. Quelle masse le pôle + a-t-il gagnée ?</li>
            <li>Choisissez la batterie au plomb. Pourquoi les deux électrodes s’alourdissent-elles ensemble ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Décharge : oxydation au pôle −, réduction au pôle +. Charge : l’inverse. Les pôles ne changent pas.</li><li>Les électrons passent par le fil, les ions par l’électrolyte.</li><li>Pour un électron échangé, la quantité formée est égale à la quantité d’électrons.</li><li>La masse totale ne change pas.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
