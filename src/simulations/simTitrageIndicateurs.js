// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — INDICATEURS COLORÉS DE FIN DE TITRAGE
//  Pour chaque point de la courbe : la teinte du bécher due à l'indicateur choisi (bandeau sous la courbe)
//  et la zone de virage sur l'axe de la grandeur suivie (pH, E, pM).
//  Hypothèse commune : l'indicateur est en quantité négligeable (il ne change pas les équilibres du titrage).
//  Sources :
//   PH : zones de virage de la table « Acid-Base Indicators » (LibreTexts, d'après le CRC Handbook) ;
//        hypothèse : pKa de l'indicateur au milieu de sa zone (teinte : mélange des deux formes) ;
//   RX : D. Harvey, Analytical Chemistry 2.1, tableau 9.4.2 (potentiels standard et teintes des indicateurs rédox) ;
//        zone E° ± 0,05916/n ; n n'est pas donné par la table : n = 1 supposé (zone la plus large) ;
//   CX : M. C. Yappert, D. B. DuPré, J. Chem. Educ. 1997, 74, 1422, d'après F. Lindstrom, H. Diehl, Anal. Chem. 1960, 32, 1123 :
//        constantes EFFECTIVES de la calmagite à pH 10 (MgIn⁻ : 4,9·10⁵ ; CaIn⁻ : 4,4·10³) ; teintes (Harvey 9.3) ;
//   Mohr : la teinte suit le calcul du modèle (ion chromate jaune, puis précipité Ag₂CrO₄ rouge brique).
// ════════════════════════════════════════════════════════════════════════════

export const TEINTES = { rouge: '#dc2626', jaune: '#facc15', bleu: '#2563eb', rose: '#ec4899', incolore: '#ffffff', violet: '#7c3aed', 'rouge-violet': '#a21caf',
  'bleu pâle': '#bfdbfe', 'rouge brique': '#b4442c', 'rouge vin': '#9f1239', orange: '#f97316' };

export const SOURCES_INDIC = {
  PH: 'zones de virage : table « Acid-Base Indicators », LibreTexts (d’après le CRC Handbook)',
  RX: 'indicateurs rédox : D. Harvey, Analytical Chemistry 2.1, tableau 9.4.2',
  CX: 'calmagite : constantes effectives à pH 10 (Lindstrom et Diehl, Anal. Chem. 1960, d’après Yappert et DuPré, J. Chem. Educ. 1997) ; teintes : D. Harvey, Analytical Chemistry 2.1, § 9.3',
  NET: 'noir ériochrome T : log β(MgIn⁻) = 7,0 et log β(CaIn⁻) = 5,4 (Chimactiv, AgroParisTech, « Analyse de l’eau ») ; pKa 1,2 ; 6,3 ; 11,6 (Réactions et équilibres de complexation en milieu aqueux, Elsevier Masson)',
  MOHR: 'méthode de Mohr : précipité Ag₂CrO₄ calculé par le modèle (pKs de la table de Harvey)',
};
export const HYPOTHESES_INDIC = {
  pH: 'Indicateur en quantité négligeable ; son pKa est pris au milieu de sa zone de virage (la teinte affichée mélange ses deux formes).',
  redox: 'Indicateur en quantité négligeable ; zone de virage E° ± 0,059 V (nombre d’électrons n = 1 supposé : la table ne le donne pas) ; teinte : mélange des formes oxydée et réduite selon la relation de Nernst.',
  complexo: 'Indicateur en quantité négligeable ; constantes effectives mesurées à pH 10 : la teinte n’est calculée qu’entre pH 9,5 et 10,5. Avec le calcium seul, le virage est peu net (complexe CaIn⁻ faible) : c’est pourquoi on ajoute un peu de Mg²⁺–EDTA.',
  net: 'Indicateur en quantité négligeable ; NET triacide H₃In (pKa 1,2 ; 6,3 ; 11,6), complexes MgIn⁻ et CaIn⁻ formés avec In³⁻ ; la constante conditionnelle tient compte du pH (part d’In³⁻ parmi les formes libres). Teintes : H₂In⁻ rouge, HIn²⁻ bleu, In³⁻ orange (teinte usuelle), complexes rouge vin ; H₃In compté avec H₂In⁻. Conditions de mesure des constantes non précisées par la source (valeurs usuelles des cours).',
  mohr: 'Teinte donnée par le modèle : jaune de l’ion chromate tant qu’Ag₂CrO₄ ne précipite pas, rouge brique dès qu’il apparaît (formation instantanée supposée).',
};

