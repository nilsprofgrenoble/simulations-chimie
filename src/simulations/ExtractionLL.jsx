import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./ellModele";
import { AnimationExtraction } from "./EllAnimation";
import { SvgCourbePartage, SvgBilanAmpoule, SvgBarresEta, SvgContinu, SvgSechage, SvgRetenirPartage, SvgRetenirBilan, SvgRetenirFractionner, SvgRetenirSolvant, SvgRetenirApres, SvgRetenirContinu } from "./EllSchemas";

// ====================================================
// SIM 440 — « Extraction liquide-liquide : partage, extractions successives et bilan de matière »
//  (BTS Métiers de la chimie, Synthèse, chapitre « Protocoles : montages, extraction et purification »).
//  Référentiel, module « Comment concevoir, analyser et mettre en œuvre une méthode d’extraction et de purification ? » (texte exact) :
//  notions « Extraction liquide-liquide : diagramme ternaire, courbes de partage, relargage, lavage, séchage » ;
//  « Changement d’échelle : procédé d’extraction continu ou discontinu bilan de matière d’une extraction » ;
//  capacités « Réaliser le bilan de matière d’un procédé d’extraction. » ;
//  « Choisir la nature et la quantité d’un solvant d’extraction en minimisant les impacts environnementaux. » ;
//  « Adapter un protocole expérimental d’extraction liquide-liquide à l’échelle industrielle pour la conduite d’une opération d’extraction discontinue ou continue. »
//  Situation fictive : soluté E (valeurs inventées), n₀ = 10 mmol dans 100 mL d'eau, acétate d'éthyle, K = 4.
//  Notations (ordre d'apparition) : c_aq, c_org (concentrations de E à l'équilibre), K (coefficient de partage, sans unité), n₀, n_aq, n_org (quantités de E),
//  V_aq, V_org (volumes), η (rendement d'extraction, en %) ; procédé continu : Q_aq, Q_org (débits volumiques), c₀, c_R (raffinat), c_E (extrait).
//  Hypothèses : phases non miscibles (volumes inchangés), soluté dilué, courbe de partage linéaire, équilibre atteint à chaque extraction.
//  Le diagramme ternaire (miscibilité partielle) n'est pas traité ici ; il l'est pour les microémulsions (sim 246).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 440, CLE = 'ell-guide-v1';
declarerDefis(SIM_ID, [['une', 'Quel rendement, quelle quantité restante ?'], ['continu', 'Bilan d’une extraction continue']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const mmol = `${NB}mmol`, mL = `${NB}mL`, moll = `${NB}mol/L`, Lh = `${NB}L/h`;
const sig = (v, c = 3) => { if (!Number.isFinite(v) || v === 0) return nb(v, 0); const d = Math.max(0, c - 1 - Math.floor(Math.log10(Math.abs(v)))); return nb(v, d); };
// éléments MathML
const Mi = (b, i) => <msub><mi>{b}</mi><mi>{i}</mi></msub>;
const P0 = { n0: 10, K: 4, Vaq: 100, Vtot: 50, n: 1, dSolv: 0.9, nomSolv: 'acétate d’éthyle' };
const ETAS_GUIDE = [1, 2, 3, 4].map(k => M.successives({ n0: 10, K: 4, Vaq: 100, Vtot: 50, n: k }).eta);

export function SimulationExtractionLL() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviU, noterU] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, continu: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'ampoule', titre: 'Extraire un soluté de l’eau',
      texte: <>Un soluté organique <strong>E</strong> (valeurs fictives) est dissous dans <strong>100{mL}</strong> d’eau. Pour le récupérer, on l’<strong>extrait</strong> par un solvant non miscible à l’eau, l’<strong>acétate d’éthyle</strong> (densité 0,90), dans une <strong>ampoule à décanter</strong>. On verse le solvant, on agite, on laisse décanter, puis on récupère la phase organique.</>,
      tache: { type: 'qcm', q: 'Après décantation, où se trouve la phase organique ?', ordreFixe: true, bonne: 1,
        options: ['En bas, car le soluté E l’alourdit beaucoup', 'En haut : l’acétate d’éthyle est moins dense', 'Mélangée à l’eau, car on a agité', 'En bas, car le solvant a été versé en dernier dans l’ampoule'],
        expl: 'Les deux liquides ne sont pas miscibles : ils forment deux phases. La moins dense (acétate d’éthyle, densité 0,90) flotte sur l’eau (densité 1,00). Avec le dichlorométhane (densité 1,33), la phase organique serait en bas.',
        indice: 'Comparez la densité de l’acétate d’éthyle (0,90) à celle de l’eau (1,00).' } },
    { id: 'partage', titre: 'La courbe de partage',
      texte: <>Après décantation, E est présent dans les deux phases, avec des concentrations à l’équilibre <strong>c<sub>org</sub></strong> dans la phase organique et <strong>c<sub>aq</sub></strong> dans la phase aqueuse (en mol/L). En mesurant les deux pour plusieurs mélanges, on trace la <strong>courbe de partage</strong>. Ici, c’est une droite qui passe par l’origine : <Formule><msub><mi>c</mi><mi>org</mi></msub><mo>=</mo><mi>K</mi><mo>·</mo><msub><mi>c</mi><mi>aq</mi></msub></Formule> Le <strong>coefficient de partage</strong> K est sans unité ; il dépend du soluté, du solvant et de la température.</>,
      tache: { type: 'num', q: 'Lisez un point de la courbe et calculez K (sans unité).', unite: '', vrai: 4, tol: 0.1, affiche: v => nb(v, 1), cs: 2, carnet: 'K',
        calcul: ['On lit par exemple le point c_aq = 0,020 mol/L ; c_org = 0,080 mol/L.', 'K = frac(c_org|c_aq) = frac(0,080|0,020) = 4,0 (sans unité : mol/L divisés par mol/L).', 'Hypothèse : soluté dilué ; à forte concentration, la courbe de partage peut s’incurver.'],
        pieges: [[0.25, 'Le rapport est inversé : K = c_org divisée par c_aq.', 0.05], [0.08, 'C’est c_org seule : divisez par c_aq.', 0.05]],
        expl: 'K = frac(0,080|0,020) = 4,0 : à l’équilibre, E est 4 fois plus concentré dans l’acétate d’éthyle que dans l’eau.', indice: 'Prenez un point sur une ligne du quadrillage, par exemple c_aq = 0,020 mol/L, lisez c_org, puis K = frac(c_org|c_aq).' } },
    { id: 'bilan', titre: 'Le bilan de matière',
      retenirTitre: 'Coefficient de partage', retenir: <><SvgRetenirPartage/><ul style={ULS}><li>À l’équilibre : c_org = K·c_aq (soluté dilué).</li><li>K, sans unité, dépend du soluté, du solvant et de la température.</li></ul></>,
      texte: <>Au départ, toute la quantité de E, <strong>n<sub>0</sub> = 10{mmol}</strong>, est dans l’eau. Après une extraction, on note <strong>n<sub>aq</sub></strong> la quantité restée dans la phase aqueuse et <strong>n<sub>org</sub></strong> la quantité passée dans la phase organique. E ne réagit pas et ne disparaît pas.</>,
      tache: { type: 'qcm', q: 'Quel est le bilan de matière sur E ?', ordreFixe: true, bonne: 2,
        options: ['n₀ = n_org : tout E passe dans le solvant', 'n_aq = K·n_org : le coefficient de partage relie les quantités', 'n₀ = n_aq + n_org : E se répartit entre les deux phases', 'n₀ = n_aq − n_org'],
        expl: 'E est conservé : ce qui était dans l’eau se retrouve dans l’une ou l’autre phase, n₀ = n_aq + n_org. K relie des concentrations, pas des quantités : les volumes des deux phases interviennent.',
        indice: 'E ne disparaît pas : où peut-il se trouver après décantation ?' } },
    { id: 'restant', titre: 'Ce qui reste dans l’eau',
      retenirTitre: 'Bilan de matière d’une extraction', retenir: <><SvgRetenirBilan/><ul style={ULS}><li>Le soluté est conservé : n₀ = n_aq + n_org.</li><li>On l’écrit en quantités de matière, pas en concentrations.</li></ul></>,
      texte: <>On extrait avec <strong>V<sub>org</sub> = 50{mL}</strong> d’acétate d’éthyle ; la phase aqueuse a le volume <strong>V<sub>aq</sub> = 100{mL}</strong>. En combinant n<sub>0</sub> = n<sub>aq</sub> + n<sub>org</sub> et n<sub>org</sub> = c<sub>org</sub>·V<sub>org</sub> = K·<Frac haut={<>n<sub>aq</sub></>} bas={<>V<sub>aq</sub></>}/>·V<sub>org</sub>, on obtient : <Formule>{Mi('n', 'aq')}<mo>=</mo><mfrac><msub><mi>n</mi><mn>0</mn></msub><mrow><mn>1</mn><mo>+</mo><mi>K</mi><mo>·</mo><mfrac>{Mi('V', 'org')}{Mi('V', 'aq')}</mfrac></mrow></mfrac></Formule> Rappel : n<sub>0</sub> = 10{mmol} ; K = 4,0.</>,
      tache: { type: 'num', q: 'Quelle quantité de E reste dans l’eau, en mmol ?', unite: 'mmol', vrai: 10 / 3, tol: 0.02, affiche: v => nb(v, 2), cs: 2, carnet: 'n_aq',
        calcul: ['frac(V_org|V_aq) = frac(50|100) = 0,50 (sans unité) ; K·frac(V_org|V_aq) = 4,0 × 0,50 = 2,0.', 'n_aq = frac(10|1 + 2,0) = frac(10|3,0) = 3,3 mmol.', 'Hypothèses : volumes inchangés (phases non miscibles), équilibre atteint.'],
        pieges: [[20 / 3, 'C’est n_org, la quantité passée dans le solvant : on demande ce qui reste dans l’eau.', 0.02], [5, 'Il manque le « 1 + » au dénominateur.', 0.02], [2, 'Vous avez oublié le rapport des volumes : K est multiplié par frac(V_org|V_aq).', 0.02]],
        expl: 'n_aq = frac(10|1 + 4,0 × 0,50) = 3,3 mmol.', indice: 'Calculez d’abord K·frac(V_org|V_aq), ajoutez 1, puis divisez n₀ par ce nombre.' } },
    { id: 'rendement', titre: 'Le rendement d’extraction',
      texte: <>Le <strong>rendement d’extraction</strong> η est la part de E passée dans le solvant : <Formule><mi>η</mi><mo>=</mo><mfrac>{Mi('n', 'org')}<msub><mi>n</mi><mn>0</mn></msub></mfrac></Formule> (sans unité, exprimé en %). Rappel : n<sub>0</sub> = 10{mmol} ; n<sub>aq</sub> = 3,3{mmol} ; n<sub>org</sub> = n<sub>0</sub> − n<sub>aq</sub>.</>,
      tache: { type: 'num', q: 'Quel est le rendement de cette extraction, en % ?', unite: '%', vrai: 200 / 3, tol: 0.02, affiche: v => nb(v, 0), cs: 2, carnet: 'η',
        calcul: ['n_org = n₀ − n_aq = 10 − 3,3 = 6,7 mmol.', 'η = frac(6,7|10) = 0,67, soit 67 %.'],
        pieges: [[100 / 3, 'C’est la part restée dans l’eau : η concerne la part passée dans le solvant.', 0.02], [2 / 3, 'C’est la fraction ; la réponse est demandée en %.', 0.02]],
        expl: 'n_org = 10 − 3,3 = 6,7 mmol ; η = frac(6,7|10) = 67 %.', indice: 'Calculez n_org = n₀ − n_aq, divisez par n₀, puis multipliez par 100.' } },
    { id: 'deux', titre: 'Deux extractions de 25 mL',
      texte: <>Avec le <strong>même volume total</strong> de solvant (50{mL}), on fait <strong>deux extractions successives de 25{mL}</strong>, avec du solvant neuf à chaque fois. La phase aqueuse de la première extraction est extraite une seconde fois. On applique deux fois la relation : <Formule>{Mi('n', 'aq')}<mo>=</mo><mfrac><msub><mi>n</mi><mi>avant</mi></msub><mrow><mn>1</mn><mo>+</mo><mi>K</mi><mo>·</mo><mfrac>{Mi('V', 'org')}{Mi('V', 'aq')}</mfrac></mrow></mfrac></Formule> où n<sub>avant</sub> est la quantité dans l’eau avant cette extraction. Rappel : n<sub>0</sub> = 10{mmol} ; K = 4,0 ; V<sub>aq</sub> = 100{mL}.</>,
      tache: { type: 'num', q: 'Quelle quantité de E reste dans l’eau après les deux extractions, en mmol ?', unite: 'mmol', vrai: 2.5, tol: 0.02, affiche: v => nb(v, 1), cs: 2, carnet: 'n_aq (2 × 25 mL)',
        calcul: ['Pour une extraction de 25 mL : K·frac(V_org|V_aq) = 4,0 × frac(25|100) = 1,0 ; on divise par 1 + 1,0 = 2,0.', 'Après la 1re : frac(10|2,0) = 5,0 mmol. Après la 2e : frac(5,0|2,0) = 2,5 mmol.'],
        pieges: [[5, 'C’est ce qui reste après la première extraction seulement : recommencez avec 5,0 mmol.', 0.02], [10 / 3, 'C’est le résultat d’une seule extraction de 50 mL.', 0.02], [10 / 9, 'Vous avez gardé V_org = 50 mL pour chaque extraction : ici, chacune utilise 25 mL.', 0.02]],
        expl: 'Chaque extraction de 25 mL divise la quantité dans l’eau par 2,0 : 10 → 5,0 → 2,5 mmol. Le rendement est 75 %, contre 67 % en une fois.', indice: 'Calculez la quantité après la première extraction, puis utilisez-la comme n_avant pour la seconde.' } },
    { id: 'plusieurs', titre: 'Encore plus d’extractions ?',
      texte: <>Le graphique compare les rendements obtenus avec 50{mL} d’acétate d’éthyle au total, partagés en 1, 2, 3 ou 4 extractions. Rappel : 67 % en une fois, 75 % en deux fois.</>,
      tache: { type: 'qcm', q: 'Que montre le graphique quand on fractionne davantage le solvant ?', ordreFixe: true, bonne: 0,
        options: ['Le rendement augmente encore, mais de moins en moins', 'Le rendement double à chaque extraction ajoutée', 'Le rendement atteint 100 % dès 4 extractions', 'Le rendement baisse, car chaque extraction est plus petite'],
        expl: '67 %, 75 %, 78 %, 80 % : le gain diminue à chaque extraction ajoutée. Une extraction n’est jamais totale ; au-delà de 3 ou 4, chaque manipulation de plus (temps, pertes, solvant à évaporer) rapporte peu.',
        indice: 'Comparez la hauteur des barres et l’écart d’une barre à la suivante.' } },
    { id: 'volume', titre: 'Quelle quantité de solvant ?',
      retenirTitre: 'Fractionner le solvant', retenir: <><SvgRetenirFractionner/><ul style={ULS}><li>Même volume total : plusieurs extractions valent mieux qu’une.</li><li>Le gain diminue à chaque extraction ajoutée.</li></ul></>,
      texte: <>On veut un rendement de 90 % en <strong>une seule</strong> extraction : il ne doit rester que <strong>n<sub>aq</sub> = 1,0{mmol}</strong> dans l’eau. En isolant V<sub>org</sub> dans la relation de n<sub>aq</sub> : <Formule>{Mi('V', 'org')}<mo>=</mo>{Mi('V', 'aq')}<mo>·</mo><mfrac><mrow><mfrac><msub><mi>n</mi><mn>0</mn></msub>{Mi('n', 'aq')}</mfrac><mo>−</mo><mn>1</mn></mrow><mi>K</mi></mfrac></Formule> Rappel : n<sub>0</sub> = 10{mmol} ; K = 4,0 ; V<sub>aq</sub> = 100{mL}.</>,
      tache: { type: 'num', q: 'Quel volume d’acétate d’éthyle faut-il, en mL ?', unite: 'mL', vrai: 225, tol: 0.02, affiche: v => nb(v, 0), cs: 2, carnet: 'V_org (90 %, une fois)',
        calcul: ['frac(n₀|n_aq) = frac(10|1,0) = 10 ; 10 − 1 = 9 (sans unité).', 'V_org = 100 × frac(9|4,0) = 225 mL, soit environ 230 mL.', 'Comparaison : 4 extractions de 25 mL (100 mL au total) laissent 0,63 mmol, soit 94 %.'],
        pieges: [[250, 'Il manque le « − 1 » : frac(n₀|n_aq) − 1 = 9.', 0.02], [3600, 'Il faut diviser par K, pas multiplier.', 0.02], [22.5, 'Il y a un facteur 10 : V_aq vaut 100 mL.', 0.02]],
        expl: 'V_org = 100 × frac(10 − 1|4,0) = 225 mL en une fois, contre 100 mL en quatre extractions de 25 mL pour un meilleur rendement (94 %). Fractionner économise le solvant.', indice: 'Calculez frac(n₀|n_aq), retirez 1, divisez par K, puis multipliez par V_aq.' } },
    { id: 'solvant', titre: 'Choisir le solvant',
      texte: <>On compare quatre solvants pour extraire E de l’eau (coefficients de partage fictifs). Un bon solvant d’extraction ne se mélange pas à l’eau, dissout bien E, est le moins dangereux possible pour les personnes et l’environnement, et s’élimine facilement ensuite (par évaporation).</>,
      tache: { type: 'qcm', q: 'Quel solvant choisir ?', ordreFixe: true, bonne: 3,
        options: ['L’éthanol : il dissout très bien E', 'Le dichlorométhane : son K est le plus grand', 'Le cyclohexane : il bout à 81 °C', 'L’acétate d’éthyle : bon K, moins dangereux'],
        expl: 'L’éthanol est miscible à l’eau : pas de deux phases, donc pas d’extraction. Le dichlorométhane a le plus grand K, mais il est halogéné et suspecté cancérogène ; on le remplace quand c’est possible. Le cyclohexane extrait très mal E (K = 0,3) et il est très toxique pour les organismes aquatiques. L’acétate d’éthyle a un bon K, il est moins dangereux et peut être bio-sourcé.',
        indice: 'Éliminez d’abord le solvant qui ne fait pas deux phases avec l’eau, puis comparez K et les dangers.' } },
    { id: 'relargage', titre: 'Ajouter du sel : le relargage',
      retenirTitre: 'Choisir un solvant d’extraction', retenir: <><SvgRetenirSolvant/><ul style={ULS}><li>Non miscible à l’eau, avec un K élevé pour l’espèce à extraire.</li><li>Le moins dangereux et le moins polluant possible, facile à évaporer.</li></ul></>,
      texte: <>On dissout du <strong>chlorure de sodium</strong> dans la phase aqueuse avant d’extraire (c’est le <strong>relargage</strong>). Les ions Na<sup>+</sup> et Cl<sup>−</sup> s’entourent de molécules d’eau : il reste moins d’eau « libre » pour dissoudre E, et aussi moins pour dissoudre le solvant.</>,
      tache: { type: 'qcm', q: 'Quel est l’effet du relargage ?', ordreFixe: true, bonne: 2,
        options: ['E devient plus soluble dans l’eau : K diminue', 'Le sel passe dans la phase organique et l’alourdit', 'E est moins soluble dans l’eau : K augmente', 'Aucun : le sel ne réagit pas avec E'],
        expl: 'E est moins soluble dans l’eau salée : à l’équilibre, il passe davantage dans le solvant, K augmente et le rendement aussi. Le relargage diminue aussi la quantité d’acétate d’éthyle dissoute dans l’eau (il s’y dissout un peu) et aide les phases à se séparer.',
        indice: 'S’il y a moins d’eau « libre » pour dissoudre E, où E va-t-il davantage ?' } },
    { id: 'secher', titre: 'Laver et sécher la phase organique',
      texte: <>Après l’extraction, on peut <strong>laver</strong> la phase organique : on l’agite avec un peu d’eau (ou d’eau salée) pour retirer les impuretés solubles dans l’eau, puis on décante. Il reste toujours un peu d’eau dans la phase organique. On ajoute alors du <strong>sulfate de magnésium anhydre</strong>, puis on filtre.</>,
      tache: { type: 'qcm', q: 'À quoi sert le sulfate de magnésium anhydre ?', ordreFixe: true, bonne: 1,
        options: ['À faire réagir E pour le purifier', 'À retirer les traces d’eau de la phase organique', 'À neutraliser les traces d’acide de la phase organique', 'À augmenter le coefficient de partage K'],
        expl: 'Un sel anhydre fixe l’eau (il s’hydrate et s’agglomère) : c’est le séchage. On le retire par filtration avant d’évaporer le solvant. Neutraliser un acide relève d’un lavage par une solution basique (hydrogénocarbonate de sodium, par exemple).',
        indice: '« Anhydre » veut dire « sans eau ». Que peut fixer ce sel ?' } },
    { id: 'continu', titre: 'Changement d’échelle : l’extraction continue',
      retenirTitre: 'Relarguer, laver, sécher', retenir: <><SvgRetenirApres/><ul style={ULS}><li>Relargage : du sel dans l’eau fait passer l’espèce dans le solvant.</li><li>Séchage : un sel anhydre retire l’eau, puis on filtre.</li></ul></>,
      texte: <>À l’usine, on extrait souvent <strong>en continu</strong> : dans une colonne, la solution aqueuse (débit volumique Q<sub>aq</sub> = 500{Lh}, concentration de E à l’entrée c<sub>0</sub> = 0,10{moll}) descend, et le solvant pur (Q<sub>org</sub> = 250{Lh}) monte à <strong>contre-courant</strong>. L’eau épuisée sort en bas (<strong>raffinat</strong>, c<sub>R</sub> = 0,010{moll}) ; le solvant chargé sort en haut (<strong>extrait</strong>, concentration c<sub>E</sub>). En régime permanent, ce qui entre de E ressort : <Formule>{Mi('Q', 'aq')}<mo>·</mo><msub><mi>c</mi><mn>0</mn></msub><mo>=</mo>{Mi('Q', 'aq')}<mo>·</mo>{Mi('c', 'R')}<mo>+</mo>{Mi('Q', 'org')}<mo>·</mo>{Mi('c', 'E')}</Formule></>,
      tache: { type: 'num', q: 'Quelle est la concentration de E dans l’extrait, en mol/L ?', unite: 'mol/L', vrai: 0.18, tol: 0.02, affiche: v => nb(v, 2), cs: 2, carnet: 'c_E',
        calcul: ['On isole c_E : c_E = frac(Q_aq·(c₀ − c_R)|Q_org).', 'c₀ − c_R = 0,10 − 0,010 = 0,090 mol/L ; c_E = frac(500 × 0,090|250) = 0,18 mol/L.', 'Hypothèses : régime permanent, solvant pur à l’entrée, débits volumiques inchangés (phases non miscibles).'],
        pieges: [[0.2, 'Vous avez oublié le soluté qui sort avec le raffinat : c₀ − c_R.', 0.01], [0.045, 'Les débits sont inversés : Q_aq au numérateur.', 0.02], [0.09, 'C’est c₀ − c_R : multipliez par frac(Q_aq|Q_org).', 0.02]],
        expl: 'c_E = frac(500 × (0,10 − 0,010)|250) = 0,18 mol/L. Le rendement est frac(0,10 − 0,010|0,10) = 90 %.', indice: 'Isolez c_E : passez Q_aq·c_R de l’autre côté, puis divisez par Q_org.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Bilan d’une extraction continue', retenir: <><SvgRetenirContinu/><ul style={ULS}><li>En régime permanent : Q_aq·c₀ = Q_aq·c_R + Q_org·c_E.</li><li>Le contre-courant extrait mieux qu’un passage unique pour le même solvant.</li></ul></>,
      texte: <>Vous savez lire un coefficient de partage, écrire le bilan de matière d’une extraction, calculer ce qui reste dans l’eau et le rendement, montrer qu’il vaut mieux fractionner le solvant, choisir un solvant en tenant compte des dangers, et écrire le bilan d’une extraction continue. En exploration, changez de solvant, de volume et de nombre d’extractions, et regardez l’ampoule.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [P, setP] = useState({ solv: 'acoet', sel: false, Vaq: 100, Vtot: 50, n: 2 }), [touche, setTouche] = useState(false);
  const [Pc, setPc] = useState({ Qaq: 500, c0: 0.1, Qorg: 250, cR: 0.01 });
  const sv = M.solvant(P.solv), Kx = sv.K * (P.sel ? 2 : 1), n0x = 0.1 * P.Vaq;
  const sx = M.successives({ n0: n0x, K: Kx, Vaq: P.Vaq, Vtot: P.Vtot, n: P.n });
  const etasX = [1, 2, 3, 4, 5, 6].map(k => M.successives({ n0: n0x, K: Kx, Vaq: P.Vaq, Vtot: P.Vtot, n: k }).eta);
  const cx = M.continu(Pc);
  const choix = (k, v) => { setTouche(true); setP(o => ({ ...o, [k]: v })); };
  const selectChamp = (titre, k, opts, fmt, obj = P, set = choix) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={obj[k]} onChange={ev => set(k, ev.target.type === 'select-one' && typeof obj[k] === 'string' ? ev.target.value : Number(ev.target.value))} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(v => <option key={v} value={v}>{fmt(v)}</option>)}</select></label>;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('une'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: t === 'une' ? M.tirageUne(r) : M.tirageContinu(r), rep: '', verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, tol = 0.03, ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, tol);
    let pieges;
    if (defi.genre === 'une') pieges = d.cible === 'eta'
      ? [[d.pieges[0], d.n > 1 ? 'C’est le rendement d’une seule extraction avec tout le solvant : ici, le solvant est partagé.' : ''], [d.pieges[1], 'Vous n’avez fait qu’une extraction : recommencez avec ce qui reste dans l’eau.'], [100 - d.vrai, 'C’est la part restée dans l’eau.'], [d.vrai / 100, 'C’est une fraction ; la réponse est demandée en %.']]
      : [[d.pieges[0], d.n > 1 ? 'C’est ce qui reste après une seule extraction avec tout le solvant.' : ''], [d.pieges[1], 'Vous n’avez fait qu’une extraction : recommencez avec ce qui reste dans l’eau.'], [d.n0 - d.vrai, 'C’est la quantité passée dans le solvant.']];
    else pieges = d.cible === 'cE'
      ? [[d.pieges[0], 'Vous avez oublié le soluté qui sort avec le raffinat : c₀ − c_R.'], [d.pieges[1], 'Les débits sont inversés : Q_aq au numérateur.']]
      : [[d.pieges[0], 'C’est la part restée dans le raffinat.'], [100 - d.vrai, 'C’est la part restée dans le raffinat.']];
    const msg = ok ? `✓ Juste : ${d.cible === 'eta' ? `η = ${nb(d.vrai, 1)} %` : d.cible === 'naq' ? `n_aq = ${sig(d.vrai)}${mmol}` : d.cible === 'cE' ? `c_E = ${sig(d.vrai)}${moll}` : `η = ${nb(d.vrai, 1)} %`}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges.filter(p => p[1] && Number.isFinite(p[0])), tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (defi.genre === 'une' ? noterU : noterC)(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['une', 'Extractions successives'], ['continu', 'Extraction continue']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'une' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {dc.cible === 'eta' ? 'quel rendement ?' : 'que reste-t-il dans l’eau ?'}</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Une solution aqueuse de volume <strong>V<sub>aq</sub> = {dc.Vaq}{mL}</strong> contient <strong>n<sub>0</sub> = {sig(dc.n0)}{mmol}</strong> d’un soluté. Son coefficient de partage avec le solvant choisi est <strong>K = {nb(dc.K, dc.K % 1 ? 1 : 0)}</strong>. On utilise <strong>{dc.Vtot}{mL}</strong> de solvant au total, en <strong>{dc.n} extraction{dc.n > 1 ? 's' : ''}</strong>{dc.n > 1 ? <> de {sig(dc.Vorg)}{mL} chacune, avec du solvant neuf à chaque fois</> : null}. Calculez {dc.cible === 'eta' ? <>le <strong>rendement d’extraction η</strong>, en %</> : <>la <strong>quantité n<sub>aq</sub></strong> restant dans l’eau, en mmol</>} (3 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible === 'eta' ? 'η' : <>n<sub>aq</sub></>} = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label={dc.cible === 'eta' ? 'Rendement' : 'Quantité restant dans l’eau'} style={{ ...champ, width: 110 }}/>{dc.cible === 'eta' ? ' %' : mmol}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Chaque extraction divise la quantité dans l’eau par 1 + K·<Frac haut={<>V<sub>org</sub></>} bas={<>V<sub>aq</sub></>}/>, avec V<sub>org</sub> le volume d’UNE extraction. Puis η = <Frac haut={<>n<sub>0</sub> − n<sub>aq</sub></>} bas={<>n<sub>0</sub></>}/>.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {dc.cible === 'cE' ? 'quelle concentration dans l’extrait ?' : 'quel rendement ?'}</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Une colonne d’extraction continue, en régime permanent, reçoit une solution aqueuse au débit <strong>Q<sub>aq</sub> = {dc.Qaq}{Lh}</strong>, à <strong>c<sub>0</sub> = {nb(dc.c0, 2)}{moll}</strong>, et du solvant pur au débit <strong>Q<sub>org</sub> = {dc.Qorg}{Lh}</strong>. Le raffinat sort à <strong>c<sub>R</sub> = {nb(dc.cR, 3)}{moll}</strong>. Calculez {dc.cible === 'cE' ? <>la concentration <strong>c<sub>E</sub></strong> de l’extrait, en mol/L</> : <>le <strong>rendement d’extraction η</strong>, en %</>} (3 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible === 'cE' ? <>c<sub>E</sub></> : 'η'} = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label={dc.cible === 'cE' ? 'Concentration de l’extrait' : 'Rendement'} style={{ ...champ, width: 110 }}/>{dc.cible === 'cE' ? moll : ' %'}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>{dc.cible === 'cE' ? <>Bilan : Q<sub>aq</sub>·c<sub>0</sub> = Q<sub>aq</sub>·c<sub>R</sub> + Q<sub>org</sub>·c<sub>E</sub>, donc c<sub>E</sub> = <Frac haut={<>Q<sub>aq</sub>·(c<sub>0</sub> − c<sub>R</sub>)</>} bas={<>Q<sub>org</sub></>}/>.</> : <>η est la part de E qui ne sort pas avec le raffinat : η = <Frac haut={<>c<sub>0</sub> − c<sub>R</sub></>} bas={<>c<sub>0</sub></>}/> (débit aqueux inchangé).</>}</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'une'
        ? <>Une extraction de {sig(dc.Vorg)}{mL} divise la quantité dans l’eau par 1 + {nb(dc.K, dc.K % 1 ? 1 : 0)} × <Frac haut={sig(dc.Vorg)} bas={dc.Vaq}/> = {sig(1 / dc.f)}. {dc.n > 1 ? <>Après {dc.n} extractions : </> : null}n<sub>aq</sub> = {dc.restes.map(r => sig(r)).join(' → ')} = <strong>{sig(dc.naq)}{mmol}</strong> ; η = <Frac haut={<>{sig(dc.n0)} − {sig(dc.naq)}</>} bas={sig(dc.n0)}/> = <strong>{nb(dc.eta * 100, 1)} %</strong>.</>
        : <>c<sub>E</sub> = <Frac haut={<>{dc.Qaq} × ({nb(dc.c0, 2)} − {nb(dc.cR, 3)})</>} bas={dc.Qorg}/> = <strong>{sig(dc.cE)}{moll}</strong> ; η = <Frac haut={<>{nb(dc.c0, 2)} − {nb(dc.cR, 3)}</>} bas={nb(dc.c0, 2)}/> = <strong>{nb(dc.eta * 100, 1)} %</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!defi) return null;
    if (defi.genre === 'une') return <SvgBilanAmpoule id="defi" titre="Les données de ce défi" etroit={etroit} nE={[6, 10]} v={{ haut: <>n<tspan fontSize="0.75em" dy="0.3em">0</tspan><tspan dy="-0.3em">{'\u200b'}</tspan> = {sig(dc.n0)} mmol ; K = {nb(dc.K, dc.K % 1 ? 1 : 0)}</>, Vaq: `${dc.Vaq} mL`, Vorg: dc.n > 1 ? `${dc.n} × ${sig(dc.Vorg)} mL` : `${dc.Vtot} mL`, bas: dc.n > 1 ? 'solvant neuf à chaque extraction' : 'une seule extraction' }}/>;
    return <SvgContinu etroit={etroit} titre="Les données de ce défi" foc={[dc.cible === 'cE' ? 'cE' : 'cR']} v={{ Qaq: `${dc.Qaq} L/h`, c0: `${nb(dc.c0, 2)} mol/L`, Qorg: `${dc.Qorg} L/h`, cR: `${nb(dc.cR, 3)} mol/L`, cE: dc.cible === 'cE' ? '? mol/L' : null }}/>;
  };

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Phases non miscibles</strong> : on suppose que l’eau et le solvant ne se dissolvent pas l’un dans l’autre, donc que les volumes ne changent pas. C’est approché : l’acétate d’éthyle se dissout un peu dans l’eau (environ 8{NB}g pour 100{NB}mL) ; le relargage réduit cet effet. Quand la miscibilité partielle compte, on utilise un diagramme ternaire (non traité ici).</li>
      <li><strong>Équilibre atteint</strong> à chaque extraction (agitation suffisante) et <strong>soluté dilué</strong> : la courbe de partage est une droite, c_org = K·c_aq, avec K constant à température donnée. À forte concentration, elle peut s’incurver.</li>
      <li><strong>E ne réagit pas</strong> et ne change pas de forme dans l’eau. Pour un acide ou une base, le pH change la forme présente et donc le partage (voir la simulation TSTL « Extraction acide-base »).</li>
      <li><strong>Pas de pertes</strong> : on récupère toute la phase organique à chaque fois, sans en laisser dans l’ampoule.</li>
      <li><strong>Procédé continu</strong> : régime permanent, solvant pur à l’entrée, débits volumiques inchangés dans la colonne. Le bilan ne dit pas quelle hauteur de colonne il faut pour atteindre c_R.</li>
      <li><strong>Valeurs fictives</strong> : le soluté E, ses coefficients de partage et le facteur 2 du relargage de l’exploration sont inventés ; les densités, températures d’ébullition et dangers des solvants sont réels.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Passez au dichlorométhane : où est la phase organique ? Comment la récupère-t-on ?</li>
        <li>Avec le cyclohexane (K = 0,3), quel rendement atteint-on avec 3 extractions ? Est-ce raisonnable ? Que change-t-il de passer l’eau à 50 mL ?</li>
        <li>Gardez le même volume total et passez de 1 à 5 extractions : de combien le rendement augmente-t-il à chaque fois ?</li>
        <li>Ajoutez du sel : que devient le rendement ? Pourquoi ?</li>
        <li>Doublez le volume d’eau sans changer le solvant : que devient le rendement ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Partage à l’équilibre : c_org = K·c_aq. Bilan : n₀ = n_aq + n_org.</li>
        <li>Une extraction : n_aq = frac(n₀|1 + K·frac(V_org|V_aq)) ; rendement η = frac(n_org|n₀).</li>
        <li>Même volume total : plusieurs extractions valent mieux qu’une.</li>
        <li>Procédé continu : Q_aq·c₀ = Q_aq·c_R + Q_org·c_E.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'ampoule') return <AnimationExtraction key="g-amp" p={P0} titre="Une extraction dans l’ampoule à décanter"/>;
    if (idE === 'partage') return <SvgCourbePartage etroit={etroit}/>;
    if (idE === 'bilan') return <SvgBilanAmpoule id="g1" etroit={etroit} titre="Après une extraction" v={{ haut: <>au départ : n<tspan fontSize="0.75em" dy="0.3em">0</tspan><tspan dy="-0.3em">{'\u200b'}</tspan> = 10 mmol</>, norg: 'n_org ?', naq: 'n_aq ?' }}/>;
    if (idE === 'restant') return <SvgBilanAmpoule id="g2" etroit={etroit} titre="Une extraction avec 50 mL" v={{ haut: 'n₀ = 10 mmol ; K = 4,0', Vorg: '50 mL', Vaq: '100 mL', naq: 'n_aq = ?' }}/>;
    if (idE === 'rendement') return <SvgBilanAmpoule id="g3" etroit={etroit} titre="Une extraction avec 50 mL" v={{ haut: 'n₀ = 10 mmol', Vorg: '50 mL', Vaq: '100 mL', naq: 'n_aq = 3,3 mmol', bas: 'η = ?' }}/>;
    if (idE === 'deux') return <SvgBilanAmpoule id="g4" etroit={etroit} titre="Deux extractions de 25 mL" nE={[4, 8]} v={{ haut: 'n₀ = 10 mmol ; K = 4,0', Vorg: '2 × 25 mL', Vaq: '100 mL', naq: 'n_aq = ?', bas: 'solvant neuf à chaque extraction' }}/>;
    if (idE === 'plusieurs') return <SvgBarresEta etas={ETAS_GUIDE} etroit={etroit} sousTitre="50 mL d’acétate d’éthyle au total ; K = 4,0"/>;
    if (idE === 'volume') return <SvgBilanAmpoule id="g5" etroit={etroit} titre="Viser 90 % en une seule extraction" nE={[2, 16]} v={{ haut: 'n₀ = 10 mmol ; K = 4,0', Vorg: 'V_org = ?', Vaq: '100 mL', naq: 'n_aq = 1,0 mmol' }}/>;
    if (idE === 'solvant') return <TableSolvants/>;
    if (idE === 'relargage') return <SvgBilanAmpoule id="g6" etroit={etroit} titre="On ajoute du sel dans l’eau" sel nE={[6, 12]} v={{ Vorg: 'acétate d’éthyle', Vaq: 'eau salée' }}/>;
    if (idE === 'secher') return <SvgSechage etroit={etroit}/>;
    if (idE === 'continu') return <SvgContinu etroit={etroit} foc={['cE']} v={{ Qaq: '500 L/h', c0: '0,10 mol/L', Qorg: '250 L/h', cR: '0,010 mol/L', cE: 'c_E = ?' }}/>;
    return <SvgContinu etroit={etroit} v={{ Qaq: '500 L/h', c0: '0,10 mol/L', Qorg: '250 L/h', cR: '0,010 mol/L', cE: '0,18 mol/L' }}/>;
  };

  const ligne = (t, v, c) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{t}</span><strong style={{ color: c || KIT.txt }}>{v}</strong></div>;
  const pX = { n0: n0x, K: Kx, Vaq: P.Vaq, Vtot: P.Vtot, n: P.n, dSolv: sv.d, nomSolv: sv.nom };
  const exploration = (
    <div className="ell-ex">
      <div className="ell-a" style={{ display: 'grid', gap: 8 }}>
        <AnimationExtraction p={pX} montre auto={false} onLance={() => setTouche(true)} titre="L’ampoule à décanter (les points orange : le soluté E)"/>
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Lancez l’extraction, puis changez le solvant ou le nombre d’extractions.</div>}
        {sx && <div role="status" style={{ ...styleBoite, padding: '8px 12px' }}>
          {ligne('coefficient de partage K', nb(Kx, Kx % 1 ? 1 : 0))}
          {ligne('solvant par extraction', `${sig(sx.Vorg)}${mL}`)}
          {ligne(<>reste dans l’eau n<sub>aq</sub></>, `${sig(sx.naq)}${mmol}`, BLEU)}
          {ligne(<>passé dans le solvant n<sub>org</sub></>, `${sig(sx.norg)}${mmol}`, '#b45309')}
          {ligne('rendement d’extraction η', `${nb(sx.eta * 100, 1)} %`, '#15803d')}
        </div>}
        <SvgBarresEta etas={etasX} courant={P.n} etroit={etroit} sousTitre={`${P.Vtot} mL de ${sv.nom} au total ; K = ${nb(Kx, Kx % 1 ? 1 : 0)}`}/>
      </div>
      <div className="ell-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          {selectChamp('Solvant', 'solv', ['acoet', 'dcm', 'cyclo'], v => `${M.solvant(v).nom} (densité ${nb(M.solvant(v).d, 2)})`, P, (k, v) => choix(k, String(v)))}
          <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, minHeight: 44 }}><input type="checkbox" checked={P.sel} onChange={ev => choix('sel', ev.target.checked)} style={{ width: 22, height: 22 }}/>Ajouter du sel dans l’eau (relargage)</label>
          {selectChamp('Volume d’eau à extraire', 'Vaq', [50, 100, 200], v => `${v} mL (${sig(0.1 * v)} mmol de E)`)}
          {selectChamp('Volume total de solvant', 'Vtot', [25, 50, 100, 150, 200], v => `${v} mL`)}
          {selectChamp('Nombre d’extractions', 'n', [1, 2, 3, 4, 5], v => `${v}`)}
          <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Le solvant est partagé en parts égales entre les extractions. Concentration initiale de E : 0,10{NB}mol/L. Coefficients de partage fictifs.</div>
        </div>
        <div style={styleBoite}>
          <Section titre={`Procédé continu : extrait à ${cx ? sig(cx.cE) : '—'} mol/L`} ouvert={ouv.continu} onBascule={() => setOuv(o => ({ ...o, continu: !o.continu }))}>
            {selectChamp('Débit de solution aqueuse', 'Qaq', [200, 500, 1000], v => `${v} L/h`, Pc, (k, v) => setPc(o => ({ ...o, [k]: v })))}
            {selectChamp('Concentration à l’entrée', 'c0', [0.05, 0.1, 0.2], v => `${nb(v, 2)} mol/L`, Pc, (k, v) => setPc(o => ({ ...o, [k]: v })))}
            {selectChamp('Débit de solvant pur', 'Qorg', [100, 250, 400], v => `${v} L/h`, Pc, (k, v) => setPc(o => ({ ...o, [k]: v })))}
            {selectChamp('Concentration du raffinat', 'cR', [0.002, 0.005, 0.01], v => `${nb(v, 3)} mol/L`, Pc, (k, v) => setPc(o => ({ ...o, [k]: v })))}
            {cx && <div style={{ marginTop: 8 }}>
              <SvgContinu etroit={etroit} titre="La colonne et son bilan" v={{ Qaq: `${Pc.Qaq} L/h`, c0: `${nb(Pc.c0, 2)} mol/L`, Qorg: `${Pc.Qorg} L/h`, cR: `${nb(Pc.cR, 3)} mol/L`, cE: `${sig(cx.cE)} mol/L` }}/>
              {ligne('E qui entre', `${sig(cx.entree)} mol/h`)}
              {ligne('E dans le raffinat + E dans l’extrait', `${sig(cx.sortieR)} + ${sig(cx.sortieE)} mol/h`, '#15803d')}
              {ligne('rendement d’extraction η', `${nb(cx.eta * 100, 1)} %`, '#15803d')}
              {cx.cE > 4 * Pc.c0 && <div style={{ ...lbl, marginTop: 6, color: '#b45309' }}>Attention : avec K = 4 à l’équilibre, c<sub>E</sub> ne peut pas dépasser K·c<sub>0</sub> = {nb(4 * Pc.c0, 2)}{' '}mol/L. Cette combinaison de débits est hors du modèle (soluté dilué, équilibre atteint) : le bilan reste juste, pas la colonne réelle.</div>}
            </div>}
          </Section>
        </div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ell-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ell-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .ell-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ell-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } .ell-ex > .ell-a { grid-column: 1; grid-row: 1; } .ell-ex > .ell-c { grid-column: 2; grid-row: 1; } }
        .ell-solv { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
        @media (max-width: 420px) { .ell-solv { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Extraction liquide-liquide : partage, extractions successives et bilan de matière</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Faire passer un soluté de l’eau vers un solvant : combien en extrait-on, et comment faire mieux avec moins de solvant ?</div>
      {!enExplore && <div className={`ell-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'une' ? suiviU : suiviC}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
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

