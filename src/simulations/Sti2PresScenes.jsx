// Scènes, cartes et schémas d'exercices de la simulation 500 « Sous pression » (terminale STI2D).
// Réutilisable : SceneAppui (personne sur la neige), SceneCuve (capteur à profondeur réglable), SceneHublot.
import { SVG, T, Fleche, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import * as M from "./sti2PresModele";

const { NB, nbf, APPUIS, POIDS } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });

export function SceneAppui({ appui = 'chaussures', cacheP, F = POIDS, S, etroit }) {
  const H = 250, a = { ...APPUIS[appui], S: S ?? APPUIS[appui].S }, p = M.pression(F, a.S), enfonce = Math.min(46, p / 450), largeur = 34 + Math.min(a.S, 0.4) * 260, sol = 168;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-appui="1" aria-label={`Personne de poids ${F} newtons sur la neige.`}>
      <rect x="0" y={sol} width={W} height="52" fill="#e0f2fe"/><path d={`M${230 - largeur / 2},${sol} v${enfonce} h${largeur} v${-enfonce}`} fill="#f8fafc" stroke="#7dd3fc" strokeWidth="2"/>
      <g transform={`translate(0 ${enfonce})`}>
        <circle cx="230" cy="44" r="17" fill="#fde68a" stroke="#92400e" strokeWidth="2.5"/><path d={`M230,61 V118 M230,76 L206,100 M230,76 L254,100 M230,118 L214,${sol - 8} M230,118 L246,${sol - 8}`} stroke="#334155" strokeWidth="7" strokeLinecap="round" fill="none"/>
        <rect x={230 - largeur / 2} y={sol - 9} width={largeur} height="9" rx="4" fill="#7c3aed"/>
      </g>
      <Fleche x1={300} y1={70} x2={300} y2={132} c={ROUGE} ep={4}/><T x={312} y={104} a="start" s={18} c={ROUGE}>F = {F}{NB}N</T>
      {S == null && <T x={70} y={50} s={18}>{a.nom}</T>}<T x={70} y={76} s={17} c={BLEU}>S = {nbf(a.S, 3)}{NB}m²</T>
      {!cacheP && <T x={230} y={240} s={19} c={ORANGE}>p = {nbf(p, 0)}{NB}Pa</T>}
    </svg>);
}

export function SceneCuve({ h = 2, liquide = 'eau', absolu, cacheP, forme = 'droite', etroit }) {
  const H = 270, hMax = 40, yh = 58 + Math.min(h, hMax) / hMax * 170, rho = M.LIQUIDES[liquide].rho, p = absolu ? M.absolue(h, rho) : M.relative(h, rho);
  const bac = forme === 'evasee' ? 'M20,44 H310 L220,246 H100 Z' : 'M40,44 H290 V246 H40 Z';
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-cuve="1" aria-label={`Capteur de pression à ${nbf(h)} mètres de profondeur dans ${M.LIQUIDES[liquide].nom}.`}>
      <path d={bac} fill={liquide === 'huile' ? '#fde68a' : '#bae6fd'} stroke="#334155" strokeWidth="3"/>
      <line x1="160" x2="160" y1="44" y2={yh} stroke="#475569" strokeWidth="2.5"/><circle cx="160" cy={yh} r="12" fill="#f97316" stroke="#7c2d12" strokeWidth="3"/>
      <path d={`M188,58 V${yh}`} stroke={BLEU} strokeWidth="2.5"/><path d={`M181,58 H195 M181,${yh} H195`} stroke={BLEU} strokeWidth="2.5"/>
      <T x={196} y={Math.min((58 + yh) / 2 + 6, 96)} a="start" s={16} c={BLEU}>h = {nbf(h)}{NB}m</T>
      <T x={160} y={28} s={16} c={GRIS}>surface : air</T>
      <T x={388} y={110} s={17}>{absolu ? 'absolue' : 'relative'}</T>
      <rect x="326" y="122" width="124" height="44" rx="10" fill="#fff" stroke="#334155" strokeWidth="2.5"/>
      <T x={388} y={151} s={18} c={ORANGE}>{cacheP ? '?' : `${nbf(p / 100000, 2)} bar`}</T>
      <T x={388} y={192} s={15} c={GRIS}>{M.LIQUIDES[liquide].nom}</T>
    </svg>);
}

