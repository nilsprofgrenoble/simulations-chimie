// « L'aide qui s'efface » : TSTL, PCM, énergie (bilans) et énergie mécanique. Capacités : sousThemes.tstl-a.js.
import { NB, ecrire, nombre, choix, arrondi } from './aideModele.js';
import { tourner } from './aideOutils.js';

const g = x => ecrire(x, 3, 3);
const c2 = x => ecrire(x, 2, 3);
const v = x => ecrire(x, 1, 6).replace(/\s/g, '');
const tableau = (colonnes, ...rangees) => ({ type: 'tableau', colonnes, rangees });
const chaine = (...blocs) => ({ type: 'chaine', blocs });
const G = 9.81;

const rendement = {
  id: 'rendement', court: 'Rendement', titre: 'Bilan d’énergie et rendement',
  // [convertisseur, énergie reçue en J, énergie utile en J, forme reçue, forme utile]
  cas: [['un moteur électrique', 500, 400, 'électrique', 'mécanique'], ['une lampe à DEL', 1000, 350, 'électrique', 'lumineuse'], ['un panneau photovoltaïque', 800, 144, 'lumineuse', 'électrique'], ['une chaudière à gaz', 2000, 1800, 'chimique', 'thermique'], ['une éolienne', 5000, 2000, 'mécanique', 'électrique'], ['un alternateur', 1500, 1425, 'mécanique', 'électrique'], ['un moteur à essence', 3000, 900, 'chimique', 'mécanique']]
    .map(([nom, Er, Eu, fr, fu], k) => ({ nom, Er, Eu, fr, fu, k })),
  faire({ nom, Er, Eu, fr, fu, k }) {
    const perdu = Er - Eu, eta = 100 * Eu / Er;
    return {
      enonce: `En une durée donnée, ${nom} reçoit ${Er}${NB}J sous forme ${fr} et fournit ${Eu}${NB}J sous forme ${fu} utile. Trouvez l’énergie dissipée en J, puis le rendement en %.`,
      schema: chaine(`énergie ${fr}`, 'convertisseur', `énergie ${fu}`),
      lignes: [
        choix('conservation', 'La conservation', 'L’énergie reçue est égale à :', tourner(['l’énergie utile + l’énergie dissipée', 'l’énergie utile', 'l’énergie utile − l’énergie dissipée'], k), 'l’énergie utile + l’énergie dissipée', 'L’énergie ne se crée pas et ne disparaît pas.'),
        nombre('perte', 'L’énergie dissipée', { avant: `E_diss = ${Er} − ${Eu} =`, vrai: perdu, texte: String(perdu), unite: 'J', aide: 'Différence entre reçu et utile.' }),
        nombre('rendement', 'Le rendement', { avant: `η = ${Eu} / ${Er} × 100 =`, vrai: eta, texte: c2(eta), unite: '%', aide: 'Utile sur reçu.' }),
        choix('forme', 'Où part le reste', 'L’énergie dissipée est surtout transférée à l’environnement sous forme :', tourner(['thermique', 'chimique', 'nucléaire'], k + 1), 'thermique', 'Échauffement des pièces et de l’air.'),
      ],
    };
  },
};

const fournir = {
  id: 'serie', court: 'En série', titre: 'Convertisseurs en série',
  // [énergie utile en kJ, rendements en %]
  cas: [[900, 90, 80], [360, 95, 40], [1200, 80, 75], [500, 50, 90], [2400, 85, 96], [720, 60, 90], [150, 25, 80]].map(([Eu, a, b], k) => ({ Eu, a, b, k })),
  faire({ Eu, a, b, k }) {
    const inter = arrondi(Eu / (b / 100), 4), recu = inter / (a / 100), tot = a * b / 100;
    return {
      enonce: `Deux convertisseurs sont placés en série : le premier a un rendement de ${a}${NB}%, le second de ${b}${NB}%. On veut ${Eu}${NB}kJ d’énergie utile à la sortie. Trouvez l’énergie à l’entrée du second en kJ, puis celle à l’entrée du premier en kJ.`,
      schema: chaine('entrée', `η₁ = ${a} %`, `η₂ = ${b} %`),
      lignes: [
        nombre('inter', 'L’entrée du second', { avant: `E₂ = ${Eu} / ${ecrire(b / 100, 2, 2)} =`, vrai: inter, texte: ecrire(inter, 3, 4), unite: 'kJ', aide: 'Énergie reçue = énergie utile / rendement.' }),
        nombre('recu', 'L’entrée du premier', { avant: `E₁ = ${ecrire(inter, 3, 4)} / ${ecrire(a / 100, 2, 2)} =`, vrai: recu, texte: g(recu), unite: 'kJ', aide: 'La sortie du premier est l’entrée du second.' }),
        nombre('global', 'Le rendement global', { avant: `η = ${ecrire(a / 100, 2, 2)} × ${ecrire(b / 100, 2, 2)} × 100 =`, vrai: tot, texte: c2(tot), unite: '%', aide: 'On multiplie les rendements.' }),
        choix('compare', 'La comparaison', 'Le rendement de l’ensemble est :', tourner(['plus petit que chacun des deux rendements', 'égal à la moyenne des deux', 'plus grand que les deux'], k), 'plus petit que chacun des deux rendements', 'Chaque étape perd de l’énergie.'),
      ],
    };
  },
};

