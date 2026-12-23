import { useState, useEffect, useCallback } from "react";
import { useRetourOnglet } from "../retourOnglet";
import { cardStyle, KIT, styleBouton, styleBoite } from "../commun";
import { useSession, estEleve, estProf, connexion, deconnexion, toutLire, changerMotDePasse, getLienAuth } from "../serveur";
import { listerFiches, simsTerminees } from "../fiches";
import { chapitresDeSim } from "../chapitres";
import { tousLesExercices } from "./Entrainement";
import { estSimulation, estDefi, tempsParSimulation, MODES, etiquettesDefis, simsCachees } from "../suivi";
import { EspaceEleve } from "./EspaceEleve";
import { BoutonMail } from "../contact";
import { ACCENT, TEXTE, TEXTE2, LAME } from "../theme";
import { Pic } from "../Pictos";
import { InscriptionProf, BienvenueProf, INSCRIPTION_PROF_VISIBLE } from "./InscriptionProf";
import { premiereSeanceDemandee } from "./directEtapes";
import { NoteLeIdentifiant, RejoindreMaClasse, MessageFinAnnee, TelechargerBilan } from "./CompteSansClasse";

const ROSE = '#0b4f94';

export const formatDuree = s => {
  s = Math.round(s || 0);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')} s`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
};
export const formatDate = iso => (iso ? new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '—');

// Regroupe les séances d'un même exercice : { cle → { reussi, essais, vues, duree, seances, derniere } }
export function agreger(lignes) {
  const m = new Map();
  for (const l of lignes) {
    const a = m.get(l.cle) || { cle: l.cle, reussi: false, essais: 0, vues: 0, duree: 0, seances: 0, derniere: null };
    a.reussi = a.reussi || l.reussi; a.essais += l.essais; a.vues += l.corrections_vues; a.duree += l.duree_s; a.seances += 1;
    if (!a.derniere || l.maj > a.derniere) a.derniere = l.maj;
    m.set(l.cle, a);
  }
  return m;
}
// Libellés des exercices « je m'entraîne » et des défis des simulations (« Nom de la simulation — défi »)
export const etiquettes = () => Object.fromEntries([...tousLesExercices(), ...etiquettesDefis()].map(e => [e.cle, e]));

const champ = { padding: '12px 14px', fontSize: 16, borderRadius: 14, border: 'none', background: '#ffffff', color: TEXTE, width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };

function ContactEnseignant() {
  return (
    <section style={LAME} aria-labelledby="titre-prof">
      <h2 id="titre-prof" style={{ margin: '0 0 6px', fontSize: 19, fontWeight: 800, color: TEXTE, fontFamily: "'Outfit', sans-serif" }}><Pic n="board"/>Vous êtes enseignant·e ?</h2>
      <p style={{ margin: '0 0 12px', fontSize: 14.5, color: TEXTE2, lineHeight: 1.6 }}>
        Pour les profs : classes, devoirs et suivi de la progression. Demandez un compte enseignant, je vous répondrai rapidement.
      </p>
      <BoutonMail libelle={<><Pic n="mail"/>Demander un compte enseignant</>} sujet="Demande de compte enseignant — Paillasse virtuelle" couleur={ACCENT} plein
        corps={'Bonjour,\n\nJe suis enseignant·e (établissement : …, discipline : …) et je souhaite un compte pour moi et mes classes.\n\nMerci !'} />
    </section>
  );
}

