// Test du modèle de la simulation 363 : node src/simulations/dechetsModele.test.mjs
import * as M from './dechetsModele.js';
let n = 0, ko = 0;
const ok = (c, m) => { n++; if (!c) { ko++; console.log('ÉCHEC :', m); } };
for (const k of M.DECHET_PRODUITS) {
  ok(M.BIDONS.some(b => b.id === M.bonBidon(k)), `bidon ${k}`);
  ok(M.verser(k, M.bonBidon(k)).ok, `bon bidon ${k}`);
  ok(M.pasEvier(k) === (M.bonBidon(k) !== 'evier'), `évier cohérent ${k}`);
  ok(M.rubrique13(k).length > 20 && M.raisonBidon(k).length > 8 && M.raisonEvier(k).length > 8, `textes ${k}`);
  for (const b of M.BIDONS) { const r = M.verser(k, b.id); ok(r.ok === (b.id === M.bonBidon(k)), `verser ${k} ${b.id}`); ok(r.msg.length > 10 && ['egout', 'reaction', 'melange', 'aucun'].includes(r.effet), `msg ${k} ${b.id}`); }
  ok(M.aquatique(k) === (M.DP[k].pictos.includes('GHS09') || M.DP[k].p.includes('P273')), `aquatique ${k}`);
}
// cas physiques attendus
ok(M.verser('hcl', 'bases').effet === 'reaction' && M.verser('soude', 'acides').effet === 'reaction', 'acide/base');
ok(M.verser('dcm', 'nonhalo').effet === 'melange' && M.verser('acetone', 'halo').effet === 'melange', 'halogénés');
ok(M.verser('acetone', 'metaux').effet === 'reaction' && M.verser('kmno4', 'nonhalo').effet === 'reaction', 'oxydant/organique');
ok(M.verser('cyclohexane', 'evier').effet === 'egout' && /environnement/.test(M.raisonEvier('cyclohexane')), 'évier cyclohexane');
ok(M.verser('agno3', 'evier').effet === 'egout', 'évier argent');
ok(M.BIDON_DE.dcm === 'halo' && M.BIDON_DE.acetone === 'nonhalo', 'dcm / acétone');
for (let i = 0; i < 4000; i++) {
  const d = M.tirageBidon(); ok(M.diagBidon(d, d.bonne).ok && !M.diagBidon(d, M.BIDONS.find(b => b.id !== d.bonne).id).ok, 'défi bidon');
  const e = M.tirageEvier(); ok(e.liste.length === 4 && new Set(e.liste).size === 4, 'liste évier'); ok(M.diagEvier(e, e.bonnes).ok, 'évier juste');
  ok(!M.diagEvier(e, [...e.bonnes, e.liste.find(k => !e.bonnes.includes(k)) || 'x']).ok || e.bonnes.length === 4, 'évier faux ajout');
}
console.log(`${n} vérifications, ${ko} échec(s)`); if (ko) process.exit(1); else console.log('OK');
