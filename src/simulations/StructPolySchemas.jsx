// Schémas des cartes « À retenir » de la simulation 438 « De la structure aux propriétés » (viewBox 300 de large, texte ≥ 12,5).
const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', ROUGE = '#dc2626';
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const onde = (x0, y0, n = 9, pas = 11, a = 5, ph = 0) => Array.from({ length: n }, (_, k) => `${k ? 'L' : 'M'}${(x0 + k * pas).toFixed(1)} ${(y0 + a * Math.sin(k * 1.25 + ph)).toFixed(1)}`).join(' ');
const Ch = ({ d, c = BLEU }) => <path d={d} fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>;
const Noeud = ({ x, y1, y2 }) => <g><line x1={x} x2={x} y1={y1} y2={y2} stroke={ROUGE} strokeWidth="2.4"/><circle cx={x} cy={y1} r="3" fill={ROUGE}/><circle cx={x} cy={y2} r="3" fill={ROUGE}/></g>;
const Faible = ({ x, y1, y2 }) => <line x1={x} x2={x} y1={y1} y2={y2} stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="2 3"/>;
const Fl = ({ d, c = ORANGE }) => <g><path d={d} fill="none" stroke={c} strokeWidth="2.6"/></g>;

// 1. Architectures
export const SvgRetenirArchi = () => (
  <Cadre h={176} label="Chaînes linéaires ou ramifiées reliées seulement par des liaisons faibles (pointillés), ou réseau : des liaisons covalentes (nœuds rouges) relient les chaînes.">
    <rect x="14" y="20" width="128" height="104" rx="8" fill="#fff" stroke="#e2e8f0"/><rect x="158" y="20" width="128" height="104" rx="8" fill="#fff" stroke="#e2e8f0"/>
    {[0, 1, 2, 3].map(i => <Ch key={i} d={onde(24, 38 + i * 24, 10, 11, 4, i)}/>)}
    {[0, 1, 2].map(i => <Faible key={i} x={46 + i * 30} y1={41 + i * 24} y2={61 + i * 24}/>)}
    {[0, 1, 2, 3].map(i => <Ch key={i} d={onde(168, 38 + i * 24, 10, 11, 4, i)}/>)}
    {[0, 1, 2].map(i => [190, 236].map(x => <Noeud key={`${i}${x}`} x={x + (i % 2) * 12} y1={39 + i * 24} y2={61 + i * 24}/>))}
    <text x="78" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>chaînes libres</text>
    <text x="78" y="158" textAnchor="middle" fontSize="12.5" fill={GRIS}>liaisons faibles</text>
    <text x="222" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>réseau réticulé</text>
    <text x="222" y="158" textAnchor="middle" fontSize="12.5" fill={ROUGE}>nœuds covalents</text>
  </Cadre>);

// 2. Thermoplastique
export const SvgRetenirThermoplastique = () => (
  <Cadre h={170} label="Thermoplastique : en chauffant, les liaisons faibles entre chaînes se rompent, les chaînes glissent et le matériau ramollit ; en refroidissant, elles se reforment : on peut le remettre en forme et le recycler.">
    {[0, 1, 2].map(i => <Ch key={i} d={onde(20, 40 + i * 24, 9, 11, 4, i)}/>)}
    {[0, 1].map(i => <Faible key={i} x={50 + i * 30} y1={43 + i * 24} y2={63 + i * 24}/>)}
    {[0, 1, 2].map(i => <Ch key={i} d={onde(180 + i * 9, 34 + i * 30, 9, 11, 7, i * 2)}/>)}
    <Fl d="M126 62 H166"/><path d="M160 56 L170 62 L160 68 Z" fill={ORANGE}/>
    <Fl d="M168 92 H128" c={BLEU}/><path d="M134 86 L124 92 L134 98 Z" fill={BLEU}/>
    <text x="146" y="50" textAnchor="middle" fontSize="12.5" fill={ORANGEF} fontWeight="700">chauffer</text>
    <text x="146" y="114" textAnchor="middle" fontSize="12.5" fill={BLEU} fontWeight="700">refroidir</text>
    <text x="150" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>les chaînes glissent : il ramollit</text>
    <text x="150" y="160" textAnchor="middle" fontSize="12.5" fill={GRIS}>réversible : remise en forme, recyclage</text>
  </Cadre>);

