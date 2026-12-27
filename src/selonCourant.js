// ====================================================
//  « SELON VOUS », deuxième série : « la lampe use le courant » (2GT). Trois montages : une lampe, deux lampes, une résistance réglable après la lampe.
//  Dans chaque schéma : a1 et a2, les intensités (A) avant et après les composants, dans le sens du + vers le − ; l, l'éclat de chaque lampe (1 = éclat normal).
//  debut : l'état avant la modification (à t = change) ; coupe : où l'intensité passe de a1 à a2 (après la 1re lampe, ou après la résistance).
//  Mécanique commune, codage et bilans : selonModele.js. Dessins : SelonCourant.jsx.
// ====================================================

/** Petite lampe à incandescence 3,5 V ; 0,20 A : l'intensité augmente moins vite que la tension (le filament chauffe). */
export const U_LAMPE = 3.5, I_LAMPE = 0.2;
export const iLampe = u => I_LAMPE * (u / U_LAMPE) ** 0.55;
/** Intensité (A) d'un circuit en série : pile de tension e, n lampes identiques, résistance r. */
export function iSerie(e, n, r = 0) {
  let bas = 0, haut = U_LAMPE * 2;
  for (let k = 0; k < 60; k++) { const u = (bas + haut) / 2; if (n * u + r * iLampe(u) < e) bas = u; else haut = u; }
  return iLampe(bas);
}
/** Éclat : puissance reçue par la lampe, comparée à sa puissance normale. */
export const eclat = i => (i / I_LAMPE) ** (1 + 1 / 0.55);
const r2 = v => Math.round(v * 100) / 100;

const I0 = I_LAMPE, DEUX = r2(iSerie(U_LAMPE, 2)), GRANDE = r2(iSerie(4.5, 1, 20));
const USURE = { nom: 'La lampe use le courant.', marche: 'La lampe reçoit bien quelque chose : de l’énergie. C’est elle que la pile finit par épuiser.' };
const PILE = { nom: 'La pile donne toujours le même courant.', marche: 'La tension aux bornes de la pile, elle, change très peu.' };
const ORDRE = { nom: 'Le premier est servi d’abord.', marche: 'Dans une file d’attente, c’est vrai : le premier n’est pas gêné par ceux qui suivent.' };

