import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { CadreClasse, Barre } from './CadreClasse';
import { DefsMeca } from './simulations/MecaDecor';
import { reduitMouvement } from './simulations/hookHorloge';
import { SUIVI, serieDe, FORCES, mouvement, vraie, coderSelon, decoderSelon, lireSelon, bilanSelon, exemplesSelon, exemplesApres } from './selonModele';
import { SchemaCourant, SituationCourant, PisteCourant, LegendeCourant } from './SelonCourant';
import { SchemaLimitant, SituationLimitant, PisteLimitant, LegendeLimitant } from './SelonLimitant';
import { SchemaEquilibre, SituationEquilibre, PisteEquilibre, LegendeEquilibre } from './SelonEquilibre';
import { SchemaAcides, SituationAcides, PisteAcides, LegendeAcides } from './SelonAcides';
import { paires } from './directModele';
import { useEnvoi } from './useEnvoi';
import { BoutonEnvoi } from './BoutonEnvoi';

// ====================================================
//  « SELON VOUS » : écran de l'élève (prédire, dire pourquoi, voir, comprendre) et écran à projeter. Textes, modèle et codage : selonModele.js.
// ====================================================
const VERT = '#15803d', BLEU = '#0b4f94', ORANGE = '#c2410c', TXT = '#1e293b';

// Dessins propres à une série (la série « force » est dessinée ici) ; tours : combien de fois la durée l'animation continue
const DESSINS = {
  courant: { Schema: SchemaCourant, Situation: SituationCourant, Piste: PisteCourant, Legende: LegendeCourant, tours: 6 },
  limitant: { Schema: SchemaLimitant, Situation: SituationLimitant, Piste: PisteLimitant, Legende: LegendeLimitant, tours: 1 },
  equilibre: { Schema: SchemaEquilibre, Situation: SituationEquilibre, Piste: PisteEquilibre, Legende: LegendeEquilibre, tours: 1, titre: 'En partant du schéma' },
  acides: { Schema: SchemaAcides, Situation: SituationAcides, Piste: PisteAcides, Legende: LegendeAcides, tours: 1 },
};

