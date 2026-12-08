// Exercices ANA, VAL et S'APP « UV-visible et infrarouge » de la terminale STL (SPCL, Chimie et développement durable). Préfixe : uvs-. Rattachés au chapitre « Spectroscopies » (sim 306).
// Capacités visées (jamais affichées) : relier l'énergie d'un photon à la longueur d'onde (E = h c / λ) ; identifier ou confirmer une structure avec des spectres IR ou UV-visible et des données ;
// déterminer une concentration avec une droite d'étalonnage établie par spectrophotométrie.
const DOM = 'Spectroscopies UV-visible et infrarouge : énergie, identification et dosage';
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];
const VERDICT = (ok, ver) => [['Plausible', ok, ver], ['Pas plausible', !ok, ver]];
const P = o => ({ ...o, verdict: VERDICT(o.plausible, o.ver) });

export const UVS_ANA = [
  { id: 'uvs-ana-energie', domaine: DOM, titre: 'Énergie d’un photon quand λ est divisée par 2',
    enonce: 'Un colorant est éclairé par un rayonnement monochromatique de longueur d’onde 600 nm (visible). On le remplace par un rayonnement ultraviolet dont la longueur d’onde est divisée par 2 (300 nm). Relation fournie : E = h·c/λ.', q: 'L’énergie d’un photon est alors :', options: [
      V('multipliée par 2', 'E = h frac(c|λ) : E est inversement proportionnelle à λ, donc λ divisée par 2 multiplie E par 2.'),
      F('divisée par 2', 'Le sens de variation est inversé : E ne varie pas dans le même sens que λ.'),
      F('inchangée, car la célérité de la lumière reste la même', 'La célérité est la même, mais elle n’est pas la seule grandeur de la relation : λ y figure aussi.'),
      F('multipliée par 4', 'Un facteur 4 viendrait d’un carré : λ n’apparaît pas au carré dans la relation.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('E = h frac(c|λ) : E est inversement proportionnelle à la longueur d’onde', 'Avec h et c constantes, E est multipliée par 2 quand λ est divisée par 2.'),
      F('E est proportionnelle à λ : une longueur d’onde plus courte donne moins d’énergie', 'La relation place λ au dénominateur : E ne varie pas dans le même sens que λ.'),
      F('tous les rayonnements monochromatiques transportent la même énergie, puisqu’ils ont la même célérité', 'La célérité est la même dans le vide, mais l’énergie d’un photon dépend de la longueur d’onde.'),
    ] } },
  { id: 'uvs-ana-ir-ester', domaine: DOM, titre: 'Estérification et spectre IR',
    enonce: 'On estérifie l’acide éthanoïque CH₃–COOH avec l’éthanol. Le produit organique purifié est l’éthanoate d’éthyle CH₃–CO–O–CH₂–CH₃, un liquide pur. Données : O–H d’un acide carboxylique 2 500–3 200 cm⁻¹ (très large) ; O–H d’un alcool 3 200–3 600 cm⁻¹ (large) ; C=O d’un acide ou d’un ester 1 700–1 750 cm⁻¹.', q: 'Par rapport au spectre IR de l’acide éthanoïque, ce qui change dans celui du produit purifié, c’est qu’il :', options: [
      V('perd la bande O–H très large, garde une bande C=O', 'Le produit n’a plus de groupe O–H mais possède encore un groupe C=O.'),
      F('perd la bande C=O et garde la bande O–H très large', 'La réaction ne modifie pas la double liaison C=O : sa bande ne peut pas être celle qui disparaît.'),
      F('garde une bande O–H, car l’éthanol apporte son groupe O–H au produit', 'On analyse le produit purifié, pas le mélange : les réactifs ne figurent plus sur son spectre.'),
      F('ne présente plus ni bande O–H ni bande C=O', 'Le groupe C=O ne disparaît pas dans la réaction : le produit absorbe encore dans cette zone.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’estérification remplace le groupe O–H de l’acide par un groupe O–R : le C=O est conservé', 'Dans un ester, le groupe C=O est toujours présent ; seul O–H a disparu.'),
      F('l’estérification transforme le groupe C=O en liaison simple C–O : sa bande disparaît', 'La double liaison C=O n’est pas modifiée par l’estérification.'),
      F('un spectre IR ne permet pas de distinguer un acide d’un ester', 'La bande O–H très large de l’acide est une signature de cette famille : sa présence ou son absence les distingue.'),
    ] } },
  { id: 'uvs-ana-oxydation', domaine: DOM, titre: 'Confirmer une transformation avec l’IR',
    enonce: 'On oxyde le propan-2-ol CH₃–CH(OH)–CH₃ en propanone CH₃–CO–CH₃. On enregistre le spectre IR du produit obtenu après réaction.', q: 'Quel changement du spectre confirme que la transformation a eu lieu ?', options: [
      V('la bande O–H large disparaît et une bande C=O apparaît vers 1 715 cm⁻¹', 'L’alcool devient une cétone : le groupe O–H disparaît et le groupe C=O apparaît.'),
      F('une bande O–H large apparaît vers 3 300 cm⁻¹ et la bande C=O disparaît', 'C’est l’évolution inverse de celle d’une oxydation.'),
      F('une bande C=O apparaît, mais la bande O–H large reste inchangée vers 3 300 cm⁻¹', 'Le produit n’a plus de groupe O–H : la bande large doit disparaître.'),
      F('le spectre ne change pas, car les deux molécules ont trois atomes de carbone', 'Les groupes caractéristiques diffèrent (O–H, puis C=O) : le spectre change.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('l’oxydation d’un alcool secondaire remplace le groupe O–H par un groupe C=O', 'La bande de l’un disparaît, celle de l’autre apparaît.'),
      F('le nombre d’atomes de carbone est conservé : le spectre IR ne change donc pas', 'Un spectre IR renseigne sur les groupes caractéristiques (liaisons), pas sur le nombre de carbones.'),
      F('l’oxydation ajoute de l’oxygène à la molécule : une seconde bande O–H apparaît', 'L’oxygène du produit forme une double liaison C=O ; aucun nouveau groupe O–H n’est créé.'),
    ] } },
  { id: 'uvs-ana-lambdamax', domaine: DOM, titre: 'Étalonner loin du maximum d’absorption',
    enonce: 'On dose un colorant par spectrophotométrie. Son spectre d’absorption présente un maximum à 520 nm. Un élève règle par erreur l’appareil sur 650 nm, où le colorant absorbe 4 fois moins (solutions diluées : A = ε ℓ c est vérifiée aux deux longueurs d’onde).', q: 'Par rapport à la droite d’étalonnage tracée à 520 nm, celle tracée à 650 nm :', options: [
      V('est encore une droite passant par l’origine, mais de pente environ 4 fois plus faible', 'Le coefficient ε est 4 fois plus petit à 650 nm : A = ε ℓ c reste proportionnelle à c, avec une pente plus faible.'),
      F('est la même droite : l’absorbance ne dépend pas de la longueur d’onde', 'ε dépend de la longueur d’onde : le coefficient directeur n’est pas le même aux deux longueurs d’onde.'),
      F('n’est plus une droite, car la loi de Beer-Lambert ne s’applique qu’au maximum d’absorption', 'La proportionnalité à c s’applique à toute longueur d’onde absorbée, tant que la solution est diluée.'),
      F('est une droite de pente environ 4 fois plus grande', 'À 650 nm le colorant absorbe moins : A est plus faible pour la même concentration.'),
    ],
    justification: { q: 'Pourquoi ?', options: [
      V('A = ε ℓ c : ε est divisé par 4, tandis que c et ℓ sont inchangés', 'La pente vaut ε ℓ ; elle est divisée par 4 avec ε.'),
      F('A ne dépend que de la concentration, pas de la longueur d’onde', 'ε est le coefficient d’absorption molaire à une longueur d’onde donnée : il change avec elle.'),
      F('une pente plus faible rend la mesure plus précise, car A est plus petite', 'À même incertitude sur A, une pente plus faible donne une moins bonne sensibilité : c’est pourquoi on travaille au maximum.'),
    ] } },
];

