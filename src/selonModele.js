// ====================================================
//  « SELON VOUS » : une conception à la fois. L'élève choisit un schéma des forces, dit pourquoi et s'il hésite ; il voit ensuite le vrai
//  mouvement à côté de celui que donnerait son schéma ; l'explication nomme son idée, dit où elle marche et où elle échoue.
//  Série « force » (ici) : l'adhérence force-vitesse (« il faut une force pour avancer »), trois situations. La troisième se reprend des semaines plus tard.
//  Série « courant » (« la lampe use le courant ») : selonCourant.js.
//  Série « limitant » (« les réactifs disparaissent tous ») : selonLimitant.js ; « equilibre » : selonEquilibre.js ; « acides » : selonAcides.js.
//  Modèle sans dessin ; dessins : SelonVous.jsx. Test : node src/selonModele.test.mjs
//  Ajouter une situation : une entrée dans SELON (3 schémas, 4 raisons), son objet dans SelonVous.jsx, son chapitre dans interactifChapitres.js.
// ====================================================
import { COURANT } from './selonCourant.js';
import { LIMITANT } from './selonLimitant.js';
import { EQUILIBRE } from './selonEquilibre.js';
import { ACIDES } from './selonAcides.js';

// Forces : qui l'exerce (écrit au bout de la flèche), direction [vers la droite, vers le haut], valeur (1 = le poids de l'objet)
export const FORCES = {
  terre: { nom: 'Terre', d: [0, -1], n: 1 },
  air: { nom: 'air', d: [0, 1], n: 1 },
  table: { nom: 'table', d: [0, 1], n: 1 },
  avant: { nom: 'vers l’avant', d: [1, 0], n: 1 },
  arriere: { nom: 'vers l’arrière', d: [-1, 0], n: 1 },
  haut: { nom: 'vers le haut', d: [0, 1], n: 1.5 },
  main: { nom: 'main', d: [1, 0], n: 0.8 },
  frottements: { nom: 'frottements', d: [-1, 0], n: 0.8 },
};

