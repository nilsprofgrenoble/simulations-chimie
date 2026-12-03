import { useRef, useState } from "react";
import { KIT, styleBoite, styleBouton, Frac } from "../commun";
import * as M from "./suiviCinetiqueModele";
import { SceneSpectro, GrapheMesures, TableMesures, C, nbf } from "./SuiviCinetiqueSchemas";
import { useEtroit, useLecture, StyleAnim, BarreLecture, Chips, Seg } from "./exploAnim";

// ====================================================
//  Exploration animée de la simulation 377 : un spectrophotomètre enregistre l'absorbance pendant que la solution se décolore.
//  Les points apparaissent au fil du chronomètre ; l'élève bascule entre trois tracés ([A](t), ln([A]/[A]₀), t½ selon [A]₀),
//  peut ajuster une droite, change la concentration initiale, la durée du suivi, le bruit, ou tire une « réaction mystère ».
// ====================================================
const T_ANIM = 9;
const tire = t => t[Math.floor(Math.random() * t.length)];
const nouvelleMystere = () => { const ordre = tire([0, 1]), eps = 3.0e4, c0 = 3.0e-5, th = tire([10, 14, 18]); return { ordre, eps, c0, lam: 520, k: ordre === 0 ? c0 / (2 * th) : M.LN2 / th, graine: 1 + Math.floor(Math.random() * 9e5) }; };

