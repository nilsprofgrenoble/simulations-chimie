// « virtual:index-exos » : l'index des exercices (clé, compétence, thème, titre), calculé à la construction à partir des banques.
// Les pages de chapitre listent ainsi les exercices sans télécharger les banques (plusieurs mégaoctets) : une banque n'est chargée
// que lorsqu'on ouvre un exercice. Toujours à jour, aucun fichier à régénérer (voir src/indexExos.source.js).
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'

const ID = 'virtual:index-exos'
const RACINE = fileURLToPath(new URL('..', import.meta.url))

async function calculer() {
  const { createServer } = await import('vite')
  const avant = globalThis.window
  // quelques banques lisent « window » dès leur chargement
  globalThis.window = { location: { search: '', href: 'http://x/' }, localStorage: { getItem() { return null }, setItem() {} }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) }
  const serveur = await createServer({ configFile: false, root: RACINE, plugins: [react()], appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } })
  try { return (await serveur.ssrLoadModule('/src/indexExos.source.js')).INDEX }
  finally {
    await serveur.close()
    if (avant === undefined) delete globalThis.window; else globalThis.window = avant
  }
}

export function indexExos() {
  let code = null
  return {
    name: 'index-exos',
    resolveId: id => (id === ID ? '\0' + ID : null),
    async load(id) {
      if (id !== '\0' + ID) return null
      code ??= calculer().then(index => Object.entries(index).map(([nom, v]) => `export const ${nom} = JSON.parse(${JSON.stringify(JSON.stringify(v))});`).join('\n'))
      return code
    },
    handleHotUpdate({ file, server }) {          // en développement : une banque modifiée invalide l'index
      if (!file.includes('/src/')) return
      code = null
      const m = server.moduleGraph.getModuleById('\0' + ID)
      if (m) server.moduleGraph.invalidateModule(m)
    },
  }
}
