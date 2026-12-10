// Niveau imposé d'un exercice de montage dans un devoir (node src/devoirsNiveau.test.mjs)
// devoirs.js importe sans extension : passer par esbuild (comme scripts/controle.sh)
import assert from 'node:assert/strict';
import { cleBase, niveauDeCle, avecNiveau, avancement, CLE_VALIDE } from './devoirs.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const k = avecNiveau('34:btsmont-soxhlet', 'expert');
ok(k === '34:btsmont-soxhlet:niv-expert' && cleBase(k) === '34:btsmont-soxhlet' && niveauDeCle(k) === 'expert', 'clé avec niveau');
ok(avecNiveau(k, '') === '34:btsmont-soxhlet' && avecNiveau(k, 'facile') === '34:btsmont-soxhlet:niv-facile', 'changer ou retirer le niveau');
ok(niveauDeCle('77:fam:val3') === null && cleBase('77:fam:val3') === '77:fam:val3', 'clé ordinaire inchangée');
ok(CLE_VALIDE.test(k) && /^[0-9]{1,3}:[A-Za-z0-9._:-]{1,70}$/.test(k), 'acceptée par la règle du serveur');
const lignes = [{ cle: '34:btsmont-soxhlet', reussi: true, maj: '2026-12-11T10:00:00Z' }];
ok(avancement({ cles: [k], cree_le: '2026-12-10T10:00:00Z' }, lignes).termine, 'réussite comptée malgré le niveau dans la clé');
ok(!avancement({ cles: [k], cree_le: '2026-12-12T10:00:00Z' }, lignes).termine, 'réussite antérieure au devoir non comptée');
console.log(`devoirsNiveau : ${n} vérifications réussies`);
