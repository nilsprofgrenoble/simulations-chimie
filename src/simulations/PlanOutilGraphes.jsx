// Graphiques de l'outil « Plan factoriel » (SVG, sans dépendance) : cube, Pareto, effets principaux, interactions, isoréponses,
// prévu/mesuré, profils de prévision.
import { useId } from 'react';
import { LETTRES, moyenne, predit } from './planOutilModele.js';
import { segmentsIso2 } from './planFactorielModele.js';
import { BLEU, ORANGE, ENCRE, GRIS, TRAIT, fmt, signe, teinte, graduations, court } from './planOutilFormat.js';

const marge = (min, max, f = 0.12) => { const d = (max - min) || Math.abs(max) || 1; return [min - d * f, max + d * f]; };

// ---------- carré / cube(s) : les réponses aux sommets ; l'effet choisi colore les sommets (+) et (−) ----------
// nom d'un facteur coupé en lignes courtes
function lignes(t, n = 14, max = 3, long = n + 3) {
  const L = [''];
  t.split(' ').forEach(m => { if (L[L.length - 1] && (L[L.length - 1] + ' ' + m).length > n) L.push(m); else L[L.length - 1] = `${L[L.length - 1]} ${m}`.trim(); });
  return L.length > max ? [...L.slice(0, max - 1), court(L.slice(max - 1).join(' '), n)] : L.map(l => court(l, long));
}
// facteurs : [{ nom, bas, haut }] ; terme : l'effet montré (indices), pour teinter les deux faces ou les deux plans comparés
// choisir(j) : toucher une face (ou la lettre d'un axe) montre l'effet de ce facteur
export function Cube({ X, y, colonneEffet, terme, facteurs, numeros, choisir, lettres = LETTRES, fleches }) {
  const id = useId();
  const k = X[0].length, blocs = k <= 3 ? 1 : 2 ** (k - 3), plat = k === 2;
  const xg = 96, xd = plat ? 290 : 262, yb = plat ? 236 : 262, yh = plat ? 62 : 106, dx = 90, dy = -46;
  const pos = x => { const w = k > 2 ? (x[2] + 1) / 2 : 0; return [xg + (x[0] + 1) / 2 * (xd - xg) + w * dx, yb + (x[1] + 1) / 2 * (yh - yb) + w * dy]; };   // A vers la droite, B vers le haut, C en profondeur
  const bloc = x => x.slice(3).reduce((s, v, i) => s + (v > 0 ? 2 ** i : 0), 0);
  const faces = !plat && terme && terme.length <= 2 && terme.every(j => j < 3) && colonneEffet;
  const actif = j => terme?.length === 1 && terme[0] === j;
  const pastille = (cx, cy, j) => <g className={choisir ? 'po-touche' : undefined} onClick={choisir ? () => choisir(j) : undefined}>{choisir && <rect x={cx - 20} y={cy - 20} width="40" height="40" fill="transparent" />}{choisir && actif(j) && <rect x={cx - 14.5} y={cy - 14.5} width="29" height="29" rx="10" fill="none" stroke="#0b4f94" strokeWidth="2" />}<rect x={cx - 11} y={cy - 11} width="22" height="22" rx="7" fill="#0b4f94" /><text x={cx} y={cy + 4.8} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#fff">{lettres[j]}</text></g>;
  return (
    <>
    {blocs > 1 && <p className="po-cube-regle">Dans un cube, seuls {lettres[0]}, {lettres[1]} et {lettres[2]} changent. <b>D’un cube à l’autre, {k === 4 ? 'un seul facteur change' : `ce sont ${lettres[3]} ou ${lettres[4]} qui changent`} : {[3, 4].slice(0, k - 3).map(j => `${lettres[j]}, ${facteurs[j].nom}`).join(' ; ')}.</b></p>}
    <div className={`po-cubes${blocs > 1 ? ' po-deux' : ''}`}>
      {Array.from({ length: blocs }, (_, b) => {
        const ess = X.map((x, i) => ({ x, i })).filter(e => bloc(e.x) === b);
        const aretes = [];
        ess.forEach((a, ia) => ess.forEach((c, ic) => {
          if (ic <= ia) return;
          const diff = [0, 1, 2].filter(j => j < k && a.x[j] !== c.x[j]);
          if (diff.length === 1) aretes.push({ a, c, cache: k > 2 && [a, c].some(e => e.x[0] < 0 && e.x[1] < 0 && e.x[2] > 0) });
        }));
        const face = s => {
          const P = ess.filter(e => colonneEffet[e.i] === s).map(e => pos(e.x)), c = [0, 1].map(q => moyenne(P.map(p => p[q])));
          return P.sort((u, v) => Math.atan2(u[1] - c[1], u[0] - c[0]) - Math.atan2(v[1] - c[1], v[0] - c[0])).map(p => p.join(',')).join(' ');
        };
        return (
          <figure key={b}>
            {blocs > 1 && <figcaption>{[3, 4].slice(0, k - 3).map(j => { const h = !!(b & (2 ** (j - 3))); return <span key={j} className={h ? 'haut' : 'bas'}>{lettres[j]} · {facteurs[j].nom} = <b>{h ? facteurs[j].haut : facteurs[j].bas}</b></span>; })}</figcaption>}
            <svg viewBox={plat ? '0 20 440 288' : '0 0 480 332'} role="img" aria-label="Réponses aux sommets du plan">
              <defs>{[['b', '#7da2f8', BLEU], ['o', '#f59a62', ORANGE], ['n', '#fff', '#e8eef6']].map(([n, c1, c2]) => <radialGradient key={n} id={`${id}${n}`} cx=".34" cy=".28" r=".85"><stop offset="0" stopColor={c1} /><stop offset=".62" stopColor={c2} /></radialGradient>)}</defs>
              {faces && <><polygon className="po-face" points={face(-1)} fill={BLEU} /><polygon className="po-face" points={face(1)} fill={ORANGE} /></>}
              {aretes.map((e, i) => { const [x1, y1] = pos(e.a.x), [x2, y2] = pos(e.c.x); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth="2" strokeDasharray={e.cache ? '5 5' : undefined} />; })}
              {choisir && !plat && !fleches && [[0, [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1]]], [1, [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]], [2, [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]]]].map(([j, c]) =>
                <polygon key={j} className="po-face-touche" points={c.map(p => pos(p).join(',')).join(' ')} onClick={() => choisir(j)}><title>{`Comparer les deux faces du facteur ${lettres[j]}, ${facteurs[j].nom}`}</title></polygon>)}
              {[...ess].sort((u, v) => (v.x[2] || 0) - (u.x[2] || 0)).map(({ x, i }) => {
                const [px, py] = pos(x), s = colonneEffet ? colonneEffet[i] : 0;
                return (
                  <g key={i} pointerEvents="none">
                    <circle cx={px} cy={py} r="23" fill={`url(#${id}${s > 0 ? 'o' : s < 0 ? 'b' : 'n'})`} stroke={s ? '#fff' : ENCRE} strokeWidth={s ? 2.5 : 1.6} />
                    <text x={px} y={py + 5} textAnchor="middle" fontSize={fmt(y[i]).length > 4 ? 12.5 : 15} fontWeight="800" fill={s ? '#fff' : ENCRE}>{fmt(y[i])}</text>
                    {!numeros && !fleches && <text x={px - 19} y={py - 21} textAnchor="end" fontSize="12" fill={GRIS} stroke="#fff" strokeWidth="4" paintOrder="stroke">n°{i + 1}</text>}
                  </g>);
              })}
              {fleches && ess.filter(e => e.x[fleches.axe] < 0).map(e => {
                const h = ess.find(q => q.x.every((v, n) => (n === fleches.axe ? v > 0 : v === e.x[n])));
                const [x1, y1] = pos(e.x), [x2, y2] = pos(h.x), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
                const c = e.x[fleches.groupe] < 0 ? BLEU : ORANGE, t = signe(y[h.i] - y[e.i]), w = t.length * 8.2 + 12;
                const mx = (x1 + x2) / 2 + (fleches.axe === 1 ? w / 2 + 6 : 0), my = (y1 + y2) / 2;
                return (
                  <g key={`${fleches.axe}-${e.i}`} className="po-fleche" pointerEvents="none">
                    <line pathLength="1" x1={x1 + ux * 25} y1={y1 + uy * 25} x2={x2 - ux * 36} y2={y2 - uy * 36} stroke={c} strokeWidth="5" />
                    <path d={`M${x2 - ux * 25} ${y2 - uy * 25} l${-ux * 14 - uy * 8} ${-uy * 14 + ux * 8} l${uy * 16} ${-ux * 16}z`} fill={c} />
                    <rect x={mx - w / 2} y={my - 11} width={w} height="22" rx="11" fill="#fff" stroke={c} strokeWidth="1.8" />
                    <text x={mx} y={my + 5} textAnchor="middle" fontSize="14.5" fontWeight="800" fill={c}>{t}</text>
                  </g>);
              })}
              <g fontSize="15" fontWeight="700" fill={ENCRE}>
                <text x={xg} y={yb + 41} textAnchor="middle" fill={BLEU}>{court(facteurs[0].bas, 13)}</text><text x={xd} y={yb + 41} textAnchor="middle" fill={ORANGE}>{court(facteurs[0].haut, 13)}</text>
                {pastille(Math.max(36, 179 - facteurs[0].nom.length * 3.6), yb + 56, 0)}
                <text x={Math.max(36, 179 - facteurs[0].nom.length * 3.6) + 17} y={yb + 61}>{court(facteurs[0].nom, 48)}</text>
                <text x={xg - 30} y={yb + 5} textAnchor="end" fill={BLEU}>{court(facteurs[1].bas, 9)}</text><text x={xg - 30} y={yh + 5} textAnchor="end" fill={ORANGE}>{court(facteurs[1].haut, 9)}</text>
                {pastille(16, (yb + yh) / 2 - 27, 1)}
                {lignes(facteurs[1].nom, 10, 3, 16).map((l, n) => <text key={n} x="5" fontSize={l.length > 11 ? 11.5 : undefined} y={(yb + yh) / 2 + 1 + n * 15}>{l}</text>)}
                {k > 2 && <>
                  <text x={xd + 28} y={yb + 21} fill={BLEU}>{court(facteurs[2].bas, 14)}</text><text x={xd + dx + 28} y={yb + dy + 5} fill={ORANGE}>{court(facteurs[2].haut, 9)}</text>
                  {pastille(xd + dx / 2 + 34, yb + dy / 2 + 20, 2)}
                  {lignes(facteurs[2].nom, 12, 2).map((l, n, T) => <text key={n} x={xd + dx / 2 + 50} y={yb + dy / 2 + 25 + (n - (T.length - 1) / 2) * 15}>{l}</text>)}
                </>}
              </g>
            </svg>
          </figure>);
      })}
    </div>
    </>);
}

