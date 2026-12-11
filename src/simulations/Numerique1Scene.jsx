/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 418 « L'image numérique : coder, stocker, transmettre » (première STL). Valeurs : numerique1Modele.js.
import { Formule } from "../commun";
import * as M from "./numerique1Modele";

const K = { txt: '#0f172a', gris: '#475569', bleu: '#0369a1', orange: '#ea580c', vert: '#15803d' };
const css = ([r, v, b]) => `rgb(${r},${v},${b})`;
// valeur affichée d'un pixel selon le codage
export function couleurPixel(p, codage, bits) {
  if (codage === 'gris') { const g = M.quantifie(M.gris(p), bits); return [g, g, g]; }
  if (codage === 'nb') { const g = M.gris(p) >= 128 ? 255 : 0; return [g, g, g]; }
  return p.map(v => M.quantifie(v, bits));
}

// ───────────── L'image, pixel par pixel ─────────────
export function Grille({ codage = 'rvb', bits = 8, nombres = false, sel = null, onSel, titre }) {
  const C = 36, W = M.L * C, Hh = M.H * C;
  return (
    <svg viewBox={`0 0 ${W} ${Hh}`} style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto', borderRadius: 6, cursor: onSel ? 'pointer' : 'default' }} role="img"
      aria-label={titre || `Image de ${M.L} × ${M.H} pixels, codée ${codage === 'rvb' ? `en RVB sur ${bits} bits par couleur` : codage === 'gris' ? `en niveaux de gris sur ${bits} bits` : 'en noir et blanc'}.`}>
      {M.IMAGE.map((ligne, j) => ligne.map((p, i) => {
        const c = couleurPixel(p, codage, bits), lum = M.gris(c);
        return <g key={`${i}-${j}`} onClick={onSel ? () => onSel([i, j]) : undefined}>
          <rect x={i * C} y={j * C} width={C} height={C} fill={css(c)} stroke={nombres ? 'rgba(15,23,42,.25)' : 'none'} strokeWidth="1" />
          {nombres && codage !== 'rvb' && <text x={i * C + C / 2} y={j * C + C / 2 + 5} textAnchor="middle" fontSize={bits > 4 ? 16 : 19} fontWeight="600" fill={lum > 140 ? '#0f172a' : 'white'}>{codage === 'nb' ? (lum > 128 ? 1 : 0) : M.code(M.gris(p), bits)}</text>}
        </g>;
      }))}
      {sel && <rect x={sel[0] * C + 1.5} y={sel[1] * C + 1.5} width={C - 3} height={C - 3} fill="none" stroke={K.orange} strokeWidth="4" />}
    </svg>);
}
// valeurs du pixel choisi
export function ValeursPixel({ p, codage, bits }) {
  const c = couleurPixel(p, codage, bits);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: 15, color: K.txt }}>
      <span style={{ width: 44, height: 44, borderRadius: 8, background: css(c), border: '2px solid #cbd5e1', flex: 'none' }} />
      {codage === 'rvb' ? <span>(R, V, B) = <strong>({c.map((v, k) => <span key={k} style={{ color: ['#dc2626', '#16a34a', '#2563eb'][k] }}>{k ? ' ; ' : ''}{M.code(p[k], bits)}</span>)})</strong> {bits < 8 ? `(codes de 0 à ${M.niveaux(bits) - 1})` : ''}</span>
        : <span>valeur stockée : <strong>{codage === 'nb' ? (M.gris(p) >= 128 ? 1 : 0) : M.code(M.gris(p), bits)}</strong> {codage === 'gris' ? `(de 0 à ${M.niveaux(bits) - 1})` : '(0 ou 1)'}</span>}
    </div>);
}

