import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section,
  BoutonsModes, ORANGE_GUIDE, avecIndices, lireNombre, proche, ARetenir, IndiceDefi, Frac } from "../commun";
import { NB } from "./Distillation";
import { Pic } from "../Pictos";
import * as M from "./loiVitesseModele";
import { QCM } from "./loiVitesseQcm";
import { LoiVitesseExplore, BecherGuide } from "./LoiVitesseExplore";
import { SceneBechers, GrapheC, GrapheDoublement, C, SvgLoiVitesseCarte, SvgOrdre0Carte, SvgOrdre1Carte, SvgMethodeCarte, SvgDemiVieCarte } from "./LoiVitesseSchemas";

const SIM_ID = 376, CLE_GUIDE = 'loi-vitesse-guide-v1';
declarerDefis(SIM_ID, [['loi', 'Établir la loi c(t) et calculer t½'], ['prevoir', 'Prévoir t½ pour une autre concentration initiale']]);

// ====================================================
//  SIM 376 — LOI DE VITESSE : ORDRE 0, ORDRE 1 ET TEMPS DE DEMI-RÉACTION (TSTL, enseignement PCM, séquence 5 « Cinétique d'une réaction chimique »).
//  Capacités visées (jamais affichées) : établir la loi d'évolution de la concentration d'une espèce en fonction du temps pour une réaction d'ordre 0
//  ou d'ordre 1 ; déterminer le temps de demi-réaction ; (en lien) déterminer la constante de vitesse sur une droite [A](t).
//  La détermination de l'ordre à partir d'un suivi cinétique est l'objet de la sim 377.
//  Situations originales (valeurs inventées, annoncées) : hydrolyse de l'urée par l'uréase saturée (ordre 0) ; décoloration du bleu patenté par l'eau
//  de Javel en excès (pseudo-ordre 1). Aucune situation du Moodle (eau oxygénée, peroxodisulfate, phosphine, N₂O₅, saccharose, méthanol) n'est reprise.
//  Modèle : loiVitesseModele.js (+ test). Schémas : LoiVitesseSchemas.jsx. Exploration animée : LoiVitesseExplore.jsx.
// ====================================================
const nbf = (v, d) => Number(v).toFixed(d).replace('.', ',');
const fr = x => String(x).replace('.', ',');
const sci = (x, cs = 2) => { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${m.replace('.', ',')}${NB}×${NB}10${[...String(Number(e))].map(c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]).join('')}`; };
const puces = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const liste = { margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const dAdt = <Frac haut={<>d[A]</>} bas={<>dt</>} />;
const IDS = ['loi', 'ordre0', 'equa0', 'ci0', 'k0', 'th0', 'equa1', 'calc1', 'unite1', 'th1', 'c0', 'epuise', 'bilan'];
const U = M.UREE, U2 = M.UREE2, CO = M.COLO, PG = M.PG;
const KU = 'mol·L⁻¹·min⁻¹';

export function SimulationLoiVitesse() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('loi');
  const [ouv, setOuv] = useState({});
  const [ex, setEx] = useState({ cU: 0.200, kiU: 1, cC: 2.0e-5, kiC: 1 });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const bascule = k => setOuv(o => ({ ...o, [k]: !o[k] }));
  const etape = guide.etape;
  const idEtape = IDS[Math.min(etape, IDS.length - 1)];
  const deja = id => etape >= IDS.indexOf(id);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'loi', titre: 'Vitesse et loi de vitesse', focus: ['scene'],
      texte: <>On étudie une réaction <strong>A + autres réactifs → produits</strong>, les autres réactifs étant <strong>en grand excès</strong>. La <strong>vitesse de disparition</strong> v de A (en mol·L⁻¹·min⁻¹) est la quantité de A qui disparaît par litre et par minute. Une <strong>loi de vitesse</strong> relie v à la concentration [A] : <strong>v = k [A]<sup>α</sup></strong>, où α est l’<strong>ordre</strong> de la réaction par rapport à A et k la <strong>constante de vitesse</strong> (elle ne dépend que de la réaction et de la température). On étudiera deux cas : <strong>α = 0</strong>, v = k, et <strong>α = 1</strong>, v = k [A].</>,
      tache: { type: 'qcm', q: 'Pour une réaction d’ordre 1 par rapport à A (v = k [A]), si [A] est divisée par 2, la vitesse de disparition de A :', ...QCM.loi,
        expl: 'v = k [A] : la vitesse est proportionnelle à [A]. Si [A] est divisée par 2, v l’est aussi.', indice: 'Dans v = k [A], k ne change pas : que devient le produit quand [A] est divisée par 2 ?' } },
    { id: 'ordre0', titre: 'Une enzyme saturée', focus: ['scene'],
      texte: <>À gauche, l’<strong>urée</strong> (ronds blancs) est hydrolysée : CO(NH₂)₂ + H₂O → CO₂ + 2 NH₃, une réaction catalysée par une enzyme, l’<strong>uréase</strong> (formes vertes). L’urée est en <strong>très grand excès</strong> : chaque enzyme a toujours une molécule d’urée dans sa poche et travaille à son rythme maximal. On part de [urée]₀ = <strong>0,200 mol/L</strong>. Lance la réaction et regarde la puce « Disparu par minute ».</>,
      tache: { type: 'qcm', q: 'Tant qu’il reste de l’urée, la vitesse de disparition reste la même. Par rapport à l’urée, la réaction est :', ...QCM.ordre0,
        expl: 'La vitesse ne dépend pas de la concentration en urée : v = k [urée]⁰ = k. La réaction est d’ordre 0 par rapport à l’urée.', indice: 'v = k [A]^α : quelle valeur de α rend v indépendante de [A] ?' } },
    { id: 'equa0', titre: 'L’équation différentielle de l’ordre 0', focus: ['scene'],
      retenirTitre: 'À retenir : loi de vitesse et ordre',
      retenir: <>
        <SvgLoiVitesseCarte/>
        <ul style={puces}>
          <li><strong>v = k [A]<sup>α</sup></strong> : α est l’ordre par rapport à A, k la constante de vitesse (elle dépend de la réaction et de la température).</li>
          <li><strong>Ordre 0</strong> : v ne dépend pas de [A] ; <strong>ordre 1</strong> : v est proportionnelle à [A].</li>
        </ul></>,
      texte: <>La vitesse de disparition s’écrit avec la dérivée de [A] : <strong>v = −{dAdt}</strong> (le signe − rend v positive, car [A] diminue). À l’ordre 0, v = k, donc <strong>−{dAdt} = k</strong>, soit <strong>{dAdt} = −k</strong>. C’est une équation différentielle de la forme <strong>y′ = a</strong>, avec a constant : sa dérivée est constante.</>,
      tache: { type: 'qcm', q: 'La solution générale de frac(d[A]|dt) = −k (C étant une constante) est :', ...QCM.equa0,
        expl: 'Une fonction dont la dérivée vaut la constante −k est une fonction affine : [A](t) = −k t + C.', indice: 'Quelle fonction du temps a pour dérivée une constante −k ?' } },
    { id: 'ci0', titre: 'La condition initiale', focus: ['scene'],
      texte: <>On fixe la constante C avec la <strong>condition initiale</strong> : à t = 0, [A](0) = −k × 0 + C = [A]₀, donc <strong>C = [A]₀</strong>. La loi d’ordre 0 est : <strong>[A](t) = [A]₀ − k t</strong>. Pour l’urée : [urée]₀ = <strong>0,200 mol/L</strong> et k = <strong>4,0 × 10⁻³ {KU}</strong>.</>,
      tache: { type: 'num', q: 'Concentration en urée à t = 30 min, en mol/L', carnet: '[urée] à 30 min', unite: 'mol/L', vrai: PG.c4, tol: 0.03, affiche: v => nbf(v, 3), cs: 2,
        pieges: [[U.k * 30, 'C’est la concentration d’urée disparue (k t) : il reste [A]₀ − k t.'], [U.c0 * Math.exp(-U.k * 30), 'C’est la loi de l’ordre 1 : ici l’ordre est 0, [A] = [A]₀ − k t.'], [U.c0 - U.k, 'Il faut multiplier k par la durée t = 30 min.']],
        calcul: () => ['[urée] = [urée]₀ − k t = 0,200 − 4,0 × 10^−3 × 30.', '[urée] = 0,200 − 0,120 = 0,080 mol/L.'], expl: '[urée] = 0,200 − 4,0 × 10^−3 × 30 = 0,080 mol/L.', indice: '[A](t) = [A]₀ − k t, avec t en minutes car k est en mol·L⁻¹·min⁻¹.' } },
    { id: 'k0', titre: 'Lire k sur la droite', focus: ['scene'],
      texte: <>À l’ordre 0, la courbe [A](t) est une <strong>droite</strong> de coefficient directeur <strong>−k</strong> : <strong>k = − pente</strong>. Unité de k : celle de v, ici {KU}. Avec <strong>plus d’uréase</strong>, la droite ci-dessous part de 0,200 mol/L. Lis la concentration au point marqué à <strong>t = 20 min</strong>, puis calcule k.</>,
      tache: { type: 'num', q: 'Constante de vitesse k de cette préparation, en mol·L⁻¹·min⁻¹', carnet: 'k (autre préparation)', unite: KU, vrai: PG.k5, tol: 0.10, affiche: v => sci(v, 2), cs: 2,
        pieges: [[-PG.k5, 'k est positive : k = − pente, et la pente est négative.'], [PG.cLu5 / 20, 'Utilisez la variation de concentration : (0,200 − [A]) entre t = 0 et t = 20 min.'], [U2.c0 - PG.cLu5, 'Divisez la variation de concentration par la durée (20 min).']],
        calcul: () => ['On lit [A] ≈ 0,110 mol/L à t = 20 min.', 'pente = frac(0,110 − 0,200|20 − 0) = −4,5 × 10^−3 mol·L⁻¹·min⁻¹.', 'k = − pente = 4,5 × 10^−3 mol·L⁻¹·min⁻¹.'], expl: 'k = frac(0,200 − 0,110|20) = 4,5 × 10^−3 mol·L⁻¹·min⁻¹.', indice: 'pente = frac(Δ[A]|Δt) entre deux points de la droite ; k = − pente.' } },
    { id: 'th0', titre: 'Le temps de demi-réaction à l’ordre 0', focus: ['scene'],
      texte: <>Le <strong>temps de demi-réaction t½</strong> est la durée au bout de laquelle la moitié du réactif A a disparu : [A](t½) = <Frac haut={<>[A]₀</>} bas={<>2</>} />. À l’ordre 0 : [A]₀ − k t½ = <Frac haut={<>[A]₀</>} bas={<>2</>} />, d’où <strong>t½ = <Frac haut={<>[A]₀</>} bas={<>2k</>} /></strong>. On revient à la première préparation d’urée : [urée]₀ = <strong>0,200 mol/L</strong>, k = <strong>4,0 × 10⁻³ {KU}</strong>.</>,
      tache: { type: 'num', q: 'Temps de demi-réaction t½ de l’hydrolyse de l’urée, en min', carnet: 't½ de l’urée', unite: 'min', vrai: PG.th0, tol: 0.03, affiche: v => nbf(v, 0), cs: 2,
        pieges: [[U.c0 / U.k, 'C’est la durée d’épuisement total ([A] = 0) : pour t½, on divise par 2k.'], [M.LN2 / U.k, 'frac(ln 2|k) vaut pour l’ordre 1 ; à l’ordre 0, t½ = frac([A]₀|2k).'], [U.c0 / 2, 'Il faut diviser par k : t½ = frac([A]₀|2k).']],
        calcul: () => ['t½ = frac([A]₀|2k) = frac(0,200|2 × 4,0 × 10^−3).', 't½ = 25 min.'], expl: 't½ = frac(0,200|8,0 × 10^−3) = 25 min.', indice: 't½ = frac([A]₀|2k), avec k en mol·L⁻¹·min⁻¹ : t½ sort en minutes.' } },
    { id: 'equa1', titre: 'L’ordre 1 : l’équation y′ = a y', focus: ['scene'],
      retenirTitre: 'À retenir : réaction d’ordre 0',
      retenir: <>
        <SvgOrdre0Carte/>
        <ul style={puces}>
          <li><strong>[A](t) = [A]₀ − k t</strong> : une droite de pente −k ; k en mol·L⁻¹·min⁻¹ (ou mol·L⁻¹·s⁻¹).</li>
          <li><strong>t½ = <Frac haut={<>[A]₀</>} bas={<>2k</>} /></strong> : proportionnel à [A]₀ ; A est épuisé à t = <Frac haut={<>[A]₀</>} bas={<>k</>} />.</li>
        </ul></>,
      texte: <>À droite, un colorant alimentaire bleu, le <strong>bleu patenté</strong> (losanges), est décoloré par les ions hypochlorite ClO⁻ de l’<strong>eau de Javel</strong>, en très grand excès (points gris) : bleu patenté + ClO⁻ → produits incolores. La vitesse est proportionnelle à [colorant] : <strong>ordre 1</strong>, v = k [A]. Donc <strong>{dAdt} = −k [A]</strong> : une équation de la forme <strong>y′ = a y</strong>, dont les solutions sont <strong>y = C e<sup>a t</sup></strong>. Avec [A](0) = [A]₀, on trouve C.</>,
      tache: { type: 'qcm', q: 'La solution de frac(d[A]|dt) = −k [A] qui vérifie [A](0) = [A]₀ est :', ...QCM.equa1,
        expl: 'y′ = a y a pour solutions C exp(a t) ; ici a = −k et, à t = 0, C e⁰ = C = [A]₀. Donc [A](t) = [A]₀ e⁻ᵏᵗ.', indice: 'Remplace a par −k dans y = C exp(a t), puis écris la valeur à t = 0.' } },
    { id: 'calc1', titre: 'Calculer avec la loi d’ordre 1', focus: ['scene'],
      texte: <>Pour le colorant : [colorant]₀ = <strong>2,0 × 10⁻⁵ mol/L</strong> et k = <strong>0,040 min⁻¹</strong>. On utilise <strong>[A](t) = [A]₀ e<sup>−k t</sup></strong>, avec k et t dans la même unité de temps.</>,
      tache: { type: 'num', q: 'Concentration en colorant à t = 30 min, en mol/L', carnet: '[colorant] à 30 min', unite: 'mol/L', vrai: PG.c8, tol: 0.04, affiche: v => sci(v, 2), cs: 2,
        pieges: [[CO.c0 * Math.exp(-CO.k), 'Dans l’exponentielle, il faut k × t = 0,040 × 30 = 1,2.'], [CO.c0 * (1 - Math.exp(-CO.k * 30)), 'C’est la concentration de colorant disparu : il reste [A]₀ exp(−k t).'], [CO.c0 * Math.exp(CO.k * 30), 'L’exposant est négatif : [A] diminue.']],
        calcul: () => ['k t = 0,040 × 30 = 1,2.', '[colorant] = 2,0 × 10^−5 × exp(−1,2) = 2,0 × 10^−5 × 0,301.', '[colorant] ≈ 6,0 × 10^−6 mol/L.'], expl: '[colorant] = 2,0 × 10^−5 × exp(−1,2) ≈ 6,0 × 10^−6 mol/L.', indice: 'Calcule d’abord k t, puis exp(−k t) avec la touche exp de la calculatrice.' } },
    { id: 'unite1', titre: 'L’unité de k à l’ordre 1', focus: ['scene'],
      texte: <>La constante de vitesse n’a pas la même unité selon l’ordre. Raisonne avec la loi de vitesse <strong>v = k [A]</strong> : v est en {KU} et [A] en mol·L⁻¹. Voici la courbe [colorant](t), en µmol/L (1 µmol/L = 10⁻⁶ mol/L).</>,
      tache: { type: 'qcm', q: 'À l’ordre 1, k s’exprime en :', ...QCM.unite1,
        expl: 'k = frac(v|[A]) : (mol·L⁻¹·min⁻¹) divisé par (mol·L⁻¹) donne min⁻¹. C’est pourquoi k t est sans unité dans exp(−k t).', indice: 'k = frac(v|[A]) : simplifie les unités.' } },
    { id: 'th1', titre: 'Le temps de demi-réaction à l’ordre 1', focus: ['scene'],
      texte: <>À l’ordre 1 : [A]₀ e<sup>−k t½</sup> = <Frac haut={<>[A]₀</>} bas={<>2</>} />, donc e<sup>−k t½</sup> = <Frac haut={<>1</>} bas={<>2</>} />, soit −k t½ = ln <Frac haut={<>1</>} bas={<>2</>} /> = −ln 2 : <strong>t½ = <Frac haut={<>ln 2</>} bas={<>k</>} /></strong>. Pour le colorant, k = <strong>0,040 min⁻¹</strong>. Les pointillés orange repèrent la moitié de [A]₀ sur la courbe.</>,
      tache: { type: 'num', q: 'Temps de demi-réaction t½ de la décoloration, en min', carnet: 't½ du colorant', unite: 'min', vrai: PG.th1, tol: 0.03, affiche: v => nbf(v, 1), cs: 2,
        pieges: [[1 / CO.k, 'Il manque ln 2 : t½ = frac(ln 2|k).'], [CO.k / M.LN2, 'On divise ln 2 par k, pas l’inverse.'], [CO.c0 / (2 * CO.k), 'frac([A]₀|2k) vaut pour l’ordre 0 ; à l’ordre 1, t½ = frac(ln 2|k).']],
        calcul: () => ['t½ = frac(ln 2|k) = frac(0,693|0,040).', 't½ ≈ 17 min.'], expl: 't½ = frac(0,693|0,040) ≈ 17 min.', indice: 't½ = frac(ln 2|k), avec ln 2 ≈ 0,693 ; k en min⁻¹ donne t½ en minutes.' } },
    { id: 'c0', titre: 'Et si on double [A]₀ ?', focus: ['scene'],
      texte: <>Les formules donnent une différence importante entre les deux ordres. Pour la vérifier, on refait chaque expérience avec une concentration initiale <strong>deux fois plus grande</strong> (trait plein) et on compare à la première (pointillés). Les points orange marquent l’instant où chaque courbe atteint la moitié de sa valeur de départ.</>,
      tache: { type: 'qcm', q: 'Quand on double la concentration initiale [A]₀, le temps de demi-réaction :', ...QCM.c0,
        expl: 'Ordre 0 : t½ = frac([A]₀|2k) est proportionnel à [A]₀, il double. Ordre 1 : t½ = frac(ln 2|k) ne dépend pas de [A]₀.', indice: 'Compare, dans chaque graphique, les abscisses des deux points orange.' } },
    { id: 'epuise', titre: 'La fin d’une réaction d’ordre 0', focus: ['scene'],
      retenirTitre: 'À retenir : réaction d’ordre 1',
      retenir: <>
        <SvgOrdre1Carte/>
        <ul style={puces}>
          <li><strong>[A](t) = [A]₀ e<sup>−k t</sup></strong> : solution de <Frac haut={<>d[A]</>} bas={<>dt</>} /> = −k [A] ; k en min⁻¹ (ou s⁻¹).</li>
          <li><strong>t½ = <Frac haut={<>ln 2</>} bas={<>k</>} /></strong>, indépendant de [A]₀ : [A] est divisée par 2 à chaque t½.</li>
        </ul></>,
      texte: <>À l’ordre 1, [A] ne s’annule jamais en un temps fini. À l’ordre 0, la droite [A]₀ − k t atteint <strong>zéro</strong> : le réactif est épuisé. En réalité, quand il reste très peu d’urée, les enzymes ne sont plus saturées : la vitesse diminue et le <strong>modèle d’ordre 0 cesse d’être valable</strong> juste avant la fin. Urée : [urée]₀ = <strong>0,200 mol/L</strong>, k = <strong>4,0 × 10⁻³ {KU}</strong>.</>,
      tache: { type: 'num', q: 'Date à laquelle le modèle d’ordre 0 prévoit l’épuisement de l’urée, en min', carnet: 'épuisement de l’urée', unite: 'min', vrai: PG.tEp, tol: 0.03, affiche: v => nbf(v, 0), cs: 2,
        pieges: [[PG.th0, 'C’est t½ : à cette date il reste la moitié de l’urée. L’épuisement correspond à [A] = 0.'], [U.c0 * U.k, 'Divisez [A]₀ par k : [A]₀ − k t = 0 donne t = frac([A]₀|k).']],
        calcul: () => ['[A]₀ − k t = 0 donne t = frac([A]₀|k).', 't = frac(0,200|4,0 × 10^−3) = 50 min (soit 2 t½).'], expl: 't = frac(0,200|4,0 × 10^−3) = 50 min.', indice: 'Cherche t tel que [A]₀ − k t = 0.' } },
    { id: 'bilan', titre: 'Le bilan', focus: [],
      retenirTitre: 'À retenir : la méthode et le temps de demi-réaction',
      retenir: <>
        <SvgMethodeCarte/><SvgDemiVieCarte/>
        <ul style={puces}>
          <li>Établir [A](t) : v = −<Frac haut={<>d[A]</>} bas={<>dt</>} />, loi de vitesse, équation différentielle, condition initiale [A](0) = [A]₀.</li>
          <li><strong>t½</strong> double avec [A]₀ à l’ordre 0 ; il ne dépend pas de [A]₀ à l’ordre 1.</li>
        </ul></>,
      texte: <>Tu sais établir la loi [A](t) d’une réaction d’ordre 0 ([A]₀ − k t) ou d’ordre 1 ([A]₀ e<sup>−k t</sup>) à partir de la loi de vitesse, donner l’unité de k et calculer le temps de demi-réaction. La simulation suivante, « Suivi cinétique », montre comment <strong>reconnaître l’ordre</strong> à partir de mesures. Explore les deux béchers, ou relève les défis.</> },
  ];
  const hl = id => enGuide && ETAPES[Math.min(etape, ETAPES.length - 1)].focus.includes(id);
  const cadre = id => hl(id) ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {};

  const sceneDe = id => {
    const ure = (mes, aria) => <BecherGuide key={id} type="ure" c0={U.c0} k={U.k} tMaxMin={60} mesures={mes} aria={aria}/>;
    const col = (mes, aria) => <BecherGuide key={id} type="col" c0={CO.c0} k={CO.k} tMaxMin={60} mesures={mes} aria={aria}/>;
    const grU = (props, aria) => <GrapheC courbes={[{ ordre: 0, c0: U.c0, k: U.k, couleur: C.ure }]} tMax={60} cMax={0.25} yStep={0.05} aria={aria} {...props}/>;
    const grC = (props, aria) => <GrapheC courbes={[{ ordre: 1, c0: CO.c0, k: CO.k, couleur: C.col }]} tMax={60} cMax={2.5e-5} yStep={0.5e-5} ech="umol" titreY="[colorant] (µmol/L)" aria={aria} {...props}/>;
    switch (id) {
      case 'loi': return { t: 'Deux réactions étudiées', e: <SceneBechers qui="deux" aria="Deux béchers : à gauche, de l’urée avec une enzyme, l’uréase ; à droite, un colorant bleu avec des ions hypochlorite en excès."/> };
      case 'ordre0': return { t: 'Hydrolyse de l’urée par l’uréase', e: ure(['t', 'c', 'v'], 'Bécher d’urée et d’uréase : les molécules d’urée disparaissent au fil des minutes ; chaque enzyme reste occupée.') };
      case 'equa0': case 'ci0': return { t: 'Hydrolyse de l’urée par l’uréase', e: ure(['t'], 'Bécher d’urée et d’uréase : les molécules d’urée disparaissent au fil des minutes.') };
      case 'k0': return { t: 'Une autre préparation, avec plus d’uréase', e: grU({ courbes: [{ ordre: 0, c0: U2.c0, k: U2.k, couleur: C.ure }], points: [{ t: 0, c: U2.c0 }, { t: U2.tLu, c: PG.cLu5 }], titreY: '[urée] (mol/L)' }, 'Graphe : concentration en urée en fonction du temps, droite décroissante partant de 0,200 mol par litre ; deux points marqués à t égal 0 et à t égal 20 minutes.') };
      case 'th0': return { t: 'Concentration en urée au cours du temps', e: grU({ titreY: '[urée] (mol/L)' }, 'Graphe : concentration en urée en fonction du temps, droite décroissante partant de 0,200 mol par litre.') };
      case 'equa1': return { t: 'Décoloration du bleu patenté', e: col(['t', 'c', 'v'], 'Bécher de colorant bleu et d’ions hypochlorite : la couleur pâlit et les losanges de colorant disparaissent de moins en moins vite.') };
      case 'calc1': return { t: 'Décoloration du bleu patenté', e: col(['t'], 'Bécher de colorant bleu et d’ions hypochlorite : la couleur pâlit au fil des minutes.') };
      case 'unite1': return { t: 'Concentration en colorant au cours du temps', e: grC({}, 'Graphe : concentration en colorant en micromoles par litre, courbe exponentielle décroissante partant de 20.') };
      case 'th1': return { t: 'Concentration en colorant au cours du temps', e: grC({ demi: true }, 'Graphe : concentration en colorant, courbe exponentielle décroissante ; pointillés orange au niveau de la moitié de la concentration initiale.') };
      case 'c0': return { t: 'Doubler la concentration initiale', e: <GrapheDoublement aria="Deux graphes. Ordre 0 : avec une concentration initiale double, la droite atteint sa moitié deux fois plus tard. Ordre 1 : les deux courbes atteignent leur moitié au même instant."/> };
      case 'epuise': return { t: 'Concentration en urée au cours du temps', e: grU({ titreY: '[urée] (mol/L)' }, 'Graphe : concentration en urée, droite décroissante partant de 0,200 mol par litre jusqu’à zéro.') };
      default: return null;
    }
  };
  const SC = sceneDe(idEtape);
  const scene = SC && (
    <div style={{ ...styleBoite, ...cadre('scene') }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{SC.t}</div>
      {SC.e}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const nouveauDefi = type => setDefi(type === 'loi'
    ? { ...M.tirageDefiLoi(), type, reps: { c: '', th: '' }, verifie: false, corr: false }
    : { ...M.tirageDefiPrevoir(), type, reps: { k: '', th: '' }, verifie: false, corr: false });
  function changerMode(md) { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); }
  function choisirDefi(t) { setTypeDefi(t); nouveauDefi(t); }
  const fC = (c, ordre) => (ordre === 0 ? `${nbf(c, 3)}${NB}mol/L` : `${sci(c, 2)}${NB}mol/L`);
  const fK = (k, ordre) => (ordre === 0 ? `${sci(k, 2)}${NB}${KU}` : `${nbf(k, 3)}${NB}min⁻¹`);
  const verifier = () => {
    const x = defi;
    const ok = x.type === 'loi'
      ? (proche(lireNombre(x.reps.c), x.c, M.tolDefi.c) && proche(lireNombre(x.reps.th), x.th, M.tolDefi.th))
      : (proche(lireNombre(x.reps.k), x.k, M.tolDefi.k) && proche(lireNombre(x.reps.th), x.thb, M.tolDefi.th));
    setDefi(y => ({ ...y, verifie: true, ok })); (x.type === 'loi' ? noterA : noterB)(ok);
  };
  const change = (cle, v) => setDefi(x => ({ ...x, reps: { ...x.reps, [cle]: v }, verifie: false, corr: false }));
  const diagnostic = () => {
    const x = defi, msgs = [];
    if (x.type === 'loi') {
      const c = lireNombre(x.reps.c), th = lireNombre(x.reps.th);
      if (!Number.isFinite(c) || !Number.isFinite(th)) return ['Écrivez deux nombres (virgule ou point ; 2,0e-5 pour 2,0 × 10⁻⁵) : la concentration en mol/L et t½ en min.'];
      if (!proche(c, x.c, M.tolDefi.c)) {
        const autre = M.conc(1 - x.ordre, x.c0, x.ordre === 0 ? x.k : x.k, x.t);
        msgs.push(proche(c, autre, 0.05) ? `Vous avez utilisé la loi de l’ordre ${1 - x.ordre}. Ici l’ordre est ${x.ordre} : [A] = ${x.ordre === 0 ? '[A]₀ − k t' : '[A]₀ exp(−k t)'}.`
          : proche(c, x.c0 - x.c, 0.05) ? 'Vous avez la concentration disparue : demandez-vous ce qu’il RESTE.'
            : `Remplacez dans ${x.ordre === 0 ? '[A] = [A]₀ − k t' : '[A] = [A]₀ exp(−k t)'} : [A]₀ = ${fC(x.c0, x.ordre)}, k = ${fK(x.k, x.ordre)}, t = ${x.t} min. Votre valeur est ${c > x.c ? 'trop grande' : 'trop petite'}.`);
      }
      if (!proche(th, x.th, M.tolDefi.th)) msgs.push(x.ordre === 0 ? `À l’ordre 0, t½ = frac([A]₀|2k).${proche(th, M.LN2 / x.k, 0.05) ? ' Vous avez pris frac(ln 2|k), qui vaut pour l’ordre 1.' : ''}` : `À l’ordre 1, t½ = frac(ln 2|k).${proche(th, x.c0 / (2 * x.k), 0.05) ? ' Vous avez pris frac([A]₀|2k), qui vaut pour l’ordre 0.' : ''}`);
      return msgs;
    }
    const k = lireNombre(x.reps.k), th = lireNombre(x.reps.th);
    if (!Number.isFinite(k) || !Number.isFinite(th)) return ['Écrivez deux nombres : k (dans l’unité indiquée) et le nouveau t½ en min.'];
    if (!proche(k, x.k, M.tolDefi.k)) msgs.push(x.ordre === 0 ? `À l’ordre 0, t½ = frac([A]₀|2k) donne k = frac([A]₀|2 t½) = frac(${fr(x.c0)}|2 × ${x.th}).` : `À l’ordre 1, t½ = frac(ln 2|k) donne k = frac(ln 2|t½) = frac(0,693|${x.th}).`);
    if (!proche(th, x.thb, M.tolDefi.th)) msgs.push(x.ordre === 0 ? `À l’ordre 0, t½ est proportionnel à [A]₀ : ici [A]₀ est multiplié par ${fr(x.f)}.` : 'À l’ordre 1, t½ ne dépend pas de la concentration initiale.');
    return msgs;
  };
  const correction = () => {
    const x = defi;
    if (x.type === 'loi') return x.ordre === 0
      ? `Ordre 0 : [A] = [A]₀ − k t = ${fr(x.c0)} − ${sci(x.k, 2)} × ${x.t} = ${nbf(x.c, 3)} mol/L ; t½ = frac([A]₀|2k) = frac(${fr(x.c0)}|2 × ${sci(x.k, 2)}) = ${nbf(x.th, 1)} min.`
      : `Ordre 1 : [A] = [A]₀ exp(−k t) = ${sci(x.c0, 2)} × exp(−${fr(x.k)} × ${x.t}) = ${sci(x.c, 2)} mol/L ; t½ = frac(ln 2|k) = frac(0,693|${fr(x.k)}) = ${nbf(x.th, 1)} min.`;
    return x.ordre === 0
      ? `Ordre 0 : k = frac([A]₀|2 t½) = frac(${fr(x.c0)}|2 × ${x.th}) = ${sci(x.k, 2)} mol·L⁻¹·min⁻¹. Nouveau t½ = frac(${fr(+(x.c0b).toFixed(3))}|2k) = ${nbf(x.thb, 1)} min (proportionnel à [A]₀).`
      : `Ordre 1 : k = frac(ln 2|t½) = frac(0,693|${x.th}) = ${nbf(x.k, 4)} min⁻¹. Nouveau t½ = frac(ln 2|k) = ${nbf(x.thb, 1)} min : il ne dépend pas de [A]₀.`;
  };
  const Champ = (cle, nom, unite, id) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8, fontSize: 14 }}>
      <label htmlFor={id}>{nom}{unite ? ` (${unite})` : ''} =</label>
      <input value={defi.reps[cle]} id={id} onKeyDown={e2 => e2.key === 'Enter' && document.getElementById('lv-verif')?.click()} onChange={e2 => change(cle, e2.target.value)}
        style={{ width: 130, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/>
    </div>);
  const nomOrdre = o => (o === 0 ? 'd’ordre 0' : 'd’ordre 1');
  const voletDefi = defi && (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {[['loi', 'Loi [A](t) et t½'], ['prevoir', 'Prévoir t½']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={defi.type === t} style={stylePetitBouton(defi.type === t, '#b45309')}>{l}</button>)}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.type === 'loi' ? 'Défi : établir la loi et calculer t½' : 'Défi : prévoir le temps de demi-réaction'}</div>
      {defi.type === 'loi'
        ? <>
          <div style={{ ...lbl, marginBottom: 8 }}>Une réaction A + autres réactifs (en excès) → produits est <strong>{nomOrdre(defi.ordre)}</strong> par rapport à A. Concentration initiale : [A]₀ = <strong>{fC(defi.c0, defi.ordre)}</strong> ; constante de vitesse : k = <strong>{fK(defi.k, defi.ordre)}</strong>. Donnez la concentration [A] à t = <strong>{defi.t}{NB}min</strong> et le temps de demi-réaction (2 chiffres significatifs).</div>
          {Champ('c', `[A] à t = ${defi.t} min`, 'mol/L', 'lv-c')}{Champ('th', 'Temps de demi-réaction t½', 'min', 'lv-th')}
          <IndiceDefi cache={false}>Ordre 0 : [A] = [A]₀ − k t et t½ = <Frac haut={<>[A]₀</>} bas={<>2k</>} />. Ordre 1 : [A] = [A]₀ e<sup>−k t</sup> et t½ = <Frac haut={<>ln 2</>} bas={<>k</>} />. Écrivez 2,0 × 10⁻⁵ sous la forme 2,0e-5.</IndiceDefi>
        </>
        : <>
          <div style={{ ...lbl, marginBottom: 8 }}>Une réaction est <strong>{nomOrdre(defi.ordre)}</strong> par rapport au réactif A. Avec [A]₀ = <strong>{fC(defi.c0, defi.ordre)}</strong>, on mesure t½ = <strong>{defi.th}{NB}min</strong>. Donnez la constante de vitesse k, puis le temps de demi-réaction si l’on part de [A]₀ = <strong>{fC(defi.c0b, defi.ordre)}</strong> (même température).</div>
          {Champ('k', 'Constante de vitesse k', defi.ordre === 0 ? KU : 'min⁻¹', 'lv-k')}{Champ('th', 'Nouveau t½', 'min', 'lv-th2')}
          <IndiceDefi cache={false}>Isolez k dans l’expression de t½ de cet ordre, puis recalculez t½ avec la nouvelle concentration initiale.</IndiceDefi>
        </>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button id="lv-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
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
      <li><strong>Température et volume constants</strong> : k ne varie pas pendant la réaction (elle dépend de la température).</li>
      <li><strong>Un seul réactif compte</strong> : les autres réactifs (eau, ions hypochlorite) sont en si grand excès que leur concentration ne change presque pas ; leur effet est inclus dans k (on parle de pseudo-ordre).</li>
      <li><strong>Ordre 0 de l’urée</strong> : valable tant que l’uréase est saturée, c’est-à-dire tant que l’urée reste en grand excès devant l’enzyme ; tout à la fin, la vitesse diminue et le modèle n’est plus valable. Plus d’enzyme donne un k plus grand.</li>
      <li><strong>Ordre 1 du colorant</strong> : la décoloration du bleu patenté par l’eau de Javel est modélisée par une loi d’ordre 1 par rapport au colorant ; l’équation est écrite sans coefficients (produits incolores).</li>
      <li><strong>Valeurs inventées pour la simulation</strong> : concentrations et constantes de vitesse (urée : 0,200 mol/L, k = 4,0 × 10⁻³ mol·L⁻¹·min⁻¹ ; colorant : 2,0 × 10⁻⁵ mol/L, k = 0,040 min⁻¹) sont des ordres de grandeur choisis, pas des données de laboratoire.</li>
      <li><strong>Dessin</strong> : le nombre de molécules dessinées est proportionnel à la concentration ; le temps est accéléré (1 s d’animation pour plusieurs minutes).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={!!ouv.hypo} onBascule={() => bascule('hypo')}>{hypotheses}</Section></div>);
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, '#b45309')}><Pic n="target"/>Défis</button>
    </span>);
  const aEssayer = (
    <ul style={liste}>
      <li>Double [A]₀ de l’urée avec la poignée, puis relance : son t½ double-t-il ? Fais de même avec le colorant.</li>
      <li>Mets « forte » quantité d’uréase : que devient la pente de la droite ? et la date d’épuisement ?</li>
      <li>Regarde la puce « v (colorant) » au cours du temps : pourquoi diminue-t-elle alors que celle de l’urée reste fixe ?</li>
      <li>Sur le graphe, compte combien de fois le colorant passe par 50 %, 25 %, 12,5 % : les intervalles sont-ils égaux ?</li>
    </ul>);
  const retenirExplore = (
    <ARetenir>
      <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
        <li>Ordre 0 : v = k ; [A] = [A]₀ − k t ; t½ = <Frac haut={<>[A]₀</>} bas={<>2k</>} /> ; k en mol·L⁻¹·min⁻¹</li>
        <li>Ordre 1 : v = k [A] ; [A] = [A]₀ e<sup>−k t</sup> ; t½ = <Frac haut={<>ln 2</>} bas={<>k</>} /> ; k en min⁻¹</li>
      </ul>
    </ARetenir>);
  const equations = (
    <div style={{ ...styleBoite, marginBottom: 10, fontSize: 15, lineHeight: 1.6, color: KIT.txt }}>
      <div><span style={{ fontWeight: 700, color: C.ure }}>Ordre 0 · </span><span style={{ whiteSpace: 'nowrap' }}>CO(NH₂)₂ + H₂O</span> <span style={{ whiteSpace: 'nowrap' }}>→ CO₂ + 2 NH₃</span> <span style={{ color: KIT.txt2, fontSize: 14 }}>(urée, catalyse par l’uréase ; [urée]₀ = 0,200 mol/L)</span></div>
      <div><span style={{ fontWeight: 700, color: C.col }}>Ordre 1 · </span><span style={{ whiteSpace: 'nowrap' }}>bleu patenté + ClO⁻ (excès)</span> <span style={{ whiteSpace: 'nowrap' }}>→ produits incolores</span> <span style={{ color: KIT.txt2, fontSize: 14 }}>([colorant]₀ = 2,0 × 10⁻⁵ mol/L)</span></div>
    </div>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .lv-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .lv-l1.cote { grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        .lv-col { display: flex; flex-direction: column; gap: 12px; }
        @media (min-width: 901px) { .lv-l1.cote .lv-carte { order: 2; } .lv-l1.cote .lv-main { order: 1; } }
        @media (max-width: 900px) { .lv-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .lv-in { animation: lv-fondu 0.35s ease-out; } @keyframes lv-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Loi de vitesse : ordre 0, ordre 1 et temps de demi-réaction</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 8, lineHeight: 1.5 }}>La <strong>loi de vitesse</strong> relie la vitesse de disparition d’un réactif à sa concentration. Elle permet d’<strong>établir</strong> l’évolution de la concentration au cours du temps et le <strong>temps de demi-réaction</strong>.</div>
      {!enDefi && equations}
      {!enExplore && <div className={`lv-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div className="lv-carte"><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : <div className="lv-carte">{panneauHypo}</div>}
        <div className="lv-main">
          {enDefi && defi && <div style={{ ...styleBoite, marginBottom: 12 }}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.type}`} etat={defi.type === 'loi' ? suiviA : suiviB}/></div>}
          {enGuide && scene && <div className="lv-col"><div className="lv-in" key={idEtape}>{scene}</div></div>}
        </div>
      </div>}
      {enExplore && <>
        <div style={{ marginBottom: 12 }}><LoiVitesseExplore ex={ex} setEx={setEx}/></div>
        <Section titre="À essayer" ouvert={!!ouv.essayer} onBascule={() => bascule('essayer')}>{aEssayer}</Section>
        <Section titre="À retenir" ouvert={!!ouv.retenir} onBascule={() => bascule('retenir')}>{retenirExplore}</Section>
      </>}
      {(enExplore || (enGuide && deja('bilan'))) && <div style={{ marginTop: 4 }}>{panneauHypo}</div>}
    </div>
  );
}
