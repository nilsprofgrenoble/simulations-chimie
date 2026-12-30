import { useState } from 'react';
import { KIT, stylePetitBouton } from '../commun';
import { Emo } from '../Pictos';
import { CHAPITRES } from '../chapitres';
import { TYPES, ACTIVITES, activitesDuChapitre } from '../interactifListe';
import { PRESENTATION } from '../selonModele';
import { cheminChapitre } from '../slugs';
import CarteSerie from './CarteSerie';

// ====================================================
//  « Questions interactives » rangées comme un professeur prépare : sa classe, son chapitre, puis le moment du cours.
// ====================================================
const BLEU = '#0b4f94', VERT = '#15803d';
const MOMENTS = [
  { k: 'avant', nom: 'Avant le cours', but: 'Faire sortir les idées des élèves', couleur: VERT, fond: '#f0fdf4', types: ['bilan', 'selon'] },
  { k: 'pendant', nom: 'Pendant le cours', but: 'Faire comprendre et vérifier', couleur: BLEU, fond: '#eff6ff', types: ['doigt', 'pari', 'encore', 'invisible', 'charge'] },
  { k: 'tp', nom: 'Avant ou après le TP', but: 'Préparer et discuter la manipulation', couleur: '#b45309', fond: '#fffbeb', types: ['robot', 'rate'] },
];
const COURTS = 4;
// les icônes dessinées du site (Pictos.jsx) à la place de l'émoji du libellé ; ici pour les cas où la correspondance ne convient pas
const ICONE = { '2gt-mesure': 'ruler', 'tg-mesure': 'ruler', 'tstl-mesure': 'ruler', '1g-mesure': 'ruler', '1stl-mesure': 'ruler' };
const sansPicto = label => label.replace(/^[^\p{L}\p{N}]+/u, '');
const pictoDe = label => label.slice(0, label.length - sansPicto(label).length).replace(/\uFE0F/g, '').trim();

// Les lignes d'un moment : une série « Selon vous » ne compte qu'une fois, avec toutes ses situations
function lignes(activites) {
  const vues = new Set();
  return activites.flatMap(a => {
    if (a.type !== 'selon') return [{ id: a.id, nom: a.nom, detail: TYPES[a.type], liste: [a] }];
    const k = a.sim.serie;
    if (vues.has(k)) return [];
    vues.add(k);
    const liste = ACTIVITES.filter(b => b.type === 'selon' && b.sim.serie === k);
    return [{ id: k, nom: PRESENTATION[k].titre, detail: `${liste.length} situations à prédire`, liste }];
  });
}

