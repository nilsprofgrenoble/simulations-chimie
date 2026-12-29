// node src/votants.test.mjs
import assert from 'node:assert';
import { nbVotants } from './votants.js';
const r = (...ids) => ids.map(user_id => ({ user_id }));
assert.equal(nbVotants(new Map(), 'q1', r('a', 'b')), 0);
assert.equal(nbVotants(new Map([['q1', ['a', 'b']]]), 'q1', r('a', 'b')), 0);          // la première, même fermée
assert.equal(nbVotants(new Map([['q1', ['a', 'b', 'c']]]), 'q2', r('a')), 3);
assert.equal(nbVotants(new Map([['q1', ['a', 'b']]]), 'q2', r('a', 'b', 'z')), 3);     // un retardataire s'ajoute
console.log('OK');
