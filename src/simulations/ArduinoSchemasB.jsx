// Schémas des cartes « À retenir » de la simulation 463 « Arduino sans peur (2) : brancher et téléverser »
// (viewBox 300 de large, textes ≥ 12,5, 12 unités de marge en bas).
const T = { fontFamily: 'system-ui, sans-serif' };
const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };
const svgP = (h, label, children) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '6px auto', ...T }}>{children}</svg>);
const FL = (id, c) => <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill={c}/></marker>;
const Pc = ({ x, y }) => <g><rect x={x} y={y} width={40} height={28} rx={4} fill="#1e293b"/><rect x={x + 4} y={y + 4} width={32} height={20} rx={2} fill="#e2e8f0"/><rect x={x - 4} y={y + 28} width={48} height={6} rx={3} fill="#94a3b8"/></g>;

// 1. Allumée ne veut pas dire vue : câble de données et câble de charge
export function SvgCableCharge() {
  const ligne = (y, titre, donnees, res, ok) => (
    <g>
      <text x={12} y={y} fontSize={13.5} fontWeight={800} fill="#0f172a">{titre}</text>
      <Pc x={12} y={y + 12}/>
      <rect x={58} y={y + 14} width={118} height={24} rx={12} fill="#334155"/>
      <line x1={70} x2={164} y1={y + 22} y2={y + 22} stroke="#dc2626" strokeWidth={3} strokeLinecap="round"/>
      {donnees && <line x1={70} x2={164} y1={y + 31} y2={y + 31} stroke="#2563eb" strokeWidth={3} strokeLinecap="round"/>}
      <rect x={186} y={y + 8} width={102} height={46} rx={8} fill="#0b8f9a"/>
      <rect x={196} y={y + 16} width={12} height={8} rx={1.5} fill="#4ade80"/><text x={214} y={y + 24} fontSize={13} fontWeight={800} fill="white">ON</text>
      <text x={237} y={y + 46} textAnchor="middle" fontSize={13.5} fontWeight={800} fill={ok ? '#bbf7d0' : '#fecaca'}>{res}</text>
    </g>);
  return svgP(206, 'Un câble de données porte le courant et les données : la carte s’allume et son port apparaît. Un câble de charge ne porte que le courant : la carte s’allume mais aucun port n’apparaît.', <>
    {ligne(18, 'Câble de données', true, 'port visible', true)}
    {ligne(106, 'Câble de charge seule', false, 'pas de port', false)}
    <line x1={14} x2={26} y1={188} y2={188} stroke="#dc2626" strokeWidth={3} strokeLinecap="round"/><text x={32} y={193} fontSize={13} fill="#334155">courant</text>
    <line x1={98} x2={110} y1={188} y2={188} stroke="#2563eb" strokeWidth={3} strokeLinecap="round"/><text x={116} y={193} fontSize={13} fill="#334155">données</text>
  </>);
}

// 2. Carte et port à choisir
export function SvgCarteEtPort() {
  return svgP(200, 'Menu Outils : la carte choisie est Arduino Uno ; le port choisi est celui de la carte, COM3. Astuce : on débranche le câble, le port qui disparaît est celui de la carte.', <>
    <rect x={8} y={8} width={284} height={118} rx={9} fill="white" stroke="#94a3b8" strokeWidth={1.5}/>
    <text x={20} y={28} fontSize={14} fontWeight={800} fill="#334155">Outils</text>
    <text x={20} y={56} fontSize={13.5} fontWeight={700} fill="#475569">Carte</text>
    <rect x={76} y={38} width={204} height={26} rx={5} fill="#eff6ff" stroke="#0369a1" strokeWidth={1.5}/>
    <text x={86} y={56} fontSize={13.5} fontWeight={800} fill="#0f172a">Arduino Uno</text><text x={262} y={56} fontSize={13.5} fill="#0369a1">▾</text>
    <text x={20} y={96} fontSize={13.5} fontWeight={700} fill="#475569">Port</text>
    <rect x={76} y={72} width={204} height={46} rx={5} fill="white" stroke="#0369a1" strokeWidth={1.5}/>
    <rect x={78} y={74} width={200} height={20} rx={4} fill="#dbeafe"/>
    <text x={86} y={89} fontSize={13.5} fontWeight={800} fill="#0f172a">COM3 (Arduino Uno)</text>
    <text x={86} y={110} fontSize={13.5} fill="#64748b">COM4</text>
    <rect x={8} y={138} width={284} height={52} rx={9} fill="#fef3c7" stroke="#f59e0b" strokeWidth={1.5}/>
    <text x={150} y={159} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#7c2d12">On débranche le câble :</text>
    <text x={150} y={178} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="#7c2d12">le port qui disparaît est le bon</text>
  </>);
}

// 3. Le programme vit dans la carte
export function SvgProgrammeDansCarte() {
  return svgP(184, 'Téléverser copie le programme depuis l’ordinateur dans la mémoire de la carte. Carte débranchée puis rebranchée, le programme est toujours là.', <>
    <defs>{FL('asb-a', '#0369a1')}</defs>
    <Pc x={14} y={22}/>
    <text x={34} y={72} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">Blink</text>
    <path d="M 62 40 L 178 40" stroke="#0369a1" strokeWidth={3} markerEnd="url(#asb-a)"/>
    <text x={120} y={30} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#0369a1">Téléverser</text>
    <rect x={190} y={14} width={100} height={72} rx={9} fill="#0b8f9a"/>
    <text x={240} y={32} textAnchor="middle" fontSize={13} fontWeight={800} fill="white">Carte</text>
    <rect x={204} y={42} width={72} height={30} rx={4} fill="#111827"/>
    <text x={240} y={62} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#a7f3d0" {...MONO}>Blink</text>
    <rect x={8} y={106} width={284} height={64} rx={9} fill="#ecfdf5" stroke="#16a34a" strokeWidth={1.5}/>
    <text x={150} y={130} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#14532d">Carte débranchée, puis rebranchée :</text>
    <text x={150} y={152} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="#14532d">le programme est toujours là</text>
  </>);
}

