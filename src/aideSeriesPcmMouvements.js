// « L'aide qui s'efface » : TSTL, PCM, mouvements. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner, sci } from './aideOutils.js';

const g = x => ecrire(x, 3, 3);
const neg = t => t.replace('-', '−');
const c2 = x => neg(ecrire(x, 2, 3));
const par = x => (x < 0 ? `(${c2(x)})` : c2(x));
const tableau = (colonnes, ...rangees) => ({ type: 'tableau', colonnes, rangees });
const G = 9.81;
const courbe = (f, T, n = 80) => Array.from({ length: n + 1 }, (_, i) => [(i / n) * T, f((i / n) * T)]);

const deriver = {
  id: 'deriver', court: 'Dériver', titre: 'De la position à l’accélération',
  // x(t) = a t² + b t ; instant
  cas: [[2, 3, 2], [1.5, 4, 3], [4, 1, 1], [0.5, 6, 4], [3, 2, 2], [2.5, 5, 3], [5, 1, 2]].map(([a, b, t], k) => ({ a, b, t, k })),
  faire({ a, b, t, k }) {
    const v = 2 * a * t + b;
    const terme = (co, x) => (co === '1' || co === '1,0' ? x : `${co} ${x}`), deux = ecrire(2 * a, 1, 3);
    return {
      enonce: `Un mobile a pour position x(t) = ${c2(a)} t² + ${terme(String(b), 't')}, avec x en m et t en s. Trouvez sa vitesse en m/s à t = ${t}${NB}s, puis son accélération en m/s².`,
      schema: { type: 'graphe', abscisse: 't (s)', ordonnee: 'x (m)', points: courbe(s => a * s * s + b * s, t * 1.4) },
      lignes: [
        choix('expression', 'La vitesse en fonction de t', 'En dérivant x(t) :', tourner([`v(t) = ${terme(deux, 't')} + ${b}`, `v(t) = ${terme(c2(a), 't')} + ${b}`, `v(t) = ${terme(deux, 't')}`], k), `v(t) = ${terme(deux, 't')} + ${b}`, 'La dérivée de t² est 2t, celle de t est 1.'),
        nombre('vitesse', 'La vitesse à cet instant', { avant: `v = ${ecrire(2 * a, 1, 3)} × ${t} + ${b} =`, vrai: v, texte: g(v), unite: 'm/s', aide: 'Remplacez t.' }),
        nombre('acceleration', 'L’accélération', { avant: `a = dv/dt = 2 × ${c2(a)} =`, vrai: 2 * a, texte: c2(2 * a), unite: 'm/s²', aide: 'On dérive la vitesse.' }),
        choix('nature', 'La nature du mouvement', 'Ce mouvement rectiligne est :', tourner(['uniformément accéléré', 'uniforme', 'ralenti'], k + 1), 'uniformément accéléré', 'L’accélération est constante, dans le sens de la vitesse.'),
      ],
    };
  },
};

