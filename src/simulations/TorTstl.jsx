import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { LienArduino } from "./LienArduino";
import { useState, useEffect, useMemo } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./torTstlModele";
import { GrapheTemps, GrapheTOR, CodeTor, StyleTor } from "./TorScene";
import { EnceinteScene, SvgLireCourbeCarte, SvgSeuilsCentresCarte } from "./TorTstlScene";
import { SvgChaineTorCarte, SvgUnSeuilCarte, SvgHysteresisCarte, SvgReglagesCarte } from "./TorSchemas";
import { Chips, StyleAnim } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 429 — « Régulation tout ou rien : seuils, hystérésis et courbe T(t) » (terminale STL, SPCL, Systèmes et procédés, chapitre Régulation).
//  Une simulation pour travailler la régulation TOR SEULE (pas de P ni de PI : ils viennent bien plus tard dans l'année). Enceinte chauffée par une lampe,
//  comme dans le TP Arduino « RegulTemp » (A sans hystérésis, B avec), mais avec d'autres valeurs que celles du TP.
//  Parcours 1 « Un seuil » : détection à seuil programmable, régulation à un seuil, lecture de T(t), relais qui claque.
//  Parcours 2 « Deux seuils » : hystérésis, exploiter T(t) (période, dépassement), influence de l'écart des seuils, de la puissance et du
//  placement des seuils autour de la consigne.
//  Capacités (jamais affichées) : concevoir, à l'aide d'un microcontrôleur, un système de détection à seuil programmable ; tracer et exploiter l'évolution
//  temporelle des grandeurs utiles pour des régulations TOR à un seuil et à deux seuils ; citer l'influence des valeurs de seuil autour de la consigne.
//  Voir src/simulations/torTstlModele.js pour les hypothèses.
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 429, CLE_P1 = 'tor2-guide-p1', CLE_P2 = 'tor2-guide-p2';
declarerDefis(SIM_ID, [['seuils', 'Régler les deux seuils']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const DUREE = M.DUREE;
const nombre = s => M.lireNb(s);

// essais du parcours guidé (calculés une fois). L'essai à un seuil dure 20 min (assez pour voir la montée puis le régime), les autres 40 min.
const DUREE_UN = 1200;
const ESSAIS = {
  un30: { P: 40, regle: { type: 'un', c: 30 }, duree: DUREE_UN },
  d1: { P: 40, regle: { type: 'deux', bas: 29, haut: 31 }, duree: DUREE },
  d2: { P: 40, regle: { type: 'deux', bas: 28, haut: 32 }, duree: DUREE },
  p80: { P: 80, regle: { type: 'deux', bas: 29, haut: 31 }, duree: DUREE },
  dnc: { P: 40, regle: { type: 'deux', bas: 30, haut: 32 }, duree: DUREE },
};
const RES = Object.fromEntries(Object.entries(ESSAIS).map(([k, v]) => { const sim = M.simuler({ ...v }); return [k, { ...v, sim, b: M.bilan(sim, v.duree === DUREE_UN ? 700 : M.DEPUIS), t29: M.dateAtteinte(sim, 29) }]; }));
const T30 = M.dateAtteinte(RES.un30.sim, 30);                // première date à 30 °C (s)
// ralenti automatique : à un seuil, le relais bascule toutes les 5 s simulées ; au-delà de ×10 l'image clignote (inconfortable)
const V_RALENTI = 10, RAL_UN = T30 + 30;
// durée moyenne d'une phase de chauffe en régime établi (relais fermé), pour le piège « durée de chauffe » de l'étape période
const chauffeMoyenne = sim => { const im = sim.images.filter(f => f.t >= M.DEPUIS); let tot = 0, n = 0, debut = null; im.forEach((f, i) => { if (f.y === 1 && debut === null) debut = f.t; if (debut !== null && (f.y === 0 || i === im.length - 1)) { if (f.y === 0) { tot += f.t - debut; n++; } debut = null; } }); return n ? tot / n : NaN; };
const CHAUFFE_D1 = chauffeMoyenne(RES.d1.sim);

// lecture d'une simulation : temps simulé qui avance (×60 par défaut ; ralenti automatique après tRal si on le demande ;
// debutFin : l'essai est déjà « acquis » (courbe complète), on la relit avec le curseur)
function useLectureSim(duree, cle, { debutFin = false, tRal = null } = {}) {
  const [etat, setEtat] = useState({ t: debutFin ? duree : 0, joue: false, cle });
  const [vit, setVit] = useState(60);
  const memeCle = etat.cle === cle;
  const t = memeCle ? etat.t : (debutFin ? duree : 0), joue = memeCle && etat.joue;
  useEffect(() => {
    if (!joue) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => {
      const dt = Math.min((now - der) / 1000, 0.05); der = now;
      setEtat(e => { const v = tRal !== null && e.t >= tRal ? Math.min(vit, V_RALENTI) : vit; const nt = Math.min(duree, e.t + dt * v); return { ...e, t: nt, joue: nt < duree }; });
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [joue, vit, duree, tRal]);
  const lancer = () => setEtat({ t: reduitMouvement() ? duree : 0, joue: !reduitMouvement(), cle });
  const fini = t >= duree - 1e-9;
  const setT = v => setEtat({ t: Math.max(0, Math.min(duree, v)), joue: false, cle });
  const ralenti = tRal !== null && t >= tRal && vit > V_RALENTI && joue;
  return { t, joue, fini, lancer, pause: () => setEtat(e => ({ ...e, t, cle, joue: false })), reprendre: () => setEtat(e => ({ ...e, t, cle, joue: true })), setT, vit, setVit, ralenti };
}
function Lecture({ L, duree, libelle = 'Lancer le chauffage', fin = false }) {
  const pasBtn = () => ({ ...stylePetitBouton(false, '#334155'), minHeight: 36, minWidth: 44 });
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '6px 4px' }}>
      {L.joue ? <button onClick={L.pause} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
        : <button onClick={L.t > 0 && !L.fini ? L.reprendre : L.lancer} style={styleBouton(true, BLEU)}>{L.fini ? '↻ Rejouer' : L.t > 0 ? '▶ Reprendre' : `▶ ${libelle}`}</button>}
      <label style={{ flex: '1 1 160px', minWidth: 0 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Temps : {nb(L.t / 60, 1)}{NB}min sur {nb(duree / 60, 0)}</span>
        <input type="range" min={0} max={duree} step={1} value={L.t} onChange={ev => L.setT(Number(ev.target.value))} aria-label="Temps simulé" style={{ width: '100%', minHeight: 30 }}/>
      </label>
      {fin && <span style={{ display: 'flex', gap: 4 }}>
        <button onClick={() => L.setT(L.t - 6)} aria-label="Reculer de 6 secondes" style={pasBtn()}>◀ 6{NB}s</button>
        <button onClick={() => L.setT(L.t + 6)} aria-label="Avancer de 6 secondes" style={pasBtn()}>6{NB}s ▶</button></span>}
      <span style={{ display: 'flex', gap: 4 }}>{[[30, '×30'], [60, '×60'], [120, '×120']].map(([v, l]) => <button key={v} onClick={() => L.setVit(v)} aria-pressed={L.vit === v} style={{ ...stylePetitBouton(L.vit === v, '#334155'), minHeight: 36 }}>{l}</button>)}</span>
      {L.ralenti && <span style={{ fontSize: 12.5, color: KIT.txt2, flexBasis: '100%' }}>Ralenti automatique (×{V_RALENTI}) : le relais bascule très souvent, on le ralentit pour le voir.</span>}
    </div>);
}
const imageA = (sim, t) => sim.images[Math.max(0, Math.min(sim.images.length - 1, Math.floor(t)))];
// point de la caractéristique : état à l'instant t (température mesurée, commande)
const ptCaract = (sim, t) => { const f = imageA(sim, t); return t >= 60 ? [{ x: f.m, y: f.y, sens: 'monte' }] : []; };
const seuilsDe = r => (r.type === 'un' ? [{ v: r.c, nom: `seuil ${nb(r.c, 1)} °C`, c: '#dc2626' }] : [{ v: r.haut, nom: `haut ${nb(r.haut, 1)} °C`, c: '#ea580c' }, { v: r.bas, nom: `bas ${nb(r.bas, 1)} °C`, c: '#7c3aed', dessous: true }]);
const tmaxDe = r => Math.max(36, Math.ceil(((r.type === 'un' ? r.c : r.haut) + 4) / 2) * 2);
const aria = (f, P) => `Enceinte chauffée par une lampe de ${P} watts commandée par un relais ${f.y ? 'fermé' : 'ouvert'} ; la sonde mesure ${nb(f.m, 1)} degrés.`;

// ---------- scène d'un essai (parcours guidé) ----------
const CONFIG = {
  seuil1: { essai: 'un30', code: 'un-fixe', zoom: true, vuA: 900 }, lire: { essai: 'un30', fin: true, curseur: true }, claque: { essai: 'un30', fin: true, zoom: true, curseur: true },
  deux: { code: 'user', user: true, vuA: 1500 }, hyst: { essai: 'd1', caract: true, vuA: 600 }, lire2: { essai: 'd1', fin: true, curseur: true }, depassement: { essai: 'd1', fin: true, curseur: true },
  ecart: { code: 'user', user: true, vuA: 1500 }, ecartq: { essai: 'd2', fin: true }, puissance: { essai: 'p80', fin: true }, centrage: { essai: 'dnc', fin: true },
};
function SceneEssai({ id, codeVals, setCodeVals, onVu }) {
  const cfg = CONFIG[id] || {};
  const ub = nombre(codeVals.bas), uh = nombre(codeVals.haut);
  const userOk = cfg.user && !!M.regleValide('deux', NaN, ub, uh);
  const run = useMemo(() => { if (cfg.essai) return RES[cfg.essai]; if (!userOk) return null; const regle = { type: 'deux', bas: ub, haut: uh }; return { P: 40, regle, duree: DUREE, sim: M.simuler({ P: 40, regle }) }; }, [cfg.essai, userOk, ub, uh]);
  const duree = run ? run.duree : DUREE;
  const tRal = run && run.regle.type === 'un' ? RAL_UN : null;
  const L = useLectureSim(duree, `${id}-${run ? `${run.regle.type}${run.regle.bas ?? run.regle.c}${run.regle.haut ?? ''}${run.P}` : 'x'}`, { debutFin: !!cfg.fin, tRal });
  const f = run ? imageA(run.sim, L.t) : { T: M.TA, m: M.TA, y: 0, Pl: 0 };
  const vu = cfg.vuA !== undefined && L.t >= cfg.vuA;
  useEffect(() => { if (vu && onVu) onVu(); }, [vu, onVu]);
  return (
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <EnceinteScene T={f.T} m={f.m} y={f.y} lampe={f.Pl} P={run ? run.P : 40} aria={aria(f, run ? run.P : 40)}/>
        {run && <Lecture L={L} duree={duree} fin={!!cfg.fin}/>}
      </div>
      {cfg.code === 'user' && <CodeTor variante="deux" valeurs={codeVals} editable pause={M.PAS_MES} onChange={(k, v) => setCodeVals(c => ({ ...c, [k]: v }))}/>}
      {cfg.code === 'un-fixe' && <CodeTor variante="un" valeurs={{ seuil: '30' }} pause={M.PAS_MES}/>}
      {cfg.user && !run && <div style={{ fontSize: 14, color: '#b45309', padding: '2px 8px' }}>Écrivez les deux seuils (en °C, le seuil haut au-dessus du seuil bas) pour pouvoir lancer le chauffage.</div>}
      {run && <div style={{ ...styleBoite, padding: 6 }}>
        <GrapheTemps images={run.sim.images} tCur={L.t} duree={duree} seuils={seuilsDe(run.regle)} tmin={16} tmax={tmaxDe(run.regle)} libEau="air" mesure={false} curseur={!!cfg.curseur}
          aria={`Température de l’air de l’enceinte et commande du relais en fonction du temps, ${run.regle.type === 'un' ? 'à un seuil' : 'à deux seuils'}.`}/>
        <Chips items={[['Température de l’air', `${nb(f.T, 1)}${NB}°C`, '#2563eb'], ['Temps', `${nb(L.t / 60, 1)}${NB}min`, '#475569'], ['Relais', f.y ? 'fermé' : 'ouvert', f.y ? '#ea580c' : '#475569']]}/>
      </div>}
      {run && cfg.zoom && <div style={{ ...styleBoite, padding: 6 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, margin: '2px 6px' }}>Zoom sur les 3 dernières minutes : on voit chaque ouverture et fermeture du relais</div>
        <GrapheTemps images={run.sim.images} tCur={L.t} duree={180} t0={Math.max(0, L.t - 180)} pasX={0.5} seuils={seuilsDe(run.regle)} tmin={run.regle.c - 1} tmax={run.regle.c + 1} libEau="air" mesure={false} libCmd="relais (zoom)"
          aria="Zoom sur les trois dernières minutes : température de l’air et commande du relais."/>
      </div>}
      {run && cfg.caract && <div style={{ ...styleBoite, padding: 6 }}>
        <GrapheTOR xmin={26} xmax={34} regle={run.regle} points={ptCaract(run.sim, L.t)} aria="Caractéristique de la régulation à deux seuils : la commande du relais en fonction de la température mesurée ; le point bleu indique l’état à l’instant choisi."/>
        <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '4px 8px', lineHeight: 1.5 }}>Le <strong>point bleu</strong> donne l’état à l’instant du curseur : sa position horizontale est la température mesurée, sa position verticale est la commande (100 % : lampe allumée, 0 % : lampe éteinte). Faites défiler le temps : le point suit le chemin orange quand la température monte, puis le chemin violet pointillé quand elle redescend.</div>
      </div>}
    </div>);
}

// ---------- détection : la lampe chauffe sans arrêt, le voyant s'allume quand la mesure dépasse SEUIL_ALERTE ----------
const DUREE_DET = 1800;
const SIM_DET = M.simuler({ P: 40, regle: { type: 'un', c: 1000 }, duree: DUREE_DET, bruitAmp: 0 });
function SceneDetect({ seuilTxt, setSeuilTxt }) {
  const seuil = nombre(seuilTxt), valide = Number.isFinite(seuil);
  const L = useLectureSim(DUREE_DET, 'detect');
  const f = imageA(SIM_DET, L.t);
  const voyant = valide && f.m > seuil;
  return (
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <EnceinteScene T={f.T} m={f.m} y={f.y} lampe={f.Pl} P={40} voyant={voyant} aria={`Enceinte chauffée en continu par une lampe de 40 watts ; la sonde mesure ${nb(f.m, 1)} degrés ; le voyant est ${voyant ? 'allumé' : 'éteint'}.`}/>
        <Lecture L={L} duree={DUREE_DET} libelle="Chauffer sans arrêt"/>
      </div>
      <CodeTor variante="detect" valeurs={{ seuil: seuilTxt }} editable pause={M.PAS_MES} onChange={(k, v) => setSeuilTxt(v)}/>
      <div style={{ ...styleBoite, padding: 6 }}>
        <GrapheTemps images={SIM_DET.images} tCur={L.t} duree={DUREE_DET} seuils={valide ? [{ v: seuil, nom: `SEUIL_ALERTE ${nb(seuil, 1)} °C`, c: '#dc2626' }] : []} tmin={16} tmax={50} libEau="air" mesure={false} libCmd="relais (toujours fermé)"
          aria="Température de l’air qui monte sans arrêt, lampe allumée en continu, et seuil d’alerte."/>
        <Chips items={[['Mesure', `${nb(f.m, 1)}${NB}°C`, '#2563eb'], ['Voyant', voyant ? 'allumé' : 'éteint', voyant ? '#dc2626' : '#475569']]}/>
      </div>
    </div>);
}

// ---------- régulation manuelle : l'élève est le régulateur (interrupteur à la main), la lampe est inertielle ----------
const DUREE_MAN = 1200, VIT_MAN = 20, CIBLE_MAN = 35, T0_MAN = 28;
function SceneManuel({ onFini }) {
  const [st, setSt] = useState({ phase: 'attente', t: 0, y: 0, hist: [], marches: 0, e: { T: T0_MAN, Ts: T0_MAN, Pl: 0 } });
  useEffect(() => {
    if (st.phase !== 'marche') return undefined;
    let raf = 0, der = performance.now();
    const tic = now => {
      const dt = Math.min((now - der) / 1000, 0.05); der = now;
      setSt(s => {
        if (s.phase !== 'marche') return s;
        let { e, t } = s; const hist = s.hist.slice(); const tfin = Math.min(DUREE_MAN, (s.tc ?? 0) + dt * VIT_MAN);
        while (t + M.DT <= tfin + 1e-9) { e = M.pas(e, s.y, 40); t += M.DT; if (Math.abs(t - Math.round(t)) < 1e-9) hist.push({ t: Math.round(t), T: e.T, Ts: e.Ts, m: e.Ts, y: s.y, Pl: e.Pl / 40 }); }
        return { ...s, e, t, tc: tfin, hist, phase: t >= DUREE_MAN - 1e-9 ? 'fini' : 'marche' };
      });
      raf = requestAnimationFrame(tic);
    };
    raf = requestAnimationFrame(tic);
    return () => cancelAnimationFrame(raf);
  }, [st.phase]);
  useEffect(() => { if (st.phase === 'fini' && onFini) onFini(); }, [st.phase, onFini]);
  const demarrer = () => setSt({ phase: 'marche', t: 0, tc: 0, y: 0, hist: [{ t: 0, T: T0_MAN, Ts: T0_MAN, m: T0_MAN, y: 0, Pl: 0 }], marches: 0, e: { T: T0_MAN, Ts: T0_MAN, Pl: 0 } });
  const basculer = () => setSt(s => (s.phase === 'marche' ? { ...s, y: s.y ? 0 : 1, marches: s.y ? s.marches : s.marches + 1 } : s));
  const imgs = st.hist.length ? st.hist : [{ t: 0, T: T0_MAN, Ts: T0_MAN, m: T0_MAN, y: 0, Pl: 0 }];
  const f = imgs[imgs.length - 1];
  const apres = st.hist.filter(x => x.t >= 300);
  const dans = apres.length ? Math.round(100 * apres.filter(x => Math.abs(x.T - CIBLE_MAN) <= 1).length / apres.length) : 0;
  return (
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <EnceinteScene T={f.T} m={f.m} y={st.y} lampe={f.Pl} P={40} aria={`Enceinte chauffée par une lampe de 40 watts ; interrupteur ${st.y ? 'fermé' : 'ouvert'} ; la sonde mesure ${nb(f.m, 1)} degrés.`}/>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '6px 4px' }}>
          {st.phase === 'marche'
            ? <button onClick={basculer} aria-pressed={!!st.y} style={{ ...styleBouton(true, st.y ? ORANGE_GUIDE : '#475569'), minHeight: 52, flex: '1 1 180px', fontSize: 16 }}>{st.y ? '🔌 Interrupteur FERMÉ : la lampe chauffe (cliquer pour ouvrir)' : '⭕ Interrupteur OUVERT : pas de chauffage (cliquer pour fermer)'}</button>
            : <button onClick={demarrer} style={styleBouton(true, BLEU)}>{st.phase === 'fini' ? '↻ Recommencer' : '▶ Démarrer'}</button>}
          <span style={{ fontSize: 13.5, color: KIT.txt2 }}>Temps : {nb(f.t / 60, 1)}{NB}min sur {nb(DUREE_MAN / 60, 0)} (×{VIT_MAN})</span>
        </div>
      </div>
      <div style={{ ...styleBoite, padding: 6 }}>
        <GrapheTemps images={imgs} tCur={f.t} duree={DUREE_MAN} seuils={[{ v: CIBLE_MAN, nom: `${CIBLE_MAN} °C voulus`, c: '#dc2626' }]} tmin={24} tmax={44} libEau="air" mesure={false} libCmd="interrupteur"
          aria="Température de l’air et état de l’interrupteur pendant la régulation manuelle."/>
        <Chips items={[['Température', `${nb(f.T, 1)}${NB}°C`, '#2563eb'], ['Fermetures', `${st.marches}`, '#15803d']]}/>
        {st.phase === 'fini' && <div role="status" style={{ margin: '6px 8px', fontSize: 14, lineHeight: 1.55, color: KIT.txt }}>Bilan de votre essai : vous avez fermé l’interrupteur {st.marches} fois ; après les 5 premières minutes, la température est restée à moins de 1{NB}°C de 35{NB}°C pendant {dans}{NB}% du temps.</div>}
      </div>
    </div>);
}

