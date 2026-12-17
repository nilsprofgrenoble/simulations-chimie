import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CtxCompteRendu as Ctx, useCompteRendu } from "./compteRenduContexte";
import { createPortal } from "react-dom";
import { API, COURS, useEspacePartage, TAILLE_MAX } from "../grapheurClasse";
import { estEleve, useSession } from "../serveur";
import { aller, ouvrirOnglet } from "../ouvertureFenetre";
import { figSure, urlSvg } from "./texteDoc";
import { srcAffichable, estImageDoc } from "./texteImagesDoc";
import { remplirImages } from "./texteImagesReseau";
import { dessinVersSvg } from "./texteDessin";
import * as CR from "../compteRendu";
import { Pic } from "../Pictos";
import PlanCompteRendu from "./PlanCompteRendu";

// ═════════════════════════════════════════════════════════════════
//  « MON COMPTE RENDU » : tiroir ouvert à côté du tableur et du grapheur.
//  L'élève y ajoute en un clic un tableau, un graphique ou une phrase, dans la partie qu'il choisit, sans quitter son outil.
//  Le compte rendu est un document du traitement de texte, synchronisé en direct (useEspacePartage + fusion par paragraphes) :
//  si le traitement de texte est ouvert dans un autre onglet, les deux se mettent à jour.
//  Quel compte rendu ? 1) celui que l'élève a choisi pour ce document ; 2) dans un TP, la copie du document Texte du devoir ;
//  3) sinon son dernier document Texte (ou le plus récent). L'élève peut en changer ou en créer un.
//  Figures liées : chaque figure garde son origine (document, onglet, zone ou graphique) et une empreinte des données.
//  Quand l'élève revient dans l'outil d'origine et que les données ont changé, le tiroir propose « Mettre à jour ».
// ═════════════════════════════════════════════════════════════════


const lireJson = (cle, def) => { try { const v = JSON.parse(window.localStorage.getItem(cle) || 'null'); return v ?? def; } catch { return def; } };
const ecrireJson = (cle, v) => { try { window.localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage indisponible */ } };
const CLE_CHOIX = 'cr-choix-v1', CLE_DEST = 'cr-dest-v1', CLE_OUVERT = 'cr-ouvert-v2', CLE_VU = 'cr-vu-v1';

function useLarge() {
  const q = '(min-width: 1100px)';
  const [l, setL] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches);
  useEffect(() => { const m = window.matchMedia?.(q); if (!m) return undefined; const f = () => setL(m.matches); m.addEventListener?.('change', f); return () => m.removeEventListener?.('change', f); }, []);
  return l;
}

// Quel compte rendu pour ce document ?
function useCible(meta, sourceId, eleve) {
  const [cible, setCible] = useState({ chargement: true, id: null });
  const [essai, setEssai] = useState(0);
  const devoir = meta?.cours?.devoir || null, pret = !!meta;
  useEffect(() => {
    if (!pret) return undefined;
    let vivant = true;
    (async () => {
      let sansCR = null;
      const choix = lireJson(CLE_CHOIX, {})[sourceId];
      if (choix) { if (vivant) setCible({ id: choix, raison: 'choix' }); return; }
      if (devoir && eleve) {
        try {
          const d = ((await COURS.mesDevoirs()) || []).find(x => x.id === devoir);
          const t = d && (d.docs || []).find(x => x.outil === 'texte' && x.mode !== 'lecture');
          if (t) {
            const esp = t.copie || (await COURS.ouvrir(t.id))?.espace;
            if (esp) { if (vivant) setCible({ id: esp, raison: 'devoir', devoir: d.titre }); return; }
          }
          if (d) sansCR = d.titre;
        } catch { /* on retombe sur le document personnel */ }
      }
      // Hors TP : on ne choisit pas un document Texte au hasard (« le plus récent » surprenait) : l'élève crée un compte rendu ou en choisit un.
      if (!devoir) { if (vivant) setCible({ id: null, raison: 'aucun', horsTP: true }); return; }
      let id = null, raison = null;
      try { const c = window.localStorage.getItem('doc-courant-texte-v1'); if (c) { id = c; raison = 'courant'; } } catch { /* rien */ }
      if (!id) {
        try {
          const l = ((await API.documents('texte')) || []).filter(x => x.moi_proprio !== false && !x.devoir).sort((a, b) => new Date(b.maj) - new Date(a.maj));
          if (l[0]) { id = l[0].id; raison = 'recent'; }
        } catch { /* hors ligne */ }
      }
      if (vivant) setCible({ id, raison, sansCR });
    })();
    return () => { vivant = false; };
  }, [pret, devoir, sourceId, eleve, essai]);
  const choisir = useCallback(id => {
    const m = lireJson(CLE_CHOIX, {});
    if (id) m[sourceId] = id; else delete m[sourceId];
    ecrireJson(CLE_CHOIX, m);
    if (id) setCible({ id, raison: 'choix' }); else { setCible({ chargement: true, id: null }); setEssai(k => k + 1); }
  }, [sourceId]);
  return [cible, choisir];
}

const NOM_TYPE = { tab: 'Tableau', img: 'Graphique', photo: 'Image', dessin: 'Dessin' };

