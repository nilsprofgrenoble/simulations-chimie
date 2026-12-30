import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PRODUITS, FAMILLES, LIENS, CHAPITRE_PRODUITS, chapitreDeLIngredient } from './demonter/produits';
import { alea, disque, lim, nb } from './demonter/dessins';
import { relief, DEFS } from './demonter/relief';
import { nomsDe, couleurDe, couleurs } from './demonter/legendes';
import { Pic } from './Pictos';
import './Demonter.css';

// ====================================================
//  « Produits à déformuler » (BTS, formulation) : retirer un ingrédient et prévoir le défaut, diagnostiquer un produit raté, voir le film.
//  Produits et dessins : src/demonter/ (chaînes SVG écrites par nous, sans donnée d'utilisateur). Aucune base : les ingrédients déjà
//  étudiés restent dans le navigateur. EncartDemonter : en haut des chapitres de formulation ; page ?sim=602.
// ====================================================
const CLE = 'demonter-vus', CAS = 5;
const calme = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const lireVus = () => { try { const v = JSON.parse(localStorage.getItem(CLE)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } };
const ecrireVus = v => { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch { /* navigation privée */ } };
const melanger = (l, g) => { const r = alea(g); return l.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
const graine = () => 1 + Math.floor(Math.random() * 1e9);
const theme = p => ({ '--dm-fond': p.theme.fond, '--dm-acc': p.theme.acc, '--dm-pale': p.theme.pale });
const sansArticle = a => a.replace(/^(le |la |les |l’)/, '');
const html = s => ({ dangerouslySetInnerHTML: { __html: s } });
const svg = (dessin, vue = '0 0 360 250') => `<svg viewBox="${vue}" aria-hidden="true">${relief(dessin)}</svg>`;
const nouveauxCas = p => {
  const cles = p.I.map(i => i.cle), liste = melanger(cles, graine()).slice(0, CAS);
  return { n: 0, bons: 0, liste, options: liste.map(k => melanger([k, ...melanger(cles.filter(x => x !== k), graine()).slice(0, 3)], graine())) };
};

// Les dégradés communs à tous les schémas
const Reflets = () => <svg className="dm-reflets" aria-hidden="true" {...html(DEFS)}/>;

// Tous les produits, rangés par famille, chacun avec son dessin
function Choix({ courant, choisir }) {
  return (
    <div className="dm-choisir">{FAMILLES.map(([f, nom]) => (
      <section key={f} aria-label={nom}>
        <h3>{nom}</h3>
        <div>{PRODUITS.filter(x => x.famille === f).map(x => (
          <button type="button" key={x.cle} data-produit={x.cle} aria-pressed={x.cle === courant} onClick={() => choisir(x.cle)}>
            <span style={theme(x)} {...html(svg(x.macro(null, 1), x.vue))}/>{x.nom}
          </button>))}</div>
      </section>))}</div>);
}

// Le produit obtenu, dessiné en moins de deux secondes ; « tour » change pour rejouer
function Scene({ p, cle, tour, fixe, titre }) {
  const ref = useRef(null);
  useEffect(() => {
    let id = 0;
    const poser = t => { if (ref.current) ref.current.innerHTML = svg(p.macro(cle, t), p.vue); };
    if (fixe || calme()) { poser(1); return undefined; }
    const t0 = performance.now(), pas = n => { const t = lim((n - t0) / 1900); poser(t); if (t < 1) id = requestAnimationFrame(pas); };
    pas(t0);
    return () => cancelAnimationFrame(id);
  }, [p, cle, tour, fixe]);
  return <div className="dm-scene" role="img" aria-label={titre} ref={ref}/>;
}

// Un schéma dont on peut toucher les éléments : chacun a un nom, repris en légende sous le dessin
const SEL = 'path,circle,rect,ellipse,polygon';
const teinte = el => {
  if (el.dataset.c) return couleurDe(el.dataset.c);
  if (el.closest('defs')) return null;
  const f = el.closest('[fill]')?.getAttribute('fill'), c = el.closest('[stroke]')?.getAttribute('stroke');
  return couleurDe(f && f !== 'none' ? f : c);
};
function Schema({ contenu, noms, className, dessous, ...reste }) {
  const ref = useRef(null), [vise, setVise] = useState(null);
  const vues = new Set(couleurs(contenu).map(c => noms[c])), presents = [...new Set(Object.values(noms))].filter(n => n && vues.has(n));
  useLayoutEffect(() => {
    ref.current.querySelectorAll(SEL).forEach(el => el.classList.toggle('dm-flou', !!vise && noms[teinte(el)] !== vise && !el.closest('defs')));
  });
  // Au doigt, les petits éléments se ratent : on regarde aussi tout autour, et le plus petit l'emporte
  const toucher = e => {
    let mieux = null, aire = Infinity;
    for (const [dx, dy] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9], [6, 6], [-6, -6], [6, -6], [-6, 6]]) {
      for (const el of document.elementsFromPoint(e.clientX + dx, e.clientY + dy)) {
        if (!ref.current.contains(el) || !el.matches(SEL)) continue;
        const nom = noms[teinte(el)];
        if (!nom) continue;
        const b = el.getBoundingClientRect(), a = b.width * b.height + (dx || dy ? 400 : 0);
        if (a < aire) { aire = a; mieux = nom; }
        break;
      }
    }
    setVise(mieux === vise ? null : mieux);
  };
  return (
    <div className={dessous ? 'dm-schema dm-avec-commandes' : 'dm-schema'}>
      <div className={className} ref={ref} onClick={toucher} {...reste} {...html(contenu)}/>
      <p className="dm-nom" aria-live="polite">{vise ? <b>{nb(vise)}</b> : nb('Touchez un élément du dessin pour savoir ce que c’est.')}</p>
      {dessous}
      <div className="dm-legende" role="group" aria-label="Légende">
        {presents.map(n => <button type="button" key={n} data-legende aria-pressed={n === vise} onClick={() => setVise(n === vise ? null : n)}>{n}</button>)}
      </div>
    </div>);
}