const bilan = {
  id: 'bilan', court: 'Signes', titre: 'Algébriser les transferts',
  // [système, travail reçu en J (signé), transfert thermique reçu (signé)]
  cas: [['un gaz dans un piston', 300, -100], ['un gaz qu’on chauffe et qui se détend', -200, 500], ['un moteur', -800, 1000], ['un réfrigérant', 0, -450], ['une eau chauffée par une résistance', 0, 600], ['un gaz comprimé très vite', 250, 0], ['une boisson qui refroidit', 0, -150]]
    .map(([nom, W, Q], k) => ({ nom, W, Q, k })),
  faire({ nom, W, Q, k }) {
    const dU = W + Q, m = x => String(x).replace('-', '−'), s = x => (x > 0 ? 'positif' : x < 0 ? 'négatif' : 'nul'), p = x => (x < 0 ? `(${m(x)})` : m(x));
    const mot = x => (x > 0 ? `reçoit ${x} J` : x < 0 ? `cède ${-x} J` : 'n’échange rien');
    return {
      enonce: `Le système étudié est ${nom}. Pendant la transformation, il ${mot(W)} par travail et ${mot(Q)} par transfert thermique. Trouvez la variation de son énergie interne ΔU en J.`,
      schema: tableau(['transfert', 'travail W', 'chaleur Q'], ['système', mot(W), mot(Q)]),
      lignes: [
        choix('convention', 'La convention', 'Une énergie reçue par le système est comptée :', tourner(['positivement', 'négativement'], k), 'positivement', 'Reçue : +. Cédée : −.'),
        choix('w', 'Le signe de W', 'Le travail W est ici :', tourner(['positif', 'négatif', 'nul'], k + 1), s(W), 'Regardez si le système reçoit ou cède.'),
        choix('q', 'Le signe de Q', 'Le transfert thermique Q est ici :', tourner(['positif', 'négatif', 'nul'], k + 2), s(Q), 'Regardez si le système reçoit ou cède.'),
        nombre('du', 'La variation d’énergie', { avant: `ΔU = W + Q = ${p(W)} + ${p(Q)} =`, vrai: dU, texte: m(dU), unite: 'J', aide: 'Additionnez avec les signes.' }),
      ],
    };
  },
};

const formes = {
  id: 'formes', court: 'Formes', titre: 'Énergie cinétique, potentielle, interne',
  // [mobile, masse en kg, vitesse en m/s, altitude en m]
  cas: [['un skieur', 70, 20, 50], ['une voiture', 1200, 25, 10], ['un drone', 1.5, 10, 40], ['un cycliste', 80, 12, 30], ['un wagonnet', 400, 5, 20], ['une balle', 0.2, 30, 5], ['un avion léger', 900, 60, 200]].map(([nom, m, vi, z], k) => ({ nom, m, vi, z, k })),
  faire({ nom, m, vi, z, k }) {
    const Ec = m * vi * vi / 2, Ep = m * G * z, E = Ec + Ep;
    return {
      enonce: `On étudie ${nom} de masse ${c2(m)}${NB}kg, à la vitesse ${vi}${NB}m/s et à l’altitude ${z}${NB}m (g = 9,81${NB}m/s², origine au sol). Trouvez E_c, puis E_pp, puis leur somme, en J.`,
      schema: tableau(['m', 'v', 'z'], [`${c2(m)} kg`, `${vi} m/s`, `${z} m`]),
      lignes: [
        nombre('ec', 'L’énergie cinétique', { avant: `E_c = 0,5 × ${c2(m)} × ${vi}² =`, vrai: Ec, texte: ecrire(Ec, 2, 4), unite: 'J', aide: 'E_c = ½ m v².' }),
        nombre('ep', 'L’énergie potentielle', { avant: `E_pp = ${c2(m)} × 9,81 × ${z} =`, vrai: Ep, texte: ecrire(Ep, 3, 4), unite: 'J', aide: 'E_pp = m g z.' }),
        nombre('em', 'La somme', { avant: `E_m = ${ecrire(Ec, 1, 4)} + ${ecrire(Ep, 1, 4)} =`, vrai: E, texte: ecrire(E, 3, 4), unite: 'J', aide: 'Énergie mécanique : E_c + E_pp.' }),
        choix('interne', 'L’énergie interne', 'L’énergie interne du mobile dépend surtout :', tourner(['de sa température et de son état physique', 'de sa vitesse d’ensemble', 'de son altitude'], k), 'de sa température et de son état physique', 'Vitesse et altitude d’ensemble relèvent de l’énergie mécanique.'),
      ],
    };
  },
};

