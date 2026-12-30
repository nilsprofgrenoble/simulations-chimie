// La géode de la classe : les formes, sans aucun rendu. Test : node src/cristalModele.test.mjs
// Une couche (une séance, un chapitre) = une touffe de cristaux de quartz, dont le volume total est proportionnel au nombre de grains.
// Chaque touffe ne dépend que de la classe, de son rang et des couches d'avant : la géode grandit sans jamais changer de forme.
import { Vector3 } from 'three';
import { germe } from '../cristalModele.js';
const V = (x, y, z) => new Vector3(x, y, z);

/** Polyèdre convexe donné par ses plans { n, d } (n·x <= d) : { pos, nor, volume }, une normale par face. */
export function polyedre(plans) {
  const pos = [], nor = []; let volume = 0;
  for (const P of plans) {
    const pts = [];
    for (const A of plans) for (const B of plans) {
      if (A === P || B === P || A === B) continue;
      const c = A.n.clone().cross(B.n), det = P.n.dot(c); if (Math.abs(det) < 1e-6) continue;
      const x = c.multiplyScalar(P.d).add(B.n.clone().cross(P.n).multiplyScalar(A.d)).add(P.n.clone().cross(A.n).multiplyScalar(B.d)).divideScalar(det);
      if (plans.every(Q => Q.n.dot(x) <= Q.d + 1e-5) && !pts.some(y => y.distanceTo(x) < 1e-4)) pts.push(x);
    }
    if (pts.length < 3) continue;
    const g = pts.reduce((s, x) => s.add(x), V(0, 0, 0)).divideScalar(pts.length), u = pts[0].clone().sub(g).normalize(), v = P.n.clone().cross(u);
    const angle = x => { const w = x.clone().sub(g); return Math.atan2(w.dot(v), w.dot(u)); };
    pts.sort((a, b) => angle(a) - angle(b));
    for (let k = 1; k < pts.length - 1; k++) {
      volume += pts[0].dot(pts[k].clone().cross(pts[k + 1])) / 6;
      for (const x of [pts[0], pts[k], pts[k + 1]]) { pos.push(x.x, x.y, x.z); nor.push(P.n.x, P.n.y, P.n.z); }
    }
  }
  return { pos, nor, volume, plans };
}

/** Angle entre l'axe du quartz et la normale aux faces de sa pointe : tan = 2c / (a√3), avec c/a = 1,10, soit 51,8°. */
export const INCLINAISON = Math.atan(2 * 1.1 / Math.sqrt(3));
/** Un cristal de hauteur h : prisme à six pans, pointe à six faces dont une sur deux est un peu plus petite. */
function quartz(r, h) {
  const l = [{ n: V(0, -1, 0), d: 0 }];
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), i = INCLINAISON;
    l.push({ n: V(c, 0, s), d: .86 + r() * .28 }, { n: V(Math.sin(i) * c, Math.cos(i), Math.sin(i) * s), d: Math.cos(i) * h + (k % 2 ? .05 + r() * .13 : -r() * .05) });
  }
  const p = polyedre(l); p.haut = p.pos.reduce((m, y, j) => (j % 3 === 1 && y > m ? y : m), 0); return p;
}
export const MODELES = 6;
export const cristaux = graine => { const r = germe(graine, 11); return Array.from({ length: MODELES }, (_, k) => quartz(r, 3.3 + k * .55)); };

/** Profil de la roche : un dôme dont la pente se stabilise, pour accueillir autant de séances qu'on veut. s = longueur depuis le sommet. */
const PENTE = 1.15, RAYON = 3.1, DS = .02;
const table = [{ x: 0, y: 0, aire: 0 }];
const suivant = () => { const p = table[table.length - 1], th = pente(table.length * DS), x = p.x + Math.cos(th) * DS; table.push({ x, y: p.y - Math.sin(th) * DS, aire: p.aire + Math.PI * (p.x + x) * DS }); };
export const pente = s => PENTE * Math.tanh(s / (PENTE * RAYON));
export function profil(s) { const i = Math.floor(s / DS); while (table.length < i + 2) suivant(); const a = table[i], b = table[i + 1], f = s / DS - i; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; }
const longueurPourAire = A => { while (table[table.length - 1].aire <= A) suivant(); let a = 0, b = table.length - 1; while (b - a > 1) { const m = a + b >> 1; if (table[m].aire <= A) a = m; else b = m; } return (a + (A - table[a].aire) / (table[b].aire - table[a].aire)) * DS; };