function Loupe({ i, produit }) {
  const [sans, setSans] = useState(true);
  // gardé d'un rendu à l'autre : redessiner effacerait l'élément mis en évidence
  const dessin = useMemo(() => disque(sans ? i.sans() : i.avec()), [i, sans]);
  return (
    <div className="dm-loupe">
      <Schema key={String(sans)} className="dm-disque" contenu={dessin} noms={nomsDe(produit, i.cle)}/>
      <div>
        <div className="dm-deux" role="group" aria-label="Vue à la loupe">
          <button type="button" aria-pressed={sans} onClick={() => setSans(true)}>Sans</button>
          <button type="button" aria-pressed={!sans} onClick={() => setSans(false)}>Avec</button>
        </div>
        <p className="dm-petit">{nb(sans ? i.legSans : i.legAvec)}</p>
      </div>
    </div>);
}
const Flacon = ({ i }) => <svg viewBox="-52 -46 104 78" aria-hidden="true" {...html(relief(i.dessin))}/>;

function Retirer({ p, vus, marquer, versDiagnostic, haut, depart, ici }) {
  const [cle, setCle] = useState(p.I.some(x => x.cle === depart) ? depart : null), [rep, setRep] = useState(null), [tour, setTour] = useState(0), [debut, setDebut] = useState(true);
  const lien = chapitreDeLIngredient(p.cle, cle);
  const i = p.I.find(x => x.cle === cle), n = p.I.indexOf(i), faits = p.I.filter(x => vus.includes(x.cle)).length;
  const revenir = () => { setCle(null); setRep(null); setDebut(false); haut(); };
  const choix = i && melanger([i.defaut, p.I[(n + 2) % p.I.length].defaut, p.I[(n + 4) % p.I.length].defaut], n * 97 + 13);
  return (<>
    <Scene p={p} cle={rep ? cle : null} tour={tour} fixe={!rep && !debut} titre={rep ? i.defaut : 'Produit réussi'}/>
    <section className="dm-panneau" aria-live="polite">
      {!i && <>
        <h3>{!faits ? 'Touchez un ingrédient pour le retirer' : faits < p.I.length ? nb('Quel ingrédient retirer maintenant ?') : nb('Formule complète : vous savez à quoi sert chacun.')}</h3>
        <div className={debut ? 'dm-etagere dm-eclate' : 'dm-etagere'}>{p.I.map((x, j) => (
          <button type="button" key={x.cle} data-ingredient={x.cle} style={{ '--dx': `${(1 - j % 3) * 104}%`, '--dy': `${-130 - Math.floor(j / 3) * 104}%`, '--dt': `${.5 + j * .07}s` }} onClick={() => { setCle(x.cle); setRep(null); setDebut(false); haut(); }}>
            <Flacon i={x}/>{x.nom}{vus.includes(x.cle) && <small>{x.role}</small>}
          </button>))}</div>
        {faits === p.I.length && <button type="button" className="plein centre" onClick={versDiagnostic}>Passer au diagnostic</button>}
      </>}
      {i && !rep && <>
        <div className="dm-question"><Flacon i={i}/><h3>{nb(`On prépare la formule sans ${sansArticle(i.article)}. Qu’obtient-on ?`)}</h3></div>
        <div className="dm-choix">{choix.map(c => <button type="button" key={c} data-prevision onClick={() => { setRep(c); marquer(cle); haut(); }}>{nb(c)}</button>)}</div>
        <button type="button" className="nu" onClick={revenir}>Choisir un autre ingrédient</button>
      </>}
      {i && rep && <>
        <div className={`dm-verdict ${rep === i.defaut ? 'oui' : 'non'}`}><b>{rep === i.defaut ? 'Bien prévu.' : 'Pas cette fois.'}</b> {nb(i.defaut)}.</div>
        <Loupe key={i.cle} i={i} produit={p.cle}/>
        <p>{nb(i.pourquoi)}</p>
        {lien && lien.id !== ici && (!ici || ici.startsWith('bts-')) && <a className="dm-lien" data-comprendre href={`?sim=82&chap=${lien.id}`}>{nb(`Comprendre : chapitre ${lien.nom}`)} <span aria-hidden="true">→</span></a>}
        <div className="dm-rang"><button type="button" onClick={() => { setTour(t => t + 1); haut(); }}>Revoir</button><button type="button" className="plein" data-continuer onClick={revenir}>Continuer</button></div>
      </>}
    </section>
  </>);
}

