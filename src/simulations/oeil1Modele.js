// Modèle de la simulation 416 « L'œil : voir net, accommoder, corriger » (première STL, SPCL, Image : image, couleur et vision).
// Œil réduit : lentille mince convergente (cornée + cristallin) de vergence C, rétine (écran) à la distance L derrière elle.
// Calcul en vergences (dioptries, δ = m⁻¹) et en millimètres : un objet à la distance D (mm, devant l'œil) donne une image nette sur la rétine si
//   C = 1000 / L + 1000 / D   (relation de conjugaison de la lentille mince, utilisée en interne seulement : jamais demandée à l'élève de 1STL dans cette simulation).
// Accommodation : C varie de la vergence au repos C0 = 1000 / 17 δ (f′ = 17,0 mm) à C0 + amplitude (4 δ, valeur conventionnelle : punctum proximum à 25 cm).
// Défauts « axiaux » : l'œil myope est trop long (L > 17 mm), l'œil hypermétrope trop court (L < 17 mm), avec le même cristallin (simplification annoncée).
// Lentille de contact correctrice : accolée au cristallin, sa vergence s'ajoute (lentilles minces accolées).
// Image jugée nette si l'écart de vergence est au plus de 0,1 δ (choix de la simulation, plus strict que la profondeur de champ réelle de l’œil, de l’ordre de 0,3 δ).
export const NB = ' ';
export const nbf = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',').replace('-', '−') : '—');
export const L0 = 17, C0 = 1000 / L0, AMP = 4, TOL_DELTA = 0.1, INFINI = 1e9, TAU_PERSIST = 50;   // mm, δ, δ, δ, mm, ms
export const DP_DEFAUT = 4;   // diamètre de la pupille (mm)

export const YEUX = {
  normal: { id: 'normal', nom: 'œil sans défaut', L: 17 },
  myope: { id: 'myope', nom: 'œil myope (trop long)', L: 17.5 },
  hyper: { id: 'hyper', nom: 'œil hypermétrope (trop court)', L: 16.5 },
};
// vergence nécessaire pour voir net un objet à D (mm) ; D ≥ INFINI : objet à l'infini
export const cNecessaire = (D, L) => 1000 / L + (D >= INFINI ? 0 : 1000 / D);
export const fDeC = C => 1000 / C;                                    // distance focale (mm)
// vergence réglée par un effort d'accommodation x (0 à 1)
export const cAccommode = (x, amp = AMP) => C0 + amp * Math.max(0, Math.min(1, x));
// position de l'image (mm derrière la lentille) ; null s'il n'y a pas d'image réelle
export function positionImage(D, Ctot) {
  const v = Ctot / 1000 - (D >= INFINI ? 0 : 1 / D);
  return v > 1e-9 ? 1 / v : null;
}
export const ecartDelta = (D, L, Ctot) => Ctot - cNecessaire(D, L);  // > 0 : image devant la rétine (trop convergent) ; < 0 : derrière
export const nette = (D, L, Ctot) => Math.abs(ecartDelta(D, L, Ctot)) <= TOL_DELTA + 1e-9;
// accommodation automatique : l'œil prend la vergence la plus proche de celle qu'il faudrait, dans sa plage
export function cAuto(D, L, cv = 0, amp = AMP) {
  const besoin = cNecessaire(D, L) - cv;
  return Math.max(C0, Math.min(C0 + amp, besoin)) + cv;
}
export const effortAuto = (D, L, cv = 0, amp = AMP) => (cAuto(D, L, cv, amp) - cv - C0) / amp;
// punctum remotum (point le plus éloigné vu net, œil au repos) et punctum proximum (le plus proche, accommodation maximale), en mm ; INFINI si à l'infini ; null si aucun point réel
export function puncta(L, cv = 0, amp = AMP) {
  const dist = Cmax => { const e = Cmax - 1000 / L; return e <= 1e-9 ? (Math.abs(e) <= 1e-9 ? INFINI : null) : 1000 / e; };
  const pr = dist(C0 + cv), pp = dist(C0 + amp + cv);
  return { pr: pr === null ? INFINI : pr, pp, prVirtuel: pr === null };   // prVirtuel : l'œil (hypermétrope) doit accommoder même pour l'infini
}
// verre correcteur (lentille de contact) arrondi au quart de dioptrie, comme chez l'opticien
export const verreCorrecteur = L => Math.round((1000 / L - C0) * 4) / 4;
export const typeVerre = cv => (cv < -1e-9 ? 'divergente' : cv > 1e-9 ? 'convergente' : 'aucune');
// taille de la tache sur la rétine (mm) pour un point de l'axe : pupille × |écart| / position de l'image
export function tache(D, L, Ctot, dp = DP_DEFAUT) {
  const p = positionImage(D, Ctot);
  if (p === null) return dp;
  return dp * Math.abs(L - p) / p;
}
// distance en texte
export const distTexte = D => (D >= INFINI ? 'très loin (à l’infini)' : D >= 1000 ? `${nbf(D / 1000, D % 1000 ? 1 : 0)}${NB}m` : `${nbf(D / 10, 0)}${NB}cm`);

// ---------- persistance rétinienne ----------
// des éclairs brefs reviennent toutes les T ms ; la sensation dure TAU_PERSIST ms après chaque éclair : continue si T ≤ TAU_PERSIST
export const continue_ = f => 1000 / f <= TAU_PERSIST + 1e-9;
export const fMin = (tau = TAU_PERSIST) => 1000 / tau;

