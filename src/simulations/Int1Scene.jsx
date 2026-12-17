/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 426 « Forces et chute verticale : lois de Newton, frottements, puissance » (première STL, PCM).
import * as M from "./int1Modele";

export const COUL = { txt: '#0f172a', txt2: '#475569', bleu: '#1d4ed8', rouge: '#b91c1c', orange: '#c2410c', vert: '#15803d', violet: '#7e22ce', gris: '#475569' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;
/** Vecteur force de (x1, y1) à (x2, y2), nom fléché placé à (nx, ny). */
export function Vec({ x1, y1, x2, y2, c, nom, nx, ny, w = 3.4 }) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return null;
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * 11, by = y2 - uy * 11;
  return <g><line x1={x1} y1={y1} x2={bx} y2={by} stroke={c} strokeWidth={w} /><path d={`M ${x2} ${y2} L ${bx - uy * 6.5} ${by + ux * 6.5} L ${bx + uy * 6.5} ${by - ux * 6.5} Z`} fill={c} />
    {nom && <g><text x={nx} y={ny} textAnchor="middle" fontSize="16" fontWeight="800" fontStyle="italic" fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3 }}>{nom}</text><line x1={nx - 6} x2={nx + 6} y1={ny - 15} y2={ny - 15} stroke={c} strokeWidth="1.4" /><path d={`M ${nx + 8} ${ny - 15} l -4 -2.5 l 0 5 z`} fill={c} /></g>}</g>;
}

/** Chariot de supermarché vu de côté, avec les forces (échelle : k pixels par newton pour les forces horizontales). */
// sol : décalage (px) des repères du sol qui défilent vers la gauche quand le chariot avance (null : sol uni, comme avant).
export function Chariot({ F = 50, f = 20, m = 30, v = 0, forces = ['P', 'R', 'F', 'f'], echelleH = 1.6, label, noms = true, valeurP = false, sol = null }) {
  const cx = 230, cy = 140, P = m * M.G;
  const hP = 70, kh = echelleH;
  return (
    <svg viewBox="0 -4 480 232" style={stl(480)} role="img" aria-label={label || `Chariot de ${m} kg sur un sol horizontal : poids et réaction du sol verticaux${forces.includes('F') ? `, poussée de ${F} N vers la droite` : ''}${forces.includes('f') ? `, frottement de ${f} N vers la gauche` : ''}${v > 0 ? `, vitesse ${M.nbf(v, 1)} m/s vers la droite` : ''}.`}>
      <rect x="0" y="196" width="480" height="36" fill="#e2e8f0" /><line x1="0" x2="480" y1="196" y2="196" stroke="#94a3b8" strokeWidth="2" />
      {sol != null && Array.from({ length: 14 }, (_, i) => { const xs = ((i * 40 - sol) % 520 + 520) % 520 - 20; return <line key={i} x1={xs} x2={xs + 18} y1="212" y2="212" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />; })}
      {/* chariot */}
      <path d="M 170 92 L 300 92 L 288 160 L 182 160 Z" fill="#f1f5f9" stroke="#64748b" strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map(i => <line key={i} x1={186 + i * 20} y1="96" x2={190 + i * 18} y2="156" stroke="#cbd5e1" strokeWidth="1.5" />)}
      <line x1="300" y1="92" x2="330" y2="74" stroke="#64748b" strokeWidth="4" strokeLinecap="round" /><line x1="182" y1="160" x2="176" y2="182" stroke="#64748b" strokeWidth="3" /><line x1="288" y1="160" x2="294" y2="182" stroke="#64748b" strokeWidth="3" />
      <circle cx="176" cy="188" r="8" fill="#0f172a" /><circle cx="294" cy="188" r="8" fill="#0f172a" />
      <circle cx={cx} cy={cy} r="4.5" fill={COUL.txt} />
      {forces.includes('P') && <Vec x1={cx} y1={cy} x2={cx} y2={cy + hP} c={COUL.bleu} nom={noms ? 'P' : null} nx={cx - 18} ny={cy + hP - 4} />}
      {forces.includes('R') && <Vec x1={cx} y1={cy} x2={cx} y2={cy - hP} c={COUL.vert} nom={noms ? 'R' : null} nx={cx - 18} ny={cy - hP + 16} />}
      {forces.includes('F') && F > 0 && <Vec x1={cx} y1={cy} x2={cx + F * kh} y2={cy} c={COUL.orange} nom={noms ? 'F' : null} nx={cx + F * kh / 2} ny={cy - 10} />}
      {forces.includes('f') && f > 0 && <Vec x1={cx} y1={cy} x2={cx - f * kh} y2={cy} c={COUL.rouge} nom={noms ? 'f' : null} nx={cx - f * kh / 2} ny={cy - 10} />}
      {v > 0 && <g><Vec x1={340} y1={30} x2={340 + Math.min(110, v * 30)} y2={30} c="#334155" w={2.4} /><T x={340} y={20} s={13} c={COUL.txt2} a="start">sens du mouvement</T></g>}
      {valeurP && <T x={466} y={220} s={13} c={COUL.txt2} a="end" w={600}>P ≈ {M.nbf(P, 0)} N (non à l’échelle)</T>}
    </svg>);
}

