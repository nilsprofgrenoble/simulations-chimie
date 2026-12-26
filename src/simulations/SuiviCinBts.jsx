import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, useLecture, Seg } from "./exploAnim";
import * as M from "./bcinModele";
import { PariDessine } from "../PariDessine";
import { analyserPariCinetique } from "../pariModele";
import { Reacteur, VuDePres, GrapheC, GrapheArr, Equation, SvgTechnique, SvgDegenerescence, SvgOrdre1, SvgLoiVitesse, SvgChocs, SvgArrhenius } from "./BcinScenes";

// ====================================================
// SIM 446 — « Suivi cinétique : loi de vitesse, constante de vitesse et loi d’Arrhenius » (BTS Métiers de la chimie, Synthèse, chapitre « Cinétique et thermodynamique »).
//  Référentiel, « Aspects cinétiques » (texte exact) : notions « Suivi cinétique d’une transformation » ; « Facteurs cinétiques : température, concentration,
//  catalyseur, solvant » ; « Vitesse volumique de réaction » ; « Loi de vitesse : constante de vitesse, énergie d’activation » ; « Loi d’Arrhénius ».
//  Capacités : « Choisir une technique d’analyse pour suivre l’évolution temporelle d’une transformation chimique et estimer la durée d’une synthèse. » ;
//  « Choisir le(s) paramètre(s) qui permet(tent) d'améliorer la cinétique d'une transformation. » ; « Exploiter une loi de vitesse afin de prévoir les
//  paramètres d’influence sur la cinétique d’une transformation. » ; « Relier la vitesse d’une réaction à la fréquence des chocs efficaces entre les entités
//  chimiques au niveau microscopique. »
//  Ne refait ni la catalyse (443) ni le contrôle cinétique ou thermodynamique (94) ; plus poussée que la TSTL 377 (ordre 0 ou 1 d’un seul réactif) :
//  loi de vitesse à deux réactifs, dégénérescence de l’ordre, constante en L·mol⁻¹·s⁻¹, durée de synthèse, Arrhenius.
//  Notations : [E] (ester), [HO⁻], v (vitesse volumique), k (constante de vitesse), k′ (constante apparente), t½, σ (conductivité), T (kelvins), θ (°C), Eₐ, R.
// ====================================================
const NB = M.NB, nb = M.nbf, cs = M.cs;
const SIM_ID = 446, CLE = 'bcin-guide-v1', DUREE = 14;
declarerDefis(SIM_ID, [['loi', 'Loi de vitesse : constante ou durée de synthèse'], ['arr', 'Énergie d’activation par la loi d’Arrhenius']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1', GRIS2 = '#94a3b8';
const reduitMvt = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const { a: A0, b: B0 } = M.PARC;
const K0 = M.parcK(), T12 = M.parcT12(), KP = M.LN2 / T12, KCALC = KP / A0;
const ARR = [15, 25, 35, 45].map(T => ({ T, k: Number(M.kDe(T).toPrecision(3)) }));
const EA_PARC = -M.droite(ARR.map(p => ({ x: 1 / M.kelvin(p.T), y: Math.log(p.k) }))).p * M.R / 1000;
const NE = { 0.025: 7, 0.05: 10, 0.1: 14, 0.2: 20 }, NHO = { 0.005: 5, 0.01: 8 };
const tFinDe = (a, b, k) => Math.min(3000, Math.ceil(5.5 * M.tDemi(a, b, k) / 10) * 10);

// ---------- pari dessiné : [HO⁻] (mmol/L) au cours du temps ----------
const hoPari = t => M.ho(A0, B0, K0, t) * 1000;
const TXT_PARI = {
  depart: ['Le départ', { juste: 'La courbe part de 5,0 mmol/L.', haut: 'à t = 0, [HO⁻] vaut 5,0 mmol/L.', bas: 'à t = 0, [HO⁻] vaut 5,0 mmol/L.' }],
  allure: ['L’allure', { juste: '[HO⁻] diminue vite au début, puis de plus en plus lentement.', droite: '[HO⁻] ne diminue pas régulièrement : la baisse est rapide au début, puis de plus en plus lente.', inverse: 'c’est l’inverse : la baisse est la plus rapide au début, puis elle ralentit.', monte: 'les ions HO⁻ sont consommés : leur concentration diminue.' }],
  fin: ['La fin', { juste: 'Presque tous les ions HO⁻ finissent par réagir.', haut: 'les ions HO⁻ sont le réactif limitant : leur concentration finit proche de zéro.' }],
};
const retoursPari = t => analyserPariCinetique(t, { c0: 5, xMax: 400 }).map(c => ({ cle: c.cle, ok: c.ok, titre: TXT_PARI[c.cle][0], txt: TXT_PARI[c.cle][1][c.code] }));

function DemoReacteur({ a = A0, b = B0, T = 25, etroit, avecVu = false }) {
  const L = useLecture(DUREE, true), k = M.kDe(T), tFin = tFinDe(a, b, k), t = L.t / DUREE * tFin;
  return (<div style={{ display: 'grid', gap: 8 }}>
    {avecVu ? <VuDePres nE={NE[a] || 12} nHO={NHO[b] || 5} reste={M.ho(a, b, k, t) / b} actif={L.t > 0} T={T} etroit={etroit}/>
      : <><Reacteur T={T} sig={M.sigma(a, b, k, t)} t={t} ta={L.t} etroit={etroit}/>{!etroit && <GrapheC courbes={[{ a, b, k }]} tMax={tFin} t={t} etroit={etroit}/>}</>}
    <div style={{ display: 'flex', justifyContent: 'center' }}>{L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={stylePetitBouton(false)}><Pic n="pause"/>Pause</button>
      : <button type="button" onClick={L.demarrer} style={stylePetitBouton(true, BLEU)}>{L.fin ? '↻ Rejouer' : '▶ Verser la soude et suivre'}</button>}</div>
  </div>);
}

// Ce pari, décrit une seule fois : utilisé par le parcours et par le pari en direct (src/pariListe.js).
export const PARI = {  // eslint-disable-line react-refresh/only-export-components
  cle: CLE + '-pari',
  xMax: 400,
  yMax: 6,
  pasX: 100,
  pasY: 1,
  unX: 's',
  nomY: '[HO⁻]',
  unY: 'mmol/L',
  nomX: 'temps (s)',
  reference: hoPari,
  retours: retoursPari,
  libelleLancer: 'Lancer le suivi',
  nomReference: 'les mesures',
  lecture: (t, y) => `${nb(t, 0)}${NB}s · ${nb(y, 1)}${NB}mmol/L`,
  conclusion: 'La forme de cette courbe renseigne sur la loi de vitesse : c’est la suite du parcours.',
  indice: <>Combien d’ions HO⁻ au départ ? Sont-ils consommés ou formés ? La réaction va-t-elle aussi vite quand il en reste peu ?</>,
};

export function SimulationSuiviCinBts() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviL, noterL] = useCompteurDefi(), [suiviA, noterA] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [pari, setPari] = useEtatPersistant(CLE + '-pari', { t: null, revele: false });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'technique', titre: 'Choisir une technique de suivi',
      texte: <>On veut suivre la <strong>saponification</strong> de l’éthanoate d’éthyle (un ester, noté E) par la soude, dans l’eau, à 25{NB}°C. Toutes les espèces sont <strong>incolores</strong> ; aucun gaz ne se forme. Des ions hydroxyde HO<sup>−</sup> sont consommés et des ions éthanoate CH<sub>3</sub>COO<sup>−</sup> se forment ; les ions sodium Na<sup>+</sup> ne réagissent pas.</>,
      tache: { type: 'qcm', q: 'Quelle technique permet de suivre la réaction en continu ?', ordreFixe: true, bonne: 2,
        options: ['La spectrophotométrie dans le visible', 'La mesure du volume de gaz dégagé', 'La conductimétrie', 'La pesée du bécher au cours du temps'],
        expl: 'Rien n’absorbe dans le visible, aucun gaz ne se dégage et la masse se conserve. En revanche, les ions HO⁻, très conducteurs, sont remplacés par des ions éthanoate, beaucoup moins conducteurs : la conductivité σ diminue au fil de la réaction. Une cellule de conductimétrie plongée dans le bécher la suit en continu.',
        indice: 'Repérez ce qui change dans la solution : une couleur, un gaz, une masse, ou des ions ?' } },
    { id: 'exces', titre: 'Mettre l’ester en grand excès',
      retenirTitre: 'Choisir une technique de suivi', retenir: <><SvgTechnique/><ul style={ULS}><li>On suit une grandeur qui varie avec l’avancement, mesurée en continu sans perturber le mélange.</li><li>Sinon : prélèvements, trempe, puis titrage ou chromatographie.</li></ul></>,
      texte: <>Le conductimètre mesure σ ; on en déduit [HO<sup>−</sup>] à chaque instant (σ varie de façon affine avec [HO<sup>−</sup>]). La loi de vitesse est v = k·[E]·[HO<sup>−</sup>], où v est la <strong>vitesse volumique de réaction</strong> (en mol·L<sup>−1</sup>·s<sup>−1</sup>) et k la <strong>constante de vitesse</strong>. On mélange [E]<sub>0</sub> = 0,100{NB}mol/L d’ester et [HO<sup>−</sup>]<sub>0</sub> = 5,0{NB}mmol/L d’ions hydroxyde : l’ester est 20 fois plus concentré.</>,
      tache: { type: 'qcm', q: 'Pourquoi mettre l’ester en si grand excès ?', ordreFixe: true, bonne: 1,
        options: ['Pour que l’ester soit le réactif limitant', '[E] reste quasi constante : v ne dépend que de [HO⁻]', 'Pour que la conductivité de départ soit bien plus grande', 'Pour ralentir la réaction et mesurer plus facilement'],
        expl: 'Quand tous les ions HO⁻ ont réagi, [E] n’a baissé que de 5 % : on peut la considérer constante, égale à [E]₀. Alors v = k·[E]·[HO⁻] ≈ k′·[HO⁻] avec k′ = k·[E]₀, la constante apparente : c’est la dégénérescence de l’ordre. L’ester, neutre, ne conduit pas le courant ; le réactif limitant est HO⁻.',
        indice: 'Que devient [E] quand tous les ions HO⁻ ont réagi ? De combien a-t-elle baissé ?' } },
    { id: 'pari', titre: 'Votre pari sur la courbe',
      texte: <>On suit la saponification à 25{NB}°C avec [E]<sub>0</sub> = 0,100{NB}mol/L (grand excès) et [HO<sup>−</sup>]<sub>0</sub> = 5,0{NB}mmol/L. Avant de voir les mesures, <strong>dessinez</strong> la concentration [HO<sup>−</sup>] que vous prévoyez pendant 400{NB}s.</>,
      tache: { type: 'action', ok: !!pari.revele, consigne: pari.revele ? '✓ Votre pari est comparé aux mesures.' : 'Tracez votre pari sur le graphique, puis lancez le suivi' } },
    { id: 't12', titre: 'Lire le temps de demi-réaction',
      retenirTitre: 'Dégénérescence de l’ordre', retenir: <><SvgDegenerescence/><ul style={ULS}><li>Un réactif en grand excès garde une concentration presque constante.</li><li>La loi de vitesse ne fait plus apparaître que l’autre réactif, avec une constante apparente k′.</li></ul></>,
      texte: <>Voici [HO<sup>−</sup>] en fonction du temps, déduite de la conductivité ([E]<sub>0</sub> = 0,100{NB}mol/L ; [HO<sup>−</sup>]<sub>0</sub> = 5,0{NB}mmol/L ; 25{NB}°C). Le <strong>temps de demi-réaction t½</strong> est la durée au bout de laquelle la moitié du réactif limitant a été consommée.</>,
      tache: { type: 'num', q: 'Quel est le temps de demi-réaction t½ ? (lecture sur la courbe, en s)', unite: 's', vrai: T12, tol: 0.08, affiche: v => nb(v, 0), cs: 2, carnet: 't½ (essai 1)',
        calcul: ['On cherche la date où [HO⁻] = [HO⁻]₀ / 2 = 2,5 mmol/L.', 'Lecture : t½ ≈ 64 s (à quelques secondes près).'],
        pieges: [[2.5, '2,5 mmol/L est la concentration moitié : lisez la date correspondante sur l’axe du temps.', 0.02], [T12 * 2, 'C’est la date où il reste un quart des ions HO⁻ : cherchez la moitié.', 0.06]],
        expl: 'La courbe passe par 2,5 mmol/L (la moitié de 5,0) vers t ≈ 64 s : t½ ≈ 64 s.', indice: 'Partez de 2,5 mmol/L sur l’axe vertical, allez jusqu’à la courbe, puis descendez sur l’axe du temps.' } },
    { id: 'ordre', titre: 'Tester une loi d’ordre 1',
      texte: <>On trace ln([HO<sup>−</sup>] / [HO<sup>−</sup>]<sub>0</sub>) en fonction du temps avec les mêmes mesures. Si la vitesse est proportionnelle à [HO<sup>−</sup>] (ordre 1), alors [HO<sup>−</sup>] = [HO<sup>−</sup>]<sub>0</sub>·exp(−k′·t) et ce tracé est une droite passant par l’origine, de pente −k′.</>,
      tache: { type: 'qcm', q: 'Que conclure de ce tracé ?', ordreFixe: true, bonne: 3,
        options: ['La vitesse est constante : ordre 0 par rapport à HO⁻', 'La réaction s’arrête avant d’avoir consommé tous les ions HO⁻', 'La vitesse est proportionnelle au carré de [HO⁻]', 'Droite : v est bien proportionnelle à [HO⁻] (ordre 1)'],
        expl: 'Les points sont alignés sur une droite qui passe par l’origine : la loi d’ordre 1 par rapport à HO⁻ (en présence d’un grand excès d’ester) est vérifiée. Pour un ordre 0, c’est [HO⁻] = f(t) qui serait une droite.',
        indice: 'Quelle forme doit avoir ce tracé si la vitesse est proportionnelle à [HO⁻] ?' } },
    { id: 'kapp', titre: 'La constante apparente k′',
      texte: <>Pour une loi d’ordre 1, t½ ne dépend pas de la concentration de départ, et
        <Formule><msub><mi>t</mi><mn>½</mn></msub><mo>=</mo><mfrac><mrow><mi>ln</mi><mn>2</mn></mrow><mrow><mi>k</mi><mo>′</mo></mrow></mfrac></Formule>
        Reprenez le temps de demi-réaction lu sur la courbe : t½ ≈ 64{NB}s.</>,
      tache: { type: 'num', q: 'Quelle est la constante apparente k′ ? (en s⁻¹)', unite: 's⁻¹', vrai: KP, tol: 0.05, affiche: v => cs(v, 2), cs: 2, carnet: 'k′ (essai 1)',
        calcul: ['k′ = frac(ln 2|t½).', '= frac(0,693|64 s) ≈ 0,011 s⁻¹.'],
        pieges: [[1 / T12, 'Il manque ln 2 au numérateur : k′ = ln 2 / t½.', 0.03], [T12 / M.LN2, 'La relation est inversée : k′ = ln 2 / t½.', 0.03]],
        expl: 'k′ = frac(ln 2|t½) = frac(0,693|64) ≈ 0,011 s⁻¹ (une constante d’ordre 1 s’exprime en s⁻¹).', indice: 'Isolez k′ dans t½ = ln 2 / k′.' } },
    { id: 'ordreE', titre: 'Et l’ester ? Un second essai',
      texte: <>Second essai, à la même température : on double la concentration en ester, [E]<sub>0</sub> = 0,200{NB}mol/L, avec toujours [HO<sup>−</sup>]<sub>0</sub> = 5,0{NB}mmol/L. La courbe en pointillés gris est le premier essai.</>,
      tache: { type: 'qcm', q: 'Comment varie t½, et que conclure sur l’ordre par rapport à l’ester ?', ordreFixe: true, bonne: 0,
        options: ['t½ est divisé par 2 : ordre 1 par rapport à l’ester', 't½ ne change pas : l’ester n’intervient pas dans v', 't½ est multiplié par 2 : ordre −1 par rapport à l’ester', 't½ est divisé par 4 : ordre 2 par rapport à l’ester'],
        expl: 't½ passe d’environ 64 s à environ 32 s : k′ = k·[E]₀ a doublé quand [E]₀ a doublé. La vitesse est donc proportionnelle à [E] : ordre 1 par rapport à l’ester, comme par rapport à HO⁻ (ordre global 2).',
        indice: 'k′ = ln 2 / t½ et k′ = k·[E]₀ : si [E]₀ double, que devient k′, donc t½ ?' } },
    { id: 'k', titre: 'La constante de vitesse k',
      retenirTitre: 'Ordre 1 et temps de demi-réaction', retenir: <><SvgOrdre1/><ul style={ULS}><li>Ordre 1 : t½ = ln 2 / k′, indépendant de la concentration de départ.</li><li>ln([A] / [A]₀) = −k′·t : une droite passant par l’origine.</li></ul></>,
      texte: <>On revient au premier essai : k′ ≈ 0,011{NB}s<sup>−1</sup> avec [E]<sub>0</sub> = 0,100{NB}mol/L. La constante apparente vaut k′ = k·[E]<sub>0</sub>.</>,
      tache: { type: 'num', q: 'Quelle est la constante de vitesse k ? (en L·mol⁻¹·s⁻¹)', unite: 'L·mol⁻¹·s⁻¹', vrai: KCALC, tol: 0.06, affiche: v => cs(v, 2), cs: 2, carnet: 'k à 25 °C',
        calcul: ['k = frac(k′|[E]₀).', '= frac(0,0108 s⁻¹|0,100 mol/L) ≈ 0,11 L·mol⁻¹·s⁻¹.'],
        pieges: [[KP * A0, 'Il faut diviser k′ par [E]₀, et non multiplier.', 0.03], [KP / B0, 'C’est [E]₀ qui intervient dans k′, pas [HO⁻]₀.', 0.03]],
        expl: 'k = frac(k′|[E]₀) = frac(0,0108|0,100) ≈ 0,11 L·mol⁻¹·s⁻¹. Unité : (s⁻¹) / (mol·L⁻¹) = L·mol⁻¹·s⁻¹, celle d’une constante d’ordre global 2.', indice: 'Isolez k dans k′ = k·[E]₀ ; vérifiez l’unité.' } },
    { id: 'duree', titre: 'Estimer la durée de la synthèse',
      texte: <>On considère la transformation terminée quand 99{NB}% des ions HO<sup>−</sup> ont réagi : [HO<sup>−</sup>] = [HO<sup>−</sup>]<sub>0</sub> / 100. Pour une loi d’ordre 1, ln([HO<sup>−</sup>] / [HO<sup>−</sup>]<sub>0</sub>) = −k′·t, donc
        <Formule><msub><mi>t</mi><mtext>99 %</mtext></msub><mo>=</mo><mfrac><mrow><mi>ln</mi><mn>100</mn></mrow><mrow><mi>k</mi><mo>′</mo></mrow></mfrac></Formule>
        avec k′ ≈ 0,0108{NB}s<sup>−1</sup> (premier essai).</>,
      tache: { type: 'num', q: 'Au bout de combien de minutes la transformation est-elle terminée ?', unite: 'min', vrai: Math.log(100) / KP / 60, tol: 0.07, affiche: v => nb(v, 1), cs: 2, carnet: 'durée (99 %)',
        calcul: ['t₉₉ = frac(ln 100|k′) = frac(4,61|0,0108 s⁻¹) ≈ 425 s.', 'Conversion : 425 s ≈ 7,1 min (environ 7 temps de demi-réaction).'],
        pieges: [[Math.log(100) / KP, 'C’est la durée en secondes : convertissez en minutes.', 0.05], [Math.log(2) / KP / 60, 'C’est t½ : 99 % demandent ln 100, et non ln 2.', 0.05], [100 / KP / 60, 'Il faut ln 100, et non 100.', 0.05]],
        expl: 't₉₉ = frac(ln 100|k′) ≈ 425 s ≈ 7 min, soit environ 6,6 fois t½. C’est la durée à prévoir pour cette étape de la synthèse.', indice: 'ln 100 ≈ 4,61 ; divisez par k′, puis convertissez les secondes en minutes.' } },
    { id: 'chocs', titre: 'Au niveau microscopique : les chocs',
      retenirTitre: 'Loi de vitesse', retenir: <><SvgLoiVitesse/><ul style={ULS}><li>Ordre par rapport à un réactif : exposant de sa concentration dans la loi de vitesse.</li><li>k dépend de la température, pas des concentrations.</li></ul></>,
      texte: <>Vue schématique du mélange (les entités ne sont pas à l’échelle et l’ester n’y est pas 20 fois plus nombreux) : les entités s’agitent et se heurtent sans cesse. Un <strong>choc efficace</strong> (étoile orange) transforme un ester et un ion HO<sup>−</sup> en ion éthanoate et en éthanol ; les autres chocs ne donnent qu’un rebond.</>,
      tache: { type: 'qcm', q: 'Si l’on double [E]₀, pourquoi la réaction est-elle deux fois plus rapide ?', ordreFixe: true, bonne: 2,
        options: ['Chaque choc devient deux fois plus énergétique qu’avant', 'L’énergie d’activation est divisée par deux', 'Deux fois plus de chocs ester – HO⁻ par seconde', 'Les ions HO⁻ se déplacent deux fois plus vite qu’avant'],
        expl: 'Deux fois plus d’esters dans le même volume : chaque ion HO⁻ en rencontre deux fois plus par seconde. La part des chocs efficaces ne change pas (même température), donc le nombre de chocs efficaces par seconde double, et la vitesse aussi.',
        indice: 'Qu’est-ce qui change dans le mélange quand on met deux fois plus d’ester ? Et qu’est-ce qui ne change pas ?' } },
    { id: 'temperature', titre: 'Chauffer : des chocs plus efficaces',
      texte: <>Même mélange, à 45{NB}°C. Les entités vont un peu plus vite (leur vitesse moyenne varie comme √T, soit + 3 % seulement de 25 à 45{NB}°C), mais k est multipliée par 3. Un choc n’est efficace que si son énergie atteint l’<strong>énergie d’activation Eₐ</strong> (et si les entités sont bien orientées).</>,
      tache: { type: 'qcm', q: 'Pourquoi k augmente-t-elle autant quand on chauffe ?', ordreFixe: true, bonne: 1,
        options: ['Parce que les chocs deviennent trois fois plus fréquents', 'Une bien plus grande part des chocs atteint l’énergie Eₐ', 'Parce que l’énergie d’activation diminue quand on chauffe', 'Parce que le nombre d’entités augmente avec T'],
        expl: 'La fréquence des chocs n’augmente que de quelques pour cent. Ce qui change beaucoup, c’est la part des chocs dont l’énergie atteint Eₐ : elle varie comme exp(−Eₐ / (R·T)) et triple ici de 25 à 45 °C. Eₐ et le nombre d’entités ne dépendent pas de la température.',
        indice: 'La vitesse des entités n’augmente que de 3 % : qu’est-ce qui peut tripler ?' } },
    { id: 'arrhenius', titre: 'La loi d’Arrhenius : mesurer Eₐ',
      retenirTitre: 'Chocs efficaces', retenir: <><SvgChocs/><ul style={ULS}><li>Concentration plus grande : chocs plus fréquents.</li><li>Température plus haute : beaucoup plus de chocs d’énergie au moins égale à Eₐ.</li></ul></>,
      texte: <>On a mesuré k à quatre températures (même méthode). La loi d’Arrhenius s’écrit k = A·exp(−Eₐ / (R·T)), donc ln k = ln A − <Frac haut="Eₐ" bas="R"/> × <Frac haut="1" bas="T"/> : ln k en fonction de 1/T est une droite de pente −Eₐ / R (R = 8,314{NB}J·K<sup>−1</sup>·mol<sup>−1</sup>, T en kelvins).
        <div style={{ overflowX: 'auto', marginTop: 6 }}><table style={{ borderCollapse: 'collapse', fontSize: 14.5, margin: '0 auto' }}><tbody>
          <tr><th style={{ textAlign: 'left', padding: '3px 8px', borderBottom: '1px solid #cbd5e1' }}>θ (°C)</th>{ARR.map(p => <td key={p.T} style={{ padding: '3px 8px', borderBottom: '1px solid #cbd5e1', textAlign: 'center' }}>{p.T}</td>)}</tr>
          <tr><th style={{ textAlign: 'left', padding: '3px 8px' }}>k (L·mol<sup>−1</sup>·s<sup>−1</sup>)</th>{ARR.map(p => <td key={p.T} style={{ padding: '3px 8px', textAlign: 'center' }}>{cs(p.k, 3)}</td>)}</tr>
        </tbody></table></div></>,
      tache: { type: 'num', q: 'Quelle est l’énergie d’activation Eₐ ? (en kJ/mol)', unite: 'kJ/mol', vrai: EA_PARC, tol: 0.08, affiche: v => nb(v, 0), cs: 2, carnet: 'Eₐ',
        calcul: ['Pente avec les deux points extrêmes : frac(ln 0,344 − ln 0,0586|1/318 − 1/288) = frac(−1,066 + 2,837|0,003 143 − 0,003 470) ≈ −5,4 × 10³ K.', 'Eₐ = −R × pente = 8,314 × 5,4 × 10³ ≈ 45 × 10³ J/mol = 45 kJ/mol.'],
        pieges: [[EA_PARC * 1000, 'C’est la valeur en J/mol : convertissez en kJ/mol.', 0.08], [EA_PARC / M.R, 'C’est la pente (au signe près), en milliers de K : multipliez par R.', 0.08], [EA_PARC * 1000 / 273.15 / M.R, 'Les températures doivent être en kelvins.', 0.15]],
        expl: 'La pente vaut environ −5,4 × 10³ K, donc Eₐ = −R × pente ≈ 45 kJ/mol. Ordre de grandeur courant : quelques dizaines de kJ/mol pour une réaction qui se fait à température ambiante.', indice: 'Pente = Δ(ln k) / Δ(1/T) entre deux points, T en kelvins ; puis Eₐ = −R × pente, et conversion en kJ/mol.' } },
    { id: 'parametres', titre: 'Choisir les paramètres pour aller plus vite',
      retenirTitre: 'Loi d’Arrhenius', retenir: <><SvgArrhenius/><ul style={ULS}><li>T en kelvins ; Eₐ en J/mol avec R = 8,314 J·K⁻¹·mol⁻¹.</li><li>Plus Eₐ est grande, plus k est sensible à la température.</li></ul></>,
      texte: <>Un atelier réalise cette saponification par lots, à 25{NB}°C, avec les concentrations fixées par la recette. Il veut une transformation environ 3 fois plus rapide. Données : k(45{NB}°C) ≈ 3 × k(25{NB}°C) ; l’ester bout à 77{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quel paramètre choisir ?', ordreFixe: true, bonne: 2,
        options: ['Utiliser un réacteur deux fois plus grand', 'Ajouter de l’eau pour bien dissoudre l’ester', 'Thermostater le réacteur à 45 °C', 'Agiter deux fois plus vite le mélange déjà homogène'],
        expl: 'À 45 °C, k est multipliée par 3 environ : la durée est divisée par 3, loin de l’ébullition de l’ester. Le volume du réacteur ne change pas les concentrations ; ajouter de l’eau dilue les réactifs et ralentit la réaction ; une fois le mélange homogène, agiter plus vite ne change pas k. On pourrait aussi augmenter [E]₀ (concentration), ou changer de solvant, si la recette le permettait.',
        indice: 'Dans v = k·[E]·[HO⁻], qu’est-ce qui peut tripler sans changer les concentrations ?' } },
    { id: 'fin', titre: 'Le bilan',
      texte: <>Vous savez choisir une technique de suivi (ici la conductimétrie), simplifier une loi de vitesse en mettant un réactif en excès, tester une loi d’ordre 1, calculer k′ et k avec leurs unités, estimer la durée d’une synthèse, relier la vitesse aux chocs efficaces et déterminer une énergie d’activation avec la loi d’Arrhenius. En exploration, faites glisser le thermomètre du bain et changez les concentrations : vos essais s’accumulent sur la droite d’Arrhenius.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [R, setR] = useState({ T: 25, a: 0.1, b: 0.005, vue: 'c' }), [touche, setTouche] = useState(false), [garde, setGarde] = useState([]), [essai, setEssai] = useState(0);
  const L = useLecture(DUREE, enExplore);
  const { T, a, b, vue } = R;
  const k = M.kDe(T), tFin = tFinDe(a, b, k), tS = L.t / DUREE * tFin;
  const memeEssai = e => e.T === T && e.a === a && e.b === b;
  const essais = L.fin && !garde.some(memeEssai) ? [...garde, { T, a, b, k }].slice(-8) : garde;   // l'essai en cours compte dès qu'il est terminé
  const setEssais = setGarde;
  const lancer = () => { setEssai(n => n + 1); if (!reduitMvt()) L.demarrer(); else L.reset(); };
  const regler = o => { setTouche(true); if (L.fin) setGarde(essais); setR(x => ({ ...x, ...o })); lancer(); };
  // thermomètre glissé : la température suit le doigt, l’essai ne repart qu’au lâcher (pas de relance à chaque cran)
  const glisserT = v => { setTouche(true); if (L.fin) setGarde(essais); if (L.t > 0) L.reset(); setR(x => (x.T === v ? x : { ...x, T: v })); };
  const selectChamp = (titre, cle, opts) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={String(R[cle])} onChange={ev => regler({ [cle]: typeof R[cle] === 'number' ? Number(ev.target.value) : ev.target.value })} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(([v, l]) => <option key={v} value={String(v)}>{l}</option>)}</select></label>;
  const ptsArr = (() => { const parT = {}; essais.forEach(e => { parT[e.T] = e.k; }); return Object.entries(parT).map(([t, kk]) => ({ T: Number(t), k: kk })); })();
  const eaExp = ptsArr.length >= 2 ? -M.droite(ptsArr.map(p => ({ x: 1 / M.kelvin(p.T), y: Math.log(p.k) }))).p * M.R / 1000 : null;
  const precedents = essais.filter(e => !(e.T === T && e.a === a && e.b === b)).slice(-3).map(e => ({ ...e, couleur: GRIS2, dash: true }));

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('loi'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: t === 'loi' ? M.tirageLoi(r) : M.tirageArr(r), rep: '', verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, x = lireNombre(defi.rep);
    if (defi.genre === 'loi') {
      const vrai = M.reponseLoi(d), tol = 0.1, ok = accepte(x, defi.rep, vrai, tol);
      const pieges = d.cible === 'k' ? [[M.LN2 / d.t12, 'C’est k′ (en s⁻¹) : divisez encore par [E]₀.'], [M.LN2 / d.t12 / d.b, 'C’est [E]₀ qui intervient dans k′ = k·[E]₀, pas [HO⁻]₀.'], [1 / (d.t12 * d.a), 'Il manque ln 2 : k′ = ln 2 / t½.']]
        : [[vrai * 60, 'C’est la durée en secondes : convertissez en minutes.'], [d.t12 / 60, 'C’est t½ : il faut ln 100 / k′, environ 6,6 t½.'], [100 * d.t12 / M.LN2 / 60, 'Il faut ln 100, et non 100.']];
      const msg = ok ? `✓ Juste : ${d.cible === 'k' ? `k ≈ ${cs(vrai, 2)} L·mol⁻¹·s⁻¹` : `environ ${nb(vrai, 1)} min`} (à 10 % près, lecture comprise).` : diagnostiquer(defi.rep, vrai, { pieges, tol });
      setDefi(o => ({ ...o, verifie: true, ok, msg })); noterL(ok); return;
    }
    const tol = 0.06, ok = accepte(x, defi.rep, d.vrai, tol);
    const pieges = [[d.vrai * 1000, 'C’est la valeur en J/mol : convertissez en kJ/mol.'], [d.vrai / M.R, 'C’est la pente en milliers de K (au signe près) : multipliez par R.'], [-d.vrai, 'Eₐ est positive : Eₐ = −R × pente, et la pente est négative.']];
    const msg = ok ? `✓ Juste : Eₐ ≈ ${nb(d.vrai, 0)} kJ/mol.` : diagnostiquer(defi.rep, d.vrai, { pieges, tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterA(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['loi', 'Loi de vitesse'], ['arr', 'Arrhenius']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'loi' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : exploiter un suivi cinétique</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Saponification à {dc.T}{NB}°C avec [E]<sub>0</sub> = {cs(dc.a, 2)}{NB}mol/L (grand excès) et [HO<sup>−</sup>]<sub>0</sub> = 5,0{NB}mmol/L. Lisez t½ sur la courbe, puis {dc.cible === 'k'
        ? <>calculez la <strong>constante de vitesse k</strong> (en L·mol<sup>−1</sup>·s<sup>−1</sup>, 2 chiffres significatifs).</> : <>estimez la <strong>durée</strong> pour transformer 99{NB}% des ions HO<sup>−</sup> (en minutes, 2 chiffres significatifs).</>}</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible === 'k' ? 'k = ' : 'durée = '}<input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label={dc.cible === 'k' ? 'Votre constante de vitesse' : 'Votre durée en minutes'} style={{ ...champ, width: 120 }}/>{NB}{dc.cible === 'k' ? 'L·mol⁻¹·s⁻¹' : 'min'}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>{dc.cible === 'k' ? <>k′ = <Frac haut="ln 2" bas="t½"/>, puis k = <Frac haut="k′" bas="[E]₀"/>.</> : <>k′ = <Frac haut="ln 2" bas="t½"/>, puis durée = <Frac haut="ln 100" bas="k′"/> (en s, à convertir).</>}</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : énergie d’activation d’une réaction</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Pour une autre réaction (valeurs fictives), on a mesuré la constante de vitesse à quatre températures. Déterminez l’<strong>énergie d’activation Eₐ</strong> en kJ/mol (2 chiffres significatifs). R = 8,314{NB}J·K<sup>−1</sup>·mol<sup>−1</sup>.</div>
      <div style={{ overflowX: 'auto', marginBottom: 8 }}><table style={{ borderCollapse: 'collapse', fontSize: 14.5, margin: '0 auto' }}><tbody>
        <tr><th style={{ textAlign: 'left', padding: '3px 8px', borderBottom: '1px solid #cbd5e1' }}>θ (°C)</th>{dc.pts.map(p => <td key={p.T} style={{ padding: '3px 8px', borderBottom: '1px solid #cbd5e1', textAlign: 'center' }}>{p.T}</td>)}</tr>
        <tr><th style={{ textAlign: 'left', padding: '3px 8px' }}>k (s<sup>−1</sup>)</th>{dc.pts.map(p => <td key={p.T} style={{ padding: '3px 8px', textAlign: 'center' }}>{cs(p.k, 3)}</td>)}</tr>
      </tbody></table></div>
      <label style={{ ...lbl, fontWeight: 700 }}>Eₐ = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Votre énergie d’activation en kilojoules par mole" style={{ ...champ, width: 110 }}/>{NB}kJ/mol</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Pente de ln k = f(1/T) : <Frac haut="ln k₂ − ln k₁" bas="1/T₂ − 1/T₁"/> avec T en kelvins ; Eₐ = −R × pente.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'loi' ? <>Sur la courbe, t½ ≈ {nb(dc.t12, 0)}{NB}s, donc k′ = <Frac haut="ln 2" bas={`${nb(dc.t12, 0)} s`}/> ≈ {cs(M.LN2 / dc.t12, 2)}{NB}s<sup>−1</sup> ; {dc.cible === 'k'
        ? <>k = <Frac haut="k′" bas={`${cs(dc.a, 2)} mol/L`}/> ≈ <strong>{cs(M.reponseLoi(dc), 2)}{NB}L·mol<sup>−1</sup>·s<sup>−1</sup></strong>.</>
        : <>durée = <Frac haut="ln 100" bas="k′"/> ≈ {nb(M.reponseLoi(dc) * 60, 0)}{NB}s ≈ <strong>{nb(M.reponseLoi(dc), 1)}{NB}min</strong>.</>}</>
        : <>Avec les points extrêmes : pente = <Frac haut={`ln ${cs(dc.pts[3].k, 3)} − ln ${cs(dc.pts[0].k, 3)}`} bas={`1/${nb(M.kelvin(dc.pts[3].T), 2)} − 1/${nb(M.kelvin(dc.pts[0].T), 2)}`}/> ≈ −{cs(dc.vrai * 1000 / M.R, 2)}{NB}K, donc Eₐ = −R × pente ≈ <strong>{nb(dc.vrai, 0)}{NB}kJ/mol</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => defi && (defi.genre === 'loi'
    ? <GrapheC courbes={[{ a: dc.a, b: dc.b, k: dc.k }]} tMax={tFinDe(dc.a, dc.b, dc.k)} etroit={etroit} titre={`[HO⁻] au cours du temps (${dc.T} °C)`}/>
    : <GrapheArr pts={dc.pts} etroit={etroit} unite="s⁻¹" titre="ln k en fonction de 1/T"/>);

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Loi de vitesse</strong> : v = k·[E]·[HO⁻] (ordre 1 par rapport à chaque réactif), loi admise pour la saponification d’un ester en solution aqueuse diluée ; la réaction est considérée comme totale. La simulation résout la loi exacte (sans approximation) : avec un excès de 20, le tracé de ln([HO⁻] / [HO⁻]₀) n’est qu’à peine courbé ; avec un excès plus faible, la dégénérescence devient approchée.</li>
      <li><strong>Valeurs</strong> : k(25 °C) = 0,11 L·mol⁻¹·s⁻¹ et Eₐ = 45 kJ/mol sont des ordres de grandeur de la littérature (valeurs publiées d’environ 0,10 à 0,12 L·mol⁻¹·s⁻¹ et de 40 à 50 kJ/mol). Les autres réactions (défi « Arrhenius ») sont fictives.</li>
      <li><strong>Conductivité</strong> : σ = Σ λᵢ·[Xᵢ] avec les conductivités ioniques molaires limites à 25 °C (Na⁺ 50,1 ; HO⁻ 198 ; CH₃COO⁻ 40,9 S·cm²·mol⁻¹) ; solutions diluées. La simulation garde ces valeurs à toutes les températures ; en réalité elles augmentent d’environ 2 % par degré, ce qui ne gêne pas le suivi : on relie σ à [HO⁻] avec les conductivités de départ et de fin mesurées à la température de l’essai.</li>
      <li><strong>Loi d’Arrhenius</strong> : Eₐ et A supposés indépendants de la température dans le domaine étudié (15 à 45 °C) ; le bain impose une température constante.</li>
      <li><strong>Vu de près</strong> : schéma, pas un calcul. Les entités ne sont ni à l’échelle ni dans les bonnes proportions ; leur vitesse varie comme √T. En réalité, à 25 °C, à peine un choc sur cent millions environ est efficace : l’animation montre beaucoup plus de chocs efficaces pour qu’on les voie ; leur nombre suit l’avancement calculé.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Faites trois essais à 15, 25 et 45 °C : la droite d’Arrhenius redonne-t-elle Eₐ ≈ 45 kJ/mol ?</li>
        <li>Doublez [E]₀ : que devient t½ ? Doublez [HO⁻]₀ : t½ change-t-il ? Pourquoi ?</li>
        <li>Mettez [E]₀ = 0,025 mol/L et [HO⁻]₀ = 0,010 mol/L : le tracé de ln([HO⁻] / [HO⁻]₀) est-il encore une droite ?</li>
        <li>Dans le « vu de près », comparez le nombre de chocs efficaces pour 100 chocs à 15 °C et à 45 °C.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>v = k·[E]·[HO⁻] ; ester en excès : v ≈ k′·[HO⁻] avec k′ = k·[E]₀.</li>
        <li>Ordre 1 : t½ = frac(ln 2|k′) ; 99 % transformés après frac(ln 100|k′), soit environ 7 t½.</li>
        <li>k = A·exp(−frac(Eₐ|R·T)) : la droite ln k = f(1/T) a pour pente −frac(Eₐ|R).</li>
      </ul>)}
    </Section>);

  // ---------- scènes du guidé ----------
  const courbe1 = { a: A0, b: B0, k: K0 };
  const sceneGuide = () => {
    if (idE === 'pari') return (<div style={styleBoite}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Comment [HO⁻] va-t-elle évoluer ?</div>
      <PariDessine {...PARI} etat={pari} setEtat={setPari}/></div>);
    if (idE === 'technique') return <Reacteur T={25} sig={null} versee={false} etroit={etroit}/>;
    if (idE === 'exces') return <DemoReacteur key="g-ex" etroit={etroit}/>;
    if (idE === 't12') return <GrapheC courbes={[courbe1]} tMax={400} etroit={etroit} demi={!!guide.reussies?.[idx]} titre="[HO⁻] au cours du temps (25 °C)"/>;
    if (idE === 'ordre' || idE === 'kapp') return <GrapheC courbes={[courbe1]} tMax={400} mode="ln" etroit={etroit} titre="Test de l’ordre 1 (25 °C)"/>;
    if (idE === 'ordreE') return <GrapheC courbes={[{ a: 0.2, b: B0, k: K0, couleur: '#7c3aed' }, { ...courbe1, couleur: GRIS2, dash: true }]} tMax={400} etroit={etroit} titre="Essai 2 : [E]₀ doublée"/>;
    if (idE === 'k' || idE === 'duree') return <GrapheC courbes={[courbe1]} tMax={500} etroit={etroit} titre="Essai 1 (25 °C)"/>;
    if (idE === 'chocs') return <DemoReacteur key="g-ch" avecVu etroit={etroit}/>;
    if (idE === 'temperature') return <DemoReacteur key="g-te" avecVu T={45} etroit={etroit}/>;
    if (idE === 'arrhenius' || idE === 'parametres') return <GrapheArr pts={ARR} droite={idE !== 'arrhenius' || !!guide.reussies?.[idx]} etroit={etroit} titre="ln k en fonction de 1/T"/>;
    return <GrapheArr pts={ARR} etroit={etroit} titre="ln k en fonction de 1/T"/>;
  };

  const tableEssais = essais.length > 0 && (
    <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, width: '100%', color: KIT.txt }}>
      <thead><tr>{['θ (°C)', '[E]₀ (mol/L)', '[HO⁻]₀ (mmol/L)', 't½ (s)', 'k (L·mol⁻¹·s⁻¹)'].map(h => <th key={h} style={{ padding: '3px 6px', borderBottom: '1px solid #cbd5e1', textAlign: 'center' }}>{h}</th>)}</tr></thead>
      <tbody>{essais.map((e, i) => <tr key={i}><td style={{ textAlign: 'center', padding: '2px 6px' }}>{e.T}</td><td style={{ textAlign: 'center' }}>{cs(e.a, 2)}</td><td style={{ textAlign: 'center' }}>{nb(e.b * 1000, 1)}</td><td style={{ textAlign: 'center' }}>{nb(M.tDemi(e.a, e.b, e.k), 0)}</td><td style={{ textAlign: 'center' }}>{cs(e.k, 2)}</td></tr>)}</tbody>
    </table></div>);

  const exploration = (
    <div className="bcin-ex">
      <Equation a={a} b={b}/>
      <div className="bcin-duo">
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: etroit ? '0 4px 6px 48px' : '0 4px 6px' }}>Le réacteur : faites glisser le thermomètre du bain</div>
          <Reacteur T={T} sig={M.sigma(a, b, k, tS)} t={tS} ta={L.t} onT={glisserT} onTFin={lancer} invite={!touche} etroit={etroit}/>
        </div>
        <VuDePres nE={NE[a] || 12} nHO={NHO[b] || 5} reste={M.ho(a, b, k, tS) / b} actif={L.t > 0 && L.t < DUREE} T={T} etroit={etroit} cle={essai}/>
      </div>
      {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Faites glisser le thermomètre pour changer la température du bain : la soude est versée et le suivi repart.</div>}
      <div className="xa-ctrl lect" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        {L.joue ? <button type="button" onClick={() => L.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button type="button" onClick={lancer} style={styleBouton(true, BLEU)}>{L.fin ? '↻ Refaire l’essai' : '▶ Verser la soude et suivre'}</button>}
        <Seg label="Vitesse de lecture" valeur={L.vit} onChange={L.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      <div className="bcin-duo2">
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '0 0 6px 40px' }}>
            {[['c', '[HO⁻] = f(t)'], ['ln', 'ln([HO⁻] / [HO⁻]₀) = f(t)']].map(([v, l]) => <button key={v} type="button" onClick={() => setR(x => ({ ...x, vue: v }))} aria-pressed={vue === v} style={stylePetitBouton(vue === v, BLEU)}>{l}</button>)}
          </div>
          <GrapheC courbes={[{ a, b, k }, ...precedents]} tMax={tFin} t={tS} mode={vue} etroit={etroit} yMax={Math.max(b, ...precedents.map(p => p.b)) * 1000}/>
          {precedents.length > 0 && <div style={{ fontSize: 12.5, color: KIT.txt2, textAlign: 'center' }}>en pointillés gris : les essais précédents</div>}
        </div>
        <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div role="status" style={{ ...styleBoite, padding: '8px 12px', display: 'grid', gap: 2 }}>
            {[['temps', `${nb(tS, 0)} s`, KIT.txt], ['conductivité σ', `${nb(M.sigma(a, b, k, tS), 3)} mS/cm`, BLEU], ['[HO⁻]', `${nb(1000 * M.ho(a, b, k, tS), 2)} mmol/L`, '#dc2626'], ['k à cette température', `${cs(k, 2)} L·mol⁻¹·s⁻¹`, '#ea580c']].map(([x, y, c]) =>
              <div key={x} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{x}</span><strong style={{ color: c, textAlign: 'right' }}>{y}</strong></div>)}
          </div>
          <div style={styleBoite}>
            {selectChamp('Ester [E]₀', 'a', M.LISTE_E.map(v => [v, `${cs(v, 2)} mol/L`]))}
            {selectChamp('Ions hydroxyde [HO⁻]₀', 'b', M.LISTE_HO.map(v => [v, `${nb(v * 1000, 1)} mmol/L`]))}
            <Section titre="Réglage précis de la température" ouvert={ouv.precis} onBascule={() => setOuv(o => ({ ...o, precis: !o.precis }))}>
              {selectChamp('Température du bain', 'T', M.LISTE_T.map(v => [v, `${v} °C`]))}
            </Section>
          </div>
        </div>
      </div>
      {essais.length > 0 && <div style={styleBoite}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
          <strong style={{ fontSize: 14.5, color: KIT.txt }}>Mes essais terminés</strong>
          <button type="button" onClick={() => setEssais([])} style={stylePetitBouton(false)}>Effacer les essais</button>
        </div>
        {tableEssais}
      </div>}
      {ptsArr.length >= 2 && <div className="bcin-duo2">
        <GrapheArr pts={ptsArr} etroit={etroit} titre="Mes essais sur la droite d’Arrhenius"/>
        <div style={{ ...styleBoite, alignSelf: 'start', fontSize: 14.5, color: KIT.txt, lineHeight: 1.6 }}>Pente de la droite : −Eₐ / R. Avec vos {ptsArr.length} températures : <strong style={{ color: '#ea580c' }}>Eₐ ≈ {nb(eaExp, 0)}{NB}kJ/mol</strong>.</div>
      </div>}
      {ptsArr.length < 2 && <div style={{ fontSize: 13.5, color: KIT.txt2, textAlign: 'center' }}>Terminez des essais à deux températures au moins : ils se placent sur la droite d’Arrhenius.</div>}
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .bcin-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .bcin-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .bcin-duo, .bcin-duo2 { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 860px) { .bcin-duo { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .bcin-duo2 { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        .bcin-ex { display: grid; gap: 10px; max-width: 1000px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        .bcin-poignee { cursor: grab; touch-action: none; outline: none; } .bcin-poignee:focus-visible .bcin-anneau { stroke: #0f172a; stroke-width: 3; }
        @keyframes bcinp { 0%, 100% { opacity: .9; } 50% { opacity: .15; } } .bcin-pulse { animation: bcinp 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .bcin-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Suivi cinétique : loi de vitesse, constante de vitesse et loi d’Arrhenius</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Suivre une saponification par conductimétrie, établir sa loi de vitesse, prévoir la durée de la synthèse et l’effet de la température.</div>
      {!enExplore && <div style={{ marginBottom: 10 }}><Equation a={enDefi && dc && defi.genre === 'loi' ? dc.a : enGuide ? (idE === 'ordreE' ? 0.2 : A0) : null} b={enDefi && dc && defi.genre === 'loi' ? dc.b : B0}/></div>}
      {!enExplore && <div className={`bcin-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'loi' ? suiviL : suiviA}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1000, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
