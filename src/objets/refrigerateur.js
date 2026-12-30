// Réfrigérateur (2de, transformations physiques et énergie de changement d'état).
// Sources : danfoss.com (le réfrigérateur, comment ça marche : évaporateur, compresseur, condenseur, tube capillaire) ; ifixit.com (How a Refrigerator Works : place des pièces, états du fluide) ; NIST WebBook, isobutane (ébullition 262 K, 21,3 kJ/mol, soit 366 kJ/kg).
import { iso, monterObjet, piece, doux, mix, f1, nb, N, TAU, calme, hasard, fleche, DEFS } from './outils';

export const PIECES = [
  { k: 'cuve', nom: 'L’intérieur', et: 'Intérieur', role: 'C’est la partie froide, avec les étagères et les portes. Le côté est coupé ici pour la montrer.', lien: 'L’air et les aliments y cèdent de l’énergie : leur température baisse.' },
  { k: 'evap', nom: 'L’évaporateur', et: 'Évaporateur', role: 'Ce serpentin est plaqué contre la paroi du fond, côté froid. Le liquide y bout. Pour cela, il prend de l’énergie à l’air et aux aliments, qui refroidissent.', lien: 'Le passage de l’état liquide à l’état gazeux s’appelle la vaporisation. Elle absorbe de l’énergie : elle est endothermique.', q: 'Pour passer de liquide à gaz, le fluide…', bon: 'prend de l’énergie aux aliments', faux: ['donne de l’énergie aux aliments', 'donne du froid aux aliments'], pq: 'Dans un liquide, les molécules restent proches. Pour les éloigner, il faut de l’énergie : elle vient des aliments. Le « froid » n’est pas une chose que l’on donne.' },
  { k: 'mousse', nom: 'La paroi isolante', et: 'Isolant', role: 'Entre le côté froid et la cuisine, une mousse pleine de petites bulles de gaz ralentit l’entrée de l’énergie. Elle entoure toute la partie froide, et pas seulement le dos.', lien: 'Le froid ne sort pas du réfrigérateur : c’est l’énergie de la pièce qui entre, du corps chaud vers le corps froid.' },
  { k: 'cond', nom: 'Le condenseur', et: 'Condenseur', role: 'C’est la grille tiède au dos de l’appareil, à l’extérieur. Le gaz y redevient liquide et cède de l’énergie à l’air de la cuisine.', lien: 'Le passage de gaz à liquide s’appelle la liquéfaction. Elle libère de l’énergie : elle est exothermique.', q: 'Vous laissez la porte ouverte pour rafraîchir la cuisine. Au bout de quelques heures…', bon: 'il fait un peu plus chaud', faux: ['il fait un peu plus frais', 'rien n’a changé'], pq: 'L’énergie prise à l’intérieur est rendue au dos, dans la même pièce. L’appareil y ajoute l’énergie électrique du compresseur : au total, la cuisine se réchauffe.' },
  { k: 'comp', nom: 'Le compresseur', et: 'Compresseur', role: 'Il est logé en bas, au dos de l’appareil. C’est lui que l’on entend ronronner. Il aspire le gaz, le comprime et fait circuler le fluide. Le gaz comprimé est chaud, comme l’air dans une pompe à vélo.', lien: 'C’est lui qui consomme l’essentiel de l’énergie électrique.' },
  { k: 'capil', nom: 'Le détendeur', et: 'Détendeur', role: 'C’est un tube très fin et très long, souvent enroulé près du compresseur. En le traversant, le liquide perd de la pression : il peut alors bouillir à basse température.', lien: 'La température d’ébullition dépend de la pression. C’est aussi pour cela que l’eau bout avant 100 °C en haute montagne.' },
  { k: 'fluide', nom: 'Le fluide frigorigène', et: 'Fluide', role: 'Il circule dans tous ces tubes. C’est souvent de l’isobutane, quelques dizaines de grammes seulement. À la pression atmosphérique, il bout vers −12 °C.', lien: 'Le même fluide sert pendant des années : un changement d’état ne détruit pas les molécules.', q: 'Après dix ans, les molécules d’isobutane…', bon: 'sont toujours des molécules d’isobutane', faux: ['sont usées', 'sont devenues de l’eau'], pq: 'C’est une transformation physique : les molécules s’éloignent ou se rapprochent, mais restent les mêmes. Dans une transformation chimique, elles seraient remplacées par d’autres.' }];

