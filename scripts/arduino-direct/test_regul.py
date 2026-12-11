# Test de la page « Arduino en direct » avec une carte simulée (voir README.md).
#   python3 -I scripts/arduino-direct/test_regul.py        (Playwright + Chrome ; g++ pour rejouer les vrais programmes .ino)
import json, os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
TMP = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test'; os.makedirs(TMP, exist_ok=True)
OUT = TMP + '/captures'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8765/'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
# sortie série des vrais programmes, produite par un petit simulateur PC (enceinte + capteur + relais)
def produire(nom, ino, duree=1800):
    exe = f'{TMP}/run_{nom}'
    subprocess.run(['g++', '-std=c++17', '-x', 'c++', f'-DSKETCH="{ino}"', '-I', os.path.join(ICI, 'stub'), os.path.join(ICI, 'stub', 'run.cpp'), '-o', exe], check=True)
    return [l.rstrip('\r\n') for l in subprocess.run([exe, str(duree)], capture_output=True, text=True, check=True).stdout.split('\n') if l.strip()]
SORTIES = {n: produire(n, os.path.join(DEPOT, 'public', 'programmes', f'RegulTemp_{n}.ino')) for n in 'AB'}
SORTIES.update({n + '0': produire(n + '0', os.path.join(ICI, 'originaux', f'RegulTemp_{n}_original.ino'), 600) for n in 'AB'})
def lignes(n): return SORTIES[n]
ok = True
def verif(cond, msg):
    global ok
    print(('  OK  ' if cond else '  ÉCHEC ') + msg)
    if not cond: ok = False

