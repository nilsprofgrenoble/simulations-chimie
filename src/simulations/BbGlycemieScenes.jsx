// Dessins de la simulation 511 « La régulation de la glycémie » : corps et organes, îlot de Langerhans, courbes d’une journée, boucle de régulation, test à 75 g, schémas d’exercices.
// Scènes de 460 unités de large, textes de 15 au moins (lisibles à 390 px) ; cartes de 300 de large, textes de 12,5 au moins.
import { useId, useRef } from "react";
import { coordSvg } from "./exploAnim";
import { SVG, T, Fleche, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET, borner } from "./Sti2dPileCommun";
import * as M from "./bbGlycemieModele";
const { NB, nbf } = M;
const FOND = { ...SVG, maxWidth: 480, background: 'linear-gradient(#f8fbff, #eef4fb)', border: '1px solid #dbe4ee' };
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' };
export const SUCRE = '#f7c948', SUCRE_B = '#b7791f', INS = '#0369a1', GLU = '#c2410c', SANG = '#d9566a', FOIE = '#a05a3c';
const halton = (i, b) => { let f = 1, r = 0, k = i; while (k > 0) { f /= b; r += f * (k % b); k = Math.floor(k / b); } return r; };
const semis = (n, x, y, l, h, g = 7) => Array.from({ length: n }, (_, i) => [x + halton(i + g, 2) * l, y + halton(i + g, 3) * h]);

