// Schémas des cartes « À retenir » de la simulation 465 « Arduino sans peur (3) : lire et modifier le programme »
// (viewBox 300 de large, textes ≥ 12,5, 12 unités de marge en bas).
const T = { fontFamily: 'system-ui, sans-serif' };
const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };
const svgP = (h, label, children) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '6px auto', ...T }}>{children}</svg>);
const FL = (id, c) => <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill={c}/></marker>;

// 1. Anatomie d'un programme : setup() une fois, loop() sans fin
export function SvgAnatomie() {
  return svgP(226, 'Un programme Arduino a deux blocs. setup, entre ses accolades, s’exécute une seule fois au démarrage. loop s’exécute ensuite en boucle, sans fin : arrivée à son accolade fermante, la carte repart en haut de loop. Chaque instruction finit par un point-virgule.', <>
    <defs>{FL('sc-fo', '#c2410c')}{FL('sc-fb', '#0369a1')}</defs>
    <rect x={8} y={8} width={192} height={66} rx={9} fill="#eff6ff" stroke="#0369a1" strokeWidth={1.8}/>
    <text x={18} y={30} fontSize={14} fontWeight={800} fill="#0369a1" style={MONO}>void setup() {'{'}</text>
    <text x={30} y={50} fontSize={13} fill="#334155" style={MONO}>instruction;</text>
    <text x={18} y={68} fontSize={14} fontWeight={800} fill="#0369a1" style={MONO}>{'}'}</text>
    <text x={212} y={38} fontSize={14} fontWeight={800} fill="#0369a1">une fois,</text>
    <text x={212} y={56} fontSize={14} fontWeight={800} fill="#0369a1">au départ</text>
    <line x1={60} x2={60} y1={76} y2={98} stroke="#0369a1" strokeWidth={2.4} markerEnd="url(#sc-fb)"/>
    <rect x={8} y={102} width={192} height={84} rx={9} fill="#fff7ed" stroke="#c2410c" strokeWidth={1.8}/>
    <text x={18} y={124} fontSize={14} fontWeight={800} fill="#c2410c" style={MONO}>void loop() {'{'}</text>
    <text x={30} y={144} fontSize={13} fill="#334155" style={MONO}>instruction;</text>
    <text x={30} y={162} fontSize={13} fill="#334155" style={MONO}>instruction;</text>
    <text x={18} y={180} fontSize={14} fontWeight={800} fill="#c2410c" style={MONO}>{'}'}</text>
    <path d="M 204 178 C 246 178 246 118 206 118" fill="none" stroke="#c2410c" strokeWidth={2.6} markerEnd="url(#sc-fo)"/>
    <text x={254} y={150} fontSize={14} fontWeight={800} fill="#c2410c">sans</text>
    <text x={254} y={166} fontSize={14} fontWeight={800} fill="#c2410c">fin</text>
    <text x={150} y={210} textAnchor="middle" fontSize={13.5} fill="#334155">chaque instruction finit par <tspan fontWeight={800} style={MONO}>;</tspan></text>
  </>);
}

