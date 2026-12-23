// Cartes « À retenir » de la simulation « Niveau sonore et dangers de l'exposition » (sim 192, 2GT) : une idée par carte, un schéma, cas général.
//  Rien n'est écrit dans le coin haut gauche (bouton « agrandir » au téléphone).
const ENCRE = '#0f172a', ROUGE = '#b91c1c', BLEU = '#0369a1', VERT = '#15803d', ORANGE = '#c2410c', GRIS = '#475569', NB = '\u00a0';
const ul = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const Svg = ({ h, label, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const T = (x, y, t, c = ENCRE, s = 14.5, a = 'middle') => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c}>{t}</text>;
const onde = (x, y, w, a, n = 3) => `M${x},${y} ` + Array.from({ length: 48 }, (_, k) => `L${(x + (k + 1) * w / 48).toFixed(1)},${(y - a * Math.sin((k + 1) / 48 * 2 * Math.PI * n)).toFixed(1)}`).join(' ');
const Fl = ({ x0, y, x1, c = ENCRE }) => <g><path d={`M${x0},${y} H${x1 - 9}`} stroke={c} strokeWidth="3"/><path d={`M${x1},${y} l-11,-6 v12 Z`} fill={c}/></g>;
const Boitier = ({ x, y, v, c = ENCRE }) => <g transform={`translate(${x} ${y})`}><rect x="22" y="-15" width="16" height="18" rx="8" fill="#475569"/><rect width="60" height="40" rx="7" fill="#334155"/><rect x="6" y="7" width="48" height="26" rx="3" fill="#dcfce7"/><text x="30" y="26" textAnchor="middle" fontSize="15" fontWeight="800" fill={c}>{v}</text></g>;
const Haut = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect width="30" height="46" rx="4" fill="#1e293b"/><circle cx="15" cy="14" r="6" fill="#94a3b8"/><circle cx="15" cy="32" r="10" fill="#94a3b8"/><circle cx="15" cy="32" r="4" fill="#1e293b"/></g>;

export const CarteChaine = () => <>
  <Svg h={132} label="Petite amplitude : petit nombre de décibels. Grande amplitude : grand nombre de décibels.">
    {T(118, 18, 'signal du micro', GRIS)}{T(250, 18, 'niveau', GRIS)}
    <path d={onde(48, 48, 140, 8)} fill="none" stroke={BLEU} strokeWidth="3"/><Fl x0={196} y={48} x1={220}/><g transform="translate(224 34) scale(0.9)"><Boitier x={0} y={0} v="faible" c={BLEU}/></g>
    <path d={onde(48, 100, 140, 24)} fill="none" stroke={ORANGE} strokeWidth="3"/><Fl x0={196} y={100} x1={220}/><g transform="translate(224 90) scale(0.9)"><Boitier x={0} y={0} v="élevé" c={ORANGE}/></g>
  </Svg>
  <ul style={ul}><li>Plus l’<strong>amplitude</strong> du signal est grande, plus le son est <strong>intense</strong>.</li><li>Le <strong>niveau d’intensité sonore</strong> se mesure avec un <strong>sonomètre</strong>, en <strong>décibels (dB)</strong>.</li></ul></>;

export const CarteEchelle = () => <>
  <Svg h={176} label="Échelle des niveaux sonores : 0 décibel, seuil d’audition ; 60 décibels, conversation ; 120 décibels, seuil de douleur.">
    <defs><linearGradient id="ns3-ce" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#bbf7d0"/><stop offset="0.6" stopColor="#fde68a"/><stop offset="1" stopColor="#f87171"/></linearGradient></defs>
    <rect x="96" y="14" width="30" height="148" rx="8" fill="url(#ns3-ce)" stroke={GRIS} strokeWidth="1.6"/>
    {[[0, 'seuil d’audition', VERT], [60, 'conversation', ENCRE], [120, 'seuil de douleur', ROUGE]].map(([L, n, c]) => { const y = 152 - L * 1.05; return <g key={L}><path d={`M90,${y} H132`} stroke={c} strokeWidth="3"/>{T(84, y + 5, `${L}${NB}dB`, c, 15, 'end')}{T(140, y + 5, n, c, 15, 'start')}</g>; })}
  </Svg>
  <ul style={ul}><li>Plus un son est haut sur l’échelle, plus il est <strong>intense</strong>.</li><li>Ces valeurs sont des <strong>ordres de grandeur</strong>.</li></ul></>;

export const CarteSources = () => <>
  <Svg h={132} label="Une enceinte : niveau L. Deux enceintes identiques : L plus 3 décibels. Dix enceintes identiques : L plus 10 décibels.">
    <g><Haut x={58} y={14} k={0.9}/></g>{T(71, 88, 'une', GRIS)}{T(71, 112, 'L', ENCRE, 17)}
    <Haut x={128} y={14} k={0.9}/><Haut x={157} y={14} k={0.9}/>{T(156, 88, 'deux', GRIS)}{T(156, 112, `L + 3${NB}dB`, ORANGE, 16)}
    {Array.from({ length: 10 }, (_, i) => <Haut key={i} x={213 + 15 * (i % 5)} y={14 + 24 * Math.floor(i / 5)} k={0.45}/>)}{T(250, 88, 'dix', GRIS)}{T(250, 112, `L + 10${NB}dB`, ROUGE, 16)}
  </Svg>
  <ul style={ul}><li>Les niveaux sonores <strong>ne s’additionnent pas</strong>.</li><li>Une petite hausse du niveau, en dB, cache une <strong>forte hausse</strong> de l’intensité du son.</li></ul></>;

export const CarteDistance = () => <>
  <Svg h={118} label="Près de la source, le niveau sonore est élevé. Loin de la source, il est plus faible.">
    <Haut x={44} y={30}/>{[26, 52, 84, 122, 166].map((d, i) => <path key={d} d={`M${74 + d * 0.8},${53 - 16 - d * 0.12} q12,${16 + d * 0.12} 0,${2 * (16 + d * 0.12)}`} fill="none" stroke={BLEU} strokeWidth={5 - i * 0.9} opacity={1 - i * 0.16}/>)}
    {T(98, 106, 'près : élevé', ROUGE)}{T(236, 106, 'loin : faible', VERT)}
  </Svg>
  <ul style={ul}><li>Plus on s’<strong>éloigne</strong> de la source, plus le niveau sonore <strong>diminue</strong>.</li></ul></>;

export const CarteDangers = () => <>
  <Svg h={128} label="Fatigue auditive : elle passe avec du repos. Acouphènes : des sifflements. Surdité : elle est définitive.">
    {[[56, 'fatigue', 'passe avec du repos', '#d97706'], [90, 'acouphènes', 'sifflements', ORANGE], [124, 'surdité', 'définitive', ROUGE]].map(([y, a, b, c]) => <g key={a}><rect x="10" y={y - 24} width="104" height="28" rx="8" fill={c}/>{T(62, y - 5, a, '#fff', 15)}{T(124, y - 5, b, c, 15, 'start')}</g>)}
    {T(170, 20, 'un son trop fort ou trop long', GRIS)}
  </Svg>
  <ul style={ul}><li>Les cellules de l’oreille détruites <strong>ne repoussent pas</strong>.</li><li>L’oreille peut s’abîmer <strong>sans douleur</strong>.</li></ul></>;

export const CarteProteger = () => <>
  <Svg h={118} label="À 85 décibels, la durée repère est de 8 heures par jour ; à 88 décibels, 4 heures ; à 91 décibels, 2 heures.">
    {T(178, 18, 'durée repère par jour', GRIS)}
    {[[85, 8, '#ca8a04'], [88, 4, '#ea580c'], [91, 2, ROUGE]].map(([L, h, c], i) => <g key={L}>{T(62, 45 + 30 * i, `${L}${NB}dB`, ENCRE, 15, 'end')}<rect x="70" y={29 + 30 * i} width={h * 23} height="22" rx="4" fill={c}/>{T(78 + h * 23, 45 + 30 * i, `${h}${NB}h`, c, 15, 'start')}</g>)}
  </Svg>
  <ul style={ul}><li>Le danger dépend du <strong>niveau</strong> et de la <strong>durée</strong> : + 3{NB}dB, durée repère divisée par{NB}2.</li><li>Se protéger : baisser le volume, <strong>s’éloigner</strong>, mettre des <strong>bouchons</strong>, faire des <strong>pauses</strong>.</li></ul></>;
