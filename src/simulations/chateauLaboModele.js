// Modèle de la simulation 435 « Le château d'eau du labo : modèle et mesure » (terminale STL, SPCL, Systèmes et procédés, chapitre Régulation).
// Le montage du TP : une cuve (jerrican) remplie par une pompe, vidée par un robinet en bas, un capteur de pression lu par une carte Arduino,
// une régulation en tout ou rien (TOR) à un ou deux seuils. Pas d'écran ici : tout est testé par node (chateauLaboModele.test.mjs).
//
// Unités : h en cm, t en s, S en cm², débits en mL/s (1 mL = 1 cm³, donc S × dh/dt est en mL/s).
// Équation (bilan de volume, fluide incompressible, section constante) : S · dh/dt = Qp · u(t) − Qs(h)
//   u = 1 pompe en marche, 0 pompe arrêtée (commande TOR) ; h = hauteur d'eau mesurée depuis le zéro du capteur.
// Deux modèles de sortie, au choix de l'élève :
//   « débit de sortie constant » : Qs = Q0 (tant qu'il reste de l'eau au-dessus du robinet) ;
//   « vidange par le robinet » (Torricelli) : Qs = k·√(h − hR), hR = hauteur du robinet au-dessus du zéro du capteur.
//     k = Cd·a·√(2g) : l'élève ne règle que k (débit en mL/s quand l'eau est 1 cm au-dessus du robinet).
// Conséquences : robinet fermé, le niveau monte en droite (pente Qp / S) ; vidange seule par le robinet, c'est √(h − hR) qui décroît en droite ;
// pompe et robinet ouverts, le niveau tend vers h_éq = hR + (Qp / k)² (équilibre « naturel », sans régulation).
// Capteur : p − p_atm = ρ·g·h ; le passage de la tension à h est l'étalonnage fait par l'élève (jamais automatisé ici).

export const NB = '\u00a0';
// couleurs de la simulation (mesures en bleu, modèle en orange, comme sur le graphique)
export const COUL = { eau: '#38bdf8', eauF: '#0284c7', mes: '#1d4ed8', mod: '#ea580c', pompe: '#f59e0b', bas: '#7c3aed', haut: '#c2410c', txt: '#0f172a', txt2: '#475569', grille: '#e2e8f0', eq: '#15803d' };
export const nbf = (v, d = 1) => (Number.isFinite(v) ? Number(v).toFixed(d).replace('.', ',').replace('-', '−') : '…');
export const lireNb = s => {
  if (typeof s === 'number') return s;
  const t = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.').replace(/[×x]10\^?/i, 'e');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
};

export const DT = 0.05;          // pas d'intégration (s)
export const PAS_MES = 0.5;      // la carte mesure (et décide) toutes les 0,5 s, comme le programme Regulation_niveau
export const H_MAX = 35;         // hauteur utile de la cuve (cm) : au-delà, l'eau déborde (le niveau ne monte plus)

// valeurs par défaut du modèle (modifiables par l'élève) : volontairement différentes de la démonstration
export const DEFAUT = { S: 400, Qp: 20, sortie: 'torricelli', k: 5, Q0: 15, hR: 0 };
export const BORNES = { S: [100, 1500], Qp: [1, 80], k: [0.5, 20], Q0: [1, 60], hR: [0, 10] };
export const borne = (v, [a, b]) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a);

// débit sortant (mL/s) pour une hauteur h ; robinet fermé : 0
export function debitSortie(h, p) {
  if (!p.robinet) return 0;
  const hr = p.hR || 0, dh = h - hr;
  if (dh <= 0) return 0;
  return p.sortie === 'constant' ? p.Q0 : p.k * Math.sqrt(dh);
}
export const derivee = (h, u, p) => (p.Qp * u - debitSortie(h, p)) / p.S;

