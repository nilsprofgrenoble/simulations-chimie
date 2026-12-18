// ====================================================
//  Modèle de la simulation 454 « Essais mécaniques : choc, abrasion, pliage, emboutissage, texture » (BTS Métiers de la chimie, Formulation).
//  Référentiel (« Résistance mécanique », texte exact) : « Mettre en œuvre différents tests relatifs aux contraintes mécaniques
//  (choc, abrasion sèche et humide, pliage, emboutissage). » ; « Mettre en œuvre une méthode de contrôle de la texture. »
//  MODÈLE ILLUSTRATIF, valeurs FICTIVES (ordres de grandeur) :
//   • un film de peinture ou de vernis est décrit par son allongement à la rupture εR (ductilité du film, sim 449),
//     sa perte de masse à l’abrasion Taber (mg pour 1 000 cycles) et sa perte d’épaisseur au frottement humide (µm pour 200 cycles) ;
//   • pliage sur mandrin cylindrique de diamètre D : déformation de la face extérieure du film ε ≈ e / (D + e), e = épaisseur de la tôle ;
//     le film fissure si ε > εR ;
//   • emboutissage (bille de rayon R) : déformation du film ε ≈ ½ (d / R)² pour une profondeur d ; première fissure si ε > εR ;
//     la tôle d’acier elle-même se déchire vers 11 mm ;
//   • choc par chute de masse : énergie E = m × g × h ; déformation du film au bord de l’empreinte proportionnelle à E,
//     deux fois plus grande en choc inversé (film sur la face bombée, étiré) qu’en choc direct ;
//   • texture : sonde cylindrique qui pénètre de 10 mm à vitesse constante puis remonte ; fermeté = force maximale,
//     adhésivité = force négative la plus grande au retrait ; la fermeté diminue quand la température monte.
// ====================================================
export const NB = '\u00a0';
export const G = 9.81;               // intensité de la pesanteur (N/kg)
export const E_TOLE = 0.3;           // épaisseur de la tôle d’essai (mm)
export const R_BILLE = 10;           // rayon de la bille d’emboutissage (mm)
export const D_RUPT_TOLE = 11;       // profondeur où la tôle se déchire (mm)
export const K_CHOC = 0.03;          // déformation du film par joule, choc inversé
export const MANDRINS = [32, 25, 20, 16, 12, 10, 8, 6, 5, 4, 3, 2]; // diamètres (mm), du plus gros au plus fin
export const nbf = (v, d = 0) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const nbs = v => {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v), d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  const t = Number(v.toFixed(d)).toString().replace('.', ',');
  const [ent, dec] = t.split(',');
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + (dec ? `,${dec}` : '');
};

// films (εR sans unité ; taber en mg / 1 000 cycles ; humide en µm / 200 cycles)
export const FILMS = {
  epoxy: { nom: 'vernis époxy très réticulé', court: 'époxy', eR: 0.02, taber: 35, humide: 3, couleur: '#b45309' },
  pu: { nom: 'peinture polyuréthane', court: 'polyuréthane', eR: 0.15, taber: 25, humide: 4, couleur: '#0369a1' },
  acryl: { nom: 'peinture acrylique souple', court: 'acrylique', eR: 0.40, taber: 110, humide: 30, couleur: '#15803d' },
  alkyde: { nom: 'peinture alkyde trop cuite', court: 'alkyde', eR: 0.01, taber: 60, humide: 8, couleur: '#7c3aed' },
};
export const ORDRE_FILMS = ['epoxy', 'pu', 'acryl', 'alkyde'];
// additifs : facteurs multiplicatifs (modèle)
export const ADDITIFS = {
  aucun: { nom: 'aucun', eR: 1, taber: 1, humide: 1 },
  plastifiant: { nom: 'plastifiant', eR: 2.5, taber: 1.8, humide: 1.6 },
  silice: { nom: 'charge de silice', eR: 0.7, taber: 0.5, humide: 0.7 },
};
export function film(id, add = 'aucun') {
  const f = FILMS[id], a = ADDITIFS[add];
  return { ...f, id, add, eR: Math.min(0.6, f.eR * a.eR), taber: f.taber * a.taber, humide: f.humide * a.humide };
}

