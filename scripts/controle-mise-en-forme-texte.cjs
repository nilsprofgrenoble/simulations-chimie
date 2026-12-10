// Contrôle automatique de la mise en forme de l'éditeur de texte : ce qui est visible à l'écran doit être gardé à l'enregistrement (donc après rechargement).
// Usage : (serveur de développement lancé : npx vite --port 5173)  node scripts/controle-mise-en-forme-texte.cjs
//   BASE=http://localhost:5173/  (adresse du serveur)   CHROME=/chemin/vers/chrome  (facultatif)   NAVIGATEURS=chromium,firefox,webkit (facultatif)
// Principe : on met en forme du texte avec les vraies commandes du navigateur (gras, souligné, couleur, indice… dans tous les ordres), on passe
// le résultat dans le nettoyeur de texteDoc.js (celui qui sert à l'enregistrement), puis on compare, lettre par lettre, l'aspect avant et après.
// Contexte (10/12/2026) : Chrome et Safari posent le style sur la balise <sub> ou <sup> elle-même (<sub style="font-weight:bold">) ; le nettoyeur ne lisait pas ce style.
const pw = require('playwright');
const BASE = process.env.BASE || 'http://localhost:5173/';
const NAV = (process.env.NAVIGATEURS || 'chromium').split(',');

const PAGE = async () => {
  const m = await import('/src/simulations/texteDoc.js');
  const A = document.createElement('div'); A.contentEditable = 'true'; A.style.cssText = 'font:12pt serif;width:600px'; document.body.appendChild(A);
  const B = document.createElement('div'); B.style.cssText = 'font:12pt serif;width:600px'; document.body.appendChild(B);
  // aspect de chaque lettre : gras, italique, souligné, couleur, surlignage, indice/exposant (hérité des balises parentes)
  const va = (e, racine) => { for (; e && e !== racine; e = e.parentElement) { const v = getComputedStyle(e).verticalAlign; if (v === 'sub' || v === 'super') return v; } return ''; };
  const fond = (e, racine) => { for (; e && e !== racine; e = e.parentElement) { const v = getComputedStyle(e).backgroundColor; if (v !== 'rgba(0, 0, 0, 0)') return v; } return ''; };   // le fond n'est pas hérité : on remonte aux balises parentes
  const sig = racine => {
    const sortie = [], w = document.createTreeWalker(racine, 4); let n;
    while ((n = w.nextNode())) {
      const cs = getComputedStyle(n.parentElement);
      const sty = [Number(cs.fontWeight) >= 600 ? 'B' : '', cs.fontStyle === 'italic' ? 'I' : '', (cs.textDecorationLine || '').includes('underline') ? 'U' : '', cs.color, fond(n.parentElement, racine), va(n.parentElement, racine)].join('|');
      for (const c of n.data) if (c.trim()) sortie.push(c + '#' + sty);
    }
    return sortie.join(' ');
  };
  const problemes = [];
  // 1. toutes les paires de mises en forme, dans les deux ordres, avec la logique de la barre d'outils (styleWithCSS sauf indice / exposant)
  const cmds = { gras: ['bold'], ital: ['italic'], sou: ['underline'], rouge: ['foreColor', '#dc2626'], surl: ['hiliteColor', '#bbf7d0'], ind: ['subscript'], exp: ['superscript'] };
  const noms = Object.keys(cmds);
  const essai = (liste, init) => {
    A.innerHTML = init || '<div class="tx-b" data-id="b1" data-t="p">Bonjour tout le monde</div>';
    const t = A.firstChild.firstChild, r = document.createRange(); r.setStart(t, 3); r.setEnd(t, 10);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r); A.focus();
    for (const k of liste) { const [c, v] = cmds[k]; document.execCommand('styleWithCSS', false, !/^(sub|super)script$/.test(c)); document.execCommand(c, false, v); }
    const brut = A.firstChild.innerHTML, ref = sig(A);
    const h = m.nettoyerHtml(brut); B.innerHTML = h;
    if (sig(B) !== ref) problemes.push(`${liste.join(' puis ')} : « ${brut} » devient « ${h} »`);
    // le texte enregistré doit être stable : le renettoyer ne change rien
    if (m.nettoyerHtml(h) !== h) problemes.push(`${liste.join(' puis ')} : nettoyage non stable (« ${h} »)`);
  };
  for (const a of noms) for (const b of noms) if (a !== b) essai([a, b]);
  for (const a of noms) for (const b of noms) for (const c of noms) if (a !== b && b !== c && a !== c && (a === 'ind' || b === 'ind' || c === 'ind' || a === 'exp' || b === 'exp' || c === 'exp')) essai([a, b, c]);
  // 2. du HTML tel que les navigateurs l'écrivent
  const attendus = [
    ['<sub style="font-weight: bold;">x</sub>', '<sub><b>x</b></sub>'],
    ['<sup style="text-decoration-line: underline;">x</sup>', '<sup><u>x</u></sup>'],
    ['<b style="color: rgb(220, 38, 38);">x</b>', '<span style="color:#dc2626;"><b>x</b></span>'],
    ['<i style="font-weight: bold;">x</i>', '<b><i>x</i></b>'],
    ['<b style="font-weight: normal;">x</b>', 'x'],
    ['<span style="font-weight: bold; text-decoration-line: underline;">x</span>', '<b><u>x</u></b>'],
  ];
  for (const [entree, sortie] of attendus) { const r = m.nettoyerHtml(entree); if (r !== sortie) problemes.push(`« ${entree} » : attendu « ${sortie} », obtenu « ${r} »`); }
  // 3. documents déjà enregistrés : rien ne doit changer
  const anciens = ['Un <b>mot</b> &amp; deux', 'H<sub>2</sub>O et m<sup>2</sup>', '<b><u>gras souligné</u></b>', '<i>italique</i> et <u>souligné</u>',
    '<span style="color:#dc2626;">rouge</span>', '<span style="background-color:#bbf7d0;">surligné</span>', '<span style="font-size:20pt;">grand</span>',
    '<span style="color:#1d4ed8;"><sub>a</sub></span>', '<b><sub>x</sub></b>', '<i><u><b>trois</b></u></i>', 'ligne<br>suite', '<span style="color:#dc2626;background-color:#bbf7d0;font-size:14pt;"><b>tout</b></span>'];
  for (const h of anciens) { const r = m.nettoyerHtml(h); if (r !== h) problemes.push(`document ancien modifié : « ${h} » devient « ${r} »`); }
  return problemes;
};

(async () => {
  let echecs = 0;
  for (const nom of NAV) {
    const opts = nom === 'chromium' && process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {};
    const b = await pw[nom].launch(opts), p = await b.newPage();
    await p.goto(BASE); await p.waitForTimeout(1500);
    const pb = await p.evaluate(`(${PAGE.toString()})()`);
    console.log(`${nom} : ${pb.length ? pb.length + ' problème(s)' : 'OK'}`);
    pb.slice(0, 10).forEach(x => console.log('  - ' + x));
    echecs += pb.length; await b.close();
  }
  console.log(echecs ? 'MISE EN FORME : PROBLÈMES' : 'MISE EN FORME OK');
  process.exit(echecs ? 1 : 0);
})();
