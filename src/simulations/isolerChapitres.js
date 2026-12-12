// ═══════════════════════════════════════════════════════════════════════════
//  « Isoler une grandeur », par chapitre : relations « monomiales » (produits et quotients) du programme,
//  décrites en une ligne. Le moteur en tire, pour chaque grandeur, l'expression isolée, trois propositions
//  (la bonne et deux erreurs classiques) et une application numérique. Pur (sans React) : testé par isolerChapitres.test.mjs.
//
//  Syntaxe d'une relation :   'U = R·I | U V ; R Ω 10 1000 ; I A 0.05 2'
//    - avant « | » : la relation ; « · » sépare les facteurs, « / » le quotient (parenthèses pour plusieurs facteurs), « ² » le carré ;
//    - après « | » : une grandeur par bloc, « symbole unité min max » (« - » = sans unité ; « int » en fin = entier),
//      la grandeur isolée à gauche du « = » n'a ni min ni max ; une constante s'écrit « symbole unité =valeur ».
//    - un nombre (2, 4, π, 1,22) est une constante numérique : elle ne se demande pas.
// ═══════════════════════════════════════════════════════════════════════════
const NUM = /^(\d+(?:[.,]\d+)?|π|ln2)$/;
const valeurNum = t => (t === 'π' ? Math.PI : t === 'ln2' ? Math.LN2 : Number(t.replace(',', '.')));

export function lireSpec(s) {
  const [rel, bloc = ''] = s.split('|').map(x => x.trim());
  const [gauche, droite] = rel.split('=').map(x => x.trim());
  const [numTxt, denTxt] = droite.split('/').map(x => x.trim());
  const jetons = (t, signe) => (t || '').replace(/^\(|\)$/g, '').split('·').map(x => x.trim()).filter(x => x && x !== '1').map(x => {
    const carre = x.endsWith('²');
    return { base: carre ? x.slice(0, -1) : x, p: signe * (carre ? 2 : 1) };
  });
  const facteurs = [...jetons(numTxt, 1), ...jetons(denTxt, -1)];
  const grandeurs = {};
  for (const b of bloc.split(';').map(x => x.trim()).filter(Boolean)) {
    const m = b.split(/\s+/);
    const g = { sym: m[0], unite: m[1] === '-' ? '' : m[1] };
    if (m[2] && m[2].startsWith('=')) g.fixe = Number(m[2].slice(1));
    else if (m[2] !== undefined) { g.min = Number(m[2]); g.max = Number(m[3]); g.entier = m[4] === 'int'; }
    grandeurs[g.sym] = g;
  }
  // exposants dans « produit de tout = 1 » : le membre de gauche porte -1
  const p = { [gauche]: -1 };
  for (const f of facteurs) p[f.base] = (p[f.base] || 0) + f.p;
  return { nom: rel, gauche, ordre: [gauche, ...facteurs.map(f => f.base)], p, grandeurs };
}

const ecritExp = (jeton, e) => (Math.abs(e) === 2 ? `${jeton}²` : jeton);
// Expression à partir des exposants q (entiers) ; racine : tout est sous un « sqrt »
function expression(spec, q, racine, valeurs) {
  const haut = [], bas = [];
  const ordre = [...spec.ordre.filter(j => NUM.test(j)), ...spec.ordre.filter(j => !NUM.test(j))];
  for (const j of ordre) {
    const e = q[j]; if (!e) continue;
    const t = valeurs ? valeurs(j, Math.abs(e)) : ecritExp(j, e);
    (e > 0 ? haut : bas).push(t);
  }
  const sep = valeurs ? ' × ' : '·';
  const h = haut.length ? haut.join(sep) : '1';
  const corps = bas.length ? `frac(${h}|${bas.join(sep)})` : h;
  return racine ? `sqrt(${corps})` : corps;
}

// Exposants de la grandeur isolée « cible » : q[s] = -p[s] / p[cible]  (entiers, ou demi-entiers → on double et on met une racine)
export function isoler(spec, cible) {
  const pc = spec.p[cible];
  if (![1, -1, 2, -2].includes(pc)) return null;
  const racine = Math.abs(pc) === 2, q = {};
  for (const s of Object.keys(spec.p)) if (s !== cible) q[s] = (racine ? 2 : 1) * (-spec.p[s] / pc);
  return { q, racine };
}

