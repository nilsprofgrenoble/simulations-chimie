import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./pasModele";
import { ScenePas } from "./PasScene";
import { SvgReseauCarte, SvgGeometrieCarte, SvgMesureCarte } from "./PasSchemas";
import { Chips, Seg, useEtroit } from "./exploAnim";

// ====================================================
// SIM 348 — « Pas d’un disque : le disque comme réseau » (terminale STL, SPCL, Ondes, séquence 17 : stocker, lire et afficher l’information).
//  Une idée : les pistes d’un disque forment un réseau de pas p ; un laser donne sur un écran des taches telles que sin θ = m λ / p ; l’écart d des taches ±1 permet de mesurer p = λ / sin θ.
//  Capacités visées (jamais affichées à l’élève) : exploiter la diffraction par un réseau pour déterminer le pas d’un disque optique.
//  Modèle : pasModele.js. Valeurs fictives (aucun disque réel). Cinquième (facultative) des simulations de la séquence 17.
// ====================================================
const MARINE = '#0f766e';
const SIM_ID = 348, CLE_GUIDE = 'pas-guide-v1';
declarerDefis(SIM_ID, [['pas', 'Mesurer le pas du disque'], ['ecart', 'Prévoir l’écart des taches']]);
const IDS = ['reseau', 'ordres', 'angle', 'lam', 'pas', 'geom', 'formule', 'compare', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  reseau: { lam: 600, p: 1.6, D: 20, ordres: true }, ordres: { lam: 600, p: 1.6, D: 20, ordres: true }, angle: { lam: 500, p: 1.6, D: 20, ordres: true },
  lam: { lam: 600, p: 1.6, D: 20, ordres: true, ctl: 'lam' }, pas: { lam: 600, p: 1.6, D: 20, ordres: true, ctl: 'p' },
  geom: { lam: 600, p: 1.6, D: 20, ordres: true, ctl: 'D' }, formule: { lam: 650, p: 1.75, D: 25, ordres: true }, compare: { lam: 600, p: 1.6, D: 20, ordres: true, ctl: 'lam' }, fin: { lam: 600, p: 1.6, D: 20, ordres: true, ctl: 'p', d: true },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: MARINE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: MARINE, touchAction: 'pan-y' }}/>
    </div>);
}

function PanneauPas({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const [lam, setLam] = useState(cfg.lam ?? 600), [p, setP] = useState(cfg.p ?? 1.6), [D, setD] = useState(cfg.D ?? 20);
  const ctlLam = complet || cfg.ctl === 'lam', ctlP = complet || cfg.ctl === 'p', ctlD = complet || cfg.ctl === 'D';
  const sin1 = M.sinOrdre(1, lam, p);
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <ScenePas lam={lam} p={p} D={D} etroit={etroit} montreD={complet || !!cfg.d} montreOrdres aria="Un laser éclaire un disque ; sur l’écran, une tache centrale et des taches latérales symétriques, d’ordres plus et moins un, deux, trois selon le pas et la longueur d’onde."/>
      {(ctlLam || ctlP || ctlD) && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        {ctlLam && <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Longueur d’onde λ (vide)</div><Seg label="" valeur={lam} onChange={setLam} options={M.LAMBDAS.map(v => [v, `${v} nm`])}/></div>}
        {ctlP && <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Pas p des pistes</div><Seg label="" valeur={p} onChange={setP} options={M.PAS.map(v => [v, `${nbs(v, 1)} µm`])}/></div>}
        {ctlD && <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Distance D à l’écran</div><Seg label="" valeur={D} onChange={setD} options={M.DISTS.map(v => [v, `${v} cm`])}/></div>}
      </div>}
      {complet && <Chips items={[['sin θ1 = λ / p', nbs(sin1, 3), '#0369a1'], ['θ1', `${nbs(M.theta(1, lam, p), 1)}°`, '#15803d'], ['Écart d', `${nbs(M.espacement(lam, p, D), 1)} cm`, '#be123c'], ['Taches visibles', `${M.nbTaches(lam, p)}`, '#c2410c']]}/>}
    </div>);
}

