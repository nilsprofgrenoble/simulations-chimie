// Schémas des montages (SVG) des expériences connectées, animés par les dernières mesures.
// MONTAGES.<id>.svg() : le dessin ; MONTAGES.<id>.maj(racine, etat) : met à jour lampe, relais, afficheurs…
// Les éléments sont nommés par le matériel (thermistance, relais, lampe…), jamais par leur rôle dans la boucle
// (capteur, actionneur, grandeur réglée…) : identifier ces rôles est une question du TP.
(function () {
  const fr = (x, d) => (x === null || x === undefined || !Number.isFinite(x)) ? '—' : x.toFixed(d).replace('.', ',');
  const ordinateur = `
    <g aria-hidden="true">
      <rect x="26" y="70" width="80" height="52" rx="5" fill="#1c2430"/>
      <rect x="31" y="75" width="70" height="42" rx="2" fill="#24344a"/>
      <polyline points="35,108 45,104 53,92 61,98 69,86 77,95 85,84 95,90" fill="none" stroke="#74c0fc" stroke-width="2"/>
      <path d="M18 124 H114 L120 133 H12 Z" fill="#adb5bd"/>
      <text x="66" y="150" class="et">ordinateur</text><text x="66" y="163" class="et2">(cette page)</text>
    </g>`;
  const arduino = (pins) => `
    <path d="M114 106 C 130 106, 132 106, 146 106" stroke="#495057" stroke-width="4" fill="none"/>
    <rect x="146" y="62" width="154" height="110" rx="8" fill="#00878f"/>
    <rect x="140" y="96" width="14" height="22" rx="2" fill="#ced4da" stroke="#868e96"/>
    <rect x="160" y="70" width="128" height="94" rx="5" fill="#0b6c73" stroke="#63c7cd" stroke-width="1.2"/>
    <text x="224" y="110" class="carte">Arduino</text><text x="224" y="126" class="carte2">+ Base Shield</text>
    ${pins.map(([y, nom]) => `<circle cx="300" cy="${y}" r="4.5" fill="#f8f9fa" stroke="#0b6c73"/><text x="290" y="${y + 4}" class="pin">${nom}</text>`).join('')}`;
  const style = `<style>
    .et{font:600 12.5px system-ui,Arial;fill:#1c2430;text-anchor:middle}.et2{font:11px system-ui,Arial;fill:#5b6675;text-anchor:middle}
    .carte{font:700 15px system-ui,Arial;fill:#fff;text-anchor:middle}.carte2{font:11px system-ui,Arial;fill:#d3f9fb;text-anchor:middle}
    .pin{font:700 10.5px system-ui,Arial;fill:#e6fcf5;text-anchor:end}.note{font:italic 10.5px system-ui,Arial;fill:#8a94a1;text-anchor:start}
    .aff{font:700 22px ui-monospace,Consolas,monospace;fill:#8ce99a;text-anchor:middle}.affN{font:600 10px system-ui,Arial;fill:#adb5bd;text-anchor:start}
    .fil{fill:none;stroke-linecap:round;stroke-linejoin:round}
    .anim{transition:opacity .35s, fill .35s, stroke .35s}
  </style>`;

  const MONTAGES = {};

  // ---------------- régulation de température ----------------
  MONTAGES.regulation = {
    svg() {
      return `<svg viewBox="0 0 800 232" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schéma du montage : carte Arduino, résistance r et thermistance, relais, alimentation 12 V et lampe dans l'enceinte">${style}
      <defs>
        <radialGradient id="mgGHalo"><stop offset="0" stop-color="#ffd43b" stop-opacity=".95"/><stop offset=".45" stop-color="#ffa94d" stop-opacity=".45"/><stop offset="1" stop-color="#ffa94d" stop-opacity="0"/></radialGradient>
        <linearGradient id="mgGVerre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8fbff"/><stop offset="1" stop-color="#e7eef6"/></linearGradient>
        <radialGradient id="mgGChaud" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#ffe3e3"/><stop offset="1" stop-color="#ffe3e3" stop-opacity="0"/></radialGradient>
      </defs>
      ${ordinateur}
      ${arduino([[84, 'A0'], [148, 'D7']])}
      <!-- pont diviseur : r puis la thermistance dans l'enceinte -->
      <path class="fil" d="M300 84 H350" stroke="#1c2430" stroke-width="2"/>
      <rect x="350" y="76" width="46" height="16" fill="#fff" stroke="#1c2430" stroke-width="2"/>
      <text x="373" y="69" class="et">r = 10 kΩ</text>
      <path class="fil" d="M396 84 H470 V10 H722 V86" stroke="#1c2430" stroke-width="2"/>
      <!-- enceinte -->
      <rect x="560" y="22" width="222" height="196" rx="14" fill="url(#mgGVerre)" stroke="#8aa1b5" stroke-width="2"/>
      <rect id="mgFondChaud" class="anim" x="562" y="24" width="218" height="192" rx="13" fill="url(#mgGChaud)" opacity="0"/>
      <text x="574" y="208" class="et" style="text-anchor:start;fill:#5b6675">enceinte</text>
      <circle cx="722" cy="94" r="7" fill="#1c2430"/>
      <text x="722" y="118" class="et2">thermistance</text>
      <rect x="590" y="40" width="112" height="48" rx="7" fill="#1c2430"/>
      <text x="598" y="53" class="affN">T mesurée (°C)</text>
      <text id="mgT" x="646" y="80" class="aff">—</text>
      <!-- relais -->
      <path class="fil" d="M300 148 H350" stroke="#1c2430" stroke-width="2"/>
      <rect x="350" y="124" width="92" height="72" rx="7" fill="#2f6fb3"/>
      <text x="396" y="141" class="carte" style="font-size:13px">relais</text>
      <rect x="360" y="150" width="72" height="34" rx="4" fill="#fff"/>
      <circle cx="372" cy="170" r="3.5" fill="#1c2430"/><circle cx="418" cy="170" r="3.5" fill="#1c2430"/>
      <text x="372" y="181" class="et2" style="font-size:9px">C</text><text x="418" y="181" class="et2" style="font-size:9px">NO</text>
      <line id="mgBras" x1="372" y1="170" x2="417" y2="170" stroke="#1c2430" stroke-width="3" stroke-linecap="round" transform="rotate(-24 372 170)" style="transition:transform .15s"/>
      <text id="mgRelais" x="396" y="212" class="et2">—</text>
      <!-- alimentation 12 V -->
      <rect x="460" y="168" width="64" height="40" rx="6" fill="#495057"/>
      <text x="492" y="193" class="carte" style="font-size:14px">12 V</text>
      <!-- circuit de puissance : + → C ; NO → lampe → − -->
      <g id="mgCircuit" class="anim" stroke="#adb5bd" stroke-width="2.6">
        <path class="fil" d="M372 170 V226 H470 V208"/>
        <path class="fil" d="M418 170 H452 V132 H600 V200 H643 V188"/>
        <path class="fil" d="M657 188 V226 H514 V208"/>
      </g>
      <!-- lampe -->
      <circle id="mgHalo" class="anim" cx="650" cy="160" r="58" fill="url(#mgGHalo)" opacity="0"/>
      <g id="mgChaleur" class="anim" opacity="0" stroke="#ff8787" stroke-width="2" fill="none" stroke-linecap="round">
        <path d="M630 128 q5 -6 0 -12 q-5 -6 0 -12"/><path d="M650 124 q5 -6 0 -12 q-5 -6 0 -12"/><path d="M670 128 q5 -6 0 -12 q-5 -6 0 -12"/>
      </g>
      <circle id="mgBulbe" class="anim" cx="650" cy="158" r="20" fill="#f1f3f5" stroke="#868e96" stroke-width="2"/>
      <path d="M642 166 l4 -10 l4 8 l4 -8 l4 10" fill="none" stroke="#868e96" stroke-width="1.6"/>
      <rect x="641" y="177" width="18" height="12" rx="2" fill="#adb5bd"/>
      <text x="700" y="166" class="et2" style="text-anchor:start">lampe</text><text x="700" y="179" class="et2" style="text-anchor:start">12 V · 25 W</text>
      <text x="20" y="20" class="note">Schéma simplifié : l’alimentation de la carte et du pont diviseur n’est pas dessinée.</text>
    </svg>`;
    },
    // etat : { T, chauffe (1, 0 ou null si le programme ne l'envoie pas) }
    maj(r, etat) {
      const q = id => r.querySelector('#' + id);
      if (!q('mgT')) return;
      q('mgT').textContent = fr(etat.T, 2);
      const on = etat.chauffe === 1, connu = etat.chauffe === 0 || etat.chauffe === 1;
      q('mgBras').setAttribute('transform', on ? 'rotate(0 372 170)' : 'rotate(-24 372 170)');
      q('mgRelais').textContent = !connu ? '—' : on ? 'contact fermé' : 'contact ouvert';
      q('mgCircuit').setAttribute('stroke', on ? '#f08c00' : '#adb5bd');
      q('mgHalo').setAttribute('opacity', on ? '1' : '0');
      q('mgChaleur').setAttribute('opacity', on ? '.9' : '0');
      q('mgFondChaud').setAttribute('opacity', on ? '1' : '0');
      q('mgBulbe').setAttribute('fill', on ? '#ffe066' : '#f1f3f5');
      q('mgBulbe').setAttribute('stroke', on ? '#f59f00' : '#868e96');
    },
    // lire les dernières valeurs dans une ligne de mesures (noms des colonnes)
    etat(noms, v) {
      const iT = noms.findIndex(n => /^\s*T\b/.test(n) || /temp/i.test(n));
      const iC = noms.findIndex(n => /0\s*\/\s*1/.test(n));
      const T = iT >= 0 ? v[iT] : v[v.length - 1];
      return { T, chauffe: iC >= 0 ? (v[iC] ? 1 : 0) : null };
    }
  };

  // ---------------- titrateur automatique ----------------
  // ph = false : suivi potentiométrique (électrodes de platine et de référence, afficheur E) ;
  // ph = true : suivi pH-métrique (électrode de pH combinée reliée au module pH, afficheur pH, pas d'indicateur coloré).
  const titrateur = ph => ({
    svg() {
      return `<svg viewBox="0 0 800 232" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ph ? 'Schéma du montage : carte Arduino, module pH, pompe, flacon de solution titrante, bécher sur agitateur et électrode de pH' : 'Schéma du montage : carte Arduino, pompe, flacon de solution titrante, bécher sur agitateur et électrodes'}">${style}
      ${ordinateur}
      ${arduino([[84, ph ? 'pH' : 'E'], [148, 'pompe']])}
      <!-- flacon de solution titrante -->
      <path d="M372 30 h26 v14 l14 16 v52 a6 6 0 0 1 -6 6 h-42 a6 6 0 0 1 -6 -6 v-52 l14 -16 z" fill="#fff" stroke="#495057" stroke-width="2"/>
      <path d="M360 74 h52 v38 a6 6 0 0 1 -6 6 h-40 a6 6 0 0 1 -6 -6 z" fill="#9c36b5" opacity=".85"/>
      <text x="386" y="138" class="et">solution</text><text x="386" y="151" class="et2">titrante</text>
      <!-- tuyau, pompe péristaltique -->
      <path class="fil" d="M392 104 V20 H448 V60" stroke="#adb5bd" stroke-width="4"/>
      <path class="fil" d="M448 60 A32 32 0 0 0 512 60" stroke="#adb5bd" stroke-width="4"/>
      <path class="fil" d="M512 60 V20 H640 V118" stroke="#adb5bd" stroke-width="4"/>
      <circle cx="480" cy="60" r="32" fill="#e9ecef" stroke="#495057" stroke-width="2"/>
      <g id="mgRotor" style="transform-origin:480px 60px">
        <line x1="480" y1="40" x2="480" y2="80" stroke="#495057" stroke-width="3"/><line x1="460" y1="60" x2="500" y2="60" stroke="#495057" stroke-width="3"/>
        <circle cx="480" cy="40" r="5" fill="#868e96"/><circle cx="480" cy="80" r="5" fill="#868e96"/><circle cx="460" cy="60" r="5" fill="#868e96"/><circle cx="500" cy="60" r="5" fill="#868e96"/>
      </g>
      <text x="480" y="110" class="et">pompe</text>
      <path class="fil" d="M300 148 H480 V92" stroke="#1c2430" stroke-width="2"/>
      <!-- bécher, agitateur, électrodes -->
      <circle id="mgGoutte" class="anim" cx="640" cy="126" r="3.5" fill="#9c36b5" opacity="0"/>
      <rect id="mgLiquide" class="anim" x="602" y="150" width="96" height="44" fill="#ebfbee"/>
      <path d="M598 118 V194 a6 6 0 0 0 6 6 h88 a6 6 0 0 0 6 -6 V118" fill="none" stroke="#495057" stroke-width="2.4"/>
      <rect x="630" y="186" width="22" height="5" rx="2.5" fill="#f8f9fa" stroke="#868e96"/>
      <rect x="584" y="202" width="130" height="22" rx="5" fill="#495057"/><text x="649" y="217" class="carte" style="font-size:11px">agitateur</text>
      <rect x="666" y="96" width="12" height="86" rx="5" fill="#dee2e6" stroke="#868e96"/>
      <path class="fil" d="M672 96 V8 H320 V84 H300" stroke="#1c2430" stroke-width="2"/>
      ${ph ? `<text x="704" y="118" class="et2" style="text-anchor:start">électrode</text><text x="704" y="131" class="et2" style="text-anchor:start">de pH</text>
      <rect x="520" y="0" width="84" height="17" rx="4" fill="#1c2430"/><text x="562" y="12.5" class="carte2" style="font-size:10.5px">module pH</text>` : '<text x="690" y="128" class="et2" style="text-anchor:start">électrodes</text>'}
      <text x="592" y="160" class="et2" style="text-anchor:end">bécher</text>
      <!-- afficheurs -->
      <rect x="716" y="34" width="78" height="44" rx="7" fill="#1c2430"/><text x="723" y="47" class="affN">V (mL)</text><text id="mgV" x="755" y="71" class="aff" style="font-size:19px">—</text>
      <rect x="716" y="140" width="78" height="44" rx="7" fill="#1c2430"/><text x="723" y="153" class="affN">${ph ? 'pH' : 'E (V)'}</text><text id="mgE" x="755" y="177" class="aff" style="font-size:19px">—</text>
      <text x="20" y="214" class="note">Schéma simplifié : alimentations non dessinées.</text>
    </svg>`;
    },
    maj(r, etat) {
      const q = id => r.querySelector('#' + id);
      if (!q('mgV')) return;
      q('mgV').textContent = fr(etat.V, 2); q('mgE').textContent = fr(etat.E, ph ? 2 : 3);
      q('mgGoutte').setAttribute('opacity', etat.verse ? '1' : '0');
      q('mgRotor').style.animation = etat.verse ? 'mgTourne 1s linear infinite' : 'none';
      // couleur : incolore avant l'équivalence, rose quand la tension a franchi la moitié du saut (excès de solution titrante)
      q('mgLiquide').setAttribute('fill', etat.frac === null ? '#ebfbee' : etat.frac > .6 ? '#f3d9fa' : '#ebfbee');
    },
    etat(noms, v, hist, frais) {
      const iV = noms.findIndex(n => /^\s*V\b/.test(n)), iE = noms.findIndex(n => (ph ? /^\s*pH\b/ : /^\s*E\b/).test(n));
      const V = iV >= 0 ? v[iV] : v[0], E = iE >= 0 ? v[iE] : v[1];
      let frac = null;
      if (!ph && hist && hist.length > 4 && iE >= 0) { const es = hist.map(l => l.v[iE]).filter(Number.isFinite), mi = Math.min(...es), ma = Math.max(...es); if (ma - mi > 0.05) frac = (E - mi) / (ma - mi); }
      const verse = !!(hist && hist.length > 1 && iV >= 0 && hist[hist.length - 1].v[iV] > hist[hist.length - 2].v[iV] && frais);
      return { V, E, frac, verse };
    }
  });
  MONTAGES.titrateur = titrateur(false);
  MONTAGES['titrateur-ph'] = titrateur(true);

  // ---------------- château d'eau : régulation de niveau ----------------
  // Jerricane (réservoir) sur un support, robinet de puisage qui coule dans la bassine, pompe 12 V dans la bassine,
  // tube du MPX5010DP qui plonge au fond du réservoir, relais sur D6 (Base Shield). Échelle : 4 px par cm d'eau.
  const J_BAS = 176, PX_CM = 4;
  MONTAGES.chateau = {
    svg() {
      return `<svg viewBox="0 0 800 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schéma du montage : carte Arduino, MPX5010DP et son tube plongé dans le réservoir, relais, alimentation 12 V, pompe dans la bassine, robinet de puisage">${style}
      <defs>
        <clipPath id="mgClipJ"><path d="M546 40 h88 a6 6 0 0 1 6 6 v124 a6 6 0 0 1 -6 6 h-88 a6 6 0 0 1 -6 -6 v-124 a6 6 0 0 1 6 -6 z"/></clipPath>
        <linearGradient id="mgGEau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74c0fc"/><stop offset="1" stop-color="#339af0"/></linearGradient>
        <linearGradient id="mgGJer" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f8f9fa"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#e9ecef"/></linearGradient>
      </defs>
      ${ordinateur}
      ${arduino([[84, 'A1'], [148, 'D6']])}
      <!-- MPX5010DP : deux entrées de pression ; l'une reliée au tube, l'autre à l'air libre -->
      <path class="fil" d="M300 84 H332" stroke="#1c2430" stroke-width="2"/>
      <rect x="332" y="56" width="62" height="46" rx="5" fill="#1971c2"/>
      <rect x="346" y="64" width="34" height="30" rx="3" fill="#212529"/>
      <rect x="394" y="64" width="12" height="7" rx="2" fill="#495057"/><rect x="394" y="85" width="12" height="7" rx="2" fill="#495057"/>
      <text x="363" y="118" class="et">MPX5010DP</text>
      <text x="412" y="96" class="et2" style="text-anchor:start;font-size:10px">air</text>
      <!-- tube transparent du MPX jusqu'au fond du réservoir -->
      <path class="fil" d="M406 67.5 H470 V9 H575 V170" stroke="#adb5bd" stroke-width="6"/>
      <path class="fil" d="M406 67.5 H470 V9 H575 V170" stroke="#f1f3f5" stroke-width="3"/>
      <!-- relais -->
      <path class="fil" d="M300 148 H350" stroke="#1c2430" stroke-width="2"/>
      <rect x="350" y="124" width="92" height="72" rx="7" fill="#2f6fb3"/>
      <text x="396" y="141" class="carte" style="font-size:13px">relais</text>
      <rect x="360" y="150" width="72" height="34" rx="4" fill="#fff"/>
      <circle cx="372" cy="170" r="3.5" fill="#1c2430"/><circle cx="418" cy="170" r="3.5" fill="#1c2430"/>
      <text x="372" y="181" class="et2" style="font-size:9px">C</text><text x="418" y="181" class="et2" style="font-size:9px">NO</text>
      <line id="mgBras" x1="372" y1="170" x2="417" y2="170" stroke="#1c2430" stroke-width="3" stroke-linecap="round" transform="rotate(-24 372 170)" style="transition:transform .15s"/>
      <text id="mgRelais" x="411" y="212" class="et2">—</text>
      <!-- alimentation 12 V -->
      <rect x="456" y="162" width="64" height="40" rx="6" fill="#495057"/>
      <text x="488" y="187" class="carte" style="font-size:14px">12 V</text>
      <!-- circuit de la pompe : + → C ; NO → pompe → − -->
      <g id="mgCircuit" class="anim" stroke="#adb5bd" stroke-width="2.6">
        <path class="fil" d="M372 170 V226 H466 V202"/>
        <path class="fil" d="M418 170 H446 V150 H530 V226 H756 V216"/>
        <path class="fil" d="M510 202 V234 H772 V216"/>
      </g>
      <!-- support et réservoir (jerricane) -->
      <rect x="548" y="182" width="84" height="40" rx="3" fill="#dee2e6" stroke="#adb5bd"/>
      <text x="590" y="206" class="et2">support</text>
      <path d="M552 40 q-2 -14 14 -14 h18 q16 0 14 14" fill="none" stroke="#adb5bd" stroke-width="5"/>
      <rect x="600" y="28" width="20" height="14" rx="2" fill="#e9ecef" stroke="#adb5bd" stroke-width="1.5"/>
      <path d="M546 40 h88 a6 6 0 0 1 6 6 v124 a6 6 0 0 1 -6 6 h-88 a6 6 0 0 1 -6 -6 v-124 a6 6 0 0 1 6 -6 z" fill="url(#mgGJer)"/>
      <g clip-path="url(#mgClipJ)">
        <rect id="mgEau" class="anim" x="540" y="${J_BAS}" width="100" height="0" fill="url(#mgGEau)" opacity=".85" style="transition:y .3s,height .3s"/>
        <path id="mgJet" class="anim" d="M610 40 C 610 70, 612 90, 612 176" stroke="#4dabf7" stroke-width="4" fill="none" opacity="0" stroke-dasharray="6 6"/>
        <g id="mgSeuils"></g>
      </g>
      <path d="M546 40 h88 a6 6 0 0 1 6 6 v124 a6 6 0 0 1 -6 6 h-88 a6 6 0 0 1 -6 -6 v-124 a6 6 0 0 1 6 -6 z" fill="none" stroke="#868e96" stroke-width="2"/>
      <circle cx="575" cy="171" r="3" fill="#868e96"/>
      <text x="556" y="58" class="et2" style="text-anchor:start">réservoir</text>
      <g id="mgEtiqSeuils"></g>
      <!-- robinet de puisage et filet d'eau vers la bassine -->
      <rect x="640" y="160" width="20" height="8" rx="2" fill="#2b8a3e"/><rect x="654" y="153" width="6" height="22" rx="2" fill="#2b8a3e"/>
      <path id="mgFilet" class="anim" d="M657 175 C 657 186, 659 194, 660 204" stroke="#4dabf7" stroke-width="3" fill="none" stroke-dasharray="5 4"/>
      <text x="664" y="150" class="et2" style="text-anchor:start">robinet</text>
      <!-- bassine, pompe 12 V et tuyau de remplissage -->
      <path d="M646 200 h146 l-8 32 h-130 z" fill="#e7f5ff" stroke="#868e96" stroke-width="2"/>
      <rect x="650" y="206" width="138" height="22" fill="#a5d8ff" opacity=".7"/>
      <text x="690" y="224" class="et2">bassine</text>
      <rect x="752" y="198" width="24" height="18" rx="4" fill="#343a40"/>
      <text x="740" y="194" class="et2" style="text-anchor:end">pompe</text>
      <path class="fil" d="M764 198 V14 H610 V34" stroke="#adb5bd" stroke-width="6"/>
      <path id="mgTuyau" class="fil anim" d="M764 198 V14 H610 V34" stroke="#f1f3f5" stroke-width="3" stroke-dasharray="7 5"/>
      <!-- afficheur -->
      <rect x="664" y="38" width="88" height="46" rx="7" fill="#1c2430"/>
      <text id="mgAffN" x="671" y="51" class="affN">h mesurée (cm)</text>
      <text id="mgH" x="708" y="76" class="aff" style="font-size:20px">—</text>
      <text x="20" y="236" class="note">Schéma simplifié : alimentations de la carte et du MPX5010DP non dessinées.</text>
    </svg>`;
    },
    // etat : { h, pompe (1, 0 ou null), bas, haut (seuils envoyés par la carte, ou null) }
    maj(r, etat) {
      const q = id => r.querySelector('#' + id);
      if (!q('mgH')) return;
      // programme d'étalonnage (pas de colonne h) : l'afficheur montre la tension, l'embout est dans l'éprouvette
      const etal = !Number.isFinite(etat.h) && Number.isFinite(etat.V);
      q('mgAffN').textContent = etal ? 'Vpression (V)' : 'h mesurée (cm)';
      q('mgH').textContent = etal ? fr(etat.V, 3) : fr(etat.h, 2);
      const h = Number.isFinite(etat.h) ? Math.max(0, Math.min(34, etat.h)) : 0, y = J_BAS - h * PX_CM;
      q('mgEau').setAttribute('y', y); q('mgEau').setAttribute('height', J_BAS - y);
      const on = etat.pompe === 1, connu = etat.pompe === 0 || etat.pompe === 1;
      q('mgBras').setAttribute('transform', on ? 'rotate(0 372 170)' : 'rotate(-24 372 170)');
      q('mgRelais').textContent = !connu ? '—' : on ? 'contact fermé' : 'contact ouvert';
      q('mgCircuit').setAttribute('stroke', on ? '#f08c00' : '#adb5bd');
      q('mgTuyau').setAttribute('stroke', on ? '#4dabf7' : '#f1f3f5');
      q('mgTuyau').style.animation = on ? 'mgCoule .5s linear infinite' : 'none';
      q('mgJet').setAttribute('opacity', on ? '1' : '0');
      q('mgJet').style.animation = on ? 'mgCoule .5s linear infinite' : 'none';
      q('mgFilet').setAttribute('opacity', h > 0.5 ? '1' : '0');
      q('mgFilet').style.animation = h > 0.5 ? 'mgCoule .6s linear infinite' : 'none';
      // seuils : traits pointillés dans le réservoir, valeurs à droite
      const S = [etat.bas, etat.haut].filter(Number.isFinite), uniques = [...new Set(S)];
      q('mgSeuils').innerHTML = uniques.map(v => `<line x1="540" x2="640" y1="${J_BAS - v * PX_CM}" y2="${J_BAS - v * PX_CM}" stroke="#c2410c" stroke-width="1.4" stroke-dasharray="5 4"/>`).join('');
      q('mgEtiqSeuils').innerHTML = uniques.map((v, i) => `<text x="644" y="${J_BAS - v * PX_CM + (uniques.length > 1 ? (i ? -2 : 9) : 4)}" class="et2" style="text-anchor:start;fill:#c2410c;font-size:10px">${fr(v, 1)}</text>`).join('');
    },
    etat(noms, v) {
      const i = re => noms.findIndex(n => re.test(n));
      const ih = i(/^\s*h\b/i), ip = i(/pompe|0\s*\/\s*1/i), ib = i(/seuil\s*bas/i), iH = i(/seuil\s*haut/i);
      const iV = i(/^\s*V/i);
      return { V: iV >= 0 ? v[iV] : null, h: ih >= 0 ? v[ih] : null, pompe: ip >= 0 ? (v[ip] ? 1 : 0) : null, bas: ib >= 0 ? v[ib] : null, haut: iH >= 0 ? v[iH] : null };
    }
  };

  const css = document.createElement('style');
  css.textContent = '@keyframes mgTourne { to { transform: rotate(360deg); } } @keyframes mgCoule { to { stroke-dashoffset: -12; } } @media (prefers-reduced-motion: reduce) { #mgRotor, #mgTuyau, #mgJet, #mgFilet { animation: none !important; } }';
  document.head.appendChild(css);
  window.MONTAGES = MONTAGES;
})();
