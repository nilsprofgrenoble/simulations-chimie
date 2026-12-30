import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { Pic } from './Pictos';
import * as M from './formuleModele';
import { SPECS } from './simulations/isolerChapitres';
import './FormulePliee.css';

// ====================================================
//  LA FORMULE QUI SE PLIE : on touche une grandeur, la même opération s'applique aux deux côtés ; un geste interdit résiste et
//  dit pourquoi. Brique réutilisable (2de au BTS) : <FormulePliee relations={['p_B = p_A + ρ·g·h', 'n = m/M']} />.
//  Modèle : formuleModele.js (testé). Rien n'est enregistré ni envoyé.
// ====================================================
const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Sym = ({ s }) => { const [a, b] = s.split('_'); return <i className="fp-sym">{a}{b && <sub>{b}</sub>}</i>; };
const classes = (...l) => l.filter(Boolean).join(' ');
const marques = o => classes(o.rouge && 'fp-rouge', o.barre && 'fp-barre');

// Dessin d'une expression. agir(cible, élément) : présent seulement sur le côté que l'on peut toucher.
function Expression({ e, x, agir, dans, neuf, rang }) {
  return e.map((t, ti) => {
    const it = rang ?? ti;
    const facteur = (f, lieu, i, seulDansSonEtage) => {
      const toucher = l => ev => agir({ t: it, lieu: l, i, dans }, ev.currentTarget);
      const nouveau = neuf && (f === neuf.f || t.num === neuf.num);
      if (f.g && agir && !dans && !M.contient(f.g, x)) {          // une parenthèse sans la grandeur cherchée se touche d'un bloc
        return <button type="button" className={classes('fp-puce', 'fp-bloc', marques(f))} data-cible={`${lieu}-${it}-${i}`} data-neuf={nouveau || undefined} onClick={toucher(lieu)}><span className="fp-par">(</span><Expression e={f.g} x={x} rang={it}/><span className="fp-par">)</span></button>;
      }
      if (f.g) {
        const par = !seulDansSonEtage || f.rouge;
        return <span className={classes('fp-groupe', marques(f))} data-neuf={nouveau || undefined}>{par && <span className="fp-par">(</span>}<Expression e={f.g} x={x} agir={agir} dans rang={it} neuf={neuf}/>{par && <span className="fp-par">)</span>}</span>;
      }
      if (f.r) return <span className={classes('fp-racine', marques(f))} data-neuf={nouveau || undefined}><span aria-label="racine carrée de">√</span><span className="fp-sous"><Expression e={f.r} x={x}/></span></span>;
      const corps = f.v !== undefined ? <Sym s={f.v}/> : <span>{f.n}</span>;
      const carreApart = agir && !dans && f.p === 2 && f.v === x && lieu === 'num';
      const exposant = f.p === 2 && (carreApart
        ? <button type="button" className="fp-exp" data-cible={`exp-${it}`} aria-label="le carré" onClick={toucher('exp')}>2</button>
        : <sup>2</sup>);
      const classe = classes(f.v === x && 'fp-x', marques(f));
      return <span className={classes('fp-facteur', marques(f))} data-neuf={nouveau || undefined}>
        {agir && !(f.n === '1' && e.length === 1) ? <button type="button" className={classes('fp-puce', classe)} data-cible={`${lieu}-${it}-${i}${dans ? '-dans' : ''}`} onClick={toucher(lieu)}>{corps}{!carreApart && exposant}</button>
          : <span className={classes('fp-mot', classe)}>{corps}{exposant}</span>}
        {carreApart && exposant}
      </span>;
    };
    const etage = (l, lieu) => (l.length ? l.map((f, i) => <span key={i} className="fp-suite">{i > 0 && <span className="fp-op">×</span>}{facteur(f, lieu, i, l.length === 1)}</span>) : <span className="fp-mot">1</span>);
    const signe = t.s < 0 ? '−' : ti > 0 ? '+' : '';
    return <span key={ti} className={classes('fp-terme', marques(t))}>
      {signe && (agir && !dans && t.s < 0 && e.length === 1
        ? <button type="button" className="fp-puce fp-signe" data-cible={`signe-${it}`} aria-label="signe moins" onClick={ev => agir({ t: it, lieu: 'signe' }, ev.currentTarget)}>−</button>
        : <span className="fp-op">{signe}</span>)}
      {t.den.length ? <span className="fp-frac"><span>{etage(t.num, 'num')}</span><span>{etage(t.den, 'den')}</span></span> : etage(t.num, 'num')}
    </span>;
  });
}

