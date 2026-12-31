// ═══════════════════════════════════════════════════════════════════════════
//  PARCOURS PAR COMPÉTENCE : fonctions communes (sans React) à tous les ateliers de remédiation (REA, VAL, puis ANA et S'APP).
//  Un « item » = { id, cle, type, titre, detail, niveaux: ['1G'], chapitres: ['1g-champ'], dif? }.
//  Un « type » = { id, nom, but, filtre?: 'niveau', difficulte?: { 1: libellé, … } }.
//  Source des niveaux et des chapitres : src/chapitres.js (champ « domaine » de chaque exercice ou famille d'exercices).
// ═══════════════════════════════════════════════════════════════════════════
import { CHAPITRES, NIVEAUX_CHAPITRES } from './chapitres.js';
import { sousThemesDe, dansSousTheme } from './sousThemes.js';

// Niveaux et chapitres d'un domaine du programme : { niveaux, chapitres }
// cle (facultative) : clé de progression de l'exercice ; elle permet d'appliquer les champs « hors » et « ajouts » des chapitres (voir chapitres.js)
const cleDans = (cle, liste) => !!cle && (liste || []).some(r => cle === r || cle.startsWith(`${r}.`));
export function rattachement(domaine, cle) {
  const chs = CHAPITRES.filter(c => (domaine && c.domaines.includes(domaine) && !cleDans(cle, c.hors)) || cleDans(cle, c.ajouts));
  return { niveaux: [...new Set(chs.map(c => c.niveau))], chapitres: chs.map(c => c.id) };
}

// Enseignements d'un niveau, quand le niveau en compte plusieurs (TSTL : PCM et les trois parties de SPCL). Clé = valeur du paramètre d'adresse « ens ».
export const ENSEIGNEMENTS = {
  TSTL: [
    { key: 'pcm', label: 'PCM', rubrique: 'PCM' },
    { key: 'sp', label: 'SPCL · Systèmes et procédés', rubrique: 'SPCL · Systèmes et procédés' },
    { key: 'ondes', label: 'SPCL · Ondes', rubrique: 'SPCL · Ondes' },
    { key: 'cdd', label: 'SPCL · Chimie et développement durable', rubrique: 'SPCL · Chimie et développement durable' },
  ],
};
// Clé de l'enseignement d'un chapitre ('' si son niveau n'en distingue pas)
export const enseignementDe = chap => (ENSEIGNEMENTS[chap?.niveau] || []).find(e => e.rubrique === chap.rubrique)?.key || '';
// Chapitres d'un niveau, limités à un enseignement s'il est donné
export const chapitresDe = (niv, ens) => CHAPITRES.filter(c => c.niveau === niv && (!ens || enseignementDe(c) === ens));
// Nom d'un chapitre sans son émoji de tête (certains appareils les affichent comme des cases vides)
export const nomChapitre = c => c.label.replace(/^[^\p{L}\p{N}]+/u, '');

export const itemsDuType = (items, type) => items.filter(i => i.type === type);
export const niveauxDuType = (items, type) => NIVEAUX_CHAPITRES.map(n => ({ ...n, n: itemsDuType(items, type).filter(i => i.niveaux.includes(n.key)).length })).filter(n => n.n > 0);
// Chapitres d'un niveau qui contiennent des exercices du type, dans l'ordre du programme : [{ chap, n }]
export const chapitresDuNiveauType = (items, type, niv, ens) => chapitresDe(niv, ens)
  .map(c => ({ chap: c, n: itemsDuType(items, type).filter(i => i.chapitres.includes(c.id)).length })).filter(x => x.n > 0);
// Exercices d'une sélection { type, niv, ch, dif } (tout niveau si niv vide, tout chapitre si ch vide, toute difficulté si dif vide)
export function filtrer(items, { type, niv, ens, ch, st, dif }) {
  const sousTheme = ch && st ? sousThemesDe(ch).find(x => x.id === st) : null;   // sous-thème d'un chapitre (une capacité du programme)
  const chs = niv && ens ? chapitresDe(niv, ens).map(c => c.id) : null;   // chapitres de l'enseignement choisi
  return itemsDuType(items, type).filter(i => (!niv || i.niveaux.includes(niv)) && (!chs || i.chapitres.some(c => chs.includes(c)))
    && (!ch || i.chapitres.includes(ch)) && (!sousTheme || dansSousTheme(i.cle, sousTheme)) && (!dif || String(i.dif) === String(dif)));
}
// Enseignements d'un niveau qui contiennent des exercices du type : [{ ...enseignement, n }]
export const enseignementsDuNiveauType = (items, type, niv) => (ENSEIGNEMENTS[niv] || [])
  .map(e => ({ ...e, n: filtrer(items, { type, niv, ens: e.key }).length })).filter(e => e.n > 0);
