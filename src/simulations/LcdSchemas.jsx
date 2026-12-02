// Cartes « À retenir » de la simulation 345 (pixel sans tension, pixel sous tension, couches de l’afficheur) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";
import { Afficheur7 } from "./LcdAfficheur.jsx";

const BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#be123c', OR = '#d97706', VIOLET = '#7c3aed';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 12} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const dir = a => [Math.sin(a * Math.PI / 180), -Math.cos(a * Math.PI / 180)];
const Trait = ({ cx, cy, a, c = OR, r = 11 }) => { const [dx, dy] = dir(a); return <line x1={cx - dx * r} y1={cy - dy * r} x2={cx + dx * r} y2={cy + dy * r} stroke={c} strokeWidth="3" strokeLinecap="round"/>; };
const Plaque = ({ x, c, nom }) => <g><rect x={x - 5} y="52" width="10" height="72" rx="3" fill={c === BLEU ? 'rgba(186,230,253,0.7)' : 'rgba(187,247,208,0.7)'} stroke={c} strokeWidth="2.2"/>{t(x, 44, nom, { gras: true, size: 10.5, fill: c })}</g>;
// molécules : bâtonnets violets (vues de côté) ; en hélice = verticaux qui raccourcissent, sous tension = horizontaux
const Molecules = ({ x0, x1, tension }) => (
  <g><rect x={x0} y="52" width={x1 - x0} height="72" fill="rgba(237,233,254,0.6)" stroke="#94a3b8"/>
    {[0, 1, 2, 3, 4].map(k => { const x = x0 + 14 + k * (x1 - x0 - 28) / 4, p = Math.PI / 2 * k / 4;
      return [64, 88, 112].map(y => tension ? <line key={`${k}${y}`} x1={x - 8} x2={x + 8} y1={y} y2={y} stroke={VIOLET} strokeWidth="4.5" strokeLinecap="round"/> : <line key={`${k}${y}`} x1={x} x2={x} y1={y - 8 * Math.cos(p)} y2={y + 8 * Math.cos(p)} stroke={VIOLET} strokeWidth="4.5" strokeLinecap="round"/>); })}</g>);

