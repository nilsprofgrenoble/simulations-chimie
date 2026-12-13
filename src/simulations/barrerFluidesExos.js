// Exercices ANA « Barrer, comparer, conclure » (TSTL, Transport des fluides) : raisonner QUALITATIVEMENT sur une égalité,
// sans calcul. Né du DS de Nils (déc. 2026, Q6 à 36 % de réussite) : les élèves ne simplifiaient pas ρ·g·z à même altitude
// et « simplifiaient » les vitesses alors qu'elles étaient différentes.
// Geste : 1) barrer les termes égaux des deux côtés du signe = ; 2) dire quel terme restant change ; 3) en déduire l'autre ; 4) justifier.
// Capacités visées (programme TSTL SPCL) : « Exploiter le théorème de Bernoulli pour un fluide incompressible » ;
// « Expliquer l'effet Venturi » ; « Exploiter le théorème de Bernoulli avec pertes de charges » ; « Utiliser le principe fondamental de la statique des fluides ».
// Les points s'appellent 1 et 2, comme sur les schémas (SchemasBarrer.jsx).
import { presenter } from './presenter.js';

export const BARRER_DOM = 'Transport des fluides';
const DOM = BARRER_DOM;
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];

// Les trois paires de termes de la relation de Bernoulli entre 1 et 2
const P = { id: 'P', g: 'P_1', d: 'P_2' };
const Z = { id: 'z', g: 'ρ·g·z_1', d: 'ρ·g·z_2' };
const C = { id: 'v', g: 'frac(1|2)·ρ·v_1²', d: 'frac(1|2)·ρ·v_2²' };
const RELATION = 'P_1 + ρ·g·z_1 + frac(1|2)·ρ·v_1² = P_2 + ρ·g·z_2 + frac(1|2)·ρ·v_2²';
const CONSIGNE = 'Cliquez sur une paire de termes pour la barrer. Barrez les termes égaux des deux côtés du signe =, et seulement eux.';
const pP = 'On cherche justement à comparer P₁ et P₂ : on ne sait pas encore s’ils sont égaux, on ne peut pas les barrer.';

