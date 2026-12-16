import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Polices hébergées avec le site (aucune requête vers Google Fonts)
import '@fontsource/outfit/latin-400.css'
import '@fontsource/outfit/latin-600.css'
import '@fontsource/outfit/latin-700.css'
import '@fontsource/outfit/latin-800.css'
import '@fontsource/playfair-display/latin-700.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-600.css'
import './index.css'
import App from './App.jsx'
import { GardeRacine } from './GardeRacine.jsx'
import { demarrerSynchro } from './etatsParcours.js'
import { nettoyerMemoDirect } from './simulations/memoDirect.js'
import { nettoyerProgres } from './simulations/progresDirect.js'

// Progression des parcours : un élève connecté la retrouve sur n'importe quel appareil (voir etatsParcours.js)
demarrerSynchro()
// Questions d'une séance avec code gardées sur ce téléphone jusqu'au soir : une entrée périmée est effacée dès l'ouverture du site (voir memoDirect.js)
nettoyerMemoDirect()
nettoyerProgres()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GardeRacine><App /></GardeRacine>
  </StrictMode>,
)

// Application installable et utilisable hors connexion (voir public/sw.js)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}) })
}
