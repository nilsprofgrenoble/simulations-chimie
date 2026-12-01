// Exercices ANA, VAL et S'APP de la simulation 328 « Corde vibrante : modes propres » (terminale STL, SPCL, Ondes, séquence 5). Préfixe : cvb-.
// Capacités visées (jamais affichées) : interpréter les modes propres avec le modèle des ondes stationnaires ; établir et exploiter la relation entre la longueur
// d’une corde et la fréquence de ses modes propres ; expliquer le principe des instruments à cordes ; caractériser un son par sa hauteur et son timbre.
// La relation v = √(T/μ) n’est jamais demandée : la célérité est toujours donnée ou seulement comparée qualitativement.
const DOM = 'Corde vibrante';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const CVB_ANA = [
  { id: 'cvb-ana-lambda', schema: { type: 'cvbCorde', n: 3 }, domaine: DOM, titre: 'Longueur d’onde d’un mode propre',
    enonce: 'Une corde de longueur L est fixée à ses deux extrémités. On l’excite à une fréquence qui lui fait former trois fuseaux.', q: 'Quelle est la longueur d’onde λ de l’onde stationnaire ?', options: [
      F('les trois demis de L, soit une fois et demie la longueur de la corde', 'Trois fuseaux font trois demi-longueurs d’onde : λ est plus petite que L, pas plus grande.'),
      V('les deux tiers de L', 'Trois fuseaux, ce sont trois demi-longueurs d’onde : L = 3 × frac(λ|2), donc λ = frac(2L|3).'),
      F('le tiers de la longueur L de la corde', 'Un fuseau est une demi-longueur d’onde : λ est le double de la longueur d’un fuseau, soit frac(2L|3), pas frac(L|3).'),
      F('le double de L, comme pour le mode à un seul fuseau', 'λ = 2L correspond au mode à un seul fuseau. Avec trois fuseaux, λ est plus petite.'),
    ] },
  { id: 'cvb-ana-noeuds', schema: { type: 'cvbCorde', n: 4 }, domaine: DOM, titre: 'Nombre de nœuds',
    enonce: 'Une corde fixée à ses deux extrémités vibre sur un mode propre qui présente quatre fuseaux.', q: 'Combien de nœuds compte-t-on, en comptant les deux extrémités ?', options: [
      F('trois nœuds, seulement ceux de l’intérieur de la corde', 'Il faut compter aussi les deux extrémités, qui sont des nœuds.'),
      F('quatre nœuds, comme le nombre de fuseaux', 'Entre quatre fuseaux, il y a trois nœuds intérieurs ; avec les deux extrémités, cela fait plus de quatre nœuds.'),
      F('huit nœuds, un à chaque extrémité de chaque fuseau', 'Deux fuseaux voisins se partagent un nœud : on ne compte pas deux nœuds par fuseau.'),
      V('cinq nœuds', 'Pour n fuseaux, il y a n + 1 nœuds, extrémités comprises : ici 4 + 1 = 5.'),
    ] },
  { id: 'cvb-ana-fine', schema: { type: 'cvbCorde', n: 1 }, domaine: DOM, titre: 'Quelle corde donne le son le plus aigu ?',
    enonce: 'Deux cordes de même longueur sont tendues avec la même tension : l’une est fine, l’autre plus grosse (de masse linéique plus grande). La célérité des ondes est plus grande sur la corde fine (relation donnée, non exigible).', q: 'Laquelle donne le mode fondamental le plus aigu ?', options: [
      F('la corde grosse, car elle a davantage de matière', 'La fréquence du fondamental augmente avec la célérité : la corde grosse a une célérité plus petite, donc un son plus grave.'),
      V('la corde fine', 'f₁ = frac(v|2L) : à longueur égale, la corde où v est la plus grande (la corde fine) a le fondamental le plus aigu.'),
      F('aucune : les deux cordes ont le même fondamental car L est la même', 'f₁ dépend aussi de la célérité v, qui diffère d’une corde à l’autre.'),
      F('les deux ont le même fondamental, seul le timbre change', 'Le fondamental change : c’est lui qui donne la hauteur du son.'),
    ] },
  { id: 'cvb-ana-timbre', schema: { type: 'cvbSpectre', deux: true }, domaine: DOM, titre: 'Même note, instruments différents',
    enonce: 'Deux instruments à cordes jouent la même note. Les spectres de leurs sons ont le même premier pic (le fondamental) mais des harmoniques d’amplitudes différentes.', q: 'Que peut-on dire de ces deux sons ?', options: [
      F('ils ont des hauteurs différentes et le même timbre', 'Le fondamental est le même : la hauteur est la même. Ce sont les harmoniques qui diffèrent.'),
      F('ils ont des hauteurs différentes et des timbres différents', 'La hauteur est donnée par le fondamental, qui est identique ici.'),
      F('ils ont la même hauteur et le même timbre, car la note est la même', 'Le timbre dépend des amplitudes des harmoniques : elles diffèrent, donc les timbres diffèrent.'),
      V('ils ont la même hauteur et des timbres différents', 'Même fondamental : même hauteur. Harmoniques d’amplitudes différentes : timbres différents.'),
    ] },
];