function Connexion({ sansInscription = false, sansProf = false }) {
  // Les fiches imprimées ont un QR code qui ouvre cette page avec l'identifiant déjà rempli (?id=…) : il ne reste que le mot de passe
  const idUrl = (() => { try { const v = new URLSearchParams(window.location.search).get('id') || ''; return /^[A-Za-z0-9._@-]{1,64}$/.test(v) ? v : ''; } catch { return ''; } })();
  const [id, setId] = useState(idUrl), [mdp, setMdp] = useState(''), [garder, setGarder] = useState(false);
  const [msg, setMsg] = useState(''), [attente, setAttente] = useState(false);
  const valider = async e => {
    e.preventDefault(); setMsg(''); setAttente(true);
    try { await connexion(id, mdp, garder); } catch (err) { setMsg(err.message); }
    setAttente(false);
  };
  const inactif = attente || !id.trim() || !mdp;
  return (
    <div data-connexion style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'left' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        <section style={{ background: '#0b4f94', borderRadius: 28, padding: 26, textAlign: 'left' }} aria-labelledby="titre-connexion">
          <h2 id="titre-connexion" style={{ margin: '0 0 14px', fontSize: 26, fontWeight: 800, color: '#ffffff', fontFamily: "'Outfit', sans-serif" }}>Me connecter</h2>
          <form onSubmit={valider} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label style={{ fontSize: 14, fontWeight: 700, color: '#ffffff' }}>{sansInscription ? 'Adresse académique' : <>Identifiant <span style={{ fontWeight: 500, color: '#d3e3f6' }}>(donné par ton professeur)</span></>}
              <input value={id} onChange={e => setId(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder={sansInscription ? "prenom.nom@ac-grenoble.fr" : "tstl1-07"} autoFocus={!idUrl && !sansInscription} style={{ ...champ, marginTop: 4 }} aria-label="Identifiant" />
            </label>
            <label style={{ fontSize: 14, fontWeight: 700, color: '#ffffff' }}>Mot de passe
              <input type="password" value={mdp} onChange={e => setMdp(e.target.value)} autoComplete="current-password" autoFocus={!!idUrl} style={{ ...champ, marginTop: 4 }} aria-label="Mot de passe" />
            </label>
            <label style={{ fontSize: 13, color: '#d3e3f6', display: 'flex', gap: 8, alignItems: 'flex-start', lineHeight: 1.5 }}>
              <input type="checkbox" checked={garder} onChange={e => setGarder(e.target.checked)} style={{ marginTop: 3, accentColor: '#f5a31a' }} />
              <span>Rester connecté sur cet appareil <b>(appareil personnel uniquement, jamais sur un ordinateur partagé du lycée)</b></span>
            </label>
            {msg && <div role="alert" style={{ color: '#ffd9d9', fontSize: 14, fontWeight: 700 }}><Pic n="ko"/>{msg}</div>}
            <div style={{ fontSize: 13, color: '#d3e3f6' }}>{sansInscription ? 'Mot de passe oublié ? Remplissez le formulaire de création de compte enseignant (même adresse) : vous recevrez un lien pour en choisir un nouveau.' : 'Mot de passe oublié ? Demande à ton professeur : il peut t’en donner un nouveau en quelques secondes.'}</div>
            <button type="submit" disabled={inactif} style={{ padding: '14px 22px', borderRadius: 14, border: 'none', fontWeight: 800, fontSize: 16, fontFamily: 'inherit', color: inactif ? '#e3edf8' : '#3a2500',
              background: inactif ? '#5f88b5' : '#f5a31a', cursor: inactif ? 'default' : 'pointer' }}>{attente ? 'Connexion…' : 'Me connecter'}</button>
          </form>
        </section>

        {!sansInscription && <section style={LAME} aria-labelledby="titre-pourquoi">
          <h2 id="titre-pourquoi" style={{ margin: '0 0 6px', fontSize: 21, fontWeight: 800, color: TEXTE, fontFamily: "'Outfit', sans-serif" }}>Gardez la trace de tout ce que vous réussissez</h2>
          <p style={{ margin: '0 0 10px', fontSize: 14.5, color: TEXTE2, lineHeight: 1.6 }}>
            Avec un compte, ta progression te suit d’un ordinateur à l’autre (chez toi, au lycée). Tu n’as pas besoin de compte pour t’entraîner :
            sans compte, elle reste seulement sur l’appareil que tu utilises.
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14.5, color: TEXTE }}>
            <li><span aria-hidden="true"><Pic n="star"/></span> <b>Des étoiles à gagner</b> : jusqu’à 3 par exercice</li>
            <li><span aria-hidden="true"><Pic n="tree"/></span> <b>Des paliers par compétence</b> : de Découverte à Expert·e</li>
            <li><span aria-hidden="true"><Pic n="medal"/></span> <b>Des niveaux et des badges</b> : 20 niveaux, de Novice à Légende éternelle de la paillasse</li>
          </ul>
        </section>}
      </div>

      {sansInscription || sansProf ? null : INSCRIPTION_PROF_VISIBLE ? <InscriptionProf /> : <ContactEnseignant />}

      {!sansInscription && <section style={{ ...LAME, fontSize: 13, color: TEXTE2, lineHeight: 1.65 }} aria-labelledby="titre-donnees">
        <h2 id="titre-donnees" style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 800, color: TEXTE, fontFamily: "'Outfit', sans-serif" }}>Ce qui est enregistré quand tu es connecté·e</h2>
        Pour chaque exercice : la date, le temps passé actif sur la page, le nombre de fois où tu as cliqué sur « Corriger », le nombre de corrections consultées et si tu as réussi.
        Pour les défis des simulations : la même chose (essais = clics sur « Vérifier », solutions consultées, réussite). Sur le reste des simulations : seulement le temps passé, par simulation et par mode (parcours guidé, exploration libre, défi). Rien d’autre : ni ton nom, ni ton adresse, ni ce que tu écris dans les réponses.
        Ces données sont visibles de toi et de ton professeur, servent à t’aider à progresser, ne sont pas notées, et sont gardées jusqu’au 31 octobre qui suit la fin de ton année si tu n’as pas rejoint de nouvelle classe (ton compte est alors supprimé).
      </section>}
    </div>
  );
}

