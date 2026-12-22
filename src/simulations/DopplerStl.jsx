import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, ORANGE_GUIDE, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import { NB, nbf } from "./sti1SignauxModele";
import { BLEU, VERT, ORANGE } from "./SonScenes";
import { SceneRue, CourbePassage, SceneBanc, Spectre, useSirene, trajet, entendu, fenetreDe, milliers, U, XA, XB, SvgCarteFronts, SvgCarteDecalage, SvgCarteSens, SvgCarteEcho, SvgCarteDuree } from "./DopplerScenes";
import * as D from "./dopplerModele";

// ====================================================
// SIM 114 — « Effet Doppler : du décalage de fréquence à la vitesse » (TSTL SPCL, « Des ondes pour mesurer »).
//  Capacités (BO) : justifier qualitativement le décalage entre fréquences d'émission et de réception ; exploiter l'expression du décalage Doppler pour déterminer une vitesse
//  à partir de résultats expérimentaux ; mettre en œuvre un protocole pour mesurer une vitesse.
//  Parcours 1 : une ambulance dans la rue (fronts d'onde, écoute). Parcours 2 : un chariot et un analyseur (lecture, calcul, écho, durée d'enregistrement). Refaite le 22 déc. 2026.
//  La version TG (sim 116, qui établit l'expression) est dans Doppler.jsx.
//  Notations (ordre d'apparition) : c célérité (m/s), λ (m), v vitesse (m/s), f_e et f_r (Hz), δf (Hz).
// ====================================================
const SIM_ID = 114, CLES = ['doppler-stl-guide-v2', 'doppler-stl-guide-v2-p2'];
declarerDefis(SIM_ID, [['emetteur', 'Quelle est la vitesse du chariot émetteur ?'], ['echo', 'Quelle est la vitesse de la plaque qui renvoie l’onde ?']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const NOMS_PARC = ['1. L’ambulance qui passe', '2. Mesurer une vitesse'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const C = D.C_AIR, FE = 40000, NOTES = [440, 554];
const Fe = <><em>f</em><sub>e</sub></>, Fr = <><em>f</em><sub>r</sub></>;
const F_DF = <Formule><mi>δ</mi><mi>f</mi><mo>=</mo><mo>|</mo><msub><mi>f</mi><mi>r</mi></msub><mo>−</mo><msub><mi>f</mi><mi>e</mi></msub><mo>|</mo></Formule>;
const F_V = <Formule><mi>v</mi><mo>=</mo><mfrac><mrow><mi>c</mi><mo>×</mo><mi>δ</mi><mi>f</mi></mrow><msub><mi>f</mi><mi>e</mi></msub></mfrac></Formule>;
const F_VE = <Formule><mi>v</mi><mo>=</mo><mfrac><mrow><mi>c</mi><mo>×</mo><mi>δ</mi><mi>f</mi></mrow><mrow><mn>2</mn><mo>×</mo><msub><mi>f</mi><mi>e</mi></msub></mrow></mfrac></Formule>;
const F_LAM = <Formule><mi>f</mi><mo>=</mo><mfrac><mi>c</mi><mi>λ</mi></mfrac></Formule>;
const recue = (montage, v, sens, fe = FE) => (v === 0 ? fe : montage === 'echo' ? D.frequenceEcho(fe, v, C, sens) : D.frequenceRecue(fe, v, C, sens));
const HZ = f => `${Math.round(f)}${NB}Hz`;

export function SimulationDopplerStl() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [sEm, nEm] = useCompteurDefi(), [sEc, nEc] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [parcBrut, setParc] = useEtatPersistant('doppler-stl-parcours-v2', 1), parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const curseur = (nom, v, min, max, pas, agir, texte) => <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{nom} : {texte}<input type="range" aria-label={nom} min={min} max={max} step={pas} value={v} onChange={ev => agir(+ev.target.value)} style={{ width: '100%', minHeight: 36 }}/></label>;
  const [ecoute, setEcoute] = useState(false), [aEcoute, setAEcoute] = useState(false);
  const boutonSon = <button type="button" aria-pressed={ecoute} onClick={() => { setEcoute(e => !e); setAEcoute(true); }} style={{ ...stylePetitBouton(ecoute, '#0e7490'), minHeight: 44, fontSize: 14.5 }}>{ecoute ? 'Couper le son' : 'Écouter la sirène'}</button>;

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [bG, setBG] = useState(0), [vG, setVG] = useState(0), [curG, setCurG] = useState(FE), [vD, setVD] = useState(0.5), [TG, setTG] = useState(0.5);
  const tg = useHorloge(enGuide || enDefi, `guide${mode}${parc}-${guide.etape}`, 1.3), frB = recue('emetteur', 0.5, 1);
  const P1 = [
    { id: 'arret', titre: 'Une sirène à l’arrêt',
      texte: <>Une ambulance est arrêtée, sirène en marche. Les cercles bleus sont les <strong>fronts d’onde</strong> : ils s’éloignent tous à la célérité du son. Deux personnes écoutent, une de chaque côté.</>,
      tache: { type: 'qcm', q: 'Comment sont les sons qu’elles entendent ?', ordreFixe: true, bonne: 2,
        options: ['Plus aigu pour celle de droite', 'Plus aigu pour celle de gauche', 'De même hauteur des deux côtés'],
        expl: 'Les fronts d’onde sont régulièrement espacés dans toutes les directions : la longueur d’onde λ, la distance entre deux fronts, est la même des deux côtés.',
        indice: 'Comparez l’écart entre deux cercles, à gauche et à droite.' } },
    { id: 'demarre', titre: 'L’ambulance démarre',
      texte: <>Faites rouler l’ambulance et regardez les fronts d’onde. Sa vitesse est <strong>très exagérée</strong> pour que l’effet se voie bien.<div style={{ marginTop: 8 }}>{curseur('Vitesse', bG, 0, 0.5, 0.05, setBG, bG ? `${nbf(bG, 2)} fois la célérité du son` : 'à l’arrêt')}</div></>,
      tache: { type: 'action', ok: bG >= 0.3, label: 'Rouler', faire: () => setBG(0.35), consigne: 'Réglez au moins 0,30 fois la célérité du son.' } },
    { id: 'devant', titre: 'Devant l’ambulance',
      texte: <>Entre deux fronts d’onde, l’ambulance avance : elle suit les fronts qu’elle vient d’envoyer vers l’avant.</>,
      tache: { type: 'qcm', q: 'Devant elle, comment est la longueur d’onde λ ?', ordreFixe: true, bonne: 0,
        options: ['Plus petite qu’à l’arrêt', 'Plus grande qu’à l’arrêt', 'La même qu’à l’arrêt'],
        expl: 'Les fronts d’onde sont resserrés devant l’ambulance : λ y est plus petite.', indice: 'Comparez les deux traits, « λ devant » et « λ derrière ».' } },
    { id: 'aigu', titre: 'Et la fréquence ?',
      texte: <>La célérité c du son ne dépend que de l’air : elle ne change pas. La fréquence f reçue vaut :{F_LAM}Devant l’ambulance, λ est plus petite.</>,
      tache: { type: 'qcm', q: 'Quel son entend la personne placée devant ?', ordreFixe: true, bonne: 1,
        options: ['La même note qu’à l’arrêt', 'Un son plus aigu qu’à l’arrêt', 'Un son plus grave qu’à l’arrêt'],
        expl: 'λ diminue et c ne change pas, donc la fréquence reçue augmente : le son est plus aigu.', indice: 'Si λ diminue, que devient le quotient de c par λ ?' } },
    { id: 'grave', titre: 'Derrière l’ambulance',
      texte: <>Derrière, l’ambulance s’éloigne des fronts d’onde qu’elle envoie : λ y est plus grande.</>,
      tache: { type: 'qcm', q: 'Quel son entend la personne placée derrière ?', ordreFixe: true, bonne: 2,
        options: ['Un son plus aigu qu’à l’arrêt', 'La même note qu’à l’arrêt', 'Un son plus grave qu’à l’arrêt'],
        expl: 'λ augmente, donc la fréquence reçue diminue : le son est plus grave. Ce changement de fréquence dû au mouvement s’appelle l’effet Doppler.', indice: 'C’est l’inverse de ce qui se passe devant.' } },
    { id: 'ecoute', titre: 'Écoutez le passage',
      retenirTitre: 'L’effet Doppler', retenir: <><SvgCarteFronts/><ul style={ULS}><li>La célérité ne change pas : c’est la longueur d’onde qui change.</li></ul></>,
      texte: <>Vous êtes la personne en vert, sur le trottoir. Écoutez l’ambulance arriver, passer, puis s’éloigner. La sirène alterne deux notes.<div style={{ marginTop: 8 }}>{boutonSon}</div></>,
      tache: { type: 'action', ok: aEcoute, label: 'Continuer sans le son', faire: () => setAEcoute(true), consigne: 'Écoutez au moins un passage.' } },
    { id: 'conducteur', titre: 'Et dans l’ambulance ?',
      texte: <>La personne qui conduit entend aussi la sirène. Elle avance à la même vitesse qu’elle.</>,
      tache: { type: 'qcm', q: 'Quel son entend-elle ?', ordreFixe: true, bonne: 0,
        options: ['La note d’origine, sans décalage', 'Un son plus aigu, car elle est devant', 'Un son plus grave, car elle roule vite'],
        expl: 'La distance entre la sirène et cette personne ne change pas. L’effet Doppler n’existe que si l’émetteur et le récepteur se déplacent l’un par rapport à l’autre.',
        indice: 'La sirène se rapproche-t-elle de cette personne ? S’en éloigne-t-elle ?' } },
    { id: 'reel', titre: 'À une vitesse réelle',
      texte: <>Une ambulance roule à 90{NB}km/h. Sa sirène émet la fréquence {Fe} = 435{NB}Hz. Devant elle, un micro reçoit {Fr} = 470{NB}Hz. L’écart s’appelle le <strong>décalage Doppler</strong> :{F_DF}</>,
      tache: { type: 'num', q: 'Décalage δf', unite: 'Hz', vrai: 35, tol: 0.01, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['δf = |470 − 435| = 35 Hz.'], pieges: [[905, 'Il faut soustraire les deux fréquences.']],
        expl: 'δf = 35 Hz. Pour cette fréquence, c’est un peu plus d’un demi-ton de la gamme : l’oreille l’entend très bien.', indice: 'Soustrayez la fréquence émise de la fréquence reçue.' } },
    { id: 'bilan1', titre: 'Le bilan',
      retenirTitre: 'Le décalage Doppler', retenir: <><SvgCarteDecalage/>{F_DF}<ul style={ULS}><li>Il existe si l’émetteur et le récepteur se déplacent l’un par rapport à l’autre.</li></ul></>,
      texte: <>L’émetteur se rapproche : la fréquence reçue est plus grande. Il s’éloigne : elle est plus petite. Plus il va vite, plus le décalage est grand. Le parcours 2 utilise ce décalage pour <strong>mesurer une vitesse</strong>.</>,
      tache: null },
  ];
  const P2 = [
    { id: 'lancer', titre: 'Un banc de mesure',
      texte: <>Un chariot porte un <strong>émetteur à ultrasons</strong> de fréquence {Fe} = 40{NB}000{NB}Hz. Le récepteur, fixe, est relié à un analyseur qui trace le spectre du signal reçu. À l’arrêt, on voit une seule raie.</>,
      tache: { type: 'action', ok: vG > 0, label: 'Lancer le chariot', faire: () => { setVG(0.5); setCurG(FE - 100); }, consigne: 'Lancez le chariot vers le récepteur et observez la raie.' } },
    { id: 'lire', titre: 'Lire la fréquence reçue',
      texte: <>La raie bleue s’est déplacée. En orange, en tirets : la fréquence émise {Fe}. Au clavier, les flèches déplacent le curseur de 1{NB}Hz.</>,
      tache: { type: 'action', ok: Math.abs(curG - frB) <= 2.1, label: 'Placer pour moi', faire: () => setCurG(Math.round(frB)), consigne: 'Faites glisser le curseur jaune sur la raie bleue.' } },
    { id: 'decalage', titre: 'Le décalage',
      texte: <>Vous avez lu {Fr} = 40{NB}059{NB}Hz. La fréquence émise est {Fe} = 40{NB}000{NB}Hz.{F_DF}</>,
      tache: { type: 'num', q: 'Décalage δf', unite: 'Hz', vrai: 59, tol: 0.01, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['δf = |40 059 − 40 000| = 59 Hz.'], pieges: [[80059, 'Il faut soustraire les deux fréquences.']],
        expl: 'δf = 59 Hz : c’est très peu par rapport à 40 000 Hz, d’où l’intérêt de l’analyseur.', indice: 'Soustrayez la fréquence émise de la fréquence reçue.' } },
    { id: 'vitesse', titre: 'La vitesse du chariot',
      texte: <>La vitesse v du chariot est proportionnelle au décalage :{F_V}La célérité du son est c = 340{NB}m/s, le décalage δf = 59{NB}Hz et {Fe} = 40{NB}000{NB}Hz.</>,
      tache: { type: 'num', q: 'Vitesse v du chariot', unite: 'm/s', vrai: 0.5015, tol: 0.02, cs: 2, affiche: v => nbf(v, 2),
        calcul: () => ['v = frac(340 × 59|40 000) ≈ 0,50 m/s.'],
        pieges: [[501.5, 'Gardez f_e en hertz : 40 000 Hz, et non 40 kHz.'], [340.5, 'Utilisez le décalage δf = 59 Hz, pas la fréquence reçue.']],
        expl: 'v ≈ 0,50 m/s. On a mesuré une vitesse avec une seule fréquence, sans mètre ni chronomètre.', indice: 'Multipliez 340 par 59, puis divisez par 40 000.' } },
    { id: 'sens', titre: 'Le chariot repart',
      texte: <>Le chariot repart en sens inverse, à la même vitesse : il <strong>s’éloigne</strong> du récepteur. Avant, la raie était à droite, à 40{NB}059{NB}Hz.</>,
      tache: { type: 'qcm', q: 'Où se place maintenant la raie reçue ?', ordreFixe: true, bonne: 1,
        options: ['Toujours à droite, à 40 059 Hz', 'À gauche de la fréquence émise', 'Sur la fréquence émise'],
        expl: 'Il s’éloigne : la fréquence reçue est plus petite, 39 941 Hz. Le décalage vaut toujours 59 Hz, mais de l’autre côté.', indice: 'Pensez à l’ambulance qui s’éloigne : le son est plus grave.' } },
    { id: 'double', titre: 'Un décalage deux fois plus grand',
      retenirTitre: 'Dans quel sens ?', retenir: <><SvgCarteSens/><ul style={ULS}><li>Le côté de la raie donne le sens du mouvement.</li></ul></>,
      texte: <>Le chariot roule de nouveau vers le récepteur. À 0,50{NB}m/s, le décalage était de 59{NB}Hz. Cherchez la vitesse qui donne <strong>118{NB}Hz</strong>.<div style={{ marginTop: 8 }}>{curseur('Vitesse v', vD, 0.1, 1.5, 0.1, setVD, `${nbf(vD, 1)}${NB}m/s`)}</div><div role="status" style={{ fontWeight: 700 }}>Décalage mesuré : <span style={{ color: BLEU }}>δf = {nbf(D.decalageApprox(FE, vD, C), 0)}{NB}Hz</span></div></>,
      tache: { type: 'action', ok: Math.abs(vD - 1) < 0.01, label: 'Régler pour moi', faire: () => setVD(1), consigne: 'Réglez la vitesse pour obtenir δf = 118 Hz.' } },
    { id: 'protocole', titre: 'Préparer la mesure',
      texte: <>Vitesse doublée, décalage doublé : la vitesse et le décalage sont proportionnels. On veut refaire la mesure avec un autre chariot, de vitesse inconnue.</>,
      tache: { type: 'qcm', q: 'De quoi a-t-on besoin pour calculer v ?', ordreFixe: true, bonne: 0,
        options: ['Des deux fréquences et de la célérité du son', 'De la fréquence reçue et de la longueur du banc', 'De la durée du trajet et de la fréquence émise'],
        expl: 'Il faut fₑ et fᵣ pour trouver le décalage, et la célérité c du son dans l’air. Elle dépend de la température : pour une mesure précise, on relève aussi la température de la salle.',
        indice: 'Relisez la formule : quelles grandeurs contient-elle ?' } },
    { id: 'echo', titre: 'Sans rien fixer sur le mobile',
      retenirTitre: 'Du décalage à la vitesse', retenir: <>{F_V}<ul style={ULS}><li>c : célérité de l’onde ; {Fe} : fréquence émise.</li><li>Valable si v est très petite devant c.</li></ul></>,
      texte: <>Un radar routier ne pose pas d’émetteur sur les voitures : il utilise l’<strong>écho</strong>. Ici, le chariot porte une simple plaque. À 0,50{NB}m/s, le décalage est maintenant de 118{NB}Hz au lieu de 59{NB}Hz.</>,
      tache: { type: 'qcm', q: 'Pourquoi le décalage est-il doublé ?', ordreFixe: true, bonne: 2,
        options: ['La plaque roule deux fois plus vite', 'La célérité du son est deux fois plus grande', 'L’onde est décalée à l’aller et au retour'],
        expl: 'La plaque mobile reçoit une onde déjà décalée, puis la renvoie en se comportant comme un émetteur mobile. Il y a donc deux décalages.', indice: 'Suivez l’onde orange, puis l’onde bleue.' } },
    { id: 'vecho', titre: 'Mesurer avec un écho',
      texte: <>Avec un écho, il faut donc diviser par 2 :{F_VE}La plaque roule à une autre vitesse. On mesure δf = 80{NB}Hz, avec c = 340{NB}m/s et {Fe} = 40{NB}000{NB}Hz.</>,
      tache: { type: 'num', q: 'Vitesse v de la plaque', unite: 'm/s', vrai: 0.34, tol: 0.02, cs: 2, affiche: v => nbf(v, 2),
        calcul: () => ['v = frac(340 × 80|2 × 40 000) = 0,34 m/s.'],
        pieges: [[0.68, 'Avec un écho, il faut encore diviser par 2.'], [340, 'Gardez f_e en hertz : 40 000 Hz.']],
        expl: 'v = 0,34 m/s. C’est aussi le principe de l’échographie Doppler, qui mesure la vitesse du sang grâce à l’écho des globules rouges.', indice: 'Multipliez 340 par 80, puis divisez par 2 × 40 000.' } },
    { id: 'lent', titre: 'Un chariot très lent',
      retenirTitre: 'Avec un écho', retenir: <><SvgCarteEcho/>{F_VE}</>,
      texte: <>Retour au premier montage, à 0,02{NB}m/s seulement : le décalage n’est que de 2,4{NB}Hz. Le signal est enregistré pendant 0,5{NB}s et les deux raies se chevauchent.<div style={{ marginTop: 8 }}>{curseur('Durée d’enregistrement', TG, 0.5, 4, 0.5, setTG, `${nbf(TG, 1)}${NB}s`)}</div></>,
      tache: { type: 'action', ok: TG >= 2, label: 'Enregistrer 2 s', faire: () => setTG(2), consigne: 'Allongez l’enregistrement jusqu’à bien séparer les deux raies.' } },
    { id: 'finesse', titre: 'Des raies plus fines',
      texte: <>Avec 0,5{NB}s d’enregistrement, les deux raies se confondaient. Vous les avez séparées sans changer la vitesse du chariot.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui a changé ?', ordreFixe: true, bonne: 1,
        options: ['Le décalage est devenu plus grand', 'Les raies sont devenues plus fines', 'La fréquence émise a diminué'],
        expl: 'Plus l’enregistrement est long, plus les raies sont fines. Le décalage, lui, ne dépend que de la vitesse, de la célérité et de la fréquence émise.', indice: 'La distance entre les deux sommets a-t-elle changé ?' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Enregistrer assez longtemps', retenir: <><SvgCarteDuree/><ul style={ULS}><li>Un petit décalage demande un enregistrement long.</li></ul></>,
      texte: <>Pour mesurer une vitesse par effet Doppler :
        <ol style={{ ...ULS, margin: '6px 0' }}><li>noter la fréquence émise {Fe} ;</li><li>enregistrer le signal reçu assez longtemps et lire {Fr} sur son spectre ;</li><li>calculer δf, puis v.</li></ol>
        En exploration, placez-vous où vous voulez dans la rue et essayez les deux montages.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? P1 : P2, idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]) || !!(guide.verifs && guide.verifs[idx] && ETAPES[idx].tache && guide.reps[idx] === ETAPES[idx].tache.bonne);
  const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;

  // Rue : auditeur du trottoir, son
  const RYTHME = 1.7, BP = 0.3, bE = enExplore ? null : idE === 'arret' ? 0 : idE === 'demarre' ? bG : idE === 'reel' ? 0.15 : idE === 'ecoute' ? BP : 0.35;
  const sceneP1 = () => {
    const passe = idE === 'ecoute', n = tg * RYTHME, r = entendu(BP, trajet(BP, n).x, 270);
    const bulles = idE === 'arret' ? (reussie ? ['même son', 'même son'] : []) : ['conducteur', 'bilan1'].includes(idE) || (idE === 'grave' && reussie) ? ['grave', 'aigu'] : idE === 'grave' || (idE === 'aigu' && reussie) ? [null, 'aigu'] : [];
    return <SceneRue v={bE} n={n} t={tg} etroit={etroit} reperes={!passe && idE !== 'reel'} bulles={bulles} pieton={passe ? 270 : null} bulle={passe ? HZ(440 * r) : null}/>;
  };
  const banc = o => <div key="b"><SceneBanc t={tg} etroit={etroit} sens={1} {...o}/></div>, spec = o => <div key="s"><Spectre fe={FE} w={200} etroit={etroit} {...o}/></div>;
  const sceneP2 = () => {
    if (idE === 'lancer') return pile(banc({ v: vG }), !etroit && spec({ fr: recue('emetteur', vG, 1) }));
    if (idE === 'lire') return pile(!etroit && banc({ v: 0.5 }), spec({ fr: frB, cur: curG, setCur: setCurG, invite: Math.abs(curG - frB) > 60 }));
    if (idE === 'decalage' || idE === 'vitesse') return pile(!etroit && banc({ v: 0.5 }), spec({ fr: frB, cur: Math.round(frB) }));
    if (idE === 'sens') return pile((!etroit || !reussie) && banc({ v: 0.5, sens: -1 }), (!etroit || reussie) && spec({ fr: recue('emetteur', 0.5, -1), masque: !reussie }));
    if (idE === 'double') return pile(!etroit && banc({ v: vD }), spec({ fr: recue('emetteur', vD, 1) }));
    if (idE === 'protocole') return pile(banc({ v: 1 }), !etroit && spec({ fr: recue('emetteur', 1, 1) }));
    if (idE === 'echo') return pile(banc({ montage: 'echo', v: 0.5 }), !etroit && spec({ fr: recue('echo', 0.5, 1) }));
    if (idE === 'vecho') return pile(banc({ montage: 'echo', v: 0.34 }), !etroit && spec({ fr: recue('echo', 0.34, 1) }));
    if (idE === 'lent' || idE === 'finesse') return pile(!etroit && banc({ v: 0.02 }), spec({ fr: recue('emetteur', 0.02, 1), w: 10, T: idE === 'finesse' ? Math.max(2, TG) : TG }));
    return pile(banc({ v: 0.5 }), !etroit && spec({ fr: frB }));
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('rue'), [ru, setRu] = useState({ v: 0.3, x: 270 }), [ba, setBa] = useState({ montage: 'emetteur', sens: 1, v: 0.5, fe: FE, T: 1 }), [curX, setCurX] = useState(FE + 100), [bouge, setBouge] = useState(false);
  const tx = useHorloge(enExplore, `explore-${vue}`, 1.3), nX = tx * RYTHME, pX = trajet(ru.v, nX), rX = ru.v > 0 ? entendu(ru.v, pX.x, ru.x) : 1;
  const setR = f => { setBouge(true); setRu(o => ({ ...o, ...f })); }, setB = f => { setBouge(true); const o = { ...ba, ...f }; setBa(o); const w = fenetreDe(Math.abs(recue(o.montage, o.v, o.sens, o.fe) - o.fe)); setCurX(x => { const e = x - ba.fe; return o.fe + Math.max(-w, Math.min(w, e)); }); };
  // Son : volume plus fort quand l'ambulance est proche, coupé en douceur quand elle recommence son trajet
  const vS = enExplore ? ru.v : BP, xS = enExplore ? pX.x : trajet(BP, tg * RYTHME).x, pS = enExplore ? ru.x : 270, dS = D.ecouteAuPassage({ beta: vS, xs: xS / U, xr: pS / U, d: 1.1 }).distance;
  const sonIci = ecoute && ((enExplore && vue === 'rue') || (enGuide && parc === 1 && idE === 'ecoute'));
  useSirene(sonIci, vS > 0 ? entendu(vS, xS, pS) : 1, Math.min(1, 1.6 / dS) * (vS > 0 ? Math.max(0, Math.min(1, (xS - XA) / 24, (XB - xS) / 24)) : 1), NOTES);
  const exploRue = () => (
    <div className="ds-ex">
      <div className="ds-col">
        <div><SceneRue v={ru.v} n={nX} t={tx} etroit={etroit} reperes pieton={ru.x} poser={x => setR({ x })} bulle={HZ(440 * rX)} invite={!bouge}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Déplacez la personne sur le trottoir, puis écoutez le passage.</div>
        <div><CourbePassage v={ru.v} n={nX} pieton={ru.x} fe={440} etroit={etroit}/></div>
      </div>
      <div className="ds-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>{boutonSon}{curseur('Vitesse de l’ambulance', ru.v, 0, 0.5, 0.05, v => setR({ v }), ru.v ? `${nbf(ru.v, 2)} × c` : 'à l’arrêt')}</div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Fréquence émise (1re note)" valeur={`440${NB}Hz`} couleur={ORANGE}/>
          <LigneMesure nom="Fréquence entendue" valeur={HZ(440 * rX)} couleur={VERT}/>
          <LigneMesure nom="Longueur d’onde devant" valeur={`${nbf(C / 440 * (1 - ru.v), 2)}${NB}m`}/>
          <LigneMesure nom="Longueur d’onde derrière" valeur={`${nbf(C / 440 * (1 + ru.v), 2)}${NB}m`}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{ru.v === 0 ? 'À l’arrêt, tout le monde entend la même note.' : rX > 1.02 ? 'L’ambulance approche : le son est plus aigu que la note émise.' : rX < 0.98 ? 'L’ambulance s’éloigne : le son est plus grave que la note émise.' : 'L’ambulance passe devant la personne : pendant un instant, la note est la bonne.'}</div>
        </div>
      </div>
    </div>);
  const exploBanc = () => { const fr = recue(ba.montage, ba.v, ba.sens, ba.fe), w = fenetreDe(Math.abs(fr - ba.fe)), df = Math.abs(curX - ba.fe), vM = (ba.montage === 'echo' ? D.vitesseDepuisEcho : D.vitesseDepuisDecalage)(df, ba.fe, C); return (
    <div className="ds-ex">
      <div className="ds-col">
        <div><SceneBanc {...ba} t={tx} etroit={etroit} valeur={`${nbf(ba.v, 2)}${NB}m/s`}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Placez le curseur jaune sur la raie bleue pour mesurer la vitesse.</div>
        <div><Spectre fe={ba.fe} fr={fr} T={ba.T} w={w} cur={curX} setCur={x => { setBouge(true); setCurX(x); }} invite={!bouge} etroit={etroit}/></div>
      </div>
      <div className="ds-col">
        <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
          <label style={{ ...lbl, fontWeight: 700 }}>Montage<select value={ba.montage} onChange={ev => setB({ montage: ev.target.value })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value="emetteur">émetteur sur le chariot</option><option value="echo">écho sur une plaque</option></select></label>
          {curseur('Vitesse v', ba.v, 0, 1.5, 0.01, v => setB({ v }), `${nbf(ba.v, 2)}${NB}m/s`)}
          <label style={{ ...lbl, fontWeight: 700 }}>Sens<select value={ba.sens} onChange={ev => setB({ sens: +ev.target.value })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}><option value={1}>se rapproche du récepteur</option><option value={-1}>s’éloigne du récepteur</option></select></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Fréquence émise<select value={ba.fe} onChange={ev => setB({ fe: +ev.target.value })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{D.F_EMETTEURS.map(f => <option key={f} value={f}>{milliers(f)} Hz</option>)}</select></label>
          {curseur('Durée d’enregistrement', ba.T, 0.5, 4, 0.5, T => setB({ T }), `${nbf(ba.T, 1)}${NB}s`)}
        </div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Fréquence lue au curseur" valeur={`${milliers(curX)}${NB}Hz`} couleur="#a16207"/>
          <LigneMesure nom="Décalage δf" valeur={`${nbf(df, 0)}${NB}Hz`} couleur={BLEU}/>
          <LigneMesure nom="Vitesse calculée" valeur={`${nbf(vM, 2)}${NB}m/s`} couleur={VERT}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{ba.v === 0 ? 'Chariot à l’arrêt : les deux raies sont confondues.' : Math.abs(fr - ba.fe) < 1 / ba.T ? 'Les deux raies se chevauchent : allongez l’enregistrement.' : Math.abs(vM - ba.v) <= 0.02 + 0.03 * ba.v ? 'La vitesse calculée est bien celle du chariot.' : 'Le curseur n’est pas encore sur la raie bleue.'}</div>
        </div>
      </div>
    </div>); };

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('emetteur'), [defi, setDefi] = useState(null), [curD, setCurD] = useState(FE);
  const nouveauDefi = g => { setDefi({ g, d: D.nouveauDefiDoppler(g), rep: '', verifie: false }); setCurD(FE); };
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); setEcoute(false); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const g = defi && defi.g, d = defi && defi.d, vraiD = defi ? D.reponseDefiDoppler(g, d) : null, frD = d && D.lireHz(d.fr), dfD = d && Math.abs(frD - d.fe);
  const verifier = () => {
    const x = lireNombre(defi.rep), ok = accepte(x, defi.rep, vraiD, 0.06), facteur = g === 'echo' ? 2 : 1, avecSienne = Math.abs(curD - FE) * C / FE / facteur;
    const pieges = [...(g === 'echo' ? [[2 * vraiD, 'C’est un écho : il faut encore diviser par 2.']] : [[vraiD / 2, 'Pas de facteur 2 ici : l’émetteur est sur le chariot.']]), [1000 * vraiD, 'Gardez la fréquence émise en hertz : 40 000 Hz.'],
      ...(Math.abs(avecSienne / vraiD - 1) > 0.06 && avecSienne > 0 ? [[avecSienne, 'Le calcul est juste avec votre lecture, mais le curseur n’est pas sur la raie bleue.']] : [])];
    setDefi(o => ({ ...o, verifie: true, ok, msg: ok ? `✓ Juste : ${nbf(vraiD, 2)} m/s.` : diagnostiquer(defi.rep, vraiD, { pieges, tol: 0.06 }) }));
    (g === 'echo' ? nEc : nEm)(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['emetteur', 'Émetteur mobile'], ['echo', 'Écho']].map(([k, l]) => <button key={k} type="button" onClick={() => choisirDefi(k)} aria-pressed={typeDefi === k} style={stylePetitBouton(typeDefi === k, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {g === 'echo' ? 'la vitesse de la plaque' : 'la vitesse du chariot'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {g === 'echo' ? <>L’émetteur et le récepteur sont fixes. L’onde se réfléchit sur la <strong>plaque</strong> que porte le chariot.</> : <>Le chariot porte l’<strong>émetteur</strong>, le récepteur est fixe.</>} La fréquence émise est {Fe} = 40{NB}000{NB}Hz et la célérité du son c = 340{NB}m/s. Placez le curseur sur la raie bleue, puis calculez la vitesse v.
      <div style={{ fontWeight: 700, marginTop: 4 }}>Fréquence au curseur : {milliers(curD)}{NB}Hz</div>
    </div>
    <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>v = <input inputMode="text" aria-label="Vitesse v" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}m/s</label>
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>Calculez d’abord le décalage δf entre les deux raies. Puis v = {g === 'echo' ? <><Frac haut="c × δf" bas={<>2 × {Fe}</>}/> : avec un écho, l’onde est décalée deux fois.</> : <><Frac haut="c × δf" bas={Fe}/>.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(g)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      <div>La raie bleue est à {Fr} = {milliers(frD)}{NB}Hz, donc δf = {dfD}{NB}Hz. v = <Frac haut={`340 × ${dfD}`} bas={g === 'echo' ? '2 × 40 000' : '40 000'}/> ≈ <strong>{nbf(vraiD, 2)}{NB}m/s</strong>. Le chariot {d.sens > 0 ? 'se rapproche : la fréquence reçue est plus grande' : 's’éloigne : la fréquence reçue est plus petite'}.</div>
    </VoirCorrection>
  </div>);
  const sceneDefi = () => d && pile(!etroit && <div key="b"><SceneBanc montage={g} v={0.6} sens={d.sens} t={tg}/></div>,
    <div key="s"><Spectre fe={FE} fr={d.fr} w={g === 'echo' ? 400 : 200} cur={curD} setCur={setCurD} invite={curD === FE} etroit={etroit}/></div>);

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Célérité du son</strong> : c = 340{NB}m/s, la même partout. Elle ne dépend pas de la vitesse de l’émetteur.</li>
      <li><strong>Rue</strong> : la vitesse de l’ambulance est très exagérée (jusqu’à la moitié de celle du son) et le mouvement très ralenti. La fréquence entendue tient compte de la durée que met le son pour arriver : le son change donc un peu après le passage visible.</li>
      <li><strong>Banc</strong> : chariot à vitesse constante, sur la droite qui va de l’émetteur au récepteur. Le spectre est calculé avec la relation exacte. La formule de la vitesse suppose v très petite devant c : ici, l’erreur est inférieure à 1{NB}%.</li>
      <li><strong>Spectre</strong> : signal sans bruit. La largeur d’une raie est voisine de l’inverse de la durée d’enregistrement. La raie émise est ajoutée comme repère.</li>
      <li><strong>Durée</strong> : le chariot recommence son trajet sans fin. Sur un vrai banc, la longueur du rail limite la durée d’enregistrement.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button type="button" onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : mesurer une vitesse</button>}
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .ds-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ds-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .ds-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ds-ex { grid-template-columns: minmax(0, 1.3fr) minmax(300px, 1fr); } }
        .ds-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ds-ex > *, .ds-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Effet Doppler : du décalage de fréquence à la vitesse</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      {!enExplore && <div className="ds-l1">
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={l} type="button" onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours key={parc} rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${g}`} etat={g === 'echo' ? sEc : sEm}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={v => { setVue(v); setEcoute(false); }} options={[['rue', 'Dans la rue'], ['banc', 'Le banc de mesure']]}/></div>
        {vue === 'rue' ? exploRue() : exploBanc()}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{vue === 'rue' ? <>
            <li>Placez la personne tout à droite : entend-elle encore le son changer pendant le passage ?</li>
            <li>À quel moment la note entendue est-elle exactement la note émise ?</li>
            <li>Que devient la courbe quand la vitesse augmente ?</li></> : <>
            <li>Même vitesse, émetteur de 25{NB}000{NB}Hz puis de 40{NB}000{NB}Hz : lequel donne la mesure la plus précise ?</li>
            <li>Passez à l’écho sans changer la vitesse : que devient le décalage ?</li>
            <li>Quelle est la plus petite vitesse mesurable avec 0,5{NB}s d’enregistrement ? Et avec 4{NB}s ?</li></>}
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{vue === 'rue' ? <ul style={ULS}><li>L’émetteur se rapproche : longueur d’onde plus petite, son plus aigu.</li><li>Il s’éloigne : longueur d’onde plus grande, son plus grave.</li></ul> : <>{F_DF}{F_V}<ul style={ULS}><li>Avec un écho, le décalage est doublé : il faut encore diviser par 2.</li></ul></>}</div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
