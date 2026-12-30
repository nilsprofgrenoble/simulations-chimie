// « L'aide qui s'efface » : TSTL (SPCL, ondes), rayonnement. Capacités : sousThemes.tstl-b.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const spectre = (l, texte) => ({ type: 'spectre', l, texte });

const wien = {
  id: 'wien', court: 'Loi de Wien', titre: 'Température et couleur',
  cas: [[500, 'le Soleil'], [9350, 'le corps humain'], [290, 'une étoile bleue'], [1000, 'une lampe à incandescence'], [700, 'une étoile orangée'], [2000, 'des braises'], [350, 'une étoile chaude']].map(([l, obj], k) => ({ l, obj, k })),
  faire({ l, obj, k }) {
    const T = 2.9e-3 / (l * 1e-9), t = ecrire(T, 3, 3);
    const dom = l < 400 ? 'ultraviolet' : l <= 800 ? 'visible' : 'infrarouge';
    return {
      enonce: `Le spectre ${obj.startsWith('le ') ? 'du ' + obj.slice(3) : obj.startsWith('des ') ? 'de ' + obj.slice(4) : 'd’' + obj} est maximal à λ_max = ${l >= 2000 || l === 9350 ? `${Math.floor(l / 1000)}${NB}${String(l % 1000).padStart(3, '0')}` : l}${NB}nm (λ_max × T = 2,9×10⁻³${NB}m·K). Trouvez sa température en K.`,
      schema: spectre(l),
      lignes: [
        choix('domaine', 'Le domaine', 'Ce maximum se situe dans le domaine :', tourner(['ultraviolet', 'visible', 'infrarouge'], k), dom, 'Le visible va d’environ 400 à 800 nm.'),
        choix('loi', 'La loi', 'La température vaut :', tourner(['T = 2,9×10⁻³ / λ_max', 'T = 2,9×10⁻³ × λ_max', 'T = λ_max / 2,9×10⁻³'], k + 1), 'T = 2,9×10⁻³ / λ_max', 'λ_max et T varient en sens inverse.'),
        nombre('temperature', 'La température', { avant: `T = 2,9×10⁻³ / ${sci(l * 1e-9)} =`, vrai: T, texte: t, unite: 'K', aide: 'λ_max en mètres.', pieges: [[T / 1e9, 'La longueur d’onde doit être en mètres.']] }),
        choix('effet', 'Si la température augmente', 'Quand un corps chauffe, λ_max :', tourner(['diminue', 'augmente', 'ne change pas'], k + 2), 'diminue', 'Il devient d’abord rouge, puis blanc, puis bleuté.'),
      ],
    };
  },
};

const stefan = {
  id: 'stefan', court: 'Loi de Stefan', titre: 'La puissance rayonnée',
  cas: [2, 3, 2, 4, 1.5, 3, 2].map((f, i) => ({ f, T: [300, 400, 1000, 500, 2000, 1500, 3000][i], k: i })),
  faire({ f, T, k }) {
    const M = 5.67e-8 * T ** 4;
    return {
      enonce: `Un corps assimilé à un corps noir est à T = ${T}${NB}K. Trouvez la puissance rayonnée par mètre carré en W/m² (M = σ × T⁴, σ = 5,67×10⁻⁸${NB}W·m⁻²·K⁻⁴), puis prévoyez ce qui arrive si sa température est multipliée par ${v(f)}.`,
      schema: spectre(Number((2.9e-3 / T * 1e9).toPrecision(3))),
      lignes: [
        choix('loi', 'La loi', 'D’après la loi de Stefan, M est proportionnelle à :', tourner(['T⁴', 'T', 'T²'], k), 'T⁴', 'La température agit très fortement.'),
        nombre('puissance', 'La puissance par m²', { avant: `M = 5,67×10⁻⁸ × ${T}⁴ =`, vrai: M, texte: ecrire(M, 3, 3), unite: 'W/m²', aide: 'Calculez d’abord T⁴.', pieges: [[5.67e-8 * T, 'La température est à la puissance 4.']] }),
        choix('facteur', 'Si T augmente', `Si T est multipliée par ${v(f)}, M est multipliée par :`, tourner([v(Math.round(f ** 4 * 100) / 100), v(f), v(Math.round(f ** 2 * 100) / 100)], k + 1), v(Math.round(f ** 4 * 100) / 100), `${v(f)} à la puissance 4.`),
        choix('couleur', 'La couleur', 'Et le maximum du spectre se déplace vers :', ['les courtes longueurs d’onde', 'les grandes longueurs d’onde'], 'les courtes longueurs d’onde', 'La loi de Wien : λ_max diminue quand T augmente.'),
      ],
    };
  },
};

