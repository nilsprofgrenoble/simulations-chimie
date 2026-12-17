// ════════════════════════════════════════════════════════════════════════════
//  SIMULATEUR DE TITRAGES (outil 436) — BIBLIOTHÈQUE DES COUPLES ACIDE-BASE
//  Toutes les constantes sont à 25 °C et à force ionique nulle, sauf mention (« note »).
//  Sources (citées aussi sur la page) :
//   MS  : Martell, A. E. ; Smith, R. M. Critical Stability Constants, vol. 1-4, Plenum Press, New York, 1976,
//         d'après la table de l'annexe 16.11 de D. Harvey, Analytical Chemistry 2.1 (LibreTexts, CC BY-NC-SA) ;
//         les valeurs entre crochets de cette table (« moins fiables ») sont signalées dans « note ».
//   CRC : CRC Handbook of Chemistry and Physics, 85e éd. (2004), table des constantes de dissociation des acides organiques.
//   CRCO : CRC Handbook, table « Dissociation Constants of Organic Acids and Bases » (copie consultée : diverdi.colostate.edu) :
//          acides ascorbique et acétylsalicylique, éthanolamine, morpholine, imidazole, pipérazine (17 déc. 2026).
//  Aucune valeur n'est reprise d'un autre logiciel. Une valeur non confirmée par une de ces sources n'entre pas dans la bibliothèque.
//
//  Format d'un couple (« système ») :
//   pKas : constantes successives, de la forme la plus protonée à la moins protonée ;
//   z0   : charge de la forme la plus protonée ;
//   tpl  : formule de la forme la plus protonée, où {H} marque les hydrogènes cédés (h0 au départ) ;
//   noms : noms des formes (facultatif ; sinon la formule suffit).
//  Les espèces qu'on verse (acides, bases, sels) sont fabriquées à partir des couples : chaque forme peut être introduite,
//  avec des ions sodium (formes négatives) ou chlorure (formes positives) pour la neutralité. Ces ions sont spectateurs.
// ════════════════════════════════════════════════════════════════════════════

export const SOURCES = {
  MS: 'Martell et Smith, Critical Stability Constants (1976), d’après D. Harvey, Analytical Chemistry 2.1, annexe 16.11',
  CRC: 'CRC Handbook of Chemistry and Physics, 85e édition (2004)',
  CRCO: 'CRC Handbook of Chemistry and Physics, table « Dissociation Constants of Organic Acids and Bases » (d’après Perrin, Serjeant et Dempsey…)',
  DEF: 'Acide ou base fort : réaction totale avec l’eau (pas de constante)',
};

const S = (id, famille, nom, pKas, z0, tpl, h0, extra = {}) => ({ id, famille, nom, pKas, z0, tpl, h0, src: 'MS', ...extra });

