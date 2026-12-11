/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 420 « Préparer une solution » (première STL, PCM).
// Verrerie dessinée comme au laboratoire : fiole jaugée (col étroit, trait de jauge), pipette jaugée (deux traits), balance avec coupelle.
// Couleur d'une solution proportionnelle à sa concentration (sol1Modele.couleurSolution).
import * as S from "./sol1Modele";
import { FormuleSvg } from "../svgFrac";

const NB = S.NB, ec = S.ecrit;
export const COUL = { txt: '#0f172a', txt2: '#475569', verre: '#64748b', p: '#dc2626', n: '#64748b', bleu: '#0369a1', vert: '#15803d', orange: '#ea580c' };
const stl = (max = 480) => ({ width: '100%', maxWidth: max, height: 'auto', display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 });
const cs = stl(320);
export const T = ({ x, y, children, s = 15, c = COUL.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' }}>{children}</text>;

// ---------- noyau ----------
// symbole ᴬ_Z X : trois textes séparés (pas de décalage de ligne de base)
function Symbole({ x, y, A, Z, X, s = 30, c = COUL.txt }) {
  return <g><text x={x} y={y - s * 0.55} textAnchor="end" fontSize={s * 0.5} fontWeight="700" fill={COUL.n}>{A}</text>
    <text x={x} y={y + s * 0.3} textAnchor="end" fontSize={s * 0.5} fontWeight="700" fill={COUL.p}>{Z}</text>
    <text x={x + 3} y={y + s * 0.3} fontSize={s} fontWeight="800" fill={c}>{X}</text></g>;
}
const NOY = (() => { const p = []; let s = 0.77; const R = () => { s = (s * 9301 + 0.49297) % 1; return s; }; for (let i = 0; i < 70; i++) { const r = 4.2 * Math.sqrt(i + 0.5), a = i * 2.39996 + R() * 0.2; p.push([r * Math.cos(a), r * Math.sin(a)]); } return p; })();
export function Noyau({ Z, A, X, label, montrerNombres = true }) {
  const N = A - Z, ordre = Array.from({ length: A }, (_, i) => ((i * 37) % A) < Z ? 'p' : 'n');
  let np = ordre.filter(o => o === 'p').length; for (let i = 0; np < Z && i < A; i++) if (ordre[i] === 'n') { ordre[i] = 'p'; np++; }
  for (let i = A - 1; np > Z && i >= 0; i--) if (ordre[i] === 'p') { ordre[i] = 'n'; np--; }
  return (
    <svg viewBox="0 -34 420 240" style={stl(420)} role="img" aria-label={label || `Noyau de ${X} : ${Z} protons et ${N} neutrons, ${A} nucléons.`}>
      <circle cx="120" cy="96" r="58" fill="#f8fafc" stroke="#cbd5e1" />
      {NOY.slice(0, A).map(([x, y], i) => <circle key={i} cx={120 + x * 1.15} cy={96 + y * 1.15} r="5.6" fill={ordre[i] === 'p' ? COUL.p : '#94a3b8'} stroke="white" strokeWidth="1" />)}
      <Symbole x={300} y={88} A={A} Z={Z} X={X} s={44} />
      <T x={318} y={22} s={13} c={COUL.n}>A : nombre de nucléons</T><line x1="292" x2="288" y1="28" y2="50" stroke={COUL.n} strokeWidth="1.3" />
      <line x1="288" x2="284" y1="110" y2="124" stroke={COUL.p} strokeWidth="1.3" /><T x={318} y={138} s={13} c={COUL.p}>Z : nombre de protons</T>
      <circle cx="248" cy="162" r="6" fill={COUL.p} /><T x={260} y={167} s={14} a="start" c={COUL.p}>{montrerNombres ? `proton : ${Z}` : 'proton'}</T>
      <circle cx="248" cy="186" r="6" fill="#94a3b8" /><T x={260} y={191} s={14} a="start" c={COUL.txt2}>{montrerNombres ? `neutron : ${N}` : 'neutron'}</T>
    </svg>);
}

// ---------- verrerie ----------
// fiole jaugée : volume affiché, remplissage (0 à 1, 1 = trait de jauge), couleur
export function Fiole({ x, y, w = 70, V, rempl = 1, couleur = 'rgb(224,242,254)', titre, sous }) {
  // fiole jaugée dessinée comme au labo : long col étroit (trait de jauge), panse ronde, fond plat
  const h = w * 1.9, n = Math.max(3.5, w * 0.1), R = w / 2, yBase = y + h, yc = y + h * 0.5, yt = y + h * 0.18, f = R * 0.66, rc = R * 0.22;
  const contour = `M ${x - n - 2} ${y} L ${x - n} ${y + 4} L ${x - n} ${yc} C ${x - n} ${yc + R * 0.5}, ${x - R} ${yc + R * 0.5}, ${x - R} ${yBase - R * 0.6}`
    + ` C ${x - R} ${yBase - R * 0.3}, ${x - f - rc * 0.2} ${yBase}, ${x - f + rc} ${yBase} L ${x + f - rc} ${yBase}`
    + ` C ${x + f + rc * 0.2} ${yBase}, ${x + R} ${yBase - R * 0.3}, ${x + R} ${yBase - R * 0.6} C ${x + R} ${yc + R * 0.5}, ${x + n} ${yc + R * 0.5}, ${x + n} ${yc} L ${x + n} ${y + 4} L ${x + n + 2} ${y}`;
  const bas = yBase - 1, haut = yc + R * 0.15;   // niveau du liquide : panse remplie de bas en haut, puis col jusqu'au trait
  const niveau = rempl >= 1 ? yt : bas - Math.min(1, rempl / 0.85) * (bas - haut);
  const id = `fio${Math.round(x)}${Math.round(y)}`;
  return <g>
    <defs><clipPath id={id}><path d={contour + ' Z'} /></clipPath></defs>
    {rempl > 0 && <rect x={x - R - 2} y={niveau} width={2 * R + 4} height={yBase - niveau + 2} fill={couleur} clipPath={`url(#${id})`} />}
    <path d={contour} fill="none" stroke={COUL.verre} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
    <path d={`M ${x - R * 0.45} ${yc + R * 0.62} Q ${x - R * 0.78} ${yc + R * 0.75} ${x - R * 0.8} ${yBase - R * 0.75}`} fill="none" stroke="white" strokeWidth={Math.max(2, w * 0.04)} strokeLinecap="round" opacity="0.8" />
    <line x1={x - n - 5} x2={x + n + 5} y1={yt} y2={yt} stroke="#0f172a" strokeWidth="2" />
    {V != null && <T x={x} y={yBase - R * 0.3} s={Math.max(11, w * 0.17)}>{`${V}${NB}mL`}</T>}
    {titre && <T x={x} y={yBase + 22} s={14}>{titre}</T>}
    {sous && <T x={x} y={yBase + 40} s={12.5} c={COUL.txt2} w={600}>{sous}</T>}
  </g>;
}
export function Pipette({ x, y, h = 170, V, couleur = null }) {
  const b1 = y + h * 0.42, b2 = y + h * 0.66;
  return <g>
    {couleur && <path d={`M ${x - 2.5} ${y + h * 0.3} L ${x - 2.5} ${b1} Q ${x - 9} ${b1 + 6} ${x - 9} ${(b1 + b2) / 2} Q ${x - 9} ${b2 - 6} ${x - 2.5} ${b2} L ${x - 1} ${y + h} L ${x + 1} ${y + h} L ${x + 2.5} ${b2} Q ${x + 9} ${b2 - 6} ${x + 9} ${(b1 + b2) / 2} Q ${x + 9} ${b1 + 6} ${x + 2.5} ${b1} L ${x + 2.5} ${y + h * 0.3} Z`} fill={couleur} />}
    <path d={`M ${x - 3} ${y} L ${x - 3} ${b1} Q ${x - 10} ${b1 + 6} ${x - 10} ${(b1 + b2) / 2} Q ${x - 10} ${b2 - 6} ${x - 3} ${b2} L ${x - 1.2} ${y + h} M ${x + 3} ${y} L ${x + 3} ${b1} Q ${x + 10} ${b1 + 6} ${x + 10} ${(b1 + b2) / 2} Q ${x + 10} ${b2 - 6} ${x + 3} ${b2} L ${x + 1.2} ${y + h}`} fill="none" stroke={COUL.verre} strokeWidth="2" />
    <line x1={x - 6} x2={x + 6} y1={y + h * 0.3} y2={y + h * 0.3} stroke="#0f172a" strokeWidth="1.8" />
    {V != null && <T x={x + 16} y={(b1 + b2) / 2 + 5} s={13} a="start">{V}{NB}mL</T>}
  </g>;
}
export function Balance({ x, y, m, label = 'balance' }) {
  return <g>
    <rect x={x - 70} y={y} width="140" height="44" rx="8" fill="#e2e8f0" stroke="#94a3b8" />
    <rect x={x - 50} y={y + 10} width="100" height="24" rx="4" fill="#ecfccb" stroke="#65a30d" />
    <text x={x} y={y + 28} textAnchor="middle" fontSize="16" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#14532d">{m == null ? '0,000 g' : `${S.nbf(m, 3)} g`}</text>
    <rect x={x - 44} y={y - 8} width="88" height="8" rx="3" fill="#94a3b8" />
    <path d={`M ${x - 34} ${y - 8} Q ${x} ${y - 22} ${x + 34} ${y - 8}`} fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" />
    <T x={x} y={y + 62} s={12.5} c={COUL.txt2} w={600}>{label}</T>
  </g>;
}

// étapes d'une dissolution (0 pesée, 1 transfert, 2 dissolution aux deux tiers, 3 trait de jauge, 4 homogénéisation)
export function Preparation({ s, m, V, c, etape = 4, label, seule = false }) {
  const coul = S.couleurSolution(s, etape >= 2 ? c * (etape === 2 ? 1.5 : 1) : 0), rempl = etape < 2 ? 0 : etape === 2 ? 0.55 : 1;
  const noms = ['1. Peser', '2. Transférer', '3. Dissoudre', '4. Compléter', '5. Homogénéiser'];
  return (
    <svg viewBox={seule ? "120 30 240 240" : "0 -26 480 296"} style={stl(seule ? 260 : 480)} role="img" aria-label={label || `Préparation par dissolution : ${noms[etape]}. Masse ${S.nbf(m, 3)} g de ${s.nom}, fiole jaugée de ${V} mL.`}>
      {!seule && <Balance x={110} y={186} m={etape === 0 ? m : 0} label={etape === 0 ? 'peser le solide' : 'balance'} />}
      {etape === 0 && m > 0 && <g><path d="M 88 166 L 132 166 L 126 177 L 94 177 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5" strokeLinejoin="round" /><path d="M 98 167 Q 110 154 122 167 Z" fill={s.couleur ? `rgb(${s.couleur.join(',')})` : '#e2e8f0'} stroke="#64748b" strokeWidth="1" /></g>}
      {etape === 1 && <g><path d="M 330 26 L 380 26 L 361 60 L 361 80 L 349 80 L 349 60 Z" fill="#f1f5f9" stroke="#64748b" strokeWidth="2" /><path d="M 346 50 Q 355 38 364 50 Z" fill={s.couleur ? `rgb(${s.couleur.join(',')})` : '#e2e8f0'} stroke="#64748b" strokeWidth="1" /><T x={410} y={46} s={12.5} a="start" c={COUL.txt2} w={600}>entonnoir</T></g>}
      <g transform={seule ? 'translate(-115 0)' : undefined}><Fiole x={355} y={70} w={86} V={V} rempl={rempl} couleur={coul} />
        {etape === 4 && <g><rect x={345} y={58} width={20} height={14} rx={3} fill="#475569" /><path d="M 322 50 A 36 20 0 1 1 388 50" fill="none" stroke={COUL.orange} strokeWidth="2.4" markerEnd="url(#sol1fo)" />{!seule && <T x={355} y={262} s={12.5} c={COUL.orange} w={600}>boucher, retourner plusieurs fois</T>}</g>}</g>
      {etape === 2 && <path d="M 322 250 a 33 9 0 1 0 66 0" fill="none" stroke="#0f172a" strokeWidth="2" markerEnd="url(#sol1fl)" />}
      {etape === 3 && <g><path d="M 415 12 L 415 2 Q 415 -8 404 -5 L 364 44" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="408" y="10" width="14" height="8" rx="2" fill="#475569" /><rect x="396" y="18" width="38" height="50" rx="10" fill="#e0f2fe" stroke="#64748b" strokeWidth="2" />
        <circle cx="363" cy="53" r="2.6" fill={COUL.bleu} /><circle cx="363" cy="62" r="2.6" fill={COUL.bleu} />
        <text x="427" y="85" fontSize="12.5" fontWeight="600" fill={COUL.bleu} textAnchor="middle">pissette</text><text x="427" y="100" fontSize="12.5" fontWeight="600" fill={COUL.bleu} textAnchor="middle" style={{ paintOrder: "stroke", stroke: "white", strokeWidth: 3 }}>goutte à goutte</text></g>}
      <defs><marker id="sol1fo" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={COUL.orange} /></marker><marker id="sol1fl" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#0f172a" /></marker></defs>
      {!seule && <T x={240} y={-6} s={16} c={COUL.orange}>{noms[etape]}</T>}
    </svg>);
}
// dilution : mère dans un bécher, pipette, fiole fille
export function Dilution({ s, cm, Vp, Vf, label, vm = '?' }) {
  const cf = Vp ? cm * Vp / Vf : 0;
  return (
    <svg viewBox="0 -20 480 290" style={stl(480)} role="img" aria-label={label || `Dilution : on prélève ${Vp} mL de solution mère avec une pipette jaugée et on complète à ${Vf} mL dans une fiole jaugée.`}>
      <rect x="42" y="160" width="106" height="78" rx="6" fill={S.couleurSolution(s, cm)} />
      <path d="M 34 114 Q 40 116 40 122 L 40 230 Q 40 240 50 240 L 140 240 Q 150 240 150 230 L 150 120" fill="none" stroke={COUL.verre} strokeWidth="2.6" strokeLinejoin="round" />
      <T x={95} y={262} s={14}>solution mère</T>
      {Vp ? <><rect x={233} y={14} width={14} height={30} rx={6} fill="#94a3b8" stroke="#475569" strokeWidth="1.5" /><Pipette x={240} y={40} h={180} V={Vp} couleur={S.couleurSolution(s, cm)} />
      <path d="M 150 140 Q 185 108 222 104" fill="none" stroke={COUL.orange} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#sol1fd)" /><T x={176} y={98} s={12.5} c={COUL.orange} w={600}>prélever</T>
      <path d="M 262 120 Q 300 96 334 104" fill="none" stroke={COUL.orange} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#sol1fd)" /><T x={300} y={86} s={12.5} c={COUL.orange} w={600}>verser</T>
      <defs><marker id="sol1fd" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={COUL.orange} /></marker></defs></>
        : <><path d="M 160 150 Q 245 70 330 120" fill="none" stroke={COUL.orange} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#sol1fd)" /><T x={245} y={80} s={14} c={COUL.orange}>V mère = {vm}</T><defs><marker id="sol1fd" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={COUL.orange} /></marker></defs></>}
      <Fiole x={385} y={56} w={80} V={Vf} rempl={1} couleur={S.couleurSolution(s, cf)} />
      <T x={385} y={262} s={14}>solution fille</T>
    </svg>);
}
// gamme étalon : fioles de concentrations croissantes (et une inconnue facultative)
export function Gamme({ s, concs, inconnue = null, ok = null, label }) {
  const n = concs.length + (inconnue != null ? 1 : 0), pas = 440 / n;
  return (
    <svg viewBox="0 -44 480 286" style={stl(480)} role="img" aria-label={label || `Gamme étalon de ${concs.length} solutions de ${s.nom}, de plus en plus colorées.`}>
      {concs.map((c, i) => <Fiole key={i} x={20 + pas * (i + 0.5)} y={30} w={Math.min(62, pas * 0.75)} V={null} rempl={c > 0 ? 1 : 0} couleur={S.couleurSolution(s, c)} titre={`S${i + 1}`} sous={c > 0 ? ec(c * 1e4, 3) : '?'} />)}
      {inconnue != null && <Fiole x={20 + pas * (concs.length + 0.5)} y={30} w={Math.min(62, pas * 0.75)} V={null} couleur={S.couleurSolution(s, inconnue)} titre="X" sous="?" />}
      <T x={240} y={230} s={12.5} c={COUL.txt2} w={600}>concentrations en 10⁻⁴ mol/L</T>
      {ok && ok.map((v, i) => v != null && <T key={i} x={20 + pas * (i + 0.5)} y={18} s={15} c={v ? COUL.vert : '#b91c1c'}>{v ? '✓' : '✗'}</T>)}
    </svg>);
}

// ================= cartes « À retenir » =================
export function CarteIsotopes() {
  return (
    <svg viewBox="0 0 300 206" style={cs} role="img" aria-label="Notation A Z X : A nombre de nucléons, Z nombre de protons, A − Z neutrons. Des isotopes ont le même Z et des A différents. Masse molaire d’un élément : moyenne des isotopes pondérée par leur abondance.">
      <Symbole x={100} y={50} A="A" Z="Z" X="X" s={40} />
      <T x={142} y={34} s={13.5} a="start" c={COUL.n}>A nucléons</T><T x={142} y={56} s={13.5} a="start" c={COUL.p}>Z protons</T><T x={142} y={78} s={13.5} a="start" c={COUL.txt2}>A − Z neutrons</T>
      <rect x="6" y="94" width="288" height="44" rx="10" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
      <T x={150} y={113} s={14}>isotopes : même Z, A différents</T><T x={150} y={131} s={13} c={COUL.txt2} w={600}>(même élément, neutrons différents)</T>
      <rect x="6" y="146" width="288" height="54" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={168} s={14} c="#15803d">M de l’élément ≈ moyenne des A</T><T x={150} y={189} s={13} c={COUL.txt} w={600}>pondérée par les abondances</T>
    </svg>);
}
export function CarteQuantite() {
  return (
    <svg viewBox="0 0 300 232" style={cs} role="img" aria-label="Quantité de matière n = m sur M, avec m en grammes et M en grammes par mole. Avec une pureté p, n = p fois m sur M. Pour un liquide, m = ρ V = d × ρ eau × V.">
      <FormuleSvg x={150} y={44} s={20} parts={['n = ', { h: 'm', b: 'M' }]} />
      <T x={150} y={78} s={13} c={COUL.txt2} w={600}>n en mol, m en g, M en g/mol</T>
      <rect x="6" y="88" width="288" height="70" rx="10" fill="#fff7ed" stroke={COUL.orange} strokeWidth="1.5" />
      <T x={150} y={107} s={13.5} c={COUL.orange}>solide de pureté p</T>
      <FormuleSvg x={150} y={142} s={18} parts={['n = ', { h: 'p × m', b: 'M' }]} />
      <rect x="6" y="166" width="288" height="56" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.5" />
      <T x={150} y={190} s={14.5} c="#1d4ed8">liquide : m = ρ × V</T><T x={150} y={211} s={13.5} c={COUL.txt} w={600}>avec ρ = d × ρ(eau)</T>
    </svg>);
}
export function CarteConcentration() {
  return (
    <svg viewBox="0 0 300 210" style={cs} role="img" aria-label="Concentration en quantité de matière c = n sur V, en mol par litre, V en litres. Pour un solide ionique Na₂SO₄ de concentration c, la concentration en ions Na⁺ vaut 2 c.">
      <FormuleSvg x={150} y={44} s={20} parts={['c = ', { h: 'n', b: 'V' }]} />
      <T x={150} y={78} s={13} c={COUL.txt2} w={600}>c en mol/L, n en mol, V en L</T>
      <rect x="6" y="94" width="288" height="108" rx="10" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="1.5" />
      <T x={150} y={118} s={14} c="#7c3aed">solide ionique dissous</T>
      <T x={150} y={142} s={14} w={600}>Na₂SO₄ → 2 Na⁺ + SO₄²⁻</T>
      <T x={150} y={166} s={14} w={600}>[Na⁺] = 2 c ; [SO₄²⁻] = c</T>
      <T x={150} y={190} s={12.5} c={COUL.txt2} w={600}>(c : concentration du soluté apporté)</T>
    </svg>);
}
export function CarteDilution() {
  return (
    <svg viewBox="0 0 300 214" style={cs} role="img" aria-label="Dilution : la quantité de soluté prélevée dans la mère se retrouve dans la fille. c mère × V mère = c fille × V fille. Facteur de dilution F = c mère sur c fille = V fille sur V mère. Pipette jaugée pour prélever, fiole jaugée pour compléter.">
      <T x={150} y={26} s={14.5}>la quantité de soluté se conserve</T>
      <T x={150} y={54} s={17}>c<tspan fontSize="12" dy="4">mère</tspan><tspan dy="-4"> × V</tspan><tspan fontSize="12" dy="4">mère</tspan><tspan dy="-4"> = c</tspan><tspan fontSize="12" dy="4">fille</tspan><tspan dy="-4"> × V</tspan><tspan fontSize="12" dy="4">fille</tspan></T>
      <rect x="6" y="70" width="288" height="56" rx="10" fill="#fff7ed" stroke={COUL.orange} strokeWidth="1.5" />
      <FormuleSvg x={150} y={104} s={16} parts={['F = ', { h: 'c mère', b: 'c fille' }, ' = ', { h: 'V fille', b: 'V mère' }]} />
      <rect x="6" y="134" width="288" height="72" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={158} s={14} c="#15803d">prélever : pipette jaugée</T><T x={150} y={180} s={14} c="#15803d">compléter : fiole jaugée</T>
    </svg>);
}
export function CarteGamme() {
  const s = S.solute('kmno4');
  return (
    <svg viewBox="0 0 300 200" style={cs} role="img" aria-label="Gamme étalon : solutions de concentrations connues préparées par dilution d’une même mère. On compare la couleur d’une solution inconnue pour encadrer sa concentration.">
      {[1, 2, 3, 4, 5].map(k => <Fiole key={k} x={30 + 48 * (k - 1)} y={14} w={36} V={null} couleur={S.couleurSolution(s, k * 1e-4 * 1.0)} />)}
      <Fiole x={268} y={14} w={36} V={null} couleur={S.couleurSolution(s, 3.4e-4)} />
      <T x={268} y={100} s={15} c={COUL.orange}>X</T>
      <rect x="6" y="114" width="288" height="78" rx="10" fill="#f0fdf4" stroke="#15803d" strokeWidth="1.5" />
      <T x={150} y={136} s={14} c="#15803d">gamme étalon : concentrations</T><T x={150} y={156} s={14} c="#15803d">connues, par dilution d’une mère</T>
      <T x={150} y={180} s={13} c={COUL.txt} w={600}>X entre deux étalons : encadrement</T>
    </svg>);
}
