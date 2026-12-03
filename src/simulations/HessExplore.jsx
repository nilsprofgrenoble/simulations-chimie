/* eslint-disable react-refresh/only-export-components */
import { useState } from "react";
import { KIT, styleBoite } from "../commun";
import * as M from "./hessModele";
import { useLecture, StyleAnim, Seg, Chips, BarreLecture } from "./exploAnim";
import { DiagrammeHess, Milieu, MontageBougie, C, fr, signe } from "./HessSchemas";
import { useHorloge } from "./EtatEnthalpieSchemas";

// ====================================================
//  EXPLORATION — SIM 380 : deux vues.
//  1) Loi de Hess : on choisit une réaction, le diagramme énergétique se construit (réactifs → corps simples → produits) et le thermomètre
//     du milieu montre l'effet du signe de ΔrH°.
//  2) Pouvoir calorifique d'une bougie : la bougie chauffe de l'eau, on suit la masse brûlée, la température et le PC estimé.
// ====================================================
export function TableDfH({ especes }) {
  return (
    <table style={{ borderCollapse: 'collapse', margin: '0 auto', fontSize: 14 }}>
      <thead><tr><th style={{ padding: '4px 10px', textAlign: 'left', borderBottom: '1.5px solid #cbd5e1' }}>Espèce</th><th style={{ padding: '4px 10px', textAlign: 'right', borderBottom: '1.5px solid #cbd5e1' }}>ΔfH° (kJ/mol)</th></tr></thead>
      <tbody>{especes.map(e => <tr key={e}><td style={{ padding: '3px 10px' }}>{M.ESP[e].f} <span style={{ color: KIT.txt2, fontSize: 12.5 }}>{M.ESP[e].nom}</span></td><td style={{ padding: '3px 10px', textAlign: 'right', fontFamily: 'ui-monospace, monospace' }}>{fr(M.ESP[e].dfH)}</td></tr>)}</tbody>
    </table>);
}
export const especesDe = r => [...new Set([...r.R, ...r.P].map(([e]) => e))];

function VueHess() {
  const [rid, setRid] = useState('ethyne'), L = useLecture(4, true), t = useHorloge(true);
  const r = M.REAC[rid], d = M.drH(r), car = M.caractere(d), etape = !L.touche && L.t === 0 ? 3 : L.t < 1 ? 0 : L.t < 2 ? 1 : L.t < 3 ? 2 : 3;
  return (
    <div>
      <div style={{ maxWidth: 920, margin: '0 auto 8px' }}>
        <label htmlFor="hs-reac" style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>Réaction étudiée</label>
        <select id="hs-reac" value={rid} onChange={ev => { setRid(ev.target.value); L.demarrer(); }} style={{ width: '100%', maxWidth: 460, minHeight: 42, borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: '0 10px', fontSize: 15 }}>
          {M.REACTIONS.map(x => <option key={x.id} value={x.id}>{x.titre}</option>)}</select>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, margin: '8px 0 0' }}>{M.ecrire(r)}</div>
        <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 4 }}>Le diagramme passe par les corps simples (H = 0) : on « défait » les réactifs, puis on « forme » les produits. Le chemin ne change pas ΔrH° (loi de Hess).</div>
      </div>
      <div className="hs-ex">
        <div style={styleBoite}><DiagrammeHess r={r} etape={etape} aria={`Diagramme énergétique de la ${r.titre} : réactifs à ${fr(M.somme(r.R))} kJ/mol, produits à ${fr(M.somme(r.P))} kJ/mol, ΔrH° = ${signe(d)} kJ/mol.`}/></div>
        <div style={styleBoite}><Milieu caractere={car} t={t} aria={`Thermomètre dans le milieu : réaction ${car}.`}/><div style={{ marginTop: 6 }}><TableDfH especes={especesDe(r)}/></div></div>
      </div>
      <BarreLecture L={L} tFin={4} libelle="▶ Construire le chemin"/>
      <Chips items={[['Σ ΔfH° réactifs', `${fr(M.somme(r.R))} kJ/mol`, C.bleu], ['Σ ΔfH° produits', `${fr(M.somme(r.P))} kJ/mol`, C.vert], ['ΔrH°', `${signe(d)} kJ/mol`, d < 0 ? C.rouge : C.orange], ['Caractère', car], ...(r.comb ? [['Pouvoir calorifique', `${fr(M.pc(r))} MJ/kg`]] : [])]}/>
    </div>);
}

