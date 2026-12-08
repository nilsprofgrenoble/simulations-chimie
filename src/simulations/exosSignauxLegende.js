// S'APP « compléter un schéma-bloc » (Transmission de signaux numériques) : représenter la situation par un schéma = capacité du S'approprier.
const DOM = 'Transmission de signaux numériques';
const TERMES = [
  ['capt', 'Photorésistance'], ['pont', 'Pont diviseur de tension'], ['can', 'Convertisseur A/N'], ['prog', 'Programme Arduino'], ['ecran', 'Écran LCD'],
  ['cna', 'Convertisseur N/A'], ['ampli', 'Amplificateur de puissance'],
];
export const EXERCICES = [{
  id: 'sig-chaine-eclairement', domaine: DOM, niveau: 1, titre: 'Compléter la chaîne de mesure d’un éclairement',
  construire: () => ({
    enonce: 'Pour afficher l’éclairement d’une salle, on utilise une photorésistance dont la résistance dépend de la lumière. Sa résistance est transformée en tension, puis une carte Arduino convertit cette tension en nombre, calcule l’éclairement et l’envoie à un écran.',
    etapes: [{
      id: 'chaine', type: 'legende', schema: 'chaine', titre: 'Compléter le schéma-bloc', q: 'Complétez la chaîne de mesure : placez chaque étiquette dans le bloc qui convient. Deux étiquettes ne servent pas.',
      aide: 'Suivez le signal : sa nature est écrite au-dessus de chaque flèche (résistance, tension, nombre, éclairement). Chaque bloc transforme le signal qui arrive en celui qui sort.',
      signaux: ['résistance|variable', 'tension|analogique', 'nombre|binaire', 'éclairement|calculé'],
      zones: [{ id: 'bloc0', bonne: 'capt' }, { id: 'bloc1', bonne: 'pont' }, { id: 'bloc2', bonne: 'can' }, { id: 'bloc3', bonne: 'prog' }, { id: 'bloc4', bonne: 'ecran' }],
      termes: TERMES,
      expl: 'La photorésistance (capteur) donne une résistance ; le pont diviseur la transforme en tension ; le convertisseur analogique-numérique transforme la tension en nombre ; le programme calcule l’éclairement ; l’écran l’affiche. Un convertisseur N/A ferait l’inverse et un amplificateur de puissance n’a pas de rôle ici.',
    }],
    retenir: ['Une chaîne de mesure transforme, bloc après bloc, une grandeur physique en un signal électrique, puis en nombre exploitable par un programme.'],
  }),
}];
