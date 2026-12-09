// ════════════════════════════════════════════════════════════════════════════
//  EXERCICES « CONSTRUIRE UN MONTAGE » (S'APP : représenter la situation par un schéma) : le modèle, sans DOM.
//  L'élève pose des pièces sur une paillasse ; elles s'emboîtent par leurs points d'accroche (texteDessin.js : ANCRES).
//  Chaque accroche est mémorisée comme un LIEN sur la pièce « enfant » (celle qui entre, qui est posée, tenue ou branchée) :
//    { h : pièce hôte (ou 'banc'), a : n° de mon point, b : n° du point de l'hôte, porte : l'hôte emporte l'enfant quand on le déplace }.
//  La vérification lit ces liens (et non les pixels) : règles écrites dans les exercices (exosMontages.js).
//  Testé par montageExo.test.mjs.
// ════════════════════════════════════════════════════════════════════════════
import { VERRERIE, ancresMonde, elementSvg } from './texteDessin.js';

export const LARG = 640, HAUT = 600, BANC = 556;      // zone de travail ; BANC : dessus de la paillasse
export const TAILLES = {
  ballon: 122, bicol: 124, tricol: 128, becher: 108, erlenmeyer: 110, chauffeBallon: 82, bunsen: 120, elevateur: 44,
  refrigerant: 228, vigreux: 168, coude: 80, thermometre: 112, ampoule: 170, ampouleCoulee: 158, bouchon: 20, pierrePonce: 13, potence: 320,
};
export const NOMS = {
  ballon: 'Ballon à fond rond', bicol: 'Ballon bicol', tricol: 'Ballon tricol', becher: 'Bécher', erlenmeyer: 'Erlenmeyer', chauffeBallon: 'Chauffe-ballon',
  bunsen: 'Bec Bunsen', elevateur: 'Support élévateur', refrigerant: 'Réfrigérant à eau', vigreux: 'Colonne de Vigreux', coude: 'Tête de distillation',
  thermometre: 'Thermomètre', ampoule: 'Ampoule à décanter', ampouleCoulee: 'Ampoule de coulée', bouchon: 'Bouchon', pierrePonce: 'Pierre ponce',
  potence: 'Potence avec pince', eauIn: 'Arrivée d’eau froide (robinet)', eauOut: 'Sortie d’eau (vers l’évier)',
};
const RECEPTEURS = new Set(['erlenmeyer', 'becher', 'eprouvette', 'fiole']);   // un récipient de recueil n'emporte pas ce qui coule dedans
const TENABLES = new Set(['ballon', 'bicol', 'tricol', 'refrigerant', 'vigreux', 'erlenmeyer', 'ampoule', 'ampouleCoulee', 'burette']);
const COUCHE = { potence: 0, elevateur: 1, eauIn: 5, eauOut: 5, chauffeBallon: 3, bunsen: 3, pierrePonce: 6, bouchon: 6, thermometre: 5 };
export const couche = p => COUCHE[p.v] ?? 4;
export const estTuyau = p => p.v === 'eauIn' || p.v === 'eauOut';
const rad = d => d * Math.PI / 180;
const r1 = v => Math.round(v * 10) / 10;

// ── création ──
export function creerPiece(v, uid, opt = {}) {
  if (v === 'eauIn' || v === 'eauOut') return { uid, v, x1: 0, y1: 0, x2: 70, y2: 60, qx: 40, qy: 50, liens: [] };
  const d = VERRERIE[v], h = opt.h || TAILLES[v] || d.hauteur;
  const p = { uid, v, x: 0, y: 0, w: r1(h * d.ratio), h, rot: 0, liens: [] };
  if (d.int && opt.r) { p.r = opt.r; p.n = opt.n ?? d.n0; } else if (d.sol) p.r = d.rdef;
  if (v === 'thermometre') { p.r = '#dc2626'; p.n = 0.4; }
  return p;
}
const verre = p => ({ t: 'verre', v: p.v, x: p.x, y: p.y, w: p.w, h: p.h, rot: p.rot || 0 });
export function ancres(p) {
  if (estTuyau(p)) return [{ k: 'bout', x: p.x1, y: p.y1, n: 0, o: {} }];
  return ancresMonde(verre(p));
}
export const centre = p => (estTuyau(p) ? { x: (p.x1 + p.x2) / 2, y: (p.y1 + p.y2) / 2 } : { x: p.x + p.w / 2, y: p.y + p.h / 2 });
// boîte englobante (rotation comprise)
export function boitePiece(p) {
  if (estTuyau(p)) { const xs = [p.x1, p.x2, p.qx], ys = [p.y1, p.y2, p.qy]; return { x: Math.min(...xs) - 6, y: Math.min(...ys) - 6, w: Math.max(...xs) - Math.min(...xs) + 12, h: Math.max(...ys) - Math.min(...ys) + 12 }; }
  const c = centre(p), a = rad(p.rot || 0), co = Math.abs(Math.cos(a)), si = Math.abs(Math.sin(a));
  const w = p.w * co + p.h * si, h = p.w * si + p.h * co;
  return { x: c.x - w / 2, y: c.y - h / 2, w, h };
}
// point local (boîte 100 × 100) → dessin
export function local(p, ax, ay) {
  const c = centre(p), a = rad(p.rot || 0), x = p.x + ax / 100 * p.w - c.x, y = p.y + ay / 100 * p.h - c.y;
  return { x: c.x + x * Math.cos(a) - y * Math.sin(a), y: c.y + x * Math.sin(a) + y * Math.cos(a) };
}