// ---------- choc ----------
export const energie = (m, h) => m * G * h;                       // J (m en kg, h en m)
export const hauteurPour = (E, m) => E / (m * G);                 // m
export const defChoc = (E, inverse) => K_CHOC * E * (inverse ? 1 : 0.5);
export const fissureChoc = (f, E, inverse) => defChoc(E, inverse) > f.eR;
export const seuilChoc = (f, inverse) => f.eR / (K_CHOC * (inverse ? 1 : 0.5)); // J

// ---------- pliage ----------
export const defPliage = D => E_TOLE / (D + E_TOLE);
export const fissurePliage = (f, D) => defPliage(D) > f.eR;
// plus petit mandrin réussi (la série va du plus gros au plus fin, on s’arrête au premier échec) ; null si 32 mm échoue
export function resultatPliage(f) {
  let ok = null;
  for (const D of MANDRINS) { if (fissurePliage(f, D)) break; ok = D; }
  return ok;
}

// ---------- emboutissage ----------
export const defEmbout = d => 0.5 * (d / R_BILLE) ** 2;
export const profondeurFissure = f => Math.min(D_RUPT_TOLE, R_BILLE * Math.sqrt(2 * f.eR));

// ---------- abrasion ----------
export const perteTaber = (f, N) => f.taber * N / 1000;           // mg
export const indiceTaber = (dm, N) => dm * 1000 / N;              // mg / 1 000 cycles
export const perteHumide = (f, n = 200) => f.humide * n / 200;   // µm
// classes de résistance au frottement humide (norme EN 13300) : perte d’épaisseur après 200 cycles (classes 1 à 3)
export function classeHumide(L) {
  if (L < 5) return 1;
  if (L < 20) return 2;
  if (L < 70) return 3;
  return 4; // 4 et 5 : jugés après 40 cycles seulement
}

// ---------- texture ----------
export const PRODUITS = {
  gel: { nom: 'gel coiffant', F20: 0.6, adh: 0.25, k: 0.010, couleur: '#38bdf8' },
  creme: { nom: 'crème de jour', F20: 2.0, adh: 0.6, k: 0.025, couleur: '#f5d0a9' },
  baume: { nom: 'baume au karité', F20: 6.5, adh: 1.4, k: 0.060, couleur: '#fde68a' },
};
export const ORDRE_PRODUITS = ['gel', 'creme', 'baume'];
export const TEMP_TEXTURE = [5, 20, 35];
export const fermete = (p, T) => p.F20 * Math.exp(-p.k * (T - 20));
export const adhesivite = (p, T) => p.adh * Math.exp(-p.k * (T - 20));
export const T_DESC = 10, T_TOT = 20; // s : descente de 10 mm à 1 mm/s, puis remontée
// force (N) à l’instant t (s) ; positive en compression, négative quand la sonde est retenue au retrait
export function forceTexture(p, T, t) {
  const Fm = fermete(p, T), A = adhesivite(p, T);
  if (t <= 0) return 0;
  if (t <= T_DESC) { const u = t / T_DESC; return Fm * (0.15 * u + 0.85 * (1 - Math.exp(-3.2 * u)) / (1 - Math.exp(-3.2))); }
  const u = (t - T_DESC) / (T_TOT - T_DESC);
  if (u <= 0.12) return Fm * (1 - u / 0.12) - A * (u / 0.12) ** 1.5;          // la force chute dès que la sonde remonte
  if (u <= 0.35) return -A;                                                   // plateau négatif : le produit retient la sonde
  if (u <= 0.75) return -A * (1 - (u - 0.35) / 0.4) ** 2;                    // le filet de produit s’étire puis lâche
  return 0;
}
export function courbeTexture(p, T, tFin = T_TOT, n = 160) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = tFin * i / n; pts.push([t, forceTexture(p, T, t)]); }
  return pts;
}

