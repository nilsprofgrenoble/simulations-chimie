// ═══════════════════════════════════════════════════════════════════════════
//  PRÉPARATION D'UN CONTRÔLE EN TROIS PARCOURS : logique pure (sans React ni réseau). Testé par parcoursDS.test.mjs.
//  C'est un devoir ordinaire (table « devoirs », aucune colonne en plus) : le parcours de chaque exercice est écrit en suffixe de sa clé,
//  « 34:paroi.0:par-ab » = parcours A et B ; « r » = exercice repère (sert à conseiller un parcours). Les simulations (« sim:45 ») sont
//  des révisions facultatives : elles ne comptent pas. « -q3.5 » après les lettres = l’exercice prépare les questions 3 et 5 du contrôle. Le suffixe n'est jamais enregistré dans les réussites (voir cleBase, devoirs.js).
//  Règles (validées par Nils le 24/12/2026) :
//   • personne n'est enfermé : les trois parcours sont toujours ouverts ; le site en CONSEILLE un ;
//   • conseil d'après les repères, une fois tous essayés : tous réussis → C ; tous sauf un → B ; sinon A.
//     « Réussi » pour un repère = réussi sans avoir affiché la correction ;
//   • quand il reste au plus UN exercice non réussi dans un parcours, on passe au suivant (A → B → C) ;
//   • l'objectif est le parcours C : le devoir n'est « terminé » que lorsqu'il est entièrement réussi.
// ═══════════════════════════════════════════════════════════════════════════
import { difficulteEleve } from './reprise.js';
export const RE_PARCOURS = /:par-([abcr]+)(?:-q([0-9]+(?:\.[0-9]+)*))?$/;
export const PARCOURS = [['a', 'A : les bases'], ['b', 'B : le cœur du contrôle'], ['c', 'C : aller plus loin']];
export const NOM_PARCOURS = Object.fromEntries(PARCOURS);
export const AVERTISSEMENT = 'Avant de commencer : prends une feuille de brouillon et un stylo. Lire un énoncé sur un ordinateur ou un téléphone ne remplace pas la feuille. Écris les étapes de ton raisonnement (données, relation, calcul avec les unités, conclusion), puis seulement saisis ta réponse finale à l’écran. Au contrôle, tu rédigeras sur ta copie.';

export const marques = cle => (RE_PARCOURS.exec(String(cle || '')) || [])[1] || '';
export const sansParcours = cle => String(cle || '').replace(RE_PARCOURS, '');
export const estParcours = devoir => (devoir?.cles || []).some(c => marques(c));
export const questionsDeCle = cle => ((RE_PARCOURS.exec(String(cle || '')) || [])[2] || '').split('.').filter(Boolean).map(Number);
const estSim = c => String(c).startsWith('sim:');
const MAX_Q_PAR_EXO = 6;
export const clesDe = (devoir, m) => (devoir.cles || []).filter(c => marques(c).includes(m));

const LIGNES = [['a', /^(?:parcours\s*)?a\b/i], ['b', /^(?:parcours\s*)?b\b/i], ['c', /^(?:parcours\s*)?c\b/i], ['r', /^rep[eè]res?\b/i], ['s', /^(?:pour\s+)?revoir\b|^simulations?\b/i], ['q', /^(?:question|q)\s*(\d{1,2})$/i]];

