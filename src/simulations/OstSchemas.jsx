// Cartes « À retenir » de la simulation 327 (onde progressive / stationnaire, superposition, nœuds et ventres, distance entre nœuds, fréquences, milieu limité)
// et schémas neutres des exercices (ni valeur ni résultat). Cartes : viewBox de 300 de large, textes de 12,5 à 16, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";

const OR = '#ea580c', VERT = '#15803d', BLEU = '#0369a1', VIOLET = '#7c3aed', NOIR = '#1e293b';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt} fontStyle={o.it ? 'italic' : undefined}>{s}</text>;
const poly = (pts, col, sw = 2.6, extra = {}) => <polyline points={pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill="none" stroke={col} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" {...extra}/>;
const courbe = (x0, w, f, nb = 120) => Array.from({ length: nb + 1 }, (_, i) => { const u = i / nb; return [x0 + w * u, f(u)]; });
const fleche = (x1, x2, y, col) => <g><line x1={x1} x2={x2} y1={y} y2={y} stroke={col} strokeWidth="2.4"/><polygon points={x2 > x1 ? `${x2},${y} ${x2 - 8},${y - 5} ${x2 - 8},${y + 5}` : `${x2},${y} ${x2 + 8},${y - 5} ${x2 + 8},${y + 5}`} fill={col}/></g>;
const pastille = (x, y, l, fond, r = 9.5) => <g><circle cx={x} cy={y} r={r} fill={fond} stroke="#fff" strokeWidth="1.6"/><text x={x} y={y + 4.6} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{l}</text></g>;
// Profil d'une onde stationnaire à n fuseaux sur [x0, x0 + w], amplitude A, facteur temporel c ∈ [−1, 1]
const stat = (x0, w, yc, A, n, c) => courbe(x0, w, u => yc - A * c * Math.sin(n * Math.PI * u)).map(p => p);
const mur = (x, y, h, cote) => <g><rect x={cote === 'g' ? x - 12 : x} y={y} width="12" height={h} fill="#cbd5e1" stroke="#94a3b8"/>{[0, 1, 2, 3, 4].map(i => <line key={i} x1={cote === 'g' ? x - 12 : x} x2={cote === 'g' ? x : x + 12} y1={y + 6 + i * (h - 12) / 4} y2={y + 6 + i * (h - 12) / 4} stroke="#94a3b8"/>)}</g>;

// Carte 1 : onde progressive / onde stationnaire
export function SvgProgStatCarte() {
  const x0 = 26, w = 248;
  return cadre('Onde progressive : le motif avance le long de la corde et tous les points vibrent avec la même amplitude. Onde stationnaire : le motif ne progresse pas, l’amplitude dépend du point et certains points ne bougent jamais.', 262,
    <g>
      {t(150, 24, 'Deux types d’ondes', { size: 14.5, gras: true })}
      {poly(courbe(x0, w, u => 76 - 20 * Math.sin(2 * Math.PI * 2 * u)), BLEU, 3)}
      {poly(courbe(x0, w, u => 76 - 20 * Math.sin(2 * Math.PI * 2 * u - 1.1)), BLEU, 1.8, { strokeDasharray: '5 4', opacity: 0.5 })}
      {fleche(150, 232, 44, OR)}
      {t(150, 112, 'onde progressive : le motif avance', { size: 13, gras: true, fill: BLEU })}
      {t(150, 128, 'même amplitude en tout point', { size: 12.5, fill: K.gris })}
      {poly(stat(x0, w, 186, 24, 4, 1), BLEU, 3)}{poly(stat(x0, w, 186, 24, 4, -1), BLEU, 1.8, { strokeDasharray: '5 4', opacity: 0.5 })}
      {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={x0 + w * i / 4} cy={186} r="4.5" fill={NOIR}/>)}
      {t(150, 232, 'onde stationnaire : le motif ne progresse pas', { size: 13, gras: true, fill: BLEU })}
      {t(150, 249, 'certains points ne bougent jamais', { size: 12.5, fill: K.gris })}
    </g>);
}

// Carte 2 : onde incidente + onde réfléchie = onde stationnaire (instant : ωt = π/3 ; s = distance au mur, le mur est à droite)
export function SvgSuperpCarte() {
  const x0 = 38, w = 224, wt = Math.PI / 3, k = 2 * Math.PI / 1, f = (g, yc, A) => courbe(x0, w, u => yc - A * g((1 - u) * k));
  return cadre('Onde incidente (qui va vers le mur) plus onde réfléchie (qui revient), de même fréquence et de même célérité : la somme est une onde stationnaire.', 292,
    <g>
      {t(150, 24, 'Onde stationnaire = deux ondes', { size: 14.5, gras: true })}
      {poly(f(s => Math.sin(wt + s), 68, 20), OR, 3)}{fleche(120, 188, 38, OR)}{t(150, 106, 'onde incidente (vers le mur)', { size: 13, gras: true, fill: OR })}
      {t(18, 132, '+', { size: 22, gras: true, fill: K.gris })}
      {poly(f(s => -Math.sin(wt - s), 148, 20), VIOLET, 3)}{fleche(188, 120, 118, VIOLET)}{t(150, 186, 'onde réfléchie (qui revient)', { size: 13, gras: true, fill: VIOLET })}
      {t(18, 214, '=', { size: 22, gras: true, fill: K.gris })}
      {poly(f(s => 2 * Math.cos(wt) * Math.sin(s), 232, 20), BLEU, 3.4)}{t(150, 270, 'onde résultante : onde stationnaire', { size: 13, gras: true, fill: BLEU })}
      <line x1={x0 + w} x2={x0 + w} y1="42" y2="256" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 4"/>{t(x0 + w, 284, 'mur', { size: 12.5, fill: K.gris })}
    </g>);
}

