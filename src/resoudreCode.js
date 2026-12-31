import { CODES } from "./codes.js";
import { CODES_PAS } from "./codesPas.js";

// Code court d'un exercice (ex. « ANA23 », « SAPP4 », « VAL12 ») ou d'une simulation (« SIM41 »), imprimé sur les fiches de remédiation.
// Tolère les minuscules, les espaces, les tirets et l'apostrophe de « S'APP 4 ».
export function resoudreCode(saisie, simulationsExistantes) {
  const c = String(saisie || '').toUpperCase().replace(/[\s\-_.'’]/g, '');
  const m = c.match(/^(SAPP|ANA|REA|VAL|SIM|PAS)0*(\d+)$/);
  if (!m) return null;
  const code = m[1] + m[2];
  if (m[1] === 'SIM') { const id = +m[2]; return !simulationsExistantes || simulationsExistantes.some(s => s.id === id) ? { sim: id, ex: null, code } : null; }
  // « S’entraîner pas à pas » : page du chapitre (sim 82), le mode ouvert directement
  if (m[1] === 'PAS') { const k = CODES_PAS[+m[2] - 1]; return k ? { sim: 82, ex: `pas.${k}`, code } : null; }
  const t = CODES[code];
  return t ? { sim: t[0], ex: t[1], code } : null;
}
