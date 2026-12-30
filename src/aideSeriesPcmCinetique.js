// « L'aide qui s'efface » : TSTL, PCM, cinétique. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const g = x => ecrire(x, 3, 3);
const v = x => ecrire(x, 1, 4).replace(/\s/g, '');
const tableau = (colonnes, ...rangees) => ({ type: 'tableau', colonnes, rangees });

const loi = {
  id: 'loi', court: 'Loi de vitesse', titre: 'Ordre et unité de k',
  // [ordre, concentration en mmol/L, k]
  cas: [[0, 50, 0.20], [1, 50, 0.010], [1, 200, 0.050], [0, 80, 0.50], [1, 40, 0.20], [0, 100, 0.040], [1, 10, 0.0030]].map(([o, c, kk], k) => ({ o, c, kk, k })),
  faire({ o, c, kk, k }) {
    const vit = o ? kk * c : kk, unit = o ? 's⁻¹' : 'mmol·L⁻¹·s⁻¹';
    return {
      enonce: `La disparition d’un réactif A suit une loi de vitesse d’ordre ${o}, avec k = ${ecrire(kk, 2, 2)} ${unit}. Trouvez la vitesse de disparition v quand [A] = ${c}${NB}mmol/L, en mmol·L⁻¹·s⁻¹.`,
      schema: tableau(['ordre', 'k', '[A]'], [String(o), `${ecrire(kk, 2, 2)} ${unit}`, `${c} mmol/L`]),
      lignes: [
        choix('loi', 'La loi', `Pour un ordre ${o}, on écrit :`, tourner(['v = k', 'v = k × [A]', 'v = k × [A]²'], k), o ? 'v = k × [A]' : 'v = k', 'L’ordre est l’exposant de [A] dans la loi de vitesse.'),
        nombre('vitesse', 'La vitesse', { avant: o ? `v = ${ecrire(kk, 2, 2)} × ${c} =` : `v = k = ${ecrire(kk, 2, 2)} =`, vrai: vit, texte: ecrire(vit, 2, 3), unite: 'mmol·L⁻¹·s⁻¹', aide: 'La vitesse est en mmol·L⁻¹·s⁻¹.' }),
        choix('unite', 'L’unité de k', 'Pour cet ordre, k s’exprime en :', tourner(['mmol·L⁻¹·s⁻¹', 's⁻¹', 'L·mmol⁻¹·s⁻¹'], k + 1), unit, 'k × [A] puissance ordre doit avoir l’unité d’une vitesse.'),
        choix('double', 'Si [A] double', 'La vitesse de disparition est alors :', tourner(['multipliée par 2', 'inchangée', 'multipliée par 4'], k), o ? 'multipliée par 2' : 'inchangée', 'Ordre 0 : la vitesse ne dépend pas de [A]. Ordre 1 : elle lui est proportionnelle.'),
      ],
    };
  },
};

const zero = {
  id: 'ordre0', court: 'Ordre 0', titre: 'Évolution d’ordre 0',
  // [[A]0 en mmol/L, k en mmol·L⁻¹·s⁻¹, instant en s]
  cas: [[100, 0.50, 60], [80, 0.20, 100], [50, 0.10, 200], [200, 1.5, 40], [60, 0.050, 400], [120, 0.40, 150], [40, 0.25, 80]].map(([a, kk, t], k) => ({ a, kk, t, k })),
  faire({ a, kk, t, k }) {
    const reste = a - kk * t, fin = a / kk;
    return {
      enonce: `Une réaction d’ordre 0 : [A] = [A]₀ − k t, avec [A]₀ = ${a}${NB}mmol/L et k = ${ecrire(kk, 2, 2)}${NB}mmol·L⁻¹·s⁻¹. Trouvez [A] en mmol/L à t = ${t}${NB}s, puis en s la durée pour consommer tout A.`,
      schema: tableau(['[A]₀', 'k', 't'], [`${a} mmol/L`, `${ecrire(kk, 2, 2)} mmol·L⁻¹·s⁻¹`, `${t} s`]),
      lignes: [
        choix('derivee', 'D’où vient la loi', 'Avec v = − d[A]/dt = k, la concentration :', tourner(['diminue de façon affine avec le temps', 'diminue de façon exponentielle', 'reste constante'], k), 'diminue de façon affine avec le temps', 'Dérivée constante : la fonction est affine.'),
        nombre('reste', 'La concentration restante', { avant: `[A] = ${a} − ${ecrire(kk, 2, 2)} × ${t} =`, vrai: reste, texte: g(reste), unite: 'mmol/L', aide: 'Remplacez k et t.' }),
        nombre('fin', 'La durée totale', { avant: `t = [A]₀ / k = ${a} / ${ecrire(kk, 2, 2)} =`, vrai: fin, texte: g(fin), unite: 's', aide: 'On cherche t tel que [A] = 0.' }),
        choix('graphe', 'La courbe', 'Le graphe de [A] en fonction de t est :', tourner(['une droite de coefficient directeur −k', 'une droite de coefficient directeur k', 'une courbe qui tend vers 0 sans l’atteindre'], k + 1), 'une droite de coefficient directeur −k', 'Ordonnée à l’origine [A]₀, pente −k.'),
      ],
    };
  },
};

