// Sim 482 « Ondes électromagnétiques : longueur d'onde, domaines et taille d'une antenne » (Tle STI2D, chapitre « Ondes électromagnétiques »).
// Capacités (BO, annexe 3) : positionner les domaines fréquentiels des ondes utilisées en communication sur une échelle de fréquence ou de longueur d'onde, à partir de données
// fournies ; associer qualitativement la transmission d'informations différentes dans un même milieu à une transposition fréquentielle ; relier le domaine de fréquence exploité
// à la dimension des antennes ; transmission par infrarouge, onde radio, fibre optique. Repères : la structure de l'onde électromagnétique n'est pas introduite ; λ = c/f vient de première.
// Bandes : ANFR, table des appareils de faible portée (433,05 à 434,79 MHz ; 868 à 868,6 MHz ; 2400 à 2483,5 MHz) ; FM 87,5 à 108 MHz ; DAB+ 174 à 230 MHz ; télévision 470 à 694 MHz ; 5G 3490 à 3800 MHz.
// Pylône d'Allouis : 350 m, 162 kHz (en.wikipedia.org/wiki/Allouis_longwave_transmitter).
// Réception d'une tige verticale (modèle de tige fine, courant sinusoïdal) : résistance 36,5 tan²(kl/2) ohms, réactance −Z0 / tan(kl), récepteur adapté à 36,5 ohms.
//   Résonance exacte au quart d'onde ; une vraie tige, plus épaisse, se coupe quelques pour cent plus court.
export const NB = '\u00a0', C0 = 3e8;
export const nbf = (v, d = 2) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
// Écrit v avec n chiffres significatifs, sans notation scientifique
export const sig = (v, n = 3) => { if (!(v > 0)) return '0'; const e = Math.floor(Math.log10(v) + 1e-9), a = Number(v.toPrecision(n)); return nbf(a, Math.max(0, n - 1 - e)); };
const U_LONG = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']], U_FREQ = [[1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];
const avec = (v, t, n) => { const [k, u] = t.find(([q]) => v >= q * 0.9995) || t[t.length - 1]; return `${sig(v / k, n)}${NB}${u}`; };
export const longueur = (m, n = 3) => avec(m, U_LONG, n), freq = (f, n = 3) => avec(f, U_FREQ, n);
export const enCm = m => { const v = Math.round(m * 1000) / 10; return `${nbf(v, Number.isInteger(v) && v >= 10 ? 0 : 1)}${NB}cm`; };

export const lambda = f => C0 / f, quart = f => C0 / f / 4, demi = f => C0 / f / 2;

// Services radio (f : fréquence de travail ; bande : limites, en Hz)
export const SERVICES = {
  fm: { nom: 'radio FM', objet: 'un poste de radio FM', f: 100e6, bande: [87.5e6, 108e6], c: '#c2410c' },
  dab: { nom: 'radio DAB+', objet: 'un poste de radio numérique DAB+', f: 200e6, bande: [174e6, 230e6], c: '#a16207' },
  sonde: { nom: 'sonde météo', objet: 'l’écran de la station météo', f: 434e6, bande: [433.05e6, 434.79e6], c: '#15803d' },
  tnt: { nom: 'télévision', objet: 'un téléviseur (TNT)', f: 600e6, bande: [470e6, 694e6], c: '#6d28d9' },
  objet: { nom: 'alarme', objet: 'une alarme de maison', f: 868e6, bande: [868e6, 868.6e6], c: '#be185d' },
  wifi: { nom: 'Wi-Fi', objet: 'une box Wi-Fi', f: 2400e6, bande: [2400e6, 2483.5e6], c: '#0369a1' },
  '5g': { nom: '5G', objet: 'un téléphone en 5G', f: 3500e6, bande: [3490e6, 3800e6], c: '#0f766e' },
};
export const ORDRE = Object.keys(SERVICES);

