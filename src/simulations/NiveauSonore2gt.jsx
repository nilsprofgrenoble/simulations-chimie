import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg, StyleAnim } from "./exploAnim";
import { VoletDefiGen, Curseur } from "./elecCommun";
import { useHorloge, StyleForces } from "./Sti1ForcesScenes";
import { SceneFete, CourbeDistance } from "./SonScenes";
import { Ecoute } from "./Sti2dSonCommun";
import * as M from "./niveauSonore2gtModele";
import { QCM } from "./niveauSonore2gtQcm";
import { SceneVolume, SceneEchelle, SceneOreille, SceneDurees, SceneExposition, SceneCantine, StyleNiveau, Puce } from "./NiveauSonore2gtScenes";
import { CarteChaine, CarteEchelle, CarteSources, CarteDistance, CarteDangers, CarteProteger } from "./NiveauSonore2gtFiches";

// ====================================================
//  SIM 192 — NIVEAU SONORE ET DANGERS DE L'EXPOSITION (2GT, « Émission et perception d'un son »).
//  Capacités visées (jamais affichées à l'élève) : relier qualitativement intensité sonore et niveau d'intensité sonore ; exploiter une échelle de
//  niveau d'intensité sonore et citer les dangers inhérents à l'exposition sonore ; enregistrer et caractériser un son.
//  AUCUNE formule du niveau sonore, aucun logarithme affiché (hors programme de 2GT). Modèle et hypothèses : niveauSonore2gtModele.js.
// ====================================================
const { nbf } = M, NB = '\u00a0', SIM = 192, CLE = 'niveau-sonore-2gt-guide-v3';
declarerDefis(SIM, [['classer', 'Classer des sons et comparer leurs intensités'], ['exposition', 'Cette exposition est-elle risquée ?']]);
const TITRES = { classer: 'Classer des sons', exposition: 'Exposition risquée ?' };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} }, ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const champ = { minHeight: 44, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, width: '100%', display: 'block', marginTop: 3 };
const IDS_DEFI = ['chuchote', 'biblio', 'conv', 'aspi', 'rue', 'tondeuse', 'casque', 'avion'], V80 = Math.sqrt(0.1);      // volume qui donne 80 dB à 1 m
const VERDICTS = [['sous', 'Non : sous le repère de 85 dB'], ['dans', 'Non : la durée repère n’est pas dépassée'], ['au-dessus', 'Oui : la durée repère est dépassée']];
const DEPART = { v: null, n: 1, r: 1, o: null, loin: false, bouchons: false, court: false, lieu: null, lus: {} };
const LA = v => [{ id: 'la', nom: 'Écouter ce son', comps: [{ f: 440, a: 1 }], gain: Math.min(1, v) }];