// hauteur d'équilibre « naturelle » (pompe en marche, robinet ouvert, sans régulation) ; null si pas d'équilibre dans le modèle
export function hEquilibre(p) {
  if (!p.robinet) return null;
  if (p.sortie === 'constant') return null;   // débit constant : pas d'équilibre (Qp = Q0 seulement par hasard)
  if (!(p.k > 0)) return null;
  return (p.hR || 0) + (p.Qp / p.k) ** 2;
}
// durée d'une vidange seule par le robinet (Torricelli) entre h1 et h2 (h1 > h2 > hR) : t = 2S (√(h1 − hR) − √(h2 − hR)) / k
export const dureeVidange = (h1, h2, p) => 2 * p.S * (Math.sqrt(h1 - (p.hR || 0)) - Math.sqrt(h2 - (p.hR || 0))) / p.k;
// durée d'un remplissage robinet fermé entre h1 et h2 : t = S (h2 − h1) / Qp
export const dureeRemplissage = (h1, h2, p) => p.S * (h2 - h1) / p.Qp;

// un pas RK4 de durée dt à commande u fixée ; h borné entre 0 et H_MAX (cuve vide, débordement)
function pasRK4(h, u, p, dt) {
  const f = x => derivee(Math.max(0, x), u, p);
  const k1 = f(h), k2 = f(h + dt * k1 / 2), k3 = f(h + dt * k2 / 2), k4 = f(h + dt * k3);
  let n = h + dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
  if (u === 0 && p.robinet && h >= (p.hR || 0) && n < (p.hR || 0)) n = p.hR || 0;   // la vidange s'arrête au niveau du robinet
  return Math.min(p.hMax ?? H_MAX, Math.max(0, n));
}

// Simulation du modèle. p : { S, Qp, sortie, k, Q0, hR, robinet } ; commande :
//   'arret' (pompe arrêtée), 'marche' (pompe en marche), 'tor' (seuils bas et haut, décision toutes les PAS_MES s ; un seuil : bas = haut),
//   'mesure' (la pompe du modèle suit l'état mesuré de la vraie pompe : uDe(t) donne 0 ou 1).
// Renvoie des tableaux échantillonnés tous les `pas` secondes : t (depuis l'origine), h, u, et les instants de mise en marche.
export function simuler(p, { h0 = 0, duree = 600, commande = 'marche', bas = 10, haut = 20, uDe = null, pas = PAS_MES, u0 = null, strict = false, retard = 0 } = {}) {
  const t = [], h = [], u = [], marches = [];
  const nSous = Math.max(1, Math.round(pas / DT)), dt = pas / nSous;
  // u0 : état de la pompe à l'origine (entre les deux seuils, le programme garde cet état)
  let x = Math.max(0, h0), uc = commande === 'marche' || (commande === 'tor' && u0 === 1) ? 1 : 0;
  const decider = (tt, mesure) => {
    if (commande === 'tor') { if (strict && bas < haut) { if (mesure <= bas) uc = 1; if (mesure >= haut) uc = 0; } else { if (mesure < bas) uc = 1; if (mesure > haut) uc = 0; } }
    else if (commande === 'mesure') uc = uDe ? (uDe(tt) ? 1 : 0) : 0;
    else uc = commande === 'marche' ? 1 : 0;
  };
  // retard de la pompe : la carte décide aux seuils, l'eau ne réagit que « retard » secondes plus tard (tuyau à remplir ou à vider),
  // d'où les dépassements observés. Au départ, la pompe est encore dans l'état opposé à la commande qui vient d'être donnée.
  const nRetard = commande === 'tor' && retard > 0 ? Math.round(retard / dt) : 0;
  let file = null;
  const N = Math.max(1, Math.ceil(duree / pas - 1e-9));
  let uAvant = null;
  for (let i = 0; i <= N; i++) {
    const tt = i * pas;
    decider(tt, x);
    if (uc === 1 && uAvant === 0) marches.push(tt);
    uAvant = uc;
    t.push(tt); h.push(x); u.push(uc);
    if (i < N) for (let s = 0; s < nSous; s++) {
      // strict : le modèle bascule dès que le seuil est atteint (pas seulement toutes les 0,5 s) : il ne dépasse pas les seuils
      const deux = strict && commande === 'tor' && bas < haut;   // un seul seuil : on garde le relais qui claque toutes les 0,5 s
      if (s && deux) decider(tt + s * dt, x);
      let applique = uc;
      if (nRetard) { if (!file) file = Array(nRetard).fill(1 - uc); file.push(uc); applique = file.shift(); }
      x = pasRK4(x, applique, p, dt);
      if (deux && !nRetard) { if (uc === 1 && x > haut && x < haut + 0.1) x = haut; else if (uc === 0 && x < bas && x > bas - 0.1) x = bas; }
    }
  }
  return { t, h, u, marches };
}