const PRINCIPE = 'Il ne faut pas de force pour continuer à avancer : il en faut une pour changer la vitesse.';
// une ponctuation double ne se retrouve jamais seule en début de ligne
const insecables = v => (typeof v === 'string' ? v.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : Array.isArray(v) ? v.map(insecables) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, insecables(x)])) : v);
export const SELON = insecables([
  { cle: 'selon-palet-doigt', type: 'selon', serie: 'force', nom: '1. Le palet qui glisse', objet: 'palet', axe: 'x', v0: 1, acc: 0.6, duree: 4, pas: 0.5,
    enonce: 'Une main a lancé ce palet, puis l’a lâché. Il glisse sur une table à coussin d’air, sans frottement.',
    question: 'Quelles forces agissent sur lui pendant qu’il glisse ?', vrai: 'Le vrai palet',
    options: [
      { forces: ['terre', 'air', 'avant'], idee: 'force', aussi: ['elan'], suivi: true, nom: 'Terre, air et force vers l’avant', vu: 'Avec une force vers l’avant, le palet irait de plus en plus vite. Le vrai palet garde la même vitesse.' },
      { forces: ['terre', 'air'], ok: true, nom: 'Terre et air', vu: 'Les deux palets avancent pareil : la vitesse ne change pas.' },
      { forces: [], idee: 'aucune', nom: 'aucune force', vu: 'Même mouvement. Pourtant la Terre attire toujours le palet, et l’air le soutient : ces deux forces existent, et elles se compensent.' },
    ],
    raisons: [
      { txt: 'Il avance, donc quelque chose le pousse.', idee: 'force' },
      { txt: 'Il garde en lui la force du lancer.', idee: 'elan' },
      { txt: 'Sa vitesse ne change pas, donc les forces se compensent.', ok: true },
      { txt: 'Plus personne ne le touche, donc aucune force n’agit.', idee: 'aucune' },
    ],
    plus: [
      { nom: 'table ordinaire, sans pousser', forces: ['terre', 'table', 'frottements'], acc: -0.4, arret: true, vu: 'Sur une table ordinaire, les frottements ralentissent le palet jusqu’à l’arrêt.' },
      { nom: 'table ordinaire, en poussant', forces: ['terre', 'table', 'frottements', 'main'], acc: 0, vu: 'Ici, il faut pousser pour garder la même vitesse : la main compense les frottements.' },
    ],
    idees: {
      force: { nom: 'Il faut une force pour avancer.', marche: 'Sur une table ordinaire, il faut bien pousser : la main compense les frottements.', echoue: 'Ici, il n’y a pas de frottement, donc rien à compenser. Et plus personne ne pousse le palet.' },
      elan: { nom: 'L’objet garde la force du lancer.', marche: 'Le palet garde bien quelque chose du lancer : sa vitesse.', echoue: 'Une force est exercée par un autre objet. La main ne touche plus le palet : elle n’exerce plus de force.' },
      aucune: { nom: 'Plus de contact, plus de force.', marche: 'La main n’agit plus : c’est vrai.', echoue: 'La Terre attire toujours le palet et l’air le soutient. Ces deux forces se compensent.' },
    },
    garder: `${PRINCIPE} Quand les forces se compensent, le palet continue en ligne droite, à la même vitesse. C’est le principe d’inertie.`,
    debat: 'Quel objet pousserait le palet vers l’avant ?' },

  { cle: 'selon-balle-doigt', type: 'selon', serie: 'force', nom: '2. La balle qui monte', objet: 'balle', axe: 'y', v0: 6, acc: 9.8, duree: 1.2, pas: 0.1, ralenti: 4,
    enonce: 'Une main a lancé cette balle vers le haut, puis l’a lâchée. La balle monte encore. On néglige l’action de l’air.',
    question: 'Quelles forces agissent sur elle pendant qu’elle monte ?', vrai: 'La vraie balle',
    options: [
      { forces: ['terre'], ok: true, nom: 'Terre', vu: 'Les deux balles bougent pareil : elles ralentissent, s’arrêtent un instant, puis redescendent.' },
      { forces: ['terre', 'haut'], idee: 'force', aussi: ['elan'], suivi: true, nom: 'Terre et force vers le haut', vu: 'Avec cette force vers le haut, la balle monterait de plus en plus vite. La vraie balle ralentit, puis redescend.' },
      { forces: [], idee: 'aucune', nom: 'aucune force', vu: 'Sans aucune force, la balle monterait toujours, à la même vitesse. La vraie balle ralentit, puis redescend.' },
    ],
    raisons: [
      { txt: 'Elle monte, donc une force vers le haut l’emporte.', idee: 'force' },
      { txt: 'Seule la Terre agit : la balle ralentit.', ok: true },
      { txt: 'En l’air, rien ne la touche, donc aucune force n’agit.', idee: 'aucune' },
      { txt: 'Elle garde en elle la force de la main.', idee: 'elan' },
    ],
    idees: {
      force: { nom: 'Il faut une force dans le sens du mouvement.', marche: 'Pendant le lancer, c’est vrai : la main pousse la balle vers le haut.', echoue: 'Après le lancer, la main ne touche plus la balle. Seule la Terre agit, vers le bas, même quand la balle monte.' },
      elan: { nom: 'L’objet garde la force du lancer.', marche: 'La balle garde bien quelque chose du lancer : sa vitesse.', echoue: 'Une force est exercée par un autre objet. La main ne touche plus la balle : elle n’exerce plus de force.' },
      aucune: { nom: 'Plus de contact, plus de force.', marche: 'La main n’agit plus : c’est vrai.', echoue: 'La Terre attire la balle à distance, sans la toucher.' },
    },
    garder: 'Une force n’indique pas le sens du mouvement : elle change la vitesse. Ici, le poids est vers le bas : la balle ralentit en montant, puis elle redescend.',
    debat: 'Et tout en haut, quand la balle s’arrête un instant : quelles forces agissent ?', reponse: 'Toujours une seule, le poids. S’il n’agissait plus, la balle resterait en l’air.' },

  { cle: 'selon-sonde-doigt', type: 'selon', serie: 'force', nom: '3. La sonde spatiale (quelques semaines plus tard)', objet: 'sonde', axe: 'x', v0: 1, acc: 0.6, duree: 4, pas: 0.5,
    enonce: 'Très loin de tout astre, une sonde spatiale avance. Ses moteurs viennent de s’éteindre. L’attraction des astres est négligeable.',
    question: 'Quelles forces agissent maintenant sur elle ?', vrai: 'La vraie sonde',
    options: [
      { forces: ['avant'], idee: 'force', aussi: ['elan'], suivi: true, nom: 'force vers l’avant', vu: 'Avec une force vers l’avant, la sonde irait de plus en plus vite. La vraie sonde garde la même vitesse.' },
      { forces: ['arriere'], acc: -0.25, idee: 'frein', nom: 'force vers l’arrière', vu: 'Avec une force vers l’arrière, la sonde ralentirait jusqu’à s’arrêter. La vraie sonde garde la même vitesse.' },
      { forces: [], ok: true, nom: 'aucune force', vu: 'Les deux sondes avancent pareil : en ligne droite, toujours à la même vitesse.' },
    ],
    raisons: [
      { txt: 'Rien ne change sa vitesse : elle continue.', ok: true },
      { txt: 'Moteurs éteints, elle va finir par ralentir.', idee: 'frein' },
      { txt: 'Elle avance, donc quelque chose la pousse.', idee: 'force' },
      { txt: 'Elle garde en elle la force des moteurs.', idee: 'elan' },
    ],
    idees: {
      force: { nom: 'Il faut une force pour avancer.', marche: 'Sur une route, il faut bien un moteur : il compense les frottements.', echoue: 'Dans l’espace, il n’y a pas de frottement, donc rien à compenser.' },
      elan: { nom: 'L’objet garde la force du lancer.', marche: 'La sonde garde bien quelque chose : sa vitesse.', echoue: 'Moteurs éteints, plus rien n’exerce de force sur elle.' },
      frein: { nom: 'Sans moteur, tout finit par s’arrêter.', marche: 'Sur Terre, c’est ce qu’on voit : les frottements ralentissent les objets.', echoue: 'Dans l’espace, rien ne freine la sonde.' },
    },
    garder: `${PRINCIPE} Sans aucune force, la sonde continue en ligne droite, à la même vitesse. C’est le principe d’inertie.`,
    debat: 'Pourquoi une voiture ralentit-elle, moteur coupé, alors que la sonde non ?', reponse: 'La voiture subit des frottements, qui ne sont plus compensés. La sonde n’en subit pas.' },
  ...COURANT,
  ...LIMITANT,
  ...EQUILIBRE,
  ...ACIDES,
]);
/** Ce que l'écran du professeur suit d'une situation à l'autre (options marquées suivi). */
export const SUIVI = { force: 'Schémas avec une force dans le sens du mouvement', courant: 'Schémas où le courant faiblit en chemin', limitant: 'Schémas où le réactif en excès disparaît aussi', equilibre: 'Schémas où une espèce a totalement disparu', acides: 'Schémas qui confondent force, concentration et quantité' };
/** Encart en haut des chapitres : le titre est montré à tous, l'idée testée au seul professeur (elle orienterait l'élève). */
export const PRESENTATION = {
  force: { titre: 'Forces et mouvement', idee: 'Pour bouger, il faut une force vers l’avant.' },
  courant: { titre: 'Le courant dans un circuit', idee: 'La lampe use le courant.' },
  limitant: { titre: 'Le réactif limitant', idee: 'Une transformation consomme tous les réactifs.' },
  equilibre: { titre: 'L’équilibre chimique', idee: 'À l’équilibre, les quantités sont égales.' },
  acides: { titre: 'La force des acides', idee: 'Un acide fort est un acide concentré.' },
};
/** Les situations de la même série, dans l'ordre. */
export const serieDe = a => SELON.filter(b => b.serie === a.serie);