// ── déplacements ──
export function translater(p, dx, dy) {
  if (estTuyau(p)) return { ...p, x1: p.x1 + dx, y1: p.y1 + dy, x2: p.x2 + dx, y2: p.y2 + dy, qx: p.qx + dx, qy: p.qy + dy };
  return { ...p, x: p.x + dx, y: p.y + dy };
}
function tournerAutour(p, cx, cy, da) {
  const a = rad(da), c = Math.cos(a), s = Math.sin(a), T = (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  if (estTuyau(p)) { const [x1, y1] = T(p.x1, p.y1), [x2, y2] = T(p.x2, p.y2), [qx, qy] = T(p.qx, p.qy); return { ...p, x1, y1, x2, y2, qx, qy }; }
  const k = centre(p), [nx, ny] = T(k.x, k.y);
  return { ...p, x: nx - p.w / 2, y: ny - p.h / 2, rot: normAngle((p.rot || 0) + da) };
}
const normAngle = a => { let r = ((a + 180) % 360 + 360) % 360 - 180; if (Math.abs(r + 180) < 1e-9) r = 180; return r1(r); };
const parUid = (l, u) => l.find(p => p.uid === u);

// Pièces emportées quand on déplace « uid » : ce qui est emboîté dedans, posé dessus ou tenu par elle (sauf ce qu'une autre potence tient)
export function groupe(pieces, uid, tout = false) {
  const S = new Set([uid]);
  let change = true;
  while (change) {
    change = false;
    for (const c of pieces) {
      if (S.has(c.uid)) continue;
      if (!c.liens.some(l => S.has(l.h) && l.porte)) continue;
      const tenuAilleurs = c.liens.some(l => !S.has(l.h) && l.h !== 'banc' && parUid(pieces, l.h)?.v === 'potence');
      if (tenuAilleurs && !tout) continue;
      S.add(c.uid); change = true;
    }
  }
  return S;
}
// Déplace le groupe de uid de (dx, dy) depuis les positions « depart » (aperçu pendant le glissement)
export function deplacerGroupe(depart, uid, dx, dy, S = groupe(depart, uid)) {
  return depart.map(p => (S.has(p.uid) ? translater(p, dx, dy) : p));
}
// Après un déplacement : les liens entre le groupe déplacé et le reste sont rompus
export function detacher(pieces, S) {
  return pieces.map(p => {
    const liens = p.liens.filter(l => l.h === 'banc' ? !S.has(p.uid) : S.has(p.uid) === S.has(l.h));
    return liens.length === p.liens.length ? p : { ...p, liens };
  });
}

// ── accroches ──
const PAIRES_EXO = { col: ['pointe', 'bouchon'], pointe: ['col'], bouchon: ['col'], fond: ['plateau'], plateau: ['fond'], tenue: ['pince'], pince: ['tenue'], dedans: ['grain'], grain: ['dedans'], bout: ['eau'], eau: ['bout'] };
// Qui est l'enfant dans la paire (mon point m) ↔ (point b d'une autre pièce) ? true : c'est moi
const HOTES = new Set(['col', 'plateau', 'pince', 'dedans', 'eau']);
function moiEnfant(m, b) {
  if (m.k === 'col' && b.k === 'pointe') return !!b.o.h;          // le bras latéral d'une tête de distillation porte le réfrigérant
  if (m.k === 'pointe' && b.k === 'col') return !m.o.h;
  return !HOTES.has(m.k);
}
// Angle imposé à la pièce enfant, ou null (garde son angle)
function angleImpose(enfant, ke, hote, oh) {
  if (ke === 'fond' || ke === 'grain') return 0;
  if (ke === 'pointe' || ke === 'bouchon') return normAngle((hote.rot || 0) + (oh.r || 0));
  if (ke === 'col') return normAngle((hote.rot || 0) + (oh.r || 0));
  return null;
}
// Place l'enfant (point n° a) sur l'hôte (point n° b) : rotation imposée, profondeur d'insertion, puis translation. Renvoie la pièce placée.
export function placerSur(enfant, a, hote, b) {
  const ah = hote === 'banc' ? null : ancres(hote)[b];
  let e = enfant;
  const ae0 = ancres(e)[a];
  if (hote !== 'banc') {
    const ang = angleImpose(e, ae0.k, hote, ah.o);
    if (ang != null && !estTuyau(e)) e = { ...e, rot: ang };
  }
  const ae = ancres(e)[a];
  let tx, ty;
  if (hote === 'banc') { tx = ae.x; ty = BANC; } else { tx = ah.x; ty = ah.y; }
  if (hote !== 'banc') {
    const ang = rad(e.rot || 0), ux = -Math.sin(ang), uy = Math.cos(ang);   // axe de la pièce, vers le bas
    if (ae.k === 'pointe' && ah.k === 'col') {
      const prof = ae.o.plonge && ah.o.p != null ? ah.o.p / 100 * hote.h : Math.min(9, hote.h * 0.07);
      tx += prof * ux; ty += prof * uy;
    } else if (ae.k === 'col' && ah.k === 'pointe') { tx -= 6 * ux; ty -= 6 * uy; }
    else if (ae.k === 'bouchon') { tx += 3 * ux; ty += 3 * uy; }
  }
  return translater(e, tx - ae.x, ty - ae.y);
}
// Accroches possibles de la pièce p avec les pièces hors du groupe S (elle peut être l'enfant ou l'hôte)
function candidats(pieces, p, S) {
  const out = [];
  for (const m of ancres(p)) {
    if (m.k === 'fond') out.push({ a: m.n, hote: 'banc', b: 0, d: Math.abs(m.y - BANC) });
    for (const o of pieces) {
      if (S.has(o.uid) || estTuyau(o)) continue;
      for (const b of ancres(o)) {
        if (!(PAIRES_EXO[m.k] || []).includes(b.k) || m.k === 'eau') continue;
        if (b.k === 'pince' || m.k === 'pince') continue;                 // la potence a sa propre règle
        out.push({ a: m.n, hote: o.uid, b: b.n, d: Math.hypot(b.x - m.x, b.y - m.y) });
      }
    }
  }
  return out;
}
// Meilleure accroche de la pièce uid à moins de « seuil » (ou null). Les pièces spéciales (potence, élévateur, tuyaux) ont leur règle.
export function chercherAccroche(pieces, uid, seuil = 42, S = groupe(pieces, uid)) {
  const p = parUid(pieces, uid); if (!p) return null;
  if (p.v === 'potence') return accrochePotence(pieces, p, S);
  if (p.v === 'elevateur') return accrocheElevateur(pieces, p, S);
  if (estTuyau(p)) {
    let mieux = null;
    for (const o of pieces) if (!S.has(o.uid)) for (const b of ancres(o)) if (b.k === 'eau') {
      const d = Math.min(Math.hypot(b.x - p.x1, b.y - p.y1), Math.hypot(b.x - p.x2, b.y - p.y2) + 6);   // l'un ou l'autre bout
      if (d < seuil * 1.6 && (!mieux || d < mieux.d) && !pieces.some(t => t.uid !== p.uid && estTuyau(t) && t.liens.some(l => l.h === o.uid && l.b === b.n))) mieux = { d, hote: o.uid, b: b.n, x: b.x, y: b.y, type: 'tuyau' };
    }
    return mieux;
  }
  let mieux = null;
  const cs = candidats(pieces, p, S);
  for (const c of cs) if (c.hote !== 'banc' && c.d < seuil && (!mieux || c.d < mieux.d)) mieux = c;   // une pièce de verrerie d'abord,
  if (!mieux) for (const c of cs) if (c.hote === 'banc' && c.d < seuil && (!mieux || c.d < mieux.d)) mieux = c;   // la paillasse ensuite
  if (!mieux) return null;
  const h = mieux.hote === 'banc' ? null : parUid(pieces, mieux.hote);
  const pt = h ? ancres(h)[mieux.b] : { x: ancres(p)[mieux.a].x, y: BANC };
  return { ...mieux, x: pt.x, y: pt.y };
}
function accrochePotence(pieces, p, S) {
  const pince = ancres(p).find(a => a.k === 'pince');
  let mieux = null;
  for (const o of pieces) {
    if (S.has(o.uid) || !TENABLES.has(o.v)) continue;
    if (o.liens.some(l => parUid(pieces, l.h)?.v === 'potence')) continue;   // déjà tenu
    for (const t of ancres(o)) if (t.k === 'tenue') {
      const d = Math.hypot(t.x - pince.x, (t.y - pince.y) * 0.5);
      if (d < 120 && (!mieux || d < mieux.d)) mieux = { d, hote: o.uid, b: t.n, x: t.x, y: t.y, type: 'potence' };
    }
  }
  return mieux;
}
function accrocheElevateur(pieces, p, S) {
  const c = centre(p);
  let mieux = null;
  for (const o of pieces) {
    if (S.has(o.uid) || estTuyau(o) || o.v === 'potence') continue;
    const f = ancres(o).find(a => a.k === 'fond'); if (!f) continue;
    if (f.y > BANC - 10 || o.liens.some(l => ancres(o)[l.a]?.k === 'fond')) continue;   // déjà posé
    const d = Math.abs(f.x - c.x) + Math.max(0, p.y - f.y) * 0.3;
    if (Math.abs(f.x - c.x) < 70 && (!mieux || d < mieux.d)) mieux = { d, hote: o.uid, b: f.n, x: f.x, y: f.y, type: 'elevateur' };
  }
  if (mieux) return mieux;
  // sinon : glissé sous une pièce posée sur la paillasse → on la soulève (avec tout ce qu'elle porte)
  for (const o of pieces) {
    if (S.has(o.uid) || estTuyau(o) || o.v === 'potence' || o.v === 'elevateur') continue;
    const f = ancres(o).find(a => a.k === 'fond'); if (!f || Math.abs(f.y - BANC) > 2) continue;
    const d = Math.abs(f.x - c.x);
    if (d < 60 && c.y > f.y - 90 && (!mieux || d < mieux.d)) mieux = { d, hote: o.uid, b: f.n, x: f.x, y: f.y, type: 'souleve' };
  }
  return mieux;
}

// Pose la pièce uid à l'endroit où elle a été lâchée : liens rompus avec ce qui ne bouge pas, puis accroche si possible
export function poser(pieces, uid, seuil = 42) {
  const S = groupe(pieces, uid);
  let l = rentrer(detacher(pieces, S), S);
  const p = parUid(l, uid);
  const acc = chercherAccroche(l, uid, seuil, S);
  if (!acc) {
    if (p.v === 'potence') return remplacerGroupe(l, S, p, posePotenceLibre(p));
    if (p.v === 'elevateur') return remplacerGroupe(l, S, p, { ...p, h: 40, y: BANC - 40, liens: [{ h: 'banc', a: 1, b: 0 }] });
    return reformerTuyaux(l);
  }
  return reformerTuyaux(accrocher(l, uid, acc, S));
}
// Un groupe lâché en partie hors de la zone y est ramené (sinon on ne pourrait plus l'attraper)
export function rentrer(pieces, S) {
  const bs = pieces.filter(p => S.has(p.uid)).map(boitePiece); if (!bs.length) return pieces;
  const x0 = Math.min(...bs.map(b => b.x)), x1 = Math.max(...bs.map(b => b.x + b.w)), y0 = Math.min(...bs.map(b => b.y)), y1 = Math.max(...bs.map(b => b.y + b.h));
  const dx = x0 < 4 ? 4 - x0 : x1 > LARG - 4 ? Math.max(4 - x0, LARG - 4 - x1) : 0, dy = y0 < 4 ? 4 - y0 : y1 > HAUT - 4 ? Math.max(4 - y0, HAUT - 4 - y1) : 0;
  return dx || dy ? pieces.map(p => (S.has(p.uid) ? translater(p, dx, dy) : p)) : pieces;
}
// Applique une accroche trouvée (ou imposée, pour les montages de référence)
export function accrocher(pieces, uid, acc, S = groupe(pieces, uid)) {
  const p = parUid(pieces, uid);
  if (acc.type === 'potence') {
    const o = parUid(pieces, acc.hote), t = ancres(o)[acc.b];
    const h = Math.max(150, Math.min(560, (BANC - t.y) / 0.75));
    let q = null, score = Infinity;
    for (const fx of [0, 1]) {
      let c = { ...p, h: r1(h), w: 150, rot: 0, fx, liens: [] };
      const pi = ancres(c).find(a => a.k === 'pince');
      c = translater(c, t.x - pi.x, t.y - pi.y);
      const tige = c.x + (fx ? 0.84 : 0.16) * c.w, haut = c.y + 0.02 * c.h, bras = [Math.min(tige, t.x), Math.max(tige, t.x)];
      const sc = pieces.filter(x => x.uid !== o.uid && x.uid !== p.uid && !estTuyau(x)).reduce((n, x) => {
        const b = boitePiece(x);
        return n + (b.x < tige + 6 && tige - 6 < b.x + b.w && b.y < BANC && haut < b.y + b.h ? 1 : 0) + (b.x < bras[1] - 14 && bras[0] < b.x + b.w && b.y < t.y && t.y < b.y + b.h ? 1 : 0);
      }, 0) + (tige < 8 || tige > LARG - 8 ? 5 : 0);
      if (sc < score) { score = sc; q = c; }
    }
    const pi = ancres(q).find(a => a.k === 'pince');
    const l = remplacerGroupe(pieces, S, p, q);
    return l.map(x => (x.uid === o.uid ? { ...x, liens: [...x.liens.filter(k => k.a !== t.n), { h: q.uid, a: t.n, b: pi.n, porte: true }] } : x));
  }
  if (acc.type === 'elevateur') {
    const o = parUid(pieces, acc.hote), f = ancres(o)[acc.b];
    const h = r1(Math.max(12, Math.min(240, BANC - f.y)));
    const w = r1(Math.max(60, Math.min(110, boitePiece(o).w * 0.95)));
    const q = { ...p, h, w, x: f.x - w / 2, y: BANC - h, rot: 0, liens: [{ h: 'banc', a: 1, b: 0 }] };
    const l = remplacerGroupe(pieces, S, p, q);
    return l.map(x => (x.uid === o.uid ? { ...x, liens: [...x.liens.filter(k => k.a !== f.n), { h: q.uid, a: f.n, b: 0, porte: true }] } : x));
  }
  if (acc.type === 'souleve') {
    const dh = TAILLES.elevateur, T = groupe(pieces, acc.hote, true);
    let l = pieces.map(x => (T.has(x.uid) ? translater(x, 0, -dh) : x));
    l = l.map(x => (x.uid === acc.hote ? { ...x, liens: x.liens.filter(k => k.h !== 'banc') } : x));
    const o = parUid(l, acc.hote), f = ancres(o)[acc.b];
    l = accrocher(l, uid, { type: 'elevateur', hote: o.uid, b: f.n }, S);
    // les potences qui tiennent une pièce soulevée suivent
    for (const c of l.filter(x => T.has(x.uid))) for (const k of c.liens) {
      const pot = parUid(l, k.h); if (!pot || pot.v !== 'potence') continue;
      l = accrocher(l, pot.uid, { type: 'potence', hote: c.uid, b: k.a }, new Set([pot.uid]));
    }
    return l;
  }
  if (acc.type === 'tuyau') {
    const o = parUid(pieces, acc.hote), b = ancres(o)[acc.b];
    const lx = ANCRES_EAU_X(o, b.n), a = rad(o.rot || 0), nx = lx * Math.cos(a), ny = lx * Math.sin(a);   // normale au réfrigérant, côté de l'embout
    const sens = Math.abs(nx) > 0.2 ? Math.sign(nx) : 1, bas = b.y >= Math.max(...ancres(o).filter(k => k.k === 'eau').map(k => k.y)) - 0.5;
    const x2 = bas ? b.x + nx * 45 + sens * 40 : b.x + nx * 70 + sens * 70, y2 = Math.min(BANC - 10, bas ? b.y + ny * 45 + 95 : b.y + ny * 70 + 30);
    const cx = b.x + nx * 60, cy = b.y + ny * 60;
    const q = { ...p, x1: b.x, y1: b.y, x2, y2, qx: 0.25 * b.x + 0.5 * cx + 0.25 * x2, qy: 0.25 * b.y + 0.5 * cy + 0.25 * y2, liens: [{ h: o.uid, a: 0, b: b.n, porte: true }] };
    return remplacerGroupe(pieces, S, p, q);
  }
  // accroche ordinaire
  const hote = acc.hote === 'banc' ? 'banc' : parUid(pieces, acc.hote);
  const mes = ancres(p), km = mes[acc.a]?.k;
  if (hote !== 'banc') {
    if (!moiEnfant(mes[acc.a], ancres(hote)[acc.b])) {
      // je suis l'hôte : je me place pour que le point de l'autre tombe dans le mien (l'autre ne bouge pas)
      const enfantPlace = placerSur(hote, acc.b, p, acc.a), dx = ancres(hote)[acc.b].x - ancres(enfantPlace)[acc.b].x, dy = ancres(hote)[acc.b].y - ancres(enfantPlace)[acc.b].y;
      const porte = !(km === 'col' && RECEPTEURS.has(p.v));
      return pieces.map(x => (S.has(x.uid) ? translater(x, dx, dy) : x)).map(x => (x.uid === hote.uid ? { ...x, liens: [...x.liens.filter(k => k.a !== acc.b), { h: p.uid, a: acc.b, b: acc.a, porte }] } : x));
    }
  }
  const place = placerSur(p, acc.a, hote, acc.b);
  const da = (place.rot || 0) - (p.rot || 0);
  let l = pieces;
  if (Math.abs(da) > 0.01) { const c = centre(p); l = l.map(x => (S.has(x.uid) ? tournerAutour(x, c.x, c.y, da) : x)); }
  const p2 = parUid(l, uid), ae = ancres(p2)[acc.a], ap = ancres(place)[acc.a];
  l = l.map(x => (S.has(x.uid) ? translater(x, ap.x - ae.x, ap.y - ae.y) : x));
  const porte = hote === 'banc' ? false : !(ancres(hote)[acc.b].k === 'col' && RECEPTEURS.has(hote.v));
  return l.map(x => (x.uid === uid ? { ...x, liens: [...x.liens.filter(k => k.a !== acc.a), { h: hote === 'banc' ? 'banc' : hote.uid, a: acc.a, b: acc.b, porte }] } : x));
}
// côté de l'embout d'eau n° n : -1 à gauche, +1 à droite (repère de la pièce)
const ANCRES_EAU_X = (o, n) => (ancresMonde({ ...verre(o), rot: 0 })[n].x < o.x + o.w / 2 ? -1 : 1);
function posePotenceLibre(p) { const h = TAILLES.potence; return { ...p, h, w: 150, rot: 0, fx: 0, y: BANC - h * 0.99, liens: [] }; }
function remplacerGroupe(pieces, S, avant, apres) {
  const dx = (apres.x ?? 0) - (avant.x ?? 0), dy = (apres.y ?? 0) - (avant.y ?? 0);
  return pieces.map(x => (x.uid === avant.uid ? apres : S.has(x.uid) && !estTuyau(apres) ? translater(x, dx, dy) : x));
}
// Tourner une pièce (et ce qu'elle emporte) : elle quitte ses supports
export function tourner(pieces, uid, da) {
  const S = groupe(pieces, uid), p = parUid(pieces, uid), c = centre(p);
  return reformerTuyaux(detacher(pieces, S).map(x => (S.has(x.uid) ? tournerAutour(x, c.x, c.y, da) : x)));
}
// Les tuyaux branchés suivent leur point d'eau (forme recalculée)
export function reformerTuyaux(pieces) {
  let l = pieces;
  for (const t of pieces) if (estTuyau(t) && t.liens.length) {
    const r = parUid(l, t.liens[0].h); if (!r) continue;
    l = accrocher(l.map(x => (x.uid === t.uid ? { ...x, liens: [] } : x)), t.uid, { type: 'tuyau', hote: r.uid, b: t.liens[0].b }, new Set([t.uid]));
  }
  return l;
}
export function retirer(pieces, uid) {
  return pieces.filter(p => p.uid !== uid).map(p => (p.liens.some(l => l.h === uid) ? { ...p, liens: p.liens.filter(l => l.h !== uid) } : p));
}
// Place libre pour une pièce ajoutée d'un clic : sur la paillasse si elle a un fond, sinon en l'air, à gauche
export function placeLibre(pieces, p) {
  const aFond = ancres(p).some(a => a.k === 'fond');
  const occupe = pieces.map(boitePiece);
  const xs = []; for (let x = 16; x < LARG - p.w - 10; x += 14) xs.push(x);
  xs.sort((a, b) => Math.abs(a + p.w / 2 - LARG * 0.42) - Math.abs(b + p.w / 2 - LARG * 0.42));   // au milieu d'abord
  for (const x of xs) {
    const q = aFond ? { ...p, x, y: BANC - p.h * (ancres(p).find(a => a.k === 'fond').y - p.y) / p.h } : { ...p, x, y: Math.max(16, BANC * 0.42 - p.h / 2) };
    const b = boitePiece(q);
    if (!occupe.some(o => o.x < b.x + b.w + 6 && b.x < o.x + o.w + 6 && o.y < b.y + b.h && b.y < o.y + o.h)) return aFond ? { ...q, liens: [{ h: 'banc', a: ancres(p).find(a => a.k === 'fond').n, b: 0 }] } : q;
  }
  return aFond ? { ...p, x: 20, y: BANC - p.h, liens: [{ h: 'banc', a: ancres(p).find(a => a.k === 'fond').n, b: 0 }] } : { ...p, x: 20, y: Math.max(16, BANC * 0.42 - p.h / 2) };
}
export function ajouterLibre(pieces, v, uid, opt) {
  let p = creerPiece(v, uid, opt);
  if (estTuyau(p)) { const x = LARG - 190 + pieces.filter(estTuyau).length * 90, y = BANC * 0.42; p = { ...p, x1: x, y1: y, x2: x + 50, y2: y + 80, qx: x + 8, qy: y + 62 }; return [...pieces, p]; }
  if (v === 'potence') { p = posePotenceLibre(p); p = { ...p, x: LARG - p.w - 20 }; return [...pieces, p]; }
  return [...pieces, placeLibre(pieces, p)];
}

// ── lecture du montage (pour les règles) ──
export function analyser(pieces) {
  const P = v => pieces.filter(p => p.v === v);
  const hote = (p, l) => (l.h === 'banc' ? 'banc' : parUid(pieces, l.h));
  const kind = (p, n) => (estTuyau(p) ? 'bout' : ancres(p)[n]?.k);
  // liens de c vers une pièce de type hv (option : point de c, point de l'hôte, n° du point de l'hôte)
  const liensVers = (c, hv, kc, kh, nh) => c.liens.filter(l => { const h = hote(c, l); return h !== 'banc' && (!hv || [].concat(hv).includes(h.v)) && (!kc || kind(c, l.a) === kc) && (!kh || kind(h, l.b) === kh) && (nh == null || l.b === nh); });
  const lies = (a, b) => a.liens.some(l => l.h === b.uid) || b.liens.some(l => l.h === a.uid);
  return {
    pieces, P, n: v => P(v).length, a: v => P(v).length > 0, un: v => P(v)[0],
    // la pièce de type cv est emboîtée / posée sur une pièce de type hv (kc : son point, kh : point de l'hôte)
    sur: (cv, hv, kc, kh, nh) => P(cv).some(c => liensVers(c, hv, kc, kh, nh).length > 0),
    lies: (av, bv) => P(av).some(a => P(bv).some(b => lies(a, b))),
    tenu: v => P(v).some(c => liensVers(c, 'potence').length > 0),
    // ce qui est accroché au point n° nh (ou de type kh) d'une pièce de type hv
    surPoint: (hv, nh) => pieces.filter(c => c.liens.some(l => { const h = hote(c, l); return h !== 'banc' && h.v === hv && l.b === nh; })),
    colsLibres: v => P(v).flatMap(h => ancres(h).filter(a => a.k === 'col' && !pieces.some(c => c.liens.some(l => l.h === h.uid && l.b === a.n)) && !h.liens.some(l => kind(h, l.a) === 'col'))),
    // pièces qui ne reposent sur rien (ni posées, ni emboîtées, ni tenues), hors potence et tuyaux
    enLAir: () => pieces.filter(p => p.v !== 'potence' && !estTuyau(p) && p.liens.length === 0),
    // tuyau d'arrivée sur le point d'eau le plus bas du réfrigérant ?
    eau: () => {
      const t = { in: P('eauIn')[0], out: P('eauOut')[0] }, res = { in: null, out: null };
      for (const k of ['in', 'out']) {
        const tu = t[k]; if (!tu || !tu.liens.length) continue;
        const r = parUid(pieces, tu.liens[0].h); if (!r) continue;
        const pts = ancres(r).filter(a => a.k === 'eau'), moi = pts.find(a => a.n === tu.liens[0].b);
        res[k] = moi && moi.y >= Math.max(...pts.map(a => a.y)) - 0.5 ? 'bas' : 'haut';
      }
      return res;
    },
    hauteurBulbe: () => { const t = P('thermometre')[0]; return t ? local(t, 50, 91) : null; },
  };
}
// Vérifie un montage : première règle non respectée (dans l'ordre de construction), nombre de points à revoir
export function verifier(regles, pieces) {
  const A = analyser(pieces || []), echecs = [];
  for (const r of regles) { let res; try { res = r.test(A); } catch { res = false; } if (res !== true) echecs.push({ id: r.id, cibles: (res && res.cibles) || (r.cibles ? r.cibles(A) : []) }); }
  return { ok: echecs.length === 0 && (pieces || []).length > 0, echecs, premier: echecs[0] || null };
}

// ── montage de référence : construit par les mêmes accroches ──
// plan : [v, opt, accroche] ; accroche : ['banc', x] | ['sur', vHote, kMoi, kHote, nHote?] | ['potence', vTenu] | ['elevateur', vDessus] | ['eau', 'bas'|'haut']
export function monter(plan, defs = {}) {
  let l = [], uid = 1;
  for (const [v, opt, acc] of plan) {
    const id = uid++;
    let p = creerPiece(v, id, { ...(defs[v] || {}), ...(opt || {}) });
    l = [...l, p];
    if (acc[0] === 'banc') {
      const f = ancres(p).find(a => a.k === 'fond');
      p = translater(p, acc[1] - f.x, BANC - f.y); p = { ...p, liens: [{ h: 'banc', a: f.n, b: 0 }] };
      l = l.map(x => (x.uid === id ? p : x));
    } else if (acc[0] === 'sur') {
      const [, hv, km, kh, nh] = acc, h = [...l].reverse().find(x => x.v === hv && x.uid !== id);
      const a = ancres(p).find(x => x.k === km).n, b = nh != null ? ancres(h).filter(x => x.k === kh)[nh].n : ancres(h).find(x => x.k === kh).n;
      l = accrocher(l, id, { hote: h.uid, a, b });
    } else if (acc[0] === 'potence') {
      const o = [...l].reverse().find(x => x.v === acc[1]);
      l = accrocher(l, id, { type: 'potence', hote: o.uid, b: ancres(o).find(x => x.k === 'tenue').n });
      if (acc[2]) l = l.map(x => (x.uid === id ? { ...x, fx: 0 } : x));
    } else if (acc[0] === 'elevateur') {
      const o = [...l].reverse().find(x => x.v === acc[1]);
      l = accrocher(l, id, { type: 'elevateur', hote: o.uid, b: ancres(o).find(x => x.k === 'fond').n });
    } else if (acc[0] === 'eau') {
      const r = [...l].reverse().find(x => x.v === 'refrigerant'), pts = ancres(r).filter(x => x.k === 'eau');
      const cible = acc[1] === 'bas' ? pts.reduce((m, x) => (x.y > m.y ? x : m)) : pts.reduce((m, x) => (x.y < m.y ? x : m));
      l = accrocher(l, id, { type: 'tuyau', hote: r.uid, b: cible.n });
    }
  }
  return l;
}
// Décale un montage pour qu'il tienne dans la zone (marge à gauche et à droite)
export function centrer(pieces) {
  if (!pieces.length) return pieces;
  const bs = pieces.map(boitePiece), x0 = Math.min(...bs.map(b => b.x)), x1 = Math.max(...bs.map(b => b.x + b.w));
  const dx = (LARG - (x1 - x0)) / 2 - x0;
  return pieces.map(p => translater(p, dx, 0));
}

// ── dessin ──
const NOIR = '#1e293b';
export const POTENCE_L = 150;
export function pieceSvg(p, id) {
  if (estTuyau(p)) {
    const fr = p.v === 'eauIn';
    return elementSvg({ t: 'tuyau', c: '#475569', e: 2.4, r: fr ? '#bae6fd' : '#dbeafe', x1: r1(p.x1), y1: r1(p.y1), x2: r1(p.x2), y2: r1(p.y2), qx: r1(p.qx), qy: r1(p.qy) }, id);
  }
  if (p.v === 'potence') return potenceSvg(p);
  if (p.v === 'elevateur') return elevateurSvg(p);
  return elementSvg({ t: 'verre', v: p.v, c: NOIR, e: p.v === 'potence' ? 2.2 : 1.9, x: r1(p.x), y: r1(p.y), w: p.w, h: p.h, rot: p.rot || 0, r: p.r, n: p.n, vt: 1 }, id);
}
// Étiquette de bout de tuyau (robinet / évier)
export const boutTuyau = p => ({ x: p.x2, y: p.y2, txt: p.v === 'eauIn' ? 'robinet' : 'évier' });

// ── légendes ──
// point désigné par une légende, pour chaque pièce (repère local 100 × 100)
const POINT_LEG = {
  ballon: [50, 66], bicol: [48, 70], tricol: [50, 70], chauffeBallon: [92, 50], elevateur: [50, 50], refrigerant: [50, 42], vigreux: [50, 50],
  coude: [80, 38], thermometre: [50, 12], erlenmeyer: [50, 74], becher: [50, 70], pierrePonce: [50, 50], potence: [16, 60], ampouleCoulee: [50, 40],
  ampoule: [50, 40], bouchon: [50, 50], bunsen: [50, 70],
};
export function ciblesLegende(pieces) {
  const out = [];
  for (const p of pieces) {
    if (estTuyau(p)) continue;
    const [ax, ay] = POINT_LEG[p.v] || [50, 50], pt = local(p, ax, ay);
    out.push({ cle: `p${p.uid}`, v: p.v, x: pt.x, y: pt.y });
    if (p.v === 'refrigerant') {
      const pts = ancres(p).filter(a => a.k === 'eau'), bas = pts.reduce((m, x) => (x.y > m.y ? x : m)), haut = pts.reduce((m, x) => (x.y < m.y ? x : m));
      out.push({ cle: `b${p.uid}`, v: 'eauBas', x: bas.x, y: bas.y }, { cle: `h${p.uid}`, v: 'eauHaut', x: haut.x, y: haut.y });
    }
  }
  return out;
}
export function cibleProche(cibles, x, y, max = 70) {
  let m = null;
  for (const c of cibles) { const d = Math.hypot(c.x - x, c.y - y); if (d < max && (!m || d < m.d)) m = { ...c, d }; }
  return m;
}
// Une légende est juste si elle désigne une pièce du bon type (ou le bon point d'eau) ; une légende intruse doit rester dans la liste
export function legendeJuste(leg, cle, cibles) {
  if (!leg.cible) return !cle;
  const c = cibles.find(x => x.cle === cle);
  return !!c && [].concat(leg.cible).includes(c.v);
}
// Positions des légendes posées, à gauche (texte finissant en xg) ou à droite (texte commençant en xd) du montage, espacées
export function disposerLegendes(poses, cibles, { xg, xd, milieu }) {
  const res = [], cote = { g: [], d: [] };
  for (const [id, cle] of Object.entries(poses)) {
    const c = cibles.find(x => x.cle === cle); if (!c) continue;
    (c.x < milieu ? cote.g : cote.d).push({ id, c });
  }
  for (const k of ['g', 'd']) {
    const l = cote[k].sort((a, b) => a.c.y - b.c.y), pile = [];
    let y = -Infinity;
    for (const it of l) { y = Math.max(it.c.y, y + 28); pile.push({ id: it.id, cle: it.c.cle, x: k === 'g' ? xg : xd, y, gauche: k === 'g', px: it.c.x, py: it.c.y }); }
    const trop = pile.length ? pile[pile.length - 1].y - (BANC - 12) : 0;
    if (trop > 0) for (const r of pile) r.y -= trop;
    res.push(...pile);
  }
  return res;
}

function potenceSvg(p) {
  const f = p.fx ? -1 : 1, X = k => r1(p.fx ? p.x + p.w * (1 - k) : p.x + p.w * k), y0 = r1(p.y + p.h * 0.02), yb = r1(p.y + p.h * 0.99), yp = r1(p.y + p.h * 0.24);
  const tige = X(0.16), bout = X(0.64), base0 = Math.min(X(0.02), X(0.78)), base1 = Math.max(X(0.02), X(0.78));
  return `<g stroke="#334155" stroke-linecap="round" fill="none">`
    + `<rect x="${base0}" y="${r1(yb - 9)}" width="${r1(base1 - base0)}" height="9" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>`
    + `<line x1="${tige}" y1="${y0}" x2="${tige}" y2="${r1(yb - 9)}" stroke="#64748b" stroke-width="5"/><line x1="${tige}" y1="${y0}" x2="${tige}" y2="${r1(yb - 9)}" stroke="#cbd5e1" stroke-width="1.6"/>`
    + `<rect x="${r1(tige - 7)}" y="${r1(yp - 7)}" width="14" height="14" rx="2" fill="#475569" stroke="#334155" stroke-width="1"/>`
    + `<line x1="${r1(tige + f * 7)}" y1="${yp}" x2="${r1(bout - f * 12)}" y2="${yp}" stroke="#475569" stroke-width="3.2"/>`
    + `<path d="M${r1(bout - f * 14)} ${r1(yp - 7)} L${r1(bout + f * 12)} ${r1(yp - 7)} M${r1(bout - f * 14)} ${r1(yp + 7)} L${r1(bout + f * 12)} ${r1(yp + 7)} M${r1(bout - f * 14)} ${r1(yp - 7)} L${r1(bout - f * 14)} ${r1(yp + 7)}" stroke="#334155" stroke-width="2.4"/>`
    + `</g>`;
}
function elevateurSvg(p) {
  const x0 = r1(p.x), x1 = r1(p.x + p.w), y0 = r1(p.y), y1 = r1(p.y + p.h), e = 6, n = Math.max(1, Math.round((p.h - 2 * e) / 46)), pas = (p.h - 2 * e) / n;
  let ciseaux = '';
  for (let i = 0; i < n; i++) { const a = r1(y0 + e + i * pas), b = r1(y0 + e + (i + 1) * pas); ciseaux += `M${r1(x0 + p.w * 0.12)} ${a} L${r1(x1 - p.w * 0.12)} ${b} M${r1(x1 - p.w * 0.12)} ${a} L${r1(x0 + p.w * 0.12)} ${b} `; }
  const ym = r1((y0 + y1) / 2);
  return `<g><path d="${ciseaux}" fill="none" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/>`
    + `<line x1="${r1((x0 + x1) / 2)}" y1="${ym}" x2="${r1(x1 + 6)}" y2="${ym}" stroke="#475569" stroke-width="2"/><rect x="${r1(x1 + 4)}" y="${r1(ym - 5)}" width="5" height="10" rx="1.5" fill="#334155"/>`
    + `<rect x="${x0}" y="${y0}" width="${r1(p.w)}" height="${e}" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/>`
    + `<rect x="${x0}" y="${r1(y1 - e)}" width="${r1(p.w)}" height="${e}" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.4"/></g>`;
}

// Le montage de référence d'une étape « montage » (mêmes accroches que l'élève), centré
export function referenceMontage(e) {
  return centrer(monter(e.reference, Object.fromEntries(e.pieces.map(p => [p[0], p[1] || {}]))));
}
// Bilan d'une étape « légender » : nombre d'étiquettes bien traitées (une intruse doit rester dans la liste)
export function bilanLegende(e, montage, val) {
  const cibles = ciblesLegende(montage), poses = (val && val.poses) || {};
  const justes = e.legendes.filter(l => legendeJuste(l, poses[l.id], cibles)).length;
  return { justes, total: e.legendes.length, ok: justes === e.legendes.length };
}
