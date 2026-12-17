// Mon compte (élève) : changer de classe à la rentrée, nouvel identifiant, bilan à télécharger (supabase/81)
import { useState, useEffect, useRef } from "react";
import { styleBouton, KIT } from "../commun";
import { rejoindreClasse, maDemandeClasse, annulerDemandeClasse, restaurer, toutLire } from "../serveur";
import { analyser, titreNiveau } from "../carnet";
import { tousLesExercices } from "./Entrainement";
import { etiquettesDefis } from "../suivi";
import { Pic } from "../Pictos";

const dateLongue = iso => { try { return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; } };
const echapper = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const encadre = (fond, bord) => ({ background: fond, border: `1.5px solid ${bord}`, borderRadius: 14, padding: '12px 14px', fontSize: 15, lineHeight: 1.55, color: KIT.txt, textAlign: 'left' });

// Messages en français simple pour les erreurs du serveur
const messageSimple = e => {
  const m = String(e?.message || '');
  // les messages de la base sont déjà en français simple (code faux ou expiré, trop d'essais, code à 6 chiffres)
  if (e?.statut === 400 && m && !/^Erreur \d+$/.test(m)) return m;
  return 'Impossible pour le moment. Vérifie ta connexion internet et réessaie.';
};

// « Note-le » : affiché une fois quand l'identifiant a changé depuis la dernière visite sur cet appareil
export function NoteLeIdentifiant({ uid, identifiant, classe }) {
  const cle = `ident-vu-v1-${uid || ''}`;   // une clé par compte : plusieurs élèves peuvent partager un appareil
  const [vu, setVu] = useState(() => {
    try { const v = window.localStorage.getItem(cle); if (!v) window.localStorage.setItem(cle, identifiant); return v || identifiant; } catch { return identifiant; }
  });
  const change = vu !== identifiant;
  if (!change) return null;
  const ok = () => { try { window.localStorage.setItem(cle, identifiant); } catch { /* sans stockage */ } setVu(identifiant); };
  return (
    <div data-note-le role="status" style={{ ...encadre('#fff7e0', '#e0b43c'), marginBottom: 14 }}>
      <b style={{ fontSize: 17 }}>Note-le : ton identifiant a changé.</b><br />
      Ton nouvel identifiant{classe ? ` (classe ${classe})` : ''} est <b style={{ fontSize: 20, letterSpacing: .5 }}>{identifiant}</b>. Ton mot de passe ne change pas.
      <div style={{ marginTop: 8 }}><button onClick={ok} style={{ ...styleBouton(true, '#0b4f94'), fontSize: 14 }}>C’est noté</button></div>
    </div>);
}

// Compte sans classe : demander à rejoindre une classe avec le code du professeur
export function RejoindreMaClasse({ sess }) {
  const [code, setCode] = useState('');
  const [demande, setDemande] = useState(undefined);   // undefined : chargement ; null : aucune ; { classe, demande_le }
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  const echeance = sess.profil.echeance;
  const lire = () => maDemandeClasse().then(r => setDemande(r && r.classe ? r : null)).catch(() => setDemande(null));
  useEffect(() => { lire(); }, []);
  // Tant qu'une demande attend, on regarde toutes les 10 s si le professeur l'a acceptée : le compte est alors rechargé (nouvel identifiant)
  useEffect(() => {
    if (!demande) return undefined;
    const t = setInterval(() => { restaurer().catch(() => {}); lire(); }, 10000);
    return () => clearInterval(t);
  }, [demande]);
  const envoyer = async e => {
    e.preventDefault(); setErreur('');
    if (!code.trim()) { setErreur('Écris le code donné par ton professeur.'); return; }
    setOccupe(true);
    try { await rejoindreClasse(code.trim()); setCode(''); await lire(); } catch (err) { setErreur(messageSimple(err)); }
    setOccupe(false);
  };
  const annuler = async () => { setOccupe(true); try { await annulerDemandeClasse(); await lire(); } catch (err) { setErreur(messageSimple(err)); } setOccupe(false); };
  return (
    <section data-rejoindre aria-label="Rejoindre ma classe" style={{ ...encadre('#eef6ff', '#9cc3ee'), marginBottom: 14 }}>
      <h3 style={{ margin: '0 0 6px', font: "800 20px Outfit, Inter, sans-serif" }}>Tu n’as pas de classe pour le moment</h3>
      <p style={{ margin: '0 0 8px' }}>Tes étoiles, ton niveau et ton pseudo sont gardés{echeance ? <> jusqu’au <b>{dateLongue(echeance)}</b></> : ''}. Pour continuer cette année, rejoins ta nouvelle classe : ton professeur t’affiche un code à saisir ici.</p>
      {demande
        ? <div data-demande>
            <p style={{ margin: '0 0 8px' }}><Pic n="ok"/> Ta demande pour la classe <b>{demande.classe}</b> est envoyée. Ton professeur doit l’accepter ; cette page se met à jour toute seule.</p>
            <button onClick={annuler} disabled={occupe} style={{ ...styleBouton(false, '#475569'), fontSize: 14 }}>Annuler ma demande</button>
          </div>
        : <form onSubmit={envoyer} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <label style={{ fontWeight: 700 }} htmlFor="code-classe">Code de la classe</label>
            <input id="code-classe" value={code} onChange={e => setCode(e.target.value)} autoComplete="off" inputMode="numeric" pattern="[0-9 ]*" placeholder="6 chiffres" maxLength={8}
              style={{ fontSize: 18, padding: '8px 10px', borderRadius: 10, border: '1.5px solid #9cc3ee', width: 150, letterSpacing: 3 }} />
            <button type="submit" disabled={occupe || demande === undefined} style={{ ...styleBouton(true, '#0b4f94'), fontSize: 15 }}>Rejoindre ma classe</button>
          </form>}
      {erreur && <p role="alert" style={{ margin: '8px 0 0', color: '#b91c1c', fontWeight: 700 }}>{erreur}</p>}
    </section>);
}