export function CompteRenduProvider({ meta, sourceId, outil, children }) {
  const session = useSession(), eleve = estEleve(session);
  const [cible, choisir] = useCible(meta, sourceId, eleve);
  const large = useLarge();
  // volet ouvert ou fermé, mémorisé DOCUMENT PAR DOCUMENT (fermé par défaut) : il ne s'ouvre plus tout seul sur un document qui n'a rien à voir
  const [ouvert, setOuvert] = useState(() => lireJson(CLE_OUVERT, {})[sourceId] === true);
  const [info, setInfo] = useState({ pret: false, lecture: false, nb: 0 });
  const [toast, setToast] = useState(null), [flash, setFlash] = useState(null);
  const [dests, setDests] = useState(() => lireJson(CLE_DEST, {}));
  const apiRef = useRef(null), verifRef = useRef(null), minuteur = useRef(null);
  const choisie = !!(cible.id && dests[cible.id]);   // l'élève a-t-il déjà choisi une partie ? sinon on propose la plus logique
  const dest = cible.id ? (dests[cible.id] || CR.FIN) : CR.FIN;
  const setDest = useCallback(v => setDests(m => { const n = { ...m, [cible.id]: v }; ecrireJson(CLE_DEST, n); return n; }), [cible.id]);
  const basculer = useCallback(v => setOuvert(o => {
    const n = typeof v === 'boolean' ? v : !o, m = lireJson(CLE_OUVERT, {});
    if (n) m[sourceId] = true; else delete m[sourceId];
    ecrireJson(CLE_OUVERT, m); return n;
  }), [sourceId]);
  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle('cr-pousse', ouvert && large);
    return () => el.classList.remove('cr-pousse');
  }, [ouvert, large]);
  const montrer = useCallback(t => { clearTimeout(minuteur.current); setToast(t); minuteur.current = setTimeout(() => setToast(null), t.erreur ? 6000 : 10000); }, []);
  useEffect(() => () => clearTimeout(minuteur.current), []);

  // Ajout depuis l'outil : { f: figure, src: { s?, z?, g?, e? }, nom }
  const ajouter = useCallback(({ f, src, nom }) => {
    const a = apiRef.current;
    if (!cible.id && !cible.chargement) { basculer(true); montrer({ erreur: true, texte: 'Crée d’abord ton compte rendu (dans le volet qui vient de s’ouvrir).' }); return false; }
    if (!a || !a.etat) { montrer({ erreur: true, texte: 'Ton compte rendu s’ouvre encore : réessaie dans un instant.' }); return false; }
    if (a.lecture) { basculer(true); montrer({ erreur: true, texte: 'Ce compte rendu est en lecture seule (devoir rendu) : il ne peut plus être modifié.' }); return false; }
    const fig = figSure({ ...f, leg: (nom || '').slice(0, 120), src: { ...src, o: outil, d: sourceId, t: Date.now() } });
    if (!fig) { montrer({ erreur: true, texte: 'Il n’y a rien à ajouter : la zone choisie est vide.' }); return false; }
    const d = choisie && CR.destValide(a.etat, dest) ? dest : CR.partieConseillee(a.etat, fig.k);
    const essai = CR.insererFigure(a.etat, d, fig);
    if (JSON.stringify(essai.doc).length > TAILLE_MAX) { montrer({ erreur: true, texte: 'Ton compte rendu est plein : retire une figure ou ajoute un tableau plus petit.' }); return false; }
    a.setEtat(doc => CR.insererFigure(doc, CR.destValide(doc, d) ? d : CR.FIN, fig, essai.ids).doc);
    setFlash(essai.ids[0]);
    const premier = !lireJson(CLE_VU, false);
    if (premier) { ecrireJson(CLE_VU, true); basculer(true); }
    const num = d === CR.FIN ? '' : (CR.numeros(a.etat)[d] || '');
    montrer({ texte: `${NOM_TYPE[fig.k] || 'Figure'} ajouté${fig.k === 'photo' ? 'e' : ''} à ton compte rendu, ${d === CR.FIN ? 'tout à la fin' : `dans la partie ${num ? num + ' ' : ''}${CR.titrePartie(a.etat, d)}`}.`,
      annuler: () => { apiRef.current?.setEtat(doc => CR.annulerAjout(doc, essai.ids)); setToast(null); },
      // « Voir » : le compte rendu s'ouvre (nouvel onglet) et la figure y est montrée en surbrillance (Texte.jsx, clé cr-voir-v1)
      voir: () => { ecrireJson('cr-voir-v1', { fig: essai.ids[0], t: Date.now() }); ouvrirOnglet('texte', cible.id); setToast(null); } });
    return true;
  }, [cible.id, cible.chargement, dest, choisie, outil, sourceId, basculer, montrer]);
  const ajouterRef = useRef(ajouter); useEffect(() => { ajouterRef.current = ajouter; });
  const valeur = useMemo(() => ({
    ouvert, basculer, outil, sourceId, titre: meta?.titre || '', nb: info.nb, lecture: info.lecture, aCR: !!cible.id, pret: info.pret || (!cible.chargement && !cible.id),
    // « lié » : ce document a un compte rendu (celui du TP, ou celui que l'on a choisi) ; sinon les boutons restent cachés
    // et l'on passe par « Fichier › Envoyer vers un compte rendu… » (le bouton surprenait sur tout tableur)
    lie: !!cible.id || !!meta?.cours?.devoir, titreCR: info.titre || '',
    ajouter: x => ajouterRef.current(x),
    verifier: fn => { verifRef.current = fn; },   // l'outil d'origine fournit de quoi vérifier et refaire ses figures
  }), [ouvert, basculer, outil, sourceId, meta?.titre, meta?.cours?.devoir, info.nb, info.lecture, info.pret, info.titre, cible.chargement, cible.id]);

  return <Ctx.Provider value={valeur}>
    <BandeauEssai sourceId={sourceId}/>
    <RetourRapport sourceId={sourceId}/>
    {children}
    <style>{CSS}</style>
    {cible.id
      ? <Tiroir key={cible.id} id={cible.id} cible={cible} visible={ouvert} large={large} fermer={() => basculer(false)} dest={dest} setDest={setDest}
          choisie={choisie} apiRef={apiRef} verifRef={verifRef} sourceId={sourceId} onInfo={setInfo} flash={flash} montrer={montrer} choisir={choisir}/>
      : ouvert && !cible.chargement && <Cadre large={large} fermer={() => basculer(false)}><SansCompteRendu cible={cible} choisir={choisir}/></Cadre>}
    {toast && createPortal(<div className={'cr-toast' + (toast.erreur ? ' cr-toast-err' : '') + (ouvert && !large ? ' cr-toast-haut' : '')} role="status" data-cr-toast>
      <span>{!toast.erreur && <Pic n="ok"/>}{toast.texte}</span>
      {toast.annuler && <button onClick={toast.annuler} data-cr-annuler>Annuler</button>}
      {toast.voir && <button onClick={toast.voir} data-cr-voir>Voir dans le compte rendu</button>}
      <button onClick={() => setToast(null)} aria-label="Fermer le message" className="cr-toast-x"><Pic n="x"/></button>
    </div>, document.body)}
  </Ctx.Provider>;
}