const positions = {
  id: 'positions', court: 'Positions', titre: 'Vitesse et accélération d’après un tableau',
  // [position initiale, vitesse initiale, accélération, pas de temps]
  cas: [[0, 2, 4, 0.1], [0, 5, -2, 0.2], [1, 0, 9.8, 0.1], [0, 10, -5, 0.2], [2, 3, 2, 0.5], [0, 4, 6, 0.1], [0, 8, -4, 0.5]].map(([x0, v0, a, dt], k) => ({ x0, v0, a, dt, k })),
  faire({ x0, v0, a, dt, k }) {
    const x = [0, 1, 2, 3].map(i => Number((x0 + v0 * i * dt + a * (i * dt) ** 2 / 2).toFixed(3)));
    const v1 = (x[2] - x[0]) / (2 * dt), v2 = (x[3] - x[1]) / (2 * dt), acc = (v2 - v1) / dt;
    const f = y => ecrire(y, 1, 4);
    return {
      enonce: `On relève la position d’un mobile à intervalles réguliers (tableau). Trouvez la vitesse en m/s aux instants t₁ et t₂, puis l’accélération en m/s². On prend v(t₁) = (x₂ − x₀) / (t₂ − t₀).`,
      schema: tableau(['instant', 't₀', 't₁', 't₂', 't₃'], ['t (s)', ...[0, 1, 2, 3].map(i => ecrire(i * dt, 1, 2))], ['x (m)', ...x.map(f)]),
      lignes: [
        nombre('v1', 'La vitesse en t₁', { avant: `v₁ = (${f(x[2])} − ${f(x[0])}) / ${ecrire(2 * dt, 1, 2)} =`, vrai: v1, texte: neg(g(v1)), unite: 'm/s', aide: 'Distance parcourue entre t₀ et t₂ divisée par la durée.' }),
        nombre('v2', 'La vitesse en t₂', { avant: `v₂ = (${f(x[3])} − ${f(x[1])}) / ${ecrire(2 * dt, 1, 2)} =`, vrai: v2, texte: neg(g(v2)), unite: 'm/s', aide: 'Même méthode entre t₁ et t₃.' }),
        nombre('a', 'L’accélération', { avant: `a = (${neg(g(v2))} − ${neg(g(v1))}) / ${ecrire(dt, 1, 2)} =`, vrai: acc, texte: neg(c2(acc)), unite: 'm/s²', aide: 'Variation de vitesse divisée par la durée.' }),
        choix('sens', 'Le sens', 'Le vecteur accélération est :', tourner(['de même sens que la vitesse : mouvement accéléré', 'de sens opposé à la vitesse : mouvement ralenti'], k), a > 0 ? 'de même sens que la vitesse : mouvement accéléré' : 'de sens opposé à la vitesse : mouvement ralenti', 'Comparez les signes de v et de a.'),
      ],
    };
  },
};

const graphique = {
  id: 'graphique', court: 'x(t)', titre: 'Lire une vitesse sur un graphique',
  // x(t) = x0 + v t + c t² ; instant de la tangente
  cas: [[0, 2, 1, 2], [0, 8, -1, 2], [2, 1, 0.5, 4], [0, 12, -2, 1], [1, 3, 1.5, 2], [0, 6, -0.5, 4], [4, 2, 2, 1]].map(([x0, v, c, t], k) => ({ x0, v, c, t, k })),
  faire({ x0, v, c, t, k }) {
    const x = s => x0 + v * s + c * s * s, T = c < 0 ? Math.min(-v / (2 * c), 2 * t) : 2 * t, pente = v + 2 * c * t, xt = x(t), moy = (xt - x0) / t;
    const d = t / 2, p1 = [t - d, xt - pente * d], p2 = [t + d, xt + pente * d];
    return {
      enonce: `La courbe donne la position x en fonction de t. Entre 0 et ${t}${NB}s, x passe de ${c2(x0)}${NB}m à ${c2(xt)}${NB}m. La tangente à t = ${t}${NB}s (en pointillés) passe par les points (${c2(p1[0])}${NB}s ; ${c2(p1[1])}${NB}m) et (${c2(p2[0])}${NB}s ; ${c2(p2[1])}${NB}m). Trouvez la vitesse moyenne et la vitesse à t = ${t}${NB}s, en m/s.`,
      schema: { type: 'graphe', abscisse: 't (s)', ordonnee: 'x (m)', points: courbe(x, Math.max(T, p2[0])), droite: [p1, p2], marques: [[t, xt, `t = ${t} s`]] },
      lignes: [
        nombre('moyenne', 'La vitesse moyenne', { avant: `v_moy = (${c2(xt)} − ${c2(x0)}) / ${t} =`, vrai: moy, texte: c2(moy), unite: 'm/s', aide: 'Pente de la corde entre les deux points de la courbe.' }),
        choix('methode', 'La vitesse à un instant', 'La vitesse à l’instant t est égale :', tourner(['à la pente de la tangente à la courbe', 'à la valeur de x divisée par t', 'à l’aire sous la courbe'], k), 'à la pente de la tangente à la courbe', 'v = dx/dt.'),
        nombre('instant', 'La pente de la tangente', { avant: `v = (${par(p2[1])} − ${par(p1[1])}) / (${c2(p2[0])} − ${c2(p1[0])}) =`, vrai: pente, texte: c2(pente), unite: 'm/s', aide: 'Différence des ordonnées sur différence des abscisses.' }),
        choix('evolution', 'L’allure', 'Au cours du temps, la vitesse :', tourner(['augmente', 'diminue'], k + 1), c > 0 ? 'augmente' : 'diminue', 'Regardez comment la pente de la courbe évolue.'),
      ],
    };
  },
};