// Choix du visiteur : « Je suis élève » (identifiant donné par le professeur) ou « Je suis enseignant·e » (création de compte et connexion).
// Le rôle peut être annoncé par l'adresse (?profil=prof), par exemple depuis l'accueil.
const roleDeLAdresse = () => { try { return new URLSearchParams(window.location.search).get('profil') === 'prof' ? 'prof' : 'eleve'; } catch { return 'eleve'; } };
function ChoixProfil({ role, onChoix }) {
  const cartes = [
    { cle: 'eleve', icone: 'user', titre: 'Je suis élève', texte: 'J’ai un identifiant donné par mon professeur.', fond: '#fdeccb' },
    { cle: 'prof', icone: 'users', titre: 'Je suis enseignant·e', texte: 'Je me connecte ou je crée mon compte.', fond: '#dce9f7' },
  ];
  return (
    <div role="group" aria-label="Qui êtes-vous ?" data-choix-profil style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 20 }}>
      {cartes.map(c => {
        const actif = role === c.cle;
        return (
          <button key={c.cle} type="button" aria-pressed={actif} data-choix={c.cle} onClick={() => onChoix(c.cle)}
            style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', padding: '14px 16px', borderRadius: 22, cursor: 'pointer', fontFamily: 'inherit', minHeight: 72,
              border: `3px solid ${actif ? '#0b4f94' : '#d5dfeb'}`, background: actif ? '#ffffff' : '#f8fafc', color: TEXTE }}>
            <span aria-hidden="true" style={{ flex: 'none', width: 48, height: 48, borderRadius: 14, background: c.fond, color: '#14304f', display: 'grid', placeItems: 'center' }}><Pic n={c.icone} t={28}/></span>
            <span style={{ display: 'grid', gap: 2 }}>
              <b style={{ fontSize: 19, fontFamily: "'Outfit', sans-serif" }}>{c.titre}</b>
              <span style={{ fontSize: 14, color: TEXTE2, lineHeight: 1.4 }}>{c.texte}</span>
            </span>
          </button>);
      })}
    </div>);
}

