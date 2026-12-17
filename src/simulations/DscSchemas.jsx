// Schémas des cartes « À retenir » de la simulation 437 « Thermogramme DSC » (viewBox 300 de large, texte ≥ 12,5).
const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', VERT = '#15803d', ROUGE = '#dc2626';
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const Sub = ({ children }) => <tspan fontSize="0.74em" dy="0.3em">{children}</tspan>;
const Back = () => <tspan dy="-0.3em">{"\u200b"}</tspan>;
const halo = { paintOrder: 'stroke', stroke: '#f8fafc', strokeWidth: 4, strokeLinejoin: 'round' };
// courbe y = f(u), u de 0 à 1, dans le cadre [x0, x1] × [yb (bas), yh (haut)] ; f renvoie une valeur de 0 (bas) à 1 (haut)
const trace = (f, x0, x1, yb, yh) => Array.from({ length: 121 }, (_, k) => { const u = k / 120; return `${k ? 'L' : 'M'}${(x0 + u * (x1 - x0)).toFixed(1)} ${(yb - f(u) * (yb - yh)).toFixed(1)}`; }).join(' ');
const th = x => 0.5 + 0.5 * Math.tanh(x);
const g = (u, c, s) => Math.exp(-0.5 * ((u - c) / s) ** 2);
const Axes = ({ x0, x1, yb, yh, endo = true }) => <g>
  <path d={`M${x0} ${yh - 4} V${yb} H${x1 + 6}`} fill="none" stroke={GRIS} strokeWidth="1.6"/>
  <text x={x1 + 4} y={yb + 15} textAnchor="end" fontSize="12.5" fill={GRIS}>T</text>
  {endo && <g><path d={`M${x0 + 10} ${yh + 16} V${yh + 2} M${x0 + 6} ${yh + 7} L${x0 + 10} ${yh + 1} L${x0 + 14} ${yh + 7}`} stroke={ROUGE} strokeWidth="2" fill="none" strokeLinecap="round"/>
    <text x={x0 + 18} y={yh + 13} fontSize="12.5" fontWeight="700" fill={ROUGE}>endo</text></g>}
</g>;

// 1. Principe de la DSC
export const SvgRetenirPrincipe = () => (
  <Cadre h={172} label="Principe de la DSC : l’échantillon et un creuset de référence vide sont chauffés à la même vitesse ; l’appareil enregistre la différence de flux thermique φ à leur fournir, en fonction de la température.">
    {[[90, true, 'échantillon'], [210, false, 'référence vide']].map(([x, plein, n]) => <g key={n}>
      <path d={`M${x - 26} 54 L${x - 21} 84 H${x + 21} L${x + 26} 54`} fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/>
      {plein && <ellipse cx={x} cy="77" rx="14" ry="5" fill="#38bdf8" stroke={BLEU}/>}
      <text x={x} y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{n}</text>
      {[-12, 0, 12].map(d => <path key={d} d={`M${x + d} 118 V96 M${x + d - 4} 102 L${x + d} 95 L${x + d + 4} 102`} stroke={ROUGE} strokeWidth="2.2" fill="none" strokeLinecap="round"/>)}
    </g>)}
    <text x="150" y="138" textAnchor="middle" fontSize="13" fill={GRIS}>même montée en température</text>
    <text x="150" y="160" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK}>on mesure la différence de flux φ</text>
  </Cadre>);

// 2. Tg : un saut de la ligne de base
export const SvgRetenirSaut = () => (
  <Cadre h={178} label="Transition vitreuse sur un thermogramme : la ligne de base fait un saut, ce n’est pas un pic. En dessous de Tg le polymère est vitreux, rigide et cassant ; au-dessus il est caoutchouteux, souple.">
    <Axes x0={30} x1={270} yb={128} yh={28}/>
    <path d={trace(u => 0.18 + 0.05 * u + 0.42 * th((u - 0.5) / 0.05), 34, 266, 128, 28)} fill="none" stroke={INK} strokeWidth="2.6"/>
    <line x1="150" x2="150" y1="40" y2="128" stroke={BLEU} strokeDasharray="5 4"/>
    <text x="150" y="146" textAnchor="middle" fontSize="15" fontWeight="700" fill={BLEU}>T<Sub>g</Sub><Back/></text>
    <text x="88" y="70" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={BLEU}>vitreux</text><text x="88" y="85" textAnchor="middle" fontSize="12.5" fill={GRIS}>rigide, cassant</text>
    <text x="214" y="114" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>caoutchouteux</text><text x="214" y="129" textAnchor="middle" fontSize="12.5" fill={GRIS} style={halo}>souple</text>
    <text x="150" y="168" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK}>un saut de la ligne de base, pas un pic</text>
  </Cadre>);