const transferts = {
  id: 'transferts', court: 'Transferts', titre: 'Travail ou transfert thermique ?',
  cas: [['une plaque chauffante touche le fond d’une casserole', 'un transfert thermique', 'conduction'], ['de l’air chaud monte au-dessus d’un radiateur', 'un transfert thermique', 'convection'], ['le Soleil réchauffe la Terre à travers le vide', 'un transfert thermique', 'rayonnement'], ['un piston comprime un gaz', 'un travail', 'travail mécanique'], ['une pile fait tourner un petit moteur', 'un travail', 'travail électrique'], ['une cuillère métallique chauffe dans le thé', 'un transfert thermique', 'conduction'], ['un four à infrarouge chauffe à distance', 'un transfert thermique', 'rayonnement']]
    .map(([situation, type, mode], k) => ({ situation, type, mode, k })),
  faire({ situation, type, mode, k }) {
    const P = [500, 800, 1000, 200, 150, 40, 1500][k], t = [60, 120, 300, 30, 90, 200, 45][k], E = P * t / 1000;
    return {
      enonce: `Situation : ${situation}. La puissance du transfert vaut ${P}${NB}W pendant ${t}${NB}s. Trouvez l’énergie transférée en kJ.`,
      schema: tableau(['puissance', 'durée'], [`${P} W`, `${t} s`]),
      lignes: [
        choix('type', 'La nature', 'Ce transfert d’énergie est :', tourner(['un travail', 'un transfert thermique'], k), type, 'Travail : une force déplace son point d’application, ou un courant circule.'),
        choix('mode', 'Le mode', 'Plus précisément :', tourner(['conduction', 'convection', 'rayonnement', 'travail mécanique', 'travail électrique'], k + 1), mode, 'Conduction : contact. Convection : fluide en mouvement. Rayonnement : sans support matériel.'),
        nombre('energie', 'L’énergie', { avant: `E = P × Δt = ${P} × ${t} / 1000 =`, vrai: E, texte: c2(E), unite: 'kJ', aide: 'En joules puis divisé par 1000.' }),
        choix('unite', 'La puissance', 'Une puissance de 1 W correspond à :', tourner(['1 J transféré par seconde', '1 J transféré par heure', '1 kJ transféré par seconde'], k + 2), '1 J transféré par seconde', 'P = E / Δt.'),
      ],
    };
  },
};

export const ENERGIE_PCM = { id: 'tstl-pcm-energie', sur: 'TSTL · PCM · Énergie', familles: [rendement, fournir, bilan, formes, transferts] };

