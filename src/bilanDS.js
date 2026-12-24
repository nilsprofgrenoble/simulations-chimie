// « Après le DS : la préparation a-t-elle servi ? » Logique pure (ni React ni réseau) : tout se passe dans le navigateur du professeur.
// Entrées : le fichier « Exporter pour la Paillasse » de Trajectoire (noms d'élèves, réussite par question en %), la correspondance
// « Question 11 : SAPP1176 » saisie par le professeur, le carnet de prénoms et les séances des élèves.
// Limite à garder en tête : avec une seule classe, c'est un indice et pas une preuve (les bons élèves s'entraînent souvent plus).
import { sansParcours, etatParcours, compte, PARCOURS } from './parcoursDS.js';

export const MIN_GROUPE = 3;

const simple = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const nombre = x => { const s = String(x ?? '').trim().replace(',', '.'); return s === '' || !isFinite(Number(s)) ? null : Number(s); };
export const numQuestion = x => simple(x).replace(/^(questions?|q)\s*(?=\d)/, '').replace(/[\s.)]+/g, '');

function champs(ligne) {
  const res = [];
  let c = '', g = false;
  for (let i = 0; i < ligne.length; i++) {
    const x = ligne[i];
    if (g) { if (x === '"' && ligne[i + 1] === '"') { c += '"'; i++; } else if (x === '"') g = false; else c += x; }
    else if (x === '"') g = true;
    else if (x === ';') { res.push(c); c = ''; }
    else c += x;
  }
  res.push(c);
  return res;
}

// Fichier de Trajectoire → { date, questions: [numéro], eleves: [{ nom, note, habituel, taux: { numéro: % } }] } ou { erreur }
export function lireExport(texte) {
  const lignes = String(texte || '').replace(/^\ufeff/, '').split(/\r?\n/).filter(l => l.trim());
  const tete = champs(lignes[0] || '').map(simple);
  if (tete[0] !== 'eleve' || tete[2] !== 'note /20') return { erreur: 'Ce fichier n’est pas celui attendu. Dans Trajectoire : Résultats, « Par devoir », puis « Exporter pour la Paillasse ».' };
  const questions = champs(lignes[0]).slice(4).map(numQuestion);
  let date = '';
  const eleves = lignes.slice(1).map(l => {
    const v = champs(l);
    date ||= v[1] || '';
    const taux = {};
    questions.forEach((q, i) => { const t = nombre(v[4 + i]); if (t != null) taux[q] = t; });
    return { nom: v[0].trim(), note: nombre(v[2]), habituel: nombre(v[3]), taux };
  }).filter(e => e.nom && e.note != null);
  return eleves.length ? { date, questions, eleves } : { erreur: 'Aucun élève noté dans ce fichier.' };
}

// Lignes « Question 11 : SAPP1176, ANA2097 » (ou « Q11 : … ») → { corr: [{ q, codes, cles }], erreurs }
export function lireCorrespondance(texte, codes) {
  const corr = [], erreurs = [];
  for (const ligne of String(texte || '').split('\n').map(l => l.trim()).filter(Boolean)) {
    const i = ligne.indexOf(':');
    const q = i > 0 ? numQuestion(ligne.slice(0, i)) : '';
    if (!q) { erreurs.push(`Ligne non comprise : « ${ligne.slice(0, 40)} » (écrivez par exemple « Question 11 : SAPP1176 »).`); continue; }
    const trouves = [];
    for (const brut of ligne.slice(i + 1).split(/[,;\s]+/).filter(Boolean)) {
      const code = brut.toUpperCase().replace(/[.]+$/, '');
      if (Object.hasOwn(codes, code)) trouves.push(code); else erreurs.push(`Code inconnu : ${brut}.`);
    }
    if (trouves.length) corr.push({ q, codes: trouves, cles: trouves.map(c => sansParcours(codes[c])) });
  }
  return { corr, erreurs };
}

// Relie chaque nom de Trajectoire à un identifiant : tous les mots du prénom noté au carnet se retrouvent dans le nom
// (une initiale « Camille D » suffit). Un seul candidat → automatique ; sinon le professeur choisit. « manuels » l'emporte.
export function relierNoms(noms, identifiants, carnet = {}, manuels = {}) {
  const mots = x => simple(x).split(/[^a-z0-9]+/).filter(Boolean);
  const candidats = nom => {
    const m = mots(nom);
    return identifiants.filter(id => {
      if (simple(id) === simple(nom)) return true;
      const c = mots(carnet[String(id).toLowerCase()]);
      return c.length > 0 && c.every(x => (x.length === 1 ? m.some(y => y.startsWith(x)) : m.includes(x)));
    });
  };
  const auto = new Map(noms.map(n => [n, candidats(n)]));
  const res = {};
  for (const nom of noms) {
    if (Object.hasOwn(manuels, nom)) { res[nom] = identifiants.includes(manuels[nom]) ? manuels[nom] : ''; continue; }
    const c = auto.get(nom);
    // unique dans les deux sens : un identifiant revendiqué par deux noms reste à confirmer
    res[nom] = c.length === 1 && noms.filter(n => !Object.hasOwn(manuels, n) && auto.get(n).includes(c[0])).length === 1 ? c[0] : '';
  }
  return res;
}

const moyenne = l => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : null);

// eleves : comptes de la classe visés par le devoir ; lien : { nom: identifiant }.
// Seul compte ce qui a été fait entre la création du devoir et le jour du DS (ou tout, si le fichier n'a pas de date).
export function bilan(devoir, eleves, lignes, donnees, corr, lien) {
  const debut = new Date(devoir.cree_le).getTime();
  const jour = /^\d{4}-\d{2}-\d{2}$/.test(donnees.date) ? new Date(`${donnees.date}T00:00:00`).getTime() : NaN;
  const fin = isFinite(jour) ? jour + 86400000 : Infinity;
  const avant = (lignes || []).filter(l => { const t = new Date(l.debut || l.maj).getTime(); return t >= debut && t < fin; });
  const uid = new Map(eleves.map(e => [e.identifiant, e.user_id]));
  const relies = donnees.eleves.filter(e => uid.has(lien[e.nom])).map(e => {
    const siennes = avant.filter(l => l.user_id === uid.get(lien[e.nom]));
    const etat = etatParcours(devoir, siennes.map(l => ({ ...l, maj: l.maj || l.debut })));
    const reussis = new Set(siennes.filter(l => l.reussi).map(l => l.cle));
    return { ...e, identifiant: lien[e.nom], reussis,
      parcours: PARCOURS.map(([p]) => `${p.toUpperCase()} ${compte(etat.listes[p])}`).join(' · '),
      ecart: e.habituel == null ? null : e.note - e.habituel };
  });
  const questions = corr.map(({ q, codes, cles }) => {
    const notes = relies.filter(e => e.taux[q] != null);
    const faits = notes.filter(e => cles.some(c => e.reussis.has(c))), sans = notes.filter(e => !cles.some(c => e.reussis.has(c)));
    const classe = moyenne(donnees.eleves.map(e => e.taux[q]).filter(x => x != null));
    const g = l => ({ n: l.length, taux: moyenne(l.map(e => e.taux[q])) });
    const f = g(faits), s = g(sans);
    return { q, codes, classe, faits: f, sans: s, connue: donnees.questions.includes(q),
      comparable: f.n >= MIN_GROUPE && s.n >= MIN_GROUPE,
      aAmeliorer: f.n >= MIN_GROUPE && f.taux < 50 };
  });
  return { relies: relies.sort((a, b) => a.nom.localeCompare(b.nom, 'fr')), questions };
}
