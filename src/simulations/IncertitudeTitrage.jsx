import { useState, useRef, useMemo } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, ORANGE_GUIDE, Frac, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./itaModele";
import { MontageTitrage, BarresBudget, HistoMC, HistoClasse, Idx } from "./ItaScenes";
import { CarteSources, CarteTypeB, CartePoids, CarteComposer, CarteJusteFidele, CarteValider } from "./ItaCartes";

// ====================================================
// SIM 460 — « Incertitude d’un titrage : sources d’erreurs, poids et amélioration du protocole » (Terminale STL, SPCL et PCM : même partie
//  « Mesure et incertitudes » dans les deux programmes ; chapitre tstl-mesure). Capacités exigibles visées (jamais affichées) :
//  « Procéder à une évaluation de type B d’une incertitude-type pour une source d’erreur en exploitant une relation fournie et/ou les notices constructeurs. » ;
//  « Identifier qualitativement les principales sources d’erreurs lors d’une mesure. » ; « Comparer le poids des différentes sources d’erreurs à l’aide
//  d’une méthode fournie. » ; « Identifier le matériel adapté à la précision attendue. » ; « Proposer des améliorations dans un protocole afin de diminuer
//  l’incertitude sur la mesure. » ; « Évaluer, à l’aide d’une relation fournie ou d’un logiciel, l’incertitude-type d’une mesure obtenue lors de la
//  réalisation d’un protocole dans lequel interviennent plusieurs sources d’erreurs. » ; « Exprimer un résultat de mesure avec le nombre de chiffres
//  significatifs adaptés et l’incertitude-type associée. » ; « Valider un résultat en évaluant la différence entre le résultat d’une mesure et la valeur
//  de référence en fonction de l’incertitude-type. » ; « Exploiter la dispersion de séries de mesures indépendantes pour comparer plusieurs protocoles de
//  mesure d’une grandeur physique en termes de justesse et de fidélité. » ; capacités numériques (histogrammes, incertitude-type finale par un logiciel).
//  Ne duplique pas : 78 (type A, écriture, erreur systématique), 185 (TG, composition sur une masse volumique), 401 (BTS, dosage par étalonnage), 371/411 (1STL).
//  Parcours 1 « Le budget d’incertitude » ; parcours 2 « Comparer des protocoles ». Modèle : itaModele.js (+ test).
//  Notations (ordre d’apparition) : c_A (mol/L) concentration cherchée ; c_B (mol/L) concentration de la solution titrante ; V_A (mL) prise d’essai ;
//  V_E (mL) volume à l’équivalence ; a demi-étendue ; u incertitude-type (unité de la grandeur) ; u_r = u / valeur (sans unité, en %) ; x̄ moyenne ; s écart-type.
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 460, CLES = ['ita-guide-p1', 'ita-guide-p2'];
declarerDefis(SIM_ID, [['amelio', 'Quelle amélioration en premier ?'], ['jf', 'Juste ? Fidèle ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pc = (v, d = 2) => `${nb(100 * v, d)}${NB}%`;

// valeurs du parcours 1
const VE1 = 8.12, VE2 = 16.24, VE_CTRL = 16.05;
const B1 = M.budget(M.CONFIG_INITIALE, VE1), B2 = M.budget(M.CONFIG_PIPETTE, VE1), B3 = M.budget(M.CONFIG_AMELIOREE, VE2), B4 = M.budget(M.CONFIG_AMELIOREE, VE_CTRL);
const CA1 = M.CB * VE1 / 10, CA3 = M.CB * VE2 / 20, C_CTRL = M.CB * VE_CTRL / 20;
const U1 = B1.urCA * CA1, U3 = B3.urCA * CA3, U4 = B4.urCA * C_CTRL;
const U_TOL = M.uRect(0.06), U_VA = M.uRect(0.2);
const V4 = M.verdict(C_CTRL, M.C_REF, U4);
const MC3 = M.monteCarlo(M.CONFIG_AMELIOREE, VE2, 10000, 21), SMC3 = M.stats(MC3);
// valeurs du parcours 2 (graine fixe : séries reproductibles)
const G = 10, SER = { A: M.classe('A', 24, G), B: M.classe('B', 24, G), C: M.classe('C', 24, G) };
const ST = { A: M.stats(SER.A), B: M.stats(SER.B), C: M.stats(SER.C) };
const X13 = SER.C[12], U13 = M.budget(M.CONFIG_AMELIOREE, M.vEq(X13, 20)).urCA * X13, V13 = M.verdict(X13, M.C_REF, U13);
const NOMS = { A: 'Protocole 1 : éprouvette', B: 'Protocole 2 : pipette jaugée', C: 'Protocole 3 : soude mal conservée' };
const COUL = { A: '#ea580c', B: '#0369a1', C: '#7c3aed' };

export function SimulationIncertitudeTitrage() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviJ, noterJ] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('ita-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const [vus, setVus] = useState({ A: false, B: false, C: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ---------- parcours 1 : le budget d'incertitude ----------
  const ETAPES1 = [
    { id: 'sources', titre: 'Les sources d’erreurs d’un titrage',
      texte: <>On contrôle une solution S d’acide chlorhydrique par un <strong>titrage direct</strong> : on prélève un volume V<sub>A</sub> = 10{NB}mL de S, on ajoute un peu d’eau distillée et quelques gouttes d’indicateur coloré, puis on verse à la burette une solution de soude de concentration c<sub>B</sub> = 0,1000{NB}mol/L jusqu’au virage, lu pour un volume V<sub>E</sub>. Relation à l’équivalence : c<sub>A</sub> = <Frac haut={<>c<sub>B</sub> × V<sub>E</sub></>} bas={<>V<sub>A</sub></>}/>. Toute grandeur de cette relation est entachée d’erreur.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces causes n’est PAS une source d’erreur sur c_A ?', ordreFixe: true, bonne: 2,
        options: ['La tolérance de l’instrument qui prélève V_A', 'Le repérage du virage, à une goutte près', 'Le volume d’eau ajouté dans le bécher', 'Le certificat de la solution titrante'],
        expl: 'L’eau ajoutée ne change pas la quantité d’acide présente dans le bécher : l’équivalence arrive pour le même volume. Les trois autres causes modifient V_A, V_E ou c_B, donc c_A. Les principales sources sont : la solution titrante (c_B), la prise d’essai (V_A), la burette (V_E : tolérance et lectures) et le repérage de l’équivalence.',
        indice: 'À l’équivalence, on a versé autant de soude que d’acide présent. Qu’est-ce qui change la quantité d’acide ?' } },
    { id: 'notice', titre: 'Une tolérance : incertitude de type B',
      retenirTitre: 'Les sources d’erreurs d’un titrage', retenir: <><CarteSources/><ul style={ULS}><li>Titrant (certificat), prise d’essai, burette, repérage de l’équivalence.</li><li>Ce qui ne change pas les quantités (eau ajoutée) n’en est pas une.</li></ul></>,
      texte: <>La burette de 25{NB}mL est de <strong>classe B</strong> : le fabricant garantit le volume délivré à <strong>± 0,06{NB}mL</strong> près (demi-étendue a = 0,06{NB}mL). Sans autre information, on suppose que toutes les erreurs de l’intervalle sont également possibles (loi rectangulaire) : l’incertitude-type vaut alors u = <Frac haut="a" bas="√3"/>.</>,
      tache: { type: 'num', q: 'Incertitude-type u due à la tolérance de la burette', unite: 'mL', vrai: U_TOL, tol: 0.03, affiche: v => nb(v, 3), cs: 2,
        calcul: () => ['Hypothèse : loi rectangulaire (toutes les valeurs de ± a également possibles).', 'u = frac(a|√3) = frac(0,06|1,732)', `u ≈ ${nb(U_TOL, 4)} mL, soit 0,035 mL.`],
        pieges: [[0.06, 'C’est la demi-étendue a : divisez-la par √3.'], [0.02, 'Il faut diviser par √3 ≈ 1,73, pas par 3.'], [0.03, 'Vous avez divisé par 2 : la relation est u = frac(a|√3).']],
        expl: `u = frac(0,06|√3) ≈ ${nb(U_TOL, 3)} mL.`, indice: 'u = frac(a|√3), avec a = 0,06 mL.' } },
    { id: 'burette', titre: 'Trois sources sur le volume V_E',
      retenirTitre: 'Type B : une tolérance ± a', retenir: <><CarteTypeB/><ul style={ULS}><li>Tolérance, notice, certificat : demi-étendue a, puis u = <Frac haut="a" bas="√3"/>.</li><li>Lecture d’une graduation : a = une demi-graduation.</li></ul></>,
      texte: <>Le volume lu à l’équivalence est V<sub>E</sub> = {nb(VE1, 2)}{NB}mL. Il cumule trois sources, évaluées en type B dans le tableau : la <strong>tolérance</strong> (0,035{NB}mL), les <strong>lectures</strong> (une demi-graduation, 0,025{NB}mL, à chaque lecture) et le <strong>repérage du virage</strong> (à une goutte près : 0,05{NB}mL). L’outil les compose : u(V<sub>E</sub>) = {nb(B1.uVE, 3)}{NB}mL.</>,
      tache: { type: 'qcm', q: 'Pourquoi compte-t-on DEUX erreurs de lecture pour V_E ?', ordreFixe: true, bonne: 1,
        options: ['Parce qu’on refait toujours le titrage deux fois', 'V_E est la différence entre deux lectures : zéro et virage', 'Parce que la burette porte deux graduations pour chaque millilitre', 'Pour tenir compte de la tolérance une seconde fois'],
        expl: 'On lit le niveau au départ (ajusté au zéro) puis au virage : V_E est la différence des deux lectures, chacune entachée d’une erreur d’une demi-graduation au plus.',
        indice: 'Combien de fois regarde-t-on le ménisque de la burette pendant un titrage ?' } },
    { id: 'relatif', titre: 'Comparer des sources : l’incertitude relative',
      texte: <>On ne peut pas comparer directement 0,05{NB}mL et 0,0002{NB}mol/L : on compare les <strong>incertitudes-types relatives</strong> u<sub>r</sub> = <Frac haut="u" bas="valeur"/>, sans unité (en %). La prise d’essai est faite à l’<strong>éprouvette graduée de 10{NB}mL</strong>, de tolérance ± 0,2{NB}mL : u(V<sub>A</sub>) = {nb(U_VA, 3)}{NB}mL pour V<sub>A</sub> = 10,0{NB}mL.</>,
      tache: { type: 'num', q: 'Incertitude-type relative u_r(V_A), en %', unite: '%', vrai: 100 * B1.urVA, tol: 0.03, affiche: v => nb(v, 2), cs: 2,
        calcul: () => ['u_r(V_A) = frac(u(V_A)|V_A) : les deux volumes en mL, le rapport est sans unité.', `u_r(V_A) = frac(${nb(U_VA, 3)}|10,0) = ${nb(B1.urVA, 4)}`, `soit ${nb(100 * B1.urVA, 2)} %.`],
        pieges: [[B1.urVA, 'C’est la valeur sans unité : exprimez-la en % (× 100).'], [100 * 0.2 / 10, 'Vous avez pris a au lieu de u : u = frac(a|√3) = 0,115 mL.'], [0.115 * 10, 'Il faut diviser u par V_A, pas multiplier.']],
        expl: `u_r(V_A) = frac(0,115|10,0) ≈ ${pc(B1.urVA)}.`, indice: 'u_r = frac(u|V_A), puis × 100 pour l’avoir en %.' } },
    { id: 'poids', titre: 'Le poids de chaque source',
      texte: <>Méthode fournie pour comparer le poids des sources : poids d’une source = <Frac haut={<>u<sub>r</sub>² de la source</>} bas={<>somme des u<sub>r</sub>² de toutes les sources</>}/>. L’outil calcule les u<sub>r</sub> de toutes les sources et trace leurs poids.</>,
      tache: { type: 'qcm', q: 'Quelle source fixe presque à elle seule l’incertitude sur c_A ?', ordreFixe: true, bonne: 3,
        options: ['La concentration c_B de la solution titrante', 'Les deux lectures de la burette', 'Le repérage du virage, à la goutte près', 'La prise d’essai à l’éprouvette graduée'],
        expl: `La prise d’essai à l’éprouvette pèse ${Math.round(100 * B1.sources[1].poids)} % : son u_r (1,15 %) est près de trois fois celui de la plus grande des autres sources, et les carrés amplifient cet écart.`,
        indice: 'Lisez la plus longue barre.' } },
    { id: 'relation', titre: 'Composer les sources : la relation fournie',
      retenirTitre: 'Le poids de chaque source', retenir: <><CartePoids/><ul style={ULS}><li>Poids d’une source : <Frac haut={<>son u<sub>r</sub>²</>} bas={<>somme des u<sub>r</sub>²</>}/>.</li><li>On améliore d’abord la source dominante.</li></ul></>,
      texte: <>Relation fournie, pour des sources indépendantes : u<sub>r</sub>(c<sub>A</sub>) = √( u<sub>r</sub>(c<sub>B</sub>)² + u<sub>r</sub>(V<sub>A</sub>)² + u<sub>r</sub>(V<sub>E</sub>)² ). L’outil donne <strong>u<sub>r</sub>(c<sub>A</sub>) = {pc(B1.urCA)}</strong>. Le résultat du titrage est c<sub>A</sub> = {nb(CA1, 4)}{NB}mol/L.</>,
      tache: { type: 'num', q: 'Incertitude-type u(c_A), en mol/L', unite: 'mol/L', vrai: U1, tol: 0.04, affiche: v => nb(v, 5), cs: 2,
        calcul: () => ['u(c_A) = u_r(c_A) × c_A : u_r sans unité, u dans l’unité de c_A.', `u_r(c_A) = ${pc(B1.urCA)} = ${nb(B1.urCA, 4)}`, `u(c_A) = ${nb(B1.urCA, 4)} × ${nb(CA1, 4)} ≈ ${nb(U1, 5)} mol/L.`],
        pieges: [[100 * U1, 'Vous avez multiplié par 1,33 au lieu de 0,0133 : u_r = 1,33 % = 0,0133.'], [B1.urCA, 'C’est u_r, sans unité : multipliez-la par c_A.']],
        expl: `u(c_A) = 0,0133 × ${nb(CA1, 4)} ≈ ${nb(U1, 5)} mol/L, soit 0,0011 mol/L.`, indice: 'u(c_A) = u_r(c_A) × c_A, avec u_r = 1,33 % = 0,0133.' } },
    { id: 'materiel', titre: 'Choisir le matériel adapté',
      texte: <>Cahier des charges du laboratoire : <strong>u<sub>r</sub>(c<sub>A</sub>) ≤ 1{NB}%</strong>. Avec l’éprouvette, u<sub>r</sub>(c<sub>A</sub>) = {pc(B1.urCA)} : c’est trop. Sans l’éprouvette, les autres sources donnent ensemble environ 0,65{NB}%.</>,
      tache: { type: 'qcm', q: 'Quel changement de matériel permet de respecter le cahier des charges ?', ordreFixe: true, bonne: 1,
        options: ['Une éprouvette graduée de 25 mL', 'Une pipette jaugée de 10 mL (classe A)', 'Une burette de classe A, en gardant l’éprouvette', 'Un bécher gradué de 50 mL'],
        expl: 'La pipette jaugée de classe A a une incertitude relative dix fois plus petite que l’éprouvette (0,12 % au lieu de 1,15 %) : u_r(c_A) tombe à 0,66 %. Une burette plus précise ne sert à rien tant que l’éprouvette domine (on resterait vers 1,3 %). Une éprouvette plus grande ou un bécher gradué sont encore moins précis.',
        indice: 'Il faut agir sur la source dominante, la prise d’essai, avec un instrument jaugé.' } },
    { id: 'apres', titre: 'Après le changement : quelle amélioration ?',
      texte: <>Avec la pipette jaugée de 10{NB}mL : u<sub>r</sub>(c<sub>A</sub>) = {pc(B2.urCA)}. Le cahier des charges est respecté. La source dominante est maintenant la <strong>burette</strong> (tolérance, lectures, repérage), dont les erreurs ne dépendent presque pas du volume versé. La burette contient 25{NB}mL ; V<sub>E</sub> = {nb(VE1, 2)}{NB}mL.</>,
      tache: { type: 'qcm', q: 'Quelle amélioration du protocole réduit le plus l’incertitude restante ?', ordreFixe: true, bonne: 0,
        options: ['Prendre 20 mL de S (pipette jaugée de 20 mL)', 'Acheter une solution titrante au certificat plus fin', 'Ajouter davantage d’eau distillée dans le bécher', 'Recommencer le calcul avec plus de décimales'],
        expl: `Avec 20 mL de S, V_E double (16,24 mL) : les erreurs de la burette, presque les mêmes en millilitres, pèsent deux fois moins en relatif. u_r(c_A) passe de ${pc(B2.urCA)} à ${pc(B3.urCA)}. Le certificat ne pèse que 12 % ; l’eau ne change rien ; les décimales du calcul n’améliorent pas la mesure.`,
        indice: 'Une erreur de 0,05 mL pèse moins sur 16 mL que sur 8 mL.' } },
    { id: 'logiciel', titre: 'Vérifier avec un logiciel',
      texte: <>Protocole amélioré (pipette jaugée de 20{NB}mL, V<sub>E</sub> = {nb(VE2, 2)}{NB}mL) : la relation donne u<sub>r</sub>(c<sub>A</sub>) = {pc(B3.urCA)}. Un <strong>logiciel</strong> fait autrement : il tire au hasard chaque erreur dans son intervalle et recalcule c<sub>A</sub> 10 000 fois. L’écart-type des 10 000 résultats est l’incertitude-type. Ici : écart-type relatif = {pc(SMC3.s / CA3)}.</>,
      tache: { type: 'qcm', q: 'Que conclure de la comparaison entre la relation et le logiciel ?', ordreFixe: true, bonne: 2,
        options: ['Le logiciel est faux : il tire les erreurs au hasard', 'La relation est fausse : elle ne fait aucun tirage', 'Les deux méthodes donnent la même incertitude-type', 'Il faut additionner les deux incertitudes obtenues'],
        expl: 'Relation et logiciel sont deux façons d’évaluer la même incertitude-type, avec les mêmes sources. Le logiciel n’a pas besoin de la relation ; il donne en plus la forme de la répartition des résultats.',
        indice: `Comparez ${pc(B3.urCA)} et ${pc(SMC3.s / CA3)}.` } },
    { id: 'ecrire', titre: 'Écrire le résultat',
      retenirTitre: 'Composer les incertitudes', retenir: <><CarteComposer/><ul style={ULS}><li>Relation fournie ou logiciel : la même incertitude-type.</li><li>u<sub>r</sub> sans unité ; u = u<sub>r</sub> × valeur, dans l’unité de la grandeur.</li></ul></>,
      texte: <>Pour S : c<sub>A</sub> = {nb(CA3, 6)}{NB}mol/L et u(c<sub>A</sub>) = {nb(U3, 6)}{NB}mol/L. Règle du chapitre : si u commence par 1, 2, 3 ou 4, on garde 2 chiffres significatifs, sinon 1 ; le résultat s’arrondit à la même décimale que u.</>,
      tache: { type: 'qcm', q: 'Quelle écriture est correcte ?', ordreFixe: true, bonne: 3,
        options: ['c_A = 0,0812 mol/L ; u = 0,00032 mol/L', 'c_A = 0,081200 mol/L ; u = 0,000318 mol/L', 'c_A = 0,08 mol/L ; u = 0,0003 mol/L', 'c_A = 0,08120 mol/L ; u = 0,00032 mol/L'],
        expl: 'u = 0,000318 commence par 3 : 2 chiffres significatifs, 0,00032 (5 décimales). c_A s’écrit avec 5 décimales : 0,08120 (le zéro final compte).',
        indice: 'Arrondissez u d’abord, puis donnez à c_A le même nombre de décimales.' } },
    { id: 'valider', titre: 'Valider le protocole sur une référence',
      texte: <>Pour valider le protocole amélioré, on titre une <strong>solution de contrôle</strong> de concentration certifiée c<sub>réf</sub> = 0,0800{NB}mol/L (incertitude négligeable). Résultat : V<sub>E</sub> = {nb(VE_CTRL, 2)}{NB}mL, soit c = {nb(C_CTRL, 5)}{NB}mol/L, avec u = 0,00032{NB}mol/L. On compare l’écart |c − c<sub>réf</sub>| à u.</>,
      tache: { type: 'num', q: 'Rapport écart / u', unite: '', vrai: V4.rapport, tol: 0.1, affiche: v => nb(v, 1), cs: 2,
        calcul: () => ['Écart = |0,08025 − 0,0800| = 0,00025 mol/L.', `Rapport = frac(0,00025|0,00032) ≈ ${nb(V4.rapport, 1)} (sans unité).`],
        pieges: [[0.00025, 'C’est l’écart : divisez-le par u.']],
        expl: `Rapport = frac(0,00025|0,00032) ≈ ${nb(V4.rapport, 1)}.`, indice: 'Rapport = frac(|c − c_réf||u).' } },
    { id: 'verdict', titre: 'Le protocole est-il validé ?',
      texte: <>Critère retenu (comme en première) : le résultat est validé si l’écart à la référence est inférieur à <strong>2 u</strong>, c’est-à-dire si le rapport écart / u est inférieur à 2. Ici, le rapport vaut {nb(V4.rapport, 1)}.</>,
      tache: { type: 'qcm', q: 'Le protocole amélioré est-il validé ?', ordreFixe: true, bonne: 0,
        options: ['Oui : l’écart vaut moins de 1 u, sous les 2 u', 'Non : un bon protocole devrait trouver 0,0800 pile', 'Non : l’écart vaut 0,00025 mol/L, ce n’est pas nul', 'On ne peut rien dire avec un seul titrage'],
        expl: 'L’écart (0,8 u) est inférieur à 2 u : le résultat est compatible avec la référence, le protocole est validé. Aucune mesure ne tombe exactement sur la référence : on juge l’écart par rapport à l’incertitude.',
        indice: 'Comparez le rapport à 2.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez identifier les sources d’erreurs d’un titrage, évaluer chacune en type B, comparer leurs poids, choisir le matériel et améliorer le protocole, composer les incertitudes par une relation ou par un logiciel, écrire le résultat et valider le protocole sur une référence. Parcours suivant : « 2. Comparer des protocoles » (une classe entière, des histogrammes, justesse et fidélité).</> },
  ];

  // ---------- parcours 2 : comparer des protocoles ----------
  const ETAPES2 = [
    { id: 'classe1', titre: 'Toute une classe titre la même solution',
      texte: <>Les 24 binômes d’une classe titrent la <strong>solution de contrôle</strong> (c<sub>réf</sub> = 0,0800{NB}mol/L) avec le <strong>protocole 1</strong> du parcours 1 : 10{NB}mL prélevés à l’éprouvette, burette de classe B. Chaque binôme a sa propre verrerie ; tous utilisent la même solution de soude. Les résultats sont indépendants les uns des autres.</>,
      tache: { type: 'action', ok: vus.A, label: 'Voir les 24 résultats du protocole 1', faire: () => setVus(v => ({ ...v, A: true })) } },
    { id: 'lire', titre: 'Lire l’histogramme',
      texte: <>Chaque barre compte les binômes dont le résultat tombe dans un intervalle de 0,0002{NB}mol/L. La ligne verte est la valeur de référence.</>,
      tache: { type: 'qcm', q: 'Que montre l’histogramme du protocole 1 ?', ordreFixe: true, bonne: 2,
        options: ['Des résultats serrés, mais loin de la référence', 'Des résultats tous égaux à la référence', 'Des résultats très étalés, autour de la référence', 'Des résultats étalés : c’est la référence qui est fausse'],
        expl: 'Les résultats vont d’environ 0,0776 à 0,0821 mol/L : ils sont très dispersés, mais répartis de part et d’autre de 0,0800.',
        indice: 'Regardez la largeur de l’histogramme, puis sa position par rapport à la ligne verte.' } },
    { id: 's', titre: 'Moyenne, écart-type et budget',
      texte: <>L’outil calcule la moyenne x̄ = {nb(ST.A.m, 5)}{NB}mol/L et l’écart-type s = {nb(ST.A.s, 5)}{NB}mol/L des 24 résultats. Le budget du parcours 1 prévoyait, pour un titrage avec ce protocole, u ≈ 0,0011{NB}mol/L (le certificat de la soude, commun à tous, n’y pèse que 3{NB}%).</>,
      tache: { type: 'qcm', q: 'Que conclure en comparant s et u ?', ordreFixe: true, bonne: 3,
        options: ['s devrait être nul si les binômes travaillent bien', 's est bien plus grand que u : le budget est faux', 's ne peut pas se comparer à une incertitude-type', 's ≈ u : le budget prévoyait bien la dispersion'],
        expl: 'L’écart-type des résultats (0,00104 mol/L) est très proche de l’incertitude-type prévue (0,0011 mol/L) : le budget du parcours 1 décrit bien la dispersion d’un titrage avec ce protocole.',
        indice: 'Comparez 0,00104 et 0,0011.' } },
    { id: 'classe2', titre: 'Le protocole 2',
      texte: <>Une autre classe titre la même solution de contrôle avec le <strong>protocole 2</strong>, le protocole amélioré du parcours 1 : 20{NB}mL prélevés à la pipette jaugée de classe A, burette de classe B.</>,
      tache: { type: 'action', ok: vus.B, label: 'Voir les 24 résultats du protocole 2', faire: () => setVus(v => ({ ...v, B: true })) } },
    { id: 'fidele', titre: 'Lequel est le plus fidèle ?',
      texte: <>Protocole 1 : s = {nb(ST.A.s, 5)}{NB}mol/L. Protocole 2 : s = {nb(ST.B.s, 5)}{NB}mol/L. On appelle <strong>fidélité</strong> l’aptitude d’un protocole à donner des résultats peu dispersés.</>,
      tache: { type: 'qcm', q: 'Quel protocole est le plus fidèle ?', ordreFixe: true, bonne: 1,
        options: ['Le protocole 1 : il a plus de résultats différents', 'Le protocole 2 : son écart-type est 4 fois plus petit', 'Aucun : les deux ont 24 résultats', 'Le protocole 1 : il couvre mieux la référence 0,0800'],
        expl: 'L’histogramme du protocole 2 est bien plus étroit ; son écart-type est environ 4 fois plus petit : il est plus fidèle. C’est l’effet de la pipette jaugée et de la prise d’essai doublée.',
        indice: 'La fidélité se lit sur la largeur de l’histogramme, ou sur s.' } },
    { id: 'juste', titre: 'Sont-ils justes ?',
      texte: <>Protocole 1 : x̄ = {nb(ST.A.m, 5)}{NB}mol/L ; protocole 2 : x̄ = {nb(ST.B.m, 5)}{NB}mol/L ; référence : 0,0800{NB}mol/L. On appelle <strong>justesse</strong> l’aptitude d’un protocole à donner une moyenne proche de la référence.</>,
      tache: { type: 'qcm', q: 'Que dire de la justesse des deux protocoles ?', ordreFixe: true, bonne: 2,
        options: ['Seul le protocole 2 est juste, car il est fidèle', 'Seul le protocole 1 est juste : il touche 0,0800', 'Les deux sont justes : moyennes proches de 0,0800', 'Aucun n’est juste : aucune moyenne ne vaut 0,0800'],
        expl: 'Les deux histogrammes sont centrés sur la référence : les deux protocoles sont justes. Seule leur fidélité diffère. Justesse et fidélité sont deux qualités distinctes.',
        indice: 'Comparez chaque moyenne à 0,0800 : l’écart est-il petit devant la largeur des histogrammes ?' } },
    { id: 'classe3', titre: 'Une soude mal conservée',
      retenirTitre: 'Comparer deux protocoles', retenir: <><CarteJusteFidele/><ul style={ULS}><li>Fidélité : histogramme étroit, écart-type s petit.</li><li>Justesse : moyenne proche de la valeur de référence.</li></ul></>,
      texte: <>Une troisième classe applique le protocole 2, mais avec un flacon de soude resté mal bouché pendant un mois. Son étiquette indique toujours 0,1000{NB}mol/L ; les binômes calculent avec cette valeur.</>,
      tache: { type: 'action', ok: vus.C, label: 'Voir les 24 résultats du protocole 3', faire: () => setVus(v => ({ ...v, C: true })) } },
    { id: 'diag', titre: 'Juste ? Fidèle ?',
      texte: <>Protocole 3 : x̄ = {nb(ST.C.m, 5)}{NB}mol/L ; s = {nb(ST.C.s, 5)}{NB}mol/L.</>,
      tache: { type: 'qcm', q: 'Comment qualifier le protocole 3 ?', ordreFixe: true, bonne: 1,
        options: ['Juste mais pas fidèle', 'Fidèle mais pas juste', 'Juste et fidèle', 'Ni juste ni fidèle'],
        expl: 'L’histogramme est aussi étroit que celui du protocole 2 (fidèle), mais tout entier décalé vers le haut : la moyenne est loin de 0,0800 (pas juste). Un décalage commun à tous les binômes est une erreur systématique.',
        indice: 'Largeur de l’histogramme : fidélité. Position par rapport à la ligne verte : justesse.' } },
    { id: 'binome', titre: 'Un binôme valide-t-il son résultat ?',
      texte: <>Le binôme n°{NB}13 du protocole 3 trouve c = {nb(X13, 5)}{NB}mol/L. Son incertitude-type, d’après le budget du protocole 2 (parcours 1), est u = 0,00032{NB}mol/L. Référence : 0,0800{NB}mol/L.</>,
      tache: { type: 'num', q: 'Rapport écart / u', unite: '', vrai: V13.rapport, tol: 0.08, affiche: v => nb(v, 1), cs: 2,
        calcul: () => [`Écart = |${nb(X13, 5)} − 0,0800| = ${nb(V13.ecart, 5)} mol/L.`, `Rapport = frac(${nb(V13.ecart, 5)}|0,00032) ≈ ${nb(V13.rapport, 1)}.`],
        pieges: [[V13.ecart, 'C’est l’écart : divisez-le par u.']],
        expl: `Rapport = frac(${nb(V13.ecart, 5)}|0,00032) ≈ ${nb(V13.rapport, 1)}.`, indice: 'Rapport = frac(|c − c_réf||u).' } },
    { id: 'verdict2', titre: 'Le verdict',
      texte: <>Le rapport vaut {nb(V13.rapport, 1)} ; critère : validé si le rapport est inférieur à 2.</>,
      tache: { type: 'qcm', q: 'Que conclure pour ce binôme ?', ordreFixe: true, bonne: 2,
        options: ['Validé : l’écart est inférieur à 0,001 mol/L', 'Non validé : ce binôme a été maladroit', 'Non validé : écart > 2 u, une erreur systématique', 'Validé s’il refait trois titrages et fait la moyenne'],
        expl: `L’écart vaut ${nb(V13.rapport, 1)} u : le résultat n’est pas validé. Comme tous les binômes du protocole 3 sont décalés dans le même sens, la cause est commune : une erreur systématique, pas une maladresse. Répéter les titrages ne la corrige pas.`,
        indice: 'Comparez le rapport à 2, puis regardez si les autres binômes du protocole 3 sont décalés aussi.' } },
    { id: 'remede', titre: 'Corriger l’erreur systématique',
      texte: <>La soude d’un flacon mal bouché réagit avec le dioxyde de carbone de l’air : sa concentration réelle a baissé (ici 0,0990{NB}mol/L au lieu de 0,1000{NB}mol/L). Il faut alors verser plus de soude pour atteindre l’équivalence, et le calcul fait avec l’étiquette surestime c<sub>A</sub>.</>,
      tache: { type: 'qcm', q: 'Que faire pour retrouver un protocole juste ?', ordreFixe: true, bonne: 0,
        options: ['Retitrer la soude avec un étalon, ou en prendre une neuve', 'Faire 10 titrages de plus et prendre la moyenne de tous les résultats', 'Prendre une burette de classe A, plus précise', 'Augmenter u pour que l’écart passe sous 2 u'],
        expl: 'Seule la correction de la cause (connaître la vraie concentration du titrant) supprime le décalage. Répéter, ou prendre une burette plus précise, ne fait que resserrer des résultats toujours décalés. Gonfler u pour « valider » serait tricher.',
        indice: 'Quelle grandeur de la relation c_A = frac(c_B × V_E|V_A) est fausse pour toute la classe ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Valider face à une référence', retenir: <><CarteValider/><ul style={ULS}><li>Validé si l’écart à la référence est inférieur à 2 u.</li><li>Erreur systématique : répéter ne la corrige pas ; il faut en trouver la cause.</li></ul></>,
      texte: <>Vous savez exploiter les histogrammes de séries de mesures indépendantes (moyenne, écart-type) pour comparer des protocoles en justesse et en fidélité, relier la dispersion au budget d’incertitude, et repérer une erreur systématique qu’une validation sur une référence met en évidence. En exploration : changez le matériel en touchant le montage, lancez des milliers de titrages virtuels, comparez des classes.</> },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2, guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [onglet, setOnglet] = useState('budget');
  const [cfg, setCfg] = useState(M.CONFIG_INITIALE), [cS, setCS] = useState(0.0812), [touche, setTouche] = useState(false);
  const [mc, setMc] = useState({ xs: [], graine: 1 });
  const VA = M.PRISES[cfg.prise].V, VE = Math.round(M.vEq(cS, VA) * 100) / 100, horsBurette = VE > 25, bx = M.budget(cfg, VE), cAx = M.CB * VE / VA;
  const changer = (k, v) => { setTouche(true); setCfg(c => ({ ...c, [k]: v })); setMc(m => ({ xs: [], graine: m.graine + 1 })); };
  const suivant = (liste, cle) => liste[(liste.indexOf(cle) + 1) % liste.length];
  const clicMontage = { prise: () => changer('prise', suivant(M.ORDRE_PRISES, cfg.prise)), burette: () => changer('burette', cfg.burette === 'A' ? 'B' : 'A'),
    reperage: () => changer('reperage', cfg.reperage === 'goutte' ? 'fine' : 'goutte'), certificat: () => changer('certificat', cfg.certificat === 'std' ? 'fin' : 'std') };
  const tirer = n => { setTouche(true); setMc(m => { const nv = M.monteCarlo(cfg, VE, n, m.graine * 7919 + m.xs.length); const xs = m.xs.concat(Array.from(nv)).slice(-50000); return { ...m, xs }; }); };
  const stMc = mc.xs.length >= 2 ? M.stats(mc.xs) : null;
  const loMc = cAx * (1 - 4.2 * bx.urCA), hiMc = cAx * (1 + 4.2 * bx.urCA), pasMc = (hiMc - loMc) / 36;
  // classe
  const [cl, setCl] = useState({ A: true, B: true, C: false, n: 24, graine: 10 });
  const seriesCl = useMemo(() => ['A', 'B', 'C'].filter(k => cl[k]).map(k => ({ k, xs: M.classe(k, cl.n, cl.graine), nom: NOMS[k], couleur: COUL[k] })), [cl]);

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('amelio'), [defi, setDefi] = useState(null);
  const nouveauDefi = ty => { if (ty === 'amelio') { let d = null; while (!d) d = M.tirageDefiAmelio(); setDefi({ genre: 'amelio', d, choix: '', verifie: false }); } else { let d = null; while (!d) d = M.tirageDefiJF(); setDefi({ genre: 'jf', d, r: { j0: '', j1: '', f: '' }, verifie: false }); } };
  const choisirDefi = ty => { setTypeDefi(ty); nouveauDefi(ty); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    if (defi.genre === 'amelio') {
      if (!defi.choix) { setDefi(x => ({ ...x, verifie: true, ok: false, msg: 'Choisissez une amélioration.' })); return; }
      const ok = defi.choix === defi.d.bonne, b = M.budget(defi.d.cfg, defi.d.VE), dom = b.dominante;
      setDefi(x => ({ ...x, verifie: true, ok, msg: ok ? '✓ C’est l’amélioration la plus efficace : elle agit sur la source dominante.' : `Ce n’est pas la plus efficace. La source dominante est : ${dom.court} (${Math.round(100 * dom.poids)} %). Quelle amélioration la réduit ?` })); noterA(ok); return;
    }
    const { j0, j1, f } = defi.r;
    if (!j0 || !j1 || !f) { setDefi(x => ({ ...x, verifie: true, ok: false, msg: 'Répondez aux trois questions.' })); return; }
    const S = defi.d.series, ok = (j0 === 'oui') === S[0].juste && (j1 === 'oui') === S[1].juste && f === (S[0].fidele ? '0' : '1');
    setDefi(x => ({ ...x, verifie: true, ok, msg: ok ? '✓ Bien vu : largeur pour la fidélité, position par rapport à la référence pour la justesse.' : 'Pas tout à fait. Fidélité : comparez les écarts-types. Justesse : comparez l’écart entre moyenne et référence à 2 u, avec u = s divisé par √24.' })); noterJ(ok);
  };
  const dd = defi ? defi.d : null;
  const ameliosPossibles = dd && defi.genre === 'amelio' ? M.AMELIORATIONS.filter(a => a.possible(dd.cfg)) : [];
  const voletDefi = defi && dd && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['amelio', 'Quelle amélioration ?'], ['jf', 'Juste ? Fidèle ?']].map(([ty, l]) => <button key={ty} onClick={() => choisirDefi(ty)} aria-pressed={typeDefi === ty} style={stylePetitBouton(typeDefi === ty, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'amelio' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quelle amélioration en premier ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Titrage d’une solution d’acide : prise d’essai à la {M.PRISES[dd.cfg.prise].nom} ; {M.BURETTES[dd.cfg.burette].nom} ; repérage {M.REPERAGES[dd.cfg.reperage].nom} ; solution titrante {M.CERTIFICATS[dd.cfg.certificat].nom}. Volume lu : V<sub>E</sub> = {nb(dd.VE, 2)}{NB}mL. Le budget est dans le graphique. Laquelle de ces améliorations réduit le plus u<sub>r</sub>(c<sub>A</sub>) ?</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Amélioration
        <select value={defi.choix} onChange={ev => setDefi(x => ({ ...x, choix: ev.target.value, verifie: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{ameliosPossibles.map(a => <option key={a.id} value={a.id}>{a.nom}</option>)}</select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Repérez la plus longue barre (la source dominante) : la bonne amélioration est celle qui la réduit.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : juste ? fidèle ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Deux classes de 24 binômes titrent une solution de contrôle de concentration 0,0800{NB}mol/L, chacune avec son protocole. Critère de justesse : la moyenne de la classe est compatible avec la référence si l’écart est inférieur à 2 u, avec u = <Frac haut="s" bas="√24"/>.</div>
      {dd.series.map((q, i) => { const st = M.stats(q.xs); return <div key={i} style={{ ...lbl, marginBottom: 4 }}><strong style={{ color: i === 0 ? '#ea580c' : '#0369a1' }}>Classe {i === 0 ? 'X' : 'Y'}</strong> : x̄ = {nb(st.m, 5)}{NB}mol/L ; s = {nb(st.s, 5)}{NB}mol/L.</div>; })}
      {[0, 1].map(i => <label key={i} style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>La classe {i === 0 ? 'X' : 'Y'} est-elle juste ?
        <select value={defi.r[`j${i}`]} onChange={ev => setDefi(x => ({ ...x, r: { ...x.r, [`j${i}`]: ev.target.value }, verifie: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option><option value="oui">oui, compatible avec la référence</option><option value="non">non, décalée</option></select></label>)}
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>La plus fidèle
        <select value={defi.r.f} onChange={ev => setDefi(x => ({ ...x, r: { ...x.r, f: ev.target.value }, verifie: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option><option value="0">la classe X</option><option value="1">la classe Y</option></select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Fidélité : écart-type s. Justesse : écart |x̄ − 0,0800| comparé à 2 u, avec u = <Frac haut="s" bas="√24"/> ≈ <Frac haut="s" bas="4,9"/>.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok} key={defi.msg}>
      {defi.genre === 'amelio' ? <>{dd.choix.map(c => <div key={c.id}>{M.AMELIORATIONS.find(a => a.id === c.id).nom} : u<sub>r</sub>(c<sub>A</sub>) passe de {pc(dd.base)} à {pc(c.ur)}.</div>)}<div>La plus efficace : <strong>{M.AMELIORATIONS.find(a => a.id === dd.bonne).nom}</strong>.</div></>
        : <>{dd.series.map((q, i) => { const st = M.stats(q.xs), v = M.verdict(st.m, M.C_REF, st.u); return <div key={i}>Classe {i === 0 ? 'X' : 'Y'} : u = <Frac haut={nb(st.s, 5)} bas="√24"/> = {nb(st.u, 6)}{NB}mol/L ; écart = {nb(v.ecart, 5)}{NB}mol/L, soit {nb(v.rapport, 1)} u : {v.ok ? 'juste' : 'pas juste'}.</div>; })}<div>La plus fidèle : la classe {dd.series[0].fidele ? 'X' : 'Y'} (s le plus petit).</div></>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && dd && (defi.genre === 'amelio'
    ? <BarresBudget b={M.budget(dd.cfg, dd.VE)} etroit={etroit} titre="Poids de chaque source"/>
    : <HistoClasse series={dd.series.map((q, i) => ({ xs: q.xs, nom: `Classe ${i === 0 ? 'X' : 'Y'}`, couleur: i === 0 ? '#ea580c' : '#0369a1' }))} etroit={etroit} lo={0.0768} hi={0.0832}/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Type B, loi rectangulaire</strong> : pour une tolérance de verrerie, un certificat, une demi-graduation de lecture ou une goutte au repérage, toutes les valeurs de l’intervalle ± a sont supposées également possibles : u = <Frac haut="a" bas="√3"/>. Une autre loi (triangulaire, normale) donnerait un autre diviseur.</li>
      <li><strong>Sources indépendantes</strong> : la relation fournie ajoute les carrés des incertitudes relatives ; elle suppose qu’aucune erreur n’entraîne une autre. C’est une approximation au premier ordre, valable pour de petites incertitudes relatives (ici moins de 2 %).</li>
      <li><strong>Logiciel (Monte-Carlo)</strong> : il tire chaque erreur au hasard dans son intervalle et recalcule c<sub>A</sub> ; l’écart-type des résultats est l’incertitude-type. Il n’utilise pas l’approximation, et montre la forme de la répartition (presque rectangulaire quand une seule source rectangulaire domine : alors l’intervalle ± 2 u ne contient plus « 95 % » des cas, cette proportion suppose une loi normale).</li>
      <li><strong>Une classe</strong> : chaque binôme a sa propre verrerie (erreurs de tolérance différentes d’un binôme à l’autre), mais tous utilisent la même solution titrante. L’incertitude du certificat est donc commune : elle ne se voit pas dans la dispersion de la classe. La moyenne de la classe se compare à la référence avec u = <Frac haut="s" bas="√n"/> seulement si cette part commune est négligeable. Les résultats des binômes sont supposés indépendants : aucun binôme ne copie ni n’influence un autre.</li>
      <li><strong>Critère de validation</strong> (convention, comme en première) : écart à la référence inférieur à 2 u (le facteur 2 est conventionnel : il correspond à environ 95 % des cas seulement si la répartition est normale). La solution de contrôle est supposée connue exactement.</li>
      <li><strong>Écriture</strong> (règle du chapitre) : u commence par 1, 2, 3 ou 4 → 2 chiffres significatifs, sinon 1 ; résultat à la même décimale.</li>
      <li><strong>Valeurs</strong> fictives, de l’ordre de grandeur des normes : burette de 25 mL graduée tous les 0,05 mL (classe A ± 0,03 mL, classe B ± 0,06 mL) ; pipette jaugée classe A (10 mL ± 0,02 mL ; 20 mL ± 0,03 mL) ; pipette graduée de 10 mL ± 0,05 mL ; éprouvette de 10 mL ± 0,2 mL ; une goutte ≈ 0,05 mL. La soude « mal conservée » (0,0990 mol/L) est un cas inventé pour illustrer une erreur systématique.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(x => !x)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(x => ({ ...x, essayer: !x.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Touchez l’éprouvette jusqu’à la pipette jaugée de 10 mL : quelle source devient dominante ?</li>
        <li>Avec la pipette jaugée, passez la burette en classe A : le gain vaut-il le prix ?</li>
        <li>Prenez une solution plus diluée : V<sub>E</sub> diminue ; que devient le poids de la burette ?</li>
        <li>Lancez 10 000 titrages virtuels avec l’éprouvette : l’histogramme ressemble-t-il à une cloche ?</li>
        <li>Onglet « Une classe » : avec 100 binômes, le protocole 3 devient-il juste ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(x => ({ ...x, retenir: !x.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Type B : u = frac(a|√3) (loi rectangulaire) ; u<sub>r</sub> = frac(u|valeur), sans unité.</li>
        <li>u<sub>r</sub>(c<sub>A</sub>) = √( u<sub>r</sub>(c<sub>B</sub>)² + u<sub>r</sub>(V<sub>A</sub>)² + u<sub>r</sub>(V<sub>E</sub>)² ) ; on améliore d’abord la source dominante.</li>
        <li>Fidélité : dispersion (s) ; justesse : moyenne proche de la référence ; validé si écart &lt; 2 u.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const tableauVE = (<div style={styleBoite}>
    <div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Le volume V<sub>E</sub> = {nb(VE1, 2)}{NB}mL : trois sources</div>
    <table style={{ borderCollapse: 'collapse', fontSize: 14, color: KIT.txt, width: '100%' }}><tbody>
      {[['tolérance (classe B)', '0,06', U_TOL], ['une lecture (½ graduation)', '0,025', M.uRect(0.025)], ['l’autre lecture', '0,025', M.uRect(0.025)], ['repérage (1 goutte)', '0,05', M.uRect(0.05)]].map(([n, a, u]) =>
        <tr key={n}><td style={{ padding: '3px 6px', borderBottom: `1px solid ${KIT.bord}` }}>{n}</td><td style={{ padding: '3px 6px', borderBottom: `1px solid ${KIT.bord}`, whiteSpace: 'nowrap' }}>a = {a}{NB}mL</td><td style={{ padding: '3px 6px', borderBottom: `1px solid ${KIT.bord}`, whiteSpace: 'nowrap' }}>u = {nb(u, 3)}{NB}mL</td></tr>)}
    </tbody></table>
    <div style={{ marginTop: 6, fontSize: 14, color: KIT.txt }}>Composition (sources indépendantes) : u(V<sub>E</sub>) = √(somme des u²) = <strong>{nb(B1.uVE, 3)}{NB}mL</strong></div>
  </div>);
  const sceneGuide = () => {
    if (parc === 1) {
      if (idE === 'sources') return <MontageTitrage cfg={M.CONFIG_INITIALE} VE={VE1} etroit={etroit} titre="Le titrage de la solution S"/>;
      if (idE === 'notice') return <MontageTitrage cfg={M.CONFIG_INITIALE} VE={VE1} hl="tol" etroit={etroit} titre="La burette : tolérance ± 0,06 mL"/>;
      if (idE === 'burette') return <div style={{ display: 'grid', gap: 8 }}><MontageTitrage cfg={M.CONFIG_INITIALE} VE={VE1} hl={['tol', 'lec', 'rep']} rose etroit={etroit} titre={<Idx l="Trois sources sur le volume V" i="E"/>}/>{tableauVE}</div>;
      if (idE === 'relatif') return <MontageTitrage cfg={M.CONFIG_INITIALE} VE={VE1} hl="VA" rose etroit={etroit} titre="La prise d’essai : ± 0,2 mL"/>;
      if (idE === 'poids' || idE === 'relation') return <BarresBudget b={B1} etroit={etroit} titre="Poids de chaque source (protocole initial)" montreTotal={idE === 'relation'}/>;
      if (idE === 'materiel') return <BarresBudget b={B1} etroit={etroit} titre="Poids de chaque source (protocole initial)" montreTotal/>;
      if (idE === 'apres') return <div style={{ display: 'grid', gap: 8 }}><MontageTitrage cfg={M.CONFIG_PIPETTE} VE={VE1} hl={['tol', 'lec', 'rep']} rose etroit={etroit} titre="Avec la pipette jaugée de 10 mL"/><BarresBudget b={B2} etroit={etroit} titre="Poids de chaque source (pipette jaugée)" montreTotal/></div>;
      if (idE === 'logiciel') return <div style={{ display: 'grid', gap: 8 }}><BarresBudget b={B3} etroit={etroit} titre="Protocole amélioré : poids des sources" montreTotal/><HistoMC xs={MC3} lo={CA3 * 0.988} hi={CA3 * 1.012} pas={CA3 * 0.024 / 36} cA={CA3} u={SMC3.s} montreU etroit={etroit} dec={4} titre="10 000 titrages virtuels (logiciel)"/></div>;
      if (idE === 'ecrire') return <HistoMC xs={MC3} lo={CA3 * 0.988} hi={CA3 * 1.012} pas={CA3 * 0.024 / 36} cA={CA3} u={SMC3.s} montreU etroit={etroit} dec={4} titre="10 000 titrages virtuels (logiciel)"/>;
      if (idE === 'valider' || idE === 'verdict') return <MontageTitrage cfg={M.CONFIG_AMELIOREE} VE={VE_CTRL} rose etroit={etroit} titre="Titrage de la solution de contrôle"/>;
      return <CarteComposer/>;
    }
    const ser = [];
    if (vus.A || idx > 0) ser.push({ xs: SER.A, nom: NOMS.A, couleur: COUL.A });
    if ((vus.B && idx >= 3) || idx > 3) ser.push({ xs: SER.B, nom: NOMS.B, couleur: COUL.B });
    if ((vus.C && idx >= 6) || idx > 6) ser.push({ xs: SER.C, nom: NOMS.C, couleur: COUL.C });
    if (!ser.length) return <MontageTitrage cfg={M.CONFIG_INITIALE} VE={8.0} etroit={etroit} titre="Protocole 1 : la solution de contrôle"/>;
    return <HistoClasse series={ser} montreMoy={idx >= 2} etroit={etroit} titre="Résultats des binômes (mol/L)"/>;
  };

  // ---------- exploration : rendu ----------
  const ongletBudget = (<div className="ita-duo">
    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
      <div className={!touche && !reduitMvt() ? 'ita-invite' : ''}><MontageTitrage cfg={cfg} VE={VE} hl={[bx.dominante.id]} clic={clicMontage} etroit={etroit} aria={`Montage du titrage. Source dominante : ${bx.dominante.court}. Touchez la prise d’essai, la burette, le bécher ou le flacon pour changer le matériel.`}/></div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Touchez la prise d’essai, la burette, le bécher ou le flacon : le matériel change et le budget suit. Le cadre orange montre la source dominante.</div>}
      <BarresBudget b={bx} etroit={etroit} titre="Poids de chaque source" montreTotal/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
        {[['V_A', `${nb(VA, 1)} mL`], ['V_E', `${nb(VE, 2)} mL`], ['c_A', `${nb(cAx, 4)} mol/L`], ['u_r(c_A)', pc(bx.urCA)], ['u(c_A)', `${nb(bx.urCA * cAx, 5)} mol/L`]].map(([k, v]) =>
          <span key={k} style={{ fontSize: 14, border: `1.5px solid ${KIT.bord}`, borderRadius: 10, padding: '3px 9px', background: 'white', color: KIT.txt }}><strong>{avecIndices(k)}</strong> = {v}</span>)}
      </div>
      {horsBurette && <div style={{ fontSize: 14, fontWeight: 700, color: '#b91c1c', textAlign: 'center' }}>V<sub>E</sub> dépasse 25{NB}mL : il faudrait remplir la burette deux fois (deux lectures de plus). Prenez une prise d’essai plus petite.</div>}
      <div style={styleBoite}>
        <div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Le logiciel : titrages virtuels ({mc.xs.length.toLocaleString('fr-FR')} tirés)</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
          {[10, 100, 1000, 10000].map(n => <button key={n} type="button" onClick={() => tirer(n)} style={stylePetitBouton(false, BLEU)}>+{NB}{n.toLocaleString('fr-FR')}</button>)}
          <button type="button" onClick={() => setMc(m => ({ xs: [], graine: m.graine + 1 }))} style={stylePetitBouton(false)}>Effacer</button>
        </div>
        {mc.xs.length > 0 ? <div><HistoMC xs={mc.xs} lo={loMc} hi={hiMc} pas={pasMc} cA={cAx} u={stMc ? stMc.s : null} montreU={!!stMc && mc.xs.length >= 100} etroit={etroit} dec={4}/></div>
          : <div style={{ fontSize: 14, color: KIT.txt2 }}>Lancez des titrages : chaque tirage prend une erreur au hasard pour chaque source et recalcule c<sub>A</sub>.</div>}
        {stMc && mc.xs.length >= 100 && <div style={{ fontSize: 14, color: KIT.txt, marginTop: 4 }}>Écart-type des résultats : {nb(stMc.s, 6)}{NB}mol/L, soit {pc(stMc.s / cAx)} ; relation fournie : {pc(bx.urCA)}.</div>}
      </div>
    </div>
    <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
      <div style={styleBoite}>
        <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>Le matériel du titrage (on peut aussi toucher le montage).</div>
        {[['prise', 'Prise d’essai', M.ORDRE_PRISES.map(k => [k, M.PRISES[k].nom])], ['burette', 'Burette', [['A', M.BURETTES.A.nom + ' (± 0,03 mL)'], ['B', M.BURETTES.B.nom + ' (± 0,06 mL)']]],
          ['reperage', 'Repérage de l’équivalence', Object.entries(M.REPERAGES).map(([k, r]) => [k, r.nom])], ['certificat', 'Solution titrante', Object.entries(M.CERTIFICATS).map(([k, r]) => [k, r.nom])]].map(([k, n, opts]) =>
          <label key={k} style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>{n}
            <select value={cfg[k]} onChange={ev => changer(k, ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>)}
        <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>Concentration de la solution à titrer (environ)
          <select value={cS} onChange={ev => { setCS(Number(ev.target.value)); setMc(m => ({ xs: [], graine: m.graine + 1 })); setTouche(true); }} style={{ ...champ, display: 'block', width: '100%' }}>
            {[[0.03, '0,03 mol/L (diluée)'], [0.05, '0,05 mol/L'], [0.0812, '0,08 mol/L (solution S)'], [0.12, '0,12 mol/L'], [0.2, '0,20 mol/L']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      </div>
    </div>
  </div>);
  const ongletClasse = (<div className="ita-duo">
    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
      <HistoClasse series={seriesCl} montreMoy etroit={etroit} titre={`${cl.n} binômes par protocole (mol/L)`}/>
      <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 14, color: KIT.txt, margin: '0 auto' }}>
        <thead><tr>{['', 'x̄ (mol/L)', 's (mol/L)', 'écart / u'].map(h => <th key={h} style={{ padding: '3px 8px', textAlign: 'left', borderBottom: `1px solid ${KIT.bord}` }}>{h}</th>)}</tr></thead>
        <tbody>{seriesCl.map(q => { const st = M.stats(q.xs), v = M.verdict(st.m, M.C_REF, st.u); return <tr key={q.k}><td style={{ padding: '3px 8px', fontWeight: 700, color: q.couleur }}>protocole {q.k === 'A' ? 1 : q.k === 'B' ? 2 : 3}</td><td style={{ padding: '3px 8px' }}>{nb(st.m, 5)}</td><td style={{ padding: '3px 8px' }}>{nb(st.s, 5)}</td><td style={{ padding: '3px 8px' }}>{nb(v.rapport, 1)}</td></tr>; })}</tbody></table>
        <div style={{ fontSize: 12.5, color: KIT.txt2, textAlign: 'center', marginTop: 4 }}>écart = |x̄ − 0,0800| ; u = <Frac haut="s" bas="√n"/> (moyenne de la classe).</div></div>
    </div>
    <div style={styleBoite}>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>Chaque classe titre la solution de contrôle (0,0800{NB}mol/L).</div>
      {['A', 'B', 'C'].map(k => <label key={k} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', minHeight: 40 }}><input type="checkbox" checked={cl[k]} onChange={ev => setCl(c => ({ ...c, [k]: ev.target.checked }))} style={{ width: 22, height: 22 }}/><span style={{ color: COUL[k], fontWeight: 700 }}>{NOMS[k]}</span></label>)}
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>Nombre de binômes
        <select value={cl.n} onChange={ev => setCl(c => ({ ...c, n: Number(ev.target.value) }))} style={{ ...champ, display: 'block', width: '100%' }}>{[12, 24, 100, 1000].map(v => <option key={v} value={v}>{v}</option>)}</select></label>
      <button type="button" onClick={() => setCl(c => ({ ...c, graine: c.graine + 1 }))} style={{ ...styleBouton(true, BLEU), marginTop: 8 }}><Pic n="refresh"/>Une autre classe</button>
    </div>
  </div>);
  const exploration = (
    <div className="ita-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['budget', 'Le budget d’un titrage'], ['classe', 'Une classe : comparer des protocoles']].map(([k, l]) => <button key={k} type="button" aria-pressed={onglet === k} onClick={() => setOnglet(k)} style={stylePetitBouton(onglet === k, BLEU)}>{l}</button>)}</div>
      {onglet === 'budget' ? ongletBudget : ongletClasse}
    </div>);

  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button><button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ita-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ita-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .ita-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .ita-duo { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); } }
        .ita-ex { display: grid; gap: 10px; max-width: 1040px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .ita-barre { transition: width .45s ease; }
        @keyframes itap { 0%, 100% { opacity: 1; } 50% { opacity: .45; } } .ita-halo { animation: itap 1.6s ease-in-out infinite; }
        @keyframes itai { 0%, 100% { filter: none; } 50% { filter: drop-shadow(0 0 6px #fb923c); } } .ita-invite svg { animation: itai 1.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ita-halo, .ita-invite svg { animation: none; } .ita-barre { transition: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Incertitude d’un titrage : sources d’erreurs, poids et amélioration du protocole</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>D’où vient l’incertitude d’un titrage, quelle source compte le plus, comment améliorer le protocole, et comment comparer deux protocoles en justesse et en fidélité.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}><span style={{ fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Le budget d’incertitude'], [2, '2. Comparer des protocoles']].map(([k, l]) => <button key={k} type="button" aria-pressed={parc === k} onClick={() => setParc(k)} style={stylePetitBouton(parc === k, ORANGE_GUIDE)}>{l}</button>)}</div>}
      {!enExplore && <div className={`ita-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'amelio' ? suiviA : suiviJ}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
          {enGuide && ((parc === 1 && idE === 'bilan1') || (parc === 2 && idE === 'bilan2')) && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1040, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
    </div>
  );
}