// Unités « voisines » (facteur = valeur en unité de la relation pour 1 unité voisine) : pour les exercices qui demandent de convertir avant de calculer
const ALT = {
  m: [['cm', 1e-2], ['mm', 1e-3], ['km', 1e3]], cm: [['m', 100], ['mm', 0.1]], mm: [['m', 1e3], ['cm', 10]], s: [['min', 60], ['ms', 1e-3]], min: [['s', 1 / 60], ['h', 60]],
  g: [['kg', 1e3], ['mg', 1e-3]], kg: [['g', 1e-3]], L: [['mL', 1e-3]], mL: [['L', 1e3], ['cL', 10]], V: [['mV', 1e-3]], A: [['mA', 1e-3]], W: [['kW', 1e3]], J: [['kJ', 1e3]],
  Pa: [['kPa', 1e3], ['hPa', 1e2]], Ω: [['kΩ', 1e3]], mol: [['mmol', 1e-3]], mmol: [['mol', 1e3]], F: [['µF', 1e-6], ['mF', 1e-3]], Hz: [['kHz', 1e3]], 'm³': [['L', 1e-3], ['mL', 1e-6]],
  'm·s⁻¹': [['km·h⁻¹', 1 / 3.6]], K: [], 'mol·L⁻¹': [['mmol·L⁻¹', 1e-3]], 'g·L⁻¹': [['mg·L⁻¹', 1e-3]], 'm²': [['cm²', 1e-4]],
};

const exposantsMax = q => Math.max(...Object.values(q).map(Math.abs));

// Grandeurs à faire isoler : jamais celle qui est déjà isolée à gauche du « = » dans la relation affichée (sinon l'énoncé donne la réponse).
// Les autres (« direct ») servent seulement à appliquer la relation telle qu'elle est écrite.
export const aIsoler = f => f.iso.filter(i => !i.direct);

export function creerFormule(s, H) {
  const spec = lireSpec(s);
  const { grandeurs } = spec;
  const cibles = Object.keys(grandeurs).filter(g => grandeurs[g].fixe === undefined && spec.p[g] !== undefined && isoler(spec, g));
  const iso = cibles.map(cible => {
    const { q, racine } = isoler(spec, cible);
    const bonne = `${cible} = ${expression(spec, q, racine)}`;
    // erreurs classiques : tout inverser ; inverser un seul facteur ; oublier un facteur ; oublier le carré ou la racine
    const autres = Object.keys(q);
    const candidats = [];
    const neg = {}; for (const k of autres) neg[k] = -q[k];
    candidats.push(expression(spec, neg, racine));
    for (const k of autres) { const m = { ...q, [k]: -q[k] }; candidats.push(expression(spec, m, racine)); }
    for (const k of autres) { const m = { ...q, [k]: 0 }; if (Object.values(m).some(Boolean)) candidats.push(expression(spec, m, racine)); }
    if (racine) candidats.push(expression(spec, Object.fromEntries(autres.map(k => [k, q[k] / 2 || 0])), false));
    if (exposantsMax(q) === 2 && !racine) for (const k of autres) if (Math.abs(q[k]) === 2) candidats.push(expression(spec, { ...q, [k]: q[k] / 2 }, false));
    const uniques = [...new Set(candidats.map(c => `${cible} = ${c}`))].filter(c => c !== bonne && !/frac\(1\|1\)/.test(c));
    // garde-fou : au moins deux erreurs, quitte à ajouter un facteur 2 faux
    const faux = H.melange(uniques).slice(0, 2);
    const corpsBon = bonne.slice(cible.length + 3);
    if (faux.length < 1) faux.push(`${cible} = 2·${corpsBon}`);
    if (faux.length < 2) faux.push(`${cible} = frac(${corpsBon}|2)`);
    const gen = (conv = false) => {
      const val = {};
      for (const g of Object.keys(grandeurs)) {
        const d = grandeurs[g];
        if (d.fixe !== undefined) val[g] = d.fixe;
        else if (g !== spec.gauche && g !== cible && spec.p[g] !== undefined) val[g] = d.entier ? Math.round(H.alea(d.min, d.max, 3)) : H.alea(d.min, d.max, 3);
      }
      // conversions demandées : deux données au plus sont écrites dans une unité voisine
      const alt = {};
      if (conv) {
        const cand = H.melange(Object.keys(val).filter(g => g !== spec.gauche && g !== cible && grandeurs[g] && grandeurs[g].fixe === undefined && !grandeurs[g].entier && (ALT[grandeurs[g].unite] || []).length)).slice(0, 2);
        for (const g of cand) {
          const [u, f] = H.melange(ALT[grandeurs[g].unite])[0];
          const a = Number((val[g] / f).toPrecision(3));
          alt[g] = { v: a, u, f, unite: grandeurs[g].unite }; val[g] = Number((a * f).toPrecision(12));
        }
      }
      // grandeurs numériques (2, π…) : leur valeur
      for (const j of spec.ordre) if (NUM.test(j)) val[j] = valeurNum(j);
      // valeur de la grandeur isolée tirée, puis valeur de gauche calculée, arrondie telle qu'affichée
      if (cible !== spec.gauche) {
        const d = grandeurs[cible]; val[cible] = d.entier ? Math.round(H.alea(d.min, d.max, 3)) : H.alea(d.min, d.max, 3);
        const L = spec.ordre.slice(1).reduce((a, j) => a * Math.pow(val[j], spec.p[j]), 1);
        val[spec.gauche] = Number(L.toPrecision(3));
      }
      const vrai = Object.keys(q).reduce((a, j) => a * Math.pow(val[j], racine ? q[j] / 2 : q[j]), 1);
      // résultat de l'élève qui oublie de convertir : il prend les nombres tels qu'écrits
      const vSans = { ...val }; for (const g of Object.keys(alt)) vSans[g] = alt[g].v;
      const sansConversion = Object.keys(q).reduce((a, j) => a * Math.pow(vSans[j], racine ? q[j] / 2 : q[j]), 1);
      const donnees = Object.keys(grandeurs).filter(g => g !== cible && val[g] !== undefined && !NUM.test(g)).map(g => (alt[g] ? [g, alt[g].v, alt[g].u] : [g, val[g], grandeurs[g].unite]));
      const cs = x => Math.min(4, Math.max(2, H.csDe(x)));
      const valeurs = (j, e = 1) => {
        const t = NUM.test(j) ? j : H.nb(val[j], cs(val[j]));
        const entoure = /×|^-/.test(t) && e === 2 ? `(${t})` : t;
        return e === 2 ? `${entoure}²` : entoure;
      };
      return { donnees, vrai, calc: expression(spec, q, racine, valeurs), si: val, sansConversion, conversions: Object.entries(alt).map(([sym, a]) => ({ sym, ...a })) };
    };
    return { cible, bonne, faux, unite: grandeurs[cible].unite, gen, hom: null, direct: cible === spec.gauche };
  });
  return { nom: spec.nom, iso };
}

