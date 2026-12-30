// « L'aide qui s'efface » : TSTL (SPCL, ondes), ondes stationnaires. Capacités : sousThemes.tstl-b.js.
import { NB, ecrire, nombre, choix } from './aideModele.js';
import { tourner } from './aideOutils.js';

const v = x => String(x).replace('.', ',');
const corde = (n, type = 'corde') => ({ type: 'stationnaire', n, forme: type });

const noeuds = {
  id: 'noeuds', court: 'Nœuds et ventres', titre: 'Longueur d’onde sur une corde',
  cas: [[2, 0.30], [3, 0.20], [2, 0.45], [4, 0.15], [3, 0.35], [5, 0.12], [2, 0.60]].map(([n, d], k) => ({ n, d, k })),
  faire({ n, d, k }) {
    const l = 2 * d;
    return {
      enonce: `Sur une corde en régime stationnaire, deux nœuds voisins sont distants de ${v(d.toFixed(2))}${NB}m. Trouvez la longueur d’onde en m.`,
      schema: corde(n),
      lignes: [
        choix('superposition', 'D’où vient cette onde ?', 'Une onde stationnaire résulte :', tourner(['de la superposition de deux ondes qui se propagent en sens opposés', 'd’une seule onde qui avance', 'd’une onde qui s’arrête'], k), 'de la superposition de deux ondes qui se propagent en sens opposés', 'L’onde incidente se superpose à l’onde réfléchie.'),
        choix('noeud', 'Un nœud', 'Un nœud est un point :', tourner(['toujours immobile', 'qui vibre avec l’amplitude maximale', 'qui avance avec l’onde'], k + 1), 'toujours immobile', 'Les ventres, eux, vibrent le plus.'),
        choix('relation', 'La relation', 'La distance entre deux nœuds voisins vaut :', tourner(['λ / 2', 'λ', 'λ / 4'], k + 2), 'λ / 2', 'Un nœud et un ventre voisins sont à λ / 4.'),
        nombre('lambda', 'La longueur d’onde', { avant: `λ = 2 × ${v(d.toFixed(2))} =`, vrai: l, texte: ecrire(l, 2, 2), unite: 'm', aide: 'La longueur d’onde est le double de la distance entre nœuds.', pieges: [[d, 'La distance entre nœuds n’est qu’une demi-longueur d’onde.']] }),
      ],
    };
  },
};

const modes = {
  id: 'modes', court: 'Modes d’une corde', titre: 'Fréquence d’un mode propre',
  cas: [[1, 0.65, 286], [2, 0.65, 286], [3, 0.50, 200], [4, 1.0, 120], [1, 0.33, 300], [3, 0.80, 240], [2, 0.40, 160]].map(([n, L, c], k) => ({ n, L, c, k })),
  faire({ n, L, c, k }) {
    const f = n * c / (2 * L);
    return {
      enonce: `Une corde de longueur ${v(L.toFixed(2))}${NB}m, fixée aux deux bouts, a une onde de célérité ${c}${NB}m/s. Trouvez la fréquence en Hz de son mode ${n}.`,
      schema: corde(n),
      lignes: [
        choix('fuseaux', 'Le mode', `Le mode ${n} présente :`, tourner([`${n} fuseau${n > 1 ? 'x' : ''}`, `${n + 1} fuseaux`, `${n + 2} fuseaux`], k), `${n} fuseau${n > 1 ? 'x' : ''}`, 'Le numéro du mode est le nombre de fuseaux.'),
        choix('longueur', 'La longueur', 'La corde contient :', tourner(['un nombre entier de demi-longueurs d’onde', 'un nombre entier de longueurs d’onde seulement', 'n’importe quelle longueur d’onde'], k + 1), 'un nombre entier de demi-longueurs d’onde', 'Les deux bouts fixés sont des nœuds : L = n × λ / 2.'),
        choix('formule', 'La fréquence', 'La fréquence du mode n est :', tourner(['f = n × v / (2L)', 'f = v / (n × L)', 'f = 2L / (n × v)'], k + 2), 'f = n × v / (2L)', 'λ = 2L / n et f = v / λ.'),
        nombre('frequence', 'Le calcul', { avant: `f = ${n} × ${c} / (2 × ${v(L.toFixed(2))}) =`, vrai: f, texte: ecrire(f, 3, 3), unite: 'Hz', aide: 'Multipliez la célérité par le numéro du mode, puis divisez par 2L.' }),
      ],
    };
  },
};

