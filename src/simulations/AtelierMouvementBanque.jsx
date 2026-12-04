/* eslint-disable react-refresh/only-export-components -- fichier de données : les composants de dessin ne servent qu’ici */
// ====================================================
//  « RECONNAÎTRE UN MOUVEMENT SUR UN SCHÉMA » (seconde, chapitre « Décrire un mouvement »)
//  Chaque exercice montre une chronophotographie (positions d'un objet à intervalles de temps égaux)
//  ou des trajectoires dessinées, et demande de choisir la bonne description.
//  Couleurs sobres (gris, orange, vert foncé) ; les points sont numérotés : aucune information portée par la couleur seule.
// ====================================================
const V = (t, e) => [t, true, e];
const F = (t, e) => [t, false, e];

const GRIS = '#475569', CLAIR = '#cbd5e1', ORANGE = '#b45a1f', VERT = '#166534';

// Un schéma : cadre + légende. enfants = éléments SVG.
function Cadre({ w = 360, h = 150, titre, sol = true, children }) {
  return (
    <figure style={{ margin: '10px 0 0', display: 'block', width: '100%', maxWidth: 480 }}>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={titre} style={{ width: '100%', background: '#f8fafc', border: `1px solid ${CLAIR}`, borderRadius: 8 }}>
        {sol && <line x1="8" y1={h - 14} x2={w - 8} y2={h - 14} stroke={CLAIR} strokeWidth="2"/>}
        {children}
      </svg>
      {titre && <figcaption style={{ fontSize: 12.5, color: GRIS, marginTop: 3 }}>{titre}</figcaption>}
    </figure>);
}
// Points numérotés (t = 0, 1, 2… à intervalles égaux)
function Points({ pts, premier = 0, couleur = GRIS }) {
  return <g>{pts.map(([x, y], i) => (
    <g key={i}><circle cx={x} cy={y} r="6" fill={couleur}/><text x={x} y={y - 11} fontSize="15" fontWeight="600" textAnchor="middle" fill={GRIS}>{premier + i}</text></g>))}</g>;
}
const cumul = (x0, ecarts) => ecarts.reduce((a, e) => [...a, a[a.length - 1] + e], [x0]);
const ligne = (ecarts, y = 70, x0 = 20) => cumul(x0, ecarts).map(x => [x, y]);
const LegT = h => <text x="352" y={h - 3} fontSize="14" textAnchor="end" fill={GRIS}>numéro = durée écoulée en secondes</text>;

const dRal = ligne([62, 54, 46, 38, 30, 22, 14], 80, 20);
const cercle = Array.from({ length: 8 }, (_, i) => [180 + 58 * Math.cos(-Math.PI / 2 + i * Math.PI / 4), 88 + 58 * Math.sin(-Math.PI / 2 + i * Math.PI / 4)]);
const lancer = Array.from({ length: 8 }, (_, i) => [30 + 42 * i, 125 - 6 * i * (7 - i) * 0.9 - 0]);

const courbe = [[35, 115], [95, 92], [160, 76], [228, 74], [292, 88], [335, 112]];
const cercle12 = Array.from({ length: 12 }, (_, i) => [180 + 58 * Math.cos(-Math.PI / 2 + i * Math.PI / 6), 88 + 58 * Math.sin(-Math.PI / 2 + i * Math.PI / 6)]);
const LegN = h => <text x="352" y={h - 3} fontSize="14" textAnchor="end" fill={GRIS}>numéro = numéro de la photo</text>;
// Deux objets A et B sur une droite : mêmes intervalles de temps, points plus ou moins espacés
const DeuxLignes = ({ ecartA, ecartB }) => (
  <Cadre h={150} titre="Deux chronophotographies, même durée entre deux photos" sol={false}>
    {LegN(150)}
    {[['A', 50, ecartA], ['B', 105, ecartB]].map(([nom, y, e]) => (
      <g key={nom}><text x="6" y={y + 6} fontSize="18" fontWeight="700" fill={GRIS}>{nom}</text><Points pts={Array.from({ length: 7 }, (_, i) => [40 + e * i, y])}/></g>))}
  </Cadre>);

