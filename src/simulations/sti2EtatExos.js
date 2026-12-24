// Exercices de terminale STI2D, chapitre « Propriétés des matériaux » (changements d’état). Préfixe : sti2etat-.
// Ils accompagnent la simulation 501 ; les S'APP ne calculent jamais.
export const STI2ETAT_DOM = 'Changements d’état (Tle STI2D)';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, domaine: STI2ETAT_DOM, niveau: 2, verdict: VERDICT(o.plausible, o.ver) });
const dessin = (vue, titre, plus = {}) => ({ type: 'sti2Etat', vue, titre, ...plus });

export const STI2ETAT_SIT = [
  { id: 'sti2etat-sapp-glaciere', domaine: STI2ETAT_DOM, niveau: 1, titre: 'La glacière du pique-nique',
    construire: () => ({
      enonce: 'Une famille pose 500 g de glaçons à 0 °C dans une glacière bleue de 30 L. L’énergie massique de fusion de la glace vaut 334 000 J·kg⁻¹. Elle veut savoir quelle énergie ces glaçons peuvent absorber avant d’avoir tous fondu.',
      schema: dessin('molecules', 'La glace', { etat: 'solide' }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que cherche la famille ?', aide: 'La question parle d’absorber avant de fondre.',
          o: [F('La température des glaçons', 'Elle est donnée : 0 °C.'), V('L’énergie de fusion des glaçons', 'Celle qu’ils reçoivent en fondant.'), F('La masse d’eau obtenue', 'Elle reste celle de la glace.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Elle ne concerne pas les glaçons eux-mêmes.',
          o: [F('La masse de 500 g', 'Elle donne la quantité à fondre.'), F('La valeur 334 000 J·kg⁻¹', 'C’est l’énergie pour 1 kg.'), V('Le volume de 30 L', 'Il ne change pas l’énergie de fusion.')] },
        { id: 'traduire', titre: 'La relation', q: 'Quelle relation convient ?', aide: 'La température ne change pas pendant la fusion.',
          o: [V('Q = m × L', 'Changement d’état à température constante.'), F('Q = m × c × ΔT', 'Ici la température ne varie pas.'), F('Q = m divisée par L', 'L est une énergie par kilogramme.')] },
      ] }) },
  { id: 'sti2etat-sapp-autocuiseur', domaine: STI2ETAT_DOM, niveau: 1, titre: 'Cuire en montagne',
    construire: () => ({
      enonce: 'À 4 000 m d’altitude, la pression de l’air vaut environ 0,6 bar. Un randonneur de 75 kg fait bouillir de l’eau pour ses pâtes et trouve qu’elles cuisent mal. Il veut comprendre pourquoi à l’aide du diagramme d’état.',
      schema: dessin('diagramme', 'La pression de 0,6 bar', { p: 0.6 }),
      schemaEnIndice: true,
      etapes: [
        { id: 'grandeur', titre: 'La grandeur cherchée', q: 'Que faut-il lire sur le diagramme ?', aide: 'Des pâtes cuisent dans une eau qui bout.',
          o: [V('La température d’ébullition à 0,6 bar', 'Sur la courbe liquide-gaz.'), F('La température de fusion à 0,6 bar', 'Il n’est pas question de glace.'), F('La pression à l’intérieur des pâtes', 'Elle n’est pas sur ce diagramme.')] },
        { id: 'tri', titre: 'Le tri des données', q: 'Quelle donnée ne sert pas ?', aide: 'Le diagramme ne dépend pas de la personne.',
          o: [F('La pression de 0,6 bar', 'C’est l’ordonnée du point.'), V('La masse de 75 kg du randonneur', 'Elle ne change rien à l’ébullition.'), F('Le fait que l’eau bout', 'On est sur la courbe liquide-gaz.')] },
        { id: 'traduire', titre: 'La traduction', q: 'Que veut dire « l’eau bout » sur le diagramme ?', aide: 'Deux états coexistent.',
          o: [F('Le point est dans la zone du solide', 'L’eau bouillante n’est pas de la glace.'), F('Le point est au milieu du liquide', 'Loin des courbes, rien ne change.'), V('Le point est sur la courbe liquide-gaz', 'Liquide et gaz sont présents.')] },
      ] }) },
];

export const STI2ETAT_ANA = [
  { id: 'sti2etat-ana-liaisons', domaine: STI2ETAT_DOM, titre: 'La buée sur la vitre',
    enonce: 'De la vapeur d’eau se condense sur une vitre froide.',
    schema: dessin('molecules', 'La vapeur d’eau', { etat: 'gaz' }),
    q: 'Que se passe-t-il entre les molécules ?', options: [
      V('Des liaisons hydrogène se forment', 'Les molécules se rapprochent et se lient.'), F('Des liaisons hydrogène se rompent', 'C’est le sens de la vaporisation.'), F('Les molécules d’eau se cassent', 'Elles restent entières.')],
    justification: { q: 'Et pour la vitre ?', options: [
      F('elle perd de l’énergie au profit de la vapeur', 'C’est la vapeur qui cède de l’énergie.'), F('elle n’échange aucune énergie avec la buée', 'La condensation libère de l’énergie.'), V('elle reçoit l’énergie libérée par la condensation', 'Former des liens libère de l’énergie.')] } },
  { id: 'sti2etat-ana-masse', domaine: STI2ETAT_DOM, titre: 'Trois fois plus de glace',
    enonce: 'On fait fondre un bloc de glace à 0 °C trois fois plus lourd qu’un premier bloc à 0 °C.',
    schema: dessin('molecules', 'La glace', { etat: 'solide' }),
    q: 'Que devient l’énergie de fusion nécessaire ?', options: [
      F('Elle reste la même', 'La masse a changé.'), F('Elle est divisée par trois', 'Plus de glace demande plus d’énergie.'), V('Elle est multipliée par trois', 'Q = m × L, avec trois fois m.')],
    justification: { q: 'Pourquoi ?', options: [
      F('parce que L est multipliée par trois avec la masse', 'L ne dépend pas de la masse.'), V('parce que Q est proportionnelle à la masse m', 'Q = m × L.'), F('parce que la glace fond à une température plus haute', 'Elle fond toujours à 0 °C sous 1 bar.')] } },
  { id: 'sti2etat-ana-pression', domaine: STI2ETAT_DOM, titre: 'Fermer le couvercle',
    enonce: 'Dans un autocuiseur fermé, la pression monte de 1 bar à 2 bar.',
    schema: dessin('diagramme', 'Le diagramme de l’eau', { t: 100, p: 1 }),
    q: 'Que devient la température d’ébullition ?', options: [
      F('Elle diminue', 'La courbe monte quand la température monte.'), V('Elle augmente', 'Vers 120 °C à 2 bar.'), F('Elle reste à 100 °C', '100 °C vaut pour 1 bar.')],
    justification: { q: 'Comment le voit-on ?', options: [
      V('la courbe liquide-gaz va vers la droite quand p monte', 'À p plus forte, T d’ébullition plus haute.'), F('la courbe liquide-gaz est une droite horizontale', 'Elle monte avec la température.'), F('la zone du solide grandit beaucoup avec la pression', 'La fusion change très peu.')] } },
  { id: 'sti2etat-ana-palier', domaine: STI2ETAT_DOM, titre: 'Le thermomètre bloqué',
    enonce: 'On chauffe de l’eau qui bout : le thermomètre reste à 100 °C.',
    schema: dessin('chauffe', 'L’eau qui bout', { m: 0.2, E: 380000 }),
    q: 'Où va l’énergie reçue ?', options: [
      F('Elle est perdue dans le thermomètre', 'Le thermomètre en prend très peu.'), F('Elle fait monter la température de la casserole', 'L’eau reste à 100 °C.'), V('Elle sert à changer l’eau en vapeur', 'Elle rompt les liaisons hydrogène.')],
    justification: { q: 'Quelle relation utiliser ?', options: [
      F('Q = m × c × ΔT avec ΔT = 100 °C', 'La température ne varie plus.'), V('Q = m × L, avec m la masse vaporisée', 'Changement d’état.'), F('Q = m × c, sans la température', 'Il manque L.')] } },
];

export const STI2ETAT_VAL = [
  P({ id: 'sti2etat-val-bouilloire', titre: 'Vider une bouilloire', plausible: false,
    enonce: 'Pour vaporiser 1 kg d’eau déjà à 100 °C, un élève annonce 22 600 J.',
    schema: dessin('molecules', 'L’eau liquide', { etat: 'liquide' }),
    reperes: [['Vaporiser 1 kg d’eau', 'environ 2 millions de J'], ['Une bouilloire de 2 000 W', '2 000 J chaque seconde']],
    estimation: { q: 'Quel ordre de grandeur ?', aide: 'Q = m × L, L vaut 2 260 000 J·kg⁻¹.', conclusion: '1 × 2 260 000 donne 2 260 000 J.', options: [
      F('Environ 20 000 J', 'Il manque un facteur 100.'), F('Environ 200 J', 'Bien trop petit.'), V('Environ 2 000 000 J', '1 × 2 260 000.')] },
    ver: 'La valeur annoncée est cent fois trop petite.',
    q2: 'Combien de temps faut-il environ à 2 000 W ?',
    options: [
      V('environ une vingtaine de minutes', '2 260 000 divisés par 2 000 font 1 130 s.'), F('environ une dizaine de secondes', 'C’est la valeur fausse de l’élève.'), F('environ une journée entière de chauffe', 'Ce serait bien trop long.')] }),
  P({ id: 'sti2etat-val-calorimetre', titre: 'Une mesure au lycée', plausible: true,
    enonce: 'Avec un calorimètre, un groupe trouve pour la fusion de la glace L = 3,1 × 10⁵ J·kg⁻¹.',
    schema: dessin('calorimetre', 'Le calorimètre', { me: 0.2, te: 40, mg: 0.04 }),
    reperes: [['Valeur des tables', '3,34 × 10⁵ J·kg⁻¹'], ['Vaporisation de l’eau', '22,6 × 10⁵ J·kg⁻¹']],
    estimation: { q: 'Quel écart avec la valeur des tables ?', aide: 'Comparez 3,1 et 3,34.', conclusion: 'L’écart est d’environ 7 %.', options: [
      V('Environ 7 %', '0,24 sur 3,34.'), F('Environ 70 %', 'Les deux valeurs sont proches.'), F('Environ 0,1 %', 'L’écart vaut 0,24 sur 3,34.')] },
    ver: 'La mesure est plausible pour une manipulation de lycée.',
    q2: 'Qu’est-ce qui explique souvent un tel écart ?',
    options: [
      F('l’eau ne contient plus de molécules après la fusion', 'Elles sont toujours là.'), V('les échanges avec l’air et le récipient', 'Le calorimètre n’est pas parfait.'), F('la glace fond à 50 °C dans un calorimètre', 'Elle fond à 0 °C.')] }),
  P({ id: 'sti2etat-val-vide', titre: 'Bouillir sans feu', plausible: true,
    enonce: 'Un élève affirme que de l’eau à 20 °C peut bouillir si l’on pompe assez l’air de l’enceinte.',
    schema: dessin('diagramme', 'Le diagramme de l’eau', { t: 20, p: 1 }),
    reperes: [['Ébullition à 1 bar', '100 °C'], ['Ébullition à 0,023 bar', '20 °C']],
    estimation: { q: 'Sous quelle pression cela se produit-il ?', aide: 'Lisez les repères.', conclusion: 'À 20 °C, l’eau bout sous environ 0,023 bar.', options: [
      F('Sous environ 2 bar', 'Une pression forte retarde l’ébullition.'), F('Sous exactement 1 bar', 'Il faudrait 100 °C.'), V('Sous environ 0,02 bar', 'C’est la courbe liquide-gaz à 20 °C.')] },
    ver: 'L’affirmation est juste.',
    q2: 'Cette eau qui bout sous vide est-elle brûlante ?',
    options: [
      F('oui, toute eau qui bout est à 100 °C', '100 °C vaut à 1 bar.'), F('oui, le vide chauffe l’eau qu’il contient', 'Pomper ne chauffe pas.'), V('non, elle reste proche de 20 °C', 'L’ébullition dépend de la pression.')] }),
];
