// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — RANGEMENT DE LA BIBLIOTHÈQUE
//  Onglets → rayons → groupes (un couple, un métal, un réactif) → formes à verser.
//  Un même réactif peut être rangé à plusieurs endroits (ex. CuSO₄ : ions métalliques et iodométrie).
//  Les tests vérifient que chaque réactif est rangé au moins une fois et qu'aucun identifiant n'est inconnu.
// ════════════════════════════════════════════════════════════════════════════
import { SYSTEMES } from './simTitrageCatalogue.js';
import { REACTIFS, reactif } from './simChimie.js';

// Réactifs du quotidien, proposés en tête
export const COURANTS = ['naoh', 'hcl', 'h2so4', 'edta-4', 'agno3', 'kmno4', 'thiosulfate-2', 'cerium4', 'thiocyanate-1', 'selmohr', 'ki', 'nacl'];
export const NOMS_COURTS = { naoh: 'soude', hcl: 'acide chlorhydrique', h2so4: 'acide sulfurique', 'edta-4': 'EDTA disodique', agno3: 'nitrate d’argent', kmno4: 'permanganate',
  'thiosulfate-2': 'thiosulfate', cerium4: 'cérium(IV)', 'thiocyanate-1': 'thiocyanate', selmohr: 'sel de Mohr', ki: 'iodure de potassium', nacl: 'chlorure de sodium' };

const formes = sy => sy.pKas.map((_, k) => k).concat(sy.pKas.length).map(k => `${sy.id}-${k}`).filter(id => reactif(id));
const groupeCouple = (id, titre) => { const sy = SYSTEMES.find(s => s.id === id); return { titre: titre || sy.nom, ids: formes(sy) }; };
const rayonFamille = famille => SYSTEMES.filter(s => s.famille === famille).map(s => groupeCouple(s.id));

// ── ions métalliques : un groupe par métal (tous les réactifs qui l'apportent) ──
const METAUX = [
  ['Ions des métaux alcalino-terreux', [['Ca', 'Calcium (Ca²⁺)'], ['Mg', 'Magnésium (Mg²⁺)'], ['Ba', 'Baryum (Ba²⁺)']]],
  ['Ions des métaux de transition', [['Mn2', 'Manganèse(II) (Mn²⁺)'], ['Fe3', 'Fer : fer(II) et fer(III)'], ['Co', 'Cobalt(II) (Co²⁺)'], ['Ni', 'Nickel(II) (Ni²⁺)'], ['Cu', 'Cuivre(II) (Cu²⁺)'], ['Zn', 'Zinc (Zn²⁺)'], ['Ag', 'Argent (Ag⁺)'], ['Cd', 'Cadmium (Cd²⁺)'], ['Hg', 'Mercure(II) (Hg²⁺)']]],
  ['Autres ions métalliques', [['Al', 'Aluminium (Al³⁺)'], ['Pb', 'Plomb(II) (Pb²⁺)'], ['Ce3', 'Cérium(IV) (Ce⁴⁺)'], ['Cr3', 'Chrome(VI) (dichromate)']]],
];
const reactifsDuMetal = m => REACTIFS.filter(r => (r.T[m] || 0) > 0 && !r.id.includes('-')).map(r => r.id);