// 3. Méthode des tangentes
export const SvgRetenirTangentes = () => {
  const f = u => 0.2 + 0.06 * u + 0.45 * th((u - 0.5) / 0.05), x0 = 30, x1 = 270, yb = 136, yh = 30;
  const Y = v => yb - v * (yb - yh), X = u => x0 + u * (x1 - x0);
  const av = u => 0.2 + 0.06 * u, ap = u => 0.65 + 0.06 * u, mi = u => 0.425 + 0.06 * u;
  return (
    <Cadre h={180} label="Méthode des tangentes : on prolonge la ligne de base avant et après le saut, on trace la droite à mi-hauteur entre les deux ; elle coupe la courbe à la température de transition vitreuse Tg.">
      <path d={trace(f, x0 + 4, x1 - 4, yb, yh)} fill="none" stroke={INK} strokeWidth="2.6"/>
      <line x1={X(0.05)} y1={Y(av(0.05))} x2={X(0.72)} y2={Y(av(0.72))} stroke={BLEU} strokeWidth="2" strokeDasharray="6 4"/>
      <line x1={X(0.28)} y1={Y(ap(0.28))} x2={X(0.95)} y2={Y(ap(0.95))} stroke={BLEU} strokeWidth="2" strokeDasharray="6 4"/>
      <line x1={X(0.36)} y1={Y(mi(0.36))} x2={X(0.64)} y2={Y(mi(0.64))} stroke={ORANGE} strokeWidth="2.6"/>
      <circle cx={X(0.5)} cy={Y(mi(0.5))} r="5" fill={ORANGE} stroke="#fff" strokeWidth="1.5"/>
      <line x1={X(0.5)} x2={X(0.5)} y1={Y(mi(0.5)) + 6} y2={yb} stroke={ORANGEF} strokeDasharray="4 3"/>
      <text x={X(0.5)} y={yb + 17} textAnchor="middle" fontSize="15" fontWeight="700" fill={ORANGEF}>T<Sub>g</Sub><Back/></text>
      <text x={X(0.66)} y={Y(mi(0.66)) + 5} fontSize="12.5" fontWeight="700" fill={ORANGEF} style={halo}>mi-hauteur</text>
      <text x={X(0.03)} y={Y(av(0.03)) - 10} fontSize="12.5" fill={BLEU} style={halo}>ligne de base avant</text>
      <text x={X(0.97)} y={Y(ap(0.97)) - 10} textAnchor="end" fontSize="12.5" fill={BLEU} style={halo}>ligne de base après</text>
      <text x="150" y="172" textAnchor="middle" fontSize="13" fill={GRIS}>deux tangentes, puis la droite à mi-hauteur</text>
    </Cadre>);
};

