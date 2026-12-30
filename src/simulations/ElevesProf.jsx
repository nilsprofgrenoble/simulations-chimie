import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { KIT, stylePetitBouton } from "../commun";
import { lireDevoirs } from "../devoirsServeur";
import { suiviClasse } from "../devoirs";
import { codeDe } from "../codeDe";
import { agreger, formatDuree, formatDate } from "./Compte";
import { ACCENT, ACCENT_CLAIR } from "../theme";
import { estSimulation, estDefi, tempsParSimulation } from "../suivi";
import { rest, getSession } from "../serveur";
import { signauxSuspects } from "../classement";
import { Pic } from "../Pictos";
import CarnetPrenoms from "./CarnetPrenoms";
import { useGroupes, membresDe } from "../groupesClasse";
import { ChoixGroupe, GroupesClasse } from "./GroupesClasse";
import { useCarnet, prenomDe, pseudoDe } from "../carnetEleves";

const GrapheurEleveProf = lazy(() => import('./GrapheurEleveProf'));   // chargé seulement quand le professeur ouvre le grapheur d'un élève

// Vue « Élèves » du suivi professeur : une carte par élève, dans l'ordre
// temps passé sur le site → devoirs faits → dernière activité ; le détail (exercices, défis, essais…) se déplie.
const JOUR = 86400000;
const VERT = '#15803d', ORANGE = '#b45309', GRIS = '#64748b';

const jours = iso => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / JOUR) : null);
const texteJours = j => (j === null ? 'Jamais venu' : j <= 0 ? 'Aujourd’hui' : j === 1 ? 'Hier' : `Il y a ${j} jours`);
// Actif : venu dans les 7 derniers jours. Peu actif : jusqu'à 3 semaines. Sinon : inactif. (Le texte accompagne toujours la couleur.)
const statut = j => (j === null ? { t: 'Jamais venu', c: GRIS } : j <= 7 ? { t: 'Actif', c: VERT } : j <= 21 ? { t: 'Peu actif', c: ORANGE } : { t: 'Inactif', c: '#b91c1c' });

const TRIS = [['temps', 'Temps passé'], ['devoirs', 'Devoirs faits'], ['activite', 'Dernière activité'], ['id', 'Identifiant']];

