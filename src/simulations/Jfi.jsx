import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect, useMemo } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, Curseur, IndiceDefi, indicesProfond, avecIndices, ORANGE_GUIDE, VoirSolution, BoiteSolution, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./jfiModele";
import { PhMetreScene, DroitePoints, IntervalleNotice, ConductimetreScene, PipetteScene, HistoSerie, CourbeUn, ChuteScene, HistoDeux } from "./JfiScene";
import { CarteJusteFidele, CarteMoyenneU, CarteIntervalle, CarteCompat, CarteDeuxMethodes, CarteSourcesErreur } from "./JfiSchemas";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 371 — « Mesurer et évaluer l'incertitude » (Première STL, SPCL, Instrumentation, séquence « Mesure et incertitudes »).
//  Parcours 1 « Séries de mesures » : justesse et fidélité, moyenne, écart-type, incertitude-type de type A, écriture du résultat, compatibilité avec une référence.
//  Parcours 2 « Lire une notice » : « ± (p % de la lecture + n digits) », incertitude-type de type B (loi uniforme), calibre, choix d'un instrument, résolution d'une graduation.
//  Capacités visées (jamais affichées) : évaluer une incertitude de type A et de type B, écrire un résultat avec son incertitude, comparer à une valeur de référence.
//  Situations propres au site (pH-mètre dans un tampon, conductimètre, pipette graduée) : aucune situation des documents Moodle de la séquence.
//  Parcours 3 « Comparer deux méthodes » (ajouté le 18 déc. 2026) : durée de chute d'une bille mesurée au chronomètre à main ou par électroaimant et capteur de choc ;
//   sources d'erreurs, histogrammes, moyenne et écart-type, justesse et fidélité, erreur systématique (capacité : « Exploiter des séries de mesures indépendantes
//   (histogramme, moyenne et écart-type) pour comparer plusieurs méthodes de mesure d’une grandeur physique, en termes de justesse et de fidélité. »).
//  Critère de compatibilité retenu : |écart| < 2 u (indiqué dans les hypothèses).
// ====================================================
const BLEU = '#0369a1', NB = ' ', nb = M.nbf;
const SIM_ID = 371, CLE_P1 = 'jfi-guide-p1', CLE_P2 = 'jfi-guide-p2', CLE_P3 = 'jfi-guide-p3';
const M1 = M.stats(M.SERIE_M1), M2 = M.stats(M.SERIE_M2), V_M1 = M.verdict(M1.m, M.CHUTE.ref, M1.u), V_M2 = M.verdict(M2.m, M.CHUTE.ref, M2.u);
declarerDefis(SIM_ID, [['ab', 'Compatible ou non ?'], ['nb', 'Cahier des charges d’une notice']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const A = M.stats(M.SERIE_A), B = M.stats(M.SERIE_B);
const CA = M.COND, aCond = M.demiEtendueNotice(CA.L, CA.pct, CA.nd, CA.q), uCond = M.uTypeB(aCond);
const aCal2 = M.demiEtendueNotice(146, CA.pct, CA.nd, 1);
const aB = M.demiEtendueNotice(CA.L, 1, 1, 0.1), uB = M.uTypeB(aB);
const aA = M.demiEtendueNotice(CA.L, 2, 2, 0.1), uA = M.uTypeB(aA), aC = M.demiEtendueNotice(CA.L, 0.5, 1, 0.1), uC = M.uTypeB(aC);
const uPip = M.uLecture(0.1);
const f2 = v => nb(v, 2);
const Puces = ({ items }) => <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '6px 4px' }}>{items.map(([a, b, c]) => <span key={a} style={{ fontSize: 13.5, border: `1.5px solid ${c}`, borderRadius: 10, padding: '3px 9px', color: KIT.txt, background: 'white' }}><strong>{a}</strong> : {b}</span>)}</div>;
function Menu({ nom, valeur, onChange, options, aide }) {
  return (
    <label style={{ display: 'block', marginBottom: 8 }}>
      <span style={{ display: 'block', fontSize: 13.5, color: KIT.txt2, fontWeight: 700, marginBottom: 3 }}>{nom}</span>
      <select value={valeur} onChange={e => onChange(e.target.value)} style={{ width: '100%', minHeight: 42, fontSize: 14.5, padding: '6px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 8, background: 'white', color: KIT.txt }}>
        {options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      {aide && <span style={{ display: 'block', fontSize: 12.5, color: KIT.txt2, marginTop: 2 }}>{aide}</span>}
    </label>);
}
// lectures successives apparaissant une à une (tout d'un coup si l'utilisateur réduit les animations)
function useRevele(n, cle) {
  const [e, setE] = useState({ cle, k: 0 });
  const reduit = reduitMouvement(), k = reduit ? n : e.cle === cle ? e.k : 0;
  useEffect(() => {
    if (reduit) return undefined;
    const pas = Math.max(1, Math.ceil(n / 40)), id = setInterval(() => setE(s => { const kk = s.cle === cle ? s.k : 0; return kk >= n ? s : { cle, k: Math.min(n, kk + pas) }; }), 110);
    return () => clearInterval(id);
  }, [cle, n, reduit]);
  return k;
}
const dansRel = (x, v, rel, abs = 0) => isFinite(x) && Math.abs(x - v) <= Math.max(abs, rel * Math.abs(v));

export function SimulationJfi() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviAB, noterAB, vueAB] = useCompteurDefi(), [suiviNB, noterNB, vueNB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('jfi-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE), [g3, setG3] = useEtatPersistant(CLE_P3, VIDE);
  const [vus3, setVus3] = useState({ m1: false, m2: false });
  const [nLect, setNLect] = useState(0);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('ab');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, serie: true, notice: false, pipette: false });
  const [ex, setEx] = useState({ biais: 0.04, sigma: 0.04, n: 10, graine: 3, L: 146.3, pc: 1.5, nd: 2, cal: '200', Vp: 7.4, d: 0.1 });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : parc === 2 ? g2 : g3, setGuide = parc === 1 ? setG1 : parc === 2 ? setG2 : setG3;

  // ---------- parcours 1 ----------
  const SA = '4,06 ; 4,03 ; 4,07 ; 4,05 ; 4,04 ; 4,08 ; 4,05 ; 4,06', SB = '3,93 ; 4,08 ; 3,97 ; 4,06 ; 4,01 ; 3,92 ; 4,05 ; 3,98';
  const ETAPES1 = [
    { id: 'lectures', titre: 'Lire plusieurs fois la même grandeur',
      texte: <>Un pH-mètre est plongé dans une solution tampon dont le pH est certifié à <strong>4,00</strong>. On lit l’affichage, puis on recommence 8 fois dans les mêmes conditions. Faites les 8 lectures avec les boutons sous le schéma.</>,
      tache: { type: 'action', ok: nLect >= 8, consigne: nLect >= 8 ? '✓ Les 8 lectures sont faites.' : `${nLect} lecture(s) sur 8.`, attente: nLect >= 8 ? null : 'Bouton « Lire la mesure suivante ».' } },
    { id: 'etendue', titre: 'La dispersion des lectures',
      texte: <>Les 8 lectures sont : {SA}. Elles ne sont pas toutes identiques. Une première façon de chiffrer cette dispersion est l’<strong>étendue</strong> : la plus grande lecture moins la plus petite.</>,
      tache: { type: 'num', q: 'Étendue de la série', unite: 'pH', vrai: 0.05, tol: 0.02, affiche: v => nb(v, 2), cs: 1,
        calcul: () => ['Plus grande lecture : 4,08 ; plus petite : 4,03.', 'Étendue = 4,08 − 4,03 = 0,05.'], pieges: [[4.08, 'C’est la plus grande lecture : l’étendue est une différence, plus grande moins plus petite.']], expl: 'Étendue = 4,08 − 4,03 = 0,05.', indice: 'Cherchez la plus grande et la plus petite des 8 lectures, puis faites la différence.' } },
    { id: 'moyenne', titre: 'La moyenne',
      texte: <>La meilleure estimation du pH de la solution est la <strong>moyenne</strong> x̄ des lectures : leur somme divisée par le nombre de lectures n. Lectures : {SA}.</>,
      tache: { type: 'num', q: 'Moyenne x̄ des 8 lectures', unite: 'pH', vrai: A.m, tol: 0.002, affiche: v => nb(v, 3), cs: 4,
        calcul: () => ['Somme des lectures : 32,44 ; n = 8.', 'x̄ = frac(32,44|8) = 4,055.'], pieges: [[32.44, 'C’est la somme des lectures : divisez-la par n = 8.']], expl: 'x̄ = frac(32,44|8) = 4,055.', indice: 'Additionnez les 8 lectures, puis divisez par 8.' } },
    { id: 'justesse', titre: 'La moyenne est-elle proche de la référence ?',
      texte: <>La moyenne est x̄ = 4,055 ; la valeur de référence du tampon est 4,00 ; l’étendue des lectures est 0,05. On appelle <strong>fidélité</strong> l’aptitude à donner des lectures peu dispersées, et <strong>justesse</strong> l’aptitude à donner une moyenne proche de la valeur de référence.</>,
      tache: { type: 'qcm', q: 'Comment décrire cette série de lectures ?', ordreFixe: true, bonne: 0, options: ['Fidèle, mais pas juste', 'Juste, mais pas fidèle', 'À la fois juste et fidèle', 'Ni juste, ni fidèle'],
        expl: 'Les lectures sont groupées (fidèle) mais leur moyenne est décalée de 0,055 par rapport à 4,00 : la série n’est pas juste. Un décalage commun à toutes les lectures est une erreur systématique, par exemple un étalonnage défaillant.', indice: 'La fidélité concerne la dispersion des lectures, la justesse l’écart entre la moyenne et 4,00.' } },
    { id: 'serieB', titre: 'Un second pH-mètre',
      retenirTitre: 'À retenir : justesse et fidélité', retenir: <CarteJusteFidele/>,
      texte: <>Un second pH-mètre, dans le même tampon de pH 4,00, donne : {SB}. Sa moyenne est 4,00 et l’étendue de ses lectures est 0,16.</>,
      tache: { type: 'qcm', q: 'Comment décrire cette série de lectures ?', ordreFixe: true, bonne: 1, options: ['Fidèle, mais pas juste', 'Juste, mais pas fidèle', 'À la fois juste et fidèle', 'Ni juste, ni fidèle'],
        expl: 'La moyenne (4,00) est égale à la référence : la série est juste. Les lectures sont plus dispersées (étendue 0,16 contre 0,05) : elle est moins fidèle.', indice: 'Comparez la moyenne à 4,00 (justesse), puis l’étendue 0,16 à celle du premier pH-mètre, 0,05 (fidélité).' } },
    { id: 'ecartype', titre: 'L’écart-type, une meilleure mesure de la dispersion',
      texte: <>La dispersion se chiffre mieux par l’<strong>écart-type expérimental</strong> s = √( <Frac haut={<>Σ(xᵢ − x̄)²</>} bas={<>n − 1</>} /> ). À la calculatrice, utilisez le mode statistiques et la touche σₙ₋₁ (ou sₓ). Première série : {SA}.</>,
      tache: { type: 'num', q: 'Écart-type expérimental s du premier pH-mètre', unite: 'pH', vrai: A.s, tol: 0.05, affiche: v => nb(v, 3), cs: 2,
        calcul: () => ['Somme des carrés des écarts à la moyenne (4,055) : 0,0018.', `s = √(frac(0,0018|8 − 1)) = ${nb(A.s, 4)}, soit 0,016.`, 'La division par n − 1 (et non par n) corrige un biais de l’estimation avec peu de lectures.'],
        pieges: [[Math.sqrt(0.0018 / 8), 'Vous avez divisé par n : l’écart-type expérimental divise par n − 1 (touche σₙ₋₁ de la calculatrice).']], expl: `s = ${nb(A.s, 3)}.`, indice: 'Mode statistiques de la calculatrice : entrez les 8 lectures et lisez σₙ₋₁ (ou sₓ).' } },
    { id: 'incertitude', titre: 'L’incertitude-type de la moyenne',
      texte: <>Une moyenne est moins dispersée qu’une lecture isolée. L’<strong>incertitude-type de la moyenne</strong> (type A) vaut u(x̄) = <Frac haut={<>s</>} bas={<>√n</>} />. Ici s = 0,016 et n = 8 lectures.</>,
      tache: { type: 'num', q: 'Incertitude-type u(x̄) de la moyenne', unite: 'pH', vrai: A.u, tol: 0.05, affiche: v => nb(v, 4), cs: 2,
        calcul: () => ['u(x̄) = frac(s|√n) = frac(0,016|√8) = frac(0,016|2,83).', `u(x̄) ≈ ${nb(A.u, 4)}.`, 'Hypothèses : lectures indépendantes, faites dans les mêmes conditions ; la loi normale n’est pas nécessaire.'],
        pieges: [[0.016, 'C’est s : divisez-le par √n pour obtenir l’incertitude de la moyenne.'], [0.016 / 8, 'Vous avez divisé par n : le diviseur est √n ≈ 2,83.']], expl: `u(x̄) = frac(0,016|√8) ≈ ${nb(A.u, 4)}.`, indice: 'u(x̄) = frac(s|√n) avec n = 8.' } },
    { id: 'n', titre: 'Combien de lectures ?',
      retenirTitre: 'À retenir : répéter la mesure', retenir: <CarteMoyenneU/>,
      texte: <>Avec n = 8 lectures et s = 0,016, on a obtenu u(x̄) = 0,0057. On voudrait une incertitude <strong>deux fois plus petite</strong>, avec la même dispersion s des lectures.</>,
      tache: { type: 'qcm', q: 'Combien de lectures faut-il au total ?', ordreFixe: true, bonne: 1, options: ['16 lectures', '32 lectures', '64 lectures', '24 lectures'],
        expl: 'u(x̄) est divisée par 2 si √n est multiplié par 2, donc si n est multiplié par 4 : 32 lectures. Doubler n ne divise u(x̄) que par √2 ≈ 1,4.', indice: 'u(x̄) = frac(s|√n) : par combien faut-il multiplier √n, puis n, pour diviser u(x̄) par 2 ?' } },
    { id: 'resultat', titre: 'Écrire le résultat',
      texte: <>Pour le premier pH-mètre : x̄ = 4,055 et u(x̄) = 0,0057. Règle de la classe : si le premier chiffre de u est 1, 2, 3 ou 4, on garde <strong>deux chiffres significatifs</strong> ; s’il est 5, 6, 7, 8 ou 9, on n’en garde <strong>qu’un</strong>. On arrondit u au plus proche, puis la moyenne au même rang décimal.</>,
      tache: { type: 'qcm', q: 'Quelle écriture du résultat est correcte ?', ordreFixe: true, bonne: 0, options: ['pH = 4,055 ± 0,006', 'pH = 4,06 ± 0,006', 'pH = 4,055 ± 0,0057', 'pH = 4,0550 ± 0,006'],
        expl: 'Le premier chiffre de u = 0,0057 est 5 : on garde un seul chiffre significatif, soit 0,006, avec 3 décimales ; x̄ s’écrit alors avec 3 décimales : 4,055. La moyenne et l’incertitude ont le même nombre de décimales. Si u avait valu 0,0213 (premier chiffre 2), on aurait gardé deux chiffres significatifs : 0,021.', indice: 'Le premier chiffre de u est 5 : combien de chiffres significatifs garder pour u ? Combien de décimales cela fait-il ? x̄ doit avoir le même nombre.' } },
    { id: 'ecart', titre: 'Écart à la référence et incertitude',
      texte: <>Résultat : pH = 4,055 ± 0,006 (avec u(x̄) = 0,0057). Valeur de référence : 4,00. On compare l’<strong>écart</strong> |x̄ − x<sub>réf</sub>| à l’incertitude-type, en calculant leur rapport.</>,
      tache: { type: 'num', q: 'Rapport écart / u(x̄)', unite: '', vrai: (A.m - M.REF_PH) / A.u, tol: 0.07, affiche: v => nb(v, 1), cs: 2,
        calcul: () => ['Écart : |4,055 − 4,00| = 0,055.', `Rapport : frac(0,055|0,0057) ≈ ${nb((A.m - M.REF_PH) / A.u, 1)}.`], pieges: [[0.055, 'C’est l’écart : divisez-le par u(x̄).']], expl: `Rapport = frac(0,055|0,0057) ≈ ${nb((A.m - M.REF_PH) / A.u, 1)}.`, indice: 'Rapport = frac(|x̄ − x_réf||u(x̄)).' } },
    { id: 'verdict', titre: 'Compatible ou non ?',
      texte: <>Convention de la simulation : un résultat est <strong>compatible</strong> avec la valeur de référence si l’écart est inférieur à <strong>2 u</strong>, c’est-à-dire si le rapport écart / u est inférieur à 2. Ici le rapport vaut {nb((A.m - M.REF_PH) / A.u, 1)}.</>,
      tache: { type: 'qcm', q: 'La série du premier pH-mètre est-elle compatible avec 4,00 ?', ordreFixe: true, bonne: 0, options: ['Non : l’écart vaut près de 10 u, bien plus que 2 u', 'Oui : l’écart (0,055) est très petit', 'Oui : toutes les lectures sont proches les unes des autres', 'On ne peut pas conclure avec seulement 8 lectures'],
        expl: 'Le rapport (9,7) est très supérieur à 2 : le résultat n’est pas compatible avec 4,00. Des lectures groupées mais décalées trahissent une erreur systématique, que moyenner ne corrige pas : il faut ré-étalonner.', indice: 'Comparez le rapport à 2.' } },
    { id: 'compatB', titre: 'Et pour le second pH-mètre ?',
      retenirTitre: 'À retenir : comparer à une référence', retenir: <CarteCompat/>,
      texte: <>Second pH-mètre : x̄ = 4,00 ; s = 0,06 ; n = 8, donc u(x̄) = {nb(B.u, 3)}. Valeur de référence : 4,00.</>,
      tache: { type: 'qcm', q: 'Que peut-on conclure ?', ordreFixe: true, bonne: 0, options: ['Compatible : l’écart est nul, inférieur à 2 u', 'Non compatible : s est plus grand que pour le premier appareil', 'Non compatible : la série n’est pas fidèle', 'Compatible seulement si l’on refait 8 lectures de plus'],
        expl: 'L’écart est nul : le résultat est compatible avec 4,00. Mais u(x̄) est environ quatre fois plus grande que pour le premier appareil : compatible ne veut pas dire précis.', indice: 'Calculez l’écart |x̄ − 4,00| et comparez-le à 2 u.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez distinguer justesse et fidélité, calculer moyenne, écart-type et incertitude-type de type A, écrire un résultat et le comparer à une référence avec le critère écart &lt; 2 u. Parcours suivant : « 2. Lire une notice » (incertitude de type B, calibre, choix d’un instrument).</>,
      tache: null },
  ];

  // ---------- parcours 2 ----------
  const ETAPES2 = [
    { id: 'notice', titre: 'La notice d’un conductimètre',
      texte: <>Un conductimètre mesure une solution étalon de conductivité certifiée <strong>147,0 µS/cm</strong>. Il affiche <strong>146,3 µS/cm</strong> sur le calibre 0 à 200 µS/cm, où le dernier chiffre affiché, appelé <strong>digit</strong>, vaut 0,1 µS/cm. Sa notice indique : <strong>± (1,5 % de la lecture + 2 digits)</strong>.</>,
      tache: { type: 'qcm', q: 'Que garantit le constructeur ?', ordreFixe: true, bonne: 0, options: ['La valeur vraie est comprise dans un intervalle autour de la lecture', 'La lecture est égale à la valeur vraie, au dernier chiffre près', 'L’appareil ne se trompe jamais de plus de 1,5 µS/cm en valeur absolue', 'Les lectures successives d’une même solution seront toutes identiques'],
        expl: 'La notice définit un intervalle centré sur la lecture, qui contient la valeur vraie : [lecture − a ; lecture + a]. Sa demi-étendue a dépend de la lecture et du calibre.', indice: 'Le signe ± indique un intervalle de part et d’autre de la lecture.' } },
    { id: 'a', titre: 'La demi-étendue de l’intervalle',
      texte: <>Notice : ± (1,5 % de la lecture + 2 digits). Lecture : 146,3 µS/cm ; un digit vaut 0,1 µS/cm sur ce calibre. La demi-étendue est a = <Frac haut={<>1,5</>} bas={<>100</>} /> × lecture + 2 × (valeur d’un digit).</>,
      tache: { type: 'num', q: 'Demi-étendue a', unite: 'µS/cm', vrai: aCond, tol: 0.02, affiche: v => f2(v), cs: 3,
        calcul: () => ['Part proportionnelle : frac(1,5|100) × 146,3 = 2,19.', 'Part des digits : 2 × 0,1 = 0,2.', `a = 2,19 + 0,2 = ${f2(aCond)} µS/cm.`], pieges: [[0.015 * CA.L, 'Vous avez oublié les 2 digits : ajoutez 2 × 0,1 µS/cm.'], [0.2, 'Vous n’avez gardé que les digits : ajoutez 1,5 % de la lecture.']],
        expl: `a = 2,19 + 0,2 = ${f2(aCond)} µS/cm.`, indice: '1,5 % de 146,3 µS/cm, plus 2 fois 0,1 µS/cm.' } },
    { id: 'loi', titre: 'Répartition des valeurs possibles',
      texte: <>La valeur vraie est dans l’intervalle [L − a ; L + a] = [143,9 ; 148,7] µS/cm (avec a = 2,39 µS/cm). Le constructeur ne dit rien de la façon dont les valeurs sont réparties dans cet intervalle.</>,
      tache: { type: 'qcm', q: 'Quelle hypothèse raisonnable faire en l’absence d’autre information ?', ordreFixe: true, bonne: 0, options: ['Toutes les valeurs de l’intervalle sont également possibles', 'La valeur lue est la plus probable, les bords presque impossibles', 'Seules les deux bornes de l’intervalle sont possibles', 'La valeur vraie est forcément égale à la valeur lue'],
        expl: 'Sans autre information, on modélise par une loi uniforme : toutes les valeurs de l’intervalle sont également possibles. C’est une hypothèse : une autre loi donnerait une autre incertitude-type.', indice: 'Aucune valeur de l’intervalle n’est privilégiée.' } },
    { id: 'u', titre: 'L’incertitude-type de type B',
      texte: <>Pour une loi uniforme sur [L − a ; L + a], l’incertitude-type vaut u = <Frac haut={<>a</>} bas={<>√3</>} />. Ici a = 2,39 µS/cm.</>,
      tache: { type: 'num', q: 'Incertitude-type u', unite: 'µS/cm', vrai: uCond, tol: 0.02, affiche: v => f2(v), cs: 3,
        calcul: () => [`u = frac(a|√3) = frac(2,39|1,732) = ${f2(uCond)} µS/cm.`, 'Hypothèse : loi uniforme sur l’intervalle garanti.'], pieges: [[2.39, 'C’est la demi-étendue a : divisez-la par √3.'], [2.39 / 3, 'Il faut diviser par √3 ≈ 1,73, pas par 3.']], expl: `u = frac(2,39|√3) = ${f2(uCond)} µS/cm.`, indice: 'u = frac(a|√3), avec √3 ≈ 1,73.' } },
    { id: 'compat', titre: 'Comparer à la valeur certifiée',
      retenirTitre: 'À retenir : lire une notice', retenir: <CarteIntervalle/>,
      texte: <>Résultat : 146,3 µS/cm avec u = 1,38 µS/cm. Valeur certifiée de la solution : 147,0 µS/cm. Critère de la simulation : écart inférieur à 2 u.</>,
      tache: { type: 'qcm', q: 'Cette mesure est-elle compatible avec la valeur certifiée ?', ordreFixe: true, bonne: 0, options: ['Oui : l’écart (0,7 µS/cm) est inférieur à 2 u', 'Non : l’écart n’est pas nul', 'Non : l’écart dépasse u', 'On ne peut pas conclure sans refaire la mesure'],
        expl: 'L’écart vaut |146,3 − 147,0| = 0,7 µS/cm, soit environ 0,5 u : bien inférieur à 2 u. La mesure est compatible avec la valeur certifiée.', indice: 'Calculez l’écart, puis comparez-le à 2 u = 2,76 µS/cm.' } },
    { id: 'calibre', titre: 'Changer de calibre',
      texte: <>On passe au calibre 0 à 2000 µS/cm : le digit vaut maintenant 1 µS/cm et l’appareil affiche 146 µS/cm. La notice est la même : ± (1,5 % de la lecture + 2 digits).</>,
      tache: { type: 'num', q: 'Demi-étendue a sur le calibre 0 à 2000 µS/cm', unite: 'µS/cm', vrai: aCal2, tol: 0.02, affiche: v => f2(v), cs: 3,
        calcul: () => ['Part proportionnelle : frac(1,5|100) × 146 = 2,19.', 'Part des digits : 2 × 1 = 2.', `a = 2,19 + 2 = ${f2(aCal2)} µS/cm.`], pieges: [[aCond, 'C’est la demi-étendue du calibre 0 à 200 : ici un digit vaut 1 µS/cm.']], expl: `a = 2,19 + 2 = ${f2(aCal2)} µS/cm.`, indice: 'Même formule, avec la lecture 146 µS/cm et un digit de 1 µS/cm.' } },
    { id: 'choixcalibre', titre: 'Quel calibre choisir ?',
      texte: <>Calibre 0 à 200 : lecture 146,3 µS/cm, a = 2,39 µS/cm. Calibre 0 à 2000 : lecture 146 µS/cm, a = 4,19 µS/cm.</>,
      tache: { type: 'qcm', q: 'Pour mesurer cette solution, quel calibre choisir ?', ordreFixe: true, bonne: 0, options: ['Le calibre 0 à 200 : le digit y vaut moins, donc a est plus petit', 'Le calibre 0 à 2000 : une plus grande étendue réduit l’incertitude', 'Peu importe : la notice est la même pour les deux calibres', 'Le calibre 0 à 2000, pour ne jamais risquer de dépasser l’affichage'],
        expl: 'La part proportionnelle est presque la même ; c’est la part en digits qui change : 2 × 0,1 µS/cm contre 2 × 1 µS/cm. On choisit le plus petit calibre qui contient la valeur à mesurer.', indice: 'Comparez les deux demi-étendues.' } },
    { id: 'calculU', titre: 'Comparer deux appareils',
      texte: <>Un second conductimètre a pour notice ± (1 % de la lecture + 1 digit), avec un digit de 0,1 µS/cm sur ce calibre. Il affiche aussi 146,3 µS/cm. Loi uniforme.</>,
      tache: { type: 'num', q: 'Incertitude-type u du second conductimètre', unite: 'µS/cm', vrai: uB, tol: 0.03, affiche: v => f2(v), cs: 2,
        calcul: () => ['a = frac(1|100) × 146,3 + 1 × 0,1 = 1,463 + 0,1 = 1,563 µS/cm.', `u = frac(a|√3) = frac(1,563|1,732) = ${f2(uB)} µS/cm.`], pieges: [[aB, 'C’est la demi-étendue a : divisez-la par √3.']], expl: `u = frac(1,563|√3) = ${f2(uB)} µS/cm.`, indice: 'Calculez d’abord a, puis divisez par √3.' } },
    { id: 'choix', titre: 'Choisir un instrument',
      texte: <>Cahier des charges : incertitude-type u inférieure ou égale à 1,0 µS/cm pour une lecture voisine de 146 µS/cm. Trois conductimètres, même calibre (digit de 0,1 µS/cm) : <strong>A</strong> ± (2 % + 2 digits), u = {f2(uA)} µS/cm ; <strong>B</strong> ± (1 % + 1 digit), u = {f2(uB)} µS/cm ; <strong>C</strong> ± (0,5 % + 1 digit), u = {f2(uC)} µS/cm.</>,
      tache: { type: 'qcm', q: 'Quel est l’appareil le moins précis qui respecte le cahier des charges ?', ordreFixe: true, bonne: 1, options: ['L’appareil A', 'L’appareil B', 'L’appareil C', 'Aucun des trois'],
        expl: 'A (1,8 µS/cm) dépasse 1,0 µS/cm : il ne convient pas. B (0,90 µS/cm) convient. C (0,48 µS/cm) convient aussi mais il est plus précis que nécessaire (donc en général plus coûteux).', indice: 'Éliminez ceux dont u dépasse 1,0 µS/cm, puis prenez le moins précis parmi les autres.' } },
    { id: 'resolution', titre: 'Lire une graduation',
      texte: <>Une pipette graduée de 10 mL porte une graduation tous les d = 0,1 mL ; le ménisque est lu vers 7,4 mL. L’erreur de lecture est au plus d’une demi-graduation : a = <Frac haut={<>d</>} bas={<>2</>} />, avec une loi uniforme.</>,
      tache: { type: 'num', q: 'Incertitude-type u de lecture', unite: 'mL', vrai: uPip, tol: 0.03, affiche: v => nb(v, 3), cs: 2,
        calcul: () => ['a = frac(0,1|2) = 0,05 mL.', `u = frac(a|√3) = frac(0,05|1,732) = ${nb(uPip, 3)} mL.`], pieges: [[0.05, 'C’est la demi-graduation a : divisez-la par √3.'], [0.1 / Math.sqrt(3), 'Vous avez pris d : la demi-étendue est a = d/2 avant de diviser par √3.']], expl: `u = frac(d|2√3) = ${nb(uPip, 3)} mL.`, indice: 'u = frac(a|√3) avec a = d/2.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Une notice « ± (p % de la lecture + n digits) » donne une demi-étendue a ; avec une loi uniforme, u = a/√3. On choisit le calibre le plus petit qui contient la valeur, et l’appareil dont u respecte le cahier des charges. La lecture d’une graduation d donne u = d/(2√3). En exploration, jouez avec les réglages ; en défi, comparez des résultats à des références.</>,
      tache: null },
  ];

  // ---------- parcours 3 : comparer deux méthodes ----------
  const f3 = v => nb(v, 3), f4 = v => nb(v, 4);
  const ETAPES3 = [
    { id: 'p3-situation', titre: 'Deux méthodes pour une même durée',
      texte: <>On mesure la <strong>durée de chute</strong> d’une bille lâchée d’une hauteur de 1,00{NB}m. <strong>Méthode 1</strong> : un élève déclenche un chronomètre à main au lâcher et l’arrête au bruit du choc. <strong>Méthode 2</strong> : un électroaimant retient la bille ; couper son courant la lâche et démarre un chronomètre électronique, qu’un capteur de choc arrête. Valeur de référence, obtenue image par image avec une caméra rapide : <strong>0,452{NB}s</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle est la principale source d’erreur de la méthode 1 ?', ordreFixe: true, bonne: 2,
        options: ['La résolution du chronomètre, au centième', 'La hauteur de chute, 1,00 m', 'Le temps de réaction de l’élève', 'La masse de la bille'],
        expl: 'Déclencher et arrêter à la main dépend du temps de réaction de l’opérateur, qui varie d’un essai à l’autre de quelques centièmes de seconde : bien plus que la résolution du chronomètre (0,01 s). La hauteur est la même pour les deux méthodes ; la masse de la bille ne change pas la durée de chute.',
        indice: 'Qui appuie sur les boutons, et avec quelle rapidité ?' } },
    { id: 'p3-serie1', titre: '20 mesures avec la méthode 1',
      retenirTitre: 'Les sources d’erreurs', retenir: <><CarteSourcesErreur/><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Instrument, méthode, opérateur, conditions.</li><li>Erreur aléatoire : elle disperse ; erreur systématique : elle décale.</li></ul></>,
      texte: <>On répète 20 fois la mesure avec la méthode 1, dans les mêmes conditions : les 20 mesures sont indépendantes. L’<strong>histogramme</strong> les range par classes de 0,01{NB}s : la hauteur d’une barre est le nombre de mesures de la classe.</>,
      tache: { type: 'action', ok: vus3.m1, label: 'Faire les 20 mesures de la méthode 1', faire: () => setVus3(v => ({ ...v, m1: true })) } },
    { id: 'p3-lire1', titre: 'Lire l’histogramme',
      texte: <>Les 20 durées de la méthode 1 vont de {nb(M1.min, 2)}{NB}s à {nb(M1.max, 2)}{NB}s. La ligne verte est la valeur de référence.</>,
      tache: { type: 'qcm', q: 'Que montre l’histogramme de la méthode 1 ?', ordreFixe: true, bonne: 1,
        options: ['Des mesures toutes égales à 0,452 s', 'Des mesures étalées, de part et d’autre de la référence', 'Des mesures serrées, mais loin de la référence', 'Des mesures étalées, presque toutes au-dessus de la référence'],
        expl: 'Les durées s’étalent sur plus de 0,1 s, de part et d’autre de 0,452 s : la dispersion est grande, mais elle n’est pas décalée d’un côté.',
        indice: 'Regardez la largeur de l’histogramme, puis sa position par rapport à la ligne verte.' } },
    { id: 'p3-stats1', titre: 'Moyenne et écart-type',
      texte: <>L’outil (tableur) calcule la moyenne x̄ et l’écart-type expérimental s des 20 mesures de la méthode 1 : <strong>x̄ = {f4(M1.m)}{NB}s</strong> et <strong>s = {f3(M1.s)}{NB}s</strong>. La moyenne indique où se place la série ; l’écart-type chiffre sa dispersion.</>,
      tache: { type: 'qcm', q: 'Que vaudrait s si toutes les mesures étaient identiques ?', ordreFixe: true, bonne: 0,
        options: ['0 s : aucune dispersion', '0,452 s, la valeur de référence', 'La moyenne x̄ des mesures', 'Il serait impossible à calculer'],
        expl: 's mesure l’écart des mesures à leur moyenne : si elles sont toutes égales, chaque écart est nul, donc s = 0. Plus s est petit, plus la méthode est fidèle.',
        indice: 's chiffre les écarts des mesures à leur moyenne.' } },
    { id: 'p3-serie2', titre: '20 mesures avec la méthode 2',
      texte: <>On refait 20 mesures indépendantes avec la méthode 2 (électroaimant, chronomètre électronique au millième, capteur de choc). Son histogramme se place sous le premier, sur le même axe.</>,
      tache: { type: 'action', ok: vus3.m2, label: 'Faire les 20 mesures de la méthode 2', faire: () => setVus3(v => ({ ...v, m2: true })) } },
    { id: 'p3-fidele', titre: 'Quelle méthode est la plus fidèle ?',
      texte: <>Méthode 1 : x̄ = {f4(M1.m)}{NB}s, s = {f3(M1.s)}{NB}s. Méthode 2 : x̄ = {f4(M2.m)}{NB}s, s = {f3(M2.s)}{NB}s.</>,
      tache: { type: 'qcm', q: 'Quelle méthode est la plus fidèle ?', ordreFixe: true, bonne: 3,
        options: ['La méthode 1 : sa moyenne est plus proche de 0,452 s', 'Les deux : elles ont le même nombre de mesures', 'La méthode 1 : ses mesures couvrent la référence', 'La méthode 2 : son histogramme est très étroit'],
        expl: 'La fidélité se lit sur la dispersion : l’écart-type de la méthode 2 est environ 17 fois plus petit, son histogramme tient dans une seule classe. La méthode 2 est bien plus fidèle.',
        indice: 'Fidélité : comparez les largeurs des histogrammes, ou les écarts-types.' } },
    { id: 'p3-juste', titre: 'Quelle méthode est la plus juste ?',
      retenirTitre: 'Comparer deux méthodes', retenir: <><CarteDeuxMethodes/><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Fidélité : histogramme étroit, s petit.</li><li>Justesse : moyenne proche de la référence.</li></ul></>,
      texte: <>Référence : 0,452{NB}s. Méthode 1 : x̄ = {f4(M1.m)}{NB}s. Méthode 2 : x̄ = {f4(M2.m)}{NB}s : toutes ses mesures sont au-dessus de la référence.</>,
      tache: { type: 'qcm', q: 'Que dire de la justesse des deux méthodes ?', ordreFixe: true, bonne: 0,
        options: ['La méthode 1 est juste ; la 2 est décalée', 'La méthode 2 est juste, car elle est fidèle', 'La méthode 1 est fausse : ses mesures sont très dispersées', 'Aucune n’est juste : aucune moyenne ne vaut 0,452'],
        expl: 'La moyenne de la méthode 1 est proche de la référence (écart de 0,0025 s, petit devant sa dispersion) : elle est juste. La méthode 2 est fidèle mais décalée de 0,013 s : elle n’est pas juste. Fidélité et justesse sont deux qualités différentes.',
        indice: 'Comparez chaque moyenne à 0,452 s, en tenant compte de la largeur de chaque histogramme.' } },
    { id: 'p3-compat', titre: 'Le décalage est-il significatif ?',
      texte: <>Pour la méthode 2 : x̄ = {f4(M2.m)}{NB}s, s = {f3(M2.s)}{NB}s, n = 20 mesures, donc u(x̄) = <Frac haut="s" bas="√n"/> = {nb(M2.u, 5)}{NB}s. On compare l’écart |x̄ − 0,452| à u(x̄).</>,
      tache: { type: 'num', q: 'Rapport écart / u(x̄) pour la méthode 2', unite: '', vrai: V_M2.rapport, tol: 0.08, affiche: v => nb(v, 0), cs: 2,
        calcul: () => [`Écart = |${f4(M2.m)} − 0,452| = ${f4(V_M2.ecart)} s.`, `Rapport = frac(${f4(V_M2.ecart)}|${nb(M2.u, 5)}) ≈ ${nb(V_M2.rapport, 0)}.`],
        pieges: [[V_M2.ecart, 'C’est l’écart : divisez-le par u(x̄).']],
        expl: `Rapport ≈ ${nb(V_M2.rapport, 0)} : l’écart vaut près de 30 fois l’incertitude-type, bien plus que 2.`, indice: 'Rapport = frac(|x̄ − 0,452||u(x̄)).' } },
    { id: 'p3-cause', titre: 'D’où vient le décalage ?',
      texte: <>Le résultat de la méthode 2 n’est pas compatible avec la référence (rapport ≈ {nb(V_M2.rapport, 0)}, bien plus que 2), alors que ses mesures sont très peu dispersées. Pour la méthode 1, le rapport vaut {nb(V_M1.rapport, 1)} : compatible.</>,
      tache: { type: 'qcm', q: 'Quelle cause explique le décalage de la méthode 2 ?', ordreFixe: true, bonne: 1,
        options: ['Le temps de réaction de l’élève qui lit l’écran du chronomètre', 'Le chronomètre démarre avant que la bille ne tombe', 'Le hasard : il faudrait faire plus de mesures', 'La résolution du chronomètre, au millième'],
        expl: 'Quand on coupe le courant, l’aimant garde un peu d’aimantation et retient la bille un court instant : le chronomètre démarre avant la chute réelle. Ce retard est le même à chaque essai : c’est une erreur systématique. Faire plus de mesures ne la corrige pas.',
        indice: 'Un décalage identique à chaque essai : il vient du dispositif, pas du hasard.' } },
    { id: 'p3-choix', titre: 'Quelle méthode retenir ?',
      texte: <>On réduit le courant de l’électroaimant au minimum qui tient la bille : l’aimantation résiduelle devient négligeable et le décalage disparaît, la dispersion reste aussi faible.</>,
      tache: { type: 'qcm', q: 'Quelle méthode retenir pour mesurer cette durée ?', ordreFixe: true, bonne: 2,
        options: ['La méthode 1 : elle est juste dès le départ', 'La méthode 1 avec plus de mesures, pour gagner en fidélité', 'La méthode 2 corrigée : juste et fidèle', 'Les deux : on fait la moyenne de leurs résultats'],
        expl: 'Corrigée de son erreur systématique, la méthode 2 est à la fois juste et fidèle : c’est la meilleure. La méthode 1 reste peu fidèle ; moyenner les deux méthodes mélangerait une série décalée et une série dispersée.',
        indice: 'On cherche une méthode juste ET fidèle.' } },
    { id: 'p3-bilan', titre: 'Le bilan du parcours 3',
      texte: <>Vous savez identifier les principales sources d’erreurs d’une mesure, exploiter des séries de mesures indépendantes (histogramme, moyenne, écart-type) pour comparer deux méthodes en justesse et en fidélité, et repérer une erreur systématique en comparant à une valeur de référence.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : parc === 2 ? ETAPES2 : ETAPES3;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(t === 'ab' ? tirageAB() : tirageNB());
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 3
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button><button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  // ---------- scènes ----------
  const dejaMoy = ['ecartype', 'incertitude', 'n', 'resultat', 'ecart', 'verdict', 'justesse'].includes(idE);
  const sceneP1 = () => {
    if (idE === 'bilan1') return null;
    const serieB = idE === 'serieB' || idE === 'compatB';
    const vals = idE === 'lectures' ? M.SERIE_A.slice(0, nLect) : serieB ? M.SERIE_B : M.SERIE_A;
    const refVisible = ['justesse', 'serieB', 'ecart', 'verdict', 'compatB'].includes(idE);
    return (
      <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        {idE === 'lectures' && <div style={{ ...styleBoite, padding: 8 }}>
          <PhMetreScene lecture={nLect > 0 ? M.SERIE_A[nLect - 1] : null} k={nLect} n={8}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 6 }}>
            <button onClick={() => setNLect(k => Math.min(8, k + 1))} disabled={nLect >= 8} style={styleBouton(nLect < 8, BLEU)}>Lire la mesure suivante</button>
            <button onClick={() => setNLect(8)} disabled={nLect >= 8} style={styleBouton(false)}>Tout lire</button>
            {nLect > 0 && <button onClick={() => setNLect(0)} style={styleBouton(false)}>Recommencer</button>}
          </div>
        </div>}
        <div style={{ ...styleBoite, padding: 6 }}>
          <DroitePoints valeurs={vals} lo={3.9} hi={4.12} pas={0.05} q={0.01} vref={refVisible ? M.REF_PH : null} moy={dejaMoy && !serieB ? A.m : null} montreMoy={dejaMoy && !serieB} unite="pH" aria={`Axe gradué de 3,90 à 4,12 avec ${vals.length} lectures de pH${refVisible ? ' et la valeur de référence 4,00' : ''}.`}/>
        </div>
      </div>);
  };

  const sceneP3 = () => {
    if (idE === 'p3-bilan') return <div style={{ ...styleBoite, padding: 6 }}><CarteDeuxMethodes/></div>;
    const i3 = ETAPES3.findIndex(e => e.id === idE);
    const v1 = vus3.m1 || i3 > 1, v2 = vus3.m2 || i3 > 4;
    return (
      <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        {(i3 <= 1 || idE === 'p3-serie2' || idE === 'p3-cause' || idE === 'p3-choix') && <div style={{ ...styleBoite, padding: 6 }}><ChuteScene methode={idE === 'p3-situation' ? 0 : i3 <= 1 ? 1 : 2} affiche1={v1 ? M.SERIE_M1[M.SERIE_M1.length - 1] : null} affiche2={v2 ? M.SERIE_M2[M.SERIE_M2.length - 1] : null}/></div>}
        {v1 && <div style={{ ...styleBoite, padding: 6 }}><HistoDeux s1={M.SERIE_M1} s2={v2 ? M.SERIE_M2 : []} vref={i3 >= 2 ? M.CHUTE.ref : null} montreMoy={i3 >= 3}/></div>}
      </div>);
  };
  const sceneP2 = () => {
    if (idE === 'bilan2' || idE === 'choix') return null;
    if (idE === 'resolution') return <div style={{ ...styleBoite, padding: 6 }}><PipetteScene V={7.4} d={0.1}/></div>;
    const cal2 = idE === 'calibre' || idE === 'choixcalibre';
    return (
      <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        {['notice', 'a', 'calibre', 'choixcalibre', 'calculU'].includes(idE) && <div style={{ ...styleBoite, padding: 6 }}><ConductimetreScene L={cal2 ? 146 : CA.L} calibre={cal2 ? 2000 : 200} q={cal2 ? 1 : 0.1}/></div>}
        {['loi', 'u', 'compat'].includes(idE) && <div style={{ ...styleBoite, padding: 6 }}><IntervalleNotice L={CA.L} a={aCond} u={idE === 'compat' ? uCond : null} montreU={idE === 'compat'} unite="µS/cm" dec={1}/></div>}
      </div>);
  };

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Mesures indépendantes</strong> : les lectures d’une série sont faites dans les mêmes conditions, sans influence les unes sur les autres. Les séries de cette simulation sont fabriquées par ordinateur (tirage pseudo-aléatoire de loi normale, lectures arrondies au centième) ; la formule u = s/√n n’exige pas que les lectures suivent une loi normale.</li>
      <li><strong>Type A</strong> : s est l’écart-type expérimental (division par n − 1) et u(x̄) = s/√n, pour n ≥ 2. Avec très peu de lectures (3 à 5), s est lui-même très mal connu : u(x̄) est alors peu fiable.</li>
      <li><strong>Type B, notice</strong> : « ± (p % de la lecture + n digits) » donne la demi-étendue a = p/100 × lecture + n × (valeur d’un digit). En l’absence d’autre information, on suppose toutes les valeurs de l’intervalle également possibles (loi uniforme), d’où u = a/√3 ≈ 0,58 a. Une autre loi donnerait un autre diviseur.</li>
      <li><strong>Lecture d’une graduation</strong> : on prend une demi-graduation pour demi-étendue, a = d/2, loi uniforme : u = d/(2√3).</li>
      <li><strong>Verrerie jaugée</strong> (exercices) : la tolérance gravée par le fabricant (par exemple ± 0,03 mL) est prise comme demi-étendue, loi uniforme : u = tolérance divisée par √3. Elle vaut à la température d’étalonnage (souvent 20 °C) ; les erreurs de manipulation (ménisque, écoulement) s’y ajoutent et s’évaluent par une série répétée (type A).</li>
      <li><strong>Choix d’un instrument</strong> (exercices) : on compare la résolution, l’étendue de mesure et le temps de réponse au cahier des charges ; un temps de réponse doit rester court devant la durée entre deux relevés.</li>
      <li><strong>Valeur de référence</strong> : supposée exacte (son incertitude est négligée devant celle de la mesure).</li>
      <li><strong>Compatibilité</strong> (convention de cette simulation) : un résultat est compatible avec la référence si |x̄ − x<sub>réf</sub>| &lt; 2 u. Ce seuil est une convention ; certains documents emploient un autre critère.</li>
      <li><strong>Parcours 3, durée de chute</strong> : valeurs inventées. La référence (caméra rapide, image par image) est supposée exacte. Le retard au lâcher de l’électroaimant (aimantation résiduelle, ici 0,013 s) est le même à chaque essai : erreur systématique. Les séries sont fabriquées par ordinateur (loi normale), avec des mesures indépendantes ; un histogramme range les mesures par classes de 0,01 s.</li>
      <li><strong>Écriture du résultat</strong> : règle de la classe, la même qu’à la simulation « Écrire un résultat avec son incertitude-type ». u s’écrit avec 2 chiffres significatifs si son premier chiffre est 1, 2, 3 ou 4, avec 1 seul s’il est 5, 6, 7, 8 ou 9 (arrondi au plus proche) ; x̄ est arrondie au même rang décimal. D’autres conventions existent.</li>
    </ul>);
  const panneauHypo = <div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>;

  // ---------- défis ----------
  const verifierAB = () => { const d = defi, Q = questionsAB(d), tout = Q.every(q => q.juste(d.reps)); setDefi(v => ({ ...v, verifie: true })); noterAB(tout); };
  const verifierNB = () => { const d = defi, Q = questionsNB(d), tout = Q.every(q => q.juste(d.reps)); setDefi(v => ({ ...v, verifie: true })); noterNB(tout); };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['ab', 'Compatible ou non ?'], ['nb', 'Cahier des charges d’une notice']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'ab' ? <DefiAB d={defi} setDefi={setDefi} verifier={verifierAB} vue={vueAB}/> : <DefiNB d={defi} setDefi={setDefi} verifier={verifierNB} vue={vueNB}/>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'ab'
    ? <DroitePoints valeurs={defi.serie} lo={defi.lo} hi={defi.hi} pas={0.05} q={0.01} vref={defi.ref} unite="pH" aria={`Axe gradué avec ${defi.serie.length} lectures de pH et la valeur certifiée ${nb(defi.ref, 2)}.`}/>
    : <ConductimetreScene L={defi.L} calibre={200} q={0.1}/>);

  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Réglez le défaut de justesse à 0 et tirez plusieurs séries : la référence reste-t-elle dans la bande moyenne ± 2 u ? Que se passe-t-il quand n augmente ?</li>
        <li>Gardez un défaut de justesse de 0,05 et augmentez n jusqu’à 100 : u diminue, mais le résultat devient-il compatible avec la référence ?</li>
        <li>Doublez la dispersion : par combien faut-il multiplier n pour retrouver la même incertitude-type ?</li>
        <li>Notice : comparez les calibres 0–200 et 0–2000 pour une même lecture. Lequel donne la plus petite incertitude ?</li>
        <li>Pipette : comparez des graduations de 0,1 mL et de 1 mL : comment change u ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Fidélité : lectures peu dispersées (s petit). Justesse : moyenne proche de la référence. Une erreur systématique décale la moyenne et ne disparaît pas en répétant les mesures.</li>
        <li>Type A : u(x̄) = frac(s|√n) ; pour diviser u par 2, il faut 4 fois plus de lectures.</li>
        <li>Type B : a = frac(p|100) × lecture + n × (digit), u = frac(a|√3) (loi uniforme) ; lecture d’une graduation : u = frac(d|2√3).</li>
        <li>Compatibilité (critère retenu) : |x̄ − x_réf| &lt; 2 u. Résultat : x̄ ± u, u à 1 ou 2 chiffres significatifs (règle de la classe).</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .jfi-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .jfi-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); }
        @media (max-width: 900px) { .jfi-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .jfi-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .jfi-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Mesurer et évaluer l’incertitude</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une mesure n’est jamais exacte : on l’accompagne d’une <strong>incertitude-type</strong>. Deux façons de l’évaluer : à partir d’une <strong>série de mesures</strong> (type A) ou à partir de la <strong>notice</strong> de l’appareil (type B), puis on compare à une valeur de référence.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Séries de mesures'], [2, '2. Lire une notice'], [3, '3. Comparer deux méthodes']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2, g3][k - 1].etape > 0 ? ` (étape ${[g1, g2, g3][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`jfi-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={3} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'ab' ? suiviAB : suiviNB}/></div>}</div> : null}
        <div>
          {enGuide && parc === 1 && sceneP1()}
          {enGuide && parc === 2 && sceneP2()}
          {enGuide && parc === 3 && sceneP3()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div><Exploration ex={ex} setEx={setEx} ouv={ouv} setOuv={setOuv}/><ExploMethodes/><div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div></div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}

// ---------- défis : tirages ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
function tirageAB() {
  for (let i = 0; i < 400; i++) {
    const ref = tire([4.00, 7.00, 9.18]), n = tire([8, 10]), sigma = tire([0.02, 0.03, 0.04]), biais = tire([0, 0, 0.01, 0.03, 0.05, 0.08]) * tire([1, -1]), graine = 1 + Math.floor(Math.random() * 9999);
    const serie = M.serie({ ref, biais, sigma, n, q: 0.01, graine }), st = M.stats(serie), r = Math.abs(st.m - ref) / st.u;
    if (st.s >= 0.012 && (r <= 1.2 || r >= 3)) return { genre: 'ab', ref, serie, lo: Math.round((ref - 0.2) * 100) / 100, hi: Math.round((ref + 0.2) * 100) / 100, st, rap: r, reps: {}, verifie: false, solution: false };
  }
  const serie = M.SERIE_A; return { genre: 'ab', ref: M.REF_PH, serie, lo: 3.9, hi: 4.12, st: A, rap: (A.m - M.REF_PH) / A.u, reps: {}, verifie: false, solution: false };
}
function questionsAB(d) {
  const st = d.st, nn = d.serie.length;
  return [
    { id: 'm', q: 'Moyenne x̄ des lectures', unite: 'pH', vrai: st.m, juste: r => dansRel(M.lireNb(r.m), st.m, 0, 0.002), pieges: [[d.serie.reduce((a, b) => a + b, 0), 'C’est la somme des lectures : divisez-la par n.']],
      indice: 'x̄ = somme des lectures divisée par n.', detail: `x̄ = frac(somme|n) = ${nb(st.m, 4)} (n = ${nn}).` },
    { id: 's', q: 'Écart-type expérimental s', unite: 'pH', vrai: st.s, juste: r => dansRel(M.lireNb(r.s), st.s, 0.06, 0.002), pieges: [[st.s * Math.sqrt((nn - 1) / nn), 'Vous avez divisé par n : l’écart-type expérimental divise par n − 1 (touche σₙ₋₁).']],
      indice: 'Mode statistiques de la calculatrice : touche σₙ₋₁ (ou sₓ).', detail: `s = ${nb(st.s, 4)} (division par n − 1).` },
    { id: 'u', q: 'Incertitude-type u(x̄) de la moyenne', unite: 'pH', vrai: st.u, juste: r => dansRel(M.lireNb(r.u), st.u, 0.08, 0.0005), pieges: [[st.s, 'C’est s : divisez-le par √n.'], [st.s / nn, 'Vous avez divisé par n : le diviseur est √n.']],
      indice: 'u(x̄) = frac(s|√n).', detail: `u(x̄) = frac(s|√n) = frac(${nb(st.s, 4)}|√${nn}) = ${nb(st.u, 4)}.` },
    { id: 'R', q: 'Rapport écart / u(x̄)', unite: '', vrai: d.rap, juste: r => dansRel(M.lireNb(r.R), d.rap, 0.12, 0.4), pieges: [[Math.abs(st.m - d.ref), 'C’est l’écart : divisez-le par u(x̄).']],
      indice: 'Écart = |x̄ − x_réf| ; rapport = frac(écart|u(x̄)).', detail: `Écart = |${nb(st.m, 3)} − ${nb(d.ref, 2)}| = ${nb(Math.abs(st.m - d.ref), 3)} ; rapport = frac(${nb(Math.abs(st.m - d.ref), 3)}|${nb(st.u, 4)}) = ${nb(d.rap, 1)}.` },
  ];
}
function tirageNB() {
  for (let i = 0; i < 400; i++) {
    const L = Math.round((70 + Math.random() * 120) * 10) / 10, pc = tire([0.5, 1, 1.5, 2]), nd = tire([1, 2, 3]), cible = tire([0.6, 0.8, 1, 1.2, 1.5, 2]);
    const a = M.demiEtendueNotice(L, pc, nd, 0.1), u = M.uTypeB(a), pmax = 100 * (Math.sqrt(3) * cible - nd * 0.1) / L;
    if (Math.abs(u - cible) / cible > 0.12 && pmax > 0.15) return { genre: 'nb', L, pc, nd, cible, a, u, pmax, reps: {}, verifie: false, solution: false };
  }
  return { genre: 'nb', L: 146.3, pc: 1.5, nd: 2, cible: 1, a: aCond, u: uCond, pmax: 100 * (Math.sqrt(3) - 0.2) / 146.3, reps: {}, verifie: false, solution: false };
}
function questionsNB(d) {
  const ok = d.u <= d.cible;
  return [
    { id: 'a', q: 'Demi-étendue a de la notice', unite: 'µS/cm', vrai: d.a, juste: r => dansRel(M.lireNb(r.a), d.a, 0.03), pieges: [[d.pc / 100 * d.L, 'Vous avez oublié les digits : ajoutez n × 0,1 µS/cm.']],
      indice: 'a = frac(p|100) × lecture + n × (valeur d’un digit).', detail: `a = frac(${nb(d.pc, 1)}|100) × ${nb(d.L, 1)} + ${d.nd} × 0,1 = ${nb(d.a, 2)} µS/cm.` },
    { id: 'u', q: 'Incertitude-type u de la mesure', unite: 'µS/cm', vrai: d.u, juste: r => dansRel(M.lireNb(r.u), d.u, 0.04), pieges: [[d.a, 'C’est la demi-étendue a : divisez-la par √3.']],
      indice: 'u = frac(a|√3) (loi uniforme).', detail: `u = frac(${nb(d.a, 2)}|√3) = ${nb(d.u, 2)} µS/cm.` },
    { id: 'v', q: `L’appareil respecte-t-il le cahier des charges (u ≤ ${nb(d.cible, 1)} µS/cm) ?`, verdict: true, vrai: ok, juste: r => r.v === (ok ? 'oui' : 'non'), pieges: [],
      indice: 'Comparez votre valeur de u à la valeur imposée.', detail: `u = ${nb(d.u, 2)} ${ok ? '≤' : '>'} ${nb(d.cible, 1)} : ${ok ? 'oui' : 'non'}.` },
    { id: 'p', q: 'Valeur maximale de p (en %) pour respecter le cahier des charges, avec le même nombre de digits', unite: '%', vrai: d.pmax, juste: r => dansRel(M.lireNb(r.p), d.pmax, 0.06, 0.03), pieges: [],
      indice: 'u ≤ cible équivaut à a ≤ √3 × cible ; isolez p dans a = frac(p|100) × L + n × 0,1.', detail: `a ≤ √3 × ${nb(d.cible, 1)} = ${nb(Math.sqrt(3) * d.cible, 2)} ; p ≤ frac(100 × (${nb(Math.sqrt(3) * d.cible, 2)} − ${d.nd} × 0,1)|${nb(d.L, 1)}) = ${nb(d.pmax, 2)} %.` },
  ];
}
function Defi({ d, setDefi, verifier, vue, titre, intro, rappel }) {
  const Q = d.genre === 'ab' ? questionsAB(d) : questionsNB(d);
  const retour = q => { const r = d.reps[q.id]; if (q.verdict) return 'Réponse à revoir : comparez la valeur calculée au critère de l’énoncé.'; const x = M.lireNb(r); if (!isFinite(x)) return 'Écrivez un nombre (la virgule est acceptée).'; const p = q.pieges.find(([v]) => isFinite(v) && dansRel(x, v, 0.04, 1e-9)); return p ? p[1] : `Votre valeur est trop ${x < q.vrai ? 'petite' : 'grande'}. Refaites le calcul avec les données de l’énoncé et gardez des valeurs précises dans les calculs intermédiaires.`; };
  const maj = (id, v) => setDefi(x => ({ ...x, verifie: false, reps: { ...x.reps, [id]: v } }));
  return (<>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{titre}</div>
    <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55, marginBottom: 8 }}>{intro}<div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 4 }}>{rappel}</div></div>
    {Q.map((q, k) => { const ok = d.verifie && q.juste(d.reps); return (
      <div key={q.id} style={{ borderLeft: `3px solid ${d.verifie ? (ok ? '#16a34a' : '#dc2626') : KIT.bord}`, paddingLeft: 8, marginBottom: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{k + 1}. {avecIndices(q.q)}</div>
        <IndiceDefi cache={ok}>{avecIndices(q.indice)}</IndiceDefi>
        {q.verdict ? <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>{[['oui', 'Oui'], ['non', 'Non']].map(([v, n]) => <button key={v} onClick={() => maj(q.id, v)} aria-pressed={d.reps[q.id] === v} style={stylePetitBouton(d.reps[q.id] === v, BLEU)}>{n}</button>)}{d.verifie && <span>{ok ? <Pic n="ok"/> : <Pic n="ko"/>}</span>}</div>
          : <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input value={d.reps[q.id] || ''} placeholder="?" aria-label={`Réponse ${k + 1}`} inputMode="decimal" onChange={e => maj(q.id, e.target.value)} style={{ fontSize: 14, padding: '4px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 6, width: 110, minHeight: 36 }}/>
            <span style={{ fontSize: 13, color: KIT.txt2 }}>{q.unite}</span>{d.verifie && <span>{ok ? <Pic n="ok"/> : <Pic n="ko"/>}</span>}
          </div>}
        {d.verifie && !ok && <div style={{ fontSize: 13, color: '#9a3412', marginTop: 3, lineHeight: 1.45 }}>{avecIndices(retour(q))}</div>}
      </div>); })}
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
      <button onClick={verifier} style={styleBouton(true, '#16a34a')}>✓ Vérifier</button>
      <button onClick={() => setDefi(d.genre === 'ab' ? tirageAB() : tirageNB())} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      <VoirSolution visible={!Q.every(q => q.juste(d.reps)) && !d.solution} onClick={() => { vue(); setDefi(x => ({ ...x, solution: true })); }}/>
    </div>
    {d.solution && <BoiteSolution>{Q.map(q => <div key={q.id}>{avecIndices(q.detail)}</div>)}<div style={{ marginTop: 4, color: KIT.txt2 }}>Hypothèses : lectures indépendantes, référence supposée exacte, loi uniforme pour l’intervalle d’une notice, critère de compatibilité écart &lt; 2 u.</div></BoiteSolution>}
  </>);
}
function DefiAB(p) {
  const d = p.d;
  return <Defi {...p} titre="Défi : compatible ou non ?" intro={<>Un pH-mètre est plongé dans un tampon de pH certifié <strong>{nb(d.ref, 2)}</strong>. Les {d.serie.length} lectures sont : {d.serie.map(v => nb(v, 2)).join(' ; ')}. Donnez x̄ à 0,001 près, s et u(x̄) avec 2 chiffres significatifs.</>}
    rappel="Rappels : u(x̄) = s/√n ; le résultat est compatible avec la référence si l’écart est inférieur à 2 u. Le rapport écart / u(x̄) se calcule avec vos valeurs. Dans la dernière question, indiquez si le résultat est compatible : écart < 2 u." />;
}
function DefiNB(p) {
  const d = p.d;
  return <Defi {...p} titre="Défi : cahier des charges d’une notice" intro={<>Un conductimètre affiche <strong>{nb(d.L, 1)} µS/cm</strong> ; sa notice annonce <strong>± ({nb(d.pc, 1)} % de la lecture + {d.nd} digit{d.nd > 1 ? 's' : ''})</strong>, un digit valant 0,1 µS/cm. On suppose une loi uniforme. Cahier des charges : <strong>u ≤ {nb(d.cible, 1)} µS/cm</strong>. Donnez vos résultats avec 3 chiffres significatifs.</>}
    rappel="Rappels : a = p/100 × lecture + n × (valeur d’un digit) ; u = a/√3." />;
}

// ---------- exploration ----------
function Exploration({ ex, setEx, ouv, setOuv }) {
  const set = (k, v) => setEx(e => ({ ...e, [k]: v }));
  const REFX = 7.0;
  const serie = useMemo(() => M.serie({ ref: REFX, biais: ex.biais, sigma: ex.sigma, n: ex.n, q: 0.01, graine: ex.graine }), [ex.biais, ex.sigma, ex.n, ex.graine]);
  const k = useRevele(ex.n, `${ex.biais}-${ex.sigma}-${ex.n}-${ex.graine}`);
  const vus = serie.slice(0, k), st = k >= 2 ? M.stats(vus) : null;
  const us = useMemo(() => serie.slice(1).map((_, i) => M.uMoyenne(serie.slice(0, i + 2))).slice(0, Math.max(0, k - 1)), [serie, k]);
  const comp = st ? M.verdict(st.m, REFX, st.u) : null;
  const q = ex.cal === '200' ? 0.1 : 1, Lc = Math.round(ex.L / q) * q, aN = M.demiEtendueNotice(Lc, ex.pc, ex.nd, q), uN = M.uTypeB(aN), cN = M.verdict(Lc, 147.0, uN);
  const uP = M.uLecture(ex.d);
  return (
    <div className="jfi-ex">
      <div style={{ ...styleBoite, padding: 8 }}>
        <Section titre={`Série · défaut de justesse ${nb(ex.biais, 2)}, dispersion ${nb(ex.sigma, 2)}, n = ${ex.n}`} ouvert={ouv.serie} onBascule={() => setOuv(o => ({ ...o, serie: !o.serie }))}>
          <div style={{ fontSize: 13, color: KIT.txt2, marginBottom: 6 }}>Un pH-mètre mesure un tampon de pH certifié 7,00. Réglez ses défauts, puis regardez les lectures arriver.</div>
          <Curseur nom="Défaut de justesse (décalage de toutes les lectures)" valeur={ex.biais} onChange={v => set('biais', v)} min={-0.1} max={0.1} pas={0.01} unite="pH" decimales={2} couleur="#ea580c"/>
          <Curseur nom="Dispersion des lectures" valeur={ex.sigma} onChange={v => set('sigma', v)} min={0.01} max={0.1} pas={0.01} unite="pH" decimales={2} couleur="#6d28d9"/>
          <Curseur nom="Nombre de lectures n" valeur={ex.n} onChange={v => set('n', v)} min={2} max={100} pas={1} couleur="#0369a1"/>
          <button onClick={() => set('graine', ex.graine + 1)} style={styleBouton(true, BLEU)}><Pic n="refresh"/>Tirer une nouvelle série</button>
        </Section>
        <div style={{ marginTop: 8 }}><Section titre={`Notice d’un conductimètre · ${nb(ex.pc, 1)} % + ${ex.nd} digit${ex.nd > 1 ? 's' : ''}, calibre 0 à ${ex.cal}`} ouvert={ouv.notice} onBascule={() => setOuv(o => ({ ...o, notice: !o.notice }))}>
          <div style={{ fontSize: 13, color: KIT.txt2, marginBottom: 6 }}>Solution étalon certifiée à 147,0 µS/cm. Réglez la lecture et la notice : l’intervalle garanti et l’incertitude-type changent.</div>
          <Curseur nom="Valeur lue" valeur={ex.L} onChange={v => set('L', v)} min={130} max={165} pas={0.1} unite="µS/cm" decimales={1} couleur="#0369a1"/>
          <Menu nom="Part proportionnelle à la lecture" valeur={String(ex.pc)} onChange={v => set('pc', Number(v))} options={[['0.5', '0,5 %'], ['1', '1 %'], ['1.5', '1,5 %'], ['2', '2 %'], ['3', '3 %']]}/>
          <Menu nom="Nombre de digits" valeur={String(ex.nd)} onChange={v => set('nd', Number(v))} options={[1, 2, 3, 4, 5].map(v => [String(v), `${v} digit${v > 1 ? 's' : ''}`])}/>
          <Menu nom="Calibre" valeur={ex.cal} onChange={v => set('cal', v)} options={[['200', '0 à 200 µS/cm (digit 0,1)'], ['2000', '0 à 2000 µS/cm (digit 1)']]} aide="Le calibre change la valeur d’un digit, donc la demi-étendue."/>
        </Section></div>
        <div style={{ marginTop: 8 }}><Section titre={`Lecture d’une graduation · d = ${nb(ex.d, 1)} mL`} ouvert={ouv.pipette} onBascule={() => setOuv(o => ({ ...o, pipette: !o.pipette }))}>
          <Curseur nom="Volume lu" valeur={ex.Vp} onChange={v => set('Vp', v)} min={0.5} max={9.5} pas={0.1} unite="mL" decimales={1} couleur="#0369a1"/>
          <Menu nom="Écart d entre deux graduations" valeur={String(ex.d)} onChange={v => set('d', Number(v))} options={[['0.1', '0,1 mL'], ['0.2', '0,2 mL'], ['0.5', '0,5 mL'], ['1', '1 mL']]}/>
        </Section></div>
      </div>
      <div>
        <div style={{ ...styleBoite, padding: 6 }}>
          <HistoSerie valeurs={vus} lo={6.8} hi={7.2} q={0.01} vref={REFX} moy={st ? st.m : null} u={st ? st.u : null} montreBande={!!st && k >= ex.n}/>
          <div style={{ fontSize: 13, color: KIT.txt2, margin: '2px 6px' }}>La bande violette (moyenne ± 2 u) apparaît quand toutes les lectures sont arrivées.</div>
          {st && <Puces items={[['Lectures', `${k} sur ${ex.n}`, '#0369a1'], ['Moyenne', nb(st.m, 3), '#ea580c'], ['Écart-type s', nb(st.s, 3), '#6d28d9'], ['u(x̄)', nb(st.u, 4), '#dc2626'], ['Écart / u', nb(comp.rapport, 1), '#475569'], ['Verdict', k >= ex.n ? (comp.ok ? 'compatible' : 'non compatible') : '…', k >= ex.n ? (comp.ok ? '#15803d' : '#dc2626') : '#94a3b8']]}/>}
        </div>
        <div style={{ ...styleBoite, padding: 6, marginTop: 10 }}>
          <CourbeUn us={us} N={ex.n} sigma={ex.sigma}/>
          <div style={{ fontSize: 13, color: KIT.txt2, margin: '2px 6px' }}>Chaque point est l’incertitude-type de la moyenne des n premières lectures : elle diminue lentement quand n augmente.</div>
        </div>
        {ouv.notice && <div style={{ ...styleBoite, padding: 6, marginTop: 10 }}>
          <IntervalleNotice L={Lc} a={aN} u={uN} vref={147.0} montreU montreRef unite="µS/cm" dec={ex.cal === '200' ? 1 : 0}/>
          <Puces items={[['a', `${nb(aN, 2)}${NB}µS/cm`, '#6d28d9'], ['u', `${nb(uN, 2)}${NB}µS/cm`, '#dc2626'], ['Écart / u', nb(cN.rapport, 1), '#475569'], ['Verdict', cN.ok ? 'compatible' : 'non compatible', cN.ok ? '#15803d' : '#dc2626']]}/>
        </div>}
        {ouv.pipette && <div style={{ ...styleBoite, padding: 6, marginTop: 10 }}>
          <PipetteScene V={ex.Vp} d={ex.d}/>
          <Puces items={[['Demi-graduation a', `${nb(ex.d / 2, 3)}${NB}mL`, '#6d28d9'], ['u', `${nb(uP, 3)}${NB}mL`, '#dc2626']]}/>
        </div>}
      </div>
    </div>);
}

// exploration ajoutée (18 déc. 2026, parcours 3) : deux méthodes de chronométrage d'une chute, séries tirées à la demande
function ExploMethodes() {
  const [ouvert, setOuvert] = useState(false), [n, setN] = useState(20), [regle, setRegle] = useState(false), [graine, setGraine] = useState(1);
  const s1 = useMemo(() => M.serie({ ...M.CHUTE.m1, n, graine: graine * 2 + 101 }), [n, graine]);
  const s2 = useMemo(() => M.serie({ ...M.CHUTE.m2, biais: regle ? 0 : M.CHUTE.m2.biais, n, graine: graine * 2 + 102 }), [n, graine, regle]);
  const a = M.stats(s1), b = M.stats(s2);
  return (
    <div style={{ ...styleBoite, maxWidth: 920, margin: '10px auto 0' }}>
      <Section titre={`Comparer deux méthodes · durée de chute, ${n} mesures par méthode${regle ? ', électroaimant réglé' : ''}`} ouvert={ouvert} onBascule={() => setOuvert(o => !o)}>
        <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>Une bille tombe de 1,00 m (référence : 0,452 s). Méthode 1 : chronomètre à main ; méthode 2 : électroaimant et capteur de choc.</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
          <Menu nom="Nombre de mesures par méthode" valeur={String(n)} onChange={v => setN(Number(v))} options={[['10', '10'], ['20', '20'], ['100', '100']]}/>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, color: KIT.txt, minHeight: 42 }}><input type="checkbox" checked={regle} onChange={e => setRegle(e.target.checked)} style={{ width: 22, height: 22 }}/>électroaimant réglé (plus de retard au lâcher)</label>
          <button onClick={() => setGraine(g => g + 1)} style={styleBouton(true, BLEU)}><Pic n="refresh"/>Nouvelles séries</button>
        </div>
        <HistoDeux s1={s1} s2={s2} vref={M.CHUTE.ref} montreMoy/>
        <Puces items={[['Méthode 1', `x̄ = ${nb(a.m, 3)} s ; s = ${nb(a.s, 3)} s`, '#ea580c'], ['Méthode 2', `x̄ = ${nb(b.m, 3)} s ; s = ${nb(b.s, 3)} s`, BLEU]]}/>
      </Section>
    </div>);
}
