import { Children, Fragment, cloneElement, isValidElement, useId, useState, useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Pic, AvecPicto } from "./Pictos";
import { chapitresDeSim, ouvrirExercicesDeSim, ouvrirFiches, chapitreDeRetour, retourAuChapitre, titreChapitre } from "./chapitres";
import { OngletFiche } from "./FicheOnglet";
import { noterFiche, EN_RECOLTE, EN_CONSULT, envoyerRecolte, estTermine, marquerTermine, noterProgres, capturerFigure, noterFigure, aFigure } from "./fiches";
import { nomsSim, useSuivi, declarerDefis, SuiviFinParcours } from "./suivi";
import { simDeLUrl } from "./slugs";
import { LectureSonoreBouton } from "./LectureSonoreBouton";
import { phrasesDeLaCarte } from "./lectureSonoreDom";
import { lectureActivee } from "./lectureSonore";
import { enregistrer, noterModification, surChangementServeur } from "./etatsParcours";
import { useSession, estProf } from "./serveur";

// ============================================================
//  UTILITAIRES PARTAGÉS
// ============================================================

export function Field({ label, value, onChange, step = 0.01, min = 0, width = 90, type = "number" }) {
  const id = useId();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <label htmlFor={id} style={{ fontSize: 13, color: "#334155" }}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        step={type === "number" ? step : undefined}
        min={type === "number" ? min : undefined}
        onChange={e => onChange(type === "number" ? (parseFloat(e.target.value) || 0) : e.target.value)}
        style={{ width, padding: "5px 8px", borderRadius: 6, border: "1px solid #dbeafc", fontSize: 14 }}
      />
    </div>
  );
}

export function CoeffInput({ value, onChange, label = "Coefficient stœchiométrique" }) {
  return (
    <input type="number" value={value} min="1" step="1" aria-label={label}
      onChange={e => onChange(Math.max(1, parseInt(e.target.value) || 1))}
      style={{ width: 38, padding: "4px 2px", textAlign: "center", borderRadius: 6, border: "1px solid #dbeafc", fontSize: 13 }} />
  );
}

export function TabBtn({ active, color, onClick, children }) {
  return (
    <button onClick={onClick} style={{
      padding: "8px 14px", borderRadius: 10,
      border: `2px solid ${active ? color : "#dde"}`,
      background: active ? color : "#f8f9ff",
      color: active ? "#fff" : "#445",
      cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "all 0.2s"
    }}>{children}</button>
  );
}

export const cardStyle = {
  background: "#fff", border: "1px solid #eef5ff",
  borderRadius: 10, padding: '14px clamp(9px, 2.6vw, 14px)', boxSizing: "border-box",
  textAlign: "left"   // le gabarit Vite (App.css) centre tout le texte du site par défaut
};


// ============================================================
//  OUTILS PARTAGÉS : nombres et petit graphique SVG
//  (pages Energy@School)
// ============================================================

export const fmt = (x, d = 2) => (isFinite(x)
  ? x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—');
export function sci(x, sig = 3) {
  if (!isFinite(x)) return '—';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e < -2 || e > 5) {
    const exp = String(e).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]);
    return `${(x / 10 ** e).toFixed(sig - 1).replace('.', ',')} × 10${exp}`;
  }
  return fmt(x, Math.max(0, Math.min(4, sig - 1 - e)));
}
// Lit un nombre saisi : « 1,26 », « 1,26e-3 », « 1,26×10⁻³ », « 1,26x10^-3 »
// Normalise la saisie : espaces, signe moins, exposants en chiffres, « · » ou « . » (après une virgule) pris pour le signe ×
const normaliserSaisie = s => String(s ?? '').replace(/\s/g, '').replace(/[−–]/g, '-')
  .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + m.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/g, ch => (ch === '⁻' ? '-' : String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)))))
  .replace(/[·⋅∙•]10/g, '×10').replace(/^([^.]*,[^.]*)\.10/, '$1×10').replace(/^(\d*\.\d+)\.10/, '$1×10');
// Une puissance de 10 seule (« 10^-10 », « 10⁻¹⁰ ») est lue comme 1e-10, pas comme 10.
const enNotationE = t => t.replace(',', '.').replace(/^([+-]?)10\^(-?\d+)$/, '$11e$2').replace(/(?:×|x|\*)10\^?(-?\d+)/i, 'e$1');
export const lireNombre = s => parseFloat(enNotationE(normaliserSaisie(s)));
export const proche = (a, b, tol) => Math.abs(a - b) <= Math.abs(b) * tol;
// Réponse numérique acceptée : proche de la valeur attendue (tolérance relative) OU correctement arrondie à son propre nombre de chiffres significatifs (au moins 2 : la valeur saisie est à une demi-unité de son dernier chiffre de la valeur exacte).
// Ainsi un élève qui arrondit proprement n'est jamais compté faux à cause d'une tolérance trop serrée (ni pénalisé en étoiles).
export const accepte = (x, rep, vrai, tol) => {
  if (vrai == null || !isFinite(x)) return false;
  if (proche(x, vrai, tol)) return true;
  const n = nbCS(rep);
  if (!(tol >= 0.005) || n < 2 || vrai === 0 || !isFinite(vrai)) return false;
  const u = Math.pow(10, Math.floor(Math.log10(Math.abs(vrai))) - n + 1);
  return Math.abs(x - vrai) <= u * 0.5001;
};
// Vrai si la valeur saisie a été arrondie (elle diffère de la valeur exacte) : un résultat exact comme « 80 » pour 80 mA n'appelle aucun conseil sur les chiffres significatifs.
export const arrondiPerdu = (rep, vrai) => { const x = lireNombre(rep); return !(isFinite(x) && isFinite(vrai)) || Math.abs(x - vrai) > 1e-9 * Math.max(Math.abs(vrai), 1e-300); };
// Nombre de chiffres significatifs d'une valeur saisie (« 1,26e-3 » → 3 ; « 0,00126 » → 3 ; « 1850 » → 3)
export const nbCS = s => {
  const t = enNotationE(normaliserSaisie(s));
  const m = t.match(/^[+-]?(\d*\.?\d*)(?:e[+-]?\d+)?(?![\d.])/i);   // une unité tapée après le nombre est ignorée
  if (!m) return 0;
  let d = m[1];
  const aPoint = d.includes('.');
  d = d.replace('.', '').replace(/^0+/, '');
  if (!aPoint) d = d.replace(/0+$/, '');
  return d.length;
};

// Nombre maximal de chiffres significatifs : les zéros en fin d'entier sont ambigus (« 50 » peut en avoir 2), on les compte au bénéfice de l'élève.
export const nbCSMax = s => { const t = normaliserSaisie(s).trim(); return /^[+-]?[1-9]\d*(?![\d.,eE×*^])/.test(t) ? t.match(/\d+/)[0].length : nbCS(s); };

// ════════════════ PETIT GRAPHIQUE SVG ════════════════
function pasJoli(max) {
  const brut = max / 5, p = 10 ** Math.floor(Math.log10(brut || 1));
  const n = brut / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}
