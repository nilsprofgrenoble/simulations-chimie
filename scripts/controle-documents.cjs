// Contrôle automatique des documents (traitement de texte, tableur) : les bugs corrigés le 17/12/2026 ne doivent pas revenir.
// Usage : (serveur de prévisualisation sur le port 4173)  node scripts/controle-documents.cjs     CHROME=/chemin/vers/chrome (facultatif)
// Le serveur Supabase est simulé (aucune donnée réelle n'est lue ni écrite). Vérifie :
//  1. frappe : l'en-tête et l'icône « Équation » ne sont pas réécrits à chaque lettre (cause des pages figées) ;
//  2. relecture légère : un document ouvert est relu sans retélécharger son contenu inchangé (supabase/78) ;
//  3. un document au contenu d'un autre outil n'est jamais réécrit (texte ouvert sur un tableur et inversement) ;
//  4. passer du compte rendu au tableur n'ouvre pas le compte rendu dans le tableur ;
//  5. deux onglets avec la même session : un seul renouvellement du jeton, aucun onglet déconnecté ;
//  6. un plantage de l'éditeur laisse la barre du document (versions précédentes) et part en signalement automatique.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4173/';
const ID_CR = '20091043-061b-4828-929a-8183997724ce', ID_TAB = '151b8a68-4ae7-4b05-8ba0-0ebe3d32264b';
const TXT = { ordre: ['t', 'a', 'b'], b: { t: { t: 'h1', h: 'Compte rendu' }, a: { t: 'h2', h: 'Objectif' }, b: { t: 'p', h: 'Doser la caféine.' } } };
const TAB = { o: { o1: { c: { A1: 'V (mL)', A2: '1', B1: 'pH', B2: '3.1' }, f: {}, nl: 30, nc: 8, nom: 'Mesures' } }, ordre: ['o1'], cs: 0 };
const SESSION = { access_token: 'a', refresh_token: 'r', expires_at: 4e9, user: { id: 'u1' }, profil: { role: 'eleve', identifiant: 'eleve1', classe_id: 1, classe: 'BTS' } };
let problemes = 0;
const verdict = (ok, texte) => { console.log((ok ? 'OK      ' : 'PROBLÈME') + '  ' + texte); if (!ok) problemes++; };

// serveur simulé : contenus par identifiant de document ; journal des appels
function simuler(ctx, contenus, journal) {
  return ctx.route(/supabase\.co/, async route => {
    const u = route.request().url(), corps0 = route.request().postData(), q = corps0 ? JSON.parse(corps0) : {};
    let corps = [];
    if (/rest\/v1\/eleves/.test(u)) corps = [{ identifiant: 'eleve1', classe_id: 1, classes: { nom: 'BTS', site: null } }];
    else if (/grapheur_lire_si_change/.test(u)) { journal.leger.push(q.p_id); corps = { id: q.p_id, titre: 'Doc', version: 3, membres: [], moi_proprio: true, lecture_seule: false, inchange: true }; }
    else if (/grapheur_lire/.test(u)) { journal.lire.push(q.p_id); corps = { id: q.p_id, titre: 'Doc', etat: contenus[q.p_id] || TXT, version: 3, membres: [], moi_proprio: true, lecture_seule: false, cours: null, devoir: null }; }
    else if (/grapheur_ecrire/.test(u)) { journal.ecrire.push(q.p_id); corps = { ok: true, version: 4 }; }
    else if (/grapheur_doc_assurer/.test(u)) corps = q.p_outil === 'tableur' ? ID_TAB : ID_CR;
    else if (/rest\/v1\/signalements/.test(u)) { journal.signalements.push(q); return route.fulfill({ status: 201, body: '' }); }
    else if (/auth\/v1\/token/.test(u)) {
      const rt = q.refresh_token; if (journal.jetons.includes(rt)) return route.fulfill({ status: 400, contentType: 'application/json', body: '{"error_code":"refresh_token_already_used"}' });
      journal.jetons.push(rt); corps = { access_token: 'a' + journal.jetons.length, refresh_token: 'r' + journal.jetons.length, expires_in: 3600 };
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(corps) });
  });
}
const nouveauJournal = () => ({ lire: [], leger: [], ecrire: [], signalements: [], jetons: [] });
async function ouvrir(b, contenus, chemin, { session = SESSION, avant = null } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), journal = nouveauJournal();
  await simuler(ctx, contenus, journal);
  if (avant) await ctx.addInitScript(avant);
  const p = await ctx.newPage(); const erreurs = []; p.on('pageerror', e => erreurs.push(e.message));
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  await p.evaluate(s => { localStorage.clear(); sessionStorage.setItem('sb-session-v1', JSON.stringify(s)); }, session);
  await p.goto(BASE + chemin, { waitUntil: 'networkidle' });
  return { ctx, p, journal, erreurs };
}

