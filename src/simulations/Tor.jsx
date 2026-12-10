import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { LienArduino } from "./LienArduino";
import { useState, useEffect, useMemo } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Frac, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./torModele";
import { FrigoScene, BainScene, GrapheTOR, GrapheTemps, CodeTor, StyleTor } from "./TorScene";
import { SvgChaineTorCarte, SvgUnSeuilCarte, SvgRegulationCarte, SvgHysteresisCarte, SvgReglagesCarte } from "./TorSchemas";
import { Chips, StyleAnim } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 375 — « Chaîne de mesure en tout ou rien : alerte et régulation de température » (première STL, SPCL, Instrumentation).
//  Parcours 1 « Une alerte » : alarme d'un réfrigérateur de stockage (seuil dans le programme, conversion N → T, caractéristique de transfert,
//  fluctuations autour du seuil). Parcours 2 « Réguler une température » : bain chauffé par une résistance commandée par un relais, à un puis deux seuils
//  (hystérésis), influence de l'écart des seuils, de la puissance et de la consigne.
//  Capacités visées (jamais affichées) : décrire une chaîne de mesure utilisée en tout ou rien ; identifier des applications ; tracer la caractéristique de transfert
//  (avec ou sans hystérésis) ; modifier une valeur dans le code pour fixer un seuil ; intérêt de l'hystérésis ; influence de la consigne, des seuils et de la puissance.
//  Notions reprises du Moodle SPCL « Instrumentation 1ère », séquence 5, sans ses situations (ni château d'eau, ni pendule, ni CO₂, ni badge RFID).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 375, CLE_P1 = 'tor1-guide-p1', CLE_P2 = 'tor1-guide-p2';
declarerDefis(SIM_ID, [['n', 'Écrire le seuil dans le programme'], ['seuils', 'Régler les deux seuils']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const DUREE = 1800;
const nombre = s => M.lireNb(s);
// simulations du parcours 2 (calculées une fois)
const SIMS = {
  un: { P: 500, regle: { type: 'un', c: 37 } },
  d05: { P: 500, regle: { type: 'deux', bas: 36.5, haut: 37.5 } },
  d10: { P: 500, regle: { type: 'deux', bas: 36, haut: 38 } },
  p1000: { P: 1000, regle: { type: 'deux', bas: 36.5, haut: 37.5 } },
  c45: { P: 500, regle: { type: 'deux', bas: 44.5, haut: 45.5 } },
};
const RES = Object.fromEntries(Object.entries(SIMS).map(([k, v]) => { const s = M.simuler({ ...v, duree: DUREE }); return [k, { ...v, sim: s, b: M.bilan(s, 600), t37: M.dateAtteinte(s, v.regle.type === 'un' ? v.regle.c : v.regle.bas) }]; }));

// lecture d'une simulation : temps simulé qui avance (60 s simulées par seconde réelle par défaut)
function useLectureSim(duree, cle) {
  const [etat, setEtat] = useState({ t: 0, joue: false, cle });
  const [vit, setVit] = useState(60);
  const t = etat.cle === cle ? etat.t : 0, joue = etat.cle === cle && etat.joue;
  useEffect(() => {
    if (!joue) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => {
      const dt = Math.min((now - der) / 1000, 0.05); der = now;
      setEtat(e => { const nt = Math.min(duree, e.t + dt * vit); return { ...e, t: nt, joue: nt < duree }; });
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [joue, vit, duree]);
  const lancer = () => setEtat({ t: reduitMouvement() ? duree : 0, joue: !reduitMouvement(), cle });
  return { t, joue, fini: etat.cle === cle && t >= duree - 1e-9, lancer, pause: () => setEtat(e => ({ ...e, joue: false })), reprendre: () => setEtat(e => ({ ...e, joue: true })), setT: v => setEtat({ t: v, joue: false, cle }), vit, setVit };
}
function Lecture({ L, duree, libelle = 'Lancer le chauffage' }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '6px 4px' }}>
      {L.joue ? <button onClick={L.pause} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
        : <button onClick={L.t > 0 && !L.fini ? L.reprendre : L.lancer} style={styleBouton(true, BLEU)}>{L.fini ? '↻ Relancer' : L.t > 0 ? '▶ Reprendre' : `▶ ${libelle}`}</button>}
      <label style={{ flex: '1 1 160px', minWidth: 0 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Temps : {nb(L.t / 60, 1)} min sur {nb(duree / 60, 0)}</span>
        <input type="range" min={0} max={duree} step={1} value={L.t} onChange={ev => L.setT(Number(ev.target.value))} aria-label="Temps simulé" style={{ width: '100%', minHeight: 30 }}/>
      </label>
      <span style={{ display: 'flex', gap: 4 }}>{[[30, '×30'], [60, '×60'], [120, '×120']].map(([v, l]) => <button key={v} onClick={() => L.setVit(v)} aria-pressed={L.vit === v} style={{ ...stylePetitBouton(L.vit === v, '#334155'), minHeight: 36 }}>{l}</button>)}</span>
    </div>);
}
const imageA = (sim, t) => sim.images[Math.max(0, Math.min(sim.images.length - 1, Math.floor(t)))];
const ptsCaract = (sim, t) => { const vis = sim.images.filter(f => f.t <= t && f.t >= 60); const out = []; for (let i = 0; i < vis.length; i += 4) out.push({ x: vis[i].m, y: vis[i].y, sens: i && vis[i].m < vis[i - 4].m ? 'descend' : 'monte' }); return out; };
const seuilsDe = r => (r.type === 'un' ? [{ v: r.c, nom: `seuil ${nb(r.c, 1)} °C`, c: '#dc2626' }] : [{ v: r.haut, nom: `haut ${nb(r.haut, 1)} °C`, c: '#ea580c' }, { v: r.bas, nom: `bas ${nb(r.bas, 1)} °C`, c: '#7c3aed', dessous: true }]);

// ---------- scènes du parcours 1 ----------
function ScenePartie1({ id, seuilTxt, setSeuilTxt, Tf, setTf, releve, setReleve }) {
  const [tReel, setTReel] = useState(0);
  const flicker = id === 'clignote';
  useEffect(() => {
    if (!flicker || reduitMouvement()) return undefined;
    let raf = 0; const t0 = performance.now();
    const pas = now => { setTReel((now - t0) / 1000); raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas); return () => cancelAnimationFrame(raf);
  }, [flicker]);
  const seuil = id === 'code' ? nombre(seuilTxt) : 8;
  const fixe = id === 'conversion' ? M.tDeN(720) : null;
  const T = flicker ? 8.0 + M.bruit(tReel * 0.9) : fixe ?? Tf;
  const n = M.nDeT(T), alarmeOn = isFinite(seuil) && M.tDeN(n) > seuil;
  const histo = useMemo(() => { if (!flicker) return []; const out = []; for (let s = 0; s <= 60; s += 1) { const m = 8.0 + M.bruit(s * 0.9); out.push({ t: s, T: m, m, y: m > 8 ? 1 : 0 }); } return out; }, [flicker]);
  const montreCode = ['code', 'conversion'].includes(id);
  const montreCurseur = ['caract', 'forme'].includes(id);
  const noter = () => setReleve(r => [...r.filter(p => Math.abs(p.x - Tf) > 0.05), { x: Tf, y: alarmeOn ? 1 : 0 }].slice(-16));
  return (
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <FrigoScene n={n} alarmeOn={alarmeOn} aria={`Réfrigérateur de stockage avec un capteur de température relié à un microcontrôleur qui lit N égal à ${n} ; l’alarme est ${alarmeOn ? 'allumée' : 'éteinte'}.`}/>
        {montreCurseur && <div style={{ margin: '6px 8px' }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>Température dans le réfrigérateur (réglage de l’expérience) : <span style={{ color: '#2563eb' }}>{nb(Tf, 1)}{NB}°C</span>
            <input type="range" min={2} max={14} step={0.1} value={Tf} onChange={ev => setTf(Number(ev.target.value))} style={{ width: '100%', minHeight: 34 }}/></label>
          {id === 'caract' && <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <button onClick={noter} style={styleBouton(true, BLEU)}><Pic n="plus"/>Noter le point ({nb(Tf, 1)}{NB}°C ; {alarmeOn ? 'alarme' : 'éteinte'})</button>
            {releve.length > 0 && <button onClick={() => setReleve([])} style={styleBouton(false)}>Effacer</button>}
            <span style={{ fontSize: 13.5, color: KIT.txt2 }}>{releve.length} point{releve.length > 1 ? 's' : ''}</span></div>}
        </div>}
      </div>
      {montreCode && <div><CodeTor variante="alerte" valeurs={{ seuil: id === 'code' ? seuilTxt : '8' }} editable={id === 'code'} onChange={(k, v) => setSeuilTxt(v)}/></div>}
      {montreCurseur && <div style={{ ...styleBoite, padding: 6 }}><GrapheTOR xmin={2} xmax={14} points={releve} regle={id === 'forme' ? { type: 'un', c: 8 } : null} inverse etiquettes={['éteinte', 'alarme']} aria={`Caractéristique de transfert de l’alarme : état de la sortie en fonction de la température, ${releve.length} points notés.`}/></div>}
      {flicker && <div style={{ ...styleBoite, padding: 6 }}><GrapheTemps images={histo} tCur={60} duree={60} secondes tmin={7.6} tmax={8.4} seuils={[{ v: 8, nom: 'seuil 8 °C', c: '#dc2626' }]} mesure={false} aria="Évolution de la température mesurée autour de 8 °C et état de l’alarme pendant une minute : l’alarme s’allume et s’éteint sans arrêt."/></div>}
    </div>);
}

// ---------- scènes du parcours 2 ----------
function ScenePartie2({ id, codeVals, setCodeVals, onVu }) {
  const cfg = { boucle: null, unseuil: 'un', probleme: 'un', deuxseuils: 'user', caract: 'd05', ecart: 'user', ecartq: 'd10', depassement: 'd05', puissance: 'p1000', consigne: 'c45', bilan: 'd05' }[id];
  const ub = nombre(codeVals.bas), uh = nombre(codeVals.haut);
  const userOk = isFinite(ub) && isFinite(uh) && uh > ub && ub > 20 && uh < 80;
  const run = useMemo(() => { if (cfg !== 'user') return cfg ? RES[cfg] : null; if (!userOk) return null; const regle = { type: 'deux', bas: ub, haut: uh }; return { P: 500, regle, sim: M.simuler({ P: 500, regle, duree: DUREE }) }; }, [cfg, userOk, ub, uh]);
  const L = useLectureSim(DUREE, `${id}-${run ? `${run.regle.type}${run.regle.bas ?? run.regle.c}${run.regle.haut ?? ''}${run.P}` : 'x'}`);
  const f = run ? imageA(run.sim, L.t) : { T: 20, m: 20, y: 0 };
  const quinze = L.t >= 900;
  useEffect(() => { if (quinze && onVu) onVu(); }, [quinze, onVu]);
  const b = run && L.t >= 700 ? M.bilan({ images: run.sim.images.filter(x => x.t <= L.t), marches: run.sim.marches.filter(x => x <= L.t) }, 600) : null;
  const tmax = run && run.regle.type === 'deux' && run.regle.haut > 42 ? 50 : 42;
  return (
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <div style={{ ...styleBoite, padding: 6 }}>
        <BainScene T={f.T} m={f.m} y={f.y} P={run ? run.P : 500} aria={`Bain d’eau chauffé par une résistance commandée par un relais ${f.y ? 'fermé' : 'ouvert'} ; la sonde mesure ${nb(f.m, 1)} degrés.`}/>
        {run && <Lecture L={L} duree={DUREE}/>}
      </div>
      {cfg === 'user' && <CodeTor variante="deux" valeurs={codeVals} editable onChange={(k, v) => setCodeVals(c => ({ ...c, [k]: v }))}/>}
      {run && <div style={{ ...styleBoite, padding: 6 }}>
        {id === 'caract'
          ? <GrapheTOR xmin={34} xmax={40} regle={run.regle} points={ptsCaract(run.sim, L.t)} aria="Caractéristique de transfert de la régulation à deux seuils : commande en fonction de la température mesurée, cycle d’hystérésis."/>
          : <GrapheTemps images={run.sim.images} tCur={L.t} duree={DUREE} seuils={seuilsDe(run.regle)} tmin={18} tmax={tmax} aria={`Température de l’eau et commande du relais en fonction du temps, ${run.regle.type === 'un' ? 'à un seuil' : 'à deux seuils'}.`}/>}
        <Chips items={[['Eau', `${nb(f.T, 1)}${NB}°C`, '#2563eb'], ['Relais', f.y ? 'fermé' : 'ouvert', f.y ? '#ea580c' : '#475569'], ['Mises en marche par heure', b ? nb(b.parHeure, 0) : '…', '#15803d'], ['Écart min–max', b ? `${nb(b.Tmin, 1)} à ${nb(b.Tmax, 1)}${NB}°C` : '…', '#7c3aed']]}/>
        {!b && <div style={{ fontSize: 13, color: KIT.txt2, margin: '4px 8px' }}>Les mises en marche et l’écart sont comptés après les 10 premières minutes (montée en température terminée).</div>}
      </div>}
    </div>);
}

// ---------- exploration ----------
function ExploreAlerte() {
  const [ex, setEx] = useState({ porte: false, mode: 'un', s: '8', bas: '7', haut: '9' });
  const [hist, setHist] = useState({ T: 5, y: 0, t: 0, pts: [], images: [] });
  useEffect(() => {
    const id = setInterval(() => {
      setHist(h => {
        const cible = ex.porte ? 18 : 4, tau = ex.porte ? 25 : 45, T = h.T + (cible - h.T) / tau * 0.5;
        const m = M.tDeN(M.nDeT(T + 0.6 * M.bruit(h.t)));
        let y = h.y;
        if (ex.mode === 'un') y = m > nombre(ex.s) ? 1 : 0; else { if (m > nombre(ex.haut)) y = 1; if (m < nombre(ex.bas)) y = 0; }
        const t = h.t + 0.5, images = [...h.images, { T: m, m, y }].slice(-240);
        const pts = [...h.pts, { x: m, y, sens: T < h.T ? 'descend' : 'monte' }].slice(-120);
        return { T, y, t, pts, images: images.map((f, i) => ({ ...f, t: i * 0.5 })) };
      });
    }, 500);
    return () => clearInterval(id);
  }, [ex.porte, ex.mode, ex.s, ex.bas, ex.haut]);
  const n = M.nDeT(hist.T);
  const regle = ex.mode === 'un' ? { type: 'un', c: nombre(ex.s) } : { type: 'deux', bas: nombre(ex.bas), haut: nombre(ex.haut) };
  const champ = (cle, lab) => <label style={{ fontSize: 14, color: KIT.txt }}>{lab} <input inputMode="decimal" value={ex[cle]} onChange={ev => { const v = ev.target.value; setEx(x => ({ ...x, [cle]: v })); }} style={{ width: 70, minHeight: 36, fontSize: 15, padding: '2px 6px', borderRadius: 6, border: `1.5px solid ${KIT.bord}` }}/> °C</label>;
  return (
    <div className="tr-ex">
      <div className="tr-a" style={{ ...styleBoite, padding: 6 }}>
        <FrigoScene n={n} alarmeOn={!!hist.y} porte={ex.porte} aria={`Réfrigérateur ${ex.porte ? 'porte ouverte' : 'fermé'}, température ${nb(hist.T, 1)} degrés, alarme ${hist.y ? 'allumée' : 'éteinte'}.`}/>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 4px' }}>
          <button onClick={() => setEx(x => ({ ...x, porte: !x.porte }))} style={styleBouton(true, ex.porte ? '#b45309' : BLEU)}>{ex.porte ? 'Fermer la porte' : 'Ouvrir la porte'}</button>
          <span style={{ alignSelf: 'center', fontSize: 14, color: KIT.txt2 }}>Mesure : {nb(M.tDeN(n), 2)}{NB}°C (N = {n})</span>
        </div>
      </div>
      <div className="tr-b" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['un', 'Un seuil'], ['deux', 'Deux seuils']].map(([k, l]) => <button key={k} onClick={() => setEx(x => ({ ...x, mode: k }))} aria-pressed={ex.mode === k} style={stylePetitBouton(ex.mode === k, '#0f766e')}>{l}</button>)}</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>{ex.mode === 'un' ? champ('s', 'Seuil') : <>{champ('haut', 'Alarme au-dessus de')}{champ('bas', 'Arrêt au-dessous de')}</>}</div>
        <div style={{ fontSize: 13.5, color: KIT.txt2 }}>Ouvrez la porte : l’air tiède entre et la température monte ; refermez-la : le réfrigérateur refroidit. La mesure fluctue un peu.</div>
      </div>
      <div className="tr-c" style={{ ...styleBoite, padding: 6 }}>
        <GrapheTemps images={hist.images} tCur={1e9} duree={120} secondes tmin={2} tmax={16} seuils={regle.type === 'un' ? [{ v: regle.c, nom: 'seuil', c: '#dc2626' }] : [{ v: regle.haut, nom: 'haut', c: '#ea580c' }, { v: regle.bas, nom: 'bas', c: '#7c3aed', dessous: true }]} mesure={false} aria="Mesure de la température et état de l’alarme au cours du temps."/>
        <GrapheTOR xmin={2} xmax={16} regle={isFinite(regle.c) || (isFinite(regle.bas) && isFinite(regle.haut)) ? regle : null} inverse points={hist.pts} etiquettes={['éteinte', 'alarme']} aria="Caractéristique de transfert de l’alarme, tracée par les points de mesure."/>
      </div>
    </div>);
}
function ExploreRegulation() {
  const [ex, setEx] = useState({ type: 'deux', c: '37', bas: '36,5', haut: '37,5', P: 500 });
  const typ = ex.type, vc = nombre(ex.c), vb = nombre(ex.bas), vh = nombre(ex.haut), P = ex.P;
  const regle = typ === 'un' ? { type: 'un', c: vc } : { type: 'deux', bas: vb, haut: vh };
  const valide = typ === 'un' ? isFinite(vc) && vc > 22 && vc < 80 : isFinite(vb) && isFinite(vh) && vh > vb && vb > 22 && vh < 80;
  const run = useMemo(() => { if (!valide) return null; const r = typ === 'un' ? { type: 'un', c: vc } : { type: 'deux', bas: vb, haut: vh }; return { P, regle: r, sim: M.simuler({ P, regle: r, duree: DUREE }) }; }, [valide, P, typ, vc, vb, vh]);
  const L = useLectureSim(DUREE, JSON.stringify([ex.type, ex.c, ex.bas, ex.haut, ex.P]));
  const f = run ? imageA(run.sim, L.t) : { T: 20, m: 20, y: 0 };
  const b = run && L.t >= 700 ? M.bilan({ images: run.sim.images.filter(x => x.t <= L.t), marches: run.sim.marches.filter(x => x <= L.t) }, 600) : null;
  const haut = ex.type === 'un' ? regle.c : regle.haut;
  return (
    <div className="tr-ex">
      <div className="tr-a" style={{ ...styleBoite, padding: 6 }}>
        <BainScene T={f.T} m={f.m} y={f.y} P={ex.P} aria={`Bain d’eau régulé, eau à ${nb(f.T, 1)} degrés, relais ${f.y ? 'fermé' : 'ouvert'}.`}/>
        {run ? <Lecture L={L} duree={DUREE}/> : <div style={{ color: '#dc2626', fontSize: 14, margin: 6 }}>Réglage impossible : vérifiez les seuils (entre 22 et 80 °C, seuil haut au-dessus du seuil bas).</div>}
      </div>
      <div className="tr-b" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[['un', 'Un seuil'], ['deux', 'Deux seuils']].map(([k, l]) => <button key={k} onClick={() => setEx(x => ({ ...x, type: k }))} aria-pressed={ex.type === k} style={stylePetitBouton(ex.type === k, '#0f766e')}>{l}</button>)}
          {M.PUISSANCES.map(P => <button key={P} onClick={() => setEx(x => ({ ...x, P }))} aria-pressed={ex.P === P} style={stylePetitBouton(ex.P === P, '#b45309')}>{P}{NB}W</button>)}
        </div>
        {ex.type === 'un'
          ? <label style={{ fontSize: 14 }}>Seuil (consigne) : <input inputMode="decimal" value={ex.c} onChange={ev => { const v = ev.target.value; setEx(x => ({ ...x, c: v })); }} style={{ width: 70, minHeight: 36, fontSize: 15, padding: '2px 6px', borderRadius: 6, border: `1.5px solid ${KIT.bord}` }}/> °C</label>
          : <CodeTor variante="deux" valeurs={ex} editable onChange={(k, v) => setEx(x => ({ ...x, [k]: v }))}/>}
        <div style={{ fontSize: 13.5, color: KIT.txt2 }}>Changez les seuils ou la puissance, puis lancez le chauffage : la température de l’eau et la commande du relais se tracent en direct.</div>
      </div>
      {run && <div className="tr-c" style={{ ...styleBoite, padding: 6 }}>
        <GrapheTemps images={run.sim.images} tCur={L.t} duree={DUREE} seuils={seuilsDe(run.regle)} tmin={18} tmax={Math.max(42, Math.ceil((haut + 4) / 5) * 5)} aria="Température de l’eau et commande du relais au cours du temps."/>
        <Chips items={[['Eau', `${nb(f.T, 1)}${NB}°C`, '#2563eb'], ['Mises en marche par heure', b ? nb(b.parHeure, 0) : '…', '#15803d'], ['Écart min–max', b ? `${nb(b.Tmin, 1)} à ${nb(b.Tmax, 1)}${NB}°C` : '…', '#7c3aed'], ['Durée de la montée', run.sim.images.find(x => x.T >= (run.regle.bas ?? run.regle.c)) ? `${nb(run.sim.images.find(x => x.T >= (run.regle.bas ?? run.regle.c)).t / 60, 1)} min` : '—', '#b45309']]}/>
      </div>}
    </div>);
}

export function SimulationTor() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviN, noterN] = useCompteurDefi(), [suiviS, noterS] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('tor1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [seuilTxt, setSeuilTxt] = useState('10');
  const [Tf, setTf] = useState(5);
  const [releve, setReleve] = useEtatPersistant('tor1-releve', []);
  const [codeVals, setCodeVals] = useState({ bas: '36', haut: '38' });
  const [vus, setVus] = useState({});
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('n');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const [onglet, setOnglet] = useState('alerte');
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;

  const okCode = nombre(seuilTxt) === 8;
  const okReleve = releve.length >= 6 && releve.some(p => p.y === 1) && releve.some(p => p.y === 0);
  const b05 = RES.d05.b, b10 = RES.d10.b, bun = RES.un.b, b1000 = RES.p1000.b, b45 = RES.c45.b;
  const codeOk = (bas, haut) => nombre(codeVals.bas) === bas && nombre(codeVals.haut) === haut;
  const vu = k => !!vus[k];
  const marquer = k => setVus(v => (v[k] ? v : { ...v, [k]: true }));

  const ETAPES1 = [
    { id: 'chaine', titre: 'Une alarme pour un réfrigérateur',
      texte: <>Un réfrigérateur de laboratoire conserve des produits qui doivent rester <strong>sous 8{NB}°C</strong>. Un <strong>capteur de température</strong> délivre une tension (0,500{NB}V à 0{NB}°C, puis +0,010{NB}V par degré). Le <strong>convertisseur analogique-numérique</strong> (CAN) du microcontrôleur la transforme en un nombre <strong>N</strong> (de 0 à 4 095). Le programme compare la température à un seuil et commande un voyant et un buzzer.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui fait de cette chaîne de mesure une chaîne « en tout ou rien » ?', ordreFixe: true, bonne: 2,
        options: ['Le capteur ne mesure que deux températures différentes', 'Le CAN ne donne que deux valeurs possibles de N, 0 ou 4 095', 'La sortie n’a que deux états : alarme ou silence', 'Le réfrigérateur ne peut être qu’allumé ou éteint'],
        expl: 'Le capteur et le CAN mesurent la température finement (N va de 0 à 4 095). Le « tout ou rien » vient de la sortie : après comparaison au seuil, elle n’a que deux états, alarme ou silence.',
        indice: 'Regardez la fin de la chaîne : combien d’états différents la sortie peut-elle prendre ?' } },
    { id: 'code', titre: 'Fixer le seuil dans le programme',
      retenirTitre: 'Une chaîne de mesure en tout ou rien',
      retenir: <><SvgChaineTorCarte/><ul style={ULS}>
        <li>Capteur, conditionneur, CAN, puis le programme <strong>compare</strong> la mesure à un <strong>seuil</strong>.</li>
        <li>La sortie n’a que <strong>deux états</strong> : alerte (alarme, détecteur) ou régulation (marche, arrêt).</li></ul></>,
      texte: <>Voici le programme du microcontrôleur. Il convertit N en tension, puis en température, et allume l’alarme si la température dépasse <strong>SEUIL</strong>. Le seuil écrit actuellement ne respecte pas le cahier des charges (alerte au-dessus de 8{NB}°C). <strong>Modifiez la valeur de SEUIL</strong> dans le programme (case jaune).</>,
      tache: { type: 'action', ok: okCode, consigne: okCode ? '✓ SEUIL = 8 : l’alarme se déclenchera au-dessus de 8 °C.' : 'Écrivez la bonne valeur de SEUIL (en °C) dans la case jaune.', attente: okCode ? null : 'Le cahier des charges : alerte au-dessus de 8 °C.' } },
    { id: 'conversion', titre: 'Du nombre N à la température',
      texte: <>Le microcontrôleur lit maintenant <strong>N = 720</strong>. Le programme calcule U = N × <Frac haut={<>3,3</>} bas={<>4 095</>}/> (en V), puis T = <Frac haut={<>U − 0,500</>} bas={<>0,010</>}/> (en °C). Le seuil est de 8{NB}°C.</>,
      tache: { type: 'num', q: 'Quelle température le programme calcule-t-il (en °C) ?', unite: '°C', vrai: M.tDeN(720), tol: 0.004, affiche: v => nb(v, 2), cs: 3, carnet: 'T calculée pour N = 720',
        calcul: () => ['U = 720 × frac(3,3|4 095) = 0,5802 V.', 'T = frac(0,5802 − 0,500|0,010) = 8,02 °C.', '8,02 °C est au-dessus du seuil de 8 °C : l’alarme est allumée.'],
        pieges: [[720 * 5 / 4095, 'Ce CAN a une pleine échelle de 3,3 V, pas 5 V.', 0.01], [M.tDeN(720) + 50, 'Vous avez ajouté 0,500 au lieu de le retrancher : T = frac(U − 0,500|0,010).', 0.01], [0.58, 'C’est la tension U en volts : il faut encore la convertir en température.', 0.02]],
        expl: 'U = 0,5802 V, donc T = frac(0,0802|0,010) = 8,02 °C : juste au-dessus de 8 °C, l’alarme s’allume.', indice: 'D’abord U = N × frac(3,3|4 095), puis T = frac(U − 0,500|0,010).' } },
    { id: 'caract', titre: 'Tracer la caractéristique de transfert',
      texte: <>Pour tracer la caractéristique de transfert de l’alarme (état de la sortie en fonction de la température), on fait varier la température du réfrigérateur avec le curseur et on note l’état de l’alarme. Notez au moins <strong>6 points</strong>, de part et d’autre de 8{NB}°C.</>,
      tache: { type: 'action', ok: okReleve, consigne: okReleve ? '✓ Les points notés montrent les deux états de la sortie.' : 'Notez au moins 6 points, avec l’alarme éteinte et allumée.', attente: okReleve ? null : `${releve.length} point(s) noté(s).` } },
    { id: 'forme', titre: 'L’allure de la caractéristique',
      texte: <>Le trait bleu résume vos points.</>,
      tache: { type: 'qcm', q: 'Comment décrire la caractéristique de transfert de cette alarme ?', ordreFixe: true, bonne: 0,
        options: ['Une marche : la sortie passe de 0 à 1 quand T dépasse 8 °C', 'Une droite : la sortie augmente régulièrement avec la température', 'Une courbe en cloche, maximale autour de 8 °C', 'Une sortie qui reste à 1 quelle que soit la température'],
        expl: 'La sortie ne prend que deux valeurs : 0 sous le seuil, 1 au-dessus. La caractéristique est une marche d’escalier placée au seuil, ici 8 °C.',
        indice: 'Combien de valeurs différentes la sortie prend-elle ? Où change-t-elle ?' } },
    { id: 'clignote', titre: 'Une mesure qui fluctue autour du seuil',
      retenirTitre: 'Caractéristique à un seuil',
      retenir: <><SvgUnSeuilCarte/><ul style={ULS}>
        <li>À un seuil : sortie 1 si X dépasse le seuil, 0 sinon.</li>
        <li>La caractéristique est une <strong>marche</strong> placée au seuil choisi dans le programme.</li></ul></>,
      texte: <>Le réfrigérateur est maintenant réglé à 8{NB}°C, exactement au seuil. La mesure fluctue d’environ un dixième de degré (bruit du capteur, petits mouvements d’air). Observez l’alarme et le graphique.</>,
      tache: { type: 'qcm', q: 'Que fait l’alarme, et pourquoi ?', ordreFixe: true, bonne: 3,
        options: ['Elle reste allumée : 8 °C est une température dangereuse', 'Elle reste éteinte : la température moyenne vaut le seuil', 'Elle s’allume une seule fois puis se bloque', 'Elle bascule sans arrêt : la mesure franchit le seuil'],
        expl: 'Avec un seul seuil, chaque petite fluctuation de la mesure autour de 8 °C fait changer la sortie : l’alarme clignote. Pour l’éviter, on utilise deux seuils (hystérésis), comme dans le parcours 2.',
        indice: 'Regardez le graphique : combien de fois la mesure passe-t-elle au-dessus puis au-dessous de 8 °C en une minute ?' } },
    { id: 'applications', titre: 'Des chaînes en tout ou rien autour de nous',
      texte: <>Les chaînes de mesure en tout ou rien servent à <strong>alerter</strong> (détecteur de fumée, alarme de porte, alerte de gel) ou à <strong>réguler</strong> (thermostat de chauffage, flotteur qui arrête une pompe).</>,
      tache: { type: 'qcm', q: 'Lequel de ces appareils N’EST PAS une chaîne de mesure en tout ou rien ?', ordreFixe: true, bonne: 1,
        options: ['Un détecteur de fumée qui déclenche une sirène', 'Une balance qui affiche la masse au gramme près', 'Un thermostat qui allume ou éteint un radiateur', 'Un capteur de gel qui allume un voyant sous 0 °C'],
        expl: 'La balance affiche une valeur numérique qui varie continûment avec la masse : ce n’est pas du tout ou rien. Les trois autres n’ont que deux états de sortie.',
        indice: 'Cherchez l’appareil dont la sortie peut prendre beaucoup de valeurs différentes.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez décrire une chaîne de mesure en tout ou rien, fixer un seuil dans le programme, passer de N à la température, tracer la caractéristique de transfert à un seuil et expliquer pourquoi une mesure qui fluctue fait basculer la sortie. Parcours suivant : « 2. Réguler une température ».</>,
      tache: null },
  ];

  const ETAPES2 = [
    { id: 'boucle', titre: 'Un bain d’eau à maintenir à 37 °C',
      texte: <>On veut garder 1{NB}L d’eau à <strong>37{NB}°C</strong> (bain-marie pour une culture ou une réaction enzymatique). Une <strong>sonde</strong> mesure la température, le <strong>microcontrôleur</strong> compare la mesure aux seuils, et un <strong>relais</strong> allume ou coupe une <strong>résistance chauffante</strong> de 500{NB}W. La pièce est à 20{NB}°C : sans chauffage, l’eau refroidit.</>,
      tache: { type: 'qcm', q: 'Quel est le rôle du relais dans cette boucle ?', ordreFixe: true, bonne: 1,
        options: ['Mesurer la température de l’eau à la place de la sonde', 'Ouvrir ou fermer le circuit : marche ou arrêt', 'Régler la puissance de chauffe entre 0 et 500 W', 'Convertir la tension de la sonde en nombre N'],
        expl: 'Le relais est un interrupteur commandé par le microcontrôleur : c’est l’actionneur, avec deux positions seulement (chauffe ou ne chauffe pas).',
        indice: 'Un relais est un interrupteur commandé électriquement.' } },
    { id: 'unseuil', titre: 'Réguler avec un seul seuil',
      retenirTitre: 'La régulation en tout ou rien',
      retenir: <><SvgRegulationCarte/><ul style={ULS}>
        <li>Une boucle : mesure, comparaison à la consigne, actionneur à <strong>deux positions</strong>, grandeur.</li>
        <li>La grandeur <strong>oscille</strong> autour de la consigne ; la commande est en créneaux.</li></ul></>,
      texte: <>Premier programme : on chauffe si la mesure est <strong>sous 37{NB}°C</strong>, on arrête sinon (un seul seuil). Lancez le chauffage et regardez 30 minutes de fonctionnement (le temps est accéléré).</>,
      tache: { type: 'action', ok: vu('unseuil'), consigne: vu('unseuil') ? '✓ Simulation observée.' : 'Lancez le chauffage et laissez défiler au moins 15 minutes.', attente: vu('unseuil') ? null : 'Utilisez le bouton « Lancer le chauffage ».' } },
    { id: 'probleme', titre: 'Le défaut d’un seul seuil',
      texte: <>Avec un seul seuil, la température de l’eau reste très proche de 37{NB}°C (de {nb(bun.Tmin, 1)} à {nb(bun.Tmax, 1)}{NB}°C), mais regardez la commande du relais : environ <strong>{nb(bun.parHeure, 0)} mises en marche par heure</strong>.</>,
      tache: { type: 'qcm', q: 'Quel est l’inconvénient de ce réglage ?', ordreFixe: true, bonne: 2,
        options: ['L’eau s’éloigne beaucoup de la consigne de 37 °C', 'La résistance ne chauffe jamais assez pour atteindre 37 °C', 'Le relais commute sans arrêt et s’use très vite', 'La sonde finit par mesurer une température fausse'],
        expl: 'Au voisinage de 37 °C, la moindre fluctuation de la mesure fait basculer la commande : le relais commute des centaines de fois par heure. Un relais mécanique s’use à chaque commutation (et fait des étincelles) : il tomberait vite en panne.',
        indice: 'Un relais est un interrupteur mécanique : ses contacts s’usent un peu à chaque commutation.' } },
    { id: 'deuxseuils', titre: 'Réguler avec deux seuils',
      texte: <>Deuxième programme, à <strong>deux seuils</strong> : on chauffe si la mesure passe <strong>sous le seuil bas</strong>, on arrête si elle passe <strong>au-dessus du seuil haut</strong>, et entre les deux on ne change rien. Écrivez <strong>SEUIL_BAS = 36,5</strong> et <strong>SEUIL_HAUT = 37,5</strong> dans le programme, puis lancez le chauffage.</>,
      tache: { type: 'action', ok: codeOk(36.5, 37.5) && vu('deuxseuils'), consigne: codeOk(36.5, 37.5) ? (vu('deuxseuils') ? '✓ Régulation à deux seuils observée.' : 'Lancez maintenant le chauffage et laissez défiler au moins 15 minutes.') : 'Écrivez 36,5 et 37,5 dans les cases jaunes du programme.', attente: codeOk(36.5, 37.5) && vu('deuxseuils') ? null : 'Deux seuils : 36,5 °C et 37,5 °C.' } },
    { id: 'caract', titre: 'La caractéristique à deux seuils',
      texte: <>Voici la commande du relais en fonction de la température mesurée, avec deux seuils (36,5 et 37,5{NB}°C). Lancez le chauffage : les points pleins sont pris pendant que la température monte, les points creux pendant qu’elle descend.</>,
      tache: { type: 'qcm', q: 'Pour une mesure de 37,0 °C (entre les deux seuils), que vaut la commande ?', ordreFixe: true, bonne: 3,
        options: ['Toujours 100 % : on chauffe dès qu’on est sous 37,5 °C', 'Toujours 0 % : on n’est pas sous le seuil bas', 'Toujours 50 % : la moitié de la puissance', 'Cela dépend : elle garde son état précédent'],
        expl: 'Entre les deux seuils, la commande ne change pas : 100 % si l’eau est en train de chauffer (on vient du seuil bas), 0 % si elle refroidit (on vient du seuil haut). La caractéristique forme un cycle : c’est l’hystérésis.',
        indice: 'Que dit le programme quand la mesure est entre SEUIL_BAS et SEUIL_HAUT ?' } },
    { id: 'ecart', titre: 'Écarter les seuils',
      retenirTitre: 'Deux seuils : l’hystérésis',
      retenir: <><SvgHysteresisCarte/><ul style={ULS}>
        <li>Sous le seuil bas : on chauffe ; au-dessus du seuil haut : on arrête ; entre les deux : <strong>rien ne change</strong>.</li>
        <li>La caractéristique forme un <strong>cycle</strong> (hystérésis) : beaucoup moins de commutations.</li></ul></>,
      texte: <>Essayez des seuils plus écartés : <strong>SEUIL_BAS = 36</strong> et <strong>SEUIL_HAUT = 38</strong>, puis lancez le chauffage. Avec 36,5 et 37,5{NB}°C, on avait {nb(b05.parHeure, 0)} mises en marche par heure et une eau entre {nb(b05.Tmin, 1)} et {nb(b05.Tmax, 1)}{NB}°C.</>,
      tache: { type: 'action', ok: codeOk(36, 38) && vu('ecart'), consigne: codeOk(36, 38) ? (vu('ecart') ? '✓ Comparez les mises en marche et l’écart min–max.' : 'Lancez le chauffage et laissez défiler au moins 15 minutes.') : 'Écrivez 36 et 38 dans les cases jaunes.', attente: codeOk(36, 38) && vu('ecart') ? null : 'Seuils : 36 °C et 38 °C.' } },
    { id: 'ecartq', titre: 'Ce que change l’écart des seuils',
      texte: <>Bilan des deux essais : seuils à ±0,5{NB}°C : {nb(b05.parHeure, 0)} mises en marche par heure, eau entre {nb(b05.Tmin, 1)} et {nb(b05.Tmax, 1)}{NB}°C ; seuils à ±1{NB}°C : {nb(b10.parHeure, 0)} mises en marche par heure, eau entre {nb(b10.Tmin, 1)} et {nb(b10.Tmax, 1)}{NB}°C.</>,
      tache: { type: 'qcm', q: 'Que se passe-t-il quand on écarte les seuils ?', ordreFixe: true, bonne: 0,
        options: ['Moins de mises en marche, mais une oscillation plus grande', 'Plus de mises en marche, et une oscillation plus petite', 'Moins de mises en marche et une oscillation plus petite', 'Rien ne change du tout : seule la valeur de la consigne compte'],
        expl: 'Des seuils écartés laissent l’eau varier davantage avant de rallumer ou de couper : l’oscillation est plus grande, mais le relais commute moins souvent. Le choix des seuils est un compromis entre précision et usure.',
        indice: 'Comparez les deux nombres de mises en marche, puis les deux écarts min–max.' } },
    { id: 'depassement', titre: 'Pourquoi l’eau dépasse les seuils',
      texte: <>Avec les seuils 36,5 et 37,5{NB}°C, l’eau monte jusqu’à {nb(b05.Tmax, 1)}{NB}°C, au-dessus du seuil haut. Sur le graphique, la mesure de la sonde (en orange) est en retard sur la température de l’eau (en bleu).</>,
      tache: { type: 'qcm', q: 'Pourquoi l’eau dépasse-t-elle le seuil haut ?', ordreFixe: true, bonne: 1,
        options: ['Le programme oublie parfois de couper le relais', 'La sonde réagit en retard : l’eau est déjà plus chaude', 'La résistance continue de chauffer après l’ouverture du relais', 'Le seuil haut est mal écrit dans le programme'],
        expl: 'La sonde, dans sa gaine, met plusieurs secondes à suivre l’eau. Quand la mesure atteint le seuil haut, l’eau l’a déjà dépassé : on coupe trop tard. De même, on rallume un peu tard en descente.',
        indice: 'Comparez la courbe bleue (eau) et la courbe orange (sonde) au moment où le relais s’ouvre.' } },
    { id: 'puissance', titre: 'Chauffer plus fort',
      texte: <>On remplace la résistance de 500{NB}W par une de <strong>1 000{NB}W</strong>, avec les mêmes seuils (36,5 et 37,5{NB}°C). Lancez le chauffage. Avec 500{NB}W : montée jusqu’à 36,5{NB}°C en {nb(RES.d05.t37 / 60, 1)} min, eau jusqu’à {nb(b05.Tmax, 1)}{NB}°C. Avec 1 000{NB}W : montée en {nb(RES.p1000.t37 / 60, 1)} min, eau jusqu’à {nb(b1000.Tmax, 1)}{NB}°C.</>,
      tache: { type: 'qcm', q: 'Quel est l’effet d’une puissance de chauffe plus grande ?', ordreFixe: true, bonne: 2,
        options: ['Montée plus lente et dépassement plus petit', 'Aucun effet, car les seuils restent exactement les mêmes', 'Montée plus rapide, mais dépassement plus grand', 'L’eau ne refroidit plus entre deux chauffes'],
        expl: 'Plus de puissance : l’eau monte plus vite, donc pendant le retard de la sonde elle monte davantage au-dessus du seuil haut. Le dépassement augmente.',
        indice: 'Comparez la durée de la montée, puis la température maximale de l’eau.' } },
    { id: 'consigne', titre: 'Une consigne plus haute',
      retenirTitre: 'Influence des réglages',
      retenir: <><SvgReglagesCarte/><ul style={ULS}>
        <li>Seuils écartés : oscillation plus grande, moins de commutations.</li>
        <li>Puissance plus grande : montée plus rapide, dépassement plus grand ; le retard du capteur fait dépasser les seuils.</li></ul></>,
      texte: <>On règle maintenant le bain à 45{NB}°C (seuils 44,5 et 45,5{NB}°C), toujours avec 500{NB}W. À 37{NB}°C on comptait {nb(b05.parHeure, 0)} mises en marche par heure ; à 45{NB}°C on en compte {nb(b45.parHeure, 0)}. Lancez le chauffage pour comparer les courbes.</>,
      tache: { type: 'qcm', q: 'Pourquoi le relais se remet-il en marche plus souvent à 45 °C ?', ordreFixe: true, bonne: 3,
        options: ['La résistance chauffe moins bien l’eau chaude', 'Le relais s’use et commute de lui-même', 'Les seuils sont plus proches l’un de l’autre', 'L’eau plus chaude perd sa chaleur plus vite'],
        expl: 'Les pertes vers la pièce augmentent avec l’écart de température (45 − 20 = 25 °C au lieu de 17 °C) : l’eau refroidit plus vite entre deux chauffes, donc le relais se remet en marche plus souvent.',
        indice: 'L’écart des seuils est le même (1 °C). Qu’est-ce qui change entre l’eau et la pièce ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Vous savez décrire une régulation en tout ou rien, expliquer l’intérêt de deux seuils (hystérésis), tracer la caractéristique à deux seuils et prévoir l’effet de l’écart des seuils, de la puissance et de la consigne. En exploration, réglez vous-même seuils et puissance ; en défi, respectez un cahier des charges.</>,
      tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(t === 'n' ? { ...M.tirageDefiN(), genre: 'n', verifie: false, corr: false } : { ...M.tirageDefiSeuils(), genre: 'seuils', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  // ---------- défis ----------
  const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
  const verifier = () => {
    if (defi.genre === 'n') { const dq = M.diagDefiN(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterN(dq.ok); }
    else { const dq = M.diagDefiSeuils(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterS(dq.ok); }
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['n', 'Écrire le seuil'], ['seuils', 'Régler les deux seuils']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'n' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : écrire le seuil dans le programme</div>
      <div style={{ ...lbl, marginBottom: 6 }}>On installe une alarme dans <strong>{defi.lieu}</strong> : elle doit se déclencher {defi.sens} <strong>{nb(defi.seuil, 0)}{NB}°C</strong>. Le capteur délivre U = 0,500{NB}V + 0,010{NB}V par °C ; le CAN (12 bits, de 0 à 3,3{NB}V) donne N = <Frac haut={<>U</>} bas={<>q</>}/> avec q = <Frac haut={<>3,3 V</>} bas={<>4 095</>}/>. Ce programme compare directement N au seuil : écrivez la valeur de <strong>SEUIL_N</strong> (nombre entier).</div>
      <CodeTor variante="n" valeurs={{ seuilN: defi.rep, sens: defi.sens }} editable onChange={(k, v) => setDefi(d => ({ ...d, rep: v, verifie: false, corr: false }))}/>
      <IndiceDefi>U = 0,500 + 0,010 × T, puis N = frac(U|q) avec q = frac(3,3|4 095), arrondi à l’entier.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : régler les deux seuils</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Cahier des charges : un bain chauffé par une résistance de <strong>{defi.P}{NB}W</strong> doit rester entre <strong>{nb(defi.c - defi.tol, 1)} et {nb(defi.c + defi.tol, 1)}{NB}°C</strong> une fois la température atteinte, avec <strong>au plus {defi.maxH} mises en marche par heure</strong>. Écrivez les deux seuils, puis vérifiez (la vérification simule 40 minutes).</div>
      <CodeTor variante="deux" valeurs={{ bas: defi.basTxt ?? '', haut: defi.hautTxt ?? '' }} editable onChange={(k, v) => setDefi(d => ({ ...d, [k + 'Txt']: v, [k]: nombre(v), verifie: false, corr: false }))}/>
      <IndiceDefi>Centrez les seuils sur {nb(defi.c, 0)} °C. Trop proches : trop de mises en marche ; trop écartés (ou avec le dépassement dû au retard de la sonde) : l’eau sort de la bande.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'n' ? <>U = 0,500 + 0,010 × ({nb(defi.seuil, 0)}) = {nb(defi.u, 3)} V ; N = <Frac haut={<>{nb(defi.u, 3)}</>} bas={<>0,000806</>}/> ≈ <strong>{Math.round(defi.n)}</strong>.</>
        : <>Une solution : seuils centrés sur {nb(defi.c, 0)} °C, écartés de {(() => { for (let e = 0.2; e <= 2 * defi.tol; e += 0.2) { const r = M.diagDefiSeuils({ ...defi, bas: Math.round((defi.c - e / 2) * 10) / 10, haut: Math.round((defi.c + e / 2) * 10) / 10 }); if (r.ok) return `${nb(e, 1)} °C (par exemple ${nb(Math.round((defi.c - e / 2) * 10) / 10, 1)} et ${nb(Math.round((defi.c + e / 2) * 10) / 10, 1)} °C)`; } return 'quelques dixièmes de degré'; })()}.</>}
    </div>}
  </div>);
  const sceneDefi = defi && defi.genre === 'seuils' && defi.verifie && defi.dq.r
    ? <GrapheTemps images={defi.dq.r.sim.images} tCur={2400} duree={2400} seuils={[{ v: defi.c + defi.tol, nom: 'limite haute', c: '#dc2626' }, { v: defi.c - defi.tol, nom: 'limite basse', c: '#dc2626', dessous: true }]} tmin={18} tmax={Math.ceil((defi.c + 4) / 5) * 5} aria="Température de l’eau simulée avec vos seuils, et les limites du cahier des charges."/>
    : defi && defi.genre === 'n' ? <FrigoScene n={isFinite(nombre(defi.rep)) ? Math.round(nombre(defi.rep)) : 0} alarmeOn={false} aria="Chaîne de mesure de l’alarme : capteur, microcontrôleur et voyant."/> : <div style={{ fontSize: 14, color: KIT.txt2, padding: 10 }}>Le graphique de la simulation apparaîtra après « Vérifier ».</div>;

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Capteur de l’alarme</strong> : sortie U = 0,500 V + 0,010 V/°C (caractéristique d’un capteur de température intégré courant, de type TMP36, utilisable de −40 à 125 °C ; sa justesse, de l’ordre de ±2 °C, n’est pas modélisée : le capteur est supposé juste) ; CAN 12 bits, de 0 à 3,3 V, de quantum q = <Frac haut={<>3,3 V</>} bas={<>2¹² − 1</>}/> ≈ 0,81 mV (convention q = pleine échelle / (2ⁿ − 1)), soit environ 0,08 °C. Les fluctuations de la mesure (bruit) sont simulées.</li>
      <li><strong>Bain</strong> : 1 L d’eau (capacité thermique 4 180 J/K), pertes vers la pièce proportionnelles à l’écart de température (4 W par degré, valeur choisie pour un récipient non isolé), pièce à 20 °C, eau supposée homogène (bien agitée). La résistance chauffe l’eau dès qu’elle est alimentée (son propre échauffement est négligé).</li>
      <li><strong>Sonde</strong> : elle suit l’eau avec un retard (constante de temps de 8 s, sonde dans une gaine) ; le microcontrôleur lit la mesure une fois par seconde. Ce retard explique les dépassements des seuils.</li>
      <li><strong>Relais</strong> : interrupteur idéal, sans délai. Un relais électromécanique courant est garanti pour environ 100 000 commutations sous sa charge nominale (ses contacts s’usent à chaque ouverture) : à plusieurs centaines de commutations par heure, cette durée de vie serait atteinte en une à deux semaines de fonctionnement continu.</li>
      <li><strong>Temps</strong> : 30 minutes simulées défilent en 30 secondes (×60) ; les mises en marche sont comptées après la montée en température.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Alerte : réglez un seul seuil à 8 °C, ouvrez puis refermez la porte : que fait l’alarme quand la température repasse par 8 °C ? Essayez deux seuils (9 et 7 °C).</li>
        <li>Régulation : passez de un à deux seuils à 37 °C : combien de mises en marche par heure dans chaque cas ?</li>
        <li>Avec deux seuils fixés, comparez 250, 500 et 1 000 W : durée de la montée et température maximale de l’eau.</li>
        <li>Réglez les seuils à 59,5 et 60,5 °C : le relais commute-t-il plus ou moins souvent qu’à 37 °C ? Pourquoi ?</li>
      </ul>)}
      <LienArduino titre="Régulation de température" texte="Avec une carte Arduino, un capteur de température et un relais, vous pouvez mesurer vous-même la courbe T = f(t) avec un seuil, puis avec deux seuils, et comparer le nombre de commutations."/>
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Chaîne en tout ou rien : capteur, CAN, comparaison à un seuil écrit dans le programme, sortie à deux états.</li>
        <li>Un seuil : caractéristique en marche ; une mesure qui fluctue fait basculer la sortie sans arrêt.</li>
        <li>Deux seuils (hystérésis) : sous le bas on chauffe, au-dessus du haut on arrête, entre les deux rien ne change.</li>
        <li>Seuils écartés : moins de commutations, oscillation plus grande ; puissance plus grande : montée rapide, dépassement plus grand.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleTor/><StyleAnim/>
      <style>{`
        .tr-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .tr-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); }
        @media (max-width: 900px) { .tr-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .tr-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .tr-ex { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "a c" "b c"; } .tr-ex > .tr-a { grid-area: a; } .tr-ex > .tr-b { grid-area: b; } .tr-ex > .tr-c { grid-area: c; align-self: start; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Chaîne de mesure en tout ou rien : alerte et régulation</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une chaîne de mesure dont la sortie n’a que <strong>deux états</strong> : une <strong>alarme</strong> de réfrigérateur, puis la <strong>régulation</strong> de la température d’un bain d’eau, à un puis à deux seuils.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Une alerte'], [2, '2. Réguler une température']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`tr-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'n' ? suiviN : suiviS}/></div>}</div> : null}
        <div>
          {enGuide && parc === 1 && <ScenePartie1 id={idE} seuilTxt={seuilTxt} setSeuilTxt={setSeuilTxt} Tf={Tf} setTf={setTf} releve={releve} setReleve={setReleve}/>}
          {enGuide && parc === 2 && <ScenePartie2 key={idE} id={idE} codeVals={codeVals} setCodeVals={setCodeVals} onVu={['unseuil', 'deuxseuils', 'ecart'].includes(idE) && (idE === 'unseuil' || (idE === 'deuxseuils' ? codeOk(36.5, 37.5) : codeOk(36, 38))) ? () => marquer(idE) : null}/>}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {[['alerte', 'Alerte : le réfrigérateur'], ['regulation', 'Régulation : le bain d’eau']].map(([k, l]) => <button key={k} onClick={() => setOnglet(k)} aria-pressed={onglet === k} style={styleBouton(onglet === k, '#334155')}>{l}</button>)}
        </div>
        {onglet === 'alerte' ? <ExploreAlerte/> : <ExploreRegulation/>}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && parc === 2 && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