export function Graphe({ xMax, yMax, xLabel, yLabel, courbes = [], points = [], zones = [], barres = null, yMax2 = null }) {
  const W = 340, H = 290, g = 58, d = 12, h = 12, b = 52;
  const X = x => g + (x / xMax) * (W - g - d);
  const Y = y => H - b - (y / yMax) * (H - h - b);
  const px = pasJoli(xMax), py = pasJoli(yMax);
  const ticksX = barres ? [] : Array.from({ length: Math.floor(xMax / px) + 1 }, (_, i) => i * px);
  const ticksY = Array.from({ length: Math.floor(yMax / py) + 1 }, (_, i) => i * py);
  const dec = v => (v < 1 && v > 0 ? (v < 0.01 ? 3 : 2) : v < 10 && v % 1 ? 1 : 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block',
      background: 'white', borderRadius: 8, border: `1px solid ${'#cbd5e1'}` }}>
      {zones.map((z, i) => (
        <g key={i}>
          <rect x={X(z.x0)} y={h} width={X(z.x1) - X(z.x0)} height={H - h - b} fill={z.color} opacity="0.12"/>
          <text x={(X(z.x0) + X(z.x1)) / 2} y={H - b - 6} fontSize="13" fill={z.color} textAnchor="middle" fontWeight="700">{z.label}</text>
        </g>
      ))}
      {ticksY.map(t => (
        <g key={`y${t}`}>
          <line x1={g} y1={Y(t)} x2={W - d} y2={Y(t)} stroke="#e2e8f0"/>
          <text x={g - 5} y={Y(t) + 4} fontSize="13" fill={'#334155'} textAnchor="end">{fmt(t, dec(py))}</text>
        </g>
      ))}
      {ticksX.map(t => (
        <text key={`x${t}`} x={X(t)} y={H - b + 17} fontSize="13" fill={'#334155'} textAnchor="middle">{fmt(t, dec(px))}</text>
      ))}
      <line x1={g} y1={H - b} x2={W - d} y2={H - b} stroke={'#0f172a'} strokeWidth="1.2"/>
      <line x1={g} y1={h} x2={g} y2={H - b} stroke={'#0f172a'} strokeWidth="1.2"/>
      <text x={(g + W - d) / 2} y={H - 10} fontSize="15" fill={'#0f172a'} textAnchor="middle" fontWeight="700">{xLabel}</text>
      <text x={15} y={(h + H - b) / 2} fontSize="15" fill={'#0f172a'} textAnchor="middle" fontWeight="700"
        transform={`rotate(-90 15 ${(h + H - b) / 2})`}>{yLabel}</text>
      {barres && barres.map((br, i) => {
        const bw = (W - g - d) / barres.length;
        const x0 = g + i * bw + bw * 0.18;
        return (
          <g key={`${i}-${br.label}`}>
            <rect x={x0} y={Y(br.val)} width={bw * 0.64} height={H - b - Y(br.val)}
              fill={br.color} opacity={br.fort ? 1 : 0.45} stroke={br.fort ? '#0f172a' : 'none'} strokeWidth="1.5"/>
            <text x={x0 + bw * 0.32} y={H - b + 17} fontSize="12" fill={'#334155'} textAnchor="middle">{br.label}</text>
          </g>
        );
      })}
      {courbes.map((c, i) => (
        <polyline key={i} points={c.pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}
          fill="none" stroke={c.color} strokeWidth={c.width || 2.5} strokeDasharray={c.dash || 'none'}/>
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={p.r || 5} fill={p.fill || p.color} stroke={p.color} strokeWidth="1.5"/>
      ))}
      <g>
        {courbes.filter(c => c.label).map((c, i) => (
          <g key={c.label} transform={`translate(${W - d - 168}, ${h + 12 + i * 19})`}>
            <line x1="0" y1="-4" x2="18" y2="-4" stroke={c.color} strokeWidth="2.5" strokeDasharray={c.dash || 'none'}/>
            <text x="23" y="0" fontSize="13.5" fill={'#0f172a'}>{c.label}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}


// ============================================================
//  PARCOURS GUIDÉ (pages Energy@School)
//  etapes : [{ titre, texte, tache }]
//  tache : null
//        | { type: 'action', ok, label?, faire?, attente?, consigne?, bloque? }
//        | { type: 'qcm', q, options, bonne, expl? }
//        | { type: 'num', q, unite, vrai, tol, pieges?, aide?, expl?, bloque?, calcul? }
//          calcul : liste d'étapes intermédiaires (texte ou JSX), ou fonction () => liste (à préférer : évaluée seulement à l'affichage) montrées « pas à pas » après une réponse fausse, avant la valeur attendue
//          pieges : [[valeur d'une erreur classique, message ciblé], …] — le message s'affiche si la réponse de l'élève est proche de cette valeur
//  etat = { etape, reps, verifs } est conservé par la page (setEtat).
// ============================================================

export const ORANGE_GUIDE = '#f5a31a';

export function Cadre({ actif, x, y, w, h }) {
  if (!actif) return null;
  return (
    <rect x={x} y={y} width={w} height={h} rx="10" fill="none" stroke={ORANGE_GUIDE} strokeWidth="4" strokeDasharray="8 4" pointerEvents="none">
      <animate attributeName="stroke-opacity" values="1;0.35;1" dur="1.4s" repeatCount="indefinite"/>
    </rect>
  );
}

// ── Indices dans les textes affichés : « n_versé,e », « V_B,e », « x_max » s'affichent avec un vrai indice ──
// Les identifiants de code (deux tirets bas d'affilée dans un même mot, comme Qv_pompe_MIN) restent tels quels.
const RE_INDICE = /_([A-Za-zÀ-ÿ0-9−]+(?:,[A-Za-zÀ-ÿ]+)?)/g;
// Notation vectorielle dans les textes : « vec(F) » s'affiche F avec une flèche au-dessus (MathML), « W(vec(P)) » pour W(P⃗).
const RE_VEC = /vec\(([A-Za-zΔ]{1,2}(?:_[A-Za-z0-9]+)?)\)/g;
export const Vec = ({ n }) => { const [b, i] = String(n).split('_'); return <math style={{ fontSize: '1.05em' }}><mover>{i ? <msub><mi>{b}</mi><mi>{i}</mi></msub> : <mi>{b}</mi>}<mo stretchy="false">→</mo></mover></math>; };
// Fractions et puissances de 10 dans les textes : « frac(haut|bas) » s'affiche avec une vraie barre de fraction (MathML), « 10^(pH − pK_A) » avec un vrai exposant.
// Les indices « pK_A » y sont aussi transformés. Les textes de part et d'autre restent du texte normal.
// Position du « | » qui sépare le haut et le bas d'une fraction « frac(haut|bas) ». Les valeurs absolues |x| (barres appariées) ne séparent pas.
function coupeFrac(dedans) {
  let d = 0, ouvert = false;
  for (let i = 0; i < dedans.length; i++) {
    const c = dedans[i];
    if (c === '(') d++; else if (c === ')') d--;
    else if (c === '|' && d === 0) {
      if (ouvert) { ouvert = false; continue; }
      const av = i === 0 ? ' ' : dedans[i - 1], ap = dedans[i + 1];
      if ((i === 0 || /[\s(×·+−\-/=]/.test(av)) && ap && ap !== ' ' && dedans.indexOf('|', i + 1) > 0) { ouvert = true; continue; }
      return i;
    }
  }
  return -1;
}
function fermante(t, i) { let d = 0; for (let k = i; k < t.length; k++) { if (t[k] === '(') d++; else if (t[k] === ')' && --d === 0) return k; } return -1; }
const SUP_CHIFFRES = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−' };
// Exposant écrit en caractères ², ³… juste après une fraction (éventuellement entre parenthèses) : renvoie { exp, fin, paren } ou null
function exposantApres(t, f, avant) {
  const paren = avant === '(' && t[f + 1] === ')';
  let i = f + 1 + (paren ? 1 : 0), exp = '';
  while (i < t.length && SUP_CHIFFRES[t[i]]) { exp += SUP_CHIFFRES[t[i]]; i++; }
  return exp ? { exp, fin: i, paren } : (paren ? null : null);
}
function mathTexte(t, cle = 'm') {
  const out = []; let dernier = 0, k = 0, m; const re = /frac\(|10\^\(|(?<![A-Za-z])e\^\(|sqrt\(|vec\(([A-Za-zΔ]{1,2}(?:_[A-Za-z0-9]+)?)\)|([A-Za-zΔΦΩθλμπρσφωαβγδεηΣ]+)_([A-Za-zÀ-ÿ0-9−½]+)|(?<![A-Za-z])bar\(([^()]*)\)/g;
  const txt = (x) => { if (x) out.push(<mtext key={`${cle}t${k++}`}>{x.replace(/ /g, '\u00a0')}</mtext>); };
  while ((m = re.exec(t))) {
    if (m[0] === 'frac(') {
      const f = fermante(t, m.index + 4); if (f < 0) continue;
      const dedans = t.slice(m.index + 5, f); const coupe = coupeFrac(dedans);
      if (coupe < 0) continue;
      const fr = <mfrac key={`${cle}f${k++}`}><mrow>{mathTexte(dedans.slice(0, coupe), `${cle}n${k}`)}</mrow><mrow>{mathTexte(dedans.slice(coupe + 1), `${cle}d${k}`)}</mrow></mfrac>;
      const ex = exposantApres(t, f, t[m.index - 1]);
      if (ex) {
        txt(t.slice(dernier, ex.paren ? m.index - 1 : m.index));
        out.push(<msup key={`${cle}x${k++}`}><mrow><mo>(</mo>{fr}<mo>)</mo></mrow><mn>{ex.exp}</mn></msup>);
        dernier = ex.fin;
      } else {
        txt(t.slice(dernier, m.index));
        out.push(fr);
        dernier = f + 1;
      }
      re.lastIndex = dernier;
    } else if (m[0] === 'sqrt(') {
      const f = fermante(t, m.index + 4); if (f < 0) continue;
      txt(t.slice(dernier, m.index));
      out.push(<msqrt key={`${cle}q${k++}`}><mrow>{mathTexte(t.slice(m.index + 5, f), `${cle}r${k}`)}</mrow></msqrt>);
      dernier = f + 1; re.lastIndex = dernier;
    } else if (m[0] === '10^(' || m[0] === 'e^(') {
      const dec = m[0] === 'e^(' ? 2 : 3, f = fermante(t, m.index + dec); if (f < 0) continue;
      txt(t.slice(dernier, m.index));
      out.push(<msup key={`${cle}p${k++}`}>{m[0] === 'e^(' ? <mi>e</mi> : <mn>10</mn>}<mrow>{mathTexte(t.slice(m.index + dec + 1, f), `${cle}e${k}`)}</mrow></msup>);
      dernier = f + 1; re.lastIndex = dernier;
    } else if (m[0].startsWith('bar(')) {
      txt(t.slice(dernier, m.index));
      out.push(<mi key={`${cle}b${k++}`} mathvariant="normal" style={{ textDecoration: 'overline', textDecorationThickness: '1.5px' }}>{m[4]}</mi>); dernier = m.index + m[0].length;
    } else if (m[0].startsWith('vec(')) {
      txt(t.slice(dernier, m.index));
      { const [b, i] = m[1].split('_'); out.push(<mover key={`${cle}v${k++}`}>{i ? <msub><mi>{b}</mi><mi>{i}</mi></msub> : <mi>{b}</mi>}<mo stretchy="false">→</mo></mover>); } dernier = m.index + m[0].length;
    } else {
      txt(t.slice(dernier, m.index));
      out.push(<msub key={`${cle}s${k++}`}><mi>{m[2]}</mi><mi>{m[3]}</mi></msub>); dernier = m.index + m[0].length;
    }
  }
  txt(t.slice(dernier));
  return out;
}
const RE_MATHS = /frac\(|10\^\(|(?<![A-Za-z])e\^\(|sqrt\(/;
function avecMaths(t) {
  const out = []; let reste = t, k = 0;
  while (reste) {
    const m = RE_MATHS.exec(reste); if (!m) { out.push(<span key={`r${k++}`}>{avecIndices(reste)}</span>); break; }
    const ouvre = m.index + (m[0] === '10^(' ? 3 : m[0] === 'e^(' ? 2 : 4), f = fermante(reste, ouvre);
    // Parenthèse jamais fermée (ex. « frac(IT| » coupé par un autre morceau) : on affiche le texte tel quel, sans reboucler sur lui-même (page plantée, signalement n°215).
    if (f < 0) {
      if (m.index > 0) out.push(<span key={`r${k++}`}>{avecIndices(reste.slice(0, m.index))}</span>);
      out.push(<span key={`r${k++}`}>{m[0]}</span>);
      reste = reste.slice(m.index + m[0].length); continue;
    }
    const exF = m[0] === 'frac(' ? exposantApres(reste, f, reste[m.index - 1]) : null;
    const debutTexte = exF && exF.paren ? m.index - 1 : m.index;
    if (debutTexte > 0) out.push(<span key={`r${k++}`}>{avecIndices(reste.slice(0, debutTexte))}</span>);
    if (m[0] === 'frac(') {
      const dedans = reste.slice(ouvre + 1, f); const coupe = coupeFrac(dedans);
      const fr = <mfrac><mrow>{mathTexte(dedans.slice(0, coupe))}</mrow><mrow>{mathTexte(dedans.slice(coupe + 1))}</mrow></mfrac>;
      out.push(<math key={`f${k++}`} style={{ fontSize: '1.05em', whiteSpace: 'nowrap', mathStyle: 'normal' }}>{exF ? <msup><mrow><mo>(</mo>{fr}<mo>)</mo></mrow><mn>{exF.exp}</mn></msup> : fr}</math>);
      if (exF) { reste = reste.slice(exF.fin); continue; }
    } else {
      { const expo = reste.slice(m.index, f + 1); out.push(<math key={`p${k++}`} style={{ fontSize: /_/.test(expo) ? '1.25em' : '1.05em', whiteSpace: 'nowrap' }}>{mathTexte(expo)}</math>); }
    }
    reste = reste.slice(f + 1);
  }
  return <>{out}</>;
}
export function avecIndices(t) {
  if (typeof t === 'string' && RE_MATHS.test(t)) return avecMaths(t);
  // Distance algébrique : bar(OA′) = une seule barre au-dessus de tout le groupe de lettres
  if (typeof t === 'string' && t.includes('bar(') && /(?<![A-Za-z])bar\([^()]*\)/.test(t)) {
    const morceaux = t.split(/((?<![A-Za-z])bar\([^()]*\))/);
    return <>{morceaux.map((x, i) => { const b = /^bar\(([^()]*)\)$/.exec(x); return b ? <span key={i} style={{ textDecoration: 'overline', textDecorationThickness: '1.5px', whiteSpace: 'nowrap' }}>{b[1]}</span> : <span key={i}>{avecIndices(x)}</span>; })}</>;
  }
  if (typeof t === 'string' && t.includes('vec(') && (RE_VEC.lastIndex = 0, RE_VEC.test(t))) {
    const out = []; let dernier = 0, m; RE_VEC.lastIndex = 0;
    while ((m = RE_VEC.exec(t))) {
      if (m.index > dernier) out.push(<span key={`t${m.index}`}>{avecIndices(t.slice(dernier, m.index))}</span>);
      out.push(<Vec key={`v${m.index}`} n={m[1]}/>); dernier = m.index + m[0].length;
    }
    if (dernier < t.length) out.push(<span key="fin">{avecIndices(t.slice(dernier))}</span>);
    return <>{out}</>;
  }
  if (typeof t !== 'string' || !t.includes('_')) return t;
  const morceaux = [];
  t.split(/(\s+)/).forEach((mot, k) => {
    if (!mot.includes('_') || /[A-Za-z0-9]_[A-Za-z0-9]+_[A-Za-z0-9]/.test(mot)) { morceaux.push(mot); return; }
    let dernier = 0, m;
    RE_INDICE.lastIndex = 0;
    while ((m = RE_INDICE.exec(mot))) {
      if (m.index > dernier) morceaux.push(mot.slice(dernier, m.index));
      morceaux.push(<sub key={`${k}-${m.index}`}>{m[1]}</sub>);
      dernier = m.index + m[0].length;
    }
    if (dernier < mot.length) morceaux.push(mot.slice(dernier));
  });
  return <>{morceaux}</>;
}

// Applique avecIndices à tous les textes d'un bloc JSX (éléments HTML et fragments seulement).
export function indicesProfond(n) {
  if (typeof n === 'string') return avecIndices(n);
  if (Array.isArray(n)) return Children.map(n, indicesProfond);
  if (isValidElement(n) && (typeof n.type === 'string' || n.type === Fragment) && n.props.children != null)
    return cloneElement(n, undefined, ...Children.toArray(n.props.children).map(indicesProfond));
  return n;
}

// Bouton « 💡 Indice » d'une question de défi, présenté comme dans les parcours guidés.
// Retour diagnostique d'une réponse numérique de défi (relecture de déc. 2026) : jamais un « faux » sans explication.
// pieges : [[valeur, message, tolérance relative facultative], …] (erreurs classiques propres à la question).
export function diagnostiquer(rep, vrai, { pieges = [], tol = 0.02 } = {}) {
  const brut = String(rep ?? '').trim();
  if (!brut) return 'Pas de réponse : saisissez un nombre.';
  const x = lireNombre(brut);
  if (!isFinite(x)) return 'Ce n’est pas un nombre : écrivez par exemple 2,5 ou 2,5e-3 (sans unité).';
  if (!isFinite(vrai)) return 'Réponse non attendue.';
  for (const [v, m, t] of pieges) if (isFinite(v) && Math.abs(x - v) <= Math.max(Math.abs(v) * (t ?? Math.max(tol, 0.02)), 1e-12)) return m;
  if (vrai !== 0 && x !== 0 && Math.sign(x) !== Math.sign(vrai) && Math.abs(Math.abs(x) - Math.abs(vrai)) <= Math.abs(vrai) * Math.max(tol, 0.05)) return 'La valeur est juste, mais le signe est inversé : revoyez l’ordre de la soustraction.';
  if (vrai !== 0 && x !== 0) {
    const r = Math.abs(x / vrai);
    for (const k of [1000, 100, 10, 60, 3600]) {
      if (Math.abs(r / k - 1) < 0.06) return `Votre résultat est environ ${k} fois trop grand : vérifiez les conversions d’unités.`;
      if (Math.abs(r * k - 1) < 0.06) return `Votre résultat est environ ${k} fois trop petit : vérifiez les conversions d’unités.`;
    }
  }
  if (vrai !== 0 && (Math.abs(x / vrai) > 3 || Math.abs(x / vrai) < 1 / 3)) return `${Math.abs(x) > Math.abs(vrai) ? 'Beaucoup trop grand' : 'Beaucoup trop petit'} : vérifiez les unités, les puissances de 10 et la formule utilisée.`;
  const e = vrai !== 0 ? Math.round(Math.abs(x - vrai) / Math.abs(vrai) * 100) : null;
  return `${x > vrai ? 'Trop grand' : 'Trop petit'}${e != null && e > 0 ? ` (écart d’environ ${e} %)` : ''} : refaites le calcul avec les données de l’énoncé.`;
}
// Bouton « Voir la correction » (affiché seulement après une réponse fausse) ; children = démarche avec les valeurs de l'élève.
export function VoirCorrection({ children, visible = true }) {
  const [ouvert, setOuvert] = useState(false);
  if (!visible) return null;
  return ouvert ? (
    <div style={{ fontSize: 13.5, color: KIT.txt, background: '#fffbeb', border: '1.5px solid #f59e0b', borderRadius: 6, padding: '6px 8px', marginTop: 6, lineHeight: 1.55 }}>
      <button onClick={() => setOuvert(false)} style={{ float: 'right', fontSize: 12, border: 'none', background: 'none', color: '#92400e', cursor: 'pointer', fontWeight: 700 }}>Masquer</button>
      {indicesProfond(children)}</div>
  ) : (
    <button onClick={() => setOuvert(true)} style={{ fontSize: 13, padding: '4px 10px', borderRadius: 8, cursor: 'pointer', fontWeight: 700, marginTop: 6,
      border: '1.5px solid #f59e0b', background: '#fffbeb', color: '#92400e' }}>Voir la correction</button>
  );
}
// À placer sous la question : <IndiceDefi cache={ok}>formule, conversion, démarche (jamais le résultat)</IndiceDefi>
// Il reste visible avant et après « Vérifier » tant que la réponse n'est pas juste (cache = réponse juste).
export function IndiceDefi({ children, cache = false }) {
  const [ouvert, setOuvert] = useState(false);
  if (cache) return null;
  return ouvert ? (
    <div style={{ fontSize: 13.5, color: KIT.txt, background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 6, padding: '6px 8px', marginTop: 4 }}><Pic n="bulb"/>{indicesProfond(children)}</div>
  ) : (
    <button onClick={() => setOuvert(true)} style={{ fontSize: 13, padding: '4px 10px', borderRadius: 8, cursor: 'pointer', fontWeight: 700, marginTop: 4,
      border: '1.5px solid #fcd34d', background: '#fffbeb', color: '#92400e' }}><Pic n="bulb"/>Indice</button>
  );
}

// « voir la solution » d'un défi : lien discret à côté de « Vérifier » (masqué dès que la réponse est juste ou que la solution est ouverte),
// puis encadré avec le corrigé chiffré du tirage en cours. À brancher sur noterVue (useCompteurDefi) ou suivi.vue() pour compter les corrections vues.
export const attrTest = v => (typeof window !== 'undefined' && window.__PARCOURS_TEST__ ? v : undefined);
export function VoirSolution({ visible, onClick }) {
  if (!visible) return null;
  return <button onClick={onClick} style={{ background: 'none', border: 'none', color: KIT.txt2, textDecoration: 'underline', cursor: 'pointer', padding: '8px 4px', fontSize: 13 }}>voir la solution</button>;
}
export function BoiteSolution({ children }) {
  return <div role="region" aria-label="Solution du défi" style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt, background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 6, padding: '6px 8px', lineHeight: 1.55 }}>{children}</div>;
}

// Ordre d'affichage des choix d'un QCM : mélangé, mais stable pour une étape donnée.
// Les auteurs écrivent la bonne réponse en premier ; sans mélange, elle serait toujours en tête.
function ordreOptions(n, graine) {
  let x = (graine + 1) * 2654435761 % 4294967296;
  const alea = () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; };
  const ordre = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; }
  return ordre;
}
// rang / total (facultatifs) : numéro de ce parcours et nombre de parcours de la simulation ; ils servent à savoir si l'élève a fini TOUS les parcours.
export function CarteParcours({ etapes, etat, setEtat, fin, rang, total }) {
  const { etape, reps, verifs } = etat;
  // Compteur de clics sur « Vérifier » : il refait apparaître le verdict à chaque clic pour que le lecteur d'écran l'annonce à chaque fois
  const [ticVerif, setTicVerif] = useState(0);
  const carteRef = useRef(null);          // la lecture sonore lit les blocs marqués data-lecture de cette carte
  // Fabrication des enregistrements de la lecture sonore (build avec VITE_CRAWL uniquement, jamais sur le site publié) : parcourt les étapes sans répondre
  useEffect(() => {
    if (!import.meta.env.VITE_CRAWL) return;
    window.__crawl = { n: etapes.length, rang, total, aller: k => setEtat(e => ({ ...e, etape: k })), phrases: () => phrasesDeLaCarte(carteRef.current).phrases.map(p => ({ texte: p.texte, parle: p.parle, h: p.h })) };
  });
  const et = etapes[Math.min(etape, etapes.length - 1)];
  const tache = et.tache;
  // Choix libre de l'étape : compte professeur, ou élève (et visiteur) qui a déjà terminé ce parcours.
  // Un saut vers l'avant est mémorisé (« saute ») jusqu'à « revenir au début » : il ne donne ni étoiles ni parcours terminé.
  const prof = estProf(useSession());
  const choixLibre = !EN_RECOLTE && (prof || !!etat.fini);
  const TXT = '#0f172a', TXT2 = '#334155', BORDER = '#cbd5e1';
  const btn = (actif, c = '#0284c7') => ({ padding: '7px 14px', borderRadius: 8, cursor: 'pointer',
    fontWeight: 700, fontSize: 14, border: `1.5px solid ${actif ? c : BORDER}`,
    background: actif ? c : 'white', color: actif ? 'white' : TXT2 });
  const maj = f => setEtat(e => ({ ...e, ...f(e) }));
  const setRep = v => maj(e => ({ reps: { ...e.reps, [etape]: v }, verifs: { ...e.verifs, [etape]: false } }));
  // Une erreur = une réponse fausse validée (une seule fois par réponse : cliquer de nouveau sans changer la réponse ne compte pas) ; l'indice est gratuit.
  const verifier = () => {
    setTicVerif(t => t + 1);
    const fausse = !!tache && tache.type !== 'action' && !(etat.verifs && etat.verifs[etape]) && !(etat.reussies && etat.reussies[etape]) && !(() => {
      if (tache.type === 'qcm') return reps[etape] === tache.bonne;
      const x = lireNombre(reps[etape]); return accepte(x, reps[etape], tache.vrai, tache.tol);
    })();
    maj(e => ({ verifs: { ...e.verifs, [etape]: true }, ...(fausse ? { erreurs: (e.erreurs || 0) + 1 } : {}) }));
    // Une étape numérique peut demander à garder la valeur trouvée par l'élève (par exemple un volume lu)
    if (tache && tache.type === 'num' && tache.surReussite) {
      const x = lireNombre(reps[etape]);
      if (accepte(x, reps[etape], tache.vrai, tache.tol)) tache.surReussite(x);
    }
  };
  const juste = (() => {
    if (!tache) return true;
    if (tache.type === 'action') return !!tache.ok;
    if (tache.type === 'qcm') return reps[etape] === tache.bonne;
    const x = lireNombre(reps[etape]);
    return accepte(x, reps[etape], tache.vrai, tache.tol);
  })();
  const verifie = !!verifs[etape];
  const reussieMaintenant = tache && tache.type === 'action' ? !!tache.ok : verifie && juste;
  const dejaReussie = !!(etat.reussies && etat.reussies[etape]);
  const reussie = reussieMaintenant || dejaReussie;
  const vuRep = !!reps[`vu${etape}`];
  // window.__PARCOURS_TEST__ : utilisé seulement par scripts/controle-parcours.cjs pour passer les étapes manuelles
  const peutSuivre = !tache || reussie || vuRep || (typeof window !== 'undefined' && !!window.__PARCOURS_TEST__);
  // Une étape réussie le reste, même si la page est rechargée et qu'une mesure a disparu
  useEffect(() => {
    if (reussieMaintenant && !dejaReussie) setEtat(e => ({ ...e, reussies: { ...(e.reussies || {}), [etape]: true },
      // Carnet de valeurs : le résultat d'une étape numérique réussie est gardé pour être rappelé aux étapes suivantes (tache.carnet === false pour ne pas le garder)
      ...(tache && tache.type === 'num' && tache.carnet !== false && tache.vrai != null && isFinite(tache.vrai)
        ? { carnet: { ...(e.carnet || {}), [etape]: { n: String(tache.carnet || (typeof tache.q === 'string' && tache.q.length <= 42 ? tache.q.replace(/, en [^,]*$/, '') : et.titre)).replace(/^[★\s]+/, ''), v: `${tache.affiche ? tache.affiche(tache.vrai) : sci(tache.vrai)} ${tache.unite || ''}`.trim() } } } : {}) }));
  }, [reussieMaintenant, dejaReussie, etape, setEtat]);
  const valeursGardees = Object.entries(etat.carnet || {}).filter(([k]) => +k < etape).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
  // Arrivé à la dernière étape (le bilan) : le parcours est terminé ; la simulation s'ouvrira désormais sur l'exploration libre
  const derniere = etape >= etapes.length - 1;
  useEffect(() => { if (derniere && !etat.fini && !etat.saute) setEtat(e => (e.fini ? e : { ...e, fini: true })); }, [derniere, etat.fini, etat.saute, setEtat]);
  // Étoiles du parcours guidé : 3 sans erreur, 2 pour 1 à 3 erreurs, 1 pour 4 erreurs ou plus. Le parcours est suivi comme un défi (clé « <sim>:defi.parcours »)
  // pour que les étoiles arrivent au classement et à « Mon compte » ; les « essais » enregistrés (1, 2 ou 3) donnent ces étoiles avec la règle des exercices.
  const simParcours = simDeLUrl();
  const cleParcours = `${simParcours}:defi.parcours`;
  const [parcoursOk, setParcoursOk] = useState(false);
  const suiviParcours = useSuivi(cleParcours, parcoursOk);
  // Les étoiles se gagnent en ARRIVANT au bilan pendant cette visite : rouvrir un parcours laissé au bilan n'en donne pas
  const ouvertAuBilan = useRef(derniere);
  useEffect(() => { if (!derniere) ouvertAuBilan.current = false; }, [derniere]);
  useEffect(() => {
    if (simParcours) declarerDefis(simParcours, [['parcours', 'Parcours guidé']]);
    if (!derniere || ouvertAuBilan.current || parcoursOk || etat.etoilesDonnees || etat.saute || EN_RECOLTE || EN_CONSULT || !simParcours) return;
    const err = etat.erreurs || 0, essais = err === 0 ? 1 : err <= 3 ? 2 : 3;
    for (let i = 0; i < essais; i++) suiviParcours.essai();
    setParcoursOk(true);
    setEtat(e => ({ ...e, etoilesDonnees: true }));
  }, [derniere, parcoursOk, etat.etoilesDonnees, etat.erreurs, simParcours]);   // eslint-disable-line react-hooks/exhaustive-deps
  // Parcours terminé : la simulation entre dans « Mes fiches » (cartes « À retenir » de toutes ses étapes) ; son schéma principal est gardé pour la fiche
  useEffect(() => { if (!etat.saute) noterProgres(simDeLUrl(), etape, etapes.length); }, [etape, etapes.length, etat.saute]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!etat.fini) return undefined;
    const sim = simDeLUrl();
    marquerTermine(sim);
    if (EN_RECOLTE || aFigure(sim)) return undefined;
    const t = setTimeout(async () => { const img = await capturerFigure(); if (img) noterFigure(sim, img); }, 1500);
    return () => clearTimeout(t);
  }, [etat.fini]);   // eslint-disable-line react-hooks/exhaustive-deps
  // Message de reprise, affiché une seule fois quand on retrouve un parcours commencé
  const [reprise] = useState(() => etape > 0);
  // Étapes du calcul pas à pas : liste, ou fonction qui renvoie la liste (évaluée seulement à l'affichage ; une erreur de calcul masque simplement les étapes)
  const lignesCalcul = (() => {
    if (!tache || tache.type !== 'num' || !tache.calcul) return null;
    try { const l = typeof tache.calcul === 'function' ? tache.calcul() : tache.calcul; return Array.isArray(l) && l.length ? l : null; } catch { return null; }
  })();
  const piege = () => {
    const x = lireNombre(reps[etape]);
    if (!isFinite(x)) return 'Entrez une valeur numérique (virgule ou point).';
    // Tolérance de reconnaissance d'un piège (relative) : au moins 4 % pour une tâche ordinaire ; pour une tâche très précise (tol < 0,5 %, lecture d'un indice par exemple), on reste proche de tol ; un piège peut imposer sa propre tolérance en 3e élément
    const seuil = tache.tol < 0.005 ? Math.max(tache.tol * 2, 0.0003) : Math.max(tache.tol, 0.04);
    const pg = (tache.pieges || []).find(([v, , t]) => proche(x, v, t ?? seuil));
    if (pg) return pg[1];
    if (tache.vrai && (proche(x, tache.vrai * 1000, 0.05) || proche(x, tache.vrai / 1000, 0.05))) return 'Facteur 1000 : vérifiez les unités.';
    return null;
  };
  return (
    <div ref={carteRef} data-carte-parcours={etape} data-parcours-rang={rang || undefined} data-parcours-total={total || undefined} data-etape-parcours={`Étape ${etape + 1} / ${etapes.length}${etapes[etape]?.titre ? ' : ' + etapes[etape].titre : ''}`.slice(0, 190)} data-type-tache={tache ? tache.type : 'aucune'} style={{ background: 'white', borderRadius: 22, padding: '14px clamp(9px, 2.6vw, 16px)', border: `2px solid ${ORANGE_GUIDE}`,
      display: 'flex', flexDirection: 'column', gap: 10,
      // La carte reste visible quand on fait défiler la page (dans une mise en page à deux colonnes)
      position: 'sticky', top: 'calc(var(--entete-h, 0px) + 8px)', maxHeight: 'calc(100vh - var(--entete-h, 0px) - 24px)', overflowY: 'auto', zIndex: 5 }}>
      {derniere && (!etat.saute || etat.fini) && rang && total && !EN_RECOLTE && !EN_CONSULT && Number.isFinite(simParcours) ? <SuiviFinParcours simId={simParcours} rang={rang} total={total}/> : null}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, color: TXT2, fontWeight: 700 }}>
          {choixLibre ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>Étape
              {/* Le numéro est affiché dans une pastille ; la liste déroulante (avec les titres) est posée par-dessus, transparente */}
              <span data-choix-etape="1" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 3, minHeight: 28, padding: '0 8px', border: `1.5px solid ${ORANGE_GUIDE}`, borderRadius: 8, background: 'white', color: TXT, fontSize: 14 }}>
                {etape + 1} <span aria-hidden="true" style={{ fontSize: 10 }}>▼</span>
                <select aria-label="Aller à une étape" title="Aller à une autre étape" value={etape}
                  onChange={x => { const k = Number(x.target.value); maj(e => ({ etape: k, ...(k > e.etape ? { saute: true } : {}) })); }}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', fontSize: 16 }}>
                  {etapes.map((e2, k) => <option key={k} value={k}>{`${k + 1}. ${typeof e2.titre === 'string' ? e2.titre : 'Étape ' + (k + 1)}`}</option>)}
                </select>
              </span>
              / {etapes.length}</span>
          ) : <span>Étape {etape + 1} / {etapes.length}</span>}
          {etape > 0 && <button onClick={() => setEtat({ etape: 0, reps: {}, verifs: {}, reussies: {}, carnet: {}, erreurs: 0, ...(etat.fini ? { fini: true } : {}) })} style={{ background: 'none', border: 'none', color: TXT2,
            cursor: 'pointer', textDecoration: 'underline', fontSize: 12 }}>revenir au début</button>}
        </div>
        <div role="progressbar" aria-label="Progression du parcours" aria-valuemin={1} aria-valuenow={etape + 1} aria-valuemax={etapes.length} aria-valuetext={`Étape ${etape + 1} sur ${etapes.length}`} style={{ height: 6, background: '#e2e8f0', borderRadius: 3, marginTop: 4 }}>
          <div style={{ width: `${(etape + 1) / etapes.length * 100}%`, height: '100%', background: ORANGE_GUIDE, borderRadius: 3, transition: 'width 0.3s' }}/>
        </div>
      </div>
      {reprise && etape > 0 && (
        <div style={{ fontSize: 13, color: '#1e3a8a', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 6, padding: '5px 8px' }}>
          Vous reprenez votre parcours là où vous l'aviez laissé. Si une mesure a disparu, revenez à l'étape où elle a été faite.
        </div>
      )}
      {et.retenir && <ARetenir titre={et.retenirTitre || 'À RETENIR'} capture={false} repliable rangee={!!etat.fini}>{et.retenir}</ARetenir>}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <div data-lecture="1" data-titre-etape="1" style={{ flex: 1, minWidth: 0, fontSize: 18, fontWeight: 700, color: TXT }}>{indicesProfond(et.titre)}</div>
        {lectureActivee(simDeLUrl()) && <LectureSonoreBouton key={etape} racine={carteRef}/>}
      </div>
      <div data-lecture="1" style={{ fontSize: 15, color: TXT, lineHeight: 1.6 }}>{indicesProfond(et.texte)}</div>
      {valeursGardees.length > 0 && !derniere && (
        <details open data-carnet="1" style={{ fontSize: 13.5, color: TXT, background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, padding: '4px 8px' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700, color: TXT2 }}>Valeurs trouvées aux étapes précédentes ({valeursGardees.length})</summary>
          <ul style={{ margin: '4px 0 2px', paddingLeft: 18, lineHeight: 1.5 }}>
            {valeursGardees.slice(-8).map((v, i) => <li key={i}>{avecIndices(v.n)} : <strong>{avecIndices(v.v)}</strong></li>)}
          </ul>
        </details>)}
      {tache && tache.type === 'action' && (
        <div>
          {tache.bloque ? <div style={{ fontSize: 14, color: '#b45309' }}>{tache.bloque}</div>
            : tache.label && !tache.ok && <button data-faire="1" onClick={tache.faire} disabled={!!tache.attente} style={btn(true)}><AvecPicto texte={tache.label}/></button>}
          {tache.consigne && <div data-lecture="1" style={{ fontSize: 14, fontWeight: 700, color: TXT, marginTop: 6, whiteSpace: 'pre-wrap' }}>{typeof tache.consigne === 'string' ? <AvecPicto texte={tache.consigne} rendu={avecIndices}/> : avecIndices(tache.consigne)}</div>}
          {tache.attente && <div style={{ fontSize: 14, color: TXT2, marginTop: 6 }}>{tache.attente}</div>}
          {tache.ok && <div style={{ fontSize: 14, color: '#15803d', fontWeight: 700, marginTop: 6 }}><Pic n="ok"/>C'est fait !</div>}
        </div>
      )}
      {tache && tache.type === 'qcm' && (
        <div>
          <div data-lecture="1" style={{ fontSize: 14.5, fontWeight: 700, color: TXT, marginBottom: 6 }}>{avecIndices(tache.q)}</div>
          {tache.bloque && <div style={{ fontSize: 14, color: '#b45309', marginBottom: 6 }}>{tache.bloque}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {(tache.ordreFixe ? tache.options.map((_, k) => k) : ordreOptions(tache.options.length, etape)).map(i => <button key={i} data-ok={attrTest(i === tache.bonne ? 'true' : 'false')} onClick={() => setRep(i)} aria-pressed={reps[etape] === i}
              style={{ ...btn(reps[etape] === i, '#0ea5e9'), padding: '6px 10px', textAlign: 'left',
                ...(typeof tache.options[i] !== 'string' ? { background: reps[etape] === i ? '#e0f2fe' : 'white', color: TXT, borderWidth: 2 } : {}) }}>{avecIndices(tache.options[i])}</button>)}
          </div>
        </div>
      )}
      {tache && tache.type === 'num' && (
        <div>
          <div data-lecture="1" style={{ fontSize: 14.5, fontWeight: 700, color: TXT, marginBottom: 6 }}>{avecIndices(tache.q)}</div>
          {tache.bloque ? <div style={{ fontSize: 14, color: '#b45309' }}>{tache.bloque}</div> : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input value={reps[etape] ?? ''} placeholder="?" aria-label="Votre réponse" data-vrai={attrTest(tache.vrai)}
                onChange={x => setRep(x.target.value)} onKeyDown={x => { if (x.key === 'Enter') verifier(); }}
                style={{ fontSize: 15, padding: '4px 8px', border: `1.5px solid ${BORDER}`, borderRadius: 6, width: 130, color: TXT }}/>
              <span style={{ fontSize: 14, color: TXT2 }}>{tache.unite}</span>
            </div>
          )}
          {tache.aide && !verifie && <div data-lecture="1" style={{ fontSize: 12.5, color: TXT2, marginTop: 4 }}>{avecIndices(tache.aide)}</div>}
        </div>
      )}
      {tache && tache.indice && tache.type !== 'action' && !reussie && (
        <div>
          {reps[`ind${etape}`] ? (
            <div data-lecture="1" style={{ fontSize: 13.5, color: TXT, background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 6, padding: '6px 8px' }}><Pic n="bulb"/>{indicesProfond(tache.indice)}</div>
          ) : (
            <button onClick={() => maj(e => ({ reps: { ...e.reps, [`ind${etape}`]: true } }))} style={{ fontSize: 13, padding: '4px 10px', borderRadius: 8, cursor: 'pointer', fontWeight: 700,
              border: '1.5px solid #fcd34d', background: '#fffbeb', color: '#92400e' }}><Pic n="bulb"/>Indice</button>
          )}
        </div>
      )}
      {dejaReussie && !reussieMaintenant && (
        <div style={{ fontSize: 14, color: '#15803d', fontWeight: 700 }}><Pic n="ok"/>Étape déjà réussie.</div>
      )}
      {tache && tache.type !== 'action' && !tache.bloque && (
        <div>
          {!reussie && <button onClick={verifier} style={btn(true, '#16a34a')}>✓ Vérifier</button>}
          <div role="status" aria-live="polite" aria-atomic="true">{verifie && <div key={ticVerif}>
          {verifie && juste && tache.type === 'num' && tache.cs && nbCSMax(reps[etape]) < tache.cs && arrondiPerdu(reps[etape], tache.vrai) && (
            <div style={{ fontSize: 14, color: '#b45309', fontWeight: 700, marginTop: 6 }}>
              ✔ Valeur juste (étape validée). Conseil : <span style={{ fontWeight: 400, color: TXT }}>gardez {tache.cs} chiffres significatifs pour ne pas arrondir trop tôt (vous en avez écrit {nbCSMax(reps[etape])}).
              {' '}{indicesProfond(tache.expl)}</span></div>)}
          {verifie && juste && !(tache.type === 'num' && tache.cs && nbCSMax(reps[etape]) < tache.cs && arrondiPerdu(reps[etape], tache.vrai)) && <div style={{ fontSize: 14, color: '#15803d', fontWeight: 700, marginTop: 6 }}>
            <Pic n="ok"/>Bravo ! <span style={{ fontWeight: 400, color: TXT }}>{indicesProfond(tache.expl)}</span></div>}
          {verifie && !juste && (
            <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: 14, color: '#b91c1c', fontWeight: 700 }}><Pic n="ko"/>Pas encore.</div>
              {tache.type === 'num' && piege() && <div style={{ fontSize: 13.5, color: '#9a3412', background: '#fff7ed',
                border: '1px solid #fdba74', borderRadius: 6, padding: '4px 8px', marginTop: 4 }}>{avecIndices(piege())}</div>}
              {vuRep ? (
                <div style={{ fontSize: 13.5, color: TXT2, marginTop: 4 }}>
                  {lignesCalcul && (
                    <ol data-calcul="1" style={{ margin: '0 0 6px', paddingLeft: 20, color: TXT, lineHeight: 1.55 }}>
                      {lignesCalcul.map((l, i) => <li key={i}>{indicesProfond(l)}</li>)}
                    </ol>)}
                  {avecIndices(tache.type === 'num' ? `Réponse attendue : ${tache.affiche ? tache.affiche(tache.vrai) : sci(tache.vrai)} ${tache.unite}` : `Réponse : ${tache.options[tache.bonne]}. ${typeof tache.expl === 'string' ? tache.expl : ''}`)}
                  {tache.detail && tache.type === 'num' && <div style={{ marginTop: 4, color: TXT }}>{indicesProfond(tache.expl)}</div>}
                </div>
              ) : (
                <button onClick={() => maj(e => ({ reps: { ...e.reps, [`vu${etape}`]: true } }))} style={{ fontSize: 12.5, marginTop: 4,
                  background: 'none', border: 'none', color: TXT2, textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>{lignesCalcul ? 'voir le calcul pas à pas' : 'voir la réponse'}</button>
              )}
            </div>
          )}
          </div>}</div>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
        <button onClick={() => maj(e => ({ etape: Math.max(0, e.etape - 1) }))} disabled={etape === 0}
          style={{ ...btn(false), opacity: etape === 0 ? 0.4 : 1 }}><span aria-hidden="true">◀</span> Précédent</button>
        {etape < etapes.length - 1 ? (
          <button onClick={() => maj(e => ({ etape: e.etape + 1 }))} disabled={!peutSuivre}
            style={{ ...btn(peutSuivre, ORANGE_GUIDE), opacity: peutSuivre ? 1 : 0.45 }}>Suivant <span aria-hidden="true">▶</span></button>
        ) : fin}
      </div>
      {(etat.fini || EN_CONSULT || estTermine(simDeLUrl())) && (
        <div hidden aria-hidden="true">
          {etapes.map((e2, k) => e2.retenir ? <ARetenir key={k} titre={e2.retenirTitre || 'À RETENIR'} titreEtape={e2.titre} ordre={k}>{e2.retenir}</ARetenir> : null)}
        </div>)}
    </div>
  );
}



// Encadré « À RETENIR » : ce que l'élève doit mémoriser (formule, schéma, ordres de grandeur), en quelques lignes très courtes.
// À son affichage, la carte est rangée dans « Mes fiches » (Mon compte) : l'élève la retrouve, la relit et l'imprime pour réviser.
export function ARetenir({ titre = 'À RETENIR', children, sansFiche = false, titreEtape, capture = true, rangee = null, ordre, repliable = false }) {
  const contenu = useRef(null);
  const [ouvertCarte, setOuvertCarte] = useState(!repliable);   // carte du parcours : l'élève peut la replier pour libérer de la place (le contenu reste dans la page : la fiche le lit toujours)
  const replie = repliable && !ouvertCarte;
  const [, relire] = useState(0);
  const [zoom, setZoom] = useState(null);   // schéma agrandi (code SVG) : sur téléphone, les textes des schémas sont petits, on les agrandit au toucher
  const minuterie = useRef(null), derniere = useRef(null);
  useEffect(() => {
    if (!zoom) return undefined;
    const touche = e => { if (e.key === 'Escape') setZoom(null); };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [zoom]);
  // Si la page se redessine en continu (animation), on ne remet pas la minuterie à zéro à chaque image : un seul instantané est programmé, il lit le contenu le plus récent.
  useEffect(() => () => { if (minuterie.current) clearTimeout(minuterie.current); }, []);
  useEffect(() => {
    if (sansFiche || !capture || minuterie.current) return undefined;
    minuterie.current = setTimeout(() => {
      minuterie.current = null;
      const el = contenu.current;
      if (!el) return;
      const sim = simDeLUrl();
      if (!estTermine(sim) && !EN_CONSULT) return;   // seules les simulations dont le parcours guidé est terminé alimentent la collection
      const carte = el.closest('[data-retenir]');
      const zone = carte?.parentElement;
      const etape = titreEtape || (zone?.querySelector('[data-titre-etape]') || null)?.textContent?.trim() || '';
      const fiche = { sim, nomSim: nomsSim[sim] || '', etape: etape || (typeof titre === 'string' ? titre : ''), html: el.innerHTML, texte: el.textContent, ordre };
      if (EN_RECOLTE) { envoyerRecolte(fiche); return; }   // cadre de récolte : c'est la page « Mes fiches » qui range la carte
      const cle = noterFiche(fiche);
      if (cle && cle !== derniere.current) { derniere.current = cle; relire(n => n + 1); }
    }, 700);
    return undefined;
  });
  return (
    <div data-retenir="1" style={{ background: '#eaf2fb', border: '2px solid #7aa6d6', borderRadius: 10, padding: '8px clamp(8px, 2.4vw, 12px)', color: '#0f172a' }}>
      {repliable
        ? <button type="button" data-retenir-bascule="1" aria-expanded={ouvertCarte} onClick={() => setOuvertCarte(o => !o)}
            style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', gap: 8, background: 'none', border: 'none', padding: 0, marginBottom: replie ? 0 : 4, cursor: 'pointer', textAlign: 'left', font: 'inherit', fontSize: 14, fontWeight: 800, color: '#be123c', letterSpacing: 0.4 }}>
            <span>{titre} <Pic n="heart"/></span>
            <span style={{ whiteSpace: 'nowrap', fontSize: 12, fontWeight: 700, color: '#0b4f94', letterSpacing: 0 }}>{ouvertCarte ? 'Replier ▲' : 'Déplier ▼'}</span>
          </button>
        : <div style={{ fontWeight: 800, fontSize: 14, color: '#be123c', letterSpacing: 0.4, marginBottom: 4 }}>{titre} <Pic n="heart"/></div>}
      <div ref={contenu} hidden={replie} style={{ fontSize: 15, lineHeight: 1.6, ...(replie ? { display: 'none' } : {}) }} onClick={e => { const sv = e.target.closest && e.target.closest('svg[role="img"]'); if (sv && contenu.current && contenu.current.contains(sv)) setZoom(sv.outerHTML); }}>{indicesProfond(children)}</div>
      {!EN_RECOLTE && !replie && <div data-zoom-indice="1" style={{ fontSize: 12, color: '#475569', textAlign: 'right', marginTop: 2 }}>🔍 Touche le schéma pour l’agrandir</div>}
      {zoom && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Schéma agrandi" onClick={() => setZoom(null)} style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(15,23,42,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6, overflow: 'auto' }}>
          <style>{'[data-zoom-schema] svg { width: 100% !important; max-width: none !important; height: auto !important; margin: 0 !important; }'}</style>
          <div data-zoom-schema="1" style={{ background: '#fff', borderRadius: 10, width: '100%', maxWidth: 760, padding: '34px 6px 6px', boxSizing: 'border-box', position: 'relative' }}>
            <button type="button" onClick={() => setZoom(null)} aria-label="Fermer le schéma" style={{ position: 'absolute', top: 4, right: 4, zIndex: 1, padding: '2px 9px', borderRadius: 8, border: '1px solid #9fb8d4', background: '#fff', cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>✕</button>
            <div dangerouslySetInnerHTML={{ __html: zoom }}/>
          </div>
        </div>, document.body)}
      {!sansFiche && !EN_RECOLTE && !replie && (rangee === false
        ? <div data-retenir-rangee="attente" style={{ marginTop: 6, fontSize: 12, color: '#475569', textAlign: 'right' }}><Pic n="clipboard"/>Cette carte rejoindra tes fiches quand tu auras terminé le parcours.</div>
        : <div data-retenir-rangee="1" style={{ marginTop: 6, fontSize: 12, color: '#475569', textAlign: 'right' }}>
        <Pic n="clipboard"/>Rangée dans tes fiches · <button type="button" onClick={() => ouvrirFiches()} style={{ background: 'none', border: 'none', padding: 0, color: '#0b4f94', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}>Mes fiches</button>
      </div>)}
    </div>
  );
}

// Panneau repliable « Hypothèses de travail » (à placer en bas d'une simulation) : une puce par hypothèse, en <li>.
export function PanneauHypotheses({ titre = 'Hypothèses de travail', children }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div data-hypotheses="1" style={{ ...styleBoite, marginTop: 12 }}>
      <Section titre={titre} ouvert={ouvert} onBascule={() => setOuvert(o => !o)}>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>{children}</ul>
      </Section>
    </div>);
}

// Encadré « exemple résolu » des parcours guidés : le raisonnement est donné en entier, l'élève le refait ensuite sur un autre cas.
export function ExempleResolu({ titre = 'Exemple résolu', children }) {
  return (
    <div data-exemple="1" style={{ background: '#eaf2fb', border: '1px solid #c5d9f0', borderRadius: 16, padding: '10px 14px', margin: '10px 0', color: '#0f172a' }}>
      <div style={{ fontWeight: 800, fontSize: 13, color: '#0b4f94', letterSpacing: 0.3, marginBottom: 2 }}><Pic n="book"/>{titre.toUpperCase()}</div>
      <div style={{ fontSize: 14.5, lineHeight: 1.6 }}>{indicesProfond(children)}</div>
    </div>
  );
}

// Vraie fraction (barre de fraction), à utiliser à la place de « ÷ » dans les calculs détaillés
export function Frac({ haut, bas }) {
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', margin: '0 3px', lineHeight: 1.25 }}>
      <span style={{ padding: '0 4px', borderBottom: '1.5px solid currentColor' }}>{haut}</span>
      <span style={{ padding: '0 4px' }}>{bas}</span>
    </span>
  );
}

// Formule en notation mathématique classique (MathML) : vraie barre de fraction, vraie racine, vrais indices, sur UNE seule ligne.
// <Formule> : formule centrée sur sa propre ligne ; si l'écran est trop étroit (téléphone), la formule défile sans jamais se couper.
// Les éléments MathML s'écrivent directement dedans : <mi>, <mn>, <mo>, <mfrac>, <msqrt>, <msub>, <msup>, <msubsup>, <mrow>.
export function Formule({ children, compact = null }) {
  const cadre = useRef(null), maths = useRef(null), largeurPleine = useRef(0);
  const [etat, setEtat] = useState({ taille: 1.05, compact: false });
  // Une seule ligne, toujours : si la formule dépasse la largeur disponible (carte étroite, téléphone), on réduit un peu les caractères.
  // Si elle ne tient pas lisiblement (moins de 0,88 em) et qu'une forme « compact » est fournie (formule abrégée, suivie de la définition
  // de ses abréviations), c'est celle-ci qui s'affiche ; sans forme compacte, la formule garde sa ligne et défile au-delà de 0,72 em.
  useLayoutEffect(() => {
    const ajuster = () => {
      const c = cadre.current, m = maths.current;
      if (!c) return;
      if (m) { m.style.fontSize = '1.05em'; largeurPleine.current = m.getBoundingClientRect().width; m.style.fontSize = ''; }
      const l = c.clientWidth, w = largeurPleine.current;
      if (!(l > 0 && w > 0)) return;
      const t = w > l ? 1.05 * (l - 2) / w : 1.05;
      const suivant = compact && t < 0.88 ? { taille: 1.05, compact: true } : { taille: Math.max(0.72, t), compact: false };
      setEtat(a => (a.compact === suivant.compact && Math.abs(a.taille - suivant.taille) < 0.005 ? a : suivant));
    };
    ajuster();
    let obs = null;
    if (typeof ResizeObserver !== 'undefined' && cadre.current) { obs = new ResizeObserver(ajuster); obs.observe(cadre.current); }
    if (document.fonts?.ready) document.fonts.ready.then(ajuster).catch(() => {});
    return () => obs && obs.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <span ref={cadre} data-formule={etat.compact ? 'compact' : 'complete'} role="math" style={{ display: 'block', overflowX: 'auto', overflowY: 'hidden', maxWidth: '100%', textAlign: 'center', margin: '6px 0', padding: '2px 0' }}>
      {etat.compact ? compact : <math ref={maths} style={{ fontSize: `${etat.taille}em`, whiteSpace: 'nowrap', mathStyle: 'normal' }}>{children}</math>}
    </span>
  );
}
// Même chose, mais au fil du texte (par exemple dans une ligne du « calcul pas à pas ») ; les fractions gardent leur taille normale
export function FormuleEnLigne({ children }) {
  return <math style={{ fontSize: '1.05em', whiteSpace: 'nowrap', mathStyle: 'normal' }}>{children}</math>;
}

// ============================================================
//  KIT COMMUN : mémorisation, bandeau de contexte, briques d'interface
// ============================================================

// useState dont la valeur est gardée sur l'appareil (localStorage) : elle survit au rechargement de la page.
export function useEtatPersistant(cle, initial) {
  const valeurDe = () => {
    try {
      const brut = window.localStorage.getItem(cle);
      if (brut) {
        const lu = JSON.parse(brut);
        // un état sauvegardé par une ancienne version peut manquer de champs : on complète avec les valeurs initiales
        const init = typeof initial === 'function' ? initial() : initial;
        if (init && typeof init === 'object' && !Array.isArray(init) && lu && typeof lu === 'object' && !Array.isArray(lu)) return { ...init, ...lu };
        return lu;
      }
    } catch { /* valeur illisible : on repart de la valeur initiale */ }
    return typeof initial === 'function' ? initial() : initial;
  };
  const avait = useRef(null);       // une valeur était-elle déjà gardée sur l'appareil avant cet affichage ?
  if (avait.current === null) { try { avait.current = window.localStorage.getItem(cle) !== null; } catch { avait.current = false; } }
  const [valeur, setValeur] = useState(valeurDe);
  const precedent = useRef(undefined);     // dernier état écrit (pour ne pas confondre l'affichage initial avec une modification de l'élève)
  const duServeur = useRef(null);          // état venu du compte de l'élève (pas à renvoyer)
  useEffect(() => {
    let brut;
    try { brut = JSON.stringify(valeur); window.localStorage.setItem(cle, brut); } catch { return; /* stockage indisponible : on continue sans */ }
    if (precedent.current === undefined) { precedent.current = brut; enregistrer(cle, avait.current); return; }
    if (brut === precedent.current) return;
    precedent.current = brut;
    if (brut === duServeur.current) return;
    noterModification(cle);
  }, [cle, valeur]);
  // L'élève connecté retrouve ici la progression faite sur un autre appareil : le serveur peut apporter une version plus récente
  useEffect(() => surChangementServeur(cle, () => {
    const v = valeurDe();
    duServeur.current = JSON.stringify(v);
    setValeur(v);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [cle]);
  return [valeur, setValeur];
}

// Bandeau « À propos de cette simulation » : à quoi elle sert, ce qu'on y apprend, par où commencer.
// Il est replié par défaut (un clic le déplie) ; ce choix est mémorisé pour chaque simulation.
// La clé « replie2 » remplace l'ancienne « replie » : les visiteurs déjà venus voient aussi le bandeau replié.
export function BandeauContexte({ id, contexte, couleur = '#0284c7' }) {
  const [replie, setReplie] = useEtatPersistant(`bandeau-replie2-${id}`, true);
  if (!contexte) return null;
  const TXT = '#0f172a', TXT2 = '#334155';
  if (replie) return (
    <button onClick={() => setReplie(false)} style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '0 0 10px',
      padding: '6px 12px', borderRadius: 8, border: `1.5px solid ${couleur}`, background: 'white', color: couleur,
      fontWeight: 700, fontSize: 13.5, cursor: 'pointer' }}>
      <Pic n="info"/>Mode d'emploi de cette simulation
    </button>
  );
  const ligneB = (emoji, titre, contenu) => (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <span style={{ fontSize: 18, lineHeight: '22px' }}>{emoji}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: couleur, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{titre}</div>
        <div style={{ fontSize: 14.5, color: TXT, lineHeight: 1.55 }}>{contenu}</div>
      </div>
    </div>
  );
  return (
    <div style={{ textAlign: 'left', background: 'white', border: `1.5px solid ${couleur}`, borderLeft: `6px solid ${couleur}`,
      borderRadius: 10, padding: '12px 14px', margin: '0 0 12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 15.5, fontWeight: 800, color: TXT }}><Pic n="info"/>À propos de cette simulation</span>
        <button onClick={() => setReplie(true)} style={{ background: 'none', border: 'none', color: TXT2, cursor: 'pointer',
          fontSize: 13, textDecoration: 'underline' }}>masquer</button>
      </div>
      {ligneB(<Pic n="target" t={20}/>, 'À quoi ça sert', contexte.but)}
      {ligneB(<Pic n="book" t={20}/>, 'Vous allez apprendre', contexte.apprendre)}
      {ligneB(<Pic n="arrow" t={20}/>, 'Par où commencer', (
        <ol style={{ margin: '2px 0 0', paddingLeft: 20 }}>
          {contexte.etapes.map((e, k) => <li key={k} style={{ marginBottom: 2 }}>{e}</li>)}
        </ol>
      ))}
      {contexte.niveau && <div style={{ fontSize: 12.5, color: TXT2 }}>Niveau : {contexte.niveau}</div>}
    </div>
  );
}

// Briques d'interface partagées (mêmes styles que les pages Energy@School)
export const KIT = { txt: '#0f172a', txt2: '#334155', bord: '#d5dfeb', fond: '#f8fafc' };
export const styleBouton = (actif, c = '#0284c7') => ({ padding: '8px 16px', borderRadius: 14, cursor: 'pointer',
  fontWeight: 700, fontSize: 14, border: `1.5px solid ${actif ? c : KIT.bord}`,
  background: actif ? c : 'white', color: actif ? 'white' : KIT.txt2 });
export const stylePetitBouton = (actif, c) => ({ ...styleBouton(actif, c), padding: '5px 10px', fontSize: 13 });
export const styleBoite = { background: KIT.fond, borderRadius: 20, padding: '14px 16px', border: `1px solid ${KIT.bord}` };

// ── Gabarit commun des exercices (S'APP, ANA, VAL, REA) : hiérarchie consigne → question → réponses → retour ──
// Lettre A, B, C… devant chaque proposition (cartes de réponse faciles à viser au doigt).
export const Lettre = ({ i }) => (
  <span aria-hidden="true" style={{ flex: '0 0 auto', width: 26, height: 26, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 800, background: 'rgba(148,163,184,0.28)', color: 'inherit', marginRight: 10 }}>{String.fromCharCode(65 + i)}</span>
);
// La question à traiter : l'élément le plus visible de la carte (grosse police, liseré de couleur).
export const styleQuestion = (couleur = '#0284c7') => ({ fontWeight: 800, fontSize: 17, lineHeight: 1.45, color: KIT.txt, margin: '6px 0 12px', padding: '2px 0 2px 12px', borderLeft: `5px solid ${couleur}` });
// Carte de réponse : lettre + texte, grande surface tactile.
export const styleCarteReponse = { display: 'flex', alignItems: 'flex-start', textAlign: 'left', padding: '11px 14px', borderRadius: 14, fontSize: 15, lineHeight: 1.45, minHeight: 46 };
// Retour après « Corriger » : bandeau coloré net (vert / rouge).
export const BandeauRetour = ({ ok, children }) => (
  <div role="status" style={{ marginTop: 10, padding: '10px 12px', borderRadius: 12, fontSize: 14.5, fontWeight: 700, lineHeight: 1.45,
    background: ok ? '#dcfce7' : '#fee2e2', border: `1.5px solid ${ok ? '#86efac' : '#fca5a5'}`, color: ok ? '#14532d' : '#7f1d1d' }}>{ok ? '✅ ' : '❌ '}{children}</div>
);
// Compétence travaillée : une pastille ; un appui déroule la consigne générale (plus de paragraphe qui repousse l'énoncé).
export function BandeauCompetence({ nom, aide, couleur = '#0369a1' }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div data-bandeau-competence style={{ margin: '0 0 12px' }}>
      <button type="button" onClick={() => setOuvert(o => !o)} aria-expanded={ouvert} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', padding: 0, cursor: aide ? 'pointer' : 'default' }}>
        <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase', color: couleur, background: `${couleur}14`, border: `1.5px solid ${couleur}55`, borderRadius: 999, padding: '3px 10px' }}>{nom}</span>
        {aide && <span style={{ fontSize: 12.5, color: KIT.txt2, textDecoration: 'underline' }}>{ouvert ? 'masquer' : 'qu’est-ce que c’est ?'}</span>}
      </button>
      {ouvert && aide && <div style={{ fontSize: 13.5, color: KIT.txt2, marginTop: 6, lineHeight: 1.55 }}>{aide}</div>}
    </div>
  );
}

export function Section({ titre, ouvert, onBascule, children }) {
  return (
    <div style={{ border: `1px solid ${KIT.bord}`, borderRadius: 16, background: KIT.fond, marginBottom: 8 }}>
      <button onClick={onBascule} aria-expanded={!!ouvert}
        style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '9px 12px', background: 'none', border: 'none', cursor: 'pointer',
          fontWeight: 700, fontSize: 15.5, color: KIT.txt, textAlign: 'left' }}>
        <span><AvecPicto texte={titre}/></span><span style={{ fontSize: 11, color: KIT.txt2 }}>{ouvert ? '▲' : '▼'}</span>
      </button>
      {ouvert && <div style={{ padding: '0 12px 12px' }}>{children}</div>}
    </div>
  );
}

export function LigneMesure({ nom, valeur, couleur }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '5px 0',
      borderBottom: `1px dashed ${KIT.bord}`, fontSize: 14 }}>
      <span style={{ color: KIT.txt2, fontWeight: 600 }}>{avecIndices(nom)}</span>
      <span style={{ color: couleur || KIT.txt, fontWeight: 700, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{valeur}</span>
    </div>
  );
}

export function Curseur({ nom, valeur, onChange, min, max, pas, unite = '', decimales = 0, couleur = '#0284c7' }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: KIT.txt2, fontWeight: 700 }}>
        <span>{avecIndices(nom)}</span><span style={{ color: KIT.txt }}>{fmt(valeur, decimales)} {unite}</span>
      </div>
      <input type="range" min={min} max={max} step={pas} value={valeur} onChange={x => onChange(parseFloat(x.target.value))}
        aria-label={nom} style={{ width: '100%', accentColor: couleur }}/>
    </div>
  );
}

