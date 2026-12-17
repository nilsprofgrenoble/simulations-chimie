/* eslint-disable react-refresh/only-export-components */
// Animation de l'extraction liquide-liquide (simulation 440, BTS MDC) : ampoule à décanter sur son support,
// n extractions successives avec du solvant neuf : verser le solvant, agiter (les deux phases se mélangent, le soluté E
// passe partout), décanter (deux phases ; E se partage selon K), récupérer la phase organique dans l'erlenmeyer « extrait ».
// Les points orange représentent des « paquets » de soluté E ; leur nombre dans chaque phase suit le modèle (arrondi).
// La phase la plus dense est en bas (eau sous l'acétate d'éthyle ; dichlorométhane sous l'eau).
// Les quantités (mmol) ne sont écrites que si `montre` est vrai (pas dans le parcours, pour ne pas donner de réponse).
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { KIT, styleBouton, stylePetitBouton } from "../commun";
import { reduitMouvement } from "./hookHorloge";
import { useEtroit } from "./exploAnim";
import { successives, nbf } from "./ellModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c';
export const EAU = '#bfdbfe', EAUB = '#60a5fa', SOLV = '#fde68a', SOLVB = '#d97706', MELANGE = '#e7dcc0', VERRE = '#64748b';
const NPTS = 40;

// ---------- géométrie de l'ampoule (viewBox 0 -6 600 406) ----------
const CX = 220, YN = 74, YB = 300;                    // axe, haut du corps (sous le col), bas du cône
// ampoule « en poire » : épaule arrondie en haut (jusqu'à y = 178), cône jusqu'au robinet
export function demiLargeur(y) {
  if (y <= YN) return 11;
  const YM = 178;
  if (y <= YM) return 11 + 59 * Math.sqrt(Math.sin(Math.PI / 2 * (y - YN) / (YM - YN)));
  return Math.max(6, 70 - (y - YM) * (64 / (YB - YM)));
}
const CORPS = (() => {
  const g = [], d = [];
  for (let y = YN; y <= YB; y += 4) { g.push([CX - demiLargeur(y), y]); d.push([CX + demiLargeur(y), y]); }
  return `M${CX - 11} 44 V${YN} ${g.map(([x, y]) => `L${x.toFixed(1)} ${y}`).join(' ')} ${d.reverse().map(([x, y]) => `L${x.toFixed(1)} ${y}`).join(' ')} L${CX + 11} ${YN} V44 Z`;
})();
// niveau du liquide (y) pour un volume V (mL) : volume vrai d'un corps de révolution ; `cap` (mL) remplit jusqu'à y = 112
const VOLS = (() => { const t = [[YB, 0]]; let v = 0; for (let y = YB - 1; y >= YN; y--) { v += Math.PI * demiLargeur(y + 0.5) ** 2; t.push([y, v]); } return t; })();
const VREF = VOLS.find(([y]) => y === 112)[1];
const niveau = (V, cap) => { const c = Math.max(0, V) / cap * VREF; const e = VOLS.find(([, v]) => v >= c); return e ? e[0] : YN; };
const FL = { x: 500, yb: 372, h: 112, col: 28, b: 52 };   // erlenmeyer « extrait »
const niveauFlacon = (V, cap) => FL.yb - 4 - (FL.h - 40) * Math.min(1, Math.sqrt(Math.max(0, V) / cap));
const flaconDemi = y => { const yh = FL.yb - FL.h + 30; return y < yh ? 13 : 13 + (FL.b - 13) * (y - yh) / (FL.yb - yh); };

// pseudo-hasard déterministe
const h = (i, k, s) => { const x = Math.sin(i * 127.1 + k * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x); };
const lisse = u => u * u * (3 - 2 * u);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (a, b, u) => a + (b - a) * u;
const dansCouche = (i, k, s, y0, y1) => {   // point au hasard dans une couche de l'ampoule (y0 < y1)
  const y = lin(y0 + 5, y1 - 5, h(i, k, s)), w = Math.max(2, demiLargeur(y) - 7);
  return [CX + (2 * h(i, k, s + 1) - 1) * w, y];
};
const dansFlacon = (i, ytop) => { const y = lin(ytop + 5, FL.yb - 6, h(i, 7, 3)), w = flaconDemi(y) - 6; return [FL.x + (2 * h(i, 7, 4) - 1) * w, y]; };

