// « L'aide qui s'efface » : TSTL (SPCL, systèmes et procédés), transferts thermiques et régulation tout ou rien.
import { NB, n, ecrire, donnees, formule, nombre, choix, palier, arrondi } from './aideModele.js';

const K_W = 'K·W⁻¹';

// ═══════════ Transferts thermiques ═══════════
const resistance = {
  id: 'rth', court: 'Résistance', titre: 'Résistance thermique d’une paroi',
  cas: [
    { paroi: 'Un mur en béton', e: '20', l: '1,4', S: '10' }, { paroi: 'Une couche de laine de verre', e: '10', l: '0,040', S: '10' },
    { paroi: 'Une vitre', e: '0,40', l: '1,0', S: '2,0' }, { paroi: 'Un panneau de polystyrène', e: '5,0', l: '0,036', S: '4,0' },
    { paroi: 'Un mur en briques', e: '22', l: '0,80', S: '15' }, { paroi: 'Une porte en bois', e: '4,0', l: '0,15', S: '2,0' },
    { paroi: 'Une plaque de liège', e: '6,0', l: '0,045', S: '12' },
  ],
  faire(c) {
    const em = n(c.e) / 100, R = em / (n(c.l) * n(c.S)), ems = ecrire(em);
    return {
      enonce: `${c.paroi} a une épaisseur de ${c.e}${NB}cm et une surface de ${c.S}${NB}m². La conductivité thermique du matériau vaut ${c.l}${NB}W·m⁻¹·K⁻¹. Calculez sa résistance thermique, en K·W⁻¹.`,
      schema: { type: 'paroi', valeurs: [['e', `${c.e} cm`, 'donnees'], ['S', `${c.S} m²`, 'donnees'], ['λ', `${c.l} W·m⁻¹·K⁻¹`, 'donnees'], ['R_th', `${ecrire(R)} ${K_W}`, 'calcul']] },
      lignes: [
        donnees([['e', `${c.e} cm`], ['S', `${c.S} m²`], ['λ', `${c.l} W·m⁻¹·K⁻¹`]]),
        formule('R_th', ['e'], ['λ', 'S'], ['e', 'λ', 'S'], 'Une paroi épaisse résiste plus ; une paroi qui conduit bien, ou très grande, résiste moins.'),
        nombre('conv', 'L’épaisseur en mètres', { avant: `e = ${c.e}${NB}cm =`, vrai: em, texte: ems, unite: 'm', aide: `Il y a 100${NB}cm dans 1${NB}m : on divise par 100.` }),
        nombre('calcul', 'Le calcul', { fraction: [`${ems}`, `${c.l} × ${c.S}`], avant: 'R_th =', vrai: R, texte: ecrire(R), unite: K_W, aide: 'Calculez d’abord le bas (λ × S), puis divisez l’épaisseur en mètres par ce résultat.',
          pieges: [[R * 100, 'Vous avez gardé l’épaisseur en cm. Prenez la valeur en mètres.'], [1 / R, 'La division est à l’envers : l’épaisseur va en haut.']] }),
      ],
    };
  },
};

const flux = {
  id: 'flux', court: 'Flux', titre: 'Flux thermique à travers une paroi',
  cas: [
    { paroi: 'un mur', Ti: '20', Te: '5', R: '0,050' }, { paroi: 'une fenêtre', Ti: '19', Te: '-5', R: '0,12' }, { paroi: 'un mur isolé', Ti: '21', Te: '3', R: '0,30' },
    { paroi: 'la porte d’une chambre froide', Ti: '4', Te: '24', R: '0,40' }, { paroi: 'un double vitrage', Ti: '20', Te: '-4', R: '0,24' },
    { paroi: 'la paroi d’un four', Ti: '180', Te: '30', R: '0,60' }, { paroi: 'un toit isolé', Ti: '19', Te: '-1', R: '0,16' },
  ],
  faire(c) {
    const Ti = n(c.Ti), Te = n(c.Te), R = n(c.R), dT = Math.abs(Ti - Te), phi = dT / R;
    const t = v => v.replace('-', '−'), moins = v => (n(v) < 0 ? `(${t(v)})` : v), chaud = Math.max(Ti, Te) === Ti ? [c.Ti, c.Te] : [c.Te, c.Ti];
    return {
      enonce: `On étudie ${c.paroi}. La température est de ${t(c.Ti)}${NB}°C à l’intérieur et de ${t(c.Te)}${NB}°C à l’extérieur. Sa résistance thermique vaut ${c.R}${NB}K·W⁻¹. Calculez le flux thermique qui la traverse, c’est-à-dire la puissance P (notée aussi Φ), en W.`,
      schema: { type: 'paroi', valeurs: [['T_int', `${t(c.Ti)} °C`, 'donnees'], ['T_ext', `${t(c.Te)} °C`, 'donnees'], ['R_th', `${c.R} ${K_W}`, 'donnees'], ['P', `${ecrire(phi)} W`, 'calcul']] },
      lignes: [
        donnees([['T_int', `${t(c.Ti)} °C`], ['T_ext', `${t(c.Te)} °C`], ['R_th', `${c.R} ${K_W}`]]),
        nombre('conv', 'L’écart de température', { avant: `ΔT = ${chaud[0].replace('-', '−')} − ${moins(chaud[1])} =`, vrai: dT, texte: ecrire(dT), unite: 'K', aide: 'Retirez la température froide de la température chaude. Attention au signe moins.',
          pieges: [[Math.abs(Ti + Te), 'Un écart est une différence. Retirer un nombre négatif revient à l’ajouter.']] }),
        formule('P', ['ΔT'], ['R_th'], ['ΔT', 'R_th'], 'Plus la paroi résiste, plus le flux est petit.'),
        nombre('calcul', 'Le calcul', { fraction: [`${ecrire(dT)}`, `${c.R}`], avant: 'P =', vrai: phi, texte: ecrire(phi), unite: 'W', aide: 'Divisez l’écart de température par la résistance thermique.', pieges: [[dT * R, 'Ici on divise : la résistance freine le transfert.']] }),
      ],
    };
  },
};