// Tableau des quatre solvants (étape « Choisir le solvant ») : cartes, lisibles au téléphone
function TableSolvants() {
  const carte = s => <div key={s.id} style={{ border: `1.5px solid ${s.miscible ? '#fca5a5' : '#e2e8f0'}`, borderRadius: 10, padding: '8px 10px', background: '#fff' }}>
    <div style={{ fontWeight: 800, fontSize: 15.5, color: KIT.txt }}>{s.nom}</div>
    <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>densité {nb(s.d, 2)} ; bout à {s.Teb}{NB}°C</div>
    <div style={{ fontSize: 14, color: s.miscible ? '#b91c1c' : KIT.txt, fontWeight: 700, lineHeight: 1.5 }}>{s.miscible ? 'miscible à l’eau' : `non miscible à l’eau ; K = ${nb(s.K, s.K % 1 ? 1 : 0)}`}</div>
    <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45 }}>{s.danger}</div>
  </div>;
  return <div style={styleBoite}>
    <div style={{ fontWeight: 700, fontSize: 15, color: KIT.txt, marginBottom: 8 }}>Quatre solvants pour extraire E de l’eau</div>
    <div className="ell-solv">{M.SOLVANTS.map(carte)}</div>
    <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6 }}>K : coefficient de partage de E (valeurs fictives) ; propriétés physiques et dangers réels.</div>
  </div>;
}
