// Échangeur à plaques (TSTL SPCL, systèmes et procédés : principe d'un échangeur, co-courant et contre-courant, P = U·S·ΔT_ml).
// Modèle : deux débits d'eau égaux, coefficient U constant, aucune perte. Avec NUT = U·S / (q·c) :
//   contre-courant : efficacité = NUT / (1 + NUT), profils droits et parallèles ;
//   co-courant : θ_chaud − θ_froid = (θ_ce − θ_fe)·exp(−2·NUT·x), efficacité = (1 − exp(−2·NUT)) / 2.
// U = 2 000 W·m⁻²·K⁻¹ est un exemple pour un échange eau-eau dans un échangeur à plaques.
import { iso, monterObjet, piece, doux, mix, f1, fr, nb, N, calme, fleche, repere } from './outils';

const CH = '#e0652e', FR = '#3f8fd6';

export const PIECES = [
  { k: 'bati', nom: 'Le bâti fixe', et: 'Bâti fixe', role: 'Une plaque d’acier épaisse, percée de quatre ouvertures : l’entrée et la sortie de chaque fluide. Les tuyaux se branchent dessus.', lien: 'Un échangeur a toujours deux circuits, donc deux entrées et deux sorties.' },
  { k: 'plaques', nom: 'Les plaques', et: 'Plaques', role: 'De fines feuilles d’acier inoxydable, ondulées. D’un côté d’une plaque coule le fluide chaud, de l’autre le fluide froid.', lien: 'L’énergie traverse le métal par conduction, et passe des fluides au métal par convection.', q: 'Pourquoi les plaques sont-elles ondulées ?', bon: 'Pour augmenter la surface et agiter les fluides', faux: ['Pour que les fluides se mélangent', 'Pour isoler le fluide chaud du froid'], pq: 'La puissance échangée P = U·S·ΔT_ml grandit avec la surface S et avec le coefficient U. L’agitation augmente U.' },
  { k: 'joints', nom: 'Les joints', et: 'Joints', role: 'Un joint collé autour de chaque plaque. Il rend l’ensemble étanche et envoie le fluide chaud dans un intervalle, le fluide froid dans le suivant.', lien: 'Les deux fluides échangent de l’énergie sans échanger de matière.', q: 'Les deux fluides se mélangent-ils ?', bon: 'Non, une plaque les sépare toujours', faux: ['Oui, au milieu de l’échangeur', 'Oui, quand le débit est grand'], pq: 'Seule l’énergie traverse la paroi. C’est ce qui permet de chauffer de l’eau potable ou du lait avec un autre liquide.' },
  { k: 'mobile', nom: 'Le plateau mobile', et: 'Plateau mobile', role: 'Il serre tout l’empilement contre le bâti fixe. En le reculant, on peut nettoyer les plaques ou en ajouter.', lien: 'Ajouter des plaques augmente la surface d’échange S.', q: 'Les plaques se couvrent de tartre. Que devient la puissance échangée ?', bon: 'Elle diminue', faux: ['Elle augmente', 'Elle ne change pas'], pq: 'Le tartre ajoute une résistance thermique sur la paroi : le coefficient U baisse. C’est pourquoi on démonte et on nettoie.' },
  { k: 'tirants', nom: 'Les tiges de serrage', et: 'Tiges de serrage', role: 'De longues tiges filetées, avec des écrous. Elles maintiennent l’empilement serré pour que les joints restent étanches.', lien: 'La pression des fluides pousse les plaques : sans serrage, l’appareil fuirait.' },
  { k: 'barre', nom: 'La barre porteuse', et: 'Barre porteuse', role: 'Les plaques y sont accrochées et coulissent dessus. On les remonte dans le bon ordre.', lien: 'L’ordre des plaques fixe le chemin des deux fluides.' }];

