import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { LienArduino } from "./LienArduino";
import { useState, useEffect, useMemo } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, Curseur, IndiceDefi, indicesProfond, avecIndices, ORANGE_GUIDE, VoirSolution, BoiteSolution } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./regulBainModele";
import { BainScene, CourbesTemps, CarteStatique } from "./RegulBainScene";
import BoucleRegulation from "./regulationBoucle";
import { CarteProcedeStable, CartePointFonctionnement, CarteCriteres, CarteComparaison } from "./RegulBainSchemas";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 384 — « Régulation d'un bain chauffé : procédé stable, point de fonctionnement et critères de performance » (Terminale STL, SPCL, Systèmes et procédés).
//  Parcours 1 « Caractéristiques statiques » : procédé stable (T = Ta + G·Y), régulateur P, point de fonctionnement, écart statique, effet de Kp et d'une perturbation.
//  Parcours 2 « Performances d'une régulation » : échelon de consigne ou de perturbation, écart statique, temps de réponse à 5 %, dépassement ; TOR à un et à deux seuils, P, PI, effet de Ti.
//  Capacités visées (jamais affichées) : caractéristique statique d'un procédé stable ; régulation TOR (un et deux seuils), P, PI ; critères de performance
//  (précision, rapidité, stabilité) ; mesurer écart statique, temps de réponse à 5 %, premier dépassement ; point de fonctionnement ; effet de Kp et de Ti.
//  Situation propre au site (bain d'eau chauffé) : pas de château d'eau (traité dans les sims 5 et 6, procédé intégrateur).
// ====================================================
const BLEU = '#0e7490', NB = M.NB, nb = M.nbf;
const SIM_ID = 384, CLE_P1 = 'rgb-guide-p1', CLE_P2 = 'rgb-guide-p2';
declarerDefis(SIM_ID, [['pf', 'Point de fonctionnement'], ['pi', 'Régler le PI']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const G0 = M.gain(M.K_FERME);

// essais du parcours 2 (calculés une fois) : échelon de consigne 40 → 50 °C, pièce à 20 °C
const E = { c0: 40, c1: 50, Kp: 10 };
const RUN = (o) => { const sim = M.simuler({ ...E, duree: 3600, ...o }); return { sim, cr: M.criteres(sim, o.mode === 'pi' || o.c1 !== undefined ? (o.c1 ?? E.c1) : E.c1) }; };
const RUNS = { p: RUN({ mode: 'p' }), tor1: RUN({ mode: 'tor', bas: 50, haut: 50 }), tor2: RUN({ mode: 'tor', bas: 49, haut: 51 }), pi400: RUN({ mode: 'pi', Ti: 400 }), pi150: RUN({ mode: 'pi', Ti: 150 }), pi2000: RUN({ mode: 'pi', Ti: 2000 }) };
const PERT = { p: RUN({ mode: 'p', c0: 50, c1: 50, Ta0: 20, Ta1: 10 }), pi: RUN({ mode: 'pi', c0: 50, c1: 50, Ta0: 20, Ta1: 10, Ti: 400 }) };

// lecture d'un essai : temps simulé (1 h en ~12 s)
function useLecture(duree, cle) {
  const [etat, setEtat] = useState({ t: 0, joue: false, cle });
  const t = etat.cle === cle ? etat.t : 0, joue = etat.cle === cle && etat.joue;
  useEffect(() => {
    if (!joue) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min((now - der) / 1000, 0.05); der = now; setEtat(e => { const nt = Math.min(duree, e.t + dt * duree / 12); return { ...e, t: nt, joue: nt < duree }; }); raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [joue, duree]);
  return { t, joue, fini: t >= duree - 1e-9, lancer: () => setEtat({ t: reduitMouvement() ? duree : 0, joue: !reduitMouvement(), cle }), pause: () => setEtat(e => ({ ...e, joue: false })), reprendre: () => setEtat(e => ({ ...e, joue: true })), setT: v => setEtat({ t: v, joue: false, cle }) };
}
function Lecture({ L, duree, libelle = 'Lancer l’essai' }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '6px 4px' }}>
      {L.joue ? <button onClick={L.pause} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
        : <button onClick={L.t > 0 && !L.fini ? L.reprendre : L.lancer} style={styleBouton(true, BLEU)}>{L.fini ? '↻ Relancer' : L.t > 0 ? '▶ Reprendre' : `▶ ${libelle}`}</button>}
      <label style={{ flex: '1 1 160px', minWidth: 0 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Temps : {nb(L.t / 60, 1)} min sur {nb(duree / 60, 0)}</span>
        <input type="range" min={0} max={duree} step={5} value={L.t} onChange={ev => L.setT(Number(ev.target.value))} aria-label="Temps de l’essai" style={{ width: '100%', minHeight: 30 }}/>
      </label>
    </div>);
}
function Menu({ nom, valeur, onChange, options, aide }) {
  return (
    <label style={{ display: 'block', marginBottom: 8 }}>
      <span style={{ display: 'block', fontSize: 13.5, color: KIT.txt2, fontWeight: 700, marginBottom: 3 }}>{nom}</span>
      <select value={valeur} onChange={e => onChange(e.target.value)} style={{ width: '100%', minHeight: 42, fontSize: 14.5, padding: '6px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 8, background: 'white', color: KIT.txt }}>
        {options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      {aide && <span style={{ display: 'block', fontSize: 12.5, color: KIT.txt2, marginTop: 2 }}>{aide}</span>}
    </label>);
}
const Puces = ({ items }) => <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '6px 4px' }}>{items.map(([a, b, c]) => <span key={a} style={{ fontSize: 13.5, border: `1.5px solid ${c}`, borderRadius: 10, padding: '3px 9px', color: KIT.txt, background: 'white' }}>{a} : <strong style={{ color: c }}>{b}</strong></span>)}</div>;
const imageA = (sim, t) => sim.images[Math.max(0, Math.min(sim.images.length - 1, Math.round(t / 5)))];

// ---------- scène d'un essai temporel (parcours 2 et exploration) ----------
function EssaiTemps({ run, Ta = 20, k = M.K_FERME, mode, c1, c0, duree = 3600, bande = false, montrePuces = [], cle, libelle, onVu }) {
  const L = useLecture(duree, cle);
  useEffect(() => { if (L.fini && onVu) onVu(); }, [L.fini]); // eslint-disable-line react-hooks/exhaustive-deps
  const f = imageA(run.sim, L.t);
  const cr = run.cr, demi = Math.abs(cr.saut) * 0.05;
  return (
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <BainScene T={f.T} m={f.m} Y={f.Y} Ta={Ta} k={k} mode={mode} c={c1}/>
        <Lecture L={L} duree={duree} libelle={libelle}/>
      </div>
      <div style={{ ...styleBoite, padding: 6 }}>
        <CourbesTemps images={run.sim.images} tCur={L.t} duree={duree} c1={c1} c0={c0} bande={bande && L.fini ? { Tf: cr.Tf, demi } : null} tmin={mode === 'tor' || c1 > 45 ? Math.max(5, Math.floor(Math.min(c0 ?? c1, c1) / 5) * 5 - 5) : 30} tmax={Math.ceil((Math.max(c1, c0 ?? c1) + 6) / 5) * 5}/>
        <div style={{ fontSize: 13.5, color: KIT.txt, margin: '4px 6px', fontFamily: 'monospace' }}>t = {nb(f.t / 60, 1)} min · eau {nb(f.T, 2)}{NB}°C · mesure {nb(f.m, 2)}{NB}°C · Y = {nb(f.Y, 0)}{NB}%</div>
        {L.fini && montrePuces.length > 0 && <Puces items={montrePuces}/>}
      </div>
    </div>);
}

// ---------- défis : tirages ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
function tirageDefiPF() {
  const Ta = tire([10, 15, 20, 25]), c = tire([40, 45, 50, 55]), Kp = tire([5, 8, 10, 20]);
  const pf = M.pointPF({ c, Kp, Ta, k: M.K_FERME });
  return { genre: 'pf', Ta, c, Kp, pf, reps: {}, verifie: false, solution: false };
}
function tirageDefiPI() {
  for (let i = 0; i < 60; i++) {
    const maxD = tire([3, 5, 8]), maxT = tire([10, 12, 14]);
    const ok = []; for (let Ti = 100; Ti <= 2000; Ti += 50) { const r = M.criteres(M.simuler({ mode: 'pi', c0: 40, c1: 50, Kp: 10, Ti, duree: 3600 })); if (Math.abs(r.ES) < 0.1 && r.D1 <= maxD && r.t5 != null && r.t5 / 60 <= maxT) ok.push(Ti); }
    if (ok.length >= 2) return { genre: 'pi', maxD, maxT, Ti: 800, valide: null, solution: false, exemple: ok[Math.floor(ok.length / 2)] };
  }
  return { genre: 'pi', maxD: 5, maxT: 12, Ti: 800, valide: null, solution: false, exemple: 450 };
}
const dansTol = (x, v) => isFinite(x) && Math.abs(x - v) <= Math.max(0.1, 0.03 * Math.abs(v));

export function SimulationRegulBain() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviPF, noterPF, vuePF] = useCompteurDefi(), [suiviPI, noterPI, vuePI] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('rgb-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [Yman, setYman] = useState(50), [Yrel, setYrel] = useState(40), [rel, setRel] = useState([]);
  const [Kp, setKp] = useState(10), [Ta, setTa] = useState(20), [repY, setRepY] = useState(40);
  const [vus, setVus] = useState({});
  const [pertMode, setPertMode] = useState('p');
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('pf');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false, boucle: false, regul: true, essai: false });
  const [ex, setEx] = useState({ mode: 'pi', c0: 40, c1: 50, Kp: 10, Ti: 400, h: 1, Ta0: 20, Ta1: 20, couvercle: 'ferme' });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const marquer = k => setVus(v => (v[k] ? v : { ...v, [k]: true }));

  const pf = M.pointPF({ c: 45, Kp, Ta, k: M.K_FERME });
  const pf10 = M.pointPF({ c: 45, Kp: 10, Ta: 20, k: M.K_FERME }), pf40 = M.pointPF({ c: 45, Kp: 40, Ta: 20, k: M.K_FERME }), pfT10 = M.pointPF({ c: 45, Kp: 10, Ta: 10, k: M.K_FERME });
  const PTS6 = [0, 20, 40, 60, 80, 100].map(Y => ({ Y, T: M.tEq(Y, 20, M.K_FERME) }));
  const tmaxPI150 = Math.max(...RUNS.pi150.sim.images.map(f => f.T));
  const R = RUNS, cp = R.p.cr, c4 = R.pi400.cr, c1 = R.pi150.cr, t1 = R.tor1.cr, t2 = R.tor2.cr;

  // ---------- parcours 1 ----------
  const ETAPES1 = [
    { id: 'bain', titre: 'Un bain d’eau à maintenir en température',
      texte: <>On veut garder 1{NB}L d’eau à une température voulue (une <strong>consigne</strong>) pour une réaction ou une culture. Une résistance chauffante de 200{NB}W, commandée de 0 à 100{NB}%, chauffe l’eau ; une sonde mesure sa température ; un régulateur calcule la commande. La pièce est à 20{NB}°C et le bain lui perd de la chaleur.</>,
      tache: { type: 'qcm', q: 'Quelle est la grandeur réglée ?', ordreFixe: true, bonne: 1, options: ['La puissance de la résistance', 'La température de l’eau', 'La température de la pièce'],
        expl: 'La grandeur réglée est celle que l’on veut maintenir à sa consigne : la température de l’eau.', indice: 'C’est la grandeur dont on veut maintenir la valeur voulue.' } },
    { id: 'perturbation', titre: 'Qui perturbe le bain ?',
      texte: <>La température de l’eau dépend de la commande de la résistance, mais aussi de la pièce : si elle se refroidit, l’eau perd plus de chaleur. Le schéma de la boucle montre maintenant les éléments qui la composent.</>,
      tache: { type: 'qcm', q: 'Quelle est la grandeur perturbatrice ?', ordreFixe: true, bonne: 0, options: ['La température de la pièce', 'La commande de la résistance', 'La température de l’eau'],
        expl: 'La température de la pièce agit sur le bain sans que le régulateur la décide : c’est la perturbation. La commande de la résistance est la grandeur réglante.', indice: 'Elle agit sur le procédé sans être commandée par le régulateur.' } },
    { id: 'stable', titre: 'Un procédé stable',
      texte: <>Pour étudier le <strong>procédé</strong> seul, on débranche le régulateur et on impose une commande fixe : <strong>Y = {Yman}{NB}%</strong> (réglable). Le bain part de 20{NB}°C. Lancez l’essai pendant 1 heure et observez la température de l’eau.</>,
      tache: { type: 'qcm', q: 'Que fait la température de l’eau ?', ordreFixe: true, bonne: 2, bloque: vus.stable ? null : 'Lancez d’abord l’essai et laissez-le défiler jusqu’à la fin.',
        options: ['Elle monte sans arrêt tant que la résistance chauffe', 'Elle monte, puis redescend vers 20 °C', 'Elle monte puis se stabilise à une valeur constante', 'Elle reste à 20 °C'],
        expl: 'Les pertes augmentent avec l’écart de température : elles finissent par égaler la puissance de chauffe, et la température se stabilise. Un tel procédé est dit stable (le réservoir des sims 5 et 6, lui, ne se stabilisait pas seul).', indice: 'Que deviennent les pertes quand l’eau est plus chaude que la pièce ?' } },
    { id: 'releve', titre: 'Relever la caractéristique statique',
      retenirTitre: 'À retenir : un procédé stable', retenir: <CarteProcedeStable/>,
      texte: <>La <strong>caractéristique statique</strong> d’un procédé stable donne la valeur de la grandeur réglée une fois stabilisée, pour chaque valeur de la commande. Choisissez une commande Y et notez le point (température atteinte après stabilisation). Notez au moins <strong>5 points</strong>, de 0 à 100{NB}%.</>,
      tache: { type: 'action', ok: rel.length >= 5, consigne: rel.length >= 5 ? '✓ Caractéristique relevée.' : `${rel.length} point(s) noté(s) : il en faut au moins 5.`, attente: rel.length >= 5 ? null : 'Choisissez Y puis « Noter le point ».' } },
    { id: 'forme', titre: 'L’allure de la caractéristique',
      texte: <>Voici le relevé du bain, pièce à 20{NB}°C : Y = 0{NB}% → 20{NB}°C ; Y = 20{NB}% → 30{NB}°C ; Y = 40{NB}% → 40{NB}°C ; Y = 60{NB}% → 50{NB}°C ; Y = 80{NB}% → 60{NB}°C ; Y = 100{NB}% → 70{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quelle est l’allure de cette caractéristique statique ?', ordreFixe: true, bonne: 0, options: ['Une droite croissante depuis 20 °C', 'Une droite horizontale à 20 °C', 'Une droite décroissante depuis 20 °C', 'Une courbe qui monte puis s’aplatit'],
        expl: 'La température stabilisée est Ta + G·Y : une droite croissante, qui part de la température de la pièce (20 °C) pour Y = 0.', indice: 'Comparez la température obtenue pour Y = 0 et pour Y = 100 %, puis regardez l’évolution intermédiaire.' } },
    { id: 'gain', titre: 'Le gain statique',
      texte: <>Le <strong>gain statique</strong> G du procédé est la pente de la caractéristique : G = <span style={{ whiteSpace: 'nowrap' }}>ΔT / ΔY</span>. D’après le relevé : Y = 20{NB}% → T = 30{NB}°C et Y = 80{NB}% → T = 60{NB}°C.</>,
      tache: { type: 'num', q: 'Gain statique G du procédé', unite: '°C/%', vrai: 0.5, tol: 0.02, affiche: v => nb(v, 2), cs: 2,
        calcul: () => ['G = frac(ΔT|ΔY) = frac(60 − 30|80 − 20) = frac(30|60) = 0,50 °C par % de commande.', 'Hypothèse : procédé linéaire (pertes proportionnelles à l’écart de température).'],
        pieges: [[2, 'Le rapport est à l’envers : G = frac(ΔT|ΔY).'], [30, 'C’est la variation ΔT : il faut la diviser par ΔY (60 %).']], expl: 'G = frac(30|60) = 0,50 °C/%.', indice: 'G = frac(T₂ − T₁|Y₂ − Y₁).' } },
    { id: 'ynec', titre: 'La commande nécessaire',
      texte: <>On rappelle : T = 20{NB}°C + G × Y, avec G = 0,50{NB}°C/%. On veut maintenir l’eau à <strong>45{NB}°C</strong> (la pièce reste à 20{NB}°C).</>,
      tache: { type: 'num', q: 'Commande Y nécessaire', unite: '%', vrai: 50, tol: 0.02, affiche: v => nb(v, 0), cs: 2,
        calcul: () => ['T = Ta + G × Y, donc Y = frac(T − Ta|G) = frac(45 − 20|0,50) = 50 %.'], pieges: [[25, 'Vous avez oublié de diviser par G : Y = frac(T − Ta|G).'], [(45 * 0.5) + 20, 'Il faut diviser l’écart T − Ta par G, pas le multiplier.']], expl: 'Y = frac(45 − 20|0,50) = 50 %.', indice: 'Isolez Y dans T = Ta + G × Y.' } },
    { id: 'regulateur', titre: 'Le régulateur proportionnel',
      texte: <>Le régulateur P calcule la commande d’après l’écart entre la consigne et la mesure : <strong>Y = K<sub>p</sub> × (consigne − mesure)</strong>, bornée de 0 à 100{NB}%. Ici K<sub>p</sub> = 10{NB}%/°C et la consigne est 45{NB}°C. La droite violette est sa caractéristique statique.</>,
      tache: { type: 'num', q: 'Commande Y quand la mesure vaut 43 °C', unite: '%', vrai: 20, tol: 0.02, affiche: v => nb(v, 0), cs: 2,
        calcul: () => ['Écart : 45 − 43 = 2 °C.', 'Y = Kp × écart = 10 × 2 = 20 %.'], pieges: [[2, 'C’est l’écart : multipliez-le par Kp.'], [0.2, 'Kp s’exprime en % par °C : Y = 10 × 2 = 20 %.']], expl: 'Y = 10 × (45 − 43) = 20 %.', indice: 'Y = Kp × (consigne − mesure).' } },
    { id: 'pf', titre: 'Le point de fonctionnement',
      texte: <>À l’équilibre, la commande donnée par le régulateur est celle dont le procédé a besoin : on est à l’<strong>intersection</strong> des deux caractéristiques, le <strong>point de fonctionnement</strong>. Déplacez le repère Y jusqu’à ce que les deux températures soient égales, puis lisez-les. Rappel : consigne 45{NB}°C, K<sub>p</sub> = 10{NB}%/°C, pièce à 20{NB}°C.</>,
      tache: { type: 'num', q: 'Température T de l’eau au point de fonctionnement', unite: '°C', vrai: pf10.T, tol: 0.01, affiche: v => nb(v, 1), cs: 3,
        bloque: Math.abs(Kp - 10) > 0.5 || Math.abs(Ta - 20) > 0.5 ? 'Rétablissez Kp = 10 %/°C et une pièce à 20 °C (boutons « Rétablir »).' : null,
        calcul: () => ['À l’équilibre : T = Ta + G·Y et Y = Kp (c − T).', `Donc T = frac(Ta + G × Kp × c|1 + G × Kp) = frac(20 + 0,50 × 10 × 45|1 + 0,50 × 10) = frac(245|6) = ${nb(pf10.T, 1)} °C.`, 'Hypothèses : procédé linéaire, capteur juste et sans retard à l’équilibre.'],
        pieges: [[45, 'C’est la consigne : l’eau ne l’atteint pas avec un régulateur P.'], [pf10.Y, 'C’est la commande Y au point de fonctionnement, en %. On demande la température.']], expl: `T = ${nb(pf10.T, 1)} °C : en dessous de la consigne.`, indice: 'Cherchez la valeur de Y pour laquelle le procédé et le régulateur donnent la même température.' } },
    { id: 'es', titre: 'L’écart statique',
      texte: <>La température d’équilibre est de {nb(pf10.T, 1)}{NB}°C pour une consigne de 45{NB}°C. La différence s’appelle l’<strong>écart statique</strong> ES.</>,
      tache: { type: 'num', q: 'Écart statique ES', unite: '°C', vrai: pf10.ES, tol: 0.04, affiche: v => nb(v, 2), cs: 2,
        calcul: () => [`ES = consigne − T = 45 − ${nb(pf10.T, 1)} = ${nb(pf10.ES, 1)} °C.`], pieges: [[pf10.T, 'C’est la température d’équilibre. ES = consigne − T.']], expl: `ES = 45 − ${nb(pf10.T, 2)} = ${nb(pf10.ES, 2)} °C.`, indice: 'ES = consigne − température d’équilibre.' } },
    { id: 'kp', titre: 'Augmenter le gain du régulateur',
      retenirTitre: 'À retenir : le point de fonctionnement', retenir: <CartePointFonctionnement/>,
      texte: <>Réglez K<sub>p</sub> = <strong>40{NB}%/°C</strong> (curseur) : la droite violette devient plus raide. Consigne 45{NB}°C, pièce à 20{NB}°C.</>,
      tache: { type: 'num', q: 'Écart statique ES avec Kp = 40 %/°C', unite: '°C', vrai: pf40.ES, tol: 0.06, affiche: v => nb(v, 2), cs: 2,
        bloque: Math.abs(Kp - 40) > 0.5 || Math.abs(Ta - 20) > 0.5 ? 'Réglez Kp = 40 %/°C avec une pièce à 20 °C.' : null,
        calcul: () => [`T = frac(20 + 0,50 × 40 × 45|1 + 0,50 × 40) = frac(920|21) = ${nb(pf40.T, 2)} °C.`, `ES = 45 − ${nb(pf40.T, 2)} = ${nb(pf40.ES, 2)} °C : il a diminué, sans s’annuler.`],
        pieges: [[pf10.ES, 'C’est l’écart avec Kp = 10 %/°C. Refaites avec Kp = 40.']], expl: `ES = ${nb(pf40.ES, 2)} °C : plus petit qu’avec Kp = 10, mais non nul.`, indice: 'Même démarche : cherchez l’intersection pour la nouvelle droite violette.' } },
    { id: 'perturbation2', titre: 'Une perturbation déplace le point',
      texte: <>On remet K<sub>p</sub> = 10{NB}%/°C. La pièce se refroidit : elle passe à <strong>10{NB}°C</strong> (curseur « pièce »). La droite bleue du procédé se déplace.</>,
      tache: { type: 'num', q: 'Température T au nouveau point de fonctionnement', unite: '°C', vrai: pfT10.T, tol: 0.01, affiche: v => nb(v, 1), cs: 3,
        bloque: Math.abs(Kp - 10) > 0.5 || Math.abs(Ta - 10) > 0.5 ? 'Réglez Kp = 10 %/°C et une pièce à 10 °C.' : null,
        calcul: () => [`T = frac(Ta + G × Kp × c|1 + G × Kp) = frac(10 + 0,50 × 10 × 45|6) = frac(235|6) = ${nb(pfT10.T, 1)} °C.`, `La perturbation éloigne encore l’eau de la consigne : ES = ${nb(pfT10.ES, 1)} °C.`],
        pieges: [[pf10.T, 'C’est la température avec la pièce à 20 °C. Refaites avec Ta = 10 °C.']], expl: `T = ${nb(pfT10.T, 1)} °C : une régulation P ne compense pas complètement la perturbation.`, indice: 'La caractéristique du procédé devient T = 10 + G × Y.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez décrire la caractéristique statique d’un procédé stable, trouver le point de fonctionnement d’une régulation P, calculer l’écart statique et expliquer l’effet de K<sub>p</sub> et d’une perturbation. Parcours suivant : « 2. Performances d’une régulation » (rapidité, dépassement, PI).</>,
      tache: null },
  ];

  // ---------- parcours 2 ----------
  const ETAPES2 = [
    { id: 'essai', titre: 'Un échelon de consigne',
      texte: <>Le bain est stabilisé sous régulation P (K<sub>p</sub> = 10{NB}%/°C) pour une consigne de 40{NB}°C : il est à 36,7{NB}°C. À t = 0, on passe la consigne à <strong>50{NB}°C</strong> (un <strong>échelon de consigne</strong>) et on regarde la réponse. Lancez l’essai jusqu’à la fin.</>,
      tache: { type: 'action', ok: !!vus.essai, consigne: vus.essai ? '✓ Réponse observée.' : 'Lancez l’essai et laissez-le défiler jusqu’à la fin.', attente: vus.essai ? null : 'Bouton « Lancer l’essai ».' } },
    { id: 'es', titre: 'La précision : l’écart statique',
      texte: <>Une fois la température stabilisée (à {nb(cp.Tf, 1)}{NB}°C), on la compare à la consigne de 50{NB}°C.</>,
      tache: { type: 'num', q: 'Écart statique ES', unite: '°C', vrai: cp.ES, tol: 0.03, affiche: v => nb(v, 1), cs: 2,
        calcul: () => [`ES = consigne − valeur stabilisée = 50 − ${nb(cp.Tf, 1)} = ${nb(cp.ES, 1)} °C.`], pieges: [[cp.Tf, 'C’est la température stabilisée. ES = consigne − température stabilisée.']], expl: `ES = 50 − ${nb(cp.Tf, 1)} = ${nb(cp.ES, 1)} °C.`, indice: 'ES = consigne − valeur finale.' } },
    { id: 'criteres', titre: 'Trois critères de performance',
      texte: <>Une régulation se juge sur trois critères : la <strong>précision</strong> (écart statique), la <strong>rapidité</strong> (temps de réponse à 5 %) et la <strong>stabilité</strong> (dépassement, oscillations).</>,
      tache: { type: 'qcm', q: 'L’écart statique est un critère de…', ordreFixe: true, bonne: 0, options: ['précision', 'rapidité', 'stabilité'],
        expl: 'L’écart statique mesure la précision en régime permanent. Le temps de réponse mesure la rapidité, le dépassement et les oscillations la stabilité.', indice: 'Il compare la valeur finale à la consigne.' } },
    { id: 't5', titre: 'La rapidité : le temps de réponse à 5 %',
      retenirTitre: 'À retenir : les critères de performance', retenir: <CarteCriteres/>,
      texte: <>Le <strong>temps de réponse à 5 %</strong> est la durée après laquelle la température reste dans une bande de ±5{NB}% de la variation totale (ici 5 % de {nb(Math.abs(cp.saut), 1)}{NB}°C, soit ±{nb(Math.abs(cp.saut) * 0.05, 2)}{NB}°C) autour de sa valeur stabilisée. La bande verte est tracée. Lisez-le sur le graphique (curseur de temps).</>,
      tache: { type: 'num', q: 'Temps de réponse à 5 %', unite: 'min', vrai: cp.t5 / 60, tol: 0.15, affiche: v => nb(v, 1), cs: 2,
        calcul: () => [`On cherche l’instant à partir duquel la courbe ne sort plus de la bande ±5 % autour de ${nb(cp.Tf, 1)} °C : t₅% ≈ ${nb(cp.t5 / 60, 1)} min.`, 'Convention de la simulation : bande de ±5 % de la variation totale de la grandeur réglée.'],
        pieges: [[cp.t5, 'Vous avez donné des secondes : on demande des minutes.']], expl: `t₅% ≈ ${nb(cp.t5 / 60, 1)} min.`, indice: 'Repérez le dernier instant où la courbe est hors de la bande verte.' } },
    { id: 'tor1', titre: 'Régulation tout ou rien à un seul seuil',
      texte: <>Même échelon (40 → 50{NB}°C) avec un régulateur <strong>tout ou rien à un seuil</strong> : on chauffe à 100{NB}% sous 50{NB}°C, on coupe au-dessus. Lancez l’essai et regardez la commande.</>,
      tache: { type: 'qcm', q: 'Que montre la commande Y ?', ordreFixe: true, bonne: 3, bloque: vus.tor1 ? null : 'Lancez d’abord l’essai jusqu’à la fin.',
        options: ['Elle reste constante à 50 %', 'Elle augmente progressivement puis se stabilise', 'Elle ne change jamais de valeur', 'Elle bascule sans arrêt entre 0 et 100 %'],
        expl: `Au voisinage du seuil, la mesure franchit sans arrêt 50 °C : environ ${nb(t1.parHeure, 0)} mises en marche par heure. Un relais n’y résisterait pas : c’est pourquoi on utilise deux seuils.`, indice: 'Regardez la courbe violette du bas.' } },
    { id: 'tor2', titre: 'Tout ou rien à deux seuils',
      texte: <>Avec deux seuils (49 et 51{NB}°C), le relais commute bien moins ({nb(t2.parHeure, 0)} mises en marche par heure) : lancez l’essai. La température oscille entre {nb(t2.Tmin, 1)} et {nb(t2.Tmax, 1)}{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quel critère reste mauvais avec un régulateur tout ou rien ?', ordreFixe: true, bonne: 1, bloque: vus.tor2 ? null : 'Lancez d’abord l’essai jusqu’à la fin.',
        options: ['La rapidité : la montée est très lente', 'La précision : la température oscille toujours', 'La stabilité : la température diverge', 'Aucun : la température reste exactement à 50 °C'],
        expl: 'La température ne se stabilise jamais : elle oscille en permanence autour de la consigne (ici entre 48,5 et 51,4 °C). La montée, elle, est rapide (chauffe à pleine puissance).', indice: 'Regardez ce que fait la température une fois la consigne atteinte.' } },
    { id: 'pi', titre: 'Le régulateur PI',
      retenirTitre: 'À retenir : TOR, P et PI', retenir: <CarteComparaison/>,
      texte: <>Le régulateur <strong>PI</strong> (K<sub>p</sub> = 10{NB}%/°C, temps intégral T<sub>i</sub> = 400{NB}s) ajoute une action intégrale : tant qu’il reste un écart, la commande continue d’évoluer. Lancez l’essai.</>,
      tache: { type: 'num', q: 'Écart statique ES avec le régulateur PI', unite: '°C', vrai: Math.round(c4.ES * 10) / 10, tol: 0.5, affiche: v => nb(v, 1), cs: 1, bloque: vus.pi ? null : 'Lancez d’abord l’essai jusqu’à la fin.',
        calcul: () => ['Avec l’action intégrale, la température finit par atteindre la consigne : ES = 50 − 50,0 = 0 °C.'], expl: 'ES = 0 : l’action intégrale annule l’écart statique.', indice: 'Comparez la valeur stabilisée à la consigne de 50 °C.' } },
    { id: 'depassement', titre: 'La stabilité : le dépassement',
      texte: <>Avec T<sub>i</sub> = 150{NB}s (action intégrale plus forte), la température dépasse la consigne avant de se stabiliser. Le <strong>premier dépassement</strong> D₁ est l’écart maximal au-dessus de la valeur finale, exprimé en % de la variation totale ({nb(Math.abs(c1.saut), 1)}{NB}°C). Valeur finale : {nb(c1.Tf, 1)}{NB}°C ; la température maximale s’affiche à la fin de l’essai.</>,
      tache: { type: 'num', q: 'Premier dépassement D₁', unite: '%', vrai: c1.D1, tol: 0.12, affiche: v => nb(v, 0), cs: 2, bloque: vus.depassement ? null : 'Lancez d’abord l’essai jusqu’à la fin.',
        calcul: () => [`D₁ = frac(T_max − T_finale|T_finale − T_initiale) × 100 = frac(${nb(tmaxPI150, 1)} − ${nb(c1.Tf, 1)}|${nb(c1.Tf, 1)} − ${nb(c1.Tf - c1.saut, 1)}) × 100 ≈ ${nb(c1.D1, 0)} %.`],
        pieges: [[c1.D1 * Math.abs(c1.saut) / 100, 'C’est le dépassement en °C : exprimez-le en % de la variation totale.']], expl: `D₁ ≈ ${nb(c1.D1, 0)} %.`, indice: 'D₁ = frac(T_max − T_finale|variation totale) × 100.' } },
    { id: 'ti', titre: 'L’effet de T_i',
      texte: <>Comparaison : T<sub>i</sub> = 150{NB}s : dépassement {nb(c1.D1, 0)}{NB}%, t₅% = {nb(c1.t5 / 60, 1)}{NB}min ; T<sub>i</sub> = 400{NB}s : dépassement {nb(c4.D1, 0)}{NB}%, t₅% = {nb(c4.t5 / 60, 1)}{NB}min ; T<sub>i</sub> = 2 000{NB}s : dépassement {nb(R.pi2000.cr.D1, 0)}{NB}%, t₅% = {nb(R.pi2000.cr.t5 / 60, 0)}{NB}min.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand T_i devient trop petit ?', ordreFixe: true, bonne: 2,
        options: ['La réponse est plus lente, sans aucun dépassement', 'L’écart statique ne s’annule plus du tout', 'Le dépassement augmente : la stabilité diminue', 'La régulation devient de type tout ou rien'],
        expl: 'Un T_i trop petit donne une action intégrale trop forte : dépassement et oscillations (stabilité dégradée), et même un temps de réponse plus long. Un T_i trop grand rend la réponse très lente. Il faut un compromis.', indice: 'Comparez les dépassements pour Ti = 150 s et Ti = 400 s.' } },
    { id: 'perturbation', titre: 'Un échelon de perturbation',
      texte: <>Bain à 50{NB}°C, régulé. La pièce passe brusquement de 20 à <strong>10{NB}°C</strong> (échelon de perturbation), la consigne ne change pas. Choisissez la régulation (P ou PI) et lancez l’essai pour chacune. Valeurs stabilisées : P : {nb(PERT.p.cr.Tf, 1)}{NB}°C ; PI : {nb(PERT.pi.cr.Tf, 1)}{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quelle régulation compense complètement la perturbation en régime permanent ?', ordreFixe: true, bonne: 1, bloque: vus.perturbation ? null : 'Lancez l’essai (au moins une fois) jusqu’à la fin.',
        options: ['La régulation P : elle ramène la température à 50 °C', 'La régulation PI : elle ramène la température à 50 °C', 'Aucune : la perturbation décale toujours la température', 'Les deux : la perturbation n’a aucun effet'],
        expl: 'En P, la perturbation laisse un écart statique (la température se stabilise sous 50 °C). L’action intégrale du PI continue d’agir tant qu’il reste un écart : la température revient à 50 °C.', indice: 'Comparez les deux valeurs stabilisées à la consigne.' } },
    { id: 'bilan2', titre: 'Le bilan : quelle régulation choisir ?',
      texte: <>Le <strong>tout ou rien</strong> est simple mais la grandeur oscille ; le <strong>P</strong> est rapide et stable mais garde un écart statique ; le <strong>PI</strong> annule l’écart statique, au prix d’un réglage de T<sub>i</sub> à soigner. En exploration, essayez vos propres réglages ; en défi, respectez un cahier des charges.</>,
      tache: { type: 'qcm', q: 'Un bain doit être tenu à ±0,1 °C de la consigne en régime permanent, avec un chauffage à puissance variable. Quel régulateur choisir ?', ordreFixe: true, bonne: 2, options: ['Tout ou rien à deux seuils (hystérésis)', 'Proportionnel (P) seul, sans action intégrale', 'Proportionnel-intégral (PI)'],
        expl: 'Seul le PI annule l’écart statique. Le tout ou rien oscille et le P laisse un écart ; de plus, P et PI exigent une puissance de chauffe réglable.', indice: 'Quelle régulation annule l’écart statique ?' } },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(t === 'pf' ? tirageDefiPF() : tirageDefiPI());
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button><button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  // ---------- scènes du parcours 1 ----------
  const sceneP1 = () => {
    const id = idE;
    const statique = ['releve', 'forme', 'gain', 'ynec', 'regulateur', 'pf', 'es', 'kp', 'perturbation2'].includes(id);
    const yS = id === 'releve' ? Yrel : 40;
    const loop = id === 'perturbation';
    return (
      <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        {!statique && id !== 'stable' && id !== 'bilan1' && <div style={{ ...styleBoite, padding: 6 }}><BainScene T={M.tEq(id === 'bain' ? 40 : 40, 20, 4)} m={40} Y={40} Ta={20} mode="manuel"/></div>}
        {loop && <div style={{ ...styleBoite, padding: 6 }}><BoucleRegulation focus={id === 'perturbation' ? ['perturbation'] : []} noms={{ commande: 'commande Y', commande2: '(0 à 100 %)', reglante: 'grandeur réglante :', reglante2: 'puissance de chauffe', reglee: 'grandeur réglée :', reglee2: 'température de l’eau', mesure: 'mesure', mesure2: 'de T', perturbation: 'perturbation :', perturbation2: 'pièce', actionneur: 'Résistance', actionneur2: '(chauffage)', procede2: '(bain d’eau)', capteur: 'Sonde', capteur2: '(température)', regulateur2: '(P, PI ou TOR)' }}/></div>}
        {id === 'stable' && <OuvertScene Y={Yman} setY={setYman} onVu={() => marquer('stable')}/>}
        {id === 'releve' && <div style={{ ...styleBoite, padding: 8 }}>
          <BainScene T={M.tEq(yS, 20, 4)} m={M.tEq(yS, 20, 4)} Y={yS} Ta={20} mode="manuel"/>
          <Menu nom="Commande Y imposée (régulateur débranché)" valeur={String(Yrel)} onChange={v => setYrel(Number(v))} options={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(v => [String(v), `${v} %`])}/>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button onClick={() => setRel(r => [...r.filter(p => p.Y !== Yrel), { Y: Yrel, T: M.tEq(Yrel, 20, 4) }])} style={styleBouton(true, BLEU)}><Pic n="plus"/>Noter le point (T stabilisée = {nb(M.tEq(Yrel, 20, 4), 1)}{NB}°C)</button>
            {rel.length > 0 && <button onClick={() => setRel([])} style={styleBouton(false)}>Effacer</button>}
          </div>
        </div>}
        {statique && <div style={{ ...styleBoite, padding: 6 }}>
          <CarteStatique Ta={Ta} G={G0} points={id === 'releve' ? rel : ['forme', 'gain', 'ynec'].includes(id) ? PTS6 : []}
            c={['regulateur', 'pf', 'es', 'kp', 'perturbation2'].includes(id) ? 45 : null} Kp={id === 'regulateur' ? 10 : Kp}
            montreProcede={!['regulateur'].includes(id)} montrePF={['es', 'kp', 'perturbation2'].includes(id)} pf={pf} montreXp={['regulateur'].includes(id)} repereY={['pf', 'es', 'kp', 'perturbation2'].includes(id) ? repY : null}/>
          {['pf', 'es', 'kp', 'perturbation2'].includes(id) && <ControlesStatique id={id} Kp={Kp} setKp={setKp} Ta={Ta} setTa={setTa} repY={repY} setRepY={setRepY}/>}
        </div>}
      </div>);
  };
  const retourP1 = () => { setKp(10); setTa(20); };

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Bain</strong> : 1 L d’eau (capacité thermique 4 180 J/K), eau homogène (bien agitée), pertes vers la pièce proportionnelles à l’écart de température (4 W par degré, couvercle fermé ; 6 W par degré couvercle ouvert), pièce à 20 °C sauf indication contraire.</li>
      <li><strong>Résistance</strong> : puissance maximale 200 W, proportionnelle à la commande Y (0 à 100 %), sans retard ; en tout ou rien, 0 ou 200 W.</li>
      <li><strong>Procédé stable, linéaire</strong> : en régime permanent, T = Ta + G·Y avec un gain statique G = 200 / (100 × 4) = 0,50 °C par % (couvercle fermé). La constante de temps du bain est C/k ≈ 17 min.</li>
      <li><strong>Sonde</strong> : du premier ordre, constante de temps 20 s (sonde dans sa gaine) ; plage de mesure 0 à 100 °C = 0 à 100 % ; la mesure est supposée juste et sans bruit.</li>
      <li><strong>Régulateurs</strong> : P : Y = Kp (consigne − mesure) ; PI : Y = Kp (écart + intégrale de l’écart / Ti) avec protection contre l’emballement ; tout ou rien : deux seuils (un seul si bas = haut), calculé chaque seconde. Y borné entre 0 et 100 %.</li>
      <li><strong>Point de fonctionnement</strong> : intersection des caractéristiques statiques ; il suppose le régime permanent atteint (sans oscillation).</li>
      <li><strong>Critères</strong> (convention de la simulation) : écart statique = consigne − valeur stabilisée ; temps de réponse à 5 % = durée après laquelle la grandeur reste dans ±5 % de sa variation totale autour de sa valeur finale ; premier dépassement D₁ = (maximum − valeur finale) / variation totale, en %.</li>
      <li><strong>Temps</strong> : une heure d’essai défile en 12 secondes ; état initial : régime établi avant l’échelon.</li>
    </ul>);
  const panneauHypo = <div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>;

  // ---------- parcours 2 : scènes ----------
  const sceneP2 = () => {
    const cles = { essai: ['p', R.p, 'p'], es: ['p', R.p, 'p'], criteres: ['p', R.p, 'p'], t5: ['p', R.p, 'p'], tor1: ['tor1', R.tor1, 'tor'], tor2: ['tor2', R.tor2, 'tor'], pi: ['pi400', R.pi400, 'pi'], depassement: ['pi150', R.pi150, 'pi'], ti: ['pi150', R.pi150, 'pi'] };
    if (idE === 'perturbation') {
      const run = PERT[pertMode];
      return (<div><div style={{ display: 'flex', gap: 6, margin: '0 0 8px' }}>{[['p', 'Régulation P'], ['pi', 'Régulation PI']].map(([k, n]) => <button key={k} onClick={() => setPertMode(k)} aria-pressed={pertMode === k} style={stylePetitBouton(pertMode === k, '#7c3aed')}>{n}</button>)}</div>
        <EssaiTemps key={pertMode} cle={`pert-${pertMode}`} run={run} Ta={10} mode={pertMode} c1={50} c0={50} onVu={() => marquer('perturbation')} montrePuces={[['Valeur stabilisée', `${nb(run.cr.Tf, 1)}${NB}°C`, '#2563eb']]} libelle="Lancer l’essai"/></div>);
    }
    const cfg = cles[idE]; if (!cfg) return null;
    const [cle, run, md] = cfg, cr = run.cr;
    const tmax = Math.max(...run.sim.images.map(f => f.T));
    const puces = idE === 'depassement' ? [['Valeur stabilisée', `${nb(cr.Tf, 1)}${NB}°C`, '#2563eb'], ['Température maximale', `${nb(tmax, 1)}${NB}°C`, '#7c3aed']] : idE === 'tor1' ? [['Mises en marche par heure', nb(cr.parHeure, 0), '#15803d']] : md === 'tor' ? [['Mises en marche par heure', nb(cr.parHeure, 0), '#15803d']] : [['Valeur stabilisée', `${nb(cr.Tf, 1)}${NB}°C`, '#2563eb']];
    return (<div><EssaiTemps key={idE} cle={`${cle}-${idE}`} run={run} Ta={20} mode={md} c1={50} c0={md === 'tor' ? 40 : 40} bande={idE === 't5'} montrePuces={puces} onVu={() => marquer(['essai', 'es', 'criteres', 't5'].includes(idE) ? 'essai' : idE)}/></div>);
  };

  // ---------- défis ----------
  const verifierPF = () => {
    const d = defi, q = defiQuestionsPF(d), tout = q.every(x => dansTol(M.lireNb(d.reps[x.id]), x.vrai));
    setDefi(v => ({ ...v, verifie: true })); noterPF(tout);
  };
  const verifierPI = () => {
    const d = defi, r = M.criteres(M.simuler({ mode: 'pi', c0: 40, c1: 50, Kp: 10, Ti: d.Ti, duree: 3600 }));
    const ok = Math.abs(r.ES) < 0.1 && r.D1 <= d.maxD && r.t5 != null && r.t5 / 60 <= d.maxT;
    setDefi(v => ({ ...v, valide: { ...r, ok } })); noterPI(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['pf', 'Point de fonctionnement'], ['pi', 'Régler le PI']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'pf' ? <DefiPF d={defi} setDefi={setDefi} verifier={verifierPF} vue={vuePF}/> : <DefiPI d={defi} setDefi={setDefi} verifier={verifierPI} vue={vuePI}/>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'pf'
    ? <CarteStatique Ta={defi.Ta} G={G0} c={defi.c} Kp={defi.Kp} aria={`Caractéristiques statiques du procédé et du régulateur P pour une pièce à ${defi.Ta} degrés, une consigne de ${defi.c} degrés et Kp égal à ${defi.Kp}.`}/>
    : <div style={{ fontSize: 13.5, color: KIT.txt2, padding: 8 }}>Le graphique de l’essai s’affiche après « Valider mon réglage ».</div>);

  // ---------- exploration ----------
  const exploration = <Exploration ex={ex} setEx={setEx} ouv={ouv} setOuv={setOuv}/>;
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>En P, augmentez K<sub>p</sub> de 5 à 50 : que deviennent l’écart statique et le temps de réponse ? Y a-t-il un dépassement ?</li>
        <li>En PI, cherchez le T<sub>i</sub> qui donne le temps de réponse le plus court sans dépassement important.</li>
        <li>Réglez la pièce à 10 °C à t = 0 (perturbation), consigne inchangée : comparez P et PI.</li>
        <li>En tout ou rien, réglez l’écart entre les seuils à 0 puis à 3 °C : comparez les mises en marche par heure et l’oscillation.</li>
        <li>Ouvrez le couvercle (pertes de 6 W/°C) : comment change le gain statique du procédé ?</li>
      </ul>)}
      <LienArduino titre="Régulation de température" texte="Avec une carte Arduino, un capteur de température et un relais, vous pouvez enregistrer la courbe T = f(t) d’une régulation en tout ou rien et la comparer à la simulation."/>
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Procédé stable : T = Ta + G·Y en régime permanent ; la caractéristique statique est une droite croissante.</li>
        <li>Régulation P : Y = Kp (c − T) ; le point de fonctionnement est l’intersection des deux caractéristiques ; ES = frac(c − Ta|1 + G·Kp), il diminue quand Kp augmente sans s’annuler.</li>
        <li>PI : l’action intégrale annule l’écart statique ; Ti trop petit : dépassement et oscillations ; Ti trop grand : réponse lente.</li>
        <li>Critères : précision (écart statique), rapidité (temps de réponse à 5 %), stabilité (dépassement).</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rgb-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .rgb-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); }
        @media (max-width: 900px) { .rgb-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .rgb-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .rgb-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Régulation d’un bain chauffé : procédé stable et critères de performance</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Un bain d’eau chauffé : un <strong>procédé stable</strong> (sa température se stabilise seule). On étudie sa caractéristique statique, le point de fonctionnement d’une régulation P, puis la précision, la rapidité et la stabilité des régulations tout ou rien, P et PI.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Caractéristiques statiques'], [2, '2. Performances d’une régulation']].map(([k, n]) => <button key={k} onClick={() => { setParc(k); retourP1(); }} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`rgb-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'pf' ? suiviPF : suiviPI}/></div>}</div> : null}
        <div>
          {enGuide && parc === 1 && sceneP1()}
          {enGuide && parc === 2 && sceneP2()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>{exploration}<div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div></div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}

// ---------- procédé seul, commande imposée ----------
function OuvertScene({ Y, setY, onVu }) {
  const run = useMemo(() => { const sim = M.simulerOuvert({ Y, duree: 3600 }); return { sim, cr: M.criteres(sim, sim.images[sim.images.length - 1].T) }; }, [Y]);
  return (
    <div style={{ ...styleBoite, padding: 6 }}>
      <Menu nom="Commande Y imposée (régulateur débranché)" valeur={String(Y)} onChange={v => setY(Number(v))} options={[20, 30, 40, 50, 60, 70, 80, 90, 100].map(v => [String(v), `${v} %`])}/>
      <EssaiTemps key={Y} cle={`ouvert-${Y}`} run={run} Ta={20} mode="manuel" c1={null} c0={null} duree={3600} libelle="Lancer l’essai" onVu={onVu} montrePuces={[]}/>
    </div>);
}
// ---------- repère, gain et perturbation du parcours 1 ----------
function ControlesStatique({ id, Kp, setKp, Ta, setTa, repY, setRepY }) {
  const tp = M.tEq(repY, Ta, M.K_FERME), tr = 45 - repY / Kp;
  return (
    <div style={{ padding: '4px 6px' }}>
      <Curseur nom="Repère Y" valeur={repY} onChange={setRepY} min={0} max={100} pas={1} unite="%" couleur="#334155"/>
      <Puces items={[['Procédé à ce Y', `${nb(tp, 1)}${NB}°C`, '#2563eb'], ['Régulateur à ce Y', `${nb(tr, 1)}${NB}°C`, '#6d28d9']]}/>
      {(id === 'kp' || id === 'perturbation2' || Kp !== 10) && <div><Curseur nom="Gain Kp du régulateur" valeur={Kp} onChange={setKp} min={2} max={60} pas={1} unite="%/°C" couleur="#6d28d9"/>{Kp !== 10 && id !== 'kp' && <button onClick={() => setKp(10)} style={stylePetitBouton(false, '#6d28d9')}>Rétablir Kp = 10</button>}</div>}
      {(id === 'perturbation2' || Ta !== 20) && <div><Curseur nom="Température de la pièce" valeur={Ta} onChange={setTa} min={5} max={30} pas={1} unite="°C" couleur="#dc2626"/>{Ta !== 20 && id !== 'perturbation2' && <button onClick={() => setTa(20)} style={stylePetitBouton(false, '#dc2626')}>Rétablir la pièce à 20 °C</button>}</div>}
    </div>);
}

// ---------- défi « point de fonctionnement » ----------
function defiQuestionsPF(d) {
  const G = G0, pf = d.pf;
  return [
    { id: 'T', q: 'Température T de l’eau au point de fonctionnement', unite: '°C', vrai: pf.T, pieges: [[d.c, 'C’est la consigne : avec un régulateur P, l’eau ne l’atteint pas.'], [pf.Y, 'C’est la commande Y en % : on demande la température.']],
      detail: `T = frac(Ta + G × Kp × c|1 + G × Kp) = frac(${d.Ta} + 0,50 × ${d.Kp} × ${d.c}|1 + 0,50 × ${d.Kp}) = ${nb(pf.T, 1)} °C.` },
    { id: 'ES', q: 'Écart statique ES', unite: '°C', vrai: pf.ES, pieges: [[pf.T, 'C’est la température d’équilibre : ES = consigne − T.']], detail: `ES = c − T = ${d.c} − ${nb(pf.T, 1)} = ${nb(pf.ES, 1)} °C.` },
    { id: 'Y', q: 'Commande Y au point de fonctionnement', unite: '%', vrai: pf.Y, pieges: [[pf.ES, 'C’est l’écart statique : Y = Kp × ES.']], detail: `Y = Kp × ES = ${d.Kp} × ${nb(pf.ES, 1)} = ${nb(pf.Y, 0)} % (on retrouve aussi Y = frac(T − Ta|G) = frac(${nb(pf.T, 1)} − ${d.Ta}|0,50)).` },
    { id: 'Kp', q: 'Valeur minimale de Kp pour que l’écart statique soit au plus de 1 °C', unite: '%/°C', vrai: 2 * (d.c - d.Ta - 1), pieges: [[d.Kp, 'C’est le gain actuel, qui donne un écart trop grand.']], detail: `ES = frac(c − Ta|1 + G × Kp) ≤ 1, donc Kp ≥ frac(c − Ta − 1|G) = frac(${d.c} − ${d.Ta} − 1|0,50) = ${nb(2 * (d.c - d.Ta - 1), 0)} %/°C.` },
  ];
}
function DefiPF({ d, setDefi, verifier, vue }) {
  const Q = defiQuestionsPF(d), juste = q => dansTol(M.lireNb(d.reps[q.id]), q.vrai);
  const retour = q => { const x = M.lireNb(d.reps[q.id]); if (!isFinite(x)) return 'Écrivez un nombre (la virgule est acceptée).'; const p = q.pieges.find(([v]) => isFinite(v) && dansTol(x, v)); return p ? p[1] : `Votre valeur est trop ${x < q.vrai ? 'petite' : 'grande'}. Refaites le calcul avec les données de l’énoncé et vérifiez l’unité.`; };
  return (<>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : le point de fonctionnement</div>
    <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55, marginBottom: 8 }}>Le bain est régulé en P : consigne <strong>{d.c}{NB}°C</strong>, <strong>K<sub>p</sub> = {d.Kp}{NB}%/°C</strong>, pièce à <strong>{d.Ta}{NB}°C</strong>, gain statique du procédé G = 0,50{NB}°C/%. Donnez vos résultats à 0,1 près.
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 4 }}>Rappels : T = Ta + G × Y ; Y = Kp × (consigne − T) ; ES = consigne − T.</div></div>
    {Q.map((q, k) => { const ok = d.verifie && juste(q); return (
      <div key={q.id} style={{ borderLeft: `3px solid ${d.verifie ? (ok ? '#16a34a' : '#dc2626') : KIT.bord}`, paddingLeft: 8, marginBottom: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{k + 1}. {avecIndices(q.q)}</div>
        <IndiceDefi cache={ok}>{q.id === 'T' ? 'T = frac(Ta + G × Kp × c|1 + G × Kp), ou intersection des deux droites.' : q.id === 'ES' ? 'ES = consigne − T.' : q.id === 'Y' ? 'Y = Kp × (consigne − T) = Kp × ES.' : 'ES = frac(c − Ta|1 + G × Kp) : isolez Kp.'}</IndiceDefi>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input value={d.reps[q.id] || ''} placeholder="?" aria-label={`Réponse ${k + 1}`} inputMode="decimal" onChange={e => { const v = e.target.value; setDefi(x => ({ ...x, verifie: false, reps: { ...x.reps, [q.id]: v } })); }} style={{ fontSize: 14, padding: '4px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 6, width: 110 }}/>
          <span style={{ fontSize: 13, color: KIT.txt2 }}>{q.unite}</span>{d.verifie && <span>{ok ? <Pic n="ok"/> : <Pic n="ko"/>}</span>}
        </div>
        {d.verifie && !ok && <div style={{ fontSize: 13, color: '#9a3412', marginTop: 3, lineHeight: 1.45 }}>{avecIndices(retour(q))}</div>}
      </div>); })}
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
      <button onClick={verifier} style={styleBouton(true, '#16a34a')}>✓ Vérifier</button>
      <button onClick={() => setDefi(tirageDefiPF())} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      <VoirSolution visible={!Q.every(juste) && !d.solution} onClick={() => { vue(); setDefi(x => ({ ...x, solution: true })); }}/>
    </div>
    {d.solution && <BoiteSolution>{Q.map(q => <div key={q.id}>{avecIndices(q.detail)}</div>)}<div style={{ marginTop: 4, color: KIT.txt2 }}>Hypothèses : procédé linéaire, régulateur P pur, régime permanent atteint.</div></BoiteSolution>}
  </>);
}
// ---------- défi « régler le PI » ----------
function DefiPI({ d, setDefi, verifier, vue }) {
  const v = d.valide, sim = useMemo(() => (v ? M.simuler({ mode: 'pi', c0: 40, c1: 50, Kp: 10, Ti: d.Ti, duree: 3600 }) : null), [v, d.Ti]);
  const msg = !v ? null : v.ok ? `✓ Cahier des charges respecté : écart statique ${nb(Math.abs(v.ES), 1)} °C, dépassement ${nb(v.D1, 0)} %, temps de réponse ${nb(v.t5 / 60, 1)} min.`
    : Math.abs(v.ES) >= 0.1 ? 'L’écart statique n’est pas nul au bout d’une heure : T_i est trop grand, l’action intégrale agit trop lentement.'
      : v.D1 > d.maxD ? `Dépassement de ${nb(v.D1, 0)} % : c’est trop (maximum ${d.maxD} %). Augmentez T_i pour calmer l’action intégrale.`
        : `Temps de réponse de ${v.t5 == null ? 'plus d’une heure' : `${nb(v.t5 / 60, 1)} min`} : c’est trop long (maximum ${d.maxT} min). Diminuez T_i, sans provoquer de dépassement.`;
  return (<>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler l’action intégrale</div>
    <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55, marginBottom: 8 }}>Le bain est régulé en PI avec K<sub>p</sub> = 10{NB}%/°C. Pour un échelon de consigne de 40 à 50{NB}°C, le cahier des charges impose : <strong>écart statique nul</strong>, <strong>dépassement ≤ {d.maxD}{NB}%</strong> et <strong>temps de réponse à 5 % ≤ {d.maxT}{NB}min</strong>. Choisissez le temps intégral T<sub>i</sub>.</div>
    <IndiceDefi cache={!!(v && v.ok)}>Un T_i petit donne une réponse rapide mais un dépassement ; un T_i grand supprime le dépassement mais allonge la réponse. Essayez des valeurs entre 300 s et 700 s.</IndiceDefi>
    <Curseur nom="Temps intégral Ti" valeur={d.Ti} onChange={x => setDefi(y => ({ ...y, Ti: x, valide: null }))} min={100} max={2000} pas={50} unite="s" couleur="#6d28d9"/>
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', margin: '6px 0' }}>
      <button onClick={verifier} style={styleBouton(true, '#16a34a')}>✓ Valider mon réglage</button>
      <button onClick={() => setDefi(tirageDefiPI())} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      <VoirSolution visible={!(v && v.ok) && !d.solution} onClick={() => { vue(); setDefi(x => ({ ...x, solution: true })); }}/>
    </div>
    {msg && <div style={{ fontSize: 14.5, fontWeight: 700, color: v.ok ? '#15803d' : '#b91c1c', lineHeight: 1.5, marginBottom: 6 }}>{msg}</div>}
    {sim && <CourbesTemps images={sim.images} tCur={3600} duree={3600} c1={50} c0={40} tmin={30} tmax={60}/>}
    {d.solution && <BoiteSolution>Par exemple T<sub>i</sub> = {d.exemple}{NB}s respecte le cahier des charges. Un T<sub>i</sub> trop petit fait dépasser la consigne, un T<sub>i</sub> trop grand ralentit la réponse : on cherche le compromis. (Hypothèses : K<sub>p</sub> = 10 %/°C, sonde de constante de temps 20 s, bain de 1 L.)</BoiteSolution>}
  </>);
}

