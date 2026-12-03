// Modèle de la simulation 366 « Distiller : le principe de la distillation simple » (1re STL, SPCL).
// Capacités visées (jamais affichées) : expliquer le principe d'une distillation simple ; réaliser une distillation simple (montage, chauffage, lecture de la température).
// Mélange binaire idéal (loi de Raoult), pression de vapeur saturante estimée par la règle de Trouton et la relation de Clausius-Clapeyron, sous 1 atm.
// Distillation discontinue sans colonne : le distillat est de composition égale à celle de la vapeur à l'équilibre avec le liquide du ballon (équation de Rayleigh intégrée numériquement).

export const LIQ = {
  dichloromethane: { id: 'dichloromethane', art: 'le ', nom: 'dichlorométhane', Tb: 40 },
  hexane: { id: 'hexane', art: 'l’', nom: 'hexane', Tb: 69 },
  cyclohexane: { id: 'cyclohexane', art: 'le ', nom: 'cyclohexane', Tb: 81 },
  toluene: { id: 'toluene', art: 'le ', nom: 'toluène', Tb: 111 },
  heptane: { id: 'heptane', art: 'l’', nom: 'heptane', Tb: 98 },
  acetone: { id: 'acetone', art: 'l’', nom: 'acétone', Tb: 56 },
};
// Couples de liquides miscibles : A = le plus volatil. ecart = écart des températures d'ébullition.
export const COUPLES = {
  grand: { id: 'grand', A: 'dichloromethane', B: 'toluene', nom: 'grand écart' },
  moyen: { id: 'moyen', A: 'hexane', B: 'toluene', nom: 'écart moyen' },
  petit: { id: 'petit', A: 'hexane', B: 'cyclohexane', nom: 'petit écart' },
};
export const ORDRE_COUPLES = ['grand', 'moyen', 'petit'];
export const ecart = c => LIQ[c.B].Tb - LIQ[c.A].Tb;

const R = 8.314, TROUTON = 88;                                            // J/(mol K)
const psat = (Tb, T) => Math.exp(-(TROUTON * (Tb + 273.15) / R) * (1 / (T + 273.15) - 1 / (Tb + 273.15)));   // atm
// Température d'ébullition d'un liquide de fraction molaire x en A.
export function Tebull(c, x) {
  const TA = LIQ[c.A].Tb, TB = LIQ[c.B].Tb; let a = TA - 5, b = TB + 5;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (x * psat(TA, m) + (1 - x) * psat(TB, m) > 1) b = m; else a = m; }
  return (a + b) / 2;
}
// Simulation : tableau d'états pour une fraction distillée f = 0 … 0,95 de la quantité de matière du ballon.
const N = 400, FMAX = 0.95;
const cache = new Map();
export function simuler(c, x0) {
  const cle = `${c.id}:${x0}`; if (cache.has(cle)) return cache.get(cle);
  const TA = LIQ[c.A].Tb; let nA = x0, nB = 1 - x0, dA = 0, dB = 0;
  const pas = 1 / N, etats = [];
  for (let k = 0; k <= Math.round(N * FMAX); k++) {
    const x = nA / (nA + nB), T = Tebull(c, x), y = x * psat(TA, T);
    etats.push({ f: k * pas, T, y, xp: x, xD: dA + dB > 0 ? dA / (dA + dB) : y, nA, nB });
    const dm = pas; nA -= y * dm; nB -= (1 - y) * dm; dA += y * dm; dB += (1 - y) * dm;
  }
  cache.set(cle, etats); return etats;
}
export const etatA = (c, x0, f) => { const e = simuler(c, x0); const k = Math.min(e.length - 1, Math.max(0, Math.round(f * N))); return e[k]; };

// Cas d'un liquide qui contient un soluté non volatil : la vapeur est du liquide pur, T en tête = température d'ébullition du liquide.
export const SOLVANT_PUR = { liq: 'cyclohexane', teneur: 0.2 };       // 20 % en masse de soluté non volatil
export const etatNV = f => ({ f, T: LIQ[SOLVANT_PUR.liq].Tb, y: 1, xp: 1, xD: 1 });

