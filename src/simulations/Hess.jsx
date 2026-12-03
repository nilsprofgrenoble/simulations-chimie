import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section,
  BoutonsModes, ORANGE_GUIDE, avecIndices, lireNombre, ARetenir, IndiceDefi } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./hessModele";
import { QCM } from "./hessQcm";
import { HessExplore, TableDfH, especesDe } from "./HessExplore";
import { DiagrammeHess, MontageBougie, SvgFormationCarte, SvgHessCarte, SvgThermiqueCarte, SvgPcCarte, fr, signe } from "./HessSchemas";
import { useHorloge } from "./EtatEnthalpieSchemas";

const SIM_ID = 380, CLE_GUIDE = 'hess-guide-v1';
declarerDefis(SIM_ID, [['hess', 'Calculer une enthalpie standard de réaction (loi de Hess)'], ['pc', 'Estimer un pouvoir calorifique à partir de mesures']]);

// ====================================================
//  SIM 380 — ENTHALPIE STANDARD DE RÉACTION : LOI DE HESS ET POUVOIR CALORIFIQUE (TSTL, enseignement PCM, séquence 12 « Énergie chimique »).
//  Capacités visées (jamais affichées) : définir une enthalpie standard de formation ; calculer une enthalpie standard de réaction par la loi de Hess
//  à partir de données tabulées ; identifier le caractère exothermique, endothermique ou athermique ; définir et utiliser le pouvoir calorifique
//  pour comparer des combustibles ; estimer expérimentalement un pouvoir calorifique (sources d'erreur).
//  Situations hors documents du cours (éthyne, pentane, dihydrogène, calcaire, estérification, bougie). Modèle : hessModele.js (+ test).
// ====================================================
const puces = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const liste = { margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const IDS = ['formation', 'simple', 'expression', 'calcul', 'signe', 'calcaire', 'four', 'ester', 'pc', 'comparer', 'bougie', 'ecart', 'bilan'];
const R = M.REAC;
const D_ETH = M.drH(R.ethyne), D_CAL = M.drH(R.calcaire), PC_ETH = M.pc(R.ethyne);
const EXP = { m: 0.200, T0: 18.0, T1: 34.0, dm: 1.10 }, Q_EXP = EXP.m * M.C_EAU * (EXP.T1 - EXP.T0), PC_EXP = Q_EXP / EXP.dm;
const lireSigne = s => lireNombre(String(s).replace(/−/g, '-'));
const CARS = { exothermique: 'exothermique', endothermique: 'endothermique', athermique: 'pratiquement athermique' };

function TablePc() {
  const L = [['pentane', M.pc(R.pentane)], ['éthyne', M.pc(R.ethyne)], ['dihydrogène', M.pc(R.hydrogene)]];
  return (
    <table style={{ borderCollapse: 'collapse', margin: '0 auto', fontSize: 14 }}>
      <thead><tr><th style={{ padding: '4px 10px', textAlign: 'left', borderBottom: '1.5px solid #cbd5e1' }}>Combustible</th><th style={{ padding: '4px 10px', textAlign: 'right', borderBottom: '1.5px solid #cbd5e1' }}>PC (MJ/kg)</th></tr></thead>
      <tbody>{L.map(([n, v]) => <tr key={n}><td style={{ padding: '3px 10px' }}>{n}</td><td style={{ padding: '3px 10px', textAlign: 'right', fontFamily: 'ui-monospace, monospace' }}>{fr(v, n === 'dihydrogène' ? 0 : 1)}</td></tr>)}</tbody>
    </table>);
}

export function SimulationHess() {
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
    { id: 'formation', titre: 'Enthalpie standard de formation', focus: ['scene'],
      texte: <>L’<strong>enthalpie standard de formation</strong> ΔfH° d’une espèce est la variation d’enthalpie de la réaction qui forme <strong>une mole</strong> de cette espèce à partir des <strong>corps simples</strong> (un seul élément) pris dans leur état standard le plus stable : sous 1 bar, les tables sont données à 298 K, en kJ/mol. Pour le carbone, l’état le plus stable est le graphite ; pour l’hydrogène, le dihydrogène gazeux. Le tableau donne les valeurs utiles pour la combustion de l’<strong>éthyne</strong> C₂H₂, le gaz des chalumeaux.</>,
      tache: { type: 'qcm', q: 'Quelle équation est la réaction de formation de l’éthyne C₂H₂(g) ?', ...QCM.formation,
        expl: 'On forme une mole d’éthyne à partir des corps simples dans leur état le plus stable : le carbone graphite et le dihydrogène gazeux. Des atomes isolés C(g) et H(g) ne sont pas les corps simples stables.', indice: 'Les réactifs doivent être des corps simples stables, et le produit une seule mole de C₂H₂.' } },
    { id: 'simple', titre: 'Le cas des corps simples', focus: ['scene'],
      texte: <>Dans le tableau, le dioxygène a une enthalpie standard de formation nulle : ΔfH°(O₂(g)) = 0.</>,
      tache: { type: 'qcm', q: 'Pourquoi ?', ...QCM.simple,
        expl: 'Par définition, ΔfH° est nulle pour un corps simple dans son état standard le plus stable : former O₂(g) à partir de O₂(g), c’est ne rien faire. Ce n’est pas le cas du dioxyde de carbone ou de l’eau, qui sont des gaz mais pas des corps simples.', indice: 'Combien d’éléments différents contient O₂ ? Que serait sa « réaction de formation » ?' } },
    { id: 'expression', titre: 'La loi de Hess', focus: ['scene'],
      retenirTitre: 'À retenir : enthalpie standard de formation',
      retenir: <>
        <SvgFormationCarte/>
        <ul style={puces}>
          <li>ΔfH° : formation d’<strong>une mole</strong> d’espèce à partir des corps simples stables, sous 1 bar.</li>
          <li>Corps simple dans son état standard : <strong>ΔfH° = 0</strong>.</li>
        </ul></>,
      texte: <>L’<strong>enthalpie standard de réaction</strong> ΔrH° (en kJ/mol) est la variation d’enthalpie pour un avancement de 1 mol, dans les conditions standard. Elle ne dépend que de l’état initial et de l’état final : on peut passer par les corps simples (diagramme). C’est la <strong>loi de Hess</strong> : on fait la somme des ΔfH° des produits, chacune multipliée par son <strong>coefficient stœchiométrique</strong>, moins la même somme pour les réactifs. Combustion de l’éthyne : C₂H₂(g) + 5/2 O₂(g) → 2 CO₂(g) + H₂O(g).</>,
      tache: { type: 'qcm', q: 'Quelle expression donne ΔrH° de cette combustion (le terme du dioxygène, nul, est omis) ?', ...QCM.expression,
        expl: 'Produits moins réactifs, chacun multiplié par son coefficient : ΔrH° = 2 ΔfH°(CO₂) + ΔfH°(H₂O) − ΔfH°(C₂H₂) − 5/2 ΔfH°(O₂), et ΔfH°(O₂) = 0.', indice: 'Produits moins réactifs, sans oublier les coefficients.' } },
    { id: 'calcul', titre: 'Calculer ΔrH°', focus: ['scene'],
      texte: <>Avec les valeurs du tableau, calcule l’enthalpie standard de la combustion de l’éthyne.</>,
      tache: { type: 'num', q: 'ΔrH° (en kJ/mol, avec son signe)', carnet: 'ΔrH° combustion de l’éthyne', unite: 'kJ/mol', vrai: D_ETH, tol: 0.005, cs: 5,
        pieges: [[-393.5 - 241.8 - 226.7, 'Le dioxyde de carbone a le coefficient 2.'], [-D_ETH, 'Produits moins réactifs : vérifie le signe.'], [2 * -393.5 - 241.8 + 226.7, 'On retranche ΔfH°(C₂H₂) = +226,7 : −(+226,7) = −226,7.']],
        calcul: () => ['ΔrH° = 2 × (−393,5) + (−241,8) − (+226,7) − 5/2 × 0', 'ΔrH° = −787,0 − 241,8 − 226,7 = −1255,5 kJ/mol.'], expl: 'ΔrH° = 2 × (−393,5) − 241,8 − 226,7 = −1255,5 kJ/mol.', indice: 'Remplace chaque ΔfH° par sa valeur, avec son signe et son coefficient.' } },
    { id: 'signe', titre: 'Exothermique ou endothermique ?', focus: ['scene'],
      texte: <>À pression constante, ΔrH° &lt; 0 signifie que le système <strong>cède</strong> de l’énergie au milieu extérieur ; ΔrH° &gt; 0 qu’il en <strong>reçoit</strong>. Pour la combustion de l’éthyne, ΔrH° = −1255,5 kJ/mol.</>,
      tache: { type: 'qcm', q: 'Cette combustion est :', ...QCM.signe,
        expl: 'ΔrH° < 0 : la réaction libère de l’énergie, transmise au milieu qui s’échauffe. Elle est exothermique. La flamme d’allumage ne sert qu’à amorcer la réaction.', indice: 'Le signe de ΔrH° indique si le système cède ou reçoit de l’énergie.' } },
    { id: 'calcaire', titre: 'Une réaction endothermique', focus: ['scene'],
      retenirTitre: 'À retenir : la loi de Hess',
      retenir: <>
        <SvgHessCarte/>
        <ul style={puces}>
          <li>ΔrH° ne dépend que de l’état initial et de l’état final.</li>
          <li>Ne pas oublier les <strong>coefficients</strong> ni le <strong>signe</strong> de chaque ΔfH°.</li>
        </ul></>,
      texte: <>Dans un <strong>four à chaux</strong>, on chauffe le calcaire vers 900 °C : CaCO₃(s) → CaO(s) + CO₂(g). On calcule ΔrH° avec les valeurs du tableau, données à 298 K.</>,
      tache: { type: 'num', q: 'ΔrH° de la décomposition du carbonate de calcium (en kJ/mol, avec son signe)', carnet: 'ΔrH° décomposition du calcaire', unite: 'kJ/mol', vrai: D_CAL, tol: 0.005, cs: 4,
        pieges: [[-D_CAL, 'Produits moins réactifs : (−634,9 − 393,5) − (−1206,9).'], [-634.9 - 393.5 - 1206.9, 'On retranche ΔfH°(CaCO₃) : −(−1206,9) = +1206,9.']],
        calcul: () => ['ΔrH° = ΔfH°(CaO) + ΔfH°(CO₂) − ΔfH°(CaCO₃)', 'ΔrH° = −634,9 − 393,5 + 1206,9 = +178,5 kJ/mol.'], expl: 'ΔrH° = −634,9 − 393,5 + 1206,9 = +178,5 kJ/mol.', indice: 'Même méthode : produits moins réactifs, attention aux doubles signes moins.' } },
    { id: 'four', titre: 'Le four à chaux', focus: ['scene'],
      texte: <>ΔrH° = +178,5 kJ/mol pour la décomposition du calcaire.</>,
      tache: { type: 'qcm', q: 'Que doit faire le four pendant toute la décomposition ?', ...QCM.four,
        expl: 'ΔrH° > 0 : la réaction est endothermique, le système doit recevoir de l’énergie. Le four doit chauffer en continu ; s’il s’arrête, la réaction s’arrête.', indice: 'Une réaction endothermique reçoit-elle ou cède-t-elle de l’énergie ?' } },
    { id: 'ester', titre: 'Une réaction athermique', focus: ['scene'],
      texte: <>L’acide éthanoïque réagit avec l’éthanol pour donner l’éthanoate d’éthyle (un ester) et de l’eau, tous liquides. Avec les tables : ΔrH° = (−479,0 − 285,8) − (−484,5 − 277,7) = −2,6 kJ/mol, une valeur très faible devant celle d’une combustion.</>,
      tache: { type: 'qcm', q: 'Comment qualifier cette réaction ?', ...QCM.ester,
        expl: 'ΔrH° est presque nul : la réaction ne modifie pratiquement pas la température du milieu, elle est (pratiquement) athermique. On chauffe pour la rendre plus rapide, pas pour lui apporter de l’énergie.', indice: 'Compare −2,6 kJ/mol aux −1255,5 kJ/mol de la combustion de l’éthyne.' } },
    { id: 'pc', titre: 'Le pouvoir calorifique', focus: ['scene'],
      retenirTitre: 'À retenir : exothermique, endothermique, athermique',
      retenir: <>
        <SvgThermiqueCarte/>
        <ul style={puces}>
          <li>ΔrH° &lt; 0 : le système cède de l’énergie ; ΔrH° &gt; 0 : il en reçoit.</li>
          <li>ΔrH° ≈ 0 : la température du milieu ne varie pratiquement pas.</li>
        </ul></>,
      texte: <>Pour comparer des combustibles, on utilise le <strong>pouvoir calorifique</strong> PC : l’énergie libérée par la combustion d’<strong>un kilogramme</strong> de combustible, en MJ/kg. Pour une combustion qui consomme une mole de combustible : PC = |ΔrH°| divisé par la masse molaire M ; des kJ/mol divisés par des g/mol donnent des kJ/g, c’est-à-dire des MJ/kg. Éthyne : |ΔrH°| = 1255,5 kJ/mol et M = 26,04 g/mol.</>,
      tache: { type: 'num', q: 'Pouvoir calorifique de l’éthyne (en MJ/kg)', carnet: 'PC de l’éthyne', unite: 'MJ/kg', vrai: PC_ETH, tol: 0.01, cs: 3,
        pieges: [[1255.5 * 26.04, 'On divise ΔrH° par la masse molaire.'], [PC_ETH * 1000, 'kJ/g = MJ/kg : pas de facteur 1000.'], [-PC_ETH, 'Le pouvoir calorifique est une grandeur positive.']],
        calcul: () => ['PC = frac(1255,5|26,04) = 48,2 kJ/g.', '1 kJ/g = 1 MJ/kg : PC = 48,2 MJ/kg.'], expl: 'PC = frac(1255,5|26,04) ≈ 48,2 MJ/kg.', indice: 'Divise |ΔrH°| (kJ/mol) par M (g/mol) : le résultat est en kJ/g, soit en MJ/kg.' } },
    { id: 'comparer', titre: 'Comparer des combustibles', focus: ['scene'],
      texte: <>Le tableau donne les pouvoirs calorifiques de trois combustibles, calculés de la même façon (eau produite à l’état de vapeur). Pour le pentane, |ΔrH°| = 3245 kJ/mol, la plus grande valeur par mole des trois.</>,
      tache: { type: 'qcm', q: 'Pour libérer la même énergie, quel combustible demande la plus petite masse ?', ...QCM.comparer,
        expl: 'Le dihydrogène a le plus grand pouvoir calorifique (environ 120 MJ/kg) : par kilogramme, il libère plus de deux fois plus d’énergie que les autres. Comparer par mole ne suffit pas : une mole de pentane pèse 72 g, une mole de dihydrogène 2 g.', indice: 'Le pouvoir calorifique est une énergie par kilogramme : lequel est le plus grand ?' } },
    { id: 'bougie', titre: 'Estimer un pouvoir calorifique', focus: ['scene'],
      texte: <>Expérience : une bougie (paraffine) posée sur une balance chauffe <strong>200 g d’eau</strong> dans un récipient en acier. L’eau passe de <strong>18,0 °C à 34,0 °C</strong> pendant que la bougie perd <strong>1,10 g</strong>. On suppose que toute l’énergie libérée est reçue par l’eau : Q = m(eau) · c(eau) · ΔT, avec c(eau) = 4,18 kJ·kg⁻¹·K⁻¹.</>,
      tache: { type: 'num', q: 'Pouvoir calorifique estimé de la paraffine (en MJ/kg)', carnet: 'PC estimé de la bougie', unite: 'MJ/kg', vrai: PC_EXP, tol: 0.02, cs: 3,
        pieges: [[Q_EXP, 'C’est l’énergie reçue par l’eau, en kJ : divise-la par la masse brûlée.'], [EXP.m * M.C_EAU * EXP.T1 / EXP.dm, 'ΔT = 34,0 − 18,0 = 16,0 °C.'], [PC_EXP * 1000, 'kJ/g = MJ/kg.']],
        calcul: () => ['Q = 0,200 × 4,18 × (34,0 − 18,0) = 13,4 kJ.', 'PC ≈ frac(Q|Δm) = frac(13,4 kJ|1,10 g) = 12,2 kJ/g = 12,2 MJ/kg.'], expl: 'PC ≈ frac(13,4|1,10) ≈ 12,2 MJ/kg.', indice: 'Calcule d’abord Q = m c ΔT (en kJ), puis divise par la masse de bougie brûlée (en g).' } },
    { id: 'ecart', titre: 'D’où vient l’écart ?', focus: ['scene'],
      texte: <>La valeur de référence du pouvoir calorifique de la paraffine est d’environ <strong>42 MJ/kg</strong> : l’estimation (12,2 MJ/kg) est plus de trois fois trop faible. L’hypothèse « toute l’énergie va dans l’eau » est très fausse : l’air et les fumées emportent une grande partie de l’énergie, le récipient s’échauffe aussi, et la combustion est un peu incomplète (suie noire sous le récipient).</>,
      tache: { type: 'qcm', q: 'Quelle modification rapprocherait le plus le résultat de la référence ?', ...QCM.ecart,
        expl: 'L’erreur principale est systématique : les pertes thermiques. Un écran autour de la flamme (et un couvercle) en réduit une partie. Peser plus précisément ou relever plus souvent la température ne corrige pas une erreur de ce type ; ajouter de l’eau dans le même montage ne change pas la part d’énergie perdue.', indice: 'Cherche la cause principale de l’écart : est-ce une imprécision de lecture ou de l’énergie qui ne va pas dans l’eau ?' } },
    { id: 'bilan', titre: 'Le bilan', focus: [],
      retenirTitre: 'À retenir : le pouvoir calorifique',
      retenir: <>
        <SvgPcCarte/>
        <ul style={puces}>
          <li>Le PC compare des combustibles <strong>par kilogramme</strong>.</li>
          <li>Une estimation expérimentale est souvent trop faible : pertes thermiques, combustion incomplète.</li>
        </ul></>,
      texte: <>Tu sais définir une enthalpie standard de formation, calculer une enthalpie standard de réaction par la loi de Hess, reconnaître une réaction exothermique, endothermique ou athermique, et utiliser le pouvoir calorifique pour comparer des combustibles ou l’estimer par l’expérience. Explore d’autres réactions et l’expérience de la bougie, ou relève les défis.</> },
  ];
  const hl = id => enGuide && ETAPES[Math.min(etape, ETAPES.length - 1)].focus.includes(id);
  const cadre = id => hl(id) ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {};
  const ariaD = (r, et) => `Diagramme énergétique de la ${r.titre} : niveau des réactifs, niveau des corps simples à H = 0, niveau des produits${et >= 3 ? ` et flèche ΔrH° = ${signe(M.drH(r))} kJ/mol` : ''}.`;
  const bougie = (ecran, aria) => <MontageBougie t={t} dm={EXP.dm} T={EXP.T1} ecran={ecran} aria={aria}/>;
  const sceneDe = id => {
    switch (id) {
      case 'formation': case 'simple': case 'calcul': return { t: 'Enthalpies standard de formation à 298 K', e: <TableDfH especes={especesDe(R.ethyne)}/> };
      case 'expression': return { t: 'Le chemin par les corps simples', e: <DiagrammeHess r={R.ethyne} etape={2} montrerValeurs={false} aria={ariaD(R.ethyne, 2)}/> };
      case 'signe': return { t: 'Combustion de l’éthyne', e: <DiagrammeHess r={R.ethyne} etape={3} aria={ariaD(R.ethyne, 3)}/> };
      case 'calcaire': return { t: 'Enthalpies standard de formation à 298 K', e: <TableDfH especes={especesDe(R.calcaire)}/> };
      case 'four': return { t: 'Décomposition du calcaire', e: <DiagrammeHess r={R.calcaire} etape={3} aria={ariaD(R.calcaire, 3)}/> };
      case 'ester': return { t: 'Estérification', e: <DiagrammeHess r={R.ester} etape={3} aria={ariaD(R.ester, 3)}/> };
      case 'pc': return { t: 'Combustion de l’éthyne', e: <DiagrammeHess r={R.ethyne} etape={3} aria={ariaD(R.ethyne, 3)}/> };
      case 'comparer': return { t: 'Pouvoirs calorifiques', e: <TablePc/> };
      case 'bougie': return { t: 'Bougie sous un récipient d’eau', e: bougie(false, 'Bougie posée sur une balance, sous un récipient en acier contenant de l’eau et un thermomètre.') };
      case 'ecart': return { t: 'Le montage et ses pertes', e: bougie(false, 'Bougie sous le récipient : les gaz chauds s’échappent sur les côtés.') };
      default: return null;
    }
  };
  const SC = sceneDe(idEtape);
  const scene = SC && (<div style={{ ...styleBoite, ...cadre('scene') }}><div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{SC.t}</div>{SC.e}</div>);

  // ════════════════ DÉFIS ════════════════
  const nouveauDefi = type => setDefi(type === 'hess'
    ? { ...M.tirageDefiHess(), type, reps: { dH: '', car: '' }, verifie: false, corr: false }
    : { ...M.tirageDefiPc(), type, reps: { pc: '' }, verifie: false, corr: false });
  function changerMode(md) { setMode(md); if (md === 'defi' && !defi) nouveauDefi('hess'); }
  const okDH = x => { const v = lireSigne(x.reps.dH); return Number.isFinite(v) && Math.abs(v - x.dH) <= Math.max(0.005 * Math.abs(x.dH), 0.15); };
  const okPC = x => { const v = lireNombre(x.reps.pc); return Number.isFinite(v) && Math.abs(v - x.PC) <= 0.03 * x.PC; };
  const verifier = () => {
    const x = defi, ok = x.type === 'hess' ? okDH(x) && x.reps.car === M.caractere(x.dH) : okPC(x);
    setDefi(y => ({ ...y, verifie: true, ok })); (x.type === 'hess' ? noterA : noterB)(ok);
  };
  const change = (cle, v) => setDefi(x => ({ ...x, reps: { ...x.reps, [cle]: v }, verifie: false, corr: false }));
  const diagnostic = () => {
    const x = defi;
    if (x.type === 'hess') {
      const m = [], v = lireSigne(x.reps.dH);
      if (!okDH(x)) m.push(Number.isFinite(v) && Math.abs(v + x.dH) <= Math.max(0.005 * Math.abs(x.dH), 0.15) ? 'Le signe de ΔrH° est faux : c’est produits MOINS réactifs.' : 'Écris ΔrH° = Σ ν·ΔfH°(produits) − Σ ν·ΔfH°(réactifs), en multipliant chaque ΔfH° par son coefficient ; ΔfH° = 0 pour les corps simples.');
      if (x.reps.car !== M.caractere(x.dH)) m.push('Caractère : ΔrH° < 0 exothermique, ΔrH° > 0 endothermique ; une valeur de quelques kJ/mol seulement correspond à une réaction pratiquement athermique.');
      return m;
    }
    const v = lireNombre(x.reps.pc);
    if (Number.isFinite(v) && Math.abs(v - x.Q) <= 0.03 * x.Q) return ['C’est l’énergie reçue par l’eau (en kJ) : divise-la par la masse de bougie brûlée (en g).'];
    return ['Q = m(eau) · c(eau) · ΔT avec m en kg, puis PC ≈ Q (kJ) divisé par Δm (g) : le résultat est en kJ/g, soit en MJ/kg.'];
  };
  const correction = () => {
    const x = defi;
    if (x.type === 'hess') {
      const t2 = L => L.map(([e, n]) => `${n === 1 ? '' : `${String(n).replace('.', ',')} × `}(${fr(M.ESP[e].dfH)})`).join(' + ');
      return `ΔrH° = [${t2(x.r.P)}] − [${t2(x.r.R)}] = ${signe(x.dH)} kJ/mol : réaction ${CARS[M.caractere(x.dH)]}.`;
    }
    return `Q = ${fr(x.mEau, 3)} × 4,18 × ${fr(x.dT, 1)} = ${fr(x.Q, 2)} kJ ; PC ≈ ${fr(x.Q, 2)} kJ divisés par ${fr(x.dm, 2)} g = ${fr(x.PC, 1)} MJ/kg (référence ≈ 42 MJ/kg).`;
  };
  const sel = (id, value, onChange, opts, label) => (
    <div style={{ margin: '8px 0', fontSize: 14 }}>
      <label htmlFor={id} style={{ display: 'block', fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>{label}</label>
      <select id={id} value={value} onChange={onChange} style={{ width: '100%', maxWidth: 300, minHeight: 42, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: '0 10px', fontSize: 15 }}>
        <option value="">— choisir —</option>{opts.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
    </div>);
  const champ = (cle, nom, id, u) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8, fontSize: 14 }}>
      <label htmlFor={id}>{nom} =</label>
      <input id={id} value={defi.reps[cle]} onKeyDown={ev => ev.key === 'Enter' && document.getElementById('hs-verif')?.click()} onChange={ev => change(cle, ev.target.value)}
        style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/> {u}
    </div>);
  const voletDefi = defi && (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {[['hess', 'Loi de Hess'], ['pc', 'Pouvoir calorifique']].map(([ty, l]) => <button key={ty} onClick={() => nouveauDefi(ty)} aria-pressed={defi.type === ty} style={stylePetitBouton(defi.type === ty, '#b45309')}>{l}</button>)}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.type === 'hess' ? 'Défi : l’enthalpie standard d’une réaction' : 'Défi : le pouvoir calorifique d’une bougie'}</div>
      {defi.type === 'hess' ? <>
        <div style={{ ...lbl, marginBottom: 6 }}>{defi.r.titre[0].toUpperCase() + defi.r.titre.slice(1)} : <strong>{M.ecrire(defi.r)}</strong>. Calcule ΔrH° (kJ/mol, avec son signe) et donne le caractère de la réaction.</div>
        <TableDfH especes={especesDe(defi.r)}/>
        <div style={{ marginTop: 8 }}>{champ('dH', 'ΔrH°', 'hs-dh', 'kJ/mol')}</div>
        {sel('hs-car', defi.reps.car, ev => change('car', ev.target.value), Object.entries(CARS), 'Caractère de la réaction')}
        <IndiceDefi cache={false}>ΔrH° = Σ ν·ΔfH°(produits) − Σ ν·ΔfH°(réactifs) ; ΔfH° = 0 pour un corps simple.</IndiceDefi>
      </> : <>
        <div style={{ ...lbl, marginBottom: 8 }}>Une bougie chauffe <strong>{fr(defi.mEau * 1000, 0)} g d’eau</strong>, qui passe de <strong>{fr(defi.T0, 1)} °C</strong> à <strong>{fr(defi.T1, 1)} °C</strong> ; la bougie perd <strong>{fr(defi.dm, 2)} g</strong>. On suppose que toute l’énergie libérée est reçue par l’eau (c = 4,18 kJ·kg⁻¹·K⁻¹). Estime le pouvoir calorifique de la paraffine (3 chiffres significatifs).</div>
        {champ('pc', 'PC', 'hs-pc', 'MJ/kg')}
        <IndiceDefi cache={false}>Q = m(eau) · c(eau) · ΔT, puis PC ≈ Q divisé par la masse brûlée ; kJ/g = MJ/kg.</IndiceDefi>
      </>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button id="hs-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi(defi.type)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5 }}>
        {defi.ok ? <div style={{ fontWeight: 700, color: '#15803d' }}>✓ Correct.{defi.type === 'pc' ? ` L’estimation est environ ${Math.round(100 * defi.ecart)} % en dessous de la référence (≈ 42 MJ/kg) : pertes thermiques.` : ''}</div> : <>
          <div style={{ fontWeight: 700, color: '#dc2626' }}>✗ Pas tout à fait.</div>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: KIT.txt }}>{diagnostic().map((m, i) => <li key={i}>{avecIndices(m)}</li>)}</ul>
          {defi.corr ? <div style={{ ...styleBoite, marginTop: 6, color: KIT.txt }}>{correction()}</div>
            : <button onClick={() => setDefi(x => ({ ...x, corr: true }))} style={{ ...stylePetitBouton(false), marginTop: 6 }}>Voir la correction</button>}
        </>}
      </div>}
    </div>);

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Données</strong> : enthalpies standard de formation à 298 K et 1 bar, tables usuelles (NIST) arrondies au dixième de kJ/mol. Les ΔrH° calculés valent à 298 K ; on suppose qu’ils varient peu avec la température (four à chaux à 900 °C compris, ce qui n’est qu’un ordre de grandeur).</li>
      <li><strong>État de l’eau</strong> : dans les combustions, l’eau formée est prise à l’état gazeux (pouvoir calorifique « inférieur ») ; avec de l’eau liquide, |ΔrH°| est plus grand (−3509 kJ/mol au lieu de −3245 kJ/mol pour le pentane).</li>
      <li><strong>Pratiquement athermique</strong> : on qualifie ainsi une réaction dont |ΔrH°| ne dépasse pas une dizaine de kJ/mol (choix de la simulation).</li>
      <li><strong>Pouvoir calorifique</strong> : PC = |ΔrH°| divisé par M, pour une équation écrite avec une mole de combustible.</li>
      <li><strong>Expérience de la bougie</strong> : PC de référence de la paraffine ≈ 42 MJ/kg (valeur moyenne, elle dépend de la paraffine). L’estimation suppose que toute l’énergie est reçue par l’eau ; en réalité une grande partie est perdue (air, fumées, récipient, suie). Ces pertes sont une erreur systématique : répéter la mesure ne la corrige pas. Dans l’exploration, l’eau reçoit environ 32 % de l’énergie sans écran et 55 % avec écran (valeurs choisies pour la simulation).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={!!ouv.hypo} onBascule={() => bascule('hypo')}>{hypotheses}</Section></div>);
  const finParcours = (<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#b45309')}><Pic n="target"/>Défis</button></span>);
  const aEssayer = (
    <ul style={liste}>
      <li>Synthèse de l’ammoniac : la réaction est-elle exothermique ? Que devient ΔrH° si on écrit l’équation pour une seule mole de NH₃ ?</li>
      <li>Dihydrogène : pourquoi son pouvoir calorifique est-il si grand alors que son ΔrH° par mole est faible ?</li>
      <li>Bougie : avec l’écran, l’écart à la référence diminue-t-il ? Disparaît-il ?</li>
      <li>Bougie : la masse d’eau change-t-elle le pouvoir calorifique estimé ?</li>
    </ul>);
  const retenirExplore = (
    <ARetenir>
      <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
        <li>ΔfH° = 0 pour un corps simple dans son état standard</li>
        <li>ΔrH° = Σ ν·ΔfH°(produits) − Σ ν·ΔfH°(réactifs) ; &lt; 0 exothermique, &gt; 0 endothermique</li>
        <li>PC = |ΔrH°| divisé par M (MJ/kg) ; énergie libérée = m × PC</li>
      </ul>
    </ARetenir>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .hs-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .hs-l1.cote { grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        @media (min-width: 901px) { .hs-l1.cote .hs-carte { order: 2; } .hs-l1.cote .hs-main { order: 1; } }
        @media (max-width: 900px) { .hs-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .hs-in { animation: hs-fondu 0.35s ease-out; } @keyframes hs-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Enthalpie standard de réaction : loi de Hess et pouvoir calorifique</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Les <strong>enthalpies standard de formation</strong> tabulées permettent de calculer l’énergie échangée par une réaction (<strong>loi de Hess</strong>) et de comparer des combustibles grâce à leur <strong>pouvoir calorifique</strong>.</div>
      {!enExplore && <div className={`hs-l1${enGuide ? ' cote' : ''}`}>
        {enGuide && <div className="hs-carte"><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>}
        <div className="hs-main">
          {enDefi && defi && <div style={{ ...styleBoite, marginBottom: 12 }}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.type}`} etat={defi.type === 'hess' ? suiviA : suiviB}/></div>}
          {enGuide && scene && <div className="hs-in" key={idEtape}>{scene}</div>}
        </div>
      </div>}
      {enExplore && <>
        <div style={{ marginBottom: 12 }}><HessExplore/></div>
        <Section titre="À essayer" ouvert={!!ouv.essayer} onBascule={() => bascule('essayer')}>{aEssayer}</Section>
        <Section titre="À retenir" ouvert={!!ouv.retenir} onBascule={() => bascule('retenir')}>{retenirExplore}</Section>
      </>}
      {(enExplore || enDefi || (enGuide && deja('bilan'))) && <div style={{ marginTop: 4 }}>{panneauHypo}</div>}
    </div>
  );
}
