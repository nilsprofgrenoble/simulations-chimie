import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { styleBouton, stylePetitBouton, Etoiles, noterReussite } from './commun';
import { Pic } from './Pictos';
import * as M from './formuleModele';
import { SPECS } from './simulations/isolerChapitres';
import { nbIsolements, seuils, etoiles } from './formuleExos';
import { enregistrerAide } from './aideEnvoi';
import './FormulePliee.css';

// ====================================================
//  LA FORMULE QUI SE PLIE : on touche une grandeur, la même opération s'applique aux deux côtés ; un geste interdit résiste et
//  dit pourquoi. Brique réutilisable (2de au BTS) : <FormulePliee relations={['p_B = p_A + ρ·g·h', 'n = m/M']} />.
//  Modèle : formuleModele.js (testé). L'exercice noté (FormuleNotee) est ouvert par l'atelier 36, sous son code REA.
// ====================================================
const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Sym = ({ s }) => { const [a, b] = s.split('_'); return <i className="fp-sym">{a}{b && <sub>{b}</sub>}</i>; };
const classes = (...l) => l.filter(Boolean).join(' ');
const marques = o => classes(o.rouge && 'fp-rouge', o.barre && 'fp-barre');

const arc = { arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctan' };
// sin i₁, √(2gh), e^(−λt), 10^(L/10)
function Fonction({ f, x }) {
  const dedans = <Expression e={f.a} x={x}/>;
  if (f.fn === 'sqrt') return <span className="fp-racine"><span aria-label="racine carrée de">√</span><span className="fp-sous">{dedans}</span></span>;
  if (f.fn === 'exp' || f.fn === 'exp10') return <span className="fp-puiss"><span>{f.fn === 'exp' ? 'e' : '10'}</span><sup>{dedans}</sup></span>;
  const t = f.a[0], seul = f.a.length === 1 && t.s > 0 && !t.den.length && t.num.length === 1 && !t.num[0].g && !t.num[0].fn;
  return <span className="fp-fn"><span className="fp-nom">{arc[f.fn] || f.fn}</span>{seul ? dedans : <><span className="fp-par">(</span>{dedans}<span className="fp-par">)</span></>}</span>;
}

// Dessin d'une expression. agir(cible, élément) : présent seulement sur le côté que l'on peut toucher.
function Expression({ e, x, agir, dans, neuf, rang }) {
  return e.map((t, ti) => {
    const it = rang ?? ti;
    const facteur = (f, lieu, i, seulDansSonEtage) => {
      const toucher = l => ev => agir({ t: it, lieu: l, i, dans }, ev.currentTarget);
      const nouveau = neuf && (f === neuf.f || t.num === neuf.num);
      const carre = f.p === 2 && <sup>2</sup>, porte = M.contient([{ num: [f], den: [] }], x);
      const carreApart = agir && !dans && f.p === 2 && porte && lieu === 'num' && !f.g;
      const bouton2 = <button type="button" className="fp-exp" data-cible={`exp-${it}`} aria-label="le carré" onClick={toucher('exp')}>2</button>;
      if (f.g && agir && !dans && !porte) {          // une parenthèse sans la grandeur cherchée se touche d'un bloc
        return <button type="button" className={classes('fp-puce', 'fp-bloc', marques(f))} data-cible={`${lieu}-${it}-${i}`} data-neuf={nouveau || undefined} onClick={toucher(lieu)}><span className="fp-par">(</span><Expression e={f.g} x={x} rang={it}/><span className="fp-par">)</span>{carre}</button>;
      }
      if (f.g) {
        const par = !seulDansSonEtage || f.rouge || f.p === 2;
        return <span className={classes('fp-groupe', marques(f))} data-neuf={nouveau || undefined}>{par && <span className="fp-par">(</span>}<Expression e={f.g} x={x} agir={agir} dans rang={it} neuf={neuf}/>{par && <span className="fp-par">)</span>}{carre}</span>;
      }
      if (f.fn) {                                     // une fonction et ce qu'elle porte se touchent d'un bloc
        const corps = <Fonction f={f} x={x}/>;
        return <span className={classes('fp-facteur', marques(f))} data-neuf={nouveau || undefined}>
          {agir && !dans ? <button type="button" className={classes('fp-puce', 'fp-bloc', marques(f))} data-cible={`${lieu}-${it}-${i}`} onClick={toucher(lieu)}>{corps}{!carreApart && carre}</button>
            : <span className={classes('fp-mot', marques(f))}>{corps}{carre}</span>}
          {carreApart && bouton2}
        </span>;
      }
      const corps = f.v !== undefined ? <Sym s={f.v}/> : <span>{f.n === 'ln2' ? 'ln 2' : f.n}</span>;
      const exposant = carreApart ? bouton2 : carre;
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

export function FormulePliee({ relations, faits, onResolu }) {
  const [r, setR] = useState(0), relation = relations[r] || relations[0];
  const rel = M.lireRelation(relation), liste = M.inconnues(rel);
  const [x, setX] = useState(null), cherche = x && liste.includes(x) ? x : liste[liste.length - 1];
  const [choisir, setChoisir] = useState(false);
  const depart = () => ({ etat: M.debut(rel, cherche), copie: [], dit: null, neuf: null, attente: null, aide: false });   // aide : une opération non choisie, ou mal choisie
  const [jeu, setJeu] = useState(depart), cle = `${relation}|${cherche}`, [vue, setVue] = useState(cle);
  if (vue !== cle) { setVue(cle); setJeu(depart()); }           // nouvelle relation ou nouvelle inconnue : on repart de la formule
  const { etat, copie, dit, neuf, attente, aide } = vue === cle ? jeu : depart();
  const origine = useRef(null), scene = useRef(null), fin = M.fini(etat);

  useEffect(() => { if (fin) onResolu?.(cle, !aide); }, [fin, cle]);   // eslint-disable-line react-hooks/exhaustive-deps
  const paires = relations.flatMap((s, i) => M.inconnues(M.lireRelation(s)).map(y => ({ i, y, k: `${s}|${y}` })));
  const suivante = () => {             // la prochaine grandeur pas encore isolée, sinon la suivante
    const ici = paires.findIndex(p => p.k === cle), apres = [...paires.slice(ici + 1), ...paires.slice(0, ici + 1)];
    const p = apres.find(q => q.k !== cle && !faits?.has(q.k)) || apres[0];
    setR(p.i); setX(p.y);
  };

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
    setJeu({ etat: res.etat, copie: [...copie, { dit: res.dit, avant: etat, ligne: M.ecriture(etat, cible, res.op), apres: res.etat }], dit: { ok: true, texte: res.dit }, neuf: { f, num: res.op.k === 'soustraire' || res.op.k === 'ajouter' ? res.op.quoi[0].num : null }, attente: null, aide: aide || !choisir });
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
    secouer(bouton); setJeu({ ...jeu, dit: { ok: false, texte: M.refusOperation(k, attente.res.op) }, aide: true });
  };
  const retour = () => { const p = copie[copie.length - 1]; setJeu({ etat: p.avant, copie: copie.slice(0, -1), dit: null, neuf: null, attente: null, aide }); };
  const refuser = el => { secouer(el); setJeu({ ...jeu, dit: { ok: false, texte: `Rien à retirer de ce côté : la grandeur cherchée est de l’autre côté du signe égal.` }, neuf: null }); };
  const resultat = fin && { ...etat, g: etat[etat.cote], d: etat[etat.cote === 'g' ? 'd' : 'g'] };

  return (
    <div className="fp" data-formule-pliee>
      <div className="fp-reglages">
        {relations.length > 1 && <label>Relation
          <select value={r} onChange={e => { setR(Number(e.target.value)); setX(null); }}>
            {relations.map((s, i) => <option key={s} value={i}>{s.replace(/_/g, '').replace(/sqrt\(/g, '√(').replace(/exp\(/g, 'e^(').replace(/ln2/g, 'ln 2')}</option>)}
          </select></label>}
        <div role="group" aria-label="Grandeur cherchée" className="fp-cherche"><span>Je cherche</span>
          {liste.map(s => <button key={s} type="button" data-cherche={s} aria-pressed={s === cherche} data-fait={faits?.has(`${relation}|${s}`) || undefined} onClick={() => setX(s)}><Sym s={s}/></button>)}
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
        {paires.length > 1 && <button type="button" data-suivante onClick={suivante} style={{ ...styleBouton(true, '#0b4f94'), minHeight: 44 }}>Formule suivante</button>}
      </div>
      <label className="fp-niveau"><input type="checkbox" checked={choisir} onChange={e => { setChoisir(e.target.checked); setJeu({ ...jeu, attente: null }); }}/> Plus difficile : je choisis aussi l’opération</label>
      {copie.length > 0 && <div className="fp-copie"><h4>Sur la copie</h4>
        <ol>{copie.map((p, i) => <li key={i}><p>{AVEC_INDICES(p.dit)}</p><Egalite etat={p.ligne}/><Egalite etat={p.apres}/></li>)}</ol></div>}
    </div>);
}

// L'exercice d'un chapitre : la formule, plus les étoiles. Elles comptent les isolements réussis depuis l'ouverture (formuleExos.js) ;
// pour un élève connecté elles partent dans son compte comme celles de « l'aide qui s'efface » (table activites, sans changement de base).
export function FormuleNotee({ chap }) {
  const relations = M.relationsDe(chap, SPECS), total = nbIsolements(chap), [un, deux] = seuils(total), cle = `36:plie-${chap}`;
  const [faits, setFaits] = useState(() => new Map());
  const envoye = useRef(-1);          // étoiles déjà envoyées depuis l'ouverture (0 : « commencé »)
  const n = etoiles(faits, total);
  useEffect(() => {
    if (!faits.size) return;
    if (n) noterReussite(cle);
    if (n > envoye.current) { const avant = envoye.current; envoye.current = n; enregistrerAide(cle, n).then(ok => { if (!ok) envoye.current = avant; }); }
  }, [faits, n, cle]);
  const resolu = (k, choisi) => setFaits(f => (f.has(k) && (f.get(k) || !choisi) ? f : new Map(f).set(k, choisi)));
  const propres = [...faits.values()].filter(Boolean).length;
  const reste = (k, quoi) => `Encore ${k} formule${k > 1 ? 's' : ''} à isoler ${quoi}.`;
  const suite = n === 0 ? reste(un - faits.size, 'pour la première étoile') : n === 1 ? reste(deux - faits.size, 'pour la deuxième étoile')
    : n === 2 ? reste(deux - propres, 'en choisissant aussi l’opération, sans erreur, pour la troisième étoile') : 'Les trois étoiles sont gagnées.';
  return (<>
    <div className="fp-note" data-etoiles-plie={n}><Etoiles n={n} taille={20}/><span>{suite}</span></div>
    <FormulePliee relations={relations} faits={faits} onResolu={resolu}/>
  </>);
}
