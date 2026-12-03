import { useState } from "react";
import { KIT, styleBoite } from "../commun";
import * as M from "./etatEnthalpieModele";
import { useLecture, StyleAnim, Seg, Chips, BarreLecture } from "./exploAnim";
import { DiagrammeNH3, Enceinte, CourbeChauffe, useHorloge, COUL_ETAT, C, fr, frP } from "./EtatEnthalpieSchemas";

// ====================================================
//  EXPLORATION — SIM 379 : deux vues.
//  1) Diagramme d'état de l'ammoniac : on déplace un point (T, p) et l'enceinte montre les molécules dans l'état correspondant.
//  2) Courbe de chauffe du cyclohexane sous 1 bar : chauffage à puissance constante, la courbe T(t) se trace pendant que le solide fond
//     puis que le liquide s'échauffe et se vaporise (piston qui monte), avec les énergies reçues étape par étape.
// ====================================================
const PRESETS = [['amb', 'Air ambiant (20 °C ; 1 bar)', 20, 1], ['res', 'Réservoir (20 °C ; 10 bar)', 20, 10], ['froid', 'Grand froid (−90 °C ; 1 bar)', -90, 1], ['vide', 'Sous vide (−100 °C ; 0,002 bar)', -100, 0.002], ['sc', 'Au-delà du point critique (200 °C ; 200 bar)', 200, 200]];
const NOM_ETAT = { solide: 'solide', liquide: 'liquide', gaz: 'gaz', super: 'fluide supercritique' };
const COEX = { sublimation: ['solide', 'gaz'], fusion: ['solide', 'liquide'], vaporisation: ['liquide', 'gaz'] };

function VueDiagramme() {
  const [P, setP] = useState({ Tc: 20, p: 1 }), t = useHorloge(true);
  const T = P.Tc + M.K0, e = M.etat(T, P.p), sur = M.surCourbe(T, P.p);
  const fractions = sur ? { s: COEX[sur].includes('solide') ? 0.5 : 0, l: COEX[sur].includes('liquide') ? 0.5 : 0, g: COEX[sur].includes('gaz') ? 0.5 : 0 } : null;
  const msg = sur ? `Sur la courbe de ${sur} : ${COEX[sur][0]} et ${COEX[sur][1]} coexistent, la température et la pression restent fixées tant que le changement d’état n’est pas terminé.`
    : e === 'super' ? 'Au-delà du point critique (132 °C ; 113 bar), on ne distingue plus le liquide du gaz : c’est un fluide supercritique, dense comme un liquide mais qui occupe tout le volume.'
      : e === 'solide' ? 'Les molécules sont rangées et liées entre elles : elles ne font que vibrer.'
        : e === 'liquide' ? 'Les molécules restent au contact les unes des autres mais se déplacent : le liquide a une surface libre.'
          : 'Les molécules sont éloignées et se déplacent vite dans tout le volume : les interactions entre elles sont faibles.';
  return (
    <div>
      <div style={{ fontSize: 14.5, color: KIT.txt2, maxWidth: 920, margin: '0 auto 8px' }}>Fais glisser le point rouge sur le diagramme (ou utilise les flèches du clavier) : l’enceinte montre les molécules d’ammoniac dans l’état correspondant.</div>
      <div className="ee-ex">
        <div style={styleBoite}><DiagrammeNH3 poignee={{ Tc: P.Tc, p: P.p, onMove: (Tc, p) => setP({ Tc, p }) }} aria={`Diagramme d’état de l’ammoniac ; le point étudié est à ${fr(P.Tc)} °C et ${frP(P.p)} bar, état : ${NOM_ETAT[e]}.`}/></div>
        <div style={styleBoite}>
          <div style={{ fontSize: 15, fontWeight: 700, color: COUL_ETAT[e], textAlign: 'center', marginBottom: 4 }}>{sur ? `${COEX[sur][0]} + ${COEX[sur][1]}` : NOM_ETAT[e]}</div>
          <Enceinte etat={e} fractions={fractions} t={t} aria={`Enceinte : molécules d’ammoniac à l’état ${sur ? `${COEX[sur][0]} et ${COEX[sur][1]}` : NOM_ETAT[e]}.`}/>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5, marginTop: 6 }}>{msg}</div>
        </div>
      </div>
      <Chips items={[['Température', `${fr(P.Tc)} °C = ${Math.round(T)} K`], ['Pression', `${frP(P.p)} bar`], ['État', sur ? 'deux états' : NOM_ETAT[e], COUL_ETAT[sur ? 'liquide' : e]]]}/>
      <div style={{ maxWidth: 920, margin: '10px auto 0' }}>
        <label htmlFor="ee-preset" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Aller à un point remarquable</label>
        <select id="ee-preset" value="" onChange={ev => { const x = PRESETS.find(q => q[0] === ev.target.value); if (x) setP({ Tc: x[2], p: x[3] }); }} style={{ width: '100%', maxWidth: 420, minHeight: 42, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: '0 10px', fontSize: 15 }}>
          <option value="">— choisir —</option>{PRESETS.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
      </div>
    </div>);
}