function Cadre({ large, fermer, children, entete = null }) {
  return createPortal(<aside className={'cr-tiroir ' + (large ? 'cr-cote' : 'cr-bas')} role="complementary" aria-label="Mon compte rendu" data-cr-tiroir>
    <div className="cr-tete">
      <span className="cr-titre"><Pic n="file"/>Mon compte rendu</span>
      {entete}
      <button className="cr-icone" onClick={fermer} aria-label="Fermer le compte rendu" title="Fermer (le compte rendu reste enregistré)"><Pic n="x"/></button>
    </div>
    <div className="cr-corps">{children}</div>
  </aside>, document.body);
}

// Aucun compte rendu : on en crée un (avec une trame), ou on en choisit un existant
function SansCompteRendu({ cible, choisir }) {
  const [occupe, setOccupe] = useState(false), [err, setErr] = useState('');
  const creer = async () => {
    setOccupe(true); setErr('');
    try { const id = await API.creer('Compte rendu', CR.trame(), 'texte'); choisir(id); } catch (e) { setErr(e.message || 'Création impossible pour le moment.'); }
    setOccupe(false);
  };
  return <div className="cr-vide" data-cr-vide>
    {cible.sansCR && <p className="cr-note">Ton professeur n’a pas prévu de compte rendu pour « {cible.sansCR} ».</p>}
    {cible.horsTP
      ? <><p><b>Dans quel compte rendu veux-tu l’ajouter ?</b></p>
        <p className="cr-note">Ce document n’est pas dans un TP. Crée un compte rendu (quatre parties : Objectif, Mesures, Exploitation, Conclusion) ou choisis un de tes documents Texte.</p></>
      : <><p><b>Tu n’as pas encore de compte rendu.</b></p>
        <p className="cr-note">Il contiendra quatre parties (Objectif, Mesures, Exploitation, Conclusion) : tu y ajoutes tes tableaux et graphiques en un clic, puis tu rédiges.</p></>}
    <button className="cr-principal" onClick={creer} disabled={occupe} data-cr-creer><Pic n="plus"/>Créer mon compte rendu</button>
    <ChoixDocument choisir={choisir} actuel={null}/>
    {err && <p className="cr-err" role="alert">{err}</p>}
  </div>;
}

function ChoixDocument({ choisir, actuel }) {
  const [liste, setListe] = useState(null), [ouvert, setOuvert] = useState(false);
  useEffect(() => {
    if (!ouvert || liste) return undefined;
    let vivant = true;
    API.documents('texte').then(l => { if (vivant) setListe((l || []).sort((a, b) => new Date(b.maj) - new Date(a.maj))); }).catch(() => { if (vivant) setListe([]); });
    return () => { vivant = false; };
  }, [ouvert, liste]);
  if (!ouvert) return <button className="cr-lien" onClick={() => setOuvert(true)} data-cr-changer>{actuel ? 'Changer de compte rendu' : 'Choisir un de mes documents'}</button>;
  return <div className="cr-choix" data-cr-choix>
    {liste === null && <p className="cr-note">Chargement…</p>}
    {liste && liste.length === 0 && <p className="cr-note">Aucun document Texte.</p>}
    {liste && liste.length > 0 && <ul>{liste.slice(0, 12).map(d => <li key={d.id}>
      <button onClick={() => choisir(d.id)} aria-current={d.id === actuel ? 'true' : undefined}>{d.titre}{d.devoir ? ' · devoir' : ''}{d.id === actuel ? ' · actuel' : ''}</button></li>)}</ul>}
    <div className="cr-ligne"><button className="cr-lien" onClick={() => choisir(null)}>Revenir au choix automatique</button><button className="cr-lien" onClick={() => setOuvert(false)}>Fermer</button></div>
  </div>;
}

function Miniature({ f }) {
  if (f.k === 'img') return <img className="cr-mini" src={urlSvg(f.svg)} alt={f.leg || 'Graphique'}/>;
  if (f.k === 'photo') return <img className="cr-mini" src={srcAffichable(f.src)} {...(estImageDoc(f.src) ? { 'data-img-doc': f.src } : {})} ref={el => { if (el && el.parentNode) remplirImages(el.parentNode); }} alt={f.leg || 'Image'}/>;
  if (f.k === 'dessin') return <img className="cr-mini" src={urlSvg(dessinVersSvg(f))} alt={f.leg || 'Dessin'}/>;
  if (f.k !== 'tab') return null;
  const rows = f.rows.slice(0, 5);
  return <div className="cr-mini-tab"><table><tbody>{rows.map((r, i) => <tr key={i}>{r.slice(0, 4).map((c, j) => (f.ent && i === 0 ? <th key={j}>{c}</th> : <td key={j}>{c}</td>))}{r.length > 4 && <td>…</td>}</tr>)}</tbody></table>
    {f.rows.length > 5 && <span className="cr-note">+ {f.rows.length - 5} ligne{f.rows.length - 5 > 1 ? 's' : ''}</span>}</div>;
}

const STATUT = { chargement: 'Ouverture…', ok: 'Enregistré', envoi: 'Enregistrement…', fusion: 'Mise à jour…', 'hors-ligne': 'Hors ligne : enregistrement dès le retour du réseau', inaccessible: 'Document indisponible' };

