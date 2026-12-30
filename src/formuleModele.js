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
  return couper(t.trim(), '·').flatMap(([, brut]) => {
    const x = brut.trim();
    if (!x || x === '1') return [];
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
const multiplier = (e, f) => { const t = enUnTerme(e); return [{ ...t, num: [...t.num.filter(a => a.n !== '1'), f] }]; };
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
    if (f.n === '1') return non('Diviser par 1 ne change rien. Touchez autre chose.');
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
  } else if (op.k === 'racine') {
    const racine = e => [{ s: 1, num: [{ r: e, rouge: true }], den: [] }];
    nS = racine(S);
    nO = racine(O);
  } else {
    const marquer = e => signes(e, -1).map(t => ({ ...t, rouge: true }));
    nS = marquer(S);
    nO = marquer(O);
  }
  return { ...etat, [cote]: nS, [autre]: nO };
}

// ---------- les relations proposées ----------
// En plus de isolerChapitres.js (produits et quotients) : les sommes, les parenthèses et les chapitres qui n'y sont pas.
// Relations reprises de relationsChapitre.js (au programme du chapitre) ; rien avec sinus, logarithme ou racine déjà écrite.
export const EN_PLUS = {
  '2gt-lumiere': ['n = c/v', 'A′B′ = AB·OA′/OA'],
  '1g-fluide': ['p_B = p_A + ρ·g·h'],
  'stl1-analyses': ['c_A = c_B·V_E/V_A', 'A = k·c', 'ρ = (m_2 − m_1)/V'],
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
  'sti1-electrique': ['U = R·I', 'P = U·I', 'P = R·I²', 'P = U²/R', 'E = U·I·Δt'],
  'sti1-interne': ['T = θ + 273,15', 'ΔU = m·c·(T_f − T_i)', 'Q = m·L', 'R_th = (θ_int − θ_ext)/Φ'],
  'sti1-mecanique': ['P = m·g', 'F = k·x', 'd = v·Δt', 'E_c = m·v²/2', 'E_p = m·g·z', 'E_m = E_c + E_p'],
  'sti1-lumiere': ['P = E·S', 'η = P_u/P_r'],
  'sti1-materiaux': ['ρ = m/V', 'R = ρ·L/S'],
  'sti1-onde': ['c = λ/T', 'λ = c/f'],
  'sti1-son': ['c = λ·f', 'd = c·Δt/2', 'I = P/S', 'S = 4·π·r²'],
  'sti1-em': ['λ = c/f'],
  'sti2-mesure': ['v = d/Δt'],
  'sti2-enjeux': ['E = P·Δt', 'P = ΔE/Δt', 'η = P_u/P_a'],
  'sti2-chimique': ['E = U·Q', 'Q = I·Δt', 'E_m = E/m', 'E_v = E/V'],
  'sti2-electrique': ['S = U_eff·I_eff', 'k = P/S', 'p = R·I_eff²', 'η = P_2/P_1'],
  'sti2-interne': ['Φ = ΔT/R_th', 'R_th = e/(λ·S)', 'E = Φ·Δt', 'R_th = R_1 + R_2 + R_3'],
  'sti2-mecanique': ['F_m = m·a + f', 'P = m·g', 'W = m·g·h', 'E_c = m·v²/2', 'p = F/S', 'v = R·ω', 'P = C·ω', 'M = F·d'],
  'sti2-lumiere': ['ΔE = h·f', 'P = U·I', 'Q = m·c·Δθ'],
  'sti2-materiaux': ['Q = m·c·ΔT', 'Q = m·L', 'A = N/Δt', 'E = Δm·c²'],
  'sti2-combustions': ['n = m/M', 'E = n·E_m'],
  'sti2-redox': ['Q = I·Δt', 'n_e = Q/F', 'm = M·I·Δt/(2·F)'],
  'sti2-acido-basique': ['c_1·V_1 = c_2·V_2'],
  'sti2-onde': ['f = 1/T', 'f_n = n·f'],
  'sti2-son': ['f = 1/T', 'I = n·I_1', 'I_i = I_r + I_a + I_t', 'R = L_1 − L_2', 'α = 1 − I_r/I_i'],
  'sti2-em': ['λ = c/f', 'ℓ = λ/4'],
};
export const relationsDe = (chap, specs) => [...new Set([...(EN_PLUS[chap] || []), ...(specs[chap] || []).map(s => s.split('|')[0].trim())])];