function SceneDefi({ lam, p, D }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  return <div ref={racine}><ScenePas lam={lam} p={p} D={D} etroit={etroit} montreD={false} montreOrdres aria="Un laser éclaire un disque ; l’écran montre les taches d’ordres 0, plus et moins un."/></div>;
}

export function SimulationPas() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('pas');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'reseau', titre: 'Le disque, un réseau',
      texte: <>Les pistes d’un disque sont des traits <strong>parallèles et régulièrement espacés</strong>, séparés par le <strong>pas p</strong>. Quand un laser éclaire le disque, la lumière est <strong>diffractée</strong> dans des directions bien précises : on obtient plusieurs taches sur un écran, symétriques de part et d’autre de la tache centrale.</>,
      tache: { type: 'qcm', q: 'Comment appelle-t-on un ensemble de traits parallèles réguliers qui diffracte la lumière ?', options: ['un réseau', 'un prisme', 'une lentille', 'un polariseur'], bonne: 0,
        expl: 'Un ensemble de traits parallèles réguliers qui diffracte la lumière est un réseau : c’est ce que font les pistes d’un disque.', indice: 'Pensez à l’objet qui sépare les couleurs en les diffractant.' } },
    { id: 'ordres', titre: 'Les taches sur l’écran',
      texte: <>La tache du milieu est l’<strong>ordre 0</strong> (le faisceau qui continue tout droit). De chaque côté, on trouve les ordres <strong>+1 et −1</strong>, puis +2 et −2, etc. Sur la scène, le laser est orange (600 nm) et le pas est de 1,6 µm.</>,
      tache: { type: 'qcm', q: 'Combien de taches voit-on sur l’écran ?', options: ['5 taches', '3 taches', '7 taches', '2 taches'], bonne: 0,
        expl: 'Ordres 0, ±1 et ±2 : 1 + 2 × 2 = 5 taches.', indice: 'Comptez les points sur l’écran : tache centrale et taches de part et d’autre.' } },
    { id: 'angle', titre: 'L’angle de diffraction',
      texte: <>L’ordre <strong>m</strong> est diffracté dans la direction <strong>θm</strong> telle que <strong>sin θm = m {avecIndices('frac(λ|p)')}</strong> (λ dans le vide). Le laser a ici <strong>λ = 500 nm</strong> et le pas est <strong>p = 1,6 µm</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’angle θ1 de la première tache (m = 1), en degrés (3 chiffres significatifs) ?', unite: '°', vrai: M.theta(1, 500, 1.6), tol: 0.03, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['λ = 500 nm = 0,5 µm : sin θ1 = frac(0,5|1,6) = 0,3125.', 'θ1 = arcsin(0,3125) ≈ 18,2°.'],
        pieges: [[0.3125, 'C’est sin θ1 : il faut en prendre l’arcsin pour obtenir l’angle.'], [17.4, 'Vous avez utilisé arctan au lieu de arcsin : ici c’est sin θ qui vaut frac(λ|p).']],
        expl: 'sin θ1 = frac(λ|p) = frac(0,5|1,6) = 0,3125, donc θ1 ≈ 18,2°.', indice: 'Convertissez λ en µm, calculez frac(λ|p), puis utilisez la touche arcsin (sin⁻¹).' } },
    { id: 'lam', titre: 'Changer la couleur du laser',
      texte: <>Changez la <strong>longueur d’onde</strong> avec les boutons (de 450 nm, bleu, à 700 nm, rouge) et regardez la position des taches pour un disque de pas 1,6 µm.</>,
      tache: { type: 'qcm', q: 'Avec quel laser les taches sont-elles les plus écartées ?', options: ['le laser rouge (700 nm)', 'le laser bleu (450 nm)', 'les écarts sont les mêmes', 'cela dépend de la puissance'], bonne: 0,
        expl: 'sin θ = frac(λ|p) : plus λ est grande, plus l’angle est grand. Le rouge donne les taches les plus écartées.', indice: 'Comparez l’écart entre les taches pour 450 nm et pour 700 nm.' } },
    { id: 'pas', titre: 'Changer le pas du disque',
      texte: <>Gardez le laser rouge ou bleu au choix et changez maintenant le <strong>pas p</strong> du disque (de 1,4 à 1,8 µm).</>,
      tache: { type: 'qcm', q: 'Quand le pas p diminue, les taches :', options: ['s’écartent', 'se rapprochent', 'ne bougent pas', 'disparaissent toutes'], bonne: 0,
        expl: 'p est au dénominateur dans sin θ = frac(λ|p) : un pas plus petit donne un angle plus grand, donc des taches plus écartées.', indice: 'Comparez la position des taches pour p = 1,4 µm et p = 1,8 µm.' } },
    { id: 'geom', titre: 'Du pas à l’écart sur l’écran',
      retenirTitre: 'À retenir : le disque est un réseau', retenir: <><SvgReseauCarte/><ul style={ULS}>
        <li>Les pistes forment un <strong>réseau de pas p</strong> : <strong>sin θm = m {avecIndices('frac(λ|p)')}</strong>.</li>
        <li>Pas plus petit ou λ plus grande : taches <strong>plus écartées</strong>.</li></ul></>,
      texte: <>L’écran est à la distance <strong>D</strong> du disque. Les deux taches d’ordre +1 et −1 sont séparées de <strong>d</strong> : chacune est à <strong>{avecIndices('frac(d|2)')}</strong> de l’axe, donc <strong>tan θ = <Frac haut={<>({avecIndices('frac(d|2)')})</>} bas={<>D</>} /></strong>. Ici <strong>D = 20 cm</strong> et <strong>d = 12 cm</strong>.</>,
      tache: { type: 'num', q: 'Quel est l’angle θ de la première tache, en degrés (3 chiffres significatifs) ?', unite: '°', vrai: Math.atan(0.3) * 180 / Math.PI, tol: 0.03, affiche: v => nbs(v, 1), cs: 3, carnet: false,
        calcul: () => ['tan θ = frac(d|2 D) = frac(6|20) = 0,30.', 'θ = arctan(0,30) ≈ 16,7°.'],
        pieges: [[Math.atan(0.6) * 180 / Math.PI, 'Vous avez utilisé d au lieu de frac(d|2) : chaque tache est à frac(d|2) de l’axe.'], [0.3, 'C’est tan θ : il faut calculer l’arctan.']],
        expl: 'tan θ = frac(6|20) = 0,30, donc θ ≈ 16,7°.', indice: 'Calculez frac(d|2) divisé par D, puis la touche arctan (tan⁻¹).' } },
    { id: 'formule', titre: 'Mesurer le pas d’un disque',
      texte: <>On éclaire un disque avec un laser de longueur d’onde <strong>650 nm</strong>. L’écran est à <strong>D = 25 cm</strong> et les taches ±1 sont séparées de <strong>d = 20 cm</strong>. Pour le pas : <strong>{avecIndices('p = frac(λ|sin θ)')}</strong>, avec tan θ = <Frac haut={<>({avecIndices('frac(d|2)')})</>} bas={<>D.</>} /></>,
      tache: { type: 'num', q: 'Quel est le pas p du disque, en µm (3 chiffres significatifs) ?', unite: 'µm', vrai: M.pasDepuis(650, 25, 20), tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['tan θ = frac(10|25) = 0,40 : θ ≈ 21,8° et sin θ ≈ 0,371.', 'p = frac(0,65|0,371) ≈ 1,75 µm.'],
        pieges: [[0.65 / Math.sin(Math.atan(0.8)), 'Vous avez utilisé d au lieu de frac(d|2) pour la tangente.'], [1750, 'Le résultat est en nm : convertissez en µm.']],
        expl: 'tan θ = frac(10|25) = 0,40, sin θ ≈ 0,371 ; p = frac(0,65 µm|0,371) ≈ 1,75 µm.', indice: 'Calculez θ avec arctan, puis sin θ, puis p = λ / sin θ avec λ en µm.' } },
    { id: 'compare', titre: 'Combien de taches ?',
      retenirTitre: 'À retenir : de l’écran au pas', retenir: <><SvgGeometrieCarte/><ul style={ULS}>
        <li><strong>{avecIndices('tan θ = frac(d|2 D)')}</strong>, puis <strong>{avecIndices('p = frac(λ|sin θ)')}</strong>.</li>
        <li>L’ordre m n’existe que si <strong>m {avecIndices('frac(λ|p)')} &lt; 1</strong>.</li></ul></>,
      texte: <>Un ordre m n’existe que si <strong>m {avecIndices('frac(λ|p)')} &lt; 1</strong>. Le laser a une longueur d’onde de <strong>450 nm</strong> et le pas est <strong>1,6 µm</strong>. Vérifiez ensuite sur la scène avec les boutons de longueur d’onde.</>,
      tache: { type: 'num', q: 'Combien de taches voit-on au total sur l’écran (tache centrale comprise) ?', unite: '', vrai: 7, tol: 0.02, affiche: v => nbs(v, 0), cs: 1, carnet: false,
        calcul: () => ['m frac(λ|p) = frac(m × 0,45|1,6) : m = 1 → 0,28 ; m = 2 → 0,56 ; m = 3 → 0,84 ; m = 4 → 1,125 (impossible).', 'Ordres 0, ±1, ±2, ±3 : 7 taches.'],
        pieges: [[5, 'L’ordre 3 existe : frac(3 × 0,45|1,6) ≈ 0,84 est inférieur à 1.'], [9, 'L’ordre 4 n’existe pas : frac(4 × 0,45|1,6) ≈ 1,13 dépasse 1.']],
        expl: 'm = 3 : 0,84 < 1 ; m = 4 : 1,125 > 1. Ordres 0, ±1, ±2, ±3 : 7 taches.', indice: 'Cherchez le plus grand entier m tel que frac(m × λ|p) reste inférieur à 1.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : mesurer le pas', retenir: <><SvgMesureCarte/><ul style={ULS}>
        <li>On mesure <strong>D</strong> et <strong>d</strong>, on calcule <strong>θ</strong> puis <strong>p</strong>.</li>
        <li>Taches plus écartées : <strong>pas plus petit</strong>.</li></ul></>,
      texte: <>Vous savez que le disque se comporte comme un réseau et comment mesurer son pas à partir de l’écart des taches. Explorez librement : choisissez le pas et regardez l’écart d.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'pas' ? { genre: 'pas', d: M.tirageDefiPas(), rep: '', verifie: false, corr: false } : { genre: 'ecart', d: M.tirageDefiD(), rep: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, MARINE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifier = () => { const f = defi.genre === 'pas' ? M.diagDefiPas : M.diagDefiD; const r = f(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); (defi.genre === 'pas' ? noterA : noterB)(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const boutonsDefi = genre => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="pas-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const voletDefi = defi && (() => {
    const d = defi.d, pas = defi.genre === 'pas', pScene = pas ? d.rep : d.p;
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{pas ? 'Défi : mesurer le pas du disque' : 'Défi : prévoir l’écart des taches'}</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{pas
        ? <>Un laser de longueur d’onde <strong>{d.lam} nm</strong> éclaire un disque. L’écran est à <strong>D = {d.D} cm</strong> et les taches d’ordre ±1 sont séparées de <strong>d = {nbs(d.d, 1)} cm</strong>. Quel est le pas des pistes, en µm (3 chiffres significatifs) ?</>
        : <>Un laser de longueur d’onde <strong>{d.lam} nm</strong> éclaire un disque de pas <strong>p = {nbs(d.p, 1)} µm</strong>. L’écran est à <strong>D = {d.D} cm</strong>. Quel est l’écart d entre les taches d’ordre +1 et −1, en cm (3 chiffres significatifs) ?</>}</div>
      <SceneDefi lam={d.lam} p={pScene} D={d.D}/>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>{pas ? 'p =' : 'd ='} <input value={defi.rep} aria-label={pas ? 'Pas en micromètres' : 'Écart en centimètres'} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('pas-verif')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/> {pas ? 'µm' : 'cm'}</label>
      <IndiceDefi cache={false}>{avecIndices(pas ? 'tan θ = frac(d|2 D), puis p = frac(λ|sin θ) (λ en µm).' : 'sin θ = frac(λ|p) (λ en µm), puis d = 2 D tan θ.')}</IndiceDefi>
      {boutonsDefi(defi.genre)}
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Correct : ${pas ? `p ≈ ${nbs(d.rep, 2)} µm` : `d ≈ ${nbs(d.rep, 1)} cm`}.` : `✗ ${defi.r.msg}`}</div>}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{pas
        ? <>tan θ = <Frac haut={<>{nbs(d.d, 1)}</>} bas={<>2 × {d.D}</>} /> ≈ {nbs(d.d / 2 / d.D, 3)} ; θ ≈ {nbs(Math.atan(d.d / 2 / d.D) * 180 / Math.PI, 1)}° ; {avecIndices('p = frac(λ|sin θ)')} ≈ <strong>{nbs(d.rep, 2)}{' '}µm</strong>.</>
        : <>sin θ = <Frac haut={<>{nbs(d.lam / 1000, 2)}</>} bas={<>{nbs(d.p, 1)}</>} /> ≈ {nbs(d.lam / 1000 / d.p, 3)} ; tan θ ≈ {nbs(M.yOrdre(1, d.lam, d.p, 1), 3)} ; d = 2 × {d.D} × tan θ ≈ <strong>{nbs(d.rep, 1)}{' '}cm</strong>.</>}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Réseau</strong> : les pistes sont assimilées à des traits parallèles régulièrement espacés du pas p ; le faisceau laser arrive perpendiculairement au disque et éclaire un grand nombre de pistes.</li>
      <li><strong>Schéma déplié</strong> : en réalité, le disque réfléchit la lumière ; le schéma représente les faisceaux comme s’ils traversaient le disque, ce qui ne change pas les angles. L’écran est perpendiculaire à la direction de l’ordre 0.</li>
      <li><strong>Formule du réseau</strong> : sin θm = m {avecIndices('frac(λ|p)')}, avec λ longueur d’onde dans le vide ; un ordre m n’existe que si m {avecIndices('frac(λ|p)')} &lt; 1.</li>
      <li><strong>Mesure du pas</strong> : {avecIndices('tan θ = frac(d|2 D)')} avec d écart des taches ±1, d’où {avecIndices('p = frac(λ|sin θ)')} = λ √(1 + 4 {avecIndices('frac(D²|d²)')}). On ne confond pas tan θ et sin θ : l’approximation des petits angles n’est pas utilisée.</li>
      <li><strong>Valeurs</strong> : longueurs d’onde, pas et distances sont fictifs ; ils ne correspondent à aucun disque réel.</li>
      <li><strong>Défis</strong> : valeur acceptée à 3 % près.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Pour quelle longueur d’onde et quel pas voit-on le plus de taches ? Le moins ?</li>
        <li>Doublez la distance D : que deviennent θ et d ?</li>
        <li>Pour un laser de 700 nm, quel pas est le plus petit qui donne encore trois taches ?</li>
        <li>Mesurez d sur la scène, puis retrouvez le pas par le calcul.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Les pistes d’un disque forment un réseau de pas p : sin θm = m {avecIndices('frac(λ|p)')}.</li>
        <li>{avecIndices('tan θ = frac(d|2 D)')}, puis {avecIndices('p = frac(λ|sin θ)')}.</li>
        <li>Pas plus petit : taches plus écartées ; ordre m possible si m {avecIndices('frac(λ|p)')} &lt; 1.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .pas-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .pas-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .pas-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .pas-in { animation: pas-fondu 0.35s ease-out; } @keyframes pas-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Pas d’un disque optique</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment mesurer l’écart entre les pistes d’un disque avec un laser et un écran ?</div>
      {!enExplore && <div className={`pas-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'pas' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['pas', 'Pas du disque'], ['ecart', 'Écart des taches']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, MARINE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="pas-in" key="scene"><PanneauPas key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauPas cfg={{ lam: 600, p: 1.6, D: 20 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