// Une molécule de glucose
export const Glucose = ({ x, y, r = 7 }) => <path d={`M${[0, 60, 120, 180, 240, 300].map(a => `${(x + r * Math.cos(a * Math.PI / 180)).toFixed(1)},${(y + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`).join(' L')} Z`} fill={SUCRE} stroke={SUCRE_B} strokeWidth="1.5" strokeLinejoin="round"/>;
// Hormones : l’insuline est un petit bâtonnet bleu à deux chaînes, le glucagon un bâtonnet orange d’une seule chaîne
export const Insuline = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-7" y="-5.5" width="14" height="5" rx="2.5" fill={INS}/><rect x="-5" y="0.5" width="10" height="5" rx="2.5" fill="#60a5e8"/></g>;
export const Glucagon = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-7" y="-2.6" width="14" height="5.2" rx="2.6" fill={GLU}/></g>;

// ════════════════ LE CORPS ET SES ORGANES ════════════════
// Flux en grammes par minute : largeur des flèches. im = une image de M.simuler.
const ep = f => 2.5 + Math.min(9, Math.sqrt(Math.max(0, f)) * 16);
export function SceneCorps({ im, sujet = M.SAIN, montre = 9, marge = 0 }) {
  const id = useId().replace(/:/g, ''), f = im.f, G = im.G, dense = Math.round(borner((G - 0.3) / 2.2) * 26) + 4;
  const vu = i => montre >= i;
  const org = (x, y, w, h, nom, val, c) => <g><rect x={x} y={y} width={w} height={h} rx="10" fill="#fff" stroke={c} strokeWidth="2"/><T x={x + w / 2} y={y + 22} s={16} c={c} halo={false}>{nom}</T>{val && <T x={x + w / 2} y={y + h - 10} s={15} w={600} halo={false}>{val}</T>}</g>;
  const gmin = v => `${nbf(v * 60, 0)}${NB}g/h`;
  return <svg viewBox={`0 ${-marge} 460 ${388 + marge}`} style={FOND} role="img"
    aria-label={`Le glucose du sang et les organes. Glycémie ${nbf(G, 2)} gramme par litre. L’intestin apporte ${gmin(f.intestin)}, le foie ${f.foie >= 0 ? `libère ${gmin(f.foie)}` : `stocke ${gmin(-f.foie)}`}, le cerveau consomme ${gmin(f.cerveau)}, les muscles ${gmin(f.muscle)}, le tissu adipeux ${gmin(f.adipeux)}.`}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4b8c2"/><stop offset="1" stopColor="#e98897"/></linearGradient></defs>
    {/* le sang, au centre */}
    <rect x="168" y="40" width="124" height="290" rx="20" fill={`url(#${id})`} stroke={SANG} strokeWidth="2.5"/>
    <T x={230} y={28} s={17}>le sang</T>
    <T x={230} y={64} s={16} c="#7f1d2b" halo={false}>glycémie</T><T x={230} y={90} s={21} c={G > M.SEUIL.normal2h ? ROUGE : G < M.SEUIL.bas ? VIOLET : '#7f1d2b'} halo={false}>{nbf(G, 2)}{NB}g/L</T>
    {semis(dense, 180, 106, 100, 208, 5).map(([x, y], i) => <Glucose key={i} x={x} y={y} r={6.5}/>)}
    {/* intestin : le repas */}
    {org(14, 44, 142, 54, 'intestin', f.intestin > 0.002 ? `+ ${gmin(f.intestin)}` : 'rien à absorber', VERT)}
    <Fleche x1={158} y1={71} x2={196} c={f.intestin > 0.002 ? VERT : '#cbd5e1'} ep={ep(f.intestin)}/>
    {/* foie */}
    {vu(1) && <g>{org(14, 120, 142, 62, 'foie', f.foie >= 0 ? `libère ${gmin(f.foie)}` : `stocke ${gmin(-f.foie)}`, FOIE)}
      <T x={16} a="start" y={196} s={15} w={600} c={GRIS} halo={false}>{im.R <= 9 ? 'glycogène presque épuisé' : `glycogène : ${nbf(im.R, 0)}${NB}g`}</T>
      {f.foie >= 0 ? <Fleche x1={158} y1={151} x2={196} c={FOIE} ep={ep(f.foie)}/> : <Fleche x1={196} y1={151} x2={158} c={INS} ep={ep(-f.foie)}/>}</g>}
    {/* consommateurs */}
    {vu(2) && <g>{org(304, 44, 142, 54, 'cerveau', `− ${gmin(f.cerveau)}`, VIOLET)}<Fleche x1={296} y1={71} x2={334} c={VIOLET} ep={ep(f.cerveau)}/>
      {org(304, 120, 142, 62, 'muscles', `− ${gmin(f.muscle)}`, BLEU)}<Fleche x1={296} y1={151} x2={334} c={BLEU} ep={ep(f.muscle)}/>
      {org(304, 204, 142, 62, 'tissu adipeux', `− ${gmin(f.adipeux)}`, ORANGE)}<Fleche x1={296} y1={235} x2={334} c={ORANGE} ep={ep(f.adipeux)}/></g>}
    {/* pancréas et hormones */}
    {vu(3) && <g>{org(14, 204, 142, 96, 'pancréas', null, SUCRE_B)}
      <g>{Array.from({ length: sujet.beta < 0.01 ? 0 : Math.max(1, Math.round(borner(M.insulinePct(im.I) / 60) * 5)) }, (_, i) => <Insuline key={i} x={40 + i * 19} y={252} k={1}/>)}</g>
      <g>{Array.from({ length: Math.max(1, Math.round(borner(im.Q / 2.4) * 5)) }, (_, i) => <Glucagon key={i} x={40 + i * 19} y={282} k={1}/>)}</g>
      <Fleche x1={158} y1={252} x2={196} c={INS} ep={2.5 + Math.min(8, M.insulinePct(im.I) / 12)}/>
      <Fleche x1={158} y1={282} x2={196} c={GLU} ep={2.5 + Math.min(8, im.Q * 2.2)}/>
      <Insuline x={26} y={344} k={1}/><T x={44} a="start" y={350} s={15} c={INS} halo={false}>{sujet.beta < 0.01 ? 'cellules β en panne : pas d’insuline' : `insuline : ${nbf(M.insulinePct(im.I), 0)}${NB}% du maximum`}</T>
      <Glucagon x={26} y={368} k={1}/><T x={44} a="start" y={374} s={15} c={GLU} halo={false}>glucagon : {nbf(100 * im.Q, 0)}{NB}% de la valeur au repos</T></g>}
    {vu(2) && f.urine > 0.001 && <g><T x={304} y={294} a="start" s={15} c={ROUGE} halo={false}>du glucose passe</T><T x={304} y={314} a="start" s={15} c={ROUGE} halo={false}>dans l’urine</T></g>}
  </svg>;
}

// ════════════════ COURBE DU TEMPS ════════════════
// courbes : [{ cle: 'G'|'I'|'Q', im, c, nom, tirets }] ; axe des temps en minutes, étiquettes en heures si horaire
export function CourbeTemps({ courbes, t, onT, touche, duree, horaire = false, zone = true, hauteur = 282, repas = [], alt, marge = 0, ymax = 2.6, unite = 'glycémie (g/L)' }) {
  const ref = useRef(null), id = useId().replace(/:/g, ''), X = v => 58 + v / duree * 382, Y = g => 226 - g / ymax * 166;
  const regler = ev => onT(Math.round(borner((coordSvg(ref.current, ev).X - 58) / 382) * duree));
  const clavier = ev => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key], p = { PageUp: 30, PageDown: -30 }[ev.key]; if (s || p) { ev.preventDefault(); onT(Math.min(duree, Math.max(0, t + (s || 0) * (duree > 400 ? 10 : 5) + (p || 0)))); } };
  const pas = duree > 1000 ? 180 : duree > 400 ? 120 : 60, gr = []; for (let v = 0; v <= duree + 1e-9; v += pas) gr.push(v);
  const lire = (im, v) => im[Math.min(im.length - 1, Math.max(0, Math.round(v)))];
  const val = c => (c.cle === 'G' ? lire(c.im, t).G : c.cle === 'I' ? M.insulinePct(lire(c.im, t).I) / 100 : lire(c.im, t).Q);   // hormones : 100 % = hauteur 1,0
  return <svg ref={ref} viewBox={`0 ${-marge} 460 ${hauteur + marge}`} style={FOND} role="img" aria-label={alt || `Courbe de la glycémie au cours du temps, de 0 à ${nbf(duree / 60, 0)} heures.`}>
    <defs><clipPath id={`cl${id}`}><rect x="56" y="54" width="386" height="174"/></clipPath></defs>
    <rect x="58" y="56" width="382" height="170" fill="#fff"/>
    {zone && <g><rect x="58" y={Y(M.SEUIL.normal2h)} width="382" height={Y(M.SEUIL.bas) - Y(M.SEUIL.normal2h)} fill="#dcfce7"/><T x={436} y={Y(M.SEUIL.normal2h) - 9} a="end" s={15} c="#166534">zone normale : 0,70 à 1,40{NB}g/L</T></g>}
    {Array.from({ length: Math.floor(ymax / 0.5) + 1 }, (_, i) => i * 0.5).map(g => <g key={g}><line x1="58" x2="440" y1={Y(g)} y2={Y(g)} stroke="#e2e8f0"/><T x={51} y={Y(g) + 5} a="end" s={15} w={600} c={GRIS} halo={false}>{nbf(g, 1)}</T></g>)}
    {gr.map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1="56" y2="231" stroke="#eef2f7"/><T x={X(v)} y={247} s={15} w={600} c={GRIS} halo={false}>{horaire ? M.heure(v) : `${nbf(v / 60, 0)}${NB}h`}</T></g>)}
    <path d="M58,50 V226 H446" fill="none" stroke={ENCRE} strokeWidth="2"/>
    <T x={58} y={24} a="start" s={15}>{unite}</T><T x={250} y={272} s={16} halo={false}>{horaire ? 'heure de la journée' : 'temps'}</T>
    {repas.map((r, i) => <g key={r.t}><line x1={X(r.t)} x2={X(r.t)} y1="56" y2="226" stroke={VERT} strokeWidth="2" strokeDasharray="6 5"/>
      <path transform={`translate(${X(r.t)} 56)`} d="M0,0 l-6,-8 h12 Z" fill={VERT}/><T x={Math.min(384, X(r.t) + 5)} y={i % 2 ? 26 : 46} a="start" s={15} c={VERT} halo={false}>{r.nom}</T></g>)}
    <g clipPath={`url(#cl${id})`}>{courbes.map((c, i) => <polyline key={i} points={c.im.filter((_, k) => k % 3 === 0 || k === c.im.length - 1).map(p => `${X(p.t).toFixed(1)},${Y(c.cle === 'G' ? p.G : c.cle === 'I' ? M.insulinePct(p.I) / 100 : p.Q).toFixed(1)}`).join(' ')} fill="none" stroke={c.c} strokeWidth="3.6" strokeLinejoin="round" strokeDasharray={c.tirets}/>)}</g>
    {courbes.length > 1 && courbes.map((c, i) => { const n = courbes.length, large = n > 2, x = large ? 212 + (i % 2) * 118 : 212 + i * 118, y = large && i > 1 ? 44 : 24;
      return <g key={i}><line x1={x} x2={x + 24} y1={y - 5} y2={y - 5} stroke={c.c} strokeWidth="4" strokeDasharray={c.tirets}/><T x={x + 30} y={y} a="start" s={15} c={c.c} halo={false}>{c.nom}</T></g>; })}
    {t !== undefined && <g {...(onT ? { className: 'xa-poignee', role: 'slider', tabIndex: 0, 'aria-label': 'Instant lu', 'aria-valuemin': 0, 'aria-valuemax': duree, 'aria-valuenow': t, 'aria-valuetext': `${horaire ? M.heure(t) : `${nbf(t, 0)} minutes`}, glycémie ${nbf(lire(courbes[0].im, t).G, 2)} gramme par litre`, onKeyDown: clavier, onClick: ev => ev.stopPropagation(), onPointerDown: ev => { ev.currentTarget.setPointerCapture(ev.pointerId); regler(ev); }, onPointerMove: ev => { if (ev.buttons || ev.pointerType === 'touch') regler(ev); } } : {})}>
      {onT && <rect x={X(t) - 30} y="50" width="60" height="182" fill="transparent"/>}
      <line x1={X(t)} x2={X(t)} y1="50" y2="226" stroke={ENCRE} strokeWidth="2"/>
      {onT && !touche && <circle className="xa-pulse" cx={X(t)} cy={Y(val(courbes[0]))} r="18" fill={ORANGE} opacity=".35"/>}
      {courbes.map((c, i) => <circle key={i} className={i ? undefined : 'xa-anneau'} cx={X(t)} cy={Y(val(c))} r={i ? 7 : 10} fill={c.c} stroke="#fff" strokeWidth="3"/>)}
      <g><rect x={Math.min(336, Math.max(60, X(t) - 52))} y="58" width="104" height="30" rx="8" fill="#fff" stroke={ENCRE} strokeWidth="1.6"/><T x={Math.min(388, Math.max(112, X(t)))} y={79} s={17} halo={false}>{horaire ? M.heure(t) : `${nbf(t, 0)}${NB}min`}</T></g></g>}
  </svg>;
}

