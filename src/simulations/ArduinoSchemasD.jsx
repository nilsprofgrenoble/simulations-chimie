// Schémas des cartes « À retenir » de la simulation 466 « Arduino sans peur (4) : piloter la carte depuis l'ordinateur »
// (viewBox 300 de large, textes ≥ 12,5, 12 unités de marge en bas).
const T = { fontFamily: 'system-ui, sans-serif' };
const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };
const svgP = (h, label, children) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '6px auto', ...T }}>{children}</svg>);
const FL = (id, c) => <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill={c}/></marker>;

// 1. La conversation a deux sens
export function SvgDeuxSens() {
  return svgP(176, 'L’ordinateur et la carte se parlent dans les deux sens. L’ordinateur envoie une commande, que la carte lit avec Serial.read. La carte répond avec Serial.println, et l’ordinateur l’affiche dans le moniteur série.', <>
    <defs>{FL('d1-o', '#c2410c')}{FL('d1-v', '#15803d')}</defs>
    <rect x={8} y={12} width={96} height={104} rx={10} fill="#0f172a"/>
    <text x={56} y={38} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#e2e8f0">ordinateur</text>
    <text x={56} y={62} textAnchor="middle" fontSize={12.5} fill="#a7f3d0" style={MONO}>moniteur</text>
    <text x={56} y={80} textAnchor="middle" fontSize={12.5} fill="#a7f3d0" style={MONO}>série</text>
    <rect x={196} y={12} width={96} height={104} rx={10} fill="#0b8f9a"/>
    <text x={244} y={38} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="white">carte</text>
    <text x={244} y={62} textAnchor="middle" fontSize={12.5} fill="white" style={MONO}>Serial.read</text>
    <text x={244} y={80} textAnchor="middle" fontSize={12.5} fill="white" style={MONO}>Serial.println</text>
    <line x1={108} x2={190} y1={46} y2={46} stroke="#c2410c" strokeWidth={3} markerEnd="url(#d1-o)"/>
    <text x={150} y={38} textAnchor="middle" fontSize={13} fontWeight={800} fill="#c2410c">« 1 »</text>
    <line x1={190} x2={108} y1={90} y2={90} stroke="#15803d" strokeWidth={3} markerEnd="url(#d1-v)"/>
    <text x={150} y={110} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="#15803d">LED allumee</text>
    <text x={150} y={148} textAnchor="middle" fontSize={13.5} fill="#334155">l’ordinateur commande, la carte répond</text>
  </>);
}

// 2. Un caractère n'est pas un nombre
export function SvgCaractere() {
  const lig = [['« 1 »', '49'], ['« 0 »', '48'], ['« a »', '97'], ['« A »', '65']];
  return svgP(196, 'Ce qui arrive sur la carte est un code, pas un nombre : le caractère 1 a le code 49, le caractère 0 le code 48, a le code 97 et A le code 65. Le caractère 1 et le nombre 1 sont donc différents : on écrit c égale égale apostrophe 1 apostrophe.', <>
    <text x={150} y={22} textAnchor="middle" fontSize={14} fontWeight={800} fill="#0f172a">le caractère et son code</text>
    {lig.map(([c, k], i) => <g key={c}>
      <rect x={20 + i * 66} y={36} width={58} height={34} rx={7} fill="#e0f2fe" stroke="#0369a1" strokeWidth={1.6}/>
      <text x={49 + i * 66} y={59} textAnchor="middle" fontSize={15} fontWeight={800} fill="#0369a1" style={MONO}>{c}</text>
      <text x={49 + i * 66} y={92} textAnchor="middle" fontSize={15} fontWeight={800} fill="#c2410c" style={MONO}>{k}</text></g>)}
    <text x={150} y={116} textAnchor="middle" fontSize={12.5} fill="#334155">code reçu par la carte</text>
    <rect x={10} y={130} width={280} height={52} rx={8} fill="#fff7ed" stroke="#f59e0b" strokeWidth={1.5}/>
    <text x={150} y={151} textAnchor="middle" fontSize={14} fontWeight={800} fill="#15803d" style={MONO}>c == &apos;1&apos;  ✓ caractère</text>
    <text x={150} y={171} textAnchor="middle" fontSize={14} fontWeight={800} fill="#b91c1c" style={MONO}>c == 1  ✗ autre chose</text>
  </>);
}

