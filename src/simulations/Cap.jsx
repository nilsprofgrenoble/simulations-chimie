import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./capModele";
import { SceneTache, ScenePistes } from "./CapScene";
import { SvgTacheCarte, SvgCapaciteCarte, SvgLeviersCarte } from "./CapSchemas";
import { Chips, Seg, useEtroit } from "./exploAnim";

// ====================================================
// SIM 347 — « Capacité d’un disque : diffraction et ouverture numérique » (terminale STL, SPCL, Ondes, séquence 17 : stocker, lire et afficher l’information).
//  Une idée : un objectif focalise le laser en une tache de diffraction de diamètre d = 1,22 λ / ON ; plus la tache est petite, plus les pistes peuvent être serrées et plus la capacité est grande (∝ 1 / d²).
//  Capacités visées (jamais affichées à l’élève) : relier la limite de focalisation à la diffraction ; comparer la capacité de supports selon λ et ON.
//  Modèle : capModele.js (tache d’Airy de la sim 343). Valeurs fictives (aucun support réel). Quatrième des cinq simulations de la séquence 17.
// ====================================================
const MARINE = '#0369a1';
const SIM_ID = 347, CLE_GUIDE = 'cap-guide-v1';
declarerDefis(SIM_ID, [['diam', 'Calculer le diamètre de la tache'], ['on', 'Choisir l’ouverture numérique']]);
const IDS = ['piste', 'tache', 'formule', 'on', 'lam', 'pas', 'capacite', 'comparer', 'leviers', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  piste: { vue: 'pistes', lam: 600, on: 0.5, pas: 1.2, statut: false }, tache: { vue: 'tache', lam: 600, on: 0.5, d: false },
  formule: { vue: 'tache', lam: 600, on: 0.5, d: false }, on: { vue: 'tache', lam: 600, on: 0.5, d: false, ctl: 'on' },
  lam: { vue: 'tache', lam: 600, on: 0.5, d: false, ctl: 'lam' }, pas: { vue: 'pistes', lam: 600, on: 0.5, pas: 1.6, ctl: 'on', statut: true },
  capacite: { vue: 'tache', lam: 600, on: 0.5, d: false }, comparer: { vue: 'deux', d: false },
  leviers: { vue: 'tache', lam: 600, on: 0.5, d: true, ctl: 'on' }, fin: { vue: 'tache', lam: 600, on: 0.5, d: true, ctl: 'on' },
};
const COMP = [{ lam: 600, ON: 0.5, nom: 'A' }, { lam: 450, ON: 0.7, nom: 'B' }];

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: MARINE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: MARINE, touchAction: 'pan-y' }}/>
    </div>);
}

function SceneDefi({ diam, d, ONsel }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  return (<div ref={racine}>{diam
    ? <SceneTache supports={[{ lam: d.lam, ON: d.ON }]} etroit={etroit} montreD={false} montreEch={false} aria="Un objectif focalise le laser ; profil d’intensité de la tache."/>
    : <ScenePistes lam={d.lam} ON={ONsel} pas={d.dmax} etroit={etroit} montreStatut aria="Trois pistes voisines et le spot laser ; le pas est égal au diamètre maximal toléré."/>}</div>);
}

