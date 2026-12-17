// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — TITRAGES CLASSIQUES (exemples prêts à l'emploi)
//  Un clic règle le bécher, la burette et la grandeur suivie ; l'utilisateur modifie ensuite ce qu'il veut.
//  Ce ne sont ni des parcours ni des exercices : aucun résultat n'est donné à l'écran.
//  Ve : volume(s) d'équivalence attendu(s), en mL, calculés à la main ; contrôlés par les tests (simTitrageG.test.mjs).
//  Concentrations en mol/L, volumes en mL.
// ════════════════════════════════════════════════════════════════════════════

export const CATEGORIES = ['Acide-base', 'Précipitation', 'Complexation', 'Oxydoréduction', 'Dosage en retour', 'Conductimétrie'];

export const EXEMPLES = [
  // ── acide-base (pH-métrie) ──
  { id: 'hcl-naoh', indic: 'bbt', cat: 'Acide-base', titre: 'Acide chlorhydrique par la soude', Ve: [10],
    p: { becher: [{ id: 'hcl', c: 0.1 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } }, grandeur: 'pH', Vb: 25 },
  { id: 'ethanoique-naoh', indic: 'php', cat: 'Acide-base', titre: 'Acide éthanoïque par la soude', Ve: [10],
    p: { becher: [{ id: 'acetique-0', c: 0.1 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } }, grandeur: 'pH', Vb: 25 },
  { id: 'khp-naoh', indic: 'php', cat: 'Acide-base', titre: 'Étalonnage de la soude par l’hydrogénophtalate de potassium', Ve: [10],
    p: { becher: [{ id: 'phtalique-1', c: 0.1 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } }, grandeur: 'pH', Vb: 25 },
  { id: 'phosphorique-naoh', cat: 'Acide-base', titre: 'Acide phosphorique par la soude (deux sauts)', Ve: [5, 10],
    p: { becher: [{ id: 'phosphorique-0', c: 0.05 }], V0: 10, Veau: 40, burette: { id: 'naoh', c: 0.1 } }, grandeur: 'pH', Vb: 25 },
  { id: 'ammoniac-hcl', indic: 'rm', cat: 'Acide-base', titre: 'Ammoniac par l’acide chlorhydrique', Ve: [10],
    p: { becher: [{ id: 'ammonium-1', c: 0.1 }], V0: 10, Veau: 40, burette: { id: 'hcl', c: 0.1 } }, grandeur: 'pH', Vb: 25 },
  { id: 'carbonate-hcl', cat: 'Acide-base', titre: 'Carbonate de sodium par l’acide chlorhydrique (deux sauts)', Ve: [5, 10],
    p: { becher: [{ id: 'carbonique-2', c: 0.05 }], V0: 10, Veau: 40, burette: { id: 'hcl', c: 0.1 } }, grandeur: 'pH', Vb: 25 },
  // ── précipitation ──
  { id: 'mohr', indic: 'mohr', cat: 'Précipitation', titre: 'Méthode de Mohr : ions chlorure par le nitrate d’argent (indicateur : chromate)', Ve: [10],
    p: { becher: [{ id: 'nacl', c: 0.05 }, { id: 'chromate-2', c: 0.005 }], V0: 10, Veau: 40, burette: { id: 'agno3', c: 0.05 } }, grandeur: 'E', electrode: 'ag', ref: 'ecs', Vb: 25 },
  { id: 'volhard', cat: 'Précipitation', titre: 'Méthode de Volhard : ions argent par le thiocyanate (indicateur : alun ferrique)', Ve: [10],
    p: { becher: [{ id: 'agno3', c: 0.05 }, { id: 'alunfer', c: 0.01 }, { id: 'hno3', c: 0.5 }], V0: 10, Veau: 40, burette: { id: 'thiocyanate-1', c: 0.05 } }, grandeur: 'E', electrode: 'ag', ref: 'ecs', Vb: 25 },
  { id: 'iodure-chlorure', cat: 'Précipitation', titre: 'Mélange iodure + chlorure par le nitrate d’argent (deux sauts)', Ve: [5, 10],
    p: { becher: [{ id: 'ki', c: 0.025 }, { id: 'nacl', c: 0.025 }], V0: 10, Veau: 40, burette: { id: 'agno3', c: 0.05 } }, grandeur: 'E', electrode: 'ag', ref: 'ecs', Vb: 25 },
  // ── complexation ──
  { id: 'durete', indic: 'net', cat: 'Complexation', titre: 'Dureté d’une eau (Ca²⁺ + Mg²⁺, 30 °f) par l’EDTA, tampon ammoniacal pH 10', Ve: [15],
    p: { becher: [{ id: 'cacl2', c: 0.0024 }, { id: 'mgcl2', c: 0.0006 }, { id: 'ammonium-1', c: 0.1 }, { id: 'ammonium-0', c: 0.018 }], V0: 50, Veau: 0, burette: { id: 'edta-4', c: 0.01 } },
    grandeur: 'pX', px: 'Mg', Vb: 25, exclus: ['MgOH2'] },
  { id: 'calcium-edta', indic: 'calmagite', cat: 'Complexation', titre: 'Ions calcium seuls par l’EDTA à pH 10 imposé : le piège de la calmagite', Ve: [10],
    note: 'Regardez où vire la calmagite : bien avant l’équivalence, car son complexe avec Ca²⁺ est trop peu stable. C’est pourquoi, au laboratoire, on ajoute un peu de Mg²⁺ (ou de complexe Mg-EDTA).',
    p: { becher: [{ id: 'cacl2', c: 0.01 }], V0: 10, Veau: 40, burette: { id: 'edta-4', c: 0.01 }, pHFixe: 10 }, grandeur: 'pX', px: 'Ca', Vb: 25 },
  // ── oxydoréduction (potentiométrie, électrode de platine) ──
  { id: 'mohr-permanganate', cat: 'Oxydoréduction', titre: 'Sel de Mohr (Fe²⁺) par le permanganate, milieu sulfurique', Ve: [10],
    p: { becher: [{ id: 'selmohr', c: 0.05 }, { id: 'h2so4', c: 1 }], V0: 20, Veau: 0, burette: { id: 'kmno4', c: 0.02 }, milieu: 'h2so4' }, grandeur: 'E', electrode: 'pt', ref: 'ecs', Vb: 25 },
  { id: 'fer-cerium', indic: 'ferroine', cat: 'Oxydoréduction', titre: 'Fer(II) par le cérium(IV)', Ve: [10],
    p: { becher: [{ id: 'selmohr', c: 0.025 }, { id: 'h2so4', c: 1 }], V0: 20, Veau: 0, burette: { id: 'cerium4', c: 0.05 }, milieu: 'h2so4' }, grandeur: 'E', electrode: 'pt', ref: 'ecs', Vb: 25 },
  { id: 'fer-dichromate', cat: 'Oxydoréduction', titre: 'Fer(II) par le dichromate de potassium, milieu sulfurique', Ve: [10],
    p: { becher: [{ id: 'feso4', c: 0.03 }, { id: 'h2so4', c: 1 }], V0: 20, Veau: 0, burette: { id: 'k2cr2o7', c: 0.01 }, milieu: 'h2so4' }, grandeur: 'E', electrode: 'pt', ref: 'ecs', Vb: 25 },
  { id: 'diiode-thiosulfate', cat: 'Oxydoréduction', titre: 'Diiode par le thiosulfate', Ve: [10],
    p: { becher: [{ id: 'diiode', c: 0.025 }, { id: 'ki', c: 0.1 }], V0: 10, Veau: 40, burette: { id: 'thiosulfate-2', c: 0.05 } }, grandeur: 'E', electrode: 'pt', ref: 'ecs', Vb: 25 },
  { id: 'iodometrie-cuivre', cat: 'Oxydoréduction', titre: 'Iodométrie du cuivre(II) : CuSO₄ + KI en excès, titré par le thiosulfate', Ve: [10],
    p: { becher: [{ id: 'cuso4', c: 0.05 }, { id: 'ki', c: 0.5 }, { id: 'acetique-0', c: 0.5 }], V0: 10, Veau: 40, burette: { id: 'thiosulfate-2', c: 0.05 } }, grandeur: 'E', electrode: 'pt', ref: 'ecs', Vb: 25 },
  // ── dosages en retour (réactif en excès versé à la pipette, puis titrage de l'excès) ──
  { id: 'retour-ammoniac', indic: 'rm', cat: 'Dosage en retour', titre: 'Ammoniac piégé dans un excès d’acide chlorhydrique, excès titré par la soude (principe de Kjeldahl)', Ve: [10, 20],
    p: { becher: [{ id: 'ammonium-1', c: 0.1 }], V0: 10, Veau: 20, exces: { id: 'hcl', c: 0.1, V: 20 }, burette: { id: 'naoh', c: 0.1 } }, grandeur: 'pH', Vb: 25 },
  { id: 'retour-calcium', indic: 'net', cat: 'Dosage en retour', titre: 'Ions calcium : EDTA en excès, excès titré par les ions magnésium (NET, tampon ammoniacal)', Ve: [10],
    p: { becher: [{ id: 'cacl2', c: 0.01 }, { id: 'ammonium-1', c: 0.6 }, { id: 'ammonium-0', c: 0.1 }], V0: 10, Veau: 20, exces: { id: 'edta-4', c: 0.01, V: 20 }, burette: { id: 'mgcl2', c: 0.01 } },
    grandeur: 'pX', px: 'Mg', Vb: 25, exclus: ['MgOH2'] },
  { id: 'retour-vitamine-c', cat: 'Dosage en retour', titre: 'Vitamine C : diiode en excès, excès titré par le thiosulfate', Ve: [10],
    note: 'L’oxydation de la vitamine C par le diiode est supposée totale (pas de constante sourcée pour ce couple). L’empois d’amidon n’est pas proposé (pas de constante) : suivez le potentiel.',
    p: { becher: [{ id: 'ascorbique-0', c: 0.01 }], V0: 10, Veau: 20, exces: { id: 'diiode', c: 0.01, V: 20 }, burette: { id: 'thiosulfate-2', c: 0.02 } },
    grandeur: 'E', electrode: 'pt', ref: 'ecs', Vb: 25 },
  { id: 'retour-bromure', cat: 'Dosage en retour', titre: 'Ions bromure (Volhard) : nitrate d’argent en excès, excès titré par le thiocyanate', Ve: [10],
    p: { becher: [{ id: 'kbr', c: 0.05 }, { id: 'alunfer', c: 0.01 }, { id: 'hno3', c: 0.5 }], V0: 10, Veau: 20, exces: { id: 'agno3', c: 0.05, V: 20 }, burette: { id: 'thiocyanate-1', c: 0.05 } },
    grandeur: 'E', electrode: 'ag', ref: 'ecs', Vb: 25 },
  // ── conductimétrie ──
  { id: 'hcl-naoh-sigma', cat: 'Conductimétrie', titre: 'Acide chlorhydrique par la soude (conductimétrie)', Ve: [10],
    p: { becher: [{ id: 'hcl', c: 0.01 }], V0: 100, Veau: 100, burette: { id: 'naoh', c: 0.1 } }, grandeur: 'sigma', Vb: 25 },
  { id: 'chlorure-argent-sigma', cat: 'Conductimétrie', titre: 'Ions chlorure par le nitrate d’argent (conductimétrie)', Ve: [10],
    p: { becher: [{ id: 'nacl', c: 0.01 }], V0: 100, Veau: 100, burette: { id: 'agno3', c: 0.1 } }, grandeur: 'sigma', Vb: 25 },
];

// État de la page pour un exemple (concentrations écrites avec une virgule, comme les saisies)
const v = x => String(x).replace('.', ',');
export function etatExemple(ex) {
  const p = ex.p;
  return {
    becher: p.becher.map(x => ({ id: x.id, c: v(x.c) })), V0: v(p.V0), Veau: v(p.Veau || 0), burette: { id: p.burette.id, c: v(p.burette.c) }, Vb: ex.Vb || 25,
    grandeur: ex.grandeur || 'pH', electrode: ex.electrode || 'pt', ref: ex.ref || 'esh', px: ex.px || '',
    phMode: p.pHFixe != null ? 'impose' : 'calcule', phVal: p.pHFixe != null ? v(p.pHFixe) : '7',
    exclus: ex.exclus || [], inclus: [], element: '', indic: ex.indic || '', milieu: p.milieu || '', exces: p.exces ? { id: p.exces.id, c: v(p.exces.c), V: v(p.exces.V) } : null,
  };
}

// ── lien de partage : les réglages du titrage dans l'adresse (?sim=436&t=…), lus une fois à l'ouverture ──
const CHAMPS_PARTAGE = ['exces', 'milieu', 'indic', 'becher', 'V0', 'Veau', 'burette', 'Vb', 'grandeur', 'electrode', 'ref', 'px', 'phMode', 'phVal', 'exclus', 'inclus', 'corrige'];
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export const encoderTitrage = E => b64(JSON.stringify(Object.fromEntries(CHAMPS_PARTAGE.filter(k => E[k] !== undefined).map(k => [k, E[k]]))));
// Renvoie les réglages contrôlés (espèces connues, textes courts) ou null si le lien est abîmé
export function decoderTitrage(t, connu) {
  try {
    const o = JSON.parse(deb64(String(t)));
    const txt = x => typeof x === 'string' && x.length <= 12, ok = x => x && typeof x.id === 'string' && connu(x.id) && txt(x.c);
    if (!o || !Array.isArray(o.becher) || !o.becher.length || o.becher.length > 4 || !o.becher.every(ok) || !ok(o.burette) || !txt(o.V0)) return null;
    const out = { becher: o.becher.map(x => ({ id: x.id, c: x.c })), burette: { id: o.burette.id, c: o.burette.c }, V0: o.V0 };
    if (txt(o.Veau)) out.Veau = o.Veau;
    if ([10, 25, 50].includes(o.Vb)) out.Vb = o.Vb;
    if (['pH', 'sigma', 'E', 'pX'].includes(o.grandeur)) out.grandeur = o.grandeur;
    if (['pt', 'ag'].includes(o.electrode)) out.electrode = o.electrode;
    if (['esh', 'ecs', 'agcl', 'mss'].includes(o.ref)) out.ref = o.ref;
    if (txt(o.px) || o.px === '') out.px = o.px;
    if (['calcule', 'impose'].includes(o.phMode)) out.phMode = o.phMode;
    if (txt(o.phVal)) out.phVal = o.phVal;
    if (o.exces === null || (o.exces && typeof o.exces === 'object' && (o.exces.id === '' || connu(o.exces.id)) && txt(o.exces.c) && txt(o.exces.V))) out.exces = o.exces ? { id: o.exces.id, c: o.exces.c, V: o.exces.V } : null;
    if (o.milieu === '' || ['h2so4', 'hcl', 'hclo4', 'hno3', 'h3po4'].includes(o.milieu)) out.milieu = o.milieu;
    for (const k of ['exclus', 'inclus']) if (Array.isArray(o[k]) && o[k].length <= 80 && o[k].every(txt)) out[k] = o[k];
    if (typeof o.corrige === 'boolean') out.corrige = o.corrige;
    if (o.indic === '' || (txt(o.indic) && /^[a-z]+$/.test(o.indic))) out.indic = o.indic;
    return out;
  } catch { return null; }
}
