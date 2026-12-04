// Schémas simples des exercices de calcul (REA) de chapitres BTS : couleur (diagramme xy, plan a*b*, filtres en série) et plan de mélange.
// Ils ne donnent jamais un résultat : ils montrent seulement où se lisent les grandeurs de l'énoncé.
import React from 'react';

const ENCRE = '#0f172a', GRIS = '#64748b', FOND = '#f8fafc';
const boite = { border: '1px solid #e2e8f0', borderRadius: 8, background: FOND, padding: 6, margin: '8px 0' };
const Texte = ({ x, y, s = 13, c = ENCRE, a = 'middle', w, children }) => <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontWeight={w}>{children}</text>;

// ── Diagramme de chromaticité CIE 1931 : lieu spectral, blanc W, couleur P et point D sur la courbe ──
const LIEU = [[380, 0.1741, 0.0050], [460, 0.1440, 0.0297], [480, 0.0913, 0.1327], [490, 0.0454, 0.2950], [500, 0.0082, 0.5384], [510, 0.0139, 0.7502], [520, 0.0743, 0.8338], [540, 0.2296, 0.7543], [560, 0.3731, 0.6245], [580, 0.5125, 0.4866], [600, 0.6270, 0.3725], [620, 0.6915, 0.3083], [700, 0.7347, 0.2653]];
const W = { x: 0.313, y: 0.329 };
export function SchemaXyy({ lam = 580, p = 0.5 }) {
  const X = x => 30 + x * 340, Y = y => 250 - y * 270;
  const D = (LIEU.find(l => l[0] === lam) || LIEU[9]).slice(1);
  const P = [W.x + p * (D[0] - W.x), W.y + p * (D[1] - W.y)];
  const courbe = LIEU.map(([, x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ');
  const repere = [[460, 'l', 'r'], [520, 'l', 'l'], [580, 'r', 'r'], [620, 'r', 'r']];
  return (
    <div style={boite} data-schema="xyy">
      <svg viewBox="0 0 400 280" role="img" aria-label="Diagramme de chromaticité : lieu spectral, point blanc W, couleur P et point D de la courbe où la droite WP la rencontre" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <path d={`${courbe} Z`} fill="#eef2ff" stroke={ENCRE} strokeWidth="2" strokeLinejoin="round" />
        <line x1={X(0)} y1={Y(0)} x2={X(0.8)} y2={Y(0)} stroke="#cbd5e1" /><line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(0.9)} stroke="#cbd5e1" />
        <Texte x={X(0.8)} y={Y(0) + 14} s={12} c={GRIS} a="end">x</Texte><Texte x={X(0) - 4} y={Y(0.9) + 4} s={12} c={GRIS} a="end">y</Texte>
        {repere.map(([l, , cote]) => { const d = LIEU.find(q => q[0] === l); return d ? <Texte key={l} x={X(d[1]) + (cote === 'l' ? -8 : 8)} y={Y(d[2]) + 4} s={12} c={GRIS} a={cote === 'l' ? 'end' : 'start'}>{l} nm</Texte> : null; })}
        <line x1={X(W.x)} y1={Y(W.y)} x2={X(D[0])} y2={Y(D[1])} stroke="#2563eb" strokeWidth="2" strokeDasharray="6 4" />
        <circle cx={X(W.x)} cy={Y(W.y)} r="5" fill="#fff" stroke={ENCRE} strokeWidth="2.5" /><Texte x={X(W.x) - 10} y={Y(W.y) + 18} s={14} w="700">W</Texte>
        <circle cx={X(P[0])} cy={Y(P[1])} r="5.5" fill="#f97316" stroke={ENCRE} strokeWidth="2" /><Texte x={X(P[0]) + 12} y={Y(P[1]) + 18} s={14} w="700">P</Texte>
        <circle cx={X(D[0])} cy={Y(D[1])} r="5" fill="#2563eb" stroke={ENCRE} strokeWidth="2" /><Texte x={X(D[0]) + (D[0] > 0.3 ? 10 : -10)} y={Y(D[1]) - 8} s={14} w="700" a={D[0] > 0.3 ? 'start' : 'end'}>D</Texte>
        <Texte x="200" y="274" s={12} c={GRIS}>schéma non à l’échelle ; W, P et D sont alignés</Texte>
      </svg>
    </div>);
}

// ── Plan (a*, b*) du système L*a*b* : chroma et angle de teinte ──
export function SchemaLab() {
  return (
    <div style={boite} data-schema="lab">
      <svg viewBox="0 0 400 250" role="img" aria-label="Plan a* b* : le point du lot, son chroma C* (distance à l’axe des gris) et son angle de teinte h mesuré depuis l’axe +a*" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <defs><marker id="flLab" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={ENCRE} /></marker></defs>
        <line x1="30" y1="130" x2="370" y2="130" stroke={GRIS} strokeWidth="2" markerEnd="url(#flLab)" /><line x1="200" y1="240" x2="200" y2="12" stroke={GRIS} strokeWidth="2" markerEnd="url(#flLab)" />
        <Texte x="372" y="150" s={14} w="700" a="end">+a* (rouge)</Texte><Texte x="28" y="150" s={13} c={GRIS} a="start">−a* (vert)</Texte>
        <Texte x="208" y="22" s={14} w="700" a="start">+b* (jaune)</Texte><Texte x="208" y="238" s={13} c={GRIS} a="start">−b* (bleu)</Texte>
        <line x1="200" y1="130" x2="300" y2="62" stroke="#f97316" strokeWidth="3" />
        <path d="M250 130 A50 50 0 0 0 242 102" fill="none" stroke="#2563eb" strokeWidth="2.5" />
        <circle cx="300" cy="62" r="6" fill="#f97316" stroke={ENCRE} strokeWidth="2" /><Texte x="312" y="58" s={14} w="700" a="start">lot</Texte>
        <Texte x="232" y="84" s={14} c="#c2410c" w="700" a="end">C*</Texte><Texte x="262" y="118" s={14} c="#1d4ed8" w="700" a="start">h</Texte>
        <circle cx="200" cy="130" r="4" fill={ENCRE} /><Texte x="192" y="146" s={12} c={GRIS} a="end">gris</Texte>
        <Texte x="200" y="248" s={12} c={GRIS}>schéma non à l’échelle ; L* se lit sur un troisième axe, perpendiculaire à ce plan</Texte>
      </svg>
    </div>);
}

// ── Deux filtres colorés en série devant une lampe blanche ──
export function SchemaFiltres() {
  const Fl = ({ x1, x2, y = 110, nom }) => <g><line x1={x1} y1={y} x2={x2} y2={y} stroke={ENCRE} strokeWidth="2.5" markerEnd="url(#flFi)" />{nom && <Texte x={(x1 + x2) / 2} y={y - 8} s={13}>{nom}</Texte>}</g>;
  return (
    <div style={boite} data-schema="filtres">
      <svg viewBox="0 0 400 200" role="img" aria-label="Une lampe blanche éclaire un premier filtre de transmittance T1, puis un second filtre de transmittance T2, puis un détecteur" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <defs><marker id="flFi" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={ENCRE} /></marker></defs>
        <circle cx="42" cy="110" r="22" fill="#fef9c3" stroke={ENCRE} strokeWidth="2.5" /><Texte x="42" y="150" s={13}>lampe</Texte><Texte x="42" y="166" s={13}>blanche</Texte>
        <Fl x1="68" x2="132" nom="I₀" />
        <rect x="138" y="70" width="34" height="80" rx="4" fill="#fde047" stroke={ENCRE} strokeWidth="2.5" /><Texte x="155" y="168" s={13}>filtre 1</Texte><Texte x="155" y="62" s={14} w="700">T₁</Texte>
        <Fl x1="176" x2="226" nom="I₁" />
        <rect x="232" y="70" width="34" height="80" rx="4" fill="#67e8f9" stroke={ENCRE} strokeWidth="2.5" /><Texte x="249" y="168" s={13}>filtre 2</Texte><Texte x="249" y="62" s={14} w="700">T₂</Texte>
        <Fl x1="270" x2="320" nom="I₂" />
        <rect x="326" y="86" width="40" height="48" rx="6" fill="#fff" stroke={ENCRE} strokeWidth="2.5" /><Texte x="346" y="114" s={13}>cap-</Texte><Texte x="346" y="128" s={13}>teur</Texte>
        <Texte x="200" y="194" s={12} c={GRIS}>I est l’intensité lumineuse à la longueur d’onde étudiée</Texte>
      </svg>
    </div>);
}

// ── Triangle de mélange A, B, C : sommets (corps purs), milieux d'arêtes, centre ──
export function SchemaTernaire() {
  const A = [200, 28], B = [50, 220], C = [350, 220];
  const mil = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], c0 = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const pt = (P, k, r = 6) => <circle key={k} cx={P[0]} cy={P[1]} r={r} fill="#fff" stroke={ENCRE} strokeWidth="2.5" />;
  return (
    <div style={boite} data-schema="ternaire">
      <svg viewBox="0 0 400 262" role="img" aria-label="Triangle de mélange des corps gras A, B et C : un sommet est un corps pur, le milieu d’une arête un mélange à parts égales de deux corps, le centre un mélange des trois" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <polygon points={`${A} ${B} ${C}`} fill="#f1f5f9" stroke={ENCRE} strokeWidth="2.5" strokeLinejoin="round" />
        {[A, B, C, mil(A, B), mil(B, C), mil(A, C), c0].map((P, i) => pt(P, i, i < 3 ? 7 : 6))}
        <Texte x={A[0]} y={A[1] - 12} s={15} w="700">A</Texte><Texte x={B[0] - 12} y={B[1] + 6} s={15} w="700" a="end">B</Texte><Texte x={C[0] + 12} y={C[1] + 6} s={15} w="700" a="start">C</Texte>
        <Texte x={mil(A, B)[0] - 12} y={mil(A, B)[1] + 4} s={12} c={GRIS} a="end">AB</Texte><Texte x={mil(A, C)[0] + 12} y={mil(A, C)[1] + 4} s={12} c={GRIS} a="start">AC</Texte><Texte x={mil(B, C)[0]} y={mil(B, C)[1] + 20} s={12} c={GRIS}>BC</Texte>
        <Texte x={c0[0]} y={c0[1] + 22} s={12} c={GRIS}>centre</Texte>
        <Texte x="200" y="258" s={12} c={GRIS}>sommet : corps pur ; milieu d’arête : parts égales de deux corps</Texte>
      </svg>
    </div>);
}
