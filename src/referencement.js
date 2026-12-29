// Titre, description, adresse et données structurées d'une simulation pour les moteurs de recherche.
// Source UNIQUE : utilisée à la fois par App.jsx (mise à jour de l'onglet en cours de navigation) et par vite.config.js (balises écrites en dur
// dans la page statique de chaque simulation). Les deux ne peuvent donc pas diverger.
import { DESCRIPTIONS } from './descriptions.js'
import { cheminSimulation, cheminChapitre, cheminChapitres, aAdressePropre } from './slugs.js'
import { CHAPITRES, NIVEAUX_CHAPITRES } from './chapitres.js'

export const NOM_SITE = 'Paillasse virtuelle'
export const ADRESSE_SITE = 'https://paillasse-virtuelle.fr/'
export const TITRE_ACCUEIL = `Animations, simulations et exercices de physique-chimie — ${NOM_SITE}`
export const DESCRIPTION_ACCUEIL = 'Animations, simulations (TP virtuels) et exercices corrigés de physique-chimie, gratuits, de la Seconde au BTS : Première et Terminale générales, STL, STI2D. Pour les enseignants et leurs élèves.'
const NIVEAUX = { '2GT': 'Seconde', '1G': 'Première', '1STL': 'Première STL', '1STI2D': 'Première STI2D', TG: 'Terminale générale', TSTL: 'Terminale STL', TSTI2D: 'Terminale STI2D', BTS: 'BTS Métiers de la chimie (post-bac, utilisable en IUT)' }


// Série « Apprendre Arduino sans carte » (462, 463, 465, 466) : titre et description écrits pour un ENSEIGNANT qui cherche à s'initier à Arduino
// (le niveau « Première STL » seul laissait croire que la série ne le concernait pas). N'affecte que les balises et l'onglet, pas l'écran des simulations.
export const ARDUINO_SERIE = {
  462: { complement: 'sans carte, pour enseignants et élèves', description: 'Débutez Arduino sans carte ni compte : 1re de 4 courtes simulations (montage, téléversement, programme, pilotage) pour préparer un TP avec capteur. Enseignants et élèves.' },
  463: { complement: 'sans carte, pour enseignants et élèves', description: 'Débutez Arduino sans carte ni compte : 2e de 4 courtes simulations. Brancher la carte, choisir le port, téléverser un programme et dépanner les erreurs. Enseignants et élèves.' },
  465: { complement: 'sans carte, pour enseignants et élèves', description: 'Débutez Arduino sans carte ni compte : 3e de 4 courtes simulations. Lire un programme ligne à ligne, le modifier, comprendre les erreurs du compilateur. Enseignants et élèves.' },
  466: { complement: 'pour enseignants et élèves', description: 'Débutez Arduino sans carte ni compte : 4e de 4 courtes simulations. Piloter la carte depuis l’ordinateur par le moniteur série, avant de passer au vrai montage. Enseignants et élèves.' },
}

// Description coupée à la fin d'une phrase (ou d'une virgule) vers 155 caractères
export const resume = (t, max = 155) => {
  if (!t || t.length <= max) return t || ''
  const c = t.slice(0, max)
  const p = Math.max(c.lastIndexOf('. '), c.lastIndexOf(', '))
  return (p > 70 ? c.slice(0, p) : c.slice(0, c.lastIndexOf(' '))) + '…'
}