function Moment({ m, activites, prof, choisies, basculer, essayer }) {
  const [tout, setTout] = useState(false), l = lignes(activites);
  if (!l.length) return null;
  return (
    <section data-moment={m.k} aria-label={m.nom} style={{ borderLeft: `5px solid ${m.couleur}`, borderRadius: 10, background: m.fond, padding: '8px 8px 8px 10px', display: 'grid', gap: 6 }}>
      <div><b style={{ fontSize: 15.5, color: m.couleur }}>{m.nom}</b><div style={{ fontSize: 13.5, color: KIT.txt2 }}>{m.but}</div></div>
      {(tout ? l : l.slice(0, COURTS)).map(x => {
        const prise = x.liste.slice(0, 1).map(a => a.cle), choisie = prise.every(c => choisies.includes(c));
        if (x.liste[0].type === 'selon') return <CarteSerie key={x.id} serie={x.id} liste={x.liste} prof={prof} choisies={choisies} basculer={basculer} essayer={essayer}/>;
        return <div key={x.id} data-ligne={x.id} style={{ display: 'flex', gap: 6, alignItems: 'center', background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 12, padding: '4px 4px 4px 0' }}>
          <button type="button" data-essayer onClick={() => essayer(x.liste)} style={{ flex: 1, minWidth: 0, minHeight: 48, textAlign: 'left', background: 'none', border: 'none', font: 'inherit', color: KIT.txt, cursor: 'pointer', padding: '4px 4px 4px 12px', lineHeight: 1.35 }}>
            <b style={{ fontSize: 15 }}>{x.nom}</b><span style={{ display: 'block', fontSize: 13.5, color: KIT.txt2 }}>{x.detail}</span>
          </button>
          {prof ? <button type="button" data-choisir aria-pressed={choisie} aria-label={`${choisie ? 'Retirer de' : 'Ajouter à'} ma séance : ${x.nom}`} onClick={() => basculer(prise, choisie)} style={{ ...stylePetitBouton(choisie, VERT), minHeight: 48, minWidth: 48, flex: 'none', fontSize: choisie ? 14 : 22 }}>{choisie ? '✓' : '+'}</button>
            : <span aria-hidden="true" style={{ padding: '0 10px', color: KIT.txt2 }}>›</span>}
        </div>;
      })}
      {l.length > COURTS && <button type="button" data-tout onClick={() => setTout(v => !v)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>{tout ? 'Réduire' : `Voir les ${l.length - COURTS} autres`}</button>}
    </section>);
}

export default function InteractivesParChapitre({ niveau, prof, choisies, basculer, essayer }) {
  const chapitres = CHAPITRES.filter(c => c.niveau === niveau).map(c => ({ c, a: activitesDuChapitre(c.id) })).filter(x => x.a.length);
  const cle = `pv-interactives-chapitre-${niveau}`;
  const [ouvert, setOuvert] = useState(() => { try { return window.sessionStorage.getItem(cle) || ''; } catch { return ''; } });
  const ouvrir = id => { setOuvert(id); try { window.sessionStorage.setItem(cle, id); } catch { /* sans mémoire */ } };
  const places = new Set(chapitres.flatMap(x => x.a.map(a => a.id)));
  const autres = ACTIVITES.filter(a => a.niveaux.includes(niveau) && !places.has(a.id));
  const blocs = [...chapitres, ...(autres.length ? [{ c: { id: 'autres', label: 'Sans chapitre précis' }, a: autres }] : [])];
  return (
    <div data-par-chapitre style={{ display: 'grid', gap: 8 }}>
      {blocs.map(({ c, a }) => {
        const o = ouvert === c.id, avant = a.some(x => x.type === 'selon');
        return <section key={c.id} data-bloc={c.id} style={{ border: `1.5px solid ${o ? BLEU : KIT.bord}`, borderRadius: 14, background: '#fff', scrollMarginTop: 84 }}>
          <button type="button" aria-expanded={o} onClick={e => { ouvrir(o ? '' : c.id); const b = e.currentTarget.parentElement; if (!o) setTimeout(() => b.scrollIntoView({ block: 'start' }), 30); }}
            style={{ width: '100%', display: 'flex', gap: 10, alignItems: 'center', textAlign: 'left', minHeight: 56, padding: '8px 12px', background: 'none', border: 'none', font: 'inherit', color: KIT.txt, cursor: 'pointer' }}>
            <span aria-hidden="true" style={{ width: 30, flex: 'none', display: 'flex', justifyContent: 'center', color: BLEU }}><Emo e={ICONE[c.id] || pictoDe(c.label) || 'testtube'} t={28}/></span>
            <span style={{ flex: 1, minWidth: 0, lineHeight: 1.35 }}><b style={{ fontSize: 15.5 }}>{sansPicto(c.label)}</b>
              <span style={{ display: 'block', fontSize: 13.5, color: KIT.txt2 }}>{lignes(a).length} activité{lignes(a).length > 1 ? 's' : ''}{avant && <b style={{ color: VERT }}> · idées des élèves</b>}</span></span>
            <span aria-hidden="true" style={{ color: KIT.txt2 }}>{o ? '▴' : '▾'}</span>
          </button>
          {o && <div style={{ display: 'grid', gap: 10, padding: '0 8px 10px' }}>
            {MOMENTS.map(m => <Moment key={m.k} m={m} activites={a.filter(x => m.types.includes(x.type))} prof={prof} choisies={choisies} basculer={basculer} essayer={essayer}/>)}
            {c.id !== 'autres' && <a data-vers-chapitre href={cheminChapitre(c.id, import.meta.env.BASE_URL)}
              style={{ display: 'flex', alignItems: 'center', minHeight: 44, padding: '0 6px', color: BLEU, fontWeight: 800, fontSize: 14.5 }}>Simulations et exercices du chapitre →</a>}
          </div>}
        </section>;
      })}
    </div>);
}