// 2. delay compte en millisecondes
export function SvgDelayMs() {
  const x0 = 20, l = 260;
  return svgP(178, 'delay(500) fait attendre 500 millisecondes, soit 0,5 seconde. Sur une seconde : LED allumée pendant delay(500), puis éteinte pendant delay(500). delay(1) n’attend qu’une milliseconde.', <>
    <text x={150} y={24} textAnchor="middle" fontSize={15} fontWeight={800} fill="#0f172a" style={MONO}>delay(500) : 500 ms = 0,5 s</text>
    <rect x={x0} y={42} width={l / 2} height={30} rx={5} fill="#fecaca" stroke="#dc2626" strokeWidth={1.5}/>
    <rect x={x0 + l / 2} y={42} width={l / 2} height={30} rx={5} fill="#e2e8f0" stroke="#64748b" strokeWidth={1.5}/>
    <text x={x0 + l / 4} y={62} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#b91c1c">LED allumée</text>
    <text x={x0 + 3 * l / 4} y={62} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#334155">LED éteinte</text>
    {[0, 0.5, 1].map(f => <g key={f}><line x1={x0 + f * l} x2={x0 + f * l} y1={74} y2={82} stroke="#334155" strokeWidth={1.5}/>
      <text x={x0 + f * l} y={98} textAnchor="middle" fontSize={13} fill="#334155">{['0', '0,5 s', '1 s'][f * 2]}</text></g>)}
    <rect x={10} y={116} width={280} height={44} rx={8} fill="#fff7ed" stroke="#f59e0b" strokeWidth={1.5}/>
    <text x={150} y={135} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#9a3412" style={MONO}>delay(1) : 1 ms seulement</text>
    <text x={150} y={153} textAnchor="middle" fontSize={13} fill="#9a3412">pour 1 s, il faut delay(1000)</text>
  </>);
}

// 3. La carte parle à l'ordinateur : liaison série
export function SvgLiaisonSerie() {
  return svgP(190, 'Serial.begin(9600) ouvre la liaison série à 9600 bauds ; le moniteur série doit écouter à la même vitesse. Serial.print envoie sans passer à la ligne, Serial.println envoie puis passe à la ligne.', <>
    <defs>{FL('sc-fv', '#15803d')}</defs>
    <rect x={8} y={14} width={104} height={64} rx={9} fill="#0b8f9a"/>
    <text x={60} y={40} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="white">carte</text>
    <text x={60} y={60} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="white" style={MONO}>9600 bauds</text>
    <line x1={116} x2={176} y1={46} y2={46} stroke="#15803d" strokeWidth={3} markerEnd="url(#sc-fv)"/>
    <text x={146} y={36} textAnchor="middle" fontSize={12.5} fill="#15803d" fontWeight={700}>USB</text>
    <rect x={182} y={10} width={110} height={74} rx={8} fill="#0f172a"/>
    <text x={237} y={30} textAnchor="middle" fontSize={12.5} fill="#94a3b8">moniteur série</text>
    <text x={237} y={50} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#a7f3d0" style={MONO}>9600 bauds</text>
    <text x={237} y={72} textAnchor="middle" fontSize={13} fill="#a7f3d0" style={MONO}>A0 = 455</text>
    <text x={150} y={106} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#0f172a">même vitesse des deux côtés</text>
    <text x={10} y={136} fontSize={13} fontWeight={800} fill="#0f172a" style={MONO}>print</text>
    <text x={70} y={136} fontSize={13} fill="#334155">envoie, reste sur la ligne</text>
    <text x={10} y={160} fontSize={13} fontWeight={800} fill="#0f172a" style={MONO}>println</text>
    <text x={70} y={160} fontSize={13} fill="#334155">envoie, puis passe à la ligne</text>
  </>);
}

// 4. Le commentaire : // désactive la fin de la ligne
export function SvgCommentaire() {
  const ligne = (y, txt, gris, verdict, ok) => (
    <g>
      <rect x={8} y={y} width={196} height={30} rx={6} fill={gris ? '#f1f5f9' : 'white'} stroke="#94a3b8" strokeWidth={1.2}/>
      <text x={18} y={y + 20} fontSize={14} fontWeight={700} fill={gris ? '#64748b' : '#0f172a'} fontStyle={gris ? 'italic' : 'normal'} style={MONO}>{txt}</text>
      <text x={212} y={y + 20} fontSize={13.5} fontWeight={800} fill={ok ? '#15803d' : '#b45309'}>{verdict}</text>
    </g>);
  return svgP(160, 'Une ligne qui commence par deux barres obliques est un commentaire : la carte l’ignore. Mettre une instruction en commentaire la désactive sans l’effacer.', <>
    {ligne(10, 'delay(500);', false, '✓ exécutée', true)}
    {ligne(50, '// delay(500);', true, '✗ ignorée', false)}
    <text x={150} y={110} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#0f172a">// : la suite de la ligne est ignorée</text>
    <text x={150} y={134} textAnchor="middle" fontSize={13} fill="#334155">pour expliquer, ou désactiver sans effacer</text>
  </>);
}