export const COURANT = [
  { cle: 'selon-courant-lampe-doigt', type: 'selon', serie: 'courant', nom: '1. Une pile et une lampe', objet: 'circuit', montage: 'lampe', duree: 4, change: 0, debut: { a1: I0, a2: I0, l: [1] },
    enonce: 'Une lampe est reliée à une pile. Elle brille.',
    question: 'Que fait le courant dans les deux fils ?', vrai: 'Le vrai circuit', note: 'Les flèches montrent le courant. Flèche épaisse : intensité plus grande.',
    options: [
      { a1: I0, a2: 0.1, l: [1], idee: 'usure', aussi: ['arret'], suivi: true, nom: 'plus faible après la lampe', vu: 'Si la lampe usait le courant, l’intensité serait plus petite après elle. Les vrais ampèremètres affichent la même valeur.' },
      { a1: I0, a2: I0, l: [1], ok: true, nom: 'le même avant et après la lampe', vu: 'Les deux ampèremètres affichent la même intensité, avant et après la lampe.' },
      { a1: I0, a2: -I0, l: [1], idee: 'deux', nom: 'un courant part de chaque borne', vu: 'Avec deux courants opposés, l’un des ampèremètres afficherait une valeur négative. Les vrais affichent la même valeur.' },
    ],
    raisons: [
      { txt: 'La lampe consomme du courant pour briller.', idee: 'usure' },
      { txt: 'Le courant qui entre dans la lampe en ressort.', ok: true },
      { txt: 'Le + et le − envoient chacun un courant.', idee: 'deux' },
      { txt: 'Le courant va à la lampe. Après, il est arrivé.', idee: 'arret' },
    ],
    idees: {
      usure: { ...USURE, echoue: 'L’intensité est la même avant et après la lampe : le courant la traverse sans faiblir.' },
      deux: { nom: 'Un courant part de chaque borne.', marche: 'Il faut bien deux fils, un pour chaque borne de la pile.', echoue: 'Il n’y a qu’un seul courant. Hors de la pile, il va de la borne + à la borne −, en traversant la lampe.' },
      arret: { nom: 'Le courant s’arrête à la lampe.', marche: 'La lampe est bien l’endroit où l’énergie électrique est utilisée.', echoue: 'Le courant ressort de la lampe par l’autre fil. Si on coupe ce fil, la lampe s’éteint.' },
    },
    garder: 'Dans un circuit en série, l’intensité est la même partout. La lampe reçoit de l’énergie, mais elle n’use pas le courant.',
    debat: 'Si la lampe gardait du courant, où irait-il ?', reponse: 'Nulle part : rien ne s’accumule dans la lampe. Tout ce qui entre ressort.' },

  { cle: 'selon-courant-deux-doigt', type: 'selon', serie: 'courant', nom: '2. Une deuxième lampe', objet: 'circuit', montage: 'deux', duree: 4, change: 1.2, coupe: 1, debut: { a1: I0, a2: I0, l: [1] },
    enonce: 'Une lampe seule brille fort. On ajoute une lampe identique à la suite, avec la même pile.',
    question: 'Comment brillent les deux lampes ?', vrai: 'Le vrai circuit', note: 'Le mot sous chaque lampe dit comment elle brille.',
    options: [
      { a1: I0, a2: 0.1, l: [1, eclat(0.1)], mots: ['fort', 'faiblement'], idee: 'usure', aussi: ['ordre'], suivi: true, nom: 'la première fort, la deuxième faiblement', vu: 'Si la première lampe usait le courant, elle brillerait plus que la deuxième. Les vraies lampes brillent pareil, moins fort qu’une lampe seule.' },
      { a1: I0, a2: I0, l: [1, 1], mots: ['fort', 'fort'], idee: 'pile', nom: 'les deux aussi fort qu’avant', vu: 'Si la pile donnait toujours le même courant, les deux lampes brilleraient aussi fort qu’avant. Les vraies lampes brillent moins fort.' },
      { a1: DEUX, a2: DEUX, l: [eclat(DEUX), eclat(DEUX)], mots: ['moins fort', 'moins fort'], ok: true, nom: 'les deux pareil, moins fort qu’avant', vu: 'Les deux lampes brillent pareil. L’intensité a diminué dans tout le circuit.' },
    ],
    raisons: [
      { txt: 'La première prend du courant : il en reste moins pour la deuxième.', idee: 'usure' },
      { txt: 'Le courant arrive d’abord à la première lampe.', idee: 'ordre' },
      { txt: 'La pile donne toujours le même courant.', idee: 'pile' },
      { txt: 'Un même courant, plus faible, traverse les deux.', ok: true },
    ],
    idees: {
      usure: { ...USURE, echoue: 'Les deux lampes brillent pareil : elles sont traversées par la même intensité.' },
      ordre: { ...ORDRE, echoue: 'Dans un circuit en série, l’intensité est la même partout. Aucune lampe n’est servie avant l’autre.' },
      pile: { ...PILE, echoue: 'L’intensité dépend de tout ce qui est branché. Avec deux lampes à la suite, elle est plus petite.' },
    },
    garder: 'Deux lampes identiques en série brillent pareil : la même intensité les traverse. En ajoutant une lampe en série, on diminue l’intensité dans tout le circuit.',
    debat: 'Et si on échangeait les deux lampes ?', reponse: 'Rien ne changerait : la même intensité traverse les deux, quel que soit leur ordre.' },

  { cle: 'selon-courant-resistance-doigt', type: 'selon', serie: 'courant', nom: '3. Une résistance après la lampe (quelques semaines plus tard)', objet: 'circuit', montage: 'resistance', duree: 4, change: 1.2, coupe: 2, debut: { a1: I0, a2: I0, l: [1] },
    enonce: 'Une résistance réglable est placée après la lampe. On augmente la valeur de cette résistance.',
    question: 'Que devient le courant avant la lampe, et après la résistance ?', vrai: 'Le vrai circuit', note: 'Un mot par fil : ce que devient l’intensité. Le mot sous la lampe dit comment elle brille.',
    options: [
      { a1: GRANDE, a2: GRANDE, l: [eclat(GRANDE)], mots: ['moins fort'], fils: ['baisse', 'baisse'], ok: true, nom: 'il baisse partout', vu: 'L’intensité baisse partout en même temps, même avant la résistance. La lampe brille moins fort.' },
      { a1: I0, a2: GRANDE, l: [1], mots: ['pareil'], fils: ['pareil', 'baisse'], idee: 'ordre', aussi: ['usure'], suivi: true, nom: 'il baisse seulement après la résistance', vu: 'Si seule la suite du circuit changeait, la lampe brillerait comme avant. La vraie lampe brille moins fort.' },
      { a1: I0, a2: I0, l: [1], mots: ['pareil'], fils: ['pareil', 'pareil'], idee: 'pile', nom: 'rien ne change', vu: 'Si la pile donnait toujours le même courant, rien ne changerait. La vraie intensité baisse, et la lampe brille moins fort.' },
    ],
    raisons: [
      { txt: 'La résistance use le courant qui la traverse.', idee: 'usure' },
      { txt: 'La pile donne toujours le même courant.', idee: 'pile' },
      { txt: 'Il n’y a qu’un courant : s’il change, il change partout.', ok: true },
      { txt: 'Le courant passe dans la lampe avant la résistance.', idee: 'ordre' },
    ],
    idees: {
      usure: { nom: 'La résistance use le courant.', marche: 'La résistance reçoit bien de l’énergie : elle chauffe.', echoue: 'L’intensité est la même avant et après la résistance. C’est dans tout le circuit qu’elle a baissé.' },
      ordre: { ...ORDRE, echoue: 'Dans un circuit en série, une modification à un endroit change l’intensité partout, même avant cet endroit.' },
      pile: { ...PILE, echoue: 'L’intensité dépend de tout ce qui est branché. Quand la résistance augmente, elle diminue.' },
    },
    garder: 'Un circuit en série forme un tout. Si on augmente la résistance, l’intensité baisse partout, avant comme après elle.',
    debat: 'Et si on plaçait la résistance avant la lampe ?', reponse: 'Rien ne changerait : l’ordre des composants en série ne compte pas.' },
];