const photon = {
  id: 'photon', court: 'Photon, ionisation', titre: 'Fréquence, photon, danger',
  cas: [['rayons X', 1.0e18, true, 'nm', 1e9], ['ondes radio FM', 1.0e8, false, 'm', 1], ['rayons gamma', 3.0e20, true, 'pm', 1e12], ['lumière verte', 5.5e14, false, 'nm', 1e9], ['micro-ondes', 2.45e9, false, 'cm', 100], ['ultraviolet extrême', 3.0e16, true, 'nm', 1e9], ['infrarouge', 3.0e13, false, 'µm', 1e6]].map(([nom, f, ion, u, m], k) => ({ nom, f, ion, u, m, k })),
  faire({ nom, f, ion, u, m, k }) {
    const l = 3.0e8 / f, x = l * m;
    return {
      enonce: `Une onde (${nom}) a une fréquence de ${sci(f)}${NB}Hz (c = 3,0×10⁸${NB}m/s). Trouvez sa longueur d’onde en ${u}.`,
      schema: spectre(l * 1e9, `${nom} : ${sci(f)} Hz`),
      lignes: [
        choix('relation', 'La relation', 'La longueur d’onde vaut :', tourner(['λ = c / f', 'λ = c × f', 'λ = f / c'], k), 'λ = c / f', 'Plus la fréquence est grande, plus λ est petite.'),
        nombre('lambda', 'La longueur d’onde', { avant: `λ = 3,0×10⁸ / ${sci(f)}${{ 1: '', 100: ' × 100', 1000000: ' × 10⁶', 1000000000: ' × 10⁹', 1000000000000: ' × 10¹²' }[m]} =`, vrai: x, texte: ecrire(x, 3, 3), unite: u, aide: m === 1 ? 'Divisez la célérité par la fréquence.' : `Divisez la célérité par la fréquence, puis convertissez les mètres en ${u}.` }),
        choix('energie', 'Le photon', 'L’énergie d’un photon, E = h × f, augmente quand :', tourner(['la fréquence augmente', 'la longueur d’onde augmente', 'la puissance de la source augmente'], k + 1), 'la fréquence augmente', 'E ne dépend que de la fréquence.'),
        choix('ionisant', 'Ionisant ?', `Ce rayonnement (${nom}) est :`, ['ionisant', 'non ionisant'], ion ? 'ionisant' : 'non ionisant', 'Les rayonnements très énergétiques (X, gamma, ultraviolet extrême) arrachent des électrons.'),
      ],
    };
  },
};

const milieu = {
  id: 'milieu', court: 'Indice', titre: 'La lumière dans un milieu',
  cas: [['l’eau', 1.33, 600], ['le verre', 1.50, 450], ['le diamant', 2.42, 589], ['la silice', 1.46, 850], ['le plexiglas', 1.49, 632], ['l’eau', 1.33, 400], ['le verre', 1.50, 700]].map(([nom, n, l], k) => ({ nom, n, l, k })),
  faire({ nom, n, l, k }) {
    const vit = 3.0e8 / n, lm = l / n;
    return {
      enonce: `Une lumière de longueur d’onde ${l}${NB}nm dans le vide entre dans ${nom} (n = ${v(n.toFixed(2))}). Trouvez la longueur d’onde dans ce milieu en nm.`,
      schema: spectre(l),
      lignes: [
        choix('celerite', 'La célérité', 'Dans le milieu, la célérité vaut :', tourner(['v = c / n', 'v = c × n', 'v = n / c'], k), 'v = c / n', `Soit ici ${sci(vit)} m/s : plus lente que dans le vide.`),
        choix('frequence', 'La fréquence', 'En entrant dans le milieu, la fréquence :', tourner(['ne change pas', 'diminue', 'augmente'], k + 1), 'ne change pas', 'La fréquence est imposée par la source.'),
        nombre('lambda', 'La longueur d’onde', { avant: `λ_milieu = ${l} / ${v(n.toFixed(2))} =`, vrai: lm, texte: ecrire(lm, 3, 3), unite: 'nm', aide: 'λ_milieu = v / f = λ_vide / n.', pieges: [[l * n, 'La longueur d’onde raccourcit dans le milieu.']] }),
        choix('couleur', 'La couleur', 'La couleur perçue, liée à la fréquence :', ['ne change pas', 'change'], 'ne change pas', 'La fréquence est la même.'),
      ],
    };
  },
};

const eclairage = {
  id: 'eclairage', court: 'Éclairage', titre: 'Efficacité d’une lampe',
  cas: [['LED', 9, 806, 3000], ['halogène', 53, 850, 2800], ['fluocompacte', 20, 1200, 2700], ['LED', 6, 470, 2700], ['à incandescence', 60, 710, 2700], ['LED', 12, 1100, 6500], ['halogène', 35, 500, 3000]].map(([nom, P, F, Tc], k) => ({ nom, P, F, Tc, k })),
  faire({ nom, P, F, Tc, k }) {
    const e = F / P;
    return {
      enonce: `Une lampe ${nom} consomme ${P}${NB}W, émet ${F}${NB}lm et a une température de couleur de ${Tc}${NB}K. Trouvez son efficacité lumineuse en lm/W.`,
      schema: spectre(555, 'œil : sensibilité maximale vers 555 nm'),
      lignes: [
        choix('flux', 'Le flux lumineux', 'Le flux lumineux, en lumens, tient compte :', tourner(['de la sensibilité de l’œil', 'seulement de la puissance électrique', 'de la température de la pièce'], k), 'de la sensibilité de l’œil', 'Les watts mesurent l’énergie, les lumens ce que l’œil perçoit.'),
        choix('formule', 'L’efficacité', 'L’efficacité lumineuse vaut :', tourner(['flux (lm) / puissance (W)', 'puissance (W) / flux (lm)', 'flux (lm) × puissance (W)'], k + 1), 'flux (lm) / puissance (W)', 'Elle s’exprime en lm/W.'),
        nombre('efficacite', 'Le calcul', { avant: `η = ${F} / ${P} =`, vrai: e, texte: ecrire(e, 2, 3), unite: 'lm/W', aide: 'Plus elle est grande, mieux la lampe éclaire pour la même énergie.', pieges: [[P / F, 'Le rapport est à l’envers.']] }),
        choix('couleur', 'La couleur', `Avec ${Tc} K, la lumière paraît :`, ['chaude (jaunâtre)', 'froide (bleutée)'], Tc < 4500 ? 'chaude (jaunâtre)' : 'froide (bleutée)', 'Température de couleur basse : lumière chaude ; élevée : lumière froide.'),
      ],
    };
  },
};

export const RAYONNEMENT_TSTL = { id: 'tstl-ondes-rayonnement', sur: 'TSTL · Rayonnement', familles: [wien, stefan, photon, milieu, eclairage] };
