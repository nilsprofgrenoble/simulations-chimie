// « L'aide qui s'efface » : TSTL (SPCL, systèmes et procédés), transferts thermiques et régulation tout ou rien.
import { NB, n, ecrire, donnees, formule, nombre, choix } from './aideModele.js';

const K_W = 'K·W⁻¹';
const e4 = x => ecrire(x, 2, 4);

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
      enonce: `On étudie ${c.paroi}. La température est de ${t(c.Ti)}${NB}°C à l’intérieur et de ${t(c.Te)}${NB}°C à l’extérieur. Sa résistance thermique vaut ${c.R}${NB}K·W⁻¹. Calculez le flux thermique qui la traverse, en W.`,
      schema: { type: 'paroi', valeurs: [['T_int', `${t(c.Ti)} °C`, 'donnees'], ['T_ext', `${t(c.Te)} °C`, 'donnees'], ['R_th', `${c.R} ${K_W}`, 'donnees'], ['Φ', `${ecrire(phi)} W`, 'calcul']] },
      lignes: [
        donnees([['T_int', `${t(c.Ti)} °C`], ['T_ext', `${t(c.Te)} °C`], ['R_th', `${c.R} ${K_W}`]]),
        nombre('conv', 'L’écart de température', { avant: `ΔT = ${chaud[0].replace('-', '−')} − ${moins(chaud[1])} =`, vrai: dT, texte: ecrire(dT), unite: 'K', aide: 'Retirez la température froide de la température chaude. Attention au signe moins.',
          pieges: [[Math.abs(Ti + Te), 'Un écart est une différence. Retirer un nombre négatif revient à l’ajouter.']] }),
        formule('Φ', ['ΔT'], ['R_th'], ['ΔT', 'R_th'], 'Plus la paroi résiste, plus le flux est petit.'),
        nombre('calcul', 'Le calcul', { fraction: [`${ecrire(dT)}`, `${c.R}`], avant: 'Φ =', vrai: phi, texte: ecrire(phi), unite: 'W', aide: 'Divisez l’écart de température par la résistance thermique.', pieges: [[dT * R, 'Ici on divise : la résistance freine le transfert.']] }),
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
      enonce: `Dans un échangeur, ${c.q}${NB}L d’eau par heure entrent à ${c.Te}${NB}°C et ressortent à ${c.Ts}${NB}°C. Un litre d’eau a une masse de 1${NB}kg et sa capacité thermique massique vaut 4180${NB}J·kg⁻¹·K⁻¹. Calculez la puissance reçue par l’eau, en W.`,
      schema: { type: 'echangeur', valeurs: [['q', `${c.q} L/h`, 'donnees'], ['T_e', `${c.Te} °C`, 'donnees'], ['T_s', `${c.Ts} °C`, 'donnees'], ['Φ', `${ecrire(phi)} W`, 'calcul']] },
      lignes: [
        donnees([['q', `${c.q} L/h`], ['T_e', `${c.Te} °C`], ['T_s', `${c.Ts} °C`]]),
        nombre('conv', 'Le débit en kg/s', { fraction: [c.q, '3600'], avant: 'q_m =', vrai: qm, texte: qms, unite: 'kg/s', aide: `1${NB}L d’eau pèse 1${NB}kg, et il y a 3600${NB}s dans une heure.`, pieges: [[n(c.q) / 60, 'Une heure compte 3600 s, pas 60.'], [n(c.q), 'Ce débit est encore par heure.']] }),
        formule('Φ', ['q_m', 'c', 'ΔT'], [], ['q_m', 'c', 'ΔT'], 'La puissance augmente avec le débit, avec la capacité thermique et avec l’échauffement.'),
        nombre('calcul', 'Le calcul', { avant: `Φ = ${qms} × 4180 × (${c.Ts} − ${c.Te}) =`, vrai: phi, texte: ecrire(phi), unite: 'W', aide: 'Calculez d’abord l’écart entre les parenthèses, puis multipliez les trois nombres.',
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
      enonce: `Un échangeur doit transférer une puissance de ${c.P}${NB}kW. Son coefficient global d’échange vaut ${c.U}${NB}W·m⁻²·K⁻¹ et l’écart de température moyen vaut ${c.dT}${NB}K. Quelle surface d’échange faut-il, en m² ?`,
      schema: { type: 'echangeur', valeurs: [['Φ', `${c.P} kW`, 'donnees'], ['U', `${c.U} W·m⁻²·K⁻¹`, 'donnees'], ['ΔT_m', `${c.dT} K`, 'donnees'], ['S', `${ecrire(S)} m²`, 'calcul']] },
      lignes: [
        donnees([['Φ', `${c.P} kW`], ['U', `${c.U} W·m⁻²·K⁻¹`], ['ΔT_m', `${c.dT} K`]]),
        nombre('conv', 'La puissance en watts', { avant: `Φ = ${c.P}${NB}kW =`, vrai: P, texte: Ps, unite: 'W', aide: `1${NB}kW vaut 1000${NB}W.` }),
        formule('S', ['Φ'], ['U', 'ΔT_m'], ['Φ', 'U', 'ΔT_m'], 'Partez de Φ = U × S × ΔT_m et isolez la surface.'),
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
const seuils = {
  id: 'seuils', court: 'Seuils', titre: 'Trouver les deux seuils',
  cas: [
    { quoi: 'une couveuse', c: '37', h: '1,0' }, { quoi: 'un bain-marie', c: '60', h: '4,0' }, { quoi: 'une serre', c: '24', h: '3,0' }, { quoi: 'un aquarium', c: '25', h: '1,0' },
    { quoi: 'une étuve', c: '105', h: '6,0' }, { quoi: 'une pièce', c: '19', h: '2,0' }, { quoi: 'un réacteur', c: '45', h: '5,0' },
  ],
  faire(c) {
    const C = n(c.c), demi = n(c.h) / 2, bas = C - demi, haut = C + demi;
    return {
      enonce: `On régule en tout ou rien la température d’${c.quoi}. La consigne est de ${c.c}${NB}°C et l’hystérésis (écart entre les deux seuils) de ${c.h}${NB}°C, avec des seuils centrés sur la consigne. Quels sont les deux seuils, en °C ?`,
      schema: { type: 'seuils', consigne: `${c.c} °C`, bas: [`${e4(bas)} °C`, 'bas'], haut: [`${e4(haut)} °C`, 'haut'] },
      lignes: [
        donnees([['consigne', `${c.c} °C`], ['hystérésis', `${c.h} °C`]]),
        nombre('demi', 'La moitié de l’hystérésis', { fraction: [c.h, '2'], avant: 'écart =', vrai: demi, texte: ecrire(demi), unite: '°C', aide: 'Les seuils sont centrés : on partage l’hystérésis en deux.' }),
        nombre('bas', 'Le seuil bas', { avant: `seuil bas = ${c.c} − ${ecrire(demi)} =`, vrai: bas, texte: e4(bas), unite: '°C', aide: 'Le seuil bas est sous la consigne.', pieges: [[C - n(c.h), 'On retire la moitié de l’hystérésis, pas la totalité.']] }),
        nombre('haut', 'Le seuil haut', { avant: `seuil haut = ${c.c} + ${ecrire(demi)} =`, vrai: haut, texte: e4(haut), unite: '°C', aide: 'Le seuil haut est au-dessus de la consigne.', pieges: [[C + n(c.h), 'On ajoute la moitié de l’hystérésis, pas la totalité.']] }),
      ],
    };
  },
};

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

const cycle = {
  id: 'cycle', court: 'Cycle', titre: 'Lire un cycle de chauffe',
  cas: [
    { on: '1,5', off: '210' }, { on: '2,0', off: '180' }, { on: '0,50', off: '90' }, { on: '3,0', off: '120' }, { on: '1,5', off: '150' }, { on: '1,0', off: '90' }, { on: '4,0', off: '360' },
  ],
  faire(c) {
    const on = n(c.on) * 60, off = n(c.off), T = on + off, a = 100 * on / T;
    return {
      enonce: `En régime établi, le chauffage d’une enceinte reste allumé ${c.on}${NB}min puis éteint ${c.off}${NB}s, et ainsi de suite. Quelle est la période du cycle, en s, et quelle part du temps le chauffage est-il allumé, en % ?`,
      schema: { type: 'cycle', on: `${c.on} min`, off: `${c.off} s`, part: on / T, periode: [`${ecrire(T)} s`, 'periode'] },
      lignes: [
        donnees([['t_allumé', `${c.on} min`], ['t_éteint', `${c.off} s`]]),
        nombre('conv', 'La durée de chauffe en secondes', { avant: `t_allumé = ${c.on}${NB}min =`, vrai: on, texte: ecrire(on), unite: 's', aide: `1${NB}min vaut 60${NB}s.`, pieges: [[n(c.on) * 100, 'Une minute compte 60 s, pas 100.']] }),
        nombre('periode', 'La période', { avant: `période = ${ecrire(on)} + ${c.off} =`, vrai: T, texte: ecrire(T), unite: 's', aide: 'Un cycle complet : une phase allumée et une phase éteinte.' }),
        nombre('part', 'La part du temps allumé', { fraction: [`${ecrire(on)} × 100`, ecrire(T)], avant: 'part =', vrai: a, texte: ecrire(a), unite: '%', aide: 'Divisez la durée de chauffe par la période, puis multipliez par 100.', pieges: [[100 * on / off, 'On compare à la période entière, pas à la durée éteinte.']] }),
      ],
    };
  },
};

const chateau = {
  id: 'chateau', court: 'Château d’eau', titre: 'Château d’eau : combien de temps la pompe tourne-t-elle ?',
  cas: [
    { S: 400, h1: 10, h2: 20, p: 900, r: 180 }, { S: 500, h1: 12, h2: 18, p: 720, r: 180 }, { S: 400, h1: 8, h2: 13, p: 540, r: 180 }, { S: 600, h1: 10, h2: 15, p: 1260, r: 180 },
    { S: 300, h1: 5, h2: 15, p: 900, r: 360 }, { S: 800, h1: 10, h2: 15, p: 1080, r: 360 }, { S: 500, h1: 10, h2: 22, p: 900, r: 180 },
  ],
  faire(c) {
    const V = c.S * (c.h2 - c.h1) / 1000, q = c.p - c.r, qs = q / 3600, t = V / qs;
    return {
      enonce: `Une cuve de section ${c.S}${NB}cm² est régulée en tout ou rien entre ${c.h1}${NB}cm et ${c.h2}${NB}cm. La pompe apporte ${c.p}${NB}L/h pendant que le robinet, ouvert, laisse sortir ${c.r}${NB}L/h. Combien de temps la pompe reste-t-elle allumée à chaque cycle, en s ?`,
      schema: { type: 'chateau', h1: `${c.h1} cm`, h2: `${c.h2} cm`, pompe: `${c.p} L/h`, robinet: `${c.r} L/h`, temps: [`${ecrire(t)} s`, 'calcul'] },
      lignes: [
        nombre('volume', 'Le volume à remplir, en litres', { avant: `V = ${c.S} × (${c.h2} − ${c.h1})${NB}cm³ =`, vrai: V, texte: ecrire(V), unite: 'L', aide: `Calculez d’abord en cm³, puis divisez par 1000 : 1000${NB}cm³ font 1${NB}L.`, pieges: [[V * 1000, 'C’est le volume en cm³. On le veut en litres.'], [c.S * c.h2 / 1000, 'La pompe ne remplit que la tranche entre les deux seuils.']] }),
        nombre('net', 'Le débit qui remplit vraiment', { avant: `q = ${c.p} − ${c.r} =`, vrai: q, texte: ecrire(q), unite: 'L/h', aide: 'Le robinet continue de vider pendant que la pompe remplit.', pieges: [[c.p + c.r, 'Le robinet retire de l’eau : on soustrait.'], [c.p, 'Il faut aussi tenir compte du robinet.']] }),
        nombre('conv', 'Ce débit en L/s', { fraction: [ecrire(q), '3600'], avant: 'q =', vrai: qs, texte: ecrire(qs), unite: 'L/s', aide: `Il y a 3600${NB}s dans une heure.`, pieges: [[q / 60, 'Une heure compte 3600 s, pas 60.']] }),
        nombre('calcul', 'La durée', { fraction: [ecrire(V), ecrire(qs)], avant: 't =', vrai: t, texte: ecrire(t), unite: 's', aide: 'Divisez le volume à remplir par le débit, en L/s.', pieges: [[V / q, 'Vous avez pris le débit en L/h : la durée serait en heures.'], [V / (c.p / 3600), 'Utilisez le débit qui remplit vraiment (pompe moins robinet).']] }),
      ],
    };
  },
};

export const THERMIQUE_TSTL = { id: 'tstl-thermique', sur: 'TSTL · Transferts thermiques', familles: [resistance, flux, puissance, surface, cop] };
export const REGULATION_TSTL = { id: 'tstl-regulation', sur: 'TSTL · Régulation tout ou rien', familles: [seuils, commande, cycle, chateau] };
