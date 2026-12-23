import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, BoutonsModes, lireNombre, proche, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg, StyleAnim } from "./exploAnim";
import { VoletDefiGen, Curseur } from "./elecCommun";
import { useHorloge, StyleForces } from "./Sti1ForcesScenes";
import * as M from "./sonEmission2gtModele";
import { SceneDiapason, SceneParticules, SceneCaisse, SceneCloche, SceneBanc, SceneCourse, SceneOrage, SceneTubes, StyleEmission } from "./SonEmission2gtScenes";
import { StyleSignal } from "./SignalSonore2gtScenes";
import { CarteVibration, CarteProche, CarteCaisse, CarteMilieu, CarteVitesse, CarteComparer, FormuleV, FormuleD } from "./SonEmission2gtFiches";

// ====================================================
//  SIM 191 — LE SON : ÉMISSION ET PROPAGATION (2GT, « Émission et perception d'un son »).
//  Capacités visées (jamais affichées à l'élève) : décrire l'émission d'un son par la mise en vibration d'un objet et l'intérêt d'une caisse de résonance ;
//  expliquer le rôle du milieu matériel ; citer une valeur approchée de la vitesse du son dans l'air et la comparer à d'autres vitesses ; mesurer cette vitesse.
//  Notations, par ordre d'apparition : d (m), Δt (ms, s), v (m/s). Période, fréquence, hauteur et niveau sonore : simulations 190 et 192.
//  Modèle et hypothèses : sonEmission2gtModele.js. Suite : 1G, sim 150 (célérité et retard).
// ====================================================
const NB = '\u00a0', SIM = 191, CLE = 'son-emission-2gt-guide-v2', nbf = M.nbf;
declarerDefis(SIM, [['mesure', 'Mesurer la vitesse du son'], ['prevoir', 'Prévoir une distance ou un retard']]);
const TITRES = { mesure: 'Mesurer v', prevoir: 'Prévoir d ou Δt' };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} }, ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const champCss = { minHeight: 44, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, width: '100%', display: 'block', marginTop: 3 };
const reduitMouvement = () => !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const AIRS = M.PALIERS_AIR, DEPART = { t0: null, doigt: false, pose: null, air: 0, tc: null, d: 1, clap: null, depart: null, eclair: null };
const DUREE_BANC = 2.6, DUREE_COURSE = 3;                                    // s d'animation pour 10 ms, pour 1 s
const depuis = (t, t0, duree) => (t0 === null ? 0 : reduitMouvement() ? 1 : Math.max(0, Math.min(1, (t - t0) / duree)));

