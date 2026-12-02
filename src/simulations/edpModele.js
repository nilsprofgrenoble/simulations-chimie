// Modèle pur de la simulation 351 « Électrodéposition : quantité d’électricité et rendement » (TSTL, SPCL, Chimie et développement durable).
//  Dépôt d’un métal M à la cathode : M^z+ + z e⁻ = M. Q = I × Δt ; n(e⁻) = Q / F ; n(M) = n(e⁻) / z ; m théorique = n(M) × M ; rendement R = m obtenue / m théorique × 100.
export const F = 96500;                              // C/mol
export const fr = (v, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−');
export const METAUX = {
  ag: { id: 'ag', nom: 'argent', sel: 'nitrate d’argent', ion: 'Ag⁺', sym: 'Ag', M: 107.9, z: 1, col: '#cbd5e1' },
  ni: { id: 'ni', nom: 'nickel', sel: 'sulfate de nickel', ion: 'Ni²⁺', sym: 'Ni', M: 58.7, z: 2, col: '#94a3b8' },
  zn: { id: 'zn', nom: 'zinc', sel: 'sulfate de zinc', ion: 'Zn²⁺', sym: 'Zn', M: 65.4, z: 2, col: '#a8b2c1' },
  sn: { id: 'sn', nom: 'étain', sel: 'chlorure d’étain(II)', ion: 'Sn²⁺', sym: 'Sn', M: 118.7, z: 2, col: '#d1d5db' },
};
export const IDS = ['ag', 'ni', 'zn', 'sn'];
export const charge = (I, tmin) => I * tmin * 60;                       // C
export const nElec = Q => Q / F;                                        // mol
export const nMetal = (Q, z) => Q / F / z;                              // mol
export const mTheo = (id, I, tmin) => nMetal(charge(I, tmin), METAUX[id].z) * METAUX[id].M;   // g
export const rendement = (mObt, mTh) => mObt / mTh * 100;               // %
// ---------- Défis ----------
export const TOL = 0.03;
const tire = t => t[Math.floor(Math.random() * t.length)];
export function tirageDefiMasse() { const id = tire(IDS), I = tire([1.0, 1.5, 2.0, 2.5, 3.0, 4.0]), t = tire([10, 15, 20, 25, 30, 40, 45]); return { id, I, t, rep: mTheo(id, I, t) }; }
export function diagDefiMasse(d, rep, ok) {
  const m = METAUX[d.id];
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez la masse de métal, en grammes (un nombre positif).' };
  if (ok(rep, d.rep, TOL)) return { ok: true, msg: '' };
  if (ok(rep, d.rep / 60, 0.03)) return { ok: false, msg: 'Convertissez la durée en secondes : Q = I × Δt avec Δt en s.' };
  if (m.z > 1 && ok(rep, d.rep * m.z, 0.03)) return { ok: false, msg: `Il faut z = ${m.z} électrons par atome déposé : n(${m.sym}) = n(e⁻) / ${m.z}, et non n(e⁻).` };
  if (m.z > 1 && ok(rep, d.rep / m.z, 0.03)) return { ok: false, msg: `Un ion ${m.ion} capte ${m.z} électrons : n(${m.sym}) = n(e⁻) / ${m.z}.` };
  return { ok: false, msg: 'Q = I × Δt (Δt en s) ; n(e⁻) = Q / F ; n(métal) = n(e⁻) / z ; m = n × M.' };
}
export function tirageDefiRend() {
  const id = tire(IDS), I = tire([1.0, 1.5, 2.0, 2.5, 3.0, 4.0]), t = tire([10, 15, 20, 25, 30, 40, 45]), th = mTheo(id, I, t);
  const R0 = tire([72, 78, 84, 88, 91, 95]), mObt = Math.round(th * R0 / 100 * 100) / 100;
  return { id, I, t, mObt, mTh: th, rep: rendement(mObt, th) };
}
export function diagDefiRend(d, rep, ok) {
  if (!isFinite(rep) || rep <= 0) return { ok: false, msg: 'Donnez le rendement, en pourcentage (un nombre positif).' };
  if (ok(rep, d.rep, TOL)) return { ok: true, msg: '' };
  if (rep > 100) return { ok: false, msg: 'Un rendement ne dépasse pas 100 % : c’est m obtenue divisée par m théorique, pas l’inverse.' };
  if (ok(rep, d.rep / 100, 0.03)) return { ok: false, msg: 'Exprimez le rendement en pourcentage : multipliez le rapport par 100.' };
  return { ok: false, msg: 'Calculez d’abord la masse théorique : Q = I × Δt, n(e⁻) = Q / F, n(M) = n(e⁻) / z, m = n × M ; puis R = m obtenue / m théorique × 100.' };
}
