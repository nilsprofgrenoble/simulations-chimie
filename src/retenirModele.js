// Ce qu'une activité en direct fait retenir, et comment la classe s'en est sortie (réponses sans aucun nom). Utilisé à l'écran de fin
// projeté et dans les séances passées. Test : node src/retenirModele.test.mjs
import { activiteDe } from './directModele.js';
import { doigtDe } from './doigtListe.js';
import { pariDe, CONCLUSIONS } from './pariListe.js';
import * as T from './tpRateModele.js';
import * as E from './encoreModele.js';
import { verdict } from './verdictEleve.js';

const sansRang = nom => nom.replace(/^\d\.\s*/, '');
export const nomActivite = cle => { const x = activiteDe(cle) || doigtDe(cle) || pariDe(cle); return x ? sansRang(x.nom) : cle; };

/** { nom, texte | liste } ou null. Le test « avant le chapitre » ne donne rien à retenir (ses réponses ne sont pas données ce jour-là). */
export function aRetenir(cle) {
  const a = activiteDe(cle);
  if (a) {
    if (a.type === 'bilan') return a.moment === 'avant' ? null : { nom: a.nom, liste: a.sujets.map(s => `${s.apres.q.replace(/…$/, '')}… ${s.apres.ok}.`) };
    const texte = a.type === 'rate' ? T.erreurDe(a.jeu, a.jeu.dossiers[a.k][0]).geste : a.type === 'invisible' ? a.D.regle : a.garder;
    return texte ? { nom: sansRang(a.nom), texte } : null;
  }
  const d = doigtDe(cle);
  if (d) return { nom: d.nom, texte: d.explication };
  return CONCLUSIONS[cle] ? { nom: pariDe(cle)?.nom, texte: CONCLUSIONS[cle] } : null;
}

const virgule = x => (Math.round(x * 10) / 10).toString().replace('.', ',');
/** La phrase qui résume la classe pour une activité ; null quand on ne sait pas juger sans l'écran (schéma touché, courbe). */
export function resumeClasse(cle, traces) {
  const a = activiteDe(cle), n = traces?.length || 0;
  if (!a || !n) return null;
  if (a.type === 'bilan') {
    const b = E.bilanBilan(a, traces);
    if (a.moment === 'avant') {
      const i = b.sujets.reduce((m, s, k) => (s.idee > b.sujets[m].idee ? k : m), 0);
      return b.sujets[i].idee ? `Idée la plus répandue : « ${b.sujets[i].nom} » (${b.sujets[i].idee} sur ${n}).` : 'Aucune des idées suivies n’a été choisie.';
    }
    return `En moyenne ${virgule(b.sujets.reduce((s, x) => s + x.juste, 0) / n)} bonnes réponses sur ${a.sujets.length}.`;
  }
  if (a.type === 'encore') return `En moyenne ${virgule(traces.reduce((s, t) => s + E.decoderEncore(a, t).filter((v, i) => v === a.items[i].v).length, 0) / n)} situations justes sur ${a.items.length}.`;
  const justes = traces.filter(t => verdict(a, t)?.etat === 'juste').length;
  return `${justes} sur ${n} ${a.type === 'selon' ? 'ont le bon schéma et la bonne raison' : 'ont réussi'}.`;
}