const champ = {
  id: 'champ', court: 'Champ E', titre: 'Champ et force entre deux armatures',
  // [tension en V, distance en cm, charge : signe, valeur en C]
  cas: [[500, 2, -1, 1.6e-19], [1000, 5, 1, 1.6e-19], [200, 1, -1, 1.6e-19], [3000, 10, 1, 3.2e-19], [120, 3, -1, 3.2e-19], [600, 4, 1, 1.6e-19], [900, 6, -1, 1.6e-19]].map(([U, d, s, q], k) => ({ U, d, s, q, k })),
  faire({ U, d, s, q, k }) {
    const E = U / (d / 100), F = q * E, nom = s < 0 ? 'négative' : 'positive';
    return {
      enonce: `Entre deux armatures planes distantes de ${d}${NB}cm règne une tension U = ${U}${NB}V. Une particule de charge ${nom}, de valeur absolue ${sci(q)}${NB}C, s’y trouve. Trouvez le champ E en V/m, puis la force F en N.`,
      schema: { type: 'armatures', u: `${U} V`, d: `${d} cm`, q: s < 0 ? '−' : '+' },
      lignes: [
        choix('sens', 'Le sens du champ', 'Le champ électrique est dirigé :', tourner(['de l’armature + vers l’armature −', 'de l’armature − vers l’armature +'], k), 'de l’armature + vers l’armature −', 'Il va vers les potentiels décroissants.'),
        nombre('champ', 'La valeur du champ', { avant: `E = U / d = ${U} / ${ecrire(d / 100, 1, 2)} =`, vrai: E, texte: ecrire(E, 2, 3), unite: 'V/m', aide: 'd en mètres.' }),
        choix('force', 'La valeur de la force', 'F = |q| × E vaut :', tourner([`${sci(F)} N`, `${sci(E / q)} N`, `${sci(F / 100)} N`], k + 1), `${sci(F)} N`, 'On multiplie la valeur de la charge par celle du champ.'),
        choix('direction', 'Le sens de la force', 'La particule est attirée vers :', tourner(['l’armature +', 'l’armature −'], k), s < 0 ? 'l’armature +' : 'l’armature −', 'F = q E : sens opposé à E pour une charge négative.'),
      ],
    };
  },
};

const newton = {
  id: 'newton', court: 'Newton', titre: 'Bilan des forces et deuxième loi',
  // [objet, masse kg, force de traction N, frottements N]
  cas: [['un chariot', 20, 80, 20], ['une luge', 30, 100, 40], ['une voiture', 1200, 3000, 600], ['une caisse', 50, 200, 200], ['un vélo et son cycliste', 80, 100, 20], ['un wagonnet', 400, 900, 300], ['un palet', 0.2, 1.0, 1.0]].map(([nom, m, F, f], k) => ({ nom, m, F, f, k })),
  faire({ nom, m, F, f, k }) {
    const R = F - f, a = R / m;
    return {
      enonce: `On étudie ${nom} de masse ${c2(m)}${NB}kg sur un sol horizontal, qui avance. La force motrice vaut ${c2(F)}${NB}N vers l’avant et les frottements ${c2(f)}${NB}N vers l’arrière. Trouvez la somme des forces en N, puis l’accélération en m/s².`,
      schema: tableau(['force', 'valeur', 'sens'], ['motrice', `${c2(F)} N`, 'vers l’avant'], ['frottements', `${c2(f)} N`, 'vers l’arrière']),
      lignes: [
        choix('verticales', 'Les forces verticales', 'Le poids et la réaction verticale du sol :', tourner(['se compensent', 's’ajoutent'], k), 'se compensent', 'Il n’y a pas de mouvement vertical.'),
        nombre('somme', 'La somme des forces', { avant: `ΣF = ${c2(F)} − ${c2(f)} =`, vrai: R, texte: c2(R), unite: 'N', aide: 'Les frottements s’opposent au mouvement.' }),
        nombre('a', 'L’accélération', { avant: `a = ΣF / m = ${c2(R)} / ${c2(m)} =`, vrai: a, texte: c2(a), unite: 'm/s²', aide: 'ΣF = m a.' }),
        choix('mouvement', 'Le mouvement', 'Le mouvement est alors :', tourner(['rectiligne uniforme (principe d’inertie)', 'rectiligne accéléré'], k + 1), R === 0 ? 'rectiligne uniforme (principe d’inertie)' : 'rectiligne accéléré', 'Somme nulle : vitesse constante.'),
      ],
    };
  },
};