const reglages = {
  id: 'reglages', court: 'Instruments à corde', titre: 'Changer la hauteur d’un son',
  cas: [['on raccourcit la corde', 'monte', 'la longueur diminue'], ['on tend davantage la corde', 'monte', 'la célérité augmente'], ['on prend une corde plus lourde', 'descend', 'la célérité diminue'], ['on allonge la corde', 'descend', 'la longueur augmente'], ['on détend la corde', 'descend', 'la célérité diminue'], ['on prend une corde plus fine et légère', 'monte', 'la célérité augmente'], ['on appuie sur une case, la partie vibrante est plus courte', 'monte', 'la longueur diminue']]
    .map(([action, effet, cause], k) => ({ action, effet, cause, k })),
  faire({ action, effet, cause, k }) {
    return {
      enonce: `Sur une guitare, ${action}. Comment change le son ?`,
      schema: corde(1),
      lignes: [
        choix('parametre', 'Ce qui change', 'Ici :', tourner(['la longueur diminue', 'la longueur augmente', 'la célérité augmente', 'la célérité diminue'].filter((x, i, a) => x === cause || i !== (a.indexOf(cause) + 2) % 4), k), cause, 'La tension et la masse linéique changent la célérité ; les doigts changent la longueur.'),
        choix('frequence', 'La fréquence du fondamental', 'La fréquence f1 = v / (2L) :', ['augmente', 'diminue'], effet === 'monte' ? 'augmente' : 'diminue', 'Elle monte avec v, et descend quand L grandit.'),
        choix('hauteur', 'Ce qu’on entend', 'Le son :', ['est plus aigu', 'est plus grave'], effet === 'monte' ? 'est plus aigu' : 'est plus grave', 'La hauteur est liée à la fréquence du fondamental.'),
        choix('timbre', 'Le timbre', 'Deux instruments jouant la même note se distinguent par :', tourner(['leur timbre, lié aux harmoniques', 'leur hauteur', 'la célérité du son dans l’air'], k + 1), 'leur timbre, lié aux harmoniques', 'La hauteur est la même ; les harmoniques diffèrent.'),
      ],
    };
  },
};

const tuyau = {
  id: 'tuyau', court: 'Instruments à vent', titre: 'Fondamental d’un tuyau',
  cas: [['ouvert', 0.60], ['fermé', 0.60], ['ouvert', 0.34], ['fermé', 0.85], ['ouvert', 1.0], ['fermé', 0.25], ['ouvert', 0.425]].map(([t, L], k) => ({ t, L, k })),
  faire({ t, L, k }) {
    const div = t === 'ouvert' ? 2 : 4, f = 340 / (div * L);
    return {
      enonce: `Un tuyau ${t === 'ouvert' ? 'ouvert aux deux bouts' : 'fermé à une extrémité'} mesure ${v(L)}${NB}m (célérité du son : 340${NB}m/s). Trouvez la fréquence du fondamental en Hz.`,
      schema: corde(1, t === 'ouvert' ? 'ouvert' : 'ferme'),
      lignes: [
        choix('bouts', 'Les extrémités', 'À une extrémité ouverte on a un :', tourner(['ventre de vibration', 'nœud de vibration', 'silence total'], k), 'ventre de vibration', 'L’air y vibre librement ; au bout fermé, c’est un nœud.'),
        choix('relation', 'La relation', `Pour ce tuyau, la longueur du fondamental vérifie :`, tourner(['L = λ / 2', 'L = λ / 4', 'L = λ'], k + 1), t === 'ouvert' ? 'L = λ / 2' : 'L = λ / 4', t === 'ouvert' ? 'Deux ventres aux bouts : une demi-longueur d’onde.' : 'Un nœud et un ventre : un quart de longueur d’onde.'),
        nombre('frequence', 'La fréquence', { avant: `f = 340 / (${div} × ${v(L)}) =`, vrai: f, texte: ecrire(f, 3, 3), unite: 'Hz', aide: 'f = v / λ.', pieges: [[340 / (6 - div) / L, 'Vérifiez le type de tuyau.']] }),
        choix('comparaison', 'Ouvert ou fermé', 'À longueur égale, un tuyau fermé donne un son :', tourner(['plus grave que le tuyau ouvert', 'plus aigu que le tuyau ouvert', 'identique'], k + 2), 'plus grave que le tuyau ouvert', 'Sa longueur d’onde est deux fois plus grande.'),
      ],
    };
  },
};

export const STATIONNAIRES_TSTL = { id: 'tstl-ondes-stationnaires', sur: 'TSTL · Ondes stationnaires', familles: [noeuds, modes, reglages, tuyau] };
