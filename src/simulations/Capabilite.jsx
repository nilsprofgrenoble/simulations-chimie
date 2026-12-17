import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./capabiliteModele";
import { SvgTolerance, SvgDeuxVariabilites } from "./CapabiliteScenes";
import { SvgRetenirTolerance, SvgRetenirDeux, SvgRetenirCapabilite, SvgRetenirDecision, SvgRetenirDoute } from "./CapabiliteSchemas";

// ====================================================
// SIM 432 — « Tolérance, capabilité et décision de conformité » (BTS Métiers de la chimie, Analyse, Mesures et fiabilité).
//  Référentiel, S5 « Comment décider de l'acceptabilité d'un résultat à l'aide de l'incertitude de mesure ? » (texte exact) :
//  « Associer la tolérance à la variabilité des caractéristiques d'un produit. » ; « Distinguer la variabilité du processus de fabrication de la
//  variabilité du processus de mesure. » ; « Identifier le besoin de mesure à partir d'un cahier des charges ou une demande client (tolérance, capabilité…). » ;
//  « Relier la capabilité d'une méthode ou d'un moyen de mesure à la tolérance et à l'incertitude cible du processus de mesure. » ;
//  « Comparer le résultat du mesurage à une spécification afin de prendre une décision. »
//  Situation fictive : comprimés de paracétamol dosés à 500 mg ± 5 %, soit LTI = 475 mg et LTS = 525 mg.
//  Notations (ordre d'apparition) : LTI, LTS (limites de tolérance inférieure, supérieure), IT (intervalle de tolérance), u (incertitude-type de la mesure,
//  ici l'écart-type de répétabilité), s_lot (écart-type de 20 comprimés différents), s_fab (écart-type de fabrication), U (incertitude élargie, k = 2),
//  C_m (indice de capabilité de la mesure, relation fournie), x (résultat d'un dosage).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 432, CLE = 'tcp-guide-v1';
declarerDefis(SIM_ID, [['decision', 'Décider avec l’incertitude'], ['capabilite', 'La mesure est-elle capable ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const LTI = 475, LTS = 525, CIBLE = 500, DOM = [460, 540];
const REP = [504, 503, 505, 504, 501, 506, 508, 501, 500, 498];          // un comprimé, 10 dosages : s = 3,0 mg
const LOT = [497, 508, 508, 508, 507, 494, 501, 506, 498, 506, 502, 494, 491, 491, 507, 497, 509, 515, 502, 499];   // 20 comprimés : s = 6,7 mg
// Relations fournies par le laboratoire (MathML : <Formule> n'accepte que des éléments <mi>, <mo>, <mfrac>…).
const F_CM = <Formule><msub><mi>C</mi><mi mathvariant="normal">m</mi></msub><mo>=</mo><mfrac><mi mathvariant="normal">IT</mi><mrow><mn>4</mn><mo>×</mo><mi>U</mi></mrow></mfrac></Formule>;
const F_U = <Formule><mi>U</mi><mo>=</mo><mn>2</mn><mo>×</mo><mi>u</mi></Formule>;
const OPT_DEC = [['conforme', 'Conforme'], ['non', 'Non conforme'], ['doute', 'Zone de doute : on ne peut pas conclure']];

export function SimulationCapabilite() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'tol', titre: 'Une spécification et sa tolérance',
      texte: <>Un laboratoire contrôle des comprimés dont la teneur en paracétamol doit être de 500{NB}mg ± 5{NB}% : entre la <strong>limite de tolérance inférieure</strong> LTI = 475{NB}mg et la <strong>limite de tolérance supérieure</strong> LTS = 525{NB}mg. L’écart entre ces deux limites s’appelle l’<strong>intervalle de tolérance</strong> IT. Les valeurs de cette simulation sont fictives.</>,
      tache: { type: 'num', q: 'Que vaut l’intervalle de tolérance IT, en mg ?', unite: 'mg', vrai: 50, tol: 0.001, affiche: v => nb(v, 0), cs: 2, carnet: 'IT',
        calcul: () => ['IT = LTS − LTI = 525 − 475 = 50 mg.'], pieges: [[25, 'C’est la demi-tolérance (5 % de 500 mg) : IT va de LTI à LTS.', 0.001], [1000, 'On soustrait les limites, on ne les additionne pas.', 0.001]],
        expl: 'IT = 525 − 475 = 50 mg.', indice: 'IT = LTS − LTI.' } },
    { id: 'fab', titre: 'Les comprimés ne sont pas tous identiques',
      texte: <>La courbe bleue montre comment se répartit la teneur des comprimés fabriqués : la plupart sont proches de 500{NB}mg, quelques-uns s’en écartent un peu plus.</>,
      tache: { type: 'qcm', q: 'Pourquoi le client fixe-t-il une tolérance plutôt qu’une valeur exacte de 500 mg ?', ordreFixe: true, bonne: 1,
        options: ['Parce que la balance du laboratoire ne pèse pas assez précisément', 'Parce que la teneur varie forcément d’un comprimé à l’autre', 'Parce que le paracétamol se dégrade dans chaque comprimé', 'Parce que la loi interdit d’écrire une valeur exacte'],
        expl: 'Aucune fabrication ne produit deux comprimés exactement identiques : la tolérance fixe l’écart acceptable autour de la cible. Elle se compare à la variabilité des produits.',
        indice: 'Regardez la courbe bleue : tous les comprimés ont-ils exactement 500 mg ?' } },
    { id: 'rep', titre: 'Mesurer dix fois le même comprimé',
      texte: <>On dissout <strong>un seul</strong> comprimé et on dose cette même solution 10 fois. Les résultats ne sont pas identiques : leur écart-type vaut 3,0{NB}mg. Ici, on prend cet écart-type comme <strong>incertitude-type de la mesure</strong> u = 3,0{NB}mg.</>,
      tache: { type: 'qcm', q: 'Que montre la dispersion des points bleus ?', ordreFixe: true, bonne: 2,
        options: ['Les écarts de teneur entre les comprimés du lot', 'Les écarts de fabrication et de mesure ensemble', 'La seule variabilité du processus de mesure', 'Une erreur de fabrication sur ce comprimé'],
        expl: 'C’est toujours le même comprimé : sa teneur ne change pas. Les écarts viennent seulement du processus de mesure (prise d’essai, verrerie, appareil). C’est la variabilité de la mesure.',
        indice: 'Ces 10 résultats viennent-ils de comprimés différents ?' } },
    { id: 'lot', titre: 'Mesurer vingt comprimés différents',
      retenirTitre: 'Tolérance et variabilité du produit', retenir: <><SvgRetenirTolerance/><ul style={ULS}><li>La tolérance fixe l’écart acceptable : IT = LTS − LTI.</li><li>On la compare à la variabilité des produits fabriqués.</li></ul></>,
      texte: <>On dose maintenant <strong>20 comprimés différents</strong>, une fois chacun (points violets) : écart-type s<sub>lot</sub> = 6,7{NB}mg. Ces écarts mélangent la fabrication et la mesure. Si les deux sont indépendantes, leurs variances (carrés des écarts-types) s’additionnent : s<sub>lot</sub><sup>2</sup> = s<sub>fab</sub><sup>2</sup> + u<sup>2</sup>, où s<sub>fab</sub> est l’écart-type de fabrication. Rappel : u = 3,0{NB}mg.</>,
      tache: { type: 'num', q: 'Que vaut l’écart-type de fabrication s_fab, en mg ?', unite: 'mg', vrai: M.sFab(6.7, 3.0), tol: 0.03, affiche: v => nb(v, 1), cs: 2, carnet: 's_fab',
        calcul: () => ['s_fab² = s_lot² − u² = 6,7² − 3,0² = 44,89 − 9,00 = 35,89 mg².', 's_fab = √35,89 = 6,0 mg (les deux membres en mg).', 'Hypothèse : fabrication et mesure sont indépendantes ; sinon les variances ne s’additionnent pas.'],
        pieges: [[3.7, 'Vous avez soustrait les écarts-types : ce sont les carrés (les variances) qui s’additionnent.'], [35.89, 'C’est s_fab² (en mg²) : prenez la racine carrée.'], [Math.sqrt(6.7 ** 2 + 9), 'Vous avez additionné les carrés : ici on retire u² de s_lot².']],
        expl: 's_fab = √(6,7² − 3,0²) = 6,0 mg.', indice: 's_fab = √(s_lot² − u²) : élevez au carré, soustrayez, puis prenez la racine.' } },
    { id: 'besoin', titre: 'Le besoin de mesure',
      retenirTitre: 'Deux variabilités', retenir: <><SvgRetenirDeux/><ul style={ULS}><li>Même produit mesuré plusieurs fois : variabilité de la mesure, u.</li><li>Produits différents : fabrication et mesure ; s<sub>lot</sub><sup>2</sup> = s<sub>fab</sub><sup>2</sup> + u<sup>2</sup>.</li></ul></>,
      texte: <>Le cahier des charges du client précise la <strong>capabilité</strong> attendue de la mesure. La relation suivante est <strong>fournie par le laboratoire</strong> (c’est une convention, il en existe d’autres) : {F_CM} C<sub>m</sub> est l’<strong>indice de capabilité</strong> de la mesure (sans unité), IT l’intervalle de tolérance (en mg) et U l’<strong>incertitude élargie</strong> de la mesure (en mg). La mesure est jugée <strong>capable</strong> si C<sub>m</sub> ≥ 1. Rappel : IT = 50{NB}mg.</>,
      tache: { type: 'num', q: 'Quelle incertitude élargie maximale U_max le cahier des charges accepte-t-il, en mg ?', unite: 'mg', vrai: M.Umax(50), tol: 0.01, affiche: v => nb(v, 1), cs: 3, carnet: 'U_max',
        calcul: () => ['C_m ≥ 1 revient à IT ≥ 4 × U, donc U ≤ frac(IT|4).', 'U_max = frac(50|4) = 12,5 mg : c’est l’incertitude cible.'],
        pieges: [[200, 'Il faut diviser IT par 4, pas le multiplier.', 0.01], [25, 'Vous avez divisé par 2 : la relation fait intervenir 4 × U.', 0.01], [6.25, 'Vous avez divisé par 8 : c’est la limite pour u, pas pour U.', 0.01]],
        expl: 'U_max = frac(50|4) = 12,5 mg.', indice: 'Pour C_m = 1 exactement : IT = 4 × U. Isolez U.' } },
    { id: 'cap', titre: 'Notre mesure est-elle capable ?',
      texte: <>Relations <strong>fournies par le laboratoire</strong> (des conventions) : {F_U} U est l’incertitude élargie et u l’incertitude-type de la mesure (le facteur 2 est le facteur d’élargissement k = 2) ; {F_CM} C<sub>m</sub> est l’indice de capabilité (sans unité) et IT l’intervalle de tolérance. Notre méthode a une incertitude-type u = 3,0{NB}mg, donc une incertitude élargie U = 2 × 3,0 = 6,0{NB}mg. Rappel : IT = 50{NB}mg ; incertitude cible U<sub>max</sub> = 12,5{NB}mg.</>,
      tache: { type: 'num', q: 'Que vaut l’indice de capabilité C_m de notre mesure ?', unite: '', vrai: M.Cm(50, 6), tol: 0.04, affiche: v => nb(v, 2), cs: 2, carnet: 'C_m',
        calcul: () => ['C_m = frac(IT|4 × U) = frac(50|4 × 6,0) = 2,1 (sans unité : mg divisé par mg).', 'C_m ≥ 1 : la mesure est capable ; son incertitude (6,0 mg) est sous l’incertitude cible (12,5 mg).'],
        pieges: [[50 / (4 * 3), 'Vous avez utilisé u = 3,0 mg : la relation utilise U = 2 × u = 6,0 mg.'], [50 / 6, 'Vous avez oublié le facteur 4.']],
        expl: 'C_m = frac(50|4 × 6,0) = 2,1 : capable.', indice: 'Calculez d’abord 4 × U, puis divisez IT par ce nombre.' } },
    { id: 'dec1', titre: 'Décider : premier lot',
      retenirTitre: 'Capabilité de la mesure', retenir: <><SvgRetenirCapabilite/><ul style={ULS}><li>Le cahier des charges fixe une incertitude cible.</li><li>Mesure capable : incertitude petite devant la tolérance.</li></ul></>,
      texte: <>Un comprimé d’un lot est dosé : <strong>x = 512{NB}mg</strong>, avec U = 6,0{NB}mg. La teneur vraie se trouve très probablement entre x − U et x + U. Règle de décision du laboratoire : <strong>conforme</strong> si tout cet intervalle est dans la tolérance, <strong>non conforme</strong> s’il est entièrement dehors, <strong>zone de doute</strong> sinon.</>,
      tache: { type: 'qcm', q: 'Quelle est la décision ?', ordreFixe: true, bonne: 0,
        options: ['Conforme : 506 à 518 mg est dans la tolérance', 'Non conforme : 512 mg n’est pas égal à 500 mg', 'Zone de doute : le résultat n’est pas exactement 500 mg', 'Zone de doute : U est trop grand'],
        expl: 'x − U = 506 mg et x + U = 518 mg : tout l’intervalle est entre 475 et 525 mg. Le comprimé est déclaré conforme. Être différent de la cible ne compte pas : seule la tolérance compte.',
        indice: 'Calculez x − U et x + U, puis comparez ces deux valeurs à LTI et LTS.' } },
    { id: 'dec2', titre: 'Décider : près d’une limite',
      texte: <>Un autre comprimé : <strong>x = 522{NB}mg</strong>, toujours avec U = 6,0{NB}mg. Rappel : LTS = 525{NB}mg.</>,
      tache: { type: 'qcm', q: 'Quelle est la décision ?', ordreFixe: true, bonne: 2,
        options: ['Conforme : 522 mg est sous la limite de 525 mg', 'Non conforme : 528 mg dépasse la limite supérieure', 'Zone de doute : l’intervalle 516-528 mg dépasse LTS', 'Conforme, car la mesure est capable (C_m = 2,1)'],
        expl: 'L’intervalle va de 516 à 528 mg : il est à cheval sur LTS. La teneur vraie peut être au-dessus ou en dessous de 525 mg : on ne peut ni accepter ni refuser. On refait des mesures, ou on applique la règle prévue avec le client.',
        indice: 'Où se trouve x + U par rapport à LTS ? Et x − U ?' } },
    { id: 'dec3', titre: 'Une méthode moins capable',
      texte: <>Un laboratoire voisin utilise une méthode plus rapide, mais moins précise : U = 20{NB}mg. Il trouve <strong>x = 506{NB}mg</strong>, presque sur la cible. Rappel : LTI = 475{NB}mg, LTS = 525{NB}mg, IT = 50{NB}mg ; relation fournie par le laboratoire : C<sub>m</sub> = <Frac haut="IT" bas="4 × U"/>, capable si C<sub>m</sub> ≥ 1.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', ordreFixe: true, bonne: 1,
        options: ['Conforme : 506 mg est très proche de la cible', 'Doute : 486 à 526 mg dépasse LTS ; C_m = 0,63', 'Non conforme : U = 20 mg est plus grand que 5 %', 'Conforme, car 506 mg est au milieu de la tolérance'],
        expl: 'x − U = 486 mg, x + U = 526 mg : l’intervalle dépasse LTS. Même près de la cible, on ne peut pas conclure. C_m = frac(50|4 × 20) = 0,63 < 1 : cette méthode n’est pas capable pour cette tolérance ; elle laisse trop de résultats en zone de doute.',
        indice: 'Calculez x − U et x + U avec U = 20 mg ; puis C_m = frac(IT|4 × U).' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Décider avec l’incertitude', retenir: <><SvgRetenirDecision/><ul style={ULS}><li>On compare tout l’intervalle x − U à x + U aux limites.</li><li>À cheval sur une limite : zone de doute.</li></ul></>,
      texte: <>Vous savez relier la tolérance à la variabilité des produits, séparer la variabilité de fabrication de celle de la mesure, traduire un cahier des charges en incertitude cible, calculer un indice de capabilité et décider de la conformité d’un résultat. En exploration, faites varier la fabrication et la mesure, et regardez la part des comprimés en zone de doute.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [sf, setSf] = useState(6), [uEx, setUEx] = useState(3), [xEx, setXEx] = useState(515), [lotEx, setLotEx] = useState(null), [touche, setTouche] = useState(false);
  const UEx = 2 * uEx, decEx = M.decision(xEx, UEx, LTI, LTS), cmEx = M.Cm(LTS - LTI, UEx);
  const produire = () => { setTouche(true); setLotEx({ ...M.lot({ n: 200, cible: CIBLE, sf, u: uEx, lti: LTI, lts: LTS }, M.hasard()), sf, u: uEx }); };
  const lotAJour = lotEx && lotEx.sf === sf && lotEx.u === uEx;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('decision'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => {
    const r = M.hasard();
    setDefi(t === 'decision' ? { genre: 'decision', d: M.tirageDecision(r), rep: '', verifie: false } : { genre: 'capabilite', d: M.tirageCapabilite(r), rep: '', cap: '', verifie: false });
  };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d;
    if (defi.genre === 'decision') {
      const ok = defi.rep === d.dec, a = d.x - d.U, b = d.x + d.U, f = v => nb(v, d.d);
      const msg = !defi.rep ? 'Choisissez une décision.' : ok ? `✓ Juste : l’intervalle va de ${f(a)} à ${f(b)} ${d.unite}.` : `L’intervalle de ${f(a)} à ${f(b)} ${d.unite} n’est pas placé ainsi par rapport à la tolérance ${f(d.lti)} – ${f(d.lts)} ${d.unite} : recalculez x − U et x + U.`;
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterD(ok);
    } else {
      const x = lireNombre(defi.rep), okN = accepte(x, defi.rep, d.cm, 0.05), okC = defi.cap === (d.capable ? 'oui' : 'non');
      const pieges = [[d.it / (4 * d.u), 'Vous avez utilisé u : la relation utilise U = 2 × u.'], [d.it / d.U, 'Vous avez oublié le facteur 4 du dénominateur.'], [d.t / (4 * d.U), 'Vous avez pris la demi-tolérance : IT = LTS − LTI = 2 × la tolérance.'], [4 * d.U / d.it, 'Le rapport est inversé : IT au numérateur.']];
      const msg = !okN ? diagnostiquer(defi.rep, d.cm, { pieges, tol: 0.05 }) : !defi.cap ? 'C_m juste. Dites maintenant si la mesure est capable.' : okC ? `✓ Juste : C_m = ${nb(d.cm, 2)}, ${d.capable ? 'capable' : 'non capable'}.` : 'C_m juste, mais pas la conclusion : comparez C_m à 1.';
      const ok = okN && okC; setDefi(o => ({ ...o, verifie: true, ok, msg })); noterC(ok);
    }
  };
  const fmtD = (v, d) => nb(v, d);
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['decision', 'Décider'], ['capabilite', 'Capabilité']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'decision' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : conforme, non conforme ou doute ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Spécification de la {defi.d.quoi} : {fmtD(defi.d.c, defi.d.d)} ± {fmtD(defi.d.t, defi.d.d)}{NB}{defi.d.unite}. Résultat du laboratoire : <strong>x = {fmtD(defi.d.x, defi.d.d)}{NB}{defi.d.unite}</strong>, incertitude élargie <strong>U = {fmtD(defi.d.U, defi.d.d)}{NB}{defi.d.unite}</strong> (k = 2). Règle : conforme si tout l’intervalle x − U à x + U est dans la tolérance, non conforme s’il est entièrement dehors, zone de doute sinon.</div>
      <div role="radiogroup" aria-label="Décision" style={{ display: 'grid', gap: 6 }}>
        {OPT_DEC.map(([v, t]) => <label key={v} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', minHeight: 44, padding: '6px 8px', borderRadius: 10, border: `1.5px solid ${defi.rep === v ? BLEU : KIT.bord}`, background: defi.rep === v ? '#e0f2fe' : '#fff', cursor: 'pointer' }}>
          <input type="radio" name="dec" checked={defi.rep === v} onChange={() => majDefi({ rep: v })}/>{t}</label>)}
      </div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Calculez les limites de tolérance (cible − tolérance et cible + tolérance), puis x − U et x + U. Placez ces deux valeurs par rapport aux limites.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : la mesure est-elle capable ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Spécification de la {defi.d.quoi} : {nb(defi.d.c, defi.d.c < 20 ? 2 : 0)} ± {nb(defi.d.t, defi.d.t < 1 ? 2 : defi.d.t < 5 ? 1 : 0)}{defi.d.unite ? NB + defi.d.unite : ''}. La méthode du laboratoire a une incertitude-type <strong>u = {nb(defi.d.u, 3).replace(/,?0+$/, '')}{defi.d.unite ? NB + defi.d.unite : ''}</strong>. Convention du laboratoire (relation fournie) : C<sub>m</sub> = <Frac haut="IT" bas="4 × U"/>, où C<sub>m</sub> est l’indice de capabilité, IT = 2 × tolérance l’intervalle de tolérance et U = 2 × u l’incertitude élargie ; capable si C<sub>m</sub> ≥ 1.</div>
      <label style={{ ...lbl, fontWeight: 700 }}>C<sub>m</sub> = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Indice de capabilité" style={{ ...champ, width: 100 }}/></label>
      <select value={defi.cap} onChange={ev => majDefi({ cap: ev.target.value })} aria-label="La mesure est-elle capable ?" style={{ ...champ, display: 'block', width: '100%', marginTop: 8 }}><option value="">La mesure est-elle capable ?</option><option value="oui">Oui, capable</option><option value="non">Non, pas capable</option></select>
      <IndiceDefi cache={defi.verifie && defi.ok}>IT = LTS − LTI = 2 × la tolérance ; U = 2 × u ; puis C<sub>m</sub> = <Frac haut="IT" bas="4 × U"/>. Gardez 2 chiffres significatifs.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'decision'
        ? <>Tolérance : {fmtD(defi.d.lti, defi.d.d)} à {fmtD(defi.d.lts, defi.d.d)}{NB}{defi.d.unite}. Intervalle du résultat : {fmtD(defi.d.x - defi.d.U, defi.d.d)} à {fmtD(defi.d.x + defi.d.U, defi.d.d)}{NB}{defi.d.unite}. Décision : <strong>{M.NOMS_DECISION[defi.d.dec]}</strong>.</>
        : <>IT = 2 × {nb(defi.d.t, 2)} = {nb(defi.d.it, 2)} ; U = 2 × {nb(defi.d.u, 3).replace(/,?0+$/, '')} = {nb(defi.d.U, 3)} ; C<sub>m</sub> = <Frac haut={nb(defi.d.it, 2)} bas={`4 × ${nb(defi.d.U, 3)}`}/> = <strong>{nb(defi.d.cm, 2)}</strong> : {defi.d.capable ? 'capable' : 'pas capable'}.</>}
    </VoirCorrection>
  </div>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Lois normales</strong> : la teneur des comprimés se répartit selon une loi normale autour de la cible ; l’erreur de mesure aussi, autour de zéro (pas d’erreur systématique : méthode juste).</li>
      <li><strong>Indépendance</strong> : la fabrication et la mesure sont indépendantes ; c’est ce qui permet d’additionner les variances, s<sub>lot</sub><sup>2</sup> = s<sub>fab</sub><sup>2</sup> + u<sup>2</sup>. Avec 10 et 20 valeurs, les écarts-types sont eux-mêmes incertains (de l’ordre de 15 à 25 %).</li>
      <li><strong>Incertitude</strong> : u est pris égal à l’écart-type de répétabilité (simplification) ; un budget complet ajouterait d’autres sources (étalonnage, verrerie). U = 2 × u correspond à un niveau de confiance d’environ 95 %.</li>
      <li><strong>Capabilité</strong> : la relation C<sub>m</sub> = <Frac haut="IT" bas="4 × U"/> avec le seuil 1 est une convention fournie par le laboratoire. D’autres existent (par exemple un rapport entre incertitude et tolérance exprimé en pourcentage) : on utilise toujours celle du cahier des charges.</li>
      <li><strong>Règle de décision</strong> : celle de ce site (intervalle entièrement dedans, entièrement dehors, ou à cheval). Le laboratoire et le client peuvent convenir d’une autre règle (par exemple accepter tant que x est dans la tolérance) : elle doit être écrite avant l’analyse.</li>
      <li><strong>Valeurs fictives</strong> : spécification, dispersions et résultats sont inventés.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Faites glisser le résultat : entre quelles valeurs le comprimé est-il déclaré conforme avec u = 3 mg ? Et avec u = 10 mg ?</li>
        <li>Avec une fabrication très dispersée (15 mg), combien de comprimés sont réellement hors tolérance ? La mesure les repère-t-elle ?</li>
        <li>À partir de quelle incertitude-type la mesure n’est-elle plus capable ? Que devient alors la part de doute ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>IT = LTS − LTI ; la tolérance se compare à la variabilité des produits.</li>
        <li>Variabilité de la mesure (même produit) ≠ variabilité totale (produits différents) ; s_lot² = s_fab² + u².</li>
        <li>Capabilité (relation fournie) : C_m = frac(IT|4 × U) ≥ 1.</li>
        <li>Décision : tout l’intervalle x ± U dans la tolérance, conforme ; à cheval, doute ; dehors, non conforme.</li>
      </ul>)}
    </Section>);

  // ---------- scènes ----------
  const sceneGuide = () => {
    const base = { lti: LTI, lts: LTS, cible: CIBLE, dom: DOM, etroit };
    if (idE === 'tol') return <SvgTolerance {...base} montre={{ cloche: false }}/>;
    if (idE === 'fab') return <SvgTolerance {...base} sf={6} montre={{ it: true }}/>;
    if (idE === 'rep') return <SvgDeuxVariabilites rep={REP} lot={LOT} etroit={etroit} montreLot={false}/>;
    if (idE === 'lot') return <SvgDeuxVariabilites rep={REP} lot={LOT} etroit={etroit}/>;
    if (idE === 'besoin' || idE === 'cap') return <SvgTolerance {...base} sf={6} montre={{ it: true }}/>;
    if (idE === 'dec1') return <SvgTolerance {...base} sf={6} resultat={{ x: 512, U: 6 }} montre={{ decision: false }} titre="Premier comprimé dosé"/>;
    if (idE === 'dec2') return <SvgTolerance {...base} sf={6} resultat={{ x: 522, U: 6 }} montre={{ decision: false }} titre="Deuxième comprimé dosé"/>;
    if (idE === 'dec3') return <SvgTolerance {...base} sf={6} resultat={{ x: 506, U: 20 }} montre={{ decision: false }} titre="Méthode moins précise"/>;
    return <div style={{ display: 'grid', gap: 8 }}><SvgTolerance {...base} sf={6} resultat={{ x: 522, U: 6 }} titre="Près d’une limite : zone de doute"/><SvgRetenirDoute/></div>;
  };

  const ligne = (t, v, c) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{t}</span><strong style={{ color: c || KIT.txt }}>{v}</strong></div>;
  const exploration = (
    <div className="tcp-ex">
      <div className="tcp-a" style={{ display: 'grid', gap: 8 }}>
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Faites glisser le rond du résultat, ou produisez un lot de 200 comprimés.</div>}
        <SvgTolerance lti={LTI} lts={LTS} cible={CIBLE} dom={DOM} sf={sf} etroit={etroit} resultat={{ x: xEx, U: UEx }} histo={lotAJour ? lotEx.pts.map(p => p.x) : null} onX={v => { setTouche(true); setXEx(v); }} titre="Comprimés : fabrication et résultat d’un dosage"/>
        <div role="status" style={{ ...styleBoite, padding: '8px 12px', fontSize: 14.5, textAlign: 'center', color: KIT.txt, lineHeight: 1.5 }}>
          x = <strong>{nb(xEx, 1)}{NB}mg</strong>, U = {nb(UEx, 1)}{NB}mg : intervalle {nb(xEx - UEx, 1)} à {nb(xEx + UEx, 1)}{NB}mg → <strong style={{ color: M.COUL_DEC[decEx] }}>{M.NOMS_DECISION[decEx]}</strong>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={produire} style={styleBouton(true, BLEU)}><Pic n="refresh"/>Produire et doser 200 comprimés</button>
          <button onClick={() => setXEx(v => Math.max(DOM[0], v - 0.5))} style={styleBouton(false)}>x − 0,5</button>
          <button onClick={() => setXEx(v => Math.min(DOM[1], v + 0.5))} style={styleBouton(false)}>x + 0,5</button>
        </div>
        {lotEx && <div style={{ ...styleBoite, padding: '8px 12px' }}>
          {!lotAJour && <div style={{ fontSize: 13, color: '#b45309', marginBottom: 4 }}>Réglages modifiés depuis ce lot : produisez un nouveau lot.</div>}
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Bilan des 200 comprimés (barres violettes : résultats des dosages)</div>
          {ligne('déclarés conformes', lotEx.conformes, M.COUL_DEC.conforme)}{ligne('zone de doute', lotEx.doute, M.COUL_DEC.doute)}{ligne('déclarés non conformes', lotEx.nonConformes, M.COUL_DEC.non)}
          {ligne('vraiment hors tolérance (connu ici seulement)', lotEx.vraisNC)}{ligne('acceptés à tort', lotEx.accepteATort)}{ligne('refusés à tort', lotEx.rejeteATort)}
        </div>}
      </div>
      <div className="tcp-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Fabrication : écart-type s<sub>fab</sub>
            <select value={sf} onChange={ev => setSf(Number(ev.target.value))} style={{ ...champ, display: 'block', width: '100%' }}>{[3, 6, 10, 15].map(v => <option key={v} value={v}>{v} mg</option>)}</select></label>
          <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Mesure : incertitude-type u
            <select value={uEx} onChange={ev => setUEx(Number(ev.target.value))} style={{ ...champ, display: 'block', width: '100%' }}>{[1.5, 3, 6, 10].map(v => <option key={v} value={v}>{nb(v, 1)} mg (U = {nb(2 * v, 0)} mg)</option>)}</select></label>
          <div style={{ marginTop: 8, fontSize: 14.5, color: KIT.txt, lineHeight: 1.6 }}>
            Tolérance : 475 à 525{NB}mg (IT = 50{NB}mg)<br/>
            C<sub>m</sub> = <Frac haut="50" bas={`4 × ${nb(UEx, 0)}`}/> = <strong style={{ color: cmEx >= 1 ? '#15803d' : '#dc2626' }}>{nb(cmEx, 2)}</strong> : {cmEx >= 1 ? 'mesure capable' : 'mesure pas capable'}
          </div>
        </div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .tcp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .tcp-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .tcp-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .tcp-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } .tcp-ex > .tcp-a { grid-column: 1; grid-row: 1; } .tcp-ex > .tcp-c { grid-column: 2; grid-row: 1; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Tolérance, capabilité et décision de conformité</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un produit varie, une mesure aussi : la tolérance, l’incertitude et la capabilité disent quand on peut déclarer un produit conforme.</div>
      {!enExplore && <div className={`tcp-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'decision' ? suiviD : suiviC}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && (defi.genre === 'decision' ? <SvgRetenirDecision/> : <SvgRetenirCapabilite/>)}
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