export const INDICATEURS = [
  // ── pH (zones : table du CRC) ──
  { id: 'helianthine', type: 'pH', nom: 'hélianthine (méthylorange)', zone: [3.2, 4.4], a: 'rouge', b: 'jaune' },
  { id: 'vbc', type: 'pH', nom: 'vert de bromocrésol', zone: [3.8, 5.4], a: 'jaune', b: 'bleu' },
  { id: 'rm', type: 'pH', nom: 'rouge de méthyle', zone: [4.8, 6.0], a: 'rouge', b: 'jaune' },
  { id: 'bbt', type: 'pH', nom: 'bleu de bromothymol', zone: [6.0, 7.6], a: 'jaune', b: 'bleu' },
  { id: 'rp', type: 'pH', nom: 'rouge de phénol', zone: [6.6, 8.0], a: 'jaune', b: 'rouge' },
  { id: 'bt', type: 'pH', nom: 'bleu de thymol (2e virage)', zone: [8.0, 9.6], a: 'jaune', b: 'bleu' },
  { id: 'php', type: 'pH', nom: 'phénolphtaléine', zone: [8.2, 10.0], a: 'incolore', b: 'rose' },
  { id: 'tph', type: 'pH', nom: 'thymolphtaléine', zone: [9.4, 10.6], a: 'incolore', b: 'bleu' },
  { id: 'jar', type: 'pH', nom: 'jaune d’alizarine R', zone: [10.1, 12.0], a: 'jaune', b: 'rouge' },
  // ── rédox (Harvey, tableau 9.4.2) : ox = teinte de la forme oxydée, red = forme réduite ──
  { id: 'indigo', type: 'redox', nom: 'indigo tétrasulfonate', E0: 0.36, ox: 'bleu', red: 'incolore' },
  { id: 'methylene', type: 'redox', nom: 'bleu de méthylène', E0: 0.53, ox: 'bleu', red: 'incolore' },
  { id: 'dpa', type: 'redox', nom: 'diphénylamine', E0: 0.75, ox: 'violet', red: 'incolore', note: 'Vire un peu avant l’équivalence d’un titrage du fer(II) (E° du fer 0,771 V trop proche). Au laboratoire, on ajoute de l’acide phosphorique : il complexe Fe³⁺ et abaisse le potentiel du couple (0,44 V en H₃PO₄ 0,3 mol/L, Harvey 16.13). Cette complexation n’est pas modélisée.' },
  { id: 'dpas', type: 'redox', nom: 'acide diphénylamine sulfonique', E0: 0.85, ox: 'rouge-violet', red: 'incolore', note: 'Vire un peu avant l’équivalence d’un titrage du fer(II) (E° du fer 0,771 V trop proche). Au laboratoire, on ajoute de l’acide phosphorique : il complexe Fe³⁺ et abaisse le potentiel du couple (0,44 V en H₃PO₄ 0,3 mol/L, Harvey 16.13). Cette complexation n’est pas modélisée.' },
  { id: 'bipy', type: 'redox', nom: 'tris(2,2′-bipyridine)fer', E0: 1.120, ox: 'bleu pâle', red: 'rouge' },
  { id: 'ferroine', type: 'redox', nom: 'ferroïne', E0: 1.147, ox: 'bleu pâle', red: 'rouge' },
  { id: 'nitroferroine', type: 'redox', nom: 'nitroferroïne (tris(5-nitro-1,10-phénanthroline)fer)', E0: 1.25, ox: 'bleu pâle', red: 'rouge-violet' },
  // ── complexométrie ──
  { id: 'net', type: 'net', nom: 'noir ériochrome T (NET)', pKas: [1.2, 6.3, 11.6], logK: { Mg: 7.0, Ca: 5.4 }, formes: ['rouge', 'rouge', 'bleu', 'orange'], complexe: 'rouge vin' },
  { id: 'calmagite', type: 'complexo', nom: 'calmagite (à pH 10)', Kp: { Mg: 4.9e5, Ca: 4.4e3 }, libre: 'bleu', complexe: 'rouge vin' },
  // ── précipitation ──
  { id: 'mohr', type: 'mohr', nom: 'chromate de potassium (méthode de Mohr)', avant: 'jaune', apres: 'rouge brique' },
];
export const GROUPES_INDIC = [['pH', 'Indicateurs de pH'], ['redox', 'Indicateurs rédox'], ['complexo', 'Indicateurs de complexométrie (EDTA)'], ['mohr', 'Indicateur de précipitation']];
const groupeDe = ind => (ind.type === 'net' ? 'complexo' : ind.type);
export const indicsDuGroupe = g => INDICATEURS.filter(i => groupeDe(i) === g);
export const indicateur = id => INDICATEURS.find(i => i.id === id) || null;
export const sourceIndic = ind => (!ind ? '' : SOURCES_INDIC[{ pH: 'PH', redox: 'RX', complexo: 'CX', net: 'NET', mohr: 'MOHR' }[ind.type]]);
export const descrIndic = ind => (!ind ? '' : ind.type === 'pH' ? `${String(ind.zone[0]).replace('.', ',')} – ${String(ind.zone[1]).replace('.', ',')}, ${ind.a} → ${ind.b}`
  : ind.type === 'redox' ? `E° = ${String(ind.E0).replace('.', ',')} V, ${ind.red} → ${ind.ox}` : ind.type === 'complexo' ? `${ind.complexe} → ${ind.libre}` : ind.type === 'net' ? `${ind.complexe} → bleu vers pH 7 à 11` : `${ind.avant} → ${ind.apres}`);

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const melangeN = poids => { const t = poids.reduce((a, [, w]) => a + w, 0) || 1; const m = [0, 0, 0]; for (const [c, w] of poids) hex(TEINTES[c]).forEach((x, i) => { m[i] += x * w / t; }); return `#${m.map(x => Math.round(x).toString(16).padStart(2, '0')).join('')}`; };
// NET : parts des formes libres H₃In, H₂In⁻, HIn²⁻, In³⁻ à un pH donné
export const formesNET = (ind, pH) => { const h = 10 ** -pH, K = ind.pKas.map(p => 10 ** -p); const t = [h ** 3, h * h * K[0], h * K[0] * K[1], K[0] * K[1] * K[2]], D = t.reduce((a, b) => a + b, 0); return t.map(x => x / D); };
export const melange = (c1, c2, f) => { const a = hex(TEINTES[c1]), b = hex(TEINTES[c2]), t = Math.max(0, Math.min(1, f)); return `#${a.map((x, i) => Math.round(x + (b[i] - x) * t).toString(16).padStart(2, '0')).join('')}`; };
const K_N = 0.05916;

