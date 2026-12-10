// ════════════════════════════════════════════════════════════════════════════
//  Tableau du traitement de texte : sélection rectangulaire, cases fusionnées, insertion / suppression de lignes et de colonnes.
//  Fonctions pures (sans DOM), testées par texteTableau.test.mjs. « o » = état du panneau Tableau :
//  { rows:[[texte]], st:{'i,j':{…}}, mg:[[i,j,nl,nc]], w:[%]|null, ca:'gcd…', sel:{i,j,i2,j2} }
//  mg : cases fusionnées ; la case en haut à gauche (i, j) porte le texte et la mise en forme, elle s'étend sur nl lignes et nc colonnes.
// ════════════════════════════════════════════════════════════════════════════
export const FUSIONS_MAX = 120;

// Fusions valides : dans le tableau, au moins deux cases, sans chevauchement (la première gagne)
export function fusionsSures(mg, nl, nc) {
  if (!Array.isArray(mg)) return [];
  const pris = new Set(), r = [];
  for (const x of mg.slice(0, FUSIONS_MAX)) {
    if (!Array.isArray(x) || x.length !== 4) continue;
    const [i, j, h, l] = x.map(Number);
    if (![i, j, h, l].every(Number.isInteger) || i < 0 || j < 0 || h < 1 || l < 1 || i + h > nl || j + l > nc || h * l < 2) continue;
    const cases = [];
    for (let a = i; a < i + h; a++) for (let b = j; b < j + l; b++) cases.push(`${a},${b}`);
    if (cases.some(k => pris.has(k))) continue;
    cases.forEach(k => pris.add(k)); r.push([i, j, h, l]);
  }
  return r;
}
// Carte des fusions : debut['i,j'] = [nl, nc] pour la case qui porte une fusion ; cache = cases recouvertes (non affichées)
export function carteFusions(mg) {
  const debut = {}, cache = new Set();
  (mg || []).forEach(([i, j, h, l]) => { debut[`${i},${j}`] = [h, l]; for (let a = i; a < i + h; a++) for (let b = j; b < j + l; b++) if (a !== i || b !== j) cache.add(`${a},${b}`); });
  return { debut, cache };
}

// Rectangle sélectionné, agrandi pour contenir entièrement les cases fusionnées qu'il touche
export function rectSel(o) {
  const s = o.sel || { i: 0, j: 0 };
  let a = Math.min(s.i, s.i2 ?? s.i), b = Math.min(s.j, s.j2 ?? s.j), c = Math.max(s.i, s.i2 ?? s.i), d = Math.max(s.j, s.j2 ?? s.j);
  let change = true;
  while (change) {
    change = false;
    for (const [i, j, h, l] of o.mg || []) {
      if (i > c || i + h - 1 < a || j > d || j + l - 1 < b) continue;
      const na = Math.min(a, i), nb = Math.min(b, j), nc = Math.max(c, i + h - 1), nd = Math.max(d, j + l - 1);
      if (na !== a || nb !== b || nc !== c || nd !== d) { a = na; b = nb; c = nc; d = nd; change = true; }
    }
  }
  return { a, b, c, d };
}
export const casesDuRect = ({ a, b, c, d }) => { const l = []; for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) l.push(`${x},${y}`); return l; };
export const fusionsTouchees = (o, r) => (o.mg || []).filter(([i, j, h, l]) => !(i > r.c || i + h - 1 < r.a || j > r.d || j + l - 1 < r.b));

// Fusionner le rectangle sélectionné : les textes non vides sont réunis dans la case en haut à gauche
export function fusionner(o) {
  const r = rectSel(o); if (r.a === r.c && r.b === r.d) return {};
  const textes = [];
  const rows = o.rows.map((row, x) => row.map((t, y) => {
    if (x < r.a || x > r.c || y < r.b || y > r.d) return t;
    if (t.trim()) textes.push(t.trim());
    return '';
  }));
  rows[r.a][r.b] = textes.join(' ');
  const st = { ...(o.st || {}) };
  casesDuRect(r).forEach(k => { if (k !== `${r.a},${r.b}`) delete st[k]; });
  const mg = (o.mg || []).filter(m => !fusionsTouchees({ mg: [m] }, r).length).concat([[r.a, r.b, r.c - r.a + 1, r.d - r.b + 1]]);
  return { rows, st, mg, sel: { i: r.a, j: r.b, i2: r.a, j2: r.b } };
}
// Séparer : les fusions touchées par la sélection sont défaites (le texte reste dans la case en haut à gauche)
export function separer(o) {
  const r = rectSel(o), touchees = fusionsTouchees(o, r);
  return { mg: (o.mg || []).filter(m => !touchees.includes(m)) };
}

