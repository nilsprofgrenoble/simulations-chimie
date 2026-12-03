// Modèle de la simulation 362 « Analyser les consignes de sécurité d’un protocole » (1re STL, SPCL, Chimie et développement durable : sécurité au laboratoire).
// Capacités visées (jamais affichées à l’élève) : connaître et appliquer les principales règles de sécurité au laboratoire (équipements de protection individuelle) ;
// analyser et respecter les consignes de sécurité d’un protocole à l’aide des pictogrammes et des phrases H et P.
// Hypothèses (annoncées dans la simulation) : les mesures « propres au produit » (gants, hotte, éloigner les sources de chaleur) se déduisent de l’étiquette
// (P280 ou P281 pour les gants ; H331, H335, H351 ou P260 pour la hotte ; pictogramme flamme et P210 pour les sources de chaleur) ; la FDS (rubrique 8) précise le type de gants
// et peut demander davantage. Les règles générales (blouse, lunettes, cheveux, chaussures, ni nourriture ni boisson) valent pour toute manipulation.
import { PRODUITS, PICTOS, HTXT, PTXT, aPicto } from './etiquetteModele.js';

// Produits du poste : liquides et solides usuels (les gaz comprimés, l’éthanol et la soude sont volontairement absents).
export const SCENE_PRODUITS = ['acetone', 'cyclohexane', 'methanol', 'dcm', 'hcl', 'ethac', 'kmno4', 'citrique'];
export const nomP = k => PRODUITS[k].nom;
export const volatil = k => PRODUITS[k].etat !== 'solide';

// ---------- mesures déduites de l’étiquette ----------
export const H_HOTTE = ['H301+H311+H331', 'H335', 'H351'];
export const exigGants = k => PRODUITS[k].p.some(c => c === 'P280' || c === 'P281');
export const exigHotte = k => PRODUITS[k].h.some(c => H_HOTTE.includes(c)) || PRODUITS[k].p.includes('P260');
export const exigSource = k => aPicto(k, 'GHS02') && PRODUITS[k].p.includes('P210');
export const exig = k => ({ gants: exigGants(k), hotte: exigHotte(k), source: exigSource(k) });
const nombre = k => Number(exigGants(k)) + Number(exigHotte(k)) + Number(exigSource(k));
export const nbMesures = nombre;

// Pourquoi : on cite la ligne de l’étiquette qui impose la mesure
export const DESC_H = { 'H301+H311+H331': 'H331 (toxique par inhalation)', H335: 'H335 (peut irriter les voies respiratoires)', H351: 'H351 (susceptible de provoquer le cancer)' };
export function lignesHotte(k) { return [...PRODUITS[k].h.filter(c => H_HOTTE.includes(c)).map(c => DESC_H[c]), ...(PRODUITS[k].p.includes('P260') ? ['P260 (ne pas respirer les vapeurs)'] : [])]; }
export function ligneGants(k) { return PRODUITS[k].p.includes('P280') ? 'P280 (gants, vêtements et protection des yeux)' : PRODUITS[k].p.includes('P281') ? 'P281 (utiliser l’équipement de protection individuel requis)' : null; }
export function raisonMesure(k, m) {
  if (m === 'gants') return exigGants(k) ? `l’étiquette porte ${ligneGants(k)}` : 'l’étiquette ne porte ni P280 ni P281';
  if (m === 'hotte') return exigHotte(k) ? `l’étiquette porte ${lignesHotte(k).join(' et ')} : les vapeurs sont dangereuses à respirer` : 'aucune mention de l’étiquette ne signale un danger à respirer (H331, H335, H351, P260)';
  return exigSource(k) ? 'l’étiquette porte le pictogramme flamme et P210 (tenir à l’écart de la chaleur, des étincelles et des flammes nues)' : 'le produit n’est pas signalé inflammable (pas de pictogramme flamme)';
}
export const NOM_MESURE = { gants: 'porter des gants', hotte: 'travailler sous la hotte, fenêtre baissée', source: 'éloigner toute source de chaleur ou de flamme' };