export function SceneHublot({ h = 30, S = 0.05, cacheF, etroit }) {
  const eau = h == null ? 'eau' : `eau, ${h}${NB}m`;
  const H = 232;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-hublot="1" aria-label={`Hublot de surface ${nbf(S)} mètre carré sous l’eau.`}>
      <rect x="0" y="24" width="244" height="190" fill="#7dd3fc"/><rect x="244" y="24" width="216" height="190" fill="#e2e8f0"/>
      <rect x="232" y="24" width="24" height="190" fill="#64748b"/><rect x="232" y="80" width="24" height="82" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="3"/>
      {[96, 121, 146].map(y => <Fleche key={y} x1={150} y1={y} x2={228} y2={y} c={ROUGE} ep={4}/>)}
      <T x={122} y={58} s={18}>{eau}</T><T x={352} y={58} s={18}>air dans l’engin</T>
      <T x={122} y={196} s={17} c={BLEU}>S = {nbf(S)}{NB}m²</T>
      <T x={352} y={124} s={18} c={ROUGE}>{cacheF ? 'F = ?' : `F = ${nbf(M.forcePressante(M.relative(h), S) / 1000, 1)} kN`}</T>
    </svg>);
}

// Manomètre : lit une pression relative
export function SceneManometre({ bar = 2.2, etroit }) {
  const H = 232, a = (-225 + Math.min(bar, 8) / 8 * 270) * Math.PI / 180;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-manometre="1" aria-label={`Manomètre indiquant ${nbf(bar)} bar en pression relative.`}>
      <circle cx="230" cy="112" r="96" fill="#fff" stroke="#334155" strokeWidth="7"/>
      {[0, 2, 4, 6, 8].map(v => { const b = (-225 + v / 8 * 270) * Math.PI / 180; return <g key={v}><line x1={230 + 78 * Math.cos(b)} y1={112 + 78 * Math.sin(b)} x2={230 + 90 * Math.cos(b)} y2={112 + 90 * Math.sin(b)} stroke={ENCRE} strokeWidth="3"/><T x={230 + 62 * Math.cos(b)} y={118 + 62 * Math.sin(b)} s={17}>{v}</T></g>; })}
      <line x1="230" y1="112" x2={230 + 72 * Math.cos(a)} y2={112 + 72 * Math.sin(a)} stroke={ROUGE} strokeWidth="5" strokeLinecap="round"/><circle cx="230" cy="112" r="8" fill={ENCRE}/>
      <T x={230} y={190} s={18} c={ORANGE}>{nbf(bar)}{NB}bar</T><T x={230} y={226} s={16} c={GRIS}>manomètre : pression relative</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CartePression = () => (
  <svg viewBox="0 0 300 96" role="img" style={CARTE} aria-label="Force pressante : F égale p fois S. La pression est en pascals, la force en newtons, la surface en mètres carrés. Un bar vaut cent mille pascals.">
    <C x={150} y={30} s={20} c={ORANGE}>F = p × S</C><C x={150} y={58} w={600}>p (Pa), F (N), S (m²)</C><C x={150} y={84} w={600}>1 bar = 100 000 Pa</C></svg>);
export const CarteHydro = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Principe fondamental de l’hydrostatique : la différence de pression égale rho fois g fois h. Elle ne dépend pas de la forme du récipient.">
    <C x={150} y={30} s={20} c={ORANGE}>Δp = ρ × g × h</C><C x={150} y={56} w={600}>ρ (kg/m³), g (N/kg), h (m)</C><C x={150} y={82} c={BLEU}>ne dépend pas de la forme</C><C x={150} y={104} w={600}>eau : environ 1 bar tous les 10 m</C></svg>);
export const CarteAbsolue = () => (
  <svg viewBox="0 0 300 96" role="img" style={CARTE} aria-label="Pression absolue égale pression relative plus pression atmosphérique, environ un bar.">
    <C x={150} y={30} c={ORANGE}>absolue = relative + atmosphérique</C><C x={150} y={58} w={600}>atmosphère : environ 1 bar</C><C x={150} y={84} w={600}>un manomètre indique souvent la relative</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti2Pres({ titre, vue, lignes = [], appui, h, liquide, absolu, forme, S, F, bar, cacheP }) {
  const scene = vue === 'appui' ? <SceneAppui appui={appui} F={F} S={S} cacheP={cacheP !== false} etroit/> : vue === 'manometre' ? <SceneManometre bar={bar} etroit/> : vue === 'hublot' ? <SceneHublot h={h} S={S} cacheF etroit/>
    : <SceneCuve h={h} liquide={liquide} absolu={absolu} forme={forme} cacheP={cacheP !== false} etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