// ---------- énergie mécanique ----------
const travail = {
  id: 'travail', court: 'Travail', titre: 'Le travail du poids',
  // [masse en kg, altitude de départ, altitude d’arrivée]
  cas: [[60, 100, 40], [2, 1, 3], [500, 0, 12], [75, 1800, 1500], [10, 5, 5], [0.5, 2, 0.5], [1200, 50, 80]].map(([m, zA, zB], k) => ({ m, zA, zB, k })),
  faire({ m, zA, zB, k }) {
    const W = m * G * (zA - zB), nature = zA > zB ? 'moteur' : zA < zB ? 'résistant' : 'nul', txt = ecrire(W, 3, 4).replace('-', '−');
    return {
      enonce: `Un objet de masse ${c2(m)}${NB}kg passe de l’altitude z_A = ${zA}${NB}m à l’altitude z_B = ${zB}${NB}m, par un trajet quelconque (g = 9,81${NB}m/s²). Trouvez le travail du poids W en J.`,
      schema: tableau(['point', 'altitude'], ['A', `${zA} m`], ['B', `${zB} m`]),
      lignes: [
        choix('formule', 'L’expression', 'Le travail du poids de A à B vaut :', tourner(['m g (z_A − z_B)', 'm g (z_B − z_A)', 'm g × la longueur du trajet'], k), 'm g (z_A − z_B)', 'Positif à la descente, quelle que soit la forme du trajet.'),
        nombre('w', 'La valeur', { avant: `W = ${c2(m)} × 9,81 × (${v(zA)} − ${v(zB)}) =`, vrai: W, texte: W === 0 ? '0' : txt, unite: 'J', aide: 'Remplacez avec les signes.' }),
        choix('nature', 'La nature', 'Le travail du poids est ici :', tourner(['moteur', 'résistant', 'nul'], k + 1), nature, 'Moteur : positif. Résistant : négatif.'),
        choix('trajet', 'Le trajet', 'Avec un trajet plus long entre A et B, W :', tourner(['ne change pas', 'augmente', 'diminue'], k + 2), 'ne change pas', 'Le poids est une force conservative.'),
      ],
    };
  },
};

const lancer = {
  id: 'lancer', court: 'Lancer', titre: 'Lancer vers le haut, avec ou sans frottement',
  // [masse en kg, vitesse au départ en m/s, fraction de l’énergie perdue en %]
  cas: [[0.20, 10, 10], [0.50, 8, 20], [1.0, 12, 15], [0.15, 20, 25], [2.0, 6, 5], [0.40, 15, 30], [0.060, 25, 40]].map(([m, v0, p], k) => ({ m, v0, p, k })),
  faire({ m, v0, p, k }) {
    const E0 = m * v0 * v0 / 2, h = arrondi(v0 * v0 / (2 * G)), h2 = h * (1 - p / 100);
    return {
      enonce: `On lance vers le haut un objet de ${c2(m)}${NB}kg à ${v0}${NB}m/s (g = 9,81${NB}m/s², origine au point de départ). Trouvez E_m au départ en J, puis la hauteur maximale en m sans frottement, puis celle si ${p}${NB}% de E_m est dissipée pendant la montée.`,
      schema: { type: 'graphe', abscisse: 'z (m)', ordonnee: 'E (J)', points: [[0, 0], [h, E0]], droite: [[0, E0], [h, E0]], marques: [[h, E0, 'sans frottement : E_pp = E_m']] },
      lignes: [
        nombre('e0', 'L’énergie au départ', { avant: `E_m = 0,5 × ${c2(m)} × ${v0}² =`, vrai: E0, texte: ecrire(E0, 2, 3), unite: 'J', aide: 'Au départ z = 0 : E_m = E_c.' }),
        nombre('h', 'La hauteur sans frottement', { avant: `h = ${v0}² / (2 × 9,81) =`, vrai: h, texte: g(h), unite: 'm', aide: 'E_m se conserve : ½ m v₀² = m g h.' }),
        nombre('h2', 'La hauteur avec frottement', { avant: `h’ = ${g(h)} × (1 − ${p} / 100) =`, vrai: h2, texte: g(h2), unite: 'm', aide: 'Il ne reste qu’une partie de E_m, entièrement sous forme E_pp au sommet.' }),
        choix('theoreme', 'Le théorème', 'Avec frottement, ΔE_m est égal :', tourner(['au travail de la force de frottement (négatif)', 'au travail du poids', 'à zéro'], k), 'au travail de la force de frottement (négatif)', 'ΔE_m = W(forces non conservatives).'),
      ],
    };
  },
};

