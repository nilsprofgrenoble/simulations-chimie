# Test de l'expérience « château d'eau » (fiche chateau) : programmes, carte simulée, programme en direct, étalonnage, démo.
#   python3 -I scripts/arduino-direct/test_chateau.py      (Playwright + Chrome ; g++ pour rejouer les vrais programmes .ino)
# Les programmes de régulation ont des lignes à compléter (seuils, équation) : le test les remplit avant de les compiler sur PC.
import json, os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
TMP = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test'; os.makedirs(TMP, exist_ok=True)
OUT = TMP + '/captures'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8771', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8771/'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
PROG = os.path.join(DEPOT, 'public', 'programmes')

def completer(bas, haut):
    t = open(os.path.join(PROG, 'Regulation_niveau.ino'), encoding='utf-8').read()
    t = t.replace('float Seuil_bas  = ;', f'float Seuil_bas  = {bas};').replace('float Seuil_haut = ;', f'float Seuil_haut = {haut};')
    t = t.replace('HauteurEau = ;', 'HauteurEau = 22.7 * Vpression - 4.5;')
    f = f'{TMP}/niveau_{bas}_{haut}.ino'; open(f, 'w', encoding='utf-8').write(t); return f
def produire(nom, ino, duree, tube=0, ordres=()):
    exe = f'{TMP}/runN_{nom}'
    subprocess.run(['g++', '-std=c++17', '-include', 'cstdint', '-x', 'c++', f'-DSKETCH="{ino}"', '-I', os.path.join(ICI, 'stub_niveau'), os.path.join(ICI, 'stub_niveau', 'run.cpp'), '-o', exe], check=True)
    return [l.rstrip('\r\n') for l in subprocess.run([exe, str(duree), str(tube), *ordres], capture_output=True, text=True, check=True).stdout.split('\n') if l.strip()]
S = {
    'deux': produire('deux', completer(19.0, 20.0), 240),
    'un': produire('un', completer(19.5, 19.5), 120),
    'tube': produire('tube', completer(19.0, 20.0), 90, 1),
    'debit': produire('debit', completer(19.0, 20.0), 120, 0, ('10:1', '22.5:0', '30:2', '40:1')),
    'etal': produire('etal', os.path.join(PROG, 'Etalonnage_pression.ino'), 10),
}
def mesures(L): return [l.split(';') for l in L if l[:1].isdigit()]
def commut(L): p = [int(x[4]) for x in mesures(L)]; return sum(1 for a, b in zip(p, p[1:]) if a != b)
ok = True
def verif(c, m):
    global ok
    print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)

print('== 0. Programmes rejoués sur PC (réservoir simulé)')
P = [l for l in S['debit'] if l.startswith(('POMPE', 'REGULATION'))]
verif(P == ['POMPE : marche (mesure du debit)', 'POMPE : arret apres 12.5 s', 'REGULATION reprise', 'POMPE : marche (mesure du debit)', 'POMPE : arret apres 30.0 s'], f'débit : marche, arrêt chronométré, reprise, arrêt automatique à 30 s ({P})')
verif(commut(S['deux']) >= 6 and commut(S['deux']) < 40, f"deux seuils : {commut(S['deux'])} commutations en 4 min (cycles réguliers)")
verif(commut(S['un']) > 3 * commut(S['deux']) / 2, f"un seuil : {commut(S['un'])} commutations en 2 min (le relais « claque »)")
verif(any('SECURITE' in l for l in S['tube']), 'tube débranché : arrêt de sécurité signalé')
verif(int(mesures(S['tube'])[-1][4]) == 0, 'tube débranché : la pompe finit arrêtée')
verif(S['etal'][0] == 't (s);Vpression (V)' and len(mesures(S['etal'])) >= 18, 'étalonnage : titres puis une mesure toutes les 0,5 s')