// ---------- exploration ----------
function Exploration({ ex, setEx, ouv, setOuv }) {
  const set = (k, v) => setEx(e => ({ ...e, [k]: v }));
  const kfin = ex.couvercle === 'ouvert' ? M.K_OUVERT : M.K_FERME;
  const run = useMemo(() => { const sim = M.simuler({ mode: ex.mode, c0: ex.c0, c1: ex.c1, Kp: ex.Kp, Ti: ex.Ti, bas: ex.c1 - ex.h, haut: ex.c1 + ex.h, Ta0: ex.Ta0, Ta1: ex.Ta1, k0: M.K_FERME, k1: kfin, duree: 3600 }); return { sim, cr: M.criteres(sim, ex.c1) }; }, [ex, kfin]);
  const cr = run.cr, regP = ex.mode !== 'tor';
  const pf = M.pointPF({ c: ex.c1, Kp: ex.Kp, Ta: ex.Ta1, k: kfin });
  const puces = ex.mode === 'tor' ? [['Mises en marche par heure', nb(cr.parHeure, 0), '#15803d'], ['Oscillation', `${nb(cr.Tmin, 1)} à ${nb(cr.Tmax, 1)}${NB}°C`, '#7c3aed']]
    : [['Écart statique', `${nb(cr.ES, 1)}${NB}°C`, '#15803d'], ['Temps de réponse à 5 %', cr.t5 == null ? '—' : `${nb(cr.t5 / 60, 1)} min`, '#b45309'], ['Dépassement D₁', `${nb(cr.D1, 0)}${NB}%`, '#7c3aed']];
  return (
    <div className="rgb-ex">
      <div style={{ ...styleBoite, padding: 8 }}>
        <Section titre={`Régulateur · ${ex.mode === 'tor' ? `tout ou rien (±${nb(ex.h, 1)} °C)` : ex.mode === 'p' ? `P, Kp = ${ex.Kp}` : `PI, Kp = ${ex.Kp}, Ti = ${ex.Ti} s`}`} ouvert={ouv.regul} onBascule={() => setOuv(o => ({ ...o, regul: !o.regul }))}>
          <Menu nom="Type de régulation" valeur={ex.mode} onChange={v => set('mode', v)} options={[['tor', 'Tout ou rien (deux seuils)'], ['p', 'Proportionnelle (P)'], ['pi', 'Proportionnelle-intégrale (PI)']]} aide="La consigne et le régulateur s’appliquent à t = 0, après un régime établi."/>
          <Curseur nom="Consigne après l’échelon" valeur={ex.c1} onChange={v => set('c1', v)} min={30} max={65} pas={1} unite="°C" couleur="#15803d"/>
          {regP && <Curseur nom="Gain Kp" valeur={ex.Kp} onChange={v => set('Kp', v)} min={1} max={60} pas={1} unite="%/°C" couleur="#6d28d9"/>}
          {ex.mode === 'pi' && <Curseur nom="Temps intégral Ti" valeur={ex.Ti} onChange={v => set('Ti', v)} min={60} max={2500} pas={20} unite="s" couleur="#6d28d9"/>}
          {ex.mode === 'tor' && <Curseur nom="Demi-écart des seuils (0 = un seul seuil)" valeur={ex.h} onChange={v => set('h', v)} min={0} max={3} pas={0.5} unite="°C" decimales={1} couleur="#7c3aed"/>}
        </Section>
        <div style={{ marginTop: 8 }}><Section titre={`Essai · consigne ${ex.c0} → ${ex.c1} °C, pièce ${ex.Ta0} → ${ex.Ta1} °C, couvercle ${ex.couvercle === 'ouvert' ? 'ouvert' : 'fermé'}`} ouvert={ouv.essai} onBascule={() => setOuv(o => ({ ...o, essai: !o.essai }))}>
          <Curseur nom="Consigne avant l’échelon" valeur={ex.c0} onChange={v => set('c0', v)} min={30} max={65} pas={1} unite="°C" couleur="#15803d"/>
          <Curseur nom="Température de la pièce avant" valeur={ex.Ta0} onChange={v => set('Ta0', v)} min={5} max={30} pas={1} unite="°C" couleur="#dc2626"/>
          <Curseur nom="Température de la pièce après (perturbation)" valeur={ex.Ta1} onChange={v => set('Ta1', v)} min={5} max={30} pas={1} unite="°C" couleur="#dc2626"/>
          <Menu nom="Couvercle après l’échelon" valeur={ex.couvercle} onChange={v => set('couvercle', v)} options={[['ferme', 'fermé (pertes 4 W/°C)'], ['ouvert', 'ouvert (pertes 6 W/°C)']]} aide="Le couvercle ouvert augmente les pertes : c’est une autre perturbation."/>
        </Section></div>
        <div style={{ marginTop: 8 }}><Section titre="Boucle de régulation du bain" ouvert={ouv.boucle} onBascule={() => setOuv(o => ({ ...o, boucle: !o.boucle }))}>
          <BoucleRegulation noms={{ commande: 'commande Y', commande2: '(0 à 100 %)', reglante: 'grandeur réglante :', reglante2: 'puissance de chauffe', reglee: 'grandeur réglée :', reglee2: 'température de l’eau', mesure: 'mesure', mesure2: 'de T', perturbation: 'perturbation :', perturbation2: 'pièce, couvercle', actionneur: 'Résistance', actionneur2: '(chauffage)', procede2: '(bain d’eau)', capteur: 'Sonde', capteur2: '(température)', regulateur2: ex.mode === 'tor' ? '(tout ou rien)' : ex.mode === 'p' ? '(P)' : '(PI)' }}/>
        </Section></div>
      </div>
      <div>
        <EssaiTemps key={JSON.stringify(ex)} cle={JSON.stringify(ex)} run={run} Ta={ex.Ta1} k={kfin} mode={ex.mode} c1={ex.c1} c0={ex.c0} bande={ex.mode !== 'tor'} montrePuces={puces}/>
        {ex.mode === 'p' && <div style={{ ...styleBoite, padding: 6, marginTop: 10 }}>
          <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '2px 4px 6px' }}>Caractéristiques statiques après l’échelon : le point noir est le point de fonctionnement (T = {nb(pf.T, 1)}{NB}°C, écart statique {nb(pf.ES, 1)}{NB}°C).</div>
          <CarteStatique Ta={ex.Ta1} k={kfin} G={M.gain(kfin)} c={ex.c1} Kp={ex.Kp} montrePF pf={pf}/>
        </div>}
      </div>
    </div>);
}