// ---------- le poste de travail ----------
// blouse : true = boutonnée ; lunettes, gants : portés ; cheveux : true = attachés ; chaussures : true = fermées ; boisson : true = une boisson traîne sur la paillasse ;
// place : où se trouve le flacon : 'hotte' (sous la hotte), 'loin' (sur la paillasse, loin de la plaque), 'pres' (sur la paillasse, contre la plaque chauffante) ;
// fenetre : 'baissee' | 'levee' ; plaque : 'eteinte' | 'allumee'.
export const OBJETS = [['blouse', 'La blouse'], ['lunettes', 'Les lunettes'], ['gants', 'Les gants'], ['cheveux', 'Les cheveux'], ['chaussures', 'Les chaussures'], ['boisson', 'La paillasse'], ['hotte', 'La hotte'], ['plaque', 'La plaque chauffante']];
export const etatConforme = k => ({ blouse: true, lunettes: true, gants: exigGants(k), cheveux: true, chaussures: true, boisson: false, place: exigHotte(k) ? 'hotte' : 'loin', fenetre: 'baissee', plaque: 'eteinte' });
export const etatDepart = () => ({ blouse: false, lunettes: false, gants: false, cheveux: false, chaussures: false, boisson: true, place: 'loin', fenetre: 'levee', plaque: 'allumee' });

export const REGLES = {
  blouse: 'blouse en coton, boutonnée', lunettes: 'lunettes de protection', gants: 'gants de protection', cheveux: 'cheveux longs attachés', chaussures: 'chaussures fermées',
  boisson: 'ni nourriture ni boisson sur la paillasse', hotte: 'hotte, fenêtre baissée', plaque: 'aucune source de chaleur contre un produit inflammable',
};
export function verifier(k, e) {
  const g = exigGants(k), h = exigHotte(k), s = exigSource(k);
  const ok = {
    blouse: e.blouse, lunettes: e.lunettes, gants: !g || e.gants, cheveux: e.cheveux, chaussures: e.chaussures, boisson: !e.boisson,
    hotte: !h || (e.place === 'hotte' && e.fenetre === 'baissee'), plaque: !(s && e.plaque === 'allumee' && e.place === 'pres'),
  };
  const pourquoi = {
    blouse: 'Une blouse ouverte ou absente laisse les vêtements et la peau exposés aux projections.',
    lunettes: 'Les yeux sont fragiles : on porte des lunettes pendant toute manipulation, même d’un produit peu dangereux.',
    gants: `Mains exposées : ${raisonMesure(k, 'gants')}.`,
    cheveux: 'Des cheveux longs détachés peuvent tremper dans un produit, se prendre dans le montage ou s’enflammer.',
    chaussures: 'Des chaussures ouvertes n’arrêtent ni une goutte de produit ni un bris de verre.',
    boisson: 'Boire ou manger au laboratoire expose à avaler un produit : les boissons et la nourriture restent hors du laboratoire.',
    hotte: !h ? '' : e.place !== 'hotte' ? `Le produit doit être manipulé sous la hotte : ${raisonMesure(k, 'hotte')}.` : 'Fenêtre levée, la hotte n’aspire plus bien : les vapeurs sortent vers l’opérateur. Il faut la baisser.',
    plaque: `Plaque chauffante allumée contre un produit inflammable : ${raisonMesure(k, 'source')}.`,
  };
  return OBJETS.map(([id, nom]) => ({ id, nom, ok: ok[id], regle: REGLES[id], pourquoi: ok[id] ? '' : pourquoi[id], applicable: id === 'gants' ? g : id === 'hotte' ? h : id === 'plaque' ? s : true }));
}
export const anomalies = (k, e) => verifier(k, e).filter(r => !r.ok).map(r => r.id);

// Conséquences d’une manipulation (animation « Verser »)
export function consequences(k, e) {
  const v = verifier(k, e), mal = id => !v.find(r => r.id === id).ok;
  const h = exigHotte(k), expose = h && (e.place !== 'hotte' || e.fenetre === 'levee');
  return { vapeursDangereuses: expose && volatil(k), peau: exigGants(k) && !e.gants, yeux: !e.lunettes, inflammation: mal('plaque'), vapeurs: volatil(k) };
}

