import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useRef, useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, accepte, lireNombre, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./polModele";
import { ScenePol } from "./PolScene";
import { SvgNatPolCarte, SvgFiltresCarte, SvgMalusCarte } from "./PolSchemas";
import { Chips, Seg, useLecture, useEtroit, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 344 — « Polariseur et analyseur » (terminale STL, SPCL, Ondes, séquence 17 : stocker, lire et afficher l’information).
//  Une idée : un polariseur ne laisse passer qu’une direction de vibration du champ électrique ; un analyseur (même objet, placé après) laisse passer, atténue ou éteint la lumière polarisée selon l’angle entre les axes.
//  Capacités visées (jamais affichées à l’élève) : prévoir l’effet d’un polariseur sur la lumière naturelle et sur une onde polarisée rectilignement ; associer la direction de polarisation au champ électrique ; citer des exemples de lumière partiellement polarisée.
//  Modèle : polModele.js. La loi de Malus (I = I₀ cos² φ) est hors programme : elle est balisée « pour aller plus loin » (étape, défi 2, exercices).
//  Première des cinq simulations de la séquence 17 (344 polarisation, 345 afficheur à cristaux liquides, 346 à 348 disques optiques). Le sim 318 traite la loi de Biot (activité optique).
// ====================================================
const ROUGE = '#0369a1';
const SIM_ID = 344, CLE_GUIDE = 'pol-guide-v1';
declarerDefis(SIM_ID, [['ext', 'Éteindre une lumière polarisée avec l’analyseur'], ['malus', '★ Pour aller plus loin : la lumière qui traverse l’analyseur']]);
const IDS = ['champ', 'naturelle', 'polariseur', 'axe', 'analyseur', 'croises', 'entre', 'extinction', 'exemples', 'malus', 'fin'];
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const NB = ' ';
const nbs = (v, d = 0) => v.toFixed(d).replace('.', ',');
const DEF = {
  champ: { nat: false, thS: 0, pol: false, an: false }, naturelle: { nat: true, pol: false, an: false },
  polariseur: { nat: true, pol: true, aP: 20, an: false, dragP: true }, axe: { nat: true, pol: true, aP: 90, an: false },
  analyseur: { nat: true, pol: true, aP: 0, an: true, aA: 0 }, croises: { nat: true, pol: true, aP: 0, an: true, aA: 90 },
  entre: { nat: true, pol: true, aP: 0, an: true, aA: 45, dragA: true }, extinction: { nat: false, thS: 20, pol: false, an: true, aA: 70, dragA: true, statut: false },
  exemples: { nat: true, pol: true, aP: 0, an: true, aA: 0 }, malus: { nat: false, thS: 0, pol: false, an: true, aA: 60, dragA: true }, fin: { nat: true, pol: true, aP: 0, an: true, aA: 45, dragA: true, dragP: true },
};

function Curseur({ id, label, min, max, step, val, onChange, fmt }) {
  return (
    <div style={{ minWidth: 200, flex: '1 1 220px' }}>
      <label htmlFor={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 2 }}><span>{label}</span><span style={{ color: ROUGE }}>{fmt(val)}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={val} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%', height: 36, accentColor: ROUGE, touchAction: 'pan-y' }}/>
    </div>);
}

