// Modèle de la simulation 68 « Circuits électriques : intensité et tension » (2GT), pur et testé par node.
//  Générateur idéal réglable (tension U_G), deux dipôles en série ou en dérivation, fils et appareils de mesure parfaits, régime continu.
//  Lampe à filament « 6 V ; I0 » : I = I0 × (U/6)^(1/1,72) (sa caractéristique n'est pas une droite : voir elecModele.js). Résistor : I = U/R.
//  Unités internes : volts, milliampères.
export const NB = '\u00a0';
export const nbf = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d).replace('.', ',').replace('-', '−') : '—');
const EXPO = 1.72;

export const DIPOLES = {
  l100: { type: 'lampe', i0: 100, nom: 'petite lampe (6 V ; 100 mA)', court: 'petite lampe' },
  l200: { type: 'lampe', i0: 200, nom: 'lampe moyenne (6 V ; 200 mA)', court: 'lampe moyenne' },
  l300: { type: 'lampe', i0: 300, nom: 'grosse lampe (6 V ; 300 mA)', court: 'grosse lampe' },
  r47: { type: 'resistor', R: 47, nom: 'résistor de 47 Ω', court: 'résistor 47 Ω' },
  r100: { type: 'resistor', R: 100, nom: 'résistor de 100 Ω', court: 'résistor 100 Ω' },
};
export const UG_MIN = 1, UG_MAX = 6, UG_PAS = 0.5;
export const borneUG = u => Math.min(UG_MAX, Math.max(UG_MIN, Math.round(u / UG_PAS) * UG_PAS));

// Intensité (mA) traversant un dipôle soumis à la tension U (V), et réciproque
export const courant = (d, U) => { const D = DIPOLES[d]; return D.type === 'lampe' ? D.i0 * Math.pow(Math.max(U, 0) / 6, 1 / EXPO) : (1000 * U) / D.R; };
export const tension = (d, I) => { const D = DIPOLES[d]; return D.type === 'lampe' ? 6 * Math.pow(Math.max(I, 0) / D.i0, EXPO) : (D.R * I) / 1000; };

const a2 = x => Math.round(x * 100) / 100;
// État du circuit : intensités entières (mA) et tensions au centième, arrondies de façon que les deux lois restent exactes à l'affichage.
//  dev1, dev2 : dipôle retiré de son support (branche ouverte). vM : potentiel du point milieu en série (null si le point est isolé des deux côtés).
export function etat({ circuit, ug, d1, d2, dev1 = false, dev2 = false }) {
  if (circuit === 'derivation') {
    const I1 = dev1 ? 0 : Math.round(courant(d1, ug)), I2 = dev2 ? 0 : Math.round(courant(d2, ug));
    return { I: I1 + I2, I1, I2, U1: ug, U2: ug, vM: null };
  }
  if (dev1 || dev2) {
    const vM = dev1 && dev2 ? null : dev1 ? 0 : ug;
    return { I: 0, I1: 0, I2: 0, U1: vM === null ? 0 : ug - vM, U2: vM === null ? 0 : vM, vM };
  }
  let a = 0, b = 1000;
  for (let k = 0; k < 60; k++) { const i = (a + b) / 2; if (tension(d1, i) + tension(d2, i) > ug) b = i; else a = i; }
  const I = Math.round(a), U1 = a2(tension(d1, a)), U2 = a2(ug - U1);
  return { I, I1: I, I2: I, U1, U2, vM: U2 };
}
// Éclat d'une lampe, de 0 à 1 (puissance reçue comparée à sa puissance nominale)
export function eclat(d, U, I) { const D = DIPOLES[d]; return D.type !== 'lampe' ? 0 : Math.min(1, Math.pow(Math.max(0, U * I) / (6 * D.i0), 0.75)); }

