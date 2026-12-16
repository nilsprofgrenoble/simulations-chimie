import { FormuleSvg } from '../svgFrac';
// Schémas des cartes « À retenir » de la simulation 432 « Tolérance, capabilité et décision » (viewBox 300 de large, texte ≥ 12,5).
const BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', ROUGE = '#dc2626', VERT = '#15803d', GRIS = '#475569', INK = '#0f172a', VIOLET = '#7c3aed';
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const cloche = (xc, k, y, h, z0 = -3.4, z1 = 3.4) => { const p = []; for (let z = z0; z <= z1 + 1e-9; z += 0.1) p.push(`${xc + z * k},${y - h * Math.exp(-z * z / 2)}`); return p.join(' '); };
const Barre = ({ x1, x2, y, c }) => <g><line x1={x1} x2={x2} y1={y} y2={y} stroke={c} strokeWidth="3.5" strokeLinecap="round"/><line x1={x1} x2={x1} y1={y - 7} y2={y + 7} stroke={c} strokeWidth="2.5"/><line x1={x2} x2={x2} y1={y - 7} y2={y + 7} stroke={c} strokeWidth="2.5"/><circle cx={(x1 + x2) / 2} cy={y} r="5" fill="#fff" stroke={c} strokeWidth="2.5"/></g>;

// 1. La tolérance et la variabilité du produit
export const SvgRetenirTolerance = () => (
  <Cadre h={176} label="Tolérance : intervalle entre la limite inférieure et la limite supérieure ; la teneur des produits fabriqués varie en cloche autour de la cible.">
    <rect x="70" y="40" width="160" height="92" fill="#f0fdf4"/><rect x="14" y="40" width="56" height="92" fill="#fef2f2"/><rect x="230" y="40" width="56" height="92" fill="#fef2f2"/>
    <polyline points={cloche(150, 22, 132, 66)} fill="#dbeafe" fillOpacity="0.7" stroke={BLEU} strokeWidth="2.2"/>
    <line x1="70" x2="70" y1="34" y2="132" stroke={ROUGE} strokeWidth="2.2"/><line x1="230" x2="230" y1="34" y2="132" stroke={ROUGE} strokeWidth="2.2"/>
    <text x="70" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill={ROUGE}>LTI</text><text x="230" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill={ROUGE}>LTS</text>
    <line x1="14" x2="286" y1="132" y2="132" stroke={GRIS}/>
    <line x1="76" x2="224" y1="150" y2="150" stroke={VERT} strokeWidth="2"/><path d="M72 150 l9 -5 v10 z M228 150 l-9 -5 v10 z" fill={VERT}/>
    <text x="150" y="168" textAnchor="middle" fontSize="13" fontWeight="700" fill={VERT}>IT = LTS − LTI</text>
    <text x="150" y="58" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={BLEU} style={{ paintOrder: 'stroke', stroke: '#f0fdf4', strokeWidth: 3 }}>produits fabriqués</text>
  </Cadre>);

// 2. Deux variabilités
export const SvgRetenirDeux = () => (
  <Cadre h={190} label="Un même produit mesuré plusieurs fois : dispersion de la mesure, u. Plusieurs produits mesurés : dispersion totale, fabrication plus mesure.">
    <text x="16" y="26" fontSize="13" fontWeight="700" fill={BLEU}>même produit, plusieurs mesures</text>
    {[-1.2, -0.5, 0, 0.3, 0.8, -0.2, 0.5].map((z, i) => <circle key={i} cx={150 + z * 14} cy={52 - (i % 2) * 10} r="5" fill={BLEU} fillOpacity="0.85"/>)}
    <line x1="30" x2="270" y1="62" y2="62" stroke={GRIS}/><text x="150" y="80" textAnchor="middle" fontSize="13" fill={INK}>dispersion de la mesure : u</text>
    <text x="16" y="106" fontSize="13" fontWeight="700" fill={VIOLET}>produits différents, une mesure chacun</text>
    {[-2.1, -1.2, -0.6, 0, 0.4, 0.9, 1.5, 2.2, -0.3, 0.6].map((z, i) => <circle key={i} cx={150 + z * 30} cy={132 - (i % 2) * 10} r="5" fill={VIOLET} fillOpacity="0.85"/>)}
    <line x1="30" x2="270" y1="142" y2="142" stroke={GRIS}/>
    <text x="150" y="162" textAnchor="middle" fontSize="13" fill={INK}>dispersion totale : fabrication + mesure</text>
    <text x="150" y="182" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>(totale)² = (fabrication)² + u²</text>
  </Cadre>);