export function MotDePasse() {
  const [ouvert, setOuvert] = useState(false), [a, setA] = useState(''), [b, setB] = useState(''), [msg, setMsg] = useState(null);
  const envoyer = async e => {
    e.preventDefault(); setMsg(null);
    if (a.length < 8) return setMsg({ ok: false, t: 'Au moins 8 caractères.' });
    if (a !== b) return setMsg({ ok: false, t: 'Les deux saisies sont différentes.' });
    try { await changerMotDePasse(a); setMsg({ ok: true, t: 'Mot de passe modifié.' }); setA(''); setB(''); } catch (err) { setMsg({ ok: false, t: err.message }); }
  };
  if (!ouvert) return <button onClick={() => setOuvert(true)} style={{ ...styleBouton(false, '#475569'), fontSize: 13 }}><Pic n="key"/>Changer mon mot de passe</button>;
  return (
    <form onSubmit={envoyer} style={{ ...styleBoite, maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <input type="password" value={a} onChange={e => setA(e.target.value)} placeholder="Nouveau mot de passe (8 caractères minimum)" autoComplete="new-password" style={champ} aria-label="Nouveau mot de passe" />
      <input type="password" value={b} onChange={e => setB(e.target.value)} placeholder="Même mot de passe, encore une fois" autoComplete="new-password" style={champ} aria-label="Confirmation du mot de passe" />
      {msg && <div role="status" style={{ color: msg.ok ? '#15803d' : '#b91c1c', fontSize: 14, fontWeight: 600 }}><Pic n={msg.ok ? 'ok' : 'ko'}/>{msg.t}</div>}
      <button type="submit" style={styleBouton(true, '#475569')}>Enregistrer</button>
    </form>
  );
}

function MesResultats({ naviguer, reglages }) {
  const [lignes, setLignes] = useState(null), [erreur, setErreur] = useState('');
  const lire = useCallback(() => toutLire('activites?select=cle,reussi,essais,corrections_vues,duree_s,debut,maj&order=debut.desc').then(setLignes).catch(e => setErreur(e.message)), []);
  useEffect(() => { lire(); }, [lire]);
  useRetourOnglet(lire);   // retour d'une activité ouverte dans un autre onglet : la liste des devoirs se met à jour
  if (erreur) return <div style={{ color: '#b91c1c' }}><Pic n="ko"/>{erreur}</div>;
  if (!lignes) return <div style={{ color: KIT.txt2 }}>Chargement…</div>;
  const ag = [...agreger(lignes.filter(l => !estSimulation(l.cle))).values()], etq = etiquettes();
  const nbOk = ag.filter(a => a.reussi && !estDefi(a.cle)).length, nbEx = ag.filter(a => !estDefi(a.cle)).length;
  const nbDefis = ag.filter(a => a.reussi && estDefi(a.cle)).length, total = ag.reduce((t, a) => t + a.duree, 0);
  return (
    <div>
      <EspaceEleve lignes={lignes} naviguer={naviguer} fiches={<TuileFiches naviguer={naviguer} />} reglages={reglages} pied={etape => etape >= 2 && (
      <details style={{ marginTop: 22 }}>
      <summary style={{ cursor: 'pointer', fontSize: 16, fontWeight: 800, color: KIT.txt, padding: '6px 0' }}><Pic n="clipboard"/>Le détail de mes résultats</summary>
      <h3 style={{ margin: '14px 0 6px' }}>Mes résultats</h3>
      <div style={{ fontSize: 14, color: KIT.txt2, marginBottom: 8 }}>
        {nbOk} exercice{nbOk > 1 ? 's' : ''} réussi{nbOk > 1 ? 's' : ''} · {nbEx} travaillé{nbEx > 1 ? 's' : ''} · {nbDefis} défi{nbDefis > 1 ? 's' : ''} de simulation réussi{nbDefis > 1 ? 's' : ''} · {formatDuree(total)} au total
      </div>
      {!ag.length ? <div style={{ ...styleBoite, fontSize: 14 }}>Rien pour l’instant : fais un exercice depuis « je m’entraîne », ou un défi d’une simulation.</div> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: 13.5, width: '100%' }}>
            <thead><tr style={{ textAlign: 'left', color: KIT.txt2 }}>
              <th style={{ padding: '4px 8px' }}></th><th style={{ padding: '4px 8px' }}>Exercice</th><th style={{ padding: '4px 8px' }}>Essais</th>
              <th style={{ padding: '4px 8px' }}>Corrections vues</th><th style={{ padding: '4px 8px' }}>Temps</th><th style={{ padding: '4px 8px' }}>Dernière fois</th></tr></thead>
            <tbody>{ag.sort((a, b) => (b.derniere || '').localeCompare(a.derniere || '')).map(a => (
              <tr key={a.cle} style={{ borderTop: `1px solid ${KIT.bord}` }}>
                <td style={{ padding: '4px 8px' }}><Pic n={a.reussi ? 'ok' : 'empty'}/></td>
                <td style={{ padding: '4px 8px' }}><b>{etq[a.cle]?.comp}</b> {etq[a.cle]?.titre || a.cle}</td>
                <td style={{ padding: '4px 8px' }}>{a.essais}</td><td style={{ padding: '4px 8px' }}>{a.vues}</td>
                <td style={{ padding: '4px 8px' }}>{formatDuree(a.duree)}</td><td style={{ padding: '4px 8px' }}>{formatDate(a.derniere)}</td>
              </tr>))}</tbody>
          </table>
        </div>)}
      <h3 style={{ margin: '18px 0 6px' }}>Temps passé sur les simulations</h3>
      <TableauTempsSimulations lignes={lignes} />
      </details>)} />
    </div>
  );
}

