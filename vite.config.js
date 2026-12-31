import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { lireSimulations } from './scripts/lireSimulations.mjs'
import { aAdressePropre, cheminSimulation, SANS_ADRESSE_PROPRE } from './src/slugs.js'
import { referencementSimulation, referencementChapitre, chapitresIndexables, simsDuChapitre, nomChapitre, niveauChapitre, LISTE_CHAPITRES, ADRESSE_SITE, NOM_SITE, ARDUINO_SERIE, TITRE_ACCUEIL, DESCRIPTION_ACCUEIL } from './src/referencement.js'
import { CHAPITRES, NIVEAUX_CHAPITRES } from './src/chapitres.js'
import { cheminChapitre, cheminChapitres } from './src/slugs.js'
import { indexExos } from './scripts/plugin-index-exos.js'

// ── Adresse publique du site : à changer dans src/referencement.js le jour où le site change de nom de domaine ──
const BASE = new URL(ADRESSE_SITE).pathname           // « /simulations-chimie/ » (ou « / » avec un nom de domaine)
const SUPABASE_DEFAUT = 'https://pqgzlklnynbkgiwmbzdj.supabase.co'

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// ── Pages statiques pour les moteurs de recherche ────────────────────────────────────────────────
// Chaque page est une copie de l'index.html construit, avec SON titre, SA description, son adresse canonique, et un texte lisible SANS
// JavaScript (titre, présentation, vrais liens) placé dans #root : l'application le remplace dès qu'elle s'affiche.
const lien = (adresse, texte) => `<a href="${esc(adresse)}" style="color:#0b4f94">${esc(texte)}</a>`
const listeLiens = l => `<ul>${l.map(([a, t, d]) => `<li>${lien(a, t)}${d ? ` : ${esc(d)}` : ''}</li>`).join('')}</ul>`
const lienSim = s => [referencementSimulation(s).adresse, s.label]
const lienChapitre = c => [ADRESSE_SITE + cheminChapitre(c.id, ''), nomChapitre(c)]
const liensDeBas = () => `<p>${lien(LISTE_CHAPITRES.adresse, 'Tous les chapitres')} · ${lien(ADRESSE_SITE, `Accueil de la ${NOM_SITE}`)}</p>`

function remplacer(html, motif, par, nom) {
  if (!motif.test(html)) throw new Error(`Page statique : balise « ${nom} » introuvable dans index.html`)
  return html.replace(motif, () => par)
}
const avecContenu = (html, contenu) => remplacer(html, /<div id="root"><\/div>/,
  `<div id="root"><div style="max-width:760px;margin:24px auto;padding:0 16px;font-family:system-ui,sans-serif;line-height:1.55;color:#0f172a">${contenu}</div></div>`, 'root')

function page(indexHtml, r, contenu) {
  const donnees = r.donnees ? `\n    <script type="application/ld+json" id="donnees-structurees">${JSON.stringify(r.donnees).replace(/</g, '\\u003c')}</script>` : ''
  let h = indexHtml
  h = remplacer(h, /<title>[\s\S]*?<\/title>/, `<title>${esc(r.titre)}</title>`, 'title')
  h = remplacer(h, /<meta name="description" content="[^"]*" ?\/?>/, `<meta name="description" content="${esc(r.description)}" />`, 'description')
  h = remplacer(h, /<meta property="og:title" content="[^"]*" ?\/?>/, `<meta property="og:title" content="${esc(r.titre)}" />`, 'og:title')
  h = remplacer(h, /<meta property="og:description" content="[^"]*" ?\/?>/, `<meta property="og:description" content="${esc(r.description)}" />`, 'og:description')
  h = remplacer(h, /<meta property="og:url" content="[^"]*" ?\/?>/, `<meta property="og:url" content="${esc(r.adresse)}" />`, 'og:url')
  h = remplacer(h, /<\/head>/, `<meta name="robots" content="index, follow" />\n    <link rel="canonical" href="${esc(r.adresse)}" />${donnees}\n  </head>`, '</head>')
  return avecContenu(h, contenu)
}

function pageDeSimulation(indexHtml, s, toutes) {
  const r = referencementSimulation(s)
  const chapitres = CHAPITRES.filter(c => c.sims.includes(s.id))
  const voisines = [...new Map(chapitres.flatMap(c => simsDuChapitre(c, toutes)).filter(t => t.id !== s.id).map(t => [t.id, t])).values()]
  const serie = ARDUINO_SERIE[s.id] ? toutes.filter(t => ARDUINO_SERIE[t.id] && t.id !== s.id && !voisines.some(v => v.id === t.id)) : []
  return page(indexHtml, r, `<h1>${esc(s.label)}</h1>${r.texteLong ? `<p>${esc(r.texteLong)}</p>` : ''}<p>Animation interactive et simulation gratuite de la ${NOM_SITE} (TP virtuel de physique-chimie), avec des exercices corrigés.</p>`
    + (chapitres.length ? `<h2>Chapitres</h2>${listeLiens(chapitres.map(c => [...lienChapitre(c), niveauChapitre(c)]))}` : '')
    + (voisines.length + serie.length ? `<h2>Simulations voisines</h2>${listeLiens([...voisines, ...serie].map(lienSim))}` : '')
    + liensDeBas())
}