export function Egalite({ etat, agir, neuf, refuser }) {
  const cote = c => <div className={classes('fp-cote', etat.cote === c && agir && 'fp-actif')} data-cote={c}
    onClick={agir && etat.cote !== c ? ev => ev.target.closest('.fp-mot') && refuser(ev.target.closest('.fp-mot')) : undefined}>
    <Expression e={etat[c]} x={etat.x} agir={agir && etat.cote === c ? agir : undefined} neuf={neuf}/></div>;
  return <div className="fp-egalite">{cote('g')}<span className="fp-egal">=</span>{cote('d')}</div>;
}

const AIDE = x => <>Objectif : écrire <b><Sym s={x}/> = …</b> Touchez ce qui doit partir en premier.</>;
const AVEC_INDICES = t => t.split(/([A-Za-zΔΦρσελθηω]+_[A-Za-z0-9]+)/).map((p, i) => (p.includes('_') ? <Sym key={i} s={p}/> : p));

export function FormulePliee({ relations }) {
  const [r, setR] = useState(0), relation = relations[r] || relations[0];
  const rel = M.lireRelation(relation), liste = M.inconnues(rel);
  const [x, setX] = useState(null), cherche = x && liste.includes(x) ? x : liste[liste.length - 1];
  const [choisir, setChoisir] = useState(false);
  const depart = () => ({ etat: M.debut(rel, cherche), copie: [], dit: null, neuf: null, attente: null });
  const [jeu, setJeu] = useState(depart), cle = `${relation}|${cherche}`, [vue, setVue] = useState(cle);
  if (vue !== cle) { setVue(cle); setJeu(depart()); }           // nouvelle relation ou nouvelle inconnue : on repart de la formule
  const { etat, copie, dit, neuf, attente } = vue === cle ? jeu : depart();
  const origine = useRef(null), scene = useRef(null), fin = M.fini(etat);

  // la grandeur déplacée part de l'endroit touché et rejoint sa nouvelle place
  useLayoutEffect(() => {
    const o = origine.current; origine.current = null;
    if (!o || !neuf || calme()) return;
    scene.current?.querySelectorAll('[data-neuf]').forEach(el => {
      const b = el.getBoundingClientRect();
      el.animate([{ transform: `translate(${o.left - b.left}px, ${o.top - b.top}px) scale(1.25)`, color: '#c2300f' }, { transform: `translate(${(o.left - b.left) / 2}px, ${(o.top - b.top) / 2 - 34}px) scale(1.25)`, color: '#c2300f', offset: .5 }, { transform: 'none' }], { duration: 650, easing: 'ease-in-out' });
    });
  }, [neuf]);

  const secouer = el => { if (!calme()) el.animate([0, -9, 8, -6, 4, 0].map(d => ({ transform: `translateX(${d}px)` })), { duration: 380 }); };
  const jouer = (cible, res, el) => {
    origine.current = el?.getBoundingClientRect() || null;
    const f = res.op.quoi && !Array.isArray(res.op.quoi) ? res.op.quoi : null;
    setJeu({ etat: res.etat, copie: [...copie, { dit: res.dit, avant: etat, ligne: M.ecriture(etat, cible, res.op), apres: res.etat }], dit: { ok: true, texte: res.dit }, neuf: { f, num: res.op.k === 'soustraire' || res.op.k === 'ajouter' ? res.op.quoi[0].num : null }, attente: null });
  };
  const agir = (cible, el) => {
    const res = M.toucher(etat, cible);
    if (!res.ok) { secouer(el); setJeu({ ...jeu, dit: { ok: false, texte: res.dit }, neuf: null, attente: null }); return; }
    const choix = choisir && M.choixOperation(res.op);
    if (choix) setJeu({ ...jeu, dit: null, neuf: null, attente: { cible, res, el, choix } });
    else jouer(cible, res, el);
  };
  const operation = (k, bouton) => {
    if (k === attente.res.op.k) return jouer(attente.cible, attente.res, attente.el);
    secouer(bouton); setJeu({ ...jeu, dit: { ok: false, texte: M.refusOperation(k, attente.res.op) } });
  };
  const retour = () => { const p = copie[copie.length - 1]; setJeu({ etat: p.avant, copie: copie.slice(0, -1), dit: null, neuf: null, attente: null }); };
  const refuser = el => { secouer(el); setJeu({ ...jeu, dit: { ok: false, texte: `Rien à retirer de ce côté : la grandeur cherchée est de l’autre côté du signe égal.` }, neuf: null }); };
  const resultat = fin && { ...etat, g: etat[etat.cote], d: etat[etat.cote === 'g' ? 'd' : 'g'] };

  return (
    <div className="fp" data-formule-pliee>
      <div className="fp-reglages">
        {relations.length > 1 && <label>Relation
          <select value={r} onChange={e => { setR(Number(e.target.value)); setX(null); }}>
            {relations.map((s, i) => <option key={s} value={i}>{s.replace(/_/g, '')}</option>)}
          </select></label>}
        <div role="group" aria-label="Grandeur cherchée" className="fp-cherche"><span>Je cherche</span>
          {liste.map(s => <button key={s} type="button" data-cherche={s} aria-pressed={s === cherche} onClick={() => setX(s)}><Sym s={s}/></button>)}
        </div>
      </div>
      <div ref={scene} className="fp-scene">
        <Egalite etat={etat} agir={fin ? undefined : agir} neuf={neuf} refuser={refuser}/>
      </div>
      <div role="status" className={classes('fp-dit', dit && (dit.ok ? 'fp-oui' : 'fp-non'))} data-dit={dit ? (dit.ok ? 'oui' : 'non') : ''}>
        {attente && <><b>Que fait-on des deux côtés ?</b>
          <span className="fp-choix">{attente.choix.map(c => <button key={c.k} type="button" data-operation={c.k} onClick={e => operation(c.k, e.currentTarget)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>{AVEC_INDICES(c.nom)}</button>)}</span></>}
        {dit ? <span>{AVEC_INDICES(dit.texte)}</span> : !attente && <span>{AIDE(cherche)}</span>}
      </div>
      {fin && <div className="fp-fin" data-fin><b><Pic n="check"/><span><Sym s={cherche}/> est isolée.</span></b><Egalite etat={resultat}/></div>}
      <div className="fp-boutons">
        <button type="button" onClick={retour} disabled={!copie.length} style={{ ...stylePetitBouton(false), minHeight: 44, opacity: copie.length ? 1 : .45 }}>Annuler un geste</button>
        <button type="button" data-recommencer onClick={() => setJeu(depart())} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Recommencer</button>
        {relations.length > 1 && <button type="button" data-suivante onClick={() => { setR((r + 1) % relations.length); setX(null); }} style={{ ...styleBouton(true, '#0b4f94'), minHeight: 44 }}>Formule suivante</button>}
      </div>
      <label className="fp-niveau"><input type="checkbox" checked={choisir} onChange={e => { setChoisir(e.target.checked); setJeu({ ...jeu, attente: null }); }}/> Plus difficile : je choisis aussi l’opération</label>
      {copie.length > 0 && <div className="fp-copie"><h4>Sur la copie</h4>
        <ol>{copie.map((p, i) => <li key={i}><p>{AVEC_INDICES(p.dit)}</p><Egalite etat={p.ligne}/><Egalite etat={p.apres}/></li>)}</ol></div>}
    </div>);
}

// Sur la page d'un chapitre : une carte qui ouvre la formule en plein écran
export function CarteFormulePliee({ chap }) {
  const [ouvert, setOuvert] = useState(false), relations = M.relationsDe(chap, SPECS);
  useEffect(() => {
    if (!ouvert) return undefined;
    const f = e => { if (e.key === 'Escape') setOuvert(false); };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f);
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; };
  }, [ouvert]);
  if (!relations.length) return null;
  return (<>
    <button type="button" data-formule-ouvrir onClick={() => setOuvert(true)} className="fp-carte">
      <Pic n="hand"/><span><b>La formule qui se plie</b><small>Isoler une grandeur au doigt, avec les relations du chapitre.</small></span>
    </button>
    {ouvert && createPortal(<div role="dialog" aria-modal="true" aria-label="La formule qui se plie" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 100001, background: '#fff', color: KIT.txt, overflowY: 'auto', padding: '12px 12px 32px', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <b style={{ fontSize: 18, color: '#0b4f94' }}>La formule qui se plie</b>
          <button type="button" onClick={() => setOuvert(false)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Fermer</button>
        </div>
        <FormulePliee relations={relations}/>
      </div>
    </div>, document.body)}
  </>);
}
