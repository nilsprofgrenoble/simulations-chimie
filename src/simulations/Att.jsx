import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./attModele";
import { SceneLibre, SceneGuide, GrapheAtt } from "./AttScene";
import { SvgChaineCarte, SvgDivergenceCarte, SvgDecibelCarte, SvgLibreGuideCarte } from "./AttSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 337 — « Propagation libre ou guidée : atténuation » (terminale STL, SPCL, Ondes, séquence 16 : transmission de l’information).
//  Une idée : une information est transportée par une onde dans un canal libre (l’onde diverge : I = P / 4π d²) ou guidé (câble : l’onde est absorbée : A = α L) ;
//  l’atténuation se chiffre en décibels (A = 10 log (Pe / Ps) ; 20 log (Ue / Us)), s’additionne, et permet de comparer les deux canaux.
//  Capacités visées (jamais affichées à l’élève) : distinguer propagation libre et guidée ; identifier la cause principale d’atténuation ; calculer une atténuation en dB et linéique ; exploiter I = P / (4π d²).
//  Modèle : attModele.js. Première des quatre simulations de la séquence 16 (suite : 338 numérique, 339 porteuse, 340 fibre).
// ====================================================
const ROUGE = '#be123c';
const SIM_ID = 337, CLE_GUIDE = 'att-guide-v1';
declarerDefis(SIM_ID, [['portee', 'Trouver la portée maximale d’un émetteur'], ['canal', 'Câble ou propagation libre : quel canal atténue le moins ?']]);
const IDS = ['chaine', 'canal', 'diverg', 'recu', 'db', 'dbamp', 'puiss', 'alpha', 'lmax', 'libredb', 'croise', 'portee', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DC = M.dCroise();
const DEF = {
  chaine: { libre: true, guide: true, d: 60, L: 200 },
  canal: { libre: true, guide: true, d: 150, L: 400 },
  diverg: { libre: true, curs: 'd', d: 40 },
  recu: { libre: true, curs: 'd', d: 40 },
  db: { guide: true, curs: 'L', L: 300 },
  dbamp: { guide: true, curs: 'L', L: 300 },
  puiss: { guide: true, curs: 'L', L: 300 },
  alpha: { guide: true, curs: 'L', L: 80 },
  lmax: { guide: true, curs: 'L', L: 300 },
  libredb: { graphe: true, libre: true, curs: 'd', d: 20, chips: ['alibre'], montre: 'libre' },
  croise: { graphe: true, curs: 'd', d: 100, chips: ['alibre', 'aguide'] },
  portee: { libre: true, lin: true, curs: 'd', d: 100, seuil: true },
  fin: { libre: true, guide: true, graphe: true, d: 300, L: 300 },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}
const fmtD = v => v >= 1000 ? `${nbs(v / 1000, v >= 10000 ? 0 : 2)}${NB}km` : `${Math.round(v)}${NB}m`;

// Panneau de scène partagé par le parcours guidé et l’exploration
function PanneauAtt({ cfg, complet = false }) {
  const [d, setD] = useState(cfg.d ?? 100), [L, setL] = useState(cfg.L ?? 300);
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const lin = !!cfg.lin, Dm = 300;
  const chips = complet ? ['alibre', 'aguide', 'pr'] : (cfg.chips || []);
  const lDist = complet ? d : (cfg.guide && !cfg.libre && !cfg.graphe ? L : d), items = [];
  const Dc = complet ? d : lDist;
  if (chips.includes('alibre')) items.push(['Atténuation en libre', `${nbs(M.attLibre(d), 1)}${NB}dB`, '#0369a1']);
  if (chips.includes('aguide')) items.push(['Atténuation en guidé', `${nbs(M.attGuide(d), 1)}${NB}dB`, '#c2410c']);
  if (chips.includes('pr')) items.push(['Puissance reçue en libre', `${nbs(M.puissanceRecue(M.P_EXPLO, d, M.S_EXPLO) * 1e9, d < 100 ? 0 : 2)}${NB}nW`, '#475569']);
  const aria = { libre: `Un émetteur rayonne des fronts d’onde de plus en plus étalés ; le récepteur est à ${fmtD(d)}.`, guide: `Un câble de ${fmtD(complet ? d : L)} : l’amplitude du signal diminue le long du câble.`, graphe: 'Deux courbes d’atténuation en décibels en fonction de la distance, en échelle logarithmique.' };
  const recoit = cfg.seuil ? M.intensite(2.0, d) >= 5e-6 : null;
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {(cfg.libre || complet) && <SceneLibre d={d} t={lec.t} etroit={etroit} onDrag={cfg.curs === 'd' || complet ? setD : null} echelle={lin ? 'lin' : 'log'} dMax={Dm} recoit={recoit} aria={aria.libre}/>}
      {(cfg.guide || complet) && <div style={{ marginTop: 10 }}><SceneGuide L={complet ? d : L} t={lec.t} etroit={etroit} aria={aria.guide}/></div>}
      {(cfg.graphe || complet) && <div style={{ marginTop: 10 }}><GrapheAtt d={d} etroit={etroit} montre={cfg.montre || 'les-deux'} aria={aria.graphe}/></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      {(cfg.curs === 'd' || complet) && <div style={{ marginTop: 10, maxWidth: 520 }}>
        {lin ? <Curseur id="att-d" label="Distance émetteur – récepteur" min={1} max={Dm} step={1} val={d} onChange={setD} fmt={fmtD}/>
          : <Curseur id="att-d" label="Distance émetteur – récepteur (échelle log)" min={0} max={4} step={0.01} val={Math.log10(Math.max(1, d))} onChange={e => setD(Math.round(Math.pow(10, e)))} fmt={() => fmtD(d)}/>}
      </div>}
      {cfg.curs === 'L' && !complet && <div style={{ marginTop: 10, maxWidth: 520 }}><Curseur id="att-L" label="Longueur du câble" min={10} max={1000} step={10} val={L} onChange={setL} fmt={x => `${x}${NB}m`}/></div>}
      {items.length > 0 && <Chips items={items}/>}
      {complet && <div role="status" aria-live="polite" style={{ maxWidth: 920, margin: '8px auto 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>
        {`À ${fmtD(Dc)} : en libre A = ${nbs(M.attLibre(Dc), 1)} dB (divergence), en guidé A = ${nbs(M.attGuide(Dc), 1)} dB (absorption). `}{Dc < DC ? 'Ici le câble atténue moins.' : 'Ici la propagation libre atténue moins.'}
      </div>}
      {cfg.seuil && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, color: KIT.txt }}>{recoit ? 'Le récepteur reçoit encore le signal.' : 'Le signal est trop faible : le récepteur ne reçoit plus.'}</div>}
    </div>);
}

// ---------- défis ----------
function ScenesPortee({ d, setD, recoit }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneLibre d={d} t={lec.t} etroit={etroit} onDrag={setD} echelle="lin" dMax={300} recoit={recoit} aria={`Un émetteur rayonne des fronts d’onde ; le récepteur est à ${d} mètres.`}/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="att-dd" label="Distance émetteur – récepteur" min={1} max={300} step={1} val={d} onChange={setD} fmt={x => `${x}${NB}m`}/></div>
    </div>);
}

