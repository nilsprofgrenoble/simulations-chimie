// ====================================================
// « Défi de Noël : allumer les guirlandes » (étape facultative du parcours enseignant de la sim 465) : le sapin dessiné et le panneau du défi.
// Modèle : arduinoGuirlandeModele.js. Le sapin reprend l'esprit du jeu 461 (étages festonnés, étoile) sans en copier le code.
// Trois guirlandes (rouge, jaune, bleue) de 5 boules chacune, sur les broches 8, 9 et 10 : les 5 boules d'une guirlande suivent l'état de leur broche.
// ====================================================
import { KIT, styleBoite, styleBouton, stylePetitBouton, IndiceDefi } from '../commun';
import * as G from './arduinoGuirlandeModele';

const NB = '\u00a0';
// étages [sommet, bas, demi-largeur, nombre de festons]
const ETAGES = [[58, 132, 56, 4], [104, 200, 82, 5], [152, 270, 110, 6]];
const cheminEtage = ([t, b, w, n]) => {
  const g = 150 - w, pas = 2 * w / n, h = b - t;
  let p = `M150 ${t} Q${150 - w * 0.36} ${t + h * 0.58} ${g} ${b}`;
  for (let i = 0; i < n; i++) { const x0 = g + i * pas; p += ` Q${(x0 + pas / 2).toFixed(1)} ${b + 9} ${(x0 + pas).toFixed(1)} ${b}`; }
  return `${p} Q${150 + w * 0.36} ${t + h * 0.58} 150 ${t} Z`;
};
const ETAGES_D = ETAGES.map(cheminEtage);
const NEIGE = [[34, 40], [262, 52], [60, 120], [236, 128], [24, 196], [272, 210], [48, 288], [254, 296], [150, 24], [92, 70], [210, 84], [20, 250]];
// un feston (courbe de Bézier quadratique : départ a, point de contrôle c, arrivée b) par broche, un par étage, du haut vers le bas
const FESTONS = {
  8: { a: [99, 128], c: [150, 152], b: [201, 128] },
  9: { a: [83, 186], c: [150, 216], b: [217, 186] },
  10: { a: [72, 244], c: [150, 276], b: [228, 244] },
};
const R_BOULE = 7.5;
const pointFeston = (f, u) => [0, 1].map(k => (1 - u) ** 2 * f.a[k] + 2 * u * (1 - u) * f.c[k] + u * u * f.b[k]);
const BOULES = Object.fromEntries(Object.entries(FESTONS).map(([b, f]) => [b, Array.from({ length: G.NB_LED }, (_, i) => pointFeston(f, (i + 0.5) / G.NB_LED))]));
const etoile = (cx, cy, r1, r2) => Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const ETOILE_EXT = etoile(150, 40, 22, 9.5);
const TXT_ETAT = { haut: 'allumée', bas: 'éteinte', pullup: 'brille à peine', libre: 'éteinte' };