const pageDeChapitre = (indexHtml, c, toutes) => page(indexHtml, referencementChapitre(c, toutes),
  `<h1>${esc(nomChapitre(c))}</h1><p>Physique-chimie, ${esc(niveauChapitre(c))} : animations, simulations (TP virtuels) et exercices corrigés par compétence, gratuits.</p><h2>Simulations du chapitre</h2>`
  + listeLiens(simsDuChapitre(c, toutes).map(s => [...lienSim(s), referencementSimulation(s).texteLong])) + liensDeBas())

const pageListeChapitres = indexHtml => page(indexHtml, LISTE_CHAPITRES, '<h1>Tous les chapitres de physique-chimie</h1>'
  + NIVEAUX_CHAPITRES.map(n => [n, chapitresIndexables().filter(c => c.niveau === n.key)]).filter(([, l]) => l.length)
    .map(([, l]) => `<h2>${esc(niveauChapitre(l[0]))}</h2>${listeLiens(l.map(lienChapitre))}`).join('') + liensDeBas())

// L'accueil : écrit après les autres pages (elles partent de la page nue). Pas de canonique en dur : la même page sert aussi les adresses « ?sim=… ».
function pageAccueil(indexHtml) {
  const site = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: NOM_SITE, url: ADRESSE_SITE, inLanguage: 'fr', description: DESCRIPTION_ACCUEIL })
  return avecContenu(remplacer(indexHtml, /<\/head>/, `<script type="application/ld+json">${site}</script>\n  </head>`, '</head>'),
    `<h1>${NOM_SITE}</h1><p>${esc(DESCRIPTION_ACCUEIL)}</p><p>${lien(LISTE_CHAPITRES.adresse, 'Tous les chapitres, avec leurs simulations')}</p>`)
}

// Politique de sécurité du contenu : le navigateur refuse tout script, toute connexion ou tout cadre
// qui ne vient pas d'une des sources listées. Protège les sessions des élèves si une faille d'injection apparaissait.
function securite(env) {
  const supabase = new URL(env.VITE_SB_URL || SUPABASE_DEFAUT).origin
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval'",                 // 'unsafe-eval' : exigé par Plotly 1.58 dès son chargement (vérifié)
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: " + supabase + " https://tile.openstreetmap.org",      // images des documents rangées à part (liens signés, supabase/80) ; fond de la carte des établissements (page 110)
    "font-src 'self' data:",
    "connect-src 'self' " + supabase,
    "frame-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
  let sortie = 'dist'
  const pages = () => lireSimulations().filter(s => aAdressePropre(s.id))
  return {
    name: 'securite-et-referencement',
    apply: 'build',
    configResolved: config => { sortie = config.build.outDir },
    transformIndexHtml: html => html.replace('<meta charset="UTF-8" />', () => `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`),
    // Plan du site pour les moteurs de recherche : l'accueil, les simulations et les chapitres (une adresse par page statique générée)
    generateBundle() {
      const jour = new Date().toISOString().slice(0, 10)
      const adresses = [ADRESSE_SITE, ...pages().map(s => referencementSimulation(s).adresse), LISTE_CHAPITRES.adresse, ...chapitresIndexables().map(c => ADRESSE_SITE + cheminChapitre(c.id, '')), ADRESSE_SITE + 'experiences.html']   // + la page « Expériences connectées » (page à part dans public/)
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        adresses.map(u => `  <url><loc>${esc(u)}</loc><lastmod>${jour}</lastmod></url>`).join('\n') + '\n</urlset>\n'
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n# Le catalogue des exercices (pour Trajectoire) n'est pas une page : Google y ramassait des liens mal découpés (« …?sim=34&ex=…;1STL;R »)\nDisallow: /catalogue.csv\nSitemap: ${ADRESSE_SITE}sitemap.xml\n` })
    },
    // Une vraie page statique par simulation : dist/sim/<n>-<titre>/index.html (GitHub Pages ne réécrit pas les adresses : il faut de vrais fichiers)
    closeBundle() {
      const indexHtml = readFileSync(join(sortie, 'index.html'), 'utf8')
      const toutes = pages()
      const ecrire = (chemin, html) => { const dossier = join(sortie, chemin); mkdirSync(dossier, { recursive: true }); writeFileSync(join(dossier, 'index.html'), html) }
      for (const s of toutes) ecrire(cheminSimulation(s.id, s.label, ''), pageDeSimulation(indexHtml, s, toutes))
      for (const c of chapitresIndexables()) ecrire(cheminChapitre(c.id, ''), pageDeChapitre(indexHtml, c, toutes))
      ecrire(cheminChapitres(''), pageListeChapitres(indexHtml))
      // Adresse courte des élèves sans compte : /direct/ (et /direct/?code=…) ouvre « Rejoindre une séance » (page 352)
      mkdirSync(join(sortie, 'direct'), { recursive: true })
      writeFileSync(join(sortie, 'direct', 'index.html'), indexHtml.replace(/<title>[\s\S]*?<\/title>/, () => '<title>Rejoindre une séance · Paillasse virtuelle</title>').replace('<head>', () => '<head>\n    <meta name="robots" content="noindex" />'))
      writeFileSync(join(sortie, 'index.html'), pageAccueil(indexHtml))
      console.log(`${toutes.length} pages statiques de simulations et ${chapitresIndexables().length} de chapitres générées (sans adresse propre : ${[...SANS_ADRESSE_PROPRE].join(', ')}).`)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), indexExos(), securite(env)],
    base: BASE,
    // Deux pages construites : le site, et « Voter avec des cartes » (/cartes/), légère, pour le téléphone du professeur
    build: { rollupOptions: { input: { principale: 'index.html', cartes: 'cartes/index.html' } } },
  }
})
