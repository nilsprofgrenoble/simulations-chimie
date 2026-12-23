// Scènes, cartes et schémas d'exercices de la simulation 490 « Acides, bases et pH » (Tle STI2D).
// Réutilisable : SceneMesure (bécher, pH-mètre, échelle de pH), SceneProton (un proton passe d'un acide à une base).
import { useId } from "react";
import { KIT } from "../commun";
import { SVG, T, reste, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti2AcbModele";

const { nbf } = M, uid = s => s.replace(/:/g, '');
const hautB = etroit => (etroit ? 58 : 0);                         // téléphone : place des boutons « agrandir » et « Replier »
const cadre = (W, H, etroit, fond) => ({ viewBox: `0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`, style: { ...SVG, maxWidth: 560, background: fond } });
const lisse = u => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const TEINTES = ['#dc2626', '#ea580c', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#7c3aed', '#6d28d9'];

// ---------- échelle de pH ----------
// marques : [{ pH, l, c }] ; l'étiquette est posée au-dessus du repère
export function Echelle({ x = 30, y, w = 400, marques = [] }) {
  const X = p => x + Math.min(14, Math.max(0, p)) / 14 * w;
  return <g>
    {TEINTES.map((c, i) => <rect key={i} x={x + i * w / 15} y={y} width={w / 15 + 0.6} height="16" fill={c}/>)}
    <rect x={x} y={y} width={w} height="16" fill="none" stroke="#475569" strokeWidth="1.5"/>
    {[0, 2, 4, 7, 10, 12, 14].map(p => <T key={p} x={X(p)} y={y + 33} s={15} w={p === 7 ? 800 : 600}>{p}</T>)}
    <T x={x} y={y + 52} s={15} a="start" c={ROUGE}>acide</T><T x={X(7)} y={y + 52} s={15} c={VERT}>neutre</T><T x={x + w} y={y + 52} s={15} a="end" c={VIOLET}>basique</T>
    {marques.map((m, i) => <g key={i}><path d={`M${X(m.pH)},${y + 2} l-8,-13 h16 Z`} fill={m.c || ENCRE} stroke="#fff" strokeWidth="1.2"/><line x1={X(m.pH)} x2={X(m.pH)} y1={y} y2={y + 16} stroke={ENCRE} strokeWidth="3"/>{m.l && <T x={Math.min(x + w - 24, Math.max(x + 24, X(m.pH)))} y={y - 16} s={15} c={m.c || ENCRE}>{m.l}</T>}</g>)}
  </g>;
}

const Becher = ({ x, y, w, h, c, niveau = 0.7 }) => <g>
  <rect x={x + 2} y={y + h * (1 - niveau)} width={w - 4} height={h * niveau - 2} fill={c} opacity="0.9"/>
  <path d={`M${x},${y} v${h - 8} q0,8 8,8 h${w - 16} q8,0 8,-8 v${-(h - 8)}`} fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round"/>
</g>;

// ══════════ Mesurer ══════════
export function SceneMesure({ liq = 'acidepluie', mesure, pH, nom, marques, etroit, t = 0 }) {
  const W = 460, H = 326, L = M.LIQUIDES[liq], v = pH ?? L.pH, titre = nom ?? L.nom;
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-mesure={mesure ? 1 : 0} aria-label={`Un bécher contenant ${titre}. ${mesure ? `Le pH-mètre affiche ${nbf(v, 1)}.` : 'Le pH-mètre n’est pas encore plongé.'}`}>
      <Becher x={60} y={100} w={120} h={116} c={L.c}/><T x={120} y={237} s={17}>{titre}</T>
      <rect x="270" y="30" width="160" height="92" rx="12" fill="#0f172a"/><text x="284" y="54" fontSize="16" fill="#cbd5e1">pH-mètre</text><text x="416" y="102" textAnchor="end" fontSize="42" fontWeight="800" fill="#fde68a">{mesure ? nbf(v, 1) : '– – –'}</text>
      <g transform={`translate(0 ${mesure ? 0 : -56})`}><path d={`M270,${mesure ? 58 : 108} C200,${mesure ? 10 : 56} 130,${mesure ? 10 : 56} 122,66`} fill="none" stroke="#334155" strokeWidth="3"/><rect x="112" y="60" width="20" height="40" rx="4" fill="#1e293b"/><rect x="117" y="100" width="10" height="78" fill="#e0f2fe" stroke="#475569" strokeWidth="1.5"/><circle cx="122" cy="182" r="9" fill="#e0f2fe" stroke="#475569" strokeWidth="1.5"/></g>
      {mesure && [0, 1, 2].map(i => { const a = reste(t * 0.4 + i / 3, 1); return <circle key={i} cx={90 + i * 28} cy={196 - 70 * a} r="2.5" fill="#fff" opacity={1 - a}/>; })}
      <Echelle y={268} marques={mesure ? (marques ?? [{ pH: v, c: ORANGE }]) : []}/>
    </svg>);
}

// ══════════ Un proton passe ══════════
// u : avancement (0 : avant ; 1 : après). x : couple de l'acide, y : couple de la base
// cache : avant la réponse de l'élève, ni proton ni rôle affiché
export function SceneProton({ x = 'no3', y = 'h3o', u = 0, cache = false, etroit }) {
  const W = 460, H = 236, A = M.COUPLES[x], B = M.COUPLES[y], a = lisse(u), fini = u >= 1;
  const bulle = (cx, texte, c, fond) => <g><ellipse cx={cx} cy="100" rx="78" ry="42" fill={fond} stroke={c} strokeWidth="3"/><T x={cx} y={108} s={23} c={c} halo={false}>{texte}</T></g>;
  const px = 150 + 160 * a, py = 64 - 40 * Math.sin(Math.PI * a);
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-proton={fini ? 'apres' : u > 0 ? 'cours' : 'avant'} aria-label={`Réaction : ${cache ? 'deux espèces avant la réaction' : M.equation(x, y)}. ${fini ? 'Le proton est passé sur la base.' : cache ? '' : 'Le proton est encore porté par l’acide.'}`}>
      {bulle(118, fini ? A.b : A.a, cache ? ENCRE : BLEU, cache ? '#f1f5f9' : '#e0f2fe')}{bulle(342, fini ? B.a : B.b, cache ? ENCRE : ORANGE, cache ? '#f1f5f9' : '#ffedd5')}{cache && <T x={230} y={108} s={30}>+</T>}
      {!fini && !cache && <g><circle cx={px} cy={py} r="15" fill={ROUGE} stroke="#fff" strokeWidth="2.5"/><text x={px} y={py + 6} textAnchor="middle" fontSize="16" fontWeight="800" fill="#fff">H⁺</text></g>}
      {!cache && <g><T x={118} y={168} s={16} c={BLEU}>{fini ? 'a cédé H⁺' : 'porte un H⁺'}</T><T x={342} y={168} s={16} c={ORANGE}>{fini ? 'a capté H⁺' : 'peut capter H⁺'}</T></g>}
      <rect x="6" y="188" width="448" height="40" rx="9" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5"/><T x={230} y={214} s={17} halo={false}>{cache ? 'avant la réaction' : M.equation(x, y)}</T>
    </svg>);
}

