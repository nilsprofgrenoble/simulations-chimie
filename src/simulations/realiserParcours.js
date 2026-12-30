// ═══════════════════════════════════════════════════════════════════════════
//  PARCOURS « REA » : les exercices de l'atelier 36 rangés par TYPE d'exercice, puis par niveau et chapitre.
//  Parcours de l'élève : REA → un type (convertir des unités, effectuer un calcul…) → (pour « effectuer un calcul ») son niveau, puis son chapitre → la liste → l'exercice.
//  Source des niveaux et des chapitres : src/chapitres.js (champ « domaine » de chaque famille d'exercices). Aucun exercice n'est modifié ici : on ne fait que les ranger et les nommer.
//  Pur (sans React) : testé par realiserParcours.test.mjs.
// ═══════════════════════════════════════════════════════════════════════════
import { CHAPITRES, domaineCache } from '../chapitres.js';
import { cleDans } from '../chapitre.js';

// Menu de l'écran « Convertir des unités » : l'élève choisit dans un menu déroulant le type de conversion, puis (pour les grandeurs composées) la grandeur.
// Chaque feuille (sans « sous ») regroupe les exercices dont le champ « theme » porte son identifiant (voir AtelierRealiserBanque.jsx).
export const MENU_UNITES = [
  { id: 'simple', nom: 'Changement d’unité simple', ex: 'min → s, cm → m, kPa → Pa' },
  { id: 'puissances', nom: 'Unités au carré ou au cube', ex: 'cm² → m², L → m³' },
  { id: 'prefixes', nom: 'Préfixes et puissances de 10', ex: 'k, m, µ, n…' },
  { id: 'grandeurs', nom: 'Grandeurs composées', ex: 'L/h, g/mL…', sous: [
    { id: 'debit-vol', nom: 'Débits volumiques', ex: 'L/h → m³/s' },
    { id: 'debit-mass', nom: 'Débits massiques', ex: 'kg/h → kg/s' },
    { id: 'masse-vol', nom: 'Masse volumique, concentration', ex: 'g/mL → kg/m³' },
    { id: 'vitesse', nom: 'Vitesses', ex: 'km/h → m/s' },
    { id: 'energie', nom: 'Capacité thermique, puissance', ex: 'kJ/min → W' },
    { id: 'hasard', nom: 'Une conversion tirée au hasard', ex: '' },
  ] },
  { id: 'cache', nom: 'Conversions cachées dans un calcul de chapitre', ex: 'fluides, thermique…', parChapitre: true },
];

// Les types, dans l'ordre conseillé. « filtre: niveau » : le type contient beaucoup d'exercices rattachés à un chapitre du programme.
export const TYPES_REA = [
  { id: 'unites', nom: 'Convertir des unités', but: 'Choisis le type de conversion que tu veux travailler (L/h en m³/s, cm en m, préfixes…), puis ton exercice.', menu: MENU_UNITES },
  { id: 'chiffres', nom: 'Chiffres significatifs et arrondi', but: 'Combien de chiffres garder dans un résultat, et comment arrondir.' },
  { id: 'calculatrice', nom: 'Utiliser la calculatrice', but: 'Saisir une expression, utiliser log, exp et racine.' },
  { id: 'isoler', nom: 'Isoler une grandeur', but: 'Transformer une formule pour calculer la grandeur cherchée : choisis ton niveau puis ton chapitre.', filtre: 'niveau' },
  { id: 'calcul', nom: 'Effectuer un calcul', but: 'Appliquer les formules d’un chapitre : à choisir par niveau puis par chapitre.', filtre: 'niveau' },
  { id: 'vecteurs', nom: 'Calculer avec des vecteurs', but: 'Sommes et différences de vecteurs (forces, vitesses).' },
  { id: 'courbe', nom: 'Tracer une courbe', but: 'Placer les points d’un tableau et tracer la courbe.' },
];

// Types qui ne se déduisent pas du champ « domaine » : (« Vitesses » a un chapitre mais c'est d'abord une conversion)
const TYPE_PAR_ID = {
  simple: 'unites', prefixes: 'unites', puissances: 'unites', composees: 'unites', mixte: 'unites', 'cache-statique': 'unites', 'cache-thermique': 'unites', vitesses: 'unites',
  cs: 'chiffres', fonctions: 'calculatrice', calculatrice: 'calculatrice', isoler: 'isoler',
  'vecteur-somme': 'vecteurs', 'vecteur-difference': 'vecteurs', 'trace-courbe': 'courbe',
};
const plie = id => id.startsWith('plie-');   // « la formule qui se plie » d'un chapitre (src/formuleExos.js)
export const typeDe = f => TYPE_PAR_ID[f.id] || (plie(f.id) ? 'isoler' : f.id.startsWith('conv-') ? 'unites' : 'calcul');

// « Titrage direct du diiode : équivalence, concentration (1re spé) » → titre « Titrage direct du diiode », détail « équivalence, concentration »
const TAG_NIVEAU = /\s*\((?:2GT|1G|1re spé|TG|TSTL|terminale STL|BTS|seconde)\)\s*$/;
export function titreCourt(titre) {
  const net = titre.replace(TAG_NIVEAU, '').trim();
  const i = net.indexOf(' : ');
  return i < 0 ? { court: net, detail: '' } : { court: net.slice(0, i).trim(), detail: net.slice(i + 3).trim() };
}


