// Ceinture de sécurité à enrouleur (2de, modéliser une action par une force).
// Sources : brevet US 10017150 (pièces, capteur à bille, barre de torsion) ; L'argus, laboratoire Renault (limiteur d'effort à 400 daN) ; VTI (mannequin SET 50F).
import { iso, monterObjet, piece, doux, mix, f1, lim, nb, N, TAU, ton, DEFS, fleche, vecteur, calme } from './outils';

export const PIECES = [
  { k: 'couv', nom: 'Le couvercle', et: 'Couvercle', role: 'Il protège le mécanisme de blocage de la poussière et porte une extrémité de la bobine.', lien: 'Il est immobile par rapport à la voiture : c’est un bon repère pour décrire le mouvement des autres pièces.' },
  { k: 'bille', nom: 'Le capteur à bille', et: 'Bille', role: 'Une bille est posée dans une petite coupelle fixée à la voiture. Quand la voiture freine fort, la bille continue sur sa lancée, monte sur le bord et soulève un levier.', lien: 'C’est le principe d’inertie : sans force horizontale suffisante, la bille garde sa vitesse.', q: 'Et si on remplaçait la bille par un bloc collé à la coupelle ?', bon: 'La ceinture ne se bloquerait plus au freinage', faux: ['Rien ne changerait', 'La ceinture se bloquerait plus vite'], pq: 'Collé, le bloc ralentirait avec la voiture. Il ne soulèverait plus le levier. C’est parce que la bille est libre qu’elle détecte le freinage.' },
  { k: 'roue', nom: 'La roue de blocage', et: 'Roue dentée', role: 'Elle tourne avec la bobine. Dès que le levier se prend dans ses dents, un cliquet bloque la bobine : la sangle ne sort plus.', lien: 'Le cliquet exerce une force sur la roue, et la roue exerce sur lui une force opposée, de même valeur : ce sont les actions réciproques.', q: 'Quand la roue n’est pas bloquée, que se passe-t-il si vous vous penchez doucement ?', bon: 'La sangle se déroule', faux: ['La sangle se bloque', 'La boucle s’ouvre'], pq: 'La ceinture vous laisse bouger tant que les mouvements sont lents. Elle ne se bloque qu’en cas de freinage fort ou de traction brutale.' },
  { k: 'bob', nom: 'La bobine et la sangle', et: 'Bobine, sangle', role: 'La sangle s’enroule sur la bobine. Au centre, une barre de métal, la barre de torsion, relie la bobine à la partie bloquée.', lien: 'La sangle tire sur le passager. On modélise cette action par une force, représentée par un vecteur.', q: 'Pendant un choc violent, pourquoi la barre de torsion se tord-elle ?', bon: 'Pour laisser filer un peu de sangle et limiter la force sur le thorax', faux: ['Parce qu’elle est trop fragile', 'Pour serrer plus fort le passager'], pq: 'C’est voulu : c’est le limiteur d’effort. Sur certaines voitures il agit vers 4 000 N. Sans lui, la sangle pourrait casser des côtes.' },
  { k: 'etrier', nom: 'L’étrier', et: 'Étrier', role: 'Cette armature en acier est vissée à la carrosserie. Pendant le choc, c’est elle qui transmet la force de la voiture à la sangle.', lien: 'Une force est exercée par un objet sur un autre. Ici : la carrosserie agit sur l’étrier, l’étrier sur la bobine, la sangle sur le passager.' },
  { k: 'pret', nom: 'Le prétensionneur', et: 'Prétensionneur', role: 'Au tout début du choc, une petite charge produit du gaz. Il pousse un projectile contre les dents d’une roue : la bobine tourne à l’envers et plaque la sangle contre le corps.', lien: 'Une force met la roue en mouvement : sa vitesse varie.', q: 'Pourquoi porter un gros blouson sous la ceinture est-il une mauvaise idée ?', bon: 'Il laisse du jeu entre la sangle et le corps', faux: ['Il rend la voiture plus lourde', 'Il empêche la bille de rouler'], pq: 'Tant que la sangle n’appuie pas sur le corps, elle ne le retient pas : le passager continue d’avancer. Le prétensionneur rattrape un peu de jeu, pas tout.' },
  { k: 'ressort', nom: 'Le ressort spiral', et: 'Ressort', role: 'Il est enroulé comme celui d’une montre mécanique. Il rembobine la sangle quand vous détachez la ceinture et la garde légèrement tendue le reste du temps.', lien: 'La force qu’il exerce est faible. Ce n’est pas lui qui vous retient pendant un choc.' }];