// valeur du modèle à l'instant tt (interpolation linéaire) ; NaN hors de l'intervalle simulé
export function valeurA(sim, tt) {
  const { t, h } = sim, n = t.length;
  if (!n || tt < t[0] - 1e-9 || tt > t[n - 1] + 1e-9) return NaN;
  const pas = n > 1 ? t[1] - t[0] : 1;
  const i = Math.min(n - 2, Math.max(0, Math.floor((tt - t[0]) / pas)));
  if (n === 1) return h[0];
  const a = (tt - t[i]) / (t[i + 1] - t[i]);
  return h[i] + a * (h[i + 1] - h[i]);
}
// écart moyen (cm) entre les points mesurés (tableaux tm depuis l'origine, hm) et le modèle, sur la plage commune
export function ecartMoyen(sim, tm, hm) {
  let s = 0, n = 0;
  for (let i = 0; i < tm.length; i++) {
    const v = valeurA(sim, tm[i]);
    if (Number.isFinite(v) && Number.isFinite(hm[i])) { s += Math.abs(v - hm[i]); n++; }
  }
  return n ? s / n : NaN;
}

// ───────────── Mesures « de démonstration » (sans carte) : un poste de TP simulé, avec ses défauts ─────────────
// Le « vrai » poste : vidange de Torricelli, pompe de débit constant (tuyau d'arrivée au-dessus de l'eau), capteur MPX5010DP et CAN 10 bits
// de l'Arduino (h lue à un quantum près, environ 0,11 cm), petites vagues (± 1 mm) quand la pompe verse. Le programme est Regulation_niveau
// (deux seuils ; un seul seuil si bas = haut), une mesure toutes les 0,5 s. evenements : [{ t, k }] (k = 0 : robinet fermé).
const SENS = 0.45 * 0.0981;                // V par cm d'eau : 0,45 V/kPa (fiche technique) × 0,0981 kPa/cm (ρ·g)
const versV = (h, r) => Math.round((0.2 + SENS * Math.max(0, h)) * 1023 / 5 + (r - 0.5) * 1.6) * 5 / 1023;
const versH = V => (V - 0.2) / SENS;
// retard : la pompe met environ 1,5 s à faire couler l'eau dans la cuve (tuyau à remplir) et à s'arrêter (valeur choisie pour retrouver
// les dépassements des seuils observés en TP, d'environ 0,15 cm).
export function simulerPoste({ S = 400, Qp = 31, hR = 0, h0 = 4, bas = 5, haut = 24, evenements = [{ t: 0, k: 0 }], duree = 1200, retard = 1.5, rnd = Math.random }) {
  const lignes = [], hist = [];
  let x = h0, u = 0, k = 0;
  const ev = evenements.slice().sort((a, b) => a.t - b.t);
  const nSous = Math.round(PAS_MES / DT), nRetard = Math.round(retard / PAS_MES);
  for (let i = 0; i * PAS_MES <= duree + 1e-9; i++) {
    const tt = i * PAS_MES;
    for (const e of ev) if (e.t <= tt + 1e-9) k = e.k;
    const uEff = i >= nRetard ? hist[i - nRetard] : 0;
    const vague = uEff ? 0.1 * Math.sin(tt * 6.5) : 0;
    const hm = Math.round(versH(versV(x + vague, rnd())) * 100) / 100;
    if (hm < bas) u = 1; if (hm > haut) u = 0;
    hist.push(u);
    lignes.push([Math.round(tt * 10) / 10, bas, haut, hm, u]);
    const p = { S, Qp, sortie: 'torricelli', k, hR, robinet: k > 0, hMax: H_MAX };
    for (let st = 0; st < nSous; st++) x = pasRK4(x, uEff, p, DT);
  }
  return lignes;
}
// Les trois essais de démonstration, calés sur un vrai enregistrement du TP (deux seuils 19 et 20 cm, mesure toutes les 0,5 s) :
// niveau qui monte d'environ 0,11 cm/s et descend d'environ 0,115 cm/s près de 19,5 cm, période d'environ 23 s, dépassements d'environ 0,15 cm.
// Section supposée 400 cm² (à remplacer par celle du jerrican) : pompe 92 mL/s, robinet k = 10,4 (environ 46 mL/s vers 19,5 cm).
export const DEMO_POSTE = { S: 400, Qp: 92, k: 10.4 };
export const TITRES_DEMO = 't (s);Seuil bas (cm);Seuil haut (cm);h (cm);Pompe (0/1)';
export function essaisDemo(rnd = graine(7)) {
  const P = DEMO_POSTE, ev = [{ t: 0, k: P.k }];
  return [
    { nom: 'Essai 1 · deux seuils, 19 et 20 cm', lignes: simulerPoste({ S: P.S, Qp: P.Qp, h0: 17, bas: 19, haut: 20, evenements: ev, duree: 240, rnd }) },
    { nom: 'Essai 2 · deux seuils écartés, 15 et 25 cm', lignes: simulerPoste({ S: P.S, Qp: P.Qp, h0: 13, bas: 15, haut: 25, evenements: ev, duree: 600, rnd }) },
    { nom: 'Essai 3 · un seul seuil à 20 cm', lignes: simulerPoste({ S: P.S, Qp: P.Qp, h0: 18, bas: 20, haut: 20, evenements: ev, duree: 120, rnd }) },
  ];
}
// générateur pseudo-aléatoire à graine (mêmes mesures de démonstration à chaque ouverture)
export function graine(s) {
  let a = s >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ───────────── Défi : un poste « mystère » régulé à deux seuils (18 et 22 cm) : retrouver Qp et Qs ─────────────
// Qs « vrai » = débit du robinet au milieu de la bande (20 cm) : sur 4 cm, il ne varie que d'environ ± 5 %.
export function tirageDefi(rnd = Math.random) {
  const S = [300, 400, 500][Math.floor(rnd() * 3)];
  const Qp = Math.round(60 + 50 * rnd());                       // 60 à 110 mL/s
  const Qs = Math.round(Qp * (0.35 + 0.25 * rnd()));            // 35 à 60 % de Qp
  const k = Qs / Math.sqrt(20), bas = 18, haut = 22, h0 = 16;
  const periode = (haut - bas) * S / (Qp - Qs) + (haut - bas) * S / Qs;
  const duree = Math.min(900, Math.ceil(((bas - h0) * S / (Qp - Qs) + 3 * periode) / 10) * 10);
  const lignes = simulerPoste({ S, Qp, h0, bas, haut, evenements: [{ t: 0, k }], duree, rnd });
  return { Qp, Qs, S, bas, haut, lignes };
}
// tolérance des réponses du défi : pentes lues sur des mesures au quantum près → 10 %
export const TOL_DEFI = 0.10;

// ───────────── lecture des mesures reçues (colonnes de la page « Arduino en direct ») ─────────────
// titres : « t (s);Seuil bas (cm);Seuil haut (cm);h (cm);Pompe (0/1) » ; renvoie les indices utiles (-1 si absent)
export function colonnes(titres) {
  const n = String(titres || '').split(';').map(s => s.trim());
  const cherche = re => n.findIndex(x => re.test(x));
  return {
    t: cherche(/^\s*(t|temps)\s*(\(|$)/i),
    h: cherche(/^\s*(h|hauteur)\b/i),
    pompe: cherche(/pompe|relais/i),
    bas: cherche(/seuil\s*bas/i),
    haut: cherche(/seuil\s*haut/i),
  };
}
// un essai de la page (lignes [{ t, v: [...] }] ou tableaux) → { t, h, u, bas, haut } (t en s, depuis le début de l'essai)
export function serieDepuis(essai, col) {
  const t = [], h = [], u = [];
  let bas = NaN, haut = NaN;
  for (const l of essai.lignes || []) {
    const v = Array.isArray(l) ? l : l.v;
    if (!v) continue;
    const tt = col.t >= 0 ? v[col.t] : l.t, hh = col.h >= 0 ? v[col.h] : NaN;
    if (!Number.isFinite(tt) || !Number.isFinite(hh)) continue;
    if (t.length && tt < t[t.length - 1]) continue;   // temps qui revient en arrière : ignoré (redémarrage, déjà séparé en essais par la page)
    t.push(tt); h.push(hh); u.push(col.pompe >= 0 ? (v[col.pompe] ? 1 : 0) : NaN);
    if (col.bas >= 0 && Number.isFinite(v[col.bas])) bas = v[col.bas];
    if (col.haut >= 0 && Number.isFinite(v[col.haut])) haut = v[col.haut];
  }
  return { t, h, u, bas, haut };
}
// lecture d'un fichier de mesures (CSV de la page : « ; » ou tabulations, virgule décimale) → { titres, essais: [{ nom, lignes }] }
export function lireFichier(texte) {
  const L = String(texte || '').replace(/^\uFEFF/, '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  let titres = '', courant = null;
  const essais = [];
  for (const ligne of L) {
    const sep = ligne.includes(';') ? ';' : ligne.includes('\t') ? '\t' : ',';
    const champs = ligne.split(sep).map(s => s.trim());
    const nombres = champs.map(c => lireNb(c));
    if (champs.length >= 2 && nombres.every(Number.isFinite)) {
      if (!courant) { courant = { nom: `Essai ${essais.length + 1}`, lignes: [] }; essais.push(courant); }
      courant.lignes.push(nombres);
    } else if (champs.length >= 2 && champs.some(c => /[A-Za-zÀ-ÿ]/.test(c))) {
      if (!titres || champs.join(';') !== titres) titres = titres || champs.join(';');
      courant = null;   // une ligne de titres répétée commence un nouvel essai
    }
  }
  return { titres, essais: essais.filter(e => e.lignes.length) };
}

// ───────────── ajustement automatique : débits lus sur les pentes mesurées ─────────────
// État de la pompe quand le fichier ne le donne pas : on rejoue le programme (tout ou rien) sur les hauteurs mesurées ;
// inconnu (NaN) avant le premier passage à un seuil.
export function pompeDeduite(serie, bas, haut) {
  if (serie.u.some(x => x === 0 || x === 1)) return serie.u;
  let u = NaN;
  return serie.h.map(h => { if (h <= bas) u = 1; else if (h >= haut) u = 0; return u; });
}
// Montées et descentes repérées sur la hauteur elle-même (entre un creux et une crête ; un retour d'au moins REBOND cm
// valide le retournement, pour ignorer le bruit du capteur). Sert même quand la pompe agit très vite ou avec du retard.
const REBOND = 0.5;
export function troncons(h) {
  const res = [];
  let sens = 0, debut = 0, iMin = 0, iMax = 0, ext = 0;
  for (let i = 1; i < h.length; i++) {
    if (sens === 0) {
      if (h[i] < h[iMin]) iMin = i;
      if (h[i] > h[iMax]) iMax = i;
      if (h[i] - h[iMin] >= REBOND) { sens = 1; debut = iMin; ext = i; }
      else if (h[iMax] - h[i] >= REBOND) { sens = -1; debut = iMax; ext = i; }
    } else if (sens * (h[i] - h[ext]) > 0) ext = i;
    else if (sens * (h[ext] - h[i]) >= REBOND) { res.push({ sens, i: debut, j: ext }); sens = -sens; debut = ext; ext = i; }
  }
  if (sens) res.push({ sens, i: debut, j: ext });
  return res;
}
// Ajustement. Avec deux seuils, le modèle monte et descend toujours de haut − bas : on règle les débits pour qu'il mette le même temps
// que la vraie cuve (durées moyennes entre deux commutations de la carte). Les deux courbes restent alors en cadence.
// Avec un seul seuil (bas = haut), on lit les pentes. Débits en mL/s, S en cm². Renvoie null s'il manque une montée ou une descente.
export function durees(t, u, de = -Infinity, a = Infinity) {
  const somme = [[0, 0], [0, 0]];
  let debut = null;
  for (let i = 1; i < u.length; i++) {
    if (!((u[i] === 0 || u[i] === 1) && (u[i - 1] === 0 || u[i - 1] === 1)) || u[i] === u[i - 1]) continue;
    if (t[i] < de - 0.1 || t[i] > a + 0.1) continue;
    if (debut !== null) { somme[u[i - 1]][0] += t[i] - debut; somme[u[i - 1]][1]++; }
    debut = t[i];
  }
  return { marche: somme[1][1] ? somme[1][0] / somme[1][1] : NaN, arret: somme[0][1] ? somme[0][0] / somme[0][1] : NaN };
}
function pentes(serie) {
  const somme = [[0, 0], [0, 0]];
  for (const { sens, i, j } of troncons(serie.h)) {
    if (j - i < 2) continue;
    const u = sens > 0 ? 1 : 0, idx = [];
    for (let k = i; k <= j; k++) idx.push(k);
    const tm = idx.reduce((s, k) => s + serie.t[k], 0) / idx.length, hm = idx.reduce((s, k) => s + serie.h[k], 0) / idx.length;
    for (const k of idx) { somme[u][0] += (serie.t[k] - tm) * (serie.h[k] - hm); somme[u][1] += (serie.t[k] - tm) ** 2; }
  }
  return { montee: somme[1][1] ? somme[1][0] / somme[1][1] : NaN, descente: somme[0][1] ? -somme[0][0] / somme[0][1] : NaN };
}
// fenetre : [de, à] en s ; on règle d'abord sur ce qui est affiché, sinon sur tout l'essai
// Hauteur crête à creux moyenne des montées et descentes complètes (la première et la dernière, coupées, sont écartées).
function amplitude(serie, fenetre) {
  const tous = troncons(serie.h).slice(1, -1);
  const dans = fenetre ? tous.filter(c => serie.t[c.i] >= fenetre[0] - 1 && serie.t[c.j] <= fenetre[1] + 1) : [];
  const l = dans.length >= 2 ? dans : tous;
  return l.length ? l.reduce((s, c) => s + Math.abs(serie.h[c.j] - serie.h[c.i]), 0) / l.length : NaN;
}
// La section saisie peut être un peu fausse : quand un débit est bloqué (et pas la section), elle varie de ± MARGE_S autour de la mesure
// pour que montées ET descentes collent. Sans aucun débit bloqué, les mesures ne disent que débit / section : la section reste celle saisie.
export const MARGE_S = 0.2;
export const RETARD_MAX = 3;
// fenetre : [de, à] en s ; on règle d'abord sur ce qui est affiché, sinon sur tout l'essai.
// Avec un retard τ, le niveau va de bas − τ·vd à haut + τ·vm : amplitude A = (haut − bas) + τ·(vm + vd), avec vm = A / durée de marche
// et vd = A / durée d'arrêt. L'amplitude et les deux durées mesurées donnent donc τ et les vitesses, donc les débits.
export function ajuster(serie, S, bas, haut, bloque = {}, fenetre = null) {
  const D = Math.max(0, haut - bas), fixeT = Number.isFinite(bloque.tau);
  let A = amplitude(serie, fenetre), vm, vd;
  if (D > 0) {
    const u = pompeDeduite(serie, bas, haut);
    let d = fenetre ? durees(serie.t, u, fenetre[0], fenetre[1]) : null;
    if (!d || !(d.marche > 0 && d.arret > 0)) d = durees(serie.t, u);
    if (fixeT) A = D / Math.max(0.3, 1 - bloque.tau * (1 / d.marche + 1 / d.arret));
    else if (!(A > D)) A = D;
    vm = A / d.marche; vd = A / d.arret;
  } else ({ montee: vm, descente: vd } = pentes(serie));
  if (!(vm > 0 && vd > 0)) return null;
  const tau = fixeT ? bloque.tau : Math.min(RETARD_MAX, Math.max(0, (A - D) / (vm + vd)) || 0);
  const fixeP = Number.isFinite(bloque.Qp), fixeR = Number.isFinite(bloque.Qs);
  let Sa = S;
  if (!bloque.S && (fixeP || fixeR)) {
    const ideale = fixeP && fixeR ? (bloque.Qs ** 2 + (bloque.Qp - bloque.Qs) ** 2) / (bloque.Qs * vd + (bloque.Qp - bloque.Qs) * vm)
      : fixeP ? bloque.Qp / (vm + vd) : bloque.Qs / vd;
    if (ideale > 0) Sa = Math.min(S * (1 + MARGE_S), Math.max(S * (1 - MARGE_S), ideale));
  }
  // un débit bloqué garde sa valeur ; pompe bloquée : le robinet fait le meilleur compromis entre montées et descentes
  const Qs = fixeR ? bloque.Qs : fixeP ? Math.max(0, (Sa * vd + bloque.Qp - Sa * vm) / 2) : Sa * vd;
  const Qp = fixeP ? bloque.Qp : Sa * vm + Qs;
  return Qs >= 0 && Qp > Qs ? { Qp, Qs, S: Sa, tau } : null;
}
