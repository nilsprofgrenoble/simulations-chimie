// « L'aide qui s'efface » : TSTL, ondes (diffraction, interférences, réseau, Doppler, son). Capacités : sousThemes.ondes.js.
import { NB, ecrire, nombre, choix, arrondi } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const rad = d => d * Math.PI / 180;

const diffraction = {
  id: 'diffraction', court: 'Diffraction', titre: 'Mesurer la largeur d’une fente',
  // [λ en nm, distance fente-écran en m, largeur de la tache centrale en mm]
  cas: [[633, 2.0, 25], [532, 1.5, 20], [650, 2.5, 13], [405, 2.0, 16], [633, 1.8, 46], [532, 3.0, 11], [650, 1.2, 31]].map(([l, D, L], k) => ({ l, D, L, k })),
  faire({ l, D, L, k }) {
    const a = 2 * l * 1e-9 * D / (L * 1e-3) * 1e6, Ds = v(D.toFixed(1));
    return {
      enonce: `Un laser (λ = ${l}${NB}nm) éclaire une fente de largeur a. Sur un écran placé à D = ${Ds}${NB}m, la tache centrale a une largeur L = ${L}${NB}mm. Pour de petits angles, θ = λ / a et θ = L / (2 D). Trouvez a en µm.`,
      schema: { type: 'fente' },
      lignes: [
        choix('relation', 'La relation', 'La largeur de la fente vaut :', tourner(['a = 2 λ D / L', 'a = λ D / (2 L)', 'a = 2 L / (λ D)'], k), 'a = 2 λ D / L', 'On écrit λ / a = L / (2 D), puis on isole a.'),
        nombre('metres', 'La largeur de la tache en mètres', { avant: `L = ${L}${NB}mm =`, vrai: L / 1000, texte: v((L / 1000).toFixed(3)), unite: 'm', aide: '1 mm = 10⁻³ m.' }),
        nombre('largeur', 'La largeur de la fente', { avant: `a = 2 × ${l}×10⁻⁹ × ${Ds} / ${v((L / 1000).toFixed(3))} × 10⁶ =`, vrai: a, texte: ecrire(a, 2, 3), unite: 'µm', aide: 'Toutes les longueurs en mètres ; × 10⁶ pour des µm.' }),
        choix('effet', 'Une fente plus fine', 'Si l’on réduit la largeur de la fente, la tache centrale :', tourner(['s’élargit', 'se rétrécit', 'ne change pas'], k + 1), 's’élargit', 'L est inversement proportionnelle à a.'),
      ],
    };
  },
};

