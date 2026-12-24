/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 494 « Propriétés des matériaux » (1re STI2D).
// Réutilisable : Bloc (échantillon d'un matériau), SceneEtagere, SceneBalance, SceneTest (aimant, eau, flamme, courant), SceneChaine (macromolécule),
// SceneFil, SceneParoi, SceneRayon (indice), SceneChoix (cahier des charges), SceneCycle.
import { FormuleSvg } from '../svgFrac';
import { useId } from "react";
import { KIT } from "../commun";
import { SVG, T, Fleche, haut, reste, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti1MatModele";

const { NB, nbf, MATERIAUX, FAMILLES, CRITERES } = M;
const W = 460, uid = s => s.replace(/:/g, '');
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
const TEINTE = { alu: ['#e2e8f0', '#94a3b8'], acier: ['#94a3b8', '#475569'], cuivre: ['#fdba74', '#c2410c'], verre: ['#e0f2fe', '#7dd3fc'], pe: ['#f8fafc', '#cbd5e1'], pvc: ['#9ca3af', '#4b5563'], bois: ['#d6a56a', '#92400e'], cfrp: ['#475569', '#0f172a'] };
export const COURT = { alu: 'aluminium', acier: 'acier', cuivre: 'cuivre', verre: 'verre', pe: 'PE', pvc: 'PVC', bois: 'chêne', cfrp: 'carbone' };

// Échantillon en perspective, coin haut gauche (x, y)
export const Bloc = ({ k, x, y, w = 70, h = 48, gris }) => {
  const [a, b] = TEINTE[k], d = 12;
  return <g opacity={gris ? 0.35 : 1}>
    <path d={`M${x},${y + d} l${d},${-d} h${w} v${h} l${-d},${d} Z`} fill={b}/><rect x={x} y={y + d} width={w} height={h} fill={a} stroke={b} strokeWidth="2"/>
    <path d={`M${x + w},${y + d} l${d},${-d}`} stroke="#fff" strokeWidth="1.5" opacity="0.7"/>
    {k === 'bois' && [0.25, 0.5, 0.75].map(u => <path key={u} d={`M${x + 3},${y + d + h * u} q${w / 3},${-6} ${w - 6},${0}`} fill="none" stroke="#92400e" strokeWidth="1.6" opacity="0.7"/>)}
    {k === 'cfrp' && [0, 1, 2, 3, 4].map(i => <path key={i} d={`M${x + 6 + i * 14},${y + d + 2} l-6,${h - 4}`} stroke="#94a3b8" strokeWidth="2" opacity="0.5"/>)}
    {k === 'verre' && <path d={`M${x + 8},${y + d + 6} l12,${h - 12}`} stroke="#fff" strokeWidth="4" opacity="0.9"/>}
  </g>;
};

// ══════════ 1. L'étagère ══════════
export function SceneEtagere({ sel, onSel, vus = [], etroit, noms = true }) {
  const cles = Object.keys(MATERIAUX), H = 262;
  return (
    <svg {...cadre(H, etroit)} role={onSel ? 'group' : 'img'} data-scene-etagere="1" aria-label="Huit échantillons : aluminium, acier, cuivre, verre, polyéthylène, PVC, bois de chêne et fibre de carbone avec résine.">
      {cles.map((k, i) => { const x = 14 + (i % 4) * 112, y = 12 + Math.floor(i / 4) * 128, vu = vus.includes(k), f = FAMILLES[MATERIAUX[k].fam];
        return <g key={k} style={onSel ? { cursor: 'pointer' } : undefined} onClick={onSel ? () => onSel(k) : undefined} role={onSel ? 'button' : undefined} tabIndex={onSel ? 0 : undefined} aria-label={onSel ? MATERIAUX[k].nom : undefined}
          onKeyDown={onSel ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSel(k); } } : undefined}>
          <rect x={x - 6} y={y - 4} width="106" height="122" rx="10" fill={sel === k ? '#fef3c7' : '#fff'} stroke={sel === k ? ORANGE : '#cbd5e1'} strokeWidth={sel === k ? 3 : 1.5}/>
          <Bloc k={k} x={x + 6} y={y + 4} w={64} h={40}/>
          {noms && <T x={x + 46} y={y + 80} s={16}>{COURT[k]}</T>}
          {vu && <g><rect x={x} y={y + 92} width="94" height="22" rx="7" fill={f.c}/><text x={x + 47} y={y + 108} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">{MATERIAUX[k].fam === 'metal' ? 'métallique' : f.nom}</text></g>}
        </g>; })}
    </svg>);
}