// s : { id, label, niveau }. Retourne tout ce qu'il faut pour les balises d'une page de simulation.
export function referencementSimulation(s) {
  const niv = NIVEAUX[s.niveau]
  const suffixe = ` — ${NOM_SITE}`
  const serie = ARDUINO_SERIE[s.id]
  const libelle = serie ? `${s.label} · ${serie.complement}` : niv ? `${s.label} · animation et simulation, physique-chimie ${s.niveau === 'BTS' ? 'BTS' : niv}` : s.label
  const titre = (libelle.length + suffixe.length < 120 ? libelle : libelle.slice(0, 118 - suffixe.length).replace(/[\s,:;]+\S*$/, '') + '…') + suffixe   // titre de page ≤ 119 caractères
  const prefixe = niv && !serie ? `Animation, physique-chimie ${niv} : ` : ''
  const description = serie ? serie.description : `${prefixe}${resume(DESCRIPTIONS[s.label], Math.min(155, 186 - prefixe.length)) || `${s.label}, simulation interactive avec parcours guidé, exploration libre et défi.`}`
  const adresse = ADRESSE_SITE + cheminSimulation(s.id, s.label, '')   // base vide : ADRESSE_SITE contient déjà le chemin de base
  const donnees = {
    '@context': 'https://schema.org', '@type': 'LearningResource', name: s.label, description, url: adresse,
    inLanguage: 'fr', learningResourceType: 'simulation interactive', interactivityType: 'active', isAccessibleForFree: true,
    ...(niv ? { educationalLevel: niv } : {}), author: { '@type': 'Person', name: 'Nils Aronssohn' },
    isPartOf: { '@type': 'WebSite', name: NOM_SITE, url: ADRESSE_SITE },
  }
  return { titre, description, adresse, donnees, texteLong: DESCRIPTIONS[s.label] || '' }
}

// ── Pages de chapitre ─────────────────────────────────────────────────────
export const nomChapitre = c => (c.label || '').replace(/^[^\p{L}\p{N}]+/u, '')
export const niveauChapitre = c => NIVEAUX[c.niveau] || NIVEAUX_CHAPITRES.find(n => n.key === c.niveau)?.label || c.niveau
// Simulations d'un chapitre qui ont leur propre page (dans l'ordre du chapitre) ; sims : [{ id, label }]
export const simsDuChapitre = (c, sims) => c.sims.filter(aAdressePropre).map(id => sims.find(s => s.id === id)).filter(Boolean)
// Un chapitre sans simulation n'est pas proposé aux moteurs (page trop pauvre)
// « Produits formulés à déformuler » n'a pas de simulation dans le catalogue, mais ses produits en sont : il a sa page
export const chapitreIndexable = c => !!c && (c.id === 'bts-produits' || c.sims.some(aAdressePropre))
export const chapitresIndexables = () => CHAPITRES.filter(chapitreIndexable)

export function referencementChapitre(c, sims) {
  const niv = niveauChapitre(c), nom = nomChapitre(c), liste = simsDuChapitre(c, sims)
  const titre = `${nom} : animations, simulations et exercices corrigés, ${niv} — ${NOM_SITE}`
  const description = resume(c.id === 'bts-produits'
    ? `Physique-chimie, ${niv} : peinture, crème, rouge à lèvres, lessive, sirop… Retirez un ingrédient, prévoyez le défaut et regardez pourquoi à la loupe.`
    : `Physique-chimie, ${niv}, « ${nom} » : animations, simulations et exercices corrigés. ${liste.map(s => s.label).join(', ')}.`, 185)
  const adresse = ADRESSE_SITE + cheminChapitre(c.id, '')
  const donnees = {
    '@context': 'https://schema.org', '@type': 'LearningResource', name: nom, description, url: adresse,
    inLanguage: 'fr', isAccessibleForFree: true, educationalLevel: niv, author: { '@type': 'Person', name: 'Nils Aronssohn' },
    isPartOf: { '@type': 'WebSite', name: NOM_SITE, url: ADRESSE_SITE },
  }
  return { titre, description, adresse, donnees }
}

export const LISTE_CHAPITRES = {
  titre: `Tous les chapitres de physique-chimie, de la Seconde au BTS — ${NOM_SITE}`,
  description: 'La liste des chapitres de physique-chimie (Seconde, Première, Terminale, STL, STI2D, BTS) avec leurs animations, simulations et exercices corrigés.',
  adresse: ADRESSE_SITE + cheminChapitres(''),
}