// Difficultés présentes dans les exercices d'une sélection (sans tenir compte de la difficulté déjà choisie) : [{ dif, n }]
export function difficultesDuType(items, sel, type) {
  const base = filtrer(items, { type: sel.type, niv: sel.niv, ens: sel.ens, ch: sel.ch, st: sel.st });
  return Object.keys(type.difficulte || {}).map(d => ({ dif: d, n: base.filter(i => String(i.dif) === d).length }));
}

// Menu déroulant d'un type (ex. « Convertir des unités ») : arbre de nœuds { id, nom, ex?, sous? } ; les feuilles regroupent les exercices dont le champ « theme » vaut leur id.
export const noeudsMenu = menu => (menu || []).flatMap(n => [n, ...noeudsMenu(n.sous)]);
export const feuillesMenu = n => (n.sous && n.sous.length ? n.sous.flatMap(feuillesMenu) : [n]);
// Chemin de la racine au nœud : [nœud de premier niveau, …, nœud]
export function cheminMenu(menu, id) {
  for (const n of menu || []) {
    if (n.id === id) return [n];
    const c = cheminMenu(n.sous, id);
    if (c.length) return [n, ...c];
  }
  return [];
}
// Exercices d'un nœud du menu (tous ceux de ses feuilles)
export const itemsDuNoeud = (items, type, menu, id) => {
  const n = noeudsMenu(menu).find(x => x.id === id);
  const ids = n ? feuillesMenu(n).map(f => f.id) : [];
  return itemsDuType(items, type).filter(i => ids.includes(i.theme));
};

// Sélection valide : un type connu, un chapitre qui existe et qui appartient au niveau choisi, une difficulté connue.
// Une arrivée directe sur un exercice (lien, devoir, page d'un chapitre) reconstitue le fil d'Ariane.
export function sanitiser(s, items, types) {
  const type = types.some(t => t.id === s.type) ? s.type : '';
  const def = types.find(t => t.id === type);
  const ch = CHAPITRES.find(c => c.id === s.ch);
  const niv = def && def.filtre ? s.niv : '';
  const ensOk = niv && (ENSEIGNEMENTS[niv] || []).some(e => e.key === s.ens) ? s.ens : '';
  const chOk = ch && niv && ch.niveau === niv && (!ensOk || enseignementDe(ch) === ensOk) ? ch.id : '';
  const st = chOk && (s.st === 'tous' || sousThemesDe(chOk).some(x => x.id === s.st)) ? s.st : '';
  const stMenu = def && def.menu && noeudsMenu(def.menu).some(n => n.id === s.st) ? s.st : '';   // rubrique du menu déroulant (types sans niveau)
  const dif = def && def.difficulte && def.difficulte[s.dif] ? String(s.dif) : '';
  const it = items.find(i => i.id === s.ex);
  if (it) {
    const filtre = types.find(t => t.id === it.type).filtre;
    // Sans chapitre demandé (code, lien direct) : le chapitre d'origine de l'exercice, pas un chapitre d'un autre niveau qui l'emprunte (« ajouts »),
    // sinon « exercice suivant » part sur le programme de ce niveau.
    const cand = CHAPITRES.filter(x => it.chapitres.includes(x.id));
    const c = cand.find(x => x.id === s.ch) || cand.find(x => !cleDans(it.cle, x.ajouts)) || cand[0];
    const defIt = types.find(t => t.id === it.type);
    return { type: it.type, niv: filtre && c ? c.niveau : '', ens: filtre && c ? enseignementDe(c) : '', ch: filtre && c ? c.id : '', st: defIt.menu && noeudsMenu(defIt.menu).some(n => n.id === it.theme) ? it.theme : '', dif: '', ex: it.id };
  }
  return { type, niv, ens: ensOk, ch: chOk, st: st || stMenu, dif, ex: '' };
}

// Niveau et enseignement choisis dans « Je m'entraîne » (mémorisés sur l'appareil) : les parcours par compétence les reprennent, l'élève n'a plus à les redonner
export function contexteMemorise() {
  const lire = k => { try { const v = JSON.parse(window.localStorage.getItem(k)); return typeof v === 'string' ? v : ''; } catch { return ''; } };
  const niv = lire('entrainement-niveau-v1'), ens = lire('entrainement-ens-v1');
  return { niv: niv === 'tous' ? '' : niv, ens };
}
