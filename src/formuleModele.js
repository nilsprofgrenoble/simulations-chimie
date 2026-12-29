// ═══════════════════════════════════════════════════════════════════
//  LA FORMULE QUI SE PLIE : modèle sans dessin. L'élève touche une grandeur ; si le geste est permis, la même opération
//  s'applique aux deux côtés ; sinon la formule résiste et dit pourquoi. Dessin : FormulePliee.jsx. Test : node src/formuleModele.test.mjs
//
//  Écriture d'une relation (la même que isolerChapitres.js, avec en plus les sommes et les parenthèses) :
//    'Φ = U·S·ΔT'   'p_B = p_A + ρ·g·h'   'Q = m·c·(θ_f − θ_i)'   'c_a = c_b·V_b/V_a'   'E = k·x²/2'
//  Expression = liste de termes { s: ±1, num: [facteurs], den: [facteurs] } ;
//  facteur = { v: symbole, p: 1|2 } | { n: nombre } | { g: expression } (parenthèse) | { r: expression } (racine).
// ═══════════════════════════════════════════════════════════════════
const NOMBRE = /^(\d+(?:,\d+)?|π)$/;

// Coupe au premier niveau (hors parenthèses)
function couper(t, seps) {
  const out = []; let prof = 0, cur = '', sep = null;
  for (const c of t) {
    if (c === '(') prof++;
    if (c === ')') prof--;
    if (!prof && seps.includes(c)) { out.push([sep, cur]); sep = c; cur = ''; } else cur += c;
  }
  out.push([sep, cur]);
  return out;
}
const sansParentheses = t => {
  if (!(t.startsWith('(') && t.endsWith(')'))) return t;
  let prof = 0;
  for (let i = 0; i < t.length - 1; i++) { prof += t[i] === '(' ? 1 : t[i] === ')' ? -1 : 0; if (!prof) return t; }
  return t.slice(1, -1).trim();
};
function facteurs(t) {
  return couper(sansParentheses(t.trim()), '·').map(([, x]) => x.trim()).filter(x => x && x !== '1').map(x => {
    if (x.startsWith('(')) return { g: lireExpression(sansParentheses(x)) };
    if (NOMBRE.test(x)) return { n: x };
    return x.endsWith('²') ? { v: x.slice(0, -1), p: 2 } : { v: x, p: 1 };
  });
}
export function lireExpression(t) {
  return couper(t.trim(), '+−').filter(([, x]) => x.trim()).map(([sep, x]) => {
    const [haut, bas] = couper(x.trim(), '/').map(([, y]) => y);
    return { s: sep === '−' ? -1 : 1, num: facteurs(haut), den: bas ? facteurs(bas) : [] };
  });
}
export function lireRelation(s) {
  const [g, d] = s.split('|')[0].split('=').map(x => x.trim());
  return { g: lireExpression(g), d: lireExpression(d) };
}

const contientF = (f, x) => (f.v !== undefined ? f.v === x : f.n !== undefined ? false : contient(f.g || f.r, x));
export const contient = (e, x) => e.some(t => t.num.some(f => contientF(f, x)) || t.den.some(f => contientF(f, x)));
/** Les grandeurs que l'on peut chercher : toutes celles du membre de droite. */
export function inconnues(rel) {
  const out = [];
  const voir = e => e.forEach(t => [...t.num, ...t.den].forEach(f => { if (f.v !== undefined) out.includes(f.v) || out.push(f.v); else if (f.g) voir(f.g); }));
  voir(rel.d);
  return out;
}

export const debut = (rel, x) => ({ g: rel.g, d: rel.d, x, cote: contient(rel.d, x) ? 'd' : 'g' });
const seul = (e, x) => e.length === 1 && e[0].s === 1 && !e[0].den.length && e[0].num.length === 1 && e[0].num[0].v === x && e[0].num[0].p === 1;
export const fini = etat => seul(etat[etat.cote], etat.x);

// ---------- écriture en texte (pour les messages) ----------
export const texteF = f => (f.v !== undefined ? f.v + (f.p === 2 ? '²' : '') : f.n !== undefined ? f.n : f.g ? `(${texte(f.g)})` : `√(${texte(f.r)})`);
const produit = l => (l.length ? l.map(texteF).join(' × ') : '1');
const texteT = t => (t.den.length ? `${produit(t.num)} / ${t.den.length > 1 ? `(${produit(t.den)})` : produit(t.den)}` : produit(t.num));
export const texte = e => e.map((t, i) => `${i ? (t.s < 0 ? ' − ' : ' + ') : t.s < 0 ? '−' : ''}${texteT(t)}`).join('');

