/* eslint-disable react-refresh/only-export-components */
// Briques communes aux schémas des questions en direct : texte mis en grand, cartes, verrerie.
import { MUR, COTE, GRIS, Texte, Fleche, Cadre } from './figuresCommun';

export const BLEU = '#1d4ed8', EAU = '#cfe6fb', SOL = '#d6d3d1', VERT = '#15803d', JAUNE = '#fde68a';
// deux lignes : la donnée en grand, ce qu'on cherche en dessous
export const ligne = (titre, texte, sous, taille = 26) => function Fig() {
  return <Cadre hauteur={sous ? 120 : 80} titre={titre}><Texte x={220} y={50} taille={taille} gras>{texte}</Texte>{sous && <Texte x={220} y={98} taille={20}>{sous}</Texte>}</Cadre>;
};
// 2 à 4 cartes côte à côte : [ligne 1, ligne 2]
export const cartes = (titre, liste, taille = 17) => function Fig() {
  const n = liste.length, l = (420 - 10 * (n - 1)) / n;
  return <Cadre hauteur={110} titre={titre}>{liste.map(([a, b], i) => <g key={a + i}><rect x={10 + i * (l + 10)} y="12" width={l} height="86" rx="12" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={10 + i * (l + 10) + l / 2} y={b ? 52 : 63} taille={taille} gras>{a}</Texte>{b && <Texte x={10 + i * (l + 10) + l / 2} y={78} taille={15}>{b}</Texte>}</g>)}</Cadre>;
};
// avant → après
export const transfo = (titre, gauche, droite, note) => function Fig() {
  return <Cadre hauteur={note ? 140 : 110} titre={titre}>{[[20, gauche], [260, droite]].map(([x, t]) => <g key={x}><rect x={x} y="15" width="160" height="80" rx="12" fill={EAU} stroke={MUR} strokeWidth="2.5" /><Texte x={x + 80} y={63} taille={19} gras>{t}</Texte></g>)}<Fleche x1={190} y1={55} x2={250} y2={55} e={5} />{note && <Texte x={220} y={128} taille={18}>{note}</Texte>}</Cadre>;
};
// bécher : liquide, cristaux éventuels, légende
export const becher = (titre, legende, { cristaux, chauffe, froid, couleur = '#93c5fd' } = {}) => function Fig() {
  return (
    <Cadre hauteur={190} titre={titre}>
      <rect x="165" y="55" width="110" height="80" fill={couleur} /><path d="M165,20 V135 H275 V20" fill="none" stroke={MUR} strokeWidth="3" />
      {cristaux && [[180, 125], [200, 128], [222, 123], [245, 127], [262, 124]].map(([x, y]) => <rect key={x} x={x - 6} y={y - 5} width="12" height="10" fill="#fff" stroke={MUR} transform={`rotate(25 ${x} ${y})`} />)}
      {chauffe && [190, 220, 250].map(x => <path key={x} d={`M${x},158 C${x - 8},148 ${x + 2},146 ${x},138 C${x + 10},146 ${x + 10},154 ${x},158`} fill="#f97316" />)}
      {chauffe && [195, 245].map(x => <Fleche key={x} x1={x} y1={48} x2={x} y2={15} c={GRIS} />)}
      {froid && <Texte x={360} y={80} taille={20} gras c={BLEU}>on refroidit</Texte>}<Texte x={220} y={182} taille={18} gras>{legende}</Texte>
    </Cadre>);
};
export { MUR, COTE, GRIS, Texte, Fleche, Cadre };
