// « L'aide qui s'efface » : TSTL (SPCL, ondes), transmission de l'information. Capacités : sousThemes.tstl-b.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const lien = (a, b) => ({ type: 'liaison', a, b });
const EXPO = '⁰¹²³⁴⁵⁶⁷⁸⁹', exp = n => String(n).split('').map(c => EXPO[c]).join('');
const milliers = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB);

const attenuation = {
  id: 'attenuation', court: 'Décibels', titre: 'Atténuation d’une liaison',
  cas: [['10', '1,0', '2,0'], ['100', '1,0', '5,0'], ['20', '0,20', '40'], ['50', '0,50', '10'], ['200', '2,0', '25'], ['8,0', '4,0', '3,0'], ['100', '0,10', '60']].map(([pe, ps, l], k) => ({ pe, ps, l, k })),
  faire({ pe, ps, l, k }) {
    const [Pe, Ps, L] = [pe, ps, l].map(x => Number(x.replace(',', '.'))), A = 10 * Math.log10(Pe / Ps), al = A / L;
    return {
      enonce: `On injecte une puissance P_e = ${pe}${NB}mW dans une fibre de longueur L = ${l}${NB}km et on récupère P_s = ${ps}${NB}mW. Trouvez l’atténuation en dB, puis l’atténuation linéique en dB/km.`,
      schema: lien(`P_e = ${pe} mW`, `P_s = ${ps} mW`),
      lignes: [
        choix('formule', 'La formule', 'L’atténuation s’écrit :', tourner(['A = 10 × log (P_e / P_s)', 'A = 10 × log (P_s / P_e)', 'A = P_e / P_s'], k), 'A = 10 × log (P_e / P_s)', 'La puissance d’entrée au numérateur donne une atténuation positive.'),
        nombre('attenuation', 'L’atténuation', { avant: `A = 10 × log (${pe} / ${ps}) =`, vrai: A, texte: ecrire(A, 2, 3), unite: 'dB', aide: 'Calculez le rapport, puis son logarithme, puis × 10.', pieges: [[20 * Math.log10(Pe / Ps), 'Pour des puissances, on multiplie par 10, pas par 20.']] }),
        nombre('lineique', 'L’atténuation linéique', { avant: `α = A / L = ${ecrire(A, 3, 3)} / ${l} =`, vrai: al, texte: ecrire(al, 2, 3), unite: 'dB/km', aide: 'On divise par la longueur en km.' }),
        choix('addition', 'Deux tronçons', 'Pour deux fibres à la suite, les atténuations en dB :', tourner(['s’ajoutent', 'se multiplient', 'se soustraient'], k + 1), 's’ajoutent', 'Le logarithme transforme un produit en somme.'),
      ],
    };
  },
};

const debit = {
  id: 'debit', court: 'Débit', titre: 'Bits, débit et durée',
  cas: [[8, 1000, 10], [16, 44100, 60], [8, 8000, 30], [12, 2000, 100], [24, 96000, 5], [10, 500, 20], [16, 22050, 120]].map(([n, fe, t], k) => ({ n, fe, t, k })),
  faire({ n, fe, t, k }) {
    const D = n * fe / 1000, N = D * 1000 * t / 8 / 1000;
    return {
      enonce: `Un signal est échantillonné à la fréquence f_e = ${milliers(fe)}${NB}Hz, et chaque échantillon est codé sur ${n} bits. Trouvez le débit D en kbit/s, puis la taille d’un enregistrement de ${t}${NB}s en ko (1 octet = 8 bits ; 1 ko = 1000 octets).`,
      schema: lien('numériseur', 'fichier'),
      lignes: [
        choix('niveaux', 'Les niveaux', `Avec ${n} bits, on distingue :`, tourner([`2${exp(n)} niveaux`, `${2 * n} niveaux`, `${n}² niveaux`], k), `2${exp(n)} niveaux`, 'Chaque bit double le nombre de valeurs.'),
        nombre('debit', 'Le débit', { avant: `D = n × f_e = ${n} × ${milliers(fe)} / 1000 =`, vrai: D, texte: ecrire(D, 3, 4), unite: 'kbit/s', aide: 'Bits par échantillon × échantillons par seconde.' }),
        nombre('taille', 'La taille', { avant: `taille = D × t / 8 = ${ecrire(D, 3, 4)} × ${t} / 8 =`, vrai: N, texte: ecrire(N, 3, 3), unite: 'ko', aide: 'Des kbit divisés par 8 donnent des ko.', pieges: [[N * 8, 'On a des bits : divisez par 8 pour des octets.']] }),
        choix('numerique', 'Le signal numérique', 'Un signal numérique a l’avantage :', tourner(['de pouvoir être régénéré malgré le bruit', 'de ne jamais s’atténuer', 'de se propager plus vite'], k + 1), 'de pouvoir être régénéré malgré le bruit', 'Avec un seuil, on retrouve les 0 et les 1 tant que le bruit reste assez faible.'),
      ],
    };
  },
};

