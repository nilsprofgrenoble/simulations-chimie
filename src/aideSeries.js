// Les séries « L'aide qui s'efface », par chapitre du site (identifiants de chapitres.js).
import { SOLUTIONS_2GT } from './aideSeries2gt.js';
import { THERMIQUE_TSTL, REGULATION_TSTL, FLUIDES_TSTL, DISTILLATION_TSTL } from './aideSeriesTstl.js';
import { SOLUBILITE_TSTL } from './aideSeriesSolubilite.js';
import { ACIDES_TSTL } from './aideSeriesAcides.js';
import { CONDUCTIVITE_TSTL } from './aideSeriesConductivite.js';
import { REDOX_TSTL } from './aideSeriesRedox.js';
import { ELECTROLYSE_TSTL } from './aideSeriesElectrolyse.js';
import { SPECTRO_TSTL } from './aideSeriesSpectro.js';
import { SYNTHESE_TSTL } from './aideSeriesSynthese.js';
import { OSCILLATEURS_TSTL } from './aideSeriesOscillateurs.js';
import { STATIONNAIRES_TSTL } from './aideSeriesStationnaires.js';
import { REFRACTION_TSTL } from './aideSeriesRefraction.js';
import { RAYONNEMENT_TSTL } from './aideSeriesRayonnement.js';
import { TELESCOPE_TSTL } from './aideSeriesTelescope.js';
import { TRANSMISSION_TSTL } from './aideSeriesTransmission.js';
import { OBSERVER_TSTL } from './aideSeriesObserver.js';
import { STOCKAGE_TSTL } from './aideSeriesStockage.js';
import { ONDES_TSTL } from './aideSeriesOndes.js';
import { MESURE_TSTL } from './aideSeriesMesure.js';
import { SIGNAUX_TSTL } from './aideSeriesSignaux.js';
import { CONTROLE_TSTL } from './aideSeriesControle.js';
import { CRISTALLISATION_TSTL } from './aideSeriesCristallisation.js';

export const SERIES_AIDE = Object.fromEntries([SOLUTIONS_2GT, THERMIQUE_TSTL, REGULATION_TSTL, FLUIDES_TSTL, DISTILLATION_TSTL, SOLUBILITE_TSTL, ACIDES_TSTL, CONDUCTIVITE_TSTL, REDOX_TSTL, ELECTROLYSE_TSTL, SPECTRO_TSTL, SYNTHESE_TSTL, OSCILLATEURS_TSTL, STATIONNAIRES_TSTL, REFRACTION_TSTL, RAYONNEMENT_TSTL, TELESCOPE_TSTL, TRANSMISSION_TSTL, OBSERVER_TSTL, STOCKAGE_TSTL, ONDES_TSTL, MESURE_TSTL, SIGNAUX_TSTL, CONTROLE_TSTL, CRISTALLISATION_TSTL].map(s => [s.id, s]));
