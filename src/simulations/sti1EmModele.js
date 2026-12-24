// Sim 493 (1re STI2D) : ondes électromagnétiques. Modèle pur, testé par sti1EmModele.test.mjs.
// Capacités (BO, 1re STI2D, « Ondes électromagnétiques ») : ordonner les domaines en fréquence et en longueur d'onde dans le vide ;
// longueurs d'onde visibles ; célérité dans le vide ; caractéristiques du rayonnement de sources courantes ; laser (longueur d'onde,
// puissance, directivité) ; risques et précautions. Les limites exactes des domaines ne sont pas exigibles.
export const NB = '\u00a0';
export const C = 3.0e8;                       // m/s, dans le vide
export const VISIBLE = [400e-9, 800e-9];      // m, valeurs usuelles
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const puissance10 = n => `10${String(n).split('').map(c => SUP[c] ?? c).join('')}`;
export const nbf = (v, d) => (d === undefined ? String(Number(v.toPrecision(6))) : Number(v).toFixed(d)).replace('.', ',');
export function sci(x, cs = 2) { const [m, e] = Number(x).toExponential(cs - 1).split('e'); return `${m.replace('.', ',')}${NB}×${NB}${puissance10(Number(e))}`; }

export const lambda = f => C / f;             // m
export const frequence = l => C / l;          // Hz
export const tache = (d, mrad) => d * mrad / 1000;   // diamètre de la tache (m) à la distance d (m), divergence en mrad

// Domaines, de la plus basse à la plus haute fréquence. lmin, lmax en mètres (bornes approximatives).
export const DOMAINES = [
  { id: 'radio', nom: 'ondes radio', court: 'radio', lmin: 1e-3, lmax: 1e5, c: '#0369a1', usage: 'radio, Wi-Fi, téléphone, four à micro-ondes, radar', risque: 'aux fortes puissances : échauffement des tissus' },
  { id: 'ir', nom: 'infrarouge', court: 'IR', lmin: VISIBLE[1], lmax: 1e-3, c: '#b91c1c', usage: 'télécommande, caméra thermique, fibre optique', risque: 'à forte intensité : brûlure de la peau et de l’œil' },
  { id: 'visible', nom: 'lumière visible', court: 'visible', lmin: VISIBLE[0], lmax: VISIBLE[1], c: '#15803d', usage: 'éclairage, écrans, pointeurs', risque: 'éblouissement, rétine avec une source intense ou un laser' },
  { id: 'uv', nom: 'ultraviolet', court: 'UV', lmin: 1e-8, lmax: VISIBLE[0], c: '#6d28d9', usage: 'contrôle des billets, désinfection, bronzage', risque: 'coups de soleil, lésions de l’œil, cancer de la peau' },
  { id: 'x', nom: 'rayons X', court: 'X', lmin: 1e-11, lmax: 1e-8, c: '#475569', usage: 'radiographie, contrôle des bagages', risque: 'abîme les cellules : dose limitée et blindage' },
  { id: 'gamma', nom: 'rayons gamma', court: 'gamma', lmin: 1e-15, lmax: 1e-11, c: '#0f172a', usage: 'imagerie médicale, stérilisation', risque: 'très pénétrants : blindage et distance' },
];
export const domaineDe = l => DOMAINES.find(d => l >= d.lmin && l < d.lmax) || null;