function Tiroir({ id, cible, visible, large, fermer, dest, setDest, choisie, apiRef, verifRef, sourceId, onInfo, flash, montrer, choisir }) {
  const { etat, setEtat, meta, statut } = useEspacePartage(id, 'texte');   // compte rendu : jamais réécrit s'il contient autre chose qu'un texte
  const session = useSession();
  const lecture = !!(meta && (meta.lecture_seule || (meta.cours && meta.cours.mode === 'copie' && meta.cours.rendu_le)));
  useEffect(() => { apiRef.current = { etat, setEtat, lecture }; }, [apiRef, etat, setEtat, lecture]);
  const groupes = useMemo(() => CR.apercu(etat), [etat]);
  const parts = useMemo(() => CR.parties(etat), [etat]);
  const nums = useMemo(() => CR.numeros(etat), [etat]);
  const [edition, setEdition] = useState(false);   // « Modifier le plan » : renommer, déplacer, sous-parties
  const nb = useMemo(() => groupes.reduce((n, g) => n + g.blocs.filter(b => b.t === 'fig').length, 0), [groupes]);
  useEffect(() => { onInfo({ pret: !!etat, lecture, nb, titre: meta?.titre || '' }); }, [etat, lecture, nb, onInfo, meta?.titre]);
  useEffect(() => { if (statut === 'inaccessible') choisir(null); }, [statut, choisir]);
  // partie choisie par l'élève ; sinon rangement automatique (tableaux et graphiques ne vont pas forcément au même endroit : on l'écrit)
  const auto = !etat || !(choisie && CR.destValide(etat, dest));
  const destOk = !etat ? CR.FIN : !auto ? dest : CR.partieConseillee(etat, 'tab');
  const autoTab = etat && auto ? CR.partieConseillee(etat, 'tab') : null, autoImg = etat && auto ? CR.partieConseillee(etat, 'img') : null;
  const nomAuto = d => (d === CR.FIN ? 'à la fin' : `dans ${nums[d] ? nums[d] + ' ' : ''}${CR.titrePartie(etat, d)}`);
  // vérification des figures venues de ce document (tout de suite, puis toutes les 2 s, quand le volet est ouvert)
  const [perimees, setPerimees] = useState({}), acquitte = useRef(false), lectureRef = useRef(lecture);
  useEffect(() => { lectureRef.current = lecture; }, [lecture]);
  useEffect(() => {
    if (!visible || !etat) return undefined;
    const calc = () => {
      const out = {}, fn = verifRef.current;
      if (fn) for (const id of etat.ordre) {
        const bl = etat.b[id], s = bl && bl.t === 'fig' && bl.f && bl.f.src;
        if (!s || s.d !== sourceId) continue;
        try { const v = fn(s); if (v && !v.absent && v.e !== s.e) out[id] = v; } catch { /* ignorée */ }
      }
      // rien à mettre à jour : on note « vérifié maintenant » sur les figures de ce document (une seule fois par visite), pour que le compte rendu ne signale pas de changement déjà vérifié
      if (fn && !Object.keys(out).length && !acquitte.current && !lectureRef.current) {
        const vieux = etat.ordre.filter(id => { const bl = etat.b[id], s = bl && bl.t === 'fig' && bl.f && bl.f.src; return s && s.d === sourceId && Date.now() - (Number(s.t) || 0) > 30000; });
        if (vieux.length) { acquitte.current = true; setEtat(doc => vieux.reduce((d, id) => { const f = d.b[id] && d.b[id].f; return f && f.src ? CR.majFigure(d, id, { ...f, src: { ...f.src, t: Date.now() } }) : d; }, doc)); }
      }
      setPerimees(p => { const k = o => Object.keys(o).map(x => x + o[x].e).join('|'); return k(p) === k(out) ? p : out; });
    };
    const t0 = setTimeout(calc, 0), t = setInterval(calc, 2000);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, [visible, etat, sourceId, verifRef]);
  const majUne = (bid, v) => {
    const f = v.fabriquer && v.fabriquer(); if (!f) return;
    const ancien = etat.b[bid] && etat.b[bid].f;
    // la présentation choisie dans le compte rendu (largeurs des colonnes, taille, bordures, alignement, mise en forme des cases) est gardée ; seules les données changent
    const pres = {};
    if (ancien && ancien.k === 'tab' && f.k === 'tab') {
      const nc = r => Math.max(1, ...(r || []).map(x => x.length)), meme = nc(ancien.rows) === nc(f.rows);
      if (ancien.fs) pres.fs = ancien.fs; if (ancien.bo) pres.bo = ancien.bo;
      if (meme) { if (ancien.w) pres.w = ancien.w; if (ancien.ca) pres.ca = ancien.ca; if (ancien.st) pres.st = ancien.st; if (ancien.mg && ancien.rows.length === f.rows.length) pres.mg = ancien.mg; }   // cases fusionnées : gardées si la forme du tableau est la même
    }
    const n = figSure({ ...f, ...pres, leg: ancien?.leg || '', src: { ...ancien.src, e: v.e, t: Date.now() } });
    if (n) setEtat(doc => CR.majFigure(doc, bid, n));
  };
  const toutMettreAJour = () => Object.entries(perimees).forEach(([bid, v]) => majUne(bid, v));
  const [nouvelle, setNouvelle] = useState(''), [phrase, setPhrase] = useState(''), [ecrireDans, setEcrireDans] = useState(null);
  const refCorps = useRef(null);
  useEffect(() => {
    if (!flash || !visible || !refCorps.current) return;
    const el = refCorps.current.querySelector(`[data-cr-bloc="${flash}"]`);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [flash, visible, etat]);
  if (!visible) return null;

  const retirerFig = (b) => {
    const avant = etat;
    setEtat(doc => CR.retirer(doc, [b.id]));
    montrer({ texte: 'Figure retirée du compte rendu', annuler: () => { setEtat(() => avant); } });
  };
  const ajouterPhrase = (g) => {
    if (!phrase.trim()) return;
    const cibleDest = g.id || CR.FIN;
    setEtat(doc => CR.insererTexte(doc, CR.destValide(doc, cibleDest) ? cibleDest : CR.FIN, phrase).doc);
    setPhrase(''); setEcrireDans(null);
  };
  const ajouterPartieFin = () => {
    if (!nouvelle.trim()) return;
    const r = CR.ajouterPartie(etat, nouvelle);
    setEtat(doc => CR.ajouterPartie(doc, nouvelle, r.ids).doc);
    setDest(r.ids[0]); setNouvelle('');
  };
  const nbPerimees = Object.keys(perimees).length;
  const entete = <button className="cr-ecrire" onClick={() => ouvrirOnglet('texte', id)} title="Ouvrir ce compte rendu dans un nouvel onglet, dans l’outil Texte (mise en page, rédaction longue)" data-cr-ouvrir><Pic n="pencil"/>Rédiger</button>;

  return <Cadre large={large} fermer={fermer} entete={entete}>
    <div className="cr-doc" data-cr-doc={id}>
      <b>{meta?.titre || 'Compte rendu'}</b>
      <span className="cr-note">{cible.raison === 'devoir' ? `Compte rendu du TP « ${cible.devoir} »` : cible.sansCR ? `Pas de compte rendu prévu pour « ${cible.sansCR} » : tes ajouts vont ici` : 'Ton document du Texte'} · {STATUT[statut] || ''}</span>
    </div>
    {lecture && <div className="cr-bandeau" role="status" data-cr-lecture><Pic n="lock"/>Devoir rendu : ce compte rendu est en lecture seule.</div>}
    {!lecture && nbPerimees > 0 && <div className="cr-bandeau cr-bandeau-maj" role="status" data-cr-perimees>
      <span><Pic n="refresh"/>{nbPerimees} figure{nbPerimees > 1 ? 's ne correspondent' : ' ne correspond'} plus à tes données.</span>
      <button onClick={toutMettreAJour} data-cr-tout-maj>Tout mettre à jour</button>
    </div>}
    {!etat && <p className="cr-note">Ouverture du compte rendu…</p>}
    {etat && <div ref={refCorps} className="cr-plan" role="radiogroup" aria-label="Partie où ajouter tes tableaux et graphiques">
      {!lecture && nb === 0 && <Gestes/>}
      {!lecture && <div className="cr-plan-tete">
        <p className="cr-aide" data-cr-aide-rangement>{edition ? 'Touche un titre pour le renommer, le déplacer ou en faire une sous-partie.'
          : auto ? <>Rangement automatique : les tableaux vont {nomAuto(autoTab)}, les graphiques {nomAuto(autoImg)}. <b>Touche une partie</b> pour y mettre tes prochains ajouts.</>
          : 'Tes prochains tableaux et graphiques iront dans la partie cochée. Touche une autre partie pour changer.'}</p>
        <button type="button" className={'cr-bt-plan' + (edition ? ' cr-on' : '')} onClick={() => setEdition(v => !v)} aria-pressed={edition} data-cr-modifier-plan>{edition ? <><Pic n="ok"/>Terminé</> : <><Pic n="pencil"/>Modifier le plan</>}</button>
      </div>}
      {edition && !lecture && <PlanCompteRendu etat={etat} setEtat={setEtat} eleve={estEleve(session)}/>}
      {!(edition && !lecture) && groupes.map(g => {
        const choisi = !!g.id && !auto && destOk === g.id;
        return <section key={g.id || 'debut'} className={'cr-partie' + (g.id && choisi ? ' cr-choisie' : '')} data-cr-partie={g.id || 'debut'}>
          {g.id && <button className="cr-partie-titre" role="radio" aria-checked={choisi} onClick={() => setDest(g.id)} disabled={lecture} style={{ paddingLeft: 10 + (g.niveau - 1) * 10 }}>
            <span className="cr-puce" aria-hidden="true"/><span className="cr-num">{nums[g.id]}</span>{g.titre}
            {choisi && !lecture && <span className="cr-ici">ajouts ici</span>}
          </button>}
          {g.blocs.map(b => (b.t === 'p'
            ? <p key={b.id} className="cr-texte" data-cr-bloc={b.id}>{b.texte}</p>
            : <div key={b.id} className={'cr-fig' + (flash === b.id ? ' cr-flash' : '') + (perimees[b.id] ? ' cr-perimee' : '')} data-cr-bloc={b.id} data-cr-fig>
              <Miniature f={b.f}/>
              <input className="cr-leg" value={b.f.leg || ''} placeholder="Légende" aria-label="Légende de la figure" disabled={lecture} maxLength={120}
                onChange={e => { const v = e.target.value; setEtat(doc => CR.majFigure(doc, b.id, { ...doc.b[b.id].f, leg: v })); }}/>
              {!lecture && <div className="cr-ligne">
                {perimees[b.id] && <button className="cr-maj" onClick={() => majUne(b.id, perimees[b.id])} data-cr-maj><Pic n="refresh"/>Mettre à jour</button>}
                {parts.length > 1 && <select className="cr-deplacer" value="" aria-label="Déplacer dans une autre partie" onChange={e => { const v = e.target.value; if (v) setEtat(doc => CR.deplacerFigure(doc, b.id, v)); }}>
                  <option value="">Déplacer…</option>{parts.filter(p => p.id !== g.id).map(p => <option key={p.id} value={p.id}>{'\u00a0\u00a0'.repeat(Math.max(0, p.niveau - 2))}{nums[p.id]} {p.titre}</option>)}</select>}
                <button className="cr-lien cr-rouge" onClick={() => retirerFig(b)} data-cr-retirer>Retirer</button>
              </div>}
            </div>))}
          {!lecture && g.id && choisi && (ecrireDans === g.id
            ? <form className="cr-phrase" onSubmit={e => { e.preventDefault(); ajouterPhrase(g); }}>
                <textarea autoFocus value={phrase} onChange={e => setPhrase(e.target.value)} rows={2} placeholder="Ex. : on lit le volume à l’équivalence sur la courbe." aria-label={`Écrire dans ${g.titre}`}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ajouterPhrase(g); } if (e.key === 'Escape') setEcrireDans(null); }}/>
                <div className="cr-ligne"><button type="submit" className="cr-petit" data-cr-phrase-ok>Ajouter</button><button type="button" className="cr-lien" onClick={() => setEcrireDans(null)}>Annuler</button></div>
              </form>
            : <button className="cr-lien cr-ecrire-ici" onClick={() => { setEcrireDans(g.id); setPhrase(''); }} data-cr-ecrire-ici><Pic n="plus"/>Écrire une phrase ici</button>)}
        </section>;
      })}
      {!lecture && !edition && <button className={'cr-partie-titre cr-fin' + (!auto && destOk === CR.FIN ? ' cr-choisie' : '')} role="radio" aria-checked={!auto && destOk === CR.FIN} onClick={() => setDest(CR.FIN)} data-cr-fin>
        <span className="cr-puce" aria-hidden="true"/>À la fin du document{!auto && destOk === CR.FIN && <span className="cr-ici">ajouts ici</span>}</button>}
    </div>}
    {etat && !lecture && !edition && <form className="cr-nouvelle" onSubmit={e => { e.preventDefault(); ajouterPartieFin(); }}>
      <input value={nouvelle} onChange={e => setNouvelle(e.target.value)} placeholder="Nouvelle partie (ex. : Incertitudes)" aria-label="Titre d’une nouvelle partie" maxLength={120}/>
      <button type="submit" className="cr-petit" disabled={!nouvelle.trim()}>Ajouter</button>
    </form>}
    <div className="cr-pied"><ChoixDocument choisir={choisir} actuel={id}/></div>
  </Cadre>;
}