// 3. La fin de ligne est un caractère de plus
export function SvgFinLigne() {
  const lignes = [['Aucune', ['1']], ['Nouvelle ligne', ['1', 'NL']], ['Retour chariot', ['1', 'CR']], ['Les deux', ['1', 'CR', 'NL']]];
  return svgP(206, 'Le moniteur ajoute la fin de ligne choisie après ce qu’on tape. Aucune fin de ligne : un seul caractère. Nouvelle ligne : le 1 puis NL. Retour chariot : le 1 puis CR. Les deux : le 1, CR, puis NL. Chaque caractère de fin de ligne est lu par la carte comme un caractère de plus.', <>
    <text x={150} y={20} textAnchor="middle" fontSize={14} fontWeight={800} fill="#0f172a">ce que la carte reçoit pour « 1 »</text>
    {lignes.map(([nom, oct], i) => <g key={nom}>
      <text x={8} y={54 + i * 38} fontSize={12.5} fontWeight={700} fill="#334155">{nom}</text>
      {oct.map((o, j) => <g key={j}><rect x={140 + j * 50} y={34 + i * 38} width={44} height={28} rx={6} fill={o === '1' ? '#e0f2fe' : '#fef3c7'} stroke={o === '1' ? '#0369a1' : '#d97706'} strokeWidth={1.6}/>
        <text x={162 + j * 50} y={54 + i * 38} textAnchor="middle" fontSize={14} fontWeight={800} fill={o === '1' ? '#0369a1' : '#b45309'} style={MONO}>{o}</text></g>)}
    </g>)}
  </>);
}

// 4. Tester Serial.available() avant Serial.read()
export function SvgAvailable() {
  return svgP(214, 'Le tampon de réception garde les caractères arrivés. Serial.available donne leur nombre. Serial.read retire le premier caractère et le renvoie ; s’il n’y en a pas, il renvoie moins un. On teste donc available supérieur à zéro avant de lire.', <>
    <defs>{FL('d4-o', '#c2410c')}</defs>
    <text x={150} y={20} textAnchor="middle" fontSize={14} fontWeight={800} fill="#0f172a">tampon de réception</text>
    {['1', 'NL'].map((o, i) => <g key={o}><rect x={90 + i * 56} y={32} width={50} height={32} rx={6} fill={i ? '#fef3c7' : '#e0f2fe'} stroke={i ? '#d97706' : '#0369a1'} strokeWidth={1.6}/>
      <text x={115 + i * 56} y={54} textAnchor="middle" fontSize={15} fontWeight={800} fill={i ? '#b45309' : '#0369a1'} style={MONO}>{o}</text></g>)}
    <line x1={86} x2={36} y1={48} y2={48} stroke="#c2410c" strokeWidth={2.6} markerEnd="url(#d4-o)"/>
    <text x={150} y={90} textAnchor="middle" fontSize={14} fontWeight={800} fill="#0369a1" style={MONO}>Serial.available() donne 2</text>
    <text x={150} y={114} textAnchor="middle" fontSize={14} fontWeight={800} fill="#c2410c" style={MONO}>Serial.read() retire « 1 »</text>
    <rect x={10} y={130} width={280} height={72} rx={8} fill="#fff7ed" stroke="#f59e0b" strokeWidth={1.5}/>
    <text x={150} y={152} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#9a3412">tampon vide : Serial.read() donne -1</text>
    <text x={150} y={172} textAnchor="middle" fontSize={13.5} fill="#9a3412">on teste donc d’abord</text>
    <text x={150} y={191} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#15803d" style={MONO}>if (Serial.available() &gt; 0)</text>
  </>);
}

