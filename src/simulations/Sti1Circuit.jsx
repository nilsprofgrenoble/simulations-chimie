import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti1CircuitModele";
import { SceneAbri, Schema, Chrono, SvgCarteFleches, SvgCarteAppareils, SvgCarteLois, SvgCarteConventions, SvgCarteEnergie, SvgCarteMoyenne,
  ORANGE, BLEU, VERT, VIOLET, ROUGE } from "./Sti1CircuitScenes";

// ====================================================
// SIM 471 — « Circuit électrique : qui fournit, qui reçoit l'énergie ? » (première STI2D, « Énergie électrique »).
//  Capacités et modèle : en-tête de sti1CircuitModele.js. Un abri de bus solaire : le jour la batterie reçoit, la nuit elle fournit.
//  Notations (ordre d'apparition) : A, B (points), I_pv, I_bat, I_L (A), U_pv, U_bat, U_L, U_R, U_LED (V), R (Ω), P (W), Δt (h), E (W·h), P_moy (W).
// ====================================================
const { NB, nbf, signe } = M;
const SIM_ID = 471, CLE = 'sti1-circuit-p1';
declarerDefis(SIM_ID, [['noeud', 'Trouver une intensité manquante'], ['role', 'Générateur ou récepteur ?'], ['energie', 'Calculer une énergie']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };

const F_MAILLE = <Formule><msub><mi>U</mi><mtext>bat</mtext></msub><mo>=</mo><msub><mi>U</mi><mi>R</mi></msub><mo>+</mo><msub><mi>U</mi><mtext>LED</mtext></msub></Formule>;
const F_OHM = <Formule><msub><mi>U</mi><mi>R</mi></msub><mo>=</mo><mi>R</mi><mo>×</mo><msub><mi>I</mi><mi>L</mi></msub></Formule>;
const F_P = <Formule><mi>P</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>I</mi></Formule>;
const F_E = <Formule><mi>E</mi><mo>=</mo><mi>P</mi><mo>×</mo><mi>Δ</mi><mi>t</mi></Formule>;
const F_PM = <Formule><msub><mi>P</mi><mtext>moy</mtext></msub><mo>=</mo><mfrac><mi>E</mi><mrow><mi>Δ</mi><mi>t</mi></mrow></mfrac></Formule>;

const J = M.journee();
const SOL = M.etat(5), NUIT = M.etat(0);
const V = v => `${nbf(v, 1)}${NB}`;

export function SimulationCircuitSti1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviN, noterN] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const tg = useHorloge(enGuide, 'guide', 0.4);
  const ETAPES = [
    { id: 'reel', titre: 'Un abri de bus solaire',
      texte: <>Cet abri produit son électricité. Un <strong>panneau photovoltaïque</strong> est sur le toit, une <strong>batterie</strong> sous le banc, un <strong>éclairage à LED</strong> sous le toit (un ruban de LED et un résistor R). Le schéma montre leurs symboles. Les points orange montrent le courant qui circule.{etroit && <div style={{ marginTop: 8 }}><SceneAbri soleil={1} t={tg} etroit={false}/></div>}</>,
      tache: { type: 'qcm', q: 'Sur le schéma, comment sont branchés les trois éléments ?', ordreFixe: true, bonne: 1,
        options: ['L’un derrière l’autre, dans une seule boucle de fil', 'Chacun dans sa propre branche, entre les points A et B', 'Le panneau seul est relié à l’éclairage, sans la batterie'],
        expl: 'Trois branches relient les points A et B : ils sont branchés en dérivation. Un point où se rejoignent au moins trois fils est un nœud : A et B sont des nœuds.',
        indice: 'Suivez les fils depuis le point A : combien de chemins mènent à B ?' } },
    { id: 'fleches', titre: 'Choisir une flèche, puis mesurer',
      texte: <>Avant de connaître le sens du courant, on <strong>choisit</strong> une flèche pour chaque intensité (rouge) et pour chaque tension (bleue). La flèche de la tension U<sub>bat</sub>, aux bornes de la batterie, pointe vers A. Celle de l’intensité I<sub>bat</sub> est choisie vers le bas.</>,
      tache: { type: 'qcm', q: 'Une mesure donne I_bat = −2,0 A. Qu’est-ce que cela signifie ?', ordreFixe: true, bonne: 2,
        options: ['La mesure est fausse : une intensité ne peut pas être négative', 'La batterie est en panne et ne laisse passer aucun courant', 'Le courant de 2,0 A traverse la batterie vers le haut'],
        expl: 'Une intensité est une grandeur algébrique. Le signe moins dit que le courant va dans le sens contraire de la flèche choisie.',
        indice: 'La flèche n’est qu’un choix d’écriture. Que peut vouloir dire un signe moins ?' } },
    { id: 'appareils', titre: 'Brancher les appareils',
      retenirTitre: 'Flèches et signes', retenir: <><SvgCarteFleches/><ul style={ULS}><li>On choisit les flèches d’abord ; le signe de la valeur donne ensuite le sens réel.</li></ul></>,
      texte: <>On veut mesurer l’intensité I<sub>bat</sub> qui traverse la batterie et la tension U<sub>bat</sub> à ses bornes. Un <strong>ampèremètre</strong> (A) mesure une intensité, un <strong>voltmètre</strong> (V) une tension. Leur borne <strong>COM</strong> est repérée.</>,
      tache: { type: 'qcm', q: 'Quel branchement convient ?', ordreFixe: true, bonne: 0,
        options: ['A en série dans la branche, V en dérivation aux bornes', 'A en dérivation aux bornes, V en série dans la branche', 'A et V tous les deux en série dans la branche'],
        expl: 'Le courant à mesurer doit traverser l’ampèremètre : il se branche en série. Le voltmètre compare deux points : il se branche en dérivation. La borne COM est du côté où sort la flèche de I, et du côté de la base de la flèche de U.',
        indice: 'Que faut-il que le courant traverse ? Qu’est-ce qui se mesure entre deux points ?' } },
    { id: 'noeud', titre: 'La loi des nœuds',
      retenirTitre: 'Brancher les appareils', retenir: <><SvgCarteAppareils/><ul style={ULS}><li>Ampèremètre en série, voltmètre en dérivation ; repérer la borne COM.</li></ul></>,
      texte: <>En <strong>plein soleil</strong>, le courant qui arrive au nœud A en repart en totalité : la somme des intensités qui arrivent est égale à la somme des intensités qui partent. On a mesuré I<sub>pv</sub> = 5,0{NB}A et I<sub>L</sub> = 1,5{NB}A (I<sub>L</sub> : intensité dans la branche de l’éclairage).</>,
      tache: { type: 'num', q: 'Intensité I_bat en plein soleil', unite: 'A', vrai: 3.5, tol: 0.02, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Au nœud A, I_pv arrive ; I_bat et I_L partent.', 'Loi des nœuds : I_pv = I_bat + I_L.', 'I_bat = I_pv − I_L = 5,0 − 1,5 = +3,5 A.'],
        pieges: [[6.5, 'I_L part du nœud, I_pv y arrive : on ne les additionne pas.'], [-3.5, 'Vérifiez le sens : la flèche de I_bat part du nœud A, comme celle de I_L.']],
        expl: 'I_bat = 5,0 − 1,5 = +3,5 A.', indice: 'Repérez ce qui arrive en A et ce qui en part.' } },
    { id: 'maille', titre: 'La loi des mailles',
      texte: <>Une <strong>maille</strong> est une boucle fermée du circuit. Voici celle de droite : batterie, résistor, ruban de LED. La tension aux bornes de la batterie se partage :{F_MAILLE}On connaît U<sub>bat</sub> = 12,0{NB}V, R = 2,0{NB}Ω et I<sub>L</sub> = 1,5{NB}A. La loi d’Ohm donne U<sub>R</sub> = R × I<sub>L</sub> = 3,0{NB}V.</>,
      tache: { type: 'num', q: 'Tension U_LED aux bornes du ruban de LED', unite: 'V', vrai: 9, tol: 0.02, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['Loi des mailles : U_bat = U_R + U_LED.', 'U_LED = U_bat − U_R = 12,0 − 3,0 = 9,0 V.'],
        pieges: [[15, 'Les deux tensions U_R et U_LED s’ajoutent pour donner U_bat : ici, il faut soustraire.'], [3, 'C’est la tension aux bornes du résistor.']],
        expl: 'U_LED = 12,0 − 3,0 = 9,0 V.', indice: 'Isolez U_LED dans la loi des mailles.' } },
    { id: 'conventions', titre: 'Deux conventions',
      retenirTitre: 'Nœuds et mailles', retenir: <><SvgCarteLois/><ul style={ULS}><li>Nœud : ce qui arrive est égal à ce qui part.</li><li>Maille : les tensions des dipôles en série s’ajoutent.</li></ul></>,
      texte: <>Un <strong>dipôle</strong> a deux bornes. Pour un dipôle, les deux flèches peuvent être de <strong>sens opposés</strong> (convention <strong>récepteur</strong>) ou de <strong>même sens</strong> (convention <strong>générateur</strong>). Regardez la batterie et le panneau.</>,
      tache: { type: 'qcm', q: 'Quelles conventions a-t-on choisies ici ?', ordreFixe: true, bonne: 1,
        options: ['Générateur pour la batterie et pour le panneau', 'Récepteur pour la batterie, générateur pour le panneau', 'Récepteur pour la batterie et pour le panneau'],
        expl: 'Batterie : flèche de I vers le bas, flèche de U vers le haut, sens opposés (récepteur). Panneau : les deux vers le haut (générateur).',
        indice: 'Comparez les sens des flèches rouge et bleue de chaque dipôle.' } },
    { id: 'puissance', titre: 'La puissance échangée',
      texte: <>La <strong>puissance</strong> P, en watts, est l’énergie échangée à chaque seconde :{F_P}Batterie, en plein soleil, en convention récepteur : U<sub>bat</sub> = 12,0{NB}V et I<sub>bat</sub> = +3,5{NB}A.</>,
      tache: { type: 'num', q: 'Puissance P de la batterie (avec son signe)', unite: 'W', vrai: 42, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : P = U_bat × I_bat.', 'Application numérique : P = 12,0 × (+3,5) = +42 W.', 'Convention récepteur et P positive : la batterie reçoit de l’énergie.'],
        pieges: [[-42, 'U et I_bat sont toutes deux positives : leur produit est positif.'], [60, 'C’est la puissance du panneau : ici I_bat = 3,5 A.']],
        expl: 'P = 12,0 × 3,5 = +42 W. En convention récepteur, P positive : la batterie reçoit, elle se charge.', indice: 'Multipliez la tension par l’intensité, avec son signe.' } },
    { id: 'nuit', titre: 'La nuit tombe',
      retenirTitre: 'Signe de la puissance', retenir: <><SvgCarteConventions/>{F_P}<ul style={ULS}><li>En convention récepteur, P &lt; 0 : le dipôle fournit. En convention générateur, P &lt; 0 : il reçoit.</li></ul></>,
      texte: <>La nuit, le panneau ne fournit plus rien : I<sub>pv</sub> = 0{NB}A. L’éclairage reste allumé : I<sub>L</sub> = 1,5{NB}A. Les flèches choisies ne changent pas.</>,
      tache: { type: 'qcm', q: 'Que vaut maintenant I_bat ?', ordreFixe: true, bonne: 2,
        options: ['I_bat = +1,5 A : le courant descend encore dans la batterie', 'I_bat = 0 A : la batterie est isolée tant que le panneau dort', 'I_bat = −1,5 A : le courant remonte à travers la batterie'],
        expl: 'Loi des nœuds : I_pv = I_bat + I_L, donc 0 = I_bat + 1,5 et I_bat = −1,5 A. Le courant va en sens contraire de la flèche.',
        indice: 'La loi des nœuds reste vraie : écrivez-la avec I_pv = 0.' } },
    { id: 'changer', titre: 'Et si l’on change de convention ?',
      texte: <>La nuit, en convention récepteur : P = 12,0 × (−1,5) = −18{NB}W, la batterie <strong>fournit</strong>. On décide maintenant de dessiner la flèche de I<sub>bat</sub> vers le haut : convention générateur.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui change ?', ordreFixe: true, bonne: 0,
        options: ['Seuls les signes : P = +18 W, la batterie fournit toujours', 'La batterie se met à recevoir : P = +18 W devient une charge', 'Rien du tout : on écrit encore I = −1,5 A et P = −18 W'],
        expl: 'La convention est un choix d’écriture. En convention générateur, I = +1,5 A et P = +18 W : une puissance positive veut alors dire « fournit ». La réalité n’a pas changé.',
        indice: 'Le courant réel change-t-il quand on redessine une flèche ?' } },
    { id: 'bilanp', titre: 'Le bilan des puissances',
      texte: <>Retour en plein soleil. Le panneau fournit 12,0 × 5,0 = 60{NB}W et la batterie reçoit 42{NB}W. Ce qui est fourni est égal à ce qui est reçu.</>,
      tache: { type: 'num', q: 'Puissance reçue par l’éclairage', unite: 'W', vrai: 18, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Puissance fournie = somme des puissances reçues.', '60 = 42 + P_éclairage, donc P_éclairage = 18 W.', 'On retrouve U × I_L = 12,0 × 1,5 = 18 W.'],
        pieges: [[102, 'La batterie reçoit, comme l’éclairage : sa puissance se retranche des 60 W.']],
        expl: 'P = 60 − 42 = 18 W. Dans l’éclairage, le résistor en reçoit 4,5 W, transformés en chaleur (effet Joule), et les LED 13,5 W.', indice: 'Les 60 W se partagent entre les deux récepteurs.' } },
    { id: 'energie', titre: 'L’énergie sur une durée',
      texte: <>Le plein soleil dure Δt = 4{NB}h et la batterie reçoit P = 42{NB}W. Avec une puissance constante :{F_E}Avec P en watts et Δt en heures, E est en <strong>wattheures</strong> (1{NB}W·h = 3{'\u202f'}600{NB}J).</>,
      tache: { type: 'num', q: 'Énergie reçue par la batterie pendant ces 4 h', unite: 'W·h', vrai: 168, tol: 0.02, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : E = P × Δt.', 'Application numérique : E = 42 × 4 = 168 W·h.'],
        pieges: [[10.5, 'L’énergie est la puissance multipliée par la durée, pas divisée.'], [604800, 'C’est la valeur en joules : la réponse est demandée en W·h.']],
        expl: 'E = 42 × 4 = 168 W·h.', indice: 'Multipliez la puissance en watts par la durée en heures.' } },
    { id: 'chrono', titre: 'Lire le chronogramme',
      retenirTitre: 'Énergie et puissance', retenir: <><SvgCarteEnergie/>{F_E}<ul style={ULS}><li>La puissance (W) dit à quel rythme l’énergie (J ou W·h) est échangée.</li></ul></>,
      texte: <>Voici la puissance de la batterie sur 12 heures, en convention récepteur : le jour, puis la nuit. L’énergie d’un palier est la <strong>puissance multipliée par la durée</strong> (l’aire d’un rectangle).</>,
      tache: { type: 'num', q: 'Quelle énergie la batterie fournit-elle pendant la nuit ?', unite: 'W·h', vrai: 144, tol: 0.02, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['Lecture : P = −18 W pendant la nuit, de t = 4 h à t = 12 h, soit Δt = 8 h.', 'Énergie fournie : 18 × 8 = 144 W·h.'],
        pieges: [[216, 'La nuit commence à t = 4 h : sa durée est 12 − 4 heures.'], [-144, 'La question demande l’énergie fournie : une valeur positive.'], [72, 'Relisez le palier de nuit et sa durée.']],
        expl: 'La nuit dure 8 h à −18 W : la batterie fournit 144 W·h.', indice: 'Lisez la puissance du palier de nuit et ses deux instants.' } },
    { id: 'moyenne', titre: 'La puissance moyenne',
      texte: <>Sur les 12 heures, la batterie a reçu 168{NB}W·h, puis fourni 144{NB}W·h. La <strong>puissance moyenne</strong> est l’énergie totale divisée par la durée :{F_PM}Les énergies s’ajoutent avec leur signe : E = +168 − 144.</>,
      tache: { type: 'num', q: 'Puissance moyenne reçue par la batterie', unite: 'W', vrai: 2, tol: 0.02, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['E = 168 − 144 = +24 W·h.', 'Formule littérale : P_moy = frac(E|Δt).', 'Application numérique : P_moy = frac(24|12) = +2,0 W.'],
        pieges: [[26, 'L’énergie fournie se retranche : elle est négative en convention récepteur.'], [12, 'On ne fait pas la moyenne des deux puissances : les durées sont différentes.'], [24, 'C’est l’énergie en W·h : divisez par la durée.']],
        expl: 'P_moy = 24 W·h divisés par 12 h = +2,0 W : sur la journée, la batterie reçoit un peu plus qu’elle ne fournit.', indice: 'Faites d’abord le bilan d’énergie, avec les signes.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Puissance moyenne', retenir: <><SvgCarteMoyenne/>{F_PM}</>,
      texte: <>Vous savez orienter un circuit, appliquer les lois des nœuds et des mailles, dire qui fournit et qui reçoit, et calculer une énergie. À vous d’explorer : déplacez le soleil et changez l’éclairage.</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const iE = id => ETAPES.findIndex(e => e.id === id);
  const reussie = !!(guide.reussies && guide.reussies[idx]);

  const sceneGuide = () => {
    if (idE === 'chrono' || idE === 'moyenne' || idE === 'bilan') {
      const aires = idE === 'chrono' ? { nuit: reussie, valN: reussie } : { jour: true, nuit: true, valJ: true, valN: true };
      return <Chrono etroit={etroit} t={tg} aires={aires}/>;
    }
    const nuit = idE === 'nuit' || idE === 'changer';
    const s = nuit ? NUIT : SOL;
    const gen = idE === 'changer' && reussie;
    const montre = { conv: gen ? 'generateur' : 'recepteur' };
    montre.I = idx >= iE('fleches'); montre.U = idx >= iE('fleches');
    montre.maille = idE === 'maille';
    montre.appareils = idE === 'appareils' && reussie;
    montre.energie = (idE === 'puissance' && reussie) || idE === 'bilanp' || idE === 'energie' || (nuit && reussie);
    let val = {};
    const ib = signe(gen ? -s.ibat : s.ibat) + NB + 'A';
    if (idE === 'noeud') val = { pv: [[`I = ${V(5)}A`, ROUGE]], bat: [[`I = ${reussie ? ib : '?'}`, ROUGE]], led: [[`I = ${V(1.5)}A`, ROUGE]] };
    if (idE === 'maille') val = { bat: [[`U = ${V(12)}V`, BLEU]], led: [[`U_R = ${V(3)}V`, BLEU], [`U_LED = ${reussie ? V(9) + 'V' : '?'}`, BLEU]] };
    if (idE === 'puissance') val = { bat: [[`U = ${V(12)}V`, BLEU], [`I = ${ib}`, ROUGE], [`P = ${reussie ? `+42${NB}W` : '?'}`, ORANGE]] };
    if (idE === 'nuit') val = { pv: [[`I = 0${NB}A`, ROUGE]], bat: [[`I = ${reussie ? ib : '?'}`, ROUGE]], led: [[`I = ${V(1.5)}A`, ROUGE]] };
    if (idE === 'changer') val = { bat: [[`U = ${V(12)}V`, BLEU], [`I = ${ib}`, ROUGE], [`P = ${signe(gen ? 18 : -18, 0)}${NB}W`, ORANGE]] };
    if (idE === 'bilanp') val = { pv: [['fournit', VERT], [`60${NB}W`, ORANGE]], bat: [['reçoit', VIOLET], [`42${NB}W`, ORANGE]], led: reussie ? [['reçoit', VIOLET], [`4,5 + 13,5${NB}W`, ORANGE]] : [['reçoit', VIOLET], ['?', ORANGE]] };
    if (idE === 'energie') val = { bat: [[`P = +42${NB}W`, ORANGE], [`Δt = 4${NB}h`], [`E = ${reussie ? `168${NB}W·h` : '?'}`, VIOLET]] };
    montre.valeurs = val;
    // Tant que la question porte sur le sens du courant de la nuit, la branche de la batterie ne le montre pas.
    const sAff = idE === 'nuit' && !reussie ? { ...s, ibat: 0 } : s;
    const schema = <Schema s={sAff} ph={tg} etroit={etroit} montre={montre}/>;
    const abri = !etroit && (idE === 'reel' || nuit || idE === 'bilanp' || idE === 'energie');
    return <div style={{ display: 'grid', gap: 8 }}>{abri && <SceneAbri soleil={nuit ? 0 : 1} t={tg} etroit={etroit}/>}{schema}</div>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [manuel, setManuel] = useState(null);
  const [ecl, setEcl] = useState('normal'), [conv, setConv] = useState('recepteur'), [voir, setVoir] = useState('schema');
  const tx = useHorloge(enExplore, 'explore', 0.4);
  const soleil = manuel == null ? Math.min(1, Math.max(0, 0.5 + 0.8 * Math.cos(tx * 2 * Math.PI / 18))) : manuel;
  const ex = M.etat(Math.round(soleil * 10) / 2, ecl);
  const sens = conv === 'generateur' ? -1 : 1, ibx = sens * ex.ibat, pbx = sens * ex.pbat;
  const regler = v => setManuel(Math.min(1, Math.max(0, v)));
  const chips = l => <div role="status" className="ci-chips">{l.map(([n, val, c]) => (
    <div key={n} style={{ ...styleBoite, padding: '6px 8px', textAlign: 'center' }}>
      <div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div>
      <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 15, fontWeight: 700, color: c }}>{val}</div>
    </div>))}</div>;
  const exploration = (
    <div className="ci-ex">
      <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
        <SceneAbri soleil={soleil} allume={ecl} t={tx} etroit={false} regler={regler} invite={manuel == null}/>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{manuel == null ? 'La journée défile. Attrapez le soleil pour l’arrêter où vous voulez.' : 'Faites glisser le soleil : les sens, les flèches et le bilan suivent.'}</div>
        {manuel != null && <button type="button" onClick={() => setManuel(null)} style={{ ...styleBouton(false), justifySelf: 'center' }}>▶ Faire défiler la journée</button>}
        <Schema s={ex} ph={tx} etroit={etroit} montre={{ I: true, U: true, conv, energie: true, valeurs: {
          pv: [[`I = ${V(ex.ipv)}A`, ROUGE], [`P = ${nbf(ex.ppv, 0)}${NB}W`, ORANGE]],
          bat: [[`I = ${signe(ibx)}${NB}A`, ROUGE], [`P = ${signe(pbx, 0)}${NB}W`, ORANGE]],
          led: [[`I = ${V(ex.il)}A`, ROUGE], [`P = ${nbf(ex.pl, 0)}${NB}W`, ORANGE]] } }}/>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8, alignContent: 'start' }}>
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          <label style={{ ...lbl, fontWeight: 700 }}>Éclairage
            <select value={ecl} onChange={ev => setEcl(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
              <option value="normal">normal (R = 2,0 Ω)</option><option value="reduit">réduit (R = 6,0 Ω)</option><option value="eteint">éteint</option></select></label>
          <Seg label="Flèches de la batterie" valeur={conv} onChange={setConv} options={[['recepteur', 'convention récepteur'], ['generateur', 'convention générateur']]}/>
        </div>
        {chips([['La batterie', M.role(ex.pbat), ex.pbat > 0 ? VIOLET : ex.pbat < 0 ? VERT : KIT.txt], ['Puissance P écrite', `${signe(pbx, 0)}${NB}W`, ORANGE], ['Le panneau fournit', `${nbf(ex.ppv, 0)}${NB}W`, VERT], ['L’éclairage reçoit', `${nbf(ex.pl, 0)}${NB}W`, VIOLET]])}
        <div style={{ ...styleBoite, fontSize: 14, color: KIT.txt }}>
          Nœud A : {V(ex.ipv)} = {ex.ibat < 0 ? `(${signe(ex.ibat)})` : V(ex.ibat).trim()} + {V(ex.il)} (en ampères, convention récepteur)<br/>
          Puissances : {nbf(ex.ppv, 0)}{NB}W = {ex.pbat < 0 ? `(${signe(ex.pbat, 0)})` : nbf(ex.pbat, 0)}{NB}W + {nbf(ex.pl, 0)}{NB}W
          {ex.il > 0 && <><br/>Maille : 12,0 = {nbf(ex.ur, 1)} + 9,0 (en volts)</>}
        </div>
        <Seg label="Voir aussi" valeur={voir} onChange={setVoir} options={[['schema', 'rien'], ['chrono', 'le chronogramme d’une journée']]}/>
        {voir === 'chrono' && <Chrono etroit={etroit} t={tx} aires={{ jour: true, nuit: true, valJ: true, valN: true }}/>}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('noeud'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ d: M.tirageDefi(g), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d;
  const noter = ok => ({ noeud: noterN, role: noterR, energie: noterE })[d.genre](ok);
  const pieges = () => d.genre === 'noeud' ? [[d.ipv + d.il, 'I_L part du nœud, I_pv y arrive : ne les additionnez pas.'], [-d.vrai, 'Le signe est inversé : la flèche de I_bat part du nœud A.']]
    : [[d.p / d.h, 'L’énergie est la puissance multipliée par la durée.']];
  const verifier = () => {
    if (d.genre === 'role') {
      const ok = defi.rep === d.vrai;
      const msg = ok ? '✓ Juste.' : `Regardez la convention (${d.conv === 'recepteur' ? 'récepteur' : 'générateur'}), puis le signe de P.`;
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noter(ok); return;
    }
    const x = lireNombre(defi.rep), ok = d.vrai === 0 ? x === 0 : accepte(x, defi.rep, d.vrai, 0.02);
    const msg = ok ? `✓ Juste : ${nbf(d.vrai, d.genre === 'noeud' ? 1 : 0)} ${d.unite}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges(), tol: 0.02 });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noter(ok);
  };
  const TITRES = { noeud: 'Intensité à un nœud', role: 'Fournit ou reçoit ?', energie: 'Énergie' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES[d.genre].toLowerCase()}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {d.genre === 'noeud' && <>Sur un autre abri, on mesure I<sub>pv</sub> = <strong>{nbf(d.ipv, 1)}{NB}A</strong> et I<sub>L</sub> = <strong>{nbf(d.il, 1)}{NB}A</strong>. Que vaut I<sub>bat</sub>, avec son signe ?</>}
      {d.genre === 'role' && <>Un dipôle est étudié en <strong>convention {d.conv === 'recepteur' ? 'récepteur' : 'générateur'}</strong>. On trouve P = <strong>{signe(d.p, 0)}{NB}W</strong>. Que fait ce dipôle ?</>}
      {d.genre === 'energie' && <>Un appareil échange une puissance constante de <strong>{d.p}{NB}W</strong> pendant <strong>{d.h}{NB}h</strong>. Quelle énergie cela représente-t-il, en W·h ?</>}
    </div>
    {d.genre === 'role' ? <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {[['fournit', 'Il fournit de l’énergie'], ['recoit', 'Il reçoit de l’énergie']].map(([v, l]) => <button key={v} type="button" aria-pressed={defi.rep === v} onClick={() => setDefi(o => ({ ...o, rep: v, verifie: false }))} style={stylePetitBouton(defi.rep === v, BLEU)}>{l}</button>)}</div>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="text" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }}
        onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}{d.unite}</label>}
    <IndiceDefi cache={defi.verifie && defi.ok}>{{ noeud: <>Loi des nœuds : I<sub>pv</sub> = I<sub>bat</sub> + I<sub>L</sub>. Une valeur peut être négative.</>, role: <>En convention récepteur, P positive veut dire « reçoit » ; en convention générateur, « fournit ».</>, energie: <>E = P × Δt, avec Δt en heures.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {d.genre === 'noeud' && <div>I<sub>bat</sub> = I<sub>pv</sub> − I<sub>L</sub> = {nbf(d.ipv, 1)} − {nbf(d.il, 1)} = <strong>{signe(d.vrai)}{NB}A</strong>.</div>}
      {d.genre === 'role' && <div>En convention {d.conv === 'recepteur' ? 'récepteur' : 'générateur'}, P {d.p > 0 ? 'positive' : 'négative'} veut dire que le dipôle <strong>{d.vrai === 'recoit' ? 'reçoit' : 'fournit'}</strong> de l’énergie.</div>}
      {d.genre === 'energie' && <div>E = P × Δt = {d.p} × {d.h} = <strong>{d.vrai}{NB}W·h</strong>.</div>}
    </VoirCorrection>
  </div>);
  const td = useHorloge(enDefi, d ? d.genre : '', 0.4);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'noeud') {
      const vu = defi.verifie && defi.ok;
      return <Schema s={{ ipv: d.ipv, il: d.il, ibat: vu ? d.vrai : 0, ppv: 12 * d.ipv, pbat: 12 * d.vrai, pl: 12 * d.il }} ph={td} etroit={etroit}
        montre={{ I: true, valeurs: { pv: [[`I = ${V(d.ipv)}A`, ROUGE]], bat: [[`I = ${vu ? signe(d.vrai) + NB + 'A' : '?'}`, ROUGE]], led: [[`I = ${V(d.il)}A`, ROUGE]] } }}/>;
    }
    return <SceneAbri soleil={d.genre === 'role' ? 1 : 0} t={td} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Batterie</strong> : tension supposée constante, 12,0{NB}V. En réalité, elle varie un peu selon qu’elle se charge ou se décharge.</li>
      <li><strong>Régulateur de charge</strong> non représenté : il protège la batterie dans une vraie installation.</li>
      <li><strong>Fils parfaits</strong> : aucune tension à leurs bornes, aucune perte.</li>
      <li><strong>LED</strong> : tension supposée constante, 9,0{NB}V, quand l’éclairage est allumé.</li>
      <li><strong>Valeurs inventées</strong> mais réalistes : panneau d’une soixantaine de watts, éclairage constant toute la journée et toute la nuit, 4{NB}h de plein soleil et 8{NB}h sans soleil.</li>
      <li><strong>Exploration</strong> : l’intensité du panneau est prise proportionnelle à la hauteur du soleil. C’est une simplification.</li>
    </ul>);
  const panneauHypo = <div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>;
  const bloc = (cle, titre, contenu) => <Section titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .ci-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ci-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .ci-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ci-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .ci-ex > *, .ci-l1 > * { min-width: 0; }
        .ci-chips { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Circuit électrique : qui fournit, qui reçoit l’énergie ?</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un abri de bus solaire : le jour la batterie se charge, la nuit elle éclaire l’abri.</div>
      {!enExplore && <div className={`ci-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : enDefi && defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ noeud: suiviN, role: suiviR, energie: suiviE }[d.genre]}/></div> : <div/>}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>À quelle hauteur du soleil la batterie ne reçoit-elle ni ne fournit rien ?</li>
            <li>En plein soleil, éteignez l’éclairage : que devient l’intensité dans la batterie ?</li>
            <li>La nuit, passez en convention générateur : qu’est-ce qui change, et qu’est-ce qui ne change pas ?</li>
            <li>Avec l’éclairage réduit, combien de temps de plus la batterie pourrait-elle éclairer ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_P}{F_E}{F_PM}{F_OHM}<ul style={ULS}><li>Nœud : ce qui arrive est égal à ce qui part.</li><li>Maille : les tensions des dipôles en série s’ajoutent.</li><li>Convention récepteur : P positive, le dipôle reçoit.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
