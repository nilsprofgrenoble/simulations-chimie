// « Code en direct » : chargé par arduino-direct.html si l'adresse contient ?essai=code (régulation de température, essai caché)
// ou si la fiche du TP le demande (codeDirect: 'niveau' pour le château d'eau, affiché d'office).
// Tests : scripts/arduino-direct/test_codedirect.py (température) et test_chateau.py (château d'eau).
//
// Principe : la page ne voit pas la ligne du programme que la carte exécute. Elle déduit la partie « active » du programme
// à partir des mesures reçues (T, seuils ou consigne envoyés par la carte, colonne Chauffage 0/1). Rien n'est ajouté dans les .ino.
// Limite : si un élève change la structure du programme (autre condition, autre règle), le surlignage ne suit pas.
// Profil « niveau » (château d'eau, fiche chateau) : chargé d'office par la fiche (codeDirect: 'niveau'), sans badge « essai ».
/* global fiche, essais, messages, progActif, esc */
(function () {
  const NIVEAU = typeof fiche !== 'undefined' && fiche && fiche.codeDirect === 'niveau';
  const FICHIER = NIVEAU ? { N: 'Regulation_niveau' } : { A: 'RegulTemp_A', B: 'RegulTemp_B' };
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
  #cdCode .l.actif-mesure { background: #e7f5ff; border-left-color: #1c7ed6; }
  #cdCode .badge.mesure { background: #1c7ed6; color: #fff; }
  #cdCode .l.actif-secu { background: #ffc9c9; border-left-color: #c92a2a; font-weight: 600; }
  #cdCode .l.pasactif { opacity: .5; }
  #cdCode .badge { position: sticky; right: 8px; box-shadow: 0 0 0 3px #f8fafc; margin-left: 16px; font: 600 .75rem system-ui, sans-serif; padding: 0 8px; border-radius: 9px; align-self: center; white-space: nowrap; }
  #cdCode .badge.vrai { background: #2ea44f; color: #fff; } #cdCode .badge.faux { background: #e5e9ee; color: #55606d; }
  #cdCode .garde { display: none; background: #fff3bf; border-left-color: #f08c00; font-weight: 600; color: #7a4a00; font-family: system-ui, sans-serif; }
  #cdCode .garde.on { display: flex; }
  #carteCodeDirect .limite { margin-top: 8px; }
  @media (max-width: 700px) { #cdCode .badge { position: static; } }
  @media print { #carteCodeDirect { display: none !important; } }`;
  document.head.appendChild(st);

  const carte = document.createElement('section');
  carte.className = 'carte apresGraphe'; carte.id = 'carteCodeDirect';
  carte.innerHTML = NIVEAU ? '<h2>Le programme en direct</h2>' +
    '<div class="petit">Quelle partie du programme la carte exécute-t-elle en ce moment ? <strong>D’après les mesures reçues</strong> (hauteur d’eau, seuils envoyés par la carte, état de la pompe).</div>' +
    '<div id="cdMessage">En attente des mesures du programme de régulation…</div><div id="cdCode" hidden></div>' +
    '<div class="petit limite"><strong>Limite :</strong> la page ne voit pas la ligne que la carte exécute : elle la déduit des mesures. Les seuils sont lus dans ce que la carte envoie, donc si vous les changez, le surlignage suit. ' +
    'Mais si vous changez la <em>structure</em> du programme (autre condition, autre règle), le surlignage ne suit plus.</div>'
    : '<h2>Code en direct<span class="essaiBadge">essai</span></h2>' +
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
      const r = await fetch('programmes/' + FICHIER[k] + '.ino?t=' + Date.now(), { cache: 'no-store' });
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
  // ---------- profil « niveau » : château d'eau (programme Regulation_niveau) ----------
  function decouperN(texte) {
    const L = texte.replace(/\r\n?/g, '\n').split('\n');
    const deb = L.findIndex(l => /MesureA1\s*=\s*analogRead/.test(l)), fin0 = L.findIndex(l => /une ligne par mesure/.test(l));
    if (deb < 0 || fin0 < 0) return null;
    let fin = fin0 - 1; while (fin > deb && !L[fin].trim()) fin--;
    const ex = L.slice(deb, fin + 1), rel = (re, depuis = 0) => { for (let i = depuis; i < ex.length; i++) if (re.test(ex[i])) return i; return -1; };
    const eq = rel(/HauteurEau\s*=/), s = rel(/if \(HauteurEau < -2/), e1 = rel(/^\s*} else {/), a = rel(/if \(HauteurEau < Seuil_bas\)/), ea = rel(/^\s*}\s*$/, a), b = rel(/if \(HauteurEau > Seuil_haut\)/), eb = rel(/^\s*}\s*$/, b);
    if ([eq, s, e1, a, ea, b, eb].some(i => i < 0)) return null;
    return { ex, eq, zones: { mesure: [0, eq], secu: [s, e1 - 1], allume: [a, ea], eteint: [b, eb] }, conds: { secu: s, allume: a, eteint: b, fin: eb } };
  }
  function colonnesN() {
    const noms = document.getElementById('titres').value.split(';').map(s => s.trim());
    const trouve = re => noms.findIndex(n => re.test(n));
    return { bas: trouve(/seuil\s*bas/i), haut: trouve(/seuil\s*haut/i), h: trouve(/^h\s*(\(|$)/i), p: trouve(/pompe/i) };
  }
  // dernière mesure où une condition était vraie (elle ne dure qu'une mesure : on la garde sous les yeux)
  function dernierDecl(L, c) {
    const noms = document.getElementById('titres').value.split(';').map(x => x.trim());
    const ct = noms.findIndex(n => /^t\s*(\(|$)/i.test(n));
    for (let i = L.length - 2; i >= 0; i--) {
      const v = L[i].v, hh = Number(v[c.h]), b = Number(v[c.bas]), H = Number(v[c.haut]);
      if (![hh, b, H].every(Number.isFinite) || hh < -2 || hh > 30) continue;
      const quand = ct >= 0 && Number.isFinite(Number(v[ct])) ? ' à t = ' + fr(Number(v[ct])) + ' s' : '';
      if (hh < b) return '<br><small>Dernière condition vraie' + quand + ' : h = ' + fr(hh) + ' &lt; ' + fr(b) + ' cm → pompe mise en marche.</small>';
      if (hh > H) return '<br><small>Dernière condition vraie' + quand + ' : h = ' + fr(hh) + ' &gt; ' + fr(H) + ' cm → pompe arrêtée.</small>';
    }
    return '';
  }
  async function majN() {
    const ess = (typeof essais !== 'undefined' && essais.length) ? essais[essais.length - 1] : null;
    const c = colonnesN(), ok = c.bas >= 0 && c.haut >= 0 && c.h >= 0 && c.p >= 0;
    const progRegul = typeof progActif !== 'undefined' && progActif && progActif.fichier === FICHIER.N;
    carte.hidden = !ok && !progRegul;
    if (!ess || !ess.lignes.length || !ok) { if (sig !== 'attente') { sig = 'attente'; msg('', 'En attente des mesures du programme de régulation…'); document.getElementById('cdCode').hidden = true; } return; }
    const L = ess.lignes, v = L[L.length - 1].v, prec = L.length > 1 ? L[L.length - 2].v : null;
    const h = Number(v[c.h]), p = Number(v[c.p]), bas = Number(v[c.bas]), haut = Number(v[c.haut]);
    if (![h, p, bas, haut].every(Number.isFinite)) return;
    const dernierMsg = (typeof messages !== 'undefined' && messages.length) ? messages[messages.length - 1] : '';
    const horsPlage = h < -2 || h > 30;
    // arrêt de sécurité (pompe qui tournait sans que le niveau monte) : la carte l'a écrit, et la pompe reste arrêtée sous le seuil bas
    const arret = !horsPlage && /SECURITE/i.test(dernierMsg) && p === 0 && h < bas;
    const secu = horsPlage || arret;
    const allume = !secu && h < bas, eteint = !secu && h > haut, garde = !secu && !allume && !eteint;
    const attendu = secu ? 0 : eteint ? 0 : allume ? 1 : (prec ? Number(prec[c.p]) : null);
    const incoherent = attendu !== null && attendu !== p;
    const s2 = ['N', h, bas, haut, p, incoherent, arret, L.length > 1].join('|');
    if (s2 === sig) return; sig = s2;
    const texte = await charger('N');
    const cd = document.getElementById('cdCode');
    if (!texte) { msg('alerte', 'Le programme n’a pas pu être chargé.'); cd.hidden = true; return; }
    if (!disposition.N) disposition.N = decouperN(texte);
    const d = disposition.N;
    if (!d) { msg('alerte', 'Le programme n’a pas la forme attendue : surlignage impossible.'); cd.hidden = true; return; }
    cd.hidden = false;
    const t = fr(h) + ' cm', etatP = p ? 'en marche' : 'arrêtée';
    if (incoherent) msg('alerte', 'Attention : les mesures ne correspondent pas à ce code (h = ' + t + ', pompe ' + etatP + '). Le programme a-t-il été modifié ? Le surlignage n’est alors pas fiable.');
    else if (horsPlage) msg('secu', '<strong>D’après les mesures reçues</strong> : h = ' + t + ' est hors de −2 à 30 cm → bloc de sécurité : la pompe est arrêtée. L’équation d’étalonnage est-elle juste ? Le tube est-il branché ?');
    else if (arret) msg('secu', '<strong>D’après les mesures reçues</strong> : la carte a signalé un arrêt de sécurité (la pompe tournait sans que le niveau monte) → la pompe reste arrêtée jusqu’au RESET de la carte.');
    else if (allume && eteint) msg('alerte', '<strong>D’après les mesures reçues</strong> : h = ' + t + ' vérifie les deux conditions (le seuil bas est au-dessus du seuil haut !) : la pompe est arrêtée par la dernière.');
    else if (allume) msg('allume', '<strong>D’après les mesures reçues</strong> : h = ' + t + ' &lt; ' + fr(bas) + ' cm → le bloc qui <strong>met la pompe en marche</strong> s’exécute.');
    else if (eteint) msg('eteint', '<strong>D’après les mesures reçues</strong> : h = ' + t + ' &gt; ' + fr(haut) + ' cm → le bloc qui <strong>arrête la pompe</strong> s’exécute.');
    else msg('garde', '<strong>D’après les mesures reçues</strong> : h = ' + t + (bas === haut ? ' est égale au seuil' : ' est entre ' + fr(bas) + ' et ' + fr(haut) + ' cm') + ' → <strong>aucune condition n’est vraie</strong> : la pompe garde son état (elle est ' + etatP + ').' + dernierDecl(L, c));
    const classeDe = i => { for (const z of ['mesure', 'secu', 'allume', 'eteint']) if (i >= d.zones[z][0] && i <= d.zones[z][1]) return z; return ''; };
    const actifs = { mesure: true, secu, allume, eteint };
    const badge = i => {
      if (i === d.eq) return `<span class="badge mesure">h = ${fr(h)} cm</span>`;
      if (incoherent) return '';
      if (i === d.conds.secu) return `<span class="badge ${secu ? 'vrai' : 'faux'}">${horsPlage ? 'h hors de −2 à 30' : arret ? 'arrêt de sécurité' : 'mesure anormale'} : ${secu ? 'vrai' : 'faux'}</span>`;
      if (i === d.conds.allume) return `<span class="badge ${h < bas ? 'vrai' : 'faux'}">${fr(h)} &lt; ${fr(bas)} : ${h < bas ? 'vrai' : 'faux'}</span>`;
      if (i === d.conds.eteint) return `<span class="badge ${h > haut ? 'vrai' : 'faux'}">${fr(h)} &gt; ${fr(haut)} : ${h > haut ? 'vrai' : 'faux'}</span>`;
      return '';
    };
    cd.innerHTML = d.ex.map((l, i) => {
      const z = classeDe(i), kk = l.indexOf('//');
      const code = kk >= 0 ? esc(l.slice(0, kk)) + '<span class="com">' + esc(l.slice(kk)) + '</span>' : esc(l);
      const actif = z === 'mesure' || (!incoherent && z && actifs[z]);
      const cls = 'l' + (actif ? ' actif-' + z : (!incoherent && z ? ' pasactif' : ''));
      let html = `<div class="${cls}"><span class="c">${code || '&nbsp;'}</span>${badge(i)}</div>`;
      if (i === d.conds.fin) html += `<div class="l garde${garde && !incoherent ? ' on' : ''}"><span class="c">→ aucune condition vraie : la pompe garde son état (${etatP})</span></div>`;
      return html;
    }).join('');
  }
  setInterval(NIVEAU ? majN : maj, 400);
})();
