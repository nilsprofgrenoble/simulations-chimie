// Modèle de la simulation 375 « Chaîne de mesure en tout ou rien : alerte et régulation de température » (première STL, SPCL, Instrumentation).
// Partie 1 (alerte) : un capteur de température à sortie en tension (U = 0,500 V + 0,010 V/°C × T) est lu par le CAN 12 bits d'un microcontrôleur
//   (0 à 3,3 V, quantum q = 3,3 / (2¹² − 1), convention de Nils) ; le programme convertit N en température et allume une alarme si T > SEUIL.
// Partie 2 (régulation) : un bain d'eau (1 L) est chauffé par une résistance commandée par un relais (tout ou rien). Bilan thermique :
//   C dT/dt = y·P − k (T − Ta), avec C = 4 180 J/K (1 L d'eau), k = 4 W/K (pertes), Ta = 20 °C ; la sonde suit l'eau avec un retard (τ = 8 s) ;
//   le microcontrôleur lit la mesure chaque seconde et applique la règle à un seuil ou à deux seuils (hystérésis).
export const NB = ' ', nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');

// ---------- partie 1 : capteur, CAN, conversion ----------
export const U0 = 0.500, S_T = 0.010, VREF = 3.3, NBITS = 12, NMAX = 2 ** NBITS - 1;
export const Q = VREF / NMAX;                                     // quantum (V)
export const uDeT = t => U0 + S_T * t;                            // tension du capteur (V)
export const nDeU = u => Math.max(0, Math.min(NMAX, Math.round(u / Q)));
export const nDeT = t => nDeU(uDeT(t));
export const tDeN = n => (n * Q - U0) / S_T;                      // ce que calcule le programme
export const alarme = (t, seuil) => tDeN(nDeT(t)) > seuil;        // état de la sortie (vrai = alarme)
// petite fluctuation de la mesure (bruit), reproductible, amplitude ≈ 0,12 °C
export const bruit = s => 0.08 * Math.sin(s * 2.1) + 0.05 * Math.sin(s * 5.3 + 1.0);

// ---------- partie 2 : bain chauffé ----------
export const CTH = 4180, KP = 4, TA = 20, TAU_S = 8, DT = 0.5;
export const PUISSANCES = [250, 500, 1000];
// simulation sur une durée (s) ; regle : { type: 'un', c } ou { type: 'deux', bas, haut } ; renvoie des images toutes les secondes
export function simuler({ P = 500, regle, duree = 1800, T0 = TA, bruitAmp = 1 }) {
  let T = T0, Ts = T0, y = 0, n = 0;
  const images = [], marches = [];
  const pasCommande = Math.round(1 / DT);
  for (let i = 0; i <= duree / DT; i++) {
    const t = i * DT;
    if (i % pasCommande === 0) {
      const m = Ts + bruitAmp * bruit(t);
      const avant = y;
      if (regle.type === 'un') y = m < regle.c ? 1 : 0;
      else if (m < regle.bas) y = 1; else if (m > regle.haut) y = 0;
      if (y === 1 && avant === 0) { n++; marches.push(t); }
      images.push({ t, T, Ts, m, y });
    }
    T += DT * (y * P - KP * (T - TA)) / CTH;
    Ts += DT * (T - Ts) / TAU_S;
  }
  return { images, marches, n };
}
// grandeurs utiles une fois le régime d'oscillation établi (après la première montée)
export function bilan(sim, depuis = 600) {
  const im = sim.images.filter(f => f.t >= depuis);
  const Tmin = Math.min(...im.map(f => f.T)), Tmax = Math.max(...im.map(f => f.T));
  const nMarches = sim.marches.filter(t => t >= depuis).length;
  const heures = (sim.images[sim.images.length - 1].t - depuis) / 3600;
  return { Tmin, Tmax, amplitude: Tmax - Tmin, nMarches, parHeure: nMarches / heures };
}
// première date où l'eau atteint une température
export const dateAtteinte = (sim, Tc) => { const f = sim.images.find(x => x.T >= Tc); return f ? f.t : null; };