// Teinte d'un point : { c (couleur), f (part de la 2e forme), texte } ou { absent: raison }
export function teintePoint(ind, q) {
  if (!ind || !q || !q.ok) return { absent: 'point non calculé' };
  if (ind.type === 'pH') { const pK = (ind.zone[0] + ind.zone[1]) / 2, f = 1 / (1 + 10 ** (pK - q.pH)); return { c: melange(ind.a, ind.b, f), f, texte: `${Math.round(100 * (1 - f))} % ${ind.a}, ${Math.round(100 * f)} % ${ind.b}` }; }
  if (ind.type === 'redox') {
    if (q.Ept == null) return { absent: 'potentiel non défini' };
    const f = 1 / (1 + 10 ** ((ind.E0 - q.Ept) / K_N)); return { c: melange(ind.red, ind.ox, f), f, texte: `forme réduite ${Math.round(100 * (1 - f))} % (${ind.red}), oxydée ${Math.round(100 * f)} % (${ind.ox})` };
  }
  if (ind.type === 'complexo') {
    if (!(q.pH >= 9.5 && q.pH <= 10.5)) return { absent: 'constantes connues seulement vers pH 10' };
    const ms = Object.keys(ind.Kp).filter(m => q.libres[m] != null);
    if (!ms.length) return { absent: 'la calmagite indique Mg²⁺ ou Ca²⁺ : aucun n’est dans le bécher' };
    const s = ms.reduce((t, m) => t + ind.Kp[m] * 10 ** q.libres[m], 0), f = 1 / (1 + s);
    return { c: melange(ind.complexe, ind.libre, f), f, texte: `indicateur libre ${Math.round(100 * f)} % (${ind.libre}), complexé ${Math.round(100 * (1 - f))} % (${ind.complexe})` };
  }
  if (ind.type === 'net') {
    const ms = Object.keys(ind.logK).filter(m => q.libres[m] != null);
    if (!ms.length) return { absent: 'le NET indique Mg²⁺ ou Ca²⁺ : aucun n’est dans le bécher' };
    const a = formesNET(ind, q.pH), S = ms.reduce((t, m) => t + 10 ** (ind.logK[m] + q.libres[m]) * a[3], 0), fc = S / (1 + S);
    const c = melangeN([[ind.complexe, fc], ...a.map((x, k) => [ind.formes[k], (1 - fc) * x])]);
    const libre = ['rouge', 'rouge', 'bleu', 'orange'].map((col, k) => [col, a[k]]).reduce((acc, [col, x]) => ({ ...acc, [col]: (acc[col] || 0) + x }), {});
    return { c, f: 1 - fc, texte: `complexé ${Math.round(100 * fc)} % (rouge vin) ; libre ${Math.round(100 * (1 - fc))} % (${Object.entries(libre).filter(([, x]) => x > 0.05).map(([col, x]) => `${Math.round(100 * x)} % ${col}`).join(', ')})` };
  }
  if (ind.type === 'mohr') {
    if (!Object.keys(q.conc).some(k => k.startsWith('chromate-'))) return { absent: 'ajoutez du chromate de potassium (K₂CrO₄) au bécher' };
    const s = (q.solides.Ag2CrO4 || 0) > 0; return { c: TEINTES[s ? ind.apres : ind.avant], f: s ? 1 : 0, texte: s ? 'précipité Ag₂CrO₄ rouge brique' : 'ion chromate (jaune)' };
  }
  return { absent: '' };
}

