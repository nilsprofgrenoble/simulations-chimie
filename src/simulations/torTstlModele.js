// Modèle de la simulation 429 « Régulation tout ou rien : seuils, hystérésis et courbe T(t) » (terminale STL, SPCL, Systèmes et procédés).
// Situation : une enceinte (incubateur de laboratoire) chauffée par une lampe, commandée en tout ou rien par un relais.
// Hypothèses (affichées dans la simulation) :
//   - bilan thermique de l'air et des parois : C dT/dt = y·P − K (T − Ta), avec C = 1 500 J/K (capacité thermique équivalente), K = 1,0 W/K
//     (pertes vers la salle), Ta = 18 °C ; y = 1 relais fermé, 0 relais ouvert ; température de l'enceinte supposée uniforme ;
//   - sonde du 1er ordre (retard τ = 15 s) ; mesure lue chaque seconde par le microcontrôleur, avec une petite fluctuation (bruit ≈ 0,1 °C) ;
//   - relais idéal (aucun délai), lampe qui chauffe dès qu'elle est alimentée ;
//   - règle à un seuil : y = 1 si mesure < seuil, sinon 0 ; règle à deux seuils : y = 1 si mesure < seuil bas, y = 0 si mesure > seuil haut,
//     sinon y ne change pas (hystérésis).
// Ce modèle ne sert qu'à la simulation : les exercices ne s'appuient jamais sur lui (ils lisent des enregistrements « types »).
import { NB, nbf, lireNb, bruit } from './torModele.js';
export { NB, nbf, lireNb };

export const CTH = 1500, KP = 1.0, TA = 18, TAU_S = 15, DT = 0.5;
export const PUISSANCES = [25, 40, 80];
export const DUREE = 2400;                       // 40 min simulées
export const DEPUIS = 900;                       // grandeurs utiles mesurées après la première montée (15 min)

// regle : { type: 'un', c } ou { type: 'deux', bas, haut } ; renvoie une image par seconde
export function simuler({ P = 40, regle, duree = DUREE, T0 = TA, bruitAmp = 1 }) {
  let T = T0, Ts = T0, y = 0;
  const images = [], marches = [];
  const pasCommande = Math.round(1 / DT);
  for (let i = 0; i <= duree / DT; i++) {
    const t = i * DT;
    if (i % pasCommande === 0) {
      const m = Ts + bruitAmp * bruit(t);
      const avant = y;
      if (regle.type === 'un') y = m < regle.c ? 1 : 0;
      else if (m < regle.bas) y = 1; else if (m > regle.haut) y = 0;
      if (y === 1 && avant === 0) marches.push(t);
      images.push({ t, T, Ts, m, y });
    }
    T += DT * (y * P - KP * (T - TA)) / CTH;
    Ts += DT * (T - Ts) / TAU_S;
  }
  return { images, marches };
}

// grandeurs utiles une fois le régime d'oscillation établi
export function bilan(sim, depuis = DEPUIS) {
  const im = sim.images.filter(f => f.t >= depuis);
  const Tmin = Math.min(...im.map(f => f.T)), Tmax = Math.max(...im.map(f => f.T));
  const Tmoy = im.reduce((s, f) => s + f.T, 0) / im.length;
  const marchesApres = sim.marches.filter(t => t >= depuis);
  const heures = (sim.images[sim.images.length - 1].t - depuis) / 3600;
  const periode = marchesApres.length > 1 ? (marchesApres[marchesApres.length - 1] - marchesApres[0]) / (marchesApres.length - 1) : NaN;
  return { Tmin, Tmax, Tmoy, amplitude: Tmax - Tmin, nMarches: marchesApres.length, parHeure: marchesApres.length / heures, periode };
}
// première date où l'enceinte atteint une température
export const dateAtteinte = (sim, Tc) => { const f = sim.images.find(x => x.T >= Tc); return f ? f.t : null; };
// la règle d'un essai à partir des deux champs de programme (renvoie null si les valeurs sont impossibles)
export function regleValide(type, c, bas, haut) {
  if (type === 'un') return isFinite(c) && c > TA + 2 && c < 60 ? { type: 'un', c } : null;
  return isFinite(bas) && isFinite(haut) && haut > bas && bas > TA + 2 && haut < 60 ? { type: 'deux', bas, haut } : null;
}

// ---------- défi : choisir les deux seuils d'après un cahier des charges ----------
const tire = (t, rnd) => t[Math.floor(rnd() * t.length)];
export function evaluer(P, bas, haut) {
  const sim = simuler({ P, regle: { type: 'deux', bas, haut } });
  return { ...bilan(sim), sim };
}
// existe-t-il des seuils centrés sur c, écartés de e (pas de 0,2 °C), qui respectent le cahier des charges ?
export function solutionCentree({ c, tol, maxH, P }) {
  for (let e = 0.2; e <= 2 * tol + 1e-9; e += 0.2) {
    const bas = Math.round((c - e / 2) * 10) / 10, haut = Math.round((c + e / 2) * 10) / 10;
    const r = evaluer(P, bas, haut);
    if (r.Tmin >= c - tol && r.Tmax <= c + tol && r.parHeure <= maxH) return { e, bas, haut, r };
  }
  return null;
}
export function tirageDefi(rnd = Math.random) {
  for (let essai = 0; essai < 300; essai++) {
    const c = tire([28, 30, 32, 35], rnd), tol = tire([1.0, 1.5, 2.0], rnd), maxH = tire([10, 12, 15], rnd), P = tire([25, 40], rnd);
    const d = { c, tol, maxH, P };
    if (solutionCentree(d)) return { ...d, bas: NaN, haut: NaN, verifie: false };
  }
  throw new Error('tirage impossible');
}
export function diagDefi(d) {
  if (!isFinite(d.bas) || !isFinite(d.haut)) return { ok: false, msg: 'Écrivez les deux seuils (en °C) dans le programme.' };
  if (!(d.haut > d.bas)) return { ok: false, msg: 'Le seuil haut doit être supérieur au seuil bas.' };
  if (d.bas <= TA + 2 || d.haut >= 60) return { ok: false, msg: `Les seuils doivent rester entre ${TA + 2} et 60 °C.` };
  const r = evaluer(d.P, d.bas, d.haut);
  const dansBande = r.Tmin >= d.c - d.tol - 1e-9 && r.Tmax <= d.c + d.tol + 1e-9, peu = r.parHeure <= d.maxH + 1e-9;
  const resume = `La température varie de ${nbf(r.Tmin, 1)} à ${nbf(r.Tmax, 1)} °C, avec ${nbf(r.parHeure, 0)} mises en marche par heure.`;
  if (dansBande && peu) return { ok: true, msg: `✓ Cahier des charges respecté. ${resume}`, r };
  if (!dansBande && !peu) return { ok: false, msg: `${resume} La température sort de la bande et le relais commute trop : centrez les seuils sur ${nbf(d.c, 0)} °C et ajustez leur écart.`, r };
  if (!dansBande) return { ok: false, msg: `${resume} La température sort de la bande ${nbf(d.c - d.tol, 1)} à ${nbf(d.c + d.tol, 1)} °C : rapprochez les seuils (ou centrez-les mieux), en tenant compte du dépassement dû au retard de la sonde.`, r };
  return { ok: false, msg: `${resume} C’est plus que ${d.maxH} par heure : écartez un peu les seuils pour que le relais commute moins souvent.`, r };
}
