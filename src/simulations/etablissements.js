// ═══════════════════════════════════════════════════════════════════════════
//  ÉTABLISSEMENTS d'une classe : aides communes (création de classe, bandeau « Ouvrir le classement », Réglages).
//  Le nom de l'établissement est saisi librement ; pour éviter les doublons d'orthographe (« Lycée d'Arsonval » / « Lycee d'Arsonval »),
//  on propose les établissements déjà utilisés sur le site et on reprend leur orthographe quand la saisie ne diffère que par les
//  accents, les majuscules, les espaces ou l'apostrophe.
// ═══════════════════════════════════════════════════════════════════════════

// Clé de comparaison : sans accents, sans majuscules, apostrophes et tirets comptés comme des espaces, espaces simples.
export const cleEtab = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[’'`´\-–]/g, ' ').replace(/\s+/g, ' ').trim();

export const nettoyerEtab = s => String(s || '').trim().replace(/\s+/g, ' ');

// Fusionne des listes de noms en gardant un seul nom par clé : le premier rencontré, sauf si un suivant porte des accents et pas lui.
const accentue = n => n.normalize('NFD') !== n || /[œæ]/i.test(n);
export function fusionnerEtabs(...listes) {
  const parCle = new Map();
  for (const nom of listes.flat()) {
    const n = nettoyerEtab(nom);
    if (n.length < 2) continue;
    const k = cleEtab(n), deja = parCle.get(k);
    if (!deja || (accentue(n) && !accentue(deja))) parCle.set(k, n);
  }
  return [...parCle.values()];
}

// Orthographe à enregistrer : celle d'un établissement déjà connu s'il ne diffère que par les accents, la casse ou les espaces.
export function etabCanonique(saisie, connus) {
  const n = nettoyerEtab(saisie);
  if (!n) return '';
  const k = cleEtab(n);
  return (connus || []).find(c => cleEtab(c) === k) || n;
}

// Établissements à proposer sous le champ : ceux qui contiennent ce qui est tapé (tous si rien n'est tapé), 8 au plus.
export function suggestionsEtab(connus, saisie, max = 8) {
  const k = cleEtab(saisie);
  return (connus || []).filter(c => !k || cleEtab(c).includes(k)).slice(0, max);
}

// Nom court proposé quand on choisit dans l'annuaire : « Lycée polyvalent André Argouges » → « Lycée André Argouges ».
// Seuls les mots qui décrivent le type de lycée, juste après « Lycée », sont retirés (« privé », « agricole », « militaire » restent).
const TYPE = "(?:g[ée]n[ée]rale?|technologique|professionnel(?:le)?|polyvalente?|r[ée]gional|d['’]enseignement|enseignement|des m[ée]tiers|et)";
const RE_TYPE = new RegExp(`^(lyc[ée]e)((?:\\s+(?:${TYPE}|priv[ée]|agricole|militaire)(?=\\s))+)`, 'i');
export function nomCourt(nom) {
  const n = nettoyerEtab(nom);
  const court = n.replace(RE_TYPE, (_, lycee, types) => lycee + types.replace(new RegExp(`\\s+${TYPE}(?=\\s|$)`, 'gi'), ''));
  return /^lyc[ée]e$/i.test(court) ? n : court;
}

// Lien avec l'annuaire déjà connu par les classes du professeur : nom affiché ↔ identifiant (UAI).
export const uaiDuNom = (classes, nom) => (classes || []).find(c => c.etablissement_uai && cleEtab(c.etablissement) === cleEtab(nom))?.etablissement_uai || '';
export const nomDeUai = (classes, uai) => (classes || []).find(c => c.etablissement_uai === uai && nettoyerEtab(c.etablissement))?.etablissement.trim() || '';