// ── Insertion / suppression (axe 0 : lignes, axe 1 : colonnes) ──
const cle = (p, q) => `${p},${q}`;
const decaler = (st, f) => { const r = {}; for (const [k, v] of Object.entries(st || {})) { const [x, y] = k.split(',').map(Number), n = f(x, y); if (n) r[cle(n[0], n[1])] = v; } return r; };

// insère une ligne (axe 0) ou une colonne (axe 1) vide à la position k
export function inserer(o, axe, k) {
  const nc = o.rows[0].length;
  const rows = axe === 0 ? [...o.rows.slice(0, k), Array(nc).fill(''), ...o.rows.slice(k)] : o.rows.map(r => [...r.slice(0, k), '', ...r.slice(k)]);
  const st = decaler(o.st, (x, y) => (axe === 0 ? [x >= k ? x + 1 : x, y] : [x, y >= k ? y + 1 : y]));
  const mg = (o.mg || []).map(([i, j, h, l]) => {
    const p = axe === 0 ? i : j, n = axe === 0 ? h : l;
    if (p >= k) return axe === 0 ? [i + 1, j, h, l] : [i, j + 1, h, l];
    if (p < k && k < p + n) return axe === 0 ? [i, j, h + 1, l] : [i, j, h, l + 1];   // insérée au milieu d'une fusion : elle s'agrandit
    return [i, j, h, l];
  });
  const r = { rows, st, mg };
  if (axe === 1) {
    r.ca = (o.ca || 'd'.repeat(nc)).padEnd(nc, 'd'); r.ca = r.ca.slice(0, k) + 'c' + r.ca.slice(k);
    r.w = o.w ? [...o.w.slice(0, k), Math.max(3, Math.round(o.w.reduce((s, x) => s + x, 0) / nc)), ...o.w.slice(k)] : null;
  }
  const s = o.sel || { i: 0, j: 0 }, d = v => (v >= k ? v + 1 : v);
  r.sel = axe === 0 ? { i: d(s.i), j: s.j, i2: d(s.i2 ?? s.i), j2: s.j2 ?? s.j } : { i: s.i, j: d(s.j), i2: s.i2 ?? s.i, j2: d(s.j2 ?? s.j) };
  return r;
}
// supprime les lignes (axe 0) ou colonnes (axe 1) de p à q inclus ; une fusion qui commençait dedans garde son texte
export function supprimer(o, axe, p, q) {
  const n = q - p + 1, total = axe === 0 ? o.rows.length : o.rows[0].length;
  if (n >= total) return {};
  let rows = o.rows.map(r => [...r]), st = { ...(o.st || {}) };
  for (const [i, j, h, l] of o.mg || []) {   // le texte de la case de départ descend (ou passe à droite) dans la première case gardée
    const s = axe === 0 ? i : j, len = axe === 0 ? h : l;
    if (s >= p && s <= q && s + len - 1 > q) {
      const [di, dj] = axe === 0 ? [q + 1, j] : [i, q + 1];
      rows[di][dj] = rows[i][j]; if (st[cle(i, j)]) st[cle(di, dj)] = st[cle(i, j)];
    }
  }
  rows = axe === 0 ? rows.filter((_, x) => x < p || x > q) : rows.map(r => r.filter((_, y) => y < p || y > q));
  const dec = v => (v > q ? v - n : v);
  st = decaler(st, (x, y) => { const v = axe === 0 ? x : y; if (v >= p && v <= q) return null; return axe === 0 ? [dec(x), y] : [x, dec(y)]; });
  const mg = [];
  for (const [i, j, h, l] of o.mg || []) {
    const s = axe === 0 ? i : j, len = axe === 0 ? h : l, e = s + len - 1;
    const garde = len - Math.max(0, Math.min(e, q) - Math.max(s, p) + 1);
    if (garde < 1) continue;
    const ns = s < p ? s : s > q ? s - n : p;
    const m = axe === 0 ? [ns, j, garde, l] : [i, ns, h, garde];
    if (m[2] * m[3] >= 2) mg.push(m);
  }
  const r = { rows, st, mg };
  if (axe === 1) {
    const ca = (o.ca || 'd'.repeat(total)).padEnd(total, 'd');
    r.ca = ca.slice(0, p) + ca.slice(q + 1);
    r.w = o.w ? o.w.filter((_, y) => y < p || y > q) : null;
  }
  const nl = rows.length, nc = rows[0].length, cl = (v, m) => Math.max(0, Math.min(m - 1, v > q ? v - n : Math.min(v, p)));
  const s = o.sel || { i: 0, j: 0 };
  r.sel = axe === 0 ? { i: cl(s.i, nl), j: s.j, i2: cl(s.i, nl), j2: s.j } : { i: s.i, j: cl(s.j, nc), i2: s.i, j2: cl(s.j, nc) };
  return r;
}