export function SuiviCinetiqueExplore() {
  const boite = useRef(null), etroit = useEtroit(boite);
  const [ex, setEx] = useState({ reac: 'col', f0: 1, duree: 60, bruit: true, vue: 'c', ajuste: false, mys: nouvelleMystere() });
  const L = useLecture(T_ANIM, true);
  const R = ex.reac === 'mys' ? { ...ex.mys, espece: 'espèce X', couleur: '#7c3aed', nom: 'réaction mystère' } : M.REACTIONS[ex.reac];
  const c0 = R.c0 * ex.f0, k = R.k, eps = R.eps, ordre = R.ordre;
  const dt = ex.duree <= 10 ? 1 : ex.duree <= 30 ? 2 : 5;
  const tMaxModele = ordre === 0 ? Math.min(ex.duree, 0.95 * c0 / k) : ex.duree;
  const { bruit, reac, f0 } = ex, grMys = ex.mys.graine;
  const graine = reac === 'mys' ? grMys : 7 + Math.round(f0 * 10);
  const pts = M.serie({ ordre, c0, k, eps, tMax: tMaxModele, dt, sigma: bruit ? M.SIGMA_A : 0, graine });
  const tm = (L.t / T_ANIM) * ex.duree;
  const vus = pts.filter(p => p.t <= tm + 1e-9);
  const Anow = M.absorbance(eps, M.conc(ordre, c0, k, tm));
  const change = patch => { L.reset(); setEx(x => ({ ...x, ...patch })); setTimeout(() => L.demarrer(), 50); };
  // tracés
  const c0u = c0 * 1e6, pasY = c0u <= 10 ? 2 : c0u <= 25 ? 5 : 10, cMax = Math.ceil(c0u * 1.15 / pasY) * pasY;
  let graphe;
  if (ex.vue === 'th') {
    const fs = [0.5, 0.75, 1, 1.25, 1.5], pth = fs.map(f => ({ t: f * R.c0 * 1e6, y: M.demiVie(ordre, f * R.c0, k) }));
    const yMax = Math.ceil(Math.max(...pth.map(p => p.y)) * 1.25 / 10) * 10;
    graphe = (
      <svg viewBox="0 0 480 300" role="img" aria-label={`Temps de demi-réaction calculé pour cinq concentrations initiales : ${ordre === 0 ? 'il augmente proportionnellement à la concentration' : 'il reste le même'}.`} style={{ width: '100%', maxWidth: 500, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }}>
        {(() => { const gx = 82, gy = 16, gw = 380, gh = 220, X = c => gx + gw * c / cMax, Y = v => gy + gh - gh * v / yMax, F = etroit ? 1.32 : 1.2; return (<g>
          <rect x={gx} y={gy} width={gw} height={gh} fill="#fafcff" stroke={C.grille}/>
          {[0, yMax / 2, yMax].map(v => <text key={v} x={gx - 7} y={Y(v) + 5} textAnchor="end" fontSize={15 * F} fill={C.gris}>{v}</text>)}
          {[0, cMax / 2, cMax].map(c => <text key={c} x={X(c)} y={gy + gh + 22} textAnchor="middle" fontSize={15 * F} fill={C.gris}>{c}</text>)}
          <text x={gx + gw / 2} y={292} textAnchor="middle" fontSize={15 * F} fill={C.gris}>[A]₀ (µmol/L)</text>
          <text x={18} y={gy + gh / 2} textAnchor="middle" fontSize={15 * F} fill={C.gris} transform={`rotate(-90 18 ${gy + gh / 2})`}>t½ (min)</text>
          <line x1={X(pth[0].t)} y1={Y(pth[0].y)} x2={X(pth[4].t)} y2={Y(pth[4].y)} stroke={R.couleur} strokeWidth="2" strokeDasharray="7 5"/>
          {pth.map((p, i) => <circle key={i} cx={X(p.t)} cy={Y(p.y)} r="6.5" fill={R.couleur} stroke="#fff" strokeWidth="2"/>)}
        </g>); })()}
      </svg>);
  } else {
    const serieVue = ex.vue === 'ln' ? M.pointsLn(vus) : vus;
    const xs = serieVue.map(p => p.t), ys = ex.vue === 'ln' ? serieVue.map(p => p.y) : serieVue.map(p => p.c * 1e6);
    const d = ex.ajuste && serieVue.length >= 3 ? M.droite(xs, ys, ex.vue === 'ln') : null;
    const yMin = ex.vue === 'ln' ? -3 : 0, yMax = ex.vue === 'ln' ? 0.5 : cMax;
    graphe = <GrapheMesures series={[{ pts: serieVue, couleur: R.couleur, droite: d }]} mode={ex.vue} tMax={ex.duree} yMin={yMin} yMax={yMax} yStep={ex.vue === 'ln' ? 0.5 : pasY} xStep={ex.duree <= 5 ? 1 : ex.duree <= 20 ? 5 : 10} etroit={etroit} pente={!!d}
      aria={`Points de mesure : ${ex.vue === 'ln' ? 'logarithme de [A] sur [A]₀' : 'concentration'} en fonction du temps, jusqu’à ${nbf(tm, 0)} minutes${d ? ', avec la droite ajustée' : ''}.`}/>;
  }
  const ecart = (() => { if (vus.length < 4 || ex.vue === 'th') return null; const s = ex.vue === 'ln' ? M.pointsLn(vus) : vus; const xs = s.map(p => p.t), ys = ex.vue === 'ln' ? s.map(p => p.y) : s.map(p => p.c); return M.ecartRelatif(xs, ys, M.droite(xs, ys, ex.vue === 'ln')); })();
  const message = ex.vue === 'th' ? (ordre === 0 ? 'Les t½ sont alignés sur une droite qui passe par l’origine : t½ est proportionnel à [A]₀ (ordre 0).' : 'Les t½ sont tous égaux : t½ ne dépend pas de [A]₀ (ordre 1).')
    : vus.length < 4 ? 'Les points s’ajoutent au fil des mesures. Choisis le tracé qui donne une droite.'
      : ecart < 0.02 ? `Points bien alignés sur ce tracé${ex.vue === 'ln' ? ' passant par l’origine : ordre 1 si la droite passe bien par 0.' : ' : ordre 0 si le suivi est assez long.'}${ex.duree <= 10 ? ' Attention : suivi très court, il faut aller plus loin avant de conclure.' : ''}`
        : 'Les points ne sont pas alignés sur ce tracé : essaie l’autre.';
  return (
    <div ref={boite}>
      <StyleAnim/>
      <div className="xa-ctrl" style={{ maxWidth: 920, margin: '0 auto 10px', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        <Seg label="Réaction suivie" valeur={ex.reac} onChange={v => change({ reac: v, ...(v === 'mys' ? { mys: nouvelleMystere() } : {}) })} options={[['col', 'Bleu patenté + Javel'], ['S', 'Substrat S (fictif)'], ['mys', 'Réaction mystère']]}/>
      </div>
      <SceneSpectro lam={R.lam} A={Math.max(0, Anow)} teinte={R.couleur} opacite={Math.min(0.85, 0.08 + 0.6 * Anow)} t={tm} maxWidth={etroit ? 520 : 560}
        aria={`Spectrophotomètre réglé à ${R.lam} nanomètres ; à ${nbf(tm, 0)} minutes, l’absorbance vaut ${nbf(Anow, 3)}.`}/>
      <BarreLecture L={L} tFin={T_ANIM} libelle="▶ Lancer le suivi"/>
      <Chips items={[['t (min)', nbf(tm, 0), C.ink], ['A', nbf(Math.max(0, Anow), 3), R.couleur], ['[A] (µmol/L)', nbf(Math.max(0, Anow) / eps * 1e6, 2), R.couleur], ['mesures', String(vus.length), C.gris]]}/>
      <div style={{ ...styleBoite, maxWidth: 920, margin: '10px auto 0' }}>
        <Seg label="Tracé" valeur={ex.vue} onChange={v => setEx(x => ({ ...x, vue: v }))} options={[['c', '[A] en fonction de t'], ['ln', 'ln([A]/[A]₀) en fonction de t'], ['th', 't½ selon [A]₀']]}/>
        <div style={{ marginTop: 8 }}>{graphe}</div>
        {ex.vue !== 'th' && <div style={{ marginTop: 6 }}><button type="button" onClick={() => setEx(x => ({ ...x, ajuste: !x.ajuste }))} aria-pressed={ex.ajuste} style={styleBouton(ex.ajuste, C.orange)}>{ex.ajuste ? 'Retirer la droite' : 'Ajuster une droite'}</button></div>}
        <div role="status" aria-live="polite" style={{ minHeight: 44, marginTop: 8, fontSize: 15, lineHeight: 1.5, color: KIT.txt2 }}>{message}</div>
      </div>
      <div className="xa-ctrl" style={{ maxWidth: 920, margin: '10px auto 0', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <Seg label="Concentration initiale" valeur={ex.f0} onChange={v => change({ f0: v })} options={[[0.5, '× 0,5'], [1, '× 1'], [1.5, '× 1,5']]}/>
        <Seg label="Durée du suivi" valeur={ex.duree} onChange={v => change({ duree: v })} options={[[5, '5 min'], [20, '20 min'], [60, '60 min']]}/>
        <Seg label="Bruit de mesure" valeur={ex.bruit} onChange={v => change({ bruit: v })} options={[[true, 'oui'], [false, 'non']]}/>
      </div>
      <div style={{ maxWidth: 920, margin: '6px auto 0', fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>
        La concentration se déduit de l’absorbance : [A] = <Frac haut={<>A</>} bas={<>ε ℓ</>} />, avec ε = {nbf(eps / 10 ** Math.floor(Math.log10(eps)), 1)} × 10{({ 4: '⁴', 5: '⁵' })[Math.floor(Math.log10(eps))]} L·mol⁻¹·cm⁻¹ et ℓ = 1,0 cm. {ex.reac === 'mys' && 'Réaction mystère : à toi de trouver l’ordre avec les tracés ; « Réaction suivie » en tire une nouvelle.'}
      </div>
      {vus.length > 0 && ex.vue !== 'th' && <details style={{ ...styleBoite, maxWidth: 920, margin: '10px auto 0' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 14.5, color: KIT.txt, minHeight: 32 }}>Tableau des mesures ({vus.length})</summary>
        <div style={{ marginTop: 8 }}><TableMesures pts={vus} avecC avecLn/></div>
      </details>}
    </div>);
}