// Fin d'année : à lire par l'élève
export function MessageFinAnnee() {
  const m = new Date().getMonth() + 1;
  if (m !== 5 && m !== 6 && m !== 7 && m !== 8 && m !== 9 && m !== 10) return null;
  return (
    <div data-fin-annee style={{ ...encadre('#f1f5f9', '#cbd5e1'), marginBottom: 14, fontSize: 14 }}>
      <b>Fin d’année : ton compte est gardé.</b> À la rentrée, tu pourras rejoindre ta nouvelle classe avec un code donné par ton professeur. Ton compte reste ouvert jusqu’au 31 octobre. <b>Note ton identifiant et ton mot de passe</b> et, si tu veux garder une trace, télécharge ton bilan ci-dessous.
    </div>);
}

// Bilan en PDF : fenêtre d'impression (« Enregistrer au format PDF »)
export function TelechargerBilan({ sess }) {
  const [etat, setEtat] = useState('');
  const encours = useRef(false);
  const faire = async () => {
    if (encours.current) return; encours.current = true; setEtat('Préparation du bilan…');
    try {
      const lignes = await toutLire('activites?select=cle,reussi,essais,corrections_vues,duree_s,debut,maj&order=debut.desc');
      const items = [...tousLesExercices(), ...etiquettesDefis().map(d => ({ cle: d.cle, comp: 'DÉFI', titre: d.titre, sim: d.sim }))];
      const A = analyser(items, lignes);
      const n = A.niveau.n;
      const parDomaine = new Map();
      items.forEach(i => { if (!i.domaine) return; const e = A.d(i.cle); const o = parDomaine.get(i.domaine) || { n: 0, ok: 0, et: 0 }; o.n += 1; if (e.reussi) o.ok += 1; o.et += e.etoiles; parDomaine.set(i.domaine, o); });
      const doms = [...parDomaine.entries()].filter(([, o]) => o.ok > 0).sort((a, b) => b[1].et - a[1].et);
      const lc = A.comps.map(c => `<tr><td>${echapper(c.nom)}</td><td>${c.etoiles} ★</td><td>${c.reussis}</td><td>${echapper(c.palier.nom)}</td></tr>`).join('');
      const ld = doms.map(([d, o]) => `<tr><td>${echapper(d)}</td><td>${o.ok}</td><td>${o.et} ★</td></tr>`).join('') || '<tr><td colspan="3">Aucun exercice réussi pour le moment.</td></tr>';
      const jour = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
      const w = window.open('', '_blank');
      if (!w) { setEtat('Ton navigateur a bloqué la fenêtre. Autorise les fenêtres pour ce site, puis réessaie.'); encours.current = false; return; }
      w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Mon bilan — ${echapper(sess.profil.identifiant)}</title><style>
        body{font:14px/1.5 Arial,sans-serif;color:#0c1a2e;margin:24px}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:20px 0 6px}
        table{border-collapse:collapse;width:100%}td,th{border:1px solid #b8c4d4;padding:5px 8px;text-align:left}th{background:#eef3f9}
        .n{font-size:26px;font-weight:800}.s{color:#475569}</style></head><body>
        <h1>Simulations de chimie — mon bilan</h1><div class="s">Identifiant : <b>${echapper(sess.profil.identifiant)}</b>${sess.profil.classe ? ` · classe ${echapper(sess.profil.classe)}` : ''} · ${jour}</div>
        <p class="n">Niveau ${n} · ${echapper(titreNiveau(n))} · ${A.total} ★</p>
        <p>Exercices réussis : <b>${A.stat.reussisExo}</b> · défis réussis : <b>${A.stat.reussisDefi}</b></p>
        <h2>Compétences</h2><table><tr><th>Compétence</th><th>Étoiles</th><th>Réussis</th><th>Palier</th></tr>${lc}</table>
        <h2>Chapitres et thèmes travaillés</h2><table><tr><th>Thème</th><th>Exercices réussis</th><th>Étoiles</th></tr>${ld}</table>
        <p class="s" style="margin-top:20px">Pour garder ce bilan : dans la fenêtre d’impression, choisis « Enregistrer au format PDF ».</p>
        <script>window.onload=function(){setTimeout(function(){window.print()},300)}</script></body></html>`);
      w.document.close();
      setEtat('');
    } catch { setEtat('Impossible de préparer le bilan pour le moment. Réessaie dans un instant.'); }
    encours.current = false;
  };
  return (
    <div>
      <button onClick={faire} data-telecharger-bilan style={{ ...styleBouton(false, '#0b4f94'), fontSize: 14 }}><Pic n="folder"/>Télécharger mon bilan</button>
      {etat && <div role="status" style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>{etat}</div>}
    </div>);
}