// ───────────── Chaîne de transmission ─────────────
const BLOCS = [['image', 'source'], ['codage', 'numérisation'], ['émetteur', ''], ['canal', ''], ['récepteur', ''], ['décodage', ''], ['écran', 'destinataire']];
export function Chaine({ canal = 'onde radio', actif = null, masquer = [] }) {
  // deux rangées (4 + 3 blocs) : textes lisibles sur téléphone (≥ 10 px rendus à 390 px)
  const w = 90, g = 10, pos = k => (k < 4 ? [6 + k * (w + g), 16] : [6 + (k - 4) * (w + g), 112]);
  return (
    <svg viewBox="0 0 400 200" style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', background: '#f8fafc', borderRadius: 10 }} role="img" aria-label={`Chaîne de transmission : image, codage, émetteur, canal (${canal}), récepteur, décodage, écran.`}>
      <defs><marker id="nflc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={K.gris} /></marker></defs>
      {BLOCS.map(([n, s], k) => { const [x, y] = pos(k), on = actif === k, cache = masquer.includes(k); return <g key={k}>
        <rect x={x} y={y} width={w} height="52" rx="8" fill={on ? '#ffedd5' : k === 3 ? '#e0f2fe' : 'white'} stroke={on ? K.orange : '#94a3b8'} strokeWidth={on ? 3 : 1.5} />
        <text x={x + w / 2} y={y + 23} textAnchor="middle" fontSize="15" fontWeight="700" fill={K.txt}>{cache ? '?' : n}</text>
        <text x={x + w / 2} y={y + 42} textAnchor="middle" fontSize="13" fill={K.gris}>{cache ? '' : k === 3 ? canal : s}</text>
        {k < BLOCS.length - 1 && k !== 3 && <line x1={x + w} y1={y + 26} x2={x + w + g - 1} y2={y + 26} stroke={K.gris} strokeWidth="2" markerEnd="url(#nflc)" />}
      </g>; })}
      <path d="M 351 68 L 351 90 L 51 90 L 51 110" fill="none" stroke={K.gris} strokeWidth="2" markerEnd="url(#nflc)" />
      <text x="200" y="190" textAnchor="middle" fontSize="13" fill={K.gris}>des bits (0 et 1) circulent de l’émetteur au récepteur</text>
    </svg>);
}