function PanneauPol({ cfg, complet = false }) {
  const racine = useRef(null), etroit = useEtroit(racine, 560), lec = useLecture(1e6, true);
  const [nat, setNat] = useState(cfg.nat ?? true), [thS, setThS] = useState(cfg.thS ?? 0), [pol, setPol] = useState(cfg.pol ?? true), [aP, setAP] = useState(cfg.aP ?? 0), [an, setAn] = useState(cfg.an ?? true), [aA, setAA] = useState(cfg.aA ?? 45), [mal, setMal] = useState(false);
  const c = M.chaine({ naturelle: nat, thetaS: thS, polariseur: pol, angleP: aP, analyseur: an, angleA: aA });
  const items = complet ? [['Lumière de la lampe', nat ? 'naturelle' : `polarisée à ${thS}°`, '#c2410c'], ['Après les filtres', c.pol === null ? 'naturelle' : `polarisée à ${Math.round(c.pol)}°`, '#0369a1'], ['Effet de l’analyseur', !an ? '—' : { inchangee: 'inchangée', attenuee: 'atténuée', eteinte: 'extinction', aucun: '—' }[c.statut], c.statut === 'eteinte' ? '#dc2626' : '#15803d'], ...(mal ? [['★ Plus loin : I / I₀', `${nbs(100 * c.I, 0)} %`, '#c2410c']] : [])] : [];
  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <StyleAnim/>
      <ScenePol naturelle={nat} thetaS={thS} polariseur={pol} angleP={aP} analyseur={an} angleA={aA} t={lec.t} etroit={etroit}
        onAngleP={complet || cfg.dragP ? setAP : null} onAngleA={complet || cfg.dragA ? setAA : null} montreStatut={complet || cfg.statut !== false} montreIntensite={(complet && mal) || !!cfg.intensite}
        aria="Une lampe envoie un faisceau de lumière à travers un polariseur puis un analyseur, deux disques rayés dont l’axe est repéré par un angle ; les petits traits jaunes montrent la direction de vibration du champ électrique ; l’écran à droite est plus ou moins éclairé."/>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 }}>
        {lec.joue ? <button type="button" onClick={() => lec.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button> : <button type="button" onClick={() => lec.setJoue(true)} style={styleBouton(true, ROUGE)}>▶ Lecture</button>}
      </div>
      {complet && <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 10 }}>
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Lumière de la lampe</div><Seg label="" valeur={nat} onChange={setNat} options={[[true, 'naturelle'], [false, 'polarisée']]}/></div>
        {!nat && <Curseur id="pol-th" label="Direction de polarisation" min={0} max={179} step={1} val={thS} onChange={setThS} fmt={x => `${x}°`}/>}
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Filtres</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button type="button" aria-pressed={pol} onClick={() => setPol(v => !v)} style={{ ...stylePetitBouton(pol, ROUGE), minHeight: 38 }}>polariseur</button><button type="button" aria-pressed={an} onClick={() => setAn(v => !v)} style={{ ...stylePetitBouton(an, '#15803d'), minHeight: 38 }}>analyseur</button></div></div>
        {pol && <Curseur id="pol-ap" label="Axe du polariseur" min={0} max={179} step={1} val={Math.round(aP)} onChange={setAP} fmt={x => `${x}°`}/>}
        {an && <Curseur id="pol-aa" label="Axe de l’analyseur" min={0} max={179} step={1} val={Math.round(aA)} onChange={setAA} fmt={x => `${x}°`}/>}
        <div><div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>★ Pour aller plus loin</div><button type="button" aria-pressed={mal} onClick={() => setMal(v => !v)} style={{ ...stylePetitBouton(mal, '#c2410c'), minHeight: 38 }}>afficher la loi de Malus</button></div>
      </div>}
      {items.length > 0 && <Chips items={items}/>}
    </div>);
}

