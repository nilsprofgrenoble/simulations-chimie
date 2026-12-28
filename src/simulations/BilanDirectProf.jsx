// Bilan nominatif des séances terminées (étoiles, réussite, conseils « à retravailler » que le professeur peut retirer)
import { useState, useEffect, lazy, Suspense } from 'react';
import { Etoiles, styleBoite, stylePetitBouton } from '../commun';
import { sousThemesDe } from '../sousThemes';
import { BANQUE_DIRECT } from './directBanque';
import { identifiantsBanque, lienPartage, courrielPartage } from './directPartage';
import { seancesTerminees, questionsDe, bilansDeSeance, conseilsDeSeance, retirerConseil, classementDe, conserverSeance, supprimerSeances, majSeance, copierSeance, activitesDeSeance } from './direct';
import { ClassementDirect } from './ClassementDirect';
import { FichePseudo } from './EncartEngagement';
import { ACTIVITES } from '../interactifListe';

const RetenirSeance = lazy(() => import('../RetenirSeance'));
const RevoirActivite = lazy(() => import('../PariDirect').then(m => ({ default: m.RevoirActivite })));
const MOIS = [[1, '1 mois'], [3, '3 mois'], [6, '6 mois'], [12, '1 an']];
const dateCourte = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const heure = d => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h ');
// Ce qu'une séance contenait, en clair : sans cela, toutes les séances d'activités s'appellent « Questions interactives · 0 question »
const contenu = s => {
  const n = s.direct_questions?.[0]?.count ?? 0, noms = (s.interactives || []).map(c => ACTIVITES.find(a => a.cle === c)?.nom.replace(/^\d\.\s*/, '')).filter(Boolean);
  return [n ? `${n} question${n > 1 ? 's' : ''}` : null, ...noms].filter(Boolean).join(' · ') || 'Activités interactives';
};