// ══════════ 2. Densité : balance et éprouvette ══════════
export function SceneBalance({ k = 'alu', m = 270, v = 100, revele, etroit }) {
  const H = 232;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-balance="1" aria-label={`Une balance indique ${m} grammes. Le volume de l’échantillon est de ${v} centimètres cubes.`}>
      <rect x="30" y="150" width="210" height="50" rx="12" fill="#334155"/><rect x="80" y="163" width="110" height="28" rx="5" fill="#d1fae5"/><text x="135" y="183" textAnchor="middle" fontSize="17" fontWeight="800" fill="#064e3b">{nbf(m)} g</text>
      <rect x="50" y="140" width="170" height="12" rx="4" fill="#94a3b8"/>
      <Bloc k={k} x={98} y={74} w={66} h={54}/>
      <rect x="300" y="40" width="70" height="160" rx="8" fill="#eff6ff" stroke="#60a5fa" strokeWidth="2.5"/><rect x="303" y="90" width="64" height="107" fill="#93c5fd" opacity="0.7"/>
      {[0, 1, 2, 3, 4, 5].map(i => <line key={i} x1="355" x2="370" y1={60 + i * 24} y2={60 + i * 24} stroke="#1e3a8a" strokeWidth="1.6"/>)}
      <T x={335} y={224} s={16}>V = {v}{NB}cm³</T><T x={135} y={224} s={16}>masse</T>
      <T x={230} y={28} s={18} c={revele ? BLEU : GRIS}>{revele ? `ρ = ${nbf(m / v, 2)} g/cm³` : 'ρ = ?'}</T>
    </svg>);
}

// ══════════ 3. Tests : aimant, eau, flamme, courant ══════════
export function SceneTest({ test = 'aimant', k = 'acier', t = 0, etroit }) {
  const m = MATERIAUX[k], H = 214, oui = test === 'aimant' ? m.aimant : test === 'eau' ? M.flotte(k) : test === 'flamme' ? m.brule : M.conducteur(k);
  const verdict = { aimant: oui ? 'attiré par l’aimant' : 'pas attiré', eau: oui ? 'flotte' : 'coule', flamme: oui ? 'brûle' : 'ne brûle pas', courant: oui ? 'la lampe brille' : 'la lampe reste éteinte' }[test];
  const bob = 4 * Math.sin(t * 3);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-test={test} aria-label={`Test sur ${m.nom} : ${verdict}.`}>
      {test === 'aimant' && <g>
        <path d="M60,40 h40 v60 a20,20 0 0 0 40,0 v-60 h40 v60 a60,60 0 0 1 -120,0 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5"/><rect x="60" y="40" width="40" height="22" fill="#e2e8f0"/><rect x="140" y="40" width="40" height="22" fill="#e2e8f0"/>
        <Bloc k={k} x={oui ? 196 : 300} y={70}/>{oui && <path d="M184,92 h6 M184,104 h8" stroke={ROUGE} strokeWidth="3"/>}</g>}
      {test === 'eau' && <g>
        <path d="M100,56 V160 q0,14 14,14 H346 q14,0 14,-14 V56" fill="none" stroke="#0369a1" strokeWidth="3.5"/><rect x="103" y="90" width="254" height="81" fill="#bae6fd" opacity="0.7"/>
        <Bloc k={k} x={194} y={oui ? 52 + bob : 110}/></g>}
      {test === 'flamme' && <g>
        <Bloc k={k} x={190} y={36}/>
        {[0, 1, 2].map(i => <path key={i} d={`M${200 + i * 26},${136} q-10,-14 0,-${24 + 6 * reste(t + i / 3, 1)} q10,${8} 4,${16} q6,-4 6,-8 q6,12 -2,${22 - 0} Z`} fill="#fb923c" opacity={oui ? 0.95 : 0.55}/>)}
        <rect x="150" y="138" width="160" height="14" rx="4" fill="#475569"/><rect x="215" y="152" width="30" height="30" fill="#64748b"/>
        {oui && [0, 1].map(i => <circle key={i} cx={228 + i * 24} cy={28 - reste(t * 16 + i * 10, 26)} r="7" fill="#94a3b8" opacity="0.5"/>)}</g>}
      {test === 'courant' && <g>
        <path d="M70,108 V52 H170 M230,52 H390 V108 M390,128 V170 H310 M150,170 H70 V128" fill="none" stroke={ENCRE} strokeWidth="3"/>
        <rect x="55" y="108" width="30" height="20" fill="#fff" stroke={ENCRE} strokeWidth="2.5"/><path d="M62,113 h16 M70,109 v10" stroke={ENCRE} strokeWidth="2"/><T x={44} y={123} s={15} a="end">pile</T>
        <circle cx="200" cy="52" r="26" fill={oui ? '#fde047' : '#e2e8f0'} stroke={ENCRE} strokeWidth="2.5"/><path d="M190,42 l20,20 M210,42 l-20,20" stroke={ENCRE} strokeWidth="2"/>{oui && <circle cx="200" cy="52" r="38" fill="#fde047" opacity="0.35"/>}
        <Bloc k={k} x={190} y={140} w={70} h={30}/></g>}
      <T x={230} y={206} s={18} c={oui ? '#15803d' : ROUGE}>{verdict}</T>
    </svg>);
}