const projectile = {
  id: 'projectile', court: 'Projectile', titre: 'Chute libre : sommet et portée',
  // [vitesse initiale m/s, angle en degrés]
  cas: [[20, 45], [15, 30], [25, 60], [10, 45], [30, 30], [12, 60], [18, 45]].map(([v0, al], k) => ({ v0, al, k })),
  faire({ v0, al, k }) {
    const r = al * Math.PI / 180, vx = v0 * Math.cos(r), vy = v0 * Math.sin(r), ts = vy / G, H = vy * vy / (2 * G), P = vx * 2 * ts;
    return {
      enonce: `On lance un projectile depuis le sol à ${v0}${NB}m/s, sous un angle de ${al}° avec l’horizontale. Frottements négligés, g = 9,81${NB}m/s². Trouvez l’instant du sommet en s, la hauteur maximale en m, puis la portée en m.`,
      schema: { type: 'graphe', abscisse: 'x (m)', ordonnee: 'z (m)', points: Array.from({ length: 81 }, (_, i) => { const x = (i / 80) * P; return [x, i === 80 ? 0 : x * Math.tan(r) - G * x * x / (2 * vx * vx)]; }), marques: [[P / 2, H, 'sommet']] },
      lignes: [
        choix('acceleration', 'L’accélération', 'En chute libre, l’accélération a pour coordonnées :', tourner(['aₓ = 0 et a_z = −g', 'aₓ = −g et a_z = 0', 'aₓ = 0 et a_z = 0'], k), 'aₓ = 0 et a_z = −g', 'Seul le poids agit.'),
        nombre('temps', 'L’instant du sommet', { avant: `t_s = ${v0} × sin ${al}° / 9,81 =`, vrai: ts, texte: g(ts), unite: 's', aide: 'Au sommet, v_z = v₀ sin α − g t = 0.' }),
        nombre('hauteur', 'La hauteur maximale', { avant: `H = (${v0} × sin ${al}°)² / (2 × 9,81) =`, vrai: H, texte: g(H), unite: 'm', aide: 'On remplace t par t_s dans z(t).' }),
        nombre('portee', 'La portée', { avant: `d = ${v0} × cos ${al}° × 2 × ${g(ts)} =`, vrai: P, texte: g(P), unite: 'm', aide: 'Le vol dure 2 t_s, et x = v₀ cos α × t.' }),
      ],
    };
  },
};