// Tableur d'exemple ouvert par « Essayer comme un élève » : un bouton pour revenir à la création du devoir
// Arrivé ici depuis le lien « Ouvrir le tableur d'origine » d'un compte rendu : un bouton ramène au compte rendu
const maintenant = () => Date.now();
function RetourRapport({ sourceId }) {
  const [, forcer] = useState(0);
  const r = lireJson('retour-rapport-v1', null);
  if (!r || !r.id || r.id === sourceId || maintenant() - (r.t || 0) > 3 * 3600e3) return null;
  const oublier = () => { try { window.localStorage.removeItem('retour-rapport-v1'); } catch { /* rien */ } forcer(n => n + 1); };
  const dest = r.outil || 'texte', nomDest = dest === 'tableur' ? 'tableur' : 'compte rendu';
  const retour = () => { oublier(); aller(dest, r.id); };
  return <div className="cr-essai cr-retour-rapport" role="note" data-cr-retour-rapport>
    <span><Pic n="pencil"/>Vous êtes venu depuis votre {nomDest}{r.titre ? ` « ${r.titre} »` : ''}.</span>
    <button type="button" onClick={retour} data-cr-retour-rapport-bt>{dest === 'tableur' ? '← Retour au tableur' : '← Revenir au compte rendu'}</button>
    <button type="button" onClick={oublier} aria-label="Fermer ce rappel" className="cr-retour-x">×</button>
  </div>;
}