// ──────────────────────────── Les relations, par chapitre ────────────────────────────
// (seules figurent des relations vues dans le chapitre ; les chapitres sans relation de ce type n'ont pas d'entrée)
const Ncte = 'N_A mol⁻¹ =6.02e23', G = 'g N·kg⁻¹ =9.81', C = 'c m·s⁻¹ =3.00e8', Hp = 'h J·s =6.63e-34';
export const SPECS = {
  // ── Seconde
  '2gt-microscopique': [`n = m/M | n mol ; m g 1 80 ; M g·mol⁻¹ 12 180`, `N = n·N_A | N - ; n mol 0.01 5 ; ${Ncte}`],
  '2gt-solutions': [`ρ = m/V | ρ g·mL⁻¹ ; m g 5 80 ; V mL 5 100`, `c = n/V | c mol·L⁻¹ ; n mol 0.005 0.5 ; V L 0.05 2`, `t = m/V | t g·L⁻¹ ; m g 0.5 40 ; V L 0.05 2`, `c_f = c_i·V_i/V_f | c_f mol·L⁻¹ ; c_i mol·L⁻¹ 0.5 5 ; V_i mL 1 25 ; V_f mL 50 500`],
  '2gt-transformation-chimique': [`n = m/M | n mol ; m g 1 80 ; M g·mol⁻¹ 12 180`, `n = c·V | n mol ; c mol·L⁻¹ 0.01 2 ; V L 0.02 1`],
  '2gt-forces': [`P = m·g | P N ; m kg 0.1 80 ; ${G}`, `F = G·m_A·m_B/d² | F N ; G N·m²·kg⁻² =6.67e-11 ; m_A kg 1e2 1e6 ; m_B kg 1e2 1e6 ; d m 1 100`],
  '2gt-mouvement': [`v = d/t | v m·s⁻¹ ; d m 5 500 ; t s 1 60`],
  '2gt-lumiere': [`n = c/v | n - ; ${C} ; v m·s⁻¹ 1.5e8 2.5e8`],
  '2gt-transformation-physique': [`Q = m·L | Q J ; m kg 0.05 2 ; L J·kg⁻¹ 2.0e5 2.3e6`],
  '2gt-son': [`f = 1/T | f Hz ; T s 0.001 0.02`, `v = d/t | v m·s⁻¹ ; d m 50 1000 ; t s 0.2 3`],
  '2gt-circuits': [`U = R·I | U V ; R Ω 10 1000 ; I A 0.01 0.5`, `P = U·I | P W ; U V 1.5 12 ; I A 0.05 2`, `E = P·t | E J ; P W 2 100 ; t s 10 3600`],
  // ── Première générale
  '1g-evolution': [`n = c·V | n mol ; c mol·L⁻¹ 0.01 2 ; V L 0.02 1`, `c_A = c_B·V_E/V_A | c_A mol·L⁻¹ ; c_B mol·L⁻¹ 0.01 0.2 ; V_E mL 5 25 ; V_A mL 10 20`],
  '1g-champ': [`F = k·q_A·q_B/d² | F N ; k N·m²·C⁻² =9.0e9 ; q_A C 1e-9 1e-6 ; q_B C 1e-9 1e-6 ; d m 0.05 1`, `F = q·E | F N ; q C 1e-9 1e-6 ; E V·m⁻¹ 1e2 1e5`],
  '1g-fluide': [`ΔP = ρ·g·h | ΔP Pa ; ρ kg·m⁻³ 800 13600 ; ${G} ; h m 0.2 10`, `p_2 = p_1·V_1/V_2 | p_2 Pa ; p_1 Pa 1.0e5 3.0e5 ; V_1 mL 20 100 ; V_2 mL 10 60`],
  '1g-cohesion': [`c_m = m/V | c_m g·L⁻¹ ; m g 0.5 40 ; V L 0.05 2`],
  '1g-synthese': [`η = m_exp/m_max | η - ; m_exp g 0.5 8 ; m_max g 8.1 12`, `n = m/M | n mol ; m g 1 80 ; M g·mol⁻¹ 12 180`],
  '1g-organique': [`n = m/M | n mol ; m g 1 80 ; M g·mol⁻¹ 12 180`, `ρ = m/V | ρ g·mL⁻¹ ; m g 5 80 ; V mL 5 100`],
  '1g-electricite': [`P = U·I | P W ; U V 1.5 230 ; I A 0.05 10`, `E = P·t | E J ; P W 2 2000 ; t s 10 3600`, `P = R·I² | P W ; R Ω 10 1000 ; I A 0.01 0.5`, `P = U²/R | P W ; U V 1.5 230 ; R Ω 10 1000`],
  '1g-energie-meca': [`E_c = m·v²/2 | E_c J ; m kg 0.1 1500 ; v m·s⁻¹ 1 30`, `E_pp = m·g·h | E_pp J ; m kg 0.1 100 ; ${G} ; h m 0.5 50`, `P = W/t | P W ; W J 10 5000 ; t s 1 60`],
  '1g-mouvement': [`v = d/t | v m·s⁻¹ ; d m 5 500 ; t s 1 60`],
  'ondes-meca': [`v = d/Δt | v m·s⁻¹ ; d m 5 500 ; Δt s 0.01 2`, `v = λ/T | v m·s⁻¹ ; λ m 0.1 50 ; T s 0.1 5`, `v = λ·f | v m·s⁻¹ ; λ m 0.1 50 ; f Hz 0.5 50`],
  '1g-lentille': [`C = 1/f | C δ ; f m 0.05 0.5`, `γ = h_i/h_o | γ - ; h_i cm 0.5 12 ; h_o cm 1 10`],
  '1g-lumiere': [`E = h·c/λ | E J ; ${Hp} ; ${C} ; λ m 4e-7 7e-7`, `ν = c/λ | ν Hz ; ${C} ; λ m 4e-7 7e-7`],
  // ── Terminale générale
  'tg-composition': [`σ = λ·c | σ S·m⁻¹ ; λ S·m²·mol⁻¹ 0.005 0.05 ; c mol·m⁻³ 1 20`, `A = ε·ℓ·c | A - ; ε L·mol⁻¹·cm⁻¹ 1000 20000 ; ℓ cm 0.5 2 ; c mol·L⁻¹ 1e-5 1e-4`],
  'tg-evolution-temporelle': [`A = λ·N | A Bq ; λ s⁻¹ 1e-9 1e-4 ; N - 1e8 1e12`, `λ = ln2/t½ | λ s⁻¹ ; t½ s 100 1e6`],
  'tg-etat-final': [`τ = x_f/x_max | τ - ; x_f mmol 0.5 9 ; x_max mmol 9.5 15`, `c = n/V | c mol·L⁻¹ ; n mol 0.005 0.5 ; V L 0.05 2`],
  'tg-synthese': [`η = n_exp/n_max | η - ; n_exp mmol 5 80 ; n_max mmol 85 120`],
  'tg-decrire-mouvement': [`a = v²/R | a m·s⁻² ; v m·s⁻¹ 1 30 ; R m 5 200`, `v = 2·π·R/T | v m·s⁻¹ ; R m 5 200 ; T s 2 60`],
  'tg-newton': [`F = m·a | F N ; m kg 0.1 1500 ; a m·s⁻² 0.5 10`, `P = m·g | P N ; m kg 0.1 80 ; ${G}`, `a = q·E/m | a m·s⁻² ; q C 1e-19 1e-18 ; E V·m⁻¹ 1e3 1e5 ; m kg 1e-27 1e-26`],
  'tg-fluides': [`ΔP = ρ·g·h | ΔP Pa ; ρ kg·m⁻³ 800 13600 ; ${G} ; h m 0.2 10`, `Q_V = v·S | Q_V m³·s⁻¹ ; v m·s⁻¹ 0.3 4 ; S m² 2e-5 4e-3`, `Π = ρ·V·g | Π N ; ρ kg·m⁻³ 800 1300 ; V m³ 1e-4 1e-2 ; ${G}`, `Q_V = V/Δt | Q_V m³·s⁻¹ ; V m³ 1e-3 1e-1 ; Δt s 5 120`],
  'tg-ondes': [`θ = λ/a | θ rad ; λ m 4e-7 7e-7 ; a m 1e-5 1e-4`, `i = λ·D/b | i m ; λ m 4e-7 7e-7 ; D m 1 3 ; b m 2e-4 1e-3`, `v = λ·f | v m·s⁻¹ ; λ m 0.1 50 ; f Hz 0.5 50`],
  'tg-images-photons': [`E = h·c/λ | E J ; ${Hp} ; ${C} ; λ m 4e-7 7e-7`, `G = f_1/f_2 | G - ; f_1 m 0.5 2 ; f_2 m 0.01 0.05`],
  'tg-circuit-rc': [`τ = R·C | τ s ; R Ω 100 1e5 ; C F 1e-6 1e-3`, `q = C·U | q C ; C F 1e-6 1e-3 ; U V 1 12`, `E = C·U²/2 | E J ; C F 1e-6 1e-3 ; U V 1 12`],
  'tg-gaz-parfait': [`P = n·R·T/V | P Pa ; n mol 0.01 2 ; R J·mol⁻¹·K⁻¹ =8.31 ; T K 250 400 ; V m³ 1e-3 5e-2`],
  'tg-bilans-energie': [`Q = m·c·ΔT | Q J ; m kg 0.1 5 ; c J·kg⁻¹·K⁻¹ 385 4180 ; ΔT K 2 60`, `Φ = Δθ/R_th | Φ W ; Δθ K 5 40 ; R_th K·W⁻¹ 0.05 2`],
  // ── Terminale STL
  'tstl-pcm-reactions-acido-basiques': [`n = c·V | n mol ; c mol·L⁻¹ 0.01 2 ; V L 0.02 1`, `c_a = c_b·V_b/V_a | c_a mol·L⁻¹ ; c_b mol·L⁻¹ 0.01 0.2 ; V_b mL 5 25 ; V_a mL 10 20`],
  'tstl-pcm-oxydoreduction': [`Q = I·Δt | Q C ; I A 0.01 2 ; Δt s 60 3600`, `n_e = Q/F | n_e mol ; Q C 100 5000 ; F C·mol⁻¹ =96500`],
  'tstl-pcm-energie-chimique': [`Q = m·L | Q J ; m kg 0.05 2 ; L J·kg⁻¹ 2.0e5 2.3e6`, `Q = n·ΔH | Q kJ ; n mol 0.1 5 ; ΔH kJ·mol⁻¹ 5 900`, `P = Q/Δt | P W ; Q J 1e3 1e5 ; Δt s 10 600`],
  'tstl-pcm-cinetique': [`v = k·c | v mol·L⁻¹·s⁻¹ ; k s⁻¹ 1e-4 1e-2 ; c mol·L⁻¹ 0.01 1`, `v = Δc/Δt | v mol·L⁻¹·s⁻¹ ; Δc mol·L⁻¹ 0.001 0.05 ; Δt s 10 600`],
  'tstl-pcm-radioactivite': [`A = λ·N | A Bq ; λ s⁻¹ 1e-9 1e-4 ; N - 1e8 1e12`, `λ = ln2/t½ | λ s⁻¹ ; t½ s 100 1e6`],
  'tstl-pcm-mouvements': [`v = d/t | v m·s⁻¹ ; d m 5 500 ; t s 1 60`, `a = Δv/Δt | a m·s⁻² ; Δv m·s⁻¹ 1 30 ; Δt s 1 15`, `P = m·g | P N ; m kg 0.1 80 ; ${G}`, `g = G·M/R² | g N·kg⁻¹ ; G N·m²·kg⁻² =6.67e-11 ; M kg 1e22 1e25 ; R m 1e6 1e7`],
  'tstl-pcm-energie-electrique': [`P = U·I | P W ; U V 1.5 230 ; I A 0.05 10`, `P = R·I² | P W ; R Ω 1 100 ; I A 0.1 10`, `E = P·t | E J ; P W 2 2000 ; t s 10 3600`, `Q = I·Δt | Q C ; I A 0.1 5 ; Δt s 600 7200`],
  'tstl-pcm-energie-ondes': [`η = P_u/P_a | η - ; P_u W 1 80 ; P_a W 85 200`, `E_e = P/S | E_e W·m⁻² ; P W 10 500 ; S m² 0.1 5`],
  'tstl-pcm-energie': [`η = E_u/E_a | η - ; E_u J 10 900 ; E_a J 950 2000`, `E = P·t | E J ; P W 2 2000 ; t s 10 3600`],
  'tstl-pcm-energie-mecanique': [`W = F·d | W J ; F N 1 500 ; d m 0.5 50`, `E_pp = m·g·h | E_pp J ; m kg 0.1 100 ; ${G} ; h m 0.5 50`, `E_c = m·v²/2 | E_c J ; m kg 0.1 1500 ; v m·s⁻¹ 1 30`],
  'tstl-signaux': [`A = u_s/u_e | A - ; u_s V 0.5 10 ; u_e V 0.01 0.5`, `D = N/Δt | D bit·s⁻¹ ; N bit 1e3 1e6 ; Δt s 1 100`],
  'tstl-controle': [`K = Δs/Δe | K - ; Δs V 0.1 10 ; Δe V 0.05 2`],
  'tstl-thermique': [`Φ = h·S·ΔT | Φ W ; h W·m⁻²·K⁻¹ 5 500 ; S m² 0.1 10 ; ΔT K 2 60`, `Φ = Δθ/R_th | Φ W ; Δθ K 5 40 ; R_th K·W⁻¹ 0.05 2`, `Q = m·c·ΔT | Q J ; m kg 0.1 5 ; c J·kg⁻¹·K⁻¹ 385 4180 ; ΔT K 2 60`],
  'tstl-fluides': [`ΔP = ρ·g·h | ΔP Pa ; ρ kg·m⁻³ 800 13600 ; ${G} ; h m 0.2 10`, `Q_V = v·S | Q_V m³·s⁻¹ ; v m·s⁻¹ 0.3 4 ; S m² 2e-5 4e-3`, `Q_m = ρ·Q_V | Q_m kg·s⁻¹ ; ρ kg·m⁻³ 800 1300 ; Q_V m³·s⁻¹ 1e-4 1e-2`, `P_h = Q_V·ΔP | P_h W ; Q_V m³·s⁻¹ 1e-4 1e-2 ; ΔP Pa 1e4 5e5`, `Re = ρ·v·D/μ | Re - ; ρ kg·m⁻³ 800 1300 ; v m·s⁻¹ 0.1 5 ; D m 0.01 0.1 ; μ Pa·s 1e-3 1e-1`],
  'tstl-cristallisation': [`η = m_c/m_th | η - ; m_c g 5 80 ; m_th g 85 120`, `ρ = m/V | ρ g·mL⁻¹ ; m g 5 80 ; V mL 5 100`],
  'tstl-distillation': [`n = m/M | n mol ; m g 1 80 ; M g·mol⁻¹ 18 180`, `x = n_i/n_t | x - ; n_i mol 0.1 4 ; n_t mol 4.1 10`],
  'tstl-ondes': [`v = λ·f | v m·s⁻¹ ; λ m 0.1 50 ; f Hz 0.5 50`, `ω = 2·π·f | ω rad·s⁻¹ ; f Hz 0.5 500`, `k = 2·π/λ | k rad·m⁻¹ ; λ m 0.1 50`],
  'tstl-ondes-observer': [`C = 1/f | C δ ; f m 0.02 0.5`, `G = f_1/f_2 | G - ; f_1 m 0.5 2 ; f_2 m 0.01 0.05`],
  'tstl-ondes-oscillateurs': [`f = 1/T | f Hz ; T s 0.001 2`, `ω = 2·π/T | ω rad·s⁻¹ ; T s 0.01 2`, `E = k·x²/2 | E J ; k N·m⁻¹ 5 200 ; x m 0.01 0.2`],
  'tstl-ondes-stationnaires': [`f_n = n·v/(2·L) | f_n Hz ; n - 1 6 int ; v m·s⁻¹ 100 400 ; L m 0.3 2`, `λ_n = 2·L/n | λ_n m ; L m 0.3 2 ; n - 1 6 int`],
  'tstl-ondes-rayonnement': [`λ_max = b/T | λ_max m ; b m·K =2.898e-3 ; T K 300 6000`, `E_v = I_v/d² | E_v lx ; I_v cd 10 1000 ; d m 0.5 5`],
  'tstl-ondes-refraction': [`n = c/v | n - ; ${C} ; v m·s⁻¹ 1.5e8 2.5e8`],
  'tstl-ondes-transmission': [`D = N/Δt | D bit·s⁻¹ ; N bit 1e3 1e6 ; Δt s 1 100`, `n = c/v | n - ; ${C} ; v m·s⁻¹ 1.5e8 2.5e8`],
  'tstl-ondes-telescope': [`G = f_1/f_2 | G - ; f_1 m 0.5 2 ; f_2 m 0.01 0.05`, `θ = 1,22·λ/D | θ rad ; λ m 4e-7 7e-7 ; D m 0.05 0.5`],
  'tstl-acides-bases': [`n = c·V | n mol ; c mol·L⁻¹ 0.01 2 ; V L 0.02 1`, `c_a = c_b·V_b/V_a | c_a mol·L⁻¹ ; c_b mol·L⁻¹ 0.01 0.2 ; V_b mL 5 25 ; V_a mL 10 20`],
  'tstl-conductivite': [`σ = λ·c | σ S·m⁻¹ ; λ S·m²·mol⁻¹ 0.005 0.05 ; c mol·m⁻³ 1 20`, `G = σ·S/L | G S ; σ S·m⁻¹ 0.01 1 ; S m² 1e-4 1e-3 ; L m 0.01 0.05`, `σ = k·G | σ S·m⁻¹ ; k m⁻¹ 10 100 ; G S 1e-4 1e-2`],
  'tstl-oxydoreduction': [`Q = I·Δt | Q C ; I A 0.01 2 ; Δt s 60 3600`, `n_e = Q/F | n_e mol ; Q C 100 5000 ; F C·mol⁻¹ =96500`],
  'tstl-spectroscopies': [`A = ε·ℓ·c | A - ; ε L·mol⁻¹·cm⁻¹ 1000 20000 ; ℓ cm 0.5 2 ; c mol·L⁻¹ 1e-5 1e-4`, `E = h·c/λ | E J ; ${Hp} ; ${C} ; λ m 2e-7 8e-7`, `σ = 1/λ | σ cm⁻¹ ; λ cm 2.5e-4 2.5e-3`],
  'tstl-solubilite': [`K_s = s² | K_s - ; s mol·L⁻¹ 1e-6 1e-4`, `s = n/V | s mol·L⁻¹ ; n mol 1e-5 1e-3 ; V L 0.05 1`],
  'tstl-electrolyse': [`Q = I·Δt | Q C ; I A 0.1 5 ; Δt s 600 7200`, `m = M·I·Δt/(z·F) | m g ; M g·mol⁻¹ 27 207 ; I A 0.1 5 ; Δt s 600 7200 ; z - 1 3 int ; F C·mol⁻¹ =96500`, `η = m_exp/m_th | η - ; m_exp g 0.5 8 ; m_th g 8.1 12`],
  'tstl-synthese-organique': [`η = m_exp/m_th | η - ; m_exp g 0.5 8 ; m_th g 8.1 12`, `n = m/M | n mol ; m g 1 80 ; M g·mol⁻¹ 18 180`, `ρ = m/V | ρ g·mL⁻¹ ; m g 5 80 ; V mL 5 100`],
  // ── Chapitres ajoutés le 10/12/2026 (relations tirées des capacités exigibles ou des simulations du chapitre ; Δm = |m − m_ref| est donné dans l'énoncé)
  '1g-combustions': [`Q = n·E_m | Q kJ ; n mol 0.1 5 ; E_m kJ·mol⁻¹ 200 2800`, `Q = m·PCM | Q MJ ; m kg 0.1 5 ; PCM MJ·kg⁻¹ 20 55`],
  '1g-mesure': [`E_N = Δm/u | E_N - ; Δm g 0.001 0.05 ; u g 0.005 0.03`, `u_r = u/x | u_r - ; u g 0.001 0.02 ; x g 1 50`],
  'tg-mesure': [`E_N = Δm/u | E_N - ; Δm g 0.001 0.05 ; u g 0.005 0.03`, `u_r = u/x | u_r - ; u g 0.001 0.02 ; x g 1 50`],
  'tstl-mesure': [`E_N = Δm/u | E_N - ; Δm g 0.001 0.05 ; u g 0.005 0.03`, `u_r = u/x | u_r - ; u g 0.001 0.02 ; x g 1 50`],
  'stl1-mesure-incertitudes': [`E_N = Δm/u | E_N - ; Δm g 0.001 0.05 ; u g 0.005 0.03`, `u_r = u/x | u_r - ; u g 0.001 0.02 ; x g 1 50`],
  'bts-mesures': [`z = Δx/σ | z - ; Δx mg 0.5 10 ; σ mg 0.5 5`, `u_r = u/x | u_r - ; u mg 0.5 5 ; x mg 50 500`],
  'tstl-regulation': [`K = Δs/Δe | K - ; Δs V 0.1 10 ; Δe V 0.05 2`, `t = Δθ/v | t s ; Δθ °C 1 10 ; v °C·s⁻¹ 0.1 2`],
  'stl1-tout-ou-rien': [`S = Δs/Δg | S mV·K⁻¹ ; Δs mV 5 500 ; Δg K 1 50`, `t = Δθ/v | t s ; Δθ °C 1 10 ; v °C·s⁻¹ 0.1 2`],
  'tstl-ondes-stockage': [`δ = 2·p | δ m ; p m 1e-7 3e-7`, `λ_m = λ/n | λ_m m ; λ m 4.5e-7 7e-7 ; n - 1.4 1.7`],
  'bts-cristallo': [`m = Z·M/N_A | m g ; Z - 1 8 int ; M g·mol⁻¹ 20 200 ; ${Ncte}`, `ρ = Z·M/(N_A·V) | ρ g·cm⁻³ ; Z - 1 8 int ; M g·mol⁻¹ 20 200 ; ${Ncte} ; V cm³ 5e-23 3e-22`],
  'bts-rheologie': [`τ = η·γ̇ | τ Pa ; η Pa·s 0.01 50 ; γ̇ s⁻¹ 1 1000`, `ν = η/ρ | ν m²·s⁻¹ ; η Pa·s 1e-3 1 ; ρ kg·m⁻³ 800 1500`],
  'bts-tensioactifs': [`φ = V_d/V_t | φ - ; V_d mL 5 40 ; V_t mL 50 100`, `w = m_s/m_t | w - ; m_s g 1 20 ; m_t g 50 200`],
  'bts-mouillage': [`F = γ·p | F mN ; γ mN·m⁻¹ 20 73 ; p m 0.03 0.08`],
  'bts-films': [`t_COV = m_COV/V | t_COV g·L⁻¹ ; m_COV g 20 400 ; V L 0.5 1`, `E_s = m_r/m_i | E_s - ; m_r g 30 70 ; m_i g 80 120`],
  'bts-solubilite': [`m_max = s·m_e/100 | m_max g ; s g 5 80 ; m_e g 50 500`, `w = m_s/m_t | w - ; m_s g 1 20 ; m_t g 50 200`],
  'bts-cinetique': [`v = k·c | v mol·L⁻¹·s⁻¹ ; k s⁻¹ 1e-4 1e-2 ; c mol·L⁻¹ 0.01 1`, `k = ln2/t½ | k s⁻¹ ; t½ s 100 10000`],
  'bts-couleur-mesurer': [`A = ε·ℓ·c | A - ; ε L·mol⁻¹·cm⁻¹ 1000 20000 ; ℓ cm 0.5 2 ; c mol·L⁻¹ 1e-5 1e-4`, `c = A/(ε·ℓ) | c mol·L⁻¹ ; A - 0.1 1.5 ; ε L·mol⁻¹·cm⁻¹ 1000 20000 ; ℓ cm 0.5 2`],
  'bts-couleur-produire': [`E = h·c/λ | E J ; ${Hp} ; ${C} ; λ m 3e-7 7e-7`, `ν = c/λ | ν Hz ; ${C} ; λ m 3e-7 7e-7`],
  'bts-protocoles': [`η = m_exp/m_th | η - ; m_exp g 0.5 8 ; m_th g 8.1 12`, `R_f = d_e/d_s | R_f - ; d_e cm 0.5 5 ; d_s cm 5.5 8`],
  // ── Première STL
  'stl1-synthese-environnement': [`E_A = M_p/M_r | E_A - ; M_p g·mol⁻¹ 40 150 ; M_r g·mol⁻¹ 160 300`, `η = m_exp/m_th | η - ; m_exp g 0.5 8 ; m_th g 8.1 12`],
  'stl1-separation-purification': [`R_f = d_e/d_s | R_f - ; d_e cm 0.5 5 ; d_s cm 5.5 8`, `η = m_exp/m_th | η - ; m_exp g 0.5 8 ; m_th g 8.1 12`],
  'stl1-reactions-synthese': [`n = m/M | n mol ; m g 1 80 ; M g·mol⁻¹ 18 180`, `n = c·V | n mol ; c mol·L⁻¹ 0.01 2 ; V L 0.02 1`],
  'stl1-instruments': [`S = Δs/Δg | S mV·K⁻¹ ; Δs mV 5 500 ; Δg K 1 50`],
  'stl1-chaine-mesure': [`S = Δs/Δg | S mV·K⁻¹ ; Δs mV 5 500 ; Δg K 1 50`, `U = R·I | U V ; R Ω 10 1000 ; I A 0.001 0.05`],
  // ── BTS
  'bts-spectro': [`A = ε·ℓ·c | A - ; ε L·mol⁻¹·cm⁻¹ 1000 20000 ; ℓ cm 0.5 2 ; c mol·L⁻¹ 1e-5 1e-4`, `ν = c/λ | ν Hz ; ${C} ; λ m 2e-7 8e-7`],
  'bts-etalonnage': [`A = ε·ℓ·c | A - ; ε L·mol⁻¹·cm⁻¹ 1000 20000 ; ℓ cm 0.5 2 ; c mol·L⁻¹ 1e-5 1e-4`, `c_f = c_i·V_i/V_f | c_f mol·L⁻¹ ; c_i mol·L⁻¹ 0.01 0.5 ; V_i mL 1 25 ; V_f mL 50 500`],
  'bts-titrages': [`c_A = c_B·V_E/V_A | c_A mol·L⁻¹ ; c_B mol·L⁻¹ 0.01 0.2 ; V_E mL 5 25 ; V_A mL 10 20`, `Q = I·Δt | Q C ; I A 0.01 2 ; Δt s 60 3600`],
  'bts-chromatographie': [`N = 16·t_R²/w² | N - ; t_R min 2 20 ; w min 0.1 1`, `H = L/N | H mm ; L mm 100 300 ; N - 2000 20000`],
  'bts-milieux-disperses': [`v = 2·r²·Δρ·g/(9·η) | v m·s⁻¹ ; r m 1e-7 1e-5 ; Δρ kg·m⁻³ 10 300 ; ${G} ; η Pa·s 1e-3 1e-1`],
};

export const CHAPITRES_ISOLER = Object.keys(SPECS);