// ---------- temps ----------
const TEMPS = [['ajout', 2.2], ['agiter', 3.2], ['decanter', 2.8], ['recuperer', 2.8]];
const DUREE1 = TEMPS.reduce((a, [, d]) => a + d, 0);
export const dureeTotale = n => n * DUREE1 + 1.5;
function instant(t, n) {
  const k = Math.min(n - 1, Math.floor(t / DUREE1)), r = t - k * DUREE1;
  if (t >= n * DUREE1) return { k: n - 1, ph: 'fin', u: 1 };
  let a = 0;
  for (const [ph, d] of TEMPS) { if (r < a + d) return { k, ph, u: (r - a) / d }; a += d; }
  return { k, ph: 'recuperer', u: 1 };
}
const TXT = {
  ajout: (k, n) => <>Extraction {k + 1} sur {n} : on verse <strong>du solvant neuf</strong> dans l’ampoule. Les deux liquides ne se mélangent pas : deux <strong>phases</strong>.</>,
  agiter: () => <>On bouche, on retourne et on <strong>agite</strong> en dégazant : les phases se dispersent en fines gouttes, le soluté E (points orange) passe d’une phase à l’autre.</>,
  decanter: () => <>On laisse <strong>décanter</strong> : les phases se séparent, la plus dense en bas. À l’équilibre, E se <strong>partage</strong> entre les deux phases.</>,
  recuperer: (k, n, lourd) => lourd ? <>On ouvre le robinet : la phase organique, en bas, part dans l’erlenmeyer <strong>extrait</strong>. La phase aqueuse reste dans l’ampoule{k + 1 < n ? ' pour l’extraction suivante' : ''}.</>
    : <>On récupère la phase organique (en haut) dans l’erlenmeyer <strong>extrait</strong> : on vide d’abord la phase aqueuse dans un bécher, on verse la phase organique, puis on remet la phase aqueuse dans l’ampoule{k + 1 < n ? ' pour l’extraction suivante' : ''}.</>,
  fin: (k, n) => n > 1 ? <>Fin : les {n} phases organiques sont réunies dans l’extrait. Il reste un peu de E dans l’eau : une extraction n’est jamais totale.</> : <>Fin : la phase organique est dans l’extrait. Il reste un peu de E dans l’eau : une extraction n’est jamais totale.</>,
};

const Echelle = createContext(1);
const T = ({ x, y, children, s = 13, c = INK, a = 'middle', w = 700, op = 1 }) => <text x={x} y={y} textAnchor={a} fontSize={s * useContext(Echelle)} fontWeight={w} fill={c} opacity={op} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' }}>{children}</text>;

