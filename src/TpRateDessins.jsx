import { useId } from 'react';
import { E_REF, CIBLE, nb } from './tpRateModele';

// Un petit dessin par erreur de manipulation (« Le TP raté »). u : taille de l'erreur, de 0 (petite) à 1 (grande) ; t : sa valeur.
const TR = '#475569', EAU = '#dbeafe', SOL = '#bfdbfe', GOUTTE = '#38bdf8', ORANGE = '#c2410c', VIOLET = '#a21caf';
const Txt = ({ x, y, children, c = '#0f172a', a = 'start', g = 700 }) => <text x={x} y={y} fontSize="14" fontWeight={g} fill={c} textAnchor={a}>{children}</text>;
const Goutte = ({ x, y, r = 4 }) => <path d={`M${x},${y - r * 1.7}C${x + r * 0.5},${y - r * 0.8} ${x + r},${y - r * 0.3} ${x + r},${y + r * 0.2}A${r},${r} 0 1 1 ${x - r},${y + r * 0.2}C${x - r},${y - r * 0.3} ${x - r * 0.5},${y - r * 0.8} ${x},${y - r * 1.7}Z`} fill={GOUTTE} stroke="#0284c7" strokeWidth="0.8"/>;
const Lien = ({ d }) => <path d={d} fill="none" stroke={TR} strokeWidth="1.3"/>;
const GOUTTES = [[52, 34], [75, 50], [50, 66], [73, 22], [54, 88], [74, 82]];

const Becher = ({ x = 30, y = 40, l = 92, h = 108, niveau, coul = EAU }) => <>
  <path d={`M${x + 2},${niveau}H${x + l - 2}V${y + h - 8}Q${x + l - 2},${y + h - 2} ${x + l - 9},${y + h - 2}H${x + 9}Q${x + 2},${y + h - 2} ${x + 2},${y + h - 8}Z`} fill={coul}/>
  <path d={`M${x + 2},${niveau}H${x + l - 2}`} stroke="#60a5fa" strokeWidth="1.5"/>
  <path d={`M${x - 5},${y - 3}Q${x},${y - 2} ${x},${y + 5}V${y + h - 9}Q${x},${y + h} ${x + 9},${y + h}H${x + l - 9}Q${x + l},${y + h} ${x + l},${y + h - 9}V${y - 3}`} fill="none" stroke={TR} strokeWidth="2.2" strokeLinecap="round"/>
</>;
const Sonde = ({ x, haut, bas, c = '#334155' }) => <>
  <rect x={x - 6} y={haut} width="12" height="18" rx="3" fill={c}/>
  <rect x={x - 4.5} y={haut + 18} width="9" height={bas - haut - 22} fill="#f8fafc" stroke={TR} strokeWidth="1.3"/>
  <circle cx={x} cy={bas} r="6" fill="#e0f2fe" stroke={TR} strokeWidth="1.3"/>
</>;
const Boitier = ({ x, y, titre, valeur, l = 78 }) => <>
  <rect x={x} y={y} width={l} height="52" rx="7" fill="#334155"/>
  <rect x={x + 7} y={y + 7} width={l - 14} height="24" rx="3" fill="#d9f99d"/>
  <text x={x + l / 2} y={y + 25} fontSize="17" fontWeight="800" textAnchor="middle" fill="#1e293b">{valeur}</text>
  <text x={x + l / 2} y={y + 46} fontSize="12.5" fontWeight="700" textAnchor="middle" fill="white">{titre}</text>
</>;
// Fiole jaugée : le trait de jauge est à y = 52, le niveau peut le dépasser
const Fiole = ({ niveau, coul, id }) => {
  const f = 'M62,16V74C62,84 28,96 28,124Q28,150 40,150H100Q112,150 112,124C112,96 78,84 78,74V16';
  return <>
    <clipPath id={id}><path d={`${f}Z`}/></clipPath>
    <rect x="20" y={niveau} width="100" height={152 - niveau} fill={coul} clipPath={`url(#${id})`}/>
    <path d={f} fill="none" stroke={TR} strokeWidth="2.2" strokeLinejoin="round"/><path d="M58,16H82" stroke={TR} strokeWidth="2.6" strokeLinecap="round"/>
    <path d="M60,52H80" stroke="#dc2626" strokeWidth="2.4"/>
  </>;
};
// Cuve posée sur le trajet de la lumière : source à gauche, détecteur à droite
const Trajet = ({ apres = 5 }) => <>
  <circle cx="24" cy="86" r="13" fill="#fde68a" stroke={TR} strokeWidth="1.6"/>
  <path d="M37,86H88" stroke="#22c55e" strokeWidth="7"/><path d="M130,86H176" stroke="#22c55e" strokeWidth={apres} opacity="0.75"/>
  <path d="M176,70Q196,70 196,86Q196,102 176,102Z" fill="#475569"/>
  <Txt x={24} y={118} a="middle" g={600}>lampe</Txt><Txt x={182} y={122} a="middle" g={600}>détecteur</Txt>