export function SimulationNiveauSonore2gt() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const t = useHorloge(!enDefi, `${mode}-${guide.etape}`, 0.4);
  const [ouv, setOuv] = useState({});

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [m, setM] = useState({ etape: -1, ...DEPART });                      // ce que l'élève a fait à l'étape affichée
  const g = m.etape === guide.etape ? m : { etape: guide.etape, ...DEPART };
  const agir = f => setM(o => { const base = o.etape === guide.etape ? o : { etape: guide.etape, ...DEPART }; return { ...base, ...f(base) }; });
  const Lguide = v => M.niveauConcert({ v }), minLea = g.court ? 60 : 120, LLea = M.oreille({ L: 100, loin: g.loin, bouchons: g.bouchons }), okLea = M.dose(LLea, minLea) <= 1;
  const ETAPES = [
    { id: 'amplitude', titre: 'Monter le volume',
      texte: <>La membrane d’un <strong>haut-parleur</strong> vibre et fait vibrer l’air : c’est un son. Un <strong>micro</strong> le capte, et l’écran dessine le signal reçu.</>,
      tache: { type: 'action', ok: enGuide && (g.v ?? 0) >= 0.8, label: '👆 Monter le volume pour moi', faire: () => agir(() => ({ v: 1 })), consigne: 'Faites glisser le bouton de volume vers la droite, et regardez la membrane et l’écran.' } },
    { id: 'hauteur', titre: 'Ce que montre l’écran',
      texte: <>La hauteur des vagues de la courbe s’appelle l’<strong>amplitude</strong> du signal. L’<strong>intensité</strong> du son dit s’il est faible ou fort.</>,
      tache: { type: 'qcm', ...QCM.amplitude } },
    { id: 'niveau', titre: 'Mesurer avec un sonomètre',
      texte: <>Grande amplitude, son plus <strong>intense</strong>. Un <strong>sonomètre</strong> affiche le <strong>niveau d’intensité sonore</strong> (ou niveau sonore), en <strong>décibels (dB)</strong>. Il est placé à 1{NB}m du haut-parleur.</>,
      tache: { type: 'action', ok: enGuide && g.v !== null && Math.abs(Lguide(g.v) - 80) <= 1, label: '👆 Régler 80 dB pour moi', faire: () => agir(() => ({ v: 0.32 })), consigne: 'Réglez le volume pour que le sonomètre affiche 80 dB (à 1 dB près).' } },
    { id: 'lire', titre: 'Lire l’échelle des niveaux sonores',
      retenirTitre: 'Du signal au décibel', retenir: <CarteChaine/>,
      texte: <>À quoi correspondent 80{NB}dB ? Voici l’<strong>échelle des niveaux sonores</strong>. À 0{NB}dB, on entend à peine : c’est le <strong>seuil d’audition</strong>. À 120{NB}dB, le son fait mal : c’est le <strong>seuil de douleur</strong>.</>,
      tache: { type: 'num', carnet: false, q: 'Niveau sonore de l’aspirateur', unite: 'dB', vrai: 70, tol: 0.045, affiche: v => nbf(v, 0),
        pieges: [[60, 'C’est le niveau de la conversation. Le rond rouge est un trait plus haut.'], [80, 'Le rond rouge est un peu plus bas : entre 60 et 80.'], [7, 'Les nombres de l’échelle vont de 20 en 20 : relisez les deux nombres qui entourent le rond rouge.']],
        calcul: () => ['Le rond rouge est au milieu entre 60 et 80.', 'Le niveau de l’aspirateur est d’environ 70 dB.'],
        expl: 'L’aspirateur est à environ 70 dB, un peu plus fort qu’une conversation (60 dB).', indice: 'Repérez le rond rouge, puis les deux nombres écrits juste au-dessus et juste en dessous. Un petit trait vaut 10 dB.' } },
    { id: 'deux', titre: 'Deux enceintes au lieu d’une',
      retenirTitre: 'L’échelle des niveaux sonores', retenir: <CarteEchelle/>,
      texte: <>À la fête du quartier, une enceinte joue seule. À 1{NB}m d’elle, le sonomètre affiche <strong>80{NB}dB</strong>. On va en allumer une deuxième, identique.</>,
      tache: { type: 'qcm', ...QCM.deuxsources } },
    { id: 'dix', titre: 'Combien faut-il d’enceintes ?',
      texte: <>Avec deux enceintes, on passe de 80 à 83{NB}dB seulement. Combien en faut-il pour gagner 10{NB}dB ?</>,
      tache: { type: 'action', ok: enGuide && g.n >= 10, label: '👆 Ajouter les enceintes pour moi', faire: () => agir(() => ({ n: 10 })), consigne: 'Touchez « + » jusqu’à ce que le sonomètre affiche 90 dB.' } },
    { id: 'distance', titre: 'S’éloigner',
      retenirTitre: 'Plusieurs sources à la fois', retenir: <CarteSources/>,
      texte: <>Il a fallu <strong>10 enceintes</strong> pour gagner 10{NB}dB : l’échelle des décibels est trompeuse. On reprend une seule enceinte, réglée plus fort : <strong>90{NB}dB</strong> à 1{NB}m.</>,
      tache: { type: 'action', ok: enGuide && M.niveauConcert({ r: g.r }) < 75, label: '👆 Éloigner le sonomètre pour moi', faire: () => agir(() => ({ r: 8 })), consigne: 'Faites glisser le sonomètre jusqu’à ce qu’il affiche moins de 75 dB.' } },
    { id: 'dangers', titre: 'Dans l’oreille',
      retenirTitre: 'La distance', retenir: <CarteDistance/>,
      texte: <>Au fond de l’oreille, des <strong>cellules à cils</strong> bougent avec le son et préviennent le cerveau. Un son trop fort les abîme : <strong>fatigue auditive</strong> (passagère), <strong>acouphènes</strong> (sifflements sans source) ou <strong>surdité</strong> (définitive). Touchez les trois boutons.</>,
      tache: { type: 'qcm', ...QCM.dangers } },
    { id: 'duree', titre: 'Le niveau et la durée',
      retenirTitre: 'Les dangers d’un son trop fort', retenir: <CarteDangers/>,
      texte: <>À partir de <strong>85{NB}dB</strong>, il faut aussi compter le temps. La <strong>durée repère</strong> est le temps à ne pas dépasser dans une journée. Deux durées sont cachées.</>,
      tache: { type: 'qcm', ...QCM.duree } },
    { id: 'protections', titre: 'Protéger ses oreilles',
      texte: <>Léa passe <strong>2{NB}h</strong> près des enceintes, à <strong>100{NB}dB</strong> : la durée repère n’est que de 15{NB}min ! La jauge montre son exposition du jour.</>,
      tache: { type: 'action', ok: enGuide && okLea, label: '👆 Protéger Léa pour moi', faire: () => agir(() => ({ loin: true })), consigne: 'Touchez les boutons sous la scène pour ramener la jauge dans le vert.' } },
    { id: 'smartphone', titre: 'Mesurer avec un téléphone',
      retenirTitre: 'Protéger ses oreilles', retenir: <CarteProteger/>,
      texte: <>Une application transforme un <strong>smartphone</strong> en sonomètre. Des élèves veulent connaître le niveau sonore de la cantine. Touchez les trois endroits pour mesurer.</>,
      tache: { type: 'qcm', ...QCM.smartphone } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Le <strong>niveau sonore</strong> se mesure en décibels. Il augmente avec l’amplitude du signal, un peu avec le nombre de sources, et diminue quand on s’éloigne. Dès <strong>85{NB}dB</strong>, le niveau et la durée menacent l’audition. Écoutez votre musique moins fort et moins longtemps. À vous d’explorer !</>, tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussie = !!(guide.reussies && guide.reussies[idx]);
  const pile = (...l) => <div style={{ display: 'grid', gap: 10 }}>{l.map((x, k) => <div key={k}>{x}</div>)}</div>;
  // Boutons + et − (nombre d'enceintes), dessinés dans le ciel de la fête
  const boutonsN = (n, f, pulse) => <g transform={etroit ? 'translate(66 -42)' : 'translate(180 6)'}><rect x="50" y="4" width="150" height="48" fill="#fff" stroke="#4338ca" strokeWidth="2.6"/><text x="125" y="35" textAnchor="middle" fontSize="19" fontWeight="800" fill="#312e81">{n} enceinte{n > 1 ? 's' : ''}</text>
    <Puce x={0} y={0} w={58} l={['−']} nom="Retirer une enceinte" c="#4338ca" f={() => f(Math.max(1, n - 1))}/><Puce x={192} y={0} w={58} l={['+']} nom="Ajouter une enceinte" c="#4338ca" f={() => f(Math.min(10, n + 1))} pulse={pulse}/></g>;
  const scenes = () => {
    if (idE === 'amplitude' || idE === 'hauteur' || idE === 'niveau') { const dep = idE === 'hauteur' ? 1 : idE === 'niveau' ? (reussie ? 0.32 : 0.1) : reussie ? 1 : 0.2, v = g.v ?? dep;
      return pile(<SceneVolume v={v} t={t} etroit={etroit} on={a => agir(() => ({ v: a }))} sono={idE === 'niveau'} invite={g.v === null && !reussie}/>, <Ecoute nomVolume="Volume de l’appareil" sons={LA(v)}/>); }
    if (idE === 'lire') return <SceneEchelle ids={['seuil', 'chuchote', 'conv', 'aspi', 'casque', 'douleur']} cherche={reussie ? null : 'aspi'} niveau={null} etroit={etroit}/>;
    if (idE === 'deux') return <SceneFete r={1} n={reussie ? 2 : 1} amp={V80} L={M.niveauConcert({ v: V80, n: reussie ? 2 : 1 })} t={t} etroit={etroit}/>;
    if (idE === 'dix') { const n = g.n === 1 && reussie ? 10 : g.n; return <SceneFete r={1} n={n} amp={V80} L={M.niveauConcert({ v: V80, n })} t={t} etroit={etroit}>{boutonsN(n, k => agir(() => ({ n: k })), g.n === 1 && !reussie)}</SceneFete>; }
    if (idE === 'distance') { const r = g.r === 1 && reussie ? 8 : g.r; return <SceneFete r={r} L={M.niveauConcert({ r })} t={t} etroit={etroit} bouger={v => agir(() => ({ r: v }))} invite={g.r === 1 && !reussie}/>; }
    if (idE === 'dangers') { const e = g.o ?? (reussie ? 'sourd' : 'calme'); return <SceneOreille etat={e} t={t} etroit={etroit} on={k => agir(() => ({ o: k }))} invite={g.o === null && !reussie}/>; }
    if (idE === 'duree') return <SceneDurees etroit={etroit} caches={reussie ? [] : [97, 100]} cible={97}/>;
    if (idE === 'protections') { const vu = reussie && !g.loin && !g.bouchons && !g.court, loin = vu || g.loin, bas = k => () => agir(o => ({ [k]: !o[k] }));
      return <SceneExposition L={100} minutes={minLea} loin={loin} bouchons={g.bouchons} court={g.court} t={t} etroit={etroit} on={{ loin: bas('loin'), bouchons: bas('bouchons'), pause: bas('court') }} invite={!loin && !g.bouchons && !g.court}/>; }
    if (idE === 'smartphone') return <SceneCantine lieu={g.lieu} lus={reussie ? { porte: 1, milieu: 1, passe: 1 } : g.lus} t={t} etroit={etroit} on={k => agir(o => ({ lieu: k, lus: { ...o.lus, [k]: 1 } }))} invite={!g.lieu && !reussie}/>;
    return <SceneEchelle ids={['seuil', 'chuchote', 'conv', 'rue', 'casque', 'douleur']} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [x, setX] = useState({ exp: 'concert', v: 1, n: 1, r: 2, touche: false, L: 100, min: 120, loin: false, bouchons: false, oreille: 'calme' });
  const majX = f => setX(o => ({ ...o, touche: true, ...(typeof f === 'function' ? f(o) : f) }));
  const niveauX = ({ r, n, amp }) => M.niveauConcert({ r, n, v: amp }), Lx = niveauX({ r: x.r, n: x.n, amp: x.v });
  const proche = M.SONS.reduce((b, s) => (Math.abs(s.db - Lx) < Math.abs(b.db - Lx) ? s : b), M.SONS[0]);
  const Lo = M.oreille({ L: x.L, loin: x.loin, bouchons: x.bouchons }), ligne = Lo >= M.SEUIL_RISQUE && Lo <= M.NIVEAU_MAX_REPERES ? M.DUREES.reduce((b, d) => (Math.abs(d[0] - Lo) < Math.abs(b - Lo) ? d[0] : b), 85) : null;
  const select = (label, val, f, options) => <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>{label}<select value={val} onChange={ev => f(ev.target.value)} style={champ}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const bloc = (k, titre, corps) => <div style={styleBoite}><Section titre={titre} ouvert={!!ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{corps}</Section></div>;
  const phrase = c => <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center', lineHeight: 1.5 }}>{c}</div>;
  const EXP = {
    concert: () => [<>
      <SceneFete r={x.r} n={x.n} amp={x.v} L={Lx} t={t} etroit={etroit} maxWidth={680} bouger={v => majX({ r: v })} invite={!x.touche}>{boutonsN(x.n, k => majX({ n: k }))}</SceneFete>
      {phrase('Faites glisser le sonomètre, ajoutez des enceintes : que devient le niveau ?')}
      <CourbeDistance r={x.r} n={x.n} amp={x.v} etroit={etroit} niveau={niveauX}/></>,
    <><div style={{ ...styleBoite, display: 'grid', gap: 12 }}>
      <Curseur nom="Volume des enceintes" val={Math.round(100 * x.v)} min={10} max={100} pas={5} set={v => majX({ v: v / 100 })} unite=" %" d={0}/>
      <Curseur nom="Distance du sonomètre" val={x.r} min={1} max={16} pas={0.5} set={v => majX({ r: v })} unite=" m" d={1}/>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, lineHeight: 1.5 }}>{nbf(Lx, 0)}{NB}dB : {Math.abs(proche.db - Lx) <= 5 ? <>proche du niveau « {proche.court} »</> : 'à situer sur l’échelle'}</div>
      <Ecoute nomVolume="Volume de l’appareil" sons={LA(x.v * Math.sqrt(x.n / 10) / x.r * 2)}/></div>
      <SceneEchelle ids={M.SONS.map(s => s.id)} niveau={Lx} etroit={etroit}/></>],
    expo: () => [<>
      <SceneExposition L={x.L} minutes={x.min} loin={x.loin} bouchons={x.bouchons} t={t} etroit={etroit} on={{ loin: () => majX(o => ({ loin: !o.loin })), bouchons: () => majX(o => ({ bouchons: !o.bouchons })) }} invite={!x.touche}/>
      {phrase('Changez le niveau, la durée et les protections : comment rester sous le repère ?')}
      <SceneDurees etroit={etroit} cible={ligne} duree={x.min}/></>,
    <><div style={{ ...styleBoite, display: 'grid', gap: 12 }}>
      <Curseur nom="Niveau près des enceintes" val={x.L} min={80} max={118} pas={1} set={v => majX({ L: v })} unite=" dB" d={0}/>
      {select('Durée passée dans la salle', x.min, v => majX({ min: +v }), [5, 15, 30, 60, 120, 180, 240, 480].map(d => [d, M.formatDuree(d)]))}</div>
      {bloc('cellules', 'Dans l’oreille : les cellules à cils', <><SceneOreille etat={x.oreille} t={t} etroit={etroit} on={k => majX(o => ({ oreille: o.oreille === k ? 'calme' : k }))}/><div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, textAlign: 'center', marginTop: 6 }}>{M.ETATS_OREILLE[x.oreille]}</div></>)}</>],
  };
  const exploration = () => { const [a, b] = EXP[x.exp](); return <>
    <div style={{ maxWidth: 1100, margin: '0 auto 12px' }}><Seg label="Expérience" valeur={x.exp} onChange={v => setX(o => ({ ...o, exp: v }))} options={[['concert', 'un concert en plein air'], ['expo', 'protéger ses oreilles']]}/></div>
    <div className="ns3-ex"><div style={{ display: 'grid', gap: 10 }}>{a}</div><div style={{ display: 'grid', gap: 10 }}>{b}</div></div></>; };

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null);
  const lancer = type => setDefi(o => { const prec = o && o.type === type ? o.d : null; return { type, d: type === 'classer' ? M.tirerDefiClasser(prec) : M.tirerDefiExposition(prec), reps: {}, verifie: false, solution: false }; });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) lancer('classer'); };
  const ordreDe = d => d.reps.ordre || [], suite = d => d.ordre.map(id => `${M.son(id).court} (${M.son(id).db} dB)`).join(', ');
  const evaluer = dd => { const { type, d, reps } = dd;
    if (type === 'classer') { const o = ordreDe(dd), k = o.findIndex((id, i) => id !== d.ordre[i]), ok = o.length === 4 && k < 0;
      return { ok, lignes: [[ok, ok ? `Classement correct : ${suite(d)}.` : o.length < 4 ? 'Touchez les quatre sons, du plus faible au plus fort.' : `L’erreur commence au son n° ${k + 1} (${M.son(o[k]).court}). Relisez les niveaux sur l’échelle, puis effacez.`]] }; }
    const ok = reps.v === d.cas, D = d.cas === 'sous' ? null : M.formatDuree(d.D);
    return { ok, lignes: [[ok, ok ? (D ? `Exact : à ${d.L} dB, la durée repère est de ${D}, pour ${M.formatDuree(d.t)} d’exposition.` : `Exact : ${d.L} dB est sous le repère de 85 dB.`) : !reps.v ? 'Choisissez une réponse.' : D ? (reps.v === 'sous' ? `${d.L} dB n’est pas en dessous de 85 dB : il faut donc regarder la durée.` : `Lisez la barre de ${d.L} dB, puis comparez sa durée à ${M.formatDuree(d.t)}.`) : 'Comparez d’abord le niveau à 85 dB.']] }; };
  const SITUATION = { concert: 'Marie assiste à un concert', casque: 'Noé écoute de la musique au casque', atelier: 'Un ouvrier travaille sans protection près d’une machine', salle: 'Une entraîneuse travaille dans une salle de sport bruyante' };
  const enonce = ({ type, d, reps }, { choix }) => type === 'classer' ? <>Touchez les quatre sons, du <strong>plus faible</strong> au <strong>plus fort</strong>. Aidez-vous de l’échelle.
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{d.sons.map(id => { const k = (reps.ordre || []).indexOf(id); return <button key={id} type="button" disabled={k >= 0} onClick={() => setDefi(o => ({ ...o, verifie: false, reps: { ordre: [...ordreDe(o), id] } }))} style={{ ...stylePetitBouton(k >= 0, '#0369a1'), minHeight: 44, fontSize: 14.5 }}>{k >= 0 ? `${k + 1}. ` : ''}{M.son(id).court}</button>; })}
      {ordreDe({ reps }).length > 0 && <button type="button" onClick={() => setDefi(o => ({ ...o, verifie: false, reps: {} }))} style={{ ...stylePetitBouton(false, '#475569'), minHeight: 44 }}>Effacer</button>}</div></>
    : <>{SITUATION[d.contexte]}. Le niveau sonore est de <strong>{d.L}{NB}dB</strong> pendant <strong>{M.formatDuree(d.t)}</strong>, dans la journée. Cette exposition dépasse-t-elle les repères ?<div style={{ marginTop: 8 }}>{choix('v', VERDICTS)}</div></>;
  const indiceDefi = ({ type }) => type === 'classer' ? <>Lisez le niveau de chaque son, en dB : plus le nombre est grand, plus le son est fort.</> : <>D’abord, le niveau atteint-il 85{NB}dB ? Si oui, lisez la durée repère sur le graphique, puis comparez-la à la durée de l’exposition (1{NB}h = 60{NB}min).</>;
  const solution = ({ type, d }) => type === 'classer' ? <>Du plus faible au plus fort : <strong>{suite(d)}</strong>.</> : d.cas === 'sous' ? <>{d.L}{NB}dB est inférieur à 85{NB}dB : <strong>sous le repère</strong>. Moins fort reste toujours mieux.</>
    : <>À {d.L}{NB}dB, la durée repère est de {M.formatDuree(d.D)}. L’exposition dure {M.formatDuree(d.t)} : le repère <strong>{d.cas === 'dans' ? 'n’est pas dépassé' : 'est dépassé'}</strong>.</>;
  const sceneDefi = () => { if (!defi) return null; const { type, d } = defi, vu = (defi.verifie && evaluer(defi).ok) || defi.solution;
    if (type === 'classer') return <SceneEchelle ids={IDS_DEFI} etroit={etroit} numeros={Object.fromEntries((defi.solution ? d.ordre : ordreDe(defi)).map((id, k) => [id, k + 1]))}/>;
    return <SceneDurees etroit={etroit} cible={vu && d.cas !== 'sous' ? d.L : null} duree={d.t}/>; };

  const hypotheses = <ul style={{ ...ULS, margin: 0, fontSize: 13.5, color: KIT.txt }}>
    <li><strong>Niveaux de l’échelle : ordres de grandeur</strong>. Ils varient d’une dizaine de décibels selon les situations. Un vrai sonomètre tient aussi compte de la sensibilité de l’oreille, avec des dB(A).</li>
    <li><strong>Durées repères</strong> : 8{NB}h à 85{NB}dB(A) (valeur du Code du travail, INRS) ; 15{NB}min à 100{NB}dB (OMS). Ce sont des repères de prévention, pas une garantie : chaque oreille est différente, et moins fort est toujours mieux. Au-delà de 100{NB}dB, la simulation ne donne pas de durée.</li>
    <li><strong>Concert en plein air</strong> : enceintes identiques, au même endroit, sans mur ni sol qui renvoie le son. Le lien exact entre intensité et niveau n’est pas au programme de seconde.</li>
    <li><strong>Protections de Léa</strong> : 12{NB}dB de moins en s’éloignant et 15{NB}dB de moins avec des bouchons, valeurs choisies pour la simulation.</li>
    <li><strong>Mesures de la cantine</strong> : valeurs choisies pour la simulation. Un smartphone est moins fiable qu’un sonomètre, surtout pour les sons très faibles ou très forts.</li>
    <li><strong>En cas de sifflement ou de baisse d’audition</strong> après un concert, parlez-en vite à un médecin.</li></ul>;
  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/><StyleForces/><StyleNiveau/>
      <style>{`
        .ns3-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .ns3-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .ns3-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .ns3-ex { grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); } }
        .ns3-ex > *, .ns3-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Niveau sonore et dangers de l’exposition</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Mesurez la force d’un son en décibels, et apprenez à protéger vos oreilles.</div>
      {!enExplore && <div className="ns3-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : <div style={styleBoite}>{enDefi && defi && <VoletDefiGen SIM={SIM} titres={TITRES} defi={defi} setDefi={setDefi} changerType={lancer} evaluer={evaluer} enonce={enonce} solution={solution} indice={indiceDefi}/>}</div>}
        <div>{enGuide ? scenes() : sceneDefi()}</div>
      </div>}
      {enExplore && exploration()}
      {enExplore && <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
        {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>De 1 à 2{NB}m, puis de 2 à 4{NB}m, puis de 4 à 8{NB}m : de combien de décibels le niveau baisse-t-il à chaque fois ?</li>
          <li>Avec 10 enceintes, à quelle distance retrouve-t-on le niveau d’une seule enceinte à 1{NB}m ?</li>
          <li>À partir de quel endroit le concert n’est-il pas plus fort qu’une conversation ?</li>
          <li>Pour un concert de 3{NB}h à 100{NB}dB, quelle protection choisir ?</li></ul>)}
        {bloc('retenir', 'À retenir (idées clés)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}><li>Le niveau d’intensité sonore se mesure en décibels (dB), avec un sonomètre.</li><li>Deux sources identiques : + 3{NB}dB seulement. Dix sources : + 10{NB}dB.</li><li>Quand on s’éloigne, le niveau diminue.</li><li>Un son trop fort ou trop long peut provoquer fatigue auditive, acouphènes ou surdité.</li></ul>)}
      </div>}
      {(enExplore || enDefi || idx >= ETAPES.length - 1) && <div style={{ maxWidth: 1100, margin: '8px auto 0' }}>{bloc('hypo', 'Hypothèses de travail', hypotheses)}</div>}
    </div>);
}