export function SimulationAtt() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviP, noterP] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('portee');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const I3 = M.intensite(2.5, 40) * 1e6, PR = M.puissanceRecue(2.5, 40, 5e-4) * 1e9, A5 = M.attDb(20, 0.5), A6 = M.attDbAmp(9, 3), PS7 = M.psDepuis(5, 13), AL = M.alphaLin(4.8, 80) * 1000, LM = M.lMax(10, 0.1, 0.045), PO = M.portee(3.2, 4e-6);
  const ETAPES = [
    { id: 'chaine', titre: 'La chaîne de transmission',
      texte: <>Pour transmettre une information (une parole, une image, des données), on la <strong>code</strong> en un signal, on l’<strong>émet</strong>, il traverse un <strong>canal</strong>, puis un <strong>récepteur</strong> le capte et le <strong>décode</strong>. Les deux schémas montrent deux canaux possibles : <strong>l’onde se propage librement</strong> dans l’espace, ou <strong>elle est guidée</strong> dans un câble.</>,
      tache: { type: 'qcm', q: 'Quel élément de la chaîne transforme l’information en un signal adapté au canal ?', options: ['le récepteur, qui capte le signal', 'le canal, qui transporte le signal', 'le destinataire, qui reçoit l’information', 'l’émetteur, qui code puis envoie le signal'], bonne: 3,
        expl: 'C’est l’émetteur qui code l’information (par exemple en une suite de 0 et de 1) et qui l’envoie dans le canal. Le récepteur fait l’opération inverse : il capte puis décode.', indice: 'Dans quel sens va la chaîne ? Qui agit en premier, juste après la source ?' } },
    { id: 'canal', titre: 'Libre ou guidée ?',
      retenirTitre: 'À retenir : la chaîne de transmission', retenir: <><SvgChaineCarte/><ul style={ULS}>
        <li>Source, émetteur, <strong>canal</strong>, récepteur, destinataire : l’information est codée avant d’être transmise.</li>
        <li>Canal <strong>libre</strong> : l’onde se propage dans l’espace ; canal <strong>guidé</strong> : câble, fibre.</li></ul></>,
      texte: <>En <strong>propagation libre</strong>, l’onde rayonne dans toutes les directions d’un milieu sans paroi (air, vide). En <strong>propagation guidée</strong>, elle est confinée le long d’un support matériel (paire de fils, câble coaxial, fibre optique).</>,
      tache: { type: 'qcm', q: 'Laquelle de ces situations relève de la propagation libre ?', options: ['un signal capté par une antenne, venant d’un émetteur lointain', 'un signal transporté par une paire de fils torsadés', 'une impulsion lumineuse envoyée dans une fibre optique', 'un signal circulant dans un câble coaxial'], bonne: 0,
        expl: 'Une antenne capte une onde qui s’est propagée dans l’espace : c’est un canal libre. Une paire de fils, un câble coaxial et une fibre sont des supports matériels qui guident l’onde.', indice: 'Y a-t-il un support matériel qui relie l’émetteur au récepteur ?' } },
    { id: 'diverg', titre: 'Pourquoi l’onde libre s’affaiblit',
      texte: <>Une source rayonne la puissance <strong>P = 2,5 W</strong> en onde sphérique dans un milieu qui n’absorbe pas. À la distance d, cette puissance est répartie sur une sphère d’aire <strong>4π d²</strong> : la <strong>puissance surfacique</strong> (intensité) est <strong>I = {avecIndices('frac(P|4π d²)')}</strong>. <strong>Déplacez le récepteur</strong> : les fronts d’onde s’étalent. Ici <strong>d = 40 m</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la puissance surfacique I à 40 m, en µW/m² ? (3 chiffres significatifs)', unite: 'µW/m²', vrai: I3, tol: 0.02, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['I = frac(P|4π d²).', `I = frac(2,5|4π × 40²) = ${nbs(I3 / 1e6, 6)} W/m² = ${nbs(I3, 0)} µW/m².`],
        pieges: [[I3 / 1e6, 'C’est la valeur en W/m² : on demande des µW/m² (× 10⁶).'], [2.5 / (4 * Math.PI * 40) * 1e6, 'Vous avez oublié de mettre la distance au carré : l’aire de la sphère est 4π d².']],
        expl: `I = frac(2,5|4π × 40²) = ${nbs(I3, 0)} µW/m².`, indice: 'Calculez d’abord l’aire de la sphère 4π d² (d en mètres), puis divisez P par cette aire.' } },
    { id: 'recu', titre: 'La puissance reçue',
      texte: <>Un récepteur ne capte que ce qui tombe sur sa <strong>surface sensible S</strong> : la puissance reçue est <strong>P<sub>r</sub> = I × S</strong>. Avec la même source (P = 2,5 W) et le récepteur à 40 m, I = {nbs(I3, 0)} µW/m². Surface du récepteur : <strong>S = 5,0 cm²</strong> (soit 5,0 × 10⁻⁴ m²).</>,
      tache: { type: 'num', q: 'Quelle est la puissance reçue, en nW ? (3 chiffres significatifs)', unite: 'nW', vrai: PR, tol: 0.02, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['P_r = I × S avec S = 5,0 × 10⁻⁴ m².', `P_r = ${nbs(I3 / 1e6, 6)} × 5,0 × 10⁻⁴ = ${nbs(PR, 1)} nW.`],
        pieges: [[I3 * 5, 'Vous avez multiplié par S en cm² sans convertir : 1 cm² = 10⁻⁴ m².'], [PR / 1000, 'Vous avez donné la valeur en µW : on demande des nW (× 1000).']],
        expl: `P_r = I × S = ${nbs(I3 / 1e6, 6)} W/m² × 5,0 × 10⁻⁴ m² = ${nbs(PR, 1)} nW.`, indice: 'Convertissez S en m² avant de multiplier par I en W/m².' } },
    { id: 'db', titre: 'L’atténuation en décibels',
      retenirTitre: 'À retenir : la divergence', retenir: <><SvgDivergenceCarte/><ul style={ULS}>
        <li>Une onde <strong>sphérique</strong> répartit sa puissance sur une sphère d’aire <strong>4π d²</strong> : I = {avecIndices('frac(P|4π d²)')}.</li>
        <li>C’est la <strong>principale cause d’atténuation</strong> en propagation libre, même sans absorption.</li></ul></>,
      texte: <>On exprime l’<strong>atténuation</strong> d’un canal en <strong>décibels (dB)</strong> : <strong>A = 10 log ({avecIndices('frac(P_e|P_s)')})</strong>, avec P<sub>e</sub> la puissance à l’entrée et P<sub>s</sub> la puissance à la sortie. Un signal de <strong>20 mW</strong> entre dans une ligne et en ressort avec <strong>0,50 mW</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’atténuation A de la ligne, en dB ? (3 chiffres significatifs)', unite: 'dB', vrai: A5, tol: 0.02, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['A = 10 log(frac(Pe|Ps)).', `A = 10 log(frac(20|0,50)) = 10 log 40 = ${nbs(A5, 1)} dB.`],
        pieges: [[-A5, 'Le rapport est inversé : la puissance d’entrée est au numérateur, donc A est positive.'], [A5 * 2, 'Vous avez utilisé 20 log : ce facteur est réservé aux amplitudes.']],
        expl: `A = 10 log(frac(20|0,50)) = ${nbs(A5, 1)} dB.`, indice: 'Calculez le rapport frac(Pe|Ps) (les deux en mW), puis appliquez 10 log.' } },
    { id: 'dbamp', titre: 'Avec des amplitudes',
      texte: <>La puissance d’un signal est proportionnelle au <strong>carré de son amplitude</strong> : <strong>A = 10 log ({avecIndices('frac(U_e²|U_s²)')}) = 20 log ({avecIndices('frac(U_e|U_s)')})</strong>. Un signal d’amplitude <strong>9,0 V</strong> à l’entrée d’un câble sort avec <strong>3,0 V</strong>.</>,
      tache: { type: 'num', q: 'Quelle est l’atténuation A, en dB ? (2 chiffres significatifs)', unite: 'dB', vrai: A6, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['A = 20 log(frac(Ue|Us)).', `A = 20 log(frac(9,0|3,0)) = 20 log 3 = ${nbs(A6, 1)} dB.`],
        pieges: [[A6 / 2, 'Vous avez utilisé 10 log avec des amplitudes : pour des amplitudes, le facteur est 20.'], [3, 'C’est le rapport des amplitudes, sans le logarithme.']],
        expl: `A = 20 log(frac(9,0|3,0)) = ${nbs(A6, 1)} dB.`, indice: 'Rapport des amplitudes, logarithme décimal, puis facteur 20.' } },
    { id: 'puiss', titre: 'Retrouver la puissance de sortie',
      retenirTitre: 'À retenir : le décibel', retenir: <><SvgDecibelCarte/><ul style={ULS}>
        <li><strong>A = 10 log ({avecIndices('frac(P_e|P_s)')})</strong> pour des puissances, <strong>20 log ({avecIndices('frac(U_e|U_s)')})</strong> pour des amplitudes.</li>
        <li>Les atténuations en dB <strong>s’additionnent</strong> ; 3 dB correspondent à une puissance divisée par 2.</li></ul></>,
      texte: <>Un signal de puissance <strong>P<sub>e</sub> = 5,0 mW</strong> traverse une ligne qui l’atténue de <strong>A = 13 dB</strong>. En inversant la définition : <strong>P<sub>s</sub> = P<sub>e</sub> × 10<sup>−A/10</sup></strong>.</>,
      tache: { type: 'num', q: 'Quelle est la puissance P_s à la sortie, en mW ? (2 chiffres significatifs)', unite: 'mW', vrai: PS7, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['P_s = P_e × 10^(−A/10).', `P_s = 5,0 × 10^(−1,3) = ${nbs(PS7, 2)} mW.`],
        pieges: [[5 / 13, 'Vous avez divisé par 13 : l’atténuation en dB est un logarithme, il faut utiliser 10^(−A/10).'], [5 * Math.pow(10, 1.3), 'Le signe de l’exposant est inversé : la puissance diminue.']],
        expl: `P_s = 5,0 × 10^(−1,3) = ${nbs(PS7, 2)} mW.`, indice: 'Calculez 10^(−13/10) avec la calculatrice puis multipliez par 5,0 mW.' } },
    { id: 'alpha', titre: 'Propagation guidée : atténuation linéique',
      texte: <>Dans un câble, l’onde ne diverge pas, mais le milieu <strong>absorbe</strong> : l’atténuation augmente avec la longueur et on la caractérise par l’<strong>atténuation linéique α = {avecIndices('frac(A|L)')}</strong> (en dB/m ou dB/km). Un câble de <strong>80 m</strong> atténue le signal de <strong>4,8 dB</strong>. <strong>Changez la longueur</strong> : l’amplitude diminue le long du câble.</>,
      tache: { type: 'num', q: 'Quelle est l’atténuation linéique α du câble, en dB/km ? (2 chiffres significatifs)', unite: 'dB/km', vrai: AL, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['α = frac(A|L), puis conversion en dB/km.', `α = frac(4,8|80) = 0,060 dB/m = ${nbs(AL, 0)} dB/km.`],
        pieges: [[0.06, 'C’est la valeur en dB/m : 1 km = 1000 m, d’où 60 dB/km.'], [4.8 * 80 / 1000, 'Vous avez multiplié A par L : l’atténuation linéique est un quotient.']],
        expl: `α = frac(4,8|80) = 0,060 dB/m = ${nbs(AL, 0)} dB/km.`, indice: 'Divisez l’atténuation (dB) par la longueur (m), puis convertissez les mètres en kilomètres.' } },
    { id: 'lmax', titre: 'Longueur maximale d’une ligne',
      texte: <>Une ligne a une atténuation linéique de <strong>45 dB/km</strong>. Le signal entre avec <strong>10 mW</strong> et le récepteur exige au moins <strong>0,10 mW</strong> à la sortie. On cherche la longueur maximale : d’abord l’atténuation admissible A = 10 log ({avecIndices('frac(P_e|P_s,min)')}), puis <strong>L<sub>max</sub> = {avecIndices('frac(A|α)')}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la longueur maximale L_max de la ligne, en m ? (3 chiffres significatifs)', unite: 'm', vrai: LM, tol: 0.02, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['A = 10 log(frac(10|0,10)) = 10 log 100 = 20 dB.', `L_max = frac(A|α) = frac(20|45) = ${nbs(LM / 1000, 3)} km = ${nbs(LM, 0)} m.`],
        pieges: [[20 / 45, 'C’est la valeur en km : on demande des mètres (× 1000).'], [100 / 45 * 1000, 'Vous avez pris le rapport 100 au lieu de son logarithme : A = 10 log 100 = 20 dB.']],
        expl: `A = 10 log 100 = 20 dB, donc L_max = frac(20|45) = ${nbs(LM / 1000, 3)} km = ${nbs(LM, 0)} m.`, indice: 'Calculez A en dB avec 10 log, divisez par α, puis passez des km aux m.' } },
    { id: 'libredb', titre: 'Libre : +6 dB à chaque doublement',
      texte: <>En propagation libre, A = 10 log ({avecIndices('frac(P_e|P_r)')}) augmente avec la distance : <strong>déplacez le récepteur</strong> et suivez l’atténuation (courbe bleue, échelle logarithmique de la distance). Notez A pour <strong>10 m</strong>, <strong>20 m</strong> puis <strong>40 m</strong>.</>,
      tache: { type: 'qcm', q: 'Chaque fois que la distance double, l’atténuation en propagation libre augmente d’environ…', options: ['3 dB', '6 dB', '12 dB', 'elle double'], bonne: 1,
        expl: 'La puissance reçue est divisée par 4 quand d double : A augmente de 10 log 4 ≈ 6 dB. Sur l’axe logarithmique, la courbe est une droite : +20 dB par décade (distance × 10).', indice: 'Relevez A à 10 m, 20 m, 40 m : quel est l’écart entre deux valeurs successives ?' } },
    { id: 'croise', titre: 'Câble ou propagation libre ?',
      texte: <>En propagation guidée, A = α L est <strong>proportionnelle à la longueur</strong> (courbe orange) ; en libre, elle croît beaucoup plus lentement. Câble : <strong>α = 50 dB/km</strong> ; récepteur libre : surface 4,0 cm², émetteur de 0,20 W. <strong>Déplacez le repère</strong> : à courte distance un canal atténue moins, au-delà de la distance de croisement (cercle noir) c’est l’autre.</>,
      tache: { type: 'num', q: 'À partir de quelle distance, en km, la propagation libre atténue-t-elle moins que le câble ? (lecture du graphique)', unite: 'km', vrai: DC / 1000, tol: 0.2, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['On cherche la distance où A_libre = A_guidé : on la lit à l’intersection des deux courbes.', `L’intersection est à environ ${nbs(DC / 1000, 1)} km.`],
        pieges: [[DC, 'C’est la valeur en m : on demande des km.']],
        expl: `Les deux courbes se coupent vers ${nbs(DC / 1000, 1)} km : en dessous, le câble atténue moins ; au-delà, c’est la propagation libre, car l’atténuation du câble croît proportionnellement à sa longueur.`, indice: 'Lisez la distance en abscisse (échelle logarithmique) au point d’intersection des courbes.' } },
    { id: 'portee', titre: 'La portée d’un émetteur',
      retenirTitre: 'À retenir : libre ou guidé', retenir: <><SvgLibreGuideCarte/><ul style={ULS}>
        <li>Libre : atténuation par <strong>divergence</strong>, +6 dB à chaque doublement de la distance.</li>
        <li>Guidé : atténuation par <strong>absorption</strong>, proportionnelle à la longueur : <strong>A = α L</strong>.</li></ul></>,
      texte: <>Un récepteur détecte le signal tant que la puissance surfacique dépasse un seuil <strong>I<sub>min</sub> = 4,0 µW/m²</strong>. L’émetteur rayonne <strong>P = 3,2 W</strong> en onde sphérique. À la distance limite (la portée), <strong>I = I<sub>min</sub></strong>, donc <strong>{avecIndices('frac(P|4π d²)')} = I<sub>min</sub></strong>.</>,
      tache: { type: 'num', q: 'Quelle est la portée de l’émetteur, en m ? (3 chiffres significatifs)', unite: 'm', vrai: PO, tol: 0.02, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['d = √(frac(P|4π I_min)).', `d = √(frac(3,2|4π × 4,0 × 10⁻⁶)) = ${nbs(PO, 0)} m.`],
        pieges: [[PO * PO, 'Vous avez oublié la racine carrée : on isole d², puis on prend la racine.'], [3.2 / (4 * Math.PI * 4e-6) , 'Vous avez oublié la racine : 4π d² = frac(P|I_min) donne d² avant d.']],
        expl: `d = √(frac(3,2|4π × 4,0 × 10⁻⁶)) = ${nbs(PO, 0)} m.`, indice: 'Isolez d² = frac(P|4π I_min), puis prenez la racine carrée (I_min en W/m²).' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez distinguer propagation libre et guidée, expliquer leur principale cause d’atténuation (divergence, absorption), calculer une atténuation en décibels et linéique, et comparer les deux canaux. Suite : le signal numérique, la porteuse et la fibre optique. Explorez librement ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'portee') setDefi({ genre: 'portee', d: M.tirageDefiPortee(), x: 100, rep: '', verifie: false, corr: false });
    else setDefi({ genre: 'canal', d: M.tirageDefiCanal(), rep: null, verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierP = () => { const r = M.diagDefiPortee(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterP(r.ok); };
  const verifierC = () => { if (!defi.rep) return; const r = M.diagDefiCanal(defi.d, defi.rep); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterC(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre, off = false, idV) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id={idV} onClick={verifier} disabled={off} style={{ ...styleBouton(true, '#15803d'), opacity: off ? 0.5 : 1 }}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'portee') {
      const I = M.intensite(d.P, defi.x), recoit = I >= d.Imin;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : la portée d’un émetteur</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Un émetteur de puissance <strong>P = {nbs(d.P, d.P < 1 ? 1 : 1)}{NB}W</strong> rayonne en onde sphérique dans un milieu qui n’absorbe pas. Un récepteur détecte le signal tant que la puissance surfacique est au moins <strong>I<sub>min</sub> = {nbs(d.Imin * 1e6, 0)}{NB}µW/m²</strong>. Quelle est la <strong>distance maximale</strong> (portée) ? Déplacez le récepteur pour vérifier, puis donnez la valeur.</div>
        <ScenesPortee key={d.cle} d={defi.x} setD={x => modifie({ x })} recoit={recoit}/>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>
          <label>portée = <input value={defi.rep} aria-label="Portée en mètres" inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('att-verif')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/> m</label>
        </div>
        <IndiceDefi cache={false}>À la portée, I = I_min : {avecIndices('frac(P|4π d²)')} = I_min, donc d = √({avecIndices('frac(P|4π I_min)')}). Pensez à convertir I_min en W/m².</IndiceDefi>
        {boutonsDefi(verifierP, 'portee', false, 'att-verif')}
        {retour(defi.ok, `✓ Correct : portée ≈ ${nbs(d.dmax, 0)} m.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`d = √(frac(${nbs(d.P, 1)}|4π × ${nbs(d.Imin * 1e6, 0)} × 10⁻⁶)) = `}<strong>{nbs(d.dmax, 0)}{NB}m</strong>.</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : câble ou propagation libre ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>On veut relier un émetteur et un récepteur distants de <strong>{d.D >= 1000 ? `${nbs(d.D / 1000, 2)}${NB}km` : `${d.D}${NB}m`}</strong>. Un câble a l’atténuation linéique <strong>α = {nbs(d.alpha * 1000, 0)}{NB}dB/km</strong> ; en propagation libre, le récepteur a une surface de <strong>{nbs(d.S * 1e4, 0)}{NB}cm²</strong> (onde sphérique, sans absorption : A = 10 log(4π {avecIndices('frac(d²|S)')})). Quel canal atténue le <strong>moins</strong> ?</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[['guide', 'Le câble (guidé)'], ['libre', 'La propagation libre']].map(([k, l]) => <button key={k} onClick={() => modifie({ rep: k })} aria-pressed={defi.rep === k} style={stylePetitBouton(defi.rep === k, ROUGE)}>{l}</button>)}
      </div>
      <IndiceDefi cache={false}>Calculez A_guidé = α × L et A_libre = 10 log({avecIndices('frac(4π d²|S)')}) (d et S en m et m²), puis comparez : le plus petit atténue le moins.</IndiceDefi>
      {boutonsDefi(verifierC, 'canal', !defi.rep)}
      {retour(defi.ok, `✓ Correct : A libre = ${nbs(d.aLibre, 1)} dB, A guidé = ${nbs(d.aGuide, 1)} dB.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`A libre = 10 log(frac(4π × ${d.D}²|${nbs(d.S, 4)})) = `}<strong>{nbs(d.aLibre, 1)}{NB}dB</strong> ; A guidé = {nbs(d.alpha * 1000, 0)} dB/km × {nbs(d.D / 1000, 2)} km = <strong>{nbs(d.aGuide, 1)}{NB}dB</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Propagation libre</strong> : onde sphérique, source ponctuelle et isotrope, milieu qui n’absorbe pas : I = {avecIndices('frac(P|4π d²)')}. Les antennes réelles sont souvent directives (elles concentrent la puissance) : les atténuations réelles sont plus faibles dans la direction visée.</li>
      <li><strong>Propagation guidée</strong> : on néglige la divergence ; l’atténuation en dB est proportionnelle à la longueur (A = α L), avec α constante, ce qui suppose un câble homogène et une fréquence donnée (α dépend de la fréquence).</li>
      <li><strong>Décibel</strong> : A = 10 log ({avecIndices('frac(Pe|Ps)')}), ou 20 log ({avecIndices('frac(Ue|Us)')}) si la puissance est proportionnelle au carré de l’amplitude (charge constante).</li>
      <li><strong>Valeurs choisies pour la simulation</strong> : émetteur de 0,20 W, récepteur de 4,0 cm² et câble à 50 dB/km pour l’exploration et la comparaison ; elles fixent la distance de croisement (environ 2,2 km) mais ne représentent pas un matériel précis.</li>
      <li><strong>Comparaison libre / guidé</strong> : le croisement des courbes dépend de ces valeurs (surface du récepteur, α) ; avec une fibre optique, beaucoup moins atténuante, le résultat serait différent (voir la simulation sur la fibre).</li>
      <li><strong>Défis</strong> : on accepte la portée à 10 % près ; pour le choix du canal, les deux atténuations diffèrent de plus de 6 dB.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Placez le récepteur à 10 m puis à 20 m, à 100 m puis à 200 m : de combien l’atténuation en libre augmente-t-elle à chaque doublement ?</li>
        <li>Le câble atténue-t-il plus ou moins que l’air à 100 m ? à 10 km ?</li>
        <li>Vers quelle distance les deux atténuations sont-elles égales ? Que se passerait-il avec un câble moins absorbant ?</li>
        <li>À 1 km, quelle puissance reçoit le récepteur libre ? Est-ce suffisant pour un récepteur qui exige 1 nW ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Libre : l’onde diverge, I = {avecIndices('frac(P|4π d²)')} ; guidé : l’onde est absorbée, A = α L.</li>
        <li>Atténuation en dB : A = 10 log ({avecIndices('frac(Pe|Ps)')}) = 20 log ({avecIndices('frac(Ue|Us)')}) ; les atténuations en dB s’additionnent.</li>
        <li>En libre, A augmente de 6 dB à chaque doublement de la distance ; en guidé, elle est proportionnelle à la longueur : les deux courbes se croisent.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .att-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .att-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .att-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .att-in { animation: att-fondu 0.35s ease-out; } @keyframes att-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Propagation libre ou guidée : atténuation</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi un signal s’affaiblit-il, et comment comparer un câble à une propagation dans l’espace ?</div>
      {!enExplore && <div className={`att-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'portee' ? suiviP : suiviC}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['portee', 'Portée d’un émetteur'], ['canal', 'Quel canal choisir ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="att-in" key="scene"><PanneauAtt key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauAtt cfg={{ d: 300 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
