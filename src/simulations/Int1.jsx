import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect, useRef } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, Curseur, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./int1Modele";
import { Chariot, Colonne, GrapheV, Cycliste, COUL, CarteInertie, CarteNewton, CarteChute, CarteLimite, CarteEnergie } from "./Int1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 426 — « Forces et chute verticale : lois de Newton, frottements, puissance » (première STL, PCM, Mouvements et interactions).
//  Parcours 1 « Forces et lois de Newton » : bilan de forces, principe d'inertie, Δv ≈ (ΣF/m)Δt, deuxième loi, poids et gravitation.
//  Parcours 2 « Chute verticale » : chute libre (v = g t, z = ½ g t²), frottement de l'air, poussée d'Archimède, vitesse limite, viscosité.
//  Parcours 3 « Énergie et puissance » : énergie cinétique, travail, variation d'énergie cinétique, puissance moyenne pour accélérer ou maintenir une vitesse.
//  Capacités visées (jamais affichées) : parties « Interactions » et « Aspects énergétiques » du programme de PCM de 1STL (annexe 3). Notions des séquences 7 à 9
//  du Moodle PCM 1STL de Montpellier, sans leurs situations ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 426, CLES = ['int1-guide-p1', 'int1-guide-p2', 'int1-guide-p3'];
declarerDefis(SIM_ID, [['newton', 'Variation de vitesse'], ['puissance', 'Puissance moyenne']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const { verre } = M.OBJETS;
const PV = verre.m * M.G, PIV = M.MILIEUX.huile.rho * 4 / 3 * Math.PI * verre.r ** 3 * M.G, VLV = M.vLimite(verre, M.MILIEUX.huile);

// ---------- exploration ----------
// Animation d'une date de 0 à tMax en `duree` secondes réelles (requestAnimationFrame). Mouvement réduit : on saute à la fin.
function useAnimDate(tMax, duree, setDate) {
  const [joue, setJoue] = useState(false), [dejaJoue, setDejaJoue] = useState(false), raf = useRef(0), depart = useRef(0), t0 = useRef(0);
  useEffect(() => {
    if (!joue) return undefined;
    const pas = now => {
      const p = t0.current + (now - depart.current) / 1000 / duree;
      if (p >= 1) { setDate(tMax); setJoue(false); return; }
      setDate(p * tMax); raf.current = requestAnimationFrame(pas);
    };
    raf.current = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf.current);
  }, [joue, tMax, duree, setDate]);
  const lancer = dateActuelle => {
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDate(tMax); return; }
    t0.current = dateActuelle >= tMax - 1e-9 || !dejaJoue ? 0 : dateActuelle / tMax; depart.current = performance.now(); setJoue(true); setDejaJoue(true);
  };
  return { joue, dejaJoue, lancer, pause: () => setJoue(false) };
}
const BoutonAnim = ({ A, date, tMax, libelle }) => (A.joue
  ? <button type="button" onClick={A.pause} style={styleBouton(true, '#475569')}><Pic n="pause" />Pause</button>
  : <button type="button" onClick={() => A.lancer(date)} style={styleBouton(true, '#0369a1')}>{!A.dejaJoue ? libelle : date >= tMax - 1e-9 ? '↻ Rejouer' : date > 1e-9 ? '▶ Reprendre' : libelle}</button>);

