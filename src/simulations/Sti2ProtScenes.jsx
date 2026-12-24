// Scènes, cartes et schémas d'exercices de la simulation 498 « Protéger les personnes et le matériel » (terminale STI2D).
// Réutilisable : SceneTableau (différentiel, disjoncteur, appareils, défaut), SceneSeuils (effets du courant sur le corps, INRS).
import { SVG, T, haut, reste, ENCRE, GRIS, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import * as M from "./sti2ProtModele";

const { NB, nbf, APPAREILS, SEUILS } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });

// ══════════ 1. Le tableau électrique ══════════
export function SceneTableau({ liste = [], fuite = 0, etat = 'auto', masquer, t = 0, etroit }) {
  const H = 262, coupe = etat === 'auto' ? M.coupure(liste, fuite) : etat, I = M.courant(liste), sous = !coupe;
  const boite = (x, titre, val, ouvert) => <g><rect x={x} y="22" width="118" height="92" rx="11" fill={ouvert ? '#fee2e2' : '#fff'} stroke={ouvert ? ROUGE : '#334155'} strokeWidth="3"/>
    <T x={x + 59} y={44} s={17}>{titre}</T><T x={x + 59} y={66} s={16} c={BLEU}>{val}</T>
    <line x1={x + 40} y1="98" x2={x + 78} y2={ouvert ? 78 : 98} stroke={ENCRE} strokeWidth="4" strokeLinecap="round"/><circle cx={x + 40} cy="98" r="5" fill={ENCRE}/><circle cx={x + 80} cy="98" r="5" fill={ENCRE}/></g>;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-tableau="1" aria-label={`Tableau électrique : ${liste.length ? liste.map(k => APPAREILS[k].nom).join(', ') : 'aucun appareil'} branché${liste.length > 1 ? 's' : ''}.`}>
      {boite(14, 'différentiel', `${M.SENSIBILITE}${NB}mA`, coupe === 'differentiel')}
      {boite(160, 'disjoncteur', `${M.CALIBRE}${NB}A`, coupe === 'disjoncteur')}
      <path d="M132,68 H160 M278,68 H446 V152 H30" fill="none" stroke={sous ? '#f59e0b' : '#94a3b8'} strokeWidth="4"/>
      {sous && [0, 1, 2].map(i => <circle key={i} cx={446 - reste(t * 0.25 + i / 3, 1) * 416} cy="152" r="4.5" fill="#fde047" stroke="#b45309"/>)}
      {liste.map((k, i) => { const x = 40 + i * 104; return <g key={k}><line x1={x + 40} y1="152" x2={x + 40} y2="166" stroke="#334155" strokeWidth="3"/>
        <rect x={x} y="166" width="88" height="52" rx="10" fill={sous ? '#fef9c3' : '#e2e8f0'} stroke="#64748b" strokeWidth="2.5"/><T x={x + 44} y={188} s={17}>{APPAREILS[k].nom}</T><T x={x + 44} y={209} s={17} c={ORANGE}>{nbf(APPAREILS[k].I)}{NB}A</T></g>; })}
      {fuite > 0 && <g><path d="M380,152 q10,18 -4,30 l12,4 l-20,26" fill="none" stroke={ROUGE} strokeWidth="4"/><T x={372} y={232} s={17} c={ROUGE}>fuite {nbf(fuite)}{NB}mA</T><path d="M352,244 H392 M360,251 H384 M367,258 H377" stroke={ENCRE} strokeWidth="3"/></g>}
      {!masquer && <T x={306} y={46} s={17} a="start" c={ENCRE}>I = {nbf(I, 1)}{NB}A</T>}
      {!masquer && coupe && <T x={300} y={104} s={17} a="start" c={ROUGE}>coupé !</T>}
      {!liste.length && !fuite && !masquer && <T x={230} y={196} s={17} c={GRIS}>aucun appareil branché</T>}
    </svg>);
}

// ══════════ 2. Les seuils de dangerosité (INRS) ══════════
export function SceneSeuils({ mA, masque = [], etroit }) {
  const H = 262;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-seuils="1" aria-label={`Effets du courant alternatif sur le corps : ${SEUILS.map(([s, n]) => `${nbf(s)} milliampères, ${n}`).join(' ; ')}.`}>
      <T x={230} y={22} s={17}>courant qui traverse le corps (alternatif)</T>
      {SEUILS.map(([s, n], i) => { const actif = mA != null && M.effet(mA) === n;
        return <g key={s}><rect x="8" y={34 + i * 42} width="444" height="36" rx="9" fill={actif ? '#fef3c7' : ['#dcfce7', '#fef9c3', '#fed7aa', '#fecaca', '#fca5a5'][i]} stroke={actif ? ORANGE : 'none'} strokeWidth="3"/>
          <text x="20" y={58 + i * 42} fontSize="17" fontWeight="800" fill={ENCRE}>{nbf(s)}{NB}mA</text><text x="112" y={58 + i * 42} fontSize="15" fontWeight="600" fill={ENCRE}>{masque.includes(i) ? '?' : n}</text></g>; })}
      <T x={448} y={258} s={16} a="end" c={GRIS} w={600}>source : INRS</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteSeuils = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Seuils publiés par l’INRS en courant alternatif : on ne lâche plus prise à partir de 10 milliampères, fibrillation du cœur à partir de 40 milliampères pendant 5 secondes.">
    <C x={150} y={28} c={ORANGE}>10 mA : on ne lâche plus prise</C><C x={150} y={58} c={ROUGE}>40 mA pendant 5 s : le cœur fibrille</C><C x={150} y={90} w={600}>très peu de courant suffit à être dangereux</C></svg>);
export const CartePersonnes = () => (
  <svg viewBox="0 0 300 118" role="img" style={CARTE} aria-label="Protéger les personnes : isolation, très basse tension, disjoncteur différentiel de 30 milliampères.">
    <C x={150} y={22}>protéger les personnes</C><C x={150} y={52} w={600}>isolation des fils et des appareils</C><C x={150} y={78} w={600}>très basse tension</C><C x={150} y={104} c={BLEU}>différentiel 30 mA : détecte une fuite</C></svg>);
export const CarteMateriel = () => (
  <svg viewBox="0 0 300 108" role="img" style={CARTE} aria-label="Protéger le matériel et les câbles : fusible ou disjoncteur, qui coupent quand l’intensité dépasse leur calibre.">
    <C x={150} y={22}>protéger le matériel et les câbles</C><C x={150} y={52} w={600}>fusible ou disjoncteur</C><C x={150} y={78} w={600}>coupent au-dessus du calibre (ex. 16 A)</C><C x={150} y={102} c={ROUGE}>ne protègent pas une personne</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti2Prot({ titre, vue, lignes = [], liste, fuite, mA, masque, etat }) {
  const scene = vue === 'seuils' ? <SceneSeuils mA={mA} masque={masque} etroit/> : <SceneTableau liste={liste} fuite={fuite} etat={etat} masquer etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
