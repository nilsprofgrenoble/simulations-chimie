import { useEffect, useRef, useState } from 'react';
import { Pic } from './Pictos';
import { FAMILLES, LIGNES, NB, ecrire, exercice, juste, aFaire, suivant, formuleJuste } from './aideModele';
import './AideEfface.css';

// ====================================================
//  « L'AIDE QUI S'EFFACE » : corrigé complet d'abord, puis une ligne de plus à faire soi-même à chaque essai réussi.
//  Textes, nombres et jugement : aideModele.js.
// ====================================================

const CLE = 'paillasse-aide-efface-2gt';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
const garder = v => { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch { /* stockage refusé : on continue sans */ } };
const NEUF = { k: 0, essai: 0, seul: false };
const RETIRE = ['Tout est montré', 'Vous faites la dernière ligne', 'Vous faites les deux dernières lignes', 'Vous faites les trois dernières lignes', 'Vous faites tout'];

const Frac = ({ haut, bas }) => <span className="ae-frac"><span>{haut}</span><span>{bas}</span></span>;
const Sym = ({ s }) => {
  if (s === 'Cm') return <span>C<sub>m</sub></span>;
  const [a, ...b] = s.split(' ');
  return b.length ? <span>{a}<sub>{b.join(' ')}</sub></span> : <span>{s}</span>;
};
const Produit = ({ l }) => l.map((s, i) => <span key={s}>{i > 0 && ' × '}<Sym s={s}/></span>);
const Formule = ({ l }) => <span className="ae-formule"><Sym s={l.gauche}/> = {l.bas.length ? <Frac haut={<Produit l={l.haut}/>} bas={<Produit l={l.bas}/>}/> : <Produit l={l.haut}/>}</span>;

// « Cm = », « V mère = » : mêmes symboles en indice que dans les formules
const Debut = ({ t }) => { const m = /^(Cm|V mère)( =.*)$/.exec(t); return <span>{m ? <><Sym s={m[1]}/>{m[2]}</> : t}</span>; };

/** La ligne telle qu'elle figure sur un corrigé. */
function Resolue({ l }) {
  if (l.type === 'donnees') return <div className="ae-donnees">{l.champs.map(c => <span key={c.sym}><Sym s={c.sym}/> = {c.vrai}</span>)}</div>;
  if (l.type === 'formule') return <div><Formule l={l}/></div>;
  if (l.type === 'materiel') return <div>Pipette jaugée de <b>{ecrire(l.pipette, 3, 3)}{NB}mL</b>, puis fiole jaugée de <b>{l.fiole}{NB}mL</b>.</div>;
  return <div className="ae-calcul"><Debut t={l.avant}/>{l.fraction && <Frac haut={l.fraction[0]} bas={l.fraction[1]}/>}<span className="ae-fin">{l.fraction && '= '}<b>{l.texte}{NB}{l.unite}</b></span></div>;
}