function PanneauCap({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560);
  const [lam, setLam] = useState(cfg.lam ?? 600), [ON, setON] = useState(cfg.on ?? 0.5), [pas, setPas] = useState(cfg.pas ?? 1.5);
  const d = M.diametre(lam, ON), cap = M.capRel(600, 0.5, lam, ON);
  const tache = complet || cfg.vue === 'tache', pistes = complet || cfg.vue === 'pistes', deux = !complet && cfg.vue === 'deux';
  const ctlON = complet || cfg.ctl === 'on', ctlLam = complet || cfg.ctl === 'lam';
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      {tache && <SceneTache supports={[{ lam, ON }]} etroit={etroit} montreD={complet || cfg.d !== false} montreEch={complet || cfg.d !== false}
        aria="Un objectif focalise un laser sur la piste ; à droite, la tache vue de face et le profil d’intensité : une tache centrale entourée d’anneaux très faibles."/>}
      {deux && <SceneTache supports={COMP} etroit={etroit} montreD={false} montreEch aria="Profils d’intensité de la tache pour deux supports A et B : celui de B est plus étroit."/>}
      {pistes && <div style={{ marginTop: tache ? 10 : 0 }}><ScenePistes lam={lam} ON={ON} pas={complet ? pas : cfg.pas ?? 1.5} etroit={etroit} montreStatut={complet || cfg.statut !== false}
        aria="Trois pistes voisines vues de dessus et le spot laser centré sur celle du milieu ; on voit s’il déborde sur les pistes voisines."/></div>}
      {(ctlON || ctlLam || (complet)) && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        {ctlLam && <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Longueur d’onde λ (vide)</div><Seg label="" valeur={lam} onChange={setLam} options={M.LAMBDAS.map(v => [v, `${v} nm`])}/></div>}
        {ctlON && <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Ouverture numérique ON</div><Seg label="" valeur={ON} onChange={setON} options={M.ONS.map(v => [v, nbs(v, 1)])}/></div>}
        {complet && <Curseur id="cap-pas" label="Pas des pistes" min={0.6} max={2.4} step={0.05} val={pas} onChange={setPas} fmt={x => `${nbs(x, 2)} µm`}/>}
      </div>}
      {complet && <Chips items={[['d = 1,22 λ / ON', `${nbs(d, 2)} µm`, '#be123c'], ['Pas', `${nbs(pas, 2)} µm`, '#15803d'], ['Capacité relative', `× ${nbs(cap, 2)}`, '#c2410c']]}/>}
    </div>);
}