const freinage = {
  id: 'freinage', court: 'Freinage', titre: 'Distance de freinage',
  // [masse en kg, vitesse en km/h, force de freinage en N]
  cas: [[1200, 50, 6000], [1500, 90, 8000], [1000, 30, 5000], [2000, 80, 10000], [80, 25, 200], [1300, 130, 9000], [3500, 70, 15000]].map(([m, vk, F], k) => ({ m, vk, F, k })),
  faire({ m, vk, F, k }) {
    const vs = arrondi(vk / 3.6), Ec = arrondi(m * vs * vs / 2), d = Ec / F;
    return {
      enonce: `Un véhicule de ${m}${NB}kg roulant à ${vk}${NB}km/h freine sur une route horizontale ; la force de freinage, constante, vaut ${F}${NB}N. Trouvez sa vitesse en m/s, son énergie cinétique en J, puis la distance de freinage en m.`,
      schema: chaine(`${vk} km/h`, `force ${F} N`, 'arrêt'),
      lignes: [
        nombre('vitesse', 'La vitesse en m/s', { avant: `v = ${vk} / 3,6 =`, vrai: vs, texte: g(vs), unite: 'm/s', aide: 'On divise par 3,6.' }),
        nombre('ec', 'L’énergie cinétique', { avant: `E_c = 0,5 × ${m} × ${g(vs).replace(/\s/g, '')}² =`, vrai: Ec, texte: ecrire(Ec, 3, 3), unite: 'J', aide: 'E_c = ½ m v².' }),
        nombre('d', 'La distance', { avant: `d = ${v(Number(Ec.toPrecision(3)))} / ${F} =`, vrai: d, texte: g(d), unite: 'm', aide: 'Théorème de l’énergie cinétique : −F × d = 0 − E_c.' }),
        choix('double', 'Si la vitesse double', 'La distance de freinage est alors :', tourner(['multipliée par 4', 'multipliée par 2', 'inchangée'], k), 'multipliée par 4', 'E_c est proportionnelle à v².'),
      ],
    };
  },
};

const chute = {
  id: 'chute', court: 'Chute', titre: 'Vitesse d’arrivée et force de frottement',
  // [masse en kg, hauteur en m, vitesse réellement mesurée en m/s]
  cas: [[0.50, 20, 18], [2.0, 5, 9], [70, 10, 12], [0.10, 45, 25], [5.0, 3.2, 7], [1.5, 12, 14], [0.020, 8, 10]].map(([m, h, vr], k) => ({ m, h, vr, k })),
  faire({ m, h, vr, k }) {
    const vt = Math.sqrt(2 * G * h), dE = arrondi(m * G * h - m * vr * vr / 2), f = dE / h;
    return {
      enonce: `Un objet de ${c2(m)}${NB}kg tombe sans vitesse initiale d’une hauteur h = ${c2(h)}${NB}m (g = 9,81${NB}m/s²). Sa vitesse mesurée à l’arrivée vaut ${vr}${NB}m/s. Trouvez la vitesse sans frottement en m/s, l’énergie dissipée en J, puis la force de frottement moyenne en N.`,
      schema: tableau(['m', 'h', 'v mesurée'], [`${c2(m)} kg`, `${c2(h)} m`, `${vr} m/s`]),
      lignes: [
        nombre('vth', 'Sans frottement', { avant: `v = √(2 × 9,81 × ${c2(h)}) =`, vrai: vt, texte: g(vt), unite: 'm/s', aide: 'm g h = ½ m v².' }),
        nombre('perte', 'L’énergie dissipée', { avant: `E = ${c2(m)} × 9,81 × ${c2(h)} − 0,5 × ${c2(m)} × ${vr}² =`, vrai: dE, texte: g(dE), unite: 'J', aide: 'E_pp du départ moins E_c à l’arrivée.' }),
        nombre('force', 'La force de frottement', { avant: `f = ${g(dE).replace(/\s/g, '')} / ${c2(h)} =`, vrai: f, texte: g(f), unite: 'N', aide: 'Le travail des frottements vaut −f × h.' }),
        choix('masse', 'Sans frottement', 'La vitesse d’arrivée sans frottement dépend :', tourner(['de h mais pas de la masse', 'de la masse mais pas de h', 'de la masse et de h'], k), 'de h mais pas de la masse', 'La masse se simplifie.'),
      ],
    };
  },
};

