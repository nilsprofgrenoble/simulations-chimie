// Fiche d'expérience portée par le LIEN (V1 « J'ai mon montage »).
//   arduino-direct.html#f=<fiche>   : lien des élèves (page habituelle, fiche du collègue)
//   arduino-direct.html#c=<fiche>   : copie modifiable (ouvre l'assistant, tout pré-rempli : noms, boutons, matériel, câblage, programme)
// Après le « # » : rien n'est envoyé au serveur, rien n'est stocké, pas de compte.
// Format : « <version><z|u>.<données> » : version 1 ; z = JSON compressé (deflate brut) puis base64url, u = JSON seul en base64url.
// La fiche lue dans un lien n'est JAMAIS utilisée telle quelle : valider() la reconstruit champ par champ (texte seulement, longueurs
// maximales, aucun HTML, aucun nom de fichier), et tout ce qui n'est pas prévu est ignoré.
// Utilisable dans le navigateur (window.FicheLien) et dans Node (module.exports) pour les tests.
/* global module */
(function (racine) {
  'use strict';

  const VERSION = 1;
  const LIMITE_QR = 1500;          // longueur maximale d'un lien pour proposer un QR code lisible sur une feuille A4
  const LIMITE_LIEN = 9000;        // au-delà, le lien est refusé (abîmé ou malveillant)
  const LIMITE_JSON = 24000;       // taille maximale du JSON décompressé (protection contre les bombes de décompression)
  const VITESSES = [9600, 19200, 38400, 57600, 115200];
  const FINS = ['aucune', 'nl', 'crnl'];
  const PARTS = ['pret', 'axes', 'etalonnage'];
  const MAX = { titre: 60, sousTitre: 140, niveau: 30, nom: 30, unite: 12, code: 16, bouton: 40, colonnes: 8, boutons: 6, lignes: 120, note: 600, programme: 4000 };

  // ---------- nettoyage du texte : jamais de caractères de contrôle, ni de « ; » (séparateur des colonnes), ni de « < > » ----------
  const propre = (t, max, avecLignes) => {
    let s = typeof t === 'string' ? t : (typeof t === 'number' && isFinite(t) ? String(t) : '');
    // eslint-disable-next-line no-control-regex
    s = s.replace(avecLignes ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g : /[\u0000-\u001f\u007f-\u009f]/g, '');
    if (!avecLignes) s = s.replace(/[<>]/g, '').replace(/\s+/g, ' ');   // textes courts : jamais de balise ; notes et programme : « < » et « > » restent (C++), la page n'affiche que du texte
    return s.trim().slice(0, max);
  };
  const nomPropre = (t, max) => propre(t, max).replace(/;/g, ',');
  const codePropre = t => (typeof t === 'string' ? t : '').replace(/[^\x20-\x7e]/g, '').slice(0, MAX.code);   // commande envoyée à la carte : caractères ASCII imprimables seulement
  const nombre = x => (typeof x === 'number' && isFinite(x) && Math.abs(x) < 1e9) ? x : null;
  const arrondi = x => Number(Number(x).toPrecision(4));

  // ---------- fiche de lien (« L ») : forme interne, toujours propre ----------
  function valider(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    const L = { titre: propre(o.t, MAX.titre) || 'Expérience connectée', sousTitre: propre(o.s, MAX.sousTitre), niveau: propre(o.n, MAX.niveau) };
    L.vitesse = VITESSES.includes(o.b) ? o.b : 9600;
    L.fin = FINS.includes(o.f) ? o.f : 'aucune';
    L.colonnes = (Array.isArray(o.c) ? o.c : []).slice(0, MAX.colonnes).map((c, i) => {
      c = Array.isArray(c) ? c : [];
      return { nom: nomPropre(c[0], MAX.nom) || 'Mesure ' + (i + 1), unite: nomPropre(c[1], MAX.unite), masquee: c[2] === 1, droite: c[3] === 1 };
    });
    L.boutons = (Array.isArray(o.k) ? o.k : []).slice(0, MAX.boutons).map(b => {
      b = Array.isArray(b) ? b : [];
      const code = codePropre(b[0]);
      return code ? { code, nom: nomPropre(b[1], MAX.bouton) || code } : null;
    }).filter(Boolean);
    L.part = o.p === 'a' ? 'axes' : o.p === 'e' ? 'etalonnage' : 'pret';
    L.etal = null;
    if (L.part === 'etalonnage') {
      const e = Array.isArray(o.e) ? o.e : [];
      const i = Number.isInteger(e[0]) && e[0] >= 0 && e[0] < L.colonnes.length ? e[0] : 0;
      if (L.colonnes.length) L.etal = { i, nom: nomPropre(e[1], MAX.nom) || 'Grandeur', unite: nomPropre(e[2], MAX.unite) };
      else L.part = 'pret';
    }
    L.exemple = null;
    if (Array.isArray(o.x) && Array.isArray(o.x[1])) {
      const dt = nombre(o.x[0]);
      const nCol = L.colonnes.filter(c => !c.masquee).length || L.colonnes.length;
      const lignes = o.x[1].slice(0, MAX.lignes).map(r => Array.isArray(r) && r.length && r.length <= MAX.colonnes ? r.map(nombre) : null).filter(r => r && r.every(v => v !== null) && (!nCol || r.length === nCol));
      if (lignes.length >= 2) L.exemple = { dt: dt !== null && dt > 0 ? dt : 1, lignes };
    }
    // notes et programme : seulement dans la copie modifiable (clé « c »)
    L.matos = propre(o.m, MAX.note, true); L.cablage = propre(o.w, MAX.note, true); L.vigilance = propre(o.r, MAX.note, true);
    L.programme = propre(o.g, MAX.programme, true);
    return L;
  }

  // forme courte (celle qui part dans le lien) ; copie = true : avec les notes et le programme
  function compacter(L, copie) {
    const o = { v: VERSION, t: L.titre };
    if (L.sousTitre) o.s = L.sousTitre;
    if (L.niveau) o.n = L.niveau;
    if (L.vitesse !== 9600) o.b = L.vitesse;
    o.f = L.fin;
    o.c = L.colonnes.map(c => c.droite ? [c.nom, c.unite, c.masquee ? 1 : 0, 1] : c.masquee ? [c.nom, c.unite, 1] : c.unite ? [c.nom, c.unite] : [c.nom]);
    if (L.boutons.length) o.k = L.boutons.map(b => [b.code, b.nom]);
    if (L.part === 'axes') o.p = 'a';
    if (L.part === 'etalonnage' && L.etal) { o.p = 'e'; o.e = [L.etal.i, L.etal.nom, L.etal.unite]; }
    if (L.exemple) o.x = [Number(Number(L.exemple.dt).toPrecision(3)), L.exemple.lignes.map(r => r.map(arrondi))];
    if (copie) {
      if (L.matos) o.m = L.matos; if (L.cablage) o.w = L.cablage; if (L.vigilance) o.r = L.vigilance; if (L.programme) o.g = L.programme;
    }
    return o;
  }

  // fiche pour le moteur de la page (arduino-direct.html) : mêmes champs que les fiches du catalogue, + « lien: true »
  function versFiche(L) {
    const visibles = L.colonnes.filter(c => !c.masquee);
    const lab = c => c.unite ? c.nom + ' (' + c.unite + ')' : c.nom;
    const f = {
      lien: true, titre: L.titre, sousTitre: L.sousTitre || 'Mesures en direct d’une carte Arduino', niveau: L.niveau, vitesse: L.vitesse, fin: L.fin,
      colonnes: visibles.map(lab).join(';'), masquees: L.colonnes.map((c, i) => c.masquee ? i : -1).filter(i => i >= 0),
      droite: visibles.map((c, i) => c.droite ? i : -1).filter(i => i >= 0),   // numéros (parmi les colonnes montrées) tracés sur l'axe de droite
      boutons: L.boutons.map(b => ({ code: b.code, nom: b.nom })), partEleve: L.part, evenements: [], programmes: []
    };
    if (L.part === 'etalonnage' && L.etal) {
      const x = L.colonnes[L.etal.i];
      f.etalonnage = { generique: true, x: { nom: x.nom, unite: x.unite }, y: { nom: L.etal.nom, unite: L.etal.unite } };
    }
    if (L.exemple) { f.exemple = { dt: L.exemple.dt, lignes: L.exemple.lignes }; f.demo = 'exemple'; }
    return f;
  }

  function empreinte(L) {   // courte empreinte (FNV-1a) : sépare les données enregistrées de deux fiches différentes
    const s = JSON.stringify(compacter(L, false)); let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }

  // ---------- base64url ----------
  function versB64(octets) {
    let s = ''; for (let i = 0; i < octets.length; i += 8192) s += String.fromCharCode.apply(null, octets.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function deB64(t) {
    if (!/^[A-Za-z0-9_-]*$/.test(t)) throw new Error('caractères');
    const b = atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4));
    const o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i);
    return o;
  }

  // ---------- décompression (deflate brut, RFC 1951), synchrone : la page lit sa fiche avant de démarrer ----------
  const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const ORDRE = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  function huffman(longueurs, n) {
    const count = new Uint16Array(16), symbol = new Uint16Array(n), offs = new Uint16Array(16);
    for (let i = 0; i < n; i++) count[longueurs[i]]++;
    for (let i = 1; i < 15; i++) offs[i + 1] = offs[i] + count[i];
    for (let i = 0; i < n; i++) if (longueurs[i]) symbol[offs[longueurs[i]]++] = i;
    return { count, symbol };
  }
  let FIXE = null;
  function inflate(src, limite) {
    let sortie = new Uint8Array(1024), n = 0, p = 0, tampon = 0, nb = 0;
    const bits = k => {
      while (nb < k) { if (p >= src.length) throw new Error('fin'); tampon |= src[p++] << nb; nb += 8; }
      const v = tampon & ((1 << k) - 1); tampon >>>= k; nb -= k; return v;
    };
    const decoder = h => {
      let code = 0, first = 0, index = 0;
      for (let len = 1; len <= 15; len++) {
        code |= bits(1);
        const c = h.count[len];
        if (code - c < first) return h.symbol[index + (code - first)];
        index += c; first += c; first <<= 1; code <<= 1;
      }
      throw new Error('code');
    };
    const ecrire = b => {
      if (n >= limite) throw new Error('trop grand');
      if (n >= sortie.length) { const s = new Uint8Array(Math.min(limite, sortie.length * 2)); s.set(sortie); sortie = s; }
      sortie[n++] = b;
    };
    const bloc = (lit, dist) => {
      for (;;) {
        const s = decoder(lit);
        if (s < 256) ecrire(s);
        else if (s === 256) return;
        else {
          const i = s - 257; if (i >= 29) throw new Error('longueur');
          const len = LBASE[i] + bits(LEXT[i]);
          const j = decoder(dist); if (j >= 30) throw new Error('distance');
          const d = DBASE[j] + bits(DEXT[j]);
          if (d > n) throw new Error('distance');
          for (let k = 0; k < len; k++) ecrire(sortie[n - d]);
        }
      }
    };
    let dernier;
    do {
      dernier = bits(1);
      const type = bits(2);
      if (type === 0) {
        tampon = 0; nb = 0;
        if (p + 4 > src.length) throw new Error('fin');
        const len = src[p] | (src[p + 1] << 8), nlen = src[p + 2] | (src[p + 3] << 8); p += 4;
        if ((len ^ 0xffff) !== nlen || p + len > src.length) throw new Error('bloc');
        for (let k = 0; k < len; k++) ecrire(src[p++]);
      } else if (type === 1) {
        if (!FIXE) {
          const l = new Uint8Array(288); for (let i = 0; i < 288; i++) l[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
          FIXE = { lit: huffman(l, 288), dist: huffman(new Uint8Array(30).fill(5), 30) };
        }
        bloc(FIXE.lit, FIXE.dist);
      } else if (type === 2) {
        const nlen = bits(5) + 257, ndist = bits(5) + 1, ncode = bits(4) + 4;
        if (nlen > 286 || ndist > 30) throw new Error('table');
        const lc = new Uint8Array(19); for (let i = 0; i < ncode; i++) lc[ORDRE[i]] = bits(3);
        const hc = huffman(lc, 19), l = new Uint8Array(nlen + ndist);
        for (let i = 0; i < nlen + ndist;) {
          const s = decoder(hc);
          if (s < 16) l[i++] = s;
          else {
            let prec = 0, rep;
            if (s === 16) { if (!i) throw new Error('table'); prec = l[i - 1]; rep = 3 + bits(2); } else if (s === 17) rep = 3 + bits(3); else rep = 11 + bits(7);
            if (i + rep > nlen + ndist) throw new Error('table');
            while (rep--) l[i++] = prec;
          }
        }
        bloc(huffman(l.subarray(0, nlen), nlen), huffman(l.subarray(nlen), ndist));
      } else throw new Error('type');
    } while (!dernier);
    return sortie.subarray(0, n);
  }

  // ---------- compression (navigateur ou Node récent) : asynchrone, utilisée seulement pour fabriquer un lien ----------
  async function compresser(octets) {
    const cs = new CompressionStream('deflate-raw');
    const w = cs.writable.getWriter(); w.write(octets); w.close();
    return new Uint8Array(await new Response(cs.readable).arrayBuffer());
  }
  async function ecrire(L, copie) {
    const json = new TextEncoder().encode(JSON.stringify(compacter(L, !!copie)));
    if (typeof CompressionStream === 'function') {
      try { return VERSION + 'z.' + versB64(await compresser(json)); } catch { /* repli : sans compression */ }
    }
    return VERSION + 'u.' + versB64(json);
  }
  // valeur du « #f= » ou « #c= » → fiche propre, ou null si le lien est incomplet, abîmé ou trop grand
  function lire(valeur) {
    try {
      if (typeof valeur !== 'string' || valeur.length > LIMITE_LIEN) return null;
      const m = /^(\d+)([zu])\.([A-Za-z0-9_-]+)$/.exec(valeur);
      if (!m || Number(m[1]) !== VERSION) return null;
      const octets = deB64(m[3]);
      const json = m[2] === 'z' ? inflate(octets, LIMITE_JSON) : octets;
      if (json.length > LIMITE_JSON) return null;
      return valider(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(json)));
    } catch { return null; }
  }
  // fragment de l'adresse (location.hash) → { mode: 'eleve' | 'copie', L, fiche, empreinte } | { invalide: true } | null (pas de fiche dans le lien)
  function depuisAdresse(hash) {
    const p = new URLSearchParams(String(hash || '').replace(/^#/, ''));
    const mode = p.has('f') ? 'eleve' : p.has('c') ? 'copie' : null;
    if (!mode) return null;
    const L = lire(p.get(mode === 'eleve' ? 'f' : 'c'));
    if (!L) return { invalide: true, mode };
    return { mode, L, fiche: versFiche(L), empreinte: empreinte(L) };
  }
  // réduit l'exemple (un point sur deux, en gardant le premier et le dernier) jusqu'à ce que le lien tienne dans la limite
  async function lienEleve(L, base) {
    let courant = L, lien = base + '#f=' + await ecrire(courant, false), reduit = false;
    while (lien.length > LIMITE_QR && courant.exemple && courant.exemple.lignes.length > 8) {
      const a = courant.exemple.lignes, m = Math.max(8, Math.floor(a.length * 0.75)), nv = [];
      for (let i = 0; i < m; i++) nv.push(a[Math.round(i * (a.length - 1) / (m - 1))]);
      courant = { ...courant, exemple: { ...courant.exemple, lignes: nv } }; reduit = true;
      lien = base + '#f=' + await ecrire(courant, false);
    }
    return { lien, L: courant, reduit, qr: lien.length <= LIMITE_QR };
  }

  const API = { VERSION, LIMITE_QR, LIMITE_LIEN, MAX, valider, compacter, versFiche, empreinte, ecrire, lire, depuisAdresse, lienEleve, inflate, versB64, deB64 };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.FicheLien = API;
})(typeof window !== 'undefined' ? window : globalThis);
