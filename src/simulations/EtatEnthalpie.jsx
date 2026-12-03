import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section,
  BoutonsModes, ORANGE_GUIDE, avecIndices, lireNombre, ARetenir, IndiceDefi } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./etatEnthalpieModele";
import { QCM } from "./etatEnthalpieQcm";
import { EtatEnthalpieExplore } from "./EtatEnthalpieExplore";
import { DiagrammeNH3, Enceinte, CourbeChauffe, useHorloge, SvgDiagrammeCarte, SvgChangementsCarte, SvgFormulesCarte, SvgCourbeCarte, fr, frP } from "./EtatEnthalpieSchemas";

const SIM_ID = 379, CLE_GUIDE = 'etat-enthalpie-guide-v1';
declarerDefis(SIM_ID, [['etat', 'Prévoir l’état d’un corps pur sur son diagramme'], ['energie', 'Énergie échangée lors d’un chauffage ou d’un refroidissement']]);

// ====================================================
//  SIM 379 — DIAGRAMME D'ÉTAT, ENTHALPIE DE CHANGEMENT D'ÉTAT ET CAPACITÉ THERMIQUE (TSTL, enseignement PCM, séquence 12 « Énergie chimique »).
//  Capacités visées (jamais affichées) : prévoir l'état physique d'un corps pur à T et p données à l'aide de son diagramme d'état ;
//  définir une enthalpie de changement d'état et prévoir son signe ; citer et exploiter ΔH = m c ΔT pour une phase condensée.
//  Situations : diagramme de l'ammoniac, courbe de chauffe du cyclohexane (hors documents du cours). Modèle : etatEnthalpieModele.js (+ test).
// ====================================================
const puces = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const liste = { margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const IDS = ['lire', 'comprimer', 'noms', 'triple', 'critique', 'enthalpie', 'signe', 'fusion', 'palier', 'chauffer', 'vaporiser', 'masse', 'bilan'];
const MASSE = 0.2, PUIS = 100;
const [E1, E2, E3] = M.etapesChauffe(MASSE);
const NOM_ETAT = { solide: 'solide', liquide: 'liquide', gaz: 'gaz', super: 'fluide supercritique' };
const lireSigne = s => lireNombre(String(s).replace(/−/g, '-'));

function Etats({ t }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
      {['solide', 'liquide', 'gaz'].map(e => <div key={e}><div style={{ textAlign: 'center', fontWeight: 700, fontSize: 14, color: KIT.txt }}>{e}</div><Enceinte etat={e} t={t} aria={`Molécules d’ammoniac à l’état ${e}.`}/></div>)}
    </div>);
}