// ---------- opérations sur le côté sans l'inconnue (ou sur les deux) ----------
const enUnTerme = e => (e.length === 1 ? e[0] : { s: 1, num: [{ g: e }], den: [] });
const multiplier = (e, f) => { const t = enUnTerme(e); return [{ ...t, num: [...t.num, f] }]; };
const diviser = (e, f) => { const t = enUnTerme(e); return [{ ...t, den: [...t.den, f] }]; };
// une parenthèse restée seule dans son côté n'est plus utile
const deballer = e => (e.length === 1 && e[0].s === 1 && !e[0].den.length && e[0].num.length === 1 && e[0].num[0].g ? e[0].num[0].g : e);
const signes = (e, k) => e.map(t => ({ ...t, s: t.s * k }));

/**
 * Un geste sur le côté qui contient l'inconnue.
 * cible = { t: rang du terme, lieu: 'num' | 'den' | 'exp' | 'signe', i: rang du facteur, dans: true si le facteur est dans une parenthèse }
 * Rend { ok: true, etat, op: { k, quoi }, dit } ou { ok: false, dit }.
 */
export function toucher(etat, cible) {
  const { x, cote } = etat, autre = cote === 'g' ? 'd' : 'g';
  const S = etat[cote], O = etat[autre], T = S[cible.t];
  const non = dit => ({ ok: false, dit });
  const oui = (nS, nO, op, bascule) => {
    const e = { ...etat, [cote]: deballer(nS), [autre]: nO };
    if (bascule) e.cote = autre;
    return { ok: true, etat: e, op, dit: phrase(op) };
  };
  const f = cible.lieu === 'num' ? T.num[cible.i] : cible.lieu === 'den' ? T.den[cible.i] : null;

  if (S.length > 1) {
    if (contient([T], x)) {
      const reste = S.filter((u, i) => i !== cible.t)[0];
      return non(`Pas encore. ${texteT(reste)} est ${reste.s < 0 ? 'retranché' : 'ajouté'} à tout le reste : retirez-le d’abord.`);
    }
    // le terme entier change de côté
    const nS = S.filter((u, i) => i !== cible.t);
    return oui(nS, [...O, { ...T, s: -T.s }], { k: T.s > 0 ? 'soustraire' : 'ajouter', quoi: [{ ...T, s: 1 }], rang: cible.t });
  }

  if (cible.dans) {
    const autour = [...T.num.filter(a => !a.g), ...T.den];
    return non(`Pas encore. La parenthèse forme un bloc : retirez d’abord ${autour.length ? produit(autour) : 'ce qui l’entoure'}.`);
  }
  if (cible.lieu === 'signe') return oui(signes(S, -1), signes(O, -1), { k: 'oppose' });
  if (cible.lieu === 'exp') {
    if (T.den.length || T.num.length > 1) return non('Pas encore. Le carré ne porte que sur ce que vous cherchez : retirez d’abord ce qui l’entoure.');
    if (T.s < 0) return non('Pas encore. Occupez-vous d’abord du signe moins.');
    return oui([{ ...T, num: [{ v: x, p: 1 }] }], [{ s: 1, num: [{ r: O }], den: [] }], { k: 'racine' });
  }
  if (cible.lieu === 'num') {
    if (contientF(f, x)) return non(f.v === x ? `${x} est la grandeur cherchée : elle reste. Touchez ce qui l’entoure.` : 'Cette parenthèse contient la grandeur cherchée. Retirez d’abord ce qui l’entoure.');
    return oui([{ ...T, num: T.num.filter((a, i) => i !== cible.i) }], diviser(O, f), { k: 'diviser', quoi: f, i: cible.i });
  }
  // au dénominateur
  const nS = [{ ...T, den: T.den.filter((a, i) => i !== cible.i) }];
  return oui(nS, multiplier(O, f), { k: 'multiplier', quoi: f, i: cible.i }, contientF(f, x));
}

