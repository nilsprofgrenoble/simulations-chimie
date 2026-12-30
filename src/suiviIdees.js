// Ce que la classe pense, et si cela dure : une ligne par idée, un point par date. Calculé à partir des réponses gardées sans nom
// à la fin de chaque séance (supabase/93) ; rien n'est ajouté à la base. Test : node src/suiviIdees.test.mjs
import { BILANS, CHAPITRES_BILAN, bilanBilan } from './encoreModele.js';
import { SELON, PRESENTATION, decoderSelon, bilanSelon } from './selonModele.js';

// La première idée des tests « forces » et « circuits » est celle des séries « Selon vous » : elles partagent la même ligne.
const MEME = { 'forces-0': 'force', 'circuits-0': 'courant' };
const cleBilan = (chap, i) => MEME[`${chap}-${i}`] || `${chap}-${i}`;

export const IDEES = [
  ...Object.entries(CHAPITRES_BILAN).flatMap(([chap, c]) => c.sujets.map((s, i) => ({ id: cleBilan(chap, i), nom: s.nom }))),
  ...Object.entries(PRESENTATION).filter(([s]) => !Object.values(MEME).includes(s)).map(([s, p]) => ({ id: s, nom: p.idee })),
].map(x => {
  const bilans = BILANS.filter(b => b.sujets.some((s, i) => cleBilan(b.chap, i) === x.id));
  const selon = SELON.filter(a => a.serie === x.id);
  // dans l'ordre d'usage : avant le chapitre, les situations « Selon vous », après le chapitre
  return { ...x, activites: [...bilans.filter(b => b.moment === 'avant'), ...selon, ...bilans.filter(b => b.moment === 'apres')].map(a => a.cle) };
});

/** Les mesures d'une activité : [{ idee, moment, nb, total }]. */
export function mesurer(cle, traces) {
  if (!traces?.length) return [];
  const b = BILANS.find(x => x.cle === cle);
  if (b) return bilanBilan(b, traces).sujets.map((s, i) => ({ idee: cleBilan(b.chap, i), moment: b.moment, nb: s.idee, total: traces.length }));
  const a = SELON.find(x => x.cle === cle);
  if (a) return [{ idee: a.serie, moment: 'selon', nb: bilanSelon(a, traces.map(t => decoderSelon(a, t))).suivi, total: traces.length }];
  return [];
}

const jour = d => new Date(d).toLocaleDateString('fr-CA');
/** historique : [{ date, cle, traces }]. Deux demi-groupes le même jour ne font qu'un point. */
export function suivre(historique) {
  const points = new Map();
  [...historique].sort((a, b) => new Date(a.date) - new Date(b.date)).forEach(h => mesurer(h.cle, h.traces).forEach(m => {
    const k = `${m.idee}|${jour(h.date)}|${h.cle}`, p = points.get(k);
    if (p) { p.nb += m.nb; p.total += m.total; } else points.set(k, { ...m, date: h.date, cle: h.cle });
  }));
  return IDEES.map(x => ({ ...x, points: [...points.values()].filter(p => p.idee === x.id) })).filter(x => x.points.length);
}

/** La tendance entre la première et la dernière mesure. */
export function tendance(points) {
  const a = points[0], z = points[points.length - 1];
  if (points.length < 2 || jour(a.date) === jour(z.date)) return { code: 'une', texte: 'Une seule date. Revérifiez dans quelques semaines.' };
  const d = z.nb / z.total - a.nb / a.total;
  if (z.nb / z.total <= 0.15) return { code: 'rare', texte: 'Elle est devenue rare.' };
  if (d <= -0.15) return { code: 'recule', texte: 'Elle recule, mais elle est encore là.' };
  if (d >= 0.15) return { code: 'monte', texte: 'Elle est plus fréquente qu’au début.' };
  return { code: 'dure', texte: 'Elle persiste.' };
}

/** L'activité à proposer pour revérifier : la première jamais faite, sinon la dernière de la liste. */
export const suivante = (idee, faites) => idee.activites.find(c => !faites.includes(c)) || idee.activites[idee.activites.length - 1];
