// Contrôle des QCM du parcours : la bonne réponse n'est jamais la plus longue, rarement la plus courte, à des places variées ; options distinctes ; node src/simulations/niveauSonore2gtQcm.test.mjs
import { QCM } from './niveauSonore2gtQcm.js';
let n = 0, courtes = 0;
const places = Object.values(QCM).map(q => q.bonne);
for (const [k, q] of Object.entries(QCM)) {
  const L = q.options.map(o => o.length), bonne = L[q.bonne];
  if (new Set(q.options).size !== q.options.length) { console.error('options identiques :', k); process.exit(1); }
  if (bonne >= Math.max(...L)) { console.error('la bonne réponse est la plus longue :', k, L); process.exit(1); }
  if (!q.expl || !q.indice) { console.error('explication ou indice manquant :', k); process.exit(1); }
  if (bonne <= Math.min(...L)) courtes++;
  n++;
}
if (courtes > 0.4 * n) { console.error(`la bonne réponse est trop souvent la plus courte : ${courtes} sur ${n}`); process.exit(1); }
if (places.some((p, i) => i && p === places[i - 1]) || [0, 1, 2].some(p => places.filter(x => x === p).length > 0.4 * n)) { console.error('places des bonnes réponses mal réparties :', places); process.exit(1); }
console.log(`niveauSonore2gtQcm : ${n} QCM contrôlés, bonne réponse la plus courte ${courtes} fois sur ${n}`);