// ---------- dessins ----------
const Fleche = ({ x, y, dx, dy, c = ORANGE, l = 4 }) => {
  const n = Math.hypot(dx, dy); if (n < 3) return null;
  const u = dx / n, w = dy / n, t = Math.min(12, n * 0.6), X = x + dx, Y = y + dy, bx = X - u * t, by = Y - w * t;
  return <><path d={`M${x} ${y}L${bx} ${by}`} stroke={c} strokeWidth={l} strokeLinecap="round"/><path d={`M${X} ${Y}L${bx - w * 6} ${by + u * 6}L${bx + w * 6} ${by - u * 6}z`} fill={c}/></>;
};
const Mot = ({ x, y, a = 'middle', c = ORANGE, s = 15, children }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="700" fill={c} stroke="#fff" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">{children}</text>;
const Objet = ({ quoi, x, y }) => (quoi === 'palet'
  ? <g><rect x={x - 21} y={y - 9} width="42" height="18" rx="5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5"/><rect x={x - 21} y={y - 1} width="42" height="5" fill="#fecaca"/><rect x={x - 7} y={y - 15} width="14" height="7" rx="3" fill="#991b1b"/></g>
  : quoi === 'balle' ? <circle cx={x} cy={y} r="12" fill="url(#mc-balle)" stroke="#92400e" strokeWidth="1.5"/>
  : <g><path d={`M${x - 13} ${y}h-8M${x + 13} ${y}h8`} stroke="#475569" strokeWidth="3"/>
    {[x - 41, x + 21].map(X => <g key={X}><rect x={X} y={y - 9} width="20" height="18" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.5"/><path d={`M${X + 10} ${y - 9}v18M${X} ${y}h20`} stroke="#93c5fd" strokeWidth="1"/></g>)}
    <rect x={x - 13} y={y - 12} width="26" height="24" rx="4" fill="#fbbf24" stroke="#92400e" strokeWidth="1.5"/><path d={`M${x - 9} ${y - 12}q9 -14 18 0z`} fill="#e2e8f0" stroke="#475569" strokeWidth="1.5"/></g>);
const DEMI = { palet: 21, balle: 12, sonde: 41 };
const Table = ({ x, l, y, air }) => <><rect x={x} y={y} width={l} height="9" fill={air ? '#94a3b8' : '#b08850'}/>{air && <path d={Array.from({ length: Math.floor(l / 14) }, (_, i) => `M${x + 7 + i * 14} ${y + 1}v4`).join('')} stroke="#f8fafc" strokeWidth="2.5"/>}</>;
const hasard = n => { const v = Math.sin(n * 127.1 + 31.7) * 43758.5; return v - Math.floor(v); };
const etoiles = (l, h) => Array.from({ length: Math.round(l * h / 1500) }, (_, i) => <circle key={i} cx={8 + hasard(i) * (l - 16)} cy={6 + hasard(i + 99) * (h - 12)} r={0.9 + hasard(i + 50)} fill="#94a3b8" opacity=".6"/>);

// Les forces d'un schéma, dessinées depuis le centre de l'objet ; u : longueur du poids. Le mot dit qui exerce la force.
function Forces({ liste, x, y, u, objet, s = 15 }) {
  return liste.map(id => {
    const { nom, d: [dx, dy], n } = FORCES[id], X = x + dx * n * u, Y = y - dy * n * u;
    const bout = dx ? X + Math.sign(dx) * (DEMI[objet] - 12) : x;       // une force horizontale dépasse toujours de l'objet
    const mot = dx ? { x: bout + Math.sign(dx) * 7, y: y + 5, a: dx > 0 ? 'start' : 'end' } : { x: x + 10, y: dy > 0 ? Y + 9 : Y - 1, a: 'start' };
    return <g key={id}><Fleche x={x} y={y} dx={bout - x} dy={Y - y}/><Mot {...mot} s={s}>{nom}</Mot></g>;
  });
}

// Le petit schéma d'une réponse possible
function Schema({ a, o }) {
  const D = DESSINS[a.serie]; if (D) return <D.Schema a={a} o={o}/>;
  const horiz = o.forces.some(f => FORCES[f].d[0]), x = horiz ? (FORCES[o.forces.find(f => FORCES[f].d[0])].d[0] > 0 ? 58 : 182) : 120, y = 62;
  return <svg viewBox="0 0 240 122" aria-hidden="true" style={{ width: '100%', display: 'block' }}>
    <DefsMeca/>{a.objet === 'sonde' && etoiles(240, 122)}
    {a.objet === 'palet' && <Table x={12} l={216} y={y + 10} air/>}
    <Objet quoi={a.objet} x={x} y={y}/><Forces liste={o.forces} x={x} y={y} u={38} objet={a.objet}/><circle cx={x} cy={y} r="3" fill={TXT}/>
  </svg>;
}

// La situation, sans aucune flèche
function Situation({ a }) {
  const D = DESSINS[a.serie]; if (D) return <D.Situation a={a}/>;
  return a.axe === 'y'
    ? <svg viewBox="0 0 480 170" role="img" aria-label="Une balle en l’air, qui monte." style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', borderRadius: 12, background: '#eff6ff' }}><DefsMeca/>
      <path d="M0 158H480V170H0z" fill="#a8a29e"/><path d="M240 142V88M228 134V98M252 134V98" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round"/><Objet quoi="balle" x={240} y={64}/></svg>
    : <svg viewBox="0 0 480 110" role="img" aria-label={a.objet === 'palet' ? 'Un palet qui glisse vers la droite sur une table à coussin d’air.' : 'Une sonde spatiale qui avance vers la droite.'} style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', borderRadius: 12, background: a.objet === 'sonde' ? '#eef2ff' : '#eff6ff' }}><DefsMeca/>
      {a.objet === 'sonde' && etoiles(480, 110)}{a.objet === 'palet' && <Table x={0} l={480} y={76} air/>}
      <path d={[-10, 0, 10].map((d, i) => `M${240 - DEMI[a.objet] - 14} ${62 + d}h${i === 1 ? -44 : -28}`).join('')} stroke="#94a3b8" strokeWidth="3" strokeLinecap="round"/><Objet quoi={a.objet} x={240} y={66}/></svg>;
}

// Le mouvement à la date t, avec les forces du schéma, le vecteur vitesse et les positions déjà occupées
function Piste({ a, o, t, nom }) {
  const id = useId(), { x, v } = mouvement(a, o, t), pas = Array.from({ length: Math.floor(t / a.pas + 1e-6) + 1 }, (_, i) => mouvement(a, o, i * a.pas));
  const style = { width: '100%', display: 'block', borderRadius: 10, background: a.objet === 'sonde' ? '#eef2ff' : '#eff6ff' };
  const desc = `${nom}, au bout de ${String(Math.round(t * 10) / 10).replace('.', ',')} s : ${Math.abs(v) < 0.05 ? 'à l’arrêt' : Math.abs(v - a.v0) < 1e-6 ? 'même vitesse qu’au départ' : v < 0 ? 'revient en arrière' : v > a.v0 ? 'plus rapide qu’au départ' : 'plus lent qu’au départ'}.`;
  if (a.axe === 'y') {
    const Y = h => 252 - h * 104, y = Y(x), dv = -v * 8;
    return <svg viewBox="0 0 240 300" role="img" aria-label={desc} data-vitesse={v.toFixed(2)} style={style}><DefsMeca/>
      <path d="M0 284H240V300H0z" fill="#a8a29e"/>
      {pas.map((p, i) => <circle key={i} cx={p.v >= 0 ? 24 : 36} cy={Y(p.x)} r="4" fill={TXT}/>)}
      <Objet quoi={a.objet} x={130} y={y}/><Forces liste={o.forces} x={130} y={y} u={34} objet={a.objet} s={16}/>
      <Fleche x={92} y={y} dx={0} dy={dv} c={VERT}/></svg>;
  }
  const X = 52 + x * 82, y = 70, ordinaire = o.forces.includes('table');
  return <svg viewBox="0 0 480 134" role="img" aria-label={desc} data-vitesse={v.toFixed(2)} style={style}><DefsMeca/><clipPath id={id}><rect width="480" height="134" rx="10"/></clipPath><g clipPath={`url(#${id})`}>
    {a.objet === 'sonde' && etoiles(480, 134)}{a.objet === 'palet' && <Table x={0} l={480} y={y + 10} air={!ordinaire}/>}
    {pas.map((p, i) => <circle key={i} cx={52 + p.x * 82} cy={121} r="4.5" fill={TXT}/>)}
    <Objet quoi={a.objet} x={X} y={y}/><Forces liste={o.forces} x={X} y={y} u={32} objet={a.objet} s={16}/>
    <Fleche x={X} y={17} dx={v * 34} dy={0} c={VERT}/></g></svg>;
}

const Legende = ({ a, D = DESSINS[a.serie] }) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 16px', fontSize: 14, color: KIT.txt2 }}>{D ? <D.Legende a={a}/> : <><span><b style={{ color: ORANGE }}>➜</b> force</span><span><b style={{ color: VERT }}>➜</b> vitesse</span><span><b style={{ color: TXT }}>●</b> positions à intervalles de temps égaux</span></>}</div>;

/** Le vrai mouvement et celui que donnerait un schéma, lancés ensemble. depart : le schéma montré d'abord. */
function Voir({ a, depart, onVu }) {
  const [o, setO] = useState(depart), [t, setT] = useState(() => (reduitMouvement() ? a.duree : 0)), [tour, setTour] = useState(0), image = useRef(0);
  const duree = a.duree * (a.ralenti || 1), fini = t >= a.duree, D = DESSINS[a.serie], Dessin = D?.Piste || Piste;
  const tours = D?.tours || 1;       // un circuit continue de fonctionner un moment après la fin de la comparaison
  useEffect(() => {
    if (reduitMouvement()) return undefined;
    let t0 = null;
    const pas = ms => { t0 ??= ms; const p = Math.min(tours, (ms - t0) / 1000 / duree); setT(p * a.duree); if (p < tours) image.current = requestAnimationFrame(pas); };
    image.current = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(image.current);
  }, [tour, a, duree, tours]);
  useEffect(() => { if (fini) onVu?.(); }, [fini, onVu]);
  const jouer = q => { setO(q); if (!reduitMouvement()) { setT(0); setTour(n => n + 1); } };
  const titre = { fontSize: 15, fontWeight: 800, margin: '0 0 3px', color: TXT };
  const essais = [...a.options, ...(a.plus || [])];
  return <div data-voir data-fini={fini ? 'oui' : 'non'}>
    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: a.axe === 'y' ? 'minmax(0, 1fr) minmax(0, 1fr)' : D ? 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))' : 'minmax(0, 1fr)', alignItems: 'end', maxWidth: D ? 1000 : 620, margin: '0 auto' }}>
      <div><p style={titre}>{a.vrai}</p><Dessin vrai a={a} o={vraie(a)} t={t} nom={a.vrai}/></div>
      <div><p style={titre}>{a.options.includes(o) ? `${D?.titre || 'Avec le schéma'} ${'ABC'[a.options.indexOf(o)]}` : `Sur une ${o.nom}`}</p><Dessin a={a} o={o} t={t} nom="Avec ce schéma"/></div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', margin: '6px auto 0', maxWidth: D ? 1000 : 620 }}><Legende a={a}/>
      <button type="button" data-rejouer onClick={() => jouer(o)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Rejouer</button></div>
    <p role="status" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.45, margin: '8px 0', minHeight: '4.4em' }}>{fini ? o.vu : ''}</p>
    <label style={{ display: 'grid', gap: 4, fontSize: 14.5, color: KIT.txt2 }}>Essayer autre chose :
      <select data-essais value={essais.indexOf(o)} onChange={e => jouer(essais[+e.target.value])} style={{ minHeight: 46, fontSize: 16, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, padding: '0 8px', width: '100%' }}>
        {essais.map((q, i) => <option key={i} value={i}>{i < a.options.length ? `${D?.titre ? 'Choix' : 'Schéma'} ${'ABC'[i]} : ${q.nom}` : q.nom[0].toUpperCase() + q.nom.slice(1)}</option>)}</select></label>
  </div>;
}

