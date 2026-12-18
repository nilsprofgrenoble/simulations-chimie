// node src/simulations/protModele.test.mjs
import * as M from './protModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC', m); } };
const d = (o, t = 5) => M.defauts(o, t);
// tendances qualitatives du manuel
ok(d({ sup: 'acier', add: {} }, 0).farinage === 0, 'rien à t = 0');
ok(d({ sup: 'acier', add: { hals: true } }).farinage < 0.5 * d({ sup: 'acier', add: {} }).farinage, 'HALS protège la surface');
ok(d({ sup: 'acier', add: { uv: true } }).farinage > 0.8 * d({ sup: 'acier', add: {} }).farinage, 'absorbant UV : surface mal protégée');
ok(d({ sup: 'acier', add: { uv: true } }).jaunissement < 0.4 * d({ sup: 'acier', add: {} }).jaunissement, 'absorbant UV : protège l’épaisseur');
ok(d({ sup: 'acier', pigment: 'anatase', add: {} }).farinage > d({ sup: 'acier', add: {} }).farinage, 'anatase catalyse');
ok(d({ sup: 'acier', climat: 'mer', add: {} }).rouille > d({ sup: 'acier', climat: 'ville', add: {} }).rouille, 'sel : plus de rouille');
ok(d({ sup: 'acier', climat: 'mer', add: { barriere: true }, raye: true }).rayure > 0.7, 'barrière inutile à la rayure');
ok(d({ sup: 'acier', climat: 'mer', add: { zinc: true }, raye: true }).rayure < 0.4, 'zinc protège la rayure');
ok(d({ sup: 'bois', add: { uv: true } }).grisaillement < 0.3 * d({ sup: 'bois', add: {} }).grisaillement, 'bois : absorbant protège le support');
ok(d({ sup: 'bois', add: { hydro: true } }).humidite < 0.4 * d({ sup: 'bois', add: {} }).humidite, 'bois : hydrofuge');
ok(d({ sup: 'beton', add: { uv: true, hals: true } }).efflorescences === d({ sup: 'beton', add: {} }).efflorescences, 'béton : anti-UV inutile contre l’eau');
// toutes les combinaisons : valeurs finies dans [0, 1]
for (const s of M.ORDRE_SUPPORTS) for (const c of M.ORDRE_CLIMATS) for (let m = 0; m < 32; m++) for (const t of [0, 1.3, 6, 9, -1]) for (const raye of [false, true]) {
  const add = { uv: !!(m & 1), hals: !!(m & 2), zinc: !!(m & 4), barriere: !!(m & 8), hydro: !!(m & 16) };
  const x = M.defauts({ sup: s, climat: c, add, pigment: m % 3 ? 'rutile' : 'anatase', raye }, t);
  ok(Object.values(x).every(v => Number.isFinite(v) && v >= 0 && v <= 1), `borné ${s} ${c} ${m} ${t}`);
  if (s === 'acier') ok(M.brillant(x) > 0 && M.brillant(x) <= 88, 'brillant');
}
// défis : défaut principal attendu, remède qui le corrige nettement
for (const cas of M.CAS) {
  const x = d(cas.o, M.T_DEFI);
  ok(M.principal(x) === cas.defaut, `cas ${cas.id} : principal ${M.principal(x)} ≠ ${cas.defaut}`);
  ok(x[cas.defaut] >= 0.45, `cas ${cas.id} : défaut visible (${x[cas.defaut].toFixed(2)})`);
  const y = d(M.avecRemede(cas.o, cas.remede), M.T_DEFI);
  ok(y[cas.defaut] < 0.6 * x[cas.defaut], `cas ${cas.id} : le remède corrige (${y[cas.defaut].toFixed(2)})`);
  ok(!(cas.o.add || {})[cas.remede], `cas ${cas.id} : remède pas déjà présent`);
  const r = M.hasard(7);
  for (let i = 0; i < 50; i++) { const od = M.optionsDefaut(cas, r), orr = M.optionsRemede(cas, r); ok(od.length === 4 && new Set(od).size === 4 && od.includes(cas.defaut), 'options défaut'); ok(orr.length === 4 && new Set(orr).size === 4 && orr.includes(cas.remede), 'options remède'); }
}
// Beer-Lambert du parcours
ok(Math.abs(M.parcA() - 0.96) < 1e-9, 'A parcours = 0,96');
ok(Math.abs(M.transmis(0.96) - 0.1096) < 1e-3, 'T ≈ 11 %');
ok(M.restantA(0) === 1 && M.restantA(1) > 0.9, 'surface : presque tout passe');
console.log(`${n - ko} / ${n} vérifications OK`); if (ko) process.exit(1);
