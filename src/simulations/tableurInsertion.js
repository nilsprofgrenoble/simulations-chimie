// ═════════════════════════════════════════════════════════════════════════════
//  TABLEUR — insérer ou supprimer des lignes / colonnes (sans React, testé par tableurInsertion.test.mjs)
//  Comme dans un tableur courant : les cellules se décalent, les formules de la feuille suivent (références relatives ET
//  absolues), une référence vers une ligne supprimée devient #REF!, une plage qui perd des lignes se raccourcit.
//  Les références vers un AUTRE onglet (Feuille2!A1) ne sont pas touchées. Mise en forme, fusions, largeurs et graphiques suivent.
// ═════════════════════════════════════════════════════════════════════════════
import { adresse, analyserAdresse, nomColonne, indiceColonne, LIGNES_MAX, COLONNES_MAX } from './tableurCalculs.js';

const horsTextes = (f, fn) => f.split(/("(?:[^"]|"")*")/).map((x, i) => (i % 2 ? x : fn(x))).join('');
const REF = '(\\$?)([A-Za-z]{1,2})(\\$?)(\\d{1,3})';
const RE = new RegExp(`(?<![A-Za-zÀ-ÿ0-9_.$!'])${REF}(?::${REF})?(?![A-Za-zÀ-ÿ0-9_(!])`, 'g');

// nouvelle position d'un indice (ligne ou colonne) ; null si l'indice est dans la zone supprimée
const bouge = (i, pos, n) => (n > 0 ? (i >= pos ? i + n : i) : i < pos ? i : i < pos - n ? null : i + n);

export function decalerFormule(f, axe, pos, n) {
  if (typeof f !== 'string' || f[0] !== '=') return f;
  return horsTextes(f, x => x.replace(RE, (m, a1, c1, b1, l1, a2, c2, b2, l2) => {
    const P = [[a1, c1, b1, l1]]; if (c2) P.push([a2, c2, b2, l2]);
    const pts = P.map(([ac, col, al, lig]) => ({ ac, al, c: indiceColonne(col), l: Number(lig) - 1 }));
    const k = axe === 'l' ? 'l' : 'c';
    if (pts.length === 1) { const v = bouge(pts[0][k], pos, n); if (v === null) return '#REF!'; pts[0][k] = v; }
    else {
      const [p, q] = pts[0][k] <= pts[1][k] ? [pts[0], pts[1]] : [pts[1], pts[0]];
      let d = bouge(p[k], pos, n), e = bouge(q[k], pos, n);
      if (n < 0) { if (d === null) d = pos; if (e === null) e = pos - 1; if (e < d) return '#REF!'; }
      p[k] = d; q[k] = e;
    }
    if (pts.some(p => p.c < 0 || p.l < 0 || p.c >= COLONNES_MAX || p.l >= LIGNES_MAX)) return '#REF!';
    return pts.map(p => `${p.ac}${nomColonne(p.c)}${p.al}${p.l + 1}`).join(':');
  }));
}

// etat : { c, f, m, w, h, gx, nl, nc }  (w : largeurs de colonnes, h : hauteurs de lignes ; une valeur négative = colonne / ligne masquée) ; axe 'l' (lignes) ou 'c' (colonnes) ; n > 0 : insérer n avant pos ; n < 0 : supprimer -n à partir de pos
export function insererSupprimer(etat, axe, pos, n) {
  const e = { ...etat }, k = axe === 'l' ? 'l' : 'c';
  const deplacer = obj => {
    const o = {};
    for (const [a, v] of Object.entries(obj || {})) {
      const r = analyserAdresse(a); if (!r) continue;
      const nv = bouge(r[k], pos, n); if (nv === null) continue;
      const c = k === 'c' ? nv : r.c, l = k === 'l' ? nv : r.l;
      if (c >= COLONNES_MAX || l >= LIGNES_MAX) continue;
      o[adresse(c, l)] = v;
    }
    return o;
  };
  e.c = deplacer(etat.c); for (const a of Object.keys(e.c)) e.c[a] = decalerFormule(e.c[a], axe, pos, n);
  if (etat.f) e.f = deplacer(etat.f);
  if (etat.m) e.m = etat.m.map(([c1, l1, c2, l2]) => {
    const z = { c1, l1, c2, l2 }, a = k + '1', b = k + '2';
    let d = bouge(z[a], pos, n), f = bouge(z[b], pos, n);
    if (n < 0) { if (d === null) d = pos; if (f === null) f = pos - 1; }
    if (f < d) return null; z[a] = d; z[b] = f;
    return (z.c1 === z.c2 && z.l1 === z.l2) ? null : [z.c1, z.l1, z.c2, z.l2];
  }).filter(Boolean);
  if (axe === 'c' && etat.w) { const w = {}; for (const [c, v] of Object.entries(etat.w)) { const nv = bouge(Number(c), pos, n); if (nv !== null && nv < COLONNES_MAX) w[nv] = v; } e.w = w; }
  if (axe === 'l' && etat.h) { const h = {}; for (const [l, v] of Object.entries(etat.h)) { const nv = bouge(Number(l), pos, n); if (nv !== null && nv < LIGNES_MAX) h[nv] = v; } e.h = Object.keys(h).length ? h : undefined; }
  if (etat.gx) e.gx = etat.gx.map(g => {
    const ref = p => { if (!p) return p; const r = decalerFormule('=' + p, axe, pos, n).slice(1); return r.includes('#REF!') ? '' : r; };
    return { ...g, px: ref(g.px), s: (g.s || []).map(s => ({ ...s, p: ref(s.p) })).filter(s => s.p) };
  });
  const dim = axe === 'l' ? 'nl' : 'nc', max = axe === 'l' ? LIGNES_MAX : COLONNES_MAX;
  if (Number.isFinite(etat[dim])) e[dim] = Math.max(1, Math.min(max, etat[dim] + n));
  return e;
}
