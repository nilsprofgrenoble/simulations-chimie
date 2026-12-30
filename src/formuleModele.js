// ═══════════════════════════════════════════════════════════════════
//  LA FORMULE QUI SE PLIE : modèle sans dessin. L'élève touche une grandeur ; si le geste est permis, la même opération
//  s'applique aux deux côtés ; sinon la formule résiste et dit pourquoi. Dessin : FormulePliee.jsx. Test : node src/formuleModele.test.mjs
//
//  Écriture d'une relation (la même que isolerChapitres.js, avec en plus les sommes et les parenthèses) :
//    'Φ = U·S·ΔT'   'p_B = p_A + ρ·g·h'   'Q = m·c·(θ_f − θ_i)'   'c_a = c_b·V_b/V_a'   'E = k·x²/2'
//  Expression = liste de termes { s: ±1, num: [facteurs], den: [facteurs] } ;
//  facteur = { v: symbole } | { n: nombre } | { g: expression } (parenthèse) | { fn: fonction, a: expression }, avec p: 2 pour un carré.
//  Fonctions : sin, cos, tan, arcsin, arccos, arctan, ln, log, exp, exp10 (10^…), sqrt.
//    'n_1·sin(i_1) = n_2·sin(i_2)'   'N = N_0·exp(−λ·t)'   'I = I_0·10^(L/10)'   'u = s/sqrt(n)'
// ═══════════════════════════════════════════════════════════════════
const NOMBRE = /^(\d+(?:,\d+)?|π|ln2)$/;
const FONCTION = /^(sin|cos|tan|arcsin|arccos|arctan|ln|log|exp|sqrt|10\^)(\(.*\))$/;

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
  return couper(t.trim(), '·').flatMap(([, brut]) => {
    const x = brut.trim();
    if (!x || x === '1') return [];
    const m = FONCTION.exec(x);
    if (m) return [{ fn: m[1] === '10^' ? 'exp10' : m[1], a: lireExpression(sansParentheses(m[2])) }];
    if (x.startsWith('(')) {
      const e = lireExpression(sansParentheses(x));
      return e.length === 1 && e[0].s === 1 && !e[0].den.length ? e[0].num : [{ g: e }];   // « /(M·V) » : deux facteurs, pas une parenthèse
    }
    if (NOMBRE.test(x)) return [{ n: x }];
    return [x.endsWith('²') ? { v: x.slice(0, -1), p: 2 } : { v: x, p: 1 }];
  });
}
export function lireExpression(t) {
  return couper(t.trim(), '+−').filter(([, x]) => x.trim()).map(([sep, x]) => {
    const [haut, bas] = couper(x.trim(), '/').map(([, y]) => y);
    const num = facteurs(haut);
    return { s: sep === '−' ? -1 : 1, num: num.length ? num : [{ n: '1' }], den: bas ? facteurs(bas) : [] };
  });
}
export function lireRelation(s) {
  const [g, d] = s.split('|')[0].split('=').map(x => x.trim());
  return { g: lireExpression(g), d: lireExpression(d) };
}

const contientF = (f, x) => (f.v !== undefined ? f.v === x : f.n !== undefined ? false : contient(f.g || f.a, x));
export const contient = (e, x) => e.some(t => t.num.some(f => contientF(f, x)) || t.den.some(f => contientF(f, x)));
/** Les grandeurs que l'on peut chercher : toutes celles du membre de droite. */
export function inconnues(rel) {
  const out = [];
  const voir = e => e.forEach(t => [...t.num, ...t.den].forEach(f => { if (f.v !== undefined) out.includes(f.v) || out.push(f.v); else if (f.g || f.a) voir(f.g || f.a); }));
  voir(rel.d);
  return out;
}

export const debut = (rel, x) => ({ g: rel.g, d: rel.d, x, cote: contient(rel.d, x) ? 'd' : 'g' });
const seul = (e, x) => e.length === 1 && e[0].s === 1 && !e[0].den.length && e[0].num.length === 1 && e[0].num[0].v === x && e[0].num[0].p === 1;
export const fini = etat => seul(etat[etat.cote], etat.x);

