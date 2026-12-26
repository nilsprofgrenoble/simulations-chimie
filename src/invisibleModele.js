// ====================================================
//  DESSINE L'INVISIBLE : modèle du bécher à l'échelle des ions (brique src/DessineInvisible.jsx).
//  Une situation D décrit le titrage avec de petits nombres entiers d'entités :
//   especes  { cle: { f: formule, q: charge, couleur, molecule? } }     depart  { cle: nombre }    goutte  { cle: nombre } (un ajout)
//   reactifs, produits { cle: nombre stœchiométrique } (l'eau n'est pas dessinée)     moments [{ cle, titre, ajouts }]
//   titrant « la soude » ; regle : une phrase qui dit ce que la réaction consomme ; eau : ce qui se forme sans être dessiné (« 2 H₂O »)
//  La réaction est totale (hypothèse d'un titrage au lycée). Tout le reste (attendu, critères, phrases, film) s'en déduit.
// ====================================================
export const NB_PLACES = 20;
const alea = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
export const PLACES = Array.from({ length: NB_PLACES }, (_, i) => [29 + (i % 5) * 40.5 + alea(i, 1) * 2, 75 + Math.floor(i / 5) * 37.5 + alea(i, 2) * 3]);
// ordre de remplissage : les ions ajoutés à la suite ne se retrouvent pas rangés côte à côte
export const ORDRE = [6, 13, 3, 15, 9, 1, 17, 11, 4, 18, 7, 10, 0, 14, 8, 16, 2, 12, 5, 19];

const n = (c, k) => c?.[k] || 0;
const cles = o => Object.keys(o || {});
export const compter = liste => (liste || []).reduce((c, k) => { if (k) c[k] = n(c, k) + 1; return c; }, {});
export const charge = (D, c) => cles(D.especes).reduce((s, k) => s + D.especes[k].q * n(c, k), 0);
export const total = c => cles(c).reduce((s, k) => s + c[k], 0);
export const verses = (D, ajouts) => Object.fromEntries(cles(D.goutte).map(k => [k, D.goutte[k] * ajouts]));

// composition après les ajouts : tout mélanger, puis faire réagir jusqu'à épuisement d'un réactif
export function attendu(D, ajouts) {
  const v = verses(D, ajouts), c = {};
  for (const k of cles(D.especes)) c[k] = n(D.depart, k) + n(v, k);
  const x = Math.min(...cles(D.reactifs).map(k => Math.floor(c[k] / D.reactifs[k])));
  for (const k of cles(D.reactifs)) c[k] -= x * D.reactifs[k];
  for (const k of cles(D.produits)) c[k] += x * D.produits[k];
  return c;
}
const reagit = (D, k) => n(D.reactifs, k) > 0 || n(D.produits, k) > 0;
export const spectateurs = D => cles(D.depart).filter(k => !reagit(D, k) && !n(D.goutte, k));
export const apportes = D => cles(D.goutte).filter(k => !reagit(D, k));

// ---------- état gardé : une liste de NB_PLACES cases (clé d'espèce ou null) par moment ----------
export const vide = () => Array(NB_PLACES).fill(null);
export const listeValide = (D, l) => Array.isArray(l) && l.length === NB_PLACES && l.every(k => k === null || !!D.especes[k]);
export function ajouter(l, k) { const i = ORDRE.find(j => !l[j]); return i === undefined ? l : l.map((x, j) => (j === i ? k : x)); }
export function enlever(l, k) { const i = [...ORDRE].reverse().find(j => l[j] === k); return i === undefined ? l : l.map((x, j) => (j === i ? null : x)); }

// ---------- critères ----------
// Tolérance : à une entité près, l'idée est jugée juste (code « presque », on invite à recompter). Ce qui est jugé est l'idée :
// l'ion est-il encore là, a-t-il disparu ? La neutralité, elle, est exacte, puisque c'est l'outil de vérification de l'élève.
const nombre = (g, e) => (g === e ? 'juste' : g === 0 ? 'absent' : Math.abs(g - e) <= 1 ? 'presque' : g > e ? 'trop' : 'manque');
const PIRE = ['juste', 'presque', 'trop', 'manque', 'absent'];
const pire = (ks, c, a) => ks.map(k => ({ k, code: nombre(n(c, k), a[k]) })).sort((x, y) => PIRE.indexOf(y.code) - PIRE.indexOf(x.code))[0];
const OK = ['juste', 'presque'];

