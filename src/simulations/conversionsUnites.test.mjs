// Conversions d'unités proposées une par une (« L·h⁻¹ en m³·s⁻¹ »…) : relit le texte AFFICHÉ, refait le calcul avec un facteur écrit à part,
// vérifie que la réponse attendue est acceptée et qu'aucune unité peu utilisée (cm³) ne revient.
// Usage : node src/simulations/conversionsUnites.test.mjs   (charge la banque .jsx via le serveur de Vite en mode SSR)
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const racine = fileURLToPath(new URL('../..', import.meta.url));
const srv = await createServer({ root: racine, server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); srv.close().then(() => process.exit(1)); throw new Error(m); } };
try {
  const R = await srv.ssrLoadModule('/src/simulations/AtelierRealiserBanque.jsx');
  const P = await srv.ssrLoadModule('/src/simulations/realiserParcours.js');
  const N = await srv.ssrLoadModule('/src/parcoursCommun.js');
  const txt = x => x == null || x === false ? '' : typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(txt).join('') : x.props ? txt(x.props.children) : '';
  const num = s => Number(String(s).replace(/[\s ]/g, '').replace(',', '.'));
  // facteurs écrits à la main, indépendamment du code testé : 1 unité de départ = k unités d'arrivée
  const K = { 'ls-m3s': 1e-3, 'lmin-m3s': 1e-3 / 60, 'lh-m3s': 1e-3 / 3600, 'm3h-m3s': 1 / 3600, 'm3h-ls': 1000 / 3600, 'kgh-kgs': 1 / 3600, 'th-kgs': 1000 / 3600,
    'gml-kgm3': 1000, 'gl-kgm3': 1, 'mgl-kgm3': 1e-3, 'jgk-jkgk': 1000, 'kjmin-w': 1000 / 60 };
  const fams = R.FAMILLES.filter(f => f.id.startsWith('conv-'));
  ok(fams.length === Object.keys(K).length - 0 || fams.length === R.CONVERSIONS_CHOISIES.length, 'une famille par conversion proposée');
  ok(R.CONVERSIONS_CHOISIES.every(c => c.id in K), 'chaque conversion proposée a un facteur de référence');
  for (const f of fams) {
    const id = f.id.slice(5), k = K[id];
    for (let t = 0; t < 400; t++) {
      const e = f.gen(), [q1, q2, q3] = e.questions;
      const T = e.questions.map(q => txt(q.q));
      // q1 : « Combien vaut 1 X exprimé en Y ? »
      ok(Math.abs(q1.vrai - k) / k < 1e-9, `${id} q1 : ${q1.vrai} au lieu de ${k}`);
      // q2 : « Exprimez v X en Y » : v lu dans le texte affiché
      const v = num(T[1].match(/Exprimez\s+([\d.,\s ]+)/)[1]);
      ok(Math.abs(q2.vrai - v * k) / (v * k) < 5e-3, `${id} q2 : ${v} → ${q2.vrai}, attendu ${v * k} (${T[1]})`);
      // q3 : réciproque
      const w = num(T[2].match(/Réciproquement, exprimez\s+([\d.,\s ]+)/)[1]);
      ok(Math.abs(q3.vrai - w / k) / (w / k) < 5e-3, `${id} q3 : ${w} → ${q3.vrai}, attendu ${w / k} (${T[2]})`);
      for (const q of e.questions) {
        ok(R.verifier(q, String(Number(q.vrai.toPrecision(4)))).ok === true, `${id} : la bonne réponse ${q.vrai} est refusée`);
        ok(R.verifier(q, String(Number((q.vrai * 1000).toPrecision(4)))).ok === false, `${id} : une réponse fausse (×1000) est acceptée`);
      }
      ok(!/cm³/.test(T.join(' ')), `${id} : cm³ affiché`);
    }
  }
  // le calcul au hasard, les puissances et les calculs mixtes n'affichent plus d'unité peu utilisée
  for (const id of ['composees', 'puissances', 'mixte']) {
    const f = R.FAMILLES.find(x => x.id === id);
    for (let t = 0; t < 600; t++) { const e = f.gen(); const T = [txt(e.intro), ...e.questions.map(q => txt(q.q) + txt(q.aide))].join(' '); ok(!/cm³|mm³|g·cm⁻³|km²/.test(T), `${id} : unité peu utilisée affichée : ${T.match(/cm³|mm³|g·cm⁻³|km²/)}`); }
  }
  // conversions cachées : chaque exercice est rattaché à un chapitre ; la loi de la statique est recalculée à part depuis le texte AFFICHÉ
  const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3 };
  for (const id of ['mixte', 'cache-statique', 'cache-thermique']) {
    const f = R.FAMILLES.find(x => x.id === id);
    ok(f && f.domaine, `${id} est rattaché à un chapitre`);
    for (let t = 0; t < 500; t++) {
      const e = f.gen(), T = txt(e.intro).replace(/[\u00a0\u202f\u2009]/g, ' ');
      for (const q of e.questions) {
        ok(Number.isFinite(q.vrai) && q.vrai !== 0, `${id} : réponse attendue valide`);
        ok(R.verifier(q, String(Number(q.vrai.toPrecision(4)))).ok === true, `${id} : la bonne réponse est refusée`);
        for (const [v] of q.pieges || []) ok(Math.abs(v - q.vrai) > Math.abs(q.vrai) * 0.012, `${id} : un piège (${v}) est trop proche de la réponse ${q.vrai}`);
      }
      if (id === 'cache-statique' && /surpression/.test(T)) {
        const m = T.match(/ρ = ([\d,]+) g·mL⁻¹.*h = ([\d,]+) cm/); ok(m, `texte de la surpression non reconnu : ${T}`);
        const [rho, h] = [m[1], m[2]].map(x => Number(x.replace(',', '.'))), attendu = rho * 1000 * 9.81 * h / 100 / 100;
        ok(Math.abs(e.questions[2].vrai - attendu) / attendu < 5e-3, `surpression : ${e.questions[2].vrai} au lieu de ${attendu}`);
      } else if (id === 'cache-statique') {
        const m = T.match(/ρ = ([\d,]+) g·mL⁻¹.*zA = ([\d,]+) m et zB = (\d+) cm.*PA = ([\d,]+) (bar|kPa|hPa)/);
        ok(m, `texte de la statique non reconnu : ${T}`);
        const [rho, zA, zB, pa] = [m[1], m[2], m[3], m[4]].map(x => Number(x.replace(',', '.'))), f2 = { bar: 1e5, kPa: 1e3, hPa: 1e2 }[m[5]];
        const attendu = (pa * f2 + rho * 1000 * 9.81 * (zA - zB / 100)) / f2;
        ok(Math.abs(e.questions[2].vrai - attendu) / attendu < 5e-3, `statique : ${e.questions[2].vrai} au lieu de ${attendu} (${T})`);
        ok(e.questions[2].unite === m[5], 'la réponse est demandée dans l’unité de P_A');
        ok(e.questions[2].vrai > pa, 'la pression augmente avec la profondeur');
      }
    }
  }
  const chap = P.construireItems(R.FAMILLES);
  const ch = id => chap.find(i => i.id === id).chapitres;
  ok(ch('mixte').includes('tstl-fluides') && !ch('mixte').includes('1g-fluide'), 'débit et vitesse : TSTL Transport des fluides');
  ok(ch('cache-statique').includes('tstl-fluides') && ch('cache-statique').includes('1g-fluide'), 'statique : TSTL Transport des fluides et 1G Fluide au repos');
  ok(ch('cache-thermique').includes('tstl-thermique'), 'puissance thermique : TSTL Transferts thermiques');
  n += 3;
  // parcours : toutes les conversions sont rangées dans le menu déroulant du type « unités »
  const items = P.construireItems(R.FAMILLES);
  const unites = P.itemsDuType(items, 'unites');
  const menu = P.MENU_UNITES, feuilles = N.noeudsMenu(menu).filter(x => !x.sous).map(x => x.id);
  ok(unites.every(i => feuilles.includes(i.theme)), `chaque exercice du type « unités » est rangé dans une feuille du menu : ${unites.filter(i => !feuilles.includes(i.theme)).map(i => i.id)}`);
  ok(feuilles.every(f => unites.some(i => i.theme === f)), 'chaque feuille du menu contient au moins un exercice');
  ok(N.itemsDuNoeud(items, 'unites', menu, 'debit-vol').map(i => i.id).join() === 'conv-ls-m3s,conv-lmin-m3s,conv-lh-m3s,conv-m3h-m3s,conv-m3h-ls', 'débits volumiques');
  ok(N.itemsDuNoeud(items, 'unites', menu, 'grandeurs').length === unites.length - 3 - 3, 'grandeurs composées : tout sauf simple, puissances, préfixes et les 3 calculs à conversions cachées');
  assert.deepEqual(N.cheminMenu(menu, 'debit-vol').map(x => x.id), ['grandeurs', 'debit-vol']);
  const lh = items.find(i => i.id === 'conv-lh-m3s');
  ok(lh.titre === 'L·h⁻¹ en m³·s⁻¹' && lh.detail === 'débit volumique', `titre lisible : ${lh.titre} / ${lh.detail}`);
  ok(lh.chapitres.includes('tstl-fluides'), 'rattaché au chapitre Transport des fluides');
  // adresse : la rubrique du menu survit à la lecture, et un lien direct vers un exercice la reconstitue
  const typesTest = P.TYPES_REA;
  assert.equal(N.sanitiser({ type: 'unites', st: 'debit-vol' }, items, typesTest).st, 'debit-vol');
  assert.equal(N.sanitiser({ type: 'unites', st: 'nimporte-quoi' }, items, typesTest).st, '');
  assert.equal(N.sanitiser({ type: 'unites', ex: 'conv-lh-m3s' }, items, typesTest).st, 'debit-vol');
  n += 5;
  console.log(`${n} vérifications, 0 échec(s).`);
} finally { await srv.close(); }
