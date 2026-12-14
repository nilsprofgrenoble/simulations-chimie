# Tester la page « Arduino en direct » et les programmes RegulTemp sans carte

- `carte_simulee.cjs` : fausse carte Web Serial (régulation A/B, titrateur, carte muette, mauvaise vitesse, rejeu de lignes).
- `stub/` : mini-Arduino pour PC (enceinte chauffée, capteur en retard, relais) : il fait tourner les vrais fichiers `.ino` et produit leur sortie série.
- `test_regul.py` : lance la page dans Chrome avec la carte simulée (régulation A et B, programmes originaux du TP, titrateur, diagnostics, téléphone). Variables : `CHROME`, `TMPDIR`. Les captures vont dans `$TMPDIR/arduino-direct-test/captures`.
- `compiler_uno.sh` : compile les `.ino` pour une carte Uno avec avr-gcc et le noyau Arduino officiel (même compilateur que l'IDE ; pas un téléversement).
- `originaux/` : programmes du TP tels que fournis (sans temps ni colonne chauffage), pour vérifier que la page les lit encore.

Le modèle d'enceinte est qualitatif : il vérifie la logique des programmes, pas les valeurs réelles.

- `test_lignes_coupees.py` : ligne coupée au début, titres collés (« 3t (s) »), titres gardés après « Tout effacer » / « Nouvelle séance », carte redémarrée en cours de séance (nouvel essai), octets parasites. Dans `lignes` de la carte simulée : `#attendre 1500` = silence de 1500 ms, `#brut texte` = texte sans fin de ligne.
- `test_degre.py` : symbole « ° » des titres (UTF-8 normal, UTF-8 coupé entre deux paquets, programme enregistré en Windows-1252, ligne coupée) : tableau, tuiles, titres gardés, copie, CSV, image, impression, et avertissement de mauvaise vitesse conservé. Dans `lignes` de la carte simulée : `#hex 74 20 ...` = octets bruts.
- `test_codedirect.py` : essai caché « Code en direct » (`?essai=code`, fichier `public/arduino-direct-essai-code.js`) : programmes A et B, zone d'hystérésis, seuils modifiés, mesures incohérentes, démonstration, absence totale sans le paramètre, impression. Retrait de l'essai : supprimer ce test, ce fichier JS et les 2 lignes « essai=code » à la fin de `arduino-direct.html`.
