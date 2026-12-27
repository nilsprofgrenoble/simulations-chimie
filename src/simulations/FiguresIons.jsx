/* eslint-disable react-refresh/only-export-components */
// Schémas des questions en direct de TSTL (acides et bases, conductivité, spectroscopies) : les données, jamais la réponse.
import { MUR, COTE, BLEU, EAU, Texte, Fleche, Cadre, ligne, cartes, transfo, becher } from './figuresBriques';

const eq = (titre, equation, sous) => ligne(titre, equation, sous, 22);
const d = (titre, texte, sous) => ligne(titre, texte, sous, 21);
const titrage = (titre, burette, contenu) => function Fig() {
  return <Cadre hauteur={220} titre={titre}><path d="M180,10 V95 L188,108 L196,95 V10" fill="#ede9fe" stroke={MUR} strokeWidth="2.5" /><path d="M140,120 V185 H236 V120" fill="none" stroke={MUR} strokeWidth="3" /><rect x="141" y="150" width="94" height="35" fill={EAU} /><circle cx="188" cy="128" r="4" fill="#7c3aed" /><Texte x={210} y={50} taille={18} gras anchor="start">{burette}</Texte><Texte x={220} y={212} taille={18} gras>{contenu}</Texte></Cadre>;
};
// deux plaques face à face dans la solution
const Cellule = () => (
  <Cadre hauteur={180} titre="Cellule de conductimétrie : deux plaques face à face, distantes de L, de surface S, dans une solution."><rect x="90" y="50" width="260" height="110" fill={EAU} /><path d="M90,25 V160 H350 V25" fill="none" stroke={MUR} strokeWidth="3" />{[170, 260].map(x => <rect key={x} x={x} y="65" width="10" height="70" fill="#94a3b8" stroke={MUR} />)}<Fleche x1={180} y1={145} x2={260} y2={145} double /><Texte x={220} y={176} taille={18} gras>L</Texte><Texte x={300} y={105} taille={18} gras>S</Texte></Cadre>);
const Pred = ({ titre, marques }) => (
  <Cadre hauteur={130} titre={titre}><Fleche x1={30} y1={80} x2={420} y2={80} />{marques.map(([x, t, v]) => <g key={v}><path d={`M${x},70 v20`} stroke={MUR} strokeWidth="3" /><Texte x={x} y={112} taille={18} gras>{v}</Texte><Texte x={x} y={55} taille={16}>{t}</Texte></g>)}<Texte x={415} y={125} taille={16} gras>pH</Texte></Cadre>);