// ---------- mouvement ----------
/** Accélération que donnerait un schéma (option ou « plus »), le long de l'axe de la situation. */
export function accDe(a, o) {
  if (o.acc !== undefined) return o.acc;
  const i = a.axe === 'x' ? 0 : 1;
  return a.acc * o.forces.reduce((s, f) => s + FORCES[f].d[i] * FORCES[f].n, 0);
}
/** Position (m) et vitesse (m/s) à la date t (s). arret : les frottements arrêtent l'objet, ils ne le font pas reculer. */
export function mouvement(a, o, t) {
  const g = accDe(a, o), u = o.arret && g < 0 ? Math.min(t, -a.v0 / g) : t;
  return { x: a.v0 * u + g * u * u / 2, v: a.v0 + g * u };
}
export const vraie = a => a.options.find(o => o.ok);

// ---------- réponse { o, r, s } : schéma, raison, s = 1 si l'élève n'hésite pas ----------
const NR = 4, parOption = NR * 2;
const total = a => a.options.length * parOption;
export const coderSelon = (a, { o, r, s }) => [(o * parOption + r * 2 + (s ? 1 : 0) + 0.5) / total(a), 0.5];
export function decoderSelon(a, [x]) {
  const n = Math.min(total(a) - 1, Math.max(0, Math.floor(x * total(a))));
  return { o: Math.floor(n / parOption), r: Math.floor(n % parOption / 2), s: n % 2 };
}
/** 'juste' : bon schéma et bonne raison ; 'fragile' : bon schéma, autre raison ; 'idee' : le schéma montre une autre idée.
 *  idee : l'idée à discuter avec l'élève (celle de sa raison si elle va avec son schéma, sinon celle du schéma). */