function Diagnostic({ p, haut }) {
  const [c, setC] = useState(() => nouveauxCas(p)), [rep, setRep] = useState(null), [indice, setIndice] = useState(false);
  const fini = c.n >= c.liste.length, cle = fini ? null : c.liste[c.n], i = p.I.find(x => x.cle === cle);
  return (<>
    <Scene p={p} cle={cle} tour={c.n} fixe={fini} titre={rep ? i.defaut : fini ? 'Produit réussi' : 'Produit raté à diagnostiquer'}/>
    <section className="dm-panneau" aria-live="polite">
      {fini ? <>
        <h3>{c.bons} diagnostic{c.bons > 1 ? 's' : ''} juste{c.bons > 1 ? 's' : ''} sur {c.liste.length}</h3>
        <p>{c.bons === c.liste.length ? 'Vous reconnaissez chaque défaut.' : 'Revoyez à la loupe les défauts qui vous ont échappé, puis recommencez.'}</p>
        <button type="button" className="plein centre" onClick={() => { setC(nouveauxCas(p)); setRep(null); haut(); }}>Cinq nouveaux cas</button>
      </> : <>
        <h3>{nb(`Cas ${c.n + 1} sur ${c.liste.length} : qu’a-t-on oublié ?`)}</h3>
        {!rep ? <>
          {indice && <div className="dm-indice" {...html(disque(i.sans()))}/>}
          <div className="dm-choix">{c.options[c.n].map(k => <button type="button" key={k} data-diagnostic onClick={() => { setRep(k); if (k === cle) setC(x => ({ ...x, bons: x.bons + 1 })); haut(); }}>{p.I.find(x => x.cle === k).nom}</button>)}</div>
          {!indice && <button type="button" className="nu" onClick={() => setIndice(true)}>{nb('Un indice : regarder à la loupe')}</button>}
        </> : <>
          <div className={`dm-verdict ${rep === cle ? 'oui' : 'non'}`}><b>{rep === cle ? 'Bon diagnostic.' : 'Non.'}</b> {nb(`Il manquait ${i.article} : ${i.defaut.charAt(0).toLowerCase()}${i.defaut.slice(1)}.`)}</div>
          <Loupe key={cle} i={i} produit={p.cle}/>
          <p>{nb(i.pourquoi)}</p>
          <button type="button" className="plein centre" data-suivant onClick={() => { setC(x => ({ ...x, n: x.n + 1 })); setRep(null); setIndice(false); haut(); }}>{c.n + 1 < c.liste.length ? 'Cas suivant' : 'Voir le bilan'}</button>
        </>}
      </>}
    </section>
  </>);
}

