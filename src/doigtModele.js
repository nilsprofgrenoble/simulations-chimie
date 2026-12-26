// « Montre du doigt » : où tombe un point touché sur le schéma ? Zones et points en unités du viewBox (doigtListe.js).
export const MARGE = 12;                                                   // un doigt n'est pas une pointe : zone la plus proche à moins de 12 unités
export const contour = z => typeof z[0] === 'number' ? [[z[0], z[1]], [z[0] + z[2], z[1]], [z[0] + z[2], z[1] + z[3]], [z[0], z[1] + z[3]]] : z;

const dedans = ([x, y], p) => p.reduce((d, [x1, y1], i) => { const [x2, y2] = p[(i + 1) % p.length]; return (y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !d : d; }, false);
const auBord = ([x, y], p) => Math.min(...p.map(([x1, y1], i) => {
  const [x2, y2] = p[(i + 1) % p.length], l = (x2 - x1) ** 2 + (y2 - y1) ** 2, t = l ? Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / l)) : 0;
  return Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1));
}));

// { ok: true } | { ok: false, erreur: [zone, lieu, piste] } | { ok: false, erreur: null } (ailleurs sur le schéma)
export function situer(q, point) {
  const zones = [...q.ok.map(z => ({ z, r: { ok: true } })), ...q.erreurs.map(e => ({ z: e[0], r: { ok: false, erreur: e } }))].map(o => ({ ...o, z: contour(o.z) }));
  const direct = zones.find(o => dedans(point, o.z));
  if (direct) return direct.r;
  const proche = zones.map(o => ({ ...o, d: auBord(point, o.z) })).sort((a, b) => a.d - b.d)[0];
  return proche && proche.d <= MARGE ? proche.r : { ok: false, erreur: null };
}

// Réponses reçues du serveur (fractions du schéma) : tout ce qui est illisible est ignoré
export const lisibles = pts => (Array.isArray(pts) ? pts : []).filter(p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && v >= 0 && v <= 1));

// Bilan de la classe : bons, ailleurs, et erreurs regroupées par lieu, de la plus fréquente à la plus rare
export function bilanDoigt(q, points) {
  const b = { total: points.length, ok: 0, ailleurs: 0, erreurs: [] };
  for (const p of points) {
    const s = situer(q, p);
    if (s.ok) b.ok++;
    else if (!s.erreur) b.ailleurs++;
    else { const [, lieu, piste] = s.erreur, e = b.erreurs.find(x => x.lieu === lieu && x.piste === piste); if (e) e.nb++; else b.erreurs.push({ lieu, piste, nb: 1 }); }
  }
  b.erreurs.sort((x, y) => y.nb - x.nb);
  return b;
}

// Exemple sans classe (« élèves fictifs ») : points tirés dans les zones, toujours les mêmes pour une question donnée
export function pointsExemple(q, W, H, n = 26) {
  let g = [...q.cle].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const alea = () => { g = (Math.imul(g, 1664525) + 1013904223) >>> 0; return g / 4294967296; };
  const dans = z => {
    const p = contour(z), xs = p.map(c => c[0]), ys = p.map(c => c[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), l = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    for (let k = 0; k < 60; k++) { const c = [x0 + l * (0.15 + 0.7 * alea()), y0 + h * (0.15 + 0.7 * alea())]; if (dedans(c, p)) return c; }
    return p[0];
  };
  return Array.from({ length: n }, (_, i) => {
    const e = q.erreurs[i % 5 < 3 ? 0 : i % q.erreurs.length];
    const [x, y] = dans(i % 2 ? q.ok[(i >> 1) % q.ok.length] : e[0]);
    return [Math.min(1, Math.max(0, x / W)), Math.min(1, Math.max(0, y / H))];
  });
}
