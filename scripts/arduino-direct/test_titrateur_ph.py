# Titrateur pH-métrique : le VRAI programme public/programmes/Titrateur_pH.ino tourne sur PC (stub_titrateur_ph/, pH calculé
# par un bilan de charges), puis sa sortie est rejouée sur la page ?tp=titrateur-ph ; carte d'étalonnage, démonstration,
# téléphone, fiche professeur, accueil.   python3 -I scripts/arduino-direct/test_titrateur_ph.py
import os, re, subprocess, sys, time, json
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
TMP = os.environ.get('TMPDIR', '/tmp') + '/titrateur-ph-test'; os.makedirs(TMP, exist_ok=True)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
ok = True
def verif(c, m):
    global ok
    print(('  OK  ' if c else '  ÉCHEC ') + m); ok = ok and c
src = open(os.path.join(DEPOT, 'public/programmes/Titrateur_pH.ino'), encoding='utf-8').read()
verif(len(re.findall(r'<<<\s*À MODIFIER', src)) == 10, '10 lignes « À MODIFIER » (4 d’étalonnage, a, C_titrant, V_prise, pH_equivalence, Veq attendu, C_titree)')
# valeurs d'une classe : tampons 7,00 (N = 409,5) et 4,00 (N = 234) ; a = 0,05 mL ; soude 0,100 mol/L ; prise 20 mL ; Veq vrai 10,0 mL
def remplir(s, **k):
    r = {'N_tampon_1': '409.5', 'N_tampon_2': '234.0', 'a': '0.05', 'C_titrant': '0.1', 'V_prise': '20', 'pH_equivalence': '8.7'}; r.update(k)
    for nom, v in r.items(): s = re.sub(r'float %s = [-\d.]+;' % nom, 'float %s = %s;' % (nom, v), s)
    return s.replace('Veq_attendu = 15;', 'Veq_attendu = 10;').replace('C_titree = 0;  ', 'C_titree = C_titrant * Veq / V_prise;')
def compiler(nom, texte):
    open(TMP + '/' + nom + '.ino', 'w').write(texte)
    subprocess.run(['g++', '-O1', f'-DSKETCH="{TMP}/{nom}.ino"', '-I' + ICI + '/stub_titrateur_ph', ICI + '/stub_titrateur_ph/run.cpp', '-o', TMP + '/' + nom], check=True)
    return lambda *a: subprocess.run([TMP + '/' + nom, *a], capture_output=True, text=True, timeout=120).stdout
def veq(s): m = re.search(r'Veq = ([\d,]+)', s); return float(m.group(1).replace(',', '.')) if m else None

print('== Programme sur PC')
tit = compiler('T', remplir(src))
for sc in ('faible', 'fort', 'inverse'):
    for c in ('3', '6'):
        s = tit(c + '@0', '3000', sc); verif(veq(s) is not None and abs(veq(s) - 10.0) < 0.11, f'{sc}, commande {c} : Veq = {veq(s)} mL (vrai : 10,0 mL)')
s = tit('6@0', '3000', 'faible'); verif('0,0498' in s or '0,0499' in s or '0,0500' in s, 'C_titree calculée (≈ 0,050 mol/L)')
s = tit('3@0', '3000', 'inverse'); verif('passe dessous' in s, 'seuil : le sens (pH qui descend) est déduit du pH de départ')
s = tit('5@0', '30', 'faible'); verif(len(re.findall(r'Lecture \d', s)) == 10 and 'pH = 3,0' in s, 'commande 5 : 10 lectures de N et du pH (acide seul : pH ≈ 3,0)')
s = tit('2@0', '3000', 'faible'); n2 = len([l for l in s.split('\n') if '\t' in l]); verif('Fin du titrage classique' in s and n2 > 350, f'titrage classique : {n2} mesures')
s = tit('2@0', '300', 'debranche'); verif('Valeur impossible' in s and 'Fin du titrage' not in s, 'sonde débranchée : pompe arrêtée, message clair')
s = tit('6@0 0@20', '300', 'faible'); verif('interrompu (commande 0) : pas de resultat' in s and 'Veq' not in s, 'titrage interrompu par 0 : pas de résultat')
s = compiler('T0', remplir(src, N_tampon_1='0'))('6@0', '10'); verif('etalonnage de la sonde pas fait' in s and 'pas encore etalonnee' in s, 'étalonnage vide : titrage refusé, message clair')
s = compiler('T1', remplir(src, N_tampon_1='234.0', N_tampon_2='409.5'))('', '1'); verif('inverses' in s, 'tampons inversés : avertissement')
s = compiler('T2', remplir(src, pH_tampon_2='10.00', N_tampon_2='585'))('6@0', '3000', 'faible'); verif('sensibilite 58,5' in s and abs(veq(s) - 10.0) < 0.11, 'tampons 7 et 10 : même étalonnage, Veq = %s mL' % veq(s))
s = compiler('T3', remplir(src).replace('C_titree = C_titrant * Veq / V_prise;', 'C_titree = 0;  '))('3@0', '3000', 'faible'); verif('completer la ligne de calcul de C_titree' in s, 'C_titree non complété : message clair')
s6 = tit('6@0', '3000', 'faible')

