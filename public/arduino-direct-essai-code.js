// ESSAI « Code en direct » (caché) : chargé par arduino-direct.html seulement si l'adresse contient ?essai=code.
// Pour le retirer sans laisser de trace : supprimer ce fichier + le test scripts/arduino-direct/test_codedirect.py
// + les 2 lignes « essai=code » à la fin de arduino-direct.html.
//
// Principe : la page ne voit pas la ligne du programme que la carte exécute. Elle déduit la partie « active » du programme
// à partir des mesures reçues (T, seuils ou consigne envoyés par la carte, colonne Chauffage 0/1). Rien n'est ajouté dans les .ino.
// Limite : si un élève change la structure du programme (autre condition, autre règle), le surlignage ne suit pas.
(function () {
  const FICHIER = { A: 'RegulTemp_A', B: 'RegulTemp_B' };
  const fr = x => (Math.round(x * 100) / 100).toString().replace('.', ',');
  const st = document.createElement('style');
  st.textContent = `
  #carteCodeDirect h2 .essaiBadge { font-size: .7rem; font-weight: 700; color: #7a4a00; background: #fff3cd; border: 1px solid #f0d78c; border-radius: 10px; padding: 1px 8px; margin-left: 8px; vertical-align: middle; }
  #cdMessage { margin: 8px 0; padding: 8px 12px; border-radius: 8px; background: #eef2f7; line-height: 1.45; }
  #cdMessage.allume { background: #ffe8cc; } #cdMessage.eteint { background: #dbeafe; } #cdMessage.garde { background: #fff3bf; } #cdMessage.secu { background: #ffe0e0; } #cdMessage.alerte { background: #ffe0e0; }
  #cdCode { font: .84rem/1.5 ui-monospace, Consolas, monospace; background: #f8fafc; border: 1px solid var(--bord, #d8dee6); border-radius: 8px; padding: 6px 0; overflow-x: auto; }
  #cdCode .l { display: flex; padding: 0 10px; white-space: pre; border-left: 4px solid transparent; }
  #cdCode .l .c { flex: 1; } #cdCode .com { color: #6b7785; }
  #cdCode .l.actif-allume { background: #ffd8a8; border-left-color: #e8590c; font-weight: 600; }
  #cdCode .l.actif-eteint { background: #bfdbfe; border-left-color: #1c64c8; font-weight: 600; }
  #cdCode .l.actif-secu { background: #ffc9c9; border-left-color: #c92a2a; font-weight: 600; }
  #cdCode .l.pasactif { opacity: .5; }
  #cdCode .badge { margin-left: 16px; font: 600 .75rem system-ui, sans-serif; padding: 0 8px; border-radius: 9px; align-self: center; white-space: nowrap; }
  #cdCode .badge.vrai { background: #2ea44f; color: #fff; } #cdCode .badge.faux { background: #e5e9ee; color: #55606d; }
  #cdCode .garde { display: none; background: #fff3bf; border-left-color: #f08c00; font-weight: 600; color: #7a4a00; font-family: system-ui, sans-serif; }
  #cdCode .garde.on { display: flex; }
  #carteCodeDirect .limite { margin-top: 8px; }
  @media print { #carteCodeDirect { display: none !important; } }`;
  document.head.appendChild(st);

  const carte = document.createElement('section');
  carte.className = 'carte'; carte.id = 'carteCodeDirect';
  carte.innerHTML = '<h2>Code en direct<span class="essaiBadge">essai</span></h2>' +
    '<div class="petit">Quelle partie du programme travaille en ce moment ? <strong>D’après les mesures reçues</strong> (température, seuils envoyés par la carte, état du chauffage).</div>' +
    '<div id="cdMessage">En attente des mesures…</div><div id="cdCode" hidden></div>' +
    '<div class="petit limite"><strong>Limite :</strong> la page ne voit pas la ligne que la carte exécute : elle la déduit des mesures. Les seuils sont lus dans ce que la carte envoie, donc si vous les changez, le surlignage suit. ' +
    'Mais si vous changez la <em>structure</em> du programme (autre condition, autre règle), le surlignage ne suit plus.</div>';
  const apres = document.getElementById('carteGraphe');
  apres.parentNode.insertBefore(carte, apres.nextSibling);

  const textes = {}, disposition = {};
  let sig = '', affiche = null;
  async function charger(k) {
    if (textes[k] !== undefined) return textes[k];
    try {
      const r = await fetch('programmes/' + FICHIER[k] + '.ino', { cache: 'no-cache' });
      const t = r.ok ? await r.text() : ''; textes[k] = /^\s*<(!doctype|html)/i.test(t) ? '' : t;
    } catch (_) { textes[k] = ''; }
    return textes[k];
  }
  // lignes de l'extrait (le bloc de décision) et des zones à surligner, repérées dans le texte du programme
  function decouper(k, texte) {
    const L = texte.replace(/\r\n?/g, '\n').split('\n');
    const deb = L.findIndex(l => /if \(T < 5/.test(l)), fin0 = L.findIndex(l => /une ligne par mesure/.test(l));
    if (deb < 0 || fin0 < 0) return null;
    let fin = fin0 - 1; while (fin > deb && !L[fin].trim()) fin--;
    const ex = L.slice(deb, fin + 1), rel = (re, depuis = 0) => { for (let i = depuis; i < ex.length; i++) if (re.test(ex[i])) return i; return -1; };
    const zones = {}, conds = {};
    if (k === 'B') {
      const s = rel(/if \(T < 5/), e1 = rel(/^\s*} else {/), a = rel(/if \(T < Seuil_bas\)/), ea = rel(/^\s*}\s*$/, a), b = rel(/if \(T > Seuil_haut\)/), eb = rel(/^\s*}\s*$/, b);
      if ([s, e1, a, ea, b, eb].some(i => i < 0)) return null;
      zones.secu = [s, e1 - 1]; zones.allume = [a, ea]; zones.eteint = [b, eb]; conds.secu = s; conds.allume = a; conds.eteint = b; conds.fin = eb;
    } else {
      const s = rel(/if \(T < 5/), a = rel(/} else if \(T < Temperature_consigne\)/), e = rel(/^\s*} else {/, a + 1);
      if ([s, a, e].some(i => i < 0)) return null;
      zones.secu = [s, a - 1]; zones.allume = [a, e - 1]; zones.eteint = [e, ex.length - 1]; conds.secu = s; conds.allume = a; conds.eteint = -1; conds.fin = -1;
    }
    return { ex, zones, conds };
  }
  function colonnes() {
    const noms = document.getElementById('titres').value.split(';').map(s => s.trim());
    const trouve = re => noms.findIndex(n => re.test(n));
    const c = { bas: trouve(/seuil\s*bas/i), haut: trouve(/seuil\s*haut/i), cons: trouve(/consigne/i), ch: trouve(/chauff/i) };
    c.T = noms.findIndex((n, i) => ![c.bas, c.haut, c.cons, c.ch].includes(i) && (/^T\s*(\(|$)/.test(n) || /temp[ée]rature/i.test(n)));
    return c;
  }
  const msg = (cls, html) => { const m = document.getElementById('cdMessage'); m.className = cls; m.innerHTML = html; };

  async function maj() {
    const ess = (typeof essais !== 'undefined' && essais.length) ? essais[essais.length - 1] : null;
    if (!ess || !ess.lignes.length) { if (sig !== 'attente') { sig = 'attente'; msg('', 'En attente des mesures…'); document.getElementById('cdCode').hidden = true; affiche = null; } return; }
    const c = colonnes(), k = c.bas >= 0 && c.haut >= 0 ? 'B' : c.cons >= 0 ? 'A' : null;
    if (!k || c.T < 0 || c.ch < 0) { if (sig !== 'inconnu') { sig = 'inconnu'; msg('alerte', 'Colonnes non reconnues : cet essai fonctionne avec les programmes A (colonne « Consigne ») et B (colonnes « Seuil bas » et « Seuil haut »), avec « T » et « Chauffage ».'); document.getElementById('cdCode').hidden = true; affiche = null; } return; }
    const L = ess.lignes, v = L[L.length - 1].v, prec = L.length > 1 ? L[L.length - 2].v : null;
    const T = Number(v[c.T]), ch = Number(v[c.ch]);
    const bas = k === 'B' ? Number(v[c.bas]) : Number(v[c.cons]), haut = k === 'B' ? Number(v[c.haut]) : bas;
    if (![T, ch, bas, haut].every(Number.isFinite)) return;
    // quelles parties du programme ont tourné pendant ce tour de boucle ?
    const secu = T < 5 || T > 45;
    const allume = !secu && T < bas, eteint = !secu && (k === 'B' ? T > haut : !(T < bas));
    const garde = !secu && !allume && !eteint;   // zone d'hystérésis (programme B)
    // cohérence avec la colonne Chauffage : sinon le programme n'a pas la structure supposée
    const attendu = secu ? 0 : eteint ? 0 : allume ? 1 : (prec ? Number(prec[c.ch]) : null);
    const incoherent = attendu !== null && attendu !== ch;
    const s2 = [k, T, bas, haut, ch, incoherent, ess.lignes.length > 1].join('|');
    if (s2 === sig) return; sig = s2;
    const texte = await charger(k);
    if (!texte) { msg('alerte', 'Le programme ' + k + ' n’a pas pu être chargé.'); return; }
    if (!disposition[k]) disposition[k] = decouper(k, texte);
    const d = disposition[k];
    const cd = document.getElementById('cdCode');
    if (!d) { msg('alerte', 'Le programme ' + k + ' n’a pas la forme attendue : surlignage impossible.'); cd.hidden = true; return; }
    cd.hidden = false;
    const etat = ch ? 'allumée' : 'éteinte';
    const t = fr(T) + ' °C';
    if (incoherent) msg('alerte', 'Attention : les mesures ne correspondent pas à ce code (T = ' + t + ', chauffage ' + (ch ? 'allumé' : 'éteint') + '). Le programme a-t-il été modifié ? Le surlignage n’est alors pas fiable.');
    else if (secu) msg('secu', '<strong>D’après les mesures reçues</strong> : T = ' + t + ' est hors de 5 à 45 °C → bloc de sécurité : le chauffage est coupé.');
    else if (allume && eteint) msg('alerte', '<strong>D’après les mesures reçues</strong> : T = ' + t + ' vérifie les deux conditions (le seuil bas est au-dessus du seuil haut !) : la lampe est éteinte par la dernière.');
    else if (allume) msg('allume', '<strong>D’après les mesures reçues</strong> : T = ' + t + ' &lt; ' + fr(bas) + ' °C → le bloc qui <strong>allume</strong> la lampe s’exécute.');
    else if (eteint) msg('eteint', '<strong>D’après les mesures reçues</strong> : T = ' + t + (k === 'B' ? ' &gt; ' + fr(haut) + ' °C → le bloc qui <strong>éteint</strong> la lampe s’exécute.' : ' ≥ ' + fr(bas) + ' °C → le bloc qui <strong>éteint</strong> la lampe s’exécute.'));
    else msg('garde', '<strong>D’après les mesures reçues</strong> : T = ' + t + ' est entre ' + fr(bas) + ' et ' + fr(haut) + ' °C → <strong>aucune condition n’est vraie</strong> : la lampe garde son état (elle est ' + etat + ').');
    const classeDe = i => {
      for (const z of ['secu', 'allume', 'eteint']) if (i >= d.zones[z][0] && i <= d.zones[z][1]) return z;
      return '';
    };
    const actifs = { secu, allume, eteint };
    const badge = (i) => {
      if (incoherent) return '';
      if (i === d.conds.secu) return `<span class="badge ${secu ? 'vrai' : 'faux'}">T hors de 5–45 : ${secu ? 'vrai' : 'faux'}</span>`;
      if (i === d.conds.allume) return `<span class="badge ${T < bas ? 'vrai' : 'faux'}">${fr(T)} &lt; ${fr(bas)} : ${T < bas ? 'vrai' : 'faux'}</span>`;
      if (k === 'B' && i === d.conds.eteint) return `<span class="badge ${T > haut ? 'vrai' : 'faux'}">${fr(T)} &gt; ${fr(haut)} : ${T > haut ? 'vrai' : 'faux'}</span>`;
      return '';
    };
    cd.innerHTML = d.ex.map((l, i) => {
      const z = classeDe(i), kk = l.indexOf('//');
      const code = kk >= 0 ? esc(l.slice(0, kk)) + '<span class="com">' + esc(l.slice(kk)) + '</span>' : esc(l);
      const actif = !incoherent && z && actifs[z];
      const cls = 'l' + (actif ? ' actif-' + z : (!incoherent && (secu || allume || eteint) ? ' pasactif' : ''));
      let h = `<div class="${cls}"><span class="c">${code || '&nbsp;'}</span>${badge(i)}</div>`;
      if (k === 'B' && i === d.conds.fin) h += `<div class="l garde${garde && !incoherent ? ' on' : ''}"><span class="c">→ aucune condition vraie : la lampe garde son état (${etat})</span></div>`;
      return h;
    }).join('');
  }
  setInterval(maj, 400);
})();