// ══════════ Diluer ══════════
// n : nombre de dilutions par 10 déjà faites ; les repères précédents restent sur l'échelle
export function SceneDilution({ pH0 = 4.2, c = '#cbd5e1', nom = 'pluie acide', n = 0, etroit }) {
  const W = 460, H = 320, v = M.pHDilue(pH0, 10 ** n), F = 10 ** n;
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-dilution={n} aria-label={`Dilution de ${nom}. ${n ? `Diluée ${F} fois.` : 'Solution de départ.'} pH ${nbf(v, 1)}.`}>
      <Becher x={50} y={60} w={100} h={130} c={c}/><T x={100} y={212} s={16}>{nom}</T>
      <path d="M162,120 H206" stroke={GRIS} strokeWidth="4" markerEnd="none"/><path d="M204,110 L222,120 L204,130 Z" fill={GRIS}/><T x={192} y={92} s={16} c={BLEU}>+ eau</T>
      <Becher x={234} y={40} w={130} h={150} c={n ? '#dbeafe' : c} niveau={n ? 0.86 : 0.6}/><T x={299} y={212} s={16}>{n ? `diluée ${F.toLocaleString('fr-FR')} fois` : 'pas encore diluée'}</T>
      <rect x="374" y="54" width="80" height="58" rx="10" fill="#0f172a"/><text x="414" y="74" textAnchor="middle" fontSize="15" fill="#cbd5e1">pH</text><text x="414" y="102" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fde68a">{nbf(v, 1)}</text>
      <Echelle y={262} marques={[...(n ? [{ pH: pH0, c: GRIS }] : []), { pH: v, c: ORANGE }]}/>
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
export const CartePH = () => (
  <svg viewBox="0 0 300 138" role="img" style={CARTE} aria-label="pH égale moins le logarithme de la concentration en ions oxonium. La concentration vaut dix puissance moins pH, en moles par litre. Plus le pH est petit, plus la solution contient d’ions oxonium.">
    <C x={150} y={32} s={21} c={ORANGE}>pH = −log [H₃O⁺]</C><C x={150} y={66} s={21} c={ORANGE}>[H₃O⁺] = 10⁻ᵖᴴ mol/L</C><C x={150} y={100} c={BLEU}>pH plus petit : plus de H₃O⁺</C><C x={150} y={124} c={BLEU}>un point de pH : dix fois plus</C></svg>);
export const CarteAcide = () => (
  <svg viewBox="0 0 300 130" role="img" style={CARTE} aria-label="Un acide donne un proton H plus. Une base capte un proton. Un couple s’écrit acide, puis base.">
    <rect x="14" y="14" width="110" height="46" rx="10" fill="#e0f2fe"/><C x={69} y={43} c={BLEU} s={17}>acide</C><C x={150} y={32} c={ROUGE}>H⁺</C><C x={150} y={52} c={ROUGE}>→</C><rect x="176" y="14" width="110" height="46" rx="10" fill="#ffedd5"/><C x={231} y={43} c={ORANGE} s={17}>base</C>
    <C x={150} y={88} w={600}>l’acide donne H⁺, la base le capte</C><C x={150} y={116} c={BLEU}>couple : acide / base</C></svg>);
export const CarteDilution = () => (
  <svg viewBox="0 0 300 118" role="img" style={CARTE} aria-label="En diluant avec de l’eau, le pH se rapproche de 7 sans le dépasser : il monte pour une solution acide et descend pour une solution basique.">
    <line x1="20" y1="44" x2="280" y2="44" stroke="#475569" strokeWidth="3"/><line x1="150" y1="30" x2="150" y2="58" stroke={VERT} strokeWidth="4"/><C x={150} y={76} c={VERT}>pH 7</C>
    <path d="M40,28 H122" stroke={ROUGE} strokeWidth="4"/><path d="M120,21 L134,28 L120,35 Z" fill={ROUGE}/><path d="M260,28 H178" stroke={VIOLET} strokeWidth="4"/><path d="M180,21 L166,28 L180,35 Z" fill={VIOLET}/><C x={56} y={76} c={ROUGE}>acide</C><C x={244} y={76} c={VIOLET}>basique</C>
    <C x={150} y={104} c={BLEU}>diluer rapproche de 7, sans le dépasser</C></svg>);
export const CarteReaction = () => (
  <svg viewBox="0 0 300 120" role="img" style={CARTE} aria-label="Réaction acide base : l’acide d’un couple réagit avec la base d’un autre couple. On obtient la base du premier et l’acide du second.">
    <C x={150} y={30} c={BLEU} s={17}>acide 1 + base 2</C><C x={150} y={56} s={18}>↓</C><C x={150} y={82} c={ORANGE} s={17}>base 1 + acide 2</C><C x={150} y={110} w={600}>un proton H⁺ passe de 1 à 2</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti2Acb({ titre, vue, lignes = [], textes = [] }) {
  const id = uid(useId()), base = { ...SVG, maxWidth: 420, background: '#f8fafc' };
  const cadres = y0 => <g>{textes.map((x, i) => <g key={x}><rect x="14" y={y0 + i * 34} width="372" height="28" rx="6" fill="#fff" stroke="#cbd5e1"/><T x={200} y={y0 + 20 + i * 34} s={17} halo={false}>{x}</T></g>)}</g>;
  const vb = y0 => `0 -44 400 ${y0 + 44 + textes.length * 34}`, eti = `${titre}. ${textes.join(' ; ')}.`;
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'bechers' && <svg viewBox={vb(132)} role="img" style={base} aria-label={eti}><Becher x={80} y={10} w={80} h={96} c="#fde68a"/><Becher x={240} y={10} w={80} h={96} c="#bfdbfe"/><T x={120} y={124} s={17}>A</T><T x={280} y={124} s={17}>B</T>{cadres(136)}</svg>}
      {vue === 'lac' && <svg viewBox={vb(132)} role="img" style={base} aria-label={eti}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#93c5fd"/><stop offset="1" stopColor="#1e40af"/></linearGradient></defs>
        <path d="M0,70 L60,20 L120,70 L180,6 L260,70 Z" fill="#a8a29e"/><ellipse cx="200" cy="96" rx="180" ry="30" fill={`url(#${id})`}/>
        <ellipse cx="300" cy="10" rx="48" ry="18" fill="#94a3b8"/><ellipse cx="338" cy="16" rx="32" ry="13" fill="#94a3b8"/>{[0, 1, 2, 3].map(i => <line key={i} x1={282 + i * 18} y1="34" x2={276 + i * 18} y2="54" stroke={BLEU} strokeWidth="3" strokeLinecap="round"/>)}{cadres(136)}</svg>}
      {vue === 'piscine' && <svg viewBox={vb(132)} role="img" style={base} aria-label={eti}><rect x="50" y="34" width="300" height="86" rx="14" fill="#67e8f9" stroke="#0e7490" strokeWidth="5"/><path d="M70,66 q20,-10 40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#fff" strokeWidth="3"/><path d="M318,34 v-22 a14,14 0 0 0 -28,0 M340,34 v-22 a14,14 0 0 0 -28,0" fill="none" stroke="#475569" strokeWidth="4"/>{cadres(136)}</svg>}
      {vue === 'echelle' && <svg viewBox={vb(132)} role="img" style={base} aria-label={eti}><Echelle x={24} y={46} w={352}/>{cadres(136)}</svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}