// Onglet « Exercices » : ouvre la page du chapitre (exercices de remédiation du thème). Absent si la simulation n'est dans aucun chapitre.
export function OngletExercices({ simId: id }) {
  const simId = id || simDeLUrl();
  if (!simId) return null;
  const fiche = <OngletFiche simId={simId} styleBouton={styleBouton(false, '#0f766e')}/>;
  if (!chapitresDeSim(simId).length) return fiche;
  const retour = chapitreDeRetour(simId);
  const titreRetour = `Retour au menu du chapitre : ${(titreChapitre(retour.id) || '').split(' · ').pop()}`;
  return (<>
    <button onClick={() => { ouvrirExercicesDeSim(simId); }}
      title="Les exercices d'entraînement de ce thème" style={styleBouton(false, '#be185d')}><Pic n="dumbbell"/>Exercices</button>
    {fiche}
    <button onClick={() => retourAuChapitre(simId)} data-retour-chapitre title={titreRetour} aria-label={titreRetour}
      style={{ padding: '6px 8px', border: 'none', background: 'transparent', cursor: 'pointer', color: KIT.txt2, opacity: 0.6, borderRadius: 10, lineHeight: 1, alignSelf: 'center' }}
      onMouseEnter={e => { e.currentTarget.style.opacity = 1; }} onMouseLeave={e => { e.currentTarget.style.opacity = 0.6; }}><Pic n="book" t={20}/></button>
  </>);
}

