import { useState, useMemo } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./ajoutsDosesModele";
import { SceneBecher, SceneCourbeE, SceneDroite, SceneBarres, SceneEtalonnage } from "./AjoutsDosesScenes";
import NotationsFormules from "./AjoutsDosesFormules";
import { SvgNernst, SvgPrincipe, SvgMatrice, SvgInvisible } from "./AjoutsDosesSchemas";

// ====================================================
// SIM 399 — « Ajouts dosés avec une électrode spécifique » (BTS Métiers de la Chimie, Analyse).
//  Fil : une électrode au fluorure répond comme −58 mV par décade ; on ajoute de l’étalon directement dans l’échantillon (dentifrice + tampon),
//  on corrige de la dilution, on trace une droite dont la pente vaut 1/C₀ ; puis on compare à l’étalonnage externe : l’effet de matrice proportionnel est corrigé par
//  les ajouts, pas le fluor « invisible » (monofluorophosphate) qu’il faut libérer par hydrolyse acide (hotte, plastique).
//  Parcours guidé (14 étapes), exploration animée (bécher, courbe E, droite, comparaison), « Mes données » (bloc J:K du classeur), deux défis.
//  Notations (ordre d’apparition) : E (mV), S (mV par décade), K, TISAB, Vet, Cet, Vech, Vtampon, Vtot,i, ΔE, x (µg), y (mL), a = 1/C₀, C₀ (mg/L de la fiole), teneur (mg de F⁻ par kg = ppm).
//  Hypothèses : voir le panneau « Hypothèses de travail » ; valeurs et situations (matrice, MFP) illustratives.
// ====================================================
const NB = M.NB, nb = M.nbf, nbs = M.nbs, BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d';
const SIM_ID = 399, CLE_G = 'ajd-guide';
declarerDefis(SIM_ID, [['diagnostic', 'Diagnostiquer une situation'], ['teneur', 'Calculer une teneur']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 40, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const sel = { ...champ, display: 'block', width: '100%' };
const VETS_EX = [0, 0.1, 0.2, 0.35, 0.5, 0.65, 1.0, 1.3];
const nombre = s => { const x = lireNombre(s); return Number.isFinite(x) ? x : NaN; };

// ---------- jeu de données du guidé : dentifrice A, étiquette 1450 mg/kg, 0,70 g de pâte, aucune perturbation ----------
const TENEUR_G = 1450, MASSE_G = 0.70, S = M.S_DEF;
const C0_G = M.c0DeTeneur(TENEUR_G, MASSE_G), ES_G = M.serieAjouts({ C0: C0_G, vets: M.VETS_GUIDE });
const AN_G = M.analyseAjouts(M.VETS_GUIDE, ES_G, { S });
const A_AFF = Number(AN_G.a.toPrecision(3)), C0_AFF = 1 / A_AFF, TENEUR_AFF = M.teneurDeC0(C0_AFF, MASSE_G);
const BIDON = M.deuxMethodes({ teneur: TENEUR_G, m: MASSE_G, f: 0.3 }), BIDON_MFP = M.deuxMethodes({ teneur: 2500, m: 0.4, g: 0.4 });
const P3 = AN_G.pts[2];

const TH_T = { border: '1px solid #94a3b8', padding: '3px 8px', background: '#e2e8f0', textAlign: 'right', fontSize: 13.5 }, TD_T = { border: '1px solid #94a3b8', padding: '3px 8px', textAlign: 'right' };
// cols : colonnes calculées affichées (dE, x, y) ; les colonnes A et B (Vet, E) sont celles que l’on saisit dans le classeur
const TableauPoints = ({ vets, Es, pts, cols = [] }) => (
  <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 14, margin: '0 auto' }}>
    <thead><tr><th style={TH_T}>A : Vet (mL)</th><th style={TH_T}>B : E (mV)</th>{cols.includes('dE') && <th style={TH_T}>C : ΔE (mV)</th>}{cols.includes('x') && <th style={TH_T}>D : x (µg)</th>}{cols.includes('y') && <th style={TH_T}>E : y (mL)</th>}</tr></thead>
    <tbody>{vets.map((v, i) => <tr key={i}><td style={TD_T}>{nb(v, 2)}</td><td style={TD_T}>{nb(Es[i], 1)}</td>
      {cols.includes('dE') && <td style={TD_T}>{pts && pts[i] ? nb(pts[i].dE, 1) : ''}</td>}{cols.includes('x') && <td style={TD_T}>{pts && pts[i] ? nb(pts[i].x, 0) : ''}</td>}{cols.includes('y') && <td style={TD_T}>{pts && pts[i] ? nb(pts[i].y, 2) : ''}</td>}</tr>)}</tbody>
  </table></div>);

