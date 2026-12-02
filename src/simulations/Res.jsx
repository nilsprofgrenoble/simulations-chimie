import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./resModele";
import { SceneResolution } from "./ResScene";
import { SvgDiffractionCarte, SvgRayleighCarte, SvgInteretCarte } from "./ResSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 343 — « Résolution d’un télescope : diffraction et diamètre de l’objectif » (terminale STL, SPCL, Ondes, séquence 15 : le télescope).
//  Une idée : l’ouverture circulaire du télescope diffracte la lumière ; un astre ponctuel donne une tache de rayon angulaire θ = 1,22 λ / D ; deux astres sont séparés si α ≥ θ ; l’œil sépare si G α ≥ ε.
//  Capacités visées (jamais affichées à l’élève) : diffraction par une ouverture ; critère de séparation ; choix d’un instrument (diamètre, longueur d’onde) sur documentation.
//  Modèle : resModele.js, qui réutilise sans le modifier intTrou (ondesModele.js, sim 83 : diffraction par un trou circulaire) et le pouvoir séparateur de l’œil (lunetteModele.js, sim 117).
//  Ce que 343 ajoute : deux sources voisines, somme des taches, critère de séparation, diamètre minimal, grossissement minimal, comparaison visible / infrarouge.
//  Dernière des trois simulations de la séquence 15 (341 miroirs, 342 télescope de Newton).
// ====================================================
const ROUGE = '#0369a1';
const SIM_ID = 343, CLE_GUIDE = 'res-guide-v1';
declarerDefis(SIM_ID, [['dmin', 'Diamètre minimal pour séparer deux étoiles'], ['amin', 'Plus petit écart angulaire séparable']]);
const IDS = ['tache', 'theta', 'double', 'critere', 'dmin', 'oeil', 'ir', 'grand', 'choix', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = '\u00a0';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  tache: { D: 0.2, lam: 550, al: 12e-6, cotes: false, statut: false }, theta: { D: 0.2, lam: 550, al: 12e-6, cotes: false, statut: false }, double: { D: 0.2, lam: 550, al: 12e-6, cotes: false, statut: false },
  critere: { D: 0.2, lam: 550, al: 5e-6, cotes: false, statut: false, drag: true }, dmin: { D: 0.2, lam: 550, al: 2e-6, cotes: false, statut: false },
  oeil: { D: 0.2, lam: 550, al: 5e-6, cotes: false, statut: false }, ir: { D: 0.2, lam: 2200, al: 12e-6, cotes: false, statut: false }, grand: { D: 0.2, lam: 2200, al: 12e-6, cotes: false, statut: false },
  choix: { D: 0.15, lam: 550, al: 4e-6, cotes: false, statut: false }, fin: { D: 0.2, lam: 550, al: 5e-6, cotes: true, statut: true, drag: true },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}
const lamTxt = l => l >= 1000 ? `${nbs(l / 1000, 1)}${NB}µm` : `${l}${NB}nm`;

function PanneauRes({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [D, setD] = useState(cfg.D ?? 0.2), [lam, setLam] = useState(cfg.lam ?? 550), [al, setAl] = useState(cfg.al ?? 5e-6);
  const th = M.thetaRes(lam, D), r = M.rapport(al, lam, D), st = M.statut(al, lam, D);
  const items = complet ? [['θ = 1,22 λ / D', `${nbs(th * 1e6, 1)}${NB}µrad`, '#15803d'], ['Écart α', `${nbs(al * 1e6, 1)}${NB}µrad`, '#be123c'], ['α / θ', nbs(r, 2), '#c2410c'], ['Verdict', st === 'separes' ? 'séparées' : st === 'limite' ? 'limite' : 'confondues', st === 'separes' ? '#15803d' : st === 'limite' ? '#b45309' : '#dc2626'], ['G minimal pour l’œil', nbs(M.gMin(al), 0), '#0369a1'], ['D minimal pour séparer', `${nbs(M.Dmin(al, lam) * 100, 1)}${NB}cm`, '#0369a1']] : [];
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <SceneResolution D={D} lam={lam} alpha={al} t={lec.t} etroit={etroit} onAlpha={complet || cfg.drag ? setAl : null} montreCotes={complet || cfg.cotes !== false} montreStatut={complet || cfg.statut !== false}
        aria="Deux astres ponctuels vus à travers l’ouverture circulaire d’un télescope : chaque astre donne une tache de diffraction ; la courbe noire est la somme des deux intensités, et la bande sombre montre ce que l’on observe."/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
      </div>
      {complet && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Longueur d’onde λ</div><Seg label="" valeur={lam} onChange={setLam} options={M.LAMBDAS.map(v => [v, lamTxt(v)])}/></div>
        <Curseur id="res-D" label="Diamètre du miroir D" min={5} max={100} step={1} val={Math.round(D * 100)} onChange={v => setD(v / 100)} fmt={x => `${x}${NB}cm`}/>
        <Curseur id="res-al" label="Écart angulaire α" min={0.5} max={40} step={0.5} val={Math.round(al * 2e6) / 2} onChange={v => setAl(v * 1e-6)} fmt={x => `${nbs(x, 1)}${NB}µrad`}/>
      </div>}
      {items.length > 0 && <Chips items={items}/>}
    </div>);
}