// ---------- rayons pour le schéma (mm) : objet AB à la distance D, rayon par O et rayons du bord de la pupille ----------
export function rayons(AB, D, Ctot, dp = DP_DEFAUT) {
  const f = fDeC(Ctot);
  const un = (id, yl) => {
    const pIn = D >= INFINI ? 0 : (yl - AB) / D;
    const pOut = pIn - yl / f;
    return { id, yl, pIn, pOut, yAvant: x => yl + pIn * x, yApres: x => yl + pOut * x };
  };
  return { liste: [un('centre', 0), un('haut', dp / 2), un('bas', -dp / 2)], OAp: positionImage(D, Ctot) };
}

// ---------- défi 1 : quel œil, quelle correction ? ----------
const L_DEFI = [16.4, 16.6, 16.8, 17, 17, 17.2, 17.4, 17.6];
export function tirageDefiOeil(rnd = Math.random) {
  const L = L_DEFI[Math.floor(rnd() * L_DEFI.length)];
  const p = puncta(L), type = L < 17 - 1e-9 ? 'hyper' : L > 17 + 1e-9 ? 'myope' : 'normal';
  return { L, pp: Math.round(p.pp / 10), pr: p.prVirtuel || p.pr >= INFINI ? null : Math.round(p.pr / 10), effortInfini: p.prVirtuel, type, verre: type === 'myope' ? 'divergente' : type === 'hyper' ? 'convergente' : 'aucune', repType: '', repVerre: '' };
}
export function diagDefiOeil(d) {
  if (!d.repType || !d.repVerre) return { ok: false, msg: 'Choisissez le type d’œil et la lentille correctrice.' };
  const okT = d.repType === d.type, okV = d.repVerre === d.verre;
  if (okT && okV) return { ok: true, msg: d.type === 'normal' ? '✓ Œil sans défaut : il voit net de 25 cm à l’infini, aucune correction.' : d.type === 'myope' ? '✓ Œil myope : il ne voit pas net au loin (trop convergent), une lentille divergente le corrige.' : '✓ Œil hypermétrope : il accommode même pour voir loin et ne voit pas net de près (pas assez convergent), une lentille convergente le corrige.' };
  if (!okT) {
    if (d.type === 'myope') return { ok: false, msg: 'Regardez le point le plus éloigné vu net : il n’est pas à l’infini. Quel œil ne voit pas net de loin ?' };
    if (d.type === 'hyper') return { ok: false, msg: 'Cet œil doit accommoder même pour voir à l’infini, et son point le plus proche est loin. Quel œil est trop court ?' };
    return { ok: false, msg: 'Point le plus proche vers 25 cm, vision nette au loin sans effort : y a-t-il vraiment un défaut ?' };
  }
  return { ok: false, msg: d.type === 'normal' ? 'Un œil sans défaut n’a besoin d’aucune lentille.' : d.type === 'myope' ? 'Le type est juste, mais l’œil myope est trop convergent : il faut diminuer la vergence, donc une lentille divergente.' : 'Le type est juste, mais l’œil hypermétrope n’est pas assez convergent : il faut ajouter une lentille convergente.' };
}

// ---------- défi 2 : accommoder (ou dire que c'est impossible) ----------
const D_DEFI = [120, 150, 200, 250, 300, 400, 600, 1000, 3000, INFINI];
const YEUX_DEFI = ['normal', 'normal', 'myope', 'hyper'];
export function tirageDefiAcc(rnd = Math.random) {
  let d;
  do {
    const oeil = YEUX_DEFI[Math.floor(rnd() * YEUX_DEFI.length)], D = D_DEFI[Math.floor(rnd() * D_DEFI.length)], L = YEUX[oeil].L;
    const besoin = cNecessaire(D, L), possible = besoin >= C0 - TOL_DELTA && besoin <= C0 + AMP + TOL_DELTA;
    const marge = Math.min(Math.abs(besoin - (C0 - TOL_DELTA)), Math.abs(besoin - (C0 + AMP + TOL_DELTA)));
    d = { oeil, D, L, possible, x: 0, impossible: false, marge };
  } while (d.marge < 0.15);     // pas de cas à la limite exacte
  return d;
}
export function diagDefiAcc(d) {
  if (d.impossible) return d.possible ? { ok: false, msg: 'Pourtant, en réglant l’effort d’accommodation, l’image peut se former sur la rétine : essayez tout le curseur.' } : { ok: true, msg: '✓ Exact : même avec l’effort maximal (ou au repos), l’image ne se forme pas sur la rétine. Cet objet ne peut pas être vu net par cet œil sans correction.' };
  const C = cAccommode(d.x);
  if (nette(d.D, d.L, C)) return { ok: true, msg: `✓ Image nette : f′ = ${nbf(fDeC(C), 1)} mm, effort d’accommodation ${nbf(d.x * 100, 0)} %.` };
  if (!d.possible) return { ok: false, msg: 'Aucun réglage ne donne une image nette : cochez « Impossible de voir net ».' };
  return { ok: false, msg: ecartDelta(d.D, d.L, C) > 0 ? 'L’image se forme devant la rétine : le cristallin est trop convergent, diminuez l’effort.' : 'L’image se forme derrière la rétine : le cristallin n’est pas assez convergent, augmentez l’effort.' };
}
