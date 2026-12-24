// Modèle de la simulation « La régulation de la glycémie » (première STL, biochimie-biologie, « Nutrition »). Pur, testé par node src/simulations/bbGlycemieModele.test.mjs.
//
// CAPACITÉS (programme de biochimie-biologie de première STL, annexe 1) :
//  « Expliquer le rôle de l’insuline et du glucagon dans la régulation de la glycémie » (homéostasie, hormone, endocrine, hyper et hypoglycémie, boucle de régulation) ;
//  « Repérer les différents éléments d’une boucle de régulation au service du maintien d’une homéostasie » (C5) ; stockage et libération des nutriments par les hépatocytes et les adipocytes.
//
// CE QUE CALCULE LE MODÈLE, minute par minute (ordres de grandeur d’un adulte de 70 kg, volume de distribution du glucose : 14 L) :
//  dG/dt = [ intestin + foie − cerveau et autres − muscles − tissu adipeux − urine ] / V.
//  L’insuline et le glucagon visent une valeur fixée par G et la rejoignent avec un retard ; l’effet de l’insuline sur les organes arrive encore un peu plus tard.
//  Modèle inspiré des modèles à compartiments usuels (glucose, insuline, action retardée), réduit à l’essentiel : ILLUSTRATIF, jamais un outil de diagnostic.
//
// VALEURS PUBLIÉES QUI L’ENCADRENT
//  • Journée d’un sujet sain : pics après les repas 1,32, 1,18 et 1,23 g/L, 46 à 50 min après, moyenne 0,89 g/L sur 24 h (Freckmann et al., 2007, doi 10.1177/193229680700100513 ; glucose interstitiel, repas standardisés à 50 g de glucides).
//  • Moyenne de 0,98 à 0,99 g/L et 96 % du temps entre 0,70 et 1,40 g/L (Shah et al., 2019, doi 10.1210/jc.2018-02763 ; mesure continue du glucose interstitiel ; erratum doi 10.1210/clinem/dgab837).
//  • Test à 75 g de glucose : à jeun 0,92 et à 2 h 1,15 g/L sans diabète ; 1,62 et 2,89 g/L dans un diabète de type 2 (Chen, Maldonado, DeFronzo, Tripathy, « Impaired Suppression of Glucagon in Obese Subjects… », J. Clin. Endocrinol. Metab. 2021;106(5):1398-1409, doi 10.1210/clinem/dgab019 ; cohorte de sujets obèses, de la tolérance normale au diabète de type 2).
//  • Seuils (Manuel MSD) : diabète à partir de 1,26 g/L à jeun ou de 2,00 g/L deux heures après 75 g ; normal en dessous de 1,00 et de 1,40 g/L.
//  • À jeun, le foie libère du glucose tiré du glycogène, mais en fabrique aussi : 64 % en moyenne sur les 22 premières heures (Rothman et al., 1991, doi 10.1126/science.1948033).
export const NB = '\u00a0';
export const nbf = (v, d = 0) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
export const V = 14;                       // L
export const SEUIL = { bas: 0.7, diabJeun: 1.26, normal2h: 1.4, renal: 1.8, diab2h: 2 };   // renal : au-delà, le rein ne récupère plus tout le glucose filtré
export const CONSIGNE = 0.9;               // g/L : valeur que la boucle défend ici

const borner = (v, a, b) => Math.min(b, Math.max(a, v));
// Réglages du modèle, ajustés pour passer par les valeurs publiées ci-dessus
export const P = { i0: 0.587, im: 36.4, iG: 1.68, iL: 0.196, gq: 3, bio: 0.743, fr: 1.27, st: 0.00207, mu: 0.00742, mi: 0.0445, ad: 0.004, tI: 6.32, tX: 8.28, lib: 0.279 };
export const TAU = 42;                     // min : lenteur de l’arrivée du glucose d’une boisson sucrée (un repas : un peu plus)
// Sécrétions visées par le pancréas, 1 = valeur à jeun du sujet sain
export const cibleInsuline = G => P.i0 + P.im / (1 + Math.exp(-(G - P.iG) / P.iL));
export const cibleGlucagon = G => borner(1 + P.gq * (CONSIGNE - G), 0.5, 4);
const INS_PIC = 8.9;                       // pic du sujet sain pendant le test à 75 g : sert d’unité (100 %)