export function SvgSansTensionCarte() {
  return cadre('Sans tension : les molécules du cristal liquide forment une hélice qui fait tourner de 90° la direction de polarisation. Avec des filtres croisés, la lumière traverse l’analyseur : la zone est claire.', 236,
    <g>{t(150, 22, 'sans tension : zone claire', { gras: true, size: 12.5, fill: VERT })}
      <Plaque x={40} c={BLEU} nom="polariseur"/><Molecules x0={96} x1={204} tension={false}/><Plaque x={260} c={VERT} nom="analyseur"/>
      <Trait cx={68} cy={140} a={0}/><Trait cx={104} cy={140} a={0}/><Trait cx={150} cy={140} a={45}/><Trait cx={196} cy={140} a={90}/><Trait cx={228} cy={140} a={90}/>
      <line x1="62" x2="238" y1="88" y2="88" stroke="#fde68a" strokeWidth="3" opacity="0.7"/>
      {t(150, 160, 'hélice : la polarisation tourne de 90°', { gras: true, size: 11.5, fill: VIOLET })}
      {t(150, 184, 'filtres croisés : lumière transmise', { size: 11.5 })}{t(150, 204, '(la zone est éclairée)', { size: 11, fill: K.gris })}</g>);
}
export function SvgSousTensionCarte() {
  return cadre('Sous tension : le champ électrique aligne les molécules, la direction de polarisation n’est plus tournée. Avec des filtres croisés, l’analyseur éteint la lumière : la zone est sombre.', 236,
    <g>{t(150, 22, 'sous tension : zone sombre', { gras: true, size: 12.5, fill: ROUGE })}
      <Plaque x={40} c={BLEU} nom="polariseur"/><Molecules x0={96} x1={204} tension/><Plaque x={260} c={VERT} nom="analyseur"/>
      <Trait cx={68} cy={140} a={0}/><Trait cx={104} cy={140} a={0}/><Trait cx={150} cy={140} a={0}/><Trait cx={196} cy={140} a={0}/>
      <line x1="62" x2="196" y1="88" y2="88" stroke="#fde68a" strokeWidth="3" opacity="0.7"/><line x1="206" x2="254" y1="88" y2="88" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 5"/>
      {t(150, 160, 'molécules alignées : pas de rotation', { gras: true, size: 11.5, fill: VIOLET })}
      {t(150, 184, 'filtres croisés : lumière éteinte', { size: 11.5 })}{t(150, 204, '(le segment devient sombre)', { size: 11, fill: K.gris })}</g>);
}
export function SvgCouchesCarte() {
  const L = [['rétroéclairage', '#fef3c7', OR], ['polariseur', 'rgba(186,230,253,0.7)', BLEU], ['cristal liquide', 'rgba(237,233,254,0.9)', VIOLET], ['analyseur', 'rgba(187,247,208,0.8)', VERT]];
  return cadre('Les couches d’un afficheur à cristaux liquides, dans l’ordre : rétroéclairage, polariseur, cristal liquide entre deux électrodes, analyseur. La tension appliquée aux électrodes commande chaque zone.', 236,
    <g>{t(150, 22, 'les couches d’un afficheur', { gras: true, size: 12.5 })}
      {L.map(([n, f, c], k) => <g key={n}><rect x={14 + k * 70} y="50" width={k === 2 ? 66 : 52} height="70" rx="6" fill={f} stroke={c} strokeWidth="2.2"/>{t(14 + k * 70 + (k === 2 ? 33 : 26), 140, n.split(' ')[0], { gras: true, size: 10.5, fill: c })}{n.includes(' ') && t(14 + k * 70 + 33, 154, n.split(' ')[1], { gras: true, size: 10.5, fill: c })}</g>)}
      <line x1="14" x2="280" y1="38" y2="38" stroke="#fbbf24" strokeWidth="3"/><polygon points="288,38 278,33 278,43" fill="#fbbf24"/>
      {t(150, 182, 'sans tension : la polarisation tourne de 90°', { size: 11.5 })}{t(150, 200, 'sous tension : elle ne tourne plus', { size: 11.5 })}{t(150, 220, 'la tension commande chaque segment', { size: 11, fill: K.gris })}</g>);
}
export function LcdSchema({ type2: type = 'pixel' }) {
  if (type === 'segments') return <div style={{ maxWidth: 150, margin: '0 auto' }}><Afficheur7 actifs={['a', 'b', 'c']} aria="Un afficheur à sept segments nommés a à g ; chaque segment est une zone avec ses électrodes." etiquettes taille={150}/></div>;
  return cadre('Un point d’afficheur : un rétroéclairage, un polariseur, une cellule de cristal liquide entre deux électrodes, un analyseur.', 150,
    <g><rect x="14" y="40" width="22" height="64" rx="5" fill="#fef3c7" stroke={OR} strokeWidth="2"/><line x1="40" x2="252" y1="72" y2="72" stroke="#fde68a" strokeWidth="4"/>
      <rect x="66" y="40" width="12" height="64" rx="3" fill="rgba(186,230,253,0.7)" stroke={BLEU} strokeWidth="2.2"/>
      <rect x="112" y="40" width="82" height="64" fill="rgba(237,233,254,0.8)" stroke={VIOLET} strokeWidth="2"/><line x1="112" x2="112" y1="40" y2="104" stroke="#38bdf8" strokeWidth="3"/><line x1="194" x2="194" y1="40" y2="104" stroke="#38bdf8" strokeWidth="3"/>
      <rect x="226" y="40" width="12" height="64" rx="3" fill="rgba(187,247,208,0.7)" stroke={VERT} strokeWidth="2.2"/><rect x="262" y="54" width="26" height="36" rx="6" fill="#0f172a"/>
      {t(25, 32, 'lampe', { size: 10.5 })}{t(72, 32, 'polariseur', { size: 10.5, fill: BLEU, gras: true })}{t(153, 32, 'cristal liquide', { size: 10.5, fill: VIOLET, gras: true })}{t(232, 32, 'analyseur', { size: 10.5, fill: VERT, gras: true })}{t(275, 112, 'écran', { size: 10.5 })}
      {t(153, 126, 'deux électrodes (tension)', { size: 10.5, fill: K.gris })}</g>);
}