export function SimulationCap() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('diam');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'piste', titre: 'Des pistes très serrées',
      texte: <>Sur un disque optique, les données sont écrites le long de <strong>pistes</strong> voisines, séparées par le <strong>pas</strong>. Le laser éclaire la piste par un <strong>spot</strong> (cercle orange sur la scène). Pour lire une piste sans lire sa voisine, le spot ne doit pas être trop grand. Ici, le spot est plus large que le pas.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il si le spot est plus large que le pas des pistes ?', options: ['le spot éclaire plusieurs pistes à la fois', 'le disque lit les données deux fois plus vite', 'le laser change de couleur selon sa largeur', 'le spot lit une seule piste, mais mieux'], bonne: 0,
        expl: 'Un spot trop large déborde sur les pistes voisines : les données de plusieurs pistes se mélangent. Il faut une tache assez petite.', indice: 'Regardez le cercle orange par rapport aux trois bandes.' } },
    { id: 'tache', titre: 'Une tache, pas un point',
      texte: <>Un <strong>objectif</strong> focalise le faisceau laser sur la piste. On pourrait croire que la lumière se concentre en un point, mais ce n’est pas le cas : on obtient une <strong>tache</strong> entourée d’anneaux très faibles. À droite, le profil d’intensité sur la piste montre cette tache. Son diamètre est noté <strong>d</strong>.</>,
      tache: { type: 'qcm', q: 'Quel phénomène empêche de concentrer la lumière en un point ?', options: ['la diffraction par l’ouverture de l’objectif', 'la réfraction de la lumière dans l’air ambiant', 'l’absorption de la lumière par la piste', 'la réflexion de la lumière sur le disque'], bonne: 0,
        expl: 'La lumière qui traverse l’ouverture circulaire de l’objectif se diffracte : elle donne une tache centrale entourée d’anneaux, et non un point.', indice: 'Pensez à ce qui se passe quand une onde traverse une petite ouverture.' } },
    { id: 'formule', titre: 'Le diamètre de la tache',
      texte: <>Pour un objectif d’<strong>ouverture numérique ON</strong> et un laser de longueur d’onde <strong>λ</strong> (dans le vide), le diamètre de la tache centrale est <strong>d = {avecIndices('frac(1,22 λ|ON)')}</strong>. Le laser a ici <strong>λ = 500 nm</strong> et l’objectif a pour ouverture numérique <strong>ON = 0,6</strong>.</>,
      tache: { type: 'num', q: 'Quel est le diamètre d de la tache, en µm (3 chiffres significatifs) ?', unite: 'µm', vrai: M.diametre(500, 0.6), tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['d = frac(1,22 λ|ON) = frac(1,22 × 500 nm|0,6).', '≈ 1017 nm ≈ 1,02 µm.'],
        pieges: [[1017, 'Le résultat est en nm : convertissez en µm (1 µm = 1000 nm).'], [0.37, 'ON est au dénominateur : il faut diviser par ON, pas multiplier.']],
        expl: 'd = frac(1,22 × 500|0,6) ≈ 1017 nm, soit environ 1,02 µm.', indice: 'Calculez frac(1,22 × 500|0,6), puis convertissez en micromètres.' } },
    { id: 'on', titre: 'Changer l’ouverture numérique',
      texte: <>Choisissez différentes valeurs de <strong>ON</strong> avec les boutons et regardez la taille de la tache dans le profil d’intensité (le laser reste le même). Comparez la largeur de la courbe pour ON = 0,4 et pour ON = 0,8.</>,
      tache: { type: 'qcm', q: 'Quand ON augmente, la tache centrale :', options: ['devient plus petite', 'devient plus grande', 'ne change pas', 'disparaît'], bonne: 0,
        expl: 'ON est au dénominateur dans d = frac(1,22 λ|ON) : plus ON est grande, plus la tache est petite.', indice: 'Comparez la largeur de la courbe pour ON = 0,4 et ON = 0,8.' } },
    { id: 'lam', titre: 'Changer la longueur d’onde',
      texte: <>Gardez maintenant ON fixe et changez la <strong>longueur d’onde λ</strong> du laser (de 450 nm, bleu, à 700 nm, rouge). Observez la largeur de la tache.</>,
      tache: { type: 'qcm', q: 'Pour obtenir la plus petite tache avec le même objectif, on choisit un laser :', options: ['de longueur d’onde la plus courte', 'de longueur d’onde la plus longue', 'le plus puissant', 'le plus lumineux'], bonne: 0,
        expl: 'd est proportionnelle à λ : la plus petite tache s’obtient avec la plus courte longueur d’onde, donc le bleu.', indice: 'Comparez la largeur du profil à 450 nm et à 700 nm.' } },
    { id: 'pas', titre: 'Quelle ouverture numérique pour ces pistes ?',
      retenirTitre: 'À retenir : la tache de diffraction', retenir: <><SvgTacheCarte/><ul style={ULS}>
        <li>Un objectif donne une <strong>tache</strong> de diamètre <strong>d = {avecIndices('frac(1,22 λ|ON)')}</strong>, pas un point.</li>
        <li>Tache plus petite : λ <strong>plus courte</strong> ou ON <strong>plus grande</strong>.</li></ul></>,
      texte: <>Pour lire une seule piste, il faut que la tache ne dépasse pas le <strong>pas</strong> des pistes : <strong>d ≤ pas</strong>. Les pistes sont séparées de <strong>1,6 µm</strong> et le laser a une longueur d’onde de <strong>650 nm</strong>.</>,
      tache: { type: 'num', q: 'Quelle ouverture numérique minimale faut-il (2 chiffres significatifs) ?', unite: '', vrai: 1.22 * 0.65 / 1.6, tol: 0.04, affiche: v => nbs(v, 2), cs: 2, carnet: false,
        calcul: () => ['d ≤ pas, soit frac(1,22 λ|ON) ≤ 1,6 µm.', 'ON ≥ frac(1,22 × 0,65|1,6) ≈ 0,50.'],
        pieges: [[2.0, 'Vous avez inversé : ON = 1,22 λ / pas, avec λ et le pas dans la même unité.'], [0.41, 'Il manque le facteur 1,22.']],
        expl: 'On veut d ≤ 1,6 µm : ON ≥ frac(1,22 × 0,65|1,6) ≈ 0,50.', indice: 'Mettez λ en µm (650 nm = 0,65 µm), puis ON = 1,22 λ / pas.' } },
    { id: 'capacite', titre: 'Plus la tache est petite, plus on stocke',
      texte: <>Le <strong>pas</strong> des pistes et la <strong>longueur d’un bit</strong> sont de l’ordre de d. Deux supports sont lus avec des taches de diamètre différent : le support A avec <strong>d = 1,5 µm</strong>, le support B avec <strong>d = 1,0 µm</strong>. Le nombre de bits par unité de surface varie comme <strong>{avecIndices('frac(1|d²)')}</strong>.</>,
      tache: { type: 'num', q: 'Combien de fois la capacité de B est-elle supérieure à celle de A (3 chiffres significatifs) ?', unite: '', vrai: 2.25, tol: 0.03, affiche: v => nbs(v, 2), cs: 3, carnet: false,
        calcul: () => ['Capacité ∝ frac(1|d²), donc frac(CB|CA) = (frac(dA|dB))².', '(frac(1,5|1,0))² = 2,25.'],
        pieges: [[1.5, 'Il faut élever le rapport au carré : pas et longueur de bit diminuent tous les deux.'], [0.44, 'Rapport inversé : la tache de B est plus petite, donc sa capacité est plus grande.']],
        expl: 'frac(CB|CA) = (frac(dA|dB))² = (frac(1,5|1,0))² = 2,25.', indice: 'Capacité ∝ frac(1|d²) : élevez frac(dA|dB) au carré.' } },
    { id: 'comparer', titre: 'Comparer deux supports',
      retenirTitre: 'À retenir : pas et capacité', retenir: <><SvgCapaciteCarte/><ul style={ULS}>
        <li>Pour lire une piste à la fois : <strong>pas ≥ d</strong>.</li>
        <li>La capacité varie comme <strong>{avecIndices('frac(1|d²)')}</strong> : d divisé par 2, capacité multipliée par 4.</li></ul></>,
      texte: <>Le support <strong>A</strong> est lu avec <strong>λ = 600 nm</strong> et <strong>ON = 0,5</strong> ; le support <strong>B</strong> avec <strong>λ = 450 nm</strong> et <strong>ON = 0,7</strong>. Les deux profils sont tracés sur le même axe. Calculez les deux diamètres, puis comparez les capacités.</>,
      tache: { type: 'num', q: 'Combien de fois la capacité de B est-elle supérieure à celle de A (2 chiffres significatifs) ?', unite: '', vrai: M.capRel(600, 0.5, 450, 0.7), tol: 0.04, affiche: v => nbs(v, 1), cs: 2, carnet: false,
        calcul: () => ['dA = frac(1,22 × 600|0,5) ≈ 1464 nm ; dB = frac(1,22 × 450|0,7) ≈ 784 nm.', '(frac(dA|dB))² = (frac(1,464|0,784))² ≈ 3,5.'],
        pieges: [[1.9, 'Il faut élever le rapport des diamètres au carré.'], [0.29, 'Rapport inversé : B a la plus petite tache, donc la plus grande capacité.']],
        expl: 'dA ≈ 1,46 µm, dB ≈ 0,78 µm : frac(CB|CA) = (frac(dA|dB))² ≈ 3,5.', indice: 'Calculez dA et dB avec d = frac(1,22 λ|ON), puis (frac(dA|dB))².' } },
    { id: 'leviers', titre: 'Comment augmenter la capacité ?',
      texte: <>Gardez le même laser. Avec les boutons, comparez le diamètre d pour ON = 0,4 et pour ON = 0,8 : ON est multipliée par 2.</>,
      tache: { type: 'qcm', q: 'Avec le même laser, si on double ON, la capacité du disque est multipliée par :', options: ['4', '2', '1', '8'], bonne: 0,
        expl: 'Doubler ON divise d par 2, donc la capacité (∝ frac(1|d²)) est multipliée par 4.', indice: 'Que devient d quand ON double ? Puis appliquez frac(1|d²).' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : augmenter la capacité', retenir: <><SvgLeviersCarte/><ul style={ULS}>
        <li>Réduire λ ou augmenter ON : <strong>d diminue</strong>.</li>
        <li>Plus la tache est petite, plus la <strong>capacité</strong> est grande.</li></ul></>,
      texte: <>Vous savez expliquer pourquoi la lumière donne une tache de diamètre d = {avecIndices('frac(1,22 λ|ON)')}, et comment cette taille limite la capacité d’un disque. Explorez librement : essayez de réduire la tache au maximum.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'diam' ? { genre: 'diam', d: M.tirageDefiD(), rep: '', verifie: false, corr: false } : { genre: 'on', d: M.tirageDefiON(), rep: '', ONsel: 0.5, verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, MARINE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifier = () => { const f = defi.genre === 'diam' ? M.diagDefiD : M.diagDefiON; const r = f(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); (defi.genre === 'diam' ? noterA : noterB)(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const boutonsDefi = genre => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="cap-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const voletDefi = defi && (() => {
    const d = defi.d, diam = defi.genre === 'diam';
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{diam ? 'Défi : le diamètre de la tache' : 'Défi : l’ouverture numérique minimale'}</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{diam
        ? <>Un laser de longueur d’onde <strong>{d.lam} nm</strong> est focalisé par un objectif d’ouverture numérique <strong>ON = {nbs(d.ON, 1)}</strong>. Quel est le diamètre de la tache centrale, en µm (3 chiffres significatifs) ?</>
        : <>Un laser de longueur d’onde <strong>{d.lam} nm</strong> doit lire des pistes avec une tache de diamètre au plus <strong>{nbs(d.dmax, 1)} µm</strong>. Quelle ouverture numérique minimale faut-il (2 chiffres significatifs) ? Vous pouvez tester une valeur de ON sur la scène.</>}</div>
      <SceneDefi diam={diam} d={d} ONsel={defi.ONsel}/>
      {!diam && <div style={{ marginTop: 8 }}><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Essayer une ouverture numérique</div><Seg label="" valeur={defi.ONsel} onChange={v => setDefi(x => ({ ...x, ONsel: v }))} options={M.ONS.map(v => [v, nbs(v, 1)])}/></div>}
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>{diam ? 'd =' : 'ON ≥'} <input value={defi.rep} aria-label={diam ? 'Diamètre en micromètres' : 'Ouverture numérique minimale'} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('cap-verif')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/> {diam ? 'µm' : ''}</label>
      <IndiceDefi cache={false}>{diam ? 'd = 1,22 λ / ON : calculez avec λ en nm puis convertissez en µm.' : 'On veut 1,22 λ / ON ≤ d maximal, donc ON ≥ 1,22 λ / d (λ et d dans la même unité).'}</IndiceDefi>
      {boutonsDefi(defi.genre)}
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? `✓ Correct : ${diam ? `d ≈ ${nbs(d.rep, 2)} µm` : `ON ≈ ${nbs(d.rep, 2)}`}.` : `✗ ${defi.r.msg}`}</div>}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>{diam ? <>d = 1,22 × {d.lam} <Frac haut={<>nm</>} bas={<>{nbs(d.ON, 1)}</>} /> ≈ <strong>{nbs(d.rep, 2)}{' '}µm</strong>.</> : <>ON ≥ 1,22 × {nbs(d.lam / 1000, 2)} <Frac haut={<>µm</>} bas={<>{nbs(d.dmax, 1)}</>} /> µm ≈ <strong>{nbs(d.rep, 2)}</strong>.</>}</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Tache de diffraction</strong> : l’objectif est une ouverture circulaire éclairée par une onde plane ; la tache centrale (tache d’Airy) a pour diamètre d = 1,22 {avecIndices('frac(λ|ON)')} (petits angles).</li>
      <li><strong>Pas des pistes</strong> : pour ne lire qu’une piste à la fois, le pas doit être au moins égal à d. La longueur d’un bit est supposée de l’ordre de d.</li>
      <li><strong>Capacité</strong> : proportionnelle au nombre de bits par unité de surface, donc à {avecIndices('frac(1|d²)')} ; la comparaison est un rapport, sans valeur absolue en octets.</li>
      <li><strong>Longueur d’onde</strong> : prise dans le vide ; l’influence de l’indice du disque n’est pas traitée ici.</li>
      <li><strong>Valeurs</strong> : longueurs d’onde, ouvertures numériques et pas sont fictifs ; ils ne correspondent à aucun support réel.</li>
      <li><strong>Défis</strong> : valeur acceptée à 3 % près (4 % pour l’ouverture numérique).</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Trouvez la combinaison de λ et ON qui donne la plus petite tache, puis la plus grande.</li>
        <li>Pour λ = 600 nm et un pas de 1,2 µm, quelle ouverture numérique permet de lire une seule piste ?</li>
        <li>Si λ passe de 600 nm à 450 nm, par combien la capacité est-elle multipliée ?</li>
        <li>Peut-on compenser un laser rouge par un objectif de plus grande ouverture numérique ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>La diffraction donne une tache de diamètre d = 1,22 {avecIndices('frac(λ|ON)')}, pas un point.</li>
        <li>Pour lire une piste à la fois : pas ≥ d.</li>
        <li>Capacité ∝ {avecIndices('frac(1|d²)')} : réduire λ ou augmenter ON augmente la capacité.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .cap-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .cap-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .cap-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .cap-in { animation: cap-fondu 0.35s ease-out; } @keyframes cap-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Capacité d’un disque optique</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Pourquoi la taille de la tache du laser limite-t-elle la quantité de données stockées ?</div>
      {!enExplore && <div className={`cap-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'diam' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['diam', 'Diamètre de la tache'], ['on', 'Ouverture numérique']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, MARINE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="cap-in" key="scene"><PanneauCap key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauCap cfg={{ lam: 600, on: 0.5, pas: 1.5 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
