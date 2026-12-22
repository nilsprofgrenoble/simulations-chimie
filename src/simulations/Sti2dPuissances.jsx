import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, coordSvg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import { nbf, NB } from "./sti1SignauxModele";
import * as M from "./sti2dPuissancesModele";
import { Oscillo } from "./Sti2dAppareils";
import { Appareils, Pince, SchemaBranchement, Courbes, GrapheP, Ligne, voies, BASE, RALENTI,
  SvgCarteEfficace, SvgCarteMoyenne, SvgCarteNegative, SvgCarteApparente, SvgCarteFacteur, SvgCartePertes, SchemaSti2Puis, ORANGE, BLEU, VERT, VIOLET, ROUGE } from "./Sti2dPuissancesScenes";

// ====================================================
// SIM 473 — « Régime sinusoïdal : puissance active, puissance apparente et facteur de puissance » (Tle STI2D, « Énergie électrique »).
//  Capacités et modèle : en-tête de sti2dPuissancesModele.js. Un radiateur soufflant et le moteur d'un lave-linge prennent le même courant.
//  Notations (ordre d'apparition) : U, I (valeurs affichées), u(t), i(t), T, U_max, U_eff, I_eff, p(t), P (W), S (V·A), k, R (Ω, fils).
// ====================================================
const SIM_ID = 473, CLE = 'sti2-puissances-p1';
declarerDefis(SIM_ID, [['lire', 'Lire la puissance active sur p(t)'], ['facteur', 'Calculer un facteur de puissance'], ['choisir', 'Choisir un abonnement d’après S']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const Ux = <>U<sub>max</sub></>, Ue = <>U<sub>eff</sub></>, Ie = <>I<sub>eff</sub></>;
const mS = (l, i) => <msub><mi>{l}</mi><mtext>{i}</mtext></msub>;
const F_UEFF = <Formule>{mS('U', 'eff')}<mo>=</mo><mfrac>{mS('U', 'max')}<msqrt><mn>2</mn></msqrt></mfrac></Formule>;
const F_p = <Formule><mi>p</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mi>u</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>×</mo><mi>i</mi><mo>(</mo><mi>t</mi><mo>)</mo></Formule>;
const F_MOY = <Formule><mi>P</mi><mo>=</mo><mfrac><mrow>{mS('p', 'max')}<mo>+</mo>{mS('p', 'min')}</mrow><mn>2</mn></mfrac></Formule>;
const F_S = <Formule><mi>S</mi><mo>=</mo>{mS('U', 'eff')}<mo>×</mo>{mS('I', 'eff')}</Formule>;
const F_K = <Formule><mi>k</mi><mo>=</mo><mfrac><mi>P</mi><mi>S</mi></mfrac></Formule>;
const F_J = <Formule>{mS('p', 'pertes')}<mo>=</mo><mi>R</mi><mo>×</mo><msubsup><mi>I</mi><mtext>eff</mtext><mn>2</mn></msubsup></Formule>;
const { radiateur: RAD, moteur: MOT } = M.APPAREILS;

// Tableau des 20 instants : colonnes u et i données, colonne p et moyenne révélées ensuite
function Tableur({ calcule }) {
  const tb = M.tableur(MOT);
  const td = { border: `1px solid ${KIT.bord}`, padding: '2px 6px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' };
  return (
    <div style={{ border: `1px solid ${KIT.bord}`, borderRadius: 10, overflow: 'hidden', background: '#fff', maxWidth: 420, margin: '0 auto' }}>
      <div style={{ padding: '6px 10px', fontSize: 13.5, fontWeight: 700, background: '#e8f5e9', color: '#14532d' }}>Tableur : moteur du lave-linge, une période, un point toutes les 1{NB}ms</div>
      <div style={{ maxHeight: 340, overflowY: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 14, color: KIT.txt }}>
          <thead><tr>{['', 'A : t (ms)', 'B : u (V)', 'C : i (A)', 'D : p (W)'].map(h => <th key={h} style={{ ...td, position: 'sticky', top: 0, background: '#f1f5f9', textAlign: 'center' }}>{h}</th>)}</tr></thead>
          <tbody>{tb.lignes.map((l, n) => <tr key={l.t}><th style={{ ...td, background: '#f1f5f9' }}>{n + 2}</th><td style={td}>{l.t}</td><td style={td}>{nbf(l.u, 0)}</td><td style={td}>{nbf(l.i, 2)}</td>
            <td style={{ ...td, color: l.p < 0 ? ROUGE : VERT, fontWeight: 700 }}>{calcule ? nbf(l.p, 0) : ''}</td></tr>)}</tbody>
        </table>
      </div>
      <div style={{ padding: '7px 10px', fontSize: 14.5, fontWeight: 800, color: calcule ? VERT : KIT.txt2, background: '#f8fafc' }}>=MOYENNE(D2:D21) → {calcule ? `${nbf(tb.moyenne, 0)}${NB}W` : '…'}</div>
    </div>);
}

export function SimulationPuissancesSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviL, noterL] = useCompteurDefi(), [suiviF, noterF] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false, comparer: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 0.9);
  const ETAPES = [
    { id: 'compteurs', titre: 'Le même courant, deux compteurs différents',
      texte: <>Dans une buanderie, un radiateur soufflant et le moteur d’un lave-linge. Un multimètre affiche 230{NB}V aux bornes de chacun et 4,0{NB}A dans les fils de chacun. Pourtant le compteur d’énergie du lave-linge tourne <strong>deux fois moins vite</strong>.</>,
      tache: { type: 'qcm', q: 'Que peut-on déjà conclure ?', ordreFixe: true, bonne: 1,
        options: ['Le moteur reçoit un courant plus petit que le radiateur', 'Le produit U × I ne suffit pas à donner la puissance reçue', 'Le compteur du lave-linge est mal réglé et compte mal'],
        expl: 'U et I sont identiques, mais l’énergie comptée chaque seconde ne l’est pas : la puissance reçue ne se réduit pas à U × I. Il faut regarder ce qui se passe à chaque instant.', indice: 'Les deux multimètres affichent les mêmes valeurs.' } },
    { id: 'periode', titre: 'La tension de la prise',
      texte: <>Un professionnel enregistre la tension u(t) avec une sonde adaptée. <strong>Ne branchez jamais un appareil de mesure sur une prise vous-même.</strong> Réglages lus sous l’écran : 100{NB}V et 2{NB}ms par division.</>,
      tache: { type: 'qcm', q: 'Quelles valeurs lit-on sur l’écran ?', ordreFixe: true, bonne: 2,
        options: ['Maximum 230 V, et le motif se répète toutes les 20 ms', 'Maximum 325 V, et le motif se répète toutes les 10 ms', 'Maximum 325 V, et le motif se répète toutes les 20 ms'],
        expl: 'Le sommet est à un peu plus de 3 divisions au-dessus du zéro (325 V), et un motif complet (haut puis bas) occupe 10 divisions : T = 20 ms.', indice: 'Comptez les divisions jusqu’au sommet ; une période contient un sommet et un creux.' } },
    { id: 'efficace', titre: 'Retrouver les 230 V',
      texte: <>Le sommet de u(t) vaut {Ux} = 325{NB}V. Le multimètre affiche la <strong>valeur efficace</strong> {Ue}. Pour une tension sinusoïdale :{F_UEFF}</>,
      tache: { type: 'num', q: 'Valeur efficace U_eff', unite: 'V', vrai: 325 / Math.SQRT2, tol: 0.02, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : U_eff = frac(U_max|sqrt(2)).', 'Application numérique : U_eff = frac(325|1,414) = 230 V.'],
        pieges: [[162.5, 'On divise par √2 (environ 1,414), pas par 2.'], [459.6, 'La valeur efficace est plus petite que la valeur maximale : divisez.']],
        expl: 'U_eff = 230 V : c’est la valeur affichée par le multimètre et écrite sur les appareils.', indice: '√2 vaut environ 1,414.' } },
    { id: 'brancher', titre: 'Voir aussi le courant',
      retenirTitre: 'Valeur efficace', retenir: <><SvgCarteEfficace/>{F_UEFF}<ul style={ULS}><li>Sinusoïde sans composante continue. Le multimètre affiche la valeur efficace.</li></ul></>,
      texte: <>Pour comparer les deux appareils, il faut voir u(t) <strong>et</strong> l’intensité i(t) qui traverse l’appareil. La <strong>pince ampèremétrique</strong> mesure un courant sans couper le fil.</>,
      tache: { type: 'qcm', q: 'Comment relever à la fois u(t) et i(t) ?', ordreFixe: true, bonne: 0,
        options: ['Sonde de tension entre les fils, pince autour d’un seul fil', 'Sonde de tension entre les fils, pince autour des deux fils', 'Pince autour d’un fil, sonde de tension en série avec l’appareil'],
        expl: 'La tension se mesure entre deux points. La pince entoure un seul fil : autour des deux, les courants de sens contraires se compensent et elle mesure zéro.', indice: 'Dans les deux fils, le courant circule en sens opposés au même instant.' } },
    { id: 'radiateur', titre: 'Le radiateur',
      texte: <>Voici u(t) en jaune et i(t) en bleu pour le <strong>radiateur</strong>. La voie 2 est réglée sur 2{NB}A par division.</>,
      tache: { type: 'qcm', q: 'Que remarque-t-on ?', ordreFixe: true, bonne: 2,
        options: ['i(t) change de signe deux fois plus souvent que u(t)', 'i(t) passe par son maximum quand u(t) passe par zéro', 'u(t) et i(t) passent par zéro aux mêmes instants'],
        expl: 'Les deux courbes montent et descendent ensemble : elles sont en phase, sans décalage dans le temps.', indice: 'Regardez les instants où chaque courbe coupe l’axe du milieu.' } },
    { id: 'p', titre: 'La puissance à un instant donné',
      texte: <>La <strong>puissance instantanée</strong> est le produit de la tension et de l’intensité au même instant :{F_p}À t = 5{NB}ms, on lit u = 325{NB}V et i = 5,66{NB}A.</>,
      tache: { type: 'num', q: 'Puissance p à t = 5 ms', unite: 'W', vrai: 1839.5, tol: 0.02, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : p = u × i.', 'Application numérique : p = 325 × 5,66 = 1840 W.'],
        pieges: [[920, 'C’est 230 × 4,0 : utilisez les valeurs lues à 5 ms.'], [57.4, 'Il faut multiplier u par i, pas diviser.']],
        expl: 'p = 1840 W à cet instant. En recommençant à tous les instants, on trace la courbe p(t).', indice: 'Multipliez 325 par 5,66.' } },
    { id: 'P', titre: 'La puissance active',
      texte: <>La courbe p(t) du radiateur oscille entre 0 et 1840{NB}W. L’énergie reçue en une seconde correspond à la <strong>moyenne</strong> de p(t), la <strong>puissance active</strong> P. Pour une telle courbe, qui oscille régulièrement, la moyenne est à mi-chemin entre son maximum et son minimum :{F_MOY}</>,
      tache: { type: 'num', q: 'Puissance active P du radiateur', unite: 'W', vrai: 920, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['p_max = 1840 W et p_min = 0 W.', 'P = frac(1840 + 0|2) = 920 W.'],
        pieges: [[1840, 'C’est la valeur maximale : il faut la moyenne.'], [460, 'Vous avez divisé deux fois par 2.']],
        expl: 'P = 920 W pour le radiateur. Un wattmètre affiche cette valeur.', indice: 'Le minimum vaut 0 et le maximum 1840.' } },
    { id: 'moteur', titre: 'Le moteur du lave-linge',
      retenirTitre: 'Puissance active', retenir: <><SvgCarteMoyenne/>{F_p}<ul style={ULS}><li>La puissance active P est la moyenne de p(t), en watts (W).</li></ul></>,
      texte: <>Même tension, même intensité efficace : {Ie} = 4,0{NB}A. Mais regardez i(t) du moteur, à comparer à celle du radiateur.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui change avec le moteur ?', ordreFixe: true, bonne: 1,
        options: ['i(t) a une amplitude plus faible que pour le radiateur', 'i(t) est décalée dans le temps, en retard sur u(t)', 'i(t) a une période différente de celle de u(t)'],
        expl: 'Les deux courbes ont la même période, mais i(t) passe par zéro 3,3 ms après u(t) : le courant est en retard.', indice: 'Comparez les instants où u(t) et i(t) coupent l’axe en montant.' } },
    { id: 'negative', titre: 'Une puissance négative',
      texte: <>Traçons p(t) = u(t) × i(t) pour le moteur. Les zones <span style={{ color: VERT, fontWeight: 700 }}>vertes</span> sont au-dessus de zéro, les zones <span style={{ color: ROUGE, fontWeight: 700 }}>rouges</span> en dessous : u et i sont alors de signes contraires.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand p(t) est négative ?', ordreFixe: true, bonne: 0,
        options: ['L’appareil renvoie de l’énergie vers le réseau', 'L’appareil fabrique alors de l’énergie électrique', 'Le compteur a mal mesuré le signe de l’intensité'],
        expl: 'Comme en première STI2D, le signe de la puissance indique le sens de l’énergie : négative, elle repart vers le réseau. C’est de l’énergie empruntée puis rendue, pas produite.', indice: 'Pensez à la convention récepteur : que signifie une puissance négative ?' } },
    { id: 'moyenneMoteur', titre: 'La puissance active du moteur',
      retenirTitre: 'Puissance négative', retenir: <><SvgCarteNegative/><ul style={ULS}><li>p(t) &lt; 0 : de l’énergie retourne vers le réseau pendant une partie de la période.</li></ul></>,
      texte: <>La courbe du moteur oscille entre {nbf(-460, 0)}{NB}W et 1380{NB}W. Même méthode qu’avant :{F_MOY}</>,
      tache: { type: 'num', q: 'Puissance active P du moteur', unite: 'W', vrai: 460, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['P = frac(p_max + p_min|2) = frac(1380 + (−460)|2) = 460 W.'],
        pieges: [[920, 'Le minimum est négatif : −460 se retranche.'], [1380, 'C’est la valeur maximale.'], [690, 'Vous avez ignoré la partie négative : ajoutez −460.']],
        expl: 'P = 460 W, deux fois moins que le radiateur : c’est pourquoi le compteur du lave-linge tourne deux fois moins vite.', indice: 'Ajoutez 1380 et −460, puis divisez par 2.' } },
    { id: 'S', titre: 'La puissance apparente',
      texte: <>Le produit des valeurs efficaces s’appelle la <strong>puissance apparente</strong> S. Elle s’exprime en <strong>voltampères</strong> (V·A), pour ne pas la confondre avec des watts :{F_S}Pour le moteur, {Ue} = 230{NB}V et {Ie} = 4,0{NB}A. C’est elle qui sert à <strong>dimensionner</strong> les fils, la prise et le disjoncteur.</>,
      tache: { type: 'num', q: 'Puissance apparente S du moteur', unite: 'V·A', vrai: 920, tol: 0.02, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Formule littérale : S = U_eff × I_eff.', 'Application numérique : S = 230 × 4,0 = 920 V·A.'],
        pieges: [[460, 'C’est la puissance active P, en watts.'], [57.5, 'Il faut multiplier U_eff et I_eff.']],
        expl: 'S = 920 V·A, comme pour le radiateur : les deux appareils demandent les mêmes fils et le même disjoncteur.', indice: 'Multipliez 230 par 4,0.' } },
    { id: 'k', titre: 'Le facteur de puissance',
      retenirTitre: 'Puissance apparente', retenir: <><SvgCarteApparente/>{F_S}<ul style={ULS}><li>S en V·A : elle dimensionne l’installation.</li></ul></>,
      texte: <>Le <strong>facteur de puissance</strong> k compare la puissance active à la puissance apparente :{F_K}Pour le moteur : P = 460{NB}W et S = 920{NB}V·A. k n’a pas d’unité.</>,
      tache: { type: 'num', q: 'Facteur de puissance k du moteur', unite: '', vrai: 0.5, tol: 0.02, cs: 2, affiche: v => nbf(v, 2),
        calcul: () => ['Formule littérale : k = frac(P|S).', 'Application numérique : k = frac(460|920) = 0,50.'],
        pieges: [[2, 'C’est S divisé par P : le facteur de puissance est entre 0 et 1.'], [50, 'k s’écrit sans pourcentage : 0,50.']],
        expl: 'k = 0,50 pour le moteur. Pour le radiateur, k = frac(920|920) = 1,0.', indice: 'Divisez 460 par 920.' } },
    { id: 'tableur', titre: 'Et avec un tableur ?',
      retenirTitre: 'Facteur de puissance', retenir: <><SvgCarteFacteur/>{F_K}<ul style={ULS}><li>Entre 0 et 1, sans unité. k = 1 quand u et i ne sont pas décalées.</li></ul></>,
      texte: <>Un oscilloscope ou un capteur fournit des valeurs de u et de i à intervalles réguliers. Un tableur calcule alors p à chaque instant, puis sa moyenne : c’est P. La colonne D attend sa formule, écrite en D2 puis recopiée vers le bas.{etroit && <div style={{ marginTop: 8 }}><Tableur calcule={!!(guide.reussies && guide.reussies[12])}/></div>}</>,
      tache: { type: 'qcm', q: 'Quelle formule écrire dans la cellule D2 ?', ordreFixe: true, bonne: 2,
        options: ['=B2+C2, puis la somme de la colonne', '=B2*C2/20, puis le maximum de la colonne', '=B2*C2, puis la moyenne de la colonne'],
        expl: 'p = u × i à chaque instant, et P est la moyenne de ces valeurs : on retrouve 460 W, sans lire aucune courbe.', indice: 'La puissance instantanée est le produit u × i.' } },
    { id: 'pertes', titre: 'Et dans la ligne ?',
      texte: <>Deux appareils reçoivent la <strong>même puissance active</strong>, 1840{NB}W, sous 230{NB}V. Le premier a k = 1,0 et appelle 8,0{NB}A ; le second a k = 0,80 et appelle 10{NB}A. Les fils ont une résistance R = 0,50{NB}Ω, où la chaleur perdue vaut :{F_J}</>,
      tache: { type: 'qcm', q: 'Pourquoi le fournisseur préfère-t-il un facteur de puissance élevé ?', ordreFixe: true, bonne: 1,
        options: ['La puissance active est plus grande quand k est faible', 'Pour la même puissance utile, il circule moins de courant', 'La résistance des fils diminue quand le courant est plus petit'],
        expl: 'À P égale, k faible impose un courant plus fort : les pertes R × I² dans les fils montent, de 32 W à 50 W ici.', indice: 'Comparez les intensités pour la même puissance active.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Pertes dans la ligne', retenir: <><SvgCartePertes/>{F_J}<ul style={ULS}><li>À puissance active égale, k faible donne plus de courant, donc plus de pertes.</li></ul></>,
      texte: <>Deux appareils prennent le même courant mais pas la même puissance active :
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '8px 0', fontSize: 14 }}><tbody>
          {[['', 'S (V·A)', 'P (W)', 'k'], ['radiateur', '920', '920', '1,0'], ['moteur', '920', '460', '0,50']].map((l, n) => <tr key={n}>{l.map((v, i) => <td key={i} style={{ border: `1px solid ${KIT.bord}`, padding: '6px 8px', fontWeight: n === 0 || i === 0 ? 700 : 400 }}>{v}</td>)}</tr>)}
        </tbody></table>
        S dimensionne l’installation, P fait tourner le compteur, k dit quelle part de S devient de la puissance active. À vous d’explorer : décalez i(t).</>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);
  const tc = tg;                                                   // horloge commune à l'oscilloscope et à p(t)

  const sceneGuide = () => {
    const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
    const osc = (a, o) => <div key="o"><Courbes a={a} etroit={etroit} tx={tc} {...o}/></div>;
    const graphe = (a, o) => <div key="p"><GrapheP courbes={[{ a }]} etroit={etroit} tx={tc} {...o}/></div>;
    if (idE === 'compteurs') return <Appareils t={tg} etroit={etroit}/>;
    if (idE === 'periode') return pile(osc(RAD, { montrerI: false }));
    if (idE === 'efficace') return pile(osc(RAD, { montrerI: false, reperes: [{ v: 325, nom: 'U max = 325 V', couleur: '#fca5a5' }, ...(reussie ? [{ v: 230, nom: 'U efficace = 230 V', couleur: '#fdba74', dessous: true }] : [])] }));
    if (idE === 'brancher') return pile(<div key="s"><SchemaBranchement sondes={reussie} etroit={etroit}/></div>);
    if (idE === 'radiateur') return pile(!etroit && <div key="a"><Appareils t={tg} montre="radiateur"/></div>, osc(RAD));
    if (idE === 'p') return pile(osc(RAD, reussie ? {} : { calque: ({ X, Y }) => <g stroke="#fff" strokeWidth="2.4" strokeDasharray="5 4"><line x1={X(0.005)} x2={X(0.005)} y1={Y(-400)} y2={Y(400)}/></g> }), reussie && graphe(RAD, { points: [{ t: 0.005, v: 1840, l: '1840 W' }] }));
    if (idE === 'P') return pile(osc(RAD), graphe(RAD, { moyenne: reussie, lignes: [{ v: 1840, c: ORANGE }] }));
    if (idE === 'moteur') return pile(!etroit && <div key="a"><Appareils t={tg} montre="moteur"/></div>, osc(MOT, { retardVu: reussie }));
    if (idE === 'negative') return pile(osc(MOT, { retardVu: true }), graphe(MOT));
    if (idE === 'moyenneMoteur') return pile(graphe(MOT, { moyenne: reussie, lignes: [{ v: 1380, c: ORANGE }, { v: -460, c: ROUGE }] }), reussie && <div key="a"><Appareils t={tg} etroit={etroit}/></div>);
    if (idE === 'S') return pile(<div key="m"><Pince etroit={etroit} mesures={[['U eff', '230 V'], ['I eff', '4,00 A']]}/></div>, !etroit && <div key="a"><Appareils t={tg} montre="moteur"/></div>);
    if (idE === 'k') return pile(graphe(MOT, { moyenne: true }));
    if (idE === 'tableur') return etroit ? null : <Tableur calcule={reussie}/>;
    if (idE === 'pertes') return pile(<div key="l"><Ligne t={tg} etroit={etroit} pertesVues={reussie}/></div>);
    return pile(graphe(MOT, { moyenne: true }), !etroit && <div key="a"><Appareils t={tg}/></div>);
  };

  // ════════════════ EXPLORATION ════════════════
  const [ex, setEx] = useState({ I: 4, retard: MOT.retard }), [touche, setTouche] = useState(false), [comp, setComp] = useState(['radiateur', 'courant']);
  const refO = useRef(null), prise = useRef(false), saisie = useRef(false);
  const tx = useHorloge(enExplore, 'explore', 0.9);
  const poser = o => { setTouche(true); setEx(e => ({ I: Math.min(6, Math.max(1, o.I ?? e.I)), retard: Math.min(0.004, Math.max(0, Math.round((o.retard ?? e.retard) * 10000) / 10000)) })); };
  const Px = M.P(ex), Sx = M.S(ex), kx = M.facteur(ex), ms = ex.retard * 1000;
  const x0o = etroit ? 26 : 30;
  const gestes = {
    onPointerMove: ev => { if (prise.current && refO.current) poser({ retard: (coordSvg(refO.current, ev).X - x0o) / 400 * 0.02 - 0.005 }); },
    onPointerUp: () => { prise.current = false; }, onPointerCancel: () => { prise.current = false; },
    onClick: ev => { if (saisie.current) ev.stopPropagation(); saisie.current = false; },        // sinon, sur téléphone, lâcher la poignée ouvre le plein écran
  };
  const poignee = ({ X, Y }) => { const cx = X(0.005 + ex.retard), cy = Y(ex.I * Math.SQRT2, { cal: 2 }); return (
    <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-poignee="retard" aria-label="Retard de i(t) sur u(t), en millisecondes" aria-valuenow={Number(ms.toFixed(1))} aria-valuemin={0} aria-valuemax={4} aria-valuetext={`${nbf(ms, 1)} ms`}
      onPointerDown={ev => { ev.preventDefault(); refO.current.setPointerCapture?.(ev.pointerId); prise.current = true; saisie.current = true; }}
      onKeyDown={ev => { const d = /Right|Up/.test(ev.key) ? 1 : /Left|Down/.test(ev.key) ? -1 : 0; if (d) { ev.preventDefault(); poser({ retard: ex.retard + d * 0.0001 }); } }}>
      {!touche && <circle cx={cx} cy={cy} r="17" fill="#fb7185" className="fo-pulse" opacity="0.5"/>}
      <circle cx={cx} cy={cy} r="24" fill="transparent"/>
      <circle className="fo-anneau" cx={cx} cy={cy} r="11" fill="#fff" stroke={ROUGE} strokeWidth="3"/>
      <path d={`M${cx - 6},${cy} h12 m-4,-3.5 l4,3.5 l-4,3.5 M${cx - 2},${cy - 3.5} l-4,3.5 l4,3.5`} fill="none" stroke={ROUGE} strokeWidth="2"/></g>); };
  const puce = (nom, val, c) => <div style={{ flex: '1 1 72px', background: '#fff', border: `2px solid ${c}`, borderRadius: 12, padding: '6px 6px', textAlign: 'center' }}>
    <div style={{ fontSize: 13, color: KIT.txt2, fontWeight: 700 }}>{nom}</div><div style={{ fontSize: 19, fontWeight: 800, color: c, whiteSpace: 'nowrap' }}>{val}</div></div>;
  const CHOIX = { radiateur: ['radiateur', RAD], moteur: ['moteur du lave-linge', MOT], courant: ['mon réglage', ex] };
  const colonne = n => { const a = CHOIX[comp[n]][1], k = M.facteur(a), Il = M.courantLigne(M.P_LIGNE, k); return (
    <div key={n} style={{ display: 'grid', gap: 6, alignContent: 'start', minWidth: 0 }}>
      <select aria-label={`Appareil ${n + 1} à comparer`} value={comp[n]} onChange={ev => setComp(c => c.map((v, i) => (i === n ? ev.target.value : v)))} style={{ ...champ, width: '100%' }}>{Object.entries(CHOIX).map(([c, [l]]) => <option key={c} value={c}>{l}</option>)}</select>
      <GrapheP courbes={[{ a }]} etroit={etroit} marge={etroit ? undefined : 0} moyenne yMin={-1500} yMax={3000} grand={1000} fin={250}/>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>S = <strong>{nbf(M.S(a), 0)}{NB}V·A</strong> · P = <strong>{nbf(M.P(a), 0)}{NB}W</strong> · k = <strong>{nbf(k, 2)}</strong><br/>Pour recevoir 1840{NB}W : <strong>{nbf(Il, 1)}{NB}A</strong> dans les fils, pertes <strong style={{ color: ORANGE }}>{nbf(M.pertes(Il), 0)}{NB}W</strong></div>
    </div>); };
  const exploration = (
    <div>
      <div className="sp-ex">
        <div className="sp-col">
          <div><Oscillo svgRef={refO} gestes={gestes} etroit={etroit} marge={etroit ? undefined : 0} maxWidth={540} base={BASE} voies={voies(ex)} spot={(tx / RALENTI * M.T) % M.T} calque={poignee}/></div>
          <div><GrapheP courbes={[{ a: ex }]} etroit={etroit} marge={etroit ? undefined : 0} tx={tx} moyenne yMin={-1500} yMax={3000} grand={1000} fin={250}/></div>
        </div>
        <div className="sp-col">
          <div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>{touche ? 'p(t), sa moyenne, S et k suivent le courant.' : 'Faites glisser la poignée rouge : le courant prend du retard.'}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{puce('retard de i', `${nbf(ms, 1)} ms`, VIOLET)}{puce('S (V·A)', nbf(Sx, 0), ORANGE)}{puce('P (W)', nbf(Px, 0), VERT)}{puce('k', nbf(kx, 2), BLEU)}</div>
          <label style={{ ...lbl, fontWeight: 700 }}>Appareil
            <select value={Math.abs(ex.I - 4) < 0.01 && ex.retard < 0.00005 ? 'radiateur' : Math.abs(ex.I - 4) < 0.01 && Math.abs(ex.retard - MOT.retard) < 0.0001 ? 'moteur' : 'libre'} onChange={ev => { const a = M.APPAREILS[ev.target.value]; if (a) poser({ I: a.I, retard: a.retard }); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>
              <option value="radiateur">radiateur soufflant</option><option value="moteur">moteur du lave-linge</option><option value="libre">réglage libre</option></select></label>
          <label style={{ ...lbl, fontWeight: 700 }}>Intensité efficace {Ie} : {nbf(ex.I, 1)}{NB}A
            <input type="range" min="1" max="6" step="0.5" value={ex.I} onChange={ev => poser({ I: +ev.target.value })} aria-label="Intensité efficace, en ampères" style={{ width: '100%', minHeight: 36 }}/></label>
          {bloc('precis', 'Réglage précis', <label style={{ ...lbl, fontWeight: 700 }}>Retard de i sur u : {nbf(ms, 1)}{NB}ms
            <input type="range" min="0" max="4" step="0.1" value={ms} onChange={ev => poser({ retard: ev.target.value / 1000 })} aria-label="Retard de i(t), en millisecondes" style={{ width: '100%', minHeight: 36 }}/></label>)}
          <div><Appareils t={tx * (0.3 + Px / 920)} montre={kx > 0.95 ? 'radiateur' : 'moteur'} mesures={false}/></div>
          <div style={{ fontSize: 13, color: KIT.txt2, textAlign: 'center' }}>Le disque du compteur tourne selon P, pas selon S.</div>
        </div>
      </div>
      <div style={{ maxWidth: 1100, margin: '10px auto 0' }}>
        {bloc('comparer', 'Comparer deux appareils', <div className="sp-comp">{colonne(0)}{colonne(1)}</div>)}
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('lire'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ d: M.tirageDefi(g), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d;
  const noter = ok => ({ lire: noterL, facteur: noterF, choisir: noterC })[d.genre](ok);
  const tol = d ? { lire: 0.1, facteur: 0.03, choisir: 0 }[d.genre] : 0;
  const pieges = () => d.genre === 'lire' ? [[M.pMax(d.a), 'C’est le maximum de p(t) : la puissance active est sa moyenne.'], [M.S(d.a), 'C’est la puissance apparente S : lisez la moyenne de p(t), à mi-chemin entre le maximum et le minimum.']]
    : [[d.S / d.P, 'C’est S divisé par P : le facteur de puissance est compris entre 0 et 1.'], [d.P / 230, 'Divisez P par la puissance apparente S = U_eff × I_eff, pas par U_eff seule.']];
  const verifier = () => {
    if (d.genre === 'choisir') {
      const v = +defi.rep, ok = v === d.vrai;
      const msg = ok ? `✓ Juste : ${d.vrai} kV·A couvrent S.` : !defi.rep ? 'Choisissez un abonnement.' : v < d.vrai ? (v * 1000 >= d.P ? 'Cet abonnement couvre P, mais pas S : le disjoncteur réagit à la puissance apparente.' : 'Trop petit : calculez la puissance apparente.') : 'Il suffirait d’un abonnement plus petit : cherchez le premier qui couvre S.';
      setDefi(o => ({ ...o, verifie: true, ok, msg })); if (defi.rep) noter(ok); return;
    }
    const v = lireNombre(defi.rep), ok = accepte(v, defi.rep, d.vrai, tol);
    const msg = ok ? `✓ Juste : ${d.genre === 'lire' ? `${nbf(d.vrai, 0)} W` : nbf(d.vrai, 2)}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges(), tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noter(ok);
  };
  const TITRES = { lire: 'Lire P', facteur: 'Calculer k', choisir: 'Choisir l’abonnement' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ lire: 'lire la puissance active', facteur: 'calculer le facteur de puissance', choisir: 'choisir l’abonnement' }[d.genre]}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {d.genre === 'lire' && <>Voici la puissance instantanée p(t) d’un appareil. Quelle est sa <strong>puissance active</strong>, en watts ?</>}
      {d.genre === 'facteur' && <>Sous {Ue} = 230{NB}V, un appareil est traversé par {Ie} = {nbf(d.I, 1)}{NB}A. Un wattmètre affiche P = {nbf(d.P, 0)}{NB}W. Quel est son <strong>facteur de puissance</strong> ?</>}
      {d.genre === 'choisir' && <>Un atelier consomme une puissance active P = {nbf(d.P, 0)}{NB}W avec un facteur de puissance k = {nbf(d.k, 2)}. Le disjoncteur général coupe quand la puissance apparente dépasse l’abonnement. Quel est le <strong>plus petit abonnement</strong> qui convient ?</>}
    </div>
    {d.genre === 'choisir' ? <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{M.ABONNEMENTS.map(a => <button key={a} type="button" aria-pressed={defi.rep === String(a)} onClick={() => setDefi(o => ({ ...o, rep: String(a), verifie: false }))} style={{ ...stylePetitBouton(defi.rep === String(a), VIOLET), minHeight: 44 }}>{a}{NB}kV·A</button>)}</div>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="text" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }}
        onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{d.genre === 'lire' ? `${NB}W` : ''}</label>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{{ lire: <>La moyenne est à mi-chemin entre le maximum et le minimum de la courbe : <Frac haut="maximum + minimum" bas="2"/>. Le minimum peut être négatif.</>,
      facteur: <>S = {Ue} × {Ie}, puis k = <Frac haut="P" bas="S"/>.</>, choisir: <>S = <Frac haut="P" bas="k"/>, en V·A. Puis convertissez en kV·A.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep.trim()} key={defi.msg}>
      {d.genre === 'lire' && <div>Maximum ≈ {nbf(M.pMax(d.a), 0)}{NB}W, minimum ≈ {nbf(M.pMin(d.a), 0)}{NB}W. P = <Frac haut={`${nbf(M.pMax(d.a), 0)} + (${nbf(M.pMin(d.a), 0)})`} bas="2"/> = <strong>{nbf(d.vrai, 0)}{NB}W</strong>.</div>}
      {d.genre === 'facteur' && <div>S = 230 × {nbf(d.I, 1)} = {nbf(d.S, 0)}{NB}V·A. k = <Frac haut={nbf(d.P, 0)} bas={nbf(d.S, 0)}/> = <strong>{nbf(d.vrai, 2)}</strong>.</div>}
      {d.genre === 'choisir' && <div>S = <Frac haut={nbf(d.P, 0)} bas={nbf(d.k, 2)}/> = {nbf(d.S, 0)}{NB}V·A, soit {nbf(d.S / 1000, 1)}{NB}kV·A. Le plus petit abonnement qui convient est <strong>{d.vrai}{NB}kV·A</strong>.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'lire') return <GrapheP courbes={[{ a: d.a }]} etroit={etroit} yMin={-1000} yMax={2500} grand={500} fin={100}/>;
    if (d.genre === 'facteur') return <Pince etroit={etroit} mesures={[['U eff', '230 V'], ['I eff', `${nbf(d.I, 2)} A`], ['P', `${d.P} W`]]}/>;
    return <SchemaSti2Puis titre="Atelier" lignes={[`P = ${d.P} W`, `k = ${nbf(d.k, 2)}`]}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Courbes parfaitement sinusoïdales</strong> : un lave-linge récent, dont le moteur est piloté par de l’électronique, s’en écarte.</li>
      <li><strong>k = 0,50</strong> est choisi volontairement faible, pour bien voir l’effet. Un moteur chargé a souvent un facteur de puissance plus élevé.</li>
      <li><strong>Valeurs inventées</strong> mais réalistes. Le radiateur est pris sans décalage : son petit ventilateur est négligé.</li>
      <li><strong>Fils de résistance constante</strong>, 0,50{NB}Ω au total. La tension aux bornes des appareils reste 230{NB}V.</li>
      <li><strong>Mesures</strong> : faites par un appareil adapté (wattmètre ou pince multifonction pour P, multimètre pour les valeurs efficaces). Aucune manipulation sur le secteur.</li>
      <li><strong>Animation ralentie</strong> : une période de 20{NB}ms dure 6{NB}s à l’écran.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .sp-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .sp-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); } }
        .sp-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .sp-ex { grid-template-columns: minmax(0, 1.3fr) minmax(300px, 1fr); } }
        .sp-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .sp-comp { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .sp-comp { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
        .sp-ex > *, .sp-l1 > *, .sp-comp > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Régime sinusoïdal : puissance active, puissance apparente et facteur de puissance</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un radiateur et un lave-linge prennent le même courant, mais pas la même puissance.</div>
      {!enExplore && <div className="sp-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ lire: suiviL, facteur: suiviF, choisir: suiviC }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Ramenez le retard à zéro : que devient k ? Et la partie rouge de p(t) ?</li>
            <li>Augmentez le retard : S change-t-elle ? Et P ?</li>
            <li>Gardez le retard et doublez {Ie} : que deviennent S, P et k ?</li>
            <li>Comparez le radiateur et le moteur pour recevoir la même puissance : lequel chauffe le plus les fils ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_p}{F_S}{F_K}<ul style={ULS}><li>P est la moyenne de p(t), en watts ; elle donne l’énergie consommée.</li><li>S, en V·A, dimensionne l’installation.</li><li>À P égale, k faible : plus de courant, plus de pertes dans les fils.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
