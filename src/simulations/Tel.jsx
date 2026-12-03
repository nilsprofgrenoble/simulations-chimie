import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./telModele";
import { SceneNewton } from "./TelScene";
import { SvgNewtonCarte, SvgMiseCarte, SvgGrossissementCarte } from "./TelSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 342 — « Le télescope de Newton : modèle optique, mise au point et grossissement » (terminale STL, SPCL, Ondes, séquence 15 : le télescope).
//  Une idée : un télescope de Newton est une lunette dont l’objectif est un miroir ; un miroir plan renvoie le faisceau sur le côté ; la mise au point place A1B1 au foyer de l’oculaire (SH + HO = f1′ + f2′) et G = f1′ / f2′.
//  Capacités visées (jamais affichées à l’élève) : modèle optique d’un télescope ; image intermédiaire et mise au point ; grossissement ; choix d’un oculaire et d’un appareil.
//  Modèle : telModele.js, qui réutilise sans le modifier lunetteModele.js (sim 120 : lunette). Ce que 342 ajoute : miroir objectif, miroir plan à 45°, géométrie SH + HO, cercle oculaire D / G.
//  Deuxième des trois simulations de la séquence 15 (341 miroirs, 343 résolution).
// ====================================================
const ROUGE = '#0369a1';
const SIM_ID = 342, CLE_GUIDE = 'tel-guide-v1';
declarerDefis(SIM_ID, [['map', 'Mise au point d’un télescope de Newton'], ['oc', 'Choisir l’oculaire pour un grossissement']]);
const IDS = ['role', 'image', 'position', 'mise', 'deplace', 'grossissement', 'angle', 'court', 'pupille', 'eclat', 'choix', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  role: { f1: 800, f2: 25, SH: 650, HO: 175, cotes: false, etat: false }, image: { f1: 800, f2: 25, SH: 650, HO: 175, cotes: false, etat: false }, position: { f1: 800, f2: 25, SH: 650, HO: 175, cotes: false, etat: false },
  mise: { f1: 800, f2: 25, SH: 650, HO: 110, cotes: false, drag: true }, deplace: { f1: 800, f2: 25, SH: 600, HO: 160, cotes: false, drag: true },
  grossissement: { f1: 800, f2: 25, SH: 650, HO: 175 }, angle: { f1: 800, f2: 25, SH: 650, HO: 175 }, court: { f1: 800, f2: 10, SH: 650, HO: 160 },
  pupille: { f1: 800, f2: 10, SH: 650, HO: 160 }, eclat: { f1: 800, f2: 10, SH: 650, HO: 160 }, choix: { f1: 800, f2: 20, SH: 650, HO: 170 }, fin: { f1: 800, f2: 25, SH: 650, HO: 175 },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}


// Panneau de scène partagé par le parcours guidé et l’exploration
function PanneauTel({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [f1, setF1] = useState(cfg.f1 ?? 800), [f2, setF2] = useState(cfg.f2 ?? 25), [SH, setSH] = useState(cfg.SH ?? 650), [HO, setHO] = useState(cfg.HO ?? 175), [th, setTh] = useState(3);
  const A1 = f1 - SH, G = M.grossissement(f1, f2), net = M.afocal(f1, f2, SH, HO);
  const choisirF1 = v => { setF1(v); setSH(s => Math.min(Math.max(s, v - 250), v - 100)); setHO(h => Math.max(10, h)); };
  const items = complet ? [['A₁B₁ (image intermédiaire)', `${nbs(M.tailleA1B1(f1, th), 1)}${NB}mm`, '#be123c'], ['Miroir plan – A₁B₁', `${A1}${NB}mm`, '#15803d'], ['Grossissement G', nbs(G, 1), '#c2410c'], ['Angle apparent θ′', `${nbs(M.thetaImage(f1, f2, th), 0)}${NB}mrad`, '#c2410c'], ['Faisceau en sortie D / G', `${nbs(M.pupille(M.DIAM, G), 1)}${NB}mm`, '#0369a1'], ['Mise au point', net ? 'image à l’infini' : 'à régler', net ? '#15803d' : '#b45309']] : [];
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneNewton f1={f1} f2={f2} SH={SH} HO={HO} D={M.DIAM} t={lec.t} etroit={etroit} onHO={complet || cfg.drag ? setHO : null} montreCotes={complet || cfg.cotes !== false} montreEtat={complet || cfg.etat !== false}
        aria="Télescope de Newton : le miroir sphérique concave renvoie le faisceau d’un astre vers un petit miroir plan à 45°, qui le dévie vers l’oculaire placé sur le côté du tube ; l’image intermédiaire A1B1 se forme entre le miroir plan et l’oculaire."/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
        <Seg label="" valeur={lec.vit} onChange={lec.setVit} options={[[1, '×1'], [0.5, '×½'], [0.25, '×¼']]}/>
        {complet && <button type="button" onClick={() => setHO(M.HOnet(f1, f2, SH))} style={styleBouton(false, '#15803d')}>Mise au point automatique</button>}
      </div>
      {complet && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Distance focale du miroir f₁′</div><Seg label="" valeur={f1} onChange={choisirF1} options={M.F1S.map(v => [v, `${v}${NB}mm`])}/></div>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Distance focale de l’oculaire f₂′</div><Seg label="" valeur={f2} onChange={setF2} options={M.F2S.map(v => [v, `${v}${NB}mm`])}/></div>
        <Curseur id="tel-SH" label="Position du miroir plan SH" min={f1 - 250} max={f1 - 100} step={5} val={SH} onChange={setSH} fmt={x => `${x}${NB}mm`}/>
        <Curseur id="tel-HO" label="Position de l’oculaire HO" min={10} max={f1 - SH + 100} step={1} val={Math.min(Math.round(HO), f1 - SH + 100)} onChange={setHO} fmt={x => `${x}${NB}mm`}/>
        <Curseur id="tel-th" label="Diamètre apparent de l’astre θ₀" min={1} max={6} step={0.5} val={th} onChange={setTh} fmt={x => `${nbs(x, 1)}${NB}mrad`}/>
      </div>}
      {items.length > 0 && <Chips items={items}/>}
    </div>);
}