export function SimulationSonEmission2gt() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const t = useHorloge(!enDefi, `${mode}-${guide.etape}`, 0.4), inst = Math.max(0.001, t);
  const [ouv, setOuv] = useState({});

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [m, setM] = useState({ etape: -1, ...DEPART });                      // ce que l'élève a fait à l'étape affichée
  const g = m.etape === guide.etape ? m : { etape: guide.etape, ...DEPART };
  const agir = f => setM(o => { const base = o.etape === guide.etape ? o : { etape: guide.etape, ...DEPART }; return { ...base, ...f(base) }; });
  const bruit15 = M.retardBanc(1.5);
  const ETAPES = [
    { id: 'frapper', titre: 'Faire naître un son',
      texte: <>Un <strong>diapason</strong> est une fourche en métal. Une petite balle est suspendue contre l’une de ses branches. Frappez-le avec le marteau : que font les branches, la balle et la personne ?</>,
      tache: { type: 'action', ok: enGuide && g.t0 !== null, label: '👆 Frapper pour moi', faire: () => agir(() => ({ t0: inst, doigt: false })), consigne: 'Touchez le marteau pour frapper le diapason.' } },
    { id: 'vibre', titre: 'La vibration',
      texte: <>Les branches font un va-et-vient très rapide : elles <strong>vibrent</strong>, et la balle rebondit. Posez maintenant un doigt sur le diapason et observez.</>,
      tache: { type: 'qcm', q: 'Pourquoi le son s’arrête-t-il ?', ordreFixe: true, bonne: 2,
        options: ['Le doigt absorbe tout l’air autour', 'Le métal a refroidi', 'Le diapason ne vibre plus'],
        expl: 'Le doigt bloque les branches. Sans vibration, il n’y a plus de son.', indice: 'Touchez le bouton « Poser un doigt » : que font alors les branches et la balle ?' } },
    { id: 'proche', titre: 'De proche en proche',
      retenirTitre: 'L’émission d’un son', retenir: <CarteVibration/>,
      texte: <>L’air est fait de <strong>particules</strong> minuscules. La membrane du haut-parleur pousse ses voisines, qui poussent les suivantes, jusqu’à l’oreille. Suivez des yeux la particule <strong>orange</strong>.</>,
      tache: { type: 'qcm', q: 'Que fait la particule orange ?', ordreFixe: true, bonne: 0,
        options: ['Elle va et vient sur place', 'Elle voyage jusqu’à l’oreille', 'Elle reste immobile'],
        expl: 'Elle va et vient autour de sa place de repos. C’est la vibration qui avance, pas l’air.', indice: 'Le trait pointillé marque sa place de repos. S’en éloigne-t-elle pour toujours ?' } },
    { id: 'poser', titre: 'Un son plus fort',
      retenirTitre: 'La propagation d’un son', retenir: <CarteProche/>,
      texte: <>Tenu à la main, un diapason s’entend à peine. Voici une boîte creuse en bois, ouverte d’un côté : une <strong>caisse de résonance</strong>, comme sur une guitare.</>,
      tache: { type: 'action', ok: enGuide && g.pose === true, label: '👆 Poser le diapason pour moi', faire: () => agir(() => ({ pose: true })), consigne: 'Touchez le diapason pour le poser sur la caisse, et regardez le son reçu.' } },
    { id: 'caisse', titre: 'Le rôle de la caisse',
      texte: <>Touchez le diapason pour le retirer, puis le reposer. Le diapason vibre de la même façon dans les deux cas, mais le son reçu change.</>,
      tache: { type: 'qcm', q: 'Pourquoi le son est-il plus fort avec la caisse ?', ordreFixe: true, bonne: 1,
        options: ['Le bois retient le son à l’intérieur', 'La caisse vibre aussi et pousse plus d’air', 'La caisse fait vibrer le diapason plus vite'],
        expl: 'Les branches sont fines : elles poussent peu d’air. Les grandes faces de la caisse vibrent à leur tour et en poussent beaucoup plus.', indice: 'Regardez le dessus de la caisse quand le diapason est posé. Quelle surface pousse l’air ?' } },
    { id: 'pomper', titre: 'Retirer l’air',
      retenirTitre: 'La caisse de résonance', retenir: <CarteCaisse/>,
      texte: <>Un réveil sonne sous une cloche en verre. À chaque coup, la <strong>pompe</strong> retire une partie de l’air. Quand il ne reste plus rien, on dit qu’on a fait le <strong>vide</strong>.</>,
      tache: { type: 'action', ok: enGuide && AIRS[g.air] === 0, label: '👆 Pomper pour moi', faire: () => agir(() => ({ air: AIRS.length - 1, tc: inst })), consigne: 'Touchez la pompe plusieurs fois, jusqu’au vide.' } },
    { id: 'vide', titre: 'Le son dans le vide',
      texte: <>Sans air, le réveil vibre toujours, mais on n’entend plus rien : aucune particule ne transmet la vibration. Dans l’espace, autour de la Lune, c’est aussi le vide.</>,
      tache: { type: 'qcm', q: 'Un marteau frappe un rocher sur la Lune. Un astronaute voisin…', ordreFixe: true, bonne: 2,
        options: ['l’entend mieux que sur Terre', 'l’entend, mais bien plus tard', 'n’entend rien à travers le vide'],
        expl: 'Le son a besoin d’un milieu matériel, comme l’air. Dans le vide, il ne se propage pas.', indice: 'Qu’entendait-on à l’extérieur quand il n’y avait plus d’air dans la cloche ?' } },
    { id: 'micros', titre: 'Deux micros pour une mesure',
      retenirTitre: 'Le milieu matériel', retenir: <CarteMilieu/>,
      texte: <>Le son met un peu de temps pour avancer. Deux planchettes claquent. Le son passe au <strong>micro 1</strong>, puis au <strong>micro 2</strong>. L’écran montre les deux signaux : leur décalage est le <strong>retard Δt</strong> («{NB}delta{NB}t{NB}»).</>,
      tache: { type: 'action', ok: enGuide && g.clap !== null && Math.abs(g.d - 1.5) < 0.01, label: '👆 Régler et claquer pour moi', faire: () => agir(() => ({ d: 1.5, clap: inst })), consigne: <>Placez le micro 2 à d = 1,50{NB}m, puis touchez les planchettes.</> } },
    { id: 'vitesse', titre: 'Calculer la vitesse du son',
      texte: <>Le son a parcouru la distance <strong>d = 1,50{NB}m</strong> pendant le retard <strong>Δt = {nbf(bruit15, 1)}{NB}ms = {nbf(bruit15 / 1000, 4)}{NB}s</strong>. Sa <strong>vitesse v</strong>, en mètres par seconde (m/s), est :<FormuleV/></>,
      tache: { type: 'num', carnet: false, q: 'Vitesse v du son dans l’air', unite: 'm/s', vrai: M.vitesse(1.5, bruit15 / 1000), tol: 0.02, affiche: v => M.nb(v, 2),
        calcul: () => ['d = 1,50 m et Δt = 0,0044 s.', 'v = frac(d|Δt) = frac(1,50|0,0044) ≈ 340 m/s.'],
        pieges: [[1.5 / bruit15, 'Vous avez utilisé Δt en millisecondes. Il faut Δt en secondes : 0,0044 s.'], [1.5 * 0.0044, 'Pour une vitesse, on divise la distance par la durée.'], [0.0044 / 1.5, 'La fraction est à l’envers : la distance est en haut, la durée en bas.']],
        expl: 'v = frac(1,50|0,0044) ≈ 340 m/s : c’est la valeur à connaître.', indice: 'À la calculatrice : 1,50 divisé par 0,0044. Gardez 3 chiffres au plus.' } },
    { id: 'comparer', titre: 'La course d’une seconde',
      retenirTitre: 'La vitesse du son', retenir: <CarteVitesse/>,
      texte: <>Tous partent en même temps. Après <strong>une seconde</strong>, le son a parcouru 340{NB}m. En km/h, on multiplie par 3,6 : <strong>340{NB}m/s</strong>, c’est environ <strong>1{'\u202f'}200{NB}km/h</strong>. Donnez le départ !</>,
      tache: { type: 'qcm', q: 'Un avion de ligne vole à 900 km/h. Va-t-il plus vite que le son\u00a0?', ordreFixe: true, bonne: 0,
        options: ['Non, il est un peu plus lent', 'Oui, car 900 est plus grand que 340', 'Non, rien ne va plus vite que le son'],
        expl: 'Dans la même unité : 900 km/h pour l’avion, environ 1\u00a0200\u00a0km/h pour le son. Certains avions de chasse, eux, dépassent le son.', indice: 'Comparez deux vitesses dans la même unité : prenez celle du son en km/h.' } },
    { id: 'orage', titre: 'Où est l’orage ?',
      retenirTitre: 'Le son et les autres vitesses', retenir: <CarteComparer/>,
      texte: <>La lumière de l’éclair arrive presque aussitôt. Le tonnerre, lui, arrive en retard. Touchez le nuage : le tonnerre est entendu <strong>Δt = 6,0{NB}s</strong> après l’éclair. Avec v = 340{NB}m/s :<FormuleD/></>,
      tache: { type: 'num', carnet: false, q: 'Distance d de l’orage', unite: 'm', vrai: 2040, tol: 0.03, affiche: v => M.nb(v, 2),
        calcul: () => ['v = 340 m/s et Δt = 6,0 s.', 'd = v × Δt = 340 × 6,0 = 2 040 m.', 'Avec 2 chiffres significatifs : 2 000 m, soit 2,0 km.'],
        pieges: [[340 / 6, 'Vous avez divisé. En 1 s, le son parcourt 340 m ; en 6 s, il en parcourt 6 fois plus.'], [2.04, 'Cette valeur est en kilomètres : la réponse est demandée en mètres.']],
        expl: 'd = 340 × 6,0 = 2 040 m : l’orage est à environ 2 km.', indice: 'Chaque seconde, le son parcourt 340 m. Combien en 6 secondes ?' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <>Un son naît d’une <strong>vibration</strong>. Une caisse de résonance le rend plus fort. Il avance de proche en proche dans un <strong>milieu matériel</strong>, jamais dans le vide, à environ <strong>340{NB}m/s</strong> dans l’air. À vous de faire vos propres mesures !</>, tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussie = !!(guide.reussies && guide.reussies[idx]);
  const pile = (...l) => <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>{l.map((x, k) => <div key={k}>{x}</div>)}</div>;
  const bout = (texte, f, a) => <div style={{ textAlign: 'center' }}><button type="button" onClick={f} style={{ ...styleBouton(true, a ? '#475569' : '#0369a1'), minHeight: 44 }}>{texte}</button></div>;
  const msBanc = (clap, fini) => (clap === null ? (fini ? 10 : null) : 10 * depuis(t, clap, DUREE_BANC));
  const scenes = () => {
    const com = { t, etroit };
    if (idE === 'frapper') return <SceneDiapason {...com} t0={g.t0 ?? (reussie ? 0 : null)} on={() => agir(() => ({ t0: inst }))} invite={g.t0 === null && !reussie}/>;
    if (idE === 'vibre') return pile(<SceneDiapason {...com} t0={g.t0 ?? 0} doigt={g.doigt} on={() => agir(() => ({ t0: inst, doigt: false }))}/>, bout(g.doigt ? 'Retirer le doigt et frapper de nouveau' : 'Poser un doigt', () => agir(o => ({ doigt: !o.doigt, t0: o.doigt ? inst : o.t0 })), g.doigt));
    if (idE === 'proche') return <SceneParticules {...com}/>;
    if (idE === 'poser' || idE === 'caisse') { const pose = g.pose ?? (idE === 'caisse' || reussie); return <SceneCaisse {...com} pose={pose} on={() => agir(() => ({ pose: !pose }))} invite={idE === 'poser' && !pose}/>; }
    if (idE === 'pomper') { const i = g.tc === null && reussie ? AIRS.length - 1 : g.air; return <SceneCloche {...com} air={AIRS[i]} tc={g.tc} on={() => agir(o => ({ air: Math.min(AIRS.length - 1, i + 1), tc: inst, d: o.d }))} invite={i === 0}/>; }
    if (idE === 'vide') return <SceneCloche {...com} air={0} tc={null}/>;
    if (idE === 'micros') { const d = g.clap === null && reussie ? 1.5 : g.d; return <SceneBanc etroit={etroit} d={d} dt={M.retardBanc(d)} ms={msBanc(g.clap, reussie)} on={v => agir(o => ({ d: v, clap: o.clap === null ? null : Math.min(o.clap, t - DUREE_BANC) }))} claquer={() => agir(() => ({ clap: inst }))} invite={reussie ? null : Math.abs(d - 1.5) > 0.01 ? 'micro' : g.clap === null ? 'clap' : null}/>; }
    if (idE === 'vitesse') return <SceneBanc etroit={etroit} d={1.5} dt={bruit15} ms={10} texte={`Δt = ${nbf(bruit15 / 1000, 4)}${NB}s`}/>;
    if (idE === 'comparer') return <SceneCourse etroit={etroit} p={g.depart === null ? (reussie ? 1 : 0) : depuis(t, g.depart, DUREE_COURSE)} on={() => agir(() => ({ depart: inst }))} invite={g.depart === null && !reussie}/>;
    if (idE === 'orage') return <SceneOrage etroit={etroit} s={g.eclair === null ? (reussie ? 99 : null) : reduitMouvement() ? 99 : t - g.eclair} lancer={() => agir(() => ({ eclair: inst }))} invite={g.eclair === null && !reussie} dTxt={reussie ? `2${'\u202f'}040${NB}m` : null}/>;
    return <SceneDiapason {...com} t0={0}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [x, setX] = useState({ exp: 'banc', d: 1, clap: null, pts: [], droite: false, air: 0, tc: null, km: 2, eclair: null, kmVu: false, D: 1000, avec: 'tous', coup: null, touche: false });
  const majX = f => setX(o => ({ ...o, touche: true, ...f }));
  const dtB = M.retardBanc(x.d), msX = msBanc(x.clap, false), finiB = msX !== null && msX >= 10, dejaNote = x.pts.some(p => p[0] === x.d);
  const select = (label, val, f, options) => <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>{label}<select value={val} onChange={ev => f(ev.target.value)} style={champCss}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const bloc = (k, titre, corps) => <div style={styleBoite}><Section titre={titre} ouvert={!!ouv[k]} onBascule={() => setOuv(o => ({ ...o, [k]: !o[k] }))}>{corps}</Section></div>;
  const phrase = c => <div style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center', lineHeight: 1.5 }}>{c}</div>;
  const graphe = () => { const X = v => 52 + v * 34, Y = v => 186 - v * 62; return <svg viewBox="0 0 340 236" role="img" aria-label={`Distance d en fonction du retard Δt : ${x.pts.length} mesure${x.pts.length > 1 ? 's' : ''}.`} style={{ width: '100%', maxWidth: 400, display: 'block', margin: '0 auto' }}>
    {[0, 2, 4, 6, 8].map(v => <g key={v}><path d={`M${X(v)},30 V186`} stroke="#cbd5e1"/><text x={X(v)} y="204" textAnchor="middle" fontSize="15" fill="#0f172a">{v}</text></g>)}{[0, 1, 2].map(v => <g key={v}><path d={`M52,${Y(v)} H330`} stroke="#cbd5e1"/><text x="44" y={Y(v) + 5} textAnchor="end" fontSize="15" fill="#0f172a">{v}</text></g>)}
    <path d="M52,24 V186 H334" fill="none" stroke="#0f172a" strokeWidth="2"/><text x="62" y="20" fontSize="15" fontWeight="800" fill="#c2410c">d (m)</text><text x="332" y="226" textAnchor="end" fontSize="15" fontWeight="800" fill="#6d28d9">Δt (ms)</text>
    {x.droite && x.pts.length > 1 && <path d={`M${X(0)},${Y(0)} L${X(7.35)},${Y(2.5)}`} stroke="#0369a1" strokeWidth="2.6"/>}{x.pts.map(([a, b]) => <path key={a} d={`M${X(b) - 6},${Y(a)} h12 m-6,-6 v12`} stroke="#dc2626" strokeWidth="3"/>)}</svg>; };
  const lanes = [M.milieu('acier'), M.milieu('eau'), M.milieu('air'), M.milieu('vide')].filter(l => x.avec === 'tous' || l.id === x.avec);
  const EXP = {
    banc: () => [<>
      <SceneBanc etroit={etroit} d={x.d} dt={dtB} ms={msX} on={v => majX({ d: v, clap: x.clap === null ? null : Math.min(x.clap, t - DUREE_BANC) })} claquer={() => majX({ clap: inst })} invite={x.touche ? null : 'clap'}/>
      {phrase('Claquez les planchettes, déplacez le micro 2 et notez plusieurs mesures.')}</>,
    <div key="b" style={{ ...styleBoite, display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <button type="button" disabled={!finiB || dejaNote} onClick={() => majX({ pts: [...x.pts, [x.d, dtB]] })} style={{ ...styleBouton(true, '#0369a1'), minHeight: 44, opacity: !finiB || dejaNote ? 0.5 : 1 }}>{dejaNote ? 'Mesure déjà notée' : 'Noter cette mesure'}</button>
      <div>{graphe()}</div>
      {x.pts.length > 1 ? <><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button type="button" aria-pressed={x.droite} onClick={() => majX({ droite: !x.droite })} style={{ ...styleBouton(false), minHeight: 44 }}>{x.droite ? 'Effacer la droite' : 'Tracer la droite'}</button><button type="button" onClick={() => majX({ pts: [], droite: false })} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Recommencer</button></div>
        <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{x.droite ? <>Les points sont alignés avec l’origine : d est proportionnelle à Δt. Le son avance à vitesse constante, <strong>environ 340{NB}m/s</strong>.</> : 'Comment les points sont-ils placés ?'}</div></>
        : <div style={{ fontSize: 14, color: KIT.txt2 }}>Notez au moins deux mesures, pour des distances différentes.</div>}</div>],
    orage: () => [<>
      <SceneOrage etroit={etroit} d={x.km} s={x.eclair === null ? null : reduitMouvement() ? 99 : t - x.eclair} on={v => majX({ km: v, eclair: null, kmVu: false })} invite={!x.touche} dTxt={x.kmVu ? `${nbf(x.km, 1)}${NB}km` : null}/>
      {phrase('Faites glisser le nuage, puis déclenchez l’éclair et attendez le tonnerre.')}</>,
    <div key="o" style={{ ...styleBoite, display: 'grid', gap: 12 }}>{bout('Déclencher l’éclair', () => majX({ eclair: inst, kmVu: false }))}
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>Lisez le retard Δt et calculez la distance :<FormuleD/>Une astuce : <strong>3 secondes</strong> de retard correspondent à environ <strong>1{NB}km</strong>.</div>
      <button type="button" onClick={() => majX({ kmVu: !x.kmVu })} style={{ ...styleBouton(false), minHeight: 44 }}>{x.kmVu ? 'Cacher la distance' : 'Vérifier mon calcul'}</button></div>],
    milieux: () => [<>
      <SceneTubes etroit={etroit} lanes={lanes} d={x.D} p={depuis(t, x.coup, 5)} dTxt={`${M.entier(x.D)}${NB}m`}/>
      {phrase('Donnez un coup au bout des tubes : où le son arrive-t-il en premier ?')}</>,
    <div key="m" style={{ ...styleBoite, display: 'grid', gap: 12 }}>{bout('Donner un coup', () => majX({ coup: inst }))}
      <Curseur nom="Longueur des tubes" val={x.D} min={200} max={3000} pas={100} set={v => majX({ D: v, coup: null })} fmt={v => M.entier(v)} unite=" m"/>
      {select('Tubes affichés', x.avec, v => majX({ avec: v, coup: null }), [['tous', 'tous les milieux'], ['acier', 'acier seulement'], ['eau', 'eau seulement'], ['air', 'air seulement'], ['vide', 'vide seulement']])}
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>Le son avance de proche en proche : il va plus vite dans l’eau que dans l’air, et encore plus vite dans l’acier. Seule la vitesse dans l’air est à connaître.</div></div>],
    cloche: () => [<>
      <SceneCloche etroit={etroit} t={t} air={AIRS[x.air]} tc={x.tc} on={() => majX({ air: Math.min(AIRS.length - 1, x.air + 1), tc: inst })} invite={!x.touche}/>
      {phrase('Touchez la pompe pour retirer l’air, coup après coup.')}</>,
    <div key="c" style={{ ...styleBoite, display: 'grid', gap: 12 }}>{bout('Laisser rentrer l’air', () => majX({ air: 0, tc: null }))}<div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{AIRS[x.air] ? 'La vibration du réveil passe dans l’air de la cloche, puis dans le verre, puis dans l’air de la pièce.' : 'Le réveil vibre toujours, mais il n’y a plus de matière autour de lui pour transmettre la vibration.'}</div></div>],
  };
  const exploration = () => { const [a, b] = EXP[x.exp](); return <>
    <div style={{ maxWidth: 1100, margin: '0 auto 12px' }}><Seg label="Expérience" valeur={x.exp} onChange={v => setX(o => ({ ...o, exp: v, touche: false }))} options={[['banc', 'mesurer la vitesse'], ['orage', 'l’orage'], ['milieux', 'air, eau, acier'], ['cloche', 'la cloche à vide']]}/></div>
    <div className="se3-ex"><div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>{a}</div><div>{b}</div></div></>; };

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null);
  const lancer = type => setDefi(o => { const prec = o && o.type === type ? o.d : null, d = type === 'mesure' ? M.tirerDefiMesure(prec) : M.tirerDefiPrevoir(prec); return { type, d, reps: {}, verifie: false, solution: false }; });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) lancer('mesure'); };
  const sec = v => `${M.nb(v, 2)}${NB}s`;
  const evaluer = ({ type, d, reps }) => { const v = lireNombre(reps.v), tol = type === 'mesure' ? d.tol : 0.06, ok = Number.isFinite(v) && proche(v, d.vrai, tol), pr = r => proche(v, r, 0.05); let txt;
    if (ok) txt = 'Réponse correcte.'; else if (!Number.isFinite(v)) txt = 'Entrez un nombre.';
    else if (type === 'mesure') txt = proche(v, d.nominal, 0.01) ? 'C’est la valeur habituelle, pas celle de cette mesure. Calculez avec d et Δt.' : pr(d.d * d.dt) ? 'Pour une vitesse, on divise la distance par la durée.' : pr(d.dt / d.d) ? 'La fraction est à l’envers : la distance est en haut.' : pr(d.vrai / 1000) ? 'Convertissez d en mètres avant de calculer.' : 'Reprenez v = frac(d|Δt), avec d en mètres et Δt en secondes.';
    else if (d.cas === 'orage') txt = pr(d.vrai * 1000) ? 'Cette valeur est en mètres : la réponse est demandée en kilomètres.' : pr(M.V_AIR / d.dt) || pr(d.dt / M.V_AIR) ? 'Ici, on multiplie la vitesse par la durée.' : 'Reprenez d = v × Δt, puis convertissez en kilomètres.';
    else txt = pr(d.dkm / M.V_AIR) || pr(d.vrai / 1000) ? 'Convertissez la distance en mètres avant de calculer.' : pr(d.dkm * 1000 * M.V_AIR) || pr(1 / d.vrai) ? 'La durée est la distance divisée par la vitesse.' : 'Reprenez Δt = frac(d|v), avec d en mètres.';
    return { ok, lignes: [[ok, txt]] }; };
  const enonce = ({ type, d }, { champ }) => type === 'mesure' ? <>Un son bref parcourt <strong>d = {M.longueur(d.d)}</strong> dans <strong>{M.milieu(d.mid).nom}</strong>. Il met <strong>Δt = {sec(d.dt)}</strong>. Quelle est sa vitesse, d’après cette mesure ?<div style={{ marginTop: 8 }}>Vitesse v. {champ('v', 'm/s')}</div></>
    : d.cas === 'orage' ? <>Le tonnerre arrive <strong>Δt = {sec(d.dt)}</strong> après l’éclair. Le son va à 340{NB}m/s. À quelle distance est l’orage ?<div style={{ marginTop: 8 }}>Distance d. {champ('v', 'km')}</div></>
      : <>Un feu d’artifice éclate à <strong>d = {nbf(d.dkm, 2)}{NB}km</strong>. Le son va à 340{NB}m/s. Combien de temps après la lumière entend-on le bruit ?<div style={{ marginTop: 8 }}>Retard Δt. {champ('v', 's')}</div></>;
  const indiceDefi = ({ type, d }) => type === 'mesure' ? <>{avecIndices('v = frac(d|Δt)')} avec d en mètres (1{NB}km = 1{'\u202f'}000{NB}m) et Δt en secondes.</> : d.cas === 'orage' ? <>d = v × Δt donne une distance en mètres. Il reste à la convertir : 1{'\u202f'}000{NB}m = 1{NB}km.</> : <>{avecIndices('Δt = frac(d|v)')} avec d en mètres : 1{NB}km = 1{'\u202f'}000{NB}m.</>;
  const solution = ({ type, d }) => type === 'mesure' ? <>{avecIndices(`v = frac(${M.entier(d.d)}|${M.nb(d.dt, 2)})`)} ≈ <strong>{M.nb(d.vrai, 2)}{NB}m/s</strong>.</> : d.cas === 'orage' ? <>d = 340 × {M.nb(d.dt, 2)} = {M.entier(340 * d.dt)}{NB}m, soit environ <strong>{M.nb(d.vrai, 2)}{NB}km</strong>.</> : <>d = {M.entier(d.dkm * 1000)}{NB}m. {avecIndices(`Δt = frac(${M.entier(d.dkm * 1000)}|340)`)} ≈ <strong>{sec(d.vrai)}</strong>.</>;
  const sceneDefi = () => { if (!defi) return null; const { type, d } = defi;
    if (type === 'mesure') return <SceneTubes etroit={etroit} lanes={[{ ...M.milieu(d.mid), v: d.vrai, dtTxt: sec(d.dt) }]} d={d.d} p={0.55} dTxt={M.longueur(d.d)}/>;
    return <SceneOrage etroit={etroit} fixe feu={d.cas === 'feu'} dtTxt={d.cas === 'orage' ? sec(d.dt) : '?'} dTxt={d.cas === 'feu' ? `${nbf(d.dkm, 2)}${NB}km` : null}/>; };

  const hypotheses = <ul style={{ ...ULS, margin: 0, fontSize: 13.5, color: KIT.txt }}>
    <li><strong>340{NB}m/s</strong> : valeur arrondie, valable dans l’air vers 20{NB}°C. Le son va un peu plus vite dans l’air chaud.</li>
    <li><strong>Vitesse constante, en ligne droite, sans vent ni écho.</strong></li>
    <li><strong>Eau et acier</strong> : 1{'\u202f'}500{NB}m/s et 5{'\u202f'}000{NB}m/s sont des ordres de grandeur.</li>
    <li><strong>Cloche à vide</strong> : une vraie pompe laisse un peu d’air, et le son passe aussi par le socle. On entend donc encore un son très faible.</li>
    <li><strong>Lumière</strong> : elle met moins de 0,00002{NB}s pour parcourir 5{NB}km. On la suppose instantanée.</li>
    <li><strong>Mouvements dessinés</strong> : vibrations agrandies et très ralenties, particules grossies et peu nombreuses.</li>
    <li><strong>Mesures</strong> : elles sont simulées. Sur le banc, Δt est lu à 0,1{NB}ms près.</li></ul>;
  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défis</button></span>;

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim/><StyleForces/><StyleSignal/><StyleEmission/>
      <style>{`
        .se3-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .se3-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } }
        .se3-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .se3-ex { grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr); } }
        .se3-ex > *, .se3-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Le son : émission et propagation</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>D’où vient un son, comment arrive-t-il jusqu’à l’oreille, et à quelle vitesse ?</div>
      {!enExplore && <div className="se3-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : <div style={styleBoite}>{enDefi && defi && <VoletDefiGen SIM={SIM} titres={TITRES} defi={defi} setDefi={setDefi} changerType={lancer} evaluer={evaluer} enonce={enonce} solution={solution} indice={indiceDefi}/>}</div>}
        <div>{enGuide ? scenes() : sceneDefi()}</div>
      </div>}
      {enExplore && exploration()}
      {enExplore && <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
        {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
          <li>Sur le banc, doublez la distance entre les micros : que devient le retard ?</li>
          <li>Pourquoi vaut-il mieux éloigner les micros pour mesurer la vitesse du son ?</li>
          <li>Placez l’orage à une distance de votre choix : retrouvez-la avec le retard du tonnerre.</li>
          <li>Pourquoi peut-on entendre un train arriver plus tôt par le rail que par l’air ?</li>
          <li>Sous la cloche, le réveil s’arrête-t-il quand on retire l’air ?</li></ul>)}
        {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Un son naît d’une vibration et avance de proche en proche dans un milieu matériel, pas dans le vide.</li><li>Une caisse de résonance rend le son plus fort.</li><li>Dans l’air, le son va à environ 340{NB}m/s, soit 1{'\u202f'}200{NB}km/h.</li></ul><FormuleV/></div>)}
      </div>}
      {(enExplore || enDefi || idx >= ETAPES.length - 1) && <div style={{ maxWidth: 1100, margin: '8px auto 0' }}>{bloc('hypo', 'Hypothèses de travail', hypotheses)}</div>}
    </div>);
}