const TF = 12, DUREE = 600;
function VueBougie() {
  const [mEau, setM] = useState(0.2), [ecran, setEcran] = useState(false), L = useLecture(TF, true), t = useHorloge(true);
  const ts = L.t / TF * DUREE, x = M.experience(ts, mEau, 18, ecran), ecart = (M.BOUGIE.PCref - x.PC) / M.BOUGIE.PCref;
  const chg = f => { L.reset(); f(); };
  return (
    <div>
      <div style={{ fontSize: 14.5, color: KIT.txt2, maxWidth: 920, margin: '0 auto 8px' }}>Une bougie posée sur une balance chauffe de l’eau dans un récipient en acier. On mesure la masse de bougie brûlée et l’élévation de température de l’eau, puis on estime le pouvoir calorifique : PC ≈ m(eau) · c(eau) · ΔT divisé par la masse brûlée.</div>
      <div style={{ maxWidth: 920, margin: '0 auto 8px', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Seg label="Masse d’eau" valeur={mEau} onChange={v => chg(() => setM(v))} options={[[0.1, '100 g'], [0.2, '200 g'], [0.3, '300 g']]}/>
        <Seg label="Écran autour de la flamme" valeur={ecran} onChange={v => chg(() => setEcran(v))} options={[[false, 'sans'], [true, 'avec']]}/>
      </div>
      <div className="hs-ex">
        <div style={styleBoite}><MontageBougie t={t} dm={x.dm} T={x.T} ecran={ecran} allume={L.joue || (L.t > 0 && !L.fin)} aria={`Bougie sous un récipient d’eau ; masse brûlée ${fr(x.dm, 2)} g ; eau à ${fr(x.T, 1)} °C.`}/></div>
        <div style={{ ...styleBoite, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
          <div>Énergie libérée par la bougie : <strong>{fr(x.Elib, 1)} kJ</strong></div>
          <div>Énergie reçue par l’eau : <strong>{fr(x.Q, 1)} kJ</strong> ({Math.round(100 * (ecran ? M.BOUGIE.rendEcran : M.BOUGIE.rend))} %)</div>
          <div style={{ marginTop: 6 }}>PC estimé : <strong>{x.dm > 0.01 ? `${fr(x.PC, 1)} MJ/kg` : '—'}</strong> ; référence ≈ {M.BOUGIE.PCref} MJ/kg</div>
          <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6 }}>L’écart vient surtout des pertes : l’air et les fumées emportent une grande partie de l’énergie, le récipient s’échauffe aussi, la combustion est un peu incomplète (suie).</div>
        </div>
      </div>
      <BarreLecture L={L} tFin={TF} libelle="▶ Allumer"/>
      <Chips items={[['Durée', `${Math.round(ts / 60)} min`], ['Masse brûlée', `${fr(x.dm, 2)} g`], ['ΔT de l’eau', `${fr(x.T - 18, 1)} °C`], ['Écart à la référence', x.dm > 0.01 ? `${Math.round(100 * ecart)} %` : '—']]}/>
    </div>);
}

export function HessExplore() {
  const [vue, setVue] = useState('hess');
  return (
    <div>
      <StyleAnim/>
      <style>{`.hs-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); max-width: 920px; margin: 0 auto; } @media (min-width: 760px) { .hs-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); align-items: start; } }`}</style>
      <div style={{ maxWidth: 920, margin: '0 auto 10px' }}><Seg label="Que veux-tu explorer ?" valeur={vue} onChange={setVue} options={[['hess', 'Loi de Hess'], ['bougie', 'Pouvoir calorifique d’une bougie']]}/></div>
      {vue === 'hess' ? <VueHess/> : <VueBougie/>}
    </div>);
}