const guillemets = v => `«\u00a0${v}\u00a0»`;
const bloc = (fond, bord) => ({ margin: '0 0 8px', padding: '10px 12px', borderRadius: 12, background: fond, borderLeft: `4px solid ${bord}`, fontSize: 16, lineHeight: 1.5 });
function Comprendre({ a, rep }) {
  const l = rep && lireSelon(a, rep), i = l?.idee && a.idees[l.idee];
  return <div data-comprendre={l?.code || 'sans'}>
    {l?.code === 'juste' && <p style={bloc('#f0fdf4', VERT)}><b>Bon schéma, et bonne raison.</b></p>}
    {l?.code === 'fragile' && <p style={bloc('#f0fdf4', VERT)}><b>Bon schéma.</b> Mais la raison choisie ne va pas avec lui.</p>}
    {i && <div style={bloc('#fff7ed', ORANGE)}>
      <p style={{ margin: 0 }}>Beaucoup de gens pensent : <b>{guillemets(i.nom)}</b></p>
      <p style={{ margin: '6px 0 0' }}><b>Où cette idée marche : </b>{i.marche}</p>
      <p style={{ margin: '6px 0 0' }}><b>Pourquoi elle échoue ici : </b>{i.echoue}</p></div>}
    <p style={bloc('#eff6ff', BLEU)}>{a.garder}</p>
  </div>;
}