// ---------- exploration ----------
function Exploration() {
  const [ex, setEx] = useState({ type: 'deux', c: '30', bas: '29', haut: '31', P: 40 });
  const vc = nombre(ex.c), vb = nombre(ex.bas), vh = nombre(ex.haut);
  const valide = !!M.regleValide(ex.type, vc, vb, vh);
  const run = useMemo(() => { const r = M.regleValide(ex.type, vc, vb, vh); return r ? { P: ex.P, regle: r, sim: M.simuler({ P: ex.P, regle: r }) } : null; }, [ex.type, vc, vb, vh, ex.P]);
  const tRalEx = run && run.regle.type === 'un' ? (M.dateAtteinte(run.sim, run.regle.c) || 0) + 30 : null;
  const L = useLectureSim(DUREE, JSON.stringify([ex.type, ex.c, ex.bas, ex.haut, ex.P]), { tRal: tRalEx });
  const f = run ? imageA(run.sim, L.t) : { T: M.TA, m: M.TA, y: 0, Pl: 0 };
  const b = run && L.t >= 1500 ? M.bilan({ images: run.sim.images.filter(x => x.t <= L.t), marches: run.sim.marches.filter(x => x <= L.t) }) : null;
  const montee = run ? M.dateAtteinte(run.sim, run.regle.type === 'un' ? run.regle.c - 0.5 : run.regle.bas) : null;
  return (
    <div className="tt-ex">
      <div className="tt-a" style={{ ...styleBoite, padding: 6 }}>
        <EnceinteScene T={f.T} m={f.m} y={f.y} lampe={f.Pl} P={ex.P} aria={aria(f, ex.P)}/>
        {run && valide ? <Lecture L={L} duree={DUREE}/> : <div style={{ color: '#dc2626', fontSize: 14, margin: 6 }}>Réglage impossible : les seuils doivent être entre 20 et 60 °C, le seuil haut au-dessus du seuil bas.</div>}
      </div>
      <div className="tt-b" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[['un', 'Un seuil'], ['deux', 'Deux seuils']].map(([k, l]) => <button key={k} onClick={() => setEx(x => ({ ...x, type: k }))} aria-pressed={ex.type === k} style={stylePetitBouton(ex.type === k, '#0f766e')}>{l}</button>)}
          {M.PUISSANCES.map(P => <button key={P} onClick={() => setEx(x => ({ ...x, P }))} aria-pressed={ex.P === P} style={stylePetitBouton(ex.P === P, '#b45309')}>{`Lampe ${P}${NB}W`}</button>)}
        </div>
        <CodeTor variante={ex.type === 'un' ? 'un' : 'deux'} valeurs={{ seuil: ex.c, bas: ex.bas, haut: ex.haut }} editable pause={M.PAS_MES} onChange={(k, v) => setEx(x => ({ ...x, [k === 'seuil' ? 'c' : k]: v }))}/>
        <div style={{ fontSize: 13.5, color: KIT.txt2 }}>Changez les seuils ou la puissance de la lampe, puis lancez le chauffage : la température et la commande du relais se tracent en direct.</div>
      </div>
      {run && <div className="tt-c" style={{ ...styleBoite, padding: 6 }}>
        <GrapheTemps images={run.sim.images} tCur={L.t} duree={DUREE} seuils={seuilsDe(run.regle)} tmin={16} tmax={tmaxDe(run.regle)} libEau="air" mesure={false} aria="Température de l’air de l’enceinte et commande du relais au cours du temps."/>
        <Chips items={[['Air', `${nb(f.T, 1)}${NB}°C`, '#2563eb'], ['Mises en marche par heure', b ? nb(b.parHeure, 0) : '…', '#15803d'], ['Écart min–max', b ? `${nb(b.Tmin, 1)} à ${nb(b.Tmax, 1)}${NB}°C` : '…', '#7c3aed'], ['Température moyenne', b ? `${nb(b.Tmoy, 1)}${NB}°C` : '…', '#b45309'], ['Première montée', montee ? `${nb(montee / 60, 1)}${NB}min` : '…', '#475569']]}/>
        {!b && <div style={{ fontSize: 13, color: KIT.txt2, margin: '4px 8px' }}>Les grandeurs sont calculées après les 25 premières minutes (montée en température terminée).</div>}
      </div>}
    </div>);
}

