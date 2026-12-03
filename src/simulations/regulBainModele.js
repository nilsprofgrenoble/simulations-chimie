// Modèle de la simulation « Régulation d'un bain chauffé » (Terminale STL, SPCL, Systèmes et procédés : régulation d'un procédé stable).
// Procédé : un bain d'eau (1 L, C = 4 180 J/K) chauffé par une résistance de PMAX = 200 W commandée de 0 à 100 % (Y),
//   avec des pertes vers la pièce : C dT/dt = (Y/100) PMAX − k (T − Ta). La température se stabilise : le procédé est STABLE.
//   Régime permanent : T = Ta + G·Y, avec G = PMAX / (100 k) (gain statique, en °C par % de commande).
// Capteur : sonde dans sa gaine, du premier ordre (constante de temps TS = 20 s). Plage de mesure 0 à 100 °C = 0 à 100 % (X = T en %).
// Régulateurs : tout ou rien à deux seuils (un seul seuil si bas = haut), P : Y = Kp (c − m), PI : Y = Kp (e + (1/Ti) ∫ e dt), avec anti-emballement.
export const NB = ' ', nbf = (v, d = 1) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
export const CTH = 4180, PMAX = 200, K_FERME = 4, K_OUVERT = 6, TS = 20, DT = 1, TA = 20;
export const gain = k => PMAX / (100 * k);                              // gain statique du procédé (°C par %)
export const tEq = (Y, Ta, k) => Ta + gain(k) * Y;                       // caractéristique statique du procédé
export const yEq = (T, Ta, k) => (T - Ta) / gain(k);                     // commande nécessaire pour tenir T
export const regP = (c, T, Kp) => Math.min(100, Math.max(0, Kp * (c - T)));   // caractéristique statique du régulateur P (pompe de chauffe)
// point de fonctionnement d'une régulation P : intersection des deux caractéristiques
export function pointPF({ c, Kp, Ta, k }) {
  const G = gain(k), Tstar = (Ta + G * Kp * c) / (1 + G * Kp), Y = Kp * (c - Tstar);
  if (Y > 100) { const Ts = tEq(100, Ta, k); return { T: Ts, Y: 100, ES: c - Ts, sature: true }; }
  if (Y < 0) return { T: Ta, Y: 0, ES: c - Ta, sature: true };
  return { T: Tstar, Y, ES: c - Tstar, sature: false };
}
// simulation d'un essai : régime établi pour (c0, Ta0, k0), puis à t = 0 la consigne passe à c1 et/ou la pièce à Ta1 (k1 : couvercle)
export function simuler({ mode = 'p', c0 = 40, c1 = 50, Kp = 10, Ti = 300, bas = 49, haut = 51, Ta0 = TA, Ta1 = TA, k0 = K_FERME, k1 = K_FERME, duree = 3600 }) {
  const etat = { T: Ta0, m: Ta0, I: 0, y: 0 };
  const pas = (c, Ta, k, reg) => {
    let Y;
    if (reg === 'tor') { if (etat.m < bas) etat.y = 100; else if (etat.m > haut) etat.y = 0; Y = etat.y; }
    else {
      const e = c - etat.m;
      const Yc = Kp * (e + (reg === 'pi' ? etat.I / Ti : 0));
      if (reg === 'pi' && !((Yc >= 100 && e > 0) || (Yc <= 0 && e < 0))) etat.I += e * DT;
      Y = Math.min(100, Math.max(0, Yc));
    }
    etat.T += DT * ((Y / 100) * PMAX - k * (etat.T - Ta)) / CTH;
    etat.m += DT * (etat.T - etat.m) / TS;
    return Y;
  };
  const reg = mode;
  for (let i = 0; i < 4 * 3600; i++) pas(c0, Ta0, k0, reg);               // mise en régime avant l'essai
  const Ti0 = etat.T, images = [], marches = [];
  let yPrec = etat.y;
  for (let i = 0; i <= duree; i++) {
    const Y = pas(c1, Ta1, k1, reg);
    if (reg === 'tor' && etat.y === 100 && yPrec === 0) marches.push(i);
    yPrec = etat.y;
    if (i % 5 === 0) images.push({ t: i, T: etat.T, m: etat.m, Y });
  }
  return { images, marches, T0: Ti0, c0, c1, mode };
}
// critères de performance après un échelon (valeur visée Tv : la consigne pour un échelon de consigne)
export function criteres(sim, Tv = sim.c1) {
  const im = sim.images, fin = im.filter(f => f.t >= sim.images[im.length - 1].t - 600);
  const Tf = fin.reduce((s, f) => s + f.T, 0) / fin.length;
  const saut = Tf - sim.T0, amp = Math.abs(saut);
  const ES = Tv - Tf;
  let t5 = null;
  if (amp > 0.2) { const bande = 0.05 * amp; for (let i = im.length - 1; i >= 0; i--) if (Math.abs(im[i].T - Tf) > bande) { t5 = i === im.length - 1 ? null : im[i + 1].t; break; } if (t5 === null && Math.abs(im[0].T - Tf) <= bande) t5 = 0; }
  const pic = saut >= 0 ? Math.max(...im.map(f => f.T)) : Math.min(...im.map(f => f.T));
  const D1 = amp > 0.2 ? Math.max(0, (saut >= 0 ? pic - Tf : Tf - pic) / amp * 100) : 0;
  const Tmin = Math.min(...fin.map(f => f.T)), Tmax = Math.max(...fin.map(f => f.T));
  const parHeure = sim.marches.filter(t => t >= im[im.length - 1].t - 2400).length / (2400 / 3600);
  return { Tf, ES, t5, D1, saut, Tmin, Tmax, parHeure };
}
export const lireNb = s => { const t = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-'); return t === '' ? NaN : Number(t); };

// essai en boucle ouverte : commande Y fixée, bain initialement à la température de la pièce
export function simulerOuvert({ Y = 50, Ta = TA, k = K_FERME, duree = 3600 }) {
  let T = Ta; const images = [];
  for (let i = 0; i <= duree; i++) { if (i % 5 === 0) images.push({ t: i, T, m: T, Y }); T += DT * ((Y / 100) * PMAX - k * (T - Ta)) / CTH; }
  return { images, marches: [], T0: Ta, c0: null, c1: null, mode: 'manuel' };
}
