import { useRef, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton } from '../commun';
import { TYPES } from '../interactifListe';
import CarteSerie from './CarteSerie';

// ====================================================
//  « Questions interactives » par type d'activité : une carte dessinée par type, puis la liste du type choisi.
// ====================================================
const BLEU = '#0b4f94', VERT = '#15803d', ORANGE = '#d97706', ROUGE = '#b91c1c', ENCRE = '#334155';
const GESTES = {
  doigt: 'Toucher le bon endroit d’un schéma',
  pari: 'Tracer la courbe avant de la voir',
  invisible: 'Remplir un bécher, ion par ion',
  rate: 'Trouver l’erreur derrière la courbe',
  robot: 'Écrire un protocole qu’un robot exécute',
  charge: 'Deviner ce qui agit sans être vu',
  selon: 'Prédire, puis confronter à l’expérience',
  encore: 'Trier : quand une idée marche, quand elle trompe',
  bilan: 'Cinq questions au début, cinq à la fin',
};
const COURTS = 8;

const trait = { fill: 'none', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' };
const AXES = <path d="M14 8 V54 H90" stroke={ENCRE} {...trait}/>;
const DESSINS = {
  doigt: <>{AXES}<path d="M18 48 C32 46 36 18 50 18 S70 40 86 42" stroke={BLEU} {...trait}/>
    <circle cx="50" cy="18" r="9" stroke={ORANGE} {...trait}/>
    <path d="M50 24 V42 l-5 -4 q-5 -2 -3 4 l10 16 h16 l3 -18 q0 -5 -5 -5 l-9 -2 V24 q-3.5 -5 -7 0 Z" fill="#fff" stroke={ENCRE} strokeWidth="2.5" strokeLinejoin="round"/></>,
  pari: <>{AXES}<path d="M18 50 C28 30 36 24 48 22" stroke={BLEU} {...trait}/><path d="M48 22 C56 21 62 21 68 21" stroke={ORANGE} {...trait} strokeDasharray="2 6"/>
    <path d="M70 34 L86 12 l7 5 -16 22 -9 4 Z" fill="#fde68a" stroke={ENCRE} strokeWidth="2.5" strokeLinejoin="round"/></>,
  invisible: <><path d="M28 10 V52 q0 6 6 6 H66 q6 0 6 -6 V10" stroke={ENCRE} {...trait}/><path d="M30 26 H70 V52 q0 4 -4 4 H34 q-4 0 -4 -4 Z" fill="#dbeafe"/>
    {[[40, 36, BLEU], [57, 33, ORANGE], [50, 48, VERT], [63, 47, BLEU], [38, 49, ORANGE]].map(([x, y, c]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={c}/>)}</>,
  rate: <>{AXES}<path d="M18 50 C34 48 40 40 48 30" stroke={BLEU} {...trait}/><path d="M48 30 L56 46 L64 14 C70 12 78 12 86 12" stroke={ROUGE} {...trait}/>
    <circle cx="68" cy="40" r="10" fill="#fff" stroke={ENCRE} strokeWidth="3"/><path d="M75 47 L84 56" stroke={ENCRE} {...trait}/><path d="M64 36 l8 8 m0 -8 l-8 8" stroke={ROUGE} {...trait}/></>,
  robot: <><path d="M36 10 V16" stroke={ENCRE} {...trait}/><circle cx="36" cy="8" r="4" fill={ORANGE}/>
    <rect x="18" y="16" width="36" height="28" rx="8" fill="#dbeafe" stroke={ENCRE} strokeWidth="3"/><circle cx="29" cy="29" r="4" fill={BLEU}/><circle cx="43" cy="29" r="4" fill={BLEU}/>
    <path d="M28 44 V56 M44 44 V56 M54 34 L68 38" stroke={ENCRE} {...trait}/><path d="M68 24 V50 q0 5 5 5 h8 q5 0 5 -5 V24" stroke={ENCRE} {...trait}/><path d="M70 40 H84 V50 q0 3 -3 3 H73 q-3 0 -3 -3 Z" fill="#93c5fd"/></>,
  charge: <><rect x="10" y="18" width="30" height="30" rx="5" fill="#e2e8f0" stroke={ENCRE} strokeWidth="3"/>
    <path d="M21 29 q0 -6 6 -5 q6 2 1 8 q-3 2 -3 5 M25 43 v.5" stroke={ENCRE} {...trait}/>
    <circle cx="78" cy="33" r="10" fill={ORANGE}/><path d="M74 33 h8 m-4 -4 v8" stroke="#fff" {...trait}/><path d="M66 33 H48 m7 -6 l-7 6 7 6" stroke={ROUGE} {...trait}/></>,
  selon: <><path d="M10 12 q0 -5 5 -5 H48 q5 0 5 5 V30 q0 5 -5 5 H28 L18 44 V35 H15 q-5 0 -5 -5 Z" fill="#fff" stroke={BLEU} strokeWidth="3" strokeLinejoin="round"/>
    <path d="M90 28 q0 -5 -5 -5 H62 q-5 0 -5 5 V46 q0 5 5 5 H74 L82 59 V51 H85 q5 0 5 -5 Z" fill="#dcfce7" stroke={VERT} strokeWidth="3" strokeLinejoin="round"/>
    <path d="M26 17 q0 -6 6 -5 q6 2 1 8 q-2 2 -2 4 M31 29 v.5" stroke={BLEU} {...trait}/><path d="M67 37 l5 5 9 -10" stroke={VERT} {...trait}/></>,
  encore: <><rect x="8" y="12" width="36" height="40" rx="7" fill="#dcfce7" stroke={VERT} strokeWidth="3"/><path d="M17 32 l7 7 12 -15" stroke={VERT} {...trait}/>
    <rect x="56" y="12" width="36" height="40" rx="7" fill="#ffedd5" stroke={ORANGE} strokeWidth="3"/><path d="M66 24 l16 16 m0 -16 l-16 16" stroke={ORANGE} {...trait}/></>,
  bilan: <><path d="M10 54 H92" stroke={ENCRE} {...trait}/><rect x="18" y="14" width="22" height="40" rx="3" fill={ORANGE}/><rect x="60" y="40" width="22" height="14" rx="3" fill={BLEU}/>
    <path d="M45 24 H60 m-6 -6 l6 6 -6 6" stroke={ENCRE} {...trait}/></>,
};
const Vignette = ({ type, l = 100 }) => <svg aria-hidden="true" viewBox="0 0 100 64" width={l} height={l * 0.64} style={{ maxWidth: '100%' }}>{DESSINS[type]}</svg>;

export default function InteractivesParType({ type, setType, liste, niveau, prof, choisies, basculer, basculerGroupe, essayer }) {
  const [tout, setTout] = useState(false), haut = useRef(null);
  const ouvrir = k => { setType(k); setTout(false); setTimeout(() => haut.current && haut.current.scrollIntoView({ block: 'nearest' }), 30); };
  if (!type) return (
    <div ref={haut} data-types style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10, scrollMarginTop: 84 }}>
      {Object.entries(TYPES).map(([k, nom]) => {
        const n = liste.filter(a => a.type === k).length;
        return n ? <button key={k} type="button" data-puce-type={k} onClick={() => ouvrir(k)}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textAlign: 'center', padding: '12px 8px 10px', background: '#fff', border: `1.5px solid ${KIT.bord}`, borderRadius: 16, font: 'inherit', color: KIT.txt, cursor: 'pointer', lineHeight: 1.3 }}>
          <Vignette type={k}/>
          <b style={{ fontSize: 15.5, color: BLEU }}>{nom}</b>
          <span style={{ fontSize: 13, color: KIT.txt2 }}>{GESTES[k]}</span>
          <span style={{ marginTop: 'auto', fontSize: 12.5, fontWeight: 800, color: KIT.txt2, background: '#f1f5f9', borderRadius: 999, padding: '2px 10px' }}>{n} {k === 'selon' ? 'situation' : 'activité'}{n > 1 ? 's' : ''}</span>
        </button> : null;
      })}
    </div>);
  const l = liste.filter(a => a.type === type);
  // « Selon vous » : une carte par série, pas une ligne par situation
  const series = type === 'selon' ? [...new Set(l.map(a => a.sim.serie))].map(k => ({ k, liste: l.filter(a => a.sim.serie === k) })) : [];
  return (
    <section ref={haut} data-groupe={type} aria-label={TYPES[type]} style={{ display: 'grid', gap: 8, scrollMarginTop: 84 }}>
      <button type="button" data-retour-types onClick={() => ouvrir('')} style={{ ...stylePetitBouton(false), minHeight: 44, justifySelf: 'start' }}>‹ Tous les types</button>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', background: '#eff6ff', borderRadius: 16, padding: 12 }}>
        <span style={{ flex: 'none' }}><Vignette type={type} l={92}/></span>
        <div style={{ minWidth: 0, lineHeight: 1.35 }}><h3 style={{ margin: 0, fontSize: 18, color: BLEU }}>{TYPES[type]}</h3><span style={{ fontSize: 14, color: KIT.txt2 }}>{GESTES[type]}</span></div>
      </div>
      {!series.length && l.length > 1 && <button type="button" data-essayer-suite onClick={() => essayer(l, 0)} style={{ ...styleBouton(true, BLEU), minHeight: 48 }}>Essayer à la suite ({l.length})</button>}
      {!l.length && <p style={{ margin: 0, color: KIT.txt2 }}>Aucune activité de ce type à ce niveau pour l’instant.</p>}
      {series.map(x => <CarteSerie key={x.k} serie={x.k} liste={x.liste} prof={prof} choisies={choisies} basculer={basculerGroupe} essayer={q => essayer(q, 0)}/>)}
      {!series.length && <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>
        {(tout ? l : l.slice(0, COURTS)).map((a, i) => {
          const choisie = choisies.includes(a.cle);
          return <li key={a.id} data-activite={a.type} style={{ display: 'flex', gap: 6, alignItems: 'center', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 12, padding: '4px 4px 4px 0' }}>
            <button type="button" data-essayer onClick={() => essayer(l, i)} style={{ flex: 1, minWidth: 0, minHeight: 48, textAlign: 'left', background: 'none', border: 'none', font: 'inherit', color: KIT.txt, cursor: 'pointer', padding: '4px 4px 4px 12px', lineHeight: 1.35 }}>
              <b style={{ fontSize: 15 }}>{a.nom}</b>{!niveau && <span style={{ display: 'block', fontSize: 13.5, color: KIT.txt2 }}>{a.niveaux.join(', ')}</span>}
            </button>
            {prof ? <button type="button" data-choisir aria-pressed={choisie} aria-label={`${choisie ? 'Retirer de' : 'Ajouter à'} ma séance : ${a.nom}`} onClick={() => basculer(a.cle)} style={{ ...stylePetitBouton(choisie, VERT), minHeight: 48, minWidth: 48, flex: 'none', fontSize: choisie ? 14 : 22 }}>{choisie ? '✓' : '+'}</button>
              : <span aria-hidden="true" style={{ padding: '0 10px', color: KIT.txt2 }}>›</span>}
          </li>;
        })}
      </ul>}
      {!series.length && l.length > COURTS && <button type="button" data-tout onClick={() => setTout(v => !v)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>{tout ? 'Réduire' : `Voir les ${l.length - COURTS} autres`}</button>}
    </section>);
}
