import { useState, useMemo, useEffect, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, lireNombre, accepte, diagnostiquer } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./ajoutsDosesModele";
import { ExportAjouts } from "./AjoutsDosesExport";
import { SceneCourbeE, SceneDroite, SceneBarres, SceneEtalonnage } from "./AjoutsDosesScenes";
import { SvgProtocole, Relation } from "./AjoutsDosesProtocole";
import MesDonneesAjouts from "./AjoutsDosesMesDonnees";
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
const SIM_ID = 399, CLE_G = 'ajd-guide-v3';
declarerDefis(SIM_ID, [['diagnostic', 'Diagnostiquer une situation'], ['teneur', 'De la régression à la teneur']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 40, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const sel = { ...champ, display: 'block', width: '100%' };
const VETS_EX = [0, 0.1, 0.2, 0.35, 0.5, 0.65, 1.0, 1.3];
const nombre = s => { const x = lireNombre(s); return Number.isFinite(x) ? x : NaN; };
// nombre d'ions dessinés dans le bécher (illustratif) : libres selon la quantité de F⁻ vue par l'électrode, piégés (matrice) et non détectés (MFP) en proportion
const ionsDe = (ratio, f, g) => { const n = Math.max(3, Math.min(14, Math.round(3 + 11 * Math.min(1, ratio)))); return { n, nPiege: f > 0 ? Math.min(4, Math.round(n * f / (1 - f) * 0.8)) : 0, nInvis: g > 0 ? Math.min(4, Math.round(n * g / (1 - g) * 0.8)) : 0 }; };

// ---------- jeu de données du guidé : dentifrice A, étiquette 1450 mg/kg, 0,70 g de pâte, aucune perturbation ----------
const TENEUR_G = 1450, MASSE_G = 0.70, S = M.S_DEF;
const C0_G = M.c0DeTeneur(TENEUR_G, MASSE_G), ES_G = M.serieAjouts({ C0: C0_G, vets: M.VETS_GUIDE });
const AN_G = M.analyseAjouts(M.VETS_GUIDE, ES_G, { S });
const A_AFF = Number(AN_G.a.toPrecision(3)), C0_AFF = 1 / A_AFF, TENEUR_AFF = M.teneurDeC0(C0_AFF, MASSE_G);
const BIDON = M.deuxMethodes({ teneur: TENEUR_G, m: MASSE_G, f: 0.3 }), BIDON_MFP = M.deuxMethodes({ teneur: 2500, m: 0.4, g: 0.4 });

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
  const [etroit, setEtroit] = useState(() => typeof window !== 'undefined' && window.innerWidth < 700);
  useEffect(() => { const f = () => setEtroit(window.innerWidth < 700); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi(), [suiviT, noterT] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_G, VIDE);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('diagnostic');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, avance: false, notations: false });
  // exploration
  const [sit, setSit] = useState('ok'), [force, setForce] = useState(0.3), [teneur, setTeneur] = useState(1450), [masse, setMasse] = useState(0.7);
  const [hydro, setHydro] = useState(false), [bruit, setBruit] = useState(0.1), [graine, setGraine] = useState(5);
  const [Sutil, setSutil] = useState(M.S_DEF), [k, setK] = useState(1), [cleAjout, setCleAjout] = useState(0);
  const [vue, setVue] = useState('serie'), [vueG, setVueG] = useState('auto');
  const refDroiteEx = useRef(null);
  // mes données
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

  // ---------- défis ----------
  const nouveauDefi = t => setDefi(t === 'diagnostic' ? { ...M.tirageDefiDiagnostic(), genre: 'diagnostic', rep: '', verifie: false, corr: false } : { ...M.tirageDefiTeneur(), genre: 'teneur', txt: '', txtC0: '', ctrl: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const verifier = () => {
    if (defi.genre === 'diagnostic') { const bonne = M.diagnostic(defi), ok = defi.rep === bonne; setDefi(d => ({ ...d, verifie: true, ok, bonne })); noterD(ok); return; }
    const x = nombre(defi.txt), c = nombre(defi.txtC0), vrai = defi.vrai;
    const okC0 = accepte(c, defi.txtC0, defi.C0aff, 0.03), okT = accepte(x, defi.txt, vrai, 0.06), okCtrl = defi.ctrl === (defi.controleOk ? 'oui' : 'non');
    const ok = okC0 && okT && okCtrl;
    setDefi(d => ({ ...d, verifie: true, ok, x, okC0, okT, okCtrl, vraiAff: vrai })); noterT(ok);
  };
  const OPT = [['ok', 'Les deux méthodes confirment l’étiquette : aucun problème'], ['matrice', 'L’étalonnage externe est faux (effet de matrice) ; les ajouts dosés confirment l’étiquette'], ['invisible', 'Les deux méthodes sont trop basses : une partie du fluor n’est pas détectée par l’électrode']];
  const TXT_CORR = { ok: 'Les deux résultats sont à moins de 7 % de l’étiquette : rien à signaler.', matrice: 'L’étalonnage externe s’écarte de l’étiquette de plus de 7 %, alors que les ajouts la retrouvent : la matrice change la réponse de l’électrode, et les ajouts la corrigent.', invisible: 'Les deux méthodes s’écartent de l’étiquette dans le même sens : aucune ne voit le fluor lié (monofluorophosphate). Il faut libérer F⁻ par hydrolyse acide avant de doser.' };

  // ---------- étapes du parcours guidé ----------
  const ETAPES = [
    { id: 'electrode', titre: 'L’électrode spécifique et la loi de Nernst',
      texte: <>Le potentiel E de l’électrode spécifique, mesuré par rapport à une électrode de référence, vérifie la relation : <strong>E = K + S × log[F⁻]</strong>, avec :
        <ul style={ULS}><li><strong>E</strong> : potentiel mesuré (mV) ;</li><li><strong>K</strong> : constante qui dépend de l’électrode de référence et de la température ;</li>
          <li><strong>S</strong> : pente, en mV par décade. <strong>S est négative</strong> pour un anion comme F⁻ (−58,2{NB}mV par décade à 20{NB}°C) ;</li><li><strong>[F⁻]</strong> : concentration des ions fluorure au contact de la membrane.</li></ul>
        C’est la <strong>loi de Nernst</strong> appliquée à la membrane de l’électrode (et non à un couple oxydant / réducteur) : grâce au tampon, l’activité des ions F⁻ est proportionnelle à leur concentration.</>,
      tache: { type: 'qcm', q: 'Quand la concentration en F⁻ augmente, le potentiel E…', ordreFixe: true, bonne: 1, options: ['augmente, car la pente S est positive', 'diminue : la pente S est négative', 'reste constant grâce à la force ionique fixée', 'devient nul au-delà d’une concentration limite'],
        expl: 'S < 0 : quand log[F⁻] augmente, S × log[F⁻] diminue, donc E diminue.', indice: 'Regardez le signe de S dans E = K + S × log[F⁻].' } },
    { id: 'pente', titre: 'Déterminer la variation de E pour une concentration doublée',
      texte: <>La courbe d’étalonnage <strong>E = f(log[F⁻])</strong> est une droite de pente S. Quand [F⁻] est multipliée par 10 (une décade), E varie de S. Quand [F⁻] est multipliée par 2, E varie de <strong>ΔE = S × log 2</strong>.</>,
      tache: { type: 'num', q: 'À 20 °C (S = −58,2 mV par décade), déterminer la variation ΔE du potentiel quand [F⁻] double.', unite: 'mV', vrai: S * Math.log10(2), tol: 0.05, affiche: v => nb(v, 1), cs: 3,
        calcul: () => ['Hypothèse : réponse de Nernst, pente S constante, force ionique fixée par le tampon.', `ΔE = S × log 2 = −58,2 × 0,301 = ${nb(S * Math.log10(2), 1)} mV.`],
        pieges: [[-S * Math.log10(2), 'Le signe est négatif : E diminue quand [F⁻] augmente.'], [S, 'C’est la variation pour une concentration multipliée par 10, pas par 2.']],
        expl: 'ΔE = −58,2 × log 2 ≈ −17,5 mV.', indice: 'ΔE = S × log(facteur). log 2 ≈ 0,301.' } },
    { id: 'tampon', titre: 'Le tampon TISAB',
      retenirTitre: 'La réponse de l’électrode', retenir: <><SvgNernst/><ul style={ULS}><li><strong>E = K + S × log[F⁻]</strong> (loi de Nernst), avec <strong>S &lt; 0</strong> pour un anion : ≈ −58{NB}mV par décade à 20{NB}°C.</li><li>Une erreur de <strong>1{NB}mV</strong> sur E donne environ <strong>4{NB}%</strong> sur la concentration.</li></ul></>,
      texte: <>Avant toute mesure, on ajoute un <strong>tampon TISAB</strong> (pH ≈ 5,5) : il fixe la force ionique et le pH, et complexe les ions Al³⁺ et Fe³⁺ qui piégeraient F⁻.</>,
      tache: { type: 'qcm', q: 'Pourquoi le pH doit-il rester entre 5 et 8 ?', ordreFixe: true, bonne: 2, options: ['Pour que le dentifrice se dissolve mieux et que l’échantillon soit parfaitement homogène avant la mesure', 'Parce que l’électrode ne fonctionne qu’en milieu strictement neutre, à pH 7,0 exactement, sans tolérance', 'En milieu acide, F⁻ devient HF (non détecté, et dangereux) ; en milieu basique, HO⁻ perturbe la mesure', 'Pour augmenter la pente S de l’électrode et gagner en sensibilité aux faibles concentrations'],
        expl: 'Au-dessous de pH 5 environ, une partie de F⁻ est transformée en HF, que l’électrode ne détecte pas. HF est très toxique et corrosif (il traverse la peau) : on ne travaille jamais en milieu acide fluoré hors de la hotte. En milieu basique, HO⁻ perturbe l’électrode.', indice: 'Pensez au couple HF / F⁻ : que devient F⁻ quand le milieu devient acide ?' } },
    { id: 'protocole', titre: 'Le protocole des ajouts dosés à volume variable',
      texte: <>Le dentifrice contient beaucoup d’autres espèces que de l’eau (abrasifs, complexants, tensioactifs) : sa matrice peut modifier la réponse de l’électrode. On ajoute donc l’étalon <strong>directement dans l’échantillon</strong> (schéma) :
        <ul style={ULS}><li>une masse <strong>m</strong> de dentifrice est dissoute dans une fiole de volume <strong>V<sub>fiole</sub></strong> : concentration <strong>C₀ à déterminer</strong> ;</li>
          <li>dans le bécher : un volume <strong>V<sub>ech</sub></strong> de cette solution et du tampon, soit un volume initial <strong>V<sub>tot,i</sub> = V<sub>ech</sub> + V<sub>tampon</sub></strong> ;</li>
          <li>à la micropipette, on ajoute l’étalon de concentration <strong>C<sub>et</sub></strong> connue ; <strong>V<sub>et</sub></strong> est le volume <strong>cumulé</strong> d’étalon ajouté. On lit E après chaque ajout.</li></ul></>,
      tache: { type: 'qcm', q: 'Pourquoi ajoute-t-on l’étalon dans l’échantillon plutôt que de mesurer des étalons préparés dans l’eau ?', ordreFixe: true, bonne: 1, options: ['Pour économiser du tampon et de l’étalon en solution', 'Pour mesurer dans la même matrice que l’échantillon', 'Parce que l’électrode ne répond pas dans l’eau pure', 'Pour diluer le dentifrice avant la mesure du potentiel'],
        expl: 'Les ions F⁻ ajoutés se trouvent dans le même milieu que ceux du dentifrice : si la matrice perturbe la mesure, elle le fait de la même façon pour tous les points.', indice: 'Quelle différence y a-t-il entre une solution étalon dans l’eau et le dentifrice dissous ?' } },
    { id: 'intuition', titre: 'Ce qu’un ajout fait au potentiel',
      texte: <>Dans le bécher, l’échantillon contient déjà une certaine quantité de F⁻ (C₀ inconnue). Imaginons un ajout d’étalon qui apporte <strong>autant de F⁻ qu’il y en a déjà</strong> : la quantité de F⁻ double (le petit volume ajouté change peu le volume du bécher).</>,
      tache: { type: 'qcm', q: 'De combien le potentiel E varie-t-il environ ?', ordreFixe: true, bonne: 0, options: ['D’environ −17,5 mV, comme quand [F⁻] double', 'D’environ −58 mV', 'Il ne varie pas : l’électrode ne voit que l’étalon', 'D’environ +17,5 mV'],
        expl: 'La concentration double, donc ΔE = S × log 2 ≈ −17,5 mV (étape 2). Si l’échantillon contenait deux fois plus de fluorure, il faudrait ajouter deux fois plus d’étalon pour la même baisse : la façon dont E baisse au fil des ajouts renseigne donc sur C₀. La suite transforme cette idée en une droite.', indice: 'Revoyez l’étape 2 : que vaut ΔE quand [F⁻] est multipliée par 2 ?' } },
    { id: 'relation', titre: 'La relation vérifiée',
      texte: <>On note E₀ le potentiel de l’échantillon seul (V<sub>et</sub> = 0) et <strong>ΔE = E − E₀</strong> l’écart après des ajouts. La loi de Nernst et la conservation de la matière de F⁻ conduisent à la relation encadrée. Chaque grandeur a la couleur de l’objet du schéma auquel elle se rapporte.</>,
      tache: { type: 'qcm', q: 'Dans cette relation, quelle grandeur est inconnue ?', ordreFixe: true, bonne: 3, options: ['Cet : la concentration de la solution d’étalon', 'Vet : le volume d’étalon ajouté à la prise d’essai', 'ΔE : la variation de potentiel mesurée', 'C₀ : la concentration de l’échantillon, inconnue'],
        expl: 'Cet est connue (solution étalon), Vech, Vtampon et Vet sont mesurés à la pipette, ΔE est lu sur le millivoltmètre et S vient de l’étalonnage : seule C₀ est inconnue.', indice: 'Repérez sur le schéma ce qui est préparé, ce qui est mesuré, et ce que l’on cherche.' } },
    { id: 'modele', titre: 'Quel modèle pour y en fonction de x ?',
      texte: <>Pour chaque point de mesure, on pose
        <ul style={ULS}><li><strong>{'x = frac(C_et · V_et · V_tot,i|V_ech)'}</strong> (en µg) : la quantité de F⁻ apportée par les ajouts ;</li><li><strong>{'y = (V_tot,i + V_et) · 10^(ΔE/S)'}</strong> (en mL).</li></ul>
        Le <strong>tableur</strong> calcule x et y à partir de V<sub>et</sub> et E : vous n’avez pas à le faire à la main. {'La relation s’écrit alors : y = V_tot,i + frac(1|C₀) × x.'}</>,
      tache: { type: 'qcm', q: 'Comment doit-on modéliser y en fonction de x ?', ordreFixe: true, bonne: 0, options: ['Par une fonction affine, y = a·x + b', 'Par une droite passant par l’origine : y = a·x', 'Par une exponentielle décroissante en x', 'Par une parabole d’équation y = a·x² + b'],
        expl: 'y = Vtot,i + (1/C₀) × x est de la forme y = a·x + b, avec b = Vtot,i ≠ 0 : une droite qui ne passe pas par l’origine.', indice: 'Comparez y = Vtot,i + (1/C₀) × x à y = a·x + b.' } },
    { id: 'ab', titre: 'Que valent la pente a et l’ordonnée à l’origine b ?',
      texte: 'On modélise donc les points par une droite y = a·x + b. Identifiez chaque terme de y = V_tot,i + frac(1|C₀) × x.',
      tache: { type: 'qcm', q: 'Que valent a et b ?', ordreFixe: true, bonne: 2, options: ['a = C₀ et b = Vtot,i + Vet', 'a = 1/C₀ et b = Vtot,i − Vet', 'a = 1/C₀ et b = Vtot,i', 'a = Cet / C₀ et b = Vech'],
        expl: 'Pour x = 0 (aucun ajout), y = Vtot,i : c’est b. Le coefficient de x est 1/C₀ : c’est a. Donc C₀ = 1/a, et b doit être proche du volume initial du bécher.', indice: 'Que vaut y quand x = 0 ? Par quoi x est-il multiplié ?' } },
    { id: 'tableur', titre: 'Dans le tableur : quel graphique tracer ?',
      retenirTitre: 'Les ajouts dosés à volume variable', retenir: <><Relation x y a b legende={false}/><ul style={ULS}><li>Le tableur calcule x et y ; on trace <strong>y en fonction de x</strong> : une droite <strong>y = a·x + b</strong>.</li><li><strong>a = 1/C₀</strong>, donc <strong>C₀ = 1/a</strong> ; <strong>b ≈ V<sub>tot,i</sub></strong> sert de contrôle.</li><li>La pente S vient de l’<strong>étalonnage</strong> du jour.</li></ul></>,
      texte: <>Vous saisissez seulement V<sub>et</sub> et E (colonnes A et B) ; le tableur calcule ΔE, x et y (colonnes C, D et E). Il reste à choisir le bon graphique et à demander la <strong>régression linéaire</strong> (modèle affine).</>,
      tache: { type: 'qcm', q: 'Quel graphique faut-il tracer pour déterminer C₀ ?', ordreFixe: true, bonne: 0, options: ['y en fonction de x', 'E en fonction de Vet', 'ΔE en fonction de Vet', 'x en fonction de y'],
        expl: 'Seul y en fonction de x donne une droite dont la pente vaut 1/C₀. E en fonction de Vet est une courbe : on ne peut pas en tirer C₀ simplement.', indice: 'Dans quelle relation C₀ apparaît-il comme une pente ?' } },
    { id: 'c0', titre: 'De la régression linéaire à C₀',
      texte: <>La régression linéaire de y en fonction de x sur les cinq points donne <strong>y = a·x + b</strong> avec <strong>a = {nbs(A_AFF, 3)}{NB}mL/µg</strong> et <strong>b = {nb(AN_G.b, 1)}{NB}mL</strong>. Unités : x est en µg et y en mL, donc a est en mL/µg et 1/a en µg/mL, c’est-à-dire en mg/L.</>,
      tache: { type: 'num', q: 'Déterminer la concentration C₀ de la solution échantillon (fiole).', unite: 'mg/L', vrai: C0_AFF, tol: 0.03, affiche: v => nb(v, 2), cs: 3,
        calcul: () => [`a = 1/C₀ donc C₀ = 1/a = 1 / ${nbs(A_AFF, 3)} = ${nb(C0_AFF, 2)} µg/mL.`, '1 µg/mL = 1 mg/L.'],
        pieges: [[A_AFF, 'Vous avez donné la pente : C₀ en est l’inverse.'], [C0_AFF * 1000, 'Unités : 1 µg/mL = 1 mg/L (et non 1 000 mg/L).'], [AN_G.b, 'C’est l’ordonnée à l’origine b : C₀ se tire de la pente a.']],
        expl: `C₀ = 1/a ≈ ${nb(C0_AFF, 1)} mg/L.`, indice: 'C₀ = 1 ÷ a ; 1 µg/mL = 1 mg/L.' } },
    { id: 'controle', titre: 'Un contrôle : l’ordonnée à l’origine',
      texte: <>Ici, b = {nb(AN_G.b, 1)}{NB}mL pour V<sub>tot,i</sub> = 20{NB}mL : la droite passe bien là où elle doit passer, le dosage est cohérent.</>,
      tache: { type: 'qcm', q: 'Un élève trouve b = 14 mL pour Vtot,i = 20 mL. Que faut-il soupçonner ?', ordreFixe: true, bonne: 2, options: ['Rien : b n’a pas de signification physique, seule la pente a compte', 'Que le dentifrice est trop concentré et qu’il faut le diluer davantage', 'Une pente S inadaptée, une dérive de E ou une erreur de volume à vérifier', 'Que C₀ vaut 14 mg/L, la valeur de l’étiquette'],
        expl: 'b est un contrôle de cohérence. Un écart marqué à Vtot,i signale le plus souvent une pente S fausse (électrode non étalonnée), une dérive de E ou une erreur de volume.', indice: 'Comparez 14 mL à la valeur attendue Vtot,i : un écart de 30 % est-il normal ?' } },
    { id: 'teneur', titre: 'De la fiole au dentifrice',
      texte: <>Le dentifrice a été dissous : <strong>m = 0,70{NB}g</strong> de pâte dans une fiole de <strong>V<sub>fiole</sub> = 100{NB}mL</strong>. La fiole contient C₀ = {nb(C0_AFF, 2)}{NB}mg/L de F⁻. La teneur du dentifrice est la masse de F⁻ par kilogramme de pâte (mg/kg, c’est-à-dire ppm).</>,
      tache: { type: 'num', q: 'Calculer la teneur en fluorure du dentifrice.', unite: 'mg/kg', vrai: TENEUR_AFF, tol: 0.03, affiche: v => nb(v, 0), cs: 3,
        calcul: () => [`Masse de F⁻ dans la fiole : C₀ × Vfiole = ${nb(C0_AFF, 2)} mg/L × 0,100 L = ${nbs(C0_AFF * 0.1, 3)} mg.`, `teneur = ${nbs(C0_AFF * 0.1, 3)} mg ÷ (0,70 × 10⁻³ kg) = ${nb(TENEUR_AFF, 0)} mg/kg.`],
        pieges: [[C0_AFF * 0.1 / 0.70, 'Il manque la conversion : 0,70 g = 0,70 × 10⁻³ kg.'], [C0_AFF / 0.70 * 1000, 'Multipliez C₀ par le volume de la fiole (0,100 L) avant de diviser par la masse.']],
        expl: `teneur ≈ ${nb(TENEUR_AFF, 0)} mg/kg, compatible avec une étiquette à 1 450 ppm.`, indice: 'masse de F⁻ = C₀ × Vfiole (en L) ; puis ÷ masse de pâte (en kg).' } },
    { id: 'matrice', titre: 'Un dentifrice qui piège une partie du fluorure',
      texte: <>Autre méthode : l’<strong>étalonnage externe</strong>. On trace E = f(log[F⁻]) avec des étalons préparés dans l’eau et le tampon, puis on y lit la concentration de l’échantillon. Considérons un dentifrice (étiquette 1{NB}450{NB}ppm) dont la matrice complexe <strong>30{NB}%</strong> des ions F⁻ (situation inventée pour l’exemple) : l’électrode ne détecte que 70{NB}% du fluorure, celui de l’échantillon comme celui qu’on ajoute. Les barres donnent les résultats des deux méthodes.</>,
      tache: { type: 'qcm', q: 'Pourquoi les ajouts dosés retrouvent-ils l’étiquette alors que l’étalonnage externe donne une valeur trop basse ?', ordreFixe: true, bonne: 3, options: ['Parce que les ajouts utilisent un tampon différent, plus efficace', 'Parce que les ajouts mesurent plus de points, ce qui réduit l’incertitude', 'Parce que le complexe fluoré se détruit dès qu’on ajoute de l’étalon', 'Parce que l’étalon ajouté subit le même piégeage que le fluor de l’échantillon'],
        expl: 'L’effet de matrice est proportionnel : chaque F⁻ est piégé avec la même probabilité. Dans les ajouts, tous les points sont dans la même matrice, et cette proportion se simplifie. Les étalons dans l’eau, eux, ne sont pas piégés.', indice: 'Les ajouts se font dans l’échantillon lui-même : que partagent tous les points de la droite ?' } },
    { id: 'nondetecte', titre: 'Du fluor non détecté par l’électrode',
      retenirTitre: 'Matrice : ce que les ajouts corrigent', retenir: <><SvgMatrice/><ul style={ULS}><li>Un <strong>effet de matrice proportionnel</strong> (complexation) est corrigé par les ajouts dosés.</li><li>L’<strong>étalonnage externe</strong> ne le voit pas : sa valeur est fausse.</li></ul></>,
      texte: <>Certains dentifrices (« bifluorés ») contiennent, en plus du fluorure de sodium NaF, du <strong>monofluorophosphate de sodium (MFP, Na₂PO₃F)</strong> : le fluor y est lié au phosphore et <strong>n’est pas détecté par l’électrode</strong>. Pour un dentifrice annoncé à 2{NB}500{NB}ppm dont 40{NB}% du fluor est sous forme MFP, les deux méthodes donnent environ 1{NB}500{NB}ppm.</>,
      tache: { type: 'qcm', q: 'Que faut-il faire pour doser tout le fluor ?', ordreFixe: true, bonne: 1, options: ['Ajouter davantage d’étalon jusqu’à ce que le potentiel se stabilise', 'Libérer F⁻ du MFP par hydrolyse acide (sous la hotte), puis neutraliser', 'Changer d’électrode de référence pour une électrode plus sensible aux fluorures', 'Diluer davantage l’échantillon pour réduire l’effet de matrice'],
        expl: 'Les ajouts ne créent pas de fluor : ils ne peuvent pas révéler une espèce que l’électrode ne détecte pas. L’hydrolyse acide (PO₃F²⁻ + H₂O → HPO₄²⁻ + HF en milieu acide) libère le fluor sous forme HF, qui redonne F⁻ une fois le milieu tamponné. Elle produit aussi du fluorure d’hydrogène HF, très dangereux (toxique, corrosif, il traverse la peau) : hotte, gants, matériel en plastique, neutralisation avant la mesure.', indice: 'Il faut transformer le MFP en F⁻ avant de mesurer, et se protéger de HF.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Fluor non détecté et hydrolyse', retenir: <><SvgInvisible/><ul style={ULS}><li>Les ajouts corrigent la <strong>matrice</strong>, pas le fluor <strong>non détecté par l’électrode</strong> (MFP).</li><li>Libérer F⁻ par <strong>hydrolyse acide</strong>, puis neutraliser et tamponner.</li><li><strong>HF, très dangereux</strong> : hotte, gants, flacons en plastique.</li></ul></>,
      texte: <>Vous savez exploiter des ajouts dosés à volume variable : poser x et y, reconnaître une droite de pente 1/C₀ et d’ordonnée V<sub>tot,i</sub>, calculer C₀ puis la teneur, et distinguer ce que la méthode corrige (la matrice) de ce qu’elle ne corrige pas (le fluor non détecté). Dans l’exploration, l’onglet « Mes données » exploite vos propres mesures de TP.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const fin = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  // ---------- scène du guidé (affiche à chaque étape ce dont elle a besoin) ----------
  const VAL_G = { Cet: '1 000', Vech: '10', Vtampon: '10', Vt: '20', m: '0,70', Vfiole: '100' };
  const sceneGuide = () => {
    const Eaff = ES_G[0];
    const notations = niv => <div style={{ ...styleBoite }}><Section titre="Notations et formules du classeur" ouvert={ouv.notations} onBascule={() => setOuv(o => ({ ...o, notations: !o.notations }))}><NotationsFormules niveau={niv}/></Section></div>;
    const proto = (focus = null, extra = {}) => <div style={styleBoite}><SvgProtocole val={{ ...VAL_G, ...extra }} focus={focus} compact={etroit}/></div>;
    const grille = (...el) => <div style={{ display: 'grid', gap: 10 }}>{el}</div>;
    const tab = cols => <div style={{ ...styleBoite }}><TableauPoints vets={M.VETS_GUIDE} Es={ES_G} pts={AN_G.pts} cols={cols}/><div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6, textAlign: 'center' }}>Colonnes A et B : saisies ; C, D et E : calculées par le tableur</div></div>;
    if (['electrode', 'tampon'].includes(idE)) return proto('electrode', { E: Eaff });
    if (idE === 'pente') return <SceneEtalonnage/>;
    if (idE === 'protocole') return proto();
    if (idE === 'intuition') return grille(<div key="p">{proto(null, { E: ES_G[2], Vet: '0,35' })}</div>, <SceneCourbeE key="c" vets={M.VETS_GUIDE} Es={ES_G}/>);
    if (idE === 'relation') return grille(<div key="p">{proto()}</div>, <Relation key="r"/>);
    if (['modele', 'ab'].includes(idE)) return grille(<Relation key="r" x y/>, <div key="p">{proto()}</div>);
    if (idE === 'tableur') return grille(<Relation key="r" x y a b legende={false}/>, <div key="t">{tab(['dE', 'x', 'y'])}</div>, <div key="n">{notations(2)}</div>);
    if (idE === 'c0') return grille(<SceneDroite key="d" an={AN_G} montreX0={false}/>, <div key="t">{tab(['dE', 'x', 'y'])}</div>, <div key="n">{notations(4)}</div>);
    if (idE === 'controle') return <SceneDroite an={AN_G} montreX0={false}/>;
    if (idE === 'teneur') return grille(<div key="p">{proto('fiole')}</div>, <div key="n">{notations(5)}</div>);
    if (idE === 'matrice') return <SceneBarres teneur={TENEUR_G} ppmEtal={BIDON.ppmEtal} ppmAjouts={BIDON.ppmAjouts}/>;
    if (idE === 'nondetecte') return <SceneBarres teneur={2500} ppmEtal={BIDON_MFP.ppmEtal} ppmAjouts={BIDON_MFP.ppmAjouts} titre="Teneur annoncée 2 500 ppm, dont 40 % sous forme MFP"/>;
    return <SceneBarres teneur={2500} ppmEtal={BIDON_MFP.ppmEtal} ppmAjouts={BIDON_MFP.ppmAjouts} titre="Sans hydrolyse : le MFP n’est pas dosé"/>;
  };

  // ---------- défis ----------
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['diagnostic', 'Diagnostiquer'], ['teneur', 'De la régression à la teneur']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'diagnostic' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : que se passe-t-il dans cet échantillon ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Un dentifrice est étiqueté <strong>{nb(defi.teneur, 0)}{NB}ppm</strong>. Un technicien le dose par étalonnage externe et par ajouts dosés (avec la même pente S) : <strong>{nb(defi.ppmEtal, 0)}{NB}ppm</strong> par étalonnage externe, <strong>{nb(defi.ppmAjouts, 0)}{NB}ppm</strong> par ajouts dosés. Un écart de moins de 7 % à l’étiquette est jugé « compatible ».</div>
      <div role="radiogroup" aria-label="Diagnostic" style={{ display: 'grid', gap: 6 }}>
        {OPT.map(([v, t]) => <label key={v} style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'flex-start', padding: '6px 8px', borderRadius: 10, border: `1.5px solid ${defi.rep === v ? BLEU : KIT.bord}`, background: defi.rep === v ? '#e0f2fe' : '#fff', cursor: 'pointer' }}>
          <input type="radio" name="diag" checked={defi.rep === v} onChange={() => setDefi(d => ({ ...d, rep: v, verifie: false, corr: false }))} style={{ marginTop: 4 }}/>{t}</label>)}
      </div>
      <IndiceDefi>Calculez l’écart de chaque méthode à l’étiquette (en %). Si seul l’étalonnage externe s’écarte, c’est la matrice ; si les deux s’écartent dans le même sens, du fluor n’est pas détecté par l’électrode.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : de la régression à la teneur</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Ajouts dosés : V<sub>ech</sub> = 10{NB}mL, V<sub>tampon</sub> = 10{NB}mL (V<sub>tot,i</sub> = 20{NB}mL), C<sub>et</sub> = 1{NB}000{NB}mg/L, pente utilisée S = {nb(defi.Sutil, 1)}{NB}mV par décade. Masse de pâte : <strong>{nb(defi.m, 2)}{NB}g</strong> dans une fiole de 100{NB}mL. Le tableur a calculé x et y et donne la régression linéaire :</div>
      <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 15, background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 8, padding: '6px 10px', marginBottom: 8 }}>y = a·x + b ; a = {nbs(defi.aAff, 3)} mL/µg ; b = {nbs(defi.bAff, 3)} mL</div>
      <div style={{ display: 'grid', gap: 8 }}>
        <label style={{ ...lbl, fontWeight: 700 }}>1. C₀ (mg/L) = <input inputMode="decimal" value={defi.txtC0} onChange={ev => { const v = ev.target.value; setDefi(d => ({ ...d, txtC0: v, verifie: false, corr: false })); }} aria-label="Concentration C0 en mg par L" style={{ ...champ, width: 100 }}/>{defi.verifie && <span style={{ marginLeft: 6, color: defi.okC0 ? '#15803d' : '#dc2626', fontWeight: 700 }}>{defi.okC0 ? '✓' : <>✗ <span style={{ fontWeight: 400, fontSize: 13 }}>{diagnostiquer(defi.txtC0, defi.C0aff, { tol: 0.03 })}</span></>}</span>}</label>
        <label style={{ ...lbl, fontWeight: 700 }}>2. Teneur (mg/kg) = <input inputMode="decimal" value={defi.txt} onChange={ev => { const v = ev.target.value; setDefi(d => ({ ...d, txt: v, verifie: false, corr: false })); }} aria-label="Teneur en fluorure en mg par kg" style={{ ...champ, width: 110 }}/>{defi.verifie && <span style={{ marginLeft: 6, color: defi.okT ? '#15803d' : '#dc2626', fontWeight: 700 }}>{defi.okT ? '✓' : <>✗ <span style={{ fontWeight: 400, fontSize: 13 }}>{diagnostiquer(defi.txt, defi.vraiAff ?? defi.vrai, { tol: 0.06 })}</span></>}</span>}</label>
        <div role="radiogroup" aria-label="Contrôle de l’ordonnée à l’origine" style={{ ...lbl }}><strong>3. Le contrôle b ≈ V<sub>tot,i</sub> est-il satisfait (à 10 % près) ?</strong>{defi.verifie && <span style={{ marginLeft: 6, color: defi.okCtrl ? '#15803d' : '#dc2626', fontWeight: 700 }}>{defi.okCtrl ? '✓' : '✗'}</span>}
          {[['oui', 'Oui : le résultat est exploitable'], ['non', 'Non : vérifier la pente S et les mesures avant de conclure']].map(([v, t]) => <label key={v} style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 36 }}><input type="radio" name="ctrlb" checked={defi.ctrl === v} onChange={() => setDefi(d => ({ ...d, ctrl: v, verifie: false, corr: false }))} style={{ width: 18, height: 18 }}/>{t}</label>)}</div>
      </div>
      <IndiceDefi>a = 1/C₀ donc C₀ = 1 ÷ a (1 µg/mL = 1 mg/L). Teneur = C₀ × 0,100 L ÷ masse de pâte en kg. Comparez b à V<sub>tot,i</sub> = 20 mL.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>
      {defi.ok ? '✓ Bravo, c’est juste.' : defi.genre === 'teneur' ? '✗ Au moins une réponse est à revoir (voir les croix).' : '✗ Ce n’est pas la bonne réponse.'}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'diagnostic' ? <>{TXT_CORR[defi.bonne]} (Étalonnage externe : {nb((defi.ppmEtal / defi.teneur - 1) * 100, 0)}{NB}% ; ajouts : {nb((defi.ppmAjouts / defi.teneur - 1) * 100, 0)}{NB}%.)</>
        : <>C₀ = 1 ÷ {nbs(defi.aAff, 3)} = <strong>{nb(defi.C0aff, 2)}{NB}mg/L</strong> ; teneur = {nb(defi.C0aff, 2)} × 0,100 ÷ ({nb(defi.m, 2)} × 10⁻³) = <strong>{nb(defi.vraiAff, 0)}{NB}mg/kg</strong> (à 6 % près). b = {nbs(defi.bAff, 3)}{NB}mL pour V<sub>tot,i</sub> = 20{NB}mL : {defi.controleOk ? 'écart de moins de 10 %, le contrôle est satisfait.' : `écart de ${nb(Math.abs(defi.bAff / 20 - 1) * 100, 0)} % : la pente S utilisée (${nb(defi.Sutil, 1)} mV par décade) est sans doute fausse ; la teneur calculée n’est pas fiable, il faut refaire l’étalonnage.`}</>}
    </div>}
  </div>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Réponse de Nernst</strong> : E = K + S·log[F⁻], avec une pente S constante pendant toute la série (−58,2{NB}mV/décade à 20{NB}°C). La pente réelle vient de l’<strong>étalonnage</strong> du jour ; une pente fausse fausse la droite (l’ordonnée à l’origine le révèle).</li>
      <li><strong>Force ionique et pH fixés</strong> par le tampon TISAB (pH entre 5 et 8) : sans cela, E dépend d’autre chose que de [F⁻].</li>
      <li><strong>Dans la zone linéaire</strong> de l’électrode : au-dessus de la limite de détection, sous la saturation. Les ajouts doivent rester dans cette zone.</li>
      <li><strong>Ajouts de petit volume</strong> par rapport à Vtot,i, avec une dilution corrigée par le calcul (volume variable). Les volumes sont des <strong>volumes cumulés</strong> ; l’étalon doit être bien plus concentré que l’échantillon.</li>
      <li><strong>Erreur de mesure</strong> : l’incertitude sur E (≈ 0,1 à 0,3{NB}mV, soit ≈ 0,4 à 1,2{NB}% de concentration) est supposée aléatoire et indépendante d’un point à l’autre ; la normalité des résidus ne se vérifie pas avec 5 points. r² ne prouve pas la linéarité. La régression est ordinaire (non pondérée), alors que l’erreur sur y augmente avec y : simplification courante, suffisante ici.</li>
      <li><strong>Matrice proportionnelle</strong> : les ajouts ne corrigent que les effets qui agissent de la même façon sur le fluorure de l’échantillon et sur le fluorure ajouté (complexation par exemple). Une espèce que l’électrode ne voit pas (MFP) n’est pas corrigée : elle demande une hydrolyse. Un piégeage par une quantité fixe d’ions (Al³⁺, Fe³⁺) n’est pas proportionnel : il sature quand on ajoute l’étalon et ne serait pas corrigé ; c’est le TISAB qui libère alors F⁻.</li>
      <li><strong>Valeurs fictives</strong> : teneurs, masses, K, bruit et situations de matrice sont inventés pour l’illustration ; ce ne sont pas des résultats de laboratoire.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);

  // ---------- exploration ----------
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Choisissez « Effet de matrice », ajoutez tous les volumes : lequel des deux résultats retrouve l’étiquette ?</li>
        <li>Choisissez « Fluor non détecté (MFP) » puis cochez l’hydrolyse acide : que deviennent les deux résultats ?</li>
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
        <li>Les ajouts corrigent la matrice proportionnelle, pas le fluor non détecté par l’électrode (MFP) : hydrolyse acide sous hotte (HF très dangereux).</li>
      </ul>)}
    </Section>);
  const sectionNotations = (<Section titre="Notations et formules du classeur" ouvert={ouv.notations} onBascule={() => setOuv(o => ({ ...o, notations: !o.notations }))}><NotationsFormules niveau={5}/></Section>);
  const OPT_SIT = [['ok', 'Dentifrice sans perturbation'], ['matrice', 'Effet de matrice (F⁻ piégé)'], ['invisible', 'Fluor non détecté par l’électrode (MFP)']];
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
          <div style={styleBoite}><SvgProtocole compact={etroit} cleAjout={cleAjout} val={{ Cet: '1 000', Vech: '10', Vtampon: '10', Vt: '20', m: nb(masse, 2), Vfiole: '100', Vet: VETS_EX[k - 1], E: Ek[k - 1] }} ions={ionsDe(ratio, f, hydro ? 0 : g)}/>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', fontSize: 13, color: KIT.txt2, marginTop: 4 }}>
              <span><span style={{ color: '#1d4ed8', fontWeight: 800 }}>●</span> F⁻ libre (détecté)</span>
              {f > 0 && <span><span style={{ color: '#ea580c', fontWeight: 800 }}>◉</span> F⁻ piégé par la matrice</span>}
              {g > 0 && !hydro && <span><span style={{ color: '#15803d', fontWeight: 800 }}>▬</span> fluor lié (MFP), non détecté</span>}
            </div></div>
          {(() => {
            const vg = vueG === 'auto' ? (anEx ? 'droite' : 'E') : (!anEx && ['droite', 'comparer'].includes(vueG) ? 'E' : vueG);
            const ONG = [['E', 'E en fonction de Vet', true], ['droite', 'Droite des ajouts', !!anEx], ['etal', 'Étalonnage externe', true], ['comparer', 'Comparer les méthodes', !!anEx]];
            const AIDE = { E: 'Chaque ajout fait baisser E : la courbe n’est pas une droite.', droite: 'Le tableur trace y en fonction de x : la pente donne C₀ = 1/a ; b doit valoir à peu près Vtot,i.', etal: 'Méthode sans ajouts : on lit la concentration de l’échantillon sur la droite d’étalonnage tracée avec des étalons dans l’eau.', comparer: 'Teneurs trouvées par les deux méthodes, comparées à la teneur réelle.' };
            return <div style={styleBoite}>
              <div role="tablist" aria-label="Graphique affiché" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 6 }}>
                {ONG.map(([v, l, dispo]) => <button key={v} role="tab" aria-selected={vg === v} disabled={!dispo} title={dispo ? '' : 'À partir de 3 points'} onClick={() => setVueG(v)} style={{ ...stylePetitBouton(vg === v, '#334155'), minHeight: 36, opacity: dispo ? 1 : 0.45 }}>{l}</button>)}
              </div>
              <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>{AIDE[vg]}</div>
              {vg === 'E' && <div><SceneCourbeE vets={VETS_EX} Es={serie.Es} n={k}/></div>}
              {vg === 'droite' && <><div ref={refDroiteEx}><SceneDroite an={anEx}/></div>
                <div data-equation-droite style={{ fontSize: 15.5, color: KIT.txt, lineHeight: 1.6, marginTop: 6, background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 8, padding: '6px 10px' }}>
                  Équation de la droite : <strong style={{ whiteSpace: 'nowrap' }}>y = {nbs(anEx.a, 4)}·x + {nbs(anEx.b, 4)}</strong>
                  <span style={{ display: 'block', fontSize: 13.5, color: KIT.txt2 }}>Pente a = {nbs(anEx.a, 4)}{NB}mL/µg · ordonnée à l’origine b = {nbs(anEx.b, 4)}{NB}mL · r² = {nb(anEx.r2, 5)}</span>
                </div>
                <ExportAjouts an={anEx} nom="exploration (données simulées)" refGraphe={refDroiteEx}/></>}
              {vg === 'etal' && <div><SceneEtalonnage montreDecade={false} montreVrai echantillon={{ E: serie.Es[0], lu: 10 ** ((serie.Es[0] - M.K_DEF) / M.S_DEF), vrai: M.cLibre({ C0: serie.C0 }) }}/></div>}
              {vg === 'comparer' && <div><SceneBarres teneur={teneur} ppmEtal={ppmEt} ppmAjouts={ppmAj}/></div>}
            </div>;
          })()}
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

  const explorationComplete = (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
      {[['serie', 'Série simulée'], ['donnees', 'Mes données de TP']].map(([v, l]) => <button key={v} onClick={() => setVue(v)} aria-pressed={vue === v} style={stylePetitBouton(vue === v, '#334155')}>{l}</button>)}
    </div>
    {vue === 'serie' ? exploration : <MesDonneesAjouts/>}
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
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Ajouts dosés à volume variable avec une électrode spécifique : doser le fluorure d’un dentifrice</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>On verse de l’étalon <strong>directement dans l’échantillon</strong> et on suit la baisse du potentiel : la pente d’une droite donne la concentration, <strong>même si la matrice du dentifrice perturbe l’électrode</strong>.</div>
      {!enExplore && <div className={`ad-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'diagnostic' ? suiviD : suiviT}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && (defi.genre === 'diagnostic'
            ? <SceneBarres teneur={defi.teneur} ppmEtal={defi.ppmEtal} ppmAjouts={defi.ppmAjouts}/>
            : <SceneDroite an={{ pts: defi.pts, a: defi.aAff, b: defi.bAff }} montreX0={false}/>)}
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