// ---------- écriture en texte (pour les messages) ----------
const base = f => {
  if (f.v !== undefined) return f.v;
  if (f.n !== undefined) return f.n === 'ln2' ? 'ln 2' : f.n;
  if (f.g) return `(${texte(f.g)})`;
  return `${f.fn === 'exp' ? 'e^' : f.fn === 'exp10' ? '10^' : f.fn === 'sqrt' ? '√' : f.fn}(${texte(f.a)})`;
};
export const texteF = f => base(f) + (f.p === 2 ? '²' : '');
const produit = l => (l.length ? l.map(texteF).join(' × ') : '1');
const texteT = t => (t.den.length ? `${produit(t.num)} / ${t.den.length > 1 ? `(${produit(t.den)})` : produit(t.den)}` : produit(t.num));
export const texte = e => e.map((t, i) => `${i ? (t.s < 0 ? ' − ' : ' + ') : t.s < 0 ? '−' : ''}${texteT(t)}`).join('');

// ---------- opérations sur le côté sans l'inconnue (ou sur les deux) ----------
const enUnTerme = e => (e.length === 1 ? e[0] : { s: 1, num: [{ g: e }], den: [] });
const multiplier = (e, f) => { const t = enUnTerme(e); return [{ ...t, num: [...t.num.filter(a => a.n !== '1'), f] }]; };
const diviser = (e, f) => { const t = enUnTerme(e); return [{ ...t, den: [...t.den, f] }]; };
// une parenthèse restée seule dans son côté n'est plus utile
const deballer = e => (e.length === 1 && e[0].s === 1 && !e[0].den.length && e[0].num.length === 1 && e[0].num[0].g && e[0].num[0].p !== 2 ? e[0].num[0].g : e);
// ---------- fonctions ----------
export const INVERSE = { sin: 'arcsin', cos: 'arccos', tan: 'arctan', arcsin: 'sin', arccos: 'cos', arctan: 'tan', ln: 'exp', exp: 'ln', log: 'exp10', exp10: 'log', sqrt: 'carre' };
const fonction = (fn, e, marque) => [{ s: 1, num: [{ fn, a: e, ...marque }], den: [] }];
const auCarre = (e, marque) => {
  const t = e[0], f = t.num[0];
  return e.length === 1 && t.s === 1 && !t.den.length && t.num.length === 1 && f.p !== 2 && (f.v !== undefined || f.fn)
    ? [{ ...t, num: [{ ...f, p: 2, ...marque }] }] : [{ s: 1, num: [{ g: e, p: 2, ...marque }], den: [] }];
};
const appliquer = (inv, e, marque) => (inv === 'carre' ? auCarre(e, marque) : fonction(inv, e, marque));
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
    const fx = [...T.num, ...T.den].find(a => a.fn && contientF(a, x));
    if (fx) return non(`Pas encore. ${x} est à l’intérieur de ${nomFonction(fx.fn)} : il faut d’abord défaire ${nomFonction(fx.fn)}.`);
    const autour = [...T.num.filter(a => !a.g), ...T.den];
    return non(`Pas encore. La parenthèse forme un bloc : retirez d’abord ${autour.length ? produit(autour) : 'ce qui l’entoure'}.`);
  }
  if (cible.lieu === 'signe') return oui(signes(S, -1), signes(O, -1), { k: 'oppose' });
  if (cible.lieu === 'exp') {
    if (T.den.length || T.num.length > 1) return non('Pas encore. Le carré ne porte que sur ce que vous cherchez : retirez d’abord ce qui l’entoure.');
    if (T.s < 0) return non('Pas encore. Occupez-vous d’abord du signe moins.');
    return oui([{ ...T, num: [{ ...T.num[cible.i ?? 0], p: 1 }] }], fonction('sqrt', O), { k: 'racine' });
  }
  if (cible.lieu === 'num') {
    if (f.n === '1') return non('Diviser par 1 ne change rien. Touchez autre chose.');
    if (f.fn && contientF(f, x)) {
      if (T.den.length || T.num.length > 1) return non(`Pas encore. Retirez d’abord ce qui entoure ${nomFonction(f.fn)}.`);
      if (T.s < 0) return non('Pas encore. Occupez-vous d’abord du signe moins.');
      if (f.p === 2) return non('Pas encore. Défaites d’abord le carré.');
      return oui(f.a, appliquer(INVERSE[f.fn], O), { k: f.fn === 'sqrt' ? 'carre' : 'inverse', fn: f.fn });
    }
    if (contientF(f, x)) return non(f.v === x ? `${x} est la grandeur cherchée : elle reste. Touchez ce qui l’entoure.` : 'Cette parenthèse contient la grandeur cherchée. Retirez d’abord ce qui l’entoure.');
    return oui([{ ...T, num: T.num.filter((a, i) => i !== cible.i) }], diviser(O, f), { k: 'diviser', quoi: f, i: cible.i });
  }
  // au dénominateur
  const nS = [{ ...T, den: T.den.filter((a, i) => i !== cible.i) }];
  return oui(nS, multiplier(O, f), { k: 'multiplier', quoi: f, i: cible.i }, contientF(f, x));
}

