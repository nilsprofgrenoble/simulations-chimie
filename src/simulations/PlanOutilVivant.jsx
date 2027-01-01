// Schémas animés de l'outil « Plan factoriel » : d'où vient un effet, part de chaque terme, surface de réponse en relief
import { useEffect, useRef, useState } from 'react';
import { LETTRES, aretes, moyenne, predit } from './planOutilModele.js';
import { Cube } from './PlanOutilGraphes';
import { BLEU, ORANGE, ENCRE, GRIS, TRAIT, fmt, signe, teinte, graduations, court } from './planOutilFormat.js';

const sansMouvement = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ---------- d'où vient un effet : les essais se séparent en deux groupes, puis on compare les deux moyennes ----------
// Quand on change d'effet, le composant reste monté : les essais glissent d'un groupe à l'autre, sans tout rejouer
const TEMPS = ['Tous les essais', 'Deux groupes', 'L’écart des moyennes'];
export function Origine({ y, col, effet, bas, haut, unite }) {
  const [t, setT] = useState(() => (sansMouvement() ? 2 : 0));
  const minuteries = useRef([]);
  const arreter = () => { minuteries.current.forEach(clearTimeout); minuteries.current = []; };
  const jouer = () => { arreter(); setT(0); minuteries.current = [setTimeout(() => setT(1), 900), setTimeout(() => setT(2), 2100)]; };
  useEffect(() => {
    if (!sansMouvement()) minuteries.current = [setTimeout(() => setT(1), 900), setTimeout(() => setT(2), 2100)];
    return () => { minuteries.current.forEach(clearTimeout); };
  }, []);
  const W = 420, H = 306, x0 = 50, y0 = 14, y1 = 268, r = 10;
  const mn = Math.min(...y), mx = Math.max(...y), d = (mx - mn) || Math.abs(mx) || 1, a = mn - d * 0.1, b = mx + d * 0.1;
  const py = v => y1 - (v - a) / (b - a) * (y1 - y0);
  // points qui se chevauchent : écartés côte à côte autour de l'axe de leur colonne
  const ranger = idx => {
    const place = {}, poses = [];
    [...idx].sort((i, j) => y[i] - y[j]).forEach(i => {
      const essais = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5];
      const n = essais.find(e => !poses.some(p => p.e === e && Math.abs(p.y - py(y[i])) < 2 * r + 1)) ?? 0;
      poses.push({ e: n, y: py(y[i]) }); place[i] = n * (2 * r + 2);
    });
    return place;
  };
  const tous = y.map((_, i) => i), milieu = ranger(tous), G = ranger(tous.filter(i => col[i] < 0)), D = ranger(tous.filter(i => col[i] > 0));
  const xg = 128, xc = 235, xd = 342;
  const ym = py(effet.moins), yp = py(effet.plus), ecart = effet.plus - effet.moins;
  return (
    <div className="po-origine">
      <div className="po-temps" role="group" aria-label="Étapes de l’explication">
        {TEMPS.map((n, i) => <button key={n} type="button" aria-pressed={t === i} onClick={() => { arreter(); setT(i); }}><span>{i + 1}</span>{n}</button>)}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe" role="img" aria-label={`Moyenne des essais ${haut} : ${fmt(effet.plus)} ; moyenne des essais ${bas} : ${fmt(effet.moins)}`}>
        <g className="po-fondu" style={{ opacity: t ? 1 : 0 }}>
          <rect x={xg - 56} y={y0 - 8} width="112" height={y1 - y0 + 16} rx="14" fill="#eff6ff" />
          <rect x={xd - 56} y={y0 - 8} width="112" height={y1 - y0 + 16} rx="14" fill="#fff7ed" />
          <text x={xg} y={y1 + 28} textAnchor="middle" fontSize="16" fontWeight="800" fill={BLEU}>{court(bas, 22)}</text>
          <text x={xd} y={y1 + 28} textAnchor="middle" fontSize="16" fontWeight="800" fill={ORANGE}>{court(haut, 22)}</text>
        </g>
        {graduations(a, b, 4).map(v => <g key={v}><line x1={x0} x2={W - 14} y1={py(v)} y2={py(v)} stroke={TRAIT} strokeWidth=".8" /><text x={x0 - 6} y={py(v) + 4} textAnchor="end" fontSize="14" fill={GRIS}>{fmt(v)}</text></g>)}
        {y.map((v, i) => {
          const x = t === 0 ? xc + milieu[i] : col[i] < 0 ? xg + G[i] : xd + D[i];
          return (
            <g key={i} className="po-bille" style={{ transform: `translate(${x}px, ${py(v)}px)`, opacity: t === 2 ? 0.5 : 1 }}>
              <circle r={r} fill={t === 0 ? GRIS : col[i] < 0 ? BLEU : ORANGE} /><text y="4" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{i + 1}</text>
            </g>);
        })}
        <g className="po-fondu" style={{ opacity: t === 2 ? 1 : 0 }}>
          <line className="po-glisse" x1={xg - 50} x2={xg + 50} style={{ transform: `translateY(${ym}px)` }} stroke={BLEU} strokeWidth="4" strokeLinecap="round" />
          <line className="po-glisse" x1={xd - 50} x2={xd + 50} style={{ transform: `translateY(${yp}px)` }} stroke={ORANGE} strokeWidth="4" strokeLinecap="round" />
          <line x1={xg + 50} x2={xc + 8} y1={ym} y2={ym} stroke={BLEU} strokeWidth="1.6" strokeDasharray="4 4" />
          <line x1={xc - 8} x2={xd - 50} y1={yp} y2={yp} stroke={ORANGE} strokeWidth="1.6" strokeDasharray="4 4" />
          {Math.abs(yp - ym) > 12 && <path d={`M${xc} ${ym} V${yp + Math.sign(ym - yp) * 3} m-6 ${Math.sign(ym - yp) * 9} l6 ${-Math.sign(ym - yp) * 9} l6 ${Math.sign(ym - yp) * 9}`} fill="none" stroke={ENCRE} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
          <g fontSize="17" fontWeight="800" stroke="#fff" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
            <text x={xg + 60} y={ym + (ym >= yp ? 19 : -9)} fill={BLEU}>{fmt(effet.moins)}</text>
            <text x={xd - 60} y={yp + (yp > ym ? 19 : -9)} textAnchor="end" fill={ORANGE}>{fmt(effet.plus)}</text>
            <text x={xc} y={Math.abs(yp - ym) > 60 ? (ym + yp) / 2 + 5 : Math.min(ym, yp) - 28} textAnchor="middle" fill={ENCRE}>{signe(ecart)}</text>
          </g>
        </g>
        <text x={xc} y={y1 + 28} textAnchor="middle" fontSize="15" fill={GRIS}>{t === 0 ? `les ${y.length} essais, à la hauteur de leur réponse` : t === 2 ? 'écart' : ''}</text>
      </svg>
      <p className="po-phrase" aria-live="polite">{t === 0 ? `Chaque bille est un essai, avec son numéro. Plus elle est haute, plus la réponse est grande${unite ? ` (en${unite})` : ''}.`
        : t === 1 ? 'On sépare les essais en deux moitiés : les bleus et les orange du cube.'
          : <>L’<b>écart</b> entre les deux moyennes vaut {signe(ecart)}{unite}. L’<b>effet</b> est la moitié : <b>{signe(effet.a)}{unite}</b>.</>}
      {t === 2 && <button type="button" className="po-lien" onClick={jouer}>Revoir l’animation</button>}</p>
    </div>);
}