export function dessin(t, b = 0) {
  const e = doux(t), k = mix(1.72, 1.13, e), I = iso(mix(186, 222, e), mix(250, 418, e), k), { P, cyl, boite, prisme, roue, disque, ligne, mur, boule, rond, bord, tube } = I;
  const Z = (a, c) => mix(a, c, e), X = 40, Y = 40, lab = {}, L = (q, x, y, z) => { lab[q] = P(x, y, z); };
  const z = { ressort: 0, pret: Z(13, 52), etrier: Z(24, 100), bob: Z(31, 142), roue: Z(78, 222), bille: Z(84, 262), couv: Z(86, 312) };
  const sol = P(X, Y, 0), a = b * .5; let o = `<ellipse cx="${f1(sol[0])}" cy="${f1(sol[1] + 14 * k)}" rx="${f1(70 * k)}" ry="${f1(30 * k)}" fill="#122036" opacity=".15"/>`;
  // ressort spiral dans son boîtier
  const sp = []; for (let i = 0; i <= 150; i++) { const q = i / 150, r = 5 + 24 * q, an = q * TAU * 5.2; sp.push([X + r * Math.cos(an), Y + r * Math.sin(an), z.ressort + 11.5]); }
  o += piece('ressort', cyl(X, Y, z.ressort, 36, 12, '#4a5a73', '#5d6f8b') + disque(X, Y, z.ressort + 12, 31, '#26324a') + ligne(sp, '#8fa6c4', 2.2) + ligne(sp, '#e4edf8', .9) + cyl(X, Y, z.ressort + 11, 5, 4, '#c9d3df')); L('ressort', X - 25, Y + 25, z.ressort + 6);
  // prétensionneur : roue dentée et tube à gaz
  const zp = z.pret; o += piece('pret', cyl(X, Y, zp, 33, 4, '#8593a8', '#a9b6c8') + prisme(roue(X, Y, 19, 24, 14, .1), zp + 4, 6, '#d08a2c', '#efb04a') + disque(X, Y, zp + 10, 8, '#6b4413') + tube([8, 78, zp + 7], [62, 78, zp + 7], 7, '#c7462f', false) + tube([60, 78, zp + 7], [70, 78, zp + 7], 7, '#39465c', false) + tube([10, 76, zp + 7], [10, 58, zp + 7], 6, '#c7462f')); L('pret', 4, 72, zp + 7);
  // étrier : plaque percée et dos relevé
  const ze = z.etrier; o += piece('etrier', boite(0, -2, ze, 5, 84, 52, .5, '#9fb0c4', '#c6d2df') + boite(0, -2, ze, 82, 84, 6, 6, '#9fb0c4', '#c6d2df', rond(X + 1, Y, 21)) + [[70, 8], [70, 72]].map(([x, y]) => cyl(x, y, ze + 6, 5, 3, '#5a6a80', '#7f90a8')).join('')); L('etrier', 0, 82, ze + 3);
  // bobine, barre de torsion, sangle qui part vers l'avant
  const zb = z.bob, H = 40, sr = 27; let g = cyl(X, Y, zb, 31, 3, '#c9d3df', '#e6edf5') + cyl(X, Y, zb + 3, sr, H - 6, '#e8582f', '#ff7a4c');
  for (let r = 11; r < sr; r += 3.4) g += disque(X, Y, zb + H - 3, r, 'none', `stroke="#a83a1a" stroke-width="${f1(.9 * k)}"`);
  const y0 = Y + sr, bout = 122; g += mur([X, y0], [bout, y0], zb + 4, H - 8, '#f0653a') + mur([X, y0], [bout, y0], zb + 7, 3, '#ffd1bd') + mur([X, y0], [bout, y0], zb + H - 11, 3, '#ffd1bd') + mur([X, y0], [bout, y0], zb + 4, H - 8, 'url(#ob-V)');
  for (let x = X + 6; x < bout; x += 6) g += ligne([[x, y0, zb + 11], [x, y0, zb + H - 12]], '#c94c24', .5);
  g += cyl(X, Y, zb + H - 3, 9, 3, '#c9d3df', '#e6edf5') + cyl(X, Y, zb + H, 5, Z(2, 24), '#6f7f95', '#aebccd'); o += piece('bob', g); L('bob', X - 22, Y + 22, zb + 14);
  // roue de blocage et cliquet
  const zr = z.roue, ar = a * (e > .9 ? 1 : 0); o += piece('roue', prisme(roue(X, Y, 25, 31, 18, ar), zr, 5, '#3c79c9', '#5b9bea', rond(X, Y, 7)) + disque(X, Y, zr + 5, 15, 'none', `stroke="#2a5b9d" stroke-width="${f1(1.4 * k)}"`) + prisme([[80, 58], [84, 66], [70, 72], [60, 63], [66, 60]].reverse(), zr, 5, '#3b4860', '#56657f')); L('roue', X - 22, Y + 22, zr + 2);
  // capteur à bille
  const zc = z.bille, db = e > .9 && b ? 5 * Math.max(0, Math.sin(b * 1.6)) : 0; o += piece('bille', boite(46, 46, zc, 34, 26, 4, 5, '#d5dde7', '#eef3f8') + cyl(63, 59, zc + 4, 11, 3, '#b9c5d3', '#93a2b6') + boule(63 + db, 59, zc + 13 + db * .3, 8, '#c5ced9') + prisme(bord(40, 54, 40, 10, 3), zc + 22 + db * .5, 2.5, '#d9a73a', '#f3c75c')); L('bille', 46, 72, zc + 2);
  o += piece('couv', cyl(X, Y, z.couv, 40, 13, '#26324a', '#3a4963') + disque(X, Y, z.couv + 13, 31, 'none', `stroke="#55678a" stroke-width="${f1(1.4 * k)}"`) + cyl(X, Y, z.couv + 13, 9, 3, '#4a5a73', '#6a7d9b') + [0, 1, 2].map(i => disque(X + 34 * Math.cos(i * TAU / 3 + .5), Y + 34 * Math.sin(i * TAU / 3 + .5), z.couv + 13.2, 2.6, '#aebccd')).join('')); L('couv', X - 28, Y + 28, z.couv + 6);
  return { svg: o, lab };
}

