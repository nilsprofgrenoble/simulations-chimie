// ====================================================
//  « ÇA MARCHE ENCORE ? » : une intuition n'est pas fausse partout. L'élève trie huit situations : « mon idée marche » ou « elle me trompe ».
//  L'idée gagne une fois sur deux, pour ne pas piéger l'élève à chaque fois.
//  « AVANT / APRÈS LE CHAPITRE » : cinq questions au début, cinq questions jumelles à la fin, sur les mêmes idées. Aucune correction avant.
//  Modèle sans dessin ; écrans : Encore.jsx. Une réponse tient dans un nombre entre 0 et 1 (comme les autres activités « -doigt »).
//  Test : node src/encoreModele.test.mjs
// ====================================================

// v : true = l'idée marche dans cette situation
export const ENCORE = [
  { cle: 'encore-force-doigt', type: 'encore', serie: 'force', niveaux: ['2GT'], nom: 'Il faut pousser pour avancer ?',
    idee: 'Pour avancer, il faut pousser.',
    reponses: ['Oui, il en faut une', 'Non, pas besoin'],
    consigne: 'Pour chaque situation : pour garder la même vitesse en ligne droite, faut-il une force dans le sens du mouvement ?',
    items: [
      { t: 'Une caisse que l’on fait glisser sur du carrelage.', v: true, p: 'Les frottements du sol freinent la caisse : il faut les compenser.' },
      { t: 'Un palet lancé sur une table à coussin d’air, sans frottement.', v: false, p: 'Rien ne le freine : il continue seul.' },
      { t: 'Une sonde spatiale, loin de tout astre.', v: false, p: 'Aucune force ne la freine : elle avance moteur éteint.' },
      { t: 'Un vélo sur une route plate, face au vent.', v: true, p: 'L’air et la route freinent le vélo : il faut pédaler.' },
      { t: 'Un parachutiste, parachute ouvert, qui descend à vitesse constante.', v: true, p: 'Son poids, vers le bas, compense l’action de l’air.' },
      { t: 'Un wagonnet en lévitation magnétique, dans un tube vidé de son air.', v: false, p: 'Sans contact ni air, rien ne le freine.' },
      { t: 'Un chariot plein dans une allée de magasin.', v: true, p: 'Les roues et le sol freinent un peu : sans pousser, il s’arrête.' },
      { t: 'Un boulon qu’un astronaute a lancé, loin de toute planète.', v: false, p: 'La main ne le touche plus et rien ne le freine.' },
    ],
    garder: 'Il faut pousser seulement quand quelque chose freine. Ce n’est pas le mouvement qui demande une force, c’est le frottement qu’il faut compenser.' },
  { cle: 'encore-use-doigt', type: 'encore', serie: 'use', niveaux: ['2GT'], nom: 'En route, est-ce que ça diminue ? (forces et circuits)',
    idee: 'En chemin, ça s’use : ça diminue forcément.',
    reponses: ['Oui, elle diminue', 'Non'],
    consigne: 'Pour chaque situation : la grandeur dont on parle diminue-t-elle ?',
    items: [
      { t: 'La vitesse d’un livre lancé sur une table.', v: true, p: 'Les frottements le freinent.' },
      { t: 'L’intensité du courant, entre avant et après une lampe en série.', v: false, p: 'Elle est la même partout dans la boucle.' },
      { t: 'La vitesse d’une sonde, moteur éteint, loin de tout astre.', v: false, p: 'Rien ne la freine : elle ne change pas.' },
      { t: 'L’énergie chimique d’une pile pendant que la lampe brille.', v: true, p: 'La pile cède de l’énergie : c’est elle qui se vide, pas le courant.' },
      { t: 'La vitesse d’une balle qui tombe, sans air.', v: false, p: 'Son poids agit dans le sens du mouvement : elle augmente.' },
      { t: 'La vitesse d’une balle lancée vers le haut, pendant la montée.', v: true, p: 'Son poids agit à l’opposé du mouvement.' },
      { t: 'Le débit d’eau dans un circuit fermé, après avoir fait tourner un moulin.', v: false, p: 'Toute l’eau repasse : elle a cédé de l’énergie, pas de l’eau.' },
      { t: 'La vitesse d’un cycliste qui arrête de pédaler sur le plat.', v: true, p: 'L’air et la route le freinent.' },
    ],
    garder: 'Le courant ne s’use pas : la même intensité revient à la pile. La vitesse, elle, ne diminue que si une force s’oppose au mouvement.' },
];