/** Colonne de chute verticale (axe Oz vers le bas) : objet, forces P, Π, f, à la date t. */
// descente (0 à 1) : la bille descend dans la colonne (fraction de la hauteur de chute affichée) ; traces : positions passées [0 à 1]
// (chronophotographie à intervalles de temps égaux). Sans descente : bille au milieu, comme avant.
export function Colonne({ objet = 'bille', milieu = 'vide', t = 0.5, pts = null, label, noms = true, k = 1, descente = null, traces = [], tMin = 0.05 }) {
  const o = M.OBJETS[objet], mi = M.MILIEUX[milieu], tab = pts || M.chute(o, mi, Math.max(tMin, t));
  const last = tab[tab.length - 1], v = last[1];
  const fo = M.forcesChute(o, mi, v), ref = fo.P;
  const L = p => Math.max(0, Math.min(90, 70 * p / ref * k));
  const fond = milieu === 'huile' ? '#fef9c3' : milieu === 'air' ? '#f0f9ff' : '#f8fafc';
  const yHaut = 78, yBas = 168, x = 200, y = descente == null ? 120 : yHaut + Math.max(0, Math.min(1, descente)) * (yBas - yHaut);
  const rB = objet === 'balle' ? 22 : objet === 'bille' ? 13 : 8;
  return (
    <svg viewBox="0 0 480 250" style={stl(480)} role="img" aria-label={label || `${o.nom} en chute dans ${milieu === 'vide' ? 'le vide' : milieu === 'air' ? 'l’air' : 'l’huile'} : poids vers le bas${fo.Pi > ref * 0.01 ? ', poussée d’Archimède vers le haut' : ''}${fo.f > ref * 0.01 ? ', frottement vers le haut' : ''} ; vitesse ${M.nbf(v, v < 1 ? 3 : 1)} m/s.`}>
      <rect x="120" y="10" width="160" height="230" rx="10" fill={fond} stroke="#94a3b8" strokeWidth="2" />
      <T x={200} y={34} s={13} c={COUL.txt2} w={600}>{mi.nom}</T>
      <line x1="300" y1="40" x2="300" y2="220" stroke="#64748b" strokeWidth="1.5" /><path d="M 300 226 l -5 -10 l 10 0 z" fill="#64748b" /><T x={312} y={232} s={13} c={COUL.txt2} a="start">z</T>
      {traces.map((d, i) => <circle key={i} cx={x} cy={yHaut + d * (yBas - yHaut)} r={rB} fill="none" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="3 3" />)}
      <circle cx={x} cy={y} r={rB} fill={objet === 'balle' ? '#fde68a' : objet === 'bille' ? '#94a3b8' : '#bae6fd'} stroke="#334155" strokeWidth="1.5" />
      <Vec x1={x} y1={y} x2={x} y2={y + L(fo.P)} c={COUL.bleu} nom={noms ? 'P' : null} nx={x - 20} ny={y + L(fo.P) - 2} />
      {fo.Pi > ref * 0.08 && <Vec x1={x - 6} y1={y} x2={x - 6} y2={y - L(fo.Pi)} c={COUL.violet} nom={noms ? 'Π' : null} nx={x - 26} ny={y - L(fo.Pi) + 14} />}
      {fo.f > ref * 0.01 && <Vec x1={x + 6} y1={y} x2={x + 6} y2={y - L(fo.f)} c={COUL.rouge} nom={noms ? 'f' : null} nx={x + 26} ny={y - L(fo.f) + 14} />}
      <T x={390} y={110} s={13} c={COUL.txt2} w={600}>v = {M.nbf(v, v < 1 ? 3 : 1)} m/s</T>
      <T x={390} y={132} s={13} c={COUL.txt2} w={600}>t = {M.nbf(last[0], last[0] > 0 && last[0] < 0.1 ? 4 : 2)} s</T>
    </svg>);
}