const interferences = {
  id: 'interferences', court: 'Interférences', titre: 'Les franges de Young',
  // [λ en nm, distance fentes-écran en m, écart entre les fentes en mm, retard en demi-longueurs d’onde]
  cas: [[633, 2.0, 0.50, 2], [532, 1.5, 0.20, 3], [650, 1.0, 0.25, 4], [405, 2.0, 0.30, 1], [633, 1.5, 0.40, 5], [532, 2.5, 0.50, 6], [650, 2.0, 0.20, 7]].map(([l, D, b, n], k) => ({ l, D, b, n, k })),
  faire({ l, D, b, n, k }) {
    const i = l * 1e-9 * D / (b * 1e-3) * 1000, Ds = v(D.toFixed(1)), bs = v(b.toFixed(2)), cons = n % 2 === 0;
    const retard = n % 2 === 0 ? `${n / 2} λ` : `${v(n / 2)} λ`;
    return {
      enonce: `Deux fentes distantes de b = ${bs}${NB}mm sont éclairées par un laser (λ = ${l}${NB}nm). L’écran est à D = ${Ds}${NB}m. L’interfrange vaut i = λ D / b. Trouvez i en mm, puis la nature de l’interférence en un point où le retard de marche vaut δ = ${retard}.`,
      schema: { type: 'franges', i },
      lignes: [
        nombre('interfrange', 'L’interfrange', { avant: `i = ${l}×10⁻⁹ × ${Ds} / (${bs}×10⁻³) × 1000 =`, vrai: i, texte: ecrire(i, 2, 3), unite: 'mm', aide: 'Longueurs en mètres ; × 1000 pour des mm.' }),
        choix('condition', 'La condition', 'L’interférence est constructive quand δ vaut :', tourner(['un nombre entier de λ', 'un nombre impair de λ / 2'], k), 'un nombre entier de λ', 'Les deux ondes arrivent alors en phase.'),
        choix('nature', 'En ce point', `Avec δ = ${retard}, l’interférence est :`, ['constructive : frange brillante', 'destructive : frange sombre'], cons ? 'constructive : frange brillante' : 'destructive : frange sombre', 'Comparez δ à un nombre entier de longueurs d’onde.'),
        choix('ecran', 'Si l’écran s’éloigne', 'Quand on augmente D, l’interfrange :', tourner(['augmente', 'diminue', 'ne change pas'], k + 2), 'augmente', 'i est proportionnel à D.'),
      ],
    };
  },
};
const reseau = {
  id: 'reseau', court: 'Réseau', titre: 'Mesurer une longueur d’onde avec un réseau',
  // [traits par millimètre, angle de la tache d’ordre 1 en °]
  cas: [[500, 18.4], [600, 19.0], [300, 11.2], [500, 15.4], [1000, 39.3], [600, 23.0], [300, 9.1]].map(([N, t], k) => ({ N, t, k })),
  faire({ N, t, k }) {
    const a = arrondi(1000 / N), l = a * Math.sin(rad(Number(t.toFixed(1)))) * 1000, as = ecrire(a, 3, 3), ts = v(t.toFixed(1));
    return {
      enonce: `Un réseau porte ${N} traits par millimètre. Éclairé sous incidence normale, il donne sa première tache (k = 1) à θ = ${ts}° de la tache centrale. On a sin θ = k λ / a. Trouvez le pas a en µm, puis λ en nm.`,
      schema: { type: 'reseau', t, support: 'réseau' },
      lignes: [
        nombre('pas', 'Le pas du réseau', { avant: `a = 1000 / ${N} =`, vrai: a, texte: as, unite: 'µm', aide: '1 mm = 1000 µm, partagés entre les traits.' }),
        choix('relation', 'La relation', 'Pour k = 1, la longueur d’onde vaut :', tourner(['λ = a × sin θ', 'λ = a / sin θ', 'λ = sin θ / a'], k), 'λ = a × sin θ', 'On isole λ.'),
        nombre('lambda', 'La longueur d’onde', { avant: `λ = ${as} × sin ${ts}° × 1000 =`, vrai: l, texte: ecrire(l, 3, 3), unite: 'nm', aide: 'Calculatrice en degrés ; × 1000 pour des nm.' }),
        choix('spectro', 'Dans un spectrophotomètre', 'Le réseau sert à :', tourner(['séparer les longueurs d’onde de la lumière', 'augmenter l’intensité de la lumière', 'polariser la lumière'], k + 1), 'séparer les longueurs d’onde de la lumière', 'L’angle de déviation dépend de λ.'),
      ],
    };
  },
};

const doppler = {
  id: 'doppler', court: 'Effet Doppler', titre: 'La vitesse d’une sirène',
  // [fréquence émise, fréquence reçue] en Hz
  cas: [[440, 466], [440, 420], [900, 956], [900, 860], [1000, 1040], [600, 570], [700, 750]].map(([fe, fr], k) => ({ fe, fr, k })),
  faire({ fe, fr, k }) {
    const df = Math.abs(fr - fe), vit = 340 * df / fe, app = fr > fe;
    return {
      enonce: `Un véhicule émet un son de fréquence f_e = ${fe}${NB}Hz. Un observateur immobile, placé sur sa trajectoire, reçoit f_r = ${fr}${NB}Hz. La vitesse du véhicule est petite devant celle du son, c = 340${NB}m/s, et δf = f_e × v / c. Trouvez δf en Hz, puis v en m/s.`,
      schema: { type: 'doppler', app },
      lignes: [
        choix('sens', 'Le sens du mouvement', 'Le véhicule :', ['se rapproche', 's’éloigne'], app ? 'se rapproche' : 's’éloigne', 'Le son reçu est plus aigu quand la source se rapproche.'),
        nombre('decalage', 'Le décalage', { avant: app ? `δf = f_r − f_e = ${fr} − ${fe} =` : `δf = f_e − f_r = ${fe} − ${fr} =`, vrai: df, texte: String(df), unite: 'Hz', aide: 'On prend la différence, comptée positivement.' }),
        choix('relation', 'La relation', 'La vitesse vaut :', tourner(['v = c × δf / f_e', 'v = c × f_e / δf', 'v = δf × f_e / c'], k), 'v = c × δf / f_e', 'On isole v dans δf = f_e × v / c.'),
        nombre('vitesse', 'La vitesse', { avant: `v = 340 × ${df} / ${fe} =`, vrai: vit, texte: ecrire(vit, 2, 3), unite: 'm/s', aide: 'Résultat en mètres par seconde.' }),
      ],
    };
  },
};

