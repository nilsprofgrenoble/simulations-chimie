// Construit la page d'essai en UN SEUL fichier HTML (scripts, styles et polices inclus).
// Usage : node pilotes/aide/construire.mjs sortie.html
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ici = fileURLToPath(new URL('.', import.meta.url));
const r = await build({ configFile: false, root: ici, plugins: [react()], logLevel: 'warn',
  build: { write: false, assetsInlineLimit: 1e7, cssCodeSplit: false, modulePreload: false } });
const sorties = (Array.isArray(r) ? r[0] : r).output;
const js = sorties.find(o => o.type === 'chunk').code, css = sorties.find(o => o.fileName.endsWith('.css')).source;
const html = readFileSync(ici + 'index.html', 'utf8')
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace('</head>', () => `<style>${css}</style></head>`)
  .replace('</body>', () => `<script type="module">${js.replace(/<\/script/g, '<\\/script')}</script></body>`);
writeFileSync(process.argv[2], html);
