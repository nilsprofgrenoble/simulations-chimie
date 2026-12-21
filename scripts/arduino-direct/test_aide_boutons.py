# Étape 4 « Boutons » de l'assistant (encart d'aide, message « le programme ne lit rien ») et « Part des élèves » (abscisse à choisir).
#   python3 -I scripts/arduino-direct/test_aide_boutons.py
# Captures (1366 px et 390 px) dans $TMPDIR/arduino-direct-test/aide_boutons/ : À REGARDER.
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test/aide_boutons'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8771', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8771/arduino-direct.html'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
LIGNES = ['t (s);Tension (V);brut'] + [f'{0.5 * i:.1f};{1.0 + 0.04 * i:.3f};{int(200 + 8 * i)}' for i in range(60)]
ok = True
def verif(c, m):
    global ok; print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)

try:
  with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    def page(url, w=1366, h=900, lignes=LIGNES):
        ctx = nav.new_context(viewport={'width': w, 'height': h}, permissions=['clipboard-read', 'clipboard-write'])
        pg = ctx.new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.on('dialog', lambda d: d.accept())
        pg.goto(BASE + url); pg.wait_for_timeout(700)
        pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": lignes, "pasMs": 25})})')
        return pg, err
    vis = lambda pg, s: pg.evaluate(f"(()=>{{const e=document.querySelector({json.dumps(s)});return !!e&&!e.hidden&&e.offsetParent!==null}})()")
    txt = lambda pg, s: pg.evaluate(f"(()=>{{const e=document.querySelector({json.dumps(s)});return e?e.innerText.replace(/\\s+/g,' ').trim():null}})()")

    for (w, h, nom) in [(1366, 900, '1366'), (390, 844, '390')]:
        print(f'== 1. Étape 4 « Boutons » ({nom} px)')
        pg, err = page('?creer=1', w, h)
        pg.click('#connecter'); pg.wait_for_timeout(2500)
        for _ in range(3): pg.click('#asSuite'); pg.wait_for_timeout(250)
        verif(vis(pg, '#asAideBoutons'), 'encart « Un bouton, ça marche comment ? » visible')
        verif('Le minimum' in txt(pg, '#asAideBoutons') and 'au début de loop()' in txt(pg, '#asAideBoutons') and 'téléversez-le dans la carte' in txt(pg, '#asAideBoutons'), 'le minimum et le rappel « téléversez » sont visibles d\'entrée')
        verif(pg.evaluate("[...document.querySelectorAll('#asAideBoutons details')].every(d=>!d.open)"), 'modèles complets et pièges repliés par défaut')
        pg.screenshot(path=f'{OUT}/E4_court_{nom}.png', full_page=True)
        verif('char mode' in txt(pg, '#asAideBoutons') and pg.evaluate("document.querySelector('#asAideBoutons .rangBtn button').textContent.startsWith('Ça continue')"), 'le cas « ça continue » est le premier et il est ouvert par défaut')
        pg.click('#asAideBoutons .rangBtn button:has-text("Une seule fois")'); pg.wait_for_timeout(200)
        # le minimum : copier, puis ajouter le bouton z
        pg.evaluate("navigator.clipboard.writeText('')")
        pg.click('text=Copier ces lignes'); pg.wait_for_timeout(200)
        verif("Serial.available() > 0" in pg.evaluate("navigator.clipboard.readText()") and "// ← ICI" in pg.evaluate("navigator.clipboard.readText()"), 'Copier ces lignes : le bout de code est dans le presse-papiers')
        pg.click('text=Ajouter le bouton « z » à ma liste'); pg.wait_for_timeout(200)
        verif(pg.evaluate("[...document.querySelectorAll('#asBoutons .rang.b input')].map(i=>i.value)") == ['z', 'Remettre à zéro'], 'le bouton z est dans la liste')
        # cas « ça continue » : variable mode
        pg.click('#asAideBoutons .rangBtn button:has-text("Ça continue")'); pg.wait_for_timeout(200)
        verif("char mode" in txt(pg, '#asAideBoutons') and "mode == 'm'" in txt(pg, '#asAideBoutons') and 'qu’une fois' in txt(pg, '#asAideBoutons'), 'cas « continu » : variable mode et explication')
        pg.evaluate("navigator.clipboard.writeText('')")
        pg.click('text=Copier ces lignes'); pg.wait_for_timeout(200)
        verif("char mode" in pg.evaluate("navigator.clipboard.readText()"), 'Copier (continu) : le code avec mode est copié')
        pg.screenshot(path=f'{OUT}/E4_continu_{nom}.png', full_page=True)
        pg.click('text=Ajouter « Marche » et « Arrêt » à ma liste'); pg.wait_for_timeout(200)
        verif(pg.evaluate("[...document.querySelectorAll('#asBoutons .rang.b input')].map(i=>i.value)") == ['z', 'Remettre à zéro', 'm', 'Marche', 'a', 'Arrêt'], 'Marche et Arrêt ajoutés à la liste')
        pg.click('#asAideBoutons .rangBtn button:has-text("Une seule fois")'); pg.wait_for_timeout(200)
        verif("if (c == 'z')" in txt(pg, '#asAideBoutons'), 'retour au cas « une seule fois »')
        pg.evaluate("document.querySelectorAll('#asAideBoutons details').forEach(d=>d.open=true)"); pg.wait_for_timeout(150)
        t = txt(pg, '#asAideBoutons')
        verif('Serial.available()' in t and "c == 'z'" in t and "c == 'm'" in t and 'parseInt' in t, 'trois modèles : un caractère, deux boutons, un nombre')
        verif(all(k in t for k in ['Fin de ligne', 'Vitesse', 'Majuscule', 'Guillemets', 'oublié']), 'les cinq pièges sont nommés')
        verif(pg.evaluate("document.querySelector('#asAideBoutons a[href=\"/?sim=466\"]')!==null"), 'lien vers la simulation 466')
        pg.screenshot(path=f'{OUT}/E4_{nom}.png', full_page=True)
        # le code copié est le code affiché
        pg.evaluate("navigator.clipboard.writeText('')")
        pg.click('#asAideBoutons details .exCode >> nth=1 >> text=Copier ce code'); pg.wait_for_timeout(200)
        verif("if (c == 'm')" in pg.evaluate("navigator.clipboard.readText()"), 'Copier ce code : le modèle 2 est dans le presse-papiers')
        # Ajouter à la liste
        pg.click('#asAideBoutons details .exCode >> nth=1 >> text=Ajouter ces boutons'); pg.wait_for_timeout(200)
        verif(pg.evaluate("[...document.querySelectorAll('#asBoutons .rang.b input')].map(i=>i.value)") == ['z', 'Remettre à zéro', 'm', 'Marche', 'a', 'Arrêt'], 'les deux boutons sont dans la liste')
        verif(pg.evaluate("[...document.querySelectorAll('#boutonsCommande button')].map(b=>b.textContent)") == ['Remettre à zéro', 'Marche', 'Arrêt'], 'et dans l\'aperçu élève')
        pg.click('#asAideBoutons details .exCode >> nth=1 >> text=Ajouter ces boutons'); pg.wait_for_timeout(200)
        verif(len(pg.evaluate("[...document.querySelectorAll('#asBoutons .rang.b')]")) == 3, 'pas de doublon au deuxième clic')
        # repli
        pg.click('#asAideBoutons .repli'); pg.wait_for_timeout(150)
        verif(not vis(pg, '#asAideBoutons .exCode') and vis(pg, '#asAideBoutons .bandeauCode'), 'replié : seul le bandeau reste')
        pg.click('#asAideBoutons .repli'); pg.wait_for_timeout(150)
        verif(vis(pg, '#asAideBoutons .exCode'), 'déplié de nouveau')
        verif(pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), 'aucun débordement horizontal')
        # programme collé qui ne lit rien / qui lit
        pg.fill('#asProg', 'void setup(){Serial.begin(9600);}\nvoid loop(){ Serial.println(analogRead(A0)); delay(500); }'); pg.wait_for_timeout(200)
        verif('ne lit aucune commande' in (txt(pg, '#asLitRien') or '') and 'n’auraient aucun effet' in (txt(pg, '#asLitRien') or ''), 'programme sans Serial.read : avertissement (boutons déjà dans la liste)')
        pg.screenshot(path=f'{OUT}/E4_ne_lit_rien_{nom}.png', full_page=True)
        pg.fill('#asProg', "void loop(){ if (Serial.available() > 0) { char c = Serial.read(); if (c == 'z') {} } }"); pg.wait_for_timeout(200)
        verif(txt(pg, '#asLitRien') == '' and pg.evaluate("[...document.querySelectorAll('#asPropo button')].map(b=>b.textContent)") == [], 'programme qui lit : pas d\'avertissement (la commande « z » est déjà dans la liste, donc non reproposée)')
        pg.fill('#asProg', ''); pg.wait_for_timeout(200)
        verif(txt(pg, '#asLitRien') == '', 'pas de programme collé : pas d\'avertissement')
        verif(not err, 'aucune erreur JS %s' % err)

    print('== 2. « Part des élèves » = abscisse à trouver : page élève')
    pg, err = page('?creer=1')
    pg.click('#connecter'); pg.wait_for_timeout(2500)
    for _ in range(4): pg.click('#asSuite'); pg.wait_for_timeout(250)
    pg.check('#asPaxes'); pg.wait_for_timeout(200)
    verif('graphique reste vide' in (txt(pg, '#asCorps') or ''), 'étape 5 : le collègue est prévenu')
    pg.click('#asSuite'); pg.wait_for_timeout(800)
    lien = pg.evaluate("(async()=>(await window.__assistant.liens()).el.lien)()")
    for (w, h, nom) in [(1366, 900, '1366'), (390, 844, '390')]:
        ctx = nav.new_context(viewport={'width': w, 'height': h}); pe = ctx.new_page(); er = []
        pe.on('pageerror', lambda e: er.append(str(e)))
        pe.goto(lien); pe.wait_for_timeout(800)
        pe.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": LIGNES, "pasMs": 25})})')
        pe.click('#connecter'); pe.wait_for_timeout(2500)
        etat = lambda: pe.evaluate("""()=>({opts:[...document.getElementById('axeXEleve').options].map(o=>o.value), val:document.getElementById('axeXEleve').value,
            puces:[...document.querySelectorAll('#puces .puce')].map(b=>b.textContent.trim().split(' ')[0]), jeu:document.getElementById('graphe').toDataURL().length})""")
        e0 = etat()
        verif(e0['val'] == '' and e0['puces'] == [], 'élève (%s) : abscisse « à choisir », aucune courbe proposée (%s)' % (nom, e0['opts']))
        verif('t' not in e0['opts'], 'élève : pas de doublon « Temps (s) » quand une colonne de temps existe')
        # le graphique est vide : on compare avec la même page après un choix
        pe.screenshot(path=f'{OUT}/Axes_avant_{nom}.png')
        pe.select_option('#axeXEleve', '0'); pe.wait_for_timeout(400)
        e1 = etat()
        verif(e1['val'] == '0' and e1['puces'] == ['Tension', 'brut'], 'abscisse = t (s) : courbes Tension et brut, jamais t (s) (%s)' % e1['puces'])
        verif(e1['jeu'] != e0['jeu'], 'le graphique est tracé seulement après le choix')
        pe.screenshot(path=f'{OUT}/Axes_apres_{nom}.png')
        pe.select_option('#axeXEleve', 'n'); pe.wait_for_timeout(400)
        e2 = etat()
        verif(e2['puces'] == ['t', 'Tension', 'brut'], 'abscisse = numéro de la mesure : t (s) devient une courbe possible (%s)' % e2['puces'])
        pe.select_option('#axeXEleve', '1'); pe.wait_for_timeout(400)
        verif(pe.evaluate("[...document.querySelectorAll('#puces .puce')].map(b=>b.textContent.trim().split(' ')[0])") == ['t', 'brut'], 'abscisse = Tension : Tension n\'est pas proposée en ordonnée')
        pe.evaluate("document.getElementById('nouvelleSeance')&&document.getElementById('nouvelleSeance').click()")
        verif(not er, 'aucune erreur JS %s' % er)

    print('== 3. Sans « part des élèves » : rien ne change')
    ctx = nav.new_context(viewport={'width': 1366, 'height': 900}); pe = ctx.new_page(); er = []
    pe.on('pageerror', lambda e: er.append(str(e)))
    pg2, _ = page('?creer=1')
    pg2.click('#connecter'); pg2.wait_for_timeout(2500)
    for _ in range(5): pg2.click('#asSuite'); pg2.wait_for_timeout(250)
    lien2 = pg2.evaluate("(async()=>(await window.__assistant.liens()).el.lien)()")
    pe.goto(lien2); pe.wait_for_timeout(800)
    pe.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": LIGNES, "pasMs": 25})})')
    pe.click('#connecter'); pe.wait_for_timeout(2500)
    verif(not vis(pe, '#axeEleve') and pe.evaluate("[...document.querySelectorAll('#puces .puce')].map(b=>b.textContent.trim().split(' ')[0])") == ['Tension', 'brut'], 'part « rien » : courbe tracée d\'entrée, pas de menu d\'abscisse')
    verif(not er, 'aucune erreur JS')
    nav.close()
finally:
    serveur.terminate()
print('\nTOUT EST BON' if ok else '\nÉCHECS')
sys.exit(0 if ok else 1)
