// Schémas des cartes « À retenir » de la simulation 431 « Dureté d'une eau par l'EDTA » (viewBox 300 de large, texte ≥ 12,5).
const BLEU = '#0369a1', ORANGEF = '#c2410c', ROUGE = '#dc2626', VERT = '#15803d', GRIS = '#475569', INK = '#0f172a', VIOLET = '#7c3aed';
const ROSE = 'rgb(190,92,138)', BLEUNET = 'rgb(88,131,233)';
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const Fl = ({ x1, y1, x2, y2, c = GRIS }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
  return <g><line x1={x1} y1={y1} x2={x2 - Math.cos(a) * 6} y2={y2 - Math.sin(a) * 6} stroke={c} strokeWidth="2.2"/>
    <path d={`M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} z`} fill={c}/></g>;
};
const Erlen = ({ x, y, c, w = 64 }) => (<g>
  <path d={`M${x - 9} ${y} h18 v16 l${w / 2 - 9} ${w * 0.62} a5 5 0 0 1 -4 7 h-${w - 8} a5 5 0 0 1 -4 -7 l${w / 2 - 9} -${w * 0.62} z`} fill="#fff" stroke="#64748b" strokeWidth="1.5"/>
  <path d={`M${x - w / 2 + 10} ${y + 16 + w * 0.36} h${w - 20} l${8} ${w * 0.26} a5 5 0 0 1 -4 7 h-${w - 8} a5 5 0 0 1 -4 -7 z`} fill={c}/>
</g>);

// 2. Un ion pour une molécule d'EDTA
export const SvgRetenirUnPourUn = () => (
  <Cadre h={188} label="Chaque ion calcium ou magnésium réagit avec une molécule d’EDTA. À l’équivalence, la quantité d’EDTA versée est égale à la somme des quantités d’ions calcium et magnésium.">
    {[['Ca²⁺', 52], ['Mg²⁺', 102]].map(([ion, y]) => <g key={ion}>
      <circle cx="40" cy={y} r="17" fill="#ede9fe" stroke={VIOLET} strokeWidth="1.8"/><text x="40" y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#5b21b6">{ion}</text>
      <text x="70" y={y + 5} fontSize="16" fontWeight="700" fill={INK}>+</text>
      <rect x="86" y={y - 15} width="58" height="30" rx="8" fill="#e0f2fe" stroke={BLEU}/><text x="115" y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={BLEU}>1 EDTA</text>
      <Fl x1={152} y1={y} x2={186} y2={y}/>
      <rect x="192" y={y - 15} width="96" height="30" rx="8" fill="#f5f3ff" stroke={VIOLET}/><text x="240" y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#5b21b6">complexe 1 : 1</text>
    </g>)}
    <text x="150" y="20" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK}>Un ion, une molécule d’EDTA</text>
    <rect x="18" y="136" width="264" height="40" rx="10" fill="#fff7ed" stroke="#f59e0b"/>
    <text x="150" y="153" textAnchor="middle" fontSize="13" fontWeight="700" fill={ORANGEF}>à l’équivalence :</text>
    <text x="150" y="170" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>n(EDTA) = n(Ca²⁺) + n(Mg²⁺)</text>
  </Cadre>);

// 3. L'indicateur NET
export const SvgRetenirIndicateur = () => (
  <Cadre h={196} label="Indicateur noir ériochrome T à pH 10 : rose violacé tant qu’il reste des ions magnésium libres (complexe avec l’indicateur), bleu quand l’EDTA les a tous pris.">
    <Erlen x={70} y={40} c={ROSE} w={78}/><Erlen x={230} y={40} c={BLEUNET} w={78}/>
    <Fl x1={118} y1={84} x2={180} y2={84} c={GRIS}/>
    <text x="150" y="72" textAnchor="middle" fontSize="12.5" fill={GRIS}>une goutte</text>
    <text x="70" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9d174d">rose violacé</text>
    <text x="230" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">bleu</text>
    <text x="70" y="148" textAnchor="middle" fontSize="12.5" fill={INK}>Mg²⁺ lié au NET</text>
    <text x="70" y="164" textAnchor="middle" fontSize="12.5" fill={GRIS}>avant l’équivalence</text>
    <text x="230" y="148" textAnchor="middle" fontSize="12.5" fill={INK}>NET libre</text>
    <text x="230" y="164" textAnchor="middle" fontSize="12.5" fill={GRIS}>après l’équivalence</text>
    <text x="150" y="186" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>on note V au premier bleu franc</text>
  </Cadre>);