const flipper = {
  id: 'flipper', court: 'Flipper', titre: 'Vitesse minimale pour monter',
  // [masse en g, longueur de la rampe en m, angle en degrés, force de frottement en N]
  cas: [[80, 1.0, 6, 0.010], [80, 1.2, 8, 0.020], [100, 0.80, 10, 0.050], [60, 1.5, 5, 0.010], [90, 1.0, 12, 0.040], [70, 2.0, 7, 0.015], [120, 1.1, 9, 0.030]].map(([m, L, a, f], k) => ({ m, L, a, f, k })),
  faire({ m, L, a, f, k }) {
    const mk = m / 1000, h = arrondi(L * Math.sin(a * Math.PI / 180)), v0 = Math.sqrt(2 * G * h), v1 = Math.sqrt(2 * G * h + 2 * f * L / mk);
    return {
      enonce: `Une bille de ${m}${NB}g doit monter une rampe de longueur ${c2(L)}${NB}m inclinée de ${a}° (g = 9,81${NB}m/s²). Trouvez la dénivellation h en m, la vitesse minimale en m/s sans frottement, puis avec une force de frottement de ${ecrire(f, 2, 2)}${NB}N.`,
      schema: tableau(['masse', 'longueur', 'angle', 'frottement'], [`${m} g`, `${c2(L)} m`, `${a}°`, `${ecrire(f, 2, 2)} N`]),
      lignes: [
        nombre('h', 'La dénivellation', { avant: `h = ${c2(L)} × sin ${a}° =`, vrai: h, texte: ecrire(h, 3, 3), unite: 'm', aide: 'Triangle rectangle : h = L sin α.' }),
        nombre('v0', 'Sans frottement', { avant: `v_min = √(2 × 9,81 × ${ecrire(h, 3, 3)}) =`, vrai: v0, texte: g(v0), unite: 'm/s', aide: 'En haut, la bille arrive à vitesse nulle.' }),
        nombre('v1', 'Avec frottement', { avant: `v = √(2 × 9,81 × ${ecrire(h, 3, 3)} + 2 × ${ecrire(f, 2, 2)} × ${c2(L)} / ${ecrire(mk, 2, 3)}) =`, vrai: v1, texte: g(v1), unite: 'm/s', aide: '½ m v² = m g h + f × L.' }),
        choix('plus', 'Avec frottement', 'La vitesse minimale est alors :', tourner(['plus grande', 'plus petite', 'la même'], k), 'plus grande', 'Il faut aussi fournir l’énergie dissipée.'),
      ],
    };
  },
};

const reservoir = {
  id: 'reservoir', court: 'Réservoir', titre: 'Énergie et puissance d’un barrage',
  // [volume turbiné en m³, hauteur de chute en m, durée en h]
  cas: [[1.0e6, 200, 10], [5.0e5, 80, 5], [2.0e6, 500, 24], [1.0e5, 30, 2], [3.0e6, 120, 12], [8.0e5, 300, 8], [4.0e6, 60, 20]].map(([V, h, t], k) => ({ V, h, t, k })),
  faire({ V, h, t, k }) {
    const m = 1000 * V, E = arrondi(m * G * h / 1e9), P = E * 1000 / (t * 3600);
    return {
      enonce: `Un barrage turbine ${V.toLocaleString('fr-FR')}${NB}m³ d’eau (1000${NB}kg par m³) tombant de ${h}${NB}m, en ${t}${NB}h (g = 9,81${NB}m/s²). Trouvez l’énergie disponible en GJ, puis la puissance moyenne disponible en MW.`,
      schema: chaine('réservoir haut', `chute ${h} m`, 'turbine'),
      lignes: [
        nombre('masse', 'La masse d’eau', { avant: `m = 1000 × ${V.toLocaleString('fr-FR')} =`, vrai: m, texte: m.toLocaleString('fr-FR'), unite: 'kg', aide: 'Masse volumique fois volume.' }),
        nombre('energie', 'L’énergie', { avant: `E = m g h = ${m.toLocaleString('fr-FR')} × 9,81 × ${h} / 1 000 000 000 =`, vrai: E, texte: g(E), unite: 'GJ', aide: '1 GJ = 10⁹ J.' }),
        nombre('puissance', 'La puissance', { avant: `P = ${g(E).replace(/\s/g, '')} × 1000 / (${t} × 3600) =`, vrai: P, texte: g(P), unite: 'MW', aide: 'P = E / Δt. 1 GJ = 1000 MJ, et MJ / s = MW.' }),
        choix('elec', 'La puissance électrique', 'La puissance électrique produite est :', tourner(['plus petite, car le rendement est inférieur à 100 %', 'égale à la puissance disponible', 'plus grande'], k), 'plus petite, car le rendement est inférieur à 100 %', 'Turbine et alternateur perdent de l’énergie.'),
      ],
    };
  },
};

export const MECANIQUE_PCM = { id: 'tstl-pcm-energie-mecanique', sur: 'TSTL · PCM · Énergie mécanique', familles: [travail, lancer, freinage, chute, flipper, reservoir] };