// Carte 3 : nœuds et ventres
export function SvgNoeudVentreCarte() {
  const x0 = 28, w = 244, yc = 92, A = 34, n = 3;
  return cadre('Une onde stationnaire à trois fuseaux : les nœuds sont les points qui ne vibrent jamais, les ventres les points de vibration maximale.', 232,
    <g>
      {t(150, 24, 'Nœuds et ventres', { size: 14.5, gras: true })}
      {poly(stat(x0, w, yc, A, n, 1), BLEU, 3.2)}{poly(stat(x0, w, yc, A, n, -1), BLEU, 1.8, { strokeDasharray: '5 4', opacity: 0.55 })}
      {Array.from({ length: n + 1 }, (_, i) => pastille(x0 + w * i / n, yc, 'N', NOIR))}
      {Array.from({ length: n }, (_, i) => pastille(x0 + w * (i + 0.5) / n, yc - A * 1.0 - 12 + (i % 1) , 'V', VERT))}
      {pastille(26, 160, 'N', NOIR)}{t(44, 165, 'nœud : amplitude nulle à tout instant', { a: 'start', size: 13, gras: true, fill: NOIR })}
      {pastille(26, 190, 'V', VERT)}{t(44, 195, 'ventre : amplitude maximale', { a: 'start', size: 13, gras: true, fill: VERT })}
      {t(150, 220, 'en pointillés : l’autre extrême du mouvement', { size: 12.5, fill: K.gris })}
    </g>);
}

// Carte 4 : distance entre deux nœuds = λ/2
export function SvgDistanceCarte() {
  const x0 = 34, w = 232, yc = 100, A = 32, n = 2, xn = i => x0 + w * i / n;
  return cadre('Deux nœuds consécutifs (ou deux ventres consécutifs) sont distants d’une demi-longueur d’onde : d égale lambda divisé par deux.', 244,
    <g>
      {t(150, 24, 'Distance entre deux nœuds', { size: 14.5, gras: true })}
      {poly(stat(x0, w, yc, A, n, 1), BLEU, 3.2)}{poly(stat(x0, w, yc, A, n, -1), BLEU, 1.8, { strokeDasharray: '5 4', opacity: 0.55 })}
      {[0, 1, 2].map(i => pastille(xn(i), yc, 'N', NOIR))}
      <path d={`M${xn(0)},146 v6 H${xn(2)} v-6`} fill="none" stroke={OR} strokeWidth="2.4"/>{t(xn(1), 172, 'λ', { size: 15, gras: true, fill: OR })}
      <path d={`M${xn(1)},180 v6 H${xn(2)} v-6`} fill="none" stroke={BLEU} strokeWidth="2.4"/>{t((xn(1) + xn(2)) / 2, 206, 'd', { size: 15, gras: true, fill: BLEU })}
      <FormuleSvg x={150} y={232} s={16} w={200} c={K.txt} parts={['d = ', { h: 'λ', b: '2' }]}/>
    </g>);
}

// Carte 5 : fréquences de résonance (observation : multiples de la plus basse)
export function SvgFrequencesCarte() {
  const x0 = 54, w = 150, A = 15;
  return cadre('Une corde fixée à un mur ne vibre fortement que pour certaines fréquences, toutes multiples de la plus basse : un fuseau, deux fuseaux, trois fuseaux.', 252,
    <g>
      {t(150, 24, 'Fréquences où la corde résonne', { size: 14.5, gras: true })}
      {[1, 2, 3].map((n, i) => { const yc = 70 + i * 56; return (<g key={n}>
        {poly(stat(x0, w, yc, A, n, 1), BLEU, 3)}{poly(stat(x0, w, yc, A, n, -1), BLEU, 1.6, { strokeDasharray: '4 3', opacity: 0.5 })}
        {t(24, yc + 5, `${n}`, { size: 15, gras: true, fill: K.gris })}{t(228, yc + 5, n === 1 ? 'f₁' : `${n} f₁`, { size: 15, gras: true, fill: OR })}
      </g>); })}
      {t(24, 44, 'fuseaux', { size: 12.5, fill: K.gris })}{t(228, 44, 'fréquence', { size: 12.5, fill: K.gris })}
      {t(150, 236, 'valeurs discrètes : f₁, 2f₁, 3f₁…', { size: 13, gras: true, fill: BLEU })}
    </g>);
}