export const UVS_VAL = [
  P({ id: 'uvs-val-energie', domaine: DOM, niveau: 2, titre: 'Énergie d’un photon visible', plausible: false,
    enonce: 'Un photon visible a une longueur d’onde de 500 nm. Un élève calcule son énergie : « E = h frac(c|λ) = frac(6,63×10⁻³⁴ × 3,00×10⁸|500) = 4,0×10⁻²⁸ J. »',
    reperes: [['1 eV', '1,60×10⁻¹⁹ J'], ['Énergie d’une liaison chimique', 'de l’ordre de quelques eV']],
    estimation: { q: 'Quel ordre de grandeur attend-on pour l’énergie d’un photon visible ?', aide: 'Un photon visible a une énergie de quelques électronvolts : convertissez en joules.', conclusion: 'Le résultat de l’élève (4,0×10⁻²⁸ J) est environ 10⁹ fois plus petit que l’ordre de grandeur attendu (10⁻¹⁹ J) : il n’est pas plausible.', options: [
      V('de l’ordre de 10⁻¹⁹ J (quelques eV)', 'Un photon visible porte quelques eV, soit quelques 1,6×10⁻¹⁹ J.'),
      F('de l’ordre de 10⁻²⁸ J', 'Ce serait un milliard de fois moins qu’un électronvolt : trop faible pour modifier une liaison chimique.'),
      F('de l’ordre de 10⁻⁹ J', 'Cette énergie correspond à plusieurs milliards d’eV : c’est celle d’un photon très énergétique, pas d’un photon visible.'),
    ] },
    ver: 'Avec λ = 5,00×10⁻⁷ m : E = frac(1,99×10⁻²⁵|5,00×10⁻⁷) = 4,0×10⁻¹⁹ J, soit environ 2,5 eV : 10⁹ fois plus que le résultat de l’élève.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il n’a pas converti λ en mètres : 500 nm = 5,00×10⁻⁷ m', 'La relation E = h frac(c|λ) exige λ en mètres pour obtenir E en joules.'),
      F('la relation correcte est E = h frac(λ|c) et non E = h frac(c|λ)', 'E = h frac(c|λ) est la bonne relation : l’énergie diminue quand λ augmente.'),
      F('un photon visible a une énergie de l’ordre de 10⁻²⁸ J, donc le résultat est bon', 'Un photon visible porte environ 10⁻¹⁹ J (quelques eV).'),
    ] }),
  P({ id: 'uvs-val-etalonnage', domaine: DOM, niveau: 2, titre: 'Dosage hors de la gamme d’étalonnage', plausible: false,
    enonce: 'Une droite d’étalonnage A = k c est tracée avec des solutions de concentrations 0,10 à 0,50 mmol/L, dont les absorbances vont de 0,20 à 1,00 (k = 2,0 L/mmol). Une solution inconnue donne A = 2,4. Un élève calcule : « c = frac(A|k) = frac(2,4|2,0) = 1,2 mmol/L. »',
    reperes: [['Absorbance A = 1', '10 % de la lumière traverse la solution'], ['Absorbance A = 2', '1 % de la lumière traverse la solution']],
    estimation: { q: 'La concentration trouvée (1,2 mmol/L) se situe où par rapport aux solutions étalons ?', aide: 'Comparez 1,2 mmol/L à la concentration de l’étalon le plus concentré.', conclusion: 'Le résultat se situe plus de deux fois au-dessus du domaine étalonné : l’extrapolation de la droite n’est pas plausible.', options: [
      V('plus de deux fois au-dessus de l’étalon le plus concentré (0,50 mmol/L)', 'frac(1,2|0,50) = 2,4 : la valeur est bien au-delà du domaine où la droite a été établie.'),
      F('à l’intérieur du domaine des étalons', 'Les étalons s’arrêtent à 0,50 mmol/L : comparez cette valeur à 1,2 mmol/L.'),
      F('en dessous de l’étalon le moins concentré (0,10 mmol/L)', 'Cette valeur est supérieure à 0,10 mmol/L : comparez les deux nombres.'),
    ] },
    ver: 'Le calcul c = frac(A|k) est exact, mais A = 2,4 est bien au-delà de la gamme d’étalonnage (1,00 au plus) : la proportionnalité n’est pas vérifiée. Il faut diluer la solution pour que son absorbance soit dans la gamme.',
    q2: 'Quelle est l’erreur de l’élève ?',
    options: [
      V('il utilise la droite hors de sa gamme : il fallait diluer', 'Hypothèse de la loi de Beer-Lambert : solution assez diluée. À A = 2,4, la proportionnalité n’est plus vérifiée ; il faut diluer, mesurer de nouveau, puis tenir compte de la dilution.'),
      F('il a divisé A par k alors qu’il fallait multiplier A par k', 'A = k c donne c = frac(A|k) : le calcul est correct tant que A reste dans la gamme d’étalonnage.'),
      F('il a exprimé la concentration en mmol/L au lieu de mol/L', 'Avec k en L/mmol, la concentration s’exprime en mmol/L : l’unité est cohérente, ce n’est pas l’erreur.'),
    ] }),
  P({ id: 'uvs-val-ir', domaine: DOM, niveau: 1, titre: 'Interpréter une bande IR vers 1 715 cm⁻¹', plausible: true,
    enonce: 'Le spectre IR d’une espèce synthétisée présente une bande intense vers 1 715 cm⁻¹ et aucune bande large vers 3 300 cm⁻¹. Un élève conclut : « C=O (1 650–1 750 cm⁻¹) ; pas de O–H large (alcool : 3 200–3 600 cm⁻¹) : ce n’est ni un alcool ni un acide carboxylique. »',
    reperes: [['Bandes C–H', 'vers 2 800 à 3 000 cm⁻¹'], ['O–H d’un acide carboxylique', 'très large, de 2 500 à 3 200 cm⁻¹']],
    estimation: { q: 'Quelle observation sur le spectre est compatible avec la conclusion de l’élève (un composé carbonylé, ni alcool ni acide) ?', aide: 'Une cétone, un aldéhyde ou un ester ont un C=O mais pas de O–H.', conclusion: 'Le spectre décrit (bande intense vers 1 715 cm⁻¹, aucune bande large vers 3 300 cm⁻¹) correspond bien à ce qu’on attend : la conclusion est plausible.', options: [
      V('une bande intense vers 1 700 cm⁻¹ et aucune bande large au-dessus de 3 100 cm⁻¹', 'C=O sans O–H : c’est ce que décrit l’énoncé.'),
      F('une bande large vers 3 300 cm⁻¹ et aucune bande vers 1 700 cm⁻¹', 'Ce spectre est celui d’un alcool (O–H sans C=O) : l’élève exclut cette famille.'),
      F('une bande très large de 2 500 à 3 200 cm⁻¹ et une bande vers 1 710 cm⁻¹', 'Ce spectre est celui d’un acide carboxylique : l’élève exclut cette famille.'),
    ] },
    ver: 'Le raisonnement est correct : 1 715 cm⁻¹ est dans la zone C=O, et l’absence de bande O–H large exclut un alcool ou un acide carboxylique.',
    q2: 'Que peut-on encore affirmer sur ce produit ?',
    options: [
      V('un composé carbonylé sans O–H (cétone, aldéhyde ou ester)', 'Les zones C=O de ces familles sont proches : il faut d’autres informations pour trancher.'),
      F('c’est forcément une cétone, car 1 715 cm⁻¹ est la valeur d’une cétone', 'Les zones C=O des cétones, des aldéhydes et des esters se chevauchent en partie : le spectre seul ne suffit pas.'),
      F('on ne peut rien dire, car une seule bande ne renseigne sur aucun groupe de la molécule', 'Une bande dans une zone caractéristique permet d’identifier un groupe : ici C=O.'),
    ] }),
];

