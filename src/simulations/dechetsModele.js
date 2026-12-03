// Modèle de la simulation 363 « Que faire d’un déchet ? » (1re STL, SPCL, Chimie et développement durable : élimination des substances).
// Capacité visée (jamais affichée à l’élève) : identifier et justifier le mode d’élimination d’une espèce chimique d’après les données de sécurité (pictogrammes, mentions H et P, rubrique 13 de la FDS).
// Hypothèses (annoncées dans la simulation) : six conteneurs usuels de laboratoire ; l’évier est réservé aux solutions sans pictogramme de danger, très diluées ; les filières réelles dépendent du règlement
// du laboratoire et de l’entreprise de collecte. Le texte « rubrique 13 » de chaque produit est écrit pour la simulation, dans l’esprit des fiches usuelles.
import { PRODUITS, PTXT } from './etiquetteModele.js';

// Deux produits sans danger signalé (solutions aqueuses très diluées) en plus de ceux de la simulation 360.
export const DP = {
  ...PRODUITS,
  nacl: { nom: 'Solution de chlorure de sodium à 9 g/L', f: 'NaCl (aq)', etat: 'solution', pictos: [], mention: '', h: [], p: [] },
  nahco3: { nom: 'Solution d’hydrogénocarbonate de sodium', f: 'NaHCO₃ (aq)', etat: 'solution', pictos: [], mention: '', h: [], p: [] },
};
export const DECHET_PRODUITS = ['acetone', 'cyclohexane', 'methanol', 'dcm', 'hcl', 'citrique', 'soude', 'kmno4', 'agno3', 'nacl', 'nahco3'];
export const nomD = k => DP[k].nom;

export const BIDONS = [
  { id: 'nonhalo', nom: 'Solvants non halogénés', court: ['Solvants', 'non halogénés'], coul: '#fbbf24' },
  { id: 'halo', nom: 'Solvants halogénés', court: ['Solvants', 'halogénés'], coul: '#f97316' },
  { id: 'acides', nom: 'Acides', court: ['Acides', ''], coul: '#ef4444' },
  { id: 'bases', nom: 'Bases', court: ['Bases', ''], coul: '#3b82f6' },
  { id: 'metaux', nom: 'Sels métalliques', court: ['Sels', 'métalliques'], coul: '#a855f7' },
  { id: 'evier', nom: 'Évier', court: ['Évier', '(très dilué)'], coul: '#94a3b8' },
];
export const nomB = id => BIDONS.find(b => b.id === id).nom;

// Le bon conteneur de chaque produit
export const BIDON_DE = { acetone: 'nonhalo', cyclohexane: 'nonhalo', methanol: 'nonhalo', dcm: 'halo', hcl: 'acides', ethac: 'acides', citrique: 'acides', soude: 'bases', kmno4: 'metaux', agno3: 'metaux', nacl: 'evier', nahco3: 'evier' };
export const bonBidon = k => BIDON_DE[k];
export const pasEvier = k => DP[k].pictos.length > 0;
export const aquatique = k => DP[k].pictos.includes('GHS09') || DP[k].p.includes('P273');

// Pourquoi ce conteneur
export function raisonBidon(k) {
  const b = BIDON_DE[k];
  if (b === 'evier') return 'aucun pictogramme de danger : en solution très diluée, le rejet à l’évier est admis';
  if (b === 'nonhalo') return 'solvant organique sans atome d’halogène (Cl, Br, F, I)';
  if (b === 'halo') return 'solvant organique contenant du chlore : les halogénés se traitent à part';
  if (b === 'acides') return 'solution acide';
  if (b === 'bases') return 'solution basique';
  return 'sel d’un métal qui pollue l’eau (ici ' + (k === 'agno3' ? 'l’argent' : 'le manganèse') + ')';
}
export function raisonEvier(k) {
  if (!pasEvier(k)) return 'aucun pictogramme de danger sur l’étiquette';
  return aquatique(k) ? 'le pictogramme « environnement » et P273 interdisent le rejet dans l’environnement' : `le produit porte ${DP[k].pictos.length > 1 ? 'des pictogrammes' : 'un pictogramme'} de danger : il suit une filière de traitement`;
}
// Texte de la rubrique 13 de la FDS (écrit pour la simulation)
export function rubrique13(k) {
  const b = BIDON_DE[k];
  if (b === 'evier') return 'Peut être rejeté à l’égout en solution très diluée, selon le règlement du laboratoire.';
  return `Ne pas rejeter à l’égout. Collecter dans le conteneur « ${nomB(b)} » et confier à une entreprise agréée de traitement des déchets.`;
}

