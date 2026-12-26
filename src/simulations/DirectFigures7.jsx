/* eslint-disable react-refresh/only-export-components */
// ═══════════════════════════════════════════════════════════════════════════
//  SCHÉMAS DES QUESTIONS EN DIRECT, 7ᵉ série (lot 16 : 2GT, 1G et anciennes exclusions ; règles : voir DirectFigures.jsx).
//  Rôle : faire comprendre la consigne (montrer l'objet ou le montage), jamais donner la réponse.
// ═══════════════════════════════════════════════════════════════════════════
import { MUR, COTE, GRIS, EAU, Texte, Fleche, Cadre } from './figuresCommun';

const BLEU = '#2563eb', VERRE = '#e0f2fe';

// ── Symboles de circuit ──────────────────────────────────────────────────────
const Generateur = ({ x, y, texte }) => <g><rect x={x - 18} y={y - 6} width="36" height="12" fill="#fff" /><line x1={x - 16} y1={y - 5} x2={x + 16} y2={y - 5} stroke={MUR} strokeWidth="3" /><line x1={x - 9} y1={y + 5} x2={x + 9} y2={y + 5} stroke={MUR} strokeWidth="6" />
  <Texte x={x - 24} y={y - 6} anchor="end" taille={13} gras>+</Texte>{texte && <Texte x={x - 24} y={y + 14} anchor="end" taille={13} gras>{texte}</Texte>}</g>;
const Lampe = ({ x, y, nom, dx = 0, dy = -24 }) => <g><circle cx={x} cy={y} r="13" fill="#fef9c3" stroke={MUR} strokeWidth="2.5" /><path d={`M${x - 9},${y - 9} L${x + 9},${y + 9} M${x + 9},${y - 9} L${x - 9},${y + 9}`} stroke={MUR} strokeWidth="2" />{nom && <Texte x={x + dx} y={y + dy} gras taille={13}>{nom}</Texte>}</g>;
const Appareil = ({ x, y, lettre, nom, dx = 0, dy = -24, c = BLEU }) => <g><circle cx={x} cy={y} r="14" fill="#fff" stroke={c} strokeWidth="2.5" /><Texte x={x} y={y + 5} gras taille={14} c={c}>{lettre}</Texte>{nom && <Texte x={x + dx} y={y + dy} gras taille={13} c={c}>{nom}</Texte>}</g>;

// ── Circuit série : trois ampèremètres ───────────────────────────────────────
function CircuitSerieAmperemetres() {
  return (
    <Cadre hauteur={240} titre="Circuit en série, une seule boucle : un générateur, deux lampes L1 et L2 et trois ampèremètres A1, A2 et A3 placés à différents endroits de la boucle. Les intensités qu’ils affichent sont inconnues.">
      <rect x="60" y="50" width="320" height="140" fill="none" stroke={MUR} strokeWidth="2.5" />
      <g transform="rotate(90 60 120)"><Generateur x={60} y={120} /></g><Texte x={30} y={124} anchor="middle" taille={12} c={GRIS}>G</Texte>
      <Appareil x={130} y={50} lettre="A" nom="A₁ : ?" /><Lampe x={220} y={50} nom="L₁" /><Appareil x={310} y={50} lettre="A" nom="A₂ : ?" />
      <Lampe x={380} y={120} nom="L₂" dx={30} dy={5} /><Appareil x={220} y={190} lettre="A" nom="A₃ : ?" dy={36} />
    </Cadre>);
}

// ── Deux lampes en dérivation, tensions inconnues ────────────────────────────
function CircuitDerivationTensions() {
  return (
    <Cadre hauteur={230} titre="Un générateur de 6,0 volts alimente deux lampes L1 et L2 montées en dérivation, chacune dans sa propre branche. Les tensions U1 et U2 aux bornes des lampes sont inconnues.">
      <path d="M60,50 L360,50 M60,190 L360,190 M60,50 L60,190 M250,50 L250,190 M360,50 L360,190" fill="none" stroke={MUR} strokeWidth="2.5" />
      <g transform="rotate(90 60 120)"><Generateur x={60} y={120} /></g><Texte x={52} y={150} anchor="end" gras taille={13}>6,0 V</Texte>
      <Lampe x={250} y={120} /><Lampe x={360} y={120} />
      <Texte x={232} y={124} anchor="end" gras taille={13}>L₁</Texte><Texte x={342} y={124} anchor="end" gras taille={13}>L₂</Texte>
      <Texte x={270} y={160} anchor="start" gras c={COTE} taille={13}>U₁ = ?</Texte><Texte x={380} y={160} anchor="start" gras c={COTE} taille={13}>U₂ = ?</Texte>
    </Cadre>);
}