// ══════════ 4. Une macromolécule : une longue chaîne ══════════
export function SceneChaine({ n = 6, motifs, etroit }) {
  const H = 200, pas = 62, x0 = 40, nb = Math.min(n, 6);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-chaine="1" aria-label="Une chaîne de polyéthylène : le même motif, deux atomes de carbone portant quatre atomes d’hydrogène, répété de très nombreuses fois.">
      <T x={230} y={28} s={17}>polyéthylène : le même motif répété</T>
      {Array.from({ length: nb * 2 }, (_, i) => { const x = x0 + i * 34; return <g key={i}>
        {i < nb * 2 - 1 && <line x1={x + 9} x2={x + 25} y1="110" y2="110" stroke={ENCRE} strokeWidth="3"/>}
        <line x1={x} x2={x} y1="98" y2="86" stroke={ENCRE} strokeWidth="2.5"/><line x1={x} x2={x} y1="122" y2="134" stroke={ENCRE} strokeWidth="2.5"/>
        <text x={x} y="116" textAnchor="middle" fontSize="18" fontWeight="800" fill={ENCRE}>C</text><text x={x} y="82" textAnchor="middle" fontSize="16" fill={GRIS}>H</text><text x={x} y="152" textAnchor="middle" fontSize="16" fill={GRIS}>H</text></g>; })}
      <path d={`M${x0 - 22},110 h10 M${x0 + nb * 68 - 26},110 h14`} stroke={ENCRE} strokeWidth="3" strokeDasharray="4 3"/>
      {motifs && <g><rect x={x0 + pas * 2 - 8} y="66" width="68" height="96" rx="8" fill="none" stroke={ORANGE} strokeWidth="3"/><T x={x0 + pas * 2 + 26} y={184} s={16} c={ORANGE}>motif</T></g>}
    </svg>);
}

// ══════════ 5. Un fil : résistance ══════════
export function SceneFil({ k = 'cuivre', L = 10, S = 1, revele, etroit }) {
  const H = 210, m = MATERIAUX[k], R = M.resistance(m.res, L, S * 1e-6), [a, b] = TEINTE[k];
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-fil="1" aria-label={`Un fil de ${m.nom} de longueur ${L} mètres et de section ${nbf(S)} millimètre carré.`}>
      <T x={230} y={28} s={17}>fil de {m.nom}</T>
      <rect x="50" y="86" width="330" height={16 + S * 6} rx={(16 + S * 6) / 2} fill={a} stroke={b} strokeWidth="2.5"/><ellipse cx="380" cy={94 + S * 3} rx="9" ry={8 + S * 3} fill={b}/>
      <Fleche x1={52} x2={378} y1={156} c={BLEU} ep={2.5}/><Fleche x1={378} x2={52} y1={156} c={BLEU} ep={2.5}/><T x={215} y={180} s={16} c={BLEU}>L = {L}{NB}m</T>
      <T x={420} y={76} s={16} c={ORANGE} a="end">S = {nbf(S)}{NB}mm²</T>
      <T x={230} y={204} s={17} c={revele ? '#15803d' : GRIS}>{revele ? `R = ${nbf(Number(R.toPrecision(2)))} Ω` : 'R = ?'}</T>
    </svg>);
}