// ---------- Pareto des |coefficients| ----------
export function Pareto({ effets, seuil, choisi, choisir, noms }) {
  const tri = [...effets].sort((a, b) => Math.abs(b.a) - Math.abs(a.a));
  const max = Math.max(...tri.map(e => Math.abs(e.a)), seuil?.demi || 0) || 1;
  const W = 390, g = 138, l = W - g - 66, h = 26, H = tri.length * h + 30;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe" role="group" aria-label="Effets classés du plus grand au plus petit">
      {seuil && seuil.demi > 0 && <g>
        <line x1={g + seuil.demi / max * l} x2={g + seuil.demi / max * l} y1="2" y2={H - 22} stroke={ENCRE} strokeWidth="1.6" strokeDasharray="6 4" />
        <text x={Math.min(Math.max(g + seuil.demi / max * l, 60), W - 60)} y={H - 7} textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ENCRE}>seuil {fmt(seuil.demi)}</text>
      </g>}
      {tri.map((e, i) => {
        const w = Math.abs(e.a) / max * l, yy = 6 + i * h;
        return (
          <g key={e.cle} role="button" tabIndex="0" aria-label={`Effet ${e.nom} : ${signe(e.a)}`} aria-pressed={choisi === e.cle} style={{ cursor: 'pointer' }} onClick={() => choisir(e.cle)} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); choisir(e.cle); } }}>
            <rect x="0" y={yy - 1} width={W} height={h - 2} rx="6" fill={choisi === e.cle ? '#dce9f7' : 'transparent'} />
            <text x={g - 8} y={yy + 15} textAnchor="end" fontSize="13.8" fill={ENCRE}><tspan fontWeight="800">{e.t.map(i => LETTRES[i]).join('×')}</tspan>{e.t.length === 1 ? ` ${court(noms[e.t[0]], 16)}` : ''}</text>
            <rect x={g} y={yy + 3} width={Math.max(w, 1.5)} height={h - 10} rx="3" fill={e.a >= 0 ? ORANGE : BLEU} opacity={e.significatif === false ? 0.35 : 1} />
            <text x={g + w + 6} y={yy + 16} fontSize="13.5" fill={ENCRE} stroke="#fff" strokeWidth="4" paintOrder="stroke">{signe(e.a)}</text>
          </g>);
      })}
    </svg>);
}