// Les trois boutons de mode, identiques sur toutes les pages
export function BoutonsModes({ mode, setMode, modes = ['guide', 'explore', 'defi'] }) {
  const simId = simDeLUrl();
  const def = { guide: [<><Pic n="compass"/>Parcours guidé</>, ORANGE_GUIDE], explore: [<><Pic n="search"/>Exploration libre</>, '#334155'], defi: [<><Pic n="target"/>Défi</>, '#0ea5e9'], rate: [<><Pic n="warn"/>Le TP raté</>, '#9a3412'] };
  return (
    <div className="barre-modes" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {modes.map(m => <button key={m} onClick={() => { setMode(m); }} style={styleBouton(mode === m, def[m][1])}>{def[m][0]}</button>)}
      {modes.includes('defi') && <OngletExercices simId={simId}/>}
    </div>
  );
}

// ════════════════ PROGRESSION DES ATELIERS « JE M'ENTRAÎNE » ════════════════
// Mémorisée sur l'appareil de l'élève (localStorage), jamais envoyée : { "36:composees": true, ... }
const CLE_PROGRESSION = 'progression-ateliers-v1';
export function lireProgression() {
  try { return JSON.parse(window.localStorage.getItem(CLE_PROGRESSION) || '{}') || {}; } catch { return {}; }
}
export function noterReussite(cle) {
  try {
    const p = lireProgression();
    if (p[cle]) return;
    p[cle] = true;
    window.localStorage.setItem(CLE_PROGRESSION, JSON.stringify(p));
  } catch { /* mémorisation indisponible */ }
}
// Exercice demandé dans l'adresse (?ex=...), pour ouvrir un atelier directement sur un exercice
export function exParam() {
  try { return new URLSearchParams(window.location.search).get('ex'); } catch { return null; }
}
// L'élève est-il arrivé depuis un devoir (bouton « Y aller ») ? Lu une fois à l'ouverture de l'atelier.
export const venantDuDevoir = () => { try { return new URLSearchParams(window.location.search).has('devoir'); } catch { return false; } };


// ════════════════ ÉTOILES (carnet de l'élève) ════════════════
// Étoiles d'un exercice (n sur 3)
export function Etoiles({ n, taille = 15 }) {
  return (
    <span aria-label={`${n} étoile${n > 1 ? 's' : ''} sur 3`} role="img" style={{ display: 'inline-flex', gap: 1, fontSize: taille, lineHeight: 1 }}>
      {[1, 2, 3].map(k => <span key={k} style={{ color: k <= n ? '#f59e0b' : '#cbd5e1', textShadow: k <= n ? '0 0 6px rgba(245,158,11,.55)' : 'none' }}>★</span>)}
    </span>);
}
