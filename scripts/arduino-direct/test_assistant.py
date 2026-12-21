# « J'ai mon montage » (V1) : le professeur remplit l'assistant, obtient son lien, puis l'élève ouvre ce lien (carte simulée) — de bout en bout.
#   python3 -I scripts/arduino-direct/test_assistant.py
# Contrôles : étapes de l'assistant, colonne cachée, bouton qui envoie la bonne commande, choix d'abscisse, plan B « mesures d'exemple »,
# lien incomplet, étalonnage générique, QR code lisible (relu avec jsQR si disponible), copie modifiable, pages d'impression.
# Captures (1366 px et 390 px) dans $TMPDIR/arduino-direct-test/assistant/ : À REGARDER.
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); DEPOT = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = os.environ.get('TMPDIR', '/tmp') + '/arduino-direct-test/assistant'; os.makedirs(OUT, exist_ok=True)
serveur = subprocess.Popen([sys.executable, '-m', 'http.server', '8768', '--directory', os.path.join(DEPOT, 'public')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BASE = 'http://localhost:8768/arduino-direct.html'
MOCK = open(os.path.join(ICI, 'carte_simulee.cjs'), encoding='utf-8').read()
TIT = 't (s);Tension (V);brut'
LIGNES = [TIT] + [f'{0.5 * i:.1f};{1.0 + 0.04 * i:.3f};{int(200 + 8 * i)}' for i in range(60)]
ok = True
def verif(c, m):
    global ok; print(('  OK  ' if c else '  ÉCHEC ') + m); ok &= bool(c)

try:
  with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    def page(w=1366, h=900, lignes=LIGNES, url='?creer=1', carte=True):
        ctx = nav.new_context(viewport={'width': w, 'height': h}, permissions=['clipboard-read', 'clipboard-write'])
        pg = ctx.new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e)))
        pg.on('dialog', lambda d: d.accept())
        pg.goto(BASE + url); pg.wait_for_timeout(700)
        if carte: pg.evaluate(MOCK + f'; window.__installerCarte({json.dumps({"lignes": lignes, "pasMs": 25})})')
        return pg, err
    vis = lambda pg, s: pg.evaluate(f"(()=>{{const e=document.querySelector({json.dumps(s)});return !!e&&!e.hidden&&e.offsetParent!==null}})()")
    txt = lambda pg, s: pg.evaluate(f"(()=>{{const e=document.querySelector({json.dumps(s)});return e?e.innerText.replace(/\\s+/g,' ').trim():null}})()")

    print('== 1. Le professeur remplit l\'assistant (1366 px)')
    pg, err = page()
    verif(vis(pg, '#assistant'), 'l\'assistant est affiché avec ?creer=1')
    pg.screenshot(path=f'{OUT}/P1_etape1_avant.png', full_page=True)
    pg.click('#connecter'); pg.wait_for_timeout(2500)
    verif('mesure' in txt(pg, '#asStatut') and '3 colonnes' in txt(pg, '#asStatut'), 'étape 1 : mesures reçues, 3 colonnes (%s)' % txt(pg, '#asStatut'))
    pg.screenshot(path=f'{OUT}/P1_etape1.png', full_page=True)
    pg.click('#asSuite'); pg.wait_for_timeout(300)
    noms = pg.evaluate("[...document.querySelectorAll('#asCorps .rang input[type=text]')].map(i=>i.value)")
    verif(noms[:6] == ['t', 's', 'Tension', 'V', 'brut', ''], 'étape 2 : noms et unités repris de la carte (%s)' % noms)
    pg.fill('#asCorps input[placeholder^="ex. : Absorbance"]', 'Loi de Beer-Lambert')
    pg.fill('#asCorps input[placeholder^="ex. : Première"]', 'Première')
    cases = pg.query_selector_all('#asCorps .rang input[type=checkbox]')
    cases[2].uncheck()                                                  # la colonne « brut » est cachée aux élèves
    pg.screenshot(path=f'{OUT}/P2_etape2.png', full_page=True)
    verif(txt(pg, '#titrePage') == 'Loi de Beer-Lambert', 'l\'aperçu suit le titre (%s)' % txt(pg, '#titrePage'))
    pg.click('#asSuite'); pg.wait_for_timeout(300)
    verif('Vos' in (txt(pg, '#asStatut') or '') and 'mesures actuelles' in txt(pg, '#asStatut'), 'étape 3 : exemple joint (%s)' % txt(pg, '#asStatut'))
    pg.screenshot(path=f'{OUT}/P3_apercu.png', full_page=True)
    pg.click('#asSuite'); pg.wait_for_timeout(300)
    pg.click('#asBoutons button >> text=Ajouter un bouton'); pg.wait_for_timeout(100)
    pg.fill('#asBoutons .rang.b input >> nth=0', 'z'); pg.fill('#asBoutons .rang.b input >> nth=1', 'Faire le zéro')
    verif(pg.evaluate("[...document.querySelectorAll('#boutonsCommande button')].map(b=>b.textContent)") == ['Faire le zéro'], 'l\'aperçu montre le bouton « Faire le zéro »')
    pg.fill('#asProg', "void loop(){ if (Serial.available()) { char c = Serial.read(); if (c == 'm') mesurer(); } }")
    verif(pg.evaluate("[...document.querySelectorAll('#asPropo button')].map(b=>b.textContent)") == ['+ « m »'], 'commande « m » repérée dans le programme collé')
    pg.screenshot(path=f'{OUT}/P4_boutons.png', full_page=True)
    pg.click('#asSuite'); pg.wait_for_timeout(300)
    pg.check('#asPaxes'); pg.screenshot(path=f'{OUT}/P5_part.png', full_page=True)
    pg.click('#asSuite'); pg.wait_for_function("document.getElementById('asLien')", timeout=5000); pg.wait_for_timeout(500)
    lien = pg.input_value('#asLien')
    verif('#f=' in lien and len(lien) < 1500, 'lien d\'élève produit, %d caractères' % len(lien))
    verif(vis(pg, '#asQR'), 'QR code affiché')
    pg.screenshot(path=f'{OUT}/P6_lien.png', full_page=True)
    verif(not err, 'aucune erreur JS côté professeur %s' % err)
    # copie modifiable
    pg.click('#asActions button >> text=Envoyer à un collègue'); pg.wait_for_timeout(300)
    copie = pg.evaluate("navigator.clipboard.readText()")
    verif('#c=' in copie, 'lien de copie modifiable copié')
    # QR relu avec jsQR (installé hors dépôt : cd /tmp/jsqr && npm i jsqr) : le décodage doit redonner exactement le lien
    JSQR = '/tmp/jsqr/node_modules/jsqr/dist/jsQR.js'
    LIRE_QR = """async (svgTxt) => { const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgTxt); await img.decode();
      const c = document.createElement('canvas'); c.width = c.height = 700; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 700, 700); x.drawImage(img, 0, 0, 700, 700);
      const d = x.getImageData(0, 0, 700, 700), r = jsQR(d.data, 700, 700); return r ? r.data : null; }"""
    if os.path.exists(JSQR):
        pg.add_script_tag(path=JSQR)
        svg = pg.evaluate("document.querySelector('#asQR svg').outerHTML")
        verif(pg.evaluate(LIRE_QR, svg) == lien, 'le QR code se relit et redonne exactement le lien')
        gros = pg.evaluate("""async () => { const L = FicheLien.valider({ t: 'Titre long pour mesurer la limite', s: 'Sous-titre de taille moyenne pour la limite', c: [['Grandeur A', 'u'], ['Grandeur B', 'v'], ['Grandeur C', 'w']], k: [['a', 'Premier bouton'], ['b', 'Second bouton']],
          x: [0.5, Array.from({ length: 120 }, (_, i) => [Math.sin(i) * 3.14159 + i, Math.cos(i * 1.7) * 2.718 + i * 0.5, Math.sin(i * 3.1) * 9.87])] });
          const r = await FicheLien.lienEleve(L, location.origin + location.pathname); const q = qrcode(0, 'L'); q.addData(r.lien); q.make(); return { n: r.lien.length, qr: r.qr, lien: r.lien, svg: q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }) }; }""") if pg.evaluate("!!window.qrcode") else None
        if gros:
            verif(gros['qr'] and gros['n'] <= 1500, 'lien de taille maximale : %d caractères, QR proposé' % gros['n'])
            verif(pg.evaluate(LIRE_QR, gros['svg']) == gros['lien'], 'le QR du lien de taille maximale se relit aussi')
    else:
        print('  --  jsQR absent (cd /tmp/jsqr && npm i jsqr) : QR non relu')

    print('== 2. Impressions (feuille pour la salle, fiche professeur)')
    pg.evaluate("window.print = () => {}")
    pg.click('#asActions button >> text=Imprimer la fiche pour la salle'); pg.wait_for_timeout(800)
    sal = pg.evaluate("(()=>{const f=document.querySelector('iframe[aria-hidden]');return f?f.contentDocument.body.innerText:''})()")
    verif('Loi de Beer-Lambert' in sal and 'Google Chrome' in sal and 'Mesures d’exemple' in sal, 'feuille de salle : titre, consignes, plan B')
    verif(pg.evaluate("(()=>{const f=document.querySelector('iframe[aria-hidden]');return !!f.contentDocument.querySelector('.qr svg')})()"), 'feuille de salle : QR code présent')

    print('== 3. L\'élève ouvre le lien (carte simulée)')
    rel = lien[lien.index('#'):]
    pe, erre = page(url=rel)
    verif(not vis(pe, '#assistant') if pe.query_selector('#assistant') else True, 'pas d\'assistant chez l\'élève')
    verif(txt(pe, '#titrePage') == 'Loi de Beer-Lambert' and txt(pe, '#niveau') == 'Première', 'titre et niveau')
    verif(vis(pe, '#boutonDemo') and 'Mesures d’exemple' in txt(pe, '#boutonDemo'), 'plan B visible : « Pas de carte ? Mesures d’exemple »')
    pe.screenshot(path=f'{OUT}/E1_avant.png', full_page=True)
    pe.click('#connecter'); pe.wait_for_timeout(2500)
    ths = pe.evaluate("[...document.querySelectorAll('#tab thead th')].map(t=>t.innerText.replace(/\\s+/g,' ').trim())")
    verif(len(ths) == 2 and 'brut' not in ' '.join(ths), 'colonne cachée absente du tableau (%s)' % ths)
    verif(vis(pe, '#axeEleve'), 'choix « En abscisse » visible au-dessus du graphique')
    pe.select_option('#axeXEleve', index=3 if pe.evaluate("document.getElementById('axeXEleve').options.length") > 3 else 1); pe.wait_for_timeout(300)
    verif(pe.evaluate("document.getElementById('axeX').value") == pe.evaluate("document.getElementById('axeXEleve').value"), 'le choix d\'abscisse est pris en compte')
    pe.click('#boutonsCommande button'); pe.wait_for_timeout(300)
    verif(pe.evaluate("window.__envoyes") == ['z'], 'le bouton envoie la commande « z » (%s)' % pe.evaluate("window.__envoyes"))
    pe.screenshot(path=f'{OUT}/E2_mesures.png', full_page=True)
    verif(not erre, 'aucune erreur JS côté élève %s' % erre)

    print('== 4. Plan B : élève sans carte (téléphone, 390 px)')
    pm, errm = page(w=390, h=800, url=rel, carte=False)
    pm.evaluate("Object.defineProperty(navigator,'serial',{value:undefined,configurable:true})")
    pm.click('#boutonDemo'); pm.wait_for_timeout(4500)
    verif('Mesures d’exemple' in txt(pm, '#bandeauDemo') and vis(pm, '#bandeauDemo'), 'bandeau « Mesures d’exemple »')
    nl = pm.evaluate("document.querySelectorAll('#tab tbody tr').length")
    verif(nl >= 10, 'les mesures d\'exemple arrivent (%d lignes)' % nl)
    pm.screenshot(path=f'{OUT}/M1_exemple_390.png', full_page=True)
    verif(not errm, 'aucune erreur JS %s' % errm)

    print('== 5. Liens invalides')
    for nom, h in [('incomplet', rel[:len(rel) // 2]), ('n\'importe quoi', '#f=zzz'), ('version inconnue', '#f=9z.AAAA')]:
        pi, ei = page(url=h)
        verif(vis(pi, '#lienInvalide') and 'incomplet' in txt(pi, '#lienInvalide'), 'lien %s : message clair' % nom)
        verif(not vis(pi, '#carteBranchement'), 'lien %s : pas de page à moitié cassée' % nom)
        verif(not ei, 'lien %s : aucune erreur JS %s' % (nom, ei))
    pi, ei = page(url=rel[:len(rel) // 2].replace('#f=', '#c='))
    verif(vis(pi, '#assistant') and vis(pi, '#lienInvalide'), 'copie incomplète : message + assistant vide')
    pi.screenshot(path=f'{OUT}/I1_copie_incomplete.png', full_page=True)

    print('== 6. Copie modifiable : le collègue retrouve tout')
    pc, ec = page(url=copie[copie.index('#'):])
    pc.wait_for_timeout(500)
    verif(vis(pc, '#assistant') and txt(pc, '#titrePage') == 'Loi de Beer-Lambert', 'la copie ouvre l\'assistant déjà rempli')
    d = pc.evaluate("window.__assistant.donnees()")
    verif(d['programme'].startswith('void loop') and d['colonnes'][2]['masquee'] is True and d['boutons'][0]['code'] == 'z' and d['part'] == 'axes' and d['exemple'], 'colonnes, bouton, programme, part et exemple retrouvés')
    pc.screenshot(path=f'{OUT}/C1_copie.png', full_page=True)
    verif(not ec, 'aucune erreur JS %s' % ec)

    print('== 7. Étalonnage générique')
    pg2, e2 = page()
    pg2.evaluate("""async () => {}""")
    h = pg2.evaluate("""async () => { const L = FicheLien.valider({ t: 'Étalonnage colorimètre', c: [['t', 's'], ['Tension', 'V'], ['brut', '', 1]], p: 'e', e: [1, 'Concentration', 'mol/L'], f: 'nl' });
      return '#f=' + await FicheLien.ecrire(L, false); }""")
    pt, et = page(url=h, lignes=LIGNES)
    pt.click('#connecter'); pt.wait_for_timeout(2000)
    verif(vis(pt, '#carteEtal'), 'la carte d\'étalonnage est visible sans programme')
    verif('Concentration' in txt(pt, '#carteEtal') and 'Tension' in txt(pt, '#carteEtal'), 'noms repris dans la carte (%s)' % (txt(pt, '#carteEtal') or '')[:90])
    verif('profondeur' not in txt(pt, '#carteEtal'), 'aucune trace du texte du château d\'eau')
    pt.fill('#etCorps input[data-i="0"][data-k="0"]', '0'); pt.fill('#etCorps input[data-i="0"][data-k="1"]', '1,05')
    pt.click('#etAjouter'); pt.fill('#etCorps input[data-i="1"][data-k="0"]', '0,5'); pt.fill('#etCorps input[data-i="1"][data-k="1"]', '1,45')
    pt.click('#etModele'); pt.wait_for_timeout(300)
    verif('Concentration =' in txt(pt, '#etEq'), 'droite modélisée : %s' % txt(pt, '#etEq'))
    pt.screenshot(path=f'{OUT}/T1_etalonnage.png', full_page=True)
    verif(not et, 'aucune erreur JS %s' % et)

    print('== 8. Lien malveillant : rien ne s\'exécute')
    mal = pg2.evaluate("""async () => { const o = { t: '<img src=x onerror="window.__pwn=1">', s: '<script>window.__pwn=1<\\/script>', n: '<b>1</b>', c: [['<img src=x onerror="window.__pwn=1">', '<i>V</i>']], k: [['a', '<img src=x onerror="window.__pwn=1">']], p: 'e', e: [0, '<img src=x onerror="window.__pwn=1">', 'u'] };
      return '#f=' + await FicheLien.ecrire(FicheLien.valider(o), false); }""")
    pm2, em2 = page(url=mal); pm2.click('#connecter'); pm2.wait_for_timeout(2000)
    verif(pm2.evaluate("window.__pwn") is None and pm2.evaluate("document.querySelectorAll('img[src=x]').length") == 0, 'aucun code ni balise venus du lien')
    verif(not em2, 'aucune erreur JS %s' % em2)
    print('== 9. Assistant sur téléphone (390 px) : la page ne doit pas casser')
    ph, eph = page(w=390, h=800)
    ph.click('#connecter'); ph.wait_for_timeout(2000)
    ph.screenshot(path=f'{OUT}/T390_etape1.png', full_page=False)
    ph.click('#asSuite'); ph.wait_for_timeout(300); ph.screenshot(path=f'{OUT}/T390_etape2.png', full_page=False)
    for _ in range(4): ph.click('#asSuite'); ph.wait_for_timeout(200)
    ph.wait_for_function("document.getElementById('asLien')", timeout=5000); ph.wait_for_timeout(500)
    ph.screenshot(path=f'{OUT}/T390_etape6.png', full_page=False)
    debord = ph.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2")
    verif(not debord, 'aucun débordement horizontal à 390 px')
    verif(not eph, 'aucune erreur JS %s' % eph)
finally:
    serveur.terminate()
print('\nTOUT EST BON' if ok else '\nIL Y A DES ÉCHECS'); sys.exit(0 if ok else 1)