with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    def nouvelle(w=1366, h=650):
        ctx = nav.new_context(viewport={'width': w, 'height': h}, accept_downloads=True, permissions=['clipboard-read', 'clipboard-write'])
        pg = ctx.new_page(); erreurs = []
        pg.on('pageerror', lambda e: erreurs.append(str(e))); pg.on('console', lambda m: erreurs.append(m.text) if m.type == 'error' else None)
        return ctx, pg, erreurs
    def brancher(pg, opt, attendre=14000):
        pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps(opt)})')
        pg.click('#connecter'); pg.wait_for_timeout(attendre)

    print('== 1. Régulation, programme B (rejeu du vrai programme), 1366 x 650')
    ctx, pg, err = nouvelle(1366, 650)
    pg.goto(BASE + 'regulation.html'); pg.wait_for_selector('#code .l', timeout=8000)
    verif(pg.locator('#carteProg').is_visible(), 'la carte « Programme Arduino » est visible')
    verif(pg.locator('#progOnglets button').count() == 2, 'deux onglets (A et B)')
    pg.screenshot(path=f'{OUT}/1_avant_branchement.png')
    verif(pg.locator('#code .l.mod').count() == 1, 'programme A : 1 ligne à modifier surlignée')
    pg.click('#progOnglets button:nth-child(2)'); pg.wait_for_timeout(400)
    verif(pg.locator('#code .l.mod').count() == 2, 'programme B : 2 lignes à modifier surlignées')
    txt = pg.inner_text('#progConsigne'); print('     consigne :', txt)
    verif('ligne' in txt, 'la consigne indique les numéros de lignes')
    attendu = open(os.path.join(DEPOT, 'public', 'programmes', 'RegulTemp_B.ino'), encoding='utf-8').read()
    pg.evaluate("navigator.clipboard.writeText('')"); pg.click('#copierProg'); pg.wait_for_timeout(300)
    verif(pg.evaluate('navigator.clipboard.readText()') == attendu, 'le texte copié est identique au fichier .ino')
    with pg.expect_download() as d: pg.click('#telechargerProg')
    dl = d.value; chemin = dl.path()
    verif(dl.suggested_filename == 'RegulTemp_B.ino' and open(chemin, encoding='utf-8').read() == attendu, 'téléchargement RegulTemp_B.ino identique')
    pg.screenshot(path=f'{OUT}/2_programme_B.png')
    brancher(pg, {'lignes': lignes('B'), 'pasMs': 12}, 14000)
    verif(pg.evaluate("document.getElementById('carteProg').open") is False, 'le programme se replie pendant les mesures')
    verif('Commutations' in pg.inner_text('#valeurs'), 'tuile « Commutations » présente')
    print('     tuiles :', pg.inner_text('#valeurs').replace('\n', ' | '))
    verif(pg.locator('#tab tbody tr').count() > 100, 'le tableau se remplit (%d lignes)' % pg.locator('#tab tbody tr').count())
    verif(pg.locator('#tab thead th').count() == 5, 'tableau : 5 colonnes (t, seuil bas, seuil haut, T, Chauffage)')
    # tout est-il visible sans défiler à 1366 x 650 ?
    bas = pg.evaluate("(() => { const r = document.getElementById('graphe').getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; })()")
    print('     graphique : haut %.0f, bas %.0f, fenêtre %d' % tuple(bas))
    verif(bas[1] <= bas[2], 'graphique entièrement à l’écran à 1366 x 650 (bas %.0f / %d)' % (bas[1], bas[2]))
    pg.screenshot(path=f'{OUT}/3_regul_B_1366x650.png')
    # note
    pg.once('dialog', lambda dlg: dlg.accept('porte ouverte'))
    pg.click('#note'); pg.wait_for_timeout(600)
    verif(pg.locator('#tab tr.avecNote').count() == 1, 'la note apparaît dans le tableau')
    verif('porte ouverte' in pg.inner_text('#tab'), 'texte de la note dans le tableau')
    pg.screenshot(path=f'{OUT}/4_regul_B_note.png')
    # exports
    pg.click('#copier'); pg.wait_for_timeout(300)
    presse = pg.evaluate('navigator.clipboard.readText()'); ent = presse.split('\r\n')[0]
    print('     copie, en-tête :', ent)
    verif(ent.split('\t')[-1] == 'Événement' and 'porte ouverte' in presse, 'la copie contient la colonne Événement et la note')
    with pg.expect_download() as d: pg.click('#telecharger')
    csv = open(d.value.path(), encoding='utf-8-sig').read(); verif(csv.split('\r\n')[0].startswith('t (s);Seuil bas'), 'CSV : en-tête correct')
    with pg.expect_popup() as pop: pg.click('#vers')
    dep = json.loads(pg.evaluate("localStorage.getItem('arduino-vers-tableur-v1')"))
    f = dep['feuilles'][0]; verif(f['c']['F1'] == 'Événement' and any(v == 'porte ouverte' for v in f['c'].values()), 'envoi au tableur : colonne Événement + note')
    pop.value.close()
    with pg.expect_download() as d: pg.click('#image')
    png = d.value.path(); sz = open(png, 'rb').read(24); verif(sz[:8] == b'\x89PNG\r\n\x1a\n', 'image PNG enregistrée : ' + d.value.suggested_filename)
    # impression
    pg.evaluate('preparerImpression()'); pg.emulate_media(media='print'); pg.wait_for_timeout(300)
    pg.screenshot(path=f'{OUT}/5_impression.png', full_page=True)
    verif(pg.locator('.colD').first.is_hidden() and pg.locator('#imgImpression').is_visible(), 'impression : graphique seul (pas de tableau ni de boutons)')
    pg.screenshot(path=f'{OUT}/5b_impression_haut.png')
    pg.emulate_media(media='screen')
    # rechargement : mesures et note conservées
    pg.reload(); pg.wait_for_timeout(800)
    verif(pg.locator('#tab tbody tr').count() > 100 and pg.locator('#tab tr.avecNote').count() == 1, 'après rechargement : mesures et note retrouvées')
    verif(not err, 'aucune erreur JavaScript : ' + str(err[:3])); ctx.close()

    print('== 2. Régulation, programme A (un seuil)')
    ctx, pg, err = nouvelle(1366, 768)
    pg.goto(BASE + 'regulation.html'); pg.wait_for_selector('#code .l')
    brancher(pg, {'lignes': lignes('A'), 'pasMs': 12}, 12000)
    pg.screenshot(path=f'{OUT}/6_regul_A_1366x768.png')
    com = int(re.search(r'Commutations\s*(\d+)', pg.inner_text('#valeurs')).group(1)); verif(com > 40, 'programme A : beaucoup de commutations (%d)' % com)
    verif(not err, 'aucune erreur JavaScript : ' + str(err[:3])); ctx.close()

    print('== 3. Programmes ORIGINAUX du TP (sans temps ni chauffage) : la page reste utilisable')
    ctx, pg, err = nouvelle(1366, 768)
    pg.goto(BASE + 'regulation.html'); pg.wait_for_selector('#code .l')
    brancher(pg, {'lignes': lignes('B0'), 'pasMs': 12}, 5000)   # sortie du vrai programme ORIGINAL B (« 32.00,35.00,T »)
    verif(pg.locator('#tab thead th').count() == 4 and pg.locator('#tab tbody tr').count() > 50, 'programme B original : tableau de 4 colonnes (t reçu, 3 mesures), %d lignes' % pg.locator('#tab tbody tr').count())
    verif('Commutations' not in pg.inner_text('#valeurs'), 'programme B original : pas de zones ni de commutations (pas de colonne chauffage)')
    pg.screenshot(path=f'{OUT}/6b_original_B.png'); verif(not err, 'aucune erreur JavaScript : ' + str(err[:3]))
    ctx.close()

    print('== 4. Titrateur : rien ne change (pas de programme, boutons de commande, courbe V-E)')
    ctx, pg, err = nouvelle(1366, 768)
    pg.goto(BASE + 'titrateur.html'); pg.wait_for_selector('#connecter')
    verif(not pg.locator('#carteProg').is_visible(), 'pas de carte « Programme » sur le titrateur')
    verif(pg.locator('#etapes li').count() == 3, 'les 3 étapes de branchement habituelles')
    pg.evaluate(MOCK + "; window.__installerCarte({programme:'titrateur', pasMs: 60})"); pg.click('#connecter'); pg.wait_for_timeout(2600)
    pg.click('#boutonsCommande button:has-text("Titrage classique")'); pg.wait_for_timeout(3000)
    verif(pg.locator('#tab tbody tr').count() >= 10, 'titrateur : tableau rempli (%d lignes)' % pg.locator('#tab tbody tr').count())
    verif('Commutations' not in pg.inner_text('#valeurs'), 'titrateur : pas de tuile « Commutations »')
    pg.screenshot(path=f'{OUT}/7_titrateur.png')
    verif(not err, 'aucune erreur JavaScript : ' + str(err[:3])); ctx.close()

    print('== 5. Diagnostics')
    ctx, pg, err = nouvelle(); pg.goto(BASE + 'regulation.html'); pg.wait_for_selector('#code .l')
    brancher(pg, {'muette': True}, 7000)
    t = pg.inner_text('#etat'); print('    ', t); verif('n’envoie rien' in t, 'carte muette : message au bout de 6 s'); ctx.close()
    ctx, pg, err = nouvelle(); pg.goto(BASE + 'regulation.html'); pg.wait_for_selector('#code .l')
    brancher(pg, {'charabia': True, 'pasMs': 100}, 3000)
    t = pg.inner_text('#etat'); print('    ', t); verif('illisibles' in t, 'mauvaise vitesse : message « caractères illisibles »'); ctx.close()

    print('== 6. Téléphone 390 px (la page ne doit pas casser)')
    ctx, pg, err = nouvelle(390, 800); pg.goto(BASE + 'regulation.html'); pg.wait_for_selector('#code .l')
    larg = pg.evaluate('document.documentElement.scrollWidth'); verif(larg <= 392, 'pas de défilement horizontal (largeur %d)' % larg)
    pg.screenshot(path=f'{OUT}/8_mobile.png', full_page=True); ctx.close()
    nav.close()
serveur.terminate()
print('\nRÉSULTAT :', 'TOUT EST BON' if ok else 'IL Y A DES ÉCHECS'); sys.exit(0 if ok else 1)
