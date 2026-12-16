/* eslint-disable react-refresh/only-export-components */
// Flèches de la simulation 434 « Rectification et bilan de matière » : trait + pointe dessinée (triangle net),
// sans marqueur SVG. La pointe a la même taille pour toutes les flèches d'une figure (tailles régulières),
// le trait s'arrête à la base de la pointe (rien ne dépasse de la pointe, quelle que soit l'épaisseur du trait).

// Lit un chemin simple « M x y H x V y L x y » (coordonnées absolues) et renvoie la liste des points.
export function points(d) {
  const t = d.match(/[MHVL]|-?\d*\.?\d+/g) || [], p = [];
  let x = 0, y = 0, cmd = 'M';
  for (let i = 0; i < t.length;) {
    if (/[MHVL]/.test(t[i])) { cmd = t[i++]; continue; }
    if (cmd === 'H') x = +t[i++];
    else if (cmd === 'V') y = +t[i++];
    else { x = +t[i++]; y = +t[i++]; }
    p.push([x, y]);
  }
  return p;
}

// d : chemin ; w : épaisseur du trait ; tete : [longueur, demi-largeur] de la pointe.
export function Fleche({ d, couleur, w = 3.4, tete = [11, 6], opacite = 1 }) {
  const p = points(d);
  if (p.length < 2) return null;
  const [xb, yb] = p[p.length - 1], [xa, ya] = p[p.length - 2];
  const L = Math.hypot(xb - xa, yb - ya) || 1, ux = (xb - xa) / L, uy = (yb - ya) / L;
  const [lg, dl] = tete, rec = Math.min(lg, L - 0.5);
  const xc = xb - ux * rec, yc = yb - uy * rec;   // base de la pointe
  const trait = [...p.slice(0, -1), [xc + ux * 0.8, yc + uy * 0.8]].map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(' ');
  const pointe = [[xb, yb], [xc - uy * dl, yc + ux * dl], [xc + uy * dl, yc - ux * dl]].map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(' ');
  return <g opacity={opacite}>
    <polyline points={trait} fill="none" stroke={couleur} strokeWidth={w} strokeLinejoin="round" strokeLinecap="butt"/>
    <polygon points={pointe} fill={couleur} stroke={couleur} strokeWidth="0.6" strokeLinejoin="miter"/>
  </g>;
}