// ---------- défis ----------
export function hasard(graine = Date.now() % 2147483647) {
  let s = graine || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pick = (r, t) => t[Math.floor(r() * t.length) % t.length];
// défi « quel essai ? » : une situation d’usage, choisir l’essai qui reproduit l’agression
export const ESSAIS = ['choc par chute de masse', 'pliage sur mandrin', 'emboutissage', 'abrasion sèche aux meules', 'abrasion humide à la brosse', 'texturomètre'];
export const SITUATIONS = [
  ['Un vernis de carrosserie doit résister aux gravillons projetés sur la route.', 0],
  ['Le revêtement d’un casque de vélo doit supporter les coups.', 0],
  ['Une tôle prélaquée sera pliée à angle vif pour former une gouttière.', 1],
  ['Un fil métallique émaillé est enroulé serré autour d’un petit axe.', 1],
  ['Une tôle peinte sera ensuite mise en forme en coupelle par une presse.', 2],
  ['Le capot d’un appareil est embouti après peinture.', 2],
  ['Un vernis de parquet doit résister au passage des chaussures.', 3],
  ['La peinture d’un sol d’atelier subit le roulement des chariots.', 3],
  ['Une peinture de cuisine doit supporter le lavage à l’éponge et au détergent.', 4],
  ['Une peinture de couloir d’école doit rester belle malgré les nettoyages répétés.', 4],
  ['Un lot de crème de jour doit avoir la même consistance que le lot de référence.', 5],
  ['Un baume doit rester facile à prélever au doigt, sans être collant.', 5],
];
export function tirageEssai(r) {
  const [texte, bonne] = SITUATIONS[Math.floor(r() * SITUATIONS.length) % SITUATIONS.length];
  const autres = [0, 1, 2, 3, 4, 5].filter(k => k !== bonne);
  const choix = [bonne];
  while (choix.length < 4) { const k = autres[Math.floor(r() * autres.length) % autres.length]; if (!choix.includes(k)) choix.push(k); }
  for (let i = choix.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)) % (i + 1); [choix[i], choix[j]] = [choix[j], choix[i]]; }
  return { texte, choix, bonne };
}
// défi « abrasion » : trois films, pesées avant et après le même nombre de cycles ; choisir le plus résistant (la plus petite perte)
export function tirageTrois(r) {
  const pertes = [];
  while (pertes.length < 3) { const p = pick(r, [8, 12, 18, 25, 35, 48, 60, 85, 110]); if (!pertes.includes(p)) pertes.push(p); }
  const films = pertes.map((dm, i) => { const m0 = 48 + Math.round(r() * 6000) / 1000; const m1 = Math.round((m0 - dm / 1000) * 1e4) / 1e4; return { nom: 'ABC'[i], m0, m1, dm: Math.round((m0 - m1) * 1e5) / 100 }; });
  const bonne = films.reduce((b, f, i) => (f.dm < films[b].dm ? i : b), 0);
  return { N: pick(r, [250, 500, 1000]), films, bonne };
}
// défi « choc » : série d’essais en choc inversé, hauteurs croissantes ; on calcule l’énergie de la plus grande hauteur sans fissure
export function tirageChoc(r) {
  const m = pick(r, [0.5, 1, 1, 2]);
  const pas = m >= 2 ? 5 : 10;
  const hOk = pick(r, m >= 2 ? [15, 20, 25, 30] : m >= 1 ? [20, 30, 40, 50, 60] : [40, 50, 60, 70, 80]); // cm
  const serie = [];
  for (let h = hOk - 2 * pas; h <= hOk + 2 * pas; h += pas) if (h > 0) serie.push({ h, fissure: h > hOk });
  return { m, hOk, serie, vrai: energie(m, hOk / 100) };
}
// défi « abrasion » : pesées avant / après N cycles ; on calcule l’indice d’usure Taber
export function tirageTaber(r) {
  const N = pick(r, [250, 500, 500, 1000]), I = pick(r, [18, 24, 32, 45, 60, 85, 120]);
  const m0 = 50 + Math.round(r() * 8000) / 1000;                   // g, au mg près
  const dm = Math.round(I * N / 1000 * 10) / 10;                   // mg, au dixième
  const m1 = Math.round((m0 - dm / 1000) * 10000) / 10000;         // g, au dixième de mg
  const dmLu = Math.round((m0 - m1) * 10000) / 10;                 // mg, recalculé avec les pesées affichées
  return { N, m0, m1, dm: dmLu, vrai: indiceTaber(dmLu, N) };
}