// q : question ; ok : bonne réponse ; idee : la réponse que donne l'idée suivie. « Je ne sais pas » est toujours proposé.
export const CHAPITRES_BILAN = {
  forces: { titre: 'forces', sujets: [
    { nom: 'Il faut une force pour avancer.',
      avant: { q: 'Un palet, lancé, glisse sur une table sans frottement. Pour qu’il garde la même vitesse, il faut…', ok: 'rien du tout', idee: 'une force vers l’avant' },
      apres: { q: 'Une sonde avance en ligne droite, moteur éteint, loin de tout astre. Sa vitesse…', ok: 'reste la même', idee: 'diminue peu à peu' } },
    { nom: 'Le plus gros pousse le plus fort.',
      avant: { q: 'Un camion heurte une voiture. La force du camion sur la voiture, comparée à celle de la voiture sur le camion, est…', ok: 'de même valeur', idee: 'plus grande' },
      apres: { q: 'La force de la Terre sur la Lune, comparée à celle de la Lune sur la Terre, est…', ok: 'de même valeur', idee: 'plus grande' } },
    { nom: 'Le poids et la masse, c’est pareil.',
      avant: { q: 'Un astronaute de 80 kg va sur la Lune. Sa masse…', ok: 'reste de 80 kg', idee: 'diminue' },
      apres: { q: 'On emporte un rocher sur la Lune. Qu’est-ce qui ne change pas ?', ok: 'sa masse', idee: 'son poids' } },
    { nom: 'Dans l’espace, il n’y a plus de gravité.',
      avant: { q: 'Dans la station spatiale, les astronautes flottent. La Terre les attire-t-elle ?', ok: 'oui, presque autant qu’au sol', idee: 'non, il n’y a plus de gravité' },
      apres: { q: 'Un satellite tourne autour de la Terre, moteur éteint. La Terre…', ok: 'l’attire, ce qui courbe sa trajectoire', idee: 'ne l’attire plus, il est dans l’espace' } },
    { nom: 'Un objet immobile n’exerce pas de force.',
      avant: { q: 'Un livre est posé sur une table. La table exerce-t-elle une force sur le livre ?', ok: 'oui, vers le haut', idee: 'non, elle ne bouge pas' },
      apres: { q: 'Une lampe est suspendue, immobile. Que fait le fil ?', ok: 'il tire la lampe vers le haut', idee: 'aucune force, il l’empêche seulement de tomber' } },
  ] },
  circuits: { titre: 'circuits', sujets: [
    { nom: 'La lampe use le courant.',
      avant: { q: 'Une lampe brille dans une boucle. Le courant après la lampe, comparé à avant, est…', ok: 'le même', idee: 'plus faible' },
      apres: { q: 'Deux lampes identiques sont en série. La seconde reçoit…', ok: 'le même courant que la première', idee: 'moins de courant que la première' } },
    { nom: 'La pile fournit toujours le même courant.',
      avant: { q: 'On ajoute une seconde lampe en dérivation. Le courant fourni par la pile…', ok: 'augmente', idee: 'ne change pas' },
      apres: { q: 'On branche un appareil de plus sur une multiprise. Le courant dans son cordon…', ok: 'augmente', idee: 'ne change pas' } },
    { nom: 'Au nœud, le courant se partage en parts égales.',
      avant: { q: 'Deux branches en dérivation ont des résistances différentes. Le courant se partage…', ok: 'davantage vers la petite résistance', idee: 'moitié, moitié' },
      apres: { q: 'En dérivation : 10 Ω et 100 Ω. Les deux intensités sont…', ok: 'différentes, plus grande dans 10 Ω', idee: 'égales' } },
    { nom: 'Ce qui est après la lampe n’agit pas sur elle.',
      avant: { q: 'On ajoute une résistance en série, après la lampe. La lampe…', ok: 'brille moins', idee: 'brille pareil, la résistance est après' },
      apres: { q: 'Une résistance en série avant la lampe, ou après la lampe. L’effet sur la lampe est…', ok: 'le même dans les deux cas', idee: 'plus fort si elle est avant' } },
    { nom: 'Sans courant, pas de tension.',
      avant: { q: 'L’interrupteur est ouvert. La tension aux bornes de la pile…', ok: 'existe toujours', idee: 'est nulle, rien ne circule' },
      apres: { q: 'Une pile neuve est posée sur la table, rien n’est branché. Entre ses bornes…', ok: 'il y a une tension', idee: 'il n’y a pas de tension' } },
  ] },
};
const NIVEAU_BILAN = ['2GT'];
export const BILANS = Object.keys(CHAPITRES_BILAN).flatMap(chap => ['avant', 'apres'].map(moment => ({
  cle: `bilan-${chap}-${moment}-doigt`, type: 'bilan', chap, moment, niveaux: NIVEAU_BILAN,
  nom: `${moment === 'avant' ? 'Avant' : 'Après'} le chapitre : ${CHAPITRES_BILAN[chap].titre} (5 questions)`,
  sujets: CHAPITRES_BILAN[chap].sujets })));