// ════════════════ ÎLOT DE LANGERHANS ════════════════
// Les cellules β (bleues) libèrent l’insuline quand la glycémie monte, les cellules α (orange) le glucagon quand elle baisse.
const BETA = [[-42, -36], [-4, -48], [32, -28], [-46, 6], [-10, -6], [26, 12], [-34, 44], [6, 40], [44, 42], [54, -2], [-2, 78]];
const ALPHA = [[-66, -24], [-34, -70], [34, -66], [68, 22], [30, 66], [-56, 50]];
export function SceneIlot({ im, sujet = M.SAIN, marge = 0 }) {
  const ins = borner(M.insulinePct(im.I) / 70) * (sujet.beta < 0.01 ? 0 : 1), glu = borner(im.Q / 2.4), G = im.G;
  const nG = Math.round(borner((G - 0.3) / 2.2) * 6) + 2;
  // Une bande de sang de chaque côté de l’îlot : d’abord les grains d’hormone, puis le glucose, sur des points bien répartis.
  const bande = (x0, nh, u, hormone) => { const n = Math.round(nh * u), pts = semis(n + nG, x0, 136, 92, 148, x0 < 200 ? 4 : 11);
    return pts.map(([x, y], i) => i >= n ? <Glucose key={i} x={x} y={y} r={6}/>
      : hormone === 'ins' ? <Insuline key={i} x={x} y={y} k={1}/> : <Glucagon key={i} x={x} y={y} k={1}/>); };
  return <svg viewBox={`0 ${-marge} 460 ${310 + marge}`} style={FOND} role="img"
    aria-label={`Îlot de Langerhans du pancréas, avec ses cellules bêta et alpha. À ${nbf(G, 2)} gramme par litre, l’insuline est à ${nbf(M.insulinePct(im.I), 0)} % et le glucagon à ${nbf(100 * im.Q, 0)} %.`}>
    <T x={230} y={26} s={17}>un îlot de Langerhans (pancréas)</T>
    <circle cx="230" cy="158" r="104" fill="#fde9ef" stroke="#e7a7bb" strokeWidth="2.5"/>
    {BETA.map(([x, y], i) => <g key={i}><circle cx={230 + x} cy={158 + y} r="16" fill="#cfe4f7" stroke={INS} strokeWidth="2"/><circle cx={230 + x} cy={158 + y} r="5.5" fill={INS} opacity=".55"/></g>)}
    {ALPHA.map(([x, y], i) => <g key={i}><circle cx={230 + x} cy={158 + y} r="14" fill="#fde3cc" stroke={GLU} strokeWidth="2"/><circle cx={230 + x} cy={158 + y} r="5" fill={GLU} opacity=".55"/></g>)}
    <g>{bande(10, 7, ins, 'ins')}</g><g>{bande(358, 6, glu, 'glu')}</g>
    <T x={14} y={58} a="start" s={16} c={INS} halo={false}>cellules β</T>
    <T x={14} y={80} a="start" s={15} c={INS} halo={false}>{sujet.beta < 0.01 ? 'en panne :' : `insuline : ${nbf(M.insulinePct(im.I), 0)}${NB}%`}</T>
    <T x={14} y={102} a="start" s={15} c={INS} halo={false}>{sujet.beta < 0.01 ? 'pas d’insuline' : 'du maximum'}</T>
    <T x={446} y={58} a="end" s={16} c={GLU} halo={false}>cellules α</T>
    <T x={446} y={80} a="end" s={15} c={GLU} halo={false}>glucagon : {nbf(100 * im.Q, 0)}{NB}%</T><T x={446} y={102} a="end" s={15} c={GLU} halo={false}>de la valeur au repos</T>
    <T x={230} y={298} s={16} halo={false}>glycémie : {nbf(G, 2)}{NB}g/L</T>
  </svg>;
}

