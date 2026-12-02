// Cartes « À retenir » de la simulation 340 (guidage dans une fibre, ouverture numérique, élargissement temporel) et schémas neutres des exercices.
import { K, svgStyle } from "./schemaOutils";

const NOIR = '#1e293b', ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#be123c';
const cadre = (aria, h, children) => (
  <svg role="img" aria-label={aria} viewBox={`0 0 300 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 320 }}>
    <rect x="4" y="4" width="292" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const Cad = ({ h, titre, children }) => (
  <svg role="img" aria-label={titre} viewBox={`0 0 480 ${h}`} width="100%" style={{ ...svgStyle, maxWidth: 480 }}>
    <rect x="4" y="4" width="472" height={h - 8} rx="14" fill="#f8fafc" stroke={K.clair}/>{children}
  </svg>);
const t = (x, y, s, o = {}) => <text x={x} y={y} textAnchor={o.a || 'middle'} fontSize={o.size || 13} fontWeight={o.gras ? 800 : 400} fill={o.fill || K.txt}>{s}</text>;
const Ind = ({ x, y, n, i, size = 13, fill = K.txt, a = 'middle' }) => <text x={x} y={y} textAnchor={a} fontSize={size} fontWeight="800" fill={fill}>{n}<tspan dy={size * 0.28} fontSize={size * 0.7}>{i}</tspan></text>;
// fibre en coupe : gaine grise, cœur bleu, rayon poly-ligne
const Fibre = ({ x0, x1, cy, hc, hg }) => (<g>
  <rect x={x0} y={cy - hg} width={x1 - x0} height={2 * hg} fill="#e2e8f0" stroke="#94a3b8"/><rect x={x0} y={cy - hc} width={x1 - x0} height={2 * hc} fill="#bae6fd" stroke={BLEU} strokeWidth="1.4"/></g>);

export function SvgGuidageCarte() {
  return cadre('Un rayon qui arrive sur l’interface cœur gaine avec un angle d’incidence supérieur à l’angle limite est totalement réfléchi et reste dans le cœur ; il est guidé.', 210,
    <g>
      <Fibre x0={20} x1={280} cy={92} hc={26} hg={44}/>
      <path d="M20,98 L74,66 L128,118 L182,66 L236,118 L280,92" fill="none" stroke={ORANGE} strokeWidth="2.6" strokeLinejoin="round"/>
      <line x1="128" y1="118" x2="128" y2="150" stroke={K.gris} strokeDasharray="3 3"/><path d="M128,138 A20,20 0 0 0 112,132" fill="none" stroke={ROUGE} strokeWidth="1.6"/><text x="104" y="150" textAnchor="end" fontSize="12" fontWeight="800" fill={ROUGE}>θ</text>
      <Ind x={150} y={86} n="n" i="c" fill={BLEU}/><Ind x={150} y={24} n="n" i="g" fill={K.gris}/>
      {t(150, 176, 'guidé si θ > θ(l)', { size: 13, gras: true })}{t(150, 196, 'θ(l) = arcsin(n(g) / n(c))   avec n(c) > n(g)', { size: 11.5, fill: K.gris })}
    </g>);
}
export function SvgOuvertureCarte() {
  return cadre('À l’entrée de la fibre, seuls les rayons dont l’angle avec l’axe est inférieur à alpha max entrent dans le cône d’acceptance et sont guidés ; l’ouverture numérique vaut la racine de n c au carré moins n g au carré.', 230,
    <g>
      <Fibre x0={130} x1={284} cy={92} hc={26} hg={44}/>
      <path d="M130,92 L36,18 M130,92 L36,166" stroke={VERT} strokeWidth="2.2" strokeDasharray="6 4" fill="none"/><path d="M36,18 L36,166" stroke="none"/>
      <path d="M130,92 L52,92" stroke="#94a3b8" strokeDasharray="3 3"/><path d="M96,92 A34,34 0 0 0 103,66" fill="none" stroke={VERT} strokeWidth="1.8"/>
      {t(80, 84, 'α', { size: 13, gras: true, fill: VERT })}{t(60, 190, 'cône d’acceptance', { size: 12, gras: true, fill: VERT })}
      {t(150, 214, 'O.N. = sin α(max) = √(n(c)² − n(g)²)', { size: 12.5, gras: true })}
    </g>);
}
export function SvgElargissementCarte() {
  return cadre('Les rayons suivent des trajets de longueurs différentes : l’impulsion lumineuse sortante est plus longue que celle qui entre, de la durée delta t proportionnelle à la longueur de la fibre.', 230,
    <g>
      <rect x="20" y="30" width="260" height="30" fill="#bae6fd" stroke={BLEU}/><line x1="24" x2="276" y1="45" y2="45" stroke={ORANGE} strokeWidth="2.4"/><path d="M24,45 L60,30 L96,60 L132,30 L168,60 L204,30 L240,60 L276,45" fill="none" stroke={ROUGE} strokeWidth="1.6"/>
      {t(150, 22, 'trajet axial court, trajet incliné long', { size: 11.5, fill: K.gris })}
      <path d="M40,134 h22 v-30 h24 v30 h14" fill="none" stroke={BLEU} strokeWidth="2.4"/><path d="M180,134 h10 C200,134 200,108 215,106 C232,108 232,134 246,134 h16" fill="none" stroke={ORANGE} strokeWidth="2.4"/>
      {t(75, 154, 'entrée', { size: 12, fill: BLEU, gras: true })}{t(222, 154, 'sortie élargie de Δt', { size: 12, fill: ORANGE, gras: true })}
      {t(150, 186, 'Δt = L n(c) (n(c) − n(g)) / (c n(g))', { size: 12.5, gras: true })}{t(150, 208, 'D(max) ≈ 1 / Δt : plus L est grand, plus D(max) baisse', { size: 11.5, fill: K.gris })}
    </g>);
}

export function FibSchema({ type2: type = 'coupe' }) {
  if (type === 'cone') return (
    <Cad h={200} titre="Une fibre optique vue en coupe, avec le cône d’acceptance à son entrée">
      <g><Fibre x0={200} x1={450} cy={100} hc={22} hg={42}/>
        <path d="M200,100 L110,34 M200,100 L110,166" stroke={VERT} strokeWidth="2.2" strokeDasharray="6 4" fill="none"/><line x1="200" x2="90" y1="100" y2="100" stroke="#94a3b8" strokeDasharray="3 3"/>
        {t(100, 190, 'cône d’acceptance', { size: 12, gras: true, fill: VERT })}<Ind x={440} y={88} n="n" i="c" fill={BLEU} a="end"/><Ind x={440} y={40} n="n" i="g" fill={K.gris} a="end"/></g>
    </Cad>);
  if (type === 'impuls') return (
    <Cad h={190} titre="Deux trains d’impulsions : à l’entrée de la fibre, courtes et séparées ; à la sortie, plus longues et qui se recouvrent en partie">
      <g>
        <path d="M40,60 h40 v-30 h40 v30 h80 v-30 h40 v30 h40 v-30 h40 v30 h60" fill="none" stroke={BLEU} strokeWidth="2.4"/>
        <path d="M40,150 h30 C90,150 90,120 120,120 C150,120 150,150 170,150 h30 C220,150 220,120 250,120 C280,120 280,150 300,150 h20 C340,150 340,120 360,120 C390,120 390,150 410,150 h30" fill="none" stroke={ORANGE} strokeWidth="2.4"/>
        {t(440, 24, 'entrée', { size: 12, a: 'end', fill: BLEU, gras: true })}{t(440, 178, 'sortie', { size: 12, a: 'end', fill: ORANGE, gras: true })}
      </g>
    </Cad>);
  return (
    <Cad h={190} titre="Un rayon lumineux dans une fibre optique à saut d’indice : cœur d’indice n c entouré d’une gaine d’indice plus faible n g">
      <g><Fibre x0={40} x1={440} cy={96} hc={26} hg={50}/>
        <path d="M40,100 L110,66 L180,126 L250,66 L320,126 L390,66 L440,96" fill="none" stroke={ORANGE} strokeWidth="2.6" strokeLinejoin="round"/>
        <Ind x={430} y={30} n="gaine n" i="g" fill={K.gris} a="end"/><Ind x={430} y={176} n="cœur n" i="c" fill={BLEU} a="end"/></g>
    </Cad>);
}