export function SimulationTel() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('map');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const AB = M.tailleA1B1(800, 2), G1 = M.grossissement(800, 25), TP = M.thetaImage(800, 25, 2), G2 = M.grossissement(800, 10), PU = M.pupille(M.DIAM, G2);
  const ETAPES = [
    { id: 'role', titre: 'Un télescope de Newton',
      texte: <>Un <strong>télescope de Newton</strong> est une lunette dont l’<strong>objectif est un miroir sphérique concave</strong> (distance focale f₁′). La lumière d’un astre lointain arrive parallèle à l’axe et converge vers son foyer. Un petit <strong>miroir plan incliné à 45°</strong> (en H) intercepte le faisceau avant le foyer. L’<strong>oculaire</strong>, une lentille convergente (f₂′), est sur le côté du tube.</>,
      tache: { type: 'qcm', q: 'Quel est le rôle du miroir plan incliné à 45° ?', options: ['renvoyer le faisceau sur le côté du tube, vers l’oculaire', 'grossir l’image intermédiaire', 'former l’image intermédiaire', 'supprimer les défauts de couleur'], bonne: 0,
        expl: 'Le miroir plan dévie le faisceau convergent hors de l’axe : l’oculaire est sur le côté, et l’observateur ne se place pas devant l’entrée de la lumière.', indice: 'Regardez le trajet des rayons : où va le faisceau après le miroir plan ?' } },
    { id: 'image', titre: 'L’image intermédiaire',
      texte: <>Un astre est à l’infini : le miroir en forme, dans son <strong>plan focal</strong>, une <strong>image intermédiaire A₁B₁</strong>, réelle et renversée. Pour un astre de diamètre apparent <strong>θ₀ = 2,0 mrad</strong> (2,0 × 10⁻³ rad), sa taille est <strong>A₁B₁ = f₁′ × θ₀</strong>. Le miroir a pour distance focale <strong>f₁′ = 800 mm</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la taille A₁B₁ de l’image intermédiaire, en mm ? (2 chiffres significatifs)', unite: 'mm', vrai: AB, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['A₁B₁ = f₁′ θ₀ avec f₁′ = 800 mm et θ₀ = 2,0 × 10⁻³ rad.', 'A₁B₁ = 800 × 2,0 × 10⁻³ = 1,6 mm.'],
        pieges: [[AB * 1000, 'Vous avez gardé θ₀ en mrad : il faut le convertir en radians (÷ 1 000).'], [AB / 1000, 'Il y a une erreur de puissance de 10 : 800 mm × 2,0 × 10⁻³ vaut 1,6 mm.']],
        expl: 'A₁B₁ = f₁′ θ₀ = 800 × 2,0 × 10⁻³ = 1,6 mm.', indice: 'Multipliez f₁′ (en mm) par θ₀ (en rad).' } },
    { id: 'position', titre: 'Où est A₁B₁ ?',
      texte: <>Sans le miroir plan, A₁B₁ serait à <strong>f₁′ = 800 mm</strong> du sommet S du miroir. Le miroir plan est placé en H, à <strong>SH = 650 mm</strong> de S : il intercepte le faisceau avant ce foyer et le renvoie vers le haut. La lumière continue de parcourir la même longueur, donc A₁B₁ se forme au-dessus de H.</>,
      tache: { type: 'num', q: 'À quelle distance du miroir plan se forme A₁B₁, en mm ?', unite: 'mm', vrai: M.distA1(800, 650), tol: 0.01, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['Le trajet total de S à A₁ vaut f₁′ = 800 mm, dont SH = 650 mm jusqu’au miroir plan.', 'Distance de H à A₁ : 800 − 650 = 150 mm.'],
        pieges: [[800, 'C’est la distance de S à A₁ : une partie du trajet (650 mm) est déjà faite jusqu’au miroir plan.'], [650, 'C’est la distance de S au miroir plan : A₁ est plus loin, il reste f₁′ − SH.']],
        expl: 'La lumière parcourt f₁′ = 800 mm de S à A₁, dont 650 mm de S à H : A₁ est à 800 − 650 = 150 mm de H.', indice: 'Retranchez de f₁′ la distance déjà parcourue jusqu’au miroir plan.' } },
    { id: 'mise', titre: 'La mise au point',
      retenirTitre: 'À retenir : le télescope de Newton', retenir: <><SvgNewtonCarte/><ul style={ULS}>
        <li>L’objectif est un <strong>miroir concave</strong> ; le miroir plan à 45° renvoie le faisceau sur le côté.</li>
        <li>L’image intermédiaire <strong>A₁B₁</strong> se forme dans le plan focal du miroir : A₁B₁ = f₁′ θ₀.</li></ul></>,
      texte: <>Pour observer sans fatigue, l’image définitive doit être <strong>à l’infini</strong> : A₁B₁ doit être <strong>au foyer de l’oculaire</strong>, à f₂′ de lui. <strong>Glissez l’oculaire</strong> jusqu’à ce que le faisceau de sortie soit parallèle. Ici f₁′ = 800 mm, SH = 650 mm et f₂′ = 25 mm.</>,
      tache: { type: 'num', q: 'Quelle est la distance HO du miroir plan à l’oculaire, en mm ?', unite: 'mm', vrai: M.HOnet(800, 25, 650), tol: 0.02, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['A₁ est à 150 mm de H ; l’oculaire doit être à f₂′ = 25 mm de A₁, plus loin.', 'HO = 150 + 25 = 175 mm.'],
        pieges: [[150, 'C’est la distance du miroir plan à A₁B₁ : l’oculaire doit être à f₂′ au-delà.'], [825, 'C’est la somme SH + HO : il faut retrancher SH.']],
        expl: 'A₁ est à f₁′ − SH = 150 mm de H ; l’oculaire est à f₂′ = 25 mm au-delà de A₁ : HO = 175 mm.', indice: 'A₁B₁ doit être au foyer de l’oculaire : ajoutez f₂′ à la distance de H à A₁.' } },
    { id: 'deplace', titre: 'Déplacer le miroir plan',
      texte: <>On rapproche maintenant le miroir plan du miroir primaire : <strong>SH = 600 mm</strong> (f₁′ = 800 mm, f₂′ = 25 mm). A₁B₁ s’éloigne du miroir plan. Replacez l’oculaire pour garder l’image à l’infini.</>,
      tache: { type: 'num', q: 'Quelle est la nouvelle distance HO, en mm ?', unite: 'mm', vrai: M.HOnet(800, 25, 600), tol: 0.02, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['A₁ est à 800 − 600 = 200 mm de H ; HO = 200 + 25 = 225 mm.', 'On remarque SH + HO = 600 + 225 = 825 mm = f₁′ + f₂′.'],
        pieges: [[175, 'C’est la valeur pour SH = 650 mm : le miroir plan a bougé.'], [200, 'C’est la distance de H à A₁ : l’oculaire doit être à f₂′ au-delà.']],
        expl: 'HO = (f₁′ − SH) + f₂′ = 200 + 25 = 225 mm : SH + HO reste égal à f₁′ + f₂′ = 825 mm.', indice: 'Refaites le raisonnement avec SH = 600 mm : où est A₁ ? puis ajoutez f₂′.' } },
    { id: 'grossissement', titre: 'Le grossissement',
      retenirTitre: 'À retenir : la mise au point', retenir: <><SvgMiseCarte/><ul style={ULS}>
        <li>Image à l’infini : A₁B₁ au <strong>foyer de l’oculaire</strong>.</li>
        <li>Cela s’écrit <strong>SH + HO = f₁′ + f₂′</strong>.</li></ul></>,
      texte: <>L’œil voit l’image définitive sous l’angle <strong>θ′</strong>, au lieu de θ₀ à l’œil nu. Le <strong>grossissement</strong> est <strong>G = {avecIndices('frac(θ′|θ₀)')}</strong>. Avec l’image à l’infini, on montre que <strong>G = {avecIndices('frac(f₁′|f₂′)')}</strong> : comme pour une lunette, mais avec un miroir comme objectif. Avec f₁′ = 800 mm et f₂′ = 25 mm :</>,
      tache: { type: 'num', q: 'Quel est le grossissement G ? (2 chiffres significatifs)', unite: '', vrai: G1, tol: 0.02, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['G = frac(f₁′|f₂′) = frac(800|25).', 'G = 32.'],
        pieges: [[25 / 800, 'Vous avez inversé le rapport : G = frac(f₁′|f₂′).'], [800 - 25, 'Il faut le quotient des focales, non leur différence.']],
        expl: 'G = frac(f₁′|f₂′) = frac(800|25) = 32.', indice: 'Divisez la grande focale (le miroir) par la petite (l’oculaire).' } },
    { id: 'angle', titre: 'L’angle sous lequel on voit l’image',
      texte: <>Pour l’astre de diamètre apparent <strong>θ₀ = 2,0 mrad</strong>, le télescope de G = 32 donne une image définitive vue sous l’angle <strong>θ′ = G × θ₀</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’angle θ′, en mrad ? (2 chiffres significatifs)', unite: 'mrad', vrai: TP, tol: 0.02, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['θ′ = G θ₀ = 32 × 2,0 mrad.', 'θ′ = 64 mrad.'],
        pieges: [[2, 'C’est l’angle θ₀ à l’œil nu : le télescope l’agrandit G fois.'], [2 / 32, 'Vous avez divisé par G : le télescope agrandit l’angle apparent.']],
        expl: 'θ′ = G θ₀ = 32 × 2,0 = 64 mrad : l’astre est vu 32 fois plus grand.', indice: 'Multipliez θ₀ par le grossissement.' } },
    { id: 'court', titre: 'Un oculaire plus court',
      texte: <>On remplace l’oculaire par un oculaire de <strong>f₂′ = 10 mm</strong> (le miroir reste f₁′ = 800 mm) et on refait la mise au point : l’oculaire se rapproche de A₁B₁.</>,
      tache: { type: 'num', q: 'Quel est le nouveau grossissement G ? (2 chiffres significatifs)', unite: '', vrai: G2, tol: 0.02, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['G = frac(f₁′|f₂′) = frac(800|10).', 'G = 80.'],
        pieges: [[32, 'C’est le grossissement avec l’oculaire de 25 mm : la focale a changé.'], [10 / 800, 'Vous avez inversé le rapport : G = frac(f₁′|f₂′).']],
        expl: 'G = frac(f₁′|f₂′) = frac(800|10) = 80 : plus l’oculaire est court, plus G est grand.', indice: 'Divisez f₁′ par la nouvelle focale de l’oculaire.' } },
    { id: 'pupille', titre: 'Le faisceau qui entre dans l’œil',
      texte: <>Le miroir, de <strong>diamètre D = 200 mm</strong>, recueille un faisceau de lumière. À la sortie de l’oculaire, ce faisceau est <strong>G fois plus étroit</strong> : son diamètre (le <strong>cercle oculaire</strong>) vaut <strong>{avecIndices('frac(D|G)')}</strong>. L’œil dans l’obscurité a une pupille d’environ 7 mm. Avec G = 80 :</>,
      tache: { type: 'num', q: 'Quel est le diamètre du faisceau à la sortie de l’oculaire, en mm ? (2 chiffres significatifs)', unite: 'mm', vrai: PU, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['frac(D|G) = frac(200|80).', 'frac(D|G) = 2,5 mm.'],
        pieges: [[200 * 80, 'Vous avez multiplié par G : le faisceau de sortie est plus étroit que le miroir.'], [200 / 10, 'Il faut diviser D par le grossissement G, non par f₂′.']],
        expl: 'frac(D|G) = frac(200|80) = 2,5 mm, plus étroit que la pupille de l’œil (7 mm).', indice: 'Divisez le diamètre du miroir par le grossissement.' } },
    { id: 'eclat', titre: 'L’éclat de l’image',
      texte: <>La lumière recueillie par le miroir ne change pas quand on change d’oculaire. Mais avec un grossissement plus grand, l’image de la nébuleuse (un objet étendu) est <strong>plus grande</strong> : la même lumière est étalée sur une plus grande surface de la rétine.</>,
      tache: { type: 'qcm', q: 'Quand on passe d’un oculaire de 25 mm à un oculaire de 10 mm, l’image d’un objet étendu devient :', options: ['plus claire et plus petite', 'plus sombre et plus grande', 'plus sombre et plus petite', 'aussi claire, mais plus grande'], bonne: 1,
        expl: 'Plus de grossissement : image plus grande, mais même lumière répartie sur une plus grande surface : l’image est plus sombre. Le champ observé est aussi plus petit.', indice: 'La même quantité de lumière sert à former une image plus grande.' } },
    { id: 'choix', titre: 'Choisir un oculaire',
      texte: <>On veut observer des détails d’une planète avec un grossissement <strong>d’au moins 50</strong>, avec le miroir de <strong>f₁′ = 800 mm</strong>. La documentation propose des oculaires de 4 mm à 40 mm.</>,
      tache: { type: 'num', q: 'Quelle est la plus grande distance focale f₂′ d’oculaire qui convient, en mm ? (2 chiffres significatifs)', unite: 'mm', vrai: 16, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['G = frac(f₁′|f₂′) ≥ 50, donc f₂′ ≤ frac(f₁′|50).', 'f₂′ ≤ frac(800|50) = 16 mm.'],
        pieges: [[800 * 50, 'Vous avez multiplié : G = frac(f₁′|f₂′), donc f₂′ = frac(f₁′|G).'], [50, 'C’est le grossissement visé, non la focale de l’oculaire.']],
        expl: 'f₂′ ≤ frac(f₁′|G) = frac(800|50) = 16 mm : un oculaire plus court donne un grossissement plus grand.', indice: 'Isolez f₂′ dans G = frac(f₁′|f₂′).' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : grossissement et compromis', retenir: <><SvgGrossissementCarte/><ul style={ULS}>
        <li><strong>G = {avecIndices('frac(f₁′|f₂′)')}</strong> et θ′ = G θ₀.</li>
        <li>Plus G est grand, plus l’image est <strong>sombre</strong> et le <strong>champ petit</strong>.</li></ul></>,
      texte: <>Vous savez décrire un télescope de Newton, calculer l’image intermédiaire, régler la mise au point (SH + HO = f₁′ + f₂′), et choisir un oculaire pour un grossissement donné. Explorez ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'map' ? { genre: 'map', d: M.tirageDefiMap(), rep: '', verifie: false, corr: false } : { genre: 'oc', d: M.tirageDefiOc(), rep: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierA = () => { const r = M.diagDefiMap(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); };
  const verifierB = () => { const r = M.diagDefiOc(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterB(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="tel-verif-b" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const champ = (aria, unite) => <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>
    <label>{aria} = <input value={defi.rep} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('tel-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/></label>{unite && <span>{unite}</span>}</div>;
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'map') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : mise au point</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Un télescope de Newton a un miroir de distance focale <strong>{d.f1}{NB}mm</strong>, un oculaire de <strong>{d.f2}{NB}mm</strong>, et son miroir plan est à <strong>SH = {d.SH}{NB}mm</strong> du sommet du miroir. À quelle distance <strong>HO</strong> du miroir plan faut-il placer l’oculaire pour que l’image soit à l’infini, en mm ?</div>
        <div ref={racineD}><StyleAnim/><SceneNewton f1={d.f1} f2={d.f2} SH={d.SH} HO={d.HO} t={lecD.t} etroit={etroitD} montreCotes={false} montreEtat={false} aria="Un télescope de Newton dont il faut déterminer la position de l’oculaire pour une image à l’infini."/></div>
        {champ('HO', 'mm')}
        <IndiceDefi cache={false}>A₁B₁ est à f₁′ − SH du miroir plan ; l’oculaire doit être à f₂′ de A₁B₁ : HO = f₁′ − SH + f₂′ (soit SH + HO = f₁′ + f₂′).</IndiceDefi>
        {boutonsDefi(verifierA, 'map')}
        {retour(defi.ok, `✓ Correct : HO ≈ ${nbs(d.HO, 0)} mm.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>A₁B₁ est à {d.f1} − {d.SH} = {d.f1 - d.SH} mm de H ; l’oculaire est à {d.f2} mm de plus : HO = <strong>{nbs(d.HO, 0)}{NB}mm</strong>.</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : choisir l’oculaire</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un télescope a un miroir de distance focale <strong>{d.f1}{NB}mm</strong>. On veut un grossissement de <strong>{d.G}</strong>. Quelle distance focale d’oculaire faut-il choisir, en mm ? (3 chiffres significatifs)</div>
      <div ref={racineD}><StyleAnim/><SceneNewton f1={d.f1} f2={d.f2} SH={d.f1 - 180} HO={M.HOnet(d.f1, d.f2, d.f1 - 180)} t={lecD.t} etroit={etroitD} montreCotes={false} montreEtat={false} aria="Un télescope de Newton dont il faut choisir l’oculaire."/></div>
      {champ('f₂′', 'mm')}
      <IndiceDefi cache={false}>G = {avecIndices('frac(f₁′|f₂′)')}, donc f₂′ = {avecIndices('frac(f₁′|G)')}.</IndiceDefi>
      {boutonsDefi(verifierB, 'oc')}
      {retour(defi.ok, `✓ Correct : f₂′ ≈ ${nbs(d.f2, 1)} mm.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>f₂′ = <Frac haut={<>{d.f1}</>} bas={<>{d.G}</>} /> = <strong>{nbs(d.f2, 1)}{NB}mm</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Optique géométrique</strong> : miroirs parfaits, oculaire modélisé par une lentille mince, approximation de Gauss, lumière monochromatique ; astre à l’infini, de petit diamètre apparent.</li>
      <li><strong>Schéma à l’échelle des distances</strong> : les distances de l’axe (SH, f₁′, HO) sont proportionnelles ; le faisceau, le miroir plan et l’oculaire sont dessinés plus gros qu’en réalité pour être lisibles ; l’obstruction du miroir plan est ignorée.</li>
      <li><strong>Mise au point</strong> : image définitive à l’infini (œil normal au repos) ; l’image intermédiaire A₁B₁ est au foyer de l’oculaire. SH + HO = f₁′ + f₂′ ; la tolérance de réglage est de 1 dioptrie en sortie.</li>
      <li><strong>Grossissement</strong> : G = {avecIndices('frac(f₁′|f₂′) = frac(θ′|θ₀)')} (petits angles). Le cercle oculaire {avecIndices('frac(D|G)')} donne une idée de la lumière qui entre dans l’œil ; le champ n’est pas calculé.</li>
      <li><strong>Valeurs choisies pour la simulation</strong> : f₁′ de 600 à 1 000 mm, oculaires de 10 à 25 mm, miroir de 200 mm de diamètre, SH tel que A₁B₁ soit à 100 à 250 mm du miroir plan.</li>
      <li><strong>Défis</strong> : position HO acceptée à 2 % près ; focale de l’oculaire acceptée à 3 % près.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Déplacez le miroir plan : comment faut-il déplacer l’oculaire pour garder le faisceau parallèle ? Que vaut SH + HO ?</li>
        <li>Changez l’oculaire : que deviennent G, l’angle θ′ et le diamètre du faisceau à la sortie ?</li>
        <li>Changez la distance focale du miroir : quelle est la taille de A₁B₁ pour le même astre ?</li>
        <li>Quel oculaire faut-il choisir pour un grossissement d’environ 60 avec le miroir de 1 000 mm ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Objectif : miroir concave ; miroir plan à 45° ; oculaire : lentille convergente.</li>
        <li>A₁B₁ dans le plan focal du miroir : A₁B₁ = f₁′ θ₀.</li>
        <li>Mise au point (image à l’infini) : SH + HO = f₁′ + f₂′.</li>
        <li>G = {avecIndices('frac(f₁′|f₂′)')} ; plus G est grand, plus l’image est sombre et le champ petit.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .tel-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .tel-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .tel-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .tel-in { animation: tel-fondu 0.35s ease-out; } @keyframes tel-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Le télescope de Newton</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment un miroir, un miroir plan et un oculaire forment-ils l’image d’un astre, et de combien la grossissent-ils ?</div>
      {!enExplore && <div className={`tel-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'map' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['map', 'Mise au point'], ['oc', 'Choix de l’oculaire']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="tel-in" key="scene"><PanneauTel key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauTel cfg={{ f1: 800, f2: 25, SH: 650, HO: 175 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