const son = {
  id: 'son', court: 'Niveau sonore', titre: 'Intensité et décibels',
  cas: [1.0e-6, 1.0e-4, 3.2e-5, 2.0e-7, 5.0e-3, 8.0e-9, 1.0e-2].map((I, k) => ({ I, k })),
  faire({ I, k }) {
    const L = 10 * Math.log10(I / 1e-12);
    return {
      enonce: `Une source sonore produit une intensité I = ${sci(I)}${NB}W/m². Le niveau sonore vaut L = 10 × log (I / I₀), avec I₀ = 1,0×10⁻¹²${NB}W/m². Trouvez L en dB.`,
      schema: { type: 'sources' },
      lignes: [
        nombre('niveau', 'Le niveau sonore', { avant: `L = 10 × log (${sci(I)} / 1,0×10⁻¹²) =`, vrai: L, texte: ecrire(L, 2, 3), unite: 'dB', aide: 'Calculez le rapport, puis son logarithme, puis × 10.' }),
        choix('deux', 'Deux sources identiques', 'Avec deux sources identiques, le niveau sonore :', tourner(['augmente d’environ 3 dB', 'double', 'augmente de 10 dB'], k), 'augmente d’environ 3 dB', 'Les intensités s’ajoutent : 10 × log 2 vaut environ 3.'),
        choix('distance', 'Si l’on s’éloigne', 'Loin d’une petite source, quand la distance double, l’intensité est :', tourner(['divisée par 4', 'divisée par 2', 'inchangée'], k + 1), 'divisée par 4', 'La puissance se répartit sur une sphère de surface 4 π d².'),
        choix('amplitude', 'L’amplitude', 'La puissance moyenne transportée par une onde est proportionnelle :', tourner(['au carré de l’amplitude', 'à l’amplitude', 'à la fréquence seule'], k + 2), 'au carré de l’amplitude', 'Doubler l’amplitude multiplie la puissance par 4.'),
      ],
    };
  },
};

const onde = {
  id: 'onde', court: 'Périodicités', titre: 'Période et longueur d’onde',
  cas: [[440, 340], [1000, 340], [250, 340], [2000, 1500], [500, 1500], [100, 340], [5000, 340]].map(([f, c], k) => ({ f, c, k })),
  faire({ f, c, k }) {
    const T = 1000 / f, l = c / f;
    return {
      enonce: `Une onde sinusoïdale de fréquence f = ${f}${NB}Hz se propage ${c > 1000 ? 'dans l’eau' : 'dans l’air'} à la célérité v = ${c}${NB}m/s. Trouvez sa période T en ms, puis sa longueur d’onde λ en m.`,
      schema: { type: 'periode' },
      lignes: [
        nombre('periode', 'La période', { avant: `T = 1 / f = 1 / ${f} × 1000 =`, vrai: T, texte: ecrire(T, 2, 3), unite: 'ms', aide: 'Résultat en secondes, puis × 1000.' }),
        choix('relation', 'La relation', 'La longueur d’onde vaut :', tourner(['λ = v / f', 'λ = v × f', 'λ = f / v'], k), 'λ = v / f', 'λ est la distance parcourue pendant une période : λ = v × T.'),
        nombre('lambda', 'La longueur d’onde', { avant: `λ = ${c} / ${f} =`, vrai: l, texte: ecrire(l, 2, 3), unite: 'm', aide: 'Célérité divisée par fréquence.' }),
        choix('spatiale', 'Deux périodicités', 'La longueur d’onde est :', tourner(['la période dans l’espace', 'la période dans le temps', 'la distance parcourue en une seconde'], k + 1), 'la période dans l’espace', 'T se lit sur un graphe en fonction du temps, λ sur une photographie de l’onde.'),
      ],
    };
  },
};

export const ONDES_TSTL = { id: 'tstl-ondes', sur: 'TSTL · Ondes', familles: [onde, diffraction, interferences, reseau, doppler, son] };
