// Dessins des exercices de chimie : chaque élément n'apparaît qu'une fois la ligne qui le donne remplie.
const GRIS = '#475569', ENCRE = '#0f172a', ORANGE = '#c2410c', VERT = '#15803d', BLEU = '#0b4f94';
const Txt = ({ x, y, a = 'start', c = ENCRE, s = 14, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c}>{children}</text>;
const Cadre = ({ h, label, children }) => <svg viewBox={`0 0 320 ${h}`} className="ae-schema" role="img" aria-label={label}>{children}</svg>;

// bécher et, dessous, ce que l'on a trouvé. textes : [nom, valeur, ligne ou null] ; depot : ligne qui fait apparaître le solide
function Becher({ s, su }) {
  const depot = s.depot && su(s.depot);
  return <Cadre h={130 + s.textes.length * 24} label={s.solide ? `Un bécher avec ${s.solide}.` : "Un bécher contenant la solution."}>
    <path d="M112 16V100Q112 112 124 112H196Q208 112 208 100V16" fill="none" stroke={GRIS} strokeWidth="3"/>
    <path d="M114 40H206V100Q206 110 196 110H124Q114 110 114 100Z" fill="#bfdbfe"/>
    {[[132, 62], [160, 56], [188, 70], [146, 84], [176, 90]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill={BLEU}/>)}
    {depot && <path d="M115 100Q130 88 145 98Q160 86 178 96Q192 90 205 101Q204 110 196 110H124Q116 110 115 100Z" fill="#e2e8f0" stroke={GRIS} strokeWidth="1.5"/>}
    <Txt x={220} y={106} c={GRIS} s={13}>{s.solide}</Txt>
    {s.textes.map(([nom, v, l], i) => <Txt key={i} x={160} y={136 + i * 24} a="middle" s={v.length > 36 ? 12 : 14} c={!l ? ENCRE : su(l) ? VERT : ORANGE}>{nom ? `${nom} = ` : ''}{!l || su(l) ? v : '?'}</Txt>)}
  </Cadre>;
}

// axe des pH de 0 à 14. marques : [pH, texte, ligne] ; zones (domaine où le solide existe) : [de, à, nom, ligne]
function Axe({ s, su }) {
  const X = p => 20 + (Math.max(0, Math.min(14, p)) / 14) * 280, haut = 14 + s.zones.length * 26;
  return <Cadre h={haut + 74} label="Un axe des pH, avec les zones où chaque solide existe.">
    {s.zones.map(([de, a, nom, l], i) => su(l) && <g key={nom}><rect x={X(de)} y={10 + i * 26} width={X(a) - X(de)} height="20" rx="4" fill={i ? '#ede9fe' : '#dbeafe'}/><Txt x={X(a) - 6} y={25 + i * 26} a="end" s={12}>{nom}</Txt></g>)}
    <path d={`M14 ${haut + 8}H308`} stroke={GRIS} strokeWidth="2.5"/><polygon points={`314,${haut + 8} 304,${haut + 3} 304,${haut + 13}`} fill={GRIS}/>
    {[0, 7, 14].map(p => <g key={p}><path d={`M${X(p)} ${haut + 3}v10`} stroke={GRIS} strokeWidth="2"/><Txt x={X(p)} y={haut + 28} a="middle" s={12}>{p}</Txt></g>)}
    <Txt x={312} y={haut} a="end" s={12} c={GRIS}>pH</Txt>
    {s.marques.map(([p, t, l], i) => (!l || su(l)) && <g key={t}><circle cx={X(p)} cy={haut + 8} r="5" fill={l ? VERT : ORANGE}/><Txt x={Math.max(40, Math.min(280, X(p)))} y={haut + 46 + (i % 2) * 18} a="middle" s={12.5} c={l ? VERT : ORANGE}>{t}</Txt></g>)}
  </Cadre>;
}

function Recrist({ s, su }) {
  const max = s.sc * 1.12, Y = v => 140 - (v / max) * 122;
  return <Cadre h={170} label="Courbe de solubilité en fonction de la température.">
    <path d="M46 8V140H308" fill="none" stroke={GRIS} strokeWidth="2.5"/>
    <path d={`M80 ${Y(s.sf)}Q190 ${Y(s.sf + (s.sc - s.sf) * 0.25)} 268 ${Y(s.sc)}`} fill="none" stroke={BLEU} strokeWidth="3"/>
    <circle cx="80" cy={Y(s.sf)} r="5" fill={BLEU}/><circle cx="268" cy={Y(s.sc)} r="5" fill={BLEU}/>
    <Txt x={80} y={158} a="middle" s={12}>{s.Tf} °C</Txt><Txt x={268} y={158} a="middle" s={12}>{s.Tc} °C</Txt><Txt x={52} y={16} s={12} c={GRIS}>solubilité</Txt>
    <Txt x={86} y={Y(s.sf) - 9} s={12}>{s.sf.toLocaleString('fr-FR')} g</Txt><Txt x={260} y={Y(s.sc) - 4} a="end" s={12}>{s.sc.toLocaleString('fr-FR')} g</Txt>
    {su('cristaux') && <g><path d={`M274 ${Y(s.sc)}V${Y(s.sf)}`} stroke={VERT} strokeWidth="4"/><Txt x={266} y={(Y(s.sc) + Y(s.sf)) / 2 + 5} a="end" c={VERT} s={12}>se dépose</Txt></g>}
  </Cadre>;
}

// courbe de titrage pH = f(V) : équivalence et demi-équivalence marquées quand elles sont trouvées
function Titrage({ s, su }) {
  const X = V => 46 + (V / (2 * s.Ve)) * 260, Y = p => 148 - (p / 14) * 132, y0 = s.pKa ? Y(s.pKa - 1.6) : Y(2), ym = s.pKa ? Y(s.pKa) : Y(2.4);
  return <Cadre h={176} label="Courbe de titrage : le pH en fonction du volume de soude versé.">
    <path d="M46 10V148H312" fill="none" stroke={GRIS} strokeWidth="2.5"/><Txt x={40} y={16} a="end" s={12} c={GRIS}>pH</Txt><Txt x={310} y={170} a="end" s={12} c={GRIS}>V soude</Txt>
    <path d={`M46 ${y0}C${X(s.Ve * 0.2)} ${ym} ${X(s.Ve * 0.55)} ${ym} ${X(s.Ve * 0.85)} ${Y(Math.max(s.pHe - 2.2, 3.5))}S${X(s.Ve * 0.98)} ${Y(s.pHe - 1)} ${X(s.Ve)} ${Y(s.pHe)}S${X(s.Ve * 1.1)} ${Y(12)} ${X(s.Ve * 1.3)} ${Y(12.2)}L306 ${Y(12.6)}`} fill="none" stroke={BLEU} strokeWidth="3"/>
    <path d={`M${X(s.Ve)} ${Y(s.pHe)}V148`} stroke={ORANGE} strokeDasharray="4 4" strokeWidth="2"/><circle cx={X(s.Ve)} cy={Y(s.pHe)} r="5" fill={ORANGE}/><Txt x={X(s.Ve)} y={164} a="middle" s={12} c={ORANGE}>Ve</Txt>
    {su('demi') && s.pKa && <g><path d={`M46 ${Y(s.pKa)}H${X(s.Ve / 2)}V148`} fill="none" stroke={VERT} strokeDasharray="4 4" strokeWidth="2"/><Txt x={50} y={Y(s.pKa) - 6} s={12} c={VERT}>pKa</Txt><Txt x={X(s.Ve / 2)} y={164} a="middle" s={12} c={VERT}>Ve/2</Txt></g>}
  </Cadre>;
}

// allure de σ = f(V versé) : chaque demi-droite apparaît quand sa ligne est trouvée
function Sigma({ s, su }) {
  const [[p1, l1], [p2, l2]] = s.pentes, xe = 172, y0 = { baisse: 50, monte: 128 }[p1], ye = { baisse: p2 === 'fort' ? 112 : 86, monte: 82 }[p1];
  const yf = p2 === 'fort' ? 24 : ye - 52;
  return <Cadre h={170} label="Allure de la conductivité en fonction du volume versé.">
    <path d="M46 10V142H312" fill="none" stroke={GRIS} strokeWidth="2.5"/><Txt x={40} y={16} a="end" s={12} c={GRIS}>σ</Txt><Txt x={310} y={162} a="end" s={12} c={GRIS}>V versé</Txt>
    <path d={`M${xe} 142V${ye}`} stroke={ORANGE} strokeDasharray="4 4" strokeWidth="2"/><Txt x={xe} y={158} a="middle" s={12} c={ORANGE}>Ve</Txt>
    {su(l1) ? <path d={`M50 ${y0}L${xe} ${ye}`} stroke={BLEU} strokeWidth="3"/> : <Txt x={108} y={76} a="middle" s={18} c={GRIS}>?</Txt>}
    {su(l2) ? <path d={`M${xe} ${ye}L298 ${yf}`} stroke={BLEU} strokeWidth="3"/> : <Txt x={240} y={76} a="middle" s={18} c={GRIS}>?</Txt>}
    <circle cx={xe} cy={ye} r="5" fill={ORANGE}/>
  </Cadre>;
}

// droite d'étalonnage σ = k·c, avec la lecture de la concentration inconnue
function Etalonnage({ s, su }) {
  const smax = Math.max(s.s1, s.sx) * 1.2, cx = s.c1 * s.sx / s.s1;
  const X = c => 46 + (c / (s.c1 * smax / s.s1)) * 260, Y = g => 142 - (g / smax) * 128;
  return <Cadre h={170} label="Droite d’étalonnage en fonction de la concentration.">
    <path d="M46 10V142H312" fill="none" stroke={GRIS} strokeWidth="2.5"/><Txt x={40} y={16} a="end" s={12} c={GRIS}>{s.y || 'σ'}</Txt><Txt x={310} y={162} a="end" s={12} c={GRIS}>c</Txt>
    <path d={`M46 142L${X(s.c1 * smax / s.s1)} ${Y(smax)}`} stroke={BLEU} strokeWidth="3"/>
    <circle cx={X(s.c1)} cy={Y(s.s1)} r="5" fill={BLEU}/>
    <path d={`M46 ${Y(s.sx)}H${X(cx)}`} stroke={ORANGE} strokeDasharray="4 4" strokeWidth="2"/>
    {su(s.ligne || 'diluee') && <g><path d={`M${X(cx)} ${Y(s.sx)}V142`} stroke={VERT} strokeDasharray="4 4" strokeWidth="2"/><Txt x={X(cx)} y={158} a="middle" s={12} c={VERT}>{s.x || 'c diluée'}</Txt></g>}
  </Cadre>;
}

// échelle de potentiels : chaque couple à sa hauteur
function Potentiels({ s, su }) {
  const vals = s.marques.map(m => m[1]), min = Math.min(...vals) - 0.25, max = Math.max(...vals) + 0.25;
  const Y = E => 158 - ((E - min) / (max - min)) * 138;
  const ordre = s.marques.map((m, i) => ({ m, i, y: Y(m[1]) })).sort((a, b) => a.y - b.y);
  ordre.forEach((o, k) => { o.t = k ? Math.max(o.y, ordre[k - 1].t + 20) : o.y; });
  return <Cadre h={186} label="Échelle des potentiels en volts.">
    <path d="M60 172V10M54 18l6-10 6 10" fill="none" stroke={GRIS} strokeWidth="2.5"/><Txt x={48} y={16} a="end" s={12} c={GRIS}>E (V)</Txt>
    {ordre.map(({ m: [nom, E, l], i, y, t }) => <g key={i}>
      <circle cx={60} cy={y} r="5" fill={!l || su(l) ? BLEU : ORANGE}/><path d={`M66 ${y}L92 ${t}`} stroke={GRIS} strokeWidth="1.5"/>
      <Txt x={96} y={t + 4} s={13} c={!l ? ENCRE : su(l) ? VERT : ORANGE}>{!l || su(l) ? `${nom} : ${E < 0 ? '−' : ''}${Math.abs(E).toFixed(2).replace('.', ',')}` : `${nom} : ?`}</Txt>
    </g>)}
  </Cadre>;
}

// cuve à électrolyse : générateur, deux électrodes, ce qui se forme à chacune
function Electrolyseur({ s, su }) {
  const t = ([texte, l], x) => <Txt x={x} y={182} a="middle" s={13} c={!l ? ENCRE : su(l) ? VERT : ORANGE}>{!l || su(l) ? texte : '?'}</Txt>;
  return <Cadre h={194} label="Cuve à électrolyse reliée à un générateur.">
    <rect x="128" y="8" width="64" height="30" rx="4" fill="none" stroke={ENCRE} strokeWidth="2.5"/><Txt x={140} y={29} a="middle" s={18}>+</Txt><Txt x={180} y={29} a="middle" s={18}>−</Txt>
    <path d="M128 23H96V76M192 23H224V76" fill="none" stroke={ENCRE} strokeWidth="2.5"/>
    <path d="M62 70V152Q62 160 70 160H250Q258 160 258 152V70" fill="none" stroke={ENCRE} strokeWidth="3"/>
    <rect x="65" y="100" width="190" height="57" fill={BLEU} opacity=".18"/>
    <rect x="89" y="76" width="14" height="70" fill={GRIS}/><rect x="217" y="76" width="14" height="70" fill={GRIS}/>
    {t(s.anode, 96)}{t(s.cathode, 224)}
  </Cadre>;
}

// spectre RMN : un signal par groupe (0 à 12 ppm, de droite à gauche), traits du multiplet, hauteur selon l'intégration
function Rmn({ s, su }) {
  const max = Math.max(...s.pics.map(p => p[2])), X = d => 300 - (d / 12) * 260;
  const tout = s.pics.every(p => !p[3] || su(p[3]));
  return <Cadre h={170} label="Spectre RMN du proton.">
    <path d="M30 138H308" stroke={GRIS} strokeWidth="2.5"/>{[0, 2, 4, 6, 8, 10, 12].map(d => <g key={d}><path d={`M${X(d)} 138v6`} stroke={GRIS}/><Txt x={X(d)} y={156} a="middle" s={11} c={GRIS}>{d}</Txt></g>)}
    <Txt x={20} y={166} s={11} c={GRIS}>δ (ppm)</Txt>
    {!tout ? <Txt x={160} y={80} a="middle" s={20} c={GRIS}>?</Txt> : s.pics.map(([d, n, i], j) => Array.from({ length: n }, (_, t) => {
      const c = [...Array(n)].map((_, r) => { let x = 1; for (let q = 0; q < r; q++) x = x * (n - 1 - q) / (q + 1); return x; }), h = 24 + 80 * (i / max) * c[t] / Math.max(...c);
      return <path key={`${j}-${t}`} d={`M${X(d) + (t - (n - 1) / 2) * 4} 138v-${h}`} stroke={BLEU} strokeWidth="2"/>;
    }))}
  </Cadre>;
}

// bande du visible et position de la radiation
function Spectre({ s }) {
  const X = l => 24 + (Math.log10(Math.min(10000, Math.max(100, l))) - 2) / 2 * 272;
  return <Cadre h={90} label="Position de la radiation sur le spectre.">
    <rect x={X(100)} y="28" width={X(400) - X(100)} height="22" fill="#8b5cf6" opacity=".35"/><rect x={X(400)} y="28" width={X(800) - X(400)} height="22" fill={VERT} opacity=".35"/><rect x={X(800)} y="28" width={X(10000) - X(800)} height="22" fill={ORANGE} opacity=".35"/>
    <Txt x={(X(100) + X(400)) / 2} y={20} a="middle" s={12}>UV</Txt><Txt x={(X(400) + X(800)) / 2} y={20} a="middle" s={12}>visible</Txt><Txt x={(X(800) + X(10000)) / 2} y={20} a="middle" s={12}>IR</Txt>
    <path d={`M${X(s.l)} 24V58`} stroke={ENCRE} strokeWidth="3"/><Txt x={Math.min(230, Math.max(90, X(s.l)))} y={76} a="middle" s={13}>{s.texte || `${s.l} nm`}</Txt>
  </Cadre>;
}

// spectre infrarouge : bandes vers le bas, nombre d'onde décroissant vers la droite
function Ir({ s }) {
  const X = k => 40 + ((4000 - k) / 2600) * 260;
  return <Cadre h={150} label="Spectre infrarouge simplifié.">
    <path d="M36 16V116H308" fill="none" stroke={GRIS} strokeWidth="2.5"/><Txt x={308} y={145} a="end" s={11} c={GRIS}>nombre d’onde (cm⁻¹)</Txt>
    {[4000, 3000, 2000, 1500].map(k => <g key={k}><path d={`M${X(k)} 116v6`} stroke={GRIS}/><Txt x={X(k)} y={132} a="middle" s={11} c={GRIS}>{k}</Txt></g>)}
    <path d="M40 28H300" stroke={BLEU} strokeWidth="2" opacity=".25"/>
    {s.bandes.map(([k, f], i) => { const w = f === 'large' ? 34 : 9; return <path key={i} d={`M${X(k) - w} 28Q${X(k)} ${f === 'large' ? 130 : 160} ${X(k) + w} 28`} fill="none" stroke={BLEU} strokeWidth="2.5"/>; })}
  </Cadre>;
}

// plaque de chromatographie : ligne de dépôt, front du solvant, taches du réactif, du mélange et du produit
function Ccm({ s, su }) {
  const Y = d => 150 - (d / s.S) * 120;
  return <Cadre h={180} label="Plaque de chromatographie sur couche mince.">
    <rect x="90" y="10" width="140" height="156" fill="none" stroke={ENCRE} strokeWidth="2"/>
    <path d={`M90 ${Y(0)}H230`} stroke={GRIS} strokeWidth="2"/><path d={`M90 ${Y(s.S)}H230`} stroke={BLEU} strokeDasharray="5 4" strokeWidth="2"/><Txt x={236} y={Y(s.S) + 4} s={11} c={BLEU}>front</Txt>
    {[[120, [s.R]], [160, [s.R, s.P]], [200, [s.P]]].map(([x, ds], i) => ds.map(d => <ellipse key={`${i}-${d}`} cx={x} cy={Y(d)} rx="9" ry="6" fill={su('rf') && d === s.P ? VERT : ORANGE}/>))}
    {['R', 'M', 'P'].map((t, i) => <Txt key={t} x={120 + 40 * i} y={179} a="middle" s={12}>{t}</Txt>)}
  </Cadre>;
}

// oscillation x(t) : amortie selon s.amorti (0 : sinusoïde)
function Oscillation({ s }) {
  const pts = Array.from({ length: 241 }, (_, i) => {
    const t = (i / 240) * 4, a = s.amorti;
    let y = Math.cos(2 * Math.PI * t) * Math.exp(-a * t);
    if (a >= 3) y = a >= 8 ? Math.exp(-0.9 * t) : (1 + 4 * t) * Math.exp(-4 * t);
    return `${i ? 'L' : 'M'}${40 + i * 1.1} ${70 - 52 * y}`;
  }).join('');
  return <Cadre h={140} label="Oscillation en fonction du temps.">
    <path d="M40 10V132M40 70H312" stroke={GRIS} strokeWidth="2"/><Txt x={312} y={86} a="end" s={11} c={GRIS}>t</Txt><Txt x={34} y={18} a="end" s={11} c={GRIS}>x</Txt>
    <path d={pts} fill="none" stroke={BLEU} strokeWidth="2.5"/>
  </Cadre>;
}

// courbe de résonance : amplitude en fonction de la fréquence, bande à A max / √2
function Resonance({ s, su }) {
  const q = s.f0 / (s.f2 - s.f1), X = r => 40 + ((r - 0.6) / 0.8) * 260, A = r => 1 / Math.sqrt(1 + (2 * q * (r - 1)) ** 2);
  const d = Array.from({ length: 201 }, (_, i) => { const r = 0.6 + (i / 200) * 0.8; return `${i ? 'L' : 'M'}${X(r)} ${130 - 110 * A(r)}`; }).join('');
  return <Cadre h={164} label="Courbe de résonance.">
    <path d="M40 10V130H312" fill="none" stroke={GRIS} strokeWidth="2.5"/><Txt x={312} y={156} a="end" s={11} c={GRIS}>fréquence</Txt>
    <path d={d} fill="none" stroke={BLEU} strokeWidth="2.5"/>
    <path d={`M40 ${130 - 110 / Math.SQRT2}H300`} stroke={ORANGE} strokeDasharray="4 4"/>
    <Txt x={X(1)} y={146} a="middle" s={12}>f0</Txt>
    {su('bande') && <path d={`M${X(1 - 0.5 / q)} ${130 - 110 / Math.SQRT2}H${X(1 + 0.5 / q)}`} stroke={VERT} strokeWidth="4"/>}
  </Cadre>;
}

// mode propre : fuseaux d'une corde, ou enveloppe de l'air dans un tuyau ouvert ou fermé
function Stationnaire({ s }) {
  const x0 = 40, L = 240, tuyau = s.forme !== 'corde';
  const amp = u => s.forme === 'corde' ? Math.sin(s.n * Math.PI * u) : s.forme === 'ouvert' ? Math.cos(Math.PI * u) : Math.sin(Math.PI * u / 2);
  const d = sg => Array.from({ length: 121 }, (_, i) => { const u = i / 120; return `${i ? 'L' : 'M'}${x0 + u * L} ${55 - sg * 32 * amp(u)}`; }).join('');
  return <Cadre h={110} label={tuyau ? 'Mode fondamental d’un tuyau.' : `Corde vibrant en ${s.n} fuseaux.`}>
    {tuyau && <g stroke={ENCRE} strokeWidth="2.5" fill="none"><path d={`M${x0} 14H${x0 + L}M${x0} 96H${x0 + L}`}/>{s.forme === 'ferme' && <path d={`M${x0} 14V96`}/>}</g>}
    <path d={d(1)} fill="none" stroke={BLEU} strokeWidth="2.5"/><path d={d(-1)} fill="none" stroke={BLEU} strokeWidth="2.5" strokeDasharray="5 4"/>
    {!tuyau && [0, 1].map(e => <rect key={e} x={x0 - 6 + e * L} y="43" width="8" height="24" fill={ENCRE}/>)}
  </Cadre>;
}

// dioptre : rayon incident, réfléchi ou réfracté suivant l'angle limite ; le réfracté apparaît quand son angle ou la conclusion est trouvé
function Refraction({ s, su }) {
  const s2 = s.n1 * Math.sin(s.i1 * Math.PI / 180) / s.n2, total = s2 >= 1, i2 = total ? 0 : Math.asin(s2), a = s.i1 * Math.PI / 180;
  const montre = su('angle') && su('conclusion') && su('indice'), R = 62;
  return <Cadre h={160} label="Un rayon lumineux arrive sur la surface entre deux milieux.">
    <rect x="20" y="80" width="280" height="76" fill={BLEU} opacity=".14"/><path d="M20 80H300" stroke={ENCRE} strokeWidth="2"/><path d="M160 10V152" stroke={GRIS} strokeDasharray="5 4"/>
    <path d={`M${160 - R * Math.sin(a)} ${80 - R * Math.cos(a)}L160 80`} stroke={ORANGE} strokeWidth="3"/>
    {montre ? <path d={total ? `M160 80L${160 + R * Math.sin(a)} ${80 - R * Math.cos(a)}` : `M160 80L${160 + R * Math.sin(i2)} ${80 + R * Math.cos(i2)}`} stroke={ORANGE} strokeWidth="3"/> : <Txt x={196} y={112} a="middle" s={18} c={GRIS}>?</Txt>}
    <Txt x={28} y={22} s={12}>n1</Txt><Txt x={28} y={148} s={12}>n2</Txt>
  </Cadre>;
}

// télescope de Newton : miroir concave, petit miroir plan, oculaire sur le côté
function Telescope() {
  return <Cadre h={150} label="Télescope de Newton : miroir concave, miroir plan incliné et oculaire.">
    <path d="M30 40H288M30 120H288" stroke={ENCRE} strokeWidth="2.5"/><path d="M288 40Q306 80 288 120" fill="none" stroke={BLEU} strokeWidth="5"/>
    <path d="M30 56H295L120 74V140M30 104H295L120 86V140" fill="none" stroke={ORANGE} strokeWidth="1.8"/>
    <path d="M108 68L134 94" stroke={BLEU} strokeWidth="4"/><rect x="104" y="128" width="32" height="12" fill="none" stroke={ENCRE} strokeWidth="2.5"/>
    <Txt x={250} y={32} s={11} c={GRIS}>miroir concave</Txt><Txt x={140} y={144} s={11} c={GRIS}>oculaire</Txt>
  </Cadre>;
}

// deux taches de diffraction : séparées ou confondues, révélées par la conclusion
function Airy({ s, su }) {
  const d = s.separation === null ? 0 : s.separation === 'oui' ? 56 : 14, montre = su('conclusion');
  return <Cadre h={120} label="Taches de diffraction.">
    <rect x="60" y="10" width="200" height="100" rx="8" fill={ENCRE}/>
    {s.separation === null ? <circle cx="160" cy="60" r="20" fill="#fff" opacity=".85"/> : montre ? [-1, 1].map(i => <circle key={i} cx={160 + i * d / 2} cy="60" r="20" fill="#fff" opacity=".65"/>) : <Txt x={160} y={66} a="middle" s={22} c="#fff">?</Txt>}
    {s.separation === null && <circle cx="160" cy="60" r="34" fill="none" stroke="#fff" strokeWidth="3" opacity=".3"/>}
  </Cadre>;
}

const DESSINS = { telescope: Telescope, airy: Airy, refraction: Refraction, stationnaire: Stationnaire, oscillation: Oscillation, resonance: Resonance, ccm: Ccm, rmn: Rmn, spectre: Spectre, ir: Ir, electrolyseur: Electrolyseur, potentiels: Potentiels, becher: Becher, axe: Axe, recrist: Recrist, titrage: Titrage, sigma: Sigma, etalonnage: Etalonnage };
export const estChimie = type => type in DESSINS;   // eslint-disable-line react-refresh/only-export-components
export function SchemaChimie({ s, su }) { const D = DESSINS[s.type]; return <D s={s} su={su}/>; }
