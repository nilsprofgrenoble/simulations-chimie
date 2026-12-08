// Exercices S'APP simples « boussoleOdg » (ordres de grandeur) et « boussole45 » (teslamètre : signe et intensité) : données utiles présentes, raison pour chaque donnée inutile, toutes citées dans l'énoncé,
// réponse finie et cohérente avec les données AFFICHÉES, bonne option jamais seule la plus longue.
// Usage : node src/simulations/boussolesSimples.test.mjs
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const racine = fileURLToPath(new URL('../..', import.meta.url));
const srv = await createServer({ root: racine, server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('ÉCHEC :', m); srv.close().then(() => process.exit(1)); throw new Error(m); } };
try {
  const D = await srv.ssrLoadModule('/src/simulations/AtelierDonneesBanque.js');
  for (const [id, nq] of [['boussoleOdg', 2], ['boussole45', 2], ['moteurSimple', 3]]) {
    const def = D.ENONCES.find(e => e.id === id);
    ok(def && def.noms.length === nq, `${id} : ${nq} questions`);
    for (let t = 0; t < 300; t++) for (let q = 0; q < nq; q++) {
      const e = D.nouvelEnonce(id, q), b = e.b;
      for (const u of b.utiles) ok(b.tokens[u], `${id}.${q} : utile « ${u} » absent des données`);
      for (const k of Object.keys(b.tokens)) { ok(b.dansTexte.has(k), `${id}.${q} : donnée « ${k} » non citée`); ok(b.utiles.includes(k) || b.raisons[k], `${id}.${q} : pas de raison pour « ${k} »`); }
      ok(Number.isFinite(b.solution.val) && (id === 'boussole45' ? b.solution.val !== 0 : b.solution.val > 0), `${id}.${q} : réponse finie`);
      ok(new Set([b.cherche.bonne, ...b.cherche.faux]).size === 4, `${id}.${q} : 4 propositions distinctes`);
      ok(b.cherche.faux.some(f => f.length >= b.cherche.bonne.length), `${id}.${q} : la bonne proposition ne doit pas être la plus longue`);
      ok(!/÷|_|\^/.test(JSON.stringify(b.texte)), `${id}.${q} : texte brut`);
      if (id === 'boussoleOdg' && q === 0) ok(Math.abs(b.solution.val - b.tokens.Ba.use.val / b.tokens.BT.use.val) < 1e-9, 'rapport = Ba / BT en µT');
      if (id === 'moteurSimple') { const N = b.tokens.N ? b.tokens.N.use.val : b.tokens.a && 360 / b.tokens.a.use.val; ok(q === 0 ? b.solution.val === 360 / N : q === 1 ? b.solution.val === N : b.solution.val === b.tokens.Np.use.val / N && Number.isInteger(b.solution.val), `moteurSimple.${q} : réponse cohérente`); }
      if (id === 'boussoleOdg' && q === 1) ok(b.solution.val === b.tokens.Ba.use.val, 'conversion mT → µT');
      if (id === 'boussole45' && q === 0) ok(b.tokens.B.use.val > 0 && b.solution.val === -b.tokens.B.use.val, 'sonde retournée : la valeur change de signe');
      if (id === 'boussole45' && q === 1) ok(b.tokens.B.use.val < 0 && Math.abs(b.solution.val - Math.abs(b.tokens.B.use.val) * 1000) < 1e-9, 'intensité = |B| converti de mT en µT');
    }
  }
  console.log(`OK : ${n} vérifications`);
} finally { await srv.close(); }