export function dessin(t) {
  const e = doux(t), k = mix(6.4, 4.5, e), I = iso(mix(168, 134, e), mix(300, 252, e), k), { P, boite, ligne, s } = I, lab = {};
  const poly = (L, c, plus = '') => `<path d="M${L.map(p => s(P(...p))).join('L')}z" fill="${c}" ${plus}/>`;
  const face = (x, y, z, w, h, c, plus) => poly([[x, y, z], [x, y + w, z], [x, y + w, z + h], [x, y, z + h]], c, plus);
  const trou = (x, y, z, r, c) => poly([...Array(20)].map((_, i) => [x, y + r * Math.cos(i / 10 * Math.PI), z + r * Math.sin(i / 10 * Math.PI)]), c);
  const n = 7, pas = mix(1.1, 6.2, e), xm = 2.4 + n * pas + mix(0, 2, e);
  const c0 = P(xm / 2, 7, 0); let o = `<ellipse cx="${f1(c0[0])}" cy="${f1(c0[1] + 8)}" rx="${f1(mix(14, 34, e) * k)}" ry="${f1(mix(6, 9, e) * k)}" fill="#122036" opacity=".12"/>`;
  // bâti fixe et ses quatre raccords
  let c = boite(0, 0, 0, 2, 14, 27, .2, '#2f6f86', '#4d93aa');
  for (const [y, z, col] of [[3.4, 23, CH], [3.4, 4, CH], [10.6, 23, FR], [10.6, 4, FR]]) c += trou(2.02, y, z, 2.2, '#cfe0e8') + trou(2.04, y, z, 1.5, col);
  o += piece('bati', c); lab.bati = [...P(1, 14, 6), 8, P(1, 14, 6)[1] + 56];
  // tiges du fond, puis les plaques de l'arrière vers l'avant
  const tige = (y, z) => ligne([[1.6, y, z + mix(0, 4, e) * (z > 10 ? 1 : -1)], [xm + 2.6, y, z + mix(0, 4, e) * (z > 10 ? 1 : -1)]], '#8d9aa8', .7);
  o += piece('tirants', tige(.4, 1.2) + tige(.4, 25.8));
  for (let i = 0; i < n; i++) {
    const x = 2.4 + i * pas, chaud = i % 2 === 0, col = chaud ? CH : FR;
    let p = face(x, 1.2, 1.6, 11.6, 23.8, '#dbe3ea', 'stroke="#8ba0b2" stroke-width="1"');
    for (let j = 0; j < 8; j++) p += ligne([[x + .05, 2.6, 6 + j * 2], [x + .05, 7, 7.8 + j * 2], [x + .05, 11.4, 6 + j * 2]], '#9fb1c0', .28);
    for (const [y, z] of [[3.4, 23], [3.4, 4], [10.6, 23], [10.6, 4]]) p += trou(x + .1, y, z, 1.4, '#5b6d86');
    o += piece('plaques', p);
    o += piece('joints', face(x + .12, 1.6, 2, 10.8, 23, 'none', `stroke="${col}" stroke-width="${f1(mix(.45, .7, e) * k)}" stroke-linejoin="round"`));
    if (i === n - 1) { lab.plaques = [...P(x, 12.8, 12), 8, P(x, 12.8, 12)[1] + 40]; }
    if (i === 1) lab.joints = [...P(x, 2, 25), 10, P(x, 2, 25)[1] - 70];
  }
  c = boite(xm, 0, 0, 2, 14, 27, .2, '#2f6f86', '#4d93aa') + face(xm + 2.02, 2, 2, 10, 23, 'none', 'stroke="#7db4c6" stroke-width="2"');
  o += piece('mobile', c); lab.mobile = [...P(xm + 2, 9, 4), 216, P(xm + 2, 9, 4)[1] + 46];
  o += piece('tirants', tige(13.6, 1.2) + tige(13.6, 25.8)); lab.tirants = [...P(xm + 2.6, 13.6, 25.8 + mix(0, 4, e)), 8, P(xm + 2.6, 13.6, 25.8)[1] - 40];
  o += piece('barre', boite(0, 5.8, 27 + e * 8, xm + 3, 2.4, 1.6, .2, '#7a8794', '#c3cdd6')); lab.barre = [...P(xm * .55, 7, 29 + e * 8), 244, P(xm * .55, 7, 29 + e * 8)[1] - 44];
  return { svg: o, lab };
}

