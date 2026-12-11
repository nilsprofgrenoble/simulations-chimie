// Modèle de la simulation 425 « Décrire un mouvement rectiligne : vitesse, accélération, méthode d'Euler » (première STL, PCM).
// Trottinette électrique sur une piste cyclable rectiligne (axe Ox orienté dans le sens du mouvement, origine au point de départ).
// Profil par défaut : démarrage à accélération constante a₁ = 1,5 m/s² pendant 4,0 s, puis vitesse constante 6,0 m/s pendant 4,0 s,
// puis freinage à accélération constante a₃ = −2,0 m/s² jusqu'à l'arrêt (3,0 s). Valeurs plausibles, inventées pour la simulation.
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−') : '—');

export const PROFILS = {
  complet: { nom: 'démarrage, croisière, freinage', phases: [[4, 1.5], [4, 0], [3, -2]] },
  demarre: { nom: 'démarrage seul', phases: [[4, 1.5]] },
  uniforme: { nom: 'vitesse constante', v0: 6, phases: [[6, 0]] },
  freine: { nom: 'freinage seul', v0: 6, phases: [[3, -2]] },
};
// construit x(t), v(t), a(t) pour une liste de phases [durée, accélération] et une vitesse initiale v0
export function mouvement(profil = PROFILS.complet) {
  const segs = []; let t = 0, x = 0, v = profil.v0 || 0;
  for (const [d, a] of profil.phases) { segs.push({ t0: t, t1: t + d, x0: x, v0: v, a }); x += v * d + a * d * d / 2; v += a * d; t += d; }
  const seg = tt => segs.find(s => tt <= s.t1 + 1e-12) || segs[segs.length - 1];
  const tFin = t;
  return {
    tFin, segs,
    x: tt => { const c = Math.min(Math.max(tt, 0), tFin), s = seg(c), u = c - s.t0; return s.x0 + s.v0 * u + s.a * u * u / 2; },
    v: tt => { const c = Math.min(Math.max(tt, 0), tFin), s = seg(c), u = c - s.t0; return Math.max(0, s.v0 + s.a * u); },
    a: tt => { const c = Math.min(Math.max(tt, 0), tFin), s = seg(c), u = c - s.t0; return s.v0 + s.a * u <= 1e-9 && s.a < 0 ? 0 : s.a; },   // à l'arrêt, plus d'accélération
  };
}
// positions relevées toutes les dt secondes (chronophotographie), arrondies au centimètre
export function chrono(m, dt = 0.5) { const n = Math.floor(m.tFin / dt + 1e-9); return Array.from({ length: n + 1 }, (_, i) => [i * dt, Math.round(m.x(i * dt) * 100) / 100]); }
export const vMoy = (x1, x2, t1, t2) => (x2 - x1) / (t2 - t1);
// méthode d'Euler : x(t + Δt) ≈ x(t) + v(t) × Δt, à partir d'une loi de vitesse v(t) donnée
export function euler(vFn, dt, tEnd, x0 = 0) {
  const n = Math.round(tEnd / dt), pts = [[0, x0]]; let x = x0;
  for (let i = 0; i < n; i++) { x += vFn(i * dt) * dt; pts.push([(i + 1) * dt, x]); }
  return pts;
}
export const kmh = v => v * 3.6;

// ---------- défis ----------
export function tirageChrono(R = Math.random) {
  const nature = R() < 0.5 ? 'uniforme' : 'accelere';
  if (nature === 'uniforme') { const v = [3, 4, 5, 6, 7, 8][Math.floor(R() * 6)], dt = [0.5, 1][Math.floor(R() * 2)]; return { nature, v, a: 0, dt, i: 1 + Math.floor(R() * 3), rep: '' }; }
  const a = [1, 1.5, 2, 2.5][Math.floor(R() * 4)], dt = 0.5; return { nature, v: 0, a, dt, i: 2 + Math.floor(R() * 4), rep: '' };
}
export function pointsChrono(d) { return Array.from({ length: 9 }, (_, k) => { const t = k * d.dt; return [t, Math.round((d.v * t + d.a * t * t / 2) * 100) / 100]; }); }
export function attenduChrono(d) { const p = pointsChrono(d); return vMoy(p[d.i][1], p[d.i + 1][1], p[d.i][0], p[d.i + 1][0]); }
// réponse juste : à la tolérance près, ou valeur exacte correctement arrondie à 2 ou 3 chiffres significatifs (1,3 pour 1,26)
const arrondiOk = (x, v) => [2, 3].some(n => Math.abs(x - Number(v.toPrecision(n))) <= 1e-9 * Math.abs(v));
export function diagChrono(d, x) {
  const v = attenduChrono(d), p = pointsChrono(d), dx = p[d.i + 1][1] - p[d.i][1];
  if (!Number.isFinite(x)) return { ok: false, msg: 'Entrez une vitesse en m/s.' };
  if (Math.abs(x - v) <= 0.03 * v + 1e-9 || arrondiOk(x, v)) return { ok: true, msg: `✓ v(moy) = ${nbf(dx, 2)} m divisés par ${nbf(d.dt, 1)} s = ${nbf(v, 2)} m/s.` };
  if (Math.abs(x - dx) <= 0.03 * dx) return { ok: false, msg: 'C’est la distance parcourue : divisez-la par la durée entre les deux images.' };
  if (Math.abs(x - kmh(v)) <= 0.03 * kmh(v)) return { ok: false, msg: 'Cette valeur est en km/h : la vitesse est demandée en m/s.' };
  if (Math.abs(x - dx * d.dt) <= 0.05 * dx * d.dt + 1e-9) return { ok: false, msg: 'On divise la distance par la durée, on ne la multiplie pas.' };
  return { ok: false, msg: 'Lisez les abscisses des deux images repérées, faites leur différence, puis divisez par la durée entre deux images.' };
}
export function tirageEuler(R = Math.random) {
  const a = [1, 1.5, 2, 3][Math.floor(R() * 4)], v0 = [0, 1, 2][Math.floor(R() * 3)], dt = [0.5, 1][Math.floor(R() * 2)], n = 3;
  return { a, v0, dt, n, rep: '' };
}
export function attenduEuler(d) { return euler(t => d.v0 + d.a * t, d.dt, d.n * d.dt)[d.n][1]; }
export function diagEuler(d, x) {
  const e = attenduEuler(d), T = d.n * d.dt, exact = d.v0 * T + d.a * T * T / 2;
  if (!Number.isFinite(x)) return { ok: false, msg: 'Entrez une position en m.' };
  if (Math.abs(x - e) <= 0.02 * Math.max(e, 0.1) || arrondiOk(x, e)) return { ok: true, msg: `✓ Euler donne ${nbf(e, 2)} m (valeur exacte : ${nbf(exact, 2)} m ; l’écart vient du pas Δt).` };
  if (Math.abs(x - exact) <= 0.02 * exact) return { ok: false, msg: 'C’est la valeur exacte : la méthode d’Euler, avec ce pas, donne un peu moins.' };
  const avecFin = euler(t => d.v0 + d.a * (t + d.dt), d.dt, T)[d.n][1];
  if (Math.abs(x - avecFin) <= 0.02 * avecFin) return { ok: false, msg: 'Pour chaque pas, prenez la vitesse au DÉBUT de l’intervalle, v(t), pas celle de la fin.' };
  return { ok: false, msg: 'Partez de x = 0 et ajoutez, pas après pas, v(t) × Δt avec la vitesse du début de chaque intervalle.' };
}
