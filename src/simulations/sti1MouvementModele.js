// Sim 468 « Le mouvement d'un véhicule : position, vitesse, accélération » (première STI2D, chapitre « Énergie mécanique »).
// Capacités (BO, annexe 2, « Énergie mécanique ») : choisir un référentiel et caractériser un mouvement ; distinguer différents types de translation ;
// comparer les trajectoires des points d'un solide en translation, l'assimiler à un point ; relation distance, durée, vitesse moyenne ;
// vitesse = limite de la vitesse moyenne, dérivée de x(t) ; accélération = dérivée de v(t) ; mesurer vitesses et accélérations (lecture de pentes).
// « Distance = aire sous la courbe v(t) » : lecture graphique de d = v × Δt, utilisée au bac (pas écrite telle quelle dans le programme de première).
// Modèle : mouvement rectiligne en trois phases à accélération constante (départ, vitesse constante, freinage). Formules évaluées directement.
export const NB = '\u00a0';
export const nbf = (v, d = 1) => {
  const s = Number(v).toFixed(d);
  return (Number(s) === 0 ? s.replace('-', '') : s).replace('.', ',').replace('-', '−');
};
export const nbc = v => nbf(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : Math.abs(10 * v - Math.round(10 * v)) < 1e-9 ? 1 : 2);   // écriture courte

// vm : vitesse de croisière (m/s) ; d1, d2, d3 : durées des trois phases (s)
export function trajet({ vm, d1, d2, d3 }) {
  const t1 = d1, t2 = d1 + d2, t3 = d1 + d2 + d3;
  const a1 = vm / d1, a3 = -vm / d3;
  const x1 = vm * d1 / 2, x2 = x1 + vm * d2, x3 = x2 + vm * d3 / 2;
  return { vm, d1, d2, d3, t1, t2, t3, a1, a3, x1, x2, x3, vmoy: x3 / t3 };
}
const borne = (T, t) => Math.min(Math.max(t, 0), T.t3);
export function vitesse(T, t) {
  const u = borne(T, t);
  if (u <= T.t1) return T.a1 * u;
  if (u <= T.t2) return T.vm;
  return Math.max(0, T.vm + T.a3 * (u - T.t2));
}
export function position(T, t) {
  const u = borne(T, t);
  if (u <= T.t1) return T.a1 * u * u / 2;
  if (u <= T.t2) return T.x1 + T.vm * (u - T.t1);
  const w = u - T.t2;
  return T.x2 + T.vm * w + T.a3 * w * w / 2;
}
// accélération : constante par morceaux ; à l'arrêt final, nulle
export function acceleration(T, t) {
  if (t < 0 || t >= T.t3) return 0;
  if (t < T.t1) return T.a1;
  if (t < T.t2) return 0;
  return T.a3;
}
export const phase = (T, t) => t >= T.t3 ? 'arrêt' : t < T.t1 ? 'accéléré' : t < T.t2 ? 'uniforme' : 'ralenti';
export const vMoyenne = (T, ta, tb) => (position(T, tb) - position(T, ta)) / (tb - ta);

// Le trajet du parcours guidé : un tramway entre deux stations
export const TRAM = trajet({ vm: 12, d1: 10, d2: 20, d3: 20 });
export const BORNES = { vm: [4, 16], d1: [5, 20], d2: [0, 30], d3: [5, 25] };

export const tiragePhase = (r = Math.random) => r() < 0.5 ? 1 : 3;   // défi : démarrage (1) ou freinage (3)
// Défis : valeurs qui tombent sur le quadrillage (vitesses paires, durées multiples de 5 s) et accélérations à un ou deux chiffres
const choisir = (l, r) => l[Math.floor(r() * l.length) % l.length];
export function tirageTrajet(r = Math.random) {
  const vm = choisir([6, 8, 10, 12, 14, 16], r);
  const ok = d => Math.abs(vm / d * 100 - Math.round(vm / d * 100)) < 1e-9;
  const d1 = choisir([5, 10, 20].filter(ok), r), d3 = choisir([5, 10, 20].filter(ok), r), d2 = choisir([10, 15, 20, 25], r);
  return trajet({ vm, d1, d2, d3 });
}

// Échelles des graphiques : graduations fortes (maj) et quadrillage fin (min)
export function echellesTrajet(T) {
  const xm = T.x3 <= 240 ? { max: Math.ceil(T.x3 / 40) * 40 || 40, maj: 40, min: 10 } : T.x3 <= 500 ? { max: Math.ceil(T.x3 / 100) * 100, maj: 100, min: 20 } : { max: Math.ceil(T.x3 / 200) * 200, maj: 200, min: 50 };
  const am = Math.max(T.a1, -T.a3), A = am <= 1.6 ? { m: 1.6, maj: 0.4, min: 0.2 } : { m: Math.ceil(am), maj: 1, min: 0.2 };
  return {
    t: { max: Math.max(10, Math.ceil(T.t3 / 10) * 10), maj: 10, min: 5 },
    x: { min0: 0, max: xm.max, maj: xm.maj, min: xm.min },
    v: { min0: 0, max: Math.max(4, Math.ceil(T.vm / 2) * 2 + 2), maj: 2, min: 1 },
    a: { min0: -A.m, max: A.m, maj: A.maj, min: A.min },
  };
}
