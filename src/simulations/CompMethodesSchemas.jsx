// Schémas des cartes « À retenir » de la simulation « Comparer deux méthodes » (viewBox 300 de large, texte ≥ 12,5).
const BLEU = '#0369a1', ORANGE = '#ea580c', ROUGE = '#dc2626', VERT = '#15803d', GRIS = '#475569';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3, strokeLinejoin: 'round' };
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const pts = (cx, ys, c) => ys.map((y, i) => <circle key={i} cx={cx + (i - (ys.length - 1) / 2) * 11} cy={y} r="6" fill={c} fillOpacity="0.88" stroke="#fff" strokeWidth="1.2"/>);

// 1. Deux sources de variation
export const SvgDeuxSources = () => (
  <Cadre h={200} label="Deux nuages de points : la dispersion dans chaque méthode et l’écart entre les deux moyennes.">
    {pts(80, [70, 84, 96, 108, 120], BLEU)}{pts(190, [118, 128, 142, 152, 166], ORANGE)}
    <line x1="30" x2="120" y1="95" y2="95" stroke={BLEU} strokeWidth="3"/><line x1="140" x2="230" y1="146" y2="146" stroke={ORANGE} strokeWidth="3"/>
    <g stroke={BLEU} strokeWidth="2.5"><line x1="136" x2="136" y1="66" y2="124"/><line x1="130" x2="142" y1="66" y2="66"/><line x1="130" x2="142" y1="124" y2="124"/></g>
    <text x="40" y="52" fontSize="13.5" fontWeight="700" fill={BLEU}>dispersion</text>
    <g stroke={ORANGE} strokeWidth="2.5" fill={ORANGE}><line x1="262" x2="262" y1="101" y2="140"/><path d="M262 96 l-6 10 h12 z M262 146 l-6 -10 h12 z" stroke="none"/></g>
    <line x1="120" x2="262" y1="95" y2="95" stroke={ORANGE} strokeDasharray="4 3"/><line x1="230" x2="262" y1="146" y2="146" stroke={ORANGE} strokeDasharray="4 3"/>
    <text x="150" y="86" fontSize="13.5" fontWeight="700" fill="#c2410c" style={halo}>écart entre</text><text x="150" y="104" fontSize="13.5" fontWeight="700" fill="#c2410c" style={halo}>les méthodes</text>
    <text x="150" y="186" textAnchor="middle" fontSize="13.5" fill={GRIS}>L’écart est-il plus grand que la dispersion ?</text>
  </Cadre>);

// 2. Fexp = variabilité entre ÷ variabilité dans
export const SvgRapportF = () => (
  <Cadre h={202} label="Deux barres : la variabilité entre les méthodes (orange) et dans les méthodes (bleu). Leur rapport est Fexp.">
    <text x="20" y="28" fontSize="13.5" fontWeight="700" fill="#c2410c">entre les méthodes</text><rect x="20" y="36" width="250" height="22" rx="5" fill="#fff7ed"/><rect x="20" y="36" width="205" height="22" rx="5" fill={ORANGE}/>
    <text x="20" y="86" fontSize="13.5" fontWeight="700" fill={BLEU}>dans les méthodes</text><rect x="20" y="94" width="250" height="22" rx="5" fill="#e0f2fe"/><rect x="20" y="94" width="48" height="22" rx="5" fill={BLEU}/>
    <line x1="20" x2="280" y1="134" y2="134" stroke="#cbd5e1"/>
    <text x="92" y="158" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0f172a">Fexp =</text>
    <text x="190" y="152" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#c2410c">barre orange</text><line x1="130" x2="250" y1="158" y2="158" stroke="#0f172a" strokeWidth="1.8"/><text x="190" y="173" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={BLEU}>barre bleue</text>
    <text x="150" y="190" textAnchor="middle" fontSize="13.5" fill={GRIS}>grand rapport : l’écart domine la dispersion</text>
  </Cadre>);

