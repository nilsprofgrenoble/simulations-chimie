import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton, IndiceDefi } from './commun';
import { Pic } from './Pictos';
import * as T from './pariModele';
import { PariPapier } from './PariPapier';
import { W, H, mx, my, bas, dr, echelles } from './pariGeometrie';
import { useSession, estProf, estEleve } from './serveur';

const ParisClasse = lazy(() => import('./ParisClasse'));

// ====================================================
//  LE PARI DESSINÉ : l'élève trace au doigt (ou à la souris) la courbe qu'il prévoit, puis la vraie courbe se dessine par-dessus.
//  Brique réutilisable : axes, vraie courbe (reference : x → y) et phrases de retour sont fournis par la simulation.
//  etat = { t: tracé ou null, revele: booléen, premier: 1er pari révélé }, gardé par la simulation (useEtatPersistant).
//  cle = clé de cet état (finit par « -pari ») : le professeur connecté peut superposer les paris de sa classe (ParisClasse.jsx, supabase/86).
//  [data-pari] : le schéma n'est pas collé en bas de l'écran sur téléphone (SceneGuide.jsx), il faut pouvoir y dessiner.
// ====================================================
const OR = '#ea8a0c', BLEU = '#0369a1', DUREE = 5000;
const calme = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function PariDessine({ xMax, yMax, pasX, pasY, nomX, nomY, unX, unY, reference, etat, setEtat, retours, conclusion, indice, libelleLancer, lecture, nomReference = 'la vraie courbe', gradX, gradY, plage, cle, direct, zones, repere }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const svgRef = useRef(null), dernier = useRef(null), anim = useRef(0);
  const garde = T.traceValide(etat.t) ? etat.t : null;
  const [brouillon, setBrouillon] = useState(null);         // tracé pendant le geste ; gardé seulement quand le doigt se lève
  const [prog, setProg] = useState(null);                   // avancement de la vraie courbe (0 à 1) pendant l'animation
  const [cx, setCx] = useState(null);                       // curseur du clavier (colonne)
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const trace = brouillon || garde || T.traceVide();
  // pari en direct (PariDirect.jsx) : la vraie courbe apparaît quand le professeur la montre, pas au bouton de l'élève
  const revele = direct ? direct.revele && !!garde : !!etat.revele && !!garde, enCours = prog !== null, avance = enCours ? prog : revele || direct?.revele ? 1 : 0;
  const vide = T.vide(trace), pret = T.complet(trace), fige = revele || enCours || !!direct?.revele;
  const { X, Y } = echelles(xMax, yMax);
  const sess = useSession(), [classe, setClasse] = useState(false), fermerClasse = useCallback(() => setClasse(false), []);
  const poserEtat = (t, r) => setEtat({ t, revele: r, premier: etat.premier || (r ? t : null) });     // le 1er pari reste celui montré à la classe, même si l'élève recommence
  const xi = i => i / (T.N - 1) * xMax;

  const axes = { xMax, yMax, pasX, pasY, nomX, nomY, unY, gradX, gradY, zones, repere };

  // ---------- dessiner ----------
  const point = ev => {
    const r = svgRef.current.getBoundingClientRect(), k = W / r.width;
    return [Math.max(0, Math.min(xMax, ((ev.clientX - r.left) * k - mx) / (W - mx - dr) * xMax)), Math.max(0, Math.min(yMax, (1 - ((ev.clientY - r.top) * k - my) / (bas - my)) * yMax))];
  };
  const poser = ev => {
    if (fige || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    ev.currentTarget.setPointerCapture(ev.pointerId);
    const p = point(ev); dernier.current = { id: ev.pointerId, p }; setCx(null);
    setBrouillon(T.peindre(trace, p, p, xMax));
  };
  const glisser = ev => {
    if (!dernier.current || dernier.current.id !== ev.pointerId) return;
    const p = point(ev), avant = dernier.current.p; dernier.current = { id: ev.pointerId, p };
    setBrouillon(b => T.peindre(b || trace, avant, p, xMax));
  };
  const lever = ev => {
    if (!dernier.current || dernier.current.id !== ev.pointerId) return;
    dernier.current = null;
    poserEtat(T.combler(brouillon || trace), false); setBrouillon(null);
  };
  // Au clavier : flèches haut et bas pour la hauteur, gauche et droite pour avancer en traçant
  const clavier = ev => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
    if (!d || fige) return;
    ev.preventDefault();
    const i = cx ?? 0, y = trace[i] ?? yMax / 2, j = Math.max(0, Math.min(T.N - 1, i + d[0] * 2)), y2 = Math.max(0, Math.min(yMax, y + d[1] * yMax / 56));
    setCx(j);
    const but = d[0] && trace[j] !== null ? trace[j] : y2;
    poserEtat(T.peindre(trace, [xi(i), y], [xi(j), but], xMax), false);
  };

  // ---------- révéler ----------
  const lancer = () => {
    if (direct) { direct.envoyer(trace); return; }
    if (calme()) { poserEtat(trace, true); return; }
    let t0 = null;
    const pas = t => {
      t0 ??= t;
      const p = Math.min(1, (t - t0) / DUREE);
      if (p < 1) { setProg(Math.max(0, p)); anim.current = requestAnimationFrame(pas); } else { setProg(null); poserEtat(trace, true); }
    };
    setProg(0); anim.current = requestAnimationFrame(pas);
  };
  const recommencer = () => { cancelAnimationFrame(anim.current); setProg(null); setCx(null); poserEtat(null, false); };

  // ---------- chemins ----------
  const segments = []; let cours = null;
  trace.forEach((y, i) => { if (y === null) { cours = null; return; } if (!cours) { cours = []; segments.push(cours); } cours.push(`${X(xi(i)).toFixed(1)},${Y(y).toFixed(1)}`); });
  const NB = 400, fin = Math.round(avance * NB), vrais = avance > 0 ? Array.from({ length: fin + 1 }, (_, i) => [i / NB * xMax, reference(i / NB * xMax)]) : [];
  const xF = avance * xMax, yF = avance > 0 ? reference(xF) : 0;
  const ecart = revele ? `M${trace.map((y, i) => `${X(xi(i)).toFixed(1)},${Y(y).toFixed(1)}`).join('L')}L${[...vrais].reverse().map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join('L')}Z` : null;
  const manque = !vide && !fige && !brouillon ? T.trous(trace, xMax) : [];
  const desc = fige ? `Votre tracé en orange, ${nomReference} en bleu.` : vide ? `Graphique vide : tracez la courbe que vous prévoyez, de 0 à ${xMax} ${unX}. Au clavier, utilisez les flèches.` : pret ? 'Votre tracé est complet.' : 'Votre tracé est incomplet.';

  return (
    <div data-pari="1">
      <style>{`[data-pari] > svg:focus { outline: none; } [data-pari] > svg:focus-visible { outline: 3px solid ${BLEU}; outline-offset: 2px; }`}</style>
      <svg ref={svgRef} className="sans-zoom" viewBox={`0 0 ${W} ${H}`} role="application" aria-label={desc} tabIndex={fige ? -1 : 0}
        onPointerDown={poser} onPointerMove={glisser} onPointerUp={lever} onPointerCancel={lever} onKeyDown={clavier}
        style={{ width: '100%', maxWidth: 500, margin: '0 auto', display: 'block', background: 'white', borderRadius: 10, border: `1px solid ${KIT.bord}`, touchAction: fige ? 'auto' : 'none', cursor: fige ? 'default' : 'crosshair', userSelect: 'none', WebkitUserSelect: 'none' }}>
        <defs><pattern id={`${id}h`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke={OR} strokeWidth="2.4" opacity="0.35"/></pattern></defs>
        <PariPapier {...axes}/>
        {manque.map(([a, b]) => <rect key={a} x={X(a)} y={my} width={X(b) - X(a)} height={bas - my} fill={`url(#${id}h)`}/>)}
        {vide && !fige && <g>
          <rect x={mx} y={my} width="16" height={bas - my} fill={OR} opacity="0.22">{!calme() && <animate attributeName="opacity" values="0.1;0.38;0.1" dur="1.8s" repeatCount="indefinite"/>}</rect>
          <g transform={`translate(${(mx + W - dr) / 2} ${(my + bas) / 2})`} textAnchor="middle">
            <text y="-6" fontSize="21" fontWeight="800" fill="#9a5a05">Dessinez ici votre courbe</text>
            <text y="20" fontSize="17" fill="#475569">au doigt ou à la souris, {plage || `de 0 à ${xMax} ${unX}`}</text>
          </g></g>}
        {ecart && <path d={ecart} fill={OR} fillRule="evenodd" opacity="0.14"/>}
        {segments.map((s, i) => s.length > 1
          ? <g key={i}><path d={`M${s.join('L')}`} fill="none" stroke="white" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/><path d={`M${s.join('L')}`} fill="none" stroke={OR} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round"/></g>
          : <circle key={i} cx={s[0].split(',')[0]} cy={s[0].split(',')[1]} r="3" fill={OR}/>)}
        {cx !== null && !fige && <circle cx={X(xi(cx))} cy={Y(trace[cx] ?? yMax / 2)} r="7" fill="white" stroke={OR} strokeWidth="3"/>}
        {vrais.length > 1 && <path d={`M${vrais.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join('L')}`} fill="none" stroke={BLEU} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round"/>}
        {enCours && <circle cx={X(xF)} cy={Y(yF)} r="7" fill={BLEU} stroke="white" strokeWidth="2.5"/>}
      </svg>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', minHeight: 26, margin: '6px 0', fontSize: 14, color: KIT.txt }}>
        {(!vide || fige) && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 22, height: 4, borderRadius: 2, background: OR }}/>votre pari</span>}
        {fige && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 22, height: 4, borderRadius: 2, background: BLEU }}/>{nomReference}</span>}
        {enCours && <strong style={{ fontVariantNumeric: 'tabular-nums', minWidth: 170 }}>{lecture(xF, yF)}</strong>}
      </div>
      {!fige && <>
        <p data-pari-juge style={{ fontSize: 14, color: KIT.txt, margin: '0 0 8px', lineHeight: 1.5 }}>Les valeurs exactes ne comptent pas : on regarde surtout le départ, l’allure et la fin de la courbe, et l’endroit où elle change.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={lancer} disabled={!pret || !!brouillon || !!direct?.envoi} style={{ ...styleBouton(true, pret ? '#15803d' : '#94a3b8'), minHeight: 44, cursor: pret ? 'pointer' : 'default' }}>{libelleLancer}</button>
          {!vide && <button onClick={recommencer} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Effacer</button>}
        </div>
        <div role="status" style={{ fontSize: 13.5, color: KIT.txt2, margin: '6px 0', lineHeight: 1.5 }}>
          {vide ? 'Pas de mauvaise réponse ici : dessinez ce que vous pensez vraiment.' : pret ? 'Repassez sur une partie de votre courbe pour la corriger.' : 'Complétez les zones hachurées.'}</div>
        {indice && <IndiceDefi>{indice}</IndiceDefi>}
      </>}
      {revele && <div role="status" style={{ marginTop: 4 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Votre pari face {nomReference.startsWith('les ') ? 'aux ' + nomReference.slice(4) : nomReference.startsWith('le ') ? 'au ' + nomReference.slice(3) : 'à ' + nomReference}</div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6, fontSize: 14.5, lineHeight: 1.5, color: KIT.txt }}>
          {retours(garde).map(r => <li key={r.cle} style={{ padding: '6px 10px', borderRadius: 8, borderLeft: `4px solid ${r.ok ? '#15803d' : OR}`, background: r.ok ? '#f0fdf4' : '#fff7ed' }}><strong>{r.titre} : {r.ok ? 'bien vu. ' : ''}</strong>{r.txt}</li>)}
        </ul>
        {conclusion && <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.5, margin: '8px 0' }}>{conclusion}</div>}
        {direct && retours(garde).some(r => !r.ok) && <div data-pari-rassure style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, lineHeight: 1.5, margin: '8px 0' }}>Un écart n’est pas grave : c’est lui qui montre ce qu’il faut retenir.</div>}
        {!direct && <button onClick={recommencer} style={stylePetitBouton(false)}><Pic n="refresh"/>Refaire mon pari</button>}
      </div>}
      {cle && estEleve(sess) && <div style={{ fontSize: 13, color: KIT.txt2, lineHeight: 1.5, marginTop: 8 }}>Votre professeur peut afficher les paris de toute la classe superposés, sans les noms.</div>}
      {cle && estProf(sess) && <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${KIT.bord}` }}>
        <button type="button" onClick={() => setClasse(true)} style={{ ...styleBouton(true, '#0b4f94'), minHeight: 44 }}><Pic n="users"/>Voir les paris de ma classe</button>
        <div style={{ fontSize: 13, color: KIT.txt2, lineHeight: 1.5, marginTop: 4 }}>Visible des enseignants seulement : tous les tracés superposés, sans aucun nom, à projeter.</div>
      </div>}
      {classe && <Suspense fallback={null}><ParisClasse cle={cle} axes={axes} reference={reference} retours={retours} nomReference={nomReference} onFermer={fermerClasse}/></Suspense>}
    </div>);
}