const limite = {
  id: 'limite', court: 'Vitesse limite', titre: 'Chute avec frottement visqueux',
  // [masse en kg, coefficient k en kg/s]
  cas: [[0.010, 0.050], [0.020, 0.040], [0.0050, 0.010], [0.10, 0.20], [80, 16], [0.050, 0.25], [0.0020, 0.016]].map(([m, k2], k) => ({ m, k2, k })),
  faire({ m, k2, k }) {
    const tau = m / k2, vl = G * tau, masse = ecrire(m, 2, 2);
    return {
      enonce: `Un objet de masse ${masse}${NB}kg tombe avec un frottement f = k v, où k = ${ecrire(k2, 2, 2)}${NB}kg/s. La poussée d’Archimède est négligée, g = 9,81${NB}m/s². Trouvez la vitesse limite en m/s, puis la constante de temps τ en s.`,
      schema: { type: 'graphe', abscisse: 't (s)', ordonnee: 'v (m/s)', points: courbe(t => vl * (1 - Math.exp(-t / tau)), 5 * tau), droite: [[0, vl], [5 * tau, vl]] },
      lignes: [
        choix('regime', 'Le régime permanent', 'Quand la vitesse limite est atteinte :', tourner(['le frottement compense le poids', 'le frottement est nul', 'le poids est nul'], k), 'le frottement compense le poids', 'Accélération nulle : ΣF = 0.'),
        nombre('vlim', 'La vitesse limite', { avant: `v_lim = m g / k = ${masse} × 9,81 / ${ecrire(k2, 2, 2)} =`, vrai: vl, texte: g(vl), unite: 'm/s', aide: 'À la vitesse limite, m g = k v.' }),
        nombre('tau', 'La constante de temps', { avant: `τ = m / k = ${masse} / ${ecrire(k2, 2, 2)} =`, vrai: tau, texte: c2(tau), unite: 's', aide: 'τ a la dimension d’un temps.' }),
        choix('masse', 'Si la masse augmente', 'Avec le même k, la vitesse limite :', tourner(['augmente', 'diminue', 'ne change pas'], k + 1), 'augmente', 'v_lim = m g / k.'),
      ],
    };
  },
};

const euler = {
  id: 'euler', court: 'Euler', titre: 'Équation différentielle et méthode d’Euler',
  // [constante A en m/s², τ en s, pas en s]
  cas: [[8.0, 0.50, 0.10], [6.0, 0.20, 0.050], [9.0, 1.0, 0.20], [7.5, 0.40, 0.10], [5.0, 0.25, 0.050], [8.5, 0.80, 0.20], [4.0, 0.10, 0.020]].map(([A, tau, dt], k) => ({ A, tau, dt, k })),
  faire({ A, tau, dt, k }) {
    const v1 = A * dt, v2 = v1 + (A - v1 / tau) * dt;
    return {
      enonce: `Une bille tombe dans un liquide (poids, poussée d’Archimède et frottement). Sa vitesse, nulle à t = 0, vérifie dv/dt = ${c2(A)} − v / ${c2(tau)} (unités SI). Avec la méthode d’Euler et un pas de ${c2(dt)}${NB}s, trouvez v₁ et v₂ en m/s, puis la vitesse limite en m/s.`,
      schema: tableau(['A (m/s²)', 'τ (s)', 'pas (s)'], [c2(A), c2(tau), c2(dt)]),
      lignes: [
        nombre('v1', 'Le premier pas', { avant: `v₁ = 0 + ${c2(A)} × ${c2(dt)} =`, vrai: v1, texte: ecrire(v1, 2, 4), unite: 'm/s', aide: 'v₁ = v₀ + (dv/dt)₀ × pas.' }),
        nombre('v2', 'Le deuxième pas', { avant: `v₂ = ${ecrire(v1, 2, 4)} + (${c2(A)} − ${ecrire(v1, 2, 4)} / ${c2(tau)}) × ${c2(dt)} =`, vrai: v2, texte: ecrire(v2, 3, 4), unite: 'm/s', aide: 'On recalcule la dérivée avec v₁.' }),
        nombre('limite', 'La vitesse limite', { avant: `v_lim = ${c2(A)} × ${c2(tau)} =`, vrai: A * tau, texte: c2(A * tau), unite: 'm/s', aide: 'En régime permanent, dv/dt = 0.' }),
        choix('pas', 'Le choix du pas', 'Pour une solution plus précise, on prend un pas :', tourner(['petit devant τ', 'grand devant τ'], k), 'petit devant τ', 'Plus le pas est petit, plus la courbe calculée suit la solution exacte.'),
      ],
    };
  },
};

export const MOUVEMENTS_PCM = { id: 'tstl-pcm-mouvements', sur: 'TSTL · PCM · Mouvements', familles: [deriver, positions, graphique, champ, newton, projectile, limite, euler] };
