// « Comparer à un modèle » : la page Arduino en direct envoie ses mesures à la simulation de la Paillasse (fiche avec modele: { sim }).
// La page garde la connexion à la carte (Web Serial : une seule page par carte) et diffuse ses mesures par un canal du navigateur
// (BroadcastChannel « paillasse-mesures ») ; la simulation, ouverte dans un autre onglet du même site, les reçoit aussitôt.
// L'élève : un seul bouton, rien à copier, aucun fichier. Ce script n'ajoute qu'une carte et ne modifie rien d'autre de la page.
// Chargé par arduino-direct.html ; utilise les globales de la page : fiche, essais, port, modeDemo, enPause, $, toast.
/* global fiche, essais, port, modeDemo, enPause, $, toast */
(function () {
  const conf = fiche.modele;
  if (!conf || !/^\d+$/.test(String(conf.sim))) return;
  const tp = Object.keys(window.EXPERIENCES || {}).find(k => window.EXPERIENCES[k] === fiche) || '';
  const NOM_ONGLET = 'paillasse-modele-' + tp;
  const adresse = () => new URL('./?sim=' + conf.sim + '&tp=' + encodeURIComponent(tp), location.href).href;

  // ---------- la carte « Comparer à un modèle » (en tête de la colonne de droite, à côté du graphique) ----------
  const st = document.createElement('style');
  st.textContent = `
  #carteModele { border: 2px solid #f5a623; background: linear-gradient(180deg, #fff8ea, #fff); }
  #carteModele h2 { margin: 0 0 6px; font-size: 1.02rem; color: #8a4b00; }
  #boutonModele { width: 100%; font-size: 1.12rem; padding: 13px 16px; background: #e8590c; border-color: #e8590c; color: #fff; display: flex; align-items: center; justify-content: center; gap: 10px; }
  #boutonModele:hover:not(:disabled) { background: #c2410c; border-color: #c2410c; }
  #boutonModele svg { width: 24px; height: 24px; flex: none; }
  #carteModele p { margin: 8px 0 0; font-size: .9rem; color: var(--doux, #5b6675); line-height: 1.45; }
  @media print { #carteModele { display: none !important; } }`;
  document.head.appendChild(st);
  const carte = document.createElement('section');
  carte.className = 'carte'; carte.id = 'carteModele'; carte.hidden = true;
  carte.innerHTML = `<h2>Vos mesures face au modèle</h2>
    <button id="boutonModele" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 20h18M4 17c3-1 4-9 7-10s4 6 9 4"/><circle cx="6" cy="15" r="1.3" fill="currentColor"/><circle cx="10" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="11" r="1.3" fill="currentColor"/><circle cx="19" cy="10" r="1.3" fill="currentColor"/></svg>${conf.libelle || 'Comparer à un modèle'}</button>
    <p>La simulation s’ouvre dans un autre onglet : les mesures déjà prises et les suivantes y arrivent toutes seules. <strong>Gardez cette page ouverte</strong> : c’est elle qui reçoit les mesures de la carte.</p>`;
  const colD = document.querySelector('.colD');
  if (colD) colD.insertBefore(carte, colD.firstChild); else return;

  // ---------- diffusion des mesures ----------
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel('paillasse-mesures') : null;
  const etatCarte = () => (port ? (port.demo || modeDemo ? 'demo' : 'carte') : 'aucune');
  let signature = '';
  function envoyer(force) {
    if (!canal) return;
    const n = essais.reduce((s, e) => s + e.lignes.length, 0);
    const sig = [essais.length, n, $('titres').value, etatCarte(), enPause].join('|');
    if (!force && sig === signature) { canal.postMessage({ type: 'vivant', tp, carte: etatCarte(), pause: !!enPause }); return; }
    signature = sig;
    canal.postMessage({
      type: 'mesures', tp, titres: $('titres').value, carte: etatCarte(), pause: !!enPause,
      essais: essais.filter(e => e.lignes.length).map((e, i) => ({ nom: e.nom || 'Essai ' + (i + 1), lignes: e.lignes.map(l => l.v) }))
    });
  }
  if (canal) {
    canal.onmessage = ev => { const d = ev.data || {}; if (d.type === 'demande' && d.tp === tp) envoyer(true); };
    addEventListener('pagehide', () => { try { canal.postMessage({ type: 'fermee', tp }); } catch (_) {} });
  }
  let derniereEnvoi = 0;
  setInterval(() => {
    const visible = !!port || essais.some(e => e.lignes.length);
    if (carte.hidden === visible) { carte.hidden = !visible; if (typeof ajusterHauteurs === 'function') ajusterHauteurs(); }   // eslint-disable-line no-undef
    const maintenant = Date.now();
    // nouvelles mesures : envoi à la demi-seconde ; sinon, un signe de vie par seconde
    const n = essais.reduce((s, e) => s + e.lignes.length, 0);
    const change = signature.split('|')[1] !== String(n) || signature.split('|')[0] !== String(essais.length);
    if (change || maintenant - derniereEnvoi > 1000) { envoyer(false); derniereEnvoi = maintenant; }
  }, 500);

  // ---------- ouvrir (ou retrouver) l'onglet de la simulation ----------
  $('boutonModele').onclick = () => {
    if (!canal) { toast('Ce navigateur ne sait pas relier les deux pages : utilisez Chrome ou Edge.'); return; }
    let w = null;
    try { w = window.open('', NOM_ONGLET); } catch (_) { w = null; }
    if (!w) { toast('Le navigateur a bloqué le nouvel onglet : autorisez-le (icône dans la barre d’adresse), puis recliquez.'); return; }
    let vide = false;
    try { vide = !w.location.href || w.location.href === 'about:blank'; } catch (_) { vide = true; }
    if (vide) w.location.href = adresse(); else { try { w.focus(); } catch (_) {} }
    setTimeout(() => envoyer(true), 300);
  };
})();
