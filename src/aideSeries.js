// Les séries « L'aide qui s'efface », par chapitre du site (identifiants de chapitres.js).
import { SOLUTIONS_2GT } from './aideSeries2gt.js';
import { THERMIQUE_TSTL, REGULATION_TSTL, FLUIDES_TSTL, DISTILLATION_TSTL } from './aideSeriesTstl.js';
import { SOLUBILITE_TSTL } from './aideSeriesSolubilite.js';

export const SERIES_AIDE = Object.fromEntries([SOLUTIONS_2GT, THERMIQUE_TSTL, REGULATION_TSTL, FLUIDES_TSTL, DISTILLATION_TSTL, SOLUBILITE_TSTL].map(s => [s.id, s]));