const PARTS = [.4, .15, .1, .075, .06, .05, .04, .03, .025, .02, .016, .013, .011, .01], ECHELLE = .4;
/** Les touffes, une par couche et dans l'ordre reçu : { s, cristaux: [{ m, pos, axe, tour, e, part }] }. mods : cristaux(graine). */
export function touffes(graine, couches, mods) {
  const depart = germe(graine, 12)() * 6.28; let aire = 0;
  return couches.map((c, i) => {
    const r = germe(graine, 100 + i), s = longueurPourAire(aire), th = pente(s), ph = depart + i * 2.39996, p = profil(s);
    aire += 2.07 * (c.n / 33) ** (2 / 3);
    const dir = V(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)), base = V(p.x * Math.cos(ph), p.y, p.x * Math.sin(ph));
    const e1 = V(-Math.sin(ph), 0, Math.cos(ph)), e2 = dir.clone().cross(e1);
    const nb = Math.min(PARTS.length, 1 + Math.ceil(c.n / 2)), somme = PARTS.slice(0, nb).reduce((a, b) => a + b, 0), taille = Math.min(1.1, Math.cbrt(c.n / 33));
    return { s, cristaux: PARTS.slice(0, nb).map((q, k) => {
      const part = q / somme, m = k ? Math.floor(r() * MODELES) : 2 + Math.floor(r() * (MODELES - 2)), az = r() * 6.28 + k * 1.05;
      const lat = e1.clone().multiplyScalar(Math.cos(az)).add(e2.clone().multiplyScalar(Math.sin(az)));
      return { m, part, tour: r() * 6.28, e: Math.cbrt(c.n * part / mods[m].volume) * ECHELLE,
        pos: base.clone().addScaledVector(dir, -.2 * taille).addScaledVector(lat, k ? (.16 + k * .034 + r() * .14) * taille : 0),
        axe: dir.clone().addScaledVector(lat, k ? .3 + r() * .5 : .14).add(V(0, .12, 0)).normalize() };
    }) };
  });
}

/** Point de la roche à la verticale de (x, z), et sa normale. */
function surRoche(x, z) {
  const d = Math.hypot(x, z) || 1e-6; let a = 0, b = d * 3 + 1; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (profil(m).x < d) a = m; else b = m; }
  const th = pente(a); return { pos: V(x, profil(a).y, z), nor: V(Math.sin(th) * x / d, Math.cos(th), Math.sin(th) * z / d) };
}
const PARTS_CUBES = [.36, .2, .13, .1, .08, .06, .04, .03];
/** Volume d'une étoile de pyrite dans cette géode : fixe, puis réduit pour toutes si un amas devenait plus gros que les quartz. */
export const volumeEtoile = parts => Math.min(.004, 1 / Math.max(1, ...parts));
/** Les cubes de pyrite : [{ i, pos, axe, tour, incl, e, part }], volume total proportionnel aux étoiles. etoiles : [{ chap, e }].
 *  Les étoiles d'un chapitre se partagent entre ses touffes de quartz (i : rang de la couche) ; un chapitre sans touffe a son amas au bord (i = -1), ou en spirale tant qu'il n'y a aucun quartz. */
