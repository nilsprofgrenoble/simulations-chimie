// Modèle de la simulation 502 « L’énergie d’un ressort » (première STI2D, Énergie mécanique).
// Capacités : force élastique ; énergie potentielle élastique ; échanges avec l’énergie cinétique ; conservation et non-conservation de l’énergie mécanique ; mesure d’une vitesse au capteur.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const D = 0.5;         // m, distance du départ au capteur
export const DRAPEAU = 0.05;  // m, largeur du drapeau qui coupe le faisceau
export const force = (k, x) => k * x;
export const epe = (k, x) => k * x * x / 2;
export const ec = (m, v) => m * v * v / 2;
// Au capteur : Ec = Epe de départ − travail perdu par frottement (f·D). Zéro si le chariot s’arrête avant.
export const ecCapteur = (k, x, f = 0) => Math.max(0, epe(k, x) - f * D);
export const vCapteur = (k, x, m, f = 0) => Math.sqrt(2 * ecCapteur(k, x, f) / m);
export const duree = v => (v > 0 ? DRAPEAU / v : null);   // s
export const vitesse = dt => DRAPEAU / dt;
// Mouvement : positions toutes les millisecondes (s en m depuis le départ, v en m/s)
export function trajet(k, x, m, f = 0, fin = D + 0.12) {
  const pts = [{ s: 0, v: 0 }]; let s = 0, v = 0; const h = 0.001;
  for (let i = 0; i < 4000 && s < fin; i++) {
    const F = s < x ? k * (x - s) : 0;
    v += (F - f) / m * h;
    if (v <= 0) { if (i > 0) break; v = 0; break; }
    s += v * h; pts.push({ s, v });
  }
  return pts;
}
// Répartition de l’énergie quand le chariot a avancé de s
export function bilan(k, x, m, f, s, v) {
  const reste = s < x ? epe(k, x - s) : 0, cin = ec(m, v);
  return { epe: reste, ec: cin, perdue: Math.max(0, epe(k, x) - reste - cin) };
}

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'force') { const k = choisir([50, 100, 250, 400, 800], rnd), x = choisir([0.02, 0.04, 0.05, 0.08, 0.12], rnd); d = { genre, k, x, vrai: force(k, x) }; }
    else if (genre === 'epe') { const k = choisir([100, 200, 300, 500, 800], rnd), x = choisir([0.02, 0.05, 0.08, 0.1, 0.15], rnd); d = { genre, k, x, vrai: epe(k, x) }; }
    else if (genre === 'vitesse') { const dt = choisir([0.01, 0.016, 0.02, 0.025, 0.04, 0.05], rnd); d = { genre, dt, vrai: vitesse(dt) }; }
    else { const m = choisir([0.1, 0.2, 0.25, 0.5], rnd), e = choisir([0.25, 0.4, 0.8, 1, 1.6], rnd); d = { genre: 'lancer', m, e, vrai: Math.sqrt(2 * e / m) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
