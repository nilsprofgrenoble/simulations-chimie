# Titrateur : le VRAI programme public/programmes/Titrateur.ino tourne sur PC (stub_titrateur/), avec ou sans artefact
# (une mesure isolée trop haute), puis sa sortie est rejouée sur la page.  python3 -I scripts/arduino-direct/test_titrateur.py
import os, re, subprocess, sys, time, json
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
TMP = os.environ.get('TMPDIR', '/tmp') + '/titrateur-test'; os.makedirs(TMP, exist_ok=True)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
ok = True
def verif(c, m):
    global ok
    print(('  OK  ' if c else '  ÉCHEC ') + m); ok = ok and c
src = open(os.path.join(DEPOT, 'public/programmes/Titrateur.ino'), encoding='utf-8').read()
verif(len(re.findall(r'<<<\s*À MODIFIER', src)) == 6, '6 lignes « À MODIFIER » (a, C1, V1, Eeq, Veq attendu, C2)')
# valeurs d'une classe : a = 0,05 mL ; Fe2+ 0,0365 mol/L ; 10 mL ; Eeq = 0,8 V ; Veq vrai = 14,6 mL (C2 = 5 mmol/L)
rempli = (src.replace('float a = 0; ', 'float a = 0.05;').replace('float C1 = 0; ', 'float C1 = 0.0365;').replace('float V1 = 0; ', 'float V1 = 10;')
          .replace('float tension_equivalence = 0; ', 'float tension_equivalence = 0.8;').replace('C2 = 0;  ', 'C2 = C1 * V1 / (5 * Veq);'))
open(TMP + '/T.ino', 'w').write(rempli)
subprocess.run(['g++', '-O1', f'-DSKETCH="{TMP}/T.ino"', '-I' + ICI + '/stub_titrateur', ICI + '/stub_titrateur/run.cpp', '-o', TMP + '/tit'], check=True)
def lancer(*a): return subprocess.run([TMP + '/tit', *a], capture_output=True, text=True, timeout=60).stdout
def veq(s): m = re.search(r'Veq = ([\d,]+)', s); return float(m.group(1).replace(',', '.')) if m else None
print('== Programme sur PC')
s = lancer('3@0', '800'); verif(abs(veq(s) - 14.6) < 0.06, 'seuil, sans artefact : Veq = %s mL' % veq(s))
s = lancer('3@0', '800', '50', '0.6'); verif(abs(veq(s) - 14.6) < 0.06 and 'Point isole' in s, 'seuil, artefact à 2,5 mL : ignoré, Veq = %s mL' % veq(s))
s = lancer('6@0', '800'); verif(abs(veq(s) - 14.6) < 0.06, 'dérivée, sans artefact : Veq = %s mL' % veq(s))
for k in ('50', '270', '288'):
    s = lancer('6@0', '800', k, '0.6'); verif(abs(veq(s) - 14.6) < 0.06, 'dérivée, artefact sur la mesure %s : Veq = %s mL' % (k, veq(s)))
s6 = lancer('6@0', '800', '50', '0.6')
for va in ('20', '8'):   # Veq_attendu mal renseigné : la dérivée doit quand même trouver le saut (recherche dès Veq_attendu / 2)
    open(TMP + '/Tva.ino', 'w').write(rempli.replace('float Veq_attendu = 15;', 'float Veq_attendu = %s;' % va))
    subprocess.run(['g++', '-O1', f'-DSKETCH="{TMP}/Tva.ino"', '-I' + ICI + '/stub_titrateur', ICI + '/stub_titrateur/run.cpp', '-o', TMP + '/titva'], check=True)
    s = subprocess.run([TMP + '/titva', '6@0', '800'], capture_output=True, text=True, timeout=60).stdout
    verif(veq(s) is not None and abs(veq(s) - 14.6) < 0.06, 'dérivée, Veq_attendu = %s mL au lieu de 14,6 : Veq = %s mL' % (va, veq(s)))
s = lancer('1@0 0@25', '300'); verif('Etalonnage interrompu' in s and s.count('Impulsion') == 3, 'étalonnage interrompu par 0')
s = lancer('6@0 0@20', '300'); verif('interrompu (commande 0) : pas de resultat' in s and 'Veq' not in s, 'titrage interrompu par 0 : pas de résultat')
s = lancer('2@0', '1200'); verif('Fin du titrage classique' in s and s.count('\t') > 300, 'titrage classique : %d mesures' % s.count('\t'))
open(TMP + '/T0.ino', 'w').write(rempli.replace('C2 = C1 * V1 / (5 * Veq);', 'C2 = 0;  '))
subprocess.run(['g++', '-O1', f'-DSKETCH="{TMP}/T0.ino"', '-I' + ICI + '/stub_titrateur', ICI + '/stub_titrateur/run.cpp', '-o', TMP + '/tit0'], check=True)
s = subprocess.run([TMP + '/tit0', '3@0', '800'], capture_output=True, text=True).stdout; verif('completer la ligne de calcul de C2' in s, 'C2 non complété : message clair')

