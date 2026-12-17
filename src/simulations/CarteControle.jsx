import { useState, useMemo, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./carteControleModele";
import { SvgSpectro, SvgCarte, SvgPreparatoire } from "./CarteControleScenes";
const C = M.C;
import { SvgRetenirMR, SvgRetenirLimites, SvgRetenirCloche, SvgRetenirAction, SvgRetenirSuites, SvgRetenirCycle } from "./CarteControleSchemas";

// ====================================================
// SIM 430 — « Carte de contrôle : suivre un appareil avec un matériau de référence » (BTS Métiers de la chimie, Analyse, Mesures et fiabilité).
//  Référentiel, S5 « Comment garantir un processus d'analyse ? » : « Utiliser un matériau de référence (interne ou certifié) et prendre en compte
//  ses caractéristiques métrologiques pour réaliser un contrôle ou pour qualifier un appareillage. » ; « Utiliser une carte de contrôle pour réaliser
//  le suivi périodique d'un appareillage ou d'une méthode d'analyse. » ; « Identifier les non-conformités lors du contrôle et procéder aux corrections nécessaires. »
//  Situation fictive : dosage des nitrates par spectrophotométrie ; chaque soir, après les échantillons, on mesure un matériau de référence interne (MR) à 25,0 mg/L.
//  Notations (ordre d'apparition) : MR, m (moyenne de la période préparatoire = ligne centrale), s (écart-type de la période préparatoire),
//  LSS / LIS (limites supérieure / inférieure de surveillance, m ± 2 s), LSA / LIA (limites d'action, m ± 3 s), R1 à R4 (règles de décision).
//  Hypothèses : voir le panneau « Hypothèses de travail ».
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 430, CLE = 'cct-guide-v1';
declarerDefis(SIM_ID, [['lire', 'Lire une carte de contrôle'], ['limites', 'Calculer une limite et décider']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };

// ---------- données fictives du parcours (mg/L, au dixième) ----------
const PREP = [25.3, 24.7, 25.1, 24.4, 25.0, 25.6, 24.8, 25.2, 24.9, 25.4, 24.2, 25.0, 25.3, 24.6, 25.7, 24.8, 25.2, 25.0, 24.5, 25.5];
const ST_PREP = M.moyenneEcartType(PREP);          // m ≈ 25,01 ; s ≈ 0,405
const Mg = 25.0, Sg = 0.40;                          // valeurs arrondies utilisées par la carte du parcours
const LIM = M.limites(Mg, Sg);
const MOIS_A = [25.2, 24.7, 25.4, 24.9, 25.2, 24.5, 25.1, 24.8, 25.4, 25.0, 25.2, 26.0, 24.8, 25.3, 26.4];       // jour 12 : surveillance ; jour 15 : action
const SUITE_A = [25.1, 24.8, 25.2, 24.9, 25.0];                                                                    // jours 16 à 20, après la correction
const MOIS_B = [25.1, 24.6, 25.3, 24.8, 25.0, 24.7, 25.2, 24.9, 24.6, 25.3, 25.5, 25.2, 25.6, 25.4, 25.3, 25.5];  // jours 10 à 16 au-dessus : décalage
const MOIS_C = [25.2, 24.7, 25.1, 24.9, 25.4, 24.6, 25.0, 24.8, 25.3, 25.1, 24.9, 24.7, 24.5, 24.3, 24.1];        // jours 9 à 15 en baisse : dérive
const SUITE_C = [25.0, 25.3, 24.8, 25.1, 24.9];                                                                    // après changement de lampe
const MOIS_D = [24.9, 25.2, 24.7, 25.3, 25.0, 24.6, 25.1, 24.8, 25.9, 25.2, 26.0];                                // jours 9 et 11 en surveillance

const OPT_REGLE = [['R1', 'R1 : un point hors des limites d’action'], ['R2', 'R2 : 2 points sur 3 en zone de surveillance, du même côté'], ['R3', 'R3 : 7 points de suite du même côté de la ligne centrale'], ['R4', 'R4 : 7 points de suite qui montent ou qui descendent']];
const NOM_ZONE = { centre: 'entre les limites de surveillance', surv: 'en zone de surveillance', action: 'au-delà d’une limite d’action' };

// alarmes d'une série corrigée au jour « corr » : les suites ne traversent pas la correction
const alarmesAvecCorrection = (v, m, s, o, corr) => {
  if (corr == null || corr >= v.length) return M.alarmes(v, m, s, o);
  return [...M.alarmes(v.slice(0, corr), m, s, o), ...M.alarmes(v.slice(corr), m, s, o).map(a => ({ ...a, j: a.j + corr }))];
};

export function SimulationCarteControle() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviL, noterL] = useCompteurDefi(), [suiviM, noterM] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [joursG, setJoursG] = useEtatPersistant('cct-guide-jours', 0);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ---------- étapes ----------
  const okJours = joursG >= 11;
  const mesurerG = () => setJoursG(j => Math.min(11, j + 1));
  const ETAPES = [
    { id: 'mr', titre: 'Contrôler l’appareil avant de croire les résultats',
      texte: <>Un laboratoire dose les nitrates dans des eaux par spectrophotométrie. Chaque soir, après la série d’échantillons, le technicien mesure un <strong>matériau de référence</strong> (MR) : une solution interne au laboratoire, stable, dont la concentration en nitrates est connue (25,0{NB}mg/L). Ce soir, l’appareil affiche 25,2{NB}mg/L. Les valeurs de cette simulation sont fictives.</>,
      tache: { type: 'qcm', q: 'Pourquoi mesurer chaque jour une solution dont on connaît déjà la concentration ?', ordreFixe: true, bonne: 2,
        options: ['Pour connaître enfin la vraie concentration en nitrates de ce matériau de référence', 'Pour remplacer l’étalonnage, qui devient alors inutile pour le reste de la semaine', 'Pour vérifier que l’appareil et la méthode donnent encore le bon résultat', 'Pour avoir un échantillon de plus à facturer au client'],
        expl: 'La valeur du MR est connue : s’il est mal retrouvé, c’est l’appareil ou la méthode qui a un problème, et les résultats des échantillons du jour sont douteux. Le MR ne remplace pas l’étalonnage : il le contrôle.',
        indice: 'Si l’appareil donne un mauvais résultat pour une solution connue, que penser des échantillons inconnus mesurés le même jour ?' } },
    { id: 'lss', titre: 'Les limites de surveillance',
      retenirTitre: 'Le matériau de référence', retenir: <><SvgRetenirMR/><ul style={ULS}><li>Valeur connue, stable, mesurée comme un échantillon.</li><li>Il contrôle l’appareil et la méthode, pas l’échantillon.</li></ul></>,
      texte: <>Avant d’utiliser la carte, on a mesuré le MR pendant une <strong>période préparatoire</strong> de 20 jours sans anomalie. Ces 20 résultats ont pour moyenne <strong>m = 25,0{NB}mg/L</strong> (la ligne centrale de la carte) et pour écart-type <strong>s = 0,40{NB}mg/L</strong> (valeurs arrondies). Les <strong>limites de surveillance</strong> sont placées à deux écarts-types de la moyenne : <strong>m − 2 s</strong> (limite inférieure de surveillance, LIS) et <strong>m + 2 s</strong> (limite supérieure de surveillance, LSS).</>,
      tache: { type: 'num', q: 'Quelle est la limite supérieure de surveillance LSS, en mg/L ?', unite: 'mg/L', vrai: LIM.LSS, tol: 0.002, affiche: v => nb(v, 1), cs: 3, carnet: 'LSS',
        calcul: () => ['LSS = m + 2 s, avec m = 25,0 mg/L et s = 0,40 mg/L (mêmes unités, aucune conversion).', 'LSS = 25,0 + 2 × 0,40 = 25,8 mg/L.', 'Hypothèse : la période préparatoire représente bien l’appareil sous contrôle (20 jours sans anomalie).'],
        pieges: [[Mg + Sg, 'Vous avez ajouté un seul écart-type : la limite de surveillance est à 2 s de la moyenne.', 0.002], [Mg + 3 * Sg, 'C’est m + 3 s, la limite d’action : la surveillance est à 2 s.', 0.002], [2 * (Mg + Sg), 'Vous avez multiplié (m + s) par 2 : seul s se multiplie. LSS = m + 2 × s.', 0.002]],
        expl: 'LSS = 25,0 + 2 × 0,40 = 25,8 mg/L.', indice: 'LSS = m + 2 × s : multipliez d’abord s par 2, puis ajoutez m.' } },
    { id: 'lia', titre: 'Les limites d’action',
      texte: <>Plus loin, à <strong>trois écarts-types</strong>, on trace les <strong>limites d’action</strong> : m + 3 s (limite supérieure d’action, LSA) et m − 3 s (limite inférieure d’action, LIA). Rappel : m = 25,0{NB}mg/L, s = 0,40{NB}mg/L ; les limites de surveillance sont à 24,2 et 25,8{NB}mg/L.</>,
      tache: { type: 'num', q: 'Quelle est la limite inférieure d’action LIA, en mg/L ?', unite: 'mg/L', vrai: LIM.LIA, tol: 0.002, affiche: v => nb(v, 1), cs: 3, carnet: 'LIA',
        calcul: () => ['LIA = m − 3 s = 25,0 − 3 × 0,40 = 23,8 mg/L.'],
        pieges: [[LIM.LIS, 'C’est m − 2 s, la limite de surveillance : l’action est à 3 s.', 0.002], [LIM.LSA, 'C’est m + 3 s, la limite supérieure : on demande la limite inférieure.', 0.002], [(Mg - Sg) * 3, 'Vous avez multiplié (m − s) par 3 : seul s se multiplie. LIA = m − 3 × s.', 0.002]],
        expl: 'LIA = 25,0 − 3 × 0,40 = 23,8 mg/L (et LSA = 26,2 mg/L).', indice: 'LIA = m − 3 × s.' } },
    { id: 'cloche', titre: 'Pourquoi 2 s et 3 s ?',
      retenirTitre: 'Les lignes de la carte', retenir: <><SvgRetenirLimites/><ul style={ULS}><li>Ligne centrale m ; surveillance à m ± 2 s ; action à m ± 3 s.</li><li>m et s viennent d’une période préparatoire sans anomalie.</li></ul></>,
      texte: <>On fait l’hypothèse que, quand l’appareil va bien, les résultats du MR se répartissent selon une <strong>loi normale</strong> (une « cloche ») centrée sur m, d’écart-type s. La cloche est dessinée à droite de la carte : la plupart des résultats tombent près de m, très peu loin de m.</>,
      tache: { type: 'qcm', q: 'Sur 100 jours où l’appareil va bien, combien de résultats tombent environ hors des limites de surveillance (au-delà de 2 s) ?', ordreFixe: true, bonne: 1,
        options: ['Aucun', 'Environ 5', 'Environ 30', 'Environ 50'],
        expl: 'Avec une loi normale, environ 95 % des résultats sont entre m − 2 s et m + 2 s : environ 5 sur 100 en sortent sans aucune anomalie. Au-delà de 3 s, il n’en sort qu’environ 3 sur 1 000 (99,7 % sont à l’intérieur).',
        indice: 'Avec une loi normale, environ 95 % des valeurs sont à moins de 2 écarts-types de la moyenne.' } },
    { id: 'jours', titre: 'Suivre l’appareil jour après jour',
      retenirTitre: 'Pourquoi 2 s et 3 s', retenir: <><SvgRetenirCloche/><ul style={ULS}><li>Loi normale : 95 % des résultats à moins de 2 s, 99,7 % à moins de 3 s.</li><li>Hors surveillance sans anomalie : 1 jour sur 20 ; hors action : 3 jours sur 1 000.</li></ul></>,
      texte: <>Le suivi commence. Chaque soir, le technicien mesure le MR et place le résultat sur la carte. Mesurez le MR des <strong>11 premiers jours</strong> (bouton « Mesurer le MR », ou clic sur le spectrophotomètre sur un grand écran).</>,
      tache: { type: 'action', ok: okJours, consigne: okJours ? '✓ 11 jours placés : tous les points sont entre les limites de surveillance.' : `Jours mesurés : ${joursG} sur 11.`, attente: okJours ? null : 'Utilisez le bouton « Mesurer le MR du jour… ».' } },
    { id: 'surv', titre: 'Un point en zone de surveillance',
      texte: <>Jour 12 : le MR donne <strong>26,0{NB}mg/L</strong>, entre la limite de surveillance (25,8{NB}mg/L) et la limite d’action (26,2{NB}mg/L). C’est le seul point dans cette zone depuis le début.</>,
      tache: { type: 'qcm', q: 'Que faut-il faire ?', ordreFixe: true, bonne: 0,
        options: ['Noter ce point et rester attentif, sans rien corriger', 'Arrêter tout de suite les analyses et réétalonner l’appareil', 'Supprimer ce point de la carte, car il est trop éloigné', 'Recalculer m et s en ajoutant ce point à la période préparatoire'],
        expl: 'Environ 1 jour sur 20 donne un point hors des limites de surveillance sans aucune anomalie : un point isolé est un avertissement, pas une preuve. On regarde les jours suivants (règle des 2 points sur 3). On ne supprime jamais un point gênant, et la période préparatoire ne change pas.',
        indice: 'Sans aucune anomalie, combien de jours sur 20 environ donnent un point au-delà de 2 s ?' } },
    { id: 'action', titre: 'Un point hors des limites d’action',
      texte: <>Jours 13 et 14 : rien à signaler. Jour 15 : le MR donne <strong>26,4{NB}mg/L</strong>, au-delà de la limite d’action (26,2{NB}mg/L). Sans anomalie, cela n’arrive qu’environ 3 jours sur 1 000 : c’est la règle <strong>R1</strong>, un point hors des limites d’action. Rappel : le MR est mesuré le soir, après les échantillons du jour.</>,
      tache: { type: 'qcm', q: 'Que faut-il faire ?', ordreFixe: true, bonne: 3,
        options: ['Remesurer le MR jusqu’à obtenir un résultat dans les limites, puis continuer', 'Rien : un seul point ne compte pas, on attend le lendemain', 'Élargir les limites d’action pour que le point y rentre', 'Arrêter, chercher la cause, corriger, et refaire les échantillons du jour'],
        expl: 'Le résultat est une non-conformité : on arrête les analyses, on cherche la cause (étalon, lampe, cuve…), on corrige, on remesure le MR pour vérifier, puis on refait les échantillons analysés depuis le dernier MR conforme (ici ceux du jour 15). Remesurer jusqu’à « tomber bien » cache le problème ; élargir les limites supprime le contrôle.',
        indice: 'Les échantillons du jour 15 ont été mesurés avec le même appareil, juste avant le MR : leurs résultats sont-ils fiables ?' } },
    { id: 'decalage', titre: 'Un mois inhabituel : première série',
      retenirTitre: 'Un point hors action', retenir: <><SvgRetenirAction/><ul style={ULS}><li>Non-conformité : arrêter, chercher la cause, corriger.</li><li>Refaire le MR, puis les analyses faites depuis le dernier MR conforme.</li></ul></>,
      texte: <>Un autre mois, sur le même appareil (même m, mêmes limites). Le jour 10, une nouvelle solution étalon a été préparée. Depuis, les résultats du MR restent <strong>tous au-dessus de la ligne centrale</strong>, sans jamais dépasser la limite de surveillance. Regardez les jours 10 à 16.</>,
      tache: { type: 'qcm', q: 'L’appareil est-il sous contrôle au jour 16 ?', ordreFixe: true, bonne: 1,
        options: ['Oui : aucun point ne dépasse les limites de surveillance de la carte', 'Non : 7 points de suite du même côté signalent un décalage', 'Oui, car la moyenne des 7 points reste sous 25,8 mg/L', 'On ne peut pas conclure sans un point hors des limites'],
        expl: 'Si l’appareil allait bien, chaque point aurait une chance sur deux d’être au-dessus de m : 7 de suite du même côté, c’est moins de 2 chances sur 100 (environ 1,6). C’est la règle R3 : un décalage, c’est-à-dire une erreur systématique (ici la nouvelle solution étalon), sans aucun point hors des limites.',
        indice: 'Si les résultats tombaient au hasard autour de m, quelle serait la chance d’avoir 7 points de suite au-dessus ?' } },
    { id: 'derive', titre: 'Un mois inhabituel : deuxième série',
      texte: <>Un troisième mois. À partir du jour 9, le résultat du MR <strong>baisse chaque jour</strong> : 25,3 ; 25,1 ; 24,9 ; 24,7 ; 24,5 ; 24,3 puis 24,1{NB}mg/L au jour 15. La lampe du spectrophotomètre a plus de 2 000 heures de fonctionnement.</>,
      tache: { type: 'qcm', q: 'Comment interpréter cette suite de points ?', ordreFixe: true, bonne: 2,
        options: ['Le hasard de la mesure : la dispersion de l’appareil a augmenté', 'Rien d’anormal, car un seul point est en zone de surveillance', 'Une dérive : une erreur systématique qui grandit chaque jour', 'Le matériau de référence est devenu plus concentré'],
        expl: 'Sept points de suite qui descendent sans arrêt : c’est la règle R4, une tendance. Ici la série est régulière ; avec le bruit d’une vraie mesure, c’est plus souvent R1, R2 ou R3 qui sonne en premier. L’erreur systématique grandit (lampe qui faiblit, électrode qui s’use, solution qui se dégrade) : on corrige avant de sortir des limites. Une dispersion plus grande ferait au contraire des points qui sautent dans les deux sens.',
        indice: 'Les points sautent-ils au hasard, ou évoluent-ils toujours dans le même sens ?' } },
    { id: 'deuxtrois', titre: 'Un mois inhabituel : troisième série',
      retenirTitre: 'Décalage et dérive', retenir: <><SvgRetenirSuites/><ul style={ULS}><li>7 points de suite du même côté : décalage.</li><li>7 points de suite qui montent ou descendent : dérive.</li></ul></>,
      texte: <>Un quatrième mois. Jour 9 : 25,9{NB}mg/L ; jour 10 : 25,2{NB}mg/L ; jour 11 : 26,0{NB}mg/L. Rappel : limites de surveillance 24,2 et 25,8{NB}mg/L, limites d’action 23,8 et 26,2{NB}mg/L.</>,
      tache: { type: 'qcm', q: 'Au jour 11, que conclure ?', ordreFixe: true, bonne: 3,
        options: ['Sous contrôle : aucun point ne dépasse une limite d’action', 'Sous contrôle : il faudrait 3 points sur 3 en surveillance', 'Hors contrôle : la dispersion a augmenté, il faut changer de MR', 'Hors contrôle : 2 points sur 3 en surveillance, du même côté'],
        expl: 'Un point en zone de surveillance arrive environ 1 jour sur 20 ; deux sur trois jours consécutifs, du même côté, c’est très improbable si l’appareil va bien : c’est la règle R2. On cherche la cause comme pour un point hors action.',
        indice: 'Comptez les points en zone de surveillance (orange) parmi les jours 9, 10 et 11 : sont-ils du même côté ?' } },
    { id: 'correction', titre: 'La correction a-t-elle marché ?',
      texte: <>Retour au troisième mois : après le jour 15, le technicien change la lampe et réétalonne l’appareil (trait vert sur la carte).</>,
      tache: { type: 'qcm', q: 'Comment vérifier que la correction est efficace ?', ordreFixe: true, bonne: 0,
        options: ['Remesurer le MR : il doit revenir près de m, puis suivre la carte', 'Aucune vérification : une lampe neuve donne forcément des résultats justes', 'Recalculer de nouvelles limites avec les 7 points de la dérive', 'Comparer le résultat du lendemain avec celui d’un autre laboratoire'],
        expl: 'Après une correction, on mesure de nouveau le MR : le résultat doit retomber près de m, entre les limites de surveillance, et les jours suivants doivent respecter les règles. Les points de la dérive ne servent jamais à recalculer les limites.',
        indice: 'Quel outil permet de vérifier chaque jour que l’appareil donne le bon résultat ?' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Le cycle du contrôle', retenir: <><SvgRetenirCycle/><ul style={ULS}><li>Chaque série d’analyses est encadrée par un MR placé sur la carte.</li><li>Règle non respectée : cause, correction, nouveau MR.</li></ul></>,
      texte: <>Vous savez construire les limites d’une carte de contrôle (m ± 2 s, m ± 3 s), reconnaître une non-conformité avec les quatre règles de ce site (R1 à R4) et réagir : chercher la cause, corriger, vérifier avec le MR, refaire les analyses douteuses. En exploration, choisissez une anomalie, laissez la carte la détecter, puis corrigez l’appareil.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [graine, setGraine] = useState(11), [scen, setScen] = useState('derive'), [debut, setDebut] = useState(12);
  const [nVus, setNVus] = useState(0), [corr, setCorr] = useState(null), [auto, setAuto] = useState(false), [vit, setVit] = useState(1);
  const [actives, setActives] = useState(['R1', 'R2', 'R3', 'R4']), [nSuite, setNSuite] = useState(7);
  const [cause, setCause] = useState(false), [fa, setFa] = useState(null), [touche, setTouche] = useState(false);
  const NJ = 30;
  const brut = useMemo(() => { const r = M.mulberry32(graine); return Array.from({ length: NJ }, () => M.gauss(r)); }, [graine]);
  const valeurs = useMemo(() => brut.map((g, j) => {
    const f = (corr != null && j >= corr) ? M.SCENARIOS.stable.f : M.SCENARIOS[scen].f;
    const { mu, k } = f(j, debut); return Math.round((M.REF + M.S0 * (mu + k * g)) * 100) / 100;
  }), [brut, scen, debut, corr]);
  const vus = valeurs.slice(0, nVus);
  const opts = { nSuite, actives };
  const alEx = alarmesAvecCorrection(vus, M.REF, M.S0, opts, corr);
  const derniereAl = alEx.length ? alEx[alEx.length - 1] : null;
  const alarmeOuverte = derniereAl && (corr == null || derniereAl.j >= corr);
  const mesurerEx = () => { setTouche(true); setNVus(n => Math.min(NJ, n + 1)); setCause(false); };
  // la lecture automatique s'arrête d'elle-même à la fin du mois et à la première alarme non corrigée (le technicien arrête les analyses) ; elle reprend après la correction
  const enMarche = auto && nVus < NJ && !alarmeOuverte;
  useEffect(() => {
    if (!enMarche) return undefined;
    const id = setTimeout(() => setNVus(n => Math.min(NJ, n + 1)), 650 / vit);
    return () => clearTimeout(id);
  }, [enMarche, nVus, vit]);
  const nouveauMois = () => { setGraine(g => g + 1); setNVus(0); setCorr(null); setAuto(false); setCause(false); };
  const corriger = () => { setCorr(nVus); setCause(false); };
  const reduit = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('lire'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => {
    const r = M.hasard();
    if (t === 'lire') { const d = M.tirageDefi(r); setDefi({ genre: 'lire', d, c: M.corrigeDefi(d), statut: '', jour: '', regle: '', verifie: false }); }
    else {
      const d = M.tirageLimites(r), L = M.limites(d.m, d.s);
      const zc = ['centre', 'surv', 'action'][Math.floor(r() * 3)], sg = r() < 0.5 ? 1 : -1;
      const z = zc === 'centre' ? sg * (0.3 + r() * 1.4) : zc === 'surv' ? sg * (2.25 + r() * 0.5) : sg * (3.25 + r() * 0.8);
      setDefi({ genre: 'limites', d, L, jourV: Math.round((d.m + z * d.s) * 100) / 100, zoneV: zc, rep: '', dec: '', verifie: false });
    }
  };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    if (defi.genre === 'lire') {
      const c = defi.c; let ok = false, msg = '';
      if (!defi.statut) msg = 'Choisissez d’abord « sous contrôle » ou « hors contrôle ».';
      else if (c.sousControle) { ok = defi.statut === 'sous'; msg = ok ? '✓ Juste : aucune des quatre règles n’est remplie sur les 25 jours.' : 'Aucune règle n’est remplie : vérifiez chaque point hors surveillance et chaque suite de 7 points.'; }
      else if (defi.statut === 'sous') msg = 'Une règle est remplie au moins une fois : cherchez un point hors action, 2 points sur 3 en surveillance du même côté, ou une suite de 7 points.';
      else {
        const j = lireNombre(defi.jour);
        if (!Number.isFinite(j)) msg = 'Indiquez le jour de la première alarme (un nombre entier).';
        else if (j > c.jour) msg = 'Trop tard : une règle est déjà remplie avant ce jour. Reprenez la carte depuis le jour 1.';
        else if (j < c.jour) msg = 'Trop tôt : à ce jour, aucune règle n’est encore complètement remplie (une suite doit compter 7 points, R2 demande 2 points sur 3).';
        else if (!defi.regle) msg = 'Le jour est juste. Choisissez maintenant la règle.';
        else { ok = c.regles.includes(defi.regle); msg = ok ? `✓ Juste : alarme au jour ${c.jour} (${c.regles.join(' et ')}).` : 'Le jour est juste, mais pas la règle : regardez la zone du point et les points qui le précèdent.'; }
      }
      setDefi(d => ({ ...d, verifie: true, ok, msg })); noterL(ok);
    } else {
      const x = lireNombre(defi.rep), okN = accepte(x, defi.rep, defi.d.vrai, 0.006), okD = defi.dec === defi.zoneV;
      const q = defi.d.quelle, K = { LSS: 'LSA', LIS: 'LIA', LSA: 'LSS', LIA: 'LIS' }, COTE = { LSS: 'LIS', LIS: 'LSS', LSA: 'LIA', LIA: 'LSA' };
      const pieges = [[defi.L[K[q]], 'Vous avez confondu surveillance (2 × s) et action (3 × s).'], [defi.L[COTE[q]], 'Vous avez calculé l’autre limite : la limite supérieure est au-dessus de m, l’inférieure en dessous.'], [q.startsWith('LS') ? (defi.d.m + defi.d.s) * (q === 'LSS' ? 2 : 3) : NaN, 'Vous avez multiplié (m ± s) par k : seul s se multiplie. Limite = m ± k × s.']];
      const msg = !okN ? diagnostiquer(defi.rep, defi.d.vrai, { pieges, tol: 0.006 }) : !defi.dec ? 'Limite juste. Choisissez maintenant la décision pour le résultat du jour.' : okD ? '✓ Juste : limite et décision.' : `Limite juste, mais la décision non : placez ${nb(defi.jourV, 2)} par rapport à m ± 2 s et m ± 3 s.`;
      const ok = okN && okD;
      setDefi(d => ({ ...d, verifie: true, ok, msg })); noterM(ok);
    }
  };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));

  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['lire', 'Lire une carte'], ['limites', 'Limites et décision']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, C.bleu)}>{l}</button>)}
    </div>
    {defi.genre === 'lire' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : l’appareil est-il resté sous contrôle ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Voici 25 jours de résultats du MR (m = 25,0{NB}mg/L, s = 0,40{NB}mg/L). Avec les règles R1 à R4 (suites de 7 points), dites si une règle est remplie ; si oui, donnez le <strong>jour de la première alarme</strong> et la <strong>règle</strong>.</div>
      <div role="radiogroup" aria-label="État de l’appareil" style={{ display: 'grid', gap: 6 }}>
        {[['sous', 'Sous contrôle pendant les 25 jours'], ['hors', 'Hors contrôle à partir d’un jour']].map(([v, t]) => <label key={v} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', padding: '6px 8px', minHeight: 44, borderRadius: 10, border: `1.5px solid ${defi.statut === v ? C.bleu : KIT.bord}`, background: defi.statut === v ? '#e0f2fe' : '#fff', cursor: 'pointer' }}>
          <input type="radio" name="statut" checked={defi.statut === v} onChange={() => majDefi({ statut: v })}/>{t}</label>)}
      </div>
      {defi.statut === 'hors' && <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
        <label style={{ ...lbl, fontWeight: 700 }}>Jour de la première alarme : <input inputMode="numeric" value={defi.jour} onChange={ev => majDefi({ jour: ev.target.value })} aria-label="Jour de la première alarme" style={{ ...champ, width: 80 }}/></label>
        <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Règle remplie ce jour-là
          <select value={defi.regle} onChange={ev => majDefi({ regle: ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}><option value="">Choisir…</option>{OPT_REGLE.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      </div>}
      <IndiceDefi cache={defi.verifie && defi.ok}>Parcourez la carte jour par jour. Pour chaque point : est-il au-delà de 3 s (R1) ? Est-il le 2e point sur 3 en zone orange du même côté (R2) ? Termine-t-il 7 points de suite du même côté de m (R3) ou 7 points qui montent ou descendent (R4) ? En cas de doute sur la position d’un point, ouvrez « Voir les valeurs » sous la carte.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : calculer une limite et décider</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Nouvel appareil, nouveau MR. La période préparatoire (20 jours) donne <strong>m = {nb(defi.d.m, 2)}{NB}mg/L</strong> et <strong>s = {nb(defi.d.s, 3)}{NB}mg/L</strong>.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{M.NOMS_LIMITES[defi.d.quelle].charAt(0).toUpperCase() + M.NOMS_LIMITES[defi.d.quelle].slice(1)} ({defi.d.quelle}) = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label={`Valeur de la ${M.NOMS_LIMITES[defi.d.quelle]}`} style={{ ...champ, width: 110 }}/> mg/L</label>
      <div style={{ ...lbl, marginTop: 8 }}>Ce soir, le MR donne <strong>{nb(defi.jourV, 2)}{NB}mg/L</strong>. Ce point est…</div>
      <select value={defi.dec} onChange={ev => majDefi({ dec: ev.target.value })} aria-label="Position du résultat du jour" style={{ ...champ, display: 'block', width: '100%' }}><option value="">Choisir…</option><option value="centre">entre les limites de surveillance : rien à signaler</option><option value="surv">en zone de surveillance : rester attentif</option><option value="action">au-delà d’une limite d’action : arrêter et corriger</option></select>
      <IndiceDefi cache={defi.verifie && defi.ok}>Limites de surveillance : m ± 2 × s ; limites d’action : m ± 3 × s. Gardez au moins 3 chiffres significatifs. Pour la décision, calculez les quatre limites et placez le résultat du jour.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && (defi.genre === 'lire' ? !!defi.statut : !!String(defi.rep).trim())} key={`${defi.genre}-${defi.msg}`}>
      {defi.genre === 'lire'
        ? (defi.c.sousControle ? <>Aucun point au-delà de 3 s, jamais 2 points sur 3 en zone orange du même côté, aucune suite de 7 points du même côté ni de 7 points qui montent ou descendent : l’appareil est resté <strong>sous contrôle</strong>. Un point isolé en zone orange n’est qu’un avertissement.</>
          : <>Première alarme au <strong>jour {defi.c.jour}</strong> : {defi.c.regles.map(r => OPT_REGLE.find(o => o[0] === r)[1]).join(' ; ')}. Résultat ce jour-là : {nb(defi.d.v[defi.c.jour - 1], 2)}{NB}mg/L. Cause simulée : {M.SCENARIOS[defi.d.scenario].cause}</>)
        : <>{defi.d.quelle} = m {defi.d.quelle === 'LSS' ? '+ 2' : defi.d.quelle === 'LIS' ? '− 2' : defi.d.quelle === 'LSA' ? '+ 3' : '− 3'} × s = {nb(defi.d.m, 2)} {defi.d.quelle.startsWith('LS') ? '+' : '−'} {defi.d.quelle.endsWith('S') ? 2 : 3} × {nb(defi.d.s, 3)} = <strong>{nb(defi.d.vrai, 2)}{NB}mg/L</strong>. Limites : surveillance {nb(defi.L.LIS, 2)} et {nb(defi.L.LSS, 2)}{NB}mg/L ; action {nb(defi.L.LIA, 2)} et {nb(defi.L.LSA, 2)}{NB}mg/L. Le résultat {nb(defi.jourV, 2)}{NB}mg/L est {NOM_ZONE[defi.zoneV]}.</>}
    </VoirCorrection>
  </div>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Matériau de référence</strong> : homogène et stable pendant toute la durée du suivi (conservation, date limite). Sa valeur (25,0{NB}mg/L) est fictive. Un MR <strong>certifié</strong> est livré avec une valeur et une incertitude : on vérifie aussi que m est compatible avec cette valeur (justesse) ; la carte, elle, surveille la stabilité.</li>
      <li><strong>Loi normale</strong> : quand l’appareil va bien, les résultats du MR sont indépendants d’un jour à l’autre et se répartissent selon une loi normale de moyenne m et d’écart-type s constants. C’est cette hypothèse qui donne 95 % entre m ± 2 s et 99,7 % entre m ± 3 s ; avec une autre répartition, ces pourcentages changent.</li>
      <li><strong>Période préparatoire</strong> : m et s sont estimés sur environ 20 jours sans anomalie ; avec 20 valeurs, s lui-même n’est connu qu’à environ 15 % près. Les points d’une dérive ou d’un décalage ne servent jamais à recalculer les limites.</li>
      <li><strong>Règles de décision de ce site</strong> : R1 un point hors des limites d’action ; R2 deux points sur trois consécutifs en zone de surveillance, du même côté ; R3 sept points de suite du même côté de m ; R4 sept points de suite qui montent ou descendent. Ce sont des règles courantes : chaque laboratoire fixe les siennes dans sa procédure (par exemple 9 points au lieu de 7). Un point exactement sur m n’est d’aucun côté : il interrompt une suite « du même côté » (convention de ce site).</li>
      <li><strong>Fausses alarmes</strong> : plus on utilise de règles, plus on détecte vite une anomalie, mais plus on déclenche d’alarmes sans anomalie. Simulation sur des mois de 30 jours sans anomalie : environ 8 % des mois avec R1 seule, 29 % avec R1 à R4 (suites de 7), 16 % avec des suites de 9.</li>
      <li><strong>Une mesure du MR par jour</strong>, le soir après les échantillons : une alarme rend douteux les résultats obtenus depuis le dernier MR conforme. Les causes proposées (étalon, lampe, cuve, bulle) sont des exemples simplifiés.</li>
      <li><strong>Carte des valeurs individuelles</strong> : chaque point est un seul résultat. Les cartes des moyennes ou des étendues, utilisées quand on mesure plusieurs fois le MR, ne sont pas traitées ici.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec « Appareil sous contrôle », lancez plusieurs mois : une alarme arrive-t-elle parfois ? Comparez avec « 1 000 mois sans anomalie ».</li>
        <li>Une dérive est-elle détectée avant qu’un point ne sorte des limites d’action ? Par quelle règle ?</li>
        <li>« Dispersion qui augmente » : quelles règles réagissent ? Pourquoi R3 et R4 réagissent-elles peu ?</li>
        <li>Passez de 7 à 9 points : que deviennent les fausses alarmes ? Et le délai de détection d’un décalage ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Le MR, de valeur connue, contrôle l’appareil et la méthode.</li>
        <li>Ligne centrale m ; surveillance m ± 2 s ; action m ± 3 s (m et s de la période préparatoire).</li>
        <li>R1 hors action ; R2 deux sur trois en surveillance ; R3 et R4 suites de points : décalage, dérive.</li>
        <li>Alarme : arrêter, chercher la cause, corriger, refaire le MR et les analyses douteuses.</li>
      </ul>)}
    </Section>);

  // ---------- scènes ----------
  const montreTout = { surv: true, action: true, valeurs: true, zones: true };
  const sceneGuide = () => {
    if (idE === 'mr') return <SvgSpectro valeur={25.2}/>;
    if (idE === 'lss') return <div style={{ display: 'grid', gap: 10 }}><SvgPreparatoire v={PREP} m={ST_PREP.m} s={ST_PREP.s} etroit={etroit}/><SvgCarte v={[]} nj={20} m={Mg} s={Sg} etroit={etroit} montre={{ surv: false, action: false, valeurs: true }}/></div>;
    if (idE === 'lia') return <SvgCarte v={[]} nj={20} m={Mg} s={Sg} etroit={etroit} montre={{ surv: true, action: false, valeurs: true }}/>;
    if (idE === 'cloche') return <SvgCarte v={[]} nj={20} m={Mg} s={Sg} etroit={etroit} montre={{ ...montreTout, cloche: true }}/>;
    if (idE === 'jours') return <div style={{ display: 'grid', gap: 8 }}>
      {!etroit && <SvgSpectro valeur={joursG ? MOIS_A[joursG - 1] : null} flash={joursG} onMesure={okJours ? null : mesurerG} pulse={!joursG && !reduit} compact/>}
      {!okJours && <div style={{ textAlign: 'center' }}><button onClick={mesurerG} style={styleBouton(true, C.bleu)}>Mesurer le MR du jour {joursG + 1}</button></div>}
      <SvgCarte v={MOIS_A.slice(0, joursG)} nj={20} m={Mg} s={Sg} etroit={etroit} montre={montreTout} nouveau={joursG - 1} titre="Premier mois"/></div>;
    if (idE === 'surv') return <SvgCarte v={MOIS_A.slice(0, 12)} nj={20} m={Mg} s={Sg} etroit={etroit} montre={montreTout} titre="Premier mois"/>;
    if (idE === 'action') return <SvgCarte v={MOIS_A} nj={20} m={Mg} s={Sg} etroit={etroit} montre={montreTout} alarmes={M.alarmes(MOIS_A, Mg, Sg)} titre="Premier mois"/>;
    if (idE === 'decalage') return <SvgCarte v={MOIS_B} nj={20} m={Mg} s={Sg} etroit={etroit} montre={montreTout} titre="Deuxième mois"/>;
    if (idE === 'derive') return <SvgCarte v={MOIS_C} nj={20} m={Mg} s={Sg} etroit={etroit} montre={montreTout} titre="Troisième mois"/>;
    if (idE === 'deuxtrois') return <SvgCarte v={MOIS_D} nj={20} m={Mg} s={Sg} etroit={etroit} montre={montreTout} titre="Quatrième mois"/>;
    if (idE === 'correction') return <SvgCarte v={[...MOIS_C, ...SUITE_C]} nj={20} m={Mg} s={Sg} etroit={etroit} montre={montreTout} alarmes={M.alarmes(MOIS_C, Mg, Sg)} corrige={15} titre="Troisième mois"/>;
    return <SvgCarte v={[...MOIS_A, ...SUITE_A]} nj={20} m={Mg} s={Sg} etroit={etroit} montre={montreTout} alarmes={M.alarmes(MOIS_A, Mg, Sg)} corrige={15} titre="Premier mois : alarme, correction, retour sous contrôle"/>;
  };

  const lesRegles = OPT_REGLE.map(([k, t]) => [k, k === 'R3' || k === 'R4' ? t.replace('7', String(nSuite)) : t]);
  const exploration = (
    <div className="cct-ex">
      <div className="cct-a" style={{ display: 'grid', gap: 8 }}>
        {!touche && nVus === 0 && <div style={{ fontSize: 14, fontWeight: 700, color: C.orangeF, textAlign: 'center' }}>Cliquez sur le spectrophotomètre pour mesurer le MR du jour 1, ou lancez le mois.</div>}
        <div style={{ display: 'grid', gridTemplateColumns: etroit ? '1fr' : 'minmax(0, 0.9fr) minmax(0, 1.1fr)', gap: 8, alignItems: 'center' }}>
          <SvgSpectro valeur={nVus ? vus[nVus - 1] : null} flash={nVus} onMesure={nVus < NJ ? mesurerEx : null} pulse={!touche && !reduit} compact/>
          <div role="status" aria-live="polite" style={{ ...styleBoite, padding: '10px 12px', fontSize: 14, lineHeight: 1.5, color: KIT.txt }}>
            {nVus ? <><strong>Jour {nVus}</strong> : {nb(vus[nVus - 1], 2)}{NB}mg/L, {NOM_ZONE[M.zone(vus[nVus - 1], M.REF, M.S0)]}.</> : <>Aucun jour mesuré.</>}
            {alarmeOuverte ? <div style={{ marginTop: 6, padding: '6px 8px', borderRadius: 8, background: '#fef2f2', border: `1.5px solid ${C.rouge}`, color: '#991b1b', fontWeight: 700 }}>⚠ Alarme au jour {derniereAl.j + 1} : {lesRegles.find(o => o[0] === derniereAl.regle)[1]}. Arrêtez les analyses, cherchez la cause, corrigez.</div>
              : corr != null && nVus > corr ? <div style={{ marginTop: 6, color: '#166534', fontWeight: 700 }}>Correction faite au jour {corr + 1} : suivez les jours suivants.</div> : null}
          </div>
        </div>
        <SvgCarte v={vus} nj={NJ} m={M.REF} s={M.S0} etroit={etroit} montre={montreTout} alarmes={alEx} nSuite={nSuite} corrige={corr} nouveau={reduit ? -1 : nVus - 1} titre={`Carte de contrôle : ${M.SCENARIOS[scen].court.toLowerCase()}`}/>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {enMarche ? <button onClick={() => setAuto(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button onClick={() => { setTouche(true); if (nVus >= NJ) nouveauMois(); setAuto(true); }} disabled={!!alarmeOuverte && nVus < NJ} style={styleBouton(true, C.bleu)}>{nVus >= NJ ? '↻ Nouveau mois' : nVus ? '▶ Continuer' : '▶ Lancer le mois'}</button>}
          <button onClick={mesurerEx} disabled={nVus >= NJ} style={styleBouton(false)}>+ 1 jour</button>
          <button onClick={nouveauMois} style={styleBouton(false)}><Pic n="refresh"/>Nouveau mois</button>
        </div>
        <div role="group" aria-label="Vitesse" style={{ display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, alignSelf: 'center' }}>Vitesse :</span>
          {[[0.5, 'lente'], [1, 'normale'], [3, 'rapide']].map(([v, t]) => <button key={v} onClick={() => setVit(v)} aria-pressed={vit === v} style={{ ...stylePetitBouton(vit === v, '#334155'), minHeight: 38 }}>{t}</button>)}
        </div>
      </div>
      <div className="cct-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Ce qui arrive à l’appareil ce mois-ci
            <select value={scen} onChange={ev => { setScen(ev.target.value); setCorr(null); setCause(false); }} style={{ ...champ, display: 'block', width: '100%' }}>
              {M.CLES_SCENARIOS.map(k => <option key={k} value={k}>{M.SCENARIOS[k].nom}</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Début de l’anomalie
            <select value={debut} onChange={ev => { setDebut(Number(ev.target.value)); setCorr(null); }} disabled={scen === 'stable'} style={{ ...champ, display: 'block', width: '100%' }}>
              {[6, 9, 12, 15, 18].map(j => <option key={j} value={j}>jour {j + 1}</option>)}</select></label>
          <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>En vrai, on ne sait pas ce qui arrive : c’est la carte qui doit le révéler.</div>
        </div>
        {alarmeOuverte && <div style={{ ...styleBoite, borderColor: C.rouge }}>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: '#991b1b', marginBottom: 6 }}>Non-conformité : que s’est-il passé ?</div>
          {cause ? <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{scen !== 'stable' && derniereAl.j < debut ? 'L’anomalie simulée n’a pas encore commencé : c’est une fausse alarme, due au hasard de la mesure. Elle arrive d’autant plus souvent qu’on utilise de règles.' : scen === 'stable' ? 'Aucune anomalie simulée : c’est une fausse alarme, due au hasard de la mesure. Elle arrive d’autant plus souvent qu’on utilise de règles.' : M.SCENARIOS[scen].cause}</div>
            : <button onClick={() => setCause(true)} style={styleBouton(false, '#b45309')}>Révéler la cause simulée</button>}
          <div style={{ marginTop: 8 }}><button onClick={corriger} style={styleBouton(true, '#15803d')}>Corriger l’appareil et reprendre</button></div>
        </div>}
        <div style={styleBoite}>
          <Section titre={`Règles de décision : ${actives.length} sur 4, suites de ${nSuite}`} ouvert={ouv.precis} onBascule={() => setOuv(o => ({ ...o, precis: !o.precis }))}>
            <div style={{ display: 'grid', gap: 4 }}>
              {lesRegles.map(([k, t]) => <label key={k} style={{ ...lbl, fontSize: 14, display: 'flex', gap: 8, alignItems: 'center', minHeight: 40 }}>
                <input type="checkbox" checked={actives.includes(k)} onChange={() => setActives(a => a.includes(k) ? a.filter(x => x !== k) : [...a, k].sort())}/>{t}</label>)}
            </div>
            <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>Longueur des suites (R3, R4)
              <select value={nSuite} onChange={ev => setNSuite(Number(ev.target.value))} style={{ ...champ, display: 'block', width: '100%' }}><option value={7}>7 points</option><option value={9}>9 points</option></select></label>
            <div style={{ marginTop: 8 }}><button onClick={() => setFa({ p: M.fausseAlarme(1000, 30, opts, M.hasard()), n: nSuite, r: actives.join(', ') })} style={styleBouton(true, '#334155')}><Pic n="refresh"/>1 000 mois sans anomalie</button></div>
            {fa && <div style={{ fontSize: 14, color: KIT.txt, marginTop: 6, lineHeight: 1.5 }}>Avec {fa.r || 'aucune règle'} (suites de {fa.n}) : <strong>{nb(fa.p * 100, 0)}{NB}%</strong> des mois de 30 jours ont au moins une <strong>fausse alarme</strong>.</div>}
          </Section>
        </div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .cct-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .cct-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .cct-ex { display: grid; gap: 10px; max-width: 1040px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .cct-ex { grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); } .cct-ex > .cct-a { grid-column: 1; grid-row: 1; } .cct-ex > .cct-c { grid-column: 2; grid-row: 1; } }
        .cc-flash { opacity: 0; animation: cc-flash 0.6s ease-out; }
        @keyframes cc-flash { from { opacity: 0.55; } to { opacity: 0; } }
        .cc-pop { animation: cc-pop 0.45s ease-out; }
        @keyframes cc-pop { from { transform: scale(2.2); opacity: 0.2; } to { transform: scale(1); opacity: 1; } }
        .cc-pulse { transform-box: fill-box; transform-origin: center; animation: cc-pulse 1.3s ease-in-out infinite; }
        @keyframes cc-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.18); } }
        @media (prefers-reduced-motion: reduce) { .cc-flash, .cc-pop, .cc-pulse { animation: none !important; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Carte de contrôle : suivre un appareil avec un matériau de référence</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Chaque jour, on mesure une solution de valeur connue et on place le résultat sur une carte : la carte dit quand l’appareil n’est plus fiable.</div>
      {!enExplore && <div className={`cct-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, C.bleu)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'lire' ? suiviL : suiviM}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && (defi.genre === 'lire'
            ? <div><SvgCarte v={defi.d.v} nj={25} m={M.REF} s={M.S0} etroit={etroit} montre={montreTout} titre="25 jours de résultats du MR" label={`Carte de contrôle de 25 jours. Valeurs : ${defi.d.v.map((x, j) => `jour ${j + 1} ${nb(x, 2)}`).join(', ')} mg/L.`}/>
              <details style={{ marginTop: 6, fontSize: 13.5, color: KIT.txt }}><summary style={{ cursor: 'pointer', fontWeight: 700, minHeight: 32 }}>Voir les valeurs (mg/L)</summary>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: 2, marginTop: 4 }}>{defi.d.v.map((x, j) => <span key={j}>j{j + 1} : {nb(x, 2)}</span>)}</div></details></div>
            : <SvgPreparatoire v={defi.d.v} m={defi.d.m} s={defi.d.s} etroit={etroit}/>)}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
