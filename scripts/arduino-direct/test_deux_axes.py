# Deux axes verticaux (grandeur à gauche, autre à droite) : assistant, aperçu, lien élève.
#   python3 -I scripts/arduino-direct/test_deux_axes.py     (captures dans $TMPDIR/arduino-direct-test/deux_axes/ : À REGARDER)
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test/deux_axes'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8770', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8770/arduino-direct.html'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
ok = True
def verif(c, m):
    global ok; print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)
LIGNES = ['t (s);Tension (V);Nombre CAN'] + [f'{i}.0;{1.19 + 0.02 * (i % 5):.2f};{243 + 3 * (i % 5) + i}' for i in range(40)]
try:
  with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    def ouvrir(url, w=1366, carte=True):
        ctx = nav.new_context(viewport={'width': w, 'height': 900}, permissions=['clipboard-read', 'clipboard-write'])
        pg = ctx.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
        pg.goto(url); pg.wait_for_timeout(700)
        if carte:
            pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": LIGNES, "pasMs": 25})})')
            pg.click('#connecter'); pg.wait_for_timeout(2500)
        return pg, err
    print('== 1. Assistant : sans choix, un seul axe')
    pg, err = ouvrir(BASE + '?creer=1')
    pg.click('#asSuite'); pg.wait_for_timeout(300)
    verif(pg.evaluate("document.querySelectorAll('#asCorps .rang.c select').length") == 2, 'un choix d\'axe par grandeur tracée (2) ; la 1re (abscisse) n\'en a pas')
    verif(pg.evaluate("document.querySelector('#asCorps .rang.c .abscisse')!==null"), 'la 1re colonne dit « en abscisse »')
    verif(pg.evaluate("repere && repere.Yd===null"), 'sans choix : une seule échelle')
    print('== 2. Nombre CAN sur l\'axe de droite')
    pg.evaluate("document.querySelectorAll('#asCorps .rang.c select')[1].value='d'; document.querySelectorAll('#asCorps .rang.c select')[1].dispatchEvent(new Event('change'))")
    pg.wait_for_timeout(500)
    verif(pg.evaluate("repere && typeof repere.Yd==='function'"), 'l\'aperçu trace une 2e échelle')
    verif(pg.evaluate("repere.series.filter(s=>s.droite).length===1 && repere.series.filter(s=>!s.droite&&!s.constante).length===1"), 'une courbe à droite, une à gauche')
    # la tension (≈1,2 V) varie maintenant visiblement : sa courbe occupe plus de 20 % de la hauteur
    haut = pg.evaluate("(()=>{const s=repere.series.find(s=>!s.droite&&!s.constante);const ys=s.pts.map(p=>repere.Y(p[1]));return (Math.max(...ys)-Math.min(...ys))/(repere.H-repere.h-repere.b)})()")
    verif(haut > 0.5, 'la tension n\'est plus plate (%.2f de la hauteur)' % haut)
    pg.click('#asSuite'); pg.wait_for_timeout(300)
    pg.screenshot(path=f'{OUT}/A_apercu_1366.png', full_page=True)
    verif(not err, 'aucune erreur de page %s' % err)
    print('== 3. Le lien élève garde le choix')
    for _ in range(4):
        pg.click('#asSuite'); pg.wait_for_timeout(200)
        if pg.evaluate("!!document.querySelector('#asLien')"): break
    lien = pg.evaluate("document.querySelector('#asLien') && document.querySelector('#asLien').value")
    verif(bool(lien), 'un lien est produit')
    pe, err2 = ouvrir(lien, carte=True)
    verif(pe.evaluate("repere && typeof repere.Yd==='function'"), 'chez l\'élève : deux échelles')
    pe.screenshot(path=f'{OUT}/B_eleve_1366.png', full_page=True)
    pe2, err3 = ouvrir(lien, w=390)
    pe2.screenshot(path=f'{OUT}/C_eleve_390.png', full_page=True)
    verif(pe2.evaluate("document.documentElement.scrollWidth <= 392"), 'téléphone : pas de défilement horizontal')
    verif(not err2 and not err3, 'aucune erreur de page chez l\'élève %s %s' % (err2, err3))
    print('== 4. Outils (lire, écart) avec deux axes')
    pe.click('[data-outil="lire"], #outilLire') if pe.evaluate("!!document.querySelector('[data-outil=lire], #outilLire')") else None
    pe.mouse.move(600, 500); pe.wait_for_timeout(300)
    verif(not err2, 'pas d\'erreur en survolant')
    print('== 4b. Deux LED en zone colorée')
    L2 = ['temps (s);Ur (V);Etat LED verte;Etat LED rouge'] + [f'{i}.0;{1.0 + 0.1 * (i % 7):.2f};{int(i % 10 < 5)};{int(i % 10 >= 5)}' for i in range(40)]
    ctx = nav.new_context(viewport={'width': 1366, 'height': 900}); pz = ctx.new_page(); errz = []; pz.on('pageerror', lambda e: errz.append(str(e)))
    pz.goto(BASE + '?creer=1'); pz.wait_for_timeout(700)
    pz.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": L2, "pasMs": 25})})'); pz.click('#connecter'); pz.wait_for_timeout(2500)
    pz.click('#asSuite'); pz.wait_for_timeout(300)
    for k in (1, 2):
        pz.evaluate(f"(()=>{{const s=document.querySelectorAll('#asCorps .rang.c select')[{k}];s.value='z';s.dispatchEvent(new Event('change'))}})()"); pz.wait_for_timeout(300)
    unites = pz.evaluate("[...document.querySelectorAll('#asCorps .rang input[type=text]')].map(i=>i.value)")
    verif('0/1' in unites, 'l\'unité « 0/1 » est posée (%s)' % unites)
    pz.click('#asSuite'); pz.wait_for_timeout(500)
    verif(pz.evaluate("repere.series.length===1"), 'seule Ur est une courbe ; les LED sont des zones')
    verif(pz.evaluate("[0,1,2,3].filter(i=>estOuiNon(i)).length===2"), 'deux grandeurs 0/1')
    verif(pz.evaluate("couleurCol(2)!==couleurCol(3)"), 'LED verte et rouge de couleurs différentes')
    pz.screenshot(path=f'{OUT}/D_zones_1366.png', full_page=True)
    verif(not errz, 'aucune erreur %s' % errz)
    print('== 5. Lien ancien (sans axe de droite) : inchangé')
    pa, err4 = ouvrir(BASE + '?creer=1')
    pa.click('#asSuite'); pa.wait_for_timeout(300)
    verif(pa.evaluate("repere && repere.Yd===null"), 'une seule échelle par défaut')
    nav.close()
finally:
    serveur.terminate()
print('TOUT EST BON' if ok else 'DES ÉCHECS'); sys.exit(0 if ok else 1)
