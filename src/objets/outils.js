// Moule commun des objets à démonter : volumes, vue éclatée animée, questions, calculs, métier.
// Un objet = monterObjet(racine, [[onglet, vue], …]) ; une vue reçoit (v, o) : v = zone à remplir, o = outils ci-dessous.
export const N = '#122036', TAU = Math.PI * 2;
export const f1 = x => x.toFixed(1), fr = (x, d = 2) => x.toFixed(d).replace('.', ',');
export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, doux = t => t * t * (3 - 2 * t);
export const calme = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
// espace insécable avant la ponctuation double et entre un nombre et son unité
const insecables = t => t.replace(/ ([:;?!»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=(m|cm|mm|kg|g|N|s|ms|V|A|Hz|kHz|J|kJ|L|mL|mg|°C|km\/h|m\/s|dB|Ω|kΩ|mol|W|h|min)\b)/g, '$1\u00a0').replace(/(\d) (?=\d{3}(\D|$))/g, '$1\u202f');
// (le texte seulement : jamais l'intérieur des balises)
export const nb = h => h.split(/(<[^>]*>)/).map((x, i) => i % 2 ? x : insecables(x)).join('');
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const ton = (h, q) => `rgb(${rvb(h).map(v => Math.round(q < 1 ? v * q : v + (255 - v) * (q - 1))).join()})`;

export const DEFS = `<defs><linearGradient id="ob-D" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#0a1424" stop-opacity=".18"/></linearGradient>
<radialGradient id="ob-B" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0a1424" stop-opacity=".45"/></radialGradient>
<linearGradient id="ob-V" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0a1424" stop-opacity=".32"/></linearGradient>
<linearGradient id="ob-C"><stop offset="0" stop-color="#0a1424" stop-opacity=".34"/><stop offset=".14" stop-color="#fff" stop-opacity=".08"/><stop offset=".3" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset=".82" stop-color="#0a1424" stop-opacity=".16"/><stop offset="1" stop-color="#0a1424" stop-opacity=".4"/></linearGradient>
<marker id="ob-f" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.600" markerHeight="3.600" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
export const fleche = (x1, y1, x2, y2, c, w = 5) => { const l = Math.hypot(x2 - x1, y2 - y1); if (l < 3) return ''; const u = (x2 - x1) / l, v = (y2 - y1) / l, t = Math.min(l, w * 2.6), a = x2 - u * t, b = y2 - v * t, q = w * 1.35; return `<path d="M${f1(x1)} ${f1(y1)}L${f1(a)} ${f1(b)}" stroke="${c}" stroke-width="${w}" fill="none"/><path d="M${f1(x2)} ${f1(y2)}L${f1(a - v * q)} ${f1(b + u * q)}L${f1(a + v * q)} ${f1(b - u * q)}z" fill="${c}"/>`; };
// lettre surmontée d'une flèche (notation vectorielle)
export const vecteur = (x, y, t, c, q = 17) => `<text x="${x}" y="${y}" font-size="${q}" fill="${c}">${t}</text><path d="M${x} ${f1(y - q * .92)}h${f1(q * .62)}m-4 -3l4 3-4 3" stroke="${c}" stroke-width="1.700" fill="none"/>`;

// Perspective axonométrique : x vers la droite, y vers la gauche, z vers le haut
export function iso(ox, oy, k) {
  const P = (x, y, z) => [ox + (x - y) * .866 * k, oy + (x + y) * .44 * k - z * k], s = p => f1(p[0]) + ' ' + f1(p[1]);
  const bord = (x, y, w, h, r) => { const L = [], m = r > 8 ? 9 : 5; [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].forEach(([cx, cy, a0]) => { for (let i = 0; i <= m; i++) { const a = (a0 + i * 90 / m) * Math.PI / 180; L.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }); return L; };
  const rond = (x, y, r, n = 40) => [...Array(n)].map((_, i) => [x + r * Math.cos(i / n * TAU), y + r * Math.sin(i / n * TAU)]);
  const chemin = (L, z) => 'M' + L.map(p => s(P(p[0], p[1], z))).join('L') + 'z';
  // contour quelconque extrudé : flancs visibles éclairés selon leur orientation, puis le dessus (trou éventuel : contour intérieur)
  const prisme = (L, z, e, c, dessus = c, trou = null) => {
    const F = [];
    L.forEach((p, i) => { const q = L[(i + 1) % L.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l < .01) return; const nx = dy / l, ny = -dx / l; if (nx + ny > 0) F.push([p[0] + p[1] + q[0] + q[1], p, q, nx, ny]); });
    F.sort((a, b) => a[0] - b[0]);
    const fl = F.map(([, p, q, nx, ny]) => { const t = ton(c, .5 + .42 * Math.max(0, ny) + .14 * Math.max(0, nx)); return `<path d="M${s(P(p[0], p[1], z))}L${s(P(q[0], q[1], z))}L${s(P(q[0], q[1], z + e))}L${s(P(p[0], p[1], z + e))}z" fill="${t}" stroke="${t}" stroke-width=".7"/>`; }).join('');
    const d = chemin(L, z + e) + (trou ? chemin(trou, z + e) : '');
    let o = '';
    if (trou) { // paroi du fond du trou
      trou.forEach((p, i) => { const q = trou[(i + 1) % trou.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; if (-dy / l + dx / l > 0) o += `<path d="M${s(P(p[0], p[1], z))}L${s(P(q[0], q[1], z))}L${s(P(q[0], q[1], z + e))}L${s(P(p[0], p[1], z + e))}z" fill="${ton(c, .55)}"/>`; });
    }
    return o + fl + `<path d="${d}" fill="${dessus}" fill-rule="evenodd"/><path d="${d}" fill="url(#ob-D)" fill-rule="evenodd" stroke="${ton(dessus, 1.5)}" stroke-width="1"/>`;
  };
  const boite = (x, y, z, w, h, e, r, c, dessus = c, trou = null) => prisme(bord(x, y, w, h, Math.max(r, .01)), z, e, c, dessus, trou);
  const cyl = (x, y, z, r, e, c, dessus = c, trou = 0) => prisme(rond(x, y, r), z, e, c, dessus, trou ? rond(x, y, trou) : null);
  const plat = (x, y, z, w, h, r, c, plus = '') => `<path d="${chemin(bord(x, y, w, h, Math.max(r, .01)), z)}" fill="${c}" ${plus}/>`;
  const disque = (x, y, z, r, c, plus = '') => `<path d="${chemin(rond(x, y, r), z)}" fill="${c}" ${plus}/>`;
  const roue = (x, y, r1, r2, n, a0 = 0) => [...Array(n * 4)].map((_, i) => { const a = a0 + (i + (i % 4 === 1 ? .2 : i % 4 === 2 ? -.2 : 0)) / (n * 4) * TAU, r = i % 4 === 1 || i % 4 === 2 ? r2 : r1; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
  const ligne = (L, c, w = 1.2, plus = '') => `<path d="M${L.map(p => s(P(...p))).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w * k)}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
  const mur = (a, b, z, e, c, plus = '') => `<path d="M${s(P(a[0], a[1], z))}L${s(P(b[0], b[1], z))}L${s(P(b[0], b[1], z + e))}L${s(P(a[0], a[1], z + e))}z" fill="${c}" ${plus}/>`;
  const tube = (a, b, r, c, rd = true) => { const A = P(...a), B = P(...b); let o = ''; for (let i = 0; i < 9; i++) { const q = i / 8; o += `<path d="M${f1(A[0] + q * r * k * .1)} ${f1(A[1] - q * r * k * .42)}L${f1(B[0] + q * r * k * .1)} ${f1(B[1] - q * r * k * .42)}" stroke="${ton(c, mix(.62, 1.32, q))}" stroke-width="${f1(2 * r * k * (1 - q * .86))}" stroke-linecap="${rd ? 'round' : 'butt'}"/>`; } return o; };
  const boule = (x, y, z, r, c) => { const p = P(x, y, z); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * k)}" fill="${c}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * k)}" fill="url(#ob-B)"/>`; };
  const texte = (x, y, z, t, q, c, plus = '') => `<text transform="matrix(${[.866 * k, .44 * k, -.866 * k, .44 * k, ...P(x, y, z)].map(v => v.toFixed(3)).join(' ')})" font-size="${q}" fill="${c}" ${plus}>${t}</text>`;
  return { P, s, k, bord, rond, roue, prisme, boite, cyl, plat, disque, ligne, mur, tube, boule, texte, chemin };
}