// 4. Cristallisation (exo) et fusion (endo)
export const SvgRetenirPics = () => (
  <Cadre h={190} label="Thermogramme d’un PET trempé, endothermique vers le haut : saut à Tg, pic de cristallisation vers le bas (exothermique) à Tc, pic de fusion vers le haut (endothermique) à Tf.">
    <Axes x0={28} x1={272} yb={130} yh={24}/>
    <path d={trace(u => 0.34 + 0.12 * th((u - 0.18) / 0.025) - 0.32 * g(u, 0.45, 0.035) + 0.5 * g(u, 0.82, 0.03), 32, 268, 130, 24)} fill="none" stroke={INK} strokeWidth="2.6"/>
    <text x={32 + 0.18 * 236} y="148" textAnchor="middle" fontSize="14" fontWeight="700" fill={BLEU}>T<Sub>g</Sub><Back/></text>
    <text x={32 + 0.45 * 236} y="148" textAnchor="middle" fontSize="14" fontWeight="700" fill={VERT}>T<Sub>c</Sub><Back/></text>
    <text x={32 + 0.82 * 236} y="148" textAnchor="middle" fontSize="14" fontWeight="700" fill={ROUGE}>T<Sub>f</Sub><Back/></text>
    <text x={32 + 0.45 * 236 + 14} y="112" fontSize="12.5" fill={VERT} fontWeight="700" style={halo}>exo</text>
    <text x="150" y="168" textAnchor="middle" fontSize="12.5" fill={INK}>cristallisation : pic exothermique</text>
    <text x="150" y="183" textAnchor="middle" fontSize="12.5" fill={INK}>fusion des cristaux : pic endothermique</text>
  </Cadre>);

// 5. Amorphe ou semi-cristallin
export const SvgRetenirAmorphe = () => (
  <Cadre h={192} label="Un polymère amorphe ne montre que le saut de Tg ; un polymère semi-cristallin montre un saut plus petit à Tg (zones amorphes) et un pic de fusion à Tf (zones cristallines).">
    <text x="150" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>amorphe</text>
    <path d={trace(u => 0.2 + 0.6 * th((u - 0.4) / 0.04), 40, 260, 80, 30)} fill="none" stroke={INK} strokeWidth="2.4"/>
    <text x={40 + 0.4 * 220 - 6} y="50" textAnchor="end" fontSize="13" fontWeight="700" fill={BLEU}>T<Sub>g</Sub><Back/></text>
    <line x1="20" x2="280" y1="94" y2="94" stroke="#e2e8f0"/>
    <text x="150" y="112" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>semi-cristallin</text>
    <path d={trace(u => 0.12 + 0.25 * th((u - 0.25) / 0.04) + 0.6 * g(u, 0.75, 0.03), 40, 260, 166, 118)} fill="none" stroke={INK} strokeWidth="2.4"/>
    <text x={40 + 0.25 * 220 - 6} y="152" textAnchor="end" fontSize="13" fontWeight="700" fill={BLEU}>T<Sub>g</Sub><Back/></text>
    <text x={40 + 0.75 * 220 + 14} y="128" fontSize="13" fontWeight="700" fill={ROUGE}>T<Sub>f</Sub><Back/></text>
    <text x="150" y="184" textAnchor="middle" fontSize="12.5" fill={GRIS}>T<Sub>g</Sub><Back/> : zones amorphes ; T<Sub>f</Sub><Back/> : zones cristallines</text>
  </Cadre>);

// 6. Plastifiant
export const SvgRetenirPlastifiant = () => (
  <Cadre h={178} label="Un plastifiant abaisse la température de transition vitreuse : la courbe du polymère plastifié fait son saut à plus basse température, et le saut est plus étalé.">
    <Axes x0={30} x1={270} yb={128} yh={26}/>
    <path d={trace(u => 0.2 + 0.45 * th((u - 0.65) / 0.04), 34, 266, 128, 26)} fill="none" stroke={INK} strokeWidth="2.6"/>
    <path d={trace(u => 0.12 + 0.45 * th((u - 0.32) / 0.07), 34, 266, 128, 26)} fill="none" stroke={VERT} strokeWidth="2.6" strokeDasharray="7 4"/>
    <path d="M196 58 H122" stroke={VERT} strokeWidth="2.6" fill="none"/><path d="M128 52 L118 58 L128 64 Z" fill={VERT}/>
    <text x={34 + 0.65 * 232} y="146" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>T<Sub>g</Sub><Back/></text>
    <text x={34 + 0.32 * 232} y="146" textAnchor="middle" fontSize="14" fontWeight="700" fill={VERT}>T<Sub>g</Sub><Back/> plastifié</text>
    <text x="150" y="168" textAnchor="middle" fontSize="13" fill={INK}>le plastifiant abaisse T<Sub>g</Sub><Back/> : plus souple</text>
  </Cadre>);