// ── Voltmètre à brancher (pas encore relié) ──────────────────────────────────
function VoltmetreABrancher() {
  return (
    <Cadre hauteur={230} titre="Un circuit simple : un générateur alimente une lampe. Les bornes de la lampe sont repérées P et Q. À côté, un voltmètre avec ses deux bornes V et COM n’est pas encore branché.">
      <rect x="40" y="50" width="200" height="140" fill="none" stroke={MUR} strokeWidth="2.5" />
      <g transform="rotate(90 40 120)"><Generateur x={40} y={120} /></g>
      <Lampe x={240} y={120} /><circle cx="240" cy="96" r="4" fill={COTE} /><circle cx="240" cy="144" r="4" fill={COTE} />
      <Texte x={252} y={100} anchor="start" gras c={COTE} taille={13}>P</Texte><Texte x={252} y={152} anchor="start" gras c={COTE} taille={13}>Q</Texte>
      <Texte x={140} y={40} c={GRIS} taille={12}>circuit à étudier</Texte>
      <rect x="320" y="80" width="90" height="80" rx="10" fill="#f1f5f9" stroke={BLEU} strokeWidth="2.5" /><Texte x={365} y={112} gras c={BLEU}>V</Texte>
      <circle cx="342" cy="140" r="6" fill={COTE} /><circle cx="388" cy="140" r="6" fill={MUR} />
      <Texte x={342} y={180} taille={12} gras>V</Texte><Texte x={388} y={180} taille={12} gras>COM</Texte>
      <Texte x={365} y={204} c={GRIS} taille={12}>voltmètre (non branché)</Texte>
    </Cadre>);
}

// ── Modèle de l'œil réduit ───────────────────────────────────────────────────
function OeilReduit() {
  return (
    <Cadre hauteur={230} titre="Modèle de l’œil réduit, schéma non à l’échelle : un arbre de 10 mètres de haut, à 50 mètres de l’œil ; le cristallin est une lentille ; la rétine est à 17 millimètres derrière. Un rayon passant par le centre de la lentille relie le haut de l’arbre à la rétine. La taille de l’image est inconnue.">
      <line x1="20" y1="150" x2="430" y2="150" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
      <line x1="50" y1="150" x2="50" y2="60" stroke="#92400e" strokeWidth="6" /><circle cx="50" cy="66" r="24" fill="#86efac" stroke="#15803d" strokeWidth="2" />
      <Texte x={84} y={40} anchor="start" gras taille={13}>arbre : 10 m</Texte>
      <ellipse cx="330" cy="150" rx="9" ry="34" fill={VERRE} stroke={BLEU} strokeWidth="2.5" /><Texte x={330} y={202} gras c={BLEU} taille={12}>cristallin</Texte>
      <line x1="396" y1="100" x2="396" y2="200" stroke="#be123c" strokeWidth="4" /><Texte x={404} y={96} anchor="start" gras c="#be123c" taille={12}>rétine</Texte>
      <line x1="50" y1="56" x2="396" y2="171" stroke="#f59e0b" strokeWidth="2" />
      <line x1="396" y1="150" x2="396" y2="171" stroke={COTE} strokeWidth="5" /><Texte x={404} y={180} anchor="start" gras c={COTE} taille={13}>?</Texte>
      <Fleche x1={52} y1={210} x2={328} y2={210} double l={6} /><Texte x={190} y={226} gras taille={13}>50 m</Texte>
      <Fleche x1={332} y1={124} x2={394} y2={124} double l={5} /><Texte x={362} y={116} gras taille={12}>17 mm</Texte>
      <Texte x={190} y={130} c={GRIS} taille={11}>schéma non à l’échelle</Texte>
    </Cadre>);
}