export const SAIN = { beta: 1, sens: 1, alpha: 1, foie: 1 };
export const SUJETS = { sain: SAIN, type1: { ...SAIN, beta: 0 }, type2: { ...SAIN, beta: 0.123, sens: 0.233 } };

// repas : [{ t (min), g (grammes de glucose), tau (min : lenteur de l’absorption) }] ; efforts : [{ a, b, k }] (muscles au travail de a à b)
const apport = (t, repas) => repas.reduce((s, r) => { const u = (t - r.t) / r.tau; return u > 0 ? s + r.g * u * Math.exp(-u) / r.tau : s; }, 0);   // g/min
const effortA = (t, efforts) => efforts.reduce((s, e) => s + (t >= e.a && t <= e.b ? e.k : 0), 0);

// Flux (g/min) à l’état (G, X action de l’insuline, Q glucagon, R réserve du foie en g)
export function flux(G, X, Q, R, sujet, t, repas, efforts, e = effortA(t, efforts)) {
  const s = sujet.sens, xs = X * s, intestin = apport(t, repas);   // le sang de l’intestin traverse d’abord le foie, qui en retient une part (veine porte)
  const freinage = 1 / (1 + P.fr * Math.max(0, xs - 0.2));
  const libere = P.lib * Math.pow(Q, 0.75) * freinage * sujet.foie * (0.62 + 0.38 * R / (R + 12));
  const stocke = (1 - P.bio) * intestin + P.st * Math.max(0, xs - 1) * G;
  const cerveau = 0.088 * G / (G + 0.12);
  const muscle = P.mu * G + P.mi * xs * G + e * G / (G + 0.4);
  const adipeux = P.ad * xs * G;
  const urine = 0.11 * Math.max(0, G - 1.8);
  return { intestin, libere, stocke, foie: libere - stocke, cerveau, muscle, adipeux, urine };
}

// Simule de t0 à t1 ; renvoie une image par minute. L’état de départ est l’équilibre à jeun du sujet.
export function simuler({ sujet = SAIN, repas = [], efforts = [], duree = 240, depart = null }) {
  let e = depart || equilibre(sujet);
  const im = [], dt = 0.5;
  for (let k = 0; k <= duree / dt; k++) {
    const t = k * dt, f = flux(e.G, e.X, e.Q, e.R, sujet, t, repas, efforts);
    if (k % 2 === 0) im.push({ t, G: e.G, I: e.I, Q: e.Q, R: e.R, f });
    const ef = effortA(t, efforts);
    e = {
      G: Math.max(0.2, e.G + dt * (f.intestin + f.libere - f.stocke - f.cerveau - f.muscle - f.adipeux - f.urine) / V),
      I: e.I + dt * (sujet.beta * cibleInsuline(e.G) * (ef ? 0.6 : 1) - e.I) / P.tI,
      X: e.X + dt * (e.I - e.X) / P.tX,
      Q: e.Q + dt * (sujet.alpha * cibleGlucagon(e.G) * (1 + (ef ? 0.6 : 0)) - e.Q) / 12,
      R: borner(e.R + dt * (f.stocke - 0.4 * f.libere), 8, 110),   // plancher : il reste du glycogène après un jeûne d’un jour, la fabrication prend le relais
    };
  }
  return im;
}
const memo = new Map();
export function equilibre(sujet) {
  const cle = JSON.stringify(sujet);
  if (!memo.has(cle)) {
    let e = { G: 0.9, I: 1, X: 1, Q: 1, R: 70 };
    for (let i = 0; i < 4000; i++) {
      const f = flux(e.G, e.X, e.Q, 70, sujet, 0, [], []);
      e = { G: Math.max(0.2, e.G + (f.libere - f.stocke - f.cerveau - f.muscle - f.adipeux - f.urine) / V), I: sujet.beta * cibleInsuline(e.G), X: e.X + (e.I - e.X) / 22, Q: sujet.alpha * cibleGlucagon(e.G), R: 70 };
    }
    memo.set(cle, e);
  }
  return memo.get(cle);
}
export const insulinePct = I => 100 * I / INS_PIC;

