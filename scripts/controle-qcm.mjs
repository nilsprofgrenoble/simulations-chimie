// Contrôle des biais des QCM d'une simulation : bonne réponse trop souvent la plus longue, ou trop souvent à la même place.
// Usage : node scripts/controle-qcm.mjs src/simulations/Oeil1.jsx src/simulations/oeil1Exos.js [--strict]
//   • Fichiers de simulation (.jsx) : chaque tâche { type: 'qcm', …, bonne: N, options: ['…', …] } du parcours guidé (et des défis écrits sous la même forme).
//   • Fichiers d'exercices (.js) : chaque liste d'options V('…') / F('…') (ANA, VAL, justifications) ; la place n'y est pas jugée (les options
//     d'exercices sont mélangées à l'affichage), seule la longueur l'est.
// Règles (préférences de Nils) : la bonne réponse n'est pas la plus longue dans plus de 25 % des QCM, ni la plus courte dans plus de 40 % (sinon le biais s'inverse) ; aucune place ne reçoit plus de 40 % des bonnes
// réponses d'un parcours ; jamais la même place deux fois de suite ; la bonne réponse n'est jamais la plus longue de plus de 30 % devant la suivante.
// --strict : code de sortie 1 si une règle est dépassée (à lancer avant chaque publication d'une simulation).
import { readFileSync } from 'node:fs';

const fichiers = process.argv.slice(2).filter(a => !a.startsWith('--')), STRICT = process.argv.includes('--strict');
const nettoie = s => s.replace(/frac\(([^|]*)\|([^)]*)\)/g, '$1/$2').replace(/\\u202f| /g, ' ');
// lit une liste de chaînes '…' ou "…" ou `…` à partir de l'indice i (juste après le crochet ouvrant)
function chaines(src, i) {
  const out = []; let k = i;
  while (k < src.length) {
    const c = src[k];
    if (c === ']') return { out, fin: k };
    if (c === "'" || c === '"' || c === '`') { let j = k + 1, s = ''; while (j < src.length && src[j] !== c) { if (src[j] === '\\') { s += src[j + 1]; j += 2; } else s += src[j++]; } out.push(nettoie(s)); k = j + 1; continue; }
    k++;
  }
  return { out, fin: k };
}
let defauts = 0;
const pct = (a, n) => (n ? Math.round(100 * a / n) : 0);
for (const f of fichiers) {
  const src = readFileSync(f, 'utf8');
  if (f.endsWith('.jsx')) {
    // tâches QCM : on repère « bonne: N » et la liste « options: [ » la plus proche dans le même objet
    const qcm = [];
    const re = /type:\s*'qcm'/g; let m;
    while ((m = re.exec(src))) {
      // le bloc s'arrête au QCM suivant : un QCM dont les options ne sont pas une liste de textes (fractions JSX, variable) n'emprunte pas celles du suivant
      const rn = /type:\s*'qcm'/g; rn.lastIndex = m.index + 1; const suiv = rn.exec(src);
      const bloc = src.slice(m.index, Math.min(m.index + 4000, suiv ? suiv.index : Infinity)), b = bloc.match(/bonne:\s*(\d+)/), o = bloc.indexOf('options: [');
      if (!b || o < 0) continue;
      const { out } = chaines(bloc, o + 'options: ['.length);
      const titre = (src.slice(Math.max(0, m.index - 600), m.index).match(/titre:\s*'([^']*)'(?![\s\S]*titre:)/) || [])[1] || '?';
      qcm.push({ bonne: Number(b[1]), opts: out, titre });
    }
    const n = qcm.length, longue = qcm.filter(q => { const l = q.opts.map(x => x.length), lb = l[q.bonne]; return l.every((x, i) => i === q.bonne || x < lb); });
    const tropLongue = qcm.filter(q => { const l = q.opts.map(x => x.length), lb = l[q.bonne], autres = l.filter((_, i) => i !== q.bonne); return lb > 1.3 * Math.max(...autres); });
    const courte = qcm.filter(q => { const l = q.opts.map(x => x.length), lb = l[q.bonne]; return l.every((x, i) => i === q.bonne || x > lb); });
    const places = [0, 0, 0, 0, 0]; qcm.forEach(q => { places[q.bonne]++; });
    const suites = qcm.filter((q, i) => i > 0 && q.bonne === qcm[i - 1].bonne);
    console.log(`\n${f} : ${n} QCM`);
    console.log(`  bonne réponse la plus longue : ${longue.length} (${pct(longue.length, n)} %)${longue.length ? ' → ' + longue.map(q => `« ${q.titre} »`).join(', ') : ''}`);
    console.log(`  bonne réponse nettement plus longue (+30 %) : ${tropLongue.length}${tropLongue.length ? ' → ' + tropLongue.map(q => `« ${q.titre} »`).join(', ') : ''}`);
    console.log(`  bonne réponse la plus courte : ${courte.length} (${pct(courte.length, n)} %)${courte.length ? ' → ' + courte.map(q => `« ${q.titre} »`).join(', ') : ''}`);
    console.log(`  places de la bonne réponse (1re, 2e, 3e, 4e) : ${places.slice(0, 4).join(', ')} ; en 1re place : ${places[0]} (${pct(places[0], n)} %)`);
    console.log(`  même place deux fois de suite : ${suites.length}${suites.length ? ' → ' + suites.map(q => `« ${q.titre} »`).join(', ') : ''}`);
    if (pct(longue.length, n) > 25 || pct(courte.length, n) > 40 || tropLongue.length || Math.max(...places) > Math.ceil(0.4 * n) || suites.length) defauts++;
  } else {
    // exercices : listes d'options V(…)/F(…)
    const listes = []; const re = /options:\s*\[/g; let m;
    while ((m = re.exec(src))) {
      let k = m.index + m[0].length, depth = 1, j = k; while (j < src.length && depth) { if (src[j] === '[') depth++; else if (src[j] === ']') depth--; j++; }
      const corps = src.slice(k, j - 1), items = [...corps.matchAll(/\b([VF])\('((?:[^'\\]|\\.)*)'/g)].map(x => ({ ok: x[1] === 'V', t: nettoie(x[2]) }));
      if (items.length >= 2 && items.filter(x => x.ok).length === 1) listes.push(items);
    }
    const longue = listes.filter(l => { const b = l.find(x => x.ok).t.length; return l.every(x => x.ok || x.t.length < b); });
    const courte = listes.filter(l => { const b = l.find(x => x.ok).t.length; return l.every(x => x.ok || x.t.length > b); });
    const trop = listes.filter(l => { const b = l.find(x => x.ok).t.length; return b > 1.3 * Math.max(...l.filter(x => !x.ok).map(x => x.t.length)); });
    console.log(`\n${f} : ${listes.length} listes d’options d’exercices`);
    console.log(`  bonne réponse la plus longue : ${longue.length} (${pct(longue.length, listes.length)} %)${longue.length ? ' → ' + longue.map(l => `« ${l.find(x => x.ok).t.slice(0, 50)}… »`).join(' ; ') : ''}`);
    console.log(`  bonne réponse la plus courte : ${courte.length} (${pct(courte.length, listes.length)} %)`);
    console.log(`  nettement plus longue (+30 %) : ${trop.length}`);
    if (pct(longue.length, listes.length) > 25 || pct(courte.length, listes.length) > 40 || trop.length) defauts++;
  }
}
console.log(defauts ? `\n${defauts} fichier(s) au-delà des règles.` : '\nOK : aucune dérive.');
if (STRICT && defauts) process.exit(1);