// 3. Thermodurcissable
export const SvgRetenirThermodur = () => (
  <Cadre h={170} label="Thermodurcissable : réseau dense de liaisons covalentes ; à chaud, il ne fond pas, il garde sa forme puis se dégrade.">
    {[0, 1, 2, 3].map(i => <Ch key={i} d={onde(30, 30 + i * 22, 10, 11, 3, i)}/>)}
    {[0, 1, 2].map(i => [44, 74, 104].map(x => <Noeud key={`${i}${x}`} x={x + (i % 2) * 10} y1={31 + i * 22} y2={51 + i * 22}/>))}
    <path d="M200 110 q-12 -22 4 -40 q2 14 10 16 q-2 -20 12 -34 q2 24 14 30 q8 12 -2 28 Z" fill="#fb923c" stroke={ORANGEF} strokeWidth="1.6"/>
    <text x="222" y="130" textAnchor="middle" fontSize="12.5" fill={ORANGEF} fontWeight="700">très chaud</text>
    <text x="150" y="146" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>réseau dense : il ne fond pas</text>
    <text x="150" y="162" textAnchor="middle" fontSize="12.5" fill={GRIS}>trop chauffé, il se dégrade</text>
  </Cadre>);

// 4. Élastomère
export const SvgRetenirElastomere = () => (
  <Cadre h={176} label="Élastomère : réseau lâche de chaînes souples. Étirées, les chaînes se déplient ; relâchées, les nœuds les ramènent : la déformation est réversible.">
    {[0, 1, 2].map(i => <Ch key={i} d={onde(18, 40 + i * 26, 9, 10, 9, i * 2)}/>)}
    <Noeud x={48} y1={40 + 0} y2={66}/><Noeud x={78} y1={66} y2={92}/>
    {[0, 1, 2].map(i => <Ch key={i} d={onde(170, 46 + i * 22, 11, 11, 1.5, i)}/>)}
    <Noeud x={204} y1={46} y2={68}/><Noeud x={246} y1={68} y2={90}/>
    <Fl d="M114 58 H158"/><path d="M152 52 L162 58 L152 64 Z" fill={ORANGE}/>
    <Fl d="M160 96 H116" c={BLEU}/><path d="M122 90 L112 96 L122 102 Z" fill={BLEU}/>
    <text x="136" y="48" textAnchor="middle" fontSize="12.5" fill={ORANGEF} fontWeight="700">étirer</text>
    <text x="136" y="118" textAnchor="middle" fontSize="12.5" fill={BLEU} fontWeight="700">relâcher</text>
    <text x="150" y="146" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>réseau lâche : retour à la forme</text>
    <text x="150" y="164" textAnchor="middle" fontSize="12.5" fill={GRIS}>les nœuds ramènent les chaînes</text>
  </Cadre>);

// 5. Dissoudre ou gonfler
export const SvgRetenirSolvant = () => (
  <Cadre h={176} label="Dans un bon solvant, des chaînes libres se séparent : le polymère se dissout. Un réseau ne peut pas se séparer : il gonfle, d’autant moins qu’il est plus réticulé.">
    {[[20, 'chaînes libres', 'se dissout'], [160, 'réseau', 'gonfle']].map(([x, n, r], j) => <g key={n}>
      <path d={`M${x + 8} 30 V120 q0 8 8 8 H${x + 112} q8 0 8 -8 V30`} fill="#e0f2fe" stroke={GRIS} strokeWidth="2"/>
      {j === 0 ? [0, 1, 2, 3].map(i => <Ch key={i} d={onde(x + 18 + (i % 2) * 16, 50 + i * 20, 7, 10, 5, i)}/>)
        : <g>{[0, 1, 2].map(i => <Ch key={i} d={onde(x + 22, 62 + i * 20, 9, 11, 3, i)}/>)}<Noeud x={x + 50} y1={63} y2={83}/><Noeud x={x + 84} y1={83} y2={103}/>
          <rect x={x + 16} y={52} width={100} height={64} rx="6" fill="none" stroke={ORANGE} strokeDasharray="5 3"/></g>}
      <text x={x + 68} y="146" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{n}</text>
      <text x={x + 68} y="164" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={j ? ORANGEF : BLEU}>{r}</text>
    </g>)}
  </Cadre>);

// 6. Choisir une famille
export const SvgRetenirChoisir = () => {
  const L = [['thermoplastique', 'chaînes libres', 'ramollit, refondable'], ['élastomère', 'réseau lâche', 'étirable, réversible'], ['thermodurcissable', 'réseau dense', 'rigide, infusible']];
  return (
    <Cadre h={170} label="Choisir une famille : thermoplastique (chaînes libres, ramollit et se refond), élastomère (réseau lâche, grande déformation réversible), thermodurcissable (réseau dense, rigide, ne fond pas).">
      {L.map(([a, b, c], i) => <g key={a}>
        <rect x="12" y={18 + i * 48} width="276" height="40" rx="8" fill="#fff" stroke="#e2e8f0"/>
        <text x="22" y={36 + i * 48} fontSize="13.5" fontWeight="700" fill={[BLEU, ORANGEF, ROUGE][i]}>{a}</text>
        <text x="22" y={52 + i * 48} fontSize="12.5" fill={GRIS}>{b}</text>
        <text x="280" y={45 + i * 48} textAnchor="end" fontSize="12.5" fontWeight="700" fill={INK}>{c}</text>
      </g>)}
    </Cadre>);
};
