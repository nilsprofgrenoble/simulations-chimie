// Modèle de la simulation 427 « Ondes mécaniques et son : célérité, longueur d'onde, niveau sonore » (première STL, PCM).
// Valeurs usuelles à 20 °C (ordres de grandeur) ; situations inventées pour la simulation.
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('.', ',').replace('-', '−') : '—');

export const MILIEUX = [
  { id: 'air', nom: 'air (gaz)', c: 343 },
  { id: 'eau', nom: 'eau (liquide)', c: 1480 },
  { id: 'acier', nom: 'acier (solide)', c: 5900 },
];
export const milieu = id => MILIEUX.find(m => m.id === id) || MILIEUX[0];
export const celerite = (d, tau) => d / tau;
export const retard = (d, c) => d / c;
export const lambda = (c, f) => c / f;
export const periode = f => 1 / f;
export const distanceEcho = (c, tau) => c * tau / 2;          // aller et retour

// perturbation d'une file (onde progressive à une dimension) : impulsion de forme « bosse » de largeur L, centrée en x = c t
export function bosse(x, t, c, L = 6, A = 1) { const u = (x - c * t) / L; return Math.abs(u) < 1 ? A * (1 + Math.cos(Math.PI * u)) / 2 : 0; }
// onde sinusoïdale progressive : élongation y(x, t) = A sin(2π (t/T − x/λ)) pour x ≤ c t (front d'onde), 0 au-delà
export function sinus(x, t, c, f, A = 1) { if (x > c * t) return 0; return A * Math.sin(2 * Math.PI * (f * t - x * f / c)); }   // sinus : l'élongation part de 0 au front d'onde (pas de saut)

// niveau sonore : repères usuels (dB) et seuils de risque (valeurs du code du travail et de la santé)
export const REPERES = [
  { nom: 'chuchotement', L: 30 }, { nom: 'conversation', L: 60 }, { nom: 'rue animée', L: 75 },
  { nom: 'seuil de risque (8 h par jour)', L: 80 }, { nom: 'tondeuse à gazon', L: 90 }, { nom: 'concert, discothèque', L: 105 },
  { nom: 'seuil de douleur', L: 120 },
];
export const risque = L => (L >= 120 ? 'douleur' : L >= 80 ? 'risque' : 'sans risque');
// audiogramme : perte auditive (dB) par fréquence ; « normal » : proche de 0 ; « traumatisme » : creux vers 4 kHz
export const FREQ_AUDIO = [125, 250, 500, 1000, 2000, 4000, 8000];
export const AUDIO = { normal: [5, 5, 0, 5, 5, 10, 10], trauma: [5, 5, 10, 10, 25, 55, 30] };
export const audible = f => f >= 20 && f <= 20000;

// ---------- défis ----------
export function tirageCelerite(R = Math.random) {
  const genre = ['celerite', 'retard', 'distance'][Math.floor(R() * 3)], m = MILIEUX[Math.floor(R() * 3)];
  const d = { air: [170, 343, 686, 1029], eau: [740, 1480, 2960], acier: [1180, 2950, 5900] }[m.id], D = d[Math.floor(R() * d.length)];
  return { type: genre, mil: m.id, D, tau: D / m.c, rep: '' };
}
export function attenduCelerite(q) { const c = milieu(q.mil).c; return q.type === 'celerite' ? c : q.type === 'retard' ? q.D / c : q.D; }
export function diagCelerite(q, x) {
  const v = attenduCelerite(q), c = milieu(q.mil).c, u = q.type === 'celerite' ? 'm/s' : q.type === 'retard' ? 's' : 'm';
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: `Entrez une valeur positive en ${u}.` };
  // sous-type « célérité » : le milieu n'est pas nommé ; l'élève calcule v puis identifie le milieu dans la table
  if (q.type === 'celerite' && Math.abs(x - v) <= 0.03 * v) {
    if (!q.repMil) return { ok: false, msg: 'Il manque le matériau : comparez votre célérité aux valeurs de la table et choisissez-le.' };
    if (q.repMil !== q.mil) return { ok: false, msg: `Votre célérité (${nbf(x, 0)} m/s) est juste, mais comparez-la aux valeurs de la table : ce n’est pas ce matériau.` };
    return { ok: true, msg: `✓ v = ${nbf(c, 0)} m/s : c’est la célérité du son dans ${q.mil === 'air' ? 'l’air' : q.mil === 'eau' ? 'l’eau' : 'l’acier'}.` };
  }
  if (Math.abs(x - v) <= 0.03 * v) return { ok: true, msg: `✓ ${q.type === 'celerite' ? `v = ${nbf(c, 0)} m/s` : q.type === 'retard' ? `τ = ${nbf(v, 3)} s` : `d = ${nbf(v, 0)} m`}.` };
  if (q.type === 'celerite' && Math.abs(x - q.tau / q.D) <= 0.03 * q.tau / q.D) return { ok: false, msg: 'Fraction renversée : v = distance divisée par retard.' };
  if (q.type === 'retard' && Math.abs(x - c / q.D) <= 0.03 * c / q.D) return { ok: false, msg: 'Fraction renversée : τ = distance divisée par célérité.' };
  if (q.type === 'distance' && Math.abs(x - c / q.tau) <= 0.03 * c / q.tau) return { ok: false, msg: 'On multiplie la célérité par le retard.' };
  return { ok: false, msg: 'Utilisez v = d divisé par τ (célérité = distance divisée par retard) et isolez la grandeur demandée.' };
}
export function tirageLambda(R = Math.random) {
  const m = MILIEUX[Math.floor(R() * 3)], f = [200, 400, 500, 1000, 2000, 40000][Math.floor(R() * 6)];
  return { mil: m.id, f, rep: '' };
}
export const attenduLambda = q => lambda(milieu(q.mil).c, q.f);
export function diagLambda(q, x) {
  const v = attenduLambda(q), c = milieu(q.mil).c;
  if (!Number.isFinite(x) || x <= 0) return { ok: false, msg: 'Entrez une longueur d’onde positive en m.' };
  if (Math.abs(x - v) <= 0.03 * v) return { ok: true, msg: `✓ λ = ${nbf(c, 0)} divisé par ${q.f} = ${nbf(v, v < 0.1 ? 4 : 3)} m.` };
  if (Math.abs(x - c * q.f) <= 0.03 * c * q.f) return { ok: false, msg: 'λ = v × T = v divisé par f : on divise par la fréquence.' };
  if (Math.abs(x - q.f / c) <= 0.03 * q.f / c) return { ok: false, msg: 'Fraction renversée : λ = v divisé par f.' };
  if (Math.abs(x * 1000 - v) <= 0.03 * v || Math.abs(x / 1000 - v) <= 0.03 * v) return { ok: false, msg: 'Vérifiez l’unité : la longueur d’onde est demandée en mètres.' };
  return { ok: false, msg: 'λ = v divisé par f, avec v la célérité dans le milieu et f en Hz.' };
}
