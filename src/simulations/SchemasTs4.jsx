// Schémas simples des exercices « Réaliser » de la terminale STL (spectroscopies) : lecture d'un spectre RMN intégré, droite d'étalonnage.
const ENCRE = '#1e293b', GRIS = '#64748b', BLEU = '#0369a1', ORANGE = '#c2410c';
const fr = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const Texte = ({ x, y, s = 15, c = ENCRE, a = 'middle', w = 600, children }) => <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontWeight={w} fontFamily="inherit">{children}</text>;

// Spectre RMN du proton schématique : un pic par signal (position δ) et la courbe d'intégration en marches (hauteur de chaque palier en mm).
export function SpectreRmnPaliers({ signaux }) {
  const dmax = Math.ceil(Math.max(...signaux.map(s => s.d)) + 0.4), X = d => 30 + (dmax - d) / dmax * 420;
  const total = signaux.reduce((t, s) => t + s.h, 0), ech = 78 / total;
  const tri = [...signaux].sort((a, b) => b.d - a.d);
  let niveau = 0; const pts = [`30,128`]; const marches = [];
  tri.forEach(s => { const x = X(s.d), y0 = 128 - niveau * ech; niveau += s.h; const y1 = 128 - niveau * ech; pts.push(`${x - 6},${y0}`, `${x + 6},${y1}`); marches.push({ x, y0, y1, h: s.h }); });
  pts.push('450,' + (128 - niveau * ech));
  return (
    <svg viewBox="0 0 480 266" width="100%" role="img" aria-label="Spectre RMN du proton avec la courbe d’intégration : un pic par signal et un palier par signal" style={{ display: 'block', maxWidth: 520, margin: '0 auto' }}>
      <Texte x="240" y="22" s={16} c={GRIS} w={700}>Spectre RMN ¹H et courbe d’intégration</Texte>
      <polyline points={pts.join(' ')} fill="none" stroke={ORANGE} strokeWidth="3" />
      {marches.map((m, i) => <Texte key={i} x={m.x - 10} y={m.y0 - m.y1 < 22 ? m.y1 - 7 : (m.y0 + m.y1) / 2 + 5} s={15} c={ORANGE} a="end">{fr(m.h)} mm</Texte>)}
      {tri.map((s, i) => <g key={i}><line x1={X(s.d)} y1="212" x2={X(s.d)} y2="160" stroke={BLEU} strokeWidth="3" /><Texte x={X(s.d)} y="153" s={15} c={BLEU}>{fr(s.d, 2)}</Texte></g>)}
      <line x1="24" y1="212" x2="456" y2="212" stroke={ENCRE} strokeWidth="2.5" />
      {Array.from({ length: dmax + 1 }, (_, k) => <g key={k}><line x1={X(k)} y1="212" x2={X(k)} y2="219" stroke={ENCRE} strokeWidth="2" /><Texte x={X(k)} y="238" s={15} w={500}>{k}</Texte></g>)}
      <Texte x="240" y="262" s={15} c={GRIS} w={500}>δ (ppm)</Texte>
    </svg>);
}

// Droite d'étalonnage : points mesurés (concentration, absorbance) et droite passant par l'origine ; trait horizontal de la solution à doser.
export function DroiteEtalonnage({ pts, Ax, unite = 'mg/L' }) {
  const cmax = Math.max(...pts.map(p => p[0])), amax = Math.max(1, Math.ceil(Math.max(...pts.map(p => p[1]), Ax || 0) * 10) / 10);
  const X = c => 60 + c / cmax * 380, Y = a => 190 - a / amax * 150;
  const k = (pts[pts.length - 1][1] - pts[0][1]) / (pts[pts.length - 1][0] - pts[0][0]);
  return (
    <svg viewBox="0 0 480 250" width="100%" role="img" aria-label="Droite d’étalonnage : absorbance en fonction de la concentration des solutions étalons" style={{ display: 'block', maxWidth: 520, margin: '0 auto' }}>
      <Texte x="240" y="22" s={16} c={GRIS} w={700}>Droite d’étalonnage : A en fonction de c</Texte>
      <line x1="60" y1="190" x2="450" y2="190" stroke={ENCRE} strokeWidth="2.5" /><line x1="60" y1="190" x2="60" y2="34" stroke={ENCRE} strokeWidth="2.5" />
      <line x1={X(0)} y1={Y(0)} x2={X(cmax)} y2={Y(k * cmax)} stroke={GRIS} strokeWidth="2" strokeDasharray="6 5" />
      {Ax != null && <g><line x1="60" y1={Y(Ax)} x2="440" y2={Y(Ax)} stroke={ORANGE} strokeWidth="2.5" strokeDasharray="3 4" /><Texte x="444" y={Y(Ax) - 7} s={15} c={ORANGE} a="end">solution diluée : A = {fr(Ax, 3)}</Texte></g>}
      {pts.map(([c, a], i) => <circle key={i} cx={X(c)} cy={Y(a)} r="6" fill={BLEU} />)}
      {pts.map(([c], i) => <g key={i}><line x1={X(c)} y1="190" x2={X(c)} y2="196" stroke={ENCRE} strokeWidth="2" /><Texte x={X(c)} y="214" s={15} w={500}>{fr(c)}</Texte></g>)}
      {Array.from({ length: Math.round(amax * 5) + 1 }, (_, i) => i * 0.2).filter(v => v <= amax + 1e-9).map((v, i) => <g key={i}><line x1="54" y1={Y(v)} x2="60" y2={Y(v)} stroke={ENCRE} strokeWidth="2" /><Texte x="48" y={Y(v) + 5} s={15} a="end" w={500}>{fr(v)}</Texte></g>)}
      <Texte x="250" y="240" s={15} c={GRIS} w={500}>c ({unite})</Texte><Texte x="22" y="34" s={16} c={GRIS} w={700}>A</Texte>
    </svg>);
}