// ---------- l'effet d'un facteur, arête par arête : se ressemblent-ils, ou dépendent-ils d'un autre facteur ? ----------
// facteurs : [{ nom, bas, haut }] ; f : le facteur qui change ; g : celui qui trie les arêtes ; effet : l'interaction f×g
export function Aretes({ X, y, facteurs, f, g, effet, unite, choisirF, choisirG }) {
  const k = X[0].length;
  // le cube est toujours tourné de la même façon : f vers la droite, g vers le haut (flèches bleues en bas, orange en haut)
  const axes = [f, g, ...X[0].map((_, n) => n).filter(n => n !== f && n !== g)];
  const A = aretes(X, y, f, g), groupe = s => A.filter(a => a.g === s), m = s => moyenne(groupe(s).map(a => a.ecart)), mb = m(-1), mh = m(1);
  const W = 420, H = 300, x0 = 50, y0 = 14, y1 = 262, xs = { '-1': 142, 1: 328 }, lp = Math.max(...A.map(a => signe(a.ecart).length)) * 7.6 + 12;
  const vals = [0, ...A.map(a => a.ecart)], mn = Math.min(...vals), mx = Math.max(...vals), d = (mx - mn) || 1, a0 = mn - d * 0.12, b0 = mx + d * 0.12;
  const py = v => y1 - (v - a0) / (b0 - a0) * (y1 - y0);
  const poses = [];
  const place = {};
  [...A].sort((u, v) => u.ecart - v.ecart).forEach(a => {
    const n = [0, 1, -1].find(e => !poses.some(p => p.g === a.g && p.e === e && Math.abs(p.y - py(a.ecart)) < 21)) ?? 0;
    poses.push({ g: a.g, e: n, y: py(a.ecart) }); place[a.bas] = n * (lp + 3);
  });
  const F = facteurs[f], G = facteurs[g], choix = (actif, exclu, choisir, nom) => (
    <div role="group" aria-label={nom}>{facteurs.map((q, i) => (i === exclu ? null : <button key={i} type="button" aria-pressed={actif === i} onClick={() => choisir(i)}><b>{LETTRES[i]}</b><span>{q.nom}</span></button>))}</div>);
  return (
    <div className="po-aretes">
      <div>
        <div className="po-etudier"><p><b>1. Le facteur qui change</b> : suivez ses flèches sur le cube.</p>{choix(f, null, choisirF, 'Facteur qui change')}</div>
        <Cube X={X.map(x => axes.map(n => x[n]))} y={y} facteurs={axes.map(n => facteurs[n])} lettres={axes.map(n => LETTRES[n])}
          fleches={{ axe: 0, groupe: 1 }} choisir={n => choisirF(axes[n])} />
        <p className="po-aide">Le long d’une flèche, seul « {F.nom} » change, de {F.bas} à {F.haut}. Le nombre est l’écart de réponse{unite ? ` (en${unite})` : ''}. En bas, {G.nom} = {G.bas} ; en haut, {G.nom} = {G.haut}.</p>
      </div>
      <div>
        {k > 2
          ? <div className="po-etudier"><p><b>2. Son effet dépend-il d’un autre facteur ?</b> Choisissez lequel.</p>{choix(g, f, choisirG, 'Facteur qui trie les arêtes')}</div>
          : <p className="po-phrase"><b>2. Son effet dépend-il du facteur {LETTRES[g]}, {G.nom} ?</b></p>}
        <div className="po-origine">
          <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe" role="img" aria-label={`Écart moyen ${signe(mb)} quand ${G.nom} vaut ${G.bas}, ${signe(mh)} quand ${G.nom} vaut ${G.haut}`}>
            {[-1, 1].map(s => <rect key={s} x={xs[s] - 80} y={y0 - 8} width="160" height={y1 - y0 + 16} rx="14" fill={s < 0 ? '#eff6ff' : '#fff7ed'} />)}
            {graduations(a0, b0, 4).map(v => <g key={v}><line x1={x0} x2={W - 8} y1={py(v)} y2={py(v)} stroke={v === 0 ? GRIS : TRAIT} strokeWidth={v === 0 ? 1.6 : 0.8} /><text x={x0 - 6} y={py(v) + 4} textAnchor="end" fontSize="14" fill={GRIS}>{fmt(v)}</text></g>)}
            {[-1, 1].map(s => { const v = s < 0 ? mb : mh, c = s < 0 ? BLEU : ORANGE; return (
              <g key={s} className="po-glisse" style={{ transform: `translateY(${py(v)}px)` }}>
                <line x1={xs[s] - 76} x2={xs[s] + 76} stroke={c} strokeWidth="4" strokeLinecap="round" />
              </g>); })}
            <line x1={xs[-1] + 76} y1={py(mb)} x2={xs[1] - 76} y2={py(mh)} stroke={ENCRE} strokeWidth="1.8" strokeDasharray="5 4" />
            {A.map(a => (
              <g key={a.bas} className="po-bille" style={{ transform: `translate(${xs[a.g] + place[a.bas]}px, ${py(a.ecart)}px)` }}>
                <rect x={-lp / 2} y="-10.5" width={lp} height="21" rx="10.5" fill="#fff" stroke={a.g < 0 ? BLEU : ORANGE} strokeWidth="1.8" /><text y="4.8" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={a.g < 0 ? BLEU : ORANGE}>{signe(a.ecart)}</text>
              </g>))}
            {[-1, 1].map(s => <text key={s} x={xs[s]} y={y1 + 28} textAnchor="middle" fontSize="16" fontWeight="800" fill={s < 0 ? BLEU : ORANGE}>{LETTRES[g]} = {court(s < 0 ? G.bas : G.haut, 15)}</text>)}
          </svg>
          <p className="po-aide">On retrouve ici les écarts écrits sur les flèches du cube. Le trait épais est la moyenne de chaque groupe.</p>
        </div>
        <ul className="po-conclusion" aria-live="polite">
          <li className="bas">Quand {G.nom} = {G.bas}, l’écart vaut <b>{signe(mb)}{unite}</b> en moyenne.</li>
          <li className="haut">Quand {G.nom} = {G.haut}, il vaut <b>{signe(mh)}{unite}</b>.</li>
        </ul>
        <p className="po-phrase">{effet.significatif === true ? <><b>L’effet du facteur {LETTRES[f]} dépend du facteur {LETTRES[g]}</b> : c’est une interaction.</>
          : effet.significatif === false ? <>Cette différence reste <b>sous le seuil</b> : on ne peut pas la distinguer de la dispersion des mesures.</>
            : <>Plus ces deux moyennes diffèrent, plus l’interaction est forte. Sans seuil, on ne peut pas dire si la différence est réelle.</>}</p>
        <details className="po-plus-loin"><summary>Voir le calcul</summary><div className="po-calcul">
          <div>a<sub>{effet.nom}</sub> = <span className="po-frac"><span>{fmt(mh)} − ({fmt(mb)})</span><span>4</span></span> = <b>{signe(effet.a)}{unite}</b></div>
          <div className="po-aide">On divise par 2 parce qu’un effet est la moitié d’un écart, et encore par 2 parce que l’on compare ici deux écarts.</div>
        </div></details>
      </div>
    </div>);
}

