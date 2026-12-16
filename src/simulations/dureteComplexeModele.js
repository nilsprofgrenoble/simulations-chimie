// Modèle 3D simplifié du complexe ion métallique–EDTA (sim 431, « Dureté d'une eau »).
// Géométrie IDÉALISÉE (pas une structure cristallographique) : ion au centre, 6 atomes donneurs aux sommets d'un octaèdre,
// les 2 atomes N en positions voisines (cis), comme dans les complexes réels de l'EDTA.
// Squelette : pont N–CH₂–CH₂–N et, sur chaque N, deux bras CH₂–COO⁻ ; chaque bras forme avec l'ion un cycle à 5 atomes (M–N–C–C–O).
// Atomes d'hydrogène non dessinés. Unités arbitraires (distance ion–donneur = 1,25).
const A = 1.25;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const neg = v => v.map(c => -c);
const comb = (a, u, b, w) => u.map((c, i) => a * c + b * w[i]);

// Positions des donneurs : N1 = +x, N2 = +y (cis) ; O des carboxylates en −y et +z (bras de N1), −x et −z (bras de N2).
// Chaque cycle relie un N et un O voisins sur l'octaèdre (à 90° vus depuis l'ion).
const CYCLES = [[X, neg(Y)], [X, Z], [Y, neg(X)], [Y, neg(Z)]];

export function complexeEDTA() {
  const atomes = [{ s: 'M', p: [0, 0, 0] }];
  const liaisons = [], coord = [];
  const ajout = (s, p, role) => { atomes.push({ s, p, role }); return atomes.length - 1; };
  const N1 = ajout('N', comb(A, X, 0, Y), 'donneur'), N2 = ajout('N', comb(A, Y, 0, X), 'donneur');
  coord.push(N1, N2);
  // pont éthylène (cycle M–N1–C–C–N2)
  const Cb1 = ajout('C', comb(A + 0.32, X, 0.85, Y), 'squelette'), Cb2 = ajout('C', comb(0.85, X, A + 0.32, Y), 'squelette');
  liaisons.push([N1, Cb1, 1], [Cb1, Cb2, 1], [Cb2, N2, 1]);
  CYCLES.forEach(([u, w]) => {
    const n = u === X ? N1 : N2;
    const C1 = ajout('C', comb(A + 0.32, u, 0.85, w), 'squelette');        // CH₂ lié à N
    const C2 = ajout('C', comb(0.85, u, A + 0.32, w), 'squelette');        // C du carboxylate
    const O = ajout('O', comb(0, u, A, w), 'donneur');                     // O lié à l'ion
    const Od = ajout('O', comb(1.07, u, A + 1.0, w), 'squelette');         // O du C=O, non lié à l'ion
    liaisons.push([n, C1, 1], [C1, C2, 1], [C2, O, 1], [C2, Od, 2]);
    coord.push(O);
  });
  return { atomes, liaisons, coord };
}

// Ions proposés : rayon d'affichage proportionnel au rayon ionique (Ca²⁺ ≈ 100 pm, Mg²⁺ ≈ 72 pm, valeurs de tables arrondies)
export const IONS = { Ca: { nom: 'Ca²⁺', rayon: 0.44, complexe: 'CaY²⁻' }, Mg: { nom: 'Mg²⁺', rayon: 0.32, complexe: 'MgY²⁻' } };