// ---------- petit graphique « réponse en fonction d'un niveau » (effet principal, interaction, profil) ----------
export function Droites({ series, yMin, yMax, gauche, droite, titre, repere, alt }) {
  const W = 230, H = 180, x0 = 44, x1 = 214, y0 = 26, y1 = 146;
  const [a, b] = marge(yMin, yMax);
  const px = x => x0 + 10 + (x + 1) / 2 * (x1 - x0 - 20), py = v => y1 - (v - a) / (b - a) * (y1 - y0);
  return (
    <svg viewBox={titre ? `0 0 ${W} ${H}` : `0 16 ${W} ${H - 16}`} className="po-mini" role="img" aria-label={alt}>
      <text x={(x0 + x1) / 2} y="15" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={ENCRE}>{titre}</text>
      {graduations(a, b, 4).map(v => <g key={v}><line x1={x0} x2={x1} y1={py(v)} y2={py(v)} stroke="#e2e8f0" /><text x={x0 - 5} y={py(v) + 3.5} textAnchor="end" fontSize="10" fill={GRIS}>{fmt(v)}</text></g>)}
      <line x1={x0} x2={x1} y1={y1} y2={y1} stroke={TRAIT} strokeWidth="1.5" />
      {series.map((s, i) => (
        <g key={i}>
          <polyline points={s.pts.map(p => `${px(p[0])},${py(p[1])}`).join(' ')} fill="none" stroke={s.couleur} strokeWidth="2.6" strokeDasharray={s.tirets ? '7 4' : undefined} />
          {s.bouts && [s.pts[0], s.pts[s.pts.length - 1]].map((p, j) => <circle key={j} cx={px(p[0])} cy={py(p[1])} r="4" fill={s.couleur} />)}
        </g>))}
      {repere && <circle cx={px(repere[0])} cy={py(repere[1])} r="6" fill="#fff" stroke={ENCRE} strokeWidth="2.4" />}
      <text x={px(-1)} y={y1 + 15} textAnchor="middle" fontSize="10.5" fill={ENCRE}>{gauche}</text>
      <text x={px(1)} y={y1 + 15} textAnchor="middle" fontSize="10.5" fill={ENCRE}>{droite}</text>
    </svg>);
}