// Parcours en étapes d'un chapitre : 1) isoler avec des lettres, 2) convertir, 3) calcul complet (formule d'abord, un seul calcul à la fin).
// Un exercice absent de la table (et sans « formule d’abord » dans son titre) reste dans « Pour s’entraîner encore ».
export const ETAPES = [
  { n: 1, nom: 'Isoler la grandeur', sous: 'Que des lettres, aucun nombre : on écrit la formule.' },
  { n: 2, nom: 'Convertir les unités', sous: 'Mettre chaque donnée dans l’unité du calcul.' },
  { n: 3, nom: 'Calculer : formule d’abord, chiffres à la fin', sous: 'On écrit la formule avec des lettres, on convertit, puis un seul calcul.' },
];
export const PARCOURS = {
  'isoler': [1, 'Isoler la grandeur cherchée dans une relation du chapitre : des lettres, pas de calcul.'],
  'flu-iso1': [1, 'Isoler en une étape : le produit v·S ou ρ·Qv.'],
  'flu-add1': [1, 'Défaire une addition : P_B = P_A + ΔP.'],
  'flu-iso3': [1, 'Isoler dans la relation de Bernoulli, en deux étapes.'],
  'flu-conv': [2, 'Diamètre en mm, section en m², débit en L/min.'],
  'flu-guide': [3, 'Statique des fluides : P_B = P_A + ρ·g·h.'],
  'flu-stat-conv': [3, 'Hauteur de liquide à partir d’une pression lue en bar.'],
  'flu-complet': [3, 'Vitesse à partir d’un débit en L/min et d’un diamètre en mm.'],
  'flu-bern-guide': [3, 'Bernoulli : la pression au col d’un rétrécissement.'],
  'flu-bern-num': [3, 'Bernoulli complet : débit, vitesses, puis pression.'],
  'appliquer': [3, 'Une relation du chapitre : convertir, puis calculer.'],
  'gaz-guide': [3, ''], 'rad-lambda': [3, ''], 'rad-lambda-tg': [3, ''], 'kwh-guide': [3, ''], 'conc-guide-2gt': [3, ''], 'dilution-guide-2gt': [3, ''],
  'vitesse-guide-2gt': [3, ''], 'poids-guide-2gt': [3, ''], 'etat-guide-2gt': [3, ''], 'ohm-guide-2gt': [3, ''], 'grav-guide-2gt': [3, ''],
  'flu-conv-p': [0, ''], 'flu-somme-num': [0, ''],   // doublons des étapes 2 et 3 : repliés dans « Pour s’entraîner encore »
};
export const rangParcours = id => { if (plie(id)) return -1; const i = Object.keys(PARCOURS).indexOf(id); return i < 0 ? 999 : i; };
export const etapeDe = f => { if (plie(f.id)) return { etape: 1, phrase: 'La formule qui se plie : isoler au doigt' }; const t = PARCOURS[f.id]; if (!t && typeDe(f) === 'unites') return { etape: 2, phrase: '' }; return t ? { etape: t[0], phrase: t[1] } : /formule d’abord/.test(f.titre) ? { etape: 3, phrase: '' } : { etape: 0, phrase: '' }; };

// Une entrée par famille d'exercices : { id, cle, type, titre, detail, niveaux: ['1G'], chapitres: ['1g-champ'] }
// Ordre des exercices transversaux : du plus simple au plus complexe (les exercices de chapitre gardent l'ordre de la banque, après eux)
const ORDRE_TRANSVERSAL = ['simple', 'prefixes', 'puissances', 'composees', 'vitesses', 'mixte', 'cache-statique', 'cache-thermique'];
const rang = id => { const i = ORDRE_TRANSVERSAL.indexOf(id); return i >= 0 ? i : id.startsWith('conv-') ? 100 : 1000; };
export function construireItems(familles) {
  return [...familles].filter(f => !domaineCache(f.domaine)).sort((a, b) => rang(a.id) - rang(b.id)).map(f => {
    const chs = f.chapitres ? CHAPITRES.filter(c => f.chapitres.includes(c.id)) : CHAPITRES.filter(c => (f.domaine && c.domaines.includes(f.domaine) && !cleDans(`36:${f.id}`, c.hors || [])) || cleDans(`36:${f.id}`, c.ajouts || []));   // thème du chapitre, ajout explicite, ou liste de chapitres propre à la famille (f.chapitres), ou ajout explicite (chapitres.js)
    const { court, detail } = titreCourt(f.titre);
    return { id: f.id, cle: `36:${f.id}`, type: typeDe(f), titre: court, detail, niveaux: [...new Set(chs.map(c => c.niveau))], chapitres: chs.map(c => c.id), theme: f.theme || '', ...etapeDe(f) };
  });
}

// Fonctions communes à tous les ateliers : voir parcoursCommun.js
export { itemsDuType, niveauxDuType, chapitresDuNiveauType, filtrer } from '../parcoursCommun.js';
