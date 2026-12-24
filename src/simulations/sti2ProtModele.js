// Modèle de la simulation 498 « Protéger les personnes et le matériel » (terminale STI2D, Énergie électrique).
// Capacités : seuils de dangerosité du courant ; protections des individus (isolation, très basse tension, différentiel)
// et des matériels (fusible, disjoncteur). Seuils : INRS, « Accidents d'origine électrique », courant alternatif.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d });
export const SEUILS = [[0.5, 'perception'], [5, 'secousse'], [10, 'on ne peut plus lâcher prise'], [25, 'muscles respiratoires bloqués'], [40, 'fibrillation du cœur (après 5 s)']];
export const effet = mA => { let e = 'rien de perceptible'; for (const [s, n] of SEUILS) if (mA >= s) e = n; return e; };
export const SENSIBILITE = 30;      // mA, différentiel d'une installation domestique
export const CALIBRE = 16;          // A, circuit de prises
export const APPAREILS = { lampe: { nom: 'lampe', I: 0.3 }, ordi: { nom: 'ordinateur', I: 0.5 }, bouilloire: { nom: 'bouilloire', I: 10 }, radiateur: { nom: 'radiateur', I: 8.7 } };
export const courant = l => l.reduce((s, k) => s + APPAREILS[k].I, 0);
// Ce qui coupe : une fuite au-delà de la sensibilité fait déclencher le différentiel ; un courant au-delà du calibre, le disjoncteur.
export function coupure(liste, fuite = 0) {
  if (fuite >= SENSIBILITE) return 'differentiel';
  if (courant(liste) > CALIBRE) return 'disjoncteur';
  return null;
}
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'total') { const I1 = choisir([2, 4.5, 6, 8.7], rnd), I2 = choisir([3, 5.5, 10], rnd); d = { genre, I1, I2, vrai: Math.round((I1 + I2) * 10) / 10 }; }
    else if (genre === 'fuite') { const retour = choisir([2.5, 4, 8.7, 10], rnd), f = choisir([10, 20, 40, 60, 100], rnd); d = { genre, aller: Math.round((retour + f / 1000) * 1000) / 1000, retour, vrai: f }; }
    else if (genre === 'qui') { const liste = choisir([['lampe', 'ordi'], ['bouilloire', 'radiateur'], ['lampe', 'bouilloire'], ['radiateur', 'bouilloire', 'lampe']], rnd), f = choisir([0, 0, 40, 100], rnd); d = { genre, liste, fuite: f, vrai: coupure(liste, f) || 'rien' }; }
    else { const x = choisir([0.8, 7, 15, 30, 45], rnd); d = { genre: 'seuil', mA: x, vrai: effet(x) }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