// Temps actif par simulation et par mode (tableau commun élève / professeur)
export function TableauTempsSimulations({ lignes, vide = 'Aucun temps enregistré sur les simulations.' }) {
  const t = tempsParSimulation(lignes), th = { padding: '4px 8px', textAlign: 'left', color: KIT.txt2 };
  if (!t.length) return <div style={{ ...styleBoite, fontSize: 14 }}>{vide}</div>;
  return (
    <div style={{ overflowX: 'auto' }}>
      <table data-temps-simulations style={{ borderCollapse: 'collapse', fontSize: 13.5, width: '100%' }}>
        <thead><tr><th style={th}>Simulation</th><th style={th}>Total</th>{MODES.map(([k, l]) => <th key={k} style={th}>{l}</th>)}</tr></thead>
        <tbody>{t.map(a => (
          <tr key={a.id} style={{ borderTop: `1px solid ${KIT.bord}` }}>
            <td style={{ padding: '4px 8px' }}>{a.nom}</td><td style={{ padding: '4px 8px' }}><b>{formatDuree(a.total)}</b></td>
            {MODES.map(([k]) => <td key={k} style={{ padding: '4px 8px', color: a[k] ? KIT.txt : KIT.txt2 }}>{a[k] ? formatDuree(a[k]) : '—'}</td>)}
          </tr>))}</tbody>
      </table>
    </div>);
}

// Grande tuile en tête de « Mon compte » : l'accès aux fiches de révision (nombre de fiches, thèmes, invitation à en débloquer d'autres)
function TuileFiches({ naviguer }) {
  const sims = new Set([...listerFiches().map(f => f.sim), ...simsTerminees()].filter(id => !simsCachees.has(id)));
  const n = sims.size;
  const themes = new Map();
  sims.forEach(id => { const c = chapitresDeSim(id)[0]; if (c) themes.set(c.id, { label: c.label.replace(/^[^\p{L}\p{N}]+/u, ''), n: (themes.get(c.id)?.n || 0) + 1 }); });
  return (
    <button data-tuile-fiches onClick={() => naviguer(103)} style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%', textAlign: 'left', margin: 0, padding: '16px 18px', borderRadius: 18,
      border: '1px solid #e3eaf3', background: '#fff', cursor: 'pointer', color: '#0c1a2e' }}>
      <Pic n="cards" t={34} style={{ flex: 'none' }}/>
      <span style={{ flex: 1, minWidth: 0 }}>
        <b style={{ display: 'block', fontSize: 18, fontFamily: "'Outfit', sans-serif", color: '#0c1a2e' }}>Mes fiches de révision{n ? ` · ${n} fiche${n > 1 ? 's' : ''}` : ''}</b>
        <span style={{ display: 'block', fontSize: 14, color: '#4a5b73', lineHeight: 1.45, marginTop: 2 }}>
          {n ? 'Relis les points à retenir de chaque simulation, et imprime un livret par thème pour réviser.' : 'Termine un parcours guidé (ou réussis un défi) : la fiche de la simulation se range ici, prête à réviser et à imprimer.'}
        </span>
        {n > 0 && <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          {[...themes.values()].map((t, i) => <span key={i} style={{ background: '#f1f5f9', borderRadius: 99, padding: '2px 10px', fontSize: 12.5, color: '#0c1a2e', fontWeight: 700 }}>{t.label} · {t.n}</span>)}
        </span>}
      </span>
      <span style={{ background: '#fff', color: '#0b4f94', border: '1px solid #d5dfeb', borderRadius: 12, padding: '8px 14px', fontWeight: 800, fontSize: 14, whiteSpace: 'nowrap' }}>Ouvrir <Pic n="play"/></span>
    </button>);
}