// lum : { 8: 'haut' | 'bas' | 'pullup' | 'libre', 9, 10 } ; fete : sapin terminé (étoile allumée, neige)
export function SapinGuirlande({ lum, fete = false }) {
  const aria = `Sapin de Noël décoré de trois guirlandes de ${G.NB_LED} LED : ${G.LUMIERES.map(l => `la guirlande ${l.nom} (${l.place}, broche ${l.broche}) ${TXT_ETAT[lum[l.broche]] || 'éteinte'}`).join(', ')}. ${fete ? 'L’étoile du sapin est allumée.' : ''}`;
  return (
    <svg className="sans-zoom" viewBox="0 0 300 330" width="100%" role="img" aria-label={aria} style={{ display: 'block', margin: '0 auto', maxWidth: 330 }}>
      <defs>
        {G.LUMIERES.map(l => <radialGradient key={l.broche} id={`gu-halo-${l.broche}`}><stop offset="0" stopColor={l.couleur} stopOpacity="0.85"/><stop offset="0.5" stopColor={l.couleur} stopOpacity="0.32"/><stop offset="1" stopColor={l.couleur} stopOpacity="0"/></radialGradient>)}
        <radialGradient id="gu-halo-etoile"><stop offset="0" stopColor="#fde047" stopOpacity="0.85"/><stop offset="0.5" stopColor="#fde047" stopOpacity="0.3"/><stop offset="1" stopColor="#fde047" stopOpacity="0"/></radialGradient>
      </defs>
      <rect x="0" y="0" width="300" height="330" rx="14" fill="#13233d"/>
      {NEIGE.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={fete ? 2.6 : 1.6} fill="white" opacity={fete ? 0.9 : 0.4}/>)}
      <ellipse cx="150" cy="306" rx="118" ry="14" fill="#e2e8f0" opacity="0.9"/>
      <rect x="136" y="268" width="28" height="36" rx="3" fill="#7c4a1e"/>
      {ETAGES_D.map((d, k) => <path key={k} d={d} fill={['#15803d', '#166534', '#14532d'][k]} stroke="#052e16" strokeWidth="1.5" strokeLinejoin="round"/>)}
      {/* étoile */}
      {fete && <circle cx="150" cy="40" r="40" fill="url(#gu-halo-etoile)"/>}
      <polygon points={ETOILE_EXT} fill={fete ? '#fde047' : '#334155'} stroke={fete ? '#ca8a04' : '#64748b'} strokeWidth="1.6" strokeLinejoin="round"/>
      {/* guirlandes : le fil, puis les boules (chaque boule porte une petite douille) */}
      {G.LUMIERES.map(l => { const f = FESTONS[l.broche]; return <path key={`fil${l.broche}`} d={`M${f.a[0]} ${f.a[1]} Q${f.c[0]} ${f.c[1]} ${f.b[0]} ${f.b[1]}`} fill="none" stroke="#0b1220" strokeWidth="2.2" strokeLinecap="round"/>; })}
      {G.LUMIERES.map(l => {
        const e = G.eclat(lum[l.broche]), pts = BOULES[l.broche], [xm, ym] = pts[Math.floor(pts.length / 2)];
        return (
          <g key={l.broche}>
            {pts.map(([x, y], i) => (
              <g key={i}>
                {e > 0.02 && <circle cx={x} cy={y} r="22" fill={`url(#gu-halo-${l.broche})`} opacity={e}/>}
                <rect x={x - 2.8} y={y - R_BOULE - 4} width="5.6" height="5" rx="1.2" fill="#1f2937"/>
                <circle cx={x} cy={y} r={R_BOULE} fill={l.couleur} fillOpacity={0.22 + 0.78 * e} stroke={e > 0.5 ? '#ffffff' : l.couleur} strokeWidth="1.5" strokeOpacity={e > 0.5 ? 0.9 : 0.7}/>
                <ellipse cx={x - 2.6} cy={y - 3} rx="2.4" ry="1.8" fill="white" opacity={0.15 + 0.7 * e}/>
              </g>))}
            <rect x={xm - 33} y={ym + 12} width="66" height="20" rx="10" fill="#0f172a" opacity="0.92"/>
            <text x={xm} y={ym + 26.5} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="white">broche{NB}{l.broche}</text>
          </g>);
      })}
    </svg>);
}

// consignes et indices de chaque mode
const CONSIGNES = {
  1: <>Trois guirlandes décorent le sapin : la rouge sur la broche 8, la jaune sur la 9, la bleue sur la 10. Chacune est faite de {G.NB_LED} LED sur la même broche : elles s’allument ensemble. Seule la rouge est allumée. <strong>Complétez le programme</strong> : choisissez les mots orange dans les listes, puis touchez <strong>Téléverser</strong>.</>,
  2: <>Les guirlandes s’allument <strong>les unes après les autres, une seule à la fois</strong>, du haut vers le bas : rouge (broche 8), jaune (9), bleue (10), puis ça recommence. Le premier bloc est écrit ; <strong>adaptez les deux autres</strong> (numéros de broche), puis téléversez. Vous pouvez aussi choisir la durée du <strong>delay</strong>.</>,
  3: <>Les trois guirlandes <strong>clignotent ensemble</strong> : toutes allumées, une pause, toutes éteintes, une pause. Pour l’instant, la jaune et la bleue ne s’éteignent jamais. <strong>Complétez le deuxième bloc</strong> (HIGH ou LOW), puis choisissez, si vous voulez, la durée des deux <strong>delay</strong> : le premier règle le temps d’allumage, le second le temps d’extinction.</>,
  4: <>Les guirlandes <strong>alternent</strong> : la rouge et la bleue sont allumées ensemble pendant que la jaune est éteinte, puis c’est l’inverse. Le programme de départ fait clignoter les trois ensemble. Choisissez <strong>HIGH ou LOW pour la guirlande jaune</strong>, dans chacun des deux blocs.</>,
};
const INDICES = {
  1: 'pinMode(broche, OUTPUT) dit à la carte que la broche est une sortie ; digitalWrite(broche, HIGH) y met 5 V. Regardez comment la guirlande rouge est déjà réglée, et faites pareil pour les deux autres.',
  2: 'Chaque bloc fait trois choses : allumer une guirlande, attendre, l’éteindre. Les deux derniers blocs commandent encore la broche 8 : le numéro de broche, choisi dans la liste, apparaît deux fois dans chaque bloc et change des deux côtés à la fois.',
  3: 'HIGH allume, LOW éteint. Une guirlande qui n’est jamais éteinte ne peut pas clignoter : que faut-il lui commander dans le deuxième bloc pour qu’elle s’éteigne en même temps que la rouge ?',
  4: 'Quand la rouge et la bleue sont à HIGH, la jaune doit être à LOW ; quand elles passent à LOW, la jaune doit passer à HIGH.',
};