export function ElevesProf({ classe, eleves, lignes, aVerifier = [], exos, defis, etq, proprio, onReinitialiser, onSupprimer, onRetirer, onApercu }) {
  const carnet = useCarnet(), [carnetOuvert, setCarnetOuvert] = useState(false);   // prénoms notés par le professeur : restent dans ce navigateur
  const [groupes, rechargerGroupes] = useGroupes(classe.id), [groupe, setGroupe] = useState(null);   // filtre par demi-groupe
  const admin = !!getSession()?.admin;   // grapheur et tableur : en préparation, visibles du seul administrateur
  const [devoirs, setDevoirs] = useState(null), [tri, setTri] = useState('temps'), [ouvert, setOuvert] = useState(null), [vue, setVue] = useState(null);   // « grapheur:<id élève> » ou « tableur:<id élève> » : outil de l'élève ouvert par le professeur
  const [verifiees, setVerifiees] = useState(() => new Set()), [msgVerif, setMsgVerif] = useState('');   // lignes marquées « C'est vérifié » pendant cette visite
  const verifier = async (id, oui) => {
    setMsgVerif('');
    try {
      await rest('rpc/verifier_reussite', { method: 'POST', corps: { ligne: id, verifie: oui } });
      setVerifiees(v => { const n = new Set(v); if (oui) n.add(id); else n.delete(id); return n; });
    } catch { setMsgVerif('Impossible d’enregistrer la vérification pour le moment. Réessayez plus tard.'); }
  };
  const [classement, setClassement] = useState(null), [msgClassement, setMsgClassement] = useState('');   // user_id → { classement, exclu } (null : script SQL 13 pas encore exécuté)
  useEffect(() => {
    let vivant = true;
    (async () => {
      let r;
      try { r = await rest(`pseudos?select=user_id,classement,exclu&classe_id=eq.${classe.id}`); }
      catch { try { r = (await rest(`pseudos?select=user_id,classement&classe_id=eq.${classe.id}`)).map(x => ({ ...x, exclu: false })); } catch { r = null; } }
      if (vivant) setClassement(r ? new Map(r.map(x => [x.user_id, { classement: !!x.classement, exclu: !!x.exclu }])) : null);
    })();
    return () => { vivant = false; };
  }, [classe.id]);
  const retirer = async (userId, retirerDuClassement) => {
    setMsgClassement('');
    try {
      await rest('rpc/exclure_du_classement', { method: 'POST', corps: { eleve: userId, retirer: retirerDuClassement } });
      setClassement(m => new Map(m).set(userId, { ...(m?.get(userId) || { classement: true }), exclu: retirerDuClassement }));
    } catch { setMsgClassement('Impossible de modifier le classement pour le moment : le script SQL 14 a-t-il été exécuté dans Supabase ?'); }
  };
  useEffect(() => {
    let vivant = true;
    lireDevoirs(classe.id).then(r => { if (vivant) setDevoirs(r.dispo ? r.liste : []); }).catch(() => { if (vivant) setDevoirs([]); });
    return () => { vivant = false; };
  }, [classe.id]);

  const lignes_ = useMemo(() => {
    const parUser = new Map();
    lignes.forEach(l => { if (!parUser.has(l.user_id)) parUser.set(l.user_id, []); parUser.get(l.user_id).push(l); });
    const suivis = (devoirs || []).map(d => suiviClasse(d, eleves, lignes));
    return eleves.map(e => {
      const toutes = parUser.get(e.user_id) || [];
      const temps = toutes.reduce((t, l) => t + (l.duree_s || 0), 0);              // tout le temps actif : exercices, défis ET simulations
      const der = toutes.reduce((m, l) => (l.maj && l.maj > m ? l.maj : m), '');
      const exosL = [...agreger(toutes.filter(l => !estSimulation(l.cle) && !estDefi(l.cle))).values()];
      const defisL = [...agreger(toutes.filter(l => estDefi(l.cle))).values()];
      const mesDevoirs = suivis.map(s => s.parEleve.find(x => x.eleve.user_id === e.user_id)).filter(Boolean);
      const sims = tempsParSimulation(toutes), tExo = exosL.reduce((t, a) => t + a.duree, 0), tDefi = defisL.reduce((t, a) => t + a.duree, 0);
      const detail = [...agreger(toutes.filter(l => !estSimulation(l.cle))).values()];
      return { e, temps, sims, tExo, tDefi, der: der || null, j: jours(der), exosL, defisL, detail, signaux: signauxSuspects(detail, etq, aVerifier.filter(m => m.user_id === e.user_id).map(m => ({ id: m.id, cle: m.cle, raison: m.a_verifier, quand: m.maj }))),
        devFaits: mesDevoirs.filter(x => x.termine).length, devTotal: mesDevoirs.length };
    });
  }, [eleves, lignes, devoirs, etq, aVerifier]);

  const trie = useMemo(() => {
    const t = [...lignes_];
    const cmp = { temps: (a, b) => b.temps - a.temps, devoirs: (a, b) => (b.devTotal ? b.devFaits / b.devTotal : -1) - (a.devTotal ? a.devFaits / a.devTotal : -1) || b.temps - a.temps,
      activite: (a, b) => (b.der || '').localeCompare(a.der || ''), id: (a, b) => a.e.identifiant.localeCompare(b.e.identifiant, 'fr', { numeric: true }) };
    return t.sort(cmp[tri]);
  }, [lignes_, tri]);
  const choisi = groupes?.find(g => g.id === groupe);
  const vus = choisi ? new Set(membresDe(choisi, eleves).map(e => e.user_id)) : null;

  const affiches = lignes_.filter(x => !vus || vus.has(x.e.user_id));
  const actifs = affiches.filter(x => x.j !== null && x.j <= 7).length, tempsTotal = affiches.reduce((t, x) => t + x.temps, 0);
  const nbDevoirs = (devoirs || []).length, devEleves = affiches.filter(x => x.devTotal > 0), toutFait = devEleves.filter(x => x.devFaits === x.devTotal).length;
  const bloc = (fond, ink) => ({ flex: '1 1 150px', background: fond, color: ink, borderRadius: 22, padding: '16px 18px' });
  const gros = { fontFamily: 'Outfit, Inter, sans-serif', fontWeight: 800, fontSize: 30, lineHeight: 1.1, letterSpacing: '-.02em' };
  const etiq = { fontSize: 12.5, color: KIT.txt2, fontWeight: 600 }, etiqB = { fontSize: 13.5, fontWeight: 600, opacity: .92, marginTop: 2 };

  if (!eleves.length) return <div style={{ color: KIT.txt2, padding: 8 }}>Aucun élève dans cette classe.</div>;
  const nbPrenoms = eleves.filter(e => prenomDe(carnet, e.identifiant)).length;
  return (
    <div data-vue-eleves>
      <div data-carnet-entree style={{ display: 'flex', gap: '6px 14px', flexWrap: 'wrap', alignItems: 'center', background: '#eef6ee', border: '1px solid #c8e0c8', borderRadius: 14, padding: '10px 14px', marginBottom: 12 }}>
        <span style={{ flex: '1 1 260px', fontSize: 14, color: '#0c1a2e' }}><Pic n="lock"/> <b>Prénoms de vos élèves</b> {nbPrenoms ? `(${nbPrenoms} sur ${eleves.length} notés)` : '(pas encore notés)'}<br/>
          <span style={{ fontSize: 13, color: KIT.txt2 }}>Visibles de vous seul, enregistrés sur cet ordinateur : le site ne les reçoit jamais.</span></span>
        <button onClick={() => setCarnetOuvert(true)} data-ouvrir-carnet className="mc-bouton"><Pic n="users"/> {nbPrenoms ? 'Modifier le carnet de prénoms' : 'Noter les prénoms'}</button>
      </div>
      {carnetOuvert && <CarnetPrenoms eleves={eleves} fermer={() => setCarnetOuvert(false)}/>}
      <GroupesClasse classe={classe} eleves={eleves} groupes={groupes} recharger={rechargerGroupes}/>
      <div style={{ marginBottom: groupes?.length ? 12 : 0 }}><ChoixGroupe groupes={groupes} eleves={eleves} valeur={choisi?.id} onChoisir={g => setGroupe(g?.id || null)} tous="Toute la classe" libelle="Afficher :"/></div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={bloc('#0b4f94', '#fff')}><div style={gros}>{actifs} / {affiches.length}</div><div style={etiqB}>élèves venus ces 7 derniers jours</div></div>
        <div style={bloc('#f5a31a', '#3a2500')}><div style={gros}>{formatDuree(tempsTotal)}</div><div style={etiqB}>temps passé par {choisi ? 'le groupe' : 'la classe'}</div></div>
        <div style={bloc('#2cc4ae', '#04352d')}><div style={gros}>{nbDevoirs ? `${toutFait} / ${devEleves.length}` : '—'}</div><div style={etiqB}>{nbDevoirs ? 'élèves à jour de leurs devoirs' : 'aucun devoir donné'}</div></div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', margin: '0 0 10px', fontSize: 13.5, color: KIT.txt2 }}>
        Trier par :
        {TRIS.map(([k, l]) => <button key={k} onClick={() => setTri(k)} style={stylePetitBouton(tri === k, ACCENT)}>{l}</button>)}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {trie.filter(x => !vus || vus.has(x.e.user_id)).map(x => {
          const s = statut(x.j), ouv = ouvert === x.e.user_id;
          return (
            <div key={x.e.user_id} data-eleve={x.e.identifiant} style={{ background: ouv ? ACCENT_CLAIR : '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 22, overflow: 'hidden' }}>
              <button onClick={() => setOuvert(ouv ? null : x.e.user_id)} aria-expanded={ouv}
                style={{ all: 'unset', boxSizing: 'border-box', width: '100%', cursor: 'pointer', padding: '14px 18px' }}>
                <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontWeight: 800, fontSize: 16, color: '#0c1a2e' }}>{prenomDe(carnet, x.e.identifiant) || x.e.identifiant}{prenomDe(carnet, x.e.identifiant) && <span style={{ fontWeight: 600, fontSize: 13, color: KIT.txt2 }}> ({x.e.identifiant})</span>}{pseudoDe(carnet, x.e.identifiant) && <span data-eleve-pseudo style={{ fontWeight: 600, fontSize: 13, color: KIT.txt2 }}> · {pseudoDe(carnet, x.e.identifiant)}</span>}</span>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: s.c }}>● {s.t}</span>
                  {x.signaux.marques.some(m => !verifiees.has(m.id)) && <span style={{ fontSize: 12.5, fontWeight: 700, color: '#b91c1c' }}><Pic n="warn"/> résultats à vérifier</span>}
                  <span aria-hidden style={{ marginLeft: 'auto', color: KIT.txt2, fontSize: 13 }}>{ouv ? '▲' : '▼'}</span>
                </span>
                <span style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr', gap: 8, marginTop: 6, alignItems: 'start' }}>
                  <span><span style={etiq}><Pic n="stopwatch"/> Temps</span><br /><b style={{ fontSize: 15 }}>{x.temps ? formatDuree(x.temps) : '—'}</b></span>
                  <span><span style={etiq}><Pic n="pin"/> Devoirs</span><br /><b style={{ fontSize: 15, color: x.devTotal && x.devFaits === x.devTotal ? VERT : '#0c1a2e' }}>{x.devTotal ? `${x.devFaits} / ${x.devTotal}` : '—'}</b></span>
                  <span><span style={etiq}><Pic n="clock"/> Activité</span><br /><b style={{ fontSize: 15 }}>{texteJours(x.j)}</b></span>
                </span>
              </button>

              {ouv && (
                <div style={{ padding: '2px 18px 14px', borderTop: `1px solid ${KIT.bord}`, color: '#0c1a2e' }}>
                  <div style={{ display: 'flex', gap: '4px 16px', flexWrap: 'wrap', fontSize: 13.5, margin: '8px 0' }}>
                    <span>Dernière activité : <b>{x.der ? formatDate(x.der) : '—'}</b></span>
                    <span>Exercices réussis : <b>{x.exosL.filter(a => a.reussi).length}</b> (sur {exos.length} au catalogue)</span>
                    <span>Exercices travaillés : <b>{x.exosL.length}</b></span>
                    <span>Défis réussis : <b>{x.defisL.filter(a => a.reussi).length}</b> (sur {defis.length})</span>
                    <span>Essais : <b>{x.exosL.reduce((t, a) => t + a.essais, 0)}</b></span>
                    <span>Corrections vues : <b>{x.exosL.reduce((t, a) => t + a.vues, 0)}</b></span>
                  </div>
                  <div style={{ fontWeight: 800, fontFamily: 'Outfit, Inter, sans-serif', fontSize: 16, margin: '10px 0 4px' }}><Pic n="stopwatch"/> Où est passé le temps ({x.temps ? formatDuree(x.temps) : '—'})</div>
                  {!x.temps ? <i style={{ color: KIT.txt2, fontSize: 13.5 }}>Aucune activité enregistrée.</i> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {x.sims.map(m => (
                        <div key={m.id} style={{ display: 'flex', gap: '2px 10px', flexWrap: 'wrap', alignItems: 'baseline', fontSize: 13.5 }}>
                          <span style={{ flex: '1 1 200px' }}><Pic n="testtube"/> <b>{m.nom}</b></span>
                          <span style={{ whiteSpace: 'nowrap' }}><b>{formatDuree(m.total)}</b>{[['guidé', m.guide], ['exploration', m.explore], ['défi', m.defi]].filter(([, v]) => v > 0).map(([l, v]) => ` · ${l} ${formatDuree(v)}`).join('')}</span>
                        </div>))}
                      {x.tExo > 0 && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 13.5 }}><span style={{ flex: '1 1 200px' }}><Pic n="dumbbell"/> <b>Exercices « Je m’entraîne »</b></span><b>{formatDuree(x.tExo)}</b></div>}
                      {x.tDefi > 0 && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 13.5 }}><span style={{ flex: '1 1 200px' }}><Pic n="target"/> <b>Défis des simulations</b></span><b>{formatDuree(x.tDefi)}</b></div>}
                    </div>)}
                  <div style={{ fontWeight: 800, fontFamily: 'Outfit, Inter, sans-serif', fontSize: 16, margin: '12px 0 4px' }}>Exercices et défis</div>
                  {!x.detail.length ? <i style={{ color: KIT.txt2, fontSize: 13.5 }}>Aucun exercice ni défi travaillé.</i> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {[...x.detail].filter(a => etq[a.cle]).sort((a, b) => (b.derniere || '').localeCompare(a.derniere || '')).map(a => (
                        <div key={a.cle} style={{ display: 'flex', gap: '2px 10px', flexWrap: 'wrap', alignItems: 'baseline', fontSize: 13 }}>
                          <span style={{ flex: '1 1 220px' }}>{a.reussi ? <><Pic n="ok"/></> : '⬜'} <b>{etq[a.cle]?.comp}</b> {etq[a.cle]?.titre || <i style={{ color: KIT.txt2 }}>exercice retiré ou renommé depuis sur le site</i>}</span>
                          <span style={{ color: KIT.txt2, whiteSpace: 'nowrap' }}>{a.essais} essai{a.essais > 1 ? 's' : ''} · {formatDuree(a.duree)} · {formatDate(a.derniere)}</span>
                        </div>))}
                      {(() => { const perdus = x.detail.filter(a => !etq[a.cle]); return perdus.length > 0 && (
                        <details data-exos-retires style={{ fontSize: 13, color: KIT.txt2 }}>
                          <summary style={{ cursor: 'pointer' }}>{perdus.length} exercice{perdus.length > 1 ? 's' : ''} retiré{perdus.length > 1 ? 's' : ''} du site depuis (masqué{perdus.length > 1 ? 's' : ''})</summary>
                          <div style={{ margin: '4px 0 0 4px' }}>{perdus.map(a => <div key={a.cle}>{a.reussi ? <Pic n="ok"/> : '⬜'} {codeDe(a.cle) || 'ancien exercice'} · {formatDate(a.derniere)}</div>)}</div>
                        </details>); })()}
                    </div>)}
                  {x.signaux.suspect && (
                    <div role="note" style={{ margin: '10px 0 0', padding: '8px 12px', borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13.5 }}>
                      <Pic n="warn"/><b>À vérifier</b> (un signal, pas une preuve){x.signaux.marques.length ? ' : ces réussites ne comptent pas dans les classements, l’élève les voit toujours' : ''}.
                      {x.signaux.marques.length > 0 && (
                        <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                          {x.signaux.marques.map(m => {
                            const ok = verifiees.has(m.id);
                            return (
                              <li key={m.id} style={{ margin: '3px 0' }}>
                                <span style={ok ? { textDecoration: 'line-through', color: KIT.txt2 } : undefined}>{etq[m.cle]?.titre || 'exercice retiré ou renommé depuis'} ({formatDate(m.quand)}) : {m.raison}</span>{' '}
                                {ok
                                  ? <><b style={{ color: VERT }}>vérifiée, remise dans les classements</b> <button onClick={() => verifier(m.id, false)} style={stylePetitBouton(false, GRIS)}>Annuler</button></>
                                  : <button onClick={() => verifier(m.id, true)} title="Vous avez vérifié avec l’élève : la réussite compte à nouveau dans les classements" style={stylePetitBouton(false, VERT)}><Pic n="ok"/> C’est vérifié</button>}
                              </li>);
                          })}
                        </ul>)}
                      {msgVerif && <div style={{ marginTop: 4, color: '#b91c1c' }}>{msgVerif}</div>}
                    </div>)}
                  {classement && (() => {
                    const c = classement.get(x.e.user_id);
                    return (
                      <div data-classement-eleve style={{ margin: '10px 0 0', padding: '8px 12px', borderRadius: 12, background: '#f8fafc', border: `1px solid ${KIT.bord}`, fontSize: 13.5, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span><Pic n="medal"/> <b>Classement public</b> : {!c ? 'pas de pseudo choisi' : !c.classement ? 'n’apparaît pas (choix de l’élève)' : c.exclu ? 'retiré par vous' : 'apparaît'}</span>
                        {c?.classement && !c.exclu && <button onClick={() => retirer(x.e.user_id, true)} style={stylePetitBouton(false, '#b91c1c')}><Pic n="ko"/> Retirer du classement</button>}
                        {c?.classement && c.exclu && <button onClick={() => retirer(x.e.user_id, false)} style={stylePetitBouton(false, '#15803d')}><Pic n="medal"/> Remettre dans le classement</button>}
                      </div>);
                  })()}
                  {msgClassement && <div role="alert" style={{ color: '#b91c1c', fontSize: 13, marginTop: 6 }}>{msgClassement}</div>}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                    {onApercu && <button onClick={() => onApercu(x.e.user_id)} style={stylePetitBouton(false, '#1f7a72')}><Pic n="eye"/> Voir comme cet élève</button>}
                    {admin && <>
                    <button onClick={() => setVue(g => (g === `tableur:${x.e.user_id}` ? null : `tableur:${x.e.user_id}`))} aria-expanded={vue === `tableur:${x.e.user_id}`} style={stylePetitBouton(vue === `tableur:${x.e.user_id}`, '#15803d')}><Pic n="abacus"/> Tableur de l’élève</button>
                    <button onClick={() => setVue(g => (g === `texte:${x.e.user_id}` ? null : `texte:${x.e.user_id}`))} aria-expanded={vue === `texte:${x.e.user_id}`} style={stylePetitBouton(vue === `texte:${x.e.user_id}`, '#7c3aed')}><Pic n="pencil"/> Document de l’élève</button>
                    </>}
                    <button onClick={() => onReinitialiser(x.e.identifiant)} style={stylePetitBouton(false, '#475569')}><Pic n="key"/> Nouveau mot de passe</button>
                    {proprio && onRetirer && <button onClick={() => onRetirer(x.e.user_id, x.e.identifiant)} data-retirer-classe style={stylePetitBouton(false, '#475569')}><Pic n="users"/> Retirer de la classe</button>}
                    {proprio && <button onClick={() => onSupprimer(x.e.identifiant)} style={stylePetitBouton(false, '#b91c1c')}><Pic n="trash"/> Supprimer le compte</button>}
                  </div>
                  {admin && vue && vue.endsWith(`:${x.e.user_id}`) && <div style={{ marginTop: 10 }}><Suspense fallback={<div style={{ fontSize: 13.5 }}>Chargement…</div>}><GrapheurEleveProf key={vue} eleve={x.e.user_id} identifiant={x.e.identifiant} outil={vue.split(':')[0]}/></Suspense></div>}
                </div>)}
            </div>);
        })}
      </div>
      <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 10 }}>Le temps compte tout le temps actif (exercices, défis et simulations), mesuré dans le navigateur de l’élève : c’est une aide au suivi, pas une preuve. « Devoirs » : devoirs entièrement faits sur ceux qui concernent l’élève.</div>
    </div>
  );
}