// ───── Situations de l’élève ─────
export const TEST75 = [{ t: 0, g: 75, tau: TAU }];
export const nomSujet = { sain: 'sujet sain', type1: 'diabète de type 1', type2: 'diabète de type 2' };
// Journée du parcours : elle commence à 6 h ; t en minutes depuis 6 h
export const H0 = 6;
export const REPAS_JOUR = [{ t: 90, g: 56, tau: 42, nom: 'petit déj.' }, { t: 390, g: 62, tau: 60, nom: 'déjeuner' }, { t: 840, g: 62, tau: 55, nom: 'dîner' }];
export const journee = (sujet = SAIN) => simuler({ sujet, repas: REPAS_JOUR, duree: 1440 });
export const heure = t => { const h = (H0 + Math.floor(t / 60)) % 24, m = Math.round(t % 60); return `${h}${NB}h${m ? `${NB}${String(m).padStart(2, '0')}` : ''}`; };
// Exploration : un événement à t = 30 min, suivi pendant 5 h (jeûne : 24 h)
export const EVENEMENTS = { repas: 'un repas', boisson: 'une boisson très sucrée', jeune: 'rien : on jeûne 24 h', effort: 'un effort d’une heure' };
export function scenario(ev, sujet) {
  if (ev === 'jeune') return simuler({ sujet, duree: 1440 });
  if (ev === 'effort') return simuler({ sujet, duree: 300, efforts: [{ a: 30, b: 90, k: 0.33 }] });
  return simuler({ sujet, duree: 300, repas: [ev === 'repas' ? { t: 30, g: 62, tau: 58 } : { t: 30, g: 75, tau: TAU }] });
}
export const etatG = G => (G < SEUIL.bas ? 'hypoglycémie' : G > SEUIL.normal2h ? 'hyperglycémie' : 'glycémie dans la zone normale');

// ───── Boucle de régulation à compléter ─────
export const PLACES = { capteur: 'capteur', message: 'message', effecteurs: 'effecteurs', reponse: 'réponse' };
export const PIECES = { reponse: 'les organes stockent le glucose', effecteurs: 'foie, muscles, tissu adipeux', capteur: 'cellules β du pancréas', message: 'insuline dans le sang' };

// ───── Défi 1 : quel patient ? (test à 75 g) ─────
export const patient = d => ({ ...SUJETS[d.type], beta: SUJETS[d.type].beta * d.kb, sens: SUJETS[d.type].sens * d.ks });
// ───── Défi 2 : la boucle en panne ─────
export const PANNES = { beta: 'les cellules β ne libèrent plus d’insuline', cible: 'les organes répondent mal à l’insuline', alpha: 'les cellules α ne libèrent plus assez de glucagon', foie: 'le foie ne libère plus assez de glucose' };
export const SUJET_PANNE = { beta: SUJETS.type1, cible: SUJETS.type2, alpha: { ...SAIN, alpha: 0.3 }, foie: { ...SAIN, foie: 0.4 } };
export const ESSAIS = { insuline: 'Doser l’insuline après un repas', injIns: 'Injecter un peu d’insuline (sous surveillance)', glucagon: 'Doser le glucagon à jeun', injGlu: 'Injecter du glucagon à jeun' };
const RES = {
  insuline: { beta: 'presque nulle', cible: 'présente', alpha: 'présente', foie: 'présente' },
  injIns: { beta: 'la glycémie baisse nettement', cible: 'la glycémie baisse très peu', alpha: 'la glycémie s’effondre et ne remonte pas', foie: 'la glycémie s’effondre et ne remonte pas' },
  glucagon: { beta: 'présent', cible: 'présent', alpha: 'nettement plus bas que la normale', foie: 'plus élevé que la normale' },
  injGlu: { beta: 'la glycémie monte', cible: 'la glycémie monte', alpha: 'la glycémie monte', foie: 'la glycémie bouge à peine' },
};
export const lireEssai = (essai, panne) => RES[essai][panne];
export const sens = panne => (panne === 'beta' || panne === 'cible' ? 'haut' : 'bas');
export const possibles = (faits, panne) => Object.keys(PANNES).filter(c => sens(c) === sens(panne) && faits.every(e => RES[e][c] === RES[e][panne]));
const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 60; i++) {
    const d = genre === 'patient' ? { genre, type: choisir(['sain', 'type1', 'type2'], rnd), kb: choisir([0.9, 1, 1.12], rnd), ks: choisir([0.9, 1, 1.12], rnd) } : { genre: 'panne', panne: choisir(Object.keys(PANNES), rnd) };
    if (!avant || (genre === 'patient' ? d.type !== avant.type || d.kb !== avant.kb : d.panne !== avant.panne)) return d;
  }
  return avant;
}