const puissance = {
  id: 'eau', court: 'Eau chauffée', titre: 'Puissance reçue par l’eau d’un échangeur',
  cas: [
    { q: '180', Te: '20', Ts: '60' }, { q: '360', Te: '15', Ts: '45' }, { q: '720', Te: '40', Ts: '60' }, { q: '90', Te: '18', Ts: '58' },
    { q: '540', Te: '30', Ts: '50' }, { q: '1080', Te: '12', Ts: '32' }, { q: '270', Te: '10', Ts: '50' },
  ],
  faire(c) {
    const qm = n(c.q) / 3600, dT = n(c.Ts) - n(c.Te), phi = qm * 4180 * dT, qms = ecrire(qm);
    return {
      enonce: `Dans un échangeur, ${c.q}${NB}L d’eau par heure entrent à ${c.Te}${NB}°C et ressortent à ${c.Ts}${NB}°C. Un litre d’eau a une masse de 1${NB}kg et sa capacité thermique massique vaut 4180${NB}J·kg⁻¹·K⁻¹. Calculez la puissance P reçue par l’eau (notée aussi Φ), en W.`,
      schema: { type: 'echangeur', valeurs: [['q', `${c.q} L/h`, 'donnees'], ['T_e', `${c.Te} °C`, 'donnees'], ['T_s', `${c.Ts} °C`, 'donnees'], ['P', `${ecrire(phi)} W`, 'calcul']] },
      lignes: [
        donnees([['q', `${c.q} L/h`], ['T_e', `${c.Te} °C`], ['T_s', `${c.Ts} °C`]]),
        nombre('conv', 'Le débit en kg/s', { fraction: [c.q, '3600'], avant: 'q_m =', vrai: qm, texte: qms, unite: 'kg/s', aide: `1${NB}L d’eau pèse 1${NB}kg, et il y a 3600${NB}s dans une heure.`, pieges: [[n(c.q) / 60, 'Une heure compte 3600 s, pas 60.'], [n(c.q), 'Ce débit est encore par heure.']] }),
        formule('P', ['q_m', 'c', 'ΔT'], [], ['q_m', 'c', 'ΔT'], 'La puissance augmente avec le débit, avec la capacité thermique et avec l’échauffement.'),
        nombre('calcul', 'Le calcul', { avant: `P = ${qms} × 4180 × (${c.Ts} − ${c.Te}) =`, vrai: phi, texte: ecrire(phi), unite: 'W', aide: 'Calculez d’abord l’écart entre les parenthèses, puis multipliez les trois nombres.',
          pieges: [[n(c.q) * 4180 * dT, 'Vous avez gardé le débit en L/h. Prenez celui en kg/s.']] }),
      ],
    };
  },
};

const surface = {
  id: 'surface', court: 'Surface', titre: 'Surface d’un échangeur',
  cas: [
    { P: '80', U: '800', dT: '25' }, { P: '12', U: '600', dT: '20' }, { P: '45', U: '1500', dT: '15' }, { P: '9,0', U: '300', dT: '12' },
    { P: '150', U: '2500', dT: '30' }, { P: '30', U: '1000', dT: '20' }, { P: '24', U: '400', dT: '20' },
  ],
  faire(c) {
    const P = n(c.P) * 1000, S = P / (n(c.U) * n(c.dT)), Ps = ecrire(P);
    return {
      enonce: `Un échangeur doit transférer une puissance P (notée aussi Φ) de ${c.P}${NB}kW. Son coefficient global d’échange vaut ${c.U}${NB}W·m⁻²·K⁻¹ et l’écart de température moyen vaut ${c.dT}${NB}K. Quelle surface d’échange faut-il, en m² ?`,
      schema: { type: 'echangeur', valeurs: [['P', `${c.P} kW`, 'donnees'], ['U', `${c.U} W·m⁻²·K⁻¹`, 'donnees'], ['ΔT_m', `${c.dT} K`, 'donnees'], ['S', `${ecrire(S)} m²`, 'calcul']] },
      lignes: [
        donnees([['P', `${c.P} kW`], ['U', `${c.U} W·m⁻²·K⁻¹`], ['ΔT_m', `${c.dT} K`]]),
        nombre('conv', 'La puissance en watts', { avant: `P = ${c.P}${NB}kW =`, vrai: P, texte: Ps, unite: 'W', aide: `1${NB}kW vaut 1000${NB}W.` }),
        formule('S', ['P'], ['U', 'ΔT_m'], ['P', 'U', 'ΔT_m'], 'Partez de P = U × S × ΔT_m et isolez la surface.'),
        nombre('calcul', 'Le calcul', { fraction: [Ps, `${c.U} × ${c.dT}`], avant: 'S =', vrai: S, texte: ecrire(S), unite: 'm²', aide: 'Calculez d’abord le bas (U × ΔT_m), puis divisez la puissance en watts par ce résultat.',
          pieges: [[S / 1000, 'La puissance est restée en kW : prenez la valeur en watts.']] }),
      ],
    };
  },
};