print('== Sortie rejouée sur la page')
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8767', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
try:
    with sync_playwright() as pw:
        nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        pg = nav.new_page(viewport={'width': 1366, 'height': 768}); err = []
        pg.on('pageerror', lambda e: err.append(str(e)))
        pg.goto('http://localhost:8767/titrateur.html'); pg.wait_for_selector('#code .l', timeout=8000)
        verif(pg.locator('#code .l.mod').count() == 6, 'programme affiché : 6 lignes à modifier surlignées')
        lignes = [l for l in s6.replace('\r', '').split('\n') if l]
        pg.evaluate(MOCK + '; window.__installerCarte(' + json.dumps({'lignes': lignes, 'pasMs': 4}) + ')')
        pg.click('#connecter'); pg.wait_for_timeout(5000)
        n = pg.locator('#tab tbody tr').count(); verif(n > 250, 'courbe et tableau remplis (%d lignes)' % n)
        txt = pg.inner_text('body'); verif('Equivalence detectee' in txt or 'Equivalence détectée' in txt, 'résultat affiché dans « La carte dit »')
        verif('V (mL)' in pg.inner_text('#tab thead'), 'colonnes « V (mL) » et « E (V) »')
        pg.screenshot(path=TMP + '/titrateur_derivee.png', full_page=True)
        verif(not err, 'aucune erreur JavaScript : ' + str(err[:3]))
        # carte avec un ANCIEN programme : elle ne répond pas à la commande 6 → message clair (17 déc.)
        for prog, attendu, quoi in ((None, True, 'ancien programme muet sur 6 : message « n’a rien répondu »'), ('titrateur', False, 'carte qui répond : pas de message')):
            pg = nav.new_page(viewport={'width': 1366, 'height': 768})
            pg.goto('http://localhost:8767/titrateur.html'); pg.wait_for_selector('#code .l', timeout=8000)
            opt = {'programme': prog, 'pasMs': 100} if prog else {'lignes': ['V (mL);E (V)', 'Titrateur pret : choisir une commande'], 'pasMs': 50}
            pg.evaluate(MOCK + '; window.__installerCarte(' + json.dumps(opt) + ')')
            pg.click('#connecter'); pg.wait_for_timeout(1500)
            pg.click('#boutonsCommande button[data-code="6"]'); pg.wait_for_timeout(5000)
            etat = pg.inner_text('#etat'); verif(('rien répondu' in etat) == attendu, quoi + ' (« %s »)' % etat[:90])
            if attendu: pg.screenshot(path=TMP + '/titrateur_sans_reponse.png')
            pg.close()
        # courbe dérivée (17 déc.) : puce, axe de droite tracé, puce absente pour la régulation
        pg = nav.new_page(viewport={'width': 1366, 'height': 900}); err2 = []
        pg.on('pageerror', lambda e: err2.append(str(e)))
        pg.goto('http://localhost:8767/arduino-direct.html?tp=titrateur&demo=1'); pg.wait_for_timeout(2500)
        pg.click('#boutonsCommande button[data-code="6"]'); pg.wait_for_timeout(9000)
        pu = pg.locator('#puces .puce', has_text='Dérivée'); verif(pu.count() == 1, 'puce « Dérivée (axe de droite) » présente')
        a = pg.screenshot(clip={'x': 0, 'y': 0, 'width': 1366, 'height': 900}, full_page=True)
        pu.click(); pg.wait_for_timeout(600); verif(pu.get_attribute('aria-pressed') == 'true', 'puce activée')
        verif(pg.evaluate("(() => { const c = document.getElementById('graphe'); return c.getContext('2d').getImageData(c.width - 60, 40, 40, c.height - 120).data.some((v, i) => i % 4 === 3 && v > 0); })()"), 'axe de droite dessiné (marge droite non vide)')
        verif(not err2, 'aucune erreur JavaScript (dérivée) : ' + str(err2[:3])); pg.close()
        pg = nav.new_page(viewport={'width': 1366, 'height': 900}); pg.goto('http://localhost:8767/arduino-direct.html?tp=regulation&demo=1'); pg.wait_for_timeout(3000)
        verif(pg.locator('#puces .puce', has_text='Dérivée').count() == 0, 'régulation : pas de puce dérivée'); pg.close()
        nav.close()
finally:
    serveur.kill()
print('\nRÉSULTAT : ' + ('TOUT EST BON' if ok else 'IL Y A DES ÉCHECS'))
