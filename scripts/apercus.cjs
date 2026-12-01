// Fabrique les aperçus animés des cartes de simulation des pages de chapitre (src/assets/apercus/sim-<n>.gif + sim-<n>.jpg, format 16/10).
// Principe : on ouvre l'exploration libre de la simulation, on rejoue une petite manipulation (curseur, bouton) et on photographie le schéma.
// Usage : (serveur de développement ou de prévisualisation lancé)  BASE=http://localhost:5174/ node scripts/apercus.cjs [n ...]
// Pour ajouter une simulation : une entrée dans CONFIG (schéma à photographier, manipulation, zone utile), puis relancer le script pour ce numéro.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:5174/';
const SORTIE = path.join(__dirname, '..', 'src', 'assets', 'apercus');
const L = 360, H = 225;   // taille finale (16/10)

// svg : début de l'étiquette accessible du schéma ; zone : partie du schéma à garder (en pixels, depuis son coin haut-gauche) ;
// action(page) : manipulation lancée avant la prise de vue ; etape(page, i, n) : réglage appliqué à chaque image
const CONFIG = {
  26: { svg: "Éprouvette d'eau", fps: 10, n: 30,
    etape: (p, i, n) => reglerCurseur(p, "Profondeur de l'embout", Math.min(1, Math.max(0, (i - 3) / (n - 9))) * 40) },
  27: { svg: 'Tuyau, robinet', fps: 8, n: 32,
    action: async p => { await p.getByRole('button', { name: '×10', exact: true }).first().click(); await p.getByRole('button', { name: /Ouvrir le robinet/ }).first().click(); } },
  28: { svg: 'Tuyau à deux sections', fps: 8, n: 30, zone: { x: 70, y: 45, w: 500, h: 190 },
    action: async p => { await p.getByRole('button', { name: /Lâcher un paquet/ }).first().click(); } },
  17: { svg: 'Circuit hydraulique', fps: 8, n: 24, zone: { x: 150, y: 90, w: 700, h: 246 } },
};

// Règle un curseur « range » comme le ferait un utilisateur (React écoute l'événement « input »)
async function reglerCurseur(p, etiquette, valeur) {
  await p.locator(`input[type=range][aria-label="${etiquette}"]`).first().evaluate((el, v) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  }, valeur);
}

(async () => {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CONFIG);
  fs.mkdirSync(SORTIE, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  for (const id of ids) {
    const c = CONFIG[id]; if (!c) { console.log('Pas de configuration pour', id); continue; }
    const ctx = await b.newContext({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 1.5 }); const p = await ctx.newPage();
    await p.goto(BASE + '?sim=' + id); await p.waitForTimeout(1200);
    await p.getByRole('button', { name: /Exploration libre/ }).first().click(); await p.waitForTimeout(1000);
    // pas de bandeau ni de boutons flottants sur les images
    await p.evaluate(() => document.querySelectorAll('*').forEach(e => { const s = getComputedStyle(e).position; if (s === 'fixed' || s === 'sticky') e.style.visibility = 'hidden'; }));
    const svg = p.locator(`svg[aria-label^="${c.svg}"]`).first();
    await svg.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
    if (c.action) await c.action(p);
    await p.waitForTimeout(300);
    const bb = await svg.boundingBox(), z = c.zone || { x: 0, y: 0, w: bb.width, h: bb.height };
    const clip = { x: bb.x + z.x, y: bb.y + z.y, width: Math.min(z.w, bb.width - z.x), height: Math.min(z.h, bb.height - z.y) };
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'apercu-'));
    const debut = Date.now();
    for (let i = 0; i < c.n; i++) {
      if (c.etape) await c.etape(p, i, c.n);
      await p.screenshot({ path: path.join(tmp, `f${String(i).padStart(3, '0')}.png`), clip });
      await p.waitForTimeout(Math.max(0, (1000 / c.fps) * (i + 1) - (Date.now() - debut)));
    }
    // couleur du fond : le coin de la première image (le schéma est posé sur une carte unie)
    const fond = execFileSync('convert', [path.join(tmp, 'f000.png'), '-format', '%[hex:p{3,3}]', 'info:']).toString().trim().slice(0, 6);
    const vf = `scale=${L}:${H}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${L}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x${fond}`;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(c.fps), '-i', path.join(tmp, 'f%03d.png'),
      '-vf', `${vf},split[a][b];[a]palettegen=max_colors=48:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`, '-loop', '0', path.join(SORTIE, `sim-${id}.gif`)]);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(tmp, `f${String(Math.floor(c.n * 0.6)).padStart(3, '0')}.png`), '-vf', vf, '-q:v', '4', path.join(SORTIE, `sim-${id}.jpg`)]);
    console.log(`sim ${id} : ${Math.round(fs.statSync(path.join(SORTIE, `sim-${id}.gif`)).size / 1024)} Ko (gif), ${Math.round(fs.statSync(path.join(SORTIE, `sim-${id}.jpg`)).size / 1024)} Ko (jpg)`);
    fs.rmSync(tmp, { recursive: true, force: true });
    await ctx.close();
  }
  await b.close();
})();