function BandeauEssai({ sourceId }) {
  const essai = lireJson('cr-essai-v1', null);
  if (!essai || essai.tab !== sourceId) return null;
  const retour = () => { const u = new URL(window.location.href); u.searchParams.set('sim', '40'); u.searchParams.delete('ex'); window.location.assign(u.toString()); };
  return <div className="cr-essai" role="note" data-cr-essai>
    <span><Pic n="eye"/><b>Mode essai</b> : voici ce que voit un élève. Rien de ce que tu fais ici n’est envoyé à tes classes.</span>
    <button type="button" onClick={retour} data-cr-retour-devoir>← Revenir à la création du devoir</button>
  </div>;
}

// Volet encore vide : les trois gestes, en images
const Geste = ({ n, titre, texte, children }) => <li className="cr-geste"><span className="cr-geste-img" aria-hidden="true">{children}</span><span><b>{n}. {titre}</b><br/><span className="cr-note">{texte}</span></span></li>;
function Gestes() {
  return <div className="cr-gestes" data-cr-gestes>
    <b>Comment ça marche ?</b>
    <ol>
      <Geste n="1" titre="Choisis" texte="Sélectionne tes cases dans le tableur, ou affiche ton graphique.">
        <svg viewBox="0 0 48 34" width="48" height="34"><rect x="2" y="2" width="44" height="30" rx="4" fill="#fff" stroke="#b8c7da"/><path d="M2 12h44M2 22h44M17 2v30M32 2v30" stroke="#d5dfeb"/><rect x="2" y="12" width="30" height="20" fill="#0b4f94" opacity=".16" stroke="#0b4f94"/></svg></Geste>
      <Geste n="2" titre="Clique" texte="Sur « Au compte rendu » : tu restes ici.">
        <svg viewBox="0 0 48 34" width="48" height="34"><rect x="3" y="9" width="42" height="16" rx="8" fill="#fff4dd" stroke="#f5a31a"/><path d="M13 17h8M17 13v8" stroke="#5c3300" strokeWidth="2" strokeLinecap="round"/><path d="M28 15h11" stroke="#5c3300" strokeWidth="2" strokeLinecap="round" opacity=".5"/></svg></Geste>
      <Geste n="3" titre="C’est rangé" texte="Il arrive dans la partie choisie. Tu peux le déplacer, ou l’annuler.">
        <svg viewBox="0 0 48 34" width="48" height="34"><rect x="6" y="2" width="36" height="30" rx="4" fill="#fff" stroke="#b8c7da"/><path d="M11 8h14" stroke="#0c1a2e" strokeWidth="2.5" strokeLinecap="round"/><rect x="11" y="13" width="26" height="12" rx="2" fill="#0b4f94" opacity=".16" stroke="#0b4f94"/></svg></Geste>
    </ol>
  </div>;
}

// Bulle d'accueil : une seule fois, sous le bouton « Au compte rendu »
const CLE_BULLE = 'cr-bulle-v1';
function Bulle({ fermer, outil }) {
  return <div className="cr-bulle" role="note" data-cr-bulle>
    <b>Nouveau : ton compte rendu</b>
    {outil === 'grapheur'
      ? <span>Clique ici pour ajouter ton graphique à ton compte rendu. Ton tableau de mesures a son propre bouton « Ce tableau au compte rendu ». Tu restes dans ton grapheur.</span>
      : <span>Sélectionne tes cases (ou clique sur ton graphique), puis clique ici : ça s’ajoute à ton compte rendu, tu restes dans ton tableur.</span>}
    <button type="button" onClick={fermer} data-cr-bulle-ok>J’ai compris</button>
  </div>;
}

// Boutons des barres d'outils : « Ajouter au compte rendu » + ouvrir / fermer le volet
export function BoutonsCompteRendu({ onAjouter, titre }) {
  const cr = useCompteRendu();
  const [vue, setVue] = useState(() => lireJson(CLE_BULLE, false) === true);
  const fermerBulle = useCallback(() => { ecrireJson(CLE_BULLE, true); setVue(true); }, []);
  if (!cr || !cr.lie) return null;
  const bulle = cr.aCR && cr.pret && !cr.lecture && !cr.ouvert && !vue;
  return <span className="cr-boutons" data-cr-boutons>
    {bulle && <Bulle fermer={fermerBulle} outil={cr.outil}/>}
    <button type="button" className="cr-bt-ajouter" onClick={() => { fermerBulle(); onAjouter(); }} disabled={cr.lecture} title={cr.lecture ? 'Compte rendu en lecture seule (devoir rendu)' : `${titre}${cr.titreCR ? ` : « ${cr.titreCR} »` : ''}`} data-cr-ajouter>
      <Pic n="plus"/><span className="tb-lib">Ajouter au compte rendu</span></button>
    <button type="button" className={'cr-bt-volet' + (cr.ouvert ? ' cr-on' : '')} onClick={() => { fermerBulle(); cr.basculer(); }} aria-pressed={cr.ouvert} title={cr.ouvert ? 'Fermer le volet du compte rendu' : 'Voir mon compte rendu'} data-cr-volet>
      <Pic n="file"/>{cr.nb > 0 && <span className="cr-nb">{cr.nb}</span>}<span className="cr-sr">{cr.ouvert ? 'Fermer mon compte rendu' : 'Voir mon compte rendu'}</span></button>
  </span>;
}

