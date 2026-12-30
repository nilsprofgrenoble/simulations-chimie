// « L'aide qui s'efface » : TSTL, PCM, énergie chimique, électrique, et par les ondes. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix, arrondi } from './aideModele.js';
import { tourner } from './aideOutils.js';

const g = x => ecrire(x, 3, 3);
const c2 = x => ecrire(x, 2, 3);
const v = x => ecrire(x, 1, 6).replace(/\s/g, '');
const m = t => String(t).replace('-', '−');
const de = nom => (/^[aeiouéè]/.test(nom) ? `d’${nom}` : `de ${nom}`);
const par = x => (x < 0 ? `(${m(v(x))})` : v(x));
const tableau = (colonnes, ...rangees) => ({ type: 'tableau', colonnes, rangees });
const chaine = (...blocs) => ({ type: 'chaine', blocs });

// ---------- énergie chimique ----------
const etats = {
  id: 'etats', court: 'État', titre: 'Quel état physique ?',
  // [corps, fusion en °C, ébullition en °C sous 1 bar, température demandée]
  cas: [['l’eau', 0, 100, -20], ['l’éthanol', -114, 78, 25], ['le mercure', -39, 357, -50], ['le butane', -138, -1, 20], ['l’acide stéarique', 69, 361, 25], ['le diiode', 114, 184, 150], ['le propane', -188, -42, -50]].map(([nom, f, e, T], k) => ({ nom, f, e, T, k })),
  faire({ nom, f, e, T, k }) {
    const etat = T < f ? 'solide' : T < e ? 'liquide' : 'gazeux', chauffe = etat === 'solide' ? 'fusion' : etat === 'liquide' ? 'vaporisation' : 'liquéfaction';
    return {
      enonce: `Sous 1 bar, ${nom} fond à ${m(f)}${NB}°C et bout à ${m(e)}${NB}°C. On s’intéresse à la température ${m(T)}${NB}°C.`,
      schema: tableau(['changement', 'température'], ['fusion', `${m(f)} °C`], ['ébullition', `${m(e)} °C`]),
      lignes: [
        choix('etat', 'L’état', `À ${m(T)} °C sous 1 bar, ${nom} est :`, tourner(['solide', 'liquide', 'gazeux'], k), etat, 'Sous la température de fusion : solide. Entre les deux : liquide. Au-delà : gaz.'),
        choix('courbe', 'Le diagramme d’état', 'Sur le diagramme (p, T), les courbes séparent :', tourner(['les domaines des états physiques', 'les réactifs des produits'], k), 'les domaines des états physiques', 'Sur une courbe, deux états coexistent.'),
        choix('pression', 'Si la pression baisse', 'La température d’ébullition d’un corps pur :', tourner(['diminue', 'augmente', 'ne change pas'], k + 1), 'diminue', 'C’est pourquoi l’eau bout sous 100 °C en altitude.'),
        choix('transfo', 'Le changement d’état', etat === 'gazeux' ? 'Si on le refroidit, le premier changement d’état est :' : 'Si on le chauffe, le premier changement d’état est :', tourner(['fusion', 'vaporisation', 'liquéfaction'], k + 2), chauffe, 'Fusion : solide → liquide. Vaporisation : liquide → gaz. Liquéfaction : gaz → liquide.'),
      ],
    };
  },
};

const changement = {
  id: 'changement', court: 'Changement', titre: 'Enthalpie de changement d’état',
  // [changement, de, à, enthalpie massique en kJ/kg, signe, corps, masse en kg]
  cas: [['fusion', 'solide', 'liquide', 334, 1, 'de glace', 0.50], ['vaporisation', 'liquide', 'gaz', 2260, 1, 'd’eau', 0.20], ['solidification', 'liquide', 'solide', 334, -1, 'd’eau', 2.0], ['liquéfaction', 'gaz', 'liquide', 2260, -1, 'de vapeur d’eau', 0.10], ['fusion', 'solide', 'liquide', 205, 1, 'de cuivre', 1.5], ['vaporisation', 'liquide', 'gaz', 850, 1, 'd’éthanol', 0.30], ['solidification', 'liquide', 'solide', 397, -1, 'd’aluminium', 4.0]].map(([nom, a, b, L, s, corps, masse], k) => ({ nom, a, b, L, s, corps, masse, k })),
  faire({ nom, a, b, L, s, corps, masse, k }) {
    const H = s * masse * L;
    return {
      enonce: `Une masse de ${c2(masse)}${NB}kg ${corps} subit une ${nom} (enthalpie massique de ce changement, en valeur absolue : ${L}${NB}kJ/kg). Trouvez la variation d’enthalpie ΔH en kJ, avec son signe.`,
      schema: chaine(a, nom, b),
      lignes: [
        choix('passage', 'Le passage', `La ${nom} est le passage :`, tourner([`de ${a === 'solide' ? 'l’état solide' : a === 'gaz' ? 'l’état gazeux' : 'l’état liquide'} à ${b === 'solide' ? 'l’état solide' : b === 'gaz' ? 'l’état gazeux' : 'l’état liquide'}`, `de ${b === 'solide' ? 'l’état solide' : b === 'gaz' ? 'l’état gazeux' : 'l’état liquide'} à ${a === 'solide' ? 'l’état solide' : a === 'gaz' ? 'l’état gazeux' : 'l’état liquide'}`], k), `de ${a === 'solide' ? 'l’état solide' : a === 'gaz' ? 'l’état gazeux' : 'l’état liquide'} à ${b === 'solide' ? 'l’état solide' : b === 'gaz' ? 'l’état gazeux' : 'l’état liquide'}`, 'Retenez le nom de chaque changement d’état.'),
        choix('echange', 'L’échange', 'Pendant ce changement, le corps :', tourner(['reçoit de l’énergie thermique', 'cède de l’énergie thermique'], k), s > 0 ? 'reçoit de l’énergie thermique' : 'cède de l’énergie thermique', 'Passer à un état moins ordonné demande de l’énergie.'),
        nombre('dh', 'La variation d’enthalpie', { avant: `ΔH = ${s < 0 ? '−' : ''}${c2(masse)} × ${L} =`, vrai: H, texte: m(ecrire(H, 2, 4)), unite: 'kJ', aide: 'm × L, avec un signe + si le corps reçoit, − s’il cède.' }),
        choix('temperature', 'La température', 'Pendant le changement d’état d’un corps pur, à pression constante, la température :', tourner(['reste constante', 'augmente régulièrement'], k + 1), 'reste constante', 'C’est un palier.'),
      ],
    };
  },
};

