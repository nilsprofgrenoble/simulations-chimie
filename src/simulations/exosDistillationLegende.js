// S'APP « compléter le schéma d'un montage de distillation fractionnée » (Distillation) : représenter la situation par un schéma = capacité du S'approprier.
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
export const EXERCICES = [{
  id: 'dist-legende-montage', domaine: 'Distillation', niveau: 1, titre: 'Compléter le schéma d’un montage de distillation fractionnée',
  construire: () => ({
    enonce: 'Pour séparer un mélange d’éthanol et d’eau, on utilise un montage de distillation fractionnée : le mélange est chauffé dans un ballon, les vapeurs montent dans une colonne à pointes (de Vigreux), passent devant un thermomètre, puis sont condensées par un réfrigérant à eau. Le liquide obtenu, le distillat, est recueilli dans un erlenmeyer.',
    etapes: [
      {
        id: 'dist', type: 'legende', schema: 'distillation', titre: 'Compléter le schéma', q: 'Placez chaque nom à l’endroit du montage qui convient. Deux étiquettes ne servent pas.',
        aide: 'Suivez le trajet du mélange : il part du ballon chauffé, monte dans la colonne, passe devant le thermomètre, se condense dans le réfrigérant puis tombe dans le récipient.',
        zones: [{ id: 'ballon', bonne: 'ballon' }, { id: 'colonne', bonne: 'vigreux' }, { id: 'thermo', bonne: 'thermo' }, { id: 'refrigerant', bonne: 'refri' }, { id: 'recepteur', bonne: 'erlen' }],
        termes: [['ballon', 'Ballon contenant le mélange'], ['vigreux', 'Colonne de Vigreux'], ['thermo', 'Thermomètre'], ['refri', 'Réfrigérant à eau'], ['erlen', 'Erlenmeyer (distillat)'], ['ampoule', 'Ampoule à décanter'], ['burette', 'Burette graduée']],
        expl: 'Le mélange est chauffé dans le ballon ; les vapeurs montent dans la colonne de Vigreux (qui favorise la séparation) ; le thermomètre mesure la température des vapeurs ; le réfrigérant à eau les condense ; le distillat est recueilli dans l’erlenmeyer. L’ampoule à décanter et la burette n’ont pas de rôle dans ce montage.',
      },
      {
        id: 'thermo', titre: 'Le thermomètre', q: 'Où doit se trouver le bulbe du thermomètre ?',
        aide: 'On veut connaître la température de la vapeur qui part vers le réfrigérant, pas celle du liquide.',
        o: [
          V('À la sortie de la colonne, dans les vapeurs qui partent vers le réfrigérant', 'Il indique la température de la vapeur qui distille, donc la température d’ébullition du constituant qui passe.'),
          F('Dans le liquide du ballon', 'Il donnerait la température du mélange, qui n’est pas celle de la vapeur qui distille.'),
          F('Dans le réfrigérant, au contact de l’eau', 'Il indiquerait la température de l’eau de refroidissement, sans lien avec l’ébullition.'),
        ],
      },
      {
        id: 'eau', titre: 'Le sens de l’eau', q: 'Dans quel sens l’eau circule-t-elle dans le réfrigérant ?',
        aide: 'Pour que le réfrigérant soit toujours plein d’eau, il faut remplir la gaine par le bas.',
        o: [
          V('Elle entre par le bas et sort par le haut', 'La gaine reste pleine d’eau, et l’eau la plus froide est au contact de la vapeur qui se condense.'),
          F('Elle entre par le haut et sort par le bas', 'L’eau s’écoulerait librement par gravité : la gaine ne serait pas pleine et le refroidissement serait mauvais.'),
          F('Le sens n’a aucune importance', 'Le sens compte : un remplissage par le bas garantit une gaine pleine et un bon échange de chaleur.'),
        ],
      },
    ],
    retenir: ['Dans une distillation, le mélange est chauffé dans le ballon, les vapeurs sont condensées dans le réfrigérant et le distillat est recueilli.', 'Le thermomètre est placé dans les vapeurs, à la sortie de la colonne ; l’eau du réfrigérant entre par le bas.'],
  }),
}];