// ══════════ 6. Une paroi : résistance thermique surfacique ══════════
export function SceneParoi({ e = 10, lam = 0.04, nom = 'laine de verre', revele, t = 0, etroit }) {
  const H = 232, w = 14 + e * 6, x = 170, r = M.rSurfacique(e / 100, lam), flux = Math.max(1, Math.min(5, Math.round(6 / (r + 0.5))));
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-paroi="1" aria-label={`Une paroi de ${e} centimètres de ${nom} entre l’intérieur chaud et l’extérieur froid.`}>
      <rect x="20" y="40" width={x - 20} height="150" fill="#ffedd5"/><rect x={x + w} y="40" width={440 - x - w} height="150" fill="#e0f2fe"/>
      <rect x={x} y="40" width={w} height="150" fill="#fde68a" stroke="#a16207" strokeWidth="2.5"/>
      {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={x + 6 + reste(i * 17, Math.max(1, w - 12))} cy={50 + reste(i * 37, 130)} r="3" fill="#a16207" opacity="0.5"/>)}
      {Array.from({ length: flux }, (_, i) => { const u = reste(t * 0.5 + i / flux, 1); return <g key={i} opacity={1 - Math.abs(u - 0.5) * 1.6}><Fleche x1={x - 46 + u * (w + 46)} x2={x - 8 + u * (w + 46)} y1={65 + i * 28} c={ROUGE} ep={3}/></g>; })}
      <T x={84} y={30} s={16} c={ORANGE}>intérieur</T><T x={380} y={30} s={16} c={BLEU}>extérieur</T>
      <T x={x + w / 2} y={208} s={16}>e = {e}{NB}cm</T>
      <T x={230} y={228} s={16} c={revele ? '#15803d' : GRIS}>{revele ? `R = ${nbf(r, 2)} m²·K/W` : `λ = ${nbf(lam)} W·m⁻¹·K⁻¹`}</T>
    </svg>);
}

// ══════════ 7. Un rayon qui entre dans un matériau : indice ══════════
export function SceneRayon({ i1 = 40, n = 1.5, etroit, cacheN }) {
  const H = 232, i2 = M.refraction(i1, n), cx = 230, cy = 116, L = 100;
  const p = (ang, bas) => [cx + (bas ? 1 : -1) * L * Math.sin(ang * Math.PI / 180), cy + (bas ? 1 : -1) * L * Math.cos(ang * Math.PI / 180)];
  const [ax, ay] = p(i1, false), [bx, by] = p(i2, true);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-rayon="1" aria-label={`Un rayon lumineux arrive dans l’air avec un angle de ${i1} degrés et continue dans le matériau avec un angle de ${Math.round(i2 * 10) / 10} degrés.`}>
      <rect x="30" y={cy} width="400" height="100" fill="#e0f2fe"/><line x1="30" x2="430" y1={cy} y2={cy} stroke="#0369a1" strokeWidth="2.5"/>
      <line x1={cx} x2={cx} y1="18" y2="214" stroke={GRIS} strokeWidth="1.6" strokeDasharray="6 5"/>
      <Fleche x1={ax} x2={cx} y1={ay} y2={cy} c={ROUGE} ep={4}/><Fleche x1={cx} x2={bx} y1={cy} y2={by} c={ROUGE} ep={4}/>
      <T x={400} y={100} s={16}>air</T><T x={400} y={140} s={16} c={BLEU}>matériau</T>
      <T x={cx - 44} y={cy - 46} s={17} c={ORANGE}>{i1}°</T><T x={cx + 34} y={cy + 70} s={17} c={ORANGE}>{nbf(i2, 1)}°</T>
      <T x={70} y={208} s={17} c={cacheN ? GRIS : '#15803d'}>{cacheN ? 'n = ?' : `n = ${nbf(n, 2)}`}</T>
    </svg>);
}