const capacite = {
  id: 'capacite', court: 'Chauffer', titre: 'ΔH = m c ΔT',
  // [corps, masse en kg, capacité en J/(kg·K), température initiale, finale]
  cas: [['eau', 1.0, 4180, 20, 80], ['huile', 0.50, 2000, 20, 180], ['cuivre', 2.0, 385, 25, 125], ['eau', 200, 4180, 15, 60], ['aluminium', 0.80, 897, 100, 20], ['fer', 5.0, 449, 20, 220], ['éthanol', 0.30, 2440, 60, 20]].map(([nom, masse, c, Ti, Tf], k) => ({ nom, masse, c, Ti, Tf, k })),
  faire({ nom, masse, c, Ti, Tf, k }) {
    const dT = Tf - Ti, H = masse * c * dT / 1000;
    return {
      enonce: `On fait passer ${c2(masse)}${NB}kg ${/^[aeéiou]/.test(nom) ? 'd’' : 'de '}${nom} (c = ${c}${NB}J·kg⁻¹·K⁻¹) de ${Ti}${NB}°C à ${Tf}${NB}°C. Trouvez ΔT en K, puis ΔH en kJ.`,
      schema: tableau(['m', 'c (J·kg⁻¹·K⁻¹)', 'départ', 'arrivée'], [`${c2(masse)} kg`, String(c), `${Ti} °C`, `${Tf} °C`]),
      lignes: [
        nombre('dt', 'L’écart de température', { avant: `ΔT = ${Tf} − ${Ti} =`, vrai: dT, texte: m(dT), unite: 'K', aide: 'Final moins initial. Un écart de 1 °C vaut un écart de 1 K.' }),
        nombre('dh', 'La variation d’enthalpie', { avant: `ΔH = ${c2(masse)} × ${c} × ${par(dT)} / 1000 =`, vrai: H, texte: m(g(H)), unite: 'kJ', aide: 'm c ΔT en joules, puis divisé par 1000.' }),
        choix('signe', 'Le signe', 'Le corps :', tourner(['reçoit de l’énergie', 'cède de l’énergie'], k), dT > 0 ? 'reçoit de l’énergie' : 'cède de l’énergie', 'Le signe de ΔH est celui de ΔT.'),
        choix('double', 'Masse double', 'Avec une masse double et le même ΔT, ΔH est :', tourner(['doublée', 'inchangée', 'divisée par 2'], k + 1), 'doublée', 'ΔH est proportionnelle à m.'),
      ],
    };
  },
};

