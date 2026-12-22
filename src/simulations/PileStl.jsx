import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, ORANGE_GUIDE, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import { NB, nbf } from "./sti1SignauxModele";
import { BLEU, VERT, ORANGE } from "./SonScenes";
import { Bandeau, Equation, Pas, VITESSE } from "./Sti2dPileCommun";
import { ScenePileLabo, SceneLoupes, SceneReserves, ScenePileAA, SvgCarteConstitution, SvgCarteVoltmetre, SvgCarteSens, SvgCarteEquation, SvgCarteCharge, SvgCarteDuree } from "./PileStlScenes";
import * as P from "./pilePcmModele";

// ====================================================
// SIM 305 — « Piles : polarité, équation de fonctionnement et durée » (TSTL, PCM, « Réactions d'oxydo-réduction » et « Énergie chimique »).
//  Capacités (BO) : représenter une pile (demi-piles, pont salin), sa polarité, le nom de chaque électrode, le sens des électrons, du courant et des ions ;
//  écrire l'équation de la réaction ; déterminer la quantité d'électricité disponible ; relier quantité d'électricité, durée de fonctionnement et intensité.
//  Ni loi de Nernst ni potentiel standard : la polarité se lit au voltmètre. Modèle : pilePcmModele.js. Exercices : pilePcmExos.js (inchangés).
//  Refaite le 22 déc. 2026 (avant : un seul petit schéma). Notations (ordre d'apparition) : V et COM (bornes), I (A), n(e⁻) (mol), F (C/mol), Q (C), Δt (s).
// ====================================================
const SIM_ID = 305, CLES = ['pile-pcm-guide-v2', 'pile-pcm-guide-v2-p2'];
declarerDefis(SIM_ID, [['polarite', 'Polarité, anode et sens des électrons d’une pile'], ['capacite', 'Capacité et durée de fonctionnement d’une pile']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const NOMS_PARC = ['1. Comment elle marche', '2. Combien de temps ?'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const { METAUX, EX, AA } = P, ZC = P.bilan('zn', 'cu'), ZA = P.bilan('zn', 'ag'), eq = (e, o) => P.texteEq(e, o);
const volts = u => `${u > 0 ? '+' : u < 0 ? '−' : ''}${nbf(Math.abs(u), 2)}${NB}V`;
const entier = x => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const jours = s => (s >= 172800 ? `${nbf(s / 86400, 1)}${NB}jours` : `${nbf(s / 3600, 0)}${NB}h`);
const mol = x => `${nbf(x, x < 0.0095 ? 4 : 3)}${NB}mol`, ampere = i => `${nbf(i, i < 0.0095 ? 4 : 3)}${NB}A`, mA = i => `${nbf(1000 * i, i < 0.0095 ? 1 : 0)}${NB}mA`;
const nE = <>n(e⁻)</>;
const Ne = () => <><mi>n</mi><mo>(</mo><msup><mi mathvariant="normal">e</mi><mo>−</mo></msup><mo>)</mo></>;
const F_Q = <Formule><mi>Q</mi><mo>=</mo><Ne/><mo>×</mo><mi>F</mi></Formule>;
const F_DT = <Formule><mi mathvariant="normal">Δ</mi><mi>t</mi><mo>=</mo><mfrac><mi>Q</mi><mi>I</mi></mfrac></Formule>;
// Avant que l'équation soit trouvée : les deux couples
const Couples = ({ a, b }) => <div style={{ fontSize: 16, fontWeight: 700, color: KIT.txt, textAlign: 'center', padding: '5px 8px', background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 10 }}>couples : <span style={{ whiteSpace: 'nowrap' }}>{METAUX[a].ion} / {METAUX[a].m}</span> et <span style={{ whiteSpace: 'nowrap' }}>{METAUX[b].ion} / {METAUX[b].m}</span></div>;

export function SimulationPileStl() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [sPo, nPo] = useCompteurDefi(), [sCa, nCa] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [parcBrut, setParc] = useEtatPersistant('pile-pcm-parcours-v2', 1), parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [pont, setPont] = useState(false), [borneG, setBorneG] = useState('g'), [mult, setMult] = useState(1), [use, setUse] = useState(0);
  const tg = useHorloge(enGuide || enDefi, `guide${mode}${parc}-${guide.etape}`, 1.9), phG = tg * VITESSE;
  const P1 = [
    { id: 'pont', titre: 'Deux béchers font une pile',
      texte: <>Chaque bécher contient une lame de métal plongée dans une solution de ses propres ions : c’est une <strong>demi-pile</strong>. Le <strong>pont salin</strong> est un tube rempli d’ions K⁺ et NO₃⁻.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>L’ampèremètre affiche {pont ? '5,00' : '0,00'}{NB}mA</div></>,
      tache: { type: 'action', ok: pont, label: 'Poser le pont salin', faire: () => setPont(true), consigne: 'Glissez le pont salin vers le bas pour qu’il plonge dans les deux solutions.' } },
    { id: 'role', titre: 'À quoi sert le pont ?',
      texte: <>Sans le pont salin, l’ampèremètre affichait zéro. Dès qu’il plonge dans les deux béchers, un courant circule.</>,
      tache: { type: 'qcm', q: 'Pourquoi le courant était-il nul sans lui ?', ordreFixe: true, bonne: 2,
        options: ['Le pont apporte l’énergie électrique', 'Les électrons passent par le pont', 'Le circuit n’était pas fermé'],
        expl: 'Entre les deux béchers, seuls des ions peuvent transporter la charge. Le pont salin leur ouvre un passage et ferme le circuit.', indice: 'Suivez le circuit avec le doigt : où était-il interrompu ?' } },
    { id: 'bornes', titre: 'Trouver le pôle + au voltmètre',
      retenirTitre: 'Constitution d’une pile', retenir: <><SvgCarteConstitution/><ul style={ULS}><li>Demi-pile : un métal et une solution de ses ions.</li><li>Le pont salin ferme le circuit.</li></ul></>,
      texte: <>On remplace l’ampèremètre par un voltmètre. Il affiche un nombre positif quand sa borne <strong>V</strong>, la rouge, est reliée au pôle +.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>Borne V sur {borneG === 'g' ? 'le zinc' : 'le cuivre'} : {volts(P.tensionLue('zn', 'cu', borneG))}</div></>,
      tache: { type: 'action', ok: borneG === 'd', label: 'Échanger les deux fils', faire: () => setBorneG('d'), consigne: 'Touchez une pince du voltmètre pour échanger les fils, jusqu’à lire un nombre positif.' } },
    { id: 'moins', titre: 'Les deux pôles',
      texte: <>Avec la borne V sur le cuivre et la borne COM sur le zinc, on lit +1,10{NB}V.</>,
      tache: { type: 'qcm', q: 'Quel est le pôle − de la pile ?', ordreFixe: true, bonne: 0,
        options: ['La lame de zinc', 'La lame de cuivre', 'Cela dépend du branchement'],
        expl: 'La tension est positive : la borne V touche le pôle +, donc le cuivre. Le zinc est le pôle −. Échanger les fils change le signe affiché, pas la pile.', indice: 'Le nombre est positif : quelle lame touche la borne V ?' } },
    { id: 'electrons', titre: 'Le trajet des électrons',
      retenirTitre: 'Polarité au voltmètre', retenir: <><SvgCarteVoltmetre/><ul style={ULS}><li>Affichage positif : la borne V est sur le pôle +.</li></ul></>,
      texte: <>La pile alimente de nouveau la résistance. Des <strong>électrons</strong>, de charge négative, circulent. Le zinc est le pôle −, le cuivre le pôle +.</>,
      tache: { type: 'qcm', q: 'Quel est leur trajet ?', ordreFixe: true, bonne: 1,
        options: ['Du cuivre au zinc, par les fils', 'Du zinc au cuivre, par les fils', 'Du zinc au cuivre, par le pont salin'],
        expl: 'Les électrons partent du pôle − et rejoignent le pôle + par les fils : ils ne traversent jamais les solutions. Le courant I est orienté dans l’autre sens.', indice: 'Une charge négative est repoussée par le pôle −.' } },
    { id: 'zinc', titre: 'D’où viennent-ils ?',
      texte: <>Voici la surface de la lame de zinc, très grossie. Regardez un atome de zinc quitter le métal.</>,
      tache: { type: 'qcm', q: 'Quelle demi-équation décrit cette scène ?', ordreFixe: true, bonne: 2,
        options: ['Zn²⁺ + 2 e⁻ → Zn', 'Zn + 2 e⁻ → Zn²⁺', 'Zn → Zn²⁺ + 2 e⁻'],
        expl: 'L’atome de zinc perd deux électrons : c’est une oxydation. Il passe en solution sous forme d’ion Zn²⁺, et ses électrons partent dans le fil.', indice: 'Qu’y a-t-il avant ? Qu’y a-t-il après ? Vérifiez aussi que la charge est la même des deux côtés.' } },
    { id: 'cuivre', titre: 'Où arrivent-ils ?',
      texte: <>À la surface du cuivre, un ion Cu²⁺ capte les deux électrons : Cu²⁺ + 2 e⁻ → Cu. C’est une réduction. L’électrode où a lieu l’oxydation s’appelle l’<strong>anode</strong>. Celle où a lieu la réduction s’appelle la <strong>cathode</strong>.</>,
      tache: { type: 'qcm', q: 'La lame de cuivre est donc :', ordreFixe: true, bonne: 0,
        options: ['la cathode, au pôle +', 'l’anode, au pôle +', 'la cathode, au pôle −'],
        expl: 'La réduction a lieu sur le cuivre : c’est la cathode, au pôle +. Le zinc est l’anode, au pôle −.', indice: 'Quelle réaction a lieu sur le cuivre : oxydation ou réduction ?' } },
    { id: 'ions', titre: 'Dans le pont salin',
      texte: <>Côté cuivre, des ions Cu²⁺ disparaissent de la solution : elle perd des charges positives. Le pont salin compense.</>,
      tache: { type: 'qcm', q: 'Vers quel bécher vont les ions K⁺ du pont ?', ordreFixe: true, bonne: 1,
        options: ['Vers celui du zinc', 'Vers celui du cuivre', 'Autant vers l’un que vers l’autre'],
        expl: 'Les cations K⁺ vont vers la cathode, où il manque des charges positives. Les anions NO₃⁻ vont vers l’anode, où des ions Zn²⁺ s’ajoutent. Chaque solution reste neutre.', indice: 'Les ions K⁺ sont positifs : où manque-t-il des charges positives ?' } },
    { id: 'reaction', titre: 'L’équation de la pile',
      retenirTitre: 'Sens de déplacement', retenir: <><SvgCarteSens/><ul style={ULS}><li>Cations du pont : vers la cathode. Anions : vers l’anode.</li></ul></>,
      texte: <>On additionne les deux demi-équations. Les électrons cédés d’un côté sont captés de l’autre : ils n’apparaissent plus.<div style={{ marginTop: 6 }}>Zn → Zn²⁺ + 2 e⁻</div><div>Cu²⁺ + 2 e⁻ → Cu</div></>,
      tache: { type: 'qcm', q: 'Quelle équation obtient-on ?', ordreFixe: true, bonne: 0,
        options: [eq(ZC), 'Zn²⁺ + Cu → Zn + Cu²⁺', 'Zn + Cu → Zn²⁺ + Cu²⁺'],
        expl: 'À gauche, ce qui est consommé : Zn et Cu²⁺. À droite, ce qui est formé : Zn²⁺ et Cu.', indice: 'Regroupez à gauche ce qui est à gauche des deux flèches, puis faites de même à droite.' } },
    { id: 'argent', titre: 'Une pile zinc-argent',
      texte: <>On remplace la demi-pile de cuivre par de l’argent. Un ion Ag⁺ ne capte qu’<strong>un</strong> électron, alors que chaque atome de zinc en cède deux. Il faut répéter la réduction jusqu’à l’équilibre.
        <div style={{ display: 'grid', gap: 2, margin: '8px 0', fontWeight: 700 }}><div>Zn → Zn²⁺ + 2 e⁻</div><div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}><Pas nom="nombre de fois que la réduction a lieu" v={mult} set={setMult} min={1} max={4}/> × ( Ag⁺ + e⁻ → Ag )</div></div>
        <div role="status" style={{ fontWeight: 700, color: mult === 2 ? VERT : ORANGE }}>Électrons cédés : 2 · électrons captés : {mult}</div></>,
      tache: { type: 'action', ok: mult === 2, label: 'Équilibrer pour moi', faire: () => setMult(2), consigne: 'Réglez le nombre pour que tous les électrons cédés soient captés.' } },
    { id: 'depot', titre: 'Le dépôt d’argent',
      texte: <>L’équation de cette pile est donc :<div style={{ margin: '6px 0', textAlign: 'center' }}><Equation eq={ZA} etats={false}/></div></>,
      tache: { type: 'qcm', q: 'Quand 1 atome de zinc se dissout, combien d’atomes d’argent se déposent ?', ordreFixe: true, bonne: 1,
        options: ['1', '2', '4'],
        expl: 'Les deux électrons du zinc servent à deux ions Ag⁺ : deux atomes d’argent se déposent.', indice: 'Lisez les nombres placés devant Zn et devant Ag.' } },
    { id: 'bilan1', titre: 'Le bilan',
      retenirTitre: 'Équation de fonctionnement', retenir: <><SvgCarteEquation/><ul style={ULS}><li>Autant d’électrons cédés que d’électrons captés.</li></ul></>,
      texte: <>À l’anode, un métal s’oxyde et cède des électrons au fil. À la cathode, des ions les captent. Dans le pont salin, d’autres ions maintiennent les solutions neutres. Le parcours 2 répond à une question pratique : combien de temps une pile fonctionne-t-elle ?</>,
      tache: null },
  ];
  const P2 = [
    { id: 'usure', titre: 'La pile s’use',
      texte: <>La pile zinc-cuivre alimente la résistance sans interruption. Faites passer le temps et surveillez la lame de zinc, la couleur de la solution et le dépôt de cuivre.<div role="status" style={{ marginTop: 6, fontWeight: 700 }}>L’ampèremètre affiche {use < 1 ? '5,00' : '0,00'}{NB}mA</div></>,
      tache: { type: 'action', ok: use >= 1, label: 'Attendre l’arrêt', faire: () => setUse(1), consigne: 'Glissez le temps jusqu’à ce que la pile s’arrête.' } },
    { id: 'limitant', titre: 'Pourquoi s’arrête-t-elle ?',
      texte: <>La pile est arrêtée. Il reste du zinc, mais la solution de cuivre s’est décolorée.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui manque ?', ordreFixe: true, bonne: 2,
        options: ['Des électrons dans les fils', 'Des ions dans le pont salin', 'Des ions Cu²⁺ à réduire'],
        expl: 'Les ions Cu²⁺, qui coloraient la solution en bleu, sont épuisés : c’est le réactif limitant. C’est lui qui fixe tout ce que la pile peut fournir.', indice: 'Quelle espèce donnait sa couleur bleue à la solution ?' } },
    { id: 'ne', titre: 'Compter les électrons',
      texte: <>Au départ, la solution contenait 0,0050{NB}mol d’ions Cu²⁺, le réactif limitant. Chaque ion capte 2 électrons : Cu²⁺ + 2 e⁻ → Cu.</>,
      tache: { type: 'num', q: 'Quantité d’électrons n(e⁻) fournie par la pile', unite: 'mol', vrai: 0.010, tol: 0.02, cs: 2, affiche: v => nbf(v, 3),
        calcul: () => ['n(e⁻) = 2 × 0,0050 = 0,010 mol.'], pieges: [[0.0050, 'Chaque ion Cu²⁺ capte deux électrons, pas un.'], [0.0025, 'Il y a plus d’électrons que d’ions : multipliez par 2.']],
        expl: 'Deux électrons par ion : 0,010 mol d’électrons sont passés dans les fils.', indice: 'Deux électrons pour chaque ion Cu²⁺.' } },
    { id: 'Q', titre: 'La quantité d’électricité',
      texte: <>Une mole d’électrons transporte une charge F = 96{NB}500{NB}C. La charge totale fournie par la pile, notée Q, est sa <strong>quantité d’électricité</strong>. Ici, {nE} = 0,010{NB}mol.</>,
      tache: { type: 'num', q: 'Quantité d’électricité Q', unite: 'C', vrai: 965, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Q = n(e⁻) × F = 0,010 × 96\u00a0500 = 965 C.'], pieges: [[482.5, 'Utilisez n(e⁻) = 0,010 mol, et non la quantité d’ions Cu²⁺.'], [9650000, 'On multiplie : Q = n(e⁻) × F.']],
        expl: 'Cette pile peut fournir 965 C en tout.', indice: 'Pour 1 mole, 96\u00a0500 C. Combien pour un centième de mole ?' } },
    { id: 'duree', titre: 'La durée de fonctionnement',
      retenirTitre: 'Quantité d’électricité', retenir: <><SvgCarteCharge/>{F_Q}<ul style={ULS}><li>Q en coulombs (C), {nE} en mol, F = 96{NB}500{NB}C/mol.</li><li>{nE} se calcule avec le réactif limitant.</li></ul></>,
      texte: <>Un courant de 1{NB}A fait passer 1{NB}C par seconde. Pendant une durée Δt, un courant I fait donc passer une charge :<Formule><mi>Q</mi><mo>=</mo><mi>I</mi><mo>×</mo><mi mathvariant="normal">Δ</mi><mi>t</mi></Formule>Ici, Q = 965{NB}C et I = 5,0{NB}mA = 0,0050{NB}A.</>,
      tache: { type: 'num', q: 'Durée de fonctionnement Δt', unite: 's', vrai: 193000, tol: 0.02, cs: 2, affiche: v => entier(v),
        calcul: () => ['Δt = frac(Q|I) = frac(965|0,0050) = 193\u00a0000 s.'], pieges: [[193, 'L’intensité doit être en ampères : 5,0 mA = 0,0050 A.'], [4.825, 'On divise la charge par l’intensité.']],
        expl: '193\u00a0000 s, soit environ 54 heures : un peu plus de deux jours.', indice: 'Isolez Δt : on divise Q par I, avec I en ampères.' } },
    { id: 'double', titre: 'Un appareil plus gourmand',
      texte: <>Avec 5,0{NB}mA, cette pile tient 54{NB}h environ. On la remplace par une pile neuve identique, et on branche un appareil qui consomme 10{NB}mA.</>,
      tache: { type: 'qcm', q: 'Que deviennent Q et la durée ?', ordreFixe: true, bonne: 0,
        options: ['Q ne change pas, la durée est divisée par 2', 'Q et la durée sont toutes deux divisées par 2', 'Q est multipliée par 2, la durée ne change pas'],
        expl: 'Q dépend seulement des réactifs contenus dans la pile. La même charge s’écoule deux fois plus vite : 27 h environ.', indice: 'La pile contient-elle plus de réactifs, ou moins ?' } },
    { id: 'allonger', titre: 'Faire durer la pile',
      retenirTitre: 'Durée de fonctionnement', retenir: <><SvgCarteDuree/>{F_DT}<ul style={ULS}><li>Δt en secondes si Q est en coulombs et I en ampères.</li></ul></>,
      texte: <>On veut que la pile zinc-cuivre dure plus longtemps, toujours à 5,0{NB}mA. À l’arrêt, il restait beaucoup de zinc.</>,
      tache: { type: 'qcm', q: 'Que faut-il augmenter ?', ordreFixe: true, bonne: 1,
        options: ['La masse de la lame de zinc', 'La quantité d’ions Cu²⁺', 'La taille du pont salin', 'La masse de la lame de cuivre'],
        expl: 'Seul le réactif limitant compte. Avec deux fois plus d’ions Cu²⁺, la pile dure deux fois plus longtemps. Ajouter du zinc ne changerait rien.', indice: 'Quel réactif était épuisé quand la pile s’est arrêtée ?' } },
    { id: 'aa', titre: 'Une pile du commerce',
      texte: <>Sur une pile du commerce, on lit {entier(AA.cap)}{NB}mAh. C’est aussi une quantité d’électricité : elle peut fournir {entier(AA.cap)}{NB}mA pendant 1{NB}heure, ou 1{NB}mA pendant {entier(AA.cap)}{NB}heures. Une lampe de poche consomme {AA.i}{NB}mA.</>,
      tache: { type: 'num', q: 'Combien d’heures la lampe peut-elle éclairer ?', unite: 'h', vrai: 10, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Δt = frac(Q|I) = frac(2\u00a0800|280) = 10 h.'], pieges: [[0.1, 'Vous avez inversé : on divise la quantité d’électricité par l’intensité.'], [100, 'Vérifiez le nombre de zéros : 280 × 100 = 28 000.']],
        expl: 'Environ 10 heures. En mAh et en mA, le résultat sort directement en heures.', indice: 'Par combien faut-il multiplier 280 pour obtenir 2\u00a0800 ?' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Le réactif limitant fixe la quantité d’électrons, donc la quantité d’électricité Q. L’appareil fixe l’intensité I. Les deux ensemble donnent la durée. En exploration, inventez votre pile et cherchez celle qui dure le plus longtemps.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? P1 : P2, idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]) || !!(guide.verifs && guide.verifs[idx] && ETAPES[idx].tache && guide.reps[idx] === ETAPES[idx].tache.bonne);
  const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
  const labo = o => <div key="l"><ScenePileLabo etroit={etroit} t={tg} ph={phG} {...o}/></div>;
  const loupes = o => <div key="lo"><SceneLoupes etroit={etroit} t={tg} {...o}/></div>;
  const bande = (e, a = 'zn', b = 'cu') => (e ? <Bandeau key="b" eq={e}/> : !etroit && <Couples key="b" a={a} b={b}/>);
  const sceneP1 = () => {
    if (idE === 'pont') return pile(bande(), labo({ pont, setPont, valeur: pont ? 5 : 0, invite: pont ? null : 'pont' }));
    if (idE === 'role') return pile(bande(), labo({ pont: reussie, valeur: reussie ? 5 : 0 }));
    if (idE === 'bornes') return pile(bande(), labo({ appareil: 'volt', borneV: borneG, valeur: P.tensionLue('zn', 'cu', borneG), onBorne: () => setBorneG(b => (b === 'g' ? 'd' : 'g')), invite: borneG === 'g' ? 'borne' : null }));
    if (idE === 'moins') return pile(bande(), labo({ appareil: 'volt', borneV: 'd', valeur: 1.1, poles: reussie }));
    if (idE === 'electrons') return pile(bande(), labo({ valeur: 5, poles: true, reactif: reussie, sens: reussie }));
    if (idE === 'zinc') return pile(bande(), loupes({ vue: 'moins', equations: reussie }));
    if (idE === 'cuivre') return pile(bande(), loupes({ equations: true }), !etroit && labo({ valeur: 5, poles: true, sens: true, noms: reussie, ions: false }));
    if (idE === 'ions') return pile(bande(), labo({ valeur: 5, poles: true, noms: true, sens: true, ions: reussie }));
    if (idE === 'reaction') return pile(!etroit && bande(reussie && ZC), loupes({ equations: true }));
    if (idE === 'argent') return pile(bande(null, 'zn', 'ag'), loupes({ plus: 'ag', equations: true }));
    if (idE === 'depot') return pile(!etroit && bande(ZA), labo({ d: 'ag', valeur: 5, poles: true, noms: true, sens: true, p: 0.35 }));
    return pile(!etroit && bande(ZC), labo({ valeur: 5, poles: true, noms: true, sens: true }));
  };
  const reserves = o => <div key="r"><SceneReserves nIon={EX.nIon} nMet={EX.nMet} etroit={etroit} {...o}/></div>;
  const sceneP2 = () => {
    if (idE === 'usure') return pile(!etroit && bande(ZC), labo({ valeur: use < 1 ? 5 : 0, poles: true, noms: true, p: use, temps: { p: use, set: setUse }, invite: use === 0 ? 'temps' : null }));
    if (idE === 'limitant') return pile(!etroit && bande(ZC), (!etroit || !reussie) && labo({ valeur: 0, poles: true, noms: true, p: 1 }), reussie && reserves({ p: 1 }));
    if (idE === 'ne') return pile(!etroit && bande(ZC), loupes({ vue: 'plus', equations: true }));
    if (idE === 'aa') return pile(<div key="aa"><ScenePileAA t={tg} etroit={etroit}/></div>);
    if (idE === 'allonger') return pile(!etroit && bande(ZC), reserves({ p: 1 }), !etroit && labo({ valeur: 0, poles: true, noms: true, p: 1 }));
    return pile(!etroit && bande(ZC), labo({ valeur: idE === 'double' ? 10 : 5, poles: true, noms: true, sens: true, ph: idE === 'double' ? 2 * phG : phG }));
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('duree'), [xp, setXp] = useState({ g: 'zn', d: 'cu', borneV: 'd', app: 'volt' }), [xu, setXu] = useState({ pile: 'zn-cu', V: 50, m: 2, i: 0.005, p: 0 }), [bouge, setBouge] = useState(false);
  const tx = useHorloge(enExplore, `explore-${vue}`, 1.9);
  const majP = f => { setBouge(true); setXp(o => ({ ...o, ...f })); }, majU = f => { setBouge(true); setXu(o => ({ ...o, ...f })); };
  const aide = t => <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{t}</div>;
  const choix = (nom, valeur, options, agir) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={valeur} onChange={ev => agir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const METS = P.ORDRE.map(k => [k, `${METAUX[k].nom} (${METAUX[k].ion} / ${METAUX[k].m})`]);
  const exploPolarite = () => {
    const { g, d, borneV, app } = xp, meme = g === d, { plus, moins } = meme ? {} : P.poles(g, d), lu = P.tensionLue(g, d, borneV), amp = app === 'amp';
    return (
      <div className="ps-ex">
        <div className="ps-col">
          {amp && !meme && <Bandeau eq={P.bilan(moins, plus)}/>}
          <div><ScenePileLabo g={g} d={d} appareil={app} borneV={borneV} valeur={amp ? (meme ? 0 : moins === g ? 5 : -5) : lu} t={tx} ph={tx * VITESSE} poles={amp} noms={amp} sens={amp} onBorne={amp ? undefined : () => majP({ borneV: borneV === 'g' ? 'd' : 'g' })} invite={bouge ? null : 'borne'} etroit={etroit}/></div>
          {aide(amp ? 'Changez un métal et regardez le sens des électrons.' : 'Touchez une pince pour échanger les fils du voltmètre.')}
        </div>
        <div className="ps-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 8 }}>{choix('Demi-pile de gauche', g, METS, v => majP({ g: v }))}{choix('Demi-pile de droite', d, METS, v => majP({ d: v }))}
            <Seg label="Entre les deux lames" valeur={app} onChange={v => majP({ app: v })} options={[['volt', 'Un voltmètre'], ['amp', 'Une résistance']]}/></div>
          {amp && !meme && !etroit && <div><SceneLoupes moins={moins} plus={plus} t={tx} equations etroit={etroit}/></div>}
          <div style={{ ...styleBoite, ...lbl, fontSize: 14 }} role="status">{meme ? 'Les deux demi-piles sont identiques : la tension est nulle, ce n’est pas une pile.' : amp ? <>Pôle − : {METAUX[moins].nom}, qui s’oxyde. Pôle + : {METAUX[plus].nom}, où les ions {METAUX[plus].ion} sont réduits.{moins !== g && ' L’ampèremètre affiche un nombre négatif : le courant le traverse à l’envers.'}</> : <>Borne V sur {P.LE[borneV === 'g' ? g : d]} : {volts(lu)}. Où est le pôle + ? Branchez la résistance pour vérifier.</>}</div>
        </div>
      </div>);
  };
  const [mo, pl] = xu.pile.split('-'), nIonX = 0.10 * xu.V / 1000, nMetX = xu.m / METAUX[mo].M, aX = P.autonomie(mo, pl, nIonX, nMetX, xu.i);
  const exploDuree = () => (
    <div className="ps-ex">
      <div className="ps-col">
        <Bandeau eq={P.bilan(mo, pl)}/>
        <div><ScenePileLabo g={mo} d={pl} valeur={xu.p < 1 ? 1000 * xu.i : 0} t={tx} ph={tx * VITESSE * (xu.i === 0.002 ? 0.6 : xu.i === 0.01 ? 1.6 : 1)} poles noms p={xu.p} temps={{ p: xu.p, set: p => majU({ p }) }} invite={bouge ? null : 'temps'} etroit={etroit}/></div>
        {aide('Glissez le temps pour user la pile.')}
        <div><SceneReserves moins={mo} plus={pl} nIon={nIonX} nMet={nMetX} p={xu.p} valeurs etroit={etroit}/></div>
      </div>
      <div className="ps-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 8 }}>
          {choix('Pile', xu.pile, [['zn-cu', 'zinc / cuivre'], ['fe-cu', 'fer / cuivre'], ['zn-ag', 'zinc / argent'], ['cu-ag', 'cuivre / argent']], v => majU({ pile: v, p: 0 }))}
          {choix(`Solution d’ions ${METAUX[pl].ion} à 0,10 mol/L`, xu.V, [25, 50, 100, 200].map(v => [v, `${v} mL`]), v => majU({ V: +v, p: 0 }))}
          {choix(`Lame ${P.DE[mo]}`, xu.m, [0.1, 0.2, 0.5, 2].map(v => [v, `${nbf(v, 1)} g`]), v => majU({ m: +v, p: 0 }))}
          {choix('Courant demandé par l’appareil', xu.i, [0.002, 0.005, 0.01].map(v => [v, mA(v)]), v => majU({ i: +v, p: 0 }))}
          <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Usure de la pile : {Math.round(100 * xu.p)}{NB}%<input type="range" aria-label="Usure de la pile" min={0} max={1} step={0.01} value={xu.p} onChange={ev => majU({ p: +ev.target.value })} style={{ width: '100%', minHeight: 36 }}/></label>
        </div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Quantité d’électricité Q" valeur={`${entier(aX.Q)}${NB}C`} couleur={BLEU}/>
          <LigneMesure nom="Durée totale" valeur={jours(aX.dt)} couleur={VERT}/>
          <LigneMesure nom="Temps écoulé" valeur={jours(aX.dt * xu.p)} couleur={ORANGE}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>Réactif limitant : {aX.limitant === 'ion' ? `les ions ${METAUX[pl].ion}` : aX.limitant === 'metal' ? P.LE[mo] : 'aucun, les deux s’épuisent ensemble'}.</div></div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('polarite'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ g, d: g === 'polarite' ? P.defiPolarite() : P.defiAutonomie(), plus: '', anode: '', sens: '', q: '', t: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const maj = f => setDefi(o => ({ ...o, ...f, verifie: false }));
  const g = defi && defi.g, d = defi && defi.d, pol = g === 'polarite', gagne = defi && defi.verifie && defi.ok;
  const sensVrai = d && pol && (d.coteMoins === 'g' ? 'gd' : 'dg');
  const verifier = () => {
    let ok, msg;
    if (pol) {
      ok = defi.plus === d.cotePlus && defi.anode === d.coteMoins && defi.sens === sensVrai;
      msg = ok ? `✓ Juste : ${P.LE[d.plus]} est le pôle +, ${P.LE[d.moins]} est l’anode.`
        : defi.plus !== d.cotePlus ? `Revoyez le pôle + : le voltmètre affiche un nombre ${d.lu > 0 ? 'positif, donc la borne V est sur le pôle +' : 'négatif, donc la borne V est sur le pôle −'}.`
          : defi.anode !== d.coteMoins ? 'Le pôle + est juste. L’anode est l’électrode où a lieu l’oxydation : le pôle −.' : 'Les deux pôles sont justes. Les électrons partent du pôle − et rejoignent le pôle + par les fils.';
    } else {
      const q = lireNombre(defi.q), t = lireNombre(defi.t), pres = (x, v) => isFinite(x) && Math.abs(x / v - 1) <= 0.05, okQ = pres(q, d.Q), okT = pres(t, d.dt), lim = d.limitant === 'ion', z = METAUX[lim ? d.plus : d.moins].z; ok = okQ && okT;
      msg = ok ? `✓ Juste : ${jours(d.dt)} environ.` : !isFinite(q) || !isFinite(t) ? 'Écrivez deux nombres, par exemple 965 et 193000.'
        : !okQ ? (pres(q, Math.max(d.neIon, d.neMet) * P.F) ? 'Vous avez choisi l’autre réactif : le limitant est celui qui fournit le moins d’électrons.' : z > 1 && pres(q, d.Q / z) ? `Il manque un facteur ${z} : chaque ${lim ? 'ion' : 'atome'} échange ${z} électrons.` : 'Revoyez Q : trouvez le réactif limitant, puis n(e⁻), puis multipliez par F.')
          : pres(t, d.dt / 1000) ? 'Q est juste. Pour la durée, l’intensité doit être en ampères.' : 'Q est juste. Divisez maintenant Q par l’intensité en ampères.';
    }
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (pol ? nPo : nCa)(ok);
  };
  const boutons = (cle, nom, options) => <div style={{ marginBottom: 8 }}><div style={{ ...lbl, fontWeight: 700, marginBottom: 4 }}>{nom}</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{options.map(([k, l]) => <button key={k} type="button" onClick={() => maj({ [cle]: k })} aria-pressed={defi[cle] === k} style={{ ...stylePetitBouton(defi[cle] === k, BLEU), minHeight: 44 }}>{l}</button>)}</div></div>;
  const saisie = (cle, nom, unite) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginBottom: 8 }}>{nom} : <input inputMode="decimal" aria-label={`${nom} en ${unite}`} value={defi[cle]} onChange={ev => maj({ [cle]: ev.target.value })} style={{ ...champ, width: 120 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/> {unite}</label>;
  const pret = defi && (pol ? defi.plus && defi.anode && defi.sens : true), lam = c => `la lame ${P.DE[c === 'g' ? d.g : d.d]}`, elec = z => `${z} électron${z > 1 ? 's' : ''}`;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['polarite', 'Polarité'], ['capacite', 'Durée']].map(([k, l]) => <button key={k} type="button" onClick={() => choisirDefi(k)} aria-pressed={typeDefi === k} style={stylePetitBouton(typeDefi === k, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {pol ? 'lire la polarité d’une pile' : 'combien de temps durera-t-elle ?'}</div>
    {pol ? <><div style={{ ...lbl, marginBottom: 8 }}>Avec la borne V sur {lam(d.borneV)}, le voltmètre affiche <strong>{volts(d.lu)}</strong>.</div>
      {boutons('plus', 'Le pôle + est :', [['g', lam('g')], ['d', lam('d')]])}{boutons('anode', 'L’anode est :', [['g', lam('g')], ['d', lam('d')]])}{boutons('sens', 'Dans les fils, les électrons vont :', [['gd', `${d.g === 'ag' ? 'de l’' : 'du '}${METAUX[d.g].nom} ${d.d === 'ag' ? 'à l’' : 'au '}${METAUX[d.d].nom}`], ['dg', `${d.d === 'ag' ? 'de l’' : 'du '}${METAUX[d.d].nom} ${d.g === 'ag' ? 'à l’' : 'au '}${METAUX[d.g].nom}`]])}</>
      : <><div style={{ ...lbl, marginBottom: 8 }}>Une pile {METAUX[d.moins].nom} / {METAUX[d.plus].nom} contient au départ <strong>{mol(d.nMet)}</strong> de {METAUX[d.moins].nom} et <strong>{mol(d.nIon)}</strong> d’ions {METAUX[d.plus].ion}. Chaque atome {P.DE[d.moins]} cède {elec(METAUX[d.moins].z)} ; chaque ion {METAUX[d.plus].ion} capte {elec(METAUX[d.plus].z)}. Elle alimente un appareil sous <strong>{ampere(d.i)}</strong>. On donne F = 96{NB}500{NB}C/mol.</div>
        {saisie('q', 'Quantité d’électricité Q', 'C')}{saisie('t', 'Durée Δt', 's')}</>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{pol ? <>Un nombre positif : la borne V est sur le pôle +. L’anode, où a lieu l’oxydation, est le pôle −.</> : <>Calculez les électrons que chaque réactif peut échanger : le plus petit nombre l’emporte. Multipliez-le par F pour avoir Q, puis divisez Q par I.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} disabled={!pret} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(g)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!(pol || (defi.q.trim() && defi.t.trim()))} key={defi.msg}>
      {pol ? <div>Pôle + et cathode : {lam(d.cotePlus)}. Pôle − et anode : {lam(d.coteMoins)}. Les électrons vont du pôle − au pôle +, par les fils.</div>
        : <div>{indicesProfond(`Le ${METAUX[d.moins].nom} peut céder ${mol(d.neMet)} d’électrons, les ions ${METAUX[d.plus].ion} peuvent en capter ${mol(d.neIon)}. Le plus petit l’emporte : n(e⁻) = ${mol(d.ne)}. Q = ${nbf(d.ne, 3)} × 96{NB}500 = ${entier(d.Q)} C. Δt = frac(${entier(d.Q)}|${nbf(d.i, d.i < 0.0095 ? 4 : 3)}) = ${entier(d.dt)} s, soit ${jours(d.dt)} environ.`)}</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => d && (pol ? pile(gagne ? <Bandeau key="b" eq={P.bilan(d.moins, d.plus)}/> : !etroit && <Couples key="b" a={d.g} b={d.d}/>, gagne ? labo({ g: d.g, d: d.d, valeur: d.coteMoins === 'g' ? 5 : -5, poles: true, noms: true, sens: true }) : labo({ g: d.g, d: d.d, appareil: 'volt', borneV: d.borneV, valeur: d.lu }))
    : pile(<Bandeau key="b" eq={P.bilan(d.moins, d.plus)}/>, labo({ g: d.moins, d: d.plus, valeur: gagne ? 0 : 1000 * d.i, poles: true, noms: true, p: gagne ? 1 : 0 }), gagne && <div key="r"><SceneReserves moins={d.moins} plus={d.plus} nIon={d.nIon} nMet={d.nMet} p={1} etroit={etroit}/></div>));

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Tension</strong> : mesurée sans courant, à 25{NB}°C, avec des solutions à 0,10{NB}mol/L. En fonctionnement, la tension d’une vraie pile baisse peu à peu.</li>
      <li><strong>Courant constant</strong> : on suppose que l’appareil demande toujours la même intensité, jusqu’à l’épuisement du réactif limitant. Une vraie pile faiblit un peu avant.</li>
      <li><strong>Réaction totale</strong> : on néglige les réactions parasites, comme la corrosion du fer ou du zinc par l’eau.</li>
      <li><strong>Pont salin</strong> : papier ou gel imbibé de nitrate de potassium. Ses ions ne réagissent pas aux électrodes. Avec du chlorure de potassium, les ions Ag⁺ précipiteraient.</li>
      <li><strong>Dessins</strong> : les électrons et les ions sont très grossis, leur mouvement très ralenti. L’usure de la lame est exagérée pour être visible.</li>
      <li><strong>Pile du commerce</strong> : 2{NB}800{NB}mAh est un ordre de grandeur pour une pile alcaline de taille AA. À fort courant, elle en fournit moins.</li>
      <li><strong>Autres valeurs</strong> : volumes, masses et intensités sont choisis pour la simulation.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button type="button" onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : combien de temps ?</button>}
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .ps-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ps-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .ps-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ps-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .ps-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ps-ex > *, .ps-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Piles : polarité et durée</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      {!enExplore && <div className="ps-l1">
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={l} type="button" onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours key={parc} rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${g}`} etat={pol ? sPo : sCa}/></div> : <div/>}
        <div>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['duree', 'User une pile'], ['polarite', 'Trouver la polarité']]}/></div>
        {vue === 'duree' ? exploDuree() : exploPolarite()}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{vue === 'duree' ? <>
            <li>Quelle est la pile la plus endurante que vous puissiez construire ?</li>
            <li>Avec une lame de zinc de 0,1{NB}g, que se passe-t-il si vous doublez le volume de solution ?</li>
            <li>Pour un même volume de solution, pourquoi la pile zinc / argent dure-t-elle moins longtemps que la pile zinc / cuivre ?</li></> : <>
            <li>Le cuivre est le pôle + face au zinc. L’est-il encore face à l’argent ?</li>
            <li>Classez les quatre métaux, de celui qui s’oxyde le plus facilement à celui qui s’oxyde le moins.</li>
            <li>Quelle pile donne la plus grande tension ?</li></>}
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_Q}{F_DT}<ul style={ULS}><li>Anode : pôle −, oxydation. Cathode : pôle +, réduction.</li><li>Les électrons vont du pôle − au pôle + par les fils ; le courant va en sens inverse.</li><li>Le réactif limitant fixe la quantité d’électricité disponible.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