export function BilanDirectProf({ classeId, classeNom, eleves, rafraichir, onReutiliser, autresClasses = [] }) {
  const [liste, setListe] = useState(null), [choix, setChoix] = useState(null), [data, setData] = useState(null), [err, setErr] = useState(''), [projete, setProjete] = useState(false), [info, setInfo] = useState(''), [occupe, setOccupe] = useState(false), [age, setAge] = useState(3), [rech, setRech] = useState(0);
  useEffect(() => {
    let vivant = true;
    seancesTerminees(classeId).then(l => { if (vivant) { setListe(l); setChoix(c => (l.some(x => x.id === c) ? c : l[0]?.id ?? null)); } }).catch(() => { if (vivant) setListe([]); });
    return () => { vivant = false; };
  }, [classeId, rafraichir, rech]);
  const [partage, setPartage] = useState(null);   // { id, chapitre, ids } : questions de la banque de la séance choisie, pour « Envoyer cette séance à un collègue »
  useEffect(() => {
    if (!choix) return undefined;
    let vivant = true;
    questionsDe(choix).then(qs => { if (vivant) { const r = identifiantsBanque(qs, BANQUE_DIRECT); setPartage(r ? { id: choix, ...r } : null); } }).catch(() => { if (vivant) setPartage(null); });
    return () => { vivant = false; };
  }, [choix]);
  const [activites, setActivites] = useState({ id: null, liste: [] }), [revue, setRevue] = useState(null);
  useEffect(() => {
    if (!choix) return undefined;
    let vivant = true;
    activitesDeSeance(choix).then(liste => { if (vivant) setActivites({ id: choix, liste }); });
    return () => { vivant = false; };
  }, [choix]);
  const gardees = activites.id === choix ? activites.liste : [];
  const [maj, setMaj] = useState(0), [versOu, setVersOu] = useState(null);   // séance dont on choisit où la refaire
  const [fiche, setFiche] = useState(false);
  useEffect(() => {
    if (!choix) return undefined;
    let vivant = true;
    Promise.all([bilansDeSeance(choix), conseilsDeSeance(choix), classementDe(choix)])
      .then(([b, c, top]) => { if (vivant) { setData({ id: choix, b, c, top }); setErr(''); } })
      .catch(() => { if (vivant) setErr('Bilan indisponible pour le moment.'); });
    return () => { vivant = false; };
  }, [choix, maj]);
  const agir = async (f, ok) => { setOccupe(true); setErr(''); setInfo(''); try { await f(); if (ok) setInfo(ok); setRech(r => r + 1); } catch (e) { setErr(e?.message || 'Action impossible pour le moment.'); } setOccupe(false); };
  const conserver = s => agir(() => conserverSeance(s.id, !s.conservee));
  const renommer = s => { const t = window.prompt('Nouveau nom de la séance :', s.titre); if (t === null || !t.trim()) return; agir(() => majSeance(s.id, { titre: t.trim().slice(0, 80) })); };
  const supprimer = s => {
    if (!window.confirm(`Supprimer la séance « ${s.titre} » ?\n\nSes questions, les réponses et le bilan disparaissent, ainsi que les étoiles et les conseils « à retravailler » que les élèves en ont obtenus. Cette action est définitive.\n\n(Pour la garder, utilisez plutôt « Conserver ».)`)) return;
    agir(() => supprimerSeances([s.id]), 'Séance supprimée.');
  };
  const reutiliser = s => agir(async () => { const r = await copierSeance(classeId, s.id, `${s.titre} (copie)`); onReutiliser?.(); setInfo(`Séance préparée « ${r.seance.titre} » créée avec ${r.nb} question${r.nb > 1 ? 's' : ''} : retrouvez-la dans « Séances préparées ».`); });
  // « La même dans une autre classe » (ou avec un code) : mêmes questions, nouvelle séance préparée là où l'on veut ; la classe d'origine n'est pas touchée
  const memeAilleurs = (s, cible) => agir(async () => {
    const r = await copierSeance(cible.id || null, s.id, `${s.titre} (copie)`);
    setVersOu(null);
    setInfo(`Séance préparée « ${r.seance.titre} » créée avec ${r.nb} question${r.nb > 1 ? 's' : ''} pour ${cible.id ? `« ${cible.nom} »` : 'une séance avec code'} : ${cible.id ? 'ouvrez cette classe, onglet « Questions en direct », rubrique « Séances préparées »' : 'onglet « Questions en direct », bouton « Avec un code (sans compte) », rubrique « Séances préparées »'}.`);
  });
  const anonymes = (data?.id === choix ? data.top : []).filter(l => (l.adj === null || l.adj === undefined) && !l.numero).length;     // comptes sans pseudo visible dans le top 5
  const limite = new Date(); limite.setMonth(limite.getMonth() - age);
  const anciennes = (liste || []).filter(s => !s.conservee && new Date(s.cree_le) < limite);
  const nettoyer = () => {
    if (!anciennes.length) return;
    if (!window.confirm(`Supprimer ${anciennes.length} séance${anciennes.length > 1 ? 's' : ''} non conservée${anciennes.length > 1 ? 's' : ''} de plus de ${MOIS.find(m => m[0] === age)[1]} ?\n\nLeurs questions, réponses, bilans, étoiles et conseils « à retravailler » des élèves disparaissent. Les séances conservées (★) ne sont pas touchées. Action définitive.`)) return;
    agir(() => supprimerSeances(anciennes.map(s => s.id)), `${anciennes.length} séance${anciennes.length > 1 ? 's supprimées' : ' supprimée'}.`);
  };
  if (!liste?.length) return null;
  const triees = [...liste].sort((a, b) => Number(!!b.conservee) - Number(!!a.conservee) || new Date(b.cree_le) - new Date(a.cree_le));
  const nom = id => eleves.find(e => e.user_id === id)?.identifiant || 'élève';
  const nomTheme = c => sousThemesDe(c.chapitre).find(x => x.id === c.theme)?.nom;
  const basculer = async c => { try { await retirerConseil(c.id, !c.retire); setMaj(m => m + 1); } catch { setErr('Modification impossible.'); } };
  const lignes = data?.id === choix ? [...data.b].sort((a, b) => b.nb_justes - a.nb_justes || a.temps_justes_s - b.temps_justes_s || nom(a.user_id).localeCompare(nom(b.user_id), 'fr')) : [];
  return (
    <details data-bilan-direct style={{ ...styleBoite, maxWidth: 760, marginTop: 12 }}>
      <summary style={{ cursor: 'pointer', fontSize: 17, fontWeight: 700 }}>Séances passées et bilans ({liste.length})</summary>
      <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <span style={{ color: '#64748b', fontSize: 13.5 }}>{liste.length} séance{liste.length > 1 ? 's' : ''} · {liste.filter(s => s.conservee).length} conservée{liste.filter(s => s.conservee).length > 1 ? 's' : ''} · 100 séances au maximum par classe (les séances préparées comptent aussi)</span>
      </div>
      <div data-archives role="listbox" aria-label="Séances terminées" style={{ display: 'grid', gap: 4, maxHeight: 300, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6, background: '#fff' }}>
        {triees.map(s => {
          const sel = s.id === choix;
          return (
            <div key={s.id} data-archive role="option" aria-selected={sel} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '6px 8px', borderRadius: 10, background: sel ? '#eff6ff' : 'transparent', border: sel ? '1.5px solid #0b4f94' : '1.5px solid transparent' }}>
              <button type="button" onClick={() => conserver(s)} disabled={occupe} aria-pressed={!!s.conservee} aria-label={s.conservee ? 'Ne plus conserver cette séance' : 'Conserver cette séance'} title={s.conservee ? 'Conservée : ne sera pas supprimée par le nettoyage' : 'Conserver cette séance'}
                style={{ border: 0, background: 'none', cursor: 'pointer', fontSize: 22, lineHeight: 1, color: s.conservee ? '#f59e0b' : '#cbd5e1', padding: 2 }}>{s.conservee ? '★' : '☆'}</button>
              <button type="button" onClick={() => setChoix(s.id)} style={{ flex: '1 1 200px', minWidth: 0, textAlign: 'left', border: 0, background: 'none', cursor: 'pointer', font: 'inherit', padding: 0 }}>
                <b>{s.titre}</b><div style={{ color: '#64748b', fontSize: 13 }}>{dateCourte(s.cree_le)} à {heure(s.cree_le)}</div>
                <div style={{ color: '#334155', fontSize: 13.5 }}>{contenu(s)}</div>
              </button>
              <button type="button" onClick={() => reutiliser(s)} disabled={occupe} style={stylePetitBouton(false, '#0b4f94')} title="Copier ses questions dans une nouvelle séance préparée">Réutiliser</button>
              <button type="button" data-meme-ailleurs aria-expanded={versOu === s.id} onClick={() => setVersOu(v => (v === s.id ? null : s.id))} disabled={occupe} style={stylePetitBouton(false, '#0b4f94')} title="Les mêmes questions dans une autre de vos classes, ou avec un code">La même dans une autre classe</button>
              {versOu === s.id && <div data-meme-ailleurs-choix style={{ flex: '1 1 100%', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', fontSize: 13.5, paddingLeft: 30 }}>
                <span style={{ color: '#475569' }}>Créer la séance préparée pour :</span>
                {autresClasses.map(c => <button key={c.id} type="button" onClick={() => memeAilleurs(s, c)} disabled={occupe} style={stylePetitBouton(false, '#0b4f94')}>{c.nom}</button>)}
                <button type="button" data-meme-code onClick={() => memeAilleurs(s, { id: null })} disabled={occupe} style={stylePetitBouton(false, '#475569')}>Avec un code (sans compte)</button>
              </div>}
              <button type="button" onClick={() => renommer(s)} disabled={occupe} style={stylePetitBouton(false, '#475569')}>Renommer</button>
              <button type="button" onClick={() => supprimer(s)} disabled={occupe || !!s.conservee} title={s.conservee ? 'Retirez d’abord la conservation (★)' : undefined} style={{ ...stylePetitBouton(false, '#b91c1c'), opacity: s.conservee ? 0.4 : 1 }}>Supprimer</button>
            </div>);
        })}
      </div>
      {partage && partage.id === choix && (
        <div data-envoyer-collegue style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <a href={courrielPartage(classeNom, lienPartage(`${window.location.origin}${import.meta.env.BASE_URL}`, partage)).href} style={{ ...stylePetitBouton(false, '#0b4f94'), textDecoration: 'none', display: 'inline-block' }}>Envoyer cette séance à un collègue</a>
          <span style={{ color: '#64748b', fontSize: 13 }}>Ouvre votre messagerie avec un message prêt : rien n’est envoyé par le site. Le lien ne contient que les questions de la banque, aucun élève.</span>
        </div>)}
      <div data-nettoyage style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 14 }}>
        <span>Nettoyer :</span>
        <label>supprimer les séances non conservées de plus de{' '}
          <select value={age} onChange={e => setAge(Number(e.target.value))} aria-label="Âge minimal" style={{ padding: '3px 6px', borderRadius: 8 }}>{MOIS.map(([n, t]) => <option key={n} value={n}>{t}</option>)}</select></label>
        <button type="button" onClick={nettoyer} disabled={occupe || !anciennes.length} style={stylePetitBouton(false, '#b91c1c')}>{anciennes.length ? `Supprimer (${anciennes.length})` : 'Rien à supprimer'}</button>
      </div>
      {info && <div role="status" style={{ color: '#15803d', fontWeight: 700, fontSize: 14 }}>{info}</div>}
      {data?.id === choix && data.top?.length > 0 && (
        <div style={{ display: 'grid', gap: 8, maxWidth: 440 }}>
          <ClassementDirect lignes={data.top} />
          {anonymes > 0 && (
            <div data-rappel-pseudo style={{ background: '#fff7ed', border: '1px solid #fdba74', borderRadius: 12, padding: '8px 12px', fontSize: 14, lineHeight: 1.5 }}>
              {anonymes} élève{anonymes > 1 ? 's' : ''} de ce top 5 {anonymes > 1 ? 'n’ont' : 'n’a'} pas choisi de pseudo visible : {anonymes > 1 ? 'ils apparaissent' : 'il apparaît'} comme « Élève anonyme » et {anonymes > 1 ? 'ne peuvent' : 'ne peut'} pas porter de titre.{' '}
              <button type="button" onClick={() => setFiche(true)} style={{ border: 'none', background: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#c2410c', textDecoration: 'underline', cursor: 'pointer' }}>Inviter mes élèves à choisir leur pseudo ▶</button>
            </div>)}
          <div><button type="button" onClick={() => setProjete(true)} style={{ border: '1.5px solid #cbd5e1', background: '#fff', borderRadius: 10, padding: '6px 14px', fontWeight: 700, cursor: 'pointer' }}>Projeter le classement</button></div>
        </div>)}
      {projete && data?.top?.length > 0 && (
        <div role="dialog" aria-modal="true" aria-label="Classement projeté" onClick={() => setProjete(false)} style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#fff', padding: 'clamp(24px, 5vh, 72px) clamp(24px, 5vw, 80px)', overflow: 'auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ maxWidth: 900, margin: '0 auto' }}><ClassementDirect lignes={data.top} gros /></div>
          <button type="button" onClick={() => setProjete(false)} style={{ position: 'fixed', right: 14, bottom: 14, border: '1.5px solid #cbd5e1', background: '#fff', borderRadius: 10, padding: '8px 16px', fontWeight: 700, cursor: 'pointer' }}>Fermer</button>
        </div>)}
      {fiche && <FichePseudo lien={`${window.location.origin}${import.meta.env.BASE_URL}`} onFermer={() => setFiche(false)} />}
      {err && <div role="alert" style={{ color: '#b91c1c' }}>{err}</div>}
      {gardees.length > 0 && <div data-reponses-classe style={{ display: 'grid', gap: 6 }}>
        <b style={{ fontSize: 15 }}>Les réponses de la classe, sans aucun nom</b>
        {gardees.map(g => <button key={g.id} type="button" data-revoir={g.cle} onClick={() => setRevue(g)} style={{ ...stylePetitBouton(false, '#0b4f94'), minHeight: 44, textAlign: 'left' }}>
          Revoir : {ACTIVITES.find(a => a.cle === g.cle)?.nom.replace(/^\d\.\s*/, '') || g.cle} ({g.recus} réponse{g.recus > 1 ? 's' : ''})</button>)}
      </div>}
      {revue && <Suspense fallback={null}><RevoirActivite cle={revue.cle} recus={revue.recus} traces={revue.traces} classeNom={classeNom} onFermer={() => setRevue(null)}/></Suspense>}
      {data?.id === choix && !lignes.length && !gardees.length && <p style={{ margin: 0, color: '#64748b' }}>{liste.find(s => s.id === choix)?.direct_questions?.[0]?.count ? 'Aucun élève avec compte n’a répondu pendant cette séance.' : 'Les réponses aux activités interactives ne sont pas gardées après la séance : voici ce qu’elle faisait retenir.'}</p>}
      {(liste.find(s => s.id === choix)?.interactives?.length > 0) && <Suspense fallback={null}><RetenirSeance cles={liste.find(s => s.id === choix).interactives} titre="À retenir de cette séance" petit /></Suspense>}
      {lignes.length > 0 && (
        <table style={{ borderCollapse: 'collapse', fontSize: 14 }}>
          <thead><tr style={{ textAlign: 'left', color: '#475569' }}><th>Rang</th><th>Élève</th><th>Étoiles</th><th>Réussies</th><th>Temps des justes</th><th>À retravailler (proposé automatiquement à l’élève)</th></tr></thead>
          <tbody>{lignes.map(b => (
            <tr key={b.user_id} style={{ borderTop: '1px solid #e2e8f0', verticalAlign: 'top' }}>
              <td style={{ padding: '6px 10px 6px 0', color: '#64748b' }}>{b.nb_justes > 0 ? lignes.findIndex(x => x.user_id === b.user_id) + 1 : '—'}</td>
              <td style={{ padding: '6px 10px 6px 0', fontWeight: 700 }}>{nom(b.user_id)}</td>
              <td style={{ padding: '6px 10px 6px 0' }}>{b.etoiles > 0 ? <Etoiles n={b.etoiles} /> : '—'}</td>
              <td style={{ padding: '6px 10px 6px 0' }}>{b.nb_justes} / {b.nb_repondues} <span style={{ color: '#64748b' }}>({b.nb_questions} posées)</span></td>
              <td style={{ padding: '6px 10px 6px 0', color: '#64748b' }}>{b.nb_justes > 0 ? `${Math.round(b.temps_justes_s)} s` : '—'}</td>
              <td style={{ padding: '6px 0' }}>{data.c.filter(c => c.user_id === b.user_id && nomTheme(c)).map(c => (
                <div key={c.id} style={{ textDecoration: c.retire ? 'line-through' : 'none', color: c.retire ? '#94a3b8' : 'inherit' }}>
                  {nomTheme(c)} <span style={{ color: '#64748b' }}>({c.nb_ratees}/{c.nb_reponses})</span>{' '}
                  <button type="button" onClick={() => basculer(c)} style={{ border: 0, background: 'none', color: '#1d4ed8', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontSize: 13 }}>{c.retire ? 'rétablir' : 'retirer'}</button>
                </div>))}</td>
            </tr>))}</tbody>
        </table>)}
      </div>
    </details>);
}