const TF = 14;   // durée de l'animation (s), quelle que soit la durée réelle du chauffage
function VueChauffe() {
  const [m, setM] = useState(0.2), [Pw, setPw] = useState(100), L = useLecture(TF, true), t = useHorloge(true);
  const [E1, E2, E3] = M.etapesChauffe(m), tTot = (E1 + E2 + E3) / Pw, tSim = L.t / TF * tTot, E = Pw * tSim, s = M.chauffe(m, E);
  const ETAPES = [['fusion', E1, C.bleu], ['chauffage du liquide', E2, C.orange], ['vaporisation', E3, C.ambre]];
  const recu = [Math.min(E, E1), Math.max(0, Math.min(E - E1, E2)), Math.max(0, Math.min(E - E1 - E2, E3))];
  const etat = ['fusion en cours', 'le liquide s’échauffe', 'ébullition en cours', 'tout est vaporisé'][s.etape];
  const changer = f => { L.reset(); f(); };
  return (
    <div>
      <div style={{ fontSize: 14.5, color: KIT.txt2, maxWidth: 920, margin: '0 auto 8px' }}>Du cyclohexane solide, à sa température de fusion, est chauffé à puissance constante sous un piston qui maintient la pression à 1 bar. Lance le chauffage et compare les durées des trois étapes.</div>
      <div style={{ maxWidth: 920, margin: '0 auto 8px', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Seg label="Masse de cyclohexane" valeur={m} onChange={v => changer(() => setM(v))} options={[[0.1, '100 g'], [0.2, '200 g'], [0.4, '400 g']]}/>
        <Seg label="Puissance de chauffage" valeur={Pw} onChange={v => changer(() => setPw(v))} options={[[50, '50 W'], [100, '100 W'], [200, '200 W']]}/>
      </div>
      <div className="ee-ex ee-ex2">
        <div style={styleBoite}><Enceinte fractions={s} t={t} molecule="cy" piston chauffe={L.joue && s.etape < 3} aria={`Cylindre à piston contenant le cyclohexane : ${etat}.`}/></div>
        <div style={styleBoite}><CourbeChauffe m={m} P={Pw} tSim={tSim} aria={`Courbe de chauffe : température du cyclohexane en fonction de la durée de chauffage ; paliers à ${fr(M.CY.Tfus, 1)} °C et ${fr(M.CY.Teb, 1)} °C.`}/></div>
      </div>
      <BarreLecture L={L} tFin={TF} libelle="▶ Chauffer"/>
      <Chips items={[['Durée de chauffage', `${Math.round(tSim)} s`], ['Température', `${fr(s.T, 1)} °C`], ['Énergie reçue', `${fr(E / 1000, 1)} kJ`], ['Étape', etat]]}/>
      <div style={{ ...styleBoite, maxWidth: 920, margin: '10px auto 0' }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Énergie reçue par le cyclohexane à chaque étape (ΔH)</div>
        {ETAPES.map(([n, , c], i) => (
          <div key={n} style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 170px) minmax(0, 1fr) 82px', gap: 8, alignItems: 'center', marginBottom: 5, fontSize: 13.5 }}>
            <span style={{ color: c, fontWeight: 700 }}>{n}</span>
            <div style={{ height: 14, background: '#f1f5f9', borderRadius: 7, overflow: 'hidden', border: '1px solid #e2e8f0' }}><div style={{ width: `${100 * recu[i] / E3}%`, height: '100%', background: c }}/></div>
            <span style={{ fontFamily: 'ui-monospace, monospace', textAlign: 'right' }}>{fr(recu[i] / 1000, 1)} kJ</span>
          </div>))}
        <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Fusion : m·L(fusion) = {fr(E1 / 1000, 2)} kJ · chauffage : m·c·ΔT = {fr(E2 / 1000, 1)} kJ · vaporisation : m·L(vaporisation) = {fr(E3 / 1000, 1)} kJ</div>
      </div>
    </div>);
}

export function EtatEnthalpieExplore() {
  const [vue, setVue] = useState('diag');
  return (
    <div>
      <StyleAnim/>
      <style>{`.ee-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); max-width: 920px; margin: 0 auto; } @media (min-width: 760px) { .ee-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); align-items: start; } .ee-ex.ee-ex2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr); } }`}</style>
      <div style={{ maxWidth: 920, margin: '0 auto 10px' }}><Seg label="Que veux-tu explorer ?" valeur={vue} onChange={setVue} options={[['diag', 'Diagramme d’état'], ['chauffe', 'Courbe de chauffe']]}/></div>
      {vue === 'diag' ? <VueDiagramme/> : <VueChauffe/>}
    </div>);
}
