// « L'aide qui s'efface » : TSTL (SPCL, systèmes et procédés), chaîne de mesure et filtrage. Capacités : sousThemes.tstl-signaux.js.
import { NB, n, ecrire, nombre, choix, arrondi } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = (x, d) => (d === undefined ? String(x) : x.toFixed(d)).replace('.', ',');
const chaine = (...blocs) => ({ type: 'chaine', blocs });

const milliers = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const capteur = {
  id: 'capteur', court: 'Capteur', titre: 'Lire un capteur de température',
  // [sensibilité en mV/°C, tension à 0 °C en mV, tension lue en mV]
  cas: [[10, 0, 235], [10, 500, 735], [20, 100, 620], [40, 0, 1500], [10, 500, 420], [25, 200, 825], [50, 0, 1850]].map(([S, U0, U], k) => ({ S, U0, U, k })),
  faire({ S, U0, U, k }) {
    const th = (U - U0) / S;
    return {
      enonce: `Un capteur de température délivre une tension U = S × θ + U₀, avec S = ${S}${NB}mV/°C et U₀ = ${U0}${NB}mV. On mesure U = ${U}${NB}mV. Trouvez la température θ en °C.`,
      schema: chaine('capteur', 'U', 'θ'),
      lignes: [
        choix('sensibilite', 'La sensibilité', 'La sensibilité S représente :', tourner(['la variation de tension pour 1 °C', 'la tension à 0 °C', 'le temps de réponse'], k), 'la variation de tension pour 1 °C', 'C’est la pente de la caractéristique.'),
        choix('isoler', 'Isoler la température', 'La température vaut :', tourner(['θ = (U − U₀) / S', 'θ = (U + U₀) / S', 'θ = S × (U − U₀)'], k + 1), 'θ = (U − U₀) / S', 'On retire la tension à 0 °C, puis on divise par la sensibilité.'),
        nombre('temperature', 'La température', { avant: `θ = (${U} − ${U0}) / ${S} =`, vrai: th, texte: v(th).replace('-', '−'), unite: '°C', aide: 'Tensions en mV et sensibilité en mV/°C.' }),
        choix('reponse', 'Le temps de réponse', 'Un capteur au temps de réponse trop long :', tourner(['suit mal les variations rapides', 'mesure toujours une valeur trop grande', 'ne délivre aucune tension'], k + 2), 'suit mal les variations rapides', 'Il lui faut un certain temps pour atteindre la valeur finale.'),
      ],
    };
  },
};

const pont = {
  id: 'pont', court: 'Pont diviseur', titre: 'Le conditionnement d’un capteur résistif',
  // [E en V, R₁ fixe en kΩ, résistance du capteur R en kΩ]
  cas: [[5.0, 10, 10], [5.0, 10, 15], [5.0, 4.7, 10], [9.0, 2.0, 1.0], [5.0, 1.0, 4.0], [12, 10, 2.0], [5.0, 22, 10]].map(([E, R1, R], k) => ({ E, R1, R, k })),
  faire({ E, R1, R, k }) {
    const U = E * R / (R1 + R), Es = v(E, E < 10 ? 1 : 0), a = v(R1), b = v(R);
    return {
      enonce: `Un capteur résistif R = ${b}${NB}kΩ est placé en série avec R₁ = ${a}${NB}kΩ sous une tension E = ${Es}${NB}V. On mesure la tension U aux bornes du capteur. Trouvez U en V.`,
      schema: chaine('E', 'R₁ et R', 'U'),
      lignes: [
        choix('relation', 'Le pont diviseur', 'La tension aux bornes du capteur vaut :', tourner(['U = E × R / (R₁ + R)', 'U = E × R₁ / (R₁ + R)', 'U = E × (R₁ + R) / R'], k), 'U = E × R / (R₁ + R)', 'La résistance aux bornes de laquelle on mesure est au numérateur.'),
        nombre('total', 'La résistance totale', { avant: `R₁ + R = ${a} + ${b} =`, vrai: R1 + R, texte: ecrire(R1 + R, 2, 3), unite: 'kΩ', aide: 'En série, les résistances s’ajoutent.' }),
        nombre('tension', 'La tension', { avant: `U = ${Es} × ${b} / ${ecrire(R1 + R, 2, 3)} =`, vrai: U, texte: ecrire(U, 2, 3), unite: 'V', aide: 'Les résistances dans la même unité.' }),
        choix('variation', 'Si R augmente', 'Quand la résistance du capteur augmente, la tension U :', tourner(['augmente', 'diminue', 'ne change pas'], k + 1), 'augmente', 'Le capteur prend une plus grande part de la tension E.'),
      ],
    };
  },
};