// 4. Un seul programme par port
export function SvgUnSeulProgramme() {
  return svgP(206, 'Un port ne peut être ouvert que par un seul programme à la fois : le logiciel Arduino y accède, une autre fenêtre est refusée.', <>
    <defs>{FL('asb-v', '#15803d')}{FL('asb-r', '#dc2626')}</defs>
    <rect x={8} y={14} width={124} height={44} rx={8} fill="#dcfce7" stroke="#15803d" strokeWidth={1.5}/>
    <text x={70} y={34} textAnchor="middle" fontSize={13} fontWeight={800} fill="#14532d">Logiciel</text><text x={70} y={50} textAnchor="middle" fontSize={13} fontWeight={800} fill="#14532d">Arduino</text>
    <rect x={8} y={96} width={124} height={44} rx={8} fill="#fee2e2" stroke="#dc2626" strokeWidth={1.5}/>
    <text x={70} y={116} textAnchor="middle" fontSize={13} fontWeight={800} fill="#7f1d1d">Autre fenêtre</text><text x={70} y={132} textAnchor="middle" fontSize={13} fill="#7f1d1d">(page web…)</text>
    <rect x={202} y={44} width={88} height={64} rx={9} fill="#0b8f9a"/>
    <text x={246} y={70} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="white">Port</text><text x={246} y={90} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="white">COM3</text>
    <path d="M 134 36 L 198 62" stroke="#15803d" strokeWidth={3} markerEnd="url(#asb-v)"/>
    <path d="M 134 118 L 176 96" stroke="#dc2626" strokeWidth={3} strokeDasharray="5 4"/>
    <text x={186} y={94} fontSize={22} fontWeight={800} fill="#dc2626">✕</text>
    <text x={150} y={168} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#0f172a">Un port, un seul programme</text>
    <text x={150} y={188} textAnchor="middle" fontSize={13} fill="#475569">sinon : « Access is denied »</text>
  </>);
}

// 5. Pas de port : câble ou pilote
export function SvgPasDePort() {
  const boite = (x, l1, l2, l3, c) => (
    <g>
      <rect x={x} y={78} width={136} height={70} rx={8} fill="white" stroke={c} strokeWidth={1.8}/>
      <text x={x + 68} y={98} textAnchor="middle" fontSize={13.5} fontWeight={800} fill={c}>{l1}</text>
      <text x={x + 68} y={117} textAnchor="middle" fontSize={12.5} fill="#334155">{l2}</text>
      <text x={x + 68} y={135} textAnchor="middle" fontSize={12.5} fill="#334155">{l3}</text>
    </g>);
  return svgP(206, 'La LED ON est allumée mais aucun nouveau port n’apparaît : soit le câble est un câble de charge (on essaie un autre câble), soit le pilote d’un clone manque (le Gestionnaire de périphériques montre un point d’exclamation).', <>
    <defs>{FL('asb-g', '#475569')}</defs>
    <rect x={40} y={8} width={220} height={40} rx={9} fill="#0b8f9a"/>
    <text x={150} y={25} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="white">LED ON allumée</text>
    <text x={150} y={42} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#fecaca">mais pas de port</text>
    <path d="M 120 50 L 78 74" stroke="#475569" strokeWidth={2} markerEnd="url(#asb-g)"/>
    <path d="M 180 50 L 222 74" stroke="#475569" strokeWidth={2} markerEnd="url(#asb-g)"/>
    {boite(8, 'Câble de charge', 'test : essayer', 'un autre câble', '#b45309')}
    {boite(156, 'Pilote absent', 'test : Gestionnaire', 'point jaune ⚠', '#7c3aed')}
    <text x={76} y={172} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">changer de câble</text>
    <text x={224} y={172} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">installer le pilote</text>
    <text x={150} y={196} textAnchor="middle" fontSize={12.5} fill="#64748b">(clone à puce CH340)</text>
  </>);
}

// 6. Lire le message d'erreur
export function SvgLireErreur() {
  const L = [['pas de port', 'câble ou pilote', '#b45309'], ['Access is denied', 'port déjà pris', '#7c3aed'], ['not in sync', 'mauvais port', '#0369a1'], ['timeout', 'mauvaise carte', '#b91c1c']];
  return svgP(228, 'Quatre signes et leur cause : pas de port, câble ou pilote ; Access is denied, port déjà pris ; not in sync, mauvais port ; timeout, mauvaise carte.', <>
    <defs>{FL('asb-e', '#475569')}</defs>
    {L.map(([m, c, col], i) => { const y = 10 + i * 46; return (
      <g key={m}>
        <rect x={8} y={y} width={140} height={36} rx={7} fill="#0f172a"/>
        <text x={78} y={y + 23} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fbbf24" {...MONO}>{m}</text>
        <path d={`M 152 ${y + 18} L 170 ${y + 18}`} stroke="#475569" strokeWidth={2.2} markerEnd="url(#asb-e)"/>
        <rect x={174} y={y} width={118} height={36} rx={7} fill="white" stroke={col} strokeWidth={1.8}/>
        <text x={233} y={y + 23} textAnchor="middle" fontSize={13.5} fontWeight={800} fill={col}>{c}</text>
      </g>); })}
    <text x={150} y={214} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">on vérifie : câble, port, carte, fenêtres</text>
  </>);
}