// 5. parseInt et le retour à la ligne
export function SvgParseInt() {
  return svgP(206, 'Serial.parseInt lit les chiffres 5, 0, 0 et s’arrête au premier caractère qui n’est pas un chiffre, sans le retirer du tampon. Le retour à la ligne reste donc dans le tampon. Au tour suivant, parseInt le saute, attend un chiffre pendant une seconde, puis renvoie 0.', <>
    <text x={150} y={20} textAnchor="middle" fontSize={14} fontWeight={800} fill="#0f172a">on envoie 500 avec Nouvelle ligne</text>
    {['5', '0', '0', 'NL'].map((o, i) => <g key={i}><rect x={28 + i * 62} y={32} width={54} height={30} rx={6} fill={i < 3 ? '#e0f2fe' : '#fef3c7'} stroke={i < 3 ? '#0369a1' : '#d97706'} strokeWidth={1.6}/>
      <text x={55 + i * 62} y={53} textAnchor="middle" fontSize={15} fontWeight={800} fill={i < 3 ? '#0369a1' : '#b45309'} style={MONO}>{o}</text></g>)}
    <text x={104} y={86} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#15803d">parseInt lit 500</text>
    <text x={252} y={86} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#b45309">reste là</text>
    <rect x={10} y={102} width={280} height={96} rx={8} fill="#fff7ed" stroke="#f59e0b" strokeWidth={1.5}/>
    <text x={150} y={124} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#9a3412">tour suivant : parseInt saute NL,</text>
    <text x={150} y={144} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#9a3412">attend un chiffre pendant 1 s,</text>
    <text x={150} y={164} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#b91c1c">puis renvoie 0</text>
    <text x={150} y={186} textAnchor="middle" fontSize={12.5} fill="#9a3412">délai d’attente par défaut : 1 000 ms</text>
  </>);
}

// 6. Le format attendu par la page « Expériences connectées »
export function SvgContrat() {
  return svgP(214, 'La page Expériences connectées lit une ligne par mesure, avec des nombres séparés par un point-virgule, et une ligne de titres envoyée une fois au démarrage. t (s) point-virgule T (°C) est une ligne de titres. 12 point-virgule 21,5 est une mesure. T égale 21.5 et 21.5 °C sont affichés comme du texte, sans être tracés.', <>
    <rect x={10} y={10} width={280} height={52} rx={8} fill="#f0fdf4" stroke="#16a34a" strokeWidth={1.6}/>
    <text x={20} y={30} fontSize={12.5} fontWeight={800} fill="#15803d">1 fois, dans setup() : les titres</text>
    <text x={20} y={52} fontSize={14} fontWeight={800} fill="#0f172a" style={MONO}>t (s);T (°C)</text>
    <rect x={10} y={72} width={280} height={52} rx={8} fill="#f0fdf4" stroke="#16a34a" strokeWidth={1.6}/>
    <text x={20} y={92} fontSize={12.5} fontWeight={800} fill="#15803d">à chaque tour : une ligne par mesure</text>
    <text x={20} y={114} fontSize={14} fontWeight={800} fill="#0f172a" style={MONO}>12;21.5  ou  12;21,5</text>
    <rect x={10} y={134} width={280} height={70} rx={8} fill="#fef2f2" stroke="#dc2626" strokeWidth={1.6}/>
    <text x={20} y={154} fontSize={12.5} fontWeight={800} fill="#b91c1c">texte affiché, mais pas tracé</text>
    <text x={20} y={178} fontSize={14} fontWeight={800} fill="#0f172a" style={MONO}>T=21.5</text>
    <text x={150} y={178} fontSize={14} fontWeight={800} fill="#0f172a" style={MONO}>21.5 °C</text>
  </>);
}
