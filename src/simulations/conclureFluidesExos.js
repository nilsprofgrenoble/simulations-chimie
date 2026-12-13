// Exercices VAL « Conclure » (TSTL, Transport des fluides) : comparer une valeur calculée à un critère et écrire la bonne conclusion.
// Né du DS de Nils (déc. 2026) : Q3 (pas de comparaison à 0,80 kg·s⁻¹, donc pas de conclusion) et Q11 (calcul juste, conclusion fausse).
// Capacités : « Exprimer la relation entre débit massique et débit volumique » ; « Définir et évaluer le rendement d'une pompe, la puissance
// électrique absorbée étant fournie » ; « Exprimer la relation entre le débit volumique d'un fluide et sa vitesse d'écoulement ».
import { presenter } from './presenter.js';

const DOM = 'Transport des fluides';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CONCLURE_VAL = [
  P({ id: 'conclure-debit-pompe', domaine: DOM, niveau: 1, titre: 'Conclure : la pompe assure-t-elle le débit ?', plausible: false,
    ...presenter({ contexte: 'Un gîte consomme 2,7 m³ d’eau par jour, remontés en 1,5 h par une pompe. La notice indique un débit massique maximal de 0,80 kg·s⁻¹.',
      liste: [['Débit volumique nécessaire', 'Q_V = 5,0 × 10⁻⁴ m³·s⁻¹'], ['Masse volumique de l’eau', 'ρ = 1 000 kg·m⁻³'], ['Débit massique maximal de la pompe', 'Q_m,max = 0,80 kg·s⁻¹']],
      suite: 'Un élève calcule Q_m = ρ·Q_V = 0,50 kg·s⁻¹ et conclut : « 0,50 est plus petit que 0,80, donc la pompe ne peut pas assurer le débit. »' }),
    reperes: [['Critère', 'le débit nécessaire doit être inférieur ou égal au débit maximal de la pompe']],
    ver: 'Le calcul est juste, mais la conclusion est à l’envers. Le débit NÉCESSAIRE (0,50 kg·s⁻¹) est inférieur au débit MAXIMAL de la pompe (0,80 kg·s⁻¹) : la pompe peut le fournir, avec de la marge.',
    q2: 'Quelle est la bonne conclusion ?',
    options: [
      V('0,50 kg·s⁻¹ < 0,80 kg·s⁻¹ : le besoin est sous le maximum, la pompe convient', 'On compare ce qu’il faut (0,50) à ce que la pompe peut donner au plus (0,80) : le besoin est couvert.'),
      F('la pompe ne convient pas : il faut atteindre 0,80 kg·s⁻¹', 'Le maximum de la notice est une limite, pas une valeur à atteindre.'),
      F('on ne peut pas conclure : un débit massique et un débit volumique ne se comparent pas', 'On compare bien deux débits massiques, dans la même unité (kg·s⁻¹).'),
    ] }),

  P({ id: 'conclure-rendement-pompe', domaine: DOM, niveau: 1, titre: 'Conclure : la pompe a-t-elle un rendement suffisant ?', plausible: false,
    ...presenter({ contexte: 'Un agriculteur veut une pompe d’arrosage dont le rendement est d’au moins 50 %.',
      liste: [['Puissance hydraulique fournie à l’eau', 'P_hyd = 2,6 × 10² W'], ['Puissance électrique absorbée', 'P_abs = 450 W']],
      suite: 'Un élève calcule η = frac(P_hyd|P_abs) = 0,58 et conclut : « Le rendement est inférieur à 1, donc la pompe ne convient pas. »' }),
    reperes: [['Rendement d’une pompe', 'toujours inférieur à 1 (100 %)'], ['Critère de l’agriculteur', 'au moins 50 %']],
    ver: 'η = frac(260|450) ≈ 0,58 est juste, mais le critère n’est pas « supérieur à 1 » : un rendement est toujours inférieur à 1. Le critère de l’agriculteur est 50 % : 58 % > 50 %, la pompe convient.',
    q2: 'Quelle est la bonne conclusion ?',
    options: [
      F('la pompe ne convient pas : il faudrait un rendement d’au moins 100 %', 'Un rendement de 100 % est impossible : une pompe perd toujours une partie de l’énergie absorbée.'),
      V('58 % > 50 % : la pompe convient', 'On compare le rendement trouvé au critère donné dans l’énoncé (50 %), pas à 1.'),
      F('on ne peut pas conclure sans connaître le débit de la pompe', 'Le rendement se calcule avec les deux puissances, déjà données.'),
    ] }),

  P({ id: 'conclure-vitesse-conduite', domaine: DOM, niveau: 1, titre: 'Conclure : la conduite convient-elle ?', plausible: true,
    ...presenter({ contexte: 'Pour limiter le bruit et l’usure, un installateur veut que la vitesse de l’eau dans une conduite ne dépasse pas 1,5 m·s⁻¹.',
      liste: [['Débit volumique', 'Q_V = 5,0 × 10⁻⁴ m³·s⁻¹'], ['Section de la conduite (diamètre 25 mm)', 'S = 4,9 × 10⁻⁴ m²'], ['Vitesse maximale', '1,5 m·s⁻¹']],
      suite: 'Un élève calcule v = frac(Q_V|S) = 1,0 m·s⁻¹ et conclut : « 1,0 m·s⁻¹ est inférieur à 1,5 m·s⁻¹, la conduite convient. »' }),
    reperes: [['Critère de l’installateur', 'v ≤ 1,5 m·s⁻¹'], ['Conclusion complète', 'valeur avec unité / critère / phrase de réponse']],
    ver: 'v = frac(5,0 × 10⁻⁴|4,9 × 10⁻⁴) ≈ 1,0 m·s⁻¹, et 1,0 m·s⁻¹ < 1,5 m·s⁻¹ : la vitesse respecte la limite. Le calcul, l’unité et la conclusion sont justes.',
    q2: 'Qu’est-ce qui rend cette conclusion complète ?',
    options: [
      F('le seul calcul de v suffit : la conclusion n’apporte rien de plus', 'Sans comparaison au critère, on ne répond pas à la question posée.'),
      V('la valeur avec son unité, comparée au critère, puis une phrase de réponse', 'Valeur trouvée (avec unité) / critère / conclusion : c’est la forme attendue.'),
      F('il fallait comparer la vitesse au débit Q_V, qui est la donnée principale', 'Une vitesse ne se compare qu’à une vitesse.'),
    ] }),
];
