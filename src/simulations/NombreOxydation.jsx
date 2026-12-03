import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section,
  BoutonsModes, ORANGE_GUIDE, avecIndices, lireNombre, ARetenir, IndiceDefi } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./nombreOxydationModele";
import { QCM } from "./nombreOxydationQcm";
import { NombreOxydationExplore } from "./NombreOxydationExplore";
import { EchelleNO, BilanNO, Transfert, EquationNO, PAR_ELEMENT, deEl, SvgReglesCarte, SvgCoupleCarte, SvgEgaliserCarte, SvgUsuelsCarte } from "./NombreOxydationSchemas";

const SIM_ID = 378, CLE_GUIDE = 'nombre-oxydation-guide-v1';
declarerDefis(SIM_ID, [['no', 'Déterminer un nombre d’oxydation'], ['reaction', 'Oxydant, électrons échangés et coefficients d’une réaction']]);

// ====================================================
//  SIM 378 — NOMBRE D'OXYDATION : OXYDANT, RÉDUCTEUR ET ÉLECTRONS ÉCHANGÉS (TSTL, enseignement PCM, séquence 3).
//  Capacités visées (jamais affichées) : déterminer le nombre d'oxydation d'un élément dans une espèce inorganique ; identifier l'oxydant et le réducteur
//  dans une réaction donnée à l'aide du nombre d'oxydation ; définir oxydant et réducteur (transfert d'électrons) ; écrire une demi-équation ;
//  citer des oxydants et réducteurs usuels ; écrire l'équation d'une réaction d'oxydo-réduction en milieu acide.
//  Complète la sim 305 (piles). Espèces et réactions hors des documents du cours. Modèle : nombreOxydationModele.js (+ test).
// ====================================================
const puces = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const liste = { margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const IDS = ['ion', 'simple', 'regles', 'nitrate', 'echelle', 'couple', 'electrons', 'demi', 'oxred', 'usuels', 'egaliser', 'equation', 'bilan'];
const R = M.ROMAIN;
const sq = q => q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0';

export function SimulationNombreOxydation() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('no');
  const [ouv, setOuv] = useState({});
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const bascule = k => setOuv(o => ({ ...o, [k]: !o[k] }));
  const etape = guide.etape;
  const idEtape = IDS[Math.min(etape, IDS.length - 1)];
  const deja = id => etape >= IDS.indexOf(id);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'ion', titre: 'Le nombre d’oxydation d’un ion', focus: ['scene'],
      texte: <>Le <strong>nombre d’oxydation</strong> (n.o) d’un élément indique son <strong>état d’oxydation</strong> dans une espèce : plus il est élevé, plus l’élément est oxydé. Il s’écrit en chiffres romains (+II, −I…). Pour un <strong>ion monoatomique</strong>, c’est une charge <strong>réelle</strong> : le n.o de l’élément est égal à la charge de l’ion.</>,
      tache: { type: 'qcm', q: 'Quel est le n.o du fer dans l’ion fer(III), Fe³⁺ ?', ...QCM.ion,
        expl: 'Fe³⁺ porte la charge +3 : n.o(Fe) = +III. C’est d’ailleurs ce qu’indique le nom « fer(III) ».', indice: 'Pour un ion monoatomique, n.o = charge de l’ion.' } },
    { id: 'simple', titre: 'Un corps simple', focus: ['scene'],
      texte: <>Un <strong>corps simple</strong> ne contient qu’un seul élément (Fe, H₂, Cl₂…). Les atomes identiques attirent autant les électrons les uns que les autres : aucune charge, même fictive, ne leur est attribuée.</>,
      tache: { type: 'qcm', q: 'Quel est le n.o du brome dans le dibrome Br₂ ?', ...QCM.simple,
        expl: 'Br₂ est un corps simple : n.o(Br) = 0.', indice: 'Les deux atomes sont identiques : l’un n’attire pas plus les électrons que l’autre.' } },
    { id: 'regles', titre: 'Les règles de calcul', focus: ['scene'],
      texte: <>Dans un <strong>composé</strong>, le n.o est une charge <strong>fictive</strong> : on attribue les électrons de chaque liaison à l’atome le plus <strong>électronégatif</strong>. En pratique : <strong>H est à +I</strong>, <strong>O est à −II</strong> (sauf dans un peroxyde comme H₂O₂, où il est à −I), et la <strong>somme des n.o</strong> de tous les atomes est égale à la <strong>charge</strong> de l’espèce (0 pour une molécule). Pour l’ion ammonium NH₄⁺ : n.o(N) + 4 × (+I) = +1.</>,
      tache: { type: 'num', q: 'n.o de l’azote dans NH₄⁺ (écris le nombre, par exemple −2 pour −II)', carnet: 'n.o(N) dans NH₄⁺', unite: '', vrai: -3, tol: 0, affiche: v => R(v), cs: 1,
        pieges: [[3, 'Attention au signe : n.o(N) = +1 − 4 = −3.'], [5, 'On soustrait la contribution des 4 H à la charge : +1 − 4 × (+1).'], [1, 'La charge +1 est celle de l’ion entier, pas de l’azote seul.']],
        calcul: () => ['n.o(N) + 4 × (+1) = +1.', 'n.o(N) = 1 − 4 = −3, soit −III.'], expl: 'n.o(N) = +1 − 4 = −3 : l’azote est à −III.', indice: 'Somme des n.o = charge de l’ion : n.o(N) + 4 × n.o(H) = +1.' } },
    { id: 'nitrate', titre: 'L’azote dans l’ion nitrate', focus: ['scene'],
      texte: <>Même méthode pour l’ion nitrate <strong>NO₃⁻</strong> : les trois atomes d’oxygène sont à −II, et l’ion porte la charge −1.</>,
      tache: { type: 'num', q: 'n.o de l’azote dans NO₃⁻ (écris le nombre)', carnet: 'n.o(N) dans NO₃⁻', unite: '', vrai: 5, tol: 0, affiche: v => R(v), cs: 1,
        pieges: [[-5, 'Signe : n.o(N) = −1 − 3 × (−2) = −1 + 6 = +5.'], [7, 'La charge de l’ion est −1, pas +1 : n.o(N) = −1 + 6.'], [6, 'Il faut tenir compte de la charge −1 de l’ion.']],
        calcul: () => ['n.o(N) + 3 × (−2) = −1.', 'n.o(N) = −1 + 6 = +5, soit +V.'], expl: 'n.o(N) = −1 + 6 = +5 : l’azote est à +V.', indice: 'n.o(N) + 3 × n.o(O) = −1, avec n.o(O) = −2.' } },
    { id: 'echelle', titre: 'L’échelle des n.o', focus: ['scene'],
      retenirTitre: 'À retenir : calculer un nombre d’oxydation',
      retenir: <>
        <SvgReglesCarte/>
        <ul style={puces}>
          <li>Corps simple : 0 ; ion monoatomique : n.o = charge ; H : +I ; O : −II (−I dans un peroxyde).</li>
          <li><strong>Σ n.o = charge de l’espèce</strong> ; n.o écrit en chiffres romains.</li>
        </ul></>,
      texte: <>Un même élément peut prendre plusieurs n.o. On place ses espèces sur une <strong>échelle</strong> : plus l’espèce est haut, plus l’élément y est oxydé.</>,
      tache: { type: 'qcm', q: 'Dans laquelle de ces espèces l’azote est-il le plus oxydé ?', ...QCM.echelle,
        expl: 'Le n.o le plus élevé correspond à l’état le plus oxydé : l’azote est à +V dans NO₃⁻, son n.o maximal ici.', indice: 'Cherche l’espèce placée le plus haut sur l’échelle.' } },
    { id: 'couple', titre: 'L’oxydant d’un couple', focus: ['scene'],
      texte: <>Un <strong>oxydant</strong> peut <strong>gagner</strong> des électrons, un <strong>réducteur</strong> peut en <strong>perdre</strong>. Un <strong>couple</strong> oxydant / réducteur réunit deux espèces qui se transforment l’une en l’autre par échange d’électrons. Dans le couple de l’<strong>eau de Javel</strong>, ClO⁻ / Cl⁻, le chlore est à +I dans l’ion hypochlorite et à −I dans l’ion chlorure.</>,
      tache: { type: 'qcm', q: 'Quel est l’oxydant du couple, et pourquoi ?', ...QCM.couple,
        expl: 'L’oxydant contient l’élément au n.o le plus élevé : ClO⁻ (Cl à +I) peut gagner des électrons pour donner Cl⁻ (Cl à −I).', indice: 'Gagner des électrons fait baisser le n.o : qui a le n.o le plus élevé ?' } },
    { id: 'electrons', titre: 'Électrons échangés et n.o', focus: ['scene'],
      texte: <>Le <strong>nombre d’électrons échangés</strong> est égal à la <strong>variation du n.o</strong>, multipliée par le nombre d’atomes de l’élément qui changent. Couple <strong>IO₃⁻ / I₂</strong> (ion iodate / diiode) : l’iode passe de +V à 0.</>,
      tache: { type: 'num', q: 'Nombre d’électrons gagnés par UN atome d’iode', carnet: 'e⁻ par atome d’iode', unite: 'e⁻', vrai: 5, tol: 0, affiche: v => String(v), cs: 1,
        pieges: [[10, 'C’est pour deux atomes d’iode (une molécule I₂) : par atome, 5 électrons.'], [-5, 'Le nombre d’électrons est positif : l’iode GAGNE 5 électrons.']],
        calcul: () => ['n.o(I) passe de +V (IO₃⁻) à 0 (I₂) : variation de 5.', 'Un atome d’iode gagne 5 électrons (10 pour former une molécule I₂).'], expl: 'n.o : +V → 0, chaque atome d’iode gagne 5 électrons.', indice: 'Nombre d’électrons = n.o de départ − n.o d’arrivée, pour un atome.' } },
    { id: 'demi', titre: 'Écrire une demi-équation', focus: ['scene'],
      retenirTitre: 'À retenir : oxydant, réducteur et électrons',
      retenir: <>
        <SvgCoupleCarte/>
        <ul style={puces}>
          <li>Dans un couple <strong>Ox / Red</strong>, l’oxydant contient l’élément au n.o le plus élevé.</li>
          <li>Nombre d’électrons échangés = variation du n.o × nombre d’atomes de l’élément.</li>
        </ul></>,
      texte: <>En milieu acide, on écrit <strong>Ox + n e⁻ ⇄ Red</strong> en équilibrant d’abord l’élément, puis O avec H₂O, puis H avec H⁺, enfin les charges avec les électrons. Le n.o donne directement n. Couple <strong>VO₂⁺ / VO²⁺</strong> : le vanadium passe de +V à +IV.</>,
      tache: { type: 'qcm', q: 'Quelle demi-équation est correcte ?', ...QCM.demi,
        expl: 'n.o(V) passe de +V à +IV : 1 électron. O : 2 à gauche, 1 + 1 à droite avec H₂O ; H : 2 H⁺ à gauche. Charges : +1 + 2 − 1 = +2 à gauche, +2 à droite.', indice: 'Le n.o varie de 1 : combien d’électrons ? Vérifie ensuite O, H et les charges.' } },
    { id: 'oxred', titre: 'Qui est oxydé dans une réaction ?', focus: ['scene'],
      texte: <>Une <strong>oxydation</strong> est une perte d’électrons : le n.o <strong>augmente</strong>. Une <strong>réduction</strong> est un gain d’électrons : le n.o <strong>diminue</strong>. Voici la réaction du <strong>dichlore</strong> avec les ions fer(II) ; sous chaque espèce, le n.o de l’élément qui change.</>,
      tache: { type: 'qcm', q: 'Quelle espèce est oxydée ?', ...QCM.oxred,
        expl: 'Le fer passe de +II à +III : son n.o augmente, Fe²⁺ est oxydé (c’est le réducteur). Le chlore passe de 0 à −I : Cl₂ est réduit (c’est l’oxydant).', indice: 'Pour chaque élément, compare son n.o avant et après la flèche.' } },
    { id: 'usuels', titre: 'Oxydants et réducteurs usuels', focus: [],
      texte: <>Quelques espèces reviennent souvent. <strong>Oxydants usuels</strong> : le dioxygène O₂ et le dichlore Cl₂ (gaz), le diiode I₂ et l’eau oxygénée H₂O₂ (en solution). <strong>Réducteurs usuels</strong> : le dihydrogène H₂ (gaz, H passe de 0 à +I) l’ion fer(II) Fe²⁺ et l’ion iodure I⁻ (en solution). L’eau oxygénée peut aussi jouer le rôle de réducteur.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces espèces est un réducteur usuel ?', ...QCM.usuels,
        expl: 'H₂ cède des électrons en devenant H⁺ : n.o(H) passe de 0 à +I, c’est un réducteur. Cl₂, O₂ et I₂ sont des oxydants usuels.', indice: 'Un réducteur perd des électrons : son n.o augmente.' } },
    { id: 'egaliser', titre: 'Égaliser les électrons', focus: ['scene'],
      texte: <>Dans une réaction, les électrons cédés par le réducteur sont captés par l’oxydant : il faut <strong>autant d’électrons de chaque côté</strong>. On multiplie donc les demi-équations. Réaction des ions <strong>nitrate</strong> avec les ions <strong>fer(II)</strong> en milieu acide : NO₃⁻ capte 3 électrons (N : +V → +II), Fe²⁺ en cède 1 (Fe : +II → +III).</>,
      tache: { type: 'num', q: 'Par combien faut-il multiplier la demi-équation du fer ?', carnet: 'multiplicateur du fer', unite: '', vrai: 3, tol: 0, affiche: v => `× ${v}`, cs: 1,
        pieges: [[1, 'Avec × 1, le fer cède 1 électron alors que le nitrate en capte 3.'], [4, 'Il faut 3 électrons cédés pour 3 captés : 3 × 1 = 3.']],
        calcul: () => ['Électrons captés par NO₃⁻ : 3 ; électrons cédés par Fe²⁺ : 1.', 'Il faut 3 Fe²⁺ pour un NO₃⁻ : on multiplie la demi-équation du fer par 3.', 'Bilan : NO₃⁻ + 3 Fe²⁺ + 4 H⁺ → NO + 3 Fe³⁺ + 2 H₂O.'], expl: '3 électrons à céder, 1 par Fe²⁺ : × 3.', indice: 'Combien d’ions Fe²⁺ faut-il pour fournir 3 électrons ?' } },
    { id: 'equation', titre: 'L’équation complète', focus: ['scene'],
      retenirTitre: 'À retenir : écrire une équation d’oxydo-réduction',
      retenir: <>
        <SvgEgaliserCarte/>
        <ul style={puces}>
          <li>Multiplier les demi-équations pour que <strong>électrons cédés = électrons captés</strong>.</li>
          <li>Additionner, simplifier H⁺ et H₂O : il ne reste <strong>aucun électron</strong> dans l’équation.</li>
        </ul></>,
      texte: <>Les ions hypochlorite de l’eau de Javel oxydent les ions bromure Br⁻ en dibrome Br₂ en milieu acide. Couples : ClO⁻ / Cl⁻ (2 électrons) et Br₂ / Br⁻ (2 électrons pour 2 Br⁻).</>,
      tache: { type: 'qcm', q: 'Quelle est l’équation de la réaction ?', ...QCM.equation,
        expl: 'Les deux demi-équations échangent 2 électrons : on les additionne directement. Bilan vérifié : Cl, Br, O, H et charges (−3 de chaque côté).', indice: 'Vérifie qu’il ne reste pas d’électrons et que les charges sont égales de chaque côté.' } },
    { id: 'bilan', titre: 'Le bilan', focus: [],
      retenirTitre: 'À retenir : oxydants et réducteurs usuels',
      retenir: <>
        <SvgUsuelsCarte/>
        <ul style={puces}>
          <li>Oxydation : perte d’électrons, le n.o augmente ; réduction : gain d’électrons, le n.o diminue.</li>
          <li>L’oxydant d’une réaction contient l’élément dont le n.o diminue.</li>
        </ul></>,
      texte: <>Tu sais calculer un nombre d’oxydation, reconnaître l’oxydant et le réducteur grâce au n.o, relier le nombre d’électrons à la variation du n.o et écrire une équation d’oxydo-réduction en milieu acide. La simulation « Piles » réinvestit tout cela. Explore les échelles de n.o et les transferts d’électrons, ou relève les défis.</> },
  ];
  const hl = id => enGuide && ETAPES[Math.min(etape, ETAPES.length - 1)].focus.includes(id);
  const cadre = id => hl(id) ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {};
  const sceneDe = id => {
    switch (id) {
      case 'ion': return { t: 'L’ion fer(III)', e: <BilanNO id="Fe3" etape={0} revele={false} aria="L’ion fer trois, Fe³⁺, de charge plus trois."/> };
      case 'simple': return { t: 'Le dibrome', e: <BilanNO id="Br2" etape={1} revele={false} aria="La molécule de dibrome Br₂, formée de deux atomes de brome."/> };
      case 'regles': return { t: 'L’ion ammonium', e: <BilanNO id="NH4" etape={2} revele={false} aria="L’ion ammonium NH₄⁺ : quatre atomes d’hydrogène à plus un, l’azote inconnu ; la somme des n.o vaut plus un."/> };
      case 'nitrate': return { t: 'L’ion nitrate', e: <BilanNO id="NO3" etape={1} revele={false} aria="L’ion nitrate NO₃⁻ : trois atomes d’oxygène à moins deux, l’azote inconnu ; charge moins un."/> };
      case 'echelle': return { t: 'L’azote dans ses espèces', e: <EchelleNO el="N" especes={PAR_ELEMENT.N} aria="Échelle des nombres d’oxydation de l’azote, de moins trois pour l’ammoniac à plus cinq pour l’ion nitrate."/> };
      case 'couple': return { t: 'Le chlore dans ses espèces', e: <EchelleNO el="Cl" especes={PAR_ELEMENT.Cl} marque="ClO" aria="Échelle des nombres d’oxydation du chlore ; l’ion hypochlorite est à plus un, l’ion chlorure à moins un."/> };
      case 'electrons': return { t: 'L’iode dans ses espèces', e: <EchelleNO el="I" especes={PAR_ELEMENT.I} marque="IO3" aria="Échelle des nombres d’oxydation de l’iode : ion iodure moins un, diiode zéro, ion iodate plus cinq."/> };
      case 'demi': return { t: 'Le vanadium', e: <EchelleNO el="V" especes={['VOp', 'VO2p']} marque="VO2p" aria="Échelle des nombres d’oxydation du vanadium : VO²⁺ à plus quatre, VO₂⁺ à plus cinq."/> };
      case 'oxred': return { t: 'Dichlore et ions fer(II)', e: <EquationNO especes={[{ id: 'Cl2', el: 'Cl' }, '+', { id: 'Fe2', el: 'Fe', c: 2 }, '→', { id: 'Clm', el: 'Cl', c: 2 }, '+', { id: 'Fe3', el: 'Fe', c: 2 }]} aria="Équation : dichlore plus deux ions fer deux donne deux ions chlorure plus deux ions fer trois ; le chlore passe de zéro à moins un, le fer de plus deux à plus trois."/> };
      case 'egaliser': return { t: 'Ions nitrate et ions fer(II)', e: <Transfert r={M.REAC.nitrate} k1={1} k2={1} montrerEq={false} aria="Demi-équations : réduction de l’ion nitrate qui capte trois électrons, oxydation de l’ion fer deux qui en cède un ; les électrons ne sont pas égaux."/> };
      case 'equation': return { t: 'Ions hypochlorite et ions bromure', e: <Transfert r={M.REAC.hypo} k1={1} k2={1} montrerEq={false} aria="Demi-équations : l’ion hypochlorite capte deux électrons, deux ions bromure en cèdent deux."/> };
      default: return null;
    }
  };
  const SC = sceneDe(idEtape);
  const scene = SC && (<div style={{ ...styleBoite, ...cadre('scene') }}><div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{SC.t}</div>{SC.e}</div>);

  // ════════════════ DÉFIS ════════════════
  const nouveauDefi = type => setDefi(type === 'no'
    ? { ...M.tirageDefiNo(), type, reps: { no: '' }, verifie: false, corr: false }
    : { ...M.tirageDefiReaction(), type, reps: { ox: '', ne: '', coef: '' }, verifie: false, corr: false });
  function changerMode(md) { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); }
  function choisirDefi(t) { setTypeDefi(t); nouveauDefi(t); }
  const lireNo = s => { const t = String(s).trim().replace('−', '-').replace(/\s/g, ''); const m = t.match(/^([+-]?)(I{1,3}|IV|V|VI{0,3}|0)$/i); if (m) { const v = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, 0: 0 }[m[2].toUpperCase()]; return m[1] === '-' ? -v : v; } return lireNombre(t); };
  const verifier = () => {
    const x = defi;
    const ok = x.type === 'no' ? lireNo(x.reps.no) === x.no
      : (x.reps.ox === x.oxydant && lireNombre(x.reps.ne) === x.neEq && lireNombre(x.reps.coef) === x.coefRed);
    setDefi(y => ({ ...y, verifie: true, ok })); (x.type === 'no' ? noterA : noterB)(ok);
  };
  const change = (cle, v) => setDefi(x => ({ ...x, reps: { ...x.reps, [cle]: v }, verifie: false, corr: false }));
  const diagnostic = () => {
    const x = defi;
    if (x.type === 'no') {
      const v = lireNo(x.reps.no);
      if (!Number.isFinite(v)) return ['Écrivez un nombre entier (par exemple −2) ou un n.o en chiffres romains (−II).'];
      if (v === -x.no) return ['Le signe est faux : refaites la somme n.o(élément) + n.o des autres atomes = charge.'];
      return [`Écrivez la somme : n.o(${x.sp.x}) + (n.o des autres atomes) = charge de l’espèce (${sq(x.sp.q)}). H : +I ; O : −II.`];
    }
    const msgs = [];
    if (x.reps.ox !== x.oxydant) msgs.push('L’oxydant est l’espèce dont un élément voit son n.o DIMINUER (il gagne des électrons).');
    if (lireNombre(x.reps.ne) !== x.neEq) msgs.push('Électrons transférés : écrivez les deux demi-équations, multipliez-les pour égaliser les électrons, puis lisez le nombre d’électrons échangés dans l’équation simplifiée.');
    if (lireNombre(x.reps.coef) !== x.coefRed) msgs.push('Le coefficient du réducteur se lit dans l’équation équilibrée (les plus petits nombres entiers).');
    return msgs.length ? msgs : ['Vérifiez chacune des trois réponses.'];
  };
  const correction = () => {
    const x = defi;
    if (x.type === 'no') return `${x.sp.f} : ${M.bilanNo(x.sp).map(l => l.el === x.sp.x ? `${l.n > 1 ? `${l.n} × ` : ''}n.o(${l.el})` : `${l.n > 1 ? `${l.n} × ` : ''}(${R(l.no)})`).join(' + ')} = ${sq(x.sp.q)} ; n.o(${x.sp.x}) = ${R(x.no)}.`;
    return `${M.ecrireDemi(x.r.d1, 'red').replace('⇄', '→')} (× ${x.k1}) et ${M.ecrireDemi(x.r.d2, 'ox')} (× ${x.k2}). Équation : ${M.ecrireEq(x.eq)}. Oxydant : ${M.ESPECES[x.oxydant].f} ; ${x.neEq} électrons échangés ; coefficient de ${M.ESPECES[x.reducteur].f} : ${x.coefRed}.`;
  };
  const champ = (cle, nom, id, w = 110) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8, fontSize: 14 }}>
      <label htmlFor={id}>{nom} =</label>
      <input id={id} value={defi.reps[cle]} onKeyDown={e2 => e2.key === 'Enter' && document.getElementById('nox-verif')?.click()} onChange={e2 => change(cle, e2.target.value)}
        style={{ width: w, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/>
    </div>);
  const especesReac = x => [...new Set([...Object.keys(x.eq.G), ...Object.keys(x.eq.D)])].filter(s => s !== 'Hp' && s !== 'H2O' && s !== 'e');
  const voletDefi = defi && (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {[['no', 'Nombre d’oxydation'], ['reaction', 'Une réaction']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={defi.type === t} style={stylePetitBouton(defi.type === t, '#b45309')}>{l}</button>)}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.type === 'no' ? 'Défi : un nombre d’oxydation' : 'Défi : analyser une réaction'}</div>
      {defi.type === 'no' ? <>
        <div style={{ ...lbl, marginBottom: 8 }}>Quel est le n.o <strong>{deEl(defi.sp.x)}</strong> dans <strong>{defi.sp.f}</strong> ({defi.sp.nom}) ? Écrivez un entier (−2) ou un n.o en chiffres romains (−II).</div>
        <div style={{ fontSize: 34, fontWeight: 700, textAlign: 'center', color: KIT.txt, margin: '6px 0 10px' }}>{defi.sp.f}</div>
        {champ('no', `n.o(${defi.sp.x})`, 'nox-no')}
        <IndiceDefi cache={false}>H : +I ; O : −II ; somme des n.o = charge de l’espèce.</IndiceDefi>
      </> : <>
        <div style={{ ...lbl, marginBottom: 8 }}>Réaction entre {defi.r.titre}. Couples : <strong>{M.ESPECES[M.DEMI[defi.r.d1].ox].f} / {M.ESPECES[M.DEMI[defi.r.d1].red].f}</strong> et <strong>{M.ESPECES[M.DEMI[defi.r.d2].ox].f} / {M.ESPECES[M.DEMI[defi.r.d2].red].f}</strong>. Les réactifs sont {M.ESPECES[defi.oxydant].f} et {M.ESPECES[defi.reducteur].f}.</div>
        <div style={{ marginBottom: 8, fontSize: 14 }}>
          <label htmlFor="nox-ox" style={{ display: 'block', fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Quel réactif est l’oxydant ?</label>
          <select id="nox-ox" value={defi.reps.ox} onChange={e2 => change('ox', e2.target.value)} style={{ width: '100%', maxWidth: 300, minHeight: 42, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: '0 10px', fontSize: 15 }}>
            <option value="">— choisir —</option>{[defi.oxydant, defi.reducteur].sort().map(s => <option key={s} value={s}>{M.ESPECES[s].f}</option>)}</select>
        </div>
        {champ('ne', 'Nombre d’électrons échangés dans l’équation équilibrée', 'nox-ne', 80)}
        {champ('coef', `Coefficient de ${M.ESPECES[defi.reducteur].f} dans l’équation`, 'nox-coef', 80)}
        <IndiceDefi cache={false}>Calculez les n.o pour trouver l’oxydant (n.o qui diminue) ; écrivez les deux demi-équations, égalisez les électrons, simplifiez. Espèces en jeu : {especesReac(defi).map(s => M.ESPECES[s].f).join(', ')}.</IndiceDefi>
      </>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button id="nox-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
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
      <li><strong>Règles du programme</strong> : H à +I et O à −II dans les composés (−I dans un peroxyde) ; on n’étudie pas les hydrures métalliques ni les cas où ces règles ne s’appliquent pas.</li>
      <li><strong>Valeur moyenne</strong> : quand un élément est présent plusieurs fois avec des environnements différents (thiosulfate S₂O₃²⁻), le calcul donne un n.o moyen.</li>
      <li><strong>Électronégativités</strong> (échelle de Pauling) affichées dans l’exploration : valeurs usuelles arrondies au centième.</li>
      <li><strong>Réactions</strong> : choisies pour la simulation ; elles sont écrites en milieu acide avec H⁺, comme dans le programme (on peut aussi écrire H₃O⁺). On ne discute pas ici de leur caractère spontané ni de leur vitesse.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={!!ouv.hypo} onBascule={() => bascule('hypo')}>{hypotheses}</Section></div>);
  const finParcours = (<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#b45309')}><Pic n="target"/>Défis</button></span>);
  const aEssayer = (
    <ul style={liste}>
      <li>Échelle du soufre : de H₂S à SO₄²⁻, combien d’électrons un atome de soufre peut-il perdre au maximum ?</li>
      <li>Dans le thiosulfate S₂O₃²⁻, le calcul donne +II : pourquoi parle-t-on de valeur moyenne ?</li>
      <li>Vue « Transfert » : choisis la réaction des ions iodate et iodure ; trouve les plus petits multiplicateurs qui égalisent les électrons.</li>
      <li>Avec des multiplicateurs deux fois trop grands, l’équation se simplifie-t-elle ?</li>
    </ul>);
  const retenirExplore = (
    <ARetenir>
      <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
        <li>Σ n.o = charge ; H : +I ; O : −II ; corps simple : 0</li>
        <li>Oxydant : n.o le plus élevé du couple ; n(e⁻) = variation du n.o × nombre d’atomes</li>
        <li>Équation : électrons cédés = électrons captés, aucun électron dans le bilan</li>
      </ul>
    </ARetenir>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .nox-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .nox-l1.cote { grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        @media (min-width: 901px) { .nox-l1.cote .nox-carte { order: 2; } .nox-l1.cote .nox-main { order: 1; } }
        @media (max-width: 900px) { .nox-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .nox-in { animation: nox-fondu 0.35s ease-out; } @keyframes nox-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Nombre d’oxydation : oxydant, réducteur et électrons échangés</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Le <strong>nombre d’oxydation</strong> mesure l’état d’oxydation d’un élément. Il permet de reconnaître l’<strong>oxydant</strong> et le <strong>réducteur</strong>, de compter les <strong>électrons échangés</strong> et d’écrire une équation d’oxydo-réduction.</div>
      {!enExplore && <div className={`nox-l1${enGuide ? ' cote' : ''}`}>
        {enGuide && <div className="nox-carte"><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>}
        <div className="nox-main">
          {enDefi && defi && <div style={{ ...styleBoite, marginBottom: 12 }}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.type}`} etat={defi.type === 'no' ? suiviA : suiviB}/></div>}
          {enGuide && scene && <div className="nox-in" key={idEtape}>{scene}</div>}
        </div>
      </div>}
      {enExplore && <>
        <div style={{ marginBottom: 12 }}><NombreOxydationExplore/></div>
        <Section titre="À essayer" ouvert={!!ouv.essayer} onBascule={() => bascule('essayer')}>{aEssayer}</Section>
        <Section titre="À retenir" ouvert={!!ouv.retenir} onBascule={() => bascule('retenir')}>{retenirExplore}</Section>
      </>}
      {(enExplore || enDefi || (enGuide && deja('bilan'))) && <div style={{ marginTop: 4 }}>{panneauHypo}</div>}
    </div>
  );
}