// ───────────── Barre de durée de transmission ─────────────
export function BarreDuree({ t, max = 60, titre }) {
  const f = Math.min(1, t / max);
  return (
    <div style={{ fontSize: 14, color: K.txt }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>{titre}</span><span>{M.dureeTexte(t)}</span></div>
      <div style={{ height: 14, borderRadius: 7, background: '#e2e8f0', overflow: 'hidden', marginTop: 4 }}><div style={{ width: `${Math.max(2, f * 100)}%`, height: '100%', background: t <= max ? K.vert : '#dc2626' }} /></div>
      <div style={{ fontSize: 12.5, color: K.gris, marginTop: 2 }}>barre pleine : {M.dureeTexte(max)}{t > max ? ' (dépassé)' : ''}</div>
    </div>);
}

// ───────────── Cartes « À retenir » ─────────────
const Carte = ({ children, label, h = 150 }) => <svg viewBox={`0 0 300 ${h}`} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: 'white', borderRadius: 8 }} role="img" aria-label={label}>{children}</svg>;
export function CarteGris() {
  const v = [0, 64, 128, 192, 255];
  return <Carte label="Niveaux de gris sur 8 bits : un nombre de 0 (noir) à 255 (blanc) par pixel, soit 256 niveaux." h={120}>
    {v.map((x, k) => <g key={k}><rect x={14 + k * 56} y="16" width="48" height="48" fill={`rgb(${x},${x},${x})`} stroke="#94a3b8" /><text x={38 + k * 56} y="84" textAnchor="middle" fontSize="15" fontWeight="700" fill={K.txt}>{x}</text></g>)}
    <text x="150" y="110" textAnchor="middle" fontSize="13" fill={K.gris}>8 bits : 2⁸ = 256 niveaux (0 = noir, 255 = blanc)</text>
  </Carte>;
}
export function CarteRVB() {
  return <Carte label="RVB : chaque pixel est décrit par trois nombres de 0 à 255, rouge, vert et bleu ; 3 octets par pixel." h={130}>
    {[[[255, 0, 0], 'R'], [[0, 255, 0], 'V'], [[0, 0, 255], 'B']].map(([c, n], k) => <g key={k}><rect x={20 + k * 60} y="20" width="50" height="50" fill={css(c)} /><text x={45 + k * 60} y="90" textAnchor="middle" fontSize="15" fontWeight="700" fill={K.txt}>{n}</text></g>)}
    <text x="212" y="52" fontSize="26" fill={K.gris}>→</text><rect x="240" y="20" width="50" height="50" fill="rgb(255,200,40)" stroke="#94a3b8" />
    <text x="296" y="90" textAnchor="end" fontSize="12.5" fill={K.gris}>(255 ; 200 ; 40)</text>
    <text x="150" y="120" textAnchor="middle" fontSize="13" fill={K.gris}>un pixel = 3 nombres de 0 à 255 = 3 octets</text>
  </Carte>;
}
export function CarteChaine() {
  return <Carte label="Chaîne de transmission : codage, émetteur, canal, récepteur, décodage ; débit en bit/s ; durée = taille en bits divisée par le débit." h={110}>
    {['codage', 'émetteur', 'canal', 'récepteur', 'décodage'].map((n, k) => <g key={k}><rect x={4 + k * 59} y="22" width="54" height="36" rx="6" fill={k === 2 ? '#e0f2fe' : 'white'} stroke="#94a3b8" /><text x={31 + k * 59} y="45" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={K.txt}>{n}</text></g>)}
    <text x="150" y="90" textAnchor="middle" fontSize="13" fill={K.gris}>durée : taille en bits divisée par le débit D</text>
  </Carte>;
}
export function CarteFormats() {
  return <Carte label="Formats : BMP non compressé ; PNG compressé sans pertes ; JPEG compressé avec pertes, le plus léger pour les photos." h={130}>
    {[['BMP', 1, 'non compressé'], ['PNG', 0.5, 'sans pertes'], ['JPEG', 0.1, 'avec pertes']].map(([n, f, s], k) => <g key={k}>
      <text x="10" y={30 + k * 34} fontSize="14" fontWeight="700" fill={K.txt}>{n}</text>
      <rect x="60" y={18 + k * 34} width={120 * f} height="16" rx="3" fill={[K.gris, K.bleu, K.orange][k]} />
      <text x={66 + 120 * f} y={31 + k * 34} fontSize="12.5" fill={K.gris}>{s}</text></g>)}
    <text x="150" y="122" textAnchor="middle" fontSize="12.5" fill={K.gris}>taille du fichier pour une même photo</text>
  </Carte>;
}
export function CarteDebits() {
  const L = [['Bluetooth', 2e6], ['4G', 30e6], ['Wi-Fi', 300e6], ['fibre', 1e9], ['USB 3', 5e9]];
  const X = d => 90 + (Math.log10(d) - 6) * 36;
  return <Carte label="Débits utiles typiques, du Bluetooth (quelques Mbit/s) à l’USB 3 (quelques Gbit/s) : plus de mille fois plus." h={150}>
    {L.map(([n, d], k) => <g key={n}><text x="8" y={22 + k * 24} fontSize="13" fontWeight="700" fill={K.txt}>{n}</text>
      <rect x="90" y={11 + k * 24} width={Math.max(4, X(d) - 90)} height="14" rx="3" fill={[K.gris, K.bleu, K.bleu, K.vert, K.vert][k]} />
      <text x={X(d) + 6} y={22 + k * 24} fontSize="12.5" fill={K.gris}>{M.debitTexte(d)}</text></g>)}
    <text x="150" y="144" textAnchor="middle" fontSize="12.5" fill={K.gris}>longueurs en échelle logarithmique</text>
  </Carte>;
}
export const F_TAILLE = <Formule><mtext>taille (octets)</mtext><mo>=</mo><mtext>largeur</mtext><mo>×</mo><mtext>hauteur</mtext><mo>×</mo><mtext>octets par pixel</mtext></Formule>;
export const F_DUREE = <Formule><mi>t</mi><mo>=</mo><mfrac><mtext>taille (bits)</mtext><mi>D</mi></mfrac></Formule>;