// panneau sous le programme : mode, consigne, ce que font les guirlandes dans la carte, indice, suite
// niv : 1 à 4 ; fait : { 1: bool, … } ; ev : jugement du programme qui est dans la carte (G.evaluer)
export function PanneauNoel({ niv, fait, ev, onNiveau, onRecommencer }) {
  const reussi = ev.ok;
  const nb = G.nbFaits(fait, niv, reussi), termine = nb === G.NIVEAUX.length;
  // mode suivant proposé : le premier mode pas encore réussi, en partant du mode courant
  const suivant = reussi && !termine ? [...G.NIVEAUX.filter(k => k > niv), ...G.NIVEAUX.filter(k => k < niv)].find(k => !fait[k]) : null;
  return (
    <div className="ac-noel" style={{ display: 'grid', gap: 8, marginTop: 8 }}>
      <div style={{ ...styleBoite, display: 'grid', gap: 8, padding: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <strong style={{ fontSize: 14.5, color: KIT.txt }}>Défi de Noël</strong>
          <span style={{ fontSize: 13.5, color: KIT.txt2 }}>{nb} mode{nb > 1 ? 's' : ''} réussi{nb > 1 ? 's' : ''} sur {G.NIVEAUX.length}</span>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {G.NIVEAUX.map(k => (
            <button key={k} onClick={() => onNiveau(k)} aria-pressed={niv === k} style={{ ...stylePetitBouton(niv === k, '#15803d'), minHeight: 40 }}>
              Mode {k}{NB}: {G.TITRES[k].toLowerCase()}{(fait[k] || (niv === k && reussi)) ? ' ✓' : ''}</button>))}
        </div>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>{CONSIGNES[niv]}</div>
        <IndiceDefi key={niv}>{INDICES[niv]}</IndiceDefi>
      </div>
      <div role="status" aria-live="polite" style={{ ...styleBoite, padding: 10, fontSize: 14.5, lineHeight: 1.55, color: KIT.txt, borderColor: reussi ? '#16a34a' : undefined, background: reussi ? '#f0fdf4' : undefined }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: KIT.txt2, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 2 }}>Ce que font les guirlandes dans la carte</div>
        <div style={{ fontWeight: 700, color: reussi ? '#15803d' : KIT.txt }}>{reussi ? '✓ ' : ''}{ev.resume}</div>
        {!reussi && <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 14 }}>
          {ev.lignes.map(l => <li key={l.broche}>{l.texte}</li>)}</ul>}
        {suivant && <div style={{ marginTop: 8 }}><button onClick={() => onNiveau(suivant)} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}>Mode {suivant}{NB}: {G.TITRES[suivant].toLowerCase()}</button></div>}
        {termine && <div style={{ marginTop: 8, fontWeight: 700, color: '#15803d' }}>Le sapin est terminé : les quatre modes sont réussis et l’étoile est allumée. Joyeux Noël !</div>}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={onRecommencer} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40 }}>Recommencer ce mode</button>
      </div>
    </div>);
}