// 5. Lire une erreur de compilation : numéro de ligne et ligne précédente
export function SvgLireErreur() {
  const ligne = (y, n, txt, bord, fond) => (
    <g>
      <rect x={8} y={y} width={284} height={26} rx={5} fill={fond} stroke={bord} strokeWidth={1.6}/>
      <text x={30} y={y + 18} textAnchor="end" fontSize={13} fill="#64748b" style={MONO}>{n}</text>
      <text x={40} y={y + 18} fontSize={13.5} fontWeight={700} fill="#0f172a" style={MONO}>{txt}</text>
    </g>);
  return svgP(214, 'Message du compilateur : fichier, numéro de ligne, colonne, puis l’erreur. Pour un point-virgule oublié, la ligne signalée est souvent celle d’après : on regarde aussi la ligne au-dessus.', <>
    <defs>{FL('sc-fr', '#dc2626')}</defs>
    <rect x={8} y={8} width={284} height={46} rx={6} fill="#0f172a"/>
    <text x={16} y={27} fontSize={12.5} fill="#fbbf24" style={MONO}>…ino:12:3: error:</text>
    <text x={16} y={45} fontSize={12.5} fill="#fbbf24" style={MONO}>expected ';' before 'digitalWrite'</text>
    {ligne(70, '11', 'delay(500)', '#dc2626', '#fef2f2')}
    {ligne(102, '12', 'digitalWrite(8, LOW);', '#f59e0b', '#fffbeb')}
    <text x={286} y={89} textAnchor="end" fontSize={13} fontWeight={800} fill="#b91c1c">faute ici</text>
    <text x={286} y={121} textAnchor="end" fontSize={13} fontWeight={800} fill="#b45309">signalée</text>
    <text x={150} y={156} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#0f172a">ligne 12 signalée :</text>
    <text x={150} y={176} textAnchor="middle" fontSize={13.5} fill="#334155">lire aussi la ligne 11, au-dessus</text>
    <text x={150} y={198} textAnchor="middle" fontSize={13} fill="#334155">on corrige la première erreur d’abord</text>
  </>);
}

// 6. Deux sortes d'erreurs
export function SvgDeuxErreurs() {
  const col = (x, titre, coul, fond, l1, l2, l3) => (
    <g>
      <rect x={x} y={8} width={138} height={150} rx={9} fill={fond} stroke={coul} strokeWidth={1.8}/>
      <text x={x + 69} y={30} textAnchor="middle" fontSize={14} fontWeight={800} fill={coul}>{titre}</text>
      <text x={x + 69} y={70} textAnchor="middle" fontSize={13} fill="#0f172a">{l1}</text>
      <text x={x + 69} y={94} textAnchor="middle" fontSize={13} fill="#0f172a">{l2}</text>
      <text x={x + 69} y={132} textAnchor="middle" fontSize={13} fontWeight={700} fill={coul}>{l3}</text>
    </g>);
  return svgP(170, 'Erreur de compilation : le programme n’est pas envoyé et un message en anglais désigne une ligne. Erreur de logique : le programme compile et part dans la carte, mais la carte ne fait pas ce qu’on voulait ; on compare ce qu’on voit à ce qu’on attendait.', <>
    {col(8, 'Compilation', '#b91c1c', '#fef2f2', 'rien n’est envoyé', 'message + ligne', 'lire le message')}
    {col(154, 'Logique', '#b45309', '#fffbeb', 'ça compile et part', 'mais agit mal', 'comparer au but')}
  </>);
}
