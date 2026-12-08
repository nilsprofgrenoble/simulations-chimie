// Schémas des cartes « À retenir » de la simulation 46 (boussole et champ magnétique). viewBox de 300, texte de 12,5. Vecteurs avec flèche (TV).
import { TV } from "./Travail";
const GRIS = '#475569', BLEU = '#0b4f94', ORANGE = '#c2410c', VERT = '#15803d', ROUGE = '#b91c1c', ENCRE = '#0f172a';
const svgStyle = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto 6px' };
const T = ({ x, y, children, a = 'start', c = ENCRE, w = 400, s = 12.5 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c}>{children}</text>;
const Arr = ({ x1, y1, x2, y2, c = ENCRE, w = 3 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9, ca = Math.cos(a), sa = Math.sin(a);
  const p = [[x2, y2], [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)]];
  return <g><line x1={x1} y1={y1} x2={x2 - 6 * ca} y2={y2 - 6 * sa} stroke={c} strokeWidth={w} strokeLinecap="round"/><polygon points={p.map(q => q.join(',')).join(' ')} fill={c}/></g>;
};
const Svg = ({ h, aria, children }) => <svg viewBox={`0 0 300 ${h}`} style={svgStyle} role="img" aria-label={aria}>{children}</svg>;
// Étiquette vecteur B avec indice : lettre-vecteur + indice en petit
const BV = ({ x, y, sub, c = ENCRE }) => <g><TV x={x} y={y} c={c} s={14}>B</TV><text x={x + 10} y={y + 4} fontSize="10.5" fontWeight="700" fill={c}>{sub}</text></g>;

export const SchemaBoussole = () => (
  <Svg h={150} aria="Une boussole : l'aiguille s'aligne sur le champ magnétique, son pôle nord indique le sens du vecteur B">
    <circle cx="80" cy="76" r="52" fill="#fff" stroke={GRIS} strokeWidth="2.5"/>
    <polygon points="80,30 70,76 90,76" fill={ROUGE}/><polygon points="80,122 70,76 90,76" fill="#cbd5e1"/>
    <T x={80} y={26} a="middle" c={ROUGE} w={700}>N</T><T x={80} y={140} a="middle" c={GRIS} w={700}>S</T>
    <Arr x1={150} y1={76} x2={150} y2={22} c={BLEU}/><BV x={160} y={44} sub="" c={BLEU}/>
    <T x={160} y={66} c={BLEU}>direction : celle</T><T x={160} y={84} c={BLEU}>de l’aiguille</T>
    <T x={160} y={112} c={ROUGE} w={700}>sens : vers le</T><T x={160} y={130} c={ROUGE} w={700}>pôle nord</T>
  </Svg>);

export const SchemaDipole = () => (
  <Svg h={150} aria="Champ d'un aimant sur son axe : très intense près de l'aimant, il diminue très vite quand on s'éloigne, et loin de l'aimant c'est le champ de la Terre qui domine">
    <rect x="22" y="52" width="56" height="26" fill="#fed7aa" stroke={ORANGE} strokeWidth="2" rx="3"/>
    <rect x="22" y="52" width="28" height="26" fill="#bfdbfe" stroke={ORANGE} strokeWidth="2" rx="3"/>
    <T x={36} y={70} a="middle" c={BLEU} w={700}>S</T><T x={64} y={70} a="middle" c={ROUGE} w={700}>N</T>
    <Arr x1={92} y1={65} x2={150} y2={65} c={ORANGE} w={5}/><T x={120} y={50} a="middle" c={ORANGE} w={700}>très fort</T>
    <Arr x1={160} y1={65} x2={200} y2={65} c={ORANGE} w={3}/><T x={180} y={50} a="middle" c={ORANGE} w={700}>faible</T>
    <Arr x1={208} y1={65} x2={226} y2={65} c={ORANGE} w={1.8}/><T x={248} y={50} a="middle" c={ORANGE} w={700}>très faible</T>
    <line x1="22" y1="110" x2="280" y2="110" stroke={GRIS} strokeWidth="1.5"/>
    <T x={22} y={128} c={GRIS}>près</T><T x={280} y={128} a="end" c={GRIS}>loin</T>
    <T x={150} y={145} a="middle" c={GRIS}>le champ diminue très vite avec la distance</T>
  </Svg>);

export const SchemaSens = () => (
  <Svg h={170} aria="Une boussole à droite d'un aimant : si l'on retourne l'aimant, le champ change de sens et l'aiguille se retourne ; dans un moteur pas à pas, le rotor aimanté suit de la même façon le champ de la bobine alimentée">
    <rect x="30" y="30" width="56" height="24" fill="#fed7aa" stroke={ORANGE} strokeWidth="2" rx="3"/>
    <rect x="58" y="30" width="28" height="24" fill="#fecaca" stroke={ORANGE} strokeWidth="2" rx="3"/>
    <T x={44} y={47} a="middle" c={BLEU} w={700}>S</T><T x={72} y={47} a="middle" c={ROUGE} w={700}>N</T>
    <circle cx="190" cy="42" r="22" fill="#fff" stroke={GRIS} strokeWidth="2"/>
    <polygon points="212,42 186,36 186,48" fill={ROUGE}/><polygon points="168,42 194,36 194,48" fill="#cbd5e1"/>
    <rect x="30" y="100" width="56" height="24" fill="#fed7aa" stroke={ORANGE} strokeWidth="2" rx="3"/>
    <rect x="30" y="100" width="28" height="24" fill="#fecaca" stroke={ORANGE} strokeWidth="2" rx="3"/>
    <T x={72} y={117} a="middle" c={BLEU} w={700}>S</T><T x={44} y={117} a="middle" c={ROUGE} w={700}>N</T>
    <circle cx="190" cy="112" r="22" fill="#fff" stroke={GRIS} strokeWidth="2"/>
    <polygon points="168,112 194,106 194,118" fill={ROUGE}/><polygon points="212,112 186,106 186,118" fill="#cbd5e1"/>
    <T x={232} y={46} c={ROUGE} w={700}>→</T><T x={232} y={116} c={ROUGE} w={700}>←</T>
    <T x={150} y={160} a="middle" c={GRIS}>aimant retourné : l’aiguille se retourne</T>
  </Svg>);

export const SchemaEchelle = () => {
  const X = l => 20 + (l + 5) * 37.1;
  const pts = [[-4.3, 'Terre', '50 µT', BLEU, 0], [-1.7, 'aimant', '20 mT', ORANGE, 1], [1, 'électro', '10 T', VERT, 0], [2, 'record', '100 T', ROUGE, 1]];
  return (
    <Svg h={140} aria="Échelle logarithmique des champs magnétiques : champ de la Terre 50 microtesla, aimant 20 millitesla, électroaimant 10 tesla, record de laboratoire 100 tesla">
      <line x1="16" y1="70" x2="288" y2="70" stroke={GRIS} strokeWidth="2.5"/>
      {[-5, -3, -1, 1].map(l => <g key={l}><line x1={X(l)} y1="63" x2={X(l)} y2="77" stroke={GRIS} strokeWidth="1.5"/></g>)}
      {pts.map(([l, n, v, c, up]) => <g key={n}><circle cx={X(l)} cy="70" r="6" fill={c}/>
        <T x={X(l)} y={up ? 32 : 104} a="middle" c={c} w={700}>{n}</T><T x={X(l)} y={up ? 50 : 122} a="middle" c={c}>{v}</T></g>)}
      <T x={16} y={14} c={GRIS}>échelle logarithmique</T>
    </Svg>);
};

export const SchemaTrompe = () => (
  <Svg h={150} aria="Une boussole près d'un haut-parleur : le champ local, bien plus intense que celui de la Terre, s'ajoute à lui et l'aiguille se tourne vers la source au lieu de pointer le nord">
    <circle cx="90" cy="84" r="44" fill="#fff" stroke={GRIS} strokeWidth="2.5"/>
    <polygon points="132,84 84,74 84,94" fill={ROUGE}/><polygon points="48,84 96,74 96,94" fill="#cbd5e1"/>
    <Arr x1={90} y1={40} x2={90} y2={14} c={BLEU} w={2.6}/><T x={100} y={22} c={BLEU}>nord</T>
    <rect x="212" y="52" width="70" height="64" rx="8" fill="#fed7aa" stroke={ORANGE} strokeWidth="2.5"/><T x={247} y={90} a="middle" c={ORANGE} w={700}>source</T>
    <Arr x1={196} y1={84} x2={142} y2={84} c={ORANGE} w={3.4}/>
    <T x={150} y={142} a="middle" c={ROUGE} w={700}>champ local ≫ champ terrestre</T>
  </Svg>);
