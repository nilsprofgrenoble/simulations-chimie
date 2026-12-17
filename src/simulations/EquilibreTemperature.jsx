import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./eqtModele";
import { ReacteurAnime, TableDonnees, SvgDeltaG, SvgRendement, SvgRetenirHess, SvgRetenirVantHoff, SvgRetenirDeltaG, SvgRetenirPression, SvgRetenirQr } from "./EqtScenes";

// ====================================================
// SIM 441 — « Équilibre et température : ΔrH°, ΔrS°, ΔrG° et K° » (BTS Métiers de la chimie, Synthèse, chapitre « Cinétique et thermodynamique »).
//  Référentiel, module « Quels paramètres faire évoluer pour optimiser une transformation chimique ? » (texte exact) :
//  « À l’aide de données tabulées, déterminer l’enthalpie standard de réaction afin de prévoir l’influence de la température sur le rendement d’une réaction et afin d’adapter les échangeurs thermiques aux réacteurs. » ;
//  « Prévoir le sens d’évolution spontanée d'un système physicochimique par comparaison de Qr et K°. » ; « À l’aide de données tabulées, déterminer une entropie standard de réaction. » ;
//  « À l’aide de données tabulées, déterminer une enthalpie libre standard de réaction à une température donnée. » ; « Relier l’enthalpie libre standard de réaction à la constante thermodynamique d’équilibre. » ;
//  « Choisir le(s) paramètre(s) qui permet(tent) d'augmenter le rendement d'une transformation. » ; notion « Loi de Van’t Hoff ».
//  Situation réelle : synthèse du méthanol CO(g) + 2 H₂(g) = CH₃OH(g) (données CRC). Hypothèses : approximation d'Ellingham, gaz parfaits, P° = 1 bar.
//  Notations : ΔfH°, S°, ΔrH°, ΔrS°, ΔrG°, K°, R, T (K), Q_r, y (fraction molaire), P, P°.
// ====================================================
const NB = M.NB, nb = M.nbf, sci = M.sci;
const SIM_ID = 441, CLE = 'eqt-guide-v1';
declarerDefis(SIM_ID, [['tables', 'ΔrH°, ΔrS° ou ΔrG° avec les tables'], ['K', 'K° à une température donnée']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const kJ = `${NB}kJ/mol`, JK = `${NB}J·K⁻¹·mol⁻¹`;
const dr = l => <>Δ<sub>r</sub>{l}°</>;
const MD = () => <msub><mi>Δ</mi><mi>r</mi></msub>;
const MET = M.reaction('methanol'), DH = M.deltaH(MET), DS = M.deltaS(MET);

export function SimulationEquilibreTemperature() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviT, noterT] = useCompteurDefi(), [suiviK, noterK] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, autres: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'enthalpie', titre: 'L’enthalpie standard de réaction',
      texte: <>À l’usine, on synthétise le méthanol à partir de monoxyde de carbone et de dihydrogène, vers 250{NB}°C, sous 50 à 100{NB}bar, avec un catalyseur : <strong>CO(g) + 2 H<sub>2</sub>(g) = CH<sub>3</sub>OH(g)</strong>. Avec les <strong>enthalpies standard de formation</strong> Δ<sub>f</sub>H° du tableau, on calcule l’<strong>enthalpie standard de réaction</strong> : <Formule>{MD()}<mi>H</mi><mo>°</mo><mo>=</mo><mo>Σ</mo><mi>ν</mi><mo>·</mo><msub><mi>Δ</mi><mi>f</mi></msub><mi>H</mi><mo>°</mo></Formule> où ν est le coefficient de l’espèce dans l’équation, compté positivement pour un produit et négativement pour un réactif.</>,
      tache: { type: 'num', q: <>Que vaut {dr('H')} de la synthèse du méthanol, en kJ/mol ?</>, unite: 'kJ/mol', vrai: DH, tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'ΔrH°',
        calcul: ['ΔrH° = ΔfH°(CH₃OH) − ΔfH°(CO) − 2 × ΔfH°(H₂).', 'ΔrH° = −201,0 − (−110,5) − 2 × 0 = −90,5 kJ/mol.', 'ΔfH° d’un corps simple (H₂) est nulle.'],
        pieges: [[-DH, 'Le signe est inversé : produits moins réactifs.', 0.01], [-201.0 - 110.5, 'Les réactifs se soustraient : −201,0 − (−110,5).', 0.01], [-201.0, 'Il manque les réactifs.', 0.01]],
        expl: 'ΔrH° = −201,0 − (−110,5) = −90,5 kJ/mol : la réaction est exothermique.', indice: 'Produits moins réactifs, chacun multiplié par son coefficient ; ΔfH°(H₂) = 0.' } },
    { id: 'vanthoff', titre: 'Chauffer : plus ou moins de méthanol ?',
      retenirTitre: 'Enthalpie standard de réaction', retenir: <><SvgRetenirHess/><ul style={ULS}><li>ΔrH° = Σ ν·ΔfH° : produits +, réactifs −.</li><li>ΔrH° &lt; 0 : réaction exothermique, le réacteur doit être refroidi.</li></ul></>,
      texte: <>Rappel : {dr('H')} = −90,5{kJ} : la réaction est <strong>exothermique</strong>, le réacteur doit être refroidi par un échangeur thermique. La <strong>loi de Van’t Hoff</strong> relie le sens de variation de la constante d’équilibre K° avec la température au signe de {dr('H')}.</>,
      tache: { type: 'qcm', q: 'Pour cette réaction, que devient K° quand on augmente la température ?', ordreFixe: true, bonne: 1,
        options: ['Elle augmente : les molécules vont plus vite', 'Elle diminue, car la réaction est exothermique', 'Elle ne change pas : K° ne dépend que de la réaction', 'Elle augmente seulement si l’on ajoute un catalyseur'],
        expl: 'Pour une réaction exothermique (ΔrH° < 0), K° diminue quand T augmente : chauffer défavorise la formation du méthanol à l’équilibre. Aller plus vite est une question de cinétique, pas d’équilibre ; un catalyseur ne change pas K°.',
        indice: 'Chauffer apporte de l’énergie : le système évolue dans le sens qui en absorbe. Quel sens est-ce ici ?' } },
    { id: 'entropie', titre: 'L’entropie standard de réaction',
      retenirTitre: 'Température et constante d’équilibre', retenir: <><SvgRetenirVantHoff/><ul style={ULS}><li>Exothermique : K° diminue quand T augmente.</li><li>Endothermique : K° augmente quand T augmente.</li></ul></>,
      texte: <>De la même façon, avec les <strong>entropies molaires standard</strong> S° du tableau : <Formule>{MD()}<mi>S</mi><mo>°</mo><mo>=</mo><mo>Σ</mo><mi>ν</mi><mo>·</mo><mi>S</mi><mo>°</mo></Formule> {dr('S')} s’exprime en J·K⁻¹·mol⁻¹. Attention : l’entropie molaire standard d’un corps simple n’est pas nulle.</>,
      tache: { type: 'num', q: <>Que vaut {dr('S')}, en J·K⁻¹·mol⁻¹ ?</>, unite: 'J·K⁻¹·mol⁻¹', vrai: DS, tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'ΔrS°',
        calcul: ['ΔrS° = S°(CH₃OH) − S°(CO) − 2 × S°(H₂) = 239,8 − 197,7 − 2 × 130,7.', 'ΔrS° = −219,3 J·K⁻¹·mol⁻¹.'],
        pieges: [[239.8 - 197.7 - 130.7, 'Il manque le coefficient 2 devant H₂.', 0.01], [239.8 - 197.7, 'S°(H₂) n’est pas nulle : il faut la compter.', 0.01], [-DS, 'Le signe est inversé : produits moins réactifs.', 0.01]],
        expl: 'ΔrS° = 239,8 − 197,7 − 2 × 130,7 = −219,3 J·K⁻¹·mol⁻¹. Elle est négative : 3 molécules de gaz donnent 1 molécule de gaz, le désordre diminue.', indice: 'Même règle que pour ΔrH° : produits moins réactifs, avec les coefficients. Ici, S°(H₂) n’est pas nulle.' } },
    { id: 'G298', titre: 'L’enthalpie libre standard à 25 °C',
      texte: <>L’<strong>enthalpie libre standard de réaction</strong> à la température T (en kelvins) se calcule, en admettant que {dr('H')} et {dr('S')} ne dépendent pas de T : <Formule>{MD()}<mi>G</mi><mo>°</mo><mo>=</mo>{MD()}<mi>H</mi><mo>°</mo><mo>−</mo><mi>T</mi><mo>·</mo>{MD()}<mi>S</mi><mo>°</mo></Formule> Rappel : {dr('H')} = −90,5{kJ} ; {dr('S')} = −219,3{JK} ; T = 298{NB}K.</>,
      tache: { type: 'num', q: <>Que vaut {dr('G')} à 298{NB}K, en kJ/mol ?</>, unite: 'kJ/mol', vrai: M.deltaG(DH, DS, 298), tol: 0.02, affiche: v => nb(v, 1), cs: 3, carnet: 'ΔrG° (298 K)',
        calcul: ['ΔrS° = −219,3 J·K⁻¹·mol⁻¹ = −0,2193 kJ·K⁻¹·mol⁻¹ (même unité d’énergie que ΔrH°).', 'ΔrG° = −90,5 − 298 × (−0,2193) = −90,5 + 65,4 = −25,1 kJ/mol.'],
        pieges: [[DH - 298 * DS, 'ΔrS° est en J : convertissez-la en kJ·K⁻¹·mol⁻¹ avant de la combiner à ΔrH°.', 0.02], [DH + 298 * DS / 1000, 'Attention au signe : −T × (−0,2193) donne un terme positif.', 0.02], [M.deltaG(DH, DS, 25), 'T doit être en kelvins : 25 °C = 298 K.', 0.02]],
        expl: 'ΔrG° = −90,5 + 298 × 0,2193 = −25,1 kJ/mol.', indice: 'Convertissez d’abord ΔrS° en kJ·K⁻¹·mol⁻¹ (divisez par 1 000), puis calculez −T × ΔrS° et ajoutez ΔrH°.' } },
    { id: 'K298', titre: 'La constante d’équilibre à 25 °C',
      texte: <>La constante thermodynamique d’équilibre K° (sans unité) est reliée à {dr('G')} : <Formule><mi>K</mi><mo>°</mo><mo>=</mo><mi>exp</mi><mo>(</mo><mo>−</mo><mfrac><mrow>{MD()}<mi>G</mi><mo>°</mo></mrow><mrow><mi>R</mi><mo>·</mo><mi>T</mi></mrow></mfrac><mo>)</mo></Formule> avec R = 8,314{JK} ; {dr('G')} doit donc être en J/mol. Rappel : {dr('G')} = −25,1{kJ} à 298{NB}K.</>,
      tache: { type: 'num', q: 'Que vaut K° à 298 K (sans unité) ?', unite: '', vrai: M.Kdeg(M.deltaG(DH, DS, 298), 298), tol: 0.05, affiche: v => sci(v), cs: 2, carnet: 'K° (298 K)',
        calcul: ['ΔrG° = −25,1 kJ/mol = −25 100 J/mol.', 'frac(−ΔrG°|R·T) = frac(25 100|8,314 × 298) = 10,1 (sans unité).', 'K° = exp(10,1) ≈ 2,6 × 10⁴ (2,5 × 10⁴ si l’on part de −25,1 arrondi).'],
        pieges: [[Math.exp(25.1 / (8.314 * 298)), 'ΔrG° doit être en J/mol : −25 100 J/mol.', 0.05], [1 / M.Kdeg(M.deltaG(DH, DS, 298), 298), 'Le signe de l’exposant est inversé : K° = exp(−ΔrG° divisée par R·T).', 0.05]],
        expl: 'K° = exp(frac(25 100|8,314 × 298)) ≈ 2,6 × 10⁴ : très grande, l’équilibre est très en faveur du méthanol à 25 °C.', indice: 'Convertissez ΔrG° en J/mol, calculez −ΔrG° divisée par R·T, puis prenez l’exponentielle (touche eˣ).' } },
    { id: 'G523', titre: 'Et à 250 °C ?',
      texte: <>L’usine travaille vers <strong>250{NB}°C</strong>. Rappel : {dr('H')} = −90,5{kJ} ; {dr('S')} = −0,2193{NB}kJ·K⁻¹·mol⁻¹ (approximation d’Ellingham : on suppose ces deux valeurs indépendantes de la température).</>,
      tache: { type: 'num', q: <>Que vaut {dr('G')} à 250{NB}°C, en kJ/mol ?</>, unite: 'kJ/mol', vrai: M.deltaG(DH, DS, 523), tol: 0.02, affiche: v => nb(v, 1), cs: 3, carnet: 'ΔrG° (523 K)',
        calcul: ['T = 250 + 273 = 523 K.', 'ΔrG° = −90,5 − 523 × (−0,2193) = −90,5 + 114,7 = +24,2 kJ/mol.'],
        pieges: [[M.deltaG(DH, DS, 250), 'T doit être en kelvins : 250 °C = 523 K.', 0.02], [DH - 523 * DS, 'ΔrS° doit être en kJ·K⁻¹·mol⁻¹.', 0.02]],
        expl: 'ΔrG° = −90,5 + 523 × 0,2193 = +24,2 kJ/mol : elle est devenue positive.', indice: 'Convertissez 250 °C en kelvins (+ 273), puis même calcul qu’à 298 K.' } },
    { id: 'K523', titre: 'Le signe de l’enthalpie libre',
      texte: <>Rappel : {dr('G')} = −25,1{kJ} à 298{NB}K et +24,2{kJ} à 523{NB}K. Le graphique montre {dr('G')} selon T.</>,
      tache: { type: 'qcm', q: 'À 523 K, que peut-on dire de K° ?', ordreFixe: true, bonne: 3,
        options: ['K° est négative, car ΔrG° est positive', 'K° vaut 1, car la réaction est à l’équilibre', 'K° est très grande, comme à 25 °C', 'K° est plus petite que 1, mais positive'],
        expl: 'ΔrG° > 0 donne −ΔrG° divisée par R·T négative, donc K° = exp(…) < 1 (ici K° ≈ 3,8 × 10⁻³). Une exponentielle n’est jamais négative. Sous 1 bar, très peu de méthanol se forme.',
        indice: 'Que vaut l’exponentielle d’un nombre négatif : plus grande ou plus petite que 1 ?' } },
    { id: 'pression', titre: 'Le rôle de la pression',
      retenirTitre: 'Enthalpie libre et constante d’équilibre', retenir: <><SvgRetenirDeltaG/><ul style={ULS}><li>T en kelvins ; ΔrH° et T·ΔrS° dans la même unité.</li><li>Le signe de ΔrG° dit si K° est plus grande ou plus petite que 1.</li></ul></>,
      texte: <>Le graphique donne le rendement en méthanol à l’équilibre (1{NB}mol de CO et 2{NB}mol de H<sub>2</sub> au départ) selon la température, pour trois pressions. Dans l’équation, 3 molécules de gaz donnent 1 molécule de gaz.</>,
      tache: { type: 'qcm', q: 'À 523 K, comment obtenir plus de méthanol à l’équilibre ?', ordreFixe: true, bonne: 0,
        options: ['En augmentant la pression dans le réacteur', 'En diminuant la pression, pour libérer les gaz', 'En ajoutant davantage de catalyseur dans le réacteur', 'La pression n’a pas d’effet sur un équilibre'],
        expl: 'Le rendement augmente avec la pression : une pression plus forte favorise le côté de l’équation qui compte le moins de molécules de gaz. Le catalyseur accélère l’arrivée à l’équilibre sans changer sa composition.',
        indice: 'Comparez les trois courbes à 523 K.' } },
    { id: 'compromis', titre: 'Pourquoi pas à 25 °C ?',
      texte: <>À 25{NB}°C, K° vaut environ 2,6 × 10<sup>4</sup> et le rendement à l’équilibre est presque de 100{NB}%. Pourtant, l’usine travaille vers 250{NB}°C, sous forte pression, avec un catalyseur au cuivre, et recycle les gaz qui n’ont pas réagi après avoir condensé le méthanol formé.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne pas travailler à 25 °C ?', ordreFixe: true, bonne: 2,
        options: ['Parce que K° est trop petite à 25 °C', 'Parce que le méthanol se décomposerait à 25 °C', 'Parce que la réaction serait beaucoup trop lente', 'Parce que le catalyseur ne sert qu’à haute pression'],
        expl: 'À 25 °C, l’équilibre est favorable mais la réaction est beaucoup trop lente, même avec le catalyseur. On choisit un compromis : assez chaud pour aller vite, sous forte pression pour garder un bon rendement, et on recycle les gaz (on élimine le produit en le condensant).',
        indice: 'Le rendement à l’équilibre ne dit pas en combien de temps on l’atteint.' } },
    { id: 'Qr', titre: 'Le quotient de réaction',
      retenirTitre: 'Pression et équilibre', retenir: <><SvgRetenirPression/><ul style={ULS}><li>Une pression plus forte favorise le côté le moins gazeux.</li><li>Un catalyseur ne change ni K° ni le rendement à l’équilibre.</li></ul></>,
      texte: <>Dans le réacteur, à 523{NB}K et sous P = 100{NB}bar, un prélèvement donne les fractions molaires y<sub>CH₃OH</sub> = 0,25 ; y<sub>CO</sub> = 0,25 ; y<sub>H₂</sub> = 0,50. Pour des gaz parfaits, l’activité d’un gaz est sa pression partielle divisée par P° = 1{NB}bar : <Formule><msub><mi>a</mi><mi>i</mi></msub><mo>=</mo><mfrac><msub><mi>p</mi><mi>i</mi></msub><mrow><mi>P</mi><mo>°</mo></mrow></mfrac><mo>=</mo><mfrac><mrow><msub><mi>y</mi><mi>i</mi></msub><mo>·</mo><mi>P</mi></mrow><mrow><mi>P</mi><mo>°</mo></mrow></mfrac></Formule> Le quotient de réaction s’écrit alors avec les activités : <Formule><msub><mi>Q</mi><mi>r</mi></msub><mo>=</mo><mfrac><msub><mi>a</mi><mrow><mi>C</mi><msub><mi>H</mi><mn>3</mn></msub><mi>O</mi><mi>H</mi></mrow></msub><mrow><msub><mi>a</mi><mrow><mi>C</mi><mi>O</mi></mrow></msub><mo>·</mo><msubsup><mi>a</mi><mrow><msub><mi>H</mi><mn>2</mn></msub></mrow><mn>2</mn></msubsup></mrow></mfrac></Formule></>,
      tache: { type: 'num', q: <>Que vaut Q<sub>r</sub> (sans unité) ?</>, unite: '', vrai: M.QrMethanol(0.25, 0.25, 0.5, 100), tol: 0.02, affiche: v => sci(v), cs: 2, carnet: 'Q_r',
        calcul: ['a(CH₃OH) = frac(0,25 × 100|1) = 25 ; a(CO) = 25 ; a(H₂) = frac(0,50 × 100|1) = 50.', 'Q_r = frac(a(CH₃OH)|a(CO) × a(H₂)²) = frac(25|25 × 50²) = frac(1|2 500).', 'Q_r = 4,0 × 10⁻⁴.'],
        pieges: [[4, 'Il faut passer des fractions molaires aux activités : a = y × P / P°, avec P = 100 bar.', 0.02], [0.04, 'Il y a trois facteurs de pression au dénominateur (CO et H₂ deux fois) et un seul au numérateur : il reste un facteur frac(1|100²) = 1,0 × 10⁻⁴.', 0.02], [0.02, 'a(H₂) est au carré : 50² = 2 500.', 0.02]],
        expl: 'a(CH₃OH) = 25, a(CO) = 25, a(H₂) = 50, donc Q_r = frac(25|25 × 50²) = 4,0 × 10⁻⁴.', indice: 'Calculez d’abord les trois activités a = y × P / P°, puis le quotient (avec a(H₂) au carré).' } },
    { id: 'sens', titre: 'Dans quel sens évolue le mélange ?',
      texte: <>Rappel : à 523{NB}K, K° ≈ 3,8 × 10<sup>−3</sup> ; dans le prélèvement, Q<sub>r</sub> = 4,0 × 10<sup>−4</sup>.</>,
      tache: { type: 'qcm', q: 'Comment évolue le mélange du réacteur ?', ordreFixe: true, bonne: 1,
        options: ['Dans le sens inverse : le méthanol se décompose', 'Dans le sens direct : il se forme du méthanol', 'Il n’évolue plus : il est à l’équilibre', 'On ne peut pas savoir sans connaître la vitesse'],
        expl: 'Q_r < K° : le système évolue dans le sens direct, Q_r augmente jusqu’à atteindre K°. La vitesse dit seulement en combien de temps.',
        indice: 'Comparez Q_r et K° : le système évolue de façon que Q_r se rapproche de K°.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'Sens d’évolution', retenir: <><SvgRetenirQr/><ul style={ULS}><li>Q_r &lt; K° : sens direct ; Q_r &gt; K° : sens inverse.</li><li>Q_r = K° : équilibre, la composition ne change plus.</li></ul></>,
      texte: <>Vous savez calculer {dr('H')} et {dr('S')} avec des tables, en déduire {dr('G')} à une température donnée et la constante K°, prévoir l’effet de la température (loi de Van’t Hoff) et de la pression, et prévoir le sens d’évolution d’un mélange en comparant Q<sub>r</sub> et K°. En exploration, chauffez et comprimez le réacteur, et comparez d’autres réactions industrielles.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [P, setP] = useState({ Tc: 250, Pb: 50, rx: 'ammoniac', Tx: 700 }), [touche, setTouche] = useState(false);
  const Tk = P.Tc + 273, eq = M.equilibreMethanol(Tk, P.Pb), dGx = M.deltaG(DH, DS, Tk);
  const rx = M.reaction(P.rx), dHr = M.deltaH(rx), dSr = M.deltaS(rx), dGr = M.deltaG(dHr, dSr, P.Tx), Kr = M.Kdeg(dGr, P.Tx), Tir = M.Tinversion(dHr, dSr);
  const choix = (k, v) => { setTouche(true); setP(o => ({ ...o, [k]: v })); };
  const selectChamp = (titre, k, opts, fmt) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={P[k]} onChange={ev => choix(k, typeof P[k] === 'string' ? ev.target.value : Number(ev.target.value))} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(v => <option key={v} value={v}>{fmt(v)}</option>)}</select></label>;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('tables'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: t === 'tables' ? M.tirageTables(r) : M.tirageK(r), rep: '', verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, tol = defi.genre === 'K' ? 0.06 : 0.02, ok = accepte(lireNombre(defi.rep), defi.rep, d.vrai, tol);
    let pieges;
    if (defi.genre === 'tables') pieges = d.cible === 'G' ? [[d.pieges[0], 'ΔrS° est en J·K⁻¹·mol⁻¹ : convertissez-la en kJ avant de la combiner à ΔrH°.'], [d.pieges[1], 'T doit être en kelvins.'], [d.pieges[2], 'Attention au signe : ΔrG° = ΔrH° − T·ΔrS°.']] : [[d.pieges[0], 'Le signe est inversé : produits moins réactifs.']];
    else pieges = [[d.pieges[0], 'Le signe de l’exposant est inversé.'], [d.pieges[1], 'ΔrS° doit être en kJ·K⁻¹·mol⁻¹ dans le calcul de ΔrG°.'], [d.pieges[2], 'T doit être en kelvins.']];
    const msg = ok ? `✓ Juste : ${d.cible === 'H' ? `ΔrH° = ${nb(d.vrai, 1)} kJ/mol` : d.cible === 'S' ? `ΔrS° = ${nb(d.vrai, 1)} J·K⁻¹·mol⁻¹` : defi.genre === 'K' ? `K° = ${sci(d.vrai)}` : `ΔrG° = ${nb(d.vrai, 1)} kJ/mol`}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges.filter(p => Number.isFinite(p[0])), tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (defi.genre === 'tables' ? noterT : noterK)(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['tables', 'Avec les tables'], ['K', 'Constante K°']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {dc.r.nom}</div>
    <div style={{ ...lbl, marginBottom: 6 }}>Réaction : <strong>{dc.r.eq}</strong>.{defi.genre === 'tables'
      ? <> Avec les données du tableau, calculez {dc.cible === 'H' ? <>l’<strong>enthalpie standard de réaction {dr('H')}</strong>, en kJ/mol</> : dc.cible === 'S' ? <>l’<strong>entropie standard de réaction {dr('S')}</strong>, en J·K⁻¹·mol⁻¹</> : <>l’<strong>enthalpie libre standard de réaction {dr('G')}</strong> à <strong>T = {dc.T}{NB}K</strong>, en kJ/mol (approximation d’Ellingham)</>} (3 chiffres significatifs).</>
      : <> On donne {dr('H')} = {nb(dc.dH, 1)}{kJ} et {dr('S')} = {nb(dc.dS, 1)}{JK}. Calculez la constante d’équilibre <strong>K°</strong> à <strong>T = {dc.T}{NB}K</strong> (approximation d’Ellingham : {dr('H')} et {dr('S')} constantes ; 2 chiffres significatifs ; écrivez par exemple 3,2e-4). R = 8,314{JK}.</>}</div>
    <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible === 'H' ? dr('H') : dc.cible === 'S' ? dr('S') : defi.genre === 'K' ? 'K°' : dr('G')} = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Votre résultat" style={{ ...champ, width: 130 }}/>{dc.cible === 'S' ? JK : defi.genre === 'K' ? '' : kJ}</label>
    <IndiceDefi cache={defi.verifie && defi.ok}>{defi.genre === 'tables'
      ? (dc.cible === 'G' ? <>Calculez d’abord {dr('H')} = Σ ν·Δ<sub>f</sub>H° et {dr('S')} = Σ ν·S°, convertissez {dr('S')} en kJ·K⁻¹·mol⁻¹, puis {dr('G')} = {dr('H')} − T·{dr('S')}.</> : <>Produits moins réactifs, chacun multiplié par son coefficient.</>)
      : <>{dr('G')} = {dr('H')} − T·{dr('S')} (en kJ/mol, {dr('S')} convertie), puis K° = exp(−<Frac haut={dr('G')} bas="R·T"/>) avec {dr('G')} en J/mol.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'tables'
        ? <>{dr('H')} = <strong>{nb(dc.dH, 1)}{kJ}</strong> ; {dr('S')} = <strong>{nb(dc.dS, 1)}{JK}</strong>{dc.cible === 'G' ? <> ; {dr('G')} = {nb(dc.dH, 1)} − {dc.T} × ({nb(dc.dS / 1000, 4)}) = <strong>{nb(dc.dG, 1)}{kJ}</strong></> : null}.</>
        : <>{dr('G')} = {nb(dc.dH, 1)} − {dc.T} × ({nb(dc.dS / 1000, 4)}) = {nb(dc.dG, 2)}{kJ} ; K° = exp(−<Frac haut={nb(dc.dG * 1000, 0)} bas={`8,314 × ${dc.T}`}/>) = <strong>{sci(dc.K)}</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && <TableDonnees especes={Object.keys(dc.r.nu)} foc={defi.genre === 'tables' ? (dc.cible === 'S' ? 'S' : dc.cible === 'H' ? 'H' : undefined) : undefined}/>;

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Approximation d’Ellingham</strong> : on suppose ΔrH° et ΔrS° indépendantes de la température (valeurs à 298 K). C’est une approximation : entre 298 et 523 K, l’erreur sur K° reste d’un facteur de l’ordre de 2 pour le méthanol, sans changer les conclusions.</li>
      <li><strong>Méthanol traité comme un gaz</strong> à toute température (équation avec CH₃OH(g)), même à 25 °C où il serait liquide : K° et le rendement de 25 °C sont ceux d’un méthanol gazeux fictif.</li>
      <li><strong>Gaz parfaits</strong>, pression standard P° = 1 bar : l’activité d’un gaz est sa pression partielle divisée par P° ; celle d’un solide pur vaut 1. Sous 100 bar, les gaz réels s’écartent un peu de ce modèle.</li>
      <li><strong>Loi de Van’t Hoff</strong> utilisée sous forme qualitative : le signe de ΔrH° donne le sens de variation de K° avec T.</li>
      <li><strong>Rendement à l’équilibre</strong> : 1 mol de CO et 2 mol de H₂ au départ, sans autre réaction (le CO₂ et l’eau présents dans les gaz industriels sont ignorés). L’équilibre est-il atteint ? Le modèle ne le dit pas : c’est une question de cinétique (catalyseur, durée).</li>
      <li><strong>Données</strong> : ΔfH° et S° des tables usuelles (CRC Handbook) ; conditions industrielles typiques (250 °C, 50 à 100 bar, catalyseur au cuivre et oxyde de zinc). Les compositions du prélèvement de l’étape 10 sont inventées.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>À 1 bar, à partir de quelle température le rendement devient-il très faible ? Comparez à la température où ΔrG° s’annule.</li>
        <li>À 400 °C, quel rendement atteint-on à 200 bar (le maximum) ? Est-ce suffisant pour l’usine ?</li>
        <li>Dans « Autres réactions », le vaporeformage : chauffer favorise-t-il le produit ? Pourquoi ?</li>
        <li>Pour la conversion du monoxyde de carbone, la pression a-t-elle un effet ? Comptez les molécules de gaz.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>ΔrH° = Σ ν·ΔfH° ; ΔrS° = Σ ν·S° ; ΔrG° = ΔrH° − T·ΔrS° (T en K, unités cohérentes).</li>
        <li>K° = exp(−frac(ΔrG°|R·T)) : ΔrG° &lt; 0 donne K° &gt; 1.</li>
        <li>Exothermique : K° diminue quand T augmente (Van’t Hoff). Pression forte : côté le moins gazeux favorisé.</li>
        <li>Q_r &lt; K° : sens direct ; Q_r &gt; K° : sens inverse.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const sceneGuide = () => {
    if (idE === 'enthalpie') return <div style={{ display: 'grid', gap: 8 }}><ReacteurAnime key="g1" T={523} P={50} montre={false} titre="Dans le réacteur de synthèse" etroit={etroit}/><TableDonnees foc="H"/></div>;
    if (idE === 'vanthoff') return <ReacteurAnime key="g2" T={523} P={50} montre={false} titre="Dans le réacteur de synthèse" etroit={etroit}/>;
    if (idE === 'entropie') return <TableDonnees foc="S"/>;
    if (idE === 'G298' || idE === 'K298' || idE === 'G523') return <TableDonnees/>;
    if (idE === 'K523') return <SvgDeltaG dH={DH} dS={DS} points={[[298, '298 K'], [523, '523 K']]} montreInversion={false} etroit={etroit}/>;
    if (idE === 'pression' || idE === 'compromis') return <SvgRendement etroit={etroit}/>;
    return <ReacteurAnime key="g3" T={523} P={100} montre titre="Le réacteur à 250 °C sous 100 bar" etroit={etroit}/>;
  };

  const ligne = (t, v, c) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{t}</span><strong style={{ color: c || KIT.txt }}>{v}</strong></div>;
  const exploration = (
    <div className="eqt-ex">
      <div className="eqt-a" style={{ display: 'grid', gap: 8 }}>
        <ReacteurAnime T={Tk} P={P.Pb} titre="Synthèse du méthanol : chauffez, comprimez" etroit={etroit} invite={!touche} onReglage={o => { setTouche(true); setP(x => ({ ...x, ...o })); }}/>
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Faites glisser le liquide du thermomètre ou tournez l’aiguille du manomètre : les molécules se forment ou se défont jusqu’au nouvel équilibre.</div>}
        <div role="status" style={{ ...styleBoite, padding: '8px 12px' }}>
          {ligne(<>Δ<sub>r</sub>G° à {Tk}{NB}K</>, `${nb(dGx, 1)} kJ/mol`, dGx < 0 ? '#15803d' : '#dc2626')}
          {ligne('K°', sci(eq.K))}
          {ligne('rendement à l’équilibre', `${nb(eq.xi * 100, eq.xi < 0.01 ? 2 : 1)} %`, '#15803d')}
        </div>
        <SvgRendement pressions={[...new Set([1, P.Pb])].sort((a, b) => a - b)} courant={{ T: Tk, P: P.Pb }} etroit={etroit}/>
        <SvgDeltaG dH={DH} dS={DS} Tmarque={Tk} etroit={etroit}/>
      </div>
      <div className="eqt-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}><strong>{P.Tc} °C</strong> ({P.Tc + 273} K) sous <strong>{P.Pb} bar</strong>. Réglez-les sur le thermomètre et le manomètre du réacteur.</div>
          <div style={{ marginTop: 6, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>1 mol de CO et 2 mol de H₂ au départ. Les molécules dessinées sont des « paquets » ; leur nombre suit le rendement à l’équilibre.</div>
          <Section titre="Réglage précis" ouvert={ouv.precis} onBascule={() => setOuv(o => ({ ...o, precis: !o.precis }))}>
            {selectChamp('Température', 'Tc', M.LISTE_TC, v => `${v} °C (${v + 273} K)`)}
            {selectChamp('Pression', 'Pb', M.LISTE_P, v => `${v} bar`)}
          </Section>
        </div>
        <div style={styleBoite}>
          <Section titre={`Autres réactions : ${rx.nom}`} ouvert={ouv.autres} onBascule={() => setOuv(o => ({ ...o, autres: !o.autres }))}>
            {selectChamp('Réaction', 'rx', M.REACTIONS.map(r => r.id), v => M.reaction(v).nom)}
            <div style={{ ...lbl, marginTop: 6, fontWeight: 700 }}>{rx.eq}</div>
            {selectChamp('Température', 'Tx', [298, 500, 700, 900, 1100], v => `${v} K`)}
            <div style={{ marginTop: 8 }}>
              {ligne(<>Δ<sub>r</sub>H°</>, `${nb(dHr, 1)} kJ/mol`)}
              {ligne(<>Δ<sub>r</sub>S°</>, `${nb(dSr, 1)} J·K⁻¹·mol⁻¹`)}
              {ligne(<>Δ<sub>r</sub>G° à {P.Tx}{NB}K</>, `${nb(dGr, 1)} kJ/mol`, dGr < 0 ? '#15803d' : '#dc2626')}
              {ligne('K°', sci(Kr))}
              {ligne('ΔrG° = 0 vers', Number.isFinite(Tir) && Tir > 0 ? `${Math.round(Tir)} K` : 'jamais')}
              <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginTop: 4 }}>{dHr < 0 ? 'Exothermique : chauffer diminue K°.' : 'Endothermique : chauffer augmente K°.'} {rx.dng < 0 ? 'Moins de molécules de gaz côté produits : la pression favorise les produits.' : rx.dng > 0 ? 'Plus de molécules de gaz côté produits : la pression défavorise les produits.' : 'Autant de molécules de gaz de chaque côté : la pression n’a pas d’effet sur l’équilibre.'}</div>
            </div>
          </Section>
        </div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .eqt-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .eqt-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .eqt-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .eqt-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } .eqt-ex > .eqt-a { grid-column: 1; grid-row: 1; } .eqt-ex > .eqt-c { grid-column: 2; grid-row: 1; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Équilibre et température : enthalpie libre et constante K°</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Synthèse du méthanol : avec les tables, prévoir l’effet de la température et de la pression sur l’équilibre.</div>
      {!enExplore && <div className={`eqt-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'tables' ? suiviT : suiviK}/></div>}</div> : null}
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