const cop = {
  id: 'cop', court: 'COP', titre: 'COP d’une pompe à chaleur',
  cas: [
    { Pc: '9,0', W: '2500' }, { Pc: '6,0', W: '1500' }, { Pc: '12', W: '3000' }, { Pc: '10,5', W: '3000' },
    { Pc: '7,0', W: '2000' }, { Pc: '4,5', W: '1500' }, { Pc: '16', W: '5000' },
  ],
  faire(c) {
    const Pe = n(c.W) / 1000, v = n(c.Pc) / Pe, Pes = ecrire(Pe);
    return {
      enonce: `Une pompe à chaleur fournit ${c.Pc}${NB}kW à une maison. Son compresseur reçoit une puissance électrique de ${c.W}${NB}W. Calculez son coefficient de performance (COP), un nombre sans unité.`,
      schema: { type: 'pac', valeurs: [['P_élec', `${c.W} W`, 'donnees'], ['Φ_c', `${c.Pc} kW`, 'donnees'], ['COP', ecrire(v), 'calcul']] },
      lignes: [
        donnees([['Φ_c', `${c.Pc} kW`], ['P_élec', `${c.W} W`]]),
        formule('COP', ['Φ_c'], ['P_élec'], ['Φ_c', 'P_élec'], 'Le COP compare ce qu’on obtient (la chaleur fournie) à ce qu’on paie (l’électricité).'),
        nombre('conv', 'Les deux puissances en kW', { avant: `P_élec = ${c.W}${NB}W =`, vrai: Pe, texte: Pes, unite: 'kW', aide: `1${NB}kW vaut 1000${NB}W.` }),
        nombre('calcul', 'Le calcul', { fraction: [c.Pc, Pes], avant: 'COP =', vrai: v, texte: ecrire(v), unite: '', aide: 'Divisez la puissance fournie par la puissance électrique, toutes deux en kW.',
          pieges: [[n(c.Pc) / n(c.W), 'Les deux puissances doivent être dans la même unité : prenez la valeur en kW.'], [1 / v, 'La division est à l’envers : le COP d’une pompe à chaleur est plus grand que 1.']] }),
      ],
    };
  },
};

// ═══════════ Régulation tout ou rien ═══════════
const ZONES = ['Sous le seuil bas', 'Entre les deux seuils', 'Au-dessus du seuil haut'];
const REGLES = ['On allume le chauffage', 'On ne change rien', 'On éteint le chauffage'];
const commande = {
  id: 'commande', court: 'Commande', titre: 'Chauffage allumé ou éteint ?',
  cas: [
    { bas: 29, haut: 31, T: '30,2', avant: 'allumé' }, { bas: 29, haut: 31, T: '31,4', avant: 'allumé' }, { bas: 36, haut: 38, T: '36,8', avant: 'éteint' }, { bas: 58, haut: 62, T: '57,1', avant: 'éteint' },
    { bas: 18, haut: 20, T: '20,3', avant: 'éteint' }, { bas: 43, haut: 47, T: '46,5', avant: 'allumé' }, { bas: 23, haut: 25, T: '22,6', avant: 'allumé' }, { bas: 102, haut: 108, T: '103', avant: 'éteint' },
  ],
  faire(c) {
    const T = n(c.T), z = T < c.bas ? 0 : T > c.haut ? 2 : 1, apres = z === 0 ? 'Allumé' : z === 2 ? 'Éteint' : c.avant === 'allumé' ? 'Allumé' : 'Éteint';
    return {
      enonce: `Un chauffage est régulé en tout ou rien, avec un seuil bas de ${c.bas}${NB}°C et un seuil haut de ${c.haut}${NB}°C. Juste avant, il était ${c.avant}. La sonde mesure maintenant ${c.T}${NB}°C. Le chauffage est-il allumé ou éteint ?`,
      schema: { type: 'seuils', bas: [`${c.bas} °C`, null], haut: [`${c.haut} °C`, null], mesure: [`${c.T} °C`, T < c.bas ? 0 : T > c.haut ? 1 : (T - c.bas) / (c.haut - c.bas), z, 'donnees'] },
      lignes: [
        donnees([['seuil bas', `${c.bas} °C`], ['seuil haut', `${c.haut} °C`], ['mesure', `${c.T} °C`]]),
        choix('zone', 'Où est la mesure ?', 'La mesure est :', ZONES, ZONES[z], 'Comparez la mesure aux deux seuils.'),
        choix('regle', 'La règle', 'Dans ce cas, le programme dit :', REGLES, REGLES[z], 'On allume sous le seuil bas, on éteint au-dessus du seuil haut, et entre les deux rien ne change.'),
        choix('etat', 'Le chauffage', 'Le chauffage est :', ['Allumé', 'Éteint'], apres, z === 1 ? 'Rien ne change : relisez l’état d’avant.' : 'Appliquez la règle que vous venez de choisir.'),
      ],
    };
  },
};

