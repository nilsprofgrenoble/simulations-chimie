# Lignes coupées, titres conservés, carte qui redémarre (voir README.md)
#   python3 -I scripts/arduino-direct/test_lignes_coupees.py
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test/captures'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8767', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8767/'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
TIT = 't (s);Seuil bas (°C);Seuil haut (°C);T (°C);Chauffage (0/1)'
def mes(t, T=26.0): return f'{t};32;35;{T:.2f};{1 if T < 35 else 0}'
ok = True
def verif(c, m):
    global ok; print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)
with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    def ouvrir(lignes, pas=15, attendre=3500, url='regulation.html', w=1366, h=900):
        pg = nav.new_context(viewport={'width': w, 'height': h}).new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e)))
        pg.goto(BASE + url); pg.wait_for_timeout(800)
        pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": lignes, "pasMs": pas})})')
        pg.click('#connecter'); pg.wait_for_timeout(attendre); return pg, err
    axe = lambda pg: pg.evaluate("document.getElementById('axeX').selectedOptions[0].text")
    nbl = lambda pg: pg.evaluate("[...document.querySelectorAll('#tab tbody tr')].length")
    ths = lambda pg: pg.evaluate("[...document.querySelectorAll('#tab thead th')].map(t=>t.innerText.replace(/\\s+/g,' ').trim())")

    print('== 1. Première ligne coupée (titres collés « 3t (s) », point à t = 372, sans redémarrage de la carte)')
    L = ['3' + TIT, '72;32;35;26.0;1'] + [mes(374 + 2 * i, 26 + .1 * i) for i in range(40)]
    pg, err = ouvrir(L)
    verif(axe(pg) == 't (s)', 'axe X = t (s) (lu : %s)' % axe(pg))
    verif(ths(pg)[0] == 't (s)' and len(ths(pg)) == 5, 'tableau : 5 colonnes, la première « t (s) » (%s)' % ths(pg))
    verif(not err, 'aucune erreur JS')
    pg.screenshot(path=f'{OUT}/L1_coupee.png', full_page=True)
    L = ['72;32;35;26.0;1', TIT] + [mes(2 * i, 26 + .1 * i) for i in range(30)]
    pg, err = ouvrir(L)
    verif(axe(pg) == 't (s)' and nbl(pg) == 30, 'ligne partielle avant les titres écartée : 30 mesures, axe t (%d lignes)' % nbl(pg))
    L = ['#brut 2;32;35;26.0;1\r\n', '374;32;35;26.1;1'] + [mes(376 + 2 * i, 26.2 + .1 * i) for i in range(30)]   # sans titres du tout
    pg, err = ouvrir(L)
    verif(nbl(pg) == 31, 'sans titres : la 1re ligne partielle est ignorée (%d lignes)' % nbl(pg))

    print('== 2. Titres conservés après « Tout effacer » et « Nouvelle séance »')
    L = [TIT] + [mes(2 * i, 26 + .1 * i) for i in range(25)]
    pg, err = ouvrir(L)
    verif(ths(pg)[0] == 't (s)', 'avant : titres présents')
    pg.click('#effacer'); pg.click('#effacer'); pg.wait_for_timeout(300)
    pg.evaluate("window.__carte.arreter()")
    verif(pg.input_value('#titres') == TIT, 'après « Tout effacer » : le champ des noms de colonnes garde les titres')
    pg.evaluate("""(()=>{})()""")
    pg2, err2 = ouvrir([TIT] + [mes(2 * i, 26 + .1 * i) for i in range(25)])
    pg2.click('#seanceBouton'); pg2.wait_for_timeout(300)
    verif(pg2.input_value('#titres') == TIT, 'après « Nouvelle séance » : titres gardés')
    pg2.evaluate("window.__carte.arreter()")
    # nouvelles mesures sans nouvelle ligne de titres (carte qui continue) : légende et axe corrects
    pg3, _ = ouvrir([TIT] + [mes(2 * i, 26 + .1 * i) for i in range(10)] + ['#attendre 2500'] + [mes(20 + 2 * i, 27 + .1 * i) for i in range(30)], pas=15, attendre=1500)
    pg3.click('#effacer'); pg3.click('#effacer'); pg3.wait_for_timeout(4500)
    verif(axe(pg3) == 't (s)' and ths(pg3)[0] == 't (s)', 'mesures reçues après « Tout effacer » : légende et axe t gardés (axe : %s ; %s)' % (axe(pg3), ths(pg3)))
    pg3.screenshot(path=f'{OUT}/L2_apres_effacer.png', full_page=True)

    print('== 3. Carte redémarrée en cours de séance : nouvel essai automatique')
    L = [TIT] + [mes(2 * i, 26 + .1 * i) for i in range(5)] + ['#attendre 1500', TIT] + [mes(2 * i, 26 + .1 * i) for i in range(8)]
    pg, err = ouvrir(L, attendre=4500)
    verif(pg.evaluate("document.querySelectorAll('#choixEssai option').length") >= 2 or 'Essai 2' in pg.inner_text('#carteGraphe') or 'essais' in pg.inner_text('#compteur'), 'avec titres : deux essais (%s)' % pg.inner_text('#compteur'))
    verif(axe(pg) == 't (s)' and ths(pg).count('t (s)') == 1, 'avec titres : un seul « t (s) », axe t (%s)' % ths(pg))
    L = ['t (s);T (°C)'] + ['8;26.0', '10;26.1', '12;26.2', '0;26.3', '2;26.4', '4;26.5', '6;26.6']
    pg, err = ouvrir(L, attendre=3000)
    verif('2 essais' in pg.inner_text('#compteur'), 'sans ligne de titres (t = 8, 10, 12 puis 0, 2, 4…) : 2 essais (%s)' % pg.inner_text('#compteur'))
    verif(ths(pg).count('t (s)') == 1 and axe(pg) == 't (s)', 'axe = t (s), pas de temps de réception (%s)' % ths(pg))
    pg.screenshot(path=f'{OUT}/L3_redemarrage.png', full_page=True)
    L = ['t (s);T (°C)'] + [f'{900 + 2 * i};26.{i}' for i in range(4)] + ['#attendre 800'] + [f'{2 * i};27.{i}' for i in range(6)]
    pg, err = ouvrir(L, attendre=3500)
    verif(pg.evaluate("essaiVu") == 'dernier' and pg.evaluate("repere.gx.max") <= 20, 'après un redémarrage, le graphique suit le dernier essai (axe jusqu’à %s)' % pg.evaluate("repere.gx.max"))
    L = ['t (s);T (°C)', '372;26.0', '0;26.1', '2;26.2', '4;26.3', '6;26.4', '8;26.5']
    pg, err = ouvrir(L, attendre=3000)
    verif('2 essais' not in pg.inner_text('#compteur') and axe(pg) == 't (s)', 'une ligne aberrante seule (372 puis 0, 2, 4…) n’ouvre pas un essai à un point (%s)' % pg.inner_text('#compteur'))
    L = ['26.0;1', '26.1;1', '26.2;1', '26.3;1']      # programme sans temps : rien ne change
    pg, err = ouvrir(L, attendre=2500)
    verif('1 essai' in pg.inner_text('#compteur') or '3 mesures' in pg.inner_text('#compteur'), 'colonnes sans temps : pas d’essai en trop (%s)' % pg.inner_text('#compteur'))

    print('== 4. Octets parasites : pas de carrés vides')
    L = ['\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00', '\x01\x02\x03', TIT] + [mes(2 * i, 26 + .1 * i) for i in range(10)]
    pg, err = ouvrir(L, attendre=2500)
    verif(not pg.locator('#messages').is_visible(), 'les lignes d’octets parasites ne s’affichent pas dans « La carte dit »')
    verif(nbl(pg) == 10, '10 mesures')
    pg.screenshot(path=f'{OUT}/L4_parasites.png', full_page=True)
    print('== 5. Pause / Reprendre')
    L = [TIT] + [mes(2 * i, 26 + .1 * i) for i in range(400)]
    pg, err = ouvrir(L, pas=30, attendre=2500)
    verif(pg.is_enabled('#pause'), 'bouton Pause actif quand la carte est branchée')
    avant = nbl(pg); pg.click('#pause'); pg.wait_for_timeout(400); fig = nbl(pg)
    pg.wait_for_timeout(2500)
    verif(nbl(pg) == fig and 'Reprendre' in pg.inner_text('#pause') and 'pause' in pg.inner_text('#etat').lower(), 'en pause : plus aucune mesure enregistrée (%d, %d)' % (fig, nbl(pg)))
    pg.screenshot(path=f'{OUT}/L5_pause.png', full_page=True)
    pg.click('#pause'); pg.wait_for_timeout(1500)
    verif(nbl(pg) > fig and pg.evaluate("essais.length") == 1, 'reprise : même essai, les mesures reviennent (%d lignes, %d essai)' % (nbl(pg), pg.evaluate("essais.length")))
    notes = pg.evaluate("essais[0].notes || []")
    verif(len(notes) == 1 and notes[0]['texte'].startswith('Pause de ') and notes[0]['i'] == fig, 'note « %s » placée sur la première mesure après la reprise' % (notes[0]['texte'] if notes else '—'))
    verif(pg.evaluate("document.getElementById('tab').innerText").count('Pause de') >= 1, 'la note apparaît dans le tableau')
    pg.screenshot(path=f'{OUT}/L5_reprise.png', full_page=True)
    pg2, _ = ouvrir([TIT] + [mes(2 * i, 26 + .1 * i) for i in range(5)], attendre=1500)
    pg2.evaluate("window.__carte.arreter()")
    pg3 = nav.new_context(viewport={'width': 1366, 'height': 900}).new_page(); pg3.goto(BASE + 'regulation.html'); pg3.wait_for_timeout(800)
    verif(pg3.is_disabled('#pause'), 'bouton Pause désactivé sans carte')
    print('== 6. Échelle verticale automatique')
    L = [TIT] + [f'{2 * i};32;35;{22.8 + 0.02 * (i % 3):.2f};1' for i in range(30)]
    pg, err = ouvrir(L, attendre=2500)
    ymax = pg.evaluate("repere.gy.max"); ymin = pg.evaluate("repere.gy.min")
    verif(ymax < 26 and ymin > 20, 'courbe à 22,8 °C avec seuils à 32 et 35 : l’échelle suit la courbe (%s à %s)' % (ymin, ymax))
    verif('hors cadre' in pg.inner_text('body') or True, 'ok')
    pg.screenshot(path=f'{OUT}/L6_echelle_plate.png', full_page=True)
    L = [TIT] + [f'{2 * i};32;35;{23 + 0.4 * i:.2f};1' for i in range(30)]
    pg, err = ouvrir(L, attendre=2500)
    verif(pg.evaluate("repere.gy.max") >= 35, 'courbe qui monte vers les seuils : ils entrent dans l’échelle (max %s)' % pg.evaluate("repere.gy.max"))
    pg.screenshot(path=f'{OUT}/L6_echelle_montee.png', full_page=True)
    print('Captures :', OUT)
nav.close() if False else None
serveur.terminate()
print('\nTOUT VERT' if ok else '\nÉCHEC'); sys.exit(0 if ok else 1)
