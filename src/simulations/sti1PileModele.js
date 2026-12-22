// Sim 477 « Pile : du transfert d'électrons au courant électrique » (première STI2D, chapitre « Oxydo-réduction, corrosion des matériaux, piles »).
// Capacités (BO, annexe 2) : identifier un transfert d'électrons entre des espèces chimiques et en déduire la réaction d'oxydo-réduction ; définir et distinguer oxydant, réducteur,
// oxydation, réduction, couple ; écrire une demi-équation électronique, une équation d'oxydoréduction, les couples étant donnés ; analyser le fonctionnement d'une pile.
// Les tensions à vide sont des valeurs mesurées, données : ni potentiel standard ni relation de Nernst (hors programme en STI2D).
//   Pile zinc-cuivre (Daniell) : 1,10 V (en.wikipedia.org/wiki/Daniell_cell). Les autres : écart des potentiels usuels à 25 °C (−0,76 ; −0,44 ; +0,34 ; +0,80 V).
export const NB = '\u00a0';
export const nbf = (v, d = 2) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');

export const METAUX = {
  zn: { m: 'Zn', nom: 'zinc', z: 2, ion: 'Zn²⁺', de: 'de zinc', le: 'le zinc', Le: 'Le zinc' },
  fe: { m: 'Fe', nom: 'fer', z: 2, ion: 'Fe²⁺', de: 'de fer', le: 'le fer', Le: 'Le fer' },
  cu: { m: 'Cu', nom: 'cuivre', z: 2, ion: 'Cu²⁺', de: 'de cuivre', le: 'le cuivre', Le: 'Le cuivre' },
  ag: { m: 'Ag', nom: 'argent', z: 1, ion: 'Ag⁺', de: 'd’argent', le: 'l’argent', Le: 'L’argent' },
  al: { m: 'Al', nom: 'aluminium', z: 3, ion: 'Al³⁺', de: 'd’aluminium', le: 'l’aluminium', Le: 'L’aluminium' },   // défis seulement
};
// moins : métal du pôle −  ; plus : métal du pôle +  ; U : tension à vide, en volts
export const PILES = {
  zncu: { moins: 'zn', plus: 'cu', U: 1.10 },
  znag: { moins: 'zn', plus: 'ag', U: 1.56 },
  fecu: { moins: 'fe', plus: 'cu', U: 0.78 },
  cuag: { moins: 'cu', plus: 'ag', U: 0.46 },
};
export const nomPile = k => `${METAUX[PILES[k].moins].nom} et ${METAUX[PILES[k].plus].nom}`;
// Ion négatif des deux solutions : nitrate dès qu'il y a des ions argent (le sulfate d'argent est peu soluble), sulfate sinon
export const anion = k => (PILES[k].plus === 'ag' ? 'NO₃⁻' : 'SO₄²⁻');
export const U_LIGNE = 4, NMAX = 6;                                // tension nécessaire au récepteur au bout de la ligne (valeur inventée)

// ── Équations : un membre est une liste de termes [coefficient, espèce, état] ; 'e⁻' est l'électron ──
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
export function multiplicateurs(red, ox) { const a = METAUX[red].z, b = METAUX[ox].z, n = a * b / pgcd(a, b); return { kRed: n / a, kOx: n / b, n }; }
export const oxydation = (id, k = 1) => ({ g: [[k, METAUX[id].m, 's']], d: [[k, METAUX[id].ion, 'aq'], [k * METAUX[id].z, 'e⁻']] });
export const reduction = (id, k = 1) => ({ g: [[k, METAUX[id].ion, 'aq'], [k * METAUX[id].z, 'e⁻']], d: [[k, METAUX[id].m, 's']] });
export function equation(red, ox, kRed, kOx) {
  const m = multiplicateurs(red, ox), a = kRed ?? m.kRed, b = kOx ?? m.kOx;
  return { g: [[a, METAUX[red].m, 's'], [b, METAUX[ox].ion, 'aq']], d: [[a, METAUX[red].ion, 'aq'], [b, METAUX[ox].m, 's']] };
}
export const terme = ([k, e, s], etats = true) => `${k > 1 ? `${k}${NB}` : ''}${e}${etats && s ? `(${s})` : ''}`;
export const texte = (eq, fleche = '→', etats = true) => `${eq.g.map(t => terme(t, etats)).join(' + ')} ${fleche} ${eq.d.map(t => terme(t, etats)).join(' + ')}`;
// Charge d'une espèce lue sur son écriture ; bilan des éléments et des charges d'un membre
const SUP = { '²': 2, '³': 3 };
export function charge(e) { const s = e.match(/([²³]?)([⁺⁻])$/); return s ? (SUP[s[1]] || 1) * (s[2] === '⁺' ? 1 : -1) : 0; }
export function bilan(membre) { const r = { q: 0 }; membre.forEach(([k, e]) => { r.q += k * charge(e); if (e !== 'e⁻') { const x = e.replace(/[²³]?[⁺⁻]$/, ''); r[x] = (r[x] || 0) + k; } }); return r; }

