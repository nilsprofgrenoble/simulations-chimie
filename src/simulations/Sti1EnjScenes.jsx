/* eslint-disable react-refresh/only-export-components */
// Scènes, cartes et schémas d'exercices de la simulation 495 « L'énergie et ses enjeux » (1re STI2D).
// Réutilisable : SceneUsages (formes d'énergie autour de nous), SceneFlux (conversion avec pertes), SceneEchelle (puissances), SceneDuree (E = P × Δt).
import { FormuleSvg } from '../svgFrac';
import { SVG, T, Fleche, haut, reste, ENCRE, GRIS, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti1EnjModele";

const { NB, nbf, CONVERTISSEURS } = M;
const W = 460;
const cadre = (H, etroit) => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: '#f8fafc' } });
export const TEINTES = { électrique: '#2563eb', thermique: '#dc2626', mécanique: '#475569', cinétique: '#475569', potentielle: '#0f766e', chimique: '#7c3aed', rayonnante: '#d97706', nucléaire: '#be185d' };

// ══════════ Pictogrammes ══════════
function Objet({ k, x, y }) {
  const g = contenu => <g transform={`translate(${x} ${y})`}>{contenu}</g>;
  if (k === 'soleil' || k === 'panneau') return g(k === 'soleil' ? <><circle r="17" fill="#fbbf24"/>{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <line key={i} x1="0" y1="-22" x2="0" y2="-31" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45})`}/>)}</>
    : <><path d="M-30,18 L-18,-20 H34 L22,18 Z" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2"/>{[-6, 6].map(d => <line key={d} x1={-24 - d * 0.3} y1={d - 1} x2={28 - d * 0.3} y2={d - 1} stroke="#93c5fd" strokeWidth="1.5"/>)}{[-3, 13].map(d => <line key={d} x1={d} y1="-20" x2={d - 12} y2="18" stroke="#93c5fd" strokeWidth="1.5"/>)}<line x1="0" y1="18" x2="0" y2="30" stroke="#64748b" strokeWidth="4"/></>);
  if (k === 'eolienne') return g(<><line x1="0" y1="-6" x2="0" y2="30" stroke="#64748b" strokeWidth="5"/>{[0, 120, 240].map(a => <path key={a} d="M0,-6 L-4,-34 Q2,-38 4,-30 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" transform={`rotate(${a} 0 -6)`}/>)}<circle cy="-6" r="4" fill="#475569"/></>);
  if (k === 'turbine') return g(<><path d="M-30,-22 H-6 L8,26 H-30 Z" fill="#94a3b8" stroke="#475569" strokeWidth="2"/><rect x="-42" y="-16" width="14" height="40" fill="#60a5fa"/><circle cx="24" cy="14" r="13" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><path d="M24,3 v22 M13,14 h22" stroke="#475569" strokeWidth="2"/></>);
  if (k === 'moteur' || k === 'essence') return g(<><rect x="-28" y="-18" width="46" height="36" rx="8" fill={k === 'moteur' ? '#93c5fd' : '#a1a1aa'} stroke="#334155" strokeWidth="2.5"/><rect x="18" y="-5" width="16" height="10" fill="#334155"/>{[-18, -6, 6].map(d => <line key={d} x1={d} y1="-18" x2={d} y2="-27" stroke="#334155" strokeWidth="4"/>)}<T x={-5} y={7} s={18} halo={false}>{k === 'moteur' ? 'M' : '⛽'}</T></>);
  if (k === 'batterie') return g(<><rect x="-32" y="-18" width="60" height="36" rx="6" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5"/><rect x="28" y="-8" width="7" height="16" rx="2" fill="#7c3aed"/>{[0, 1, 2].map(i => <rect key={i} x={-25 + i * 17} y="-11" width="12" height="22" rx="2" fill="#7c3aed"/>)}</>);
  if (k === 'lampe') return g(<><circle cy="-8" r="18" fill="#fef08a" stroke="#d97706" strokeWidth="2.5"/><rect x="-9" y="9" width="18" height="16" rx="3" fill="#94a3b8"/></>);
  if (k === 'bouilloire') return g(<><path d="M-20,24 L-14,-20 H14 L20,24 Z" fill="#fecaca" stroke="#b91c1c" strokeWidth="2.5"/><path d="M14,-12 q20,4 8,24" fill="none" stroke="#b91c1c" strokeWidth="4"/><path d="M-6,-27 q-6,-6 0,-11 M8,-27 q-6,-6 0,-11" fill="none" stroke="#94a3b8" strokeWidth="3"/></>);
  if (k === 'repas') return g(<><circle cy="6" r="22" fill="#fff" stroke="#64748b" strokeWidth="2.5"/><circle cx="-6" cy="4" r="9" fill="#84cc16"/><circle cx="8" cy="10" r="8" fill="#f97316"/></>);
  if (k === 'velo') return g(<><circle cx="-20" cy="12" r="15" fill="none" stroke="#0f172a" strokeWidth="3"/><circle cx="22" cy="12" r="15" fill="none" stroke="#0f172a" strokeWidth="3"/><path d="M-20,12 L-6,-12 H14 L22,12 M-6,-12 L2,12 L14,-12 M-20,12 H2" fill="none" stroke="#0f766e" strokeWidth="3"/></>);
  if (k === 'reacteur') return g(<><path d="M-26,26 C-12,0 -14,-10 -18,-24 H18 C14,-10 12,0 26,26 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><path d="M-6,-30 q-8,-8 2,-14 q10,4 4,14" fill="#cbd5e1"/></>);
  if (k === 'radiateur') return g(<>{[-22, -9, 4, 17].map(d => <rect key={d} x={d} y="-20" width="9" height="40" rx="4" fill="#fecaca" stroke="#b91c1c" strokeWidth="2"/>)}</>);
  if (k === 'voiture') return g(<><path d="M-32,12 v-12 l12,-2 l8,-13 h24 l10,13 l12,3 v11 Z" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="2.5"/><circle cx="-17" cy="14" r="7" fill="#0f172a"/><circle cx="20" cy="14" r="7" fill="#0f172a"/></>);
  if (k === 'tgv') return g(<><path d="M-34,14 V-12 H10 Q32,-8 36,14 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/>{[-26, -12, 2].map(d => <rect key={d} x={d} y="-6" width="9" height="9" fill="#2563eb"/>)}<line x1="-36" y1="20" x2="38" y2="20" stroke="#475569" strokeWidth="3"/></>);
  return null;
}

// ══════════ 1. Formes d'énergie autour de nous ══════════
export const USAGES = [
  ['lampe', 'la lampe', 'rayonnante'], ['bouilloire', 'la bouilloire', 'thermique'], ['velo', 'le vélo qui roule', 'cinétique'],
  ['repas', 'le repas', 'chimique'], ['turbine', 'l’eau d’un barrage', 'potentielle'], ['reacteur', 'l’uranium', 'nucléaire'],
];
export function SceneUsages({ vus = [], onSel, etroit }) {
  const H = 270;
  return (
    <svg {...cadre(H, etroit)} role={onSel ? 'group' : 'img'} data-scene-usages="1" aria-label="Six objets : une lampe, une bouilloire, un vélo, un repas, un barrage et un réacteur nucléaire.">
      {USAGES.map(([k, nom, forme], i) => { const x = 8 + (i % 3) * 150, y = 6 + Math.floor(i / 3) * 132, vu = vus.includes(k);
        return <g key={k} style={onSel ? { cursor: 'pointer' } : undefined} onClick={onSel ? () => onSel(k) : undefined} role={onSel ? 'button' : undefined} tabIndex={onSel ? 0 : undefined} aria-label={onSel ? nom : undefined}
          onKeyDown={onSel ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSel(k); } } : undefined}>
          <rect x={x} y={y} width="144" height="126" rx="11" fill="#fff" stroke={vu ? TEINTES[forme] : '#cbd5e1'} strokeWidth={vu ? 3 : 1.5}/>
          <Objet k={k} x={x + 72} y={y + 46}/>
          <T x={x + 72} y={y + 94} s={15} w={600}>{nom}</T>
          {vu ? <><rect x={x + 9} y={y + 100} width="126" height="22" rx="7" fill={TEINTES[forme]}/><text x={x + 72} y={y + 116} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">{forme}</text></> : <T x={x + 72} y={y + 116} s={15} c={GRIS}>?</T>}
        </g>; })}
    </svg>);
}

// ══════════ 2. Conversion : source → convertisseur → énergie utile, et pertes ══════════
export function SceneFlux({ k = 'panneau', eta, Pin = 1000, chiffres = true, nom = true, formes = true, pertes = true, t = 0, etroit }) {
  const c = CONVERTISSEURS[k], H = 250, etaU = eta ?? c.eta, utile = etaU * Pin, perdu = Pin - utile;
  const e = 46, eu = Math.max(5, e * (chiffres ? etaU : 0.75)), ep = Math.max(5, e - eu), cin = TEINTES[c.entree] || ENCRE, cout = TEINTES[c.sortie] || ENCRE;
  const points = (x0, x1, y, col) => [0, 1, 2].map(i => <circle key={i} cx={x0 + reste(t * 0.45 + i / 3, 1) * (x1 - x0)} cy={y} r="3.5" fill="#fff" stroke={col} strokeWidth="1.5"/>);
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-flux={k} aria-label={`Conversion : énergie ${c.entree} reçue, convertisseur ${nom ? c.nom : 'à identifier'}, énergie ${c.sortie} utile et pertes thermiques.`}>
      <rect x="6" y={96 - e / 2} width="156" height={e} fill={cin} opacity="0.85"/>
      <rect x="298" y={96 - e / 2} width="132" height={eu} fill={cout} opacity="0.85"/>
      <path d={`M430,${96 - e / 2 - 10} L456,${96 - e / 2 + eu / 2} L430,${96 - e / 2 + eu + 10} Z`} fill={cout}/>
      {pertes && <g><path d={`M262,${96 + e / 2 - ep} h36 v${ep} h${-10} v${86 - e / 2} h${-ep} v${-(86 - e / 2)} h${-(26 - ep)} Z`} fill={ROUGE} opacity="0.35"/>
        <rect x={288 - ep} y={96 + e / 2} width={ep} height={172 - 96 - e / 2} fill={ROUGE} opacity="0.55"/><path d={`M${278 - ep},172 H298 L${288 - ep / 2},190 Z`} fill={ROUGE} opacity="0.8"/>
        <T x={288 - ep / 2} y={212} s={16} c={ROUGE}>pertes (chaleur)</T>{chiffres && <T x={288 - ep / 2} y={234} s={17} c={ROUGE}>{nbf(perdu, 0)}{NB}W</T>}</g>}
      {points(10, 158, 96, cin)}{points(302, 426, 96 - e / 2 + eu / 2, cout)}
      <rect x="160" y="46" width="138" height="100" rx="14" fill="#fff" stroke="#334155" strokeWidth="2.5"/>
      {nom ? <Objet k={k} x={229} y={98}/> : <T x={229} y={108} s={34} c={GRIS}>?</T>}
      <T x={84} y={28} s={16} c={cin}>{formes ? `énergie ${c.entree}` : 'reçue'}</T>
      <T x={376} y={28} s={16} c={cout}>{formes ? `énergie ${c.sortie}` : 'utile'}</T>
      {chiffres && <><T x={84} y={150} s={18} c={cin}>{nbf(Pin, 0)}{NB}W</T><T x={376} y={150} s={18} c={cout}>{nbf(utile, 0)}{NB}W</T></>}
    </svg>);
}

// Chaîne à deux convertisseurs : sans chiffres sur la sortie tant que l'élève n'a pas trouvé
export function SceneChaine2({ eta1 = 0.9, eta2 = 0.8, revele, noms = ['batterie', 'moteur'], etroit }) {
  const H = 160, boite = (x, k, eta) => <g key={k}><rect x={x} y="34" width="92" height="76" rx="12" fill="#fff" stroke="#334155" strokeWidth="2.5"/><Objet k={k} x={x + 46} y={74}/><T x={x + 46} y={134} s={17} c={BLEU}>η = {nbf(eta)}</T></g>;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-chaine="1" aria-label={`Deux convertisseurs à la suite, de rendements ${nbf(eta1)} et ${nbf(eta2)}.`}>
      <Fleche x1={4} x2={72} y1={72} c={VIOLET} ep={12}/><Fleche x1={170} x2={266} y1={72} c={BLEU} ep={10}/><Fleche x1={364} x2={456} y1={72} c="#475569" ep={8}/>
      {boite(74, noms[0], eta1)}{boite(268, noms[1], eta2)}
      <T x={230} y={22} s={16} w={600}>{revele ? `rendement global : ${nbf(eta1 * eta2 * 100, 0)}${NB}%` : 'rendement global : ?'}</T>
    </svg>);
}

// ══════════ 3. Échelle des puissances (puissances de dix) ══════════
const ICONE = { led: 'lampe', velo: 'velo', radiateur: 'radiateur', voiture: 'voiture', eolienne: 'eolienne', tgv: 'tgv', reacteur: 'reacteur' };
const yE = P => 388 - 39 * Math.log10(P);
export function SceneEchelle({ liste = M.PUISSANCES.map(p => p.id), sel, onSel, cache = [], etroit }) {
  const H = 406 + (cache.length ? 62 : 0);
  return (
    <svg {...cadre(H, etroit)} role={onSel ? 'group' : 'img'} data-scene-echelle="1" aria-label="Échelle des puissances, de 1 watt à 10 gigawatts, graduée de dix en dix.">
      <line x1="112" x2="112" y1={yE(1e10) - 6} y2={yE(1)} stroke="#334155" strokeWidth="4"/>
      {[[1, '1 W'], [1e3, '1 kW'], [1e6, '1 MW'], [1e9, '1 GW']].map(([P, n]) => <g key={n}><line x1="96" x2="128" y1={yE(P)} y2={yE(P)} stroke="#334155" strokeWidth="3"/><T x={88} y={yE(P) + 6} s={18} a="end">{n}</T></g>)}
      {[1, 2, 4, 5, 7, 8, 10].map(n => <line key={n} x1="104" x2="120" y1={yE(10 ** n)} y2={yE(10 ** n)} stroke="#64748b" strokeWidth="2"/>)}
      {M.PUISSANCES.filter(p => liste.includes(p.id)).map(p => { const y = yE(p.P), inconnu = cache.includes(p.id);
        return <g key={p.id} style={onSel ? { cursor: 'pointer' } : undefined} onClick={onSel ? () => onSel(p.id) : undefined} role={onSel ? 'button' : undefined} tabIndex={onSel ? 0 : undefined} aria-label={onSel ? p.nom : undefined}
          onKeyDown={onSel ? ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onSel(p.id); } } : undefined}>
          {inconnu ? <g><rect x="80" y="404" width="300" height="60" rx="12" fill="#fff7ed" stroke={ORANGE} strokeWidth="2" strokeDasharray="6 5"/><Objet k={ICONE[p.id]} x={126} y={436}/><T x={170} y={430} s={17} a="start">{p.nom}</T><T x={170} y={453} s={17} a="start" c={ORANGE}>où le placer ?</T></g>
            : <g><rect x="132" y={y - 14} width="320" height="28" rx="8" fill={sel === p.id ? '#fef3c7' : 'transparent'}/><line x1="112" x2="140" y1={y} y2={y} stroke={ORANGE} strokeWidth="3"/><circle cx="112" cy={y} r="6" fill={ORANGE}/><T x={146} y={y + 6} s={16} a="start" w={600}>{p.nom}</T><T x={448} y={y + 6} s={16} a="end" c={ORANGE}>{M.puissanceTexte(p.P)}</T></g>}
        </g>; })}
    </svg>);
}

// ══════════ 4. Durée : l'énergie s'accumule ══════════
export function SceneDuree({ k = 'radiateur', nom = 'radiateur', P = 2000, h = 3, revele = true, chercheH = false, t = 0, etroit }) {
  const H = 200, E = P * h, u = reste(t * 0.25, 1);
  const icone = { led: 'lampe', radiateur: 'radiateur', ordi: 'moteur', box: 'batterie', lave: 'bouilloire', velo: 'velo', voiture: 'voiture' }[k];
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-duree="1" aria-label={`${nom}, puissance ${M.puissanceTexte(P)}, pendant ${nbf(h)} heures.`}>
      {icone && <Objet k={icone} x={62} y={66}/>}
      <T x={62} y={124} s={16} w={600}>{nom}</T><T x={62} y={150} s={18} c={ORANGE}>{M.puissanceTexte(P)}</T>
      <circle cx="200" cy="78" r="40" fill="#fff" stroke="#334155" strokeWidth="3"/>
      <line x1="200" y1="78" x2={200 + 30 * Math.sin(u * 2 * Math.PI)} y2={78 - 30 * Math.cos(u * 2 * Math.PI)} stroke={BLEU} strokeWidth="4" strokeLinecap="round"/>
      <T x={200} y={150} s={18} c={BLEU}>{chercheH && !revele ? '? h' : `${nbf(h)}${NB}h`}</T>
      <Fleche x1={256} x2={300} y1={78} c={GRIS} ep={4}/>
      <rect x="312" y="34" width="132" height="92" rx="12" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5"/>
      <T x={378} y={70} s={16} w={600} c="#14532d">énergie</T><T x={378} y={104} s={20} c="#14532d">{revele || chercheH ? (E >= 1000 ? `${nbf(E / 1000)}${NB}kWh` : `${nbf(E, 0)}${NB}Wh`) : '?'}</T>
      <T x={230} y={188} s={15} c={GRIS} w={600}>le temps passe, l’énergie s’accumule</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteFormes = () => (
  <svg viewBox="0 0 300 130" role="img" style={CARTE} aria-label="Une source contient ou fournit de l’énergie sous une certaine forme. Une source est renouvelable si elle se reconstitue assez vite à l’échelle d’une vie humaine.">
    <rect x="8" y="12" width="122" height="54" rx="9" fill="#ffedd5"/><C x={69} y={34}>source</C><C x={69} y={54} w={600}>vent</C><Fleche x1={136} x2={164} y1={39} c={GRIS} ep={3}/><rect x="170" y="12" width="122" height="54" rx="9" fill="#e0f2fe"/><C x={231} y={34}>forme</C><C x={231} y={54} w={600}>cinétique</C>
    <C x={150} y={94} c="#15803d">renouvelable : se reconstitue</C><C x={150} y={114} c="#15803d">à l’échelle d’une vie humaine</C></svg>);
export const CartePuissances = () => (
  <svg viewBox="0 0 300 128" role="img" style={CARTE} aria-label="Ordres de grandeur : appareil électronique, une dizaine de watts ; radiateur, quelques kilowatts ; grande éolienne, quelques mégawatts ; réacteur nucléaire, environ un gigawatt.">
    <C x={150} y={24} w={600}>ampoule à DEL : 10 W</C><C x={150} y={52} w={600}>radiateur : quelques kW</C><C x={150} y={80} w={600}>grande éolienne : quelques MW</C><C x={150} y={108} w={600}>réacteur nucléaire : 1 GW</C></svg>);
export const CarteDuree = () => (
  <svg viewBox="0 0 300 128" role="img" style={CARTE} aria-label="Énergie égale puissance multipliée par durée. Des watts multipliés par des heures donnent des wattheures. Un kilowattheure vaut 3,6 mégajoules.">
    <C x={150} y={32} s={21} c={ORANGE}>E = P × Δt</C><C x={150} y={66} w={600}>W × h donne des Wh</C><C x={150} y={92} w={600}>W × s donne des J</C><C x={150} y={118} c={BLEU}>1 kWh = 3,6 MJ</C></svg>);
export const CarteConversions = () => (
  <svg viewBox="0 0 300 130" role="img" style={CARTE} aria-label="Quatre conversions : photoélectrique avec un panneau, électromécanique avec un moteur ou un alternateur, électrochimique avec une batterie, thermodynamique avec un moteur thermique.">
    {[['photoélectrique', 'panneau', '#d97706'], ['électromécanique', 'moteur, alternateur', '#2563eb'], ['électrochimique', 'batterie, pile', '#7c3aed'], ['thermodynamique', 'moteur à essence', '#dc2626']].map(([n, ex, c], i) => <g key={n}><rect x="8" y={8 + i * 30} width="134" height="25" rx="7" fill={c}/><text x="75" y={26 + i * 30} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{n}</text><C x={220} y={26 + i * 30} w={600} s={13}>{ex}</C></g>)}</svg>);
export const CarteRendement = () => (
  <svg viewBox="0 0 300 130" role="img" style={CARTE} aria-label="L’énergie se conserve : reçue égale utile plus pertes. Le rendement est le rapport de l’énergie utile sur l’énergie reçue, toujours inférieur à 1.">
    <C x={150} y={24} c={ORANGE}>reçue = utile + pertes</C><text x={152} y={70} textAnchor="end" fontSize={18} fontWeight={700} fill={BLEU}>η =</text><FormuleSvg x={158} y={70} a="start" s={18} w={700} c={BLEU} parts={[{ h: 'utile', b: 'reçue' }]}/>
    <C x={150} y={120} w={600}>toujours inférieur à 1 (100 %)</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti1Enj({ titre, vue, lignes = [], k, Pin, nom, P, h, eta1, eta2, noms, liste, chiffres = false, pertes = false, formes = true, chercheH }) {
  const scene = vue === 'flux' ? <SceneFlux k={k} Pin={Pin} chiffres={chiffres} pertes={pertes} formes={formes} etroit/> : vue === 'duree' ? <SceneDuree k={k} nom={nom} P={P} h={h} revele={false} chercheH={chercheH} etroit/>
    : vue === 'chaine' ? <SceneChaine2 eta1={eta1} eta2={eta2} noms={noms} etroit/> : vue === 'echelle' ? <SceneEchelle liste={liste} etroit/> : <SceneUsages etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
