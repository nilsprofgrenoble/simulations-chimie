// Les dessins de l'encart « Avant de commencer » : la scène de la première situation de chaque série, sans la réponse.
import { ACCROCHES } from './accrochesSelon';
const BLEU = '#0b4f94', VERT = '#15803d', ORANGE = '#d97706', ENCRE = '#334155', EAU = '#dbeafe';
const trait = { fill: 'none', stroke: ENCRE, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' };
const T = ({ x, y, c = ENCRE, t = 15, children }) => <text x={x} y={y} textAnchor="middle" fill={c} fontSize={t} fontWeight="800">{children}</text>;
const Question = ({ x, y, r = 17 }) => <g><circle cx={x} cy={y} r={r} fill={ORANGE}/><T x={x} y={y + r * 0.4} c="#fff" t={r * 1.25}>?</T></g>;
const Becher = ({ x, c }) => <g><path d={`M${x} 50 H${x + 70} V92 q0 6 -6 6 H${x + 6} q-6 0 -6 -6 Z`} fill={c}/><path d={`M${x - 4} 24 q4 2 4 6 V92 q0 6 6 6 H${x + 64} q6 0 6 -6 V30 q0 -4 4 -6`} {...trait}/></g>;
const Sonde = ({ x }) => <g><rect x={x - 6} y="12" width="12" height="22" rx="3" fill={ENCRE}/><path d={`M${x} 34 V76`} {...trait} strokeWidth="5"/></g>;
const Molecule = ({ x, y, c, r = 9 }) => <g><circle cx={x - r * 0.7} cy={y} r={r} fill={c} stroke={ENCRE} strokeWidth="2"/><circle cx={x + r * 0.7} cy={y} r={r} fill={c} stroke={ENCRE} strokeWidth="2"/></g>;

const SCENES = {
  acides: <><Becher x={52} c={EAU}/><Becher x={198} c={EAU}/><Sonde x={87}/><Sonde x={233}/><T x={87} y={118}>acide fort</T><T x={233} y={118}>acide faible</T><Question x={160} y={52}/></>,
  force: <><path d="M20 92 H300" {...trait}/><ellipse cx="92" cy="80" rx="34" ry="11" fill={BLEU} stroke={ENCRE} strokeWidth="3"/>
    <ellipse cx="190" cy="80" rx="34" ry="11" fill="none" stroke={ENCRE} strokeWidth="2.5" strokeDasharray="4 6"/>
    <path d="M134 52 H176 m-10 -8 l10 8 -10 8" {...trait} stroke={VERT}/><T x={155} y={34} c={VERT}>il glisse</T><Question x={92} y={36}/><T x={160} y={118}>sans frottement</T></>,
  courant: <><path d="M60 40 H138 M182 40 H260 V100 H176 M144 100 H60 V40" {...trait}/>
    <circle cx="160" cy="40" r="22" fill="#fde68a" stroke={ENCRE} strokeWidth="3"/><path d="M145 25 l30 30 m0 -30 l-30 30" {...trait}/><path d="M160 6 v-2 M128 14 l-5 -5 M192 14 l5 -5" {...trait} stroke={ORANGE}/>
    <path d="M148 86 V114 M172 92 V108" {...trait}/><path d="M86 40 l16 0 m-7 -7 l7 7 -7 7" {...trait} stroke={BLEU}/><Question x={232} y={40} r={15}/></>,
  limitant: <>{[[34, 34], [78, 34], [34, 72], [78, 72]].map(([x, y]) => <Molecule key={`${x}-${y}`} x={x} y={y} c="#f8fafc"/>)}
    {[[128, 30], [128, 56], [128, 82]].map(([x, y]) => <Molecule key={y} x={x} y={y} c="#f87171" r={11}/>)}
    <T x={56} y={114}>4 mol H₂</T><T x={130} y={114}>3 mol O₂</T><path d="M166 56 H216 m-11 -9 l11 9 -11 9" {...trait}/><Question x={264} y={56} r={25}/></>,
  equilibre: <><Becher x={38} c={EAU}/><Becher x={212} c="#ede9fe"/>{[[58, 68], [82, 84], [90, 64]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill={BLEU}/>)}{[[62, 86], [76, 62], [94, 84]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill={ORANGE}/>)}
    <path d="M128 50 H190 m-10 -8 l10 8" {...trait}/><path d="M192 66 H130 m10 8 l-10 -8" {...trait}/><Question x={247} y={70}/><T x={73} y={118}>au départ</T><T x={247} y={118}>à la fin</T></>,
};
export const SceneSelon = ({ serie }) => <svg className="sans-zoom" aria-hidden="true" viewBox="0 0 320 126" width="100%" style={{ maxWidth: 340, display: 'block', margin: '0 auto' }}>{SCENES[serie]}</svg>;