// ───────── 1. Le trajet des deux fluides (coupe de l'échangeur)
function trajet(v, o) {
  let T = 0, av = performance.now(), cl = -1; v.className = 'obj-vue deux';
  v.innerHTML = nb(`<div class="scene"><svg viewBox="0 0 360 320" data-b role="img" aria-label="Coupe : eau chaude et eau froide dans des intervalles alternés"></svg></div><section class="panneau"><p>De part et d’autre de chaque plaque, un fluide différent. L’énergie va du <b>chaud</b> vers le <b>froid</b>, à travers le métal.</p><div class="q" data-q></div></section>`);
  o.question(o.$('[data-q]'), { q: 'Par quoi l’énergie passe-t-elle d’un fluide à l’autre ?', bon: 'À travers la plaque qui les sépare', faux: ['Par un mélange des deux eaux', 'Par rayonnement seulement'], pq: 'Convection de l’eau chaude vers la plaque, conduction à travers le métal, puis convection de la plaque vers l’eau froide.' }, undefined, 1);
  const svg = o.$('[data-b]'), teinte = (a, b, u) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * u)).join()})`;
  o.animer(q => { const dt = Math.min(60, q - av); av = q; if (!calme()) T += dt / 1000; const sg = Math.floor(T * 24); if (sg === cl) return; cl = sg; let g = '<rect width="360" height="320" fill="#f3f8fb"/>';
    for (let i = 0; i < 6; i++) { const x = 30 + i * 52, chaud = i % 2 === 0;
      for (let j = 0; j < 10; j++) { const u = j / 9, y = 40 + j * 23; g += `<rect x="${x + 3}" y="${y}" width="40" height="23.5" fill="${chaud ? teinte([224, 101, 46], [240, 176, 120], u) : teinte([150, 130, 205], [63, 143, 214], u)}" opacity=".55"/>`; }
      for (let j = 0; j < 4; j++) { const d = (T * 46 + j * 58 + i * 11) % 220, y = chaud ? 46 + d : 262 - d; g += fleche(x + 23, y - (chaud ? 8 : -8), x + 23, y + (chaud ? 8 : -8), '#122036', 4); }
      if (i < 5) for (let j = 0; j < 3; j++) { const d = calme() ? .5 : (T * .8 + j * .33 + i * .2) % 1, xp = x + 47.5, dir = chaud ? 1 : -1; g += fleche(xp - dir * 14 + dir * d * 8, 84 + j * 66, xp + dir * 8 + dir * d * 8, 84 + j * 66, '#c79a00', 3.5); } }
    for (let i = 0; i < 7; i++) g += `<rect x="${26 + i * 52}" y="34" width="7" height="242" rx="3" fill="#8ba0b2"/>`;
    svg.innerHTML = g + `<text x="56" y="24" font-size="13" text-anchor="middle" fill="#a63d12">entre chaud</text><text x="108" y="296" font-size="13" text-anchor="middle" fill="#2b5fb0">entre froid</text><text x="12" y="314" font-size="12" fill="#4a5a6e">flèches jaunes : énergie qui traverse les plaques</text>`; });
}

// ───────── 2. Co-courant ou contre-courant
const C = .20 * 4180, U = 2000, TC = 70, TF = 10;
export function profils(S, contre) {
  const nut = U * S / C, D = TC - TF, eff = contre ? nut / (1 + nut) : (1 - Math.exp(-2 * nut)) / 2;
  const fc = x => contre ? TC - eff * D * x : TC - D / 2 * (1 - Math.exp(-2 * nut * x));
  const ff = x => contre ? TF + eff * D * (1 - x) : TF + D / 2 * (1 - Math.exp(-2 * nut * x));
  return { fc, ff, eff, P: C * eff * D, sc: fc(1), sf: ff(contre ? 0 : 1) };
}
function sens(v, o) {
  let contre = false, S = .4, cl = ''; v.className = 'obj-vue deux';
  v.innerHTML = nb(`<div class="scene"><svg viewBox="0 0 360 300" data-b role="img" aria-label="Températures des deux eaux le long de l’échangeur"></svg></div><section class="panneau"><p style="margin:0">Sens des deux eaux</p><div class="choix" style="--n:2"><button type="button" data-w="0">Co-courant : même sens</button><button type="button" data-w="1">Contre-courant : sens contraires</button></div><label for="ec-s">Surface d’échange : <span data-tt></span></label><input id="ec-s" type="range" min="0.1" max="2" step="0.05" value="${S}"><p data-dit aria-live="polite" style="min-height:6em"></p><div class="q" data-q></div></section>`);
  const svg = o.$('[data-b]'), r = o.$('#ec-s');
  const maj = () => {
    S = +r.value; const p = profils(S, contre), sg = contre + S.toFixed(2); if (sg === cl) return; cl = sg;
    v.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.w === contre));
    o.$('[data-tt]').textContent = `${fr(S, 2)}\u00a0m²`;
    o.$('[data-dit]').innerHTML = nb(`L’eau chaude sort à <b>${fr(p.sc, 0)} °C</b>, l’eau froide à <b>${fr(p.sf, 0)} °C</b>.<br>Puissance échangée : <b>${fr(p.P / 1000, 1)} kW</b>.`);
    const g = repere({ y: 40, h: 200, X: [0, 1], Y: [0, 80], px: 1, py: 20, tx: '', ty: 'température (°C)' });
    const sensFroid = contre ? fleche(g.X(.62), g.Y(2), g.X(.38), g.Y(2), FR, 4.5) : fleche(g.X(.38), g.Y(2), g.X(.62), g.Y(2), FR, 4.5);
    svg.innerHTML = `<rect width="360" height="300" fill="#f3f8fb"/>${g.fond}${g.courbe(p.fc, 0, 1, CH, 4.5)}${g.courbe(p.ff, 0, 1, FR, 4.5)}${fleche(g.X(.38), g.Y(77), g.X(.62), g.Y(77), CH, 4.5)}${sensFroid}<text x="${f1(g.X(.04))}" y="${f1(g.Y(74))}" font-size="13" fill="#a63d12">eau chaude</text><text x="${f1(g.X(.04))}" y="${f1(g.Y(4))}" font-size="13" fill="#2b5fb0">eau froide</text><text x="${f1(g.X(.5))}" y="286" font-size="13" text-anchor="middle" fill="${N}">position (0 : entrée de l’eau chaude, 1 : sa sortie)</text>`;
  };
  r.oninput = maj; v.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => { contre = !!+b.dataset.w; maj(); }; }); maj();
  o.question(o.$('[data-q]'), { q: 'Avec la même surface, quel sens transfère le plus de puissance ?', bon: 'Le contre-courant', faux: ['Le co-courant', 'Les deux transfèrent autant'], pq: 'À contre-courant, l’écart de température reste important tout le long. À co-courant, les deux eaux finissent par avoir presque la même température et n’échangent plus.' });
}
const echanger = (v, o) => o.etapes(v, [
  ['Le trajet', el => trajet(el, o), { voir: 'Une coupe de l’échangeur. Les traits gris sont les plaques. L’eau chaude descend dans un intervalle sur deux, l’eau froide monte dans les autres.', faire: 'Suivez les flèches, puis répondez à la question.' }],
  ['Le sens', el => sens(el, o), { voir: 'La température des deux eaux, d’un bout à l’autre de l’échangeur. Les flèches en haut et en bas donnent le sens de chaque eau.', faire: 'Comparez les deux sens, puis augmentez la surface.' }]]);

function calculer(v, o) {
  v.className = 'obj-vue'; v.innerHTML = nb(`<section class="panneau" style="max-width:640px;width:100%;margin:0 auto"><h3>Choisir le nombre de plaques</h3><p>On veut chauffer de l’eau de 10 °C à 40 °C, au débit de 0,20 kg·s⁻¹, avec de l’eau chaude entrant à 70 °C au même débit. Contre-courant, sans pertes. c = 4 180 J·kg⁻¹·K⁻¹.</p><div class="q" data-c></div></section>`);
  o.calculs(o.$('[data-c]'), [
    { q: 'Puissance reçue par l’eau froide, en kW, avec une décimale', v: 25.1, tol: .051, aide: 'P = q·c·Δθ, avec Δθ = 40 − 10.', dit: 'P = 0,20 × 4 180 × 30 = 25 080 W, soit 25,1 kW.' },
    { q: 'Température de sortie de l’eau chaude, en °C', v: 40, tol: .5, aide: 'Même débit et même c : elle perd autant de degrés que l’eau froide en gagne.', dit: '70 − 30 = 40 °C.' },
    { avant: 'Aux deux extrémités, l’écart entre l’eau chaude et l’eau froide vaut 30 K : ΔT_ml = 30 K. On prend U = 2 000 W·m⁻²·K⁻¹.', q: 'Surface d’échange nécessaire, en m², avec deux décimales', v: .42, tol: .0051, aide: 'P = U·S·ΔT_ml, avec P en watts.', dit: 'S = 25 080 ÷ (2 000 × 30) = 0,42 m².' },
    { avant: 'Chaque plaque apporte 0,050 m² de surface d’échange.', q: 'Nombre minimal de plaques', v: 9, tol: .1, aide: 'Divisez la surface par celle d’une plaque, puis arrondissez au nombre entier supérieur.', dit: '0,42 ÷ 0,050 = 8,4 : il faut 9 plaques.' }]);
}
const metier = (v, o) => o.metier(v, {
  titre: 'Le génie des procédés',
  texte: '<p>Dans une laiterie, le lait est pasteurisé dans un échangeur à plaques : chauffé quelques secondes, puis refroidi en cédant son énergie au lait froid qui arrive. Choisir le nombre de plaques, surveiller les températures, démonter et nettoyer : c’est un travail de production et de maintenance.</p>',
  cours: 'Réutiliser l’énergie du liquide chaud qui sort pour préchauffer le liquide froid qui entre évite d’en acheter deux fois.',
  apres: 'On y accède notamment par un BUT Chimie (parcours génie chimique), un BUT Métiers de la transition et de l’efficacité énergétiques ou un BTS Fluides, énergies, domotique.',
  femme: 'Émilie du Châtelet', fTexte: '<p>Scientifique française (1706-1749). En 1737, elle concourt à un prix de l’Académie des sciences sur la nature et la propagation du feu. Elle ne gagne pas, mais l’Académie publie son mémoire, chose alors sans précédent pour une femme.</p><p>Elle a ensuite traduit et commenté en français le grand traité de Newton, traduction qui sert encore.</p>',
  limites: 'Les courbes viennent d’un modèle simple : débits égaux, U constant, aucune perte vers l’air. La valeur U = 2 000 W·m⁻²·K⁻¹ est un exemple pour deux eaux ; elle dépend des débits, des plaques et de l’encrassement. Le dessin montre sept plaques ; un appareil réel en compte souvent des dizaines.' });
export const monterEchangeur = racine => monterObjet(racine, [
  ['Éclater', (v, o) => o.eclater(v, { pieces: PIECES, dessin, titre: 'Échangeur à plaques', intro: 'Deux liquides se transmettent de l’énergie sans jamais se toucher. Regardons comment.' })],
  ['Échanger', echanger], ['Calculer', calculer], ['Métier', metier]]);
