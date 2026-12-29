// Ce que représente chaque élément des schémas (vues à la loupe et films) : un dessin garde la même couleur d'un bout à l'autre,
// la couleur suffit donc à nommer ce que l'on touche. `L` : toutes les loupes, `I` : précisions pour un ingrédient, `F` : le film.
// null = décor, sans nom. produits.test.mjs vérifie que chaque couleur dessinée est nommée (ou déclarée comme décor).
export const couleurDe = c => (c && c.startsWith('rgb(') ? 'rgb' : c);

const TETE = 'Tête du tensioactif, qui aime l’eau', QUEUE = 'Queue du tensioactif, qui aime le gras';
const BACT = { '#6ea35f': 'Bactérie', '#2f5a26': 'Bactérie' };
const EAU = 'Eau', AIR = 'Air', O2 = 'Molécule de dioxygène';
const AMPHI = { '#5b1fa6': TETE, '#7a4a00': QUEUE };
const THERMO = { '#e2401c': 'Température', '#d9dbe6': 'Thermomètre', '#fff': 'Thermomètre' };

// Les couleurs présentes dans un dessin (le remplissage, à défaut le trait)
export const couleurs = s => [...s.replace(/<defs>.*?<\/defs>/g, '').matchAll(/<(path|circle|rect|ellipse|polygon)\b([^>]*)>/g)].map(([, , a]) => { const r = a.match(/\sdata-c="([^"]*)"/)?.[1]; if (r) return couleurDe(r); const f = a.match(/\sfill="([^"]*)"/)?.[1], c = a.match(/\sstroke="([^"]*)"/)?.[1]; return couleurDe(f && f !== 'none' ? f : c); }).filter(c => c && c !== 'none');

export const LEGENDES = {
  peinture: {
    L: { '#a6d8f3': EAU, '#fff': 'Grain de pigment blanc', '#a9b2f4': 'Liant (particule ou film de polymère)', '#5560cf': null, '#b9826b': 'Mur', '#efeafc': AIR, '#e3e6fb': 'Vide rempli d’air', '#ff7a00': 'Rayon de lumière', ...BACT },
    I: { charge: { '#e6dcc3': 'Grain de charge' }, disp: { '#d2361a': 'Charge électrique négative' }, epais: { '#7a5cff': 'Longue molécule d’épaississant' }, coal: { '#7f8aec': 'Chaîne de polymère' } },
    F: { '#fdf1ee': AIR, '#8fd0f2': EAU, '#a9b2f4': 'Liant (polymère)', rgb: 'Liant (polymère)', '#fff': 'Grain de pigment blanc', '#2436c9': 'Eau qui s’évapore', '#b9826b': 'Mur', '#9c6852': 'Mur' },
  },
  creme: {
    L: { '#a6d8f3': EAU, '#ffcf4a': 'Huile (corps gras)', '#c98a08': 'Huile (corps gras)', ...AMPHI, ...BACT },
    I: {
      gras: { '#ff7a00': 'Rayon de lumière', '#7fb4d6': 'Réseau de gélifiant' },
      humec: { '#f1ecff': AIR, '#1c1440': 'Molécule de glycérol', '#e23b3b': 'Molécule de glycérol', '#2b7fae': 'Eau qui s’évapore' },
      epais: { '#1d8f84': 'Longue molécule d’épaississant' },
      antiox: { '#ff7a00': 'Vitamine E (antioxydant)', '#e23b3b': O2, '#d9a017': 'Huile oxydée', '#a3200d': 'Molécule oxydée' },
    },
    F: { '#a6d8f3': EAU, '#ffcf4a': 'Huile', '#c98a08': 'Huile', '#e6e8f2': 'Hélice du mélangeur', ...AMPHI },
  },
  dentifrice: {
    L: { '#a6d8f3': EAU, '#fffdf4': 'Émail de la dent', '#d9e2ee': 'Grain abrasif de silice', ...AMPHI },
    I: {
      abrasif: { '#e5bd55': 'Plaque dentaire', '#9a7416': 'Plaque dentaire', '#0b5c8a': 'Mouvement de la brosse' },
      eau: { '#2fb5a8': 'Réseau de gélifiant', '#f3fffb': AIR },
      humec: { '#f3fffb': AIR, '#1c1440': 'Molécule de sorbitol', '#e23b3b': 'Molécule de sorbitol', '#2b7fae': 'Eau qui s’évapore' },
      epais: { '#1d8f84': 'Réseau de gélifiant' },
      tensio: { '#fff': 'Bulle d’air', '#5aa9c9': 'Bulle d’air', '#2b7fae': 'Bulle qui remonte' },
      fluor: { '#12a37a': 'Ion fluorure F⁻', '#5560cf': 'Ion calcium Ca²⁺', '#e23b3b': 'Ion H⁺ d’un acide' },
    },
    F: { '#f3fffb': AIR, '#0b5c8a': 'Brosse', '#eafff8': 'Pâte dentifrice', '#2fb5a8': 'Réseau de gélifiant', '#d9e2ee': 'Grain abrasif de silice', '#1c1440': 'Tube et piston', '#e2401c': 'Pression exercée', '#fff': 'Jauge de pression' },
  },
  shampoing: {
    L: { '#a6d8f3': EAU, '#7a4526': 'Cheveu', '#4c2814': 'Cheveu', '#9a5c36': 'Écaille du cheveu', '#ffcf4a': 'Sébum (gras)', '#c98a08': 'Sébum (gras)', '#ffefc2': 'Cœur gras d’une micelle', ...AMPHI, ...BACT },
    I: {
      ampho: { '#f2c9a8': 'Peau', '#b9805a': 'Peau', '#f0a58c': 'Peau irritée', '#c2452c': 'Peau irritée', '#ff7a00': 'Tête du co-tensioactif' },
      sel: { '#12a37a': 'Ion sodium Na⁺', '#ffefc2': 'Micelle' },
      cond: { '#12867a': 'Polymère conditionneur', '#e2401c': 'Charge positive', '#fff': 'Charge négative' },
      acide: { '#ff7a00': 'Rayon de lumière' },
    },
    F: { '#a6d8f3': EAU, '#7a4526': 'Cheveu', '#9a5c36': 'Écaille du cheveu', '#ffcf4a': 'Sébum (gras)', ...AMPHI },
  },
  ciment: {
    L: { '#a6d8f3': EAU, '#8d877b': 'Grain de ciment', '#d9572b': 'Hydrates qui poussent', '#f0cdb4': 'Pâte durcie par les hydrates', '#e0b565': 'Grain de sable', '#8a6420': 'Grain de sable', '#b9b5ac': 'Pâte de ciment', '#8f98a8': 'Gravillon' },
    I: {
      gypse: { '#6e8fb0': 'Aluminate de calcium', '#fff': 'Gypse', '#f2a27f': 'Plaquette d’hydrate' },
      eau: { '#f8f0dd': AIR },
      sable: { '#1c1440': 'Vide' }, gravier: { '#1c1440': 'Fissure' },
      fluid: { '#12a37a': 'Molécule de fluidifiant', '#2b7fae': 'Eau piégée entre les grains' },
      air: { '#fff': 'Bulle d’air', '#5aa9c9': 'Bulle d’air', '#bfe6ff': 'Glace', '#1c6fb5': 'Glace', '#1c1440': 'Fissure' },
    },
    F: { '#a6d8f3': EAU, '#8d877b': 'Grain de ciment', '#d9572b': 'Hydrates qui poussent', '#f0cdb4': 'Pâte durcie par les hydrates' },
  },
  comprime: {
    L: { '#f3e4d3': 'Vide entre les grains', '#fffaf0': 'Excipients (diluant)', '#d6266f': 'Principe actif' },
    I: {
      liant: { '#ff9a2e': 'Liant' },
      delit: { '#bfe3f6': EAU, '#7fd8cc': 'Fibre de délitant', '#12867a': 'Fibre de délitant', '#2b7fae': 'Eau qui entre mal' },
      lubri: { '#aab4c4': 'Poinçon en acier', '#ff9a2e': 'Lamelle de lubrifiant' },
      ent: { '#ffd9b0': 'Liquide acide de l’estomac', '#fffaf0': 'Cœur du comprimé', '#f08a3c': 'Film gastro-résistant', '#8a3b06': 'Chaîne du polymère', '#e23b3b': 'Ion H⁺' },
      plast: { '#ffd9b0': 'Liquide acide de l’estomac', '#fffaf0': 'Cœur du comprimé', '#f08a3c': 'Film gastro-résistant', '#8a3b06': 'Chaîne du polymère', '#e23b3b': 'Ion H⁺', '#7a5cff': 'Molécule de plastifiant' },
    },
    F: { '#ffd9b0': 'Liquide acide de l’estomac', '#bfe3f6': 'Liquide de l’intestin, moins acide', '#e23b3b': 'Ion H⁺', '#f08a3c': 'Film gastro-résistant', '#fffaf0': 'Cœur du comprimé', '#d6266f': 'Principe actif', '#9a94a6': 'Principe actif dégradé' },
  },
  solaire: {
    L: { '#fff8dc': 'Couche de crème', '#f6cfae': 'Peau', '#fff': 'Grain de filtre minéral', '#e0246e': 'Rayon UVB', '#6a3fd6': 'Rayon UVA', '#e2401c': 'Chaleur', '#ffcf4a': 'Gouttelette d’huile avec ses filtres', '#c98a08': 'Gouttelette d’huile avec ses filtres' },
    I: {
      uvb: { '#ffc0d8': 'Molécule de filtre UVB' }, uva: { '#cdbdff': 'Molécule de filtre UVA' },
      stab: { '#cdbdff': 'Molécule de filtre UVA', '#ffcf9a': 'Photostabilisant', '#ff7a00': 'Énergie transférée' },
      film: { '#0b7fb5': 'Film de polymère', '#58b6e8': EAU },
      emul: { '#a6d8f3': EAU, ...AMPHI },
    },
    F: { '#eaf6ff': AIR, '#f6cfae': 'Peau', '#fffdf2': 'Couche de crème', '#e0246e': 'Rayon UVB', '#6a3fd6': 'Rayon UVA' },
  },
  flan: {
    L: { '#fff6e2': 'Lait', '#d5ecf8': 'Eau', '#d1361f': 'Chaîne de carraghénane', '#c9b6ff': 'Micelle de caséines (protéines du lait)', '#6a4fc0': 'Micelle de caséines (protéines du lait)', '#ffffffcc': 'Grain d’amidon gonflé', '#5a92b8': null },
    I: {
      sucre: { '#ffe28a': 'Molécules de saccharose' }, cacao: { '#7b3f1d': 'Grain de cacao' },
      amidon: { '#2b7fae': 'Eau chassée du gel', '#a5714d': null }, creme: { '#ffcf4a': 'Globule de matière grasse', '#c98a08': 'Globule de matière grasse' },
    },
    F: { '#fff6e2': 'Lait', '#d1361f': 'Chaîne de carraghénane', '#c9b6ff': 'Micelle de caséines', '#6a4fc0': 'Micelle de caséines', '#7b3f1d': 'Grain de cacao', '#ffffffcc': 'Grain d’amidon', ...THERMO },
  },
  rouge: {
    L: { '#f6e2a0': 'Huile', '#fff6d8': 'Cristal de cire', '#f7e3a1': 'Cristal de cire', '#c4122f': 'Grain de pigment' },
    I: {
      pate: { '#e9b86a': 'Corps pâteux', '#ffcf4a': 'Goutte d’huile qui suinte', '#fff': AIR, '#1c1440': 'Surface du bâton' },
      antiox: { '#ff7a00': 'Vitamine E (antioxydant)', '#e23b3b': O2, '#d9a017': 'Huile oxydée', '#a3200d': 'Molécule oxydée' },
    },
    F: { '#f6e2a0': 'Huile', '#fff6d8': 'Cristal de cire', '#c98a08': 'Cire fondue', '#c4122f': 'Grain de pigment', ...THERMO },
  },
  mousse: {
    L: { '#a6d8f3': EAU, '#ffffff': 'Bulle de gaz', ...AMPHI },
    I: {
      eau: { '#fff6d8': 'Mélange sec', '#f7e3a1': 'Grain de corps gras' },
      base: { '#7a4a00': 'Acide palmitique : la chaîne grasse', '#e23b3b': 'Acide palmitique : la tête acide', '#3f7fd0': 'Base ionisée', '#fff': 'Base ionisée', '#f7e3a1': 'Grain d’acide palmitique' },
      gaz: { '#d8e8f5': 'Liquide sans gaz', '#ffcf4a': 'Gouttelette de corps gras' },
      glyc: { '#eef7fb': AIR, '#1c1440': 'Molécule de glycérine', '#e23b3b': 'Molécule de glycérine', '#2b7fae': 'Eau qui s’évapore' },
      epais: { '#1d8f84': 'Réseau d’épaississant', '#2b7fae': 'Eau qui s’écoule' },
    },
    F: { '#a6d8f3': 'Liquide à base d’eau', '#b8d7ea': 'Petite bulle de gaz', '#ffffff': 'Bulle de gaz', '#5b1fa6': TETE },
  },
  vernis: {
    L: { '#f6e9ff': AIR, '#3b2f7a': 'Chaîne de nitrocellulose', '#e7b4cf': 'Film de vernis', '#c0147a': 'Grain de pigment', '#f8d9cc': 'Ongle' },
    I: {
      solv: { '#f6e9ff': 'Vernis liquide', '#8fd0f2': 'Molécule de solvant', '#fff': 'Molécule de solvant' },
      plast: { '#f6e9ff': 'Film de vernis', '#7a5cff': 'Molécule de plastifiant' },
      resine: { '#ffb12e': 'Résine', '#8d0f59': 'Décollement' },
      thix: { '#2fb5a8': 'Épaississant thixotrope', '#eef2ff': 'Liquide sans couleur' }, pig: { '#eef2ff': 'Film sans couleur' },
    },
    F: { '#fdf0f7': AIR, '#f8d9cc': 'Ongle', '#e7b4cf': 'Film de vernis', '#c0147a': 'Grain de pigment', '#b98470': null, '#3b2f7a': 'Chaîne de nitrocellulose', '#7a5cff': 'Molécule de plastifiant', '#8fd0f2': 'Molécule de solvant', '#fff': 'Molécule de solvant' },
  },
  lasure: {
    L: { '#a6d8f3': AIR, '#d9a25e': 'Bois', '#a9743a': 'Veine du bois', '#e2a45a': 'Film de lasure', '#6b2d0c': 'Chaîne de résine alkyde', '#58b6e8': 'Eau', '#1c6fb5': 'Eau qui pénètre' },
    I: {
      solv: { '#8a4a12': 'Paquet de résine non dissoute' },
      siccatif: { '#fff1df': 'Film de lasure', '#d1361f': 'Liaison entre deux chaînes', '#2f6fd0': 'Siccatif (sel de cobalt)', '#e23b3b': O2 },
      antipeau: { '#c98a3a': 'Lasure dans le pot', '#3aa86a': 'Anti-peau (DEHA)', '#2f6fd0': 'Siccatif (sel de cobalt)', '#7a3d0d': 'Peau durcie', '#d1361f': 'Liaison entre deux chaînes', '#e23b3b': O2 },
      uv: { '#b5541a': 'Grain d’oxyde de fer', '#6a3fd6': 'Rayon ultraviolet', '#a8a49c': 'Bois grisé' },
      hydro: { '#fff3c4': 'Cire hydrofuge' }, fongi: { '#1f2a1c': 'Champignon' },
    },
    F: { '#a6d8f3': AIR, '#d9a25e': 'Bois', '#a9743a': 'Veine du bois', '#7a5228': null, '#e2a45a': 'Lasure', '#6b2d0c': 'Chaîne de résine alkyde', '#8fd0f2': 'White spirit (solvant)', '#2f6fd0': 'Siccatif (sel de cobalt)', '#3aa86a': 'Anti-peau (DEHA)', '#7a3d0d': 'Peau durcie', '#cfd6e2': 'Pot fermé', '#d1361f': 'Liaison entre deux chaînes', '#e23b3b': O2 },
  },
  lessive: {
    L: { '#a6d8f3': EAU, '#f4f0e4': 'Fibre de coton' },
    I: {
      tensio: { '#ffcf4a': 'Graisse emportée dans une micelle', '#e6c34a': 'Tache de graisse', '#c98a08': 'Tache de graisse', ...AMPHI },
      enz: { '#a3161c': 'Protéine de la tache de sang', '#3aa86a': 'Enzyme (protéase)' },
      blanc: { '#e9e6dc': 'Molécule décolorée', '#8a5a2b': 'Molécule colorée (café)', '#e23b3b': 'Peroxyde d’hydrogène', '#fff': 'Peroxyde d’hydrogène' },
      zeo: { '#e8e2d0': 'Cage de zéolithe', '#5560cf': 'Ion calcium Ca²⁺', '#f2b84b': 'Ion sodium Na⁺', '#b9b5ac': 'Calcaire déposé' },
      carb: { '#9a948a': 'Salissure', '#fff': 'Charge négative', '#1c1440': 'Charge négative', '#2334a8': 'Répulsion' },
      azur: { '#1c1440': 'Obscurité (lampe à UV)', '#7fa8ff': 'Azurant optique', '#b36bff': 'Rayon ultraviolet', '#6aa0ff': 'Lumière bleue émise' },
      antim: { '#fff': 'Bulle de mousse', '#6aa9cf': 'Bulle de mousse', '#2fb5a8': 'Grain d’antimousse' },
    },
    F: { '#a6d8f3': EAU, '#f4f0e4': 'Fibre de coton', '#a3161c': 'Protéine de la tache de sang', '#3aa86a': 'Enzyme (protéase)' },
  },
  encre: {
    L: { '#2456c9': 'Molécule de colorant', '#a6d8f3': EAU, ...BACT },
    I: {
      eau: { '#fff': AIR }, glyc: { '#fff': AIR, '#7fa0e8': 'Encre', '#aab4c4': 'Paroi de la buse', '#e23b3b': 'Molécule de glycérol', '#8a7a5c': 'Bouchon de colorant sec', '#2b7fae': 'Eau qui s’évapore' },
      tensio: { '#fff': AIR, '#7fa0e8': 'Goutte d’encre', '#2456c9': 'Goutte d’encre', '#fbfaf5': 'Papier', '#e9e3d0': 'Fibre de cellulose', ...AMPHI },
      penetr: { '#fff': AIR, '#7fa0e8': 'Encre', '#2456c9': 'Encre', '#fbfaf5': 'Papier', '#e9e3d0': 'Fibre de cellulose', '#12a37a': 'Agent pénétrant' },
      tampon: { '#ff9a2e': 'Espèce tampon' },
    },
    F: { '#eef1f8': AIR, '#7fa0e8': 'Encre', '#7d879c': null, '#2456c9': 'Molécule de colorant', '#aab4c4': 'Paroi de la buse', '#e2401c': 'Résistance chauffante', '#6b7280': 'Résistance chauffante', '#fff': 'Bulle de vapeur', '#fbfaf5': 'Papier', '#e9e3d0': 'Fibre de cellulose', '#8a7a5c': 'Bouchon de colorant sec' },
  },
  sirop: {
    L: { '#a6d8f3': EAU, '#fff': 'Molécule de paracétamol', '#e23b3b': 'Molécule de paracétamol', '#3f7fd0': 'Molécule de paracétamol', '#7a3fd0': 'Polyéthylène glycol (PEG)', '#d9342f': 'Molécule d’eau', '#fdfdfd': 'Molécule d’eau', '#ffe28a': 'Sucre', ...BACT },
    I: { eau: { '#fff1d0': 'Poudre sèche' }, acide: { '#f4c2d8': 'Molécule de conservateur' } },
    F: { '#a6d8f3': EAU, '#fff': 'Molécule de paracétamol', '#e23b3b': 'Molécule de paracétamol', '#3f7fd0': 'Molécule de paracétamol', '#7a3fd0': 'Polyéthylène glycol (PEG)', '#d9342f': 'Molécule d’eau', '#fdfdfd': 'Molécule d’eau' },
  },
};

// Noms pour une vue : ing = clé d'un ingrédient (loupe), ou rien pour le film
export const nomsDe = (produit, ing) => { const l = LEGENDES[produit]; return ing ? { ...l.L, ...l.I[ing] } : l.F; };
