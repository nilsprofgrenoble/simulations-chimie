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
  return polyedre(l);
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