const Equation = ({ a }) => a.equation && <p data-equation style={{ fontSize: 18, fontWeight: 700, textAlign: 'center', margin: '4px 0 10px' }}>{a.equation}</p>;

// ---------- élève ----------
const Titre = ({ n, children }) => <h3 style={{ fontSize: 17, lineHeight: 1.4, margin: '14px 0 8px', color: BLEU }}>{n && <span style={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, borderRadius: 13, background: BLEU, color: '#fff', fontSize: 15, marginRight: 8 }}>{n}</span>}{children}</h3>;
export function EleveSelon({ a, revele, envoye, envoyer, ecrire }) {
  const essai = !envoyer;
  const [o, setO] = useState(null), [r, setR] = useState(null), [s, setS] = useState(null), [phase, setPhase] = useState(0), [vu, setVu] = useState(false);
  // la phrase avec ses mots s'écrit avant de voir les raisons proposées, pour ne pas la recopier ; elle est facultative
  const [mots, setMots] = useState(''), [passe, setPasse] = useState(false), phrase = mots.trim();
  const envoyerTout = envoyer && (async point => {
    await envoyer(point);
    if (!phrase || !ecrire) return;
    try { await ecrire(phrase); } catch (e) { if (e?.statut !== 404) throw new Error('Ton choix est parti, mais pas ta phrase : réessaie.'); }
  });
  const pret = o !== null && passe && r !== null && s !== null, env = useEnvoi(envoyerTout, pret ? JSON.stringify({ o, r, s, t: phrase }) : null, envoye);
  const montre = essai ? phase > 0 : revele, rep = essai ? { o, r, s, t: phrase } : env.parti ? JSON.parse(env.parti) : null;
  const haut = useRef(null), signaler = useMemo(() => () => setVu(true), []);
  const avancer = p => { setPhase(p); setTimeout(() => haut.current?.scrollIntoView({ block: 'start', behavior: reduitMouvement() ? 'auto' : 'smooth' }), 30); };
  const recommencer = () => { setO(null); setR(null); setS(null); setMots(''); setPasse(false); setVu(false); avancer(0); };
  const ligne = actif => ({ ...styleBouton(actif, BLEU), minHeight: 48, width: '100%', textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal', fontSize: 16, lineHeight: 1.35, padding: '8px 12px' });
  const manque = o === null ? 'Choisis un schéma' : r === null ? 'Choisis une raison' : 'Es-tu sûr de toi ?';
  return <div data-sim-direct="selon" ref={haut} style={{ scrollMarginTop: 8 }}>
    <p style={{ fontSize: 17, lineHeight: 1.45, margin: '10px 0' }}>{a.enonce}</p>
    <Equation a={a}/>
    {!montre && <>
      <Situation a={a}/>
      <Titre n="1">{a.question}</Titre>
      <div role="radiogroup" aria-label={a.question} style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))' }}>
        {a.options.map((q, i) => <button key={i} type="button" role="radio" aria-checked={o === i} data-schema={i} aria-label={`Schéma ${'ABC'[i]} : ${q.nom}${q.fils ? `, lampe : ${q.mots[0]}` : ''}`} onClick={() => setO(i)}
          style={{ position: 'relative', padding: '4px 8px', borderRadius: 12, border: `3px solid ${o === i ? BLEU : KIT.bord}`, background: o === i ? '#eff6ff' : '#fff', cursor: 'pointer', font: 'inherit', maxWidth: 330, width: '100%', margin: '0 auto' }}>
          <b style={{ position: 'absolute', left: 10, top: 6, fontSize: 16, color: BLEU }}>{'ABC'[i]}</b><Schema a={a} o={q}/>
          {q.forces?.length === 0 && <span style={{ position: 'absolute', right: 12, bottom: 6, fontSize: 14.5, fontWeight: 700, color: ORANGE }}>aucune force</span>}</button>)}
      </div>
      <p style={{ fontSize: 14, color: KIT.txt2, margin: '6px 0 0' }}>{a.note || 'Chaque flèche est une force. Le mot dit ce qui l’exerce, ou son sens.'}</p>
      {o !== null && <><Titre n="2">Pourquoi, avec tes mots ?</Titre>
        <textarea data-mots value={mots} onChange={e => setMots(e.target.value)} maxLength={160} rows={2} aria-label="Pourquoi, avec tes mots ?" placeholder="Une phrase suffit."
          style={{ width: '100%', boxSizing: 'border-box', fontSize: 16, lineHeight: 1.4, fontFamily: 'inherit', padding: '10px 12px', borderRadius: 12, border: `2px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, resize: 'vertical' }}/>
        {!essai && <p style={{ fontSize: 14, color: KIT.txt2, margin: '4px 0 0' }}>Ta phrase pourra être montrée au tableau, sans ton nom.</p>}
        {!passe && <button type="button" data-mots-suite onClick={() => setPasse(true)} style={{ ...styleBouton(!!phrase, BLEU), width: '100%', minHeight: 48, fontSize: 16, marginTop: 8 }}>{phrase ? 'Continuer' : 'Je ne sais pas le dire'}</button>}</>}
      {o !== null && passe && <><Titre n="3">La raison la plus proche ?</Titre>
        <div role="radiogroup" aria-label="Pourquoi ?" style={{ display: 'grid', gap: 6 }}>{a.raisons.map((q, i) => <button key={i} type="button" role="radio" aria-checked={r === i} data-raison={i} onClick={() => setR(i)} style={ligne(r === i)}>{q.txt}</button>)}</div></>}
      {o !== null && passe && r !== null && <><Titre n="4">Tu hésites ?</Titre>
        <div role="radiogroup" aria-label="Tu hésites ?" style={{ display: 'flex', gap: 8 }}>{[[1, 'Non, c’est sûr'], [0, 'Oui, j’hésite']].map(([v, txt]) => <button key={v} type="button" role="radio" aria-checked={s === v} data-sur={v} onClick={() => setS(v)} style={{ ...ligne(s === v), flex: 1, textAlign: 'center', justifyContent: 'center' }}>{txt}</button>)}</div></>}
      {(o === null || passe || env.deja) && (essai ? <button type="button" data-voir-suite onClick={() => avancer(1)} disabled={!pret} style={{ ...styleBouton(true, pret ? VERT : '#64748b'), width: '100%', minHeight: 52, fontSize: 17, marginTop: 12 }}>{pret ? 'Voir ce qui se passe' : manque.replace('Es-tu sûr de toi', 'Tu hésites')}</button>
        : <><BoutonEnvoi env={env} pret={pret} vide={manque.replace('Es-tu sûr de toi', 'Tu hésites')} point={() => coderSelon(a, { o, r, s })}/>
          {env.deja && <p data-voisin style={{ margin: '0 0 8px', padding: '10px 12px', borderRadius: 12, background: '#eff6ff', fontSize: 15, lineHeight: 1.45 }}>Quand ton professeur le demande, convaincs ton voisin ou ta voisine. Tu peux changer ta réponse jusqu’à la correction.</p>}</>)}
    </>}
    {montre && <>
      <Titre>Ce qui se passe{rep ? ', et ce que donnerait ton schéma' : ''}</Titre>
      <Voir a={a} depart={rep ? a.options[rep.o] : a.options.find(q => q.suivi)} onVu={signaler}/>
      {rep?.t && <p data-mes-mots style={{ margin: '8px 0', padding: '10px 12px', borderRadius: 12, background: '#eff6ff', lineHeight: 1.45 }}>Tu avais écrit : <b>« {rep.t} »</b></p>}
      {(!essai || phase > 1) && <><Titre>Comprendre</Titre><Comprendre a={a} rep={rep}/></>}
      {essai && (phase === 1
        ? <button type="button" data-comprendre-suite onClick={() => setPhase(2)} disabled={!vu} style={{ ...styleBouton(true, vu ? VERT : '#64748b'), width: '100%', minHeight: 52, fontSize: 17, marginTop: 12 }}>{vu ? 'Comprendre pourquoi' : 'Regarde jusqu’au bout'}</button>
        : <button type="button" onClick={recommencer} style={{ ...stylePetitBouton(false), minHeight: 48, width: '100%', fontSize: 15 }}>Recommencer</button>)}
    </>}
  </div>;
}

// ---------- professeur ----------
// Les comptes de la situation précédente (sans noms), gardés sur l'appareil le temps de la séance : pour montrer l'évolution
const memoire = (seance, cle) => `selon|${seance}|${cle}`;
const lireMemoire = (seance, cle) => { try { return JSON.parse(sessionStorage.getItem(memoire(seance, cle))); } catch { return null; } };
function Garder({ seance, cle, total, suivi }) {
  useEffect(() => { if (seance && total) { try { sessionStorage.setItem(memoire(seance, cle), JSON.stringify({ total, suivi })); } catch { /* stockage refusé : pas de comparaison */ } } }, [seance, cle, total, suivi]);
  return null;
}
const nomCourt = a => a.nom.replace(/^\d\. /, '').replace(/ \(.*/, '');
// Les phrases des élèves, sans nom : affichées seulement si le professeur le demande (elles se voient au tableau), et masquables une à une
function Phrases({ lire }) {
  const [ouvert, setOuvert] = useState(false), [recu, setRecu] = useState(null), [masquees, setMasquees] = useState([]);
  useEffect(() => {
    if (!ouvert) return undefined;
    let vivant = true;
    const tour = () => lire().then(r => { if (vivant) setRecu(r); }).catch(() => {});
    tour(); const t = setInterval(tour, 3000);
    return () => { vivant = false; clearInterval(t); };
  }, [ouvert, lire]);
  const bouton = { ...stylePetitBouton(false), minHeight: 44 };
  if (!ouvert) return <button type="button" data-phrases onClick={() => setOuvert(true)} style={{ ...styleBouton(false), minHeight: 44 }}>Lire leurs phrases (visibles au tableau)</button>;
  return <div data-liste-phrases style={{ display: 'grid', gap: 6 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><b style={{ color: BLEU }}>Avec leurs mots</b>
      <button type="button" onClick={() => setOuvert(false)} style={bouton}>Cacher</button></div>
    {recu && recu.recues < 3 && <p style={{ margin: 0, color: KIT.txt2 }}>Les phrases s’affichent à partir de 3 ({recu.recues} pour l’instant).</p>}
    {recu?.phrases.map((t, i) => (masquees.includes(t) ? null : <div key={`${i}|${t}`} data-phrase style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '4px 4px 4px 12px' }}>
      <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>« {t} »</span><button type="button" aria-label={`Masquer la phrase : ${t}`} onClick={() => setMasquees(m => [...m, t])} style={{ ...bouton, flex: 'none' }}>Masquer</button></div>))}
  </div>;
}
export function ClasseSelon({ a, seance, lirePhrases, ...p }) {
  const fictifs = useMemo(() => exemplesSelon(a), [a]), ok = vraie(a);
  const fictifsApres = useMemo(() => exemplesApres(a), [a]);
  const lus = traces => bilanSelon(a, paires(traces).map(t => decoderSelon(a, t)));
  const avant = serieDe(a).slice(0, serieDe(a).indexOf(a)).map(b => {
    const m = p.exemple ? bilanSelon(b, exemplesSelon(b).map(t => decoderSelon(b, t))) : lireMemoire(seance, b.cle);
    return m && { cle: b.cle, nom: nomCourt(b), ...m };
  }).filter(Boolean);
  return <CadreClasse {...p} titre={<>{a.enonce} {a.question}</>} nomVoir="Montrer les idées de la classe" fictifs={fictifs} fictifsApres={fictifsApres} debat
    visuel={({ tous, points, zone, premier }) => {
      const b = lus(tous), v1 = premier && lus(premier);
      return <div style={{ minWidth: 0, display: 'grid', gap: 14, alignContent: 'start' }}>
        <Equation a={a}/>
        {!points && !zone && <Situation a={a}/>}
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))' }}>
          {a.options.map((q, i) => <div key={i} data-schema-classe style={{ border: `3px solid ${zone && q === ok ? VERT : KIT.bord}`, borderRadius: 14, padding: '6px 10px', background: zone && q === ok ? '#f0fdf4' : '#fff' }}>
            <b style={{ fontSize: 20, color: BLEU }}>{'ABC'[i]}{zone && q === ok ? ' ✓' : ''}</b><Schema a={a} o={q}/>
            <div style={{ textAlign: 'center', fontWeight: 800, fontSize: 'clamp(17px, 1.6vw, 24px)', minHeight: '1.4em' }}>{points && b.total ? `${v1 ? `${v1.options[i]} → ` : ''}${b.options[i]} élève${b.options[i] > 1 ? 's' : ''}` : q.forces?.length === 0 ? 'aucune force' : ''}</div></div>)}
        </div>
        {p.avecCartes && !points && !zone && <div data-lettres style={{ fontSize: 'clamp(16px, 1.4vw, 21px)', lineHeight: 1.5 }}><b>Avec des cartes : d’abord le schéma, puis la raison.</b>
          {a.raisons.map((q, i) => <div key={i}><b style={{ color: BLEU }}>{'ABCD'[i]}</b> {q.txt}</div>)}
          <div><b>Sûr·e ?</b> <b style={{ color: BLEU }}>A</b> oui · <b style={{ color: BLEU }}>B</b> j’hésite</div></div>}
        {zone && <Voir key={a.cle} a={a} depart={a.options[b.idees.find(x => x.nb)?.o ?? a.options.findIndex(q => q.suivi)]}/>}
      </div>;
    }}>
    {({ tous, points, zone, premier, enDiscussion }) => {
      const b = lus(tous), v1 = premier && lus(premier);
      const petit = { margin: 0, fontWeight: 800, color: BLEU };
      return <div data-bilan-sim style={{ display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.45 }}>
        {!p.exemple && <Garder seance={seance} cle={a.cle} total={b.total} suivi={b.suivi}/>}
        {!points && !zone && !enDiscussion && <p style={{ margin: 0 }}>Chacun choisit un schéma, puis dit pourquoi.</p>}
        {enDiscussion && <div data-discussion style={{ background: '#eff6ff', border: `2px solid ${BLEU}`, borderRadius: 14, padding: '12px 14px', fontSize: 'clamp(18px, 1.8vw, 26px)', fontWeight: 800, lineHeight: 1.4 }}>Trouve un voisin ou une voisine qui n’a pas choisi comme toi, et défends ton choix.<div style={{ fontSize: '.75em', fontWeight: 600, marginTop: 6 }}>Si tu changes d’avis, change ta réponse sur ton téléphone.</div></div>}
        {v1 && points && b.total > 0 && <div data-avant-apres style={{ background: '#eff6ff', borderRadius: 12, padding: '10px 12px', display: 'grid', gap: 8 }}><p style={petit}>{zone ? 'Bon schéma : avant et après la discussion' : 'Après la discussion'}</p>
          {zone ? <><Barre titre="Avant" nb={v1.juste + v1.fragile} total={v1.total}/><Barre titre="Après" nb={b.juste + b.fragile} total={b.total}/></>
            : <p style={{ margin: 0 }}>Les nombres sous chaque schéma montrent l’avant et l’après.</p>}</div>}
        {points && !zone && b.total > 0 && <><p style={petit}>Leurs raisons</p>{a.raisons.map((q, i) => <Barre key={i} titre={q.txt} nb={b.raisons[i]} total={b.total} couleur={BLEU}/>)}
          <p style={{ margin: 0 }}><b>{v1 ? 'Encore une question avant la réponse : ' : 'À faire débattre avant la réponse : '}</b>{a.debat}</p></>}
        {lirePhrases && !p.exemple && <Phrases lire={lirePhrases}/>}
        {zone && <>
          {b.total > 0 && <><Barre titre="Bon schéma et bonne raison" nb={b.juste} total={b.total}/>{b.fragile > 0 && <Barre titre="Bon schéma, mais une autre raison" nb={b.fragile} total={b.total} couleur="#ca8a04"/>}
            {b.idees.filter(x => x.nb).map(x => <div key={x.o}><Barre titre={guillemets(a.idees[x.idee].nom)} nb={x.nb} total={b.total} couleur={ORANGE}/><span style={{ fontSize: 14.5, color: KIT.txt2 }}>dont {x.surs} sans hésiter</span></div>)}</>}
          {avant.length > 0 && b.total > 0 && <div data-evolution style={{ background: '#eff6ff', borderRadius: 12, padding: '10px 12px', display: 'grid', gap: 8 }}><p style={petit}>{SUIVI[a.serie]}</p>
            {[...avant, { cle: a.cle, nom: nomCourt(a), total: b.total, suivi: b.suivi }].map(x => <Barre key={x.cle} titre={x.nom} nb={x.suivi} total={x.total} couleur={ORANGE}/>)}</div>}
          <p style={{ margin: 0 }}>{a.garder}</p>
          {a.reponse && <p style={{ margin: 0 }}><b>{a.debat}</b> {a.reponse}</p>}</>}
      </div>;
    }}
  </CadreClasse>;
}