function Exploration() {
  const [ong, setOng] = useState('forces');
  const [F, setF] = useState(50), [f, setFr] = useState(20), [m, setM] = useState(30);
  const [obj, setObj] = useState('balle'), [mil, setMil] = useState('air'), [t, setT] = useState(0.5);
  const [mc, setMc] = useState(80), [vc, setVc] = useState(5), [fc, setFc] = useState(15), [dtc, setDtc] = useState(10);
  const [tc, setTc] = useState(8);          // date du chariot (8 s : état final, comme avant l'animation)
  const ch = M.chariot({ m, F, f, tFin: 8 }), vFin = ch[ch.length - 1][1];
  const iC = Math.min(ch.length - 1, Math.round(tc / 0.02)), vC = ch[iC][1];
  const xC = ch.slice(0, iC + 1).reduce((x, p, i) => (i ? x + (p[1] + ch[i - 1][1]) / 2 * 0.02 : 0), 0);
  const animC = useAnimDate(8, 8, setTc);
  const [te, setTe] = useState(10);    // date de l’accélération du cycliste
  const animE = useAnimDate(dtc, 4, setTe);
  const vE = vc * Math.min(te, dtc) / dtc, pousser = (set) => v => { animC.pause(); set(v); };
  // Axe vertical FIXE (0 à 40 m/s) : changer les forces ne change pas l'échelle, la pente se compare d'un réglage à l'autre.
  const VMAX_CH = 40;
  // Huile : la bille de verre atteint sa vitesse limite en quelques millisecondes : on regarde les 20 premières millisecondes.
  const o = M.OBJETS[obj], mi = M.MILIEUX[mil], enHuile = obj === 'verre' && mil === 'huile', tMaxC = enHuile ? 0.02 : 2, tt = Math.min(t, tMaxC);
  // Axe vertical fixe pour une même durée (20 m/s sur 2 s : la chute libre y tient) : on compare les milieux sans changement d'échelle.
  const cu = M.chute(o, mi, tMaxC, enHuile ? 0.00002 : 0.0005), vMaxC = enHuile ? 0.015 : 20;
  const vl = M.vLimite(o, mi);
  const iT = Math.min(cu.length - 1, Math.round(tt / (cu[1][0] - cu[0][0]))), pT = cu[iT], zMax = cu[cu.length - 1][2];
  const zRef = M.G * tMaxC * tMaxC / 2, descente = pT[2] / zRef, temoin = tt * tt / (tMaxC * tMaxC), traces = Array.from({ length: 8 }, (_, k) => (k + 1) * tMaxC / 8).filter(d => d < tt - 1e-9).map(d => cu[Math.min(cu.length - 1, Math.round(d / (cu[1][0] - cu[0][0])))][2] / zRef);
  const animT = useAnimDate(tMaxC, 4, setT);
  return (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }} role="tablist">{[['forces', 'Forces et vitesse'], ['chute', 'Chute verticale'], ['energie', 'Énergie et puissance']].map(([k, l]) => <button key={k} role="tab" aria-selected={ong === k} onClick={() => setOng(k)} style={stylePetitBouton(ong === k, BLEU)}>{l}</button>)}</div>
      {ong === 'forces' && <div className="int1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>
          <Chariot F={F} f={f} m={m} v={tc >= 8 ? vFin : vC} valeurP sol={xC * 12} onF={pousser(setF)} onf={pousser(setFr)} />
          <Chips items={[['ΣF (N)', nb(F > f ? F - f : 0, 0), COUL.orange], ['a (m/s²)', nb(F > f ? (F - f) / m : 0, 2), '#334155'], ['v à 8 s (m/s)', nb(vFin, 1), COUL.vert]]} />
          <GrapheV courbes={[{ pts: ch, couleur: COUL.vert }]} tMax={8} vMax={VMAX_CH} tPas={1} vPas={5} couper point={{ t: tc, v: vC, couleur: COUL.vert }} label={`Vitesse du chariot en fonction du temps (axe vertical fixe, de 0 à ${VMAX_CH} m/s) ; à t = ${nb(tc, 1)} s, v = ${nb(vC, 1)} m/s.`} />
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <BoutonAnim A={animC} date={tc} tMax={8} libelle="▶ Pousser le chariot" />
            <span style={{ fontSize: 13.5, color: KIT.txt2 }}>t = {nb(tc, 1)} s. Tirez les flèches F et f avec le doigt.</span>
          </div>
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Curseur nom="Poussée F" valeur={F} onChange={v => { animC.pause(); setF(v); }} min={0} max={100} pas={5} unite={`${NB}N`} decimales={0} couleur="#ea580c" />
          <Curseur nom="Frottement f" valeur={f} onChange={v => { animC.pause(); setFr(v); }} min={0} max={60} pas={5} unite={`${NB}N`} decimales={0} couleur="#b91c1c" />
          <Curseur nom="Masse du chariot chargé" valeur={m} onChange={v => { animC.pause(); setM(v); }} min={10} max={80} pas={5} unite={`${NB}kg`} decimales={0} couleur="#475569" />
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Le chariot part de l’arrêt. Si la poussée ne dépasse pas le frottement, il reste immobile ; si elles sont égales en mouvement, la vitesse ne change plus.</div>
        </div></div>}
      {ong === 'chute' && <div className="int1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>
          <Colonne objet={obj} milieu={mil} t={tt} pts={cu.slice(0, iT + 1)} k={0.8} descente={descente} traces={traces} temoin={mil !== 'vide' ? temoin : null} onLacher={() => animT.lancer(tt)} />
          <GrapheV courbes={[{ pts: cu.map(p => [p[0], p[1]]), couleur: COUL.violet }, ...(mil !== 'vide' ? [{ pts: [[0, 0], [tMaxC, M.G * tMaxC]], couleur: COUL.bleu, tirets: true }] : [])]} tMax={tMaxC} vMax={vMaxC} tPas={tMaxC / 4} vPas={enHuile ? 0.005 : 5} couper point={{ t: pT[0], v: pT[1], couleur: COUL.violet, dv: enHuile ? 4 : 1 }} label={`Vitesse de chute en fonction du temps (violet) et modèle de la chute libre (tirets bleus) ; axe vertical fixe de 0 à ${nb(vMaxC, enHuile ? 3 : 0)} m/s ; point à la date choisie.`} />
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <BoutonAnim A={animT} date={tt} tMax={tMaxC} libelle="▶ Lâcher l’objet" />
            <span style={{ fontSize: 13.5, color: KIT.txt2 }}>{enHuile ? 'Animation très ralentie (20 ms en 4 s).' : 'Animation ralentie (2 s en 4 s).'} Cercles en pointillés : positions à intervalles de temps égaux.</span>
          </div>
          <Chips items={[['v (m/s)', nb(pT[1], 3), COUL.violet], ['v limite (m/s)', Number.isFinite(vl) ? nb(vl, vl < 1 ? 4 : 1) : 'aucune', '#334155']]} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Objet" valeur={obj} onChange={v => { animT.pause(); setObj(v); if (v === 'balle' && mil === 'huile') setMil('air'); }} options={Object.entries(M.OBJETS).map(([k, x]) => [k, x.nom])} />
          <Choix nom="Milieu" valeur={mil} onChange={v => { animT.pause(); setMil(v); }} options={Object.entries(M.MILIEUX).filter(([k]) => !(obj === 'balle' && k === 'huile')).map(([k, x]) => [k, x.nom])} />
          {obj === 'balle' && <div style={{ fontSize: 13, color: KIT.txt2 }}>La balle en mousse, moins dense que l’huile, y flotterait : ce milieu n’est pas proposé pour elle.</div>}
          <Curseur nom="Date" valeur={tt} onChange={v => { animT.pause(); setT(v); }} min={0} max={tMaxC} pas={tMaxC / 40} unite={`${NB}s`} decimales={tMaxC < 0.1 ? 4 : tMaxC < 1 ? 3 : 2} couleur="#ea580c" />
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Les flèches des forces sont à l’échelle du poids. Le frottement grandit avec la vitesse.</div>
        </div></div>}
      {ong === 'energie' && <div className="int1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>
          <Cycliste v={vE} m={mc} f={fc} />
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <BoutonAnim A={animE} date={te} tMax={dtc} libelle="▶ Accélérer depuis l’arrêt" />
            <span style={{ fontSize: 13.5, color: KIT.txt2 }}>La barre orange est l’énergie cinétique : doublez la vitesse et comparez.</span>
          </div>
          <Chips items={[['Ec (J)', nb(M.ec(mc, vc), 0), COUL.orange], ['𝒫 pour accélérer (W)', nb(M.puissanceAcceleration(mc, 0, vc, dtc), 0), BLEU], ['𝒫 pour maintenir (W)', nb(M.puissanceMaintien(fc, vc), 0), COUL.rouge]]} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Curseur nom="Masse (cycliste et vélo)" valeur={mc} onChange={setMc} min={50} max={120} pas={5} unite={`${NB}kg`} decimales={0} couleur="#475569" />
          <Curseur nom="Vitesse atteinte" valeur={vc} onChange={setVc} min={1} max={12} pas={0.5} unite={`${NB}m/s`} decimales={1} couleur="#15803d" />
          <Curseur nom="Durée de l’accélération" valeur={dtc} onChange={setDtc} min={2} max={30} pas={1} unite={`${NB}s`} decimales={0} couleur="#0369a1" />
          <Curseur nom="Frottement à cette vitesse" valeur={fc} onChange={setFc} min={2} max={60} pas={1} unite={`${NB}N`} decimales={0} couleur="#b91c1c" />
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Accélérer : 𝒫 = ΔEc divisé par Δt (frottements négligés). Rouler à vitesse constante : 𝒫 = f × v.</div>
        </div></div>}
    </div>);
}

