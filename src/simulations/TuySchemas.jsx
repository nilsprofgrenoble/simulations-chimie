// Cartes « À retenir » de la simulation 329 (extrémités, tuyau ouvert, tuyau fermé, spectres, instruments à vent) et schémas neutres des exercices.
// Cartes : viewBox de 300 de large, textes de 12,5 à 16, maxWidth 320.
import { K, svgStyle } from "./schemaOutils";
import { FormuleSvg } from "../svgFrac";

const OR = '#ea580c', VERT = '#15803d', BLEU = '#0369a1', NOIR = '#1e293b';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const poly = (pts, col, sw = 2.6, extra = {}) => <polyline points={pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill="none" stroke={col} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" {...extra}/>;
const ampli = (type, h, u) => (type === 'ouvert' ? Math.cos(h * Math.PI * u) : Math.sin(h * Math.PI * u / 2));
// Tuyau horizontal de x0 à x0 + w (centre yc, demi-hauteur hh) avec, en option, la forme du mode h (amplitude A)
const tuyau = (type, x0, w, yc, hh = 14, h = 0, A = 11, col = BLEU) => (
  <g>
    <rect x={x0} y={yc - hh - 3} width={w} height="4" rx="2" fill="#64748b"/><rect x={x0} y={yc + hh - 1} width={w} height="4" rx="2" fill="#64748b"/>
    {type === 'ferme' && <rect x={x0 - 5} y={yc - hh - 3} width="6" height={2 * hh + 7} rx="2" fill="#475569"/>}
    {h > 0 && <g>{poly(Array.from({ length: 81 }, (_, i) => [x0 + w * i / 80, yc - A * ampli(type, h, i / 80)]), col, 2.4)}{poly(Array.from({ length: 81 }, (_, i) => [x0 + w * i / 80, yc + A * ampli(type, h, i / 80)]), col, 2.4)}</g>}
  </g>);

// Carte 1 : extrémités d’un tuyau
export function SvgExtremitesCarte() {
  const x0 = 56, w = 188;
  return cadre('Dans un tuyau, l’extrémité fermée est un nœud de l’onde stationnaire, car l’air n’y bouge pas. L’extrémité ouverte est un ventre, car l’air y bouge librement.', 218,
    <g>
      {t(150, 24, 'Extrémités d’un tuyau', { size: 14.5, gras: true })}
      {tuyau('ferme', x0, w, 74, 16, 1, 12)}
      <circle cx={x0 - 2} cy="74" r="11" fill={NOIR}/>{t(x0 - 2, 79, 'N', { size: 13, gras: true, fill: '#fff' })}
      <circle cx={x0 + w} cy="74" r="11" fill={VERT}/>{t(x0 + w, 79, 'V', { size: 13, gras: true, fill: '#fff' })}
      {t(150, 118, 'fermé : nœud à gauche, ventre à droite', { size: 12.5, gras: true, fill: BLEU })}
      {tuyau('ouvert', x0, w, 156, 16, 1, 12)}
      <circle cx={x0} cy="156" r="11" fill={VERT}/>{t(x0, 161, 'V', { size: 13, gras: true, fill: '#fff' })}
      <circle cx={x0 + w} cy="156" r="11" fill={VERT}/>{t(x0 + w, 161, 'V', { size: 13, gras: true, fill: '#fff' })}
      {t(150, 200, 'ouvert : un ventre à chaque bout', { size: 12.5, gras: true, fill: BLEU })}
    </g>);
}

// Carte 2 : tuyau ouvert aux deux bouts, λ = 2L/n
export function SvgOuvertCarte() {
  const x0 = 36, w = 150;
  return cadre('Un tuyau ouvert aux deux bouts a un ventre à chaque extrémité. Le mode de rang n a n fuseaux. La longueur d’onde vaut deux L divisé par n, et la fréquence est n fois f1 avec f1 égal à v divisé par deux L.', 274,
    <g>
      {t(150, 24, 'Tuyau ouvert aux deux bouts', { size: 14.5, gras: true })}
      {[1, 2, 3].map((n, i) => { const yc = 66 + i * 50; return (<g key={n}>
        {tuyau('ouvert', x0, w, yc, 18, n, 13)}{t(18, yc + 5, `${n}`, { size: 15, gras: true, fill: K.gris })}
        <FormuleSvg x={246} y={yc + 6} s={13} c={OR} parts={[`λ = `, { h: '2L', b: `${n}` }]}/></g>); })}
      <FormuleSvg x={95} y={236} s={14} c={K.txt} parts={['fₙ = n × f₁']}/>
      <FormuleSvg x={215} y={236} s={14} c={K.txt} parts={['f₁ = ', { h: 'v', b: '2L' }]}/>
      {t(150, 262, 'tous les harmoniques existent', { size: 12.5, gras: true, fill: BLEU })}
    </g>);
}

// Carte 3 : tuyau fermé à une extrémité, λ = 4L/h, rangs impairs
export function SvgFermeCarte() {
  const x0 = 38, w = 148;
  return cadre('Un tuyau fermé à une extrémité a un nœud côté fermé et un ventre côté ouvert. Seuls les rangs impairs existent : 1, 3, 5. La longueur d’onde vaut quatre L divisé par h, et la fréquence est h fois f1 avec f1 égal à v divisé par quatre L.', 274,
    <g>
      {t(150, 24, 'Tuyau fermé à une extrémité', { size: 14.5, gras: true })}
      {[1, 3, 5].map((h, i) => { const yc = 66 + i * 50; return (<g key={h}>
        {tuyau('ferme', x0, w, yc, 18, h, 13)}{t(18, yc + 5, `${h}`, { size: 15, gras: true, fill: K.gris })}
        <FormuleSvg x={246} y={yc + 6} s={13} c={OR} parts={[`λ = `, { h: '4L', b: `${h}` }]}/></g>); })}
      <FormuleSvg x={95} y={236} s={14} c={K.txt} parts={['fₕ = h × f₁']}/>
      <FormuleSvg x={215} y={236} s={14} c={K.txt} parts={['f₁ = ', { h: 'v', b: '4L' }]}/>
      {t(150, 262, 'seulement les rangs impairs h = 1, 3, 5…', { size: 12.5, gras: true, fill: BLEU })}
    </g>);
}

// Carte 4 : spectres comparés (ouvert : tous les harmoniques ; fermé : rangs impairs)
export function SvgSpectresCarte() {
  const x0 = 40, yb = [96, 200];
  const spectre = (y, type) => (<g>
    <line x1={x0} x2={270} y1={y} y2={y} stroke={NOIR} strokeWidth="2"/>
    {Array.from({ length: 8 }, (_, i) => { const h = i + 1, a = type === 'ouvert' || h % 2 ? 1 / h : 0, x = x0 + 16 + i * 29;
      return (<g key={h}>{a > 0 && <rect x={x - 7} y={y - a * 56} width="14" height={a * 56} rx="2" fill={i === 0 ? OR : BLEU}/>}{t(x, y + 15, i === 0 ? 'f₁' : `${h}f₁`, { size: 11.5, gras: true, fill: a > 0 ? NOIR : '#94a3b8' })}</g>); })}
  </g>);
  return cadre('Le son d’un tuyau ouvert contient tous les harmoniques. Le son d’un tuyau fermé à une extrémité ne contient que les harmoniques de rang impair. Les timbres sont différents, pour un même fondamental.', 236,
    <g>
      {t(150, 24, 'Timbre : spectres comparés', { size: 14.5, gras: true })}
      {t(150, 40, 'tuyau ouvert', { size: 12.5, gras: true, fill: BLEU })}{spectre(yb[0] + 6, 'ouvert')}
      {t(150, 130, 'tuyau fermé', { size: 12.5, gras: true, fill: BLEU })}{spectre(yb[1] - 24, 'ferme')}
      {t(150, 222, 'harmoniques pairs absents', { size: 12.5, gras: true, fill: OR })}
    </g>);
}

// Carte 5 : instruments à vent (longueur du tuyau, doigté)
export function SvgInstrumentsAirCarte() {
  return cadre('Plus un tuyau est long, plus son fondamental est grave. Dans un instrument à vent, le musicien ouvre des trous : il raccourcit le tuyau qui résonne et le son monte. Un tuyau fermé à une extrémité sonne une octave plus bas qu’un tuyau ouvert de même longueur.', 262,
    <g>
      {t(150, 24, 'Instruments à vent', { size: 14.5, gras: true })}
      {tuyau('ouvert', 40, 200, 62, 14, 1, 10)}{t(262, 66, 'long', { size: 13, gras: true, fill: OR })}{t(150, 94, 'son plus grave', { size: 12.5, fill: K.gris })}
      {tuyau('ouvert', 40, 100, 126, 14, 1, 10)}{t(262, 130, 'court', { size: 13, gras: true, fill: VERT })}{t(90, 158, 'son plus aigu', { size: 12.5, fill: K.gris })}
      <line x1="30" x2="270" y1="174" y2="174" stroke={K.clair}/>
      {tuyau('ferme', 40, 200, 206, 14, 1, 10)}{t(262, 210, 'fermé', { size: 13, gras: true, fill: BLEU })}{t(150, 244, 'même longueur que le tuyau ouvert : une octave plus bas', { size: 11.5, fill: K.gris })}
    </g>);
}

// ---------- schémas neutres des exercices (480 de large) ----------
const Cad = ({ h, titre, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6 }}>
    <svg viewBox={`0 0 480 ${h}`} style={{ width: '100%', display: 'block' }} role="img" aria-label={titre}>{children}</svg>
  </div>);
