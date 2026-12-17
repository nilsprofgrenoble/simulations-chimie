/* eslint-disable react-refresh/only-export-components */
// Animation de l'extraction liquide-liquide (simulation 440, BTS MDC) : ampoule à décanter sur son support,
// n extractions successives avec du solvant neuf, avec les gestes réels (retour de Nils, 17 déc.) :
// verser le solvant (bouchon retiré), boucher et agiter, décanter, retirer le bouchon, vider la phase inférieure par le robinet,
// changer de récipient sous le robinet, récupérer l'autre phase, puis (solvant léger) reverser la phase aqueuse dans l'ampoule.
// Solvant moins dense que l'eau : l'eau (en bas) part d'abord dans le bécher, puis la phase organique dans l'erlenmeyer « extrait ».
// Solvant plus dense : la phase organique (en bas) part directement dans l'erlenmeyer ; l'eau reste dans l'ampoule.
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
// ---------- récipients posés sur la paillasse (y = 440) ----------
const PAILLASSE = 440, XB = CX, XPARC = 108, XERL = 500;
const BEC = { w: 58, h: 70, cap: 250 };                // bécher : intérieur 58 × 70, 250 mL plein
const ERL = { h: 84, col: 13, b: 46, cap: 260 };       // erlenmeyer « extrait »
const niveauErl = (V, cap) => PAILLASSE - 4 - (ERL.h - 30) * Math.min(1, Math.sqrt(Math.max(0, V) / cap));
const erlDemi = y => { const yh = PAILLASSE - ERL.h + 24; return y < yh ? ERL.col : ERL.col + (ERL.b - ERL.col) * (y - yh) / (PAILLASSE - yh); };
const dansErl = (i, x, ytop) => { const y = lin(ytop + 5, PAILLASSE - 7, h(i, 7, 3)), w = Math.max(2, erlDemi(y) - 6); return [x + (2 * h(i, 7, 4) - 1) * w, y]; };
// bécher : fond au point (x, y), incliné de a degrés (sens horaire) autour de ce point
const versMonde = ([u, v], { x, y, a }) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x + u * c - v * s, y + u * s + v * c]; };
const INT = [[-29, -2], [29, -2], [29, -72], [-29, -72]];
const aire = P => Math.abs(P.reduce((S, p, i) => { const q = P[(i + 1) % P.length]; return S + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const sousLigne = (P, yS) => {   // partie du polygone sous la droite horizontale y = yS (y vers le bas)
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], pin = p[1] >= yS, qin = q[1] >= yS;
    if (pin) out.push(p);
    if (pin !== qin) { const t = (yS - p[1]) / (q[1] - p[1]); out.push([p[0] + t * (q[0] - p[0]), yS]); }
  }
  return out;
};
function liquideBecher(pose, V) {   // polygone du liquide (surface horizontale) pour un volume V (mL)
  if (V <= 0.5) return null;
  const P = INT.map(p => versMonde(p, pose)), cible = aire(P) * Math.min(1, V / BEC.cap);
  const bec = versMonde([29, -72], pose);                   // bec verseur (coin haut droit)
  let a = Math.min(...P.map(p => p[1])), b = Math.max(...P.map(p => p[1]));
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (aire(sousLigne(P, m)) > cible) a = m; else b = m; }
  const yS = Math.max((a + b) / 2, pose.a > 5 ? bec[1] : -1e9);
  const L = sousLigne(P, yS); return L.length > 2 ? L : null;
}
const dansBecher = (i, pose, V) => { const hh = Math.max(6, 70 * Math.min(1, V / BEC.cap)); return versMonde([(2 * h(i, 9, 1) - 1) * 22, -3 - (hh - 6) * h(i, 9, 2)], pose); };

// pseudo-hasard déterministe
const h = (i, k, s) => { const x = Math.sin(i * 127.1 + k * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x); };
const lisse = u => u * u * (3 - 2 * u);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (a, b, u) => a + (b - a) * u;
const seg = (u, a, b) => cl((u - a) / (b - a));
const dansCouche = (i, k, s, y0, y1) => {   // point au hasard dans une couche de l'ampoule (y0 < y1)
  const y = lin(y0 + 5, Math.max(y0 + 6, y1 - 5), h(i, k, s)), w = Math.max(2, demiLargeur(y) - 7);
  return [CX + (2 * h(i, k, s + 1) - 1) * w, y];
};