(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  // 1 et 2 : frappe et relecture légère
  {
    const { ctx, p, journal } = await ouvrir(b, { [ID_CR]: TXT }, `?sim=325&ouvrir=${ID_CR}&onglet=document`);
    await p.waitForSelector('.tx-page');
    await p.evaluate(() => {
      window.__reecrit = 0;
      new MutationObserver(l => l.forEach(m => { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (m.type === 'childList' && t && t.closest('.tx-mep-tete, .tx-eq-ico')) window.__reecrit++; }))
        .observe(document.body, { subtree: true, childList: true });
      const el = document.querySelector('.tx-page'); el.focus(); const r = document.createRange(); r.selectNodeContents(el.lastElementChild); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r);
    });
    await p.keyboard.type(' La concentration vaut 0,38 g/L.');
    verdict(await p.evaluate(() => window.__reecrit) === 0, `frappe : en-tête et icône « Équation » non réécrits pendant la saisie (${await p.evaluate(() => window.__reecrit)} réécriture(s))`);
    const avant = journal.lire.length; journal.leger.length = 0;
    await p.waitForTimeout(6500);
    verdict(journal.leger.length >= 2 && journal.lire.length === avant, `relecture légère : ${journal.leger.length} relecture(s) légère(s), ${journal.lire.length - avant} téléchargement(s) complet(s) en 6,5 s`);
    await ctx.close();
  }
  // 3 : contenu d'un autre outil
  for (const [outil, sim, contenu, nom] of [['texte', 325, TAB, 'traitement de texte ouvert sur un tableur'], ['tableur', 324, TXT, 'tableur ouvert sur un compte rendu']]) {
    const { ctx, p, journal, erreurs } = await ouvrir(b, { [ID_CR]: contenu }, `?sim=${sim}&ouvrir=${ID_CR}&onglet=document`);
    await p.waitForTimeout(4000);
    const message = await p.evaluate(() => !!document.querySelector('[data-doc-etranger]'));
    verdict(message && journal.ecrire.length === 0 && !erreurs.length, `${nom} : message affiché=${message}, écritures=${journal.ecrire.length}, erreurs=${erreurs.length}`);
    await ctx.close();
  }
  // 4 : du compte rendu au tableur (bouton « Aller au tableur » du menu Insertion)
  {
    const { ctx, p, journal } = await ouvrir(b, { [ID_CR]: TXT, [ID_TAB]: TAB }, `?sim=325&ouvrir=${ID_CR}&onglet=document`);
    await p.waitForSelector('.tx-page');
    await p.evaluate(() => { localStorage.setItem('doc-courant-tableur-v1', '151b8a68-4ae7-4b05-8ba0-0ebe3d32264b'); });
    journal.lire.length = 0;
    await p.getByRole('menuitem', { name: /Insertion/ }).or(p.locator('button', { hasText: 'Insertion' })).first().click();
    await p.locator('text=Graphique ou tableau du tableur').first().click();
    await Promise.all([p.waitForURL(/sim=324/), p.locator('text=Aller au tableur').first().click()]);
    await p.waitForLoadState('networkidle'); await p.waitForTimeout(2500);
    const url = p.url();
    verdict(!journal.lire.includes(ID_CR) && journal.lire.includes(ID_TAB) && !journal.ecrire.includes(ID_CR) && !/ouvrir=20091043/.test(url),
      `passage au tableur : documents ouverts par le tableur = ${[...new Set(journal.lire)].map(x => x === ID_CR ? 'COMPTE RENDU' : x === ID_TAB ? 'sa feuille' : x).join(', ') || 'aucun'}`);
    await ctx.close();
  }
  // 5 : deux onglets, même session, jeton périmé
  {
    const proche = { ...SESSION, refresh_token: 'r0', expires_at: Math.floor(Date.now() / 1000) + 120 };
    const { ctx, p, journal } = await ouvrir(b, { [ID_CR]: TXT }, '?sim=325', { session: proche });
    const [p2] = await Promise.all([ctx.waitForEvent('page'), p.evaluate(u => window.open(u, '_blank'), BASE + `?sim=325&ouvrir=${ID_CR}&onglet=document`)]);
    await p2.waitForLoadState('networkidle');
    for (const x of [p, p2]) await x.evaluate(() => { const d0 = Date.now; Date.now = () => d0() + 125000; });
    await p.waitForTimeout(7000);
    const rt = x => x.evaluate(() => JSON.parse(sessionStorage.getItem('sb-session-v1') || 'null')?.refresh_token || 'DÉCONNECTÉ');
    const r1 = await rt(p), r2 = await rt(p2);
    verdict(r1 === r2 && r1 !== 'DÉCONNECTÉ' && journal.jetons.length === 1, `deux onglets : ${journal.jetons.length} renouvellement(s) ; onglet 1 ${r1}, onglet 2 ${r2}`);
    await ctx.close();
  }
  // 6 : plantage de l'éditeur (provoqué pendant le tri des auteurs des paragraphes)
  {
    const casse = () => { const lc = String.prototype.localeCompare; String.prototype.localeCompare = function (...a) { if (String(this) === 'PLANTE' || a[0] === 'PLANTE') throw new Error('plantage de test'); return lc.apply(this, a); }; };
    const { ctx, p, journal } = await ouvrir(b, { [ID_CR]: { ...TXT, au: { a: 'PLANTE', b: 'autre' } } }, `?sim=325&ouvrir=${ID_CR}&onglet=document`, { avant: casse });
    await p.waitForTimeout(3000);
    const r = await p.evaluate(() => ({ filet: !!document.querySelector('[data-filet]'), chrono: !!document.querySelector('[aria-label="Versions précédentes"]'), page: !!document.querySelector('[data-garde-racine]') }));
    verdict(r.filet && r.chrono && !r.page && journal.signalements.length === 1 && /^\[automatique\]/.test(journal.signalements[0].message), `plantage de l'éditeur : message=${r.filet}, chronomètre=${r.chrono}, page entière perdue=${r.page}, signalements=${journal.signalements.length}`);
    await ctx.close();
  }
  await b.close();
  console.log(problemes ? `DOCUMENTS : ${problemes} problème(s)` : 'DOCUMENTS : tout est bon');
  process.exit(problemes ? 1 : 0);
})();
