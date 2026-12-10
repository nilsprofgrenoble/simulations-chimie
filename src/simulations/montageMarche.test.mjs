// Tests de « Mettre en route le montage » (node src/simulations/montageMarche.test.mjs)
import assert from 'node:assert/strict';
import { EXERCICES } from './exosMontages.js';
import { referenceMontage, retirer, ajouterLibre, translater, ancres, poser } from './montageExo.js';
import { scenario, niveaux } from './montageMarche.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const etape = (id, sid = 'm') => EXERCICES.find(e => e.id === id).construire().etapes.find(e => e.id === sid);
const sans = (l, v) => retirer(l, l.find(p => p.v === v).uid);
const fini = x => Number.isFinite(x);
// 1. chaque montage de référence « fonctionne », à chaque niveau, et ses effets sont bien formés
for (const ex of EXERCICES) for (const st0 of ex.construire().etapes.filter(x => x.type === 'montage')) for (const niv of ['facile', 'intermediaire', 'expert']) {
  const st = { ...st0, ...st0.niveaux[niv] }, l = referenceMontage(st), sc = scenario(st.regles, l), nm = `${ex.id}/${st.id} (${niv})`;
  ok(sc.type === 'marche' && sc.ok, `${nm} : le montage correct fonctionne`);
  ok(sc.ef.length > 0 || Object.keys(sc.niv).length > 0, `${nm} : quelque chose se passe`);
  for (const e of sc.ef) ok([e.x, e.y, ...(e.pts || []).flat()].filter(v => v != null).every(fini), `${nm} : effet ${e.k} aux coordonnées finies`);
  for (const t of [0, 0.5, 1]) for (const v of Object.values(niveaux(sc, t))) ok(v.n == null || (v.n >= 0 && v.n <= 1), `${nm} : niveau de liquide entre 0 et 1`);
}
// 2. le chauffage, l'eau et les gouttes apparaissent là où il faut
{
  const sc = scenario(etape('dsimple-montage').regles, referenceMontage(etape('dsimple-montage')));
  const k = sc.ef.map(e => e.k);
  ok(k.includes('lueur') && k.includes('bulles') && k.filter(x => x === 'eau').length === 3 && k.includes('goutte'), 'distillation : chauffage, ébullition, eau, gouttes');
  ok(Object.values(sc.niv).some(s => s.mode === 'monte') && Object.values(sc.niv).some(s => s.mode === 'thermo'), 'distillation : le distillat se recueille, le thermomètre monte');
  const sr = scenario(etape('syn2gt-schema-montage').regles, referenceMontage(etape('syn2gt-schema-montage')));
  ok(!Object.values(sr.niv).some(s => s.mode === 'monte'), 'reflux : rien ne sort du ballon');
}
// 3. conséquence de la première erreur
{
  const e = etape('syn2gt-schema-montage'), l = referenceMontage(e);
  ok(scenario(e.regles, sans(l, 'eauIn')).type === 'fuite', 'reflux sans eau : les vapeurs s’échappent');
  const inv = l.map(p => (p.v === 'eauIn' ? { ...p, v: 'eauOut' } : p.v === 'eauOut' ? { ...p, v: 'eauIn' } : p));
  ok(scenario(e.regles, inv).type === 'fuite', 'eau à contre-courant : fuite de vapeurs');
  ok(scenario(e.regles, sans(l, 'pierrePonce')).type === 'soubresauts', 'sans pierre ponce : soubresauts');
  ok(scenario(e.regles, sans(l, 'chauffeBallon')).type === 'froid', 'sans chauffage : rien ne chauffe');
  const sb = scenario(e.regles, sans(l, 'potence'));
  ok(sb.type === 'bascule' && Object.values(sb.pcs).some(a => a.a === 'bascule'), 'sans pince : le montage bascule');
  let b = ajouterLibre(l, 'bouchon', 99);
  const r = b.find(p => p.v === 'refrigerant'), col = ancres(r).find(a => a.k === 'col'), bo = b.find(p => p.uid === 99), ab = ancres(bo).find(a => a.k === 'bouchon');
  b = poser(b.map(p => (p.uid === 99 ? translater(p, col.x - ab.x, col.y - ab.y - 5) : p)), 99);
  const ss = scenario(e.regles, b);
  ok(ss.type === 'surpression' && ss.tremble, 'montage bouché : surpression');
  ok(scenario(e.regles, ajouterLibre(l, 'bunsen', 98)).type === 'flamme', 'bec Bunsen : les vapeurs s’enflamment');
  const leve = ajouterLibre(l, 'elevateur', 97).map(p => (p.uid === 97 ? { ...translater(p, 0, -120), liens: [] } : p));
  const sa = scenario(e.regles, leve);
  ok(sa.type === 'chute' && sa.pcs[97]?.a === 'tombe', 'pièce posée sur rien : elle tombe');
}
{
  const e = etape('dsimple-montage'), l = referenceMontage(e);
  const sf = scenario(e.regles, sans(l, 'erlenmeyer'));
  ok(sf.type === 'flaque' && sf.ef.some(x => x.k === 'flaque'), 'distillation sans récipient : flaque');
  const sb = scenario(e.regles, sans(l, 'potence'));
  const refr = l.find(p => p.v === 'refrigerant').uid;
  ok(sb.type === 'bascule' && !sb.pcs[refr], 'bascule : le réfrigérant tenu par sa pince reste en place');
  const x = { ...e, ...e.niveaux.expert }, si = scenario(x.regles, ajouterLibre(referenceMontage(x), 'becher', 96));
  ok(si.type === 'inutile' && si.pcs[96]?.a === 'gris' && si.ef.some(f => f.k === 'etiquette'), 'pièce inutile : le montage fonctionne, la pièce est grisée');
}
{
  const e = etape('extrsolv-montage-ampoule'), l = referenceMontage(e);
  ok(scenario(e.regles, l).ef.some(x => x.k === 'goutte'), 'ampoule ouverte : le liquide coule');
}
console.log(`montageMarche : ${n} vérifications réussies`);