// ---------- part de la variation reproduite par chaque terme ----------
// Plan orthogonal : la somme des carrés totale est exactement la somme des n·a² ; retirer un terme retire sa part, et rien d'autre.
const TEINTES = ['#0b4f94', '#c2410c', '#0f766e', '#7c3aed', '#b45309', '#be185d', '#4d7c0f', '#0369a1'];
export function Contributions({ A, noms, basculer }) {
  const parts = [...A.effets].map(e => ({ ...e, part: A.sct > 0 ? A.n * e.a * e.a / A.sct : 0 })).sort((u, v) => v.part - u.part)
    .map((e, i) => ({ ...e, teinte: TEINTES[i % TEINTES.length] }));
  const pc = p => (p < 0.0005 ? '< 0,1' : p < 0.1 ? (100 * p).toFixed(1).replace('.', ',') : Math.round(100 * p)) + ' %';
  const gardes = parts.filter(e => e.garde), reste = Math.max(0, 1 - gardes.reduce((s, e) => s + e.part, 0));
  return (
    <div className="po-parts">
      <div className="po-parts-barre" role="img" aria-label={`Le modèle reproduit ${pc(1 - reste)} de la variation`}>
        {parts.map(e => <span key={e.cle} style={{ width: `${e.garde ? 100 * e.part : 0}%`, background: e.teinte }}>{e.garde && e.part > 0.06 ? LETTRESDE(e) : ''}</span>)}
        <span className="vide" style={{ width: `${100 * reste}%` }}>{reste > 0.14 ? 'non reproduit' : ''}</span>
      </div>
      <p className="po-aide">Toute la barre : la variation de la réponse d’un essai à l’autre. La partie colorée est ce que le modèle reproduit : c’est le <b>R²</b>, ici <b>{fmt(1 - reste, 3)}</b>.</p>
      <div className="po-termes" role="group" aria-label="Termes du modèle">
        {parts.map(e => (
          <button key={e.cle} type="button" aria-pressed={e.garde} style={{ '--teinte': e.teinte }} onClick={() => basculer(e.cle)}>
            <i aria-hidden="true">{e.garde && <svg viewBox="0 0 16 16" width="13" height="13"><path d="M3 8.5L6.5 12L13 4.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}</i>
            <b>{LETTRESDE(e)}</b><span>{e.t.map(i => noms[i]).join(' × ')}{e.significatif && <em>significatif</em>}</span><strong>{pc(e.part)}</strong>
          </button>))}
      </div>
    </div>);
}
const LETTRESDE = e => e.t.map(i => LETTRES[i]).join('×');

// ---------- surface de réponse en relief, à faire tourner ----------
export function Relief({ coefs, termes, x, i, j, etiquettes, unite }) {
  const [az, setAz] = useState(-35);
  const prise = useRef(null);
  const f = (u, v) => { const p = [...x]; p[i] = u; p[j] = v; return predit(coefs, termes, p); };
  const coins = [f(-1, -1), f(-1, 1), f(1, -1), f(1, 1)], min = Math.min(...coins), max = Math.max(...coins), plat = max - min < 1e-12;
  const h = v => (plat ? 0.5 : (v - min) / (max - min));
  const W = 420, H = 340, c = Math.cos(az * Math.PI / 180), s = Math.sin(az * Math.PI / 180), inc = 0.46;
  const proj = (u, v, z) => { const X = u * c - v * s, Y = u * s + v * c; return [W / 2 + X * 118, 226 - Y * 118 * inc - z * 128, Y]; };
  const N = 16, mailles = [];
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    const U = [a, a + 1].map(q => -1 + 2 * q / N), V = [b, b + 1].map(q => -1 + 2 * q / N);
    const q = [[U[0], V[0]], [U[1], V[0]], [U[1], V[1]], [U[0], V[1]]].map(([u, v]) => proj(u, v, h(f(u, v))));
    mailles.push({ d: q.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), prof: q.reduce((m, p) => m + p[2], 0), t: h(f((U[0] + U[1]) / 2, (V[0] + V[1]) / 2)) });
  }
  mailles.sort((u, v) => v.prof - u.prof);
  const sol = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => proj(u, v, 0));
  const P = proj(x[i], x[j], h(f(x[i], x[j]))), P0 = proj(x[i], x[j], 0);
  // chaque axe s'écrit sur l'arête du sol la plus proche de nous
  const bordV = proj(0, -1, 0)[2] < proj(0, 1, 0)[2] ? -1 : 1, bordU = proj(-1, 0, 0)[2] < proj(1, 0, 0)[2] ? -1 : 1;
  const E = 1.2;
  const texte = (u, v, t, coul, gras) => { const p = proj(u, v, 0); return <text x={p[0]} y={p[1] + 14} textAnchor="middle" fontSize="14.5" fontWeight={gras ? 800 : 700} fill={coul}>{t}</text>; };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="po-graphe po-relief" role="img" aria-label="Surface de réponse en relief"
        onPointerDown={e => { prise.current = { x: e.clientX, az }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => { if (prise.current) setAz(((prise.current.az + (e.clientX - prise.current.x) * 0.5 + 540) % 360) - 180); }}
        onPointerUp={() => { prise.current = null; }} onPointerCancel={() => { prise.current = null; }}>
        <polygon points={sol.map(p => `${p[0]},${p[1]}`).join(' ')} fill="#eef3f9" stroke={TRAIT} strokeWidth="1.5" />
        {mailles.map((m, n) => <polygon key={n} points={m.d} fill={teinte(m.t)} stroke="#fff" strokeWidth=".5" strokeOpacity=".7" opacity=".93" />)}
        <line x1={P0[0]} y1={P0[1]} x2={P[0]} y2={P[1]} stroke={ENCRE} strokeWidth="1.6" strokeDasharray="4 4" />
        <circle cx={P0[0]} cy={P0[1]} r="3" fill={ENCRE} />
        <circle cx={P[0]} cy={P[1]} r="7.5" fill="#fff" stroke={ENCRE} strokeWidth="2.6" />
        <text x={P[0]} y={P[1] - 14} textAnchor="middle" fontSize="17" fontWeight="800" fill={ENCRE} stroke="#fff" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">{fmt(f(x[i], x[j]))}{unite}</text>
        {texte(-1, bordV * E, etiquettes.x[0], BLEU)}{texte(1, bordV * E, etiquettes.x[1], ORANGE)}{texte(0, bordV * (E + 0.12), `${LETTRES[i]} · ${court(etiquettes.nx, 20)}`, ENCRE, true)}
        {texte(bordU * E, -1, etiquettes.y[0], BLEU)}{texte(bordU * E, 1, etiquettes.y[1], ORANGE)}{texte(bordU * (E + 0.12), 0, `${LETTRES[j]} · ${court(etiquettes.ny, 20)}`, ENCRE, true)}
      </svg>
      <label className="champ">Faire tourner (ou glisser sur la surface)
        <input type="range" min="-180" max="180" step="1" value={Math.round(az)} onChange={e => setAz(Number(e.target.value))} />
      </label>
    </div>);
}