export const nomFonction = fn => ({ exp: 'l’exponentielle', exp10: 'la puissance de 10', sqrt: 'la racine carrée' }[fn] || fn);
export const VERBES = { soustraire: 'soustraire', ajouter: 'ajouter', diviser: 'diviser par', multiplier: 'multiplier par' };
const APPLIQUER = { arcsin: 'appliquer arcsin', arccos: 'appliquer arccos', arctan: 'appliquer arctan', sin: 'appliquer sin', cos: 'appliquer cos', tan: 'appliquer tan', exp: 'appliquer l’exponentielle', ln: 'appliquer ln', exp10: 'écrire 10 puissance', log: 'appliquer log' };
export function phrase(op) {
  const q = !op.quoi ? '' : Array.isArray(op.quoi) ? texte(op.quoi) : texteF(op.quoi);
  if (op.k === 'soustraire') return `On soustrait ${q} des deux côtés.`;
  if (op.k === 'ajouter') return `On ajoute ${q} aux deux côtés.`;
  if (op.k === 'diviser') return `On divise les deux côtés par ${q}.`;
  if (op.k === 'multiplier') return `On multiplie les deux côtés par ${q}.`;
  if (op.k === 'racine') return 'On prend la racine carrée des deux côtés (les grandeurs sont ici positives).';
  if (op.k === 'carre') return 'On élève les deux côtés au carré : c’est l’inverse de la racine carrée.';
  if (op.k === 'inverse') {
    const inv = INVERSE[op.fn];
    if (inv === 'exp') return 'On applique l’exponentielle aux deux côtés : c’est l’inverse de ln.';
    if (inv === 'ln') return 'On applique ln aux deux côtés : c’est l’inverse de l’exponentielle.';
    if (inv === 'exp10') return 'On écrit 10 à la puissance de chaque côté : c’est l’inverse de log.';
    if (inv === 'log') return 'On applique log aux deux côtés : c’est l’inverse de la puissance de 10.';
    return `On applique ${inv} aux deux côtés (touche ${op.fn}⁻¹ de la calculatrice).`;
  }
  return 'On change tous les signes des deux côtés.';
}