const serpentin = (n, w, h) => { const L = []; for (let i = 0; i < n; i++) { const y = i / (n - 1) * h; const a = [[0, y], [w, y]]; if (i % 2) a.reverse(); L.push(...a); } return L; };
// Vu de dos : x va de la porte (0) vers le dos, chaque pièce recule depuis sa vraie place.
export function dessin(t, b = 0) {
  const e = doux(t), k = mix(2.35, 1.76, e), I = iso(mix(178, 74, e), mix(338, 258, e), k), { P, cyl, boite, ligne, mur, boule, s: S } = I;
  const Z = (a, c) => mix(a, c, e), lab = {}, HA = 100, vis = f1(Math.min(1, e * 1.6));
  const face = (x, y1, y2, z1, z2, c, plus = '') => `<path d="M${[[x, y1, z1], [x, y2, z1], [x, y2, z2], [x, y1, z2]].map(q => S(P(...q))).join('L')}z" fill="${c}" ${plus}/>`;
  const x = { evap: Z(33, 58), mousse: Z(35, 86), cond: Z(42.5, 128), comp: Z(31, 146), capil: Z(45, 170) };
  const a0 = P(Z(20, 62), 20, 0), a1 = P(Z(20, 150), 20, 0); let o = `<path d="M${f1(a0[0])} ${f1(a0[1] + 6)}L${f1(a1[0])} ${f1(a1[1] + 6)}" stroke="#122036" stroke-width="${f1(34 * k)}" stroke-linecap="round" opacity=".1"/>`;
  // partie froide et portes, côté coupé quand on écarte
  let g = boite(-5, 0, 0, 4.2, 40, 63, 1, '#cfd9e4', '#f4f9fc') + boite(-5, 0, 64.5, 4.2, 40, HA - 64.5, 1, '#cfd9e4', '#f4f9fc') + boite(0, 0, 0, 34, 40, HA, .4, '#e3eaf2', '#ffffff');
  g += face(34.1, 0, 40, 0, HA, '#dfe6ee');
  let r = mur([2.5, 40.1], [31, 40.1], 3, 57, '#cbe7f6') + mur([2.5, 40.1], [31, 40.1], 67, 30, '#b8dcf2') + mur([28, 40.15], [31, 40.15], 3, 57, '#a9cfe4') + mur([28, 40.15], [31, 40.15], 67, 30, '#97c3dd');
  [22, 41].forEach(h => { r += ligne([[3, 40.2, h], [30, 40.2, h]], '#ffffff', 1.6); });
  r += mur([6, 40.3], [11, 40.3], 23, 11, '#ffffff') + mur([6, 40.3], [11, 40.3], 26, 4, '#5b9fe0') + mur([7.5, 40.3], [9.5, 40.3], 34, 3, '#5b9fe0') + boule(18, 40.3, 27, 3.8, '#e0535e') + boule(25, 40.3, 26.4, 3.4, '#7fb24a') + mur([6, 40.3], [18, 40.3], 42, 5, '#f3c75c') + mur([21, 40.3], [26, 40.3], 42, 9, '#c9712b') + mur([5, 40.3], [28, 40.3], 4, 9, '#e6f3fa') + boule(10, 40.4, 9, 3, '#f08a3a') + boule(16, 40.4, 9, 3, '#f08a3a') + boule(22, 40.4, 9, 3, '#4f9a4a') + mur([6, 40.3], [16, 40.3], 69, 7, '#eef6fb') + mur([18, 40.3], [27, 40.3], 69, 10, '#8fb7e8');
  g += e > .02 ? `<g opacity="${vis}">${r}</g>` : ''; o += piece('cuve', g); lab.cuve = [...P(12, 40, 80), 10, 66];
  // évaporateur : plaque froide et serpentin, côté cuve
  const xe = x.evap; g = boite(xe, 4, 34, 1.6, 32, 58, .3, '#c3d3df', '#eef6fb'); g += face(xe + 1.7, 4, 36, 34, 92, '#d3e6f0'); const se = serpentin(6, 25, 48).map(([u, w]) => [xe + 2.2, 7.5 + u, 39 + w]);
  g += ligne(se, '#1f6fa8', 3.4) + ligne(se, '#a9dcf4', 1.2) + ligne([[xe + 2.2, 7.5, 39], [xe + 2.2, 7.5, 20]], '#1f6fa8', 2.2) + [...Array(18)].map((_, i) => { const p = P(xe + 2, 6 + hasard(i, 8) * 28, 36 + hasard(i, 9) * 54); return `<path d="M${f1(p[0] - 2.6)} ${f1(p[1])}h5.200M${f1(p[0] - 1.3)} ${f1(p[1] - 2)}l2.600 4M${f1(p[0] + 1.3)} ${f1(p[1] - 2)}l-2.600 4" stroke="#fff" stroke-width=".9"/>`; }).join('');
  if (e > .02) o += piece('evap', `<g opacity="${vis}">${g}</g>`); lab.evap = [...P(xe + 1, 14, 92), 118, 52];
  // compresseur : cloche d'acier noire, dans la niche
  const xk = x.comp, comp = () => { let q = boite(xk - 9, 7, 0, 18, 26, 1.6, 1.5, '#5a6a80', '#8b9bb0'); for (let i = 0; i < 9; i++) q += cyl(xk, 20, 2 + i * 1.7, [7, 8.6, 9.4, 9.8, 9.8, 9.4, 8.4, 6.4, 3.8][i], 1.9, i === 4 ? '#5a6a80' : '#1c2637', '#33425a'); return piece('comp', q + ligne([[xk + 6, 13, 10], [xk + 9, 11, 10], [xk + 9, 11, 21]], '#c9712b', 1.8) + ligne([[xk - 2, 29, 9], [xk - 2, 32, 9], [xk - 2, 32, 21]], '#c9712b', 1.8)); };
  // paroi isolante du dos : mousse et tôle, avec la niche du compresseur en bas
  const xm = x.mousse; g = boite(xm, 0, 22, 6, 40, HA - 22, .3, '#f0d9a0', '#f7e8c2') + face(xm + 6.1, 0, 40, 22, HA, '#eef2f7', 'stroke="#c3cedb" stroke-width="1"') + `<g opacity="${f1(1 - e)}">${mur([xm - 16, 40.05], [xm + 6, 40.05], 0, HA, '#d0d9e4')}</g>`;
  for (let i = 0; i < 40; i++) { const p = P(xm + .6 + hasard(i, 4) * 4.8, 40.1, 24 + hasard(i, 5) * 72); g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.300" fill="#fffaf0" stroke="#d9b765" stroke-width=".5" opacity="${f1(e)}"/>`; }
  if (e < .5) o += `<g opacity="${f1(1 - e)}">${face(41, 0, 40, 0, 22, '#26324a')}</g>` + comp();
  o += piece('mousse', g); lab.mousse = [...P(xm + 3, 14, HA), 188, 82];
  // condenseur : grille noire à l'extérieur, au dos
  const xc = x.cond, sc = serpentin(8, 30, 60).map(([u, w]) => [xc, 5 + u, 30 + w]); g = ''; for (let i = 0; i < 13; i++) g += ligne([[xc - .6, 3 + i * 2.84, 27], [xc - .6, 3 + i * 2.84, 93]], '#56657f', .55);
  g += ligne(sc, '#1c2637', 2.6) + ligne(sc, '#e8795c', .9) + [[xc, 3], [xc, 37]].map(([u, w]) => ligne([[u, w, 26], [u, w, 94]], '#26324a', 1.3)).join('');
  o += piece('cond', g) + (e < .5 ? '' : comp()); lab.cond = [...P(xc, 14, 93), 262, 114]; lab.comp = [...P(xk - 2, 29, 5), 168, 468];
  // détendeur : tube capillaire enroulé
  const xq = x.capil, L = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU * 5; L.push([xq + 5.5 * Math.cos(a), 20 + 5.5 * Math.sin(a), 6 + i / 160 * 9]); } L.unshift([xq + 5.5, 20, 0]); L.push([xq + 5.5, 20, 24]);
  if (e > .02) o += piece('capil', `<g opacity="${vis}">${ligne(L, '#8a4614', 1.3) + ligne(L, '#f0a45c', .6)}</g>`); lab.capil = [...P(xq, 25, 6), 284, 468];
  // loupe sur le fluide, dans le tube de l'évaporateur
  if (e > .5) {
    const cx = 78, cy = 372, d = P(xe + 2.2, 30, 39); let q = `<path d="M${f1(d[0])} ${f1(d[1])}L${cx + 18} ${cy - 30}" stroke="${N}" stroke-width="1.300"/><circle cx="${f1(d[0])}" cy="${f1(d[1])}" r="5" fill="none" stroke="${N}" stroke-width="1.500"/><circle cx="${cx}" cy="${cy}" r="42" fill="#eef6fb"/><path d="M${cx - 38} ${cy - 18}h76a42 42 0 0 1 0 36h-76a42 42 0 0 1 0-36z" fill="#7cc4e6"/>`;
    for (let i = 0; i < 13; i++) { const u = (hasard(i) + b * .16) % 1; q += `<circle cx="${f1(cx - 34 + u * 68)}" cy="${f1(cy - 12 + hasard(i, 2) * 24)}" r="${f1(1.4 + u * 3.4)}" fill="#fff" opacity=".92"/>`; }
    o += piece('fluide', `<g opacity="${f1((e - .5) * 2)}">${q}<circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="#39465c" stroke-width="4"/></g>`); lab.fluide = [cx, cy + 36, 54, 442];
  }
  return { svg: o, lab };
}