const can = {
  id: 'can', court: 'CAN', titre: 'Du volt au nombre',
  // [bits, pleine échelle en V, tension en V]
  cas: [[10, 5.0, 2.00], [8, 5.0, 3.20], [10, 3.3, 1.10], [12, 5.0, 0.75], [8, 3.3, 2.50], [10, 5.0, 4.00], [12, 3.3, 1.80]].map(([n, P, U], k) => ({ n, P, U, k })),
  faire({ n, P, U, k }) {
    const M = 2 ** n, q = P / M * 1000, N = Math.floor(U / (P / M) + 1e-9), Ps = v(P, 1), Us = v(U, 2), ms = String(M), qs = ecrire(q, 3, 3);
    return {
      enonce: `Un convertisseur analogique-numérique de ${n} bits a une plage de 0 à ${Ps}${NB}V. Son quantum est q = plage / 2ⁿ, et le nombre N est la partie entière de U / q. Trouvez q en mV, puis N pour U = ${Us}${NB}V (sans unité).`,
      schema: chaine('U', 'CAN', 'N'),
      lignes: [
        choix('valeurs', 'Le nombre de valeurs', `Avec ${n} bits, 2ⁿ vaut :`, tourner([ms, String(2 * n), String(M * 2)], k), ms, 'Chaque bit double le nombre de valeurs.'),
        nombre('quantum', 'Le quantum', { avant: `q = ${Ps} / ${ms} × 1000 =`, vrai: q, texte: qs, unite: 'mV', aide: 'En volts, puis × 1000 pour des millivolts.' }),
        nombre('nombre', 'Le nombre N', { avant: `N = partie entière de ${Us} × ${ms} / ${Ps} =`, vrai: N, texte: milliers(N), unite: 'sans unité', aide: 'On garde seulement la partie entière.' }),
        choix('bits', 'Avec plus de bits', 'Avec davantage de bits et la même plage, le quantum :', tourner(['diminue', 'augmente', 'ne change pas'], k + 1), 'diminue', 'La plage est découpée en davantage de pas.'),
      ],
    };
  },
};

const shannon = {
  id: 'shannon', court: 'Échantillonnage', titre: 'Choisir la fréquence d’échantillonnage',
  // [fréquence maximale du signal en Hz, bits]
  cas: [[20000, 16], [4000, 8], [100, 10], [1500, 12], [50, 10], [10000, 12], [3400, 8]].map(([f, n], k) => ({ f, n, k })),
  faire({ f, n, k }) {
    const fe = 2.5 * f, D = fe * n / 1000;
    return {
      enonce: `Un signal dont la fréquence la plus haute est f_max = ${milliers(f)}${NB}Hz est numérisé sur ${n} bits, avec une fréquence d’échantillonnage f_e = ${ecrire(fe, 2, 6)}${NB}Hz. Trouvez la fréquence minimale exigée par le critère de Shannon en Hz, puis le débit en kbit/s.`,
      schema: chaine('signal', 'f_e', 'fichier'),
      lignes: [
        nombre('minimum', 'Le critère de Shannon', { avant: `2 × f_max = 2 × ${milliers(f)} =`, vrai: 2 * f, texte: milliers(2 * f), unite: 'Hz', aide: 'Au moins deux échantillons par période de la fréquence la plus haute.' }),
        choix('respect', 'Le critère', `Avec f_e = ${ecrire(fe, 2, 6)} Hz, le critère est :`, tourner(['respecté', 'non respecté'], k), 'respecté', 'f_e dépasse 2 f_max.'),
        nombre('debit', 'Le débit', { avant: `D = ${n} × ${milliers(fe)} / 1000 =`, vrai: D, texte: ecrire(D, 3, 4), unite: 'kbit/s', aide: 'Bits par échantillon × échantillons par seconde.' }),
        choix('sinon', 'Si f_e était trop basse', 'Avec une fréquence d’échantillonnage trop basse, on obtient :', tourner(['un signal de fréquence fausse (repliement)', 'un signal plus précis', 'un débit plus grand'], k + 1), 'un signal de fréquence fausse (repliement)', 'Les points ne suffisent plus à reconstituer le signal.'),
      ],
    };
  },
};

