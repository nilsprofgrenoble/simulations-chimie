import { useState } from "react";
import { KIT, styleBoite } from "../commun";
import * as M from "./ondeSinModele";
import { useLecture, StyleAnim, Seg, Chips, BarreLecture } from "./exploAnim";
import { ScenePeriodique, ScenePuissance, BarresAmplitude, C, fr } from "./OndeSinSchemas";

// ====================================================
//  EXPLORATION — SIM 383 : deux vues.
//  1) Double périodicité : on règle f (la source) et v (la corde), on déplace le point P le long de la corde ; la forme de la corde donne λ,
//     le mouvement de P donne T ; les repères T et λ peuvent être affichés.
//  2) Puissance et amplitude : on choisit l'amplitude, un wattmètre indique la puissance moyenne ; P / P₁ = (A / A₁)².
// ====================================================
const TF = 6, LONG = 4;
function VueOnde() {
  const [f, setF] = useState(2.5), [v, setV] = useState(2), [A, setA] = useState(2), [xP, setXP] = useState(0.8), [marques, setMarques] = useState(false), L = useLecture(TF, true);
  const T = M.periode(f), lam = M.longueurOnde(v, f), chg = fn => { fn(); L.demarrer(); };
  const etat = M.etatRelatif(xP, lam);
  return (
    <div>
      <div style={{ fontSize: 14.5, color: KIT.txt2, maxWidth: 920, margin: '0 auto 8px', lineHeight: 1.5 }}>La <strong>source</strong> impose la fréquence <em>f</em> ; la <strong>corde</strong> impose la célérité <em>v</em> ; la longueur d’onde <em>λ = v / f</em> en découle. Fais glisser le point orange P le long de la corde (ou utilise les flèches du clavier) : son mouvement garde la même forme, mais il commence plus tard quand P est plus loin de la source.</div>
      <div style={{ maxWidth: 920, margin: '0 auto 8px', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Seg label="Fréquence de la source" valeur={f} onChange={x => chg(() => setF(x))} options={[[1, '1 Hz'], [2, '2 Hz'], [2.5, '2,5 Hz'], [4, '4 Hz']]}/>
        <Seg label="Célérité dans la corde" valeur={v} onChange={x => chg(() => setV(x))} options={[[1, '1 m/s'], [2, '2 m/s'], [4, '4 m/s']]}/>
        <Seg label="Amplitude" valeur={A} onChange={x => chg(() => setA(x))} options={[[1, '1 cm'], [2, '2 cm'], [3, '3 cm']]}/>
        <Seg label="Repères T et λ" valeur={marques} onChange={setMarques} options={[[false, 'cachés'], [true, 'affichés']]}/>
      </div>
      <ScenePeriodique A={A} T={T} lam={lam} t={L.t} L={LONG} tMax={TF} Smax={3} xP={xP} poignee onXP={setXP} marques={marques}
        titreCorde={`La corde à l’instant t = ${fr(L.t, 2)} s (s en fonction de x)`} titreTemps={`Le mouvement du point P, à x = ${fr(xP, 2)} m (s en fonction de t)`}
        aria={`Corde parcourue par une onde sinusoïdale de longueur d’onde ${fr(lam, 2)} mètre, à l’instant ${fr(L.t, 2)} seconde.`}/>
      <BarreLecture L={L} tFin={TF} libelle="▶ Lancer l’onde"/>
      <Chips items={[['Fréquence f', `${fr(f, 1)} Hz`], ['Période T', `${fr(T, 2)} s`], ['Célérité v', `${fr(v, 1)} m/s`, C.corde], ['Longueur d’onde λ', `${fr(lam, 2)} m`, C.violet], ['Retard de P', `${fr(M.retard(xP, v), 2)} s`, C.P], ['P / source', `${fr(xP / lam, 2)} λ : ${etat}`, C.P]]}/>
    </div>);
}

function VuePuissance() {
  const [A, setA] = useState(2), L = useLecture(TF, true), P = M.puissanceCorde(A / 100, 2.5, M.V_CORDE) * 1e3, P1 = M.puissanceCorde(0.01, 2.5, M.V_CORDE) * 1e3;
  return (
    <div>
      <div style={{ fontSize: 14.5, color: KIT.txt2, maxWidth: 920, margin: '0 auto 8px', lineHeight: 1.5 }}>Même corde, même fréquence (2,5 Hz) : seule l’<strong>amplitude</strong> change. Le wattmètre indique la puissance moyenne transportée par l’onde. Compare avec l’onde de référence (A = 1 cm).</div>
      <div style={{ maxWidth: 920, margin: '0 auto 8px' }}><Seg label="Amplitude de l’onde" valeur={A} onChange={x => { setA(x); L.demarrer(); }} options={[[1, '1 cm'], [1.5, '1,5 cm'], [2, '2 cm'], [2.5, '2,5 cm'], [3, '3 cm'], [4, '4 cm']]}/></div>
      <div className="os-ex">
        <div>
          <ScenePuissance lignes={[{ A: 1, P: P1, coul: C.corde, etiquette: 'référence : A = 1,0 cm' }, { A, P, coul: C.violet, etiquette: `A = ${fr(A, 1)} cm` }]} t={L.t} Pmax={20} Smax={4.2}
            aria={`Deux cordes parcourues par des ondes d’amplitude 1 centimètre et ${fr(A, 1)} centimètre, avec la puissance moyenne mesurée par un wattmètre : ${fr(P1, 2)} milliwatt et ${fr(P, 2)} milliwatt.`}/>
        </div>
        <div style={styleBoite}><BarresAmplitude A={A} aria="Barres : puissance relative pour des amplitudes de 1 à 4 centimètres, multipliée par 1, 4, 9 et 16."/></div>
      </div>
      <BarreLecture L={L} tFin={TF} libelle="▶ Lancer l’onde"/>
      <Chips items={[['Amplitude A', `${fr(A, 1)} cm`, C.violet], ['Moyenne de s²', `${fr(M.moyenneCarre(A), 2)} cm²`], ['P / P₁', `× ${fr(M.rapportPuissance(A, 1), 2)}`, C.violet], ['Puissance P', `${fr(P, 2)} mW`]]}/>
    </div>);
}

export function OndeSinExplore() {
  const [vue, setVue] = useState('onde');
  return (
    <div>
      <StyleAnim/>
      <style>{`.os-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); max-width: 920px; margin: 0 auto; } @media (min-width: 760px) { .os-ex { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); align-items: start; } }`}</style>
      <div style={{ maxWidth: 920, margin: '0 auto 10px' }}><Seg label="Que veux-tu explorer ?" valeur={vue} onChange={setVue} options={[['onde', 'Double périodicité'], ['puissance', 'Puissance et amplitude']]}/></div>
      {vue === 'onde' ? <VueOnde/> : <VuePuissance/>}
    </div>);
}