export function cubes(graine, couches, etoiles, places) {
  const amas = [], bord = .3 + Math.max(0, ...places.map(p => p.s));
  let seuls = 0; for (const { chap, e } of etoiles) {
    const l = couches.map((c, i) => [c, i]).filter(([c]) => c.chap === chap), n = l.reduce((t, [c]) => t + c.n, 0);
    if (l.length) for (const [c, i] of l) { const ph = germe(graine, 12)() * 6.28 + i * 2.39996, p = profil(places[i].s); amas.push({ i, chap, e: e * c.n / n, x: p.x * Math.cos(ph), z: p.x * Math.sin(ph), ph, d: .34 + .22 * Math.min(1.1, Math.cbrt(c.n / 33)), r: germe(graine, 5000 + i) }); }
    else { const r = germe(graine + chap, 13), k = seuls++, ph = places.length ? r() * 6.28 : k * 2.39996, p = profil(places.length ? bord : .55 * Math.sqrt(k)); amas.push({ i: -1, chap, e, x: p.x * Math.cos(ph), z: p.x * Math.sin(ph), ph, d: 0, r }); }
  }
  const v = volumeEtoile(amas.map(a => a.e));
  return amas.flatMap(a => { const nb = Math.min(PARTS_CUBES.length, Math.max(1, Math.ceil(a.e / 5))), somme = PARTS_CUBES.slice(0, nb).reduce((x, y) => x + y, 0), r = a.r, az0 = a.ph + (r() - .5) * 1.2;
    return PARTS_CUBES.slice(0, nb).map((q, k) => {
      const part = q / somme, e = Math.cbrt(a.e * part * v), az = az0 + (k ? (r() - .5) * 2.6 : 0), d = a.d + (k ? r() * .24 : 0), s = surRoche(a.x + Math.cos(az) * d, a.z + Math.sin(az) * d);
      return { i: a.i, chap: a.chap, part, e, pos: s.pos.addScaledVector(s.nor, e * .42 - .1), axe: s.nor, tour: r() * 6.28, incl: [(r() - .5) * .9, (r() - .5) * .9] };
    }); });
}

/** Demi-coque de pierre (côté s = 1 ou -1), rayon 1 : peau rugueuse, tranche rubanée comme une agate. { pos, bande (0 : peau, 1 à 7), idx } */
export function coquille(s) {
  const NB = 160, NA = 44, pos = [], bande = [], idx = [], dent = b => .11 * Math.sin(b * 3 + 1) + .07 * Math.sin(b * 7) + .045 * Math.sin(b * 17 + 2) + .025 * Math.sin(b * 31);
  const grain = (x, y, z) => Math.sin(x * 1.7 + 1.3) * Math.sin(y * 2.1 + .7) * Math.sin(z * 1.9 + 2.1) + .5 * Math.sin(x * 4.3 + z * 2.2) * Math.sin(y * 3.9 - x * 1.1) + .25 * Math.sin(x * 9.1 + y * 3) * Math.sin(z * 8.3 - y * 5);
  const rang = (al, R, k) => { for (let j = 0; j <= NB; j++) { const b = j / NB * Math.PI * 2, a = al(b), x = s * Math.cos(a), y = Math.sin(a) * Math.cos(b), z = Math.sin(a) * Math.sin(b), n = R * (R > .9 ? 1 + .045 * grain(x * 4, y * 4, z * 4) + .018 * grain(x * 13, y * 12, z * 14) : 1); pos.push(x * n, y * n, z * n); bande.push(k); } };
  const fin = b => Math.PI / 2 + s * dent(b); let n = 0;
  for (let i = 0; i <= NA; i++, n++) rang(b => i / NA * fin(b), 1, 0);
  for (let k = 0; k < 14; k++, n++) rang(fin, 1 - (k + .5) / 14 * .17, 1 + (k >> 1));
  for (let i = NA; i >= 0; i--, n++) rang(b => i / NA * fin(b), .83, 7);
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < NB; j++) { const a = i * (NB + 1) + j, d = a + NB + 1; idx.push(a, d, a + 1, a + 1, d, d + 1); }
  return { pos, bande, idx };
}
