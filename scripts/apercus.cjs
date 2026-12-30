// Fabrique les aperçus animés des cartes de simulation des pages de chapitre (src/assets/apercus/sim-<n>.gif + sim-<n>.jpg, format 16/10).
// Principe : on ouvre l'exploration libre de la simulation, on repère son schéma (svg ou canvas), on le met en mouvement (bouton d'action, curseur
// balayé d'avant en arrière) et on photographie le schéma image par image.
// Usage : (serveur de développement lancé)  BASE=http://localhost:5174/ node scripts/apercus.cjs [n ...]
//   sans numéro : toutes les simulations des chapitres qui n'ont pas encore d'aperçu ;  FORCE=1 : refaire aussi celles qui en ont un
//   TRAVAILLEUR=i/N : ne traite que la i-ième part sur N (pour lancer plusieurs navigateurs en parallèle)
// Réglage au cas par cas : une entrée dans CONFIG (étiquette du schéma, zone à garder, bouton, curseur, nombre d'images...).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:5174/';
const SORTIE = path.join(__dirname, '..', 'src', 'assets', 'apercus');
const L = 360, H = 225;   // taille finale (16/10)

// Réglages particuliers. svg : début de l'étiquette accessible du schéma ; zone : partie du schéma à garder (pixels, depuis son coin haut-gauche) ;
// bouton : texte du bouton à presser (expression régulière) ; curseur : étiquette du curseur à balayer (ou false pour n'en balayer aucun) ;
// region : {x,y,w,h} en pixels de page (fenêtre 1100 px, page non défilée) filmée à la place du schéma ; curseurN : rang du curseur à balayer ;
// n, fps : nombre d'images et cadence ; attente : ms d'attente avant la prise de vue ; sansExploration : ne pas cliquer sur « Exploration libre »
// pendant : (page, i) => action avant la i-ième image ; params : ajout à l'adresse (niveau en préparation : 'relecture=svt-stl&')
const CONFIG = {
  9: { svg: 'Résultats des essais', curseur: 'Décalage de sa moyenne (justesse)', n: 16, fps: 6, attente: 400 },
  11: { avant: async p => { await p.getByRole('button', { name: /Préparer et mesurer \(même/ }).click(); await p.waitForTimeout(1500); }, bouton: /__aucun__/, curseur: false, sansCommande: true, n: 16, fps: 5, attente: 300 },
  41: { svg: 'Montage de distillation', bouton: /Chauffer/, curseur: false, n: 30, fps: 6, attente: 1500 },
  78: { svg: 'Poste de dosage', bouton: /Tous à la suite/, curseur: false, n: 32, fps: 7, attente: 100 },
  316: { svg: 'Oscilloscope : voie 1', bouton: /Balayer de/, curseur: false, n: 30, fps: 6, attente: 200 },
  317: { svg: 'Spectre du signal', bouton: /__aucun__/, curseur: false, sansCommande: true, n: 24, fps: 6, attente: 300, pendant: async (p, i) => { const s = p.locator('[data-apercu] [role=slider]').first(); for (let k = 0; k < 2; k++) await s.press(i < 12 ? 'ArrowRight' : 'ArrowLeft', { timeout: 1000 }).catch(() => {}); } },
  258: { svg: 'Montage', bouton: /__aucun__/, curseur: false, sansCommande: true, n: 24, fps: 6, attente: 300, pendant: async (p, i) => { if (i % 6 === 0) await p.locator('select').last().selectOption({ index: [0, 2, 4, 2][i / 6] }).catch(() => {}); } },
  43: { avant: async p => { await p.getByRole('button', { name: 'vin', exact: true }).click(); }, bouton: /__aucun__/, svg: 'Champ de l’oculaire', curseur: false, sansCommande: true, n: 20, fps: 6, attente: 400, pendant: (p, i) => reglerCurseur(p.locator('input[type=range][aria-label="Molette : indice sous le repère"]'), 0.2 + 0.2 * (1 - Math.abs(i / 10 - 1))) },
  371: { svg: 'Histogramme', bouton: /Tirer une nouvelle série/, curseur: false, n: 24, fps: 5, attente: 100 },
  374: { svg: 'Réservoir de carburant', curseur: 'Niveau de carburant', n: 24, fps: 8, attente: 500 },
  384: { svg: 'Bain d’eau', bouton: /Lancer l’essai/, curseur: false, n: 24, fps: 5, attente: 200 },
  436: { sansExploration: true, avant: async p => { await p.getByRole('button', { name: /Partir d’un titrage/ }).click(); await p.getByRole('button', { name: /^Acide éthanoïque par la soude/ }).click(); await p.waitForTimeout(1200); }, svg: '__aucun__', region: { x: 45, y: 330, w: 1005, h: 440 }, bouton: /__aucun__/, curseur: false, n: 32, fps: 5, attente: 100, pendant: async (p, i) => { if (!i) { await p.mouse.move(497, 540); await p.mouse.down(); } await p.mouse.move(497 + 536 * Math.min(1, i / 27), 540); if (i === 31) await p.mouse.up(); } },
  463: { svg: 'Ordinateur et carte Arduino', avant: async p => { for (const [e, v] of [['Carte', 1], ['Port', 1]]) await p.locator('select').filter({ hasText: e === 'Carte' ? 'choisir une carte' : 'choisir un port' }).first().selectOption({ index: v }); }, bouton: /Téléverser/, curseur: false, n: 24, fps: 6, attente: 300 },
  464: { svg: 'Coupe d’un mur', curseur: false, sansCommande: true, bouton: /__aucun__/, n: 24, fps: 6, attente: 300, pendant: async (p, i) => { if (i % 6 === 0) { const s = p.locator('select').nth(1); const n = await s.locator('option').count(); await s.selectOption({ index: [0, Math.floor(n / 2), n - 1, Math.floor(n / 2)][i / 6] }); } } },
  467: { svg: 'Verre', bouton: /Lancer le mélange/, curseur: false, n: 30, fps: 6, attente: 200 },
  492: { svg: 'Température mesurée', sansExploration: true, curseur: false, sansCommande: true, bouton: /__aucun__/, n: 24, fps: 6, attente: 300, pendant: async (p, i) => { if (i === 7) await p.getByRole('button', { name: 'Ajuster automatiquement' }).evaluate(b => b.click()); } },
  503: { params: 'relecture=svt-stl&', svg: 'Paillasse', bouton: /Voir l’essai se dérouler/, curseur: false, n: 34, fps: 5, attente: 200 },
  511: { params: 'relecture=svt-stl&', svg: 'Le glucose du sang', bouton: /Lancer le temps/, curseur: false, n: 30, fps: 6, attente: 200 },
  471: { svg: 'Schéma électrique', curseur: false, n: 20, fps: 8, attente: 600 },
  474: { svg: 'Un synthétiseur', curseur: false, n: 24, fps: 8, attente: 600 },
  114: { svg: 'Une ambulance', curseur: false, n: 12, fps: 6, attente: 2500 },
  88: { svg: 'Une sonde', curseur: false, n: 24, fps: 8, attente: 600 },
  87: { svg: 'Un synthétiseur', curseur: false, n: 24, fps: 8, attente: 600 },
  475: { svg: 'Une salle de concert', curseur: false, n: 24, fps: 8, attente: 600 },
  499: { svg: 'Couple en fonction', curseur: false, bouton: /__aucun__/, n: 16, fps: 6, attente: 300 },
  502: { svg: 'Chariot poussé', curseur: false, bouton: /^Lancer$/, n: 16, fps: 8, attente: 60 },
  504: { svg: 'sous un récipient', curseur: false, bouton: /^Allumer$/, n: 16, fps: 8, attente: 60 },
  505: { svg: 'Un générateur alimente', curseur: false, bouton: /^Démarrer le moteur$/, n: 16, fps: 6, attente: 60 },
  506: { svg: 'ligne de deux fils', curseur: false, bouton: /^Mesurer$/, n: 12, fps: 6, attente: 60 },
  507: { svg: 'Une lampe éclaire un panneau', curseur: false, bouton: /^Noter ce relevé$/, n: 12, fps: 6, attente: 60 },
  508: { svg: 'Un fil métallique tendu', curseur: false, bouton: /^Mesurer$/, n: 12, fps: 6, attente: 60 },
  509: { svg: 'Une feuille de calcul', curseur: false, bouton: /^Python$/, n: 12, fps: 6, attente: 60 },
  510: { svg: 'Un bécher de solution mère', curseur: false, bouton: /^(Préparer la solution fille|Revenir à la mère)$/, n: 12, fps: 6, attente: 60 },
  512: { svg: 'Des ultrasons arrivent', curseur: false, bouton: /^plaque de (métal|mousse)$/, n: 8, fps: 2, attente: 80 },
  513: { svg: 'Une enceinte isolée', curseur: false, bouton: /^épaisse$/, n: 8, fps: 2, attente: 80 },
  514: { svg: 'Film d’un chariot', curseur: false, bouton: /^Image suivante$/, n: 6, fps: 2, attente: 80 },
  515: { svg: 'Un transformateur de travaux', curseur: false, bouton: /^1 A$/, n: 6, fps: 2, attente: 80 },
  516: { svg: 'Un émetteur envoie un message', curseur: false, bouton: /^(radio|fibre|infrarouge)$/, n: 9, fps: 2, attente: 80 },
  500: { svg: 'Capteur de pression', curseur: false, bouton: /__aucun__/, n: 16, fps: 6, attente: 300 },
  497: { svg: 'Ligne sous', curseur: false, bouton: /__aucun__/, n: 16, fps: 6, attente: 300 },
  498: { svg: 'Tableau électrique', curseur: false, bouton: /__aucun__/, n: 16, fps: 6, attente: 300 },
  496: { svg: 'Puissance en fonction', curseur: 'Instant t', bouton: /__aucun__/, n: 16, fps: 6, attente: 200 },
  495: { svg: 'Conversion : énergie', curseur: false, bouton: /__aucun__/, n: 20, fps: 8, attente: 150 },
  494: { avant: async p => { await p.getByRole('button', { name: 'Choisir' }).first().click(); }, svg: 'Huit échantillons', curseur: false, bouton: /__aucun__/, n: 2, fps: 1, attente: 300 },
  491: { svg: 'Une corde tendue', curseur: false, n: 24, fps: 8, attente: 400 },
  483: { svg: 'Un réchaud à gaz sous une marmite', bouton: 'Allumer le réchaud', curseur: false, n: 32, fps: 6, attente: 100 },
  486: { svg: 'Une cale étalon mesurée', curseur: false, n: 2, fps: 1, attente: 300 },
  487: { svg: 'Une trottinette électrique', curseur: false, n: 2, fps: 1, attente: 300 },
  485: { svg: 'Un panneau photovoltaïque branché', curseur: false, n: 24, fps: 8, attente: 600 },
  484: { svg: 'Un panneau solaire vu de côté', bouton: 'Faire passer la journée', curseur: false, n: 20, fps: 4, attente: 330 },
  488: { svg: 'Activité du technétium', bouton: 'Laisser passer le temps', curseur: false, n: 20, fps: 4, attente: 420 },
  489: { svg: 'Réaction nucléaire', bouton: 'Lancer la réaction', curseur: false, n: 20, fps: 5, attente: 230 },
  490: { avant: async p => { await p.getByRole('button', { name: /Exploration libre/ }).first().click(); await p.getByRole('button', { name: 'Une réaction' }).first().click(); }, svg: 'Réaction', bouton: /Lancer la réaction/, curseur: false, n: 18, fps: 8, attente: 120 },
  482: { svg: 'Antenne faite d’une tige', curseur: false, n: 24, fps: 8, attente: 600 },
  480: { svg: 'Un vélo électrique sur une balance', curseur: false, n: 24, fps: 8, attente: 600 },
  479: { svg: 'Élément d’accumulateur', curseur: false, n: 24, fps: 8, attente: 600 },
  478: { svg: 'Un vélo électrique', curseur: false, n: 24, fps: 8, attente: 600 },
  481: { svg: 'Bateau à coque', curseur: false, n: 28, fps: 8, attente: 2600, zone: { x: 0, y: 0, w: 620, h: 262 } },
  477: { svg: 'Pile en coupe', curseur: false, n: 24, fps: 8, attente: 600 },
  476: { svg: 'Deux salles voisines', curseur: false, n: 24, fps: 8, attente: 600 },
  473: { svg: 'Oscilloscope', curseur: false, n: 20, fps: 8, attente: 600 },
  472: { svg: 'Oscilloscope', curseur: false, n: 20, fps: 8, attente: 600 },
  470: { svg: 'Voiture sur une route', curseur: false, n: 24, fps: 8, attente: 300 },
  469: { svg: 'Voiture roulant', zone: { x: 0, y: 0, w: 2000, h: 2000 }, curseur: false, n: 20, fps: 8, attente: 300 },
  68: { svg: 'Montage : un générateur', curseur: 'Tension du générateur', n: 14, fps: 6, attente: 400 },
  190: { svg: 'Le studio', curseur: 'Hauteur de la note', n: 14, fps: 6, attente: 400 },
  71: { svg: 'Une prise et un wattmètre', clicZone: 3, bouton: /__aucun__/, curseur: false, n: 24, fps: 8, attente: 50 },
  72: { svg: 'Montage : la pile', clicZone: 1, bouton: /__aucun__/, curseur: false, n: 24, fps: 8, attente: 50 },
  70: { svg: 'Un fil traversé', clicZone: 0, bouton: /__aucun__/, curseur: false, n: 28, fps: 8, attente: 50 },
  191: { svg: 'Deux planchettes', clicZone: 0, bouton: /__aucun__/, curseur: false, n: 28, fps: 8, attente: 50 },
  192: { svg: 'Une fête en plein air', curseur: 'Distance du sonomètre', n: 14, fps: 6, attente: 400 },
  69: { svg: 'Montage : un générateur', curseur: 'Tension du générateur', n: 14, fps: 6, attente: 400 },
  468: { svg: 'Tramway', zone: { x: 0, y: 0, w: 2000, h: 2000 }, bouton: 'Lancer le trajet', curseur: false, n: 28, fps: 8, attente: 100 },
  460: { svg: 'Montage du titrage', curseur: false, n: 24, fps: 8, attente: 600 },
  442: { svg: 'Gamme : 3 fioles', bouton: 'Préparer une nouvelle gamme', curseur: false, n: 30, fps: 10, attente: 100 },
  441: { svg: 'Réacteur de synthèse du méthanol', curseur: false, n: 30, fps: 6, attente: 1500 },
  443: { svg: 'Erlenmeyer de peroxyde', curseur: false, n: 30, fps: 6, attente: 2500 },
  445: { svg: 'Montage de distillation', curseur: false, n: 16, fps: 4, attente: 1500 },
  446: { svg: 'Vu de près', curseur: false, n: 14, fps: 5, attente: 1500 },
  447: { svg: 'Erlenmeyer contenant', bouton: 'Refroidir lentement', curseur: false, n: 18, fps: 3, attente: 300 },
  457: { svg: 'Dilution', bouton: /Préparer la dilution/, curseur: false, n: 16, fps: 2, attente: 3000 },
  456: { svg: 'Sonde Pt100 gainée', curseur: false, n: 1, fps: 1, attente: 300 },
  455: { svg: 'Montage d’extraction de Soxhlet', bouton: 'Chauffer : lancer les cycles', curseur: false, n: 18, fps: 4, attente: 200 },
  454: { svg: 'Appareil de choc', bouton: 'Lâcher la masse', curseur: false, n: 14, fps: 5, attente: 200 },
  453: { svg: 'Cuve', bouton: 'Voir une bonne fabrication', curseur: false, n: 24, fps: 2, attente: 500 },
  452: { svg: 'Banc Kofler', curseur: false, n: 1, fps: 1, attente: 300 },
  451: { svg: 'Challenge test', bouton: 'Lancer le challenge test', curseur: false, n: 14, fps: 3, attente: 500 },
  450: { svg: 'Panneau', bouton: 'Faire vieillir', curseur: false, n: 14, fps: 3, attente: 450 },
  448: { svg: 'Essai de pelage', curseur: false, n: 1, fps: 1, attente: 300 },
  449: { svg: 'Machine de traction', bouton: 'Tirer jusqu’à la rupture', curseur: false, n: 18, fps: 4, attente: 200 },
  444: { svg: 'Coupe d’un film de vernis', curseur: false, n: 16, fps: 4, attente: 1500 },
  440: { svg: 'Ampoule à décanter', bouton: 'Lancer l’extraction', curseur: false, n: 40, fps: 3, attente: 300 },
  439: { svg: 'Dans le réacteur', bouton: 'Lancer la réaction', curseur: false, n: 22, fps: 2, attente: 200 },
  438: { svg: 'Chauffer le matériau', bouton: 'Lancer la chauffe', curseur: false, n: 34, fps: 3, attente: 200 },
  437: { svg: 'Thermogramme DSC du PET trempé', bouton: 'Lancer la chauffe', curseur: false, n: 44, fps: 3, attente: 200 },
  434: { svg: 'Une colonne dont on règle', curseur: false, n: 24, fps: 6 },
  433: { svg: 'Une série de mesures', bouton: 'Nouvelle série', curseur: false, n: 24, fps: 6 },
  432: { svg: 'Comprimés', bouton: 'Produire et doser', curseur: false, n: 24, fps: 6 },
  431: { svg: 'Titrage', bouton: 'Verser en continu', curseur: false, n: 48, fps: 8, attente: 12300 },
  430: { svg: 'Carte de contrôle', bouton: 'Lancer le mois', curseur: false, n: 48, fps: 8 },
  422: { svg: 'Formule topologique', curseur: false },
  423: { curseur: false },
  424: { curseur: false },
  425: { svg: 'Piste rectiligne', curseur: false, sansCommande: true, fps: 8, n: 32, attente: 100, avant: async p => { await p.getByRole('button', { name: /Lancer/ }).first().click(); await p.evaluate(() => document.activeElement.blur()); } },
  426: { curseur: false },
  427: { curseur: false },
  428: { curseur: false },
  413: { svg: 'Tubes à essais', curseur: false, bouton: /Ajouter quelques gouttes/, n: 12, fps: 4 },
  412: { svg: 'Spectrophotomètre', curseur: false, n: 1 },
  411: { svg: 'Courbe du pH', curseur: false, bouton: /Verser en continu/, n: 24, fps: 4 },
  415: { svg: 'la photo : focale', curseur: false, sansCommande: true, n: 1 },
  410: { svg: 'Oscilloscope', curseur: false, n: 1 },
  342: { svg: 'Télescope de Newton', curseurN: 2 },
  401: { svg: 'Masse de fer dans le comprimé', curseur: false, sansCommande: true, n: 4, fps: 2 },
  397: { svg: 'rhéogramme de la peinture épaissie', curseurN: 0 },
  377: { svg: 'Spectrophotomètre réglé', curseurN: 0 },
  380: { svg: 'Diagramme énergétique', curseur: false, bouton: /Construire le chemin/, n: 18, fps: 4, attente: 300 },
  379: { svg: '__aucun__', region: { x: 90, y: 463, w: 920, h: 430 }, curseur: false, n: 16, fps: 6, attente: 400 },
  378: { svg: 'Bilan des n.o', curseur: false, bouton: /Rejouer le calcul/, n: 16, fps: 4, attente: 300 },
  343: { svg: 'Deux astres ponctuels', curseurN: 1 },
  344: { svg: 'Une lampe envoie', curseurN: 1 },
  345: { svg: 'Coupe d’un point', curseurN: 1 },
  348: { svg: 'Un laser éclaire un disque', curseurN: 0 },
  350: { svg: 'Un électrolyseur', curseurN: 0 },
  351: { svg: 'Une cuve d’électrodéposition', curseurN: 0 },
  353: { svg: 'Bilan de masse', curseurN: 0 },
  354: { svg: 'Réaction', curseurN: 0 },
  355: { svg: 'Réaction', curseurN: 0 },
  356: { svg: 'Schéma', curseurN: 0 },
  360: { region: { x: 235, y: 345, w: 630, h: 394 }, curseur: false, n: 20, fps: 4, attente: 600 },
  375: { svg: 'Réfrigérateur', curseur: false, sansCommande: true, bouton: /Ouvrir la porte/, n: 32, fps: 4, attente: 700 },
  373: { svg: 'Banc d’étalonnage', curseur: false, sansCommande: true, clicZone: 5, n: 18, fps: 4, attente: 300 },
  372: { svg: 'Caractéristique du capteur', curseur: false, sansCommande: true, bouton: /Tracer automatiquement/, n: 24, fps: 4, attente: 200 },
  365: { svg: 'Ampoule à décanter', curseur: false, clicZone: 2, bouton: /Agiter/, n: 16, fps: 4, attente: 700 },
  366: { svg: 'Montage de distillation simple', curseur: false, bouton: /Chauffer/, n: 16, fps: 4, attente: 700 },
  148: { svg: 'Diagramme', curseur: 'pH de la solution', n: 14, fps: 6, attente: 500 },
  305: { svg: 'Pile de laboratoire', curseur: 'Usure de la pile', n: 14, fps: 6, attente: 500 },
  370: { svg: 'Recristallisation : un bécher', curseur: 'Volume d’eau', n: 12, fps: 5, attente: 600 },
  369: { svg: 'Banc Kofler', curseur: false, bouton: /Rejouer|Chauffer/, n: 16, fps: 4, attente: 700 },
  368: { svg: 'Plaque de CCM dans la cuve', curseur: false, bouton: /Rejouer|Lancer/, n: 16, fps: 4, attente: 700 },
  367: { svg: 'Erlenmeyer contenant', curseur: 'Température du mélange', n: 16, fps: 4, attente: 700 },
  364: { svg: 'Un fût de', curseur: false, clicZone: 1, n: 16, fps: 4, attente: 700 },
  363: { svg: 'Un flacon de', curseur: false, clicZone: 1, n: 16, fps: 4, attente: 700 },
  362: { svg: 'Un poste de travail', curseur: false, bouton: /Verser/, n: 16, fps: 4, attente: 600 },
  361: { region: { x: 90, y: 395, w: 920, h: 500 }, curseur: false, bouton: /Dangers/, garderSticky: true, n: 12, fps: 3, attente: 800 },
  347: { svg: 'Un objectif focalise un laser', curseurN: 0 },
  346: { svg: 'Coupe d’une piste de disque', curseurN: 0 },
  341: { svg: 'Un objet devant un miroir sphérique concave', curseurN: 0, sansExploration: false },
  340: { svg: 'Coupe d’une fibre', curseurN: 0 },
  339: { svg: 'Cinq stations', curseurN: 2 },
  338: { svg: 'Un fichier de', curseurN: 0 },
  15: { region: { x: 75, y: 295, w: 430, h: 290 }, curseur: false },
  99: { region: { x: 50, y: 458, w: 560, h: 230 }, curseurN: 0, balayage: 'montee' },
  102: { region: { x: 45, y: 340, w: 600, h: 220 }, curseurN: 0 },
  109: { region: { x: 50, y: 300, w: 760, h: 330 }, bouton: /CCM du produit/ },
  147: { svg: 'Vue très grossie', curseur: false, n: 12, fps: 6, attente: 600 },
  149: { svg: 'pH de 100', curseur: 'Quantité de CH₃COO⁻', n: 12, fps: 6, attente: 600 },
  179: { region: { x: 60, y: 420, w: 970, h: 300 } },
  63: { svg: 'Tube à essais', curseur: false, sansCommande: true, fps: 6, n: 30, attente: 100, avant: p => p.locator('select').nth(1).selectOption('A'), bouton: /Secouer le tube/ },
  424: { svg: 'Bécher contenant', curseur: false, sansCommande: true, fps: 4, n: 28, attente: 100, avant: p => p.getByRole('button', { name: /Lancer la réaction/ }).click() },
  425: { svg: 'Piste rectiligne', curseur: false, sansCommande: true, fps: 8, n: 32, attente: 100, avant: async p => { await p.getByRole('button', { name: /Lancer/ }).first().click(); await p.evaluate(() => document.activeElement.blur()); } },
  426: { svg: 'Chariot de', curseur: false, sansCommande: true, fps: 8, n: 32, attente: 100, avant: async p => { await p.getByRole('button', { name: /Pousser le chariot/ }).first().click(); await p.evaluate(() => document.activeElement.blur()); } },
  138: { svg: 'Zoom dans la solution', curseur: false, sansCommande: true, fps: 8, n: 32, attente: 1500 },
  139: { svg: 'Solution :', curseur: false, sansCommande: true, fps: 6, n: 30, attente: 400 },
  89: { svg: 'Schéma de la', curseur: false, sansCommande: true, fps: 8, n: 32, attente: 400 },
  61: { svg: 'Fiole de', curseur: false, sansCommande: true, fps: 6, n: 30, attente: 100, avant: async p => { const b = p.getByRole('button', { name: /^Ajouter du/ }); for (let k = 0; k < 8; k++) { await b.focus(); await p.keyboard.press('Enter'); } await p.evaluate(() => document.activeElement.blur()); } },
  62: { svg: 'Dilution :', curseur: false, sansCommande: true, fps: 3, n: 30, attente: 100, avant: p => p.getByRole('button', { name: /Voir la préparation/ }).click() },
  198: { svg: 'Paillasse des tests', curseur: false, sansCommande: true, fps: 7, n: 28, attente: 100, avant: async p => { await p.locator('select').first().selectOption('eauO2'); await p.getByRole('button', { name: /^Faire le test du dioxygène/ }).click(); } },
  210: { region: { x: 60, y: 300, w: 600, h: 330 } },
  241: { region: { x: 60, y: 300, w: 560, h: 330 } },
  247: { region: { x: 55, y: 280, w: 580, h: 490 }, curseurN: 1, attente: 2500, garderSticky: true },
  294: { region: { x: 60, y: 320, w: 580, h: 400 } },
  172: { zone: { x: -30, y: -5, w: 330, h: 200 }, zoneLibre: true },
  26: { svg: "Éprouvette d'eau", fps: 10, n: 30, curseur: "Profondeur de l'embout", balayage: 'montee' },
  27: { svg: 'Tuyau, robinet', fps: 8, n: 32, bouton: /^×10$/, bouton2: /Ouvrir le robinet/, curseur: false },
  28: { svg: 'Tuyau à deux sections', fps: 8, n: 30, zone: { x: 70, y: 45, w: 500, h: 190 }, bouton: /Lâcher un paquet/, curseur: false },
  12: { svg: 'Schéma de l’appareil', attente: 1500 },
  93: { svg: 'Mécanisme de la voie 1' },
  94: { svg: 'Composition du mélange' },
  137: { svg: 'Représentation de Cram', attenteScene: 1500, sansCommande: true, curseur: false },
  154: { svg: 'Schéma de Lewis' },
  197: { svg: 'Plaque de CCM' },
  314: { svg: 'Polychromateur', curseur: false, sansCommande: true },
  383: { svg: 'Corde', sansCommande: true, curseur: false },
  17: { svg: 'Circuit hydraulique', fps: 8, n: 24, zone: { x: 150, y: 90, w: 700, h: 246 }, curseur: false },
};

// Chapitres : toutes les simulations (y compris « pour aller plus loin »), dans l'ordre du fichier
function simulationsDesChapitres() {
  const s = fs.readFileSync(path.join(__dirname, '..', 'src', 'chapitres.js'), 'utf8');
  const ids = [];
  for (const m of s.matchAll(/sims(?:Audela)?: \[([^\]]*)\]/g)) m[1].split(',').map(x => x.trim()).filter(x => /^\d+$/.test(x)).forEach(x => { if (!ids.includes(x)) ids.push(x); });
  return ids;
}