const retard = {
  id: 'retard', court: 'Retard', titre: 'La durée d’un trajet',
  cas: [[100, 2.0e8], [50, 2.0e8], [2000, 2.0e8], [500, 2.3e8], [10, 2.0e8], [1500, 2.0e8], [250, 2.3e8]].map(([L, c], k) => ({ L, c, k })),
  faire({ L, c, k }) {
    const t = L / c * 1e6;
    return {
      enonce: `Une impulsion parcourt un câble de ${L}${NB}m à la célérité v = ${sci(c)}${NB}m/s. Trouvez le retard τ en µs.`,
      schema: lien('émission', 'réception'),
      lignes: [
        choix('relation', 'La relation', 'Le retard vaut :', tourner(['τ = L / v', 'τ = v / L', 'τ = L × v'], k), 'τ = L / v', 'Une durée est une distance divisée par une vitesse.'),
        nombre('retard', 'Le calcul', { avant: `τ = ${L} / ${sci(c)} × 10⁶ =`, vrai: t, texte: ecrire(t, 2, 3), unite: 'µs', aide: 'Résultat en secondes, puis × 10⁶.' }),
        choix('mesure', 'En sens inverse', 'Si l’on connaît L et τ, on peut trouver :', tourner(['la célérité dans le câble', 'la puissance injectée', 'la résistance du câble'], k + 1), 'la célérité dans le câble', 'v = L / τ.'),
        choix('limite', 'Propagation', 'Dans un câble ou une fibre, la propagation est :', tourner(['guidée', 'libre', 'instantanée'], k + 2), 'guidée', 'La propagation libre s’étale dans l’espace et s’affaiblit par divergence.'),
      ],
    };
  },
};

const fibre = {
  id: 'fibre', court: 'Fibre optique', titre: 'Guider la lumière',
  cas: [[1.50, 1.46], [1.48, 1.46], [1.52, 1.45], [1.62, 1.52], [1.49, 1.40], [1.47, 1.45], [1.55, 1.50]].map(([nc, ng], k) => ({ nc, ng, k })),
  faire({ nc, ng, k }) {
    const ON = Math.sqrt(nc * nc - ng * ng), th = Math.asin(ON) * 180 / Math.PI;
    return {
      enonce: `Une fibre optique à saut d’indice, placée dans l’air, a un cœur d’indice n₁ = ${v(nc.toFixed(2))} et une gaine d’indice n₂ = ${v(ng.toFixed(2))}. Trouvez son ouverture numérique (sans unité), puis l’angle d’acceptance θ en °.`,
      schema: { type: 'refraction', n1: nc, n2: ng, i1: 85 },
      lignes: [
        choix('guidage', 'Le guidage', 'La lumière est guidée grâce à :', tourner(['la réflexion totale entre le cœur et la gaine', 'un miroir métallique', 'la diffraction'], k), 'la réflexion totale entre le cœur et la gaine', 'Il faut que l’indice du cœur soit plus grand que celui de la gaine.'),
        choix('formule', 'L’ouverture numérique', 'Elle s’écrit :', tourner(['ON = √(n₁² − n₂²)', 'ON = n₁ − n₂', 'ON = n₂ / n₁'], k + 1), 'ON = √(n₁² − n₂²)', 'n₁ est l’indice du cœur, n₂ celui de la gaine.'),
        nombre('on', 'Sa valeur', { avant: `ON = √(${v(nc.toFixed(2))}² − ${v(ng.toFixed(2))}²) =`, vrai: ON, texte: ecrire(ON, 3, 3), unite: 'sans unité', aide: 'Calculez les deux carrés avant la racine.' }),
        nombre('angle', 'L’angle d’acceptance', { avant: `θ = arcsin(${ecrire(ON, 3, 3)}) =`, vrai: th, texte: ecrire(th, 3, 3), unite: '°', aide: 'Calculatrice en degrés.' }),
      ],
    };
  },
};

