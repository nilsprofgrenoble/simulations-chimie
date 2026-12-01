// ════════════════════════════════════════════════════════════════════════════
//  TABLEUR — CELLULES CITÉES PAR UNE FORMULE (sans React, testé par tableurRefs.test.mjs)
//  Sert à colorer, pendant la saisie d'une formule (ou quand on sélectionne une cellule-formule),
//  les cellules et plages qu'elle utilise : =SOMME(A1:A5)/B2 → A1:A5 en bleu, B2 en rouge.
//  On ne colore pas les références à un autre onglet (Feuille2!A1) : leurs cellules ne sont pas sur cette feuille.
// ════════════════════════════════════════════════════════════════════════════
import { analyserAdresse } from './tableurCalculs.js';

export const COULEURS_REFS = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#be185d'];
const LETTRE = /[A-Za-z$]/, MOT = /[A-Za-zÀ-ÿ0-9_$.]/, ADR = /[A-Za-z$0-9]/;

// « =SOMME(A1:A5)/b2 » → [{ c1, l1, c2, l2, debut, fin, couleur }] (debut/fin : position dans le texte ; une même cellule garde la même couleur)
export function referencesFormule(texte) {
  const t = String(texte || '');
  if (t[0] !== '=') return [];
  const sortie = [], couleurs = new Map();
  const mot = (i, re) => { let j = i; while (j < t.length && re.test(t[j])) j++; return j; };
  let i = 1;
  while (i < t.length) {
    const ch = t[i];
    if (ch === '"') { i++; while (i < t.length && t[i] !== '"') i++; i++; continue; }                         // texte entre guillemets
    if (ch === "'") {                                                                                         // 'Mon onglet'!A1 : on saute le nom et la référence
      i++; while (i < t.length) { if (t[i] === "'") { if (t[i + 1] === "'") { i += 2; continue; } break; } i++; }
      i++; if (t[i] === '!') i = mot(i + 1, ADR); if (t[i] === ':') i = mot(i + 1, ADR);
      continue;
    }
    if (LETTRE.test(ch) && !/[A-Za-zÀ-ÿ0-9_.]/.test(t[i - 1] || '')) {
      const j = mot(i, MOT);
      if (t[j] === '!') { i = mot(j + 1, ADR); if (t[i] === ':') i = mot(i + 1, ADR); continue; }          // Feuille2!A1:B3
      if (t[j] === '(') { i = j; continue; }                                                                // fonction : SOMME(, LOG10(…
      const a = analyserAdresse(t.slice(i, j));
      if (a) {
        let b = a, fin = j;
        if (t[j] === ':') { const k = mot(j + 1, ADR), b2 = analyserAdresse(t.slice(j + 1, k)); if (b2) { b = b2; fin = k; } }
        const z = { c1: Math.min(a.c, b.c), l1: Math.min(a.l, b.l), c2: Math.max(a.c, b.c), l2: Math.max(a.l, b.l) };
        const cle = `${z.c1},${z.l1},${z.c2},${z.l2}`;
        if (!couleurs.has(cle)) couleurs.set(cle, COULEURS_REFS[couleurs.size % COULEURS_REFS.length]);
        sortie.push({ ...z, debut: i, fin, couleur: couleurs.get(cle) });
        i = fin; continue;
      }
      i = j; continue;
    }
    i++;
  }
  return sortie;
}

// Pour chaque cellule citée : sa couleur et les bords du rectangle à tracer (h, b, g, d). Les très grandes plages sont ignorées (lenteur).
export function cellulesCitees(refs, maxCellules = 3000) {
  const m = new Map();
  for (const r of refs) {
    if ((r.c2 - r.c1 + 1) * (r.l2 - r.l1 + 1) > maxCellules) continue;
    for (let l = r.l1; l <= r.l2; l++) for (let c = r.c1; c <= r.c2; c++) m.set(`${c},${l}`, { couleur: r.couleur, h: l === r.l1, b: l === r.l2, g: c === r.c1, d: c === r.c2 });
  }
  return m;
}
