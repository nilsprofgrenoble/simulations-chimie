# Tester la page « Arduino en direct » et les programmes RegulTemp sans carte

- `carte_simulee.cjs` : fausse carte Web Serial (régulation A/B, titrateur, carte muette, mauvaise vitesse, rejeu de lignes).
- `stub/` : mini-Arduino pour PC (enceinte chauffée, capteur en retard, relais) : il fait tourner les vrais fichiers `.ino` et produit leur sortie série.
- `test_regul.py` : lance la page dans Chrome avec la carte simulée (régulation A et B, programmes originaux du TP, titrateur, diagnostics, téléphone). Variables : `CHROME`, `TMPDIR`. Les captures vont dans `$TMPDIR/arduino-direct-test/captures`.
- `compiler_uno.sh` : compile les `.ino` pour une carte Uno avec avr-gcc et le noyau Arduino officiel (même compilateur que l'IDE ; pas un téléversement).
- `originaux/` : programmes du TP tels que fournis (sans temps ni colonne chauffage), pour vérifier que la page les lit encore.

Le modèle d'enceinte est qualitatif : il vérifie la logique des programmes, pas les valeurs réelles.

- `test_lignes_coupees.py` : ligne coupée au début, titres collés (« 3t (s) »), titres gardés après « Tout effacer » / « Nouvelle séance », carte redémarrée en cours de séance (nouvel essai), octets parasites. Dans `lignes` de la carte simulée : `#attendre 1500` = silence de 1500 ms, `#brut texte` = texte sans fin de ligne.
- `test_degre.py` : symbole « ° » des titres (UTF-8 normal, UTF-8 coupé entre deux paquets, programme enregistré en Windows-1252, ligne coupée) : tableau, tuiles, titres gardés, copie, CSV, image, impression, et avertissement de mauvaise vitesse conservé. Dans `lignes` de la carte simulée : `#hex 74 20 ...` = octets bruts.
- `test_codedirect.py` : « Code en direct » en essai caché pour la régulation de température (`?essai=code`, fichier `public/arduino-direct-essai-code.js`) : programmes A et B, zone d'hystérésis, seuils modifiés, mesures incohérentes, démonstration, absence totale sans le paramètre, impression. Le même fichier sert d'office au château d'eau (fiche `codeDirect: 'niveau'`) : ne pas le supprimer.
- `stub_niveau/` : mini-Arduino pour PC du château d'eau (réservoir de 400 cm², pompe 2 L/min, robinet en √h, MPX5010DP sur A1, vaguelettes quand la pompe verse, tube débranché en option).
- `test_chateau.py` : expérience « château d'eau » (`?tp=chateau`, `chateau-eau.html`) : programmes rejoués (deux seuils, un seuil, tube débranché, étalonnage), programme en direct, tableau d'étalonnage saisi à la main + droite modélisée + copie + rechargement + « Nouvelle séance », montage animé, démonstration deux seuils / un seuil, téléphone, accueil. Les lignes à compléter de `Regulation_niveau.ino` sont remplies par le test (19 / 20 cm, h = 22,7 V − 4,5).
- `stub_titrateur/` : mini-Arduino pour PC du titrateur (pompe 0,5 mL/s sur D7, électrode sur A0, titrage Fe²⁺/MnO₄⁻ en Nernst simplifié, Veq vrai 14,6 mL, ±1 pas de CAN, artefact optionnel sur UNE mesure, commandes datées « 6@0 0@20 »).
- `test_titrateur.py` : fait tourner le vrai `public/programmes/Titrateur.ino` (valeurs remplies) : seuil confirmé et dérivée, avec et sans artefact, interruption par 0, C2 non complété ; puis rejoue la sortie sur la page (programme, 6 lignes surlignées, courbe, résultat).

## « Guidez-moi » (`arduino-direct.html?guide=1`)
- Recettes (une par grandeur) : `public/experiences/recettes.js` ; écrans : `public/experiences/guide.js` ; la dernière partie est l'assistant de la V1.
- Ajouter une recette : 1) un `.ino` dans `public/programmes/` (titres `t (s);Nom (unité)`, 9600 bauds) ; 2) une entrée dans `RECETTES` (matériel, un élément de câblage par écran, `juger`) ;
  3) `node scripts/arduino-direct/dessins_recettes.mjs` (dessins) ; 4) une icône dans `guide.js` si nouveau composant ; 5) changer les `?v=` ; 6) les tests ci-dessous.
- Tests : `node scripts/arduino-direct/test_recettes.mjs` et `python3 -I scripts/arduino-direct/test_guide.py` (captures dans /tmp/v2/guide : les regarder).