// Au-dessus de chaque animation : ce que l'on regarde, puis ce qu'il faut faire. Règle : un élève qui ouvre cet onglet en premier doit comprendre sans aide.
export const guider = (el, g) => { el.hidden = !g; el.innerHTML = g ? nb(`<p><b>Ce que vous voyez.</b> ${g.voir}</p><p><b>À vous.</b> ${g.faire}</p>`) : ''; };
const zoneGuide = nav => { let g = nav.parentElement.querySelector(':scope > .obj-guide'); if (!g) { g = document.createElement('section'); g.className = 'panneau obj-guide'; nav.after(g); } return g; };
// (un onglet = [nom, vue] ou [nom, vue, { voir, faire }])
export function monterObjet(racine, vues) {
  const $ = s => racine.querySelector(s), nav = $('.obj-nav'), zone = $('.obj-vue');
  let boucle = 0, vu = false, fins = [];
  const arreter = () => { cancelAnimationFrame(boucle); fins.forEach(f => f()); fins = []; };
  const o = {
    $,
    quandFini: f => fins.push(f), // à faire en quittant l'onglet (couper un son…)
    animer: f => { cancelAnimationFrame(boucle); const pas = n => { f(n); boucle = requestAnimationFrame(pas); }; boucle = requestAnimationFrame(pas); },
    // animation découpée en étapes : [[titre, vue(el), { voir, faire }], …], une seule idée par étape
    etapes(v, L) {
      v.className = 'obj-vue'; v.innerHTML = `<div class="obj-etapes">${L.map((x, i) => `<button type="button" data-et="${i}"><i>${i + 1}</i>${x[0]}</button>`).join('')}</div><section class="panneau obj-guide" data-etg></section><div class="obj-vue" data-ete></div><button type="button" class="plein" data-ets></button>`;
      const va = i => { cancelAnimationFrame(boucle); v.querySelectorAll('[data-et]').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); guider($('[data-etg]'), L[i][2]); const s = $('[data-ets]'), n = L[i + 1]; s.hidden = !n; s.textContent = n ? `Étape suivante : ${n[0].toLowerCase()}` : ''; s.onclick = () => { va(i + 1); $('.obj-etapes').scrollIntoView({ block: 'start' }); }; const e = $('[data-ete]'); e.innerHTML = ''; L[i][1](e); };
      v.querySelectorAll('[data-et]').forEach((b, i) => { b.onclick = () => va(i); }); va(0);
    },
    // petite question à trois réponses : { q, bon, faux, pq } ; fin(juste) après la réponse
    question(el, x, fin = () => {}, rang = 0) {
      const L = [x.bon, ...x.faux], r = rang % 3, m = [...L.slice(r), ...L.slice(0, r)];
      el.innerHTML = nb(`<b>${x.q}</b><div class="choix">${m.map(t => `<button type="button" data-r>${t}</button>`).join('')}</div>`);
      el.querySelectorAll('[data-r]').forEach((b, i) => { b.onclick = () => { const ok = m[i] === x.bon; el.innerHTML = nb(`<b>${x.q}</b><div class="${ok ? 'oui' : 'non'}"><b>${ok ? 'Bien vu.' : 'Pas cette fois.'}</b> ${x.bon}.</div><p>${x.pq}</p>`); fin(ok); }; });
    },
    // suite de calculs : [{ q (avec unité et décimales), v, tol, aide, dit }]
    calculs(el, L, fin = () => {}) {
      const pose = i => {
        if (i >= L.length) { fin(); return; }
        const c = L[i], d = document.createElement('div'); d.className = 'q';
        d.innerHTML = nb(`${c.avant ? `<p>${c.avant}</p>` : ''}<label>${c.q}</label><input type="text" inputmode="decimal"><button type="button" class="plein" data-verif>Vérifier</button><div aria-live="polite"></div>`); el.append(d);
        const champ = d.querySelector('input'), b = d.querySelector('button'), m = d.lastElementChild; champ.setAttribute('aria-label', c.q); let n = 0;
        const ok = () => { const x = parseFloat(champ.value.replace(/[\s\u202f\u00a0]/g, '').replace(',', '.')); if (Math.abs(x - c.v) <= c.tol) { m.innerHTML = nb(`<div class="oui"><b>Juste.</b> ${c.dit || ''}</div>`); b.remove(); champ.disabled = true; pose(i + 1); } else { n++; m.innerHTML = nb(`<div class="non">${isNaN(x) ? 'Écrivez un nombre.' : n > 2 && c.sol ? c.sol : c.aide}</div>`); } };
        b.onclick = ok; champ.onkeydown = e => { if (e.key === 'Enter') ok(); };
      };
      pose(0);
    },
    // vue éclatée : pieces = [{ k, nom, et, role, lien, q, bon, faux, pq }] ; dessin(t, horloge) → { svg, lab: { k: [x, y] } }
    eclater(v, { pieces, dessin, vb = '0 0 360 496', titre, intro, cours = 'Dans le cours.' }) {
      let t = vu ? 1 : 0, cible = 1, sel = null, av = performance.now(), sig = ''; const att = av + (vu ? 0 : 900), fige = calme(); v.className = 'obj-vue deux';
      v.innerHTML = `<div class="scene"><svg viewBox="${vb}" data-eclate role="img" aria-label="${titre} en vue éclatée"></svg></div><section class="panneau" aria-live="polite"><div><input type="range" min="0" max="100" value="${t * 100}" aria-label="Écarter les pièces"><div class="bornes petit"><span>assemblé</span><span>éclaté</span></div></div><div class="pile" data-carte></div></section>`;
      const svg = $('[data-eclate]'), c = $('[data-carte]'), reg = $('.panneau input');
      const carte = () => {
        const p = pieces.find(x => x.k === sel);
        if (!p) { c.innerHTML = nb(`<h3>Touchez une pièce</h3><p>${intro}</p>`); return; }
        c.innerHTML = nb(`<h3>${p.nom}</h3><p>${p.role}</p>${p.lien ? `<p class="lien"><b>${cours}</b> ${p.lien}</p>` : ''}<div class="q" data-q></div><div class="rang"><button type="button" data-pr>Précédente</button><button type="button" data-su class="plein">Pièce suivante</button></div>`);
        if (p.q) o.question($('[data-q]'), p, undefined, pieces.indexOf(p));
        const va = d => { sel = pieces[(pieces.indexOf(p) + d + pieces.length) % pieces.length].k; if (t < .95) cible = 1; carte(); };
        $('[data-pr]').onclick = () => va(-1); $('[data-su]').onclick = () => va(1);
      };
      reg.oninput = () => { t = reg.value / 100; cible = t; };
      svg.onclick = e => { const g = e.target.closest('[data-p]'); sel = g && g.dataset.p !== sel ? g.dataset.p : null; if (sel && t < .95) cible = 1; carte(); };
      carte();
      o.animer(n => {
        const dt = Math.min(60, n - av); av = n;
        if (n > att && t !== cible) { t = fige ? cible : cible > t ? Math.min(cible, t + dt / 1500) : Math.max(cible, t - dt / 1500); reg.value = Math.round(t * 100); }
        if (t === 1) vu = true;
        const b = fige ? 0 : Math.floor(n / 70) * .07, cl = [t, b.toFixed(2), sel].join(); if (cl === sig) return; sig = cl;
        svg.innerHTML = eclate(pieces, dessin(t, b), t);
        if (sel) svg.querySelectorAll('.pc').forEach(x => x.classList.toggle('flou', x.dataset.p !== sel));
      });
    },
    metier(v, { titre, texte, cours, apres, femme, fTexte, fTitre = 'Une scientifique à connaître', plus = '', limites }) {
      v.className = 'obj-vue deux';
      v.innerHTML = nb(`<section class="panneau"><h3>${titre}</h3>${texte}<p class="lien"><b>Dans le cours.</b> ${cours}</p><p class="petit">${apres}</p></section><section class="panneau"><h3>${fTitre} : ${femme}</h3>${fTexte}</section>${plus}<section class="panneau petit" style="grid-column:1/-1"><b>Limites du modèle</b><p>${limites}</p></section>`);
    },
  };
  const aller = i => { arreter(); nav.innerHTML = vues.map((x, j) => `<button type="button" aria-pressed="${i === j}">${x[0]}</button>`).join(''); [...nav.children].forEach((b, j) => { b.onclick = () => aller(j); }); zone.innerHTML = ''; guider(zoneGuide(nav), vues[i][2]); vues[i][1](zone, o); };
  aller(0);
  return arreter;
}
// étiquettes à gauche, reliées aux pièces ; utilisé aussi pour fabriquer les vignettes (sans étiquettes)
// étiquette : colonne de gauche par défaut, ou à l'endroit donné (lab[k] = [x, y, xTexte, yTexte])
export function eclate(pieces, { svg, lab, encre = N }, t, etiquettes = true) {
  let et = ''; const e = doux(t);
  if (etiquettes && e > .55) { const a = (e - .55) / .45; let bas = 1e9; pieces.filter(p => lab[p.k] && lab[p.k].length > 2).forEach(p => { const [x, y, u, w] = lab[p.k], l = p.et.length * 7.6, h = y > w; et += `<g class="pc" data-p="${p.k}" opacity="${f1(a)}"><path d="M${f1(u - 6)} ${f1(w - 18)}h${f1(l + 12)}v30h${f1(-l - 12)}z" fill="#fff" opacity="0"/><text x="${u}" y="${w}" font-size="14" fill="${encre}">${p.et}</text><path d="M${f1(Math.max(u + 6, Math.min(u + l - 10, x)))} ${f1(h ? w + 5 : w - 14)}L${f1(x)} ${f1(y)}" stroke="${encre}" stroke-width="1.300"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.800" fill="${encre}"/></g>`; });
    [...pieces].filter(p => lab[p.k] && lab[p.k].length === 2).sort((p, q) => lab[q.k][1] - lab[p.k][1]).forEach(p => { const [x, y] = lab[p.k], yl = Math.min(y, bas - 26); bas = yl; et += `<g class="pc" data-p="${p.k}" opacity="${f1(a)}"><path d="M2 ${f1(yl - 22)}h112v32H2z" fill="#fff" opacity="0"/><text x="8" y="${f1(yl - 4)}" font-size="14" fill="${encre}">${p.et}</text><path d="M8 ${f1(yl + 3)}H${f1(Math.max(8 + p.et.length * 7.6, Math.min(x - 14, 118)))}L${f1(x + 3)} ${f1(y)}" fill="none" stroke="${encre}" stroke-width="1.300"/><circle cx="${f1(x + 3)}" cy="${f1(y)}" r="2.800" fill="${encre}"/></g>`; }); }
  return DEFS + svg + et;
}
export const piece = (k, c) => `<g class="pc" data-p="${k}">${c}</g>`;
// coupelles et petits tas de poudre (I = iso(…)) : ingrédients d'une boisson, d'une chaufferette…
export const hasard = (i, s = 1) => { const q = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); };
export const coupelle = (I, X, Y, z, r = 24) => I.cyl(X, Y, z, r - 5, 1.6, '#c3d3df', '#e6eff5') + I.cyl(X, Y, z + 1.6, r, 3, '#cfe0ea', '#f4f9fc', r - 2) + I.disque(X, Y, z + 3.4, r - 2, '#e4eef4');
export const tas = (I, X, Y, z, R, h, cs, bord, n, r, rond = false) => {
  const G = [...Array(n)].map((_, i) => { const a = hasard(i) * TAU, q = Math.sqrt(hasard(i, 2)); return [X + R * q * Math.cos(a), Y + R * q * Math.sin(a), z + h * (1 - q) * .95 + .4, i]; }).sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2]);
  return G.map(([x, y, u, i]) => { const p = I.P(x, y, u), d = r * I.k; return `<rect x="${f1(p[0] - d)}" y="${f1(p[1] - d)}" width="${f1(2 * d)}" height="${f1(2 * d)}" rx="${rond ? f1(d) : 0}" fill="${cs[i % cs.length]}" stroke="${bord}" stroke-width=".4" transform="rotate(${Math.round(hasard(i, 3) * 90)} ${f1(p[0])} ${f1(p[1])})"/>`; }).join('');
};
// solide de révolution (bouteille, bécher, bouilloire) : prof = [[rayon, hauteur], …] de bas en haut, arrondi entre deux points
const EX = 1.2247, EY = .622; // demi-axes de l'ellipse d'un cercle horizontal, pour iso()
export const tour = (I, X, Y, z, prof, c, { op = 1, haut = c, reflet = 1, bord = '' } = {}) => {
  const L = []; prof.forEach((p, i) => { const q = prof[i + 1]; L.push(p); if (q && Math.abs(q[0] - p[0]) > .2) for (let j = 1; j < 7; j++) L.push([mix(p[0], q[0], doux(j / 7)), mix(p[1], q[1], j / 7)]); });
  const Q = L.map(([r, h]) => { const p = I.P(X, Y, z + h); return [p[0], p[1], r * EX * I.k, r * EY * I.k]; }), a = Q[0], b = Q[Q.length - 1];
  const d = `M${f1(a[0] - a[2])} ${f1(a[1])}A${f1(a[2])} ${f1(a[3])} 0 0 0 ${f1(a[0] + a[2])} ${f1(a[1])}L${Q.map(q => f1(q[0] + q[2]) + ' ' + f1(q[1])).join('L')}A${f1(b[2])} ${f1(b[3])} 0 0 ${haut === 'none' ? 1 : 0} ${f1(b[0] - b[2])} ${f1(b[1])}L${[...Q].reverse().map(q => f1(q[0] - q[2]) + ' ' + f1(q[1])).join('L')}z`;
  return `<path d="${d}" fill="${c}" opacity="${op}" ${bord}/><path d="${d}" fill="url(#ob-C)" opacity="${reflet}"/>` + (haut === 'none' ? '' : `<ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${f1(b[2])}" ry="${f1(b[3])}" fill="${haut}" opacity="${op}"/><ellipse cx="${f1(b[0])}" cy="${f1(b[1])}" rx="${f1(b[2])}" ry="${f1(b[3])}" fill="url(#ob-D)" stroke="#fff" stroke-opacity=".6" stroke-width="1"/>`);
};
// bande collée sur un cylindre (étiquette, graduation), entre deux hauteurs et deux angles (0 = droite, π = gauche, face avant)
export const bandeau = (I, X, Y, z, r, h1, h2, a1, a2, c, plus = '') => {
  const S = (a, h) => { const p = I.P(X, Y, z + h); return f1(p[0] + r * EX * I.k * Math.cos(a)) + ' ' + f1(p[1] + r * EY * I.k * Math.sin(a)); }, A = [], B = [];
  for (let i = 0; i <= 20; i++) { const a = mix(a1, a2, i / 20); A.push(S(a, h1)); B.push(S(a, h2)); }
  return `<path d="M${A.join('L')}L${B.reverse().join('L')}z" fill="${c}" ${plus}/>`;
};
// indices et exposants dans un texte SVG : ind('K', 's'), ind('c', 'A')
export const ind = (a, b, q = 11) => `${a}<tspan dy="${f1(q * .35)}" font-size="${q}">${b}</tspan><tspan dy="${f1(-q * .35)}">\u200b</tspan>`;
// volumes de révolution autour d'un axe parallèle à x (I = iso(…), axe en y = yc, z = zc) : disque(x, r), cyl(x1, x2, r) avec sa face avant, tube (r1 → r2), face plane tournée vers +x
export const axeX = (I, yc, zc, n = 40) => {
  const poly = (L, c, plus = '') => `<path d="M${L.map(p => I.s(I.P(...p))).join('L')}z" fill="${c}" ${plus}/>`, rond = (x, r) => [...Array(n)].map((_, i) => [x, yc + r * Math.cos(i / n * TAU), zc + r * Math.sin(i / n * TAU)]);
  const disque = (x, r, c, plus) => poly(rond(x, r), c, plus);
  const cyl = (x1, x2, r, c, face = c, r2 = r, op = '') => { const A = rond(x1, r), B = rond(x2, r2); return A.map((p, i) => { const j = (i + 1) % n, a = (i + .5) / n * TAU, ny = Math.cos(a), nz = Math.sin(a); if (ny * .5 + nz * .7 < -.14) return ''; const q = ton(c, .55 + .55 * Math.max(0, nz) + .22 * Math.max(0, ny)); return poly([p, A[j], B[j], B[i]], q, `stroke="${q}" stroke-width=".6" ${op}`); }).join('') + (face ? poly(B, face, op) + poly(B, 'url(#ob-D)', op) : ''); };
  const face = (x, y, z, w, h, c, plus) => poly([[x, y, z], [x, y + w, z], [x, y + w, z + h], [x, y, z + h]], c, plus);
  return { poly, rond, disque, cyl, face };
};

