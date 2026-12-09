// ════════════════════════════════════════════════════════════════════════════
//  DESSIN DU COMPTE RENDU (outil « Dessin », comme le dessin de Google Docs) — modèle sans DOM, testé par texteDessin.test.mjs
//  Une figure { k:'dessin', w, h, el:[…], lw?, leg } : une zone de w × h (unités du dessin) et une liste d'éléments, du fond vers le dessus.
//  Éléments (tous les nombres en unités du dessin) :
//    { t:'ligne', x1, y1, x2, y2, fl }            fl : 0 sans flèche, 1 flèche au bout, 2 flèches aux deux bouts
//    { t:'rect' | 'arrondi' | 'ellipse' | 'triangle', x, y, w, h }
//    { t:'texte', x, y, txt, ts, b }              ts : taille du texte, b : gras ; plusieurs lignes séparées par \n ; (x, y) = coin haut-gauche
//    { t:'trait', pts:[x0, y0, x1, y1, …] }       tracé à main levée
//    { t:'verre', v, x, y, w, h }                 verrerie et matériel de laboratoire (clés de VERRERIE)
//    { t:'image', src, x, y, w, h }               image importée (JPEG/PNG en data:, réduite sur l'appareil ; IMAGES_MAX au plus)
//  Style commun : c (couleur du trait / du texte), e (épaisseur), r (remplissage ; pour la verrerie : couleur de la solution), p (pointillés).
//  Sécurité : le dessin d'un élève est affiché chez d'autres ; tout est re-contrôlé (nombres bornés, couleurs #rrggbb, texte échappé)
//  et l'image n'est montrée que dans un <img> (aucun script possible dans un SVG affiché ainsi).
// ════════════════════════════════════════════════════════════════════════════
export const DESSIN_W_MAX = 1600, DESSIN_H_MAX = 1200, ELEMENTS_MAX = 300, POINTS_MAX = 6000, TEXTE_MAX = 300;
export const IMAGES_MAX = 3, IMAGE_DESSIN_MAX = 40000;   // images importées dans un dessin : 3 au plus, réduites à ~40 000 caractères chacune
const RE_IMAGE = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;
export const TYPES_DESSIN = ['ligne', 'rect', 'arrondi', 'ellipse', 'triangle', 'texte', 'trait', 'verre', 'image'];