export function longueurTexte(l, cs = 3) {
  const U = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm']];
  const [k, u] = U.find(([v]) => l >= v * 0.9995) || U[U.length - 1];
  return `${nbf(Number((l / k).toPrecision(cs)))}${NB}${u}`;
}
export function freqTexte(f, cs = 3) {
  if (f >= 1e15) return `${sci(f, Math.min(cs, 2))}${NB}Hz`;
  const U = [[1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];
  const [k, u] = U.find(([v]) => f >= v * 0.9995) || U[U.length - 1];
  return `${nbf(Number((f / k).toPrecision(cs)))}${NB}${u}`;
}

// Couleur approximative d'une longueur d'onde en nm (les invisibles sont grisées)
export function couleur(nm) {
  if (nm < 400) return '#8b5cf6';
  if (nm > 800) return '#9f1239';
  const P = [[400, 280], [450, 240], [490, 200], [530, 120], [575, 60], [595, 35], [630, 5], [800, 0]];
  let i = 1; while (P[i][0] < nm) i++;
  const [a, ha] = P[i - 1], [b, hb] = P[i];
  return `hsl(${Math.round(ha + (hb - ha) * (nm - a) / (b - a))}, 90%, 48%)`;
}
export const visible = nm => nm >= 400 && nm <= 800;

// Corps chauffé : loi du rayonnement (seulement pour dessiner l'allure), T en kelvins, nm en nanomètres
export const planck = (nm, T) => { const l = nm * 1e-9; return 1 / (l ** 5 * (Math.exp(0.014388 / (l * T)) - 1)); };
export const picCorps = T => 2.898e-3 / T * 1e9;   // nm

export const NM_MIN = 200, NM_MAX = 1600;
const gauss = (nm, m, s) => Math.exp(-((nm - m) ** 2) / (2 * s * s));
// Sources d'usage courant. spectre(nm) : allure relative (maximum proche de 1)
const normer = T => { const p = planck(Math.min(NM_MAX, Math.max(NM_MIN, picCorps(T))), T); return nm => planck(nm, T) / p; };
const raies = liste => nm => liste.reduce((s, [m, a]) => s + a * gauss(nm, m, 4), 0);
export const SOURCES = {
  soleil: { nom: 'le Soleil', genre: 'continu', spectre: normer(5800), info: 'Spectre continu, du proche ultraviolet à l’infrarouge.' },
  filament: { nom: 'une lampe à filament', genre: 'continu', spectre: normer(2700), info: 'Corps chauffé : spectre continu, surtout dans l’infrarouge.' },
  ledBlanche: { nom: 'une DEL blanche', genre: 'large', spectre: nm => Math.max(0.95 * gauss(nm, 450, 12), 0.75 * gauss(nm, 570, 55)), info: 'Un pic bleu et une large bande jaune : pas d’ultraviolet ni d’infrarouge.' },
  ledRouge: { nom: 'une DEL rouge', genre: 'bande', spectre: nm => gauss(nm, 630, 11), info: 'Une bande étroite, d’une seule couleur.' },
  laser: { nom: 'un laser rouge', genre: 'raie', spectre: raies([[635, 1]]), info: 'Une seule longueur d’onde, dans un faisceau très étroit.' },
  spectrale: { nom: 'une lampe spectrale à vapeur de mercure', genre: 'raies', spectre: raies([[254, 0.55], [365, 0.45], [405, 0.4], [436, 0.7], [546, 1], [578, 0.5]]), info: 'Des raies isolées, propres au gaz de la lampe.' },
  uv: { nom: 'une lampe UV', genre: 'bande', spectre: nm => gauss(nm, 365, 9), info: 'Surtout de l’ultraviolet, invisible et dangereux pour les yeux.' },
};
// Part de la courbe (surface) dans l'ultraviolet, le visible et l'infrarouge entre NM_MIN et NM_MAX
export function parts(sp) {
  let u = 0, v = 0, i = 0;
  for (let nm = NM_MIN; nm <= NM_MAX; nm += 2) { const y = sp(nm); if (nm < 400) u += y; else if (nm <= 800) v += y; else i += y; }
  const t = u + v + i || 1;
  return { uv: u / t, visible: v / t, ir: i / t };
}

// ── Défis ──
const tire = (l, prev) => { let x; do x = l[Math.floor(Math.random() * l.length)]; while (l.length > 1 && x === prev); return x; };
// Longueurs d'onde bien à l'intérieur de chaque domaine
export const EXEMPLES_DOMAINE = [
  [3, 'radio'], [0.12, 'radio'], [300, 'radio'], [1e-5, 'ir'], [1.5e-6, 'ir'], [9.4e-7, 'ir'], [5.3e-7, 'visible'], [6.3e-7, 'visible'], [4.5e-7, 'visible'],
  [2.5e-7, 'uv'], [1e-7, 'uv'], [1e-10, 'x'], [2e-10, 'x'], [1e-12, 'gamma'], [2e-12, 'gamma'],
];
export function tirageDefi(genre, prev) {
  if (genre === 'calc') {
    const q = tire(['l', 'f']);
    if (q === 'l') { const [f, u] = tire([[90, 'MHz'], [100, 'MHz'], [600, 'MHz'], [900, 'MHz'], [2.4, 'GHz'], [5, 'GHz'], [10, 'GHz']]); const F = f * (u === 'MHz' ? 1e6 : 1e9); return { genre, q, v: f, u, vrai: lambda(F) * 100, unite: 'cm' }; }
    const l = tire([450, 500, 600, 750, 1500]); return { genre, q, v: l, u: 'nm', vrai: frequence(l * 1e-9) / 1e14, unite: '×10¹⁴ Hz' };
  }
  if (genre === 'domaine') { const [l, d] = tire(EXEMPLES_DOMAINE, prev && prev.ex); return { genre, ex: EXEMPLES_DOMAINE.find(e => e[0] === l), l, vrai: d }; }
  if (genre === 'source') { const k = tire(['soleil', 'filament', 'ledBlanche', 'spectrale', 'laser', 'uv'], prev && prev.k); return { genre, k, vrai: k }; }
  const d = tire([10, 20, 50, 100, 200]), th = tire([0.5, 1, 1.5, 2]);
  return { genre: 'laser', d, th, vrai: tache(d, th) * 100 };
}