// Texte collé par le professeur, une ligne par rubrique : « A : SAPP107, SAPP89 » / « Repères : … » / « Revoir : SIM429 ».
// codes : { CODE: clé de l’exercice } (la clé enregistrée dans les réussites). Les lignes « Question 3 : REA16, VAL98 » relient
// des exercices des parcours aux questions du contrôle. Retourne { cles, nb: { a, b, c, r, s, q }, erreurs }.
export function lireSaisie(texte, codes, max = 40) {
  const m = new Map(), listes = { a: [], b: [], c: [], r: [] }, revoir = [], erreurs = [], nb = { a: 0, b: 0, c: 0, r: 0, s: 0, q: 0 }, questions = new Map();
  for (const ligne of String(texte || '').split('\n').map(l => l.trim()).filter(Boolean)) {
    const i = ligne.indexOf(':'), tete = ligne.slice(0, Math.max(i, 0)).trim();
    const rubrique = i < 0 ? null : (LIGNES.find(([, re]) => re.test(tete)) || [])[0];
    const q = rubrique === 'q' ? Number(/\d+/.exec(tete)[0]) : 0;
    if (!rubrique) { erreurs.push(`Ligne non comprise : « ${ligne.slice(0, 40)} » (commencez par A :, B :, C :, Repères : ou Revoir :).`); continue; }
    for (const brut of ligne.slice(i + 1).split(/[,;\s]+/).filter(Boolean)) {
      const code = brut.toUpperCase().replace(/[.]+$/, ''), sim = /^SIM(\d{1,3})$/.exec(code);
      if (rubrique === 's') { if (!sim) erreurs.push(`« Revoir » ne prend que des simulations (SIM…) : ${brut}.`); else if (!revoir.includes(`sim:${sim[1]}`)) revoir.push(`sim:${sim[1]}`); continue; }
      const cle = Object.hasOwn(codes, code) ? codes[code] : null;
      if (!cle) { erreurs.push(sim ? `${code} : mettez les simulations sur la ligne « Revoir ».` : `Code inconnu : ${brut}.`); continue; }
      if (rubrique === 'q') { questions.set(cle, (questions.get(cle) || new Set()).add(q)); continue; }
      if (!m.has(cle)) m.set(cle, new Set());
      if (!m.get(cle).has(rubrique)) listes[rubrique].push(cle);
      m.get(cle).add(rubrique);
    }
  }
  const suite = cle => { const q = [...(questions.get(cle) || [])].sort((x, y) => x - y).slice(0, MAX_Q_PAR_EXO); return q.length ? `-q${q.join('.')}` : ''; };
  // ordre de la liste enregistrée : les parcours fusionnés, pour que chacun garde l’ordre saisi (les séances le suivent)
  const ordre = [];
  for (const l of 'abcr') {   // les nouveaux se glissent près de leurs voisins déjà placés ; sans voisin commun, à la suite
    let pos = -1, attente = [];
    for (const cle of listes[l]) {
      const i = ordre.indexOf(cle);
      if (i < 0) attente.push(cle);
      else if (i > pos) { ordre.splice(i, 0, ...attente); pos = i + attente.length; attente = []; }
    }
    ordre.splice(pos < 0 ? ordre.length : pos + 1, 0, ...attente);
  }
  const cles = ordre.map(cle => { const s = m.get(cle);
    const base = `${cle}:par-${'abcr'.split('').filter(l => s.has(l)).join('')}`;
    let q = suite(cle);
    while (q && (base + q).replace(/^[0-9]+:/, '').length > 70) q = q.includes('.') ? q.slice(0, q.lastIndexOf('.')) : '';   // limite du serveur (supabase/06)
    return base + q;
  });
  nb.q = new Set(cles.flatMap(questionsDeCle)).size;
  for (const l of 'abcr') nb[l] = cles.filter(c => marques(c).includes(l)).length;
  nb.s = revoir.length;
  cles.push(...revoir);
  for (const [l, nom] of PARCOURS) if (!nb[l] && texte.trim()) erreurs.push(`Le parcours ${nom} est vide.`);
  if (cles.length > max) erreurs.push(`${cles.length} éléments différents : ${max} au maximum.`);
  return { cles, nb, erreurs };
}

const t = x => new Date(x).getTime();
// Où en est un élève : lignes = ses séances (table « activites »)
export function etatParcours(devoir, lignes) {
  const apres = depuisCreation(devoir, lignes);
  const de = cle => apres.filter(l => l.cle === sansParcours(cle));
  const fait = cle => de(cle).some(l => l.reussi);
  const listes = {};
  for (const [p] of PARCOURS) listes[p] = clesDe(devoir, p).map(cle => ({ cle, fait: fait(cle) }));
  const reperes = clesDe(devoir, 'r').map(cle => {
    const L = de(cle);
    return { cle, fait: L.some(l => l.reussi), essaye: L.some(l => l.reussi || l.essais > 0 || l.corrections_vues > 0), sansAide: L.some(l => l.reussi && !l.corrections_vues) };
  });
  let conseille = null;
  if (reperes.length && reperes.every(r => r.essaye)) {
    const rates = reperes.filter(r => !r.sansAide).length;
    conseille = rates === 0 ? 'c' : rates === 1 ? 'b' : 'a';
  }
  const reste = p => listes[p].filter(x => !x.fait).length;
  let courant = conseille || 'a';
  if (courant === 'a' && reste('a') <= 1) courant = 'b';
  if (courant === 'b' && reste('b') <= 1) courant = 'c';
  return { listes, reperes, conseille, courant, reste, revoir: (devoir.cles || []).filter(estSim), termine: listes.c.length > 0 && reste('c') === 0 };
}
// Avant le contrôle : les exercices du devoir sur lesquels les élèves butent le plus (depuis la création du devoir).
// « En difficulté » : jamais réussi, réussi seulement avec la correction, ou après 3 essais ou plus (même règle que « À reprendre en classe »).
export function difficultesDevoir(devoir, eleves, lignes) {
  const depuis = t(devoir.cree_le), ids = new Set(eleves.map(e => e.user_id));
  const apres = (lignes || []).filter(l => ids.has(l.user_id) && t(l.maj || l.debut) >= depuis);
  const res = [];
  for (const cle of (devoir.cles || []).filter(c => !estSim(c)).map(sansParcours)) {
    const ligne = { cle, travailles: 0, bloque: [], correction: [], essais: [] };
    for (const el of eleves) {
      const seances = apres.filter(l => l.user_id === el.user_id && l.cle === cle && (l.reussi || l.essais > 0 || l.corrections_vues > 0));
      if (!seances.length) continue;
      ligne.travailles += 1;
      const d = difficulteEleve(seances);
      if (d) ligne[d].push(el.identifiant);
    }
    ligne.nb = ligne.bloque.length + ligne.correction.length + ligne.essais.length;
    if (ligne.nb) res.push(ligne);
  }
  return res.sort((x, y) => y.nb - x.nb || y.nb / y.travailles - x.nb / x.travailles || y.bloque.length - x.bloque.length);
}
// ── Aider à s’entraîner : jauge des questions, séances, refaire sans la correction, DS blanc ──
// Un « pas à pas » déjà réussi n’est pas réenregistré (on n’envoie que les étoiles gagnées en plus) : il compte quelle que soit sa date.
const depuisCreation = (devoir, lignes) => (lignes || []).filter(l => String(l.cle).startsWith('0:aide.') || t(l.maj || l.debut) >= t(devoir.cree_le));
const net = l => l.reussi && !l.corrections_vues;   // réussi sans avoir affiché la correction
const exosDe = devoir => (devoir.cles || []).filter(c => !estSim(c));