// 3. Capabilité
export const SvgRetenirCapabilite = () => (
  <Cadre h={180} label="Capabilité de la mesure : on compare l’intervalle de tolérance à quatre fois l’incertitude élargie ; capable si le rapport vaut au moins 1.">
    <text x="150" y="26" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK}>La mesure est-elle assez précise ?</text>
    <rect x="30" y="42" width="240" height="20" rx="5" fill="#bbf7d0" stroke={VERT}/><text x="150" y="57" textAnchor="middle" fontSize="13" fontWeight="700" fill="#166534">IT</text>
    {[0, 1, 2, 3].map(k => <rect key={k} x={30 + k * 40} y="74" width="40" height="20" rx="4" fill="#fed7aa" stroke={ORANGE}/>)}
    {[0, 1, 2, 3].map(k => <text key={'t' + k} x={50 + k * 40} y="89" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>U</text>)}
    <text x="214" y="89" fontSize="13" fill={GRIS}>4 U &lt; IT</text>
    <rect x="30" y="106" width="240" height="44" rx="8" fill="#fff" stroke="#cbd5e1"/>
    <FormuleSvg x={150} y={134} s={15} w={700} parts={['Cₘ = ', { h: 'IT', b: '4 U' }, ' ≥ 1 : capable']}/>
    <text x="150" y="166" textAnchor="middle" fontSize="12.5" fill={GRIS}>relation fournie par le laboratoire (une convention)</text>
  </Cadre>);

// 4. Décider avec l'incertitude
export const SvgRetenirDecision = () => (
  <Cadre h={196} label="Trois résultats avec leur incertitude élargie : intervalle entièrement dans la tolérance, conforme ; à cheval sur une limite, zone de doute ; entièrement dehors, non conforme.">
    <rect x="80" y="34" width="140" height="122" fill="#f0fdf4"/>
    <line x1="80" x2="80" y1="28" y2="156" stroke={ROUGE} strokeWidth="2.2"/><line x1="220" x2="220" y1="28" y2="156" stroke={ROUGE} strokeWidth="2.2"/>
    <text x="80" y="22" textAnchor="middle" fontSize="13" fontWeight="700" fill={ROUGE}>LTI</text><text x="220" y="22" textAnchor="middle" fontSize="13" fontWeight="700" fill={ROUGE}>LTS</text>
    <Barre x1={120} x2={170} y={56} c={VERT}/><text x="150" y="80" textAnchor="middle" fontSize="13" fontWeight="700" fill={VERT}>conforme</text>
    <Barre x1={196} x2={246} y={104} c={ORANGE}/><text x="150" y="110" textAnchor="middle" fontSize="13" fontWeight="700" fill={ORANGEF}>doute</text>
    <Barre x1={234} x2={282} y={140} c={ROUGE}/><text x="150" y="146" textAnchor="middle" fontSize="13" fontWeight="700" fill={ROUGE}>non conforme</text>
    <text x="150" y="182" textAnchor="middle" fontSize="12.5" fill={GRIS}>on regarde tout l’intervalle x − U à x + U</text>
  </Cadre>);

// 5. Une mesure peu capable
export const SvgRetenirDoute = () => (
  <Cadre h={176} label="Avec une grande incertitude, la zone où l’on peut conclure se rétrécit : les zones de doute près des limites s’élargissent.">
    {[[46, 10, 'U petit'], [112, 34, 'U grand']].map(([y, d, t]) => <g key={t}>
      <rect x="40" y={y} width="220" height="26" fill="#fff7ed"/>
      <rect x={40 + d} y={y} width={220 - 2 * d} height="26" fill="#bbf7d0"/>
      <line x1="40" x2="40" y1={y - 4} y2={y + 30} stroke={ROUGE} strokeWidth="2"/><line x1="260" x2="260" y1={y - 4} y2={y + 30} stroke={ROUGE} strokeWidth="2"/>
      <text x="150" y={y + 18} textAnchor="middle" fontSize="13" fontWeight="700" fill="#166534">conclusion possible</text>
      <text x="150" y={y - 8} textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{t}</text>
    </g>)}
    <text x="150" y="164" textAnchor="middle" fontSize="12.5" fill={ORANGEF}>orange : zone de doute près des limites</text>
  </Cadre>);