// Verrerie : contour dans une boîte 100 × 100, solution (remplissage) dessinée sous le contour, jusqu'à un niveau fixe
export const VERRERIE = {
  becher: { hauteur: 150, nom: 'Bécher', ratio: 0.85,
    contour: 'M8 6 L14 10 L14 90 Q14 96 20 96 L80 96 Q86 96 86 90 L86 6',
    solution: 'M14 48 L86 48 L86 90 Q86 96 80 96 L20 96 Q14 96 14 90 Z',
    traits: 'M86 30 L76 30 M86 48 L76 48 M86 66 L76 66 M86 84 L80 84' },
  erlenmeyer: { hauteur: 160, nom: 'Erlenmeyer', ratio: 0.85,
    contour: 'M38 4 L62 4 M41 4 L41 36 L11 88 Q8 96 17 96 L83 96 Q92 96 89 88 L59 36 L59 4',
    solution: 'M23.7 66 L76.3 66 L89 88 Q92 96 83 96 L17 96 Q8 96 11 88 Z',
    traits: 'M67 50 L60 50 M73 62 L66 62 M79 74 L72 74' },
  fiole: { hauteur: 180, nom: 'Fiole jaugée', ratio: 0.75,
    contour: 'M41 2 L59 2 M44 2 L44 46 C22 52 10 64 10 78 C10 90 24 96 50 96 C76 96 90 90 90 78 C90 64 78 52 56 46 L56 2',
    solution: 'M44 20 L56 20 L56 46 C78 52 90 64 90 78 C90 90 76 96 50 96 C24 96 10 90 10 78 C10 64 22 52 44 46 Z',
    traits: 'M40 20 L60 20' },
  burette: { nom: 'Burette', ratio: 0.16, hauteur: 320,
    contour: 'M32 1 L32 78 M68 1 L68 78 M32 78 L24 78 L24 86 L76 86 L76 78 L68 78 M76 80 L94 80 L94 84 L76 84 M44 86 L46 99 M56 86 L54 99',
    solution: 'M32 12 L68 12 L68 78 L32 78 Z',
    traits: 'M68 8 L54 8 M68 18 L60 18 M68 28 L54 28 M68 38 L60 38 M68 48 L54 48 M68 58 L60 58 M68 68 L54 68' },
  eprouvette: { hauteur: 220, nom: 'Éprouvette graduée', ratio: 0.32,
    contour: 'M22 2 L30 6 L30 88 M70 4 L70 88 M8 88 L92 88 L92 96 L8 96 Z',
    solution: 'M30 40 L70 40 L70 88 L30 88 Z',
    traits: 'M70 16 L56 16 M70 28 L62 28 M70 40 L56 40 M70 52 L62 52 M70 64 L56 64 M70 76 L62 76' },
  tube: { hauteur: 150, nom: 'Tube à essai', ratio: 0.28,
    contour: 'M24 2 L30 4 L30 80 Q30 98 50 98 Q70 98 70 80 L70 4 L76 2',
    solution: 'M30 52 L70 52 L70 80 Q70 98 50 98 Q30 98 30 80 Z',
    traits: '' },
  pipette: { hauteur: 260, nom: 'Pipette jaugée', ratio: 0.14,
    contour: 'M44 0 L44 34 C28 38 28 60 44 64 L48 99 M56 0 L56 34 C72 38 72 60 56 64 L52 99',
    solution: 'M44 40 C30 42 30 58 44 64 L48 99 L52 99 L56 64 C70 58 70 42 56 40 Z',
    traits: 'M38 14 L62 14' },
  ampoule: { hauteur: 230, nom: 'Ampoule à décanter', ratio: 0.5,
    contour: 'M42 1 L58 1 L58 7 L42 7 Z M45 7 L45 12 C22 22 12 40 18 56 C24 68 40 72 47 78 L47 84 M55 7 L55 12 C78 22 88 40 82 56 C76 68 60 72 53 78 L53 84 M38 84 L62 84 L62 89 L38 89 Z M62 86 L74 86 M48 89 L49 99 M52 89 L51 99',
    solution: 'M16 46 L84 46 C84 50 83 53 82 56 C76 68 60 72 53 78 L47 78 C40 72 24 68 18 56 C17 53 16 50 16 46 Z',
    traits: 'M17 52 L83 52' },
  refrigerant: { hauteur: 260, nom: 'Réfrigérant droit', ratio: 0.26,
    contour: 'M44 0 L44 100 M56 0 L56 100 M30 10 L30 90 M70 10 L70 90 M30 10 L44 7 M70 10 L56 7 M30 90 L44 93 M70 90 L56 93 M70 20 L94 20 M70 26 L94 26 M30 74 L6 74 M30 80 L6 80',
    solution: 'M30 10 L44 7 L44 93 L30 90 Z M56 7 L70 10 L70 90 L56 93 Z',
    traits: '' },
  potence: { hauteur: 300, nom: 'Potence (support et pince)', ratio: 0.6,
    contour: 'M4 92 L76 92 L76 99 L4 99 Z M16 92 L16 2 M13 2 L19 2 M16 24 L62 24 M56 18 L56 30 M56 18 L72 18 M56 30 L72 30 M14 21 L22 21 L22 27 L14 27 Z',
    solution: '', traits: '' },
  agitateur: { hauteur: 60, nom: 'Agitateur magnétique', ratio: 1.6,
    contour: 'M4 14 Q4 4 14 4 L86 4 Q96 4 96 14 L96 88 Q96 98 86 98 L14 98 Q4 98 4 88 Z M4 24 L96 24 M72 62 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M72 62 L72 52 M14 52 L44 52 M14 66 L44 66',
    solution: 'M4 14 Q4 4 14 4 L86 4 Q96 4 96 14 L96 24 L4 24 Z', traits: '' },
};