export function SimulationEtatEnthalpie() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null);
  const [ouv, setOuv] = useState({});
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const t = useHorloge(enGuide);
  const bascule = k => setOuv(o => ({ ...o, [k]: !o[k] }));
  const etape = guide.etape;
  const idEtape = IDS[Math.min(etape, IDS.length - 1)];
  const deja = id => etape >= IDS.indexOf(id);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'lire', titre: 'Lire un diagramme d’état', focus: ['scene'],
      texte: <>L’état physique d’un corps pur dépend de sa <strong>température T</strong> et de sa <strong>pression p</strong>. Son <strong>diagramme d’état</strong> (p, T) est partagé en domaines : solide, liquide, gaz. Voici celui de l’<strong>ammoniac</strong> NH₃, utilisé comme fluide frigorigène dans les grandes installations frigorifiques. La pression est en <strong>échelle logarithmique</strong> : chaque graduation est 10 fois plus grande que la précédente.</>,
      tache: { type: 'qcm', q: 'Dans quel état est l’ammoniac au point A (20 °C ; 1 bar) ?', ...QCM.lire,
        expl: 'Le point A est dans le domaine situé sous la courbe de vaporisation, à droite : c’est le domaine du gaz. À 20 °C et 1 bar, l’ammoniac est gazeux.', indice: 'Repère 20 °C sur l’axe horizontal et 1 bar sur l’axe vertical : dans quel domaine tombe le point ?' } },
    { id: 'comprimer', titre: 'Comprimer à température constante', focus: ['scene'],
      texte: <>Un <strong>changement d’état</strong> correspond, sur le diagramme, à la <strong>traversée d’une courbe</strong>. On comprime l’ammoniac à température constante, de A (20 °C ; 1 bar) jusqu’à B (20 °C ; 20 bar).</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il entre A et B ?', ...QCM.comprimer,
        expl: 'La flèche monte verticalement et traverse la courbe de vaporisation (vers 8,6 bar à 20 °C) : l’ammoniac passe à l’état liquide, c’est une liquéfaction. C’est ainsi qu’on le stocke liquide, sous pression, à température ambiante.', indice: 'Suis la flèche : traverse-t-elle une courbe ? Dans quel domaine arrive-t-elle ?' } },
    { id: 'noms', titre: 'Les noms des changements d’état', focus: ['scene'],
      texte: <>Six changements d’état relient les trois états : <strong>fusion</strong> (solide → liquide) et <strong>solidification</strong> (liquide → solide), <strong>vaporisation</strong> (liquide → gaz) et <strong>liquéfaction</strong> (gaz → liquide), et deux passages directs entre le solide et le gaz.</>,
      tache: { type: 'qcm', q: 'Comment s’appelle le passage direct de l’état solide à l’état gazeux ?', ...QCM.noms,
        expl: 'Le passage direct solide → gaz est une sublimation ; le passage inverse, gaz → solide, est une condensation.', indice: 'C’est ce qui arrive au givre qui disparaît d’une vitre par un froid sec, sans jamais fondre.' } },
    { id: 'triple', titre: 'Le point triple', focus: ['scene'],
      texte: <>Les trois courbes se rejoignent au <strong>point triple</strong> (pour l’ammoniac : −77,7 °C et 0,061 bar). C’est le seul point où solide, liquide et gaz coexistent. Sous la pression du point triple, l’état liquide n’existe pas. On chauffe de l’ammoniac solide sous 0,01 bar, de −105 °C à −60 °C.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il pendant ce chauffage ?', ...QCM.triple,
        expl: 'À 0,01 bar, sous le point triple, la flèche horizontale traverse seulement la courbe de sublimation (vers −95 °C) : le solide passe directement à l’état gazeux.', indice: 'La flèche reste sous le point triple : quelle courbe traverse-t-elle ?' } },
    { id: 'critique', titre: 'Le point critique', focus: ['scene'],
      texte: <>La courbe de vaporisation s’arrête au <strong>point critique</strong> (pour l’ammoniac : 132 °C et 113 bar). Au-delà, on ne peut plus distinguer le liquide du gaz : c’est un <strong>fluide supercritique</strong>. À 150 °C, on comprime de l’ammoniac gazeux de 20 bar à 200 bar.</>,
      tache: { type: 'qcm', q: 'Qu’obtient-on à 200 bar ?', ...QCM.critique,
        expl: 'À 150 °C, au-dessus de la température critique, la flèche ne traverse aucune courbe : il n’y a pas de liquéfaction. Au-delà de 113 bar, l’ammoniac est un fluide supercritique.', indice: 'La flèche passe-t-elle à droite ou à gauche du point critique ? Traverse-t-elle une courbe ?' } },
    { id: 'enthalpie', titre: 'Enthalpie de changement d’état', focus: ['scene'],
      retenirTitre: 'À retenir : le diagramme d’état',
      retenir: <>
        <SvgDiagrammeCarte/>
        <ul style={puces}>
          <li>Chaque domaine correspond à un état ; traverser une courbe, c’est changer d’état.</li>
          <li>Point triple : les trois états coexistent ; au-delà du point critique : fluide supercritique.</li>
        </ul></>,
      texte: <>En chimie, les transformations se font le plus souvent à <strong>pression constante</strong>. L’énergie échangée par <strong>transfert thermique</strong> est alors égale à la variation de l’<strong>enthalpie H</strong> du système : <strong>ΔH = Q</strong>. L’<strong>enthalpie de changement d’état</strong> est la variation d’enthalpie ΔH du corps pendant un changement d’état, qui s’effectue à pression et à température constantes.</>,
      tache: { type: 'qcm', q: 'Un corps pur fond sous pression constante. Pendant la fusion, sa température :', ...QCM.enthalpie,
        expl: 'Un changement d’état d’un corps pur à pression constante se fait à température constante : l’énergie reçue sert à rompre des interactions entre molécules, pas à élever la température.', indice: 'Pense à un mélange d’eau et de glace sous la pression atmosphérique : quelle est sa température tant qu’il reste de la glace ?' } },
    { id: 'signe', titre: 'Le signe de ΔH', focus: ['scene'],
      texte: <>Passer d’un état où les molécules sont <strong>fortement liées</strong> (solide, liquide) à un état où elles le sont <strong>moins</strong> demande de rompre des interactions : le corps <strong>reçoit</strong> de l’énergie, <strong>ΔH &gt; 0</strong>. Dans le sens inverse, des interactions se forment et le corps <strong>cède</strong> de l’énergie, <strong>ΔH &lt; 0</strong>. Dans le condenseur d’une machine frigorifique, l’ammoniac gazeux se liquéfie.</>,
      tache: { type: 'qcm', q: 'Quel est le signe de l’enthalpie de liquéfaction de l’ammoniac ?', ...QCM.signe,
        expl: 'Gaz → liquide : les molécules se rapprochent et des interactions se forment ; l’ammoniac cède de l’énergie à l’extérieur (le condenseur chauffe l’air ou l’eau qui le refroidit). ΔH(liquéfaction) < 0.', indice: 'Dans la liquéfaction, des interactions se rompent-elles ou se forment-elles ?' } },
    { id: 'fusion', titre: 'Calculer une énergie de fusion', focus: ['scene'],
      retenirTitre: 'À retenir : changements d’état et signe de ΔH',
      retenir: <>
        <SvgChangementsCarte/>
        <ul style={puces}>
          <li>Fusion, vaporisation, sublimation : le corps reçoit de l’énergie, <strong>ΔH &gt; 0</strong>.</li>
          <li>Solidification, liquéfaction, condensation : le corps cède de l’énergie, <strong>ΔH &lt; 0</strong>.</li>
        </ul></>,
      texte: <>L’enthalpie d’un changement d’état est proportionnelle à la masse : <strong>ΔH = m · L</strong>, où L est l’<strong>énergie massique de changement d’état</strong> (aussi appelée chaleur latente), en J·kg⁻¹. On chauffe sous 1 bar <strong>200 g de cyclohexane</strong> solide, à sa température de fusion <strong>6,5 °C</strong>. Donnée : L(fusion) = 31,8 kJ·kg⁻¹.</>,
      tache: { type: 'num', q: 'Énergie à fournir pour fondre tout le cyclohexane (en kJ)', carnet: 'ΔH de fusion (200 g)', unite: 'kJ', vrai: E1 / 1000, tol: 0.02, cs: 3,
        pieges: [[E1, 'Le résultat est demandé en kJ, et la masse en kg : m = 0,200 kg.'], [31.8 / 0.2, 'On multiplie la masse par L, on ne divise pas.']],
        calcul: () => ['m = 200 g = 0,200 kg ; L(fusion) = 31,8 kJ·kg⁻¹.', 'ΔH = m · L = 0,200 × 31,8 = 6,36 kJ.', 'ΔH > 0 : le cyclohexane reçoit cette énergie.'], expl: 'ΔH = 0,200 × 31,8 = 6,36 kJ.', indice: 'ΔH = m · L, avec m en kg.' } },
    { id: 'palier', titre: 'La courbe de chauffe', focus: ['scene'],
      texte: <>On chauffe ensuite le cyclohexane avec une puissance constante de 100 W, jusqu’à ce qu’il soit entièrement vaporisé. La <strong>courbe de chauffe</strong> donne sa température en fonction de la durée de chauffage. Sous 1 bar, le cyclohexane bout à <strong>80,7 °C</strong>.</>,
      tache: { type: 'qcm', q: 'Pendant le palier à 80,7 °C, le chauffage continue mais la température ne monte pas. Pourquoi ?', ...QCM.palier,
        expl: 'Pendant l’ébullition, l’énergie reçue sert à rompre les interactions entre molécules du liquide (vaporisation), pas à augmenter l’agitation : la température reste constante jusqu’à la vaporisation complète.', indice: 'Que devient l’énergie reçue pendant un changement d’état ?' } },
    { id: 'chauffer', titre: 'Chauffer un liquide', focus: ['scene'],
      texte: <>Sans changement d’état, une <strong>phase condensée</strong> (solide ou liquide) qui reçoit de l’énergie à pression constante voit sa température varier : <strong>ΔH = m · c · ΔT</strong>, où c est la <strong>capacité thermique massique</strong> (J·kg⁻¹·K⁻¹) et ΔT = T(finale) − T(initiale). Une variation de 1 K est égale à une variation de 1 °C. Donnée : c(cyclohexane liquide) = 1,85 kJ·kg⁻¹·K⁻¹.</>,
      tache: { type: 'num', q: 'Énergie pour chauffer les 200 g de cyclohexane liquide de 6,5 °C à 80,7 °C (en kJ)', carnet: 'ΔH de chauffage du liquide', unite: 'kJ', vrai: E2 / 1000, tol: 0.02, cs: 3,
        pieges: [[0.2 * 1.85 * 80.7, 'ΔT = 80,7 − 6,5 = 74,2 °C : on part de 6,5 °C, pas de 0 °C.'], [E2, 'Le résultat est demandé en kJ.'], [0.2 * 1.85 * 74.2 * 1000, 'Convertis 200 g en kg.']],
        calcul: () => ['ΔT = 80,7 − 6,5 = 74,2 K.', 'ΔH = m · c · ΔT = 0,200 × 1,85 × 74,2 = 27,5 kJ.'], expl: 'ΔH = 0,200 × 1,85 × 74,2 ≈ 27,5 kJ.', indice: 'ΔH = m · c · ΔT, avec ΔT = T(finale) − T(initiale).' } },
    { id: 'vaporiser', titre: 'Vaporiser le liquide', focus: ['scene'],
      texte: <>Reste à vaporiser les 200 g de cyclohexane liquide à 80,7 °C. Donnée : L(vaporisation) = 356 kJ·kg⁻¹.</>,
      tache: { type: 'num', q: 'Énergie pour vaporiser tout le cyclohexane (en kJ)', carnet: 'ΔH de vaporisation (200 g)', unite: 'kJ', vrai: E3 / 1000, tol: 0.02, cs: 3,
        pieges: [[E3, 'Le résultat est demandé en kJ.'], [356 / 0.2, 'On multiplie la masse par L.'], [(E1 + E2 + E3) / 1000, 'Seule la vaporisation est demandée, pas le total.']],
        calcul: () => ['ΔH = m · L(vaporisation) = 0,200 × 356 = 71,2 kJ.', 'Bilan depuis le solide à 6,5 °C : 6,36 + 27,5 + 71,2 ≈ 105 kJ.'], expl: 'ΔH = 0,200 × 356 = 71,2 kJ.', indice: 'Même relation que pour la fusion, avec L(vaporisation).' } },
    { id: 'masse', titre: 'Et avec une masse double ?', focus: ['scene'],
      retenirTitre: 'À retenir : deux relations pour ΔH',
      retenir: <>
        <SvgFormulesCarte/>
        <ul style={puces}>
          <li>Changement d’état : <strong>ΔH = m · L</strong>, à température constante.</li>
          <li>Phase condensée sans changement d’état : <strong>ΔH = m · c · ΔT</strong>.</li>
        </ul></>,
      texte: <>Avec 200 g, il a fallu 6,36 kJ pour fondre le solide, 27,5 kJ pour chauffer le liquide et 71,2 kJ pour le vaporiser. Avec un chauffage de puissance constante, la durée de chaque étape est proportionnelle à l’énergie reçue. On recommence avec <strong>400 g</strong> et le même chauffage.</>,
      tache: { type: 'qcm', q: 'Que devient la durée du palier d’ébullition ?', ...QCM.masse,
        expl: 'ΔH = m · L : l’énergie de vaporisation double avec la masse, donc la durée du palier double aussi. La température du palier, elle, ne dépend pas de la masse.', indice: 'Comment ΔH = m · L varie-t-il quand m double ?' } },
    { id: 'bilan', titre: 'Le bilan', focus: [],
      retenirTitre: 'À retenir : la courbe de chauffe',
      retenir: <>
        <SvgCourbeCarte/>
        <ul style={puces}>
          <li>Palier : changement d’état à T constante, l’énergie reçue rompt les interactions.</li>
          <li>Pente : une seule phase s’échauffe, ΔH = m · c · ΔT.</li>
        </ul></>,
      texte: <>Tu sais lire un diagramme d’état, nommer les changements d’état, prévoir le signe de leur enthalpie et calculer l’énergie échangée avec ΔH = m · L et ΔH = m · c · ΔT. La simulation suivante passe aux réactions chimiques : enthalpie de réaction, loi de Hess et pouvoir calorifique. Explore le diagramme et la courbe de chauffe, ou relève les défis.</> },
  ];
  const hl = id => enGuide && ETAPES[Math.min(etape, ETAPES.length - 1)].focus.includes(id);
  const cadre = id => hl(id) ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {};
  const A = { Tc: 20, p: 1, lab: 'A' }, B = { Tc: 20, p: 20, lab: 'B', coul: '#0f766e' };
  const courbe = (tS, aria) => <CourbeChauffe m={MASSE} P={PUIS} tSim={tS} aria={aria}/>;
  const tTot = (E1 + E2 + E3) / PUIS;
  const sceneDe = id => {
    switch (id) {
      case 'lire': return { t: 'Diagramme d’état de l’ammoniac', e: <DiagrammeNH3 points={[A]} aria="Diagramme d’état de l’ammoniac, pression en échelle logarithmique ; le point A est placé à 20 °C et 1 bar."/> };
      case 'comprimer': return { t: 'Compression à 20 °C', e: <DiagrammeNH3 points={[A, B]} fleche={[A, B]} aria="Diagramme d’état de l’ammoniac ; une flèche verticale va de A, 20 °C et 1 bar, à B, 20 °C et 20 bar."/> };
      case 'noms': return { t: 'Les trois états de l’ammoniac', e: <Etats t={t}/> };
      case 'triple': return { t: 'Chauffage sous 0,01 bar', e: <DiagrammeNH3 points={[{ Tc: -105, p: 0.01, lab: 'C', dy: 18 }, { Tc: -60, p: 0.01, lab: 'D', coul: '#0f766e', dy: 18 }]} fleche={[{ Tc: -105, p: 0.01 }, { Tc: -60, p: 0.01 }]} aria="Diagramme d’état de l’ammoniac ; une flèche horizontale à 0,01 bar va de moins 105 °C à moins 60 °C, sous le point triple."/> };
      case 'critique': return { t: 'Compression à 150 °C', e: <DiagrammeNH3 points={[{ Tc: 150, p: 20, lab: 'E', dx: 10, dy: 5 }, { Tc: 150, p: 200, lab: 'F', coul: '#6d28d9', dx: -5, dy: -12 }]} fleche={[{ Tc: 150, p: 20 }, { Tc: 150, p: 200 }]} aria="Diagramme d’état de l’ammoniac ; une flèche verticale à 150 °C va de 20 bar à 200 bar, à droite du point critique."/> };
      case 'enthalpie': return { t: 'Du cyclohexane qui fond', e: <Enceinte fractions={{ s: 0.5, l: 0.5, g: 0 }} t={t} molecule="cy" chauffe aria="Récipient chauffé contenant du cyclohexane en train de fondre : un solide ordonné en bas, du liquide au-dessus."/> };
      case 'signe': return { t: 'Gaz et liquide', e: <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{['gaz', 'liquide'].map(e => <div key={e}><div style={{ textAlign: 'center', fontWeight: 700, fontSize: 14, color: KIT.txt }}>{e}</div><Enceinte etat={e} t={t} aria={`Molécules d’ammoniac à l’état ${e}.`}/></div>)}</div> };
      case 'fusion': return { t: '200 g de cyclohexane solide à 6,5 °C', e: <Enceinte fractions={{ s: 1, l: 0, g: 0 }} t={t} molecule="cy" chauffe aria="Récipient chauffé contenant du cyclohexane solide, molécules rangées."/> };
      case 'palier': case 'chauffer': case 'vaporiser': return { t: 'Courbe de chauffe (200 g, 100 W)', e: courbe(tTot, 'Courbe de chauffe du cyclohexane : palier de fusion à 6,5 °C, montée de la température du liquide, palier d’ébullition à 80,7 °C.') };
      case 'masse': return { t: 'Vaporisation sous le piston', e: <Enceinte fractions={{ s: 0, l: 0.5, g: 0.5 }} t={t} molecule="cy" piston chauffe aria="Cylindre à piston : le cyclohexane bout, la vapeur soulève le piston qui maintient la pression à 1 bar."/> };
      default: return null;
    }
  };
  const SC = sceneDe(idEtape);
  const scene = SC && (<div style={{ ...styleBoite, ...cadre('scene') }}><div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{SC.t}</div>{SC.e}</div>);

  // ════════════════ DÉFIS ════════════════
  const nouveauDefi = type => setDefi(type === 'etat'
    ? { ...M.tirageDefiEtat(), type, reps: { etat: '' }, verifie: false, corr: false }
    : { ...M.tirageDefiEnergie(), type, reps: { dH: '' }, verifie: false, corr: false });
  function changerMode(md) { setMode(md); if (md === 'defi' && !defi) nouveauDefi('etat'); }
  const verifier = () => {
    const x = defi;
    const ok = x.type === 'etat' ? x.reps.etat === x.etat : (() => { const v = lireSigne(x.reps.dH); return Number.isFinite(v) && Math.abs(v - x.dH) <= 0.03 * Math.abs(x.dH); })();
    setDefi(y => ({ ...y, verifie: true, ok })); (x.type === 'etat' ? noterA : noterB)(ok);
  };
  const change = (cle, v) => setDefi(x => ({ ...x, reps: { ...x.reps, [cle]: v }, verifie: false, corr: false }));
  const diagnostic = () => {
    const x = defi;
    if (x.type === 'etat') return ['Repère la température sur l’axe horizontal et la pression sur l’axe vertical (échelle logarithmique). Solide : basses températures ; gaz : basses pressions ; liquide entre les deux, à gauche du point critique.'];
    const v = lireSigne(x.reps.dH);
    if (!Number.isFinite(v)) return ['Écris un nombre en kJ, précédé du signe − si le cyclohexane cède de l’énergie.'];
    if (Math.abs(v + x.dH) <= 0.03 * Math.abs(x.dH)) return ['La valeur est juste mais le signe est faux : le corps reçoit de l’énergie (ΔH > 0) quand il fond, s’échauffe ou se vaporise, il en cède (ΔH < 0) dans le sens inverse.'];
    if (Math.abs(v * 1000 - x.dH) <= 0.03 * Math.abs(x.dH * 1000)) return ['Attention aux unités : la réponse est demandée en kJ.'];
    return ['Découpe la transformation en étapes (changement d’état : m · L ; chauffage ou refroidissement du liquide : m · c · ΔT), calcule chacune avec m en kg, puis additionne.'];
  };
  const correction = () => {
    const x = defi;
    if (x.type === 'etat') return `À ${fr(x.Tc)} °C et ${frP(x.p)} bar, le point est dans le domaine « ${NOM_ETAT[x.etat]} ».`;
    const m = x.m / 1000, parts = [];
    const fus = m * M.CY.Lfus / 1000, vap = m * M.CY.Lvap / 1000;
    if (x.cas.id === 'fondre-chauffer') parts.push(`fusion : ${fr(m, 3)} × 31,8 = ${fr(fus, 2)} kJ`, `chauffage : ${fr(m, 3)} × 1,85 × (${x.T} − 6,5) = ${fr(m * 1.85 * (x.T - 6.5), 2)} kJ`);
    if (x.cas.id === 'chauffer-vaporiser') parts.push(`chauffage : ${fr(m, 3)} × 1,85 × (80,7 − ${x.T}) = ${fr(m * 1.85 * (80.7 - x.T), 2)} kJ`, `vaporisation : ${fr(m, 3)} × 356 = ${fr(vap, 1)} kJ`);
    if (x.cas.id === 'liquefier-refroidir') parts.push(`liquéfaction : −${fr(m, 3)} × 356 = −${fr(vap, 1)} kJ`, `refroidissement : ${fr(m, 3)} × 1,85 × (${x.T} − 80,7) = ${fr(m * 1.85 * (x.T - 80.7), 2)} kJ`);
    if (x.cas.id === 'refroidir-solidifier') parts.push(`refroidissement : ${fr(m, 3)} × 1,85 × (6,5 − ${x.T}) = ${fr(m * 1.85 * (6.5 - x.T), 2)} kJ`, `solidification : −${fr(m, 3)} × 31,8 = −${fr(fus, 2)} kJ`);
    return `${parts.join(' ; ')}. Total : ΔH = ${fr(x.dH, 1)} kJ.`;
  };
  const voletDefi = defi && (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {[['etat', 'État sur le diagramme'], ['energie', 'Énergie échangée']].map(([ty, l]) => <button key={ty} onClick={() => nouveauDefi(ty)} aria-pressed={defi.type === ty} style={stylePetitBouton(defi.type === ty, '#b45309')}>{l}</button>)}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.type === 'etat' ? 'Défi : l’état de l’ammoniac' : 'Défi : l’énergie échangée'}</div>
      {defi.type === 'etat' ? <>
        <div style={{ ...lbl, marginBottom: 8 }}>Dans quel état est l’ammoniac au point P ({fr(defi.Tc)} °C ; {frP(defi.p)} bar) ? Les domaines ne sont pas nommés : à toi de les reconnaître.</div>
        <DiagrammeNH3 noms={false} points={[{ Tc: defi.Tc, p: defi.p, lab: 'P' }]} aria={`Diagramme d’état de l’ammoniac sans le nom des domaines ; point P à ${fr(defi.Tc)} °C et ${frP(defi.p)} bar.`}/>
        <div style={{ margin: '8px 0', fontSize: 14 }}>
          <label htmlFor="ee-etat" style={{ display: 'block', fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>État au point P</label>
          <select id="ee-etat" value={defi.reps.etat} onChange={ev => change('etat', ev.target.value)} style={{ width: '100%', maxWidth: 300, minHeight: 42, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: '0 10px', fontSize: 15 }}>
            <option value="">— choisir —</option>{Object.entries(NOM_ETAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
        <IndiceDefi cache={false}>Le solide occupe les basses températures, le gaz les basses pressions ; le fluide supercritique est au-delà de 132 °C et de 113 bar.</IndiceDefi>
      </> : <>
        <div style={{ ...lbl, marginBottom: 8 }}>On fait passer <strong>{defi.m} g de cyclohexane</strong>, sous 1 bar, {defi.cas.txt(defi.T)}. Quelle est la variation d’enthalpie ΔH du cyclohexane, en kJ, avec son signe ?</div>
        <div style={{ ...styleBoite, fontSize: 13.5, color: KIT.txt, marginBottom: 8 }}>Données : fusion à 6,5 °C, L(fusion) = 31,8 kJ·kg⁻¹ ; ébullition à 80,7 °C, L(vaporisation) = 356 kJ·kg⁻¹ ; liquide : c = 1,85 kJ·kg⁻¹·K⁻¹.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8, fontSize: 14 }}>
          <label htmlFor="ee-dh">ΔH =</label>
          <input id="ee-dh" value={defi.reps.dH} onKeyDown={ev => ev.key === 'Enter' && document.getElementById('ee-verif')?.click()} onChange={ev => change('dH', ev.target.value)}
            style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/> kJ
        </div>
        <IndiceDefi cache={false}>Découpe en étapes : changement d’état, ΔH = m · L ; liquide qui change de température, ΔH = m · c · ΔT. ΔH est négatif quand le cyclohexane cède de l’énergie.</IndiceDefi>
      </>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button id="ee-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi(defi.type)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5 }}>
        {defi.ok ? <div style={{ fontWeight: 700, color: '#15803d' }}>✓ Correct.</div> : <>
          <div style={{ fontWeight: 700, color: '#dc2626' }}>✗ Pas tout à fait.</div>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: KIT.txt }}>{diagnostic().map((m, i) => <li key={i}>{avecIndices(m)}</li>)}</ul>
          {defi.corr ? <div style={{ ...styleBoite, marginTop: 6, color: KIT.txt }}>{correction()}</div>
            : <button onClick={() => setDefi(x => ({ ...x, corr: true }))} style={{ ...stylePetitBouton(false), marginTop: 6 }}>Voir la correction</button>}
        </>}
      </div>}
    </div>);

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Diagramme de l’ammoniac</strong> : tracé à partir de données tabulées (point triple −77,7 °C et 0,061 bar ; point critique 132 °C et 113 bar ; pression de vapeur saturante par la relation d’Antoine ; sublimation et fusion par la relation de Clapeyron). Il est fidèle à quelques pour cent près : il sert à prévoir un état, pas à lire une valeur précise. On n’y représente pas les différentes variétés du solide.</li>
      <li><strong>Frontière du fluide supercritique</strong> : les pointillés au-delà du point critique sont une convention ; le passage du liquide ou du gaz au fluide supercritique se fait sans changement d’état.</li>
      <li><strong>Cyclohexane</strong> (tables usuelles, valeurs arrondies) : fusion à 6,5 °C, L(fusion) = 31,8 kJ·kg⁻¹ ; ébullition à 80,7 °C sous 1,013 bar, L(vaporisation) = 356 kJ·kg⁻¹ ; c(liquide) = 1,85 kJ·kg⁻¹·K⁻¹, supposée constante (elle augmente un peu avec la température). Pression prise égale à 1 bar.</li>
      <li><strong>Chauffage</strong> : toute l’énergie fournie est reçue par le cyclohexane (pas de pertes, capacité thermique du récipient négligée), et le système est à l’équilibre à chaque instant.</li>
      <li><strong>Sécurité</strong> : le cyclohexane est très inflammable ; au laboratoire, on le chauffe sans flamme, sous hotte.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={!!ouv.hypo} onBascule={() => bascule('hypo')}>{hypotheses}</Section></div>);
  const finParcours = (<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#b45309')}><Pic n="target"/>Défis</button></span>);
  const aEssayer = (
    <ul style={liste}>
      <li>À quelle pression minimale faut-il comprimer l’ammoniac pour le liquéfier à 20 °C ? et à 50 °C ?</li>
      <li>Sous quelle pression l’ammoniac bout-il à −33 °C ? Retrouve cette valeur sur le diagramme.</li>
      <li>Courbe de chauffe : double la puissance ; quelles durées changent, quelles températures ne changent pas ?</li>
      <li>Avec 400 g, quelle étape demande le plus d’énergie ? Le rapport entre les étapes change-t-il ?</li>
    </ul>);
  const retenirExplore = (
    <ARetenir>
      <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
        <li>Traverser une courbe du diagramme (p, T) = changer d’état</li>
        <li>Fusion, vaporisation, sublimation : ΔH &gt; 0 ; sens inverse : ΔH &lt; 0</li>
        <li>ΔH = m · L (changement d’état) ; ΔH = m · c · ΔT (phase condensée)</li>
      </ul>
    </ARetenir>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ee-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ee-l1.cote { grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        @media (min-width: 901px) { .ee-l1.cote .ee-carte { order: 2; } .ee-l1.cote .ee-main { order: 1; } }
        @media (max-width: 900px) { .ee-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .ee-in { animation: ee-fondu 0.35s ease-out; } @keyframes ee-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Diagramme d’état, enthalpie de changement d’état et capacité thermique</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Le <strong>diagramme d’état</strong> d’un corps pur prévoit son état à une température et une pression données. Chaque changement d’état s’accompagne d’un échange d’énergie, mesuré par une <strong>variation d’enthalpie ΔH</strong>.</div>
      {!enExplore && <div className={`ee-l1${enGuide ? ' cote' : ''}`}>
        {enGuide && <div className="ee-carte"><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>}
        <div className="ee-main">
          {enDefi && defi && <div style={{ ...styleBoite, marginBottom: 12 }}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.type}`} etat={defi.type === 'etat' ? suiviA : suiviB}/></div>}
          {enGuide && scene && <div className="ee-in" key={idEtape}>{scene}</div>}
        </div>
      </div>}
      {enExplore && <>
        <div style={{ marginBottom: 12 }}><EtatEnthalpieExplore/></div>
        <Section titre="À essayer" ouvert={!!ouv.essayer} onBascule={() => bascule('essayer')}>{aEssayer}</Section>
        <Section titre="À retenir" ouvert={!!ouv.retenir} onBascule={() => bascule('retenir')}>{retenirExplore}</Section>
      </>}
      {(enExplore || enDefi || (enGuide && deja('bilan'))) && <div style={{ marginTop: 4 }}>{panneauHypo}</div>}
    </div>
  );
}
