// Carte « Étalonnage du capteur » de la page Arduino en direct (fiche avec etalonnage: { x, y, programme }).
// L'élève lit la tension sur la page et TAPE LUI-MÊME chaque couple (h ; V) : la page ne prend aucun point automatiquement
// (comme au bac, il saisit, trace et modélise). « Modéliser par une droite » = régression linéaire, comme un tableur.
// Variante « generique: true » (fiche d'un collègue, issue d'un lien) : visible d'emblée, sans programme imposé, texte neutre construit ici
// avec les seuls noms (échappés) venus du lien ; la « consigne » en HTML n'existe que dans les fiches du catalogue, jamais dans un lien.
// Chargée par arduino-direct.html ; utilise les globales de la page : fiche, titre, progActif, toast, esc, lienFiche.
/* global fiche, titre, progActif, toast, esc, lienFiche */
(function () {
  const conf = fiche.etalonnage;
  if (!conf) return;
  const X = conf.x || { nom: 'Vpression', unite: 'V' }, Y = conf.y || { nom: 'h', unite: 'cm' };
  // grandeur sans unité (pH, valeur N du CAN) : pas de parenthèses vides
  const lab = G => G.unite ? `${G.nom} (${G.unite})` : G.nom;
  const enUnites = () => [Y, X].filter(G => G.unite).map(G => `${G.nom} en ${G.unite}`).join(', ');
  const precis = (u, r2) => (u ? u + ' ; ' : '') + r2;
  const CLE = 'arduino-direct:' + titre + ':etalonnage' + (conf.generique && typeof lienFiche !== 'undefined' && lienFiche && lienFiche.empreinte ? ':' + lienFiche.empreinte : '');
  const fr = (x, n) => { const t = x.toPrecision(n); return (/e/.test(t) ? String(Number(t)) : t).replace('.', ',').replace('-', '−'); };
  const lireNb = s => { const t = String(s).trim().replace(',', '.').replace('−', '-'); return t === '' || !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) ? NaN : Number(t); };

  const st = document.createElement('style');
  st.textContent = `
  #carteEtal .etGrille { display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 14px; align-items: start; margin-top: 8px; }
  @media (max-width: 760px) { #carteEtal .etGrille { grid-template-columns: 1fr; } }
  #carteEtal table { border-collapse: collapse; width: 100%; font-size: .95rem; }
  #carteEtal th { background: #eef3f8; font-weight: 650; padding: 5px 6px; border: 1px solid var(--bord, #d8dee6); }
  #carteEtal td { border: 1px solid var(--bord, #d8dee6); padding: 0; }
  #carteEtal td.n { width: 30px; text-align: center; color: #8a94a1; font-size: .8rem; }
  #carteEtal td.x { width: 34px; text-align: center; }
  #carteEtal input { width: 100%; border: 0; padding: 6px 8px; font: inherit; text-align: right; background: transparent; }
  #carteEtal input.faux { background: #ffe3e3; }
  #carteEtal td.x button { border: 0; padding: 2px 6px; color: #8a94a1; font-weight: 700; }
  #carteEtal .etBoutons { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  #carteEtal .etBoutons button { padding: 7px 13px; }
  #etGraphe { width: 100%; height: 320px; display: block; border: 1px solid var(--bord, #d8dee6); border-radius: 8px; }
  #etEq { margin-top: 8px; font-size: 1.05rem; min-height: 1.5em; }
  #etEq strong { font-family: ui-monospace, Consolas, monospace; background: #e7f5ff; padding: 2px 8px; border-radius: 6px; }
  @media print { #carteEtal { display: none !important; } }`;
  document.head.appendChild(st);

  const carte = document.createElement('details');
  carte.className = 'carte apresGraphe'; carte.id = 'carteEtal'; carte.open = true;
  carte.innerHTML = `<summary>${esc(conf.titre || 'Étalonnage du capteur')} : ${esc(Y.nom)} = f(${esc(X.nom)})</summary>
    <div class="petit">${conf.generique ? `Pour chaque valeur connue de <strong>${esc(Y.nom)}</strong>, attendez que <strong>${esc(X.nom)}</strong> se stabilise, lisez-la (« Dernière mesure » ou graphique), puis <strong>notez vous-même</strong> les deux valeurs dans le tableau. Avec au moins deux points, cliquez sur « Modéliser par une droite ».` : conf.consigne || `Pour chaque profondeur <strong>${esc(Y.nom)}</strong> de l’embout, attendez que la tension se stabilise, lisez-la (« Dernière mesure » ou graphique), puis <strong>notez vous-même</strong> les deux valeurs dans le tableau. Virgule ou point décimal.`}</div>
    <div class="etGrille">
      <div>
        <table><thead><tr><th>n°</th><th>${esc(lab(Y))}</th><th>${esc(lab(X))}</th><th></th></tr></thead><tbody id="etCorps"></tbody></table>
        <div class="etBoutons"><button id="etAjouter">+ Ajouter une ligne</button></div>
      </div>
      <div>
        <canvas id="etGraphe" aria-label="Graphique ${esc(Y.nom)} en fonction de ${esc(X.nom)}"></canvas>
        <div id="etEq"></div>
        <div class="etBoutons">
          <button id="etModele" class="plein">Modéliser par une droite</button>
          <button id="etCopier">Copier le tableau</button>
          <button id="etImprimer">Imprimer le graphique</button>
          <button id="etEffacer" class="danger">Effacer le tableau</button>
        </div>
      </div>
    </div>`;
  const ref = document.getElementById('carteGraphe');
  ref.parentNode.insertBefore(carte, ref.nextSibling);

  let lignes = [], modele = false;
  try { const d = JSON.parse(localStorage.getItem(CLE) || 'null'); if (d && Array.isArray(d.lignes)) { lignes = d.lignes; modele = !!d.modele; } } catch (_) {}
  if (!lignes.length) lignes = [['', '']];
  const sauver = () => { try { if (lignes.some(l => l[0] !== '' || l[1] !== '')) localStorage.setItem(CLE, JSON.stringify({ lignes, modele })); else localStorage.removeItem(CLE); } catch (_) {} };
  const points = () => lignes.map(l => [lireNb(l[1]), lireNb(l[0])]).filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));

  function corps() {
    const tb = document.getElementById('etCorps');
    tb.innerHTML = lignes.map((l, i) => `<tr><td class="n">${i + 1}</td>
      <td><input inputmode="decimal" data-i="${i}" data-k="0" value="${esc(l[0])}" aria-label="${esc(Y.nom)}, ligne ${i + 1}"></td>
      <td><input inputmode="decimal" data-i="${i}" data-k="1" value="${esc(l[1])}" aria-label="${esc(X.nom)}, ligne ${i + 1}"></td>
      <td class="x"><button class="discret" data-sup="${i}" title="Supprimer cette ligne" aria-label="Supprimer la ligne ${i + 1}">×</button></td></tr>`).join('');
    tb.querySelectorAll('input').forEach(inp => {
      marquer(inp);
      inp.oninput = () => { lignes[inp.dataset.i][inp.dataset.k] = inp.value; marquer(inp); sauver(); tracer(); };
      inp.onkeydown = e => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const i = +inp.dataset.i, k = +inp.dataset.k;
        if (k === 0) { tb.querySelector(`input[data-i="${i}"][data-k="1"]`).focus(); return; }
        if (i === lignes.length - 1) { lignes.push(['', '']); corps(); }
        tb.querySelector(`input[data-i="${i + 1}"][data-k="0"]`).focus();
      };
    });
    tb.querySelectorAll('[data-sup]').forEach(b => { b.onclick = () => { lignes.splice(+b.dataset.sup, 1); if (!lignes.length) lignes.push(['', '']); corps(); sauver(); tracer(); }; });
  }
  const marquer = inp => inp.classList.toggle('faux', inp.value.trim() !== '' && !Number.isFinite(lireNb(inp.value)));

  function regression(P) {
    const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
    let sxx = 0, sxy = 0, syy = 0; for (const [x, y] of P) { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; }
    if (sxx === 0) return null;
    const a = sxy / sxx, b = my - a * mx;
    return { a, b, r2: syy === 0 ? 1 : sxy * sxy / (sxx * syy) };
  }
  function graduer(min, max) {
    if (min === max) { min -= 1; max += 1; }
    const brut = (max - min) / 6, p = Math.pow(10, Math.floor(Math.log10(brut))), pas = [1, 2, 5, 10].map(k => k * p).find(s => s >= brut);
    const debut = Math.floor(min / pas) * pas, fin = Math.ceil(max / pas) * pas, g = [];
    for (let x = debut; x <= fin + pas / 2; x += pas) g.push(Number(x.toPrecision(12)));
    return { min: debut, max: fin, g, pas };
  }
  const ecr = (x, pas) => x.toFixed(Math.max(0, -Math.floor(Math.log10(pas)))).replace('.', ',').replace('-', '−');

  function dessiner(c, larg, haut, dpr) {
    c.width = larg * dpr; c.height = haut * dpr;
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, larg, haut);
    const P = points(), m = modele && P.length >= 2 ? regression(P) : null;
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    const vide = conf.axesVides || (conf.generique ? { x: 5, y: 10 } : { x: 2, y: 30 });   // axes du graphique tant que le tableau est vide
    const gx = graduer(Math.min(0, ...xs), xs.length ? Math.max(...xs) : vide.x), gy = graduer(Math.min(0, ...ys), ys.length ? Math.max(...ys) : vide.y);
    const g = 58, d = 16, h0 = 14, bas = 46, W = larg - g - d, H = haut - h0 - bas;
    const px = x => g + (x - gx.min) / (gx.max - gx.min) * W, py = y => h0 + H - (y - gy.min) / (gy.max - gy.min) * H;
    ctx.font = '12px system-ui, Arial'; ctx.lineWidth = 1;
    for (const x of gx.g) { ctx.strokeStyle = '#eef1f5'; ctx.beginPath(); ctx.moveTo(px(x), h0); ctx.lineTo(px(x), h0 + H); ctx.stroke(); ctx.fillStyle = '#5b6675'; ctx.textAlign = 'center'; ctx.fillText(ecr(x, gx.pas), px(x), h0 + H + 16); }
    for (const y of gy.g) { ctx.strokeStyle = '#eef1f5'; ctx.beginPath(); ctx.moveTo(g, py(y)); ctx.lineTo(g + W, py(y)); ctx.stroke(); ctx.fillStyle = '#5b6675'; ctx.textAlign = 'right'; ctx.fillText(ecr(y, gy.pas), g - 6, py(y) + 4); }
    ctx.strokeStyle = '#5b6675'; ctx.beginPath(); ctx.moveTo(g, h0); ctx.lineTo(g, h0 + H); ctx.lineTo(g + W, h0 + H); ctx.stroke();
    ctx.fillStyle = '#1c2430'; ctx.font = '600 13px system-ui, Arial'; ctx.textAlign = 'center';
    ctx.fillText(lab(X), g + W / 2, haut - 8);
    ctx.save(); ctx.translate(15, h0 + H / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(lab(Y), 0, 0); ctx.restore();
    if (m) {
      ctx.save(); ctx.beginPath(); ctx.rect(g, h0, W, H); ctx.clip();
      ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px(gx.min), py(m.a * gx.min + m.b)); ctx.lineTo(px(gx.max), py(m.a * gx.max + m.b)); ctx.stroke(); ctx.restore();
    }
    ctx.strokeStyle = '#1d5c8c'; ctx.lineWidth = 2;
    for (const [x, y] of P) { const X0 = px(x), Y0 = py(y); ctx.beginPath(); ctx.moveTo(X0 - 5, Y0 - 5); ctx.lineTo(X0 + 5, Y0 + 5); ctx.moveTo(X0 - 5, Y0 + 5); ctx.lineTo(X0 + 5, Y0 - 5); ctx.stroke(); }
    if (!P.length) { ctx.fillStyle = '#8a94a1'; ctx.font = '14px system-ui, Arial'; ctx.textAlign = 'center'; ctx.fillText('Les points du tableau s’afficheront ici.', g + W / 2, h0 + H / 2); }
    return m;
  }
  function equation(m) {
    if (!m) return '';
    const b = Math.abs(m.b) < 1e-9 ? '' : m.b < 0 ? ' − ' + fr(-m.b, 3) : ' + ' + fr(m.b, 3);   // ordonnée à l'origine nulle aux erreurs d'arrondi près : pas de « 8,88e−16 »
    return `${Y.nom} = ${fr(m.a, 3)} × ${X.nom}${b}`;
  }
  function tracer() {
    const c = document.getElementById('etGraphe'), r = c.getBoundingClientRect();
    if (r.width < 50) return;
    const P = points(), m = dessiner(c, r.width, r.height, window.devicePixelRatio || 1);
    const eq = document.getElementById('etEq');
    if (modele && P.length < 2) eq.textContent = 'Il faut au moins deux points pour tracer une droite.';
    else if (m) eq.innerHTML = `Droite modélisée : <strong>${esc(equation(m))}</strong> <span class="petit">(${esc(precis(enUnites(), 'coefficient de détermination R² = ' + fr(m.r2, 4)))})</span>`;
    else eq.textContent = '';
    document.getElementById('etModele').textContent = modele ? 'Retirer la droite' : 'Modéliser par une droite';
  }

  document.getElementById('etAjouter').onclick = () => { lignes.push(['', '']); corps(); document.querySelector(`#etCorps input[data-i="${lignes.length - 1}"][data-k="0"]`).focus(); };
  document.getElementById('etModele').onclick = () => { modele = !modele; sauver(); tracer(); };
  document.getElementById('etCopier').onclick = async () => {
    const P = lignes.filter(l => l[0] !== '' || l[1] !== '');
    const txt = `${lab(Y)}\t${lab(X)}\n` + P.map(l => l.map(v => String(v).trim().replace('.', ',')).join('\t')).join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Tableau copié : collez-le dans le tableur (Ctrl + V).'); } catch (_) { toast('La copie n’a pas marché.'); }
  };
  let effArme = 0;
  document.getElementById('etEffacer').onclick = () => {
    const b = document.getElementById('etEffacer');
    if (Date.now() - effArme > 4000) { effArme = Date.now(); b.textContent = 'Sûr ? Cliquez encore'; setTimeout(() => { b.textContent = 'Effacer le tableau'; }, 4000); return; }
    effArme = 0; b.textContent = 'Effacer le tableau'; vider();
  };
  function vider() { lignes = [['', '']]; modele = false; sauver(); corps(); tracer(); }
  document.getElementById('etImprimer').onclick = () => {
    const P = points(); if (!P.length) { toast('Le tableau est vide.'); return; }
    const c = document.createElement('canvas'), m = dessiner(c, 900, 560, 2), img = c.toDataURL('image/png');
    const w = window.open('', '_blank'); if (!w) { toast('Autorisez les fenêtres pour imprimer.'); return; }
    const rangs = lignes.filter(l => l[0] !== '' || l[1] !== '').map((l, i) => `<tr><td>${i + 1}</td><td>${esc(String(l[0]).replace('.', ','))}</td><td>${esc(String(l[1]).replace('.', ','))}</td></tr>`).join('');
    w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Étalonnage</title><style>
      body{font-family:system-ui,Arial,sans-serif;margin:18mm;color:#1c2430} h1{font-size:18px;margin:0 0 6px} .noms{margin:6px 0 12px;font-size:14px}
      img{width:100%;max-width:170mm;border:1px solid #ccc} table{border-collapse:collapse;margin-top:10px;font-size:13px} td,th{border:1px solid #999;padding:3px 10px;text-align:right}
      .eq{font-size:15px;margin-top:8px} @page{size:A4 portrait;margin:0}</style></head><body>
      <h1>${esc(titre)} · ${esc((conf.titre || 'Étalonnage du capteur').toLowerCase())} : ${esc(Y.nom)} = f(${esc(X.nom)})</h1>
      <div class="noms">Nom(s) : ................................................ Classe : ............ Date : ${new Date().toLocaleDateString('fr-FR')}</div>
      <img src="${img}" alt="">
      <div class="eq">${m ? 'Droite modélisée : <strong>' + esc(equation(m)) + '</strong> (' + esc(precis(enUnites(), 'R² = ' + fr(m.r2, 4))) + ')' : 'Droite d’étalonnage : ...............................................................'}</div>
      <table><tr><th>n°</th><th>${esc(lab(Y))}</th><th>${esc(lab(X))}</th></tr>${rangs}</table>
      <script>window.onload=()=>{window.print();}<\u002fscript></body></html>`);
    w.document.close();
  };

  // ouverte quand le programme d'étalonnage est choisi ; repliée sinon (sauf tableau vide : cachée)
  let progVu = conf.generique ? '' : null;   // variante générique : on applique la règle dès le premier passage
  setInterval(() => {
    const p = typeof progActif !== 'undefined' && progActif ? progActif.fichier : null;
    if (p === progVu) return; progVu = p;
    const etal = !!conf.generique || p === conf.programme, rempli = lignes.some(l => l[0] !== '' || l[1] !== '');
    carte.hidden = !etal && !rempli; carte.open = etal;
    if (carte.open) tracer();
  }, 300);
  carte.addEventListener('toggle', () => { if (carte.open) tracer(); });
  window.addEventListener('resize', () => { if (carte.open) tracer(); });
  window.addEventListener('arduino-direct:nouvelle-seance', vider);
  corps(); requestAnimationFrame(tracer);
})();
