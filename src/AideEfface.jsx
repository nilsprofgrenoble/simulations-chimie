import { useEffect, useRef, useState } from 'react';
import { Pic } from './Pictos';
import { LIGNES, NB, ecrire, exercice, juste, aFaire, suivant, formuleJuste } from './aideModele';
import { Riche } from './AideTexte';
import { Schema } from './AideSchemas';
import { Etoiles } from './commun';
import { cleAide, gagnees, etoilesEtat, lireAide as lire, garderAide as garder } from './aideEtoiles';
import './AideEfface.css';

// ====================================================
//  « L'AIDE QUI S'EFFACE » : corrigé complet d'abord, puis une ligne de plus à faire soi-même à chaque essai réussi.
//  Textes, nombres et jugement : aideModele.js.
// ====================================================

const NEUF = { k: 0, essai: 0, seul: false };
const RETIRE = ['Tout est montré', 'Vous faites la dernière ligne', 'Vous faites les deux dernières lignes', 'Vous faites les trois dernières lignes', 'Vous faites tout'];

const Frac = ({ haut, bas }) => <span className="ae-frac"><span>{haut}</span><span>{bas}</span></span>;
const Sym = ({ s }) => <span><Riche t={s}/></span>;
const Produit = ({ l }) => l.map((s, i) => <span key={s}>{i > 0 && ' × '}<Sym s={s}/></span>);
const Formule = ({ l }) => <span className="ae-formule"><Sym s={l.gauche}/> = {l.bas.length ? <Frac haut={<Produit l={l.haut}/>} bas={<Produit l={l.bas}/>}/> : <Produit l={l.haut}/>}</span>;

const Debut = ({ t }) => <span><Riche t={t}/></span>;