export const CVB_VAL = [
  P({ id: 'cvb-val-harmonique', schema: { type: 'cvbCorde', n: 3 }, domaine: DOM, niveau: 2, titre: 'Fréquence du mode à trois fuseaux', plausible: false,
    enonce: 'Une élève mesure la fréquence du mode fondamental d’une corde : f₁ = 120 Hz. Elle prévoit pour le mode à 3 fuseaux : « chaque fuseau est plus court, donc la fréquence est divisée par 3 : f₃ = 40 Hz ».',
    reperes: [['Mesure', 'f₁ = 120 Hz'], ['Prévision annoncée', 'f₃ = 40 Hz']],
    ver: 'Les fréquences des modes propres sont f_n = n × f₁ : f₃ = 3 × 120 Hz = 360 Hz. Plus il y a de fuseaux, plus la longueur d’onde est petite et plus la fréquence est grande.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('elle a oublié de convertir des hertz en kilohertz', 'Les deux valeurs sont en hertz : l’erreur n’est pas dans l’unité.'),
      V('elle a divisé par 3 au lieu de multiplier par 3', 'f₃ = 3 × f₁ : le mode à 3 fuseaux est plus aigu que le fondamental.'),
      F('elle aurait dû ajouter 3 Hz à f₁', 'Les fréquences ne s’ajoutent pas : f_n est un multiple de f₁, pas f₁ plus n.'),
    ] }),
  P({ id: 'cvb-val-doigt', schema: { type: 'cvbCorde', n: 1, doigt: true }, domaine: DOM, niveau: 2, titre: 'Un doigt au milieu de la corde', plausible: false,
    enonce: 'Un élève joue un son de fréquence fondamentale 220 Hz sur une corde de guitare à vide. Il appuie ensuite son doigt au milieu de la corde, sans changer la tension, et affirme : « la partie qui vibre est deux fois plus courte, donc le fondamental passe à 110 Hz ».',
    reperes: [['Corde à vide', 'f₁ = 220 Hz'], ['Doigt au milieu', 'longueur vibrante divisée par 2']],
    ver: 'f₁ = frac(v|2L) est inversement proportionnelle à la longueur L. Si L est divisée par 2, f₁ est multipliée par 2 : elle passe à 440 Hz, une octave plus haut.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      F('il aurait dû tenir compte de la tension, qui change quand on appuie', 'L’énoncé dit que la tension ne change pas : l’erreur est ailleurs.'),
      F('il pense que la fréquence d’une corde ne dépend pas de sa longueur', 'Il en tient bien compte, mais dans le mauvais sens.'),
      V('il a oublié que f₁ varie en sens inverse de la longueur', 'Corde deux fois plus courte : fondamental deux fois plus élevé, 440 Hz.'),
    ] }),
];

