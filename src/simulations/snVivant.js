// Molécules « vivantes » de « Substitution ou élimination ? » (BTS) : SN2 et E2 en une étape, SN1 et E1 en deux (carbocation).
// Cβ à gauche, Cα à droite ; Br part vers le bas à droite ; le H en anti (opposé à Br) est en haut à gauche de Cβ.
import { molecule, ranger } from "./molVivanteModele.js";

const D = 1.3, CADRE = [-2.5, 1.9];
const pol = (x, y, r, a) => [x + r * Math.cos((a * Math.PI) / 180), y + r * Math.sin((a * Math.PI) / 180)];
// Cβ : Hb (anti) puis deux voisins ; Cα : deux voisins, g2 vers l’arrière et g3 vers l’avant (pour le 2-bromobutane : (R))
const VOISINS = {
  prim: { b: ['C₂H₅', 'H'], a: ['H', 'H'] },
  sec: { b: ['CH₃', 'H'], a: ['H', 'CH₃'] },
  tert: { b: ['H', 'H'], a: ['CH₃', 'CH₃'] },
};
const groupe = (id, lab, x, y, ang) => { const [px, py] = pol(x, y, lab === 'H' ? 0.85 : 1.15, ang); return [id, lab === 'H' ? 'H' : 'R', px, py, lab === 'H' ? {} : { lab }]; };

// etat : angles des deux voisins de Cα ; br : Br encore lié ; nu : groupe fixé sur Cα ; alcene : Hb parti et C=C
function organique(sub, nom, { angles = [290, 355], plan = false, br = false, cation = false, nu = null, angNu = 240, alcene = false }) {
  const v = VOISINS[sub];
  const lourds = [['Cb', 'C', 0, 0], ['Ca', 'C', D, 0, cation ? { q: 1, qA: -90 } : {}], // but-2-ène : l’isomère (E), majoritaire, a ses deux CH₃ de part et d’autre
    groupe('Gb1', v.b[0], 0, 0, alcene ? (sub === 'sec' ? 220 : 140) : 170), groupe('Gb2', v.b[1], 0, 0, alcene ? (sub === 'sec' ? 140 : 220) : 100),
    groupe('Ga2', v.a[0], D, 0, angles[0]), groupe('Ga3', v.a[1], D, 0, angles[1])];
  const liaisons = [['Cb', 'Ca', alcene ? 2 : 1], ['Cb', 'Gb1', 1], ['Cb', 'Gb2', 1], ['Ca', 'Ga2', 1, plan || alcene ? undefined : 'arriere'], ['Ca', 'Ga3', 1, plan || alcene ? undefined : 'coin']];
  if (!alcene) { const [x, y] = pol(0, 0, 0.85, 240); lourds.push(['Hb', 'H', x, y]); liaisons.push(['Cb', 'Hb', 1]); }
  if (br) { const [x, y] = pol(D, 0, 1.2, 60); lourds.push(['Br', 'Br', x, y, { lp: 3, lpA: [-30, 60, 150] }]); liaisons.push(['Ca', 'Br', 1]); }
  if (nu) { const [x, y] = pol(D, 0, 1.2, angNu); nu.ajouter(x, y, angNu, lourds, liaisons); }
  return molecule({ nom, cy: 0, lourds, liaisons });
}

// Le réactif : O avec un ou deux groupes ; pointe = direction (degrés) vers la cible
const ENTITES = {
  HO: { nom: 'ion hydroxyde HO⁻', q: -1, autres: ['H'] },
  tBuO: { nom: 'ion tert-butylate tBuO⁻', q: -1, autres: ['tBu'] },
  H2O: { nom: 'eau', q: 0, autres: ['H', 'H'] },
};
function fragments(re, x, y, dos) {
  // dos : direction opposée à la cible ; les groupes portés par O se placent de ce côté
  const E = ENTITES[re], angs = E.autres.length === 2 ? [dos - 52, dos + 52] : [dos - 25];
  return E.autres.map((lab, i) => groupe(`Nu${i}`, lab, x, y, angs[i]));
}
function reactif(re) {
  const E = ENTITES[re], atomes = fragments(re, 0, 0, 260);
  const lpA = re === 'H2O' ? [0, 75] : [-60, 30, 110];
  return molecule({ nom: E.nom, cy: 0, lourds: [['O', 'O', 0, 0, { q: E.q, lp: E.q ? 3 : 2, lpA, qA: 180 }], ...atomes], liaisons: atomes.map(a => ['O', a[0], 1]) });
}
// O lié à Cα (après substitution) : la charge devient neutre (HO⁻, tBuO⁻) ou positive (eau)
const fixe = re => ({ ajouter(x, y, ang, lourds, liaisons) {
  const E = ENTITES[re], q = E.q + 1, dos = ang === 90 ? 130 : ang === 270 ? 200 : 305;
  const atomes = fragments(re, x, y, dos);
  lourds.push(['O', 'O', x, y, { q, lp: q ? 1 : 2, lpA: q ? [ang === 90 ? 30 : -30] : ang === 270 ? [0, -90] : [0, 180], qA: ang === 90 ? 60 : -80 }], ...atomes);
  liaisons.push(['Ca', 'O', 1], ...atomes.map(a => ['O', a[0], 1]));
} });
// acide conjugué : le réactif qui a capté Hb
function acide(re) {
  const E = ENTITES[re], q = E.q + 1, atomes = fragments(re, 0, 0, 215);
  const [hx, hy] = pol(0, 0, 0.72, 30);
  return molecule({ nom: re === 'HO' ? 'eau' : re === 'H2O' ? 'ion oxonium H₃O⁺' : 'alcool tBuOH', cy: 0,
    lourds: [['O', 'O', 0, 0, { q, lp: q ? 1 : 2, lpA: q ? [100] : [-60, 100], qA: -90 }], ...atomes, ['Hb', 'H', hx, hy]], liaisons: [...atomes.map(a => ['O', a[0], 1]), ['O', 'Hb', 1]] });
}
const bromure = molecule({ nom: 'ion bromure', cy: 0, lourds: [['Br', 'Br', 0, 0, { q: -1, lp: 4, lpA: [-90, 0, 180, 90], qA: -45 }]] });

