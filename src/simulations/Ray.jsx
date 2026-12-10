import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./rayModele";
import { SceneRayonnement } from "./RayScene";
import { SvgSpectresChaudsCarte, SvgWienCarte, SvgStefanCarte, SvgVisibleCarte } from "./RaySchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim, nbf } from "./exploAnim";

// ====================================================
// SIM 330 — « Rayonnement d’un corps : température, loi de Wien et loi de Stefan » (terminale STL, SPCL, Ondes, séquence 6 : produire des ondes électromagnétiques).
//  Une idée : un corps chaud émet un rayonnement continu dont la forme dépend de sa température. λmax · T = 2,898×10⁻³ m·K (Wien) ; 𝒫 = ε σ S T⁴ (Stefan).
//  Capacités visées (jamais affichées à l’élève) : exploiter les lois de Wien et de Stefan pour expliquer l’influence de la température sur le rayonnement d’un corps ;
//  exploiter un spectre d’émission pour déterminer une température. Modèle : rayModele.js.
// ====================================================
const BLEU = '#0369a1';
const SIM_ID = 330, CLE_GUIDE = 'ray-guide-v1';
declarerDefis(SIM_ID, [['temperature', 'Régler la température pour viser un maximum d’émission'], ['lecture', 'Lire un spectre et en déduire la température']]);
const IDS = ['spectre', 'deplace', 'deplaceq', 'wien', 'domaine', 'rouge', 'kelvin', 'temperature', 'stefan', 'stefancalc', 'bilan', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => nbf(v, d);
const NB = ' ';
const sup = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sci = (v, cs = 2) => { if (!(v > 0)) return '0'; const e = Math.floor(Math.log10(v)); if (e >= -1 && e <= 4) return nbf(v, v >= 100 ? 0 : v >= 10 ? 1 : 2); return `${nbf(v / Math.pow(10, e), cs - 1)}×10${sup(e)}`; };
const lamTxt = v => nbf(v, v < 10 ? 2 : 1);
// Configuration de la scène par étape : température de départ, contrôles proposés, puces, courbe de référence
const DEF = {
  spectre: { T: 1500, ctl: { T: true } },
  deplace: { T: 1000, ctl: { T: true }, ghost: 1000, chips: ['T', 'lam'] },
  deplaceq: { T: 1000, ctl: { T: true }, ghost: 1000, chips: ['T', 'lam'] },
  wien: { T: 2000, lam: false },
  domaine: { T: 1500 },
  rouge: { T: 1000 },
  kelvin: { T: 2000, lam: false },
  temperature: { T: M.temperatureWien(0.97e-6), objet: false, axe: 'lin' },
  stefan: { T: 600, ctl: { T: true }, chips: ['T', 'P'] },
  stefancalc: { T: 800, lam: false },
  bilan: { T: 300, ctl: { T: true }, chips: ['T', 'lam', 'P'] },
  fin: { T: 1500, ctl: { T: true }, chips: ['T', 'lam'] },
};

// ---------- curseur à réglage fin ----------
function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: BLEU }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: BLEU, touchAction: 'pan-y' }}/>
    </div>);
}
function phrase(T) {
  const lm = M.lambdaMax(T) * 1e6;
  if (T < 700) return 'À cette température, l’œil ne voit rien : le corps rayonne dans l’infrarouge (on le « voit » avec une caméra thermique).';
  if (lm > 0.8 && T < 1300) return 'Le corps rougit : une toute petite partie du rayonnement est visible (le bout rouge de la courbe). L’essentiel est émis dans l’infrarouge.';
  if (lm > 0.8) return 'Le corps passe à l’orange puis au jaune : le maximum de la courbe est encore dans l’infrarouge, mais le visible prend de l’importance.';
  if (T < 5000) return 'Le maximum d’émission entre dans le domaine visible : le corps paraît blanc jaunâtre.';
  return 'Le maximum d’émission est dans le visible : le corps paraît blanc, avec une émission ultraviolette qui commence.';
}