// ---------- déroulé ----------
const DUR = { remettre: 3.4, ajout: 2.2, agiter: 3.2, decanter: 2.8, vider: 3.2, echanger: 1.6, recuperer: 2.8, ranger: 1.6 };
function deroule(n, lourd) {
  const L = [];
  for (let k = 0; k < n; k++) {
    if (!lourd && k > 0) L.push(['remettre', k]);
    L.push(['ajout', k], ['agiter', k], ['decanter', k]);
    if (!lourd) L.push(['vider', k]);
    L.push(['echanger', k], ['recuperer', k], ['ranger', k]);
  }
  let t0 = 0; return L.map(([ph, k]) => { const e = { ph, k, t0, d: DUR[ph] }; t0 += DUR[ph]; return e; });
}
export const dureeTotale = (n, lourd = false) => { const L = deroule(n, lourd), e = L[L.length - 1]; return e.t0 + e.d + 1.5; };
function instant(t, n, lourd) {
  const L = deroule(n, lourd), e = L.find(x => t < x.t0 + x.d);
  if (!e) return { k: n - 1, ph: 'fin', u: 1, L };
  return { k: e.k, ph: e.ph, u: (t - e.t0) / e.d, L };
}
const TXT = {
  remettre: () => <>On <strong>reverse la phase aqueuse</strong> du bécher dans l’ampoule : il y reste du soluté E à extraire.</>,
  ajout: (k, n) => <>Extraction {k + 1} sur {n} : bouchon retiré, on verse <strong>du solvant neuf</strong>. Les deux liquides ne se mélangent pas : deux <strong>phases</strong>.</>,
  agiter: () => <>On <strong>bouche</strong>, on retourne l’ampoule et on <strong>agite</strong> en dégazant (robinet ouvert vers le haut) : les phases se dispersent en fines gouttes, le soluté E (points orange) passe d’une phase à l’autre.</>,
  decanter: () => <>On repose l’ampoule sur son support et on laisse <strong>décanter</strong> : la phase la plus dense va en bas. À l’équilibre, E se <strong>partage</strong> entre les deux phases.</>,
  vider: () => <>On <strong>retire le bouchon</strong> (sinon rien ne coule), puis on ouvre le robinet : la <strong>phase inférieure, aqueuse</strong>, s’écoule dans le bécher. On ferme quand l’interface arrive au robinet.</>,
  echanger: (k, n, lourd) => lourd ? <>On <strong>retire le bouchon</strong> et on place l’erlenmeyer <strong>extrait</strong> sous le robinet.</> : <>On remplace le bécher par l’erlenmeyer <strong>extrait</strong> sous le robinet.</>,
  recuperer: (k, n, lourd) => lourd ? <>On ouvre le robinet : la <strong>phase organique</strong>, plus dense, donc en bas, s’écoule dans l’erlenmeyer. La phase aqueuse reste dans l’ampoule.</> : <>On ouvre de nouveau le robinet : la <strong>phase organique</strong> s’écoule dans l’erlenmeyer <strong>extrait</strong>.</>,
  ranger: (k, n) => <>On remet chaque récipient à sa place{k + 1 < n ? ' avant l’extraction suivante' : ''}.</>,
  fin: (k, n, lourd) => <>Fin : {n > 1 ? `les ${n} phases organiques sont réunies` : 'la phase organique est'} dans l’erlenmeyer extrait ; la phase aqueuse {lourd ? 'est restée dans l’ampoule' : 'est dans le bécher'}. Il y reste un peu de E : une extraction n’est jamais totale.</>,
};

const Echelle = createContext(1);
const T = ({ x, y, children, s = 13, c = INK, a = 'middle', w = 700, op = 1 }) => <text x={x} y={y} textAnchor={a} fontSize={s * useContext(Echelle)} fontWeight={w} fill={c} opacity={op} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3.5, strokeLinejoin: 'round' }}>{children}</text>;

