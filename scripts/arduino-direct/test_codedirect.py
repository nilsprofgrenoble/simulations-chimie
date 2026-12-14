# Essai caché « Code en direct » (?essai=code) : voir README.md
#   python3 -I scripts/arduino-direct/test_codedirect.py
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test/captures'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8769', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8769/'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
TB = 't (s);Seuil bas (°C);Seuil haut (°C);T (°C);Chauffage (0/1)'
TA = 't (s);Consigne (°C);T (°C);Chauffage (0/1)'
ok = True
def verif(c, m):
    global ok; print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)

def lignesB(rows, bas=32, haut=35):  # rows : [(T, chauffage)]
    return [TB] + [f'{2*i};{bas};{haut};{T:.2f};{c}' for i, (T, c) in enumerate(rows)]
def lignesA(rows, cons=33.5):
    return [TA] + [f'{2*i};{cons};{T:.2f};{c}' for i, (T, c) in enumerate(rows)]

def etat(nav, L, url='regulation.html?essai=code', nom=None):
    pg = nav.new_context(viewport={'width': 1366, 'height': 1100}).new_page(); err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(BASE + url); pg.wait_for_timeout(700)
    pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": L, "pasMs": 40})})')
    pg.click('#connecter'); pg.wait_for_timeout(2200 + 40 * len(L))
    pg.evaluate("window.__carte.arreter()"); pg.wait_for_timeout(900)
    msg = pg.inner_text('#cdMessage')
    actifs = pg.evaluate("[...document.querySelectorAll('#cdCode .l[class*=actif-]')].map(d=>d.className.replace('l actif-','')+':'+d.innerText.trim().slice(0,40))")
    garde = pg.evaluate("!!document.querySelector('#cdCode .garde.on')")
    badges = pg.evaluate("[...document.querySelectorAll('#cdCode .badge')].map(b=>b.innerText)")
    if nom: pg.locator('#carteCodeDirect').scroll_into_view_if_needed(); pg.screenshot(path=f'{OUT}/{nom}.png', full_page=True)
    verif(not err, 'aucune erreur JS ' + str(err[:1]))
    return pg, msg, actifs, garde, badges

with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    print('== B : température sous le seuil bas -> bloc « allume »')
    pg, m, a, g, b = etat(nav, lignesB([(30, 1), (30.5, 1)]), nom='C1_B_allume')
    verif(any(x.startswith('allume:') for x in a) and not any(x.startswith('eteint:') for x in a) and not g, f'bloc allume surligné {a}')
    verif('allume' in m and '32' in m and 'mesures reçues' in m, 'message : ' + m)
    print('== B : zone d’hystérésis, lampe allumée -> aucune condition vraie')
    pg, m, a, g, b = etat(nav, lignesB([(30, 1), (33.5, 1)]), nom='C2_B_hysteresis')
    verif(not a and g, 'aucun bloc surligné, message « garde son état » dans le code')
    verif('aucune condition' in m and 'allumée' in m, 'message : ' + m)
    print('== B : zone d’hystérésis, lampe éteinte (en descendant)')
    pg, m, a, g, b = etat(nav, lignesB([(36, 0), (33.5, 0)]))
    verif(not a and g and 'éteinte' in m, 'message : ' + m)
    print('== B : au-dessus du seuil haut -> bloc « éteint »')
    pg, m, a, g, b = etat(nav, lignesB([(34, 1), (35.6, 0)]), nom='C3_B_eteint')
    verif(any(x.startswith('eteint:') for x in a) and not any(x.startswith('allume:') for x in a), f'bloc eteint surligné {a}')
    print('== B : seuils modifiés par l’élève (28 et 31) : le surlignage suit')
    pg, m, a, g, b = etat(nav, lignesB([(26, 1), (29.5, 1)], bas=28, haut=31))
    verif(not a and g and '28' in m and '31' in m, 'message : ' + m)
    verif(any('28' in x for x in b), f'pastilles {b}')
    print('== A : une consigne')
    pg, m, a, g, b = etat(nav, lignesA([(30, 1), (31, 1)]), nom='C4_A_allume')
    verif(any(x.startswith('allume:') for x in a) and not g, f'A allume {a}')
    pg, m, a, g, b = etat(nav, lignesA([(33, 1), (34.2, 0)]))
    verif(any(x.startswith('eteint:') for x in a) and not any(x.startswith('allume:') for x in a), f'A éteint {a} / {m}')
    print('== Mesures qui ne collent pas au code : prudence affichée')
    pg, m, a, g, b = etat(nav, lignesB([(30, 1), (30, 0)]))
    verif('ne correspondent pas' in m and not a, 'message : ' + m)
    print('== Démonstration sans carte')
    pg = nav.new_context(viewport={'width': 1366, 'height': 1100}).new_page(); err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto(BASE + 'regulation.html?essai=code'); pg.wait_for_timeout(700)
    pg.click('#boutonDemo'); pg.wait_for_timeout(9000)
    m = pg.inner_text('#cdMessage')
    verif('mesures reçues' in m and not err, 'démonstration : ' + m)
    pg.screenshot(path=f'{OUT}/C5_demo.png', full_page=True)
    print('== Sans ?essai=code : rien ne change')
    reqs = []
    pg = nav.new_context(viewport={'width': 1366, 'height': 900}).new_page(); pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(BASE + 'regulation.html'); pg.wait_for_timeout(1200)
    verif(pg.locator('#carteCodeDirect').count() == 0, 'aucune carte « Code en direct » sur la page normale')
    verif(not any('essai-code' in u for u in reqs), 'le fichier de l’essai n’est même pas demandé')
    verif('Code en direct' not in pg.inner_text('body') and 'essai' not in pg.inner_text('#etapesBar'), 'rien dans le menu des étapes')
    for page in ['experiences.html']:
        pg.goto(BASE + page); pg.wait_for_timeout(500)
        verif('Code en direct' not in pg.inner_text('body'), page + ' : rien')
    print('== Impression : la carte est cachée')
    pg = nav.new_context(viewport={'width': 1366, 'height': 900}).new_page(); pg.goto(BASE + 'regulation.html?essai=code'); pg.wait_for_timeout(800)
    pg.emulate_media(media='print'); verif(not pg.is_visible('#carteCodeDirect'), 'carte masquée à l’impression')
print('\nTOUT VERT' if ok else '\nDES ÉCHECS')
serveur.terminate(); sys.exit(0 if ok else 1)