export function SimulationPol() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('ext');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const racineD = useRef(null), etroitD = useEtroit(racineD, 560), lecD = useLecture(1e6, true);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const idx = enGuide ? Math.min(guide.etape, IDS.length - 1) : -1, idE = IDS[Math.max(idx, 0)];

  const ETAPES = [
    { id: 'champ', titre: 'La lumière vibre',
      texte: <>La lumière est une <strong>onde électromagnétique</strong>. Elle comporte un <strong>champ électrique</strong> qui vibre perpendiculairement à la direction de propagation : ce sont les <strong>petits traits jaunes</strong> du schéma, qui avancent avec la lumière. Ici, ils vibrent de haut en bas. La <strong>direction de polarisation</strong> est la direction de ce champ.</>,
      tache: { type: 'qcm', q: 'La direction de polarisation de la lumière est la direction :', options: ['du champ électrique', 'de propagation de la lumière', 'du rayon qui part de la lampe', 'du filtre'], bonne: 0,
        expl: 'On appelle direction de polarisation la direction de vibration du champ électrique. Elle est perpendiculaire à la direction de propagation.', indice: 'Regardez les petits traits jaunes : ils représentent le champ électrique.' } },
    { id: 'naturelle', titre: 'La lumière naturelle',
      texte: <>Une lampe ordinaire (ou le Soleil) émet des vibrations dans <strong>toutes les directions</strong> à la fois : regardez les traits jaunes, orientés dans plusieurs directions. On dit que la lumière est <strong>naturelle</strong> (ou non polarisée).</>,
      tache: { type: 'qcm', q: 'La lumière du Soleil est :', options: ['naturelle (non polarisée)', 'polarisée dans une seule direction', 'toujours polarisée verticalement', 'sans champ électrique'], bonne: 0,
        expl: 'Le Soleil émet toutes les directions de vibration : sa lumière est naturelle, donc non polarisée.', indice: 'Pensez au nombre de directions de vibration présentes.' } },
    { id: 'polariseur', titre: 'Le polariseur',
      texte: <>Un <strong>polariseur</strong> est un filtre dont les rayures indiquent l’<strong>axe</strong>. Il ne laisse passer que les vibrations parallèles à son axe. <strong>Glissez la poignée orange</strong> pour tourner l’axe et regardez les traits jaunes à droite du filtre.</>,
      tache: { type: 'qcm', q: 'Après le polariseur, la lumière est :', options: ['polarisée rectilignement, selon l’axe du polariseur', 'toujours naturelle, comme avant le polariseur', 'polarisée dans toutes les directions à la fois', 'complètement éteinte quelle que soit l’orientation'], bonne: 0,
        expl: 'Une seule direction subsiste, celle de l’axe du polariseur : la lumière est polarisée rectilignement. Elle est aussi moins intense, car on a supprimé les autres directions.', indice: 'Combien de directions de traits jaunes voit-on après le filtre ?' } },
    { id: 'axe', titre: 'Direction après le polariseur',
      retenirTitre: 'À retenir : lumière naturelle et lumière polarisée', retenir: <><SvgNatPolCarte/><ul style={ULS}>
        <li>La <strong>direction de polarisation</strong> est celle du <strong>champ électrique</strong>.</li>
        <li>Un <strong>polariseur</strong> transforme une lumière naturelle en lumière polarisée rectilignement.</li></ul></>,
      texte: <>Le polariseur a maintenant son axe <strong>horizontal</strong> (les rayures sont horizontales). La lumière qui arrive est naturelle.</>,
      tache: { type: 'qcm', q: 'Dans quelle direction la lumière qui sort est-elle polarisée ?', options: ['horizontale, comme l’axe du polariseur', 'verticale, perpendiculaire à l’axe', 'dans toutes les directions à la fois', 'on ne peut pas savoir sans analyseur'], bonne: 0,
        expl: 'La lumière qui sort vibre dans la direction de l’axe du polariseur : ici, horizontale.', indice: 'Le polariseur laisse passer la direction de son axe.' } },
    { id: 'analyseur', titre: 'On ajoute l’analyseur',
      texte: <>Un deuxième filtre, identique, est placé derrière : c’est l’<strong>analyseur</strong>. Il sert à étudier la lumière déjà polarisée. Les deux filtres ont ici le <strong>même axe</strong> (vertical).</>,
      tache: { type: 'qcm', q: 'Que fait l’analyseur de même axe que le polariseur ?', options: ['il laisse passer la lumière inchangée', 'il éteint la lumière qui le traverse', 'il fait tourner la polarisation de 90°', 'il rend la lumière de nouveau naturelle'], bonne: 0,
        expl: 'La lumière est déjà polarisée dans la direction de l’axe de l’analyseur : il la laisse passer sans la changer.', indice: 'Le premier filtre a déjà gardé la direction verticale.' } },
    { id: 'croises', titre: 'Filtres croisés',
      texte: <>L’analyseur est maintenant tourné de <strong>90°</strong> : son axe est <strong>perpendiculaire</strong> à celui du polariseur. On dit que les filtres sont <strong>croisés</strong>.</>,
      tache: { type: 'qcm', q: 'Que voit-on sur l’écran ?', options: ['plus de lumière : c’est l’extinction', 'la même lumière qu’avant l’analyseur', 'une lumière naturelle plus faible', 'une lumière polarisée horizontalement'], bonne: 0,
        expl: 'La lumière qui sort du polariseur vibre verticalement ; l’analyseur ne laisse passer que l’horizontale : plus rien ne passe.', indice: 'Y a-t-il encore des vibrations dans la direction de l’axe de l’analyseur ?' } },
    { id: 'entre', titre: 'Un angle intermédiaire',
      texte: <>Faites maintenant <strong>glisser la poignée de l’analyseur</strong> : observez l’écran quand l’angle entre les deux axes passe de 0° à 90°.</>,
      tache: { type: 'qcm', q: 'Quand l’analyseur est à 45° de l’axe du polariseur, la lumière est :', options: ['atténuée', 'inchangée', 'éteinte', 'naturelle'], bonne: 0,
        expl: 'Entre 0° (lumière inchangée) et 90° (extinction), la lumière est atténuée : d’autant plus que l’angle approche 90°.', indice: 'Regardez l’éclairement de l’écran entre les deux positions extrêmes.' } },
    { id: 'extinction', titre: 'Éteindre la lumière',
      texte: <>Cette fois la lampe émet directement une lumière <strong>polarisée à 20°</strong> (angle mesuré depuis la verticale). Il n’y a pas de polariseur. Faites glisser l’analyseur pour éteindre la lumière, puis vérifiez avec la règle : les axes doivent être <strong>perpendiculaires</strong>.</>,
      tache: { type: 'num', q: 'Quel angle doit avoir l’axe de l’analyseur pour l’extinction, en degrés ?', unite: '°', vrai: 110, tol: 0.08, affiche: v => nbs(v, 0), cs: 3, carnet: false,
        calcul: () => ['Extinction : l’axe de l’analyseur est perpendiculaire à la direction de polarisation.', '20° + 90° = 110°.'],
        pieges: [[20, 'Avec 20°, les axes sont parallèles : toute la lumière passe.'], [90, 'Il faut tenir compte de la direction de polarisation de la lumière : 20° + 90°.']],
        expl: 'Pour l’extinction, l’axe de l’analyseur fait 90° avec la direction de polarisation : 20° + 90° = 110°.', indice: 'Ajoutez 90° à la direction de polarisation de la lumière.' } },
    { id: 'exemples', titre: 'Dans la vie courante',
      retenirTitre: 'À retenir : polariseur et analyseur', retenir: <><SvgFiltresCarte/><ul style={ULS}>
        <li>Axes <strong>parallèles</strong> : la lumière passe sans changement ; axes <strong>perpendiculaires</strong> : <strong>extinction</strong>.</li>
        <li>Entre les deux : la lumière est <strong>atténuée</strong>.</li></ul></>,
      texte: <>Une lumière peut aussi être <strong>partiellement polarisée</strong> : une direction domine, sans être la seule. C’est le cas de la lumière <strong>réfléchie par une surface d’eau</strong> ou par une route mouillée, et c’est pourquoi des lunettes polarisantes diminuent l’éblouissement.</>,
      tache: { type: 'qcm', q: 'Quelle lumière est partiellement polarisée ?', options: ['celle réfléchie par un lac calme', 'celle d’une lampe à incandescence', 'celle du Soleil vue directement', 'celle d’une bougie ou d’une flamme'], bonne: 0,
        expl: 'La réflexion sur une surface (eau, route mouillée, vitre) privilégie une direction de vibration : la lumière réfléchie est partiellement polarisée.', indice: 'Pensez au reflet éblouissant sur l’eau.' } },
    { id: 'malus', titre: '★ Pour aller plus loin : combien de lumière passe ?',
      texte: <><strong>Pour aller plus loin (hors programme).</strong> Entre 0° et 90°, l’intensité transmise suit la <strong>loi de Malus</strong> : <strong>I = I₀ cos² φ</strong>, avec φ l’angle entre la direction de polarisation et l’axe de l’analyseur. Faites glisser l’analyseur : plus φ est grand, plus l’écran s’assombrit. Calculez avec votre calculatrice en degrés (pour φ = 0° on trouve 100 %, pour φ = 90° on trouve 0 %).</>,
      tache: { type: 'num', q: 'Pour φ = 30°, quel pourcentage de I₀ est transmis ? (2 chiffres significatifs)', unite: '%', vrai: 100 * Math.cos(Math.PI / 6) ** 2, tol: 0.04, affiche: v => nbs(v, 0), cs: 2, carnet: false,
        calcul: () => ['frac(I|I₀) = cos² 30° = (0,866)².', 'frac(I|I₀) = 0,75 soit 75 %.'],
        pieges: [[25, 'Vous avez pris sin² : la loi est en cos² φ.'], [87, 'Il manque le carré : frac(I|I₀) = cos² φ.']],
        expl: 'frac(I|I₀) = cos² 30° = 0,75 : 75 % de la lumière est transmise.', indice: 'Calculez cos 30°, puis élevez-le au carré.' } },
    { id: 'fin', titre: 'Le bilan',
      retenirTitre: '★ Pour aller plus loin : la loi de Malus', retenir: <><SvgMalusCarte/><ul style={ULS}>
        <li>Hors programme : <strong>I = I₀ cos² φ</strong> pour une lumière déjà polarisée.</li>
        <li>Les trois cas à connaître : φ = 0° (passe), φ = 90° (éteinte), entre les deux (atténuée).</li></ul></>,
      texte: <>Vous savez associer la polarisation au champ électrique, prévoir l’effet d’un polariseur sur la lumière naturelle, puis d’un analyseur : lumière inchangée, atténuée ou éteinte. Ces filtres servent dans les afficheurs à cristaux liquides (simulation suivante). Explorez ou relevez les défis.</>,
      tache: null },
  ];

  // ---------- défis ----------
  const nouveauDefi = type => setDefi(type === 'ext' ? (() => { const d = M.tirageDefiExt(); return { genre: 'ext', d, A: d.A0, rep: '', verifie: false, corr: false }; })() : { genre: 'malus', d: M.tirageDefiMalus(), rep: '', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const finParcours = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, ROUGE)}><Pic n="target"/>Défis</button>
    </span>);
  const modifie = patch => setDefi(d => ({ ...d, ...patch, verifie: false, corr: false }));
  const verifierA = () => { const r = M.diagDefiExt(defi.d, lireNombre(defi.rep)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterA(r.ok); };
  const verifierB = () => { const r = M.diagDefiMalus(defi.d, lireNombre(defi.rep), (x, v, tol) => accepte(x, defi.rep, v, tol)); setDefi(d => ({ ...d, verifie: true, ok: r.ok, r })); noterB(r.ok); };
  const boite = { marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt };
  const retour = (ok, bon) => defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: ok ? '#15803d' : '#dc2626' }}>{ok ? bon : `✗ ${defi.r.msg}`}</div>;
  const boutonsDefi = (verifier, genre) => (<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
    <button id="pol-verif-b" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
    <button onClick={() => nouveauDefi(genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
  </div>);
  const champ = (aria, unite) => <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 14, marginTop: 8 }}>
    <label>{aria} = <input value={defi.rep} aria-label={aria} inputMode="decimal" onKeyDown={e => e.key === 'Enter' && document.getElementById('pol-verif-b')?.click()} onChange={e => modifie({ rep: e.target.value })} style={{ width: 120, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? (defi.ok ? '#15803d' : '#dc2626') : '#cbd5e1'}`, fontSize: 15 }}/></label>{unite && <span>{unite}</span>}</div>;
  const voletDefi = defi && (() => {
    const d = defi.d;
    if (defi.genre === 'ext') {
      return (<div>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : éteindre la lumière</div>
        <div style={{ ...lbl, marginBottom: 8 }}>La lampe émet une lumière <strong>polarisée dans la direction {d.th}°</strong> (angle mesuré depuis la verticale). Quel angle doit avoir l’<strong>axe de l’analyseur</strong> pour éteindre la lumière, en degrés (entre 0° et 180°) ? Vous pouvez faire glisser l’analyseur pour vérifier.</div>
        <div ref={racineD}><StyleAnim/><ScenePol naturelle={false} thetaS={d.th} polariseur={false} angleP={0} analyseur angleA={defi.A} onAngleA={a => setDefi(x => ({ ...x, A: a }))} t={lecD.t} etroit={etroitD} montreStatut={false} aria="Une lampe polarisée envoie sa lumière sur un analyseur dont on peut tourner l’axe."/></div>
        {champ('Axe de l’analyseur', '°')}
        <IndiceDefi cache={false}>Pour l’extinction, l’axe de l’analyseur est perpendiculaire à la direction de polarisation : ajoutez 90° (ou retirez 90°).</IndiceDefi>
        {boutonsDefi(verifierA, 'ext')}
        {retour(defi.ok, `✓ Correct : ${d.rep}° (ou ${d.rep - 180 < 0 ? d.rep + 180 : d.rep - 180}°).`)}
        {defi.verifie && !defi.ok && defi.corr && <div style={boite}>Axes perpendiculaires : {d.th}° {d.th < 90 ? '+' : '−'} 90° = <strong>{d.rep}{NB}°</strong>.</div>}
      </div>);
    }
    return (<div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>★ Pour aller plus loin : la lumière transmise</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une lumière polarisée à <strong>{d.th}°</strong> arrive sur un analyseur dont l’axe est à <strong>{d.A}°</strong>. Quel pourcentage de la lumière traverse l’analyseur ? (loi de Malus I = I₀ cos² φ, hors programme ; 2 chiffres significatifs)</div>
      <div ref={racineD}><StyleAnim/><ScenePol naturelle={false} thetaS={d.th} polariseur={false} angleP={0} analyseur angleA={d.A} t={lecD.t} etroit={etroitD} montreStatut={false} aria="Une lumière polarisée arrive sur un analyseur dont l’axe fait un angle avec sa direction de polarisation."/></div>
      {champ('I / I₀', '%')}
      <IndiceDefi cache={false}>φ = angle entre la polarisation et l’axe de l’analyseur ; {avecIndices('frac(I|I₀)')} = cos² φ (calculatrice en degrés).</IndiceDefi>
      {boutonsDefi(verifierB, 'malus')}
      {retour(defi.ok, `✓ Correct : ≈ ${nbs(d.I, 0)} %.`)}
      {defi.verifie && !defi.ok && defi.corr && <div style={boite}>φ = {d.A} − {d.th} = {d.phi}° ; I / I₀ = cos² {d.phi}° = <strong>{nbs(d.I, 0)} %</strong>.</div>}
    </div>);
  })();

  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Filtres idéaux</strong> : le polariseur et l’analyseur laissent passer entièrement la direction de leur axe et arrêtent la direction perpendiculaire ; lumière monochromatique, incidence normale.</li>
      <li><strong>Angles</strong> : mesurés depuis la verticale, dans le sens des aiguilles d’une montre ; une direction est la même à 180° près (25° et 205° sont la même direction).</li>
      <li><strong>Schéma</strong> : les petits traits jaunes montrent la direction du champ électrique ; la lumière naturelle est dessinée avec cinq directions (en réalité toutes les directions).</li>
      <li><strong>Pour aller plus loin (hors programme)</strong> : loi de Malus I = I₀ cos² φ, et lumière naturelle réduite de moitié par le premier filtre. Ces résultats n’interviennent que dans l’étape ★, le défi ★ et les exercices marqués « pour aller plus loin ».</li>
      <li><strong>Défis</strong> : angle d’extinction accepté à 8° près (lecture sur la scène) ; pourcentage transmis accepté à 4 % près.</li>
    </ul>)}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Lumière naturelle et un seul filtre : tournez-le. Que change-t-il à l’écran ?</li>
        <li>Lumière naturelle, polariseur et analyseur : à quels angles obtient-on l’extinction ?</li>
        <li>Lumière polarisée à 30° et analyseur seul : trouvez l’angle d’extinction.</li>
        <li>Retirez l’analyseur : que reste-t-il de la lumière après le polariseur ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Direction de polarisation = direction du champ électrique.</li>
        <li>Un polariseur rend polarisée une lumière naturelle.</li>
        <li>Axes parallèles : lumière inchangée ; axes perpendiculaires : extinction ; entre les deux : atténuée.</li>
        <li>★ Pour aller plus loin : I = I₀ cos² φ.</li>
      </ul>)}
    </Section>);

  const cfg = enGuide ? DEF[idE] : null;
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .pol-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .pol-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
        @media (max-width: 1000px) { .pol-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .pol-in { animation: pol-fondu 0.35s ease-out; } @keyframes pol-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Polariseur et analyseur</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment un filtre polarisant agit-il sur la lumière, et pourquoi deux filtres peuvent-ils tout éteindre ?</div>
      {!enExplore && <div className={`pol-l1${enGuide || enDefi ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div> : enDefi ? <div>{panneauHypo}</div> : null}
        <div>
          {enDefi && defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'ext' ? suiviA : suiviB}/></div>}
          {enDefi && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {[['ext', 'Éteindre la lumière'], ['malus', '★ Pour aller plus loin']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, ROUGE)}>{l}</button>)}</div>}
          {enGuide && cfg && <div className="pol-in" key="scene"><PanneauPol key={idE} cfg={cfg}/></div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ maxWidth: 920, margin: '0 auto' }}><PanneauPol cfg={{ nat: true, pol: true, aP: 0, an: true, aA: 45 }} complet/></div>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= IDS.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