const TABLETTE = /^(Parcours guidé|Exploration libre|Défi|Exercices|Fiche|🔒 Fiche|Partager|Code|Se connecter|Connexion|Menu|Contact|Précédent|Suivant|◀ Précédent|Suivant ▶|Indice|✓ Vérifier|Vérifier)/;
const BOUTON_ACTION = /^(▶|►|⏵|Lancer|Démarrer|Lire|Jouer|Ouvrir|Lâcher|Émettre|Envoyer|Allumer|Tirer|Verser|Chauffer|Simuler|Mesurer|Activer)/i;

// Règle un curseur « range » comme le ferait un utilisateur (React écoute l'événement « input »)
async function reglerCurseur(el, ratio) {
  await el.evaluate((e, r) => {
    const min = Number(e.min || 0), max = Number(e.max || 100), step = Number(e.step || 1);
    let v = min + (max - min) * r; v = Math.round(v / step) * step;
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(e, String(Math.min(max, Math.max(min, v)))); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
  }, ratio);
}

// Repère le schéma à photographier : le plus grand svg / canvas visible hors bandeau, de préférence nommé (aria-label)
async function trouverSchema(p, etiquette) {
  return p.evaluate(et => {
    document.querySelectorAll('[data-apercu]').forEach(e => e.removeAttribute('data-apercu'));
    const vus = [...document.querySelectorAll('svg, canvas')].map((e, i) => {
      if (e.closest('header, nav, footer, button, summary, [data-sans-apercu]')) return null;
      const r = e.getBoundingClientRect(), st = getComputedStyle(e);
      if (st.display === 'none' || st.visibility === 'hidden' || r.width < 200 || r.height < 110 || r.width > 2500 || r.height > 2500 || r.top + scrollY < 0) return null;
      const nom = e.getAttribute('aria-label') || '';
      if (et && !nom.startsWith(et)) return null;
      const score = Math.min(r.width, 900) * Math.min(r.height, 700) + (nom ? 60000 : 0) + (e.tagName === 'CANVAS' ? 20000 : 0) - (r.top + scrollY) * 20;
      return { i, score, nom, tag: e.tagName };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
    if (!vus.length) return null;
    const e = document.querySelectorAll('svg, canvas')[vus[0].i];
    e.setAttribute('data-apercu', '1'); return vus[0];
  }, etiquette || '');
}

async function fabriquer(b, id) {
  const c = CONFIG[id] || {};
  const ctx = await b.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 1.5 }); const p = await ctx.newPage();
  const compte = { id, source: '', curseur: false, bouton: false };
  try {
    await p.goto(BASE + '?' + (c.params || '') + 'sim=' + id, { timeout: 30000 }); await p.waitForTimeout(1300);
    const expl = p.getByRole('button', { name: /Exploration libre/ });
    if (!c.sansExploration) { await expl.first().waitFor({ timeout: 20000 }).catch(() => {}); if (await expl.count()) { await expl.first().click(); await p.waitForTimeout(1100); } }
    if (c.avant) { await c.avant(p); await p.waitForTimeout(600); }
    await p.evaluate(g => document.querySelectorAll('*').forEach(e => { const s = getComputedStyle(e).position; if (s === 'fixed' || (s === 'sticky' && !g)) e.style.visibility = 'hidden'; }), !!c.garderSticky);
    // le schéma peut mettre du temps à apparaître (chargement des modules, scène 3D) : on réessaie un moment
    let sch = null;
    for (let k = 0; k < 10 && !sch; k++) { sch = await trouverSchema(p, c.svg); if (!sch) await p.waitForTimeout(800); }
    if (c.attenteScene) await p.waitForTimeout(c.attenteScene);
    let cible = null;
    if (sch) { cible = p.locator('[data-apercu="1"]').first(); compte.source = sch.tag.toLowerCase(); }
    if (cible) { await cible.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(500); }
    if (c.clicZone != null) { await p.locator('svg g[role="button"]').nth(c.clicZone).click({ timeout: 2000 }).catch(() => {}); }
    // boutons d'action (jamais ceux de la barre d'onglets) : on presse le premier
    for (const re of [c.bouton, c.bouton2 || (c.bouton ? null : BOUTON_ACTION)].filter(Boolean)) {
      const bts = p.locator('button:visible').filter({ hasText: re });
      const n = await bts.count();
      for (let k = 0; k < n; k++) {
        const t = (await bts.nth(k).innerText()).trim();
        if (TABLETTE.test(t) && !(c.bouton && c.bouton.test(t))) continue;
        const url = p.url();
        await bts.nth(k).click({ timeout: 2000 }).catch(() => {});
        if (p.url() !== url) { await p.goBack(); await p.waitForTimeout(800); }
        compte.bouton = t.slice(0, 20); break;
      }
    }
    await p.waitForTimeout(c.attente || 400);
    if (cible) { await cible.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); }   // l'action a pu faire défiler la page
    // curseur à balayer : celui qui est le plus près du schéma
    let curseur = null;
    if (c.curseur !== false) {
      const rs = p.locator('input[type=range]:visible');
      const nr = await rs.count();
      if (c.curseurN !== undefined) curseur = rs.nth(c.curseurN);
      else if (c.curseur) curseur = p.locator(`input[type=range][aria-label="${c.curseur}"]`).first();
      else if (nr && cible) {
        const bb = await cible.boundingBox(); let meilleur = 1e9;
        for (let k = 0; k < nr; k++) { const r = await rs.nth(k).boundingBox(); if (!r) continue; const d = Math.abs(r.y - (bb.y + bb.height)) + Math.abs(r.x - bb.x) * 0.2; if (d < meilleur) { meilleur = d; curseur = rs.nth(k); } }
      } else if (nr) curseur = rs.first();
      compte.curseur = !!curseur;
    }
    // sans curseur : on fait défiler les choix d'une liste déroulante, ou on enchaîne les boutons à bascule les plus proches du schéma
    let choix = null;
    if (!curseur && c.curseur !== false && !c.sansCommande && (cible || c.region)) {
      const bb = cible ? await cible.boundingBox() : { x: c.region.x, y: c.region.y, width: c.region.w, height: c.region.h };
      const proche = async loc => { let m = null, dmin = 1e9; const nn = await loc.count(); for (let k = 0; k < nn; k++) { const r = await loc.nth(k).boundingBox(); if (!r) continue; const d = Math.abs(r.y - (bb.y + bb.height / 2)) + Math.abs(r.x - bb.x) * 0.1; if (d < dmin && d < 1500) { dmin = d; m = k; } } return m; };
      const sel = p.locator('select:visible'); const ks = await proche(sel);
      if (ks !== null) { const opts = await sel.nth(ks).locator('option').evaluateAll(os => os.map(o => o.value)); if (opts.length > 1) { const pas = Math.max(1, Math.floor(opts.length / 4)); choix = { type: 'select', el: sel.nth(ks), valeurs: opts.filter((_, k) => k % pas === 0).slice(0, 4) }; } }
      if (!choix) {
        const tg = p.locator('button[aria-pressed]:visible'); const nt = await tg.count();
        const bons = []; for (let k = 0; k < nt; k++) { const t = (await tg.nth(k).innerText()).trim(); if (!TABLETTE.test(t) && !/Effacer|Réinitialiser|Vider|Supprimer|Quitter/i.test(t)) bons.push(k); }
        if (bons.length > 1) choix = { type: 'boutons', el: bons.slice(0, 4).map(k => tg.nth(k)) };
      }
      compte.choix = choix ? choix.type : false;
    }
    // zone photographiée : le schéma, sinon le haut du panneau de l'exploration
    let clip;
    if (cible) {
      const bb = await cible.boundingBox(), z = c.zone || { x: 0, y: 0, w: bb.width, h: bb.height };
      // zoneLibre : la zone peut déborder du schéma (dessins qui dépassent de leur cadre)
      let w = c.zoneLibre ? z.w : Math.min(z.w, bb.width - z.x), h = c.zoneLibre ? z.h : Math.min(z.h, bb.height - z.y), x = bb.x + z.x, y = bb.y + z.y;
      if (!c.zone && w / h > 3.6) { const w2 = h * 2.6; x += (w - w2) / 2; w = w2; }   // schéma très large : on garde la partie centrale
      if (!c.zone && h > 760) { h = 760; }
      clip = { x, y, width: w, height: h };
    } else {
      // pas de schéma : on photographie le haut du panneau de l'exploration (sous la barre d'onglets), de façon à ce que le texte reste lisible
      compte.source = c.region ? 'region' : 'panneau';
      const tb = await expl.first().boundingBox().catch(() => null);
      clip = c.region ? { x: c.region.x, y: c.region.y, width: c.region.w, height: c.region.h } : { x: 45, y: (tb ? tb.y + tb.height : 200) + 12, width: 760, height: 475 };
      if (c.region) await p.evaluate(() => scrollTo(0, 0));
    }
    clip.y = Math.max(0, clip.y); clip.height = Math.min(clip.height, 900 - clip.y);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'apercu-'));
    const n = c.n || 20, fps = c.fps || 8, debut = Date.now();
    for (let i = 0; i < n; i++) {
      if (c.pendant) await c.pendant(p, i);
      if (curseur) {
        const t = i / n, ratio = c.balayage === 'montee' ? Math.min(1, Math.max(0, (i - 3) / (n - 9))) : 0.2 + 0.6 * (1 - Math.abs(2 * t - 1));   // aller-retour : la boucle est continue
        await reglerCurseur(curseur, ratio).catch(() => {});
      }
      if (choix) {
        const k = Math.floor(i * (choix.type === 'select' ? choix.valeurs.length : choix.el.length) / n);
        if (i === 0 || Math.floor((i - 1) * (choix.type === 'select' ? choix.valeurs.length : choix.el.length) / n) !== k) {
          if (choix.type === 'select') await choix.el.selectOption(choix.valeurs[k]).catch(() => {}); else await choix.el[k].click({ timeout: 1500 }).catch(() => {});
          await p.waitForTimeout(150);
        }
      }
      await p.screenshot({ path: path.join(tmp, `f${String(i).padStart(3, '0')}.png`), clip });
      await p.waitForTimeout(Math.max(0, (1000 / fps) * (i + 1) - (Date.now() - debut)));
    }
    const fond = execFileSync('convert', [path.join(tmp, 'f000.png'), '-format', '%[hex:p{3,3}]', 'info:']).toString().trim().slice(0, 6);
    const vf = `scale=${L}:${H}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${L}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x${fond}`;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(fps), '-i', path.join(tmp, 'f%03d.png'),
      '-vf', `${vf},split[a][b];[a]palettegen=max_colors=48:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`, '-loop', '0', path.join(SORTIE, `sim-${id}.gif`)]);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(tmp, `f${String(Math.floor(n * 0.6)).padStart(3, '0')}.png`), '-vf', vf, '-q:v', '4', path.join(SORTIE, `sim-${id}.jpg`)]);
    compte.ko = Math.round(fs.statSync(path.join(SORTIE, `sim-${id}.gif`)).size / 1024);
    fs.rmSync(tmp, { recursive: true, force: true });
  } catch (e) { compte.erreur = String(e).split('\n')[0].slice(0, 160); }
  await ctx.close();
  return compte;
}

(async () => {
  fs.mkdirSync(SORTIE, { recursive: true });
  let ids = process.argv.slice(2);
  if (!ids.length) ids = simulationsDesChapitres().filter(id => process.env.FORCE || !fs.existsSync(path.join(SORTIE, `sim-${id}.gif`)));
  if (process.env.TRAVAILLEUR) { const [i, n] = process.env.TRAVAILLEUR.split('/').map(Number); ids = ids.filter((_, k) => k % n === i); }
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  for (const id of ids) console.log(JSON.stringify(await fabriquer(b, id)));
  await b.close();
})();
