import { avecIndices } from './commun';

// Symboles écrits au clavier dans les titres et les capacités (« pKa », « Ec », « λm ») : l'indice est remis à sa place, puis affiché en vrai indice.
// Seulement ces symboles, isolés : « In » et « Ex » (verrerie), « HCl », « CPV »… ne sont pas touchés.
const INDICES = { Ka: 'K_A', pKa: 'pK_A', Ke: 'K_e', Ks: 'K_s', Qr: 'Q_r', Ec: 'E_c', Ep: 'E_p', Epp: 'E_pp', Em: 'E_m', Us: 'U_s', Ue: 'U_e', Ra: 'R_a', 'λm': 'λ_m', 'λmax': 'λ_max', 'δD': 'δ_D', 'δP': 'δ_P', 'δH': 'δ_H' };
const RE = /(?<![\p{L}\p{N}_])(Δ?)(pKa|Ka|Ke|Ks|Qr|Epp|Ec|Ep|Em|Us|Ue|Ra|λmax|λm|δD|δP|δH)(?![\p{L}\p{N}_])/gu;
export const symboles = t => (typeof t === 'string' ? avecIndices(t.replace(RE, (_, d, s) => d + INDICES[s]).replace(/ ([:;?!»])/g, '\u00a0$1')) : t);
