import { useState, useMemo, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, VoirCorrection, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";
import * as M from "./lineariteModele";
import { SvgFioles, SvgGamme, SvgResidus, SvgDeuxVariances, SvgFisher, SvgTaux, TableFisherLin, SvgDeuxGammes, BLEU, ORANGE, VERT, ROUGE } from "./LineariteScenes";
import { SvgRetenirR2, SvgRetenirDeuxSources, SvgRetenirFisher, SvgRetenirDomaine, SvgRetenirNonRejet, SvgRetenirHypotheses } from "./LineariteSchemas";

// ====================================================
// SIM 442 — « Linéarité d'une méthode : écart à la droite et test de Fisher » (BTS Métiers de la chimie, Analyse, Mesures et fiabilité).
//  Référentiel BTS MC (texte exact), S5 « Comment valider une méthode d'analyse pour répondre aux besoins du client ? » :
//    Linéarité — « Estimer visuellement ou par un test donné, le domaine de linéarité d’une méthode. »
//    Glossaire : « Linéarité : Il s’agit de la linéarité du modèle mathématique de la fonction d’étalonnage. Des tests permettent de valider le modèle linéaire. »
//    Répétabilité — « Réaliser des essais dans des conditions de répétabilité et de reproductibilité intra-laboratoire. »
//  Mathématiques (statistique inférentielle) : « on présente sur des exemples l’analyse de la variance et le test de Fisher. L’objectif est une bonne compréhension
//    du principe de décomposition de la variance totale […] et du test de Fisher, fondé sur leur rapport. » ; coefficient de corrélation linéaire « pour comparer la qualité de deux ajustements ».
//  Complète la simulation « Dosage par étalonnage » (11), qui donne déjà le tableau d'analyse de variance et l'effet « même fiole / fioles indépendantes » :
//  ici, on approfondit ce qu'est un écart à la linéarité, pourquoi il faut des répétitions, ce que dit et ne dit pas R², le domaine de linéarité, la puissance du test.
//  Situation fictive : dosage du fer (complexe fer(II)-phénanthroline, 510 nm), 8 niveaux de 1 à 8 mg/L, 3 fioles indépendantes par niveau.
//  Notations (ordre d'apparition) : C (mg/L), A (absorbance, sans unité), R², écart à la droite (résidu), p (niveaux), n (fioles par niveau), N = p × n,
//  s_lin² (variance de l'écart à la droite), s_rep² (variance de répétabilité), F_exp = s_lin² / s_rep², ddl₁ = p − 2, ddl₂ = N − p, F_table, α (risque).
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 442, CLE_P1 = 'lin-guide-p1', CLE_P2 = 'lin-guide-p2';
declarerDefis(SIM_ID, [['domaine', 'Trouver le domaine de linéarité'], ['repet', 'Combien de répétitions ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };

// Jeux du parcours (valeurs vérifiées par lineariteModele.test.mjs)
const G = M.JEU_COURBE, GF = M.JEU_FORT, G1 = M.JEU_UNE;
const AC = M.analyse(G.x, G.y), AF = M.analyse(GF.x, GF.y), A1 = M.analyse(G1.x, G1.y);
const S2LIN = Number(M.nbs(AC.s2lin, 2).replace(',', '.')), S2REP = Number(M.nbs(AC.s2rep, 2).replace(',', '.'));   // 4,0 × 10⁻⁴ et 2,5 × 10⁻⁵
const F_ARR = S2LIN / S2REP;                                                     // 16
const FT_P1 = M.fTable(6, 16);                                                   // 2,74
const DOM_P1 = M.domaineLineaire(G.x, G.y);                                      // 6 mg/L
const R2C = M.nbs(AC.R2, 4), R2F = M.nbs(AF.R2, 4);
const TAUX_FAIBLE = M.tauxRejet({ n: 3, sigma: M.SIG_FAIBLE, s: M.S_PARASITE }, 1000, M.rng(11)).taux;
const TAUX_FORT = M.tauxRejet({ n: 3, sigma: M.SIG_FORT, s: M.S_PARASITE }, 1000, M.rng(11)).taux;
const TAUX_LIN = M.tauxRejet({ n: 3, sigma: M.SIG_FAIBLE, s: 0 }, 1000, M.rng(12)).taux;
const pc = v => `${Math.round(v * 100)}${NB}%`;

const METHODES = [[0, 'Sans lumière parasite : réponse linéaire'], [0.002, 'Un peu de lumière parasite (0,2 %)'], [0.005, 'Lumière parasite 0,5 %'], [0.01, 'Lumière parasite 1 %']];
const DISPERSIONS = [[0.003, 'Très faible (σ = 0,003)'], [0.006, 'Faible (σ = 0,006)'], [0.015, 'Moyenne (σ = 0,015)'], [0.03, 'Forte (σ = 0,030)']];
const REPETITIONS = [1, 2, 3, 4, 6];
const RISQUES = [[0.05, '5 %'], [0.01, '1 %']];

function Verdict({ A, cache = false }) {
  if (!A) return null;
  if (!A.test) return <div role="status" style={{ ...styleBoite, padding: '8px 12px', fontSize: 14.5, color: '#b45309', lineHeight: 1.5 }}><Pic n="warn"/>{A.raison}</div>;
  const rej = A.test.rejet;
  return (
    <div role="status" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 12px', borderRadius: 12, border: `2px solid ${cache ? KIT.bord : rej ? ROUGE : VERT}`, background: cache ? '#fff' : rej ? '#fef2f2' : '#f0fdf4', fontSize: 14.5, lineHeight: 1.5, color: KIT.txt }}>
      {!cache && <span aria-hidden="true" style={{ flex: '0 0 auto', width: 20, height: 20, borderRadius: 20, background: rej ? ROUGE : VERT }}/>}
      <span>p = {A.p} niveaux, N = {A.N} fioles : F<sub>exp</sub> = <strong>{M.nbs(A.test.F, 3)}</strong>{cache ? '' : <> ; F<sub>table</sub> = {nb(A.test.Ft, 2)} (ddl {A.ddlLin} ; {A.ddlRep}, risque {Math.round(A.alpha * 100)}{NB}%) → <strong style={{ color: rej ? ROUGE : VERT }}>{rej ? 'linéarité rejetée' : 'pas de rejet de la linéarité'}</strong></>}</span>
    </div>);
}

function TableauAnova({ A }) {
  if (!A || !A.test) return null;
  const th = { padding: '4px 8px', borderBottom: '1.5px solid #cbd5e1', textAlign: 'center', fontSize: 13.5, background: '#f1f5f9' }, td = { padding: '4px 8px', borderBottom: '1px solid #e2e8f0', textAlign: 'center', fontSize: 13.5, fontVariantNumeric: 'tabular-nums' };
  const L = [['Écart à la droite', A.SCElin, A.ddlLin, A.s2lin], ['Répétabilité', A.SCErep, A.ddlRep, A.s2rep], ['Total des résidus', A.SCEres, A.N - 2, null]];
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 300 }}>
        <thead><tr>{['Source', 'SCE', 'ddl', 'Variance'].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
        <tbody>{L.map(([n, sce, d, v]) => <tr key={n}><td style={{ ...td, textAlign: 'left', fontWeight: 700 }}>{n}</td><td style={td}>{M.sci(sce, 3)}</td><td style={td}>{d}</td><td style={td}>{v == null ? '—' : M.sci(v, 3)}</td></tr>)}</tbody>
      </table>
      {indicesProfond(<ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
        <li>SCE de répétabilité : somme des carrés des écarts de chaque fiole à la moyenne de son niveau (ddl₂ = N − p).</li>
        <li>SCE de l’écart à la droite : pour chaque niveau, n × (moyenne − valeur de la droite)², additionnés (ddl₁ = p − 2).</li>
        <li>Les deux s’ajoutent : leur somme est la somme des carrés des résidus (N − 2 ddl).</li>
        <li>Variance = frac(SCE|ddl) ; F_exp = frac(s_lin²|s_rep²).</li>
      </ul>)}
    </div>);
}

// Lecture animée : les points de la gamme apparaissent un par un (lancée par le bouton, coupée si l'élève réduit les animations)
function useArrivee() {
  const [vus, setVus] = useState(null), minuterie = useRef(null);
  useEffect(() => () => clearInterval(minuterie.current), []);
  const lancer = total => {
    clearInterval(minuterie.current);
    if (reduitMouvement()) { setVus(null); return; }
    let k = 0; setVus(0);
    minuterie.current = setInterval(() => { k += 1; if (k >= total) { clearInterval(minuterie.current); setVus(null); } else setVus(k); }, Math.max(40, 2200 / total));
  };
  return [vus, lancer];
}

export function SimulationLinearite() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('lin-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [traceGuide, setTraceGuide] = useEtatPersistant('lin-guide-trace', false);
  const [domGuide, setDomGuide] = useState(8);
  const [millGuide, setMillGuide] = useState({ faible: false, fort: false });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, calcul: false, fisher: false, table: true, taux: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;

  // ---------- parcours 1 : l'écart à la linéarité et le test ----------
  const P1 = [
    { id: 'situation', titre: 'Une gamme pour doser le fer',
      texte: <>Pour doser le fer d’une eau, on forme un complexe orange-rouge dont on mesure l’<strong>absorbance A</strong> (sans unité) à 510{NB}nm. On prépare une gamme de <strong>8 niveaux</strong>, de 1 à 8{NB}mg/L, avec <strong>3 fioles préparées indépendamment</strong> pour chaque niveau : 24 fioles en tout (valeurs fictives).</>,
      tache: { type: 'qcm', q: 'Que signifie « la méthode est linéaire de 1 à 8 mg/L » ?', ordreFixe: true, bonne: 2,
        options: ['Toutes les fioles d’un même niveau donnent exactement la même absorbance, sans dispersion', 'Le coefficient R² de la droite d’étalonnage vaut exactement 1, à la 4e décimale près', 'A suit une droite A = a × C + b, aux erreurs de mesure près', 'L’absorbance double à chaque mg/L ajouté'],
        expl: 'La linéarité porte sur le modèle de la fonction d’étalonnage : sur le domaine étudié, l’absorbance suit une droite, aux erreurs aléatoires de mesure près. Les fioles d’un même niveau ne donnent jamais exactement la même valeur.',
        indice: 'Le mot « linéaire » parle de la forme de la relation entre A et C, pas de la dispersion des mesures.' } },
    { id: 'droite', titre: 'Tracer la droite d’étalonnage',
      texte: <>Les 24 points semblent bien alignés. Tracez la <strong>droite des moindres carrés</strong>, calculée sur les 24 fioles : le tableur affiche aussi le coefficient <strong>R²</strong>.</>,
      tache: { type: 'action', ok: traceGuide, consigne: traceGuide ? <><Pic n="ok"/>Droite tracée</> : 'Cliquez sur « Tracer la droite » sous le graphique.' } },
    { id: 'r2', titre: 'Que dit R² ?',
      texte: <>R² = {R2C}. Plus R² est proche de 1, plus les points sont proches d’une droite, globalement.</>,
      tache: { type: 'qcm', q: `Avec R² = ${R2C}, que peut-on conclure ?`, ordreFixe: true, bonne: 1,
        options: ['La méthode est linéaire sur tout le domaine, puisque R² dépasse la valeur 0,999', 'Les points sont proches d’une droite ; R² ne dit pas d’où viennent les écarts', 'La méthode n’est pas linéaire, puisque R² n’est pas exactement égal à 1,0000', 'Les 3 fioles de chaque niveau donnent toutes la même absorbance à 510 nm'],
        expl: 'R² résume l’alignement global. Il ne dit pas si les petits écarts restants sont dispersés au hasard ou s’ils dessinent une courbe. Il faut regarder les écarts à la droite eux-mêmes.',
        indice: 'R² mesure-t-il la forme des écarts à la droite, ou seulement leur taille par rapport à la variation totale ?' } },
    { id: 'residus', titre: 'La loupe : les écarts à la droite',
      retenirTitre: 'R² ne valide pas la linéarité', retenir: <><SvgRetenirR2/><ul style={ULS}><li>R² mesure l’alignement global des points.</li><li>Il ne distingue pas une courbure d’une dispersion au hasard : on regarde les écarts à la droite.</li></ul></>,
      texte: <>Pour chaque fiole, l’<strong>écart à la droite</strong> (on dit aussi résidu) est l’absorbance mesurée moins l’absorbance donnée par la droite. Le graphique du bas les montre agrandis : la droite devient l’axe horizontal.</>,
      tache: { type: 'qcm', q: 'Que montrent les écarts à la droite ?', ordreFixe: true, bonne: 3,
        options: ['Un nuage sans forme particulière : les écarts sont dus au seul hasard des fioles', 'Une dispersion des fioles qui augmente régulièrement avec la concentration', 'Des écarts tous positifs', 'Une arche : négatifs aux deux bouts, positifs au milieu'],
        expl: 'Les écarts sont négatifs à 1 et 8 mg/L et positifs au milieu : ils dessinent une arche. Une telle forme régulière ne vient pas du hasard : les points suivent une courbe, pas une droite.',
        indice: 'Regardez le signe des écarts au début, au milieu et à la fin de la gamme.' } },
    { id: 'deux', titre: 'Deux sources d’écart',
      texte: <>Pour chaque niveau, deux choses se voient sur la loupe : la <strong>moyenne des 3 fioles</strong> (losange orange) peut s’écarter de la droite (flèche orange), et les 3 fioles sont <strong>dispersées</strong> autour de leur moyenne (bande bleue).</>,
      tache: { type: 'qcm', q: 'Laquelle de ces deux grandeurs renseigne sur la forme de la relation (droite ou courbe) ?', ordreFixe: true, bonne: 0,
        options: ['L’écart de la moyenne de chaque niveau à la droite', 'La dispersion des 3 fioles d’un même niveau autour de leur moyenne', 'Les deux renseignent autant l’une que l’autre sur la forme de la relation', 'Aucune : seul R² compte'],
        expl: 'La dispersion des fioles d’un même niveau vient du hasard des préparations et des mesures : c’est la répétabilité. L’écart de la moyenne à la droite, lui, peut venir du hasard ou d’une erreur de modèle (une courbure). Le test compare les deux.',
        indice: 'Les 3 fioles d’un niveau ont la même concentration : qu’est-ce qui peut les différencier ?' } },
    { id: 'repet', titre: 'Pourquoi des répétitions ?',
      retenirTitre: 'Deux sources d’écart', retenir: <><SvgRetenirDeuxSources/><ul style={ULS}><li>Dispersion des fioles d’un même niveau : hasard (répétabilité).</li><li>Écart des moyennes à la droite : hasard ou erreur de modèle.</li></ul></>,
      texte: <>Imaginez la même gamme avec <strong>une seule fiole par niveau</strong> (8 fioles au lieu de 24). La loupe ne montre plus qu’un point par niveau.</>,
      tache: { type: 'qcm', q: 'Avec une seule fiole par niveau, que ne peut-on plus faire ?', ordreFixe: true, bonne: 1,
        options: ['Tracer la droite des moindres carrés et calculer son coefficient R²', 'Dire si l’écart à la droite dépasse la dispersion due au hasard', 'Calculer l’écart à la droite de chacun des huit niveaux de la gamme', 'Mesurer l’absorbance des fioles au spectrophotomètre à 510 nm'],
        expl: 'Sans répétition, rien ne mesure la dispersion due au hasard : on ne peut pas dire si un écart à la droite est « grand ». C’est pourquoi le test exige plusieurs fioles indépendantes par niveau (une même fiole mesurée deux fois ne suffit pas : son erreur de préparation est commune).',
        indice: 'Pour juger qu’un écart est grand, il faut le comparer à quelque chose. À quoi ?' } },
    { id: 'F', titre: 'Le rapport des deux variances',
      texte: <>Le tableur résume chaque source par une <strong>variance</strong> (sans unité, comme A) : <strong>s<sub>lin</sub>² = {M.sci(S2LIN)}</strong> pour l’écart des moyennes à la droite, <strong>s<sub>rep</sub>² = {M.sci(S2REP)}</strong> pour la dispersion des fioles d’un même niveau (répétabilité). Le test compare leur rapport : <Formule><msub><mi>F</mi><mtext>exp</mtext></msub><mo>=</mo><mfrac><msubsup><mi>s</mi><mtext>lin</mtext><mn>2</mn></msubsup><msubsup><mi>s</mi><mtext>rep</mtext><mn>2</mn></msubsup></mfrac></Formule></>,
      tache: { type: 'num', q: 'Que vaut F_exp ?', unite: '', vrai: F_ARR, tol: 0.03, affiche: v => M.nbs(v, 2), cs: 2, carnet: 'F_exp',
        calcul: [`F_exp = frac(${M.sci(S2LIN)}|${M.sci(S2REP)}) = ${M.nbs(F_ARR, 2)} (sans unité).`, 'Hypothèse : les fioles sont préparées indépendamment ; sinon s_rep² est trop petite et F_exp trop grand.'],
        pieges: [[S2REP / S2LIN, 'Le rapport est inversé : la variance de l’écart à la droite est au numérateur.'], [F_ARR * 10, 'Vérifiez les puissances de 10 : 10⁻⁴ divisé par 10⁻⁵ donne 10.'], [F_ARR / 10, 'Vérifiez les puissances de 10 : 10⁻⁴ divisé par 10⁻⁵ donne 10.']],
        expl: `F_exp = frac(${M.sci(S2LIN)}|${M.sci(S2REP)}) = ${M.nbs(F_ARR, 2)} : la variance associée à l’écart des moyennes à la droite vaut ${M.nbs(F_ARR, 2)} fois celle de la répétabilité (la dispersion des fioles).`, indice: 'Divisez la variance de l’écart à la droite par la variance de répétabilité. Tapez le calcul d’un coup avec les puissances de 10.' } },
    { id: 'table', titre: 'Lire F_table',
      texte: <>F<sub>exp</sub> se compare à F<sub>table</sub>, lu dans la table de Fisher au <strong>risque α = 5{NB}%</strong>, avec <strong>ddl₁ = p − 2</strong> (p : nombre de niveaux) et <strong>ddl₂ = N − p</strong> (N : nombre total de fioles). Ici p = 8 niveaux et N = 24 fioles.</>,
      tache: { type: 'num', q: 'Quelle valeur de F_table lit-on ?', unite: '', vrai: Number(nb(FT_P1, 2).replace(',', '.')), tol: 0.004, affiche: v => nb(v, 2), cs: 3, carnet: 'F_table',
        calcul: ['ddl₁ = p − 2 = 8 − 2 = 6 ; ddl₂ = N − p = 24 − 8 = 16.', `Colonne 6, ligne 16 : F_table = ${nb(FT_P1, 2)}.`],
        pieges: [[Number(nb(M.fTable(6, 24), 2).replace(',', '.')), 'Ligne 24 : ddl₂ = N − p = 24 − 8 = 16.', 0.004], [Number(nb(M.fTable(7, 16), 2).replace(',', '.')), 'Colonne 7 : ddl₁ = p − 2 = 6 (une droite a 2 paramètres, a et b).', 0.004], [Number(nb(M.fTable(6, 22), 2).replace(',', '.')), 'Ligne 22 : ddl₂ = N − p = 16.', 0.004], [Number(nb(M.fTable(6, 8), 2).replace(',', '.')), 'Ligne 8 : ddl₂ = N − p = 24 − 8 = 16.', 0.004]],
        expl: `ddl₁ = 6 et ddl₂ = 16 : F_table = ${nb(FT_P1, 2)}.`, indice: 'Calculez d’abord ddl₁ = p − 2 et ddl₂ = N − p, puis lisez la case à l’intersection.' } },
    { id: 'decision', titre: 'Décider',
      texte: <>Rappel : F<sub>exp</sub> = {M.nbs(F_ARR, 2)} ; F<sub>table</sub> = {nb(FT_P1, 2)} (ddl 6 ; 16, risque 5{NB}%). Règle : on <strong>rejette la linéarité</strong> si F<sub>exp</sub> dépasse F<sub>table</sub>. <em>Hypothèses du test :</em> fioles préparées indépendamment, dispersion identique à tous les niveaux, erreurs de mesure à peu près normales (non vérifiable avec 3 fioles par niveau : le test est assez robuste, mais c’est une hypothèse de travail). Retirer des niveaux en refaisant le test plusieurs fois cumule les risques d’erreur.</>,
      tache: { type: 'qcm', q: 'Que conclut-on sur le domaine 1 à 8 mg/L ?', ordreFixe: true, bonne: 2,
        options: ['Pas de rejet : R² est supérieur à 0,999, la droite est donc validée', 'Pas de rejet : F_exp est supérieur à F_table, la linéarité est acceptée', 'Linéarité rejetée : F_exp > F_table', 'On ne peut pas conclure'],
        expl: `F_exp = ${M.nbs(F_ARR, 2)} > F_table = ${nb(FT_P1, 2)} : F_exp tombe dans la zone de rejet. L’écart à la droite est trop grand pour venir du hasard (si la méthode était linéaire, on ne rejetterait à tort que dans 5 % des cas) : le modèle linéaire n’est pas valable de 1 à 8 mg/L.`,
        indice: 'Comparez F_exp et F_table : où tombe F_exp sur la loi de Fisher ?' } },
    { id: 'cause', titre: 'D’où vient la courbure ?',
      retenirTitre: 'Le test de linéarité', retenir: <><SvgRetenirFisher/><ul style={ULS}><li>F_exp = frac(s_lin²|s_rep²), sans unité.</li><li>F_table : ddl₁ = p − 2, ddl₂ = N − p, risque α ; rejet si F_exp &gt; F_table.</li></ul></>,
      texte: <>Le graphique compare les points à la <strong>loi de Beer-Lambert idéale</strong> (A proportionnelle à C, en pointillés verts). Les fortes absorbances s’en écartent vers le bas.</>,
      tache: { type: 'qcm', q: 'Quelle est la cause la plus probable ?', ordreFixe: true, bonne: 3,
        options: ['Le complexe change de couleur au-delà de 5 mg/L et absorbe à une autre longueur d’onde', 'Les fioles du haut de gamme ont été moins bien préparées que toutes les autres', 'La droite des moindres carrés a été mal calculée par le tableur du laboratoire', 'Une limite de la loi de Beer-Lambert aux fortes absorbances (lumière parasite)'],
        expl: 'Quand très peu de lumière traverse la solution (A > 1), la lumière parasite, qui atteint le détecteur sans traverser l’échantillon, n’est plus négligeable : l’absorbance mesurée est trop faible. C’est une limite connue de la loi de Beer-Lambert. Une erreur de préparation donnerait une dispersion, pas une arche régulière.',
        indice: 'L’écart à la loi idéale grandit régulièrement avec l’absorbance : cherchez une limite de l’appareil ou de la loi.' } },
    { id: 'domaine', titre: 'Trouver le domaine de linéarité',
      texte: <>On réduit le domaine étudié : on retire les niveaux du haut, et on refait le test sur ce qui reste (au moins 5 niveaux, convention de ce site). Faites glisser la <strong>poignée orange</strong> (ou choisissez la fin du domaine dans la liste) : trouvez le <strong>plus grand domaine</strong> où la linéarité n’est pas rejetée.</>,
      tache: { type: 'action', ok: domGuide === DOM_P1,
        consigne: domGuide === DOM_P1 ? <><Pic n="ok"/>Domaine trouvé : de 1 à {DOM_P1}{NB}mg/L</> : domGuide > DOM_P1 ? 'La linéarité est encore rejetée : retirez un niveau du haut.' : 'Le test ne rejette pas la linéarité, mais un domaine plus large passe aussi : ajoutez un niveau.' } },
    { id: 'bilan1', titre: 'Le bilan',
      retenirTitre: 'Domaine de linéarité', retenir: <><SvgRetenirDomaine/><ul style={ULS}><li>On retire les niveaux du haut tant que le test rejette la linéarité.</li><li>On dose ensuite seulement dans ce domaine (diluer l’échantillon si besoin).</li></ul></>,
      texte: <>Vous savez distinguer l’écart à la droite (modèle) de la dispersion des répétitions (hasard), calculer le rapport F<sub>exp</sub>, le comparer à F<sub>table</sub> et estimer le domaine de linéarité de la méthode : ici de 1 à {DOM_P1}{NB}mg/L. Le parcours 2 montre ce que le test ne dit pas.</> },
  ];

  // ---------- parcours 2 : ce que le test ne dit pas ----------
  const P2 = [
    { id: 'fort', titre: 'La même méthode, des gestes moins soignés',
      texte: <>La même méthode (même courbure aux fortes absorbances) est mise en œuvre par un autre opérateur, avec une verrerie moins précise : la <strong>dispersion des fioles est 5 fois plus grande</strong>. Le test donne F<sub>exp</sub> = {M.nbs(AF.test.F, 3)}, pour F<sub>table</sub> = {nb(AF.test.Ft, 2)} (ddl 6 ; 16).</>,
      tache: { type: 'qcm', q: 'Le test ne rejette pas la linéarité. La méthode est-elle linéaire de 1 à 8 mg/L ?', ordreFixe: true, bonne: 1,
        options: ['Oui : le test ne rejette pas la linéarité, elle est donc démontrée sur 1 à 8 mg/L', 'On ne peut pas l’affirmer : la dispersion cache l’écart à la droite', 'Oui : la dispersion plus forte des fioles a corrigé la courbure de la réponse', 'Non : le test aurait dû rejeter, il y a forcément une erreur de calcul'],
        expl: 'La courbure est toujours là, mais la dispersion est si grande que l’écart à la droite ne ressort plus du hasard. « Pas de rejet » veut dire « rien n’a été mis en évidence », pas « linéarité démontrée ».',
        indice: 'Le test compare l’écart à la droite à la dispersion. Que se passe-t-il quand la dispersion devient très grande ?' } },
    { id: 'r2b', titre: 'Et R² ?',
      retenirTitre: 'Pas de rejet ≠ linéaire', retenir: <><SvgRetenirNonRejet/><ul style={ULS}><li>Une dispersion forte peut cacher une vraie courbure.</li><li>Pas de rejet : rien n’est mis en évidence ; ce n’est pas une preuve.</li></ul></>,
      texte: <>Comparez les deux gammes de la même méthode : gamme 1 (dispersion faible, R² = {R2C}) et gamme 2 (dispersion forte, R² = {R2F}).</>,
      tache: { type: 'qcm', q: 'Que montre cette comparaison ?', ordreFixe: true, bonne: 0,
        options: ['Le R² le plus élevé va avec le rejet : R² ne juge pas la linéarité', 'La gamme 2 est plus linéaire que la gamme 1, puisque son test ne rejette pas', 'R² et le test de linéarité donnent toujours la même conclusion sur une gamme', 'La gamme 1 est meilleure seulement parce que son R² est plus proche de 1'],
        expl: 'R² sert à comparer la qualité de deux ajustements, mais il mélange la courbure et la dispersion. La gamme 1, au R² le plus élevé, est celle où la courbure est vue ; la gamme 2, au R² plus faible, la cache.',
        indice: 'Regardez à la fois R² et la décision du test pour chaque gamme.' } },
    { id: 'mille', titre: 'Refaire 1 000 fois la gamme',
      texte: <>Un seul essai peut tromper. Faites préparer 1 000 gammes de cette méthode, avec la dispersion faible puis avec la dispersion forte, et regardez la part des gammes où le test <strong>rejette la linéarité</strong> (il voit la courbure).</>,
      tache: { type: 'action', ok: millGuide.faible && millGuide.fort, consigne: millGuide.faible && millGuide.fort ? <><Pic n="ok"/>Les deux séries de 1 000 gammes sont faites</> : 'Cliquez sur les deux boutons sous le graphique.' } },
    { id: 'puiss', titre: 'Rendre le test capable de voir',
      texte: <>Rappel : la courbure est vue dans {pc(TAUX_FAIBLE)} des gammes avec la dispersion faible, mais dans {pc(TAUX_FORT)} seulement avec la dispersion forte. La capacité du test à voir un défaut réel s’appelle sa <strong>puissance</strong>.</>,
      tache: { type: 'qcm', q: 'Comment rendre le test capable de voir cette courbure ?', ordreFixe: true, bonne: 2,
        options: ['Choisir un risque de 1 % au lieu de 5 % pour rendre le test plus exigeant', 'Retirer les niveaux du haut de la gamme, là où la courbure est la plus forte', 'Réduire la dispersion des fioles (gestes, verrerie jaugée)', 'Calculer R² plus précisément'],
        expl: 'Le test compare l’écart à la droite à la dispersion : plus la dispersion est petite, plus un écart réel ressort. Un risque de 1 % rendrait le test encore moins sensible ; retirer les niveaux du haut change le domaine étudié, pas la capacité à voir la courbure.',
        indice: 'Le test met en rapport deux variances. Laquelle peut-on réduire au laboratoire ?' } },
    { id: 'alpha', titre: 'Et si la méthode est vraiment linéaire ?',
      retenirTitre: 'La puissance du test', retenir: <><SvgTaux etroit={false} lignes={[{ nom: 'dispersion faible', taux: TAUX_FAIBLE, couleur: ORANGE }, { nom: 'dispersion forte', taux: TAUX_FORT, couleur: ORANGE }]} titre="Courbure vue (sur 1 000 gammes)"/><ul style={ULS}><li>Puissance : capacité à rejeter un modèle faux.</li><li>Elle augmente quand la dispersion des répétitions diminue.</li></ul></>,
      texte: <>On a refait 1 000 gammes d’une méthode <strong>parfaitement linéaire</strong> (sans lumière parasite), avec la dispersion faible : le test rejette la linéarité dans {pc(TAUX_LIN)} des gammes.</>,
      tache: { type: 'qcm', q: 'Comment interpréter ces rejets ?', ordreFixe: true, bonne: 1,
        options: ['La méthode n’est pas vraiment linéaire, même sans lumière parasite', 'Des rejets à tort : leur part est proche du risque α = 5 %', 'Le tableur se trompe dans le calcul une fois sur vingt environ', 'Ces gammes ont été mal préparées par l’opérateur du laboratoire'],
        expl: 'Avec un risque α = 5 %, le test rejette à tort environ 5 % des gammes d’une méthode linéaire : c’est l’erreur de première espèce. Le risque se choisit avant le test.',
        indice: 'Que représente le risque α choisi pour le test ?' } },
    { id: 'hypo', titre: 'Les hypothèses du test',
      texte: <>Le test suppose que les fioles sont <strong>indépendantes</strong>, que la <strong>dispersion est la même à tous les niveaux</strong> et que les erreurs suivent une <strong>loi normale</strong>. Un technicien constate que les 3 fioles à 8{NB}mg/L sont bien plus dispersées que celles à 1{NB}mg/L.</>,
      tache: { type: 'qcm', q: 'Que doit-il en conclure ?', ordreFixe: true, bonne: 3,
        options: ['Rien : le test reste valable', 'Il faut écarter la fiole la plus éloignée à 8 mg/L et refaire tout le calcul', 'La méthode est linéaire, puisque la dispersion augmente avec la concentration', 'Une hypothèse n’est pas vérifiée : il le signale'],
        expl: 'Le test met en commun la dispersion de tous les niveaux : il suppose qu’elle est la même partout. Si elle grandit avec la concentration, la conclusion est moins fiable : on le signale (et on peut réduire le domaine). Écarter une fiole sans cause identifiée n’est pas une démarche correcte.',
        indice: 'Relisez les trois hypothèses : laquelle n’est plus vérifiée ?' } },
    { id: 'bilan2', titre: 'Le bilan',
      retenirTitre: 'Hypothèses du test', retenir: <><SvgRetenirHypotheses/><ul style={ULS}><li>Fioles préparées indépendamment ; même dispersion à tous les niveaux ; loi normale.</li><li>Risque α choisi avant le test (souvent 5 %).</li></ul></>,
      texte: <>Vous savez que R² ne valide pas la linéarité, qu’un test qui ne rejette pas ne la démontre pas, que la puissance du test dépend de la dispersion des répétitions, que le risque α fixe la part des rejets à tort, et quelles hypothèses rendent le test valable. En exploration, changez la lumière parasite, la dispersion, le nombre de fioles et le domaine.</> },
  ];
  const ETAPES = parc === 1 ? P1 : P2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [Z, setZ] = useState(() => M.tiragesZ(M.rng(M.GRAINE_COURBE)));
  const [s, setS] = useState(0.005), [sigma, setSigma] = useState(0.006), [nRep, setNRep] = useState(3), [alpha, setAlpha] = useState(0.05), [cMax, setCMax] = useState(8);
  const [touche, setTouche] = useState(false), [taux, setTaux] = useState(null);
  const gEx = useMemo(() => M.gamme({ n: nRep, sigma, s, Z }), [nRep, sigma, s, Z]);
  const gDom = M.restreindre(gEx.x, gEx.y, cMax), AEx = M.analyse(gDom.x, gDom.y, alpha);
  const [vusEx, lancerArrivee] = useArrivee();
  const nouvelle = () => { setTouche(true); setTaux(null); setZ(M.tiragesZ(M.rng(1 + Math.floor(Math.random() * 1e9)))); lancerArrivee(gEx.x.length); };
  const reglage = f => v => { setTouche(true); f(v); };
  const repeter = () => { setTouche(true); setTaux({ t: M.tauxRejet({ niveaux: M.NIVEAUX.filter(c => c <= cMax), n: nRep, sigma, s, alpha }, 1000, M.rng(1 + Math.floor(Math.random() * 1e9))).taux, cle: `${s}|${sigma}|${nRep}|${alpha}|${cMax}`, s }); };
  const tauxAJour = taux && taux.cle === `${s}|${sigma}|${nRep}|${alpha}|${cMax}`;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('domaine'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => {
    if (t === 'domaine') setDefi({ genre: 'domaine', d: M.tirageDomaine(Math.random), cMax: 8, rep: '', verifie: false });
    else { const d = M.tirageRepetitions(Math.random) || M.tirageRepetitions(M.rng(7)); setDefi({ genre: 'repet', d, nChoisi: 3, simules: {}, rep: '', verifie: false }); }
  };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, r = Number(defi.rep);
    if (defi.genre === 'domaine') {
      let msg, ok = false;
      if (!defi.rep) msg = 'Choisissez la fin du domaine dans la liste.';
      else if (r === d.L) { ok = true; msg = `✓ Juste : le test ne rejette pas la linéarité de 1 à ${d.L} mg/L${d.L < 8 ? `, et la rejette dès qu’on ajoute ${d.L + 1} mg/L` : ', sur toute la gamme'}.`; }
      else {
        const g = M.restreindre(d.x, d.y, r), A = M.analyse(g.x, g.y);
        msg = r > d.L ? `De 1 à ${r} mg/L : F_exp = ${M.nbs(A.test.F, 3)} dépasse F_table = ${nb(A.test.Ft, 2)} (ddl ${A.ddlLin} ; ${A.ddlRep}) : la linéarité y est rejetée.`
          : `De 1 à ${r} mg/L, le test ne rejette pas la linéarité ; mais il ne la rejette pas non plus sur un domaine plus large : cherchez le plus grand.`;
      }
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterD(ok);
    } else {
      let msg, ok = false;
      const i = M.CHOIX_N.indexOf(r);
      if (!defi.rep) msg = 'Choisissez un nombre de fioles par niveau dans la liste.';
      else if (r === d.nBon) { ok = true; msg = `✓ Juste : avec ${r} fioles par niveau, la courbure est vue dans ${pc(d.taux[i])} des gammes ; avec ${M.CHOIX_N[i - 1]}, seulement dans ${pc(d.taux[i - 1])}.`; }
      else if (r < d.nBon) msg = `Avec ${r} fioles par niveau, la courbure n’est vue que dans ${pc(d.taux[i])} des gammes : moins de 80 %.`;
      else msg = `${d.nBon} fioles par niveau suffisent déjà (${pc(d.taux[M.CHOIX_N.indexOf(d.nBon)])}) : on cherche le nombre minimal, car chaque fiole coûte du temps et des réactifs.`;
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterR(ok);
    }
  };

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Modèle testé</strong> : sur le domaine étudié, A = a × C + b (une droite, 2 paramètres a et b). C’est ce modèle que le test rejette ou non.</li>
      <li><strong>Indépendance</strong> : chaque fiole est préparée et mesurée séparément (nouveau prélèvement, nouvelle fiole, cuve rincée). Deux mesures d’une même fiole ne sont pas des répétitions indépendantes : elles rendent s_rep² trop petite et le test rejette à tort.</li>
      <li><strong>Même dispersion à tous les niveaux</strong> (homoscédasticité) : le test met en commun la dispersion des fioles de tous les niveaux. Si elle grandit avec la concentration, la conclusion est moins fiable : on le signale.</li>
      <li><strong>Loi normale</strong> des erreurs : elle justifie la loi de Fisher. Avec 3 fioles par niveau, on ne peut pas la vérifier : c’est une hypothèse.</li>
      <li><strong>Risque α</strong> choisi avant le test (5 % le plus souvent) : part des rejets à tort pour une méthode linéaire. Avec 1 %, on rejette moins souvent, à tort comme à raison.</li>
      <li><strong>Concentrations des étalons supposées exactes</strong> : seule l’absorbance porte l’erreur.</li>
      <li><strong>Situation fictive</strong> : fer réduit en Fe²⁺ puis complexé par la 1,10-phénanthroline (milieu tamponné), 510 nm, cuve de 1 cm ; pente ≈ 0,20 L/mg (ε ≈ 1,1 × 10⁴ L·mol⁻¹·cm⁻¹). La lumière parasite (0,2 à 1 % de la lumière qui atteint le détecteur sans traverser la solution) et les dispersions sont des valeurs illustratives. Au-delà de A ≈ 1, la dispersion réelle augmente souvent aussi.</li>
      <li><strong>Au moins 5 niveaux</strong> pour juger un domaine : convention de ce site.</li>
    </ul>);
  const panneauHypo = (<Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>);
  const aEssayer = (
    <Section titre="À essayer" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Sans lumière parasite, refaites 1 000 gammes : quelle part est rejetée ? Changez le risque de 5 % à 1 %.</li>
        <li>Lumière parasite 0,5 % : à partir de quelle dispersion le test ne voit-il plus la courbure dans la plupart des gammes ?</li>
        <li>Passez à 1 fiole par niveau : que devient le test ? Et R² ?</li>
        <li>Avec la lumière parasite 1 %, jusqu’où va le domaine de linéarité ? Et avec 0,2 % ?</li>
        <li>Comparez R² et la décision du test quand vous augmentez la dispersion.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>R² mesure l’alignement global ; il ne valide pas la linéarité.</li>
        <li>Écart des moyennes à la droite (modèle) contre dispersion des fioles d’un même niveau (hasard) : F_exp = frac(s_lin²|s_rep²).</li>
        <li>Rejet si F_exp &gt; F_table (ddl₁ = p − 2, ddl₂ = N − p, risque α) ; sans répétitions indépendantes, pas de test.</li>
        <li>Vocabulaire : F_table se dit aussi « F critique » (simulation « Dosage par étalonnage ») ; « pas de rejet » se dit aussi « linéarité acceptée » : le test ne la démontre pas, il ne la contredit pas.</li>
        <li>Domaine de linéarité : on retire les niveaux du haut tant que le test rejette.</li>
        <li>Pas de rejet ne démontre pas la linéarité : une forte dispersion cache une courbure.</li>
      </ul>)}
    </Section>);

  // ---------- scènes du parcours ----------
  const btn = (txt, f, c = BLEU, actif = true) => <button onClick={f} style={styleBouton(actif, c)}>{txt}</button>;
  const sceneGuide = () => {
    const E = { etroit };
    if (parc === 1) {
      if (idE === 'situation') return <div style={{ display: 'grid', gap: 8 }}><SvgFioles n={3} {...E}/><SvgGamme {...G} {...E}/></div>;
      if (idE === 'droite') return <div style={{ display: 'grid', gap: 8 }}><SvgGamme {...G} montre={{ droite: traceGuide }} {...E}/>
        <div style={{ textAlign: 'center' }}>{btn(traceGuide ? <><Pic n="ok"/>Droite tracée</> : 'Tracer la droite', () => setTraceGuide(true), traceGuide ? VERT : ORANGE_GUIDE)}</div></div>;
      if (idE === 'r2') return <SvgGamme {...G} montre={{ droite: true }} {...E}/>;
      if (idE === 'residus') return <div style={{ display: 'grid', gap: 8 }}><SvgGamme {...G} montre={{ droite: true }} {...E}/><SvgResidus A={AC} {...E}/></div>;
      if (idE === 'deux') return <div style={{ display: 'grid', gap: 8 }}><SvgResidus A={AC} montre={{ moyennes: true, ecarts: true, disp: true }} {...E}/></div>;
      if (idE === 'repet') return <div style={{ display: 'grid', gap: 8 }}><SvgFioles n={1} {...E} titre="Une seule fiole par niveau"/><SvgResidus A={A1} ymaxFixe={0.03} montre={{ moyennes: false, ecarts: true }} titre="Loupe avec une seule fiole par niveau" {...E}/></div>;
      if (idE === 'F') return <div style={{ display: 'grid', gap: 8 }}><SvgResidus A={AC} montre={{ moyennes: true, ecarts: true, disp: true }} {...E}/><SvgDeuxVariances s2lin={S2LIN} s2rep={S2REP} {...E}/></div>;
      if (idE === 'table') return <div style={{ display: 'grid', gap: 8 }}><TableFisherLin haut={etroit ? 230 : 300}/></div>;
      if (idE === 'decision') return <SvgFisher d1={6} d2={16} F={F_ARR} {...E}/>;
      if (idE === 'cause') return <SvgGamme {...G} montre={{ droite: false, ideale: true }} {...E} titre="Les points et la loi de Beer-Lambert idéale"/>;
      if (idE === 'domaine') {
        const g = M.restreindre(G.x, G.y, domGuide), A = M.analyse(g.x, g.y);
        return <div style={{ display: 'grid', gap: 8 }}>
          <SvgGamme {...G} montre={{ droite: true }} cMax={domGuide} onDomaine={setDomGuide} {...E} titre="Glissez la poignée orange : fin du domaine"/>
          <label style={{ ...lbl, fontWeight: 700 }}>Fin du domaine étudié : <select value={domGuide} onChange={ev => setDomGuide(Number(ev.target.value))} style={{ ...champ, marginLeft: 6 }}>{[5, 6, 7, 8].map(c => <option key={c} value={c}>{c} mg/L</option>)}</select></label>
          <Verdict A={A}/>
          <SvgResidus A={A} montre={{ moyennes: true, ecarts: true, disp: true }} {...E} ymaxFixe={0.03}/>
        </div>;
      }
      return <div style={{ display: 'grid', gap: 8 }}><SvgGamme {...G} montre={{ droite: true }} cMax={DOM_P1} {...E} titre={`Domaine de linéarité : de 1 à ${DOM_P1} mg/L`}/><Verdict A={M.analyse(M.restreindre(G.x, G.y, DOM_P1).x, M.restreindre(G.x, G.y, DOM_P1).y)}/></div>;
    }
    if (idE === 'fort') return <div style={{ display: 'grid', gap: 8 }}><SvgGamme {...GF} montre={{ droite: true }} {...E} titre="Même méthode, dispersion forte"/><SvgResidus A={AF} ymaxFixe={0.08} montre={{ moyennes: true, ecarts: true, disp: true }} {...E}/><Verdict A={AF}/></div>;
    if (idE === 'r2b') return <SvgDeuxGammes g1={G} g2={GF} {...E}/>;
    if (idE === 'mille' || idE === 'puiss') return <div style={{ display: 'grid', gap: 8 }}>
      <SvgTaux lignes={[{ nom: 'dispersion faible (σ = 0,006)', taux: millGuide.faible || idE === 'puiss' ? TAUX_FAIBLE : null }, { nom: 'dispersion forte (σ = 0,030)', taux: millGuide.fort || idE === 'puiss' ? TAUX_FORT : null }]} titre="Méthode courbée : part des gammes où la courbure est vue" {...E}/>
      {idE === 'mille' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
        {btn('1 000 gammes, dispersion faible', () => setMillGuide(m => ({ ...m, faible: true })), BLEU, !millGuide.faible)}
        {btn('1 000 gammes, dispersion forte', () => setMillGuide(m => ({ ...m, fort: true })), BLEU, !millGuide.fort)}
      </div>}
    </div>;
    if (idE === 'alpha') return <SvgTaux lignes={[{ nom: 'méthode linéaire, dispersion faible', taux: TAUX_LIN, couleur: '#64748b' }]} titre="Méthode linéaire : part des gammes rejetées à tort" {...E}/>;
    if (idE === 'hypo') return <div style={{ display: 'grid', gap: 8 }}>{(() => { const h = M.gamme({ n: 3, sigma: 0.012, s: 0, Z: M.Z_GUIDE, hetero: true }); const A = M.analyse(h.x, h.y); return <SvgResidus A={A} montre={{ disp: true }} titre="Dispersion qui grandit avec la concentration" {...E}/>; })()}</div>;
    return <div style={{ display: 'grid', gap: 8 }}>{panneauHypo}</div>;
  };

  // ---------- exploration ----------
  const select = (titre, val, set, opts, aide) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={val} onChange={ev => { set(Number(ev.target.value)); setTaux(null); setTouche(true); }} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    {aide && <span style={{ display: 'block', fontWeight: 400, fontSize: 13, color: KIT.txt2, marginTop: 2 }}>{aide}</span>}</label>;
  const exploration = (
    <div className="lin-ex">
      <div className="lin-a" style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Faites glisser la poignée orange pour changer le domaine, ou préparez une nouvelle gamme.</div>}
        <SvgFioles n={nRep} s={s} etroit={etroit} titre={`La gamme : ${nRep * 8} fiole${nRep > 1 ? 's' : ''} préparée${nRep > 1 ? 's' : ''} indépendamment`}/>
        <SvgGamme x={gEx.x} y={gEx.y} s={s} montre={{ droite: vusEx == null, courbe: false }} cMax={cMax} onDomaine={reglage(setCMax)} vus={vusEx} etroit={etroit} titre={`Gamme : ${nRep} fiole${nRep > 1 ? 's' : ''} par niveau`}/>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={nouvelle} style={styleBouton(true, BLEU)}><Pic n="refresh"/>Préparer une nouvelle gamme</button>
          <button onClick={repeter} style={styleBouton(false)}>Refaire 1 000 gammes</button>
        </div>
        {vusEx == null && <Verdict A={AEx}/>}
        {taux && <div style={{ ...styleBoite, padding: '8px 12px' }}>
          {!tauxAJour && <div style={{ fontSize: 13, color: '#b45309', marginBottom: 4 }}>Réglages modifiés depuis ce bilan : refaites les 1 000 gammes.</div>}
          {taux.t == null ? <div style={{ fontSize: 14, color: KIT.txt }}>Pas de test possible avec ces réglages (il faut au moins 2 fioles par niveau).</div> : <>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt }}>Sur 1 000 gammes : linéarité rejetée dans <span style={{ color: ORANGE }}>{pc(taux.t)}</span> des cas</div>
            <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginTop: 2 }}>{taux.s === 0 ? `La méthode est linéaire : ces rejets sont des rejets à tort, leur part est proche du risque choisi (${Math.round(alpha * 100)} %).` : 'La méthode est courbée : ce pourcentage est la puissance du test, sa capacité à voir la courbure.'}</div></>}
        </div>}
        {vusEx == null && AEx && <SvgResidus A={AEx} montre={{ moyennes: nRep > 1, ecarts: true, disp: nRep > 1, forme: true }} etroit={etroit}/>}
      </div>
      <div className="lin-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt }}>Réglages de la gamme</div>
          {select('Spectrophotomètre', s, setS, METHODES, 'La lumière parasite courbe la réponse aux fortes absorbances.')}
          {select('Dispersion des fioles (écart-type σ, en absorbance)', sigma, setSigma, DISPERSIONS, 'Elle dépend des gestes et de la verrerie.')}
          {select('Fioles indépendantes par niveau', nRep, setNRep, REPETITIONS.map(n => [n, `${n} fiole${n > 1 ? 's' : ''}`]))}
          {select('Fin du domaine étudié', cMax, setCMax, [5, 6, 7, 8].map(c => [c, `de 1 à ${c} mg/L`]))}
          {select('Risque α du test', alpha, setAlpha, RISQUES)}
        </div>
        {vusEx == null && AEx && AEx.test && <Section titre="Les deux variances et la loi de Fisher" ouvert={ouv.fisher} onBascule={() => setOuv(o => ({ ...o, fisher: !o.fisher }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <SvgDeuxVariances s2lin={AEx.s2lin} s2rep={AEx.s2rep} etroit/>
            <SvgFisher d1={AEx.ddlLin} d2={AEx.ddlRep} F={AEx.test.F} alpha={alpha} etroit/>
          </div>
        </Section>}
        {vusEx == null && AEx && AEx.test && <Section titre="Voir comment c’est calculé" ouvert={ouv.calcul} onBascule={() => setOuv(o => ({ ...o, calcul: !o.calcul }))}><TableauAnova A={AEx}/></Section>}
      </div>
    </div>);

  // ---------- volet des défis ----------
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['domaine', 'Domaine de linéarité'], ['repet', 'Nombre de répétitions']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'domaine' ? (() => {
      const g = M.restreindre(defi.d.x, defi.d.y, defi.cMax), A = M.analyse(g.x, g.y);
      return <>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : jusqu’où la méthode est-elle linéaire ?</div>
        <div style={{ ...lbl, marginBottom: 6 }}>Un autre spectrophotomètre, une autre gamme (8 niveaux, 3 fioles indépendantes par niveau). Faites glisser la poignée pour changer le domaine : F<sub>exp</sub> est calculé pour vous. À vous de lire F<sub>table</sub> (risque 5{NB}%, ddl₁ = p − 2, ddl₂ = N − p) et de trouver le <strong>plus grand domaine</strong> (au moins 5 niveaux) où la linéarité n’est pas rejetée.</div>
        <div style={{ ...styleBoite, padding: '6px 10px', fontSize: 14.5, marginBottom: 8 }}>Domaine de 1 à {defi.cMax}{NB}mg/L : p = {A.p} niveaux, N = {A.N} fioles, F<sub>exp</sub> = <strong>{M.nbs(A.test.F, 3)}</strong></div>
        <label style={{ ...lbl, fontWeight: 700 }}>Domaine de linéarité : de 1 à <select value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} style={{ ...champ, marginLeft: 4 }} aria-label="Fin du domaine de linéarité">
          <option value="">…</option>{[5, 6, 7, 8].map(c => <option key={c} value={c}>{c} mg/L</option>)}</select></label>
        <div style={{ marginTop: 8 }}><Section titre="Table de Fisher (risque 5 %)" ouvert={ouv.table} onBascule={() => setOuv(o => ({ ...o, table: !o.table }))}><TableFisherLin haut={220}/></Section></div>
        <IndiceDefi cache={defi.verifie && defi.ok}>Pour chaque domaine : p = nombre de niveaux gardés, N = 3 × p ; ddl₁ = p − 2 et ddl₂ = N − p ; lisez F<sub>table</sub>. Rejet si F<sub>exp</sub> &gt; F<sub>table</sub>. Partez de 8{NB}mg/L et retirez un niveau à la fois.</IndiceDefi>
      </>;
    })() : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : combien de fioles par niveau ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Un spectrophotomètre a une lumière parasite de <strong>{nb(defi.d.s * 100, 1)}{NB}%</strong> : la réponse est courbée. Avec vos gestes, la dispersion des fioles est <strong>σ = {nb(defi.d.sigma, 3)}</strong> (en absorbance). Gamme de 8 niveaux. Quel est le <strong>plus petit nombre de fioles indépendantes par niveau</strong> qui permet au test (risque 5{NB}%) de voir la courbure dans <strong>au moins 80{NB}%</strong> des gammes ? Simulez 1 000 gammes pour chaque nombre qui vous semble utile.</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'end' }}>
        <label style={{ ...lbl, fontWeight: 700 }}>Fioles par niveau <select value={defi.nChoisi} onChange={ev => setDefi(o => ({ ...o, nChoisi: Number(ev.target.value) }))} style={{ ...champ, display: 'block' }}>{M.CHOIX_N.map(n => <option key={n} value={n}>{n}</option>)}</select></label>
        <button onClick={() => setDefi(o => ({ ...o, simules: { ...o.simules, [o.nChoisi]: true } }))} style={styleBouton(true, BLEU)}>Simuler 1 000 gammes</button>
      </div>
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 10 }}>Ma réponse : <select value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} style={{ ...champ, marginLeft: 4 }} aria-label="Nombre minimal de fioles par niveau">
        <option value="">…</option>{M.CHOIX_N.map(n => <option key={n} value={n}>{n} fioles par niveau</option>)}</select></label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Plus il y a de fioles par niveau, mieux la dispersion est connue et plus la moyenne de chaque niveau est précise : la puissance augmente. Simulez en partant de 2 et arrêtez-vous au premier nombre qui dépasse 80{NB}%.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep} key={defi.msg}>
      {defi.genre === 'domaine'
        ? <>{M.domaines(defi.d.x, defi.d.y).map(({ cMax: c, A }) => <div key={c}>De 1 à {c} mg/L : p = {A.p}, N = {A.N}, ddl {A.ddlLin} ; {A.ddlRep} : F_exp = {M.nbs(A.test.F, 3)} {A.test.rejet ? '>' : '≤'} F_table = {nb(A.test.Ft, 2)} → {A.test.rejet ? 'rejet' : 'pas de rejet'}</div>)}<div><strong>Domaine de linéarité : de 1 à {defi.d.L} mg/L.</strong></div></>
        : <>{M.CHOIX_N.map((n, i) => <div key={n}>{n} fioles par niveau : courbure vue dans {pc(defi.d.taux[i])} des gammes</div>)}<div><strong>Nombre minimal : {defi.d.nBon} fioles par niveau.</strong></div></>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!defi) return null;
    if (defi.genre === 'domaine') {
      const g = M.restreindre(defi.d.x, defi.d.y, defi.cMax), A = M.analyse(g.x, g.y);
      return <div style={{ display: 'grid', gap: 8 }}>
        <SvgGamme x={defi.d.x} y={defi.d.y} s={defi.d.s} montre={{ droite: true }} cMax={defi.cMax} onDomaine={c => setDefi(o => ({ ...o, cMax: c }))} etroit={etroit} titre="Glissez la poignée orange : fin du domaine"/>
        <SvgResidus A={A} montre={{ moyennes: true, ecarts: true, disp: true }} etroit={etroit}/>
      </div>;
    }
    return <div style={{ display: 'grid', gap: 8 }}>
      <SvgFioles n={defi.nChoisi} s={defi.d.s} etroit={etroit} titre={`${defi.nChoisi} fioles indépendantes par niveau`}/>
      <SvgTaux lignes={M.CHOIX_N.map((n, i) => ({ nom: `${n} fioles par niveau`, taux: defi.simules[n] ? defi.d.taux[i] : null }))} titre="Courbure vue (linéarité rejetée), sur 1 000 gammes" etroit={etroit}/>
    </div>;
  };

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .lin-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .lin-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .lin-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .lin-ex { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); } .lin-ex > .lin-a { grid-column: 1; grid-row: 1; } .lin-ex > .lin-c { grid-column: 2; grid-row: 1; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Linéarité d’une méthode : écart à la droite et test de Fisher</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ ...styleBoite, display: 'flex', flexWrap: 'wrap', gap: '4px 14px', alignItems: 'baseline', padding: '8px 12px', marginBottom: 8 }}>
        <span style={{ fontSize: 17, fontWeight: 700, color: KIT.txt, whiteSpace: 'nowrap' }}>Fe<sup>2+</sup> + 3 phen → [Fe(phen)<sub>3</sub>]<sup>2+</sup></span>
        <span style={{ fontSize: 13.5, color: KIT.txt2 }}>phen : 1,10-phénanthroline ; complexe orange-rouge dosé par son absorbance A à 510{NB}nm, gamme de 1 à 8{NB}mg/L de fer.</span>
      </div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. L’écart à la linéarité'], [2, '2. Ce que le test ne dit pas']].map(([k, nm]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{nm}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`lin-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={parc === 1
          ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
          : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
            <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'domaine' ? suiviD : suiviR}/></div>}</div> : null}
        <div>
          {enGuide && <div style={{ maxWidth: 520, margin: '0 auto' }}>{sceneGuide()}</div>}
          {enDefi && <div style={{ maxWidth: 520, margin: '0 auto' }}>{sceneDefi()}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
    </div>
  );
}