export function SimulationTorTstl() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviS, noterS] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('tor2-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [seuilTxt, setSeuilTxt] = useState('30');
  const [codeVals, setCodeVals] = useState({ bas: '', haut: '' });
  const [vus, setVus] = useState({});
  const [defi, setDefi] = useState(null);
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;

  const codeOk = (bas, haut) => nombre(codeVals.bas) === bas && nombre(codeVals.haut) === haut;
  const vu = k => !!vus[k];
  const marquer = k => setVus(v => (v[k] ? v : { ...v, [k]: true }));
  const bun = RES.un30.b, b1 = RES.d1.b, b2 = RES.d2.b, b80 = RES.p80.b, bnc = RES.dnc.b;
  const okDetect = nombre(seuilTxt) === 35;

  const ETAPES1 = [
    { id: 'enceinte', titre: 'Une enceinte à maintenir à 30 °C',
      texte: <>Un incubateur de laboratoire doit rester à <strong>30{NB}°C</strong>. Une <strong>lampe</strong> chauffe l’air de l’enceinte ; une <strong>sonde</strong> mesure sa température ; un <strong>microcontrôleur</strong> compare la mesure à un seuil et commande un <strong>relais</strong>, qui allume ou coupe la lampe. Le relais n’a que deux positions : c’est une régulation <strong>tout ou rien</strong> (TOR).</>,
      tache: { type: 'qcm', q: 'Quelle est la grandeur réglée (celle qu’on veut maintenir à la valeur voulue) ?', ordreFixe: true, bonne: 0,
        options: ['La température de l’air de l’enceinte', 'L’état du relais, qui est ouvert ou bien fermé', 'La puissance électrique de la lampe', 'La tension électrique du secteur'],
        expl: 'La grandeur réglée est celle qu’on veut maintenir à la consigne : la température de l’air. L’état du relais est la commande, c’est-à-dire la grandeur réglante : c’est sur elle que le microcontrôleur agit.',
        indice: 'Qu’est-ce que les élèves de l’incubateur veulent garder constant ?' } },
    { id: 'detecter', titre: 'Un système de détection à seuil programmable',
      texte: <>Avant de réguler, on commence par une <strong>détection</strong> : un voyant doit s’allumer quand la température de l’enceinte <strong>dépasse 35{NB}°C</strong>. Le microcontrôleur compare la mesure à la valeur écrite dans le programme : le <strong>seuil</strong> est <em>programmable</em>. Ici la lampe chauffe sans arrêt, donc la température monte indéfiniment. Écrivez la bonne valeur de <strong>SEUIL_ALERTE</strong> dans la case jaune, puis lancez le chauffage et regardez à quel moment le voyant s’allume.</>,
      tache: { type: 'action', ok: okDetect, consigne: okDetect ? '✓ SEUIL_ALERTE = 35 : le voyant s’allume quand la mesure dépasse 35 °C.' : 'Écrivez la bonne valeur de SEUIL_ALERTE (en °C) dans la case jaune.', attente: okDetect ? null : 'Alerte au-dessus de 35 °C.' } },
    { id: 'manuel', titre: 'Réguler à la main',
      retenirTitre: 'Détecter avec un seuil programmable',
      retenir: <><SvgChaineTorCarte/><ul style={ULS}>
        <li>Capteur, conditionneur, CAN, puis le programme <strong>compare</strong> la mesure à un <strong>seuil</strong>.</li>
        <li>Le seuil est une valeur écrite dans le programme : on la <strong>modifie</strong> pour l’adapter au problème.</li></ul></>,
      texte: <>Maintenant, <strong>c’est vous le régulateur</strong>. Fermez l’interrupteur pour chauffer, ouvrez-le pour arrêter, et essayez de garder la température <strong>le plus près possible de 35{NB}°C</strong> pendant 20 minutes simulées (1 minute réelle). L’enceinte part de 28{NB}°C. Observez ce qui se passe juste après chaque ouverture et chaque fermeture.</>,
      tache: { type: 'action', ok: vu('manuel'), consigne: vu('manuel') ? '✓ Essai terminé : regardez votre bilan sous le graphique.' : 'Cliquez sur « Démarrer », puis sur l’interrupteur, jusqu’à la fin des 20 minutes.', attente: vu('manuel') ? null : 'Régulez à la main autour de 35 °C.' } },
    { id: 'seuil1', titre: 'Réguler avec un seul seuil',
      texte: <>On confie la tâche au microcontrôleur. Premier programme : <strong>si la mesure est sous 30{NB}°C, la lampe est allumée ; sinon elle est éteinte</strong> (un seul seuil, égal à la consigne ; la sonde est lue toutes les 5 secondes). Lancez le chauffage : le temps est accéléré, et le zoom montre les ouvertures et fermetures du relais.</>,
      tache: { type: 'action', ok: vu('seuil1'), consigne: vu('seuil1') ? '✓ Essai observé : la courbe est enregistrée pour l’étape suivante.' : 'Lancez le chauffage et laissez défiler jusqu’à 15 minutes.', attente: vu('seuil1') ? null : 'Utilisez le bouton « Lancer le chauffage ».' } },
    { id: 'lire', titre: 'Lire la courbe : la montée en température',
      texte: <>On garde la courbe obtenue à l’étape précédente. La courbe bleue donne la température de l’air en fonction du temps ; la courbe verte, la commande du relais. Au départ, l’enceinte est à la température de la salle, 18{NB}°C. Déplacez le curseur de temps (ou les boutons 6{NB}s) jusqu’à ce que l’air atteigne la ligne du seuil : le trait pointillé et la case « Temps » donnent la date lue.</>,
      tache: { type: 'num', q: 'Au bout de combien de temps l’air atteint-il 30 °C pour la première fois ?', unite: 'min', vrai: T30 / 60, tol: 0.1, affiche: v => nb(v, 1), cs: 2, carnet: 'durée de la première montée à 30 °C',
        calcul: () => ['On lit l’instant où la courbe bleue atteint la ligne rouge du seuil (30 °C).', `C’est environ ${nb(T30 / 60, 1)} min, soit ${nb(T30, 0)} s.`, 'Hypothèse : on part de la température de la salle (18 °C) avec la lampe allumée en continu jusqu’au seuil.'],
        pieges: [[T30, 'Votre valeur est en secondes : la question demande des minutes (1 min = 60 s).', 0.1], [30, '30 est la température du seuil, pas une durée : lisez la date sur l’axe horizontal.', 0.01]],
        expl: `La température atteint 30 °C au bout d’environ ${nb(T30 / 60, 1)} min : c’est la durée de la montée, tant que la lampe est allumée en continu.`, indice: 'Cherchez la date (axe horizontal, en minutes, ou case « Temps ») où la courbe bleue touche la ligne du seuil.' } },
    { id: 'claque', titre: 'Que fait la commande une fois 30 °C atteints ?',
      texte: <>Même courbe. Déplacez le curseur de temps après la montée et regardez le zoom : la commande du relais (courbe verte) pendant que la température reste proche de 30{NB}°C. Chaque lecture de la sonde fluctue d’environ un dixième de degré.</>,
      tache: { type: 'qcm', q: 'Que fait le relais, et pourquoi ?', ordreFixe: true, bonne: 3,
        options: ['Il reste fermé : la température n’a pas encore atteint 31 °C, il continue de chauffer', 'Il reste ouvert, puisque la température a atteint la consigne', 'Il s’ouvre une seule fois, puis il ne bouge plus jamais', 'Il bascule sans arrêt : la mesure passe le seuil'],
        expl: `Avec un seul seuil, la moindre fluctuation de la mesure autour de 30 °C fait changer la commande : environ ${nb(bun.parHeure, 0)} mises en marche par heure. La température reste très proche de 30 °C (de ${nb(bun.Tmin, 1)} à ${nb(bun.Tmax, 1)} °C), mais un relais s’use à chaque commutation : il tomberait vite en panne.`,
        indice: 'Regardez la courbe verte du zoom : combien de fois passe-t-elle de 0 à 100 % en quelques minutes ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Régulation à un seuil',
      retenir: <><SvgUnSeuilCarte/><ul style={ULS}>
        <li>À un seuil : sortie 1 si la mesure est sous le seuil, 0 sinon (une marche).</li>
        <li>La mesure fluctue autour du seuil : la commande <strong>bascule sans arrêt</strong>.</li></ul></>,
      texte: <>Vous savez écrire le seuil d’un programme de détection, lire la durée d’une montée en température sur une courbe, et expliquer pourquoi un seul seuil fait claquer le relais. Parcours suivant : « 2. Deux seuils ».</>,
      tache: null },
  ];

  const ETAPES2 = [
    { id: 'deux', titre: 'Réguler avec deux seuils',
      texte: <>Deuxième programme, à <strong>deux seuils</strong> : on allume la lampe si la mesure passe <strong>sous le seuil bas</strong>, on l’éteint si elle passe <strong>au-dessus du seuil haut</strong>, et entre les deux on ne change rien. Écrivez <strong>SEUIL_BAS = 29</strong> et <strong>SEUIL_HAUT = 31</strong> (centrés sur la consigne de 30{NB}°C), puis lancez le chauffage.</>,
      tache: { type: 'action', ok: codeOk(29, 31) && vu('deux'), consigne: codeOk(29, 31) ? (vu('deux') ? '✓ Régulation à deux seuils observée.' : 'Lancez maintenant le chauffage et laissez défiler au moins 15 minutes.') : 'Écrivez 29 et 31 dans les cases jaunes du programme.', attente: codeOk(29, 31) && vu('deux') ? null : 'Seuils : 29 °C et 31 °C.' } },
    { id: 'hyst', titre: 'Entre les deux seuils',
      texte: <>Voici la commande du relais en fonction de la température mesurée, avec les seuils 29 et 31{NB}°C. Lancez le chauffage et déplacez le curseur de temps : le point bleu montre, à chaque instant, la température mesurée (position horizontale) et la commande (position verticale). Suivez-le sur plusieurs cycles.</>,
      tache: { type: 'qcm', q: 'Pour une mesure de 30,0 °C (entre les deux seuils), que vaut la commande ?', ordreFixe: true, bonne: 2,
        options: ['Toujours 100 % : on chauffe dès qu’on est sous 31 °C', 'Toujours 0 % : la consigne est atteinte, on coupe', 'Cela dépend : elle garde son état précédent', 'Toujours 50 % : la moitié de la puissance'],
        expl: 'Entre les deux seuils, le programme ne change rien : la commande vaut 100 % si la lampe vient d’être allumée (on arrive du seuil bas), 0 % si elle vient d’être éteinte (on arrive du seuil haut). La caractéristique forme un cycle : c’est l’hystérésis.',
        indice: 'Que dit le programme quand la mesure est entre SEUIL_BAS et SEUIL_HAUT ?' } },
    { id: 'lire2', titre: 'Exploiter la courbe : la période',
      retenirTitre: 'Deux seuils : l’hystérésis',
      retenir: <><SvgHysteresisCarte/><ul style={ULS}>
        <li>Sous le seuil bas : on chauffe ; au-dessus du seuil haut : on arrête ; entre les deux : <strong>rien ne change</strong>.</li>
        <li>La caractéristique forme un <strong>cycle</strong> (hystérésis) : beaucoup moins de commutations.</li></ul></>,
      texte: <>La température et la commande se répètent : un <strong>cycle</strong> commence à chaque mise en marche de la lampe. Une fois le régime établi (après les 15 premières minutes), on veut connaître la <strong>période</strong> : la durée entre deux mises en marche successives (deux fronts montants de la courbe verte). La courbe est déjà enregistrée : déplacez le curseur de temps (ou les boutons 6{NB}s) sur deux mises en marche successives, et lisez la case « Temps » à chaque fois.</>,
      tache: { type: 'num', q: 'Quelle est la période du cycle, en minutes ?', unite: 'min', vrai: b1.periode / 60, tol: 0.1, affiche: v => nb(v, 1), cs: 2, carnet: 'période du cycle (deux seuils)',
        calcul: () => ['Période = date d’une mise en marche − date de la mise en marche précédente.', `On lit environ ${nb(b1.periode / 60, 1)} min (${nb(b1.periode, 0)} s).`, 'Hypothèse : le régime est établi, la période est la même d’un cycle à l’autre.'],
        pieges: [[CHAUFFE_D1 / 60, 'C’est la durée de la chauffe seule (lampe allumée) : une période comprend aussi la phase d’arrêt.', 0.1], [b1.periode, 'Votre valeur est en secondes : la question demande des minutes.', 0.1]],
        expl: `La période vaut environ ${nb(b1.periode / 60, 1)} min : la lampe reste allumée ${nb(CHAUFFE_D1 / 60, 1)} min environ, puis éteinte le reste du cycle.`, indice: 'Placez le curseur sur une montée de la courbe verte (de 0 à 100 %), notez le temps, faites de même pour la montée suivante, puis retranchez.' } },
    { id: 'depassement', titre: 'Pourquoi la température dépasse-t-elle les seuils ?',
      texte: <>Avec les seuils 29 et 31{NB}°C, l’air monte jusqu’à {nb(b1.Tmax, 1)}{NB}°C et descend jusqu’à {nb(b1.Tmin, 1)}{NB}°C : il dépasse les seuils. Placez le curseur juste avant, puis juste après une ouverture du relais, et regardez la lampe dans l’enceinte et la courbe bleue.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’air dépasse-t-il le seuil haut ?', ordreFixe: true, bonne: 1,
        options: ['Le programme oublie parfois d’éteindre la lampe à temps', 'La lampe reste chaude un moment après la coupure', 'Le seuil haut est mal écrit dans le programme', 'L’air de l’enceinte refroidit beaucoup trop vite'],
        expl: 'Quand le relais s’ouvre, la lampe ne s’éteint pas instantanément : elle reste chaude et continue de chauffer l’air un moment, donc la température monte encore un peu au-dessus du seuil haut. De même, après la fermeture du relais, la lampe met du temps à chauffer : la température descend encore un peu sous le seuil bas. (La sonde a aussi un petit temps de réponse, mais ici il est bien plus faible que celui de la lampe.)',
        indice: 'Regardez la lampe dans l’enceinte juste après l’ouverture du relais : est-elle éteinte tout de suite ?' } },
    { id: 'ecart', titre: 'Écarter les seuils',
      retenirTitre: 'Lire une courbe T(t)',
      retenir: <><SvgLireCourbeCarte/><ul style={ULS}>
        <li>Les seuils se lisent aux instants où la commande <strong>bascule</strong>, pas aux extrêmes de la température.</li>
        <li>La <strong>période</strong> est la durée entre deux mises en marche ; la température dépasse un peu les seuils.</li></ul></>,
      texte: <>Essayez des seuils plus écartés : <strong>SEUIL_BAS = 28</strong> et <strong>SEUIL_HAUT = 32</strong>, puis lancez le chauffage. Avec 29 et 31{NB}°C, on avait environ {nb(b1.parHeure, 0)} mises en marche par heure et une température entre {nb(b1.Tmin, 1)} et {nb(b1.Tmax, 1)}{NB}°C.</>,
      tache: { type: 'action', ok: codeOk(28, 32) && vu('ecart'), consigne: codeOk(28, 32) ? (vu('ecart') ? '✓ Comparez les mises en marche et l’écart min–max.' : 'Lancez le chauffage et laissez défiler au moins 15 minutes.') : 'Écrivez 28 et 32 dans les cases jaunes.', attente: codeOk(28, 32) && vu('ecart') ? null : 'Seuils : 28 °C et 32 °C.' } },
    { id: 'ecartq', titre: 'Ce que change l’écart des seuils',
      texte: <>Bilan des deux essais : seuils à 29 et 31{NB}°C : environ {nb(b1.parHeure, 0)} mises en marche par heure, air entre {nb(b1.Tmin, 1)} et {nb(b1.Tmax, 1)}{NB}°C ; seuils à 28 et 32{NB}°C : environ {nb(b2.parHeure, 0)} mises en marche par heure, air entre {nb(b2.Tmin, 1)} et {nb(b2.Tmax, 1)}{NB}°C.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand on écarte les seuils ?', ordreFixe: true, bonne: 0,
        options: ['Moins de mises en marche, oscillation plus grande', 'Plus de mises en marche, et une oscillation plus petite qu’avant', 'Moins de mises en marche, et une oscillation plus petite aussi', 'Rien ne change : seule la consigne compte'],
        expl: 'Des seuils écartés laissent la température varier davantage avant de rallumer ou de couper : l’oscillation est plus grande, mais le relais commute moins souvent. Le choix des seuils est un compromis entre précision et usure du relais.',
        indice: 'Comparez les deux nombres de mises en marche, puis les deux écarts min–max.' } },
    { id: 'puissance', titre: 'Chauffer plus fort',
      texte: <>On remplace la lampe de 40{NB}W par une lampe de <strong>80{NB}W</strong>, avec les mêmes seuils (29 et 31{NB}°C). Lancez le chauffage. Avec 40{NB}W : première montée à 29{NB}°C en {nb(RES.d1.t29 / 60, 1)}{NB}min, air jusqu’à {nb(b1.Tmax, 1)}{NB}°C. Avec 80{NB}W : première montée en {nb(RES.p80.t29 / 60, 1)}{NB}min, air jusqu’à {nb(b80.Tmax, 1)}{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quel est l’effet d’une lampe plus puissante ?', ordreFixe: true, bonne: 3,
        options: ['Montée plus lente et dépassement plus petit', 'Aucun effet : les seuils sont les mêmes', 'La température ne descend plus entre deux chauffes', 'Montée plus rapide, dépassement plus grand'],
        expl: 'Plus de puissance : l’air monte plus vite ; la lampe, plus puissante, garde plus de chaleur à céder après la coupure : la température monte donc davantage au-dessus du seuil haut. Le dépassement augmente.',
        indice: 'Comparez la durée de la première montée, puis la température maximale.' } },
    { id: 'centrage', titre: 'Où placer les seuils par rapport à la consigne ?',
      retenirTitre: 'Influence des réglages',
      retenir: <><SvgReglagesCarte/><ul style={ULS}>
        <li>Seuils écartés : oscillation plus grande, moins de commutations.</li>
        <li>Puissance plus grande : montée plus rapide, dépassement plus grand ; le retard du capteur fait dépasser les seuils.</li></ul></>,
      texte: <>La consigne est toujours 30{NB}°C, mais on écrit maintenant <strong>SEUIL_BAS = 30</strong> et <strong>SEUIL_HAUT = 32</strong> : les deux seuils sont au-dessus de la consigne ou égaux à elle. Lancez le chauffage (lampe de 40{NB}W) et comparez avec l’essai à 29 et 31{NB}°C (température moyenne {nb(b1.Tmoy, 1)}{NB}°C).</>,
      tache: { type: 'qcm', q: 'Que devient la température moyenne de l’air avec ces seuils ?', ordreFixe: true, bonne: 1,
        options: ['Elle reste égale à la consigne, 30 °C', 'Elle devient supérieure à la consigne', 'Elle devient inférieure à la consigne', 'Elle n’a plus de valeur moyenne'],
        expl: `La température oscille autour du milieu des deux seuils, ici 31 °C : sa moyenne vaut environ ${nb(bnc.Tmoy, 1)} °C, au-dessus de la consigne. Pour que la moyenne soit égale à la consigne, il faut centrer les seuils sur la consigne (ici 29 et 31 °C pour 30 °C). Hypothèse : le chauffage et le refroidissement sont à peu près symétriques sur un cycle.`,
        indice: 'Autour de quelle valeur la température oscille-t-elle : le seuil bas, le seuil haut, ou leur milieu ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Seuils et consigne',
      retenir: <><SvgSeuilsCentresCarte/><ul style={ULS}>
        <li>Des seuils <strong>centrés</strong> sur la consigne donnent une température moyenne égale à la consigne.</li>
        <li>L’écart des seuils fixe le compromis entre précision et nombre de commutations.</li></ul></>,
      texte: <>Vous savez décrire une régulation en tout ou rien, expliquer l’intérêt de deux seuils (hystérésis), exploiter une courbe T(t) (seuils, période, dépassement) et prévoir l’effet de l’écart des seuils, de la puissance et de leur position autour de la consigne. En exploration, réglez vous-même seuils et puissance ; en défi, respectez un cahier des charges. Cette simulation ne traite que la régulation tout ou rien ; la régulation P et PI se travaillent plus tard, dans les simulations « Régulation TOR, P et PI » et « Régulation d’un bain chauffé ».</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = () => setDefi({ ...M.tirageDefi(), verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(); };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défi</button></span>;
  const onVu = idE === 'seuil1' && parc === 1 ? () => marquer('seuil1')
    : idE === 'deux' && codeOk(29, 31) ? () => marquer('deux') : idE === 'ecart' && codeOk(28, 32) ? () => marquer('ecart') : null;

  // ---------- défi ----------
  const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
  const verifier = () => { const dq = M.diagDefi(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterS(dq.ok); };
  const solution = defi ? M.solutionCentree(defi) : null;
  const voletDefi = defi && (<div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler les deux seuils</div>
    <div style={{ ...lbl, marginBottom: 6 }}>Cahier des charges : une enceinte chauffée par une lampe de <strong>{defi.P}{NB}W</strong> doit rester entre <strong>{nb(defi.c - defi.tol, 1)} et {nb(defi.c + defi.tol, 1)}{NB}°C</strong> une fois la température atteinte (consigne {nb(defi.c, 0)}{NB}°C), avec <strong>au plus {defi.maxH} mises en marche par heure</strong>. Écrivez les deux seuils, puis vérifiez (la vérification simule 40 minutes).</div>
    <CodeTor variante="deux" valeurs={{ bas: defi.basTxt ?? '', haut: defi.hautTxt ?? '' }} editable onChange={(k, v) => setDefi(d => ({ ...d, [k + 'Txt']: v, [k]: nombre(v), verifie: false, corr: false }))}/>
    <IndiceDefi>Centrez les seuils sur {nb(defi.c, 0)} °C. Trop proches : trop de mises en marche. Trop écartés (ou avec le dépassement dû à l’inertie de la lampe) : la température sort de la bande.</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={nouveauDefi} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && solution && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      Une solution : des seuils centrés sur {nb(defi.c, 0)} °C, écartés de {nb(solution.e, 1)} °C, par exemple <strong>{nb(solution.bas, 1)}</strong> et <strong>{nb(solution.haut, 1)}</strong> : la température varie alors de {nb(solution.r.Tmin, 1)} à {nb(solution.r.Tmax, 1)} °C, avec {nb(solution.r.parHeure, 0)} mises en marche par heure.
    </div>}
  </div>);
  const sceneDefi = defi && defi.verifie && defi.dq.r
    ? <GrapheTemps images={defi.dq.r.sim.images} tCur={DUREE} duree={DUREE} seuils={[{ v: defi.c + defi.tol, nom: 'limite haute', c: '#dc2626' }, { v: defi.c - defi.tol, nom: 'limite basse', c: '#dc2626', dessous: true }]} tmin={16} tmax={Math.ceil((defi.c + 4) / 2) * 2} libEau="air" aria="Température de l’air simulée avec vos seuils, et les limites du cahier des charges."/>
    : <div style={{ fontSize: 14, color: KIT.txt2, padding: 10 }}>Le graphique de la simulation apparaîtra après « Vérifier ».</div>;

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Enceinte</strong> : air et parois à la même température, de capacité thermique équivalente 1 500 J/K ; pertes vers la salle proportionnelles à l’écart de température (1,0 W par degré), salle à 18 °C.</li>
      <li><strong>Lampe</strong> : c’est elle qui introduit le principal retard. La puissance qu’elle cède à l’air suit la commande du relais avec une constante de temps de 40 s (verre et support chauds : après la coupure, la lampe chauffe encore un moment ; après la fermeture, elle met du temps à chauffer). La valeur de 40 s est un ordre de grandeur choisi pour la simulation, pas une mesure.</li>
      <li><strong>Sonde</strong> : thermistance peu inertielle (constante de temps de 5 s, négligeable devant celle de la lampe) ; le microcontrôleur lit la mesure toutes les 5 s (instruction sleep(5)), avec une petite fluctuation d’environ 0,1 °C.</li>
      <li><strong>Relais</strong> : interrupteur idéal, sans délai. Un relais électromécanique courant est garanti pour environ 100 000 commutations : à plusieurs centaines de commutations par heure, cette durée de vie serait atteinte en quelques semaines.</li>
      <li><strong>Moyenne</strong> : la température moyenne est calculée sur le régime établi (après 15 minutes) ; elle est proche du milieu des deux seuils si le chauffage et le refroidissement sont à peu près symétriques, ce qui est vrai ici seulement approximativement.</li>
      <li><strong>Temps</strong> : 40 minutes simulées défilent en 40 secondes (×60). Ce modèle est une simplification pédagogique : une vraie enceinte a un temps de réponse et des valeurs différents.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Passez de un à deux seuils autour de 30 °C : combien de mises en marche par heure dans chaque cas ?</li>
        <li>Avec deux seuils, comparez les lampes de 25, 40 et 80 W : durée de la première montée, dépassement du seuil haut.</li>
        <li>Placez les deux seuils au-dessus de la consigne : que devient la température moyenne ?</li>
        <li>Réglez deux seuils très proches (29,9 et 30,1) : que retrouve-t-on ?</li>
      </ul>)}
      <LienArduino tp="regulation" texte="Avec une carte Arduino, un capteur de température et un relais, vous pouvez tracer vous-même la courbe T = f(t) sans hystérésis (programme A) puis avec hystérésis (programme B), et comparer."/>
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Un seuil : une marche ; une mesure qui fluctue fait basculer la commande sans arrêt.</li>
        <li>Deux seuils (hystérésis) : sous le bas on chauffe, au-dessus du haut on arrête, entre les deux rien ne change.</li>
        <li>Seuils écartés : moins de commutations, oscillation plus grande. Puissance plus grande : montée rapide, dépassement plus grand.</li>
        <li>Seuils centrés sur la consigne : température moyenne égale à la consigne.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleTor/><StyleAnim/>
      <style>{`
        .tt-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .tt-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); }
        @media (max-width: 900px) { .tt-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .tt-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .tt-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "a c" "b c"; } .tt-ex > .tt-a { grid-area: a; } .tt-ex > .tt-b { grid-area: b; } .tt-ex > .tt-c { grid-area: c; align-self: start; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Régulation tout ou rien : seuils, hystérésis et courbe T(t)</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une enceinte chauffée par une lampe, commandée par un <strong>relais</strong> : régulation à <strong>un seuil</strong>, puis à <strong>deux seuils</strong>, et lecture de la courbe température-temps. Régulation tout ou rien seulement.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Un seuil'], [2, '2. Deux seuils']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`tt-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.seuils`} etat={suiviS}/></div>}</div> : null}
        <div>
          {enGuide && (parc === 1 && idE === 'enceinte' ? <div style={{ ...styleBoite, padding: 6 }}><EnceinteScene T={M.TA} m={M.TA} y={0} lampe={0} P={40} aria="Enceinte chauffée par une lampe de 40 watts, relais ouvert, avec sa sonde de température et le microcontrôleur."/></div>
            : parc === 1 && idE === 'detecter' ? <SceneDetect key="detect" seuilTxt={seuilTxt} setSeuilTxt={setSeuilTxt}/>
            : parc === 1 && idE === 'manuel' ? <SceneManuel key="manuel" onFini={() => marquer('manuel')}/>
            : CONFIG[idE] && !(parc === 1 && idE === 'bilan1') ? <SceneEssai key={`${parc}-${idE}`} id={idE} codeVals={codeVals} setCodeVals={setCodeVals} onVu={onVu}/> : null)}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && parc === 2 && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>
        <LienArduino tp="regulation" texte="Le TP « régulation de température » reprend ces deux programmes (A sans hystérésis, B avec) sur un vrai montage."/>
        <div style={{ marginTop: 10 }}>{panneauHypo}</div></div>}
    </div>
  );
}
