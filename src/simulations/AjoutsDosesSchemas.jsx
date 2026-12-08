// Schémas des cartes « À retenir » de la simulation « Ajouts dosés avec une électrode spécifique » (viewBox 300 de large, texte ≥ 12,5).
const BLEU = '#0369a1', ORANGE = '#ea580c', ROUGE = '#dc2626', VERT = '#15803d', GRIS = '#475569';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3, strokeLinejoin: 'round' };
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);

// 1. Réponse de l’électrode : E diminue de ≈ 58 mV quand [F⁻] est multipliée par 10
export const SvgNernst = () => (
  <Cadre h={206} label="Droite décroissante : le potentiel E diminue d’environ 58 millivolts chaque fois que la concentration en fluorure est multipliée par 10.">
    <line x1="46" x2="46" y1="20" y2="150" stroke="#64748b" strokeWidth="1.6"/><line x1="46" x2="280" y1="150" y2="150" stroke="#64748b" strokeWidth="1.6"/>
    <text x="14" y="86" fontSize="14" fontWeight="700" fill="#0f172a" transform="rotate(-90 14 86)" textAnchor="middle">E (mV)</text>
    <text x="282" y="26" textAnchor="end" fontSize="14" fontWeight="700" fill={BLEU}>E = K + S × log[F⁻]</text>
    <line x1="60" x2="268" y1="38" y2="132" stroke={BLEU} strokeWidth="3"/>
    {[[84, 'x1'], [172, 'x10'], [260, 'x100']].map(([x, t], i) => <g key={t}><line x1={x} x2={x} y1="146" y2="154" stroke="#64748b"/><text x={x} y="170" textAnchor="middle" fontSize="13" fill={GRIS}>{['1', '10', '100'][i]}</text></g>)}
    <text x="163" y="188" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">[F⁻] (échelle logarithmique)</text>
    <g stroke={ORANGE} strokeWidth="2.2" fill="none"><path d="M84 50 H172 V94"/></g><path d="M172 100 l-5 -9 h10 z" fill={ORANGE}/>
    <text x="178" y="72" fontSize="14" fontWeight="700" fill="#c2410c" style={halo}>≈ −58 mV</text><text x="128" y="42" textAnchor="middle" fontSize="13" fill="#c2410c" style={halo}>×10</text>
  </Cadre>);

// 2. Principe des ajouts dosés : la droite coupe l’axe à gauche de zéro
export const SvgPrincipe = () => (
  <Cadre h={210} label="Droite des ajouts dosés : on prolonge la droite vers la gauche ; la distance entre l’origine et le point où elle coupe l’axe donne la quantité de fluorure de l’échantillon.">
    <line x1="92" x2="92" y1="20" y2="150" stroke="#64748b" strokeWidth="1.6"/><line x1="20" x2="284" y1="150" y2="150" stroke="#64748b" strokeWidth="1.6"/>
    <line x1="34" x2="262" y1="150" y2="40" stroke={ORANGE} strokeWidth="2.6"/>
    {[[110, 120], [150, 100], [190, 80], [236, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill={BLEU} stroke="#fff" strokeWidth="1.5"/>)}
    <circle cx="34" cy="150" r="6.5" fill="#fff" stroke={ORANGE} strokeWidth="2.6"/>
    <g stroke={VERT} strokeWidth="2.4" fill={VERT}><line x1="38" x2="88" y1="168" y2="168"/><path d="M34 168 l9 -5 v10 z M92 168 l-9 -5 v10 z" stroke="none"/></g>
    <text x="63" y="190" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={VERT}>échantillon</text>
    <text x="200" y="130" fontSize="13.5" fill={GRIS}>ajouts</text><text x="284" y="168" textAnchor="end" fontSize="13" fill={GRIS}>quantité ajoutée</text>
    <text x="100" y="32" fontSize="13" fill={GRIS}>volume corrigé</text>
  </Cadre>);

// 3. Effet de matrice proportionnel : étalonnage externe faux, ajouts justes
export const SvgMatrice = () => (
  <Cadre h={206} label="Trois barres : l’étiquette, l’étalonnage externe trop bas à cause de la matrice, les ajouts dosés qui retrouvent la valeur de l’étiquette.">
    <line x1="24" x2="276" y1="150" y2="150" stroke="#64748b" strokeWidth="1.6"/>
    <rect x="40" y="40" width="54" height="110" rx="5" fill="#94a3b8"/><rect x="123" y="82" width="54" height="68" rx="5" fill={ORANGE}/><rect x="206" y="42" width="54" height="108" rx="5" fill={BLEU}/>
    <line x1="30" x2="270" y1="40" y2="40" stroke="#64748b" strokeDasharray="5 4"/>
    <text x="67" y="168" textAnchor="middle" fontSize="13" fill={GRIS}>étiquette</text><text x="150" y="168" textAnchor="middle" fontSize="13" fill={GRIS}>étalonnage</text><text x="233" y="168" textAnchor="middle" fontSize="13" fill={GRIS}>ajouts</text>
    <text x="150" y="74" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#c2410c" style={halo}>trop bas</text>
    <text x="150" y="194" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">la matrice agit sur F⁻ ajouté comme sur F⁻ de l’échantillon</text>
  </Cadre>);

// 4. Fluor invisible (monofluorophosphate) : les deux méthodes sont trop basses
export const SvgInvisible = () => (
  <Cadre h={214} label="Deux capsules vertes de monofluorophosphate que l’électrode ne voit pas : les deux méthodes donnent une teneur trop basse tant qu’on n’a pas hydrolysé.">
    <rect x="30" y="20" width="240" height="84" rx="12" fill="#e0f2fe" stroke="#bae6fd"/>
    {[[62, 50], [100, 76], [140, 46], [180, 78]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill={BLEU} stroke="#fff" strokeWidth="1.5"/>)}
    {[[222, 52], [236, 82], [120, 90]].map(([x, y]) => <g key={x}><rect x={x - 12} y={y - 9} width="26" height="18" rx="6" fill="#bbf7d0" stroke={VERT} strokeWidth="2"/><circle cx={x + 1} cy={y} r="4" fill="#86efac" stroke={VERT}/></g>)}
    <text x="150" y="124" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={VERT}>MFP : fluor lié, non détecté</text>
    <text x="150" y="146" textAnchor="middle" fontSize="13" fill={GRIS}>étalonnage et ajouts le manquent tous les deux</text>
    <rect x="36" y="160" width="228" height="42" rx="10" fill="#fff" stroke="#fca5a5" strokeWidth="1.8"/>
    <text x="150" y="178" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ROUGE}>Hydrolyse en milieu acide</text>
    <text x="150" y="195" textAnchor="middle" fontSize="13" fill="#0f172a">sous hotte, flacon plastique, puis tampon</text>
  </Cadre>);