const melanger = (l, g) => l.map((x, i) => [Math.sin((i + 1) * 12.9898 + g * 78.233) % 1, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

/** La ligne à compléter. rate(message) : essai faux ; reussi() : ligne gagnée. */
function AFaire({ l, graine, rate, reussi }) {
  const [choix, setChoix] = useState({}), [haut, setHaut] = useState([]), [bas, setBas] = useState([]), [cible, setCible] = useState('haut'), [saisie, setSaisie] = useState('');
  const valider = e => {
    e?.preventDefault();
    if (l.type === 'donnees') {
      if (l.champs.some(c => !choix[c.sym])) return rate('Choisissez une valeur pour chaque grandeur.', false);
      const faux = l.champs.filter(c => choix[c.sym] !== c.vrai);
      return faux.length ? rate('Relisez l’énoncé : l’unité indique de quelle grandeur il s’agit, et les mots « mère » et « fille » comptent.') : reussi();
    }
    if (l.type === 'formule') {
      if (!haut.length) return rate('Placez au moins une grandeur en haut.', false);
      return formuleJuste(l, haut, bas) ? reussi() : rate(l.gauche === 'Cm'
        ? 'La concentration en masse se donne en g/L : des grammes, divisés par des litres.'
        : l.gauche === 'm' ? 'Partez de la concentration en masse, en g/L : pour retrouver des grammes, que faut-il faire avec les litres ?'
          : 'La masse de soluté prélevée se retrouve dans la fiole : C mère × V mère = C fille × V fille.');
    }
    if (l.type === 'materiel') {
      if (!choix.pipette || !choix.fiole) return rate('Choisissez la pipette et la fiole.', false);
      return juste(String(choix.pipette), l.pipette) && choix.fiole === l.fiole ? reussi() : rate('La pipette prélève la solution mère ; la fiole contient la solution fille.');
    }
    if (!saisie.trim()) return rate('Écrivez un nombre.', false);
    if (juste(saisie, l.vrai)) return reussi();
    const piege = l.pieges?.find(([v]) => juste(saisie, v));
    return rate(piege ? piege[1] : l.aide);
  };

  if (l.type === 'donnees') {
    const valeurs = melanger(l.champs.map(c => c.vrai), graine);
    return <form onSubmit={valider}>
      {l.champs.map(c => <div key={c.sym} className="ae-rang" role="group" aria-label={`Valeur de ${c.sym}`}>
        <span className="ae-sym"><Sym s={c.sym}/> =</span>
        {valeurs.map(v => <button type="button" key={v} className="ae-jeton" aria-pressed={choix[c.sym] === v} onClick={() => setChoix({ ...choix, [c.sym]: v })}>{v}</button>)}
      </div>)}
      <button className="ae-ok">Vérifier</button>
    </form>;
  }
  if (l.type === 'formule') {
    const poser = s => { const [liste, set] = cible === 'haut' ? [haut, setHaut] : [bas, setBas]; if (!liste.includes(s) && liste.length < 2) set([...liste, s]); };
    const caseDe = (nom, liste, set) => <button type="button" className="ae-case" aria-pressed={cible === nom} data-case={nom}
      aria-label={`${nom === 'haut' ? 'Haut' : 'Bas'} de la formule : ${liste.join(' × ') || 'vide'}`}
      onClick={() => { if (cible === nom) set([]); else setCible(nom); }}>
      {liste.length ? <Produit l={liste}/> : <span className="ae-vide">{nom === 'bas' ? 'rien' : '?'}</span>}</button>;
    return <form onSubmit={valider}>
      <div className="ae-constructeur"><span className="ae-formule"><Sym s={l.gauche}/> =</span>
        <span className="ae-frac">{caseDe('haut', haut, setHaut)}{caseDe('bas', bas, setBas)}</span></div>
      <p className="ae-mode">Touchez le haut ou le bas, puis les lettres. S’il n’y a pas de division, laissez le bas vide.</p>
      <div className="ae-rang">{l.jetons.map(s => <button type="button" key={s} className="ae-jeton" data-jeton={s} onClick={() => poser(s)}><Sym s={s}/></button>)}
        <button type="button" className="ae-lien" onClick={() => { setHaut([]); setBas([]); setCible('haut'); }}>Effacer</button></div>
      <button className="ae-ok">Vérifier</button>
    </form>;
  }
  if (l.type === 'materiel') {
    const rangee = (nom, titre, valeurs, texte) => <div className="ae-rang" data-large role="group" aria-label={titre}><span className="ae-sym">{titre}</span>
      {valeurs.map(v => <button type="button" key={v} className="ae-jeton" aria-pressed={choix[nom] === v} onClick={() => setChoix({ ...choix, [nom]: v })}>{texte(v)}{NB}mL</button>)}</div>;
    return <form onSubmit={valider}>
      {rangee('pipette', 'Pipette jaugée', l.pipettes, v => ecrire(v, 3, 3))}
      {rangee('fiole', 'Fiole jaugée', l.fioles, v => String(v))}
      <button className="ae-ok">Vérifier</button>
    </form>;
  }
  return <form onSubmit={valider} className="ae-calcul">
    <Debut t={l.avant}/>{l.fraction && <><Frac haut={l.fraction[0]} bas={l.fraction[1]}/><span>=</span></>}
    <span className="ae-fin"><input inputMode="decimal" autoComplete="off" value={saisie} onChange={e => setSaisie(e.target.value)} aria-label={`${l.titre}, en ${l.unite}`}/> {l.unite}</span>
    <button className="ae-ok">Vérifier</button>
  </form>;
}

const Txt = ({ x, y, a = 'start', children, c = '#0f172a' }) => <text x={x} y={y} textAnchor={a} fontSize="14" fontWeight="700" fill={c}>{children}</text>;

/** Schéma de la situation : les valeurs n'y apparaissent qu'une fois la ligne « Ce que je sais » remplie. */
function Schema({ ex, su, fini }) {
  const d = ex.lignes[0].champs;
  const val = i => (su ? d[i].vrai : '?');
  const fiole = (x, eau, teinte) => <g transform={`translate(${x} 0)`}>
    <path d="M-7 14V62C-30 70 -36 84 -36 96C-36 108 -24 114 0 114C24 114 36 108 36 96C36 84 30 70 7 62V14Z" fill="#fff" stroke="#475569" strokeWidth="2"/>
    <path d={eau} fill={teinte}/>
    <path d="M-10 40H10" stroke="#475569" strokeWidth="1.5"/>
    <path d="M-7 14V62C-30 70 -36 84 -36 96C-36 108 -24 114 0 114C24 114 36 108 36 96C36 84 30 70 7 62V14" fill="none" stroke="#475569" strokeWidth="2"/>
    <rect x="-9" y="6" width="18" height="9" rx="2" fill="#94a3b8"/></g>;
  const PLEINE = 'M-6 40V62C-29 71 -34.5 84 -34.5 96C-34.5 107 -23 112.5 0 112.5C23 112.5 34.5 107 34.5 96C34.5 84 29 71 6 62V40Z';
  const sub = (a, b) => <>{a}<tspan fontSize="10" dy="3">{b}</tspan><tspan dy="-3"> </tspan></>;
  if (ex.famille !== 'dilution') {
    const res = fini ? `${ex.lignes[3].texte} ${ex.lignes[3].unite}` : '?';
    const premier = ex.famille === 'cm' ? <>m = {val(0)}</> : <>{sub('C', 'm')}= {val(0)}</>;
    const dernier = ex.famille === 'cm' ? <>{sub('C', 'm')}= {res}</> : <>m = {res}</>;
    return <svg viewBox="0 0 320 124" className="ae-schema" role="img" aria-label="Fiole jaugée contenant la solution.">
      {fiole(80, PLEINE, '#bfdbfe')}
      <Txt x={140} y={38}>{premier}</Txt><Txt x={140} y={66}>V = {val(1)}</Txt><Txt x={140} y={94} c={fini ? '#15803d' : '#c2410c'}>{dernier}</Txt>
    </svg>;
  }
  return <svg viewBox="0 0 320 172" className="ae-schema" role="img" aria-label="Un bécher de solution mère, à prélever, puis la fiole jaugée de la solution fille.">
    <g transform="translate(64 0)"><path d="M-31 52V107Q-31 114 -24 114H24Q31 114 31 107V52Z" fill="#fff"/><path d="M-30 70H30V107Q30 112.5 24 112.5H-24Q-30 112.5 -30 107Z" fill="#93c5fd"/><path d="M-37 46Q-31 47 -31 53V107Q-31 114 -24 114H24Q31 114 31 107V46" fill="none" stroke="#475569" strokeWidth="2"/><path d="M14 80h12M19 90h7M14 100h12" stroke="#475569" strokeWidth="1.2"/></g>
    {fiole(256, PLEINE, '#dbeafe')}
    <path d="M110 76H206" stroke="#c2410c" strokeWidth="3" strokeLinecap="round"/><path d="M212 76l-11 -6v12z" fill="#c2410c"/>
    <Txt x={160} y={60} a="middle" c={fini ? '#15803d' : '#c2410c'}>{fini ? `${ex.lignes[2].texte} mL` : '?'}</Txt>
    <Txt x={64} y={134} a="middle">Mère</Txt><Txt x={256} y={134} a="middle">Fille</Txt>
    <Txt x={64} y={151} a="middle">{val(0)}</Txt><Txt x={256} y={151} a="middle">{val(1)}</Txt><Txt x={256} y={168} a="middle">{val(2)}</Txt>
  </svg>;
}

function Essai({ famille, etat, terminer, autre }) {
  const { k, essai } = etat;
  const ex = exercice(famille, essai);
  const [faites, setFaites] = useState([]), [erreurs, setErreurs] = useState(0), [message, setMessage] = useState(''), [montrees, setMontrees] = useState([]), [exemple, setExemple] = useState(false);
  const suite = useRef(null);
  const active = ex.lignes.findIndex((l, i) => aFaire(i, k) && !faites.includes(l.id));
  const fini = active < 0;
  const passer = () => { setFaites(f => [...f, ex.lignes[active].id]); setErreurs(0); setMessage(''); };
  const rate = (msg, compte = true) => { setMessage(msg); if (compte) setErreurs(n => n + 1); };
  const montrer = () => { setMontrees(m => [...m, ex.lignes[active].id]); passer(); };
  const apres = suivant(k, montrees.length);
  useEffect(() => { if (fini && k > 0) suite.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [fini, k]);
  const modele = exercice(famille, 0);

  return <>
    <p className="ae-enonce">{ex.enonce}</p>
    <Schema ex={ex} su={!aFaire(0, k) || faites.includes('donnees')} fini={fini}/>
    <ol className="ae-lignes">
      {ex.lignes.map((l, i) => {
        const etatLigne = !aFaire(i, k) ? 'montre' : faites.includes(l.id) ? (montrees.includes(l.id) ? 'aide' : 'gagne') : i === active ? 'active' : 'attente';
        return <li key={l.id} data-ligne={l.id} data-etat={etatLigne}>
          <h3><span className="ae-num">{etatLigne === 'gagne' ? '✓' : i + 1}</span>{l.titre}{etatLigne === 'gagne' && <em>trouvé</em>}{etatLigne === 'aide' && <em>montré</em>}</h3>
          {etatLigne === 'active' ? <>
            <AFaire l={l} graine={essai + i} rate={rate} reussi={passer}/>
            <p className="ae-retour" role="status">{message}</p>
            {erreurs >= 2 && <button type="button" className="ae-lien" onClick={montrer}>Montrez-moi cette ligne</button>}
          </> : etatLigne === 'attente' ? <p className="ae-attente">à vous, ensuite</p> : <Resolue l={l}/>}
        </li>;
      })}
    </ol>
    {k > 0 && !fini && <>
      <button type="button" className="ae-aide" aria-expanded={exemple} onClick={() => setExemple(!exemple)}><Pic n="bulb"/>{exemple ? 'Cacher l’exemple' : 'Revoir un exemple résolu'}</button>
      {exemple && <div className="ae-exemple"><p>{modele.enonce}</p>{modele.lignes.map(l => <div key={l.id}><b>{l.titre}</b><Resolue l={l}/></div>)}</div>}
    </>}
    {fini && <div className="ae-bilan" ref={suite}>
      {k === 0 ? <p>Lisez les quatre lignes. Au prochain exercice, la dernière sera pour vous.</p>
        : k === LIGNES && !montrees.length ? <p><b>Vous avez fait un exercice entier sans aide.</b></p>
          : montrees.length === 0 ? <p><b>C’est juste.</b> Au prochain exercice, une ligne de plus disparaît.</p>
            : apres < k ? <p>Pas de souci. Au prochain exercice, on vous redonne une ligne.</p>
              : <p>Pas de souci. Le prochain exercice garde la même aide.</p>}
      <div className="ae-rang">
        <button type="button" className="ae-ok" data-suivant onClick={() => terminer(apres, k === LIGNES && !montrees.length)}>{k === 0 ? 'J’ai lu, à mon tour' : 'Exercice suivant'}</button>
        {k === LIGNES && !montrees.length && autre && <button type="button" className="ae-lien" onClick={autre.aller}>Passer à : {autre.titre}</button>}
      </div>
    </div>}
  </>;
}

export default function AideEfface() {
  const [tout, setTout] = useState(() => { const v = lire(); return { famille: FAMILLES[0].id, ...v }; });
  const famille = tout.famille, etat = tout[famille] || NEUF;
  useEffect(() => { garder(tout); }, [tout]);
  const choisir = id => { setTout(t => ({ ...t, famille: id })); window.scrollTo({ top: 0 }); };
  const terminer = (k, seul) => { setTout(t => ({ ...t, [famille]: { k, essai: etat.essai + 1, seul: etat.seul || seul } })); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const reprendre = () => setTout(t => ({ ...t, [famille]: { ...NEUF, essai: etat.essai } }));
  const i = FAMILLES.findIndex(f => f.id === famille), suivante = [...FAMILLES.slice(i + 1), ...FAMILLES.slice(0, i)].find(f => !tout[f.id]?.seul);

  return <main className="ae">
    <header><p className="ae-sur">2de · Solutions et dilution · essai</p><h1>L’aide qui s’efface</h1></header>
    <nav className="ae-familles" aria-label="Type d’exercice">
      {FAMILLES.map(f => <button type="button" key={f.id} data-famille={f.id} aria-pressed={f.id === famille} onClick={() => choisir(f.id)}>{f.court}{tout[f.id]?.seul && <span aria-label="réussi sans aide"> ✓</span>}</button>)}
    </nav>
    <section className="ae-carte">
      <h2>{FAMILLES[i].titre}</h2>
      <div className="ae-jauge" role="img" aria-label={RETIRE[etat.k]}>{[1, 2, 3, 4].map(n => <i key={n} data-plein={n <= etat.k}/>)}</div>
      <p className="ae-niveau" data-niveau={etat.k}>{RETIRE[etat.k]}</p>
      <Essai key={`${famille}-${etat.essai}-${etat.k}`} famille={famille} etat={etat} terminer={terminer} autre={suivante && { titre: suivante.court, aller: () => choisir(suivante.id) }}/>
    </section>
    {etat.k > 0 && <button type="button" className="ae-lien ae-reprendre" onClick={reprendre}>Recommencer avec toute l’aide</button>}
  </main>;
}