export const SYSTEMES = [
  // ── minéraux ──
  S('phosphorique', 'Acides minéraux', 'acide phosphorique', [2.148, 7.199, 12.35], 0, '{H}PO₄', 3, { noms: ['acide phosphorique', 'ion dihydrogénophosphate', 'ion hydrogénophosphate', 'ion phosphate'] }),
  S('carbonique', 'Acides minéraux', 'dioxyde de carbone dissous (acide carbonique)', [6.352, 10.329], 0, '{H}CO₃', 2, { noms: ['dioxyde de carbone dissous', 'ion hydrogénocarbonate', 'ion carbonate'], note: 'H₂CO₃ désigne ici CO₂ dissous et H₂CO₃ ensemble (convention des tables).' }),
  S('sulfate', 'Acides minéraux', 'ion hydrogénosulfate', [1.99], -1, '{H}SO₄', 1, { noms: ['ion hydrogénosulfate', 'ion sulfate'], note: 'La 1re acidité de l’acide sulfurique est forte (totale).' }),
  S('sulfureux', 'Acides minéraux', 'dioxyde de soufre dissous (acide sulfureux)', [1.91, 7.18], 0, '{H}SO₃', 2, { noms: ['dioxyde de soufre dissous', 'ion hydrogénosulfite', 'ion sulfite'] }),
  S('h2s', 'Acides minéraux', 'sulfure d’hydrogène', [7.02, 13.9], 0, '{H}S', 2, { noms: ['sulfure d’hydrogène', 'ion hydrogénosulfure', 'ion sulfure'] }),
  S('hf', 'Acides minéraux', 'acide fluorhydrique', [3.17], 0, '{H}F', 1, { noms: ['acide fluorhydrique', 'ion fluorure'] }),
  S('hcn', 'Acides minéraux', 'acide cyanhydrique', [9.21], 0, '{H}CN', 1, { noms: ['acide cyanhydrique', 'ion cyanure'] }),
  S('nitreux', 'Acides minéraux', 'acide nitreux', [3.15], 0, '{H}NO₂', 1, { noms: ['acide nitreux', 'ion nitrite'] }),
  S('hypochloreux', 'Acides minéraux', 'acide hypochloreux', [7.53], 0, '{H}ClO', 1, { noms: ['acide hypochloreux', 'ion hypochlorite'] }),
  S('borique', 'Acides minéraux', 'acide borique', [9.236], 0, '{H}BO₃', 3, { noms: ['acide borique', 'ion dihydrogénoborate'], note: 'Seule la 1re acidité est prise en compte (les suivantes, au-delà de pKa 12,7, sont peu fiables).' }),
  S('peroxyde', 'Acides minéraux', 'peroxyde d’hydrogène (eau oxygénée)', [11.65], 0, '{H}O₂', 2, { noms: ['peroxyde d’hydrogène', 'ion hydrogénoperoxyde'] }),
  S('ammonium', 'Bases azotées', 'ammoniac / ion ammonium', [9.244], 1, 'N{H}', 4, { noms: ['ion ammonium', 'ammoniac'] }),
  S('hydroxylamine', 'Bases azotées', 'hydroxylamine', [5.96], 1, 'HON{H}', 3, { noms: ['ion hydroxylammonium', 'hydroxylamine'] }),
  // ── acides carboxyliques ──
  S('acetique', 'Acides carboxyliques', 'acide éthanoïque (acétique)', [4.757], 0, 'CH₃COO{H}', 1, { noms: ['acide éthanoïque', 'ion éthanoate'] }),
  S('formique', 'Acides carboxyliques', 'acide méthanoïque (formique)', [3.745], 0, 'HCOO{H}', 1, { noms: ['acide méthanoïque', 'ion méthanoate'] }),
  S('propanoique', 'Acides carboxyliques', 'acide propanoïque', [4.874], 0, 'CH₃CH₂COO{H}', 1, { noms: ['acide propanoïque', 'ion propanoate'] }),
  S('benzoique', 'Acides carboxyliques', 'acide benzoïque', [4.202], 0, 'C₆H₅COO{H}', 1, { noms: ['acide benzoïque', 'ion benzoate'] }),
  S('chloroacetique', 'Acides carboxyliques', 'acide chloroéthanoïque', [2.865], 0, 'ClCH₂COO{H}', 1, { noms: ['acide chloroéthanoïque', 'ion chloroéthanoate'] }),
  S('dichloroacetique', 'Acides carboxyliques', 'acide dichloroéthanoïque', [1.30], 0, 'Cl₂CHCOO{H}', 1, { noms: ['acide dichloroéthanoïque', 'ion dichloroéthanoate'] }),
  S('trichloroacetique', 'Acides carboxyliques', 'acide trichloroéthanoïque', [0.66], 0, 'Cl₃CCOO{H}', 1, { noms: ['acide trichloroéthanoïque', 'ion trichloroéthanoate'], note: 'Valeur mesurée à force ionique 0,1 mol/L.' }),
  S('glycolique', 'Acides carboxyliques', 'acide glycolique (hydroxyéthanoïque)', [3.881], 0, 'HOCH₂COO{H}', 1, { noms: ['acide glycolique', 'ion glycolate'] }),
  S('acetylsalicylique', 'Acides carboxyliques', 'acide acétylsalicylique (aspirine)', [3.48], 0, 'CH₃COOC₆H₄COO{H}', 1, { src: 'CRCO', noms: ['acide acétylsalicylique', 'ion acétylsalicylate'], note: 'Peu soluble dans l’eau (au laboratoire, on la dissout d’abord dans un peu d’éthanol) : le modèle ne vérifie pas la solubilité. Dosage direct à froid seulement : à chaud, ou en excès de soude, la fonction ester est hydrolysée (saponification), ce que le modèle ne calcule pas.' }),
  S('lactique', 'Acides carboxyliques', 'acide lactique', [3.86], 0, 'CH₃CH(OH)COO{H}', 1, { src: 'CRC', noms: ['acide lactique', 'ion lactate'] }),
  S('oxalique', 'Acides carboxyliques', 'acide oxalique', [1.252, 4.266], 0, '{H}C₂O₄', 2, { noms: ['acide oxalique', 'ion hydrogénooxalate', 'ion oxalate'] }),
  S('malonique', 'Acides carboxyliques', 'acide malonique', [2.847, 5.696], 0, 'C₃{H}O₄', 4),
  S('succinique', 'Acides carboxyliques', 'acide succinique', [4.207, 5.636], 0, 'C₄{H}O₄', 6),
  S('adipique', 'Acides carboxyliques', 'acide adipique', [4.42, 5.42], 0, 'C₆{H}O₄', 10),
  S('fumarique', 'Acides carboxyliques', 'acide fumarique', [3.053, 4.494], 0, 'C₄{H}O₄', 4),
  S('maleique', 'Acides carboxyliques', 'acide maléique', [1.910, 6.332], 0, 'C₄{H}O₄', 4),
  S('malique', 'Acides carboxyliques', 'acide malique', [3.459, 5.097], 0, 'C₄{H}O₅', 6),
  S('tartrique', 'Acides carboxyliques', 'acide tartrique', [3.036, 4.366], 0, 'C₄{H}O₆', 6, { note: 'Valeurs de l’acide D-tartrique ; l’acide L-tartrique (naturel), son énantiomère, a les mêmes pKa.' }),
  S('citrique', 'Acides carboxyliques', 'acide citrique', [3.128, 4.761, 6.396], 0, 'C₆{H}O₇', 8, { noms: ['acide citrique', 'ion dihydrogénocitrate', 'ion hydrogénocitrate', 'ion citrate'] }),
  S('phtalique', 'Acides carboxyliques', 'acide phtalique', [2.950, 5.408], 0, '{H}C₈H₄O₄', 2, { noms: ['acide phtalique', 'ion hydrogénophtalate', 'ion phtalate'], cation: 'K' }),
  S('salicylique', 'Acides carboxyliques', 'acide salicylique', [2.97, 13.74], 0, 'C₇{H}O₃', 6, { noms: ['acide salicylique', 'ion salicylate (COO⁻)', 'ion salicylate (COO⁻ et O⁻)'] }),
  // ── phénols ──
  S('phenol', 'Phénols', 'phénol', [9.98], 0, 'C₆H₅O{H}', 1, { noms: ['phénol', 'ion phénolate'] }),
  S('nitrophenol', 'Phénols', '4-nitrophénol', [7.15], 0, 'O₂NC₆H₄O{H}', 1, { noms: ['4-nitrophénol', 'ion 4-nitrophénolate'] }),
  // ── amines ──
  S('methylamine', 'Bases azotées', 'méthylamine', [10.64], 1, 'CH₃N{H}', 3, { noms: ['ion méthylammonium', 'méthylamine'] }),
  S('ethylamine', 'Bases azotées', 'éthylamine', [10.636], 1, 'CH₃CH₂N{H}', 3, { noms: ['ion éthylammonium', 'éthylamine'] }),
  S('propylamine', 'Bases azotées', 'propylamine', [10.566], 1, 'CH₃CH₂CH₂N{H}', 3, { noms: ['ion propylammonium', 'propylamine'] }),
  S('dimethylamine', 'Bases azotées', 'diméthylamine', [10.774], 1, '(CH₃)₂N{H}', 2, { noms: ['ion diméthylammonium', 'diméthylamine'] }),
  S('diethylamine', 'Bases azotées', 'diéthylamine', [10.933], 1, '(CH₃CH₂)₂N{H}', 2, { noms: ['ion diéthylammonium', 'diéthylamine'] }),
  S('trimethylamine', 'Bases azotées', 'triméthylamine', [9.800], 1, '(CH₃)₃N{H}', 1, { noms: ['ion triméthylammonium', 'triméthylamine'] }),
  S('triethylamine', 'Bases azotées', 'triéthylamine', [10.715], 1, '(CH₃CH₂)₃N{H}', 1, { noms: ['ion triéthylammonium', 'triéthylamine'] }),
  S('aniline', 'Bases azotées', 'aniline (phénylamine)', [4.601], 1, 'C₆H₅N{H}', 3, { noms: ['ion anilinium', 'aniline'] }),
  S('pyridine', 'Bases azotées', 'pyridine', [5.229], 1, 'C₅H₅N{H}', 1, { noms: ['ion pyridinium', 'pyridine'] }),
  S('benzylamine', 'Bases azotées', 'benzylamine', [9.35], 1, 'C₆H₅CH₂N{H}', 3, { noms: ['ion benzylammonium', 'benzylamine'] }),
  S('piperidine', 'Bases azotées', 'pipéridine', [11.123], 1, 'C₅H₁₀N{H}', 2, { noms: ['ion pipéridinium', 'pipéridine'] }),
  S('ethanolamine', 'Bases azotées', 'éthanolamine (2-aminoéthanol)', [9.50], 1, 'HOCH₂CH₂N{H}', 3, { src: 'CRCO', noms: ['ion éthanolammonium', 'éthanolamine'] }),
  S('morpholine', 'Bases azotées', 'morpholine', [8.50], 1, 'C₄{H}NO', 10, { src: 'CRCO', noms: ['ion morpholinium', 'morpholine'] }),
  S('imidazole', 'Bases azotées', 'imidazole', [6.99], 1, 'C₃{H}N₂', 5, { src: 'CRCO', noms: ['ion imidazolium', 'imidazole'] }),
  S('piperazine', 'Bases azotées', 'pipérazine', [5.33, 9.73], 2, 'C₄{H}N₂', 12, { src: 'CRCO', noms: ['ion pipérazinium(2+)', 'ion pipérazinium', 'pipérazine'] }),
  S('triethanolamine', 'Bases azotées', 'triéthanolamine', [7.762], 1, '(HOCH₂CH₂)₃N{H}', 1, { noms: ['ion triéthanolammonium', 'triéthanolamine'] }),
  S('tris', 'Bases azotées', 'TRIS (tris(hydroxyméthyl)aminométhane)', [8.075], 1, '(HOCH₂)₃CN{H}', 3, { noms: ['TRIS protoné', 'TRIS'] }),
  S('ethylenediamine', 'Bases azotées', 'éthylènediamine', [6.848, 9.928], 2, 'C₂{H}N₂', 10, { noms: ['ion éthylènediammonium', 'ion éthylènediammonium (une fois)', 'éthylènediamine'] }),
  // ── acides α-aminés (notation abrégée : H₂Gly⁺ / HGly / Gly⁻) ──
  S('glycine', 'Acides α-aminés', 'glycine', [2.350, 9.778], 1, '{H}Gly', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('alanine', 'Acides α-aminés', 'alanine', [2.348, 9.867], 1, '{H}Ala', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('valine', 'Acides α-aminés', 'valine', [2.286, 9.718], 1, '{H}Val', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('leucine', 'Acides α-aminés', 'leucine', [2.329, 9.747], 1, '{H}Leu', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('isoleucine', 'Acides α-aminés', 'isoleucine', [2.319, 9.754], 1, '{H}Ile', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('serine', 'Acides α-aminés', 'sérine', [2.187, 9.209], 1, '{H}Ser', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('threonine', 'Acides α-aminés', 'thréonine', [2.088, 9.100], 1, '{H}Thr', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('proline', 'Acides α-aminés', 'proline', [1.952, 10.650], 1, '{H}Pro', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('phenylalanine', 'Acides α-aminés', 'phénylalanine', [2.20, 9.31], 1, '{H}Phe', 2, { noms: ['cation (forme acide)', 'zwitterion', 'anion (forme basique)'] }),
  S('aspartique', 'Acides α-aminés', 'acide aspartique', [1.990, 3.900, 10.002], 1, '{H}Asp', 3),
  S('glutamique', 'Acides α-aminés', 'acide glutamique', [2.33, 4.42, 9.95], 1, '{H}Glu', 3),
  S('cysteine', 'Acides α-aminés', 'cystéine', [1.71, 8.36, 10.77], 1, '{H}Cys', 3, { note: 'pKa₁ = 1,71 est signalé « moins fiable » par la table.' }),
  S('tyrosine', 'Acides α-aminés', 'tyrosine', [2.17, 9.19, 10.47], 1, '{H}Tyr', 3, { note: 'pKa₁ mesuré à force ionique 0,1 mol/L.' }),
  S('histidine', 'Acides α-aminés', 'histidine', [1.7, 6.02, 9.08], 2, '{H}His', 3, { note: 'Valeurs mesurées à force ionique 0,1 mol/L.' }),
  S('lysine', 'Acides α-aminés', 'lysine', [2.04, 9.08, 10.69], 2, '{H}Lys', 3, { note: 'Valeurs mesurées à force ionique 0,1 mol/L.' }),
  S('chromate', 'Acides minéraux', 'ion chromate (acide chromique)', [-0.2, 6.51], 0, '{H}CrO₄', 2, { noms: ['acide chromique', 'ion hydrogénochromate', 'ion chromate'], cation: 'K', note: 'pKa₁ mesuré à 20 °C. La dimérisation en ion dichromate n’est pas prise en compte (milieu peu concentré).' }),
  S('thiocyanate', 'Acides minéraux', 'ion thiocyanate', [0.9], 0, '{H}SCN', 1, { noms: ['acide thiocyanique', 'ion thiocyanate'], cation: 'K' }),
  S('thiosulfate', 'Acides minéraux', 'ion thiosulfate', [0.6, 1.6], 0, '{H}S₂O₃', 2, { noms: ['acide thiosulfurique', 'ion hydrogénothiosulfate', 'ion thiosulfate'] }),
  // ── ajouts de la grande bibliothèque (17 déc., même table : Harvey 16.11 d'après Martell et Smith) ──
  S('arsenique', 'Acides minéraux', 'acide arsénique', [2.24, 6.96, 11.50], 0, '{H}AsO₄', 3, { noms: ['acide arsénique', 'ion dihydrogénoarséniate', 'ion hydrogénoarséniate', 'ion arséniate'] }),
  S('iodique', 'Acides minéraux', 'acide iodique', [0.77], 0, '{H}IO₃', 1, { noms: ['acide iodique', 'ion iodate'] }),
  S('hypobromeux', 'Acides minéraux', 'acide hypobromeux', [8.63], 0, '{H}BrO', 1, { noms: ['acide hypobromeux', 'ion hypobromite'] }),
  S('hypoiodeux', 'Acides minéraux', 'acide hypoiodeux', [10.64], 0, '{H}IO', 1, { noms: ['acide hypoiodeux', 'ion hypoiodite'] }),
  S('nitrobenzoique2', 'Acides carboxyliques', 'acide 2-nitrobenzoïque', [2.179], 0, 'O₂NC₆H₄COO{H}', 1, { noms: ['acide 2-nitrobenzoïque', 'ion 2-nitrobenzoate'] }),
  S('nitrobenzoique3', 'Acides carboxyliques', 'acide 3-nitrobenzoïque', [3.449], 0, 'O₂NC₆H₄COO{H}', 1, { noms: ['acide 3-nitrobenzoïque', 'ion 3-nitrobenzoate'] }),
  S('nitrobenzoique4', 'Acides carboxyliques', 'acide 4-nitrobenzoïque', [3.442], 0, 'O₂NC₆H₄COO{H}', 1, { noms: ['acide 4-nitrobenzoïque', 'ion 4-nitrobenzoate'] }),
  S('aminobenzoique', 'Acides carboxyliques', 'acide 2-aminobenzoïque (anthranilique)', [2.08, 4.96], 1, 'C₇{H}NO₂', 8, { noms: ['ion 2-carboxyanilinium', 'acide 2-aminobenzoïque', 'ion 2-aminobenzoate (anthranilate)'] }),
  S('nitrophenol2', 'Phénols', '2-nitrophénol', [7.21], 0, 'O₂NC₆H₄O{H}', 1, { noms: ['2-nitrophénol', 'ion 2-nitrophénolate'] }),
  S('nitrophenol3', 'Phénols', '3-nitrophénol', [8.39], 0, 'O₂NC₆H₄O{H}', 1, { noms: ['3-nitrophénol', 'ion 3-nitrophénolate'] }),
  S('cresol2', 'Phénols', '2-méthylphénol (o-crésol)', [10.28], 0, 'CH₃C₆H₄O{H}', 1, { noms: ['2-méthylphénol (o-crésol)', 'ion 2-méthylphénolate'] }),
  S('cresol4', 'Phénols', '4-méthylphénol (p-crésol)', [10.26], 0, 'CH₃C₆H₄O{H}', 1, { noms: ['4-méthylphénol (p-crésol)', 'ion 4-méthylphénolate'] }),
  S('catechol', 'Phénols', 'catéchol (benzène-1,2-diol)', [9.40, 12.8], 0, 'C₆{H}O₂', 6, { noms: ['catéchol (benzène-1,2-diol)', 'ion hydrogénocatécholate', 'ion catécholate'] }),
  S('resorcinol', 'Phénols', 'résorcinol (benzène-1,3-diol)', [9.30, 11.06], 0, 'C₆{H}O₂', 6, { noms: ['résorcinol (benzène-1,3-diol)', 'ion hydrogénorésorcinolate', 'ion résorcinolate'] }),
  S('aminophenol2', 'Phénols', '2-aminophénol', [4.78, 9.97], 1, 'C₆{H}NO', 8, { noms: ['ion 2-hydroxyanilinium', '2-aminophénol', 'ion 2-aminophénolate'], note: 'Valeurs mesurées à 20 °C.' }),
  S('toluidine2', 'Bases azotées', '2-méthylaniline (o-toluidine)', [4.447], 1, 'CH₃C₆H₄N{H}', 3, { noms: ['ion 2-méthylanilinium', '2-méthylaniline (o-toluidine)'] }),
  S('toluidine4', 'Bases azotées', '4-méthylaniline (p-toluidine)', [5.084], 1, 'CH₃C₆H₄N{H}', 3, { noms: ['ion 4-méthylanilinium', '4-méthylaniline (p-toluidine)'] }),
  S('oxine', 'Bases azotées', '8-hydroxyquinoléine (oxine)', [4.9, 9.81], 1, 'C₉{H}NO', 8, { noms: ['ion 8-hydroxyquinoléinium', '8-hydroxyquinoléine (oxine)', 'ion 8-quinolinolate'] }),
  S('phenanthroline', 'Bases azotées', '1,10-phénanthroline', [4.86], 1, 'C₁₂{H}N₂', 9, { noms: ['ion phénanthrolinium', '1,10-phénanthroline'] }),
  S('asparagine', 'Acides α-aminés', 'asparagine', [2.14, 8.72], 1, '{H}Asn', 2, { note: 'Valeurs mesurées à force ionique 0,1 mol/L.' }),
  S('glutamine', 'Acides α-aminés', 'glutamine', [2.17, 9.01], 1, '{H}Gln', 2),
  S('methionine', 'Acides α-aminés', 'méthionine', [2.20, 9.05], 1, '{H}Met', 2, { note: 'Valeurs mesurées à force ionique 0,1 mol/L.' }),
  S('tryptophane', 'Acides α-aminés', 'tryptophane', [2.35, 9.33], 1, '{H}Trp', 2, { note: 'Valeurs mesurées à force ionique 0,1 mol/L.' }),
  S('arginine', 'Acides α-aminés', 'arginine', [1.823, 8.991], 2, '{H}Arg', 3, { noms: ['ion argininium(2+)', 'ion argininium(1+)', 'arginine'], note: 'La 3e acidité (groupe guanidinium, pKa 12,48) est jugée peu fiable par la table : elle n’est pas prise en compte.' }),
  S('ascorbique', 'Autres', 'acide ascorbique (vitamine C)', [4.04, 11.7], 0, 'C₆{H}O₆', 8, { src: 'CRCO', noms: ['acide ascorbique', 'ion ascorbate', 'ion ascorbate(2−)'], sels: { 1: 'ascorbate de sodium' }, note: 'pKa₂ mesuré à 16 °C. Avec un oxydant (diiode, permanganate…), son oxydation est supposée totale (pas de constante pour ce couple) ; l’oxydation par l’air n’est pas modélisée.' }),
  S('sulfanilique', 'Autres', 'acide sulfanilique (4-aminobenzènesulfonique)', [3.232], 0, 'C₆{H}NO₃S', 7, { noms: ['acide sulfanilique', 'ion sulfanilate'] }),
  S('dmg', 'Autres', 'diméthylglyoxime', [10.66, 12.0], 0, 'C₄{H}N₂O₂', 8, { noms: ['diméthylglyoxime (H₂dmg)', 'ion Hdmg⁻', 'ion dmg²⁻'], sels: { 1: 'diméthylglyoxime monosodique (NaHdmg)', 2: 'diméthylglyoxime disodique (Na₂dmg)' } }),
  S('nta', 'Autres', 'NTA (acide nitrilotriacétique)', [1.1, 1.650, 2.940, 10.334], 1, '{H}NTA', 4, { noms: ['H₄NTA⁺ (NTA protoné)', 'acide nitrilotriacétique (H₃NTA)', 'ion H₂NTA⁻', 'ion HNTA²⁻', 'ion nitrilotriacétate (NTA³⁻)'], note: 'Valeurs mesurées à 20 °C et force ionique 0,1 mol/L. NTA³⁻ désigne N(CH₂COO)₃³⁻.', sels: { 0: 'NTA en milieu acide, chlorure (H₄NTACl)', 2: 'NTA monosodique (NaH₂NTA)', 3: 'NTA disodique (Na₂HNTA)', 4: 'NTA trisodique (Na₃NTA)' } }),
  // ── complexant ──
  S('edta', 'Autres', 'EDTA (acide éthylènediaminetétraacétique)', [0.0, 1.5, 2.0, 2.66, 6.16, 10.24], 2, '{H}Y', 6, { note: 'Valeurs mesurées à force ionique 0,1 mol/L. Y⁴⁻ désigne l’ion éthylènediaminetétraacétate.' }),
];

// ── noms de chaque forme (relecture du 17 déc. : un nom différent par forme) ──
// noms : nom de chaque forme (0 = la plus protonée) ; sels : nom de l'espèce versable quand l'usage a un nom à lui
const AA = { asparagine: 'asparagin', glutamine: 'glutamin', methionine: 'méthionin', tryptophane: 'tryptophan', glycine: 'glycin', alanine: 'alanin', valine: 'valin', leucine: 'leucin', isoleucine: 'isoleucin', serine: 'sérin', threonine: 'thréonin', proline: 'prolin', phenylalanine: 'phénylalanin' };
const COMPLEMENTS = {
  malonique: { noms: ['acide malonique', 'ion hydrogénomalonate', 'ion malonate'] },
  succinique: { noms: ['acide succinique', 'ion hydrogénosuccinate', 'ion succinate'] },
  adipique: { noms: ['acide adipique', 'ion hydrogénoadipate', 'ion adipate'] },
  fumarique: { noms: ['acide fumarique', 'ion hydrogénofumarate', 'ion fumarate'] },
  maleique: { noms: ['acide maléique', 'ion hydrogénomaléate', 'ion maléate'] },
  malique: { noms: ['acide malique', 'ion hydrogénomalate', 'ion malate'] },
  tartrique: { noms: ['acide tartrique', 'ion hydrogénotartrate', 'ion tartrate'] },
  aspartique: { noms: ['cation de l’acide aspartique', 'acide aspartique', 'ion hydrogénoaspartate', 'ion aspartate'] },
  glutamique: { noms: ['cation de l’acide glutamique', 'acide glutamique', 'ion hydrogénoglutamate', 'ion glutamate'] },
  cysteine: { noms: ['ion cystéinium', 'cystéine', 'ion cystéinate(1−)', 'ion cystéinate(2−)'] },
  tyrosine: { noms: ['ion tyrosinium', 'tyrosine', 'ion tyrosinate(1−)', 'ion tyrosinate(2−)'] },
  histidine: { noms: ['ion histidinium(2+)', 'ion histidinium(1+)', 'histidine', 'ion histidinate'] },
  lysine: { noms: ['ion lysinium(2+)', 'ion lysinium(1+)', 'lysine', 'ion lysinate'] },
  tris: { noms: ['ion TRIS-H⁺ (TRIS protoné)', 'TRIS'], sels: { 0: 'chlorhydrate de TRIS (TRIS-HCl)' } },
  ethylenediamine: { noms: ['ion éthylènediammonium', 'ion 2-aminoéthylammonium', 'éthylènediamine'] },
  edta: { noms: ['H₆Y²⁺ (EDTA deux fois protoné)', 'H₅Y⁺ (EDTA protoné)', 'acide éthylènediaminetétraacétique (H₄Y)', 'ion H₃Y⁻', 'ion H₂Y²⁻', 'ion HY³⁻', 'ion éthylènediaminetétraacétate (Y⁴⁻)'],
    sels: { 0: 'EDTA en milieu très acide, dichlorure (H₆YCl₂)', 1: 'EDTA en milieu acide, chlorure (H₅YCl)', 3: 'EDTA monosodique (NaH₃Y)', 4: 'EDTA disodique (Na₂H₂Y), le sel usuel du laboratoire', 5: 'EDTA trisodique (Na₃HY)', 6: 'EDTA tétrasodique (Na₄Y)' } },
};
for (const [id, r] of Object.entries(AA)) COMPLEMENTS[id] = { noms: [`ion ${r}ium`, SYSTEMES.find(x => x.id === id).nom, `ion ${r}ate`] };
for (const sy of SYSTEMES) if (COMPLEMENTS[sy.id]) Object.assign(sy, COMPLEMENTS[sy.id]);

// ── écriture des formules ──
const IND = '₀₁₂₃₄₅₆₇₈₉', EXP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
export const indice = n => String(n).split('').map(c => IND[+c]).join('');
export const charge = z => (z === 0 ? '' : (Math.abs(z) === 1 ? '' : EXP[Math.abs(z)]) + (z > 0 ? '⁺' : '⁻'));
const brut = (sys, k) => sys.tpl.replace('{H}', (() => { const h = sys.h0 - k; return h <= 0 ? '' : h === 1 ? 'H' : 'H' + indice(h); })());
// Formule de la forme k (0 = la plus protonée), avec sa charge
export const formuleForme = (sys, k) => brut(sys, k) + charge(sys.z0 - k);
export const nomForme = (sys, k) => (sys.noms && sys.noms[k]) || formuleForme(sys, k);
export const systeme = id => SYSTEMES.find(s => s.id === id);

// ── espèces que l'on peut verser ──
// parts : { hFort : protons cédés totalement (négatif : ions hydroxyde), ions : [{ f, z, n }] spectateurs, sys : [{ id, k }] }
const fortes = [
  { id: 'hcl', famille: 'Acides et bases forts', formule: 'HCl', nom: 'acide chlorhydrique', parts: { hFort: 1, ions: [{ f: 'Cl⁻', z: -1, n: 1 }], sys: [] } },
  { id: 'hno3', famille: 'Acides et bases forts', formule: 'HNO₃', nom: 'acide nitrique', parts: { hFort: 1, ions: [{ f: 'NO₃⁻', z: -1, n: 1 }], sys: [] } },
  { id: 'hclo4', famille: 'Acides et bases forts', formule: 'HClO₄', nom: 'acide perchlorique', parts: { hFort: 1, ions: [{ f: 'ClO₄⁻', z: -1, n: 1 }], sys: [] } },
  { id: 'h2so4', famille: 'Acides et bases forts', formule: 'H₂SO₄', nom: 'acide sulfurique', parts: { hFort: 1, ions: [], sys: [{ id: 'sulfate', k: 0 }] } },
  { id: 'naoh', famille: 'Acides et bases forts', formule: 'NaOH', nom: 'soude (hydroxyde de sodium)', parts: { hFort: -1, ions: [{ f: 'Na⁺', z: 1, n: 1 }], sys: [] } },
  { id: 'koh', famille: 'Acides et bases forts', formule: 'KOH', nom: 'potasse (hydroxyde de potassium)', parts: { hFort: -1, ions: [{ f: 'K⁺', z: 1, n: 1 }], sys: [] } },
].map(e => ({ ...e, src: 'DEF' }));

const voyelle = s => /^[aeiouyhéèêâîôûàAEIOUYH]/.test(s);
function especesDuSysteme(sys) {
  const out = [];
  for (let k = 0; k <= sys.pKas.length; k++) {
    const z = sys.z0 - k, f = brut(sys, k), nf = sys.noms && sys.noms[k];
    let formule, nom, ions = [];
    if (z === 0) { formule = f; nom = nf || sys.nom; }
    else if (z < 0) {
      const cat = sys.cation || 'Na', n = -z;
      // sels organiques écrits à la française (CH₃COONa, C₆H₅ONa) ; minéraux et formules brutes : cation devant (NaH₂PO₄)
      const apres = n === 1 && (f.endsWith('COO') || (f.endsWith('O') && /C(?!l)/.test(f)));
      formule = apres ? f + cat : cat + (n > 1 ? indice(n) : '') + f; ions = [{ f: cat + '⁺', z: 1, n }];
      const nomCat = cat === 'K' ? 'potassium' : 'sodium';
      nom = nf && nf.startsWith('ion ') ? `${nf.slice(4)} de ${nomCat}` : `${nf ? nf + ', ' : ''}sel de ${nomCat} (${sys.nom})`;
    } else {
      formule = f + 'Cl' + (z > 1 ? indice(z) : ''); ions = [{ f: 'Cl⁻', z: -1, n: z }];
      nom = nf && nf.startsWith('ion ') ? `chlorure ${voyelle(nf.slice(4)) ? 'd’' : 'de '}${nf.slice(4)}` : `chlorhydrate (${sys.nom}${nf ? ', ' + nf : ''})`;
    }
    if (sys.sels && sys.sels[k]) nom = sys.sels[k];
    // l'ion hydrogénosulfate et le sulfate : on les verse comme sels de sodium (H₂SO₄ est dans les acides forts)
    out.push({ id: `${sys.id}-${k}`, famille: sys.famille, formule, nom, src: sys.src, systeme: sys.id, k, parts: { hFort: 0, ions, sys: [{ id: sys.id, k }] } });
  }
  return out;
}
export const ESPECES = [...fortes, ...SYSTEMES.flatMap(especesDuSysteme)];
export const espece = id => ESPECES.find(e => e.id === id);
// Charge totale d'une « unité » d'espèce : doit être nulle (vérifié par les tests)
export const chargeEspece = e => e.parts.hFort + e.parts.ions.reduce((s, i) => s + i.z * i.n, 0) + e.parts.sys.reduce((s, p) => s + systeme(p.id).z0 - p.k, 0);
// Recherche sans accents ni majuscules, sur le nom et la formule (les indices sont lus comme des chiffres)
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080)).toLowerCase();
export const trouver = (texte, liste = ESPECES) => { const t = plat(texte.trim()); return t ? liste.filter(e => plat(e.nom + ' ' + e.formule).includes(t)) : liste; };

// ── conductivités ioniques molaires limites (25 °C, dilution infinie), PAR CHARGE (λ « équivalente », S·cm²·mol⁻¹) ──
// La contribution d'un ion de charge z et de concentration c (mol/L) à la conductivité vaut c·|z|·λ en mS·cm⁻¹.
// Sources (relevé de aqion.de, « Table of Diffusion Coefficients ») :
//   V : P. Vanýsek, « Ionic conductivity and diffusion at infinite dilution », CRC Handbook of Chemistry and Physics (1992/93) ;
//   P : base phreeqc.dat du logiciel PhreeqC (USGS), valeurs déduites des coefficients de diffusion.
// Un ion sans valeur sourcée n'a pas de λ : la conductivité n'est alors pas simulée (on le dit, on n'invente rien).
export const SOURCES_LAMBDA = {
  V: 'P. Vanýsek, CRC Handbook of Chemistry and Physics (1992/93), d’après aqion.de',
  P: 'base de données du logiciel PhreeqC (USGS), d’après aqion.de',
};
const L = (lam, src) => ({ lam, src });
export const LAMBDA_IONS = { 'H₃O⁺': L(349.6, 'P'), 'HO⁻': L(197.9, 'P'), 'Na⁺': L(50.0, 'P'), 'K⁺': L(73.6, 'P'), 'Cl⁻': L(76.2, 'P'), 'NO₃⁻': L(71.4, 'P') };
export const LAMBDA_FORMES = {
  'ammonium-0': L(74.4, 'P'),
  'phosphorique-1': L(31.8, 'P'), 'phosphorique-2': L(51.8, 'P'), 'phosphorique-3': L(68.9, 'P'),
  'carbonique-1': L(44.3, 'P'), 'carbonique-2': L(71.7, 'P'),
  'sulfate-0': L(50.0, 'P'), 'sulfate-1': L(80.4, 'P'),
  'h2s-1': L(65.0, 'P'), 'h2s-2': L(54.9, 'P'),
  'hf-1': L(54.8, 'P'), 'hcn-1': L(78.0, 'V'), 'nitreux-1': L(71.7, 'P'),
  'acetique-1': L(40.9, 'V'), 'formique-1': L(54.6, 'V'), 'benzoique-1': L(32.4, 'V'), 'lactique-1': L(38.8, 'V'), 'salicylique-1': L(36.0, 'V'),
  'oxalique-1': L(40.2, 'V'), 'oxalique-2': L(74.1, 'V'),
  'citrique-1': L(30.0, 'V'), 'citrique-3': L(70.2, 'V'),
  'malique-2': L(58.8, 'V'), 'maleique-2': L(61.9, 'V'), 'succinique-2': L(58.8, 'V'), 'tartrique-2': L(59.6, 'V'), 'phtalique-2': L(52.3, 'V'),
};