// ── Ampoule à décanter : deux phases non colorées ────────────────────────────
function AmpouleDecanter() {
  return (
    <Cadre hauteur={260} titre="Ampoule à décanter après agitation et décantation : deux phases liquides superposées, phase 1 en haut et phase 2 en bas, sans couleur indiquée. Les données rappellent les masses volumiques : cyclohexane 0,78 gramme par millilitre, eau 1,00 gramme par millilitre.">
      <path d="M150,30 L150,48 Q100,90 100,140 Q100,200 150,214 L150,236 M170,30 L170,48 Q220,90 220,140 Q220,200 170,214 L170,236" fill="none" stroke={MUR} strokeWidth="3" />
      <path d="M104,118 Q104,95 136,70 L184,70 Q216,95 216,118 Z" fill="#f1f5f9" /><path d="M104,122 L216,122 Q218,196 170,211 L150,211 Q102,196 104,122 Z" fill="#e2e8f0" />
      <line x1="104" y1="120" x2="216" y2="120" stroke={GRIS} strokeWidth="2" />
      <rect x="146" y="220" width="28" height="8" fill={MUR} /><rect x="144" y="20" width="32" height="12" rx="3" fill={MUR} />
      <Texte x={160} y={100} gras taille={13}>phase 1</Texte><Texte x={160} y={168} gras taille={13}>phase 2</Texte>
      <Texte x={250} y={90} anchor="start" taille={13}>cyclohexane :</Texte><Texte x={250} y={108} anchor="start" gras taille={13}>0,78 g·mL⁻¹</Texte>
      <Texte x={250} y={140} anchor="start" taille={13}>eau :</Texte><Texte x={250} y={158} anchor="start" gras taille={13}>1,00 g·mL⁻¹</Texte>
      <g className="hors-doigt"><Texte x={250} y={196} anchor="start" gras c={COTE} taille={13}>diiode : dans</Texte><Texte x={250} y={214} anchor="start" gras c={COTE} taille={13}>quelle phase ?</Texte></g>
    </Cadre>);
}

// ── Les trois types de liaisons d'une représentation de Cram ─────────────────
function CramLegende() {
  const cx = 150, cy = 120, cb = [cx + 70, cy + 26], tb = [cx + 24, cy + 76];
  const tirs = []; for (let k = 1; k <= 7; k++) { const f = k / 7.5, x = cx + (tb[0] - cx) * f, y = cy + (tb[1] - cy) * f, l = 2 + 8 * f; tirs.push(<line key={k} x1={x - l} y1={y + l * 0.32} x2={x + l} y2={y - l * 0.32} stroke={MUR} strokeWidth="2.2" />); }
  return (
    <Cadre hauteur={240} titre="Représentation de Cram d’un atome de carbone lié à quatre groupes. Deux liaisons sont tracées en trait plein, une en coin plein (triangle noir qui s’élargit) et une en pointillés (traits parallèles qui s’élargissent). Les liaisons sont nommées par leur dessin seulement.">
      <line x1={cx} y1={cy} x2={cx} y2={cy - 70} stroke={MUR} strokeWidth="3" /><line x1={cx} y1={cy} x2={cx - 64} y2={cy + 34} stroke={MUR} strokeWidth="3" />
      <polygon points={`${cx},${cy} ${cb[0]},${cb[1] - 9} ${cb[0] - 4},${cb[1] + 10}`} fill={MUR} />{tirs}
      <circle cx={cx} cy={cy} r="13" fill="#fff" /><Texte x={cx} y={cy + 6} gras taille={17}>C</Texte>
      <Texte x={cx + 10} y={cy - 74} anchor="start" c={COTE} gras taille={13}>trait plein</Texte><Texte x={cx - 70} y={cy + 56} c={COTE} gras taille={13}>trait plein</Texte>
      <Texte x={cb[0] + 12} y={cb[1] + 6} anchor="start" c={COTE} gras taille={13}>coin plein</Texte><Texte x={tb[0] + 14} y={tb[1] + 16} anchor="start" c={COTE} gras taille={13}>pointillés</Texte>
    </Cadre>);
}

