import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, ORANGE_GUIDE,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, Seg } from "./exploAnim";
import * as M from "./sti2dParoisModele";
import { StyleParois, SceneMur, LegendeCouches, TableLambda, SceneBoite, GrapheBoite, SvgCarteFlux, SvgCarteRelation, SvgCarteResistance, SvgCarteSerie, SvgCarteMesure } from "./ParoisSti2dScenes";

// ====================================================
// SIM 464 — « Parois et isolation : flux thermique, résistance thermique et conductivité » (terminale STI2D, chapitre « Énergie interne »).
//  NIVEAU EN PRÉPARATION : visible du seul administrateur tant qu'un collègue de STI2D n'a pas relu (src/niveauxBrouillon.js).
//  Programme (annexe 3, terminale STI2D, « Énergie interne », capacités exigibles mot pour mot) : voir l'en-tête de sti2dParoisModele.js.
//  Idées reprises (pas le code) des simulations TSTL 31 « Paroi multicouche », TG 235 « Transferts thermiques » et TSTL 32 « Bouilloire ».
//  Rien hors programme : ni profil de température, ni résistances superficielles d'échange, ni loi de Fourier différentielle.
//  Notations (ordre d'apparition) : T_int, T_ext, Φ (flux thermique, W), ΔT = T_int − T_ext, R_th (résistance thermique, K·W⁻¹), e (épaisseur, m),
//  λ (conductivité thermique, W·m⁻¹·K⁻¹), S (surface, m²), R₁, R₂, R₃ (résistances des couches), E (énergie, J ou kWh), Δt (durée), U, I, P (alimentation).
// ====================================================
const NB = M.NB, cs = M.cs, nbf = M.nbf;
const SIM_ID = 464, CLE1 = 'sti2d-parois-p1', CLE2 = 'sti2d-parois-p2';
declarerDefis(SIM_ID, [['mur', 'Flux à travers un mur isolé'], ['mesure', 'Résistance thermique mesurée avec la boîte chauffée']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const ORANGE = '#ea580c', BLEU = '#0369a1';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUREE_ANIM = 9;   // secondes d'animation pour 150 minutes de chauffe

// Formules (MathML)
const Rth = <msub><mi>R</mi><mtext>th</mtext></msub>;
const sur = (a, b) => <mfrac>{a}{b}</mfrac>;
const F_PHI = <Formule><mi>Φ</mi><mo>=</mo>{sur(<mrow><mi>Δ</mi><mi>T</mi></mrow>, Rth)}</Formule>;
const F_R = <Formule>{Rth}<mo>=</mo>{sur(<mi>e</mi>, <mrow><mi>λ</mi><mo>×</mo><mi>S</mi></mrow>)}</Formule>;
const F_SERIE = <Formule>{Rth}<mo>=</mo><msub><mi>R</mi><mn>1</mn></msub><mo>+</mo><msub><mi>R</mi><mn>2</mn></msub><mo>+</mo><msub><mi>R</mi><mn>3</mn></msub></Formule>;
const F_E = <Formule><mi>E</mi><mo>=</mo><mi>Φ</mi><mo>×</mo><mi>Δ</mi><mi>t</mi></Formule>;
const F_MES = <Formule>{Rth}<mo>=</mo>{sur(<mrow><mi>Δ</mi><mi>T</mi></mrow>, <mi>Φ</mi>)}<mtext>&#x2003;avec&#x2003;</mtext><mi>Φ</mi><mo>=</mo><mi>U</mi><mo>×</mo><mi>I</mi></Formule>;

// Valeurs du parcours 1 (mur de Tiny House, exemple aux valeurs rondes)
const { S: S1, Ti: TI1, Te: TE1 } = M.P1;
const DT1 = TI1 - TE1;                                                    // 15 °C
const R_ISO = M.rCouche(M.P1.eChanvre / 100, M.MATERIAUX.chanvre.lam, S1); // 0,25 K/W
const PHI1 = M.flux(DT1, R_ISO);                                          // 60 W
const R_TOT = R_ISO + 2 * M.R_BOIS_ARRONDI;                               // 0,28 K/W (avec la valeur arrondie donnée)
const PHI2 = M.flux(DT1, R_TOT);                                          // ≈ 53,6 W
const E24 = PHI2 * 24 / 1000;                                             // kWh
const E_BETON = M.P1.eChanvre / 100 * M.MATERIAUX.beton.lam / M.MATERIAUX.chanvre.lam;   // ≈ 4,4 m
// Parcours 2 (boîte)
const B2 = M.boite();
const P_ELEC = M.BOITE.U * M.BOITE.I;      // 12 W
const R_MES = (B2.Tinf - B2.Te) / P_ELEC;  // valeur que donne une lecture exacte du palier
const R_CALC = B2.Rcalc;

export function SimulationParoisSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE1));
  useSignalerMode(mode);
  const [suiviMur, noterMur] = useCompteurDefi(), [suiviMes, noterMes] = useCompteurDefi();
  const [g1, setG1] = useEtatPersistant(CLE1, VIDE), [g2, setG2] = useEtatPersistant(CLE2, VIDE);
  const [parcBrut, setParc] = useEtatPersistant('sti2d-parois-choix', 1);
  const parc = parcBrut === 2 ? 2 : 1;
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const [rg, setRg] = useEtatPersistant('sti2d-parois-reglage', { epais: false, couches: false, chauffe: false });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, table: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // Animation de la chauffe (parcours 2 et onglet « Mesurer »)
  const Lg = useLecture(DUREE_ANIM, false);
  const tGuide = rg.chauffe ? (Lg.joue || (Lg.t > 0 && !Lg.fin) ? Lg.t / DUREE_ANIM * M.BOITE.duree : M.BOITE.duree) : 0;
  const lancerChauffe = () => { setRg(x => ({ ...x, chauffe: true })); if (!reduitMvt()) Lg.demarrer(); };

  // ════════════════ PARCOURS 1 : le mur de la Tiny House ════════════════
  const ETAPES1 = [
    { id: 'sens', titre: 'Un mur de Tiny House en hiver',
      texte: <>Une <strong>Tiny House</strong> (petite maison en bois) est chauffée à T<sub>int</sub> = {TI1}{NB}°C ; dehors, il fait T<sub>ext</sub> = {TE1}{NB}°C. On étudie un de ses murs : 10{NB}m² de <strong>laine de chanvre</strong>, un isolant d’origine végétale, de 10{NB}cm d’épaisseur. Pour l’instant, on oublie les planches de bois qui l’entourent.</>,
      tache: { type: 'qcm', q: 'Dans quel sens l’énergie traverse-t-elle le mur ?', ordreFixe: true, bonne: 1,
        options: ['De l’extérieur froid vers l’intérieur chaud', 'De l’intérieur chaud vers l’extérieur froid', 'Elle ne traverse pas : l’isolant l’arrête'],
        expl: 'Un transfert thermique se fait spontanément du corps le plus chaud vers le plus froid. L’isolant ne l’arrête pas : il le ralentit. C’est pour compenser cette perte que l’on chauffe la maison.',
        indice: 'Une tasse de café chaud posée dans une pièce : qui cède de l’énergie à qui ?' } },
    { id: 'debit', titre: 'Le flux thermique : un débit d’énergie',
      texte: <>La flèche orange montre l’énergie qui traverse le mur. On appelle <strong>flux thermique Φ</strong> (lettre grecque « phi ») l’énergie qui traverse la paroi <strong>chaque seconde</strong>. C’est un débit d’énergie, comme le débit d’eau d’un robinet est un volume par seconde. Il s’exprime en watts (W), car 1{NB}W = 1{NB}J·s<sup>−1</sup>.</>,
      tache: { type: 'qcm', q: 'Un mur laisse passer un flux thermique Φ = 100 W. Que signifie cette valeur ?', ordreFixe: true, bonne: 2,
        options: ['Le mur a perdu en tout 100 J depuis le début de l’hiver', 'La température du mur baisse de 100 °C par seconde', 'Chaque seconde, 100 J d’énergie traversent ce mur', 'Le chauffage doit fournir 100 J pour tout l’hiver'],
        expl: 'Un watt, c’est un joule par seconde. Φ = 100 W : 100 J traversent le mur chaque seconde. Le flux est équivalent à une puissance ; pour connaître l’énergie perdue, il faut aussi la durée.',
        indice: 'Une puissance en watts, c’est une énergie divisée par une durée : 1 W = 1 J par seconde.' } },
    { id: 'epais', titre: 'Doubler l’épaisseur d’isolant',
      retenirTitre: 'Le flux thermique', retenir: <><SvgCarteFlux/><ul style={ULS}><li>Le flux thermique Φ est l’énergie qui traverse la paroi chaque seconde : un débit d’énergie, équivalent à une puissance.</li><li>Φ en watts (1 W = 1 J·s<sup>−1</sup>), du côté chaud vers le côté froid.</li></ul></>,
      texte: <>Le propriétaire hésite à mettre <strong>20{NB}cm</strong> de laine de chanvre au lieu de 10{NB}cm. Les températures ne changent pas.</>,
      tache: { type: 'action', ok: rg.epais, label: 'Passer à 20 cm de chanvre', faire: () => setRg(x => ({ ...x, epais: true })), consigne: rg.epais ? null : 'Touchez le bouton, puis regardez la flèche orange.' } },
    { id: 'relier', titre: 'Résistance thermique et flux',
      texte: <>Chaque paroi oppose une <strong>résistance thermique R<sub>th</sub></strong> au passage de l’énergie (en K·W<sup>−1</sup>). Un mur plus épais a une résistance plus grande. Comparez les deux murs : 10{NB}cm et 20{NB}cm de chanvre, avec le même écart de température.</>,
      tache: { type: 'qcm', q: 'Pour un même écart de température, quand la résistance thermique du mur augmente…', ordreFixe: true, bonne: 0,
        options: ['le flux thermique qui le traverse diminue', 'le flux thermique qui le traverse augmente', 'le flux thermique ne change pas du tout', 'la température intérieure augmente'],
        expl: 'Plus la résistance est grande, plus le mur « freine » le passage de l’énergie : le flux diminue. Ici, doubler l’épaisseur double la résistance et divise le flux par deux.',
        indice: 'Regardez l’épaisseur de la flèche orange avant et après le changement.' } },
    { id: 'phi', titre: 'Calculer le flux thermique',
      texte: <>En <strong>régime permanent</strong> (les températures ne varient plus), le flux thermique, l’écart de température ΔT = T<sub>int</sub> − T<sub>ext</sub> et la résistance thermique sont reliés par :{F_PHI}Le mur de 10{NB}cm de chanvre a une résistance R<sub>th</sub> = 0,25{NB}K·W<sup>−1</sup> ; T<sub>int</sub> = {TI1}{NB}°C et T<sub>ext</sub> = {TE1}{NB}°C. Un écart de 1{NB}°C est égal à un écart de 1{NB}K.</>,
      tache: { type: 'num', q: 'Flux thermique Φ à travers le mur', unite: 'W', vrai: PHI1, tol: 0.02, cs: 2, affiche: v => cs(v, 2),
        calcul: () => ['Formule littérale : Φ = frac(ΔT|R_th), avec ΔT = T_int − T_ext.', `Écart de température : ΔT = ${TI1} − ${TE1} = ${DT1} °C, soit ${DT1} K.`, `Application numérique : Φ = frac(${DT1}|0,25) = ${cs(PHI1, 2)} W.`],
        pieges: [[DT1 * 0.25, 'On divise : Φ = frac(ΔT|R_th). Multiplier donnerait un flux qui augmente avec la résistance.'], [(TI1 + TE1) / 0.25, 'C’est l’écart de température qu’il faut : ΔT = T_int − T_ext, pas la somme.'], [TI1 / 0.25, 'Il faut l’écart T_int − T_ext, pas la seule température intérieure.']],
        expl: `Φ = frac(ΔT|R_th) = frac(${DT1}|0,25) = ${cs(PHI1, 2)} W : chaque seconde, ${cs(PHI1, 2)} J traversent ce mur.`, indice: 'Calculez d’abord l’écart ΔT = T_int − T_ext, puis divisez-le par R_th.' } },
    { id: 'lambda', titre: 'La conductivité thermique d’un matériau',
      retenirTitre: 'Flux et résistance thermique', retenir: <><SvgCarteRelation/>{F_PHI}<ul style={ULS}><li>En régime permanent : Φ en W, ΔT en K (ou °C), R<sub>th</sub> en K·W<sup>−1</sup>.</li><li>Même écart de température : R<sub>th</sub> plus grande, flux plus faible.</li></ul></>,
      texte: <>D’où vient la résistance d’un mur ? Chaque matériau a une <strong>conductivité thermique λ</strong> (lettre grecque « lambda », en W·m<sup>−1</sup>·K<sup>−1</sup>) : plus elle est petite, plus le matériau est isolant. La résistance d’une couche dépend de λ, de son épaisseur e et de sa surface S.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces grandeurs reste la même pour 1 cm ou pour 1 m de laine de chanvre ?', ordreFixe: true, bonne: 3,
        options: ['La résistance thermique R_th de la couche', 'Le flux thermique Φ qui traverse la couche', 'L’énergie perdue en une journée à travers la couche', 'La conductivité thermique λ du matériau'],
        expl: 'λ est une propriété du matériau : elle ne dépend ni de l’épaisseur ni de la surface. La résistance, elle, dépend aussi de la forme de la couche ; le flux et l’énergie en dépendent donc aussi.',
        indice: 'Une grandeur « du matériau » ne dépend pas de la taille du morceau.' } },
    { id: 'rcalc', titre: 'Calculer la résistance d’une couche',
      texte: <>La résistance thermique d’une couche se calcule par :{F_R}avec e en mètres, λ en W·m<sup>−1</sup>·K<sup>−1</sup> et S en m². Vérifiez la valeur annoncée pour le mur : e = 10{NB}cm de laine de chanvre (λ = 0,040{NB}W·m<sup>−1</sup>·K<sup>−1</sup>), S = {S1}{NB}m².</>,
      tache: { type: 'num', q: 'Résistance thermique R_th de la couche de chanvre', unite: 'K·W⁻¹', vrai: R_ISO, tol: 0.02, cs: 2, affiche: v => cs(v, 2),
        calcul: () => ['Formule littérale : R_th = frac(e|λ × S).', 'Conversion : e = 10 cm = 0,10 m.', `Application numérique : R_th = frac(0,10|0,040 × ${S1}) = ${cs(R_ISO, 2)} K·W⁻¹.`],
        pieges: [[10 / (0.04 * S1), 'L’épaisseur doit être en mètres : 10 cm = 0,10 m.'], [0.1 / 0.04, 'Il manque la surface S au dénominateur : R_th = frac(e|λ × S).'], [0.04 * S1 / 0.1, 'La fraction est à l’envers : e est au numérateur.'], [0.1 * S1 / 0.04, 'S est au dénominateur, avec λ : R_th = frac(e|λ × S).']],
        expl: `R_th = frac(0,10|0,040 × ${S1}) = ${cs(R_ISO, 2)} K·W⁻¹ : c’est bien la valeur annoncée à l’étape 5.`, indice: 'Convertissez d’abord l’épaisseur en mètres, puis multipliez λ par S au dénominateur.' } },
    { id: 'comparer', titre: 'Comparer deux matériaux',
      retenirTitre: 'Résistance thermique d’une couche', retenir: <><SvgCarteResistance/>{F_R}<ul style={ULS}><li>λ (W·m<sup>−1</sup>·K<sup>−1</sup>) est propre au matériau : λ petite, bon isolant.</li><li>R<sub>th</sub> augmente avec l’épaisseur e (en m) et diminue quand la surface S (en m²) augmente.</li></ul></>,
      texte: <>Voici un tableau de conductivités, comme dans un sujet de bac. On veut un mur de béton qui ait <strong>la même résistance</strong> que les 10{NB}cm de laine de chanvre, pour la même surface.</>,
      tache: { type: 'qcm', q: 'Quelle épaisseur de béton faudrait-il, environ ?', ordreFixe: true, bonne: 2,
        options: ['Environ 10 cm, la même épaisseur', 'Environ 44 cm', 'Environ 4,4 m', 'Environ 44 m'],
        expl: `À surface égale, R_th = frac(e|λ × S) reste la même si e est proportionnelle à λ. Le béton conduit frac(1,75|0,040) ≈ 44 fois mieux que le chanvre : il en faut 44 fois plus épais, soit 0,10 × 44 ≈ ${cs(E_BETON, 2)} m. C’est pourquoi on isole les murs en béton.`,
        indice: 'Combien de fois λ du béton est-elle plus grande que λ du chanvre ? L’épaisseur doit être multipliée par ce nombre.' } },
    { id: 'couches', titre: 'Un vrai mur : plusieurs couches',
      texte: <>Le vrai mur de la Tiny House a trois couches : un <strong>lambris</strong> en bois de 2{NB}cm à l’intérieur, les 10{NB}cm de laine de chanvre, et un <strong>bardage</strong> en bois de 2{NB}cm à l’extérieur.</>,
      tache: { type: 'action', ok: rg.couches, label: 'Ajouter le lambris et le bardage', faire: () => setRg(x => ({ ...x, couches: true })), consigne: rg.couches ? null : 'Touchez le bouton pour ajouter les planches de bois.' } },
    { id: 'rtot', titre: 'La résistance d’une paroi composée',
      texte: <>Les trois couches sont traversées <strong>l’une après l’autre</strong> par le même flux : leurs résistances s’ajoutent.{F_SERIE}Chaque planche de bois a une résistance R = {cs(M.R_BOIS_ARRONDI, 2)}{NB}K·W<sup>−1</sup> (valeur donnée) ; la laine de chanvre, 0,25{NB}K·W<sup>−1</sup>.</>,
      tache: { type: 'num', q: 'Résistance thermique R_th du mur complet', unite: 'K·W⁻¹', vrai: R_TOT, tol: 0.02, cs: 2, affiche: v => cs(v, 2),
        calcul: () => ['Formule littérale : R_th = R₁ + R₂ + R₃ (couches traversées l’une après l’autre).', `Application numérique : R_th = ${cs(M.R_BOIS_ARRONDI, 2)} + 0,25 + ${cs(M.R_BOIS_ARRONDI, 2)} = ${cs(R_TOT, 2)} K·W⁻¹.`],
        pieges: [[0.25 + M.R_BOIS_ARRONDI, 'Il y a deux planches de bois : le lambris ET le bardage.'], [0.25, 'C’est la résistance du chanvre seul : ajoutez celles des deux planches.'], [1 / (2 / M.R_BOIS_ARRONDI + 1 / 0.25), 'Les couches se suivent : on additionne simplement leurs résistances.']],
        expl: `R_th = ${cs(M.R_BOIS_ARRONDI, 2)} + 0,25 + ${cs(M.R_BOIS_ARRONDI, 2)} = ${cs(R_TOT, 2)} K·W⁻¹ : les planches ajoutent peu, l’essentiel vient de l’isolant.`, indice: 'Additionnez les résistances des trois couches.' } },
    { id: 'phi2', titre: 'Le flux à travers le mur complet',
      retenirTitre: 'Paroi composée de plusieurs couches', retenir: <><SvgCarteSerie/>{F_SERIE}<ul style={ULS}><li>Couches traversées l’une après l’autre par le même flux : leurs résistances s’ajoutent.</li><li>Ajouter une couche augmente R<sub>th</sub> et diminue le flux.</li></ul></>,
      texte: <>Avec la résistance du mur complet, R<sub>th</sub> = {cs(R_TOT, 2)}{NB}K·W<sup>−1</sup>, et le même écart de température ΔT = {DT1}{NB}°C, calculez le nouveau flux thermique.</>,
      tache: { type: 'num', q: 'Flux thermique Φ à travers le mur complet', unite: 'W', vrai: PHI2, tol: 0.02, cs: 2, affiche: v => cs(v, 3),
        calcul: () => ['Formule littérale : Φ = frac(ΔT|R_th).', `Application numérique : Φ = frac(${DT1}|${cs(R_TOT, 2)}) = ${cs(PHI2, 3)} W.`],
        pieges: [[PHI1, `C’est le flux sans les planches de bois (${cs(PHI1, 2)} W) : prenez la résistance du mur complet.`], [DT1 * R_TOT, 'On divise : Φ = frac(ΔT|R_th).'], [DT1 / M.R_BOIS_ARRONDI, 'Il faut la résistance du mur complet, pas celle d’une planche.']],
        expl: `Φ = frac(${DT1}|${cs(R_TOT, 2)}) ≈ ${cs(PHI2, 3)} W, un peu moins que les ${cs(PHI1, 2)} W du chanvre seul.`, indice: 'Même relation qu’à l’étape 5, avec la résistance du mur complet.' } },
    { id: 'energie', titre: 'L’énergie perdue en une journée',
      texte: <>Le flux est un débit d’énergie : sur une durée Δt, l’énergie qui traverse le mur vaut{F_E}On suppose les températures constantes pendant 24{NB}h. Avec Φ = {cs(PHI2, 3)}{NB}W, exprimez l’énergie en kilowattheures (kWh), l’unité des factures : avec Φ en kW et Δt en h, E est en kWh.</>,
      tache: { type: 'num', q: 'Énergie perdue par ce mur en 24 h', unite: 'kWh', vrai: E24, tol: 0.02, cs: 2, affiche: v => cs(v, 3),
        calcul: () => ['Formule littérale : E = Φ × Δt.', `Conversion : Φ = ${cs(PHI2, 3)} W = ${cs(PHI2 / 1000, 3)} kW ; Δt = 24 h.`, `Application numérique : E = ${cs(PHI2 / 1000, 3)} × 24 = ${cs(E24, 3)} kWh.`],
        pieges: [[PHI2 * 24, 'C’est en Wh : divisez par 1 000 pour obtenir des kWh.'], [PHI2 * 24 * 3600, 'C’est en joules : avec Φ en kW et Δt en h, on obtient directement des kWh.'], [PHI2 / 1000 / 24, 'On multiplie par la durée : E = Φ × Δt.']],
        expl: `E = Φ × Δt = ${cs(PHI2 / 1000, 3)} kW × 24 h ≈ ${cs(E24, 3)} kWh, pour un seul mur de 10 m².`, indice: 'Convertissez le flux en kW (diviser par 1 000), puis multipliez par 24 h.' } },
    { id: 'hypo', titre: 'Sur quoi reposent ces calculs ?',
      texte: <>Ouvrez l’encadré « Hypothèses de travail » sous la simulation, puis répondez.</>,
      tache: { type: 'qcm', q: 'Pour écrire Φ = frac(ΔT|R_th) et additionner les résistances, on suppose que…', ordreFixe: true, bonne: 1,
        options: ['la température est la même partout dans le mur, de l’intérieur à l’extérieur', 'les températures ne varient plus et le même flux traverse toutes les couches', 'chaque couche est traversée par un flux différent, plus fort dans le bois', 'l’air de la maison et l’air extérieur ne bougent jamais du tout'],
        expl: 'C’est le régime permanent : rien ne varie au cours du temps, donc le même flux traverse chaque couche, et les résistances s’ajoutent. Si la température extérieure change vite, ou s’il y a des fenêtres, des fuites d’air ou des ponts thermiques, le calcul n’est qu’une estimation.',
        indice: 'Que veut dire « régime permanent » ? Le flux peut-il s’accumuler dans une couche ?' } },
    { id: 'bilan1', titre: 'Le bilan',
      texte: <>Vous savez ce qu’est le flux thermique (un débit d’énergie, en W), le relier à l’écart de température et à la résistance thermique (Φ = <Frac haut="ΔT" bas={<>R<sub>th</sub></>}/>), calculer la résistance d’une couche à partir de son épaisseur et de sa conductivité, puis celle d’une paroi de plusieurs couches. Le parcours 2 montre comment <strong>mesurer</strong> la résistance thermique d’une paroi.</>, tache: null },
  ];

  // ════════════════ PARCOURS 2 : mesurer la résistance thermique ════════════════
  const ETAPES2 = [
    { id: 'montage', titre: 'Mesurer la résistance d’un panneau',
      texte: <>Un fabricant de panneaux de chanvre veut vérifier leur résistance thermique. On construit une <strong>boîte cubique</strong> de 30{NB}cm de côté avec ces panneaux (épaisseur 3{NB}cm). À l’intérieur, une <strong>résistance chauffante</strong> est alimentée sous U = {nbf(M.BOITE.U, 1)}{NB}V et parcourue par I = {nbf(M.BOITE.I, 2)}{NB}A. Une sonde mesure la température intérieure, une autre celle de l’air de la salle.</>,
      tache: { type: 'qcm', q: 'À quoi sert la résistance chauffante ?', ordreFixe: true, bonne: 0,
        options: ['À fournir chaque seconde une énergie bien connue', 'À mesurer la température à l’intérieur de la boîte', 'À refroidir la boîte pour créer un écart de température', 'À rendre les panneaux de chanvre plus isolants'],
        expl: 'La résistance chauffante convertit l’énergie électrique en énergie thermique. Sa puissance P = U × I est connue : c’est elle qui va fixer le flux thermique à travers les parois.',
        indice: 'Un conducteur ohmique parcouru par un courant chauffe (effet Joule).' } },
    { id: 'chauffe', titre: 'Lancer la chauffe',
      texte: <>On allume l’alimentation et on enregistre la température intérieure pendant 150 minutes.</>,
      tache: { type: 'action', ok: rg.chauffe && (Lg.fin || !Lg.joue), attente: Lg.joue, label: 'Allumer la résistance chauffante', faire: lancerChauffe,
        consigne: !rg.chauffe ? 'Touchez le bouton et observez la courbe.' : Lg.joue ? 'Enregistrement en cours…' : null } },
    { id: 'permanent', titre: 'Attendre le régime permanent',
      texte: <>La température monte d’abord vite, puis de moins en moins, et finit par ne plus varier.</>,
      tache: { type: 'qcm', q: 'Quand peut-on utiliser la relation entre flux, résistance et écart de température ?', ordreFixe: true, bonne: 3,
        options: ['Dès l’allumage, quand la température monte le plus vite', 'À n’importe quel moment de la montée en température', 'Au bout de 10 minutes exactement, quel que soit le montage', 'Quand la température intérieure ne varie plus'],
        expl: 'Pendant la montée, une partie de l’énergie sert à réchauffer l’air et les panneaux. Quand la température ne varie plus (régime permanent), toute l’énergie fournie chaque seconde traverse les parois : Φ = P.',
        indice: 'La relation Φ = frac(ΔT|R_th) a été écrite pour quel régime ?' } },
    { id: 'pelec', titre: 'Le flux qui traverse les parois',
      texte: <>En régime permanent, la température ne change plus : toute l’énergie électrique reçue chaque seconde par la résistance traverse les parois. Le flux thermique est donc égal à la puissance électrique : Φ = P = U × I, avec U = {nbf(M.BOITE.U, 1)}{NB}V et I = {nbf(M.BOITE.I, 2)}{NB}A.</>,
      tache: { type: 'num', q: 'Flux thermique Φ à travers les parois', unite: 'W', vrai: P_ELEC, tol: 0.02, cs: 3, affiche: v => cs(v, 3),
        calcul: () => ['Formule littérale : Φ = P = U × I.', `Application numérique : Φ = ${nbf(M.BOITE.U, 1)} × ${nbf(M.BOITE.I, 2)} = ${cs(P_ELEC, 3)} W.`],
        pieges: [[M.BOITE.U / M.BOITE.I, 'P = U × I : on multiplie la tension par l’intensité.'], [M.BOITE.U * M.BOITE.I * 150 * 60, 'C’est une énergie (sur 150 min) : le flux est une puissance, en W.']],
        expl: `Φ = U × I = ${nbf(M.BOITE.U, 1)} × ${nbf(M.BOITE.I, 2)} = ${cs(P_ELEC, 3)} W.`, indice: 'Puissance électrique reçue par un dipôle : P = U × I.' } },
    { id: 'rmes', titre: 'Mesurer la résistance thermique',
      texte: <>Lisez la température intérieure en régime permanent (sur le graphique ou l’afficheur de la sonde). L’air de la salle reste à T<sub>ext</sub> = {nbf(M.BOITE.Te, 1)}{NB}°C. Le flux vaut Φ = {cs(P_ELEC, 3)}{NB}W (étape 4). Calculez R<sub>th</sub> = <Frac haut="ΔT" bas="Φ"/>.</>,
      tache: { type: 'num', q: 'Résistance thermique R_th mesurée de la boîte', unite: 'K·W⁻¹', vrai: R_MES, tol: 0.06, cs: 2, affiche: v => cs(v, 3),
        calcul: () => ['Formule littérale : R_th = frac(ΔT|Φ), avec ΔT = T_int − T_ext en régime permanent.', `Lecture : T_int ≈ ${nbf(B2.Tinf, 1)} °C, donc ΔT ≈ ${nbf(B2.Tinf, 1)} − ${nbf(B2.Te, 1)} = ${nbf(B2.Tinf - B2.Te, 1)} °C.`, `Application numérique : R_th = frac(${nbf(B2.Tinf - B2.Te, 1)}|${cs(P_ELEC, 3)}) ≈ ${cs(R_MES, 3)} K·W⁻¹ (une lecture à un demi-degré près donne une valeur à quelques % près).`],
        pieges: [[B2.Tinf / P_ELEC, 'Il faut l’écart de température T_int − T_ext, pas la seule température intérieure.'], [P_ELEC / (B2.Tinf - B2.Te), 'La fraction est à l’envers : R_th = frac(ΔT|Φ).', 0.06], [(B2.Tinf - B2.Te) * P_ELEC, 'On divise ΔT par Φ.']],
        expl: `R_th = frac(ΔT|Φ) ≈ frac(${nbf(B2.Tinf - B2.Te, 1)}|${cs(P_ELEC, 3)}) ≈ ${cs(R_MES, 3)} K·W⁻¹.`, indice: 'Lisez le palier de la courbe rouge, retirez la température de la salle, puis divisez par le flux.' } },
    { id: 'rtheo', titre: 'Comparer à la valeur calculée',
      retenirTitre: 'Mesurer une résistance thermique', retenir: <><SvgCarteMesure/>{F_MES}<ul style={ULS}><li>On attend le régime permanent : la température ne varie plus.</li><li>Alors toute la puissance électrique traverse la paroi : Φ = P.</li></ul></>,
      texte: <>Le fabricant annonce λ = 0,040{NB}W·m<sup>−1</sup>·K<sup>−1</sup> pour ses panneaux. Les six faces de la boîte font en tout S = 6 × 0,30 × 0,30 = {nbf(B2.S, 2)}{NB}m², pour e = 3{NB}cm.</>,
      tache: { type: 'num', q: 'Résistance thermique R_th calculée avec les données du fabricant', unite: 'K·W⁻¹', vrai: R_CALC, tol: 0.02, cs: 3, affiche: v => cs(v, 3),
        calcul: () => ['Formule littérale : R_th = frac(e|λ × S).', 'Conversion : e = 3 cm = 0,03 m.', `Application numérique : R_th = frac(0,03|0,040 × ${nbf(B2.S, 2)}) = ${cs(R_CALC, 3)} K·W⁻¹.`],
        pieges: [[3 / (0.04 * B2.S), 'L’épaisseur doit être en mètres : 3 cm = 0,03 m.'], [0.03 / (0.04 * 0.09), 'Il faut la surface des six faces : S = 0,54 m², pas une seule face.'], [R_MES, 'C’est la valeur mesurée : ici, on la calcule avec λ du fabricant.', 0.03]],
        expl: `R_th = frac(0,03|0,040 × ${nbf(B2.S, 2)}) ≈ ${cs(R_CALC, 3)} K·W⁻¹, contre environ ${cs(R_MES, 3)} K·W⁻¹ mesurée.`, indice: 'Même formule qu’au parcours 1, avec e en mètres et la surface totale des six faces.' } },
    { id: 'ecart', titre: 'Pourquoi un écart ?',
      texte: <>La valeur mesurée (≈ {cs(R_MES, 2)}{NB}K·W<sup>−1</sup>) est un peu plus faible que la valeur calculée (≈ {cs(R_CALC, 2)}{NB}K·W<sup>−1</sup>) : environ {nbf(100 * (1 - R_MES / R_CALC), 0)}{NB}% d’écart.</>,
      tache: { type: 'qcm', q: 'Quelle explication est la plus plausible ?', ordreFixe: true, bonne: 2,
        options: ['La relation entre flux et résistance ne vaut pas pour une boîte', 'Le chanvre devient beaucoup plus isolant quand il est chauffé', 'Les arêtes et les joints laissent passer un peu plus d’énergie', 'L’alimentation a fourni chaque seconde plus d’énergie que U × I'],
        expl: 'Le calcul suppose six parois planes parfaites. Aux arêtes et aux coins, l’énergie trouve des chemins plus courts, et les joints peuvent laisser passer de l’air : la boîte isole un peu moins que prévu. Un écart de quelques % reste cohérent avec la valeur du fabricant.',
        indice: 'Qu’est-ce qui, dans une vraie boîte, n’est pas une paroi plane ?' } },
    { id: 'bilan2', titre: 'Le bilan',
      texte: <>Pour mesurer la résistance thermique d’une paroi : on chauffe d’un côté avec une puissance connue, on attend le régime permanent, puis R<sub>th</sub> = <Frac haut="ΔT" bas="Φ"/> avec Φ = U × I. En exploration libre, changez le matériau, l’épaisseur des panneaux et la tension d’alimentation.</>, tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const NOMS_PARC = ['1. Le mur : flux et résistance', '2. Mesurer une résistance thermique'];

  // Scène du parcours 1
  const iE = id => ETAPES1.findIndex(e => e.id === id);
  const sceneP1 = () => {
    const avant = k => idx < iE(k);
    const double = rg.epais && idx >= iE('epais') && idx < iE('phi');
    const complet = rg.couches && idx >= iE('couches');
    const couches = complet ? M.P1_COMPLET : [{ mat: 'chanvre', e: double ? 20 : M.P1.eChanvre }];
    const sol = M.paroi({ couches, S: S1, Ti: TI1, Te: TE1 });
    const montrerFlux = idx >= iE('debit');
    const afficherPhi = idx > iE('phi') && (idx < iE('couches') || idx > iE('phi2'));   // jamais avant l'étape qui le fait calculer
    const afficherR = idx >= iE('relier') && idE !== 'rcalc' && (idx < iE('couches') || idx > iE('rtot'));
    const solAff = montrerFlux ? sol : { ...sol, phi: NaN };
    if (idE === 'relier') {
      const a = M.paroi({ couches: [{ mat: 'chanvre', e: 10 }], S: S1, Ti: TI1, Te: TE1 }), b = M.paroi({ couches: [{ mat: 'chanvre', e: 20 }], S: S1, Ti: TI1, Te: TE1 });
      const t = { fontSize: 14.5, fontWeight: 800, color: KIT.txt, textAlign: 'center' };
      return (<div className="ps-duo">
        <div><div style={t}>10{NB}cm de chanvre</div><SceneMur sol={a} etroit={etroit} afficherPhi={false} afficherR/></div>
        <div><div style={t}>20{NB}cm de chanvre</div><SceneMur sol={b} etroit={etroit} afficherPhi={false} afficherR/></div>
      </div>);
    }
    return (<div style={{ display: 'grid', gap: 8 }}>
      <SceneMur sol={solAff} etroit={etroit} afficherPhi={afficherPhi && montrerFlux} afficherR={afficherR}/>
      <LegendeCouches sol={sol} avecR={afficherR && !avant('rcalc')}/>
      {(idE === 'lambda' || idE === 'comparer' || idE === 'rcalc') && <TableLambda surligne={idE === 'comparer' ? ['chanvre', 'beton'] : ['chanvre']}/>}
    </div>);
  };
  const sceneP2 = () => {
    const t = idx >= 1 ? tGuide : 0, ch = rg.chauffe && idx >= 1;
    return (<div style={{ display: 'grid', gap: 8 }}>
      <SceneBoite b={B2} t={t} chauffe={ch} etroit={etroit} U={M.BOITE.U} I={M.BOITE.I}/>
      {idx >= 1 && <GrapheBoite b={B2} tCur={t} etroit={etroit}/>}
    </div>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [ong, setOng] = useState('mur');
  const [X, setX] = useState({ int: 'bois', iso: 'chanvre', eIso: 10, ext: 'bois', S: 10, Ti: 19, Te: 4 });
  const [touche, setTouche] = useState(false);
  const coucheInt = { bois: [{ mat: 'bois', e: 2 }], platre: [{ mat: 'platre', e: 1.3 }], aucune: [] }[X.int];
  const coucheExt = { bois: [{ mat: 'bois', e: 2 }], beton: [{ mat: 'beton', e: 20 }], aucune: [] }[X.ext];
  const couchesX = [...coucheInt, { mat: X.iso, e: X.eIso }, ...coucheExt];
  const solX = M.paroi({ couches: couchesX, S: X.S, Ti: X.Ti, Te: X.Te });
  const solSans = M.paroi({ couches: [...coucheInt, ...coucheExt], S: X.S, Ti: X.Ti, Te: X.Te });
  const iIso = coucheInt.length;
  const iIsoVisible = X.eIso > 0 ? iIso : -1;
  const regler = o => { setTouche(true); setX(x => ({ ...x, ...o })); };
  const sel = (titre, cle, opts, aide) => (
    <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
      <select value={String(X[cle])} onChange={ev => regler({ [cle]: typeof X[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
        {opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select>
      {aide && <span style={{ display: 'block', fontWeight: 400, fontSize: 13, color: KIT.txt2, marginTop: 2 }}>{aide}</span>}
    </label>);
  // Onglet « Mesurer » : boîte réglable
  const [B, setB] = useState({ mat: 'chanvre', e: 3, U: 12 });
  const Lb = useLecture(DUREE_ANIM, false);
  const RES_CHAUFFANTE = 12;   // Ω : I = U / 12
  const Ib = B.U / RES_CHAUFFANTE, bX = M.boite({ e: B.e / 100, mat: B.mat, U: B.U, I: Ib });
  const tB = Lb.t / DUREE_ANIM * M.BOITE.duree;
  const lancerB = () => { if (reduitMvt()) { Lb.setT(DUREE_ANIM); } else Lb.demarrer(); };
  const reglerB = o => { Lb.reset(); setB(x => ({ ...x, ...o })); };
  const permanentB = tB >= M.tPermanent(bX.tau);
  const parts = solX.L.map(c => ({ ...c, part: c.R / solX.R }));

  const exploration = ong === 'mur' ? (
    <div className="ps-ex">
      <div style={{ minWidth: 0 }}>
        <SceneMur sol={solX} etroit={etroit} onT={(c, v) => regler({ [c]: v })} onE={v => regler({ eIso: v })} iIso={iIsoVisible >= 0 ? iIso : -1} eIso={X.eIso} invite={!touche}/>
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center', marginTop: 4 }}>Faites glisser le bord de l’isolant ou les thermomètres : le flux d’énergie suit.</div>}
        {X.eIso === 0 && <div style={{ ...lbl, textAlign: 'center' }}>Épaisseur d’isolant nulle : choisissez une épaisseur dans « Réglages » pour retrouver la poignée.</div>}
        <div className="ps-chips" role="status">
          {[['Écart ΔT', `${nbf(solX.dT, 0)}${NB}°C`, KIT.txt], ['Résistance R_th', solX.L.length ? `${cs(solX.R, 3)}${NB}K·W⁻¹` : '—', KIT.txt], ['Flux Φ', isFinite(solX.phi) ? `${cs(Math.abs(solX.phi), 3)}${NB}W` : '—', ORANGE], ['Énergie en 24 h', isFinite(solX.kWhJour) ? `${cs(Math.abs(solX.kWhJour), 3)}${NB}kWh` : '—', BLEU]].map(([n, v, c]) => (
            <div key={n} style={{ ...styleBoite, padding: '6px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{indicesProfond(n)}</div>
              <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 15, fontWeight: 700, color: c }}>{v}</div>
            </div>))}
        </div>
        <LegendeCouches sol={solX}/>
        {solX.L.length > 1 && <div style={{ marginTop: 8 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt, marginBottom: 3 }}>Qui isole ? Part de chaque couche dans R<sub>th</sub></div>
          <div style={{ display: 'flex', height: 26, borderRadius: 6, overflow: 'hidden', border: '1px solid #94a3b8' }}>
            {parts.map((c, i) => <div key={i} title={c.nom} style={{ width: `${100 * c.part}%`, background: c.coul, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: c.fonce, whiteSpace: 'nowrap', overflow: 'hidden' }}>{c.part > 0.12 ? `${i + 1} : ${nbf(100 * c.part, 0)} %` : ''}</div>)}
          </div>
        </div>}
        {solSans.L.length > 0 && X.eIso > 0 && <div style={{ ...lbl, marginTop: 6 }}>Sans isolant, ce mur laisserait passer Φ ≈ <strong>{cs(Math.abs(solSans.phi), 2)}{NB}W</strong>, soit {nbf(Math.abs(solSans.phi / solX.phi), 1)} fois plus.</div>}
      </div>
      <div style={{ ...styleBoite, minWidth: 0 }} className="ps-reglages">
        <div style={{ fontWeight: 800, fontSize: 15, color: KIT.txt }}>Réglages du mur</div>
        {sel('Isolant', 'iso', M.ISOLANTS.map(k => [k, `${M.MATERIAUX[k].nom} (λ = ${cs(M.MATERIAUX[k].lam, 2)})`]), 'λ en W·m⁻¹·K⁻¹')}
        {sel('Épaisseur d’isolant', 'eIso', Array.from({ length: 31 }, (_, k) => [k, `${k} cm`]), 'aussi avec la poignée orange de la scène')}
        {sel('Couche intérieure', 'int', [['bois', 'Lambris en bois, 2 cm'], ['platre', 'Plaque de plâtre, 1,3 cm'], ['aucune', 'Aucune']])}
        {sel('Couche extérieure', 'ext', [['bois', 'Bardage en bois, 2 cm'], ['beton', 'Mur de béton, 20 cm'], ['aucune', 'Aucune']])}
        {sel('Surface du mur S', 'S', [5, 10, 20, 30, 40].map(v => [v, `${v} m²`]))}
        <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 8 }}>Températures : faites glisser les thermomètres (de −15 à 35{NB}°C).</div>
      </div>
    </div>
  ) : (
    <div className="ps-ex">
      <div style={{ minWidth: 0, display: 'grid', gap: 8 }}>
        <SceneBoite b={bX} t={tB} chauffe={Lb.t > 0} etroit={etroit} U={B.U} I={Ib} mat={B.mat} eCm={B.e}/>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
          {Lb.joue ? <button type="button" onClick={() => Lb.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button type="button" onClick={lancerB} style={styleBouton(true, ORANGE)}>{Lb.fin ? '↻ Recommencer la chauffe' : Lb.t > 0 ? '▶ Reprendre' : '▶ Allumer la résistance chauffante'}</button>}
          {Lb.t > 0 && !Lb.joue && !Lb.fin && <button type="button" onClick={() => Lb.setJoue(true)} style={stylePetitBouton(false)}>Continuer</button>}
          <Seg label="Vitesse" valeur={Lb.vit} onChange={Lb.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
        </div>
        <GrapheBoite b={bX} tCur={tB} etroit={etroit}/>
        {Lb.t > 0 && <div role="status" style={{ ...styleBoite, ...lbl }}>
          {permanentB ? <>Régime permanent atteint : T<sub>int</sub> ≈ <strong>{nbf(bX.T(tB), 1)}{NB}°C</strong>. Φ = U × I = {nbf(B.U, 1)} × {nbf(Ib, 2)} = <strong>{cs(bX.P, 3)}{NB}W</strong> ; R<sub>th</sub> mesurée = <Frac haut="ΔT" bas="Φ"/> ≈ <strong>{cs((bX.T(tB) - bX.Te) / bX.P, 3)}{NB}K·W<sup>−1</sup></strong>. Avec λ du fabricant : <Frac haut="e" bas="λ × S"/> = {cs(bX.Rcalc, 3)}{NB}K·W<sup>−1</sup>.</>
            : <>La température monte encore : attendez qu’elle ne varie plus (régime permanent) avant de calculer R<sub>th</sub>.</>}
        </div>}
      </div>
      <div style={{ ...styleBoite, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: KIT.txt }}>Réglages de la boîte</div>
        <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Panneaux
          <select value={B.mat} onChange={ev => reglerB({ mat: ev.target.value })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
            {['chanvre', 'polystyrene', 'verre', 'betonChanvre'].map(k => <option key={k} value={k}>{M.MATERIAUX[k].nom}</option>)}</select></label>
        <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Épaisseur des panneaux
          <select value={B.e} onChange={ev => reglerB({ e: Number(ev.target.value) })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
            {[2, 3, 4, 5].map(v => <option key={v} value={v}>{v} cm</option>)}</select></label>
        <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Tension d’alimentation U
          <select value={B.U} onChange={ev => reglerB({ U: Number(ev.target.value) })} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
            {[6, 9, 12].map(v => <option key={v} value={v}>{v} V (I = {nbf(v / RES_CHAUFFANTE, 2)} A)</option>)}</select>
          <span style={{ display: 'block', fontWeight: 400, fontSize: 13, color: KIT.txt2, marginTop: 2 }}>résistance chauffante de 12{NB}Ω ; boîte de 30{NB}cm de côté (S = 0,54{NB}m²)</span></label>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('mur'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => setDefi({ genre: t, d: t === 'mur' ? M.tirageMur() : M.tirageMesure(), rep: { a: '', b: '' }, verifie: false });
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majRep = o => setDefi(d => ({ ...d, rep: { ...d.rep, ...o }, verifie: false }));
  const dc = defi ? defi.d : null;
  const verifier = () => {
    if (defi.genre === 'mur') {
      const xa = lireNombre(defi.rep.a), xb = lireNombre(defi.rep.b), tol = 0.05;
      const okA = accepte(xa, defi.rep.a, dc.R, tol);
      // Φ : jugé avec la résistance de l'élève si elle est juste à 5 % près, sinon avec la vraie (pas de double pénalité pour une chaîne cohérente)
      const phiRef = okA && isFinite(xa) && xa > 0 ? (dc.Ti - dc.Te) / xa : dc.phi;
      const okB = accepte(xb, defi.rep.b, phiRef, tol) || accepte(xb, defi.rep.b, dc.phi, tol);
      const pA = [[dc.Rs[1], 'C’est la résistance de l’isolant seul : ajoutez celles du plâtre et du bois.'], [dc.Rs.reduce((a, r) => a + r, 0) * 100, 'Les épaisseurs doivent être en mètres (1 cm = 0,01 m).'], [1 / dc.Rs.reduce((a, r) => a + 1 / r, 0), 'Les couches se suivent : on additionne les résistances.']];
      const pB = [[(dc.Ti - dc.Te) * dc.R, 'On divise : Φ = frac(ΔT|R_th).'], [(dc.Ti + dc.Te) / dc.R, 'Il faut l’écart T_int − T_ext.'], [(dc.Ti - dc.Te) / dc.Rs[1], 'Il faut la résistance du mur complet, pas celle de l’isolant seul.']];
      const msg = okA && okB ? `✓ Juste : R_th ≈ ${cs(dc.R, 3)} K·W⁻¹ et Φ ≈ ${cs(dc.phi, 3)} W.`
        : !okA ? `R_th : ${diagnostiquer(defi.rep.a, dc.R, { pieges: pA, tol })}` : `Φ : ${diagnostiquer(defi.rep.b, phiRef, { pieges: pB, tol })}`;
      setDefi(o => ({ ...o, verifie: true, ok: okA && okB, msg })); noterMur(okA && okB); return;
    }
    const x = lireNombre(defi.rep.a), vrai = (dc.Tinf - dc.Te) / dc.P, tol = 0.1;   // lecture d'un palier : 10 %
    const ok = accepte(x, defi.rep.a, vrai, tol);
    const pieges = [[dc.Tinf / dc.P, 'Il faut l’écart T_int − T_ext, pas la seule température intérieure.'], [dc.P / (dc.Tinf - dc.Te), 'La fraction est à l’envers : R_th = frac(ΔT|Φ).'], [(dc.Tinf - dc.Te) / dc.U, 'Le flux est la puissance P = U × I, pas la tension seule.'], [dc.Rcalc, 'C’est la valeur calculée avec λ : le défi demande la valeur mesurée.', 0.02]];
    const msg = ok ? `✓ Juste : R_th ≈ ${cs(vrai, 2)} K·W⁻¹ (lecture du palier à 10 % près).` : diagnostiquer(defi.rep.a, vrai, { pieges, tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterMes(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['mur', 'Un mur isolé'], ['mesure', 'Une mesure avec la boîte']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'mur' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : le flux à travers un mur isolé</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un mur de <strong>{dc.S}{NB}m²</strong> sépare une pièce à <strong>{dc.Ti}{NB}°C</strong> de l’extérieur à <strong>{String(dc.Te).replace('-', '−')}{NB}°C</strong>. Ses trois couches et leurs conductivités sont données sous le schéma. Calculez sa <strong>résistance thermique R<sub>th</sub></strong> puis le <strong>flux thermique Φ</strong> qui le traverse (3 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>R<sub>th</sub> = <input inputMode="decimal" value={defi.rep.a} onChange={ev => majRep({ a: ev.target.value })} aria-label="Votre résistance thermique en kelvins par watt" style={{ ...champ, width: 120 }}/>{NB}K·W<sup>−1</sup></label>
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 6 }}>Φ = <input inputMode="decimal" value={defi.rep.b} onChange={ev => majRep({ b: ev.target.value })} aria-label="Votre flux thermique en watts" style={{ ...champ, width: 120 }}/>{NB}W</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Pour chaque couche : R = <Frac haut="e" bas="λ × S"/>, e en mètres. Couches qui se suivent : R<sub>th</sub> = R<sub>1</sub> + R<sub>2</sub> + R<sub>3</sub>. Puis Φ = <Frac haut="ΔT" bas={<>R<sub>th</sub></>}/>.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : mesurer une résistance thermique</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une boîte cubique de {nbf(dc.cote * 100, 0)}{NB}cm de côté, faite de panneaux de {M.MATERIAUX[dc.mat].court}, est chauffée de l’intérieur par une résistance alimentée sous <strong>U = {nbf(dc.U, 1)}{NB}V</strong>, parcourue par <strong>I = {nbf(dc.I, 2)}{NB}A</strong>. La salle est à {nbf(dc.Te, 1)}{NB}°C. À partir du graphique, déterminez la <strong>résistance thermique R<sub>th</sub></strong> mesurée de la boîte (2 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>R<sub>th</sub> = <input inputMode="decimal" value={defi.rep.a} onChange={ev => majRep({ a: ev.target.value })} aria-label="Votre résistance thermique mesurée en kelvins par watt" style={{ ...champ, width: 120 }}/>{NB}K·W<sup>−1</sup></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Lisez la température du palier (régime permanent), puis ΔT = T<sub>int</sub> − T<sub>ext</sub> ; Φ = U × I ; R<sub>th</sub> = <Frac haut="ΔT" bas="Φ"/>.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep.a + defi.rep.b).trim()} key={defi.msg}>
      {defi.genre === 'mur' ? <>
        {dc.couches.map((c, i) => <div key={i}>R<sub>{i + 1}</sub> = <Frac haut={`${nbf(c.e / 100, c.e % 1 ? 3 : 2)}`} bas={`${cs(M.MATERIAUX[c.mat].lam, 2)} × ${dc.S}`}/> = {cs(dc.Rs[i], 3)}{NB}K·W<sup>−1</sup></div>)}
        <div>R<sub>th</sub> = {dc.Rs.map(r => cs(r, 3)).join(' + ')} = <strong>{cs(dc.R, 3)}{NB}K·W<sup>−1</sup></strong></div>
        <div>Φ = <Frac haut={`${dc.Ti} − (${String(dc.Te).replace('-', '−')})`} bas={cs(dc.R, 3)}/> = <strong>{cs(dc.phi, 3)}{NB}W</strong></div>
      </> : <>
        Palier : T<sub>int</sub> ≈ {nbf(dc.Tinf, 1)}{NB}°C, donc ΔT ≈ {nbf(dc.Tinf - dc.Te, 1)}{NB}°C ; Φ = U × I = {nbf(dc.U, 1)} × {nbf(dc.I, 2)} = {cs(dc.P, 3)}{NB}W ; R<sub>th</sub> = <Frac haut={nbf(dc.Tinf - dc.Te, 1)} bas={cs(dc.P, 3)}/> ≈ <strong>{cs((dc.Tinf - dc.Te) / dc.P, 2)}{NB}K·W<sup>−1</sup></strong>.
      </>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!defi) return null;
    if (defi.genre === 'mur') { const sol = M.paroi({ couches: dc.couches, S: dc.S, Ti: dc.Ti, Te: dc.Te }); return <div><SceneMur sol={{ ...sol, phi: NaN }} etroit={etroit} afficherPhi={false} afficherR={false}/><LegendeCouches sol={sol} avecR={false}/><div style={{ marginTop: 8 }}><TableLambda cles={[...new Set([...dc.couches.map(c => c.mat)])]}/></div></div>; }
    return <GrapheBoite b={dc} tCur={M.BOITE.duree} etroit={etroit} titre="Température intérieure de la boîte"/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Régime permanent</strong> : les températures ne varient plus au cours du temps. C’est seulement dans ce cas que Φ = <Frac haut="ΔT" bas={<>R<sub>th</sub></>}/>, et que le même flux traverse toutes les couches (d’où la somme des résistances).</li>
      <li><strong>Paroi plane</strong> : l’énergie la traverse perpendiculairement à ses faces. On néglige les bords, les fenêtres, les fuites d’air et les <strong>ponts thermiques</strong> (poteaux, fixations) qui, dans une vraie maison, laissent passer une part importante de l’énergie.</li>
      <li><strong>Conductivité constante</strong> : λ ne dépend ni de la température ni de l’humidité (un isolant mouillé isole beaucoup moins bien). Les valeurs du tableau sont <strong>typiques</strong> : elles varient d’un produit à l’autre (laine de chanvre de 0,038 à 0,042{NB}W·m<sup>−1</sup>·K<sup>−1</sup> environ).</li>
      <li><strong>Faces du mur à la température de l’air</strong> : on néglige les échanges entre l’air et les faces du mur (convection, rayonnement). En réalité ils ajoutent un peu de résistance ; le programme de STI2D ne les demande pas.</li>
      <li><strong>Énergie sur 24 h</strong> : calculée avec des températures constantes toute la journée (en réalité, la nuit est plus froide).</li>
      <li><strong>Boîte chauffée</strong> : en régime permanent, toute la puissance électrique U × I sert à chauffer et traverse les six faces (surface S = 6 × côté², épaisseur des panneaux supposée petite devant le côté). La valeur « mesurée » est rendue un peu plus faible (6 %) que la valeur calculée, pour représenter l’effet des arêtes et des joints : c’est un choix de la simulation, pas une loi. La montée en température suit une courbe observée, qui n’est pas à connaître (le calcul relève des mathématiques).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Doublez l’épaisseur d’isolant : que devient le flux ? Et si vous la doublez encore ?</li>
        <li>Remplacez le bardage en bois par un mur de béton de 20{NB}cm : la résistance augmente-t-elle beaucoup ? Pourquoi ?</li>
        <li>À épaisseur égale, classez les quatre isolants : lequel laisse passer le flux le plus faible ?</li>
        <li>Mettez T<sub>ext</sub> au-dessus de T<sub>int</sub> (canicule) : dans quel sens va l’énergie ?</li>
        <li>Onglet « Mesurer » : doublez l’épaisseur des panneaux de la boîte. Que devient l’écart de température en régime permanent ?</li>
      </ul>
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        {F_PHI}{F_R}{F_SERIE}
        <ul style={ULS}><li>Φ : flux thermique (W), débit d’énergie ; R<sub>th</sub> en K·W<sup>−1</sup> ; e en m ; S en m² ; λ en W·m<sup>−1</sup>·K<sup>−1</sup>.</li><li>Mesure : en régime permanent, Φ = U × I et R<sub>th</sub> = <Frac haut="ΔT" bas="Φ"/>.</li></ul>
      </div>
    </Section>);
  const tableExplore = (
    <Section titre="Tableau des conductivités" ouvert={ouv.table} onBascule={() => setOuv(o => ({ ...o, table: !o.table }))}><TableLambda/></Section>);

  // retour au début du parcours 2 : animation remise à zéro si l'on revient à l'étape de la chauffe
  useEffect(() => { if (parc === 2 && guide.etape === 0 && rg.chauffe) { setRg(x => ({ ...x, chauffe: false })); Lg.reset(); } }, [parc, guide.etape, rg.chauffe, setRg, Lg]);

  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {parc === 1 && <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours 2 : mesurer une résistance thermique</button>}
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleParois/>
      <style>{`
        .ps-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ps-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .ps-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ps-ex { grid-template-columns: minmax(0, 2.2fr) minmax(280px, 1fr); } }
        .ps-duo { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
        .ps-chips { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 8px; }
        @media (min-width: 640px) { .ps-chips { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Parois et isolation : flux thermique, résistance thermique et conductivité</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Isoler le mur d’une Tiny House : flux thermique, résistance d’une couche et d’une paroi composée, puis mesure de la résistance thermique d’un panneau.</div>
      {!enExplore && <div className={`ps-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div>
          <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
            <span style={{ color: KIT.txt2 }}>Parcours :</span>
            {NOMS_PARC.map((l, i) => <button key={i} onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
          </div>
          <CarteParcours rang={parc} total={2} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'mur' ? suiviMur : suiviMes}/></div>}</div> : null}
        <div>
          {enGuide && (parc === 1 ? sceneP1() : sceneP2())}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <div role="tablist" aria-label="Choix de la scène" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10 }}>
          {[['mur', '🏠 Le mur'], ['boite', '📦 Mesurer R_th (boîte chauffée)']].map(([k, l]) => <button key={k} role="tab" aria-selected={ong === k} onClick={() => setOng(k)} style={styleBouton(ong === k, BLEU)}>{indicesProfond(l)}</button>)}
        </div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>{tableExplore}{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && (idx >= ETAPES.length - 1 || idE === 'hypo') && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
