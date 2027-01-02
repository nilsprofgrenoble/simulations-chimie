/* eslint-disable react-refresh/only-export-components */
import { useState, useCallback, Suspense } from "react";
import { paresseux } from "../chargement";
import { figerValeurs } from "../papier";
import { KIT, styleBouton } from "../commun";
import { Pic, sansEmoji } from "../Pictos";
import { catalogue } from "./catalogue";
import { texteIA } from "../fichierIA";
import { exosPageChapitre } from "../chapitre";
import { tousLesExercices } from "./Entrainement";
import { chapitresDe, chapitresDuNiveau, chapitreDe, NIVEAUX_CHAPITRES } from "../chapitres";
import { nomsSim } from "../suivi";
import { codeDe } from "../codeDe";
import { imprimerPage, enteteImpression, echapper, MSG_FENETRE_BLOQUEE } from "../impression";
import { nomAffiche } from "../carnetEleves";
import { infoEcheance, finEcheance, cleBase, MAX_EXOS } from "../devoirs";
import { PARCOURS, NOM_PARCOURS, AVERTISSEMENT, lireSaisie, etatParcours, difficultesDevoir, clesDe, compte } from "../parcoursDS";
import { Jauge, Seance, Refaire, Repetition } from './SeancesDS';
import { itemsPas, avecPas } from "../pasParcours";