const hp = (x, y) => <g><rect x={x + 12} y={y - 18} width="20" height="36" rx="4" fill="#475569"/><polygon points={`${x + 12},${y - 18} ${x},${y - 28} ${x},${y + 28} ${x + 12},${y + 18}`} fill="#94a3b8" stroke="#475569" strokeWidth="1.5"/></g>;
// Tuyau(x) neutre : type 'ouvert', 'ferme' ou 'deux' (un fermé et un ouvert, de même longueur) ; h > 0 : forme du mode (extrémités non repérées)
export function TuyTube({ type2: type = 'ouvert', h = 0 }) {
  const big = (ty, y, nom) => (<g>
    <rect x="70" y={y - 30} width="330" height="6" rx="3" fill="#64748b"/><rect x="70" y={y + 24} width="330" height="6" rx="3" fill="#64748b"/>
    {ty === 'ferme' && <rect x="60" y={y - 30} width="10" height="60" rx="3" fill="#475569"/>}
    {h > 0 && poly(Array.from({ length: 101 }, (_, i) => [70 + 330 * i / 100, y - 20 * ampli(ty, h, i / 100)]), BLEU, 3)}{h > 0 && poly(Array.from({ length: 101 }, (_, i) => [70 + 330 * i / 100, y + 20 * ampli(ty, h, i / 100)]), BLEU, 3)}
    {hp(404, y)}<text x="240" y={y + 52} textAnchor="middle" fontSize="15" fill={K.gris}>{nom}</text>
  </g>);
  return type === 'deux'
    ? <Cad h={236} titre="Deux tuyaux de même longueur : l’un fermé à une extrémité, l’autre ouvert aux deux bouts, chacun excité par un haut-parleur">{big('ferme', 60, 'tuyau fermé à gauche')}{big('ouvert', 168, 'tuyau ouvert aux deux bouts')}</Cad>
    : <Cad h={132} titre={type === 'ferme' ? 'Tuyau fermé à gauche, ouvert à droite, excité par un haut-parleur' : 'Tuyau ouvert aux deux bouts, excité par un haut-parleur'}>{big(type, 56, type === 'ferme' ? 'tuyau fermé à gauche, ouvert à droite' : 'tuyau ouvert aux deux bouts')}</Cad>;
}