with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    def nouvelle(w=1366, h=768):
        ctx = nav.new_context(viewport={'width': w, 'height': h}, permissions=['clipboard-read', 'clipboard-write'])
        pg = ctx.new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append(m.text) if m.type == 'error' else None)
        return ctx, pg, err
    def brancher(pg, L, pas=30, attendre=None):
        pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": L, "pasMs": pas})})')
        pg.click('#connecter'); pg.wait_for_timeout(attendre or (1500 + pas * len(L)))

    print('== 1. Fiche, programmes, étalonnage avec la carte')
    ctx, pg, err = nouvelle()
    pg.goto(BASE + 'chateau-eau.html'); pg.wait_for_selector('#code .l', timeout=8000)
    verif('tp=chateau' in pg.url, 'chateau-eau.html redirige vers ?tp=chateau')
    verif(pg.locator('#progOnglets button').count() == 2, 'deux programmes (étalonnage, régulation)')
    verif(pg.locator('#code .l.mod').count() == 0, 'programme d’étalonnage : rien à modifier')
    pg.wait_for_timeout(900)
    verif(pg.locator('#carteEtal').is_visible() and not pg.locator('#carteCodeDirect').is_visible(), 'étalonnage visible, programme en direct caché')
    brancher(pg, S['etal'], 40)
    verif('Vpression' in pg.inner_text('#valeurs'), 'la tension s’affiche dans « Dernière mesure »')
    verif(pg.text_content('#mgAffN') == 'Vpression (V)', 'montage : l’afficheur montre la tension pendant l’étalonnage')
    verif(pg.locator('#etCorps tr').count() == 1 and pg.input_value('#etCorps input[data-i="0"][data-k="1"]') == '', 'aucun point pris automatiquement')
    for i, (h, v) in enumerate([('5', '0,42'), ('10', '0,64'), ('15', '0.86'), ('20', '1,09'), ('25', '1,31')]):
        pg.fill(f'#etCorps input[data-i="{i}"][data-k="0"]', h); pg.fill(f'#etCorps input[data-i="{i}"][data-k="1"]', v)
        pg.press(f'#etCorps input[data-i="{i}"][data-k="1"]', 'Enter')
    verif(pg.inner_text('#etEq') == '', 'pas de droite tant que l’élève ne la demande pas')
    pg.click('#etModele'); pg.wait_for_timeout(300)
    eq = pg.inner_text('#etEq'); print('     ', eq)
    verif(re.search(r'h = 22,\d × Vpression − 4,\d\d', eq) is not None and 'R²' in eq, 'droite modélisée : a ≈ 22,6 cm/V, b ≈ −4,5 cm, 3 chiffres significatifs')
    pg.fill('#etCorps input[data-i="5"][data-k="1"]', '1,2x'); pg.wait_for_timeout(100)
    verif(pg.locator('#etCorps input.faux').count() == 1, 'valeur illisible signalée en rouge')
    pg.evaluate("navigator.clipboard.writeText('')"); pg.click('#etCopier'); pg.wait_for_timeout(200)
    cp = pg.evaluate('navigator.clipboard.readText()')
    verif(cp.startswith('h (cm)\tVpression (V)\n5\t0,42') and '0,86' in cp, 'copie du tableau (virgules décimales)')
    pg.locator('#carteEtal').screenshot(path=f'{OUT}/ch1_etalonnage.png')
    pg.reload(); pg.wait_for_timeout(1200)
    verif(pg.input_value('#etCorps input[data-i="2"][data-k="1"]') == '0.86' and 'Vpression' in pg.inner_text('#etEq'), 'tableau et droite retrouvés après rechargement')
    verif(not err, 'aucune erreur JS ' + str(err[:2])); ctx.close()

    print('== 2. Régulation à deux seuils (vrai programme rejoué)')
    ctx, pg, err = nouvelle()
    pg.goto(BASE + 'arduino-direct.html?tp=chateau'); pg.wait_for_selector('#code .l', timeout=8000)
    pg.click('#progOnglets button:nth-child(2)'); pg.wait_for_timeout(500)
    verif(pg.locator('#code .l.mod').count() == 3, 'programme de régulation : 3 lignes à modifier (seuils, équation)')
    verif(not pg.locator('#carteEtal').is_visible(), 'étalonnage vide : caché pendant la régulation')
    L = S['deux']; k = next(i for i, l in enumerate(L) if l[:1].isdigit() and float(l.split(';')[3]) > 19.6)   # jusqu'à une montée dans la zone d'hystérésis, pompe en marche
    brancher(pg, L[:k + 1], 25); pg.wait_for_timeout(900)
    m = pg.inner_text('#cdMessage'); print('     ', m)
    verif('aucune condition' in m and 'en marche' in m, 'entre les seuils, pompe en marche : « aucune condition n’est vraie »')
    verif(pg.locator('#cdCode .garde.on').count() == 1, 'ligne « la pompe garde son état » affichée')
    verif(pg.locator('#cdCode .l.actif-mesure').count() == 3, 'lecture de A1 et calcul de h surlignés')
    verif(re.search(r'h = \d+,\d+ cm', pg.inner_text('#cdCode')) is not None, 'badge « h = … cm » sur la ligne de l’équation')
    pg.evaluate('window.__carte.arreter()')
    ctx.close()
    ctx, pg, err = nouvelle()
    pg.goto(BASE + 'arduino-direct.html?tp=chateau'); pg.wait_for_selector('#code .l', timeout=8000)
    pg.click('#progOnglets button:nth-child(2)'); pg.wait_for_timeout(300)
    brancher(pg, L, 12)
    verif(pg.locator('#tab thead th').count() == 5, 'tableau : 5 colonnes (t, seuils, h, Pompe)')
    tu = pg.inner_text('#valeurs'); print('      tuiles :', tu.replace('\n', ' | '))
    verif('Commutations' in tu, 'tuile Commutations')
    verif(pg.locator('#carteCodeDirect').is_visible() and pg.locator('#cdCode .l[class*=actif-]').count() >= 3, 'programme en direct affiché et surligné')
    y = float(pg.get_attribute('#mgEau', 'y')); verif(80 < y < 110, f'montage : niveau d’eau dessiné vers 19-20 cm (y = {y})')
    verif(pg.locator('#mgSeuils line').count() == 2, 'montage : deux traits de seuil')
    hg = pg.evaluate("document.getElementById('graphe').offsetHeight"); verif(hg >= 320, f'graphique non rapetissé par les cartes du dessous ({hg} px)')
    pg.screenshot(path=f'{OUT}/ch2_deux_seuils.png', full_page=True)
    verif(not err, 'aucune erreur JS ' + str(err[:2])); ctx.close()

    print('== 3. Un seuil, puis tube débranché')
    ctx, pg, err = nouvelle()
    pg.goto(BASE + 'arduino-direct.html?tp=chateau'); pg.wait_for_selector('#code .l', timeout=8000)
    pg.click('#progOnglets button:nth-child(2)'); pg.wait_for_timeout(300)
    brancher(pg, S['un'], 12)
    verif(pg.locator('#mgSeuils line').count() == 1, 'un seuil : un seul trait dans le réservoir')
    m = pg.inner_text('#cdMessage'); verif('met la pompe en marche' in m or 'arrête la pompe' in m or 'égale au seuil' in m, 'un seuil : un des deux blocs s’exécute')
    pg.evaluate('window.__carte.arreter()'); ctx.close()
    ctx, pg, err = nouvelle()
    pg.goto(BASE + 'arduino-direct.html?tp=chateau'); pg.wait_for_selector('#code .l', timeout=8000)
    pg.click('#progOnglets button:nth-child(2)'); pg.wait_for_timeout(300)
    brancher(pg, S['tube'], 10)
    m = pg.inner_text('#cdMessage'); print('     ', m)
    verif('arrêt de sécurité' in m, 'tube débranché : la page explique l’arrêt de sécurité')
    verif(pg.locator('#message .ligne').count() == 1, 'message SECURITE affiché une seule fois (pas répété)')
    verif(not err, 'aucune erreur JS ' + str(err[:2])); ctx.close()

    print('== 4. Démonstration (deux seuils puis un seuil), nouvelle séance')
    ctx, pg, err = nouvelle()
    pg.goto(BASE + 'chateau-eau.html?demo=1'); pg.wait_for_timeout(6000)
    verif(pg.locator('#bandeauDemo').is_visible() and pg.locator('#demoSeuils').is_visible(), 'démo lancée avec le choix deux seuils / un seuil')
    verif('Torricelli' in pg.text_content('#demoHyp'), 'hypothèses du modèle affichées')
    n1 = pg.evaluate('essais.length'); pg.click('#demoSeuils button[data-m="un"]'); pg.wait_for_timeout(3000)
    verif(pg.evaluate('essais.length') == n1 + 1, 'un seuil : nouvel essai (les deux se superposent)')
    verif(pg.evaluate("essaiCourant().lignes.slice(-1)[0].v[1]") == 19.5, 'un seuil : seuils à 19,5 cm')
    pg.click('#demoQuitter'); pg.wait_for_timeout(400)
    pg.evaluate("document.getElementById('carteProg').open = true")
    pg.click('#progOnglets button:nth-child(1)'); pg.wait_for_timeout(300)
    pg.click('#boutonDemo'); pg.wait_for_timeout(3000)
    verif(not pg.locator('#demoSeuils').is_visible() and 'Vpression' in pg.inner_text('#valeurs'), 'démo d’étalonnage : tension, sans choix de seuils')
    pg.fill('#etCorps input[data-i="0"][data-k="0"]', '5'); pg.wait_for_timeout(300)
    pg.click('#demoQuitter'); pg.wait_for_timeout(300)
    verif(not err, 'aucune erreur JS ' + str(err[:2])); ctx.close()
    ctx, pg, err = nouvelle()
    pg.goto(BASE + 'arduino-direct.html?tp=chateau'); pg.wait_for_selector('#code .l', timeout=8000)
    brancher(pg, S['etal'], 30)
    pg.fill('#etCorps input[data-i="0"][data-k="0"]', '5'); pg.wait_for_timeout(300)
    pg.click('#seanceBouton'); pg.wait_for_timeout(500)
    verif(pg.input_value('#etCorps input[data-i="0"][data-k="0"]') == '', '« Nouvelle séance » vide aussi le tableau d’étalonnage')
    verif(not err, 'aucune erreur JS ' + str(err[:2])); ctx.close()

    print('== 5. Téléphone 390 px et accueil')
    ctx, pg, err = nouvelle(390, 800)
    pg.goto(BASE + 'arduino-direct.html?tp=chateau&demo=1'); pg.wait_for_timeout(5000)
    verif(pg.locator('#carteCodeDirect').is_visible(), 'téléphone : programme en direct visible en démo')
    larg = pg.evaluate('document.documentElement.scrollWidth'); verif(larg <= 392, f'téléphone : pas de défilement horizontal ({larg} px)')
    pg.screenshot(path=f'{OUT}/ch5_telephone.png', full_page=True)
    verif(not err, 'aucune erreur JS ' + str(err[:2])); ctx.close()
    ctx, pg, err = nouvelle()
    pg.goto(BASE + 'experiences.html'); pg.wait_for_timeout(800)
    verif(pg.locator('article.exp').count() == 4, 'accueil : quatre expériences')
    verif('château' in pg.inner_text('#liste').lower(), 'accueil : carte du château d’eau')
    pg.screenshot(path=f'{OUT}/ch5_accueil.png', full_page=True)
    verif(not err, 'aucune erreur JS ' + str(err[:2])); ctx.close()
    nav.close()
serveur.terminate()
print('\nTOUT EST BON' if ok else '\nDES TESTS ÉCHOUENT'); sys.exit(0 if ok else 1)