const pred = (titre, marques) => function Fig() { return <Pred titre={titre} marques={marques} />; };
// spectre IR en transmittance : bandes = [position, largeur, profondeur]
const ir = (titre, bandes) => function Fig() {
  const x = n => 420 - (n - 500) / 3500 * 370;
  let path = 'M50,35';
  for (let n = 4000; n >= 500; n -= 10) path += ` L${x(n).toFixed(1)},${(35 + Math.max(0, ...bandes.map(([p, l, h]) => h * Math.exp(-(((n - p) / l) ** 2))))).toFixed(1)}`;
  return <Cadre hauteur={220} titre={titre}><Fleche x1={40} y1={180} x2={430} y2={180} /><Fleche x1={45} y1={182} x2={45} y2={15} /><path d={path} fill="none" stroke={BLEU} strokeWidth="2.5" />{[3000, 2000, 1000].map(n => <Texte key={n} x={x(n)} y={198} taille={14}>{n}</Texte>)}<Texte x={235} y={216} taille={14} gras>nombre d’onde (cm⁻¹)</Texte><Texte x={70} y={20} taille={14} gras>T</Texte>{bandes.map(([p, , h]) => <Texte key={p} x={x(p)} y={Math.min(172, 50 + h)} taille={14} gras c={COTE}>{p}</Texte>)}</Cadre>;
};
export const DESSINS_IONS = {
  // acides et bases
  'io-ka': eq('Réaction du couple HF/F⁻ avec l’eau.', 'HF + H₂O ⇌ F⁻ + H₃O⁺'),
  'io-ka-calc': d('Concentrations à l’équilibre.', '[H₃O⁺] = [F⁻] = 2,0×10⁻³ mol·L⁻¹', '[HF] = 6,4×10⁻³ mol·L⁻¹'),
  'io-compar': cartes('Trois couples et leurs pKa.', [['HF/F⁻', 'pKa 3,2'], ['HClO/ClO⁻', 'pKa 7,5'], ['HCN/CN⁻', 'pKa 9,2']], 20),
  'io-alpha-pka': cartes('Deux solutions de même concentration, pKa 2,9 et 4,9.', [['chloroéthanoïque', 'pKa 2,9'], ['propanoïque', 'pKa 4,9']], 20),
  'io-alpha-calc': d('Acide chloroéthanoïque, concentration et pH.', 'c = 1,0×10⁻² mol·L⁻¹', 'pH = 2,52'),
  'io-dil': transfo('On dilue dix fois une solution d’acide faible.', 'acide faible', 'dilué 10×'),
  'io-hf': eq('L’acide HF réagit avec les ions hydroxyde.', 'HF + HO⁻', 'acide faible + base forte'),
  'io-faibles': cartes('Couples HCN/CN⁻ et CH₃NH₃⁺/CH₃NH₂.', [['HCN / CN⁻', ''], ['CH₃NH₃⁺ / CH₃NH₂', '']], 20),
  'io-k-calc': eq('Réaction et pKa.', 'HF + CN⁻ ⇌ F⁻ + HCN', 'pKa(HF/F⁻) = 3,2 · pKa(HCN/CN⁻) = 9,2'),
  'io-k-sens': eq('Réaction inverse et pKa.', 'HCN + F⁻ ⇌ CN⁻ + HF', 'pKa(HF/F⁻) = 3,2 · pKa(HCN/CN⁻) = 9,2'),
  'io-qr': d('État initial de la réaction HF + CN⁻ ⇌ F⁻ + HCN.', '[HF] = 2,0×10⁻² · [CN⁻] = 1,0×10⁻²', '[F⁻] = [HCN] = 1,0×10⁻³ mol·L⁻¹'),
  'io-qr-sens': eq('Réaction, constante et quotient initial.', 'CH₃NH₃⁺ + CN⁻ ⇌ CH₃NH₂ + HCN', 'K = 3,2×10⁻² · Qr initial = 1,0'),
  'io-hbr': becher('Solution de bromure d’hydrogène, acide fort.', 'HBr : c = 2,0×10⁻³ mol·L⁻¹'),
  'io-koh': becher('Solution d’hydroxyde de potassium, base forte.', 'KOH : c = 1,0×10⁻² mol·L⁻¹', { couleur: '#c4b5fd' }),
  'io-ph-dil': transfo('Acide fort de pH 2,0 dilué 100 fois.', 'pH = 2,0', 'pH = ?', 'dilution : 100 fois'),
  'io-hh': eq('Constante d’acidité à transformer en relation entre pH et pKa.', 'Ka = [A⁻]·[H₃O⁺] / [AH]', '→ pH = pKa + log([A⁻]/[AH])'),
  'io-hh-pred': pred('Couple CH₃NH₃⁺/CH₃NH₂, pKa 10,7 ; solution à pH 12.', [[220, 'pKa', '10,7'], [330, 'solution', '12']]),
  'io-rapport': pred('Couple acide propanoïque / propanoate, pKa 4,87 ; pH 5,5.', [[180, 'pKa', '4,87'], [290, 'solution', '5,5']]),
  'io-tampon': d('Tampon acide propanoïque / propanoate.', '[AH] = 0,050 · [A⁻] = 0,150 mol·L⁻¹', 'pKa = 4,87'),
  'io-tampon-prop': becher('Une solution tampon.', 'solution tampon', { couleur: '#bbf7d0' }),
  'io-choix': pred('Tampon à préparer vers pH 4,5.', [[220, 'pH visé', '4,5']]),
  'io-ajout': d('Tampon de 10 mmol d’acide et 10 mmol de base, on ajoute 2,0 mmol de H₃O⁺.', 'AH : 10,0 mmol · A⁻ : 10,0 mmol', '+ 2,0 mmol H₃O⁺ · pKa = 4,87'),
  'io-equiv': titrage('Titrage acide-base à la burette.', 'titrant', 'solution titrée'),
  'io-acide-faible': titrage('Titrage d’un acide faible par une base forte.', 'base forte', 'acide faible'),
  'io-indic': pred('pH à l’équivalence 8,6 ; zones de virage des indicateurs.', [[80, 'hélianthine', '3,1–4,4'], [220, 'BBT', '6,0–7,6'], [360, 'phénolph.', '8,2–10']]),
  'io-proto': titrage('Acide faible vers 0,060 mol par litre titré par la soude à 0,100 mol par litre, volume équivalent vers 12 mL.', 'soude 0,100 mol·L⁻¹', 'acide ≈ 0,060 mol·L⁻¹ · V_E ≈ 12 mL'),
  'io-direct': titrage('20,0 mL d’acide chloroéthanoïque titrés par la potasse, équivalence à 14,6 mL.', 'KOH 0,100 mol·L⁻¹', '20,0 mL · V_E = 14,6 mL'),
  'io-diacide': titrage('20,0 mL d’acide oxalique titrés par la potasse jusqu’à la seconde équivalence à 16,0 mL.', 'KOH 0,100 mol·L⁻¹', '20,0 mL H₂C₂O₄ · V_E = 16,0 mL'),
  'io-retour': transfo('Titrage en retour d’un solide par un excès connu d’acide.', 'solide peu soluble', 'excès d’acide', 'puis on titre l’excès'),
  'io-retour-calc': d('Hydroxyde de magnésium, excès d’acide bromhydrique puis titrage de l’excès.', '25,0 mL HBr 0,200 mol·L⁻¹ (excès)', 'excès titré : KOH 0,100 mol·L⁻¹, V_E = 20,0 mL'),
  'io-oxalique': pred('Diacide oxalique : pKa 1,2 et 4,2 ; solution à pH 3.', [[100, 'pKa₁', '1,2'], [200, 'solution', '3'], [320, 'pKa₂', '4,2']]),
  'io-diacide-saut': eq('Titrage d’un diacide par une base forte, deux sauts.', 'H₂A titré par HO⁻', 'pKa : 1,2 et 4,2 · deux sauts'),
  // conductivité
  'io-sigma': becher('Une solution ionique dont on mesure la conductivité.', 'conductivité σ d’une solution ionique', { couleur: EAU }),
  'io-cellule': Cellule,
  'io-kno3': d('Nitrate de potassium et conductivités molaires ioniques.', 'KNO₃ : c = 2,0×10⁻³ mol·L⁻¹', 'λ(K⁺) = 7,35 · λ(NO₃⁻) = 7,14 mS·m²·mol⁻¹'),
  'io-cacl2': d('Chlorure de calcium et conductivités molaires ioniques.', 'CaCl₂ : c = 1,0×10⁻³ mol·L⁻¹', 'λ(Ca²⁺) = 11,9 · λ(Cl⁻) = 7,63 mS·m²·mol⁻¹'),
  'io-deux': cartes('Deux solutions de même concentration, HBr et NaBr.', [['HBr', 'λ(H₃O⁺) = 35,0'], ['NaBr', 'λ(Na⁺) = 5,01']], 26),
  'io-kohl': eq('Loi de Kohlrausch.', 'σ = Σ λᵢ·[Xᵢ]', 'domaine de validité ?'),
  'io-fort': d('Titrage d’acide bromhydrique par la potasse.', 'HBr titré par K⁺ + HO⁻', 'λ : H₃O⁺ 35,0 · K⁺ 7,35 · HO⁻ 19,9'),
  'io-faible': d('Titrage d’un acide faible par la potasse.', 'acide chloroéthanoïque + KOH', 'acide peu ionisé ; dilution négligée'),
  'io-precip': d('Titrage des ions chlorure par le nitrate d’argent.', 'Cl⁻ titrés par Ag⁺ + NO₃⁻', 'λ : K⁺ 7,35 · Cl⁻ 7,63 · NO₃⁻ 7,14 · Ag⁺ 6,19'),
  'io-ag': titrage('Titrage des ions chlorure par le nitrate d’argent.', 'nitrate d’argent', 'solution de Cl⁻'),
  'io-support': titrage('Titrage suivi par conductimétrie.', 'titrant', 'conductimètre'),
  'io-eau': transfo('On ajoute 100 mL d’eau à 20,0 mL de solution avant titrage.', '20,0 mL', '+ 100 mL d’eau'),
  'io-propa': d('Acide propanoïque : concentration, conductivité et λ.', 'c = 5,0×10⁻² mol·L⁻¹ · σ = 31,6 mS·m⁻¹', 'λ(H₃O⁺) = 34,97 · λ(C₂H₅COO⁻) = 3,58'),
  'io-propa-k': eq('Acide propanoïque et eau, ions à l’équilibre.', 'C₂H₅COOH + H₂O ⇌ C₂H₅COO⁻ + H₃O⁺', 'c = 5,0×10⁻² · [H₃O⁺] = 8,2×10⁻⁴ mol·L⁻¹'),
  'io-propa-tau': d('Taux d’avancement de l’acide propanoïque.', 'c = 5,0×10⁻² mol·L⁻¹', '[H₃O⁺] = 8,2×10⁻⁴ mol·L⁻¹'),
  'io-ecart': cartes('K trouvé et K tabulé.', [['trouvé', '1,37×10⁻⁵'], ['tabulé', '1,35×10⁻⁵']], 24),
  'io-kdil': transfo('On dilue une solution d’acide faible à température constante.', 'acide faible', 'dilué'),
  'io-gamme': cartes('Gamme de solutions de chlorure de potassium diluées.', [['KCl', 'c ≤ 1,0×10⁻²'], ['mesure', 'σ'], ['tracé', 'σ = f(c)']], 20),
  'io-etalon-dil': d('Gamme de 0,5 à 8 mmol par litre ; solution inconnue diluée 10 fois.', 'σ = 15,0 × c (0,5 à 8 mmol·L⁻¹)', 'dilution 10× : σ = 18,0 mS·m⁻¹'),
  'io-temp': cartes('Gamme et inconnue mesurées à la même température.', [['gamme', 'θ'], ['inconnue', 'θ identique']], 22),
  'io-ff': cartes('Acide faible et acide fort de même concentration.', [['acide faible', 'σ basse'], ['acide fort', 'σ élevée']], 22),
  'io-dil-gamme': transfo('On dilue une solution très concentrée avant la mesure.', 'très concentrée', 'diluée'),
  // spectroscopies
  'io-uv': cartes('Un photon ultraviolet de 300 nm et un photon rouge de 700 nm.', [['UV', '300 nm'], ['rouge', '700 nm']], 28),
  'io-bleu': ligne('Radiation de 450 nm.', 'λ = 450 nm'),
  'io-orange': ligne('Radiation de 620 nm.', 'λ = 620 nm'),
  'io-ev': ligne('Photon de 3,0 eV.', 'E = 3,0 eV'),
  'io-absorbe': becher('Solution qui absorbe fortement vers 450 nanomètres.', 'absorbe vers 450 nm (bleu)', { couleur: '#e2e8f0' }),
  'io-beer': transfo('On double la concentration, même cuve.', 'c', '2 × c', 'A = ε·ℓ·c (même cuve)'),
  'io-beer-c': d('Absorbance et coefficient d’absorption molaire.', 'A = 0,60 · ℓ = 1,0 cm', 'ε = 1,2×10⁴ L·mol⁻¹·cm⁻¹'),
  'io-dilu20': transfo('Solution diluée 20 fois.', 'mère : ?', '2,4×10⁻⁵ mol·L⁻¹', 'dilution : 20 fois (1,00 → 20,0 mL)'),
  'io-lambda': ligne('Choix de la longueur d’onde d’une droite d’étalonnage.', 'spectrophotomètre', 'quelle longueur d’onde ?'),
  'io-blanc': cartes('Cuve blanc et cuve échantillon.', [['blanc', '?'], ['échantillon', 'colorant']], 22),
  'io-cuves': cartes('La même solution dans une cuve de 1,0 cm puis de 2,0 cm.', [['cuve 1', 'ℓ = 1,0 cm'], ['cuve 2', 'ℓ = 2,0 cm']], 22),
  'io-nonde': ligne('Radiation infrarouge de 5,80 micromètres.', 'λ = 5,80 µm'),
  'io-ir-oh': ir('Spectre infrarouge avec une bande forte et large entre 3200 et 3600.', [[3400, 180, 120]]),
  'io-ir-ox': transfo('Oxydation d’un alcool secondaire en cétone.', 'alcool II', 'cétone', 'spectre IR : que change-t-il ?'),
  'io-ir-deux': cartes('Deux bandes infrarouges.', [['O–H', '3 300 cm⁻¹'], ['C=O', '1 715 cm⁻¹']], 24),
  'io-ir-t': ir('Spectre infrarouge en transmittance avec une bande d’absorption.', [[2000, 90, 110]]),
  'io-propanone': ligne('La propanone.', 'CH₃–CO–CH₃'),
  'io-ester': ligne('L’éthanoate de méthyle.', 'CH₃–CO–O–CH₃'),
  'io-delta': ligne('Singulet de 3 H à 3,7 ppm.', 'singulet · 3 H · δ ≈ 3,7 ppm'),
  'io-voisins': ligne('Un proton avec trois voisins équivalents.', 'H voisin de 3 H équivalents', 'sur le carbone adjacent'),
  'io-chloro': ligne('Le chloroéthane.', 'CH₃–CH₂–Cl'),
  'io-acetate': ligne('L’éthanoate d’éthyle.', 'CH₃–CO–O–CH₂–CH₃'),
  'io-isomeres': cartes('Deux isomères : spectre à deux singulets de 3 H.', [['CH₃–CO–O–CH₃', '?'], ['H–CO–O–CH₂–CH₃', '?']], 19),
};