// Signal reçu, de 0 à 1 (1 : le meilleur possible), par une tige de longueur l ; amplitude, pas puissance. Valable jusqu'à la demi-onde.
const R0 = 36.5, Z0 = 300;
export function reception(l, f) {
  const x = l / lambda(f); if (!(x > 0)) return 0; if (x >= 0.5) return x < 0.5 + 1e-9 ? 0 : null;
  const k = 2 * Math.PI * x, R = R0 * Math.tan(k / 2) ** 2, X = -Z0 / Math.tan(k);
  return Math.sqrt(4 * R * R0 / ((R + R0) ** 2 + X * X));
}
export const etatAntenne = (l, f) => { const n = reception(l, f), x = l / lambda(f); return { n, x, etat: n === null ? 'hors' : n >= 0.9 ? 'accord' : x < 0.25 ? 'courte' : 'longue' }; };

// Position sur une échelle logarithmique (0 à 1)
export const logPos = (f, a, b) => Math.log(f / a) / Math.log(b / a), logInv = (u, a, b) => a * (b / a) ** u;
export const DOMAINES = [
  { id: 'radio', nom: 'ondes radio', f0: 1e5, f1: 3e11, c: '#93c5fd' }, { id: 'ir', nom: 'infrarouge', f0: 3e11, f1: 3.75e14, c: '#fca5a5' },
  { id: 'vis', nom: 'visible', f0: 3.75e14, f1: 7.5e14, c: 'arc' }, { id: 'uv', nom: 'UV', f0: 7.5e14, f1: 1e16, c: '#d8b4fe' },
];
export const domaine = f => DOMAINES.find(d => f >= d.f0 && f < d.f1) || null;

// ── Transposition : deux programmes, chacun autour de sa porteuse ; largeur occupée d'une station (MHz)
export const LARGEUR = 0.2;
export const melange = (a, b, l = LARGEUR) => Math.abs(a - b) < l - 1e-9;

// ── Défis ──
const tire = (t, r) => t[Math.floor(r() * t.length) % t.length];
export const OBJETS = [
  { le: 'un micro sans fil de scène', f: 520e6 }, { le: 'une radio de bateau (VHF)', f: 156e6 }, { le: 'un talkie-walkie de chantier', f: 446e6 }, { le: 'une télécommande de portail', f: 868e6 },
  { le: 'un drone de loisir', f: 2400e6 }, { le: 'un transpondeur d’avion', f: 1090e6 }, { le: 'une radio amateur', f: 145e6 }, { le: 'une radio DAB+', f: 225e6 }, { le: 'un avion de ligne (radio de bord)', f: 120e6 },
];
export function tirageDefi(genre, avant, r = Math.random) {
  let d;
  for (let i = 0; i < 40; i++) {
    if (genre === 'antenne') { const o = tire(OBJETS, r), type = tire(['quart', 'demi'], r); d = { genre, ...o, type, vrai: Number((100 * (type === 'quart' ? quart(o.f) : demi(o.f))).toPrecision(3)) }; }
    else if (genre === 'service') { const id = tire(['fm', 'dab', 'tnt', 'wifi', '5g'], r), [a, b] = SERVICES[id].bande, f = a + (b - a) * (0.25 + 0.5 * r()); d = { genre, id, lam: Number(lambda(f).toPrecision(3)) }; }
    else {
      const base = tire([90, 94, 98, 102], r), pos = [0.4, 1.0, 1.4, 2.0, 2.4].map(x => Number((base + x + tire([0, 0.1], r)).toFixed(1)));
      const sans = tire([1, 2, 3], r), occ = pos.filter((_, k) => k !== sans), libres = []; for (let k = 0; k <= 30; k++) { const f = Number((base + k / 10).toFixed(1)); if (f >= base + 0.1 && f <= base + 2.9 && occ.every(o => !melange(o, f))) libres.push(f); }
      d = { genre, base, occ, libres, dep: occ[1] };
    }
    if (!avant || avant.genre !== genre || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return d;
}
