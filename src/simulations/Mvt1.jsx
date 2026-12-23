import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect, useRef } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, Curseur, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./mvt1Modele";
import { Piste, PisteVivante, ChronoVivant, Graphe, COUL, CarteReferentiel, CarteVitesse, CarteAcceleration, CarteEuler } from "./Mvt1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 425 — « Décrire un mouvement rectiligne : vitesse, accélération, méthode d'Euler » (première STL, PCM, Mouvements et interactions).
//  Parcours 1 « Des positions à la vitesse et à l'accélération » : référentiel, vitesse moyenne (chronophotographie), ordre de grandeur, vitesse à une date (tangente), accélération, freinage.
//  Parcours 2 « Méthode d'Euler » : des vitesses aux positions par incréments de temps, influence du pas.
//  Capacités visées (jamais affichées) : partie « Mouvements » du programme de PCM de 1STL (annexe 3). Notions de la séquence 6 du Moodle PCM 1STL
//  de Montpellier, sans ses situations ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
// Pas Δt au choix parmi des valeurs qui divisent 3 s et 4 s : le calcul d'Euler tombe exactement sur la date annoncée (x(4,0 s), arrêt à 3,0 s).
const PAS_DT = [1, 0.5, 0.2, 0.1];
function PasDt({ valeur, onChange }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 13.5, color: KIT.txt2, fontWeight: 700, marginBottom: 4 }}>Pas Δt</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{PAS_DT.map(v => <button key={v} type="button" onClick={() => onChange(v)} style={stylePetitBouton(Math.abs(valeur - v) < 1e-9, '#ea580c')}>{String(v).replace('.', ',')}{NB}s</button>)}</div>
    </div>);
}
const SIM_ID = 425, CLES = ['mvt1-guide-p1', 'mvt1-guide-p2'];
declarerDefis(SIM_ID, [['chrono', 'Vitesse sur une chronophotographie'], ['euler', 'Positions par la méthode d’Euler']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const MC = M.mouvement(), CH = M.chrono(MC), MD = M.mouvement(M.PROFILS.demarre), CHD = M.chrono(MD);
const LOIS = { demarre: { nom: 'démarrage : v(t) = 1,5 × t', v: t => 1.5 * t, x: t => 0.75 * t * t, tEnd: 4, yMax: 12 }, freine: { nom: 'freinage : v(t) = 6,0 − 2,0 × t', v: t => Math.max(0, 6 - 2 * t), x: t => 6 * t - t * t, tEnd: 3, yMax: 10 } };
const reduit = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- exploration ----------
const xMax2 = L => Math.max(10, Math.ceil(L.x(L.tEnd) / 5) * 5);
function Exploration() {
  const [ong, setOng] = useState('mouv'), [prof, setProf] = useState('complet'), [t, setT] = useState(0), [joue, setJoue] = useState(false), [vec, setVec] = useState(true);
  const [loi, setLoi] = useState('demarre'), [dt, setDt] = useState(1), [np, setNp] = useState(0), [auto, setAuto] = useState(false);
  const m = M.mouvement(M.PROFILS[prof]), tt = Math.min(t, m.tFin), ch = M.chrono(m).filter(([ti]) => ti <= tt + 1e-9), xMax = Math.max(10, Math.ceil(m.x(m.tFin) / 10) * 10);
  const ref = useRef(null);
  useEffect(() => {
    if (!joue) return undefined;
    let dernier = null;
    const pas = now => { if (dernier != null) setT(v => { const nv = v + (now - dernier) / 1000; if (nv >= m.tFin) { setJoue(false); return m.tFin; } return nv; }); dernier = now; ref.current = requestAnimationFrame(pas); };
    ref.current = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(ref.current);
  }, [joue, m.tFin]);
  const L = LOIS[loi], eu = M.euler(L.v, dt, L.tEnd), xE = eu[eu.length - 1][1], xV = L.x(L.tEnd);
  const nMax = eu.length - 1, n = Math.min(np, nMax), [tn, xn] = eu[n];
  useEffect(() => {
    if (!auto || n >= nMax) return undefined;
    const id = setTimeout(() => setNp(n + 1), Math.max(120, 3000 / nMax));
    return () => clearTimeout(id);
  }, [auto, n, nMax]);
  return (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }} role="tablist">{[['mouv', 'Mouvement et graphiques'], ['euler', 'Méthode d’Euler']].map(([k, l]) => <button key={k} role="tab" aria-selected={ong === k} onClick={() => setOng(k)} style={stylePetitBouton(ong === k, BLEU)}>{l}</button>)}</div>
      {ong === 'mouv' && <div className="mvt1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>
          <Piste m={m} pts={ch} t={tt} xMax={xMax} vec={vec} onT={v => { setJoue(false); setT(v); }} />
          <Chips items={[['t (s)', nb(tt, 1), '#334155'], ['x (m)', nb(m.x(tt), 1), COUL.bleu], ['v (m/s)', nb(m.v(tt), 1), COUL.vert], ['a (m/s²)', nb(m.a(tt), 1), COUL.orange]]} />
          <Graphe fn={m.x} pts={ch} tMax={Math.ceil(m.tFin)} yMax={xMax} yPas={xMax > 30 ? 10 : 5} curseur={tt} label="Position x en fonction du temps." />
          <Graphe fn={m.v} tMax={Math.ceil(m.tFin)} yMax={8} yPas={2} yNom="v (m/s)" curseur={tt} label="Vitesse en fonction du temps." />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Mouvement" valeur={prof} onChange={v => { setProf(v); setT(0); setJoue(false); }} options={Object.entries(M.PROFILS).map(([k, p]) => [k, p.nom])} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button onClick={() => { if (tt >= m.tFin) setT(0); setJoue(j => !j); }} style={styleBouton(true, '#15803d')}>{joue ? '⏸ Pause' : '▶ Lancer'}</button>
            <button onClick={() => { setT(0); setJoue(false); }} style={styleBouton(false)}>⟲ Rejouer</button>
            <button onClick={() => setVec(v => !v)} aria-pressed={vec} style={stylePetitBouton(vec, COUL.orange)}>Vecteurs</button>
          </div>
          <Curseur nom="Date t" valeur={tt} onChange={v => { setJoue(false); setT(v); }} min={0} max={m.tFin} pas={0.1} unite={`${NB}s`} decimales={1} couleur="#ea580c" />
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Faites avancer la trottinette avec le doigt. Les points bleus sont ses positions toutes les 0,50{NB}s. {reduit() ? 'Animation réduite : utilisez le curseur.' : ''}</div>
        </div></div>}
      {ong === 'euler' && <div className="mvt1-ex">
        <div style={{ ...styleBoite, padding: 6 }}>
          <Piste m={{ x: L.x, v: L.v, a: () => 0, tFin: L.tEnd }} t={tn} fantome={xn} xMax={xMax2(L)} label={`Après ${n} pas : trottinette réelle à ${nb(L.x(tn), 2)} mètres, trottinette calculée par Euler (orange) à ${nb(xn, 2)} mètres.`} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', margin: '6px 0' }}>
            <button onClick={() => { setAuto(false); setNp(n >= nMax ? 0 : n + 1); }} style={styleBouton(true, '#ea580c')}>{n >= nMax ? '↺ Recommencer' : 'Un pas ▶'}</button>
            <button onClick={() => { if (n >= nMax) setNp(0); setAuto(!(auto && n < nMax)); }} style={styleBouton(false)}>{auto && n < nMax ? '❚❚ Pause' : 'Tous les pas'}</button>
          </div>
          <div style={{ fontSize: 13.5, color: KIT.txt, textAlign: 'center', marginBottom: 6 }} aria-live="polite">t = {nb(tn, 1)} s · <strong style={{ color: COUL.bleu }}>réelle : {nb(L.x(tn), 2)} m</strong> · <strong style={{ color: '#c2410c' }}>Euler (transparente) : {nb(xn, 2)} m</strong>
            {n < nMax && <div style={{ color: KIT.txt2 }}>pas suivant : {nb(xn, 2)} + {nb(L.v(tn), 2)} × {nb(dt, 1)} = {nb(eu[n + 1][1], 2)} m</div>}</div>
          <Graphe fn={L.x} pts2={eu.slice(0, n + 1)} escalier tMax={L.tEnd} yMax={L.yMax} yPas={2} tPas={L.tEnd > 3 ? 1 : 0.5} label={`Position exacte (courbe violette) et positions calculées par la méthode d’Euler avec un pas de ${nb(dt, 2)} s (losanges orange).`} />
          <Chips items={[[`x exact à ${L.tEnd} s (m)`, nb(xV, 2), COUL.violet], ['x Euler (m)', nb(xE, 2), COUL.orange], ['écart (%)', nb(100 * Math.abs(xE - xV) / xV, 1), '#334155'], ['nombre de pas', String(eu.length - 1), '#334155']]} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Loi de vitesse" valeur={loi} onChange={v => { setLoi(v); setNp(0); setAuto(false); }} options={Object.entries(LOIS).map(([k, l]) => [k, l.nom])} />
          <PasDt valeur={dt} onChange={v => { setDt(v); setNp(0); setAuto(false); }} />
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>À chaque pas : x(t + Δt) ≈ x(t) + v(t) × Δt, avec la vitesse au début du pas.</div>
        </div></div>}
    </div>);
}