// Défi 2 : choisir la technique de séparation.
const tire = t => t[Math.floor(Math.random() * t.length)];
const melange = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const TECHNIQUES = { simple: 'une distillation simple', fractionnee: 'une distillation fractionnée (avec colonne)', filtration: 'une filtration', decantation: 'une décantation dans une ampoule' };
const SCEN = [
  { id: 'nonvol', tech: 'simple', f: () => { const l = tire(['cyclohexane', 'hexane', 'acetone']); return { txt: `On veut récupérer ${LIQ[l].art}${LIQ[l].nom} (température d’ébullition ${LIQ[l].Tb} °C) d’une solution qui contient un sel dissous, non volatil.`, why: 'Le sel ne se vaporise pas : le liquide seul passe, puis se condense. Une distillation simple suffit.' }; } },
  { id: 'grand', tech: 'simple', f: () => ({ txt: 'On veut séparer deux liquides miscibles, l’un qui bout à 56 °C et l’autre à 189 °C.', why: 'L’écart des températures d’ébullition (133 °C) est très grand : une distillation simple sépare bien les deux liquides.' }) },
  { id: 'petit', tech: 'fractionnee', f: () => { const [a, b] = tire([[69, 81], [78, 82], [98, 111]]); return { txt: `On veut séparer deux liquides miscibles, l’un qui bout à ${a} °C et l’autre à ${b} °C.`, why: `L’écart des températures d’ébullition (${b - a} °C) est faible : une distillation simple les sépare mal. On utilise une colonne de distillation fractionnée.` }; } },
  { id: 'solide', tech: 'filtration', f: () => ({ txt: 'On veut séparer un liquide d’un solide qui n’est pas dissous dedans (un sable fin en suspension).', why: 'Le solide n’est pas dissous : on le retient sur un filtre.' }) },
  { id: 'nonmisc', tech: 'decantation', f: () => ({ txt: 'On veut séparer deux liquides non miscibles, qui forment deux couches.', why: 'Deux liquides non miscibles se séparent dans une ampoule à décanter : on soutire la phase du bas.' }) },
];
export const tirageTechnique = () => { const s = tire(SCEN), d = s.f(); return { id: s.id, tech: s.tech, txt: d.txt, why: d.why, options: melange(Object.keys(TECHNIQUES)) }; };
export const diagTechnique = (d, rep) => ({ ok: rep === d.tech, msg: d.why });

// Défi 1 : trouver l'erreur du montage. zone = élément à cliquer.
export const ERREURS = {
  thermo: { zone: 'thermo', nom: 'bulbe du thermomètre trop haut', why: 'Le bulbe doit se trouver juste au niveau de la sortie latérale : il est baigné par la vapeur qui part vers le réfrigérant. Trop haut, il ne lit pas la température de cette vapeur.' },
  eau: { zone: 'refrigerant', nom: 'eau dans le mauvais sens', why: 'L’eau doit entrer par le bas et sortir par le haut : le réfrigérant reste plein d’eau et refroidit mieux.' },
  pierre: { zone: 'ballon', nom: 'pas de pierre ponce', why: 'Sans pierre ponce (ou agitation), le liquide surchauffe puis bout brusquement : risque de projections.' },
  ferme: { zone: 'recepteur', nom: 'récepteur bouché', why: 'Un montage fermé est un danger : la pression monterait avec la vapeur. Le récepteur doit communiquer avec l’air.' },
  plein: { zone: 'ballon', nom: 'ballon trop rempli', why: 'On ne remplit pas le ballon à plus des deux tiers : le liquide qui bout risquerait de monter dans la tête de distillation.' },
};
export const tirageErreur = () => { const k = tire(Object.keys(ERREURS)); return { k, zone: ERREURS[k].zone }; };
export const diagErreur = (d, rep) => ({ ok: rep === d.zone, msg: `${ERREURS[d.k].nom[0].toUpperCase()}${ERREURS[d.k].nom.slice(1)}. ${ERREURS[d.k].why}` });