// Les trois autres familles de régulation se font sans calcul (Nils, 29 déc. : les calculs y paraissaient artificiels).
const programme = {
  id: 'programme', court: 'Programme', titre: 'Écrire la règle de la régulation',
  cas: [
    { quoi: 'On chauffe une couveuse avec une lampe', act: 'la lampe', g: 'température', u: '°C', bas: '37', haut: '38', monte: true },
    { quoi: 'On refroidit un local avec un ventilateur', act: 'le ventilateur', g: 'température', u: '°C', bas: '22', haut: '25', monte: false },
    { quoi: 'On remplit une cuve avec une pompe, pendant qu’un robinet la vide', act: 'la pompe', g: 'hauteur d’eau', u: 'cm', bas: '10', haut: '20', monte: true },
    { quoi: 'Une pompe vide un puisard dans lequel l’eau arrive', act: 'la pompe', g: 'hauteur d’eau', u: 'cm', bas: '15', haut: '40', monte: false },
    { quoi: 'On chauffe un bain-marie avec une résistance', act: 'la résistance', g: 'température', u: '°C', bas: '58', haut: '62', monte: true },
    { quoi: 'On garde un produit au froid avec un groupe frigorifique', act: 'le groupe froid', g: 'température', u: '°C', bas: '3', haut: '6', monte: false },
    { quoi: 'Un compresseur regonfle une cuve d’air qui alimente un atelier', act: 'le compresseur', g: 'pression', u: 'bar', bas: '6', haut: '8', monte: true },
  ],
  faire(c) {
    const sous = `La ${c.g} passe sous ${c.bas}${NB}${c.u}`, dessus = `La ${c.g} dépasse ${c.haut}${NB}${c.u}`;
    const conditions = [sous, dessus];
    return {
      enonce: `${c.quoi}. La régulation est en tout ou rien, avec un seuil bas de ${c.bas}${NB}${c.u} et un seuil haut de ${c.haut}${NB}${c.u}. Écrivez la règle qui commande ${c.act}.`,
      schema: { type: 'seuils', axe: c.g === 'température' ? 'T' : c.g === 'pression' ? 'P' : 'h', bas: [`${c.bas} ${c.u}`, null], haut: [`${c.haut} ${c.u}`, null] },
      lignes: [
        choix('marche', 'Mise en marche', `On met ${c.act} en marche quand :`, conditions, c.monte ? sous : dessus, `Demandez-vous ce que fait ${c.act} : fait-${/^la /.test(c.act) ? 'elle' : 'il'} monter ou descendre la ${c.g} ?`),
        choix('arret', 'Arrêt', `On arrête ${c.act} quand :`, conditions, c.monte ? dessus : sous, `On arrête quand ${c.act} a assez agi : de l’autre côté.`),
        choix('entre', 'Entre les deux seuils', `Entre ${c.bas} et ${c.haut}${NB}${c.u}, le programme :`, ['met en marche', 'ne change rien', 'arrête'], 'ne change rien', 'Deux seuils évitent que l’actionneur bascule sans arrêt.'),
        choix('ecart', 'Si on écarte les seuils', `Avec des seuils plus écartés, ${c.act} démarre :`, ['plus souvent', 'aussi souvent', 'moins souvent'], 'moins souvent', `La ${c.g} met plus de temps à aller d’un seuil à l’autre.`),
      ],
    };
  },
};

// Le tracé de la commande (idée de Nils, 29 déc.) : P en fonction de la grandeur mesurée, zone par zone, jusqu'au cycle d'hystérésis.
const trace = {
  id: 'trace', court: 'Tracé', titre: 'Tracer la commande',
  cas: programme.cas,
  faire(c) {
    const fort = c.monte ? 'max' : '0', faible = c.monte ? '0' : 'max';
    const aide = `Demandez-vous ce que fait ${c.act} : fait-${/^la /.test(c.act) ? 'elle' : 'il'} monter ou descendre la ${c.g} ?`;
    const memoire = 'Entre les deux seuils, rien ne change : la commande garde l’état qu’elle avait avant d’y entrer.';
    const axe = c.g === 'température' ? `T (${c.u})` : c.g === 'pression' ? `pression (${c.u})` : `h (${c.u})`;
    return {
      enonce: `${c.quoi}. Régulation en tout ou rien : seuil bas ${c.bas}${NB}${c.u}, seuil haut ${c.haut}${NB}${c.u}. Tracez la commande, c’est-à-dire la puissance P reçue par ${c.act} en fonction de la ${c.g}.`,
      schema: { type: 'cycle', g: c.g, axe, bas: c.bas, haut: c.haut, gauche: fort, droite: faible, aller: fort, retour: faible },
      lignes: [
        palier('gauche', 'Sous le seuil bas', `Sous ${c.bas}${NB}${c.u}, P est :`, fort, aide),
        palier('droite', 'Au-dessus du seuil haut', `Au-dessus de ${c.haut}${NB}${c.u}, P est :`, faible, aide),
        palier('aller', 'Entre les deux, à la montée', `Entre les deux seuils, quand la ${c.g} monte, P est :`, fort, memoire),
        palier('retour', 'Entre les deux, à la descente', `Entre les deux seuils, quand la ${c.g} descend, P est :`, faible, memoire),
      ],
    };
  },
};