/** Graphe v(t) générique avec plusieurs courbes [{ pts: [[t, v]], couleur, tirets, nom }] */
// couper : la courbe s'arrête au bord haut du cadre (au lieu d'y rester collée, ce qui ferait croire à une vitesse constante).
// point : { t, v, couleur, dv } point représentatif à la date t, avec ses lignes de rappel vers les axes.
export function GrapheV({ courbes, tMax, vMax, tPas = 0.5, vPas = 5, label, yNom = 'v (m/s)', couper = false, point = null }) {
  const dec = p => (p >= 1 - 1e-9 ? 0 : p >= 0.1 - 1e-9 ? 1 : p >= 0.01 - 1e-9 ? 2 : 3);
  const x0 = dec(vPas) >= 3 ? 70 : 58, x1 = 462, y0 = 22, y1 = 214, X = t => x0 + t / tMax * (x1 - x0), Y = v => y1 - Math.min(v, vMax * 1.03) / vMax * (y1 - y0);
  const garde = pts => { if (!couper) return pts; const i = pts.findIndex(p => p[1] > vMax); if (i < 0) return pts; if (i === 0) return []; const [ta, va] = pts[i - 1], [tb, vb] = pts[i]; return [...pts.slice(0, i), [ta + (vMax - va) / (vb - va) * (tb - ta), vMax]]; };
  const sort = couper && courbes.some(c => c.pts.some(p => p[1] > vMax));
  const pt = point && point.v <= vMax * 1.0001 ? point : null;
  return (
    <svg viewBox="0 0 480 262" style={stl(480)} role="img" aria-label={label || 'Vitesse en fonction du temps.'}>
      {Array.from({ length: Math.floor(vMax / vPas + 1e-9) + 1 }, (_, i) => i * vPas).map(v => <g key={v}><line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0" /><text x={x0 - 8} y={Y(v) + 5} textAnchor="end" fontSize="14" fill={COUL.txt2}>{M.nbf(v, dec(vPas))}</text></g>)}
      {Array.from({ length: Math.floor(tMax / tPas + 1e-9) + 1 }, (_, i) => i * tPas).map(t => <text key={t} x={X(t)} y={y1 + 20} textAnchor="middle" fontSize="14" fill={COUL.txt2}>{M.nbf(t, dec(tPas))}</text>)}
      <line x1={x0} x2={x1} y1={y1} y2={y1} stroke="#64748b" /><line x1={x0} x2={x0} y1={y0} y2={y1} stroke="#64748b" />
      {courbes.map((c, i) => <g key={i}><polyline points={garde(c.pts.filter((_, k) => k % Math.max(1, Math.floor(c.pts.length / 300)) === 0 || k === c.pts.length - 1)).map(([t, v]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')} fill="none" stroke={c.couleur} strokeWidth="3" strokeDasharray={c.tirets ? '7 5' : ''} />
        {c.nom && <T x={c.nx} y={c.ny} s={13} c={c.couleur} a="start">{c.nom}</T>}</g>)}
      {sort && <T x={x1 - 4} y={y1 - 8} s={12.5} c={COUL.txt2} a="end" w={600}>au-delà de {M.nbf(vMax, dec(vPas))} m/s : hors du cadre</T>}
      {pt && <g>
        <line x1={X(pt.t)} x2={X(pt.t)} y1={Y(pt.v)} y2={y1} stroke={pt.couleur} strokeWidth="1.4" strokeDasharray="4 3" />
        <line x1={x0} x2={X(pt.t)} y1={Y(pt.v)} y2={Y(pt.v)} stroke={pt.couleur} strokeWidth="1.4" strokeDasharray="4 3" />
        <circle cx={X(pt.t)} cy={Y(pt.v)} r="7" fill="white" stroke={pt.couleur} strokeWidth="3" />
        <T x={X(pt.t) > x1 - 130 ? X(pt.t) - 12 : X(pt.t) + 12} y={Math.max(Y(pt.v) - 12, y0 + 14)} s={13} c={pt.couleur} a={X(pt.t) > x1 - 130 ? 'end' : 'start'}>v = {M.nbf(pt.v, pt.dv ?? 1)} m/s</T>
      </g>}
      <text x={16} y={(y0 + y1) / 2} fontSize="13.5" fill={COUL.txt2} textAnchor="middle" transform={`rotate(-90 16 ${(y0 + y1) / 2})`}>{yNom}</text>
      <text x={(x0 + x1) / 2} y={254} fontSize="13.5" fill={COUL.txt2} textAnchor="middle">temps t (s)</text>
    </svg>);
}

/** Cycliste stylisé sur une route, avec force de frottement de l'air et barres d'énergie. */
export function Cycliste({ v = 5, m = 80, f = 15, label, ec = true }) {
  const E = M.ec(m, v), hE = Math.min(150, E / 2000 * 150);
  return (
    <svg viewBox="0 0 480 220" style={stl(480)} role="img" aria-label={label || `Cycliste de ${m} kg avec son vélo à ${M.nbf(v, 1)} m/s${ec ? ` : énergie cinétique ${M.nbf(E, 0)} J` : ''} ; frottement de l’air ${M.nbf(f, 0)} N opposé au mouvement.`}>
      <rect x="0" y="176" width="480" height="44" fill="#e2e8f0" /><line x1="0" x2="480" y1="176" y2="176" stroke="#94a3b8" strokeWidth="2" />
      <circle cx="120" cy="150" r="24" fill="none" stroke="#0f172a" strokeWidth="3.5" /><circle cx="210" cy="150" r="24" fill="none" stroke="#0f172a" strokeWidth="3.5" />
      <path d="M 120 150 L 152 110 L 196 110 L 210 150 M 152 110 L 165 150 L 196 110 M 196 110 L 200 96 M 152 110 L 148 100" fill="none" stroke={COUL.bleu} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="170" cy="56" r="11" fill="#fde68a" stroke="#334155" /><path d="M 166 68 L 156 100 L 165 150 M 158 90 L 198 98 M 156 100 L 176 128 L 170 150" fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <Vec x1={165} y1={30} x2={165 - Math.min(120, f * 4)} y2={30} c={COUL.rouge} nom="f" nx={165 - Math.min(120, f * 2)} ny={22} />
      {ec && <><rect x="380" y={170 - hE} width="40" height={hE} fill={COUL.orange} opacity="0.85" /><rect x="380" y="20" width="40" height="150" fill="none" stroke="#94a3b8" />
      <T x={400} y={196} s={13} c={COUL.orange}>Ec = {M.nbf(E, 0)} J</T></>}
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteInertie() {
  return (
    <svg viewBox="0 0 300 216" style={cs} role="img" aria-label="Principe d’inertie : si les forces se compensent, le système est immobile ou en mouvement rectiligne uniforme, et réciproquement.">
      <T x={150} y={20} s={14}>forces qui se compensent</T>
      <circle cx="150" cy="96" r="5" fill={COUL.txt} />
      <Vec x1={150} y1={96} x2={150} y2={150} c={COUL.bleu} nom={null} /><Vec x1={150} y1={96} x2={150} y2={42} c={COUL.vert} nom={null} />
      <Vec x1={150} y1={96} x2={214} y2={96} c={COUL.orange} nom={null} /><Vec x1={150} y1={96} x2={86} y2={96} c={COUL.rouge} nom={null} />
      <T x={150} y={176} s={12.5} w={600}>somme des forces nulle ⇔</T><T x={150} y={198} s={12.5} w={600}>repos ou mouvement rectiligne uniforme</T>
    </svg>);
}
export function CarteNewton() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Deuxième loi de Newton : la somme des forces vaut m × a ; sur une courte durée, la variation de vitesse vaut environ la somme des forces divisée par la masse, multipliée par Δt, dans le sens de la somme des forces.">
      <T x={150} y={20} s={14}>2ᵉ loi de Newton</T>
      <T x={150} y={60} s={17} c={COUL.bleu}>ΣF = m × a</T>
      <T x={150} y={98} s={14} c={COUL.orange} w={600}>Δv ≈ (ΣF divisé par m) × Δt</T>
      <Vec x1={60} y1={140} x2={140} y2={140} c={COUL.orange} nom={null} /><T x={100} y={130} s={12} c={COUL.orange}>ΣF</T>
      <Vec x1={170} y1={140} x2={250} y2={140} c="#334155" nom={null} /><T x={210} y={130} s={12} c="#334155">Δv</T>
      <T x={150} y={184} s={12.5} w={600}>Δv a le sens de la somme des forces</T><T x={150} y={204} s={12} c={COUL.txt2} w={600}>(référentiel terrestre, supposé galiléen)</T>
    </svg>);
}
export function CarteChute() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Chute libre : seul le poids agit, a = g ; lâché sans vitesse, v = g t et z = ½ g t², quelle que soit la masse.">
      <T x={150} y={20} s={14}>chute libre (seul le poids)</T>
      <T x={150} y={56} s={15} c={COUL.bleu}>a = g ≈ 9,8 m/s²</T>
      <T x={150} y={86} s={15} c={COUL.bleu}>v = g × t</T>
      <T x={150} y={116} s={15} c={COUL.bleu}>z = ½ × g × t²</T>
      <T x={150} y={156} s={12.5} w={600}>axe Oz vers le bas, lâché sans vitesse</T>
      <T x={150} y={180} s={12.5} w={600}>ne dépend pas de la masse</T>
    </svg>);
}
export function CarteLimite() {
  return (
    <svg viewBox="0 0 300 216" style={cs} role="img" aria-label="Chute avec frottement : le frottement augmente avec la vitesse ; quand poids, poussée d’Archimède et frottement se compensent, la vitesse devient constante (vitesse limite).">
      <T x={150} y={20} s={14}>vitesse limite</T>
      <line x1="30" x2="290" y1="150" y2="150" stroke="#64748b" /><line x1="30" x2="30" y1="34" y2="150" stroke="#64748b" />
      <line x1="30" y1="150" x2="140" y2="40" stroke={COUL.bleu} strokeWidth="2" strokeDasharray="6 4" /><path d="M 30 150 Q 112 72 180 66 L 290 66" fill="none" stroke={COUL.violet} strokeWidth="3" />
      <T x={110} y={46} s={12} c={COUL.bleu} a="end">chute libre</T><T x={200} y={58} s={12} c={COUL.violet} a="start">v limite</T>
      <T x={150} y={180} s={12.5} w={600}>P = Π + f : forces compensées</T><T x={150} y={200} s={12.5} w={600}>la vitesse ne change plus</T>
    </svg>);
}
export function CarteEnergie() {
  return (
    <svg viewBox="0 0 300 216" style={cs} role="img" aria-label="Énergie cinétique : Ec = ½ m v² ; la variation d’énergie cinétique égale la somme des travaux des forces ; puissance moyenne 𝒫 : travail divisé par la durée ; à vitesse constante, 𝒫 = f × v.">
      <T x={150} y={22} s={14}>énergie et puissance</T>
      <T x={150} y={56} s={15} c={COUL.orange}>Ec = ½ × m × v²</T>
      <T x={150} y={88} s={14} c={COUL.txt} w={600}>ΔEc = somme des travaux W</T>
      <T x={150} y={118} s={14} c={COUL.txt} w={600}>W = F × AB × cos α</T>
      <T x={150} y={150} s={14} c={COUL.bleu} w={600}>𝒫 = W divisé par Δt (en watts)</T>
      <T x={150} y={182} s={13} c={COUL.rouge} w={600}>vitesse constante : 𝒫 = f × v</T>
    </svg>);
}
