import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section,
  BoutonsModes, ORANGE_GUIDE, avecIndices, lireNombre, proche, ARetenir, IndiceDefi, Frac } from "../commun";
import { NB } from "./Distillation";
import { PariDessine } from "../PariDessine";
import { analyserPariCinetique } from "../pariModele";
import { Pic } from "../Pictos";
import * as M from "./suiviCinetiqueModele";
import { QCM } from "./suiviCinetiqueQcm";
import { SuiviCinetiqueExplore } from "./SuiviCinetiqueExplore";
import { SceneSpectro, GrapheMesures, TableMesures, C, nbf, SvgSuiviCarte, SvgLnCarte, SvgMethodesCarte, SvgDureeCarte } from "./SuiviCinetiqueSchemas";

const SIM_ID = 377, CLE_GUIDE = 'suivi-cinetique-guide-v1';
declarerDefis(SIM_ID, [['ordre', 'Trouver l’ordre et la constante de vitesse d’une réaction'], ['demi', 'Lire le temps de demi-réaction sur des mesures']]);

// ====================================================
//  SIM 377 — SUIVI CINÉTIQUE : DÉTERMINER L'ORDRE ET LA CONSTANTE DE VITESSE (TSTL, enseignement PCM, séquence 5).
//  Capacités visées (jamais affichées) : déterminer l'ordre d'une réaction et la constante de vitesse en exploitant des données issues d'un suivi cinétique ;
//  déterminer le temps de demi-réaction ; réaliser le suivi cinétique d'une transformation et l'exploiter pour déterminer l'ordre (capacités expérimentale et numérique).
//  Situation : suivi spectrophotométrique de la DISPARITION du bleu patenté (eau de Javel en excès, λ = 638 nm) ; substrat S fictif pour l'ordre 0.
//  Aucune situation du Moodle (eau oxygénée et Fe³⁺, volume de O₂, titrage au permanganate, iodure et peroxodisulfate à 475 nm…) n'est reprise.
//  Modèle : suiviCinetiqueModele.js (réutilise loiVitesseModele.js de la sim 376). Schémas : SuiviCinetiqueSchemas.jsx. Exploration : SuiviCinetiqueExplore.jsx.
// ====================================================
const fr = x => String(x).replace('.', ',');
const sci = (x, cs = 2) => { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${m.replace('.', ',')}${NB}×${NB}10${[...String(Number(e))].map(c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]).join('')}`; };
const puces = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const liste = { margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const lnAA0 = <>ln(<Frac haut={<>[A]</>} bas={<>[A]₀</>} />)</>;
const IDS = ['suivi', 'pari', 'origine', 'beer', 'tableau', 'test0', 'test1', 'k1', 'th1', 'meth3', 'ordreS', 'kS', 'court', 'bilan'];
const G = M.GUIDE, R = M.REACTIONS.col, S = M.REACTIONS.S;
// ---------- pari dessiné : concentration du colorant (µmol/L) au cours du temps (min) ----------
const cPari = t => R.c0 * 1e6 * Math.exp(-R.k * t);
const TXT_PARI = {
  depart: ['Le départ', { juste: 'La courbe part de 10 µmol/L.', haut: 'à t = 0, la concentration vaut 10 µmol/L.', bas: 'à t = 0, la concentration vaut 10 µmol/L.' }],
  allure: ['L’allure', { juste: 'la concentration diminue vite au début, puis de plus en plus lentement.', droite: 'la concentration ne diminue pas régulièrement : la baisse est rapide au début, puis de plus en plus lente.', inverse: 'la baisse est la plus rapide au début, quand il reste beaucoup de réactif.', monte: 'on suit un réactif : il disparaît, sa concentration diminue.' }],
  fin: ['La fin', { juste: 'Presque tout le réactif finit par disparaître.', haut: 'le réactif suivi est limitant : sa concentration finit proche de zéro.' }],
};
const retoursPari = t => analyserPariCinetique(t, { c0: 10, xMax: 60 }).map(c => ({ cle: c.cle, ok: c.ok, titre: TXT_PARI[c.cle][0], txt: TXT_PARI[c.cle][1][c.code] }));

const A0 = G.pts[0].A, A30 = G.p30.A, A10 = G.p10.A;
const S0 = G.ptsS[0], S30 = G.ptsS.find(p => p.t === 30);
const KS2 = (S0.c - S30.c) / 30;
// enregistrement lancé 2 min avant le mélange : palier puis décroissance (étape « origine des temps »)
const PALIER = (() => { const s = M.serie({ ordre: 1, c0: R.c0, k: R.k, eps: R.eps, tMax: 20, dt: 1, graine: 5 }); return [{ t: 0, A: s[0].A, c: s[0].c }, { t: 1, A: s[0].A, c: s[0].c }, ...s.map(p => ({ ...p, t: p.t + 2 }))]; })();
const lnPts = M.pointsLn(G.pts);
const dC = M.droite(G.pts.map(p => p.t), G.pts.map(p => p.c * 1e6)), dLn = M.droite(lnPts.map(p => p.t), lnPts.map(p => p.y), true);
const dCourt = M.droite(G.court.map(p => p.t), G.court.map(p => p.c * 1e6));

// Ce pari, décrit une seule fois : utilisé par le parcours et par le pari en direct (src/pariListe.js).
export const PARI = {  // eslint-disable-line react-refresh/only-export-components
  cle: CLE_GUIDE + '-pari',
  xMax: 60,
  yMax: 12,
  pasX: 10,
  pasY: 2,
  unX: 'min',
  nomY: 'concentration',
  unY: 'µmol/L',
  nomX: 'temps (min)',
  reference: cPari,
  retours: retoursPari,
  libelleLancer: 'Lancer le suivi',
  nomReference: 'les mesures',
  lecture: (t, y) => `${nbf(t, 0)} min · ${nbf(y, 1)} µmol/L`,
  conclusion: 'La forme de cette courbe renseigne sur l’ordre de la réaction : c’est la suite du parcours.',
  indice: <>La solution est bleue au départ. Que devient sa couleur ? La réaction va-t-elle aussi vite quand il reste peu de colorant ?</>,
};

export function SimulationSuiviCinetique() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [fait, setFait] = useEtatPersistant('suivi-cinetique-faits', {});
  const [pari, setPari] = useEtatPersistant(CLE_GUIDE + '-pari', { t: null, revele: false });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('ordre');
  const [ouv, setOuv] = useState({});
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const bascule = k => setOuv(o => ({ ...o, [k]: !o[k] }));
  const etape = guide.etape;
  const idEtape = IDS[Math.min(etape, IDS.length - 1)];
  const deja = id => etape >= IDS.indexOf(id);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'suivi', titre: 'Suivre une décoloration', focus: ['scene'],
      texte: <>Pour <strong>déterminer l’ordre</strong> d’une réaction, il faut mesurer la concentration d’un réactif au cours du temps : c’est un <strong>suivi cinétique</strong>. On suit ici la décoloration du <strong>bleu patenté</strong> par l’eau de Javel en grand excès. Le bleu patenté est la seule espèce colorée : on mesure l’<strong>absorbance A</strong> de la solution avec un spectrophotomètre réglé à <strong>λ = 638 nm</strong>, la longueur d’onde où le colorant absorbe le plus (une lumière rouge orangé, complémentaire du bleu).</>,
      tache: { type: 'qcm', q: 'Pourquoi régler le spectrophotomètre à 638 nm ?', ...QCM.lambda,
        expl: 'À 638 nm, le colorant absorbe le plus : une petite variation de concentration donne la plus grande variation d’absorbance, la mesure est la plus précise.', indice: 'Une solution bleue absorbe surtout la couleur complémentaire du bleu, et pas le bleu lui-même.' } },
    { id: 'pari', titre: 'Votre pari sur la courbe', focus: ['scene'],
      texte: <>Au mélange (t = 0), la concentration du bleu patenté est de 10{NB}µmol/L. L’eau de Javel est en grand excès. Avant de voir les mesures, <strong>dessinez</strong> l’allure de la concentration du colorant que vous prévoyez pendant 60{NB}min.</>,
      tache: { type: 'action', ok: !!pari.revele, consigne: pari.revele ? '✓ Votre pari est comparé aux mesures.' : 'Tracez votre pari sur le graphique, puis lancez le suivi' } },
    { id: 'origine', titre: 'L’origine des temps', focus: ['scene'],
      texte: <>Le logiciel a démarré l’enregistrement <strong>avant</strong> que les réactifs soient mélangés dans la cuve : les premiers points forment un <strong>palier</strong>, puis l’absorbance diminue. Pour exploiter les mesures, il faut choisir la bonne origine des temps, t = 0.</>,
      tache: { type: 'qcm', q: 'Où faut-il placer l’origine des temps t = 0 ?', ...QCM.origine,
        expl: 'La réaction commence au mélange des réactifs : c’est là que t = 0 et que [A] = [A]₀. Le palier ne fait pas partie de la réaction.', indice: 'À quel instant la réaction commence-t-elle vraiment ?' } },
    { id: 'beer', titre: 'De l’absorbance à la concentration', focus: ['scene'],
      texte: <>La loi de <strong>Beer-Lambert</strong> relie l’absorbance à la concentration : <strong>A = ε ℓ [A]</strong>, donc <strong>[A] = <Frac haut={<>A</>} bas={<>ε ℓ</>} /></strong>. Pour le bleu patenté à 638 nm : ε = <strong>1,1 × 10⁵ L·mol⁻¹·cm⁻¹</strong> (coefficient d’absorption molaire) et ℓ = <strong>1,0 cm</strong> (épaisseur de la cuve). À t = 10 min (origine au mélange), le spectrophotomètre affiche <strong>A = {nbf(A10, 3)}</strong>.</>,
      tache: { type: 'num', q: 'Concentration du colorant à t = 10 min, en mol/L', carnet: '[colorant] à 10 min', unite: 'mol/L', vrai: G.c10, tol: 0.03, affiche: v => sci(v, 2), cs: 2,
        pieges: [[A10 * R.eps, 'On divise A par ε ℓ : [A] = frac(A|ε ℓ).'], [A10 / R.eps * 1e6, 'Le résultat est demandé en mol/L, pas en µmol/L.']],
        calcul: () => [`[A] = frac(A|ε ℓ) = frac(${nbf(A10, 3)}|1,1 × 10^5 × 1,0).`, `[A] ≈ ${sci(G.c10, 2)} mol/L (soit ${nbf(G.c10 * 1e6, 1)} µmol/L).`], expl: `[A] = frac(${nbf(A10, 3)}|1,1 × 10^5) ≈ ${sci(G.c10, 2)} mol/L.`, indice: '[A] = frac(A|ε ℓ), avec ε en L·mol⁻¹·cm⁻¹ et ℓ en cm : [A] sort en mol/L.' } },
    { id: 'tableau', titre: 'Le tableau de mesures', focus: ['scene'],
      retenirTitre: 'À retenir : le suivi spectrophotométrique',
      retenir: <>
        <SvgSuiviCarte/>
        <ul style={puces}>
          <li>On mesure A à λmax (mesure la plus précise) ; <strong>[A] = <Frac haut={<>A</>} bas={<>ε ℓ</>} /></strong> (Beer-Lambert).</li>
          <li><strong>t = 0</strong> à l’instant du <strong>mélange</strong> des réactifs, pas au début de l’enregistrement.</li>
        </ul></>,
      texte: <>Le spectrophotomètre a mesuré l’absorbance toutes les <strong>5 min</strong> pendant une heure (origine au mélange). Un <strong>tableur</strong> fait la même conversion pour toutes les mesures : [A] = <Frac haut={<>A</>} bas={<>ε ℓ</>} />, en µmol/L (1 µmol/L = 10⁻⁶ mol/L). Fais-lui calculer la colonne [A], puis tracer [A] en fonction de t.</>,
      tache: { type: 'action', label: 'Calculer [A] et tracer la courbe', faire: () => setFait(f => ({ ...f, tableau: true })), ok: !!fait.tableau } },
    { id: 'test0', titre: 'Méthode 1 : est-ce une droite ?', focus: ['scene'],
      texte: <>À l’ordre 0, [A] = [A]₀ − k t : la courbe [A](t) est une <strong>droite</strong>. Le tableur a tracé en pointillés la droite la plus proche des points. Regarde si les points la suivent tout du long.</>,
      tache: { type: 'qcm', q: 'Les points de [A] en fonction de t sont-ils alignés ?', ...QCM.test0,
        expl: 'Les points sont au-dessus de la droite au début et à la fin, en dessous au milieu : la courbe s’aplatit. La vitesse diminue avec [A] : ce n’est pas un ordre 0.', indice: 'Compare la position des points par rapport aux pointillés au début, au milieu et à la fin.' } },
    { id: 'test1', titre: 'Méthode 2 : le logarithme', focus: ['scene'],
      texte: <>À l’ordre 1, [A] = [A]₀ e<sup>−k t</sup>, donc <strong>{lnAA0} = −k t</strong> : ce tracé est une <strong>droite qui passe par l’origine</strong>. Comme A est proportionnelle à [A], on a aussi <Frac haut={<>[A]</>} bas={<>[A]₀</>} /> = <Frac haut={<>A</>} bas={<>A₀</>} /> : le tableur calcule ln(<Frac haut={<>A</>} bas={<>A₀</>} />) directement avec les absorbances. Les points d’absorbance trop faible, noyés dans le bruit, ne sont pas utilisés.</>,
      tache: { type: 'qcm', q: 'Les points sont alignés sur une droite passant par l’origine. La réaction est :', ...QCM.test1,
        expl: 'ln(frac([A]|[A]₀)) proportionnel à t est la signature d’une loi [A] = [A]₀ exp(−k t) : la réaction est d’ordre 1 par rapport au colorant (pseudo-ordre 1, l’ion hypochlorite étant en excès).', indice: 'Quelle loi [A](t) donne un logarithme proportionnel au temps ?' } },
    { id: 'k1', titre: 'La constante de vitesse', focus: ['scene'],
      texte: <>La pente de la droite vaut <strong>−k</strong>. On la calcule avec deux points éloignés : l’origine (t = 0, ln 1 = 0) et la mesure à <strong>t = 30 min</strong>, où A = <strong>{nbf(A30, 3)}</strong> alors que A₀ = <strong>{nbf(A0, 3)}</strong>.</>,
      tache: { type: 'num', q: 'Constante de vitesse k, en min⁻¹', carnet: 'k (bleu patenté)', unite: 'min⁻¹', vrai: G.k30, tol: 0.08, affiche: v => nbf(v, 3), cs: 2,
        pieges: [[-G.k30, 'k est positive : k = − pente, et la pente est négative.'], [Math.log10(A0 / A30) / 30, 'Utilisez le logarithme népérien (touche ln), pas log.'], [(A0 - A30) / 30, 'La pente se calcule avec ln(frac(A|A₀)), pas avec A.'], [Math.log(A0 / A30), 'Divisez par la durée (30 min).']],
        calcul: () => [`ln(frac(A|A₀)) = ln(frac(${nbf(A30, 3)}|${nbf(A0, 3)})) = ${nbf(G.ln30, 2)} à t = 30 min.`, `pente = frac(${nbf(G.ln30, 2)} − 0|30 − 0) = −${nbf(G.k30, 4)} min⁻¹.`, `k = − pente ≈ ${nbf(G.k30, 3)} min⁻¹.`], expl: `k = frac(ln(frac(${nbf(A0, 3)}|${nbf(A30, 3)}))|30) ≈ ${nbf(G.k30, 3)} min⁻¹.`, indice: 'k = − pente = frac(− ln(frac(A|A₀))|t), avec la mesure à 30 min.' } },
    { id: 'th1', titre: 'Le temps de demi-réaction sur les mesures', focus: ['scene'],
      texte: <>Le temps de demi-réaction <strong>t½</strong> se lit sur la courbe [A](t) : c’est l’instant où [A] atteint la moitié de [A]₀ (pointillés orange). Entre deux mesures, on interpole. Tu pourras comparer ta lecture à <Frac haut={<>ln 2</>} bas={<>k</>} />, avec k ≈ <strong>{nbf(G.k30, 3)} min⁻¹</strong>.</>,
      tache: { type: 'num', q: 'Temps de demi-réaction lu sur les mesures, en min', carnet: 't½ (bleu patenté)', unite: 'min', vrai: G.thLu, tol: 0.10, affiche: v => nbf(v, 0), cs: 2,
        pieges: [[30, 'Lisez l’instant où [A] vaut la moitié de [A]₀ (pointillés orange).'], [G.thLu * 2, 'C’est environ 2 t½ : à t½ il reste la moitié, pas le quart.']],
        calcul: () => [`[A]₀ ≈ ${nbf(G.pts[0].c * 1e6, 1)} µmol/L : la moitié vaut ${nbf(G.pts[0].c * 5e5, 1)} µmol/L.`, `Elle est atteinte entre 15 et 20 min, vers t½ ≈ ${nbf(G.thLu, 0)} min.`, `Vérification : frac(ln 2|k) = frac(0,693|${nbf(G.k30, 3)}) ≈ ${nbf(M.LN2 / G.k30, 0)} min.`], expl: `t½ ≈ ${nbf(G.thLu, 0)} min, cohérent avec frac(ln 2|k) ≈ ${nbf(M.LN2 / G.k30, 0)} min.`, indice: 'Cherche l’abscisse du point où la courbe coupe les pointillés orange.' } },
    { id: 'meth3', titre: 'Méthode 3 : changer [A]₀', focus: ['scene'],
      retenirTitre: 'À retenir : reconnaître un ordre 1',
      retenir: <>
        <SvgLnCarte/>
        <ul style={puces}>
          <li>Ordre 1 : <strong>{lnAA0} = −k t</strong>, une droite qui passe par l’origine ; on peut utiliser <Frac haut={<>A</>} bas={<>A₀</>} /> à la place de <Frac haut={<>[A]</>} bas={<>[A]₀</>} />.</li>
          <li><strong>k = − pente</strong>, en min⁻¹ (ou s⁻¹).</li>
        </ul></>,
      texte: <>On refait le suivi avec une concentration initiale <strong>deux fois plus petite</strong> (points blancs). On lit à nouveau le temps de demi-réaction : environ <strong>{nbf(G.thLu2, 0)} min</strong>, contre <strong>{nbf(G.thLu, 0)} min</strong> pour la première expérience.</>,
      tache: { type: 'qcm', q: 'Ce résultat confirme :', ...QCM.meth3,
        expl: 'À l’ordre 1, t½ = frac(ln 2|k) ne dépend pas de [A]₀ : diviser [A]₀ par 2 ne change pas t½ (aux erreurs de mesure près). À l’ordre 0, t½ aurait été divisé par 2.', indice: 'Rappelle-toi : à quel ordre t½ dépend-il de [A]₀ ?' } },
    { id: 'ordreS', titre: 'Une autre réaction', focus: ['scene'],
      texte: <>Autre suivi, sur une réaction <strong>fictive</strong> inventée pour la simulation : un <strong>substrat S</strong> jaune est hydrolysé par une enzyme, et on mesure son absorbance à <strong>420 nm</strong> (ε = 2,0 × 10⁴ L·mol⁻¹·cm⁻¹). Voici [S] en fonction du temps.</>,
      tache: { type: 'qcm', q: 'D’après ces mesures, la réaction est :', ...QCM.ordreS,
        expl: 'Les points [S](t) sont alignés sur une droite décroissante : [S] = [S]₀ − k t, la réaction est d’ordre 0 par rapport à S (enzyme saturée).', indice: 'Quelle méthode s’applique quand [A](t) est déjà une droite ?' } },
    { id: 'kS', titre: 'La constante de vitesse à l’ordre 0', focus: ['scene'],
      texte: <>À l’ordre 0, k = − pente de la droite [S](t), en mol·L⁻¹·min⁻¹. Le tableau donne [S] = <strong>{nbf(S0.c * 1e6, 2)} µmol/L</strong> à t = 0 et <strong>{nbf(S30.c * 1e6, 2)} µmol/L</strong> à t = 30 min.</>,
      tache: { type: 'num', q: 'Constante de vitesse k, en mol·L⁻¹·min⁻¹', carnet: 'k (substrat S)', unite: 'mol·L⁻¹·min⁻¹', vrai: KS2, tol: 0.08, affiche: v => sci(v, 2), cs: 2,
        pieges: [[KS2 * 1e6, 'Les concentrations sont en µmol/L : convertissez en mol/L (× 10^−6).'], [-KS2, 'k est positive : k = − pente.'], [(S0.c - S30.c), 'Divisez la variation de concentration par la durée (30 min).']],
        calcul: () => [`pente = frac(${nbf(S30.c * 1e6, 2)} − ${nbf(S0.c * 1e6, 2)}|30) = −${nbf(KS2 * 1e6, 2)} µmol·L⁻¹·min⁻¹.`, `k = ${nbf(KS2 * 1e6, 2)} × 10^−6 ≈ ${sci(KS2, 2)} mol·L⁻¹·min⁻¹.`], expl: `k = frac(${nbf(S0.c * 1e6, 2)} − ${nbf(S30.c * 1e6, 2)}|30) × 10^−6 ≈ ${sci(KS2, 2)} mol·L⁻¹·min⁻¹.`, indice: 'k = frac([S]₀ − [S]|t) ; 1 µmol/L = 10^−6 mol/L.' } },
    { id: 'court', titre: 'Un piège : le suivi trop court', focus: ['scene'],
      retenirTitre: 'À retenir : trois méthodes pour trouver l’ordre',
      retenir: <>
        <SvgMethodesCarte/>
        <ul style={puces}>
          <li>[A](t) droite → <strong>ordre 0</strong> ; {lnAA0} droite par l’origine → <strong>ordre 1</strong> ; dans les deux cas <strong>k = − pente</strong>.</li>
          <li>t½ proportionnel à [A]₀ → ordre 0 ; t½ indépendant de [A]₀ → ordre 1.</li>
        </ul></>,
      texte: <>Un élève n’a suivi la décoloration du bleu patenté que pendant <strong>5 min</strong>, avec une mesure par minute. Ses points semblent alignés sur une droite, et il conclut : « la réaction est d’ordre 0 ».</>,
      tache: { type: 'qcm', q: 'Que faut-il lui conseiller ?', ...QCM.court,
        expl: 'Sur une durée courte devant t½ (ici 5 min pour t½ ≈ 17 min), le début d’une exponentielle ressemble à une droite. Il faut suivre au moins 2 à 3 t½ pour voir la courbure et conclure.', indice: 'Compare la durée du suivi au temps de demi-réaction.' } },
    { id: 'bilan', titre: 'Le bilan', focus: [],
      retenirTitre: 'À retenir : un suivi exploitable',
      retenir: <>
        <SvgDureeCarte/>
        <ul style={puces}>
          <li>Suivre la réaction pendant au moins <strong>2 à 3 t½</strong>, avec t = 0 au mélange.</li>
          <li>Écarter les points trop proches du bruit (absorbance très faible) pour le tracé du logarithme.</li>
        </ul></>,
      texte: <>Tu sais réaliser et exploiter un suivi spectrophotométrique : passer de A à [A], tester l’ordre 0 ([A](t) droite) et l’ordre 1 ({lnAA0} droite par l’origine), trouver k avec son unité, lire t½ et confirmer l’ordre en changeant [A]₀. Explore avec la réaction mystère, ou relève les défis.</> },
  ];
  const hl = id => enGuide && ETAPES[Math.min(etape, ETAPES.length - 1)].focus.includes(id);
  const cadre = id => hl(id) ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {};

  const grC = (props = {}) => <GrapheMesures series={[{ pts: G.pts, couleur: R.couleur }]} mode="c" tMax={60} yMax={12} yStep={2} aria="Graphe : concentration du colorant en micromoles par litre en fonction du temps, points de mesure toutes les 5 minutes, décroissance de plus en plus lente." {...props}/>;
  const sceneDe = id => {
    switch (id) {
      case 'suivi': return { t: 'Le spectrophotomètre', e: <SceneSpectro lam={638} A={null} opacite={0.65} aria="Spectrophotomètre : une lampe, un réseau qui sélectionne la longueur d’onde 638 nanomètres, la cuve contenant la solution bleue, le détecteur et l’afficheur d’absorbance."/> };
      case 'origine': return { t: 'L’enregistrement brut', e: <GrapheMesures series={[{ pts: PALIER, couleur: R.couleur }]} mode="A" tMax={22} yMax={1.2} yStep={0.2} xStep={2} titreX="t (min) depuis le début de l’enregistrement" aria="Graphe de l’absorbance en fonction du temps depuis le début de l’enregistrement : un palier de trois points, puis une décroissance."/> };
      case 'beer': return { t: 'Une mesure à t = 10 min', e: <SceneSpectro lam={638} A={A10} opacite={0.08 + 0.6 * A10} t={10} aria={`Spectrophotomètre à 638 nanomètres : l’afficheur indique une absorbance de ${nbf(A10, 3)} à t égal 10 minutes.`}/> };
      case 'tableau': return { t: 'Les mesures', e: <><TableMesures pts={G.pts} avecC={!!fait.tableau}/>{fait.tableau && <div style={{ marginTop: 10 }}>{grC()}</div>}</> };
      case 'test0': return { t: 'Méthode 1 : [A] en fonction de t', e: grC({ series: [{ pts: G.pts, couleur: R.couleur, droite: dC }] }) };
      case 'test1': case 'k1': return { t: 'Méthode 2 : ln([A]/[A]₀) en fonction de t', e: <GrapheMesures series={[{ pts: lnPts, couleur: R.couleur, droite: id === 'test1' ? dLn : null }]} mode="ln" tMax={60} yMin={-2.5} yMax={0.5} yStep={0.5} aria="Graphe du logarithme du rapport des concentrations en fonction du temps : points alignés sur une droite décroissante qui passe par l’origine."/> };
      case 'th1': return { t: 'Lire t½ sur les mesures', e: grC({ demi: true }) };
      case 'meth3': return { t: 'Deux concentrations initiales', e: <GrapheMesures series={[{ pts: G.pts, couleur: R.couleur, nom: `[A]₀ ≈ ${nbf(G.pts[0].c * 1e6, 0)} µmol/L`, th: G.thLu }, { pts: G.pts2, couleur: R.couleur, plein: false, nom: `[A]₀ ≈ ${nbf(G.pts2[0].c * 1e6, 0)} µmol/L`, th: G.thLu2 }]} mode="c" tMax={60} yMax={12} yStep={2} aria="Graphe : deux séries de mesures, l’une partant de 10 et l’autre de 5 micromoles par litre ; les deux atteignent la moitié de leur valeur initiale vers 17 minutes."/> };
      case 'ordreS': return { t: 'Le substrat S (réaction fictive)', e: <GrapheMesures series={[{ pts: G.ptsS, couleur: S.couleur }]} mode="c" tMax={40} yMax={45} yStep={5} xStep={5} aria="Graphe : concentration du substrat S en fonction du temps, points alignés sur une droite décroissante."/> };
      case 'kS': return { t: 'Le substrat S (réaction fictive)', e: <><GrapheMesures series={[{ pts: G.ptsS, couleur: S.couleur }]} mode="c" tMax={40} yMax={45} yStep={5} xStep={5} aria="Graphe : concentration du substrat S en fonction du temps, droite décroissante."/><div style={{ marginTop: 10 }}><TableMesures pts={G.ptsS} avecC/></div></> };
      case 'court': return { t: 'Un suivi de 5 minutes', e: <GrapheMesures series={[{ pts: G.court, couleur: R.couleur, droite: dCourt }]} mode="c" tMax={5} yMax={12} yStep={2} xStep={1} aria="Graphe : six points de mesure entre 0 et 5 minutes, presque alignés sur une droite."/> };
      default: return null;
    }
  };
  const SC = sceneDe(idEtape);
  const scene = idEtape === 'pari' ? <div style={{ ...styleBoite, ...cadre('scene') }}>
      <PariDessine {...PARI} etat={pari} setEtat={setPari}/></div> : SC && (
    <div style={{ ...styleBoite, ...cadre('scene') }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{SC.t}</div>
      {SC.e}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const nouveauDefi = type => setDefi(type === 'ordre'
    ? { ...M.tirageDefiOrdre(), type, reps: { ordre: '', k: '' }, vue: 'c', verifie: false, corr: false }
    : { ...M.tirageDefiDemi(), type, reps: { th: '', k: '' }, vue: 'c', verifie: false, corr: false });
  function changerMode(md) { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); }
  function choisirDefi(t) { setTypeDefi(t); nouveauDefi(t); }
  const verifier = () => {
    const x = defi;
    const ok = x.type === 'ordre'
      ? (x.reps.ordre === String(x.ordre) && proche(lireNombre(x.reps.k), x.kData, M.tolDefi.k))
      : (proche(lireNombre(x.reps.th), x.thLu, M.tolDefi.th) && proche(lireNombre(x.reps.k), x.kLu, M.tolDefi.k));
    setDefi(y => ({ ...y, verifie: true, ok })); (x.type === 'ordre' ? noterA : noterB)(ok);
  };
  const change = (cle, v) => setDefi(x => ({ ...x, reps: { ...x.reps, [cle]: v }, verifie: false, corr: false }));
  const uK = o => (o === 0 ? 'mol·L⁻¹·min⁻¹' : 'min⁻¹');
  const diagnostic = () => {
    const x = defi, msgs = [];
    if (x.type === 'ordre') {
      const k = lireNombre(x.reps.k);
      if (!x.reps.ordre) return ['Choisissez un ordre.'];
      if (!Number.isFinite(k)) return ['Écrivez k sous forme d’un nombre (virgule ou point ; 2,5e-6 pour 2,5 × 10⁻⁶).'];
      if (x.reps.ordre !== String(x.ordre)) msgs.push(x.ordre === 0 ? 'Les points [A](t) sont alignés sur une droite : regardez le tracé [A] en fonction de t.' : 'Les points [A](t) dessinent une courbe qui s’aplatit, mais ln(frac([A]|[A]₀)) est une droite qui passe par l’origine.');
      else if (!proche(k, x.kData, M.tolDefi.k)) {
        if (x.ordre === 0 && proche(k, x.kData * 1e6, 0.15)) msgs.push('Les concentrations du tableau sont en µmol/L : k doit être en mol·L⁻¹·min⁻¹ (× 10^−6).');
        else msgs.push(x.ordre === 0 ? 'k = − pente de [A](t) : prenez deux points éloignés, k = frac([A]₁ − [A]₂|t₂ − t₁), en mol·L⁻¹·min⁻¹.' : 'k = − pente de ln(frac(A|A₀)) : avec un point éloigné, k = frac(−ln(frac(A|A₀))|t), en min⁻¹.');
        msgs.push(`Votre valeur est ${k > x.kData ? 'trop grande' : 'trop petite'}.`);
      }
      return msgs;
    }
    const th = lireNombre(x.reps.th), k = lireNombre(x.reps.k);
    if (!Number.isFinite(th) || !Number.isFinite(k)) return ['Écrivez deux nombres : t½ en min et k en min⁻¹.'];
    if (!proche(th, x.thLu, M.tolDefi.th)) msgs.push(`Cherchez l’instant où A vaut la moitié de A₀ = ${nbf(x.pts[0].A, 3)}, soit ${nbf(x.pts[0].A / 2, 3)}, en interpolant entre les deux mesures qui l’encadrent. Votre t½ est ${th > x.thLu ? 'trop grand' : 'trop petit'}.`);
    else if (!proche(k, M.LN2 / th, 0.05)) msgs.push(`Avec VOTRE t½ = ${fr(th)} min : k = frac(ln 2|t½) = frac(0,693|${fr(th)}) = ${nbf(M.LN2 / th, 3)} min⁻¹.`);
    return msgs;
  };
  const correction = () => {
    const x = defi;
    if (x.type === 'ordre') {
      const p = x.pts, a = p[0], b = p[p.length - 1];
      return x.ordre === 0
        ? `Ordre 0 : [A](t) est une droite. k = − pente ≈ frac(${nbf(a.c * 1e6, 2)} − ${nbf(b.c * 1e6, 2)}|${fr(b.t)}) µmol·L⁻¹·min⁻¹ ; la droite ajustée donne k ≈ ${sci(x.kData, 2)} mol·L⁻¹·min⁻¹.`
        : `Ordre 1 : ln(frac(A|A₀)) est une droite qui passe par l’origine. k = − pente ; la droite ajustée donne k ≈ ${nbf(x.kData, 3)} min⁻¹ (t½ = frac(ln 2|k) ≈ ${nbf(M.LN2 / x.kData, 1)} min).`;
    }
    return `A₀ = ${nbf(x.pts[0].A, 3)} : la moitié, ${nbf(x.pts[0].A / 2, 3)}, est atteinte vers t½ ≈ ${nbf(x.thLu, 1)} min (interpolation). k = frac(ln 2|t½) ≈ ${nbf(x.kLu, 3)} min⁻¹.`;
  };
  const Champ = (cle, nom, unite, id) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8, fontSize: 14 }}>
      <label htmlFor={id}>{nom}{unite ? ` (${unite})` : ''} =</label>
      <input value={defi.reps[cle]} id={id} onKeyDown={e2 => e2.key === 'Enter' && document.getElementById('sc-verif')?.click()} onChange={e2 => change(cle, e2.target.value)}
        style={{ width: 130, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/>
    </div>);
  const grapheDefi = d => {
    const lnD = M.pointsLn(d.pts), tMax = d.pts[d.pts.length - 1].t, cMax = Math.ceil(d.pts[0].c * 1e6 * 1.15 / 5) * 5 || 5;
    return d.vue === 'ln'
      ? <GrapheMesures series={[{ pts: lnD, couleur: '#7c3aed' }]} mode="ln" tMax={tMax} yMin={Math.floor(Math.min(...lnD.map(p => p.y)) * 2) / 2 - 0.5} yMax={0.5} yStep={0.5} xStep={d.dt * 2} aria="Graphe du logarithme du rapport des absorbances en fonction du temps pour la réaction du défi."/>
      : <GrapheMesures series={[{ pts: d.pts, couleur: '#7c3aed' }]} mode="c" tMax={tMax} yMax={cMax} yStep={cMax / 5} xStep={d.dt * 2} demi={d.type === 'demi'} aria="Graphe de la concentration en fonction du temps pour la réaction du défi."/>;
  };
  const voletDefi = defi && (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {[['ordre', 'Ordre et k'], ['demi', 't½ sur les mesures']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={defi.type === t} style={stylePetitBouton(defi.type === t, '#b45309')}>{l}</button>)}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.type === 'ordre' ? 'Défi : une réaction d’ordre inconnu' : 'Défi : le temps de demi-réaction'}</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{defi.type === 'ordre'
        ? <>On suit la disparition d’une espèce colorée X (les autres réactifs sont en excès) ; ε = <strong>{sci(defi.eps, 2)} L·mol⁻¹·cm⁻¹</strong>, ℓ = 1,0 cm, t = 0 au mélange. Trouvez l’<strong>ordre</strong> par rapport à X et la <strong>constante de vitesse k</strong> (2 chiffres significatifs).</>
        : <>Suivi d’une réaction d’ordre 1 (t = 0 au mélange). Lisez le <strong>temps de demi-réaction</strong> sur les mesures, puis donnez <strong>k</strong> (2 chiffres significatifs).</>}</div>
      <div role="group" aria-label="Tracé" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
        {[['c', '[A] en fonction de t'], ['ln', 'ln([A]/[A]₀) en fonction de t']].map(([v, l]) => <button key={v} onClick={() => setDefi(x => ({ ...x, vue: v }))} aria-pressed={defi.vue === v} style={stylePetitBouton(defi.vue === v, '#0369a1')}>{l}</button>)}
      </div>
      {grapheDefi(defi)}
      <details style={{ margin: '8px 0' }}><summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 14, minHeight: 32 }}>Tableau des mesures</summary><div style={{ marginTop: 6 }}><TableMesures pts={defi.pts} avecC avecLn/></div></details>
      {defi.type === 'ordre'
        ? <>
          <div style={{ marginBottom: 8, fontSize: 14 }}>
            <label htmlFor="sc-ordre" style={{ display: 'block', fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Ordre par rapport à X</label>
            <select id="sc-ordre" value={defi.reps.ordre} onChange={e2 => change('ordre', e2.target.value)} style={{ width: '100%', maxWidth: 300, minHeight: 42, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: '0 10px', fontSize: 15 }}>
              <option value="">— choisir —</option><option value="0">ordre 0</option><option value="1">ordre 1</option></select>
          </div>
          {Champ('k', 'Constante de vitesse k', defi.reps.ordre === '0' ? 'mol·L⁻¹·min⁻¹' : defi.reps.ordre === '1' ? 'min⁻¹' : '', 'sc-k')}
          <IndiceDefi cache={false}>Essayez les deux tracés : celui qui donne une droite indique l’ordre. k = − pente (prenez deux points éloignés). Unité : {uK(0)} à l’ordre 0, {uK(1)} à l’ordre 1.</IndiceDefi>
        </>
        : <>
          {Champ('th', 'Temps de demi-réaction t½', 'min', 'sc-th')}{Champ('k', 'Constante de vitesse k', 'min⁻¹', 'sc-k2')}
          <IndiceDefi cache={false}>t½ : instant où A vaut la moitié de A₀ (interpolez entre deux mesures). Ordre 1 : k = <Frac haut={<>ln 2</>} bas={<>t½</>} />.</IndiceDefi>
        </>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button id="sc-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi(defi.type)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5 }}>
        {defi.ok ? <div style={{ fontWeight: 700, color: '#15803d' }}>✓ Correct.</div> : <>
          <div style={{ fontWeight: 700, color: '#dc2626' }}>✗ Pas tout à fait.</div>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: KIT.txt }}>{diagnostic().map((m, i) => <li key={i}>{avecIndices(m)}</li>)}</ul>
          {defi.corr ? <div style={{ ...styleBoite, marginTop: 6, color: KIT.txt }}>{avecIndices(correction())}</div>
            : <button onClick={() => setDefi(x => ({ ...x, corr: true }))} style={{ ...stylePetitBouton(false), marginTop: 6 }}>Voir la correction</button>}
        </>}
      </div>}
    </div>);

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Une seule espèce colorée</strong> absorbe à la longueur d’onde choisie ; la loi de Beer-Lambert A = ε ℓ [A] est valable (solution diluée, A inférieure à 1,5 environ).</li>
      <li><strong>Bleu patenté</strong> : λmax = 638 nm et ε ≈ 1,1 × 10⁵ L·mol⁻¹·cm⁻¹ (valeur arrondie, déduite de l’absorptivité 0,200 L·mg⁻¹·cm⁻¹ de la monographie FAO/JECFA) ; la décoloration par l’eau de Javel en excès est modélisée par un pseudo-ordre 1, k = 0,040 min⁻¹ (valeur choisie).</li>
      <li><strong>Substrat S et réaction mystère</strong> : réactions fictives, valeurs inventées pour la simulation.</li>
      <li><strong>Bruit de mesure</strong> : chaque absorbance est affectée d’une erreur aléatoire indépendante, de loi normale (gaussienne) d’écart-type 0,006, puis arrondie au millième comme sur un afficheur. Les mesures du parcours sont toujours les mêmes ; celles de l’exploration et des défis changent.</li>
      <li><strong>Logarithme</strong> : les points dont l’absorbance est inférieure à 0,03 ne sont pas utilisés pour ln(A/A₀), car l’erreur relative y devient trop grande.</li>
      <li><strong>Droite ajustée</strong> : droite la plus proche des points (moindres carrés), passant par l’origine pour le tracé du logarithme ; elle aide à voir l’alignement, sans remplacer le jugement sur l’allure des points.</li>
      <li><strong>Corrigés des défis</strong> : ils sont calculés à partir des mesures affichées (et non d’une valeur cachée), avec une tolérance de 10 % pour tenir compte de la lecture graphique.</li>
      <li>Température constante pendant tout le suivi.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={!!ouv.hypo} onBascule={() => bascule('hypo')}>{hypotheses}</Section></div>);
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, '#b45309')}><Pic n="target"/>Défis</button>
    </span>);
  const aEssayer = (
    <ul style={liste}>
      <li>Choisis la réaction mystère : quel tracé donne une droite ? Vérifie avec « t½ selon [A]₀ ».</li>
      <li>Avec le bleu patenté, mets « Durée du suivi » à 5 min : les points semblent-ils alignés en [A](t) ? Et sur 60 min ?</li>
      <li>Retire le bruit, puis remets-le : sur quels points du tracé du logarithme le bruit se voit-il le plus ?</li>
      <li>Change la concentration initiale : la pente de ln([A]/[A]₀) change-t-elle ? Et celle de [S](t) ?</li>
    </ul>);
  const retenirExplore = (
    <ARetenir>
      <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
        <li>[A] = <Frac haut={<>A</>} bas={<>ε ℓ</>} /> ; t = 0 au mélange ; suivre au moins 2 à 3 t½</li>
        <li>Ordre 0 : [A](t) droite ; ordre 1 : {lnAA0} droite par l’origine ; k = − pente</li>
        <li>t½ proportionnel à [A]₀ (ordre 0) ou indépendant de [A]₀ (ordre 1)</li>
      </ul>
    </ARetenir>);
  const contexte = (
    <div style={{ ...styleBoite, marginBottom: 10, fontSize: 15, lineHeight: 1.6, color: KIT.txt }}>
      <div><span style={{ whiteSpace: 'nowrap' }}>bleu patenté + ClO⁻ (excès)</span> <span style={{ whiteSpace: 'nowrap' }}>→ produits incolores</span></div>
      <div style={{ color: KIT.txt2, fontSize: 14 }}>Suivi de l’absorbance à λ = 638 nm (seul le colorant absorbe) ; [colorant]₀ = 1,0 × 10⁻⁵ mol/L ; t = 0 au mélange.</div>
    </div>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .sc-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .sc-l1.cote { grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        .sc-col { display: flex; flex-direction: column; gap: 12px; }
        @media (min-width: 901px) { .sc-l1.cote .sc-carte { order: 2; } .sc-l1.cote .sc-main { order: 1; } }
        @media (max-width: 900px) { .sc-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .sc-in { animation: sc-fondu 0.35s ease-out; } @keyframes sc-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Suivi cinétique : déterminer l’ordre et la constante de vitesse</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 8, lineHeight: 1.5 }}>Un <strong>suivi cinétique</strong> mesure la concentration d’un réactif au cours du temps. Le bon <strong>tracé</strong> des mesures révèle l’<strong>ordre</strong> de la réaction et donne la <strong>constante de vitesse</strong>.</div>
      {enGuide && contexte}
      {!enExplore && <div className={`sc-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div className="sc-carte"><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : <div className="sc-carte">{panneauHypo}</div>}
        <div className="sc-main">
          {enDefi && defi && <div style={{ ...styleBoite, marginBottom: 12 }}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.type}`} etat={defi.type === 'ordre' ? suiviA : suiviB}/></div>}
          {enGuide && scene && <div className="sc-col"><div className="sc-in" key={idEtape}>{scene}</div></div>}
        </div>
      </div>}
      {enExplore && <>
        <div style={{ marginBottom: 12 }}><SuiviCinetiqueExplore/></div>
        <Section titre="À essayer" ouvert={!!ouv.essayer} onBascule={() => bascule('essayer')}>{aEssayer}</Section>
        <Section titre="À retenir" ouvert={!!ouv.retenir} onBascule={() => bascule('retenir')}>{retenirExplore}</Section>
      </>}
      {(enExplore || (enGuide && deja('bilan'))) && <div style={{ marginTop: 4 }}>{panneauHypo}</div>}
    </div>
  );
}
