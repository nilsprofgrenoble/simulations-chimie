// Joue réellement la formule qui se plie, au doigt, sur chaque chapitre : node scripts/formule-jouer.cjs http://localhost:4173 (après npm run build et npx vite preview)
const { chromium } = require('playwright');
const base = process.argv[2], liste = process.argv[3];
(async () => {
  const R = require('path').join(__dirname, '../src/');
  const M = await import(R + 'formuleModele.js'), { SPECS } = await import(R + 'simulations/isolerChapitres.js'), { CHAPITRES } = await import(R + 'chapitres.js');
  const chs = liste ? liste.split(',') : CHAPITRES.filter(c => M.relationsDe(c.id, SPECS).length).map(c => c.id);
  const proxy = base.startsWith('https') && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
  const b = await chromium.launch({ proxy }); const p = await b.newPage({ viewport: { width: 360, height: 760 }, reducedMotion: 'reduce' });
  const errs = [], rate = [], manque = []; let n = 0, pire = [0, ''];
  p.on('pageerror', e => errs.push(p.url() + ' ' + e.message));
  for (const c of chs) {
    await p.goto(`${base}/chapitre/${c}/`);
    try {
      await p.waitForSelector('[data-chapitre]', { timeout: 15000 });
      await p.evaluate(() => { const d = document.querySelector('[data-realiser-chapitre]'); if (d) d.open = true; });
      await p.click(`[data-cle="36:plie-${c}"]`, { timeout: 8000 });
    } catch { manque.push(c); continue; }
    await p.waitForSelector('[data-formule-pliee]');
    const sel = await p.$('[data-formule-pliee] select'); const nb = sel ? await sel.evaluate(s => s.options.length) : 1;
    for (let i = 0; i < nb; i++) {
      if (sel) await sel.selectOption(String(i));
      const xs = await p.$$eval('[data-cherche]', l => l.map(e => e.dataset.cherche));
      for (const x of xs) {
        for (let essai = 0; essai < 6 && !(essai && await p.$('[data-fin]')); essai++) {
        await p.click(`[data-cherche="${x}"]`); await p.click('[data-recommencer]');
        for (let pas = 0; pas < 14 && !(await p.$('[data-fin]')); pas++) {
          let fait = false;
          for (const id of (await p.$$eval('.fp-scene [data-cible]', l => l.map(e => e.dataset.cible))).sort(() => (essai ? Math.random() - .5 : 0))) {
            await p.click(`.fp-scene [data-cible="${id}"]`);
            if (await p.$('[data-dit="oui"]')) { fait = true; break; }
          }
          const d = await p.evaluate(() => Math.max(0, ...[...document.querySelectorAll('.fp-egalite')].map(e => e.scrollWidth - e.clientWidth)));
          if (d > pire[0]) pire = [d, `${c} ${i} ${x}`];
          if (!fait) break;
        }
        }
        n++; if (!(await p.$('[data-fin]'))) rate.push(`${c} ${i} ${x}`);
      }
    }
  }
  console.log(chs.length, 'chapitres,', n, 'isolements joués ; sans carte', manque, '; non aboutis', rate.length, rate.slice(0, 8), '; débordement', pire, '; erreurs', errs.length, errs.slice(0, 3));
  await b.close();
})();
