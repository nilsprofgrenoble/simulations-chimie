// Scènes, cartes et schémas d'exercices de la simulation 509 (TP tableur, terminale STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti2TbModele";

const { NB, nbf } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });

// Feuille de calcul : colonnes t, E, P ; les cellules vides restent blanches
export function SceneFeuille({ E = M.JEUX['vélo électrique'].E, nP = 0, sel, formule, muet, etroit }) {
  const H = 270, P = M.puissances(E), X = [44, 150, 284], larg = [106, 134, 134];
  const cel = (x, y, w, t, c, fond) => <g><rect x={x} y={y} width={w} height="28" fill={fond || '#fff'} stroke="#94a3b8"/><text x={x + w / 2} y={y + 20} textAnchor="middle" fontSize="17" fontWeight="700" fill={c || ENCRE}>{t}</text></g>;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="11" aria-label="Une feuille de calcul avec une colonne temps, une colonne énergie et une colonne puissance.">
      {cel(10, 10, 34, '', ENCRE, '#e2e8f0')}{['A : t (h)', 'B : E (Wh)', 'C : P (W)'].map((n, k) => <g key={n}>{cel(X[k], 10, larg[k], n, ENCRE, '#e2e8f0')}</g>)}
      {E.map((e, i) => <g key={i}>{cel(10, 38 + i * 28, 34, i + 2, GRIS, '#e2e8f0')}{cel(X[0], 38 + i * 28, larg[0], muet ? '…' : nbf(i * M.DT))}{cel(X[1], 38 + i * 28, larg[1], muet ? '…' : nbf(e))}
        {cel(X[2], 38 + i * 28, larg[2], i > 0 && i <= nP ? nbf(P[i - 1]) : '', ORANGE, sel === i ? '#fef9c3' : undefined)}</g>)}
      {formule && <g><rect x="10" y="240" width="408" height="26" rx="5" fill="#0f172a"/><text x="214" y="258" textAnchor="middle" fontSize="16" fontFamily="monospace" fill="#86efac">{formule}</text></g>}
    </svg>);
}

export function SceneGraphe({ valeurs, unite = 'P (W)', barres = true, etroit, muet }) {
  const H = 220, max = Math.max(1, ...valeurs) * 1.15, n = valeurs.length, l = 370 / n;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="12" aria-label={barres ? 'Histogramme de la puissance au cours du temps.' : 'Courbe de l’énergie au cours du temps.'}>
      <line x1="56" x2="436" y1="180" y2="180" stroke={ENCRE} strokeWidth="2"/><line x1="56" x2="56" y1="30" y2="180" stroke={ENCRE} strokeWidth="2"/>
      {barres ? valeurs.map((v, i) => <g key={i}><rect x={60 + i * l} y={180 - v / max * 140} width={l - 6} height={v / max * 140} fill={ORANGE} opacity="0.85"/>{!muet && <text x={60 + i * l + (l - 6) / 2} y={175 - v / max * 140} textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>{nbf(v)}</text>}</g>)
        : <><path d={valeurs.map((v, i) => `${i ? 'L' : 'M'}${60 + i * (370 / (n - 1))},${180 - v / max * 140}`).join('')} fill="none" stroke={BLEU} strokeWidth="3.5"/>{valeurs.map((v, i) => <circle key={i} cx={60 + i * (370 / (n - 1))} cy={180 - v / max * 140} r="4" fill={BLEU}/>)}{!muet && <text x="430" y={172 - valeurs[n - 1] / max * 140} textAnchor="end" fontSize="16" fontWeight="800" fill={BLEU}>{nbf(valeurs[n - 1])}</text>}</>}
      <T x={104} y={20} s={17} c={GRIS}>{unite}</T><T x={400} y={208} s={17} c={GRIS}>temps (h)</T>
    </svg>);
}

export const CodePython = ({ ligne = 'E = E + p * dt' }) => (
  <pre style={{ margin: 0, padding: '10px 12px', background: '#0f172a', color: '#e2e8f0', borderRadius: 10, fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap', maxWidth: '100%' }}>
    {`P = [40, 60, 30, 20, 80, 70]  # W
dt = 0.5  # h
E = 0
for p in P:
    ${ligne}
print(E)  # Wh`}
  </pre>);

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CartePinst = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="La puissance est la variation d’énergie par unité de temps. Instantanée : dérivée de l’énergie.">
    <C x={150} y={28} c={ORANGE}>P = variation de E par durée</C><C x={150} y={54} w={600}>instantanée : la dérivée de E</C><C x={150} y={80} c={BLEU}>Wh et h donnent des W</C></svg>);
export const CarteSomme = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Énergie obtenue en additionnant les aires : puissance fois durée.">
    <C x={150} y={28} c={ORANGE}>E = somme des P × durée</C><C x={150} y={54} w={600}>l’aire sous la courbe P(t)</C><C x={150} y={80} c={BLEU}>tableur ou boucle en Python</C></svg>);
export const CarteAutonomie = () => (
  <svg viewBox="0 0 300 92" role="img" style={CARTE} aria-label="Autonomie égale énergie stockée divisée par puissance moyenne, si la consommation reste la même.">
    <C x={150} y={28} c={VERT}>autonomie : E stockée par P moyenne</C><C x={150} y={54} w={600}>en heures</C><C x={150} y={80} c={ROUGE}>si l’usage reste le même</C></svg>);

export function SchemaSti2Tb({ titre, lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}><SceneFeuille muet etroit/>
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