// ---------- S'APP ----------
const tire = t => t[Math.floor(Math.random() * t.length)];
const NBSP = s => s.replace(/ /g, ' ');
const T = id => ({ t: id });
const tok = (aff, quoi, val, u) => ({ aff: NBSP(aff), quoi, use: { val, u } });
const epure = f => (p, q) => { const b = f(p, q); return { ...b, tokens: Object.fromEntries(Object.entries(b.tokens).filter(([k]) => b.texte.some(t => t && t.t === k))) }; };
const fr = x => String(x).replace('.', ',');
const H = 6.63e-34, C = 3.00e8, E = 1.60e-19;
export const UVS_SAPP = [
  {
    id: 'uvs-sapp-energie', masquees: [0, 1], domaine: DOM, titre: 'Un photon absorbé par un colorant : énergie', noms: ['Énergie du photon en joules', 'Énergie du photon en eV'],
    gen: () => ({ lam: tire([250, 300, 350, 400, 450, 500, 550, 600, 650, 700]), A: tire([0.30, 0.45, 0.60, 0.80]), eps: tire([8.0e3, 1.2e4, 2.5e4, 4.0e4]) }),
    build: epure((p, q) => {
      const tokens = {
        lam: tok(`${p.lam} nm`, 'Longueur d’onde du rayonnement absorbé', p.lam, 'nm'), h: tok('6,63×10⁻³⁴ J·s', 'Constante de Planck', H, 'J·s'), c: tok('3,00×10⁸ m/s', 'Célérité de la lumière dans le vide', C, 'm/s'),
        e: tok('1,60×10⁻¹⁹ J/eV', 'Valeur d’un électronvolt', E, 'J/eV'), A: tok(fr(p.A.toFixed(2)), 'Absorbance mesurée de la solution', p.A, ''),
        eps: tok(`${fr(p.eps >= 1e4 ? (p.eps / 1e4).toFixed(1) : (p.eps / 1e3).toFixed(1))}×10${p.eps >= 1e4 ? '⁴' : '³'} L·mol⁻¹·cm⁻¹`, 'Coefficient d’absorption molaire du colorant', p.eps, 'L·mol⁻¹·cm⁻¹'),
      };
      const debut = ['Une solution d’un colorant (ε = ', T('eps'), ') absorbe un rayonnement de longueur d’onde ', T('lam'), '. Son absorbance mesurée vaut ', T('A'), '. On donne h = ', T('h'), ', c = ', T('c'), ' et la valeur de l’électronvolt : ', T('e'), '. '];
      if (q === 0) return { tokens, derivees: ['λ (en m) = λ (en nm) × 10⁻⁹', 'E = h frac(c|λ)'], texte: [...debut, 'Quelle est l’énergie d’un photon de ce rayonnement, en joules ?'], utiles: ['lam', 'h', 'c'],
        raisons: { A: 'L’absorbance ne change pas l’énergie d’un photon.', eps: 'ε relie l’absorbance à la concentration : il ne sert pas à calculer l’énergie d’un photon.', e: 'L’électronvolt ne sert que si l’énergie est demandée en eV, pas en joules.' },
        cherche: { bonne: 'L’énergie d’un photon (en J)', faux: ['La fréquence du rayonnement (en Hz)', 'L’énergie d’un photon (en eV)', 'La concentration du colorant (en mol/L)'] },
        manque: null, solution: { txt: 'E = h frac(c|λ)', val: H * C / (p.lam * 1e-9), u: 'J' } };
      return { tokens, derivees: ['λ (en m) = λ (en nm) × 10⁻⁹', 'E = h frac(c|λ) (en J)', 'E (en eV) = frac(E (en J)|1,60×10⁻¹⁹)'], texte: [...debut, 'Quelle est l’énergie d’un photon de ce rayonnement, en eV ?'], utiles: ['lam', 'h', 'c', 'e'],
        raisons: { A: 'L’absorbance ne change pas l’énergie d’un photon.', eps: 'ε relie l’absorbance à la concentration : il ne sert pas à calculer l’énergie d’un photon.' },
        cherche: { bonne: 'L’énergie d’un photon (en eV)', faux: ['La concentration du colorant (en mol/L)', 'La fréquence du rayonnement (en Hz)', 'L’énergie totale absorbée par la solution (en J)'] },
        manque: null, solution: { txt: 'E = h frac(c|λ), puis diviser par 1,60×10⁻¹⁹', val: H * C / (p.lam * 1e-9) / E, u: 'eV' } };
    }),
  },
  {
    id: 'uvs-sapp-etalonnage', masquees: [0, 1], schema: () => ({ type: 'spectrophotometre' }), domaine: DOM, titre: 'Un dosage par étalonnage : concentration de la solution mère', noms: ['Concentration de la solution diluée', 'Concentration de la solution mère'],
    gen: () => ({ k: tire([1500, 2000, 2500, 3000, 4000]), A: tire([0.30, 0.45, 0.60, 0.75, 0.90]), f: tire([5, 10, 20]), V: tire([5, 10, 25]), lam: tire([450, 520, 560, 600]) }),
    build: epure((p, q) => {
      const tokens = {
        k: tok(`${fr((p.k / 1000).toFixed(1))}×10³ L/mol`, 'Coefficient directeur de la droite d’étalonnage A = k c', p.k, 'L/mol'), A: tok(fr(p.A.toFixed(2)), 'Absorbance de la solution diluée', p.A, ''),
        f: tok(`${p.f} fois`, 'Facteur de dilution', p.f, ''), V: tok(`${p.V} mL`, 'Volume de la prise d’essai', p.V, 'mL'), lam: tok(`${p.lam} nm`, 'Longueur d’onde de mesure', p.lam, 'nm'),
      };
      const c = p.A / p.k;
      const debut = ['La droite d’étalonnage d’un colorant, tracée à ', T('lam'), ', est A = k c, avec k = ', T('k'), '. Une solution mère est diluée ', T('f'), ' (prise d’essai de ', T('V'), '). La solution diluée a pour absorbance ', T('A'), '. '];
      const rLam = 'La longueur d’onde est déjà prise en compte dans k : la droite a été tracée à cette longueur d’onde.';
      if (q === 0) return { tokens, derivees: ['c = frac(A|k)'], texte: [...debut, 'Quelle est la concentration de la solution diluée, en mol/L ?'], utiles: ['k', 'A'],
        raisons: { f: 'Le facteur de dilution ne sert qu’ensuite, pour remonter à la solution mère.', V: 'Le volume de la prise d’essai ne change pas une concentration : seul le facteur de dilution compte.', lam: rLam },
        cherche: { bonne: 'La concentration de la solution diluée (en mol/L)', faux: ['La concentration de la solution mère (en mol/L)', 'La quantité de matière de la prise d’essai (en mol)', 'Le facteur de dilution'] },
        manque: null, solution: { txt: 'c = frac(A|k)', val: c, u: 'mol/L' } };
      return { tokens, derivees: ['c (diluée) = frac(A|k)', 'c (mère) = c (diluée) × facteur de dilution'], texte: [...debut, 'Quelle est la concentration de la solution mère, en mol/L ?'], utiles: ['k', 'A', 'f'],
        raisons: { V: 'Le volume de la prise d’essai ne change pas une concentration : seul le facteur de dilution compte.', lam: rLam },
        cherche: { bonne: 'La concentration de la solution mère (en mol/L)', faux: ['La concentration de la solution diluée (en mol/L)', 'La quantité de colorant dans la prise d’essai (en mol)', 'L’absorbance de la solution mère'] },
        manque: null, solution: { txt: 'c (mère) = frac(A|k) × facteur de dilution', val: c * p.f, u: 'mol/L' } };
    }),
  },
];