// ---------- défis ----------
const tire = (t, rnd) => t[Math.floor(rnd() * t.length)];
export const lireNb = s => { const t = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-'); return t === '' ? NaN : Number(t); };
// Défi 1 : seuil numérique à écrire dans un programme qui compare directement N (sans conversion) à un seuil
export function tirageDefiN(rnd = Math.random) {
  const lieu = tire([['une chambre froide', 'au-dessus de', 4], ['une couveuse', 'au-dessus de', 39], ['un local serveur', 'au-dessus de', 27], ['une serre', 'au-dessous de', 5], ['un aquarium', 'au-dessous de', 22], ['un congélateur', 'au-dessus de', -15]], rnd);
  const seuil = lieu[2];
  return { lieu: lieu[0], sens: lieu[1], seuil, u: uDeT(seuil), n: uDeT(seuil) / Q, rep: '' };
}
export function diagDefiN(d) {
  const x = lireNb(d.rep);
  if (!isFinite(x)) return { ok: false, msg: 'Entrez un nombre entier.' };
  if (Math.abs(x - d.n) <= 1.01) return { ok: true, msg: `✓ Correct : U = ${nbf(d.u, 3)} V correspond à N ≈ ${Math.round(d.n)}.` };
  if (Math.abs(x - d.u) < 0.01) return { ok: false, msg: 'Vous avez donné la tension en volts : le programme compare un nombre N (de 0 à 4 095), il faut diviser U par le quantum.' };
  if (Math.abs(x - d.seuil) < 0.5) return { ok: false, msg: 'Vous avez donné la température : ici le programme compare directement le nombre N lu par le CAN.' };
  if (Math.abs(x - d.u * NMAX / 5) < 2) return { ok: false, msg: 'La pleine échelle de ce CAN est 3,3 V, pas 5 V.' };
  if (Math.abs(x - (S_T * d.seuil) / Q) < 2) return { ok: false, msg: 'Vous avez oublié les 0,500 V du capteur à 0 °C : U = 0,500 + 0,010 × T.' };
  return { ok: false, msg: `Calculez U = 0,500 + 0,010 × (${nbf(d.seuil, 0)}), puis N = frac(U|q) avec q = frac(3,3 V|4 095).` };
}
// Défi 2 : choisir les seuils d'une régulation à deux seuils (cahier des charges : rester dans une bande et ne pas trop commuter)
export function evaluer(P, bas, haut) {
  const s = simuler({ P, regle: { type: 'deux', bas, haut }, duree: 2400 });
  const b = bilan(s, 900);
  return { ...b, sim: s };
}
export function tirageDefiSeuils(rnd = Math.random) {
  for (let essai = 0; essai < 200; essai++) {
    const c = tire([30, 35, 37, 40, 45], rnd), tol = tire([1.0, 1.5, 2.0], rnd), maxH = tire([8, 10, 12], rnd), P = tire([250, 500], rnd);
    // existe-t-il un réglage (pas de 0,1 °C) qui respecte le cahier des charges ?
    let ok = false;
    for (let e = 0.2; e <= 2 * tol && !ok; e += 0.2) {
      const bas = Math.round((c - e / 2) * 10) / 10, haut = Math.round((c + e / 2) * 10) / 10;
      const r = evaluer(P, bas, haut);
      if (r.Tmin >= c - tol && r.Tmax <= c + tol && r.parHeure <= maxH) ok = true;
    }
    if (ok) return { c, tol, maxH, P, bas: NaN, haut: NaN, verifie: false };   // l’élève écrit lui-même les deux seuils
  }
  throw new Error('tirage impossible');
}
export function diagDefiSeuils(d) {
  if (!isFinite(d.bas) || !isFinite(d.haut)) return { ok: false, msg: 'Écrivez les deux seuils (en °C) dans le programme.' };
  if (!(d.haut > d.bas)) return { ok: false, msg: 'Le seuil haut doit être supérieur au seuil bas.' };
  const r = evaluer(d.P, d.bas, d.haut);
  const dansBande = r.Tmin >= d.c - d.tol - 1e-9 && r.Tmax <= d.c + d.tol + 1e-9, peu = r.parHeure <= d.maxH + 1e-9;
  const resume = `L’eau varie de ${nbf(r.Tmin, 1)} à ${nbf(r.Tmax, 1)} °C, avec ${nbf(r.parHeure, 0)} mises en marche par heure.`;
  if (dansBande && peu) return { ok: true, msg: `✓ Cahier des charges respecté. ${resume}`, r };
  if (!dansBande && !peu) return { ok: false, msg: `${resume} L’eau sort de la bande et le relais commute trop : vérifiez que les seuils sont bien centrés sur ${d.c} °C.`, r };
  if (!dansBande) return { ok: false, msg: `${resume} L’eau sort de la bande ${nbf(d.c - d.tol, 1)} à ${nbf(d.c + d.tol, 1)} °C : rapprochez les seuils (ou centrez-les), en tenant compte du dépassement dû au retard de la sonde.`, r };
  return { ok: false, msg: `${resume} C’est plus que ${d.maxH} par heure : écartez un peu les seuils pour que le relais commute moins souvent.`, r };
}
