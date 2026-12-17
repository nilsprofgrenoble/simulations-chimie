import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Frac, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import * as M from "./rectifModele";
import { SvgColonne, SvgBarresBilan } from "./RectifScenes";
import { AnimationRectif } from "./RectifAnimation";
import { SvgRetenirGlobal, SvgRetenirVolatil, SvgRetenirResoudre, SvgRetenirReflux, SvgRetenirDebits, SvgRetenirCompromis } from "./RectifSchemas";

// ====================================================
// SIM 434 — « Rectification et bilan de matière » (BTS Métiers de la chimie, Synthèse, Protocoles : montages, extraction et purification).
//  Référentiel, module « Comment concevoir, analyser et mettre en œuvre une méthode d'extraction et de purification ? » (texte exact) :
//  notions « Distillations simple et fractionnée ; influence de la pression » ; « Changement d’échelle : rectification discontinue ou continue » ; « Taux de reflux » ;
//  capacités « Adapter un protocole de purification d’une espèce chimique par distillation afin de proposer une opération de rectification discontinue ou continue à l’échelle industrielle. » ;
//  « Effectuer un bilan de matière sur un procédé de rectification. » ; « Réaliser le protocole de rectification, à l’échelle du pilote, en respectant les règles de sécurité. »
//  Situation fictive : mélange hexane (le plus volatil) et heptane, rectification continue, F = 200 kmol/h à z_F = 0,40 ; objectifs x_D = 0,90 en tête et x_W = 0,10 en pied ; reflux R = 3.
//  Notations (ordre d'apparition) : F, D, W (débits molaires d'alimentation, de distillat, de résidu), z_F, x_D, x_W (fractions molaires du constituant le plus volatil),
//  τ (part du constituant volatil récupérée en tête), R (taux de reflux), L (débit de liquide renvoyé en tête), V (débit de vapeur en tête) ; L′ et V′ (zone sous l'alimentation, exploration).
//  Hypothèses : régime permanent, mélange binaire, condenseur total, alimentation liquide à son point d'ébullition, débits molaires de liquide et de vapeur constants dans chaque zone.
// ====================================================
const NB = M.NB, nb = M.nbf;
const SIM_ID = 434, CLE = 'rect-guide-v1';
declarerDefis(SIM_ID, [['bilan', 'Quel débit en tête ou en pied ?'], ['reflux', 'Quels débits de liquide et de vapeur ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1';
const S0 = { F: 200, zF: 0.4, xD: 0.9, xW: 0.1, R: 3 };
const g1 = v => nb(v, Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1), f2 = v => nb(v, 2), kh = `${NB}kmol/h`;
const MF = <msub><mi>z</mi><mi>F</mi></msub>, MXD = <msub><mi>x</mi><mi>D</mi></msub>, MXW = <msub><mi>x</mi><mi>W</mi></msub>;

export function SimulationRectification() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviB, noterB] = useCompteurDefi(), [suiviR, noterR] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  const ETAPES = [
    { id: 'colonne', titre: 'Une colonne de rectification',
      texte: <>Pour purifier un mélange liquide de deux constituants, on utilise une <strong>rectification</strong> : une distillation fractionnée à grande échelle, ici <strong>continue</strong>. Une usine traite un mélange d’<strong>hexane</strong> (le plus volatil) et d’<strong>heptane</strong> (valeurs fictives). L’alimentation a pour débit <strong>F = 200{kh}</strong> (kilomoles par heure) ; sa fraction molaire en hexane est <strong>z<sub>F</sub> = 0,40</strong>. On veut un <strong>distillat</strong>, de débit D, à la fraction molaire <strong>x<sub>D</sub> = 0,90</strong> en hexane, et un <strong>résidu</strong>, de débit W, à <strong>x<sub>W</sub> = 0,10</strong>.</>,
      tache: { type: 'qcm', q: 'Où sort le distillat ?', ordreFixe: true, bonne: 2,
        options: ['En pied de colonne, avec l’heptane qui descend vers le bouilleur', 'Avec l’alimentation, au milieu de la colonne, avant le premier plateau', 'En tête de colonne, riche en volatil', 'Au bouilleur, après chauffage du résidu'],
        expl: 'Le constituant le plus volatil monte : il sort en tête après condensation, c’est le distillat (x_D = 0,90). Le constituant le moins volatil descend et sort en pied : c’est le résidu (x_W = 0,10).',
        indice: 'La vapeur monte dans la colonne : quel constituant est le plus abondant en haut ?' } },
    { id: 'global', titre: 'Le bilan de matière global',
      texte: <>En <strong>régime permanent</strong>, rien ne s’accumule dans la colonne : les débits ne changent pas au cours du temps. Tout ce qui entre par l’alimentation ressort par le distillat et le résidu. Les débits sont des débits molaires, en {NB}kmol/h.</>,
      tache: { type: 'qcm', q: 'Que dit le bilan de matière global ?', ordreFixe: true, bonne: 1,
        options: ['F = D − W : le résidu est ce qui reste après le distillat', 'F = D + W : tout ce qui entre ressort', 'F = D × W : les deux sorties se multiplient', 'D = W : les deux sorties sont égales'],
        expl: 'En régime permanent, le débit entrant est égal à la somme des débits sortants : F = D + W.',
        indice: 'Tout ce qui entre par F doit ressortir quelque part : par D ou par W.' } },
    { id: 'volatil', titre: 'Le bilan sur le constituant volatil',
      retenirTitre: 'Bilan de matière global', retenir: <><SvgRetenirGlobal/><ul style={ULS}><li>En régime permanent, entrée = sorties.</li><li>On l’écrit avec des débits molaires, tous dans la même unité.</li></ul></>,
      texte: <>Le constituant le plus volatil, lui aussi, est conservé : il entre avec l’alimentation, de débit F et de fraction molaire z<sub>F</sub>, et sort dans le distillat (D, x<sub>D</sub>) et dans le résidu (W, x<sub>W</sub>). Pour un constituant, le débit vaut le débit total multiplié par sa fraction molaire.</>,
      tache: { type: 'qcm', q: 'Quel est le bilan sur le constituant le plus volatil ?', ordreFixe: true, bonne: 3,
        options: ['z_F = x_D + x_W : les fractions molaires s’additionnent', 'F·z_F = D·x_W + W·x_D : compositions croisées', 'F·z_F = D + W : on additionne les débits totaux', 'F·z_F = D·x_D + W·x_W : entrée égale aux deux sorties'],
        expl: 'Le débit de volatil entrant, F·z_F, est égal à celui qui sort en tête, D·x_D, plus celui qui sort en pied, W·x_W. Les fractions molaires ne s’additionnent pas : on les multiplie par les débits.',
        indice: 'Pour chaque courant : débit total × fraction molaire du volatil. Entrée d’un côté, les deux sorties de l’autre.' } },
    { id: 'entree', titre: 'Le volatil qui entre',
      retenirTitre: 'Bilan sur un constituant', retenir: <><SvgRetenirVolatil/><ul style={ULS}><li>Débit d’un constituant = débit total × fraction molaire.</li><li>Entrée = sorties, constituant par constituant.</li></ul></>,
      texte: <>Rappel : F = 200{kh} ; z<sub>F</sub> = 0,40 (sans unité).</>,
      tache: { type: 'num', q: 'Quel débit de constituant volatil entre avec l’alimentation, en kmol/h ?', unite: 'kmol/h', vrai: 80, tol: 0.012, affiche: v => nb(v, 0), cs: 2, carnet: 'F·z_F',
        calcul: ['F·z_F = 200 × 0,40 = 80 kmol/h d’hexane.'], pieges: [[200, 'C’est le débit total : multipliez par la fraction molaire z_F.', 0.01], [0.4, 'C’est la fraction molaire seule : multipliez par F.', 0.01]],
        expl: 'F·z_F = 200 × 0,40 = 80 kmol/h.', indice: 'Multipliez le débit total F par la fraction molaire en hexane z_F.' } },
    { id: 'D', titre: 'Le débit de distillat',
      texte: <>On cherche D et W avec deux équations. De F = D + W on tire W = F − D ; on le remplace dans le bilan sur le volatil : F·z<sub>F</sub> = D·x<sub>D</sub> + (F − D)·x<sub>W</sub>. On isole D : <Formule><mi>D</mi><mo>=</mo><mi>F</mi><mo>·</mo><mfrac><mrow>{MF}<mo>−</mo>{MXW}</mrow><mrow>{MXD}<mo>−</mo>{MXW}</mrow></mfrac></Formule> Rappel : F = 200{kh} ; z<sub>F</sub> = 0,40 ; x<sub>D</sub> = 0,90 ; x<sub>W</sub> = 0,10 (fractions sans unité).</>,
      tache: { type: 'num', q: 'Quel est le débit de distillat D, en kmol/h ?', unite: 'kmol/h', vrai: 75, tol: 0.012, affiche: v => nb(v, 0), cs: 2, carnet: 'D',
        calcul: ['z_F − x_W = 0,40 − 0,10 = 0,30 ; x_D − x_W = 0,90 − 0,10 = 0,80 (sans unité).', 'D = 200 × frac(0,30|0,80) = 200 × 0,375 = 75 kmol/h.', 'Hypothèses : régime permanent, aucune perte, bilans en moles.'],
        pieges: [[120, 'Les écarts sont inversés : le numérateur est z_F − x_W et le dénominateur x_D − x_W.', 0.01], [88.9, 'Vous avez calculé F·z_F divisé par x_D : il faut tenir compte du volatil qui sort aussi par le résidu.', 0.01]],
        expl: 'D = 200 × frac(0,30|0,80) = 75 kmol/h.', indice: 'Calculez séparément z_F − x_W et x_D − x_W, divisez, puis multipliez par F.' } },
    { id: 'W', titre: 'Le débit de résidu',
      retenirTitre: 'Deux équations, deux inconnues', retenir: <><SvgRetenirResoudre/><ul style={ULS}><li>Deux bilans, deux inconnues D et W.</li><li>Une fois D connu, l’autre débit se déduit.</li></ul></>,
      texte: <>Rappel : F = 200{kh} ; D = 75{kh}.</>,
      tache: { type: 'num', q: 'Quel est le débit de résidu W, en kmol/h ?', unite: 'kmol/h', vrai: 125, tol: 0.012, affiche: v => nb(v, 0), cs: 3, carnet: 'W',
        calcul: ['W = F − D = 200 − 75 = 125 kmol/h.'], pieges: [[75, 'C’est le distillat D : le résidu est ce qui reste de F.', 0.01], [275, 'Vous avez additionné : le résidu est F − D.', 0.01]],
        expl: 'W = F − D = 200 − 75 = 125 kmol/h.', indice: 'Tout ce qui entre ressort : F = D + W.' } },
    { id: 'ferme', titre: 'Le bilan est-il fermé ?',
      texte: <>On vérifie avec le volatil. En tête, il sort D·x<sub>D</sub> = 75 × 0,90 = 67,5{kh}. Rappel : W = 125{kh} ; x<sub>W</sub> = 0,10.</>,
      tache: { type: 'num', q: 'Quel débit de volatil sort par le résidu, en kmol/h ?', unite: 'kmol/h', vrai: 12.5, tol: 0.012, affiche: v => nb(v, 1), cs: 3, carnet: 'W·x_W',
        calcul: ['W·x_W = 125 × 0,10 = 12,5 kmol/h.', 'Contrôle : 67,5 + 12,5 = 80 kmol/h = F·z_F. Le bilan est fermé.'], pieges: [[125, 'C’est le débit total de résidu : multipliez par x_W.', 0.01], [67.5, 'C’est le volatil du distillat : ici, on demande celui du résidu.', 0.01]],
        expl: 'W·x_W = 125 × 0,10 = 12,5 kmol/h ; 67,5 + 12,5 = 80 = F·z_F.', indice: 'Même calcul qu’en tête : débit total × fraction molaire du volatil.' } },
    { id: 'tau', titre: 'Quelle part du volatil est récupérée ?',
      texte: <>La <strong>part récupérée en tête</strong> τ est le débit de volatil du distillat divisé par celui de l’alimentation : <Formule><mi>τ</mi><mo>=</mo><mfrac><mrow><mi>D</mi><mo>·</mo>{MXD}</mrow><mrow><mi>F</mi><mo>·</mo>{MF}</mrow></mfrac></Formule> (τ est sans unité ; on l’exprime en %). Rappel : D·x<sub>D</sub> = 67,5{kh} ; F·z<sub>F</sub> = 80{kh}.</>,
      tache: { type: 'num', q: 'Quelle part du volatil est récupérée dans le distillat, en % ?', unite: '%', vrai: 84.375, tol: 0.012, affiche: v => nb(v, 0), cs: 2, carnet: 'τ',
        calcul: ['τ = frac(67,5|80) = 0,84375, soit 84 % (sans unité avant la conversion en %).'], pieges: [[0.84375, 'C’est la fraction ; la réponse est demandée en %.', 0.01], [37.5, 'Vous avez comparé les débits totaux D et F : il faut comparer les débits de volatil.', 0.01]],
        expl: 'τ = frac(67,5|80) = 0,84, soit 84 %.', indice: 'Divisez 67,5 par 80, puis multipliez par 100 pour obtenir des %.' } },
    { id: 'reflux', titre: 'Le reflux',
      texte: <>Pour mieux séparer, on ne soutire pas toute la vapeur de tête condensée : une partie du liquide, de débit <strong>L</strong>, est <strong>renvoyée dans la colonne</strong> (c’est le reflux), le reste est le distillat D. Le <strong>taux de reflux</strong> est <Formule><mi>R</mi><mo>=</mo><mfrac><mi>L</mi><mi>D</mi></mfrac></Formule> (R est sans unité).</>,
      tache: { type: 'qcm', q: 'Que mesure le taux de reflux R ?', ordreFixe: true, bonne: 0,
        options: ['Le liquide renvoyé en tête rapporté au distillat', 'Le distillat rapporté au débit d’alimentation total F', 'La part du volatil récupérée dans le distillat de tête', 'Le débit de vapeur rapporté à celui du résidu soutiré'],
        expl: 'R = frac(L|D) : pour chaque kilomole de distillat soutirée, R kilomoles de liquide sont renvoyées dans la colonne.',
        indice: 'Regardez la définition : R = frac(L|D). Que sont L et D ?' } },
    { id: 'L', titre: 'Le débit de liquide renvoyé',
      texte: <>On choisit un taux de reflux <strong>R = 3</strong>. Rappel : D = 75{kh}.</>,
      tache: { type: 'num', q: 'Quel est le débit de liquide renvoyé L, en kmol/h ?', unite: 'kmol/h', vrai: 225, tol: 0.012, affiche: v => nb(v, 0), cs: 3, carnet: 'L',
        calcul: ['R = frac(L|D), donc L = R·D = 3 × 75 = 225 kmol/h.'], pieges: [[25, 'Vous avez divisé D par R : L = R·D.', 0.01], [78, 'Vous avez additionné R et D : on multiplie.', 0.01]],
        expl: 'L = R·D = 3 × 75 = 225 kmol/h.', indice: 'Isolez L dans R = frac(L|D).' } },
    { id: 'V', titre: 'Le débit de vapeur',
      retenirTitre: 'Taux de reflux', retenir: <><SvgRetenirReflux/><ul style={ULS}><li>Reflux : une partie du liquide condensé retourne en tête.</li><li>R = frac(L|D) n’a pas d’unité ; on le choisit.</li></ul></>,
      texte: <>Au <strong>condenseur total</strong>, toute la vapeur arrivée en tête est condensée : une partie L retourne dans la colonne, le reste D est soutiré. Rappel : L = 225{kh} ; D = 75{kh}.</>,
      tache: { type: 'num', q: 'Quel est le débit de vapeur V en tête, en kmol/h ?', unite: 'kmol/h', vrai: 300, tol: 0.012, affiche: v => nb(v, 0), cs: 3, carnet: 'V',
        calcul: ['Toute la vapeur est condensée : V = L + D = 225 + 75 = 300 kmol/h.', 'Hypothèse : condenseur total, régime permanent.'], pieges: [[225, 'C’est L seul : la vapeur condensée donne aussi le distillat D.', 0.01], [375, 'Vous avez compté R + 1 fois L : V = L + D.', 0.01]],
        expl: 'V = L + D = 225 + 75 = 300 kmol/h.', indice: 'Ce qui arrive au condenseur ressort en deux parties : le reflux et le distillat.' } },
    { id: 'effet', titre: 'Si on augmente le reflux',
      retenirTitre: 'Débits en tête de colonne', retenir: <><SvgRetenirDebits/><ul style={ULS}><li>Toute la vapeur de tête est condensée.</li><li>Une partie retourne, l’autre est soutirée.</li></ul></>,
      texte: <>On garde le même distillat, D = 75{kh}, et on passe de R = 3 à <strong>R = 4</strong>.</>,
      tache: { type: 'qcm', q: 'Que devient le débit de vapeur V ?', ordreFixe: true, bonne: 2,
        options: ['Il reste à 300 kmol/h : seul le débit de distillat D compte', 'Il diminue, car le liquide renvoyé augmente dans la colonne', 'Il augmente : 375 kmol/h, plus d’énergie au bouilleur', 'Il double, car R est multiplié par 2'],
        expl: 'V = L + D = R·D + D. Avec R = 4 : L = 300 kmol/h et V = 375 kmol/h. Plus de reflux améliore la séparation, mais il faut vaporiser davantage : le bouilleur consomme plus d’énergie.',
        indice: 'Recalculez L = R·D avec R = 4, puis V = L + D.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Un compromis', retenir: <><SvgRetenirCompromis/><ul style={ULS}><li>Plus de reflux : meilleure séparation.</li><li>Plus de reflux : plus d’énergie.</li></ul></>,
      texte: <>Vous savez écrire les bilans de matière d’une rectification continue, trouver les débits de distillat et de résidu, calculer le débit de liquide renvoyé et le débit de vapeur à partir du taux de reflux, et expliquer le compromis du reflux. En exploration, changez les compositions voulues et le taux de reflux, et regardez les débits se modifier.</> },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;

  // ---------- exploration ----------
  const [P, setP] = useState(S0), [touche, setTouche] = useState(false);
  const bE = M.bilan({ F: P.F, zF: P.zF, xD: P.xD, xW: P.xW }), rE = bE ? M.reflux({ D: bE.D, R: P.R, F: P.F }) : null;
  const choix = (k, v) => { setTouche(true); setP(o => ({ ...o, [k]: v })); };
  const selectChamp = (titre, k, opts, fmt) => <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{titre}
    <select value={P[k]} onChange={ev => choix(k, Number(ev.target.value))} style={{ ...champ, display: 'block', width: '100%' }}>{opts.map(v => <option key={v} value={v}>{fmt(v)}</option>)}</select></label>;

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('bilan'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi({ genre: t, d: t === 'bilan' ? M.tirageBilan(r) : M.tirageReflux(r), rep: '', verifie: false }); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifier = () => {
    const d = defi.d, x = lireNombre(defi.rep);
    let pieges, tol = 0.03, ok = accepte(x, defi.rep, d.vrai, tol);
    if (defi.genre === 'bilan') pieges = [[d.F * (d.zF - d.xW) / (d.xD - d.zF), 'Les écarts sont inversés : numérateur z_F − x_W, dénominateur x_D − x_W.'], [d.F * d.zF / d.xD, 'Vous n’avez pas tenu compte du volatil qui sort aussi par le résidu : résolvez les deux bilans.'], [d.cible === 'D' ? d.W : d.D, `C’est ${d.cible === 'D' ? 'W' : 'D'} : lisez bien quel débit est demandé.`]];
    else pieges = d.cible === 'V' ? [[d.R * d.D, 'Vous avez calculé L : la vapeur condensée donne aussi le distillat, V = L + D.'], [d.R * d.D + d.R * d.D, 'Vous avez compté deux fois le reflux : V = L + D, avec L = R·D.']] : [[d.V, 'C’est V : L = R·D.'], [d.D / d.R, 'Vous avez divisé : L = R·D.']];
    const msg = ok ? `✓ Juste : ${d.cible} = ${nb(d.vrai, 1)}${kh}.` : diagnostiquer(defi.rep, d.vrai, { pieges: pieges.filter(p => Number.isFinite(p[0])), tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); (defi.genre === 'bilan' ? noterB : noterR)(ok);
  };
  const dc = defi ? defi.d : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['bilan', 'Distillat ou résidu'], ['reflux', 'Reflux et vapeur']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'bilan' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel débit en {dc.cible === 'D' ? 'tête' : 'pied'} ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Une colonne rectifie un mélange {dc.m.leger} ({dc.m.leger} est le plus volatil) et {dc.m.lourd}, en continu et en régime permanent. Alimentation : <strong>F = {nb(dc.F, 0)}{kh}</strong>, fraction molaire en {dc.m.leger} <strong>z<sub>F</sub> = {f2(dc.zF)}</strong>. On vise <strong>x<sub>D</sub> = {f2(dc.xD)}</strong> en tête et <strong>x<sub>W</sub> = {f2(dc.xW)}</strong> en pied. Calculez le débit {dc.cible === 'D' ? <strong>D de distillat</strong> : <strong>W de résidu</strong>}, en kmol/h (3 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible} = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label={`Débit ${dc.cible}`} style={{ ...champ, width: 110 }}/>{kh}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>Deux bilans : F = D + W et F·z<sub>F</sub> = D·x<sub>D</sub> + W·x<sub>W</sub>. On en tire D = F·<Frac haut={<>z<sub>F</sub> − x<sub>W</sub></>} bas={<>x<sub>D</sub> − x<sub>W</sub></>}/>, puis W = F − D.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quel débit de {dc.cible === 'L' ? 'liquide renvoyé' : 'vapeur'} ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>La colonne qui sépare {dc.m.leger} et {dc.m.lourd} a un condenseur total. Le distillat soutiré a pour débit <strong>D = {nb(dc.D, 0)}{kh}</strong> ; le taux de reflux choisi est <strong>R = {nb(dc.R, 1)}</strong>. Calculez le débit {dc.cible === 'L' ? <strong>L de liquide renvoyé en tête</strong> : <strong>V de vapeur en tête</strong>}, en kmol/h (3 chiffres significatifs).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>{dc.cible} = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label={`Débit ${dc.cible}`} style={{ ...champ, width: 110 }}/>{kh}</label>
      <IndiceDefi cache={defi.verifie && defi.ok}>R = <Frac haut="L" bas="D"/> donne L = R·D. Toute la vapeur est condensée : V = L + D.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
      {defi.genre === 'bilan'
        ? <>D = F·<Frac haut={<>z<sub>F</sub> − x<sub>W</sub></>} bas={<>x<sub>D</sub> − x<sub>W</sub></>}/> = {nb(dc.F, 0)} × <Frac haut={f2(dc.zF - dc.xW)} bas={f2(dc.xD - dc.xW)}/> = <strong>{nb(dc.D, 1)}{kh}</strong> ; W = F − D = <strong>{nb(dc.W, 1)}{kh}</strong>. Contrôle : F·z<sub>F</sub> = {nb(dc.F * dc.zF, 1)} = D·x<sub>D</sub> + W·x<sub>W</sub> = {nb(dc.D * dc.xD, 1)} + {nb(dc.W * dc.xW, 1)}.</>
        : <>L = R·D = {nb(dc.R, 1)} × {nb(dc.D, 0)} = <strong>{nb(dc.L, 1)}{kh}</strong> ; V = L + D = {nb(dc.L, 1)} + {nb(dc.D, 0)} = <strong>{nb(dc.V, 1)}{kh}</strong>.</>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!defi) return null;
    if (defi.genre === 'bilan') return <SvgColonne v={{ F: nb(dc.F, 0), zF: f2(dc.zF), xD: f2(dc.xD), xW: f2(dc.xW) }} foc={[dc.cible]} etroit={etroit} titre="Les données de ce défi"/>;
    return <SvgColonne v={{ D: nb(dc.D, 0) }} foc={[dc.cible]} montre={{ reflux: true, compo: false }} etroit={etroit} titre="Les données de ce défi"/>;
  };

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Régime permanent</strong> : rien ne s’accumule dans la colonne ; les débits et les compositions ne dépendent pas du temps. Au démarrage, ce n’est pas vrai.</li>
      <li><strong>Mélange binaire, compositions en fractions molaires</strong> du constituant le plus volatil ; aucune réaction chimique, aucune perte ni fuite. Un bilan écrit en masse serait aussi juste, mais il ne faut pas mélanger moles et masses.</li>
      <li><strong>Condenseur total</strong> : toute la vapeur de tête est condensée, donc le distillat et le reflux ont la même composition x<sub>D</sub> et V = L + D.</li>
      <li><strong>Alimentation liquide à son point d’ébullition</strong> : sous l’alimentation, le liquide descendant vaut L′ = L + F et la vapeur reste V′ = V.</li>
      <li><strong>Débits molaires constants</strong> de liquide et de vapeur dans chaque zone : c’est une hypothèse du modèle, raisonnable quand les deux constituants ont des chaleurs de vaporisation voisines.</li>
      <li><strong>Ce que le modèle ne calcule pas</strong> : les bilans ne disent rien du nombre de plateaux ni du taux de reflux nécessaire, qui dépendent du diagramme liquide-vapeur. Ici, R est un choix.</li>
      <li><strong>Valeurs fictives</strong> : mélanges, débits et compositions sont inventés.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Demandez un distillat plus pur (x<sub>D</sub> plus grand) : que devient D ? Que devient W ?</li>
        <li>Doublez F sans changer les compositions : que deviennent D et W ? Et L et V ?</li>
        <li>Augmentez z<sub>F</sub> : le résidu change-t-il ? Pourquoi D augmente-t-il ?</li>
        <li>Choisissez z<sub>F</sub> = 0,95 : que répond le simulateur, et pourquoi ?</li>
        <li>Faites varier R sans toucher aux compositions : que deviennent D et W ? Qui change ? Quel est l’effet sur V ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Bilan global : F = D + W. Bilan sur le volatil : F·z_F = D·x_D + W·x_W.</li>
        <li>D = F·frac(z_F − x_W|x_D − x_W), puis W = F − D.</li>
        <li>R = frac(L|D) ; L = R·D ; V = L + D (condenseur total).</li>
        <li>Plus de reflux : meilleure séparation, mais plus d’énergie au bouilleur.</li>
      </ul>)}
    </Section>);

  // ---------- scènes ----------
  // débits de la situation du parcours (densité des bulles et gouttes de l'animation ; les valeurs ne sont affichées qu'une fois calculées)
  const Q0 = { F: 200, D: 75, W: 125, L: 225, V: 300, Lb: 425, Vb: 300 };
  const sceneGuide = () => {
    const V0 = { F: '200', zF: '0,40', xD: '0,90', xW: '0,10' };
    if (idE === 'colonne') return <AnimationRectif key="anim-colonne" v={V0} q={Q0} titre="Une colonne de rectification en marche"/>;
    if (idE === 'global') return <SvgColonne v={V0} foc={['F', 'D', 'W']} etroit={etroit}/>;
    if (idE === 'volatil' || idE === 'entree') return <div style={{ display: 'grid', gap: 8 }}><SvgColonne v={V0} etroit={etroit}/><SvgBarresBilan b={{ F: 200, zF: 0.4, D: 75, xD: 0.9, W: 125, xW: 0.1 }} montre={{ sortie: false }} etroit={etroit} titre="Le constituant volatil qui entre"/></div>;
    if (idE === 'D') return <SvgColonne v={V0} foc={['D']} etroit={etroit}/>;
    if (idE === 'W') return <SvgColonne v={{ ...V0, D: '75' }} foc={['W']} etroit={etroit}/>;
    if (idE === 'ferme') return <SvgColonne v={{ ...V0, D: '75', W: '125' }} foc={['W']} etroit={etroit}/>;
    if (idE === 'tau') return <SvgBarresBilan b={{ F: 200, zF: 0.4, D: 75, xD: 0.9, W: 125, xW: 0.1 }} etroit={etroit} titre="Le volatil entre dans F et sort dans D et W"/>;
    if (idE === 'reflux') return <AnimationRectif key="anim-reflux" v={{ ...V0, D: '75', W: '125' }} q={Q0} de={2} a={5} titre="Condenseur, reflux et distillat"/>;
    if (idE === 'L') return <SvgColonne v={{ ...V0, D: '75', W: '125' }} montre={{ reflux: true }} foc={['L']} etroit={etroit}/>;
    if (idE === 'V') return <SvgColonne v={{ ...V0, D: '75', W: '125', L: '225' }} montre={{ reflux: true }} foc={['V']} etroit={etroit}/>;
    if (idE === 'effet') return <SvgColonne v={{ ...V0, D: '75', W: '125', L: '225', V: '300' }} montre={{ reflux: true }} foc={['V']} etroit={etroit}/>;
    return <SvgColonne v={{ ...V0, D: '75', W: '125', L: '225', V: '300', Lb: '425', Vb: '300' }} montre={{ reflux: true, bas: true }} etroit={etroit} titre="La colonne et tous ses débits"/>;
  };

  const ligne = (t, v, c) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, lineHeight: 1.6 }}><span>{t}</span><strong style={{ color: c || KIT.txt }}>{v}</strong></div>;
  const exploration = (
    <div className="rct-ex">
      <div className="rct-a" style={{ display: 'grid', gap: 8 }}>
        {bE && <AnimationRectif v={{ F: nb(P.F, 0), zF: f2(P.zF), xD: f2(P.xD), xW: f2(P.xW), D: g1(bE.D), W: g1(bE.W), L: g1(rE.L), V: g1(rE.V), Lb: g1(rE.Lbas), Vb: g1(rE.Vbas) }} q={{ F: P.F, D: bE.D, W: bE.W, L: rE.L, V: rE.V, Lb: rE.Lbas, Vb: rE.Vbas }} titre="La colonne en marche (plus le débit est grand, plus il y a de bulles et de gouttes ; la densité est limitée pour rester lisible)"/>}
        {!touche && <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Changez une composition ou le taux de reflux : les débits se recalculent.</div>}
        {bE
          ? <div style={{ position: 'relative' }}><SvgColonne v={{ F: nb(P.F, 0), zF: f2(P.zF), xD: f2(P.xD), xW: f2(P.xW), D: g1(bE.D), W: g1(bE.W), L: g1(rE.L), V: g1(rE.V), Lb: g1(rE.Lbas), Vb: g1(rE.Vbas) }} q={{ F: P.F, D: bE.D, W: bE.W, L: rE.L, V: rE.V, Lb: rE.Lbas, Vb: rE.Vbas }} montre={{ reflux: true, bas: true }} etroit={etroit} titre="Une colonne dont on règle le cahier des charges"/></div>
          : <div role="status" style={{ ...styleBoite, padding: '14px 12px', textAlign: 'center', fontSize: 14.5, color: '#dc2626', fontWeight: 700, lineHeight: 1.5 }}>Cahier des charges impossible : il faut x<sub>W</sub> &lt; z<sub>F</sub> &lt; x<sub>D</sub>. L’alimentation doit être comprise entre le résidu et le distillat.</div>}
        {bE && <div style={{ position: 'relative' }}><SvgBarresBilan b={bE} etroit={etroit} titre="Le volatil qui entre est celui qui sort"/></div>}
        {bE && <div role="status" style={{ ...styleBoite, padding: '8px 12px' }}>
          {ligne('D + W', <>{g1(bE.D + bE.W)}{kh} = F</>, '#15803d')}
          {ligne(<>D·x<sub>D</sub> + W·x<sub>W</sub></>, <>{g1(bE.legerD + bE.legerW)}{kh} = F·z<sub>F</sub></>, '#15803d')}
          {ligne('part du volatil récupérée en tête', `${nb(bE.tau * 100, 1)} %`)}
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginTop: 2 }}>V = L + D = {g1(rE.L)} + {g1(bE.D)} = {g1(rE.V)}{kh} ; sous l’alimentation, L′ = L + F = {g1(rE.Lbas)}{kh} et V′ = V. Contrôle : W = L′ − V′ = {g1(rE.W)}{kh}.</div>
        </div>}
      </div>
      <div className="rct-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          {selectChamp('Débit d’alimentation F', 'F', [100, 150, 200, 250, 400], v => `${nb(v, 0)} kmol/h`)}
          {selectChamp(<>Alimentation z<sub>F</sub> (fraction molaire du volatil)</>, 'zF', [0.05, 0.2, 0.3, 0.4, 0.5, 0.6, 0.95], v => f2(v))}
          {selectChamp(<>Distillat voulu x<sub>D</sub></>, 'xD', [0.9, 0.95, 0.98], v => f2(v))}
          {selectChamp(<>Résidu voulu x<sub>W</sub></>, 'xW', [0.02, 0.05, 0.1], v => f2(v))}
          {selectChamp('Taux de reflux R', 'R', [1, 1.5, 2, 3, 4, 5], v => nb(v, 1))}
          <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Mélange fictif hexane (plus volatil) et heptane. Le taux de reflux est un choix de l’opérateur : les bilans ne le calculent pas.</div>
        </div>
      </div>
    </div>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rct-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .rct-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .rct-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .rct-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } .rct-ex > .rct-a { grid-column: 1; grid-row: 1; } .rct-ex > .rct-c { grid-column: 2; grid-row: 1; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Rectification et bilan de matière</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une colonne de rectification en continu : combien sort en tête, combien en pied, et quel reflux ?</div>
      {!enExplore && <div className={`rct-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'bilan' ? suiviB : suiviR}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
