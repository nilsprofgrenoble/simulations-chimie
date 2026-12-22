// Assistant « J'ai mon montage » (V1) : un collègue qui a déjà une carte et un programme écrit la fiche de son TP, sans code.
// Chargé par arduino-direct.html quand l'adresse contient « ?creer=1 » ou un lien de copie « #c=… ». Six étapes, une à la fois :
//   1 Brancher · 2 Nommer · 3 Aperçu · 4 Boutons · 5 Part laissée aux élèves · 6 Votre lien (QR, essai élève, feuille pour la salle, copie pour un collègue)
// Il lit la page comme le fait modele-direct.js (globales : essais, nbCol, $('titres')…) et ne modifie le moteur que par
// construireBoutons() et les champs de la page. Rien n'est envoyé nulle part : le brouillon reste dans ce navigateur, la fiche voyage dans le lien.
/* global messages, $, esc, toast, construireBoutons, lienFiche, FicheLien, essais, nbCol, demanderTrace, droiteIdx:writable */
(function () {
  'use strict';
  if (!window.FicheLien) return;
  const GUIDE = window.GUIDE || null;   // arrivée depuis « Guidez-moi » (experiences/guide.js) : fiche déjà remplie, ni branchement ni boutons
  const CLE = 'arduino-direct:creation:brouillon' + (GUIDE ? ':guide' : '');
  const MAXN = FicheLien.MAX;
  const ETAPES = ['Brancher', 'Nommer', 'Aperçu', 'Boutons', 'Part des élèves', 'Votre lien'];

  // ---------- brouillon ----------
  const vide = () => ({ titre: '', sousTitre: '', niveau: '', vitesse: 9600, fin: 'nl', colonnes: [], boutons: [], part: 'pret', etal: { i: 0, nom: '', unite: '' }, joindre: true, exemple: null, matos: '', cablage: '', vigilance: '', programme: '' });
  let D = vide(), depart = 'neuf';
  if (lienFiche && lienFiche.L) {
    const L = lienFiche.L;
    D = { ...D, ...L, etal: L.etal || D.etal, joindre: !!L.exemple }; depart = 'copie';
  } else if (GUIDE) {
    D = { ...D, ...GUIDE.brouillon }; depart = 'copie';
  } else {
    try { const b = JSON.parse(localStorage.getItem(CLE) || 'null'); if (b && typeof b === 'object' && !Array.isArray(b)) { D = { ...D, ...b }; if (b.colonnes && b.colonnes.length) depart = 'brouillon'; } } catch { /* brouillon illisible : on repart de zéro */ }
  }
  if (!Array.isArray(D.colonnes)) D.colonnes = []; if (!Array.isArray(D.boutons)) D.boutons = [];
  let sauveH = 0;
  const sauver = () => { clearTimeout(sauveH); sauveH = setTimeout(() => { try { localStorage.setItem(CLE, JSON.stringify(D)); } catch { /* stockage plein ou interdit : le lien reste possible */ } }, 300); };
  const lab = c => (c.unite ? c.nom + ' (' + c.unite + ')' : c.nom);

  // ---------- page : aperçu en direct ----------
  function appliquer() {
    const t = D.titre.trim() || 'Mesures Arduino en direct';
    $('titrePage').textContent = t; document.title = t + ' · Paillasse virtuelle';
    $('sousTitre').textContent = D.sousTitre.trim() || 'Mesures en direct d’une carte Arduino';
    $('niveau').textContent = D.niveau; $('niveau').hidden = !D.niveau.trim();
    if (D.colonnes.length) {
      const v = D.colonnes.map(c => lab(c).replace(/;/g, ',')).join(';');
      if ($('titres').value !== v) { $('titres').value = v; $('titres').dispatchEvent(new Event('input', { bubbles: true })); }
    }
    if (String($('vitesse').value) !== String(D.vitesse)) $('vitesse').value = String(D.vitesse);
    if ($('finLigne').value !== D.fin) $('finLigne').value = D.fin;
    construireBoutons(D.boutons.map(b => ({ code: b.code, nom: b.nom || b.code })));
    const nouvDroite = D.colonnes.map((c, i) => c.droite ? i : -1).filter(i => i >= 0);   // axe de droite, vu tout de suite dans l'aperçu
    if (droiteIdx.join() !== nouvDroite.join()) { droiteIdx = nouvDroite; demanderTrace(); }
    sauver();
  }
  function assurerColonnes() {
    const noms = $('titres').value.split(';').map(s => s.trim()), n = Math.max(nbCol, D.colonnes.length);
    while (D.colonnes.length < n) {
      const i = D.colonnes.length, t = noms[i] || '', m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(t);
      D.colonnes.push({ nom: (m ? m[1] : t) || 'Mesure ' + (i + 1), unite: m ? m[2] : '', masquee: false });
    }
  }
  const essaiReel = () => { const ok = essais.filter(e => e.lignes.length && !/^(Démonstration|Exemple)/.test(e.nom || '')); return ok.length ? ok[ok.length - 1] : null; };

  // mesures d'exemple : colonnes visibles seulement, au plus 60 points, 4 chiffres significatifs, période d'échantillonnage moyenne
  function calculerExemple() {
    const e = essaiReel(); if (!e || e.lignes.length < 5) return false;
    const vis = D.colonnes.map((c, i) => c.masquee ? -1 : i).filter(i => i >= 0), L = e.lignes;
    const pas = Math.max(1, Math.ceil(L.length / 60)), choix = [];
    for (let i = 0; i < L.length; i += pas) choix.push(L[i]);
    if (choix[choix.length - 1] !== L[L.length - 1]) choix.push(L[L.length - 1]);
    const lignes = choix.map(l => (vis.length ? vis : l.v.map((_, i) => i)).map(i => l.v[i])).filter(r => r.every(x => Number.isFinite(x)));
    const dt = L.length > 1 ? (L[L.length - 1].t - L[0].t) / (L.length - 1) : 1;
    if (lignes.length < 2) return false;
    D.exemple = { dt: Number((dt > 0 ? dt : 1).toPrecision(3)), lignes: lignes.map(r => r.map(x => Number(x.toPrecision(4)))) };
    return true;
  }

  // ---------- commandes repérées dans un programme collé ----------
  function repererCommandes(prog) {
    const trouve = new Map();
    for (const m of prog.matchAll(/(?:==\s*|case\s+)'([ -~])'/g)) if (m[1] !== '\\' && !trouve.has(m[1])) trouve.set(m[1], m[1]);
    for (const m of prog.matchAll(/(?:==\s*|\.equals\(\s*|\.startsWith\(\s*)"([ -~]{1,16})"/g)) if (!trouve.has(m[1])) trouve.set(m[1], m[1]);
    return [...trouve.keys()];
  }

  const litLaSerie = prog => /Serial\s*\.\s*(read|available|parseInt|parseFloat|readString|readStringUntil|readBytes|readBytesUntil|peek|find|findUntil)\s*\(/.test(prog);

  // ---------- liens, QR, impression ----------
  const base = () => location.origin + location.pathname;
  const versL = () => FicheLien.valider(FicheLien.compacter(D, true));
  async function liens() {
    if (D.joindre) calculerExemple(); else D.exemple = null;
    const L = versL(), el = await FicheLien.lienEleve(L, base());
    let copie = base() + '#c=' + await FicheLien.ecrire(L, true), copieAllegee = false;
    if (copie.length > FicheLien.LIMITE_LIEN - 200) { copie = base() + '#c=' + await FicheLien.ecrire({ ...L, programme: '' }, true); copieAllegee = true; }
    return { L, el, copie, copieAllegee };
  }
  function chargerQR() {
    return new Promise((ok, ko) => {
      if (window.qrcode) return ok();
      const s = document.createElement('script'); s.src = 'vendor/qrcode-generator-1.4.4.js'; s.onload = () => ok(); s.onerror = () => ko(new Error('qr')); document.head.appendChild(s);
    });
  }
  const svgQR = lien => { const q = window.qrcode(0, 'L'); q.addData(lien); q.make(); return q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }); };
  async function copierTexte(t, ok) {
    try { await navigator.clipboard.writeText(t); toast(ok); } catch {
      const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select();
      try { document.execCommand('copy'); toast(ok); } catch { toast('La copie n’a pas marché : sélectionnez le lien et copiez-le à la main.'); }
      a.remove();
    }
  }
  const CSS_IMP = '@page{size:A4 portrait;margin:14mm}body{font-family:system-ui,Arial,sans-serif;color:#1c2430;margin:0}h1{font-size:26px;margin:0 0 4px}h2{font-size:16px;margin:18px 0 6px}.sous{color:#5b6675;font-size:15px}' +
    '.niv{display:inline-block;background:#e8f1f8;color:#1d5c8c;border-radius:999px;padding:2px 10px;font-weight:700;font-size:13px;margin-bottom:6px}.qr{width:100mm;height:100mm;display:block;margin:10px auto}' +
    '.lien{font:12px ui-monospace,Consolas,monospace;word-break:break-all;border:1px solid #bbb;padding:6px 8px;border-radius:6px}ol{font-size:17px;line-height:1.55;padding-left:22px}li{margin-bottom:4px}' +
    'table{border-collapse:collapse;font-size:14px}td,th{border:1px solid #999;padding:4px 10px;text-align:left}pre{font:11px/1.35 ui-monospace,Consolas,monospace;white-space:pre-wrap;border:1px solid #ccc;padding:8px;border-radius:6px}.note{font-size:14px;white-space:pre-wrap}.pied{margin-top:16px;font-size:12px;color:#5b6675}';
  function imprimer(titre, corps) {
    const f = document.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    f.srcdoc = '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>' + esc(titre) + '</title><style>' + CSS_IMP + '</style></head><body>' + corps + '</body></html>';
    f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch { toast('L’impression n’a pas démarré : essayez Ctrl + P sur la page.'); } setTimeout(() => f.remove(), 120000); };
    document.body.appendChild(f);
  }
  async function feuilleSalle(r) {
    let qr = '';
    if (r.el.qr) { try { await chargerQR(); qr = '<div class="qr">' + svgQR(r.el.lien).replace('<svg ', '<svg style="width:100%;height:100%" ') + '</div>'; } catch { /* sans QR : le lien reste imprimé */ } }
    const cols = r.el.L.colonnes.filter(c => !c.masquee).map(lab);
    imprimer(r.L.titre,
      (r.L.niveau ? '<div class="niv">' + esc(r.L.niveau) + '</div>' : '') + '<h1>' + esc(r.L.titre) + '</h1>' + (r.L.sousTitre ? '<div class="sous">' + esc(r.L.sousTitre) + '</div>' : '') +
      qr + '<ol><li>Sur un <strong>ordinateur</strong>, ouvrez le lien (ou flashez le QR code) avec <strong>Google Chrome</strong> ou <strong>Microsoft Edge</strong>.</li>' +
      '<li>Branchez la carte Arduino avec le câble USB.</li><li>Cliquez sur « Brancher la carte », choisissez la carte, puis « Connexion ».</li>' +
      (r.el.L.exemple ? '<li>Pas de carte ? Cliquez sur « Pas de carte ? Mesures d’exemple ».</li>' : '') + '</ol>' +
      (cols.length ? '<div class="sous">Grandeurs mesurées : ' + esc(cols.join(', ')) + '</div>' : '') + '<h2>Adresse</h2><div class="lien">' + esc(r.el.lien) + '</div>' +
      (r.el.qr ? '' : '<div class="pied">Cette adresse est trop longue pour un QR code lisible : recopiez-la, ou envoyez-la aux élèves.</div>') +
      '<div class="pied">Paillasse virtuelle · les mesures restent dans le navigateur de l’élève, rien n’est envoyé sur internet.</div>');
  }
  function feuilleProf(r) {
    const L = r.L, bt = L.boutons.length ? '<table><tr><th>Bouton</th><th>Commande envoyée</th></tr>' + L.boutons.map(b => '<tr><td>' + esc(b.nom) + '</td><td><code>' + esc(b.code) + '</code></td></tr>').join('') + '</table>' : '<div class="note">Aucun bouton : la carte envoie ses mesures toute seule.</div>';
    const ct = '<table><tr><th>n°</th><th>Grandeur</th><th>Unité</th><th>Montrée aux élèves</th></tr>' + L.colonnes.map((c, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(c.nom) + '</td><td>' + esc(c.unite) + '</td><td>' + (c.masquee ? 'non' : 'oui') + '</td></tr>').join('') + '</table>';
    const part = { pret: 'Rien : la courbe est prête, les élèves lisent et interprètent.', axes: 'Les élèves choisissent la grandeur en abscisse.', etalonnage: 'Les élèves étalonnent : ils notent des couples de valeurs et modélisent par une droite.' }[L.part];
    imprimer('Fiche professeur : ' + L.titre,
      '<h1>Fiche professeur : ' + esc(L.titre) + '</h1><div class="sous">' + esc(L.sousTitre) + (L.niveau ? ' · ' + esc(L.niveau) : '') + '</div>' +
      '<h2>Lien des élèves</h2><div class="lien">' + esc(r.el.lien) + '</div><h2>Ce que mesure la carte</h2>' + ct + '<div class="sous">Vitesse du port série : ' + L.vitesse + ' bauds.</div>' +
      '<h2>Boutons</h2>' + bt + '<h2>Ce qui est laissé aux élèves</h2><div class="note">' + esc(part) + '</div>' +
      (L.matos ? '<h2>Matériel</h2><div class="note">' + esc(L.matos) + '</div>' : '') + (L.cablage ? '<h2>Câblage</h2><div class="note">' + esc(L.cablage) + '</div>' : '') +
      (L.vigilance ? '<h2>Points de vigilance</h2><div class="note">' + esc(L.vigilance) + '</div>' : '') + (L.programme ? '<h2>Programme Arduino</h2><pre>' + esc(L.programme) + '</pre>' : '') +
      '<div class="pied">Paillasse virtuelle · fiche préparée avec « J’ai mon montage ».</div>');
  }

  // ---------- interface ----------
  const st = document.createElement('style');
  st.textContent = `
  #assistant { border: 3px solid var(--bleu); background: #f2f8fe; box-shadow: 0 4px 14px rgba(28,100,170,.18); margin-bottom: 14px; }
  #assistant::before { content: 'ESPACE DU PROFESSEUR : vous préparez votre page ici'; display: block; margin: -3px -3px 10px; padding: 7px 14px; background: var(--bleu); color: #fff; font-size: .78rem; font-weight: 800; letter-spacing: .05em; border-radius: 8px 8px 0 0; }
  #assistant #asPied { position: sticky; bottom: 0; z-index: 6; background: #f2f8fe; padding: 10px 0; border-top: 2px solid #c8d9ea; }
  #assistant #asPied button.plein, #assistant #asSuite { font-size: 1.05rem; padding: 10px 22px; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
  #asEleve { display: flex; flex-direction: column; gap: 12px; border: 3px dashed #7b8da3; border-radius: 14px; padding: 0 12px 12px; background: #fff; }
  #asEleveTete { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; justify-content: space-between; margin: 0 -12px; padding: 10px 14px; background: #3d4f66; color: #fff; border-radius: 10px 10px 0 0; }
  #asEleveTete span { font-weight: 800; letter-spacing: .03em; }
  #asEleveTete button, #asAideCode .repli { background: #fff; color: #1c2430; border: 0; border-radius: 8px; padding: 6px 12px; font-weight: 700; cursor: pointer; font-size: .85rem; }
  #asAideCode .repli { margin-left: auto; flex: none; }
  #asEleve.replie > :not(#asEleveTete) { display: none; }
  #asEleve.replie { padding-bottom: 0; } #asEleve.replie #asEleveTete { border-radius: 10px; margin-bottom: 0; }
  #asAideCode.replie > :not(.bandeauCode), #asAideBoutons.replie > :not(.bandeauCode) { display: none; } #asAideCode.replie, #asAideBoutons.replie { padding-bottom: 0; } #asAideCode.replie .bandeauCode, #asAideBoutons.replie .bandeauCode { margin-bottom: 0; border-radius: 6px; }
  #asAideBoutons .repli { margin-left: auto; flex: none; background: #fff; color: #1c2430; border: 0; border-radius: 8px; padding: 6px 12px; font-weight: 700; cursor: pointer; font-size: .85rem; }
  #asCorps .boutonEx { display: inline-block; background: #1f5f99; color: #fff; border-radius: 8px; padding: 8px 14px; font-weight: 700; box-shadow: 0 2px 0 #123d63; }
  #asCorps .remplir { margin: 6px 0; padding: 6px 10px; background: #eef6ee; border-left: 4px solid #1b7a3a; border-radius: 6px; font-size: .9rem; }
  @media (max-width: 640px) { #asCorps .bandeauCode { flex-wrap: wrap; } #asCorps .bandeauCode > div { flex: 1 1 200px; min-width: 0; } #asAideCode .repli, #asAideBoutons .repli { margin-left: 0; } }
  #asCorps .aideCodeP .rangBtn { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
  #asCorps .aideCodeP .rangBtn button.on { background: #1e5b8a; color: #fff; border-color: #1e5b8a; }
  #assistant h2 { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: baseline; justify-content: space-between; margin-bottom: 6px; }
  #asEtapes { display: flex; gap: 6px; flex-wrap: wrap; margin: 0 0 12px; padding: 0; list-style: none; }
  #asEtapes li { font-size: .8rem; font-weight: 650; color: var(--doux); border: 1px solid var(--bord); border-radius: 999px; padding: 3px 11px; background: #fff; }
  #asEtapes li.en { background: var(--bleu); color: #fff; border-color: var(--bleu); }
  #asEtapes li.fait { color: var(--vert); border-color: #b7dcc0; }
  #asCorps label { display: block; font-weight: 650; margin: 10px 0 3px; font-size: .92rem; }
  #asCorps input[type=text], #asCorps select, #asCorps textarea { width: 100%; max-width: 560px; padding: 8px 10px; border: 1px solid #b9c3cf; border-radius: 8px; font: inherit; background: #fff; }
  #asCorps textarea { min-height: 90px; font-family: ui-monospace, Consolas, monospace; font-size: .85rem; }
  #asCorps .rang { display: grid; grid-template-columns: minmax(0, 1fr) 110px auto; gap: 8px; align-items: center; max-width: 640px; margin: 5px 0; }
  #asCorps .rang.b { grid-template-columns: 90px minmax(0, 1fr) auto; }
  #asCorps .rang.c { grid-template-columns: minmax(0, 1fr) 100px auto auto; max-width: 760px; padding: 6px 8px; border: 1px solid #d5dde8; border-radius: 8px; background: #fff; }
  #asCorps .rang.c .axeLigne { display: flex; gap: 6px; align-items: center; margin: 0; font-weight: 500; font-size: .85rem; white-space: nowrap; }
  #asCorps .rang.c .abscisse { color: #5b6675; font-style: italic; }
  @media (max-width: 640px) { #asCorps .rang.c { grid-template-columns: minmax(0, 1fr) 90px; } #asCorps .rang.c .axeLigne { grid-column: 1 / -1; } }
  #asCorps .rang input[type=text] { max-width: none; }
  #asCorps .rang .cache { font-weight: 500; font-size: .85rem; display: flex; gap: 5px; align-items: center; margin: 0; white-space: nowrap; }
  #asCorps .choix { display: flex; gap: 10px; align-items: flex-start; margin: 8px 0; max-width: 640px; font-weight: 500; }
  #asCorps .choix input { margin-top: 4px; }
  #asCorps .aideCodeP { margin-top: 16px; border: 3px solid #d9730d; border-radius: 10px; padding: 0 14px 10px; background: #fffaf2; }
  #asCorps .bandeauCode { display: flex; gap: 12px; align-items: center; margin: 0 -14px 12px; padding: 10px 14px; background: #d9730d; color: #fff; border-radius: 6px 6px 0 0; font-size: 1.02rem; }
  #asCorps .bandeauCode code { background: rgba(255,255,255,.22); color: #fff; padding: 0 4px; border-radius: 4px; }
  #asCorps .bandeauCode .pict { flex: none; width: 34px; height: 34px; border-radius: 50%; background: #fff; color: #d9730d; font-weight: 900; font-size: 1.5rem; display: grid; place-items: center; }
  #asCorps .bien { margin: 14px 0 4px; font-weight: 700; color: #1b7a3a; }
  #asCorps .exCode { margin: 10px 0 14px; padding: 8px 10px; background: #fff; border: 1px solid #d5dde8; border-radius: 8px; }
  #asCorps .exCode.mal { border-color: #c0392b; background: #fff5f4; } #asCorps .exCode.mal > strong { color: #c0392b; }
  #asCorps .flux { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 6px 0; }
  #asCorps .flux > pre { flex: 1 1 250px; margin: 0; } #asCorps .flux .fleche { font-size: 1.6rem; color: #667; flex: none; }
  #asCorps .flux .envoi, #asCorps .flux .rien, #asCorps .flux .trace { flex: 0 1 auto; display: flex; flex-direction: column; gap: 2px; } #asCorps .flux .envoi code { background: #eef2f7; padding: 1px 6px; border-radius: 4px; font-size: .82rem; }
  #asCorps .defs { flex: 1 1 260px; } #asCorps .defs dl { margin: 4px 0 0; font-size: .92rem; } #asCorps .defs dt { margin-top: 5px; } #asCorps .defs dd { margin: 0 0 0 14px; color: #334; }
  #asCorps .etq { font-size: .75rem; font-weight: 700; text-transform: uppercase; letter-spacing: .03em; color: #667; }
  #asCorps .miniG { width: 230px; max-width: 100%; height: auto; }
  #asCorps .cartedit { background: #fff8e6; border-left: 4px solid #e0a000; padding: 4px 8px; font-size: .85rem; } #asCorps .pasdecourbe { border: 1px dashed #c0392b; color: #c0392b; font-weight: 700; text-align: center; padding: 14px 6px; border-radius: 6px; margin-top: 4px; }
  #asCorps .exCode pre, #asCorps .indiceCode pre { font: 13px/1.4 ui-monospace, Consolas, monospace; background: #f3f6fa; border: 1px solid #d5dde8; border-radius: 6px; padding: 8px 10px; margin: 4px 0; white-space: pre-wrap; overflow-wrap: anywhere; }
  #asCorps .indiceCode { margin-top: 12px; border-left: 4px solid #e0a000; background: #fff8e6; padding: 8px 12px; border-radius: 6px; }
  #asCorps .ok { color: var(--vert); font-weight: 650; } #asCorps .att { color: #9a5b00; font-weight: 650; }
  #asPied { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; align-items: center; }
  #asLien { width: 100%; max-width: 760px; font: .82rem ui-monospace, Consolas, monospace; padding: 8px; border: 1px solid #b9c3cf; border-radius: 8px; }
  #asQR { width: 230px; height: 230px; border: 1px solid var(--bord); border-radius: 8px; overflow: hidden; background: #fff; }
  #asActions { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
  #asPropo { display: flex; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
  #asPropo button { padding: 4px 11px; font-size: .88rem; }
  #asEleveTete small { opacity: .85; font-size: .8rem; }`;
  document.head.appendChild(st);

  const sec = document.createElement('section');
  sec.className = 'carte'; sec.id = 'assistant'; sec.setAttribute('aria-label', 'Assistant : créer votre expérience');
  sec.innerHTML = '<h2><span>Créer votre expérience : « J’ai mon montage »</span><button class="discret" id="asReset" title="Efface le brouillon et recommence">Recommencer</button></h2><ol id="asEtapes"></ol><div id="asCorps"></div><div id="asPied"><button id="asRetour">← Retour</button><button class="plein" id="asSuite">Suivant →</button></div>';
  const main = document.querySelector('main');
  main.insertBefore(sec, main.firstChild);
  // tout ce qui suit l'assistant est la page de l'élève : encadrée, avec un bandeau et un bouton pour la replier
  const eleve = document.createElement('div'); eleve.id = 'asEleve';
  const tete = document.createElement('div'); tete.id = 'asEleveTete';
  const teteTxt = document.createElement('span'); teteTxt.textContent = 'APERÇU : la page telle que vos élèves la verront';
  const teteNote = document.createElement('small'); teteNote.textContent = 'Les colonnes que vous cachez y apparaissent encore ici, pas chez eux.';
  const teteBtn = document.createElement('button'); teteBtn.type = 'button'; teteBtn.textContent = 'Replier l’aperçu'; teteBtn.setAttribute('aria-expanded', 'true');
  teteBtn.onclick = () => { const r = eleve.classList.toggle('replie'); teteBtn.textContent = r ? 'Déplier l’aperçu' : 'Replier l’aperçu'; teteBtn.setAttribute('aria-expanded', r ? 'false' : 'true'); if (!r) demanderTrace(); };
  const gauche = document.createElement('div'); gauche.style.cssText = 'display:flex;flex-direction:column;gap:2px'; gauche.append(teteTxt, teteNote);
  tete.append(gauche, teteBtn); eleve.append(tete);
  while (sec.nextSibling) eleve.append(sec.nextSibling);
  main.append(eleve);

  let etape = GUIDE ? 2 : depart === 'copie' ? 1 : 0, dernierNb = -1, resultat = null;
  const corps = $('asCorps');
  const el = (tag, props, ...enfants) => { const e = document.createElement(tag); Object.assign(e, props || {}); for (const c of enfants) e.append(c); return e; };
  const champ = (libelle, valeur, max, quand, ph) => {
    const id = 'as' + Math.random().toString(36).slice(2, 7), i = el('input', { type: 'text', id, maxLength: max, value: valeur || '', placeholder: ph || '' });
    i.oninput = () => { quand(i.value); appliquer(); };
    const l = el('label', { htmlFor: id, textContent: libelle }); return [l, i];
  };

  function rendre() {
    corps.innerHTML = '';
    const vues = GUIDE ? [2, 5] : [0, 1, 2, 3, 4, 5];   // Guidez-moi : la fiche est déjà remplie
    $('asEtapes').innerHTML = vues.map((i, k) => `<li class="${i === etape ? 'en' : i < etape ? 'fait' : ''}"${i === etape ? ' aria-current="step"' : ''}>${k + 1} · ${esc(GUIDE && i === 2 ? 'Votre page' : ETAPES[i])}</li>`).join('');
    $('asRetour').hidden = etape === 0; $('asSuite').hidden = etape === ETAPES.length - 1;
    [etape1, etape2, etape3, etape4, etape5, etape6][etape]();
    majStatut();
  }

  function etape1() {
    corps.append(el('p', { innerHTML: 'Votre carte envoie ses mesures par le câble USB (<code>Serial.println</code>). <strong>Rien à installer</strong> ; il faut seulement que chaque ligne envoyée soit <strong>un nombre</strong> (ou plusieurs, séparés par « ; »), sans texte autour : voir l’encadré « Que doit envoyer mon programme ? » plus bas. Branchez-la avec « Brancher la carte » (plus bas), sur Chrome ou Edge, sur un ordinateur : quand les mesures arrivent, passez à la suite.' }));
    const s = el('p', { id: 'asStatut' }); corps.append(s);
    const v = el('select', { id: 'asVit' }); [9600, 19200, 38400, 57600, 115200].forEach(x => v.add(new Option(String(x), String(x)))); v.value = String(D.vitesse);
    v.onchange = () => { D.vitesse = Number(v.value); appliquer(); };
    corps.append(el('label', { htmlFor: 'asVit', textContent: 'Vitesse du port série (celle de Serial.begin dans votre programme)' }), v);
    corps.append(el('p', { className: 'petit', textContent: 'Pas de carte sous la main ? Vous pouvez continuer et nommer vos colonnes à la main : vous ne pourrez pas joindre de mesures d’exemple.' }));
    if (window.PromptIA) corps.append(window.PromptIA.bloc({ titre: 'Pas de programme ? Faites-le écrire par une IA', programme: () => D.programme }));
    corps.append(el('div', { id: 'asIndice' }), aideCode());
    indiceCle = ''; majIndice();
  }

  // ---------- « Que doit envoyer mon programme ? » ----------
  // chaque exemple : le code, ce que la carte envoie (lignes), et ce que la page en fait (schéma)
  const COUL = ['#1f5f99', '#d9730d'];
  const EXEMPLES_CODE = [
    { titre: '1. Une grandeur, avec son nom', code: 'Serial.print("Tension:");\nSerial.println(tension);', envoie: ['Tension:1.19', 'Tension:1.21', 'Tension:1.20', '…'], series: [{ nom: 'Tension', y: [.4, .5, .45, .6, .55, .7, .65, .8] }], x: 'temps de réception', note: 'Le nom écrit avant « : » (sans espace) devient le nom de la colonne.' },
    { titre: '2. Deux grandeurs, avec leur nom', code: 'Serial.print("Tension:");\nSerial.print(tension);\nSerial.print(",");\nSerial.print("Courant:");\nSerial.println(courant);', envoie: ['Tension:1.19,Courant:0.42', 'Tension:1.21,Courant:0.44', '…'], series: [{ nom: 'Tension', y: [.35, .45, .4, .55, .5, .65, .6, .72] }, { nom: 'Courant', y: [.8, .7, .75, .55, .6, .4, .45, .3] }], x: 'temps de réception', note: 'Une seule ligne par mesure : <code>print()</code> pour tout, <code>println()</code> seulement pour le tout dernier.' },
    { titre: '3. Le temps et deux grandeurs (deux courbes en fonction du temps)', code: '// dans setup(), une seule fois :\nSerial.println("t (s);Tension (V);Courant (mA)");\n// dans loop() :\nSerial.print(millis() / 1000.0);\nSerial.print(";");\nSerial.print(tension);\nSerial.print(";");\nSerial.println(courant);', envoie: ['t (s);Tension (V);Courant (mA)', '0.0;1.19;42', '1.0;1.21;44', '…'], series: [{ nom: 'Tension (V)', y: [.35, .45, .4, .55, .5, .65, .6, .72] }, { nom: 'Courant (mA)', y: [.8, .7, .75, .55, .6, .4, .45, .3] }], x: 't (s)', note: 'Trois colonnes : le temps, puis vos deux grandeurs. Un « ; » entre deux nombres, <code>println()</code> seulement après le dernier.' }
  ];
  const PROG_VARIABLES = '// 1. Les variables : des « boîtes » qui contiennent les mesures\nfloat tension;   // la tension mesurée, en volts\nfloat courant;   // une 2e grandeur (à adapter à votre capteur)\n\nvoid setup() {\n  Serial.begin(9600);  // vitesse de la page\n  // (modèle 3 : titres ici)\n}\n\nvoid loop() {\n  // 2. Lire et convertir les mesures\n  tension = analogRead(A0) * 5.0 / 1023;  // en volts\n  courant = analogRead(A1) * 5.0 / 1023;  // à adapter\n\n  // 3. Envoyer : collez ici un modèle\n\n  delay(1000);  // 1 mesure par seconde\n}';
  function miniGraphe(o) {
    const W = 230, H = 130, g = 34, d = 12, pas = (W - g - 10) / 7;
    const ligne = (sr, k) => '<polyline fill="none" stroke="' + COUL[k] + '" stroke-width="2.5" points="' + sr.y.map((v, i) => (g + i * pas).toFixed(1) + ',' + (H - 30 - v * (H - 50)).toFixed(1)).join(' ') + '"/>';
    const leg = o.series.map((sr, k) => '<rect x="' + (g + 4 + k * 100) + '" y="4" width="14" height="4" fill="' + COUL[k] + '"/><text x="' + (g + 22 + k * 100) + '" y="10" font-size="11" fill="#1c2430">' + esc(sr.nom) + '</text>').join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Courbe tracée par la page : ' + esc(o.series.map(sr => sr.nom).join(', ')) + '" class="miniG"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff" stroke="#c9d3df" rx="6"/>' +
      '<line x1="' + g + '" y1="' + (d + 8) + '" x2="' + g + '" y2="' + (H - 24) + '" stroke="#667" /><line x1="' + g + '" y1="' + (H - 24) + '" x2="' + (W - 8) + '" y2="' + (H - 24) + '" stroke="#667"/>' + leg + o.series.map(ligne).join('') +
      '<text x="' + (W / 2 + 14) + '" y="' + (H - 6) + '" font-size="10.5" fill="#445" text-anchor="middle">' + esc(o.x) + '</text></svg>';
  }
  function aideCode() {
    const d = el('section', { id: 'asAideCode', className: 'aideCodeP' });
    d.append(el('div', { className: 'bandeauCode', innerHTML: '<span class="pict">!</span><div><strong>Avant de brancher : que doit envoyer votre programme ?</strong><br>La page trace des <strong>nombres</strong>. Un programme qui écrit des mots autour du nombre (<code>Tension : 1.19 V</code>) ne donne <strong>aucune courbe</strong>.</div>' }));
    const repli = el('button', { type: 'button', className: 'repli', textContent: 'Replier ▲' });
    repli.onclick = () => { const r = d.classList.toggle('replie'); repli.textContent = r ? 'Déplier ▼' : 'Replier ▲'; };
    d.firstChild.append(repli);
    const vars = el('div', { className: 'exCode' });
    vars.append(el('strong', { textContent: 'D’abord : les variables utilisées dans les exemples' }));
    vars.append(el('div', { className: 'flux', innerHTML: '<pre>' + esc(PROG_VARIABLES) + '</pre><div class="defs"><span class="etq">Ce que veulent dire les noms</span><dl><dt><code>tension</code></dt><dd>la mesure lue sur la broche A0, convertie en volts (0 à 5 V)</dd><dt><code>courant</code></dt><dd>une deuxième mesure, si vous en avez une (sinon ignorez-la)</dd><dt><code>millis() / 1000.0</code></dt><dd>seulement pour le modèle 3, à écrire dans <code>loop()</code> (pas dans <code>setup()</code>) : le temps écoulé depuis le démarrage de la carte, en secondes</dd><dt><code>analogRead(A0)</code></dt><dd>un nombre de 0 à 1023 qui correspond à 0 à 5 V</dd></dl></div>' }));
    vars.append(el('div', { className: 'petit', textContent: 'Gardez le nom de VOS variables : dans les modèles ci-dessous, remplacez « tension » et « courant » par les noms de votre programme.' }), el('button', { textContent: 'Copier ce programme de départ', onclick: () => copierTexte(PROG_VARIABLES, 'Programme copié : collez-le dans le logiciel Arduino (Ctrl + V).') }));
    d.append(vars);
    const mal = el('div', { className: 'exCode mal' });
    mal.append(el('strong', { textContent: '✗ À éviter : du texte autour du nombre' }));
    mal.append(el('div', { className: 'flux', innerHTML: '<pre>Serial.print("Tension : ");\nSerial.print(tension);\nSerial.println(" V");</pre><div class="fleche">→</div><div class="envoi"><span class="etq">La carte envoie</span><code>Tension : 1.19 V</code><code>Tension : 1.21 V</code></div><div class="fleche">→</div><div class="rien"><span class="etq">La page affiche</span><div class="cartedit"><b>La carte dit :</b> Tension : 1.19 V</div><div class="pasdecourbe">Pas de courbe</div></div>' }));
    d.append(mal);
    d.append(el('div', { className: 'bien', textContent: '✓ À faire : un des trois modèles ci-dessous (cliquez sur « Copier »)' }));
    for (const o of EXEMPLES_CODE) {
      const bloc = el('div', { className: 'exCode' });
      bloc.append(el('strong', { textContent: o.titre }));
      bloc.append(el('div', { className: 'flux', innerHTML: '<pre>' + esc(o.code) + '</pre><div class="fleche">→</div><div class="envoi"><span class="etq">La carte envoie</span>' + o.envoie.map(l => '<code>' + esc(l) + '</code>').join('') + '</div><div class="fleche">→</div><div class="trace"><span class="etq">La page trace</span>' + miniGraphe(o) + '</div>' }));
      bloc.append(el('div', { className: 'petit', innerHTML: o.note }), el('button', { textContent: 'Copier ce code', onclick: () => copierTexte(o.code, 'Code copié : collez-le dans votre programme (Ctrl + V).') }));
      d.append(bloc);
    }
    d.append(el('div', { className: 'indiceCode', innerHTML: '<strong>Erreur fréquente : mélanger deux modèles.</strong> Choisissez <strong>un seul</strong> modèle. Avec une ligne de titres (modèle 3), n’écrivez plus « Tension: » dans <code>loop()</code> : <code>Serial.print(tension);</code> suffit. Gardez le même séparateur (« ; » ou « , ») partout, et autant de titres que de nombres par ligne. La page pardonne beaucoup, mais pas tout : vérifiez que la courbe apparaît.' }));
    d.append(el('div', { className: 'indiceCode', innerHTML: '<strong>Piège classique : la division entière.</strong> Avec <code>int mesure = analogRead(A0);</code>, l’écriture <code>5 * mesure / 1023</code> donne un nombre <strong>entier</strong> (1 V au lieu de 1,20 V, 0 V au lieu de 0,6 V). Écrivez <code>5.0 * mesure / 1023</code> (avec « .0 ») ou déclarez la variable en <code>float</code> : <code>float tension = 5.0 * analogRead(A0) / 1023;</code>. Un signe que ça arrive : la tension affichée ne prend que des valeurs entières (0, 1, 2…).' }));
    d.append(el('p', { className: 'petit', innerHTML: '<strong>Chiffres après la virgule :</strong> <code>Serial.println(tension, 3);</code> en donne 3 (2 par défaut). <strong>Vitesse :</strong> le nombre de <code>Serial.begin(9600);</code> doit être celui choisi ci-dessus. <strong>Cadence :</strong> un <code>delay(1000);</code> en fin de <code>loop()</code> donne une mesure par seconde. <strong>Unités :</strong> pas dans la ligne envoyée, mais à l’étape 2.' }));
    return d;
  }
  // ---------- « Comment la carte lit-elle une commande ? » (étape 4) ----------
  const COMMANDES = [
    { titre: '1. Un bouton, un caractère : « z » remet à zéro', code: 'float zero = 0;   // valeur retranchée pour « remettre à zéro »\n\nvoid setup() {\n  Serial.begin(9600);   // même vitesse qu’à l’étape 1\n}\n\nvoid loop() {\n  if (Serial.available() > 0) {    // un caractère est arrivé ?\n    char c = Serial.read();        // je le lis\n    if (c == \'z\') {                // c’est « z » : remettre à zéro\n      zero = analogRead(A0) * 5.0 / 1023;\n    }\n  }\n  float tension = analogRead(A0) * 5.0 / 1023 - zero;\n  Serial.print("Tension:");\n  Serial.println(tension);\n  delay(1000);\n}',
      remplir: [{ code: 'z', nom: 'Remettre à zéro' }], note: 'Chaque clic envoie un « z » : la carte le lit une seule fois, puis le caractère est « consommé ».' },
    { titre: '2. Deux boutons : « m » marche, « a » arrêt', code: 'const int POMPE = 8;   // broche reliée à la pompe (à adapter)\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(POMPE, OUTPUT);\n}\n\nvoid loop() {\n  if (Serial.available() > 0) {\n    char c = Serial.read();\n    if (c == \'m\') { digitalWrite(POMPE, HIGH); }   // « m » : marche\n    if (c == \'a\') { digitalWrite(POMPE, LOW); }    // « a » : arrêt\n  }\n  float tension = analogRead(A0) * 5.0 / 1023;\n  Serial.print("Tension:");\n  Serial.println(tension);\n  delay(500);\n}',
      remplir: [{ code: 'm', nom: 'Marche' }, { code: 'a', nom: 'Arrêt' }], note: 'Deux <code>if</code> séparés : la carte teste « m », puis « a ». Un <code>else</code> final serait déclenché par le retour à la ligne (voir les pièges).' },
    { titre: '3. Un bouton qui envoie un nombre (seulement avec parseInt)', code: 'int pause = 1000;   // durée entre deux mesures, en ms\n\nvoid setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  if (Serial.available() > 0) {\n    int n = Serial.parseInt();   // lit le nombre envoyé (ex. 250)\n    if (n > 0) { pause = n; }    // 0 = pas de nombre reçu : on ignore\n  }\n  float tension = analogRead(A0) * 5.0 / 1023;\n  Serial.print("Tension:");\n  Serial.println(tension);\n  delay(pause);\n}',
      remplir: [{ code: '250', nom: 'Une mesure toutes les 0,25 s' }, { code: '1000', nom: 'Une mesure par seconde' }], note: '<code>parseInt()</code> attend jusqu’à 1 s s’il ne reçoit rien d’autre : la carte peut sembler figée une seconde après un clic. C’est normal. Le <code>if (n &gt; 0)</code> ignore le « 0 » que donne le retour à la ligne resté dans la file.' }
  ];
  const PIEGES_COMMANDES = [
    '<strong>L’action ne se fait qu’une fois par clic.</strong> C’est normal : un clic n’envoie la lettre qu’une fois. Pour que ça continue, choisissez « Ça continue jusqu’au clic suivant » plus haut (variable <code>mode</code>).',
    '<strong>Programme non téléversé.</strong> Coller le code dans l’assistant ne change pas la carte : il faut le téléverser depuis l’IDE Arduino (« Libérer la carte » avant, « Reprendre la carte » après).',
    '<strong>Fin de ligne.</strong> Avec « Un retour à la ligne » (réglage plus bas), la page envoie « z » <strong>puis</strong> un caractère invisible. Votre programme le lit aussi : un <code>else</code> final le prendrait pour une commande. Utilisez des <code>if</code> séparés.',
    '<strong>Vitesse.</strong> Le nombre de <code>Serial.begin(9600);</code> doit être celui de l’étape 1, des deux côtés.',
    '<strong>Majuscule ≠ minuscule.</strong> Si le programme attend <code>\'z\'</code>, la commande « Z » ne fait rien.',
    '<strong>Guillemets.</strong> <code>\'z\'</code> (simples) pour <strong>un caractère</strong> ; <code>"z"</code> (doubles) pour du texte. <code>c == "z"</code> ne compile pas.',
    '<strong><code>Serial.available()</code> oublié.</strong> Sans ce test, <code>Serial.read()</code> renvoie -1 quand rien n’est arrivé : le programme « lit » une commande à vide à chaque tour.'
  ];
  // Deux cas, les seuls dont un débutant a besoin : l'action se fait UNE fois par clic, ou elle CONTINUE jusqu'au clic suivant (variable « mode »)
  const MINI_UNE = "// à placer au début de loop(), sans toucher au reste\nif (Serial.available() > 0) {   // la page a-t-elle envoyé un caractère ?\n  char c = Serial.read();       // je le lis\n  if (c == 'z') {               // c'est « z »\n    // ← ICI : vos lignes (ce que la carte fait UNE fois)\n  }\n}";
  const MINI_CONTINU = "// 1) tout en haut du programme, avant setup() :\nchar mode = 'a';   // ce que la carte fait en ce moment ('a' = rien)\n\n// 2) au début de loop(), sans toucher au reste :\nif (Serial.available() > 0) {   // la page a-t-elle envoyé un caractère ?\n  char c = Serial.read();       // je le lis\n  if (c == 'm' || c == 'a') mode = c;   // « m » = marche, « a » = arrêt (les autres caractères sont ignorés)\n}\nif (mode == 'm') {\n  // ← ICI : vos lignes, répétées à chaque tour tant que le mode est « m »\n}";
  const MINI_CAS = {
    une: { nom: 'Une seule fois par clic', exemple: 'remettre à zéro, un coup de LED', code: MINI_UNE, lettre: 'z', liste: [{ code: 'z', nom: 'Remettre à zéro' }],
      gestes: '<li>Choisissez <strong>une lettre</strong> pour votre bouton (ici « z »).</li><li>Collez ces lignes <strong>au début de <code>loop()</code></strong> de votre programme. À la place de la ligne « ICI », écrivez <strong>vos lignes</strong>. Gardez tout le reste.</li><li>Dans la liste ci-dessus : <strong>Commande</strong> = <code>z</code>, <strong>Nom du bouton</strong> = ce que lit l’élève.</li>',
      note: 'Il faut aussi <code>Serial.begin(9600);</code> dans <code>setup()</code> : vous l’avez déjà si votre carte envoie des mesures.', bouton: 'Ajouter le bouton « z » à ma liste' },
    continu: { nom: 'Ça continue jusqu’au clic suivant', exemple: 'mesurer en boucle, faire clignoter une LED', code: MINI_CONTINU, lettre: 'm', liste: [{ code: 'm', nom: 'Marche' }, { code: 'a', nom: 'Arrêt' }],
      gestes: '<li>Choisissez <strong>deux lettres</strong> : « m » pour démarrer, « a » pour arrêter.</li><li>Ajoutez la variable <code>mode</code> <strong>tout en haut</strong> du programme, et le reste <strong>au début de <code>loop()</code></strong>. À la place de la ligne « ICI », mettez <strong>vos lignes</strong> (par exemple la mesure et le <code>Serial.println</code>). Gardez tout le reste.</li><li>Dans la liste ci-dessus : <code>m</code> « Marche » et <code>a</code> « Arrêt ».</li>',
      note: 'Pourquoi une variable ? Un clic n’envoie la lettre <strong>qu’une fois</strong>. Sans mémoire, la carte ne ferait l’action qu’une fois. Avec <code>mode</code>, elle se souvient du dernier clic. Un <code>delay()</code> dans vos lignes retarde la lecture du clic suivant d’autant.', bouton: 'Ajouter « Marche » et « Arrêt » à ma liste' }
  };
  function aideBoutons(ajouter) {
    const d = el('section', { id: 'asAideBoutons', className: 'aideCodeP' });
    d.append(el('div', { className: 'bandeauCode', innerHTML: '<span class="pict">?</span><div><strong>Un bouton : la page envoie une lettre, votre programme la lit.</strong><br>Rien ne se passe tout seul : sans ces lignes dans le programme, le bouton ne fait rien. Après l’avoir modifié, <strong>téléversez-le dans la carte</strong> (cet assistant ne touche pas à la carte).</div>' }));
    const repli = el('button', { type: 'button', className: 'repli', textContent: 'Replier ▲' });
    repli.onclick = () => { const r = d.classList.toggle('replie'); repli.textContent = r ? 'Déplier ▼' : 'Replier ▲'; };
    d.firstChild.append(repli);
    const mini = el('div', { className: 'exCode' });
    mini.append(el('strong', { textContent: 'Le minimum : que doit faire votre bouton ?' }));
    const choix = el('div', { className: 'rangBtn', style: 'margin:6px 0' });
    const zone = el('div');
    const montrer = cle => {
      const c = MINI_CAS[cle];
      [...choix.children].forEach(b => b.classList.toggle('on', b.dataset.cle === cle));
      zone.textContent = '';
      zone.append(el('ol', { style: 'margin:6px 0 6px 18px;padding:0', innerHTML: c.gestes }));
      zone.append(el('div', { className: 'flux', innerHTML: '<pre>' + esc(c.code) + '</pre>' }));
      zone.append(el('div', { className: 'petit', innerHTML: c.note }));
      zone.append(el('div', { className: 'rangBtn' },
        el('button', { textContent: 'Copier ces lignes', onclick: () => copierTexte(c.code, 'Lignes copiées : collez-les dans votre programme (Ctrl + V).') }),
        el('button', { textContent: c.bouton, onclick: () => { ajouter(c.liste); toast('Ajouté à la liste : changez les noms si besoin.'); } })));
    };
    for (const cle of ['continu', 'une']) {
      const b = el('button', { type: 'button', textContent: MINI_CAS[cle].nom + ' (' + MINI_CAS[cle].exemple + ')', onclick: () => montrer(cle) });
      b.dataset.cle = cle; choix.append(b);
    }
    mini.append(choix, zone);
    d.append(mini);
    montrer('continu');
    const plus = el('details', { className: 'exCode' });
    plus.append(el('summary', { innerHTML: '<strong>Deux boutons ? Un nombre ? Un programme complet à copier</strong>' }));
    plus.append(el('div', { className: 'flux', innerHTML: '<div class="envoi"><span class="etq">L’élève clique</span><div class="boutonEx">Remettre à zéro</div></div><div class="fleche">→</div><div class="envoi"><span class="etq">La page envoie</span><code>z</code></div><div class="fleche">→</div><div class="rien"><span class="etq">La carte lit et agit</span><code>char c = Serial.read();</code><code>if (c == \'z\') { … }</code></div>' }));
    for (const o of COMMANDES) {
      const bloc = el('div', { className: 'exCode' });
      bloc.append(el('strong', { textContent: o.titre }));
      bloc.append(el('div', { className: 'flux', innerHTML: '<pre>' + esc(o.code) + '</pre>' }));
      bloc.append(el('div', { className: 'remplir', innerHTML: 'À remplir dans l’assistant : ' + o.remplir.map(r => 'Commande <code>' + esc(r.code) + '</code> · Nom du bouton « ' + esc(r.nom) + ' »').join(' ; ') }));
      bloc.append(el('div', { className: 'petit', innerHTML: o.note }));
      bloc.append(el('div', { className: 'rangBtn' },
        el('button', { textContent: 'Copier ce code', onclick: () => copierTexte(o.code, 'Code copié : collez-le dans votre programme (Ctrl + V).') }),
        el('button', { textContent: o.remplir.length > 1 ? 'Ajouter ces boutons à ma liste' : 'Ajouter ce bouton à ma liste', onclick: () => { ajouter(o.remplir); toast(o.remplir.length > 1 ? 'Boutons ajoutés à la liste.' : 'Bouton ajouté à la liste.'); } })));
      plus.append(bloc);
    }
    d.append(plus);
    const pieges = el('details', { className: 'exCode' });
    pieges.append(el('summary', { innerHTML: '<strong>Mon bouton ne fait rien : les pièges classiques</strong>' }));
    pieges.append(el('ul', { style: 'margin:6px 0 0 18px;padding:0', innerHTML: PIEGES_COMMANDES.map(t => '<li style="margin-bottom:4px">' + t + '</li>').join('') }));
    d.append(pieges);
    d.append(el('p', { className: 'petit', innerHTML: 'Pour comprendre pas à pas, sans carte : la simulation <a href="/?sim=466" target="_blank" rel="noopener">« Arduino sans peur (4) : piloter la carte depuis l’ordinateur »</a>. « Ajouter » ne remplit que la liste plus haut : il ne modifie pas votre programme.' }));
    return d;
  }
  let indiceCle = '';
  function lignesTexteAvecNombre() {
    // lignes « La carte dit » qui contiennent un nombre autour de mots : « Tension : 1.19 V »
    let m; try { m = messages; } catch { m = []; }
    return (m || []).map(t => String(t).match(/^\s*([A-Za-zÀ-ÿ][^:=\d]*?)\s*[:=]?\s*([-+]?\d+(?:[.,]\d+)?)\s*([A-Za-zµΩ°%/² ]{0,8})\s*$/)).filter(Boolean);
  }
  function majIndice() {
    const z = document.getElementById('asIndice'); if (!z) return;
    const e = essaiReel(), n = e ? e.lignes.length : 0, trouve = lignesTexteAvecNombre();
    const cle = n ? 'ok' : trouve.length ? trouve[trouve.length - 1][0] : '';
    if (cle === indiceCle) return;
    indiceCle = cle; z.innerHTML = '';
    if (n || !trouve.length) return;
    const m = trouve[trouve.length - 1], nom = m[1].trim().replace(/\s+/g, '_'), code = 'Serial.print("' + nom + ':");\nSerial.println(votre_variable);';
    z.append(el('div', { className: 'indiceCode' },
      el('p', { innerHTML: '<strong>Votre carte envoie du texte autour du nombre</strong> (« ' + esc(m[0].trim()) + ' ») : la page ne le trace pas. Remplacez les <code>Serial.print</code> de cette ligne par :' }),
      el('pre', { textContent: code }),
      el('p', { className: 'petit', textContent: 'Remplacez votre_variable par la variable qui contient la mesure, retirez l’unité de la ligne (vous la donnerez à l’étape 2), téléversez de nouveau, puis cliquez sur « Reprendre la carte » si besoin.' }),
      el('button', { textContent: 'Copier', onclick: () => copierTexte(code, 'Code copié : collez-le dans votre programme (Ctrl + V).') })));
    
  }

  function etape2() {
    assurerColonnes();
    corps.append(...champ('Titre de l’expérience', D.titre, MAXN.titre, v => { D.titre = v; }, 'ex. : Absorbance et loi de Beer-Lambert'));
    corps.append(...champ('Sous-titre (facultatif)', D.sousTitre, MAXN.sousTitre, v => { D.sousTitre = v; }, 'ex. : Colorimètre à LED et photodiode'));
    corps.append(...champ('Niveau (facultatif)', D.niveau, MAXN.niveau, v => { D.niveau = v; }, 'ex. : Première'));
    corps.append(el('label', { textContent: 'Ce que mesure votre carte, colonne par colonne' }));
    if (!D.colonnes.length) corps.append(el('p', { className: 'att', textContent: 'Aucune mesure reçue pour l’instant : revenez à l’étape 1, ou ajoutez vos colonnes à la main.' }));
    const e = essaiReel(), der = e && e.lignes[e.lignes.length - 1];
    D.colonnes.forEach((c, i) => {
      const n = el('input', { type: 'text', maxLength: MAXN.nom, value: c.nom, ariaLabel: 'Nom de la colonne ' + (i + 1), placeholder: 'Grandeur' });
      const u = el('input', { type: 'text', maxLength: MAXN.unite, value: c.unite, ariaLabel: 'Unité de la colonne ' + (i + 1), placeholder: 'unité' });
      const k = el('input', { type: 'checkbox', checked: !c.masquee, ariaLabel: 'Montrer la colonne ' + (i + 1) + ' aux élèves' });
      n.oninput = () => { c.nom = n.value; appliquer(); }; u.oninput = () => { c.unite = u.value; appliquer(); }; k.onchange = () => { c.masquee = !k.checked; };
      const cache = el('label', { className: 'cache' }, k, 'Montrer');
      const ligne = el('div', { className: 'rang c' }, n, u, cache);
      if (D.colonnes.length > 1) {
        if ($('axeX').value === String(i)) ligne.append(el('span', { className: 'axeLigne abscisse', textContent: 'en abscisse' }));   // la grandeur de l'axe horizontal n'a pas d'axe vertical
        else {
          const ax = el('select', { ariaLabel: 'Axe vertical de « ' + (c.nom || 'colonne ' + (i + 1)) + ' »', style: 'width:auto;max-width:100%' });
          ax.add(new Option('axe de gauche', 'g')); ax.add(new Option('axe de droite', 'd')); ax.add(new Option('zone colorée (valeur 0 ou 1)', 'z'));
          const zone = /0\s*\/\s*1/.test(c.unite || ''); ax.value = zone ? 'z' : c.droite ? 'd' : 'g';
          ax.onchange = () => {
            const v = ax.value, etaitZone = /0\s*\/\s*1/.test(c.unite || '');
            c.droite = v === 'd';
            if (v === 'z') c.unite = '0/1'; else if (etaitZone) c.unite = '';   // « 0/1 » dans l'unité : la page trace une zone colorée, pas une courbe
            appliquer(); rendre();
          };
          ligne.append(el('label', { className: 'axeLigne' }, 'Tracée sur ', ax));
        }
      }
      corps.append(ligne);
      if (der && Number.isFinite(der.v[i])) corps.append(el('div', { className: 'petit', textContent: 'dernière valeur reçue : ' + der.v[i] }));
    });
    const plus = el('button', { textContent: '+ Ajouter une colonne', onclick: () => { D.colonnes.push({ nom: 'Mesure ' + (D.colonnes.length + 1), unite: '', masquee: false }); appliquer(); rendre(); } });
    if (D.colonnes.length < MAXN.colonnes) corps.append(el('div', { style: 'margin-top:10px' }, plus));
    if (D.colonnes.length > 1) corps.append(el('p', { className: 'petit', textContent: 'Deux grandeurs d’ordres de grandeur très différents (par exemple 1 V et 250) ? Mettez-en une sur l’axe de gauche et l’autre sur l’axe de droite : la page trace chacune avec sa propre échelle. Une grandeur qui ne vaut que 0 ou 1 (LED, chauffage, relais, pompe) se montre mieux en « zone colorée » : une bande de couleur apparaît quand elle vaut 1 (orange pour un chauffage, verte ou rouge pour une LED verte ou rouge d’après son nom).' }));
    corps.append(el('p', { className: 'petit', textContent: 'Décochez « Montrer » pour une colonne de service (temps brut, numéro de mesure…) que les élèves n’ont pas à voir.' }));
  }

  function etape3() {
    if (GUIDE) { assurerColonnes(); corps.append(...champ('Titre de l’expérience', D.titre, MAXN.titre, v => { D.titre = v; }, 'ex. : Mesure de la lumière')); }
    corps.append(el('p', { innerHTML: 'Regardez la page en dessous : <strong>c’est ce que verront vos élèves</strong>. Le titre, les noms des colonnes et la courbe suivent ce que vous avez écrit. Il y a une erreur ? ' + (GUIDE ? 'Corrigez le titre ci-dessus.' : 'Revenez à l’étape 2.') }));
    const k = el('input', { type: 'checkbox', id: 'asJoindre', checked: D.joindre });
    k.onchange = () => { D.joindre = k.checked; sauver(); majStatut(); };
    corps.append(el('div', { className: 'choix' }, k, el('label', { htmlFor: 'asJoindre', style: 'margin:0;font-weight:500', innerHTML: '<strong>Joindre des mesures d’exemple</strong> (plan B pour les élèves sans carte, ou dont la carte ne marche pas) : vos mesures actuelles seront rejouées sur leur page.' })));
    corps.append(el('p', { id: 'asStatut' }));
  }

  function etape4() {
    corps.append(el('p', { innerHTML: 'Votre programme attend-il des <strong>commandes</strong> envoyées depuis l’ordinateur (par exemple « z » pour faire le zéro) ? Chaque commande devient un bouton pour l’élève, avec un nom en mots de laboratoire. Sinon, passez : <strong>il n’y aura aucun bouton</strong>.' }));
    const liste = el('div', { id: 'asBoutons' }); corps.append(liste);
    const dejaLa = c => D.boutons.some(b => b.code === c.code);
    const ajouter = lot => { for (const c of lot) if (!dejaLa(c) && D.boutons.length < MAXN.boutons) D.boutons.push({ code: c.code, nom: c.nom }); appliquer(); dessiner(); maj(); };
    const dessiner = () => {
      liste.innerHTML = '';
      D.boutons.forEach((b, i) => {
        const c = el('input', { type: 'text', maxLength: MAXN.code, value: b.code, ariaLabel: 'Commande ' + (i + 1), placeholder: 'commande' });
        const n = el('input', { type: 'text', maxLength: MAXN.bouton, value: b.nom, ariaLabel: 'Nom du bouton ' + (i + 1), placeholder: 'Nom du bouton' });
        c.oninput = () => { b.code = c.value; appliquer(); }; n.oninput = () => { b.nom = n.value; appliquer(); };
        liste.append(el('div', { className: 'rang b' }, c, n, el('button', { className: 'discret', textContent: '×', ariaLabel: 'Supprimer ce bouton', onclick: () => { D.boutons.splice(i, 1); appliquer(); dessiner(); } })));
      });
      if (D.boutons.length < MAXN.boutons) liste.append(el('button', { textContent: '+ Ajouter un bouton', onclick: () => { D.boutons.push({ code: '', nom: '' }); appliquer(); dessiner(); } }));
    };
    dessiner();
    const fin = el('select', { id: 'asFin' }); [['aucune', 'Rien'], ['nl', 'Un retour à la ligne (réglage habituel)'], ['crnl', 'Deux caractères (CR + NL)']].forEach(([v, t]) => fin.add(new Option(t, v))); fin.value = D.fin;
    fin.onchange = () => { D.fin = fin.value; appliquer(); };
    corps.append(el('label', { htmlFor: 'asFin', textContent: 'Fin de la commande envoyée à la carte (comme dans le moniteur série)' }), fin);
    const ta = el('textarea', { id: 'asProg', maxLength: MAXN.programme, value: D.programme, placeholder: 'Collez ici votre programme Arduino (facultatif)' });
    const propo = el('div', { id: 'asPropo' }), alerte = el('div', { id: 'asLitRien' });
    const maj = () => {
      propo.innerHTML = ''; alerte.innerHTML = '';
      if (D.programme.trim() && !litLaSerie(D.programme)) alerte.append(el('div', { className: 'indiceCode', innerHTML: '<strong>Votre programme ne lit aucune commande</strong> (pas de <code>Serial.available()</code> ni de <code>Serial.read()</code>) : ' + (D.boutons.length ? 'les boutons ci-dessus <strong>n’auraient aucun effet</strong>.' : 'des boutons n’auraient aucun effet.') + ' Passez à l’étape suivante, ou ajoutez les lignes de l’encart ci-dessous.' }));
      const dejaCodes = new Set(D.boutons.map(b => b.code)), trouves = repererCommandes(D.programme).filter(c => !dejaCodes.has(c));
      if (trouves.length) propo.append(el('span', { className: 'petit', textContent: 'Commandes repérées dans votre programme : ' }));
      trouves.slice(0, 12).forEach(c => propo.append(el('button', { textContent: '+ « ' + c + ' »', onclick: () => { if (D.boutons.length < MAXN.boutons) { D.boutons.push({ code: c, nom: '' }); appliquer(); dessiner(); maj(); } } })));
    };
    ta.oninput = () => { D.programme = ta.value; sauver(); maj(); };
    corps.append(el('label', { htmlFor: 'asProg', textContent: 'Votre programme (facultatif : je repère les commandes, et il suivra dans la copie pour un collègue)' }), ta, propo, alerte); maj();
    if (window.PromptIA) corps.append(window.PromptIA.bloc({ titre: 'Faire ajouter des boutons à mon programme par une IA', question: 'Que doivent faire les boutons ?', exemple: 'ex. : un bouton qui démarre la pompe, un autre qui l’arrête', programme: () => D.programme }));
    corps.append(aideBoutons(ajouter));
  }

  function etape5() {
    corps.append(el('p', { textContent: 'Qu’est-ce que vos élèves doivent faire eux-mêmes sur cette page ?' }));
    const grandeurs = D.colonnes.filter(c => !c.masquee && !/^(t|temps|time)$/i.test(c.nom.trim())).length, choisirAxe = grandeurs >= 2;
    if (D.part === 'axes' && !choisirAxe) { D.part = 'pret'; sauver(); }
    const options = [['pret', 'Rien : la courbe est prête, ils lisent et interprètent.'],
      ...(choisirAxe ? [['axes', 'Choisir la grandeur placée en bas du graphique (l’abscisse) : les élèves doivent trouver laquelle.']] : []),
      ['etalonnage', 'Étalonner un capteur (il faut un appareil de référence) : noter des couples « valeur connue ; valeur lue » et modéliser par une droite.']];
    const zone = el('div', { id: 'asEtal' });
    const maj = () => {
      zone.innerHTML = ''; if (D.part !== 'etalonnage') return;
      if (!D.colonnes.length) { zone.append(el('p', { className: 'att', textContent: 'Il faut d’abord des colonnes (étape 2).' })); return; }
      const x = el('select', { id: 'asEx' }); D.colonnes.forEach((c, i) => x.add(new Option(lab(c), String(i)))); x.value = String(Math.min(D.etal.i, D.colonnes.length - 1));
      x.onchange = () => { D.etal.i = Number(x.value); sauver(); };
      zone.append(el('label', { htmlFor: 'asEx', textContent: 'Grandeur lue sur la carte (en abscisse de l’étalonnage)' }), x);
      zone.append(...champ('Grandeur que l’élève cherche à connaître (en ordonnée)', D.etal.nom, MAXN.nom, v => { D.etal.nom = v; }, 'ex. : Concentration'));
      zone.append(...champ('Son unité', D.etal.unite, MAXN.unite, v => { D.etal.unite = v; }, 'ex. : mol/L'));
      zone.append(el('p', { className: 'petit', textContent: 'À choisir seulement si les élèves disposent de valeurs connues (thermomètre, solutions de concentration connue…) et si la relation est à peu près une droite.' }));
      zone.append(el('p', { className: 'petit', textContent: 'Le tableau d’étalonnage apparaît chez l’élève sous le graphique : testez-le avec « Essayer comme un élève » à l’étape suivante.' }));
    };
    options.forEach(([v, t]) => {
      const r = el('input', { type: 'radio', name: 'asPart', id: 'asP' + v, checked: D.part === v }); r.onchange = () => { D.part = v; sauver(); maj(); };
      corps.append(el('div', { className: 'choix' }, r, el('label', { htmlFor: 'asP' + v, style: 'margin:0;font-weight:500', textContent: t })));
    });
    corps.append(zone); maj();
    if (choisirAxe) corps.append(el('p', { className: 'petit', textContent: 'Si vous choisissez « les élèves trouvent l’abscisse » : chez eux, le graphique reste vide tant qu’ils n’ont pas choisi la grandeur du bas, et une grandeur n’est jamais proposée en fonction d’elle-même. Ici, l’aperçu montre déjà un graphique pour que vous puissiez vérifier vos données ; pour voir ce que verront vos élèves, utilisez « Essayer comme un élève » à l’étape suivante.' }));
  }

  function etape6() {
    corps.append(el('p', { id: 'asStatut', textContent: 'Je prépare votre lien…' }));
    const zone = el('div', { id: 'asLiens' }); corps.append(zone);
    liens().then(async r => {
      resultat = r; zone.innerHTML = '';
      zone.append(el('label', { htmlFor: 'asLien', textContent: 'Le lien à donner à vos élèves' }));
      const champLien = el('input', { id: 'asLien', type: 'text', readOnly: true, value: r.el.lien }); champLien.onfocus = () => champLien.select(); zone.append(champLien);
      if (r.el.reduit) zone.append(el('p', { className: 'petit', textContent: 'Pour que le QR code reste lisible, j’ai gardé une partie seulement des mesures d’exemple (' + r.el.L.exemple.lignes.length + ' points).' }));
      if (r.el.qr) { try { await chargerQR(); zone.append(el('div', { id: 'asQR', innerHTML: svgQR(r.el.lien).replace('<svg ', '<svg style="width:100%;height:100%" ') })); } catch { zone.append(el('p', { className: 'att', textContent: 'Le QR code n’a pas pu être fabriqué ; le lien marche.' })); } }
      else zone.append(el('p', { className: 'petit', textContent: 'Ce lien est trop long pour un QR code lisible sur une feuille : il fonctionne très bien tel quel (message, ENT, projection).' }));
      const act = el('div', { id: 'asActions' });
      act.append(el('button', { className: 'plein', textContent: 'Copier le lien', onclick: () => copierTexte(r.el.lien, 'Lien copié : collez-le dans votre message ou votre ENT.') }));
      act.append(el('button', { textContent: 'Essayer comme un élève', onclick: () => window.open(r.el.lien, '_blank', 'noopener') }));
      act.append(el('button', { textContent: 'Imprimer la fiche pour la salle', onclick: () => feuilleSalle(r) }));
      act.append(el('button', { textContent: 'Envoyer à un collègue', onclick: () => copierTexte(r.copie, 'Lien copié : votre collègue pourra le modifier et obtenir son propre lien.') }));
      zone.append(act);
      if (r.copieAllegee) zone.append(el('p', { className: 'petit', textContent: 'Le programme collé était trop long pour tenir dans le lien envoyé à un collègue : il n’y figure pas.' }));
      zone.append(el('p', { className: 'petit', textContent: '« Envoyer à un collègue » copie un lien qui rouvre cet assistant déjà rempli (colonnes, boutons, mesures d’exemple, notes) : il peut tout changer sans toucher à votre fiche.' }));
      zone.append(el('label', { textContent: 'Pour vous et vos collègues (ne part pas dans le lien des élèves)' }));
      zone.append(...champ('Matériel', D.matos, MAXN.note, v => { D.matos = v; }, 'ex. : Carte Uno, LED + photodiode, cuve'));
      zone.append(...champ('Câblage', D.cablage, MAXN.note, v => { D.cablage = v; }, 'ex. : photodiode sur A0, LED sur la broche 9'));
      zone.append(...champ('Points de vigilance', D.vigilance, MAXN.note, v => { D.vigilance = v; }, 'ex. : faire le zéro avec la cuve d’eau'));
      zone.append(el('div', { id: 'asActions' }, el('button', { textContent: 'Imprimer la fiche professeur', onclick: async () => { resultat = await liens(); feuilleProf(resultat); } })));
      $('asStatut').textContent = ''; majStatut();
    }).catch(() => { $('asStatut').textContent = 'Le lien n’a pas pu être fabriqué. Rechargez la page et recommencez.'; });
  }

  function majStatut() {
    const s = document.getElementById('asStatut'); if (!s) return;
    const e = essaiReel(), n = e ? e.lignes.length : 0;
    if (etape === 0) { s.className = n ? 'ok' : 'att'; s.textContent = n ? '✓ ' + n + ' mesure' + (n > 1 ? 's' : '') + ' reçue' + (n > 1 ? 's' : '') + ', ' + nbCol + ' colonne' + (nbCol > 1 ? 's' : '') + '.' : 'En attente des mesures de la carte…'; }
    if (etape === 2) {
      if (!D.joindre) { s.className = 'petit'; s.textContent = 'Pas de mesures d’exemple.'; }
      else if (n >= 5) { s.className = 'ok'; s.textContent = '✓ Vos ' + n + ' mesures actuelles seront jointes comme exemple.'; }
      else if (D.exemple) { s.className = 'ok'; s.textContent = '✓ Les mesures d’exemple déjà jointes (' + D.exemple.lignes.length + ' points) sont conservées.'; }
      else { s.className = 'att'; s.textContent = 'Il faut au moins 5 mesures reçues pour joindre un exemple : branchez la carte (étape 1) ou décochez.'; }
    }
  }

  // venu de « Guidez-moi » : « Retour » depuis la 1re étape revient à l'essai, les boutons (étape 4) sont sautés
  $('asRetour').onclick = () => { if (GUIDE && etape === 2) { GUIDE.retour(); return; } etape = GUIDE ? 2 : Math.max(0, etape - 1); rendre(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  $('asSuite').onclick = () => { assurerColonnes(); etape = GUIDE ? 5 : Math.min(ETAPES.length - 1, etape + 1); rendre(); };
  $('asReset').onclick = () => { if (!confirm('Effacer cette fiche et recommencer ?')) return; try { localStorage.removeItem(CLE); } catch { /* rien */ } if (GUIDE) { GUIDE.recommencer(); return; } location.href = location.pathname + '?creer=1'; };

  // la page évolue (mesures qui arrivent) : mise à jour douce, sans toucher aux champs en cours de saisie
  setInterval(() => {
    if (nbCol !== dernierNb) { dernierNb = nbCol; const avant = D.colonnes.length; assurerColonnes(); if (D.colonnes.length !== avant) { appliquer(); if (etape === 1) rendre(); } }
    majStatut(); if (etape === 0) majIndice();
  }, 400);
  if (GUIDE) sec.querySelector('h2 span').textContent = 'Dernière partie : la page pour vos élèves';
  appliquer(); rendre();
  window.__assistant = { donnees: () => D, liens };   // pour les tests
})();
