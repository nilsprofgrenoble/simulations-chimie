import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./rgpModele";
import { Kofler, Abbe, Pycnometre, Polarimetre, GrapheInversion, SvgFusionCarte, SvgMixteCarte, SvgIndiceCarte, SvgPycnoCarte, SvgLaurentCarte, SvgBiotCarte } from "./RgpScenes";

// ====================================================
// SIM 452 — « Reconnaître une espèce : température de fusion, indice de réfraction, densité, pouvoir rotatoire » (BTS Métiers de la chimie, Analyse, chapitre « Identifier une espèce »).
//  Référentiel, « Quelles grandeurs physiques caractéristiques d’une espèce chimique peut-on mesurer ? » (texte exact) : « Extraire d’une banque de données des informations
//  sur les propriétés physiques des espèces chimiques. » ; « Comparer les données tabulées aux valeurs mesurées et interpréter d’éventuels écarts. » ; « Mesurer une température
//  de fusion. » ; « Relever la température d’un palier de distillation. » ; « Mesurer un indice de réfraction à une température donnée. » ; « Mesurer et exploiter des valeurs
//  de densité. » ; « Mesurer un pouvoir rotatoire afin de déterminer une concentration, d’identifier une espèce chimique, d’effectuer le suivi temporel d’une transformation
//  chimique. » ; « Citer et exploiter la loi de Biot. »
//  Ne duplique pas : 413 (1STL, tests d’ions, Teb, masse volumique), 369 (1STL, fusion et pureté), 43 (TSTL, réfractomètre et composition), 318 (TSTL, Biot et excès énantiomérique).
//  Ici : instruments du laboratoire de BTS (banc Kofler, Abbe avec correction de température, pycnomètre, polarimètre de Laurent), banque de données, confrontation des grandeurs.
//  Notations : Tfus, Teb (°C) ; n (indice), n²⁰ (à 20 °C, raie D) ; d (densité, sans unité), ρ (masse volumique, g/mL) ; α (angle, °), [α] (pouvoir rotatoire spécifique), ℓ (dm), c (g/mL).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 452, CLE = 'rgp-guide-v1';
declarerDefis(SIM_ID, [['ident', 'Identifier un liquide'], ['biot', 'Concentration par la loi de Biot']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const P = M.PARC, N20 = M.parcN20(), D_PARC = M.parcD(), C_PARC = M.parcC();
const r3 = v => Math.round(v * 1000) / 1000;
const PY = { v: r3(P.pyc.mVide), e: r3(P.pyc.mEau), l: r3(P.pyc.mLiq) };
const N20c = Math.round((Math.round(P.nT * 1e4) / 1e4 + 0.0023) * 1e4) / 1e4;   // valeur obtenue avec l’indice lu (4 décimales) et la correction arrondie à 0,0023
const nombre = v => nb(v, 3).replace(/(\d)(\d{3}),/, `$1${NB}$2,`);
const K_INV = 0.03;                            // min⁻¹, vitesse d’inversion choisie
const tableLiq = ids => (<div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, color: KIT.txt, minWidth: 330 }}>
  <thead><tr>{['espèce', 'Teb (°C)', 'n²⁰', 'ρ (g/mL)', '[α]'].map(h => <th key={h} style={{ textAlign: 'left', padding: '3px 8px', borderBottom: `1px solid ${KIT.bord}` }}>{h}</th>)}</tr></thead>
  <tbody>{ids.map(k => { const L = M.LIQUIDES[k]; return <tr key={k}><td style={{ padding: '3px 8px' }}>{L.nom}</td><td style={{ padding: '3px 8px' }}>{nb(L.teb, 1)}</td><td style={{ padding: '3px 8px' }}>{nb(L.n, 4)}</td><td style={{ padding: '3px 8px' }}>{nb(L.rho, 3)}</td><td style={{ padding: '3px 8px' }}>{L.alpha ? `${L.alpha > 0 ? '+' : '−'}${Math.abs(L.alpha)}` : '0'}</td></tr>; })}</tbody></table></div>);
const tableSol = ids => (<div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, color: KIT.txt }}>
  <thead><tr>{['espèce', 'Tfus (°C)'].map(h => <th key={h} style={{ textAlign: 'left', padding: '3px 8px', borderBottom: `1px solid ${KIT.bord}` }}>{h}</th>)}</tr></thead>
  <tbody>{ids.map(k => <tr key={k}><td style={{ padding: '3px 8px' }}>{M.SOLIDES[k].nom}</td><td style={{ padding: '3px 8px' }}>{M.SOLIDES[k].tf}</td></tr>)}</tbody></table></div>);

export function SimulationReconnaitreEspeceBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviI, noterI] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, banque: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'banque', titre: 'Une banque de données',
      texte: <>Pour reconnaître une espèce, on mesure des <strong>grandeurs physiques caractéristiques</strong> (températures de fusion et d’ébullition, indice de réfraction, densité, pouvoir rotatoire) et on les compare à une <strong>banque de données</strong> : tables (Handbook), fiches techniques, bases en ligne. Une table indique pour l’acétate d’éthyle : Teb = 77,1{NB}°C ; n²⁰D = 1,3720 ; ρ = 0,902{NB}g/mL (20{NB}°C).</>,
      tache: { type: 'qcm', q: 'Que signifient le « 20 » et le « D » de n²⁰D ?', ordreFixe: true, bonne: 2,
        options: ['L’indice est mesuré 20 fois, avec un appareil de type D', 'L’indice vaut 20 fois celui de l’eau distillée D', 'Mesuré à 20 °C, avec la raie D du sodium (589 nm)', 'Mesuré sous 20 bar, sur un liquide pur dit « D »'],
        expl: 'L’indice dépend de la température et de la longueur d’onde : la table précise 20 °C et la raie D du sodium (589 nm). Pour comparer une mesure à la table, il faut se placer dans les mêmes conditions, ou corriger.',
        indice: 'De quoi dépend l’indice d’un liquide ? La table doit le préciser.' } },
    { id: 'kofler', titre: 'Mesurer une température de fusion',
      texte: <>Le <strong>banc Kofler</strong> est une plaque chauffée de façon inégale : froide à gauche, chaude à droite. On l’étalonne avec une substance étalon, puis on dépose la poudre en traînée : elle fond là où la plaque dépasse sa température de fusion. On amène le curseur sur le <strong>front de fusion</strong> et on lit la température. Une poudre blanche inconnue donne 122{NB}°C. Tables : acétanilide 114{NB}°C ; acide benzoïque 122{NB}°C ; aspirine 135{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quelle espèce est compatible avec cette mesure ?', ordreFixe: true, bonne: 1,
        options: ['L’acétanilide, à 114 °C', 'L’acide benzoïque, à 122 °C', 'L’aspirine, à 135 °C', 'Aucune : il faut mesurer à 20 °C'],
        expl: 'La mesure correspond à l’acide benzoïque (122 °C). L’écart avec les deux autres est bien supérieur à l’incertitude du banc (1 à 2 °C après étalonnage). Une seule grandeur suffit rarement à conclure : on la confirme souvent par un deuxième critère.',
        indice: 'Comparez 122 °C aux valeurs des tables.' } },
    { id: 'ecart', titre: 'Interpréter un écart',
      texte: <>Un autre lot de la même poudre commence à fondre vers 110{NB}°C et n’est entièrement fondu que vers 119{NB}°C ; le banc a été étalonné juste avant.</>,
      tache: { type: 'qcm', q: 'Comment interpréter cet écart avec la table (122 °C) ?', ordreFixe: true, bonne: 3,
        options: ['Le banc est mal étalonné de 12 °C environ', 'C’est une autre espèce chimique', 'Le lot contient trop d’humidité sur la plaque', 'Le lot est impur : la fusion est abaissée et étalée'],
        expl: 'Une impureté abaisse la température de fusion et l’étale sur plusieurs degrés. Le banc venant d’être étalonné, l’erreur d’appareil est écartée. On peut purifier (recristallisation) puis remesurer : une fusion nette à 122 °C confirmera.',
        indice: 'Que fait une impureté à la fusion d’un solide ?' } },
    { id: 'mixte', titre: 'Deux espèces, presque la même Tfus',
      retenirTitre: 'Température de fusion', retenir: <><SvgFusionCarte/><ul style={ULS}><li>Corps pur : fusion nette, à la valeur des tables.</li><li>Impur : fusion plus basse et étalée.</li></ul></>,
      texte: <>Une poudre fond nettement à 134{NB}°C. Tables : urée 133{NB}°C ; aspirine 135{NB}°C. L’incertitude du banc ne permet pas de trancher. On mélange un peu de poudre avec de l’aspirine authentique, à parts égales, et on mesure la fusion du mélange : il fond à 134{NB}°C, nettement.</>,
      tache: { type: 'qcm', q: 'Que conclure de ce point de fusion mixte ?', ordreFixe: true, bonne: 0,
        options: ['La poudre est de l’aspirine', 'La poudre est de l’urée', 'On ne peut toujours rien conclure', 'La poudre est un mélange des deux'],
        expl: 'Mélangée à l’aspirine, la poudre fond à la même température, nettement : elle se comporte comme de l’aspirine pure. Si c’était de l’urée, l’aspirine jouerait le rôle d’impureté : la fusion du mélange serait abaissée et étalée.',
        indice: 'Si la poudre n’était pas de l’aspirine, que ferait l’aspirine ajoutée à la fusion ?' } },
    { id: 'palier', titre: 'Le palier de distillation',
      retenirTitre: 'Point de fusion mixte', retenir: <><SvgMixteCarte/><ul style={ULS}><li>Mélange inconnu + espèce supposée.</li><li>Fusion inchangée : même espèce ; abaissée : espèces différentes.</li></ul></>,
      texte: <>On distille un liquide incolore inconnu sous 1{NB}013{NB}hPa : la température en tête de colonne se stabilise à 77{NB}°C pendant la distillation. Ci-contre, la banque de données.</>,
      tache: { type: 'qcm', q: 'Peut-on identifier le liquide avec ce palier seul ?', ordreFixe: true, bonne: 2,
        options: ['Oui : c’est l’acétate d’éthyle, à 77,1 °C', 'Oui : c’est le cyclohexane, à 80,7 °C', 'Non : 77 °C est trop proche de l’éthanol (78,4 °C)', 'Non : un palier ne donne jamais Teb'],
        expl: 'L’acétate d’éthyle (77,1 °C) et l’éthanol (78,4 °C) sont trop proches compte tenu de l’incertitude du thermomètre et des variations de pression. Le palier est un bon indice, mais il faut une deuxième grandeur, par exemple l’indice de réfraction ou la densité.',
        indice: 'Combien d’espèces de la table ont une Teb à 2 °C près de 77 °C ?' } },
    { id: 'abbe', titre: 'Mesurer un indice de réfraction',
      texte: <>On mesure l’indice du liquide au réfractomètre d’Abbe : on tourne la molette jusqu’à ce que la ligne de séparation clair / sombre passe par la croisée, puis on lit l’échelle. Les prismes sont à T = {P.T}{NB}°C : on lit n = {nb(Math.round(P.nT * 1e4) / 1e4, 4)}. L’indice d’un liquide organique baisse d’environ 4,5{NB}×{NB}10⁻⁴ par degré : pour le ramener à 20{NB}°C,
        <Formule><msup><mi>n</mi><mn>20</mn></msup><mo>=</mo><msub><mi>n</mi><mi>T</mi></msub><mo>+</mo><mn>4,5</mn><mo>×</mo><msup><mn>10</mn><mrow><mo>−</mo><mn>4</mn></mrow></msup><mo>×</mo><mo>(</mo><mi>T</mi><mo>−</mo><mn>20</mn><mo>)</mo></Formule></>,
      tache: { type: 'num', q: 'Quel est l’indice ramené à 20 °C ? (4 décimales)', unite: '', vrai: N20, tol: 0.00008, affiche: v => nb(v, 4), cs: 5, carnet: 'n²⁰',
        calcul: [`n²⁰ = ${nb(Math.round(P.nT * 1e4) / 1e4, 4)} + 4,5 × 10⁻⁴ × (25 − 20)`, `n²⁰ = ${nb(Math.round(P.nT * 1e4) / 1e4, 4)} + 0,0023 = ${nb(N20c, 4)}`],
        pieges: [[Math.round(P.nT * 1e4) / 1e4 - 4.5e-4 * 5, 'Le signe est inversé : à 25 °C l’indice est plus faible qu’à 20 °C, on ajoute la correction.', 0.00008], [Math.round(P.nT * 1e4) / 1e4, 'Il manque la correction de température.', 0.00008]],
        expl: `n²⁰ ≈ ${nb(N20c, 4)}.`, indice: 'T − 20 = 5 °C ; 4,5 × 10⁻⁴ × 5 = 0,0023 ; ajoutez-le à l’indice lu.' } },
    { id: 'compare', titre: 'Comparer aux tables',
      texte: <>Vous avez trouvé n²⁰ ≈ {nb(N20c, 4)} pour le liquide qui distille à 77{NB}°C. Tables : éthanol 1,3611 ; acétate d’éthyle 1,3720 ; propan-2-ol 1,3776 ; cyclohexane 1,4262. Un réfractomètre d’Abbe lit à environ 2{NB}×{NB}10⁻⁴ près.</>,
      tache: { type: 'qcm', q: 'Quelle espèce retenir ?', ordreFixe: true, bonne: 1,
        options: ['L’éthanol', 'L’acétate d’éthyle', 'Le propan-2-ol', 'Impossible de choisir'],
        expl: 'n²⁰ ≈ 1,3721 (table : 1,3720) et Teb ≈ 77 °C : les deux grandeurs désignent l’acétate d’éthyle. L’éthanol (1,3611) est écarté bien au-delà de l’incertitude. Sans la correction de température, on aurait comparé 1,3698 à la table : un écart de 2 × 10⁻³ avec l’acétate d’éthyle, dix fois l’incertitude de l’appareil, qui aurait fait douter à tort.',
        indice: 'Quel indice des tables est à moins de 5 × 10⁻⁴ de la valeur trouvée ?' } },
    { id: 'densite', titre: 'Mesurer une densité au pycnomètre',
      retenirTitre: 'Indice de réfraction', retenir: <><SvgIndiceCarte/><ul style={ULS}><li>L’indice baisse quand T monte (≈ 4,5 × 10⁻⁴ par °C).</li><li>On ramène la mesure à 20 °C avant de comparer.</li></ul></>,
      texte: <>Le pycnomètre a un volume fixé par son bouchon à capillaire. On pèse à 20{NB}°C : vide et sec m₀ = {nombre(PY.v)}{NB}g ; plein d’eau m₁ = {nombre(PY.e)}{NB}g ; plein du liquide m₂ = {nombre(PY.l)}{NB}g. La <strong>densité</strong> d est le rapport de la masse d’un volume de liquide à la masse du même volume d’eau :
        <Formule><mi>d</mi><mo>=</mo><mfrac><mrow><msub><mi>m</mi><mn>2</mn></msub><mo>−</mo><msub><mi>m</mi><mn>0</mn></msub></mrow><mrow><msub><mi>m</mi><mn>1</mn></msub><mo>−</mo><msub><mi>m</mi><mn>0</mn></msub></mrow></mfrac></Formule></>,
      tache: { type: 'num', q: 'Quelle est la densité du liquide ? (sans unité, 3 décimales)', unite: '', vrai: D_PARC, tol: 0.003, affiche: v => nb(v, 3), cs: 3, carnet: 'd',
        calcul: [`m₂ − m₀ = ${nb(PY.l - PY.v, 3)} g ; m₁ − m₀ = ${nb(PY.e - PY.v, 3)} g`, `d = frac(${nb(PY.l - PY.v, 3)}|${nb(PY.e - PY.v, 3)}) ≈ ${nb(D_PARC, 3)}`],
        pieges: [[PY.l / PY.e, 'Retirez d’abord la masse du pycnomètre vide aux deux pesées.', 0.003], [(PY.e - PY.v) / (PY.l - PY.v), 'C’est l’inverse : masse de liquide au numérateur.', 0.003]],
        expl: `d ≈ ${nb(D_PARC, 3)}. Tables : ρ = 0,902 g/mL pour l’acétate d’éthyle ; comme l’eau à 20 °C a une masse volumique de 0,998 g/mL, d ≈ 0,904 : la mesure confirme.`, indice: 'Masse de liquide = m₂ − m₀ ; masse d’eau = m₁ − m₀ ; faites le rapport.' } },
    { id: 'eau', titre: 'Un écart de densité',
      texte: <>Un fût étiqueté « éthanol » donne n²⁰ = 1,3625 et d = 0,806. Tables de l’éthanol : n²⁰ = 1,3611 ; ρ = 0,789{NB}g/mL (d ≈ 0,790). L’eau a une densité de 1 et un indice de 1,333.</>,
      tache: { type: 'qcm', q: 'Comment interpréter ces écarts ?', ordreFixe: true, bonne: 2,
        options: ['La mesure est fausse : il faut la refaire à 25 °C', 'C’est du propan-2-ol, d’indice 1,3776', 'L’éthanol contient de l’eau, plus dense', 'L’éthanol s’est évaporé dans le fût'],
        expl: 'La densité trop forte s’explique par de l’eau, plus dense que l’éthanol (l’éthanol à 95 % a une densité voisine de 0,81). Le propan-2-ol aurait un indice nettement plus grand (1,3776) et une densité de 0,786. Un écart à la table est une information : ici, sur la pureté du produit.',
        indice: 'Quelle impureté courante de l’éthanol est plus dense que lui ?' } },
    { id: 'laurent', titre: 'Le polarimètre de Laurent',
      retenirTitre: 'Densité au pycnomètre', retenir: <><SvgPycnoCarte/><ul style={ULS}><li>Trois pesées : vide, plein d’eau, plein de liquide.</li><li>d = rapport des masses, même volume (sans unité).</li></ul></>,
      texte: <>Une espèce <strong>chirale</strong> fait tourner le plan de polarisation de la lumière d’un angle α. Dans le polarimètre de Laurent, une lame demi-onde partage le champ en deux plages ; on tourne l’analyseur jusqu’à l’<strong>égalité de pénombre</strong> des deux plages (champ sombre et uniforme), puis on lit l’angle. Avant toute mesure, on remplit le tube du solvant seul et on règle l’égalité.</>,
      tache: { type: 'qcm', q: 'Pourquoi faire d’abord cette mesure avec le solvant ?', ordreFixe: true, bonne: 3,
        options: ['Pour vérifier que la lampe à sodium est bien chaude', 'Pour mesurer le pouvoir rotatoire du solvant pur', 'Pour nettoyer le tube avant d’y mettre l’échantillon', 'Pour régler le zéro : α est mesuré par rapport à lui'],
        expl: 'Avec le solvant seul (non chiral, α = 0), la position d’égalité de pénombre fixe le zéro de l’appareil. L’angle mesuré ensuite avec l’échantillon est compté à partir de ce zéro. On choisit l’égalité de pénombre (champ sombre) car c’est la plus sensible : l’œil voit bien une petite différence entre deux plages sombres.',
        indice: 'Un angle se mesure toujours par rapport à une référence : laquelle ?' } },
    { id: 'biot', titre: 'Loi de Biot : trouver une concentration',
      texte: <>Pour une solution d’une espèce chirale, l’angle suit la <strong>loi de Biot</strong> :
        <Formule><mi>α</mi><mo>=</mo><mo>[</mo><mi>α</mi><mo>]</mo><mo>×</mo><mi>ℓ</mi><mo>×</mo><mi>c</mi></Formule>
        avec [α] le pouvoir rotatoire spécifique (tables), ℓ la longueur du tube en dm et c la concentration en masse en g/mL. Une solution de saccharose ([α] = +66,5{NB}°·dm⁻¹·g⁻¹·mL) dans un tube de 2{NB}dm donne α = +{nb(P.sac.alpha, 1)}°.</>,
      tache: { type: 'num', q: 'Quelle est la concentration en masse de saccharose ? (en g/mL)', unite: 'g/mL', vrai: C_PARC, tol: 0.03, affiche: v => nb(v, 3), cs: 2, carnet: 'c saccharose',
        calcul: ['c = frac(α|[α] × ℓ)', `c = frac(8,0|66,5 × 2) ≈ ${nb(C_PARC, 3)} g/mL`],
        pieges: [[P.sac.alpha / 66.5, 'N’oubliez pas la longueur du tube : ℓ = 2 dm.', 0.03], [P.sac.alpha * 66.5 * 2, 'Il faut diviser α par [α] × ℓ.', 0.03], [P.sac.alpha / (66.5 * 20), 'ℓ s’exprime en dm : 2 dm, pas 20.', 0.03]],
        expl: `c ≈ ${nb(C_PARC, 3)} g/mL, soit environ 60 g/L.`, indice: 'Isolez c : c = α divisé par ([α] × ℓ).' } },
    { id: 'inversion', titre: 'Suivre une transformation au polarimètre',
      retenirTitre: 'Polarimètre de Laurent', retenir: <><SvgLaurentCarte/><ul style={ULS}><li>Zéro avec le solvant ; égalité de pénombre.</li><li>α &gt; 0 : dextrogyre ; α &lt; 0 : lévogyre.</li></ul></>,
      texte: <>En milieu acide, le saccharose s’hydrolyse en glucose et fructose (« sucre inverti ») : saccharose + eau → glucose + fructose. Pouvoirs rotatoires spécifiques : saccharose +66,5 ; glucose +52,7 ; fructose −92,4. On suit α au cours du temps dans le tube du polarimètre.</>,
      tache: { type: 'qcm', q: 'Pourquoi α devient-il négatif au cours de la réaction ?', ordreFixe: true, bonne: 0,
        options: ['Le fructose formé est fortement lévogyre', 'Le saccharose devient lévogyre en milieu acide', 'La lumière tourne dans l’autre sens quand T monte', 'Le glucose formé est fortement lévogyre'],
        expl: 'Le saccharose (dextrogyre) disparaît ; il se forme autant de glucose (+52,7) que de fructose (−92,4) : le mélange final est lévogyre. Chaque valeur de α correspond à un avancement : le polarimètre permet de suivre la cinétique sans prélever.',
        indice: 'Faites la somme des contributions du glucose et du fructose formés en quantités égales.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Loi de Biot', retenir: <><SvgBiotCarte/><ul style={ULS}><li>Identifier (signe et valeur de [α]), doser (c), suivre une transformation.</li><li>ℓ en dm, c en g/mL.</li></ul></>,
      texte: <>Vous savez extraire des données d’une banque, mesurer une température de fusion au banc Kofler, relever un palier de distillation, mesurer un indice à une température donnée et le ramener à 20{NB}°C, mesurer une densité au pycnomètre, mesurer un pouvoir rotatoire au polarimètre de Laurent et exploiter la loi de Biot, et surtout interpréter les écarts aux tables (pureté, température, conditions). En exploration, identifiez un liquide et un solide inconnus avec les quatre appareils.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration : paillasse d’identification ----------
  const tirerInconnus = () => { const r = M.hasard(); const l = M.ORDRE_LIQ[Math.floor(r() * M.ORDRE_LIQ.length)], s = M.ORDRE_SOL[Math.floor(r() * M.ORDRE_SOL.length)]; return { l, s, imp: r() < 0.35 ? 0.08 : 0 }; };
  const [inc, setInc] = useState(tirerInconnus);
  const [app, setApp] = useState('kofler');
  const [cur, setCur] = useState(60), [T, setTabbe] = useState(22), [nLu, setNLu] = useState(1.40), [pyc, setPyc] = useState('vide'), [theta, setTheta] = useState(30), [tube, setTube] = useState('inconnu');
  const [carnet, setCarnet] = useState({}), [rep, setRep] = useState({ l: '', s: '', ok: null }), [touche, setTouche] = useState(false);
  const [tInv, setTInv] = useState(0), [jouInv, setJouInv] = useState(false), tRef = useRef(0);
  useEffect(() => { tRef.current = tInv; }, [tInv]);
  useEffect(() => {
    if (!jouInv) return undefined;
    let raf = 0, der = performance.now(), c = tRef.current;
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; c = Math.min(120, c + dt * 12); setTInv(c); if (c >= 120) setJouInv(false); else raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [jouInv]);
  const Lq = M.LIQUIDES[inc.l], So = M.SOLIDES[inc.s], fu = M.fusion(So.tf, inc.imp);
  const nVrai = Math.round(M.nA(Lq.n, T) * 1e4) / 1e4, pes = M.pesees(Lq.rho);
  const masse = pyc === 'vide' ? pes.mVide : pyc === 'eau' ? pes.mEau : pes.mLiq;
  const xInv = 1 - Math.exp(-K_INV * tInv), alphaTube = tube === 'eau' ? 0 : tube === 'inconnu' ? M.biot(Lq.alpha, 1, Lq.rho) : M.alphaInversion(0.10, 2, xInv);
  const noter = (k, v) => { setTouche(true); setCarnet(c => ({ ...c, [k]: v })); };
  const nouvelle = () => { setInc(tirerInconnus()); setCarnet({}); setRep({ l: '', s: '', ok: null }); setCur(60); setNLu(1.40); setPyc('vide'); setTheta(30); setTInv(0); setJouInv(false); };
  const verifierId = () => setRep(x => ({ ...x, ok: x.l === inc.l && x.s === inc.s, vu: true }));
  const inviteApp = !touche;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('ident'), [defi, setDefi] = useState(null);
  const nouveauDefi = ty => { const r = M.hasard(); setDefi(ty === 'ident' ? { genre: 'ident', d: M.tirageLiquide(r), choix: '', verifie: false } : { genre: 'biot', d: M.tirageBiot(r), rep: '', verifie: false }); };
  const choisirDefi = ty => { setTypeDefi(ty); nouveauDefi(ty); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const verifier = () => {
    if (defi.genre === 'ident') {
      const ok = defi.choix === defi.d.id, msg = !defi.choix ? 'Choisissez une espèce.' : ok ? '✓ Bonne identification : les grandeurs concordent.' : 'Ramenez l’indice à 20 °C, calculez la densité, puis cherchez l’espèce compatible avec toutes les grandeurs (Teb, n²⁰, d, α).';
      setDefi(x => ({ ...x, verifie: true, ok, msg })); if (defi.choix) noterI(ok); return;
    }
    const d = defi.d, tol = 0.03, ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, tol);
    const msg = ok ? `✓ Juste : c ≈ ${nb(d.vrai, 3)} g/mL.` : diagnostiquer(defi.rep, d.vrai, { pieges: [[d.alpha / 66.5, 'N’oubliez pas la longueur du tube.'], [d.alpha / (66.5 * d.l * 10), 'ℓ s’exprime en dm.'], [d.alpha * 66.5 * d.l, 'Il faut diviser α par [α] × ℓ.']], tol });
    setDefi(x => ({ ...x, verifie: true, ok, msg })); noterB(ok);
  };
  const dd = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['ident', 'Identifier un liquide'], ['biot', 'Loi de Biot']].map(([ty, l]) => <button key={ty} onClick={() => choisirDefi(ty)} aria-pressed={typeDefi === ty} style={stylePetitBouton(typeDefi === ty, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'ident' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : identifier un liquide inconnu</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Cahier de laboratoire : palier de distillation à <strong>{nb(dd.teb, 1)}{NB}°C</strong> (1{NB}013{NB}hPa) ; indice lu <strong>{nb(dd.nT, 4)}</strong> à <strong>{dd.T}{NB}°C</strong> ; pycnomètre : vide {nombre(dd.mVide)}{NB}g, plein d’eau {nombre(dd.mEau)}{NB}g, plein du liquide {nombre(dd.mLiq)}{NB}g ; polarimètre, liquide pur en tube de 1{NB}dm : α = {dd.alpha > 0 ? '+' : dd.alpha < 0 ? '−' : ''}{nb(Math.abs(dd.alpha), 1)}°.</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Espèce
        <select value={defi.choix} onChange={ev => setDefi(x => ({ ...x, choix: ev.target.value, verifie: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{M.ORDRE_LIQ.map(k => <option key={k} value={k}>{M.LIQUIDES[k].nom}</option>)}</select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>n²⁰ = n<sub>T</sub> + 4,5 × 10⁻⁴ × (T − 20) ; d = <Frac haut="m₂ − m₀" bas="m₁ − m₀"/> ; un liquide non chiral donne α = 0.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : concentration d’un sirop de saccharose</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Solution de saccharose ([α] = +66,5{NB}°·dm⁻¹·g⁻¹·mL), tube de <strong>{dd.l}{NB}dm</strong> : α = <strong>+{nb(dd.alpha, 1)}°</strong>. Calculez c en g/mL (2 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>c = <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(x => ({ ...x, rep: ev.target.value, verifie: false }))} aria-label="Votre concentration en grammes par millilitre" style={{ ...champ, width: 110 }}/>{NB}g/mL</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>c = <Frac haut="α" bas="[α] × ℓ"/>, ℓ en dm.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && (defi.genre === 'ident' ? !!defi.choix : !!String(defi.rep).trim())} key={defi.msg}>
      {defi.genre === 'ident' ? <>n²⁰ = {nb(dd.nT, 4)} + 4,5 × 10⁻⁴ × ({dd.T} − 20) ≈ {nb(M.corrige20(dd.nT, dd.T), 4)} ; d = <Frac haut={nb(dd.mLiq - dd.mVide, 3)} bas={nb(dd.mEau - dd.mVide, 3)}/> ≈ {nb(M.densitePycno(dd.mVide, dd.mEau, dd.mLiq), 3)} ; Teb {nb(dd.teb, 1)}{NB}°C : <strong>{M.LIQUIDES[dd.id].nom}</strong>.</>
        : <>c = <Frac haut={nb(dd.alpha, 1)} bas={`66,5 × ${dd.l}`}/> ≈ <strong>{nb(dd.vrai, 3)}{NB}g/mL</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'ident' ? <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Banque de données (20 °C, 1 013 hPa)</div>{tableLiq(M.ORDRE_LIQ)}</div>
    : <Polarimetre alpha={dd.alpha} theta={dd.alpha} etroit={etroit} titre="Égalité de pénombre obtenue"/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Données</strong> : valeurs usuelles des tables (CRC Handbook, fiches fournisseurs), arrondies : n²⁰D, masse volumique à 20 °C, Teb sous 1 013 hPa, Tfus, [α]²⁰D. Selon les sources, les dernières décimales varient légèrement.</li>
      <li><strong>Indice et température</strong> : variation prise égale à −4,5 × 10⁻⁴ par °C pour tous les liquides organiques (ordre de grandeur usuel, de −4 à −6 × 10⁻⁴ selon le liquide) ; pour l’eau, elle est environ quatre fois plus faible.</li>
      <li><strong>Densité</strong> : le pycnomètre donne la densité par rapport à l’eau à la même température (d²⁰₂₀) ; les tables donnent souvent la masse volumique en g/mL (ou d²⁰₄) : l’écart, environ 0,2 %, vient de la masse volumique de l’eau à 20 °C (0,998 g/mL).</li>
      <li><strong>Banc Kofler</strong> : échelle linéaire et étalonnage supposé parfait ; l’effet d’une impureté (fusion abaissée et étalée) est un modèle illustratif.</li>
      <li><strong>Polarimètre de Laurent</strong> : angle de pénombre choisi (6°) ; une seconde égalité existe vers ±90° (plages très claires), peu sensible : on utilise l’égalité de pénombre. Inversion du saccharose : vitesse choisie, sans mutarotation du glucose ; pouvoirs rotatoires des tables (glucose à l’équilibre).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(x => !x)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(x => ({ ...x, essayer: !x.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Mesurez l’indice du même liquide à 15 °C puis à 30 °C : de combien change-t-il ?</li>
        <li>Le solide fond-il net ? Sinon, que soupçonner ?</li>
        <li>Au polarimètre, le liquide inconnu fait-il tourner la lumière ? Qu’en déduire ?</li>
        <li>Lancez l’inversion du saccharose : à quel moment α passe-t-il par zéro ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(x => ({ ...x, retenir: !x.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Une seule grandeur suffit rarement : on en confronte plusieurs aux tables.</li>
        <li>Écart aux tables : impureté, température, étalonnage, pression.</li>
        <li>n²⁰ = n<sub>T</sub> + 4,5 × 10⁻⁴ × (T − 20) ; d = rapport des masses de liquide et d’eau.</li>
        <li>Loi de Biot : α = [α] × ℓ × c (ℓ en dm, c en g/mL).</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'banque') return <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Extrait d’une banque de données</div>{tableLiq(['ethanol', 'acetate', 'cyclohexane'])}</div>;
    if (idE === 'kofler') return <Kofler deb={121.4} fin={122} curseur={122} etroit={etroit} nom="poudre blanche"/>;
    if (idE === 'ecart') return <Kofler deb={110} fin={119} curseur={110} etroit={etroit} nom="lot impur"/>;
    if (idE === 'mixte') return <Kofler deb={133.6} fin={134.2} curseur={134} etroit={etroit} nom="mélange avec l’aspirine"/>;
    if (idE === 'palier') return <div style={styleBoite}><div style={{ fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Banque de données (1 013 hPa)</div>{tableLiq(['acetone', 'acetate', 'ethanol', 'cyclohexane', 'propanol'])}</div>;
    if (idE === 'abbe') return <Abbe nVrai={Math.round(P.nT * 1e4) / 1e4} nLu={Math.round(P.nT * 1e4) / 1e4} T={P.T} etroit={etroit}/>;
    if (idE === 'compare') return <div style={styleBoite}>{tableLiq(['ethanol', 'acetate', 'propanol', 'cyclohexane'])}</div>;
    if (idE === 'densite') return <Pycnometre etape="liquide" masse={PY.l} etroit={etroit}/>;
    if (idE === 'eau') return <Pycnometre etape="liquide" masse={M.pesees(0.8045).mLiq} etroit={etroit} titre="Le fût « éthanol » au pycnomètre"/>;
    if (idE === 'laurent') return <Polarimetre alpha={0} theta={0} etroit={etroit} tube="eau" titre="Réglage du zéro"/>;
    if (idE === 'biot') return <Polarimetre alpha={P.sac.alpha} theta={P.sac.alpha} etroit={etroit} titre="Solution de saccharose, tube de 2 dm"/>;
    if (idE === 'inversion') return <GrapheInversion pts={Array.from({ length: 61 }, (_, i) => ({ t: 2 * i, a: M.alphaInversion(0.10, 2, 1 - Math.exp(-K_INV * 2 * i)) }))} etroit={etroit}/>;
    return <SvgBiotCarte/>;
  };

  const ONGLETS = [['kofler', 'Banc Kofler (solide)'], ['abbe', 'Réfractomètre (liquide)'], ['pyc', 'Pycnomètre (liquide)'], ['polar', 'Polarimètre']];
  const instrument = app === 'kofler' ? <>
      <Kofler deb={fu.deb} fin={fu.fin} curseur={cur} onCurseur={v => { setTouche(true); setCur(v); }} invite={inviteApp} etroit={etroit} nom="solide inconnu"/>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}><button type="button" onClick={() => noter('tf', `${nb(cur, 0)} °C`)} style={styleBouton(true, BLEU)}>Noter la lecture</button></div>
      <div style={{ fontSize: 13, color: KIT.txt2, textAlign: 'center' }}>Faites glisser le curseur orange jusqu’au front de fusion (limite entre poudre et liquide).</div></>
    : app === 'abbe' ? <>
      <Abbe nVrai={nVrai} nLu={nLu} onN={v => { setTouche(true); setNLu(v); }} T={T} invite={inviteApp} etroit={etroit}/>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={() => { setTouche(true); setNLu(v => Math.max(1.33, Math.round((v - 1e-2) * 1e4) / 1e4)); }} style={stylePetitBouton(false)}>− 0,01</button>
        <button type="button" onClick={() => { setTouche(true); setNLu(v => Math.min(1.53, Math.round((v + 1e-2) * 1e4) / 1e4)); }} style={stylePetitBouton(false)}>+ 0,01</button>
        <button type="button" onClick={() => setNLu(v => Math.round((v - 1e-4) * 1e4) / 1e4)} style={stylePetitBouton(false)}>− 0,0001</button>
        <button type="button" onClick={() => setNLu(v => Math.round((v + 1e-4) * 1e4) / 1e4)} style={stylePetitBouton(false)}>+ 0,0001</button>
        <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Prismes à <select value={T} onChange={ev => setTabbe(Number(ev.target.value))} style={{ ...champ, minHeight: 36 }}>{[15, 18, 20, 22, 25, 28, 30].map(v => <option key={v} value={v}>{v} °C</option>)}</select></label>
        <button type="button" onClick={() => noter('n', `${nb(nLu, 4)} à ${T} °C`)} style={styleBouton(true, BLEU)}>Noter n</button>
      </div></>
    : app === 'pyc' ? <>
      <Pycnometre etape={pyc} masse={masse} etroit={etroit}/>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
        {[['vide', 'Peser vide'], ['eau', 'Remplir d’eau et peser'], ['liquide', 'Remplir du liquide et peser']].map(([k, l]) => <button key={k} type="button" onClick={() => { setPyc(k); noter(`m_${k}`, `${nombre(k === 'vide' ? pes.mVide : k === 'eau' ? pes.mEau : pes.mLiq)} g`); }} style={stylePetitBouton(pyc === k, BLEU)}>{l}</button>)}
      </div></>
    : <>
      <Polarimetre alpha={alphaTube} theta={theta} onTheta={v => { setTouche(true); setTheta(v); }} invite={inviteApp} etroit={etroit} tube={tube === 'eau' ? 'eau' : 'solution'}/>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Tube : <select value={tube} onChange={ev => { setTube(ev.target.value); setJouInv(false); setTInv(0); }} style={{ ...champ, minHeight: 36 }}>
          <option value="eau">eau (réglage du zéro)</option><option value="inconnu">liquide inconnu pur (1 dm)</option><option value="inv">saccharose 0,10 g/mL + acide (2 dm)</option></select></label>
        <button type="button" onClick={() => setTheta(v => Math.round((v - 0.1) * 10) / 10)} style={stylePetitBouton(false)}>− 0,1°</button>
        <button type="button" onClick={() => setTheta(v => Math.round((v + 0.1) * 10) / 10)} style={stylePetitBouton(false)}>+ 0,1°</button>
        <button type="button" onClick={() => noter('alpha', `${theta >= 0 ? '+' : '−'}${nb(Math.abs(theta), 1)}°${tube === 'inv' ? ` à t = ${Math.round(tInv)} min` : ''}`)} style={styleBouton(true, BLEU)}>Noter α</button>
      </div>
      {tube === 'inv' && <div style={{ display: 'grid', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6 }}>{jouInv ? <button type="button" onClick={() => setJouInv(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => { if (reduitMvt()) { setTInv(120); return; } if (tInv >= 120) setTInv(0); setJouInv(true); }} style={styleBouton(true, BLEU)}>▶ Faire avancer l’inversion</button>}</div>
        <div style={{ fontSize: 13.5, color: KIT.txt2, textAlign: 'center' }}>t = {Math.round(tInv)}{NB}min : retrouvez l’égalité de pénombre à chaque instant.</div>
        <GrapheInversion pts={Array.from({ length: Math.max(2, Math.round(tInv / 2) + 1) }, (_, i) => { const t = Math.min(tInv, 2 * i); return { t, a: M.alphaInversion(0.10, 2, 1 - Math.exp(-K_INV * t)) }; })} tCur={tInv} etroit={etroit}/>
      </div>}</>;
  const exploration = (
    <div className="rgp-ex">
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{ONGLETS.map(([k, l]) => <button key={k} type="button" aria-pressed={app === k} onClick={() => setApp(k)} style={stylePetitBouton(app === k, BLEU)}>{l}</button>)}</div>
      <div className="rgp-duo">
        <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>{instrument}</div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div style={styleBoite}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt }}>Mon cahier de laboratoire</div>
            <div style={{ fontSize: 13, color: KIT.txt2, margin: '2px 0 6px' }}>Liquide inconnu : palier de distillation relevé à {nb(Math.round(Lq.teb * 2) / 2, 1)}{NB}°C (1{NB}013{NB}hPa).</div>
            {[['tf', 'Tfus du solide'], ['n', 'indice du liquide'], ['m_vide', 'pycnomètre vide'], ['m_eau', 'plein d’eau'], ['m_liquide', 'plein du liquide'], ['alpha', 'angle α']].map(([k, l]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, color: KIT.txt, padding: '2px 0', borderBottom: '1px dashed #e2e8f0' }}><span>{l}</span><strong>{carnet[k] || '—'}</strong></div>)}
          </div>
          <div style={styleBoite}>
            <Section titre="Banque de données" ouvert={ouv.banque} onBascule={() => setOuv(x => ({ ...x, banque: !x.banque }))}>{tableLiq(M.ORDRE_LIQ)}<div style={{ height: 8 }}/>{tableSol(M.ORDRE_SOL)}</Section>
          </div>
          <div style={styleBoite}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt }}>Mon identification</div>
            <label style={{ ...lbl, display: 'block', marginTop: 6 }}>Liquide <select value={rep.l} onChange={ev => setRep(x => ({ ...x, l: ev.target.value, vu: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{M.ORDRE_LIQ.map(k => <option key={k} value={k}>{M.LIQUIDES[k].nom}</option>)}</select></label>
            <label style={{ ...lbl, display: 'block', marginTop: 6 }}>Solide <select value={rep.s} onChange={ev => setRep(x => ({ ...x, s: ev.target.value, vu: false }))} style={{ ...champ, display: 'block', width: '100%' }}><option value="">choisir…</option>{M.ORDRE_SOL.map(k => <option key={k} value={k}>{M.SOLIDES[k].nom}</option>)}</select></label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              <button type="button" onClick={verifierId} disabled={!rep.l || !rep.s} style={styleBouton(true, '#15803d')}>Vérifier</button>
              <button type="button" onClick={nouvelle} style={styleBouton(false)}><Pic n="refresh"/>Nouveaux inconnus</button>
            </div>
            {rep.vu && <div role="status" style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: rep.ok ? '#15803d' : '#b91c1c' }}>{rep.ok ? `✓ Exact${inc.imp ? ' (et le solide était impur : fusion abaissée et étalée)' : ''}.` : `✗ Liquide : ${rep.l === inc.l ? 'juste' : 'non'} ; solide : ${rep.s === inc.s ? 'juste' : 'non'}. Confrontez plusieurs grandeurs et corrigez l’indice à 20 °C.`}</div>}
          </div>
        </div>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Mesurez avec chaque appareil (onglets), notez vos lectures, puis identifiez le liquide et le solide.</div>}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rgp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .rgp-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .rgp-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .rgp-duo { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }
        .rgp-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @keyframes rgpp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .rgp-pulse { animation: rgpp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .rgp-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Reconnaître une espèce : température de fusion, indice de réfraction, densité, pouvoir rotatoire</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Mesurer des grandeurs physiques caractéristiques avec les appareils du laboratoire, les comparer à une banque de données et interpréter les écarts.</div>
      {!enExplore && <div className={`rgp-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'ident' ? suiviI : suiviB}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1000, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