// étape avec un dessin, des réglages et une question : renvoie { dit(texte), poser(signature, svg) } ; q = question, rang = ordre des réponses
export function poste(v, o, { h, alt, regl, q, rang = 0, haut = '6em' }) {
  v.className = 'obj-vue deux'; let cl = '';
  v.innerHTML = nb(`<div class="scene"><svg viewBox="0 0 360 ${h}" data-b role="img" aria-label="${alt}"></svg></div><section class="panneau">${regl}<p data-dit aria-live="polite" style="min-height:${haut}"></p><div class="q" data-q></div></section>`);
  if (q) o.question(o.$('[data-q]'), q, undefined, rang);
  const svg = o.$('[data-b]'), d = o.$('[data-dit]');
  return { dit: t => { d.innerHTML = nb(t); }, poser: (sg, html) => { if (sg !== cl) { cl = sg; svg.innerHTML = html(); } } };
}
export const curseur = (id, nom, a, b, pas, val, bornes) => `<label for="${id}">${nom} : <span data-v="${id}"></span></label><input id="${id}" type="range" min="${a}" max="${b}" step="${pas}" value="${val}">${bornes ? `<div class="bornes petit"><span>${bornes[0]}</span><span>${bornes[1]}</span></div>` : ''}`;
export const boutons = (nom, L) => `<p style="margin:0">${nom}</p><div class="choix serre" style="--n:${L.length}">${L.map((x, i) => `<button type="button" data-m="${i}">${x}</button>`).join('')}</div>`;
// boutons exclusifs : f(indice) à chaque choix, et tout de suite avec le premier
export const choisir = (v, dep, f) => { const L = [...v.querySelectorAll('[data-m]')], va = i => { L.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); f(i); }; L.forEach((b, i) => { b.onclick = () => va(i); }); va(dep); };
// repère : x, y, w, h du cadre ; X et Y = [min, max] ; px, py = pas des graduations ; tx, ty = titres
export const repere = ({ x = 46, y, w = 300, h, X, Y, px, py, tx, ty, dx = 0, dy = 0 }) => {
  const u = q => x + (q - X[0]) / (X[1] - X[0]) * w, t = q => y + h - (q - Y[0]) / (Y[1] - Y[0]) * h; let g = '';
  for (let q = Y[0]; q <= Y[1] + 1e-9; q += py) g += `<path d="M${x} ${f1(t(q))}h${w}" stroke="#d3dde6"/><text x="${x - 6}" y="${f1(t(q) + 4.5)}" font-size="13" text-anchor="end" fill="${N}">${fr(q, dy)}</text>`;
  for (let q = X[0]; q <= X[1] + 1e-9; q += px) g += `<path d="M${f1(u(q))} ${f1(y + h)}v5" stroke="${N}"/><text x="${f1(u(q))}" y="${f1(y + h + 18)}" font-size="13" text-anchor="middle" fill="${N}">${fr(q, dx)}</text>`;
  g += `<path d="M${x} ${f1(y - 6)}V${f1(y + h)}h${w + 4}" fill="none" stroke="${N}" stroke-width="2"/><text x="${x - 36}" y="${f1(y - 14)}" font-size="13.5" fill="${N}">${ty}</text><text x="${x + w}" y="${f1(y + h + 36)}" font-size="13" text-anchor="end" fill="${N}">${tx}</text>`;
  const courbe = (f, a, b, c, l = 3.5, plus = '', n = 120) => { let d = ''; for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; d += `${i ? 'L' : 'M'}${f1(u(q))} ${f1(t(f(q)))}`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linejoin="round" ${plus}/>`; };
  const point = (a, b, c, r = 6.5) => `<circle cx="${f1(u(a))}" cy="${f1(t(b))}" r="${r}" fill="${c}" stroke="#fff" stroke-width="2"/>`;
  return { X: u, Y: t, fond: g, courbe, point };
};
export const mot = (x, y, t, c = N, q = 13.5, a = 'middle', plus = '') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${q}" text-anchor="${a}" fill="${c}" ${plus}>${nb(String(t))}</text>`;
