// Simulation 439, parcours 2 « Pour aller plus loin : masses molaires moyennes » (cours de Mme Bonnet, notions seulement ; hors référentiel).
//  SvgDistribution : courbe de distribution Nᵢ = f(Mᵢ) en barres, avec repères Mₙ (bleu) et M_w (orange) ; mode « deux » : part en nombre et part en masse.
//  SvgEchantillon : un échantillon réduit (une chaîne dessinée pour cent), chaînes mélangées.
//  Schémas des cartes « À retenir » (viewBox 300 de large).
import * as M from "./polymerisationModele";

const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', BLEUC = '#7dd3fc', ORANGE = '#ea580c', ORANGEC = '#fdba74', VERT = '#16a34a', VIOLET = '#7c3aed';
const kg = v => M.nbf(v / 1000, v / 1000 >= 100 ? 0 : 1);
const IndW = ({ f = 0.75 }) => <tspan dy="4" fontSize={`${f}em`}>w</tspan>;

// pops : [{N, M}] ; xmax en kg/mol ; marques : { Mn, Mw } (booléens) ; valeurs : écrire les valeurs des moyennes
export function SvgDistribution({ pops, mode = 'nombre', xmax = 110, pas = 20, largeur = 8, marques = {}, valeurs = false, titre, etroit, etiquettes = true, aria }) {
  const f = etroit ? 1.15 : 1;
  const W = 420, x0 = 54, x1 = 404, yTop = 50, yAxe = 206, H = mode === 'deux' ? 266 : 248;
  const X = m => x0 + (m / 1000) / xmax * (x1 - x0);
  const fr = M.fractions(pops), moy = M.moyennes(pops);
  const vmax = mode === 'deux' ? Math.max(...fr.map(p => Math.max(p.x, p.w))) : Math.max(...pops.map(p => p.N));
  const Y = v => yAxe - v / (vmax * 1.08) * (yAxe - yTop);
  const lw = Math.max(4, largeur / xmax * (x1 - x0));
  const peu = pops.length <= 5;
  const ticks = []; for (let t = 0; t <= xmax + 1e-9; t += pas) ticks.push(t);
  // repères des moyennes : Mₙ en haut, M_w juste en dessous (deux lignes, jamais superposées)
  const rep = [];
  if (marques.Mn && moy) rep.push({ k: 'n', x: X(moy.Mn), y: 18, c: BLEU, v: moy.Mn });
  if (marques.Mw && moy) rep.push({ k: 'w', x: X(moy.Mw), y: 36, c: ORANGE, v: moy.Mw });
  const lbl = aria || `${titre ? titre + ' : ' : ''}courbe de distribution des masses molaires, nombre de chaînes en fonction de la masse molaire.${rep.length ? ' Repères des moyennes dessinés.' : ''}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={lbl} className="sans-zoom"
      style={{ display: 'block', maxWidth: 480, margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      {/* axes */}
      <line x1={x0} x2={x1 + 6} y1={yAxe} y2={yAxe} stroke={GRIS} strokeWidth="1.5"/>
      <line x1={x0} x2={x0} y1={yAxe} y2={yTop - 6} stroke={GRIS} strokeWidth="1.5"/>
      {ticks.map(t => <g key={t}><line x1={X(t * 1000)} x2={X(t * 1000)} y1={yAxe} y2={yAxe + 5} stroke={GRIS}/>
        <text x={X(t * 1000)} y={yAxe + 19 * f} textAnchor="middle" fontSize={12.5 * f} fill={GRIS}>{t}</text></g>)}
      <text x={x1} y={yAxe + 36 * f} textAnchor="end" fontSize={13 * f} fill={GRIS}>M (kg/mol)</text>
      <text transform={`translate(${18} ${(yAxe + yTop) / 2}) rotate(-90)`} textAnchor="middle" fontSize={13 * f} fill={GRIS}>{mode === 'deux' ? 'part (%)' : 'nombre de chaînes N'}</text>
      {/* barres */}
      {mode === 'deux' ? fr.map((p, i) => {
        const xc = X(p.M), bw = Math.min(lw, 22);
        return <g key={i}>
          <rect x={xc - bw - 1} y={Y(p.x)} width={bw} height={yAxe - Y(p.x)} rx="2" fill={BLEUC} stroke={BLEU}/>
          <rect x={xc + 1} y={Y(p.w)} width={bw} height={yAxe - Y(p.w)} rx="2" fill={ORANGEC} stroke={ORANGE}/>
          {peu && etiquettes && <><text x={xc - bw / 2 - 1} y={Y(p.x) - 5} textAnchor="middle" fontSize={12 * f} fontWeight="700" fill={BLEU} stroke="#fff" strokeWidth="3" paintOrder="stroke">{Math.round(p.x * 100)}</text>
            <text x={xc + bw / 2 + 1} y={Y(p.w) - 5} textAnchor="middle" fontSize={12 * f} fontWeight="700" fill={ORANGE} stroke="#fff" strokeWidth="3" paintOrder="stroke">{Math.round(p.w * 100)}</text></>}
        </g>;
      }) : pops.map((p, i) => <g key={i}>
        <rect x={X(p.M) - lw / 2} y={Y(p.N)} width={lw} height={yAxe - Y(p.N)} rx="2" fill={p.M >= M.M_LONGUES ? '#ddd6fe' : '#bae6fd'} stroke={p.M >= M.M_LONGUES ? VIOLET : BLEU}/>
        {peu && etiquettes && <text x={X(p.M)} y={Y(p.N) - 5} textAnchor="middle" fontSize={12.5 * f} fontWeight="700" fill={INK} stroke="#fff" strokeWidth="3" paintOrder="stroke">{p.N}</text>}
      </g>)}
      {/* repères */}
      {rep.map(r => <g key={r.k}>
        <line x1={r.x} x2={r.x} y1={r.y + 5} y2={yAxe} stroke={r.c} strokeWidth="2.2" strokeDasharray="6 4"/>
        <text x={Math.min(x1 - 4, Math.max(x0 + 4, r.x))} y={r.y} textAnchor={r.x > x1 - 70 ? 'end' : r.x < x0 + 70 ? 'start' : 'middle'} fontSize={13.5 * f} fontWeight="700" fill={r.c}
          stroke="#fff" strokeWidth="3" paintOrder="stroke">M{r.k === 'n' ? 'ₙ' : <IndW/>}{valeurs ? <tspan dy={r.k === 'w' ? -4 : 0}>{` = ${kg(r.v)} kg/mol`}</tspan> : null}</text>
      </g>)}
      {mode === 'deux' && <g fontSize={12.5 * f}>
        <rect x={x0} y={H - 18} width="12" height="10" fill={BLEUC} stroke={BLEU}/><text x={x0 + 17} y={H - 9} fill={BLEU} fontWeight="700">part en nombre</text>
        <rect x={x0 + 160} y={H - 18} width="12" height="10" fill={ORANGEC} stroke={ORANGE}/><text x={x0 + 177} y={H - 9} fill={ORANGE} fontWeight="700">part en masse</text>
      </g>}
    </svg>);
}

// Échantillon réduit : une chaîne dessinée pour 100 ; une perle = 10 kg/mol. Positions fixées à la main, chaînes mélangées.
const CHAINES = [
  { n: 10, x: 40, y: 44, a: -6 }, { n: 2, x: 330, y: 32, a: 12 }, { n: 5, x: 240, y: 70, a: -10 },
  { n: 2, x: 52, y: 100, a: 8 }, { n: 5, x: 130, y: 108, a: 6 }, { n: 2, x: 330, y: 104, a: -14 },
];
export function SvgEchantillon({ etroit }) {
  const f = etroit ? 1.15 : 1, d = 17;
  const coul = n => (n >= 10 ? VIOLET : n >= 5 ? BLEU : VERT);
  return (
    <svg viewBox="0 0 420 168" width="100%" role="img" className="sans-zoom" aria-label="Échantillon réduit du lot : six chaînes mélangées, trois courtes de deux perles, deux moyennes de cinq perles et une longue de dix perles. Une perle vaut 10 kg/mol, une chaîne dessinée en représente cent."
      style={{ display: 'block', maxWidth: 480, margin: '0 auto', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      {CHAINES.map((c, i) => {
        const r = c.a * Math.PI / 180, pts = Array.from({ length: c.n }, (_, k) => [c.x + k * d * Math.cos(r), c.y + k * d * Math.sin(r) + (k % 2 ? 4 : -4)]);
        return <g key={i}>
          <polyline points={pts.map(p => p.join(',')).join(' ')} fill="none" stroke={coul(c.n)} strokeWidth="3"/>
          {pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="7" fill={coul(c.n)} stroke="#fff" strokeWidth="1.5"/>)}
        </g>;
      })}
      <text x="12" y={158} fontSize={12.5 * f} fill={GRIS}>1 perle = 10 kg/mol ; 1 chaîne dessinée pour 100 chaînes</text>
    </svg>);
}

// ---------- cartes « À retenir » ----------
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const Chaine = ({ x, y, n, c, d = 13 }) => <g><line x1={x} x2={x + (n - 1) * d} y1={y} y2={y} stroke={c} strokeWidth="2.6"/>{Array.from({ length: n }, (_, k) => <circle key={k} cx={x + k * d} cy={y} r="5" fill={c} stroke="#fff" strokeWidth="1.2"/>)}</g>;
const Fraction = ({ x, y, haut, bas, l, s = 14 }) => <g>
  <text x={x} y={y - 7} textAnchor="middle" fontSize={s} fontWeight="700" fill={INK}>{haut}</text>
  <line x1={x - l / 2} x2={x + l / 2} y1={y} y2={y} stroke={INK} strokeWidth="1.5"/>
  <text x={x} y={y + 17} textAnchor="middle" fontSize={s} fontWeight="700" fill={INK}>{bas}</text></g>;

// 1. Moyenne en nombre
export const SvgRetenirMn = () => (
  <Cadre h={176} label="Masse molaire moyenne en nombre : chaque chaîne compte pour une, quelle que soit sa longueur. Mₙ est la somme des Nᵢ fois Mᵢ divisée par le nombre total de chaînes.">
    <Chaine x={62} y={26} n={2} c={VERT}/><Chaine x={62} y={46} n={2} c={VERT}/><Chaine x={62} y={66} n={2} c={VERT}/>
    <Chaine x={130} y={26} n={5} c={BLEU}/><Chaine x={130} y={46} n={5} c={BLEU}/><Chaine x={130} y={66} n={9} c={VIOLET}/>
    <text x="150" y="96" textAnchor="middle" fontSize="12.5" fill={GRIS}>chaque chaîne compte pour une</text>
    <text x="70" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={BLEU}>Mₙ =</text>
    <Fraction x={168} y={134} haut="Σ Nᵢ·Mᵢ" bas="Σ Nᵢ" l={92}/>
    <text x="150" y="168" textAnchor="middle" fontSize="12.5" fill={GRIS}>Nᵢ chaînes de masse molaire Mᵢ</text>
  </Cadre>);

// 2. Moyenne en masse
export const SvgRetenirMw = () => (
  <Cadre h={186} label="Masse molaire moyenne en masse : chaque chaîne compte selon sa masse, les chaînes lourdes pèsent davantage. M_w est la somme des Nᵢ fois Mᵢ au carré divisée par la somme des Nᵢ fois Mᵢ. M_w est toujours supérieure ou égale à Mₙ.">
    {/* balance */}
    <line x1="150" x2="150" y1="30" y2="84" stroke={GRIS} strokeWidth="3"/><path d="M134 88 H166 L150 78 Z" fill={GRIS}/>
    <line x1="60" x2="240" y1="30" y2="44" stroke={GRIS} strokeWidth="3"/>
    <path d="M30 44 H110" stroke={GRIS} strokeWidth="2"/><line x1="60" x2="60" y1="30" y2="44" stroke={GRIS}/>
    <path d="M196 58 H284" stroke={GRIS} strokeWidth="2"/><line x1="240" x2="240" y1="44" y2="58" stroke={GRIS}/>
    <Chaine x={64} y={38} n={2} c={VERT} d={11}/>
    <Chaine x={198} y={52} n={8} c={VIOLET} d={12}/>
    <text x="150" y="106" textAnchor="middle" fontSize="12.5" fill={GRIS}>une chaîne longue pèse plus qu’une courte</text>
    <text x="64" y="148" textAnchor="middle" fontSize="16" fontWeight="700" fill={ORANGE}>M<IndW/> <tspan dy="-4">=</tspan></text>
    <Fraction x={164} y={142} haut="Σ Nᵢ·Mᵢ²" bas="Σ Nᵢ·Mᵢ" l={92}/>
    <text x="150" y="178" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>toujours : M<tspan dy="3" fontSize="10">w</tspan><tspan dy="-3"> ≥ Mₙ</tspan></text>
  </Cadre>);

// 3. Indice de polymolécularité
const Courbe = ({ x0, larg, haut, c, y0 = 104 }) => {
  const pts = Array.from({ length: 41 }, (_, k) => { const u = k / 40, x = x0 + u * 120, g = Math.exp(-0.5 * ((u - 0.4) / larg) ** 2); return [x, y0 - g * haut]; });
  return <path d={`M${pts.map(p => p.join(' ')).join(' L')}`} fill="none" stroke={c} strokeWidth="2.6"/>;
};
export const SvgRetenirIp = () => (
  <Cadre h={182} label="Indice de polymolécularité : M_w divisé par Mₙ. Distribution étroite : Ip proche de 1. Distribution large : Ip grand. Ip égal à 1 : toutes les chaînes ont la même masse molaire, polymère monodispersé.">
    <line x1="16" x2="140" y1="104" y2="104" stroke={GRIS}/><line x1="160" x2="284" y1="104" y2="104" stroke={GRIS}/>
    <Courbe x0={18} larg={0.06} haut={74} c={BLEU}/><Courbe x0={160} larg={0.22} haut={40} c={ORANGE}/>
    <text x="78" y="124" textAnchor="middle" fontSize="13" fontWeight="700" fill={BLEU}>étroite : Ip ≈ 1</text>
    <text x="222" y="124" textAnchor="middle" fontSize="13" fontWeight="700" fill={ORANGE}>large : Ip grand</text>
    <text x="96" y="160" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>Ip =</text>
    <text x="164" y="150" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>M<tspan dy="4" fontSize="11">w</tspan></text>
    <line x1="146" x2="182" y1="156" y2="156" stroke={INK} strokeWidth="1.5"/>
    <text x="164" y="174" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>Mₙ</text>
    <text x="194" y="168" fontSize="14" fontWeight="700" fill={INK}>≥ 1</text>
  </Cadre>);

// 4. Degrés de polymérisation moyens
export const SvgRetenirDPn = () => (
  <Cadre h={150} label="Degrés de polymérisation moyens : DPₙ égale Mₙ divisée par M₀ ; DP_w égale M_w divisée par M₀ ; et Ip égale DP_w divisé par DPₙ.">
    <text x="76" y="50" textAnchor="middle" fontSize="15" fontWeight="700" fill={BLEU}>DPₙ =</text>
    <Fraction x={132} y={44} haut="Mₙ" bas="M₀" l={36} s={15}/>
    <text x="206" y="50" textAnchor="middle" fontSize="15" fontWeight="700" fill={ORANGE}>DP<tspan dy="4" fontSize="11">w</tspan><tspan dy="-4"> =</tspan></text>
    <text x="256" y="37" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>M<tspan dy="4" fontSize="11">w</tspan></text>
    <line x1="238" x2="274" y1="44" y2="44" stroke={INK} strokeWidth="1.5"/>
    <text x="256" y="61" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>M₀</text>
    <text x="110" y="112" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>Ip =</text>
    <text x="168" y="101" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>DP<tspan dy="4" fontSize="11">w</tspan></text>
    <line x1="146" x2="190" y1="108" y2="108" stroke={INK} strokeWidth="1.5"/>
    <text x="168" y="126" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>DPₙ</text>
    <text x="150" y="144" textAnchor="middle" fontSize="12.5" fill={GRIS}>M₀ : masse molaire du motif (g/mol)</text>
  </Cadre>);