const Chrono = ({ pts, titre, h = 150 }) => <Cadre h={h} titre={titre}>{LegT(h)}<Points pts={pts}/></Cadre>;


export const MOUVEMENTS = [
  { id: 'chrono-ralenti', domaine: 'Mouvement et vitesse', titre: 'Chronophotographie n° 3',
    enonce: 'Une bille roule sur le sol et finit par s’arrêter. Une caméra la photographie toutes les secondes. Voici ses positions successives dans le référentiel du sol.',
    figure: <Chrono pts={dRal} titre="Positions toutes les secondes (référentiel du sol)"/>,
    q: 'Quel est le mouvement de la bille ?', options: [
      V('rectiligne ralenti', 'Les points sont alignés, et l’écart entre deux points diminue : en 1 s la bille parcourt de moins en moins de distance, elle ralentit.'),
      F('rectiligne accéléré', 'Pour un mouvement accéléré, les écarts augmenteraient au fil des numéros. Ici ils diminuent.'),
      F('rectiligne uniforme', 'Pour un mouvement uniforme, tous les écarts seraient égaux. Ici ils diminuent.'),
      F('rectiligne d’abord uniforme, puis ralenti', 'Les écarts diminuent dès les premières secondes (de plus en plus petits sur toute la série) : il n’y a pas de phase à vitesse constante.'),
    ] },
  { id: 'chrono-cercle', domaine: 'Mouvement et vitesse', titre: 'Chronophotographie n° 4',
    enonce: 'Une voiture de manège est photographiée toutes les secondes, vue de dessus, dans le référentiel du sol. Les points sont régulièrement espacés sur la figure.',
    figure: <Cadre h={170} titre="Positions toutes les secondes, vues de dessus (référentiel du sol)" sol={false}>{LegT(170)}<Points pts={cercle}/></Cadre>,
    q: 'Quel est le mouvement de la voiture ?', options: [
      V('circulaire uniforme', 'Les points sont sur un cercle (trajectoire circulaire) et régulièrement espacés : la distance parcourue en 1 s est toujours la même, la vitesse est constante.'),
      F('rectiligne uniforme', 'Les points ne sont pas alignés : ils forment un cercle.'),
      F('circulaire accéléré', 'Les points sont régulièrement espacés : la vitesse ne change pas, le mouvement est uniforme.'),
      F('rectiligne accéléré', 'Les points ne sont pas alignés et leur écart ne change pas.'),
    ] },
  { id: 'chrono-lancer', domaine: 'Mouvement et vitesse', titre: 'Chronophotographie n° 5',
    enonce: 'Une balle est lancée en l’air. On la photographie à intervalles de temps égaux. Voici ses positions dans le référentiel du sol.',
    figure: <Chrono pts={lancer} titre="Positions à intervalles de temps égaux (référentiel du sol)"/>,
    q: 'Quelle est la trajectoire de la balle ?', options: [
      V('une courbe, ni une droite ni un cercle', 'Les points ne sont pas alignés et ne forment pas un cercle : la trajectoire est une courbe. On dit que le mouvement est curviligne.'),
      F('une droite : la balle monte puis descend', 'Les points ne sont pas alignés : ils montent puis redescendent, ce qui dessine une courbe.'),
      F('un cercle : la balle revient à son niveau', 'La balle ne revient pas à son point de départ en tournant autour d’un centre : sa trajectoire est une courbe ouverte.'),
      F('un point : la position ne change pas', 'La balle se déplace : sa position change.'),
    ] },
  { id: 'mvt-vecteur-deplacement', domaine: 'Mouvement et vitesse', titre: 'Chronophotographie : le vecteur déplacement',
    enonce: 'Une balle roule sur le sol. On la photographie à intervalles de temps égaux. Les positions successives, vues de dessus, sont numérotées dans l’ordre : le point 2 est noté M₂, le point 3 est noté M₃.',
    figure: <Cadre h={150} titre="Positions successives de la balle (référentiel du sol)" sol={false}>{LegN(150)}<Points pts={courbe}/></Cadre>,
    q: 'Le vecteur déplacement M₂M₃ est la flèche…', options: [
      V('qui part du point 2 et arrive au point 3', 'Le vecteur M₂M₃ a pour origine la position de départ (point 2) et pour extrémité la position d’arrivée (point 3) : il montre de combien, et dans quelle direction, la balle s’est déplacée entre ces deux photos.'),
      F('qui part du point 3 et arrive au point 2', 'Ce serait le vecteur M₃M₂, de sens opposé. L’origine d’un vecteur déplacement est la position de départ.'),
      F('qui part du point 0 et arrive au point 3', 'Cette flèche représente le déplacement total entre les photos 0 et 3, pas celui entre les photos 2 et 3.'),
      F('qui part du point 2 et est perpendiculaire à la trajectoire', 'Le vecteur déplacement relie deux positions : il n’est pas perpendiculaire à la trajectoire, il suit la direction du déplacement.'),
    ] },
  { id: 'mvt-vecteur-vitesse-sens', domaine: 'Mouvement et vitesse', titre: 'Chronophotographie : le sens du vecteur vitesse',
    enonce: 'Une voiture de manège tourne, vue de dessus dans le référentiel du sol. On la photographie à intervalles de temps égaux ; les positions sont numérotées dans l’ordre. On approche le vecteur vitesse au point 2 par le vecteur déplacement M₂M₃ (divisé par la durée entre deux photos).',
    figure: <Cadre h={170} titre="Positions successives de la voiture (référentiel du sol)" sol={false}>{LegN(170)}<Points pts={cercle12}/></Cadre>,
    q: 'Le vecteur vitesse au point 2 est…', options: [
      V('dirigé comme M₂M₃, à peu près tangent au cercle', 'Le vecteur vitesse a la direction et le sens du déplacement entre deux photos voisines : il est tangent à la trajectoire et pointe dans le sens du mouvement.'),
      F('dirigé vers le centre du cercle, puisque la voiture tourne', 'La voiture ne se déplace pas vers le centre : entre deux photos, elle se déplace le long du cercle. Le vecteur vitesse suit le déplacement.'),
      F('dirigé vers l’extérieur du cercle, puisque la voiture tourne', 'La voiture reste sur le cercle : son déplacement n’est pas dirigé vers l’extérieur mais le long de la trajectoire.'),
      F('dirigé comme M₃M₂, de sens opposé au mouvement', 'Le vecteur vitesse pointe dans le sens du mouvement, de la position 2 vers la position 3, pas en sens inverse.'),
    ] },
  { id: 'mvt-vecteur-vitesse-longueur', domaine: 'Mouvement et vitesse', titre: 'Chronophotographie : la longueur du vecteur vitesse',
    enonce: 'Deux objets A et B se déplacent sur une droite, vers la droite. On les photographie à intervalles de temps égaux, la même durée pour A et pour B. On représente leur vecteur vitesse par une flèche, avec la même échelle pour les deux.',
    figure: <DeuxLignes ecartA={24} ecartB={48}/>,
    q: 'En comparant les flèches des vecteurs vitesse de A et de B :', options: [
      V('la flèche de B est deux fois plus longue que celle de A', 'Pour la même durée, B parcourt deux fois plus de distance que A : sa vitesse est deux fois plus grande, donc la flèche qui la représente est deux fois plus longue.'),
      F('les deux flèches ont la même longueur, car les durées sont égales', 'Les durées sont égales, mais pas les distances parcourues : B se déplace plus que A pendant la même durée, donc sa vitesse est plus grande.'),
      F('la flèche de A est deux fois plus longue : ses points sont plus serrés', 'Des points plus serrés signifient un déplacement plus petit pendant la même durée : A est plus lent, sa flèche est plus courte.'),
      F('on ne peut pas comparer : il faudrait connaître la masse des objets', 'La masse n’intervient pas pour décrire un mouvement : les positions et la durée suffisent à comparer les vitesses.'),
    ] },
];
