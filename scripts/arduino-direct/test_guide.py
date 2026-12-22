# « Guidez-moi » : Sophie (jamais câblé) puis un élève, sur carte simulée. python3 -I scripts/arduino-direct/test_guide.py
import os, sys, subprocess, time, re
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(ICI, '..', '..', 'public'); PORT = 8772
CAP = '/tmp/v2/guide'; os.makedirs(CAP, exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', PUB], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = f'http://localhost:{PORT}/'
ko = 0
def test(nom, ok):
    global ko
    print(('  ok  ' if ok else '  ÉCHEC  ') + nom); ko += 0 if ok else 1
SIM = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
TEMP = ['t (s);T (°C)'] + [f'{i}.00;{21 + (0 if i < 14 else (i - 13) * 0.6):.2f}' for i in range(60)]
TENS = ['t (s);U (V)'] + [f'{i * .5:.2f};{min(5, i * 0.15):.3f}' for i in range(60)]
LUM = ['t (s);U lumière (V)'] + [f'{i * .5:.2f};{3 if i < 14 else 1.2:.3f}' for i in range(60)]
def capture(page, nom):
    page.wait_for_timeout(250); page.screenshot(path=f'{CAP}/{nom}.png', full_page=True)
    test(nom + ' : pas de défilement horizontal', page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
try:
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        for rid, lignes, largeur in (('temperature', TEMP, 1366), ('tension', TENS, 390), ('temperature', TEMP, 390), ('tension', TENS, 1366), ('lumiere', LUM, 390), ('lumiere', LUM, 1366)):
            ctx = nav.new_context(viewport={'width': largeur, 'height': 800}); ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
            page = ctx.new_page(); erreurs = []
            page.on('pageerror', lambda e: erreurs.append(str(e))); page.on('console', lambda m: m.type == 'error' and erreurs.append(m.text + ' ' + str(m.location.get('url'))))
            page.add_init_script(SIM)
            pre = f'{rid}-{largeur}'
            page.goto(BASE + 'experiences.html'); page.click('#guide a'); page.wait_for_selector('#guide .gdChoix')
            capture(page, pre + '-00-choix')
            page.click(f'[data-recette={rid}]'); capture(page, pre + '-01-materiel')
            page.click('#gdSuite')
            n = 0
            while page.locator('#guide img.gdDessin').count():
                n += 1
                page.wait_for_function('document.querySelector("#guide img.gdDessin").complete && document.querySelector("#guide img.gdDessin").naturalWidth > 0')
                if n == 2: page.reload(); page.wait_for_selector('#guide img.gdDessin'); test(pre + ' : rechargement, on reste au même fil', f'Câblage 2/' in page.inner_text('#gdFil')); page.wait_for_timeout(300)
                capture(page, f'{pre}-02-fil{n}'); page.click('#gdSuite')
            test(pre + f' : {n} fils, un par écran', n == (4 if rid == 'tension' else 5))
            page.wait_for_selector('#gdCopier:not([disabled])'); page.click('#gdCopier')
            test(pre + ' : programme copié', 'Serial.begin(9600)' in page.evaluate('navigator.clipboard.readText()'))
            capture(page, pre + '-03-programme'); page.click('#gdSuite')
            test(pre + ' : suite bloquée avant essai', page.is_disabled('#gdSuite'))
            capture(page, pre + '-04-essai-avant')
            page.evaluate('([l]) => window.__installerCarte({ lignes: l, pasMs: 120 })', [lignes])
            page.click('#gdBrancher')
            page.wait_for_selector('[data-feu=programme][data-etat=ok]')
            if rid == 'temperature':
                page.wait_for_selector('[data-feu=valeur][data-etat=action]'); capture(page, pre + '-05-essai-pincez')
            page.wait_for_selector('[data-feu=valeur][data-etat=ok]', timeout=30000); capture(page, pre + '-06-essai-vert')
            page.click('#gdSuite'); page.wait_for_selector('#assistant')
            test(pre + ' : carte libérée en quittant l’essai', page.evaluate('port === null'))
            test(pre + ' : arrivée à « Votre page », titre rempli d’avance', '1 · Votre page' in page.inner_text('#asEtapes') and page.locator('#assistant input').first.input_value() != '')
            capture(page, pre + '-07-nommer')
            k = 8
            while page.is_visible('#asSuite'):
                page.click('#asSuite'); page.wait_for_timeout(300); capture(page, f'{pre}-{k:02d}-assistant'); k += 1
                if k > 12: break
            page.wait_for_function('window.__assistant && window.__assistant.liens()', timeout=1000) if False else None
            liens = page.eval_on_selector_all('#assistant a[href*="#f="], #assistant input, #assistant textarea', 'e => e.map(x => x.href || x.value)')
            lien = next((x for x in liens if '#f=' in x), None)
            test(pre + ' : un lien élève est proposé', bool(lien))
            test(pre + ' : aucune erreur dans la page', not erreurs) or erreurs and print(erreurs[:3])
            if lien:
                el = ctx.browser.new_context(viewport={'width': largeur, 'height': 800}).new_page(); el.goto(lien); el.wait_for_timeout(1500)
                capture(el, pre + '-20-eleve')
                test(pre + ' : l’élève voit le titre, sans « Guidez-moi »', any(m in el.inner_text('#titrePage').lower() for m in ('température', 'tension', 'lumière')) and not el.locator('#guide').count() and el.is_hidden('#entreeGuide'))
                el.context.close()
            ctx.close()
        # pannes : un seul conseil, au bon endroit
        for nom, lignes, feu in (('ancien programme', ['bonjour'] * 80, 'programme'), ('carte muette', [], 'carte'), ('sonde débranchée', ['t (s);T (°C)'] + [f'{i};-139.00' for i in range(80)], 'valeur')):
            page = nav.new_page(viewport={'width': 390, 'height': 800}); page.add_init_script(SIM); page.goto(BASE + 'arduino-direct.html?guide=1')
            page.evaluate('localStorage.clear()'); page.reload(); page.click('[data-recette=temperature]')
            for _ in range(7): page.click('#gdSuite')
            page.evaluate('([l]) => window.__installerCarte({ lignes: l, pasMs: 100 })', [lignes]); page.click('#gdBrancher')
            try:
                page.wait_for_selector(f'[data-feu={feu}][data-etat=non]', timeout=15000); ok = page.locator('.gdFeu[data-etat=non]').count() == 1
            except Exception: ok = False
            capture(page, 'panne-' + feu); test(nom + ' : un feu rouge « ' + feu + ' »', ok)
            if ok: page.click('#gdSans'); page.wait_for_selector('#assistant'); test(nom + ' : on peut continuer sans essai', True)
            page.close()
        nav.close()
finally:
    srv.terminate()
print(f'{ko} ÉCHEC(S)' if ko else 'TOUT EST BON'); sys.exit(1 if ko else 0)