// ---------- tirages ----------
const pick = a => a[Math.floor(Math.random() * a.length)];
const melange = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// Défi 1 : un poste avec une à trois anomalies ; on coche celles qu’on repère.
export function violer(k, e, id) {
  const n = { ...e };
  if (id === 'blouse') n.blouse = false; else if (id === 'lunettes') n.lunettes = false; else if (id === 'gants') n.gants = false; else if (id === 'cheveux') n.cheveux = false;
  else if (id === 'chaussures') n.chaussures = false; else if (id === 'boisson') n.boisson = true;
  else if (id === 'hotte') { if (Math.random() < 0.5) n.fenetre = 'levee'; else { n.place = pick(['loin', 'pres']); } }
  else if (id === 'plaque') { n.plaque = 'allumee'; n.place = 'pres'; }
  return n;
}
export function tirageAnomalies() {
  const k = pick(SCENE_PRODUITS);
  const cand = ['blouse', 'lunettes', 'cheveux', 'chaussures', 'boisson', ...(exigGants(k) ? ['gants'] : []), ...(exigHotte(k) ? ['hotte'] : []), ...(exigSource(k) ? ['plaque'] : [])];
  const n = pick([1, 2, 2, 3]);
  let e = etatConforme(k);
  for (const id of melange(cand).slice(0, n)) e = violer(k, e, id);
  // faux amis : une plaque allumée n’est pas une anomalie pour un produit non inflammable ; des gants portés sans y être obligé non plus
  if (!exigSource(k) && !exigHotte(k) && Math.random() < 0.6) { e.plaque = 'allumee'; e.place = 'pres'; }
  if (!exigGants(k) && Math.random() < 0.5) e.gants = true;
  if (anomalies(k, e).length === 0) e = violer(k, e, 'lunettes');
  return { k, e, bonnes: anomalies(k, e) };
}
export function diagAnomalies(d, rep) {
  const bonnes = d.bonnes, v = verifier(d.k, d.e), nom = id => (OBJETS.find(o => o[0] === id) || ['', id])[1].toLowerCase();
  const manques = bonnes.filter(x => !rep.includes(x)), fausses = rep.filter(x => !bonnes.includes(x));
  if (!manques.length && !fausses.length) return { ok: true, msg: `Oui : ${bonnes.length === 1 ? 'une seule anomalie' : bonnes.length + ' anomalies'}. ${bonnes.map(x => `${v.find(r => r.id === x).pourquoi}`).join(' ')}` };
  const parties = [];
  if (manques.length) parties.push(`À repérer aussi : ${manques.map(x => `${nom(x)} (${v.find(r => r.id === x).pourquoi})`).join(' ; ')}`);
  if (fausses.length) parties.push(`Pas d’anomalie ici : ${fausses.map(nom).join(', ')}. ${fausses.includes('plaque') ? 'Une plaque allumée ne pose problème que contre un produit inflammable. ' : ''}${fausses.includes('gants') ? 'Les gants portés sans y être obligé ne sont pas une anomalie. ' : ''}`.trim());
  return { ok: false, msg: parties.join(' ') };
}
// Défi 2 : parmi trois mesures, lesquelles l’étiquette impose-t-elle ?
export function tirageMesures() { const k = pick(SCENE_PRODUITS); return { k, bonnes: ['gants', 'hotte', 'source'].filter(m => exig(k)[m]) }; }
export function diagMesures(d, rep) {
  const ok = d.bonnes.length === rep.length && d.bonnes.every(x => rep.includes(x));
  const lignes = ['gants', 'hotte', 'source'].map(m => `${NOM_MESURE[m]} : ${exig(d.k)[m] ? 'oui' : 'non'}, ${raisonMesure(d.k, m)}`);
  return { ok, msg: (ok ? 'Oui. ' : 'Pas tout à fait. ') + lignes.join(' ; ') + '.' };
}
export const MESURES = [['gants', 'Porter des gants'], ['hotte', 'Travailler sous la hotte, fenêtre baissée'], ['source', 'Éloigner toute source de chaleur ou de flamme']];
export { melange, PICTOS, HTXT, PTXT };
