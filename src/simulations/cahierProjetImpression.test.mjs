import assert from 'node:assert/strict';
import { cahierHtml } from './cahierProjetImpression.js';

const jpg = 'data:image/jpeg;base64,/9j/4AAQSkZJRgAB';
const cahier = {
  classe: 'TSTL 1', numero: 7, thematique: 'Limonène <b>des</b> écorces', problematique: 'Comment "extraire" ?', membres: ['tstl1-01', 'tstl1-02'],
  seances: [
    { n: 1, date: '2026-12-03', objectifs: 'Choisir', travail: 'Recherche <script>alert(1)</script>', sources: '', ia: true, ia_verifie: false, pense: 'Protocole', retour: 'Citez vos sources', retour_le: '2026-12-04T09:00:00Z', par: 'tstl1-01' },
    { n: 2, date: null, objectifs: '', travail: '', sources: '', ia: false, ia_verifie: false, pense: '', retour: null, retour_le: null, par: null },
    { n: 3, date: '2026-12-10', objectifs: 'Photos', travail: 'Montage', sources: '', ia: false, ia_verifie: false, pense: '' },
  ],
  demandes: [{ titre: 'Hydrodistillation', seance: 3, dateManip: '2026-12-17', statut: 'validee' }, { titre: 'Brouillon caché', seance: 4, dateManip: '', statut: 'brouillon' }],
};
const images = [{ n: 3, legende: 'Montage <i>à reflux</i>', image: jpg }, { n: 3, legende: 'piège', image: 'javascript:alert(1)' }, { n: 3, legende: 'png', image: 'data:image/png;base64,AAAA' }];
const h = cahierHtml({ cahier, images, nom: x => (x === 'tstl1-01' ? 'Camille (tstl1-01)' : x), imprimeLe: '10/12/2026' });

assert.ok(!/<script/i.test(h), 'aucun script injecté');
assert.ok(h.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), 'texte d’élève échappé');
assert.ok(h.includes('Limonène &lt;b&gt;des&lt;/b&gt; écorces'), 'thématique échappée');
assert.ok(h.includes('Camille (tstl1-01), tstl1-02'), 'noms affichés');
assert.ok(!h.includes('Dernière modification'), 'pas d’auteur par séance : un poste est souvent partagé par plusieurs élèves');
assert.equal((h.match(/<img /g) || []).length, 1, 'seule l’image JPEG valide est insérée');
assert.ok(h.includes('Montage &lt;i&gt;à reflux&lt;/i&gt;'), 'légende échappée');
assert.ok(h.includes('data-cp-seance="1"') && !h.includes('data-cp-seance="2"') && h.includes('data-cp-seance="3"'), 'séances vides ignorées');
assert.ok(h.includes('Retour du professeur (04/12/2026)'), 'retour du professeur');
assert.ok(h.includes('n’ont pas été vérifiées'), 'IA non vérifiée signalée');
assert.ok(h.includes('Hydrodistillation') && !h.includes('Brouillon caché'), 'demandes : brouillons exclus');
assert.ok(h.includes('imprimé le 10/12/2026'));
const vide = cahierHtml({ cahier: { ...cahier, thematique: '', problematique: '', seances: [], demandes: [] } });
assert.ok(vide.includes('Aucune séance écrite') && vide.includes('Thématique pas encore écrite'));
console.log('cahierProjetImpression : OK');
