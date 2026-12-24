// Modèle de la simulation 504 « TP : le pouvoir calorifique d’un combustible » (première STI2D).
// Capacités : mettre en œuvre une expérience pour déterminer le pouvoir calorifique ; comparer des combustibles ; dangers des combustions.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace('-', '−');
export const fixe = (x, d) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const C_EAU = 4180;   // J·kg⁻¹·°C⁻¹
// pc : valeur de référence en kJ/kg ; debit : masse brûlée en g par seconde ; m0 : masse du brûleur plein en g
export const COMBUSTIBLES = {
  ethanol: { nom: 'éthanol', brûleur: 'lampe à alcool', pc: 26800, debit: 0.0100, m0: 152.40 },
  paraffine: { nom: 'paraffine', brûleur: 'bougie', pc: 45000, debit: 0.0030, m0: 38.60 },
  butane: { nom: 'butane', brûleur: 'briquet à gaz', pc: 45700, debit: 0.0070, m0: 21.80 },
};
// Fraction de l’énergie libérée reçue par l’eau
export const MONTAGES = { nu: { nom: 'sans protection', eta: 0.40 }, paravent: { nom: 'avec paravent', eta: 0.55 }, couvercle: { nom: 'paravent et couvercle', eta: 0.65 } };
export const THETA0 = 19.0;
export const theta = (comb, montage, meau, mb, t0 = THETA0) => Math.min(100, t0 + MONTAGES[montage].eta * COMBUSTIBLES[comb].pc * mb / (meau * C_EAU));   // meau kg, mb g
export const chaleur = (meau, dt) => meau * C_EAU * dt;          // J
export const pcMesure = (q, mb) => q / mb;                       // J par g = kJ/kg
export const rendement = (pc, comb) => pc / COMBUSTIBLES[comb].pc;
// Une mesure : ce que lisent la balance (0,01 g) et le thermomètre (0,1 °C), avec leur petite dispersion
export function mesure(comb, montage, meau, mb, rnd = Math.random) {
  const m1 = COMBUSTIBLES[comb].m0, m2 = Math.round((m1 - mb + (rnd() - 0.5) * 0.02) * 100) / 100;
  const t2 = Math.round((theta(comb, montage, meau, mb) + (rnd() - 0.5) * 0.6) * 10) / 10;
  const dm = Math.round((m1 - m2) * 100) / 100, dt = Math.round((t2 - THETA0) * 10) / 10;
  if (dm <= 0 || dt <= 0) return null;
  return { comb, montage, meau, m1, m2, t2, dm, dt, pc: pcMesure(chaleur(meau, dt), dm) };
}
export const moyenne = l => l.reduce((s, x) => s + x, 0) / l.length;

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'masse') { const m1 = choisir([148.62, 151.35, 160.08, 155.9], rnd), dm = choisir([0.64, 0.87, 1.12, 1.35, 1.58], rnd); d = { genre, m1, m2: Math.round((m1 - dm) * 100) / 100, vrai: dm }; }
    else if (genre === 'chaleur') { const meau = choisir([0.1, 0.15, 0.2, 0.25, 0.3], rnd), dt = choisir([12, 15, 18, 22, 25, 30], rnd); d = { genre, meau, dt, vrai: chaleur(meau, dt) }; }
    else if (genre === 'pc') { const q = choisir([12, 16, 20, 24, 30], rnd), mb = choisir([0.8, 1, 1.25, 1.5, 2], rnd); d = { genre, q, mb, vrai: q / mb * 1000 }; }
    else { const q = choisir([20, 40, 50, 80, 100], rnd), pc = choisir([26800, 45000, 45700], rnd); d = { genre: 'besoin', q, pc, vrai: q / pc * 1000 }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