export const ONGLETS = [
  { id: 'ab', titre: 'Acides et bases', rayons: [
    { titre: 'Acides et bases forts', groupes: [{ titre: 'Acides forts', ids: ['hcl', 'hno3', 'hclo4', 'h2so4'] }, { titre: 'Bases fortes', ids: ['naoh', 'koh'] }] },
    { titre: 'Acides minéraux et leurs sels', groupes: rayonFamille('Acides minéraux') },
    { titre: 'Acides carboxyliques et leurs sels', groupes: rayonFamille('Acides carboxyliques') },
    { titre: 'Phénols', groupes: rayonFamille('Phénols') },
    { titre: 'Amines et bases azotées', groupes: rayonFamille('Bases azotées') },
    { titre: 'Acides α-aminés', groupes: rayonFamille('Acides α-aminés') },
    { titre: 'Autres', groupes: rayonFamille('Autres') },
  ] },
  { id: 'metaux', titre: 'Ions métalliques', rayons: METAUX.map(([titre, ms]) => ({ titre, groupes: ms.map(([m, t]) => ({ titre: t, ids: reactifsDuMetal(m) })).filter(g => g.ids.length) })) },
  { id: 'redox', titre: 'Oxydants et réducteurs', rayons: [
    { titre: 'Oxydants', groupes: [
      { titre: 'Permanganate (MnO₄⁻/Mn²⁺)', ids: ['kmno4'] }, { titre: 'Dichromate (Cr₂O₇²⁻/Cr³⁺)', ids: ['k2cr2o7'] },
      { titre: 'Cérium(IV) (Ce⁴⁺/Ce³⁺)', ids: ['cerium4'] }, { titre: 'Diiode (I₃⁻/I⁻)', ids: ['diiode'] },
      { titre: 'Fer(III)', ids: ['feno3', 'fecl3', 'alunfer'] }, { titre: 'Hexacyanoferrate(III)', ids: ['ferricyanure'] },
      { titre: 'Cuivre(II) (iodométrie : Cu²⁺ + I⁻ → CuI)', ids: ['cuso4', 'cucl2'] } ] },
    { titre: 'Réducteurs', groupes: [
      { titre: 'Fer(II)', ids: ['selmohr', 'feso4'] }, { titre: 'Thiosulfate (S₄O₆²⁻/S₂O₃²⁻)', ids: ['thiosulfate-2'] },
      { titre: 'Iodure (I₃⁻/I⁻)', ids: ['ki'] }, { titre: 'Hexacyanoferrate(II)', ids: ['ferrocyanure'] } ] },
  ] },
  { id: 'cplx', titre: 'Complexants et précipitants', rayons: [
    { titre: 'Complexants', groupes: [groupeCouple('edta', 'EDTA'), groupeCouple('nta', 'NTA'), groupeCouple('ammonium', 'Ammoniac'), groupeCouple('ethylenediamine', 'Éthylènediamine (en)'),
      groupeCouple('phenanthroline', '1,10-Phénanthroline'), groupeCouple('oxalique', 'Oxalate'), groupeCouple('thiosulfate', 'Thiosulfate'), groupeCouple('thiocyanate', 'Thiocyanate'),
      groupeCouple('acetique', 'Éthanoate (acétate)'), groupeCouple('dmg', 'Diméthylglyoxime'), groupeCouple('oxine', '8-Hydroxyquinoléine')] },
    { titre: 'Précipitants', groupes: [{ titre: 'Ions halogénure', ids: ['nacl', 'kcl', 'kbr', 'ki', 'hf-1'] }, groupeCouple('chromate', 'Chromate (indicateur de Mohr)'),
      groupeCouple('sulfate', 'Sulfate'), groupeCouple('carbonique', 'Carbonate'), groupeCouple('phosphorique', 'Phosphate'), groupeCouple('h2s', 'Sulfure'),
      groupeCouple('hcn', 'Cyanure'), groupeCouple('iodique', 'Iodate')] },
  ] },
];

// Tous les identifiants rangés (contrôle par les tests)
export const idsRanges = () => new Set(ONGLETS.flatMap(o => o.rayons.flatMap(r => r.groupes.flatMap(g => g.ids))));

// Synonymes ajoutés à la recherche (mots du laboratoire)
export const SYNONYMES = {
  naoh: 'soude caustique', koh: 'potasse caustique', hcl: 'acide muriatique', 'peroxyde-0': 'eau oxygénée', 'acetique-0': 'vinaigre acide acétique',
  'hypochloreux-1': 'eau de javel', 'carbonique-1': 'bicarbonate de sodium', 'carbonique-2': 'soude carbonate', 'ammonium-1': 'ammoniaque',
  'edta-4': 'edta complexon titriplex', selmohr: 'fer ii', feso4: 'fer ii', 'thiosulfate-2': 'hyposulfite', 'thiocyanate-1': 'sulfocyanure rhodanure',
  ferrocyanure: 'prussiate jaune', ferricyanure: 'prussiate rouge', 'chromate-2': 'indicateur de mohr', alunfer: 'indicateur de volhard', 'phtalique-1': 'khp etalon', 'ascorbique-0': 'vitamine c', 'ascorbique-1': 'vitamine c sodium', 'acetylsalicylique-0': 'aspirine', 'ethanolamine-1': 'monoethanolamine mea',
};

// Récemment utilisés (dans ce navigateur)
const CLE_RECENTS = 'simtitrage-recents-v1';
export const lireRecents = () => { try { const r = JSON.parse(window.localStorage.getItem(CLE_RECENTS) || '[]'); return Array.isArray(r) ? r.filter(id => reactif(id)).slice(0, 8) : []; } catch { return []; } };
export const noterRecent = id => { try { const r = [id, ...lireRecents().filter(x => x !== id)].slice(0, 8); window.localStorage.setItem(CLE_RECENTS, JSON.stringify(r)); } catch { /* navigation privée : rien */ } };
