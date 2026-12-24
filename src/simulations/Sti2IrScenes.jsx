// Scènes, cartes et schémas d'exercices de la simulation 516 (TP transmission d'un message, terminale STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti2IrModele";

const { nbf } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });

export function SceneLiaison({ support = 'infrarouge', obstacle = 'aucun', dist = 1, envoye, muet, etroit }) {
  const H = 270, n = M.niveau(support, obstacle, dist), ok = n >= M.SEUIL;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="24" aria-label="Un émetteur envoie un message à un récepteur par infrarouge, radio ou fibre optique.">
      <rect x="12" y="70" width="84" height="70" rx="10" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5"/><rect x="364" y="70" width="84" height="70" rx="10" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5"/>
      <T x={54} y={112} s={16}>émetteur</T><T x={406} y={112} s={16}>récepteur</T>
      {support === 'fibre' ? <path d={obstacle === 'fibre pliée' ? 'M96,105 C190,105 180,30 230,30 C280,30 200,150 260,105 S330,105 364,105' : 'M96,105 H364'} fill="none" stroke="#38bdf8" strokeWidth="9" strokeLinecap="round"/>
        : support === 'radio' ? [130, 165, 200, 235, 270, 305].map(x => <path key={x} d={`M${x},80 q14,25 0,50`} fill="none" stroke={BLEU} strokeWidth="3"/>)
          : <g><path d="M96,105 H356" stroke={ROUGE} strokeWidth="3" strokeDasharray="10 8"/><path d="M356,105 l-14,-7 v14 Z" fill={ROUGE}/></g>}
      {(obstacle === 'carton' || obstacle === 'mur') && support !== 'fibre' && <rect x="218" y="60" width={obstacle === 'mur' ? 30 : 14} height="90" fill={obstacle === 'mur' ? '#b45309' : '#d6b58a'} stroke="#334155" strokeWidth="2"/>}
      <T x={230} y={175} s={15} c={GRIS}>{muet ? support : `${support} · ${nbf(dist)} m${obstacle === 'aucun' ? '' : ` · ${obstacle}`}`}</T>
      <rect x="12" y="194" width="200" height="56" rx="8" fill="#0f172a"/><text x="112" y="216" textAnchor="middle" fontSize="14" fill="#e2e8f0">envoyé</text><text x="112" y="240" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fbbf24">{muet || !envoye ? '– – – –' : M.MESSAGE}</text>
      <rect x="248" y="194" width="200" height="56" rx="8" fill="#0f172a"/><text x="348" y="216" textAnchor="middle" fontSize="14" fill="#e2e8f0">{muet || !envoye ? 'reçu' : `reçu (${n} %)`}</text><text x="348" y="240" textAnchor="middle" fontSize="20" fontWeight="800" fill={ok ? '#86efac' : '#fca5a5'}>{muet || !envoye ? '– – – –' : M.recu(support, obstacle, dist)}</text>
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteChaine = () => (
  <svg viewBox="0 0 300 84" role="img" style={CARTE} aria-label="Une transmission : émetteur, canal, récepteur, avec un code commun.">
    <C x={150} y={28} c={ORANGE}>émetteur → canal → récepteur</C><C x={150} y={54} w={600}>le message est codé en 0 et 1</C><C x={150} y={76} w={600}>les deux côtés partagent le code</C></svg>);
export const CarteSupports = () => (
  <svg viewBox="0 0 300 100" role="img" style={CARTE} aria-label="Infrarouge : en ligne droite, arrêté par un obstacle opaque. Radio : traverse des murs. Fibre : guide la lumière sur de longues distances.">
    <C x={150} y={26} c={ROUGE}>infrarouge : en ligne droite</C><C x={150} y={56} c={BLEU}>radio : passe à travers des murs</C><C x={150} y={86} c={VERT}>fibre : guide la lumière, loin</C></svg>);
export const CarteDebit = () => (
  <svg viewBox="0 0 300 84" role="img" style={CARTE} aria-label="Durée de transmission : nombre de bits divisé par le débit en bits par seconde.">
    <C x={150} y={28} c={ORANGE}>durée = nombre de bits par débit</C><C x={150} y={56} w={600}>débit en bit par seconde</C></svg>);

export function SchemaSti2Ir({ titre, support = 'radio', lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}><SceneLiaison support={support} muet etroit/>
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
