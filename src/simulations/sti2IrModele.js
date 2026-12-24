// Modèle de la simulation 516 « TP : transmettre un message par infrarouge, radio ou fibre optique » (terminale STI2D).
// Capacités : mettre en œuvre une transmission d’informations par infrarouge ou onde radio ; par fibre optique.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const SUPPORTS = ['infrarouge', 'radio', 'fibre'];
export const OBSTACLES = ['aucun', 'carton', 'mur', 'fibre pliée'];
export const DISTANCES = [1, 3, 10, 50];                               // m
export const SEUIL = 20;                                                // % : en dessous, le message est perdu (valeurs inventées)
export function niveau(support, obstacle = 'aucun', dist = 1) {
  if (support === 'fibre') return obstacle === 'fibre pliée' ? 8 : Math.round(100 - dist * 0.1);
  if (support === 'infrarouge') return obstacle === 'carton' || obstacle === 'mur' ? 0 : Math.round(Math.min(100, 300 / (dist * dist + 2)));
  const att = obstacle === 'mur' ? 0.5 : obstacle === 'carton' ? 0.9 : 1;
  return Math.round(Math.min(100, 100 / (1 + 0.04 * (dist - 1))) * att);
}
export const MESSAGE = '1011';
export const recu = (s, o, d) => (niveau(s, o, d) >= SEUIL ? MESSAGE : '— — — —');
export const duree = (bits, debit) => bits / debit;
const C = 3e8;
export const lambda = fMHz => C / (fMHz * 1e6);
const SCENARIOS = [
  ['La télécommande d’un téléviseur, dans la même pièce et sans obstacle.', 'infrarouge'],
  ['Un portail commandé depuis une voiture, à travers une haie.', 'radio'],
  ['Une liaison à très haut débit entre deux villes.', 'fibre'],
  ['Des écouteurs sans fil dans la poche.', 'radio'],
  ['Une liaison qui ne doit pas subir les parasites électromagnétiques d’un atelier.', 'fibre'],
  ['Un capteur de température dans le jardin, à travers un mur.', 'radio'],
  ['Un appareil qui lit un code entre deux boîtiers face à face, sans onde qui sorte de la pièce.', 'infrarouge'],
];
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'support') { const [t, v] = choisir(SCENARIOS, rnd); d = { genre, t, vrai: v }; }
    else if (genre === 'duree') { const bits = choisir([2000, 8000, 16000, 40000], rnd), debit = choisir([1000, 2000, 4000, 8000], rnd); d = { genre, bits, debit, vrai: bits / debit }; }
    else if (genre === 'bits') { const debit = choisir([1200, 2400, 9600], rnd), t = choisir([2, 5, 10], rnd); d = { genre, debit, t, vrai: debit * t }; }
    else { const f = choisir([100, 150, 300, 433, 600, 900], rnd); d = { genre: 'lambda', f, vrai: lambda(f) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