// Onglet « Mon compte » de l'espace élève : qui je suis, mot de passe, déconnexion
function ReglagesEleve({ sess, naviguer }) {
  return (
    <section data-reglages-eleve aria-label="Mon compte" style={{ background: '#fff', border: '1px solid #d5dfeb', borderRadius: 22, padding: 22, textAlign: 'left' }}>
      <h3 style={{ margin: '0 0 10px', font: "800 22px Outfit, Inter, sans-serif", color: '#0c1a2e' }}><Pic n="gear"/>Mon compte</h3>
      <div style={{ fontSize: 15, color: KIT.txt2, lineHeight: 1.7 }}>
        Identifiant : <b style={{ color: KIT.txt }}>{sess.profil.identifiant}</b>
        {sess.profil.classe ? <><br />Classe : <b style={{ color: KIT.txt }}>{sess.profil.classe}</b></> : <><br />Classe : <b style={{ color: KIT.txt }}>aucune pour le moment</b></>}
      </div>
      <div style={{ marginTop: 12 }}><MessageFinAnnee /></div>
      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
        {/* « Tous mes documents » : rangé ici (et dans « Mon espace » de l'en-tête), plus sur la carte du TP (audit UX, rang 22) */}
        <button onClick={() => naviguer(326)} data-tous-docs style={{ ...styleBouton(false, '#0b4f94'), fontSize: 14 }}><Pic n="folder"/>Tous mes documents</button>
        <TelechargerBilan sess={sess} />
        <MotDePasse />
        <button onClick={deconnexion} style={{ ...styleBouton(false, '#475569'), fontSize: 14 }}>Se déconnecter</button>
      </div>
    </section>);
}

// Lien du mail d'invitation d'un collègue (supabase/72) : « …/?sim=39&profil=prof&invitation=1 »
const INVITATION_RECUE = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('invitation') === '1';