// ---------- scène à l'instant t ----------
// p : { n0, K, Vaq, Vtot, n, dSolv (densité), nomSolv } ; montre : écrire les quantités ; cap : capacité de référence de l'ampoule (mL)
export function SceneExtraction({ t, p, montre = false, grand = false, cap = 400 }) {
  const s = successives({ n0: p.n0, K: p.K, Vaq: p.Vaq, Vtot: p.Vtot, n: p.n });
  const E = grand ? 1.55 : 1;
  if (!s) return null;
  const lourd = p.dSolv > 1, Vo = s.Vorg, Va = p.Vaq;
  const R = s.restes.map(r => Math.round(NPTS * r / p.n0));       // points restant dans l'eau après k extractions
  const { k, ph, u } = instant(t, p.n, lourd);
  const fini = ph === 'fin';
  // nombre de phases organiques déjà dans l'erlenmeyer (fraction pour celle en cours)
  const nRec = fini ? p.n : k + (ph === 'recuperer' ? seg(u, 0.1, 0.9) : ph === 'ranger' ? 1 : 0);
  // volumes : eau dans l'ampoule (va), dans le bécher (vb), solvant dans l'ampoule (vo)
  let va = Va, vo = 0;
  if (!lourd) {
    const vide = ph === 'vider' ? seg(u, 0.12, 0.9) : (ph === 'echanger' || ph === 'recuperer' || ph === 'ranger' || fini) ? 1 : 0;
    va = ph === 'remettre' ? Va * seg(u, 0.45, 0.85) : Va * (1 - vide);
  }
  if (ph === 'ajout') vo = Vo * lisse(seg(u, 0.1, 0.9)); else if (ph === 'agiter' || ph === 'decanter' || ph === 'vider' || ph === 'echanger') vo = Vo;
  else if (ph === 'recuperer') vo = Vo * (1 - seg(u, 0.1, 0.9));
  const vb = lourd ? 0 : Va - va;
  // couches dans l'ampoule (y0 < y1)
  const yTop = niveau(va + vo, cap), yMil = lourd ? niveau(vo, cap) : niveau(va, cap);
  const cEau = lourd ? [yTop, yMil] : [yMil, YB], cOrg = lourd ? [yMil, YB] : [yTop, yMil];
  const melange = ph === 'agiter' ? cl(u * 3) * (1 - cl((u - 0.85) * 6.6)) : ph === 'decanter' ? cl(1 - u * 2.2) : 0;
  const angle = ph === 'agiter' ? 14 * Math.sin(u * Math.PI * 6) * Math.sin(u * Math.PI) : 0;
  const bouche = ph === 'agiter' || ph === 'decanter';
  // positions des récipients
  let xb = XB, xe = XERL;
  if (ph === 'echanger') { const v = lisse(u); xb = lin(XB, XPARC, v); xe = lin(XERL, XB, v); }
  else if (ph === 'recuperer') { xb = XPARC; xe = XB; }
  else if (ph === 'ranger') { const v = lisse(u); xb = lin(XPARC, XB, v); xe = lin(XB, XERL, v); }
  else if (fini) { xb = XB; xe = XERL; }
  let pose = { x: xb, y: PAILLASSE, a: 0 };
  if (ph === 'remettre') {   // bécher levé à gauche du col, incliné, puis reposé
    const H = { x: 140, y: 40 };
    if (u < 0.1) pose = { x: lin(XB, XPARC, lisse(seg(u, 0, 0.1))), y: PAILLASSE, a: 0 };
    else if (u < 0.3) { const v = lisse(seg(u, 0.1, 0.3)); pose = { x: lin(XPARC, H.x, v), y: lin(PAILLASSE, H.y, v), a: 0 }; }
    else if (u < 0.85) pose = { ...H, a: 65 * lisse(seg(u, 0.3, 0.45)) };
    else if (u < 0.95) { const v = lisse(seg(u, 0.85, 0.95)); pose = { x: lin(H.x, XPARC, v), y: lin(H.y, PAILLASSE, v), a: 65 * (1 - lisse(seg(u, 0.85, 0.89))) }; }
    else pose = { x: lin(XPARC, XB, lisse(seg(u, 0.95, 1))), y: PAILLASSE, a: 0 };
  }
  const liqB = liquideBecher(pose, vb);
  const vExt = nRec * Vo, yExt = niveauErl(vExt, Math.max(ERL.cap, p.Vtot));
  const robinet = (ph === 'vider' && u > 0.08 && u < 0.92) || (ph === 'recuperer' && u > 0.06 && u < 0.94);
  const fluxCouleur = ph === 'vider' ? EAU : SOLV;
  const verse = ph === 'remettre' && u > 0.42 && u < 0.86;
  // soluté : qui est où ?
  const apresDecant = !(ph === 'remettre' || ph === 'ajout' || ph === 'agiter' || (ph === 'decanter' && u < 0.5));
  const nEauPts = apresDecant ? R[k + 1] : R[k];                 // points dans la phase aqueuse (où qu'elle soit)
  const pts = [];
  for (let i = 0; i < NPTS; i++) {
    if (i >= R[k] || (fini && i >= R[p.n])) { pts.push({ i, xy: dansErl(i, xe, yExt) }); continue; }   // extractions précédentes
    const eau = i < nEauPts;
    if (ph === 'agiter' || (ph === 'decanter')) {
      const avant = dansCouche(i, k, 1, ...cEau), mix = dansCouche(i, k, 2, yTop, YB);
      const apres = i < R[k + 1] ? dansCouche(i, k + 1, 1, ...cEau) : dansCouche(i, k, 3, ...cOrg);
      let xy;
      if (ph === 'agiter') { const v = lisse(cl(u * 1.6)); xy = [lin(avant[0], mix[0], v) + 3 * Math.sin(t * 9 + i), lin(avant[1], mix[1], v) + 3 * Math.cos(t * 8 + i)]; }
      else { const v = lisse(cl(u * 1.4)); xy = [lin(mix[0], apres[0], v), lin(mix[1], apres[1], v)]; }
      pts.push({ i, xy, amp: true }); continue;
    }
    if (eau) {
      // rang dans la phase aqueuse : les premiers partis sont dans le bécher
      const r = (i + 0.5) / Math.max(1, nEauPts), fracBec = lourd ? 0 : (Va - va) / Va;
      if (r < fracBec) pts.push({ i, xy: dansBecher(i, pose, vb) });
      else pts.push({ i, xy: dansCouche(i, k + (apresDecant ? 1 : 0), 1, ...cEau), amp: true });
    } else {
      const r = (i - nEauPts + 0.5) / Math.max(1, R[k] - nEauPts), fracErl = ph === 'recuperer' ? seg(u, 0.1, 0.9) : (ph === 'ranger' || fini) ? 1 : 0;
      if (r < fracErl) pts.push({ i, xy: dansErl(i, xe, yExt) });
      else pts.push({ i, xy: dansCouche(i, k, 3, ...cOrg), amp: true });
    }
  }
  const tourne = `rotate(${angle.toFixed(2)} ${CX} 190)`;
  const nEau = apresDecant ? s.restes[k + 1] : s.restes[k];
  const nExt = fini ? p.n0 - s.restes[p.n] : p.n0 - s.restes[k] + (s.restes[k] - s.restes[k + 1]) * (ph === 'recuperer' ? seg(u, 0.1, 0.9) : ph === 'ranger' ? 1 : 0);
  const bec = versMonde([29, -72], pose);
  const dessinBecher = q => { const P = [[-32, 0], [-32, -76], [-36, -80], [36, -80], [32, -76], [32, 0]].map(pp => versMonde(pp, q)); return <path d={`M${P.map(pp => pp.map(v => v.toFixed(1)).join(' ')).join(' L')} Z`} fill="#ffffff" fillOpacity="0.55" stroke={VERRE} strokeWidth="2.2" strokeLinejoin="round"/>; };
  return (
    <Echelle.Provider value={E}>
      <svg viewBox="0 -30 600 500" style={{ width: '100%', maxWidth: 560, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}
        role="img" aria-label={`Ampoule à décanter : phase aqueuse et ${p.nomSolv}${lourd ? ' (le solvant, plus dense, est en bas : on le recueille directement par le robinet)' : ' (le solvant, moins dense, est en haut : on vide d’abord l’eau dans un bécher, puis on recueille la phase organique)'} ; ${p.n} extraction${p.n > 1 ? 's' : ''} successive${p.n > 1 ? 's' : ''}. Les points orange représentent le soluté E.`}>
        <defs>
          <clipPath id="ell-clip"><path d={CORPS}/></clipPath>
          <linearGradient id="ell-verre" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55"/><stop offset="0.35" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#94a3b8" stopOpacity="0.12"/></linearGradient>
        </defs>
        {/* paillasse et support */}
        <rect x="0" y={PAILLASSE} width="600" height="30" fill="#f1f5f9"/><line x1="0" x2="600" y1={PAILLASSE} y2={PAILLASSE} stroke="#cbd5e1" strokeWidth="2"/>
        <rect x="28" y={PAILLASSE - 10} width="72" height="10" rx="3" fill="#cbd5e1" stroke={VERRE}/>
        <rect x="56" y="14" width="8" height={PAILLASSE - 22} rx="3" fill="#94a3b8"/>
        <g opacity={ph === 'agiter' ? 0.25 : 1}>
          <rect x="60" y="113" width={CX - 60 - 60} height="7" rx="3" fill="#94a3b8"/>
          <ellipse cx={CX} cy="117" rx="58" ry="6" fill="none" stroke="#64748b" strokeWidth="4"/>
        </g>
        {/* écoulement par le robinet */}
        {robinet && <rect x={CX - 2.5} y={YB + 56} width="5" height={(ph === 'vider' ? PAILLASSE - 4 - Math.max(6, 70 * vb / BEC.cap) : yExt) - YB - 56} fill={fluxCouleur} stroke={ph === 'vider' ? EAUB : SOLVB} strokeWidth="0.6"/>}
        {/* versement de l'eau du bécher dans l'ampoule */}
        {verse && <path d={`M${bec[0].toFixed(1)} ${bec[1].toFixed(1)} Q ${CX + 2} ${bec[1] + 4} ${CX} ${Math.min(yTop, 74) + 2} L ${CX} ${yTop}`} fill="none" stroke={EAUB} strokeWidth="3.4"/>}
        <g transform={tourne}>
          {/* liquides */}
          <g clipPath="url(#ell-clip)">
            {va > 0.5 && <rect x={CX - 80} y={cEau[0]} width="160" height={Math.max(0, cEau[1] - cEau[0])} fill={EAU}/>}
            {vo > 0.5 && <rect x={CX - 80} y={cOrg[0]} width="160" height={Math.max(0, cOrg[1] - cOrg[0])} fill={SOLV}/>}
            {melange > 0 && <rect x={CX - 80} y={yTop} width="160" height={YB - yTop + 2} fill={MELANGE} opacity={melange}/>}
            {melange > 0.2 && Array.from({ length: 26 }, (_, j) => <circle key={j} cx={CX + (2 * h(j, 5, 1) - 1) * 50} cy={lin(yTop + 8, YB - 14, h(j, 5, 2)) + 3 * Math.sin(t * 7 + j)} r={2 + 2 * h(j, 5, 3)} fill={j % 2 ? SOLV : EAU} stroke="#fff" strokeWidth="0.8" opacity={melange}/>)}
            {melange < 0.6 && vo > 0.5 && va > 0.5 && <line x1={CX - 80} x2={CX + 80} y1={yMil} y2={yMil} stroke={GRIS} strokeWidth="1.4" opacity={1 - melange}/>}
          </g>
          {/* tige et robinet, remplis du liquide qui s'écoule */}
          <rect x={CX - 4} y={YB} width="8" height="56" fill={robinet ? fluxCouleur : '#f1f5f9'} stroke={VERRE} strokeWidth="1.6"/>
          <path d={CORPS} fill="url(#ell-verre)" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
          <rect x={CX - 16} y={YB + 12} width="32" height="10" rx="3" fill={robinet ? '#16a34a' : '#94a3b8'} stroke={VERRE} strokeWidth="1.2"/>
          {robinet && <T x={CX + 22} y={YB + 22} a="start" s={11.5} c="#15803d">ouvert</T>}
          {bouche && <rect x={CX - 13} y="28" width="26" height="18" rx="4" fill="#cbd5e1" stroke={VERRE} strokeWidth="1.6"/>}
          {pts.filter(q => q.amp).map(q => <circle key={q.i} cx={q.xy[0]} cy={q.xy[1]} r="3.4" fill={ORANGE} stroke="#fff" strokeWidth="0.8"/>)}
        </g>
        {/* bouchon posé sur la paillasse quand il est retiré */}
        {!bouche && <rect x="300" y={PAILLASSE - 14} width="26" height="14" rx="4" fill="#cbd5e1" stroke={VERRE} strokeWidth="1.6"/>}
        {/* bécher (phase aqueuse) */}
        {liqB && <path d={`M${liqB.map(pp => pp.map(v => v.toFixed(1)).join(' ')).join(' L')} Z`} fill={EAU}/>}
        {dessinBecher(pose)}
        {/* erlenmeyer « extrait » */}
        <path d={`M${xe - ERL.col} ${PAILLASSE - ERL.h} V${PAILLASSE - ERL.h + 24} L${xe - ERL.b} ${PAILLASSE} H${xe + ERL.b} L${xe + ERL.col} ${PAILLASSE - ERL.h + 24} V${PAILLASSE - ERL.h}`} fill="#fff" fillOpacity="0.6" stroke={VERRE} strokeWidth="2.4" strokeLinejoin="round"/>
        {vExt > 0.3 && <path d={`M${xe - erlDemi(yExt)} ${yExt} L${xe - ERL.b + 2} ${PAILLASSE - 2} H${xe + ERL.b - 2} L${xe + erlDemi(yExt)} ${yExt} Z`} fill={SOLV}/>}
        {pts.filter(q => !q.amp).map(q => <circle key={`e${q.i}`} cx={q.xy[0]} cy={q.xy[1]} r="3.4" fill={ORANGE} stroke="#fff" strokeWidth="0.8"/>)}
        <T x={xe} y={PAILLASSE + 22} s={12.5} c={SOLVB}>extrait</T>
        {pose.y > PAILLASSE - 1 && <T x={pose.x} y={PAILLASSE + 22} s={12.5} c={BLEU}>bécher</T>}
        {/* versement du solvant neuf */}
        {ph === 'ajout' && u < 0.9 && <g>
          <path d={`M${CX + 40} -18 L${CX + 6} 30`} stroke={SOLVB} strokeWidth="2.4" strokeDasharray="5 4"/>
          <T x={CX + 46} y={-12} a="start" s={12.5} c={SOLVB}>solvant neuf</T>
        </g>}
        {/* étiquettes des phases */}
        {melange < 0.5 && <g>
          {va > 8 && <T x={CX + demiLargeur((cEau[0] + cEau[1]) / 2) + 10} y={(cEau[0] + cEau[1]) / 2 + 5} a="start" s={13} c={BLEU}>phase aqueuse</T>}
          {vo > 8 && <T x={CX + demiLargeur((cOrg[0] + cOrg[1]) / 2) + 10} y={(cOrg[0] + cOrg[1]) / 2 + 5} a="start" s={13} c={SOLVB}>phase organique</T>}
        </g>}
        {/* légende et quantités */}
        {(() => { const LX = grand ? 346 : 402; return <g>
          <circle cx={LX + 6} cy="-6" r="3.6" fill={ORANGE}/><T x={LX + 16} y={-2} a="start" s={12.5} w={600}>soluté E</T>
          <rect x={LX} y="8" width="12" height="10" fill={EAU} stroke={EAUB}/><T x={LX + 16} y={18} a="start" s={12.5} w={600}>eau</T>
          <rect x={LX} y="26" width="12" height="10" fill={SOLV} stroke={SOLVB}/><T x={LX + 16} y={36} a="start" s={12.5} w={600}>{p.nomSolv}</T>
          {p.n > 1 && <T x={LX} y={62} a="start" s={13} c={ORANGEF}>extraction {Math.min(k + 1, p.n)} sur {p.n}</T>}
          {montre && <>
            <T x={LX} y={grand ? 94 : 86} a="start" s={12.5} c={BLEU}>dans l’eau : {nbf(nEau, nEau < 1 ? 2 : 1)} mmol</T>
            <T x={LX} y={grand ? 120 : 106} a="start" s={12.5} c={SOLVB}>extrait : {nbf(nExt, nExt < 1 ? 2 : 1)} mmol</T>
          </>}
        </g>; })()}
      </svg>
    </Echelle.Provider>);
}

const btn = (actif, c) => ({ ...stylePetitBouton(actif, c), minHeight: 40 });
export function AnimationExtraction({ p, montre = false, auto = true, titre, cap = 400, onLance }) {
  const lourd0 = p.dSolv > 1, fin = dureeTotale(p.n, lourd0), cle0 = `${p.n0}-${p.K}-${p.Vaq}-${p.Vtot}-${p.n}-${p.dSolv}`;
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
  const { k, ph } = instant(Math.min(t, fin - 1e-6), p.n, lourd0);
  const boite = useRef(null), etroit = useEtroit(boite, 480);
  return (
    <div ref={boite}>
      {titre && <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px' }}>{titre}</div>}
      <SceneExtraction t={t} p={p} montre={montre} grand={etroit} cap={cap}/>
      <div aria-live="off" style={{ margin: '6px 0 0', padding: '8px 10px', borderRadius: 8, background: '#fff7ed', border: '1.5px solid #fdba74', minHeight: 46, fontSize: etroit ? 14 : 15, lineHeight: 1.45, color: KIT.txt }}>
        {termine || ph === 'fin' ? TXT.fin(k, p.n, lourd0) : TXT[ph](k, p.n, lourd0)}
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