export function juger(D, ajouts, c) {
  const a = attendu(D, ajouts), res = [], poser = (cle, code, plus) => res.push({ cle, code, ok: OK.includes(code), ...plus });
  const sp = spectateurs(D), ap = apportes(D), re = cles(D.reactifs), pr = cles(D.produits);
  if (sp.length) { const p = pire(sp, c, a); poser('spectateurs', p.code, { k: p.k }); }
  if (ap.length) { const p = pire(ap, c, a); poser('verses', p.code, { k: p.k }); }
  // la réaction : les réactifs d'abord (ce qui doit rester, ce qui doit avoir disparu), puis les produits
  const reste = re.find(k => a[k] > 0), intrus = re.filter(k => a[k] === 0 && n(c, k) > 0);
  if (re.every(k => n(c, k) > 0)) poser('reaction', 'ensemble', { reste });
  else if (intrus.length) poser('reaction', 'intrus', { k: intrus[0], reste });
  else if (reste && !n(c, reste)) poser('reaction', 'epuise', { k: reste, reste });
  else {
    const p = pire([...(reste ? [reste] : []), ...pr.filter(k => a[k] > 0)], c, a);
    poser('reaction', p ? p.code : 'juste', { k: p?.k, reste });
  }
  const q = charge(D, c);
  if (!D.sansCharge) poser('neutralite', total(c) === 0 ? 'vide' : q === 0 ? 'juste' : 'charge', { q });
  return res;
}
export const reussi = js => js.every(j => j.ok);

// ---------- phrases ----------
const mol = (D, k) => !!D.especes[k]?.molecule;      // k peut manquer : la phrase correspondante n'est alors pas celle qui est choisie
const s = x => (x > 1 ? 's' : '');
export const nomEspece = (D, k, x = 2) => `${D.especes[k]?.solide ? 'grain' : mol(D, k) ? 'molécule' : 'ion'}${s(x)}\u00a0${D.especes[k]?.f}`;
// les pastilles sont des moles : toute quantité chiffrée s'écrit en mol
const qte = (D, k, x) => `${x}\u00a0mol ${/^[AEIOU]/.test(D.especes[k]?.f) ? 'd’' : 'de '}${D.especes[k]?.f}`;
const lesN = (D, k, x) => (x > 1 ? `les ${qte(D, k, x)}` : `la mole ${/^[AEIOU]/.test(D.especes[k]?.f) ? 'd’' : 'de '}${D.especes[k]?.f}`);
const fem = (D, k) => mol(D, k) && !D.especes[k]?.solide;
const de = (D, k) => (mol(D, k) ? 'de ' : 'd’') + nomEspece(D, k), ils = (D, k) => (fem(D, k) ? 'elles' : 'ils');
const des = (D, k) => `des ${nomEspece(D, k)}`, les = (D, k) => `les ${nomEspece(D, k)}`;
const Maj = t => t[0].toUpperCase() + t.slice(1);
export const TITRES = { spectateurs: 'Les ions spectateurs', verses: 'Ce qui est versé', reaction: 'La réaction', neutralite: 'La neutralité' };

export function phrase(D, ajouts, j) {
  const a = attendu(D, ajouts), v = verses(D, ajouts), k = j.k, re = cles(D.reactifs), titre = re.find(x => n(D.depart, x)), titrant = re.find(x => n(D.goutte, x));
  if (j.cle === 'spectateurs') return {
    juste: `${Maj(lesN(D, k, a[k]))} du départ ${a[k] > 1 ? 'sont toujours là : elles ne réagissent' : 'est toujours là : elle ne réagit'} pas.`,
    presque: `${les(D, k)} sont bien restés dans le bécher. Recomptez-les : leur nombre n’a pas changé depuis le départ.`,
    absent: `il n’y a plus ${de(D, k)} dans votre bécher. Cherchez-les dans l’équation de la réaction : peuvent-ils disparaître ?`,
    trop: `il y a trop ${de(D, k)}. En verse-t-on pendant le titrage ?`,
    manque: `il manque ${des(D, k)}. Cherchez-les dans l’équation de la réaction : peuvent-ils disparaître ?`,
  }[j.code];
  if (j.cle === 'verses') return {
    juste: `${Maj(lesN(D, k, a[k]))} apportée${s(a[k])} par ${D.titrant} ${a[k] > 1 ? 'sont toutes' : 'est'} dans le bécher.`,
    presque: `${les(D, k)} versés sont bien dans le bécher. Recomptez-les : on en a versé ${a[k]}\u00a0mol.`,
    absent: `${D.titrant} apporte aussi ${des(D, k)}. Où sont-${ils(D, k)} passé${mol(D, k) ? 'e' : ''}s ?`,
    trop: `il y a trop ${de(D, k)}. Combien en a-t-on versé en tout ?`,
    manque: `il manque ${des(D, k)}. Combien en a-t-on versé en tout, et peuvent-ils réagir ?`,
  }[j.code];
  if (j.cle === 'neutralite') return {
    juste: 'Il y a autant de charges positives que de charges négatives.',
    vide: 'votre bécher ne contient aucun ion. Tout a-t-il vraiment réagi ?',
    charge: `votre bécher porte une charge totale de ${j.q > 0 ? '+' : '−'}\u00a0${Math.abs(j.q)}. Une solution est toujours neutre : cherchez les ions en trop ou oubliés.`,
  }[j.code];
  const r = j.reste, exces = r === titrant;
  const bilan = !r ? `Tous ${les(D, titre)} et tous ${les(D, titrant)} ont réagi : il n’en reste aucun.`
    : exces ? `Il n’y a plus ${de(D, titre)} à consommer : ${qte(D, r, a[r])} ${a[r] > 1 ? 'versées restent' : 'versée reste'} en excès.`
      : `${Maj(les(D, titrant))} versés ont tous réagi. Il reste ${qte(D, r, a[r])}.`;
  const formes = cles(D.produits).filter(x => a[x] > 0).map(x => ` Il s’est formé ${qte(D, x, a[x])}.`).join('');
  const estProduit = k && n(D.produits, k) > 0;
  return {
    juste: bilan + formes,
    presque: estProduit ? `il se forme bien ${des(D, k)}. Recomptez-les. ${D.regle}` : `il reste bien ${des(D, k)}. Recomptez-les. ${D.regle}`,
    ensemble: `${les(D, titre)} et ${les(D, titrant)} ne peuvent pas rester ensemble : la réaction est totale, elle continue tant qu’il y a des deux.`,
    intrus: k === titre ? `il ne devrait plus y avoir ${de(D, k)}. On a versé en tout ${qte(D, titrant, n(v, titrant))} : est-ce assez pour tous les consommer ?`
      : !r ? `il ne devrait pas rester ${de(D, k)}. En a-t-on versé plus qu’il n’en fallait pour consommer tous ${les(D, titre)} ?`
        : `il ne devrait pas rester ${de(D, k)}. Rencontrent-${ils(D, k)} encore ${des(D, titre)} quand on les verse ?`,
    epuise: exces ? `${les(D, titre)} ont bien disparu. Mais a-t-on versé juste assez ${de(D, titrant)}, ou plus qu’il n’en fallait ?`
      : `il n’y a plus ${de(D, titre)}. A-t-on déjà versé assez ${de(D, titrant)} pour tous les consommer ?`,
    absent: `la réaction forme ${k ? des(D, k) : 'un produit'}. Où sont-${k ? ils(D, k) : 'ils'} ?`,
    trop: `il y a trop ${k ? de(D, k) : 'd’ions'}. ${D.regle}`,
    manque: `il manque ${k ? des(D, k) : 'des ions'}. ${D.regle}`,
  }[j.code];
}
export const retours = (D, ajouts, c) => juger(D, ajouts, c).map(j => ({ ...j, titre: TITRES[j.cle], txt: phrase(D, ajouts, j) }));