const rang = (x, n) => Math.min(n - 1, Math.max(0, Math.floor(x * n)));
const point = (n, total) => [Math.round((n + 0.5) / total * 1e6) / 1e6, 0.5];

// ---------- « Ça marche encore ? » : réponse = un booléen par situation (true = « ça marche ») ----------
export const coderEncore = (a, rep) => point(rep.reduce((n, v, i) => n + (v ? 1 << i : 0), 0), 1 << a.items.length);
export function decoderEncore(a, [x]) {
  const n = rang(x, 1 << a.items.length);
  return a.items.map((_, i) => !!(n >> i & 1));
}
export function bilanEncore(a, traces) {
  const reps = traces.map(t => decoderEncore(a, t));
  return { total: reps.length, sansFaute: reps.filter(r => r.every((v, i) => v === a.items[i].v)).length,
    items: a.items.map((x, i) => ({ ...x, justes: reps.filter(r => r[i] === x.v).length, marche: reps.filter(r => r[i]).length })) };
}

// ---------- avant / après : réponse = un choix par question (0 : bonne réponse, 1 : l'idée, 2 : je ne sais pas) ----------
export const coderBilan = (a, rep) => point(rep.reduce((n, c, i) => n + c * 3 ** i, 0), 3 ** a.sujets.length);
export function decoderBilan(a, [x]) {
  const n = rang(x, 3 ** a.sujets.length);
  return a.sujets.map((_, i) => Math.floor(n / 3 ** i) % 3);
}
/** Par idée, le nombre d'élèves qui la suivent, qui répondent juste, qui ne savent pas. */
export function bilanBilan(a, traces) {
  const reps = traces.map(t => decoderBilan(a, t)), nb = (i, c) => reps.filter(r => r[i] === c).length;
  return { total: reps.length, sujets: a.sujets.map((s, i) => ({ nom: s.nom, juste: nb(i, 0), idee: nb(i, 1), nsp: nb(i, 2) })) };
}
/** Ordre d'affichage des trois choix : la bonne réponse et l'idée changent de place d'une question à l'autre ; « Je ne sais pas » reste en bas. */
export const ordreChoix = (a, i) => ((i + (a.moment === 'apres' ? 1 : 0)) % 2 ? [1, 0, 2] : [0, 1, 2]);

// ---------- ce que le professeur garde sur son appareil, sans aucun nom ----------
export const CLE_BILANS = 'paillasse-avant-apres';
export function lireBilans(st = globalThis.localStorage) {
  try { const l = JSON.parse(st.getItem(CLE_BILANS)); return Array.isArray(l) ? l : []; } catch { return []; }
}
/** Enregistre (ou met à jour) les totaux d'une séance « avant ». memo : la question lancée. */
export function garderBilan({ memo, chap, classe, total, idees, date }, st = globalThis.localStorage) {
  const liste = [...lireBilans(st).filter(x => x.memo !== memo), { memo, chap, classe: classe || null, total, idees, date }].slice(-60);
  try { st.setItem(CLE_BILANS, JSON.stringify(liste)); return true; } catch { return false; }
}
/** Les « avant » du même chapitre et de la même classe (un par séance : deux demi-groupes en laissent deux), du plus ancien au plus récent. */
export const avantsDe = (chap, classe, st) => lireBilans(st).filter(x => x.chap === chap && x.classe === (classe || null)).sort((a, b) => a.date - b.date);
/** Le plus récent. */
export const avantDe = (chap, classe, st) => avantsDe(chap, classe, st).pop() || null;

// ---------- exemples d'élèves fictifs ----------
const hasard = n => (Math.sin(n * 12.9898) * 43758.5453 % 1 + 1) % 1;
export const exemplesEncore = a => Array.from({ length: 24 }, (_, n) => coderEncore(a, a.items.map((x, i) => (hasard(n * 11 + i + 1) < (x.v ? 0.9 : 0.45) ? x.v : !x.v))));
export const exemplesBilan = a => Array.from({ length: 24 }, (_, n) => coderBilan(a, a.sujets.map((_, i) => {
  const h = hasard(n * 7 + i + 3);
  return h < (a.moment === 'avant' ? 0.55 : 0.2) ? 1 : h < (a.moment === 'avant' ? 0.65 : 0.25) ? 2 : 0;
})));