// enthalpies standard de formation à 25 °C en kJ/mol (eau liquide)
const HF = { 'CH₄': -74.6, 'C₂H₆': -84.0, 'C₃H₈': -103.8, 'CH₃OH': -239.2, 'C₂H₅OH': -277.6, 'CO₂': -393.5, 'H₂O': -285.8, CO: -110.5 };
const hess = {
  id: 'hess', court: 'Loi de Hess', titre: 'Formation et loi de Hess',
  // [combustible, équation, nombre de CO2, nombre d'H2O]
  cas: [['CH₄', 'CH₄ + 2 O₂ → CO₂ + 2 H₂O', 1, 2], ['C₂H₆', 'C₂H₆ + 7/2 O₂ → 2 CO₂ + 3 H₂O', 2, 3], ['C₃H₈', 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', 3, 4], ['CH₃OH', 'CH₃OH + 3/2 O₂ → CO₂ + 2 H₂O', 1, 2], ['C₂H₅OH', 'C₂H₅OH + 3 O₂ → 2 CO₂ + 3 H₂O', 2, 3], ['CO', 'CO + 1/2 O₂ → CO₂', 1, 0], ['CH₄', 'CH₄ + 3/2 O₂ → CO + 2 H₂O', 0, 2]].map(([f, eq, nc, ne], k) => ({ f, eq, nc, ne, k })),
  faire({ f, eq, nc, ne, k }) {
    const nco = eq.includes('→ CO +') ? 1 : 0;
    const prod = [...(nc ? [['CO₂', nc]] : []), ...(nco ? [['CO', 1]] : []), ...(ne ? [['H₂O', ne]] : [])];
    const P = prod.reduce((s, [e, n]) => s + n * HF[e], 0), R = HF[f], dH = P - R;
    const somme = prod.map(([e, n]) => `${n} × ${par(HF[e])}`).join(' + ');
    return {
      enonce: `On étudie la réaction ${eq}. Les enthalpies standard de formation sont dans le tableau, en kJ/mol (celle de O₂ est nulle ; l’eau est liquide). Calculez la somme pour les produits, puis ΔH° de la réaction, en kJ/mol.`,
      schema: tableau(['espèce', 'ΔfH° (kJ/mol)'], [f, m(v(HF[f]))], ...prod.map(([e]) => [e, m(v(HF[e]))])),
      lignes: [
        choix('definition', 'La définition', 'L’enthalpie standard de formation concerne la formation d’une mole d’une espèce :', tourner(['à partir des corps simples dans leur état standard', 'à partir de ses atomes isolés', 'par combustion'], k), 'à partir des corps simples dans leur état standard', 'Pour un corps simple dans son état standard, elle est nulle.'),
        nombre('produits', 'Les produits', { avant: `Σ produits = ${somme} =`, vrai: P, texte: m(ecrire(P, 3, 4)), unite: 'kJ/mol', aide: 'Chaque valeur est multipliée par le coefficient.' }),
        nombre('dh', 'La loi de Hess', { avant: `ΔH° = ${m(v(Number(P.toFixed(1))))} − ${par(R)} =`, vrai: dH, texte: m(ecrire(dH, 3, 4)), unite: 'kJ/mol', aide: 'Produits moins réactifs.' }),
        choix('therm', 'Le caractère', 'La réaction est :', tourner(['exothermique', 'endothermique', 'athermique'], k + 1), 'exothermique', 'ΔH° négative : la réaction libère de l’énergie.'),
      ],
    };
  },
};

const pci = {
  id: 'pouvoir', court: 'Combustibles', titre: 'Comparer des combustibles',
  // [combustible A, PC en MJ/kg, CO2 en kg par kg] puis B ; masse de A en kg
  cas: [['gaz naturel', 50, 'bois sec', 18, 10], ['propane', 46, 'fioul', 43, 13], ['essence', 43, 'éthanol', 27, 40], ['dihydrogène', 120, 'essence', 43, 5], ['fioul', 43, 'charbon', 30, 100], ['butane', 46, 'bois sec', 18, 13], ['gazole', 43, 'méthanol', 20, 50]].map(([A, pa, B, pb, mA], k) => ({ A, pa, B, pb, mA, k })),
  faire({ A, pa, B, pb, mA, k }) {
    const E = mA * pa, mB = E / pb;
    return {
      enonce: `Pouvoirs calorifiques : ${A}, ${pa}${NB}MJ/kg ; ${B}, ${pb}${NB}MJ/kg. Trouvez l’énergie libérée en MJ par ${mA}${NB}kg ${de(A)}, puis la masse ${de(B)} en kg qui libère la même énergie.`,
      schema: tableau(['combustible', 'PC (MJ/kg)'], [A, String(pa)], [B, String(pb)]),
      lignes: [
        choix('def', 'La définition', 'Le pouvoir calorifique d’un combustible est :', tourner(['l’énergie libérée par la combustion d’un kilogramme', 'la température de sa flamme', 'l’énergie nécessaire pour l’allumer'], k), 'l’énergie libérée par la combustion d’un kilogramme', 'Il s’exprime ici en MJ/kg.'),
        nombre('energie', 'L’énergie', { avant: `E = ${mA} × ${pa} =`, vrai: E, texte: ecrire(E, 2, 4), unite: 'MJ', aide: 'Masse fois pouvoir calorifique.' }),
        nombre('masse', 'La masse équivalente', { avant: `m = ${E} / ${pb} =`, vrai: mB, texte: g(mB), unite: 'kg', aide: 'On divise l’énergie par le pouvoir calorifique du second.' }),
        choix('meilleur', 'La comparaison', 'À masse égale, le plus énergétique est :', tourner([A, B], k + 1), pa > pb ? A : B, 'Comparez les pouvoirs calorifiques.'),
      ],
    };
  },
};

export const CHIMIQUE_PCM = { id: 'tstl-pcm-energie-chimique', sur: 'TSTL · PCM · Énergie chimique', familles: [etats, changement, capacite, hess, pci] };

// ---------- énergie électrique ----------
const puissance = {
  id: 'puissance', court: 'P = U I', titre: 'Puissance fournie et loi d’Ohm',
  // [résistance en Ω, tension en V, durée en min]
  cas: [[47, 12, 10], [100, 5, 30], [23, 230, 5], [8, 4, 60], [220, 9, 45], [10, 24, 15], [56, 14, 20]].map(([R, U, t], k) => ({ R, U, t, k })),
  faire({ R, U, t, k }) {
    const I = U / R, P = U * I, E = P * t * 60;
    return {
      enonce: `Un générateur de tension U = ${U}${NB}V alimente une résistance R = ${R}${NB}Ω pendant ${t}${NB}min. Trouvez l’intensité en A, la puissance fournie en W, puis l’énergie en J.`,
      schema: chaine('générateur', `R = ${R} Ω`, 'chaleur'),
      lignes: [
        nombre('i', 'L’intensité', { avant: `I = U / R = ${U} / ${R} =`, vrai: I, texte: g(I), unite: 'A', aide: 'Loi d’Ohm : U = R I.' }),
        nombre('p', 'La puissance', { avant: `P = U × I = ${U} × ${g(I)} =`, vrai: P, texte: g(P), unite: 'W', aide: 'Puissance fournie par le générateur.' }),
        nombre('e', 'L’énergie', { avant: `E = ${g(P)} × ${t} × 60 =`, vrai: E, texte: ecrire(E, 3, 3), unite: 'J', aide: 'La durée en secondes.' }),
        choix('double', 'Si U double', 'La puissance dans la résistance est alors :', tourner(['multipliée par 4', 'multipliée par 2', 'inchangée'], k), 'multipliée par 4', 'P = U² / R.'),
      ],
    };
  },
};

// caractéristique modèle d’un panneau : I = Icc (1 − (U / Uco)^12)
const courbeIU = (Icc, Uco) => Array.from({ length: 101 }, (_, i) => [(i / 100) * Uco, i === 100 ? 0 : Icc * (1 - (i / 100) ** 12)]);
const panneau = {
  id: 'panneau', court: 'Panneau', titre: 'Caractéristique d’un panneau',
  // [courant de court-circuit en A, tension à vide en V, fraction du point de fonctionnement]
  cas: [[3.0, 22, 0.8], [5.0, 40, 0.8], [1.2, 12, 0.75], [8.0, 45, 0.85], [0.50, 6, 0.8], [9.0, 38, 0.75], [2.0, 21, 0.85]].map(([Icc, Uco, f], k) => ({ Icc, Uco, f, k })),
  faire({ Icc, Uco, f, k }) {
    const U = Number((f * Uco).toFixed(1)), I = Number((Icc * (1 - (U / Uco) ** 12)).toPrecision(3)), P = U * I;
    return {
      enonce: `La caractéristique d’un panneau photovoltaïque est tracée. Au point marqué, U = ${c2(U)}${NB}V et I = ${g(I)}${NB}A. Trouvez la puissance fournie en ce point en W.`,
      schema: { type: 'graphe', abscisse: 'U (V)', ordonnee: 'I (A)', points: courbeIU(Icc, Uco), marques: [[U, I, 'point']] },
      lignes: [
        choix('icc', 'Le court-circuit', 'À U = 0, le courant vaut :', tourner([`${c2(Icc)} A`, '0 A', `${c2(Icc / 2)} A`], k), `${c2(Icc)} A`, 'C’est le courant de court-circuit.'),
        choix('uco', 'Le circuit ouvert', 'Quand I = 0, la tension vaut :', tourner([`${c2(Uco)} V`, '0 V', `${c2(Uco / 2)} V`], k + 1), `${c2(Uco)} V`, 'C’est la tension à vide.'),
        nombre('p', 'La puissance', { avant: `P = ${c2(U)} × ${g(I)} =`, vrai: P, texte: g(P), unite: 'W', aide: 'P = U × I.' }),
        choix('source', 'La comparaison', 'Contrairement à une source idéale de tension, la tension du panneau :', tourner(['dépend du courant débité', 'reste la même quel que soit le courant'], k), 'dépend du courant débité', 'Une source idéale a une caractéristique où U est constante.'),
      ],
    };
  },
};

const eclairement = {
  id: 'eclairement', court: 'Éclairement', titre: 'Effet de l’éclairement sur un panneau',
  // [Icc en A à 1000 W/m², Pmax en W à 1000 W/m², nouvel éclairement]
  cas: [[3.0, 50, 500], [5.0, 160, 800], [8.0, 300, 250], [9.0, 280, 600], [1.2, 12, 400], [2.0, 33, 700], [6.0, 200, 300]].map(([Icc, Pm, E], k) => ({ Icc, Pm, E, k })),
  faire({ Icc, Pm, E, k }) {
    const i = Icc * E / 1000, p = Pm * E / 1000;
    return {
      enonce: `Sous 1000${NB}W/m², un panneau a un courant de court-circuit de ${c2(Icc)}${NB}A et une puissance maximale de ${Pm}${NB}W. L’éclairement passe à ${E}${NB}W/m². Avec la proportionnalité à l’éclairement, trouvez le nouveau courant de court-circuit en A, puis l’ordre de grandeur de la puissance maximale en W.`,
      schema: tableau(['éclairement', 'I_cc', 'P_max'], ['1000 W/m²', `${c2(Icc)} A`, `${Pm} W`], [`${E} W/m²`, '?', '?']),
      lignes: [
        choix('sens', 'La tendance', 'Quand l’éclairement diminue, le courant de court-circuit :', tourner(['diminue proportionnellement', 'ne change pas', 'augmente'], k), 'diminue proportionnellement', 'Chaque photon absorbé peut libérer un porteur de charge.'),
        nombre('icc', 'Le courant', { avant: `I_cc = ${c2(Icc)} × ${E} / 1000 =`, vrai: i, texte: c2(i), unite: 'A', aide: 'Proportionnalité.' }),
        nombre('pmax', 'La puissance', { avant: `P_max = ${Pm} × ${E} / 1000 =`, vrai: p, texte: c2(p), unite: 'W', aide: 'En première approximation, P_max suit aussi l’éclairement.' }),
        choix('uco', 'La tension à vide', 'La tension à vide, elle :', tourner(['varie peu', 'est divisée dans le même rapport'], k + 1), 'varie peu', 'Elle dépend surtout du matériau et de la température.'),
      ],
    };
  },
};

const joule = {
  id: 'joule', court: 'Joule', titre: 'Effet Joule',
  // [résistance en Ω, intensité en A, durée en min]
  cas: [[26, 8.7, 3], [50, 4.6, 10], [10, 2.0, 30], [100, 0.50, 60], [5.0, 10, 2], [46, 5.0, 15], [1.5, 1.2, 45]].map(([R, I, t], k) => ({ R, I, t, k })),
  faire({ R, I, t, k }) {
    const P = arrondi(R * I * I), E = P * t * 60 / 1000;
    return {
      enonce: `Une résistance de ${c2(R)}${NB}Ω est traversée par un courant de ${c2(I)}${NB}A pendant ${t}${NB}min. Trouvez la puissance reçue en W, puis l’énergie en kJ.`,
      schema: chaine('énergie électrique', `R = ${c2(R)} Ω`, 'énergie thermique'),
      lignes: [
        choix('formule', 'La puissance', 'La puissance reçue par la résistance vaut :', tourner(['P = R I²', 'P = R I', 'P = I² / R'], k), 'P = R I²', 'P = U I et U = R I.'),
        nombre('p', 'La valeur', { avant: `P = ${c2(R)} × ${c2(I)}² =`, vrai: P, texte: g(P), unite: 'W', aide: 'L’intensité au carré.' }),
        nombre('e', 'L’énergie', { avant: `E = ${g(P)} × ${t} × 60 / 1000 =`, vrai: E, texte: g(E), unite: 'kJ', aide: 'Durée en secondes, puis en kJ.' }),
        choix('conversion', 'La conversion', 'L’effet Joule convertit l’énergie électrique en :', tourner(['énergie thermique', 'énergie chimique', 'énergie mécanique'], k + 1), 'énergie thermique', 'La résistance s’échauffe.'),
      ],
    };
  },
};

const cable = {
  id: 'cable', court: 'Câble', titre: 'Pertes en ligne et haute tension',
  // [puissance transportée en kW, tension en V, résistance de la ligne en Ω]
  cas: [[100, 1000, 0.50], [200, 20000, 5.0], [10, 230, 0.20], [500, 20000, 2.0], [50, 400, 0.10], [1000, 63000, 8.0], [20, 1000, 1.0]].map(([P, U, R], k) => ({ P, U, R, k })),
  faire({ P, U, R, k }) {
    const I = P * 1000 / U, pj = R * I * I;
    return {
      enonce: `On transporte une puissance de ${P}${NB}kW sous une tension de ${U}${NB}V par une ligne de résistance ${c2(R)}${NB}Ω. Trouvez l’intensité en A, puis la puissance perdue par effet Joule en W.`,
      schema: chaine('centrale', `ligne ${c2(R)} Ω`, 'usager'),
      lignes: [
        nombre('i', 'L’intensité', { avant: `I = P / U = ${P} × 1000 / ${U} =`, vrai: I, texte: g(I), unite: 'A', aide: 'P = U I.' }),
        nombre('pj', 'Les pertes', { avant: `P_J = ${c2(R)} × ${g(I).replace(/\s/g, '')}² =`, vrai: pj, texte: g(pj), unite: 'W', aide: 'P_J = R I².' }),
        choix('ht', 'La haute tension', 'À puissance transportée égale, si U est multipliée par 10, les pertes sont :', tourner(['divisées par 100', 'divisées par 10', 'multipliées par 10'], k), 'divisées par 100', 'I est divisée par 10, et les pertes varient comme I².'),
        choix('diametre', 'Le câble', 'Pour réduire la résistance d’une ligne, on peut :', tourner(['prendre un fil de plus grande section', 'allonger le fil'], k + 1), 'prendre un fil de plus grande section', 'La résistance augmente avec la longueur et diminue avec la section.'),
      ],
    };
  },
};

const batterie = {
  id: 'batterie', court: 'Énergie', titre: 'Énergie d’une batterie',
  // [appareil, tension en V, capacité en Ah]
  cas: [['un téléphone', 3.8, 4.0], ['un vélo électrique', 36, 14], ['une voiture (démarrage)', 12, 60], ['une perceuse', 18, 5.0], ['un ordinateur portable', 11.4, 5.0], ['un drone', 14.8, 2.2], ['une trottinette', 36, 7.8]].map(([nom, U, Q], k) => ({ nom, U, Q, k })),
  faire({ nom, U, Q, k }) {
    const E = U * Q, C = Q * 3600;
    return {
      enonce: `La batterie d’${nom} porte les indications ${c2(U)}${NB}V et ${c2(Q)}${NB}Ah. Trouvez la quantité d’électricité en C, puis l’énergie disponible en Wh.`,
      schema: tableau(['tension', 'capacité'], [`${c2(U)} V`, `${c2(Q)} Ah`]),
      lignes: [
        choix('ah', 'L’ampère-heure', 'L’ampère-heure est une unité de :', tourner(['quantité d’électricité', 'puissance', 'énergie'], k), 'quantité d’électricité', 'Un courant multiplié par une durée.'),
        nombre('q', 'En coulombs', { avant: `Q = ${c2(Q)} × 3600 =`, vrai: C, texte: ecrire(C, 2, 4), unite: 'C', aide: '1 Ah = 3600 C.' }),
        nombre('e', 'L’énergie', { avant: `Avec Q en Ah : E = U × Q = ${c2(U)} × ${c2(Q)} =`, vrai: E, texte: g(E), unite: 'Wh', aide: 'V × Ah = Wh.' }),
        choix('wh', 'Le wattheure', '1 Wh vaut :', tourner(['3600 J', '60 J', '1 J'], k + 1), '3600 J', '1 W pendant 3600 s.'),
      ],
    };
  },
};

const autonomie = {
  id: 'autonomie', court: 'Autonomie', titre: 'Intensité et durée de fonctionnement',
  // [capacité en mAh, intensité A en mA, intensité B en mA]
  cas: [[4000, 200, 800], [2500, 50, 500], [3000, 150, 600], [5000, 1000, 250], [800, 20, 160], [6000, 500, 1500], [1200, 100, 300]].map(([Q, a, b], k) => ({ Q, a, b, k })),
  faire({ Q, a, b, k }) {
    const ta = Q / a, tb = Q / b;
    return {
      enonce: `Une batterie de ${Q}${NB}mAh alimente un appareil qui demande ${a}${NB}mA en veille ou ${b}${NB}mA dans un autre mode. Trouvez les durées de fonctionnement en h, pour ${a}${NB}mA puis pour ${b}${NB}mA.`,
      schema: tableau(['mode', 'intensité'], ['premier', `${a} mA`], ['second', `${b} mA`]),
      lignes: [
        choix('relation', 'La relation', 'La durée de fonctionnement vaut :', tourner(['Δt = Q / I', 'Δt = Q × I', 'Δt = I / Q'], k), 'Δt = Q / I', 'Q = I × Δt.'),
        nombre('ta', 'Premier mode', { avant: `Δt = ${Q} / ${a} =`, vrai: ta, texte: c2(ta), unite: 'h', aide: 'Des mAh divisés par des mA donnent des heures.' }),
        nombre('tb', 'Second mode', { avant: `Δt = ${Q} / ${b} =`, vrai: tb, texte: c2(tb), unite: 'h', aide: 'Même formule.' }),
        choix('long', 'La conclusion', 'La batterie dure le plus longtemps avec un courant de :', tourner([`${a} mA`, `${b} mA`], k + 1), `${Math.min(a, b)} mA`, 'Plus l’intensité est faible, plus la durée est grande.'),
      ],
    };
  },
};

export const ELECTRIQUE_PCM = { id: 'tstl-pcm-energie-electrique', sur: 'TSTL · PCM · Énergie électrique', familles: [puissance, panneau, eclairement, joule, cable, batterie, autonomie] };

// ---------- énergie par les ondes ----------
const flux = {
  id: 'flux', court: 'P = E S', titre: 'Puissance lumineuse reçue',
  // [éclairement en W/m², longueur, largeur en m]
  cas: [[1000, 1.6, 1.0], [800, 0.50, 0.40], [600, 2.0, 1.0], [250, 0.10, 0.10], [950, 1.7, 1.1], [400, 3.0, 2.0], [120, 0.20, 0.30]].map(([E, L, l], k) => ({ E, L, l, k })),
  faire({ E, L, l, k }) {
    const S = L * l, P = E * S;
    return {
      enonce: `Un capteur rectangulaire de ${c2(L)}${NB}m sur ${c2(l)}${NB}m reçoit un éclairement énergétique de ${E}${NB}W/m². Trouvez sa surface en m², puis la puissance lumineuse reçue en W.`,
      schema: tableau(['E', 'longueur', 'largeur'], [`${E} W/m²`, `${c2(L)} m`, `${c2(l)} m`]),
      lignes: [
        nombre('s', 'La surface', { avant: `S = ${c2(L)} × ${c2(l)} =`, vrai: S, texte: c2(S), unite: 'm²', aide: 'Longueur fois largeur.' }),
        choix('relation', 'La relation', 'La puissance lumineuse reçue vaut :', tourner(['P_lum = E × S', 'P_lum = E / S', 'P_lum = S / E'], k), 'P_lum = E × S', 'E est une puissance par unité de surface.'),
        nombre('p', 'La puissance', { avant: `P_lum = ${E} × ${c2(S)} =`, vrai: P, texte: g(P), unite: 'W', aide: 'Remplacez.' }),
        choix('incline', 'L’orientation', 'La puissance reçue est maximale quand le capteur est :', tourner(['perpendiculaire aux rayons', 'parallèle aux rayons'], k + 1), 'perpendiculaire aux rayons', 'Il intercepte alors le plus de lumière.'),
      ],
    };
  },
};

const rdt = {
  id: 'rendement', court: 'Rendement', titre: 'Rendement d’un panneau',
  // [éclairement, surface, puissance électrique mesurée]
  cas: [[1000, 1.60, 320], [800, 0.50, 72], [600, 2.00, 216], [500, 0.20, 15], [900, 1.70, 306], [400, 6.00, 432], [700, 0.80, 98]].map(([E, S, Pe], k) => ({ E, S, Pe, k })),
  faire({ E, S, Pe, k }) {
    const Pl = E * S, eta = 100 * Pe / Pl, perte = Pl - Pe;
    return {
      enonce: `Un panneau de ${c2(S)}${NB}m² sous ${E}${NB}W/m² fournit ${Pe}${NB}W électriques. Trouvez la puissance lumineuse reçue en W, le rendement en %, puis la puissance perdue en W.`,
      schema: chaine(`lumière ${E} W/m²`, 'panneau', `${Pe} W`),
      lignes: [
        nombre('pl', 'La puissance reçue', { avant: `P_lum = ${E} × ${c2(S)} =`, vrai: Pl, texte: ecrire(Pl, 2, 4), unite: 'W', aide: 'P = E × S.' }),
        nombre('eta', 'Le rendement', { avant: `η = ${Pe} / ${v(Pl)} × 100 =`, vrai: eta, texte: c2(eta), unite: '%', aide: 'Utile sur reçu.' }),
        nombre('perte', 'Les pertes', { avant: `P_perdue = ${v(Pl)} − ${Pe} =`, vrai: perte, texte: ecrire(perte, 2, 4), unite: 'W', aide: 'Reçu moins utile.' }),
        choix('ou', 'Les pertes', 'La puissance non convertie est surtout :', tourner(['réfléchie ou dissipée en chaleur', 'stockée dans le panneau'], k), 'réfléchie ou dissipée en chaleur', 'Le panneau chauffe et réfléchit une partie de la lumière.'),
      ],
    };
  },
};

const dimension = {
  id: 'dimension', court: 'Surface', titre: 'Dimensionner un panneau',
  // [puissance voulue en W, rendement en %, éclairement en W/m²]
  cas: [[300, 20, 1000], [100, 16, 500], [3000, 18, 800], [50, 15, 600], [1500, 22, 750], [12, 10, 300], [6000, 20, 1000]].map(([P, eta, E], k) => ({ P, eta, E, k })),
  faire({ P, eta, E, k }) {
    const Pl = P / (eta / 100), S = Pl / E;
    return {
      enonce: `On veut ${P}${NB}W électriques avec des panneaux de rendement ${eta}${NB}% sous ${E}${NB}W/m². Trouvez la puissance lumineuse nécessaire en W, puis la surface en m².`,
      schema: chaine('lumière', `η = ${eta} %`, `${P} W`),
      lignes: [
        nombre('pl', 'La puissance lumineuse', { avant: `P_lum = ${P} / ${ecrire(eta / 100, 2, 2)} =`, vrai: Pl, texte: ecrire(Pl, 3, 4), unite: 'W', aide: 'Reçu = utile / rendement.' }),
        nombre('s', 'La surface', { avant: `S = ${v(Number(Pl.toPrecision(4)))} / ${E} =`, vrai: S, texte: g(S), unite: 'm²', aide: 'S = P_lum / E.' }),
        choix('moins', 'Si l’éclairement baisse', 'Pour la même puissance électrique, il faut alors :', tourner(['une plus grande surface', 'une plus petite surface', 'la même surface'], k), 'une plus grande surface', 'S = P_lum / E.'),
        choix('rdt', 'Un meilleur rendement', 'Avec un rendement plus élevé, la surface nécessaire :', tourner(['diminue', 'augmente'], k + 1), 'diminue', 'Il faut recevoir moins de lumière.'),
      ],
    };
  },
};

const source = {
  id: 'ponctuelle', court: 'Source', titre: 'Source ponctuelle et distance',
  // [flux émis en W, distance en m, facteur sur la distance]
  cas: [[10, 1.0, 2], [100, 2.0, 2], [5.0, 0.50, 3], [60, 3.0, 2], [2.0, 0.20, 5], [40, 1.5, 4], [20, 4.0, 3]].map(([F, d, n], k) => ({ F, d, n, k })),
  faire({ F, d, n, k }) {
    const E = arrondi(F / (4 * Math.PI * d * d)), E2 = E / (n * n);
    return {
      enonce: `Une source ponctuelle émet uniformément un flux Φ = ${c2(F)}${NB}W. Trouvez l’éclairement à d = ${c2(d)}${NB}m en W/m², puis à ${c2(n * d)}${NB}m en W/m².`,
      schema: tableau(['Φ', 'd₁', 'd₂'], [`${c2(F)} W`, `${c2(d)} m`, `${c2(n * d)} m`]),
      lignes: [
        choix('relation', 'La relation', 'À la distance d, l’éclairement vaut :', tourner(['E = Φ / (4 π d²)', 'E = Φ / (2 π d)', 'E = Φ × 4 π d²'], k), 'E = Φ / (4 π d²)', 'Le flux se répartit sur une sphère d’aire 4 π d².'),
        nombre('e1', 'Le premier éclairement', { avant: `E₁ = ${c2(F)} / (4 × π × ${c2(d)}²) =`, vrai: E, texte: g(E), unite: 'W/m²', aide: 'La distance au carré.' }),
        nombre('e2', 'Le second', { avant: `E₂ = ${g(E)} / ${n}² =`, vrai: E2, texte: g(E2), unite: 'W/m²', aide: `La distance est multipliée par ${n} : l’éclairement est divisé par ${n}².` }),
        choix('loi', 'La loi', 'Quand la distance double, l’éclairement est :', tourner(['divisé par 4', 'divisé par 2', 'inchangé'], k + 1), 'divisé par 4', 'Loi en 1/d².'),
      ],
    };
  },
};

const distance = {
  id: 'distance', court: 'À distance', titre: 'Panneau placé à distance d’une lampe',
  // [flux en W, distance en m, surface en cm², rendement en %]
  cas: [[20, 0.50, 100, 12], [40, 1.0, 200, 15], [10, 0.20, 50, 10], [100, 2.0, 500, 18], [15, 0.30, 80, 14], [60, 1.5, 300, 20], [25, 0.40, 120, 16]].map(([F, d, S, eta], k) => ({ F, d, S, eta, k })),
  faire({ F, d, S, eta, k }) {
    const E = arrondi(F / (4 * Math.PI * d * d)), Pl = arrondi(E * S / 1e4), Pe = Pl * eta / 100;
    return {
      enonce: `Un panneau de ${S}${NB}cm², de rendement ${eta}${NB}%, est placé face à une source ponctuelle de flux ${F}${NB}W, à ${c2(d)}${NB}m. Trouvez l’éclairement en W/m², la puissance lumineuse reçue en W, puis la puissance électrique en W.`,
      schema: chaine(`source ${F} W`, `à ${c2(d)} m`, `panneau ${S} cm²`),
      lignes: [
        nombre('e', 'L’éclairement', { avant: `E = ${F} / (4 × π × ${c2(d)}²) =`, vrai: E, texte: g(E), unite: 'W/m²', aide: 'E = Φ / (4 π d²).' }),
        nombre('pl', 'La puissance reçue', { avant: `P_lum = ${g(E)} × ${S} / 10 000 =`, vrai: Pl, texte: g(Pl), unite: 'W', aide: '1 m² = 10 000 cm².' }),
        nombre('pe', 'La puissance électrique', { avant: `P_él = ${g(Pl)} × ${eta} / 100 =`, vrai: Pe, texte: g(Pe), unite: 'W', aide: 'Rendement fois puissance reçue.' }),
        choix('loin', 'Plus loin', 'Si l’on éloigne le panneau, la puissance électrique :', tourner(['diminue', 'augmente', 'reste la même'], k), 'diminue', 'L’éclairement diminue comme 1/d².'),
      ],
    };
  },
};

const laser = {
  id: 'laser', court: 'Laser', titre: 'Faisceau laser et éclairement',
  // [puissance en mW, diamètre du faisceau en mm]
  cas: [[1.0, 2.0], [5.0, 3.0], [0.50, 1.0], [100, 4.0], [20, 1.5], [2.0, 5.0], [500, 6.0]].map(([P, D], k) => ({ P, D, k })),
  faire({ P, D, k }) {
    const S = arrondi(Math.PI * (D / 2) ** 2), E = P / S * 1000;
    return {
      enonce: `Un laser émet ${c2(P)}${NB}mW dans un faisceau de diamètre ${c2(D)}${NB}mm. Trouvez l’aire de la section du faisceau en mm², puis l’éclairement en W/m².`,
      schema: tableau(['puissance', 'diamètre'], [`${c2(P)} mW`, `${c2(D)} mm`]),
      lignes: [
        choix('prop', 'Les propriétés', 'Un faisceau laser est :', tourner(['monochromatique, directif et cohérent', 'polychromatique et diffusé dans toutes les directions'], k), 'monochromatique, directif et cohérent', 'Il concentre l’énergie sur une petite surface.'),
        nombre('s', 'La section', { avant: `S = π × (${c2(D)} / 2)² =`, vrai: S, texte: g(S), unite: 'mm²', aide: 'Aire d’un disque : π r².' }),
        nombre('e', 'L’éclairement', { avant: `E = ${c2(P)} / ${g(S)} × 1000 =`, vrai: E, texte: g(E), unite: 'W/m²', aide: '1 mW/mm² = 1000 W/m².' }),
        choix('danger', 'La sécurité', 'Un laser peu puissant peut être dangereux pour l’œil car :', tourner(['toute sa puissance se concentre sur une très petite surface', 'il émet des rayons gamma'], k + 1), 'toute sa puissance se concentre sur une très petite surface', 'Et l’œil le focalise encore sur la rétine.'),
      ],
    };
  },
};

const exposition = {
  id: 'exposition', court: 'Exposition', titre: 'Énergie reçue et durée maximale',
  // [éclairement en W/m², durée en s, énergie surfacique maximale en J/m²]
  cas: [[100, 60, 30000], [500, 10, 20000], [20, 600, 24000], [1000, 30, 45000], [50, 120, 9000], [250, 40, 15000], [10, 900, 12000]].map(([E, t, Hm], k) => ({ E, t, Hm, k })),
  faire({ E, t, Hm, k }) {
    const H = E * t, tm = Hm / E;
    return {
      enonce: `Une surface reçoit un éclairement de ${E}${NB}W/m² pendant ${t}${NB}s. La norme donnée dans cet exercice limite l’énergie reçue par m² à ${Hm.toLocaleString('fr-FR')}${NB}J/m². Trouvez l’énergie reçue par m² en J/m², puis la durée maximale d’exposition en s.`,
      schema: tableau(['E', 'durée', 'limite'], [`${E} W/m²`, `${t} s`, `${Hm.toLocaleString('fr-FR')} J/m²`]),
      lignes: [
        choix('relation', 'La relation', 'L’énergie reçue vaut :', tourner(['puissance reçue × durée', 'puissance reçue / durée', 'durée / puissance reçue'], k), 'puissance reçue × durée', 'E = P × Δt.'),
        nombre('h', 'L’énergie par m²', { avant: `H = ${E} × ${t} =`, vrai: H, texte: ecrire(H, 2, 5), unite: 'J/m²', aide: 'Pour 1 m², la puissance reçue est égale à l’éclairement.' }),
        nombre('tmax', 'La durée maximale', { avant: `t_max = ${Hm} / ${E} =`, vrai: tm, texte: ecrire(tm, 2, 4), unite: 's', aide: 'Limite divisée par l’éclairement.' }),
        choix('conclusion', 'La conclusion', 'L’exposition prévue est :', tourner(['sous la limite', 'au-dessus de la limite'], k + 1), H <= Hm ? 'sous la limite' : 'au-dessus de la limite', 'Comparez l’énergie reçue à la limite.'),
      ],
    };
  },
};

export const ONDES_PCM = { id: 'tstl-pcm-energie-ondes', sur: 'TSTL · PCM · Énergie par les ondes', familles: [flux, rdt, dimension, source, distance, laser, exposition] };