const num = (v, min, max, def = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.round(Math.min(max, Math.max(min, n)) * 10) / 10 : def; };
function couleur(v) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v || '').trim());
  if (!m) return '';
  const h = m[1].toLowerCase();
  return '#' + (h.length === 3 ? h.split('').map(x => x + x).join('') : h);
}
// Contrôle d'un élément : null s'il est invalide
function elementSur(x, W, H) {
  if (!x || typeof x !== 'object' || !TYPES_DESSIN.includes(x.t)) return null;
  const bx = v => num(v, -W, 2 * W), by = v => num(v, -H, 2 * H);
  const o = { t: x.t, c: couleur(x.c) || '#111827', e: num(x.e, 0.5, 20, 2) };
  if (x.p) o.p = 1;
  const r = couleur(x.r); if (r) o.r = r;
  if (x.t === 'ligne') { Object.assign(o, { x1: bx(x.x1), y1: by(x.y1), x2: bx(x.x2), y2: by(x.y2) }); if ([1, 2].includes(Number(x.fl))) o.fl = Number(x.fl); delete o.r; return o; }
  if (x.t === 'trait') {
    const pts = (Array.isArray(x.pts) ? x.pts : []).slice(0, POINTS_MAX).map((v, i) => (i % 2 ? by(v) : bx(v)));
    if (pts.length < 4) return null;
    o.pts = pts.length % 2 ? pts.slice(0, -1) : pts; delete o.r; return o;
  }
  if (x.t === 'texte') {
    const txt = String(x.txt ?? '').replace(/\r/g, '').slice(0, TEXTE_MAX);
    if (!txt.trim()) return null;
    Object.assign(o, { x: bx(x.x), y: by(x.y), txt, ts: num(x.ts, 8, 72, 18) }); if (x.b) o.b = 1; delete o.e; delete o.p; return o;
  }
  Object.assign(o, { x: bx(x.x), y: by(x.y), w: num(x.w, 1, 2 * W, 10), h: num(x.h, 1, 2 * H, 10) });
  if (x.t === 'verre') { if (!VERRERIE[x.v]) return null; o.v = x.v; }
  if (x.t === 'image') { if (typeof x.src !== 'string' || x.src.length > IMAGE_DESSIN_MAX + 2000 || !RE_IMAGE.test(x.src)) return null; o.src = x.src; delete o.r; delete o.p; delete o.c; delete o.e; }
  return o;
}
export function dessinSur(f) {
  if (!f || typeof f !== 'object') return null;
  const w = num(f.w, 100, DESSIN_W_MAX, 640), h = num(f.h, 60, DESSIN_H_MAX, 400);
  let n = 0, ni = 0;
  const el = (Array.isArray(f.el) ? f.el : []).slice(0, ELEMENTS_MAX).map(x => elementSur(x, w, h)).filter(x => { if (!x) return false; if (x.t === 'trait') { n += x.pts.length; if (n > POINTS_MAX) return false; } if (x.t === 'image' && ++ni > IMAGES_MAX) return false; return true; });
  if (!el.length) return null;
  return { k: 'dessin', w, h, el };
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = v => Math.round(v * 10) / 10;
// Pointe de flèche (triangle plein) au point (x2, y2), dans la direction (x1, y1) → (x2, y2)
export function pointeFleche(x1, y1, x2, y2, e) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, t = Math.max(9, e * 4), d = t * 0.45;
  const bx = x2 - ux * t, by = y2 - uy * t;
  return `${r1(x2)},${r1(y2)} ${r1(bx - uy * d)},${r1(by + ux * d)} ${r1(bx + uy * d)},${r1(by - ux * d)}`;
}
// Largeur approchée d'un texte (pour la boîte de sélection et la taille du dessin)
export const boiteTexte = x => { const lignes = String(x.txt).split('\n'); return { x: x.x, y: x.y, w: Math.max(...lignes.map(l => l.length)) * x.ts * 0.56 + 2, h: lignes.length * x.ts * 1.25 }; };
// Boîte englobante d'un élément
export function boite(x) {
  if (x.t === 'ligne') return { x: Math.min(x.x1, x.x2), y: Math.min(x.y1, x.y2), w: Math.abs(x.x2 - x.x1), h: Math.abs(x.y2 - x.y1) };
  if (x.t === 'trait') { const xs = x.pts.filter((_, i) => i % 2 === 0), ys = x.pts.filter((_, i) => i % 2 === 1); const a = Math.min(...xs), b = Math.min(...ys); return { x: a, y: b, w: Math.max(...xs) - a, h: Math.max(...ys) - b }; }
  if (x.t === 'texte') return boiteTexte(x);
  return { x: x.x, y: x.y, w: x.w, h: x.h };
}