export function SimulationRes() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('dmin');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const TH = M.thetaRes(550, 0.2) * 1e6, DM = M.Dmin(2e-6, 550) * 100, GM = M.gMin(5e-6), TIR = M.thetaRes(2200, 0.2) * 1e6;
  const ETAPES = [
    { id: 'tache', titre: 'Une étoile n’est jamais un point',
      texte: <>Une étoile est si lointaine qu’on la modélise par une <strong>source ponctuelle</strong>. La lumière qu’elle envoie traverse l’<strong>ouverture circulaire</strong> du télescope (le miroir, de diamètre <strong>D</strong>) : elle y est <strong>diffractée</strong>. Observez la courbe : chaque étoile donne un pic central entouré de petits maxima.</>,
      tache: { type: 'qcm', q: 'Quelle image d’une étoile ponctuelle obtient-on avec un télescope parfait ?', options: ['une tache de diffraction, de rayon angulaire non nul', 'un point lumineux exactement ponctuel', 'une tache dont la taille ne dépend pas du télescope', 'plusieurs images alignées de l’étoile'], bonne: 0,
        expl: 'Même parfait, un télescope a une ouverture de taille finie : la diffraction étale l’image en une tache entourée d’anneaux.', indice: 'Pensez à la diffraction d’une onde lumineuse par un trou.' } },
    { id: 'theta', titre: 'Le rayon de la tache',
      texte: <>Le rayon angulaire de la tache centrale est <strong>θ = 1,22 λ / D</strong>, avec λ la longueur d’onde (en m) et D le diamètre de l’ouverture (en m). Le télescope a un miroir de <strong>D = 0,20 m</strong> et on observe en lumière verte, <strong>λ = 550 nm</strong>.</>,
      tache: { type: 'num', q: 'Quel est le rayon angulaire θ de la tache, en µrad ? (2 chiffres significatifs)', unite: 'µrad', vrai: TH, tol: 0.03, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['θ = 1,22 × 550 × 10⁻⁹ / 0,20 en rad.', 'θ = 3,4 × 10⁻⁶ rad = 3,4 µrad.'],
        pieges: [[TH / 1.22, 'Vous avez oublié le facteur 1,22.'], [TH * 1000, 'Vérifiez la conversion : 1 µrad = 10⁻⁶ rad.']],
        expl: 'θ = 1,22 λ / D = 1,22 × 550 × 10⁻⁹ / 0,20 = 3,4 × 10⁻⁶ rad = 3,4 µrad.', indice: 'Convertissez λ en mètres (1 nm = 10⁻⁹ m) avant de diviser par D.' } },
    { id: 'double', titre: 'Doubler le diamètre',
      texte: <>On remplace le miroir par un miroir de <strong>diamètre deux fois plus grand</strong> (D = 0,40 m), toujours en lumière verte.</>,
      tache: { type: 'qcm', q: 'Que devient le rayon angulaire θ de la tache ?', options: ['il est divisé par 2', 'il est multiplié par 2', 'il est divisé par 4', 'il ne change pas'], bonne: 0,
        expl: 'θ = 1,22 λ / D est inversement proportionnel à D : si D double, θ est divisé par 2 (1,7 µrad).', indice: 'D est au dénominateur dans θ = 1,22 λ / D.' } },
    { id: 'critere', titre: 'Séparer deux étoiles',
      retenirTitre: 'À retenir : diffraction par l’ouverture', retenir: <><SvgDiffractionCarte/><ul style={ULS}>
        <li>Un astre ponctuel donne une <strong>tache de diffraction</strong>, de rayon angulaire <strong>θ = 1,22 λ / D</strong>.</li>
        <li>θ diminue quand D augmente ou quand λ diminue.</li></ul></>,
      texte: <>Deux étoiles de même éclat, séparées par l’angle <strong>α</strong>, donnent deux taches. Elles sont <strong>séparées</strong> si le centre d’une tache tombe au plus sur le premier minimum de l’autre, soit <strong>α ≥ θ</strong> (critère de Rayleigh). <strong>Glissez l’étoile 2</strong> pour voir. Le télescope a D = 0,20 m, λ = 550 nm (θ ≈ 3,4 µrad) ; deux étoiles sont séparées de <strong>α = 5,0 µrad</strong>.</>,
      tache: { type: 'qcm', q: 'Le télescope sépare-t-il les deux étoiles ?', options: ['oui, car α est supérieur à θ', 'non, car α est supérieur à θ', 'oui, car α est inférieur à θ', 'non, car les deux étoiles ont le même éclat'], bonne: 0,
        expl: 'α = 5,0 µrad ≥ θ = 3,4 µrad : les deux taches sont assez écartées, on voit deux étoiles.', indice: 'Comparez α au rayon θ de la tache.' } },
    { id: 'dmin', titre: 'Le diamètre minimal',
      texte: <>Deux étoiles sont séparées par <strong>α = 2,0 µrad</strong>. On observe en lumière verte, <strong>λ = 550 nm</strong>. À la limite de séparation, α = θ = 1,22 λ / D.</>,
      tache: { type: 'num', q: 'Quel est le diamètre minimal D du miroir pour les séparer, en cm ? (2 chiffres significatifs)', unite: 'cm', vrai: DM, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['D = 1,22 λ / α = 1,22 × 550 × 10⁻⁹ / (2,0 × 10⁻⁶).', 'D = 0,34 m = 34 cm.'],
        pieges: [[DM / 1.22, 'Vous avez oublié le facteur 1,22.'], [DM / 100, 'Le résultat est demandé en centimètres : 1 m = 100 cm.']],
        expl: 'D = 1,22 λ / α = 1,22 × 550 × 10⁻⁹ / (2,0 × 10⁻⁶) = 0,34 m = 34 cm.', indice: 'Isolez D dans α = 1,22 λ / D.' } },
    { id: 'oeil', titre: 'Et l’œil derrière l’oculaire ?',
      retenirTitre: 'À retenir : séparer deux astres', retenir: <><SvgRayleighCarte/><ul style={ULS}>
        <li>Deux astres sont séparés si <strong>α ≥ θ</strong> (critère de Rayleigh).</li>
        <li>Pour séparer des astres plus proches, il faut un <strong>plus grand D</strong>.</li></ul></>,
      texte: <>Le télescope sépare les deux étoiles, mais l’<strong>œil</strong> doit encore les voir séparées : son pouvoir séparateur est <strong>ε = 3 × 10⁻⁴ rad</strong>, soit 300 µrad. Avec le grossissement G, l’angle devient G α et il faut <strong>G α ≥ ε</strong>. Deux étoiles sont séparées de <strong>α = 5,0 µrad</strong>.</>,
      tache: { type: 'num', q: 'Quel est le grossissement minimal G pour que l’œil les sépare ? (2 chiffres significatifs)', unite: '', vrai: GM, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['G ≥ ε / α = 300 µrad / 5,0 µrad.', 'G ≥ 60.'],
        pieges: [[5 / 300, 'Vous avez inversé le rapport : G = ε / α.'], [300 - 5, 'Il faut le quotient de ε par α, non leur différence.']],
        expl: 'G α ≥ ε donne G ≥ ε / α = 300 / 5,0 = 60.', indice: 'Mettez ε et α dans la même unité (µrad), puis divisez.' } },
    { id: 'ir', titre: 'Observer dans l’infrarouge',
      texte: <>On observe maintenant dans l’<strong>infrarouge proche</strong>, <strong>λ = 2,2 µm</strong>, avec le même miroir de <strong>D = 0,20 m</strong>.</>,
      tache: { type: 'num', q: 'Quel est le rayon angulaire θ de la tache, en µrad ? (2 chiffres significatifs)', unite: 'µrad', vrai: TIR, tol: 0.03, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['θ = 1,22 × 2,2 × 10⁻⁶ / 0,20.', 'θ = 1,3 × 10⁻⁵ rad = 13 µrad.'],
        pieges: [[TIR / 1000, 'Vérifiez la conversion : λ = 2,2 µm = 2,2 × 10⁻⁶ m.'], [TIR / 1.22, 'Vous avez oublié le facteur 1,22.']],
        expl: 'θ = 1,22 λ / D = 1,22 × 2,2 × 10⁻⁶ / 0,20 = 1,3 × 10⁻⁵ rad = 13 µrad : quatre fois plus grand qu’en lumière verte.', indice: 'λ = 2,2 µm = 2,2 × 10⁻⁶ m.' } },
    { id: 'grand', titre: 'Pourquoi de très grands miroirs ?',
      texte: <>Dans l’infrarouge, la tache est plus grande qu’en lumière visible. Pour garder la même résolution qu’en lumière verte (550 nm), il faut compenser en changeant le diamètre du miroir.</>,
      tache: { type: 'qcm', q: 'Pour λ = 2,2 µm, de combien faut-il multiplier D pour retrouver le même θ qu’à 550 nm ?', options: ['par 4', 'par 2', 'par 1,22', 'par 16'], bonne: 0,
        expl: 'θ = 1,22 λ / D reste constant si D est multiplié comme λ : 2 200 / 550 = 4.', indice: 'θ ne change pas si D et λ sont multipliés par le même facteur.' } },
    { id: 'choix', titre: 'Choisir un instrument',
      texte: <>Un observateur dispose d’un télescope de <strong>diamètre 0,15 m</strong>. Il veut séparer deux étoiles distantes de <strong>α = 4,0 µrad</strong>, en lumière verte (<strong>λ = 550 nm</strong>).</>,
      tache: { type: 'qcm', q: 'Peut-il y arriver avec cet instrument ?', options: ['non : θ = 4,5 µrad est plus grand que α', 'oui : θ = 4,5 µrad est plus petit que α', 'oui : le grossissement peut compenser', 'non : il faut observer en infrarouge'], bonne: 0,
        expl: 'θ = 1,22 × 550 × 10⁻⁹ / 0,15 = 4,5 µrad > α : les taches se confondent. Aucun oculaire n’y change rien : la limite vient de la diffraction.', indice: 'Calculez θ pour D = 0,15 m puis comparez à α.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : miroir, longueur d’onde et œil', retenir: <><SvgInteretCarte/><ul style={ULS}>
        <li>Le télescope sépare si <strong>α ≥ 1,22 λ / D</strong> ; l’œil, derrière, si <strong>G α ≥ ε</strong>.</li>
        <li>Un grossissement ne fait pas mieux que la limite de diffraction.</li></ul></>,
      texte: <>Vous savez calculer le rayon de la tache de diffraction, appliquer le critère de séparation, trouver le diamètre minimal du miroir et le grossissement minimal pour l’œil, et expliquer pourquoi on construit de grands miroirs. Explorez ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'dmin' ? { genre: 'dmin', d: M.tirageDefiD(), rep: '', verifie: false, corr: false } : { genre: 'amin', d: M.tirageDefiA(), rep: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierA = () => { const r = M.diagDefiD(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); };
  const verifierB = () => { const r = M.diagDefiA(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterB(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="res-verif-b" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const champ = (aria, unite) => <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>
    <label>{aria} = <input value={defi.rep} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('res-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/></label>{unite && <span>{unite}</span>}</div>;
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'dmin') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : diamètre minimal</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Deux étoiles de même éclat sont séparées par <strong>α = {nbs(d.al, 1)}{NB}µrad</strong>. On observe en lumière de longueur d’onde <strong>{d.lam}{NB}nm</strong>. Quel est le <strong>diamètre minimal</strong> du miroir pour les séparer, en cm ?</div>
        <div ref={racineD}><StyleAnim/><SceneResolution D={d.D / 100} lam={d.lam} alpha={d.al * 1e-6} t={lecD.t} etroit={etroitD} montreCotes={false} montreStatut={false} aria="Deux étoiles voisines vues à travers un télescope : deux taches de diffraction à la limite de séparation."/></div>
        {champ('D', 'cm')}
        <IndiceDefi cache={false}>À la limite de séparation, α = θ = 1,22 λ / D, donc D = 1,22 λ / α (λ en m, α en rad).</IndiceDefi>
        {boutonsDefi(verifierA, 'dmin')}
        {retour(defi.ok, `✓ Correct : D ≈ ${nbs(d.D, 1)} cm.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>D = 1,22 λ / α = 1,22 × {d.lam} × 10⁻⁹ / ({nbs(d.al, 1)} × 10⁻⁶) = <strong>{nbs(d.D, 1)}{NB}cm</strong>.</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : écart angulaire minimal</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un télescope a un miroir de diamètre <strong>D = {nbs(d.D * 100, 0)}{NB}cm</strong> et observe en lumière de longueur d’onde <strong>{lamTxt(d.lam)}</strong>. Quel est le <strong>plus petit écart angulaire</strong> entre deux étoiles qu’il peut séparer, en µrad ? (2 chiffres significatifs)</div>
      <div ref={racineD}><StyleAnim/><SceneResolution D={d.D} lam={d.lam} alpha={d.al * 1e-6} t={lecD.t} etroit={etroitD} montreCotes={false} montreStatut={false} aria="Deux étoiles voisines vues à travers un télescope, à la limite de séparation."/></div>
      {champ('α', 'µrad')}
      <IndiceDefi cache={false}>Le plus petit écart séparable est θ = 1,22 λ / D (λ et D en mètres).</IndiceDefi>
      {boutonsDefi(verifierB, 'amin')}
      {retour(defi.ok, `✓ Correct : α ≈ ${nbs(d.al, 1)} µrad.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>θ = 1,22 λ / D = 1,22 × {d.lam} × 10⁻⁹ / {nbs(d.D, 2)} = <strong>{nbs(d.al, 1)}{NB}µrad</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Diffraction par une ouverture circulaire</strong> (modèle de la simulation 83) : sans obstruction centrale, lumière monochromatique, petits angles ; intensité d’une tache (2 J₁(v) / v)² avec v = π D sin θ / λ ; premier minimum à θ = 1,22 λ / D.</li>
      <li><strong>Deux astres indépendants</strong> de même éclat : les intensités s’ajoutent (pas d’interférences). Critère de Rayleigh : séparés si α ≥ θ ; au critère, le creux central vaut environ 74 % du maximum.</li>
      <li><strong>Instrument limité par la diffraction</strong> : miroir parfait, atmosphère ignorée. Dans la réalité, la turbulence limite souvent la résolution à partir d’un diamètre d’environ 10 à 20 cm pour un télescope au sol.</li>
      <li><strong>Œil</strong> : pouvoir séparateur ε = 3 × 10⁻⁴ rad (ordre de grandeur, sim 117) ; l’œil sépare si G α ≥ ε.</li>
      <li><strong>Schéma</strong> : l’échelle angulaire s’adapte aux curseurs ; la bande sombre est une image simulée, non à l’échelle de la rétine.</li>
      <li><strong>Défis</strong> : diamètre minimal accepté à 3 % près ; écart minimal accepté à 3 % près.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Réglez D = 20 cm et λ = 550 nm, puis rapprochez l’étoile 2 : à partir de quel écart α les taches se confondent-elles ?</li>
        <li>Doublez D : que devient le plus petit écart séparable ?</li>
        <li>Passez à l’infrarouge (2,2 µm) : quel diamètre faut-il pour retrouver la même résolution ?</li>
        <li>Quel grossissement faut-il pour que l’œil sépare deux étoiles juste séparées par le télescope (D = 20 cm) ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Tache de diffraction : θ = 1,22 λ / D.</li>
        <li>Deux astres sont séparés si α ≥ θ (critère de Rayleigh).</li>
        <li>Plus D est grand et λ petite, meilleure est la résolution.</li>
        <li>L’œil sépare si G α ≥ ε, avec ε ≈ 3 × 10⁻⁴ rad.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .res-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .res-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .res-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .res-in { animation: res-fondu 0.35s ease-out; } @keyframes res-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Résolution d’un télescope</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi deux étoiles voisines se confondent-elles, et comment le diamètre du miroir change-t-il ce que l’on peut séparer ?</div>
      {!enExplore && <div className={`res-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'dmin' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['dmin', 'Diamètre minimal'], ['amin', 'Écart minimal']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="res-in" key="scene"><PanneauRes key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauRes cfg={{ D: 0.2, lam: 550, al: 5e-6 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
