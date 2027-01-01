// Les « pas à pas » (codes PAS) utilisables dans une préparation de contrôle, au même format que les exercices du catalogue des devoirs.
import { SERIES_AIDE } from './aideSeries.js';
import { cleAide } from './aideEtoiles.js';
import { codePas } from './codesPas.js';

let items = null;
export const itemsPas = () => (items ||= Object.entries(SERIES_AIDE).flatMap(([chap, serie]) => serie.familles.map(f => ({
  cle: cleAide(serie.id, f.id), codeCourt: codePas(chap, f.id), atelier: 82, ex: `pas.${chap}.${f.id}`,
  titre: `Pas à pas : ${f.titre}`, domaine: 'S’entraîner pas à pas', chap,
}))).filter(i => i.codeCourt));

export const avecPas = par => new Map([...par, ...itemsPas().map(i => [i.cle, i])]);