// ════════════════ LA BOUCLE DE RÉGULATION ════════════════
// cases : { capteur, message, effecteurs, reponse } ; une valeur absente laisse la case vide (à remplir par l’élève)
// coupe un texte en deux lignes équilibrées quand il est trop long pour la case
const couper = (txt, max) => { if (txt.length <= max) return [txt]; const mots = txt.split(' '); let a = '', b = '';
  for (const m of mots) { if (!b && (a + ' ' + m).trim().length <= Math.ceil(txt.length / 2)) a = (a + ' ' + m).trim(); else b = (b + ' ' + m).trim(); }
  return b ? [a, b] : [a]; };
const CASES = [
  { k: 'depart', x: 150, y: 16, w: 160, h: 50, c: ROUGE, t: ['la glycémie monte', 'après un repas'] },
  { k: 'capteur', x: 272, y: 100, w: 176, h: 58, c: INS, lbl: 'capteur' },
  { k: 'message', x: 272, y: 188, w: 176, h: 58, c: INS, lbl: 'message' },
  { k: 'effecteurs', x: 132, y: 268, w: 196, h: 58, c: VERT, lbl: 'effecteurs' },
  { k: 'reponse', x: 12, y: 188, w: 176, h: 58, c: VIOLET, lbl: 'réponse adaptée' },
];
export function SceneBoucle({ cases = {}, choisie, onCase, marge = 0 }) {
  const dit = k => cases[k];
  return <svg viewBox={`0 ${-marge} 460 ${356 + marge}`} style={FOND} role="img" aria-label={`Boucle de régulation de la glycémie : la glycémie monte après un repas, ${dit('capteur') || 'capteur à trouver'}, ${dit('message') || 'message à trouver'}, ${dit('effecteurs') || 'effecteurs à trouver'}, ${dit('reponse') || 'réponse à trouver'}, et la glycémie revient vers sa valeur de consigne.`}>
    <path d="M230,74 a118,118 0 0 1 104,122" fill="none" stroke="#94a3b8" strokeWidth="3"/>
    {[['M368,250 a118,118 0 0 1 -138,60', 0], ['M150,296 a128,128 0 0 1 -58,-50', 0], ['M92,180 a140,140 0 0 1 24,-62', 0]].map(([d], i) => <path key={i} d={d} fill="none" stroke="#94a3b8" strokeWidth="3"/>)}
    {[[332, 196], [230, 312], [92, 248], [126, 110]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${[90, 170, 275, 40][i]})`} d="M0,0 l-13,-7 v14 Z" fill="#94a3b8"/>)}
    <T x={214} y={166} s={14.5} c={GRIS} halo={false}>la boucle</T><T x={214} y={186} s={14.5} c={GRIS} halo={false}>de régulation</T>
    <T x={230} y={348} s={14.5} c={VIOLET} halo={false}>la glycémie revient vers sa valeur de consigne</T>
    {CASES.map(b => { const v = b.k === 'depart' ? null : dit(b.k), rempli = !!v, lignes = b.t || (rempli ? couper(v, 22) : ['à compléter']);
      return <g key={b.k} {...(onCase && b.k !== 'depart' ? { role: 'button', tabIndex: 0, style: { cursor: 'pointer' }, 'aria-label': `${b.lbl} : ${rempli ? v : 'à compléter'}`, onClick: () => onCase(b.k), onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onCase(b.k); } } } : {})}>
        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="12" fill={rempli || b.t ? '#fff' : '#f1f5f9'} stroke={choisie === b.k ? ENCRE : b.c} strokeWidth={choisie === b.k ? 3.5 : 2.2} strokeDasharray={rempli || b.t ? undefined : '7 5'}/>
        {b.lbl && <T x={b.x + b.w / 2} y={b.y - 8} s={15} c={b.c} halo={false}>{b.lbl}</T>}
        {lignes.map((s, i) => <T key={i} x={b.x + b.w / 2} y={b.y + (lignes.length > 1 ? 24 + i * 20 : b.h / 2 + 6)} s={15.5} w={rempli || b.t ? 700 : 600} c={rempli || b.t ? ENCRE : GRIS} halo={false}>{s}</T>)}
      </g>; })}
  </svg>;
}

// ════════════════ CARTES « À RETENIR » ════════════════
const puces = l => <ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.55 }}>{l.map((x, i) => <li key={i}>{x}</li>)}</ul>;
export const CarteGlycemie = () => <><svg viewBox="0 0 300 118" style={CARTE} role="img" aria-label="Une journée de glycémie : trois bosses après les repas, toujours entre 0,70 et 1,40 gramme par litre.">
  {(() => { const J = M.journee(), X = t => 34 + t / 1440 * 250, Y = g => 92 - g / 1.8 * 68;
    return <g><rect x="34" y={Y(1.4)} width="250" height={Y(0.7) - Y(1.4)} fill="#dcfce7"/>
      {[0.7, 1.4].map(g => <g key={g}><line x1="34" x2="284" y1={Y(g)} y2={Y(g)} stroke="#86c99b"/><T x={30} y={Y(g) + 4} a="end" s={12.5} c="#166534" halo={false}>{nbf(g, 1)}</T></g>)}
      <polyline points={J.filter((_, i) => i % 8 === 0).map(p => `${X(p.t).toFixed(1)},${Y(p.G).toFixed(1)}`).join(' ')} fill="none" stroke={SANG} strokeWidth="2.6"/>
      <path d="M34,16 V92 H290" fill="none" stroke={ENCRE} strokeWidth="1.6"/>
      <T x={16} y={14} a="start" s={12.5} halo={false}>g/L</T>
      {M.REPAS_JOUR.map(r => <g key={r.t}><path transform={`translate(${X(r.t)} 100)`} d="M0,-6 l-5,6 h10 Z" fill={VERT}/></g>)}
      <T x={160} y={116} s={12.5} c={VERT} halo={false}>▲ repas</T></g>; })()}</svg>{puces([<>La glycémie reste proche de 1{NB}g/L : c’est une <strong>homéostasie</strong>.</>, 'Elle monte après un repas, puis revient en deux à trois heures.'])}</>;

export const CarteHormones = () => <><svg viewBox="0 0 300 146" style={CARTE} role="img" aria-label="Le pancréas libère l’insuline quand la glycémie monte et le glucagon quand elle baisse ; les deux hormones ont des effets opposés sur le foie.">
  <rect x="106" y="40" width="88" height="44" rx="10" fill="#fff" stroke={SUCRE_B} strokeWidth="2"/><T x={150} y={67} s={14} halo={false}>pancréas</T>
  <Fleche x1={108} y1={62} x2={84} c={INS} ep={3}/><Fleche x1={192} y1={62} x2={216} c={GLU} ep={3}/>
  <Insuline x={38} y={34} k={1.1}/><T x={38} y={62} s={13.5} c={INS} halo={false}>insuline</T><T x={38} y={82} s={12.5} halo={false}>glycémie</T><T x={38} y={100} s={12.5} halo={false}>trop haute</T><T x={38} y={118} s={12.5} w={700} c={INS} halo={false}>on stocke</T><T x={58} y={138} s={11.5} c={INS} halo={false}>glycogénogenèse</T>
  <Glucagon x={258} y={34} k={1.1}/><T x={258} y={62} s={13.5} c={GLU} halo={false}>glucagon</T><T x={258} y={82} s={12.5} halo={false}>glycémie</T><T x={258} y={100} s={12.5} halo={false}>trop basse</T><T x={258} y={118} s={12.5} w={700} c={GLU} halo={false}>on déstocke</T><T x={242} y={138} s={11.5} c={GLU} halo={false}>glycogénolyse</T>
</svg>{puces([<>Ce sont des <strong>hormones</strong> : libérées dans le sang par le pancréas (sécrétion <strong>endocrine</strong>), elles agissent à distance.</>, 'Leurs effets sont opposés : l’insuline fait baisser la glycémie, le glucagon la fait monter.'])}</>;

export const CarteBoucle = () => <><svg viewBox="0 0 300 132" style={CARTE} role="img" aria-label="Boucle de régulation : un écart est détecté par un capteur, qui envoie un message aux effecteurs ; leur réponse ramène la grandeur régulée vers sa valeur de consigne.">
  {[[10, 'écart', ROUGE], [114, 'capteur', INS], [218, 'effecteurs', VERT]].map(([x, n, c]) => <g key={n}><rect x={x} y="34" width="72" height="38" rx="9" fill="#fff" stroke={c} strokeWidth="2"/><T x={x + 36} y={58} s={13.5} c={c} halo={false}>{n}</T></g>)}
  <Fleche x1={84} y1={53} x2={112} c={GRIS} ep={2.4}/><Fleche x1={188} y1={53} x2={216} c={GRIS} ep={2.4}/>
  <T x={150} y={26} s={12.5} c={GRIS} halo={false}>message</T>
  <path d="M254,74 v20 a8,8 0 0 1 -8,8 H54 a8,8 0 0 1 -8,-8 V74" fill="none" stroke={VIOLET} strokeWidth="2.4"/><path transform="translate(46 76) rotate(-90)" d="M0,0 l-10,-5 v10 Z" fill={VIOLET}/>
  <T x={150} y={120} s={13} c={VIOLET} halo={false}>réponse : l’écart diminue</T></svg>
  {puces([<>Une <strong>boucle de régulation</strong> comprend une grandeur régulée, une valeur de consigne, un capteur, un message, des effecteurs et une réponse adaptée.</>, <>La réponse diminue l’écart : c’est une <strong>rétroaction négative</strong>, elle maintient l’homéostasie.</>])}</>;

export const CarteDiabete = () => <><svg viewBox="0 0 300 124" style={CARTE} role="img" aria-label="Test à 75 grammes de glucose : chez un sujet sain la glycémie revient sous 1,40 gramme par litre en deux heures, dans un diabète elle dépasse 2,00.">
  {(() => { const X = t => 36 + t / 180 * 248, Y = g => 96 - g / 3.4 * 76, co = [[M.SAIN, SANG, 'sujet sain'], [M.SUJETS.type2, ROUGE, 'diabète']];
    return <g>{[1.4, 2].map(g => <g key={g}><line x1="36" x2="284" y1={Y(g)} y2={Y(g)} stroke={g === 2 ? '#e4a0a0' : '#86c99b'} strokeDasharray="4 3"/><T x={32} y={Y(g) + 4} a="end" s={12.5} c={g === 2 ? ROUGE : '#166534'} halo={false}>{nbf(g, 1)}</T></g>)}
      {co.map(([s, c, n], i) => <g key={n}><polyline points={M.simuler({ sujet: s, repas: M.TEST75, duree: 180 }).filter((_, k) => k % 6 === 0).map(p => `${X(p.t).toFixed(1)},${Y(p.G).toFixed(1)}`).join(' ')} fill="none" stroke={c} strokeWidth="2.6"/><T x={76 + i * 118} y={18} a="start" s={12.5} c={c} halo={false}>{n}</T><line x1={56 + i * 118} x2={72 + i * 118} y1="14" y2="14" stroke={c} strokeWidth="2.6"/></g>)}
      <path d="M36,22 V96 H290" fill="none" stroke={ENCRE} strokeWidth="1.6"/><T x={16} y={20} a="start" s={12.5} halo={false}>g/L</T>
      {[0, 60, 120, 180].map(t => <T key={t} x={X(t)} y={112} s={12.5} c={GRIS} halo={false}>{t / 60}{NB}h</T>)}</g>; })()}</svg>
  {puces([<>Une glycémie encore supérieure à 2,00{NB}g/L deux heures après 75{NB}g de glucose est le <strong>seuil</strong> qui fait parler de diabète, à confirmer par un second examen.</>, 'Type 1 : l’insuline n’est plus produite. Type 2 : elle est produite, mais les organes y répondent mal.'])}</>;

// ════════════════ SCHÉMAS DES EXERCICES ════════════════
// vue : 'journee', 'test' (sujets), 'corps', 'ilot', 'boucle', 'courbe' (séries libres)
export function SchemaBbGlycemie({ titre, vue = 'journee', sujets = ['sain'], duree = 180, instant = 0, cases, repas = M.REPAS_JOUR, qui = 'sain', evenement = null }) {
  const COUL = { sain: SANG, type1: VIOLET, type2: ROUGE };
  // Scène « corps » ou « îlot » : le scénario demandé (repas, boisson sucrée, jeûne, effort), sinon la charge de 75 g de glucose.
  const serie = evenement ? M.scenario(evenement, M.SUJETS[qui]) : M.simuler({ sujet: M.SUJETS[qui], repas: M.TEST75, duree: 300 });
  const S = vue === 'journee' ? <CourbeTemps duree={1440} horaire courbes={[{ cle: 'G', im: M.journee(), c: SANG }]} repas={repas.map(r => ({ t: r.t, nom: r.nom }))} ymax={1.8}/>
    : vue === 'test' ? <CourbeTemps duree={duree} ymax={4.4} courbes={sujets.map(s => ({ cle: 'G', im: M.simuler({ sujet: M.SUJETS[s], repas: M.TEST75, duree }), c: COUL[s], nom: { sain: 'sujet sain', type1: 'type 1', type2: 'type 2' }[s] }))}/>
      : vue === 'hormones' ? <CourbeTemps duree={duree} ymax={2.6} unite="g/L et hormones en %" courbes={[{ cle: 'G', im: M.simuler({ repas: M.TEST75, duree }), c: SANG, nom: 'glycémie' }, { cle: 'I', im: M.simuler({ repas: M.TEST75, duree }), c: INS, nom: 'insuline' }, { cle: 'Q', im: M.simuler({ repas: M.TEST75, duree }), c: GLU, nom: 'glucagon' }]}/>
        : vue === 'ilot' ? <SceneIlot im={serie[Math.min(instant, serie.length - 1)]} sujet={M.SUJETS[qui]}/>
          : vue === 'boucle' ? <SceneBoucle cases={cases || M.PIECES}/>
            : <SceneCorps im={serie[Math.min(instant, serie.length - 1)]} sujet={M.SUJETS[qui]}/>;
  return <figure style={{ margin: 0, maxWidth: 480, marginInline: 'auto' }}>{S}<figcaption style={{ textAlign: 'center', fontSize: 13.5, fontWeight: 700, color: ENCRE, lineHeight: 1.45, marginTop: 4 }}>{titre}</figcaption></figure>;
}
