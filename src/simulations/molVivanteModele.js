// Moteur des « molécules vivantes » : des molécules dessinées atome par atome (tous les H écrits), et une réaction = les mêmes atomes,
// d’abord rangés en réactifs, puis en produits. L’avancement t (0 → 1) déplace les atomes ; les liaisons rompues pâlissent, les nouvelles apparaissent.
// Unités : une liaison C–C = 1. Modèle pur (testé par molVivanteModele.test.mjs : conservation des atomes et des charges, valences).

export const LH = 0.72; // longueur d’une liaison avec H

const ang = (dx, dy) => (Math.atan2(dy, dx) * 180) / Math.PI;
const norm = a => ((a % 360) + 360) % 360;

// n directions libres autour d’un atome, réparties dans les plus grands intervalles entre les directions déjà occupées (degrés, y vers le bas)
export function directionsLibres(occupees, n) {
  if (!n) return [];
  if (!occupees.length) return Array.from({ length: n }, (_, k) => norm(-90 + (360 / n) * k));
  const o = occupees.map(norm).sort((a, b) => a - b);
  const trous = o.map((a, i) => ({ a, l: norm((o[(i + 1) % o.length] ?? a) - a) || 360, n: 0 }));
  for (let k = 0; k < n; k++) {
    let best = trous[0];
    for (const tr of trous) if (tr.l / (tr.n + 1) > best.l / (best.n + 1) + 0.01) best = tr;
    best.n++;
  }
  return trous.flatMap(tr => Array.from({ length: tr.n }, (_, k) => norm(tr.a + (tr.l * (k + 1)) / (tr.n + 1))));
}

// Une molécule : lourds = [[id, élément, x, y, { h: ['id'…], q, lp, hA: [angles], lpA: [angles], qA: angle }]], liaisons = [[id, id, ordre]]
export function molecule({ nom, sd, cy, abs, lourds, liaisons = [] }) {
  const atomes = {}, liens = liaisons.map(l => [...l]);
  for (const [id, el, x, y, o = {}] of lourds) atomes[id] = { id, el, x, y, q: o.q || 0, lp: o.lp || 0, lpA: o.lpA, qA: o.qA, lab: o.lab, v: o.v };
  for (const [id, , x, y, o = {}] of lourds) {
    const h = o.h || [];
    const occ = liaisons.filter(l => l[0] === id || l[1] === id).map(l => { const v = atomes[l[0] === id ? l[1] : l[0]]; return ang(v.x - x, v.y - y); });
    const dirs = o.hA || directionsLibres(occ, h.length);
    h.forEach((hid, i) => {
      const a = (dirs[i] * Math.PI) / 180;
      atomes[hid] = { id: hid, el: 'H', x: x + LH * Math.cos(a), y: y + LH * Math.sin(a), q: 0, lp: 0 };
      liens.push([id, hid, 1]);
    });
  }
  return { nom, sd, cy, abs, atomes, liens };
}

export const boite = m => {
  const a = Object.values(m.atomes), xs = a.map(p => p.x), ys = a.map(p => p.y);
  return { x0: Math.min(...xs) - 0.45, x1: Math.max(...xs) + 0.45, y0: Math.min(...ys) - 0.45, y1: Math.max(...ys) + 0.45 };
};

// Range des molécules côte à côte, centrées sur (0, 0) ; renvoie positions des atomes et place des signes « + »
export function ranger(mols, ecart = 0.9) {
  const rang = mols.filter(m => !m.abs); // les autres gardent la place donnée par abs = [x, y] (centre)
  const bs = rang.map(boite), total = bs.reduce((s, b) => s + (b.x1 - b.x0), 0) + ecart * (rang.length - 1);
  let x = -total / 2;
  const pos = {}, plus = [], centres = [];
  rang.forEach((m, k) => {
    const i = mols.indexOf(m), b = bs[k], dx = x - b.x0, dy = -(m.cy ?? (b.y0 + b.y1) / 2); // cy : ligne de la molécule qui reste au centre
    for (const a of Object.values(m.atomes)) pos[a.id] = { ...a, x: a.x + dx, y: a.y + dy, mol: i };
    centres.push({ x: x + (b.x1 - b.x0) / 2, y: (b.y1 - b.y0) / 2 });
    x += b.x1 - b.x0;
    if (k < rang.length - 1) { plus.push([x + ecart / 2, 0]); x += ecart; }
  });
  mols.forEach((m, i) => {
    if (!m.abs) return;
    const b = boite(m), dx = m.abs[0] - (b.x0 + b.x1) / 2, dy = m.abs[1] - (b.y0 + b.y1) / 2;
    for (const a of Object.values(m.atomes)) pos[a.id] = { ...a, x: a.x + dx, y: a.y + dy, mol: i };
    centres[i] = { x: m.abs[0], y: (b.y1 - b.y0) / 2 };
  });
  const large = Math.max(total, ...mols.filter(m => m.abs).map(m => { const b = boite(m); return 2 * Math.abs(m.abs[0]) + b.x1 - b.x0; }));
  return { pos, plus, centres, largeur: large, hauteur: Math.max(...mols.map(m => boite(m)).map(b => b.y1 - b.y0)), liens: mols.flatMap(m => m.liens) };
}