const filtre = {
  id: 'filtre', court: 'Filtre', titre: 'La fréquence de coupure',
  // [type, amplification maximale]
  cas: [['passe-bas', 1.0], ['passe-haut', 1.0], ['passe-bas', 2.0], ['passe-haut', 5.0], ['passe-bas', 10], ['passe-haut', 4.0], ['passe-bas', 3.0]].map(([type, A], k) => ({ type, A, k })),
  faire({ type, A, k }) {
    const bas = type === 'passe-bas', seuil = A / Math.SQRT2, As = v(A, A < 10 ? 1 : 0), autre = bas ? 'passe-haut' : 'passe-bas';
    return {
      enonce: `On mesure le facteur d’amplification A = U_s / U_e d’un filtre : il vaut ${As} aux ${bas ? 'basses' : 'hautes'} fréquences et tend vers 0 aux ${bas ? 'hautes' : 'basses'} fréquences. Quelle valeur de A repère la fréquence de coupure (sans unité) ?`,
      schema: { type: 'gabarit', bas },
      lignes: [
        choix('nature', 'La nature du filtre', 'Ce filtre est un :', tourner([type, autre, 'passe-bande'], k), type, `Il laisse passer les ${bas ? 'basses' : 'hautes'} fréquences.`),
        choix('relation', 'La définition', 'À la fréquence de coupure :', tourner(['A = A_max / √2', 'A = A_max / 2', 'A = 0'], k + 1), 'A = A_max / √2', 'C’est la définition à −3 dB.'),
        nombre('seuil', 'La valeur', { avant: `A = ${As} / √(2) =`, vrai: seuil, texte: ecrire(seuil, 2, 3), unite: 'sans unité', aide: 'La racine de 2 vaut environ 1,41.' }),
        choix('bande', 'La bande passante', 'La bande passante regroupe les fréquences :', tourner(['pour lesquelles A est au moins égal à cette valeur', 'pour lesquelles A est nul', 'supérieures à la coupure, quel que soit le filtre'], k + 2), 'pour lesquelles A est au moins égal à cette valeur', 'Elle est bornée par la ou les fréquences de coupure.'),
      ],
    };
  },
};

const ampli = {
  id: 'ampli', court: 'Amplification', titre: 'Amplifier sans saturer',
  // [amplification A, tension d’entrée en V]
  cas: [[10, 0.20], [20, 0.35], [-5.0, 1.0], [50, 0.40], [-10, 0.80], [100, 0.030], [-20, 0.75]].map(([A, Ue], k) => ({ A, Ue, k })),
  faire({ A, Ue, k }) {
    const Us = A * Ue, sature = Math.abs(Us) > 12, ue = v(Ue, Ue < 0.1 ? 3 : 2), as = A < 0 ? `−${v(-A)}` : v(A), res = sature ? (A < 0 ? -12 : 12) : Us, rs = (res < 0 ? '−' : '') + ecrire(Math.abs(res), 2, 3);
    return {
      enonce: `Un amplificateur, alimenté de telle sorte que sa sortie reste entre −12 V et 12 V, a un facteur d’amplification A = ${as}. On applique U_e = ${ue}${NB}V. Trouvez la tension de sortie U_s en V.`,
      schema: chaine('U_e', 'amplificateur', 'U_s'),
      lignes: [
        choix('relation', 'La relation', 'Tant que le montage ne sature pas :', tourner(['U_s = A × U_e', 'U_s = U_e / A', 'U_s = U_e + A'], k), 'U_s = A × U_e', 'A est un facteur multiplicatif.'),
        nombre('theorie', 'Le produit', { avant: `A × U_e = ${as} × ${ue} =`, vrai: Us, texte: (Us < 0 ? '−' : '') + ecrire(Math.abs(Us), 2, 3), unite: 'V', aide: 'Attention au signe de A.' }),
        choix('saturation', 'Saturation ?', 'Le montage :', ['ne sature pas', 'sature'], sature ? 'sature' : 'ne sature pas', 'On compare le produit à la limite de 12 V.'),
        sature
          ? nombre('sortie', 'La tension de sortie', { avant: `U_s = limite (${A < 0 ? '−' : '+'}12 V) =`, vrai: res, texte: rs, unite: 'V', aide: 'Si le montage sature, la sortie reste à la limite, du même signe que le produit.' })
          : choix('double', 'Et si U_e doublait ?', 'La tension de sortie :', tourner(['doublerait', 'serait limitée par la saturation', 'ne changerait pas'], k + 1), Math.abs(2 * Us) > 12 ? 'serait limitée par la saturation' : 'doublerait', `On compare ${ecrire(Math.abs(2 * Us), 2, 3)} V à la limite de 12 V.`),
      ],
    };
  },
};

