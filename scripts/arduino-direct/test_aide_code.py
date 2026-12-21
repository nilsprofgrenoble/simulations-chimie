# Encadré « Que doit envoyer mon programme ? » de l'assistant (J'ai mon montage) : cas d'un programme qui écrit « Tension : 1.19 V ».
#   python3 -I scripts/arduino-direct/test_aide_code.py     (captures dans $TMPDIR/arduino-direct-test/aide_code/ : À REGARDER)
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test/aide_code'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8769', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8769/arduino-direct.html?creer=1'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
ok = True
def verif(c, m):
    global ok; print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)
txt = lambda pg, s: pg.evaluate(f"(()=>{{const e=document.querySelector({json.dumps(s)});return e?e.innerText.replace(/\\s+/g,' ').trim():null}})()")
try:
  with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    def essai(lignes, w=1366):
        ctx = nav.new_context(viewport={'width': w, 'height': 900}, permissions=['clipboard-read', 'clipboard-write'])
        pg = ctx.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
        pg.goto(BASE); pg.wait_for_timeout(700)
        pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": lignes, "pasMs": 25})})')
        pg.click('#connecter'); pg.wait_for_timeout(2500)
        return pg, err
    print('== 1. Programme de Nils : « Tension : 1.19 V »')
    pg, err = essai([f'Tension : {1.19 + 0.01 * (i % 3):.2f} V' for i in range(12)])
    verif(pg.evaluate("!!document.querySelector('#asAideCode')"), 'l\'encadré existe à l\'étape 1')
    verif(pg.evaluate("document.querySelector('#asAideCode').open"), 'il s\'ouvre tout seul quand la carte envoie du texte')
    ind = txt(pg, '#asIndice')
    verif('Tension : 1.19 V' in ind or 'Tension : 1.2' in ind, 'la ligne reçue est citée (%s)' % (ind or '')[:90])
    verif('Serial.print("Tension:");' in pg.inner_text('#asIndice'), 'code proposé avec le nom « Tension »')
    verif('0 mesure' in (txt(pg, '#asStatut') or '') or 'En attente' in (txt(pg, '#asStatut') or ''), 'rien n\'est tracé, le statut le dit (%s)' % txt(pg, '#asStatut'))
    pg.click('#asIndice button'); pg.wait_for_timeout(300)
    verif('Serial.println(votre_variable);' in pg.evaluate('navigator.clipboard.readText()'), 'le bouton Copier copie le code')
    pg.screenshot(path=f'{OUT}/A_texte_1366.png', full_page=True)
    verif(not err, 'aucune erreur de page %s' % err)
    print('== 2. Après correction du programme : « Tension:1.19 »')
    pg, err = essai([f'Tension:{1.19 + 0.01 * (i % 3):.2f}' for i in range(40)])
    verif('mesure' in txt(pg, '#asStatut') and 'En attente' not in txt(pg, '#asStatut'), 'la page reçoit des mesures (%s)' % txt(pg, '#asStatut'))
    verif((txt(pg, '#asIndice') or '') == '', 'plus d\'avertissement')
    verif(pg.evaluate("document.querySelector('#asAideCode').open") is False, 'l\'encadré reste replié')
    pg.click('#asAideCode summary'); pg.wait_for_timeout(200)
    pg.screenshot(path=f'{OUT}/B_ouvert_1366.png', full_page=True)
    pg.click('#asSuite'); pg.wait_for_timeout(300)
    noms = pg.evaluate("[...document.querySelectorAll('#asCorps .rang input[type=text]')].map(i=>i.value)")
    verif(noms[:2] == ['Tension', ''], 'le nom de la colonne vient de « Tension: » (%s)' % noms)
    print('== 3. Téléphone (390 px)')
    pg, err = essai([f'Tension : {1.19:.2f} V' for i in range(12)], w=390)
    pg.screenshot(path=f'{OUT}/C_texte_390.png', full_page=True)
    verif(pg.evaluate("document.documentElement.scrollWidth <= 392"), 'pas de défilement horizontal')
    nav.close()
finally:
    serveur.terminate()
print('\nTOUT EST BON' if ok else '\nÉCHEC')
sys.exit(0 if ok else 1)