// Préparation d'un contrôle en trois parcours (règles : ../parcoursDS.js) : saisie par le professeur, carte de l'élève,
// suivi de la classe et feuille à imprimer.
const champ = { padding: '8px 10px', fontSize: 14, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box' };
const nomSim = (par, cle) => par.get(cle)?.titre || `Simulation ${cle.slice(4)}`;
// code court → clé enregistrée (celle du catalogue : « 37:prevoir:… », pas « 37:prevoir.… » de src/codes.js)
let parCode = null;
const codeItem = i => i.codeCourt || codeDe(`${i.atelier}:${i.ex}`);
export const codesParcours = () => (parCode ||= Object.fromEntries([...catalogue(), ...itemsPas()].filter(codeItem).map(i => [codeItem(i), i.cle])));
export const lireParcours = texte => lireSaisie(texte, codesParcours(), MAX_EXOS);

// « Faire préparer les listes par une IA » : un seul fichier (consigne + catalogue des chapitres cochés) à joindre à son énoncé.
function FichierIA({ classe }) {
  const enCours = chapitresDe(classe?.chapitres || []);
  const [niveau, setNiveau] = useState(enCours[0]?.niveau || '');
  const [coches, setCoches] = useState(() => new Set(enCours.map(c => c.id)));
  // Partie du programme (SPCL · Ondes, PCM…) : ne filtre que l’affichage, un contrôle peut en couvrir plusieurs. D’office celle des chapitres en cours.
  const [partie, setPartie] = useState(() => { const r = [...new Set(enCours.filter(c => c.niveau === enCours[0]?.niveau).map(c => c.rubrique))]; return r.length === 1 ? r[0] || '' : ''; });
  const parties = [...new Set(chapitresDuNiveau(niveau).map(c => c.rubrique).filter(Boolean))];
  const choisis = chapitresDuNiveau(niveau).filter(c => coches.has(c.id));
  const telecharger = () => {
    const exos = tousLesExercices();
    const txt = texteIA(choisis.map(c => ({ titre: sansEmoji(c.label),
      exercices: exosPageChapitre(exos, chapitreDe(c.id)).map(e => ({ code: codeItem(e), comp: e.comp, titre: e.titre })).filter(e => e.code),
      pas: itemsPas().filter(i => i.chap === c.id).map(i => ({ code: i.codeCourt, titre: i.titre })),
      simulations: c.sims.filter(id => nomsSim[id]).map(id => ({ id, titre: nomsSim[id] })) })), MAX_EXOS);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/plain;charset=utf-8' }));
    a.download = 'paillasse-preparer-un-controle.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <div data-fichier-ia style={{ background: '#eef4fb', borderRadius: 14, padding: '12px 14px', textAlign: 'left', fontSize: 13.5, lineHeight: 1.55, color: '#0c1a2e' }}>
      <b>Comment faire ?</b>
      <ol style={{ margin: '4px 0 8px', paddingLeft: 20 }}>
        <li>Cochez les chapitres du contrôle et téléchargez le fichier.</li>
        <li>Donnez ce fichier et votre énoncé à l’IA de votre choix, avec la phrase « Suis la consigne du fichier ». L’énoncé ne passe pas par Paillasse.</li>
        <li>Collez ci-dessous le bloc qu’elle vous rend, relisez, créez le devoir.</li>
      </ol>
      <label style={{ fontWeight: 700 }}>Niveau{' '}
        <select value={niveau} onChange={e => { setNiveau(e.target.value); setPartie(''); }} style={champ} data-niveau-ia>
          <option value="">Choisir…</option>
          {NIVEAUX_CHAPITRES.map(n => <option key={n.key} value={n.key}>{n.label}</option>)}
        </select></label>
      {parties.length > 1 && <label style={{ fontWeight: 700, display: 'block', marginTop: 8 }}>Partie{' '}
        <select value={partie} onChange={e => setPartie(e.target.value)} style={{ ...champ, maxWidth: '100%' }} data-partie-ia>
          <option value="">Toutes les parties</option>
          {parties.map(x => <option key={x} value={x}>{x}</option>)}
        </select></label>}
      {niveau && <div style={{ display: 'grid', gap: 2, margin: '8px 0', maxHeight: 220, overflowY: 'auto' }}>
        {chapitresDuNiveau(niveau).filter(c => !partie || c.rubrique === partie).sort((a, b) => enCours.some(x => x.id === b.id) - enCours.some(x => x.id === a.id)).map(c => <label key={c.id} style={{ display: 'flex', gap: 8, alignItems: 'center', minHeight: 32 }}>
          <input type="checkbox" checked={coches.has(c.id)} onChange={() => setCoches(s => { const n = new Set(s); if (!n.delete(c.id)) n.add(c.id); return n; })} />{sansEmoji(c.label)}</label>)}
      </div>}
      {choisis.length > 0 && <div role="status" data-coches-ia style={{ margin: '0 0 8px', color: KIT.txt2 }}>{choisis.length} chapitre{choisis.length > 1 ? 's cochés' : ' coché'}{partie && choisis.some(c => c.rubrique !== partie) ? ', dont certains dans une autre partie' : ''}.</div>}
      <button type="button" data-telecharger-ia disabled={!choisis.length} onClick={telecharger} style={{ ...styleBouton(true, '#0b4f94'), opacity: choisis.length ? 1 : 0.5 }}>
        Télécharger le fichier pour mon IA</button>
    </div>);
}

export function SaisieParcours({ texte, setTexte, classe }) {
  const r = lireParcours(texte);
  return (
    <div data-saisie-parcours style={{ display: 'grid', gap: 8 }}>
      <FichierIA classe={classe} />
      <label style={{ fontSize: 13, fontWeight: 700 }}>Les codes des exercices, une ligne par rubrique
        <textarea value={texte} onChange={e => setTexte(e.target.value)} rows={6} data-texte-parcours spellCheck={false}
          placeholder={'A : SAPP89, SAPP7, …\nB : …\nC : …\nRepères : SAPP89, VAL5, ANA1755\nRevoir : SIM429\nQuestion 1 : ANA2096'}
          style={{ ...champ, width: '100%', display: 'block', marginTop: 4, fontFamily: 'ui-monospace, monospace' }} /></label>
      <div style={{ fontSize: 12.5, color: KIT.txt2 }}>« Repères » : trois exercices que l’élève essaie d’abord, pour que le site lui conseille un parcours. « Revoir » : simulations facultatives. « Question 1 : … » : les élèves voient combien de questions ils ont préparées. Tous les parcours restent ouverts à chaque élève.</div>
      {texte.trim() && <div role="status" data-resume-parcours style={{ fontSize: 13.5, fontWeight: 700 }}>A : {r.nb.a} · B : {r.nb.b} · C : {r.nb.c} · repères : {r.nb.r} · simulations : {r.nb.s}{r.nb.q > 0 && <> · questions du contrôle reliées : {r.nb.q}</>}</div>}
      {r.erreurs.length > 0 && <ul role="alert" style={{ margin: 0, paddingLeft: 18, color: '#b91c1c', fontSize: 13.5 }}>{r.erreurs.slice(0, 6).map(x => <li key={x}>{x}</li>)}</ul>}
    </div>);
}

// chargé à la demande : le cahier entraîne les ateliers d’exercices
const CahierCharge = paresseux(() => import('./Cahier'), 'Cahier');
export function BoutonCahier({ d, p, par }) {
  const [ouvert, setOuvert] = useState(false);
  const fermer = useCallback(() => setOuvert(false), []);
  return (<>
    <button type="button" data-cahier={p} onClick={() => setOuvert(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, border: '1.5px solid #cfdcec', background: '#fff', borderRadius: 12, padding: '6px 12px', cursor: 'pointer', font: '700 14px Inter, system-ui, sans-serif', color: '#0c1a2e', textAlign: 'left' }}><Pic n="printer" /><span>Parcours {p.toUpperCase()} sur papier<small style={{ display: 'block', font: '500 12px Inter, sans-serif', color: '#64748b' }}>Énoncés à imprimer ou en PDF, sans corrigés</small></span></button>
    {ouvert && <Suspense fallback={null}><CahierCharge d={d} p={p} par={par} onFermer={fermer} /></Suspense>}
  </>);
}

export const ouvrirExo = (par, cle, naviguer) => { const it = par.get(cleBase(cle)); if (it?.atelier) figerValeurs(`${it.atelier}:${it.ex}`); return it?.atelier ? naviguer(it.atelier, it.ex, true) : naviguer(it?.sim ?? Number(cle.slice(4)), null, true); };
export function CarteParcours({ d, par: exos, naviguer, maintenant, lignes, auteur }) {
  const par = avecPas(exos);
  const e = etatParcours(d, lignes || []);
  const [choisi, setChoisi] = useState(null);
  const [tout, setTout] = useState(false);
  const vu = choisi || e.courant, info = infoEcheance(d.echeance, maintenant, e.termine), fin = finEcheance(d.echeance);
  const rang = PARCOURS.findIndex(([p]) => p === vu), suivant = PARCOURS[rang + 1]?.[0];
  const ouvrir = cle => ouvrirExo(par, cle, naviguer);
  const ligne = (x, cle = x.cle) => { const it = par.get(cleBase(cle)); return (
    <div key={cle} data-exo-parcours={cleBase(cle)} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, opacity: x.fait ? 0.7 : 1 }}>
      <span aria-label={x.fait ? 'fait' : 'à faire'} style={{ fontSize: 17 }}><Pic n={x.fait ? 'ok' : 'empty'} /></span>
      <span style={{ flex: 1, textAlign: 'left', color: '#1e293b', textDecoration: x.fait ? 'line-through' : 'none' }}>{it ? <><b style={{ color: '#64748b' }}>{codeItem(it)}</b> · {it.titre}</> : <i>Exercice introuvable (retiré du site ?)</i>}</span>
      {it && !x.fait && <button type="button" className="dv-btn" onClick={() => ouvrir(cle)}>Y aller <Pic n="play" /></button>}
    </div>); };
  const titre = { fontSize: 13.5, fontWeight: 800, color: '#0c1a2e', margin: '12px 0 6px' };
  return (
    <div className="dv-carte" data-carte-parcours style={{ borderLeft: `5px solid ${e.termine ? '#16a34a' : '#0b4f94'}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', flex: 1, minWidth: 160 }}><Pic n={e.termine ? 'party' : 'target'} />{d.titre}</div>
        <span className="dv-puce" style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#475569' }}>{fin ? `${fin.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} · ` : ''}{info.texte}</span>
      </div>
      {auteur && <div style={{ fontSize: 13, color: '#475569' }}>Donné par <b>{auteur}</b></div>}
      <div data-avertissement style={{ margin: '10px 0 0', padding: '10px 12px', borderRadius: 14, background: '#fff7e6', border: '1px solid #f5d28a', color: '#5c3b00', fontSize: 13.5, lineHeight: 1.5 }}>
        <Pic n="pencil" /><b>Ta feuille et ton stylo d’abord.</b> {AVERTISSEMENT.replace(/^Avant de commencer : p/, 'P')}</div>
      {e.reperes.length > 0 && <>
        <div style={titre}>{e.conseille ? <>Tes repères sont faits : on te conseille le parcours {e.conseille.toUpperCase()}.</> : <>Commence par ces {e.reperes.length} exercices repères, sans regarder la correction avant d’avoir répondu.</>}</div>
        {!e.conseille && <div style={{ display: 'grid', gap: 6 }}>{e.reperes.map(x => ligne({ ...x, fait: x.essaye }, x.cle))}</div>}
      </>}
      <Jauge d={d} lignes={lignes || []} />
      <div role="group" aria-label="Choisir un parcours" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '12px 0 8px' }}>
        {PARCOURS.map(([p, nom]) => (
          <button key={p} type="button" aria-pressed={vu === p} data-parcours={p} onClick={() => setChoisi(p)}
            style={{ border: `2px solid ${vu === p ? '#0b4f94' : '#cdd9e8'}`, background: vu === p ? '#eaf2fb' : '#fff', borderRadius: 14, padding: '7px 12px', font: '700 13.5px Inter, system-ui, sans-serif', color: '#0c1a2e', cursor: 'pointer', textAlign: 'left' }}>
            {nom}<span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b' }}>{compte(e.listes[p])} réussis{e.courant === p ? ' · pour toi maintenant' : ''}</span></button>))}
      </div>
      <Suite liste={e.listes[vu]} echeance={d.echeance} maintenant={maintenant} ligne={ligne} par={par} attendre={e.reperes.length > 0 && !e.conseille && !choisi} tout={tout} setTout={setTout} />
      <div style={{ marginTop: 10 }}><BoutonCahier key={vu} d={d} p={vu} par={par} /></div>
      <Refaire d={d} lignes={lignes || []} maintenant={maintenant} ligne={ligne} />
      <Repetition d={d} lignes={lignes || []} liste={e.listes[vu]} maintenant={maintenant} ligne={ligne} />
      {suivant && e.reste(vu) <= 1 && <div role="status" data-monter style={{ marginTop: 10, padding: '10px 12px', borderRadius: 14, background: '#dcfce7', border: '1px solid #86efac', color: '#14532d', fontSize: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ flex: '1 1 220px' }}><b>Bravo, monte d’un cran !</b> Pour viser une très bonne note, va jusqu’au bout du parcours C.</span>
        <button type="button" className="dv-btn" onClick={() => setChoisi(suivant)}>Passer au parcours {suivant.toUpperCase()}</button></div>}
      {e.termine && <div style={{ marginTop: 8, fontWeight: 700, color: '#166534' }}>Parcours C réussi en entier, bravo !</div>}
      {e.revoir.length > 0 && <>
        <div style={titre}>Pour revoir (facultatif)</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{e.revoir.map(cle => <button key={cle} type="button" className="dv-doc" onClick={() => ouvrir(cle)}>{nomSim(par, cle)}</button>)}</div>
      </>}
    </div>);
}

// Ce qu’on voit d’un parcours : une barre et le seul exercice suivant ; la liste complète, rangée par thème, se déplie à la demande.
function Suite({ liste, echeance, maintenant, ligne, par, attendre, tout, setTout }) {
  const faits = liste.filter(x => x.fait).length;
  const themes = new Map();
  for (const x of liste) { const t = par.get(cleBase(x.cle))?.domaine || 'Autres'; themes.set(t, [...(themes.get(t) || []), x]); }
  return (
    <div data-suite-parcours>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={liste.length} aria-valuenow={faits} aria-label="Avancement du parcours" className="dv-barre" style={{ marginBottom: 8 }}>
        <i style={{ width: `${liste.length ? (100 * faits) / liste.length : 0}%`, background: '#16a34a' }} /></div>
      {!attendre && <Seance liste={liste} echeance={echeance} maintenant={maintenant} ligne={ligne} />}
      <button type="button" className="dv-lien" aria-expanded={tout} onClick={() => setTout(!tout)}>{tout ? 'Replier la liste' : `Voir les ${liste.length} exercices, par thème`}</button>
      {tout && [...themes].map(([t, l]) => <div key={t} style={{ marginTop: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: '#0b4f94', textAlign: 'left', margin: '0 0 4px' }}>{t} · {compte(l)}</div>
        <div style={{ display: 'grid', gap: 6 }}>{l.map(x => ligne(x))}</div></div>)}
    </div>);
}

export function SuiviParcours({ d, eleves, lignes, carnet }) {
  const td = { padding: '4px 8px', textAlign: 'center' };
  return (
    <table data-suivi-parcours style={{ borderCollapse: 'collapse', fontSize: 13.5 }}>
      <thead><tr style={{ color: KIT.txt2 }}><th style={{ ...td, textAlign: 'left' }}>Élève</th><th style={td}>Repères essayés</th><th style={td}>Conseillé</th>{PARCOURS.map(([p]) => <th key={p} style={td}>{p.toUpperCase()}</th>)}</tr></thead>
      <tbody>{eleves.map(el => { const e = etatParcours(d, lignes.filter(l => l.user_id === el.user_id)); return (
        <tr key={el.user_id} style={{ borderTop: `1px solid ${KIT.bord}` }}>
          <td style={{ ...td, textAlign: 'left', whiteSpace: 'nowrap' }}>{nomAffiche(carnet, el.identifiant)}</td>
          <td style={td}>{e.reperes.filter(r => r.essaye).length}/{e.reperes.length}</td>
          <td style={td}>{e.conseille ? e.conseille.toUpperCase() : '·'}</td>
          {PARCOURS.map(([p]) => <td key={p} style={td}>{compte(e.listes[p])}</td>)}
        </tr>); })}</tbody>
    </table>);
}

// Avant le contrôle : quoi reprendre en classe (les exercices du devoir les plus ratés).
export function DifficultesParcours({ d, eleves, lignes, carnet, par: exos }) {
  const par = avecPas(exos);
  const liste = difficultesDevoir(d, eleves, lignes);
  const [tout, setTout] = useState(false);
  if (!liste.length) return <p data-difficultes style={{ fontSize: 13.5, color: KIT.txt2, margin: '6px 0 0' }}>Aucune difficulté repérée pour l’instant : soit les élèves réussissent, soit ils n’ont pas encore travaillé.</p>;
  const noms = l => l.map(id => nomAffiche(carnet, id)).join(', ');
  return (
    <div data-difficultes style={{ marginTop: 6 }}>
      <ol style={{ margin: 0, paddingLeft: 22, fontSize: 14, lineHeight: 1.55 }}>
        {(tout ? liste : liste.slice(0, 5)).map(x => {
          const item = par.get(cleBase(x.cle));
          return (
            <li key={x.cle} style={{ marginBottom: 8 }}>
              <b>{item ? codeItem(item) : ''}</b> {item?.titre || x.cle}
              {item?.atelier && <> · <a href={`?sim=${item.atelier}&ex=${encodeURIComponent(item.ex)}`} target="_blank" rel="noreferrer">ouvrir pour la classe</a></>}
              <div style={{ fontWeight: 700, color: '#991b1b' }}>{x.nb} élève{x.nb > 1 ? 's' : ''} en difficulté sur {x.travailles} qui {x.travailles > 1 ? 'l’ont travaillé' : 'l’a travaillé'}</div>
              <div style={{ fontSize: 13, color: KIT.txt2 }}>
                {x.bloque.length > 0 && <div>Pas encore réussi : {noms(x.bloque)}</div>}
                {x.correction.length > 0 && <div>Réussi après la correction : {noms(x.correction)}</div>}
                {x.essais.length > 0 && <div>Réussi après 3 essais ou plus : {noms(x.essais)}</div>}
              </div>
            </li>);
        })}
      </ol>
      {liste.length > 5 && <button type="button" onClick={() => setTout(v => !v)} style={{ background: 'none', border: 0, padding: '6px 0', color: '#0b4f94', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>{tout ? 'Voir seulement les 5 premiers' : `Voir les ${liste.length} exercices`}</button>}
    </div>);
}

export function corpsFeuille(d, exos) {
  const par = avecPas(exos);
  const liste = cles => cles.map(c => `<tr><td style="width:1.2em">☐</td><td style="width:6em"><b>${echapper(par.get(cleBase(c)) ? codeItem(par.get(cleBase(c))) || '' : '')}</b></td><td style="text-align:left">${echapper(par.get(cleBase(c))?.titre || c)}</td></tr>`).join('');
  const table = cles => `<table class="imp-table" style="width:100%">${liste(cles)}</table>`;
  const reperes = clesDe(d, 'r'), revoir = d.cles.filter(c => c.startsWith('sim:'));
  return `${enteteImpression(d.titre)}
<p style="border:1.5px solid #111;padding:6px 10px"><b>${echapper(AVERTISSEMENT)}</b></p>
<p>Sur paillasse-virtuelle.fr, tape le code d’un exercice dans « Ouvrir avec un code », ou connecte-toi à ton compte.</p>
${reperes.length ? `<div class="imp-bloc"><h2>Pour commencer : les repères</h2>${table(reperes)}<p>Tous réussis sans la correction : parcours C. Tous sauf un : parcours B. Sinon : parcours A.</p></div>` : ''}
${PARCOURS.map(([p]) => `<div class="imp-bloc"><h2>Parcours ${echapper(NOM_PARCOURS[p])}</h2>${table(clesDe(d, p))}</div>`).join('')}
<p><b>Tu as réussi ton parcours ? Monte d’un cran</b> dès qu’il te reste au plus un exercice : A puis B puis C, en ne faisant que les codes nouveaux.</p>
${revoir.length ? `<p>Pour revoir (facultatif) : ${revoir.map(c => echapper(nomSim(par, c))).join(' ; ')}.</p>` : ''}`;
}
export function imprimerParcours(d, par) {
  if (!imprimerPage({ titre: d.titre, corps: corpsFeuille(d, par) })) window.alert(MSG_FENETRE_BLOQUEE);
}