// ---------- prévu en fonction du mesuré ----------
export function PrevuMesure({ y, pred }) {
  const W = 320, H = 290, g = 52, d = 40, h = 12, bas = 40;
  const [a, b] = marge(Math.min(...y, ...pred), Math.max(...y, ...pred), 0.08);
  const px = v => g + (v - a) / (b - a) * (W - g - d), py = v => H - bas - (v - a) / (b - a) * (H - bas - h);
  // essais voisins : un seul repère « 6, 14 » au lieu de numéros superposés
  const groupes = [];
  y.map((v, i) => ({ x: px(v), y: py(pred[i]), i })).sort((u, w) => u.x - w.x).forEach(p => {
    const g = groupes.find(q => Math.abs(q.x - p.x) < 22 && Math.abs(q.y - p.y) < 13);
    if (g) { g.n.push(p.i + 1); g.x = p.x; g.y = Math.max(g.y, p.y); } else groupes.push({ x: p.x, y: p.y, n: [p.i + 1] });
  });
  groupes.forEach(g => g.n.sort((u, w) => u - w));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe po-carre" role="img" aria-label="Réponse prévue par le modèle en fonction de la réponse mesurée">
      {graduations(a, b).map(v => <g key={v}>
        <line x1={g} x2={W - d} y1={py(v)} y2={py(v)} stroke="#e2e8f0" /><text x={g - 6} y={py(v) + 3.5} textAnchor="end" fontSize="10" fill={GRIS}>{fmt(v)}</text>
        <text x={px(v)} y={H - bas + 15} textAnchor="middle" fontSize="10" fill={GRIS}>{fmt(v)}</text>
      </g>)}
      <line x1={px(a)} y1={py(a)} x2={px(b)} y2={py(b)} stroke={GRIS} strokeDasharray="6 4" />
      {y.map((v, i) => <g key={i}><circle cx={px(v)} cy={py(pred[i])} r="5" fill={BLEU} opacity=".85" /></g>)}
      {groupes.map(g => <text key={g.n[0]} x={g.x + 8} y={g.y + 12} fontSize="11" fill={ENCRE} stroke="#fff" strokeWidth="3" paintOrder="stroke">{g.n.join(', ')}</text>)}
      <text x={(g + W) / 2} y={H - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill={ENCRE}>mesuré</text>
      <text x="12" y={(H - bas) / 2} textAnchor="middle" fontSize="12" fontWeight="700" fill={ENCRE} transform={`rotate(-90 12 ${(H - bas) / 2})`}>prévu</text>
    </svg>);
}