export function lireSelon(a, { o, r }) {
  const O = a.options[o], R = a.raisons[r];
  if (O.ok) return R.ok ? { code: 'juste', idee: null } : { code: 'fragile', idee: R.idee };
  return { code: 'idee', idee: O.aussi?.includes(R.idee) ? R.idee : O.idee };
}
export const zoneSelon = a => { const n = a.options.length, k = a.options.findIndex(o => o.ok); return [k / n, -0.1, (k + 1) / n, 1.1]; };

export function bilanSelon(a, reponses) {
  const l = reponses.map(x => ({ ...x, ...lireSelon(a, x) })), nb = f => l.filter(f).length;
  return { total: l.length, juste: nb(x => x.code === 'juste'), fragile: nb(x => x.code === 'fragile'), suivi: nb(x => a.options[x.o].suivi),
    options: a.options.map((_, o) => nb(x => x.o === o)), raisons: a.raisons.map((_, r) => nb(x => x.r === r)),
    idees: a.options.map((O, o) => ({ o, idee: O.idee, nb: nb(x => x.o === o), surs: nb(x => x.o === o && x.s) })).filter(x => x.idee).sort((x, y) => y.nb - x.nb) };
}
// Deuxième vote fictif : un élève sur deux qui s'était trompé rejoint le bon schéma
export const exemplesApres = a => {
  const bon = coderSelon(a, { o: a.options.findIndex(o => o.ok), r: a.raisons.findIndex(x => x.ok), s: 1 });
  let k = 0;
  return exemplesSelon(a).map(t => (a.options[decoderSelon(a, t).o].ok || k++ % 2 ? t : bon));
};
// Élèves fictifs : l'idée suivie recule d'une situation à l'autre
export const exemplesSelon = a => {
  const ok = a.options.findIndex(o => o.ok), r = i => a.raisons.findIndex(x => x.idee === i), rOk = a.raisons.findIndex(x => x.ok);
  const suivi = a.options.findIndex(o => o.suivi), autre = a.options.findIndex(o => o.idee && !o.suivi), nf = [13, 9, 6][serieDe(a).indexOf(a)];
  const S = a.options[suivi], second = r(S.aussi?.[0] ?? S.idee);
  return Array.from({ length: 24 }, (_, i) => coderSelon(a, i < nf ? { o: suivi, r: i % 3 ? r(S.idee) : second, s: i % 4 ? 1 : 0 }
    : i < nf + 3 ? { o: autre, r: r(a.options[autre].idee), s: i % 2 } : i === nf + 3 ? { o: ok, r: second, s: 0 } : { o: ok, r: rOk, s: i % 3 ? 1 : 0 }));
};

// ---------- circuits ----------
/** État du circuit à la date t : avant la modification, celui de départ ; après, celui du schéma. d1, d2 : chemin parcouru par le courant (A·s) avant et après la coupure. */
export function circuit(a, o, t) {
  const apres = t >= a.change, e = apres ? o : a.debut, u = Math.min(t, a.change), v = Math.max(0, t - a.change);
  return { apres, a1: e.a1, a2: e.a2, l: e.l, d1: a.debut.a1 * u + o.a1 * v, d2: a.debut.a2 * u + o.a2 * v };
}