// ══════════ 8. Le cahier des charges ══════════
// criteres : clés de CRITERES ; parmi : matériaux proposés ; juger : montrer qui convient
export function SceneChoix({ criteres = [], parmi = Object.keys(MATERIAUX), titre, juger, etroit }) {
  const n = parmi.length, cols = n > 4 ? 4 : n, H = n > 4 ? 252 : 164;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-choix="1" aria-label={`Matériaux proposés : ${parmi.map(k => MATERIAUX[k].nom).join(', ')}.${criteres.length ? ` Critères demandés : ${criteres.map(c => CRITERES[c].nom).join(', ')}.` : ''}`}>
      {titre && <T x={230} y={22} s={16}>{titre}</T>}
      {parmi.map((k, i) => { const x = 230 - cols * 56 + (i % cols) * 112 + 12, y = 36 + Math.floor(i / cols) * 112, ok = criteres.every(c => CRITERES[c].ok(MATERIAUX[k], k));
        return <g key={k}><Bloc k={k} x={x} y={y} w={66} h={44} gris={juger && !ok}/><T x={x + 39} y={y + 78} s={16}>{COURT[k]}</T>
          {juger && <text x={x + 39} y={y + 100} textAnchor="middle" fontSize="20" fontWeight="800" fill={ok ? '#15803d' : '#dc2626'}>{ok ? '✓' : '✗'}</text>}</g>; })}
    </svg>);
}