export function SimulationCompte({ naviguer }) {
  const sess = useSession();
  const depuisEssai = INSCRIPTION_PROF_VISIBLE && (premiereSeanceDemandee() || INVITATION_RECUE);
  const [role, setRole] = useState(roleDeLAdresse);
  const choisirRole = r => {
    setRole(r);
    try { const u = new URL(window.location.href); if (r === 'prof') u.searchParams.set('profil', 'prof'); else u.searchParams.delete('profil'); window.history.replaceState(null, '', u.toString()); } catch { /* adresse non modifiable : le choix reste valable */ }
  };
  return (
    <div style={{ ...(sess?.profil && !estEleve(sess) ? cardStyle : {}), maxWidth: sess?.profil ? 900 : 940, margin: '0 auto' }}>
      {!sess?.profil && getLienAuth() && <BienvenueProf />}
      {/* Venu de l'essai des questions en direct : la création du compte enseignant passe en premier */}
      {!sess?.profil && depuisEssai && <div style={{ display: 'grid', gap: 20, marginBottom: 20 }}>{INVITATION_RECUE ? <InscriptionProf invitation /> : <InscriptionProf depuisEssai />}<h2 style={{ margin: '6px 0 -8px', fontSize: 19, fontWeight: 800, color: KIT.txt, fontFamily: "'Outfit', sans-serif" }}>Déjà un compte enseignant ? Connectez-vous</h2></div>}
      {!sess?.profil && !depuisEssai && <ChoixProfil role={role} onChoix={choisirRole} />}
      {!sess?.profil && !depuisEssai && role === 'prof' && (
        <div style={{ display: 'grid', gap: 20 }}>
          {/* Ordinateur : « me connecter » et « créer mon compte » côte à côte, visibles sans descendre. Écran étroit : l'un sous l'autre, connexion en premier */}
          {INSCRIPTION_PROF_VISIBLE ? (
            <div data-prof-colonnes style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: 20, alignItems: 'start' }}>
              <style>{'@media (min-width: 840px) { [data-lien-creation] { display: none; } }'}</style>
              <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
                <h2 id="deja-inscrit" style={{ margin: 0, fontSize: 19, fontWeight: 800, color: KIT.txt, fontFamily: "'Outfit', sans-serif" }}>Déjà inscrit·e ? Connectez-vous</h2>
                <Connexion sansInscription />
                <p data-lien-creation style={{ margin: 0, fontSize: 15, color: KIT.txt }}>Pas encore de compte ? <button type="button" data-aller-creation onClick={() => document.getElementById('creer-compte')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} style={{ all: 'unset', cursor: 'pointer', color: ACCENT, fontWeight: 800, textDecoration: 'underline' }}>Créer mon compte enseignant</button></p>
              </div>
              <div id="creer-compte" style={{ display: 'grid', gap: 12, minWidth: 0 }}>
                <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: KIT.txt, fontFamily: "'Outfit', sans-serif" }}>Nouveau ? Créez votre compte</h2>
                <InscriptionProf />
              </div>
            </div>
          ) : <div id="creer-compte"><ContactEnseignant /></div>}
          {!INSCRIPTION_PROF_VISIBLE && <Connexion sansProf />}
        </div>)}
      {!sess?.profil && !depuisEssai && role === 'eleve' && <Connexion sansProf />}
      {!sess?.profil && depuisEssai && <Connexion sansInscription />}
      {estEleve(sess) && <NoteLeIdentifiant uid={sess.user?.id} identifiant={sess.profil.identifiant} classe={sess.profil.classe} />}
      {estEleve(sess) && sess.profil.sansClasse && <RejoindreMaClasse sess={sess} />}
      {estEleve(sess) && <MesResultats naviguer={naviguer} reglages={<ReglagesEleve sess={sess} naviguer={naviguer} />} />}
      {estProf(sess) && (
        <>
          {depuisEssai && (
            <div data-compte-pret style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', margin: '0 0 14px', padding: '14px 16px', background: '#f0fdf4', border: '2px solid #86efac', borderRadius: 16 }}>
              <span aria-hidden="true" style={{ flex: 'none', width: 48, height: 48, borderRadius: 14, background: '#fff', color: '#0b4f94', display: 'grid', placeItems: 'center' }}><Pic n="qr" t={30}/></span>
              <span style={{ flex: '1 1 240px', fontSize: 15, lineHeight: 1.5 }}><b>Votre compte est prêt.</b> Choisissez un chapitre et lancez votre séance : vos élèves rejoignent avec le code, sans compte.</span>
              <button type="button" data-premiere-seance onClick={() => naviguer(40)} style={{ ...styleBouton(true, '#15803d'), fontSize: 16, padding: '11px 20px' }}>Préparer ma séance</button>
            </div>)}
          <p style={{ fontSize: 15, color: KIT.txt }}>Connecté : <b>{sess.profil.nom}</b> (professeur)</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={() => naviguer(40)} style={styleBouton(true, ROSE)}><Pic n="bars"/>Mes classes</button>
            <a href={`${import.meta.env.BASE_URL}trajectoire.html`} style={{ ...styleBouton(false, ROSE), textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}><Pic n="board"/>Corriger avec Trajectoire</a>
            <button onClick={deconnexion} style={styleBouton(false, '#475569')}>Se déconnecter</button>
          </div>
          <div style={{ marginTop: 10 }}><MotDePasse /></div>
        </>)}
    </div>
  );
}