/** Niveau 2 : l'élève choisit l'opération après avoir touché la bonne grandeur. */
export function choixOperation(op) {
  if (op.k === 'oppose') return null;
  if (op.k === 'racine' || op.k === 'carre') return [{ k: 'racine', nom: 'prendre la racine carrée' }, { k: 'carre', nom: 'élever au carré' }, { k: 'diviser', nom: 'diviser par 2' }, { k: 'multiplier', nom: 'multiplier par 2' }];
  if (op.k === 'inverse') {
    const n = op.fn === 'exp' ? 'e' : op.fn === 'exp10' ? '10' : op.fn;
    return [{ k: 'diviser', nom: `diviser par ${n}` }, { k: 'inverse', nom: APPLIQUER[INVERSE[op.fn]] }, { k: 'multiplier', nom: `multiplier par ${n}` }, { k: 'encore', nom: APPLIQUER[op.fn] }];
  }
  const q = Array.isArray(op.quoi) ? texte(op.quoi) : texteF(op.quoi);
  return ['multiplier', 'diviser', 'ajouter', 'soustraire'].map(k => ({ k, nom: `${VERBES[k]} ${q}` }));
}
export function refusOperation(k, op) {
  if (op.k === 'inverse') return k === 'encore' ? 'Cela l’appliquerait une deuxième fois : il faut la fonction inverse.' : `${op.fn === 'exp' || op.fn === 'exp10' ? 'Une puissance' : op.fn} n’est pas un facteur : on ne peut ni diviser ni multiplier par elle. Il faut la fonction inverse.`;
  if (op.k === 'racine') return 'Pour défaire un carré, il faut l’opération inverse.';
  if (op.k === 'carre') return 'Pour défaire une racine carrée, il faut l’opération inverse.';
  if ((op.k === 'diviser' || op.k === 'multiplier') && (k === 'ajouter' || k === 'soustraire')) return 'Cette grandeur est liée par une multiplication ou un quotient, pas par une addition.';
  if ((op.k === 'ajouter' || op.k === 'soustraire') && (k === 'multiplier' || k === 'diviser')) return 'Ce terme est lié au reste par une addition ou une soustraction, pas par un produit.';
  if (op.k === 'diviser') return 'Elle multiplie : pour la retirer, il faut faire l’opération inverse.';
  if (op.k === 'multiplier') return 'Elle est au dénominateur, elle divise : il faut faire l’opération inverse.';
  return 'Ce serait l’ajouter une deuxième fois : il faut faire l’opération inverse.';
}

/** La ligne « sur la copie » : l'égalité d'avant, avec l'opération écrite en rouge des deux côtés et ce qui se simplifie barré. */
export function ecriture(etat, cible, op) {
  const { cote } = etat, autre = cote === 'g' ? 'd' : 'g';
  const S = etat[cote], O = etat[autre];
  let nS = S, nO = O;
  if (op.k === 'diviser' || op.k === 'multiplier') {
    const lieu = op.k === 'diviser' ? 'num' : 'den', face = op.k === 'diviser' ? 'den' : 'num';
    const f = { ...op.quoi, rouge: true };
    const barrer = l => l.map((a, i) => (i === op.i ? { ...a, barre: true } : a));
    nS = [{ ...S[0], [lieu]: barrer(S[0][lieu]), [face]: [...S[0][face], { ...f, barre: true }] }];
    nO = op.k === 'diviser' ? diviser(O, f) : multiplier(O, f);
  } else if (op.k === 'soustraire' || op.k === 'ajouter') {
    const t = { ...op.quoi[0], s: op.k === 'soustraire' ? -1 : 1, rouge: true };
    nS = [...S.map((u, i) => (i === op.rang ? { ...u, barre: true } : u)), { ...t, barre: true }];
    nO = [...O, t];
  } else if (op.k === 'racine' || op.k === 'carre' || op.k === 'inverse') {
    const inv = op.k === 'racine' ? 'sqrt' : op.k === 'carre' ? 'carre' : INVERSE[op.fn];
    nS = appliquer(inv, S, { rouge: true });
    nO = appliquer(inv, O, { rouge: true });
  } else {
    const marquer = e => signes(e, -1).map(t => ({ ...t, rouge: true }));
    nS = marquer(S);
    nO = marquer(O);
  }
  return { ...etat, [cote]: nS, [autre]: nO };
}