// Que se passe-t-il quand on verse le produit k dans le conteneur b ? Renvoie { ok, effet, msg }
// effet : 'egout' (rejet dans l’environnement), 'reaction' (réaction vive avec le contenu), 'melange' (mélange de filières), 'aucun'
export function verser(k, b) {
  const bon = BIDON_DE[k];
  if (b === bon) return { ok: true, effet: 'aucun', msg: `Bon conteneur : ${raisonBidon(k)}.` };
  const nature = { hcl: 'acide', ethac: 'acide', citrique: 'acide', soude: 'base' }[k];
  if (b === 'evier') return { ok: false, effet: 'egout', msg: `Rejet à l’égout interdit : ${raisonEvier(k)}. Le bon conteneur est « ${nomB(bon)} ».` };
  if ((nature === 'acide' && b === 'bases') || (nature === 'base' && b === 'acides')) return { ok: false, effet: 'reaction', msg: `${nature === 'acide' ? 'Un acide versé sur une base' : 'Une base versée sur un acide'} dégage de la chaleur et peut projeter du liquide. Le bon conteneur est « ${nomB(bon)} ».` };
  if (b === 'metaux' && ['nonhalo', 'halo'].includes(bon)) return { ok: false, effet: 'reaction', msg: `Un solvant organique versé sur des sels de métaux oxydants (comme le permanganate) peut réagir vivement. Le bon conteneur est « ${nomB(bon)} ».` };
  if (bon === 'metaux' && ['nonhalo', 'halo'].includes(b)) return { ok: false, effet: 'reaction', msg: `Un sel oxydant versé dans des solvants organiques peut réagir vivement. Le bon conteneur est « ${nomB(bon)} ».` };
  if ((bon === 'halo' && b === 'nonhalo') || (bon === 'nonhalo' && b === 'halo')) return { ok: false, effet: 'melange', msg: `Mélange de filières : les solvants halogénés et non halogénés ne sont pas traités de la même façon. Le bon conteneur est « ${nomB(bon)} ».` };
  return { ok: false, effet: 'melange', msg: `Mauvais conteneur : ${raisonBidon(k)}. Le bon conteneur est « ${nomB(bon)} ».` };
}

// ---------- tirages ----------
const pick = a => a[Math.floor(Math.random() * a.length)];
export const melange = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// Défi 1 : dans quel conteneur verser ce produit ?
export function tirageBidon() { const k = pick(DECHET_PRODUITS); return { k, bonne: BIDON_DE[k] }; }
export function diagBidon(d, rep) {
  const r = verser(d.k, rep);
  return r.ok ? { ok: true, msg: `Oui : ${raisonBidon(d.k)}. Rubrique 13 : ${rubrique13(d.k)}` } : { ok: false, msg: `Non. ${r.msg} (${raisonBidon(d.k)}.)` };
}
// Défi 2 : parmi quatre produits, lesquels peut-on rejeter à l’évier ?
export function tirageEvier() {
  const oui = pick([['nacl'], ['nahco3'], ['nacl', 'nahco3'], []]);
  const non = melange(DECHET_PRODUITS.filter(x => pasEvier(x)));
  const n = Math.max(0, 4 - oui.length);
  const liste = melange([...oui, ...non.slice(0, n)]);
  return { liste, bonnes: liste.filter(k => !pasEvier(k)) };
}
export function diagEvier(d, rep) {
  const ok = d.bonnes.length === rep.length && d.bonnes.every(x => rep.includes(x));
  const lignes = d.liste.map(k => `${nomD(k)} : ${pasEvier(k) ? 'non, ' : 'oui, '}${raisonEvier(k)}`);
  return { ok, msg: (ok ? 'Oui. ' : 'Pas tout à fait. ') + lignes.join(' ; ') + '.' };
}
export { PTXT };