const cle = (i, j) => (i < j ? `${i}|${j}` : `${j}|${i}`);
const lisse = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
export const CONTACT = 0.45; // avancement auquel le réactif touche sa cible

// Une réaction prête à dessiner.
//  def = { reactifs: [mol], produits: [mol], mobile: indice du réactif que l’on approche, cible: id d’atome visé, approche: [dx, dy] position relative à la cible au contact }
export function preparer(def) {
  const A = ranger(def.reactifs), B = ranger(def.produits);
  const ids = Object.keys(A.pos);
  const contact = {};
  for (const id of ids) contact[id] = { x: A.pos[id].x, y: A.pos[id].y };
  let decal = null;
  if (def.mobile !== undefined && def.cible) {
    const m = def.reactifs[def.mobile], att = def.attaquant, cib = A.pos[def.cible];
    const dx = cib.x + def.approche[0] - A.pos[att].x, dy = cib.y + def.approche[1] - A.pos[att].y;
    decal = { dx, dy };
    for (const id of Object.keys(m.atomes)) contact[id] = { x: A.pos[id].x + dx, y: A.pos[id].y + dy };
  }
  // places imposées au contact (par rapport à la cible) : un réactif peut ainsi pivoter en approchant
  for (const [id, [px, py]] of Object.entries(def.contactPos || {})) contact[id] = { x: A.pos[def.cible].x + px, y: A.pos[def.cible].y + py };
  const liens = new Map(); // style : 'coin' (vers l’avant) ou 'arriere' (vers l’arrière), liaison dessinée de i (pointe) vers j
  for (const [i, j, o, style] of A.liens) liens.set(cle(i, j), { i, j, o0: o, o1: 0, style });
  for (const [i, j, o, style] of B.liens) { const k = cle(i, j); if (liens.has(k)) liens.get(k).o1 = o; else liens.set(k, { i, j, o0: 0, o1: o, style }); }
  // cadre vertical ajusté à tous les états (réactifs, contact, produits)
  const ys = [...ids.flatMap(id => [A.pos[id].y, contact[id].y, B.pos[id].y]), ...(def.cadre || [])], yMin = Math.min(...ys), yMax = Math.max(...ys);
  const hauteur = yMax - yMin + 0.9, milieu = (yMin + yMax) / 2;
  const demi = Math.max(A.largeur / 2, B.largeur / 2, ...ids.map(id => Math.abs(contact[id].x) + 0.45));
  return { def, A, B, ids, contact, decal, liens: [...liens.values()], largeur: demi * 2, hauteur, milieu };
}

// Position de chaque atome à l’avancement t ; decalage = déplacement du réactif mobile tiré à la main (avant le lancement)
export function etatA(R, t, decalage = null) {
  const pos = {};
  for (const id of R.ids) {
    const a = R.A.pos[id], c = R.contact[id], b = R.B.pos[id];
    let x, y;
    if (t <= CONTACT) { const u = lisse(t / CONTACT); x = a.x + (c.x - a.x) * u; y = a.y + (c.y - a.y) * u; }
    else { const u = lisse((t - CONTACT) / (1 - CONTACT)); x = c.x + (b.x - c.x) * u; y = c.y + (b.y - c.y) * u; }
    const fin = t >= CONTACT + 0.12, ref = fin ? b : a;
    pos[id] = { id, el: a.el, lab: fin ? b.lab : a.lab, x, y, q: ref.q, lp: ref.lp, lpA: ref.lpA, qA: ref.qA, mol: a.mol };
    if (decalage && t === 0 && a.mol === R.def.mobile) { pos[id].x += decalage.dx; pos[id].y += decalage.dy; }
  }
  return pos;
}

export const opaciteRompu = t => 1 - lisse((t - CONTACT) / 0.2);
export const opaciteForme = t => lisse((t - CONTACT + 0.02) / 0.2);

export const VALENCE = { H: 1, C: 4, N: 3, O: 2, Br: 1, I: 1, Cl: 1, R: 1 }; // R : groupe carboné dessiné d’un bloc
// Valence attendue d’après la charge formelle (octet ou duet)
export function valenceAttendue(el, q) {
  if (el === 'H') return q ? 0 : 1;
  if (el === 'C') return 4 - Math.abs(q);
  if (el === 'O') return 2 + q;
  if (el === 'N') return 3 + q;
  return 1 + q; // halogènes : ion halogénure sans liaison
}
export function controler(mols) {
  const erreurs = [];
  for (const m of mols) for (const a of Object.values(m.atomes)) {
    const v = m.liens.filter(l => l[0] === a.id || l[1] === a.id).reduce((s, l) => s + l[2], 0);
    if (a.el === 'Os' ? v !== 8 && v !== 6 : v !== (a.v ?? valenceAttendue(a.el, a.q))) erreurs.push(`${m.nom} : ${a.el} ${a.id} a ${v} liaisons (charge ${a.q})`);
  }
  return erreurs;
}
export const bilan = mols => {
  const t = {}; let q = 0;
  for (const m of mols) for (const a of Object.values(m.atomes)) { t[a.id] = a.el; q += a.q; }
  return { atomes: Object.entries(t).map(([i, e]) => `${i}:${e}`).sort().join(' '), q };
};