const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const nf = (v, d = 1) => v.toFixed(d).replace('.', ',');
export const CVB_SAPP = [
  {
    id: 'cvb-sapp-fondamental', schema: () => ({ type: 'cvbCorde', n: 1 }), domaine: DOM, titre: 'Fondamental et modes d’une corde', noms: ['Fréquence du fondamental', 'Fréquence d’un mode propre'],
    gen: () => ({ L: tire([0.4, 0.5, 0.6, 0.8]), v: tire([200, 240, 300, 400]), T: tire([60, 90, 120, 160]), n: tire([2, 3, 4]) }),
    build: epure((p, q) => {
      const tokens = {
        L: tok(`${nf(p.L, 2)} m`, 'Longueur de la corde', p.L, 'm'), v: tok(`${p.v} m/s`, 'Célérité des ondes sur la corde', p.v, 'm/s'), T: tok(`${p.T} N`, 'Tension de la corde', p.T, 'N'), n: tok(`${p.n}`, 'Nombre de fuseaux', p.n, ''),
      };
      const raisons = { T: 'La tension ne sert pas : la célérité est donnée.' };
      const debut = ['Une corde de longueur ', T('L'), ' est fixée à ses deux extrémités et tendue avec une tension de ', T('T'), '. La célérité des ondes sur cette corde est ', T('v'), '. '];
      const f1 = p.v / (2 * p.L);
      return q === 0
        ? { tokens, derivees: ['f₁ = frac(v|2L)'], texte: [...debut, 'Quelle est la fréquence f₁ du mode fondamental ?'], utiles: ['L', 'v'],
          raisons, cherche: { bonne: 'La fréquence du mode fondamental', faux: ['La longueur d’onde du fondamental', 'La tension de la corde', 'Le nombre de fuseaux'] }, manque: null, solution: { txt: 'frac(v|2 × L)', val: f1, u: 'Hz' } }
        : { tokens, derivees: ['f₁ = frac(v|2L)', 'fₙ = n × f₁'], texte: [...debut, 'La corde vibre sur le mode à ', T('n'), ' fuseaux. Quelle est la fréquence de ce mode ?'], utiles: ['L', 'v', 'n'],
          raisons, cherche: { bonne: 'La fréquence du mode à n fuseaux', faux: ['La fréquence du fondamental', 'La longueur d’onde de ce mode', 'La tension de la corde'] }, manque: null, solution: { txt: 'n × frac(v|2 × L)', val: p.n * f1, u: 'Hz' } };
    }),
  },
  {
    id: 'cvb-sapp-longueur', schema: () => ({ type: 'cvbCorde', n: 1, doigt: true }), domaine: DOM, titre: 'Longueur de corde pour une note donnée', noms: ['Longueur de la corde', 'Longueur d’onde du fondamental'],
    gen: () => ({ f: tire([250, 300, 400, 500]), v: tire([200, 300, 400]), mu: tire([0.5, 1, 4]), T: tire([60, 90, 120]) }),
    build: epure((p, q) => {
      const tokens = {
        f: tok(`${p.f} Hz`, 'Fréquence du fondamental voulue', p.f, 'Hz'), v: tok(`${p.v} m/s`, 'Célérité des ondes sur la corde', p.v, 'm/s'), mu: tok(`${nf(p.mu, 1)} g/m`, 'Masse linéique', p.mu, 'g/m'), T: tok(`${p.T} N`, 'Tension de la corde', p.T, 'N'),
      };
      const raisons = { mu: 'La masse linéique ne sert pas : la célérité est donnée.', T: 'La tension ne sert pas : la célérité est donnée.' };
      const debut = ['Une corde, de masse linéique ', T('mu'), ' et tendue à ', T('T'), ', est le siège d’ondes de célérité ', T('v'), '. On veut qu’elle émette un mode fondamental de fréquence ', T('f'), '. '];
      return q === 0
        ? { tokens, derivees: ['L = frac(v|2 × f₁)'], texte: [...debut, 'Quelle longueur de corde faut-il (distance entre les deux extrémités fixes) ?'], utiles: ['v', 'f'],
          raisons, cherche: { bonne: 'La longueur de corde', faux: ['La longueur d’onde du fondamental', 'La tension de la corde', 'La période du fondamental'] }, manque: null, solution: { txt: 'frac(v|2 × f₁)', val: p.v / (2 * p.f), u: 'm' } }
        : { tokens, derivees: ['λ₁ = frac(v|f₁)'], texte: [...debut, 'Quelle est la longueur d’onde de ce mode fondamental ?'], utiles: ['v', 'f'],
          raisons, cherche: { bonne: 'La longueur d’onde du fondamental', faux: ['La longueur de la corde', 'La masse linéique', 'La fréquence du mode à deux fuseaux'] }, manque: null, solution: { txt: 'frac(v|f₁)', val: p.v / p.f, u: 'm' } };
    }),
  },
];
void T;