</>;

const DESSINS = {
  bulle: ({ u }) => { const r = 6 + 8 * u; return <>
    <rect x="44" y="4" width="36" height="80" fill={SOL}/><path d="M44,4V84M80,4V84" stroke={TR} strokeWidth="2.2"/>
    {[14, 26, 38, 50, 62, 74].map((y, i) => <path key={y} d={`M44,${y}h${i % 2 ? 9 : 15}`} stroke={TR} strokeWidth="1.2"/>)}
    <path d="M44,84L51,92H73L80,84" fill={SOL} stroke={TR} strokeWidth="2.2"/>
    <path d="M52,106H72L70,146L65,158H59L54,146Z" fill={SOL} stroke={TR} strokeWidth="2" strokeLinejoin="round"/>
    <rect x="46" y="91" width="32" height="16" rx="4" fill="#e2e8f0" stroke={TR} strokeWidth="1.8"/><rect x="78" y="95" width="24" height="8" rx="4" fill="#f59e0b" stroke={TR} strokeWidth="1.2"/>
    <ellipse cx="62" cy={110 + r} rx="7.5" ry={r} fill="white" stroke="#0284c7" strokeWidth="1.6"/><path d={`M58,${107 + r}q1,-4 4,-5`} fill="none" stroke="#7dd3fc" strokeWidth="1.6" strokeLinecap="round"/>
    <Lien d={`M71,${110 + r}H112`}/><Txt x={116} y={115 + r} c={ORANGE}>bulle d’air</Txt><Lien d="M103,99H112"/><Txt x={116} y={98} g={600}>robinet fermé</Txt><Txt x={90} y={42} g={600}>titrant</Txt>
  </>; },
  burette: ({ u }) => <>
    <rect x="44" y="4" width="36" height="106" fill="#f8fafc"/><path d="M44,4V110M80,4V110" stroke={TR} strokeWidth="2.2"/>
    {[14, 28, 42, 56, 70, 84, 98].map((y, i) => <path key={y} d={`M44,${y}h${i % 2 ? 6 : 10}`} stroke={TR} strokeWidth="1.2"/>)}
    <path d="M44,110L51,118H73L80,110" fill="#f8fafc" stroke={TR} strokeWidth="2.2"/>
    <rect x="46" y="117" width="32" height="14" rx="4" fill="#e2e8f0" stroke={TR} strokeWidth="1.8"/><rect x="78" y="120" width="24" height="8" rx="4" fill="#f59e0b" stroke={TR} strokeWidth="1.2"/><path d="M54,131H70L65,158H59Z" fill="#f8fafc" stroke={TR} strokeWidth="2" strokeLinejoin="round"/>
    {GOUTTES.slice(0, 3 + Math.round(3 * u)).map(([x, y]) => <Goutte key={y} x={x} y={y} r={3.4 + 1.2 * u}/>)}
    <Lien d="M80,50H98"/><Txt x={102} y={48} c={ORANGE}>gouttes d’eau</Txt><Txt x={102} y={65} g={600}>avant de remplir</Txt>
  </>,
  pipette: ({ u }) => <>
    <path d="M58,4V46C58,54 42,58 42,72V88C42,102 58,106 58,114V148L62,160L66,148V114C66,106 82,102 82,88V72C82,58 66,54 66,46V4" fill="#f8fafc" stroke={TR} strokeWidth="2.2" strokeLinejoin="round"/>
    <path d="M55,26H69" stroke="#dc2626" strokeWidth="2.4"/><Lien d="M70,26H96"/><Txt x={100} y={31} g={600}>trait de jauge</Txt>
    {[[52, 74], [72, 80], [56, 92], [68, 66], [62, 82], [73, 94]].slice(0, 3 + Math.round(3 * u)).map(([x, y]) => <Goutte key={`${x}${y}`} x={x} y={y} r={3.2 + 1.2 * u}/>)}
    <Lien d="M82,80H96"/><Txt x={100} y={78} c={ORANGE}>gouttes d’eau</Txt><Txt x={100} y={95} g={600}>avant de prélever</Txt>
  </>,
  ph: ({ t }) => <>
    <Becher niveau={92} coul="#fef9c3"/><Sonde x={76} haut={20} bas={122}/>
    <path d="M76,20C76,2 124,2 134,26" fill="none" stroke="#334155" strokeWidth="2.6"/><Boitier x={130} y={26} titre="pH-mètre" valeur={nb(7 + t)}/>
    <Lien d="M121,118H130"/><Txt x={133} y={114} g={600}>solution</Txt><Txt x={133} y={131} g={600}>tampon</Txt><Txt x={133} y={148} c={ORANGE}>pH = 7,0</Txt>
  </>,
  cell: ({ t }) => <>
    <Becher niveau={92} coul={EAU}/><Sonde x={76} haut={20} bas={122}/>
    <path d="M76,20C76,2 124,2 134,26" fill="none" stroke="#334155" strokeWidth="2.6"/><Boitier x={130} y={26} titre="conductimètre" l={100} valeur={String(Math.round(141 * t))}/>
    <Lien d="M121,118H130"/><Txt x={133} y={114} g={600}>solution étalon</Txt><Txt x={133} y={140} c={ORANGE}>valeur : 141</Txt>
  </>,
  eau: ({ u }) => { const n = 92 - 40 * u; return <>
    <Becher niveau={n} coul={EAU}/><Sonde x={76} haut={14} bas={132}/>
    <path d="M32,112H120" stroke={ORANGE} strokeWidth="2" strokeDasharray="5 4"/><Lien d="M123,112H132"/><Txt x={136} y={109} g={600}>niveau</Txt><Txt x={136} y={126} g={600}>habituel</Txt>
    <path d={`M136,108V${n + 8}`} stroke="none"/><Lien d={`M123,${n}H132`}/><Txt x={136} y={Math.min(n + 5, 84)} c={ORANGE}>trop d’eau</Txt>
  </>; },
  oxy: ({ u }) => <>
    <Becher niveau={82} coul="#dcfce7"/><rect x="32" y="82" width="88" height="64" rx="7" fill="#f59e0b" opacity={0.12 + 0.22 * u}/>
    {[[53, 102], [98, 106], [56, 132], [97, 135]].map(([x, y], i) => { const ox = i < 1 + Math.round(u); return <text key={i} x={x} y={y + 5} fontSize="14" fontWeight="800" textAnchor="middle" fill={ox ? ORANGE : '#166534'}>{ox ? 'Fe³⁺' : 'Fe²⁺'}</text>; })}
    {[52, 76, 100].map(x => <g key={x}><text x={x} y="38" fontSize="14" fontWeight="700" textAnchor="middle" fill="#0369a1">O₂</text><path d={`M${x},44V66M${x - 4},60L${x},68L${x + 4},60`} fill="none" stroke="#0369a1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></g>)}
    <Txt x={130} y={40} g={600}>dioxygène</Txt><Txt x={130} y={57} g={600}>de l’air</Txt><Txt x={130} y={108} c={ORANGE}>fer(III)</Txt><Txt x={130} y={125} g={600}>déjà formé</Txt>
  </>,
  ref: () => <>
    <Becher y={56} h={96} niveau={98} coul="#dcfce7"/>
    <Sonde x={96} haut={34} bas={132} c="#7c3aed"/><rect x="50" y="34" width="9" height="86" fill="#f8fafc" stroke={TR} strokeWidth="1.3"/><rect x="48.5" y="120" width="12" height="14" fill="#cbd5e1" stroke={TR} strokeWidth="1.3"/>
    <path d="M54,34V18H132M96,34V28H132" fill="none" stroke="#334155" strokeWidth="2.4"/><Boitier x={130} y={8} titre="voltmètre" valeur={`${nb(0.44, 2)} V`}/>
    <Lien d="M103,84H128"/><Txt x={131} y={82} c="#6d28d9">référence</Txt><Txt x={131} y={102} c={ORANGE}>+ {nb(E_REF, 2)} V</Txt><Txt x={131} y={119} c={ORANGE}>oubliés</Txt>
  </>,
  fiole: ({ u, id }) => { const n = 44 - 16 * u; return <>
    <Fiole id={id} niveau={n} coul="#f0abfc"/>
    <Lien d="M84,52H112"/><Txt x={116} y={57} g={600}>trait de jauge</Txt><Lien d={`M80,${n}H112`}/><Txt x={116} y={Math.min(n + 4, 37)} c={ORANGE}>niveau trop haut</Txt>
    <rect x="40" y="112" width="60" height="22" rx="3" fill="white" stroke={TR}/><Txt x={70} y={128} a="middle">{CIBLE} mg/L</Txt>
  </>; },
  blanc: () => <>
    <Trajet/><path d="M37,86H176" stroke="#22c55e" strokeWidth="7"/>
    <rect x="90" y="46" width="38" height="70" rx="3" fill="none" stroke={ORANGE} strokeWidth="2.2" strokeDasharray="6 5"/>
    <Txt x={109} y={36} a="middle" c={ORANGE}>pas de cuve</Txt><Txt x={109} y={148} a="middle" g={600}>réglage du zéro</Txt>
  </>,
  doigt: ({ u }) => <>
    <Trajet apres={5 - 2.6 * u}/>
    <rect x="90" y="58" width="38" height="58" fill="#e879f9" opacity="0.75"/><path d="M90,44V116H128V44" fill="none" stroke={TR} strokeWidth="2.2"/><path d="M90,86H128" stroke="#22c55e" strokeWidth="4" opacity="0.45"/>
    <g fill="none" stroke="#713f12" strokeWidth="1.7" opacity={0.55 + 0.45 * u}>{[3, 6.5, 10, 13.5].map(r => <ellipse key={r} cx="109" cy="86" rx={r} ry={r * 1.3}/>)}</g>
    <Lien d="M112,68L124,34"/><Txt x={109} y={28} a="middle" c={ORANGE}>trace de doigt</Txt><Txt x={109} y={148} a="middle" g={600}>étalon à {CIBLE} mg/L</Txt>
  </>,
  mere: ({ u }) => <>
    <rect x="22" y="106" width="96" height="42" rx="7" fill="#e2e8f0" stroke={TR} strokeWidth="1.8"/><rect x="44" y="119" width="52" height="19" rx="3" fill="#d9f99d"/><Txt x={70} y={133} a="middle">reste</Txt>
    <rect x="34" y="99" width="72" height="7" rx="3" fill="#94a3b8" stroke={TR} strokeWidth="1.2"/>
    <path d="M36,76Q40,97 54,97H86Q100,97 104,76" fill="#f8fafc" stroke={TR} strokeWidth="2.2" strokeLinecap="round"/>
    <g fill={VIOLET}>{[[62, 94], [70, 93], [78, 94], [66, 89], [74, 89], [58, 91], [82, 91], [70, 85], [54, 94], [86, 94]].slice(0, 4 + Math.round(6 * u)).map(([x, y]) => <rect key={`${x}${y}`} x={x - 3} y={y - 2.5} width="6" height="5" rx="1" transform={`rotate(${x * 7 % 50} ${x} ${y})`}/>)}</g>
    <Lien d="M80,88L122,62"/><Txt x={112} y={40} c={ORANGE}>solide resté</Txt><Txt x={112} y={57} c={ORANGE}>dans la coupelle</Txt>
  </>,
  par: ({ u }) => <>
    <path d="M20,78H176V136Q176,144 168,144H28Q20,144 20,136Z" fill="#cbd5e1" stroke={TR} strokeWidth="2"/><rect x="60" y="78" width="76" height="46" fill="#1e293b"/>
    <rect x="88" y="86" width="20" height="38" fill="#e879f9" stroke="#f8fafc" strokeWidth="1.4"/><path d="M60,106H88" stroke="#22c55e" strokeWidth="4"/><path d="M108,106H136" stroke="#22c55e" strokeWidth="1.6"/>
    <path d="M58,78L128,46" stroke={TR} strokeWidth="8" strokeLinecap="round"/><path d="M58,78L128,46" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round"/>
    <g stroke="#f59e0b" strokeWidth={1.8 + 1.4 * u} strokeLinecap="round" fill="none">{[0, 15, 30].slice(0, 2 + Math.round(u)).map(d => <path key={d} d={`M${190 - d},34L${130 - d},102`}/>)}</g>
    <Txt x={112} y={22} a="middle" c={ORANGE}>lumière extérieure</Txt><Txt x={40} y={52} a="middle" g={600}>couvercle</Txt><Txt x={98} y={138} a="middle" g={600}>spectrophotomètre</Txt>
  </>,
};

export function DessinErreur({ err, i }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), n = err.tailles.length;
  const u = err.dessin === 'ph' || n < 2 ? 0 : i / (n - 1);
  return (
    <svg className="sans-zoom" viewBox="0 0 240 164" role="img" aria-label={`Dessin : ${err.nom.toLowerCase()}`} style={{ width: '100%', maxWidth: 260, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10, border: '1px solid #d5dfeb' }}>
      {DESSINS[err.dessin]({ u, t: err.tailles[i], id })}
    </svg>);
}