// ───────── Bloquer : la bille, le levier et la roue
function bloquer(v, o) {
  v.className = 'obj-vue deux';
  v.innerHTML = nb(`<div class="scene"><svg viewBox="0 0 360 330" data-b role="img" aria-label="Bille, levier et roue dentée"></svg></div><section class="panneau"><div class="choix"><button type="button" data-a="lent">Se pencher doucement</button><button type="button" data-a="frein">Freiner fort</button><button type="button" data-a="sec">Tirer d’un coup sec</button></div><p data-dit aria-live="polite" style="min-height:5.8em">Essayez les trois : dans quels cas la sangle sort-elle encore ?</p><div class="q" data-q></div></section>`);
  const svg = o.$('[data-b]'), dit = o.$('[data-dit]'), T = { lent: 'La roue tourne librement : la sangle suit votre mouvement.', frein: 'La voiture ralentit, la bille garde sa vitesse. Elle monte sur le bord de la coupelle et soulève le levier : la roue est bloquée.', sec: 'La voiture ne freine pas, donc la bille ne bouge pas. Un second système réagit : il se bloque quand la bobine se met à tourner trop brusquement.' };
  let act = null, t0 = 0, ang = 0, av = performance.now();
  v.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { act = b.dataset.a; t0 = performance.now(); v.querySelectorAll('[data-a]').forEach(x => x.setAttribute('aria-pressed', x === b)); dit.textContent = T[act]; }; });
  o.question(o.$('[data-q]'), { q: 'La voiture freine. Qu’est-ce qui pousse la bille vers l’avant ?', bon: 'Rien : elle continue, et c’est la voiture qui ralentit', faux: ['Une force vers l’avant, créée par le freinage', 'Le ressort de la ceinture'], pq: 'Vue de la route, la bille avance à peu près à la même vitesse qu’avant. C’est la coupelle qui ralentit sous elle. Aucune force ne la pousse vers l’avant.' }, undefined, 1);
  const dent = 20, CX = 190, CY = 116;
  o.animer(n => {
    const dt = Math.min(60, n - av) / 1000; av = n; const s = act ? (n - t0) / 1000 : 0; let bille = 0, sec = 0, tire = 0;
    if (act === 'lent') { const c = s % 5; tire = c < 2.2 ? .8 : c > 2.7 && c < 4.6 ? -.93 : 0; }
    if (act === 'frein') { bille = s < 3.2 ? doux(lim(s / .35)) : 1 - doux(lim((s - 3.2) / .5)); tire = s < .3 ? .9 : 0; }
    if (act === 'sec') { sec = s < 3.2 ? doux(lim((s - .12) / .12)) : 1 - doux(lim((s - 3.2) / .4)); tire = s < .16 ? 3.4 : 0; }
    ang += tire * dt; const pas = TAU / dent; if (bille > .95 || sec > .95) ang += (Math.round((ang - .02) / pas) * pas + .02 - ang) * .35;
    const defil = ang * 46; let r = '';
    for (let i = 0; i < dent; i++) { const a = ang + i * pas; r += `${i ? 'L' : 'M'}${f1(CX + 66 * Math.cos(a))} ${f1(CY + 66 * Math.sin(a))}L${f1(CX + 78 * Math.cos(a + pas * .12))} ${f1(CY + 78 * Math.sin(a + pas * .12))}L${f1(CX + 66 * Math.cos(a + pas * .8))} ${f1(CY + 66 * Math.sin(a + pas * .8))}`; }
    const bx = 190 + 21 * bille, by = 262 - 9 * bille, lev = -bille * 9.5, bloc = bille > .8 || sec > .8;
    svg.innerHTML = DEFS + `<rect width="360" height="330" fill="#eaf4f8"/><path d="M0 296H360V330H0z" fill="#9fb0c4"/>
    <path d="M236 116L352 ${40}" stroke="#c94c24" stroke-width="26"/><path d="M236 116L352 40" stroke="#f0653a" stroke-width="22"/><path d="M236 116L352 40" stroke="#ffd1bd" stroke-width="3" stroke-dasharray="7 9" stroke-dashoffset="${f1(-defil)}"/>
    <path d="${r}z" fill="#5b9bea" stroke="#2a5b9d" stroke-width="2"/><path d="${r}z" fill="url(#ob-D)"/>
    <circle cx="${CX}" cy="${CY}" r="50" fill="#f0653a"/>${[46, 41, 36, 31].map(q => `<circle cx="${CX}" cy="${CY}" r="${q}" fill="none" stroke="#c94c24" stroke-width="1.600"/>`).join('')}<circle cx="${CX}" cy="${CY}" r="50" fill="url(#ob-D)"/><circle cx="${CX}" cy="${CY}" r="19" fill="#dfe7f0"/><path d="M${f1(CX - 11 * Math.cos(ang))} ${f1(CY - 11 * Math.sin(ang))}L${f1(CX + 11 * Math.cos(ang))} ${f1(CY + 11 * Math.sin(ang))}" stroke="#6f7f95" stroke-width="8" stroke-linecap="round"/>
    <g transform="rotate(${f1(-32 + 32 * sec)} 60 54)"><path d="M60 47L112 62 122 74 108 76 56 62z" fill="${sec > .5 ? '#e3a21a' : '#8a9ab0'}" stroke="#39465c" stroke-width="1.600" stroke-linejoin="round"/></g><circle cx="60" cy="54" r="7" fill="#39465c"/>
    <path d="M132 262h26q6 20 32 20t32-20h26v34H132z" fill="#c3cedb" stroke="#7d8da3" stroke-width="1.600"/><path d="M132 262h26q6 20 32 20t32-20h26v34H132z" fill="url(#ob-V)"/>
    <circle cx="${f1(bx)}" cy="${f1(by)}" r="19" fill="#aab6c6"/><circle cx="${f1(bx)}" cy="${f1(by)}" r="19" fill="url(#ob-B)"/>
    <g transform="rotate(${f1(lev)} 92 236)"><path d="M92 230L214 232 222 240 214 243 92 242z" fill="#f3c75c" stroke="#8a6414" stroke-width="1.600" stroke-linejoin="round"/><path d="M172 232l4-16 12 0-2 16z" fill="#f3c75c" stroke="#8a6414" stroke-width="1.600" stroke-linejoin="round"/></g><circle cx="92" cy="236" r="7" fill="#39465c"/>
    <g font-size="14" fill="${N}"><text x="266" y="272">bille</text><path d="M262 268H${f1(bx + 21)}" stroke="${N}" stroke-width="1.200"/><text x="18" y="222">levier</text><text x="18" y="180">roue</text><path d="M52 176H118" stroke="${N}" stroke-width="1.200"/><text x="300" y="104">sangle</text><text x="18" y="30">2e cliquet (coup sec)</text></g>
    ${act === 'frein' && bille > .1 ? `<text x="16" y="318" font-size="14" fill="${N}">la voiture ralentit</text>${fleche(150, 313, 178, 313, '#1c7a45', 5)}` : `<text x="16" y="318" font-size="14" fill="${N}">${act === 'frein' ? 'la voiture roule' : 'vitesse constante'}</text>${fleche(150, 313, 226, 313, '#1c7a45', 5)}`}
    ${act ? `<g transform="translate(262 134)"><rect width="88" height="30" rx="10" fill="${bloc ? '#c2303c' : '#1c7a45'}"/><text x="44" y="20" text-anchor="middle" font-size="15" fill="#fff">${bloc ? 'bloquée' : 'libre'}</text></g>` : ''}`;
  });
}