// Tension lue par un voltmètre : borne V sur le point « rouge », borne COM sur le point « noir ». Réseaux : P (borne +), M (milieu), N (borne −).
export function lireVolt(s, ug, rouge, noir) {
  const v = { P: ug, N: 0, M: s.vM };
  if (rouge === noir || v[rouge] === null || v[noir] === null) return 0;
  return a2(v[rouge] - v[noir]);
}

// ---------- défis ----------
const alea = (l, rnd) => l[Math.floor(rnd() * l.length)];
export const PREVOIR = [
  { q: 'En série, on dévisse la lampe L₂. L’intensité du courant qui traverse L₁…', av: { circuit: 'serie' }, ap: { dev2: true }, vrai: 'nul', expl: 'La boucle est ouverte : plus aucun courant ne circule, L₁ s’éteint aussi.' },
  { q: 'En dérivation, on dévisse la lampe L₂. L’intensité I₁ dans la branche de L₁…', av: { circuit: 'derivation' }, ap: { dev2: true }, vrai: 'meme', expl: 'La lampe L₁ reste soumise à la tension du générateur : I₁ ne change pas.' },
  { q: 'En dérivation, on dévisse la lampe L₂. L’intensité I fournie par le générateur…', av: { circuit: 'derivation' }, ap: { dev2: true }, vrai: 'moins', expl: 'I = I₁ + I₂ et I₂ devient nulle : I diminue, il ne reste que I₁.' },
  { q: 'En dérivation, L₂ était dévissée ; on la revisse. L’intensité I fournie par le générateur…', av: { circuit: 'derivation', dev2: true }, ap: { dev2: false }, vrai: 'plus', expl: 'Une branche de plus reçoit du courant : I = I₁ + I₂ augmente.' },
  { q: 'En série, on augmente la tension du générateur. L’intensité I dans la boucle…', av: { circuit: 'serie', ug: 3 }, ap: { ug: 6 }, vrai: 'plus', expl: 'Une tension plus grande fait circuler un courant plus intense : les deux lampes brillent davantage.' },
  { q: 'En dérivation, on remplace la petite lampe L₂ par une grosse lampe, qui laisse passer plus de courant. L’intensité I₁ dans la branche de L₁…', av: { circuit: 'derivation', d2: 'l100' }, ap: { d2: 'l300' }, vrai: 'meme', expl: 'La tension aux bornes de L₁ est toujours celle du générateur : I₁ ne change pas. C’est I qui augmente.' },
];
const BASE = { circuit: 'serie', ug: 6, d1: 'l100', d2: 'l100', dev1: false, dev2: false };
export function tirageDefi(genre, rnd = Math.random, precedent = null) {
  if (genre === 'prevoir') {
    const l = PREVOIR.filter(x => !precedent || x.q !== precedent), p = alea(l, rnd);
    return { genre, ...p, avant: { ...BASE, ...p.av }, apres: { ...BASE, ...p.av, ...p.ap } };
  }
  const paires = [['l100', 'l200'], ['l100', 'l300'], ['l200', 'l300'], ['l200', 'l100'], ['l300', 'l200'], ['r47', 'l100'], ['l200', 'r47'], ['r100', 'l200']];
  for (;;) {
    const [d1, d2] = alea(paires, rnd);
    if (genre === 'tensions') {
      const c = { ...BASE, ug: alea([3, 4, 4.5, 5, 6], rnd), d1, d2 }, s = etat(c), U1 = Math.round(s.U1 * 10) / 10, U2 = Math.round((c.ug - U1) * 10) / 10;
      if (U1 < 0.4 || U2 < 0.4 || Math.abs(U1 - U2) < 0.3) continue;
      return { genre, c, U1, vrai: U2, unite: 'V', tol: 0.02 };
    }
    const c = { ...BASE, circuit: 'derivation', ug: alea([3, 4, 4.5, 5, 6], rnd), d1, d2 }, s = etat(c);
    if (Math.abs(s.I1 - s.I2) < 12) continue;
    return { genre, c, I: s.I, I1: s.I1, vrai: s.I2, unite: 'mA', tol: 0.02 };
  }
}