function Film({ p, haut }) {
  const L = p.lecon, choix = L.choix || [[true, L.a], [false, L.b]], [t, setT] = useState(0), [avec, setAvec] = useState(choix[0][0]), [joue, setJoue] = useState(false);
  useEffect(() => {
    if (!joue) return undefined;
    let id = 0;
    const t0 = performance.now(), pas = n => { const x = lim((n - t0) / (L.duree || 7000)); setT(x); if (x < 1) id = requestAnimationFrame(pas); else setJoue(false); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [joue, L.duree]);
  const [titre, texte] = L.txt(t, avec);
  const lancer = () => { if (joue) { setJoue(false); return; } if (calme()) setT(1); else { setT(0); setJoue(true); } haut(); };
  const commandes = (
    <section className="dm-panneau">
      <div>
        <input type="range" min="0" max="100" value={Math.round(t * 100)} aria-label="Avancer dans le film" onChange={e => { setJoue(false); setT(+e.target.value / 100); }}/>
        <div className="dm-bornes dm-petit"><span>{L.g}</span><span>{L.d}</span></div>
      </div>
      <button type="button" className="plein centre" data-film onClick={lancer}>{joue ? 'Pause' : 'Lancer le film'}</button>
      <div style={{ minHeight: '7.4em' }}><h3>{nb(titre)}</h3><p style={{ marginTop: 6 }}>{nb(texte)}</p></div>
      <div className="dm-rang">{choix.map(([x, nom]) => <button type="button" key={String(x)} aria-pressed={avec === x} onClick={() => setAvec(x)}>{nom}</button>)}</div>
      <p className="dm-petit">{nb(L.note)} Schéma très agrandi, tailles non respectées.</p>
    </section>);
  return <Schema className="dm-scene dm-film" role="img" aria-label={titre} contenu={svg(L.f(t, avec))} noms={nomsDe(p.cle)} dessous={commandes}/>;
}

export function Demonter({ depart, ingredient, ici, onFermer }) {
  const [ing, setIng] = useState(ingredient);
  const [cle, setCle] = useState(PRODUITS.some(p => p.cle === depart) ? depart : PRODUITS[0].cle), [mode, setMode] = useState('retirer'), [vus, setVus] = useState(lireVus);
  const p = PRODUITS.find(x => x.cle === cle), jeu = useRef(null), [choix, setChoix] = useState(false);
  const haut = () => { const e = jeu.current; if (e && e.getBoundingClientRect().top < 0) e.scrollIntoView({ behavior: calme() ? 'auto' : 'smooth', block: 'start' }); };
  const marquer = k => { const deja = Array.isArray(vus[cle]) ? vus[cle] : []; if (deja.includes(k)) return; const v = { ...vus, [cle]: [...deja, k] }; setVus(v); ecrireVus(v); };
  return (
    <div className="dm" style={theme(p)}>
      <div className="dm-cadre">
        <Reflets/>
        <div className="dm-tete">
          <h2>À déformuler</h2>
          <button type="button" className="dm-produit" data-choix aria-expanded={choix} onClick={() => setChoix(v => !v)}>{p.nom} <span aria-hidden="true">{choix ? '▴' : '▾'}</span></button>
          {onFermer && <button type="button" data-fermer onClick={onFermer}>Fermer</button>}
        </div>
        {choix ? <Choix courant={cle} choisir={k => { setIng(null); setCle(k); setMode('retirer'); setChoix(false); }}/> : <>
        <div className="dm-pil dm-modes" role="group" aria-label="Activité">{[['retirer', 'Retirer'], ['diag', 'Diagnostiquer'], ['film', p.lecon.nom]].map(([k, n]) => <button type="button" key={k} data-mode={k} aria-pressed={mode === k} onClick={() => setMode(k)}>{n}</button>)}</div>
        <div className="dm-jeu" ref={jeu}>
          {mode === 'retirer' ? <Retirer key={cle} p={p} depart={ing} ici={ici} vus={Array.isArray(vus[cle]) ? vus[cle] : []} marquer={marquer} versDiagnostic={() => { setMode('diag'); haut(); }} haut={haut}/>
            : mode === 'diag' ? <Diagnostic key={cle} p={p} haut={haut}/> : <Film key={cle} p={p} haut={haut}/>}
        </div>
        <div className="dm-pied">
          <h3>{p.mt}</h3>
          <p>{nb(p.mx)}</p>
          {p.sim && (!ici || ici.startsWith('bts-')) && <a className="dm-lien" href={`?sim=${p.sim[0]}`}>{nb(p.sim[1])} <span aria-hidden="true">→</span></a>}
          <details><summary>Limites du modèle</summary><p>Chaque défaut est montré seul et accentué. Dans une vraie formule, les ingrédients agissent les uns sur les autres. Les vues à la loupe sont des schémas : tailles, couleurs et quantités ne sont pas respectées.</p></details>
        </div>
        </>}
      </div>
    </div>);
}

// Vignette de l'encart : la formule complète, l'ingrédient que l'on retire, le défaut, puis la loupe avec et sans. En boucle, seulement à l'écran.
const ETAPES = [['complet', 0], ['retire', 1900], ['defaut', 2600], ['avec', 5400], ['loupe', 7400]], BOUCLE = 10800;
function Vignette({ p, i, retard }) {
  const ref = useRef(null), scene = useRef(null), [etape, setEtape] = useState(() => calme() ? 'defaut' : 'complet'), [proche, setProche] = useState(false);
  // les vues à la loupe ne sont dessinées que lorsque la carte arrive à l'écran : la lame reste légère sur téléphone
  const [avec, sans] = useMemo(() => proche ? [disque(i.avec()), disque(i.sans())] : ['', ''], [i, proche]);
  useEffect(() => {
    let id = 0, t0 = null, vu = false, dernier = null;
    const poser = (k, t) => { const c = `${k} ${t}`; if (c !== dernier && scene.current) { dernier = c; scene.current.innerHTML = svg(p.macro(k, t), p.vue); } };
    const fige = calme();
    const pas = n => {
      id = requestAnimationFrame(pas);
      if (t0 === null) t0 = n + retard;
      const u = n < t0 ? 0 : (n - t0) % BOUCLE;
      setEtape(ETAPES.filter(([, d]) => u >= d).pop()[0]);
      if (u < ETAPES[2][1]) poser(null, 1); else poser(i.cle, Math.round(lim((u - ETAPES[2][1]) / 1700) * 34) / 34);
    };
    const obs = new IntersectionObserver(([x]) => {
      if (x.isIntersecting === vu) return;
      vu = x.isIntersecting; cancelAnimationFrame(id); t0 = null;
      if (vu && !fige) id = requestAnimationFrame(pas);
    }, { threshold: .35 });
    const pres = new IntersectionObserver(([x]) => { if (x.isIntersecting) { pres.disconnect(); poser(fige ? i.cle : null, 1); setProche(true); } }, { rootMargin: '300px' });
    obs.observe(ref.current); pres.observe(ref.current);
    return () => { obs.disconnect(); pres.disconnect(); cancelAnimationFrame(id); };
  }, [p, i, retard]);
  return (
    <span className="dm-vignette" data-etape={etape} ref={ref} aria-hidden="true">
      <span className="dm-v-scene" ref={scene}/>
      <span className="dm-v-flacon"><Flacon i={i}/></span>
      <span className="dm-v-loupe"><span {...html(avec)}/><span {...html(sans)}/></span>
      <em>{etape === 'complet' ? 'Formule complète' : etape === 'avec' ? 'À la loupe, formule complète' : etape === 'loupe' ? 'À la loupe, sans l’ingrédient' : `Sans : ${i.nom.charAt(0).toLowerCase()}${i.nom.slice(1)}`}</em>
    </span>);
}

// Ingrédient montré par défaut : le premier cité par un chapitre pour ce produit, sinon le premier de la formule
const vedette = p => { const c = Object.values(LIENS).flat().find(([k, i]) => k === p.cle && i); return p.I.find(x => c && x.cle === c[1]) || p.I[0]; };

// Lame à faire défiler : au doigt, avec les flèches, ou au clavier
function Lame({ titre, liste, ouvrir, lien }) {
  const ref = useRef(null), [pos, setPos] = useState({ a: 0, l: 1 });
  const lire = () => { const e = ref.current; if (e) setPos({ a: e.scrollLeft / e.scrollWidth, l: Math.min(1, e.clientWidth / e.scrollWidth) }); };
  useEffect(() => { const o = new ResizeObserver(lire); o.observe(ref.current); return () => o.disconnect(); }, []);
  const aller = s => { const e = ref.current; e.scrollBy({ left: s * Math.max(260, e.clientWidth * .8), behavior: calme() ? 'auto' : 'smooth' }); };
  const defile = pos.l < .995;
  return (<>
    <div className="dm-encart-tete"><b>{titre}</b>{lien}</div>
    <div className="dm-rail" ref={ref} onScroll={lire}>{liste.map(({ p, i }, n) => (
      <button type="button" key={p.cle} data-produit={p.cle} style={theme(p)} onClick={() => ouvrir({ p: p.cle, i: i.cle })}>
        <Vignette p={p} i={i} retard={(n % 3) * 700}/>
        <span className="dm-v-txt"><b>{p.nom}</b><span>{nb(`Et si l’on retire ${i.article} ?`)}</span></span>
      </button>))}</div>
    {defile && <div className="dm-defil">
      <button type="button" aria-label="Produits précédents" disabled={pos.a < .005} onClick={() => aller(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span aria-hidden="true"><i style={{ width: `${pos.l * 100}%`, left: `${pos.a * 100}%` }}/></span>
      <button type="button" aria-label="Produits suivants" disabled={pos.a + pos.l > .995} onClick={() => aller(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>}
  </>);
}

// En haut des chapitres de formulation : une lame avec tous les produits, ceux du chapitre d'abord, ouverts en plein écran.
// Le chapitre « Produits formulés à déformuler » les montre tous.
export function EncartDemonter({ chap }) {
  const tous = chap === CHAPITRE_PRODUITS, liste = useMemo(() => {
    const du = (LIENS[chap] || []).map(([k, i]) => { const p = PRODUITS.find(x => x.cle === k); return { p, i: p.I.find(x => x.cle === i) || vedette(p) }; });
    return du.length ? [...du, ...PRODUITS.filter(p => !du.some(d => d.p === p)).map(p => ({ p, i: vedette(p) }))] : [];
  }, [chap]);
  const [ouvert, setOuvert] = useState(null);
  useEffect(() => {
    if (!ouvert) return undefined;
    const f = e => { if (e.key === 'Escape') setOuvert(null); };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f);
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; };
  }, [ouvert]);
  if (!tous && !liste.length) return null;
  return (<>
    <section className="dm-encart" data-encart-demonter aria-label="Produits à déformuler">
      <Reflets/>
      {tous && <p>{nb('Retirez un ingrédient, prévoyez le défaut, puis regardez pourquoi à la loupe.')}</p>}
      {tous ? FAMILLES.map(([f, nom]) => <Lame key={f} titre={nom} ouvrir={setOuvert} liste={PRODUITS.filter(p => p.famille === f).map(p => ({ p, i: vedette(p) }))}/>)
        : <Lame titre={<><Pic n="testtube"/>Produits à déformuler</>} liste={liste} ouvrir={setOuvert}
          lien={<a href={chap.startsWith('bts-') ? `?sim=82&chap=${CHAPITRE_PRODUITS}` : '?sim=602'} aria-label="Tous les produits">Voir tous</a>}/>}
    </section>
    {ouvert && createPortal(<div className="dm-plein" role="dialog" aria-modal="true" aria-label="Produits à déformuler"><Demonter depart={ouvert.p} ingredient={ouvert.i} ici={chap} onFermer={() => setOuvert(null)}/></div>, document.body)}
  </>);
}

// Page ?sim=602 (&produit=ciment pour ouvrir un produit précis)
export function SimulationDemonter() {
  const q = (() => { try { return new URLSearchParams(window.location.search); } catch { return new URLSearchParams(); } })();
  return <div style={{ borderRadius: 20, overflow: 'hidden' }}><Demonter depart={q.get('produit')} ingredient={q.get('ingredient')}/></div>;
}
