// ====================================================
// « Défi de Noël : allumer la guirlande » (étape facultative du parcours enseignant de la sim 465) : le sapin dessiné et le panneau du défi.
// Modèle : arduinoGuirlandeModele.js. Le sapin reprend l'esprit du jeu 461 (étages festonnés, étoile) sans en copier le code.
// Les trois boules sont des LED branchées sur les broches 8, 9 et 10 ; leur éclat suit l'état des broches de la carte simulée.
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
const POS = { 8: [150, 124], 9: [112, 190], 10: [194, 252] };
const etoile = (cx, cy, r1, r2) => Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i * Math.PI / 5; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const ETOILE_EXT = etoile(150, 40, 22, 9.5);
const TXT_ETAT = { haut: 'allumée', bas: 'éteinte', pullup: 'brille à peine', libre: 'éteinte' };

// lum : { 8: 'haut' | 'bas' | 'pullup' | 'libre', 9, 10 } ; fete : sapin terminé (étoile allumée, neige)
export function SapinGuirlande({ lum, fete = false }) {
  const aria = `Sapin de Noël décoré de trois boules lumineuses : ${G.LUMIERES.map(l => `la boule ${l.nom} (${l.place}, broche ${l.broche}) ${TXT_ETAT[lum[l.broche]] || 'éteinte'}`).join(', ')}. ${fete ? 'L’étoile du sapin est allumée.' : ''}`;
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
      {/* câble de la guirlande */}
      <path d={`M104 ${POS[8][1] - 26} Q126 ${POS[8][1] - 10} ${POS[8][0]} ${POS[8][1] - 18} M${POS[8][0]} ${POS[8][1] - 18} Q${POS[8][0] - 30} ${POS[8][1] + 20} ${POS[9][0]} ${POS[9][1] - 18} M${POS[9][0]} ${POS[9][1] - 18} Q${POS[9][0] + 30} ${POS[9][1] + 30} ${POS[10][0]} ${POS[10][1] - 18}`} fill="none" stroke="#0b1220" strokeWidth="2.4" strokeLinecap="round"/>
      {/* étoile */}
      {fete && <circle cx="150" cy="40" r="40" fill="url(#gu-halo-etoile)"/>}
      <polygon points={ETOILE_EXT} fill={fete ? '#fde047' : '#334155'} stroke={fete ? '#ca8a04' : '#64748b'} strokeWidth="1.6" strokeLinejoin="round"/>
      {/* boules */}
      {G.LUMIERES.map(l => {
        const [x, y] = POS[l.broche], e = G.eclat(lum[l.broche]);
        return (
          <g key={l.broche}>
            {e > 0.02 && <circle cx={x} cy={y} r="40" fill={`url(#gu-halo-${l.broche})`} opacity={e}/>}
            <rect x={x - 6} y={y - 21} width="12" height="9" rx="2" fill="#1f2937"/>
            <circle cx={x} cy={y} r="14" fill={l.couleur} fillOpacity={0.22 + 0.78 * e} stroke={e > 0.5 ? '#ffffff' : l.couleur} strokeWidth="1.6" strokeOpacity={e > 0.5 ? 0.9 : 0.7}/>
            <ellipse cx={x - 4.5} cy={y - 5} rx="4" ry="3" fill="white" opacity={0.15 + 0.7 * e}/>
            <rect x={x - 39} y={y + 17} width="78" height="22" rx="11" fill="#0f172a" opacity="0.9"/>
            <text x={x} y={y + 33} textAnchor="middle" fontSize="15" fontWeight="800" fill="white">broche{NB}{l.broche}</text>
          </g>);
      })}
    </svg>);
}

// panneau sous le programme : niveau, consigne, ce que fait la guirlande dans la carte, indice, suite
// niv : 1 ou 2 ; fait : { 1: bool, 2: bool } ; ev : jugement du programme qui est dans la carte (G.evaluer)
export function PanneauNoel({ niv, fait, ev, onNiveau, onRecommencer }) {
  const reussi = ev.ok;
  const consigne = niv === 1
    ? <>Les trois boules du sapin sont des LED branchées sur les broches 8, 9 et 10. Seule la boule rouge est allumée. <strong>Complétez le programme</strong> : choisissez les mots orange dans les listes, puis touchez <strong>Téléverser</strong>.</>
    : <>Le chenillard allume <strong>une boule à la fois, du haut vers le bas</strong> : rouge (broche 8), jaune (9), bleue (10), puis il recommence. Le premier bloc est écrit ; <strong>adaptez les deux autres</strong> (numéros de broche), puis téléversez. Vous pouvez aussi choisir la durée du <strong>delay</strong>.</>;
  const indice = niv === 1
    ? 'pinMode(broche, OUTPUT) dit à la carte que la broche est une sortie ; digitalWrite(broche, HIGH) y met 5 V. Regardez comment la boule rouge est déjà réglée, et faites pareil pour les deux autres.'
    : 'Chaque bloc fait trois choses : allumer une boule, attendre, l’éteindre. Les deux derniers blocs commandent encore la broche 8 : le numéro de broche, choisi dans la liste, apparaît deux fois dans chaque bloc et change des deux côtés à la fois.';
  const termine = fait[2] || (niv === 2 && reussi);
  return (
    <div className="ac-noel" style={{ display: 'grid', gap: 8, marginTop: 8 }}>
      <div style={{ ...styleBoite, display: 'grid', gap: 8, padding: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <strong style={{ fontSize: 14.5, color: KIT.txt }}>Défi de Noël</strong>
          {[1, 2].map(k => (
            <button key={k} onClick={() => onNiveau(k)} aria-pressed={niv === k} style={{ ...stylePetitBouton(niv === k, '#15803d'), minHeight: 40 }}>
              Niveau {k} : {G.TITRES[k].toLowerCase()}{(fait[k] || (niv === k && reussi)) ? ' ✓' : ''}</button>))}
        </div>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>{consigne}</div>
        <IndiceDefi key={niv}>{indice}</IndiceDefi>
      </div>
      <div role="status" aria-live="polite" style={{ ...styleBoite, padding: 10, fontSize: 14.5, lineHeight: 1.55, color: KIT.txt, borderColor: reussi ? '#16a34a' : undefined, background: reussi ? '#f0fdf4' : undefined }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: KIT.txt2, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 2 }}>Ce que fait la guirlande dans la carte</div>
        <div style={{ fontWeight: 700, color: reussi ? '#15803d' : KIT.txt }}>{reussi ? '✓ ' : ''}{ev.resume}</div>
        {!reussi && <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 14 }}>
          {ev.lignes.map(l => <li key={l.broche}>{l.texte}</li>)}</ul>}
        {reussi && niv === 1 && <div style={{ marginTop: 8 }}><button onClick={() => onNiveau(2)} style={{ ...styleBouton(true, '#15803d'), minHeight: 44 }}>Niveau 2 : le chenillard</button></div>}
        {termine && <div style={{ marginTop: 8, fontWeight: 700, color: '#15803d' }}>Le sapin est terminé : l’étoile est allumée. Joyeux Noël !</div>}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={onRecommencer} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40 }}>Recommencer ce niveau</button>
      </div>
    </div>);
}