const selectivite = {
  id: 'selectivite', court: 'Sélectivité', titre: 'Choisir une station',
  // f₀ en MHz, bande passante Δf et écart avec la station voisine en kHz
  cas: [['100,0', 200, 400], ['94,0', 150, 300], ['89,5', 250, 100], ['104,0', 200, 600], ['98,2', 300, 100], ['106,5', 150, 400], ['91,4', 400, 100]].map(([f, df, ecart], k) => ({ f, df, ecart, k })),
  faire({ f, df, ecart, k }) {
    const f0 = Number(f.replace(',', '.')) * 1000, Q = f0 / df, hors = ecart > df / 2;
    const oui = 'est en dehors : elle est affaiblie', non = 'est dedans : on l’entend aussi';
    return {
      enonce: `Le filtre passe-bande d’un récepteur est accordé sur une station à f₀ = ${f}${NB}MHz. Sa bande passante, centrée sur f₀, a une largeur Δf = ${df}${NB}kHz. Une autre station émet à ${ecart}${NB}kHz de la première. Trouvez le facteur de qualité Q du filtre (sans unité).`,
      schema: { type: 'selectivite', f0, df, ecart },
      lignes: [
        choix('relation', 'La relation', 'Le facteur de qualité vaut :', tourner(['Q = f₀ / Δf', 'Q = Δf / f₀', 'Q = f₀ × Δf'], k), 'Q = f₀ / Δf', 'Plus la bande est étroite devant f₀, plus Q est grand.'),
        nombre('frequence', 'La même unité', { avant: `f₀ = ${f}${NB}MHz =`, vrai: f0, texte: milliers(f0), unite: 'kHz', aide: '1 MHz = 1000 kHz.' }),
        nombre('qualite', 'Le facteur de qualité', { avant: `Q = f₀ / Δf = ${milliers(f0)} / ${df} =`, vrai: Q, texte: ecrire(Q, 3, 3), unite: 'sans unité', aide: 'Les deux fréquences dans la même unité.', pieges: [[Number(f.replace(',', '.')) / df, 'f₀ et Δf n’ont pas la même unité.']] }),
        choix('voisine', 'La station voisine', `La bande passante va de f₀ − ${v(df / 2)} kHz à f₀ + ${v(df / 2)} kHz. La station voisine :`, tourner([hors ? oui : non, hors ? non : oui], k), hors ? oui : non, 'On compare son écart à la moitié de la bande passante.'),
      ],
    };
  },
};

const elargissement = {
  id: 'elargissement', court: 'Élargissement', titre: 'Fibre optique et débit maximal',
  // élargissement par kilomètre (ns/km) et longueur (km)
  cas: [[50, 2.0], [40, 0.50], [20, 5.0], [50, 0.20], [30, 1.0], [2, 25], [10, 4.0]].map(([e, L], k) => ({ e, L, k })),
  faire({ e, L, k }) {
    const dt = e * L, D = 1000 / dt, l = v(L < 10 ? L.toFixed(L < 1 ? 2 : 1) : L);
    return {
      enonce: `Dans une fibre, une impulsion s’élargit de ${e}${NB}ns par kilomètre parcouru. La fibre mesure ${l}${NB}km. On admet que la durée d’un bit doit rester au moins égale à l’élargissement Δt. Trouvez Δt en ns, puis le débit maximal en Mbit/s.`,
      schema: lien('impulsion brève', 'impulsion élargie'),
      lignes: [
        choix('cause', 'La cause', 'Dans une fibre à saut d’indice, une impulsion s’élargit surtout parce que :', tourner(['les rayons suivent des trajets de longueurs différentes', 'la lumière ralentit de plus en plus', 'la gaine absorbe le début de l’impulsion'], k), 'les rayons suivent des trajets de longueurs différentes', 'Des trajets plus ou moins inclinés n’arrivent pas en même temps.'),
        nombre('duree', 'L’élargissement', { avant: `Δt = ${e} × ${l} =`, vrai: dt, texte: ecrire(dt, 2, 3), unite: 'ns', aide: 'Élargissement par kilomètre × longueur en km.' }),
        nombre('debit', 'Le débit maximal', { avant: `D = 1 / Δt = 1 / (${ecrire(dt, 2, 3)}×10⁻⁹ × 10⁶) =`, vrai: D, texte: ecrire(D, 2, 3), unite: 'Mbit/s', aide: '1 bit toutes les Δt secondes ; 1 Mbit/s = 10⁶ bit/s.' }),
        choix('longueur', 'Si la fibre est plus longue', 'Avec une fibre deux fois plus longue, le débit maximal est :', tourner(['divisé par deux', 'inchangé', 'multiplié par deux'], k + 1), 'divisé par deux', 'Δt est proportionnel à la longueur.'),
      ],
    };
  },
};

export const TRANSMISSION_TSTL = { id: 'tstl-ondes-transmission', sur: 'TSTL · Transmission', familles: [attenuation, debit, retard, selectivite, fibre, elargissement] };
