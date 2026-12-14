// Carte Arduino simulée (Web Serial) pour tester la page « Arduino en direct ».
// Usage : window.__installerCarte({ programme: 'A'|'B'|'A0'|'B0'|'titrateur', pasMs: 120, ... })
// A / B  : programmes « Paillasse » (t, seuils ou consigne, T, Chauffage (0/1), ligne de titres)
// A0 / B0: programmes ORIGINAUX du TP (sans temps, sans titres : « 33.5,T » ou « 32,35,T »)
(function () {
  window.__installerCarte = function (opt) {
    opt = opt || {};
    const prog = opt.programme || 'B';
    const pasMs = opt.pasMs || 120;            // 1 mesure simulée (2 s réelles) toutes les pasMs ms
    const consigne = opt.consigne || 33.5, bas = opt.bas || 32, haut = opt.haut || 35;
    const enc = new TextEncoder();
    let file = [], attente = null, minuteur = null, ouvert = false;
    const pousserOctets = b => { if (attente) { const r = attente; attente = null; r({ value: b, done: false }); } else file.push(b); };
    const pousser = txt => { const b = enc.encode(txt); if (attente) { const r = attente; attente = null; r({ value: b, done: false }); } else file.push(b); };
    const ligne = s => pousser(s + '\r\n');

    // modèle thermique simple : chauffe 0,10 °C/s, pertes 0,006·(T − 20), capteur en retard (constante 6 s)
    let Tvrai = 24, Tmes = 24, chauffe = false, t = 0;
    function mesureRegul() {
      for (let k = 0; k < 2; k++) { Tvrai += (chauffe ? 0.10 : 0) - 0.006 * (Tvrai - 20); Tmes += (Tvrai - Tmes) / 6; }
      t += 2;
      const T = Math.round(Tmes * 100) / 100;
      if (prog === 'A' || prog === 'A0') chauffe = T < consigne;
      else { if (T < bas) chauffe = true; if (T > haut) chauffe = false; }
      const c = chauffe ? 1 : 0;
      if (prog === 'A0') ligne(consigne.toFixed(2) + ',' + T.toFixed(2));
      else if (prog === 'B0') ligne(bas.toFixed(2) + ',' + haut.toFixed(2) + ',' + T.toFixed(2));
      else if (prog === 'A') ligne(t + ';' + consigne.toFixed(1) + ';' + T.toFixed(2) + ';' + c);
      else ligne(t + ';' + bas.toFixed(1) + ';' + haut.toFixed(1) + ';' + T.toFixed(2) + ';' + c);
    }
    // titrateur : « 2 » lance un titrage classique (V ; E), « 0 » arrête
    let V = 0, titre = false;
    function mesureTitrage() {
      if (!titre) return;
      V += 0.5; const E = 0.4 + 0.5 / (1 + Math.exp(-(V - 10) * 1.4)) + (Math.random() - .5) * 0.004;
      ligne(V.toFixed(1) + ';' + E.toFixed(3)); if (V >= 16) { titre = false; ligne('Titrage terminé'); }
    }
    function demarrer() {
      if (opt.lignes) {    // rejeu : lignes déjà produites (ex. par le vrai programme .ino compilé sur PC)
        let k = 0, dep = opt.lignes.slice(), pause = 0;    // « #attendre 1500 » dans la liste = silence de 1500 ms (carte qui redémarre)
        setTimeout(() => { minuteur = setInterval(() => {
          if (pause > 0) { pause -= pasMs; return; }
          if (k < dep.length) { const m = /^#attendre (\d+)$/.exec(dep[k]); if (m) { pause = Number(m[1]); k++; } else if (dep[k].startsWith('#hex ')) { pousserOctets(new Uint8Array(dep[k++].slice(5).trim().split(/\s+/).map(h => parseInt(h, 16)))); } else if (dep[k].startsWith('#brut ')) { pousser(dep[k++].slice(6)); } else ligne(dep[k++]); }
        }, pasMs); }, 300);
        return;
      }
      if (opt.muette) return;   // carte qui n'envoie rien
      if (opt.charabia) { setTimeout(() => { minuteur = setInterval(() => pousserOctets(new Uint8Array([0xff, 0xfe, 0x80, 0xe0, 0x0d, 0x0a])), pasMs); }, 300); return; }
      setTimeout(() => {   // la carte redémarre à l'ouverture du port
        if (prog === 'A' || prog === 'B') ligne(prog === 'A' ? 't (s);Consigne (°C);T (°C);Chauffage (0/1)' : 't (s);Seuil bas (°C);Seuil haut (°C);T (°C);Chauffage (0/1)');
        if (prog === 'titrateur') ligne('Titrateur prêt. Envoyez 2 pour un titrage classique, 0 pour arrêter.');
        minuteur = setInterval(() => { if (prog === 'titrateur') mesureTitrage(); else mesureRegul(); }, pasMs);
      }, 300);
    }
    const port = {
      readable: { getReader() { return {
        read() { return file.length ? Promise.resolve({ value: file.shift(), done: false }) : new Promise(r => { attente = r; }); },
        cancel() { if (attente) { const r = attente; attente = null; r({ done: true }); } ouvert = false; return Promise.resolve(); },
        releaseLock() {} }; } },
      writable: { getWriter() { return {
        write(d) { const s = new TextDecoder().decode(d).trim(); window.__envoyes = (window.__envoyes || []).concat(s);
          if (prog === 'titrateur') { if (s === '0') { titre = false; ligne('Arrêt'); } else { V = 0; titre = true; ligne('Titrage classique'); } } return Promise.resolve(); },
        releaseLock() {} }; } },
      async open() { ouvert = true; file = []; demarrer(); },
      async close() { clearInterval(minuteur); }
    };
    const serial = { requestPort: async () => port, getPorts: async () => [], addEventListener() {} };
    Object.defineProperty(navigator, 'serial', { value: serial, configurable: true });
    window.__carte = { arreter() { clearInterval(minuteur); } };
    return 'carte simulée installée : ' + prog;
  };
})();