// la réponse reprise dans la phrase : minuscule à l'article ou au verbe, jamais aux formules (Ag⁺, Qr, Ks)
const minuscule = t => (/^(Le|La|Les|L’|Il|Elle|On|Un|Une|Entre|Au|Oui|Non|Plus|Moins|Allumé|Éteint|Monte|Descend)(?![\p{L}])/u.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

/** La ligne telle qu'elle figure sur un corrigé. */
function Resolue({ l }) {
  if (l.type === 'donnees') return <div className="ae-donnees">{l.champs.map(c => <span key={c.sym}><Sym s={c.sym}/> = {c.vrai}</span>)}</div>;
  if (l.type === 'formule') return <div><Formule l={l}/></div>;
  if (l.type === 'choix') return <div><Riche t={l.question}/> <b><Riche t={minuscule(l.vrai)}/></b>.</div>;
  if (l.type === 'palier') return <div>{l.question} <b>{l.niveau === 'max' ? <Riche t="maximale (P_max)"/> : 'nulle'}</b>.</div>;
  if (l.type === 'materiel') return <div>Pipette jaugée de <b>{ecrire(l.pipette, 3, 3)}{NB}mL</b>, puis fiole jaugée de <b>{l.fiole}{NB}mL</b>.</div>;
  return <div className="ae-calcul"><Debut t={l.avant}/>{l.fraction && <Frac haut={<Riche t={l.fraction[0]}/>} bas={<Riche t={l.fraction[1]}/>}/>}<span className="ae-fin">{l.fraction && '= '}<b>{l.texte}{l.unite === 'sans unité' ? '' : <Riche t={(l.unite.startsWith('°') && !l.unite.startsWith('°C') ? '' : NB) + l.unite}/>}</b></span></div>;
}

const melanger = (l, g) => l.map((x, i) => [Math.sin((i + 1) * 12.9898 + g * 78.233) % 1, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

/** La ligne à compléter. rate(message) : essai faux ; reussi() : ligne gagnée. */
function AFaire({ l, graine, rate, reussi, schema, su }) {
  const [choix, setChoix] = useState({}), [haut, setHaut] = useState([]), [bas, setBas] = useState([]), [cible, setCible] = useState('haut'), [saisie, setSaisie] = useState('');
  const valider = e => {
    e?.preventDefault();
    if (l.type === 'donnees') {
      if (l.champs.some(c => !choix[c.sym])) return rate('Choisissez une valeur pour chaque grandeur.', false);
      const faux = l.champs.filter(c => choix[c.sym] !== c.vrai);
      return faux.length ? rate('Relisez l’énoncé : l’unité et les mots qui entourent chaque nombre disent de quelle grandeur il s’agit.') : reussi();
    }
    if (l.type === 'formule') {
      if (!haut.length) return rate('Placez au moins une grandeur en haut.', false);
      return formuleJuste(l, haut, bas) ? reussi() : rate(l.aide);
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
    const poser = s => { const [liste, set] = cible === 'haut' ? [haut, setHaut] : [bas, setBas]; if (!liste.includes(s) && liste.length < 3) set([...liste, s]); };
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
  if (l.type === 'palier') {
    return <div><p>{l.question}</p><p className="ae-mode">Touchez le pointillé au bon niveau, dans la zone jaune.</p>
      <Schema s={schema} su={su} actif={l.id} toucher={v => (v === l.niveau ? reussi() : rate(l.aide))}/></div>;
  }
  if (l.type === 'choix') {
    return <div><p><Riche t={l.question}/></p><div className="ae-rang">{l.options.map(o => <button type="button" key={o} className="ae-jeton" data-option={o} onClick={() => (o === l.vrai ? reussi() : rate(l.aide))}><Riche t={o}/></button>)}</div></div>;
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
    <Debut t={l.avant}/>{l.fraction && <><Frac haut={<Riche t={l.fraction[0]}/>} bas={<Riche t={l.fraction[1]}/>}/><span>=</span></>}
    <span className="ae-fin"><input inputMode="decimal" autoComplete="off" value={saisie} onChange={e => setSaisie(e.target.value)} aria-label={`${l.titre}, en ${l.unite}`.replace(/_/g, ' ')}/> <Riche t={l.unite}/></span>
    <button className="ae-ok">Vérifier</button>
  </form>;
}

function Essai({ serie, famille, etat, terminer, autre, reussir }) {
  const { k, essai } = etat;
  const ex = exercice(serie, famille, essai);
  const [faites, setFaites] = useState([]), [erreurs, setErreurs] = useState(0), [message, setMessage] = useState(''), [montrees, setMontrees] = useState([]), [exemple, setExemple] = useState(false);
  const suite = useRef(null);
  const active = ex.lignes.findIndex((l, i) => aFaire(i, k) && !faites.includes(l.id));
  const fini = active < 0;
  const passer = () => { setFaites(f => [...f, ex.lignes[active].id]); setErreurs(0); setMessage(''); };
  const rate = (msg, compte = true) => { setMessage(msg); if (compte) setErreurs(n => n + 1); };
  const montrer = () => { setMontrees(m => [...m, ex.lignes[active].id]); passer(); };
  const apres = suivant(k, montrees.length);
  useEffect(() => { if (fini && k > 0) suite.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [fini, k]);
  const gain = fini && k > 0 ? gagnees(k, montrees.length) : 0;
  const acheve = fini && k > 0;
  useEffect(() => { if (acheve) reussir(gain); }, [acheve]);   // eslint-disable-line react-hooks/exhaustive-deps -- une seule fois par exercice terminé
  const modele = exercice(serie, famille, 0);
  const su = id => { const i = ex.lignes.findIndex(l => l.id === id); return i < 0 || !aFaire(i, k) || faites.includes(id); };

  return <>
    <p className="ae-enonce"><Riche t={ex.enonce}/></p>
    {/* pendant un tracé, le graphique est dans la ligne à remplir, sous le doigt */}
    {ex.lignes[active]?.type !== 'palier' && <Schema s={ex.schema} su={su}/>}
    <ol className="ae-lignes">
      {ex.lignes.map((l, i) => {
        const etatLigne = !aFaire(i, k) ? 'montre' : faites.includes(l.id) ? (montrees.includes(l.id) ? 'aide' : 'gagne') : i === active ? 'active' : 'attente';
        return <li key={l.id} data-ligne={l.id} data-etat={etatLigne}>
          <h3><span className="ae-num">{etatLigne === 'gagne' ? '✓' : i + 1}</span><span><Riche t={l.titre}/></span>{etatLigne === 'gagne' && <em>trouvé</em>}{etatLigne === 'aide' && <em>montré</em>}</h3>
          {etatLigne === 'active' ? <>
            <AFaire l={l} graine={essai + i} rate={rate} reussi={passer} schema={ex.schema} su={su}/>
            <p className="ae-retour" role="status"><Riche t={message}/></p>
            {erreurs >= 2 && <button type="button" className="ae-lien" onClick={montrer}>Montrez-moi cette ligne</button>}
          </> : etatLigne === 'attente' ? <p className="ae-attente">à vous, ensuite</p> : <Resolue l={l}/>}
        </li>;
      })}
    </ol>
    {k > 0 && !fini && <>
      <button type="button" className="ae-aide" aria-expanded={exemple} onClick={() => setExemple(!exemple)}><Pic n="bulb"/>{exemple ? 'Cacher l’exemple' : 'Revoir un exemple résolu'}</button>
      {exemple && <div className="ae-exemple"><p><Riche t={modele.enonce}/></p>{modele.lignes.map(l => <div key={l.id}><b><Riche t={l.titre}/></b><Resolue l={l}/></div>)}</div>}
    </>}
    {fini && <div className="ae-bilan" ref={suite}>
      {k === 0 ? <p>Lisez les quatre lignes. Au prochain exercice, la dernière sera pour vous.</p>
        : k === LIGNES && !montrees.length ? <p><b>Vous avez fait un exercice entier sans aide.</b></p>
          : montrees.length === 0 ? <p><b>C’est juste.</b> Au prochain exercice, une ligne de plus disparaît.</p>
            : apres < k ? <p>Pas de souci. Au prochain exercice, on vous redonne une ligne.</p>
              : <p>Pas de souci. Le prochain exercice garde la même aide.</p>}
      {gain > 0 && <p data-gain={gain}><Etoiles n={gain} taille={26}/></p>}
      <div className="ae-rang">
        <button type="button" className="ae-ok" data-suivant onClick={() => terminer(apres, k === LIGNES && !montrees.length)}>{k === 0 ? 'J’ai lu, à mon tour' : 'Exercice suivant'}</button>
        {k === LIGNES && !montrees.length && autre && <button type="button" className="ae-lien" onClick={autre.aller}>Passer à : <Riche t={autre.titre}/></button>}
      </div>
    </div>}
  </>;
}

export default function AideEfface({ serie, onEtoiles }) {
  const familles = serie.familles;
  const [tout, setTout] = useState(() => { const v = lire(serie.id); return { ...v, famille: familles.some(f => f.id === v.famille) ? v.famille : familles[0].id }; });
  const famille = tout.famille, etat = tout[famille] || NEUF, haut = useRef(null);
  useEffect(() => { garder(serie.id, tout); }, [serie, tout]);
  const remonter = () => haut.current?.scrollIntoView({ block: 'start' });
  const choisir = id => { setTout(t => ({ ...t, famille: id })); remonter(); };
  const terminer = (k, seul) => { setTout(t => ({ ...t, [famille]: { k, essai: etat.essai + 1, seul: etat.seul || seul, etoiles: etoilesEtat(t[famille]) } })); remonter(); };
  const reprendre = () => setTout(t => ({ ...t, [famille]: { ...NEUF, essai: etat.essai, seul: etat.seul, etoiles: etoilesEtat(etat) } }));
  const reussir = n => {
    const neuf = { ...tout, [famille]: { ...(tout[famille] || NEUF), etoiles: Math.max(n, etoilesEtat(tout[famille])) } };
    garder(serie.id, neuf); setTout(neuf);   // écrit tout de suite : la page du chapitre relit l'appareil aussitôt
    onEtoiles?.(cleAide(serie.id, famille), n);
  };
  const i = familles.findIndex(f => f.id === famille), suivante = [...familles.slice(i + 1), ...familles.slice(0, i)].find(f => !tout[f.id]?.seul);

  return <div className="ae" ref={haut}>
    <header><p className="ae-sur">{serie.sur}</p><h1>L’aide qui s’efface</h1></header>
    <nav className="ae-familles" aria-label="Type d’exercice">
      {familles.map(f => <button type="button" key={f.id} data-famille={f.id} aria-pressed={f.id === famille} onClick={() => choisir(f.id)}>{<Riche t={f.court}/>}{tout[f.id]?.seul && <span aria-label="réussi sans aide"> ✓</span>}</button>)}
    </nav>
    <section className="ae-carte">
      <h2><Riche t={familles[i].titre}/></h2>
      <div className="ae-jauge" role="img" aria-label={RETIRE[etat.k]}>{[1, 2, 3, 4].map(n => <i key={n} data-plein={n <= etat.k}/>)}</div>
      <p className="ae-niveau" data-niveau={etat.k}>{RETIRE[etat.k]}</p>
      <Essai key={`${famille}-${etat.essai}-${etat.k}`} serie={serie} famille={famille} etat={etat} terminer={terminer} reussir={reussir} autre={suivante && { titre: suivante.court, aller: () => choisir(suivante.id) }}/>
    </section>
    {etat.k > 0 && <button type="button" className="ae-lien ae-reprendre" onClick={reprendre}>Recommencer avec toute l’aide</button>}
  </div>;
}