export function SimulationInt1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('int1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE), [g3, setG3] = useEtatPersistant(CLES[2], VIDE);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('newton');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2, g3], setters = [setG1, setG2, setG3], guide = guides[parc - 1], setGuide = setters[parc - 1];

  const ETAPES1 = [
    { id: 'bilan', titre: 'Un bilan de forces',
      texte: <>On étudie un chariot de supermarché chargé (masse m = 30{NB}kg), modélisé par un point, dans le référentiel terrestre. Il est d’abord <strong>immobile</strong> sur un sol horizontal. Une action mécanique (de la Terre, du sol, d’une main…) se modélise par une <strong>force</strong>, en newtons (N).</>,
      tache: { type: 'qcm', q: 'Quelles forces s’exercent sur le chariot immobile ?', ordreFixe: true, bonne: 1,
        options: ['Son poids seulement', 'Son poids et la réaction du sol', 'Son poids, la réaction du sol et une « force d’inertie »', 'Aucune, puisqu’il est immobile'],
        expl: 'La Terre l’attire (poids, vers le bas) et le sol le soutient (réaction, vers le haut). Ces deux forces se compensent : le chariot reste immobile.',
        indice: 'Quels objets sont en contact ou en interaction avec le chariot ?' } },
    { id: 'mru', titre: 'À vitesse constante',
      texte: <>Un client pousse le chariot avec une force horizontale F = 20{NB}N : le chariot avance <strong>en ligne droite à vitesse constante</strong>. Le sol et l’air exercent une force de frottement f, opposée au mouvement.</>,
      tache: { type: 'num', q: 'Que vaut le frottement f (en N) ?', unite: 'N', vrai: 20, tol: 0.02, cs: 2, carnet: 'f à vitesse constante',
        calcul: () => ['Mouvement rectiligne uniforme : les forces se compensent (principe d’inertie)', 'Horizontalement : f = F = 20 N'],
        pieges: [[0, 'Le chariot avance : un frottement s’oppose bien au mouvement.', 0.02], [40, 'Les forces se compensent : f égale F, elle ne s’y ajoute pas.', 0.02], [294, 'C’est l’ordre de grandeur du poids, vertical : il ne compense pas une force horizontale.', 0.02]],
        expl: 'f = 20 N : poussée et frottement se compensent.', indice: 'Vitesse constante en ligne droite : que dit le principe d’inertie ?' } },
    { id: 'dv', titre: 'Pousser plus fort',
      retenirTitre: 'Principe d’inertie', retenir: <><CarteInertie /><ul style={ULS}><li>Forces compensées ⇔ repos ou mouvement rectiligne uniforme.</li><li>Une force n’est pas nécessaire pour entretenir un mouvement.</li></ul></>,
      texte: <>Parti de l’arrêt, le chariot est maintenant poussé avec F = 50{NB}N ; le frottement vaut toujours f = 20{NB}N. Sur une courte durée Δt, la <strong>variation de vitesse</strong> est donnée par Δv ≈ (ΣF divisé par m) × Δt, où ΣF est la somme des forces (ici horizontales).</>,
      tache: { type: 'num', q: 'De combien la vitesse augmente-t-elle en Δt = 2,0 s (en m/s) ?', unite: 'm/s', vrai: 2, tol: 0.02, cs: 2, carnet: 'Δv en 2,0 s',
        calcul: () => ['ΣF = F − f = 50 − 20 = 30 N, dans le sens du mouvement', 'Δv ≈ frac(30|30) × 2,0 = 2,0 m/s'],
        pieges: [[50 / 30 * 2, 'Le frottement s’oppose à la poussée : ΣF = F − f.', 0.02], [1, 'C’est l’accélération : multipliez par Δt = 2,0 s.', 0.02], [70 / 30 * 2, 'On soustrait le frottement, on ne l’ajoute pas.', 0.02]],
        expl: 'Δv ≈ 2,0 m/s.', indice: 'ΣF = F − f, puis Δv ≈ ΣF divisé par m, fois Δt.' } },
    { id: 'a', titre: 'La deuxième loi de Newton',
      texte: <>Dans le référentiel terrestre (supposé galiléen), la <strong>deuxième loi de Newton</strong> s’écrit ΣF = m × a pour un mouvement rectiligne. Mêmes forces : F = 50{NB}N, f = 20{NB}N, m = 30{NB}kg.</>,
      tache: { type: 'num', q: 'Quelle est l’accélération du chariot (en m/s²) ?', unite: 'm/s²', vrai: 1, tol: 0.02, cs: 2, carnet: 'a',
        calcul: () => ['a = frac(ΣF|m) = frac(50 − 20|30)', 'a = 1,0 m/s² : sa vitesse augmente de 1,0 m/s chaque seconde'],
        pieges: [[50 / 30, 'ΣF = F − f : le frottement compte.', 0.02], [900, 'On divise par la masse, on ne multiplie pas.', 0.02]],
        expl: 'a = 1,0 m/s², cohérent avec Δv = 2,0 m/s en 2,0 s.', indice: 'a = ΣF divisé par m.' } },
    { id: 'frein', titre: 'Retrouver une force',
      texte: <>Le client lâche le chariot (m = 30{NB}kg) alors qu’il roule à 2,0{NB}m/s : il s’arrête régulièrement en 4,0{NB}s. Seul le frottement agit horizontalement. La loi de Newton permet de retrouver cette force à partir du mouvement.</>,
      tache: { type: 'num', q: 'Quelle est la valeur du frottement pendant cet arrêt (en N) ?', unite: 'N', vrai: 15, tol: 0.03, cs: 2, carnet: 'f pendant l’arrêt',
        calcul: () => ['a = frac(0 − 2,0|4,0) = −0,50 m/s² (opposée au mouvement)', 'f = m × |a| = 30 × 0,50 = 15 N'],
        pieges: [[60, 'Calculez d’abord l’accélération : Δv divisé par Δt = 0,50 m/s².', 0.03], [0.5, 'C’est l’accélération : multipliez par la masse.', 0.03], [240, 'Divisez Δv par Δt (et non l’inverse).', 0.03]],
        expl: 'f = 15 N.', indice: 'Calculez a = Δv divisé par Δt, puis f = m × a (en valeur).' } },
    { id: 'poids', titre: 'Le poids et sa valeur',
      retenirTitre: 'Deuxième loi de Newton', retenir: <><CarteNewton /><ul style={ULS}><li>ΣF = m × a ; Δv ≈ (ΣF divisé par m) × Δt.</li><li>Elle sert à prévoir Δv ou à retrouver une force.</li></ul></>,
      texte: <>Le <strong>poids</strong> est la force d’attraction gravitationnelle exercée par la Terre sur un objet proche de sa surface : P = m × g, avec g = 9,8{NB}N/kg. Masse du chariot : 30{NB}kg.</>,
      tache: { type: 'num', q: 'Quel est le poids du chariot (en N) ?', unite: 'N', vrai: 294, tol: 0.02, cs: 2, affiche: v => String(Math.round(v)), carnet: 'poids du chariot',
        calcul: () => ['P = m × g = 30 × 9,8', 'P ≈ 2,9 × 10² N, environ 20 fois le frottement'],
        pieges: [[30, 'C’est la masse (en kg), pas le poids (en N).', 0.02], [3.06, 'On multiplie par g, on ne divise pas.', 0.02]],
        expl: 'P ≈ 294 N.', indice: 'P = m × g.' } },
    { id: 'gravit', titre: 'Le poids, une force de gravitation',
      texte: <>La force d’attraction gravitationnelle entre deux masses m₁ et m₂ distantes de d vaut F = G × m₁ × m₂ divisé par d², avec G = 6,67 × 10⁻¹¹ N·m²·kg⁻². Pour un objet posé sur la Terre, d est le rayon terrestre.</>,
      tache: { type: 'qcm', q: 'Comment varie le poids d’un objet qu’on éloigne beaucoup de la Terre ?', ordreFixe: true, bonne: 2,
        options: ['Il reste le même, car sa masse ne change pas', 'Il augmente, car l’objet tombe de plus haut', 'Il diminue, car la distance au centre augmente', 'Il s’annule dès qu’on quitte le sol'],
        expl: 'La force est divisée par d² : plus l’objet est loin du centre de la Terre, plus son poids est faible. Sa masse, elle, ne change pas.',
        indice: 'Où se trouve d dans l’expression ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez faire un bilan de forces, utiliser le principe d’inertie, prévoir une variation de vitesse ou retrouver une force par la deuxième loi de Newton, et calculer un poids. Parcours suivant : « 2. Chute verticale ».</>, tache: null },
  ];
  const ETAPES2 = [
    { id: 'libre', titre: 'La chute libre',
      texte: <>On lâche sans vitesse une bille d’acier. Un objet est en <strong>chute libre</strong> s’il n’est soumis qu’à son poids (les autres forces sont négligeables). On repère sa position sur un axe Oz vertical, orienté vers le bas, d’origine le point de départ.</>,
      tache: { type: 'qcm', q: 'Que vaut l’accélération d’un objet en chute libre ?', ordreFixe: true, bonne: 0,
        options: ['g ≈ 9,8 m/s², quelle que soit sa masse', 'Elle est plus grande pour un objet plus lourd', 'Elle est nulle, car la chute est « libre »', 'Elle diminue pendant la chute'],
        expl: 'ΣF = m × a avec ΣF = P = m × g, donc a = g : la masse se simplifie.',
        indice: 'Écrivez la deuxième loi de Newton avec le poids seul.' } },
    { id: 'v', titre: 'La vitesse au cours de la chute',
      texte: <>En chute libre, sans vitesse initiale : a = g, donc la vitesse augmente régulièrement : v(t) = g × t (g = 9,8{NB}m/s²).</>,
      tache: { type: 'num', q: 'Quelle est la vitesse de la bille après 1,5 s de chute (en m/s) ?', unite: 'm/s', vrai: 14.7, tol: 0.02, cs: 2, carnet: 'v(1,5 s)',
        calcul: () => ['v = g × t = 9,8 × 1,5', 'v ≈ 15 m/s (14,7 m/s avant arrondi)'],
        pieges: [[6.53, 'On multiplie g par t, on ne divise pas.', 0.02], [11.0, 'C’est la distance parcourue, pas la vitesse.', 0.02]],
        expl: 'v ≈ 14,7 m/s (environ 53 km/h).', indice: 'v = g × t.' } },
    { id: 'z', titre: 'La distance parcourue',
      texte: <>La position est une primitive de la vitesse : z(t) = ½ × g × t² (départ en z = 0, sans vitesse). On prend g = 9,8{NB}m/s².</>,
      tache: { type: 'num', q: 'Quelle distance la bille a-t-elle parcourue en 1,5 s (en m) ?', unite: 'm', vrai: 11.025, tol: 0.02, cs: 2, carnet: 'z(1,5 s)',
        calcul: () => ['z = ½ × 9,8 × 1,5²', 'z ≈ 11 m'],
        pieges: [[22.05, 'Le facteur ½ manque.', 0.02], [7.35, 'Le temps est au carré : 1,5² = 2,25.', 0.02], [14.7, 'C’est la vitesse.', 0.02]],
        expl: 'z ≈ 11 m.', indice: 'z = ½ g t², avec t au carré.' } },
    { id: 'air', titre: 'Avec l’air',
      retenirTitre: 'Chute libre', retenir: <><CarteChute /><ul style={ULS}><li>Seul le poids : a = g, v = g t, z = ½ g t².</li><li>Modèle valable si les autres forces sont négligeables.</li></ul></>,
      texte: <>On lâche ensemble, de la même hauteur, la bille d’acier (33{NB}g) et une balle en mousse plus grosse mais bien plus légère (4 g) (4{NB}g). Le graphique compare la vitesse de la balle en mousse (violet) au modèle de la chute libre (tirets).</>,
      tache: { type: 'qcm', q: 'Pourquoi la balle en mousse s’écarte-t-elle du modèle de la chute libre ?', ordreFixe: true, bonne: 3,
        options: ['Son poids augmente pendant la chute', 'La chute libre ne vaut que pour l’acier', 'L’air la pousse vers le bas pendant toute la chute', 'Le frottement de l’air n’est plus négligeable'],
        expl: 'Le frottement de l’air grandit avec la vitesse ; pour un objet léger, il devient vite comparable au poids : la chute n’est plus libre. Pour la bille d’acier, il reste négligeable sur quelques mètres.',
        indice: 'Comparez le poids des deux objets à une même force de frottement.' } },
    { id: 'archi', titre: 'Dans un liquide',
      texte: <>On lâche une petite bille de verre (rayon 2,0{NB}mm) dans une éprouvette d’huile de silicone. Trois forces agissent : le poids, la <strong>poussée d’Archimède</strong> Π et le frottement f du liquide.</>,
      tache: { type: 'qcm', q: 'Quelle force, dirigée vers le haut, ne dépend pas de la vitesse de la bille ?', ordreFixe: true, bonne: 1,
        options: ['Le frottement exercé par l’huile', 'La poussée d’Archimède', 'Le poids de la bille', 'La réaction du fond de l’éprouvette'],
        expl: 'La poussée d’Archimède est verticale, vers le haut, et dépend du volume immergé et de la masse volumique du liquide, pas de la vitesse. Le frottement, lui aussi vers le haut, augmente avec la vitesse.',
        indice: 'Laquelle existe même si la bille est immobile dans l’huile ?' } },
    { id: 'limite', titre: 'La vitesse limite',
      texte: <>La vitesse de la bille de verre augmente puis devient constante, au bout d’environ un centième de seconde : c’est la <strong>vitesse limite</strong>.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire des forces quand la vitesse limite est atteinte ?', ordreFixe: true, bonne: 2,
        options: ['Le poids est devenu nul', 'Le frottement a disparu', 'Elles se compensent : P = Π + f', 'Seule la poussée d’Archimède agit'],
        expl: 'Vitesse constante en ligne droite : les forces se compensent (principe d’inertie). Le frottement a grandi jusqu’à ce que Π + f égale P.',
        indice: 'Mouvement rectiligne uniforme : que dit le principe d’inertie ?' } },
    { id: 'eta', titre: 'Mesurer une viscosité',
      texte: <>Pour une bille dans un liquide visqueux, le frottement vaut f = 6π × η × r × v (η : viscosité, en Pa·s ; r : rayon). À la vitesse limite, f = P − Π. Mesures : P − Π = 5,02 × 10⁻⁴{NB}N ; r = 2,0 × 10⁻³{NB}m ; v(lim) = 1,33 × 10⁻²{NB}m/s.</>,
      tache: { type: 'num', q: 'Quelle est la viscosité de l’huile (en Pa·s) ?', unite: 'Pa·s', vrai: 5.02e-4 / (6 * Math.PI * 0.002 * 0.0133), tol: 0.03, cs: 2, carnet: 'viscosité η',
        calcul: () => ['η = frac(P − Π|6π × r × v(lim))', 'η = frac(5,02 × 10⁻⁴|6π × 2,0 × 10⁻³ × 1,33 × 10⁻²) ≈ 1,0 Pa·s'],
        pieges: [[6 * Math.PI * 6 * Math.PI * (PV - PIV) / (6 * Math.PI * 0.002 * 0.0133), 'Le facteur 6π est au dénominateur.', 0.03], [(PV - PIV) / (0.002 * 0.0133), 'N’oubliez pas le facteur 6π au dénominateur.', 0.03]],
        expl: 'η ≈ 1,0 Pa·s (une huile environ mille fois plus visqueuse que l’eau).', indice: 'Isolez η dans f = 6π η r v, avec f = P − Π.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Vitesse limite', retenir: <><CarteLimite /><ul style={ULS}><li>Frottement croissant avec v : la vitesse tend vers une limite.</li><li>À la vitesse limite, les forces se compensent.</li></ul></>,
      texte: <>Vous savez caractériser une chute libre (v = g t, z = ½ g t²), expliquer l’effet du frottement et de la poussée d’Archimède, et exploiter une vitesse limite. Parcours suivant : « 3. Énergie et puissance ».</>, tache: null },
  ];
  const ETAPES3 = [
    { id: 'ec', titre: 'L’énergie cinétique',
      texte: <>Un cycliste et son vélo (m = 80{NB}kg) roulent en ligne droite. Un objet en mouvement stocke une <strong>énergie cinétique</strong> Ec = ½ × m × v², en joules (J), avec v en m/s.</>,
      tache: { type: 'num', q: 'Quelle est l’énergie cinétique à 5,0 m/s (en J) ?', unite: 'J', vrai: 1000, tol: 0.02, cs: 2, affiche: v => String(Math.round(v)), carnet: 'Ec à 5,0 m/s',
        calcul: () => ['Ec = ½ × 80 × 5,0²', 'Ec = 1,0 × 10³ J'],
        pieges: [[200, 'La vitesse est au carré.', 0.02], [2000, 'Le facteur ½ manque.', 0.02], [400, 'Facteur ½ et carré : ½ × 80 × 25.', 0.02]],
        expl: 'Ec = 1 000 J.', indice: 'Ec = ½ m v², v au carré.' } },
    { id: 'travail', titre: 'Le travail d’une force',
      texte: <>Une force constante F transfère de l’énergie au système qui se déplace de A à B : c’est son <strong>travail</strong> W = F × AB × cos α, en joules, α étant l’angle entre la force et le déplacement. Le frottement de l’air sur le cycliste est opposé au déplacement (α = 180°).</>,
      tache: { type: 'qcm', q: 'Quel est le signe du travail du frottement ?', ordreFixe: true, bonne: 1,
        options: ['Positif : il aide le cycliste à avancer', 'Négatif : il est résistant', 'Nul : il ne fait pas varier l’énergie', 'Il dépend de la vitesse du cycliste'],
        expl: 'cos 180° = −1 : W(f) = −f × AB < 0. Le frottement retire de l’énergie au système : son travail est résistant.',
        indice: 'Que vaut cos 180° ?' } },
    { id: 'wf', titre: 'Le travail de la force motrice',
      texte: <>Au démarrage, on modélise l’action qui propulse le système {'{'}cycliste + vélo{'}'} par une force motrice constante F = 100{NB}N, horizontale, dans le sens du déplacement (α = 0°), sur AB = 12,5{NB}m.</>,
      tache: { type: 'num', q: 'Quel est le travail de cette force (en J) ?', unite: 'J', vrai: 1250, tol: 0.02, cs: 2, affiche: v => String(Math.round(v)), carnet: 'W(F) sur 12,5 m',
        calcul: () => ['W = F × AB × cos 0° = 100 × 12,5 × 1', 'W = 1 250 J'],
        pieges: [[8, 'On multiplie la force par la distance, on ne divise pas.', 0.02], [-1250, 'α = 0° : cos α = 1, le travail est moteur (positif).', 0.02]],
        expl: 'W(F) = 1 250 J.', indice: 'W = F × AB × cos α, avec cos 0° = 1.' } },
    { id: 'theoreme', titre: 'Bilan d’énergie',
      texte: <>Sur ces 12,5{NB}m, les frottements (air, roulement : 20{NB}N en moyenne) ont un travail de −250{NB}J ; le poids et la réaction de la route, perpendiculaires au déplacement, ont un travail nul. Travail de la force motrice : 1 250{NB}J. La <strong>variation d’énergie cinétique</strong> est égale à la somme des travaux des forces.</>,
      tache: { type: 'qcm', q: 'Parti de l’arrêt, quelle énergie cinétique le cycliste atteint-il ?', ordreFixe: true, bonne: 3,
        options: ['1 250 J, le travail de la force motrice', '1 500 J, la somme des valeurs absolues', '250 J, le travail du frottement', '1 000 J, la somme des travaux'],
        expl: 'ΔEc = 1 250 − 250 = 1 000 J : le cycliste atteint 5,0 m/s (Ec = 1 000 J, étape 1).',
        indice: 'Ajoutez les travaux avec leur signe.' } },
    { id: 'pacc', titre: 'La puissance pour accélérer',
      retenirTitre: 'Énergie et travail', retenir: <><CarteEnergie /><ul style={ULS}><li>Ec = ½ m v² ; ΔEc = somme des travaux des forces.</li><li>Travail moteur (positif) ou résistant (négatif).</li></ul></>,
      texte: <>La <strong>puissance moyenne</strong> 𝒫 mesure la rapidité d’un transfert : 𝒫 = W divisé par Δt, en watts (W). Frottements négligés, le cycliste (80{NB}kg) passe de 0 à 5,0{NB}m/s (Ec = 1 000{NB}J) en 10{NB}s.</>,
      tache: { type: 'num', q: 'Quelle puissance moyenne doit-il fournir (en W) ?', unite: 'W', vrai: 100, tol: 0.02, cs: 2, affiche: v => String(Math.round(v)), carnet: '𝒫 pour accélérer',
        calcul: () => ['W = ΔEc = 1 000 J', '𝒫 = frac(1 000|10) = 100 W'],
        pieges: [[10000, 'On divise par la durée.', 0.02], [40, 'La puissance se calcule avec l’énergie (½ m v²), pas avec m × v.', 0.02]],
        expl: '𝒫 = 100 W.', indice: '𝒫 = énergie transférée divisée par la durée.' } },
    { id: 'pmaint', titre: 'La puissance pour rouler à vitesse constante',
      texte: <>À 5,0{NB}m/s constants, il faut compenser le frottement de l’air f = 15{NB}N. En une seconde, le cycliste parcourt 5,0{NB}m : la puissance à fournir vaut 𝒫 = f × v.</>,
      tache: { type: 'num', q: 'Quelle puissance faut-il pour maintenir 5,0 m/s (en W) ?', unite: 'W', vrai: 75, tol: 0.02, cs: 2, affiche: v => String(Math.round(v)), carnet: '𝒫 pour maintenir 5,0 m/s',
        calcul: () => ['𝒫 = f × v = 15 × 5,0', '𝒫 = 75 W'],
        pieges: [[3, 'On multiplie f par v.', 0.02], [100, 'C’est la puissance pour accélérer.', 0.02]],
        expl: '𝒫 = 75 W, à peu près ce qu’un cycliste amateur fournit sans effort particulier.', indice: '𝒫 = f × v.' } },
    { id: 'double', titre: 'Rouler deux fois plus vite',
      texte: <>Le frottement de l’air est à peu près proportionnel au carré de la vitesse : f = k × v². À 10{NB}m/s au lieu de 5,0{NB}m/s, f est donc multiplié par 4.</>,
      tache: { type: 'qcm', q: 'Par combien est multipliée la puissance pour maintenir la vitesse ?', ordreFixe: true, bonne: 2,
        options: ['Par 2', 'Par 4', 'Par 8', 'Elle ne change pas'],
        expl: '𝒫 = f × v : f est multiplié par 4 et v par 2, donc 𝒫 par 8 (600 W au lieu de 75 W). D’où l’intérêt d’une position aérodynamique.',
        indice: '𝒫 = f × v : chacun des deux facteurs change.' } },
    { id: 'bilan3', titre: 'Le bilan du parcours 3',
      texte: <>Vous savez calculer une énergie cinétique et un travail, relier ΔEc aux travaux des forces et estimer la puissance moyenne pour accélérer ou maintenir une vitesse. En exploration, faites varier forces, chutes et puissances ; en défi, calculez une variation de vitesse ou une puissance.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2, ETAPES3][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(() => (t === 'newton' ? { genre: 'newton', ...M.tirageNewton(), verifie: false, corr: false } : { genre: 'puissance', ...M.tiragePuissance(), verifie: false, corr: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 3
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>{ch}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'bilan') return b(<Chariot F={0} f={0} forces={[]} label="Chariot de supermarché immobile sur un sol horizontal." />);
      if (idE === 'mru') return b(<Chariot F={20} f={20} v={1} forces={['P', 'R', 'F']} echelleH={2.4} valeurP label="Chariot poussé vers la droite par une force de 20 N, à vitesse constante ; poids et réaction du sol verticaux." />);
      if (idE === 'dv' || idE === 'a') return b(<Chariot F={50} f={20} v={1} echelleH={2.4} valeurP label="Chariot poussé avec 50 N vers la droite, frottement de 20 N vers la gauche." />);
      if (idE === 'frein') return b(<><Chariot F={0} f={15} v={1.5} forces={['P', 'R', 'f']} echelleH={2.4} valeurP label="Chariot lâché qui roule vers la droite et ralentit : poids et réaction verticaux, frottement vers la gauche." /><GrapheV courbes={[{ pts: [[0, 2], [4, 0], [5, 0]], couleur: COUL.vert }]} tMax={5} vMax={2.5} tPas={1} vPas={0.5} label="Vitesse du chariot lâché : de 2,0 m/s à 0 en 4,0 s, en ligne droite décroissante." /></>);
      if (idE === 'poids' || idE === 'gravit') return b(<Chariot F={0} f={0} forces={['P', 'R']} label="Chariot immobile : poids vers le bas, réaction du sol vers le haut." />);
      return b(<><Chariot F={50} f={20} v={2} echelleH={2.4} /><GrapheV courbes={[{ pts: M.chariot({ tFin: 6 }), couleur: COUL.vert }]} tMax={6} vMax={6} tPas={1} vPas={1} label="Vitesse du chariot poussé : droite croissante." /></>);
    }
    if (parc === 2) {
      if (idE === 'libre' || idE === 'v' || idE === 'z') return b(<><Colonne objet="bille" milieu="vide" t={idE === 'z' ? 1.5 : 0.3} label={idE === 'libre' ? 'Bille d’acier en chute, seul son poids est représenté.' : 'Bille d’acier en chute libre, poids seul.'} />{idE === 'z' && <GrapheV courbes={[{ pts: [[0, 0], [1.5, 14.7]], couleur: COUL.bleu }]} tMax={1.5} vMax={15} tPas={0.5} vPas={5} label="Vitesse en chute libre : une droite partant de 0." />}</>);
      if (idE === 'air') return b(<><Colonne objet="balle" milieu="air" t={1.2} /><GrapheV courbes={[{ pts: M.chute(M.OBJETS.balle, M.MILIEUX.air, 1.5).map(p => [p[0], p[1]]), couleur: COUL.violet }, { pts: [[0, 0], [1.5, 14.7]], couleur: COUL.bleu, tirets: true }]} tMax={1.5} vMax={15} tPas={0.5} vPas={5} label="Vitesse de la balle en mousse (courbe violette qui s’infléchit) et modèle de la chute libre (tirets bleus, droite)." /></>);
      return b(<><Colonne objet="verre" milieu="huile" t={idE === 'archi' ? 0.004 : 0.15} />{idE !== 'archi' && <GrapheV courbes={[{ pts: M.chute(verre, M.MILIEUX.huile, 0.08).map(p => [p[0], p[1]]), couleur: COUL.violet }]} tMax={0.08} vMax={0.02} tPas={0.02} vPas={0.005} label="Vitesse de la bille de verre dans l’huile : elle augmente puis devient constante, vers 0,013 m/s." />}</>);
    }
    if (idE === 'ec' || idE === 'travail') return b(<Cycliste ec={idE !== 'ec'} v={5} m={80} f={idE === 'ec' ? 0 : 15} label={idE === 'ec' ? 'Cycliste en ligne droite à 5,0 m/s.' : 'Cycliste ; le frottement de l’air est opposé au mouvement.'} />);
    if (idE === 'double') return b(<Cycliste v={10} m={80} f={60} label="Cycliste à 10 m/s : frottement de l’air de 60 N opposé au mouvement." />);
    return b(<Cycliste ec={idE !== 'wf' && idE !== 'theoreme'} v={5} m={80} f={idE === 'pmaint' ? 15 : 20} />);
  }

  // ---------- défis ----------
  const verifier = () => {
    const dq = defi.genre === 'newton' ? M.diagNewton(defi, lireNombre(defi.rep)) : M.diagPuissance(defi, lireNombre(defi.rep));
    setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'newton' ? noterA : noterB)(dq.ok);
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['newton', 'Variation de vitesse'], ['puissance', 'Puissance moyenne']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'newton' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : variation de vitesse</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un chariot de <strong>{defi.m}{NB}kg</strong> est poussé avec <strong>{defi.F}{NB}N</strong> ; le frottement vaut <strong>{defi.f}{NB}N</strong>. De combien sa vitesse augmente-t-elle en <strong>{defi.dt}{NB}s</strong> ?</div>
      <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}>Δv = <input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" aria-label="Variation de vitesse en m/s" style={{ ...sel, width: 110 }} /> m/s</label>
      <IndiceDefi>Δv ≈ (ΣF divisé par m) × Δt, avec ΣF = F − f.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : puissance moyenne</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{defi.type === 'accel' ? <>Un cycliste et son vélo (<strong>{defi.m}{NB}kg</strong>) passent de l’arrêt à <strong>{defi.v}{NB}m/s</strong> en <strong>{defi.dt}{NB}s</strong> (frottements négligés). Quelle puissance moyenne faut-il ?</> : <>Un cycliste roule à <strong>{defi.v}{NB}m/s</strong> constants ; le frottement de l’air vaut <strong>{defi.f}{NB}N</strong>. Quelle puissance doit-il fournir ?</>}</div>
      <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}>𝒫 = <input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" aria-label="Puissance en watts" style={{ ...sel, width: 110 }} /> W</label>
      <IndiceDefi>{defi.type === 'accel' ? 'ΔEc = ½ m v², puis 𝒫 = ΔEc divisé par Δt.' : 'À vitesse constante : 𝒫 = f × v.'}</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'newton'
        ? <>ΣF = {defi.F} − {defi.f} = {defi.F - defi.f}{NB}N ; Δv ≈ ({defi.F - defi.f} divisé par {defi.m}) × {defi.dt} = <strong>{nb(M.attenduNewton(defi), 2)}{NB}m/s</strong>.</>
        : defi.type === 'accel' ? <>ΔEc = ½ × {defi.m} × {defi.v}² = {nb(M.ec(defi.m, defi.v), 0)}{NB}J ; 𝒫 = {nb(M.ec(defi.m, defi.v), 0)} divisé par {defi.dt} = <strong>{nb(M.attenduPuissance(defi), 0)}{NB}W</strong>.</> : <>𝒫 = {defi.f} × {defi.v} = <strong>{nb(M.attenduPuissance(defi), 0)}{NB}W</strong>.</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'newton' ? <Chariot F={defi.F} f={defi.f} m={defi.m} v={1} echelleH={1.4} noms /> : <Cycliste ec={false} v={defi.v} m={defi.m || 80} f={defi.f || 0} label="Cycliste sur une route horizontale." />);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Point matériel</strong> et <strong>référentiel terrestre</strong> supposé galiléen (les lois de Newton y sont valables pour des durées courtes).</li>
      <li><strong>Chariot</strong> : frottement constant pendant le mouvement (modèle simple) ; valeurs inventées.</li>
      <li><strong>Chute dans l’air</strong> : frottement proportionnel au carré de la vitesse ; <strong>dans l’huile</strong> : frottement de Stokes f = 6π η r v (petite bille, mouvement lent), η = 1,0 Pa·s choisi pour l’huile ; g = 9,8 N/kg. Pour la bille d’acier dans l’huile (rapide et dense), le nombre de Reynolds dépasse 1 : la loi de Stokes n’est alors qu’une approximation.</li>
      <li><strong>Énergie</strong> : la force motrice est un modèle : c’est la route qui pousse la roue arrière vers l’avant, et l’énergie vient des muscles du cycliste. Puissance « pour accélérer » calculée sans frottement ; « pour maintenir » : 𝒫 = f × v. Les puissances réelles d’un cycliste sont un peu plus grandes (rendement, roulement).</li>
      <li><strong>Notations</strong> : P désigne le poids, 𝒫 la puissance moyenne.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Chariot : que se passe-t-il quand la poussée est juste égale au frottement ?</li>
        <li>Chute : la bille d’acier dans l’air atteint-elle une vitesse limite en 2 s ? Quelle est sa vitesse limite ?</li>
        <li>Énergie : quelle puissance pour passer à 10 m/s en 10 s ? Et pour s’y maintenir ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Forces compensées ⇔ repos ou mouvement rectiligne uniforme ; sinon Δv ≈ (ΣF divisé par m) × Δt.</li>
        <li>Chute libre : a = g ; v = g t ; z = ½ g t². Frottement et poussée d’Archimède : vitesse limite.</li>
        <li>Ec = ½ m v² ; ΔEc = somme des travaux ; 𝒫 = W divisé par Δt ; à vitesse constante 𝒫 = f × v.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .int1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .int1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .int1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .int1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .int1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Forces et chute verticale : lois de Newton, frottements, puissance</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Faire un <strong>bilan de forces</strong>, appliquer les <strong>lois de Newton</strong>, étudier une <strong>chute verticale</strong> avec ou sans frottement, puis estimer une <strong>énergie</strong> et une <strong>puissance</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Forces et lois de Newton'], [2, '2. Chute verticale'], [3, '3. Énergie et puissance']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`int1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={3} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'newton' ? suiviA : suiviB} /></div>}</div> : null}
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