export const BARRER_ANA = [
  { id: 'barrer-reducteur', domaine: DOM, titre: 'Barrer, comparer, conclure : un réducteur',
    ...presenter({ schema: { type: 'barrer', cas: 'reducteur' },
      contexte: 'De l’eau circule dans une conduite horizontale qui passe d’un diamètre de 40 mm (point 1) à un diamètre de 25 mm (point 2). On néglige les pertes de charge. La relation de Bernoulli entre 1 et 2 s’écrit :',
      suite: RELATION, question: 'La pression en 2 est-elle plus grande ou plus petite qu’en 1 ?' }),
    barrer: { consigne: CONSIGNE, paires: [P, Z, C], egales: ['z'],
      pourquoi: { z: 'La conduite est horizontale : z₁ = z₂, donc ρ·g·z₁ = ρ·g·z₂. Ces termes se barrent.',
        v: 'Les vitesses ne sont pas égales : la section diminue, donc l’eau accélère (v₂ > v₁). Ces termes ne se barrent pas.', P: pP },
      reste: 'P_1 + frac(1|2)·ρ·v_1² = P_2 + frac(1|2)·ρ·v_2²' },
    comparer: { q: 'Après avoir barré, comment évolue le terme frac(1|2)·ρ·v² entre 1 et 2 ?', options: [
      V('il augmente : v₂ > v₁, car la section est plus petite en 2', 'Conservation du débit : Q_V = v₁·S₁ = v₂·S₂. S₂ < S₁, donc v₂ > v₁.'),
      F('il diminue : l’eau est freinée en passant dans le rétrécissement de la conduite', 'À débit constant, une section plus petite oblige l’eau à aller plus vite.'),
      F('il reste le même : le débit est conservé', 'Le débit est le même, mais pas la vitesse : Q_V = v·S et la section change.'),
    ] },
    q: 'Que peut-on dire de la pression P₂ ?', options: [
      V('P₂ < P₁ : la pression baisse au rétrécissement', 'La somme P + frac(1|2)·ρ·v² est la même en 1 et en 2 : si frac(1|2)·ρ·v² augmente, P doit diminuer. C’est l’effet Venturi.'),
      F('P₂ > P₁ : l’eau, plus serrée, appuie plus fort sur les parois', 'C’est l’intuition « plus serré donc plus pressé », mais l’égalité dit l’inverse : le terme de vitesse augmente, la pression baisse.'),
      F('P₂ = P₁ : même débit', 'Les pressions ne peuvent être égales que si les termes de vitesse le sont, ce qui n’est pas le cas.'),
    ],
    justification: { q: 'Quel raisonnement conduit à cette conclusion ?', options: [
      V('Les deux membres restent égaux : si un terme augmente, l’autre terme du même côté diminue d’autant', 'C’est le principe d’une balance : ce que gagne le terme de vitesse, la pression le perd.'),
      F('L’eau va plus vite, donc elle pousse plus fort sur les parois de la conduite et la pression y monte', 'Raisonnement intuitif, contredit par la relation de Bernoulli.'),
      F('La pression est proportionnelle à la vitesse : quand l’une double, l’autre double aussi', 'P et v ne sont pas proportionnels : ils sont liés par une somme qui reste constante.'),
    ] } },

  { id: 'barrer-elargissement', domaine: DOM, titre: 'Barrer, comparer, conclure : un élargissement',
    ...presenter({ schema: { type: 'barrer', cas: 'elargissement' },
      contexte: 'De l’eau circule dans une conduite horizontale qui passe d’un diamètre de 20 mm (point 1) à un diamètre de 50 mm (point 2). On néglige les pertes de charge. La relation de Bernoulli entre 1 et 2 s’écrit :',
      suite: RELATION, question: 'La pression en 2 est-elle plus grande ou plus petite qu’en 1 ?' }),
    barrer: { consigne: CONSIGNE, paires: [P, Z, C], egales: ['z'],
      pourquoi: { z: 'La conduite est horizontale : z₁ = z₂, donc ρ·g·z₁ = ρ·g·z₂. Ces termes se barrent.',
        v: 'Les vitesses ne sont pas égales : la section augmente, donc l’eau ralentit (v₂ < v₁). Ces termes ne se barrent pas.', P: pP },
      reste: 'P_1 + frac(1|2)·ρ·v_1² = P_2 + frac(1|2)·ρ·v_2²' },
    comparer: { q: 'Après avoir barré, comment évolue le terme frac(1|2)·ρ·v² entre 1 et 2 ?', options: [
      V('il diminue : v₂ < v₁, car la section est plus grande en 2', 'Conservation du débit : v₁·S₁ = v₂·S₂. S₂ > S₁, donc v₂ < v₁.'),
      F('il augmente : la conduite est plus large, l’eau passe plus facilement', 'À débit constant, une section plus grande ralentit l’eau.'),
      F('il reste le même : le débit est conservé', 'Le débit est conservé, pas la vitesse.'),
    ] },
    q: 'Que peut-on dire de la pression P₂ ?', options: [
      V('P₂ > P₁ : la pression remonte quand l’eau ralentit', 'La somme P + frac(1|2)·ρ·v² reste la même : le terme de vitesse diminue, la pression augmente.'),
      F('P₂ < P₁ : la pression baisse toujours dans le sens de l’écoulement', 'Ce serait le cas d’un rétrécissement. Ici l’eau ralentit : la pression remonte.'),
      F('P₂ = P₁ : la section ne compte pas', 'Il faudrait que les vitesses soient égales, ce qui n’est pas le cas.'),
    ] },

  { id: 'barrer-montee', domaine: DOM, titre: 'Barrer, comparer, conclure : une conduite qui monte',
    ...presenter({ schema: { type: 'barrer', cas: 'montee' },
      contexte: 'De l’eau monte dans une conduite de diamètre constant, du point 1 au point 2 situé 5 m plus haut. On néglige les pertes de charge. La relation de Bernoulli entre 1 et 2 s’écrit :',
      suite: RELATION, question: 'La pression en 2 est-elle plus grande ou plus petite qu’en 1 ?' }),
    barrer: { consigne: CONSIGNE, paires: [P, Z, C], egales: ['v'],
      pourquoi: { v: 'Le diamètre est constant : par conservation du débit, v₁ = v₂. Les termes de vitesse se barrent.',
        z: 'Les altitudes ne sont pas égales : le point 2 est plus haut (z₂ > z₁). Ces termes ne se barrent pas.', P: pP },
      reste: 'P_1 + ρ·g·z_1 = P_2 + ρ·g·z_2' },
    comparer: { q: 'Après avoir barré, comment évolue le terme ρ·g·z entre 1 et 2 ?', options: [
      V('il augmente : z₂ > z₁', 'Le point 2 est 5 m plus haut que le point 1.'),
      F('il diminue : l’eau perd de l’énergie en montant', 'Le terme ρ·g·z dépend seulement de l’altitude : plus haut, il est plus grand.'),
      F('il reste le même : ρ et g ne changent pas', 'ρ et g ne changent pas, mais z change.'),
    ] },
    q: 'Que peut-on dire de la pression P₂ ?', options: [
      V('P₂ < P₁ : la pression baisse en montant', 'La somme P + ρ·g·z reste la même : en montant, le terme d’altitude augmente, la pression diminue.'),
      F('P₂ > P₁ : la pression monte avec l’eau dans la conduite', 'L’égalité dit l’inverse : ce que gagne le terme d’altitude, la pression le perd.'),
      F('P₂ = P₁ : même diamètre', 'Il faudrait que les altitudes soient égales.'),
    ] },

  { id: 'barrer-repos', domaine: DOM, titre: 'Barrer, comparer, conclure : deux points à la même profondeur',
    ...presenter({ schema: { type: 'barrer', cas: 'repos' },
      contexte: 'Dans une cuve d’eau au repos, les points 1 et 2 sont à la même profondeur, l’un près de la paroi gauche, l’autre près de la paroi droite. Comme l’eau est au repos, la vitesse est nulle partout. La relation de Bernoulli entre 1 et 2 s’écrit :',
      suite: RELATION, question: 'Que peut-on dire des pressions en 1 et en 2 ?' }),
    barrer: { consigne: CONSIGNE, paires: [P, Z, C], egales: ['z', 'v'],
      pourquoi: { z: 'Les deux points sont à la même profondeur, donc à la même altitude : z₁ = z₂. Ces termes se barrent.',
        v: 'L’eau est au repos : v₁ = v₂ = 0. Ces termes sont nuls et se barrent.', P: pP },
      reste: 'P_1 = P_2' },
    comparer: { q: 'Après avoir barré, que reste-t-il de la relation ?', options: [
      V('P₁ = P₂', 'Seuls les termes de pression restent, un de chaque côté.'),
      F('P₁ + ρ·g·z₁ = P₂', 'Le terme ρ·g·z₁ est égal à ρ·g·z₂ : les deux se barrent ensemble.'),
      F('rien : tous les termes se barrent', 'Les pressions ne se barrent pas : c’est ce qu’on cherche à comparer.'),
    ] },
    q: 'Que peut-on dire des pressions P₁ et P₂ ?', options: [
      V('elles sont égales', 'Dans un liquide au repos, deux points à la même profondeur ont la même pression : c’est le principe fondamental de la statique des fluides.'),
      F('P₁ > P₂, car le point 1 est près de la paroi', 'La distance aux parois ne compte pas : seule la profondeur compte.'),
      F('on ne peut rien dire sans connaître la profondeur', 'La profondeur est la même pour les deux points : sa valeur n’est pas utile pour comparer.'),
    ] },

  { id: 'barrer-pertes', domaine: DOM, titre: 'Barrer, comparer, conclure : avec des pertes de charge',
    ...presenter({ schema: { type: 'barrer', cas: 'pertes' },
      contexte: 'De l’eau circule dans une longue conduite horizontale de diamètre constant, du point 1 au point 2. Cette fois, on ne néglige pas les pertes de charge Δp_charges (positives). La relation de Bernoulli entre 1 et 2 s’écrit :',
      suite: 'P_1 + ρ·g·z_1 + frac(1|2)·ρ·v_1² − Δp_charges = P_2 + ρ·g·z_2 + frac(1|2)·ρ·v_2²', question: 'La pression en 2 est-elle plus grande ou plus petite qu’en 1 ?' }),
    barrer: { consigne: CONSIGNE, paires: [P, Z, C], egales: ['z', 'v'], perte: '− Δp_charges',
      pourquoi: { z: 'La conduite est horizontale : z₁ = z₂. Ces termes se barrent.',
        v: 'Le diamètre est constant : par conservation du débit, v₁ = v₂. Ces termes se barrent.', P: pP },
      reste: 'P_1 − Δp_charges = P_2' },
    comparer: { q: 'Après avoir barré, quelle égalité reste-t-il ?', options: [
      V('P₂ = P₁ − Δp_charges', 'Il reste P₁ − Δp_charges = P₂.'),
      F('P₂ = P₁ + Δp_charges', 'Le terme Δp_charges est retranché du côté du point 1 : il ne change pas de signe tant qu’il ne change pas de côté.'),
      F('P₂ = P₁', 'Les pertes de charge ne se barrent pas : elles n’apparaissent que d’un côté.'),
    ] },
    q: 'Que peut-on dire de la pression P₂ ?', options: [
      V('P₂ < P₁ : la pression baisse le long de la conduite', 'P₂ = P₁ − Δp_charges et Δp_charges > 0 : les frottements font baisser la pression.'),
      F('P₂ > P₁ : l’eau pousse vers l’aval et la pression s’y accumule peu à peu', 'Le signe de Δp_charges dit l’inverse.'),
      F('P₂ = P₁ : même vitesse, même altitude', 'Les pertes de charge font la différence, même à vitesse et altitude égales.'),
    ] },

  // Rôle de la pompe (DS : Q1 à 62 % ; réponses « elle aspire », « elle donne de la pression », sans énergie ni pertes de charge).
  // Capacité : « Expliquer le rôle d'une pompe ».
  { id: 'role-pompe', domaine: DOM, titre: 'À quoi sert l’énergie fournie par la pompe ?',
    ...presenter({ schema: { type: 'pompe' },
      contexte: 'Une pompe remonte l’eau d’un puits jusqu’à un réservoir placé 30 m plus haut. L’eau circule dans une longue conduite, avec un filtre à l’aspiration et un clapet anti-retour.' }),
    q: 'À quoi sert l’énergie que la pompe fournit à l’eau ?', options: [
      V('à faire monter l’eau de 30 m et à compenser les pertes de charge', 'L’énergie reçue par l’eau sert à augmenter son énergie potentielle (elle monte) et à compenser l’énergie perdue par frottement dans la conduite, le filtre et le clapet.'),
      F('à aspirer l’eau du puits vers la pompe', '« Aspirer » décrit ce qu’on voit, pas le rôle énergétique : la pompe fournit de l’énergie à l’eau.'),
      F('à créer de la pression dans la conduite, sans que l’eau ait besoin de monter', 'L’eau doit bien monter de 30 m : c’est l’essentiel de l’énergie à fournir.'),
      F('à faire monter l’eau de 30 m, les frottements étant sans effet', 'Les pertes de charge existent : la conduite, le filtre et le clapet font perdre de l’énergie à l’eau, que la pompe doit compenser.'),
    ],
    justification: { q: 'On remplace la conduite par une conduite plus large, avec moins de pertes de charge, au même débit. La puissance que la pompe doit fournir à l’eau…', options: [
      V('diminue, mais ne devient pas nulle', 'Il faut toujours monter l’eau de 30 m ; seule la part qui compensait les pertes de charge diminue.'),
      F('devient nulle, car l’eau ne frotte presque plus sur les parois', 'Même sans aucun frottement, il faut fournir de l’énergie pour monter l’eau de 30 m.'),
      F('reste la même, car la hauteur à monter n’a pas changé', 'La hauteur ne change pas, mais les pertes de charge à compenser diminuent.'),
    ] } },
];
