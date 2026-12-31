// Graphiques de l'outil « Plan factoriel » (SVG, sans dépendance) : cube, Pareto, effets principaux, interactions, isoréponses,
// prévu/mesuré, profils de prévision.
import { LETTRES, predit } from './planOutilModele.js';
import { segmentsIso2 } from './planFactorielModele.js';
import { BLEU, ORANGE, ENCRE, GRIS, TRAIT, fmt, signe } from './planOutilFormat.js';

// graduations « rondes »
function graduations(min, max, n = 4) {
  const e = (max - min) || Math.abs(max) || 1, brut = e / n, p = 10 ** Math.floor(Math.log10(brut));
  const pas = [1, 2, 2.5, 5, 10].map(m => m * p).find(v => v >= brut) || 10 * p;
  const L = [];
  for (let v = Math.ceil(min / pas) * pas; v <= max + pas * 1e-6; v += pas) L.push(Math.abs(v) < pas * 1e-6 ? 0 : v);
  return L;
}
const marge = (min, max, f = 0.12) => { const d = (max - min) || Math.abs(max) || 1; return [min - d * f, max + d * f]; };

// ---------- carré / cube(s) : les réponses aux sommets ; l'effet choisi colore les sommets (+) et (−) ----------
const court = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
export function Cube({ X, y, colonneEffet, facteurs, numeros }) {
  const axe = (j, n = 34) => court(`${LETTRES[j]} : ${facteurs[j].nom} (${facteurs[j].bas} → ${facteurs[j].haut})`, n);
  const k = X[0].length, blocs = k <= 3 ? 1 : 2 ** (k - 3);
  const W = 340, H = k === 2 ? 270 : 300;
  const pos = x => {
    const u = (x[0] + 1) / 2, v = (x[1] + 1) / 2, w = k > 2 ? (x[2] + 1) / 2 : 0;
    if (k === 2) return [70 + u * 200, 215 - v * 170];
    return [62 + u * 165 + w * 66, 238 - v * 150 - w * 58];   // A vers la droite, B vers le haut, C en profondeur
  };
  const bloc = x => x.slice(3).reduce((s, v, i) => s + (v > 0 ? 2 ** i : 0), 0);
  return (
    <>
    {blocs > 1 && <p className="po-cube-regle">Dans un cube, seuls A, B et C changent. <b>D’un cube à l’autre, {k === 4 ? 'un seul facteur change' : 'ce sont D ou E qui changent'} : {[3, 4].slice(0, k - 3).map(j => `${LETTRES[j]}, ${facteurs[j].nom}`).join(' ; ')}.</b></p>}
    <div className={`po-cubes${blocs > 1 ? ' po-deux' : ''}`}>
      {Array.from({ length: blocs }, (_, b) => {
        const ess = X.map((x, i) => ({ x, i })).filter(e => bloc(e.x) === b);
        const aretes = [];
        ess.forEach((a, ia) => ess.forEach((c, ic) => {
          if (ic <= ia) return;
          const diff = [0, 1, 2].filter(j => j < k && a.x[j] !== c.x[j]);
          if (diff.length === 1) aretes.push({ a, c, cache: k > 2 && [a, c].some(e => e.x[0] < 0 && e.x[1] < 0 && e.x[2] > 0) });
        }));
        return (
          <figure key={b}>
            {blocs > 1 && <figcaption>{[3, 4].slice(0, k - 3).map(j => { const h = !!(b & (2 ** (j - 3))); return <span key={j} className={h ? 'haut' : 'bas'}>{LETTRES[j]} · {facteurs[j].nom} = <b>{h ? facteurs[j].haut : facteurs[j].bas}</b></span>; })}</figcaption>}
            <svg viewBox={`0 -10 ${W} ${H + 10}`} role="img" aria-label="Réponses aux sommets du plan">
              {aretes.map((e, i) => { const [x1, y1] = pos(e.a.x), [x2, y2] = pos(e.c.x); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth="1.6" strokeDasharray={e.cache ? '5 5' : undefined} />; })}
              {ess.map(({ x, i }) => {
                const [px, py] = pos(x), s = colonneEffet ? colonneEffet[i] : 0;
                const fond = s > 0 ? ORANGE : s < 0 ? BLEU : '#fff';
                return (
                  <g key={i}>
                    <circle cx={px} cy={py} r="21" fill={fond} stroke={s ? fond : ENCRE} strokeWidth="1.6" />
                    <text x={px} y={py + 4.5} textAnchor="middle" fontSize={fmt(y[i]).length > 4 ? 11.5 : 13.5} fontWeight="800" fill={s ? '#fff' : ENCRE}>{fmt(y[i])}</text>
                    {!numeros && <text x={px} y={py - 25} textAnchor="middle" fontSize="10.5" fill={GRIS} stroke="#fff" strokeWidth="3.5" paintOrder="stroke">n°{i + 1}</text>}
                  </g>);
              })}
              <g fontSize="12" fontWeight="700" fill={ENCRE}>
                <text x={k === 2 ? 170 : 144} y={k === 2 ? 258 : 281} textAnchor="middle">{axe(0, 44)}</text>
                <text x="12" y={k === 2 ? 130 : 163} textAnchor="middle" transform={`rotate(-90 12 ${k === 2 ? 130 : 163})`}>{axe(1, 40)}</text>
                {k > 2 && <text x="284" y="232" textAnchor="middle" transform="rotate(-41 284 232)">{axe(2, 22)}</text>}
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
  const W = 420, g = 138, l = W - g - 62, h = 24, H = tri.length * h + 30;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe" role="group" aria-label="Effets classés du plus grand au plus petit">
      {seuil && seuil.demi > 0 && <g>
        <line x1={g + seuil.demi / max * l} x2={g + seuil.demi / max * l} y1="2" y2={H - 22} stroke={ENCRE} strokeWidth="1.6" strokeDasharray="6 4" />
        <text x={Math.min(Math.max(g + seuil.demi / max * l, 60), W - 60)} y={H - 7} textAnchor="middle" fontSize="12" fontWeight="700" fill={ENCRE}>seuil {fmt(seuil.demi)}</text>
      </g>}
      {tri.map((e, i) => {
        const w = Math.abs(e.a) / max * l, yy = 6 + i * h;
        return (
          <g key={e.cle} role="button" tabIndex="0" aria-label={`Effet ${e.nom} : ${signe(e.a)}`} aria-pressed={choisi === e.cle} style={{ cursor: 'pointer' }} onClick={() => choisir(e.cle)} onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); choisir(e.cle); } }}>
            <rect x="0" y={yy - 1} width={W} height={h - 2} rx="6" fill={choisi === e.cle ? '#dce9f7' : 'transparent'} />
            <text x={g - 8} y={yy + 15} textAnchor="end" fontSize="12.5" fill={ENCRE}><tspan fontWeight="800">{e.t.map(i => LETTRES[i]).join('×')}</tspan>{e.t.length === 1 ? ` ${court(noms[e.t[0]], 17)}` : ''}</text>
            <rect x={g} y={yy + 3} width={Math.max(w, 1.5)} height={h - 10} rx="3" fill={e.a >= 0 ? ORANGE : BLEU} opacity={e.significatif === false ? 0.35 : 1} />
            <text x={g + w + 6} y={yy + 15} fontSize="12" fill={ENCRE} stroke="#fff" strokeWidth="4" paintOrder="stroke">{signe(e.a)}</text>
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
    <svg viewBox={`0 0 ${W} ${H}`} className="po-mini" role="img" aria-label={alt}>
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
  const W = 320, H = 290, g = 52, d = 12, h = 12, bas = 40;
  const [a, b] = marge(Math.min(...y, ...pred), Math.max(...y, ...pred), 0.08);
  const px = v => g + (v - a) / (b - a) * (W - g - d), py = v => H - bas - (v - a) / (b - a) * (H - bas - h);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe po-carre" role="img" aria-label="Réponse prévue par le modèle en fonction de la réponse mesurée">
      {graduations(a, b).map(v => <g key={v}>
        <line x1={g} x2={W - d} y1={py(v)} y2={py(v)} stroke="#e2e8f0" /><text x={g - 6} y={py(v) + 3.5} textAnchor="end" fontSize="10" fill={GRIS}>{fmt(v)}</text>
        <text x={px(v)} y={H - bas + 15} textAnchor="middle" fontSize="10" fill={GRIS}>{fmt(v)}</text>
      </g>)}
      <line x1={px(a)} y1={py(a)} x2={px(b)} y2={py(b)} stroke={GRIS} strokeDasharray="6 4" />
      {y.map((v, i) => <g key={i}><circle cx={px(v)} cy={py(pred[i])} r="5" fill={BLEU} /><text x={px(v) + 7} y={py(pred[i]) + 11} fontSize="10.5" fill={ENCRE}>{i + 1}</text></g>)}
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
  const N = 24, teinte = v => { const t = max > min ? (v - min) / (max - min) : 0.5; return `rgb(${Math.round(219 + t * 35)},${Math.round(234 - t * 20)},${Math.round(254 - t * 84)})`; };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe po-carre" role="img" aria-label="Courbes d’isoréponse">
      {Array.from({ length: N * N }, (_, n) => { const a = n % N, b = Math.floor(n / N), u = -1 + (a + 0.5) * 2 / N, v = -1 + (b + 0.5) * 2 / N; return <rect key={n} x={px(u) - c / N / 2} y={py(v) - c / N / 2} width={c / N + 0.6} height={c / N + 0.6} fill={teinte(f(u, v))} />; })}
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