// ---------- isoréponses pour deux facteurs, les autres fixés ----------
export function Isoreponses({ coefs, termes, x, i, j, etiquettes }) {
  const W = 340, H = 320, g = 56, h = 14, c = 262;
  const f = (u, v) => { const p = [...x]; p[i] = u; p[j] = v; return predit(coefs, termes, p); };
  const coins = [f(-1, -1), f(-1, 1), f(1, -1), f(1, 1)];
  const min = Math.min(...coins), max = Math.max(...coins);
  const niveaux = max - min > 1e-12 ? graduations(min, max, 7).filter(v => v > min && v < max) : [];
  const px = u => g + (u + 1) / 2 * c, py = v => h + c - (v + 1) / 2 * c;
  const N = 24;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe po-carre" role="img" aria-label="Courbes d’isoréponse">
      {Array.from({ length: N * N }, (_, n) => { const a = n % N, b = Math.floor(n / N), u = -1 + (a + 0.5) * 2 / N, v = -1 + (b + 0.5) * 2 / N; return <rect key={n} x={px(u) - c / N / 2} y={py(v) - c / N / 2} width={c / N + 0.6} height={c / N + 0.6} fill={teinte(max > min ? (f(u, v) - min) / (max - min) : 0.5)} />; })}
      {niveaux.map((nv, n) => {
        const segs = segmentsIso2(f, nv, 40), m = segs[Math.floor(segs.length * (n % 2 ? 0.3 : 0.7))];
        return (
          <g key={nv}>
            {segs.map((s, k) => <line key={k} x1={px(s[0][0])} y1={py(s[0][1])} x2={px(s[1][0])} y2={py(s[1][1])} stroke={ENCRE} strokeWidth="1.3" />)}
            {m && <text x={px(m[0][0])} y={py(m[0][1]) + 3} textAnchor="middle" fontSize="10.5" fontWeight="800" fill={ENCRE} stroke="#fff" strokeWidth="3" paintOrder="stroke">{fmt(nv)}</text>}
          </g>);
      })}
      <rect x={g} y={h} width={c} height={c} fill="none" stroke={GRIS} />
      <circle cx={px(x[i])} cy={py(x[j])} r="6.5" fill="#fff" stroke={ENCRE} strokeWidth="2.4" />
      <g fontSize="10.5" fill={ENCRE}>
        <text x={px(-1)} y={h + c + 15} textAnchor="middle">{etiquettes.x[0]}</text><text x={px(1)} y={h + c + 15} textAnchor="middle">{etiquettes.x[1]}</text>
        <text x={g - 6} y={py(-1)} textAnchor="end">{etiquettes.y[0]}</text><text x={g - 6} y={py(1) + 8} textAnchor="end">{etiquettes.y[1]}</text>
      </g>
      <g fontSize="12" fontWeight="700" fill={ENCRE}>
        <text x={g + c / 2} y={H - 8} textAnchor="middle">{LETTRES[i]} : {etiquettes.nx} →</text>
        <text x="11" y={h + c / 2} textAnchor="middle" transform={`rotate(-90 11 ${h + c / 2})`}>{LETTRES[j]} : {etiquettes.ny} →</text>
      </g>
    </svg>);
}

// Deux façons d'obtenir deux valeurs : refaire l'essai (deux pots, deux films, une mesure chacun) ou remesurer le même film
export function DessinOrigine({ refait }) {
  const pot = x => <g key={`p${x}`}><path d={`M${x - 11} 8h22v20a4 4 0 0 1-4 4h-14a4 4 0 0 1-4-4z`} fill="#fff" stroke="#334155" strokeWidth="1.8" /><path d={`M${x - 11} 17h22v11a4 4 0 0 1-4 4h-14a4 4 0 0 1-4-4z`} fill="#f2b67c" stroke="#334155" strokeWidth="1.8" /></g>;
  const film = (x, l) => <g key={`f${x}`}><rect x={x - l / 2} y="62" width={l} height="5" rx="1" fill="#d97b2b" /><rect x={x - l / 2} y="67" width={l} height="6" rx="1" fill="#cbd5e1" stroke="#64748b" /></g>;
  const fleche = (x, y, h) => <path key={`a${x}${y}`} d={`M${x} ${y}v${h}m-4 -5l4 5l4 -5`} fill="none" stroke="#64748b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />;
  const valeur = (x, t) => <text key={`v${x}`} x={x} y="92" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0b4f94">{t}</text>;
  return (
    <svg viewBox="0 0 170 98" aria-hidden="true" className="po-dessin-origine">
      {refait ? <>{[45, 125].map(x => [pot(x), fleche(x, 37, 19), film(x, 54)])}{valeur(45, '45,5')}{valeur(125, '47')}</>
        : <>{pot(85)}{fleche(85, 37, 19)}{film(85, 110)}{valeur(58, '45,5')}{valeur(112, '45,9')}</>}
    </svg>);
}