print('== Page')
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8768', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
BASE = 'http://localhost:8768/'
try:
    with sync_playwright() as pw:
        nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        def nouvelle(l=1366, h=900):
            ctx = nav.new_context(viewport={'width': l, 'height': h}); pg = ctx.new_page(); err = []
            pg.on('pageerror', lambda e: err.append(str(e))); return ctx, pg, err
        ctx, pg, err = nouvelle()
        pg.goto(BASE + 'titrateur-ph.html'); pg.wait_for_selector('#code .l', timeout=8000)
        verif('tp=titrateur-ph' in pg.url, 'adresse courte titrateur-ph.html → arduino-direct.html?tp=titrateur-ph')
        verif(pg.locator('#code .l.mod').count() == 10, 'programme affiché : 10 lignes à modifier surlignées')
        verif(pg.locator('#boutonsCommande button').count() == 7, '7 boutons de commande')
        verif(pg.locator('#carteEtal').is_visible() and 'Étalonnage de la sonde pH : pH = f(N)' in pg.inner_text('#carteEtal summary'), 'carte « Étalonnage de la sonde pH » visible')
        verif(pg.inner_text('#carteEtal thead') .replace('\t', ' ').split() [:3] == ['n°', 'pH', 'N'], 'tableau : colonnes « pH » et « N » (sans parenthèses vides)')
        for i, (p, n) in enumerate([('7,00', '409,5'), ('4,00', '234')]):
            if i: pg.click('#etAjouter')
            pg.fill(f'#etCorps input[data-i="{i}"][data-k="0"]', p); pg.fill(f'#etCorps input[data-i="{i}"][data-k="1"]', n)
        pg.click('#etModele'); pg.wait_for_timeout(300)
        eq = pg.inner_text('#etEq'); print('     ', eq)
        verif('pH = 0,0171 × N' in eq and 'e−' not in eq and '()' not in eq and 'en ,' not in eq, 'droite d’étalonnage pH = 0,0171 × N − … (pente 1/58,5)')
        lignes = [l for l in s6.replace('\r', '').split('\n') if l]
        pg.evaluate(MOCK + '; window.__installerCarte(' + json.dumps({'lignes': lignes, 'pasMs': 4}) + ')')
        pg.click('#connecter'); pg.wait_for_timeout(5000)
        n = pg.locator('#tab tbody tr').count(); verif(n > 150, f'courbe et tableau remplis ({n} lignes)')
        verif('pH' in pg.inner_text('#tab thead') and 'V (mL)' in pg.inner_text('#tab thead'), 'colonnes « V (mL) » et « pH »')
        verif('Equivalence detectee' in pg.inner_text('#message') and 'sensibilite 58,5' in pg.text_content('#brut'), 'étalonnage rappelé au démarrage (journal) et résultat affiché dans « La carte dit »')
        verif(pg.text_content('#mgE') not in ('—', '') and ',' in pg.text_content('#mgE'), 'montage : l’afficheur pH montre la dernière mesure (%s)' % pg.text_content('#mgE'))
        pg.screenshot(path=TMP + '/page_1366.png', full_page=True)
        verif(not err, 'aucune erreur JavaScript : ' + str(err[:3])); ctx.close()

        ctx, pg, err = nouvelle()
        pg.goto(BASE + 'arduino-direct.html?tp=titrateur-ph&demo=1'); pg.wait_for_timeout(2500)
        verif('bilan de charges' in pg.text_content('#demoHyp'), 'démonstration : hypothèses du modèle affichées')
        pg.click('#boutonsCommande button[data-code="5"]'); pg.wait_for_timeout(3500)
        t = pg.inner_text('#message'); verif('Lecture 10 (tampon pH 7,00)' in t, 'démo : « Lire la sonde » dans le tampon 7,00')
        pg.click('#boutonsCommande button[data-code="2"]'); pg.wait_for_timeout(9000)
        n = pg.locator('#tab tbody tr').count(); verif(n > 30, f'démo : titrage classique ({n} mesures)')
        pg.screenshot(path=TMP + '/demo_1366.png', full_page=True)
        verif(not err, 'aucune erreur JavaScript (démo) : ' + str(err[:3])); ctx.close()

        ctx, pg, err = nouvelle(390, 844)
        pg.goto(BASE + 'arduino-direct.html?tp=titrateur-ph&demo=1'); pg.wait_for_timeout(4000)
        larg = pg.evaluate('document.documentElement.scrollWidth'); verif(larg <= 392, f'téléphone : pas de défilement horizontal ({larg} px)')
        pg.screenshot(path=TMP + '/telephone.png', full_page=True); ctx.close()

        ctx, pg, err = nouvelle()
        pg.goto(BASE + 'prof-experience.html?tp=titrateur-ph'); pg.wait_for_timeout(2500)
        t = pg.inner_text('body'); verif('SEN0161' in t and 'A0' in t and 'Titrateur_pH' in pg.content(), 'fiche professeur : module, câblage, programme')
        verif('corrigé n’est pas publié' in t, 'fiche professeur : pas de corrigé')
        pg.screenshot(path=TMP + '/prof.png', full_page=True)
        pg.goto(BASE + 'experiences.html'); pg.wait_for_timeout(800)
        verif(pg.locator('article.exp').count() == 4 and 'Titrateur automatique pH-métrique' in pg.inner_text('body'), 'accueil : quatre expériences, dont le titrateur pH-métrique')
        pg.screenshot(path=TMP + '/accueil.png', full_page=True)
        verif(not err, 'aucune erreur JavaScript (prof, accueil) : ' + str(err[:3])); ctx.close()
        nav.close()
finally:
    serveur.kill()
print('\nRÉSULTAT : ' + ('TOUT EST BON' if ok else 'IL Y A DES ÉCHECS'))