const CSS = `
  html.cr-pousse body { padding-right: 384px; }
  html.cr-pousse [data-calculatrice-bouton], html.cr-pousse [data-calculatrice] { right: 396px !important; }
  .cr-tiroir { position: fixed; z-index: 1000; background: #fff; color: #0c1a2e; font: 14px/1.45 Inter, system-ui, sans-serif; display: flex; flex-direction: column; text-align: left; box-sizing: border-box; }
  .cr-cote { top: 0; right: 0; bottom: 0; width: 384px; border-left: 1px solid #d5dfeb; }
  .cr-bas { left: 0; right: 0; bottom: 0; max-height: 62vh; border-top: 1px solid #d5dfeb; border-radius: 18px 18px 0 0; box-shadow: 0 -10px 30px rgba(15,23,42,.14); }
  .cr-tete { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-bottom: 1px solid #e3eaf3; flex: none; }
  .cr-titre { font: 800 17px Outfit, Inter, sans-serif; display: inline-flex; align-items: center; gap: 4px; margin-right: auto; }
  .cr-icone { border: 0; background: transparent; padding: 6px; border-radius: 8px; cursor: pointer; color: #4a5b73; min-width: 36px; min-height: 36px; }
  @media (hover: hover) { .cr-icone:hover { background: #f1f5f9; } .cr-partie-titre:not(:disabled):hover { background: #eef4fb; } .cr-choix li button:hover { background: #eef4fb; } }
  .cr-ecrire { border: 0; background: #0b4f94; border-radius: 10px; padding: 7px 13px; font: 800 14px Inter, sans-serif; color: #fff; cursor: pointer; min-height: 38px; display: inline-flex; align-items: center; gap: 4px; }
  .cr-corps { overflow-y: auto; padding: 12px 14px 18px; flex: 1; display: flex; flex-direction: column; gap: 10px; }
  .cr-doc { display: flex; flex-direction: column; gap: 1px; }
  .cr-note { color: #64748b; font-size: 12.5px; }
  .cr-aide { margin: 0; color: #64748b; font-size: 12.5px; }
  .cr-bandeau { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 8px 10px; border-radius: 10px; background: #f1f5f9; font-size: 13px; font-weight: 600; }
  .cr-bandeau-maj { background: #fff4dd; color: #5c3300; border: 1px solid #f5d9a0; }
  .cr-bandeau button, .cr-maj { border: 1px solid #f5a31a; background: #fff; color: #5c3300; border-radius: 8px; padding: 4px 9px; font: 700 12.5px Inter, sans-serif; cursor: pointer; }
  .cr-plan-tete { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .cr-bt-plan { border: 1px solid #b8d3f1; background: #fff; color: #0b4f94; border-radius: 9px; padding: 5px 10px; font: 700 12.5px Inter, sans-serif; cursor: pointer; display: inline-flex; align-items: center; gap: 3px; min-height: 34px; }
  .cr-bt-plan.cr-on { background: #0b4f94; color: #fff; border-color: #0b4f94; }
  .cr-num { font: 800 12.5px Inter, sans-serif; color: #0b4f94; margin-right: -2px; }
  .cr-plan { display: flex; flex-direction: column; gap: 4px; }
  .cr-partie { border-radius: 12px; padding: 2px 0 4px; }
  .cr-partie.cr-choisie { background: #f3f8fe; box-shadow: inset 0 0 0 1px #b8d3f1; }
  .cr-partie-titre { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; border: 0; background: transparent; padding: 8px 10px; border-radius: 10px; font: 800 14.5px Outfit, Inter, sans-serif; color: #0c1a2e; cursor: pointer; min-height: 40px; }
  .cr-partie-titre:disabled { cursor: default; }
  .cr-fin { font-weight: 700; color: #4a5b73; font-family: Inter, sans-serif; font-size: 13.5px; }
  .cr-fin.cr-choisie { background: #f3f8fe; box-shadow: inset 0 0 0 1px #b8d3f1; color: #0c1a2e; }
  .cr-puce { width: 14px; height: 14px; border-radius: 50%; border: 2px solid #94a3b8; flex: none; box-sizing: border-box; }
  [aria-checked="true"] > .cr-puce { border: 4px solid #0b4f94; }
  .cr-ici { margin-left: auto; font: 700 11.5px Inter, sans-serif; color: #0b4f94; background: #e6f0fb; border-radius: 99px; padding: 2px 8px; }
  .cr-texte { margin: 2px 12px 4px 34px; color: #4a5b73; font-size: 13px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .cr-fig { margin: 4px 10px 6px 30px; padding: 8px; border: 1px solid #e3eaf3; border-radius: 12px; background: #fff; display: flex; flex-direction: column; gap: 6px; transition: box-shadow .4s; }
  .cr-flash { animation: cr-flash 1.6s ease-out; }
  @keyframes cr-flash { 0% { box-shadow: 0 0 0 3px #f5a31a; } 100% { box-shadow: 0 0 0 0 transparent; } }
  .cr-perimee { border-color: #f5d9a0; }
  .cr-mini { max-width: 100%; max-height: 130px; object-fit: contain; align-self: center; }
  .cr-mini-tab table { border-collapse: collapse; font-size: 12px; }
  .cr-mini-tab td, .cr-mini-tab th { border: 1px solid #e3eaf3; padding: 1px 6px; text-align: right; }
  .cr-mini-tab th { background: #f8fafc; font-weight: 700; }
  .cr-leg { border: 1px solid transparent; border-radius: 8px; padding: 4px 6px; font: 13px Inter, sans-serif; color: #0c1a2e; background: #f8fafc; }
  .cr-leg:focus { border-color: #0b4f94; outline: none; background: #fff; }
  .cr-ligne { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .cr-deplacer { border: 1px solid #d5dfeb; border-radius: 8px; font: 12.5px Inter, sans-serif; padding: 3px 4px; background: #fff; color: #0c1a2e; max-width: 150px; }
  .cr-lien { border: 0; background: transparent; padding: 4px 2px; font: 700 13px Inter, sans-serif; color: #0b4f94; cursor: pointer; text-align: left; }
  .cr-rouge { color: #b91c1c; margin-left: auto; }
  .cr-ecrire-ici { margin: 0 0 2px 30px; display: inline-flex; align-items: center; gap: 2px; }
  .cr-phrase { margin: 4px 10px 6px 30px; display: flex; flex-direction: column; gap: 6px; }
  .cr-phrase textarea, .cr-nouvelle input { border: 1px solid #d5dfeb; border-radius: 10px; padding: 7px 9px; font: 13.5px Inter, sans-serif; resize: vertical; color: #0c1a2e; }
  .cr-nouvelle { display: flex; gap: 6px; }
  .cr-nouvelle input { flex: 1; min-width: 0; }
  .cr-petit { border: 1px solid #d5dfeb; background: #fff; border-radius: 10px; padding: 6px 12px; font: 700 13px Inter, sans-serif; color: #0c1a2e; cursor: pointer; }
  .cr-petit:disabled { opacity: .5; cursor: default; }
  .cr-principal { border: 0; border-radius: 12px; padding: 10px 16px; font: 800 14.5px Inter, sans-serif; background: #f5a31a; color: #3a2500; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
  .cr-vide { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
  .cr-vide p { margin: 0; }
  .cr-err { color: #b91c1c; }
  .cr-pied { border-top: 1px solid #e3eaf3; padding-top: 8px; }
  .cr-choix ul { list-style: none; margin: 4px 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
  .cr-choix li button { width: 100%; text-align: left; border: 0; background: transparent; padding: 7px 8px; border-radius: 8px; font: 13.5px Inter, sans-serif; color: #0c1a2e; cursor: pointer; }
  .cr-choix li button[aria-current] { background: #eef4fb; }
  .cr-toast { position: fixed; z-index: 1001; left: 50%; transform: translateX(-50%); bottom: 22px; display: flex; align-items: center; gap: 10px; max-width: min(560px, calc(100vw - 24px)); box-sizing: border-box;
    background: #0c1a2e; color: #fff; border-radius: 14px; padding: 9px 10px 9px 14px; font: 600 14px Inter, system-ui, sans-serif; box-shadow: 0 10px 30px rgba(15,23,42,.25); }
  html.cr-pousse .cr-toast { left: calc((100vw - 384px) / 2); }
  .cr-toast-haut { bottom: calc(62vh + 12px); }
  .cr-toast > span { display: inline-flex; align-items: center; gap: 2px; }
  .cr-toast button { border: 0; background: rgba(255,255,255,.14); color: #fff; border-radius: 9px; padding: 5px 10px; font: 700 13px Inter, sans-serif; cursor: pointer; }
  .cr-toast .cr-toast-x { background: transparent; padding: 4px; }
  .cr-toast-err { background: #7a1f1f; }
  .cr-boutons { display: inline-flex; align-items: stretch; position: relative; }
  .cr-essai { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; margin: 0 0 10px; padding: 10px 14px; border-radius: 14px; background: #eef4fb; border: 1px solid #b8d3f1; color: #0c1a2e; font: 14px/1.45 Inter, system-ui, sans-serif; text-align: left; }
  .cr-essai button { border: 0; border-radius: 10px; padding: 8px 14px; font: 800 14px Inter, sans-serif; background: #0b4f94; color: #fff; cursor: pointer; min-height: 38px; }
  .cr-bt-tab { border: 1px solid #f5a31a; background: #fff4dd; color: #5c3300; border-radius: 10px; padding: 6px 12px; font: 700 13.5px Inter, system-ui, sans-serif; cursor: pointer; min-height: 36px; }
  .cr-bt-tab:disabled { opacity: .55; cursor: default; }
  .cr-bulle { position: absolute; top: calc(100% + 10px); left: 0; z-index: 950; width: 250px; background: #0c1a2e; color: #fff; border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; font: 500 13.5px/1.4 Inter, system-ui, sans-serif; text-align: left; box-shadow: 0 10px 28px rgba(15,23,42,.28); }
  @media (max-width: 700px) { .cr-bulle { position: fixed; left: 12px; right: 12px; top: 72px; width: auto; } .cr-bulle::before { display: none; } }
  .cr-bulle::before { content: ''; position: absolute; top: -6px; left: 28px; width: 12px; height: 12px; background: #0c1a2e; transform: rotate(45deg); }
  .cr-bulle b { font: 800 14px Outfit, Inter, sans-serif; }
  .cr-bulle button { align-self: flex-start; border: 0; background: #f5a31a; color: #3a2500; border-radius: 9px; padding: 5px 11px; font: 800 13px Inter, sans-serif; cursor: pointer; }
  .cr-gestes { background: #f8fafc; border: 1px solid #e3eaf3; border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
  .cr-gestes ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  .cr-geste { display: flex; gap: 10px; align-items: center; font-size: 13.5px; }
  .cr-geste-img { flex: none; width: 52px; display: flex; justify-content: center; }
  .cr-bt-ajouter, .cr-bt-volet { border: 1px solid #f5a31a; background: #fff4dd; color: #5c3300; font: 700 13.5px Inter, system-ui, sans-serif; cursor: pointer; display: inline-flex; align-items: center; gap: 2px; min-height: 34px; padding: 4px 10px; }
  .cr-bt-ajouter { border-radius: 10px 0 0 10px; }
  .cr-bt-volet { border-radius: 0 10px 10px 0; border-left-width: 0; background: #fff; position: relative; }
  .cr-bt-volet.cr-on { background: #f5a31a; color: #3a2500; }
  .cr-bt-ajouter:disabled { opacity: .55; cursor: default; }
  .cr-nb { font-size: 11.5px; font-weight: 800; background: #0b4f94; color: #fff; border-radius: 99px; padding: 0 6px; margin-left: 2px; }
  .cr-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) { .cr-flash { animation: none; } }
  .cr-retour-rapport .cr-retour-x { background: transparent; color: #475569; min-height: 32px; padding: 4px 10px; font-size: 18px; }
  @media print { .cr-essai, .cr-tiroir, .cr-toast { display: none !important; } html.cr-pousse body { padding-right: 0; } }
`;
