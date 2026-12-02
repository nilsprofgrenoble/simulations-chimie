// Exercices ANA, VAL et S'APP de la simulation 339 « Porteuse et sélection d’une station » (terminale STL, SPCL, Ondes, séquence 16). Préfixe : por-.
// Capacités visées (jamais affichées) : expliquer le rôle d’une porteuse ; relier la sélection d’une station à un filtre passe-bande accordé ; calculer f0 = 1/(2π√LC) et la bande passante ; choisir Q selon la largeur du signal.
import * as M from './porModele.js';
const DOM = 'Porteuse et sélection d’une station';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const POR_ANA = [
  { id: 'por-ana-modul', schema: { type: 'porSchema', type2: 'modul' }, domaine: DOM, titre: 'Ce que fait la modulation d’amplitude',
    enonce: 'Dans une modulation d’amplitude, une porteuse sinusoïdale de haute fréquence est combinée à un message sonore de basse fréquence.', q: 'Que fait varier le message ?', options: [
      V('l’amplitude de la porteuse, qui suit le message', 'L’enveloppe du signal modulé reproduit le message : l’amplitude de la porteuse varie à la fréquence du son.'),
      F('la fréquence de la porteuse, qui augmente avec le son', 'Dans une modulation d’amplitude, c’est l’amplitude qui varie, non la fréquence (c’est la modulation de fréquence).'),
      F('la phase du récepteur, qui se décale avec le temps', 'La phase du récepteur n’intervient pas : c’est le signal émis qui est modulé, à l’émission.'),
      F('rien : le message est simplement ajouté à la porteuse', 'Une simple addition n’est pas une modulation : l’amplitude de la porteuse est multipliée par un facteur qui suit le message.'),
    ] },
  { id: 'por-ana-accord', schema: { type: 'porSchema', type2: 'rlc' }, domaine: DOM, titre: 'Accorder un circuit un peu plus haut',
    enonce: 'Un circuit RLC série est accordé sur une station. On veut maintenant recevoir une station de fréquence plus élevée, en changeant seulement le condensateur variable.', q: 'Comment faut-il modifier la capacité C ?', options: [
      F('l’augmenter : f₀ croît avec C', 'f₀ = frac(1|2π √(LC)) décroît quand C augmente.'),
      F('la laisser telle quelle : seule L fixe la fréquence d’accord', 'C intervient autant que L dans f₀ : changer C déplace f₀.'),
      F('la rendre nulle pour supprimer la contrainte d’accord', 'Avec C = 0, la formule n’a plus de sens : le circuit ne se comporte plus en filtre accordé.'),
      V('la diminuer : f₀ croît quand C diminue', 'f₀ = frac(1|2π √(LC)) : plus C est petit, plus f₀ est grand.'),
    ] },
  { id: 'por-ana-bande', schema: { type: 'porSchema', type2: 'spectre' }, domaine: DOM, titre: 'Une bande passante plus étroite',
    enonce: 'Un circuit accordé sur une station a une fréquence d’accord f₀ et un facteur de qualité Q. On remplace le résistor par un résistor de plus faible résistance, ce qui augmente Q sans changer f₀.', q: 'Que devient la bande passante Δf = f₀ / Q ?', options: [
      F('elle s’élargit, car le circuit « laisse passer » plus de fréquences', 'Δf = frac(f₀|Q) : avec Q plus grand, la bande se resserre.'),
      V('elle se resserre : les stations voisines sont mieux éliminées', 'Q plus grand donne Δf plus petit : le filtre est plus sélectif.'),
      F('elle ne change pas, car f₀ n’a pas changé', 'Δf dépend de f₀ et de Q : si Q change, Δf change aussi.'),
      F('elle se décale vers les hautes fréquences, comme f₀ le ferait', 'f₀ est inchangé : seule la largeur de la bande varie.'),
    ] },
  { id: 'por-ana-voisine', schema: { type: 'porSchema', type2: 'spectre' }, domaine: DOM, titre: 'Station voisine et sélectivité',
    enonce: 'Un récepteur accordé sur une station A capte aussi une station B dont la fréquence est proche. On souhaite mieux éliminer B tout en recevant A.', q: 'Quelle modification du circuit va dans ce sens ?', options: [
      F('élargir la bande passante pour mieux recevoir A', 'Une bande plus large laisse passer davantage B : l’élimination est moins bonne.'),
      F('éloigner f₀ de A pour qu’il soit moins sensible à B', 'Il faut rester accordé sur A : décaler f₀ affaiblirait A.'),
      V('augmenter Q, pour resserrer la bande autour de A', 'Un Q plus grand rend le filtre plus sélectif : B, hors de la bande, est plus atténuée.'),
      F('diminuer Q, car un filtre peu sélectif élimine mieux', 'C’est l’inverse : un filtre peu sélectif (Q petit) laisse passer plus de fréquences voisines.'),
    ] },
];