// 3. Compter : k, N, ddl
export const SvgDegres = () => (
  <Cadre h={196} label="Compter les méthodes k et les résultats N, puis calculer les degrés de liberté : k moins 1 et N moins k.">
    <rect x="16" y="14" width="126" height="64" rx="10" fill="#e0f2fe" stroke={BLEU}/><text x="79" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill={BLEU}>k = méthodes</text><text x="79" y="62" textAnchor="middle" fontSize="13.5" fill="#0f172a">ex. 2</text>
    <rect x="158" y="14" width="126" height="64" rx="10" fill="#fff7ed" stroke={ORANGE}/><text x="221" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#c2410c">N = résultats</text><text x="221" y="62" textAnchor="middle" fontSize="13.5" fill="#0f172a">en tout</text>
    <text x="150" y="112" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">ddl₁ = k − 1      ddl₂ = N − k</text>
    <rect x="30" y="126" width="240" height="56" rx="10" fill="#fff" stroke="#cbd5e1"/>
    <text x="150" y="150" textAnchor="middle" fontSize="13.5" fill={GRIS}>on lit Ftable dans la table</text>
    <text x="150" y="170" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">colonne ddl₁ · ligne ddl₂</text>
  </Cadre>);

// 4. Comparer Fexp à Ftable
export const SvgSeuil = () => (
  <Cadre h={206} label="Cloche de Fisher avec une zone de rejet de 5 % à droite de Ftable. Si Fexp est dans cette zone, l’écart est significatif.">
    <path d="M24 150 C 50 40 90 36 130 100 C 170 138 220 146 276 148 L276 150 Z" fill="#e0f2fe" stroke={BLEU} strokeWidth="2.5"/>
    <path d="M196 144 C 220 146 250 148 276 148 L276 150 L196 150 Z" fill={ROUGE} fillOpacity="0.75"/>
    <line x1="24" x2="280" y1="150" y2="150" stroke="#94a3b8" strokeWidth="1.5"/>
    <line x1="196" x2="196" y1="64" y2="150" stroke="#991b1b" strokeWidth="2" strokeDasharray="5 3"/>
    <text x="196" y="56" textAnchor="middle" fontSize="13" fontWeight="700" fill="#991b1b">Ftable</text>
    <path d="M250 150 l-6 -11 h12 z" fill={ROUGE}/><text x="250" y="130" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b91c1c" style={halo}>Fexp</text>
    <text x="150" y="176" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">Fexp &gt; Ftable : écart significatif</text>
    <text x="150" y="196" textAnchor="middle" fontSize="13.5" fill={GRIS}>sinon : aucun écart mis en évidence</text>
  </Cadre>);

// 5. Non significatif ≠ équivalent
export const SvgPuissance = () => (
  <Cadre h={206} label="Avec peu d’essais et une forte dispersion, un écart réel peut passer inaperçu. Avec plus d’essais, il est détecté.">
    <text x="78" y="24" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">5 essais</text><text x="222" y="24" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">20 essais</text>
    <ellipse cx="62" cy="92" rx="38" ry="46" fill={BLEU} fillOpacity="0.2" stroke={BLEU}/><ellipse cx="96" cy="108" rx="38" ry="46" fill={ORANGE} fillOpacity="0.2" stroke={ORANGE}/>
    <ellipse cx="206" cy="86" rx="18" ry="22" fill={BLEU} fillOpacity="0.25" stroke={BLEU}/><ellipse cx="240" cy="110" rx="18" ry="22" fill={ORANGE} fillOpacity="0.25" stroke={ORANGE}/>
    <text x="78" y="166" textAnchor="middle" fontSize="13.5" fill={GRIS}>nuages mêlés</text><text x="222" y="166" textAnchor="middle" fontSize="13.5" fill={GRIS}>nuages séparés</text>
    <text x="150" y="192" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">pas d’écart vu ≠ méthodes équivalentes</text>
  </Cadre>);
