import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPITRES_AIDE } from './aideChapitres.js';
import { SERIES_AIDE } from './aideSeries.js';
test('la liste légère des chapitres suit les séries', () => assert.deepEqual(Object.keys(CHAPITRES_AIDE).sort(), Object.keys(SERIES_AIDE).sort()));
