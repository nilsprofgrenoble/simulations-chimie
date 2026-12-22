// Adresses propres des simulations : /sim/2-titrage-direct/
// Module pur (aucune dépendance au navigateur) : utilisé par l'application (App.jsx), par la génération des pages statiques au build
// (vite.config.js) et par le test src/slugs.test.mjs. Le numéro de la simulation fait foi ; le texte qui le suit n'est là que pour
// le référencement et la lecture : une simulation renommée garde son numéro, donc son adresse reste valable (elle est réécrite vers le nouveau texte).

import { SIMS_BROUILLON } from './brouillons.js';
import { SIMS_NIVEAUX_BROUILLON } from './niveauxBrouillon.js';

// Simulations SANS adresse propre : elles restent sur « ?sim=N » (pages de compte, du professeur, ou qui ne montrent rien sans paramètre).
// 39 Mon compte, 40 Suivi professeur, 82 Page d'un chapitre (&chap=…), 103 Mes fiches. Toutes sont en « noindex ».
// 600 « Par thème » : a une adresse propre depuis son ouverture à tous (21 déc.), donc une page statique, une ligne du plan du site et pas de « noindex ».
// 113 : jeu Percutaféine (accès par code ou lien direct, voir src/simulations/jeuxVisibles.js) ; jeux et outils en préparation : voir src/brouillons.js.
// 352 : « Rejoindre une séance » des questions en direct, servie à l'adresse courte /direct/ (page statique copiée au build, voir vite.config.js).
export const ID_REJOINDRE_DIRECT = 352;
export const SANS_ADRESSE_PROPRE = new Set([39, 40, 82, 103, 113, 349, 357, 358, 359, 400, 402, 403, ID_REJOINDRE_DIRECT, ...SIMS_BROUILLON, ...SIMS_NIVEAUX_BROUILLON]);   // niveaux en préparation : ni page statique ni plan du site

export const aAdressePropre = id => Number.isInteger(id) && id > 0 && !SANS_ADRESSE_PROPRE.has(id);

const LONGUEUR_MAX = 60;

// « Régulation TOR, P et PI » → « regulation-tor-p-et-pi » (accents retirés, apostrophes et ponctuation en tirets, coupé à un mot entier)
export function slugDeLabel(label) {
  const s = String(label || '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')      // é → e ; ¹³C → 13C ; ₂ → 2
    .replace(/œ/gi, 'oe').replace(/æ/gi, 'ae')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (s.length <= LONGUEUR_MAX) return s;
  const coupe = s.slice(0, LONGUEUR_MAX + 1);
  const p = coupe.lastIndexOf('-');
  return (p > 20 ? coupe.slice(0, p) : s.slice(0, LONGUEUR_MAX)).replace(/-+$/, '');
}

export const slugSimulation = (id, label) => {
  const t = slugDeLabel(label);
  return t ? `${id}-${t}` : String(id);
};

// Chemin d'une simulation, base comprise : « /sim/2-titrage-direct/ »
export const cheminSimulation = (id, label, base = '/') => `${base}sim/${slugSimulation(id, label)}/`;

// Pages de chapitre : /chapitre/1g-titrages/ (et /chapitre/ pour la liste de tous les chapitres). Elles affichent la page 82 ; « ?sim=82&chap=… » reste accepté.
export const cheminChapitres = (base = '/') => `${base}chapitre/`;
export const cheminChapitre = (id, base = '/') => `${base}chapitre/${id}/`;
const CHEMIN_CHAPITRE = /^chapitre(?:\/([a-z0-9-]+))?\/?$/;

// Identifiant du chapitre affiché : « ?chap=… » d'abord, sinon l'adresse propre ; null sinon
export function chapDeLUrl(loc = (typeof window !== 'undefined' ? window.location : null), base = import.meta.env?.BASE_URL ?? '/') {
  if (!loc) return null;
  try {
    const q = new URLSearchParams(loc.search).get('chap');
    if (q) return q;
    const chemin = String(loc.pathname || '');
    return (chemin.startsWith(base) && chemin.slice(base.length).match(CHEMIN_CHAPITRE)?.[1]) || null;
  } catch { return null; }
}

// Numéro de simulation lu dans un chemin : « /sim/2-titrage-direct/ », « /sim/2/ » ou « /sim/2-n-importe-quoi » → 2 ; sinon null
export function idDepuisChemin(chemin, base = '/') {
  const reste = String(chemin || '');
  if (!reste.startsWith(base)) return null;
  if (/^direct\/?$/.test(reste.slice(base.length))) return ID_REJOINDRE_DIRECT;
  if (CHEMIN_CHAPITRE.test(reste.slice(base.length))) return 82;
  const m = reste.slice(base.length).match(/^sim\/(\d+)(?:-[^/]*)?\/?$/);
  return m ? Number(m[1]) : null;
}

// Numéro de la simulation affichée, lu dans l'adresse du navigateur : « ?sim=N » d'abord (anciennes adresses, QR codes, cadres de récolte),
// sinon l'adresse propre. NaN si aucune (comme l'ancien parseInt(…get('sim')) que cette fonction remplace).
export function simDeLUrl(loc = (typeof window !== 'undefined' ? window.location : null), base = import.meta.env?.BASE_URL ?? '/') {
  if (!loc) return NaN;
  try {
    const q = parseInt(new URLSearchParams(loc.search).get('sim'));
    if (Number.isFinite(q)) return q;
    const c = idDepuisChemin(loc.pathname, base);
    return c === null ? NaN : c;
  } catch { return NaN; }
}
