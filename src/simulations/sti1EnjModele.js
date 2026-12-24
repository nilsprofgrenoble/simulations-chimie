// Modèle de la simulation 495 « L'énergie et ses enjeux » (1re STI2D).
// Capacités : formes d'énergie et sources ; puissance, énergie, durée (E = P × Δt) ; ordres de grandeur des puissances ;
// conversions et chaînes énergétiques ; stockage ; conservation de l'énergie ; rendement ; ressource renouvelable.
export const NB = '\u00a0';
export const nbf = (x, d = 2) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d });

// Convertisseurs : entrée (forme, source), sortie (forme utile), type de conversion, rendement usuel (ordre de grandeur).
export const CONVERTISSEURS = {
  panneau: { nom: 'panneau photovoltaïque', source: 'le Soleil', entree: 'rayonnante', sortie: 'électrique', type: 'photoélectrique', eta: 0.2, renouvelable: true },
  eolienne: { nom: 'éolienne', source: 'le vent', entree: 'cinétique', sortie: 'électrique', type: 'électromécanique', eta: 0.45, renouvelable: true },
  turbine: { nom: 'turbine et alternateur d’un barrage', source: 'l’eau retenue', entree: 'potentielle', sortie: 'électrique', type: 'électromécanique', eta: 0.9, renouvelable: true },
  moteur: { nom: 'moteur électrique', source: 'le réseau électrique', entree: 'électrique', sortie: 'mécanique', type: 'électromécanique', eta: 0.9, renouvelable: null },
  batterie: { nom: 'batterie qui se décharge', source: 'la batterie chargée', entree: 'chimique', sortie: 'électrique', type: 'électrochimique', eta: 0.9, renouvelable: null },
  essence: { nom: 'moteur à essence', source: 'le pétrole', entree: 'chimique', sortie: 'mécanique', type: 'thermodynamique', eta: 0.3, renouvelable: false },
};
export const TYPES = ['électromécanique', 'photoélectrique', 'électrochimique', 'thermodynamique'];

// Puissances : ordres de grandeur, en watts.
export const PUISSANCES = [
  { id: 'led', nom: 'ampoule à DEL', P: 10, secteur: 'habitat' },
  { id: 'velo', nom: 'vélo électrique', P: 250, secteur: 'transports' },
  { id: 'radiateur', nom: 'radiateur', P: 2000, secteur: 'habitat' },
  { id: 'voiture', nom: 'voiture électrique', P: 1e5, secteur: 'transports' },
  { id: 'eolienne', nom: 'grande éolienne', P: 2e6, secteur: 'énergie' },
  { id: 'tgv', nom: 'TGV', P: 1e7, secteur: 'transports' },
  { id: 'reacteur', nom: 'réacteur nucléaire', P: 1e9, secteur: 'énergie' },
];
export const puissanceTexte = P => (P >= 1e9 ? `${nbf(P / 1e9)}${NB}GW` : P >= 1e6 ? `${nbf(P / 1e6)}${NB}MW` : P >= 1e3 ? `${nbf(P / 1e3)}${NB}kW` : `${nbf(P)}${NB}W`);

export const energieWh = (P, h) => P * h;                       // W × h → W·h
export const duree = (Wh, P) => Wh / P;                          // h
export const enJoules = Wh => Wh * 3600;
export const rendement = (utile, recue) => utile / recue;
export const chaine = (...etas) => etas.reduce((p, e) => p * e, 1);
export const bilan = (k, Pin) => { const u = CONVERTISSEURS[k].eta * Pin; return { utile: u, pertes: Pin - u }; };

// Appareils pour l'exploration de l'énergie consommée.
export const APPAREILS = [['led', 'Ampoule à DEL', 10], ['box', 'Box internet', 12], ['ordi', 'Ordinateur portable', 60], ['lave', 'Lave-linge (chauffage de l’eau)', 2000], ['radiateur', 'Radiateur', 2000]];

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function tirageDefi(genre, avant, rnd = Math.random) {
  for (let i = 0; i < 40; i++) {
    let d;
    if (genre === 'energie') { const P = choisir([500, 1000, 1500, 2000, 2500], rnd), h = choisir([2, 3, 4, 5, 6], rnd); d = { genre, P, h, vrai: P * h / 1000 }; }
    else if (genre === 'rendement') { const recue = choisir([200, 500, 800, 1000, 2000], rnd), e = choisir([0.15, 0.2, 0.25, 0.3, 0.45, 0.6, 0.8, 0.9], rnd); d = { genre, recue, utile: Math.round(recue * e), vrai: e * 100 }; }
    else if (genre === 'conversion') { const k = choisir(Object.keys(CONVERTISSEURS), rnd); d = { genre, k, vrai: CONVERTISSEURS[k].type }; }
    else { const x = choisir(PUISSANCES, rnd); d = { genre: 'ordre', id: x.id, vrai: x.P }; }
    if (!avant || JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return avant;
}
export const ORDRES = [10, 250, 2000, 1e5, 2e6, 1e7, 1e9];
