// Dessins des exercices « stockage » et « observer ». Les rayons à travers les lentilles minces sont calculés (pente′ = pente − y / f′).
/* eslint-disable react-refresh/only-export-components -- table de dessins, lue par AideSchemasChimie */
import { Riche } from './AideTexte';

const GRIS = '#475569', ENCRE = '#0f172a', ORANGE = '#c2410c', VERT = '#15803d', BLEU = '#0b4f94';
const Txt = ({ x, y, a = 'start', c = ENCRE, s = 12, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c}>{typeof children === 'string' ? <Riche t={children} svg/> : children}</text>;
const Cadre = ({ h, label, children }) => <svg viewBox={`0 0 320 ${h}`} className="ae-schema" role="img" aria-label={label}>{children}</svg>;
const rad = d => d * Math.PI / 180;

// un filtre vu de face, son axe incliné de a degrés par rapport à la verticale
const Filtre = ({ x, a, nom }) => <g><circle cx={x} cy="60" r="36" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/><path d={`M${x - 32 * Math.sin(rad(a))} ${60 + 32 * Math.cos(rad(a))}L${x + 32 * Math.sin(rad(a))} ${60 - 32 * Math.cos(rad(a))}`} stroke={BLEU} strokeWidth="4"/><Txt x={x} y={114} a="middle">{nom}</Txt></g>;

const Polariseurs = ({ s }) => <Cadre h={122} label={`Un polariseur et un analyseur dont les axes font un angle de ${s.a} degrés.`}>
  <Filtre x={90} a={0} nom="polariseur"/><Filtre x={230} a={s.a} nom="analyseur"/></Cadre>;

function Pixel({ s, su }) {
  return <Cadre h={130} label="Les couches d’un pixel : source, polariseur, cristal liquide entre deux électrodes, analyseur.">
    {[[60, 'polariseur', 0], [160, s.tension ? 'tension appliquée' : 'tension nulle', null], [260, 'analyseur', s.croises ? 90 : 0]].map(([x, nom, a]) => <g key={x}>
      {a === null ? <g><rect x={x - 26} y="22" width="52" height="66" fill={BLEU} opacity=".14"/><path d={`M${x - 26} 22V88M${x + 26} 22V88`} stroke={ENCRE} strokeWidth="3"/></g>
        : <g><rect x={x - 8} y="18" width="16" height="74" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/>{a === 0 ? <path d={`M${x} 26V84`} stroke={BLEU} strokeWidth="3"/> : [34, 48, 62, 76].map(y => <circle key={y} cx={x} cy={y} r="2.5" fill={BLEU}/>)}</g>}
      <Txt x={x} y={108} a="middle" s={11}>{nom}</Txt></g>)}
    <path d="M8 55H46" stroke={ORANGE} strokeWidth="3"/><path d="M38 49L49 55L38 61Z" fill={ORANGE}/>
    <Txt x={160} y={126} a="middle" c={su('zone') ? VERT : ORANGE}>{su('zone') ? ((s.croises !== s.tension) ? 'zone claire' : 'zone sombre') : 'zone : ?'}</Txt>
  </Cadre>;
}

const Creux = () => <Cadre h={130} label="Coupe d’un disque : un creux de profondeur p entre deux plats, éclairé par le laser à travers le plastique.">
  <path d="M20 20H300V80H200V100H120V80H20Z" fill={BLEU} opacity=".14"/><path d="M20 80H120V100H200V80H300" fill="none" stroke={ENCRE} strokeWidth="3"/>
  <path d="M104 24V80M136 24V100" stroke={ORANGE} strokeWidth="2.5"/><path d="M99 46L104 56L109 46ZM131 46L136 56L141 46Z" fill={ORANGE}/>
  <path d="M214 80V100" stroke={GRIS} strokeWidth="1.5"/><Txt x={220} y={96}>p</Txt><Txt x={28} y={36}>plastique</Txt><Txt x={28} y={96}>plat</Txt><Txt x={160} y={118} a="middle">creux</Txt></Cadre>;

// disques à l’échelle : 40 unités pour 1 µm
const Tache = ({ s }) => <Cadre h={130} label="La tache, comparée à une échelle d’un micromètre.">
  <circle cx="160" cy="54" r={s.d * 20} fill={ORANGE} opacity=".55"/><path d="M140 112H180M140 107V117M180 107V117" stroke={ENCRE} strokeWidth="2"/><Txt x={188} y={116}>1 µm</Txt></Cadre>;

// deux points séparés de la distance limite d, avec une barre d’un micromètre à la même échelle
function Limite({ s }) {
  const k = Math.min(100, 220 / Math.max(1, s.d));
  return <Cadre h={96} label="Deux points séparés de la distance limite, comparée à un micromètre.">
    <circle cx={160 - s.d * k / 2} cy="34" r="3" fill={ORANGE}/><circle cx={160 + s.d * k / 2} cy="34" r="3" fill={ORANGE}/><Txt x={160} y={18} a="middle">d</Txt>
    <path d={`M${160 - k / 2} 68H${160 + k / 2}M${160 - k / 2} 63V73M${160 + k / 2} 63V73`} stroke={ENCRE} strokeWidth="2"/><Txt x={160} y={90} a="middle">1 µm</Txt></Cadre>;
}

function Reseau({ s }) {
  const D = 100, x = D * Math.tan(rad(s.t)), k = Math.min(1, 140 / x), H = D * k;
  return <Cadre h={150} label="Le laser arrive sur le disque et la tache d’ordre 1 s’écarte de l’angle thêta de la tache centrale.">
    <path d="M20 16H300" stroke={GRIS} strokeWidth="3"/><path d={`M110 ${16 + H}H210`} stroke={ENCRE} strokeWidth="5"/><Txt x={214} y={20 + H}>disque</Txt>
    <path d={`M160 ${16 + H}V16`} stroke={ORANGE} strokeWidth="2.5"/><path d={`M160 ${16 + H}L${160 + x * k} 16`} stroke={ORANGE} strokeWidth="2.5"/>
    <circle cx="160" cy="16" r="5" fill={ORANGE}/><circle cx={160 + x * k} cy="16" r="5" fill={ORANGE}/>
    <Txt x={166} y={16 + H * 0.45}>θ</Txt><Txt x={24} y={34} c={GRIS}>écran</Txt></Cadre>;
}

const Echo = () => <Cadre h={110} label="La sonde émet une onde qui se réfléchit sur une paroi située à la profondeur d.">
  <rect x="24" y="30" width="30" height="46" rx="6" fill="#e2e8f0" stroke={GRIS} strokeWidth="2"/><rect x="54" y="14" width="220" height="78" fill={BLEU} opacity=".1"/><path d="M250 18V88" stroke={ENCRE} strokeWidth="5"/>
  <path d="M60 42H244" stroke={ORANGE} strokeWidth="2.5"/><path d="M236 36L247 42L236 48Z" fill={ORANGE}/><path d="M244 64H60" stroke={VERT} strokeWidth="2.5"/><path d="M68 58L57 64L68 70Z" fill={VERT}/>
  <Txt x={39} y={92} a="middle">sonde</Txt><Txt x={250} y={106} a="middle">paroi</Txt><Txt x={150} y={106} a="middle">d</Txt></Cadre>;

const Angle = () => <Cadre h={100} label="L’œil voit l’objet de taille h, à la distance D, sous l’angle alpha. Schéma non à l’échelle.">
  <circle cx="34" cy="50" r="12" fill="none" stroke={ENCRE} strokeWidth="2.5"/><path d="M44 50L280 20M44 50L280 80" stroke={ORANGE} strokeWidth="2"/><path d="M280 20V80" stroke={BLEU} strokeWidth="4"/>
  <Txt x={92} y={54}>α</Txt><Txt x={290} y={54}>h</Txt><Txt x={160} y={90} a="middle">D</Txt><Txt x={24} y={94} c={GRIS} s={10}>pas à l’échelle</Txt></Cadre>;

// suit un rayon parti de (x0, y0) avec la pente p à travers des lentilles minces [abscisse, focale] ; y compté vers le haut depuis l’axe
function rayon(x0, y0, p, lentilles, xfin) {
  let x = x0, y = y0; const pts = [[x, y]];
  for (const [xl, f] of lentilles) { y += p * (xl - x); x = xl; pts.push([x, y]); p -= y / f; }
  pts.push([xfin, y + p * (xfin - x)]); return pts;
}
const AXE = 70, trace = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${(AXE - y).toFixed(1)}`).join('');
const Lentille = ({ x, h, nom }) => <g><path stroke={BLEU} strokeWidth="2.5" fill="none" d={`M${x} ${AXE - h}V${AXE + h}M${x - 5} ${AXE - h + 7}L${x} ${AXE - h}L${x + 5} ${AXE - h + 7}M${x - 5} ${AXE + h - 7}L${x} ${AXE + h}L${x + 5} ${AXE + h - 7}`}/><Txt x={x} y={AXE + h + 16} a="middle" c={GRIS}>{nom}</Txt></g>;
const AxeOptique = () => <path d={`M8 ${AXE}H312`} stroke={GRIS} strokeDasharray="6 4"/>;
const Objet = ({ x, y, nom }) => <g><path d={`M${x} ${AXE}V${AXE - y}`} stroke={VERT} strokeWidth="3.5"/><Txt x={x} y={y > 0 ? AXE - y - 6 : AXE - y + 14} a="middle" c={VERT}>{nom}</Txt></g>;

function Loupe() {
  const f = 70, x = 160, h = 26, l = [[x, f]];
  return <Cadre h={140} label="Loupe : l’objet est dans le plan focal objet, les rayons qui en sortent sont parallèles.">
    <AxeOptique/><Lentille x={x} h={52} nom="loupe"/>
    {[0, -h / f].map(p => <path key={p} d={trace(rayon(x - f, h, p, l, 312))} fill="none" stroke={ORANGE} strokeWidth="2"/>)}
    <Objet x={x - f} y={h} nom="B"/><circle cx={x - f} cy={AXE} r="3.5" fill={ENCRE}/><Txt x={x - f} y={AXE + 16} a="middle">F</Txt></Cadre>;
}

function Microscope() {
  // f₁′ = 30, objet à 40 de l’objectif : image à 120, renversée et 3 fois plus grande, dans le plan focal de l’oculaire (f₂′ = 45)
  const o1 = 60, o2 = o1 + 120 + 45, l = [[o1, 30], [o2, 45]], h = 10;
  return <Cadre h={140} label="Microscope : l’objectif donne une image intermédiaire renversée et agrandie, que l’oculaire renvoie à l’infini. Schéma non à l’échelle.">
    <AxeOptique/><Lentille x={o1} h={40} nom="objectif"/><Lentille x={o2} h={50} nom="oculaire"/>
    {[0, -h / 40].map(p => <path key={p} d={trace(rayon(o1 - 40, h, p, l, 312))} fill="none" stroke={ORANGE} strokeWidth="2"/>)}
    <Objet x={o1 - 40} y={h} nom="B"/><Objet x={o1 + 120} y={-3 * h} nom="B₁"/></Cadre>;
}

function Lunette({ s }) {
  // distances focales à l’échelle quand l’oculaire reste lisible (au moins 24 unités)
  const f2 = Math.max(24, 190 * s.f2 / s.f1), f1 = 190, o1 = 50, o2 = o1 + f1 + f2, a = 0.14, l = [[o1, f1], [o2, f2]];
  return <Cadre h={140} label="Lunette afocale : un faisceau parallèle venu d’une étoile converge dans le plan focal commun et ressort parallèle, plus incliné.">
    <AxeOptique/><Lentille x={o1} h={42} nom="objectif"/><Lentille x={o2} h={52} nom="oculaire"/>
    <path d={`M${o1 + f1} 14V126`} stroke={GRIS} strokeDasharray="3 4"/>
    {[-16, 0, 16].map(y => <path key={y} d={trace(rayon(8, y + a * (o1 - 8), -a, l, 312))} fill="none" stroke={ORANGE} strokeWidth="1.8"/>)}
    <Txt x={o1 + f1 - 4} y={14} a="end" c={GRIS} s={11}>F₁′ = F₂</Txt></Cadre>;
}

export const DESSINS_ONDES = { polariseurs: Polariseurs, pixel: Pixel, creux: Creux, tache: Tache, limite: Limite, reseau: Reseau, echo: Echo, angle: Angle, loupe: Loupe, microscope: Microscope, lunette: Lunette };