// 4. Le degré français
export const SvgRetenirDegre = () => (
  <Cadre h={168} label="Un degré français correspond à 1,0 fois 10 puissance moins 4 mole par litre d’ions calcium et magnésium, soit 10 milligrammes par litre de carbonate de calcium.">
    <text x="150" y="26" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK}>Titre hydrotimétrique (TH)</text>
    <rect x="22" y="40" width="256" height="44" rx="10" fill="#e0f2fe" stroke={BLEU}/>
    <text x="150" y="68" textAnchor="middle" fontSize="15" fontWeight="700" fill={BLEU}>1 °f = 1,0 × 10⁻⁴ mol/L</text>
    <text x="150" y="106" textAnchor="middle" fontSize="13" fill={INK}>d’ions Ca²⁺ + Mg²⁺ (= 10 mg/L de CaCO₃)</text>
    <Fl x1={70} y1={130} x2={230} y2={130} c={GRIS}/>
    <text x="64" y="150" textAnchor="middle" fontSize="12.5" fill={GRIS}>mol/L × 10⁴</text><text x="236" y="150" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={BLEU}>TH en °f</text>
  </Cadre>);

// 5. Le pH du tampon
export const SvgRetenirPH = () => {
  const c = (vv, k) => { const p = []; for (let v = 0; v <= 1.3; v += 0.02) p.push(`${30 + v * 180},${150 - 85 / (1 + Math.exp(-(v - vv) * k))}`); return p.join(' '); };
  return (
    <Cadre h={196} label="À pH 10, la courbe saute à l’équivalence et l’indicateur vire au bon moment ; à pH 8, le saut est plus petit et l’indicateur vire trop tôt.">
      <line x1="30" x2="270" y1="150" y2="150" stroke={GRIS}/><line x1="30" x2="30" y1="44" y2="150" stroke={GRIS}/>
      <line x1="210" x2="210" y1="44" y2="150" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4"/><text x="214" y="58" fontSize="12.5" fontWeight="700" fill={ORANGEF}>équivalence</text>
      <polyline points={c(1, 40)} fill="none" stroke={VERT} strokeWidth="3"/><polyline points={c(0.82, 9)} fill="none" stroke={ROUGE} strokeWidth="3" strokeDasharray="6 4"/>
      <text x="48" y="80" fontSize="13" fontWeight="700" fill={VERT}>pH 10 : virage juste</text>
      <text x="48" y="100" fontSize="13" fontWeight="700" fill={ROUGE}>pH 8 : virage trop tôt</text>
      <text x="150" y="170" textAnchor="middle" fontSize="12.5" fill={GRIS}>V d’EDTA versé</text>
      <text x="150" y="26" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK}>Le tampon fixe le pH à 10</text>
      <text x="150" y="188" textAnchor="middle" fontSize="12.5" fill={GRIS}>milieu plus acide : complexes moins stables</text>
    </Cadre>);
};

// 6. Le calcium seul
export const SvgRetenirCalcium = ({ sansReponse = false }) => (
  <Cadre h={196} label="Deux titrages : à pH 10, on dose calcium et magnésium ; à pH 12 à 13, le magnésium précipite en hydroxyde et on dose le calcium seul. Le magnésium est la différence.">
    <Erlen x={70} y={36} c="#e9d5ff" w={74}/><Erlen x={230} y={36} c="#e9d5ff" w={74}/>
    {[[214, 96], [226, 100], [240, 95], [232, 92], [248, 99]].map(([x, y], i) => <circle key={i} cx={x} cy={y + 2} r="3.2" fill="#fff" stroke={GRIS}/>)}
    <text x="70" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>pH 10 : V₁</text>
    <text x="230" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>pH 12 à 13 : V₂</text>
    <text x="70" y="140" textAnchor="middle" fontSize="12.5" fill={INK}>Ca²⁺ + Mg²⁺</text>
    <text x="230" y="140" textAnchor="middle" fontSize="12.5" fill={INK}>Ca²⁺ seul</text>
    <text x="230" y="156" textAnchor="middle" fontSize="12.5" fill={GRIS}>Mg(OH)₂ précipite</text>
    {!sansReponse && <rect x="40" y="164" width="220" height="26" rx="8" fill="#fff7ed" stroke="#f59e0b"/>}
    {!sansReponse && <text x="150" y="182" textAnchor="middle" fontSize="13" fontWeight="700" fill={ORANGEF}>Mg²⁺ dosé par V₁ − V₂</text>}
  </Cadre>);
