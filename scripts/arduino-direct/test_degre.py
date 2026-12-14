# Symbole « ° » des titres : UTF-8 coupé entre deux paquets, Windows-1252 (0xB0), mauvaise vitesse (voir README.md)
#   python3 -I scripts/arduino-direct/test_degre.py
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test/captures'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8768', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8768/'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
TIT = 't (s);Seuil bas (°C);Seuil haut (°C);T (°C);Chauffage (0/1)'
def mes(t, T): return f'{t};32;35;{T:.2f};1'
hexa = lambda b: '#hex ' + ' '.join(f'{x:02x}' for x in b)
ok = True
def verif(c, m):
    global ok; print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)
cas = {
  'UTF-8 normal': [TIT] + [mes(2 * i, 26 + .1 * i) for i in range(12)],
  'UTF-8, « ° » coupé entre deux paquets': [hexa((TIT + '\r\n').encode('utf-8')[:25]), hexa((TIT + '\r\n').encode('utf-8')[25:])] + [mes(2 * i, 26 + .1 * i) for i in range(12)],
  'Windows-1252 (0xB0)': [hexa((TIT + '\r\n').encode('cp1252'))] + [mes(2 * i, 26 + .1 * i) for i in range(12)],
  'Windows-1252, ligne coupée entre deux paquets': [hexa((TIT + '\r\n').encode('cp1252')[:22]), hexa((TIT + '\r\n').encode('cp1252')[22:])] + [mes(2 * i, 26 + .1 * i) for i in range(12)],
}
with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    for nom, L in cas.items():
        print('==', nom)
        pg = nav.new_context(viewport={'width': 1366, 'height': 900}, permissions=['clipboard-read', 'clipboard-write']).new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e)))
        pg.goto(BASE + 'regulation.html'); pg.wait_for_timeout(800)
        pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": L, "pasMs": 40})})')
        pg.click('#connecter'); pg.wait_for_timeout(3500)
        pg.evaluate("window.__carte.arreter()")
        corps = pg.inner_text('body')
        verif('�' not in corps, 'aucun « � » dans la page')
        th = pg.evaluate("[...document.querySelectorAll('#tab thead th')].map(t=>t.innerText.replace(/\\s+/g,' ').trim())")
        verif(any('T (°C)' in t for t in th) and any('Seuil bas (°C)' in t for t in th), 'tableau : %s' % th)
        verif('T (°C)' in pg.inner_text('#puces') if pg.locator('#puces').count() else 'T (°C)' in corps, 'puces / tuiles : °C')
        verif('°C' in pg.input_value('#titres') and '�' not in pg.input_value('#titres'), 'titres gardés en mémoire : %s' % pg.input_value('#titres'))
        pg.click('#copier'); pg.wait_for_timeout(300)
        presse = pg.evaluate('navigator.clipboard.readText()')
        verif('T (°C)' in presse.split('\r\n')[0] and '�' not in presse, 'copie vers tableur : %s' % presse.split('\r\n')[0])
        with pg.expect_download() as d: pg.click('#telecharger')
        csv = open(d.value.path(), encoding='utf-8-sig').read()
        verif('T (°C)' in csv.split('\r\n')[0] and '�' not in csv, 'CSV : %s' % csv.split('\r\n')[0])
        # titres gardés après « Tout effacer »
        pg.click('#effacer'); pg.click('#effacer'); pg.wait_for_timeout(300)
        verif('°C' in pg.input_value('#titres'), 'après « Tout effacer » : %s' % pg.input_value('#titres'))
        # impression
        verif(not err, 'aucune erreur JS')
        if nom.startswith('Windows-1252 ('):
            pg2 = nav.new_context(viewport={'width': 1366, 'height': 900}).new_page(); pg2.goto(BASE + 'regulation.html'); pg2.wait_for_timeout(800)
            pg2.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": L, "pasMs": 40})})'); pg2.click('#connecter'); pg2.wait_for_timeout(3500)
            pg2.screenshot(path=f'{OUT}/D1_cp1252.png', full_page=True)
            pg2.evaluate('preparerImpression()'); pg2.emulate_media(media='print'); pg2.wait_for_timeout(300)
            pg2.screenshot(path=f'{OUT}/D2_impression.png', full_page=True)
            verif(pg2.evaluate("document.getElementById('imgImpression').src.startsWith('data:image/png')"), 'image PNG / impression produite à partir des mêmes titres')
    print('== Mauvaise vitesse : les octets au hasard déclenchent toujours l’avertissement')
    pg = nav.new_context(viewport={'width': 1366, 'height': 900}).new_page(); pg.goto(BASE + 'regulation.html'); pg.wait_for_timeout(800)
    pg.evaluate(MOCK + '; window.__installerCarte({"charabia": true, "pasMs": 60})'); pg.click('#connecter'); pg.wait_for_timeout(2500)
    verif('vitesse' in pg.inner_text('#etat').lower(), 'message de vitesse : %s' % pg.inner_text('#etat')[:80])
serveur.terminate()
print('\nTOUT VERT' if ok else '\nÉCHEC'); sys.exit(0 if ok else 1)
