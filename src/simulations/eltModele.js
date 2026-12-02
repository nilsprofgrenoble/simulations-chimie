// Modèle pur de la simulation 350 « Électrolyse : tension seuil et produits » (TSTL, SPCL, Chimie et développement durable).
//  Électrolyse d’une solution aqueuse, électrodes inertes. Anode (borne +) : oxydation de l’eau, O₂/H₂O ; cathode (borne −) : réduction de H⁺ (eau acidifiée) ou de M^n+ (sel métallique).
//  Tension seuil (idéale) : U seuil = E(anode) − E(cathode) = E°(O₂/H₂O) − E°(couple réduit). Surtensions et résistance de la cellule ignorées pour le seuil.
//  Intensité (affichage seulement) : I = (U − Useuil) / R, avec R = 5 Ω (valeur fictive), nulle sous le seuil. Potentiels standard à 25 °C.
export const fr = (v, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−');
export const E_O2 = 1.23;                         // V, O₂(g)/H₂O
export const F = 96500;                           // C/mol
export const VM = 24;                             // L/mol
export const R_CELLULE = 5;                       // Ω, fictive
export const SYSTEMES = {
  eau: { id: 'eau', nom: 'eau acidifiée', couple: 'H⁺/H₂', E: 0, cath: '2 H⁺ + 2 e⁻ = H₂', depot: false, z: 2 },
  cu: { id: 'cu', nom: 'sulfate de cuivre', couple: 'Cu²⁺/Cu', E: 0.34, cath: 'Cu²⁺ + 2 e⁻ = Cu', depot: true, z: 2, M: 63.5 },
  ag: { id: 'ag', nom: 'nitrate d’argent', couple: 'Ag⁺/Ag', E: 0.80, cath: 'Ag⁺ + e⁻ = Ag', depot: true, z: 1, M: 107.9 },
  hg: { id: 'hg', nom: 'nitrate de mercure(II)', couple: 'Hg²⁺/Hg', E: 0.85, cath: 'Hg²⁺ + 2 e⁻ = Hg', depot: true, z: 2, M: 200.6 },
};
export const IDS = ['eau', 'cu', 'ag', 'hg'];
export const seuil = id => E_O2 - SYSTEMES[id].E;
export const courant = (id, U) => Math.max(0, (U - seuil(id)) / R_CELLULE);       // A
export const circule = (id, U) => U > seuil(id) + 1e-9;
// Rapport des volumes de gaz (eau) : 2 H₂ pour 1 O₂, même température et même pression.
export const volO2 = vH2 => vH2 / 2;
export const nGaz = (V_mL, Vm = 24) => V_mL / 1000 / Vm;                         // mol, Vm en L/mol
// Évolution dans le temps (tmin en minutes simulées) : Q = I Δt ; n(e⁻) = Q / F ; eau : n(H₂) = n(e⁻)/2, n(O₂) = n(e⁻)/4 ; métal : n(M) = n(e⁻)/z.
export function produits(id, U, tmin) {
  const S = SYSTEMES[id], I = courant(id, U), Q = I * tmin * 60, nE = Q / F;
  if (id === 'eau') { const nH2 = nE / 2, nO2 = nE / 4; return { I, Q, nE, nH2, nO2, vH2: nH2 * VM * 1000, vO2: nO2 * VM * 1000 }; }
  const nM = nE / S.z; return { I, Q, nE, nM, m: nM * S.M };
}
export const T_FIN = 20;                                                        // min simulées (1 s d’écran = 2 min)
// ---------- Défis ----------
export const TOL = 0.03;
export function tirageDefiSeuil() { const id = IDS[1 + Math.floor(Math.random() * 3)]; return { id, rep: seuil(id), cle: Math.random() }; }
export function diagDefiSeuil(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la tension seuil, en volts (un nombre positif).' };
  if (ok(rep, d.rep, TOL)) return { ok: true, msg: '' };
  if (ok(rep, E_O2 + SYSTEMES[d.id].E, 0.03)) return { ok: false, msg: 'Il faut soustraire : U seuil = E(anode) − E(cathode), et non les additionner.' };
  if (ok(rep, SYSTEMES[d.id].E, 0.03)) return { ok: false, msg: 'Vous avez donné le potentiel du couple du métal : U seuil = E(O₂/H₂O) − E(cathode).' };
  return { ok: false, msg: 'U seuil = E(anode) − E(cathode) = E(O₂/H₂O) − E(couple réduit à la cathode) ; ici E(O₂/H₂O) = 1,23 V.' };
}
export function tirageDefiGaz() { const v = [12, 15, 18, 24, 30, 36, 42, 48][Math.floor(Math.random() * 8)]; return { vH2: v, Vm: 24, rep: nGaz(v / 2), cle: Math.random() }; }
export function diagDefiGaz(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la quantité de dioxygène, en mol.' };
  if (ok(rep, d.rep, TOL)) return { ok: true, msg: '' };
  if (ok(rep, nGaz(d.vH2), 0.03)) return { ok: false, msg: 'Il se forme deux fois moins de dioxygène que de dihydrogène : n(O₂) = n(H₂) / 2.' };
  if (ok(rep, d.rep * 1000, 0.03)) return { ok: false, msg: 'Convertissez le volume en litres avant de diviser par Vm : n = V / Vm avec V en L.' };
  if (ok(rep, nGaz(d.vH2 * 2), 0.03)) return { ok: false, msg: 'Le volume de O₂ est la moitié de celui de H₂, pas le double.' };
  return { ok: false, msg: 'V(O₂) = V(H₂) / 2, puis n = V / Vm avec V en L et Vm = 24 L/mol.' };
}
export function tirageDefiDuree() { const I = [0.10, 0.20, 0.25, 0.40, 0.50][Math.floor(Math.random() * 5)], v = [12, 18, 24, 30, 36, 48][Math.floor(Math.random() * 6)]; return { I, vH2: v, rep: duree(I, v) }; }
export const duree = (I, vH2) => (vH2 / 1000 / VM) * 2 * F / I / 60;            // min
export function diagDefiDuree(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la durée, en minutes (un nombre positif).' };
  if (ok(rep, d.rep, TOL)) return { ok: true, msg: '' };
  if (ok(rep, d.rep * 60, 0.03)) return { ok: false, msg: 'Ce résultat est en secondes : convertissez en minutes.' };
  if (ok(rep, d.rep / 2, 0.03)) return { ok: false, msg: 'Il faut 2 électrons pour former 1 molécule H₂ : n(e⁻) = 2 n(H₂).' };
  if (ok(rep, d.rep * 2, 0.03)) return { ok: false, msg: 'n(e⁻) = 2 n(H₂), et non n(H₂) / 2 : chaque H₂ demande 2 électrons.' };
  return { ok: false, msg: 'n(H₂) = V / Vm (V en L) ; n(e⁻) = 2 n(H₂) ; Q = n(e⁻) × F ; Δt = Q / I.' };
}