const un = {
  id: 'ordre1', court: 'Ordre 1', titre: 'Évolution d’ordre 1',
  // [[A]0 en mmol/L, k en s⁻¹, instant en s]
  cas: [[100, 0.020, 50], [50, 0.010, 100], [200, 0.050, 30], [80, 0.0040, 250], [40, 0.10, 10], [120, 0.030, 60], [60, 0.0080, 200]].map(([a, kk, t], k) => ({ a, kk, t, k })),
  faire({ a, kk, t, k }) {
    const e = Math.exp(-kk * t), reste = a * e;
    return {
      enonce: `Une réaction d’ordre 1 : [A] = [A]₀ × exp(−k t), avec [A]₀ = ${a}${NB}mmol/L et k = ${ecrire(kk, 2, 2)}${NB}s⁻¹. Trouvez le produit k t (sans unité), puis [A] en mmol/L à t = ${t}${NB}s.`,
      schema: tableau(['[A]₀', 'k', 't'], [`${a} mmol/L`, `${ecrire(kk, 2, 2)} s⁻¹`, `${t} s`]),
      lignes: [
        nombre('kt', 'Le produit k t', { avant: `k t = ${ecrire(kk, 2, 2)} × ${t} =`, vrai: kk * t, texte: ecrire(kk * t, 2, 3), unite: '', aide: 'Des s⁻¹ fois des secondes : sans unité.' }),
        nombre('reste', 'La concentration restante', { avant: `[A] = ${a} × exp(−${ecrire(kk * t, 2, 3)}) =`, vrai: reste, texte: g(reste), unite: 'mmol/L', aide: 'Touche exponentielle de la calculatrice.' }),
        choix('part', 'La part consommée', 'À cet instant, la proportion de A consommée est d’environ :', tourner([`${Math.round(100 * (1 - e))} %`, `${Math.round(100 * e)} %`], k), `${Math.round(100 * (1 - e))} %`, '1 − [A] / [A]₀.'),
        choix('graphe', 'La linéarisation', 'La droite s’obtient en traçant :', tourner(['ln [A] en fonction de t', '[A] en fonction de t', '1 / t en fonction de [A]'], k + 1), 'ln [A] en fonction de t', 'ln [A] = ln [A]₀ − k t.'),
      ],
    };
  },
};