export function questionsDevoir(devoir) {
  const m = new Map();
  for (const c of exosDe(devoir)) for (const q of questionsDeCle(c)) m.set(q, [...(m.get(q) || []), sansParcours(c)]);
  return [...m].sort((x, y) => x[0] - y[0]).map(([q, cles]) => ({ q, cles }));
}
// Une question est « préparée » dès qu’un de ses exercices est réussi sans la correction.
export function preparation(devoir, lignes) {
  const ok = new Set(depuisCreation(devoir, lignes).filter(net).map(l => l.cle));
  const q = questionsDevoir(devoir), faites = q.filter(x => x.cles.some(c => ok.has(c))).map(x => x.q);
  return { total: q.length, faites, reste: q.map(x => x.q).filter(n => !faites.includes(n)) };
}
// La liste d’un parcours découpée en quatre séances au plus, prévues 7, 5, 3 et 1 jours avant la date limite.
export function seances(liste, echeance) {
  const n = liste.length, nb = Math.min(4, Math.ceil(n / 4)), res = [];
  let i = 0;
  for (let k = 0; k < nb; k++) {
    const taille = Math.floor(n / nb) + (k < n % nb ? 1 : 0), exos = liste.slice(i, i + taille);
    i += taille;
    let jour = null;
    if (echeance) { const [a, m, j] = String(echeance).slice(0, 10).split('-').map(Number); jour = new Date(a, m - 1, j - [7, 5, 3, 1][4 - nb + k]); }
    res.push({ exos, jour, finie: exos.every(x => x.fait) });
  }
  return res;
}
const jourDe = d => { const x = new Date(d); return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
export const joursAvant = (echeance, maintenant) => { const [a, m, j] = String(echeance).slice(0, 10).split('-').map(Number); return Math.round((new Date(a, m - 1, j).getTime() - jourDe(maintenant)) / 86400000); };
// Réussi, mais avec la correction ou après 3 essais : à refaire deux jours plus tard (même règle que « À reprendre en classe »).
export function aRefaire(devoir, lignes, maintenant = new Date()) {
  const apres = depuisCreation(devoir, lignes), prets = [];
  let plusTard = 0;
  for (const cle of exosDe(devoir).map(sansParcours)) {
    const L = apres.filter(l => l.cle === cle);
    if (!L.some(l => l.reussi)) continue;
    const d = difficulteEleve(L);
    if (d !== 'correction' && d !== 'essais') continue;
    const dernier = Math.max(...L.map(l => t(l.maj || l.debut)));
    if ((jourDe(maintenant) - jourDe(dernier)) / 86400000 >= 2) prets.push(cle); else plusTard += 1;
  }
  return { prets, plusTard };
}
// DS blanc : six exercices au plus, d’abord un par question pas encore préparée, puis répartis sur le reste.
const etale = (l, n) => (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor(i * l.length / n)]));
export function choisirRepetition(devoir, lignes, liste, n = 6) {
  const q = questionsDevoir(devoir);
  if (!q.length) return etale(liste.map(x => sansParcours(x.cle)), n);
  const dansListe = new Set(liste.map(x => sansParcours(x.cle))), { reste } = preparation(devoir, lignes);
  const exo = x => x.cles.find(c => dansListe.has(c)) || x.cles[0];
  const manque = [...new Set(etale(q.filter(x => reste.includes(x.q)), n).map(exo))];
  const autres = [...new Set(q.filter(x => !reste.includes(x.q)).map(exo))].filter(c => !manque.includes(c));
  return [...manque, ...etale(autres, n - manque.length)];
}
export const reussisDepuis = (cles, lignes, debut) => cles.map(cle => ({ cle, fait: (lignes || []).some(l => l.cle === sansParcours(cle) && net(l) && t(l.maj || l.debut) >= debut) }));
export const compte = liste => `${liste.filter(x => x.fait).length}/${liste.length}`;