export function SimulationAjoutsDoses() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_G));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviT, noterT] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_G, VIDE);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('diagnostic');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, avance: false, notations: true });
  // exploration
  const [sit, setSit] = useState('ok'), [force, setForce] = useState(0.3), [teneur, setTeneur] = useState(1450), [masse, setMasse] = useState(0.7);
  const [hydro, setHydro] = useState(false), [bruit, setBruit] = useState(0.1), [graine, setGraine] = useState(5);
  const [Sutil, setSutil] = useState(M.S_DEF), [k, setK] = useState(1), [cleAjout, setCleAjout] = useState(0);
  const [vue, setVue] = useState('serie');
  // mes données
  const [texte, setTexte] = useState(''), [saisieT, setSaisieT] = useState('');
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ---------- exploration : série simulée ----------
  const f = sit === 'matrice' ? force : 0, g = sit === 'invisible' ? force : 0;
  const serie = useMemo(() => {
    const rnd = M.mulberry32(graine * 97 + 3), C0 = M.c0DeTeneur(teneur, masse);
    return { C0, Es: M.serieAjouts({ C0, f, g: hydro ? 0 : g, vets: VETS_EX, bruit, rnd }) };
  }, [graine, teneur, masse, f, g, hydro, bruit]);
  const vk = VETS_EX.slice(0, k), Ek = serie.Es.slice(0, k);
  const anEx = M.analyseAjouts(vk, Ek, { S: Sutil });
  const ppmAj = anEx ? M.teneurDeC0(anEx.C0, masse) : NaN, ppmEt = M.teneurDeC0(M.c0Etalonnage(serie.Es[0]), masse);
  const ratio = Math.min(1, M.cLibre({ C0: serie.C0, f, g: hydro ? 0 : g, Vet: VETS_EX[k - 1] }) / Math.max(1e-9, M.cLibre({ C0: serie.C0, f: 0, g: 0, Vet: 1.3 })));
  const ajouter = () => { if (k < VETS_EX.length) { setK(k + 1); setCleAjout(c => c + 1); } };
  const reinit = () => { setK(1); setCleAjout(0); };
  const nouvelle = () => { setGraine(s => s + 1); setK(1); setCleAjout(0); };

  // ---------- mes données ----------
  const lec = useMemo(() => M.lireBloc(texte), [texte]), diag = texte ? M.diagnosticBloc(lec) : null;
  const anMes = diag && diag.ok ? M.analyseAjouts(lec.vets, lec.Es, { S: diag.S, p: diag.p }) : null;
  const mMes = lec.param.m, vfMes = lec.param.Vfiole !== undefined ? lec.param.Vfiole : M.PARAM.Vfiole;
  const ppmMes = anMes && mMes > 0 ? M.teneurDeC0(anMes.C0, mMes, vfMes) : null;
  const EXEMPLE = 'Vet (mL)\tE (mV)\n0\t72\n0,1\t55\n0,35\t35\n0,65\t23\n1,3\t7\n\nParamètre\tValeur\nVech (mL)\t10\nVtampon (mL)\t10\nCet (mg/L)\t1000\nS (mV par décade)\t-57,7\nMasse de dentifrice (g)\t0,4184\nVolume de la fiole (mL)\t100';
  const saisieOk = ppmMes && saisieT !== '' ? Math.abs(nombre(saisieT) / ppmMes - 1) <= 0.03 : null;

  // ---------- défis ----------
  const nouveauDefi = t => setDefi(t === 'diagnostic' ? { ...M.tirageDefiDiagnostic(), genre: 'diagnostic', rep: '', verifie: false, corr: false } : { ...M.tirageDefiTeneur(), genre: 'teneur', txt: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const verifier = () => {
    if (defi.genre === 'diagnostic') { const bonne = M.diagnostic(defi), ok = defi.rep === bonne; setDefi(d => ({ ...d, verifie: true, ok, bonne })); noterD(ok); return; }
    const x = nombre(defi.txt), vrai = M.teneurDeC0(1 / defi.aAff, defi.m), ok = Number.isFinite(x) && Math.abs(x / vrai - 1) <= 0.06;
    setDefi(d => ({ ...d, verifie: true, ok, x, vraiAff: vrai })); noterT(ok);
  };
  const OPT = [['ok', 'Les deux méthodes confirment l’étiquette : aucun problème'], ['matrice', 'L’étalonnage externe est faux (effet de matrice) ; les ajouts dosés confirment l’étiquette'], ['invisible', 'Les deux méthodes sont trop basses : une partie du fluor est invisible pour l’électrode']];
  const TXT_CORR = { ok: 'Les deux résultats sont à moins de 7 % de l’étiquette : rien à signaler.', matrice: 'L’étalonnage externe s’écarte de l’étiquette de plus de 7 %, alors que les ajouts la retrouvent : la matrice change la réponse de l’électrode, et les ajouts la corrigent.', invisible: 'Les deux méthodes s’écartent de l’étiquette dans le même sens : aucune ne voit le fluor lié (monofluorophosphate). Il faut libérer F⁻ par hydrolyse acide avant de doser.' };

  // ---------- étapes du parcours guidé ----------
  const ETAPES = [
    { id: 'electrode', titre: 'Une électrode sensible au fluorure',
      texte: <>L’électrode spécifique contient un cristal qui n’échange que des <strong>ions fluorure F⁻</strong>. Plongée dans une solution, elle prend un <strong>potentiel E</strong> (en millivolts) lu sur le millivoltmètre, mesuré par rapport à l’électrode de référence. Ici, dans le bécher : 10{NB}mL de dentifrice dissous et 10{NB}mL de tampon.</>,
      tache: { type: 'qcm', q: 'Quand la concentration en F⁻ augmente, le potentiel E…', ordreFixe: true, bonne: 1, options: ['augmente, comme pour un cation', 'diminue : la pente est négative pour un anion', 'reste constant, c’est la référence qui change', 'devient nul'],
        expl: 'F⁻ est un anion : E suit la loi de Nernst avec une pente négative. Plus il y a de fluorure, plus E est bas.', indice: 'Le sens de la pente dépend de la charge de l’ion : positive pour un cation, négative pour un anion.' } },
    { id: 'pente', titre: 'Combien de millivolts par décade ?',
      texte: <>On étalonne l’électrode avec des solutions de [F⁻] connue et on trace <strong>E en fonction de log[F⁻]</strong> : c’est une droite, <strong>E = K + S × log[F⁻]</strong>. À 20{NB}°C, sa pente vaut <strong>S = −58,2{NB}mV par décade</strong> : E diminue de 58,2{NB}mV chaque fois que [F⁻] est multipliée par 10. Pour une concentration multipliée par 2, la variation est ΔE = S × log 2.</>,
      tache: { type: 'num', q: 'ΔE quand [F⁻] double', unite: 'mV', vrai: S * Math.log10(2), tol: 0.05, affiche: v => nb(v, 1), cs: 3,
        calcul: () => ['Hypothèse : réponse de Nernst, pente S constante et force ionique fixée par le tampon.', `ΔE = S × log 2 = −58,2 × 0,301 = ${nb(S * Math.log10(2), 1)} mV.`],
        pieges: [[-S * Math.log10(2), 'Le signe est négatif : E diminue quand F⁻ augmente.'], [S, 'C’est la variation pour une concentration multipliée par 10, pas par 2.']],
        expl: 'ΔE = −58,2 × log 2 ≈ −17,5 mV.', indice: 'ΔE = S × log(facteur). log 2 ≈ 0,301.' } },
    { id: 'tampon', titre: 'Le tampon TISAB',
      retenirTitre: 'La réponse de l’électrode', retenir: <><SvgNernst/><ul style={ULS}><li>E varie de <strong>≈ −58 mV par décade</strong> de [F⁻] (loi de Nernst, pente négative).</li><li>Une erreur de <strong>1 mV</strong> sur E donne environ <strong>4 %</strong> sur la concentration.</li></ul></>,
      texte: <>Avant toute mesure, on ajoute un <strong>tampon TISAB</strong> (pH ≈ 5,5) : il fixe la force ionique et le pH, et complexe les ions Al³⁺ et Fe³⁺ qui piégeraient F⁻.</>,
      tache: { type: 'qcm', q: 'Pourquoi le pH doit-il rester entre 5 et 8 ?', ordreFixe: true, bonne: 2, options: ['Pour que le dentifrice se dissolve mieux', 'Parce que l’électrode ne fonctionne qu’en milieu neutre strict', 'En milieu trop acide, F⁻ devient HF (invisible) ; en milieu trop basique, OH⁻ gêne l’électrode', 'Pour augmenter la pente S'],
        expl: 'Au-dessous de pH 5 environ, une partie de F⁻ est protonée en HF, que l’électrode ne voit pas. En milieu basique, OH⁻ interfère.', indice: 'Pensez au couple HF / F⁻ : que devient F⁻ quand [H⁺] augmente ?' } },
    { id: 'limite', titre: 'Un échantillon n’est pas une solution étalon',
      texte: <>Avec un <strong>étalonnage externe</strong>, on trace E en fonction de log [F⁻] pour des étalons dans de l’eau avec tampon, puis on lit la concentration de l’échantillon. Mais le dentifrice contient bien d’autres espèces que de l’eau et du tampon (abrasifs, agents complexants, tensioactifs…).</>,
      tache: { type: 'qcm', q: 'Quel risque court l’étalonnage externe ?', ordreFixe: true, bonne: 0, options: ['Que l’électrode réponde autrement dans l’échantillon que dans les étalons', 'Que le tampon soit inutile', 'Que la pente S devienne positive', 'Aucun : l’électrode est spécifique'],
        expl: 'Spécifique ne veut pas dire insensible à la matrice : si une espèce de l’échantillon piège une partie de F⁻, E ne correspond plus à la courbe d’étalonnage.', indice: 'La courbe d’étalonnage a été tracée sans dentifrice dans la solution.' } },
    { id: 'principe', titre: 'Le principe des ajouts dosés',
      texte: <>On ajoute de l’étalon <strong>directement dans l’échantillon</strong> : Vet est le volume cumulé d’étalon ajouté (Cet = 1{NB}000{NB}mg/L). L’échantillon seul (Vet = 0) donne <strong>E₀</strong> ; chaque ajout fait baisser E. Matrice et tampon sont les mêmes à tous les points.</>,
      tache: { type: 'qcm', q: 'Pourquoi chaque variation ΔE = E − E₀ renseigne-t-elle sur l’échantillon ?', ordreFixe: true, bonne: 1, options: ['Parce que E₀ est la valeur de référence imposée par le fabricant', 'Parce qu’elle compare le même milieu avant et après l’ajout d’une quantité connue de F⁻', 'Parce que ΔE est toujours égal à −58,2 mV', 'Parce que les ajouts annulent le tampon'],
        expl: 'Comme tout le reste est inchangé, la baisse de E ne dépend que de la quantité de F⁻ ajoutée par rapport à celle déjà présente.', indice: 'Seul le volume d’étalon change d’un point à l’autre.' } },
    { id: 'x', titre: 'Corriger de la dilution : la quantité ajoutée',
      texte: <>Dans le classeur, vous saisissez Vet (colonne A) et E (colonne B) ; le tableur calcule ΔE = E − E₀ (colonne C), puis deux grandeurs pour chaque point. La première, <strong>x = Cet × Vet × frac(Vtot,i|Vech)</strong> (colonne D), est la <strong>quantité de F⁻ ajoutée</strong> (en µg), exprimée pour la prise d’essai Vech et corrigée de la dilution dans le tampon : Vtot,i = 20{NB}mL (Vech + Vtampon), Vech = 10{NB}mL, Cet = 1{NB}000{NB}mg/L. Calculez x pour le troisième point (Vet = 0,35{NB}mL).</>,
      tache: { type: 'num', q: 'x au point Vet = 0,35 mL', unite: 'µg', vrai: P3.x, tol: 0.03, affiche: v => nb(v, 0), cs: 3,
        calcul: () => ['Cet en mg/L et Vet en mL : le produit est en µg (1 mg/L × 1 mL = 1 µg).', `x = 1 000 × 0,35 × frac(20|10) = ${nb(P3.x, 0)} µg.`],
        pieges: [[1000 * 0.35, 'Il manque le rapport Vtot,i / Vech = 2 : la solution a été diluée dans le tampon.']],
        expl: 'x = 1 000 × 0,35 × 2 = 700 µg.', indice: 'x = Cet × Vet × Vtot,i ÷ Vech avec Vtot,i = 20 mL et Vech = 10 mL.' } },
    { id: 'y', titre: 'Corriger de la dilution : le volume corrigé',
      texte: <>La seconde grandeur est <strong>y = (Vtot,i + Vet) × 10^frac(ΔE|S)</strong> (colonne E, en mL) : c’est le <strong>volume corrigé de la dilution</strong>. Le facteur 10^(ΔE/S) est le rapport des concentrations après et avant l’ajout ; multiplié par le volume, il corrige la dilution. Au point Vet = 0,35{NB}mL, E₀ = {nb(AN_G.pts[0].E, 1)}{NB}mV et E = {nb(P3.E, 1)}{NB}mV, donc ΔE = {nb(P3.dE, 1)}{NB}mV.</>,
      tache: { type: 'num', q: 'y au point Vet = 0,35 mL', unite: 'mL', vrai: P3.y, tol: 0.03, affiche: v => nb(v, 1), cs: 3,
        calcul: () => ['Hypothèse : même pente S dans tous les points (−58,2 mV par décade).', `10^frac(ΔE|S) = 10^frac(${nb(P3.dE, 1)}|−58,2) = ${nbs(10 ** (P3.dE / S), 4)}.`, `y = (20 + 0,35) × ${nbs(10 ** (P3.dE / S), 4)} = ${nb(P3.y, 2)} mL.`],
        pieges: [[(M.PARAM.Vech + M.PARAM.Vtampon) * 10 ** (P3.dE / S), 'Il faut multiplier par Vtot,i + Vet = 20,35 mL, pas seulement 20 mL.']],
        expl: `y = 20,35 × 10^(${nb(P3.dE, 1)}/−58,2) ≈ ${nb(P3.y, 1)} mL.`, indice: 'Calculez d’abord le facteur 10^(ΔE ÷ S) (ΔE et S sont tous deux négatifs), puis multipliez par 20,35 mL.' } },
    { id: 'droite', titre: 'Une droite dont la pente vaut 1/C₀',
      texte: <>On place les cinq points (x ; y). Ils s’alignent : la droite a pour pente <strong>a = frac(1|C₀)</strong>, où C₀ est la concentration en F⁻ de la fiole de dentifrice. Prolongée vers la gauche, elle coupe l’axe des x à une distance de l’origine qui représente l’échantillon.</>,
      tache: { type: 'qcm', q: 'Si l’échantillon contenait deux fois plus de fluorure, la pente de la droite serait…', ordreFixe: true, bonne: 0, options: ['deux fois plus petite (a = 1/C₀)', 'deux fois plus grande', 'inchangée', 'nulle'],
        expl: 'a = 1/C₀ : quand C₀ double, a est divisée par 2. Les points montent moins vite, car chaque ajout pèse moins devant le fluorure déjà présent.', indice: 'La pente est l’inverse de la concentration.' } },
    { id: 'c0', titre: 'La concentration de la fiole',
      retenirTitre: 'Les ajouts dosés', retenir: <><SvgPrincipe/><ul style={ULS}><li>On ajoute de l’étalon <strong>dans l’échantillon</strong> : la matrice est la même à tous les points.</li><li>On trace y en fonction de x : <strong>pente = 1/C₀</strong>.</li><li>La pente S doit venir de l’<strong>étalonnage</strong> (électrode et température du jour).</li></ul></>,
      texte: <>Le logiciel trace la droite et trouve une pente <strong>a = {nbs(A_AFF, 3)}{NB}mL/µg</strong> (1 µg/mL = 1 mg/L).</>,
      tache: { type: 'num', q: 'Concentration C₀ de la fiole', unite: 'mg/L', vrai: C0_AFF, tol: 0.03, affiche: v => nb(v, 2), cs: 3,
        calcul: () => [`a = ${nbs(A_AFF, 3)} mL/µg.`, `C₀ = frac(1|a) = frac(1|${nbs(A_AFF, 3)}) = ${nb(C0_AFF, 2)} mg/L.`],
        pieges: [[A_AFF, 'Vous avez donné la pente : C₀ en est l’inverse.']],
        expl: `C₀ = 1/a ≈ ${nb(C0_AFF, 1)} mg/L.`, indice: 'C₀ = 1 ÷ a.' } },
    { id: 'teneur', titre: 'De la fiole au dentifrice',
      texte: <>Le dentifrice a été dissous : <strong>m = 0,70{NB}g</strong> de pâte dans une fiole de <strong>100{NB}mL</strong>. La fiole contient C₀ = {nb(C0_AFF, 2)}{NB}mg/L de F⁻. La teneur du dentifrice est la masse de F⁻ par kilogramme de pâte (mg/kg, soit ppm).</>,
      tache: { type: 'num', q: 'Teneur en fluorure du dentifrice', unite: 'mg/kg', vrai: TENEUR_AFF, tol: 0.03, affiche: v => nb(v, 0), cs: 3,
        calcul: () => ['Masse de F⁻ dans la fiole : C₀ × V = 1 mg/L × 0,100 L ; rapportée à la masse de pâte en kg.', `teneur = frac(${nb(C0_AFF, 2)} × 0,100|0,70 × 10⁻³) = ${nb(TENEUR_AFF, 0)} mg/kg.`],
        pieges: [[C0_AFF * 0.1 / 0.70, 'Il manque la conversion : 0,70 g = 0,70 × 10⁻³ kg.'], [C0_AFF / 0.70, 'Il faut multiplier C₀ par le volume de la fiole (0,100 L) avant de diviser par la masse.']],
        expl: `teneur ≈ ${nb(TENEUR_AFF, 0)} mg/kg, cohérent avec une étiquette à 1 450 ppm.`, indice: 'masse de F⁻ = C₀ × volume de la fiole ; puis ÷ masse de pâte en kg.' } },
    { id: 'ordonnee', titre: 'Un contrôle : l’ordonnée à l’origine',
      texte: <>La droite coupe l’axe des y à <strong>{nb(AN_G.b, 1)}{NB}mL</strong>. En théorie, au point Vet = 0 : x = 0 et y = Vtot,i = 20{NB}mL. L’ordonnée à l’origine doit donc valoir environ Vtot,i.</>,
      tache: { type: 'qcm', q: 'Un élève trouve une ordonnée à l’origine de 14 mL pour Vtot,i = 20 mL. Que faut-il soupçonner ?', ordreFixe: true, bonne: 2, options: ['Rien : l’ordonnée n’a pas de signification', 'Que le dentifrice est trop concentré', 'Une pente S inadaptée ou un défaut dans les ajouts : il faut vérifier S et refaire des points', 'Que la teneur est exactement celle de l’étiquette'],
        expl: 'L’ordonnée est un contrôle de cohérence. Un écart marqué signale le plus souvent une pente S fausse (électrode non étalonnée), une dérive de E ou une erreur de volume.', indice: 'Comparez 14 mL à la valeur attendue : un écart de 30 % est-il normal ?' } },
    { id: 'matrice', titre: 'Un dentifrice qui piège une partie du fluorure',
      texte: <>Autre dentifrice, étiquette à 1{NB}450{NB}ppm. Il contient des ions qui complexent <strong>30 %</strong> de F⁻ : l’électrode ne voit que 70 % du fluorure, que ce soit celui de l’échantillon ou celui qu’on ajoute (situation inventée, illustrative). Les barres donnent les résultats des deux méthodes.</>,
      tache: { type: 'qcm', q: 'Pourquoi les ajouts dosés retrouvent-ils l’étiquette alors que l’étalonnage externe donne une valeur trop basse ?', ordreFixe: true, bonne: 3, options: ['Parce que les ajouts utilisent un tampon différent', 'Parce que les ajouts mesurent plus de points', 'Parce que le complexe se détruit quand on ajoute de l’étalon', 'Parce que le fluorure ajouté est piégé dans la même proportion que celui de l’échantillon : la droite en tient compte'],
        expl: 'L’effet de matrice est proportionnel : chaque F⁻ est piégé avec la même probabilité. Dans les ajouts, tous les points sont dans la même matrice, la proportion se simplifie dans la pente. L’étalonnage externe ignore ce piégeage.', indice: 'Les ajouts se font dans l’échantillon lui-même : que partagent tous les points de la droite ?' } },
    { id: 'invisible', titre: 'Du fluor que l’électrode ne voit pas',
      retenirTitre: 'Matrice : ce que les ajouts corrigent', retenir: <><SvgMatrice/><ul style={ULS}><li>Un <strong>effet de matrice proportionnel</strong> (complexation) est corrigé par les ajouts.</li><li>L’<strong>étalonnage externe</strong> ne le voit pas : sa valeur est fausse.</li></ul></>,
      texte: <>Certains dentifrices contiennent du <strong>monofluorophosphate de sodium (MFP)</strong> : le fluor y est lié au phosphore. Pour un dentifrice annoncé à 2{NB}500{NB}ppm dont 40 % du fluor est sous forme MFP, les deux méthodes donnent environ 1{NB}500{NB}ppm.</>,
      tache: { type: 'qcm', q: 'Que faut-il faire pour doser tout le fluor ?', ordreFixe: true, bonne: 1, options: ['Ajouter davantage d’étalon', 'Libérer F⁻ du MFP par hydrolyse en milieu acide, puis neutraliser et ajouter le tampon avant la mesure', 'Choisir une autre électrode de référence', 'Diluer davantage l’échantillon'],
        expl: 'Les ajouts ne créent pas du fluor : ils ne peuvent pas révéler une espèce que l’électrode ne voit pas. L’hydrolyse acide libère F⁻ ; elle produit aussi du HF dangereux : travail sous hotte, matériel en plastique, neutralisation avant la mesure.', indice: 'Il faut transformer MFP en F⁻ avant de mesurer, et s’en protéger : HF est dangereux.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Fluor invisible et hydrolyse', retenir: <><SvgInvisible/><ul style={ULS}><li>Les ajouts corrigent la <strong>matrice</strong>, pas le fluor <strong>invisible</strong> (MFP).</li><li>Libérer F⁻ par <strong>hydrolyse acide</strong>, puis neutraliser et tamponner.</li><li><strong>HF</strong> : hotte, flacons en plastique, gants.</li></ul></>,
      texte: <>Vous savez exploiter des ajouts dosés : corriger de la dilution, tracer la droite, lire C₀ puis la teneur, contrôler l’ordonnée, et reconnaître ce que la méthode corrige (la matrice) et ce qu’elle ne corrige pas (le fluor invisible). Passez à l’exploration pour tester d’autres situations, ou au défi.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const apres = id => idx >= ETAPES.findIndex(e => e.id === id);
  const fin = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  // ---------- scène du guidé (affiche à chaque étape ce dont elle a besoin) ----------
  const sceneGuide = () => {
    const Eaff = ES_G[0];
    const notations = niv => <div style={{ ...styleBoite }}><Section titre="Notations et formules du classeur" ouvert={ouv.notations} onBascule={() => setOuv(o => ({ ...o, notations: !o.notations }))}><NotationsFormules niveau={niv}/></Section></div>;
    if (['electrode', 'tampon'].includes(idE)) return <SceneBecher Vet={0} E={Eaff} ratio={0.35} montrePipette={false}/>;
    if (idE === 'pente') return <SceneEtalonnage/>;
    if (idE === 'limite') { const cb = M.cLibre({ C0: C0_G, f: 0.3 }); return <SceneEtalonnage montreDecade={false} echantillon={{ E: M.potentiel(cb), lu: cb, vrai: C0_G * 10 / 20 }}/>; }
    if (idE === 'principe') return <div style={{ display: 'grid', gap: 10 }}><SceneBecher Vet={M.VETS_GUIDE[2]} E={ES_G[2]} ratio={0.6} cleAjout={0}/><SceneCourbeE vets={M.VETS_GUIDE} Es={ES_G}/></div>;
    if (idE === 'x' || idE === 'y') return <div style={{ display: 'grid', gap: 10 }}><div style={{ ...styleBoite }}><TableauPoints vets={M.VETS_GUIDE} Es={ES_G} pts={AN_G.pts} cols={idE === 'x' ? ['dE'] : ['dE', 'x']}/><div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6, textAlign: 'center' }}>Lettres des colonnes : celles du classeur (onglet Ajouts, lignes 17 à 21)</div></div>{notations(idE === 'x' ? 1 : 2)}</div>;
    if (['droite', 'c0', 'teneur', 'ordonnee'].includes(idE)) return <div style={{ display: 'grid', gap: 10 }}><SceneDroite an={AN_G} montreX0={apres('c0')}/>{notations(idE === 'droite' ? 3 : idE === 'c0' ? 4 : 5)}</div>;
    if (idE === 'matrice') return <SceneBarres teneur={TENEUR_G} ppmEtal={BIDON.ppmEtal} ppmAjouts={BIDON.ppmAjouts}/>;
    if (idE === 'invisible') return <SceneBarres teneur={2500} ppmEtal={BIDON_MFP.ppmEtal} ppmAjouts={BIDON_MFP.ppmAjouts} titre="MFP : teneur annoncée 2 500 ppm"/>;
    return <SceneBarres teneur={2500} ppmEtal={BIDON_MFP.ppmEtal} ppmAjouts={BIDON_MFP.ppmAjouts} titre="Sans hydrolyse : les deux méthodes ratent le MFP"/>;
  };

  // ---------- défis ----------
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['diagnostic', 'Diagnostiquer'], ['teneur', 'Calculer une teneur']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'diagnostic' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : que se passe-t-il dans cet échantillon ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Un dentifrice est étiqueté <strong>{nb(defi.teneur, 0)}{NB}ppm</strong>. Un technicien le dose par étalonnage externe et par ajouts dosés (avec la même pente S) : <strong>{nb(defi.ppmEtal, 0)}{NB}ppm</strong> par étalonnage externe, <strong>{nb(defi.ppmAjouts, 0)}{NB}ppm</strong> par ajouts dosés. Un écart de moins de 7 % à l’étiquette est jugé « compatible ».</div>
      <div role="radiogroup" aria-label="Diagnostic" style={{ display: 'grid', gap: 6 }}>
        {OPT.map(([v, t]) => <label key={v} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'flex-start', padding: '6px 8px', borderRadius: 10, border: `1.5px solid ${defi.rep === v ? BLEU : KIT.bord}`, background: defi.rep === v ? '#e0f2fe' : '#fff', cursor: 'pointer' }}>
          <input type="radio" name="diag" checked={defi.rep === v} onChange={() => setDefi(d => ({ ...d, rep: v, verifie: false, corr: false }))} style={{ marginTop: 4 }}/>{t}</label>)}
      </div>
      <IndiceDefi>Calculez l’écart de chaque méthode à l’étiquette (en %). Si seul l’étalonnage externe s’écarte, c’est la matrice ; si les deux s’écartent dans le même sens, du fluor est invisible.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : calculer la teneur du dentifrice</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Série d’ajouts dosés (Vech = 10{NB}mL, Vtampon = 10{NB}mL, Cet = 1{NB}000{NB}mg/L, S = −58,2{NB}mV par décade). Masse de pâte : <strong>{nb(defi.m, 2)}{NB}g</strong> dans une fiole de 100{NB}mL. Le logiciel donne la pente de la droite : <strong>a = {nbs(defi.aAff, 3)}{NB}mL/µg</strong>.</div>
      <TableauPoints vets={M.VETS_GUIDE} Es={defi.Es}/>
      <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Teneur (mg/kg) = <input inputMode="decimal" value={defi.txt} onChange={ev => { const v = ev.target.value; setDefi(d => ({ ...d, txt: v, verifie: false, corr: false })); }} aria-label="Teneur en fluorure en mg par kg" style={{ ...champ, width: 110 }}/></label>
      <IndiceDefi>C₀ = 1 ÷ a (en mg/L). Puis teneur = C₀ × 0,100 L ÷ masse de pâte en kg.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>
      {defi.ok ? '✓ Bravo, c’est juste.' : defi.genre === 'teneur' && !Number.isFinite(defi.x) ? '✗ Entrez un nombre (la virgule ou le point sont acceptés).' : '✗ Ce n’est pas la bonne réponse.'}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'diagnostic' ? <>{TXT_CORR[defi.bonne]} (Étalonnage externe : {nb((defi.ppmEtal / defi.teneur - 1) * 100, 0)}{NB}% ; ajouts : {nb((defi.ppmAjouts / defi.teneur - 1) * 100, 0)}{NB}%.)</>
        : <>C₀ = 1 ÷ {nbs(defi.aAff, 3)} = {nb(1 / defi.aAff, 2)}{NB}mg/L ; teneur = {nb(1 / defi.aAff, 2)} × 0,100 ÷ ({nb(defi.m, 2)} × 10⁻³) = <strong>{nb(defi.vraiAff, 0)}{NB}mg/kg</strong> (à 6 % près). Cause probable d’un écart : conversion de la masse en kg ou oubli du volume de la fiole.</>}
    </div>}
  </div>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Réponse de Nernst</strong> : E = K + S·log[F⁻], avec une pente S constante pendant toute la série (−58,2{NB}mV/décade à 20{NB}°C). La pente réelle vient de l’<strong>étalonnage</strong> du jour ; une pente fausse fausse la droite (l’ordonnée à l’origine le révèle).</li>
      <li><strong>Force ionique et pH fixés</strong> par le tampon TISAB (pH entre 5 et 8) : sans cela, E dépend d’autre chose que de [F⁻].</li>
      <li><strong>Dans la zone linéaire</strong> de l’électrode : au-dessus de la limite de détection, sous la saturation. Les ajouts doivent rester dans cette zone.</li>
      <li><strong>Ajouts de petit volume</strong> par rapport à Vtot,i, avec une dilution corrigée par le calcul (volume variable). Les volumes sont des <strong>volumes cumulés</strong> ; l’étalon doit être bien plus concentré que l’échantillon.</li>
      <li><strong>Erreur de mesure</strong> : l’incertitude sur E (≈ 0,1 à 0,3{NB}mV, soit ≈ 0,4 à 1,2{NB}% de concentration) est supposée aléatoire et indépendante d’un point à l’autre ; la normalité des résidus ne se vérifie pas avec 5 points. r² ne prouve pas la linéarité.</li>
      <li><strong>Matrice proportionnelle</strong> : les ajouts ne corrigent que les effets qui agissent de la même façon sur le fluorure de l’échantillon et sur le fluorure ajouté (complexation par exemple). Une espèce que l’électrode ne voit pas (MFP) n’est pas corrigée : elle demande une hydrolyse.</li>
      <li><strong>Valeurs fictives</strong> : teneurs, masses, K, bruit et situations de matrice sont inventés pour l’illustration ; ce ne sont pas des résultats de laboratoire.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);

  // ---------- exploration ----------
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Choisissez « Effet de matrice », ajoutez tous les volumes : lequel des deux résultats retrouve l’étiquette ?</li>
        <li>Choisissez « Fluor invisible (MFP) » puis cochez l’hydrolyse acide : que deviennent les deux résultats ?</li>
        <li>Prenez une pente S de −55 mV par décade : que devient le rapport ordonnée / Vtot,i et la teneur par ajouts ?</li>
        <li>Réduisez à 3 points puis ajoutez-en : le résultat se stabilise-t-il ? Doublez le bruit : même question.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>E varie de ≈ −58 mV par décade de [F⁻] ; 1 mV ≈ 4 % de concentration.</li>
        <li>Ajouts dosés : pente de y en fonction de x = 1/C₀ ; teneur = C₀ × V de la fiole ÷ masse de pâte.</li>
        <li>L’ordonnée à l’origine vaut ≈ Vtot,i : c’est un contrôle de cohérence.</li>
        <li>Les ajouts corrigent la matrice proportionnelle, pas le fluor invisible (MFP) : hydrolyse acide sous hotte.</li>
      </ul>)}
    </Section>);
  const sectionNotations = (<Section titre="Notations et formules du classeur" ouvert={ouv.notations} onBascule={() => setOuv(o => ({ ...o, notations: !o.notations }))}><NotationsFormules niveau={5}/></Section>);
  const OPT_SIT = [['ok', 'Dentifrice sans perturbation'], ['matrice', 'Effet de matrice (F⁻ piégé)'], ['invisible', 'Fluor invisible (MFP)']];
  const resultats = anEx ? (<div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
    <strong>Résultats</strong>
    <ul style={ULS}>
      <li>Ajouts dosés : <strong>{nb(ppmAj, 0)}{NB}ppm</strong> (C₀ = {nb(anEx.C0, 2)}{NB}mg/L ; pente a = {nbs(anEx.a, 3)}{NB}mL/µg)</li>
      <li>Étalonnage externe : <strong>{nb(ppmEt, 0)}{NB}ppm</strong></li>
      <li>Ordonnée / Vtot,i = <strong>{nb(anEx.rapportB, 2)}</strong> {Math.abs(anEx.rapportB - 1) > 0.1 ? <span style={{ color: '#b45309', fontWeight: 700 }}>(écart à 1 : vérifiez S et les ajouts)</span> : <span style={{ color: VERT }}>(cohérent)</span>}</li>
    </ul></div>) : null;
  const exploration = (
    <div className="ad-ex">
      <div className="ad-a">
        <div style={{ display: 'grid', gap: 10 }}>
          <SceneBecher Vet={VETS_EX[k - 1]} E={Ek[k - 1]} ratio={ratio} f={f} g={hydro ? 0 : g} cleAjout={cleAjout}/>
          <SceneEtalonnage montreDecade={false} montreVrai echantillon={{ E: serie.Es[0], lu: 10 ** ((serie.Es[0] - M.K_DEF) / M.S_DEF), vrai: M.cLibre({ C0: serie.C0 }) }}/>
          <SceneCourbeE vets={VETS_EX} Es={serie.Es} n={k}/>
          {anEx && <SceneDroite an={anEx}/>}
          {anEx && <SceneBarres teneur={teneur} ppmEtal={ppmEt} ppmAjouts={ppmAj}/>}
        </div>
      </div>
      <div className="ad-c">
        <div style={styleBoite}>
          <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 8, lineHeight: 1.45 }}>Cliquez sur « Ajouter » : chaque clic verse un volume d’étalon dans le bécher. À partir de 3 points, la droite et les résultats apparaissent.</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            <button onClick={ajouter} disabled={k >= VETS_EX.length} style={styleBouton(true, ORANGE)}><Pic n="drop"/>Ajouter ({k >= VETS_EX.length ? 'terminé' : `Vet = ${nb(VETS_EX[k], 2)} mL`})</button>
            <button onClick={() => { setK(VETS_EX.length); setCleAjout(c => c + 1); }} style={styleBouton(false, '#334155')}>Tout ajouter</button>
            <button onClick={reinit} style={styleBouton(false)}><Pic n="refresh"/>Recommencer</button>
          </div>
          <label style={{ ...lbl, display: 'block', marginBottom: 8 }}><span style={{ fontWeight: 700 }}>Situation</span>
            <select value={sit} onChange={ev => { setSit(ev.target.value); if (ev.target.value !== 'invisible') setHydro(false); }} style={sel}>{OPT_SIT.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
          {sit !== 'ok' && <label style={{ ...lbl, display: 'block', marginBottom: 8 }}><span style={{ fontWeight: 700 }}>{sit === 'matrice' ? 'Part de F⁻ piégé' : 'Part du fluor sous forme MFP'}</span>
            <select value={force} onChange={ev => setForce(Number(ev.target.value))} style={sel}>{[0.1, 0.2, 0.3, 0.4].map(v => <option key={v} value={v}>{Math.round(v * 100)}{NB}%</option>)}</select></label>}
          {sit === 'invisible' && <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, minHeight: 40 }}><input type="checkbox" checked={hydro} onChange={ev => setHydro(ev.target.checked)} style={{ width: 20, height: 20 }}/><span><strong>Hydrolyse acide avant le dosage</strong> (hotte, plastique)</span></label>}
          <label style={{ ...lbl, display: 'block', marginBottom: 8 }}><span style={{ fontWeight: 700 }}>Teneur réelle du dentifrice</span>
            <select value={teneur} onChange={ev => setTeneur(Number(ev.target.value))} style={sel}>{[1000, 1450, 2000, 2500].map(v => <option key={v} value={v}>{nb(v, 0)}{NB}ppm (mg de F⁻ par kg)</option>)}</select></label>
          <Section titre={`Réglages avancés · m = ${nb(masse, 2)} g · S = ${nb(Sutil, 1)} mV/décade · bruit ${nb(bruit, 1)} mV`} ouvert={ouv.avance} onBascule={() => setOuv(o => ({ ...o, avance: !o.avance }))}>
            <div style={{ display: 'grid', gap: 8 }}>
              <label style={lbl}><span style={{ fontWeight: 700 }}>Masse de pâte dissoute</span><select value={masse} onChange={ev => setMasse(Number(ev.target.value))} style={sel}>{[0.4, 0.5, 0.7, 1.0].map(v => <option key={v} value={v}>{nb(v, 2)}{NB}g</option>)}</select></label>
              <label style={lbl}><span style={{ fontWeight: 700 }}>Pente S utilisée pour l’exploitation (la vraie vaut −58,2)</span><select value={Sutil} onChange={ev => setSutil(Number(ev.target.value))} style={sel}>{[-58.2, -56, -55, -61].map(v => <option key={v} value={v}>{nb(v, 1)}{NB}mV par décade</option>)}</select></label>
              <label style={lbl}><span style={{ fontWeight: 700 }}>Bruit de mesure sur E</span><select value={bruit} onChange={ev => setBruit(Number(ev.target.value))} style={sel}>{[0, 0.1, 0.3, 1].map(v => <option key={v} value={v}>{v === 0 ? 'aucun' : `${nb(v, 1)} mV`}</option>)}</select></label>
              <button onClick={nouvelle} style={styleBouton(false)}><Pic n="refresh"/>Nouvelle série de mesures</button>
            </div>
          </Section>
        </div>
        {resultats && <div style={{ marginTop: 10 }}>{resultats}</div>}
      </div>
    </div>);

  const mesDonnees = (
    <div className="ad-ex">
      <div className="ad-c" style={{ gridArea: 'auto' }}>
        <div style={styleBoite}>
          <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Collez vos mesures</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginBottom: 6 }}>Dans l’onglet Ajouts du classeur, copiez le bloc d’export (les colonnes <strong>Vet (mL)</strong> et <strong>E (mV)</strong>, puis les paramètres en dessous) et collez-le ici. La virgule ou le point décimal sont acceptés.</div>
          <textarea value={texte} onChange={ev => setTexte(ev.target.value)} rows={10} aria-label="Mesures collées depuis le classeur" placeholder={'Vet (mL)\tE (mV)\n0\t72\n0,1\t55\n…'} style={{ ...champ, width: '100%', boxSizing: 'border-box', fontFamily: 'ui-monospace, monospace', fontSize: 14, lineHeight: 1.4 }}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
            <button onClick={() => setTexte(EXEMPLE)} style={styleBouton(false)}>Charger un exemple</button>
            {texte && <button onClick={() => { setTexte(''); setSaisieT(''); }} style={styleBouton(false, '#b45309')}>Effacer</button>}
          </div>
          {diag && !diag.ok && <div role="alert" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, color: '#b45309', lineHeight: 1.5 }}>{diag.msg}</div>}
          {diag && diag.ok && !anMes && <div role="alert" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, color: '#b45309', lineHeight: 1.5 }}>Le calcul est impossible avec ces valeurs : vérifiez que E diminue bien quand Vet augmente et que S est négative.</div>}
        </div>
      </div>
      {anMes && <div className="ad-a" style={{ gridArea: 'auto' }}>
        <div style={{ display: 'grid', gap: 10 }}>
          <SceneDroite an={anMes}/>
          <div style={{ ...styleBoite, fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
            <strong>Votre droite</strong>
            <ul style={ULS}>
              <li>Pente a = {nbs(anMes.a, 3)}{NB}mL/µg, soit C₀ = {nb(anMes.C0, 2)}{NB}mg/L dans la fiole</li>
              <li>Ordonnée / Vtot,i = <strong>{nb(anMes.rapportB, 2)}</strong> {Math.abs(anMes.rapportB - 1) > 0.1 ? <span style={{ color: '#b45309', fontWeight: 700 }}>(écart à 1 : vérifiez la pente S et les ajouts)</span> : <span style={{ color: VERT }}>(cohérent)</span>}</li>
              <li>{ppmMes ? <>Teneur : <strong>{nb(ppmMes, 0)}{NB}ppm</strong> (m = {nb(mMes, 3)}{NB}g, fiole de {nb(vfMes, 0)}{NB}mL)</> : 'Ajoutez la masse de dentifrice dans les paramètres collés pour obtenir la teneur.'}</li>
              <li>r² = {nb(anMes.r2, 4)} : un r² proche de 1 ne prouve pas que la réponse est linéaire.</li>
            </ul>
          </div>
        </div>
      </div>}
      <div style={{ gridColumn: '1 / -1' }}>{sectionNotations}</div>
      {ppmMes && <div style={{ gridColumn: '1 / -1' }}><div style={styleBoite}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>À vous : recalculer la teneur</div>
        <label style={{ ...lbl, display: 'block' }}><span style={{ fontWeight: 700 }}>Teneur en fluorure (mg/kg) calculée de votre côté, à 3 % près</span>
          <span style={{ display: 'flex', alignItems: 'center' }}><input inputMode="decimal" value={saisieT} onChange={ev => setSaisieT(ev.target.value)} aria-label="Votre teneur en mg par kg" style={{ ...champ, width: 110 }}/>
            {saisieOk != null && <span style={{ fontWeight: 700, color: saisieOk ? '#15803d' : '#dc2626', marginLeft: 6 }}>{saisieOk ? '✓' : '✗ à revoir'}</span>}</span></label>
      </div></div>}
    </div>);

  const explorationComplete = (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
      {[['serie', 'Série simulée'], ['donnees', 'Mes données']].map(([v, l]) => <button key={v} onClick={() => setVue(v)} aria-pressed={vue === v} style={stylePetitBouton(vue === v, '#334155')}>{l}</button>)}
    </div>
    {vue === 'serie' ? exploration : mesDonnees}
  </div>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ad-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ad-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .ad-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .ad-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .ad-ex { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); } .ad-ex > .ad-a { grid-column: 1; grid-row: 1; } .ad-ex > .ad-c { grid-column: 2; grid-row: 1; align-self: start; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Ajouts dosés avec une électrode spécifique : doser le fluorure d’un dentifrice</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>On verse de l’étalon <strong>directement dans l’échantillon</strong> et on suit la baisse du potentiel : la pente d’une droite donne la concentration, <strong>même si la matrice du dentifrice perturbe l’électrode</strong>.</div>
      {!enExplore && <div className={`ad-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'diagnostic' ? suiviD : suiviT}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && (defi.genre === 'diagnostic'
            ? <SceneBarres teneur={defi.teneur} ppmEtal={defi.ppmEtal} ppmAjouts={defi.ppmAjouts}/>
            : <SceneCourbeE vets={M.VETS_GUIDE} Es={defi.Es}/>)}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {explorationComplete}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{sectionNotations}{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
