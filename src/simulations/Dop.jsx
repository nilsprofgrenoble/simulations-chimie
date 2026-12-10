import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./dopModele";
import { SceneInterf, SceneLecture } from "./DopScene";
import { SvgInterfCarte, SvgCodageCarte, SvgProfondeurCarte } from "./DopSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 346 — « Lire un disque optique : codage et interférences » (terminale STL, SPCL, Ondes, séquence 17 : stocker, lire et afficher l’information).
//  Une idée : au bord d’un creux, les deux moitiés du faisceau réfléchies (plat et fond du creux) interfèrent ; la profondeur p = λ / (4 n) donne une interférence destructive, lue comme un bit « 1 ».
//  Capacités visées (jamais affichées à l’élève) : expliquer le codage de l’information sur un disque optique ; exploiter le retard de propagation et la longueur d’onde dans un milieu d’indice n.
//  Modèle : dopModele.js. Valeurs fictives (aucune valeur d’un disque réel). Troisième des cinq simulations de la séquence 17.
// ====================================================
const MARINE = '#0f766e';
const SIM_ID = 346, CLE_GUIDE = 'dop-guide-v1';
declarerDefis(SIM_ID, [['prof', 'Choisir la profondeur des creux'], ['bits', 'Lire une séquence de bits']]);
const IDS = ['disque', 'faisceaux', 'retard', 'longueur', 'constructive', 'destructive', 'profondeur', 'codage', 'sequence', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const NIV_DEMO = [0, 0, 1, 1, 0, 1, 1], NIV_SEQ = [0, 1, 1, 0, 1, 0, 0];
const DEF = {
  disque: { vue: 'piste', lam: 600, n: 1.5, p: 100, signal: false, bits: false }, faisceaux: { vue: 'coupe', lam: 600, n: 1.5, p: 100, statut: false },
  retard: { vue: 'coupe', lam: 600, n: 1.5, p: 100, statut: false }, longueur: { vue: 'coupe', lam: 600, n: 1.5, p: 100, statut: false },
  constructive: { vue: 'coupe', lam: 600, n: 1.5, p: 200, drag: true, chips: true, statut: false }, destructive: { vue: 'coupe', lam: 600, n: 1.5, p: 60, drag: true, chips: true, statut: false },
  profondeur: { vue: 'coupe', lam: 500, n: 1.6, p: 50, drag: true, statut: false }, codage: { vue: 'piste', lam: 600, n: 1.5, p: 100, signal: true, bits: true },
  sequence: { vue: 'piste', niv: NIV_SEQ, lam: 600, n: 1.5, p: 100, signal: false, bits: false }, fin: { vue: 'piste', lam: 600, n: 1.5, p: 100, signal: true, bits: true },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: MARINE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: MARINE, touchAction: 'pan-y' }}/>
    </div>);
}

function PanneauDop({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [lam, setLam] = useState(cfg.lam ?? 600), [n, setN] = useState(cfg.n ?? 1.5), [p, setP] = useState(cfg.p ?? 100);
  const niv = cfg.niv || NIV_DEMO, N = niv.length, r = 0.4, pos = r + (lec.t * 0.8) % (N - 2 * r);
  const lamM = M.lamMilieu(lam, n), I = M.intensiteBord(lam, n, p), st = M.statut(I);
  const coupe = complet || cfg.vue === 'coupe', piste = complet || cfg.vue === 'piste';
  const items = (complet || cfg.chips) ? [['λm = λ / n', `${nbs(lamM, 0)} nm`, '#0369a1'], ['δ = 2p', `${nbs(2 * p, 0)} nm`, '#15803d'], ['δ / λm', nbs(2 * p / lamM, 2), '#c2410c'], ...(complet ? [['Au bord d’un creux', `signal ${st === 'forte' ? 'fort' : st === 'faible' ? 'faible' : 'moyen'} : bit ${M.bitDe(I)}`, st === 'faible' ? '#dc2626' : '#15803d']] : [])] : [];
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      {coupe && <SceneInterf lam={lam} n={n} p={p} t={lec.t} etroit={etroit} onP={complet || cfg.drag ? setP : null} montreStatut={complet || cfg.statut !== false} montreCote={complet || cfg.cote !== false}
        aria="Coupe d’une piste de disque optique : un faisceau laser à cheval sur le bord d’un creux ; une moitié est réfléchie sur le plat (bleu), l’autre au fond du creux (orange) ; à droite, les deux ondes réfléchies et leur somme."/>}
      {piste && <div style={{ marginTop: coupe ? 10 : 0 }}><SceneLecture niv={niv} pos={pos} lam={lam} n={n} p={p} etroit={etroit} montreSignal={complet || cfg.signal !== false} montreBits={complet || cfg.bits !== false}
        aria="Une piste vue de dessus : une succession de plats et de creux ; le spot laser avance, la courbe donne le signal reçu et les bits lus s’affichent en dessous."/></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, MARINE)}>▶ Lecture</button>}
      </div>
      {complet && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Longueur d’onde λ (vide)</div><Seg label="" valeur={lam} onChange={setLam} options={M.LAMBDAS.map(v => [v, `${v} nm`])}/></div>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Indice n du milieu</div><Seg label="" valeur={n} onChange={setN} options={M.INDICES.map(v => [v, nbs(v, 2)])}/></div>
        <Curseur id="dop-p" label="Profondeur p du creux" min={0} max={200} step={1} val={p} onChange={setP} fmt={x => `${x} nm`}/>
      </div>}
      {items.length > 0 && <Chips items={items}/>}
    </div>);
}

