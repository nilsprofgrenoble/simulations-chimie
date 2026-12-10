// Copier un graphique du tableur et le coller dans le compte rendu ; taille des images de graphique
import assert from 'node:assert/strict';
import { htmlFigure, figureCollee } from './copieGraphique.js';
import { avecTaille, figSure } from './simulations/texteDoc.js';
const f = { k: 'img', svg: '<svg viewBox="0 0 418 272" xmlns="http://www.w3.org/2000/svg"><text>E (mV) — é</text></svg>' };
const h = htmlFigure(f, 'Titrage : E = f(V)');
const g = figureCollee(h);
assert.equal(g.svg, f.svg); assert.equal(g.leg, 'Titrage : E = f(V)');
assert.ok(figSure(g));
assert.equal(figureCollee('<p>rien</p>'), null);
assert.equal(figureCollee('<div data-paillasse-fig="%%%">'), null);
assert.match(avecTaille(f.svg), /^<svg width="418" height="272" viewBox/);
assert.equal(avecTaille('<svg width="10" viewBox="0 0 4 2"></svg>'), '<svg width="10" viewBox="0 0 4 2"></svg>');
assert.equal(avecTaille('<svg><line stroke-width="2"/></svg>'), '<svg><line stroke-width="2"/></svg>');
console.log('copieGraphique : OK');
