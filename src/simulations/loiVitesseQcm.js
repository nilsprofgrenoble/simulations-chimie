// QCM du parcours guidé de la simulation 376 (loi de vitesse, TSTL PCM). La bonne réponse est en tête ici (bonne: 0) ;
// l'ordre affiché est mélangé par CarteParcours. La bonne réponse n'est jamais la plus longue (contrôlé par loiVitesseQcm.test.mjs).
export const QCM = {
  loi: { options: ['est divisée par 2', 'reste la même, car k ne change pas', 'est multipliée par 2', 'est divisée par 4, car [A] est au carré'], bonne: 0 },
  ordre0: { options: ['d’ordre 0', 'd’ordre 1, car l’urée finit par disparaître', 'd’ordre 2, car deux réactifs interviennent', 'd’un ordre impossible à dire'], bonne: 0 },
  equa0: { options: ['[A](t) = −k t + C', '[A](t) = C e⁻ᵏᵗ', '[A](t) = −k + C t', '[A](t) = k t + C, une droite qui monte'], bonne: 0 },
  equa1: { options: ['[A](t) = [A]₀ e⁻ᵏᵗ', '[A](t) = [A]₀ − k t', '[A](t) = [A]₀ eᵏᵗ, qui augmente', '[A](t) = e⁻ᵏᵗ + [A]₀'], bonne: 0 },
  unite1: { options: ['min⁻¹', 'mol·L⁻¹·min⁻¹, comme v', 'mol·L⁻¹, comme [A]', 'L·mol⁻¹·min⁻¹'], bonne: 0 },
  c0: { options: ['double à l’ordre 0, inchangé à l’ordre 1', 'double pour les deux ordres de réaction', 'ne change pas pour les deux ordres', 'reste le même à l’ordre 0, double à l’ordre 1'], bonne: 0 },
};