const suivi = {
  id: 'suivi', court: 'Suivi', titre: 'Trouver l’ordre et k d’après des mesures',
  // [ordre, [A]0 en mmol/L, k (ordre 0 : mmol·L⁻¹·s⁻¹ ; ordre 1 : s⁻¹), pas de temps en s]
  cas: [[0, 100, 0.20, 100], [1, 80, 0.0070, 100], [0, 60, 0.50, 20], [1, 100, 0.023, 30], [1, 64, 0.035, 20], [0, 90, 0.10, 200], [1, 50, 0.0046, 150]].map(([o, a, kk, p], k) => ({ o, a, kk, p, k })),
  faire({ o, a, kk, p, k }) {
    const C = [0, 1, 2, 3].map(i => Number((o ? a * Math.exp(-kk * i * p) : a - kk * i * p).toPrecision(3)));
    const d = C[0] - C[1], r = C[1] / C[0], trouve = o ? Math.log(C[0] / C[1]) / p : d / p;
    return {
      enonce: `On suit la concentration d’un réactif A au cours du temps (tableau). Trouvez de combien diminue [A], en mmol/L, entre les deux premières mesures, puis la constante de vitesse (en mmol·L⁻¹·s⁻¹ à l’ordre 0, en s⁻¹ à l’ordre 1).`,
      schema: tableau(['t (s)', '0', String(p), String(2 * p), String(3 * p)], ['[A] (mmol/L)', ...C.map(x => ecrire(x, 3, 3))]),
      lignes: [
        nombre('delta', 'La première diminution', { avant: `diminution de [A] = ${v(C[0])} − ${v(C[1])} =`, vrai: d, texte: g(d), unite: 'mmol/L', aide: 'Différence des deux premières concentrations.' }),
        choix('ordre', 'L’ordre', 'Les intervalles de temps étant égaux, les mesures montrent que :', tourner(['les diminutions sont égales : ordre 0', 'les rapports successifs sont égaux : ordre 1'], k), o ? 'les rapports successifs sont égaux : ordre 1' : 'les diminutions sont égales : ordre 0', 'Calculez les différences, puis les rapports, entre mesures successives.'),
        nombre('k', 'La constante', o
          ? { avant: `k = ln(${v(C[0])} / ${v(C[1])}) / ${p} =`, vrai: trouve, texte: ecrire(trouve, 3, 3), unite: 's⁻¹', aide: `ln [A] = ln [A]₀ − k t. Ici le rapport vaut ${ecrire(r, 2, 3)}.` }
          : { avant: `k = ${g(d).replace(/\s/g, '')} / ${p} =`, vrai: trouve, texte: ecrire(trouve, 3, 3), unite: 'mmol·L⁻¹·s⁻¹', aide: 'À l’ordre 0, k est la diminution par seconde.' }),
        choix('unite', 'L’unité de k', 'Cette constante s’exprime en :', tourner(['s⁻¹', 'mmol·L⁻¹·s⁻¹'], k + 1), o ? 's⁻¹' : 'mmol·L⁻¹·s⁻¹', 'L’unité dépend de l’ordre.'),
      ],
    };
  },
};

const demi = {
  id: 'demi', court: 't½', titre: 'Temps de demi-réaction',
  cas: [[0, 100, 0.50], [1, 100, 0.020], [1, 50, 0.010], [0, 60, 0.20], [1, 200, 0.0050], [0, 80, 0.10], [1, 40, 0.14]].map(([o, a, kk], k) => ({ o, a, kk, k })),
  faire({ o, a, kk, k }) {
    const t = o ? Math.LN2 / kk : a / (2 * kk);
    return {
      enonce: `Une réaction d’ordre ${o} a pour constante k = ${ecrire(kk, 2, 2)} ${o ? 's⁻¹' : 'mmol·L⁻¹·s⁻¹'}, avec [A]₀ = ${a}${NB}mmol/L. Trouvez la concentration restante en mmol/L à t½, puis t½ en s.`,
      schema: tableau(['ordre', '[A]₀', 'k'], [String(o), `${a} mmol/L`, `${ecrire(kk, 2, 2)} ${o ? 's⁻¹' : 'mmol·L⁻¹·s⁻¹'}`]),
      lignes: [
        nombre('moitie', 'La concentration à t½', { avant: `[A] = ${a} / 2 =`, vrai: a / 2, texte: ecrire(a / 2, 1, 3), unite: 'mmol/L', aide: 'À t½, la moitié de A a disparu.' }),
        choix('formule', 'La formule', `Pour un ordre ${o} :`, tourner(['t½ = [A]₀ / (2 k)', 't½ = ln 2 / k'], k), o ? 't½ = ln 2 / k' : 't½ = [A]₀ / (2 k)', o ? 'On résout exp(−k t) = 1/2.' : 'On résout [A]₀ − k t = [A]₀ / 2.'),
        nombre('t', 'Le temps de demi-réaction', { avant: o ? `t½ = ln 2 / ${ecrire(kk, 2, 2)} =` : `t½ = ${a} / (2 × ${ecrire(kk, 2, 2)}) =`, vrai: t, texte: g(t), unite: 's', aide: 'Remplacez dans la formule.' }),
        choix('double', 'Si [A]₀ double', 't½ est alors :', tourner(['inchangé', 'multiplié par 2', 'divisé par 2'], k + 1), o ? 'inchangé' : 'multiplié par 2', 'À l’ordre 1, t½ ne dépend pas de [A]₀ ; à l’ordre 0, il lui est proportionnel.'),
      ],
    };
  },
};

export const CINETIQUE_PCM = { id: 'tstl-pcm-cinetique', sur: 'TSTL · PCM · Cinétique', familles: [loi, zero, un, suivi, demi] };