// ---------- scène et commandes ----------
function PanneauRayon({ cfg, onEvent, complet = false, onVals }) {
  const [T, setT] = useState(cfg.T ?? 1500), [eps, setEps] = useState(1), [S, setS] = useState(0.5), [ref, setRef] = useState(null);
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const ctl = complet ? { T: true, eps: true, S: true } : (cfg.ctl || {});
  const lm = M.lambdaMax(T) * 1e6, ghost = complet ? ref : (cfg.ghost ?? null);
  const chips = complet ? ['T', 'lam', 'P', 'msg'] : (cfg.chips || []);
  const chT = x => { setT(x); onEvent && onEvent('T', x); onVals && onVals({ T: x }); };
  const aria = `Corps chaud à ${nbs(T)} kelvins, soit ${nbs(T - 273)} degrés Celsius : il émet des photons, en majorité ${lm > 0.8 ? 'invisibles (infrarouge)' : 'visibles'}. Son spectre d’émission est une courbe continue dont le maximum est à ${lamTxt(lm)} micromètres, dans ${M.domaine(lm) === 'infrarouge' ? 'l’infrarouge' : M.domaine(lm) === 'visible' ? 'le visible' : 'l’ultraviolet'}.`;
  const items = [];
  if (chips.includes('T')) items.push(['Température', `${nbs(T)}${NB}K`, BLEU]);
  if (chips.includes('lam')) { items.push(['Maximum d’émission λmax', `${lamTxt(lm)}${NB}µm`, '#b45309']); items.push(['Domaine du maximum', M.domaine(lm), '#334155']); }
  if (chips.includes('P')) { items.push(['Exitance ε σ T⁴', `${sci(M.exitance(eps, T))}${NB}W/m²`, '#15803d']); items.push([`Puissance 𝒫 (S = ${nbs(S, 2)}${NB}m²)`, `${sci(M.puissance(S, eps, T))}${NB}W`, '#dc2626']); }
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneRayonnement T={T} eps={eps} t={lec.t} etroit={etroit} ghost={ghost} objet={cfg.objet !== false} montrerLambda={cfg.lam !== false} axe={cfg.axe || 'log'} aria={aria}/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, BLEU)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
      </div>
      {complet && <div style={{ marginTop: 10 }}><Seg label="Exemples de températures" valeur={[300, 600, 1000, 1500, 2800, 5800].includes(T) ? T : 0} onChange={x => { chT(x); }} options={[[300, 'Ambiante 300 K'], [600, 'Plaque 600 K'], [1000, 'Four 1 000 K'], [1500, 'Métal 1 500 K'], [2800, 'Filament 2 800 K'], [5800, 'Surface du Soleil 5 800 K']]}/></div>}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
        {ctl.T && <Curseur id="ray-T" label="Température du corps" min={M.T_MIN} max={M.T_MAX} step={10} val={T} onChange={chT} fmt={x => `${nbs(x)} K (${nbs(x - 273)} °C)`}/>}
        {ctl.eps && <Curseur id="ray-eps" label="Émissivité ε" min={0.05} max={1} step={0.05} val={eps} onChange={setEps} fmt={x => nbs(x, 2)}/>}
        {ctl.S && <Curseur id="ray-S" label="Surface S" min={0.1} max={2} step={0.1} val={S} onChange={setS} fmt={x => `${nbs(x, 1)} m²`}/>}
      </div>
      {complet && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" onClick={() => setRef(r => (r ? null : T))} aria-pressed={!!ref} style={styleBouton(false, '#475569')}>{ref ? 'Effacer la courbe de référence' : 'Garder cette courbe comme référence'}</button>
      </div>}
      {items.length > 0 && <Chips items={items}/>}
      {chips.includes('msg') && <div role="status" aria-live="polite" style={{ maxWidth: 920, margin: '8px auto 0', fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>{phrase(T)}</div>}
    </div>);
}