const tourner = (l, k) => [...l.slice(k % l.length), ...l.slice(0, k % l.length)];
const boucle = {
  id: 'boucle', court: 'Boucle', titre: 'Qui fait quoi dans la boucle ?',
  cas: [
    { k: 0, quoi: 'Dans une couveuse, une carte lit une thermistance et allume ou éteint une lampe pour garder l’air à 37 °C. On ouvre parfois la porte.', reglee: 'la température de l’air', capteur: 'la thermistance', act: 'la lampe', pert: 'l’ouverture de la porte' },
    { k: 1, quoi: 'Dans un château d’eau, une carte lit un capteur de niveau et commande une pompe. Les habitants ouvrent leurs robinets.', reglee: 'la hauteur d’eau', capteur: 'le capteur de niveau', act: 'la pompe', pert: 'l’eau tirée aux robinets' },
    { k: 2, quoi: 'Dans un aquarium, un thermostat lit une sonde et alimente une résistance chauffante. La pièce se refroidit la nuit.', reglee: 'la température de l’eau', capteur: 'la sonde', act: 'la résistance chauffante', pert: 'le refroidissement de la pièce' },
    { k: 3, quoi: 'Dans un réfrigérateur, un thermostat lit une sonde et met en marche un compresseur. On y range un plat encore chaud.', reglee: 'la température intérieure', capteur: 'la sonde', act: 'le compresseur', pert: 'le plat chaud' },
    { k: 4, quoi: 'Dans un atelier, un pressostat mesure la pression d’une cuve et commande un compresseur. Des outils consomment de l’air.', reglee: 'la pression dans la cuve', capteur: 'le pressostat', act: 'le compresseur', pert: 'l’air consommé par les outils' },
    { k: 5, quoi: 'Dans une serre, une carte lit un capteur de température et commande un ventilateur. Le soleil se montre puis se cache.', reglee: 'la température de la serre', capteur: 'le capteur de température', act: 'le ventilateur', pert: 'les variations de soleil' },
    { k: 6, quoi: 'Dans une cuve de laboratoire, une carte lit une sonde et commande un thermoplongeur. On ajoute de l’eau froide.', reglee: 'la température du liquide', capteur: 'la sonde', act: 'le thermoplongeur', pert: 'l’ajout d’eau froide' },
  ],
  faire(c) {
    const tous = [c.reglee, c.capteur, c.act, c.pert], options = tourner(tous, c.k + 1);
    const q = (id, titre, texte, vrai, aide) => choix(id, titre, texte, options, vrai, aide);
    return {
      enonce: c.quoi,
      schema: { type: 'boucle', reglee: c.reglee, capteur: c.capteur, act: c.act, pert: c.pert },
      lignes: [
        q('reglee', 'La grandeur réglée', 'La grandeur réglée est :', c.reglee, 'C’est la grandeur que l’on veut maintenir à la consigne.'),
        q('capteur', 'Le capteur', 'Le capteur est :', c.capteur, 'Le capteur mesure la grandeur réglée et informe la commande.'),
        q('act', 'L’actionneur', 'L’actionneur est :', c.act, 'L’actionneur reçoit l’ordre et agit sur le système.'),
        q('pert', 'La perturbation', 'La grandeur perturbatrice est :', c.pert, 'Elle modifie la grandeur réglée sans qu’on l’ait décidé.'),
      ],
    };
  },
};

const courbe = {
  id: 'courbe', court: 'Courbe', titre: 'Lire la courbe d’une régulation',
  cas: [
    { bas: 29, haut: 31, A: 'monte' }, { bas: 36, haut: 39, A: 'descend' }, { bas: 58, haut: 64, A: 'monte' }, { bas: 18, haut: 21, A: 'descend' },
    { bas: 44, haut: 48, A: 'descend' }, { bas: 23, haut: 26, A: 'monte' }, { bas: 70, haut: 75, A: 'descend' },
  ],
  faire(c) {
    const d = c.haut - c.bas, niveaux = [c.bas - d, c.bas, c.haut, c.haut + d], options = niveaux.map(v => `${v} °C`);
    return {
      enonce: `Voici la température relevée dans une enceinte chauffée et régulée en tout ou rien. Retrouvez les deux seuils, en °C, puis dites ce que fait le chauffage au point A.`,
      schema: { type: 'courbe', niveaux, bas: c.bas, haut: c.haut, A: c.A },
      lignes: [
        choix('haut', 'Le seuil haut', 'Le chauffage s’arrête à :', options, `${c.haut} °C`, 'Regardez à quelle température la courbe cesse de monter.'),
        choix('bas', 'Le seuil bas', 'Le chauffage redémarre à :', options, `${c.bas} °C`, 'Regardez à quelle température la courbe cesse de descendre.'),
        choix('sens', 'Au point A', 'Au point A, la température :', ['monte', 'descend'], c.A, 'Le temps se lit de gauche à droite.'),
        choix('etat', 'Le chauffage', 'Au point A, le chauffage est :', ['allumé', 'éteint'], c.A === 'monte' ? 'allumé' : 'éteint', 'La température monte quand on chauffe.'),
      ],
    };
  },
};

