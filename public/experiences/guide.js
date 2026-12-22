// « Guidez-moi » (V2) : pour un collègue qui n'a jamais câblé de carte. Chargé par arduino-direct.html?guide=1 après recettes.js.
// Écrans : grandeur → matériel → un fil par écran → programme → essai (trois feux) → assistant « J'ai mon montage » déjà rempli.
// Le moteur de la page n'est pas modifié : on lit ses mesures (essais, nbCol, titresMemo…) et on clique son bouton de branchement.
/* global $, esc, toast, port, lignesRecues, nbCol:writable, essais:writable, titresMemo:writable, nbIllisibles:writable, messages, afficherMessages, majColonnes, demanderTrace, Recettes */
(function () {
  'use strict';
  const CLE = 'arduino-direct:guide-etape';
  const el = (tag, props, ...enfants) => { const e = document.createElement(tag); Object.assign(e, props || {}); for (const c of enfants) e.append(c); return e; };
  let etat = { recette: null, ecran: 0, coches: [] };
  try { const s = JSON.parse(localStorage.getItem(CLE) || 'null'); if (s && typeof s === 'object') etat = { ...etat, ...s }; } catch { /* stockage interdit */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* rien */ } };
  const recette = () => Recettes.RECETTES.find(r => r.id === etat.recette) || null;
  const programmes = {};
  const etroit = window.matchMedia('(max-width: 760px)');

  // petits dessins du matériel
  const ICO = {
    carte: '<rect x="4" y="12" width="40" height="26" rx="3" fill="#0b8f9a"/><rect x="0" y="17" width="9" height="8" fill="#94a3b8"/><rect x="18" y="23" width="18" height="6" fill="#111827"/><path d="M14 15h26M16 35h24" stroke="#111827" stroke-width="3"/>',
    plaque: '<rect x="4" y="10" width="40" height="30" rx="3" fill="#fff" stroke="#94a3b8"/><path d="M8 17h32M8 22h32M8 30h32M8 35h32" stroke="#64748b" stroke-width="2" stroke-dasharray="2 3"/><path d="M8 13h32" stroke="#dc2626"/><path d="M8 38h32" stroke="#2563eb"/>',
    ctn: '<path d="M20 26l-5 18M28 26l5 18" stroke="#94a3b8" stroke-width="2.5" fill="none"/><ellipse cx="24" cy="19" rx="11" ry="9" fill="#1d4ed8"/>',
    ldr: '<path d="M19 30l-4 14M29 30l4 14" stroke="#94a3b8" stroke-width="2.5"/><circle cx="24" cy="19" r="13" fill="#fde8c8" stroke="#b45309" stroke-width="2"/><path d="M17 13h13l-12 4h12l-12 4h12l-12 4h13" fill="none" stroke="#c2410c" stroke-width="1.6"/>',
    resistance: '<path d="M2 25h44" stroke="#94a3b8" stroke-width="2.5"/><rect x="13" y="18" width="22" height="14" rx="5" fill="#e8cd98"/><path d="M19 18v14" stroke="#7c2d12" stroke-width="3"/><path d="M24 18v14" stroke="#111827" stroke-width="3"/><path d="M29 18v14" stroke="#f97316" stroke-width="3"/>',
    potentiometre: '<path d="M14 34v10M24 34v10M34 34v10" stroke="#94a3b8" stroke-width="3"/><rect x="8" y="8" width="32" height="28" rx="5" fill="#1d4ed8"/><circle cx="24" cy="22" r="9" fill="#e2e8f0"/><path d="M24 22l6-6" stroke="#1f2937" stroke-width="3"/>',
    fils: '<path d="M6 40C8 10 26 40 30 10" fill="none" stroke="#dc2626" stroke-width="4"/><path d="M16 42C20 18 36 40 42 12" fill="none" stroke="#eab308" stroke-width="4"/>'
  };
  const icone = texte => {
    const k = /Uno/.test(texte) ? 'carte' : /plaque/i.test(texte) ? 'plaque' : /CTN/.test(texte) ? 'ctn' : /photorésistance/i.test(texte) ? 'ldr' : /résistance/i.test(texte) ? 'resistance' : /potentiomètre/i.test(texte) ? 'potentiometre' : 'fils';
    return '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">' + ICO[k] + '</svg>';
  };

  const st = document.createElement('style');
  st.textContent = `
  body.enGuide #etapesBar { display: none !important; }
  main.enGuide > :not(#guide) { display: none !important; }
  #guide { border: 3px solid var(--bleu); max-width: 900px; width: 100%; margin: 0 auto; box-sizing: border-box; }
  #guide h2 { display: block; margin: 0 0 6px; font-size: 1.3rem; }
  #gdFil { font-size: .82rem; color: var(--doux); margin: 0 0 10px; font-weight: 650; }
  #guide img.gdDessin { display: block; width: 100%; max-width: 780px; height: auto; margin: 8px auto; }
  #guide button, #guide a.gdBtn { font-size: 1rem; }
  #gdPied { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; padding-top: 12px; border-top: 2px solid #c8d9ea; align-items: center; }
  #gdPied .droite { margin-left: auto; }
  .gdChoix { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; margin: 12px 0; }
  .gdChoix button { display: flex; flex-direction: column; align-items: flex-start; text-align: left; gap: 4px; padding: 16px; border-radius: 12px; min-height: 108px; }
  .gdChoix button strong { font-size: 1.15rem; } .gdChoix button span { font-size: .9rem; color: var(--doux); font-weight: 500; }
  .gdListe label { display: flex; gap: 12px; align-items: center; padding: 6px 10px; border: 1px solid var(--bord); border-radius: 10px; margin-bottom: 6px; cursor: pointer; }
  .gdListe input { width: 22px; height: 22px; flex: none; } .gdListe svg { flex: none; }
  .gdNote { background: #fff7e0; border-left: 4px solid #d9930d; border-radius: 6px; padding: 8px 12px; font-size: .92rem; }
  .gdRassure { font-weight: 650; }
  #guide details { margin: 8px 0; } #guide summary { cursor: pointer; font-weight: 650; color: var(--bleu); }
  #guide pre { background: #f4f6f9; border: 1px solid var(--bord); border-radius: 8px; padding: 10px; overflow: auto; max-height: 320px; font-size: .82rem; }
  .gdFeu { display: flex; gap: 12px; align-items: flex-start; border: 1px solid var(--bord); border-radius: 10px; padding: 10px 12px; margin-bottom: 8px; }
  .gdFeu i { flex: none; width: 30px; height: 30px; border-radius: 50%; background: #c5ccd6; color: #fff; font-style: normal; font-weight: 800; display: flex; align-items: center; justify-content: center; }
  .gdFeu strong { display: block; }
  .gdFeu[data-etat="ok"] { border-color: #8fca9d; background: #f0faf2; } .gdFeu[data-etat="ok"] i { background: #1b7a3a; }
  .gdFeu[data-etat="non"] { border-color: #e9a7a0; background: #fdf1ef; } .gdFeu[data-etat="non"] i { background: #c0392b; }
  .gdFeu[data-etat="action"] { border-color: #e8c372; background: #fff8e8; } .gdFeu[data-etat="action"] i { background: #d9930d; }
  #gdValeur { font-size: 2.6rem; font-weight: 800; text-align: center; margin: 6px 0; min-height: 1.2em; }`;
  document.head.appendChild(st);

  const main = document.querySelector('main');
  const sec = el('section', { className: 'carte', id: 'guide' });
  sec.setAttribute('aria-label', 'Guidez-moi : créer une mesure pas à pas');
  main.prepend(sec);
  const montrerGuide = oui => { main.classList.toggle('enGuide', oui); document.body.classList.toggle('enGuide', oui); sec.hidden = !oui; };

  const ecrans = r => r ? ['choix', 'materiel', ...r.cablage.map((_, i) => 'fil' + i), 'programme', 'essai'] : ['choix'];
  const nomEcran = () => ecrans(recette())[etat.ecran] || 'choix';
  let minuteur = 0;

  function aller(n) {
    if (nomEcran() === 'essai' && port) $('connecter').click();   // on quitte l'essai : la carte est libérée pour le logiciel Arduino
    etat.ecran = n; sauver(); rendre(); window.scrollTo({ top: 0 });
  }
  function pied(suite, libelle, ok) {
    const p = el('div', { id: 'gdPied' });
    if (etat.ecran > 0) p.append(el('button', { id: 'gdRetour', textContent: '← Retour', onclick: () => aller(etat.ecran - 1) }));
    if (suite) p.append(el('button', { id: 'gdSuite', className: 'plein droite', textContent: libelle || 'C’est fait, suivant →', disabled: ok === false, onclick: suite }));
    return p;
  }

  function rendre() {
    clearInterval(minuteur);
    montrerGuide(true);
    if (etat.ecran >= ecrans(recette()).length) etat.ecran = 0;
    const r = recette(), nom = nomEcran();
    sec.textContent = '';
    $('titrePage').textContent = 'Guidez-moi'; document.title = 'Guidez-moi · Paillasse virtuelle';
    $('sousTitre').textContent = r && nom !== 'choix' ? r.titre + ' : un pas à la fois' : 'Une mesure avec Arduino, un pas à la fois';
    if (r && nom !== 'choix') {
      const partie = nom === 'materiel' ? 0 : nom.startsWith('fil') ? 1 : nom === 'programme' ? 2 : 3;
      sec.append(el('p', { id: 'gdFil', innerHTML: ['Matériel', 'Câblage' + (partie === 1 ? ' ' + (Number(nom.slice(3)) + 1) + '/' + r.cablage.length : ''), 'Programme', 'Essai', 'Votre page'].map((t, i) => i === partie ? '<span style="color:var(--bleu)">● ' + t + '</span>' : t).join(' › ') }));
    }
    if (nom === 'choix') choix();
    else if (nom === 'materiel') materiel(r);
    else if (nom.startsWith('fil')) cablage(r, Number(nom.slice(3)));
    else if (nom === 'programme') programme(r);
    else essai(r);
  }

  function choix() {
    sec.append(el('h2', { textContent: 'Que voulez-vous faire mesurer ?' }), el('p', { textContent: 'Aucune connaissance d’Arduino nécessaire. Comptez une vingtaine de minutes, carte et composants sous la main.' }));
    const g = el('div', { className: 'gdChoix' });
    for (const r of Recettes.RECETTES) {
      const b = el('button', { type: 'button', innerHTML: '<strong>' + esc(r.nom) + '</strong><span>' + esc(r.capteur) + '</span><span>' + esc(r.duree) + '</span>' });
      b.dataset.recette = r.id;
      b.onclick = () => { if (etat.recette !== r.id) etat.coches = []; etat.recette = r.id; aller(1); };
      g.append(b);
    }
    const autre = el('button', { type: 'button', innerHTML: '<strong>Autre chose</strong><span>J’ai déjà un montage et un programme qui envoie mes mesures.</span>', onclick: () => { location.href = location.pathname + '?creer=1'; } });
    autre.dataset.recette = 'autre';
    g.append(autre);
    sec.append(g);
  }

  function materiel(r) {
    sec.append(el('h2', { textContent: 'Préparez le matériel' }), el('p', { textContent: 'Cochez ce que vous avez devant vous.' }));
    const liste = el('div', { className: 'gdListe' });
    r.materiel.forEach((m, i) => {
      const k = el('input', { type: 'checkbox', checked: etat.coches.includes(i) });
      k.onchange = () => { etat.coches = k.checked ? [...etat.coches, i] : etat.coches.filter(x => x !== i); sauver(); maj(); };
      const l = el('label'); l.append(k); l.insertAdjacentHTML('beforeend', icone(m)); l.append(el('span', { textContent: m })); liste.append(l);
    });
    const manque = el('p', { className: 'petit' });
    const maj = () => { const n = r.materiel.length - etat.coches.length; manque.textContent = n ? 'Il manque quelque chose ? Demandez-le au laboratoire : ce sont des composants courants. Vous pouvez lire la suite sans tout avoir.' : 'Tout est là.'; };
    maj();
    sec.append(liste, manque);
    if (r.avertissement) sec.append(el('p', { className: 'gdNote', textContent: r.avertissement }));
    sec.append(el('p', { className: 'gdNote', textContent: 'Avant de câbler : laissez la carte débranchée de l’ordinateur.' }), pied(() => aller(etat.ecran + 1), 'Suivant →'));
  }

  function cablage(r, i) {
    const e = r.cablage[i];
    sec.append(el('h2', { textContent: e.titre }), el('p', { className: 'gdRassure', textContent: e.texte }));
    const img = el('img', { className: 'gdDessin', alt: 'Dessin du montage : ' + e.titre + '. La nouvelle pièce est en couleur, les précédentes en gris.' });
    const src = () => { img.src = 'experiences/dessins/' + r.id + '-' + (i + 1) + '-' + (etroit.matches ? 'etroit' : 'large') + '.svg?v=20261222b'; };
    src(); etroit.onchange = src;
    const d = el('details'); d.append(el('summary', { textContent: 'Pourquoi ?' }), el('p', { textContent: e.pourquoi }));
    const trou = p => p.startsWith('P:') ? 'la broche ' + p.slice(2) + ' de la carte' : 'le trou ' + p.replace(/^([a-j])/, '$1').toUpperCase();
    sec.append(img, el('p', { className: 'petit', textContent: 'Les points orange montrent où enfoncer : ' + trou(e.piece.a) + (e.piece.c ? ', ' + trou(e.piece.b) + ' et ' + trou(e.piece.c) : ' et ' + trou(e.piece.b)) + ' (lettre = ligne, chiffre = colonne).' }), d, pied(() => aller(etat.ecran + 1)));
  }

  function programme(r) {
    sec.append(el('h2', { textContent: 'Envoyez le programme dans la carte' }), el('p', { className: 'gdRassure', textContent: 'Le programme est prêt : rien à écrire, rien à modifier.' }));
    sec.append(el('ol', { innerHTML: '<li>Cliquez sur <strong>« Copier le programme »</strong> ci-dessous.</li><li>Ouvrez le logiciel <strong>Arduino IDE</strong> (gratuit), effacez tout ce qu’il affiche, puis collez (Ctrl + V).</li><li>Branchez la carte avec le câble USB. En haut du logiciel, choisissez <strong>Arduino Uno</strong> et son port.</li><li>Cliquez sur la flèche <strong>« Téléverser »</strong> et attendez « Téléversement terminé ».</li>' }));
    const pre = el('pre', { textContent: 'Chargement du programme…' });
    const copier = el('button', { id: 'gdCopier', className: 'plein', textContent: 'Copier le programme', disabled: true });
    copier.onclick = async () => {
      try { await navigator.clipboard.writeText(programmes[r.id]); toast('Programme copié : collez-le dans Arduino IDE (Ctrl + V).'); } catch {
        d.open = true; const s = window.getSelection(); s.selectAllChildren(pre); toast('Programme sélectionné : copiez-le avec Ctrl + C.');
      }
    };
    const d = el('details'); d.append(el('summary', { textContent: 'Voir le programme' }), pre);
    const montrer = () => { pre.textContent = programmes[r.id]; copier.disabled = false; };
    if (programmes[r.id]) montrer(); else charger(r).then(montrer).catch(() => { pre.textContent = 'Le programme n’a pas pu être chargé : rechargez la page.'; d.open = true; });
    sec.append(el('p', {}, copier), d,
      el('p', { className: 'petit', innerHTML: 'Jamais téléversé ? <a href="/?sim=463" target="_blank" rel="noopener">La simulation « brancher et téléverser »</a> le montre pas à pas, sans carte. Le logiciel se télécharge sur <a href="https://www.arduino.cc/en/software" target="_blank" rel="noopener">arduino.cc</a>.' }),
      pied(() => aller(etat.ecran + 1), 'C’est téléversé, on essaie →'));
    if (window.PromptIA) sec.insertBefore(window.PromptIA.bloc({
      titre: 'Adapter ce programme avec une IA (facultatif)',
      question: 'Que voulez-vous changer ?', exemple: 'ex. : une mesure toutes les 2 secondes, et une LED qui s’allume au-dessus d’un seuil',
      programme: () => programmes[r.id],
      montage: r.materiel.join(' ; ') + '\n' + r.cablage.map(e => '- ' + e.titre + ' (' + e.piece.a + ', ' + e.piece.b + (e.piece.c ? ', ' + e.piece.c : '') + ')').join('\n'),
      fixe: 't (s);' + r.colonne.nom + ' (' + r.colonne.unite + ')'
    }), sec.querySelector('#gdPied'));
  }
  const charger = r => fetch('programmes/' + r.programme + '.ino?t=20261222b').then(x => { if (!x.ok) throw new Error('programme'); return x.text(); }).then(t => { programmes[r.id] = t; return t; });

  function viderMesures() {
    essais = []; nbCol = 0; titresMemo = ''; nbIllisibles = 0; $('titres').value = ''; messages.length = 0;
    afficherMessages(); majColonnes(); demanderTrace();
  }

  function essai(r) {
    const serie = 'serial' in navigator;
    sec.append(el('h2', { textContent: 'On essaie' }));
    sec.append(el('p', { textContent: serie ? 'Dans le logiciel Arduino, fermez le « moniteur série » s’il est ouvert. Puis branchez la carte ici : dans la petite fenêtre, choisissez la carte et cliquez sur « Connexion ».' : 'Pour parler à la carte, il faut un ordinateur avec Google Chrome ou Microsoft Edge. Ouvrez cette page sur l’ordinateur.' }));
    let depuis = Date.now();
    const brancher = el('button', { id: 'gdBrancher', className: 'plein', textContent: 'Brancher la carte', hidden: !serie });
    brancher.onclick = () => { if (!port) { viderMesures(); depuis = Date.now(); } $('connecter').click(); };
    const feux = el('div'); feux.setAttribute('aria-live', 'polite');
    const noms = { carte: 'Carte trouvée', programme: 'Programme reconnu', valeur: 'Valeur plausible' };
    const lignes = {};
    for (const k of Object.keys(noms)) {
      const f = el('div', { className: 'gdFeu', innerHTML: '<i aria-hidden="true"></i><div><strong>' + noms[k] + '</strong><span></span></div>' });
      f.dataset.feu = k; lignes[k] = f; feux.append(f);
    }
    const grand = el('div', { id: 'gdValeur' });
    const p = pied(() => dernierePartie(r), 'Créer la page pour mes élèves →', false);
    const sans = el('button', { id: 'gdSans', className: 'discret', textContent: 'Continuer sans essai réussi', onclick: () => dernierePartie(r) });
    sec.append(el('p', {}, brancher), grand, feux);
    if (r.avertissement) sec.append(el('p', { className: 'gdNote', textContent: r.avertissement }));
    sec.append(p, el('p', {}, sans));
    let reussi = false, ouvert = false;
    const maj = () => {
      if (port && !ouvert) depuis = Date.now();
      ouvert = !!port;
      const valeurs = essais.flatMap(e => e.lignes).map(l => l.v[1]).filter(Number.isFinite);
      const tard = Date.now() - depuis > 6000;
      const f = Recettes.essai(r, { branchee: !!port, muette: tard && !lignesRecues, texteSeul: tard && lignesRecues >= 2 && !nbCol, illisible: nbIllisibles >= 3 && !valeurs.length, titres: titresMemo, nbColonnes: nbCol, valeurs });
      for (const k of Object.keys(noms)) {
        const x = f[k], n = lignes[k];
        if (n.dataset.etat === x.etat && n.querySelector('span').textContent === x.texte) continue;
        n.dataset.etat = x.etat; n.querySelector('i').textContent = x.etat === 'ok' ? '✓' : x.etat === 'non' ? '✕' : x.etat === 'action' ? '!' : '…'; n.querySelector('span').textContent = x.texte;
      }
      brancher.textContent = port ? 'Libérer la carte (pour téléverser)' : 'Brancher la carte';
      grand.textContent = port && f.programme.etat === 'ok' && valeurs.length ? valeurs[valeurs.length - 1].toFixed(r.decimales).replace('.', ',') + ' ' + r.colonne.unite : '';
      if (f.valeur.etat === 'ok') reussi = true;   // réussi une fois = acquis (la CTN refroidit après le pincement)
      p.querySelector('#gdSuite').disabled = !reussi; sans.hidden = reussi;
    };
    maj(); minuteur = setInterval(maj, 400);
    charger(r).catch(() => {});
  }

  // la dernière partie est celle de « J'ai mon montage » : noms, aperçu, part des élèves, lien, QR code, fiches
  async function dernierePartie(r) {
    clearInterval(minuteur);
    if (port) $('connecter').click();   // carte libérée ; les mesures reçues restent pour l'exemple
    if (!programmes[r.id]) await charger(r).catch(() => {});
    montrerGuide(false);
    window.GUIDE = {
      brouillon: Recettes.brouillon(r, programmes[r.id]),
      retour: () => { location.reload(); },
      recommencer: () => { etat = { recette: null, ecran: 0, coches: [] }; sauver(); location.reload(); }
    };
    document.body.appendChild(el('script', { src: 'experiences/assistant-prof.js?v=20261222c' }));
  }

  rendre();
})();
