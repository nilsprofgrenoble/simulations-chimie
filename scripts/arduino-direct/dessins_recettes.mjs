// Fabrique les dessins de câblage des recettes « Guidez-moi » à partir de l'atelier de la simulation 462 (mêmes carte et plaque).
//   node scripts/arduino-direct/dessins_recettes.mjs     → public/experiences/dessins/<recette>-<n>-<large|etroit>.svg
// À relancer après toute modification des câblages (public/experiences/recettes.js) ou du dessin de l'atelier.
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mkdirSync, writeFileSync } from 'node:fs';

await import('../../public/experiences/recettes.js');   // script classique : il pose window.Recettes (ici globalThis)
const { RECETTES } = globalThis.Recettes;
const sortie = new URL('../../public/experiences/dessins/', import.meta.url);
mkdirSync(sortie, { recursive: true });
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
const { AtelierScene } = await vite.ssrLoadModule('/src/simulations/ArduinoAtelier.jsx');
const ev = { alimentee: false, leds: [], ledCarte: {} };   // carte débranchée pendant le câblage

for (const r of RECETTES) {
  for (let n = 0; n < r.cablage.length; n++) {
    const montage = r.cablage.slice(0, n + 1).map(e => e.piece), nouvelle = montage[n];
    for (const etroit of [false, true]) {
      let svg = renderToStaticMarkup(createElement(AtelierScene, { montage, ev, etroit, estompes: montage.slice(0, n).map(c => c.id), cibles: [nouvelle.a, nouvelle.b, nouvelle.c].filter(Boolean), aria: r.cablage[n].titre }));
      const [W, H] = /viewBox="0 0 (\d+) (\d+)"/.exec(svg).slice(1);
      svg = svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" `).replace('width="100%"', `width="${W}" height="${H}"`).replace(/ style="display:block[^"]*"/, ' style="font-family:system-ui,Arial,sans-serif"');
      writeFileSync(new URL(`${r.id}-${n + 1}-${etroit ? 'etroit' : 'large'}.svg`, sortie), svg + '\n');
    }
  }
}
await vite.close();
console.log('Dessins écrits dans public/experiences/dessins/');