// ---------- le film : ce qui se passe à chaque ajout ----------
// Rend { images: [{ ents: [{ id, k, x, y, vu }], ajouts, eau: [x, y] | null }] }. Toutes les entités existent dès la 1re image (cachées avant leur
// arrivée et après leur réaction) : l'écran n'a qu'à passer d'une image à la suivante.
export function film(D, ajouts) {
  const libres = [...ORDRE], ents = [], images = [];
  const poser = (k, y0) => { const p = libres.shift(); const e = { id: ents.length, k, p, x: PLACES[p][0], y: y0 ?? PLACES[p][1], vu: y0 === undefined }; ents.push(e); return e; };
  const rendre = (nb, eau = null) => images.push({ ajouts: nb, eau, ents: ents.map(({ id, k, x, y, vu }) => ({ id, k, x, y, vu })) });
  const retirer = e => { e.vu = false; e.parti = true; libres.push(e.p); };
  // départ : espèces mélangées
  const d = { ...D.depart };
  while (total(d) > 0) for (const k of cles(d)) if (d[k] > 0) { poser(k); d[k] -= 1; }
  rendre(0);
  for (let i = 1; i <= ajouts; i++) {
    const neufs = cles(D.goutte).flatMap(k => Array.from({ length: D.goutte[k] }, () => poser(k, 20)));
    rendre(i - 1);
    for (const e of neufs) { e.vu = true; e.y = PLACES[e.p][1]; }
    rendre(i);
    for (;;) {
      const pris = cles(D.reactifs).map(k => ents.filter(e => e.k === k && e.vu).slice(0, D.reactifs[k]));
      if (!pris.every((l, j) => l.length === D.reactifs[cles(D.reactifs)[j]])) break;
      const lot = pris.flat(), fixe = lot[0], [mx, my] = PLACES[fixe.p];
      // à plus de trois, les entités qui réagissent se regroupent sur des rangées de trois, à l'intérieur du bécher
      if (lot.length > 3) lot.forEach((e, j) => { e.x = Math.max(65, Math.min(155, mx)) + (j % 3 - 1) * 38; e.y = Math.max(90, Math.min(160, my)) + Math.floor(j / 3) * 30; });
      else lot.forEach((e, j) => { e.x = mx + (j - (lot.length - 1) / 2) * 26; e.y = my; });
      rendre(i);
      lot.forEach(retirer);
      const nes = cles(D.produits).flatMap(k => Array.from({ length: D.produits[k] }, () => poser(k)));
      rendre(i, D.eau ? [mx, my] : null);
      if (nes.length) rendre(i);
    }
  }
  // les entités créées en cours de route sont ajoutées, cachées, aux images précédentes
  for (const im of images) for (const e of ents) if (!im.ents.some(x => x.id === e.id)) im.ents.push({ id: e.id, k: e.k, x: PLACES[e.p][0], y: 20, vu: false });
  return { images };
}
export const compositionImage = im => compter(im.ents.filter(e => e.vu).map(e => e.k));