export const VERBES = { soustraire: 'soustraire', ajouter: 'ajouter', diviser: 'diviser par', multiplier: 'multiplier par', racine: 'prendre la racine carrée', oppose: 'changer les signes' };
export function phrase(op) {
  const q = !op.quoi ? '' : Array.isArray(op.quoi) ? texte(op.quoi) : texteF(op.quoi);
  if (op.k === 'soustraire') return `On soustrait ${q} des deux côtés.`;
  if (op.k === 'ajouter') return `On ajoute ${q} aux deux côtés.`;
  if (op.k === 'diviser') return `On divise les deux côtés par ${q}.`;
  if (op.k === 'multiplier') return `On multiplie les deux côtés par ${q}.`;
  if (op.k === 'racine') return 'On prend la racine carrée des deux côtés (les grandeurs sont ici positives).';
  return 'On change tous les signes des deux côtés.';
}

/** Niveau 2 : l'élève choisit l'opération après avoir touché la bonne grandeur. */
export function choixOperation(op) {
  if (op.k === 'racine' || op.k === 'oppose') return null;
  const q = Array.isArray(op.quoi) ? texte(op.quoi) : texteF(op.quoi);
  return ['multiplier', 'diviser', 'ajouter', 'soustraire'].map(k => ({ k, nom: `${VERBES[k]} ${q}` }));
}
export function refusOperation(k, op) {
  if ((op.k === 'diviser' || op.k === 'multiplier') && (k === 'ajouter' || k === 'soustraire')) return 'Cette grandeur est liée par une multiplication ou un quotient, pas par une addition.';
  if ((op.k === 'ajouter' || op.k === 'soustraire') && (k === 'multiplier' || k === 'diviser')) return 'Ce terme est lié au reste par une addition ou une soustraction, pas par un produit.';
  if (op.k === 'diviser') return 'Elle multiplie : pour la retirer, il faut faire l’opération inverse.';
  if (op.k === 'multiplier') return 'Elle est au dénominateur, elle divise : il faut faire l’opération inverse.';
  return 'Ce serait l’ajouter une deuxième fois : il faut faire l’opération inverse.';
}

// ---------- les relations proposées ----------
// Ajouts avec sommes et parenthèses, absents de isolerChapitres.js (qui n'a que des produits et des quotients)
export const AVEC_SOMMES = {
  'tstl-thermique': ['Q = m·c·(θ_f − θ_i)', 'R_th = e/(λ·S)'],
  'tstl-fluides': ['p_B = p_A + ρ·g·h'],
  'tstl-spectroscopies': ['A = a·c + b'],
};
export const relationsDe = (chap, specs) => [...new Set([...(AVEC_SOMMES[chap] || []), ...(specs[chap] || []).map(s => s.split('|')[0].trim())])];

/** La ligne « sur la copie » : l'opération écrite en rouge des deux côtés, avant de simplifier (rouge, barre : marques de dessin). */
export function ecriture(etat, cible, op) {
  const autre = etat.cote === 'g' ? 'd' : 'g', S = etat[etat.cote], O = etat[autre], T = S[cible.t];
  let nS = S, nO = O;
  const barrer = a => ({ ...a, barre: true }), rouge = a => ({ ...a, rouge: true });
  if (op.k === 'diviser') {
    nS = [{ ...T, num: T.num.map((a, i) => (i === op.i ? barrer(a) : a)), den: [...T.den, barrer(rouge(op.quoi))] }];
    nO = diviser(O, rouge(op.quoi));
  } else if (op.k === 'multiplier') {
    nS = [{ ...T, num: [...T.num, barrer(rouge(op.quoi))], den: T.den.map((a, i) => (i === op.i ? barrer(a) : a)) }];
    nO = multiplier(O, rouge(op.quoi));
  } else if (op.k === 'soustraire' || op.k === 'ajouter') {
    const t = rouge({ ...T, s: -T.s });
    nS = [...S.map((u, i) => (i === cible.t ? barrer(u) : u)), barrer(t)];
    nO = [...O, t];
  } else if (op.k === 'racine') {
    nS = [{ s: 1, num: [{ r: S, rouge: true }], den: [] }];
    nO = [{ s: 1, num: [{ r: O, rouge: true }], den: [] }];
  } else {
    nS = [{ s: -1, rouge: true, num: [{ g: S }], den: [] }];
    nO = [{ s: -1, rouge: true, num: [{ g: O }], den: [] }];
  }
  return { ...etat, [etat.cote]: nS, [autre]: nO };
}