// ── Plaque de CCM : deux dépôts, taches à trouver ────────────────────────────
function CcmDeuxDepots({ a, b, titre }) {
  return (
    <Cadre hauteur={270} titre={titre}>
      <rect x="130" y="24" width="180" height="226" rx="6" fill="#f8fafc" stroke={MUR} strokeWidth="3" />
      <line x1="130" y1="46" x2="310" y2="46" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" /><Texte x={136} y={64} anchor="start" c={GRIS} taille={12}>front de l’éluant</Texte>
      <line x1="130" y1="222" x2="310" y2="222" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" /><Texte x={318} y={226} anchor="start" c={GRIS} taille={12}>ligne de dépôt</Texte>
      {[[175, a], [265, b]].map(([x, nom]) => <g key={x}><circle cx={x} cy="222" r="5" fill={MUR} /><Texte x={x} y={130} gras c={COTE} taille={22}>?</Texte><Texte x={x} y={266} gras taille={13}>{nom}</Texte></g>)}
      <Texte x={70} y={110} c={GRIS} taille={12}>silice</Texte><Texte x={70} y={126} c={GRIS} taille={12}>(polaire)</Texte>
      <Texte x={375} y={110} c={GRIS} taille={12}>éluant peu</Texte><Texte x={375} y={126} c={GRIS} taille={12}>polaire</Texte>
    </Cadre>);
}
const CcmAlcoolEster = () => <CcmDeuxDepots a="alcool" b="ester" titre="Plaque de chromatographie sur couche mince en silice, polaire, éluée par un éluant peu polaire. Deux dépôts sur la ligne de dépôt : un alcool et son ester. Les positions des taches après élution ne sont pas dessinées : un point d’interrogation au-dessus de chaque dépôt." />;
const CcmPolaire = () => <CcmDeuxDepots a="polaire" b="peu polaire" titre="Plaque de chromatographie sur couche mince en silice, polaire. Deux dépôts sur la ligne de dépôt : une espèce polaire et une espèce peu polaire. Les positions des taches après élution ne sont pas dessinées." />;

// ── Tests de gaz ─────────────────────────────────────────────────────────────
function TestFlamme() {
  return (
    <Cadre hauteur={230} titre="On approche une allumette enflammée de l’ouverture d’un tube à essais qui contient un gaz inconnu ; on entend une petite détonation, un « pop ».">
      <path d="M150,60 L150,190 Q150,212 172,212 Q194,212 194,190 L194,60" fill="#f8fafc" stroke={MUR} strokeWidth="3" /><Texte x={172} y={140} gras c={COTE} taille={14}>gaz ?</Texte>
      <line x1="250" y1="90" x2="320" y2="150" stroke="#a16207" strokeWidth="5" strokeLinecap="round" /><path d="M246,86 Q232,60 244,44 Q252,64 262,58 Q262,80 246,86 Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.5" />
      <Texte x={210} y={40} gras taille={18} c={BLEU}>« pop »</Texte><Texte x={330} y={176} c={GRIS} taille={12}>allumette enflammée</Texte>
    </Cadre>);
}
function TestEauDeChaux() {
  return (
    <Cadre hauteur={240} titre="Un gaz inconnu, produit dans un flacon, est conduit par un tube coudé et barbote dans un tube à essais qui contient de l’eau de chaux. L’eau de chaux se trouble.">
      <path d="M60,90 L60,200 Q60,214 74,214 L136,214 Q150,214 150,200 L150,90" fill="#f8fafc" stroke={MUR} strokeWidth="3" /><Texte x={105} y={170} gras c={COTE} taille={14}>gaz ?</Texte>
      <rect x="90" y="78" width="30" height="14" fill={MUR} />
      <path d="M105,78 L105,40 L300,40 L300,186" fill="none" stroke={MUR} strokeWidth="4" />
      <path d="M270,90 L270,200 Q270,222 300,222 Q330,222 330,200 L330,90" fill="none" stroke={MUR} strokeWidth="3" />
      <path d="M272,130 L328,130 L328,200 Q328,220 300,220 Q272,220 272,200 Z" fill="#e5e7eb" />
      {[[296, 196], [304, 178], [298, 160], [306, 144]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="4" fill="#fff" stroke={GRIS} strokeWidth="1.2" />)}
      <Texte x={342} y={160} anchor="start" gras taille={13}>eau de chaux</Texte><Texte x={342} y={178} anchor="start" c={GRIS} taille={12}>(se trouble)</Texte>
    </Cadre>);
}

