import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, ORANGE_GUIDE, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge, reduit } from "./Sti1ForcesScenes";
import { NB, nbf } from "./sti1SignauxModele";
import { BLEU, VERT, ORANGE } from "./SonScenes";
import { SceneBechers, SceneLoupe, SceneDilution, CourbeAlpha, ROSE, SvgCarteFortFaible, SvgCarteEchelle, SvgCarteForce, SvgCarteDilution } from "./PhPaillasse";
import * as A from "./acideStlModele";

// ====================================================
// SIM 147 — « Acides et bases : le pH d'un acide fort ou faible » (TSTL SPCL, « Chimie et développement durable », Acides et bases).
//  Capacités (BO) : estimer le pH d'une solution d'acide fort, de base forte ; écrire l'équation de réaction ; exprimer la constante d'acidité ; comparer la force de deux acides
//  à partir de leur pKa ; prévoir l'influence de la force de l'acide et de la dilution sur le coefficient de dissociation.
//  Parcours 1 : pH-mètre et loupe, fort ou faible. Parcours 2 : Ka, pKa, dilution. Refaite le 22 déc. 2026 (avant : dans AcidesBases.jsx).
//  Notations (ordre d'apparition) : C (mol/L), pH, [H₃O⁺] (mol/L), α coefficient de dissociation (sans unité), Ka, pKa.
// ====================================================
const SIM_ID = 147, CLES = ['acide-stl-guide-v2', 'acide-stl-guide-v2-p2'];
declarerDefis(SIM_ID, [['nature', 'Dire si un acide est fort ou faible'], ['tau', 'Calculer le coefficient de dissociation d’un acide']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const NOMS_PARC = ['1. Fort ou faible ?', '2. Force et dilution'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const HCL = A.ACIDES.hcl, ETH = A.ACIDES.etha, FOR = A.ACIDES.form, CO = 1e-2;
const cc = C => `${A.sci(C)}${NB}mol/L`;
const H3O = <strong style={{ color: ROSE }}>[H₃O⁺]</strong>;
const b1 = (a, C = CO) => ({ nom: a.acide, sous: `${A.sci(C)} mol/L`, ph: A.phAcide(C, a.pKa) });
const B_HCL = b1(HCL), B_ETH = b1(ETH), B_FOR = b1(FOR), B_SOUDE = { nom: 'soude', sous: `${A.sci(CO)} mol/L`, ph: A.phSoude(CO) };
const Equation = ({ a }) => (
  <div style={{ fontSize: 17, fontWeight: 700, color: KIT.txt, textAlign: 'center', padding: '6px 8px', background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 10, lineHeight: 1.5 }}>
    <span style={{ whiteSpace: 'nowrap' }}><span style={{ color: a.coul }}>{a.acide}</span> + H₂O</span>{' '}<span style={{ whiteSpace: 'nowrap' }}>{a.pKa === null ? '→' : '⇌'} <span style={{ color: a.coul }}>{a.base}</span> + <span style={{ color: ROSE }}>H₃O⁺</span></span>
  </div>);
const Crochet = ({ e }) => <><mo>[</mo><mtext>{e}</mtext><mo>]</mo></>;
const F_PH = <Formule><mi>pH</mi><mo>=</mo><mo>−</mo><mi>log</mi><mi>C</mi></Formule>;
const F_BASE = <Formule><mi>pH</mi><mo>=</mo><mn>14</mn><mo>+</mo><mi>log</mi><mi>C</mi></Formule>;
const F_H = <Formule><Crochet e="H₃O⁺"/><mo>=</mo><msup><mn>10</mn><mrow><mo>−</mo><mi>pH</mi></mrow></msup></Formule>;
const F_AL = <Formule><mi>α</mi><mo>=</mo><mfrac><mrow><Crochet e="H₃O⁺"/></mrow><mi>C</mi></mfrac></Formule>;
const F_KA = <Formule><msub><mi>K</mi><mi>a</mi></msub><mo>=</mo><mfrac><mrow><Crochet e="A⁻"/><mo>×</mo><Crochet e="H₃O⁺"/></mrow><mrow><Crochet e="AH"/></mrow></mfrac></Formule>;
const F_PKA = <Formule><mi>p</mi><msub><mi>K</mi><mi>a</mi></msub><mo>=</mo><mo>−</mo><mi>log</mi><msub><mi>K</mi><mi>a</mi></msub></Formule>;
const Ka = <><em>K</em><sub>a</sub></>, pKa = <>p<em>K</em><sub>a</sub></>;

export function SimulationAcideStl() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [sNat, nNat] = useCompteurDefi(), [sTau, nTau] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [parcBrut, setParc] = useEtatPersistant('acide-stl-parcours-v2', 1), parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  // sondes : bécher où plonge la sonde, par étape ; vus : béchers déjà mesurés, par étape
  const [sondes, setSondes] = useState({}), [vus, setVus] = useState({}), [tDil, setTDil] = useState(null);
  const tg = useHorloge(enGuide || enDefi, `guide${mode}${parc}-${guide.etape}`, 1.3);
  const plonger = (id, i) => { setSondes(o => ({ ...o, [id]: i })); if (i >= 0) setVus(o => ({ ...o, [id]: [...new Set([...(o[id] || []), i])] })); };
  const tous = (id, n) => { setVus(o => ({ ...o, [id]: Array.from({ length: n }, (_, i) => i) })); setSondes(o => ({ ...o, [id]: n - 1 })); };
  const nVus = id => (vus[id] || []).length, pDil = tDil === null ? 0 : reduit() ? 1 : Math.min(1, Math.max(0, tg - tDil) / 9);
  const P1 = [
    { id: 'fort', titre: 'Un premier acide',
      texte: <>Voici de l’<strong>acide chlorhydrique</strong>. On a introduit <em>C</em> = 1,0 × 10⁻²{NB}mol de HCl par litre d’eau. HCl cède un proton à l’eau :<div style={{ margin: '8px 0' }}><Equation a={HCL}/></div></>,
      tache: { type: 'action', ok: nVus('fort') > 0, label: 'Plonger pour moi', faire: () => plonger('fort', 0), consigne: 'Faites glisser la sonde du pH-mètre dans le bécher.' } },
    { id: 'h3o', titre: 'Du pH aux ions H₃O⁺',
      texte: <>Le pH-mètre affiche <strong>2,00</strong>. Le pH donne la concentration en ions {H3O}, en mol/L :{F_H}</>,
      tache: { type: 'qcm', q: 'Combien vaut [H₃O⁺] ?', ordreFixe: true, bonne: 1,
        options: ['2,0 mol/L', '1,0 × 10⁻² mol/L', '1,0 × 10² mol/L'],
        expl: '[H₃O⁺] = 10^(−2,00) = 1,0 × 10⁻² mol/L.', indice: 'Remplacez pH par 2,00 dans la formule.' } },
    { id: 'total', titre: 'Où est passé HCl ?',
      texte: <>On avait introduit <em>C</em> = 1,0 × 10⁻²{NB}mol/L de HCl. On trouve {H3O} = 1,0 × 10⁻²{NB}mol/L.</>,
      tache: { type: 'qcm', q: 'Que sont devenues les molécules HCl ?', ordreFixe: true, bonne: 2,
        options: ['Aucune n’a cédé son proton', 'La moitié a cédé son proton', 'Toutes ont cédé leur proton'],
        expl: 'Chaque molécule HCl a donné un ion H₃O⁺ : la réaction avec l’eau est totale. HCl est un acide fort. On écrit une simple flèche →.', indice: 'Une molécule HCl qui réagit donne un ion H₃O⁺. Comparez les deux concentrations.' } },
    { id: 'phfort', titre: 'Prévoir le pH d’un acide fort',
      texte: <>Pour un acide fort, [H₃O⁺] = <em>C</em>. Donc :{F_PH}On dilue l’acide chlorhydrique : <em>C</em> = 1,0 × 10⁻³{NB}mol/L.</>,
      tache: { type: 'num', q: 'pH attendu', unite: '', vrai: 3, tol: 0.02, cs: 1, affiche: v => nbf(v, 1),
        calcul: () => ['pH = −log(1,0 × 10⁻³) = 3,0.'], pieges: [[-3, 'N’oubliez pas le signe − devant le logarithme.'], [2, 'C’est le pH avant la dilution.']],
        expl: 'pH = 3,0. Dix fois moins d’acide fort : le pH augmente de 1.', indice: 'log(10⁻³) = −3.' } },
    { id: 'faible', titre: 'Un deuxième acide',
      texte: <>À droite, de l’<strong>acide éthanoïque</strong>, l’acide du vinaigre. La concentration introduite est <strong>la même</strong> : 1,0 × 10⁻²{NB}mol/L. Pour l’acide chlorhydrique, le pH valait 2,00.</>,
      tache: { type: 'action', ok: (vus.faible || []).includes(1), label: 'Plonger pour moi', faire: () => plonger('faible', 1), consigne: 'Mesurez le pH de l’acide éthanoïque (CH₃COOH).' } },
    { id: 'moins', titre: 'Un pH plus grand',
      texte: <>Même concentration introduite, mais le pH vaut <strong>3,41</strong> au lieu de 2,00.</>,
      tache: { type: 'qcm', q: 'Que contient la solution d’acide éthanoïque ?', ordreFixe: true, bonne: 0,
        options: ['Moins d’ions H₃O⁺ que l’autre', 'Plus d’ions H₃O⁺ que l’autre', 'Autant d’ions H₃O⁺ que l’autre'],
        expl: '[H₃O⁺] = 10^(−3,41) = 3,9 × 10⁻⁴ mol/L : c’est environ 26 fois moins que dans l’acide chlorhydrique.', indice: 'Plus le pH est grand, moins la solution est acide.' } },
    { id: 'compter', titre: 'À la loupe',
      texte: <>La loupe suit <strong>25 molécules</strong> d’acide éthanoïque introduites dans l’eau. Une molécule <strong>dissociée</strong> a cédé son proton : elle est devenue un ion CH₃COO⁻.</>,
      tache: { type: 'num', q: 'Nombre de molécules dissociées', unite: '', vrai: 1, tol: 0.01, cs: 1, affiche: v => nbf(v, 0),
        calcul: () => ['Un seul ion CH₃COO⁻ et un seul ion H₃O⁺ sont visibles : 1 molécule sur 25 est dissociée.'], pieges: [[24, 'Vous avez compté les molécules restées intactes.'], [2, 'Une molécule dissociée donne deux ions : ne la comptez qu’une fois.']],
        expl: 'Une molécule sur 25 seulement. L’acide éthanoïque est un acide faible : sa réaction avec l’eau est limitée.', indice: 'Cherchez les cercles blancs marqués « − ».' } },
    { id: 'alpha', titre: 'Le coefficient de dissociation',
      retenirTitre: 'Acide fort, acide faible', retenir: <><SvgCarteFortFaible/></>,
      texte: <>La proportion de molécules dissociées est le <strong>coefficient de dissociation</strong> α (ou taux d’avancement final) :{F_AL}Ici, {H3O} = 3,9 × 10⁻⁴{NB}mol/L et <em>C</em> = 1,0 × 10⁻²{NB}mol/L.</>,
      tache: { type: 'num', q: 'Coefficient α', unite: '%', vrai: 3.9, tol: 0.03, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['α = frac(3,9 × 10⁻⁴|1,0 × 10⁻²) = 0,039, soit 3,9 %.'], pieges: [[0.039, 'C’est la bonne valeur : écrivez-la en pourcentage.'], [25.6, 'Vous avez inversé le quotient.']],
        expl: 'α = 3,9 % : environ 1 molécule sur 25, comme à la loupe. Pour un acide fort, α = 100 %.', indice: 'Divisez [H₃O⁺] par C, puis multipliez par 100.' } },
    { id: 'fleche', titre: 'Écrire la réaction',
      texte: <>La réaction de l’acide éthanoïque avec l’eau est limitée : à l’équilibre, il reste des molécules CH₃COOH.</>,
      tache: { type: 'qcm', q: 'Quelle est la bonne écriture ?', ordreFixe: true, bonne: 1,
        options: ['CH₃COOH + H₂O → CH₃COO⁻ + H₃O⁺', 'CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺', 'CH₃COOH + H₂O ⇌ CH₃COOH₂⁺ + HO⁻'],
        expl: 'La double flèche ⇌ indique un équilibre : réactifs et produits sont présents ensemble.', indice: 'L’acide cède un proton. La flèche doit montrer que la réaction n’est pas totale.' } },
    { id: 'base', titre: 'Et une base forte ?',
      texte: <>La soude est une base forte : elle est totalement dissociée, et [HO⁻] = <em>C</em>. À 25{NB}°C :{F_BASE}Ici, <em>C</em> = 1,0 × 10⁻²{NB}mol/L.</>,
      tache: { type: 'num', q: 'pH attendu', unite: '', vrai: 12, tol: 0.005, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['pH = 14 + log(1,0 × 10⁻²) = 14 − 2,0 = 12,0.'], pieges: [[16, 'log(10⁻²) est négatif : il faut soustraire 2.'], [2, 'C’est le pH d’un acide fort de même concentration.']],
        expl: 'pH = 12,0 : la sonde le confirme.', indice: 'log(10⁻²) = −2.' } },
    { id: 'bilan1', titre: 'Le bilan',
      retenirTitre: 'Prévoir un pH', retenir: <><SvgCarteEchelle/>{F_PH}{F_BASE}<ul style={ULS}><li>Première formule : acide fort. Seconde : base forte, à 25{NB}°C.</li></ul></>,
      texte: <>Un acide fort est totalement dissocié : son pH se déduit de <em>C</em>. Un acide faible ne l’est qu’en partie : à la même concentration, son pH est plus grand. Le parcours 2 compare des acides faibles entre eux et les dilue.</>,
      tache: null },
  ];
  const P2 = [
    { id: 'ka', titre: 'La constante d’acidité',
      texte: <>L’acide éthanoïque est faible : un équilibre s’établit avec l’eau.<div style={{ margin: '8px 0' }}><Equation a={ETH}/></div>Sa <strong>constante d’acidité</strong> {Ka} s’écrit avec les produits au numérateur et l’acide au dénominateur. L’eau, le solvant, n’y figure pas.</>,
      tache: { type: 'qcm', q: 'Quelle est l’expression de Kₐ ?', ordreFixe: true, bonne: 2,
        options: ['frac([CH₃COOH]|[CH₃COO⁻] × [H₃O⁺])', 'frac([CH₃COO⁻]|[CH₃COOH] × [H₃O⁺])', 'frac([CH₃COO⁻] × [H₃O⁺]|[CH₃COOH])'],
        expl: 'Au numérateur, les deux ions formés. Au dénominateur, l’acide restant. Plus Kₐ est grande, plus l’acide est dissocié.', indice: 'Les produits sont à droite de la double flèche dans l’équation.' } },
    { id: 'pka', titre: 'Le pKa',
      texte: <>Les constantes d’acidité sont de très petits nombres. On préfère le {pKa} :{F_PKA}Pour l’acide éthanoïque, {Ka} = 1,6 × 10⁻⁵.</>,
      tache: { type: 'num', q: 'Valeur du pKa', unite: '', vrai: 4.8, tol: 0.01, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['pKₐ = −log(1,6 × 10⁻⁵) = 4,8.'], pieges: [[-4.8, 'N’oubliez pas le signe − devant le logarithme.']],
        expl: 'pKₐ = 4,8 pour le couple CH₃COOH / CH₃COO⁻.', indice: 'Sur la calculatrice : −log(1,6 × 10⁻⁵).' } },
    { id: 'deux', titre: 'Deux acides faibles',
      retenirTitre: 'La constante d’acidité', retenir: <>{F_KA}{F_PKA}<ul style={ULS}><li>AH : l’acide ; A⁻ : sa base conjuguée.</li></ul></>,
      texte: <>À gauche, l’<strong>acide méthanoïque</strong> HCOOH, que projettent certaines fourmis : son {pKa} vaut 3,8. À droite, l’acide éthanoïque : 4,8. Les concentrations sont égales.</>,
      tache: { type: 'action', ok: nVus('deux') >= 2, label: 'Mesurer pour moi', faire: () => tous('deux', 2), consigne: 'Mesurez le pH des deux solutions.' } },
    { id: 'force', titre: 'Lequel est le plus fort ?',
      texte: <>Un acide est <strong>plus fort</strong> qu’un autre s’il cède plus facilement son proton. Même concentration : pH = 2,93 pour l’acide méthanoïque, pH = 3,41 pour l’acide éthanoïque.</>,
      tache: { type: 'qcm', q: 'Quel est l’acide le plus fort des deux ?', ordreFixe: true, bonne: 0,
        options: ['L’acide méthanoïque, de pKₐ 3,8', 'L’acide éthanoïque, de pKₐ 4,8', 'Aucun : les deux ont la même force'],
        expl: 'L’acide méthanoïque libère plus d’ions H₃O⁺ : son pH est plus petit. C’est aussi lui qui a le pKₐ le plus petit.', indice: 'Celui qui cède le plus de protons donne le pH le plus petit.' } },
    { id: 'loupes', titre: 'Force et dissociation',
      texte: <>À la loupe, à la même concentration : 3 molécules sur 25 sont dissociées pour l’acide méthanoïque ({pKa} = 3,8), 1 sur 25 pour l’acide éthanoïque ({pKa} = 4,8). L’acide hypochloreux HClO, présent dans l’eau de Javel, a un {pKa} de 7,5.</>,
      tache: { type: 'qcm', q: 'Pour HClO à la même concentration, α est…', ordreFixe: true, bonne: 1,
        options: ['plus grand que pour les deux autres', 'plus petit que pour les deux autres', 'compris entre ceux des deux autres'],
        expl: 'Son pKₐ est le plus grand : c’est l’acide le plus faible des trois, donc le moins dissocié (α ≈ 0,2 %).', indice: 'Quand le pKₐ passe de 3,8 à 4,8, α augmente-t-il ou diminue-t-il ?' } },
    { id: 'diluer', titre: 'Diluer dix fois',
      retenirTitre: 'Comparer deux acides', retenir: <><SvgCarteForce/><ul style={ULS}><li>À la même concentration, l’acide le plus fort a le plus grand α et le plus petit pH.</li></ul></>,
      texte: <>On garde l’acide éthanoïque et on le dilue. On prélève 10{NB}mL à la pipette jaugée, puis on complète à 100{NB}mL avec de l’eau distillée dans une fiole jaugée.</>,
      tache: { type: 'action', ok: tDil !== null, label: 'Lancer la dilution', faire: () => setTDil(tg), consigne: 'Lancez la dilution et suivez les gestes.' } },
    { id: 'serie', titre: 'Mesurer après dilution',
      texte: <>On a dilué une seconde fois de la même façon. Voici les trois solutions d’acide éthanoïque.</>,
      tache: { type: 'action', ok: nVus('serie') >= 3, label: 'Mesurer pour moi', faire: () => tous('serie', 3), consigne: 'Mesurez le pH des trois solutions.' } },
    { id: 'dilution', titre: 'Qui est le plus dissocié ?',
      texte: <>À chaque pH mesuré (3,41, puis 3,93, puis 4,49), on a calculé α = <Frac haut="[H₃O⁺]" bas="C"/>. Les trois points sont placés sur le graphique : la solution est de plus en plus diluée vers la droite.</>,
      tache: { type: 'qcm', q: 'Quand on dilue un acide faible, α…', ordreFixe: true, bonne: 2,
        options: ['diminue', 'ne change pas', 'augmente'],
        expl: 'α passe de 4 % à 12 %, puis à 32 % : plus l’acide est dilué, plus il est dissocié. La constante Kₐ, elle, ne change pas.', indice: 'Lisez les trois pourcentages, de gauche à droite.' } },
    { id: 'pourtant', titre: 'Plus dissocié, mais moins acide',
      texte: <>En diluant dix fois l’acide éthanoïque, le pH est passé de 3,41 à 3,93 : <strong>+{NB}0,52</strong>. Pour un acide fort, ce serait +{NB}1.</>,
      tache: { type: 'qcm', q: 'Pourquoi le pH augmente-t-il moins que pour un acide fort ?', ordreFixe: true, bonne: 0,
        options: ['De nouvelles molécules se dissocient', 'L’eau ajoutée est elle-même acide', 'La constante d’acidité Kₐ devient plus petite'],
        expl: 'La dilution divise les concentrations par 10, mais de nouvelles molécules se dissocient et redonnent des ions H₃O⁺. La baisse de [H₃O⁺] est en partie compensée.', indice: 'Qu’a fait le coefficient de dissociation à l’étape précédente ?' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Diluer un acide faible', retenir: <><SvgCarteDilution/><ul style={ULS}><li>La solution est moins acide, mais l’acide est plus dissocié.</li><li>{Ka} et {pKa} ne changent pas.</li></ul></>,
      texte: <>Le coefficient de dissociation d’un acide faible augmente :
        <ul style={{ ...ULS, margin: '6px 0' }}><li>quand son {pKa} est plus petit ;</li><li>quand la solution est plus diluée.</li></ul>
        En exploration, comparez les acides de votre choix et déplacez le point sur la courbe.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? P1 : P2, idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]) || !!(guide.verifs && guide.verifs[idx] && ETAPES[idx].tache && guide.reps[idx] === ETAPES[idx].tache.bonne);
  const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
  const eq = a => !etroit && <Equation key="e" a={a}/>;
  // béchers où l'on manipule (id de l'étape) ou montrés avec leur relevé
  const manip = (id, bechers) => <div key="b"><SceneBechers bechers={bechers} sonde={sondes[id] ?? -1} setSonde={i => plonger(id, i)} releves={bechers.length > 1 ? vus[id] || [] : []} invite={!nVus(id)} etroit={etroit}/></div>;
  const fixe = (bechers, sonde = -1, releves = []) => <div key="b"><SceneBechers bechers={bechers} sonde={sonde} releves={releves} etroit={etroit}/></div>;
  const loupe = (vues, nombres) => <div key="l"><SceneLoupe vues={vues} t={tg} nombres={nombres} etroit={etroit}/></div>;
  const V = (acide, C = CO) => ({ acide, C, sous: acide.pKa === null ? 'réaction totale' : `pKa = ${nbf(acide.pKa, 1)}` });
  const serie = [1e-2, 1e-3, 1e-4].map(C => ({ ...b1(ETH, C), sous: `${A.puissance(Math.round(Math.log10(C)))} mol/L` }));
  const sceneP1 = () => {
    if (idE === 'fort') return pile(eq(HCL), manip('fort', [B_HCL]));
    if (idE === 'h3o') return pile(eq(HCL), fixe([B_HCL], 0));
    if (idE === 'total') return pile(eq(HCL), (!etroit || !reussie) && fixe([B_HCL], 0), reussie && loupe([V(HCL)], true));
    if (idE === 'phfort') return pile(eq(HCL), reussie ? fixe([B_HCL, b1(HCL, 1e-3)], 1, [0, 1]) : fixe([B_HCL, b1(HCL, 1e-3)], -1, [0]));
    if (idE === 'faible') return pile(manip('faible', [B_HCL, B_ETH]));
    if (idE === 'moins') return pile(fixe([B_HCL, B_ETH], 1, [0, 1]));
    if (idE === 'compter') return pile(loupe([V(ETH)], reussie));
    if (idE === 'alpha' || idE === 'fleche') return pile(loupe([V(ETH)], true));
    if (idE === 'base') return pile(fixe([B_HCL, B_SOUDE], reussie ? 1 : -1, reussie ? [0, 1] : [0]));
    return pile(loupe([V(HCL), V(ETH)]));
  };
  const courbe = pts => <div key="c"><CourbeAlpha courbes={[ETH]} points={pts.map(C => ({ C, acide: ETH }))} etroit={etroit}/></div>;
  const sceneP2 = () => {
    if (idE === 'ka' || idE === 'pka') return pile(eq(ETH), loupe([V(ETH)], true));
    if (idE === 'deux') return pile(manip('deux', [B_FOR, B_ETH]));
    if (idE === 'force') return pile(fixe([B_FOR, B_ETH], 1, [0, 1]));
    if (idE === 'loupes') return pile(loupe([V(FOR), V(ETH)]));
    if (idE === 'diluer') return pile(<div key="d"><SceneDilution p={pDil} etroit={etroit} nom="CH₃COOH" avant="1,0 × 10⁻² mol/L" apres="1,0 × 10⁻³ mol/L"/></div>);
    if (idE === 'serie') return pile(eq(ETH), manip('serie', serie));
    if (idE === 'dilution') return pile(courbe([1e-2, 1e-3, 1e-4]));
    if (idE === 'pourtant') return pile(eq(ETH), fixe(serie.slice(0, 2), 1, [0, 1]));
    return pile(courbe([1e-2, 1e-3, 1e-4]));
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('labo'), [duo, setDuo] = useState([{ id: 'hcl', C: 1e-2 }, { id: 'etha', C: 1e-2 }]), [sX, setSX] = useState(-1), [cb, setCb] = useState({ id: 'etha', C: 1e-2 }), [bouge, setBouge] = useState(false);
  const tx = useHorloge(enExplore, `explore-${vue}`, 1.3);
  const majDuo = (i, f) => { setBouge(true); setDuo(l => l.map((o, k) => (k === i ? { ...o, ...f } : o))); };
  const choixAcide = (valeur, agir, nom) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={valeur} onChange={ev => agir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{Object.entries(A.ACIDES).map(([k, a]) => <option key={k} value={k}>{a.nom} ({a.pKa === null ? 'fort' : `pKa ${nbf(a.pKa, 1)}`})</option>)}</select></label>;
  const pct = a => `${a > 0.999 ? '100' : a * 100 >= 10 ? nbf(a * 100, 0) : a * 100 >= 0.1 ? nbf(a * 100, 1) : nbf(a * 100, 2)}${NB}%`;
  const exploLabo = () => { const F = duo.map(o => ({ ...o, a: A.ACIDES[o.id] })), al = F.map(f => A.alpha(f.C, f.a.pKa)); return (
    <div className="ac-ex">
      <div className="ac-col">
        <div><SceneBechers bechers={F.map(f => b1(f.a, f.C))} sonde={sX} setSonde={i => { setBouge(true); setSX(i); }} etroit={etroit} invite={!bouge}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Plongez la sonde dans un bécher, puis changez d’acide ou de concentration.</div>
        <div><SceneLoupe vues={F.map((f, i) => ({ acide: f.a, C: f.C, titre: i ? 'à droite' : 'à gauche', sous: f.a.acide }))} t={tx} etroit={etroit}/></div>
      </div>
      <div className="ac-col">
        {F.map((f, i) => <div key={i} style={{ ...styleBoite, display: 'grid', gap: 8 }}><Equation a={f.a}/>{choixAcide(f.id, id => majDuo(i, { id }), i ? 'Bécher de droite' : 'Bécher de gauche')}
          <label style={{ ...lbl, fontWeight: 700 }}>Concentration introduite<select value={f.C} onChange={ev => majDuo(i, { C: +ev.target.value })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{A.CONCS.map(C => <option key={C} value={C}>{A.sci(C)} mol/L</option>)}</select></label>
          <LigneMesure nom="Coefficient de dissociation α" valeur={pct(al[i])} couleur={f.a.coul}/></div>)}
        <div style={{ ...styleBoite, ...lbl, fontSize: 14 }} role="status">{Math.abs(al[0] - al[1]) < 0.005 ? 'Les deux acides sont dissociés dans la même proportion.' : `L’acide le plus dissocié est à ${al[0] > al[1] ? 'gauche' : 'droite'}.`} {Math.abs(A.phAcide(F[0].C, F[0].a.pKa) - A.phAcide(F[1].C, F[1].a.pKa)) < 0.02 ? 'Les deux solutions ont le même pH.' : `La solution la plus acide est à ${A.phAcide(F[0].C, F[0].a.pKa) < A.phAcide(F[1].C, F[1].a.pKa) ? 'gauche' : 'droite'}.`}</div>
      </div>
    </div>); };
  const exploCourbe = () => { const a = A.ACIDES[cb.id], al = A.alpha(cb.C, a.pKa), ph = A.phAcide(cb.C, a.pKa); return (
    <div className="ac-ex">
      <div className="ac-col">
        <div><CourbeAlpha courbes={Object.entries(A.ACIDES).filter(([k]) => k !== 'hno3' || cb.id === 'hno3').filter(([k]) => k !== 'hcl' || cb.id !== 'hno3').map(([, v]) => v)} mobile={{ C: cb.C, acide: a }} setC={C => { setBouge(true); setCb(o => ({ ...o, C })); }} etroit={etroit} invite={!bouge}/></div>
        <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Faites glisser le point : vers la droite, vous diluez.</div>
        <div><SceneLoupe vues={[{ acide: a, C: cb.C }]} nombres t={tx} etroit={etroit}/></div>
      </div>
      <div className="ac-col">
        <Equation a={a}/>
        <div style={styleBoite}>{choixAcide(cb.id, id => { setBouge(true); setCb(o => ({ ...o, id })); }, 'Acide')}</div>
        <div style={styleBoite} role="status">
          <LigneMesure nom="Concentration C" valeur={cc(cb.C)}/>
          <LigneMesure nom="pH" valeur={nbf(ph, 2)} couleur={BLEU}/>
          <LigneMesure nom="[H₃O⁺]" valeur={cc(10 ** -ph)} couleur={ROSE}/>
          <LigneMesure nom="Coefficient de dissociation α" valeur={pct(al)} couleur={a.coul}/>
          <div style={{ ...lbl, fontSize: 14, marginTop: 6 }}>{a.pKa === null ? 'Acide fort : totalement dissocié, quelle que soit la dilution.' : al > 0.9 ? 'Très dilué, cet acide faible est presque totalement dissocié.' : al < 0.05 ? 'Presque toutes les molécules sont intactes.' : 'Molécules et ions sont présents ensemble.'}</div>
        </div>
      </div>
    </div>); };

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('nature'), [defi, setDefi] = useState(null), [sD, setSD] = useState(-1);
  const nouveauDefi = g => { setDefi({ g, d: A.nouveauDefiAcide(g), rep: '', choix: '', verifie: false }); setSD(-1); };
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const g = defi && defi.g, d = defi && defi.d, hD = d && A.hDefi(d), aD = d && A.alphaDefi(d), lu = d && nbf(d.ph, 2);
  const verifier = () => {
    const x = lireNombre(defi.rep), attendu = g === 'nature' ? hD : aD, ok1 = accepte(x, defi.rep, attendu, 0.06);
    let ok = ok1, msg;
    if (g === 'nature') {
      const bon = d.fort ? 'fort' : 'faible'; ok = ok1 && defi.choix === bon;
      msg = ok ? (d.fort ? '✓ Juste : [H₃O⁺] est égale à C, l’acide est fort.' : '✓ Juste : [H₃O⁺] est plus petite que C, l’acide est faible.')
        : !ok1 ? diagnostiquer(defi.rep, hD, { tol: 0.06, pieges: [[d.ph, 'Vous avez recopié le pH : il faut calculer 10^(−pH).'], [10 ** d.ph, 'Il manque le signe − dans l’exposant.'], [d.C, 'C’est la concentration introduite. Calculez [H₃O⁺] avec le pH mesuré.']] })
          : defi.choix ? '[H₃O⁺] est juste. Comparez-la maintenant à C : sont-elles égales ?' : '[H₃O⁺] est juste. Choisissez maintenant la nature de l’acide.';
    } else msg = ok ? `✓ Juste : α = ${nbf(aD, aD < 10 ? 1 : 0)} %.` : diagnostiquer(defi.rep, aD, { tol: 0.06, pieges: [[aD / 100, 'C’est la bonne valeur, mais il faut l’écrire en pourcentage.'], [1e4 / aD, 'Vous avez inversé le quotient.'], [hD, 'C’est [H₃O⁺]. Divisez-la par C.']] });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (g === 'nature' ? nNat : nTau)(ok);
  };
  const maj = f => setDefi(o => ({ ...o, ...f, verifie: false }));
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['nature', 'Fort ou faible ?'], ['tau', 'Coefficient α']].map(([k, l]) => <button key={k} type="button" onClick={() => choisirDefi(k)} aria-pressed={typeDefi === k} style={stylePetitBouton(typeDefi === k, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {g === 'nature' ? 'cet acide est-il fort ou faible ?' : 'quelle proportion est dissociée ?'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {g === 'nature' ? <>L’étiquette du flacon est effacée. On sait seulement qu’il contient un acide AH, de concentration introduite <em>C</em> = {cc(d.C)}.</> : <>Le bécher contient un acide faible AH, de concentration introduite <em>C</em> = {cc(d.C)}.</>} Mesurez le pH, puis {g === 'nature' ? <>calculez {H3O} et concluez.</> : <>calculez α en pourcentage.</>}
      <div style={{ fontWeight: 700, marginTop: 4 }}>{sD < 0 ? 'La sonde est au repos : plongez-la dans le bécher.' : `pH mesuré : ${lu}`}</div>
    </div>
    <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>{g === 'nature' ? '[H₃O⁺] = ' : 'α = '}<input inputMode="text" aria-label={g === 'nature' ? 'Concentration en ions H₃O⁺' : 'Coefficient α en pourcentage'} placeholder={g === 'nature' ? 'ex. 2,5e-4' : ''} value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} style={{ ...champ, width: 130 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}{g === 'nature' ? 'mol/L' : '%'}</label>
    {g === 'nature' && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>L’acide est <select aria-label="Nature de l’acide" value={defi.choix} onChange={ev => maj({ choix: ev.target.value })} style={champ}><option value="">choisir</option><option value="fort">fort</option><option value="faible">faible</option></select></label>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{g === 'nature' ? <>[H₃O⁺] = 10<sup>−pH</sup>. Un acide fort est totalement dissocié : [H₃O⁺] est alors égale à <em>C</em>.</> : <>Calculez d’abord [H₃O⁺] = 10<sup>−pH</sup>. Puis α = <Frac haut="[H₃O⁺]" bas="C"/>, à écrire en pourcentage.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(g)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      <div>Le pH-mètre affiche {lu}, donc [H₃O⁺] = 10<sup>−{lu}</sup> = <strong>{A.sci(hD)}{NB}mol/L</strong>. {g === 'nature' ? (d.fort ? <>C’est la concentration introduite : l’acide est totalement dissocié, il est <strong>fort</strong>.</> : <>C’est moins que <em>C</em> = {cc(d.C)} : l’acide n’est dissocié qu’en partie, il est <strong>faible</strong>.</>) : <>α = <Frac haut={A.sci(hD)} bas={A.sci(d.C)}/> ≈ <strong>{nbf(aD, aD < 10 ? 1 : 0)}{NB}%</strong>.</>}</div>
    </VoirCorrection>
  </div>);
  const sceneDefi = () => d && pile(<div key="b"><SceneBechers bechers={[{ nom: g === 'nature' ? 'acide AH ?' : 'acide faible AH', sous: `${A.sci(d.C)} mol/L`, ph: d.ph }]} sonde={sD} setSonde={setSD} invite={sD < 0} etroit={etroit}/></div>);

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Solutions</strong> : aqueuses, à 25{NB}°C. La concentration <em>C</em> est la quantité d’acide introduite par litre de solution, avant toute réaction.</li>
      <li><strong>pH</strong> : calculé en tenant compte des ions apportés par l’eau. On confond activités et concentrations : dans une solution concentrée, un vrai pH-mètre donnerait une valeur un peu différente.</li>
      <li><strong>Formules</strong> : pH = −log <em>C</em> et pH = 14 + log <em>C</em> valent si <em>C</em> est au moins égale à 10⁻⁶{NB}mol/L environ. En dessous, les ions de l’eau ne sont plus négligeables.</li>
      <li><strong>pH-mètre</strong> : étalonné et sans défaut. En vrai, on rince et on essuie la sonde entre deux mesures.</li>
      <li><strong>Loupe</strong> : elle suit toujours 25 molécules d’acide introduites, même dans une solution diluée. Le nombre de molécules dissociées est arrondi. L’eau n’est pas dessinée.</li>
      <li><strong>{pKa}</strong> : valeurs usuelles à 25{NB}°C.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  const bloc = (cle, titre, contenu) => <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>;
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button type="button" onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : force et dilution</button>}
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .ac-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ac-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .ac-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ac-ex { grid-template-columns: minmax(0, 1.3fr) minmax(300px, 1fr); } }
        .ac-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .ac-ex > *, .ac-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Le pH d’un acide fort ou faible</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      {!enExplore && <div className="ac-l1">
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={l} type="button" onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours key={parc} rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${g}`} etat={g === 'nature' ? sNat : sTau}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['labo', 'Au laboratoire'], ['courbe', 'La dilution en courbe']]}/></div>
        {vue === 'labo' ? exploLabo() : exploCourbe()}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>{vue === 'labo' ? <>
            <li>Comparez les deux acides forts à la même concentration : leurs pH sont-ils différents ?</li>
            <li>Trouvez un acide faible concentré plus acide qu’un acide fort dilué.</li>
            <li>À 1,0 × 10⁻⁵{NB}mol/L, l’acide méthanoïque se distingue-t-il encore d’un acide fort ?</li></> : <>
            <li>À partir de quelle concentration l’acide éthanoïque est-il dissocié à plus de 50{NB}% ?</li>
            <li>Même question pour l’acide méthanoïque : faut-il diluer plus ou moins ?</li>
            <li>Que devient la courbe d’un acide fort quand on dilue ?</li></>}
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_AL}<ul style={ULS}><li>Acide fort : α = 100{NB}% et pH = −log <em>C</em>.</li><li>Acide faible : α augmente si le {pKa} diminue ou si on dilue.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