// Bandeau : une teinte par point ; un point sans teinte (potentiel non défini…) prend celle du point défini le plus proche
export function bandeau(ind, pts) {
  const t = pts.map(q => teintePoint(ind, q));
  const def = t.map((x, i) => (x.c ? i : -1)).filter(i => i >= 0);
  if (!def.length) return { absent: t.find(x => x.absent)?.absent || 'teinte non calculable' };
  return { couleurs: t.map((x, i) => (x.c ? x.c : t[def.reduce((b, j) => (Math.abs(j - i) < Math.abs(b - i) ? j : b), def[0])].c)) };
}

// Zone de virage sur l'axe de la grandeur affichée : { lo, hi, texte } ou null
// refE : potentiel de la référence par rapport à l'ESH (V) ; px : ion suivi en pX
export function zoneVirage(ind, grandeur, { refE = 0, electrode = 'pt', px = '', pH = NaN } = {}) {
  if (!ind) return null;
  const v = x => String(Number(x.toFixed(2))).replace('.', ',');
  if (ind.type === 'pH' && grandeur === 'pH') return { lo: ind.zone[0], hi: ind.zone[1], texte: `${ind.nom} : ${v(ind.zone[0])} à ${v(ind.zone[1])}` };
  if (ind.type === 'redox' && grandeur === 'E' && electrode === 'pt') { const lo = ind.E0 - K_N - refE, hi = ind.E0 + K_N - refE; return { lo, hi, texte: `${ind.nom} : ${v(lo)} à ${v(hi)} V` }; }
  if (ind.type === 'net' && grandeur === 'pX' && ind.logK[px] != null && Number.isFinite(pH)) { const l = ind.logK[px] + Math.log10(formesNET(ind, pH)[3]); return { lo: l - 1, hi: l + 1, texte: `NET et ${px === 'Mg' ? 'Mg²⁺' : 'Ca²⁺'} à pH ${v(pH)} : p${px} ${v(l - 1)} à ${v(l + 1)}` }; }
  if (ind.type === 'complexo' && grandeur === 'pX' && ind.Kp[px]) { const l = Math.log10(ind.Kp[px]); return { lo: l - 1, hi: l + 1, texte: `calmagite et ${px === 'Mg' ? 'Mg²⁺' : 'Ca²⁺'} : p${px} ${v(l - 1)} à ${v(l + 1)} (à pH 10)` }; }
  return null;
}