// ── Les trois états de la matière et leurs changements ───────────────────────
function EtatsMatiere() {
  const boite = (x, y, nom) => <g><rect x={x - 54} y={y - 20} width="108" height="40" rx="10" fill="#f1f5f9" stroke={MUR} strokeWidth="2.5" /><Texte x={x} y={y + 6} gras>{nom}</Texte></g>;
  const S = [90, 205], L = [350, 205], G = [220, 45];
  // deux flèches opposées entre A et B, décalées de part et d'autre de la droite AB ; « ? » à l'extérieur de chaque flèche
  const paire = (A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy), px = -dy / n, py = dx / n;
    return [1, -1].map(sg => { const o = 11 * sg, [P, Q] = sg > 0 ? [A, B] : [B, A], ex = Q[0] - P[0], ey = Q[1] - P[1];
      return { x1: P[0] + ex * 0.3 + px * o, y1: P[1] + ey * 0.3 + py * o, x2: P[0] + ex * 0.7 + px * o, y2: P[1] + ey * 0.7 + py * o, lx: (A[0] + B[0]) / 2 + px * 30 * sg, ly: (A[1] + B[1]) / 2 + py * 30 * sg + 5 }; }); };
  const fl = [...paire(S, L), ...paire(L, G), ...paire(G, S)];
  return (
    <Cadre hauteur={250} titre="Les trois états de la matière : solide, liquide et gaz. Une flèche relie chaque état à chacun des deux autres, dans les deux sens ; chacune des six flèches porte un point d’interrogation à la place du nom du changement d’état.">
      {fl.map((f, k) => <g key={k}><Fleche x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} c={BLEU} /><Texte x={f.lx} y={f.ly} gras c={COTE} taille={14}>?</Texte></g>)}
      {boite(...S, 'solide')}{boite(...L, 'liquide')}{boite(...G, 'gaz')}
    </Cadre>);
}

// ── Axe du volume versé, pour placer l'équivalence d'un titrage ─────────────
function VolumeVerse() {
  const x = v => 30 + v * 380 / 30;
  return (
    <Cadre hauteur={150} titre="Axe gradué du volume de solution titrante versé, de 0 à 30 millilitres, un trait par millilitre.">
      <Fleche x1={x(0)} y1={80} x2={434} y2={80} c={MUR} />
      {Array.from({ length: 31 }, (_, v) => <line key={v} x1={x(v)} x2={x(v)} y1={v % 5 ? 73 : 66} y2={v % 5 ? 87 : 94} stroke={MUR} strokeWidth={v % 5 ? 1.2 : 2.5} />)}
      {[0, 5, 10, 15, 20, 25, 30].map(v => <Texte key={v} x={x(v)} y={114} gras taille={15}>{v}</Texte>)}
      <Texte x={220} y={140} c={GRIS} taille={14}>volume versé (mL)</Texte>
    </Cadre>);
}

export const DESSINS_7 = {
  'doigt-volume-verse': VolumeVerse,
  'circuit-serie-amperemetres': CircuitSerieAmperemetres, 'circuit-derivation-tensions': CircuitDerivationTensions, 'voltmetre-a-brancher': VoltmetreABrancher,
  'oeil-reduit': OeilReduit, 'ampoule-decanter': AmpouleDecanter, 'cram-legende': CramLegende, 'ccm-alcool-ester': CcmAlcoolEster, 'ccm-polaire': CcmPolaire,
  'test-flamme': TestFlamme, 'test-eau-chaux': TestEauDeChaux, 'etats-matiere': EtatsMatiere,
};