const signe = x => (x < 0 ? `− ${ecrire(-x, 2, 3)}` : `+ ${ecrire(x, 2, 3)}`);
const etalonnage = {
  id: 'etalonnage', court: 'Étalonnage', titre: 'Étalonner un capteur de niveau',
  // deux points de la droite d’étalonnage (h en cm, tension en V), puis la tension mesurée
  cas: [[5, '0,42', 25, '1,30', '1,05'], [5, '0,43', 30, '1,53', '0,98'], [10, '0,64', 25, '1,30', '1,16'], [5, '0,41', 20, '1,07', '0,85'], [10, '0,65', 30, '1,55', '1,00'], [5, '0,44', 25, '1,34', '1,10'], [10, '0,62', 20, '1,07', '0,95']],
  faire([h1, U1, h2, U2, Um]) {
    const V1 = n(U1), V2 = n(U2), Vm = n(Um), a = arrondi((h2 - h1) / (V2 - V1)), b = arrondi(h1 - a * V1), h = a * Vm + b, as = ecrire(a, 2, 3);
    return {
      enonce: `Un capteur de pression placé au fond d’une cuve délivre une tension V qui dépend de la hauteur d’eau h au-dessus de lui. Pour l’étalonner, on relève V = ${U1}${NB}V quand h = ${h1}${NB}cm, et V = ${U2}${NB}V à h = ${h2}${NB}cm. Ces deux points sont sur la droite d’étalonnage. Trouvez son coefficient directeur a en cm/V, son ordonnée à l’origine b en cm, puis la hauteur d’eau h en cm quand V = ${Um}${NB}V.`,
      schema: { type: 'tension', h1, V1, h2, V2, Vm, U1, U2, Um, resultat: `${ecrire(h, 3, 3)} cm` },
      lignes: [
        choix('modele', 'Le modèle', 'La tension est une fonction affine de la profondeur. La droite d’étalonnage s’écrit donc :', ['h = a × V + b', 'h = a × V', 'h = a / V'], 'h = a × V + b', 'Une fonction affine ne passe pas forcément par l’origine.'),
        nombre('a', 'Le coefficient directeur', { avant: `a = (${h2} − ${h1}) / (${U2} − ${U1}) =`, vrai: a, texte: as, unite: 'cm/V', aide: 'Écart des profondeurs divisé par l’écart des tensions.', pieges: [[(V2 - V1) / (h2 - h1), 'C’est l’inverse : h est en ordonnée.']] }),
        nombre('b', 'L’ordonnée à l’origine', { avant: `b = ${h1} − ${as} × ${U1} =`, vrai: b, texte: b < 0 ? `−${NB}${ecrire(-b, 2, 3)}` : ecrire(b, 2, 3), unite: 'cm', aide: 'Le premier point vérifie h = a × V + b.' }),
        nombre('h', 'La profondeur mesurée', { avant: `h = ${as} × ${Um} ${signe(b)} =`, vrai: h, texte: ecrire(h, 3, 3), unite: 'cm', aide: 'Remplacez V dans l’équation de la droite.' }),
      ],
    };
  },
};

export const SIGNAUX_TSTL = { id: 'tstl-signaux', sur: 'TSTL · Chaîne de mesure', familles: [capteur, etalonnage, pont, can, shannon, filtre, ampli] };