export const POR_VAL = [
  P({ id: 'por-val-accord', schema: { type: 'porSchema', type2: 'rlc' }, domaine: DOM, niveau: 2, titre: 'Une fréquence d’accord sans 2π', plausible: false,
    enonce: 'Un élève calcule la fréquence d’accord d’un circuit avec L = 220 µH et C = 150 pF. Il écrit f₀ = 1 / √(LC) = 5,5 × 10⁶ Hz et conclut que le circuit reçoit des stations vers 5,5 MHz.',
    reperes: [['Inductance', '220 µH'], ['Capacité', '150 pF'], ['Formule de l’élève', 'f₀ = 1 / √(LC)'], ['Résultat annoncé', '5,5 × 10⁶ Hz']],
    ver: 'La formule de l’accord contient le facteur 2π : f₀ = 1 / (2π √(LC)) ≈ 8,8 × 10⁵ Hz, soit environ 876 kHz. Sans le 2π, on obtient une pulsation (en rad/s), non une fréquence.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il a utilisé des microhenrys au lieu de millihenrys', 'La conversion de µH en H est correcte : l’écart vient de la formule.'),
      V('il a oublié le facteur 2π dans la formule', 'f₀ = 1 / (2π √(LC)) : sans 2π, 1 / √(LC) est la pulsation propre en rad/s.'),
      F('il aurait dû utiliser la résistance R dans la formule', 'La fréquence d’accord ne dépend pas de R : R fixe seulement la largeur de bande (Q).'),
    ] }),
  P({ id: 'por-val-bande', schema: { type: 'porSchema', type2: 'spectre' }, domaine: DOM, niveau: 2, titre: 'Un facteur de qualité trop élevé', plausible: false,
    enonce: 'On veut recevoir une station d’amplitude modulée dont la porteuse est à 900 kHz et le message occupe jusqu’à 3,0 kHz (le signal occupe donc 6,0 kHz de largeur). Un élève choisit un circuit de facteur de qualité Q = 400, soit une bande passante de 2,3 kHz, « pour être très sélectif ».',
    reperes: [['Porteuse', '900 kHz'], ['Largeur du signal modulé', '6,0 kHz'], ['Q choisi', '400'], ['Bande passante', '≈ 2,3 kHz']],
    ver: 'La bande passante f₀ / Q doit être au moins égale à la largeur du signal (2 f_m = 6,0 kHz) : sinon les composantes extérieures du message sont atténuées et le son est déformé. Ici Q devrait être inférieur à 900 / 6,0 = 150.',
    q2: 'Pourquoi ce choix est-il mauvais ?',
    options: [
      V('la bande est plus étroite que le signal : le son se déforme', 'Δf = 2,3 kHz < 6,0 kHz : une partie du message est atténuée.'),
      F('un Q élevé empêche d’accorder le circuit sur la porteuse choisie', 'Q n’empêche pas l’accord : f₀ ne dépend pas de Q.'),
      F('un Q élevé amplifie davantage les stations voisines de la porteuse', 'Au contraire, un Q élevé élimine mieux les stations voisines : le problème est ailleurs.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nbr = (x, d) => M.fr(x, d);
export const POR_SAPP = [
  {
    id: 'por-sapp-accord', schema: () => ({ type: 'porSchema', type2: 'rlc' }), domaine: DOM, titre: 'Fréquence d’accord et capacité pour une station', noms: ['Fréquence d’accord', 'Capacité pour une station'],
    gen: () => { const L = tire([180, 220, 270, 330, 390]), Cp = tire([100, 120, 150, 180, 220]), fs = tire([700, 810, 900, 1000, 1100]), R = tire([8, 12, 15]);
      return { L, Cp, fs, R, f0: M.f0(L * 1e-6, Cp * 1e-12) / 1e3, Cs: M.capaPour(fs * 1e3, L * 1e-6) * 1e12 }; },
    build: epure((p, q) => {
      const tokens = {
        L: tok(`${p.L} µH`, 'Inductance de la bobine', p.L, 'µH'), Cp: tok(`${p.Cp} pF`, 'Capacité du condensateur', p.Cp, 'pF'),
        R: tok(`${p.R} Ω`, 'Résistance du circuit', p.R, 'Ω'), fs: tok(`${p.fs} kHz`, 'Fréquence de la station à recevoir', p.fs, 'kHz'),
      };
      return q === 0
        ? { tokens, derivees: ['f₀ = frac(1|2π √(LC))'], texte: ['Un récepteur utilise un circuit RLC série avec une bobine de ', T('L'), ', un condensateur de ', T('Cp'), ' et un résistor de ', T('R'), '. Une station émet à ', T('fs'), '. Quelle est la fréquence d’accord du circuit ?'], utiles: ['L', 'Cp'],
          raisons: { R: 'La résistance fixe la largeur de la bande passante, pas la fréquence d’accord.', fs: 'La fréquence de la station sert à vérifier l’accord, pas à calculer f₀ avec L et C.' }, cherche: { bonne: 'La fréquence d’accord du circuit', faux: ['La bande passante du circuit', 'La capacité à régler pour la station', 'Le facteur de qualité du circuit'] }, manque: null, solution: { txt: 'frac(1|2π √(L × C))', val: p.f0, u: 'kHz' } }
        : { tokens, derivees: ['C = frac(1|4π² f² L)'], texte: ['Un récepteur utilise un circuit RLC série avec une bobine de ', T('L'), ', un condensateur réglable et un résistor de ', T('R'), '. On veut recevoir une station qui émet à ', T('fs'), ' (le condensateur actuel est de ', T('Cp'), '). Quelle capacité faut-il régler ?'], utiles: ['L', 'fs'],
          raisons: { R: 'La résistance fixe la largeur de la bande passante, pas la fréquence d’accord.', Cp: 'La capacité actuelle est celle d’un autre réglage : on cherche la nouvelle valeur.' }, cherche: { bonne: 'La capacité à régler pour accorder le circuit sur la station', faux: ['La fréquence d’accord actuelle', 'La bande passante du circuit', 'La résistance à utiliser'] }, manque: null, solution: { txt: 'frac(1|4π² f² L)', val: p.Cs, u: 'pF' } };
    }),
  },
  {
    id: 'por-sapp-bande', schema: () => ({ type: 'porSchema', type2: 'spectre' }), domaine: DOM, titre: 'Bande passante et rejet d’une station voisine', noms: ['Bande passante du circuit', 'Rapport des amplitudes à la voisine'],
    gen: () => { const f0 = tire([810, 900, 1008, 1215]), Q = tire([50, 80, 100, 150]), ecart = tire([15, 20, 25, 30]), fm = tire([2.5, 3, 4]); const fb = f0 + ecart; return { f0, Q, ecart, fb, fm, df: f0 / Q, h: M.H(fb, f0, Q) }; },
    build: epure((p, q) => {
      const tokens = {
        f0: tok(`${p.f0} kHz`, 'Fréquence d’accord', p.f0, 'kHz'), Q: tok(`${p.Q}`, 'Facteur de qualité', p.Q, ''),
        fb: tok(`${p.fb} kHz`, 'Fréquence de la station voisine', p.fb, 'kHz'), fm: tok(`${nbr(p.fm, 1)} kHz`, 'Fréquence maximale du message', p.fm, 'kHz'),
      };
      return q === 0
        ? { tokens, derivees: ['Δf = frac(f₀|Q)'], texte: ['Un circuit accordé sur ', T('f0'), ' a un facteur de qualité de ', T('Q'), '. Une station voisine émet à ', T('fb'), ' et le message de la station reçue va jusqu’à ', T('fm'), '. Quelle est la bande passante du circuit ?'], utiles: ['f0', 'Q'],
          raisons: { fb: 'La fréquence de la station voisine sert à son atténuation, pas à la bande passante.', fm: 'La fréquence du message sert à choisir Q, pas à calculer la bande passante.' }, cherche: { bonne: 'La bande passante du circuit', faux: ['La largeur du signal modulé', 'La fréquence d’accord', 'L’atténuation de la station voisine'] }, manque: null, solution: { txt: 'frac(f₀|Q)', val: p.df, u: 'kHz' } }
        : { tokens, derivees: ['H = frac(1|√(1 + Q² (frac(f|f₀) − frac(f₀|f))²))'], texte: ['Un circuit accordé sur ', T('f0'), ' a un facteur de qualité de ', T('Q'), '. Une station voisine émet à ', T('fb'), ' et le message de la station reçue va jusqu’à ', T('fm'), '. Quel est le rapport entre l’amplitude de la voisine et celle de la station reçue, à la sortie ?'], utiles: ['f0', 'Q', 'fb'],
          raisons: { fm: 'La fréquence du message n’intervient pas dans l’atténuation d’une fréquence donnée.' }, cherche: { bonne: 'Le rapport des amplitudes de la station voisine et de la station reçue', faux: ['La bande passante du circuit', 'La largeur du signal modulé', 'Le facteur de qualité nécessaire'] }, manque: null, solution: { txt: 'H(f)', val: p.h, u: '' } };
    }),
  },
];