const nomSubstrat = { prim: '1-bromobutane', sec: '2-bromobutane', tert: '2-bromo-2-méthylpropane' };

// Scènes d’un mécanisme ; face : « dessus » ou « dessous », côté d’attaque du carbocation (SN1)
export function scenesSn(meca, sub, re, face = 'dessus') {
  const substrat = organique(sub, nomSubstrat[sub], { br: true }), nu = reactif(re);
  const prodSN = organique(sub, re === 'H2O' ? 'alcool protoné (perd ensuite H⁺)' : re === 'tBuO' ? 'éther' : 'alcool', { angles: [340, 40], nu: fixe(re) });
  const alcene = organique(sub, 'alcène', { angles: [320, 40], alcene: true });
  const vers = { de: { lp: 'O' }, a: { at: 'Ca' }, dc: -1.5, souple: true }; // la flèche passe au-dessus de la molécule
  const versH = [{ de: { lp: 'O' }, a: { at: 'Hb' }, dc: 0.6 }, { de: { l: ['Cb', 'Hb'] }, a: { l: ['Cb', 'Ca'] }, dc: 0.6 }];
  const part = { de: { l: ['Ca', 'Br'] }, a: { at: 'Br' }, dc: -0.7 };
  if (meca === 'SN2' || meca === 'E2') {
    const sn = meca === 'SN2';
    const d = {
      reactifs: [nu, substrat], produits: sn ? [prodSN, bromure] : [acide(re), alcene, bromure], mobile: 0, attaquant: 'O', cible: sn ? 'Ca' : 'Hb',
      approche: sn ? pol(0, 0, 1.3, 240) : pol(0, 0, 1.0, 235), cadre: CADRE, fleches: sn ? [vers, part] : [...versH, part],
      etapes: ['Une seule étape : les réactifs', sn ? 'Le réactif attaque C, Br part en même temps' : 'H, double liaison et Br : tout change en même temps', 'Produits'],
    };
    const r = ranger(d.reactifs).pos, ca = r.Ca, hb = r.Hb, o = r.O;
    d.viser = (x, y) => {
      const dH = Math.hypot(x - hb.x, y - hb.y), dC = Math.min(Math.hypot(x - ca.x, y - ca.y), Math.hypot(x - (ca.x - 0.65), y - (ca.y - 1.1)));
      if (Math.min(dH, dC) > 1.4 || Math.hypot(x - o.x, y - o.y) < 0.4) return { msg: 'Amenez le réactif sur le carbone qui porte Br, ou sur le H du haut du carbone voisin.' };
      if (dC <= dH && (y - ca.y > 0.5 || x - ca.x > 0.6)) return { msg: 'Pas du côté de Br : le réactif arrive par l’arrière, à l’opposé du groupe partant.' };
      return { id: dC <= dH ? 'Ca' : 'Hb' };
    };
    return [d];
  }
  const cation = organique(sub, 'carbocation', { angles: [320, 40], cation: true });
  const e1 = { reactifs: [substrat], produits: [cation, bromure], cadre: CADRE, fleches: [part], etapes: ['Étape 1, lente : le substrat seul', 'La liaison C–Br se rompt', 'Carbocation plan et ion bromure'] };
  const sn = meca === 'SN1', haut = face === 'dessus';
  const produit = sn ? organique(sub, re === 'H2O' ? 'alcool protoné (perd ensuite H⁺)' : 'alcool', { angles: haut ? [350, 40] : [320, 10], nu: fixe(re), angNu: haut ? 270 : 90 }) : alcene;
  const e2 = {
    reactifs: [nu, cation, bromure], produits: sn ? [produit, bromure] : [acide(re), alcene, bromure], mobile: 0, attaquant: 'O', cible: sn ? 'Ca' : 'Hb',
    approche: sn ? [0, haut ? -1.3 : 1.3] : pol(0, 0, 1.0, 235), cadre: CADRE,
    // attaque par le dessous : le réactif se retourne en approchant, ses groupes vers le bas
    contactPos: sn && !haut ? Object.fromEntries([['O', [0, 1.3]], ...fragments(re, 0, 1.3, 90).map(([id, , x, y]) => [id, [x, y]])]) : undefined,
    fleches: sn ? [{ de: { lp: 'O' }, a: { at: 'Ca' }, dc: haut ? -1.5 : 1.5, souple: true }] : versH,
    etapes: ['Étape 2, rapide : le réactif arrive', sn ? 'Une liaison C–O se forme' : 'Le H est arraché, C=C se forme', 'Produits'],
  };
  const r = ranger(e2.reactifs).pos, ca = r.Ca, hb = r.Hb;
  e2.viser = (x, y) => {
    const dH = Math.hypot(x - hb.x, y - hb.y), dC = Math.hypot(x - ca.x, (y - ca.y) / 1.6);
    if (Math.min(dH, dC) > 1.4) return { msg: 'Amenez le réactif sur le carbone chargé +, ou sur le H du haut du carbone voisin.' };
    if (dH < dC) return { id: 'Hb' };
    if (Math.abs(y - ca.y) < 0.45) return { msg: 'Le carbocation est plan : le réactif l’aborde par le dessus ou par le dessous.' };
    return { id: 'Ca', face: y < ca.y ? 'dessus' : 'dessous' };
  };
  return [e1, e2];
}
