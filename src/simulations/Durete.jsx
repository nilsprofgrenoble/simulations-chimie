import { useState, useMemo, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./dureteEdtaModele";
import { SvgTitrage, SvgCourbe, SvgComplexe } from "./DureteScenes";
import { Complexe3D } from "./DureteComplexe3D";
import { SvgRetenirUnPourUn, SvgRetenirIndicateur, SvgRetenirDegre, SvgRetenirPH, SvgRetenirCalcium } from "./DureteSchemas";

// ====================================================
// SIM 431 — « Dureté d'une eau : titrage complexométrique par l'EDTA » (BTS Métiers de la chimie, Analyse, Titrages et électrochimie).
//  Référentiel, S5 « Titrage avec réaction support de complexation » : « Établir l'équation de la réaction support de titrage à partir d'un protocole
//  expérimental ou de données tabulées. » ; « Proposer et/ou mettre en œuvre et/ou exploiter un protocole de titrage par complexation pour déterminer la
//  quantité de matière d'une espèce, la concentration molaire, massique ou le titre d'une espèce en solution. » ; « Interpréter le repérage de
//  l'équivalence effectué à l'aide d'un indicateur de fin de réaction. » ; « Identifier une ou des caractéristiques du milieu influençant la complexation. »
//  S6 : « Identifier, dans un complexe, l'ion ou l'atome central, le ou les ligands, leur caractère monodenté ou polydenté. »
//  Situation fictive : eau du robinet, prise d'essai V₀ = 50,0 mL, EDTA à c = 0,0100 mol/L, tampon ammoniacal de pH 10, noir ériochrome T (NET).
//  Notations : EDTA (H₂Y²⁻ dans la burette), V (volume versé), V_E (volume à l'équivalence), V₀ (prise d'essai), c (concentration de l'EDTA),
//  TH (titre hydrotimétrique, en °f), pM (− log de la concentration des ions Ca²⁺ et Mg²⁺ libres), V₁ et V₂ (deux titrages, parcours étape 9).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 431, CLE = 'dur-guide-v1';
declarerDefis(SIM_ID, [['th', 'Titrer une eau et donner son TH'], ['mg', 'Doser le magnésium par différence']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const P0 = { V0: 50, ca: 2.0e-3, mg: 0.84e-3, cE: 0.01, pH: 10 };      // eau fictive : TH = 28,4 °f
const VE0 = M.VEq(P0), V2_0 = P0.ca * P0.V0 / P0.cE;                    // 14,2 mL ; 10,0 mL
const VMAX = 25;
const COURBE10 = M.courbe(P0, VMAX), COURBE8 = M.courbe({ ...P0, pH: 8 }, VMAX);
const VIR8 = M.Vvirage({ ...P0, pH: 8 }, VMAX);
const BLEU8 = (() => { for (let v = 0; v <= VMAX; v = Math.round((v + 0.05) * 100) / 100) if (M.etat({ ...P0, pH: 8, V: v }).partLibre > 0.75) return v; return VE0; })();   // premier bleu franc à pH 8
const r2 = v => Math.round(v * 100) / 100;

function Equation() {
  return (
    <div style={{ ...styleBoite, padding: '8px 12px', fontSize: 17, lineHeight: 1.7, color: KIT.txt, marginBottom: 10 }}>
      <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginRight: 8 }}>Réaction support :</span>
      <span style={{ whiteSpace: 'nowrap' }}>Ca<sup>2+</sup>(aq) + H<sub>2</sub>Y<sup>2−</sup>(aq)</span>{' '}<span style={{ whiteSpace: 'nowrap' }}>→ CaY<sup>2−</sup>(aq) + 2 H<sup>+</sup>(aq)</span>
      <span style={{ fontSize: 13.5, color: KIT.txt2, marginLeft: 8 }}>(de même avec Mg<sup>2+</sup> ; H<sub>2</sub>Y<sup>2−</sup> : EDTA de la burette)</span>
    </div>);
}

export function SimulationDurete() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviT, noterT] = useCompteurDefi(), [suiviG, noterG] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [Vg, setVg] = useEtatPersistant('dur-guide-V', 0);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [vue2D, setVue2D] = useState(false);                              // parcours, étape 1 : modèle 3D (par défaut) ou schéma à plat
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const reduit = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const eG = M.etat({ ...P0, V: Vg }), bleuG = eG.partLibre > 0.75;
  const okVerse = bleuG && Vg <= VE0 + 0.15;
  const verserG = d => setVg(v => r2(Math.min(VMAX, v + d)));
  const boutonsVerser = (fn, viderFn) => (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
      <button onClick={() => fn(1)} style={styleBouton(true, BLEU)}>+ 1 mL</button>
      <button onClick={() => fn(0.1)} style={styleBouton(true, BLEU)}>+ 0,1 mL</button>
      <button onClick={() => fn(0.05)} style={styleBouton(true, '#7c3aed')}>1 goutte</button>
      <button onClick={viderFn} style={styleBouton(false)}><Pic n="refresh"/>Vider</button>
    </div>);
  const ETAPES = [
    { id: 'edta', titre: 'L’EDTA, une pince à ions',
      texte: <>La <strong>dureté</strong> d’une eau vient surtout des ions calcium Ca<sup>2+</sup> et magnésium Mg<sup>2+</sup> (le calcaire). On les dose par l’<strong>EDTA</strong> : cette molécule entoure un ion métallique et s’y lie par plusieurs atomes. On obtient un <strong>complexe</strong> : l’ion au centre, l’EDTA autour, qui joue le rôle de <strong>ligand</strong>. Les valeurs de cette simulation sont fictives.</>,
      tache: { type: 'qcm', q: 'Sur le schéma, par combien d’atomes l’EDTA se lie-t-il à l’ion central ?', ordreFixe: true, bonne: 3,
        options: ['1 : c’est un ligand monodenté', '2 : un par atome d’azote', '4 : un par groupe carboxylate', '6 : c’est un ligand hexadenté'],
        expl: 'L’EDTA se lie par 6 atomes : ses 2 atomes d’azote et 4 atomes d’oxygène (un par groupe carboxylate). Un ligand qui se lie par plusieurs atomes est polydenté ; avec 6 atomes, on dit hexadenté. C’est ce qui rend ses complexes très stables.',
        indice: 'Comptez les traits violets en pointillés qui partent de l’ion central (faites tourner le modèle pour bien les voir tous).' } },
    { id: 'equation', titre: 'La réaction support du titrage',
      retenirTitre: 'Un ligand hexadenté', retenir: <><SvgComplexe/><ul style={ULS}><li>Complexe : un ion central entouré de ligands.</li><li>L’EDTA se lie par 6 atomes (2 N, 4 O) : ligand polydenté, hexadenté.</li></ul></>,
      texte: <>La burette contient l’EDTA sous la forme H<sub>2</sub>Y<sup>2−</sup>. L’équation de la réaction support est écrite en haut de l’écran ; elle est la même pour Mg<sup>2+</sup>. L’erlenmeyer contient V<sub>0</sub> = 50,0{NB}mL d’eau.</>,
      tache: { type: 'qcm', q: 'À l’équivalence, quelle relation lie les quantités de matière ?', ordreFixe: true, bonne: 0,
        options: ['n(EDTA versé) = n(Ca²⁺) + n(Mg²⁺)', 'n(EDTA versé) = 2 × n(Ca²⁺)', 'n(EDTA versé) = n(Ca²⁺) seulement', 'n(EDTA versé) = n(H⁺) formés'],
        expl: 'Chaque ion Ca²⁺ et chaque ion Mg²⁺ réagit avec une molécule d’EDTA (coefficients 1 et 1). L’EDTA dose donc les deux ions ensemble : à l’équivalence, n(EDTA versé) = n(Ca²⁺) + n(Mg²⁺).',
        indice: 'Lisez les coefficients de l’équation : combien d’EDTA pour un ion Ca²⁺ ? Et pour un ion Mg²⁺ ?' } },
    { id: 'tampon', titre: 'Pourquoi un tampon de pH 10 ?',
      retenirTitre: 'Un ion, un EDTA', retenir: <><SvgRetenirUnPourUn/><ul style={ULS}><li>Ca²⁺ et Mg²⁺ réagissent chacun avec un EDTA : ils sont dosés ensemble.</li><li>À l’équivalence : n(EDTA) = n(Ca²⁺) + n(Mg²⁺).</li></ul></>,
      texte: <>Avant de titrer, on ajoute à l’eau un <strong>tampon ammoniacal de pH 10</strong> et quelques gouttes d’indicateur, le <strong>noir ériochrome T</strong> (NET). Regardez l’équation : la réaction libère des ions H<sup>+</sup>. Données : les complexes de l’EDTA sont moins stables en milieu acide, et le NET change de couleur selon le pH.</>,
      tache: { type: 'qcm', q: 'À quoi sert le tampon ?', ordreFixe: true, bonne: 2,
        options: ['À faire précipiter les ions calcium avant le titrage', 'À colorer la solution pour mieux voir l’équivalence', 'À garder le pH vers 10 malgré les ions H⁺ libérés', 'À diluer l’eau pour que le titrage dure moins longtemps'],
        expl: 'Les ions H⁺ libérés feraient baisser le pH : les complexes deviendraient moins stables et le NET n’aurait plus la bonne couleur. Le tampon fixe le pH vers 10, où la réaction est quasi totale et où l’indicateur vire nettement.',
        indice: 'Que deviendrait le pH si rien ne captait les ions H⁺ produits par la réaction ?' } },
    { id: 'verser', titre: 'Titrer jusqu’au virage',
      texte: <>Versez l’EDTA : d’abord par 1{NB}mL, puis par 0,1{NB}mL, puis goutte à goutte (0,05{NB}mL) quand la couleur commence à changer. Arrêtez-vous au <strong>premier bleu franc</strong>.{etroit && <span style={{ display: 'block', marginTop: 8 }}>{boutonsVerser(verserG, () => setVg(0))}</span>}</>,
      tache: { type: 'action', ok: okVerse, consigne: okVerse ? `✓ Bleu franc à ${nb(Vg, 2)} mL.` : bleuG ? `Vous avez versé trop loin (${nb(Vg, 2)} mL) : le premier bleu franc était vers ${nb(VE0, 1)} mL. Repartez de zéro (bouton « Vider ») et finissez goutte à goutte.` : `Versé : ${nb(Vg, 2)} mL. La solution est ${M.nomCouleur(eG)}.`, attente: okVerse ? null : (etroit ? 'Utilisez les boutons ci-dessus.' : 'Utilisez les boutons sous la burette.') } },
    { id: 've', titre: 'Le volume à l’équivalence',
      retenirTitre: 'Le virage du NET', retenir: <><SvgRetenirIndicateur/><ul style={ULS}><li>Avant l’équivalence, Mg²⁺ reste lié au NET : rose violacé.</li><li>L’EDTA prend tout le Mg²⁺ à l’équivalence : NET libre, bleu.</li></ul></>,
      texte: <>Le NET forme avec Mg<sup>2+</sup> un complexe rose violacé, moins stable que celui de l’EDTA. Tant qu’il reste des ions métalliques libres, l’indicateur reste lié ; quand l’EDTA les a tous pris, le NET libre apparaît : bleu à pH 10. Vous avez obtenu le bleu franc à {nb(Vg, 2)}{NB}mL.</>,
      tache: { type: 'num', q: 'Quel volume à l’équivalence V_E retenez-vous, en mL ?', unite: 'mL', vrai: VE0, tol: 0.012, affiche: v => nb(v, 1), cs: 3, carnet: 'V_E',
        calcul: () => ['Le premier bleu franc apparaît à quelques gouttes près de 14,2 mL (0,05 mL par goutte) : on retient V_E = 14,2 mL.', 'Hypothèse : le NET vire à l’équivalence (on le vérifie plus loin avec le pH).'],
        pieges: [[V2_0, 'Ce volume correspondrait au calcium seul : à pH 10, l’EDTA dose Ca²⁺ et Mg²⁺.', 0.01], [VE0 + 0.4, 'Vous avez dépassé le virage : V_E est le volume au premier bleu franc, pas le volume total versé.', 0.04], [VE0 - 0.4, 'Le virage n’est pas encore atteint : relisez la burette au premier bleu franc.', 0.04]],
        expl: 'V_E = 14,2 mL (premier bleu franc).', indice: 'Relisez le volume affiché sur la burette au premier bleu franc.' } },
    { id: 'conc', titre: 'Concentration des ions Ca²⁺ et Mg²⁺',
      texte: <>Rappel : c = 0,0100{NB}mol/L (EDTA), V<sub>E</sub> = 14,2{NB}mL, V<sub>0</sub> = 50,0{NB}mL. À l’équivalence, c × V<sub>E</sub> = ([Ca<sup>2+</sup>] + [Mg<sup>2+</sup>]) × V<sub>0</sub>.</>,
      tache: { type: 'num', q: 'Quelle est la concentration totale [Ca²⁺] + [Mg²⁺] de l’eau, en mol/L ?', unite: 'mol/L', vrai: P0.ca + P0.mg, tol: 0.03, affiche: v => nb(v * 1000, 2).replace(',', ',') + ' × 10⁻³', cs: 3, carnet: '[Ca²⁺] + [Mg²⁺]',
        calcul: () => ['[Ca²⁺] + [Mg²⁺] = frac(c × V_E|V₀) ; les deux volumes sont en mL, leur rapport est sans unité (aucune conversion).', '= frac(0,0100 × 14,2|50,0) = 2,84 × 10⁻³ mol/L.'],
        pieges: [[0.01 * 50 / 14.2, 'Vous avez inversé les volumes : c’est V_E au numérateur, V₀ au dénominateur.'], [0.01 * 14.2, 'Il faut diviser par V₀ = 50,0 mL.'], [(P0.ca + P0.mg) * 1000, 'Votre résultat est en mmol/L : la réponse est demandée en mol/L.']],
        expl: '[Ca²⁺] + [Mg²⁺] = 2,84 × 10⁻³ mol/L.', indice: 'Isolez [Ca²⁺] + [Mg²⁺] dans c × V_E = ([Ca²⁺] + [Mg²⁺]) × V₀. Écrivez par exemple 2,84e-3.' } },
    { id: 'th', titre: 'Le titre hydrotimétrique',
      texte: <>La dureté s’exprime en <strong>degrés français</strong> (°f) : 1{NB}°f correspond à 1,0 × 10<sup>−4</sup>{NB}mol/L d’ions Ca<sup>2+</sup> + Mg<sup>2+</sup>. Rappel : [Ca<sup>2+</sup>] + [Mg<sup>2+</sup>] = 2,84 × 10<sup>−3</sup>{NB}mol/L.</>,
      tache: { type: 'num', q: 'Quel est le titre hydrotimétrique TH de l’eau, en °f ?', unite: '°f', vrai: M.TH(P0.ca, P0.mg), tol: 0.02, affiche: v => nb(v, 1), cs: 3, carnet: 'TH',
        calcul: () => ['TH = frac([Ca²⁺] + [Mg²⁺]|1,0 × 10⁻⁴ mol/L) = frac(2,84 × 10⁻³|1,0 × 10⁻⁴) = 28,4 °f.'],
        pieges: [[2.84e-3 * 1e-4, 'Il faut diviser par 1,0 × 10⁻⁴ (et non multiplier).'], [2.84, 'C’est la concentration en mmol/L : 1 °f vaut 0,1 mmol/L.'], [284, 'Facteur 10 de trop : 1 °f vaut 1,0 × 10⁻⁴ mol/L, et 2,84 × 10⁻³ / 1,0 × 10⁻⁴ = 28,4.'], [0.284, 'Facteur 100 en moins : revérifiez la division par 1,0 × 10⁻⁴.']],
        expl: 'TH = 28,4 °f.', indice: 'Combien de fois 1,0 × 10⁻⁴ mol/L y a-t-il dans 2,84 × 10⁻³ mol/L ?' } },
    { id: 'ph', titre: 'Et si le tampon était à pH 8 ?',
      retenirTitre: 'Le degré français', retenir: <><SvgRetenirDegre/><ul style={ULS}><li>TH en °f = ([Ca²⁺] + [Mg²⁺]) en mol/L divisé par 1,0 × 10⁻⁴.</li><li>Ca²⁺ et Mg²⁺ sont comptés ensemble.</li></ul></>,
      texte: <>Les deux courbes donnent pM (plus pM est grand, moins il reste d’ions Ca<sup>2+</sup> et Mg<sup>2+</sup> libres) ; leur couleur est celle de la solution. En haut, pH 10 ; en bas, la même eau avec un tampon de pH 8. Le trait orange marque l’équivalence (14,2{NB}mL), la bande violette le virage de l’indicateur.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il à pH 8 ?', ordreFixe: true, bonne: 1,
        options: ['Le virage a lieu à l’équivalence, comme à pH 10', 'Le virage arrive trop tôt : V_E et le TH seraient trop petits', 'Le virage arrive trop tard : le TH serait trop grand', 'La solution reste rose violacé jusqu’à la fin du titrage'],
        expl: `À pH 8, l’EDTA est plus protoné : ses complexes sont moins stables et le saut de pM est plus petit ; la solution est déjà violette au départ et le virage s’étale : l’indicateur est à moitié virée vers ${nb(VIR8, 1)} mL et franchement bleu vers ${nb(BLEU8, 1)} mL, dans tous les cas avant l’équivalence (${nb(VE0, 1)} mL). Le TH serait sous-estimé de ${nb((1 - BLEU8 / VE0) * 100, 0)} % à ${nb((1 - VIR8 / VE0) * 100, 0)} % selon l’instant où l’on s’arrête, et le virage n’est plus net. Le pH est une caractéristique du milieu qui influence la complexation.`,
        indice: 'Comparez la position de la bande violette (virage) au trait orange (équivalence) sur la courbe du bas.' } },
    { id: 'calcium', titre: 'Doser le calcium seul',
      retenirTitre: 'Le pH du tampon', retenir: <><SvgRetenirPH/><ul style={ULS}><li>Le tampon fixe le pH vers 10 : complexe stable, virage net.</li><li>Milieu trop acide : complexes moins stables, virage trop tôt.</li></ul></>,
      texte: <>Second titrage d’une nouvelle prise d’essai de 50,0{NB}mL : on ajoute de la soude jusqu’à pH 12 à 13. Mg<sup>2+</sup> précipite en hydroxyde Mg(OH)<sub>2</sub> et ne réagit plus ; seul Ca<sup>2+</sup> est titré (avec un indicateur adapté à ce pH). On trouve V<sub>2</sub> = 10,0{NB}mL. Rappel : à pH 10, V<sub>1</sub> = 14,2{NB}mL ; c = 0,0100{NB}mol/L.</>,
      tache: { type: 'num', q: 'Quelle est la concentration [Mg²⁺] de l’eau, en mol/L ?', unite: 'mol/L', vrai: P0.mg, tol: 0.03, affiche: v => nb(v * 1e4, 1) + ' × 10⁻⁴', cs: 2, carnet: '[Mg²⁺]',
        calcul: () => ['Le magnésium correspond à V₁ − V₂ = 14,2 − 10,0 = 4,2 mL d’EDTA.', '[Mg²⁺] = frac(c × (V₁ − V₂)|V₀) = frac(0,0100 × 4,2|50,0) = 8,4 × 10⁻⁴ mol/L.'],
        pieges: [[P0.ca, 'C’est la concentration en calcium (V₂) : le magnésium correspond à la différence V₁ − V₂.'], [P0.ca + P0.mg, 'C’est Ca²⁺ + Mg²⁺ (V₁) : retranchez le calcium.'], [P0.mg * 10, 'Facteur 10 de trop : vérifiez l’exposant (0,0100 × 4,2 / 50,0 = 8,4 × 10⁻⁴).']],
        expl: '[Mg²⁺] = 8,4 × 10⁻⁴ mol/L (et [Ca²⁺] = 2,0 × 10⁻³ mol/L).', indice: 'Quel volume d’EDTA a servi au magnésium seul ? Utilisez-le comme V_E dans la relation de l’équivalence.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Doser le calcium seul', retenir: <><SvgRetenirCalcium/><ul style={ULS}><li>pH 10 : V₁ dose Ca²⁺ + Mg²⁺ ; pH 12 à 13 : V₂ dose Ca²⁺ seul.</li><li>Mg²⁺ correspond à V₁ − V₂.</li></ul></>,
      texte: <>Vous savez identifier un ligand polydenté, écrire la relation à l’équivalence d’un titrage par complexation, repérer l’équivalence avec le NET, calculer un TH et expliquer le rôle du pH. En exploration, changez le pH, la dureté et la part de magnésium, et regardez quand le NET vire.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [pH, setPH] = useState(10), [thEx, setThEx] = useState(30), [partMg, setPartMg] = useState(0.3), [Vx, setVx] = useState(0), [auto, setAuto] = useState(false), [vit, setVit] = useState(1), [voirE, setVoirE] = useState(false);
  const pEx = useMemo(() => ({ V0: 50, cE: 0.01, pH, ca: thEx * 1e-4 * (1 - partMg), mg: thEx * 1e-4 * partMg }), [pH, thEx, partMg]);
  const VmaxEx = Math.max(25, Math.ceil(M.VEq(pEx) * 1.4 / 5) * 5);
  const courbeEx = useMemo(() => M.courbe(pEx, VmaxEx), [pEx, VmaxEx]);
  const vvEx = useMemo(() => M.Vvirage(pEx, VmaxEx), [pEx, VmaxEx]);
  const eEx = M.etat({ ...pEx, V: Vx });
  const enMarche = auto && Vx < VmaxEx;
  useEffect(() => {
    if (!enMarche) return undefined;
    const id = setTimeout(() => setVx(v => r2(Math.min(VmaxEx, v + 0.1))), 90 / vit);
    return () => clearTimeout(id);
  }, [enMarche, Vx, vit, VmaxEx]);
  const reglage = f => { f(); setVx(0); setAuto(false); };

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('th'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => {
    const r = Math.random;
    if (t === 'th') setDefi({ genre: 'th', d: M.tirageDefi(r), V: 0, rep: '', verifie: false });
    else setDefi({ genre: 'mg', d: M.tirageMg(r), rep: '', verifie: false });
  };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d;
    if (defi.genre === 'th') {
      const x = lireNombre(defi.rep), ok = accepte(x, defi.rep, d.th, 0.05);
      const Vlu = defi.V, thLu = d.cE * Vlu / d.V0 * 1e4;
      const pieges = [[d.cE * d.VE / d.V0, 'C’est la concentration en mol/L : divisez-la par 1,0 × 10⁻⁴ pour l’avoir en °f.'], [d.cE * d.VE / d.V0 * 1e3, 'C’est la concentration en mmol/L : 1 °f vaut 0,1 mmol/L.'], [d.cE * d.V0 / d.VE * 1e4, 'Les volumes sont inversés : c’est V_E au numérateur.']];
      let msg = ok ? `✓ Juste : TH = ${nb(d.th, 0)} °f (V_E = ${nb(d.VE, 2)} mL).` : diagnostiquer(defi.rep, d.th, { pieges, tol: 0.05 });
      if (!ok && Vlu > 0 && Math.abs(Vlu - d.VE) > 0.3) msg += ` Votre burette est à ${nb(Vlu, 2)} mL : ${Vlu > d.VE ? 'vous avez dépassé le virage' : 'le virage n’est pas encore atteint'} (TH correspondant : ${nb(thLu, 1)} °f).`;
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterT(ok);
    } else {
      const x = lireNombre(defi.rep), ok = accepte(x, defi.rep, d.mgMasse, 0.05);
      const pieges = [[d.cE * d.V1 / d.V0 * M.M_MG * 1000, 'Vous avez utilisé V₁ : il dose Ca²⁺ + Mg²⁺. Le magnésium correspond à V₁ − V₂.'], [d.cE * d.V2 / d.V0 * M.M_MG * 1000, 'Vous avez utilisé V₂ : il dose le calcium seul.'], [d.mgMasse / M.M_MG * M.M_CA, 'Vous avez pris la masse molaire du calcium : M(Mg) = 24,3 g/mol.'], [d.mgMol, 'C’est la concentration en mol/L : multipliez par M(Mg) et convertissez en mg/L.'], [d.mgMasse / 1000, 'C’est la concentration en g/L : 1 g/L = 1 000 mg/L.']];
      const msg = ok ? `✓ Juste : [Mg²⁺] = ${nb(d.mgMasse, 1)} mg/L.` : diagnostiquer(defi.rep, d.mgMasse, { pieges, tol: 0.05 });
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterG(ok);
    }
  };
  const eDef = defi && defi.genre === 'th' ? M.etat({ ...defi.d, V: defi.V }) : null;
  const verserDef = dv => setDefi(o => ({ ...o, V: r2(Math.min(30, o.V + dv)), verifie: false }));

  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['th', 'Titrer une eau'], ['mg', 'Le magnésium']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'th' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel est le TH de cette eau ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Prise d’essai V<sub>0</sub> = {nb(defi.d.V0, 1)}{NB}mL d’une eau inconnue, tampon de pH 10, NET. EDTA à c = {nb(defi.d.cE, 4)}{NB}mol/L. Titrez jusqu’au premier bleu franc, puis donnez le <strong>TH en °f</strong> (au moins 2 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>TH = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Titre hydrotimétrique en degrés français" style={{ ...champ, width: 100 }}/> °f</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>À l’équivalence : c × V<sub>E</sub> = ([Ca<sup>2+</sup>] + [Mg<sup>2+</sup>]) × V<sub>0</sub>. Puis TH = <Frac haut={<>[Ca<sup>2+</sup>] + [Mg<sup>2+</sup>]</>} bas={<>1,0 × 10<sup>−4</sup>{NB}mol/L</>}/>. Finissez le titrage goutte à goutte.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : combien de magnésium ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Deux prises d’essai de {nb(defi.d.V0, 1)}{NB}mL de la même eau, EDTA à c = {nb(defi.d.cE, 4)}{NB}mol/L. À pH 10 (NET) : <strong>V<sub>1</sub> = {nb(defi.d.V1, 2)}{NB}mL</strong>. À pH 12-13 (Mg(OH)<sub>2</sub> précipité) : <strong>V<sub>2</sub> = {nb(defi.d.V2, 2)}{NB}mL</strong>. M(Mg) = 24,3{NB}g/mol. Donnez la concentration en masse des ions Mg<sup>2+</sup>, en mg/L (2 chiffres significatifs au moins).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>[Mg²⁺] = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Concentration en masse du magnésium en mg/L" style={{ ...champ, width: 100 }}/> mg/L</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Le magnésium correspond au volume V<sub>1</sub> − V<sub>2</sub>. Concentration molaire = <Frac haut={<>c × (V<sub>1</sub> − V<sub>2</sub>)</>} bas={<>V<sub>0</sub></>}/>, puis multipliez par M(Mg) et passez des g/L aux mg/L.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'th'
        ? <>Le NET vire à V<sub>E</sub> = {nb(defi.d.VE, 2)}{NB}mL. [Ca<sup>2+</sup>] + [Mg<sup>2+</sup>] = <Frac haut={<>{nb(defi.d.cE, 4)} × {nb(defi.d.VE, 2)}</>} bas={<>{nb(defi.d.V0, 1)}</>}/> = {nb(defi.d.th, 0)} × 10<sup>−4</sup>{NB}mol/L, donc <strong>TH = {nb(defi.d.th, 0)}{NB}°f</strong>.</>
        : <>V<sub>1</sub> − V<sub>2</sub> = {nb(defi.d.V1 - defi.d.V2, 2)}{NB}mL ; [Mg<sup>2+</sup>] = <Frac haut={<>{nb(defi.d.cE, 4)} × {nb(defi.d.V1 - defi.d.V2, 2)}</>} bas={<>{nb(defi.d.V0, 1)}</>}/> = {nb(defi.d.mgMol * 1e4, 2)} × 10<sup>−4</sup>{NB}mol/L ; × 24,3{NB}g/mol = <strong>{nb(defi.d.mgMasse, 1)}{NB}mg/L</strong>.</>}
    </VoirCorrection>
  </div>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle chimique</strong> : complexes 1 : 1 de l’EDTA (log K = 10,7 pour CaY²⁻, 8,7 pour MgY²⁻), formes acides de l’EDTA (pKa 2,0 ; 2,66 ; 6,16 ; 10,24) et du NET (pKa 6,3 et 11,6 ; complexes MgIn⁻ log K = 7,0, CaIn⁻ log K = 5,4) : valeurs de tables, arrondies. Solutions diluées : activités égales aux concentrations.</li>
      <li><strong>Équation</strong> : écrite avec H<sub>2</sub>Y<sup>2−</sup>, la forme versée (sel disodique de l’EDTA). À pH 10, l’EDTA libre est surtout sous forme HY<sup>3−</sup> : le nombre de H<sup>+</sup> libérés change, pas la relation 1 ion pour 1 EDTA.</li>
      <li><strong>pH constant</strong> : le tampon impose le pH ; indicateur en quantité négligeable ; réactions instantanées (en pratique, le virage est un peu lent près de l’équivalence : on verse goutte à goutte en agitant).</li>
      <li><strong>Couleurs</strong> : calculées à partir des formes de l’indicateur (complexe rose violacé, NET libre bleu à pH 10). Le rendu à l’écran n’est qu’une approximation de la teinte réelle.</li>
      <li><strong>Calcium seul</strong> : à pH 12 à 13, Mg(OH)<sub>2</sub> précipite ; on utilise un autre indicateur (le NET n’est plus adapté à ce pH). Ce second titrage n’est pas simulé, son volume est donné.</li>
      <li><strong>Sans magnésium</strong> (exploration) : le complexe Ca–NET est peu stable, le virage est progressif et un peu précoce. C’est pourquoi on ajoute souvent un peu de complexe Mg–EDTA dans le tampon : cet ajout n’est pas simulé.</li>
      <li><strong>Complexe en 3D</strong> : modèle simplifié et idéalisé, pas une structure mesurée. L’ion est au centre d’un octaèdre parfait formé par les 6 atomes liés (2 N voisins, 4 O) ; atomes d’hydrogène non dessinés ; tailles des ions dans le rapport des rayons ioniques (Ca<sup>2+</sup> plus gros que Mg<sup>2+</sup>). Dans la réalité, l’octaèdre est déformé et l’ion Ca<sup>2+</sup>, assez gros, peut fixer en plus une molécule d’eau.</li>
      <li><strong>pH du modèle limité à 7-10</strong> : au-delà de 10, l’hydroxyde de magnésium peut commencer à précipiter et le NET libre devient orangé ; ces cas ne sont pas simulés.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>À pH 10, 9, 8 puis 7 : où se place la bande violette (virage) par rapport au trait orange (équivalence) ?</li>
        <li>Passez à « Calcium seul (pas de Mg²⁺) » : le virage est-il aussi net ? Arrive-t-il à l’équivalence ?</li>
        <li>Doublez la dureté : que devient le volume à l’équivalence ? Et la hauteur du saut de pM ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>L’EDTA, ligand hexadenté, forme avec Ca²⁺ et Mg²⁺ des complexes 1 : 1.</li>
        <li>À l’équivalence : c × V_E = ([Ca²⁺] + [Mg²⁺]) × V₀ ; TH (°f) = ([Ca²⁺] + [Mg²⁺]) divisé par 1,0 × 10⁻⁴ mol/L.</li>
        <li>NET à pH 10 : rose violacé tant qu’il reste du Mg²⁺ libre, bleu après l’équivalence.</li>
        <li>Le tampon de pH 10 rend les complexes assez stables pour un virage juste.</li>
      </ul>)}
    </Section>);

  // ---------- scènes ----------
  const sceneGuide = () => {
    if (idE === 'edta') return <div style={{ display: 'grid', gap: 8 }}>
      {vue2D ? <SvgComplexe grand/> : <Complexe3D h={etroit ? 300 : 320}/>}
      <div role="group" aria-label="Représentation du complexe" style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
        <button onClick={() => setVue2D(false)} aria-pressed={!vue2D} style={{ ...stylePetitBouton(!vue2D, '#7c3aed'), minHeight: 42, fontSize: 15 }}>Modèle 3D</button>
        <button onClick={() => setVue2D(true)} aria-pressed={vue2D} style={{ ...stylePetitBouton(vue2D, '#7c3aed'), minHeight: 42, fontSize: 15 }}>Schéma à plat</button>
      </div></div>;
    if (idE === 'equation' || idE === 'tampon') return <SvgTitrage V={0} coul={M.couleur(M.etat({ ...P0, V: 0 }))} nom={M.nomCouleur(M.etat({ ...P0, V: 0 }))}/>;
    if (idE === 'verser') return <div style={{ display: 'grid', gap: 8 }}>
      <SvgTitrage V={Vg} coul={M.couleur(eG)} nom={M.nomCouleur(eG)} goutte={Vg} onClic={() => verserG(0.05)} pulse={Vg === 0 && !reduit}/>
      {!etroit && boutonsVerser(verserG, () => setVg(0))}</div>;
    if (idE === 've' || idE === 'conc' || idE === 'th') return <SvgTitrage V={Vg} coul={M.couleur(eG)} nom={M.nomCouleur(eG)}/>;
    if (idE === 'ph') return <div style={{ display: 'grid', gap: 8 }}>
      <SvgCourbe pts={COURBE10} V={VMAX} Vmax={VMAX} VE={VE0} Vvir={M.Vvirage(P0, VMAX)} etroit={etroit} titre="Tampon de pH 10"/>
      <SvgCourbe pts={COURBE8} V={VMAX} Vmax={VMAX} VE={VE0} Vvir={VIR8} etroit={etroit} titre="Tampon de pH 8"/></div>;
    if (idE === 'calcium') return <div style={{ ...styleBoite, fontSize: 15, lineHeight: 1.7, color: KIT.txt }}>
      <div><strong>pH 10</strong> (NET) : V<sub>1</sub> = 14,2{NB}mL → Ca<sup>2+</sup> + Mg<sup>2+</sup></div>
      <div><strong>pH 12 à 13</strong> (soude, autre indicateur) : V<sub>2</sub> = 10,0{NB}mL → Ca<sup>2+</sup> seul</div>
      <div style={{ marginTop: 4, color: KIT.txt2, fontSize: 14 }}>Prises d’essai : V<sub>0</sub> = 50,0{NB}mL ; EDTA : c = 0,0100{NB}mol/L</div></div>;
    return <SvgCourbe pts={COURBE10} V={VMAX} Vmax={VMAX} VE={VE0} etroit={etroit} titre="Tampon de pH 10 : virage à l’équivalence"/>;
  };

  const exploration = (
    <div className="dur-ex">
      <div className="dur-a" style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
        {Vx === 0 && !auto && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Cliquez sur la burette pour verser une goutte, ou lancez le titrage.</div>}
        <div style={{ display: 'grid', gridTemplateColumns: etroit ? '1fr' : 'minmax(0, 1fr) minmax(0, 1.1fr)', gap: 8, alignItems: 'center' }}>
          <SvgTitrage V={Vx} Vmax={VmaxEx} coul={M.couleur(eEx)} nom={M.nomCouleur(eEx)} goutte={Vx} pH={pH} onClic={() => setVx(v => r2(Math.min(VmaxEx, v + 0.05)))} pulse={Vx === 0 && !reduit}/>
          <SvgCourbe pts={courbeEx} V={Vx} Vmax={VmaxEx} VE={voirE ? M.VEq(pEx) : null} Vvir={voirE ? vvEx : null} etroit/>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {enMarche ? <button onClick={() => setAuto(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
            : <button onClick={() => { if (Vx >= VmaxEx) setVx(0); setAuto(true); }} style={styleBouton(true, BLEU)}>{Vx >= VmaxEx ? '↻ Recommencer' : Vx ? '▶ Continuer' : '▶ Verser en continu'}</button>}
          <button onClick={() => setVx(v => r2(Math.min(VmaxEx, v + 1)))} style={styleBouton(false)}>+ 1 mL</button>
          <button onClick={() => setVx(v => r2(Math.min(VmaxEx, v + 0.05)))} style={styleBouton(false)}>1 goutte</button>
          <button onClick={() => { setVx(0); setAuto(false); }} style={styleBouton(false)}><Pic n="refresh"/>Vider</button>
        </div>
        <div role="group" aria-label="Vitesse" style={{ display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, alignSelf: 'center' }}>Vitesse :</span>
          {[[0.5, 'lente'], [1, 'normale'], [3, 'rapide']].map(([v, t]) => <button key={v} onClick={() => setVit(v)} aria-pressed={vit === v} style={{ ...stylePetitBouton(vit === v, '#334155'), minHeight: 38 }}>{t}</button>)}
        </div>
        <div role="status" style={{ ...styleBoite, padding: '8px 12px', fontSize: 14, color: KIT.txt, lineHeight: 1.5, textAlign: 'center' }}>
          V = <strong>{nb(Vx, 2)}{NB}mL</strong> · solution <strong>{M.nomCouleur(eEx)}</strong> · pM = {nb(eEx.pM, 2)}
        </div>
      </div>
      <div className="dur-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>pH du tampon
            <select value={pH} onChange={ev => reglage(() => setPH(Number(ev.target.value)))} style={{ ...champ, display: 'block', width: '100%' }}>{[10, 9, 8, 7].map(v => <option key={v} value={v}>pH {v}</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Dureté de l’eau (TH)
            <select value={thEx} onChange={ev => reglage(() => setThEx(Number(ev.target.value)))} style={{ ...champ, display: 'block', width: '100%' }}>{[10, 20, 30, 40].map(v => <option key={v} value={v}>{v} °f</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Ions de l’eau
            <select value={partMg} onChange={ev => reglage(() => setPartMg(Number(ev.target.value)))} style={{ ...champ, display: 'block', width: '100%' }}>
              <option value={0.3}>70 % Ca²⁺, 30 % Mg²⁺</option><option value={0.1}>90 % Ca²⁺, 10 % Mg²⁺</option><option value={0}>Calcium seul (pas de Mg²⁺)</option></select></label>
          <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6 }}>Prise d’essai 50,0{NB}mL ; EDTA à 0,0100{NB}mol/L. Changer un réglage vide la burette.</div>
          <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, minHeight: 40 }}><input type="checkbox" checked={voirE} onChange={() => setVoirE(v => !v)}/>Montrer l’équivalence et le virage sur la courbe</label>
          {voirE && <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Équivalence : {nb(M.VEq(pEx), 2)}{NB}mL · virage du NET : {vvEx === 0 ? 'dès le début (déjà bleu)' : vvEx == null ? 'aucun' : `${nb(vvEx, 2)} mL`}</div>}
        </div>
        <div style={styleBoite}>
          <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Le complexe formé, en 3D</div>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5, marginBottom: 6 }}>Chaque ion Ca<sup>2+</sup> ou Mg<sup>2+</sup> dosé est enfermé par une molécule d’EDTA, liée par 6 atomes : faites-le tourner.</div>
          <Complexe3D choixIon h={300}/>
        </div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .dur-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .dur-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); } }
        .dur-ex { display: grid; gap: 10px; max-width: 1080px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .dur-ex { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); } .dur-ex > .dur-a { grid-column: 1; grid-row: 1; } .dur-ex > .dur-c { grid-column: 2; grid-row: 1; } }
        .du-goutte { animation: du-goutte 0.45s ease-in; opacity: 0; }
        @keyframes du-goutte { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(26px); opacity: 0; } }
        .du-pulse { transform-box: fill-box; transform-origin: center; animation: du-pulse 1.3s ease-in-out infinite; }
        @keyframes du-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.2); } }
        .du-barreau { transform-box: fill-box; transform-origin: center; animation: du-tourne 0.8s linear infinite; }
        @keyframes du-tourne { from { transform: rotate(0deg) scaleX(1); } 50% { transform: scaleX(0.35); } to { transform: scaleX(1); } }
        @media (prefers-reduced-motion: reduce) { .du-goutte, .du-pulse, .du-barreau { animation: none !important; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Dureté d’une eau : titrage complexométrique par l’EDTA</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 8, lineHeight: 1.5 }}>L’EDTA « pince » les ions Ca<sup>2+</sup> et Mg<sup>2+</sup> de l’eau ; le noir ériochrome T passe du rose violacé au bleu quand il n’en reste plus.</div>
      <Equation/>
      {!enExplore && <div className={`dur-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'th' ? suiviT : suiviG}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && defi.genre === 'th' && <div style={{ display: 'grid', gap: 8 }}>
            <SvgTitrage V={defi.V} Vmax={30} coul={M.couleur(eDef)} nom={M.nomCouleur(eDef)} goutte={defi.V} cE={defi.d.cE} V0={defi.d.V0} onClic={() => verserDef(0.05)}/>
            {boutonsVerser(verserDef, () => setDefi(o => ({ ...o, V: 0, verifie: false })))}</div>}
          {enDefi && defi && defi.genre === 'mg' && <div style={{ maxWidth: 360, margin: '0 auto' }}><SvgRetenirCalcium sansReponse/></div>}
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
