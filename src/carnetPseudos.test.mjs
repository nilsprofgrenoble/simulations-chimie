// Pseudos choisis par les élèves, vus du professeur : à côté de l'identifiant, et du prénom du carnet s'il y en a un.
import assert from 'node:assert/strict';
const mem = {};
globalThis.window = { localStorage: { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } }, addEventListener() {}, removeEventListener() {} };
const { vueCarnet, definirPseudos, nomAffiche, pseudoDe, ecrireCarnet } = await import('./carnetEleves.js');

assert.equal(nomAffiche(vueCarnet(), 'tstl-03'), 'tstl-03');                      // rien : comme avant
definirPseudos({ 'TSTL-03': 'Savon Intrépide' });
assert.equal(nomAffiche(vueCarnet(), 'tstl-03'), 'tstl-03 · Savon Intrépide');     // pseudo seul
assert.equal(nomAffiche(vueCarnet(), 'tstl-04'), 'tstl-04');                       // autre élève sans pseudo
ecrireCarnet({ 'tstl-03': 'Camille' });
assert.equal(nomAffiche(vueCarnet(), 'tstl-03'), 'Camille (tstl-03) · Savon Intrépide');   // prénom + identifiant + pseudo
const a = vueCarnet(); assert.equal(vueCarnet(), a);                                // instantané stable tant que rien ne change
definirPseudos({}); assert.notEqual(vueCarnet(), a);                                // ... et neuf quand les pseudos changent
assert.equal(nomAffiche(vueCarnet(), 'tstl-03'), 'Camille (tstl-03)');             // pseudos vidés en quittant Mes classes
assert.equal(pseudoDe({}, 'x-01'), '');                                             // vue sans pseudos (élève) : jamais de pseudo
assert.equal(JSON.parse(mem['paillasse-carnet-prenoms-v1'])['tstl-03'], 'Camille');
assert.ok(!JSON.stringify(mem).includes('Savon'));                                  // le pseudo n'est jamais écrit dans le navigateur
console.log('carnetPseudos : OK');

{
  const { repartirNoms } = await import('./carnetEleves.js');
  const ids = ['bts-01', 'bts-02', 'bts-03'];
  console.assert(JSON.stringify(repartirNoms('Camille\n\nAlex\tDurand\n', ids)) === JSON.stringify({ 'bts-01': 'Camille', 'bts-02': 'Alex Durand' }), 'noms dans l’ordre');
  console.assert(JSON.stringify(repartirNoms('bts-03;Camille', ids)) === JSON.stringify({ 'bts-03': 'Camille' }), 'identifiant en tête');
  console.log('repartirNoms : ok');
}