// ---------- défi 2 : lire λmax sur un spectre ----------
function PanneauLecture({ d }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), [c, setC] = useState(4);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <SceneRayonnement T={d.T} etroit={etroit} objet={false} axe="lin" masquerPic curseur={c} aria="Spectre d’émission mesuré d’un corps inconnu : courbe continue avec un maximum ; un repère rouge mobile permet de lire la longueur d’onde en micromètres."/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="ray-repere" label="Repère de lecture (λ)" min={0.1} max={8} step={0.05} val={c} onChange={setC} fmt={x => `${nbs(x, 2)} µm`}/></div>
    </div>);
}

export function SimulationRay() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviT, noterT] = useCompteurDefi(), [suiviL, noterL] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [plage, setPlage] = useState(null);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('temperature');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];
  const ev = (k, val) => { if (k === 'T') setPlage(p => (p ? { min: Math.min(p.min, val), max: Math.max(p.max, val) } : { min: val, max: val })); };
  const etendue = plage ? plage.max - plage.min : 0;

  // ---------- étapes du parcours ----------
  const ETAPES = [
    { id: 'spectre', titre: 'Un corps chaud rayonne',
      texte: <>Une plaque d’acier est chauffée : le curseur règle sa température. La plaque émet des <strong>photons</strong> (disques pleins : visibles ; cercles vides : invisibles, infrarouge ou ultraviolet). La courbe donne la <strong>répartition de ce rayonnement</strong> selon la longueur d’onde : c’est son spectre d’émission.</>,
      tache: { type: 'qcm', q: 'Comment est le spectre d’émission d’un corps chaud ?', options: ['quelques raies fines, comme celui d’une lampe à décharge', 'continu : toutes les longueurs d’onde, avec un maximum', 'une seule longueur d’onde, comme celui d’un laser', 'limité au domaine du visible, sans infrarouge'], bonne: 1,
        expl: 'Un corps chaud émet à toutes les longueurs d’onde : son spectre est continu, avec un maximum. Les spectres de raies sont ceux d’atomes isolés (lampes à décharge).', indice: 'Regardez la courbe : est-elle faite de raies isolées, ou d’une courbe lisse qui s’étend sur tout l’axe ?' } },
    { id: 'deplace', titre: 'Chauffer le corps',
      texte: <>La courbe en pointillés gris rappelle le spectre à la température de départ. Avec le curseur, <strong>faites varier la température sur une plage d’au moins 1 500 K</strong> (par exemple de 1 000 K à 2 500 K ou davantage) et observez la courbe, la couleur de la plaque et les photons.</>,
      tache: { type: 'action', ok: etendue >= 1500, consigne: etendue >= 1500 ? '✓ Vous avez balayé une plage de température d’au moins 1 500 K.' : `Faites varier la température avec le curseur : plage balayée ${nbs(etendue)} K sur 1 500 K.` } },
    { id: 'deplaceq', titre: 'Où est le maximum ?',
      texte: <>Comparez la courbe actuelle à la courbe de référence (pointillés) pour plusieurs températures, et lisez <strong>λmax</strong> dans les puces : c’est la longueur d’onde du maximum d’émission.</>,
      tache: { type: 'qcm', q: 'Quand la température du corps augmente, que devient la longueur d’onde λmax du maximum d’émission ?', options: ['elle augmente : le maximum va vers les grandes longueurs d’onde', 'elle reste la même : seule la hauteur de la courbe change', 'elle diminue : le maximum va vers les courtes longueurs d’onde', 'elle dépend seulement de la surface du corps chaud'], bonne: 2,
        expl: 'Plus un corps est chaud, plus le maximum de son spectre est à courte longueur d’onde (donc plus énergétique) et plus la courbe est haute.', indice: 'Comparez la position du maximum à 1 000 K (pointillés) et à une température plus élevée.' } },
    { id: 'wien', titre: 'La loi de Wien',
      retenirTitre: 'À retenir : le spectre d’un corps chaud', retenir: <><SvgSpectresChaudsCarte/><ul style={ULS}>
        <li>Le spectre d’un corps chaud est <strong>continu</strong>, avec un maximum.</li>
        <li>Quand T augmente, la courbe <strong>monte</strong> et son maximum se déplace vers les <strong>courtes</strong> longueurs d’onde.</li></ul></>,
      texte: <>La <strong>loi de Wien</strong> relie la longueur d’onde λmax du maximum d’émission à la température <strong>T en kelvins</strong> : <strong>λmax × T = 2,898×10⁻³ m·K</strong>. Un four de céramique est à la température <strong>T = 1 200 K</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde λmax de son maximum d’émission, en µm ?', unite: 'µm', vrai: M.B_WIEN / 1200 * 1e6, tol: 0.03, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['λmax × T = B, donc λmax = frac(B|T).', 'λmax = frac(2,898×10⁻³ m·K|1 200 K) = 2,4×10⁻⁶ m, soit 2,4 µm.'],
        pieges: [[M.B_WIEN / 1200, 'Vous avez gardé le résultat en mètres (2,4×10⁻⁶ m) : il est demandé en micromètres (1 µm = 10⁻⁶ m).'], [M.B_WIEN * 1200 * 1e3, 'Vous avez multiplié B par T : c’est le produit λmax × T qui vaut B, donc λmax = frac(B|T).']],
        expl: 'λmax = frac(B|T) = frac(2,898×10⁻³ m·K|1 200 K) = 2,4×10⁻⁶ m = 2,4 µm.', indice: 'Isolez λmax dans λmax × T = B, puis convertissez en micromètres (1 µm = 10⁻⁶ m).' } },
    { id: 'domaine', titre: 'Dans quel domaine ?',
      retenirTitre: 'À retenir : la loi de Wien', retenir: <><SvgWienCarte/><ul style={ULS}>
        <li><strong>λmax × T = 2,898×10⁻³ m·K</strong>, avec T en <strong>kelvins</strong> (T = θ + 273).</li>
        <li>Mesurer λmax sur un spectre permet de <strong>déterminer la température</strong> du corps.</li></ul></>,
      texte: <>Un autre corps chaud, à <strong>1 500 K</strong>, a son maximum d’émission à <strong>λmax = 1,9 µm</strong>. Rappel : le visible s’étend de 0,4 µm à 0,8 µm.</>,
      tache: { type: 'qcm', q: 'Dans quel domaine du spectre se trouve ce maximum ?', options: ['l’ultraviolet', 'le visible', 'l’infrarouge', 'les rayons X'], bonne: 2,
        expl: '1,9 µm est supérieure à 0,8 µm : le maximum est dans l’infrarouge, donc invisible.', indice: 'Comparez 1,9 µm aux bornes du visible, de 0,4 µm à 0,8 µm.' } },
    { id: 'rouge', titre: 'Pourquoi un métal chaud est-il rouge ?',
      texte: <>Un morceau de métal chauffé à <strong>1 000 K</strong> brille en rouge sombre, alors que son maximum d’émission est à <strong>2,9 µm</strong>. Regardez, sur la courbe, la partie qui est dans la bande « visible ».</>,
      tache: { type: 'qcm', q: 'Pourquoi paraît-il rouge ?', options: ['son maximum d’émission est situé dans la partie rouge du spectre visible', 'il émet surtout de l’infrarouge ; seul le rouge de sa courbe est visible', 'il n’émet que du rouge, car c’est la seule couleur qu’un métal chaud puisse produire', 'il absorbe toutes les couleurs sauf le rouge, qu’il renvoie'], bonne: 1,
        expl: 'Le maximum est dans l’infrarouge, invisible. Dans le visible, il n’y a que l’extrémité de la courbe, du côté des grandes longueurs d’onde : le rouge.', indice: 'Où est le maximum de la courbe : dans la bande visible ou à droite de celle-ci ?' } },
    { id: 'kelvin', titre: 'Attention aux kelvins',
      retenirTitre: 'À retenir : ce que l’œil voit', retenir: <><SvgVisibleCarte/><ul style={ULS}>
        <li>L’œil ne voit que la partie de la courbe entre <strong>0,4 µm et 0,8 µm</strong>.</li>
        <li>Plus le corps est chaud, plus la couleur tend vers le <strong>blanc</strong>.</li></ul></>,
      texte: <>Une plaque est portée à <strong>527 °C</strong>. La loi de Wien demande la température en <strong>kelvins</strong> : T = θ + 273.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde λmax de son maximum d’émission, en µm ?', unite: 'µm', vrai: M.B_WIEN / 800 * 1e6, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['T = θ + 273 = 527 + 273 = 800 K.', 'λmax = frac(B|T) = frac(2,898×10⁻³ m·K|800 K) = 3,6×10⁻⁶ m, soit 3,6 µm.'],
        pieges: [[M.B_WIEN / 527 * 1e6, 'Vous avez utilisé 527 °C dans la loi de Wien : la température doit être en kelvins (T = θ + 273).'], [M.B_WIEN / 800, 'Vous avez gardé le résultat en mètres : il est demandé en micromètres.']],
        expl: 'T = 527 + 273 = 800 K ; λmax = frac(2,898×10⁻³ m·K|800 K) = 3,6×10⁻⁶ m = 3,6 µm.', indice: 'Convertissez d’abord θ en kelvins, puis appliquez λmax = frac(B|T) et convertissez en micromètres.' } },
    { id: 'temperature', titre: 'Déterminer une température',
      texte: <>On a mesuré le spectre d’émission d’un corps inconnu : son maximum est à <strong>λmax = 0,97 µm</strong> (courbe ci-contre). On suppose que ce corps rayonne comme un corps chaud, de spectre continu.</>,
      tache: { type: 'num', q: 'Quelle est la température du corps, en kelvins ?', unite: 'K', vrai: M.temperatureWien(0.97e-6), tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['λmax × T = B, donc T = frac(B|λmax).', 'T = frac(2,898×10⁻³ m·K|0,97×10⁻⁶ m) ≈ 3,0×10³ K.'],
        pieges: [[M.temperatureWien(0.97e-6) - 273, 'Vous avez retiré 273 : la loi de Wien donne directement T en kelvins, c’est ce qui est demandé.'], [M.B_WIEN / 0.97, 'Vous avez gardé λmax en µm : convertissez-la en mètres (0,97 µm = 0,97×10⁻⁶ m).']],
        expl: 'T = frac(B|λmax) = frac(2,898×10⁻³ m·K|0,97×10⁻⁶ m) ≈ 3,0×10³ K.', indice: 'T = frac(B|λmax), avec λmax en mètres (1 µm = 10⁻⁶ m).' } },
    { id: 'stefan', titre: 'La loi de Stefan',
      texte: <>La <strong>loi de Stefan</strong> donne la puissance rayonnée par un corps : <strong>𝒫 = ε σ S T⁴</strong>, avec ε l’émissivité (entre 0 et 1), S la surface en m², T en kelvins et σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴. Les puces donnent la puissance d’une surface de 0,5 m².</>,
      tache: { type: 'qcm', q: 'La température d’un corps passe de T à 2T (en kelvins), sa surface et son émissivité restant les mêmes. Que devient la puissance rayonnée ?', options: ['elle est multipliée par 2', 'elle est multipliée par 4', 'elle est multipliée par 8', 'elle est multipliée par 16'], bonne: 3,
        expl: '𝒫 est proportionnelle à T⁴ : en doublant T, on multiplie 𝒫 par 2⁴ = 16.', indice: 'Remplacez T par 2T dans T⁴ : (2T)⁴ = 2⁴ × T⁴. Vous pouvez aussi essayer avec le curseur.' } },
    { id: 'stefancalc', titre: 'Calculer une puissance rayonnée',
      texte: <>Une plaque de surface <strong>S = 0,20 m²</strong>, d’émissivité <strong>ε = 0,90</strong>, est portée à <strong>T = 600 K</strong>. Constante de Stefan : σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴.</>,
      tache: { type: 'num', q: 'Quelle est la puissance 𝒫 rayonnée par la plaque, en W ?', unite: 'W', vrai: M.puissance(0.2, 0.9, 600), tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['𝒫 = ε σ S T⁴.', '𝒫 = 0,90 × 5,67×10⁻⁸ × 0,20 × 600⁴ ≈ 1,3×10³ W.'],
        pieges: [[M.puissance(0.2, 0.9, 327), 'Vous avez utilisé la température en °C (327 °C) : T doit être en kelvins.'], [M.puissance(0.2, 1, 600), 'Vous avez oublié l’émissivité ε = 0,90 : 𝒫 = ε σ S T⁴.'], [M.SIGMA * 0.9 * 0.2 * 600 * 600, 'Vous avez utilisé T² au lieu de T⁴.']],
        expl: '𝒫 = ε σ S T⁴ = 0,90 × 5,67×10⁻⁸ × 0,20 × 600⁴ ≈ 1,3×10³ W.', indice: 'Calculez 600⁴ (600 × 600 × 600 × 600), puis multipliez par ε, σ et S.' } },
    { id: 'bilan', titre: 'Wien et Stefan ensemble',
      texte: <>On chauffe un corps de <strong>300 K</strong> à <strong>600 K</strong> (sa surface et son émissivité ne changent pas). Vérifiez avec le curseur et les puces.</>,
      tache: { type: 'qcm', q: 'Que deviennent λmax et la puissance rayonnée ?', options: ['λmax est multipliée par 2 et 𝒫 est multipliée par 16', 'λmax est divisée par 2 et 𝒫 est multipliée par 2', 'λmax est divisée par 2 et 𝒫 est multipliée par 16', 'λmax est divisée par 4 et 𝒫 est multipliée par 4'], bonne: 2,
        expl: 'Wien : λmax est inversement proportionnelle à T, donc divisée par 2. Stefan : 𝒫 est proportionnelle à T⁴, donc multipliée par 2⁴ = 16.', indice: 'λmax × T est constant ; 𝒫 est proportionnelle à T⁴ : appliquez-les à T → 2T.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : la loi de Stefan', retenir: <><SvgStefanCarte/><ul style={ULS}>
        <li><strong>𝒫 = ε σ S T⁴</strong> : si T double, la puissance rayonnée est multipliée par 16.</li>
        <li>L’émissivité ε vaut 1 pour un corps noir ; elle est plus petite pour un corps réel, surtout un métal poli.</li></ul></>,
      texte: <>Vous savez expliquer pourquoi un corps chaud rougit, relier sa température au maximum de son spectre (Wien) et à la puissance qu’il rayonne (Stefan), et déduire une température d’un spectre. La suite : explorez librement, ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => {
    if (type === 'temperature') setDefi({ genre: 'temperature', d: M.tirageTemperature(), T: 1000, verifie: false, corr: false });
    else setDefi({ genre: 'lecture', d: M.tirageSpectre(), saisie: '', verifie: false, corr: false });
  };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierT = () => { const r = M.diagTemperature(defi.d, defi.T); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterT(r.ok); };
  const verifierL = () => { const r = M.diagLecture(defi.d, defi.saisie); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterL(r.ok); };
  const boutons = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const voletDefi = defi && (() => {
    if (defi.genre === 'temperature') {
      const { lam, T } = defi.d;
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler la température pour viser un maximum d’émission</div>
        <div style={{ ...lbl, marginBottom: 8 }}>On veut que le <strong>maximum du spectre</strong> du corps soit à la longueur d’onde <strong>λmax = {nbs(lam, 1)} µm</strong> (trait vert). Calculez la température qu’il faut avec la loi de Wien, <strong>réglez-la</strong> avec le curseur, puis cliquez sur « Vérifier ».</div>
        <DefiTemp key={defi.d.cle} cible={lam} onVals={x => modifie({ T: x.T })}/>
        <IndiceDefi cache={false}>Loi de Wien : λmax × T = 2,898×10⁻³ m·K, donc T = frac(B|λmax), avec λmax en mètres (1 µm = 10⁻⁶ m). Le curseur est gradué en kelvins.</IndiceDefi>
        {boutons(verifierT, 'temperature')}
        {retour(defi.ok, `✓ Correct : T ≈ ${nbs(T)} K donne un maximum à ${nbs(lam, 1)} µm.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`T = frac(B|λmax) = frac(2,898×10⁻³ m·K|${nbs(lam, 1)}×10⁻⁶ m) = `}<strong>{nbs(T)} K</strong>. Votre réglage est {nbs(defi.T)} K.</div>}
      </div>);
    }
    const { lam, T } = defi.d;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : lire un spectre et en déduire la température</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Voici le spectre d’émission d’un <strong>corps inconnu</strong>. Placez le <strong>repère rouge</strong> sur le maximum de la courbe et lisez λmax. Puis calculez la <strong>température</strong> du corps avec la loi de Wien, en kelvins.</div>
      <PanneauLecture key={defi.d.cle} d={defi.d}/>
      <div style={{ marginTop: 8, maxWidth: 260 }}>
        <label htmlFor="ray-Tsaisie" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Température du corps (K)</label>
        <input id="ray-Tsaisie" type="text" inputMode="decimal" value={defi.saisie} onChange={e => modifie({ saisie: e.target.value })} placeholder="ex. 1500" style={{ font: 'inherit', fontSize: 16, padding: '8px 10px', minHeight: 42, borderRadius: 10, border: `1px solid ${KIT.bord}`, width: '100%', boxSizing: 'border-box' }}/>
      </div>
      <IndiceDefi cache={false}>Lisez λmax en µm au niveau du repère, convertissez-la en mètres (1 µm = 10⁻⁶ m), puis T = frac(B|λmax) avec B = 2,898×10⁻³ m·K.</IndiceDefi>
      {boutons(verifierL, 'lecture')}
      {retour(defi.ok, `✓ Correct : λmax = ${nbs(lam, 1)} µm donne T ≈ ${nbs(T, 0)} K.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{`Le maximum est à λmax = ${nbs(lam, 1)} µm, donc T = frac(B|λmax) = frac(2,898×10⁻³ m·K|${nbs(lam, 1)}×10⁻⁶ m) = `}<strong>{nbs(T, 0)} K</strong>.</div>}
    </div>);
  })();

  // ---------- hypothèses, pistes, rappels ----------
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle</strong> : le corps est opaque, à température uniforme T (en kelvins, T = θ + 273), et on ne considère que le rayonnement qu’il <em>émet</em>. Les photons dessinés sont une image symbolique : leur nombre est indicatif et leurs couleurs suivent la répartition de l’énergie du spectre.</li>
      <li><strong>Forme de la courbe</strong> : elle est tracée avec la loi de Planck du corps noir, qui n’est pas au programme. Les lois de Wien (position du maximum) et de Stefan (aire sous la courbe) en sont des conséquences. La hauteur est ajustée au maximum : elle ne permet pas de comparer les puissances (voir les puces).</li>
      <li><strong>Émissivité</strong> : ε est supposée la même à toutes les longueurs d’onde (corps « gris »). Un corps noir a ε = 1 ; pour un corps réel, ε dépend de la matière, de l’état de surface, de la longueur d’onde et de la température.</li>
      <li><strong>Puissance</strong> : 𝒫 = ε σ S T⁴ est la puissance <em>émise</em>. La puissance <em>nette</em> perdue par un corps dans un environnement à la température T₀ est 𝒫 = ε σ S (T⁴ − T₀⁴) : elle n’est pas utilisée ici. Constantes : B = 2,898×10⁻³ m·K, σ = 5,67×10⁻⁸ W·m⁻²·K⁻⁴.</li>
      <li><strong>Domaines</strong> : visible de 0,4 µm à 0,8 µm ; ultraviolet au-dessous, infrarouge au-dessus.</li>
      <li><strong>Couleur affichée</strong> : approximation de la couleur d’un corps noir, qui dépend aussi de l’écran et de l’adaptation de l’œil. Au-dessous d’environ 700 K, le corps ne brille pas : il n’émet pas assez de visible pour être vu. Les exemples (four, métal, filament, surface du Soleil) sont des ordres de grandeur ; la surface du Soleil n’est qu’approximativement un corps noir.</li>
      <li><strong>Températures</strong> : de 300 K à 6 000 K. Aucun matériau ne reste solide à 5 800 K : cette valeur ne sert qu’à comparer.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Chauffez le corps de 300 K à 1 500 K : quand devient-il visible ? Où est alors son maximum d’émission ?</li>
        <li>Gardez la courbe à 1 000 K comme référence, puis chauffez : dans quel sens se déplace le maximum ?</li>
        <li>Doublez la température : que devient la puissance 𝒫 ? Comparez ensuite avec la surface doublée.</li>
        <li>Diminuez l’émissivité ε : la couleur du corps, la position du maximum et la puissance changent-elles ?</li>
        <li>À quelle température le maximum entre-t-il dans le visible ? Vérifiez avec la loi de Wien.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un corps chaud émet un spectre continu ; plus T est grande, plus la courbe est haute et plus son maximum est à courte longueur d’onde.</li>
        <li>Loi de Wien : λmax × T = 2,898×10⁻³ m·K, avec T en kelvins.</li>
        <li>Loi de Stefan : 𝒫 = ε σ S T⁴ ; si T double, 𝒫 est multipliée par 16.</li>
        <li>L’œil ne voit que 0,4 µm à 0,8 µm : un corps peu chaud paraît rouge sombre, un corps très chaud paraît blanc.</li>
        <li>Mesurer λmax sur un spectre permet de déterminer la température du corps.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ray-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ray-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .ray-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .ray-in { animation: ray-fondu 0.35s ease-out; } @keyframes ray-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Rayonnement d’un corps : température, loi de Wien et loi de Stefan</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi un métal chauffé rougit-il, puis devient-il blanc ? Comment la température d’un corps fixe-t-elle la forme de son spectre et la puissance qu’il rayonne ?</div>
      {!enExplore && <div className={`ray-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'temperature' ? suiviT : suiviL}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['temperature', 'Régler la température'], ['lecture', 'Lire un spectre']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="ray-in" key="scene"><PanneauRayon key={idE} cfg={cfg} onEvent={ev}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauRayon cfg={{ T: 1500 }} complet onEvent={ev}/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}

// ---------- défi 1 : scène avec cible et curseur de température ----------
function DefiTemp({ cible, onVals }) {
  const [T, setT] = useState(1000), racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const ch = x => { setT(x); onVals({ T: x }); };
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneRayonnement T={T} t={lec.t} etroit={etroit} cible={cible} aria={`Corps chaud à ${nbs(T)} kelvins ; le trait vert marque la longueur d’onde visée, ${nbs(cible, 1)} micromètres, pour le maximum d’émission.`}/>
      <div style={{ marginTop: 8, maxWidth: 520 }}><Curseur id="ray-Tdefi" label="Température du corps" min={M.T_MIN} max={M.T_MAX} step={10} val={T} onChange={ch} fmt={x => `${nbs(x)} K`}/></div>
    </div>);
}