export function SimulationDop() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('prof');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'disque', titre: 'Un disque, des creux et des plats',
      texte: <>Sur un disque optique, l’information est écrite le long d’une <strong>piste</strong>. Vue de dessus, elle est faite de zones plates et de <strong>creux</strong> (zones sombres). Un <strong>spot laser</strong> parcourt la piste et un détecteur recueille la lumière réfléchie.</>,
      tache: { type: 'qcm', q: 'Comment l’information est-elle stockée sur la piste ?', options: ['par une succession de creux et de plats', 'par des zones aimantées, comme sur un disque dur', 'par des zones de couleurs différentes sur la piste', 'par un seul creux très long qui parcourt le disque'], bonne: 0,
        expl: 'La piste alterne creux et plats : c’est cette alternance, lue grâce à la lumière réfléchie, qui code l’information.', indice: 'Regardez la bande grise de la scène : de quoi est-elle faite ?' } },
    { id: 'faisceaux', titre: 'Deux faisceaux réfléchis',
      texte: <>Le spot est à cheval sur le <strong>bord d’un creux</strong>. Une moitié du faisceau est réfléchie sur le <strong>plat</strong> (en bleu), l’autre moitié au <strong>fond du creux</strong> (en orange). Les deux ondes réfléchies se rejoignent sur le détecteur : à droite, on voit chaque onde et leur <strong>somme</strong>.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il au bord d’un creux ?', options: ['les deux moitiés du faisceau interfèrent', 'le faisceau est entièrement absorbé au fond', 'le faisceau change de couleur en passant', 'le faisceau s’arrête avant le creux'], bonne: 0,
        expl: 'Les deux ondes réfléchies, l’une sur le plat et l’autre au fond du creux, se superposent : elles interfèrent.', indice: 'Combien d’ondes reçoit le détecteur ?' } },
    { id: 'retard', titre: 'Le retard du faisceau du creux',
      texte: <>Le faisceau du creux <strong>descend</strong> au fond du creux (profondeur <strong>p = 100 nm</strong>) puis <strong>remonte</strong> : il parcourt un chemin plus long que celui du plat. Cette <strong>différence de chemin</strong> est notée δ. Sur la scène, l’onde orange est en retard sur l’onde bleue.</>,
      tache: { type: 'num', q: 'Quelle est la différence de chemin δ entre les deux faisceaux, en nm ?', unite: 'nm', vrai: 200, tol: 0.03, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['Le faisceau du creux fait un aller-retour supplémentaire : δ = 2 × p.', '2 × 100 nm = 200 nm.'],
        pieges: [[100, 'Le faisceau descend puis remonte : l’aller-retour compte 2 fois p.'], [50, 'Il faut multiplier par 2 (aller-retour), pas diviser.']],
        expl: 'Le faisceau du creux fait un aller-retour supplémentaire : δ = 2p = 2 × 100 nm = 200 nm.', indice: 'Aller et retour : combien de fois la profondeur p ?' } },
    { id: 'longueur', titre: 'La longueur d’onde dans le milieu',
      texte: <>Le laser émet une lumière de longueur d’onde <strong>λ = 600 nm dans le vide</strong>. Dans le milieu transparent du disque, d’indice <strong>n = 1,5</strong>, la lumière va moins vite : sa fréquence ne change pas, mais sa longueur d’onde <strong>diminue</strong>. On la note <strong>λm = {avecIndices('frac(λ|n)')}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde λm dans le milieu, en nm ?', unite: 'nm', vrai: 400, tol: 0.03, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['λm = frac(λ|n).', 'frac(600|1,5) = 400 nm.'],
        pieges: [[600, 'C’est la longueur d’onde dans le vide : elle est plus courte dans le milieu.'], [900, 'Il faut diviser par n, pas multiplier.']],
        expl: 'λm = frac(λ|n) = frac(600|1,5) = 400 nm.', indice: 'Divisez la longueur d’onde dans le vide par l’indice.' } },
    { id: 'constructive', titre: 'Quand les ondes sont en phase',
      texte: <>Ici λm = 400 nm. <strong>Glissez la poignée orange</strong> pour changer la profondeur p du creux et regardez les trois ondes. Quand le retard δ est égal à <strong>une longueur d’onde</strong> λm, l’onde orange est la copie exacte de l’onde bleue.</>,
      tache: { type: 'qcm', q: 'Si δ = λm, les deux ondes sont :', options: ['en phase : l’interférence est constructive', 'en opposition : l’interférence est destructive', 'de couleurs différentes', 'sans lien entre elles'], bonne: 0,
        expl: 'Un décalage d’une longueur d’onde ramène l’onde dans la même position : les deux ondes sont en phase et leurs amplitudes s’ajoutent. Le signal est fort.', indice: 'Regardez si les deux ondes montent et descendent en même temps.' } },
    { id: 'destructive', titre: 'Quand les ondes s’opposent',
      texte: <>Maintenant, cherchez avec la poignée la profondeur pour laquelle l’onde orange est <strong>exactement inversée</strong> par rapport à l’onde bleue : quand l’une monte, l’autre descend. Lisez alors δ et λm dans les cases sous la scène.</>,
      tache: { type: 'qcm', q: 'Quand les ondes sont en opposition, δ est égal à :', options: ['une demi-longueur d’onde : λm / 2', 'une longueur d’onde entière : λm', 'deux longueurs d’onde entières : 2 λm', 'zéro, c’est-à-dire aucune différence de chemin'], bonne: 0,
        expl: 'Un décalage d’une demi-longueur d’onde inverse l’onde. Les deux ondes se compensent : l’interférence est destructive et le signal est presque nul.', indice: 'Comparez la valeur de frac(δ|λm) quand les ondes sont inversées.' } },
    { id: 'profondeur', titre: 'Quelle profondeur pour le creux ?',
      retenirTitre: 'À retenir : deux faisceaux qui interfèrent', retenir: <><SvgInterfCarte/><ul style={ULS}>
        <li>Différence de chemin <strong>δ = λm</strong> : ondes en phase, interférence <strong>constructive</strong>, signal fort.</li>
        <li><strong>δ = {avecIndices('frac(λm|2)')}</strong> : ondes en opposition, interférence <strong>destructive</strong>, signal faible.</li></ul></>,
      texte: <>On veut une interférence <strong>destructive</strong> au bord d’un creux : il faut donc <strong>δ = 2p = {avecIndices('frac(λm|2)')}</strong>. Le laser a ici une longueur d’onde <strong>λ = 500 nm</strong> dans le vide, et le milieu a pour indice <strong>n = 1,6</strong>.</>,
      tache: { type: 'num', q: 'Quelle profondeur p donner aux creux, en nm (2 chiffres significatifs) ?', unite: 'nm', vrai: 500 / 6.4, tol: 0.04, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['λm = frac(λ|n) = frac(500|1,6) = 312,5 nm.', '2p = frac(λm|2), donc p = frac(λm|4) = frac(312,5|4) ≈ 78 nm.'],
        pieges: [[125, 'Vous avez utilisé la longueur d’onde dans le vide : il faut λm = frac(λ|n).'], [156, 'Il faut 2p = frac(λm|2), donc p = frac(λm|4) et non frac(λm|2).']],
        expl: 'λm = frac(500|1,6) = 312,5 nm ; 2p = frac(λm|2) donc p = frac(λm|4) ≈ 78 nm.', indice: 'Commencez par λm, puis divisez par 4.' } },
    { id: 'codage', titre: 'Lire des 0 et des 1',
      texte: <>Le spot avance le long de la piste. Quand il est <strong>entièrement sur un plat</strong> ou <strong>entièrement sur un creux</strong>, un seul faisceau est réfléchi : le signal est <strong>fort</strong> et on lit « 0 ». Quand il est <strong>sur un bord</strong>, les deux faisceaux interfèrent de façon destructive : le signal est <strong>faible</strong> et on lit « 1 ». (Convention de cette simulation.)</>,
      tache: { type: 'qcm', q: 'Que lit-on quand le spot passe d’un plat à un creux ?', options: ['un bit 1', 'un bit 0', 'rien', 'un bit qui dépend de la couleur'], bonne: 0,
        expl: 'Au bord du creux, les deux faisceaux interfèrent de façon destructive : signal faible, donc bit 1.', indice: 'Y a-t-il un bord entre un plat et un creux ?' } },
    { id: 'sequence', titre: 'Lire une séquence',
      retenirTitre: 'À retenir : codage de la piste', retenir: <><SvgCodageCarte/><ul style={ULS}>
        <li>Bit <strong>1</strong> : le niveau <strong>change</strong> (bord de creux), interférence destructive.</li>
        <li>Bit <strong>0</strong> : le niveau ne change pas, signal fort.</li></ul></>,
      texte: <>Voici une autre piste, de sept cases. Les bits se lisent entre deux cases voisines (6 bits en tout). Observez bien les <strong>changements de niveau</strong> entre plats et creux.</>,
      tache: { type: 'num', q: 'Combien de bits « 1 » lit-on sur cette piste ?', unite: '', vrai: 4, tol: 0.02, affiche: v => nbs(v, 0), cs: 1, carnet: false,
        calcul: () => ['Piste : plat, creux, creux, plat, creux, plat, plat.', 'Changements de niveau : 4, donc 4 bits « 1 ».'],
        pieges: [[3, 'Vous avez compté les creux : un bit 1 correspond à un changement de niveau.'], [2, 'C’est le nombre de bits 0.']],
        expl: 'Il y a 4 changements de niveau entre les 7 cases (plat → creux, creux → plat, plat → creux, creux → plat) : 4 bits « 1 ».', indice: 'Comptez chaque passage d’un plat à un creux, ou d’un creux à un plat.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: 'À retenir : profondeur d’un creux', retenir: <><SvgProfondeurCarte/><ul style={ULS}>
        <li>Dans le milieu, <strong>λm = {avecIndices('frac(λ|n)')}</strong> ; le faisceau du creux fait un aller-retour : <strong>δ = 2p</strong>.</li>
        <li>Interférence destructive : <strong>p = {avecIndices('frac(λm|4)')} = {avecIndices('frac(λ|4 n)')}</strong>.</li></ul></>,
      texte: <>Vous savez expliquer comment des creux et des plats codent des 0 et des 1, et pourquoi la profondeur des creux est liée à la longueur d’onde dans le milieu. Explorez librement : que se passe-t-il si les creux ont une mauvaise profondeur ?</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'prof' ? (() => { const d = M.tirageDefiProf(); return { genre: 'prof', d, P: 60, rep: '', verifie: false, corr: false }; })() : { genre: 'bits', d: M.tirageDefiBits(), rep: [0, 0, 0, 0, 0, 0], verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, MARINE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierA = () => { const r = M.diagDefiProf(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); };
  const verifierB = () => { const r = M.diagDefiBits(defi.d, defi.rep); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterB(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="dop-verif-b" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'prof') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : la profondeur des creux</div>
        <div style={{ ...lbl, marginBottom: 8 }}>Un laser émet à <strong>{d.lam} nm</strong> dans le vide ; le milieu du disque a pour indice <strong>n = {nbs(d.n, 2)}</strong>. Quelle profondeur p faut-il graver pour que les deux faisceaux soient en <strong>opposition de phase</strong> au bord d’un creux ? (en nm, 2 chiffres significatifs). Vous pouvez glisser la poignée pour vérifier l’opposition des ondes.</div>
        <div ref={racineD}><StyleAnim/><SceneInterf lam={d.lam} n={d.n} p={defi.P} t={lecD.t} etroit={etroitD} onP={v => setDefi(x => ({ ...x, P: v }))} montreStatut={false} montreCote={false} aria="Coupe d’une piste : on peut changer la profondeur du creux et observer les deux ondes réfléchies et leur somme."/></div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>p = <input value={defi.rep} aria-label="Profondeur p en nanomètres" inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('dop-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/> nm</label>
        <IndiceDefi cache={false}>Calculez d’abord λm = {avecIndices('frac(λ|n)')}, puis p = {avecIndices('frac(λm|4)')} (car 2p = {avecIndices('frac(λm|2)')}).</IndiceDefi>
        {boutonsDefi(verifierA, 'prof')}
        {retour(defi.ok, `✓ Correct : p ≈ ${nbs(d.rep, 0)} nm.`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>λm = {d.lam} / {nbs(d.n, 2)} ≈ {nbs(d.lam / d.n, 0)} nm ; p = λm / 4 ≈ <strong>{nbs(d.rep, 0)}{' '}nm</strong>.</div>}
      </div>);
    }
    const bascule = i => modifie({ rep: defi.rep.map((b, k) => (k === i ? 1 - b : b)) });
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : lire une séquence de bits</div>
      <div style={{ ...lbl, marginBottom: 8 }}>La piste ci-dessous a sept cases (de gauche à droite). Les creux sont bien gravés (interférence destructive au bord). Un bit vaut <strong>1</strong> quand le niveau change entre deux cases voisines, <strong>0</strong> sinon. Cliquez sur chaque bit pour le mettre à 0 ou à 1.</div>
      <div ref={racineD}><SceneLecture niv={d.niv} pos={0.4} lam={600} n={1.5} p={100} etroit={etroitD} montreSignal={false} montreBits={false} aria="Une piste de sept cases, plats et creux."/></div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
        <span style={lbl}>Bits :</span>
        {defi.rep.map((b, i) => <button key={i} type="button" id={i === 0 ? 'dop-bit0' : undefined} onClick={() => bascule(i)} aria-label={`bit ${i + 1} : ${b}`} style={{ ...stylePetitBouton(b === 1, MARINE), minWidth: 44, minHeight: 44, fontSize: 18, fontWeight: 800 }}>{b}</button>)}
      </div>
      <IndiceDefi cache={false}>Comparez chaque case à sa voisine de droite : même niveau → 0, niveau différent → 1.</IndiceDefi>
      {boutonsDefi(verifierB, 'bits')}
      {retour(defi.ok, `✓ Correct : ${d.bits.join(' ')}.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Niveaux : {d.niv.map(v => (v ? 'creux' : 'plat')).join(', ')}. Bits : <strong>{d.bits.join(' ')}</strong> ({d.bits.filter(x => x).length} changements de niveau).</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Deux faisceaux de même amplitude</strong> : le spot est centré sur le bord du creux, une moitié sur le plat et l’autre au fond du creux ; lumière d’une seule couleur, incidence perpendiculaire à la piste.</li>
      <li><strong>Différence de chemin</strong> δ = 2p (aller-retour dans le creux), mesurée dans le milieu d’indice n, où la longueur d’onde est λm = {avecIndices('frac(λ|n)')}. On néglige tout déphasage supplémentaire à la réflexion.</li>
      <li><strong>Codage de cette simulation</strong> : signal fort (un seul faisceau) = bit « 0 » ; signal faible au bord d’un creux (interférence destructive) = bit « 1 ». Un vrai lecteur utilise des règles de codage plus élaborées.</li>
      <li><strong>Schéma</strong> : la profondeur est dessinée très agrandie par rapport à la largeur du spot.</li>
      <li><strong>Valeurs</strong> : longueurs d’onde, indices et profondeurs sont fictifs ; ils ne correspondent à aucun disque réel.</li>
      <li><strong>Défis</strong> : profondeur acceptée à 8 % près ; la séquence de bits doit être exacte.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Trouvez la profondeur qui éteint le signal au bord d’un creux, pour chaque longueur d’onde et chaque indice.</li>
        <li>Mettez p à environ le double de cette valeur : le signal au bord devient fort. Que lit-on sur la piste ?</li>
        <li>Si l’indice augmente, la profondeur idéale augmente-t-elle ou diminue-t-elle ?</li>
        <li>Si la longueur d’onde diminue, que devient la profondeur idéale ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Au bord d’un creux, deux faisceaux interfèrent : l’un réfléchi sur le plat, l’autre au fond du creux.</li>
        <li>Différence de chemin δ = 2p ; longueur d’onde dans le milieu λm = {avecIndices('frac(λ|n)')}.</li>
        <li>Interférence destructive : 2p = {avecIndices('frac(λm|2)')}, donc p = {avecIndices('frac(λ|4 n)')} ; signal faible = bit 1.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .dop-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .dop-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .dop-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .dop-in { animation: dop-fondu 0.35s ease-out; } @keyframes dop-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Lire un disque optique</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment des creux et des plats, lus par un laser, codent-ils des 0 et des 1 ?</div>
      {!enExplore && <div className={`dop-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'prof' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['prof', 'Profondeur des creux'], ['bits', 'Séquence de bits']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, MARINE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="dop-in" key="scene"><PanneauDop key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauDop cfg={{ lam: 600, n: 1.5, p: 100 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