// ---------- les relations proposées ----------
// En plus de isolerChapitres.js (produits et quotients) : les sommes, les parenthèses et les chapitres qui n'y sont pas.
// Relations reprises de relationsChapitre.js (au programme du chapitre) ; avec leurs sinus, cosinus, tangentes, logarithmes, exponentielles et racines.
export const EN_PLUS = {
  '2gt-lumiere': ['n = c/v', 'A′B′ = AB·OA′/OA', 'sin(i_2) = n_1·sin(i_1)/n_2'],
  '1g-fluide': ['p_B = p_A + ρ·g·h'],
  'stl1-analyses': ['c_A = c_B·V_E/V_A', 'A = k·c', 'ρ = (m_2 − m_1)/V', 'A = log(I_0/I)'],
  'stl1-image-couleur': ['f = 1/T'],
  'stl1-image-photo': ['γ = OA′/OA', 'D = f′/N'],
  'stl1-image-numerique': ['D = N/Δt'],
  'stl1-tout-ou-rien': ['U = U_0 + s·T', 'E = m·c·(T_c − T_i)', 'Δt = E/P'],
  'stl1-pcm-structure': ['n = m/M', 'c = m/(M·V)'],
  'stl1-pcm-solutions': ['n = m/M', 'c = n/V', 'c = m/(M·V)'],
  'stl1-pcm-mouvements': ['v = (x_2 − x_1)/Δt', 'a = (v_2 − v_1)/Δt', 'E_c = m·v²/2'],
  'stl1-pcm-ondes': ['λ = v/f', 'd = v·τ/2', 'E = h·c/λ'],
  'tstl-thermique': ['Q = m·c·(θ_f − θ_i)', 'R_th = e/(λ·S)'],
  'tstl-fluides': ['p_B = p_A + ρ·g·h'],
  'tstl-spectroscopies': ['A = a·c + b'],
  'bts-mecanismes': ['v = k·[RBr]·[B]'],
  'bts-polymeres': ['Ip = M_w/M_n', 'DP_n = M_n/M_0'],
  'sti1-enjeux': ['E = P·Δt', 'η = P_u/P_r'],
  'sti1-chimique': ['Q = m·c·Δθ', 'E = m·PC'],
  'sti1-electrique': ['U = R·I', 'P = U·I', 'P = R·I²', 'P = U²/R', 'E = U·I·Δt', 'U_eff = U_max/sqrt(2)'],
  'sti1-interne': ['T = θ + 273,15', 'ΔU = m·c·(T_f − T_i)', 'Q = m·L', 'R_th = (θ_int − θ_ext)/Φ'],
  'sti1-mecanique': ['P = m·g', 'F = k·x', 'd = v·Δt', 'E_c = m·v²/2', 'E_p = m·g·z', 'E_m = E_c + E_p', 'W = F·d·cos(α)'],
  'sti1-lumiere': ['P = E·S', 'η = P_u/P_r'],
  'sti1-materiaux': ['ρ = m/V', 'R = ρ·L/S', 'n = sin(i_1)/sin(i_2)'],
  'sti1-onde': ['c = λ/T', 'λ = c/f'],
  'sti1-son': ['c = λ·f', 'd = c·Δt/2', 'I = P/S', 'S = 4·π·r²'],
  'sti1-em': ['λ = c/f'],
  'sti2-mesure': ['v = d/Δt', 'u = s/sqrt(n)'],
  'sti2-enjeux': ['E = P·Δt', 'P = ΔE/Δt', 'η = P_u/P_a'],
  'sti2-chimique': ['E = U·Q', 'Q = I·Δt', 'E_m = E/m', 'E_v = E/V'],
  'sti2-electrique': ['S = U_eff·I_eff', 'k = P/S', 'p = R·I_eff²', 'η = P_2/P_1', 'U_eff = U_max/sqrt(2)'],
  'sti2-interne': ['Φ = ΔT/R_th', 'R_th = e/(λ·S)', 'E = Φ·Δt', 'R_th = R_1 + R_2 + R_3'],
  'sti2-mecanique': ['F_m = m·a + f', 'P = m·g', 'W = m·g·h', 'E_c = m·v²/2', 'p = F/S', 'v = R·ω', 'P = C·ω', 'M = F·d'],
  'sti2-lumiere': ['ΔE = h·f', 'P = U·I', 'Q = m·c·Δθ'],
  'sti2-materiaux': ['Q = m·c·ΔT', 'Q = m·L', 'A = N/Δt', 'E = Δm·c²'],
  'sti2-combustions': ['n = m/M', 'E = n·E_m'],
  'sti2-redox': ['Q = I·Δt', 'n_e = Q/F', 'm = M·I·Δt/(2·F)'],
  'sti2-acido-basique': ['c_1·V_1 = c_2·V_2', 'pH = −log([H₃O⁺])', '[H₃O⁺] = 10^(−pH)'],
  'sti2-onde': ['f = 1/T', 'f_n = n·f'],
  'sti2-son': ['f = 1/T', 'I = n·I_1', 'I_i = I_r + I_a + I_t', 'R = L_1 − L_2', 'α = 1 − I_r/I_i', 'L = 10·log(I/I_0)', 'I = I_0·10^(L/10)'],
  'sti2-em': ['λ = c/f', 'ℓ = λ/4'],
  '2gt-mesure': ['u = s/sqrt(n)'],
  '1g-mesure': ['u = s/sqrt(n)', 'u = a/sqrt(3)'],
  'tg-mesure': ['u = s/sqrt(n)'],
  'tstl-mesure': ['u = s/sqrt(n)', 'u = a/sqrt(3)'],
  'bts-mesures': ['u = s/sqrt(n)'],
  'stl1-mesure-incertitudes': ['u = s/sqrt(n)', 'u = a/sqrt(3)'],
  'sti1-mesure': ['u = s/sqrt(n)'],
  'tstl-ondes-refraction': ['sin(i_2) = n_1·sin(i_1)/n_2'],
  'tstl-ondes': ['tan(θ) = x/D', 'λ = a·sin(θ)'],
  'tstl-ondes-stockage': ['p = λ/sin(θ)', 'tan(θ) = d/(2·D)'],
  'stl1-pcm-acides-bases': ['pH = −log([H₃O⁺])', '[H₃O⁺] = 10^(−pH)'],
  'tg-composition': ['pH = −log([H₃O⁺]/c°)', '[H₃O⁺] = c°·10^(−pH)'],
  'tg-etat-final': ['pH = pK_A + log([A⁻]/[AH])'],
  'tstl-acides-bases': ['pH = −log([H₃O⁺]/c°)', '[H₃O⁺] = c°·10^(−pH)', 'pH = pK_A + log([A⁻]/[AH])'],
  'tstl-pcm-reactions-acido-basiques': ['pH = −log([H₃O⁺])', '[H₃O⁺] = 10^(−pH)', 'pH = pK_A + log([A⁻]/[AH])'],
  'tg-ondes': ['L = 10·log(I/I_0)'],
  'tg-evolution-temporelle': ['N = N_0·exp(−λ·t)'],
  'tstl-pcm-radioactivite': ['N = N_0·exp(−λ·t)'],
  'tg-circuit-rc': ['u_C = E·exp(−t/τ)'],
  'tstl-ondes-oscillateurs': ['A = A_0·exp(−t/τ)', 'v = sqrt(2·E_m/m)'],
  'bts-cinetique': ['k = A·exp(−E_a/(R·T))', 't½ = ln2/k'],
  'tg-newton': ['v_f = sqrt(v_0² + 2·g·h)', 'v_y = v_0·sin(α)'],
  'tstl-pcm-energie-mecanique': ['v = sqrt(2·g·h)', 'W = F·d·cos(α)'],
  'tstl-pcm-mouvements': ['t_S = v_0·sin(α)/g', 'v_x = v_0·cos(α)'],
  'tstl-signaux': ['A_c = A_max/sqrt(2)'],
  'bts-mouillage': ['W_a = γ_LV·(1 + cos(θ))'],
};
export const relationsDe = (chap, specs) => [...new Set([...(EN_PLUS[chap] || []), ...(specs[chap] || []).map(s => s.split('|')[0].trim())])];
