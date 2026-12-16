# Test de « Comparer à un modèle » (page Arduino en direct → simulation 435), en jouant l'élève de bout en bout :
#   page Arduino château d'eau → « Brancher la carte » (carte simulée, vrai programme Regulation_niveau compilé sur PC) → « Comparer à un modèle »
#   → la simulation s'ouvre, les mesures déjà prises ET les suivantes s'affichent → on ferme la page Arduino → « Mesures arrêtées », points gardés.
#   Serveur Vite lancé à part : npx vite --port 5199 --host 127.0.0.1 ; puis : python3 -I scripts/arduino-direct/test_modele_direct.py
# Captures (1366 px, l'écran des postes de TP) dans $TMPDIR/arduino-direct-test/modele/.
import json, os, re, subprocess, sys
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
BASE = os.environ.get('BASE', 'http://127.0.0.1:5199/')
TMP = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test'; OUT = TMP + '/modele'; os.makedirs(OUT, exist_ok=True)
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
PROG = os.path.join(DEPOT, 'public', 'programmes')

def completer(bas, haut):
    t = open(os.path.join(PROG, 'Regulation_niveau.ino'), encoding='utf-8').read()
    t = t.replace('float Seuil_bas  = ;', f'float Seuil_bas  = {bas};').replace('float Seuil_haut = ;', f'float Seuil_haut = {haut};')
    t = t.replace('HauteurEau = ;', 'HauteurEau = 22.7 * Vpression - 4.5;')
    f = f'{TMP}/modele_{bas}_{haut}.ino'; open(f, 'w', encoding='utf-8').write(t); return f
def produire(ino, duree):
    exe = f'{TMP}/runM'
    subprocess.run(['g++', '-std=c++17', '-include', 'cstdint', '-x', 'c++', f'-DSKETCH="{ino}"', '-I', os.path.join(ICI, 'stub_niveau'), os.path.join(ICI, 'stub_niveau', 'run.cpp'), '-o', exe], check=True)
    return [l.rstrip('\r\n') for l in subprocess.run([exe, str(duree), '0'], capture_output=True, text=True, check=True).stdout.split('\n') if l.strip()]
LIGNES = produire(completer(19.0, 20.0), 240)

ok = True
def verif(c, m):
    global ok
    print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)

with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    ctx = nav.new_context(viewport={'width': 1366, 'height': 768})
    err = []
    ctx.on('page', lambda p: (p.on('pageerror', lambda e: err.append(str(e))), p.on('console', lambda m: err.append(m.text) if m.type == 'error' else None)))
    actions = 0
    ard = ctx.new_page()
    ard.goto(BASE + 'arduino-direct.html?tp=chateau'); ard.wait_for_selector('#code .l', timeout=8000); ard.wait_for_timeout(600)
    verif(ard.locator('#carteModele').count() == 1 and not ard.locator('#carteModele').is_visible(), 'bouton « Comparer à un modèle » caché tant que la carte n’est pas branchée')
    ard.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": LIGNES, "pasMs": 60})})')
    ard.click('#connecter'); actions += 1               # action 1 : « Brancher la carte » ; action 2 (réelle) : choisir la carte dans la fenêtre de Chrome
    actions += 1
    ard.wait_for_timeout(4000)
    verif(ard.locator('#carteModele').is_visible(), 'carte branchée : le bouton « Comparer à un modèle » est visible')
    ard.screenshot(path=OUT + '/1-page-arduino.png')
    n_avant = ard.evaluate('essais.reduce((s, e) => s + e.lignes.length, 0)')
    with ctx.expect_page() as nouvelle:
        ard.click('#boutonModele'); actions += 1         # action 3 : « Comparer à un modèle »
    sim = nouvelle.value
    sim.wait_for_load_state(); sim.wait_for_selector('text=Carte connectée : mesures en direct', timeout=10000)
    verif('435' in sim.url or 'chateau' in sim.url, f'la simulation s’ouvre ({sim.url})')
    sim.wait_for_timeout(1500)
    txt = sim.inner_text('body')
    m = re.search(r'(\d+) mesures reçues', txt); n1 = int(m.group(1)) if m else 0
    verif(n1 >= n_avant, f'mesures déjà prises reçues ({n1} ≥ {n_avant})')
    pts1 = sim.locator('svg.chl-graphe circle').count()
    verif(pts1 > 20, f'points mesurés sur le graphique ({pts1})')
    verif('Comment s’en servir' in txt, 'ouverte en exploration libre (mode TP)')
    sim.add_style_tag(content='header,nav{position:static !important}')
    sim.screenshot(path=OUT + '/2-simulation-en-direct.png')
    sim.wait_for_timeout(3000)
    m2 = re.search(r'(\d+) mesures reçues', sim.inner_text('body')); n2 = int(m2.group(1)) if m2 else 0
    verif(n2 > n1, f'les mesures suivantes arrivent en direct ({n1} → {n2})')
    # l'élève clique encore sur le bouton : on retrouve le même onglet (pas un nouvel onglet)
    nb_pages = len(ctx.pages)
    ard.bring_to_front(); ard.click('#boutonModele'); ard.wait_for_timeout(800)
    verif(len(ctx.pages) == nb_pages, 'second clic : le même onglet de simulation est réutilisé')
    # la page Arduino est fermée : repère « Mesures arrêtées », points gardés
    ard.close(); sim.wait_for_timeout(1500)
    verif('Mesures arrêtées' in sim.inner_text('body'), 'page Arduino fermée : « Mesures arrêtées. Rouvrez la page Arduino »')
    verif(sim.locator('svg.chl-graphe circle').count() >= pts1, 'les points déjà reçus restent affichés')
    sim.screenshot(path=OUT + '/3-mesures-arretees.png')
    verif(actions <= 3, f'chemin de l’élève : {actions} actions (Brancher la carte, autoriser la carte dans Chrome, Comparer à un modèle)')
    # la simulation rechargée seule redemande les mesures : sans page Arduino, rien n'arrive et rien ne plante
    sim.reload(); sim.wait_for_timeout(2500)
    verif('Le château d’eau du labo' in sim.inner_text('body'), 'simulation rechargée sans page Arduino : elle s’ouvre normalement')
    erreurs = [e for e in err if 'favicon' not in e and 'supabase' not in e.lower()]
    verif(not erreurs, 'aucune erreur dans la console' + ('' if not erreurs else ' : ' + ' | '.join(erreurs[:3])))
    nav.close()
print('TOUT EST BON' if ok else 'IL Y A DES ÉCHECS')
sys.exit(0 if ok else 1)