// ───────── Suivre le fluide
const ETAPES = [
  { n: 'Évaporateur', d: '<b>Au fond, côté froid.</b> Le liquide bout vers −20 °C. Il prend de l’énergie aux aliments. Ses molécules s’éloignent les unes des autres.' },
  { n: 'Compresseur', d: '<b>En bas, à l’arrière.</b> Le gaz est comprimé. Sa pression et sa température augmentent : il devient plus chaud que la cuisine.' },
  { n: 'Condenseur', d: '<b>Au dos de l’appareil.</b> Le gaz chaud cède de l’énergie à l’air de la cuisine et redevient liquide, vers 40 °C. Ses molécules se rapprochent.' },
  { n: 'Détendeur', d: '<b>Un tube très fin.</b> La pression du liquide chute. Une petite partie se vaporise aussitôt, ce qui refroidit tout le reste. Il est prêt à bouillir de nouveau.' }];
function suivre(v, o) {
  let i = 0, ph = 0, av = performance.now(); v.className = 'obj-vue deux';
  v.innerHTML = nb(`<div class="scene"><svg viewBox="0 0 360 400" data-b role="img" aria-label="Circuit du fluide dans le réfrigérateur et molécules à l’étape choisie"></svg></div><section class="panneau"><div class="choix serre" style="--n:2">${ETAPES.map((x, j) => `<button type="button" data-s="${j}">${j + 1}. ${x.n}</button>`).join('')}</div><p data-dit aria-live="polite" style="min-height:7.2em"></p><div class="q" data-q></div></section>`);
  const svg = o.$('[data-b]'), maj = () => { v.querySelectorAll('[data-s]').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); o.$('[data-dit]').innerHTML = nb(ETAPES[i].d); };
  v.querySelectorAll('[data-s]').forEach((b, j) => { b.onclick = () => { i = j; maj(); }; }); maj();
  o.question(o.$('[data-q]'), { q: 'Où l’énergie prise aux aliments finit-elle ?', bon: 'Dans l’air de la cuisine', faux: ['Dans le compresseur, qui la détruit', 'Elle reste dans le fluide'], pq: 'Le fluide la transporte de l’évaporateur au condenseur, qui la cède à l’air de la cuisine. Posez la main derrière un réfrigérateur : c’est tiède.' }, undefined, 0);
  const ev = serpentin(4, 40, 116).map(([x, y]) => [124 - x, 74 + y]), co = serpentin(5, 40, 116).map(([x, y]) => [272 - x, 74 + y]);
  // tracé : évaporateur (au fond, côté froid), compresseur (en bas, au dos), condenseur (dehors, au dos), détendeur (retour)
  const T = [...ev.map(p => [...p, 0]), [150, 190, 1], [150, 218, 1], [172, 218, 1], [208, 218, 1], [292, 218, 1], [292, 74, 1], ...co.map(p => [...p, 2]), [214, 190, 3], [214, 50, 3], [124, 50, 3], [124, 74, 0]];
  const D = [0]; for (let j = 1; j < T.length; j++) D.push(D[j - 1] + Math.hypot(T[j][0] - T[j - 1][0], T[j][1] - T[j - 1][1])); const tot = D[D.length - 1];
  const pt = s => { s = ((s % tot) + tot) % tot; let j = 1; while (D[j] < s) j++; const q = (s - D[j - 1]) / (D[j] - D[j - 1] || 1); return [mix(T[j - 1][0], T[j][0], q), mix(T[j - 1][1], T[j][1], q), T[j][2], j]; };
  const d0 = D[0], d1 = D[ev.length - 1], c0 = D[T.findIndex(q => q[2] === 2)], c1 = D[T.length - 5];
  const gaz = s => { s = ((s % tot) + tot) % tot; return s < d1 ? (s - d0) / (d1 - d0) : s < c0 ? 1 : s < c1 ? 1 - (s - c0) / (c1 - c0) : 0; };
  const M = [...Array(26)].map((_, j) => ({ x: hasard(j, 3), y: hasard(j, 5), a: hasard(j, 6) * TAU }));
  const trace = (a, c, col) => `<path d="M${T.slice(a, c).map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${col}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ic = T.findIndex(q => q[2] === 2);
  o.animer(n => {
    const dt = Math.min(60, n - av) / 1000; av = n; if (!calme()) ph += dt * 46;
    const gt = [...Array(46)].map((_, j) => { const s = ph + j / 46 * tot, [x, y, zone] = pt(s), g = gaz(s), chaud = zone === 1 && s % tot > 0 ? 1 : 0; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(mix(3.4, 2.1, g))}" fill="${g > .5 ? '#fff' : '#0e4f86'}" stroke="${g > .5 ? '#5a6a80' : '#0e4f86'}" stroke-width="1" opacity="${chaud ? .95 : 1}"/>`; }).join('');
    // molécules vues de près : liquide serré, gaz dispersé
    const liq = i === 3 ? 1 : i === 1 ? 0 : i === 0 ? .5 - .5 * Math.cos(n / 1600 * Math.PI) : .5 + .5 * Math.cos(n / 1600 * Math.PI), q0 = i === 0 ? 1 - liq : liq, serre = i === 3 ? 1 : i === 1 ? 0 : i === 0 ? q0 : 1 - q0, vit = calme() ? 0 : n / 1000;
    const mol = M.map((m, j) => { const sx = 28 + (j % 7) * 13 + (Math.floor(j / 7) % 2) * 6 + Math.sin(vit * 5 + m.a) * 1.4, sy = 104 - Math.floor(j / 7) * 11 + Math.cos(vit * 6 + m.a) * 1.4, va = i === 1 ? 46 : 26, tri = (u, w) => { const r = ((u % (2 * w)) + 2 * w) % (2 * w); return r < w ? r : 2 * w - r; }, gx = 10 + tri(m.x * 110 + vit * va * Math.cos(m.a), 110), gy = 10 + tri(m.y * 100 + vit * va * Math.sin(m.a), 100), r = i === 1 ? .3 : 0, x = mix(gx, sx, serre), y = mix(mix(gy, 60 + (gy - 60) * .8, r), sy, serre); return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${Math.round(m.a * 57 + vit * 40 * (1 - serre))})"><circle r="4" fill="#39465c"/><circle cx="5" cy="1" r="3" fill="#39465c"/><circle cx="-3" cy="4.200" r="3" fill="#39465c"/><circle cx="-3" cy="-4.200" r="3" fill="#39465c"/></g>`; }).join('');
    const batt = calme() ? 0 : Math.sin(n / 260) * 3, foc = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="#f08a00" stroke-width="3.500"/>`;
    svg.innerHTML = DEFS + `<rect width="360" height="400" fill="#fff5e9"/><path d="M20 14H150q14 0 14 14V184H140V222H20z" fill="#f7e8c2" stroke="#b9c5d3" stroke-width="3" stroke-linejoin="round"/><rect x="30" y="26" width="104" height="${184}" rx="6" fill="#dff1fb"/><rect x="8" y="14" width="15" height="208" rx="5" fill="#fff" stroke="#b9c5d3" stroke-width="3"/><rect x="2" y="84" width="5" height="60" rx="2.500" fill="#6d7f99"/>
    ${trace(0, ev.length + 3, '#b9dcee')}${trace(0, ev.length, '#7cc4e6')}${trace(ev.length + 2, ic + 1, '#f2a28c')}${trace(ic, ic + co.length, '#ec7d62')}<path d="M232 190H214V128a7 7 0 1 0-1-1a7 7 0 1 1 1-9V50H124V74" fill="none" stroke="#c98a4a" stroke-width="4.500" stroke-linejoin="round"/>
    <g transform="translate(172 218)"><rect x="-22" y="-23" width="44" height="46" rx="14" fill="#39465c"/><circle r="14" fill="#5a6a80"/><path d="M-9 ${f1(batt)}h18" stroke="#ffd96b" stroke-width="4" stroke-linecap="round"/><path d="M0 ${f1(batt)}V13" stroke="#ffd96b" stroke-width="3"/></g>${gt}
    <g transform="translate(32 60)"><path d="M6 8h20v40q0 4-4 4H10q-4 0-4-4z" fill="#fff" stroke="#8b9bb0"/><path d="M6 24h20v14H6z" fill="#5b9fe0"/><path d="M9 0h14v8H9z" fill="#5b9fe0"/></g><g transform="translate(47 140)"><circle r="13" fill="#e0535e"/><path d="M0-12q2-7 8-7" stroke="#2f7a3a" stroke-width="3" fill="none"/><ellipse cx="-5" cy="-4" rx="4" ry="3" fill="#fff" opacity=".6"/></g><path d="M30 112H66M30 155H66" stroke="#a9c8da" stroke-width="3"/>
    ${fleche(62, 94, 82, 94, '#c2303c', 5)}${fleche(62, 172, 82, 172, '#c2303c', 5)}${fleche(300, 98, 330, 98, '#c2303c', 5)}${fleche(300, 156, 330, 156, '#c2303c', 5)}
    <g font-size="13" fill="${N}"><text x="34" y="42">intérieur</text><text x="34" y="57" fill="#1f6fa8">5 °C</text><text x="8" y="244">porte</text><text x="208" y="250">dos de l’appareil</text><text x="350" y="30" text-anchor="end">cuisine</text><text x="350" y="48" text-anchor="end" fill="#c2303c">20 °C</text><text x="350" y="128" text-anchor="end" fill="#c2303c">énergie</text></g>
    ${[foc(76, 62, 58, 140), foc(144, 190, 56, 56), foc(224, 62, 58, 140), foc(196, 40, 30, 160)][i]}
    <rect y="262" width="360" height="138" fill="#eaf4f8"/><g transform="translate(20 270)"><rect width="130" height="120" rx="14" fill="#fff" stroke="#f08a00" stroke-width="3"/>${mol}</g><g font-size="14" fill="${N}"><text x="166" y="292" font-weight="700">${['Il bout : liquide, puis gaz', 'Gaz comprimé', 'Il se liquéfie : gaz, puis liquide', 'Sa pression chute'][i].split(' : ')[0]}</text><text x="166" y="312">${['liquide, puis gaz', 'molécules éloignées', 'gaz, puis liquide', 'surtout liquide'][i]}</text><text x="166" y="344" font-size="13">Température : ${['environ −20 °C', 'elle augmente', 'environ 40 °C', 'elle diminue'][i]}</text><text x="166" y="364" font-size="13">Énergie : ${['reçue', 'reçue du moteur', 'cédée', 'presque pas d’échange'][i]}</text></g>`;
  });
}
function calculer(v, o) {
  v.className = 'obj-vue'; v.innerHTML = nb(`<section class="panneau" style="max-width:640px;width:100%;margin:0 auto"><h3>Fabriquer des glaçons</h3><p>On place un bac contenant 0,20 kg d’eau liquide, déjà à 0 °C, dans le congélateur.</p><p class="petit">Énergie massique de solidification de l’eau : 330 kJ/kg. Énergie massique de vaporisation de l’isobutane : 360 kJ/kg.</p><div class="q" data-c></div></section>`);
  o.calculs(o.$('[data-c]'), [
    { q: 'Énergie que l’eau doit céder pour geler entièrement, en kJ, sans décimale', v: 66, tol: .5, aide: 'Q = m × L, avec la masse en kilogrammes : 0,20 × 330.', dit: 'Pendant tout ce temps, la température de l’eau reste à 0 °C.' },
    { avant: 'C’est l’isobutane qui emporte cette énergie en se vaporisant.', q: 'Masse d’isobutane à vaporiser, en g, sans décimale', v: 183, tol: 3.5, aide: 'm = Q ÷ L = 66 ÷ 360, en kilogrammes. Convertissez ensuite en grammes.', dit: 'Environ 0,18 kg.' },
    { avant: 'Le circuit ne contient que 50 g d’isobutane.', q: 'Nombre de fois où chaque gramme doit se vaporiser, avec une décimale', v: 3.7, tol: .11, aide: '183 ÷ 50.', dit: 'Le fluide tourne en boucle : il se vaporise, se liquéfie, puis recommence. Quelques dizaines de grammes suffisent.' }],
  () => { const p = document.createElement('p'); p.className = 'lien'; p.innerHTML = nb('<b>À retenir.</b> Un changement d’état échange beaucoup d’énergie sans changer la température. Votre transpiration fait la même chose : en s’évaporant, elle prend de l’énergie à la peau.'); o.$('[data-c]').append(p); });
}
const metier = (v, o) => o.metier(v, {
  titre: 'Le froid et la climatisation',
  texte: '<p>Vaccins, poches de sang, supermarchés, serveurs informatiques, patinoires : tout cela dépend du froid. On calcule l’énergie à évacuer, on choisit le fluide, on règle les pressions et on cherche les fuites, car certains fluides réchauffent fortement le climat. L’isobutane a remplacé des gaz qui abîmaient la couche d’ozone ou réchauffaient beaucoup plus le climat.</p>',
  cours: 'Vous utilisez la même relation, Q = m × L, pour prévoir l’énergie d’un changement d’état.',
  apres: 'On y accède notamment après un bac professionnel Métiers du froid et des énergies renouvelables, un BTS Fluides, énergies, domotique ou un BUT Génie thermique et énergie.',
  femme: 'Mary Engle Pennington', fTexte: '<p>En 1892, l’université de Pennsylvanie refuse de lui remettre un diplôme parce qu’elle est une femme. Mary Engle Pennington (1872-1952) poursuit quand même et devient docteure en chimie en 1895.</p><p>Elle étudie ensuite comment le froid empêche les bactéries de se multiplier dans le lait, les œufs et la volaille. Elle contrôle les wagons réfrigérés de tout le pays et fixe les règles pour les construire. La chaîne du froid lui doit beaucoup.</p>',
  limites: 'Les températures sont des ordres de grandeur et changent selon les appareils. L’appareil dessiné est un modèle courant, avec la grille du condenseur visible au dos ; sur d’autres, elle est cachée dans les parois. Le schéma montre un circuit simplifié, à plat. On suppose que toute l’énergie prise à l’eau sert à vaporiser le fluide.' });
export const monterFrigo = racine => monterObjet(racine, [
  ['Éclater', (v, o) => o.eclater(v, { pieces: PIECES, dessin, titre: 'Réfrigérateur', intro: 'Le voici vu de dos : c’est là que tout se passe. Un fluide y tourne en boucle et change d’état deux fois par tour. Où devient-il gazeux ?' })],
  ['Suivre', suivre, { voir: 'Le réfrigérateur coupé, vu de côté. Un fluide y tourne en boucle dans le tuyau. La loupe du bas montre ses molécules.', faire: 'Suivez les étapes de 1 à 4. À chacune, cherchez si le fluide est liquide ou gazeux, et s’il reçoit ou cède de l’énergie.' }], ['Calculer', calculer], ['Métier', metier]]);