// ══════════ 9. Le cycle de vie ══════════
export const ETAPES_CYCLE = ['Extraction des matières', 'Fabrication', 'Utilisation', 'Fin de vie', 'Recyclage'];
export function SceneCycle({ actif = null, etroit, noms = true }) {
  const id = uid(useId()), H = 262, C = [[230, 36], [384, 108], [326, 214], [134, 214], [76, 108]];
  const court = ['extraction', 'fabrication', 'utilisation', 'fin de vie', 'recyclage'];
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-cycle="1" aria-label="Cycle de vie d’un matériau : extraction des matières, fabrication, utilisation, fin de vie, puis recyclage qui renvoie vers la fabrication.">
      <defs><marker id={`${id}f`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#64748b"/></marker></defs>
      {[[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]].map(([a, b]) => { const [x1, y1] = C[a], [x2, y2] = C[b], dx = x2 - x1, dy = y2 - y1, m = Math.min(62 / Math.abs(dx || 1), 27 / Math.abs(dy || 1)), n = 1 - m - 0.02; return <line key={`${a}${b}`} x1={x1 + dx * m} y1={y1 + dy * m} x2={x1 + dx * n} y2={y1 + dy * n} stroke="#64748b" strokeWidth="2.5" strokeDasharray={a === 4 ? '6 4' : undefined} markerEnd={`url(#${id}f)`}/>; })}
      {C.map(([x, y], i) => <g key={i}><rect x={x - 58} y={y - 22} width="116" height="44" rx="12" fill={actif === i ? '#fed7aa' : '#fff'} stroke={actif === i ? ORANGE : '#94a3b8'} strokeWidth={actif === i ? 3 : 2}/>
        <text x={x} y={y + 6} textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>{noms ? court[i] : i + 1}</text></g>)}
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14} halo={false} {...p}/>;
export const CarteFamilles = () => (
  <svg viewBox="0 0 300 140" role="img" style={CARTE} aria-label="Quatre familles : métaux et alliages, organiques, minéraux, composites (assemblage de deux matériaux).">
    {[['métaux', 'acier, cuivre', '#64748b'], ['organiques', 'PE, bois', '#15803d'], ['minéraux', 'verre', '#0369a1'], ['composites', 'fibres + résine', VIOLET]].map(([a, b, c], i) => <g key={a}><rect x={8 + (i % 2) * 144} y={8 + Math.floor(i / 2) * 66} width="140" height="58" rx="9" fill={c}/><text x={78 + (i % 2) * 144} y={32 + Math.floor(i / 2) * 66} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">{a}</text><text x={78 + (i % 2) * 144} y={54 + Math.floor(i / 2) * 66} textAnchor="middle" fontSize="13.5" fill="#fff">{b}</text></g>)}</svg>);
export const CarteTests = () => (
  <svg viewBox="0 0 300 140" role="img" style={CARTE} aria-label="Pour identifier un matériau : mesurer la densité (masse divisée par volume), essayer l’aimant, observer s’il flotte, s’il brûle.">
    <text x={152} y={36} textAnchor="end" fontSize={19} fontWeight={700} fill={ORANGE}>ρ =</text><FormuleSvg x={157} y={36} a="start" s={19} w={700} c={ORANGE} parts={[{ h: 'm', b: 'V' }]}/><C x={150} y={78} w={600}>masse en g, volume en cm³</C><C x={150} y={104} w={600}>aimant : acier oui, aluminium non</C><C x={150} y={128} w={600}>flotte sur l’eau si densité sous 1</C></svg>);
export const CarteGrandeurs = () => (
  <svg viewBox="0 0 300 190" role="img" style={CARTE} aria-label="Trois grandeurs : résistance d’un fil, résistance thermique surfacique d’une paroi, indice de réfraction.">
    <text x={180} y={34} textAnchor="end" fontSize={17} fontWeight={700} fill={ORANGE}>fil : R = ρ ×</text><FormuleSvg x={185} y={34} a="start" s={17} w={700} c={ORANGE} parts={[{ h: 'L', b: 'S' }]}/><text x={180} y={86} textAnchor="end" fontSize={17} fontWeight={700} fill={ROUGE}>paroi : R =</text><FormuleSvg x={185} y={86} a="start" s={17} w={700} c={ROUGE} parts={[{ h: 'e', b: 'λ' }]}/><text x={180} y={138} textAnchor="end" fontSize={17} fontWeight={700} fill={BLEU}>lumière : n =</text><FormuleSvg x={185} y={138} a="start" s={17} w={700} c={BLEU} parts={[{ h: 'sin i₁', b: 'sin i₂' }]}/><C x={150} y={180} w={600}>isolant : R grande</C></svg>);
export const CarteChoix = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Pour choisir un matériau : lister les propriétés demandées, puis éliminer les matériaux qui n’en ont pas une.">
    <rect x="8" y="30" width="82" height="50" rx="9" fill="#ffedd5"/><C x={49} y={52}>besoins</C><C x={49} y={70} w={600}>léger…</C><Fleche x1={96} x2={130} y1={55} c={GRIS} ep={3}/><rect x="136" y="30" width="70" height="50" rx="9" fill="#e0f2fe"/><C x={171} y={60}>fiches</C><Fleche x1={212} x2={240} y1={55} c={GRIS} ep={3}/><rect x="246" y="30" width="46" height="50" rx="9" fill="#dcfce7"/><C x={269} y={62} s={22}>✓</C><C x={150} y={104} c={ORANGE}>on élimine ce qui manque</C></svg>);
export const CarteCycle = () => (
  <svg viewBox="0 0 300 118" role="img" style={CARTE} aria-label="Cycle de vie : extraction, fabrication, utilisation, fin de vie, puis recyclage. Recycler évite d’extraire et de dépenser autant d’énergie.">
    <C x={150} y={28} w={600}>extraire → fabriquer → utiliser</C><C x={150} y={56} w={600}>→ fin de vie → recycler</C><C x={150} y={88} c={'#15803d'}>recycler économise énergie</C><C x={150} y={108} c={'#15803d'}>et matières premières</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti1Mat({ titre, vue, lignes = [], k, test, m, v, L, S, e, lam, nom, i1, n, parmi }) {
  const scene = vue === 'balance' ? <SceneBalance k={k} m={m} v={v} etroit/> : vue === 'test' ? <SceneTest k={k} test={test} etroit/> : vue === 'chaine' ? <SceneChaine etroit/>
    : vue === 'fil' ? <SceneFil k={k} L={L} S={S} etroit/> : vue === 'paroi' ? <SceneParoi e={e} lam={lam} nom={nom} etroit/> : vue === 'rayon' ? <SceneRayon i1={i1} n={n} cacheN etroit/>
    : vue === 'choix' ? <SceneChoix parmi={parmi} etroit/> : vue === 'cycle' ? <SceneCycle etroit/> : <SceneEtagere etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