// Carte 6 : milieu limité, extrémités fixes = nœuds
export function SvgMilieuLimiteCarte() {
  const x0 = 42, w = 216, yc = 100, A = 30;
  return cadre('Dans un milieu limité, l’onde est réfléchie aux extrémités. Une extrémité fixe est un nœud : la corde ne vibre fortement que si elle contient un nombre entier de fuseaux.', 238,
    <g>
      {t(150, 24, 'Milieu limité : nœuds aux extrémités', { size: 14.5, gras: true })}
      {mur(x0, 56, 88, 'g')}{mur(x0 + w, 56, 88, 'd')}
      {poly(stat(x0, w, yc, A, 2, 1), BLEU, 3.2)}{poly(stat(x0, w, yc, A, 2, -1), BLEU, 1.8, { strokeDasharray: '5 4', opacity: 0.55 })}
      {[0, 1, 2].map(i => pastille(x0 + w * i / 2, yc, 'N', NOIR))}
      {t(150, 172, 'extrémité fixe : nœud (la corde y est immobile)', { size: 13, gras: true, fill: NOIR })}
      {t(150, 194, 'réflexions aux extrémités : onde stationnaire', { size: 13, gras: true, fill: BLEU })}
      {t(150, 218, 'seulement pour certaines fréquences', { size: 12.5, fill: K.gris })}
    </g>);
}

// ---------- schémas neutres des exercices (480 de large) : situations sans valeur ni résultat ----------
const Cad = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 480 ${h}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={titre}>{children}</svg>
  </div>);
const corde = (x0, w, yc, A, n, c) => poly(stat(x0, w, yc, A, n, c), BLEU, 3.6);
// Corde secouée à la main, bout absorbé (onde progressive) ou fixé à un mur (onde stationnaire)
export function OstCorde({ bout = 'mur', n = 3, symboles = false }) {
  const x0 = 70, w = 340, yc = 100;
  return (
    <Cad h={196} titre={bout === 'mur' ? 'Corde secouée à la main et attachée à un mur' : 'Corde secouée à la main, dont l’autre bout est absorbé'}>
      <rect x="22" y={yc - 16} width="26" height="32" rx="9" fill="#fcd3b0" stroke="#d4915f" strokeWidth="2"/><text x="35" y={yc + 44} textAnchor="middle" fontSize="16" fill={K.gris}>main</text>
      {bout === 'mur'
        ? <g><rect x={x0 + w} y={yc - 52} width="22" height="104" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2"/><text x={x0 + w + 11} y={yc + 76} textAnchor="middle" fontSize="16" fill={K.gris}>mur</text>{corde(x0, w, yc, 30, n, 1)}{poly(stat(x0, w, yc, 30, n, -1), BLEU, 1.8, { strokeDasharray: '6 5', opacity: 0.5 })}</g>
        : <g><path d={`M${x0 + w - 4},${yc - 28} L${x0 + w + 44},${yc - 28} L${x0 + w + 36},${yc + 40} L${x0 + w},${yc + 40} Z`} fill="#fde68a" stroke="#b45309" strokeWidth="2"/><text x={x0 + w + 20} y={yc + 66} textAnchor="middle" fontSize="16" fill="#92400e">absorbeur</text>
          {poly(courbe(x0, w, u => yc - 22 * Math.sin(2 * Math.PI * 3 * u) * (u < 0.8 ? 1 : Math.cos(Math.PI / 2 * (u - 0.8) / 0.2) ** 2)), BLEU, 3.6)}{fleche(180, 280, 40, '#ea580c')}</g>}
      {symboles && <text x="240" y="186" textAnchor="middle" fontSize="16" fill={K.gris}>corde tendue, secouée à la main</text>}
    </Cad>);
}
// Onde stationnaire avec points repérés par des lettres (nœuds et ventres) : exercices de repérage
export function OstRepere({ n = 3, lettres = false }) {
  const x0 = 50, w = 380, yc = 96;
  return (
    <Cad h={172} titre="Onde stationnaire sur une corde, avec points repérés par des lettres">
      <rect x={x0 - 12} y={yc - 48} width="12" height="96" fill="#cbd5e1" stroke="#94a3b8"/><rect x={x0 + w} y={yc - 48} width="12" height="96" fill="#cbd5e1" stroke="#94a3b8"/>
      {corde(x0, w, yc, 34, n, 1)}{poly(stat(x0, w, yc, 34, n, -1), BLEU, 1.8, { strokeDasharray: '6 5', opacity: 0.5 })}
      {lettres && Array.from({ length: 2 * n + 1 }, (_, i) => <g key={i}><circle cx={x0 + w * i / (2 * n)} cy={yc + 66} r="12" fill={i % 2 ? VERT : NOIR}/><text x={x0 + w * i / (2 * n)} y={yc + 71} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">{'ABCDEFGHIJKLMNOP'[i]}</text><line x1={x0 + w * i / (2 * n)} x2={x0 + w * i / (2 * n)} y1={yc + 4} y2={yc + 52} stroke="#94a3b8" strokeDasharray="3 4"/></g>)}
    </Cad>);
}