// ───────── Choc : la voiture s'arrête, le passager continue
const T_CHOC = .10, M = 110; // durée d'arrêt de la voiture (s), pixels par mètre
function choc(v, o) {
  let avec = true, V = 50, t = -.05, joue = false, av = performance.now(); v.className = 'obj-vue deux';
  v.innerHTML = nb(`<div class="scene"><svg viewBox="0 0 360 322" data-b role="img" aria-label="Passager pendant un choc, au ralenti"></svg></div><section class="panneau"><div class="q" data-q></div><div class="q" data-suite hidden><div class="rang"><button type="button" data-c="1">Avec ceinture</button><button type="button" data-c="0">Sans ceinture</button></div><div class="rang" role="group" aria-label="Vitesse de la voiture">${[30, 50, 90].map(x => `<button type="button" data-v="${x}">${x} km/h</button>`).join('')}</div><button type="button" class="plein" data-go>Revoir au ralenti</button><p data-dit aria-live="polite" style="min-height:6em"></p></div></section>`);
  const svg = o.$('[data-b]'), dit = o.$('[data-dit]'), cap = () => V / 3.6;
  const voiture = q => q <= 0 ? cap() * q : q < T_CHOC ? cap() * (q - q * q / (2 * T_CHOC)) : cap() * T_CHOC / 2;
  const DASH = .5, DEB = .012, FIN = .125; // tableau de bord à 0,5 m ; la sangle retient de 12 à 125 ms
  const passager = (q, a) => { if (q <= 0) return cap() * q; if (a) { if (q < DEB) return cap() * q; const D = FIN - DEB, u = Math.min(q, FIN) - DEB; return cap() * (DEB + u - u * u / (2 * D)); } return Math.min(cap() * q, voiture(q) + DASH); };
  const vPass = (q, a) => q <= 0 ? cap() : a ? cap() * lim(1 - (q - DEB) / (FIN - DEB)) : cap() * q >= voiture(q) + DASH ? 0 : cap();
  const lance = () => { t = -.05; joue = true; maj(); };
  const maj = () => { v.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.c === '1') === avec)); v.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === V));
    dit.innerHTML = nb(avec ? 'La sangle exerce une force vers l’arrière. C’est elle qui réduit la vitesse du passager, presque en même temps que celle de la voiture. Les points se resserrent.' : 'Aucune force horizontale importante n’agit sur le passager : ses points restent régulièrement espacés. Il garde sa vitesse jusqu’au tableau de bord, qui est déjà presque arrêté.'); };
  v.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { avec = b.dataset.c === '1'; lance(); }; });
  v.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { V = +b.dataset.v; lance(); }; });
  o.$('[data-go]').onclick = lance;
  o.question(o.$('[data-q]'), { q: 'Sans ceinture, la voiture heurte un mur à 50 km/h. Que fait le passager juste après ?', bon: 'Il continue tout droit, à 50 km/h', faux: ['Il est poussé vers l’avant et accélère', 'Il s’arrête avec la voiture'], pq: 'On dit souvent « projeté vers l’avant ». En fait rien ne le pousse : la voiture ralentit, lui non. Regardez les points.' }, () => { avec = false; o.$('[data-suite]').hidden = false; lance(); });
  maj();
  const cl = (d, c, w) => `<path d="${d}" stroke="${ton(c, .72)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w - 2.5}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  o.animer(n => {
    const dt = Math.min(60, n - av) / 1000; av = n; if (joue) { t += calme() ? 1 : dt / 26; if (t > .17) { t = .17; joue = false; } }
    // l'échelle du dessin suit l'écrasement : la voiture s'arrête en V·T/2
    const ec = Math.min(1, 76 / (cap() * T_CHOC / 2 * M)), px = M * ec, xc = 232 + voiture(t) * px, rel = (passager(t, avec) - voiture(t)) * px, cap0 = 340 - xc;
    const larg = Math.min(108, cap0), pli = 1 - larg / 108, hx = -95 + (avec ? rel * .45 : rel), sx = -108 + rel * (avec ? 1.25 : 1), sy = 134 + Math.max(0, avec ? rel * .22 : 0), tx = sx + 5 + (avec ? rel * .3 : 0), ty = sy - 23 + (avec ? rel * .2 : 0), kx = Math.min(-50 + (avec ? rel * .3 : rel), -12), ky = 178 - Math.max(0, hx + 95 - (kx + 50)) * .25;
    const capot = [...Array(9)].map((_, i) => { const q = i / 8; return `L${f1(q * larg)} ${f1(150 + 15 * q - (i % 2 ? 26 : 4) * pli * Math.sin(q * Math.PI))}`; }).join('');
    let pts = ''; for (let q = -.04; q <= t + 1e-9; q += .01) { pts += `<circle cx="${f1(232 - 88 + passager(q, avec) * px)}" cy="265" r="4" fill="#e8582f"/><circle cx="${f1(232 - 14 + voiture(q) * px)}" cy="288" r="4" fill="#2b6fd0"/>`; }
    const vp = vPass(t, avec) / 25 * 74, tape = !avec && vp === 0;
    svg.innerHTML = DEFS + `<rect width="360" height="322" fill="#dfeef6"/><path d="M0 232H360V250H0z" fill="#7f90a8"/><path d="M340 40h20v192h-20z" fill="#b9826a"/>${[...Array(12)].map((_, i) => `<path d="M340 ${56 + i * 16}h20M${i % 2 ? 347 : 353} ${40 + i * 16}v16" stroke="#8e5b46" stroke-width="1.500"/>`).join('')}
    <g transform="translate(${f1(xc)} 0)">
     <path d="M-420 84Q-150 72-66 88L0 150V226H-420z" fill="#f4fbff"/><path d="M-420 84Q-150 72-66 88L-4 148" fill="none" stroke="#1f63b8" stroke-width="9" stroke-linecap="round"/><path d="M-58 97L-6 146" stroke="#8fc6e8" stroke-width="4"/>
     <path d="M-420 210H-4V228H-420z" fill="#2b6fd0"/><path d="M-3 150${capot}L${f1(larg)} 214 L${f1(larg - 4)} 226H-3z" fill="#2b6fd0" stroke="#174a94" stroke-width="2" stroke-linejoin="round"/><path d="M-3 150${capot}L${f1(larg)} 214 L${f1(larg - 4)} 226H-3z" fill="url(#ob-V)"/>
     <circle cx="${f1(Math.min(56, larg - 24))}" cy="222" r="23" fill="#1c2637"/><circle cx="${f1(Math.min(56, larg - 24))}" cy="222" r="12" fill="#c3cedb"/><circle cx="${f1(Math.min(56, larg - 24))}" cy="222" r="4" fill="#56657f"/>
     <path d="M-164 98q12-8 20 2l24 84h48q12 2 10 14l-4 12h-66q-10 0-13-10z" fill="#3b4860"/><path d="M-164 98q12-8 20 2l24 84h48q12 2 10 14l-4 12h-66q-10 0-13-10z" fill="url(#ob-V)"/><rect x="-172" y="78" width="24" height="26" rx="9" fill="#4c5b75" transform="rotate(-10 -160 90)"/>
     <path d="M-34 152q14-8 34-4v46h-18q-14-6-16-42z" fill="#26324a"/>
     ${cl(`M${f1(hx)} 182L${f1(kx)} ${f1(ky)}L${f1(Math.min(kx + 14, 0))} 212l12 1`, '#2f4f8f', 17)}
     ${cl(`M${f1(hx)} 180L${f1(sx)} ${f1(sy)}`, '#2f9a78', 27)}
     <circle cx="${f1(tx)}" cy="${f1(ty)}" r="14.500" fill="#d99a72"/><path d="M${f1(tx - 15)} ${f1(ty + 3)}q-3-20 15-20 13 0 14 10-10-2-16 0-2 10-13 10z" fill="#3a2418"/><path d="M${f1(tx + 9)} ${f1(ty - 1)}h3" stroke="#3a2418" stroke-width="2" stroke-linecap="round"/>
     ${avec ? `<path d="M-150 104L${f1(sx - 1)} ${f1(sy - 4)}L${f1(hx + 14)} 186" stroke="#ffb01f" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M-150 104V206" stroke="#ffb01f" stroke-width="5"/><rect x="-158" y="196" width="16" height="16" rx="3" fill="#56657f"/>` : ''}
     ${cl(`M${f1(sx + 3)} ${f1(sy + 6)}L${f1(sx + 16)} 164L${f1(Math.min(kx - 6, sx + 46))} 170`, '#d99a72', 9)}
     ${avec && t > DEB && vp > .5 ? fleche(sx + 12, sy + 18, sx - 48, sy + 18, '#c2303c', 6) + `<g transform="translate(${f1(sx - 44)} ${f1(sy + 6)})">${vecteur(0, 0, 'F', '#c2303c', 18)}</g>` : ''}
     ${tape ? `<path d="M-30 128l-10-12M-20 124l-2-15M-42 138l-14-5" stroke="#e8582f" stroke-width="4" stroke-linecap="round"/>` : ''}
    </g>
    ${vp > .5 ? fleche(xc + tx - 4, 60, xc + tx - 4 + vp, 60, '#1c7a45', 6) + vecteur(f1(xc + tx - 22), 66, 'v', '#1c7a45', 18) : `<text x="${f1(xc + tx - 30)}" y="64" font-size="14" fill="#1c7a45">vitesse nulle</text>`}
    <path d="M0 250H360V322H0z" fill="#fff"/><text x="14" y="270" font-size="13" fill="#b03c17">passager</text><text x="14" y="293" font-size="13" fill="#1d57a8">voiture</text>${pts}<text x="14" y="311" font-size="12" fill="#4a5a6e">un point toutes les 10 ms</text><text x="14" y="24" font-size="14" fill="${N}">${t < 0 ? 'juste avant le choc' : `${Math.round(t * 1000)} ms après le contact`}</text>`;
  });
}

function calculer(v, o) {
  v.className = 'obj-vue';
  v.innerHTML = nb(`<section class="panneau" style="max-width:640px;width:100%;margin:0 auto"><h3>Que retient vraiment la sangle ?</h3><p>Une voiture roule à 50 km/h. Un passager n’a pas attaché sa ceinture.</p><div class="q" data-c></div></section>`);
  o.calculs(o.$('[data-c]'), [
    { q: 'Vitesse du passager, en m/s, avec une décimale', v: 13.9, tol: .051, aide: 'En une heure il y a 3 600 s, et 1 km = 1 000 m. Divisez 50 par 3,6.', dit: 'Presque 14 m chaque seconde.' },
    { avant: 'Pendant les 40 premières millisecondes, rien ne le retient. Son mouvement est rectiligne uniforme.', q: 'Distance qu’il parcourt en 0,040 s, en mètres, avec deux décimales', v: .56, tol: .011, aide: 'Multipliez la vitesse en m/s par la durée en secondes.', dit: 'Plus d’un demi-mètre : personne n’a le temps de tendre les bras.' },
    { avant: 'Sur certaines voitures, le limiteur d’effort laisse filer la sangle quand la force atteint 4 000 N. À quoi comparer cette force ? Prenez g = 9,81 N/kg.', q: 'Masse d’un objet dont le poids vaut 4 000 N, en kg, sans décimale', v: 408, tol: 1.5, aide: 'P = m·g, donc m = P ÷ g.', dit: 'Environ une grosse moto avec deux personnes dessus.' },
    { avant: 'Vous représentez cette force par une flèche. Échelle : 1 cm pour 1 000 N.', q: 'Longueur de la flèche, en cm, avec une décimale', v: 4, tol: .051, aide: 'La longueur est proportionnelle à la valeur de la force.', dit: 'Elle part du point d’application, sur le thorax, et elle est dirigée vers l’arrière.' }],
  () => { const p = document.createElement('p'); p.className = 'lien'; p.innerHTML = nb('<b>À retenir.</b> La ceinture n’empêche pas une force de vous pousser. Elle en exerce une, pour réduire votre vitesse en même temps que celle de la voiture.'); o.$('[data-c]').append(p); });
}

const metier = (v, o) => o.metier(v, {
  titre: 'Les essais de choc',
  texte: '<p>Avant la vente, des voitures sont lancées contre un obstacle avec des mannequins à bord. Des capteurs mesurent la force de la sangle et l’enfoncement du thorax, et des caméras filment au ralenti. On règle ensuite le prétensionneur et le limiteur d’effort.</p>',
  cours: 'Sur ces vidéos, on relève les positions d’un point à intervalles de temps égaux, comme sur une chronophotographie.',
  apres: 'On y accède après des études en mécanique, en mesures physiques ou en ingénierie, du BUT au diplôme d’ingénieur.',
  femme: 'Astrid Linder', fTexte: '<p>Longtemps, les mannequins des essais ont surtout représenté un homme moyen. En Suède, Astrid Linder, spécialiste de la sécurité routière, a dirigé la mise au point d’un mannequin aux proportions d’une femme moyenne, présenté en 2022.</p><p>Deux siècles et demi plus tôt, Émilie du Châtelet traduisait en français le livre où Newton énonce le principe d’inertie.</p>',
  limites: 'Voiture qui s’arrête en 0,1 s avec un ralentissement régulier, tableau de bord à 50 cm du thorax, passager réduit à un point pour les calculs. L’airbag n’est pas représenté. Les frottements du siège sont négligés. L’enrouleur est simplifié et ses pièces varient selon les marques.' });

export const monterCeinture = racine => monterObjet(racine, [
  ['Éclater', (v, o) => o.eclater(v, { pieces: PIECES, dessin, titre: 'Enrouleur de ceinture de sécurité', intro: 'Voici l’enrouleur, caché dans le montant, à côté du siège. Il contient tout votre chapitre : quelle pièce obéit au principe d’inertie ?' })],
  ['Bloquer', bloquer, { voir: 'Le mécanisme caché de la ceinture. La sangle s’enroule sur la roue. En bas, une simple bille posée dans un creux, sous un levier.', faire: 'Touchez les trois boutons. Quand la bille monte dans son creux, elle soulève le levier, qui bloque la roue. Dans un cas, c’est une autre pièce qui bloque : laquelle ?' }], ['Choc', choc, { voir: 'Une voiture qui va heurter un mur à 50 km/h. Son passager n’a pas de ceinture.', faire: 'Répondez d’abord à la question. Le choc se joue ensuite au ralenti, et vous comparez le trajet du passager à celui de la voiture.' }], ['Calculer', calculer], ['Métier', metier]]);