// ───────── le TP du château d’eau : étalonnage, débit de la pompe, pourcentage d’utilisation ─────────
const signe = x => (x < 0 ? `− ${ecrire(-x, 2, 3)}` : `+ ${ecrire(x, 2, 3)}`);
const etalonnage = {
  id: 'etalonnage', court: 'Étalonnage', titre: 'De la tension à la hauteur d’eau',
  // deux points de la droite d’étalonnage (h en cm, tension en V), puis la tension mesurée
  cas: [[5, '0,42', 25, '1,30', '1,05'], [5, '0,43', 30, '1,53', '0,98'], [10, '0,64', 25, '1,30', '1,16'], [5, '0,41', 20, '1,07', '0,85'], [10, '0,65', 30, '1,55', '1,00'], [5, '0,44', 25, '1,34', '1,10'], [10, '0,62', 20, '1,07', '0,95']],
  faire([h1, U1, h2, U2, Um]) {
    const V1 = n(U1), V2 = n(U2), Vm = n(Um), a = arrondi((h2 - h1) / (V2 - V1)), b = arrondi(h1 - a * V1), h = a * Vm + b, as = ecrire(a, 2, 3);
    return {
      enonce: `Lors de l’étalonnage du capteur de pression, on a relevé V = ${U1}${NB}V à la profondeur h = ${h1}${NB}cm, et V = ${U2}${NB}V à h = ${h2}${NB}cm. Ces deux points sont sur la droite d’étalonnage. Trouvez son coefficient directeur a en cm/V, son ordonnée à l’origine b en cm, puis la profondeur h en cm quand V = ${Um}${NB}V.`,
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

const debitPompe = {
  id: 'debit', court: 'Débit pompe', titre: 'Mesurer le débit de la pompe',
  cas: [{ m: '4,6', t: '15,0' }, { m: '3,1', t: '10,0' }, { m: '3,9', t: '12,0' }, { m: '5,0', t: '16,0' }, { m: '2,5', t: '8,0' }, { m: '6,2', t: '20,0' }, { m: '3,7', t: '12,5' }],
  faire(c) {
    const V = n(c.m), dt = n(c.t), Q = arrondi(V / dt), Qh = Q * 3600, Qs = ecrire(Q, 3, 3);
    return {
      enonce: `La pompe remplit un seau posé sur une balance tarée : en ${c.t}${NB}s, on recueille ${c.m}${NB}kg d’eau (ρ = 1,0${NB}kg/L). Trouvez le volume V en L, puis le débit volumique Q_V de la pompe en L/s et en L/h.`,
      schema: { type: 'pompe', valeurs: [['m', `${c.m} kg`, null], ['Δt', `${c.t} s`, null], ['Q_V', `${ecrire(Qh, 3, 3)} L/h`, 'calcul']] },
      lignes: [
        nombre('volume', 'Le volume d’eau', { avant: `V = m / ρ = ${c.m} / 1,0 =`, vrai: V, texte: ecrire(V, 2, 2), unite: 'L', aide: `1${NB}L d’eau a une masse de 1,0${NB}kg.` }),
        formule('Q_V', ['V'], ['Δt'], ['V', 'Δt'], 'Un débit volumique est un volume écoulé par unité de temps.'),
        nombre('debit', 'Le débit en L/s', { fraction: [ecrire(V, 2, 2), c.t], avant: 'Q_V =', vrai: Q, texte: Qs, unite: 'L/s', aide: 'Divisez le volume par la durée.' }),
        nombre('calcul', 'Le débit en L/h', { avant: `Q_V = ${Qs} × 3600 =`, vrai: Qh, texte: ecrire(Qh, 3, 3), unite: 'L/h', aide: `Il y a 3600${NB}s dans une heure.`, pieges: [[Q * 60, 'Une heure compte 3600 s, pas 60.']] }),
      ],
    };
  },
};

const utilisation = {
  id: 'utilisation', court: '% pompe', titre: 'Pourcentage d’utilisation de la pompe',
  // la pompe démarre à t1, s’arrête à t2, redémarre à t3 (en s)
  cas: [['2,0', '4,5', '12,0'], ['5,0', '8,0', '15,0'], ['3,0', '6,5', '17,0'], ['1,0', '3,0', '9,0'], ['4,0', '8,0', '20,0'], ['10,0', '13,0', '25,0'], ['6,0', '9,5', '18,0']],
  faire([u1, u2, u3]) {
    const t1 = n(u1), t2 = n(u2), t3 = n(u3), T = t3 - t1, marche = t2 - t1, p = arrondi(100 * marche / T), Ts = T.toFixed(1).replace('.', ','), ms = marche.toFixed(1).replace('.', ',');
    return {
      enonce: `En régulation à deux seuils, la pompe démarre à t = ${u1}${NB}s, s’arrête à t = ${u2}${NB}s, puis redémarre à t = ${u3}${NB}s. Trouvez la durée d’un cycle en s, la durée de fonctionnement de la pompe en s, puis son pourcentage d’utilisation en %.`,
      schema: { type: 'marche', t1, t2, t3, u1, u2, u3, resultat: `${ecrire(p, 3, 3)} %` },
      lignes: [
        nombre('cycle', 'La durée d’un cycle', { avant: `T = ${u3} − ${u1} =`, vrai: T, texte: Ts, unite: 's', aide: 'Un cycle va d’une mise en route à la suivante.' }),
        nombre('marche', 'La durée de fonctionnement', { avant: `Δt = ${u2} − ${u1} =`, vrai: marche, texte: ms, unite: 's', aide: 'La pompe tourne de sa mise en route à son arrêt.' }),
        nombre('calcul', 'Le pourcentage', { avant: `p = ${ms} / ${Ts} × 100 =`, vrai: p, texte: ecrire(p, 3, 3), unite: '%', aide: 'Durée de fonctionnement divisée par la durée du cycle, fois 100.' }),
        choix('robinet', 'Robinet plus ouvert', 'Si l’on ouvre davantage le robinet de puisage, le pourcentage d’utilisation de la pompe :', ['augmente', 'diminue', 'ne change pas'], 'augmente', 'Il faut alors fournir plus d’eau avec la même pompe.'),
      ],
    };
  },
};

export const THERMIQUE_TSTL = { id: 'tstl-thermique', sur: 'TSTL · Transferts thermiques', familles: [resistance, flux, puissance, surface] };
export const MACHINES_TSTL = { id: 'tstl-machines', sur: 'TSTL · Machines thermiques', familles: [cop] };
export const REGULATION_TSTL = { id: 'tstl-regulation', sur: 'TSTL · Régulation tout ou rien', familles: [commande, programme, trace, boucle, courbe, etalonnage, debitPompe, utilisation] };

// ═══════════ Transport des fluides ═══════════
const vitesse = {
  id: 'vitesse', court: 'Vitesse', titre: 'Vitesse de l’eau dans une conduite',
  cas: [{ q: '2,0', S: '10' }, { q: '1,5', S: '5,0' }, { q: '0,60', S: '2,0' }, { q: '4,0', S: '20' }, { q: '0,30', S: '1,5' }, { q: '6,0', S: '40' }, { q: '0,90', S: '6,0' }],
  faire(c) {
    const Q = n(c.q) / 1000, S = n(c.S) / 10000, v = Q / S;
    return {
      enonce: `De l’eau circule avec un débit volumique de ${c.q}${NB}L/s dans une conduite de section ${c.S}${NB}cm². Quelle est sa vitesse, en m/s ?`,
      schema: { type: 'conduite', valeurs: [['Q_v', `${c.q} L/s`, null], ['S', `${c.S} cm²`, null], ['v', `${ecrire(v)} m/s`, 'calcul']] },
      lignes: [
        nombre('debit', 'Le débit en m³/s', { avant: `Q_v = ${c.q}${NB}L/s =`, vrai: Q, texte: ecrire(Q), unite: 'm³/s', aide: `1${NB}m³ vaut 1000${NB}L : on divise par 1000.` }),
        nombre('section', 'La section en m²', { avant: `S = ${c.S}${NB}cm² =`, vrai: S, texte: ecrire(S), unite: 'm²', aide: `1${NB}m² vaut 10${NB}000${NB}cm² : on divise par 10${NB}000.`, pieges: [[n(c.S) / 100, 'Ce sont des surfaces : on divise par 10 000, pas par 100.']] }),
        formule('v', ['Q_v'], ['S'], ['Q_v', 'S'], 'Un même débit dans un tube plus étroit donne une vitesse plus grande.'),
        nombre('calcul', 'Le calcul', { fraction: [ecrire(Q), ecrire(S)], avant: 'v =', vrai: v, texte: ecrire(v), unite: 'm/s', aide: 'Divisez le débit en m³/s par la section en m².', pieges: [[n(c.q) / n(c.S), 'Utilisez les valeurs converties.']] }),
      ],
    };
  },
};

const pression = {
  id: 'pression', court: 'Niveau', titre: 'Pression au fond d’une cuve',
  cas: [{ h: '50', rho: '1000', liquide: 'd’eau' }, { h: '120', rho: '1000', liquide: 'd’eau' }, { h: '80', rho: '790', liquide: 'd’éthanol' }, { h: '200', rho: '1025', liquide: 'd’eau de mer' }, { h: '35', rho: '920', liquide: 'd’huile' }, { h: '150', rho: '1260', liquide: 'de glycérol' }, { h: '25', rho: '1000', liquide: 'd’eau' }],
  faire(c) {
    const h = n(c.h) / 100, dP = n(c.rho) * 9.81 * h, hs = ecrire(h);
    return {
      enonce: `Un capteur est placé au fond d’une cuve qui contient ${c.h}${NB}cm ${c.liquide}, de masse volumique ${c.rho}${NB}kg/m³. On prend g = 9,81${NB}N/kg. De combien la pression au fond dépasse-t-elle la pression à la surface, en Pa ?`,
      schema: { type: 'niveau', valeurs: [['h', `${c.h} cm`, 'donnees'], ['ρ', `${c.rho} kg/m³`, 'donnees'], ['ΔP', `${ecrire(dP)} Pa`, 'calcul']] },
      lignes: [
        donnees([['h', `${c.h} cm`], ['ρ', `${c.rho} kg/m³`], ['g', '9,81 N/kg']]),
        nombre('conv', 'La hauteur en mètres', { avant: `h = ${c.h}${NB}cm =`, vrai: h, texte: hs, unite: 'm', aide: `Il y a 100${NB}cm dans 1${NB}m.` }),
        formule('ΔP', ['ρ', 'g', 'h'], [], ['ρ', 'g', 'h'], 'La pression augmente avec la masse volumique, avec g et avec la hauteur de liquide.'),
        nombre('calcul', 'Le calcul', { avant: `ΔP = ${c.rho} × 9,81 × ${hs} =`, vrai: dP, texte: ecrire(dP), unite: 'Pa', aide: 'Multipliez les trois valeurs.', pieges: [[dP * 100, 'Vous avez gardé la hauteur en cm.']] }),
      ],
    };
  },
};

const pompe = {
  id: 'pompe', court: 'Pompe', titre: 'Puissance utile d’une pompe',
  cas: [{ q: '3,6', dP: '2,0' }, { q: '7,2', dP: '1,5' }, { q: '1,8', dP: '3,0' }, { q: '18', dP: '2,4' }, { q: '36', dP: '1,2' }, { q: '5,4', dP: '4,0' }, { q: '10,8', dP: '0,50' }],
  faire(c) {
    const Q = n(c.q) / 3600, dP = n(c.dP) * 1e5, P = dP * Q, Qs = ecrire(Q), dPs = ecrire(dP);
    return {
      enonce: `Une pompe débite ${c.q}${NB}m³/h et augmente la pression du liquide de ${c.dP}${NB}bar. Quelle puissance fournit-elle au liquide, en W ?`,
      schema: { type: 'pompe', valeurs: [['Q_v', `${c.q} m³/h`, null], ['ΔP', `${c.dP} bar`, null], ['P_h', `${ecrire(P)} W`, 'calcul']] },
      lignes: [
        nombre('debit', 'Le débit en m³/s', { fraction: [c.q, '3600'], avant: 'Q_v =', vrai: Q, texte: Qs, unite: 'm³/s', aide: `Il y a 3600${NB}s dans une heure.`, pieges: [[n(c.q) / 60, 'Une heure compte 3600 s, pas 60.']] }),
        nombre('conv', 'La pression en pascals', { avant: `ΔP = ${c.dP}${NB}bar =`, vrai: dP, texte: dPs, unite: 'Pa', aide: `1${NB}bar vaut 100${NB}000${NB}Pa.` }),
        formule('P_h', ['ΔP', 'Q_v'], [], ['ΔP', 'Q_v'], 'La puissance augmente avec la surpression et avec le débit.'),
        nombre('calcul', 'Le calcul', { avant: `P_h = ${dPs} × ${Qs} =`, vrai: P, texte: ecrire(P), unite: 'W', aide: 'Multipliez la pression en Pa par le débit en m³/s.', pieges: [[dP * n(c.q), 'Vous avez gardé le débit en m³/h.'], [n(c.dP) * Q, 'La pression doit être en pascals.']] }),
      ],
    };
  },
};

// ═══════════ Distillation ═══════════
const fractionMolaire = {
  id: 'fraction', court: 'Fraction molaire', titre: 'Fraction molaire en éthanol',
  cas: [{ me: '46', mw: '54' }, { me: '92', mw: '36' }, { me: '23', mw: '81' }, { me: '138', mw: '36' }, { me: '184', mw: '18' }, { me: '69', mw: '63' }, { me: '9,2', mw: '14,4' }],
  faire(c) {
    const ne = n(c.me) / 46, nw = n(c.mw) / 18, x = ne / (ne + nw), nes = ecrire(ne), nws = ecrire(nw), tot = ecrire(ne + nw);
    return {
      enonce: `On prépare un mélange avec ${c.me}${NB}g d’éthanol (M = 46${NB}g/mol) et ${c.mw}${NB}g d’eau (M = 18${NB}g/mol). Quelle est la fraction molaire en éthanol, un nombre sans unité ?`,
      schema: { type: 'ballon', valeurs: [['m_éthanol', `${c.me} g`, null], ['m_eau', `${c.mw} g`, null], ['x', ecrire(x), 'calcul']] },
      lignes: [
        nombre('ne', 'La quantité d’éthanol', { fraction: [c.me, '46'], avant: 'n_éthanol =', vrai: ne, texte: nes, unite: 'mol', aide: 'La quantité de matière est la masse divisée par la masse molaire.' }),
        nombre('nw', 'La quantité d’eau', { fraction: [c.mw, '18'], avant: 'n_eau =', vrai: nw, texte: nws, unite: 'mol', aide: 'La quantité de matière est la masse divisée par la masse molaire.' }),
        nombre('total', 'La quantité totale', { avant: `n_total = ${nes} + ${nws} =`, vrai: ne + nw, texte: tot, unite: 'mol', aide: 'Ajoutez les deux quantités de matière.' }),
        nombre('calcul', 'La fraction molaire', { fraction: [nes, tot], avant: 'x =', vrai: x, texte: ecrire(x), unite: '', aide: 'La quantité d’éthanol divisée par la quantité totale.', pieges: [[ne / nw, 'On divise par la quantité totale, pas par la quantité d’eau.'], [n(c.me) / (n(c.me) + n(c.mw)), 'C’est la fraction massique : ici on compte en moles.']] }),
      ],
    };
  },
};

const rendement = {
  id: 'rendement', court: 'Rendement', titre: 'Rendement d’une distillation',
  cas: [{ F: '10', xF: '0,20', D: '2,0', xD: '0,80' }, { F: '20', xF: '0,10', D: '2,0', xD: '0,75' }, { F: '50', xF: '0,30', D: '15', xD: '0,80' }, { F: '8,0', xF: '0,25', D: '2,0', xD: '0,70' }, { F: '40', xF: '0,15', D: '6,0', xD: '0,85' }, { F: '100', xF: '0,40', D: '45', xD: '0,80' }, { F: '25', xF: '0,20', D: '5,0', xD: '0,82' }],
  faire(c) {
    const nF = n(c.F) * n(c.xF), nD = n(c.D) * n(c.xD), r = 100 * nD / nF, a = ecrire(nF), b = ecrire(nD);
    return {
      enonce: `On distille ${c.F}${NB}mol d’un mélange eau–éthanol de fraction molaire en éthanol ${c.xF}. On recueille ${c.D}${NB}mol de distillat, de fraction molaire en éthanol ${c.xD}. Quelle part de l’éthanol a-t-on récupérée, en % ?`,
      schema: { type: 'distillation', F: `${c.F} mol ; x = ${c.xF}`, D: `${c.D} mol ; x = ${c.xD}`, resultat: `${ecrire(r)} %` },
      lignes: [
        nombre('entree', 'L’éthanol introduit', { avant: `n_F = ${c.F} × ${c.xF} =`, vrai: nF, texte: a, unite: 'mol', aide: 'La quantité d’éthanol est la quantité totale multipliée par la fraction molaire.' }),
        nombre('sortie', 'L’éthanol recueilli', { avant: `n_D = ${c.D} × ${c.xD} =`, vrai: nD, texte: b, unite: 'mol', aide: 'Même calcul avec le distillat.' }),
        formule('η', ['n_D'], ['n_F'], ['n_F', 'n_D'], 'Le rendement compare ce qu’on récupère à ce qu’on avait au départ.'),
        nombre('calcul', 'Le rendement', { fraction: [`${b} × 100`, a], avant: 'η =', vrai: r, texte: ecrire(r), unite: '%', aide: 'Divisez l’éthanol recueilli par l’éthanol introduit, puis multipliez par 100.', pieges: [[100 * n(c.D) / n(c.F), 'Comparez les quantités d’éthanol, pas les quantités totales.']] }),
      ],
    };
  },
};

export const FLUIDES_TSTL = { id: 'tstl-fluides', sur: 'TSTL · Transport des fluides', familles: [vitesse, pression, pompe] };
export const DISTILLATION_TSTL = { id: 'tstl-distillation', sur: 'TSTL · Distillation', familles: [fractionMolaire, rendement] };
