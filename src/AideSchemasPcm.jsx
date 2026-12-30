/* eslint-disable react-refresh/only-export-components -- table de dessins, lue par AideSchemasChimie */
// Dessins des exercices de PCM (TSTL).
import { Riche } from './AideTexte';

const GRIS = '#475569', ENCRE = '#0f172a', ORANGE = '#c2410c', BLEU = '#0b4f94';
const Txt = ({ x, y, a = 'middle', c = ENCRE, s = 13, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c}>{[].concat(children).every(c => typeof c !== 'object') ? <Riche t={[].concat(children).join('')} svg/> : children}</text>;
const Cadre = ({ h, label, children }) => <svg viewBox={`0 0 320 ${h}`} className="ae-schema" role="img" aria-label={label}>{children}</svg>;

// tableau de données : colonnes (titres) et rangées
function Tableau({ s }) {
  const n = s.colonnes.length, l = 308 / n, h = 24;
  return <Cadre h={(s.rangees.length + 1) * h + 8} label={[s.colonnes, ...s.rangees].map(r => r.join(', ')).join(' ; ').replace(/_/g, ' ')}>
    <rect x="6" y="4" width="308" height={h} fill="#e2e8f0"/>
    {[s.colonnes, ...s.rangees].map((r, i) => r.map((v, j) => <g key={`${i}-${j}`}>
      <rect x={6 + j * l} y={4 + i * h} width={l} height={h} fill="none" stroke={GRIS} strokeWidth="1"/>
      <Txt x={6 + j * l + l / 2} y={21 + i * h} s={String(v).length * 7.5 > l ? 10.5 : 13}>{String(v)}</Txt></g>))}
  </Cadre>;
}

// carbone central vu selon l’axe de la liaison vers le 4e groupe, placé à l’arrière ; groupes en haut, en bas à gauche, en bas à droite
function Centre({ s }) {
  const P = [[160, 22], [74, 130], [246, 130]];
  return <Cadre h={150} label={`Un carbone lié à ${s.groupes.join(', ')} ; ${s.arriere} est à l’arrière.`}>
    <path d="M160 82V34M160 82L90 122M160 82L230 122" stroke={GRIS} strokeWidth="3.5"/>
    <circle cx="160" cy="82" r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><Txt x={160} y={87}>C</Txt>
    {s.groupes.map((g, i) => <Txt key={i} x={P[i][0]} y={P[i][1] + 6} s={15}>{g}</Txt>)}
    <Txt x={312} y={18} a="end" c={GRIS} s={11.5}>{`à l’arrière : ${s.arriere}`}</Txt>
  </Cadre>;
}

// représentation de Cram : deux liaisons dans le plan, un coin plein (vers l’avant), un coin hachuré (vers l’arrière)
function Cram({ s }) {
  return <Cadre h={170} label={`Représentation de Cram : ${s.plan.join(' et ')} dans le plan, ${s.avant} devant, ${s.arriere} derrière.`}>
    <path d="M150 80V30M150 80L98 116" stroke={ENCRE} strokeWidth="3"/>
    <polygon points="150,80 196,132 210,121" fill={ENCRE}/>
    {[1, 2, 3, 4, 5, 6].map(i => { const x = 150 + i * 9.5, y = 80 - i * 3.2, d = i * 1.3; return <path key={i} d={`M${x - d * 0.32} ${y - d * 0.95}L${x + d * 0.32} ${y + d * 0.95}`} stroke={ENCRE} strokeWidth="2.2"/>; })}
    <circle cx="150" cy="80" r="12" fill="#fff" stroke={ENCRE} strokeWidth="2"/><Txt x={150} y={85}>C</Txt>
    <Txt x={150} y={22} s={15}>{s.plan[0]}</Txt><Txt x={86} y={134} s={15}>{s.plan[1]}</Txt><Txt x={214} y={148} s={15}>{s.avant}</Txt><Txt x={224} y={60} a="start" s={15}>{s.arriere}</Txt>
  </Cadre>;
}

// alcène : double liaison horizontale et quatre groupes
function Alcene({ s }) {
  return <Cadre h={130} label={`Double liaison entre deux carbones ; à gauche ${s.gauche.join(' en haut et ')} en bas, à droite ${s.droite.join(' en haut et ')} en bas.`}>
    <path d="M132 60H188M132 70H188M120 58L88 34M120 72L88 96M200 58L232 34M200 72L232 96" stroke={GRIS} strokeWidth="3"/>
    <Txt x={120} y={70} s={15}>C</Txt><Txt x={200} y={70} s={15}>C</Txt>
    <Txt x={84} y={30} a="end" s={15}>{s.gauche[0]}</Txt><Txt x={84} y={110} a="end" s={15}>{s.gauche[1]}</Txt>
    <Txt x={236} y={30} a="start" s={15}>{s.droite[0]}</Txt><Txt x={236} y={110} a="start" s={15}>{s.droite[1]}</Txt>
  </Cadre>;
}

// formule semi-développée sur une ligne
const Formule = ({ s }) => <Cadre h={s.sous ? 66 : 46} label={`${s.nom} : ${s.f}`}>
  <Txt x={160} y={28} s={s.f.length > 30 ? 14 : 17}>{s.f}</Txt>{s.sous && <Txt x={160} y={54} c={BLEU}>{s.sous}</Txt>}
</Cadre>;

// pile : deux demi-piles, pont salin, voltmètre
function Pile({ s }) {
  return <Cadre h={176} label={`Pile ${s.a} et ${s.b}. Le voltmètre, borne V sur ${s.a} et borne COM sur ${s.b}, affiche ${s.u}.`}>
    {[40, 200].map(x => <g key={x}><path d={`M${x} 82V150Q${x} 158 ${x + 8} 158H${x + 72}Q${x + 80} 158 ${x + 80} 150V82`} fill="none" stroke={GRIS} strokeWidth="2.5"/><rect x={x + 2} y="100" width="76" height="56" fill="#bfdbfe"/></g>)}
    <rect x="56" y="70" width="14" height="70" fill="#94a3b8"/><rect x="250" y="70" width="14" height="70" fill="#b45309"/>
    <path d="M100 130V92Q100 84 108 84H212Q220 84 220 92V130" fill="none" stroke="#a78bfa" strokeWidth="11" opacity="0.8"/>
    <path d="M63 70V30H126M194 30H257V70" fill="none" stroke={ENCRE} strokeWidth="2"/>
    <rect x="126" y="14" width="68" height="32" rx="5" fill="#f1f5f9" stroke={ENCRE} strokeWidth="1.5"/><Txt x={160} y={35} c={ORANGE}>{s.u}</Txt>
    <Txt x={118} y={24} a="end" s={11}>V</Txt><Txt x={202} y={24} a="start" s={11}>COM</Txt>
    <Txt x={80} y={172}>{s.a}</Txt><Txt x={240} y={172}>{s.b}</Txt><Txt x={160} y={104} s={11} c={GRIS}>pont salin</Txt>
  </Cadre>;
}

// courbe calculée y = f(x), axes gradués aux extrémités. points = [[x, y]] ; marques = [[x, y, texte]] ; droite = [[x1, y1], [x2, y2]]
function Graphe({ s }) {
  const xs = s.points.map(p => p[0]), ys = s.points.map(p => p[1]), x0 = Math.min(0, ...xs), x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(...ys) * 1.12 || 1;
  const X = x => 46 + ((x - x0) / (x1 - x0)) * 250, Y = y => 126 - ((y - y0) / (y1 - y0)) * 108;
  const d = l => l.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
  const n = v => v.toLocaleString('fr-FR', { maximumSignificantDigits: 3 });
  return <Cadre h={164} label={`Courbe de ${s.ordonnee} en fonction de ${s.abscisse}.`.replace(/_/g, ' ')}>
    <path d={`M46 10V126H310`} fill="none" stroke={GRIS} strokeWidth="2"/>
    <path d={d(s.points)} fill="none" stroke={BLEU} strokeWidth="2.5"/>
    {s.droite && <path d={d(s.droite)} stroke={ORANGE} strokeWidth="2" strokeDasharray="6 4"/>}
    {(s.marques || []).map(([x, y, t]) => <g key={t}><path d={`M46 ${Y(y)}H${X(x)}V126`} fill="none" stroke={GRIS} strokeDasharray="3 4"/><circle cx={X(x)} cy={Y(y)} r="4.5" fill={ORANGE}/><Txt x={X(x) > 220 ? X(x) - 8 : X(x) + 8} y={X(x) > 220 ? Y(y) - 8 : Y(y) - 6} a={X(x) > 220 ? 'end' : 'start'} s={11.5}>{t}</Txt></g>)}
    <Txt x={52} y={14} a="start" s={11.5} c={GRIS}>{s.ordonnee}</Txt><Txt x={40} y={130} a="end" s={11}>0</Txt>
    <Txt x={296} y={141} s={11}>{n(x1)}</Txt><Txt x={312} y={158} a="end" s={11.5} c={GRIS}>{s.abscisse}</Txt>
  </Cadre>;
}

// deux armatures planes : + à gauche, − à droite
function Armatures({ s }) {
  return <Cadre h={136} label={`Deux armatures séparées de ${s.d}, sous la tension ${s.u}.`}>
    <rect x="60" y="12" width="12" height="92" fill="#fecaca" stroke={GRIS}/><rect x="248" y="12" width="12" height="92" fill="#bfdbfe" stroke={GRIS}/>
    {[34, 52, 70, 88].map(y => <Txt key={y} x={48} y={y}>+</Txt>)}{[34, 52, 70, 88].map(y => <Txt key={y} x={274} y={y}>−</Txt>)}
    <circle cx="160" cy="58" r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><Txt x={160} y={63}>{s.q}</Txt>
    <Txt x={160} y={24} s={11.5} c={GRIS}>{`U = ${s.u}`}</Txt><Txt x={160} y={128} s={11.5} c={GRIS}>{`d = ${s.d}`}</Txt>
  </Cadre>;
}

export const DESSINS_PCM = { graphe: Graphe, armatures: Armatures, tableau: Tableau, centre: Centre, cram: Cram, alcene: Alcene, formule: Formule, pile: Pile };