// ---------- scène à l'instant t ----------
// p : { n0, K, Vaq, Vtot, n, dSolv (densité), nomSolv } ; montre : écrire les quantités ; cap : capacité de référence (mL)
export function SceneExtraction({ t, p, montre = false, grand = false, cap = 400 }) {
  const s = successives({ n0: p.n0, K: p.K, Vaq: p.Vaq, Vtot: p.Vtot, n: p.n });
  const E = grand ? 1.55 : 1;
  if (!s) return null;
  const lourd = p.dSolv > 1;
  const R = s.restes.map(r => Math.round(NPTS * r / p.n0));       // points restant dans l'eau après k extractions
  const { k, ph, u } = instant(t, p.n);
  const Vo = s.Vorg;
  // volumes dans l'ampoule
  const vOrg = ph === 'ajout' ? Vo * lisse(u) : ph === 'recuperer' ? Vo * (1 - lisse(u)) : ph === 'fin' ? 0 : Vo;
  const yTop = niveau(p.Vaq + vOrg, cap), yMil = lourd ? niveau(vOrg, cap) : niveau(p.Vaq, cap);
  const melange = ph === 'agiter' ? cl(u * 3) * (1 - cl((u - 0.85) * 6.6)) : ph === 'decanter' ? cl(1 - u * 2.2) : 0;
  const angle = ph === 'agiter' ? 14 * Math.sin(u * Math.PI * 6) * Math.sin(u * Math.PI) : 0;
  // couches (y0 < y1) : eau et solvant
  const cEau = lourd ? [yTop, yMil] : [yMil, YB], cOrg = lourd ? [yMil, YB] : [yTop, yMil];
  // extrait : volume et points déjà récupérés
  const nRecup = ph === 'fin' ? p.n : ph === 'recuperer' ? k + lisse(u) : k;
  const vExt = nRecup * Vo, yExt = niveauFlacon(vExt, Math.max(1, p.Vtot));
  const pts = [];
  for (let i = 0; i < NPTS; i++) {
    if (i >= R[k]) {   // déjà dans l'extrait (extractions précédentes) ; à l'étape « récupérer », ceux de cette extraction arrivent
      pts.push({ i, xy: dansFlacon(i, yExt), o: 1 }); continue;
    }
    const resteEau = i < R[k + 1];
    const avant = dansCouche(i, k, 1, ...cEau), mix = dansCouche(i, k, 2, yTop, YB);
    const apres = resteEau ? dansCouche(i, k + 1, 1, ...cEau) : dansCouche(i, k, 3, ...cOrg);
    let xy = avant;
    if (ph === 'agiter') { const v = lisse(cl(u * 1.6)); xy = [lin(avant[0], mix[0], v) + 3 * Math.sin(t * 9 + i), lin(avant[1], mix[1], v) + 3 * Math.cos(t * 8 + i)]; }
    else if (ph === 'decanter') { const v = lisse(cl(u * 1.4)); xy = [lin(mix[0], apres[0], v), lin(mix[1], apres[1], v)]; }
    else if (ph === 'recuperer' || ph === 'fin') {
      if (resteEau) xy = ph === 'fin' ? dansCouche(i, k + 1, 1, ...cEau) : apres;
      else {   // trajet vers l'erlenmeyer : par le robinet (solvant dense) ou en arc par le haut
        const v = ph === 'fin' ? 1 : lisse(cl(u * 1.2 - (i % 5) * 0.03)), fin = dansFlacon(i, yExt);
        if (lourd) { const mid = [CX + 4, YB + 40]; xy = v < 0.5 ? [lin(apres[0], mid[0], v * 2), lin(apres[1], mid[1], v * 2)] : [lin(mid[0], fin[0], v * 2 - 1), lin(mid[1], fin[1], v * 2 - 1)]; }
        else { const x = lin(apres[0], fin[0], v), y = lin(apres[1], fin[1], v) - 150 * Math.sin(Math.PI * v); xy = [x, y]; }
      }
    }
    pts.push({ i, xy, o: 1 });
  }
  const tourne = `rotate(${angle.toFixed(2)} ${CX} 190)`;
  const nEau = ph === 'fin' || (ph === 'recuperer') || (ph === 'decanter' && u > 0.6) ? s.restes[k + 1] : s.restes[k];
  const nExt = p.n0 - (ph === 'fin' ? s.restes[p.n] : ph === 'recuperer' && u > 0.6 ? s.restes[k + 1] : s.restes[k]);
  const robinetOuvert = lourd && ph === 'recuperer' && u > 0.05 && u < 0.92;
  const versant = ph === 'ajout' && u < 0.85;
  return (
    <Echelle.Provider value={E}>
      <svg viewBox="0 -6 600 434" style={{ width: '100%', maxWidth: 560, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}
        role="img" aria-label={`Ampoule à décanter : phase aqueuse et ${p.nomSolv}${lourd ? ' (le solvant, plus dense, est en bas)' : ' (le solvant, moins dense, est en haut)'} ; ${p.n} extraction${p.n > 1 ? 's' : ''} successive${p.n > 1 ? 's' : ''}. Les points orange représentent le soluté E, qui se partage entre les deux phases ; les phases organiques sont réunies dans l’erlenmeyer « extrait ».`}>
        <defs>
          <clipPath id="ell-clip"><path d={CORPS}/></clipPath>
          <linearGradient id="ell-verre" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55"/><stop offset="0.35" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#94a3b8" stopOpacity="0.12"/></linearGradient>
        </defs>
        {/* support */}
        <rect x="40" y="384" width="190" height="12" rx="4" fill="#cbd5e1" stroke={VERRE}/>
        <rect x="64" y="14" width="8" height="372" rx="3" fill="#94a3b8"/>
        <g opacity={ph === 'agiter' ? 0.25 : 1}>
          <rect x="68" y="113" width={CX - 60 - 68} height="7" rx="3" fill="#94a3b8"/>
          <ellipse cx={CX} cy="117" rx="58" ry="6" fill="none" stroke="#64748b" strokeWidth="4"/>
        </g>
        {/* bécher sous le robinet */}
        <path d={`M${CX - 30} 350 V388 H${CX + 30} V350`} fill="#f8fafc" stroke={VERRE} strokeWidth="2"/>
        <T x={CX + 36} y={384} a="start" s={12} c={GRIS} w={600}>bécher</T>
        <g transform={tourne}>
          {/* liquides */}
          <g clipPath="url(#ell-clip)">
            <rect x={CX - 80} y={cEau[0]} width="160" height={Math.max(0, cEau[1] - cEau[0])} fill={EAU}/>
            {vOrg > 0.5 && <rect x={CX - 80} y={cOrg[0]} width="160" height={Math.max(0, cOrg[1] - cOrg[0])} fill={SOLV}/>}
            {melange > 0 && <rect x={CX - 80} y={yTop} width="160" height={YB - yTop + 2} fill={MELANGE} opacity={melange}/>}
            {melange > 0.2 && Array.from({ length: 26 }, (_, j) => <circle key={j} cx={CX + (2 * h(j, 5, 1) - 1) * 50} cy={lin(yTop + 8, YB - 14, h(j, 5, 2)) + 3 * Math.sin(t * 7 + j)} r={2 + 2 * h(j, 5, 3)} fill={j % 2 ? SOLV : EAU} stroke="#fff" strokeWidth="0.8" opacity={melange}/>)}
            {melange < 0.6 && vOrg > 0.5 && <line x1={CX - 80} x2={CX + 80} y1={yMil} y2={yMil} stroke={GRIS} strokeWidth="1.4" opacity={1 - melange}/>}
          </g>
          {/* verre */}
          <path d={CORPS} fill="url(#ell-verre)" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
          <rect x={CX - 13} y="28" width="26" height="18" rx="4" fill="#cbd5e1" stroke={VERRE} strokeWidth="1.6"/>
          <rect x={CX - 4} y={YB} width="8" height="56" fill="#f1f5f9" stroke={VERRE} strokeWidth="1.6"/>
          <rect x={CX - 16} y={YB + 12} width="32" height="10" rx="3" fill={robinetOuvert ? '#16a34a' : '#94a3b8'} stroke={VERRE} strokeWidth="1.2"/>
          {robinetOuvert && <rect x={CX - 2.5} y={YB + 22} width="5" height="34" fill={SOLV} opacity="0.9"/>}
          {/* soluté E */}
          {pts.filter(q => q.i < R[k] && !(ph !== 'fin' && ph !== 'recuperer' ? false : !(q.i < R[k + 1]))).map(q => <circle key={q.i} cx={q.xy[0]} cy={q.xy[1]} r="3.4" fill={ORANGE} stroke="#fff" strokeWidth="0.8"/>)}
        </g>
        {/* points en route vers l'extrait et déjà dans l'extrait (hors rotation) */}
        {/* erlenmeyer extrait */}
        <path d={`M${FL.x - 13} ${FL.yb - FL.h} V${FL.yb - FL.h + 30} L${FL.x - FL.b} ${FL.yb} H${FL.x + FL.b} L${FL.x + 13} ${FL.yb - FL.h + 30} V${FL.yb - FL.h}`} fill="#fff" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
        {vExt > 0.3 && <path d={`M${FL.x - flaconDemi(yExt)} ${yExt} L${FL.x - FL.b + 2} ${FL.yb - 2} H${FL.x + FL.b - 2} L${FL.x + flaconDemi(yExt)} ${yExt} Z`} fill={SOLV}/>}
        {pts.filter(q => q.i >= R[k] || ((ph === 'recuperer' || ph === 'fin') && q.i >= R[k + 1])).map(q => <circle key={`e${q.i}`} cx={q.xy[0]} cy={q.xy[1]} r="3.4" fill={ORANGE} stroke="#fff" strokeWidth="0.8"/>)}
        <T x={FL.x} y={FL.yb - FL.h - 10} s={13} c={SOLVB}>extrait</T>
        {/* versement du solvant neuf */}
        {versant && <g>
          <path d={`M${CX + 40} 6 L${CX + 6} 26`} stroke={SOLVB} strokeWidth="2.4" strokeDasharray="5 4"/>
          <T x={CX + 46} y={10} a="start" s={12.5} c={SOLVB}>solvant neuf</T>
        </g>}
        {/* étiquettes des phases */}
        {melange < 0.5 && <g>
          <T x={CX + demiLargeur((cEau[0] + cEau[1]) / 2) + 10} y={(cEau[0] + cEau[1]) / 2 + 5} a="start" s={13} c={BLEU}>phase aqueuse</T>
          {vOrg > 8 && <T x={CX + demiLargeur((cOrg[0] + cOrg[1]) / 2) + 10} y={(cOrg[0] + cOrg[1]) / 2 + 5} a="start" s={13} c={SOLVB}>phase organique</T>}
        </g>}
        {montre && <g>
          <T x={40} y={420} a="start" s={12.5} c={BLEU} w={700}>dans l’eau : {nbf(nEau, nEau < 1 ? 2 : 1)} mmol</T>
          <T x={FL.x} y={FL.yb + 26} s={12.5} c={SOLVB} w={700}>{nbf(nExt, nExt < 1 ? 2 : 1)} mmol</T>
        </g>}
        {/* légende */}
        <circle cx="408" cy="20" r="3.6" fill={ORANGE}/><T x={418} y={24} a="start" s={12.5} w={600}>soluté E</T>
        <rect x="402" y="34" width="12" height="10" fill={EAU} stroke={EAUB}/><T x={418} y={44} a="start" s={12.5} w={600}>eau</T>
        <rect x="402" y="52" width="12" height="10" fill={SOLV} stroke={SOLVB}/><T x={418} y={62} a="start" s={12.5} w={600}>{p.nomSolv}</T>
        {p.n > 1 && <T x={408} y={88} a="start" s={13} c={ORANGEF}>extraction {Math.min(k + 1, p.n)} sur {p.n}</T>}
      </svg>
    </Echelle.Provider>);
}

// ---------- lecteur ----------
const btn = (actif, c) => ({ ...stylePetitBouton(actif, c), minHeight: 40 });
export function AnimationExtraction({ p, montre = false, auto = true, titre, cap = 400, onLance }) {
  const fin = dureeTotale(p.n), cle0 = `${p.n0}-${p.K}-${p.Vaq}-${p.Vtot}-${p.n}-${p.dSolv}`;
  const [t, setT] = useState(() => (reduitMouvement() ? fin : 0));
  const [joue, setJoue] = useState(false), [vit, setVit] = useState(1), [touche, setTouche] = useState(false);
  const [cle, setCle] = useState(cle0);
  const finRef = useRef(fin);
  useEffect(() => { finRef.current = fin; }, [fin]);
  if (cle !== cle0) { setCle(cle0); setT(reduitMouvement() ? fin : 0); setJoue(!reduitMouvement() && touche); }
  useEffect(() => {
    if (reduitMouvement() || !auto) return undefined;
    const id = setTimeout(() => setJoue(true), 700);
    return () => clearTimeout(id);
  }, [auto]);
  useEffect(() => {
    if (!joue) return undefined;
    let der = performance.now(), raf = 0, fini = false;
    const pas = now => {
      const dt = Math.min((now - der) / 1000, 0.05); der = now;
      setT(x => { const y = x + dt * vit; if (y >= finRef.current) { fini = true; return finRef.current; } return y; });
      if (fini) setJoue(false); else raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [joue, vit]);
  const termine = t >= fin - 1e-6;
  const lire = () => { setTouche(true); if (onLance) onLance(); if (termine) setT(0); setJoue(true); };
  const { k, ph } = instant(Math.min(t, fin - 1e-6), p.n);
  const boite = useRef(null), etroit = useEtroit(boite, 480);
  return (
    <div ref={boite}>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px' }}>{titre}</div>}
      <SceneExtraction t={t} p={p} montre={montre} grand={etroit} cap={cap}/>
      <div aria-live="off" style={{ margin: '6px 0 0', padding: '8px 10px', borderRadius: 8, background: '#fff7ed', border: '1.5px solid #fdba74', minHeight: 46, fontSize: etroit ? 14 : 15, lineHeight: 1.45, color: KIT.txt }}>
        {termine ? TXT.fin(k, p.n) : TXT[ph](k, p.n, p.dSolv > 1)}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', margin: '8px 0 0' }}>
        {joue
          ? <button type="button" onClick={() => { setJoue(false); setTouche(true); }} style={styleBouton(true, '#475569')}>⏸ Pause</button>
          : <button type="button" onClick={lire} className={!touche && !termine && t < 1e-6 ? 'ell-pulse' : undefined} style={styleBouton(true, BLEU)}>{termine ? '↻ Rejouer' : t > 1e-6 ? '▶ Reprendre' : '▶ Lancer l’extraction'}</button>}
        {!termine && t > 1e-6 && <button type="button" onClick={() => { setTouche(true); setT(0); setJoue(true); }} style={btn(false, '#334155')}>↺ Rejouer</button>}
        <span role="group" aria-label="Vitesse de l’animation" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2 }}>Vitesse</span>
          {[[0.5, 'lente'], [1, 'normale'], [2, 'rapide']].map(([kk, l]) => <button key={kk} type="button" aria-pressed={vit === kk} onClick={() => setVit(kk)} style={btn(vit === kk, BLEU)}>{l}</button>)}
        </span>
      </div>
      <style>{`
        @keyframes ellp { 0%, 100% { box-shadow: 0 0 0 0 rgba(3,105,161,.55); } 60% { box-shadow: 0 0 0 9px rgba(3,105,161,0); } }
        .ell-pulse { animation: ellp 1.6s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ell-pulse { animation: none; } }
      `}</style>
    </div>);
}