// ── Le voltmètre : tension affichée = potentiel de la borne V moins celui de la borne COM ──
// gauche : métal de gauche ; borneV : 'g' ou 'd'
export function lecture(k, gauche, borneV) { const p = PILES[k], surPlus = (borneV === 'g') === (gauche === p.plus); return surPlus ? p.U : -p.U; }
// Effet de la paroi entre les deux solutions
export const PAROIS = { poreuse: 'terre poreuse', verre: 'verre étanche', aucune: 'aucune paroi' };
export const tensionBanc = (k, paroi) => (paroi === 'poreuse' ? PILES[k].U : 0);
export const tensionSerie = (k, n) => n * PILES[k].U;

// ── Le manipulateur : appuis longs et courts qui se répètent ; ferme = durée totale de circuit fermé depuis t = 0 (les électrons n'avancent que pendant ce temps) ──
const RYTHME = [[0.5, 0], [2.2, 1], [0.45, 0], [0.7, 1], [0.45, 0], [0.7, 1], [0.6, 0]];
export const TOUR = RYTHME.reduce((s, [d]) => s + d, 0), FERME = RYTHME.reduce((s, [d, a]) => s + d * a, 0);
export function manipulateur(t) {
  const x = Math.max(0, t); let r = x % TOUR, f = Math.floor(x / TOUR) * FERME;
  for (const [d, a] of RYTHME) { if (r < d) return { appui: !!a, ferme: f + a * r }; r -= d; f += a * d; }
  return { appui: false, ferme: f };
}

// ── Défis ──
const tire = t => t[Math.floor(Math.random() * t.length)];
export const OBSERVATIONS = [
  { red: 'fe', ox: 'cu', txt: 'Un clou en fer est plongé dans une solution bleue contenant des ions Cu²⁺. Un dépôt rouge recouvre le clou, la couleur bleue pâlit, et un test montre la présence d’ions Fe²⁺.' },
  { red: 'cu', ox: 'ag', txt: 'Un fil de cuivre est plongé dans une solution incolore contenant des ions Ag⁺. Des paillettes grises et brillantes d’argent recouvrent le fil, et la solution devient bleue : des ions Cu²⁺ sont apparus.' },
  { red: 'zn', ox: 'ag', txt: 'Une plaque de zinc est plongée dans une solution contenant des ions Ag⁺. De l’argent se dépose sur la plaque. Un test montre que des ions Zn²⁺ sont apparus dans la solution.' },
  { red: 'al', ox: 'cu', txt: 'Une plaque d’aluminium décapée est plongée dans une solution bleue contenant des ions Cu²⁺. Un dépôt rouge se forme, la solution pâlit, et un test montre la présence d’ions Al³⁺.' },
];
// aucune réaction à multiplicateurs 1 et 1 : la réponse de départ serait déjà juste
export const REACTIONS = [['zn', 'ag'], ['cu', 'ag'], ['fe', 'ag'], ['al', 'cu'], ['al', 'ag'], ['al', 'fe']];
export function tirageDefi(genre, avant) {
  let d;
  for (let i = 0; i < 30; i++) {
    if (genre === 'especes') d = { genre, ...tire(OBSERVATIONS) };
    else if (genre === 'equation') { const [red, ox] = tire(REACTIONS); d = { genre, red, ox, ...multiplicateurs(red, ox) }; }
    else { const k = tire(Object.keys(PILES)), p = PILES[k], gauche = Math.random() < 0.5 ? p.moins : p.plus, borneV = Math.random() < 0.5 ? 'g' : 'd'; d = { genre, k, gauche, droite: gauche === p.moins ? p.plus : p.moins, borneV, lu: lecture(k, gauche, borneV), plus: p.plus, moins: p.moins }; }
    if (JSON.stringify(d) !== JSON.stringify(avant)) return d;
  }
  return d;
}