// Un élément → SVG (chaîne). Utilisé pour l'éditeur (sans les attributs d'interaction) et pour l'image finale.
export function elementSvg(x) {
  const trait = `stroke="${x.c}" stroke-width="${x.e}" stroke-linecap="round" stroke-linejoin="round"${x.p ? ` stroke-dasharray="${r1(x.e * 3)} ${r1(x.e * 2.5)}"` : ''}`;
  const fond = x.r ? `fill="${x.r}"` : 'fill="none"';
  switch (x.t) {
    case 'ligne': {
      let s = `<line x1="${x.x1}" y1="${x.y1}" x2="${x.x2}" y2="${x.y2}" ${trait}/>`;
      if (x.fl) s += `<polygon points="${pointeFleche(x.x1, x.y1, x.x2, x.y2, x.e)}" fill="${x.c}"/>`;
      if (x.fl === 2) s += `<polygon points="${pointeFleche(x.x2, x.y2, x.x1, x.y1, x.e)}" fill="${x.c}"/>`;
      return s;
    }
    case 'rect': return `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" ${fond} ${trait}/>`;
    case 'arrondi': return `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" rx="${r1(Math.min(x.w, x.h) * 0.18)}" ${fond} ${trait}/>`;
    case 'ellipse': return `<ellipse cx="${r1(x.x + x.w / 2)}" cy="${r1(x.y + x.h / 2)}" rx="${r1(x.w / 2)}" ry="${r1(x.h / 2)}" ${fond} ${trait}/>`;
    case 'triangle': return `<polygon points="${r1(x.x + x.w / 2)},${x.y} ${r1(x.x + x.w)},${r1(x.y + x.h)} ${x.x},${r1(x.y + x.h)}" ${fond} ${trait}/>`;
    case 'trait': { let d = `M${x.pts[0]} ${x.pts[1]}`; for (let i = 2; i < x.pts.length; i += 2) d += ` L${x.pts[i]} ${x.pts[i + 1]}`; return `<path d="${d}" fill="none" ${trait}/>`; }
    case 'texte': {
      const lignes = String(x.txt).split('\n');
      return `<text x="${x.x}" y="${x.y}" font-family="Arial, Helvetica, sans-serif" font-size="${x.ts}" fill="${x.c}"${x.b ? ' font-weight="700"' : ''} dominant-baseline="hanging">${lignes.map((l, i) => `<tspan x="${x.x}" dy="${i ? r1(x.ts * 1.25) : 0}">${esc(l) || ' '}</tspan>`).join('')}</text>`;
    }
    case 'verre': {
      const v = VERRERIE[x.v]; if (!v) return '';
      const tr = `transform="translate(${x.x} ${x.y}) scale(${r1(x.w / 100 * 1000) / 1000} ${r1(x.h / 100 * 1000) / 1000})"`;
      return `<g ${tr}>${x.r && v.solution ? `<path d="${v.solution}" fill="${x.r}" fill-opacity="0.75" stroke="none"/>` : ''}<path d="${v.contour}" fill="none" stroke="${x.c}" stroke-width="${x.e}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${v.traits ? `<path d="${v.traits}" fill="none" stroke="${x.c}" stroke-width="${r1(Math.max(0.6, x.e * 0.5))}" vector-effect="non-scaling-stroke"/>` : ''}</g>`;
    }
    case 'image': return `<image href="${x.src}" xlink:href="${x.src}" x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" preserveAspectRatio="none"/>`;
    default: return '';
  }
}
// Le dessin entier → image SVG (chaîne), recadrée sur la zone du dessin, fond blanc
export function dessinVersSvg(f) {
  const d = dessinSur(f); if (!d) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${d.w} ${d.h}" width="${d.w}" height="${d.h}"><rect width="${d.w}" height="${d.h}" fill="#ffffff"/>${d.el.map(elementSvg).join('')}</svg>`;
}
// Tracé à main levée : on ne garde que les points espacés d'au moins « pas » (moins de données, trait plus lisse)
export function simplifier(pts, pas = 2) {
  if (pts.length <= 4) return pts;
  const out = [pts[0], pts[1]];
  for (let i = 2; i < pts.length; i += 2) { const dx = pts[i] - out[out.length - 2], dy = pts[i + 1] - out[out.length - 1]; if (dx * dx + dy * dy >= pas * pas || i === pts.length - 2) out.push(pts[i], pts[i + 1]); }
  return out.map(v => Math.round(v * 10) / 10);
}
