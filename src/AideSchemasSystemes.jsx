/* eslint-disable react-refresh/only-export-components -- table de dessins, lue par AideSchemasChimie */
// Dessins des exercices « systèmes et procédés ».
import { Riche } from './AideTexte';

const GRIS = '#475569', ENCRE = '#0f172a', ORANGE = '#c2410c', VERT = '#15803d', BLEU = '#0b4f94';
const Txt = ({ x, y, a = 'start', c = ENCRE, s = 12, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c}>{[].concat(children).every(c => typeof c !== 'object') ? <Riche t={[].concat(children).join('')} svg/> : children}</text>;
const Cadre = ({ h, label, children }) => <svg viewBox={`0 0 320 ${h}`} className="ae-schema" role="img" aria-label={label}>{children}</svg>;

// blocs reliés par des flèches
const Chaine = ({ s }) => <Cadre h={60} label={`Chaîne : ${s.blocs.join(', puis ').replace(/_/g, ' ')}.`}>
  {s.blocs.map((b, i) => <g key={i}><rect x={6 + i * 108} y="14" width="92" height="32" rx="6" fill="#e2e8f0" stroke={GRIS} strokeWidth="1.5"/><Txt x={52 + i * 108} y={34} a="middle" s={b.length > 13 ? 10 : 12}>{b}</Txt>
    {i < s.blocs.length - 1 && <path d={`M${99 + i * 108} 30H${111 + i * 108}M${106 + i * 108} 25L${112 + i * 108} 30L${106 + i * 108} 35`} stroke={ORANGE} strokeWidth="2" fill="none"/>}</g>)}
</Cadre>;

// mesures placées à l’échelle sur un axe ; en vert, la valeur de référence
function Points({ s }) {
  const tous = [...s.valeurs, ...(s.ref === null ? [] : [s.ref])], min = Math.min(...tous), max = Math.max(...tous), marge = (max - min) * 0.2 || 0.5;
  const X = x => 30 + ((x - min + marge) / (max - min + 2 * marge)) * 260;
  return <Cadre h={72} label="Les valeurs mesurées placées sur un axe, avec la référence éventuelle.">
    <path d="M16 42H304" stroke={GRIS} strokeWidth="2"/>
    {s.ref !== null && <g><path d={`M${X(s.ref)} 14V52`} stroke={VERT} strokeWidth="2.5"/><Txt x={X(s.ref)} y={68} a="middle" c={VERT}>référence</Txt></g>}
    {[...new Set([Math.min(...s.valeurs), Math.max(...s.valeurs)])].map(x => <Txt key={`t${x}`} x={X(x)} y={18} a="middle" c={BLEU}>{x.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}</Txt>)}
    {s.valeurs.map((x, i) => <circle key={i} cx={X(x)} cy={42 - 9 * s.valeurs.slice(0, i).filter(y => y === x).length} r="4.5" fill={BLEU}/>)}
  </Cadre>;
}

// gabarit d’un filtre passe-bas ou passe-haut du premier ordre, en échelle logarithmique des fréquences
function Gabarit({ s }) {
  const d = Array.from({ length: 201 }, (_, i) => { const u = -2 + (i / 200) * 4, r = 10 ** u, A = s.bas ? 1 / Math.hypot(1, r) : r / Math.hypot(1, r); return `${i ? 'L' : 'M'}${(36 + (i / 200) * 270).toFixed(1)} ${(100 - 80 * A).toFixed(1)}`; }).join('');
  return <Cadre h={128} label="Courbe du facteur d’amplification en fonction de la fréquence.">
    <path d="M36 8V100H312" fill="none" stroke={GRIS} strokeWidth="2"/><Txt x={28} y={24} a="end" c={GRIS}>A</Txt><Txt x={312} y={122} a="end" c={GRIS}>fréquence (échelle log)</Txt>
    <path d={d} fill="none" stroke={BLEU} strokeWidth="2.5"/></Cadre>;
}

// rotor : une graduation par pas (limité à 48 pour rester lisible), et l’angle voulu
function Moteur({ s }) {
  const P = (a, r) => [160 + r * Math.sin(a * Math.PI / 180), 62 - r * Math.cos(a * Math.PI / 180)];
  const [x, y] = P(s.angle, 44), [ax, ay] = P(s.angle, 26);
  return <Cadre h={124} label={`Le rotor tourne de ${s.angle} degrés.`}>
    <circle cx="160" cy="62" r="52" fill="none" stroke={GRIS} strokeWidth="2"/>
    {Array.from({ length: s.N }, (_, i) => { const a = (360 * i) / s.N, [x1, y1] = P(a, 48), [x2, y2] = P(a, 52); return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={GRIS}/>; })}
    <path d="M160 62V18" stroke={ENCRE} strokeWidth="3"/><path d={`M160 62L${x} ${y}`} stroke={ORANGE} strokeWidth="3"/>
    <path d={`M160 36A26 26 0 ${s.angle > 180 ? 1 : 0} 1 ${ax} ${ay}`} fill="none" stroke={ORANGE} strokeWidth="1.5"/><Txt x={224} y={24} c={ORANGE}>{`${s.angle}°`}</Txt></Cadre>;
}

const Aimant = () => <Cadre h={96} label="Un aimant droit et ses lignes de champ, du pôle nord vers le pôle sud à l’extérieur.">
  <rect x="112" y="36" width="48" height="24" fill="#b91c1c"/><rect x="160" y="36" width="48" height="24" fill={BLEU}/><Txt x={136} y={53} a="middle" c="#fff">N</Txt><Txt x={184} y={53} a="middle" c="#fff">S</Txt>
  {['M112 40C92 4 228 4 208 40', 'M112 56C92 92 228 92 208 56'].map((d, i) => <path key={i} d={d} fill="none" stroke={GRIS} strokeWidth="1.5"/>)}
  <path d="M155 9L167 13L155 19ZM155 77L167 83L155 87Z" fill={GRIS}/></Cadre>;

export const DESSINS_SYSTEMES = { chaine: Chaine, points: Points, gabarit: Gabarit, moteur: Moteur, aimant: Aimant };
