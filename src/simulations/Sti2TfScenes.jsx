// Scènes, cartes et schémas d'exercices de la simulation 515 (TP transformateur, terminale STI2D).
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VERT } from "./Sti2dPileCommun";
import * as M from "./sti2TfModele";

const { NB, fixe } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const Appareil = ({ x, y, nom, val, muet }) => <g><rect x={x - 44} y={y - 20} width="88" height="40" rx="7" fill="#0f172a"/><text x={x} y={y + 7} textAnchor="middle" fontSize="18" fontWeight="800" fill="#86efac">{muet || val === undefined ? '– –' : val}</text><T x={x} y={y + 38} s={14} c={GRIS}>{nom}</T></g>;

export function SceneTransfo({ source = 'alternatif', U1v, U2v, I2v, P1v, charge, muet, etroit }) {
  const H = 270;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tp="23" aria-label="Un transformateur de travaux pratiques : générateur au primaire, appareils de mesure et charge au secondaire.">
      <rect x="160" y="56" width="140" height="130" rx="10" fill="#cbd5e1" stroke="#334155" strokeWidth="2.5"/><rect x="190" y="82" width="80" height="78" rx="4" fill="#f8fafc" stroke="#334155" strokeWidth="2"/>
      {[94, 108, 122, 136, 150].map(y => <path key={y} d={`M160,${y} q-20,6 0,12`} fill="none" stroke={ORANGE} strokeWidth="4"/>)}
      {[100, 122, 144].map(y => <path key={y} d={`M300,${y} q20,6 0,12`} fill="none" stroke={BLEU} strokeWidth="4"/>)}
      <T x={230} y={44} s={16}>transformateur</T>
      <circle cx="56" cy="122" r="30" fill="#fff" stroke="#334155" strokeWidth="2.5"/><T x={56} y={129} s={22}>{source === 'continu' ? '=' : '∼'}</T>
      <path d="M56,92 V72 H150 M56,152 V172 H150" stroke="#334155" strokeWidth="2.5" fill="none"/>
      <path d="M310,72 H404 M310,172 H404" stroke="#334155" strokeWidth="2.5" fill="none"/>
      {charge ? <rect x="392" y="96" width="24" height="52" fill="#fde68a" stroke="#334155" strokeWidth="2.5"/> : null}<path d="M404,72 V96 M404,148 V172" stroke="#334155" strokeWidth="2.5" fill="none"/>
      <T x={404} y={52} s={14}>{charge ? 'charge' : 'à vide'}</T>
      <T x={56} y={188} s={14}>{source === 'continu' ? 'continu' : 'alternatif'}</T>
      <Appareil x={56} y={222} nom="U₁ primaire" val={U1v === undefined ? undefined : `${fixe(U1v, 1)} V`} muet={muet}/>
      <Appareil x={170} y={222} nom="P₁ reçue" val={P1v === undefined ? undefined : `${fixe(P1v, 1)} W`} muet={muet}/>
      <Appareil x={290} y={222} nom="U₂ secondaire" val={U2v === undefined ? undefined : `${fixe(U2v, 1)} V`} muet={muet}/>
      <Appareil x={404} y={222} nom="I₂ charge" val={I2v === undefined ? undefined : `${fixe(I2v, 2)} A`} muet={muet}/>
    </svg>);
}

const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteRapport = () => (
  <svg viewBox="0 0 300 100" role="img" style={CARTE} aria-label="Rapport de transformation : tension secondaire divisée par tension primaire, à vide. Plus petit que un : abaisseur.">
    <C x={150} y={28} c={ORANGE}>m = U₂ par U₁, mesurées à vide</C><C x={150} y={58} c={BLEU}>m &lt; 1 : abaisseur ; m &gt; 1 : élévateur</C><C x={150} y={86} w={600}>fonctionne en alternatif seulement</C></svg>);
export const CarteRendement = () => (
  <svg viewBox="0 0 300 100" role="img" style={CARTE} aria-label="Rendement : puissance fournie à la charge divisée par puissance reçue. La différence chauffe le transformateur.">
    <C x={150} y={28} c={VERT}>rendement = P₂ par P₁</C><C x={150} y={58} c={ROUGE}>P₁ − P₂ : pertes, en chaleur</C><C x={150} y={86} w={600}>les pertes montent avec le courant</C></svg>);
export const CarteIsolation = () => (
  <svg viewBox="0 0 300 84" role="img" style={CARTE} aria-label="Isolation galvanique : primaire et secondaire ne sont pas reliés électriquement, l’énergie passe par le champ magnétique.">
    <C x={150} y={28} c={ORANGE}>isolation galvanique</C><C x={150} y={54} w={600}>aucun fil entre primaire et secondaire</C><C x={150} y={76} w={600}>l’énergie passe par le champ magnétique</C></svg>);

export function SchemaSti2Tf({ titre, lignes = [] }) {
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}><SceneTransfo charge muet etroit/>
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(t => <span key={t}> · {t}</span>)}</figcaption>
    </figure>);
}