export function SimulationMvt1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('mvt1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [dtg, setDtg] = useState(1);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('chrono');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const okPas = dtg <= 0.2 + 1e-9, euG = M.euler(LOIS.demarre.v, dtg, 4);

  const ETAPES1 = [
    { id: 'ref', titre: 'Le référentiel',
      texte: <>Une trottinette électrique roule en ligne droite sur une piste cyclable. On étudie le mouvement d’un point de la trottinette, assimilé à un point matériel. Un mouvement se décrit toujours <strong>par rapport à un référentiel</strong> (un objet de référence muni d’un repère et d’une horloge).</>,
      tache: { type: 'qcm', q: 'Dans quel référentiel le casque du conducteur est-il immobile ?', ordreFixe: true, bonne: 1,
        options: ['Le référentiel terrestre (la piste)', 'Le référentiel de la trottinette', 'Tous les référentiels', 'Aucun : le casque bouge toujours'],
        expl: 'Le casque reste à la même place par rapport à la trottinette ; par rapport à la piste, il avance avec elle. Position et vitesse dépendent du référentiel.',
        indice: 'Par rapport à quoi le casque ne se déplace-t-il pas ?' } },
    { id: 'vmoy', titre: 'Une vitesse moyenne',
      retenirTitre: 'Référentiel', retenir: <><CarteReferentiel /><ul style={ULS}><li>Un mouvement se décrit dans un référentiel choisi.</li><li>Ici : le référentiel terrestre, axe Ox le long de la piste.</li></ul></>,
      texte: <>Dans le référentiel terrestre, on repère la trottinette sur un axe Ox le long de la piste. Une caméra relève sa position toutes les <strong>0,50{NB}s</strong> (ci-contre, images numérotées). Images 10 et 11 : x = 18,00{NB}m puis x = 21,00{NB}m.</>,
      tache: { type: 'num', q: 'Quelle est la vitesse moyenne entre les images 10 et 11 (en m/s) ?', unite: 'm/s', vrai: 6, tol: 0.02, cs: 2, carnet: 'v(moy) entre les images 10 et 11',
        calcul: () => ['Distance : 21,00 − 18,00 = 3,00 m ; durée : 0,50 s', 'v(moy) = frac(3,00|0,50) = 6,0 m/s'],
        pieges: [[3, 'C’est la distance : divisez-la par la durée 0,50 s.', 0.02], [1.5, 'On divise par la durée, on ne la multiplie pas.', 0.02], [21.6, 'Cette valeur est en km/h : la vitesse est demandée en m/s.', 0.02]],
        expl: 'v(moy) = 6,0 m/s.', indice: 'v(moy) = distance parcourue divisée par la durée.' } },
    { id: 'kmh', titre: 'Un ordre de grandeur',
      texte: <>Vitesse trouvée : 6,0{NB}m/s. Pour comparer : un piéton marche à environ 1,4{NB}m/s (5{NB}km/h) ; 1{NB}m/s = 3,6{NB}km/h.</>,
      tache: { type: 'num', q: 'Quelle est cette vitesse en km/h ?', unite: 'km/h', vrai: 21.6, tol: 0.02, cs: 2, carnet: 'v en km/h',
        calcul: () => ['6,0 m/s = 6,0 × 3,6 km/h', '= 22 km/h (vitesse habituelle d’une trottinette en ville)'],
        pieges: [[6 / 3.6, 'Pour passer des m/s aux km/h, on multiplie par 3,6.', 0.02], [6000, 'Une heure dure 3 600 s : multipliez par 3,6.', 0.02]],
        expl: '6,0 × 3,6 ≈ 22 km/h, environ quatre fois la vitesse d’un piéton.', indice: '1 m/s = 3,6 km/h.' } },
    { id: 'accel', titre: 'Au démarrage',
      texte: <>Regardez les premières images (0 à 8) : l’écart entre deux images successives change.</>,
      tache: { type: 'qcm', q: 'Comment évolue la vitesse pendant les premières images ?', ordreFixe: true, bonne: 3,
        options: ['Elle diminue : les points se resserrent', 'Elle reste constante : la durée entre images est fixe', 'On ne peut rien dire sans calcul', 'Elle augmente : les points s’écartent'],
        expl: 'À durée égale, la trottinette parcourt une distance de plus en plus grande : sa vitesse augmente, le mouvement est accéléré.',
        indice: 'Comparez les distances parcourues entre deux images successives.' } },
    { id: 'v2', titre: 'La vitesse à une date',
      texte: <>Sur le graphique x(t) du démarrage, la droite bleue (sécante) relie les points à 2,0{NB}s et 4,0{NB}s : sa pente est la vitesse moyenne, 4,5{NB}m/s. La droite rouge est la <strong>tangente</strong> à la courbe à t = 2,0{NB}s : elle passe par (1,0{NB}s ; 0{NB}m) et (3,0{NB}s ; 6,0{NB}m). La vitesse à la date t est le <strong>nombre dérivé</strong> v = dx/dt : la pente de la tangente.</>,
      tache: { type: 'num', q: 'Quelle est la vitesse à t = 2,0 s (en m/s) ?', unite: 'm/s', vrai: 3, tol: 0.03, cs: 2, carnet: 'v(2,0 s)',
        calcul: () => ['Pente de la tangente : frac(6,0 − 0|3,0 − 1,0)', 'v(2,0 s) = 3,0 m/s'],
        pieges: [[4.5, 'C’est la vitesse moyenne entre 2,0 et 4,0 s (sécante) : utilisez la tangente.', 0.03], [6, 'Divisez par la durée entre les deux points de la tangente : 2,0 s.', 0.03], [1 / 3, 'Pente = variation de x divisée par variation de t, pas l’inverse.', 0.05]],
        expl: 'v(2,0 s) = 3,0 m/s.', indice: 'Pente = (x₂ − x₁) divisé par (t₂ − t₁) avec les deux points de la tangente.' } },
    { id: 'dt', titre: 'Vitesse moyenne ou vitesse à une date ?',
      texte: <>Vitesse à 2,0{NB}s : 3,0{NB}m/s ; vitesse moyenne entre 2,0 et 4,0{NB}s : 4,5{NB}m/s.</>,
      tache: { type: 'qcm', q: 'Comment rapprocher la vitesse moyenne de la vitesse à t = 2,0 s ?', ordreFixe: true, bonne: 2,
        options: ['Prendre une durée Δt plus longue', 'Mesurer les positions en centimètres', 'Prendre une durée Δt plus courte', 'Faire la moyenne de toutes les vitesses'],
        expl: 'Plus Δt est petit, plus la sécante se rapproche de la tangente : la vitesse moyenne tend vers la vitesse à la date t (nombre dérivé).',
        indice: 'Que devient la droite bleue si le second point se rapproche du premier ?' } },
    { id: 'a', titre: 'L’accélération',
      retenirTitre: 'Vitesse', retenir: <><CarteVitesse /><ul style={ULS}><li>Vitesse moyenne : Δx divisé par Δt.</li><li>Vitesse à une date : v = dx/dt, pente de la tangente.</li></ul></>,
      texte: <>L’<strong>accélération</strong> mesure la variation de la vitesse : a = dv/dt, en m/s² (m·s⁻²). Pendant le démarrage, la vitesse passe de 0 à 6,0{NB}m/s en 4,0{NB}s, de façon régulière (graphique v(t) ci-contre).</>,
      tache: { type: 'num', q: 'Quelle est l’accélération pendant le démarrage (en m/s²) ?', unite: 'm/s²', vrai: 1.5, tol: 0.02, cs: 2, carnet: 'a au démarrage',
        calcul: () => ['v(t) est une droite : a est constante', 'a = frac(6,0 − 0|4,0) = 1,5 m/s²'],
        pieges: [[24, 'On divise la variation de vitesse par la durée.', 0.02], [6, 'Divisez par la durée 4,0 s.', 0.02], [4 / 6, 'Fraction renversée : a = Δv divisé par Δt.', 0.02]],
        expl: 'a = 1,5 m/s² : la vitesse augmente de 1,5 m/s chaque seconde.', indice: 'a = variation de vitesse divisée par la durée (pente de v(t)).' } },
    { id: 'frein', titre: 'Le freinage',
      texte: <>Après une phase à vitesse constante, la trottinette freine : sa vitesse passe régulièrement de 6,0{NB}m/s à 0 en 3,0{NB}s.</>,
      tache: { type: 'qcm', q: 'Que vaut l’accélération (coordonnée a sur l’axe Ox) et comment est orienté son vecteur ?', ordreFixe: true, bonne: 0,
        options: ['a = −2,0 m/s², vecteur opposé au mouvement', 'a = 2,0 m/s², vecteur dans le sens du mouvement', 'a = 0, car la trottinette ralentit', 'a = −6,0 m/s², vecteur vertical'],
        expl: 'a = (0 − 6,0) divisé par 3,0 = −2,0 m/s² : la vitesse diminue, le vecteur accélération est de sens opposé au vecteur vitesse. Ralentir est une accélération au sens de la physique.',
        indice: 'Calculez la pente de v(t) pendant le freinage ; quel est son signe ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Accélération', retenir: <><CarteAcceleration /><ul style={ULS}><li>a = dv/dt, en m/s² ; a constante : v(t) est une droite.</li><li>Ralentit : vecteur accélération opposé à la vitesse.</li></ul></>,
      texte: <>Vous savez choisir un référentiel, calculer une vitesse moyenne, relier vitesse et nombre dérivé, calculer une accélération et interpréter son signe. Parcours suivant : « 2. Méthode d’Euler ».</>, tache: null },
  ];
  const ETAPES2 = [
    { id: 'principe', titre: 'Des vitesses aux positions',
      texte: <>On connaît maintenant la <strong>loi de vitesse</strong> du démarrage : v(t) = 1,5 × t (v en m/s, t en s). Comment retrouver les positions ? Sur une durée Δt assez courte, la vitesse change peu.</>,
      tache: { type: 'qcm', q: 'Pendant une courte durée Δt, quelle distance parcourt approximativement la trottinette ?', ordreFixe: true, bonne: 1,
        options: ['v(t) divisé par Δt', 'v(t) × Δt', 'v(t) × Δt²', 'v(t) + Δt'],
        expl: 'Si la vitesse reste presque égale à v(t) pendant Δt, la distance parcourue vaut v(t) × Δt. D’où x(t + Δt) ≈ x(t) + v(t) × Δt : c’est la méthode d’Euler.',
        indice: 'Distance = vitesse × durée.' } },
    { id: 'pas1', titre: 'Premiers pas de calcul',
      texte: <>On part de x(0) = 0 et on prend un pas Δt = 1,0{NB}s. Vitesses de la loi : v(0) = 0 ; v(1,0{NB}s) = 1,5{NB}m/s. Pas 1 : x(1,0{NB}s) ≈ x(0) + v(0) × 1,0 = 0.</>,
      tache: { type: 'num', q: 'Que donne le pas 2 pour x(2,0 s) (en m) ?', unite: 'm', vrai: 1.5, tol: 0.02, cs: 2, carnet: 'x(2,0 s) par Euler',
        calcul: () => ['x(2,0 s) ≈ x(1,0 s) + v(1,0 s) × Δt', '= 0 + 1,5 × 1,0 = 1,5 m'],
        pieges: [[3, 'Utilisez la vitesse au début du pas, v(1,0 s) = 1,5 m/s, pas v(2,0 s).', 0.02], [0, 'Au pas 2, la vitesse n’est plus nulle.', 0.02]],
        expl: 'x(2,0 s) ≈ 1,5 m.', indice: 'x(2,0 s) ≈ x(1,0 s) + v(1,0 s) × Δt.' } },
    { id: 'x4', titre: 'Jusqu’à 4,0 s',
      texte: <>On continue : x(2,0{NB}s) ≈ 1,5{NB}m ; v(2,0{NB}s) = 3,0{NB}m/s ; v(3,0{NB}s) = 4,5{NB}m/s ; Δt = 1,0{NB}s.</>,
      tache: { type: 'num', q: 'Que donne la méthode d’Euler pour x(4,0 s) (en m) ?', unite: 'm', vrai: 9, tol: 0.02, cs: 2, carnet: 'x(4,0 s) par Euler, Δt = 1 s',
        calcul: () => ['x(3,0 s) ≈ 1,5 + 3,0 × 1,0 = 4,5 m', 'x(4,0 s) ≈ 4,5 + 4,5 × 1,0 = 9,0 m'],
        pieges: [[12, 'C’est la vraie position (parcours 1) : Euler avec Δt = 1,0 s donne moins.', 0.02], [15, 'Pour chaque pas, prenez la vitesse au début du pas.', 0.02], [4.5, 'Il reste un pas : de 3,0 s à 4,0 s.', 0.02]],
        expl: 'x(4,0 s) ≈ 9,0 m.', indice: 'Deux pas encore : à chaque fois, ajoutez v(début du pas) × 1,0 s.' } },
    { id: 'compare', titre: 'Comparer avec la mesure',
      texte: <>La chronophotographie du parcours 1 donne x(4,0{NB}s) = 12,0{NB}m. La méthode d’Euler (Δt = 1,0{NB}s) donne 9,0{NB}m.</>,
      tache: { type: 'qcm', q: 'Pourquoi la méthode d’Euler donne-t-elle ici une position trop petite ?', ordreFixe: true, bonne: 2,
        options: ['La caméra a mal mesuré les positions', 'La loi de vitesse donnée pour le démarrage est fausse', 'Chaque pas utilise la vitesse du début, plus faible', 'La méthode d’Euler oublie le dernier pas'],
        expl: 'Pendant chaque pas, la vitesse augmente, mais le calcul garde la vitesse du début du pas (la plus petite) : il sous-estime la distance.',
        indice: 'Pendant un pas, la vitesse réelle reste-t-elle égale à sa valeur de départ ?' } },
    { id: 'pas', titre: 'Réduire le pas',
      retenirTitre: 'Méthode d’Euler', retenir: <><CarteEuler /><ul style={ULS}><li>x(t + Δt) ≈ x(t) + v(t) × Δt, pas après pas.</li><li>Vitesse prise au début de chaque pas.</li></ul></>,
      texte: <>Réduisez le pas Δt à 0,2{NB}s ou moins et comparez la position calculée à 4,0{NB}s avec la vraie (12,0{NB}m).<div style={{ marginTop: 8 }}><PasDt valeur={dtg} onChange={setDtg} /></div></>,
      tache: { type: 'action', ok: okPas, consigne: okPas ? `✓ Avec Δt = ${nb(dtg, 1)} s : x(4,0 s) ≈ ${nb(euG[euG.length - 1][1], 2)} m, beaucoup plus proche de 12,0 m.` : `Avec Δt = ${nb(dtg, 1)} s : x(4,0 s) ≈ ${nb(euG[euG.length - 1][1], 2)} m. Réduisez encore le pas.`, attente: null } },
    { id: 'influence', titre: 'L’influence du pas',
      texte: <>Avec un pas plus petit, il faut plus de calculs (40 pas pour Δt = 0,1{NB}s au lieu de 4).</>,
      tache: { type: 'qcm', q: 'Que retenir sur le choix du pas Δt ?', ordreFixe: true, bonne: 3,
        options: ['Le pas ne change pas le résultat', 'Un grand pas donne toujours le résultat exact', 'Le pas doit être égal à 1 s', 'Un pas petit : plus précis, mais plus de calculs'],
        expl: 'Plus Δt est petit, plus l’approximation « vitesse constante pendant Δt » est juste : les positions calculées se rapprochent des vraies, au prix de nombreux calculs (tableur ou programme).',
        indice: 'Regardez l’écart pour Δt = 1,0 s puis 0,1 s.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Vous savez construire des positions approchées à partir d’une loi de vitesse et expliquer l’influence du pas. En exploration, comparez les mouvements et les pas ; en défi, mesurez une vitesse sur une chronophotographie ou appliquez la méthode d’Euler.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(() => (t === 'chrono' ? { genre: 'chrono', ...M.tirageChrono(), verifie: false, corr: false } : { genre: 'euler', ...M.tirageEuler(), verifie: false, corr: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>{ch}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'ref') return b(<PisteVivante key="ref" m={MC} xMax={50} />);
      if (idE === 'vmoy' || idE === 'kmh') return b(<ChronoVivant key="vmoy" m={MC} pts={CH} xMax={50} marque={[10, 11]} label="Chronophotographie : 23 positions de la trottinette toutes les 0,50 s ; les images 10 et 11 sont repérées en orange." />);
      if (idE === 'accel') return b(<ChronoVivant key="accel" m={MD} pts={CHD} xMax={12} label="Chronophotographie du démarrage : 9 positions toutes les 0,50 s, de plus en plus espacées." />);
      if (idE === 'v2' || idE === 'dt') return b(<Graphe fn={MD.x} pts={CHD} tMax={4} yMax={12} yPas={2} tPas={0.5} secante={[[2, 3], [4, 12]]} tangente={[[1, 0], [3.4, 7.2], [2, 3], [1, 0], [3, 6]]} label="Position x en fonction du temps au démarrage, avec une sécante bleue entre 2,0 et 4,0 s et la tangente rouge à 2,0 s passant par (1,0 s ; 0 m) et (3,0 s ; 6,0 m)." />);
      if (idE === 'a') return b(<Graphe fn={MD.v} tMax={4} yMax={8} yPas={2} tPas={0.5} yNom="v (m/s)" label="Vitesse en fonction du temps au démarrage : une droite de 0 à 6,0 m/s en 4,0 s." />);
      return b(<><Graphe fn={MC.v} tMax={11} yMax={8} yPas={2} yNom="v (m/s)" label="Vitesse en fonction du temps : montée de 0 à 6,0 m/s en 4,0 s, palier à 6,0 m/s jusqu’à 8,0 s, descente à 0 en 3,0 s." />{idE === 'bilan1' && <Piste m={MC} t={9.5} xMax={50} vec />}</>);
    }
    if (idE === 'principe') return b(<Graphe fn={LOIS.demarre.v} tMax={4} yMax={8} yPas={2} tPas={0.5} yNom="v (m/s)" label="Loi de vitesse du démarrage : v = 1,5 × t, une droite." />);
    if (idE === 'pas1' || idE === 'x4') return b(<Graphe fn={null} pts2={M.euler(LOIS.demarre.v, 1, idE === 'pas1' ? 1 : 2)} escalier tMax={4} yMax={12} yPas={2} tPas={0.5} label="Positions déjà calculées par la méthode d’Euler (losanges orange)." />);
    return b(<Graphe fn={LOIS.demarre.x} pts2={idE === 'pas' ? euG : M.euler(LOIS.demarre.v, 1, 4)} escalier tMax={4} yMax={12} yPas={2} tPas={0.5} label="Position exacte (courbe violette) et positions calculées par la méthode d’Euler (losanges orange)." />);
  }

  // ---------- défis ----------
  const verifier = () => {
    const dq = defi.genre === 'chrono' ? M.diagChrono(defi, lireNombre(defi.rep)) : M.diagEuler(defi, lireNombre(defi.rep));
    setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'chrono' ? noterA : noterB)(dq.ok);
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const ptsD = defi && defi.genre === 'chrono' ? M.pointsChrono(defi) : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['chrono', 'Chronophotographie'], ['euler', 'Méthode d’Euler']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'chrono' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : vitesse moyenne</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une trottinette est filmée toutes les <strong>{nb(defi.dt, 2)}{NB}s</strong>. Image {defi.i} : x = <strong>{nb(ptsD[defi.i][1], 2)}{NB}m</strong> ; image {defi.i + 1} : x = <strong>{nb(ptsD[defi.i + 1][1], 2)}{NB}m</strong>. Quelle est la vitesse moyenne entre ces deux images ?</div>
      <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}>v(moy) = <input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" aria-label="Vitesse moyenne en m/s" style={{ ...sel, width: 110 }} /> m/s</label>
      <IndiceDefi>v(moy) = (x₂ − x₁) divisé par la durée entre les deux images.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : méthode d’Euler</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Loi de vitesse : <strong>v(t) = {nb(defi.v0, 1)} + {nb(defi.a, 1)} × t</strong> (m/s). On part de x(0) = 0 avec un pas Δt = <strong>{nb(defi.dt, 1)}{NB}s</strong>. Que donne la méthode d’Euler pour x({nb(defi.n * defi.dt, 1)}{NB}s), après {defi.n} pas ?</div>
      <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}>x = <input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" aria-label="Position en mètres" style={{ ...sel, width: 110 }} /> m</label>
      <IndiceDefi>À chaque pas : x ← x + v(t) × Δt, avec t la date du début du pas (0, puis Δt, puis 2Δt).</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'chrono'
        ? <>v(moy) = ({nb(ptsD[defi.i + 1][1], 2)} − {nb(ptsD[defi.i][1], 2)}) divisé par {nb(defi.dt, 2)} = <strong>{nb(M.attenduChrono(defi), 2)}{NB}m/s</strong>.</>
        : <>{M.euler(t => defi.v0 + defi.a * t, defi.dt, defi.n * defi.dt).slice(1).map(([t, x], k) => <span key={k}>x({nb(t, 1)}{NB}s) ≈ {nb(x, 2)}{NB}m{k < defi.n - 1 ? ' ; ' : ''}</span>)} (vitesse au début de chaque pas).</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'chrono'
    ? <Piste m={M.mouvement({ v0: defi.v, phases: [[8 * defi.dt, defi.a]] })} pts={ptsD} xMax={Math.max(10, Math.ceil(ptsD[8][1] / 5) * 5)} marque={[defi.i, defi.i + 1]} numeros label={`Chronophotographie : 9 positions prises toutes les ${nb(defi.dt, 2)} s ; les images ${defi.i} et ${defi.i + 1} sont repérées en orange.`} />
    : <Graphe fn={t => defi.v0 + defi.a * t} tMax={defi.n * defi.dt} yMax={Math.ceil((defi.v0 + defi.a * defi.n * defi.dt) / 2) * 2 + 2} yPas={2} tPas={defi.dt} yNom="v (m/s)" label="Loi de vitesse du défi : une droite croissante." />);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Point matériel</strong> : la trottinette est réduite à un point ; mouvement rectiligne le long de l’axe Ox, étudié dans le <strong>référentiel terrestre</strong>.</li>
      <li><strong>Mouvement modèle</strong> : accélérations constantes par phases (1,5{NB}m/s² au démarrage, −2,0{NB}m/s² au freinage : c’est la coordonnée aₓ sur l’axe Ox, de valeur (norme) 2,0{NB}m/s²) ; valeurs plausibles mais inventées.</li>
      <li><strong>Mesures</strong> : positions arrondies au centimètre ; une vraie chronophotographie a une incertitude de quelques centimètres.</li>
      <li><strong>Méthode d’Euler</strong> : on suppose la vitesse constante pendant chaque pas, égale à sa valeur au début du pas ; l’erreur diminue quand le pas diminue.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Pendant le freinage, dans quel sens pointe le vecteur accélération ? Et pendant la phase à vitesse constante ?</li>
        <li>Quel pas Δt faut-il pour que l’écart d’Euler soit inférieur à 5 % ?</li>
        <li>Pour la loi de freinage, la méthode d’Euler surestime-t-elle ou sous-estime-t-elle la position ? Pourquoi ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Vitesse : v = dx/dt, pente de la tangente à x(t) ; vitesse moyenne : Δx divisé par Δt.</li>
        <li>Accélération : a = dv/dt (m/s²) ; constante si v(t) est une droite.</li>
        <li>Méthode d’Euler : x(t + Δt) ≈ x(t) + v(t) × Δt ; plus le pas est petit, plus c’est précis.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .mvt1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .mvt1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .mvt1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .mvt1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .mvt1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Décrire un mouvement rectiligne : vitesse, accélération, méthode d’Euler</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Choisir un <strong>référentiel</strong>, calculer une <strong>vitesse</strong> (moyenne ou à une date) et une <strong>accélération</strong>, puis retrouver les positions par la <strong>méthode d’Euler</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Vitesse et accélération'], [2, '2. Méthode d’Euler']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`mvt1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'chrono' ? suiviA : suiviB} /></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration />
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
